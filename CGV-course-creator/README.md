# CGV Course Creator

Local, read-only source inspection for the [adopted production standard](../CGV-curriculo/COURSE_CREATOR_STANDARD.md). The interface is Spanish. This first workspace has no AI client, payment credentials, publishing endpoint or course-writing operation.

## Start

On macOS open **Abrir CGV Course Creator.command**, or run `npm start` here and visit http://127.0.0.1:1440. Stop with Ctrl+C. The server listens only on IPv4 loopback. Use Node 22.12 or newer with Git and the existing cgv-reader dependencies installed. No installation is needed in this directory.

Default layout under the GitHub folder is `cgv-reader/` alongside `herramientas/{CGV-course-creator,CGV-curriculo}/`. Optional overrides are CGV_READER_PATH, CGV_METHOD_PATH and CGV_DATA_PATH. PORT changes the CLI server port only. The launcher uses 1440.

## Boundaries

The shared version-aware loader is accessed through the sibling Reader's Vite modules in memory. The Reader UI, Observer progress and course service are unnecessary. The Reader's pinned commit, generated catalog and selected clean cgv-data checkout must agree. Restart after updating the publication, loader or standard. No dataset or manual is maintained here. Only published LPF books are listed. A dot denotes advisory presence, never approval.

The inspection tab distinguishes missing sources, coverage, provenance and unreviewed evidence. The JSON download includes source diagnostics and identifiers without full verses or candidate excerpts. The LPF tab displays published verses and morphology by verse. The connections tab preserves published reasons in their original language. Matching counts do not verify translation or grammar. The application cannot grant Gate 0, attest linguistic approval or release a course. CGV Manager retains authority.

Run `npm test` to check revision safeguards and inspect all LPF books. Run `npm run inspect:sources` for a console summary. Both use the same local source adapter.

## Published MACULA verification

For each LPF book look for the optional verification manifest at `advisories/macula/{book}.macula-verification.manifest.json` in the same pinned cgv-data revision. The source adapter reads tracked metadata only. No local publisher ledgers, caches or review reports are consulted. Without a record the app says “Verificación no publicada”. A stale binding, incompatible advisory or malformed record cannot yield a verified badge.

The v1 manifest identifies the book, lexical scope, checked revision, advisory and manifest SHA-256, evidence and request binding, number of cases, blocking count, status and exclusions. Course Creator compares the exact pair and validates excluded morphology against native evidence. Excluded codes are visible in diagnostics, withheld in the verse view. Verification never changes the original advisory, creates token links, grants human approval or releases a course. The diagnostic report includes the separately scoped verification result. A new publication must be selected through the shared pin and catalog before restarting the app.

## Filemón grammatical observations

