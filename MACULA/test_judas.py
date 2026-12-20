import copy
import json
import verification_features as features
import unittest
from unittest.mock import patch
import tempfile
from pathlib import Path
import nt_books as n
import next_book as queue


class Judas(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.pair, cls.evidence, cls.flags = n.generate("judas")
        cls.data = n.validate("judas", cls.pair)

    def test_native_and_coverage(self):
        adv = n.paths("judas")[0]
        old = json.loads(n.blob(adv))
        new = json.loads(self.pair[adv])
        for key in ("statistics", "terminals", "structuralEvidence", "reader", "canonicalOrder", "treeOrder", "mappingRule"):
            self.assertEqual(new[key], old[key])
        self.assertEqual(len(new["terminals"]),459)
        self.assertEqual(len(new["structuralEvidence"]),350)
        ext = new["lpfEvidence"]
        self.assertEqual(ext["statistics"]["published"], dict(full=413, partial=2, absent=22))
        self.assertEqual(ext["sourceLemmaDifferences"], {"1:7!8":dict(native="ἑαυτοῦ",published="αὐτός")})
        self.assertEqual(sum(bool(c.get("target")) for c in self.data["cases"]),11)
        self.assertEqual(len(self.data["cases"]),28)

    def test_unavailable_features(self):
        self.assertEqual(set(self.data["sourceLimits"]), {
            "morph/1:7!2/gender","morph/1:9!12/gender","morph/1:4!1/voice","morph/1:7!2/number"})
        self.assertFalse(features.blocked_cases(self.data))
        self.assertEqual(features.CONSUMER_FEATURES, {"case","gender","tense","voice","number"})
        with patch.object(features, "CONSUMER_FEATURES", {"case","gender","tense"}):
            self.assertEqual(set(features.blocked_cases(self.data)), {"morph/1:4!1/voice","morph/1:7!2/number"})
        with tempfile.TemporaryDirectory() as tmp:
            r = evaluate(self.data, live=False, cache=Path(tmp))
            self.assertEqual(r["cases"],24)
            self.assertEqual(len(r["blocking"]),24)
            self.assertFalse(queue.gpt.verification_state(r,n.BASE,True)["finished"])

    def test_current_consumer_reaches_independent_review_gate(self):
        with patch.object(queue.gpt,"gate",side_effect=ValueError("review required")) as gate:
            with self.assertRaisesRegex(ValueError, "review required"):
                queue.prepare("judas",self.pair,n.BASE)
            gate.assert_called_once()

    def test_reject_bad_exclusions(self):
        for mode in ("duplicate","missing","target","changed","unknown","source"):
            data = copy.deepcopy(self.data)
            flags = list(self.flags)
            evidence = copy.deepcopy(self.evidence)
            key = flags[0][0]
            if mode == "duplicate":
                flags.append(flags[0])
            elif mode == "missing":
                flags.pop()
            elif mode == "target":
                next(c for c in data["cases"] if c.get("target"))["target"][0] = key
            elif mode == "changed":
                evidence[5][key]["morph"] = "V-3API-P--"
            elif mode == "unknown":
                flags[0] = (key,"","other passive → active")
            else:
                evidence[1]["sourceWordAttributes"][key]["voice"] = "passive"
            with self.subTest(mode=mode), self.assertRaises(ValueError):
                features.extend(data, evidence, flags)

    @patch.object(features, "CONSUMER_FEATURES", {"case","gender","tense"})
    def test_direct_branch_refusal(self):
        with patch.object(queue.gpt,"gate",side_effect=AssertionError("gate reached")):
            with self.assertRaisesRegex(ValueError, "Unsupported verification exclusions"):
                queue.prepare("judas",self.pair,n.BASE)

    @patch.object(features, "CONSUMER_FEATURES", {"case","gender","tense"})
    def test_no_spending_or_branch(self):
        with tempfile.TemporaryDirectory() as tmp, patch.object(queue,"ROOT",Path(tmp)), \
             patch.object(queue,"refresh",return_value=n.BASE), \
             patch.object(queue.gpt,"evaluate",side_effect=lambda data,live: self.offline(data,live,tmp)), \
             patch.object(queue,"prepare",side_effect=AssertionError("unexpected branch")):
            ledger=queue.run("judas",live=True,return_ledger=True)
            self.assertFalse(ledger["verification"]["finished"])
            self.assertEqual(len(ledger["unsupportedFeatures"]),2)

    @staticmethod
    def offline(data,live,tmp):
        assert live is False
        return evaluate(data,live=False,cache=Path(tmp))

evaluate = queue.gpt.evaluate
