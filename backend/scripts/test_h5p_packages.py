import json
import sys
import tempfile
import unittest
import zipfile
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
from build_h5p_test_fixtures import QUIZZES, write_package
from validate_h5p_packages import PackageValidationError, validate


class H5PPackageValidationTests(unittest.TestCase):
    def test_both_self_contained_fixtures_pass(self):
        with tempfile.TemporaryDirectory() as temporary:
            output = Path(temporary)
            for definition in QUIZZES:
                package = write_package(output, definition)
                result = validate(str(package))
                self.assertEqual(result["status"], "valid")
                self.assertEqual(result["mainLibrary"], "H5P.LesCadasQuiz")
                self.assertEqual(result["libraryCount"], 1)

    def test_rejects_path_traversal(self):
        with tempfile.TemporaryDirectory() as temporary:
            package = write_package(Path(temporary), QUIZZES[0])
            malicious = Path(temporary) / "malicious.h5p"
            with zipfile.ZipFile(package) as source, zipfile.ZipFile(malicious, "w") as target:
                for item in source.infolist():
                    target.writestr(item, source.read(item.filename))
                target.writestr("../escape.txt", "not allowed")
            with self.assertRaisesRegex(PackageValidationError, "unsafe_archive_path"):
                validate(str(malicious))

    def test_rejects_missing_content(self):
        with tempfile.TemporaryDirectory() as temporary:
            package = Path(temporary) / "missing-content.h5p"
            with zipfile.ZipFile(package, "w") as archive:
                archive.writestr("h5p.json", "{}")
            with self.assertRaisesRegex(PackageValidationError, "required_root_entry_missing"):
                validate(str(package))

    def test_rejects_missing_library_semantics(self):
        with tempfile.TemporaryDirectory() as temporary:
            package = write_package(Path(temporary), QUIZZES[0])
            incomplete = Path(temporary) / "missing-semantics.h5p"
            with zipfile.ZipFile(package) as source, zipfile.ZipFile(incomplete, "w") as target:
                for item in source.infolist():
                    if item.filename.endswith("/semantics.json"):
                        continue
                    target.writestr(item, source.read(item.filename))
            with self.assertRaisesRegex(PackageValidationError, "library_semantics_missing"):
                validate(str(incomplete))

    def test_accepts_zip_data_descriptor_entries(self):
        import io

        class NonSeekableBuffer(io.BytesIO):
            def seekable(self):
                return False

            def seek(self, *args):
                raise io.UnsupportedOperation("non-seekable fixture")

        with tempfile.TemporaryDirectory() as temporary:
            package = write_package(Path(temporary), QUIZZES[0])
            output = NonSeekableBuffer()
            with zipfile.ZipFile(package) as source, zipfile.ZipFile(output, "w", compression=zipfile.ZIP_DEFLATED) as target:
                for item in source.infolist():
                    target.writestr(item.filename, source.read(item.filename))
            data_descriptor_package = Path(temporary) / "data-descriptor.h5p"
            data_descriptor_package.write_bytes(output.getvalue())
            with zipfile.ZipFile(data_descriptor_package) as archive:
                self.assertTrue(any(item.flag_bits & 0x08 for item in archive.infolist()))
            self.assertEqual(validate(str(data_descriptor_package))["status"], "valid")

    def test_rejects_symlink_archive_entries(self):
        with tempfile.TemporaryDirectory() as temporary:
            package = write_package(Path(temporary), QUIZZES[0])
            malicious = Path(temporary) / "symlink.h5p"
            with zipfile.ZipFile(package) as source, zipfile.ZipFile(malicious, "w") as target:
                for item in source.infolist():
                    target.writestr(item, source.read(item.filename))
                link = zipfile.ZipInfo("content/linked-resource")
                link.create_system = 3
                link.external_attr = (0o120777 << 16)
                target.writestr(link, "target.js")
            with self.assertRaisesRegex(PackageValidationError, "symlink_archive_entry_not_supported"):
                validate(str(malicious))

    def test_rejects_high_compression_ratio_archive_entry(self):
        with tempfile.TemporaryDirectory() as temporary:
            package = write_package(Path(temporary), QUIZZES[0])
            malicious = Path(temporary) / "compression-ratio.h5p"
            with zipfile.ZipFile(package) as source, zipfile.ZipFile(malicious, "w", compression=zipfile.ZIP_DEFLATED, compresslevel=9) as target:
                for item in source.infolist():
                    target.writestr(item.filename, source.read(item.filename))
                target.writestr("content/repeated.txt", "A" * 200_000)
            # Size/ratio metadata must reject the entry before testzip() reads
            # or decompresses any member.
            from unittest.mock import patch
            with patch("zipfile.ZipFile.testzip", side_effect=AssertionError("testzip ran before archive limits")):
                with self.assertRaisesRegex(PackageValidationError, "compression_ratio_exceeded"):
                    validate(str(malicious))

    def test_rejects_crc_corrupted_archive_member(self):
        import struct

        with tempfile.TemporaryDirectory() as temporary:
            package = write_package(Path(temporary), QUIZZES[0])
            corrupted = Path(temporary) / "crc-corrupted.h5p"
            data = bytearray(package.read_bytes())
            # Corrupt the expected CRC in the central-directory entry. Flipping
            # a compressed payload byte is not deterministic: some deflate streams
            # can still decode to the same output after a bit change.
            signature = b"PK\x01\x02"
            offset = data.find(signature)
            changed = False
            while offset >= 0 and offset + 46 <= len(data):
                name_length, extra_length, comment_length = struct.unpack_from("<HHH", data, offset + 28)
                name_start = offset + 46
                name = bytes(data[name_start:name_start + name_length]).decode("utf-8")
                if name == "content/content.json":
                    data[offset + 16] ^= 0x01
                    changed = True
                    break
                offset = data.find(signature, name_start + name_length + extra_length + comment_length)
            if not changed:
                self.fail("content/content.json central-directory entry not found")
            corrupted.write_bytes(data)
            with self.assertRaises(PackageValidationError):
                validate(str(corrupted))

    def test_rejects_truncated_archive(self):
        with tempfile.TemporaryDirectory() as temporary:
            package = write_package(Path(temporary), QUIZZES[0])
            truncated = Path(temporary) / "truncated.h5p"
            truncated.write_bytes(package.read_bytes()[:-22])
            with self.assertRaises(PackageValidationError):
                validate(str(truncated))

    def test_rejects_encrypted_archive_member_flag(self):
        import struct

        with tempfile.TemporaryDirectory() as temporary:
            package = write_package(Path(temporary), QUIZZES[0])
            encrypted = Path(temporary) / "encrypted-flag.h5p"
            data = bytearray(package.read_bytes())
            signature = b"PK\x01\x02"
            offset = data.find(signature)
            self.assertGreaterEqual(offset, 0)
            # Mark the first central-directory member as encrypted. The validator
            # must reject the flag before attempting to expose any package assets.
            flags = struct.unpack_from("<H", data, offset + 8)[0]
            struct.pack_into("<H", data, offset + 8, flags | 0x1)
            encrypted.write_bytes(data)
            with self.assertRaisesRegex(PackageValidationError, "encrypted_archive_not_supported"):
                validate(str(encrypted))

    def test_rejects_duplicate_archive_paths(self):
        with tempfile.TemporaryDirectory() as temporary:
            package = write_package(Path(temporary), QUIZZES[0])
            malicious = Path(temporary) / "duplicate-path.h5p"
            with zipfile.ZipFile(package) as source, zipfile.ZipFile(malicious, "w") as target:
                for item in source.infolist():
                    target.writestr(item.filename, source.read(item.filename))
                target.writestr("h5p.json", source.read("h5p.json"))
            with self.assertRaisesRegex(PackageValidationError, "duplicate_archive_path"):
                validate(str(malicious))

    def test_rejects_wrong_extension(self):
        with tempfile.TemporaryDirectory() as temporary:
            package = Path(temporary) / "not-h5p.zip"
            package.write_bytes(b"not a zip")
            with self.assertRaisesRegex(PackageValidationError, "file_extension_invalid"):
                validate(str(package))

    def test_rejects_malformed_package_json(self):
        with tempfile.TemporaryDirectory() as temporary:
            package = write_package(Path(temporary), QUIZZES[0])
            malformed = Path(temporary) / "malformed-json.h5p"
            with zipfile.ZipFile(package) as source, zipfile.ZipFile(malformed, "w") as target:
                for item in source.infolist():
                    target.writestr(item, b"{not-json" if item.filename == "content/content.json" else source.read(item.filename))
            with self.assertRaisesRegex(PackageValidationError, "package_json_invalid"):
                validate(str(malformed))

    def test_rejects_declared_dependency_with_missing_library(self):
        with tempfile.TemporaryDirectory() as temporary:
            package = write_package(Path(temporary), QUIZZES[0])
            malformed = Path(temporary) / "missing-dependency.h5p"
            with zipfile.ZipFile(package) as source, zipfile.ZipFile(malformed, "w") as target:
                for item in source.infolist():
                    if item.filename == "h5p.json":
                        manifest = json.loads(source.read(item.filename))
                        manifest["preloadedDependencies"].append({
                            "machineName": "H5P.MissingDependency",
                            "majorVersion": 1,
                            "minorVersion": 0,
                        })
                        target.writestr(item.filename, json.dumps(manifest))
                    else:
                        target.writestr(item, source.read(item.filename))
            with self.assertRaisesRegex(PackageValidationError, "declared_dependency_missing_or_version_mismatch"):
                validate(str(malformed))

    def test_rejects_missing_declared_library_resource(self):
        with tempfile.TemporaryDirectory() as temporary:
            package = write_package(Path(temporary), QUIZZES[0])
            malformed = Path(temporary) / "missing-resource.h5p"
            with zipfile.ZipFile(package) as source, zipfile.ZipFile(malformed, "w") as target:
                for item in source.infolist():
                    if item.filename.endswith("/library.json"):
                        library = json.loads(source.read(item.filename))
                        library["preloadedJs"] = [{"path": "js/not-present.js"}]
                        target.writestr(item.filename, json.dumps(library))
                    else:
                        target.writestr(item, source.read(item.filename))
            with self.assertRaisesRegex(PackageValidationError, "library_resource_missing"):
                validate(str(malformed))

    def test_rejects_non_object_dependency_entries(self):
        with tempfile.TemporaryDirectory() as temporary:
            package = write_package(Path(temporary), QUIZZES[0])
            malformed = Path(temporary) / "invalid-dependency-shape.h5p"
            with zipfile.ZipFile(package) as source, zipfile.ZipFile(malformed, "w") as target:
                for item in source.infolist():
                    if item.filename == "h5p.json":
                        manifest = json.loads(source.read(item.filename))
                        manifest["preloadedDependencies"] = ["H5P.NotAnObject"]
                        target.writestr(item.filename, json.dumps(manifest))
                    else:
                        target.writestr(item, source.read(item.filename))
            with self.assertRaisesRegex(PackageValidationError, "dependency_entry_invalid"):
                validate(str(malformed))

    def test_rejects_unsafe_declared_library_resource_path(self):
        with tempfile.TemporaryDirectory() as temporary:
            package = write_package(Path(temporary), QUIZZES[0])
            malformed = Path(temporary) / "unsafe-resource-path.h5p"
            with zipfile.ZipFile(package) as source, zipfile.ZipFile(malformed, "w") as target:
                for item in source.infolist():
                    if item.filename.endswith("/library.json"):
                        library = json.loads(source.read(item.filename))
                        library["preloadedJs"] = [{"path": "../outside.js"}]
                        target.writestr(item.filename, json.dumps(library))
                    else:
                        target.writestr(item, source.read(item.filename))
            with self.assertRaisesRegex(PackageValidationError, "library_resource_path_invalid"):
                validate(str(malformed))

if __name__ == "__main__":
    unittest.main()
