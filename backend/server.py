from pathlib import Path
from dotenv import load_dotenv

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

import os
import uuid
import logging
from datetime import datetime, timezone, timedelta
from typing import List, Optional, Annotated

import bcrypt
import jwt
import requests
from fastapi import FastAPI, APIRouter, HTTPException, Request, UploadFile, File, Depends
from fastapi.responses import Response
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
from pydantic import BaseModel, Field, BeforeValidator
from bson import ObjectId

logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

client = AsyncIOMotorClient(os.environ['MONGO_URL'])
db = client[os.environ['DB_NAME']]

JWT_ALGORITHM = "HS256"
APP_NAME = "fabons"
STORAGE_BASE = (os.environ.get("INTEGRATION_PROXY_URL") or "").strip() or "https://integrations.emergentagent.com"
STORAGE_URL = STORAGE_BASE.rstrip("/") + "/objstore/api/v1/storage"
storage_key = None

app = FastAPI()
api = APIRouter(prefix="/api")

PyObjectId = Annotated[str, BeforeValidator(lambda v: str(v) if isinstance(v, ObjectId) else v)]


class BaseDocument(BaseModel):
    id: Optional[PyObjectId] = None

    @classmethod
    def from_mongo(cls, doc: dict):
        doc = dict(doc)
        doc["id"] = doc.pop("_id")
        return cls(**doc)

    def to_mongo(self) -> dict:
        data = self.model_dump(exclude={"id"})
        return data


# ---------- storage ----------
def init_storage(force: bool = False):
    global storage_key
    if storage_key and not force:
        return storage_key
    resp = requests.post(f"{STORAGE_URL}/init", json={"emergent_key": os.environ.get("EMERGENT_LLM_KEY")}, timeout=30)
    resp.raise_for_status()
    storage_key = resp.json()["storage_key"]
    return storage_key


def put_object(path: str, data: bytes, content_type: str) -> dict:
    key = init_storage()
    resp = requests.put(f"{STORAGE_URL}/objects/{path}", headers={"X-Storage-Key": key, "Content-Type": content_type}, data=data, timeout=120)
    resp.raise_for_status()
    return resp.json()


def get_object(path: str):
    key = init_storage()
    resp = requests.get(f"{STORAGE_URL}/objects/{path}", headers={"X-Storage-Key": key}, timeout=60)
    resp.raise_for_status()
    return resp.content, resp.headers.get("Content-Type", "application/octet-stream")


# ---------- auth ----------
def hash_password(p: str) -> str:
    return bcrypt.hashpw(p.encode(), bcrypt.gensalt()).decode()


def verify_password(p: str, h: str) -> bool:
    return bcrypt.checkpw(p.encode(), h.encode())


def create_access_token(user_id: str, email: str) -> str:
    payload = {"sub": user_id, "email": email, "exp": datetime.now(timezone.utc) + timedelta(hours=12), "type": "access"}
    return jwt.encode(payload, os.environ["JWT_SECRET"], algorithm=JWT_ALGORITHM)


async def get_current_admin(request: Request) -> dict:
    token = request.cookies.get("access_token")
    auth_header = request.headers.get("Authorization", "")
    if auth_header.startswith("Bearer "):
        token = auth_header[7:]
    if not token:
        raise HTTPException(status_code=401, detail="Not authenticated")
    try:
        payload = jwt.decode(token, os.environ["JWT_SECRET"], algorithms=[JWT_ALGORITHM])
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")
    if payload.get("type") != "access":
        raise HTTPException(status_code=401, detail="Invalid token type")
    user = await db.users.find_one({"_id": ObjectId(payload["sub"])})
    if not user or user.get("role") != "admin":
        raise HTTPException(status_code=401, detail="Not authorized")
    return {"id": str(user["_id"]), "email": user["email"], "name": user.get("name"), "role": user["role"]}


class LoginIn(BaseModel):
    email: str
    password: str


@api.post("/auth/login")
async def login(body: LoginIn, request: Request, response: Response):
    email = body.email.strip().lower()
    ip = request.client.host if request.client else "unknown"
    ident = f"{ip}:{email}"
    attempt = await db.login_attempts.find_one({"identifier": ident})
    if attempt and attempt.get("count", 0) >= 5:
        locked = datetime.fromisoformat(attempt["last"]) + timedelta(minutes=15)
        if datetime.now(timezone.utc) < locked:
            raise HTTPException(status_code=429, detail="Terlalu banyak percobaan. Coba lagi dalam 15 menit.")
        await db.login_attempts.delete_one({"identifier": ident})
    user = await db.users.find_one({"email": email})
    if not user or not verify_password(body.password, user["password_hash"]):
        await db.login_attempts.update_one(
            {"identifier": ident},
            {"$inc": {"count": 1}, "$set": {"last": datetime.now(timezone.utc).isoformat()}},
            upsert=True,
        )
        raise HTTPException(status_code=401, detail="Email atau password salah")
    await db.login_attempts.delete_one({"identifier": ident})
    token = create_access_token(str(user["_id"]), email)
    response.set_cookie(key="access_token", value=token, httponly=True, secure=True, samesite="none", max_age=43200, path="/")
    return {"token": token, "user": {"id": str(user["_id"]), "email": email, "name": user.get("name"), "role": user["role"]}}


