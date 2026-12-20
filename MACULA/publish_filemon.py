"""Prepare a local branch only. No remote mutations."""
import json
from pathlib import Path
import subprocess
import tempfile

import audit_filemon as a
import resolve_filemon as r

REMOTE = "https://github.com/Cultivados-en-Gracia-y-Verdad/cgv-data"
REPO = a.ROOT / ".publisher" / "cgv-data"
PATHS = {a.ADV, a.MAN}
require = a.check


def git(repo, *args):
    return a.git(repo, *args).decode().strip()


def clean(repo):
    require(not git(repo, "status", "--porcelain=v1", "--untracked-files=all"), "dirty publisher checkout")


def validate_release(pair):
    ext = r.verify(pair)
    d, m = json.loads(pair[a.ADV]), json.loads(pair[a.MAN])
    require(d["schemaVersion"] == 2 and m["schemaVersion"] == 1 and d["advisoryOnly"] is True
            and d["approval"] is None and d["destination"]["commit"] == a.REV, "advisory header")
    require(m["lpfEvidence"] == {k: ext[k] for k in ("schema", "schemaVersion", "version", "status", "statistics")}
            and ext["schema"] == "lpf-macula-evidence" and ext["schemaVersion"] == 1
            and ext["version"] == "1.0.0" and ext["status"] == "machine-unreviewed", "extension")
    files = a.inputs()
    alignment = json.loads(files[a.ALIGN])
    rows = a.inventory(files[a.TEXT], alignment)
    root = a.ET.fromstring(files[a.XML])
    index, words = a.native(root, list(map(json.loads, files[a.TOK].splitlines())), d)
    paths, extras, _ = a.forest(root, d)
    _, uses = a.project(rows, index, paths, alignment["readerTokenBridge"], d)
    require(ext["sourceGroupAttributes"] == {k: v for k, v in extras.items() if v}, "source attributes")
    require(len(ext["units"]) == len(rows), "LPF count")
    additional, differences = [], 0
    for (ref, unit, coverage), row in zip(rows, ext["units"]):
        require(row["reference"] == ref and row["publishedCoverage"] == coverage and
                all(row[k] == unit[k] for k in ("unitId", "charStart", "charEnd")), "LPF identity")
        item = row["supplement"]
        if coverage == "full":
            require(item is None, "unexpected comparison")
            continue
        require(item["grammarTransfer"] is False and item["verifiedTRLink"] is False and item["reason"],
                "unsupported claim")
        link = item["correspondence"]
        if link is None:
            require(item["kind"] == "difference", "unexplained gap")
            differences += 1
            continue
        k = link["terminal"]
        require(k not in uses and link["state"] == "machine-evidence" and index[link["nativeId"]] == k
                and link["nativeGroupPath"] == paths[k] and link["surface"] == words[k].text
                and link["lemma"] == words[k].get("lemma"), "supplemental identity")
        additional.append(k)
    stats = ext["statistics"]
    require(len(additional) == stats["supplementalUnits"] == 10 and
            len(set(additional)) == stats["distinctSupplementalTerminals"] == 9 and
            differences == stats["classifications"]["difference"] == 9 and
            stats["newVerifiedLinks"] == 0 and stats["accountedUnits"] == 328, "release counts")


def check_origin(repo):
    require(repo.resolve() == Path(git(repo, "rev-parse", "--show-toplevel")).resolve()
            and git(repo, "remote", "get-url", "--all", "origin") == REMOTE + ".git"
            and git(repo, "remote", "get-url", "--push", "--all", "origin") == REMOTE + ".git",
            "cgv-data origin")
    require(git(repo, "branch", "--show-current") == "main", "publisher base")
    clean(repo)


def current(repo, branch):
    check_origin(repo)
    require(git(repo, "rev-parse", "HEAD") == git(repo, "rev-parse", "origin/main") == a.REV, "stale inputs")
    require(not git(repo, "branch", "--list", branch) and
            not git(repo, "branch", "-r", "--list", "origin/" + branch), "branch already exists")
    remote = git(repo, "ls-remote", "origin", "refs/heads/main", "refs/heads/" + branch)
    require(remote == a.REV + "\trefs/heads/main", "remote advanced or branch already exists")


