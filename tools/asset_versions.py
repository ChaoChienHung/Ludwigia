#!/usr/bin/env python3
"""Set every local asset's `?v=` cache-busting stamp from the asset's own content.

Pages load site files as `core/site/08-page-context.js?v=...`. When those stamps were
dates typed by hand, one stamp covered many files and lived in 100+ generated pages, so
nobody bumped it and browsers kept running old code. Here the stamp is the first 10 hex
digits of the SHA-256 of the file it points at: it changes exactly when that file changes.

Only references that already carry `?v=` are touched, in two forms:

    src="..."/href="..." attributes in .html files
    url(...) in .css files (e.g. `@import url("./site/shared.css?v=...")`)

Paths are resolved against the referring file's folder; `{{REPO_PREFIX}}` (shell and
content partials) means the repo root. External URLs and paths that do not exist are left
alone. CSS files are stamped first and repeatedly until stable, since a stylesheet's hash
depends on the stamps of the stylesheets it imports.

Usage:
    python3 tools/asset_versions.py            # rewrite stale stamps in tracked files
    python3 tools/asset_versions.py --check    # exit 1 and list stale stamps
"""

from __future__ import annotations

import argparse
import hashlib
import os
import re
import subprocess
import sys
from functools import lru_cache

REPO_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
REPO_PREFIX = "{{REPO_PREFIX}}"
HASH_LEN = 10

# Built bundles (already content-hashed by Vite) and third-party code are not ours to stamp.
SKIP_PARTS = {"node_modules", "vendor", "_dist", "_floral_dist", "floral-assets"}
SKIP_PREFIXES = ("portals/assets/",)

_PATH = r"""[^"'()\s?#]+"""
_ATTR_RE = re.compile(r"""(?P<head>\b(?:src|href)=")(?P<path>""" + _PATH + r""")\?v=(?P<v>[^"&#]*)(?P<tail>")""")
_CSS_URL_RE = re.compile(r"""(?P<head>url\(\s*["']?)(?P<path>""" + _PATH + r""")\?v=(?P<v>[^"')&#\s]*)(?P<tail>)""")


@lru_cache(maxsize=None)
def file_hash(abs_path: str) -> str:
    with open(abs_path, "rb") as f:
        return hashlib.sha256(f.read()).hexdigest()[:HASH_LEN]


def _target(ref: str, referrer_dir: str) -> str | None:
    if re.match(r"^[a-z][a-z0-9+.-]*:|^//", ref, re.I):
        return None  # http:, https:, data:, protocol-relative
    if ref.startswith(REPO_PREFIX):
        path = os.path.join(REPO_DIR, ref[len(REPO_PREFIX):])
    elif ref.startswith("/"):
        path = os.path.join(REPO_DIR, ref.lstrip("/"))
    else:
        path = os.path.join(referrer_dir, ref)
    path = os.path.normpath(path)
    return path if os.path.isfile(path) else None


def stamp_text(text: str, referrer_path: str, hasher=None) -> str:
    """Return `text` with every resolvable `?v=` stamp set to its target's content hash."""
    hasher = hasher or file_hash
    referrer_dir = os.path.dirname(os.path.abspath(referrer_path))
    pattern = _CSS_URL_RE if referrer_path.endswith(".css") else _ATTR_RE

    def repl(m: re.Match[str]) -> str:
        target = _target(m.group("path"), referrer_dir)
        if not target:
            return m.group(0)
        return f"{m.group('head')}{m.group('path')}?v={hasher(target)}{m.group('tail')}"

    return pattern.sub(repl, text)


def asset_version(rel_from_repo: str) -> str:
    """Stamp for a repo-relative path, for generators that build a URL themselves."""
    return file_hash(os.path.normpath(os.path.join(REPO_DIR, rel_from_repo)))


def tracked_files() -> list[str]:
    try:
        out = subprocess.run(
            ["git", "ls-files", "-z", "--", "*.html", "*.css"],
            cwd=REPO_DIR, capture_output=True, check=True,
        ).stdout.decode("utf-8")
        files = [p for p in out.split("\0") if p]
    except (OSError, subprocess.CalledProcessError):
        files = []
        for root, dirs, names in os.walk(REPO_DIR):
            dirs[:] = [d for d in dirs if not d.startswith(".") and d not in SKIP_PARTS]
            for name in names:
                if name.endswith((".html", ".css")):
                    files.append(os.path.relpath(os.path.join(root, name), REPO_DIR))
    keep = []
    for rel in files:
        rel = rel.replace(os.sep, "/")
        if SKIP_PARTS.intersection(rel.split("/")) or rel.startswith(SKIP_PREFIXES):
            continue
        if os.path.isfile(os.path.join(REPO_DIR, rel)):
            keep.append(rel)
    return sorted(keep)


def run(check: bool, files: list[str] | None = None) -> list[str]:
    """Stamp `files` (default: every tracked .html/.css); return the ones that were stale."""
    files = tracked_files() if files is None else files
    css = [f for f in files if f.endswith(".css")]
    html = [f for f in files if not f.endswith(".css")]
    contents = {}
    for rel in files:
        with open(os.path.join(REPO_DIR, rel), encoding="utf-8") as fh:
            contents[rel] = fh.read()
    current = dict(contents)

    # Stylesheets import stylesheets, so settle their stamps first. A tracked stylesheet is
    # hashed from its stamped text in memory, which is what will be written (or, with
    # --check, what should be on disk).
    def hasher(abs_path: str) -> str:
        rel = os.path.relpath(abs_path, REPO_DIR).replace(os.sep, "/")
        if rel in current:
            return hashlib.sha256(current[rel].encode("utf-8")).hexdigest()[:HASH_LEN]
        return file_hash(abs_path)

    for _ in range(10):
        changed = False
        for rel in css:
            new = stamp_text(current[rel], os.path.join(REPO_DIR, rel), hasher)
            if new != current[rel]:
                current[rel], changed = new, True
        if not changed:
            break
    for rel in html:
        current[rel] = stamp_text(current[rel], os.path.join(REPO_DIR, rel), hasher)

    stale = [rel for rel in files if current[rel] != contents[rel]]
    if not check:
        for rel in stale:
            with open(os.path.join(REPO_DIR, rel), "w", encoding="utf-8") as fh:
                fh.write(current[rel])
    file_hash.cache_clear()
    return stale


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description=__doc__.split("\n\n")[0])
    parser.add_argument("--check", action="store_true", help="report stale stamps without writing")
    args = parser.parse_args(argv)
    stale = run(check=args.check)
    if args.check:
        if stale:
            print("Stale ?v= asset stamps (run `python3 cli.py stamp-assets`): " + ", ".join(stale), file=sys.stderr)
            return 1
        print("All ?v= asset stamps match their files.")
        return 0
    for rel in stale:
        print(f"Stamped: {rel}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
