"""Read only the pinned Filemón inputs. Emit a Markdown audit on stdout."""
from collections import Counter, defaultdict
from hashlib import sha256
import json
from pathlib import Path
import re
import subprocess
import unicodedata
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parent
DATA = ROOT.parent.parent / "cgv-data"
GREEK = ROOT / "macula-greek"
REV = "12d2f306a9918a138af5a3b242a64577be1863ed"
BASE = "4c43f8963f02b90624a576b4ca12e3eaf2fedee4"
PIN = "8423afe47b9e8f24b7772e808af45c7159a6fe7e"
TEXT = "bibles/LBF/filemon.lbf.md"
ALIGN = "bibles/LBF/alignments/filemon.alignment.json"
TOK = "interlinears/NT/filemon.tokens.jsonl"
XML = "SBLGNT/lowfat/18-philemon.xml"
LICENSE = "LICENSE.md"
ADV = "advisories/macula/filemon.macula-advisory.json"
MAN = ADV[:-5] + ".manifest.json"
TABLE = "morphology/MorphGNT/README.md"
MORPH = "morphology/MorphGNT/78-Phm-morphgnt.txt"
HASH = {
    TEXT: "348fc1b8c49a00f592efceb7b4295258edc4c33ca7fa32ca2ac372bda7fa2d83",
    ALIGN: "128d11706ed044f1854fe3fae6dd845938a39ed1d7bfcd64c25a86111b9e717e",
    TOK: "4e56850325ed7f630709dc75bc1f97bdf41bdc7e4c60bdb5eb46efb8ffe2bab5",
    XML: "3782b340f3946192829fe07c229c2201390790bef2536d0223180f28bfaa756d",
    LICENSE: "41b49a2387b628a7bc772ddfae3a8af9dd8f4d4470b27b6132f6da6c73e4a557",
    ADV: "32d26d028d334bb70dd12d0cb7684463d8dcd429bb6d6aa1caace3adbcf1af3a",
    MAN: "2a85ffc3002c7e8781390851416f112452416e72b78d1a117079ada5c87c6ec8",
    TABLE: "043bb6c0d654e85fa8a8db19e177ee035623e23b7ff1556e5431ad95184d5830",
    MORPH: "e302779406b5405e8ff82a0dc2ded5ab49951f0d6245fe86894100bd83c51e33",
}
BLOBS = {XML: "03cecb96c1a1450ce1dd65d18167c51180803473",
         LICENSE: "3becb16406493d31853996281fe1ba3b7fdfaa55"}
VERSES = list(range(1, 26))
NATIVE, TR = "sourceTokenIds", "canonicalSourceTokenIds"


def check(ok, where):
    if not ok:
        raise ValueError(f"Filemón validation failed at {where}")


def git(repo, *args):
    return subprocess.check_output(["git", "--no-optional-locks", "-C", str(repo), *args])


def inputs():
    files = {}
    for path in HASH:
        if path in BLOBS:
            check(git(GREEK, "rev-parse", PIN + ":" + path).decode().strip() == BLOBS[path], path)
            files[path] = git(GREEK, "cat-file", "blob", PIN + ":" + path)
            check(files[path] == (GREEK / path).read_bytes(), "local " + path)
        else:
            files[path] = git(DATA, "cat-file", "blob", REV + ":" + path)
            if path in (TEXT, ALIGN, TOK):
                check(files[path] == git(DATA, "cat-file", "blob", BASE + ":" + path), "base " + path)
        check(sha256(files[path]).hexdigest() == HASH[path], path)
    return files


def inventory(text, alignment):
    verses = [line.split(" ", 2)[1:] for line in text.decode().splitlines()
              if line.startswith("filemon ")]
    links = alignment["links"]
    check([v[0] for v in verses] == [f"1:{v}" for v in VERSES] and len(links) == 25, "LPF scope")
    rows, seen = [], set()
    for (ref, passage), link in zip(verses, links):
        check(link["reference"] == "Filemón " + ref and link["units"], ref)
        end = 0
        for u in link["units"]:
            uid, start, stop = u["unitId"], u["charStart"], u["charEnd"]
            check(uid and uid not in seen, f"unit {uid}")
            seen.add(uid)
            check(end <= start < stop <= len(passage) and passage[start:stop] == u["surface"], uid)
            end = stop
            for field in (TR, NATIVE):
                ids = u[field]
                check(isinstance(ids, list) and len(ids) == len(set(ids)) and
                      all(re.fullmatch(f"n57001{int(ref[2:]):03}[0-9]{{3}}", i) for i in ids), uid)
            check(0 < len(u[TR]) and len(u[NATIVE]) <= len(u[TR]), "v1 " + uid)
            state = "absent" if not u[NATIVE] else "partial" if len(u[NATIVE]) < len(u[TR]) else "full"
            rows.append((link["reference"], u, state))
    check(len(rows) == 328, "LPF inventory")
    return rows


