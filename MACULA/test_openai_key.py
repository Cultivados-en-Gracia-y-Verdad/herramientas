import os
from pathlib import Path
import tempfile
import unittest
from unittest.mock import patch

import openai_key as keys


class KeyLoading(unittest.TestCase):
    def setUp(self):
        directory = tempfile.TemporaryDirectory()
        self.addCleanup(directory.cleanup)
        self.project = Path(directory.name) / ".env"
        self.local = Path(directory.name) / "local.env"
        for changes in (patch.multiple(keys, PROJECT=self.project, LOCAL=self.local),
                        patch.dict(os.environ, clear=True)):
            changes.start()
            self.addCleanup(changes.stop)

    def test_sources(self):
        self.project.write_text('# comment\nexport OPENAI_API_KEY = "sk-demo" # example\n')
        self.assertEqual(keys.api_key(), "sk-demo")
        self.assertNotIn("OPENAI_API_KEY", os.environ)
        self.local.write_text("OPENAI_API_KEY=sk-private")
        self.assertEqual(keys.api_key(), "sk-private")
        os.environ["OPENAI_API_KEY"] = "sk-environment"
        self.assertEqual(keys.api_key(), "sk-environment")

    def test_invalid_entries_are_private(self):
        for entry in ("sk-dummy invalid", "sk-dummy\nOPENAI_API_KEY=sk-again", "$(echo sk-dummy)"):
            self.project.write_text("OPENAI_API_KEY=" + entry)
            with self.assertRaises(ValueError) as error:
                keys.api_key()
            self.assertNotIn("sk-dummy", str(error.exception))

    @patch("openai_key.sys.stdin.isatty", return_value=True)
    @patch("openai_key.getpass", return_value="sk-once")
    def test_empty_fallback(self, prompt, tty):
        self.project.write_text("OPENAI_API_KEY=\n")
        self.assertEqual(keys.api_key(), "sk-once")
        self.assertEqual(self.project.read_text(), "OPENAI_API_KEY=\n")
