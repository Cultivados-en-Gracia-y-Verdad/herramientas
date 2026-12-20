# Local verification manifests

Each draft covers only the LPF lexical advisory for its exact published pair. A draft becomes available to Course Creator only after authorized publication and selection of the release commit containing it. The advisory pair goes first. The third file records completed verification against that published pair in a separate one-book commit.

## Prepare and confirm publication

Run `python3 -B publish_verification.py filemon` after the published pair passes review. Substitute the book ID for each release. The publisher fetches main, rebuilds the manifest twice, checks the complete Git tree and prints the local branch, commit, push command and comparison URL. It refuses existing branches and differing released files. Only a human pushes and opens the pull request.

After merge run `python3 -B publish_verification.py filemon --check`. This checks the fetched main revision without preparing another branch. Only `published` confirms a matching release. Give consumers that immutable main commit, path, checksum and scope.

## Optional local preview

From the MACULA project root, refresh the isolated publisher’s origin/main and rebuild one book.

```sh
git -C .publisher/cgv-data fetch --no-tags origin refs/heads/main:refs/remotes/origin/main
python3 -B verification_handoff.py filemon
```

The exporter checks the local origin/main snapshot and the ledger’s checked revision. It replays saved responses offline, refuses mismatched evidence and compares existing drafts byte for byte. A failure invalidates any prior draft for that release. Recheck just before publication. Never publish this directory wholesale.

- `binding` hashes the verification packet used for the recorded requests.
- `evidenceSha256` hashes the exact private verification.json bytes reproduced from those receipts. Keep the evidence archive private.
- `cases` counts unique lexical decisions and morphological discrepancies, including features withheld before model review. Each exclusion remains unavailable for grammatical claims.
- `generator.sha256` hashes the canonical JSON map of generator and validation module names to their file digests.

After a separately authorized merge, compare the exact bytes at the selected release with the local candidate. Report the immutable revision, path, SHA-256 and scope. Never infer release from local validation.

## Morphology exclusions

Generator 1.1.0 additionally checks voice and number against raw MACULA codes, structured XML values and the published token spine. The verification record remains version 1.0.0. The exporter keys exclusions by terminal and feature. The original three books replay through the preserved generator in `pinned_v1/`. Keep its source unchanged.

The consumer capability list in `verification_features.py` controls whether a new feature can advance to paid review and publication. Confirm compatibility with the consumer validator and claim filters before expanding that list. See [Judas verification handoff](../Judas-Verification-Handoff.md).
