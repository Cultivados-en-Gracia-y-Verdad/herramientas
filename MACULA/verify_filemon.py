"""Independent evidence checks against a published Filemón snapshot. No generation or paid calls."""
from collections import Counter, defaultdict
from hashlib import sha256
import json
import os
from pathlib import Path
import re
import tempfile
import unicodedata
import xml.etree.ElementTree as ET

import audit_filemon as a
import book_verification as books

REPO = a.ROOT / ".publisher/cgv-data"
LEDGER = a.ROOT / "filemon-publication.json"
REPORT = a.ROOT / "Filemon-Verification.md"
TR_PATH = "bibles/TR1894/tr1894.txt"
check = a.check


def git(*args):
    return a.git(REPO, *args).decode().strip()


def read(rev, name):
    return a.git(REPO, "cat-file", "blob", rev + ":" + name)


def norm(s):
    return "".join(c for c in unicodedata.normalize("NFD", s.casefold()) if c.isalpha())


def phrases(text):
    return [norm(t) for t in text.split() if norm(t)]


def locate(haystack, needle):
    return [i for i in range(len(haystack)) if haystack[i:i+len(needle)] == needle]


def check_spans(text, rows):
    verses = {line.split(" ", 2)[1]: line.split(" ", 2)[2] for line in text.decode().splitlines()
              if line.startswith("filemon ")}
    spans = {k: set() for k in verses}
    for ref, u, state in rows:
        v = ref.split()[-1]
        spans[v].update(range(u["charStart"], u["charEnd"]))
    for v, passage in verses.items():
        check(all(i in spans[v] for i, c in enumerate(passage) if c.isalnum()), "uncovered LPF text " + v)


def inspect(rows, ext, tr, index, words, spine, paths):
    check(len(rows) == len(ext["units"]), "unit count")
    by_verse = defaultdict(list)
    for key in index.values():
        by_verse[key.split("!")[0]].append(key)
    used = {index[rid] for _, u, _ in rows for rid in u[a.NATIVE]}
    parallels = defaultdict(list)
    for ref, u, state in rows:
        if state == "full" and len(u[a.NATIVE]) == 1:
            other = index[u[a.NATIVE][0]]
            parallels[(u["surface"].casefold(), words[other].text, spine[other]["morph"])].append(other)
    findings, shared = [], defaultdict(list)
    boundary_keys = []
    for (ref, u, state), record in zip(rows, ext["units"]):
        uid = u["unitId"]
        v = ref.split()[-1]
        check(record["reference"] == ref and state == record["publishedCoverage"] and
              all(record[k] == u[k] for k in ("unitId", "charStart", "charEnd")), uid)
        check(u["status"] == "confirmed", "LPF status " + uid)
        s = record["supplement"]
        if state == "full":
            check(s is None, uid)
            continue
        check(s and s["grammarTransfer"] is False and s["verifiedTRLink"] is False, uid)
        src, kind, link = s["sourceVerse"], s["kind"], s["correspondence"]
        check((kind == "boundary" and (v, src) == ("1:11", "1:12")) or
              (kind != "boundary" and v == src), "verse " + uid)
        keys = by_verse[src]
        forms = [norm(words[k].text) for k in keys]
        excerpt = s["trExcerpt"]
        check(excerpt and tr[src].count(excerpt) == 1, "TR quotation " + uid)
        span = phrases(s["nativeContext"])
        starts = locate(forms, span)
        check(span and len(starts) == 1, "native context " + uid)
        window = keys[starts[0]:starts[0]+len(span)]
        target = "—"
        if kind == "difference":
            check(link is None, "unexpected link " + uid)
            # A missing surface in a window cannot establish absence of an equivalent.
            # Check for a distinct TR form and the absence of a direct native gloss.
            different = [x for x in phrases(excerpt) if x not in span]
            check(different, "no observed difference " + uid)
            gloss_matches = [k for k in keys if norm(spine[k].get("es","")) == norm(u["surface"])]
            if gloss_matches:
                result = "check context"
                note = "Same Spanish gloss elsewhere or in context at " + ", ".join(gloss_matches)
            else:
                result = "text differs"
                note = "TR “" + excerpt + "” vs native “" + s["nativeContext"] + "”. No additional link."
        else:
            check(kind in {"form", "lexical", "boundary", "lemma", "shared"} and link, uid)
            k = link["terminal"]
            target = k + " " + words[k].text
            check(k in window and k not in used and index[link["nativeId"]] == k and
                  link["surface"] == words[k].text and link["lemma"] == words[k].get("lemma") and
                  link["nativeGloss"] == spine[k]["es"] and link["nativeGroupPath"] == paths[k] and
                  link["state"] == "machine-evidence", "terminal " + uid)
            shared[k].append((uid, u[a.TR], s))
            es = norm(u["surface"])
            same = [i for i in keys if i not in used and norm(spine[i].get("es", "")) == es]
            other = [i for i in parallels[(u["surface"].casefold(), words[k].text, spine[k]["morph"])]
                     if i.split("!")[0] != src]
            if kind == "boundary":
                check(starts == [0] and phrases(tr[src])[:len(span)] == span and
                      phrases(excerpt) == span, "boundary " + uid)
                boundary_keys.append((keys.index(k), len(span)))
                result, note = "check phrase", "Greek phrase matches across the verse boundary. Check the Spanish division."
            elif kind == "shared":
                result, note = "check phrase", "Shared TR ID. Check the expression as a whole before assigning any role."
            elif kind == "lemma":
                result, note = "check form", "Published gloss “" + spine[k]["es"] + "” differs from the LPF form."
            elif kind == "lexical":
                result, note = "check wording", "Native gloss “" + spine[k]["es"] + "”. TR verse text differs at this location."
            elif same == [k] and len(span) == 3 and window[1] == k and len(phrases(excerpt)) == 3 and (
                    phrases(excerpt)[::2] == span[::2]):
                result, note = "direct gloss", "Unique unused exact Spanish gloss with both Greek neighbors matching."
            else:
                result, note = "check wording", "Published gloss “" + spine[k]["es"] + "”. Check lexical equivalence."
            if other and kind in ("boundary", "form"):
                result = "LPF parallel"
                note = "Same Spanish wording, Greek form and morphology at " + ", ".join(other) + "."
        findings.append((v, uid, u["surface"], target, result, note))
    if boundary_keys:
        check(boundary_keys == [(i, len(boundary_keys)) for i in range(len(boundary_keys))], "relative clause order")
    for k, group in shared.items():
        ids = {uid for uid, _, _ in group}
        for uid, _, s in group:
            check(set(s.get("sharedWith", [])) == ids - {uid} and
                  (s["kind"] == "shared") == (len(ids) > 1), "sharing " + uid)
        if len(group) > 1:
            check(len(set.intersection(*(set(tokens) for _, tokens, _ in group))) == 1, "shared TR identity")
    stats = ext["statistics"]
    check(stats["supplementalUnits"] == sum(map(len, shared.values())) and
          stats["distinctSupplementalTerminals"] == len(shared) and
          stats["published"] == dict(Counter(state for _, _, state in rows)) and
          stats["classifications"] == dict(Counter(r["supplement"]["kind"] for r in ext["units"] if r["supplement"]))
          and stats["accountedUnits"] == len(rows) and stats["newVerifiedLinks"] == 0, "evidence statistics")
    return findings


