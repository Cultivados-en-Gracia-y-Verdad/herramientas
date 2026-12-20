# CGV · Approval handoff for NT and OT books

The final named book approval in Translator runs tools/course_handoff.py for either testament. A failure restores the preceding ledger row. This check reads the canonical source packet inventory, verse order, alignment boundaries, per-verse source IDs, reused IDs, approval fields and reproducibility. It never writes Scripture, publishes data, or issues an independent decision. Existing approvals can be verified with the same read-only command.

Complete normal review, commit and publication. Select the exact released cgv-data revision in Reader. Run a separate read-only examination of the published text and alignment, checking identity, integrity, every boundary, omissions and shared IDs. The independent reviewer records the schema independent-g0-review/1, reader book ID, source_revision and alignment_revision, source and alignment checksum_sha256, upstream.commit, verifier, producer, runtime, model, verified_at, status, checks and evidence per GATE0_CONTRACT, findings and adjudications. Each reused source ID requires an adjudication with id, units, status and reason. Preserve unresolved issues and stop on disagreement. Never reuse a decision for another revision.

In Course Creator, use the actual consumer ID, signed-off independent review path and existing course directory name.

```sh
node gate0.mjs "$consumer" "$review" "$course"
CGV_INTAKE_SAVE=1 node gate0.mjs "$consumer" "$review" "$course"
```

The first check is read-only. The second writes new evidence only into the course reports directory. Both compare the publisher's canonical units, all LPF verse hashes, approved upstream files and ledger row with the pinned publication and independent review. No MACULA syntax transfer is implied. Supply the printed attestation path to CGV Manager's gate0 accept command for the matching project. Inspect Manager status before compilation. Changed content requires new evidence. The review and Manager acceptance remain explicit.