@api.post("/auth/logout")
async def logout(response: Response):
    response.delete_cookie("access_token", path="/")
    return {"ok": True}


@api.get("/auth/me")
async def me(admin: dict = Depends(get_current_admin)):
    return admin


# ---------- works ----------
CATEGORIES = ["Typeface", "Branding", "Poster", "Packaging", "Illustration"]


class WorkIn(BaseModel):
    title: str
    category: str = "Branding"
    year: str = ""
    client: str = ""
    description: str = ""
    image_url: str = ""
    tags: List[str] = []
    link: str = ""
    featured: bool = False
    order: int = 0


class Work(BaseDocument, WorkIn):
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())


@api.get("/works", response_model=List[Work])
async def list_works():
    docs = await db.works.find({"is_deleted": {"$ne": True}}).sort([("order", 1), ("created_at", -1)]).to_list(500)
    return [Work.from_mongo(d) for d in docs]


@api.post("/works", response_model=Work)
async def create_work(body: WorkIn, admin: dict = Depends(get_current_admin)):
    w = Work(**body.model_dump())
    res = await db.works.insert_one(w.to_mongo())
    w.id = str(res.inserted_id)
    return w


@api.put("/works/{work_id}", response_model=Work)
async def update_work(work_id: str, body: WorkIn, admin: dict = Depends(get_current_admin)):
    if not ObjectId.is_valid(work_id):
        raise HTTPException(404, "Not found")
    await db.works.update_one({"_id": ObjectId(work_id)}, {"$set": body.model_dump()})
    doc = await db.works.find_one({"_id": ObjectId(work_id)})
    if not doc:
        raise HTTPException(404, "Not found")
    return Work.from_mongo(doc)


@api.delete("/works/{work_id}")
async def delete_work(work_id: str, admin: dict = Depends(get_current_admin)):
    if not ObjectId.is_valid(work_id):
        raise HTTPException(404, "Not found")
    res = await db.works.update_one({"_id": ObjectId(work_id)}, {"$set": {"is_deleted": True}})
    if res.matched_count == 0:
        raise HTTPException(404, "Not found")
    return {"ok": True}


# ---------- marketplaces ----------
class Marketplace(BaseModel):
    key: str
    name: str
    url: str
    handle: str
    blurb: str


DEFAULT_MARKETS = [
    {"key": "behance", "name": "Behance", "url": "https://www.behance.net/", "handle": "[username-behance]", "blurb": "Studi kasus lengkap, proses tipografi & sistem identitas brand."},
    {"key": "dribbble", "name": "Dribbble", "url": "https://dribbble.com/", "handle": "[username-dribbble]", "blurb": "Eksplorasi visual, glyph study & shot harian."},
    {"key": "fiverr", "name": "Fiverr", "url": "https://www.fiverr.com/", "handle": "[username-fiverr]", "blurb": "Order custom: logotype, lettering & desain kemasan."},
    {"key": "creativemarket", "name": "Creative Market", "url": "https://creativemarket.com/", "handle": "[username-creativemarket]", "blurb": "Lisensi font retail & paket aset desain."},
]


@api.get("/marketplaces", response_model=List[Marketplace])
async def list_markets():
    docs = await db.marketplaces.find({}, {"_id": 0}).to_list(20)
    order = [m["key"] for m in DEFAULT_MARKETS]
    return sorted(docs, key=lambda d: order.index(d["key"]) if d["key"] in order else 99)


@api.put("/marketplaces/{key}", response_model=Marketplace)
async def update_market(key: str, body: Marketplace, admin: dict = Depends(get_current_admin)):
    data = body.model_dump()
    data["key"] = key
    res = await db.marketplaces.update_one({"key": key}, {"$set": data})
    if res.matched_count == 0:
        raise HTTPException(404, "Not found")
    return data


# ---------- uploads ----------
ALLOWED = {"jpg": "image/jpeg", "jpeg": "image/jpeg", "png": "image/png", "gif": "image/gif", "webp": "image/webp"}


