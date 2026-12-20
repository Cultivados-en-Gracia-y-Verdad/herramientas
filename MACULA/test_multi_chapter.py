import copy
import json
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch
import multi_chapter as m
import multi_handoff as h
import next_book as n


class FirstJohn(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.pair, cls.ev, cls.flags = m.generate("1juan")
        cls.data = m.validate("1juan",cls.pair)
        cls.d = json.loads(cls.pair[m.paths("1juan")[0]])

    def test_full_inventory(self):
        self.assertEqual([len(c["verses"]) for c in self.d["scope"]["chapters"]],[10,29,24,21,21])
        self.assertEqual(len(self.ev[0]),2084)
        self.assertEqual(len(self.d["terminals"]),2137)
        self.assertEqual(len(self.d["structuralEvidence"]),1546)
        self.assertCountEqual(self.d["treeOrder"],self.d["canonicalOrder"])
        self.assertNotEqual(self.d["treeOrder"],self.d["canonicalOrder"])
        self.assertEqual(self.ev[1]["statistics"]["published"],dict(full=1986,partial=7,absent=91))
        self.assertEqual(self.ev[1]["statistics"]["distinctSupplementalTerminals"],26)
        self.assertEqual(len(self.data["cases"]),104)
        self.assertEqual(len(self.data["sourceLimits"]),6)
        self.assertEqual(n.blocked_cases(self.data),["morph/5:20!14/mood"])
        self.assertIn("1juan",h.BOOKS)

    def test_edition_boundaries(self):
        cases={c["id"]:c for c in self.data["cases"]}
        self.assertEqual({c["target"][0] for c in cases.values() if c["scope"]=="boundary"},
                         {f"2:14!{i}" for i in range(1,8)})
        self.assertEqual(cases["unit/46:0"]["target"],cases["unit/46:17"]["target"])
        for v,count in [("5:7",16),("5:8",8)]:
            gaps=[c for c in cases.values() if c["ref"]=="1 Juan "+v]
            self.assertEqual(len(gaps),count)
            self.assertTrue(all(c["target"] is None for c in gaps))
        self.assertFalse(any(s["supplement"] and (s["supplement"]["verifiedTRLink"] or
            s["supplement"]["grammarTransfer"]) for s in self.ev[1]["units"]))

    def test_reject_cross_chapter_and_changed_offsets(self):
        inputs,f,_,_=m.source("1juan")
        for field in ("charStart","sourceTokenIds","canonicalSourceTokenIds"):
            al=json.loads(f[inputs[1]])
            u=al["links"][10]["units"][0]
            if field=="charStart":
                u[field]+=1
            else:
                u[field]=["n62001001001"]
            with self.assertRaises(ValueError):
                m.inventory("1juan",f[inputs[0]],al)

    def test_stop_before_request_or_branch(self):
        with tempfile.TemporaryDirectory() as tmp, patch.object(n,"ROOT",Path(tmp)), \
             patch.object(n,"refresh",return_value=m.BASE),patch.object(n.gpt,"submit",side_effect=AssertionError), \
             patch.object(n,"prepare",side_effect=AssertionError),patch.object(n.gpt,"evaluate",wraps=n.gpt.evaluate) as evaluate:
            ledger=n.run("1juan",live=True,return_ledger=True)
            self.assertFalse(evaluate.call_args.kwargs["live"])
            self.assertFalse(ledger["verification"]["finished"])
            self.assertEqual(ledger["verification"]["gpt"]["cases"],98)
