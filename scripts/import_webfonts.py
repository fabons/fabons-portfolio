import asyncio, glob, os, sys, uuid
from datetime import datetime, timezone
sys.path.insert(0, "/app/backend")
from dotenv import load_dotenv
load_dotenv("/app/backend/.env")
import server

SRC = sys.argv[1]
FONTS = [("KafeBlok", "KafeBlok/*/KafeBlok-Bold.woff2"), ("Rimbania", "Rimbania/*/Rimbania-Black.woff2"),
         ("Wizzer Display", "WizzerDisplay/*/Wizzer Display.woff2"), ("Baskervia Serif", "Baskervia Serif/*/BaskerviaSerif-Bold.woff2"),
         ("Hearthbell", "Hearthbell/*/Hearthbell-Bold.woff2")]


async def main():
    db = server.db
    for i, (name, pat) in enumerate(FONTS):
        if await db.fonts.find_one({"name": name}):
            print("skip", name); continue
        p = glob.glob(f"{SRC}/{pat}")[0]
        path = f"{server.APP_NAME}/fonts/{uuid.uuid4()}.woff2"
        res = server.put_object(path, open(p, "rb").read(), "font/woff2")
        await db.files.insert_one({"storage_path": res["path"], "original_filename": os.path.basename(p), "content_type": "font/woff2",
                                   "size": res.get("size"), "is_deleted": False, "created_at": datetime.now(timezone.utc).isoformat()})
        await db.fonts.insert_one({"name": name, "url": f"/api/files/{res['path']}", "order": i})
        print(name, res.get("size"))

asyncio.run(main())