def wrapper(files, d, m):
    check(m["schema"] == "macula-advisory-manifest" and m["schemaVersion"] == 1 and
          m["path"] == ADV and m["sha256"] == sha256(files[ADV]).hexdigest(), "manifest")
    for key in ("book", "upstream", "destination", "generator", "statistics"):
        check(m[key] == d[key], "manifest " + key)
    check(d["schema"] == "macula-advisory" and d["schemaVersion"] == 2 and
          d["book"] == "filemon" and d["testament"] == "NT" and
          d["dataset"] == "macula-greek/SBLGNT/lowfat" and d["version"] == PIN and
          d["advisoryOnly"] is True and d["approval"] is None and d["decisions"] == {} and
          d["scope"] == dict(chapter=1, verses=VERSES, wholeBook=True), "advisory")
    up = d["upstream"]
    check(up["repository"] == "Clear-Bible/macula-greek" and up["commit"] == PIN and
          up["license"] == "CC BY 4.0" and up["attribution"] and
          up["files"] == {p: dict(blob=b, sha256=HASH[p]) for p, b in BLOBS.items()}, "upstream")
    check(d["destination"] == dict(repository="Cultivados-en-Gracia-y-Verdad/cgv-data",
                                   commit=BASE, path=TOK, sha256=HASH[TOK]), "destination")


def clean(s):
    return unicodedata.normalize("NFC", s).strip("⸀⸂⸃.,·’—;;:!?")


def native(root, spine, d):
    words = {w.get("ref").removeprefix("PHM "): w for w in root.iter("w")}
    check(root.get("id") == "PHM" and len(words) == len(list(root.iter("w"))) == len(spine), "words")
    index, positions = {}, Counter()
    order = d["canonicalOrder"]
    check(set(order) == set(words), "canonical keys")
    for row in spine:
        v = row["vs"]
        positions[v] += 1
        pos = positions[v]
        key, rid = f"1:{v}!{pos}", f"n57001{v:03}{pos:03}"
        check(row["book"] == "filemon" and row["ch"] == 1 and row.get("tok", row.get("w")) == pos
              and row.get("w", pos) == pos and key in words, key)
        w = words[key]
        check(w.get("ref") == "PHM " + key and w.get("{http://www.w3.org/XML/1998/namespace}id") == rid
              and clean(w.text) == clean(row["surface"]) and w.get("lemma") == row.get("lemma"), key)
        a = d["terminals"][key]
        check(a["state"] == "mapped" and a["targets"] == [key] and a["readerTokenIds"] == [rid]
              and a["issue"] == "" and a["candidates"] == [[k] for k in order
                  if k.startswith(f"1:{v}!") and clean(words[k].text) == clean(w.text)], "mapping " + key)
        index[rid] = key
    check(list(positions) == VERSES and list(index) == sorted(index) and set(words) == set(d["terminals"])
          and list(index.values()) == d["canonicalOrder"] and list(words) == d["treeOrder"]
          and d["orderDiffers"] is (list(words) != list(index.values())), "native order")
    return index, words


def forest(root, d):
    groups = {g: f"g{i}" for i, g in enumerate(root.iter("wg"), 1)}
    records = d["structuralEvidence"]
    check(set(groups.values()) == set(records), "group inventory")
    rank = {k: i for i, k in enumerate(d["canonicalOrder"])}
    paths, visited = {}, set()

    def walk(key, path):
        check(key not in visited, "cycle or repeated child " + key)
        visited.add(key)
        if key in rank:
            paths[key] = path
            return [key]
        check(key in records and records[key]["children"], "unknown or empty group " + key)
        leaves = [t for child in records[key]["children"] for t in walk(child, path + [key])]
        check(records[key]["terminals"] == leaves and
              records[key]["orderDiffers"] is (leaves != sorted(leaves, key=rank.get)), key)
        return leaves

    roots = root.findall("./sentence/wg")
    order = [t for g in roots for t in walk(groups[g], [])]
    check(visited == set(records) | set(rank) and order == d["treeOrder"], "forest")
    extras = {}
    for group, key in groups.items():
        children = [groups[c] if c.tag == "wg" else c.attrib["ref"][4:] for c in group]
        labels = {k: v for k, v in group.items() if k in ("class", "rule", "role", "type")}
        check(records[key]["children"] == children and records[key]["labels"] == labels, "XML " + key)
        extras[key] = {k: v for k, v in group.items() if k not in labels}
    return paths, extras, len(roots)


