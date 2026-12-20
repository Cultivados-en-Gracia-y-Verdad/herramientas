"""Single book release workflow. Only exact three-file publication completes a book."""
import argparse
import json
import subprocess
import sys

import next_book as pair
import publish_verification as verification
from verification_handoff import ROOT, phm

BOOKS = ("filemon", *pair.BOOKS)


def save(book, status, **details):
    record = dict(book=book, status=status, complete=status == "published", **details)
    folder = ROOT / "handoff" / "local-status"
    folder.mkdir(parents=True, exist_ok=True)
    pair.gpt.write(folder / (book + ".json"), pair.gpt.encode(record) + b"\n")
    return record


def receipt(book, head, files):
    adv, man = pair.paths(book)
    if adv not in files or man not in files:
        return None
    hashes = {p: pair.digest(pair.blob(p, head)) for p in (adv, man)}
    path = phm.LEDGER if book == "filemon" else ROOT / "exports" / book / hashes[adv] / "ledger.json"
    if not path.exists():
        return None
    ledger = json.loads(path.read_bytes())
    if ledger["status"] == "published" and ledger["sha256"] == hashes:
        return ledger["verification"]
    return None


def run(book, check_only=False):
    pair.check(book in BOOKS, "Unknown book")
    name = verification.manifest_path(book)
    save(book, "check incomplete")
    head = pair.refresh()
    files = pair.tree(pair.REPO, head)
    state = receipt(book, head, files)
    # An existing release must replay against its original checkedRevision.
    # Never refresh that receipt just because another book was merged.
    if name not in files and not (state and state["finished"] is True):
        if check_only:
            return save(book, "verification unpublished", main=head)
        if book == "filemon":
            phm.run(live=True)
        else:
            review = pair.run(book, live=True, return_ledger=True)
            if review and review.get("unsupportedFeatures"):
                return save(book, "verification contract blocked", main=review["verification"]["checkedRevision"],
                            unsupportedFeatures=review["unsupportedFeatures"])
        head = pair.git(pair.REPO, "rev-parse", "origin/main")
        state = receipt(book, head, pair.tree(pair.REPO, head))
        if not state or state["finished"] is not True:
            return save(book, "advisory publication or review pending", main=head)
    result = verification.prepare(book, check_only=check_only)
    pair.check(result["book"] == book and result["path"] == name, "Unexpected verification result")
    return save(**result)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("book", choices=BOOKS)
    parser.add_argument("--check", action="store_true", help="Check main without review or branch preparation")
    parser.add_argument("--open", action="store_true", help="Open the local Markdown evidence report on macOS")
    args = parser.parse_args()
    try:
        result = run(args.book, args.check)
        print(args.book, "COMPLETE" if result["complete"] else "INCOMPLETE", result["status"], result["main"])
        if "push" in result:
            print(result["branch"], result["commit"], result["push"], result["compare"], sep="\n")
        if args.open and sys.platform == "darwin":
            report = phm.REPORT if args.book == "filemon" else ROOT / (args.book + "-Verification.md")
            if report.exists():
                subprocess.run(["/usr/bin/open", "-t", str(report)], check=False)
        if args.check and not result["complete"]:
            sys.exit(1)
    except (ValueError, OSError, KeyError, TypeError, EOFError, subprocess.CalledProcessError) as exc:
        sys.exit(f"Book completion unconfirmed. {exc}")
