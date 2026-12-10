import asyncio, re, sys, uuid, httpx
from datetime import datetime, timezone
sys.path.insert(0, "/app/backend")
from dotenv import load_dotenv
load_dotenv("/app/backend/.env")
import server

FONTS = [
    ("Bulanara", "bulanara", "$17.50", "https://www.myfonts.com/collections/bulanara-font-fabons", -93),
    ("Fabs", "fabs", "$6.30", "https://www.myfonts.com/collections/fabs-font-fabons", -92),
]
CDN = "https://cdn.myfonts.net/cdn-cgi/image/width=1440,height=720,fit=contain,format=jpeg/"


async def main():
    db = server.db
    for title, slug, price, link, order in FONTS:
        if await db.works.find_one({"title": title, "is_deleted": {"$ne": True}}):
            print("skip", title); continue
        html = open(f"/tmp/{slug}.html").read()
        found = {}
        for m in re.finditer(r'(images/pim/\d+/[A-Za-z0-9]+_[a-f0-9]+\.jpg)[^>]{0,200}?Poster (\d+)', html):
            found.setdefault(int(m.group(2)), m.group(1))
        urls = []
        for n in sorted(found):
            data = httpx.get(CDN + found[n], timeout=60, headers={"User-Agent": "Mozilla/5.0"}).content
            path = f"{server.APP_NAME}/uploads/{uuid.uuid4()}.jpg"
            res = server.put_object(path, data, "image/jpeg")
            await db.files.insert_one({"storage_path": res["path"], "original_filename": f"{slug}-poster-{n}.jpg", "content_type": "image/jpeg",
                                       "size": res.get("size"), "is_deleted": False, "created_at": datetime.now(timezone.utc).isoformat()})
            urls.append(f"/api/files/{res['path']}")
        w = server.Work(title=title, category="Typeface", image_url=urls[0], gallery=urls[1:], tags=["Font"], link=link,
                        price=price, discount="30% OFF", order=order)
        await db.works.insert_one(w.to_mongo())
        print(title, len(urls), sorted(found))

asyncio.run(main())
