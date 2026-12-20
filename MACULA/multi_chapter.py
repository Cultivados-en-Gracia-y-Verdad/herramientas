"""Multi-chapter NT adapter. Earlier releases retain their pinned generators."""
from collections import Counter, defaultdict
import json
import re
from pathlib import Path
import xml.etree.ElementTree as ET

import audit_filemon as a
import book_verification as gpt
import multi_features as features
import nt_books as legacy
from john_books import git, blob, paths
from first_john_rules import LINKS, GAPS
COUNTS = (10,29,24,21,21)
REFS = [f"{ch}:{v}" for ch,count in enumerate(COUNTS,1) for v in range(1,count+1)]
BOOKS = {**legacy.BOOKS, "1juan": ("1 Juan",62,"23-1john","83-1Jn",105,105)}
SCOPE = dict(wholeBook=True, chapters=[dict(chapter=c,verses=list(range(1,m+1))) for c,m in enumerate(COUNTS,1)])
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
    verses = [line.split(" ", 2)[1:] for line in text.decode().splitlines() if line.startswith("1Juan ")]
    check([ref for ref, _ in verses] == REFS and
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
                      all(re.fullmatch(f"n{number}{int(v.split(':')[0]):03}{int(v.split(':')[1]):03}[0-9]{{3}}", t) for t in ids), uid)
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
    code = "1JN"
    leaves = list(root.iter("w"))
    words = {w.attrib["ref"][4:]:w for w in leaves}
    check(root.get("id")==code and len(words)==len(leaves)==len(spine)==len(morph), "Native inventory")
    index, positions, repeats, differences = {}, Counter(), defaultdict(list), {}
    for row, line in zip(spine, morph):
        ch, v = row["ch"], row["vs"]
        ref = f"{ch}:{v}"
        positions[ref] += 1
        pos = positions[ref]
        k, rid = f"{ref}!{pos}", f"n{num}{ch:03}{v:03}{pos:03}"
        w = words[k]
        check(row["book"]==book and row.get("tok",row.get("w"))==pos and row.get("w",pos)==pos
              and w.get("ref")==code+" "+k and w.get("{http://www.w3.org/XML/1998/namespace}id")==rid
              and a.clean(w.text)==a.clean(row["surface"]) and (w.get("lemma")==row["lemma"] or
                  (k,w.text) in {("2:21!12","αὐτήν"),("4:4!9","αὐτούς")} and (w.get("lemma"),row["lemma"])==("ἑαυτοῦ","αὐτός")), "Native word "+k)
        bc,part,tag,_,form,_,_ = line.split()
        check(bc==f"{num-39}{ch:02}{v:02}" and part+tag==row["morph"] and a.clean(form)==a.clean(w.text), "MorphGNT "+k)
        decoded = a.decode(row["morph"])
        structured = {f:w.get(f) for f in ("class",*a.SLOTS) if w.get(f)}
        check(all(structured.get(f)==value for f,value in decoded.items()), "Structured morphology "+k)
        # Compare common feature slots only. Retain original deponent and additional degree distinctions.
        raw = w.attrib["morph"].removesuffix("-ATT").replace("CONJ-N","CONJ")
        if raw.startswith(("I-", "C-")):
            raw = "P" + raw[1:]
        if raw == "V-LAI-3P":
            raw = "V-YAI-3P"  # pluperfect
        values = {} if raw=="N-PRI" else a.raw_features(raw)[0]
        mismatch = {field:[val,decoded[field]] for field,val in values.items()
                    if field in decoded and val!=decoded[field]}
        if mismatch:
            differences[k] = mismatch
        index[rid] = k
        repeats[ref,a.clean(w.text)].append([k])
    check(list(index)==sorted(index) and list(positions)==REFS, "Native verse scope")
    keys = list(index.values())
    rank = {k:i for i,k in enumerate(keys)}
    terms = {k:dict(state="mapped", targets=[k], readerTokenIds=[rid], issue="",
                    candidates=repeats[k.split("!")[0],a.clean(words[k].text)]) for rid,k in index.items()}
    groups = {node:f"g{i}" for i,node in enumerate(root.iter("wg"),1)}
    records = {}
    for node,key in groups.items():
        children = [groups[c] if c.tag=="wg" else c.attrib["ref"][4:] for c in node]
        desc = [w.attrib["ref"][4:] for w in node.iter("w")]
        records[key] = dict(children=children,terminals=desc,orderDiffers=desc!=sorted(desc,key=rank.get),
                            labels={k:v for k,v in node.items() if k in ("class","rule","role","type")})
    native_data = dict(canonicalOrder=keys,treeOrder=list(words),orderDiffers=keys!=list(words),
                       terminals=terms,structuralEvidence=records)
    chains,extra,_ = a.forest(root,native_data)
    return native_data, index, words, chains, extra, differences


