# Filemón · Source review of the 23 verification cases

**Published · verification open.** This in-session review checked the 19 supplemental decisions and four morphology flags at [cgv-data commit 37e6054](https://github.com/Cultivados-en-Gracia-y-Verdad/cgv-data/commit/37e6054430a0167508abc5d0cf2b514f654b777b). This source review predates the completed GPT batches. The follow-up below records the revised results. This review does not confer human approval or establish new canonical token identities.

## Ten lexical comparisons

The comparisons are defensible within the following limits. The TR verse file supplies wording only. Its token identities cannot be reconstructed from these excerpts.

| LPF reference and unit | Finding | Limit |
|---|---|---|
| 1:6 · 5:14 · nosotros | Native ἡμῖν agrees with the first-person Spanish wording. | The published TR verse reads ὑμῖν. Leave TR correspondence open. |
| 1:7 · 6:1 · tenemos | Both ἔχομεν and ἔσχον support comparison under ἔχω. | The native analysis gives singular and aorist. Do not transfer those features to LPF. |
| 1:11 · 10:12 · a quien | ὃν starts the same relative expression in both Greek texts. Its LPF rendering recurs in 1:10 and 1:13. | Preserve LPF 1:11 and Greek 1:12. |
| 1:11 · 10:13 · envié de vuelta | ἀνέπεμψά follows ὃν in both texts. MACULA's sending-back gloss supports the entire phrase. | Do not create separate terminals for de vuelta or include σοι. |
| 1:16 · 15:3 · sino | The contrast after Ya no corresponds to ἀλλὰ between δοῦλον and ὑπὲρ. The TR has ἀλλ’. LPF also uses sino for ἀλλὰ in 1:14. | This comparison applies to the first contrast in 1:16. |
| 1:17 · 16:2 · me | Native με occurs between οὖν and ἔχεις, matching the first TR ἐμέ in context. | The later ἐμέ belongs to a mí. |
| 1:18 · 17:8 · carga | The charging verb ἐλλόγα supports the expression carga esto a mi cuenta. | Count the verb once across both shared units. |
| 1:18 · 17:10 · a mi cuenta | The phrase includes the already linked ἐμοὶ. The shared charging verb supplies the accounting sense. | Preserve ἐμοὶ and the shared relation. There is no separate native noun for cuenta here. |
| 1:21 · 20:11 · lo que | Native ἃ between ὑπὲρ and λέγω supports the relative expression. | The published TR verse lacks ἃ at this point. Leave TR correspondence open. |
| 1:23 · 22:1 · saludan | The greeting verb is comparable across both editions. | Native Ἀσπάζεταί is singular in the source analysis. TR Ἀσπάζονταί and LPF are plural. Compare the lemma only. |

## Nine decisions to leave evidence unavailable

| LPF reference and unit | Reason to withhold an additional link |
|---|---|
| 1:2 · 1:3 · amada | TR ἀγαπητῇ and native ἀδελφῇ differ in wording. |
| 1:6 · 5:17 · Jesús | Native 1:6 ends with Χριστόν. |
| 1:10 · 9:9 · mis | The native text lacks the separate possessive μου after δεσμοῖς. Keep the existing article link. |
| 1:12 · 11:0 · Y | No corresponding δὲ appears in the native span. |
| 1:12 · 11:1 · tú | Native σοι expresses the recipient. It does not establish the subject tú. |
| 1:12 · 11:2 · recíbelo | Preserve the αὐτόν link. The TR imperative has no corresponding verb in native 1:12. |
| 1:20 · 19:12 · el Señor | The second phrase uses Χριστῷ in the native text. The first occurrence already has its own link. |
| 1:25 · 24:3 · nuestro | Native κυρίου Ἰησοῦ lacks the intervening possessive ἡμῶν. |
| 1:25 · 24:13 · Amén | The native text ends at ὑμῶν. Retain Amén in LPF. |

## Four open morphology conflicts

The [MACULA SBLGNT nodes](https://github.com/Clear-Bible/macula-greek/blob/8423afe47b9e8f24b7772e808af45c7159a6fe7e/SBLGNT/nodes/18-philemon.xml) contain the same competing fields as the pinned lowfat XML. These representations share an upstream source. Their agreement locates the inconsistency without resolving it. Node file SHA-256 is `869dddc831937f83123e02833ce9b45df91014e48e128713a7a63b6c1ecf5263`.

| Terminal | FormalTag and FunctionalTag | Structured field | MorphGNT | Disputed feature under the audit's provisional code reading |
|---|---|---|---|---|
| 1:12!7 · τὰ | T-NPN | Accusative | RA----APN- | Nominative vs accusative |
| 1:12!8 · ἐμὰ | S-1SNPN | Accusative | A-----APN- | Nominative vs accusative |
| 1:12!9 · σπλάγχνα | N-NPN | Accusative | N-----APN- | Nominative vs accusative |
| 1:15!11 · ἀπέχῃς | V-PAS-2S | Aorist | V-2AAS-S-- | Present vs aorist |

Preserve both encodings. Withhold case conclusions for the three words in mis entrañas and a tense conclusion for tuvieras until the source conventions or discrepancies are resolved. Neither the published LPF text nor its alignment needs an edit on this evidence.

## Revised GPT review

Both batches returned all 23 cases for this same release. The model supported 10 limited lexical comparisons and 9 decisions to leave evidence unavailable. It disputed the case of 1:12!8 and the tense of 1:15!11. These two disputes overlap the four source conflicts above.

- In 1:21, the explanation for “lo que” both denies and affirms the correspondence. The native phrase contains ἃ in the relevant position. Retain only the limited comparison described above. The TR verse file cannot establish the corresponding token identity.
- In 1:12, the model treated the raw case tags as accusative, overlooking their difference from the structured fields under the audit’s provisional decoding. Its explanation for ἐμὰ focused on number rather than case. The possessive prefix and the ending must be read separately.
- In 1:15, the model added a mood disagreement. Both codes give subjunctive under the audit’s decoding. The open issue is tense.

The raw model explanations are preserved in [Filemon-Verification.md](Filemon-Verification.md). No model verdict changes the underlying source fields.
