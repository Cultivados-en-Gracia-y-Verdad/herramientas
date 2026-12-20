# Filemón · Evidence verification

**Published · lexical advisory verified with limits**

**0 blocking cases · 4 excluded features.** Completion covers the lexical advisory only. The disputed features remain unresolved in the sources.

Checked local origin/main at `37e6054430a0167508abc5d0cf2b514f654b777b`. Both files match the release receipt. All 328 units match the LPF text and offsets. No letters or digits fall outside the units. All 334 native terminals and 246 groups pass structural checks.

The 309 units with complete published links pass identity checks. Their translation choices were not reinterpreted. This audit checks the additional evidence without rerunning its generator.

**7 of 19 gap decisions flagged by local checks.** 1 direct gloss match, 2 matching LPF parallels and 9 documented text differences without new links. These checks do not prove canonical TR relationships.

| LPF | ID | Spanish | Native | Result | Evidence |
|---|---|---|---|---|---|
| 1:2 | 1:3 | amada | — | text differs | TR “τῇ ἀγαπητῇ” vs native “τῇ ἀδελφῇ”. No additional link. |
| 1:6 | 5:14 | nosotros | 1:6!15 ἡμῖν | check wording | Native gloss “a·nosotros”. TR verse text differs at this location. |
| 1:6 | 5:17 | Jesús | — | text differs | TR “Χριστόν Ἰησοῦν” vs native “εἰς Χριστόν”. No additional link. |
| 1:7 | 6:1 | tenemos | 1:7!4 ἔσχον | check form | Published gloss “tuve” differs from the LPF form. |
| 1:10 | 9:9 | mis | — | text differs | TR “δεσμοῖς μου” vs native “δεσμοῖς Ὀνήσιμον”. No additional link. |
| 1:11 | 10:12 | a quien | 1:12!1 ὃν | LPF parallel | Same Spanish wording, Greek form and morphology at 1:10!7, 1:13!1. |
| 1:11 | 10:13 | envié de vuelta | 1:12!2 ἀνέπεμψά | check phrase | Greek phrase matches across the verse boundary. Check the Spanish division. |
| 1:12 | 11:0 | Y | — | text differs | TR “συ δὲ αὐτόν” vs native “σοι αὐτόν”. No additional link. |
| 1:12 | 11:1 | tú | — | text differs | TR “συ δὲ αὐτόν” vs native “σοι αὐτόν”. No additional link. |
| 1:12 | 11:2 | recíbelo | — | text differs | TR “πρὸσλαβοῦ” vs native “τὰ ἐμὰ σπλάγχνα”. No additional link. |
| 1:16 | 15:3 | sino | 1:16!4 ἀλλὰ | LPF parallel | Same Spanish wording, Greek form and morphology at 1:14!18. |
| 1:17 | 16:2 | me | 1:17!3 με | direct gloss | Unique unused exact Spanish gloss with both Greek neighbors matching. |
| 1:18 | 17:8 | carga | 1:18!10 ἐλλόγα | check phrase | Shared TR ID. Check the expression as a whole before assigning any role. |
| 1:18 | 17:10 | a mi cuenta | 1:18!10 ἐλλόγα | check phrase | Shared TR ID. Check the expression as a whole before assigning any role. |
| 1:20 | 19:12 | el Señor | — | text differs | TR “σπλάγχνα ἐν Κυρίῳ” vs native “σπλάγχνα ἐν Χριστῷ”. No additional link. |
| 1:21 | 20:11 | lo que | 1:21!11 ἃ | check wording | Native gloss “cual”. TR verse text differs at this location. |
| 1:23 | 22:1 | saludan | 1:23!1 Ἀσπάζεταί | check form | Published gloss “saluda” differs from the LPF form. |
| 1:25 | 24:3 | nuestro | — | text differs | TR “Κυρίου ἡμῶν Ἰησοῦ” vs native “κυρίου Ἰησοῦ”. No additional link. |
| 1:25 | 24:13 | Amén | — | text differs | TR “ὑμῶν. ἀμήν” vs native “πνεύματος ὑμῶν”. No additional link. |

