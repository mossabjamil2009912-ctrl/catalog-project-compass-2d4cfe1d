"""Offline verification and explicit restoration of the archived application.
Never exports live Cloud data or copies secrets. Schema and Cloud setup remain
owner/assistant actions in the new project, not automatic GitHub side effects.
"""
import argparse
import csv
import hashlib
import json
import pathlib
import shutil
import subprocess
import sys
import tempfile
from datetime import datetime, timezone

from restore_assets import unpack_asset

ROOT = pathlib.Path(__file__).resolve().parents[1]
INVENTORY = "backup/portable-manifest.json"


def digest(path):
    h = hashlib.sha256()
    with path.open("rb") as source:
        while block := source.read(1024 * 1024):
            h.update(block)
    return h.hexdigest()


def snapshot_files(root):
    return sorted(path for folder in ("public", "backup/database", "drizzle/migrations")
                  for path in (root / folder).rglob("*") if path.is_file())


def seal(root):
    files = [{"path": str(p.relative_to(root)), "sha256": digest(p), "size": p.stat().st_size}
             for p in snapshot_files(root)]
    tables = {}
    for path in sorted((root / "backup/database").glob("*.csv")):
        with path.open(newline="") as stream:
            rows = csv.DictReader(stream)
            columns = rows.fieldnames
            count = sum(1 for _ in rows)
        table = path.name.split(".")[0]
        entry = tables.setdefault(table, {"rows": 0, "columns": columns})
        if entry["columns"] != columns:
            raise ValueError(f"Inconsistent columns for {table}")
        entry["rows"] += count
    marker = root / "backup/database/live-comparison.json"
    status = "archived_snapshot_not_live_export"
    if marker.exists():
        status = "matched_live_app_tables_on_" + json.loads(marker.read_text())["compared_on"]
    manifest = {"version": 1, "verified_at": datetime.now(timezone.utc).isoformat(),
                "database_status": status, "tables": tables, "files": files}
    (root / INVENTORY).write_text(json.dumps(manifest, indent=2) + "\n")


def check(root):
    archive = root / "backup/assets"
    assets = json.loads((archive / "manifest.json").read_text())
    if not assets.get("complete") or assets.get("failures"):
        raise ValueError("Asset archive is incomplete")
    pointers = {str(p.relative_to(root)): json.loads(p.read_text())
                for folder in ("src/assets", "public") for p in (root / folder).rglob("*.asset.json")}
    entries = {e["pointer"]: e for e in assets["assets"]}
    if len(entries) != len(assets["assets"]) or set(entries) != set(pointers):
        raise ValueError("Pointer inventory differs from archive; run backup:refresh")
    urls = set()
    with tempfile.TemporaryDirectory(prefix="portable-check-") as tmp:
        for key, entry in entries.items():
            if pointers[key]["url"] != entry["old_url"]:
                raise ValueError(f"Unarchived replacement: {key}")
            urls.add(entry["old_url"])
            output = pathlib.Path(tmp) / "verified"
            unpack_asset(entry, archive, output)
            output.unlink()
    inventory = json.loads((root / INVENTORY).read_text())
    actual = {str(p.relative_to(root)) for p in snapshot_files(root)}
    expected = {e["path"] for e in inventory["files"]}
    if actual != expected:
        raise ValueError("Bundled file inventory changed; run backup:refresh")
    for entry in inventory["files"]:
        path = root / entry["path"]
        if not path.resolve().is_relative_to(root.resolve()) or digest(path) != entry["sha256"]:
            raise ValueError(f"File checksum mismatch: {entry['path']}")
    # Every literal CDN reference must have independent archived bytes.
    import re
    for folder in ("src", "public", "backup/database"):
        for path in (root / folder).rglob("*"):
            if path.suffix not in {".ts", ".tsx", ".json", ".csv"}:
                continue
            for url in re.findall(r'/__l5e/assets-v1/[^\s"\'<>),]+', path.read_text()):
                if url.split("?")[0] not in urls:
                    raise ValueError(f"Unarchived CDN reference in {path.relative_to(root)}")
    print(f"Verified offline: {len(entries)} assets, {len(actual)} bundled files", flush=True)
    print("Database: archived snapshot, NOT a current full Cloud export.", flush=True)
    for table, data in inventory["tables"].items():
        print(f"  {table}: {data['rows']} rows", flush=True)
    return inventory


def validate_restore(args):
    if not args.new_project or not args.allow_archived_data:
        raise ValueError("Restore requires --new-project and --allow-archived-data; never run on the live project")
    for executable in ("lovable-assets", "psql"):
        if not shutil.which(executable):
            raise ValueError(f"Required tool unavailable: {executable}")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("action", choices=("check", "refresh", "restore"))
    parser.add_argument("--new-project", action="store_true")
    parser.add_argument("--allow-archived-data", action="store_true")
    args = parser.parse_args()
    if args.action == "refresh":
        subprocess.run([sys.executable, str(ROOT / "scripts/backup_assets.py")], check=True)
        seal(ROOT)
        check(ROOT)
        print("Files refreshed; database CSVs are not re-read from live data by this command.")
    elif args.action == "check":
        check(ROOT)
    else:
        validate_restore(args)
        check(ROOT)
        # Validate readiness BEFORE uploading any assets. No connection string
        # is printed or saved; psql uses the new environment's connection.
        tables = ("categories", "catalogs", "app_settings", "brand_documents", "catalog_profiles", "catalog_chunks")
        sql = "SELECT " + " + ".join(f"(SELECT count(*) FROM public.{t})" for t in tables)
        result = subprocess.run(["psql", "-X", "-At", "-v", "ON_ERROR_STOP=1", "-c", sql],
                                check=True, capture_output=True, text=True)
        if result.stdout.strip() != "0":
            raise ValueError("Target application tables must exist and be empty; apply schema in the NEW project first")
        subprocess.run([sys.executable, str(ROOT / "scripts/restore_assets.py"), "--upload"], check=True)
        subprocess.run(["bash", str(ROOT / "scripts/restore_db.sh"), "--confirm-empty-database"], check=True)
        seal(ROOT)
        check(ROOT)
        print("Archived application restored. Configure auth/services/secrets and test before publishing.")


if __name__ == "__main__":
    try:
        main()
    except (ValueError, OSError, subprocess.CalledProcessError) as error:
        # Subprocess output may include environment details: do not echo it.
        print(str(error) if isinstance(error, ValueError) else "Operation failed; check tool availability and project setup.", file=sys.stderr)
        sys.exit(1)