Open [Gramática](http://127.0.0.1:1440/#filemon/gramatica/1/17) to inspect the local pilot. It requires the verified lexical manifest, native SBLGNT tree and matching shared course inputs. The engine groups written verbs by their immediate native host and separately records elided and verbless constructions. Enclosing predicates, connective words and coordinated branches support provisional readings. A nested group need not be a separate independent clause. Subject pointers are candidates. Voice does not identify an agent or determine chronology.

Full usable lexical links supply Spanish anchors only. Incomplete links, excluded features and restricted groups retain their limits. The JSON download is a derived index of observations and IDs bound to the selected release. It omits verse text, word surfaces and the source tree. It cannot authorize grammatical transfer, advance a course stage or replace independent reading. The engine runs in memory on the first request for Gramática.

## Desarrollo · Filemón

[Desarrollo](http://127.0.0.1:1440/#filemon/desarrollo) is a book-specific editorial pilot for release 63f56eb7. The proposed Spanish summaries, groupings, candidate purposes and alternative boundaries were written for this letter. They are not inferred automatically from syntax. The local engine matches anchors against the live LPF, checks Greek recurrences, indexes the complete predicate inventory, tracks relations across verses and exposes connections across proposed divisions. The headings cover consecutive spans in source order. A changed revision or unmatched required anchor requires a new reading.

The development JSON includes the proposal, source identifiers, offsets, group references and limits. The verse text stays in the live view. No release state, external comparison, paid call or course file is created.

## Observaciones · Filemón

[Observaciones](http://127.0.0.1:1440/#filemon/observaciones) combines the published LPF chapter, the lexical report, Greek observations and proposed literary reading. All verses remain in source order. The selector and internal references move within the same view. Expandir todo reveals supporting detail. The proposed phrase divisions and indentation are editorial, bound to the pinned Filemón text. Each sequence must reconstruct its verse and match the LPF chapter. Morphology codes are shown as a separate inventory to avoid implying positional alignment. This view does not grant review, resolve limited links or export a manual.

### Reviewing lexical gaps

Conexiones filters published coverage and review categories independently. The categories are local review suggestions derived from the published gap type. They can overlap. In this release, Filemón 1:12 also flags the subject and imperative for TR1894 review. A review flag does not establish a textual variant or authorize a correction. Observaciones shows the same guidance. Neither view changes the published record.

### Mapa de relaciones

[Mapa](http://127.0.0.1:1440/#filemon/mapa/1/17/gramatica) is a read-only visualization of the pinned Filemón observations. Choose a phrase to filter by published full lexical anchors. Every directional label belongs to the expression at the start of the arrow. Dependencies, including comparative modifiers, point toward their host. Subjects (including proposed subjects) and other roles point toward the predicate. Referring expressions point toward a proposed referent. Coordination, agreement checks and repeated vocabulary use lines without arrows. The same direction applies in the evidence text, on narrow screens and across verse and heading boundaries. The literary view uses the existing editorial readings and three checked lemma recurrences. The structural tree shows the proposed hierarchy and alternatives. No drawing, approval or canonical editing is enabled.

### Verification compatibility

Manifest v1 accepts distinct terminal/feature pairs for case, gender, tense, voice and number. Withhold the combined code in claim contexts, retain original evidence for diagnostics, and omit each excluded structured feature before any grammatical comparison. Capability does not enable a new book or grant verification.

The Spanish overview uses the proposed LPF phrase breaks and indentation. Filemón 1:17 has a dedicated editorial diagram with both the condition and comparison pointing to the request. This illustration does not supply a missing lexical link. Select a phrase or open the evidence sections for the Greek observations.

### Optional H3 review

Desarrollo compares the eight original subsections within their three H1 movements. The Filemón-specific editorial rules check LPF cues alongside a cross-verse dependency or a repeated lemma and verbal forms. Missing support leaves the affected units separate. H2 carries the summary. An optional H3 names a subordinate development and retains its own evidence, uncertainties and links across headings. Desarrollo, Observaciones and Mapa use the same proposal. The development JSON now uses schema version 2. Each H2 has a subsections array, empty when no H3 is proposed. The previous and review fields record the original titles and reasons for each decision. No approval or export is implied.

## Discurso · exploratory reading

Open `#filemon/discurso` or `#<book>/discurso/<chapter>/<verse>`. The same read-only method runs on the ordered LPF verses of each catalog book. It does not load the editorial outline, manual, or Development notes. The existing grammar gate independently controls whether SBLGNT comparisons are available.

1. Read forward. Preserve the full verse and the preceding context across chapter boundaries. Record literal Spanish cues with offsets and link earlier occurrences without inspecting future wording.
2. Read back. Index later occurrences, compare both sides of turns, and inspect possible continuities and breaks. Only the comparison pass sees later context. Exact spelling and eligible Greek verb lemmas are separate search aids.
3. Compare local aims, requests, expectations, qualifications and conclusions. Ask how a repeated expression changes in its new context. Keep alternative divisions visible and the overall purpose unresolved until an independent reading evaluates the whole work.
4. Audit both sides against their references. Check the speaker, quotation boundaries, genre, other plausible attachments, missing signals and contrary evidence. Never upgrade a search hit to a grammatical finding, a heading or an approved manual.

This first pass uses Spanish patterns and adjacent occurrences. It can miss paraphrases, inflections, voice changes and distant relationships. It does not resolve speakers, assess every genre, rank competing book outlines or infer an author's unique intention. Verse punctuation belongs to the translation. Native evidence is limited by the published verification. No paid calls, saved stage artifacts or changes to the published sources.

## Propósito · independent literary reading

Open `#<book>/proposito`. The automatic part reads every LPF verse independently of the outline, Development, MACULA and Discourse. It identifies candidates for examination in Spanish, never an automatic thesis. When no separate reading is available it shows the text and search results only. The application has no paid writing service.

For each new book, an independent reader starts with the complete authorized text in sequence. Withhold previous notes, headings, automated suggestions and proposed conclusions during that reading. Track changes of speaker, audience and setting. Ask what each unit contributes, what question or expectation it raises and what later text actually clarifies. Compare opening, central movements and ending. Consider alternative units and purposes against the same evidence, including exceptions and material that does not fit. Adapt the questions to the genre. A narrative may leave a question unanswered, a poem may hold contrasting voices together, and a letter may pursue several ends. Neither frequency nor an imperative establishes the purpose of a book.

Keep direct requests distinct from stated aims. Explain the evidence for each wider inference and its limits. A single qualified statement may leave an issue open. Preserve both sides of a genuine tension with full force. Record a clarification separately only when the later Scripture supplies it, citing both spans and naming what remains open. Never treat a wish as a result, a condition as history, or a request as proof of compliance. Do not import outside debates or silently move from a local purpose to a universal one. If relevant evidence is outside the available scope, leave the issue open.

A separate verifier compares the independent reading, original text, mechanical checks and contrary evidence before use. Unresolved differences block clearance. This screen neither writes nor adopts course boundaries, manual text or workflow state.

The local read-only endpoint `/api/books/<book>/literary` looks for exactly one `curriculo/NN.Course/reports/<book>/literary-reading-v02.json`. Set CGV_CURRICULUM_PATH to override that root. The schema 1 proposal binds book, revision, lpf and methodHash to the selected release and standard. Evidence uses [reference, start, end] with zero-based UTF-16 offsets and exclusive end on the exact LPF string. No second Scripture file is stored. Units tile the ordered text from first to last. Each has first, last, note and evidence. Purposes have kind (request, explicit, inferred or alternative), note, evidence and limit. Open questions take one or more sides. Paired contrasts require two or more. Both retain their evidence and scope. Clarifications have prior and later anchors, note and limit. Empty purposes are allowed. Ambiguous, stale or malformed records cannot supply conclusions. Matching offsets check location only. Readers must still examine meaning and scope.

## Control CGV · standard 0.2

Open `#filemon/control` or `/api/books/<book>/controls`. This is an inspection workspace. The historical literary-reading.json remains bound to its original standard. A new assessment requires a separately reviewed proposal. Local claims of authorization never grant authority.

The trusted host reads the pinned LPF. A fixed deterministic scanner runs under Node permissions with an empty environment, no inherited repository handles, no tool calls, and no file, network, worker or subprocess grants. Its only data input is a projection of LPF verses and source identifiers on stdin. A runtime without the required controls skips the scan. Use a Node runtime with network permission controls for the restricted scan (tested on Node 26.7). This permission check applies to trusted scanner code only. It cannot isolate hostile code, certify the earlier editorial process or constrain a separate chat agent. The local HTTP server, source loader and other inspection views are outside that subprocess.

Treat every literary note, limit and question as provisional material. The inventory binds exact wording and supporting spans to the publication and standard. These are review units, not automatically selected teaching claims. A submission must be separated into individual assertions with textual reasoning, contrary evidence, limits and necessity. The internal selection check rejects extraneous fields and stale keys. Independent authority, proven source isolation, semantic review and Manager clearance have no trusted runtime adapter here. Consequently the eligible set is always empty. The server denies manual requests, supports no submission or model endpoint and makes no paid calls. Any future runner must satisfy §§3 and 12 before enabling writing.

## Isolated writer and blind reviewer · technical pilot

The pilot tests only faithful transcription of Filemón 1:15 and the preservation of its qualification. It does not generate a manual, certify the literary notes, or replace the selected production writer. The UI displays a **historical** receipt from the course reports. No page request invokes inference.

On the reviewed macOS workstation, `npm run pilot:check` checks the reviewer transport without an inference. `node run-pilot.mjs --filemon` explicitly runs the two-model technical exercise and prints a report without the Scripture or model prose. It requires the exact pinned sources, standard, local Ollama runtime, CPU model weights and macOS policy. No automatic retries, downloads, remote providers or paid fallback. A changed runtime, policy or model requires fresh review. Exercise the denial probe independently before a new deployment.

The host validates the code signature and pinned executable and weight digests. Before each model loads, a separate probe under the same policy must demonstrate an allowed model read and specific permission errors for a private test file, dictionary, source file, ordinary write and outbound TCP. The probe uses its own interpreter libraries. Model processes have an empty environment, ignored inherited streams, read-only access to their runtime and specified weights, a single private local socket, no Internet access, no tools and no persistent session. The trusted host uses a new socket, process and temporary transport token per role, CPU inference, finite timeouts and bounded responses. There is no user-controlled prompt, model path, URL, tool or credential input.

The first model returns the original text and the uncertainty marker. A different model reads the original independently. The host compares both against the pinned source and deliberately checks a temporary omission. Only an exact match with verified provenance passes the technical exercise. Model agreement supplies no independent institutional authority. The receipt binds the verse, release, LPF, method, prompts, inputs, outputs, runtime checks and model hashes. The reviewed receipt is pinned separately from the material being assessed. Reruns do not overwrite historical records.

### Independent verification

The detached verification contract requires four separately trusted Ed25519 public keys and actor identities. Only the deployer can provide that trust after independent identity verification. The course, browser, generated text and receipt bundle cannot enroll keys. No real identities are enrolled here. The tests use temporary keys in memory only.

The ordered scope is book, revision, standard, lpf, artifact, inventory, selection and isolation. The verifier issues a random single-use challenge for the exact scope, valid for 15 minutes in this process. The first receipt binds the SHA-256 digest of the UTF-8 JSON array [challenge, scope]. Restarting the verifier invalidates pending challenges. The historical model test record is separate and does not authenticate execution. For each producer, examiner, auditor and Manager receipt, sign the UTF-8 JSON array ["CGV:review:1", role, actor, previous, decision, report]. Decisions must be submitted, verified, verified and authorized respectively. The report field is the SHA-256 digest of the role's evidence. The next receipt binds the digest of [messageString, signatureHex]. A dissent, mutation or missing role stops the chain. Signature validity verifies the recorded decision only. A production integration still needs independently enrolled identities, validated role reports, a current Manager decision, and a separately cleared teaching selection. No production execution, publication or approval endpoint is exposed.

## Filemón experimental explanations and independent drift audit

Open Control CGV. This is a historical research display only. The local report is bound to the reviewed LPF, runtime, scope, role prompts, outputs and assessment. The web app never starts inference or imports generated explanations into a manual. Any evidence mismatch suppresses the display. Experimental examples include intentionally unsupported claims. They are never teaching material.

For an explicit offline rerun, use the following commands individually on the reviewed workstation. Preserve existing records. Each prints JSON to stdout and progress to stderr. None installs an active model, submits an approval or overwrites a report.

- `node test-explanations.mjs --filemon` writes two experimental notes and separately audits the drafts and six examples.
- `node test-explanations.mjs --replacement` audits a replacement for the ambiguous duration control. The first duration example is retained and excluded before scoring.
- `node test-explanations.mjs --focused` narrows the passages, requests one relationship per note and audits the new drafts, six shared controls and two challenges based on the first errors.

Each task starts a fresh restricted local process. The independent reviewer sees the LPF passage and one note, without origin, expected classification, writer instructions or previous judgments. It may still have prior knowledge. Both models, the reviewed sandbox profile and the Filemón release remain pinned. Results are experimental, unsigned and unable to grant clearance.

Report the case-insensitive decision count separately from the strict count. For the strict count, score only an expected decision with a literal citation in the supplied LPF context and a structurally valid response. Invalid responses count as misses. A quote outside the target verses receives a visible warning even when present in the surrounding context. Checking an exact substring does not establish relevance, the soundness of reasoning or coverage of every claim. The independent reading of the output remains decisive. The second round changes instructions and context together, so the comparison cannot isolate which change mattered. This is a small diagnostic sample, not an accuracy estimate for other books.

## Teacher manual review editions

The review link opens only for a registered comparison edition with matching published data. It is read-only. The production manual endpoint remains blocked. Opening or printing a preview cannot initiate inference or promote the manuscript.

Use `npm run preview:check -- filemon` to reconstruct the candidate through the pinned loader and check its HTML digest. The course owns the candidate, not the app. Keep the base manual and its approval history distinct.

- lesson-tasks.mjs defines the staged expansion for a trusted, isolated transport. The first examiner sees Scripture alone. The writer receives the text and section spans. The auditor compares numbered teaching units and the existing notes with the independent inventory. The caller must supply the authorized bounded transport and cleared source packet. This module grants no authorization. Large books still require reviewed context selection before execution.
- A section may carry several short units, a linked comparison or a vocabulary observation. No word quota decides sufficiency. Check what students would miss without the explanation. Keep qualifications, identify omitted relationships and retain unresolved tension. Check both the argument and each supporting phrase.
- lesson.mjs requires an exact base manuscript, plan, observation inventory, source revision, verified lexical links, review IDs and dispositions. The edition is for review only. New edits require fresh examination. The manual route and Manager gates remain independent.
- The Filemón pilot uses the saved isolated run in the course reports. Its comparative selections and editorial dispositions were curated. The reusable task plan does not approve or generate these selections autonomously. Other books require their own evidence, review and compatibility checks.