def check_delta(repo, tree, pair):
    # Every path outside the allowlist must have the same Git mode and blob ID.
    diff = a.git(repo, "diff", "--no-renames", "--name-only", "-z", a.REV, tree)
    require(set(diff.decode().split("\0")[:-1]) == PATHS, "unexpected tree changes")
    for name in PATHS:
        require(git(repo, "ls-tree", tree, "--", name).startswith("100644 blob ") and
                a.git(repo, "cat-file", "blob", tree + ":" + name) == pair[name], "staged bytes")


def prepare(*, verify_live=False):
    if not REPO.exists():
        REPO.parent.mkdir(parents=True, exist_ok=True)
        subprocess.run(["git", "clone", "--no-checkout", "--filter=blob:none", "--single-branch",
                        "--branch", "main", "--no-tags", REMOTE + ".git", str(REPO)], check=True)
        git(REPO, "sparse-checkout", "set", "--no-cone", "/advisories/macula/filemon.macula-advisory*.json",
            "/DATA_CONTRACT.md", "/agents.md")
        git(REPO, "checkout", "main")
    check_origin(REPO)
    git(REPO, "fetch", "--no-tags", "origin", "refs/heads/main:refs/remotes/origin/main")
    require(git(REPO, "rev-parse", "origin/main") == a.REV, "pinned main changed")
    a.DATA = REPO
    pair = r.build()
    validate_release(pair)
    from verify_filemon import verification_input
    from book_verification import gate
    gate(verification_input(pair, a.REV), live=verify_live)
    branch = "macula/filemon-" + r.digest(pair[a.ADV])[:12]
    current(REPO, branch)
    r.export()
    exported = r.EXPORT / r.digest(pair[a.ADV])
    require(all((exported / p).read_bytes() == pair[p] for p in PATHS), "export changed")
    with tempfile.TemporaryDirectory() as tmp:
        wt = Path(tmp).resolve() / "work"
        git(REPO, "worktree", "add", "--detach", "--no-checkout", str(wt), a.REV)
        try:
            git(wt, "sparse-checkout", "set", "--no-cone", *("/" + p for p in sorted(PATHS)))
            git(wt, "checkout", "--detach", a.REV)
            clean(wt)
            for name in PATHS:
                path = wt / name
                require(not path.is_symlink() and path.resolve() == path and
                        r.digest(path.read_bytes()) == a.HASH[name], "unexpected original bytes")
                path.write_bytes(pair[name])
            git(wt, "add", "--", *sorted(PATHS))
            tree = git(wt, "write-tree")
            check_delta(wt, tree, pair)
            validate_release(pair)
            current(REPO, branch)
            git(wt, "commit", "-m", "Add Filemón LPF lexical evidence v1 to the MACULA advisory",
                "-m", "Keep native v2 mappings and LPF alignment unchanged. Include 10 machine comparisons and 9 edition differences.")
            commit = git(wt, "rev-parse", "HEAD")
            require(git(wt, "rev-parse", "HEAD^") == a.REV and git(wt, "rev-parse", "HEAD^{tree}") == tree,
                    "unexpected commit")
            check_delta(wt, commit, pair)
            clean(wt)
            current(REPO, branch)
            git(REPO, "branch", branch, commit)
        finally:
            # This is the disposable detached worktree created above, never the user's checkout.
            git(REPO, "worktree", "remove", "--force", str(wt))
    command = f'git -C "{REPO}" push -u origin {branch}'
    compare = f"{REMOTE}/compare/main...{branch}?expand=1"
    receipt = f"""# Filemón · Local publisher branch

Branch `{branch}` at `{commit}` is based on `{a.REV}`. Only the advisory and manifest differ.
The branch is local. Publication requires both exact files on main.

```sh
{command}
```

[Compare after pushing]({compare})
"""
    (r.EXPORT / "Filemon-Publication.md").write_text(receipt, encoding="utf-8")
    print(receipt)


if __name__ == "__main__":
    prepare(verify_live=True)
