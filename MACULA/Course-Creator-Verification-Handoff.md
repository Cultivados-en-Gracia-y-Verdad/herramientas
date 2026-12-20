# Return to MACULA aligner · 19 December 2026

## Finding

The local Filemón verification is documented in [Filemon-Verification.md](Filemon-Verification.md) and [filemon-publication.json](filemon-publication.json). The ledger records “verified-with-limits” for the LPF lexical advisory at cgv-data revision `37e6054430a0167508abc5d0cf2b514f654b777b`. The [published directory](https://github.com/Cultivados-en-Gracia-y-Verdad/cgv-data/tree/5538d381db133951a3012578a36d674f359444f3/advisories/macula) contains only the advisory and manifest pairs for Filemón, 2 Juan, 3 Juan and Judas. No separate verification result was present. The original machine-unreviewed metadata does not communicate the later review.

Course Creator therefore reports “Verificación no publicada”. This finding concerns distribution of verification evidence. It does not establish an alignment error. Preserve the existing LPF, alignment, advisory, manifest and their approval boundaries.

## Requested publisher action

Please define and own a durable per-book handoff for completed verification under the cgv-data publication contract. The following is the proposed consumer interface, pending publisher agreement. Coordinate changes with Course Creator if the publisher chooses another schema. Use the normal review and authorization process. This ticket grants no publishing or paid processing authority.

- Proposed path in cgv-data is `advisories/macula/{book}.macula-verification.manifest.json`. Course Creator reads only the selected immutable revision.
- Expected v1 fields are `schema` = `macula-verification-manifest`, `schemaVersion` = 1, `version` = `1.0.0`, `book` = selected book ID, `scope` = `LPF lexical advisory`, `approval` = null, `grammarTransfer` = false.
- Include the 40-character `checkedRevision` of the published pair, exact raw `advisorySha256` and `manifestSha256`, review `evidenceSha256` and request/evidence `binding` (lowercase SHA-256). Preserve publisher provenance, build identity and license under the data contract. Do not expose credentials, raw responses or private workflow state.
- Record integer `cases`, `lexicalCases` and `blockingCases`. Only a finished review with zero blockers can carry `finished` true and `status` of `verified` or `verified-with-limits`. The latter requires a nonempty `exclusions` array. Each entry retains `terminal`, `unavailable`, `sourceCode`, `publishedCode` and `structuredValue`. Never infer a status from a count, local export or prepared branch.
- Check every comparison against the published pair, its actual input bindings and the independent evidence. Preserve all excluded features. Request no new model calls solely because distribution metadata is missing.

## Filemón acceptance check

For the exact reviewed pair expect 19 lexical decisions, 23 total cases, zero blocking cases and four excluded features. These are case at 1:12!7, 1:12!8 and 1:12!9 and tense at 1:15!11. Never lift exclusions, grant human approval, transfer grammar or infer additional TR links. Verify every other book independently.

After authorized publication, return the cgv-data release commit, paths, checksums and verification scope. Course Creator can then select the release and test the badge, exclusions and report against it. Stale, incomplete or incompatible evidence must fail closed. See [consumer validation](../CGV-course-creator/verification.mjs).