@api.post("/upload")
async def upload(file: UploadFile = File(...), admin: dict = Depends(get_current_admin)):
    ext = (file.filename.rsplit(".", 1)[-1] if "." in file.filename else "").lower()
    if ext not in ALLOWED:
        raise HTTPException(400, "Format harus JPG, PNG, GIF, atau WEBP")
    data = await file.read()
    if len(data) > 15 * 1024 * 1024:
        raise HTTPException(400, "Maksimal 15MB")
    path = f"{APP_NAME}/uploads/{uuid.uuid4()}.{ext}"
    try:
        result = put_object(path, data, ALLOWED[ext])
    except requests.HTTPError as e:
        if e.response is not None and e.response.status_code == 404:
            init_storage(force=True)
            result = put_object(path, data, ALLOWED[ext])
        else:
            raise HTTPException(502, "Upload gagal")
    await db.files.insert_one({
        "storage_path": result["path"], "original_filename": file.filename,
        "content_type": ALLOWED[ext], "size": result.get("size"), "is_deleted": False,
        "created_at": datetime.now(timezone.utc).isoformat(),
    })
    return {"path": result["path"], "url": f"/api/files/{result['path']}"}


@api.get("/files/{path:path}")
async def serve_file(path: str):
    record = await db.files.find_one({"storage_path": path, "is_deleted": False})
    if not record:
        raise HTTPException(404, "File not found")
    data, ct = get_object(path)
    return Response(content=data, media_type=record.get("content_type", ct), headers={"Cache-Control": "public, max-age=31536000"})


app.include_router(api)
app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ['CORS_ORIGINS'].split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

SEED_WORKS = [
    {"title": "Vanguard Display", "category": "Typeface", "year": "2026", "client": "Fabons Type", "featured": True,
     "description": "Contoh karya — typeface display kontras tinggi untuk headline editorial. Ganti dengan karyamu lewat panel admin.",
     "image_url": "https://images.unsplash.com/photo-1610454059909-f9a5a6eb4e58?w=1600&q=80", "tags": ["Display", "Variable", "OpenType"]},
    {"title": "Atelier Identity", "category": "Branding", "year": "2025", "client": "[Nama Klien]",
     "description": "Contoh karya — sistem identitas visual lengkap dari logo, warna hingga brand book.",
     "image_url": "https://images.unsplash.com/photo-1658863025658-4a259cc68fc9?w=1400&q=80", "tags": ["Logo", "Brand Book"]},
    {"title": "Letterform Riot", "category": "Poster", "year": "2025", "client": "Personal",
     "description": "Contoh karya — seri poster eksperimental yang mengeksplorasi kurva serif.",
     "image_url": "https://images.unsplash.com/photo-1513909894411-7d7e04c28ecd?w=1400&q=80", "tags": ["Poster", "Experimental"]},
    {"title": "Mono Box", "category": "Packaging", "year": "2024", "client": "[Nama Klien]",
     "description": "Contoh karya — kemasan monokrom dengan tipografi presisi.",
     "image_url": "https://images.unsplash.com/photo-1617050318658-a9a3175e34cb?w=1400&q=80", "tags": ["Packaging", "Print"]},
    {"title": "Buchdruck Specimen", "category": "Typeface", "year": "2024", "client": "Fabons Type",
     "description": "Contoh karya — specimen book letterpress untuk keluarga font serif.",
     "image_url": "https://images.unsplash.com/photo-1581080247486-57989c1f14ab?w=1400&q=80", "tags": ["Specimen", "Letterpress"]},
    {"title": "Grid Editorial", "category": "Poster", "year": "2024", "client": "Personal",
     "description": "Contoh karya — layout editorial dengan diagram tipografi dan grid geometris.",
     "image_url": "https://images.unsplash.com/photo-1655156871717-ccda8ae8274c?w=1400&q=80", "tags": ["Editorial", "Layout"]},
]


@app.on_event("startup")
async def startup():
    await db.users.create_index("email", unique=True)
    await db.login_attempts.create_index("identifier")
    await db.files.create_index("storage_path")
    await db.works.create_index([("order", 1), ("created_at", -1)])
    await db.marketplaces.create_index("key", unique=True)
    email = os.environ["ADMIN_EMAIL"].lower()
    if not await db.users.find_one({"email": email}):
        await db.users.insert_one({"email": email, "password_hash": hash_password(os.environ["ADMIN_PASSWORD"]),
                                   "name": "Fabons", "role": "admin", "created_at": datetime.now(timezone.utc).isoformat()})
    for m in DEFAULT_MARKETS:
        await db.marketplaces.update_one({"key": m["key"]}, {"$setOnInsert": m}, upsert=True)
    if await db.works.count_documents({}) == 0 and not await db.meta.find_one({"key": "seeded"}):
        for i, w in enumerate(SEED_WORKS):
            await db.works.insert_one(Work(**w, order=i).to_mongo())
        await db.meta.insert_one({"key": "seeded"})
    try:
        init_storage()
        logger.info("Storage initialized")
    except Exception as e:
        logger.error(f"Storage init failed: {e}")


@app.on_event("shutdown")
async def shutdown():
    client.close()
