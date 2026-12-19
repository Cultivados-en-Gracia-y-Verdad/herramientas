"""Build a local Filemón pair. No Git writes or publication."""
from collections import Counter, defaultdict
import json
from pathlib import Path
import tempfile
import xml.etree.ElementTree as ET

import audit_filemon as a
from filemon_evidence import RULES
import review_filemon as ai
import retry_filemon

ROOT = a.ROOT
EXPORT = ROOT / "exports" / a.REV
require = ai.require


def digest(data):
    return a.sha256(data).hexdigest()


def serialize(obj):
    return ai.encode(obj) + b"\n"


def evidence(gap, context, spine, words):
    uid = gap["id"]
    spanish, kind, tr, window, target, lemma, gloss, note = RULES[uid]
    require(gap["spanish"] == spanish, f"LPF mismatch {uid}")
    v = gap["verse"]
    if kind == "boundary":
        require(v == "1:11" and uid in {"10:12", "10:13"}, "Unexpected verse boundary")
        v = "1:12"
    ctx = context[v]
    require(ctx["tr"].count(tr) == 1, f"Ambiguous TR context {uid}")
    forms = [word for key, word in ctx["native"]]
    phrase = window.split()
    starts = [i for i in range(len(forms)) if forms[i:i+len(phrase)] == phrase]
    require(len(starts) == 1, f"Nonunique native context {uid}")
    start = starts[0]
    span = ctx["native"][start:start+len(phrase)]
    record = dict(kind=kind, sourceVerse=v, trExcerpt=tr, nativeContext=window,
                  reason=note, correspondence=None, grammarTransfer=False, verifiedTRLink=False)
    if kind == "difference":
        require(target == "!", f"Unexpected target {uid}")
        return record
    matches = [key for key, word in span if word == target]
    require(len(matches) == 1 and matches[0] in ctx["unused"], f"Unavailable target {uid}")
    key = matches[0]
    w, row = words[key], spine[key]
    require(w.get("lemma") == row["lemma"] == lemma and row["es"] == gloss
            and w.text == target and a.clean(row["surface"]) == a.clean(target), f"Lexical mismatch {uid}")
    record["correspondence"] = dict(terminal=key, nativeId=w.get("{http://www.w3.org/XML/1998/namespace}id"),
                                    surface=target, lemma=lemma, nativeGloss=gloss, state="machine-evidence")
    return record


def checked_review(data):
    request_id = digest(ai.request(data) + a.REV.encode() + ai.TR_HASH.encode())
    path = ai.CACHE / request_id / "response.json"
    if not path.is_file():
        return {}, None
    raw = path.read_bytes()
    response = json.loads(raw)
    ai.render(data, response, request_id)
    rejected = {}
    reviews = ai.validate(data, json.loads(response["output"][0]["content"][0]["text"])["reviews"],
                          rejected=rejected)
    return {r["id"]: r for r in reviews if r["keys"]}, dict(
        model=ai.MODEL, requestSha256=request_id, responseSha256=digest(raw), rejected=rejected)


