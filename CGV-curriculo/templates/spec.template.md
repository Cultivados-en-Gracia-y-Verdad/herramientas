# {Libro} — manual specification

Book-specific. Universal rules live in `herramientas/CGV-curriculo/WORKFLOW.md` and are not
repeated here. Literary units live in [`blocks.md`](blocks.md).

**Status: DRAFT.** Not released.

**Production route:** {Course Creator or personal Reader/Observer}
**Applicable standard and revision:** {document, version and checksum}
**Presentation format:** {verse-first Course Creator or existing Compiler/hearing}
**Independent review records:** {references and reviewed revisions}

---

## 1. Sources

| What | Path |
|---|---|
| **Gate surface (student manual)** | `manual/manual.md` |
| Legacy workshop (inventory only, if kept) | `manual/{libro}-manual.md`, `manual/{libro}-manual-editor.md` |
| Manual (assembled / Presenter) | `slides/manual.md` |
| Approved LPF Spanish text (LBF path) | {cgv-data commit, path and SHA-256} |
| Original source and morphology | {edition, publication and coverage} |
| MACULA advisory and manifest | {identity, checksums, coverage and withheld claims} |
| Alignment | |
| Automated observation record, development map and review, when applicable | `observation/` and `reports/` |
| Personal Observer progress, when applicable | `observation/{libro}-progress-filled.json` |
| Compiler skeleton | `skeleton/{libro}-manual-skeleton.md` |
| Editorial notes (not student content) | `reports/{libro}-editorial-notes.md` |

Designated source: **{edition and revision}**. Distinguish any different native advisory edition. Alignment: {hand / machine, chapter range}.

**Verify verbs against the alignment, never against the LBF prose.** LBF renders one root several
different ways; the alignment is what maps a source token to its Spanish surface.

---

## 2. Language

| Range | Language |
|---|---|

Any note calling a form by the wrong language is a defect even when the morphology is right.

---

## 3. Genre and form

The philosophy is explicit: *Dios eligió género. El género importa.* ROOTS asks *¿Respeta el
género?* — this section is what makes that question answerable.

**Book genre:** {narrative · prophetic vision cycle · epistle · wisdom · apocalyptic-in-the-text's-own-words}

**Recurring formulae that mark units** — quote them from LBF with references:

| Formula | Where it recurs | What it marks |
|---|---|---|

**Naming rule (Constitution §5.4 — category compression).** A form may be named **only from a
marker the unit actually contains** — the marker word itself, or a name built from the marker's own
verb, with the derivation declared in `blocks.md`.

- Permitted: the words the book itself uses — *visión*, *carga*, *palabra de Jehová*, *proverbio*.
- Forbidden: imported form-critical categories — *oráculo de salvación*, *pleito del pacto*, any
  Gattung name. They compress a development into a system category the text does not state.

Counting a repeated formula is observation, not interpretation: *octava visión* is a count of the
text's own marker.

---

## 4. Consequences of this book's genre and language

What the pipeline does differently here, and why. Examples of the kind of thing that belongs:

- Which purposes are stated, reasonably supported or undetermined.
- Pipeline leakage from the other testament (Greek connector appendices on a Hebrew book, and the
  reverse). Report the leak once; do not treat each instance as a finding.
- Evidence for any H3 subdivision. Omit H3 where the text requires no subdivision.

---

## 5. Structural decisions taken

The H1 frame, with the ranges. **Record the frames that were tried and discarded, and why** — that
is the part a later reader cannot reconstruct.

| H1 | Range | What the author does across the whole span |
|---|---|---|

---

## 6. Terminology

Decisions locked for this book: how a recurring term is rendered, what is never used, what a
previous book did differently and why this one departs.

---

## 7. Known debt

Open questions, unresolved findings, and anything explicitly accepted by a human rather than fixed.
A requirement that cannot be demonstrated counts as **not met**, never as absent.
