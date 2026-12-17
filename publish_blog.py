#!/usr/bin/env python3
"""Publish a blog post from the command line, without the CMS.

    python publish_blog.py my-article.md          # add, build, commit, push
    python publish_blog.py my-article.md --no-push  # build only, no commit/push
    python publish_blog.py --list                  # show posts currently in content/blog

The file must start with front matter:

    ---
    title: "..."
    date: 2026-12-17
    description: "..."
    cover_image: /assets/img/blog/xxx.jpg
    ---
    markdown body ...
"""
from __future__ import annotations

import shutil
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent
CONTENT = ROOT / "content" / "blog"


def run(cmd, **kw):
    print("$", " ".join(cmd) if isinstance(cmd, list) else cmd)
    return subprocess.run(cmd, cwd=ROOT, **kw)


def slug_of(path: Path) -> str:
    return path.stem.strip().lower().replace(" ", "-")


def cmd_list():
    files = sorted(CONTENT.glob("*.md")) if CONTENT.exists() else []
    if not files:
        print("content/blog is empty")
        return
    for f in files:
        head = f.read_text(encoding="utf-8")
        title = next((l.split(":", 1)[1].strip().strip('"') for l in head.splitlines() if l.startswith("title:")), "")
        date = next((l.split(":", 1)[1].strip() for l in head.splitlines() if l.startswith("date:")), "")
        print(f"{f.name:60s} {date:12s} {title[:70]}")


def main(argv):
    if not argv or argv[0] in ("-h", "--help"):
        print(__doc__)
        return 0
    if argv[0] == "--list":
        cmd_list()
        return 0

    src = Path(argv[0]).expanduser().resolve()
    no_push = "--no-push" in argv

    if not src.exists():
        print(f"File not found: {src}")
        return 1
    text = src.read_text(encoding="utf-8")
    if not text.lstrip().startswith("---"):
        print("The article needs YAML front matter (--- title: ... ---) at the top.")
        return 1

    CONTENT.mkdir(parents=True, exist_ok=True)
    dest = CONTENT / (slug_of(src) + ".md")
    if src.resolve() != dest.resolve():
        shutil.copyfile(src, dest)
    print(f"copied -> {dest.relative_to(ROOT)}")

    r = run([sys.executable, "build_blog.py"])
    if r.returncode != 0:
        print("build_blog.py failed — fix the error above, then run again.")
        return r.returncode

    if not no_push and (ROOT / ".git").exists():
        run(["git", "add", "-A"])
        run(["git", "commit", "-m", f"Blog: {dest.stem}"])
        run(["git", "push"])
    else:
        print("\nBuilt. (git not initialised here, or --no-push passed — nothing committed.)")

    print(f"\nDone. Article: /blog/{slug_of(src)}/  —  list: /blog/")
    return 0


if __name__ == "__main__":
    raise SystemExit(main(sys.argv[1:]))
