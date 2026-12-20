import copy
import json
import unittest
import verify_filemon as v


class EvidenceChecks(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        ledger = json.loads(v.LEDGER.read_text())
        cls.findings, cls.flags, cls.evidence = v.assess(ledger, ledger["mainCommit"])

    def test_results(self):
        status = {r[1]: r[4] for r in self.findings}
        self.assertEqual(status["16:2"], "direct gloss")
        self.assertEqual(status["15:3"], "LPF parallel")
        self.assertEqual(status["10:12"], "LPF parallel")
        self.assertEqual(status["24:13"], "text differs")
        self.assertEqual(sum(s.startswith("check ") for s in status.values()), 7)
        self.assertEqual(len(self.flags), 4)

    def test_evidence_tampering(self):
        for uid, field, value in [("17:8", "sharedWith", []), ("10:12", "sourceVerse", "1:11"),
                                  ("5:14", "grammarTransfer", True), ("24:13", "trExcerpt", "invented"),
                                  ("16:2", "verifiedTRLink", True)]:
            with self.subTest(uid=uid), self.assertRaises(ValueError):
                data = copy.deepcopy(self.evidence)
                row = next(r for r in data[1]["units"] if r["unitId"] == uid)
                row["supplement"][field] = value
                v.inspect(*data)

    def test_dropped_unit(self):
        text = v.read(v.a.REV, v.a.TEXT)
        with self.assertRaisesRegex(ValueError, "uncovered"):
            v.check_spans(text, self.evidence[0][:-1])

    def test_repeat_is_not_interchangeable(self):
        data = copy.deepcopy(self.evidence)
        row = next(r for r in data[1]["units"] if r["unitId"] == "16:2")
        row["supplement"]["correspondence"]["terminal"] = "1:17!9"
        with self.assertRaisesRegex(ValueError, "terminal"):
            v.inspect(*data)
