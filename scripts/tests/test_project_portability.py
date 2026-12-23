import argparse
import importlib.util
import json
import pathlib
import sys
import tempfile
import unittest

SCRIPTS = pathlib.Path(__file__).resolve().parents[1]
sys.path.insert(0, str(SCRIPTS))
import project_portability as portable
import backup_assets as backup


class PortabilityTest(unittest.TestCase):
    def fixture(self, root):
        archive = root / "backup/assets"
        archive.mkdir(parents=True)
        pointer = root / "src/assets/test.pdf.asset.json"
        pointer.parent.mkdir(parents=True)
        url = "/__l5e/assets-v1/test/test.pdf"
        pointer.write_text(json.dumps({"url": url}))
        source = root / "test.pdf"
        source.write_bytes(b"%PDF-test")
        entry = {**backup.archive_file(source, archive), "pointer": "src/assets/test.pdf.asset.json",
                 "old_url": url, "filename": "test.pdf"}
        (archive / "manifest.json").write_text(json.dumps({"assets": [entry], "complete": True, "failures": []}))
        data = root / "backup/database/categories.csv"
        data.parent.mkdir(parents=True)
        data.write_text('id,name\n1,"one\ntwo"\n')
        (root / "public").mkdir()
        (root / "public/test.pdf").write_bytes(b"%PDF-bundled")
        portable.seal(root)
        return pointer

    def test_offline_archive_and_multiline_csv_count(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = pathlib.Path(tmp)
            self.fixture(root)
            self.assertEqual(portable.check(root)["tables"]["categories"]["rows"], 1)

    def test_missing_new_pointer_is_rejected(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = pathlib.Path(tmp)
            pointer = self.fixture(root)
            pointer.with_name("new.pdf.asset.json").write_text('{"url":"/new"}')
            with self.assertRaisesRegex(ValueError, "inventory"):
                portable.check(root)

    def test_changed_url_is_rejected(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = pathlib.Path(tmp)
            pointer = self.fixture(root)
            pointer.write_text('{"url":"/replacement"}')
            with self.assertRaisesRegex(ValueError, "Unarchived replacement"):
                portable.check(root)

    def test_changed_database_snapshot_is_rejected(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = pathlib.Path(tmp)
            self.fixture(root)
            (root / "backup/database/categories.csv").write_text("id,name\n2,changed\n")
            with self.assertRaisesRegex(ValueError, "checksum"):
                portable.check(root)

    def test_unarchived_literal_url_is_rejected(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = pathlib.Path(tmp)
            self.fixture(root)
            (root / "src/list.ts").write_text('const file = "/__l5e/assets-v1/missing/file.pdf";')
            with self.assertRaisesRegex(ValueError, "Unarchived CDN reference"):
                portable.check(root)

    def test_restore_requires_both_explicit_confirmations(self):
        for new, old in ((False, False), (True, False), (False, True)):
            with self.assertRaisesRegex(ValueError, "requires"):
                portable.validate_restore(argparse.Namespace(new_project=new, allow_archived_data=old))


if __name__ == "__main__":
    unittest.main()