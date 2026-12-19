import json
import os
import tempfile
from pathlib import Path
import unittest
from unittest.mock import patch

import resolve_filemon as r
import retry_filemon as retry


class Resolution(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.pair = r.build()

    def setUp(self):
        self.data = r.ai.prepare()
        self.ext = json.loads(self.pair[r.a.ADV])["lpfEvidence"]
        self.by_id = {row["unitId"]: row["supplement"] for row in self.ext["units"]}

    def test_inventory(self):
        self.assertEqual(len(self.by_id), 328)
        self.assertEqual(self.ext["statistics"]["newVerifiedLinks"], 0)
        self.assertEqual(self.ext["statistics"]["supplementalUnits"], 10)
        self.assertEqual(self.ext["statistics"]["distinctSupplementalTerminals"], 9)
        self.assertIsNone(self.by_id["24:13"]["correspondence"])
        self.assertEqual(self.by_id["10:12"]["correspondence"]["terminal"], "1:12!1")
        self.assertEqual(self.by_id["10:13"]["correspondence"]["terminal"], "1:12!2")
        self.assertEqual(self.by_id["17:10"]["sharedWith"], ["17:8"])
        self.assertTrue(all(not x["grammarTransfer"] and not x["verifiedTRLink"]
                            for x in self.by_id.values() if x))

    def test_tampering(self):
        d = json.loads(self.pair[r.a.ADV])
        m = json.loads(self.pair[r.a.MAN])
        d["lpfEvidence"]["units"][-1]["supplement"]["verifiedTRLink"] = True
        raw = r.serialize(d)
        m["sha256"] = r.digest(raw)
        with self.assertRaisesRegex(ValueError, "Regenerated"):
            r.verify({r.a.ADV: raw, r.a.MAN: r.serialize(m)})

    def test_context(self):
        self.data["context"]["1:17"]["tr"] = "missing"
        with self.assertRaisesRegex(ValueError, "TR context"):
            r.resolve(self.data, r.a.inputs(), {})

    def test_used_key(self):
        self.data["context"]["1:12"]["unused"].remove("1:12!1")
        with self.assertRaisesRegex(ValueError, "Unavailable"):
            r.resolve(self.data, r.a.inputs(), {})

    def test_model_cannot_override_context(self):
        proposals = {"24:13": dict(keys=["1:25!1"]), "16:2": dict(keys=["1:17!9"])}
        rows, *_ = r.resolve(self.data, r.a.inputs(), proposals)
        result = {row["unitId"]: row["supplement"] for row in rows}
        self.assertIsNone(result["24:13"]["correspondence"])
        self.assertEqual(result["16:2"]["correspondence"]["method"], "pinned-context")

    @patch("review_filemon.submit")
    @patch("builtins.input", return_value="YES")
    @patch.dict(os.environ, OPENAI_API_KEY="fake-secret")
    def test_retry(self, confirm, submit):
        provenance = dict(responseSha256="fake", rejected={"10:12": "Invalid", "9:9": "Invalid"})
        rows = [dict(id="10:12", finding="boundary_candidate", keys=["1:12!1"], quote="ὃν ἀνέπεμψά")]
        submit.return_value = dict(model=r.ai.MODEL, status="completed", usage=dict(input_tokens=500, output_tokens=75),
            output=[dict(type="message", content=[dict(type="output_text", text=json.dumps(dict(reviews=rows)))])])
        with tempfile.TemporaryDirectory() as tmp, patch.object(r.ai, "CACHE", Path(tmp)):
            self.assertEqual(retry.load(self.data, provenance), {})
            with patch.object(r.ai, "LIMIT", 1), self.assertRaisesRegex(ValueError, "Combined"):
                retry.load(self.data, provenance, True)
            result = retry.load(self.data, provenance, True)
            self.assertEqual(result, {"10:12": rows[0]})
            self.assertEqual(result, retry.load(self.data, provenance, True))
            submit.assert_called_once()
            confirm.assert_called_once()


if __name__ == "__main__":
    unittest.main()
