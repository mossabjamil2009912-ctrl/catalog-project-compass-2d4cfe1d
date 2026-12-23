"""Restore archived CDN assets locally; --upload installs them in a new project.
No dependency on the old account/site. Run from the imported project.
"""
import argparse
import gzip
import hashlib
import json
import pathlib
import subprocess
import tempfile

ROOT = pathlib.Path(__file__).resolve().parents[1]


def unpack_asset(entry, archive, output):
    output.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryFile() as stream:
        for part in entry["parts"]:
            name = part["file"]
            if pathlib.Path(name).name != name:
                raise ValueError("Unsafe archive part path")
            block = (archive / name).read_bytes()
            if len(block) != part["size"] or hashlib.sha256(block).hexdigest() != part["sha256"]:
                raise ValueError(f"Corrupt archive part: {name}")
            stream.write(block)
        stream.seek(0)
        with gzip.GzipFile(fileobj=stream) as raw, output.open("wb") as target:
            while block := raw.read(1024 * 1024):
                target.write(block)
    if output.stat().st_size != entry["size"] or hashlib.sha256(output.read_bytes()).hexdigest() != entry["sha256"]:
        output.unlink()
        raise ValueError("Restored asset checksum mismatch")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--upload", action="store_true")
    args = parser.parse_args()
    archive = ROOT / "backup/assets"
    manifest = json.loads((archive / "manifest.json").read_text())
    if not manifest["complete"]:
        raise SystemExit("Archive incomplete: resolve listed failures before full restoration")
    replacements = {}
    with tempfile.TemporaryDirectory(prefix="catalog-restore-", dir="/tmp") as tmp:
        uploads = []
        for index, entry in enumerate(manifest["assets"]):
            pointer = ROOT / entry["pointer"]
            if not pointer.resolve().is_relative_to(ROOT) or not pointer.name.endswith(".asset.json"):
                raise ValueError("Unsafe pointer path")
            filename = entry["filename"]
            if pathlib.Path(filename).name != filename:
                raise ValueError("Unsafe asset filename")
            output = pathlib.Path(tmp) / str(index) / filename
            unpack_asset(entry, archive, output)
            staged_pointer = pathlib.Path(tmp) / "pointers" / str(index) / pointer.name
            staged_pointer.parent.mkdir(parents=True, exist_ok=True)
            uploads.append({"file": str(output), "pointer": str(staged_pointer)})
        if args.upload:
            batch = pathlib.Path(tmp) / "batch.json"
            batch.write_text(json.dumps(uploads))
            subprocess.run(["lovable-assets", "create", "--batch", str(batch)], check=True)
            # Fresh staging destinations avoid silently preserving old project pointers.
            new_pointers = [json.loads(pathlib.Path(item["pointer"]).read_text()) for item in uploads]
            for entry, new, upload in zip(manifest["assets"], new_pointers, uploads):
                if new["url"] == entry["old_url"]:
                    raise ValueError("Asset was not copied to a fresh destination")
            for entry, new, upload in zip(manifest["assets"], new_pointers, uploads):
                (ROOT / entry["pointer"]).write_bytes(pathlib.Path(upload["pointer"]).read_bytes())
                replacements[entry["old_url"]] = new["url"]
            # Literal URLs are also stored in reviewed documents and catalog CSVs.
            for directory in (ROOT / "src", ROOT / "public", ROOT / "backup/database"):
                for path in directory.rglob("*"):
                    if path.suffix not in {".ts", ".tsx", ".json", ".csv"} or path.name.endswith(".asset.json"):
                        continue
                    text = path.read_text()
                    changed = text
                    for old, new in replacements.items():
                        changed = changed.replace(old, new)
                    if changed != text:
                        path.write_text(changed)
            # Keep the offline archive aligned with the new project's pointers
            # so verification and a later migration remain repeatable.
            for entry in manifest["assets"]:
                entry["old_url"] = replacements[entry["old_url"]]
            (archive / "manifest.json").write_text(json.dumps(manifest, indent=2) + "\n")
    print(f"{'Uploaded' if args.upload else 'Verified'} {len(manifest['assets'])} archived assets")


if __name__ == "__main__":
    main()
