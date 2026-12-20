import copy
import json
from pathlib import Path
import tempfile
import unittest
from unittest.mock import patch
import next_book as n
import john_books as j


class JohnBooks(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.data = {book:j.generate(book) for book in j.BOOKS}

    def test_packages(self):
        for book, units, native, groups, links in (("3juan",204,219,148,16),("2juan",239,245,178,4)):
            pair, evidence, flags = self.data[book]
            packet = j.validate(book,pair)
            d = json.loads(pair[j.paths(book)[0]])
            self.assertEqual(len(d["terminals"]),native)
            self.assertEqual(len(d["structuralEvidence"]),groups)
            self.assertEqual(len(evidence[0]),units)
            self.assertEqual(len(packet["cases"])-len(flags),len(j.RULES[book]))
            self.assertEqual(d['lpfEvidence']['statistics']['supplementalUnits'],links)
            self.assertIsNone(d["approval"])
            self.assertFalse(n.check_inputs(book,j.BASE,pair))

    def test_boundaries(self):
        cases = j.validate("3juan",self.data["3juan"][0])["cases"]
        closing = [c for c in cases if c["scope"]=="boundary"]
        self.assertEqual(len(closing),11)
        self.assertTrue(all(c["ref"]=="3 Juan 1:14" and c["sourceVerse"]=="1:15" for c in closing))
        self.assertEqual([c["target"][0] for c in closing if c["spanish"]=="amigos"],["1:15!6","1:15!9"])

    def test_reject_wrong_span_or_split(self):
        inputs,files,_,_ = j.source("3juan")
        for change in ("span","split"):
            al = json.loads(files[inputs[1]])
            u=al["links"][0]["units"][0]
            if change=="split":
                u[j.a.NATIVE].append("n64001001002")
            else:
                u["charStart"]+=1
            with self.assertRaises(ValueError):
                j.inventory("3juan",files[inputs[0]],al)

    def test_reject_mutations(self):
        pair = self.data["3juan"][0]
        adv,man = j.paths("3juan")
        with self.assertRaises(ValueError):
            j.validate("3juan",{adv:pair[adv]+b" ",man:pair[man]})
        with self.assertRaises(ValueError):
            j.validate("3juan",dict(pair,other=b"extra"))

    def test_existing_advisory(self):
        adv,_ = j.paths("2juan")
        old,new = json.loads(j.blob(adv)),json.loads(self.data["2juan"][0][adv])
        for k in ("terminals","reader","structuralEvidence","treeOrder","canonicalOrder","statistics"):
            self.assertEqual(old[k],new[k])

    def test_publisher_in_disposable_repo(self):
        # Use a local fixture remote. Never send requests or touch any publisher branch.
        with tempfile.TemporaryDirectory() as tmp:
            repo = Path(tmp)/"remote"
            repo.mkdir()
            git = j.git
            git(repo,"init","-q","-b","main")
            git(repo,"config","user.email","fixture@example.invalid")
            git(repo,"config","user.name","Test fixture")
            (repo/"protected").write_text("keep")
            git(repo,"add",".")
            git(repo,"commit","-qm","fixture")
            work=Path(tmp)/"test"
            git(repo,"clone","--quiet",str(repo),str(work))
            base=git(work,"rev-parse","HEAD")
            git(work,"config","user.email","fixture@example.invalid")
            git(work,"config","user.name","Test fixture")
            pair = self.data["3juan"][0]
            with patch.object(n,"validate",return_value=j.validate("3juan",pair)),patch.object(n.gpt,"gate"):
                result=n.prepare("3juan",pair,base,repo=work)
                n.check_delta(work,base,result["commit"],"3juan",pair)
                self.assertEqual(git(work,"rev-parse","HEAD"),base)
                self.assertFalse(git(repo,"branch","--list",result["branch"]))
                with self.assertRaisesRegex(ValueError,"exists"):
                    n.prepare("3juan",pair,base,repo=work)

    def test_missing_gpt_blocks_branch(self):
        with tempfile.TemporaryDirectory() as tmp:
            packet=j.validate("3juan",self.data["3juan"][0])
            with self.assertRaisesRegex(ValueError,"incomplete"):
                n.gpt.gate(packet,cache=Path(tmp))
