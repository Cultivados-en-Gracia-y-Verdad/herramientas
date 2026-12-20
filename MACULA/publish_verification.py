"""Prepare one verification-only branch or check its publication. Never push."""
import argparse
import json
from pathlib import Path
import subprocess
import tempfile

import multi_handoff as handoff
from next_book import (BOOKS, REPO, REMOTE, available, blob, check, clean, digest, git,
                       refresh, tree)


def manifest_path(book):
    check(book in ("filemon", *BOOKS), "Unsupported book")
    return f"advisories/macula/{book}.macula-verification.manifest.json"


def regenerate(book, base):
    check(git(REPO, "rev-parse", "origin/main") == base, "Stale main")
    record = handoff.build(book)
    raw = (json.dumps(record, indent=2, sort_keys=True, ensure_ascii=False) + "\n").encode()
    draft = handoff.ROOT / "handoff" / manifest_path(book)
    if draft.exists():
        check(draft.read_bytes() == raw, "Local verification manifest differs")
    return raw


def validate_delta(repo, base, revision, book, raw):
    name = manifest_path(book)
    before, after = tree(repo, base), tree(repo, revision)
    entry = after.pop(name, b"")
    check(name not in before and before == after and entry.startswith(b"100644 blob "),
          "Expected only one new regular verification manifest")
    check(handoff.john.a.git(repo, "cat-file", "blob", revision + ":" + name) == raw,
          "Verification bytes changed")


def prepare(book, check_only=False):
    name = manifest_path(book)
    base = refresh()
    raw = regenerate(book, base)
    identity = dict(book=book, main=base, path=name, sha256=digest(raw), scope="LPF lexical advisory")
    existing = tree(REPO, base).get(name)
    if existing:
        check(existing.startswith(b"100644 blob ") and blob(name, base) == raw,
              "Existing verification differs. Refusing replacement.")
        return dict(identity, status="published")
    if check_only:
        return dict(identity, status="unpublished")
    branch = f"macula/{book}-verification-{digest(raw)[:12]}"
    available(REPO, base, branch)
    with tempfile.TemporaryDirectory() as tmp:
        wt = Path(tmp).resolve() / "work"
        git(REPO, "worktree", "add", "--detach", "--no-checkout", str(wt), base)
        try:
            git(wt, "sparse-checkout", "set", "--no-cone", "/" + name)
            git(wt, "checkout", "--detach", base)
            clean(wt)
            target = wt / name
            check(git(wt, "rev-parse", "HEAD") == base and target.resolve() == target
                  and not target.is_symlink(), "Unsafe worktree")
            target.parent.mkdir(parents=True, exist_ok=True)
            with target.open("xb") as stream:
                stream.write(raw)
            git(wt, "add", "--", name)
            staged = git(wt, "write-tree")
            validate_delta(wt, base, staged, book, raw)
            check(regenerate(book, base) == raw, "Verification changed during preparation")
            available(REPO, base, branch)
            git(wt, "commit", "-m", f"Publish {book} MACULA lexical verification manifest")
            commit = git(wt, "rev-parse", "HEAD")
            check(git(wt, "rev-list", "--parents", "-1", commit) == commit + " " + base
                  and git(wt, "rev-parse", "HEAD^{tree}") == staged, "Unexpected commit")
            validate_delta(wt, base, commit, book, raw)
            clean(wt)
            available(REPO, base, branch)
            git(REPO, "branch", branch, commit)
        finally:
            git(REPO, "worktree", "remove", "--force", str(wt))
    return dict(identity, status="branch prepared", branch=branch, commit=commit,
                push=f'git -C "{REPO}" push -u origin {branch}',
                compare=f"{REMOTE}/compare/main...{branch}?expand=1")


if __name__ == "__main__":
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("book", choices=handoff.BOOKS)
    cli.add_argument("--check", action="store_true", help="Check main without creating a branch")
    args = cli.parse_args()
    try:
        result = prepare(args.book, args.check)
        print(json.dumps(result, indent=2))
        if result["status"] == "unpublished":
            raise SystemExit(1)
    except (OSError, ValueError, KeyError, subprocess.CalledProcessError) as exc:
        cli.error(str(exc))
