#!/usr/bin/env python3
"""Validate H5P package archive safety and required metadata/library closure."""
from __future__ import annotations

import json
import sys
import stat
import zipfile
import zlib
from pathlib import PurePosixPath


MAX_ARCHIVE_BYTES = 20 * 1024 * 1024
MAX_UNCOMPRESSED_BYTES = 50 * 1024 * 1024
MAX_FILES = 500
MAX_COMPRESSION_RATIO = 100


class PackageValidationError(ValueError):
    pass


def validate(path: str) -> dict:
    file_path = __import__("pathlib").Path(path)
    if file_path.suffix.lower() != ".h5p":
        raise PackageValidationError("file_extension_invalid")
    if file_path.stat().st_size > MAX_ARCHIVE_BYTES:
        raise PackageValidationError("archive_too_large")
    try:
        archive = zipfile.ZipFile(file_path)
    except (zipfile.BadZipFile, OSError):
        raise PackageValidationError("archive_invalid") from None

    with archive:
        infos = archive.infolist()
        if not infos or len(infos) > MAX_FILES:
            raise PackageValidationError("file_count_invalid")
        names = [entry.filename for entry in infos]
        if len(names) != len(set(names)):
            raise PackageValidationError("duplicate_archive_path")
        # Reject encrypted entries before testzip attempts to decrypt/read them.
        # ZIP encryption is unsupported; this also gives callers a stable error code.
        if any(entry.flag_bits & 0x1 for entry in infos):
            raise PackageValidationError("encrypted_archive_not_supported")
        # Enforce central-directory metadata limits before reading/decompressing any
        # member. Calling testzip() first would let a small compression bomb consume
        # excessive CPU/memory before the declared expansion limits are checked.
        total = 0
        for entry in infos:
            name = entry.filename
            posix = PurePosixPath(name)
            if posix.is_absolute() or ".." in posix.parts or "\\" in name or "\x00" in name or (posix.parts and ":" in posix.parts[0]):
                raise PackageValidationError("unsafe_archive_path")
            if stat.S_ISLNK(entry.external_attr >> 16):
                raise PackageValidationError("symlink_archive_entry_not_supported")
            total += entry.file_size
            if entry.file_size and entry.file_size / max(entry.compress_size, 1) > MAX_COMPRESSION_RATIO:
                raise PackageValidationError("compression_ratio_exceeded")
        if total > MAX_UNCOMPRESSED_BYTES:
            raise PackageValidationError("uncompressed_size_exceeded")

        # Read every member only after size/ratio/path checks: this verifies local
        # headers, decompression and CRC for all executable and non-executable resources.
        try:
            corrupt_member = archive.testzip()
        except (zipfile.BadZipFile, RuntimeError, OSError, EOFError, zlib.error):
            raise PackageValidationError("archive_member_corrupt") from None
        if corrupt_member is not None:
            raise PackageValidationError("archive_member_corrupt")
        if "h5p.json" not in names or "content/content.json" not in names:
            raise PackageValidationError("required_root_entry_missing")

        try:
            manifest = json.loads(archive.read("h5p.json"))
            content = json.loads(archive.read("content/content.json"))
        except (UnicodeDecodeError, json.JSONDecodeError, KeyError):
            raise PackageValidationError("package_json_invalid") from None

        required = ("title", "language", "mainLibrary", "embedTypes", "preloadedDependencies")
        if any(key not in manifest for key in required):
            raise PackageValidationError("manifest_field_missing")
        if not isinstance(manifest["title"], str) or not manifest["title"].strip():
            raise PackageValidationError("manifest_title_invalid")
        if not isinstance(manifest["embedTypes"], list) or not manifest["embedTypes"]:
            raise PackageValidationError("embed_types_invalid")
        if not isinstance(manifest["mainLibrary"], str) or not manifest["mainLibrary"].strip():
            raise PackageValidationError("main_library_invalid")
        if not isinstance(manifest["preloadedDependencies"], list) or not manifest["preloadedDependencies"]:
            raise PackageValidationError("dependencies_invalid")
        if any(not isinstance(item, dict) for item in manifest["preloadedDependencies"]):
            raise PackageValidationError("dependency_entry_invalid")
        if not isinstance(content, dict):
            raise PackageValidationError("content_json_invalid")

        libraries = {}
        for entry_name in names:
            if not entry_name.startswith("libraries/") or not entry_name.endswith("/library.json"):
                continue
            try:
                library = json.loads(archive.read(entry_name))
            except (UnicodeDecodeError, json.JSONDecodeError):
                raise PackageValidationError("library_json_invalid") from None
            machine = library.get("machineName")
            version = (library.get("majorVersion"), library.get("minorVersion"))
            if not machine or machine in libraries:
                raise PackageValidationError("library_identity_invalid")
            if not all(isinstance(value, int) and value >= 0 for value in version):
                raise PackageValidationError("library_version_invalid")
            if library.get("runnable") not in (0, 1):
                raise PackageValidationError("library_runnable_invalid")
            folder = entry_name.rsplit("/", 1)[0]
            if not isinstance(library.get("preloadedJs", []), list) or not isinstance(library.get("preloadedCss", []), list):
                raise PackageValidationError("library_resources_invalid")
            if not folder.endswith(f"{machine}-{version[0]}.{version[1]}"):
                raise PackageValidationError("library_folder_mismatch")
            libraries[machine] = (version, folder, library)

        main = manifest["mainLibrary"]
        if main not in libraries or libraries[main][2].get("runnable") != 1:
            raise PackageValidationError("main_library_missing_or_not_runnable")
        for dependency in manifest["preloadedDependencies"]:
            machine = dependency.get("machineName")
            actual = libraries.get(machine)
            if actual is None or actual[0] != (dependency.get("majorVersion"), dependency.get("minorVersion")):
                raise PackageValidationError("declared_dependency_missing_or_version_mismatch")
            folder = actual[1]
            semantics_path = f"{folder}/semantics.json"
            if semantics_path not in names:
                raise PackageValidationError("library_semantics_missing")
            try:
                semantics = json.loads(archive.read(semantics_path))
            except (UnicodeDecodeError, json.JSONDecodeError):
                raise PackageValidationError("library_semantics_invalid") from None
            if not isinstance(semantics, list):
                raise PackageValidationError("library_semantics_invalid")
            for resource_type in ("preloadedJs", "preloadedCss"):
                for resource in actual[2].get(resource_type, []):
                    if not isinstance(resource, dict):
                        raise PackageValidationError("library_resource_invalid")
                    relative = resource.get("path", "")
                    if (not isinstance(relative, str) or not relative or relative.startswith("/")
                        or "\\" in relative or "\x00" in relative
                        or any(part in ("", ".", "..") for part in relative.split("/"))
                        or ":" in relative.split("/")[0]):
                        raise PackageValidationError("library_resource_path_invalid")
                    if f"{folder}/{relative}" not in names:
                        raise PackageValidationError("library_resource_missing")
        return {
            "status": "valid",
            "title": manifest["title"],
            "mainLibrary": main,
            "mainLibraryVersion": f"{libraries[main][0][0]}.{libraries[main][0][1]}",
            "libraryCount": len(libraries),
            "fileCount": len(infos),
            "uncompressedBytes": total,
        }


if __name__ == "__main__":
    try:
        for package in sys.argv[1:]:
            result = validate(package)
            print(json.dumps({"file": package, **result}, ensure_ascii=False))
    except PackageValidationError as error:
        print(json.dumps({"status": "invalid", "error": str(error)}), file=sys.stderr)
        raise SystemExit(1)
