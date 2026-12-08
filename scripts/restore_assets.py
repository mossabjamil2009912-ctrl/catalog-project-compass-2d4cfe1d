"""Re-upload every CDN file into a new project after importing from GitHub.
Downloads each *.asset.json file from the original published site, then runs
`lovable-assets create --batch` so the pointers point at the new project.
Usage: python3 scripts/restore_assets.py [source_site_url]"""
import json, glob, os, sys, subprocess, urllib.request
SRC = (sys.argv[1] if len(sys.argv) > 1 else "https://catalog-project-compass.lovable.app").rstrip("/")
os.makedirs("/tmp/restore", exist_ok=True); batch = []
for p in glob.glob("src/assets/**/*.asset.json", recursive=True) + glob.glob("public/**/*.asset.json", recursive=True):
    a = json.load(open(p)); out = f"/tmp/restore/{a['asset_id']}-{a['original_filename']}"
    if not os.path.exists(out):
        try: urllib.request.urlretrieve(SRC + a["url"], out)
        except Exception as e: print("FAIL", p, e); continue
    os.remove(p); batch.append({"file": out, "pointer": p})
json.dump(batch, open("/tmp/restore/batch.json", "w"))
subprocess.run(["lovable-assets", "create", "--batch", "/tmp/restore/batch.json"], check=True)
print("restored", len(batch))
