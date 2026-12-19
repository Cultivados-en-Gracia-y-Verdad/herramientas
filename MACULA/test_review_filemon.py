import json
import os
from pathlib import Path
import tempfile
import unittest
from unittest.mock import patch

import review_filemon as r


class Review(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.data = r.prepare()

    def setUp(self):
        self.rows = [dict(id=g["id"], keys=[], quote="", finding="unresolved") for g in self.data["gaps"]]
        self.response = dict(model=r.MODEL, status="completed", usage=dict(input_tokens=2500, output_tokens=750),
                             output=[dict(type="message", content=[dict(type="output_text",
                                     text=json.dumps(dict(reviews=self.rows)))])])

    def test_scope_and_cap(self):
        body = r.request(self.data)
        self.assertEqual(len(self.rows), 19)
        self.assertEqual(self.rows[-1]["id"], "24:13")
        self.assertLess(r.estimate(body), r.LIMIT)
        self.assertFalse(json.loads(body)["store"])
        self.assertNotIn(b"Authorization", body)

    def test_malformed(self):
        for invalid in [self.rows[:-1], self.rows[::-1], [self.rows[0]] * len(self.rows)]:
            with self.assertRaises(ValueError):
                r.validate(self.data, invalid)
        self.response["status"] = "incomplete"
        with self.assertRaises(ValueError):
            r.render(self.data, self.response, "test")

    def test_isolate_unsupported_evidence(self):
        self.rows[4].update(finding="possible_variant", keys=["1:10!10"], quote="discard this")
        self.rows[5].update(finding="candidate", keys=["1:11!1", "1:11!2"], quote="discard this")
        self.rows[6].update(finding="boundary_candidate", keys=["1:12!2"], quote="ἀνέπεμψά")
        self.response["output"][0]["content"][0]["text"] = json.dumps(dict(reviews=self.rows))
        report = r.render(self.data, self.response, "test")
        self.assertIn("1 candidate for verification · 2 rejected findings", report)
        self.assertNotIn("discard this", report)
        self.assertIn("Possible verse shift", report)
        self.assertIn("Amén", report)
        with self.assertRaises(r.EvidenceError):
            r.validate(self.data, self.rows)

    def test_report_rejects_duplicate_identity(self):
        self.rows[-1]["id"] = self.rows[0]["id"]
        self.response["output"][0]["content"][0]["text"] = json.dumps(dict(reviews=self.rows))
        with self.assertRaisesRegex(ValueError, "Unexpected unit"):
            r.render(self.data, self.response, "test")

    def test_boundary(self):
        item = next(row for row in self.rows if row["id"] == "10:12")
        item.update(finding="boundary_candidate", keys=["1:12!1"], quote="ὃν")
        r.validate(self.data, self.rows)
        for change in [dict(finding="candidate"), dict(keys=["1:12!4"]), dict(keys=["1:12!999"]),
                       dict(quote="invented"), dict(quote="ν"), dict(finding="approved")]:
            original = item.copy()
            item.update(change)
            with self.subTest(change=change), self.assertRaises(ValueError):
                r.validate(self.data, self.rows)
            item.update(original)

    @patch("review_filemon.submit")
    @patch("builtins.input", return_value="")
    def test_cancel_and_limit(self, confirm, submit):
        with tempfile.TemporaryDirectory() as folder:
            path = Path(folder)
            r.run(False, path)
            confirm.assert_not_called()
            r.run(True, path)
            with patch.object(r, "LIMIT", 1), self.assertRaises(ValueError):
                r.run(True, path)
            submit.assert_not_called()
            self.assertFalse(list(path.iterdir()))

    @patch.dict(os.environ, OPENAI_API_KEY="fake-secret")
    @patch("builtins.input", return_value="YES")
    @patch("review_filemon.submit")
    def test_reuse(self, submit, confirm):
        submit.return_value = self.response
        with tempfile.TemporaryDirectory() as folder:
            path = Path(folder)
            report = r.run(True, path)
            self.assertEqual(r.run(True, path), report)
            self.assertIn("Amén", report.read_text())
            self.assertFalse(any("fake-secret" in f.read_text() for f in report.parent.iterdir()))
            submit.assert_called_once()
            confirm.assert_called_once()

    @patch.dict(os.environ, OPENAI_API_KEY="fake-secret")
    @patch("builtins.input", return_value="YES")
    @patch("review_filemon.submit", side_effect=TimeoutError)
    def test_timeout(self, submit, confirm):
        with tempfile.TemporaryDirectory() as folder:
            path = Path(folder)
            with self.assertRaises(TimeoutError):
                r.run(True, path)
            with self.assertRaisesRegex(ValueError, "Previous attempt"):
                r.run(True, path)
            submit.assert_called_once()


if __name__ == "__main__":
    unittest.main()
