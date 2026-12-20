"""Build local lexical verification manifests. No publication or paid calls."""
import argparse
import json
from pathlib import Path
import re
import tempfile

import book_verification as review
import john_books as john
import verify_filemon as phm
from book_verification import digest, encode, require

ROOT = john.ROOT
BOOKS = ("filemon", *john.BOOKS)
FIELDS = ("terminal", "unavailable", "sourceCode", "publishedCode", "structuredValue")


def replay(data, state):
    """Recreate only the ledger's recorded requests in an isolated offline cache."""
    relative = Path(data["book"]) / data["advisory"]
    source = review.CACHE / relative
    raw = (source / "verification.json").read_bytes()
    with tempfile.TemporaryDirectory() as tmp:
        for key in state["gpt"]["requests"]:
            require(re.fullmatch("[a-f0-9]{64}", key), "Invalid request digest")
            dest = Path(tmp) / relative / key
            dest.mkdir(parents=True)
            (dest / "response.json").write_bytes((source / key / "response.json").read_bytes())
        result = review.evaluate(data, live=False, cache=Path(tmp))
    require(raw == encode(result) + b"\n", "Independent review differs from saved evidence")
    expected = review.verification_state(result, state["checkedRevision"], published=True)
    require(expected["finished"] and result["questionVersion"] == 2 and
            encode(expected) == encode({k: state[k] for k in expected}), "Incomplete or inconsistent review")
    return digest(raw)


def build(book):
    require(book in BOOKS, "Unsupported book")
    require(phm.git("remote", "get-url", "--all", "origin") == john.REMOTE + ".git", "Unexpected origin")
    head = phm.git("rev-parse", "origin/main")
    adv, man = john.paths(book)
    pair = {p: phm.read(head, p) for p in (adv, man)}
    hashes = {p: digest(raw) for p, raw in pair.items()}
    receipt = phm.LEDGER if book == "filemon" else ROOT / "exports" / book / hashes[adv] / "ledger.json"
    require(receipt.is_file(), "No review ledger for this published pair")
    ledger = json.loads(receipt.read_bytes())
    require(ledger["status"] == "published" and ledger["approval"] is None and
            ledger["sha256"] == hashes, "No matching published receipt")
    state = ledger["verification"]
    rev = state["checkedRevision"]
    require(re.fullmatch("[0-9a-f]{40}", rev) and state["finished"] is True, "Incomplete verification")
    phm.git("merge-base", "--is-ancestor", rev, head)
    require(all(phm.read(rev, p) == raw for p, raw in pair.items()), "Published pair changed")
    d = json.loads(pair[adv])
    require(d["book"] == book and "lpfEvidence" in d, "Incompatible advisory")
    inputs = d["lpfEvidence"]["inputs"]
    upstream = d["upstream"]
    require(upstream["commit"] == john.a.PIN, "Wrong source revision")
    for path, sha in inputs["inputs"].items():
        if path in upstream["files"]:
            raw = john.a.git(john.a.GREEK, "cat-file", "blob", john.a.PIN + ":" + path)
            require(upstream["files"][path]["sha256"] == sha, "Wrong upstream digest")
        elif path in pair:  # Original pre-review pair at the advisory's input revision.
            raw = phm.read(inputs["revision"], path)
        else:
            raw = phm.read(rev, path)
            require(raw == phm.read(head, path), "Changed input " + path)
        require(digest(raw) == sha, "Wrong input digest " + path)
    for revision in {rev, head}:
        require(digest(phm.read(revision, inputs["trFile"])) == inputs["trSha256"], "TR changed")
    if book == "filemon":
        require(ledger["repository"] == john.REMOTE and
                digest(phm.REPORT.read_bytes()) == state["reportSha256"], "Filemón report mismatch")
        data = phm.verification_input(pair, rev)
    else:
        data = john.validate(book, pair, d["destination"]["commit"])
    evidence = replay(data, state)
    limits = state["unavailableFeatures"]
    lexical = sum(bool(u["supplement"]) for u in d["lpfEvidence"]["units"])
    require(len(data["cases"]) == lexical + len(limits), "Case inventory mismatch")
    scripts = [Path(__file__), Path(review.__file__), Path(john.a.__file__)]
    scripts += [Path(phm.__file__)] if book == "filemon" else [Path(john.__file__), ROOT / "john_evidence.py"]
    build_hash = digest(encode({p.name: digest(p.read_bytes()) for p in scripts}))
    require(phm.git("rev-parse", "origin/main") == head, "main changed during verification")
    return dict(schema="macula-verification-manifest", schemaVersion=1, version="1.0.0",
                dataset="macula-verification/" + book, book=book, scope=state["scope"],
                approval=None, grammarTransfer=False, checkedRevision=rev,
                advisorySha256=hashes[adv], manifestSha256=hashes[man],
                binding=state["gpt"]["binding"], evidenceSha256=evidence,
                cases=len(data["cases"]), lexicalCases=lexical, blockingCases=len(state["blockingCases"]),
                finished=state["finished"], status=state["status"],
                exclusions=[{f: limits[k][f] for f in FIELDS} for k in sorted(limits)],
                license=upstream["license"], attribution=upstream["attribution"],
                provenance=dict(publisher="MACULA Advisory Desk", repository=john.REMOTE,
                                source=upstream["repository"], commit=upstream["commit"],
                                dataset=d["dataset"], evidence="SHA-256 of archived verification.json"),
                generator=dict(version="1.0.0", sha256=build_hash))


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("book", choices=BOOKS)
    book = parser.parse_args().book
    try:
        raw = (json.dumps(build(book), indent=2, sort_keys=True, ensure_ascii=False) + "\n").encode()
        path = ROOT / "handoff/advisories/macula" / (book + ".macula-verification.manifest.json")
        path.parent.mkdir(parents=True, exist_ok=True)
        if not path.exists():
            with path.open("xb") as out:
                out.write(raw)
        require(path.read_bytes() == raw, "Existing draft differs. Retain it separately before rebuilding.")
        print("Local draft", path, digest(raw))
    except (ValueError, KeyError, OSError) as exc:
        parser.error(str(exc))
