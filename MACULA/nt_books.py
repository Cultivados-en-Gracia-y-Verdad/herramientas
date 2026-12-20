"""Single-chapter NT adapter. Replay 2 and 3 Juan with their pinned generator."""
from collections import Counter, defaultdict
import json
import re
from pathlib import Path
import xml.etree.ElementTree as ET

import audit_filemon as a
import book_verification as gpt
import verification_features as features
import john_books as legacy
from john_books import git, blob, paths
from judas_evidence import RULES
BOOKS = {**legacy.BOOKS, "judas": ("Judas",65,"26-jude","86-Jud",25,25)}

ROOT = Path(__file__).resolve().parent
REPO = ROOT / ".publisher/cgv-data"
REMOTE = "https://github.com/Cultivados-en-Gracia-y-Verdad/cgv-data"
BASE = "37e6054430a0167508abc5d0cf2b514f654b777b"
TR = "bibles/TR1894/tr1894.txt"
check = gpt.require
digest = gpt.digest


def source(book):
    _, _, name, morph, _, _ = BOOKS[book]
    xml = "SBLGNT/lowfat/" + name + ".xml"
    files, upstream = {}, {}
    for path in (xml, a.LICENSE):
        raw = a.git(a.GREEK, "cat-file", "blob", a.PIN + ":" + path)
        check(raw == (a.GREEK / path).read_bytes(), "Changed MACULA source " + path)
        upstream[path] = dict(blob=git(a.GREEK, "rev-parse", a.PIN + ":" + path), sha256=digest(raw))
        files[path] = raw
    inputs = [p.replace("filemon",book) for p in (a.TEXT, a.ALIGN, a.TOK)]
    inputs.extend([TR, "morphology/MorphGNT/" + morph + "-morphgnt.txt"])
    for path in inputs:
        files[path] = blob(path)
    return inputs, files, upstream, ET.fromstring(files[xml])


def inventory(book, text, alignment):
    title, number, _, _, count, _ = BOOKS[book]
    verses = [line.split(" ", 2)[1:] for line in text.decode().splitlines() if line.startswith(title+" ")]
    check([ref for ref, _ in verses] == [f"1:{i}" for i in range(1,count+1)] and
          len(alignment["links"]) == count, "LPF scope")
    bridge = alignment["readerTokenBridge"]
    check(bridge["schema"] == "lpf-tr-to-reader-token-bridge-v2" and bridge["referenceRevision"] == a.PIN
          and bridge["mappingPolicy"] == "exact-normalized-greek-forced-or-unique-plus-reviewed-one-to-many-v2"
          and bridge["readerSourceTokenField"] == a.NATIVE and bridge["canonicalSourceTokenField"] == a.TR
          and re.fullmatch("[0-9a-f]{64}",bridge["bridgeSha256"]), "Unexpected bridge")
    rows, seen = [], set()
    for (v, passage), link in zip(verses, alignment["links"]):
        check(link["reference"] == title + " " + v and link["units"], v)
        offset = 0
        for u in link["units"]:
            uid, start, end = u["unitId"], u["charStart"], u["charEnd"]
            check(uid and uid not in seen and u["status"] == "confirmed" and
                  offset <= start < end <= len(passage) and passage[start:end] == u["surface"]
                  and not any(c.isalnum() for c in passage[offset:start]), "LPF unit " + uid)
            offset = end
            seen.add(uid)
            for field in (a.NATIVE,a.TR):
                ids = u[field]
                check(isinstance(ids,list) and len(ids)==len(set(ids)) and
                      all(re.fullmatch(f"n{number}001{int(v[2:]):03}[0-9]{{3}}", t) for t in ids), uid)
            n,t = len(u[a.NATIVE]),len(u[a.TR])
            check(t and n<=t, "Split or unbound unit needs a separate bridge audit " + uid)
            state = "absent" if n==0 else "partial" if n<t else "full"
            rows.append((link["reference"],u,state))
        check(not any(c.isalnum() for c in passage[offset:]), "Trailing LPF words "+v)
    tr = {t for _,u,_ in rows for t in u[a.TR]}
    used = {t for _,u,_ in rows for t in u[a.NATIVE]}
    check(len(tr)==bridge["canonicalTokenCount"] and len(used)==bridge["mappedReaderTokenCount"]
          and len(tr)-len(used)==bridge["unmappedCanonicalTokenCount"], "Bridge inventory does not reconcile")
    return rows, used


