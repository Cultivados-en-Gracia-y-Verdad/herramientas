import json
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

import review_book as w


class Completion(unittest.TestCase):
    def setUp(self):
        folder = tempfile.TemporaryDirectory()
        self.addCleanup(folder.cleanup)
        self.root = Path(folder.name)
        self.enter = lambda obj, attr, **kw: self.startpatch(patch.object(obj, attr, **kw))
        self.enter(w, "ROOT", new=self.root)
        self.enter(w.pair, "refresh", return_value="head")
        self.enter(w.pair, "git", return_value="head")
        self.files = self.enter(w.pair, "tree", return_value={})
        self.review = self.enter(w.pair, "run", return_value={})
        self.state = self.enter(w, "receipt", return_value=None)
        self.publisher = self.enter(w.verification, "prepare")
        self.name = w.verification.manifest_path("3juan")
        self.publisher.return_value = dict(book="3juan", path=self.name, status="published", main="head")

    def startpatch(self, p):
        self.addCleanup(p.stop)
        return p.start()

    def test_review_alone_cannot_complete(self):
        self.state.side_effect = [None, {"finished": False}]
        self.assertFalse(w.run("3juan")["complete"])
        self.publisher.assert_not_called()

    def test_postmerge_prepares_third_file(self):
        self.state.side_effect = [None, {"finished": True}]
        self.publisher.return_value["status"] = "branch prepared"
        self.assertFalse(w.run("3juan")["complete"])
        self.publisher.assert_called_once_with("3juan", check_only=False)

    def test_check_does_not_start_review(self):
        self.assertFalse(w.run("3juan", True)["complete"])
        self.review.assert_not_called()
        self.publisher.assert_not_called()

    def test_published_replay_and_failure(self):
        self.files.return_value = {self.name: b"entry"}
        self.assertTrue(w.run("3juan")["complete"])
        self.publisher.side_effect = ValueError("stale")
        with self.assertRaises(ValueError):
            w.run("3juan")
        saved = json.loads((self.root / "handoff/local-status/3juan.json").read_bytes())
        self.assertFalse(saved["complete"])
        self.review.assert_not_called()