def resolve(data, files, proposals):
    alignment = json.loads(files[a.ALIGN])
    inventory = a.inventory(files[a.TEXT], alignment)
    units = {u["unitId"]: u for _, u, _ in inventory}
    d = json.loads(files[a.ADV])
    root = ET.fromstring(files[a.XML])
    rows = list(map(json.loads, files[a.TOK].splitlines()))
    index, words = a.native(root, rows, d)
    spine = dict(zip(index.values(), rows))
    paths, extra, _ = a.forest(root, d)
    require([g["id"] for g in data["gaps"]] == list(RULES), "Gap inventory changed")
    resolved, by_token = {}, defaultdict(list)
    for gap in data["gaps"]:
        uid = gap["id"]
        item = evidence(gap, data["context"], spine, words)
        link = item["correspondence"]
        if link:
            key = link["terminal"]
            require(index[link["nativeId"]] == key and key not in gap["existing"], uid)
            by_token[key].append(uid)
            candidate = proposals.get(uid)
            if candidate and candidate["keys"] == [key] and item["trExcerpt"] in candidate["quote"]:
                ai.check_evidence(gap, candidate, data["context"])
                link["method"] = "openai-and-pinned-context"
            else:
                link["method"] = "pinned-context"
            link["nativeGroupPath"] = paths[key]
        resolved[uid] = item
    for key, ids in by_token.items():
        if len(ids) > 1:
            common = set.intersection(*(set(units[i][a.TR]) for i in ids))
            require(len(common) == 1 and all(resolved[i]["kind"] == "shared" for i in ids),
                    f"Unsupported sharing {key}")
            for uid in ids:
                resolved[uid]["sharedWith"] = [i for i in ids if i != uid]
    projection = [dict(reference=ref, unitId=u["unitId"], charStart=u["charStart"], charEnd=u["charEnd"],
                       publishedCoverage=state, supplement=resolved.get(u["unitId"]))
                  for ref, u, state in inventory]
    require(all((r["supplement"] is None) == (r["publishedCoverage"] == "full") for r in projection),
            "Incomplete gap accounting")
    return projection, extra, words, by_token


def build():
    files = a.inputs()
    a.report(files)
    data = ai.prepare()
    proposals, provenance = checked_review(data)
    try:
        proposals.update(retry_filemon.load(data, provenance))
    except (ValueError, KeyError, TypeError, IndexError):
        print("Invalid follow-up withheld. Using the original evidence only.")
    projection, extra, words, by_token = resolve(data, files, proposals)
    d, m = json.loads(files[a.ADV]), json.loads(files[a.MAN])
    require(d["approval"] is None and "lpfEvidence" not in d, "Unexpected baseline")
    scripts = {p: digest((ROOT / p).read_bytes()) for p in
               ("audit_filemon.py", "review_filemon.py", "filemon_evidence.py", "retry_filemon.py", "resolve_filemon.py")}
    if provenance:
        provenance.pop("rejected", None)
        if "followup" in provenance:
            provenance["followup"].pop("rejected", None)
    lock = dict(inputs=a.HASH, trFile=ai.TR_PATH, trSha256=ai.TR_HASH, revision=a.REV, review=provenance)
    counts = Counter(r["publishedCoverage"] for r in projection)
    kinds = Counter(r["supplement"]["kind"] for r in projection if r["supplement"])
    supplemental = sum(map(len, by_token.values()))
    stats = dict(published=dict(counts), classifications=dict(kinds), accountedUnits=len(projection),
                 supplementalUnits=supplemental, distinctSupplementalTerminals=len(by_token), newVerifiedLinks=0)
    # Native v2 semantics remain intact. Consumers must opt in to the lexical extension.
    d["lpfEvidence"] = dict(schema="lpf-macula-evidence", schemaVersion=1, version="1.0.0", status="machine-unreviewed",
        policy="Supplemental lexical evidence only. Never infer TR identity, LPF grammar or approval.",
        inputs=lock, scripts=scripts, originalGenerator=d["generator"], originalDestination=d["destination"],
        statistics=stats, units=projection, sourceGroupAttributes={k: v for k, v in extra.items() if v},
        sourceWordAttributes={k: {name: value for name, value in w.items() if name in
            ("class", "role", "rule", "type", "morph", "discontinuous", "junction", "referent", "frame",
             "subjref", "tense", "voice", "case", "gender", "person", "number", "mood")}
            for k, w in words.items()})
    d["generator"] = dict(version="1.0.0", sha256=digest(ai.encode(scripts)),
                          lockSha256=digest(ai.encode(lock)))
    d["destination"] = dict(d["destination"], commit=a.REV)
    raw = serialize(d)
    m.update(generator=d["generator"], destination=d["destination"], sha256=digest(raw),
             scope=d["scope"], dataset=d["dataset"], version=d["version"],
             lpfEvidence={k: d["lpfEvidence"][k] for k in ("schema", "schemaVersion", "version", "status", "statistics")})
    return {a.ADV: raw, a.MAN: serialize(m)}