def project(rows, index, paths, bridge, d):
    before = json.dumps(rows, ensure_ascii=False)
    check(bridge["schema"] == "lpf-tr-to-reader-token-bridge-v1" and
          bridge["mappingPolicy"] == "exact-normalized-greek-forced-or-unique-v1" and
          bridge["referenceRevision"] == PIN and bridge["readerSourceTokenField"] == NATIVE and
          bridge["canonicalSourceTokenField"] == TR, "bridge policy")
    uses, tr, result = defaultdict(list), set(), []
    for ref, u, state in rows:
        tr.update(u[TR])
        keys = []
        for rid in u[NATIVE]:
            check(rid in index and index[rid] in paths, u["unitId"])
            keys.append(index[rid])
            uses[index[rid]].append(u["unitId"])
        result.append((ref, u, state, keys))
    check(json.dumps([r[:3] for r in result], ensure_ascii=False) == before, "LPF preservation")
    missing = [i for i, key in index.items() if key not in uses]
    check(bridge["canonicalTokenCount"] == len(tr) and bridge["mappedReaderTokenCount"] == len(uses)
          and bridge["unmappedCanonicalTokenCount"] == len(tr) - len(uses), "bridge counts")
    check(d["reader"] == dict(path=ALIGN, sha256=HASH[ALIGN], joinField="links[].units[].sourceTokenIds",
          bridgeSchema=bridge["schema"], bridgeSha256=bridge["bridgeSha256"], readerTokenOrder=list(index),
          linkedReaderTokens=len(uses), unlinkedReaderTokenIds=missing, unmappedCanonicalTokens=len(tr)-len(uses),
          units=len(rows), unitsWithoutReaderTokens=sum(not r[3] for r in result)), "reader coverage")
    n = len(index)
    check(d["statistics"] == dict(ambiguous=0, destinationTokens=n, excluded=0,
          groups=len(d["structuralEvidence"]), groupsReviewed=0, mapped=n, missing=0, oneToMany=0,
          reviewed=0, total=n, unresolved=0, unusedDestination=0, **{"structurally unavailable": 0}), "statistics")
    return result, uses


# Restricted to codes observed in this pinned book. V in the case slot
# is corroborated by the XML vocative, omitted in the local MorphGNT key.
POS = {"N-": "noun", "RP": "pron", "V-": "verb", "C-": "conj", "RA": "det",
       "P-": "prep", "A-": "adj", "D-": "adv", "X-": "ptcl", "RD": "pron",
       "RR": "pron", "RI": "pron"}
SLOTS = {
    "person": dict(zip("123", ("first", "second", "third"))),
    "tense": dict(zip("PIFAXY", "present imperfect future aorist perfect pluperfect".split())),
    "voice": dict(A="active", M="middle", P="passive"),
    "mood": dict(zip("IDSONP", "indicative imperative subjunctive optative infinitive participle".split())),
    "case": dict(zip("NGDAV", "nominative genitive dative accusative vocative".split())),
    "number": dict(S="singular", P="plural"),
    "gender": dict(M="masculine", F="feminine", N="neuter"),
    "degree": dict(C="comparative", S="superlative"),
}
RAW_POS = dict(A="adj", N="noun", ADV="adv", COND="conj", CONJ="conj", D="pron",
               F="pron", P="pron", PREP="prep", PRT="ptcl", Q="pron", R="pron",
               S="adj", T="det", V="verb", X="pron")


def decode(code):
    check(len(code) == 10, code)
    return {"class": POS[code[:2]], **{name: values[c] for (name, values), c
                                      in zip(SLOTS.items(), code[2:]) if c != "-"}}