def native(book, root, spine, morph):
    _, num, _, _, _, count = BOOKS[book]
    code = "JUD"
    leaves = list(root.iter("w"))
    words = {w.attrib["ref"][4:]:w for w in leaves}
    check(root.get("id")==code and len(words)==len(leaves)==len(spine)==len(morph), "Native inventory")
    index, positions, repeats, differences = {}, Counter(), defaultdict(list), {}
    for row, line in zip(spine, morph):
        v = row["vs"]
        positions[v] += 1
        pos = positions[v]
        k, rid = f"1:{v}!{pos}", f"n{num}001{v:03}{pos:03}"
        w = words[k]
        check(row["book"]==book and row["ch"]==1 and row.get("tok",row.get("w"))==pos and row.get("w",pos)==pos
              and w.get("ref")==code+" "+k and w.get("{http://www.w3.org/XML/1998/namespace}id")==rid
              and a.clean(w.text)==a.clean(row["surface"]) and (w.get("lemma")==row["lemma"] or
                  (k,w.text,w.get("lemma"),row["lemma"])==("1:7!8","αὐτὰς","ἑαυτοῦ","αὐτός")), "Native word "+k)
        bc,part,tag,_,form,_,_ = line.split()
        check(bc==f"{num-39}01{v:02}" and part+tag==row["morph"] and a.clean(form)==a.clean(w.text), "MorphGNT "+k)
        decoded = a.decode(row["morph"])
        structured = {f:w.get(f) for f in ("class",*a.SLOTS) if w.get(f)}
        check(all(structured.get(f)==value for f,value in decoded.items()), "Structured morphology "+k)
        # Compare common feature slots only. Retain original deponent and additional degree distinctions.
        raw = w.attrib["morph"].removesuffix("-ATT").replace("CONJ-N","CONJ")
        # O is a passive deponent code. Keep the original XML code in the evidence.
        if raw=="V-AOI-3P":
            raw = "V-API-3P"
        # Proper names and indeclinable tags encode no case/number slots.
        if raw in ("N-PRI","HEB","INJ"):
            values = {}
        else:
            values,_ = a.raw_features("R-APN" if raw=="K-APN" else raw)
        mismatch = {field:[val,decoded[field]] for field,val in values.items()
                    if field in decoded and val!=decoded[field]}
        if mismatch:
            differences[k] = mismatch
        index[rid] = k
        repeats[v,a.clean(w.text)].append([k])
    check(list(index)==sorted(index) and list(positions)==list(range(1,count+1)), "Native verse scope")
    keys = list(index.values())
    terms = {k:dict(state="mapped", targets=[k], readerTokenIds=[rid], issue="",
                    candidates=repeats[int(k[2:].split("!")[0]),a.clean(words[k].text)]) for rid,k in index.items()}
    groups = {node:f"g{i}" for i,node in enumerate(root.iter("wg"),1)}
    records = {}
    for node,key in groups.items():
        children = [groups[c] if c.tag=="wg" else c.attrib["ref"][4:] for c in node]
        desc = [w.attrib["ref"][4:] for w in node.iter("w")]
        records[key] = dict(children=children,terminals=desc,orderDiffers=desc!=sorted(desc,key=keys.index),
                            labels={k:v for k,v in node.items() if k in ("class","rule","role","type")})
    native_data = dict(canonicalOrder=keys,treeOrder=list(words),orderDiffers=keys!=list(words),
                       terminals=terms,structuralEvidence=records)
    chains,extra,_ = a.forest(root,native_data)
    return native_data, index, words, chains, extra, differences


