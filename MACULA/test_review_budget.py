import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

import multi_chapter as m
import review_budget as budget


class Budget(unittest.TestCase):
    def test_scoped_estimate(self):
        pair = m.generate("1juan")[0]
        data = m.validate("1juan", pair)
        with tempfile.TemporaryDirectory() as tmp, patch.object(budget.verifier, "submit", side_effect=AssertionError), \
             patch.object(budget.verifier, "api_key", side_effect=AssertionError), \
             patch("builtins.input", return_value="") as prompt:
            result = budget.evaluate(data, live=True, cache=Path(tmp))
            self.assertLess(30000, result["estimatedMicroUSD"])
            self.assertLessEqual(result["estimatedMicroUSD"], 150000)
            self.assertEqual(result["cases"], 98)
            prompt.assert_called_once()
            self.assertEqual(budget.verifier.LIMIT, 30000)
            for book in ("2juan","3juan","judas","filemon","tito"):
                with self.assertRaisesRegex(ValueError, "USD 0.03"):
                    budget.evaluate(dict(data,book=book), live=True, cache=Path(tmp))
            prompt.assert_called_once()

    def test_over_limit(self):
        data = dict(book="1juan",advisory="a"*64,manifest="b"*64,units=1,
                    cases=[dict(id="oversized",scope="difference",native="x"*400000)])
        with tempfile.TemporaryDirectory() as tmp, patch("builtins.input", side_effect=AssertionError), \
             patch.object(budget.verifier, "submit", side_effect=AssertionError):
            with self.assertRaisesRegex(ValueError, "USD 0.15"):
                budget.evaluate(data, live=True, cache=Path(tmp))
