# MACULA Advisory Desk instructions

This repository produces structural advisory data only.

MACULA evidence must never alter, correct, rank, or approve Bible translation, alignment, Scripture order, token spines, or publication status.

Do not open, import from, synchronize with, or write to LaPalabraFiel.

Published `cgv-data` text, alignment, and token data are read-only validation inputs. Never import them as editable project data.

Canonical Scripture order comes from the destination token spine. MACULA tree-child order is structural evidence and must never replace canonical order.

Pin every upstream MACULA repository, commit, license, file, and checksum. Never silently update an upstream dataset.

All terminal mappings must be reproducible. Ambiguity produces an unresolved state requiring human review; it never permits guessing.

Human structural decisions live only in this repository’s advisory ledger. They are not translation decisions or alignment approvals.

Use a named-human confirmation control for advisory approval. Never infer approval.

Publish only through this project’s validated exporter and publisher. The only permitted destination paths are:

- `advisories/macula/<book>.macula-advisory.json`
- `advisories/macula/<book>.macula-advisory.manifest.json`

Use a temporary worktree based on `cgv-data/origin/main`. Never mutate the caller’s checkout directly. Never push or open a pull request automatically.

A publisher commit must change exactly the expected advisory pair and nothing else. Refuse stale inputs, missing provenance, incomplete terminal accounting, dirty protected inputs, existing branches, or checksum mismatches. Never bypass a refusal.

Use Protestant verse numbering.

Make the interface text large and readable, with a base size of at least 18px.

Before implementing generalized publication, complete and independently validate a one-book pilot.