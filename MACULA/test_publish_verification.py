import unittest
from unittest.mock import patch

import publish_verification as p


class VerificationPublication(unittest.TestCase):
    def test_exact_change(self):
        name = p.manifest_path("filemon")
        original = {"protected": b"100644 blob a"}
        expected = {**original, name: b"100644 blob b"}
        for after, content in [(expected, b"ok"), (expected, b"bad"),
                               ({**expected, "protected": b"100644 blob c"}, b"ok"),
                               ({**expected, name: b"120000 blob b"}, b"ok"),
                               ({**expected, "extra": b"100644 blob c"}, b"ok")]:
            with patch.object(p, "tree", side_effect=[original, after]), patch.object(
                    p.handoff.john.a, "git", return_value=content):
                if after == expected and content == b"ok":
                    p.validate_delta(None, "base", "revision", "filemon", b"ok")
                else:
                    with self.assertRaises(ValueError):
                        p.validate_delta(None, "base", "revision", "filemon", b"ok")

    def test_release_requires_exact_main_bytes(self):
        name = p.manifest_path("3juan")
        with patch.object(p, "refresh", return_value="base"), patch.object(
                p, "regenerate", return_value=b"ok"), patch.object(p, "tree") as tree, patch.object(
                p, "blob") as blob, patch.object(p, "available") as branch:
            tree.return_value = {}
            self.assertEqual(p.prepare("3juan", True)["status"], "unpublished")
            tree.return_value = {name: b"100644 blob a"}
            blob.return_value = b"bad"
            with self.assertRaises(ValueError):
                p.prepare("3juan")
            blob.return_value = b"ok"
            self.assertEqual(p.prepare("3juan", True)["status"], "published")
            branch.assert_not_called()
