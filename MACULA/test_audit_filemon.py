"""Integration and mutation tests against the read-only Git snapshots."""
import json
import unittest
import xml.etree.ElementTree as ET

import audit_filemon as audit


class Filemon(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.files = audit.inputs()

    def setUp(self):
        self.d = json.loads(self.files[audit.ADV])
        self.al = json.loads(self.files[audit.ALIGN])
        self.root = ET.fromstring(self.files[audit.XML])
        self.spine = list(map(json.loads, self.files[audit.TOK].splitlines()))

    def run_projection(self):
        rows = audit.inventory(self.files[audit.TEXT], self.al)
        index, _ = audit.native(self.root, self.spine, self.d)
        paths, _, _ = audit.forest(self.root, self.d)
        return audit.project(rows, index, paths, self.al["readerTokenBridge"], self.d)

    def test_report(self):
        result = audit.report(self.files)
        self.assertEqual(result, (audit.ROOT / "Filemon-Audit.md").read_text())
        self.assertEqual(result, audit.report(self.files))

    def test_coverage(self):
        result, uses = self.run_projection()
        self.assertEqual(audit.Counter(r[2] for r in result), dict(full=309, partial=3, absent=16))
        self.assertEqual(result[-1][1]["surface"], "Amén")
        self.assertEqual(result[-1][3], [])
        self.assertEqual(len(uses["1:25!2"]), 3)
        self.assertEqual(result[0][3], ["1:1!1"])
        self.assertEqual(len(uses), 322)

    def test_repeated_word(self):
        self.d["terminals"]["1:1!5"]["targets"] = ["1:1!12"]
        with self.assertRaisesRegex(ValueError, "mapping"):
            self.run_projection()

    def test_bad_offsets_and_ids(self):
        for field, value in (("charEnd", 6), ("charStart", -1), ("unitId", "0:1"),
                             (audit.NATIVE, ["n57001002001"]), (audit.TR, []),
                             (audit.NATIVE, ["n57001001999"])):
            with self.subTest(field=field), self.assertRaises(ValueError):
                self.al = json.loads(self.files[audit.ALIGN])
                self.al["links"][0]["units"][0][field] = value
                self.run_projection()

    def test_order_and_verse(self):
        self.al["links"].reverse()
        with self.assertRaises(ValueError):
            self.run_projection()

    def test_bridge_policy(self):
        self.al["readerTokenBridge"]["schema"] = "other"
        with self.assertRaisesRegex(ValueError, "policy"):
            self.run_projection()

    def test_counts(self):
        self.d["reader"]["unitsWithoutReaderTokens"] = 0
        with self.assertRaisesRegex(ValueError, "coverage"):
            self.run_projection()

    def test_tree_corruption(self):
        for field, value in (("children", ["g1"]), ("children", ["missing"]),
                             ("children", ["1:1!1"] * 2), ("terminals", []), ("labels", {"rule": "x"})):
            with self.subTest(value=value), self.assertRaises(ValueError):
                self.d = json.loads(self.files[audit.ADV])
                self.d["structuralEvidence"]["g1"][field] = value
                audit.forest(self.root, self.d)

    def test_manifest_bytes(self):
        m = json.loads(self.files[audit.MAN])
        with self.assertRaises(ValueError):
            audit.wrapper({**self.files, audit.ADV: self.files[audit.ADV] + b" "}, self.d, m)
        m["generator"]["version"] = "changed"
        with self.assertRaises(ValueError):
            audit.wrapper(self.files, self.d, m)

    def test_morphology(self):
        index, words = audit.native(self.root, self.spine, self.d)
        diffs = audit.morphology(self.spine, words, index, self.files[audit.MORPH])
        self.assertFalse(any(a for a, _, _ in diffs.values()))
        self.assertEqual(diffs["1:12!7"][1], ["case nominative → accusative"])
        self.assertEqual(diffs["1:15!11"][1], ["tense present → aorist"])
        self.spine[0]["morph"] = "N-----ASM-"
        with self.assertRaisesRegex(ValueError, "MorphGNT"):
            audit.morphology(self.spine, words, index, self.files[audit.MORPH])


if __name__ == "__main__":
    unittest.main()
