"""Offline integration checks against the saved Filemón evidence."""
import json
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

import verification_handoff as h


class Handoff(unittest.TestCase):
    def test_filemon(self):
        with patch.object(h.review, "submit", side_effect=AssertionError("paid call")):
            record = h.build("filemon")
        self.assertEqual((record["lexicalCases"], record["cases"], record["blockingCases"]), (19, 23, 0))
        self.assertEqual(record["status"], "verified-with-limits")
        self.assertEqual([(x["terminal"], x["unavailable"]) for x in record["exclusions"]],
                         [("1:12!7", "case"), ("1:12!8", "case"), ("1:12!9", "case"), ("1:15!11", "tense")])
        self.assertIsNone(record["approval"])
        self.assertIs(record["grammarTransfer"], False)
        self.assertNotIn("/Users/", json.dumps(record))

    def test_changed_review(self):
        ledger = json.loads(h.phm.LEDGER.read_bytes())
        with tempfile.TemporaryDirectory() as tmp:
            path = Path(tmp) / "receipt"
            with patch.object(h.phm, "LEDGER", path):
                for change in ({"finished": False}, {"blockingCases": ["unexpected"]}, {"unavailableFeatures": {}}):
                    updated = dict(ledger, verification=dict(ledger["verification"], **change))
                    path.write_text(json.dumps(updated))
                    with self.subTest(change=change), self.assertRaises(ValueError):
                        h.build("filemon")

    def test_changed_input(self):
        read = h.phm.read
        def stale(rev, path):
            return read(rev, path) + (b" " if path == h.john.a.ALIGN else b"")
        with patch.object(h.phm, "read", stale), self.assertRaisesRegex(ValueError, "input digest"):
            h.build("filemon")