def assess(ledger, revision):
    check(git("remote", "get-url", "origin") == ledger["repository"] + ".git", "repository")
    raw = {name: read(revision, name) for name in (a.ADV, a.MAN)}
    check({p: sha256(b).hexdigest() for p, b in raw.items()} == ledger["sha256"], "release identity")
    return validate_pair(raw, revision)


def validate_pair(raw, revision):
    d, m = json.loads(raw[a.ADV]), json.loads(raw[a.MAN])
    check(m["path"] == a.ADV and m["sha256"] == sha256(raw[a.ADV]).hexdigest() and
          all(d[k] == m[k] for k in ("scope", "dataset", "version", "book", "upstream", "destination",
                                    "generator", "statistics")), "manifest")
    ext = d["lpfEvidence"]
    check(d["approval"] is None and d["advisoryOnly"] is True and ext["status"] == "machine-unreviewed"
          and all(ext[k] == val for k, val in m["lpfEvidence"].items()), "approval or schema")
    f = {name: read(revision, name) for name in (a.TEXT, a.ALIGN, a.TOK, a.MORPH, TR_PATH)}
    for name, data in f.items():
        expected = ext["inputs"]["trSha256"] if name == TR_PATH else a.HASH[name]
        check(sha256(data).hexdigest() == expected, "stale input " + name)
    xml = a.git(a.GREEK, "cat-file", "blob", a.PIN + ":" + a.XML)
    check(sha256(xml).hexdigest() == a.HASH[a.XML], "XML pin")
    root = ET.fromstring(xml)
    alignment = json.loads(f[a.ALIGN])
    rows = a.inventory(f[a.TEXT], alignment)
    check_spans(f[a.TEXT], rows)
    tokens = list(map(json.loads, f[a.TOK].splitlines()))
    index, words = a.native(root, tokens, d)
    paths, extra, _ = a.forest(root, d)
    check(ext["sourceGroupAttributes"] == {k: val for k, val in extra.items() if val}, "group attributes")
    _, uses = a.project(rows, index, paths, alignment["readerTokenBridge"], d)
    tr = {line.split("@")[2].replace("PHM.1.", "1:"): line.split("@", 3)[3]
          for line in f[TR_PATH].decode().splitlines() if "@b57c001@PHM.1." in line}
    evidence = (rows, ext, tr, index, words, dict(zip(index.values(), tokens)), paths)
    findings = inspect(*evidence)
    differences = a.morphology(tokens, words, index, f[a.MORPH])
    flags = [(k, ", ".join(uses.get(k, [])), diff) for k, (fields, rawdiff, _) in differences.items()
             for diff in fields + rawdiff if not diff.startswith("class ")]
    return findings, flags, evidence


