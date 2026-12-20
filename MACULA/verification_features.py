"""Verification generator 1.1.0. Preserve conflicting source readings by terminal and feature."""
import audit_filemon as audit
from book_verification import require

GENERATOR = "1.1.0"
# Confirmed by the current Course Creator v1 consumer. Extend after interoperability checks.
CONSUMER_FEATURES = frozenset({"case", "gender", "tense", "voice", "number"})
PUBLISHER_FEATURES = frozenset({"case", "gender", "tense", "voice", "number"})


def blocked_cases(data):
    return [c["id"] for c in data["cases"] if c["scope"] == "morphology" and
            (c["id"] not in data["sourceLimits"] or
             data["sourceLimits"][c["id"]]["unavailable"] not in CONSUMER_FEATURES)]


def extend(data, evidence, flags):
    """Run after the original packet checks. Never waive a supplemental target conflict."""
    _, ext, _, _, words, spine, _ = evidence
    require(ext["schema"] == "lpf-macula-evidence" and ext["schemaVersion"] == 1 and
            ext["policy"] == "Supplemental lexical evidence only. Never infer TR identity, LPF grammar or approval.",
            "Unexpected evidence policy")
    targets = {c["target"][0] for c in data["cases"] if c.get("target")}
    cases = {c["id"]: c for c in data["cases"] if c["scope"] == "morphology"}
    limits = {}
    for terminal, _, discrepancy in flags:
        field = discrepancy.split()[0]
        uid = f"morph/{terminal}/{field}"
        require(uid in cases and uid not in limits and terminal not in targets and field in PUBLISHER_FEATURES,
                "Uncontained morphology conflict " + uid)
        case = cases[uid]
        attrs = ext["sourceWordAttributes"][terminal]
        native = words[terminal].attrib
        published = spine[terminal]["morph"]
        structured = native[field]
        original = audit.raw_features(native["morph"])[0][field]
        require(case["native"] == attrs["morph"] == native["morph"] and
                case["comparison"] == published and
                case["features"][field] == attrs[field] == structured == audit.decode(published)[field] and
                original != structured and discrepancy == f"{field} {original} → {structured}" and
                ext["sourceFeatureDifferences"][terminal][field] == [original, structured],
                "Conflicting exclusion evidence " + uid)
        limits[uid] = dict(terminal=terminal, unavailable=field, sourceCode=native["morph"],
                           publishedCode=published, structuredValue=structured,
                           discrepancy=discrepancy, units=case["spanish"])
    require(set(limits) == set(cases) and all(limits.get(k) == v for k,v in data["sourceLimits"].items()),
            "Missing or changed source exclusion")
    return dict(data, sourceLimits=limits)
