import importlib.util
import pathlib
import tempfile
import unittest
from unittest.mock import patch
import json
import subprocess

SCRIPTS = pathlib.Path(__file__).resolve().parents[1]


def module(name):
    spec = importlib.util.spec_from_file_location(name, SCRIPTS / f"{name}.py")
    loaded = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(loaded)
    return loaded


backup = module("backup_assets")
restore = module("restore_assets")


class ArchiveTest(unittest.TestCase):
    def test_exact_bytes_restore_without_old_site(self):
        with tempfile.TemporaryDirectory() as tmp:
            folder = pathlib.Path(tmp)
            source = folder / "original.pdf"
            source.write_bytes(b"%PDF-1.7\n" + bytes(range(256)) * 100)
            entry = backup.archive_file(source, folder)
            output = folder / "restored.pdf"
            restore.unpack_asset(entry, folder, output)
            self.assertEqual(source.read_bytes(), output.read_bytes())
            self.assertTrue(all(p['size'] <= backup.PART_SIZE for p in entry['parts']))

    def test_corrupt_part_is_rejected(self):
        with tempfile.TemporaryDirectory() as tmp:
            folder = pathlib.Path(tmp)
            source = folder / "original.pdf"
            source.write_bytes(b"%PDF-test")
            entry = backup.archive_file(source, folder)
            (folder / entry['parts'][0]['file']).write_bytes(b"corrupt")
            with self.assertRaisesRegex(ValueError, "Corrupt archive part"):
                restore.unpack_asset(entry, folder, folder / "restored.pdf")

    def test_multipart_round_trip(self):
        with tempfile.TemporaryDirectory() as tmp:
            folder = pathlib.Path(tmp)
            source = folder / "original.pdf"
            source.write_bytes(bytes(range(256)) * 10)
            original_limit = backup.PART_SIZE
            try:
                backup.PART_SIZE = 64
                entry = backup.archive_file(source, folder)
            finally:
                backup.PART_SIZE = original_limit
            self.assertGreater(len(entry['parts']), 1)
            restore.unpack_asset(entry, folder, folder / "restored.pdf")
            self.assertEqual(source.read_bytes(), (folder / "restored.pdf").read_bytes())

    def test_wrong_whole_file_checksum_is_rejected(self):
        with tempfile.TemporaryDirectory() as tmp:
            folder = pathlib.Path(tmp)
            source = folder / "original.pdf"
            source.write_bytes(b"%PDF-test")
            entry = backup.archive_file(source, folder)
            entry['sha256'] = '0' * 64
            with self.assertRaisesRegex(ValueError, "checksum mismatch"):
                restore.unpack_asset(entry, folder, folder / "restored.pdf")
            self.assertFalse((folder / "restored.pdf").exists())

    def test_upload_uses_fresh_pointers_and_rewrites_saved_urls(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = pathlib.Path(tmp)
            archive = root / 'backup/assets'
            archive.mkdir(parents=True)
            pointer = root / 'src/assets/test.pdf.asset.json'
            pointer.parent.mkdir(parents=True)
            pointer.write_text(json.dumps({'url': '/old-test-url'}))
            source = root / 'original.pdf'
            source.write_bytes(b'%PDF-test')
            entry = {**backup.archive_file(source, archive), 'pointer': 'src/assets/test.pdf.asset.json',
                     'old_url': '/old-test-url', 'filename': 'test.pdf'}
            (archive / 'manifest.json').write_text(json.dumps({'complete': True, 'assets': [entry]}))
            saved_list = root / 'backup/database/catalogs.csv'
            saved_list.parent.mkdir(parents=True)
            saved_list.write_text('file_path\n/old-test-url\n')
            def fake_upload(command, **kwargs):
                batch = json.loads(pathlib.Path(command[-1]).read_text())
                self.assertNotEqual(pathlib.Path(batch[0]['pointer']), pointer)
                self.assertFalse(pathlib.Path(batch[0]['pointer']).exists())
                pathlib.Path(batch[0]['pointer']).write_text(json.dumps({'url': '/new-test-url'}))
            with patch.object(restore, 'ROOT', root), patch('sys.argv', ['restore_assets.py', '--upload']), patch.object(restore.subprocess, 'run', side_effect=fake_upload):
                restore.main()
            self.assertEqual(json.loads(pointer.read_text())['url'], '/new-test-url')
            self.assertIn('/new-test-url', saved_list.read_text())
            self.assertNotIn('/old-test-url', saved_list.read_text())

    def test_failed_upload_preserves_original_pointer(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = pathlib.Path(tmp)
            archive = root / 'backup/assets'
            archive.mkdir(parents=True)
            pointer = root / 'src/assets/test.pdf.asset.json'
            pointer.parent.mkdir(parents=True)
            original = json.dumps({'url': '/old-test-url'})
            pointer.write_text(original)
            source = root / 'original.pdf'
            source.write_bytes(b'%PDF-test')
            entry = {**backup.archive_file(source, archive), 'pointer': 'src/assets/test.pdf.asset.json',
                     'old_url': '/old-test-url', 'filename': 'test.pdf'}
            (archive / 'manifest.json').write_text(json.dumps({'complete': True, 'assets': [entry]}))
            with patch.object(restore, 'ROOT', root), patch('sys.argv', ['restore_assets.py', '--upload']), patch.object(restore.subprocess, 'run', side_effect=subprocess.CalledProcessError(1, 'upload')):
                with self.assertRaises(subprocess.CalledProcessError):
                    restore.main()
            self.assertEqual(pointer.read_text(), original)


if __name__ == '__main__':
    unittest.main()