## Morphology requiring source verification

These comparisons use the provisional reading of raw XML codes documented in Filemon-Audit.md. Structured XML fields agree with MorphGNT. Preserve both readings until the discrepancy is explained. The separate part-of-speech classification differences remain in that audit.

| Terminal | LPF units | Raw interpretation → structured fields |
|---|---|---|
| 1:12!7 | 11:4 | case nominative → accusative |
| 1:12!8 | 11:4 | case nominative → accusative |
| 1:12!9 | 11:5 | case nominative → accusative |
| 1:15!11 | 14:9 | tense present → aorist |

## Independent GPT verification

**Source limits.** The raw codes and structured fields are preserved. The following features are unavailable for grammatical conclusions. No supplemental link uses these terminals.

- 1:12!7 · case · case nominative → accusative
- 1:12!8 · case · case nominative → accusative
- 1:12!9 · case · case nominative → accusative
- 1:15!11 · tense · tense present → aorist

**open** · 23 of 23 responses · 2 outstanding model verdicts. Model gpt-4.1-mini-2025-04-14.

This step covers supplemental comparisons, no-link decisions and flagged morphology. Baseline links rely on published LPF alignment. No verdict edits Scripture or confers approval.

| Case | LPF | Verdict | Reason |
|---|---|---|---|
| unit/1:3 | amada | supported | The native phrase &#x27;τῇ ἀδελφῇ&#x27; (the sister) differs in meaning from the comparison &#x27;τῇ ἀγαπητῇ&#x27; (the beloved). No direct counterpart link justifies adding an additional native link for &#x27;amada&#x27;, which is associated with &#x27;ἀγαπητῇ&#x27;. |
| unit/5:14 | nosotros | supported | The native word &#x27;ἐν ἡμῖν&#x27; (in us) supports the Spanish &#x27;nosotros&#x27; (us) lexically, even though the comparison has &#x27;ἐν ὑμῖν&#x27; (in you). The lemma and meaning correspond accurately to &#x27;us&#x27;. |
| unit/5:17 | Jesús | supported | The native phrase lacks the explicit &#x27;Ἰησοῦν&#x27; (Jesus) that is present in the comparison, so no exact native counterpart exists for the full phrase &#x27;Cristo Jesús&#x27;. Withholding an additional link is justified. |
| unit/6:1 | tenemos | supported | The native verb form &#x27;ἔσχον&#x27; (I had) differs inflectionally from &#x27;ἔχομεν&#x27; (we have), but they share the lemma &#x27;ἔχω&#x27; (to have). Thus lemma-level support for the Spanish &#x27;tenemos&#x27; (we have) is valid despite inflection differences. |
| unit/9:9 | mis | supported | Native phrase omits the possessive pronoun &#x27;μου&#x27; (my/mis), which is present in the comparison. No exact native counterpart for &#x27;mis&#x27; is present. Withholding an additional native link is justified. |
| unit/10:12 | a quien | supported | The native phrase exactly matches the comparison phrase here. The Spanish unit &#x27;a quien&#x27; corresponds directly to the target. Support is clear. |
| unit/10:13 | envié de vuelta | supported | Same as above; the native term matches the comparison. The Spanish &#x27;envié de vuelta&#x27; corresponds to &#x27;ἀνέπεμψά&#x27; precisely. |
| unit/11:0 | Y | supported | The native phrase is &#x27;σοι αὐτόν&#x27; while comparison has &#x27;συ δὲ αὐτόν&#x27;. The native omits &#x27;συ δὲ&#x27; (you but) and only has &#x27;σοι&#x27; (to you). No direct native counterpart for &#x27;Y&#x27; in Spanish. Withholding additional native link is justified. |
| unit/11:1 | tú | supported | Similar to previous case: native lacks the &#x27;συ&#x27; (you) explicit subject form present in comparison. No direct match for the Spanish &#x27;tú&#x27;. Withholding additional native link is justified. |
| unit/11:2 | recíbelo | supported | Native phrase &#x27;τὰ ἐμὰ σπλάγχνα&#x27; (my entrails) differs from &#x27;πρὸσλαβοῦ&#x27; (receive). No direct native counterpart for Spanish &#x27;recíbelo&#x27; is present here. Withholding is justified. |
| unit/15:3 | sino | supported | The native word form &#x27;ἀλλὰ&#x27; (but) supports the Spanish word &#x27;sino&#x27; (but/rather) allowing for elision and clitics as present in the text. Form aligns appropriately. |
| unit/16:2 | me | supported | The native &#x27;με&#x27; is the clitic accusative pronoun supporting the Spanish &#x27;me&#x27; in context, allowing for elision. Forms are consistent. |
| unit/17:8 | carga | supported | Native token &#x27;ἐλλόγα&#x27; supports the Spanish &#x27;carga&#x27; lexically as a verb meaning &#x27;imputes&#x27; or &#x27;counts against&#x27;, matching the phrase meaning. Token counts once for phrase.&lt;/reason&gt; |
| unit/17:10 | a mi cuenta | supported | Same token as previous case supports Spanish phrase &#x27;a mi cuenta&#x27; (to my account) lexically and once. Support is valid. |
| unit/19:12 | el Señor | supported | Native phrase uses &#x27;ἐν Χριστῷ&#x27; (in Christ) versus comparison &#x27;ἐν Κυρίῳ&#x27; (in the Lord). The difference in the divine title justifies withholding additional native link for &#x27;el Señor&#x27;. |
| unit/20:11 | lo que | supported | Native includes &#x27;ἃ&#x27; (which/what) absent in comparison, so no exact lexical correspondence with Spanish &#x27;lo que&#x27;. But native &#x27;ὑπὲρ&#x27; supports concept &#x27;más de lo que&#x27;. Lexical support of the phrase as a whole is insufficient; however, native &#x27;ἃ&#x27; corresponds directly to &#x27;lo que&#x27;. |
| unit/22:1 | saludan | supported | Native verb form &#x27;Ἀσπάζεταί&#x27; differs from comparison &#x27;Ἀσπάζονταί&#x27; but shares lemma &#x27;ἀσπάζομαι&#x27;. Lemma-level support for Spanish plural &#x27;saludan&#x27; is appropriate despite inflection difference. |
| unit/24:3 | nuestro | supported | Native phrase omits &#x27;ἡμῶν&#x27; (our) found in comparison, thus no direct native counterpart to Spanish &#x27;nuestro&#x27; is present. Withholding extra link is justified. |
| unit/24:13 | Amén | supported | Native phrase lacks &#x27;ἀμήν&#x27; (Amen), present only in comparison. The native only includes &#x27;πνεύματος ὑμῶν&#x27;. So withholding an additional link for &#x27;Amén&#x27; is justified. |
| morph/1:12!7/case | mis | supported | Native morphology tag indicates accusative case; comparison tag &#x27;RA----APN-&#x27; indicates accusative case as well. Both declare accusative case, agreeing for the feature. |
| morph/1:12!8/case | mis | disputed | The native tag indicates singular number whereas the comparison indicates plural number, so the number values do not agree. Both tags agree on accusative case. |
| morph/1:12!9/case | entrañas | supported | Both native and comparison tags indicate accusative case, neuter gender, and plural number. The readings agree precisely. |
| morph/1:15!11/tense | tuvieras | disputed | The native tag has indicative mood and present tense, whereas the comparison has subjunctive mood and aorist tense. The readings do not agree for mood or tense. Number and person agree as singular second person active voice. |

## Completion rule

Publication confirms the file versions. Completion also requires independent evidence for each disputed comparison, or an explicit limit that prevents using that comparison beyond its support. A genuine edition difference can remain unlinked. GPT verification never grants human approval.
