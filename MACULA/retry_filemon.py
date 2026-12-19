"""One optional follow-up for failed lexical candidates, under the original combined budget."""
import json
import os
import re
import sys
from getpass import getpass
from hashlib import sha256
import review_filemon as ai
from filemon_evidence import RULES


def plan(data, provenance):
    if not provenance:
        return None
    # Retry only when local evidence permits a candidate and the first output failed.
    gaps = []
    verses = set()
    for gap in data["gaps"]:
        uid = gap["id"]
        kind = RULES[uid][1]
        if uid not in provenance["rejected"] or kind not in ("boundary", "form", "shared"):
            continue
        v = "1:12" if kind == "boundary" else gap["verse"]
        verses.add(v)
        verses.add(gap["verse"])
        gaps.append(dict(gap, previousFailure=provenance["rejected"][uid], sourceVerse=v))
    if not gaps:
        return None
    subset = dict(gaps=gaps, context={v: data["context"][v] for v in sorted(verses)})
    payload = json.loads(ai.request(subset))
    payload["instructions"] += (
        " This is the sole retry. Only use an unused key from sourceVerse. Give at most ONE key. "
        "Copy a short exact phrase with its immediate neighbors, under 100 characters, never a whole verse. "
        "If the source verse differs, use boundary_candidate or unresolved. Abstain if uncertain.")
    body = ai.encode(payload)
    name = sha256(body + provenance["responseSha256"].encode()).hexdigest()
    return subset, body, ai.CACHE / ("retry-" + name)


def load(data, provenance, live=False):
    job = plan(data, provenance)
    if job is None:
        return {}
    subset, body, folder = job
    saved = folder / "response.json"
    if not saved.exists():
        if not live:
            return {}
        ai.require(not folder.exists(), "Follow-up already attempted. No second charge.")
        total = ai.estimate(ai.request(data)) + ai.estimate(body)
        ai.require(total <= ai.LIMIT, "Combined estimate exceeds the local limit")
        print(f"Optional follow-up for {len(subset['gaps'])} rejected findings. "
              f"Additional estimate USD {ai.estimate(body)/1e6:.4f}. Total estimate USD {total/1e6:.4f}.")
        if input("Type YES to send one follow-up or press Return to keep the local result. ") != "YES":
            return {}
        key = os.getenv("OPENAI_API_KEY")
        if not key:
            ai.require(sys.stdin.isatty(), "Hidden key entry requires a terminal")
            key = getpass("OpenAI API key (hidden) ")
        ai.require(bool(re.fullmatch(r"[a-zA-Z0-9_-]+", key)), "Invalid key format")
        folder.mkdir(mode=0o700)
        result = ai.submit(key, body)
        with saved.open("xb") as stream:
            stream.write(ai.encode(result))
    raw = saved.read_bytes()
    response = json.loads(raw)
    ai.render(subset, response, folder.name)
    rejected = {}
    rows = ai.validate(subset, json.loads(response["output"][0]["content"][0]["text"])["reviews"],
                       rejected=rejected)
    provenance["followup"] = dict(requestSha256=sha256(body).hexdigest(),
                                    responseSha256=sha256(raw).hexdigest(), rejected=rejected)
    return {row["id"]: row for row in rows if row["keys"]}
