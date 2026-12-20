import json
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch
import xml.etree.ElementTree as ET

import book_verification as b
import verify_filemon as v


def response(cases, verdict="supported"):
    rows = [dict(id=c["id"], native=c["native"], comparison=c["comparison"],
                 verdict=verdict, reason="Fixture matching the exact evidence.") for c in cases]
    return dict(model=b.MODEL, status="completed", output=[dict(type="message",
        content=[dict(type="output_text", text=json.dumps(dict(results=rows)))])])


class BookVerification(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.cache = Path(tmp.name)
        self.data = dict(book="demo", testament="OT", dataset="fixture", units=32, advisory="a"*64,
                         manifest="b"*64, cases=[dict(id=f"unit/{i}", native="מקור", comparison="test",
                         spanish="palabra") for i in range(32)])

    def test_filemon(self):
        revision = json.loads(v.LEDGER.read_text())["mainCommit"]
        pair = {k:v.read(revision, k) for k in (v.a.ADV, v.a.MAN)}
        data = v.verification_input(pair, revision)
        self.assertEqual(len(data["cases"]), 23)
        self.assertEqual(sum(c["scope"] == "morphology" for c in data["cases"]), 4)
        self.assertIn("unit/24:13", [c["id"] for c in data["cases"]])
        self.assertLessEqual(sum(c for _, _, c in b.batches(data)), b.LIMIT)

    def test_second_book_multichapter(self):
        ext, rows, comparison, index, words = {"units":[]}, [], {}, {}, {}
        for ch in (1, 2):
            vref = f"{ch}:1"
            u = dict(unitId=f"u{ch}", surface="palabra", sourceTokenIds=[])
            rows.append(("Demo " + vref, u, "absent"))
            comparison[vref] = "test"
            index[str(ch)] = vref + "!1"
            words[index[str(ch)]] = ET.fromstring("<w>מקור</w>")
            s = dict(grammarTransfer=False, verifiedTRLink=False, sourceVerse=vref, nativeContext="מקור",
                     comparisonExcerpt="test", correspondence=None, kind="difference")
            ext["units"].append(dict(reference="Demo " + vref, unitId=u["unitId"],
                                     publishedCoverage="absent", supplement=s))
        raw = b.encode(dict(book="demo", testament="OT", dataset="fixture", approval=None,
                            advisoryOnly=True, scope={"wholeBook":True}, lpfEvidence=ext))
        manifest = b.encode(dict(book="demo", sha256=b.digest(raw)))
        packet = b.packet(raw, manifest, (rows,ext,comparison,index,words,{},{}), [])
        self.assertEqual([c["ref"] for c in packet["cases"]], ["Demo 1:1","Demo 2:1"])

    def test_no_live_without_confirmation(self):
        with patch.object(b, "submit") as submit, patch("builtins.input", return_value=""):
            self.assertEqual(b.evaluate(self.data, True, self.cache)["status"], "pending")
            with self.assertRaises(ValueError):
                b.gate(self.data, self.cache)
            with patch.object(b, "LIMIT", 1), self.assertRaises(ValueError):
                b.evaluate(self.data, True, self.cache)
            submit.assert_not_called()

    @patch.dict("os.environ", OPENAI_API_KEY="fake-key")
    @patch("builtins.input", return_value="YES")
    def test_reuse_and_invalidation(self, confirm):
        def mock_submit(key, body):
            return b.encode(response(json.loads(json.loads(body)["input"])["cases"]))
        with patch.object(b, "submit", side_effect=mock_submit) as submit:
            result = b.evaluate(self.data, True, self.cache)
            self.assertEqual(result["status"], "passed")
            self.assertFalse(b.verification_state(result, "rev")["finished"])
            self.assertTrue(b.verification_state(result, "rev", True)["finished"])
            self.assertEqual(b.gate(self.data, self.cache)["status"], "passed")
            self.assertEqual(submit.call_count, 2)
            confirm.assert_called_once()
            for field in ("manifest", "book", "advisory"):
                with self.assertRaises(ValueError):
                    b.gate(dict(self.data, **{field:"c"*64}), self.cache)

    @patch.dict("os.environ", OPENAI_API_KEY="fake-key")
    @patch("builtins.input", return_value="YES")
    def test_disagreement_blocks_completion(self, confirm):
        def dispute(key, body):
            return b.encode(response(json.loads(json.loads(body)["input"])["cases"], "disputed"))
        with patch.object(b, "submit", side_effect=dispute):
            result = b.evaluate(self.data, True, self.cache)
            self.assertFalse(b.verification_state(result, "rev", True)["finished"])
            with self.assertRaises(ValueError):
                b.gate(self.data, self.cache)

    def test_reject_incomplete_and_bad_quotes(self):
        cases = self.data["cases"]
        for malformed in (cases[:-1], [cases[0]]*len(cases)):
            with self.assertRaises(ValueError):
                b.parse(cases, response(malformed))
        result = b.parse(cases, response([dict(c, native="invented") for c in cases]))
        self.assertEqual(set(row["verdict"] for row in result.values()), {"insufficient"})

    @patch.dict("os.environ", OPENAI_API_KEY="fake-key")
    @patch("builtins.input", return_value="YES")
    def test_timeout_blocks_recharge(self, confirm):
        with patch.object(b, "submit", side_effect=TimeoutError) as submit:
            with self.assertRaises(TimeoutError):
                b.evaluate(self.data, True, self.cache)
            with self.assertRaises(ValueError):
                b.evaluate(self.data, True, self.cache)
            submit.assert_called_once()

    @patch.dict("os.environ", OPENAI_API_KEY="fake-key")
    @patch("builtins.input", return_value="YES")
    def test_dns_failure_does_not_lock_unsent_batch(self, confirm):
        with patch.object(b, "submit", side_effect=b.socket.gaierror(8, "unavailable")) as submit:
            with self.assertRaisesRegex(ValueError, "not sent"):
                b.evaluate(self.data, True, self.cache)
            self.assertEqual(b.evaluate(self.data, False, self.cache)["status"], "pending")
            submit.assert_called_once()

    def test_precise_questions_and_historical_receipts(self):
        for case in self.data["cases"]:
            case["scope"] = "difference"
        for cases, body, _ in b.batches(self.data, legacy=True):
            directory = self.cache / "demo" / self.data["advisory"] / b.digest(body)
            directory.mkdir(parents=True)
            (directory / "response.json").write_bytes(b.encode(response(cases)))
        with patch.object(b, "submit") as submit, patch("builtins.input", return_value=""):
            result = b.evaluate(self.data, live=True, cache=self.cache)
            self.assertEqual(result["status"], "historical")
            self.assertFalse(b.verification_state(result, "rev", True)["finished"])
            with self.assertRaises(ValueError):
                b.gate(self.data, self.cache)
            submit.assert_not_called()
        _, body, _ = next(b.batches(self.data))
        self.assertIn("withholding", json.loads(json.loads(body)["input"])["cases"][0]["question"])

    def test_supported_verdict_cannot_clear_source_conflict(self):
        self.data["cases"] = [dict(self.data["cases"][0], scope="morphology", id="morph/1:1!1/case")]
        for cases, body, _ in b.batches(self.data):
            directory = self.cache / "demo" / self.data["advisory"] / b.digest(body)
            directory.mkdir(parents=True)
            (directory / "response.json").write_bytes(b.encode(response(cases)))
        result = b.evaluate(self.data, cache=self.cache)
        self.assertEqual(result["open"], [])
        self.assertFalse(b.verification_state(result, "rev", True)["finished"])
        with self.assertRaises(ValueError):
            b.gate(self.data, self.cache)

    def test_source_limits_require_intact_evidence(self):
        revision = json.loads(v.LEDGER.read_text())["mainCommit"]
        pair = {k:v.read(revision, k) for k in (v.a.ADV, v.a.MAN)}
        _, flags, evidence = v.validate_pair(pair, revision)
        raw = json.loads(pair[v.a.ADV])
        manifest = json.loads(pair[v.a.MAN])
        ext = evidence[1]

        def packet(checks):
            raw["lpfEvidence"] = ext
            manifest["sha256"] = b.digest(b.encode(raw))
            return b.packet(b.encode(raw), b.encode(manifest), evidence, checks)

        data = packet(flags)
        self.assertEqual(len(data["sourceLimits"]), 4)
        result = b.evaluate(data, cache=self.cache)
        self.assertEqual(result["cases"], 19)
        self.assertFalse(b.verification_state(result, revision, True)["finished"])
        self.assertNotIn("morph/1:17!3/case", packet([("1:17!3","","case conflict")])["sourceLimits"])
        ext["sourceWordAttributes"]["1:12!7"]["morph"] = "changed"
        with self.assertRaisesRegex(ValueError, "faithfully preserved"):
            packet(flags)

    def test_source_limits_do_not_override_lexical_dispute(self):
        revision = json.loads(v.LEDGER.read_text())["mainCommit"]
        pair = {k:v.read(revision, k) for k in (v.a.ADV, v.a.MAN)}
        data = v.verification_input(pair, revision)
        for disputed in (True, False):
            for cases, body, _ in b.batches(data):
                directory = self.cache / data["book"] / data["advisory"] / b.digest(body)
                directory.mkdir(parents=True, exist_ok=True)
                result = response(cases)
                message = result["output"][0]["content"][0]
                parsed = json.loads(message["text"])
                for row in parsed["results"]:
                    if row["id"].startswith("morph/") or (disputed and row["id"] == "unit/20:11"):
                        row["verdict"] = "disputed"
                message["text"] = json.dumps(parsed)
                (directory / "response.json").write_bytes(b.encode(result))
            state = b.verification_state(b.evaluate(data, cache=self.cache), revision, True)
            self.assertEqual(state["finished"], not disputed)
            self.assertEqual(state["blockingCases"], ["unit/20:11"] if disputed else [])
            self.assertEqual(len(state["unavailableFeatures"]), 4)

    def test_exact_batch_boundary_reuses_paid_lexical_checks(self):
        cases = self.data["cases"][:b.BATCH]
        flag = dict(id="morph/1:9!8/gender", scope="morphology", native="P-GPF", comparison="RP----GPM-")
        self.data.update(cases=cases+[flag], sourceLimits={flag["id"]:dict(
            terminal="1:9!8", unavailable="gender", discrepancy="gender difference")})
        _, body, _ = next(b.batches(self.data))
        directory = self.cache / "demo" / self.data["advisory"] / b.digest(body)
        directory.mkdir(parents=True)
        (directory / "response.json").write_bytes(b.encode(response(cases)))
        with patch("builtins.input") as prompt, patch.object(b, "submit") as submit:
            result = b.gate(self.data, self.cache, live=True)
            self.assertEqual(result["cases"], b.BATCH)
            self.assertEqual(len(result["sourceLimits"]), 1)
            prompt.assert_not_called()
            submit.assert_not_called()
