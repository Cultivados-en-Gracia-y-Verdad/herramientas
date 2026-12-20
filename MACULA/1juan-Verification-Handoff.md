# 1 Juan · Course Creator compatibility

The MACULA desk has a local five-chapter candidate at [1juan-Verification.md](1juan-Verification.md). The published base is `e556f6b955287b7b27d918ba4f0b3d981ecf5e32`. The advisory candidate SHA-256 is `d79400a703445e2ab2de81998964ea0669f5ab9116826d119ba6f9903dadcf61`. It has no finished review or published manifest.

## Required consumer change

Support `mood` (modo verbal) in verification exclusion validation, reports, and all downstream grammatical claim filters. At terminal `5:20!14` the word γινώσκωμεν has native raw code `V-PAI-1P` (indicative), native structured value `subjunctive` and published code `V-1PAS-P--` (subjunctive). Keep both readings visible. Exclude mood from claims about this terminal. No supplemental target uses it.

In isolated in-memory validator tests, the complete six-entry fixture failed. The other five entries passed individually. Use the full [exclusion table](1juan-Verification.md#publication-blocked) to test compatibility. The expected test inventory is 98 lexical decisions and six morphology exclusions, 104 total cases. Use synthetic status fields only in tests. Never publish a test receipt.

## Acceptance checks

- Confirm multi-chapter scope from `scope.chapters[]` and `lpfEvidence.lpfScope.chapters[]`. Each entry has an integer chapter and an ordered verses array. Expect 10, 29, 24, 21 and 21 verses.
- Retain LPF 2:13 while its final seven units reference native 2:14. Preserve the shared verb at 2:19 and gaps at 5:7–8.
- Test the full exclusions array, stale digests, altered codes, unknown features, duplicate terminal/feature pairs and supplemental-target conflicts. Confirm existing Filemón, 2 Juan, 3 Juan and Judas releases still validate.
- Report the consumer revision and test results. Leave LPF, alignment, Reader, approval and published files unchanged. No API calls are authorized by this handoff.

After consumer compatibility is confirmed, MACULA must enable the tested feature without changing historical generator hashes. The USD 0.1018 estimate falls within the authorized USD 0.15 limit for 1 Juan. All other books retain the USD 0.03 limit. Publication still requires two human merges and a final three-file check.
