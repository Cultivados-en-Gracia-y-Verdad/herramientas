# MACULA Advisory Desk

**LPF is the standard. Align MACULA to LPF.** The published LPF text determines the passage, verse boundaries, Spanish wording, unit boundaries and reading order. Its published alignment determines the underlying TR1894 token identities for Filemón. MACULA supplies structural evidence only where a verified connection supports it.

**Start here every session. Work on Filemón only.** The deliverable is a validated structural advisory and manifest for one book in `cgv-data`. The audit runs offline. Optional OpenAI gap review requires an explicit paid request. No server, Reader changes or course work.

## Alignment direction and acceptance rule

1. Start with every published LPF verse and every Spanish unit in passage order. Verify the text, offsets, unit ID and canonical source IDs before looking up MACULA evidence.
2. For each LPF unit, use its published native token links to locate MACULA terminals and their containing groups. Keep every LPF unit in the result, including units with no matching terminal.
3. Attach only the supported evidence. When the editions differ, record the limitation against the LPF unit. Never move, rewrite, split, merge or drop an LPF unit to fit the Greek tree. Never transfer a grammatical role across an unsupported link.
4. Keep MACULA-only terminals in the native inventory. They do not create words, units, verse boundaries or grammatical claims in LPF.

**Acceptance example.** Filemón 1:25 ends with “Amén” in LPF. It stays in its published position with its original identity and an explicit absence of MACULA evidence. No Greek link is invented, and no LPF correction is implied.

**Report LPF coverage first.** The denominator is all published LPF units in scope. Native completeness is a separate source-fidelity check. A perfect native match cannot establish full LPF coverage.

## Filemón local export

[Filemon-Resolution.md](exports/12d2f306a9918a138af5a3b242a64577be1863ed/Filemon-Resolution.md) summarizes the generated local advisory. All 328 units stay in LPF order. Ten units have machine-generated lexical comparisons involving nine native terminals. Nine gaps are explained without an extra link. Zero new canonical links are verified.

Double-click [Review-Filemon.command](Review-Filemon.command) to build and check the local pair before any paid request. Press Return to keep the offline result. Type YES only to authorize the displayed request. If needed enter an OpenAI API key in the hidden terminal prompt. Never put a key in chat or the project. The Markdown summary opens locally or prints in Terminal.

- [resolve_filemon.py](resolve_filemon.py) exports only the two JSON files under `exports/<revision>/<advisory SHA-256>/advisories/macula/`. A second build must match byte for byte. No publication is performed.
- The publisher pair preserves v2 native structure, reader counts and unreviewed status. The optional `lpfEvidence` object uses its own schema `lpf-macula-evidence` version 1. It records LPF references, offsets, unit IDs, published coverage and evidence per gap. Original group and word attributes remain traceable. No supplement may supply a confirmed TR link, grammatical role or approval. Compatibility of this extension with publication tooling is unverified.
- [filemon_evidence.py](filemon_evidence.py) contains explicit Filemón comparisons written for this snapshot. Unique source contexts, original glosses, lemmas, shared references and unlinked terminal identities are checked. The comparison choices themselves remain unreviewed. The original OpenAI response corroborated only “me” in 1:17. The other nine comparisons come from local rules.
- [retry_filemon.py](retry_filemon.py) offers one optional follow-up for four rejected lexical findings. It sends only the selected gap details, Greek contexts and rejection reasons. The combined local estimate must remain below or equal to USD 0.03 at the configured rates. This estimate is not an account spending limit. A timeout never triggers an automatic payment. Saved responses under `.openai-review` are reused and may sync through Nextcloud. The follow-up has been tested offline only.
- Run `python3 -B resolve_filemon.py` for a free local rebuild. Run `python3 -B -m unittest -b test_audit_filemon test_review_filemon test_resolve_filemon` for the 24 audit and resolution tests.

## Filemón published

