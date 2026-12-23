"""Archive CDN bytes in Git-sized parts, without depending on the published site."""
import concurrent.futures
import gzip
import hashlib
import json
import pathlib
import subprocess
import tempfile

ROOT = pathlib.Path(__file__).resolve().parents[1]
PART_SIZE = 8 * 1024 * 1024


def archive_file(source, destination):
    """Return checksummed parts for one file; deduplicate identical content."""
    digest = hashlib.sha256(source.read_bytes()).hexdigest()
    parts = []
    with tempfile.TemporaryFile() as stream:
        with gzip.GzipFile(fileobj=stream, mode="wb", mtime=0) as packed:
            with source.open("rb") as raw:
                while block := raw.read(1024 * 1024):
                    packed.write(block)
        stream.seek(0)
        while block := stream.read(PART_SIZE):
            name = f"{digest}.{len(parts):04d}.gzpart"
            (destination / name).write_bytes(block)
            parts.append({"file": name, "size": len(block),
                          "sha256": hashlib.sha256(block).hexdigest()})
    return {"sha256": digest, "size": source.stat().st_size, "parts": parts}


def main():
    destination = ROOT / "backup/assets"
    destination.mkdir(parents=True, exist_ok=True)
    previous_path = destination / "manifest.json"
    previous = json.loads(previous_path.read_text()) if previous_path.exists() else {"assets": []}
    saved = {entry["pointer"]: entry for entry in previous["assets"]}
    pointers = sorted(list((ROOT / "src/assets").rglob("*.asset.json")) +
                      list((ROOT / "public").rglob("*.asset.json")))
    entries, failures = [], []
    with tempfile.TemporaryDirectory(prefix="catalog-assets-", dir="/tmp") as tmp:
        def fetch(pointer):
            asset = json.loads(pointer.read_text())
            entry = saved.get(str(pointer.relative_to(ROOT)))
            if entry and entry["old_url"] == asset["url"] and entry["size"] == asset["size"]:
                valid = all((destination / part["file"]).exists()
                            and hashlib.sha256((destination / part["file"]).read_bytes()).hexdigest() == part["sha256"]
                            for part in entry["parts"])
                if valid:
                    return entry, None
            output = pathlib.Path(tmp) / asset["asset_id"]
            result = subprocess.run(["lovable-assets", "get", "--file", str(pointer),
                                     "--output", str(output)], capture_output=True, text=True)
            if result.returncode or not output.exists():
                return None, {"pointer": str(pointer.relative_to(ROOT)), "reason": "Asset download failed"}
            if output.stat().st_size != asset["size"]:
                return None, {"pointer": str(pointer.relative_to(ROOT)), "reason": "Asset size mismatch"}
            data = archive_file(output, destination)
            output.unlink()
            return {"pointer": str(pointer.relative_to(ROOT)), "old_url": asset["url"],
                    "filename": asset["original_filename"], **data}, None
        with concurrent.futures.ThreadPoolExecutor(max_workers=6) as pool:
            for count, (entry, failure) in enumerate(pool.map(fetch, pointers), 1):
                if entry:
                    entries.append(entry)
                if failure:
                    failures.append(failure)
                if count % 25 == 0:
                    print(f"Checked {count}/{len(pointers)}; failures {len(failures)}", flush=True)
    manifest = {"version": 1, "assets": entries, "failures": failures,
                "complete": not failures and len(entries) == len(pointers)}
    (destination / "manifest.json").write_text(json.dumps(manifest, indent=2) + "\n")
    referenced = {part["file"] for entry in entries for part in entry["parts"]}
    if manifest["complete"]:
        for part in destination.glob("*.gzpart"):
            if part.name not in referenced:
                part.unlink()
    print(f"Archived {len(entries)} of {len(pointers)} assets; {len(failures)} failures", flush=True)
    if failures:
        raise SystemExit(1)


if __name__ == "__main__":
    main()
