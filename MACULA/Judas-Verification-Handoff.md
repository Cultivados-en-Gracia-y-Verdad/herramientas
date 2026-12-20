# Judas verification handoff for CGV-course-creator

MACULA generator 1.1.0 preserves all four exclusions using the existing verification manifest schema version 1 and record version 1.0.0. The Judas lexical candidate is local. No paid review or publication has taken place for the extension. The three previous releases replayed exactly at cgv-data revision `761780f7b93763888c771be15e2f15a7e9c56dd2`.

## Change required in Course Creator

Extend the accepted values of `exclusions[].unavailable` to include `voice` and `number` alongside case, gender and tense. Apply those exclusions wherever the application generates or checks grammatical claims. Preserve the published Spanish, native codes and structured readings. No grammar transfer or human approval is implied.

| Terminal | Unavailable | Source code | Published code | Structured value |
|---|---|---|---|---|
| 1:4!1 | voice | V-2API-3P | V-3AAI-P-- | active |
| 1:7!2 | gender | N-NSF | N-----NPN- | neuter |
| 1:7!2 | number | N-NSF | N-----NPN- | plural |
| 1:9!12 | gender | T-GSM | RA----GSN- | neuter |

The current validator rejected voice, number and the combined list in isolated in-memory tests against the local Judas candidate. Both gender entries passed separately. At 1:7!8 retain the MACULA and published lemmas independently. No supplemental comparison uses this terminal.

## Acceptance checks

- Accept the complete four-entry fixture and retain both distinct features for 1:7!2. Reject duplicate terminal/feature pairs, unknown features, altered codes, changed structured values, stale hashes and exclusions on supplemental targets.
- Ensure the report and claim filters suppress all four disputed features. Confirm compatibility with Filemón, 2 Juan and 3 Juan.
- Return the tested consumer revision to MACULA. After confirming compatibility, update the MACULA consumer capability list in `verification_features.py` and its regression tests. Run [Review-Judas.command](Review-Judas.command).

The [local report](judas-Verification.md) accounts for 24 lexical decisions awaiting independent review and four unavailable morphology features. Only a successful review and subsequent publication can establish verified-with-limits. Retain both reviewed merges and check all three files at one main revision.