def atomic(path, content):
    with tempfile.NamedTemporaryFile("w", encoding="utf-8", dir=path.parent, delete=False) as stream:
        stream.write(content)
    os.replace(stream.name, path)


def verification_input(raw, revision):
    _, flags, evidence = validate_pair(raw, revision)
    return books.packet(raw[a.ADV], raw[a.MAN], evidence, flags)


def run(live=False):
    ledger = json.loads(LEDGER.read_text())
    ledger["verification"] = {"status": "incomplete", "finished": False}
    atomic(LEDGER, json.dumps(ledger, indent=2, sort_keys=True) + "\n")
    if live:
        check(git("remote", "get-url", "origin") == ledger["repository"] + ".git", "origin")
        git("fetch", "--no-tags", "origin", "refs/heads/main:refs/remotes/origin/main")
    revision = git("rev-parse", "origin/main")
    findings, flags, evidence = assess(ledger, revision)
    data = books.packet(read(revision, a.ADV), read(revision, a.MAN), evidence, flags)
    review = books.evaluate(data, live=live)
    check(revision == git("rev-parse", "origin/main"), "main changed during verification")
    state = books.verification_state(review, revision, ledger["status"] == "published")
    heading = "lexical advisory verified with limits" if state["finished"] and state["unavailableFeatures"] else (
        "evidence checks passed" if state["finished"] else "verification open")
    pending = [f[1] for f in findings if f[4].startswith("check ")]
    counts = Counter(f[4] for f in findings)
    lines = ["# Filemón · Evidence verification", "", f"**Published · {heading}**", "",
             f"**{len(state['blockingCases'])} blocking cases · {len(state['unavailableFeatures'])} excluded features.** "
             "Completion covers the lexical advisory only. The disputed features remain unresolved in the sources.", "",
             f"Checked local origin/main at `{revision}`. Both files match the release receipt. "
             "All 328 units match the LPF text and offsets. No letters or digits fall outside the units. "
             "All 334 native terminals and 246 groups pass structural checks.", "",
             "The 309 units with complete published links pass identity checks. Their translation choices "
             "were not reinterpreted. This audit checks the additional evidence without rerunning its generator.", "",
             f"**{len(pending)} of {len(findings)} gap decisions flagged by local checks.** "
             f"{counts['direct gloss']} direct gloss match, {counts['LPF parallel']} matching LPF parallels and "
             f"{counts['text differs']} documented "
             "text differences without new links. These checks do not prove canonical TR relationships.", "",
             "| LPF | ID | Spanish | Native | Result | Evidence |", "|---|---|---|---|---|---|"]
    lines.extend("| " + " | ".join(row) + " |" for row in findings)
    lines += ["", "## Morphology requiring source verification", "",
              "These comparisons use the provisional reading of raw XML codes documented in Filemon-Audit.md. "
              "Structured XML fields agree with MorphGNT. Preserve both readings until the discrepancy is explained. "
              "The separate part-of-speech classification differences remain in that audit.", "",
              "| Terminal | LPF units | Raw interpretation → structured fields |", "|---|---|---|"]
    lines.extend("| " + " | ".join(row) + " |" for row in flags)
    lines.extend(books.report_lines(data, review))
    lines += ["", "## Completion rule", "",
              "Publication confirms the file versions. Completion also requires independent evidence for "
              "each disputed comparison, or an explicit limit that prevents using that comparison beyond its support. "
              "A genuine edition difference can remain unlinked. GPT verification never grants human approval.", ""]
    atomic(REPORT, "\n".join(lines))
    ledger["verification"] = state
    ledger["verification"].update(report=REPORT.name,
                                  localFlags=pending, morphologyFlags=[x[0] for x in flags],
                                  pendingUnits=[x[5:] for x in review["open"] if x.startswith("unit/")],
                                  reportSha256=sha256(REPORT.read_bytes()).hexdigest())
    atomic(LEDGER, json.dumps(ledger, indent=2, sort_keys=True) + "\n")
    print(REPORT, dict(counts), len(flags), "morphology flags")


if __name__ == "__main__":
    import argparse
    import subprocess
    import sys
    parser = argparse.ArgumentParser()
    parser.add_argument("--live", action="store_true")
    parser.add_argument("--open", action="store_true")
    args = parser.parse_args()
    try:
        run(args.live)
        if args.open and sys.platform == "darwin":
            if subprocess.run(["/usr/bin/open", "-t", str(REPORT)], stderr=subprocess.DEVNULL).returncode:
                print(REPORT.read_text())
    except (ValueError, OSError, KeyError, TypeError, EOFError, subprocess.CalledProcessError) as exc:
        sys.exit(f"Verification incomplete. {exc}")