def supplement(book, rows, index, words, spine, chains, tr, used):
    rules = RULES[book]
    check([u["unitId"] for _,u,state in rows if state!="full"]==[r[0] for r in rules], "Gap inventory changed")
    specs = {r[0]:r[1:] for r in rules}
    projection, targets = [], set()
    for ref,u,state in rows:
        uid = u["unitId"]
        item = None
        if uid in specs:
            surface,kind,quote,context,pos,reason = specs[uid]
            v = ref.split()[-1]
            src = v
            check(surface==u["surface"] and tr[v].count(quote)==1, "LPF or TR context "+uid)
            keys = [k for k in index.values() if k.split("!")[0]==src]
            forms = [words[k].text for k in keys]
            span = context.split()
            locations = [i for i in range(len(forms)) if forms[i:i+len(span)]==span]
            check(len(locations)==1, "Ambiguous native context "+uid)
            link = None
            if pos is not None:
                k = src+"!"+str(pos)
                check(k in keys[locations[0]:locations[0]+len(span)] and k not in targets, "Wrong target "+uid)
                w = words[k]
                rid = w.attrib["{http://www.w3.org/XML/1998/namespace}id"]
                check(rid not in used and index[rid]==k, "Already linked "+k)
                targets.add(k)
                link = dict(terminal=k,nativeId=rid,surface=w.text,lemma=w.get("lemma"),
                            nativeGloss=spine[k]["es"],nativeGroupPath=chains[k],
                            state="machine-evidence",method="pinned-context")
            item = dict(kind=kind, sourceVerse=src, comparisonVerse=v, trExcerpt=quote, nativeContext=context,
                        reason=reason,correspondence=link,grammarTransfer=False,verifiedTRLink=False)
        projection.append(dict(reference=ref,unitId=uid,charStart=u["charStart"],charEnd=u["charEnd"],
                               publishedCoverage=state,supplement=item))
    return projection, targets


