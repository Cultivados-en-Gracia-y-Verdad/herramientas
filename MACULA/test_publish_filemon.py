import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

import publish_filemon as p


class Publication(unittest.TestCase):
    def test_release(self):
        p.validate_release(p.r.build())

    def test_tree_guard(self):
        with tempfile.TemporaryDirectory() as tmp:
            repo = Path(tmp)
            p.git(repo, "init", "-q")
            pair = {name: b"new" for name in p.PATHS}
            for name in (*pair, "protected"):
                path = repo/name
                path.parent.mkdir(parents=True, exist_ok=True)
                path.write_bytes(b"old")
            p.git(repo, "add", ".")
            base = p.git(repo, "write-tree")
            for name in pair:
                (repo/name).write_bytes(pair[name])
            p.git(repo, "add", ".")
            with patch.object(p.a, "REV", base):
                p.check_delta(repo, p.git(repo, "write-tree"), pair)
                (repo/"protected").write_bytes(b"changed")
                p.git(repo, "add", ".")
                with self.assertRaisesRegex(ValueError, "tree changes"):
                    p.check_delta(repo, p.git(repo, "write-tree"), pair)
                with self.assertRaisesRegex(ValueError, "dirty"):
                    p.clean(repo)

    @patch("publish_filemon.check_origin")
    @patch("publish_filemon.git")
    def test_stale_or_existing(self, git, origin):
        git.side_effect = [p.a.REV, "stale"]
        with self.assertRaisesRegex(ValueError, "stale"):
            p.current(None, "test")
        git.side_effect = [p.a.REV, p.a.REV, "test"]
        with self.assertRaisesRegex(ValueError, "branch already exists"):
            p.current(None, "test")
        git.side_effect = [p.a.REV, p.a.REV, "", "", p.a.REV + "\trefs/heads/main\nother"]
        with self.assertRaisesRegex(ValueError, "remote advanced"):
            p.current(None, "test")
