"""Verify one pinned LPF book, prepare its two-file branch and stop before push."""
import argparse
import json
from pathlib import Path
import subprocess
import sys
import tempfile

import book_verification as gpt
import review_budget
from verification_features import blocked_cases
from multi_chapter import BOOKS, BASE, ROOT, REPO, REMOTE, a, blob, check, digest, generate, git, paths, validate


def tree(repo, revision):
    return {entry.split(b"\t",1)[1].decode():entry.split(b"\t",1)[0]
            for entry in a.git(repo,"ls-tree","-rz",revision).split(b"\0") if entry}


def clean(repo):
    check(not git(repo,"status","--porcelain=v1","--untracked-files=all"),"Dirty publisher checkout")


def refresh():
    check(Path(git(REPO,"rev-parse","--show-toplevel")).resolve()==REPO.resolve()
          and all(git(REPO,"remote","get-url",*flags,"--all","origin")==REMOTE+".git"
                  for flags in ((),("--push",))), "Unexpected cgv-data checkout")
    clean(REPO)
    git(REPO,"fetch","--no-tags","origin","refs/heads/main:refs/remotes/origin/main")
    return git(REPO,"rev-parse","origin/main")


def check_inputs(book, head, pair):
    old, current = tree(REPO, BASE),tree(REPO,head)
    d = json.loads(pair[paths(book)[0]])
    keys = d["lpfEvidence"]["inputs"]["inputs"]
    for name in keys:
        if name in d["upstream"]["files"]:
            continue
        check(name in old and old[name]==current.get(name), "Published input changed: "+name)
    published = all(name in current and blob(name,head)==raw for name,raw in pair.items())
    if not published:
        check(all(old.get(k)==current.get(k) for k in paths(book)), "Existing advisory changed")
        check(d["destination"]["commit"]==head,"Stale destination commit")
    return published


def available(repo, base, branch):
    clean(repo)
    check(git(repo,"rev-parse","origin/main")==base, "Stale origin/main")
    check(not git(repo,"branch","--list",branch) and not git(repo,"branch","-r","--list","origin/"+branch),
          "Branch already exists. No overwrite.")
    check(git(repo,"ls-remote","origin","refs/heads/main","refs/heads/"+branch)==base+"\trefs/heads/main",
          "Main advanced or remote branch already exists")


def check_delta(repo, base, revision, book, pair):
    before, after = tree(repo,base),tree(repo,revision)
    changed = {p for p in before.keys() | after.keys() if before.get(p)!=after.get(p)}
    check(changed==set(paths(book))==set(pair),"Refusing unexpected tree changes")
    for name, content in pair.items():
        check(after[name].startswith(b"100644 blob ") and
              a.git(repo,"cat-file","blob",revision+":"+name)==content, "Changed bytes "+name)


def prepare(book, pair, base, repo=REPO):
    data = validate(book,pair,base)
    check(not blocked_cases(data), "Unsupported verification exclusions")
    gpt.gate(data)
    branch = "macula/"+book+"-"+digest(pair[paths(book)[0]])[:12]
    available(repo,base,branch)
    with tempfile.TemporaryDirectory() as tmp:
        wt = Path(tmp).resolve()/"work"
        git(repo,"worktree","add","--detach","--no-checkout",str(wt),base)
        try:
            git(wt,"sparse-checkout","set","--no-cone","/advisories/macula/"+book+".macula-advisory*.json")
            git(wt,"checkout","--detach",base)
            clean(wt)
            check(git(wt,"rev-parse","HEAD")==base,"Wrong worktree revision")
            before = tree(repo,base)
            for name,content in pair.items():
                path = wt/name
                check(path.resolve()==path and not path.is_symlink(),"Unsafe target")
                if name in before:
                    check(path.is_file() and path.read_bytes()==a.git(repo,"cat-file","blob",base+":"+name),
                          "Stale original")
                else:
                    check(not path.exists(),"Unexpected file")
                path.parent.mkdir(parents=True,exist_ok=True)
                path.write_bytes(content)
            git(wt,"add","--",*paths(book))
            staged = git(wt,"write-tree")
            check_delta(wt,base,staged,book,pair)
            gpt.gate(validate(book,pair,base))
            available(repo,base,branch)
            git(wt,"commit","-m",f"Publish {BOOKS[book][0]} MACULA advisory with LPF lexical evidence")
            commit = git(wt,"rev-parse","HEAD")
            check(git(wt,"rev-parse","HEAD^")==base and git(wt,"rev-parse","HEAD^{tree}")==staged,
                  "Unexpected commit tree")
            check_delta(wt,base,commit,book,pair)
            clean(wt)
            available(repo,base,branch)
            git(repo,"branch",branch,commit)
        finally:
            git(repo,"worktree","remove","--force",str(wt))
    return dict(branch=branch,commit=commit,push=f'git -C "{repo}" push -u origin {branch}',
                compare=f"{REMOTE}/compare/main...{branch}?expand=1")