def generate(book, base=BASE):
    if book in legacy.BOOKS:
        return legacy.generate(book,base)
    title, number, _, _, lpf_count, native_count = BOOKS[book]
    inputs,files,up,root = source(book)
    text,align,tok,tr_path,morph = inputs
    al = json.loads(files[align])
    rows,used = inventory(book,files[text],al)
    bridge = al["readerTokenBridge"]
    tokens = list(map(json.loads,files[tok].splitlines()))
    d,index,words,chains,extra,diffs = native(book,root,tokens,files[morph].decode().splitlines())
    check(used<=set(index), "Unknown published ID")
    spine = dict(zip(index.values(),tokens))
    tr = {line.split("@")[2].split(".",1)[1].replace(".",":"):line.split("@")[3]
          for line in files[tr_path].decode().splitlines() if line.startswith(tuple("0123456789"))
          and line.split("@")[1]==f"b{number}c001"}
    check(set(tr)=={f"1:{i}" for i in range(1,lpf_count+1)}, "TR scope")
    projection,targets = supplement(book,rows,index,words,spine,chains,tr,used)
    flags = [(k,"",f"{field} {x} → {y}") for k,values in diffs.items()
             for field,(x,y) in values.items() if field!="class"]
    counts = Counter(state for ref,u,state in rows)
    stats = dict(published=dict(counts),classifications=dict(Counter(r[2] for r in RULES[book])),
                 accountedUnits=len(rows),supplementalUnits=len(targets),distinctSupplementalTerminals=len(targets),
                 newVerifiedLinks=0)
    if base!=BASE:
        check(git(REPO,"rev-parse",base)==base,"Require exact destination revision")
        for p in inputs + ["DATA_CONTRACT.md","agents.md",*paths(book)]:
            check(git(REPO,"ls-tree",base,"--",p)==git(REPO,"ls-tree",BASE,"--",p),
                  "New input or contract needs migration: "+p)
    lock = dict(revision=base, inputs={path:digest(content) for path,content in files.items()},
                trFile=tr_path,trSha256=digest(files[tr_path]))
    scripts = {name:digest((ROOT/name).read_bytes()) for name in ("nt_books.py","judas_evidence.py","john_books.py","audit_filemon.py")}
    policy="Supplemental lexical evidence only. Never infer TR identity, LPF grammar or approval."
    ext = dict(schema="lpf-macula-evidence",schemaVersion=1,version="1.0.0",status="machine-unreviewed",
               policy=policy,inputs=lock,scripts=scripts,statistics=stats,units=projection,
               lpfScope=dict(chapter=1,verses=list(range(1,lpf_count+1)),wholeBook=True),
               sourceGroupAttributes={k:v for k,v in extra.items() if v},sourceFeatureDifferences=diffs,
               sourceWordAttributes={k:{field:value for field,value in w.items() if field in
                  ("class","role","type","rule","morph","lemma","junction","discontinuous","referent","subjref","frame",*a.SLOTS)}
                  for k,w in words.items()})
    lemma_differences = {k:dict(native=w.get("lemma"), published=spine[k]["lemma"])
                         for k,w in words.items() if w.get("lemma") != spine[k]["lemma"]}
    check(lemma_differences == {"1:7!8":dict(native="ἑαυτοῦ",published="αὐτός")}
          and not targets.intersection(lemma_differences), "Unreviewed lemma difference")
    ext["sourceLemmaDifferences"] = lemma_differences
    n = len(index)
    native_stats = dict(total=n,mapped=n,missing=0,excluded=0,ambiguous=0,unresolved=0,reviewed=0,
            groups=len(d["structuralEvidence"]),groupsReviewed=0,oneToMany=0,destinationTokens=n,
            unusedDestination=0,**{"structurally unavailable":0})
    reader = dict(path=align,sha256=digest(files[align]),joinField="links[].units[].sourceTokenIds",
               bridgeSchema=bridge["schema"],bridgeSha256=bridge["bridgeSha256"],readerTokenOrder=list(index),
               linkedReaderTokens=len(used),unlinkedReaderTokenIds=[rid for rid in index if rid not in used],
               unmappedCanonicalTokens=bridge["unmappedCanonicalTokenCount"],units=len(rows),
               unitsWithoutReaderTokens=counts["absent"])
    upstream = dict(repository="Clear-Bible/macula-greek",commit=a.PIN,license="CC BY 4.0",files=up,
        attribution="MACULA Greek Linguistic Datasets, available at https://github.com/Clear-Bible/macula-greek/. © 2022–2024 Biblica, Inc. https://creativecommons.org/licenses/by/4.0/",
        adaptation="Native syntax and morphology extracted from SBLGNT lowfat. LPF references and lexical comparisons added. See pinned LICENSE.md.")
    adv,man = paths(book)
    check(book=="judas", "Unregistered adapter")
    old,oldm = json.loads(blob(adv)),json.loads(blob(man))
    check(oldm["sha256"]==digest(blob(adv)) and oldm["path"]==adv and old["approval"] is None
          and not old["decisions"] and all(d[k]==old[k] for k in d)
          and old["statistics"]==native_stats and old["reader"]==reader
          and old["upstream"]["files"]==up, "Existing Judas advisory differs from reconstruction")
    ext.update(originalGenerator=old["generator"],originalDestination=old["destination"])
    lock["priorPair"] = {p:digest(blob(p)) for p in (adv,man)}
    d.update(schema="macula-advisory",schemaVersion=2,book=book,testament="NT",dataset="macula-greek/SBLGNT/lowfat",
             version=a.PIN,advisoryOnly=True,approval=None,decisions={},upstream=upstream,statistics=native_stats,
             mappingRule=old["mappingRule"],
             destination=dict(repository=REMOTE.split("github.com/")[1],commit=base,path=tok,sha256=digest(files[tok])),
             generator=dict(version="1.1.0",sha256=digest(gpt.encode(scripts)),lockSha256=digest(gpt.encode(lock))),
             scope=dict(chapter=1,verses=list(range(1,native_count+1)),wholeBook=True),reader=reader,lpfEvidence=ext)
    raw = gpt.encode(d)+b"\n"
    m = {field:d[field] for field in ("book","dataset","version","scope","destination","generator","upstream","statistics")}
    m.update(schema="macula-advisory-manifest",schemaVersion=1,path=adv,sha256=digest(raw),
             lpfEvidence={k:ext[k] for k in ("schema","schemaVersion","version","status","statistics","lpfScope")})
    return {adv:raw, man:gpt.encode(m)+b"\n"},(rows,ext,tr,index,words,spine,chains),flags


def validate(book, pair, base=BASE):
    if book in legacy.BOOKS:
        return legacy.validate(book,pair,base)
    adv,man = paths(book)
    expected,evidence,flags = generate(book,base)
    check(pair==expected, "Rebuilt bytes differ")
    d,m = json.loads(pair[adv]),json.loads(pair[man])
    check(m["sha256"]==digest(pair[adv]) and m["path"]==adv and
          all(d[k]==m[k] for k in ("book","dataset","version","scope","destination","generator","upstream","statistics")),
          "Invalid manifest")
    rows,ext,tr,index,words,spine,chains = evidence
    check(all(m["lpfEvidence"][k]==ext[k] for k in m["lpfEvidence"]), "Invalid evidence metadata")
    return features.extend(gpt.packet(pair[adv],pair[man],evidence,flags), evidence, flags)