def raw_features(code):
    prefix, *parts = code.split("-")
    values = {"class": RAW_POS[prefix]}
    notes = []
    if prefix == "V":
        stem = parts.pop(0)
        if stem.startswith("2"):
            notes.append("second form")
            stem = stem[1:]
        tense, voice, mood = stem
        values["tense"] = SLOTS["tense"][{"R": "X"}.get(tense, tense)]
        values["mood"] = SLOTS["mood"][{"M": "D"}.get(mood, mood)]
        if voice in "DN":
            notes.append("D middle deponent" if voice == "D" else "N middle/passive deponent")
        else:
            values["voice"] = SLOTS["voice"][voice]
        if parts and parts[0][0].isdigit():
            person, number = parts.pop(0)
            values.update(person=SLOTS["person"][person], number=SLOTS["number"][number])
    if parts and prefix not in ("ADV", "PRT"):
        nominal = parts.pop(0)
        if prefix == "S":
            notes.append("possessor " + nominal[:2])
            nominal = nominal[2:]
        elif nominal[0].isdigit():
            notes.append("pronoun person " + nominal[0])
            nominal = nominal[1:]
        check(len(nominal) in (2, 3), code)
        for feature, char in zip(("case", "number", "gender"), nominal):
            values[feature] = SLOTS[feature][char]
    notes.extend("suffix " + part for part in parts)
    return values, notes


def differences(left, right):
    return [f"{k} {left.get(k, '—')} → {right.get(k, '—')}" for k in sorted(left.keys() | right.keys())
            if left.get(k) != right.get(k)]


def morphology(spine, words, index, data):
    rows = data.decode().splitlines()
    check(len(rows) == len(spine), "MorphGNT rows")
    output = {}
    for key, token, line in zip(index.values(), spine, rows):
        bc, pos, parsing, text, form, norm, lemma = line.split()
        w = words[key]
        check(bc == f"1801{token['vs']:02}" and clean(form) == clean(token["surface"])
              and pos + parsing == token["morph"], "MorphGNT " + key)
        features = decode(token["morph"])
        structured = {k: w.get(k) for k in ("class", *SLOTS) if w.get(k)}
        raw, notes = raw_features(w.get("morph"))
        if any("deponent" in n for n in notes):
            notes.append("published voice " + features.pop("voice"))
        output[key] = (differences(structured, decode(token["morph"])), differences(raw, features), notes)
    return output


def join(items):
    return ", ".join(items) or "—"


def attrs(items):
    return join(f"{k}={v}" for k, v in items.items())