def report(book, d, rows, data, result, ledger):
    count = d["lpfEvidence"]["statistics"]
    coverage = count["published"]
    scope = "1:1–5:21" if book=="1juan" else None
    lines = [f"# {BOOKS[book][0]} · LPF and MACULA","",
             f"**{count['accountedUnits']} LPF units accounted for** · {coverage['full']} full, "
             f"{coverage['partial']} partial and {coverage['absent']} absent published connections.","",
             f"Local evidence adds {count['supplementalUnits']} lexical comparisons and documents "
             f"{count['classifications']['difference']} gaps without adding a link. "
             "No TR token equivalence, grammar transfer or human approval is implied.","",
             f"**{ledger['status']}** · {ledger['verification']['status']}. "
             f"LPF {scope or '1:1–'+str(BOOKS[book][4])} · SBLGNT {scope or '1:1–'+str(BOOKS[book][5])}. "
             f"{len(d['terminals'])} native tokens, {len(d['structuralEvidence'])} groups. "
             f"{len(d['reader']['unlinkedReaderTokenIds'])} native tokens lack published LPF links and "
             f"{d['reader']['unmappedCanonicalTokens']} TR tokens lack native links.","",
             "Tree order differs from reading order. LPF order governs every Spanish unit. "
             "The v2 bridge totals reconcile for this snapshot. Equal list lengths alone cannot prove token identity.",""]
    if "chapters" in d["scope"]:
        lines += ["## Chapter coverage", "", "| Chapter | Verses | Full | Partial | Absent | Native tokens |",
                  "|---|---|---|---|---|---|"]
        for chapter in d["scope"]["chapters"]:
            c = chapter["chapter"]
            states = [state for ref,_,state in rows if ref.split()[-1].startswith(f"{c}:")]
            native = sum(t.startswith(f"{c}:") for t in d["terminals"])
            lines.append(f"| {c} | {len(chapter['verses'])} | {states.count('full')} | {states.count('partial')} | {states.count('absent')} | {native} |")
        lines += ["", "LPF 2:13 retains the address to children. Its native references begin at 2:14. "
                  "Both uses of salieron in 2:19 refer to one verb. "
                  "LPF 5:7–8 remains intact, including words without a native counterpart.", ""]
    if "release" in ledger and ledger["status"]=="branch prepared":
        r=ledger["release"]
        lines.extend([f"Local branch \x60{r['branch']}\x60 at \x60{r['commit']}\x60. Human action required.","",
                      "\x60\x60\x60sh",r["push"],"\x60\x60\x60","",f"[Compare after pushing]({r['compare']})",""])
    lines.extend(["## Gap decisions","","| Verse | Unit | LPF | Scope | Native | Limit |","|---|---|---|---|---|---|"])
    for (ref,u,_),entry in zip(rows,d["lpfEvidence"]["units"]):
        s = entry["supplement"]
        if s:
            link = s["correspondence"]
            native = (link["terminal"]+" "+link["surface"]) if link else "—"
            lines.append(f"| {ref} | {u['unitId']} | {u['surface']} | {s['kind']} | {native} | {s['reason']} |")
    if ledger.get("unsupportedFeatures"):
        lines.extend(["", "## Publication blocked", "",
                      "Consumer support is pending for " + ", ".join(ledger["unsupportedFeatures"]) + ".",
                      "The following disagreements are unavailable for grammatical claims. "
                      "No paid review was requested.", "",
                      "| Terminal | Feature | Raw code | Published code | Structured value |",
                      "|---|---|---|---|---|"])
        for c in data["cases"]:
            if c["scope"] == "morphology":
                feature = c["id"].split("/")[-1]
                lines.append(f"| {c['ref']} | {feature} | {c['native']} | {c['comparison']} | {c['features'][feature]} |")
    for key, item in d["lpfEvidence"].get("sourceLemmaDifferences", {}).items():
        lines.extend(["", f"At {key} MACULA records {item['native']} and the published spine records "
                          f"{item['published']}. Both readings are retained. No supplemental comparison uses this token."])
    budget = review_budget.limit(book)
    lines.extend(["", "## Review budget", "",
                  f"Full review estimate including cached batches is USD {result['estimatedMicroUSD']/1e6:.4f}. "
                  f"The limit for this book is USD {budget/1e6:.2f}."])
    if result["estimatedMicroUSD"] > budget:
        lines.append("This estimate exceeds the book limit. Paid review is blocked.")
    lines.extend(gpt.report_lines(data,result))
    return "\n".join(lines)+"\n"


