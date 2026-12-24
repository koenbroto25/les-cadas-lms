#!/usr/bin/env python3
"""Safely extract an already validated H5P archive without following symlinks."""
from __future__ import annotations
import shutil
import sys
import zipfile
from pathlib import Path, PurePosixPath
from validate_h5p_packages import validate

def extract(package: str, destination: str) -> None:
    validate(package)
    root = Path(destination).resolve()
    root.mkdir(parents=True, exist_ok=True)
    with zipfile.ZipFile(package) as archive:
        for entry in archive.infolist():
            parts = PurePosixPath(entry.filename).parts
            target = root.joinpath(*parts).resolve()
            if target != root and root not in target.parents:
                raise ValueError("unsafe_archive_path")
            if entry.is_dir():
                target.mkdir(parents=True, exist_ok=True)
                continue
            target.parent.mkdir(parents=True, exist_ok=True)
            with archive.open(entry, "r") as source, target.open("xb") as output:
                shutil.copyfileobj(source, output)

if __name__ == "__main__":
    if len(sys.argv) != 3:
        raise SystemExit("usage: extract_h5p_package.py PACKAGE DESTINATION")
    extract(sys.argv[1], sys.argv[2])
