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

    def test_rejects_wrong_extension(self):
        with tempfile.TemporaryDirectory() as temporary:
            package = Path(temporary) / "not-h5p.zip"
            package.write_bytes(b"not a zip")
            with self.assertRaisesRegex(PackageValidationError, "file_extension_invalid"):
                validate(str(package))


if __name__ == "__main__":
    unittest.main()