def verify(pair):
    require(set(pair) == {a.ADV, a.MAN}, "Unexpected export path")
    d, m = json.loads(pair[a.ADV]), json.loads(pair[a.MAN])
    require(m["sha256"] == digest(pair[a.ADV]) and m["path"] == a.ADV, "Invalid manifest checksum")
    require(all(m[k] == d[k] for k in ("book", "upstream", "destination", "generator", "statistics", "scope", "dataset", "version")),
            "Manifest metadata mismatch")
    baseline = json.loads(a.inputs()[a.ADV])
    require(all(d[k] == value for k, value in baseline.items() if k not in ("generator", "destination")),
            "Protected baseline changed")
    require(pair == build(), "Regenerated pair differs")
    return d["lpfEvidence"]


def summary(ext):
    s = ext["statistics"]
    lines = ["# Filemón · LPF evidence", "",
             f"**{s['accountedUnits']} LPF units accounted for.** Published coverage remains "
             f"{s['published']['full']} full, {s['published']['partial']} partial and {s['published']['absent']} absent.",
             "", f"The advisory includes {s['supplementalUnits']} machine-generated lexical comparisons involving "
             f"{s['distinctSupplementalTerminals']} native tokens. It explains {s['classifications']['difference']} "
             "differences without adding a link. No new TR identity or grammatical claim is verified.",
             "", "The TR verse file supplies wording only. Its token bridge remains unavailable. "
             "The 1:11 links retain LPF numbering. Shared references in 1:18 use one native verb.",
             "", "| LPF | Unit | Comparison | TR wording | Native evidence | Reason |",
             "|---|---|---|---|---|---|"]
    for row in ext["units"]:
        item = row["supplement"]
        if not item:
            continue
        link = item["correspondence"]
        label = "No link" if not link else link["terminal"] + " " + link["surface"]
        if link and link["method"].startswith("openai"):
            label += " (OpenAI + local checks)"
        lines.append(f"| {row['reference']} | {RULES[row['unitId']][0]} | {item['kind']} | "
                     f"{item['trExcerpt']} | {label} | {item['reason']} |")
    return "\n".join(lines) + "\n"


def export(base=EXPORT):
    pair = build()
    ext = verify(pair)
    folder = base / digest(pair[a.ADV])
    base.mkdir(parents=True, exist_ok=True)
    if not folder.exists():
        with tempfile.TemporaryDirectory(dir=base) as tmp:
            stage = Path(tmp) / "pair"
            for name, raw in pair.items():
                path = stage / name
                path.parent.mkdir(parents=True, exist_ok=True)
                path.write_bytes(raw)
            require(all((stage / name).read_bytes() == raw for name, raw in pair.items()), "Write failed")
            stage.rename(folder)
    require({p.relative_to(folder).as_posix() for p in folder.rglob("*") if p.is_file()} == set(pair)
            and all((folder / name).read_bytes() == raw for name, raw in pair.items()), "Local export changed")
    report = base / "Filemon-Resolution.md"
    report.write_text(summary(ext), encoding="utf-8")
    print("Validated local pair", folder)
    print("LPF evidence", report)
    return report


def main():
    import argparse
    import subprocess
    import sys
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--follow-up", action="store_true", help="Offer one budgeted retry for rejected findings")
    parser.add_argument("--open", action="store_true", help="Open the local resolution in macOS")
    args = parser.parse_args()
    report = export()
    if args.follow_up:
        data = ai.prepare()
        _, provenance = checked_review(data)
        try:
            if provenance is None:
                if ai.run(live=True):
                    report = export()
            elif retry_filemon.load(data, provenance, live=True) or "followup" in provenance:
                report = export()
        except (OSError, ValueError, EOFError, KeyError, TypeError, IndexError) as error:
            print(f"Optional review stopped ({type(error).__name__}). Existing local pair preserved.")
    if args.open and sys.platform == "darwin":
        opened = subprocess.run(["/usr/bin/open", "-t", str(report)], stderr=subprocess.DEVNULL)
        if opened.returncode:
            print(report.read_text(encoding="utf-8"))


if __name__ == "__main__":
    main()
