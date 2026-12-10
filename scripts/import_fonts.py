import asyncio, glob, os, re, sys, uuid
from datetime import datetime, timezone
sys.path.insert(0, "/app/backend")
from dotenv import load_dotenv
load_dotenv("/app/backend/.env")
import server

SRC = sys.argv[1]
NAMES = {"kafeblok": "Kafeblok", "rimbania Font": "Rimbania", "tectonox": "Tectonox", "Valerha Serif": "Valerha Serif",
         "wizzer": "Wizzer", "Baskervia Serif": "Baskervia Serif", "heartbell": "Heartbell"}


def num(p):
    return int(re.findall(r"(\d+)\.jpg$", p, re.I)[0])


async def main():
    db = server.db
    for i, (folder, title) in enumerate(NAMES.items()):
        if await db.works.find_one({"title": title, "is_deleted": {"$ne": True}}):
            print("skip", title); continue
        imgs = sorted(glob.glob(f"{SRC}/{folder}/*/*.jpg"), key=num)
        urls = []
        for p in imgs:
            path = f"{server.APP_NAME}/uploads/{uuid.uuid4()}.jpg"
            data = open(p, "rb").read()
            res = server.put_object(path, data, "image/jpeg")
            await db.files.insert_one({"storage_path": res["path"], "original_filename": os.path.basename(p), "content_type": "image/jpeg",
                                       "size": res.get("size"), "is_deleted": False, "created_at": datetime.now(timezone.utc).isoformat()})
            urls.append(f"/api/files/{res['path']}")
        w = server.Work(title=title, category="Typeface", image_url=urls[0], gallery=urls[1:], tags=["Font"],
                        featured=(i == 0), order=i - 100)
        await db.works.insert_one(w.to_mongo())
        print(title, len(urls))
    await db.works.update_many({"title": {"$in": ["Vanguard Display", "Buchdruck Specimen"]}, "description": {"$regex": "^Sample work"}},
                               {"$set": {"is_deleted": True}})
    await db.works.update_many({"title": {"$nin": list(NAMES.values())}}, {"$set": {"featured": False}})

asyncio.run(main())