[Pull request 24](https://github.com/Cultivados-en-Gracia-y-Verdad/cgv-data/pull/24) merged at `37e6054430a0167508abc5d0cf2b514f654b777b`. Both files were verified byte for byte on main. See [Filemon-Publication.md](exports/12d2f306a9918a138af5a3b242a64577be1863ed/Filemon-Publication.md) and [filemon-publication.json](filemon-publication.json). Machine evidence remains unreviewed. All input pins below refer to the original build snapshot.

[The publisher](publish_filemon.py) uses a separate clean sparse clone under `.publisher/cgv-data` fetched from the official GitHub origin. Its temporary worktree is removed after the commit. The existing sibling checkout and its two modified Finder files are untouched. The publisher refuses dirty publication inputs, stale pins, branch collisions, mismatched regeneration or changes outside the pair. Rerunning it refuses the existing branch. The receipt above records the verified release.

### Additive schema migration for Filemón

The native advisory stays at schema 2 and the manifest stays at schema 1. This release adds the optional `lpfEvidence` schema 1, version 1.0.0, under both roots. The manifest repeats the extension identity, status and counts alongside native dataset, version and scope. All original mapping, spine, scope, syntax and approval values are unchanged. The new destination commit and generator identify this build. Removing the optional extension from consideration gives the original native mapping semantics.

Each unit is addressed by reference, unit ID and offsets into the bound published LPF alignment. A null supplement leaves existing coverage untouched. A difference records a reason without adding a terminal. A machine correspondence cites its native terminal, ID, source verse, spelling, lemma, gloss, native group path and method. Form, boundary, shared expression, lexical and lemma comparisons retain distinct limitations. Missing TR token evidence limits the claims a consumer can make. No human approval or separate TR bridge is required to distribute these lexical observations. Consumers that require exact object keys must explicitly support this schema addition. Reader behavior was not tested.

The release passed 27 tests with `python3 -B -m unittest -b test_audit_filemon test_review_filemon test_resolve_filemon test_publish_filemon`. Checks include unchanged protected Git blobs and modes, the two-file allowlist, duplicate branch refusal, input freshness, checksum integrity and byte-for-byte regeneration.

## Current checkpoint

A read-only comparison of the published Filemón pair at `cgv-data` revision `12d2f306a9918a138af5a3b242a64577be1863ed` with the pinned Greek XML found the following.

| Published LPF/TR connections | Observed |
|---|---:|
| Native tokens with / without an LPF link | 322 / 12 |
| TR tokens without a native link, as declared by the bridge | 18 of 340 |
| LPF units with full / partial / absent token coverage under this v1 bridge | 309 / 3 / 16 |
| LPF surfaces verified against exact Spanish offsets | 328 of 328 |
| Groups with every terminal linked / groups with gaps | 199 / 47 |

| Native SBLGNT evidence | Observed |
|---|---:|
| Verses present | 25 of 25 |
| Native terminals mapped by identity, coordinates and normalized spelling | 334 of 334 |
| Unresolved / ambiguous / missing / excluded / structurally unavailable | 0 / 0 / 0 / 0 / 0 |
| Structural groups with verified children, descendants, order flags and lowercase labels | 246 of 246 |
| Words reviewed / groups reviewed / approval | 0 / 0 / null |

These counts describe one pinned snapshot. Never make the counts a target by adding inferred links. A group with every terminal linked can still overlap shared or partial Spanish units.

**Audit completed for the pinned snapshot.** [Filemon-Audit.md](Filemon-Audit.md) lists all 328 LPF units in Spanish order, the 19 partial or absent connections, the native token index and the 246 groups. [audit_filemon.py](audit_filemon.py) reads pinned Git objects and checks local Greek input bytes. It writes Markdown to standard output only. [test_audit_filemon.py](test_audit_filemon.py) passed all 10 tests, including malformed inputs and exact report reproduction. This baseline audit predates the local export above.

Reproduce from this directory with Python 3.9 or later and Git. The pinned objects must be available in `macula-greek` and `../../cgv-data`.

```sh
python3 -B -m unittest test_audit_filemon
python3 -B audit_filemon.py | cmp - Filemon-Audit.md
```

**Open evidence issues**

1. The 334 published codes match MorphGNT and agree with structured XML fields. A provisional Robinson-style reading of the original XML tags flags 14 class differences, three case differences at 1:12!7–9 and one tense difference at 1:15!11. Verify the source conventions before interpreting them. Preserve both codes.
2. The published group keys follow XML preorder. The report retains 15 uppercase `Rule` and `nodeId` pairs and the other source attributes omitted by the pair. Verify a versioned representation before changing the publication format.

**Optional future study of the TR basis for the 19 affected units.** Locate the exact bridge bytes and authoritative TR token inventory bound to this alignment in permitted published inputs. Confirm the declared bridge SHA-256 and token identities before assessing individual gaps. If unavailable, record that limit. Never reconstruct missing edges by matching numeric IDs or counting whitespace. Keep all 328 LPF units and every gap visible.

Do not regenerate or republish an identical pair. Do not introduce a silent schema change to resolve a discrepancy. Report what passed, what remains unavailable, and the smallest change needed.

## 1. Identify the source and scope

| Item | Filemón pilot |
|---|---|
| Book / XML code / testament | `filemon` / `PHM` / `NT` |
| Native edition and dataset | SBLGNT · `macula-greek/SBLGNT/lowfat` |
| Native source | `Clear-Bible/macula-greek` at `8423afe47b9e8f24b7772e808af45c7159a6fe7e` |
| Local source root | `macula-greek/` |
| LPF source basis | Scrivener TR1894, SCV-authoritative token order according to the published bridge |
| Published repository | `Cultivados-en-Gracia-y-Verdad/cgv-data` |
| Input snapshot for the audit | `12d2f306a9918a138af5a3b242a64577be1863ed` |
| Existing advisory’s destination base | `4c43f8963f02b90624a576b4ca12e3eaf2fedee4` |
| Scope | Protestant numbering, all of Filemón 1:1–25 |

The existing advisory records its original destination base. The audit snapshot is the revision where the pair was inspected. Verify the bound inputs at both revisions. Use the actual validated base for any new export.

```json
{
  "chapter": 1,
  "verses": [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25],
  "wholeBook": true
}
```

Declare every included chapter and verse explicitly. Never represent a partial book as whole. Validate a compatible scope representation separately before adding multi-chapter books.

### Pinned files

Paths are relative to the indicated repository. Compute SHA-256 over the original bytes, including line endings.

| Repository | Path | SHA-256 |
|---|---|---|
| macula-greek | `SBLGNT/lowfat/18-philemon.xml` | `3782b340f3946192829fe07c229c2201390790bef2536d0223180f28bfaa756d` |
| macula-greek | `LICENSE.md` | `41b49a2387b628a7bc772ddfae3a8af9dd8f4d4470b27b6132f6da6c73e4a557` |
| cgv-data | `interlinears/NT/filemon.tokens.jsonl` | `4e56850325ed7f630709dc75bc1f97bdf41bdc7e4c60bdb5eb46efb8ffe2bab5` |
| cgv-data | `bibles/LBF/alignments/filemon.alignment.json` | `128d11706ed044f1854fe3fae6dd845938a39ed1d7bfcd64c25a86111b9e717e` |
| cgv-data | `bibles/LBF/filemon.lbf.md` | `348fc1b8c49a00f592efceb7b4295258edc4c33ca7fa32ca2ac372bda7fa2d83` |

Record the upstream XML blob `03cecb96c1a1450ce1dd65d18167c51180803473` and license blob `3becb16406493d31853996281fe1ba3b7fdfaa55` alongside their digests. Verify them against the pinned Git tree.

**Attribution** — MACULA Greek Linguistic Datasets, available at https://github.com/Clear-Bible/macula-greek/ © 2022–2024 Biblica, Inc. [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Describe the adaptation and follow the [component notices](macula-greek/LICENSE.md).

The OT source is separately pinned to `Clear-Bible/macula-hebrew` at `47db250bd55d0d8577f2a94fba114ef16c35b23c`. Follow [MACULA_PROVENANCE.md](MACULA_PROVENANCE.md) for the Hebrew manifest, attribution and permitted fields. Never apply the NT token model to Hebrew by default.

No automatic source upgrades. A migration must document the old and new revisions, files, blob IDs, checksums, licenses, coverage differences and validation results.

## 2. Preserve every native token

Read the referenced NT token file without modifying it. Preserve the XML token identity and native morphology, even when the publication retrieves fields by reference.

| Field | Required handling |
|---|---|
| XML `xml:id` and `ref` | Retain the stable upstream ID and reference. Verify their agreement with the native terminal key. |
| `book`, `ch`, `vs`, `tok` or `w` | Preserve book, chapter, verse and position. Reject conflicting positions. |
| `surface` | Preserve actual spelling, punctuation and marks. Normalize only for documented comparisons. |
| `lemma` | Retain when supplied. Leave absent information unavailable. |
| `morph` | Preserve native code and its encoding. Verify part of speech, person, number, gender, case, tense/aspect, voice and mood where supplied. Preserve Hebrew-specific categories when applicable. |
| `readerTokenIds` | Use only verified IDs from the native published token spine. |

Keep a traceable relationship between the XML word, native terminal key, and published token row. For Filemón 1:1 word 1 the key is `1:1!1` and the XML and native Reader ID is `n57001001001`. Never assume that an identically formatted TR ID names the same word.

## 3. Preserve the complete syntax forest

- Record every source group once in `structuralEvidence`. Its JSON object key is its group ID. Retain source identifiers where present. For anonymous nodes, document the deterministic key assignment and retain a source locator. Never invent upstream labels or relationships.
- `children` contains direct group and terminal references in source order. `terminals` contains exactly the recursively expanded descendants in traversal order.
- `labels` preserves actual upstream `class`, `rule`, `role` and `type` wherever supplied. Check terminal-level labels as well as group labels. Report unmapped native attributes explicitly.
- `canonicalOrder` is the native **SBLGNT reading order** from the destination spine. `treeOrder` is XML syntax traversal order. Both sequences describe the source. Neither governs LPF presentation, alignment or numbering. Preserve LPF order independently through the published references and Spanish offsets.
- Compute `orderDiffers` for the whole book and each group by comparing traversal with the same members in native reading order. Retain both orders and warn about differences.

## 4. Align MACULA evidence to each published LPF unit

The native terminal shape for the first word is shown below. Retain any additional mapping evidence required by the published schema.

```json
{
  "terminals": {
    "1:1!1": {
      "state": "mapped",
      "targets": ["1:1!1"],
      "readerTokenIds": ["n57001001001"],
      "issue": ""
    }
  }
}
```

This establishes a native MACULA-to-SBLGNT connection only. For each published LPF unit, look up its `links[].units[].sourceTokenIds` in the native terminal index keyed by `readerTokenIds`. An empty list yields an LPF unit with no native evidence. It must remain in the report.

| Published field | Meaning and validation |
|---|---|
| `links[].reference` | Exact published verse reference. Preserve numbering and explicit boundary differences. |
| `links[].units[].unitId` | Stable Spanish unit identity. Verify uniqueness. |
| `sourceTokenIds` | Native SBLGNT Reader IDs. Preserve empty lists, shared tokens and multi-token units. |
| `canonicalSourceTokenIds` | TR IDs. Keep separate from native IDs. Never use them as fallback native links. |
| `surface`, `charStart`, `charEnd` | Verify the exact Spanish substring at the published offsets, including the effect of Markdown markers. |
| `readerTokenBridge` | Preserve schema, policy, field names, revision, checksum, coverage and any reviewed mapping evidence. |

Keep the original alignment intact and read-only. Preserve textual differences, missing connections and reviewed decisions. Carry partial and shared coverage into group lookups. Do not infer a group relationship for a Spanish word with no supporting link. Do not convert a collection of source and target IDs into all possible token pairs.

**TR identity is a separate question.** The published Filemón alignment names 340 distinct canonical IDs. Splitting `bibles/TR1894/tr1894.txt` on whitespace yields 335 words, with counts differing in 1:1, 1:6, 1:11, 1:12, 1:18, 1:21 and 1:23. This limits independent reconstruction of TR word identities. It does not block validating native syntax. Any future proposal to extend the bridge requires separately verified TR token evidence and must stay outside confirmed published links.

## 5. Produce exactly two publication files

- `advisories/macula/{book}.macula-advisory.json`
- `advisories/macula/{book}.macula-advisory.manifest.json`

For this pilot substitute `filemon` for `{book}`. Keep technical input paths using `LBF` as published.

### Native NT advisory

| Key | Value or required fields |
|---|---|
| `schema`, `schemaVersion` | `macula-advisory`, integer `2` |
| `book`, `testament` | `filemon`, `NT` |
| `dataset`, `version` | `macula-greek/SBLGNT/lowfat`, exact upstream commit |
| `advisoryOnly`, `approval` | `true`, `null` |
| `upstream` | `repository`, `commit`, `license`, `attribution`, `files`. Each file path has `blob` and `sha256`. |
| `destination` | `repository`, `commit`, `path`, `sha256` for the native token file |
| `generator` | `version`, `sha256`, `lockSha256` |
| `scope` | Complete chapter and verse inventory and `wholeBook` |
| Native structure | `canonicalOrder`, `treeOrder`, `orderDiffers`, `terminals`, `structuralEvidence` |
| `reader` | `path`, `sha256`, `joinField`, `bridgeSchema`, `bridgeSha256`, `readerTokenOrder`, `linkedReaderTokens`, `unlinkedReaderTokenIds`, `unmappedCanonicalTokens`, `units`, `unitsWithoutReaderTokens` |
| `statistics` | Recomputed native, mapping, group and review counts |
| Review evidence | Preserve applicable `decisions` and `mappingRule` without implying human approval. |

The literal `reader.joinField` is `links[].units[].sourceTokenIds`. Keep `reader.path` bound to the published LPF alignment and `destination.path` bound to the native spine. A hash comparison against a declared bridge digest alone does not independently verify unavailable bridge bytes.

### Manifest

Use `schema: "macula-advisory-manifest"` and integer `schemaVersion: 1`. Require `book`, `path`, `sha256`, `upstream`, `destination`, `generator` and `statistics`. The path names the exact advisory. Hash its final bytes, including spaces, line endings and trailing newline. Compare all repeated metadata for exact equality. Never reserialize the file before checking its digest.

## 6. Report coverage honestly

Lead with LPF units and their full, partial or absent connections. Report native terminal counts separately. Each terminal receives exactly one state — mapped, explicitly excluded with a reason, unresolved, or structurally unavailable. List affected IDs and reasons. Count ambiguous, missing and one-to-many cases separately without double-counting terminal states.

For Filemón’s pinned one-to-one bridge, distinguish partial from full units by validating both ID inventories. Reassess the policy for bridges allowing splits or merges. Report native IDs without LPF links, TR tokens without native links, LPF units without Reader tokens, group coverage and review status. Never count proposals as established links. Never claim whole-book completion with missing terminal accounting.

## 7. Validate, then prepare publication

- [ ] Compare the ordered LPF unit inventory before and after projection. Every reference, unit ID, surface, offset and published token list must be identical. Verify that unmatched LPF units remain present and unmatched MACULA words add no Spanish units.
- [ ] Verify both source pins, file identities, licenses, exact scope, native token spelling, morphology and stable IDs for the applicable book.
- [ ] Independently traverse every syntax root. Reject cycles, dangling references, duplicate children, multiple parents, unreachable groups and missing or repeated leaves.
- [ ] Reconstruct every descendant list, label set, order flag and both book-level sequences. Verify all referenced tokens and unit offsets.
- [ ] Recompute all coverage counts and compare the unlinked ID lists to the actual mappings. Confirm no unsupported relationships are exposed as evidence.
- [ ] Test malformed input, byte changes, repeated words, verse boundaries, shared units and absent links. Regenerate deterministically and compare both output files byte for byte.
- [ ] Verify the real `cgv-data` origin and fetch `origin/main`. Refuse dirty or stale inputs and existing branches. Never clean unrelated files to pass validation.
- [ ] Use a separate temporary Git worktree based on that fetched commit. Verify that the commit changes exactly the two expected files and all protected bytes stay unchanged.
- [ ] Stop with the branch, commit, push command and comparison URL. Never push or open a pull request automatically. Mark published only when both exact files are verified on `cgv-data/main`.

## Boundaries for every session

- Leave `CODEX FAILURE`, the existing app and its generated work alone. Never open, import from or write to LaPalabraFiel. Do not work on the Reader application or courses. Reader token IDs here are data fields.
- Never edit Scripture, canonical alignment, token spines or translation and approval statuses. Never write directly into a checked-out `cgv-data` tree.
- Keep optional review in a project-local ledger. Only a named human can explicitly approve structural work. The native unreviewed publication described here always carries `approval: null`.
- Deliver grammatical evidence only. H1/H2 headings, authorial intention, lexical definitions, interpretation and completed manuals require separate downstream verification.
- At each handoff record the checked revision, test results, limitations and next task. Distinguish validation, export, local branch preparation and verified publication. Stay on Filemón until the pilot has been independently validated and accepted.