def run(book, live=False, *, return_ledger=False):
    head = refresh() if live else git(REPO,"rev-parse","origin/main")
    # Rebind before verification only when every pinned source and prior pair is unchanged.
    # On a merged package reproduce the original package from its recorded base.
    adv,man = paths(book)
    current = tree(REPO,head)
    base = head
    if adv in current and current[adv]!=tree(REPO,BASE).get(adv):
        existing = json.loads(blob(adv,head))
        base = existing["destination"]["commit"]
        check(existing["book"]==book and existing["version"]==a.PIN and
              len(base)==40 and all(c in "0123456789abcdef" for c in base), "Unexpected publication")
    pair,evidence,_ = generate(book,base)
    data = validate(book,pair,base)
    published = check_inputs(book,head,pair)
    directory = ROOT/"exports"/book/data["advisory"]
    directory.mkdir(parents=True,exist_ok=True)
    for path,raw in pair.items():
        dest = directory/path
        dest.parent.mkdir(parents=True,exist_ok=True)
        if not dest.exists():
            gpt.write(dest,raw)
        check(dest.read_bytes()==raw,"Local export changed")
    receipt = directory/"ledger.json"
    ledger = dict(book=book,approval=None,base=base,status="published" if published else "local export",
                  sha256={p:digest(b) for p,b in pair.items()})
    if receipt.exists():
        previous = json.loads(receipt.read_bytes())
        if "release" in previous:
            r = previous["release"]
            check(r["branch"]=="macula/"+book+"-"+data["advisory"][:12] and
                  git(REPO,"rev-parse","refs/heads/"+r["branch"])==r["commit"],"Existing branch changed")
            check_delta(REPO,base,r["commit"],book,pair)
            ledger["release"]=r
            if not published:
                ledger["status"]="branch prepared"
    unsupported = blocked_cases(data)
    if unsupported:
        ledger["unsupportedFeatures"] = unsupported
        print("Publication blocked before paid review.", ", ".join(unsupported))
    result = review_budget.evaluate(data,live=live and not unsupported)
    ledger["reviewLimitMicroUSD"] = review_budget.limit(book)
    ledger["verification"] = gpt.verification_state(result,head,published)
    if live and not unsupported and ledger["verification"]["status"]!="open" and not published and "release" not in ledger:
        ledger["release"] = prepare(book,pair,head)
        ledger["status"]="branch prepared"
    gpt.write(receipt,gpt.encode(ledger)+b"\n")
    path = ROOT/(book+"-Verification.md")
    gpt.write(path,report(book,json.loads(pair[paths(book)[0]]),evidence[0],data,result,ledger).encode())
    print(ledger["status"],ledger["verification"]["status"],path)
    if "release" in ledger and not published:
        print(ledger["release"]["push"],ledger["release"]["compare"],sep="\n")
    return ledger if return_ledger else path


if __name__=="__main__":
    parser=argparse.ArgumentParser()
    parser.add_argument("book",choices=BOOKS)
    parser.add_argument("--live",action="store_true")
    args=parser.parse_args()
    try:
        path=run(args.book,args.live)
        if args.live and sys.platform=="darwin":
            if subprocess.run(["/usr/bin/open","-t",str(path)],stderr=subprocess.DEVNULL).returncode:
                print(path.read_text())
    except (OSError,ValueError,KeyError,subprocess.CalledProcessError,EOFError) as exc:
        sys.exit(f"Stopped before publication. {exc}")