def report(files):
    alignment = json.loads(files[ALIGN])
    rows = inventory(files[TEXT], alignment)
    bridge = alignment["readerTokenBridge"]
    d = json.loads(files[ADV])
    wrapper(files, d, json.loads(files[MAN]))
    root = ET.fromstring(files[XML])
    spine = list(map(json.loads, files[TOK].splitlines()))
    index, words = native(root, spine, d)
    paths, extras, roots = forest(root, d)
    result, uses = project(rows, index, paths, bridge, d)
    morph = morphology(spine, words, index, files[MORPH])
    groups = d["structuralEvidence"]
    counts = Counter(r[2] for r in result)
    gaps = {g: [k for k in rec["terminals"] if k not in uses] for g, rec in groups.items()}
    incomplete = sum(bool(v) for v in gaps.values())
    shared = {k for k, ids in uses.items() if len(ids) > 1}
    partial = {k for _, _, state, keys in result if state == "partial" for k in keys}
    tr = Counter(t for _, u, _, _ in result for t in u[TR])
    differences_by_field = Counter(diff.split()[0] for _, diffs, _ in morph.values() for diff in diffs)
    lines = []

    def paragraph(content):
        lines.extend([content, ""])

    def table(head, body):
        lines.extend(["| " + head + " |", "|" + "---|" * (head.count("|") + 1)])
        for row in body:
            lines.append("| " + " | ".join(str(v).replace("|", r"\|") for v in row) + " |")
        lines.append("")

    paragraph("# Filemón 1:1–25 · LPF and MACULA evidence audit")
    paragraph(f"**{counts['full']} of {len(rows)} published LPF units have full token coverage.** "
              f"{counts['partial']} have partial coverage and {counts['absent']} have no native link. "
              "These figures measure published v1 links. They confer no grammatical approval.")
    paragraph("**Hold publication changes.** The existing pair passes the checks for its declared mapping, "
              "structure and checksums. It omits source attributes and the original XML morphology codes. "
              "This read-only audit covers a pinned Git revision. It does not check live main.")
    paragraph(f"All {len(rows)} Spanish spans match the published verse text at their exact offsets. "
              "Every original unit, reference, offset and ID list survives in order. "
              "A full unit has equal nonzero native and TR counts under this one-to-one policy. "
              "Partial means only the listed native evidence is available. An empty list supplies no syntax. "
              "These counts do not pair individual tokens within a multi-token unit.")
    paragraph("## Units requiring attention")
    table("LPF | Unit | Spanish | TR IDs | Native evidence | Reason",
          ((ref, u["unitId"], u["surface"], join(u[TR]), join(keys),
            "Empty native list" if not keys else f"{len(keys)} native for {len(u[TR])} TR")
           for ref, u, state, keys in result if state != "full"))
    paragraph(f"Across {len(tr)} distinct TR IDs, the bridge declares {len(tr)-len(uses)} without a native link. "
              "In 1:18, “carga” and “a mi cuenta” share TR ID n57001018010. "
              "Counting affected units twice would overstate the distinct token deficit. "
              "Amén stays last in LPF with no MACULA evidence. "
              "An empty link alone cannot establish an edition difference or a translation error.")
    paragraph(f"**{len(uses)} of {len(index)} native tokens link to LPF.** {len(shared)} serve multiple units. "
              f"{len(groups)-incomplete} groups have links for every terminal and {incomplete} have gaps. "
              "Group membership supplies context only. Never extend a role to an unlinked word.")
    paragraph("Native IDs without LPF links are " + join(d["reader"]["unlinkedReaderTokenIds"]) + ".")
    paragraph("## Native source checks")
    paragraph(f"All {len(index)} SBLGNT terminals match by stable ID, verse, ordinal, normalized spelling and lemma. "
              f"{sum(len(t['candidates']) > 1 for t in d['terminals'].values())} repeated spellings were resolved by position. "
              "Zero ambiguous, missing, excluded, unresolved, structurally unavailable or one-to-many mappings. "
              "Zero reviewed words or groups. Approval is null.")
    paragraph(f"**Tree traversal differs from SBLGNT reading order in {sum(r['orderDiffers'] for r in groups.values())} groups.** "
              f"All {roots} syntax roots and {len(groups)} groups reproduce the published direct children, descendants, "
              "lowercase labels and order flags. LPF follows its own verse and Spanish offset order.")
    paragraph("### Source information missing from the pair")
    paragraph("Published group keys follow XML wg preorder starting at g1. These are local keys. "
              "The group appendix retains the corresponding source attributes. Counts omitted from published records are "
              + attrs(Counter(k for extra in extras.values() for k in extra)) + ". "
              "Uppercase Rule and lowercase rule are distinct.")
    paragraph("The terminal records store mapping evidence. Syntax attributes present on XML words but absent "
              "as explicit terminal fields are " + attrs(Counter(k for w in words.values() for k in w.attrib
              if k in ('class', 'type', 'rule', 'role', 'discontinuous', 'junction', 'referent', 'frame', 'subjref'))) +
              ". The pinned source retains the original forms, annotations, glosses and lexical metadata.")
    paragraph("### Morphology")
    paragraph(f"All {len(spine)} published codes match the corresponding MorphGNT rows. "
              f"{sum(not a for a, _, _ in morph.values())} agree with the structured XML features. "
              f"{sum(w.get('morph') != t['morph'] for w, t in zip((words[k] for k in index.values()), spine))} "
              "XML morph strings differ literally from the published encoding. "
              f"The comparison below flags {sum(bool(b) for _, b, _ in morph.values())} tokens under the stated raw-tag reading "
              f"({attrs(differences_by_field)}). Class differences can reflect tagging conventions. "
              "Case and tense differences warrant source review. Neither code was corrected.")
    paragraph("MorphGNT uses its pinned two-character part of speech and eight slots for person, tense, voice, mood, "
              "case, number, gender and degree. Case V is read as vocative using the XML field. "
              "The local key omits that value. For the XML morph field the audit tests a "
              "[Robinson-style reading](https://github.com/byztxt/robinson-documentation) restricted to this book. "
              "It groups pronoun subclasses together, treats possessives as adjectives, articles as determiners and "
              "conditionals as conjunctions. Perfect R maps to X and imperative M to D. "
              "Deponent voice codes, second forms, possessor features, pronoun person and suffixes are listed separately. "
              "This comparison cannot establish full equivalence or certify the XML tagging scheme.")
    codes = {k: s["morph"] for k, s in zip(index.values(), spine)}
    table("Terminal | LPF unit IDs | XML morph | Published | Structured vs published | Raw projection vs published",
          ((k, join(uses.get(k, [])), words[k].get("morph"), codes[k], join(a), join(b))
           for k, (a, b, _) in morph.items() if a or b))
    paragraph("## Smallest next steps")
    paragraph("1. Obtain the exact published TR token inventory and bridge bytes for this revision. Verify their "
              "identities before considering any additional link. Keep the 19 affected units visible until evidence changes.\n"
              "2. Confirm the XML tag conventions and the flagged differences with the upstream source. "
              "Keep both codes and their provenance. Retain source-only fields here by XML locator. "
              "If consumers require those fields in the advisory, specify and test a versioned extension for group "
              "identifiers, case-sensitive attributes and terminal metadata before export. Preserve LPF unchanged.")
    paragraph("## Input and publication checks")
    paragraph(f"Published data from {d['destination']['repository']} at {REV}. LPF text, alignment and token bytes "
              f"are identical at destination base {BASE}. The advisory SHA-256 covers exact bytes. "
              "All repeated manifest metadata agrees. Generator metadata is compared only, without rebuilding the generator.")
    paragraph(f"Upstream {d['upstream']['repository']} at {PIN}. {d['upstream']['attribution']} "
              "This audit extracts identifiers, syntax attributes and code comparisons. "
              "See [component notices](macula-greek/LICENSE.md). Morphological parsing from "
              "[Tauber, ed. (2017), MorphGNT SBLGNT 6.12](https://doi.org/10.5281/zenodo.376200) "
              "is adapted here under [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/).")
    paragraph(f"Bridge {bridge['schema']} uses {bridge['mappingPolicy']}. "
              f"The alignment and advisory declare {bridge['bridgeSha256']}. "
              f"The separate {bridge['bridgeFile']} bytes are unavailable in these inputs. "
              "The distinct ID counts reconcile under v1. The individual TR word identities remain independently unverified.")
    table("Input | SHA-256 | Upstream blob", ((p, h, BLOBS.get(p, "—")) for p, h in HASH.items()))
    paragraph("## LPF inventory")
    paragraph("Each span includes its start and excludes its end, counting Markdown markers. "
              "The terminal keys lead to the native index below. A dash means no value.")
    for v in VERSES:
        paragraph(f"### Filemón 1:{v}")
        table("Unit | Span | Spanish | TR IDs | Native keys | Coverage | Shared native keys",
              ((u["unitId"], f"{u['charStart']}–{u['charEnd']}", u["surface"], join(u[TR]), join(keys),
                state, join(k for k in keys if k in shared)) for ref, u, state, keys in result if ref == f"Filemón 1:{v}"))
    paragraph("## Native index in SBLGNT order")
    paragraph("Group paths run from root to immediate parent. The XML ID also identifies the verified native token row. "
              "For spelling and lemma use that row and the pinned XML word. TR IDs belong to a separate inventory.")
    table("Key | XML and native ID | LPF units | Group path | XML morph | Published | Separate features | Word labels",
          ((k, rid, join(uses.get(k, [])), " → ".join(paths[k]), words[k].get("morph"), codes[k],
            join(morph[k][2]), attrs({a: b for a, b in words[k].items() if a in
            ("class", "type", "rule", "role", "discontinuous", "junction", "referent", "frame", "subjref")}))
           for rid, k in index.items()))
    paragraph("## Group index in XML preorder")
    paragraph("Children follow syntax order. Gap, partial and shared columns identify affected descendants. "
              "A dash in a coverage column means none of that kind.")
    table("Key | Children | Published labels | XML only | Order differs | Gaps | Partial | Shared",
          ((g, join(groups[g]["children"]), attrs(groups[g]["labels"]), attrs(extra),
            "yes" if groups[g]["orderDiffers"] else "no", join(gaps[g]),
            join(k for k in groups[g]["terminals"] if k in partial),
            join(k for k in groups[g]["terminals"] if k in shared)) for g, extra in extras.items()))
    return "\n".join(lines)


if __name__ == "__main__":
    print(report(inputs()), end="")