def supplement(book, rows, index, words, spine, chains, tr, used):
    gaps = {u["unitId"]:u for _,u,state in rows if state!="full"}
    check(gaps.keys()==LINKS.keys() | GAPS.keys() and not LINKS.keys() & GAPS.keys(),"Gap inventory changed")
    check(gaps["46:0"][a.TR]==gaps["46:17"][a.TR]==["n62002019003"],"Shared verb changed")
    forms = defaultdict(list)
    for k in index.values():
        forms[k.split("!")[0]].append(words[k].text)
    projection,targets=[],set()
    for ref,u,state in rows:
        uid = u["unitId"]
        item = None
        if uid in gaps:
            v = ref.split()[-1]
            link = None
            src = v
            if uid in LINKS:
                kind,pos,surface,reason = LINKS[uid]
                if kind=="boundary":
                    check(v=="2:13","Unexpected boundary")
                    src="2:14"
                k = f"{src}!{pos}"
                w=words[k]
                rid=w.attrib["{http://www.w3.org/XML/1998/namespace}id"]
                check(w.text==surface and index[rid]==k and rid not in used, "Invalid supplemental target "+uid)
                check((k in targets)==(uid=="46:17" and k=="2:19!3"), "Unexpected reuse "+uid)
                targets.add(k)
                link=dict(terminal=k,nativeId=rid,surface=surface,lemma=w.get("lemma"),nativeGloss=spine[k]["es"],
                          nativeGroupPath=chains[k],state="machine-evidence",method="pinned-context")
            else:
                kind,reason="difference",GAPS[uid]
            item=dict(kind=kind,sourceVerse=src,comparisonVerse=v,trExcerpt=tr[v],
                      nativeContext=" ".join(forms[src]),reason=reason,correspondence=link,
                      grammarTransfer=False,verifiedTRLink=False)
            if kind=="shared":
                item["sharedWith"]=["46:17" if uid=="46:0" else "46:0"]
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
          and line.split("@")[1].startswith(f"b{number}c")}
    check(list(tr)==REFS and sum("@b62c" in line for line in files[tr_path].decode().splitlines())==len(REFS), "TR scope")
    projection,targets = supplement(book,rows,index,words,spine,chains,tr,used)
    flags = [(k,"",f"{field} {x} → {y}") for k,values in diffs.items()
             for field,(x,y) in values.items() if field!="class"]
    counts = Counter(state for ref,u,state in rows)
    stats = dict(published=dict(counts),classifications=dict(Counter(item["supplement"]["kind"] for item in projection if item["supplement"])),
                 accountedUnits=len(rows),supplementalUnits=len(LINKS),distinctSupplementalTerminals=len(targets),
                 newVerifiedLinks=0)
    check(len(rows)==2084 and len(tokens)==2137 and native_count==len(REFS) and len(d["structuralEvidence"])==1546,"Changed 1 Juan inventory")
    if base!=BASE:
        check(git(REPO,"rev-parse",base)==base,"Require exact destination revision")
        for p in inputs + ["DATA_CONTRACT.md","agents.md",*paths(book)]:
            check(git(REPO,"ls-tree",base,"--",p)==git(REPO,"ls-tree",BASE,"--",p),
                  "New input or contract needs migration: "+p)
    lock = dict(revision=base, inputs={path:digest(content) for path,content in files.items()},
                trFile=tr_path,trSha256=digest(files[tr_path]))
    scripts = {name:digest((ROOT/name).read_bytes()) for name in ("multi_chapter.py","first_john_rules.py","john_books.py","audit_filemon.py")}
    policy="Supplemental lexical evidence only. Never infer TR identity, LPF grammar or approval."
    ext = dict(schema="lpf-macula-evidence",schemaVersion=1,version="1.0.0",status="machine-unreviewed",
               policy=policy,inputs=lock,scripts=scripts,statistics=stats,units=projection,
               lpfScope=SCOPE,
               sourceGroupAttributes={k:v for k,v in extra.items() if v},sourceFeatureDifferences=diffs,
               sourceWordAttributes={k:{field:value for field,value in w.items() if field in
                  ("class","role","type","rule","morph","lemma","junction","discontinuous","referent","subjref","frame",*a.SLOTS)}
                  for k,w in words.items()})
    lemma_differences = {k:dict(native=w.get("lemma"), published=spine[k]["lemma"])
                         for k,w in words.items() if w.get("lemma") != spine[k]["lemma"]}
    check(lemma_differences == {key:dict(native="ἑαυτοῦ",published="αὐτός") for key in ("2:21!12","4:4!9")}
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
    check(book=="1juan" and not git(REPO,"ls-tree",base,"--",adv,man), "Unexpected prior advisory")
    d.update(schema="macula-advisory",schemaVersion=2,book=book,testament="NT",dataset="macula-greek/SBLGNT/lowfat",
             version=a.PIN,advisoryOnly=True,approval=None,decisions={},upstream=upstream,statistics=native_stats,
             mappingRule="Exact native XML ID, chapter, verse, ordinal, normalized form and MorphGNT code. Lemma differences retained separately.",
             destination=dict(repository=REMOTE.split("github.com/")[1],commit=base,path=tok,sha256=digest(files[tok])),
             generator=dict(version="1.1.0",sha256=digest(gpt.encode(scripts)),lockSha256=digest(gpt.encode(lock))),
             scope=SCOPE,reader=reader,lpfEvidence=ext)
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
    data = gpt.packet(pair[adv],pair[man],evidence,flags)
    return features.extend(data,evidence,flags)
