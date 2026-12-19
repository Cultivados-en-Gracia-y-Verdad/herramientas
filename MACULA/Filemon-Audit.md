# Filemón 1:1–25 · LPF and MACULA evidence audit

**309 of 328 published LPF units have full token coverage.** 3 have partial coverage and 16 have no native link. These figures measure published v1 links. They confer no grammatical approval.

**Hold publication changes.** The existing pair passes the checks for its declared mapping, structure and checksums. It omits source attributes and the original XML morphology codes. This read-only audit covers a pinned Git revision. It does not check live main.

All 328 Spanish spans match the published verse text at their exact offsets. Every original unit, reference, offset and ID list survives in order. A full unit has equal nonzero native and TR counts under this one-to-one policy. Partial means only the listed native evidence is available. An empty list supplies no syntax. These counts do not pair individual tokens within a multi-token unit.

## Units requiring attention

| LPF | Unit | Spanish | TR IDs | Native evidence | Reason |
|---|---|---|---|---|---|
| Filemón 1:2 | 1:3 | amada | n57001002004 | — | Empty native list |
| Filemón 1:6 | 5:14 | nosotros | n57001006015 | — | Empty native list |
| Filemón 1:6 | 5:17 | Jesús | n57001006018 | — | Empty native list |
| Filemón 1:7 | 6:1 | tenemos | n57001007003 | — | Empty native list |
| Filemón 1:10 | 9:9 | mis | n57001010010, n57001010012 | 1:10!10 | 1 native for 2 TR |
| Filemón 1:11 | 10:12 | a quien | n57001011011 | — | Empty native list |
| Filemón 1:11 | 10:13 | envié de vuelta | n57001011012 | — | Empty native list |
| Filemón 1:12 | 11:0 | Y | n57001012002 | — | Empty native list |
| Filemón 1:12 | 11:1 | tú | n57001012001 | — | Empty native list |
| Filemón 1:12 | 11:2 | recíbelo | n57001012009, n57001012003 | 1:12!4 | 1 native for 2 TR |
| Filemón 1:16 | 15:3 | sino | n57001016004 | — | Empty native list |
| Filemón 1:17 | 16:2 | me | n57001017003 | — | Empty native list |
| Filemón 1:18 | 17:8 | carga | n57001018010 | — | Empty native list |
| Filemón 1:18 | 17:10 | a mi cuenta | n57001018009, n57001018010 | 1:18!9 | 1 native for 2 TR |
| Filemón 1:20 | 19:12 | el Señor | n57001020013 | — | Empty native list |
| Filemón 1:21 | 20:11 | lo que | n57001021011 | — | Empty native list |
| Filemón 1:23 | 22:1 | saludan | n57001023001 | — | Empty native list |
| Filemón 1:25 | 24:3 | nuestro | n57001025005 | — | Empty native list |
| Filemón 1:25 | 24:13 | Amén | n57001025012 | — | Empty native list |

Across 340 distinct TR IDs, the bridge declares 18 without a native link. In 1:18, “carga” and “a mi cuenta” share TR ID n57001018010. Counting affected units twice would overstate the distinct token deficit. Amén stays last in LPF with no MACULA evidence. An empty link alone cannot establish an edition difference or a translation error.

**322 of 334 native tokens link to LPF.** 13 serve multiple units. 199 groups have links for every terminal and 47 have gaps. Group membership supplies context only. Never extend a role to an unlinked word.

Native IDs without LPF links are n57001002004, n57001006015, n57001007004, n57001012001, n57001012002, n57001012003, n57001016004, n57001017003, n57001018010, n57001020013, n57001021011, n57001023001.

## Native source checks

All 334 SBLGNT terminals match by stable ID, verse, ordinal, normalized spelling and lemma. 31 repeated spellings were resolved by position. Zero ambiguous, missing, excluded, unresolved, structurally unavailable or one-to-many mappings. Zero reviewed words or groups. Approval is null.

**Tree traversal differs from SBLGNT reading order in 37 groups.** All 17 syntax roots and 246 groups reproduce the published direct children, descendants, lowercase labels and order flags. LPF follows its own verse and Spanish offset order.

### Source information missing from the pair

Published group keys follow XML wg preorder starting at g1. These are local keys. The group appendix retains the corresponding source attributes. Counts omitted from published records are predication=6, junction=17, articular=56, Rule=15, nodeId=15, clauseType=7. Uppercase Rule and lowercase rule are distinct.

The terminal records store mapping evidence. Syntax attributes present on XML words but absent as explicit terminal fields are class=334, type=144, junction=8, referent=61, role=88, discontinuous=17, frame=40, subjref=34, rule=8. The pinned source retains the original forms, annotations, glosses and lexical metadata.

### Morphology

All 334 published codes match the corresponding MorphGNT rows. 334 agree with the structured XML features. 334 XML morph strings differ literally from the published encoding. The comparison below flags 18 tokens under the stated raw-tag reading (class=14, case=3, tense=1). Class differences can reflect tagging conventions. Case and tense differences warrant source review. Neither code was corrected.

MorphGNT uses its pinned two-character part of speech and eight slots for person, tense, voice, mood, case, number, gender and degree. Case V is read as vocative using the XML field. The local key omits that value. For the XML morph field the audit tests a [Robinson-style reading](https://github.com/byztxt/robinson-documentation) restricted to this book. It groups pronoun subclasses together, treats possessives as adjectives, articles as determiners and conditionals as conjunctions. Perfect R maps to X and imperative M to D. Deponent voice codes, second forms, possessor features, pronoun person and suffixes are listed separately. This comparison cannot establish full equivalence or certify the XML tagging scheme.

| Terminal | LPF unit IDs | XML morph | Published | Structured vs published | Raw projection vs published |
|---|---|---|---|---|---|
| 1:6!1 | 5:0 | ADV | C--------- | — | class adv → conj |
| 1:9!8 | 8:3 | ADV | C--------- | — | class adv → conj |
| 1:9!13 | 8:8 | CONJ | D--------- | — | class conj → adv |
| 1:12!7 | 11:4 | T-NPN | RA----APN- | — | case nominative → accusative |
| 1:12!8 | 11:4 | S-1SNPN | A-----APN- | — | case nominative → accusative |
| 1:12!9 | 11:5 | N-NPN | N-----APN- | — | case nominative → accusative |
| 1:14!1 | 13:5 | ADV | P--------- | — | class adv → prep |
| 1:14!10 | 13:11 | PRT-N | D--------- | — | class ptcl → adv |
| 1:14!11 | 13:13 | ADV | C--------- | — | class adv → conj |
| 1:15!11 | 14:9 | V-PAS-2S | V-2AAS-S-- | — | tense present → aorist |
| 1:16!2 | 15:1 | ADV | C--------- | — | class adv → conj |
| 1:17!8 | 16:6 | ADV | C--------- | — | class adv → conj |
| 1:18!6 | 17:5 | PRT | C--------- | — | class ptcl → conj |
| 1:19!10 | 18:9 | PRT-N | D--------- | — | class ptcl → adv |
| 1:19!14 | 18:15 | CONJ | D--------- | — | class conj → adv |
| 1:21!9 | 20:9 | CONJ | D--------- | — | class conj → adv |
| 1:22!3 | 21:3 | CONJ | D--------- | — | class conj → adv |
| 1:23!5 | 22:4 | A-NSM | N-----NSM- | — | class adj → noun |

## Smallest next steps

1. Obtain the exact published TR token inventory and bridge bytes for this revision. Verify their identities before considering any additional link. Keep the 19 affected units visible until evidence changes.
2. Confirm the XML tag conventions and the flagged differences with the upstream source. Keep both codes and their provenance. Retain source-only fields here by XML locator. If consumers require those fields in the advisory, specify and test a versioned extension for group identifiers, case-sensitive attributes and terminal metadata before export. Preserve LPF unchanged.

## Input and publication checks

Published data from Cultivados-en-Gracia-y-Verdad/cgv-data at 12d2f306a9918a138af5a3b242a64577be1863ed. LPF text, alignment and token bytes are identical at destination base 4c43f8963f02b90624a576b4ca12e3eaf2fedee4. The advisory SHA-256 covers exact bytes. All repeated manifest metadata agrees. Generator metadata is compared only, without rebuilding the generator.

Upstream Clear-Bible/macula-greek at 8423afe47b9e8f24b7772e808af45c7159a6fe7e. MACULA Greek Linguistic Datasets, available at https://github.com/Clear-Bible/macula-greek/. © 2022–2024 Biblica, Inc. https://creativecommons.org/licenses/by/4.0/ This audit extracts identifiers, syntax attributes and code comparisons. See [component notices](macula-greek/LICENSE.md). Morphological parsing from [Tauber, ed. (2017), MorphGNT SBLGNT 6.12](https://doi.org/10.5281/zenodo.376200) is adapted here under [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/).

Bridge lpf-tr-to-reader-token-bridge-v1 uses exact-normalized-greek-forced-or-unique-v1. The alignment and advisory declare 07cb712c126e0cd1ac3d6d6c1ff4576a38641a1f98ae60dac7a594143464405b. The separate source/greek/TR1894/reader-token-bridge.json bytes are unavailable in these inputs. The distinct ID counts reconcile under v1. The individual TR word identities remain independently unverified.

| Input | SHA-256 | Upstream blob |
|---|---|---|
| bibles/LBF/filemon.lbf.md | 348fc1b8c49a00f592efceb7b4295258edc4c33ca7fa32ca2ac372bda7fa2d83 | — |
| bibles/LBF/alignments/filemon.alignment.json | 128d11706ed044f1854fe3fae6dd845938a39ed1d7bfcd64c25a86111b9e717e | — |
| interlinears/NT/filemon.tokens.jsonl | 4e56850325ed7f630709dc75bc1f97bdf41bdc7e4c60bdb5eb46efb8ffe2bab5 | — |
| SBLGNT/lowfat/18-philemon.xml | 3782b340f3946192829fe07c229c2201390790bef2536d0223180f28bfaa756d | 03cecb96c1a1450ce1dd65d18167c51180803473 |
| LICENSE.md | 41b49a2387b628a7bc772ddfae3a8af9dd8f4d4470b27b6132f6da6c73e4a557 | 3becb16406493d31853996281fe1ba3b7fdfaa55 |
| advisories/macula/filemon.macula-advisory.json | 32d26d028d334bb70dd12d0cb7684463d8dcd429bb6d6aa1caace3adbcf1af3a | — |
| advisories/macula/filemon.macula-advisory.manifest.json | 2a85ffc3002c7e8781390851416f112452416e72b78d1a117079ada5c87c6ec8 | — |
| morphology/MorphGNT/README.md | 043bb6c0d654e85fa8a8db19e177ee035623e23b7ff1556e5431ad95184d5830 | — |
| morphology/MorphGNT/78-Phm-morphgnt.txt | e302779406b5405e8ff82a0dc2ded5ab49951f0d6245fe86894100bd83c51e33 | — |

## LPF inventory

Each span includes its start and excludes its end, counting Markdown markers. The terminal keys lead to the native index below. A dash means no value.

### Filemón 1:1

| Unit | Span | Spanish | TR IDs | Native keys | Coverage | Shared native keys |
|---|---|---|---|---|---|---|
| 0:0 | 0–5 | Pablo | n57001001001 | 1:1!1 | full | — |
| 0:1 | 7–17 | prisionero | n57001001002 | 1:1!2 | full | — |
| 0:2 | 18–27 | de Cristo | n57001001003 | 1:1!3 | full | — |
| 0:3 | 28–33 | Jesús | n57001001004 | 1:1!4 | full | — |
| 0:4 | 35–36 | y | n57001001005 | 1:1!5 | full | — |
| 0:5 | 37–44 | Timoteo | n57001001006 | 1:1!6 | full | — |
| 0:6 | 46–48 | el | n57001001007 | 1:1!7 | full | — |
| 0:7 | 49–56 | hermano | n57001001008 | 1:1!8 | full | — |
| 0:8 | 58–67 | a Filemón | n57001001009 | 1:1!9 | full | — |
| 0:9 | 69–71 | el | n57001001010 | 1:1!10 | full | — |
| 0:10 | 72–77 | amado | n57001001011 | 1:1!11 | full | — |
| 0:11 | 78–79 | y | n57001001012 | 1:1!12 | full | — |
| 0:12 | 80–91 | colaborador | n57001001013 | 1:1!13 | full | — |
| 0:13 | 92–99 | nuestro | n57001001014 | 1:1!14 | full | — |

### Filemón 1:2

| Unit | Span | Spanish | TR IDs | Native keys | Coverage | Shared native keys |
|---|---|---|---|---|---|---|
| 1:0 | 0–1 | y | n57001002001 | 1:2!1 | full | — |
| 1:1 | 2–8 | a Apia | n57001002002 | 1:2!2 | full | — |
| 1:2 | 10–12 | la | n57001002003 | 1:2!3 | full | — |
| 1:3 | 13–18 | amada | n57001002004 | — | absent | — |
| 1:4 | 20–21 | y | n57001002005 | 1:2!5 | full | — |
| 1:5 | 22–31 | a Arquipo | n57001002006 | 1:2!6 | full | — |
| 1:6 | 33–40 | nuestro | n57001002007, n57001002009 | 1:2!7, 1:2!9 | full | — |
| 1:7 | 41–59 | compañero de armas | n57001002008 | 1:2!8 | full | — |
| 1:8 | 61–62 | y | n57001002010 | 1:2!10 | full | — |
| 1:9 | 63–67 | a la | n57001002011 | 1:2!11 | full | — |
| 1:10 | 68–80 | congregación | n57001002015 | 1:2!15 | full | — |
| 1:11 | 81–83 | en | n57001002012 | 1:2!12 | full | — |
| 1:12 | 84–86 | tu | n57001002014 | 1:2!14 | full | — |
| 1:13 | 87–91 | casa | n57001002013 | 1:2!13 | full | — |

### Filemón 1:3

| Unit | Span | Spanish | TR IDs | Native keys | Coverage | Shared native keys |
|---|---|---|---|---|---|---|
| 2:0 | 0–6 | Gracia | n57001003001 | 1:3!1 | full | — |
| 2:1 | 7–8 | y | n57001003003 | 1:3!3 | full | — |
| 2:2 | 9–12 | paz | n57001003004 | 1:3!4 | full | — |
| 2:3 | 13–25 | para ustedes | n57001003002 | 1:3!2 | full | — |
| 2:4 | 26–37 | de parte de | n57001003005 | 1:3!5 | full | — |
| 2:5 | 38–42 | Dios | n57001003006 | 1:3!6 | full | — |
| 2:6 | 44–51 | nuestro | n57001003008 | 1:3!8 | full | — |
| 2:7 | 52–57 | Padre | n57001003007 | 1:3!7 | full | — |
| 2:8 | 59–60 | y | n57001003009 | 1:3!9 | full | — |
| 2:9 | 61–70 | del Señor | n57001003010 | 1:3!10 | full | — |
| 2:10 | 71–76 | Jesús | n57001003011 | 1:3!11 | full | — |
| 2:11 | 79–81 | el | n57001003012 | 1:3!12 | full | 1:3!12 |
| 2:12 | 83–89 | Cristo | n57001003012 | 1:3!12 | full | 1:3!12 |

### Filemón 1:4

| Unit | Span | Spanish | TR IDs | Native keys | Coverage | Shared native keys |
|---|---|---|---|---|---|---|
| 3:0 | 0–11 | Doy gracias | n57001004001 | 1:4!1 | full | — |
| 3:1 | 12–19 | siempre | n57001004005 | 1:4!5 | full | — |
| 3:2 | 20–21 | a | n57001004002 | 1:4!2 | full | — |
| 3:3 | 22–24 | mi | n57001004004 | 1:4!4 | full | — |
| 3:4 | 25–29 | Dios | n57001004003 | 1:4!3 | full | — |
| 3:5 | 31–39 | haciendo | n57001004008 | 1:4!8 | full | — |
| 3:6 | 40–47 | mención | n57001004006 | 1:4!6 | full | — |
| 3:7 | 48–53 | de ti | n57001004007 | 1:4!7 | full | — |
| 3:8 | 54–56 | en | n57001004009 | 1:4!9 | full | — |
| 3:9 | 57–60 | mis | n57001004010, n57001004012 | 1:4!10, 1:4!12 | full | — |
| 3:10 | 61–70 | oraciones | n57001004011 | 1:4!11 | full | — |

### Filemón 1:5

| Unit | Span | Spanish | TR IDs | Native keys | Coverage | Shared native keys |
|---|---|---|---|---|---|---|
| 4:0 | 0–9 | al oír de | n57001005001 | 1:5!1 | full | 1:5!1 |
| 4:1 | 10–12 | tu | n57001005002, n57001005003 | 1:5!2, 1:5!3 | full | — |
| 4:2 | 13–17 | amor | n57001005004 | 1:5!4 | full | — |
| 4:3 | 18–19 | y | n57001005005 | 1:5!5 | full | — |
| 4:4 | 20–22 | de | n57001005001 | 1:5!1 | full | 1:5!1 |
| 4:5 | 23–25 | la | n57001005006 | 1:5!6 | full | — |
| 4:6 | 26–28 | fe | n57001005007 | 1:5!7 | full | — |
| 4:7 | 29–32 | que | n57001005008 | 1:5!8 | full | — |
| 4:8 | 33–39 | tienes | n57001005009 | 1:5!9 | full | — |
| 4:9 | 40–45 | hacia | n57001005010 | 1:5!10 | full | — |
| 4:10 | 46–48 | el | n57001005011 | 1:5!11 | full | — |
| 4:11 | 49–54 | Señor | n57001005012 | 1:5!12 | full | — |
| 4:12 | 55–60 | Jesús | n57001005013 | 1:5!13 | full | — |
| 4:13 | 61–62 | y | n57001005014 | 1:5!14 | full | — |
| 4:14 | 63–68 | hacia | n57001005015 | 1:5!15 | full | — |
| 4:15 | 69–74 | todos | n57001005016 | 1:5!16 | full | — |
| 4:16 | 75–78 | los | n57001005017 | 1:5!17 | full | — |
| 4:17 | 79–85 | santos | n57001005018 | 1:5!18 | full | — |

### Filemón 1:6

| Unit | Span | Spanish | TR IDs | Native keys | Coverage | Shared native keys |
|---|---|---|---|---|---|---|
| 5:0 | 0–8 | para que | n57001006001 | 1:6!1 | full | — |
| 5:1 | 9–11 | la | n57001006002 | 1:6!2 | full | — |
| 5:2 | 12–20 | comunión | n57001006003 | 1:6!3 | full | — |
| 5:3 | 21–23 | de | n57001006004 | 1:6!4 | full | — |
| 5:4 | 24–26 | tu | n57001006006 | 1:6!6 | full | — |
| 5:5 | 27–29 | fe | n57001006005 | 1:6!5 | full | — |
| 5:6 | 30–33 | sea | n57001006008 | 1:6!8 | full | — |
| 5:7 | 34–40 | eficaz | n57001006007 | 1:6!7 | full | — |
| 5:8 | 41–43 | en | n57001006009 | 1:6!9 | full | — |
| 5:9 | 44–59 | el conocimiento | n57001006010 | 1:6!10 | full | — |
| 5:10 | 60–67 | de todo | n57001006011 | 1:6!11 | full | — |
| 5:11 | 68–76 | lo bueno | n57001006012 | 1:6!12 | full | — |
| 5:12 | 77–80 | que | n57001006013 | 1:6!13 | full | — |
| 5:13 | 81–87 | hay en | n57001006014 | 1:6!14 | full | — |
| 5:14 | 88–96 | nosotros | n57001006015 | — | absent | — |
| 5:15 | 97–102 | hacia | n57001006016 | 1:6!16 | full | — |
| 5:16 | 103–109 | Cristo | n57001006017 | 1:6!17 | full | — |
| 5:17 | 110–115 | Jesús | n57001006018 | — | absent | — |

### Filemón 1:7

| Unit | Span | Spanish | TR IDs | Native keys | Coverage | Shared native keys |
|---|---|---|---|---|---|---|
| 6:0 | 0–4 | Pues | n57001007002 | 1:7!2 | full | — |
| 6:1 | 5–12 | tenemos | n57001007003 | — | absent | — |
| 6:2 | 13–18 | mucha | n57001007004 | 1:7!3 | full | — |
| 6:3 | 19–26 | alegría | n57001007001 | 1:7!1 | full | — |
| 6:4 | 27–28 | y | n57001007005 | 1:7!5 | full | — |
| 6:5 | 29–37 | consuelo | n57001007006 | 1:7!6 | full | — |
| 6:6 | 38–41 | por | n57001007007 | 1:7!7 | full | — |
| 6:7 | 42–44 | tu | n57001007008, n57001007010 | 1:7!8, 1:7!10 | full | — |
| 6:8 | 45–49 | amor | n57001007009 | 1:7!9 | full | — |
| 6:9 | 51–57 | porque | n57001007011 | 1:7!11 | full | — |
| 6:10 | 58–61 | las | n57001007012 | 1:7!12 | full | — |
| 6:11 | 62–70 | entrañas | n57001007013 | 1:7!13 | full | — |
| 6:12 | 71–77 | de los | n57001007014 | 1:7!14 | full | — |
| 6:13 | 78–84 | santos | n57001007015 | 1:7!15 | full | — |
| 6:14 | 85–106 | han recibido descanso | n57001007016 | 1:7!16 | full | — |
| 6:15 | 107–119 | por medio de | n57001007017 | 1:7!17 | full | — |
| 6:16 | 120–122 | ti | n57001007018 | 1:7!18 | full | — |
| 6:17 | 124–131 | hermano | n57001007019 | 1:7!19 | full | — |

### Filemón 1:8

| Unit | Span | Spanish | TR IDs | Native keys | Coverage | Shared native keys |
|---|---|---|---|---|---|---|
| 7:0 | 0–7 | Por eso | n57001008001 | 1:8!1 | full | — |
| 7:1 | 9–21 | aunque tengo | n57001008006 | 1:8!6 | full | — |
| 7:2 | 22–27 | mucha | n57001008002 | 1:8!2 | full | — |
| 7:3 | 28–37 | confianza | n57001008005 | 1:8!5 | full | — |
| 7:4 | 38–40 | en | n57001008003 | 1:8!3 | full | — |
| 7:5 | 41–47 | Cristo | n57001008004 | 1:8!4 | full | — |
| 7:6 | 48–62 | para ordenarte | n57001008007, n57001008008 | 1:8!7, 1:8!8 | full | — |
| 7:7 | 63–69 | lo que | n57001008009 | 1:8!9 | full | — |
| 7:8 | 70–81 | corresponde | n57001008010 | 1:8!10 | full | — |

### Filemón 1:9

| Unit | Span | Spanish | TR IDs | Native keys | Coverage | Shared native keys |
|---|---|---|---|---|---|---|
| 8:0 | 0–8 | por amor | n57001009001, n57001009002, n57001009003 | 1:9!1, 1:9!2, 1:9!3 | full | — |
| 8:1 | 10–18 | más bien | n57001009004 | 1:9!4 | full | — |
| 8:2 | 19–29 | te exhorto | n57001009005 | 1:9!5 | full | — |
| 8:3 | 31–50 | siendo tal como soy | n57001009006, n57001009007, n57001009008 | 1:9!6, 1:9!7, 1:9!8 | full | — |
| 8:4 | 52–57 | Pablo | n57001009009 | 1:9!9 | full | — |
| 8:5 | 59–66 | anciano | n57001009010 | 1:9!10 | full | — |
| 8:6 | 68–69 | y | n57001009012 | 1:9!12 | full | — |
| 8:7 | 70–75 | ahora | n57001009011 | 1:9!11 | full | — |
| 8:8 | 76–83 | también | n57001009013 | 1:9!13 | full | — |
| 8:9 | 84–94 | prisionero | n57001009014 | 1:9!14 | full | — |
| 8:10 | 95–104 | de Cristo | n57001009015 | 1:9!16 | full | — |
| 8:11 | 105–110 | Jesús | n57001009016 | 1:9!15 | full | — |

### Filemón 1:10

| Unit | Span | Spanish | TR IDs | Native keys | Coverage | Shared native keys |
|---|---|---|---|---|---|---|
| 9:0 | 0–2 | Te | n57001010002 | 1:10!2 | full | — |
| 9:1 | 3–8 | ruego | n57001010001 | 1:10!1 | full | — |
| 9:2 | 9–12 | por | n57001010003 | 1:10!3 | full | — |
| 9:3 | 13–15 | mi | n57001010004, n57001010005 | 1:10!4, 1:10!5 | full | — |
| 9:4 | 16–20 | hijo | n57001010006 | 1:10!6 | full | — |
| 9:5 | 21–28 | Onésimo | n57001010013 | 1:10!12 | full | — |
| 9:6 | 30–37 | a quien | n57001010007 | 1:10!7 | full | — |
| 9:7 | 38–46 | engendré | n57001010008 | 1:10!8 | full | — |
| 9:8 | 47–49 | en | n57001010009 | 1:10!9 | full | — |
| 9:9 | 50–53 | mis | n57001010010, n57001010012 | 1:10!10 | partial | — |
| 9:10 | 54–61 | cadenas | n57001010011 | 1:10!11 | full | — |

### Filemón 1:11

| Unit | Span | Spanish | TR IDs | Native keys | Coverage | Shared native keys |
|---|---|---|---|---|---|---|
| 10:0 | 0–6 | El que | n57001011001 | 1:11!1 | full | — |
| 10:1 | 7–12 | antes | n57001011002 | 1:11!2 | full | — |
| 10:2 | 14–17 | era | n57001011004 | 1:11!4 | full | 1:11!4 |
| 10:3 | 19–25 | inútil | n57001011004 | 1:11!4 | full | 1:11!4 |
| 10:4 | 26–33 | para ti | n57001011003 | 1:11!3 | full | — |
| 10:5 | 35–39 | pero | n57001011006 | 1:11!6 | full | — |
| 10:6 | 40–45 | ahora | n57001011005 | 1:11!5 | full | — |
| 10:7 | 47–49 | es | n57001011010 | 1:11!10 | full | 1:11!10 |
| 10:8 | 51–55 | útil | n57001011010 | 1:11!10 | full | 1:11!10 |
| 10:9 | 56–63 | para ti | n57001011007 | 1:11!7 | full | — |
| 10:10 | 64–65 | y | n57001011008 | 1:11!8 | full | — |
| 10:11 | 66–73 | para mí | n57001011009 | 1:11!9 | full | — |
| 10:12 | 75–82 | a quien | n57001011011 | — | absent | — |
| 10:13 | 83–98 | envié de vuelta | n57001011012 | — | absent | — |

### Filemón 1:12

| Unit | Span | Spanish | TR IDs | Native keys | Coverage | Shared native keys |
|---|---|---|---|---|---|---|
| 11:0 | 0–1 | Y | n57001012002 | — | absent | — |
| 11:1 | 2–4 | tú | n57001012001 | — | absent | — |
| 11:2 | 6–14 | recíbelo | n57001012009, n57001012003 | 1:12!4 | partial | — |
| 11:3 | 16–24 | es decir | n57001012004, n57001012005 | 1:12!5, 1:12!6 | full | — |
| 11:4 | 26–29 | mis | n57001012006, n57001012007 | 1:12!7, 1:12!8 | full | — |
| 11:5 | 30–38 | entrañas | n57001012008 | 1:12!9 | full | — |

### Filemón 1:13

| Unit | Span | Spanish | TR IDs | Native keys | Coverage | Shared native keys |
|---|---|---|---|---|---|---|
| 12:0 | 0–7 | A quien | n57001013001 | 1:13!1 | full | — |
| 12:1 | 8–10 | yo | n57001013002 | 1:13!2 | full | — |
| 12:2 | 11–18 | deseaba | n57001013003 | 1:13!3 | full | — |
| 12:3 | 19–26 | retener | n57001013006 | 1:13!6 | full | — |
| 12:4 | 27–34 | junto a | n57001013004 | 1:13!4 | full | — |
| 12:5 | 35–37 | mí | n57001013005 | 1:13!5 | full | — |
| 12:6 | 39–47 | para que | n57001013007 | 1:13!7 | full | — |
| 12:7 | 48–51 | por | n57001013008 | 1:13!8 | full | — |
| 12:8 | 52–54 | ti | n57001013009 | 1:13!9 | full | — |
| 12:9 | 55–57 | me | n57001013011 | 1:13!10 | full | — |
| 12:10 | 58–66 | sirviera | n57001013010 | 1:13!11 | full | — |
| 12:11 | 67–69 | en | n57001013012 | 1:13!12 | full | — |
| 12:12 | 70–73 | las | n57001013013 | 1:13!13 | full | — |
| 12:13 | 74–81 | cadenas | n57001013014 | 1:13!14 | full | — |
| 12:14 | 82–85 | del | n57001013015 | 1:13!15 | full | — |
| 12:15 | 86–95 | evangelio | n57001013016 | 1:13!16 | full | — |

### Filemón 1:14

| Unit | Span | Spanish | TR IDs | Native keys | Coverage | Shared native keys |
|---|---|---|---|---|---|---|
| 13:0 | 0–4 | Pero | n57001014002 | 1:14!2 | full | — |
| 13:1 | 5–7 | no | n57001014006 | 1:14!6 | full | 1:14!6 |
| 13:2 | 8–13 | quise | n57001014007 | 1:14!7 | full | — |
| 13:3 | 14–19 | hacer | n57001014008 | 1:14!8 | full | — |
| 13:4 | 20–24 | nada | n57001014006 | 1:14!6 | full | 1:14!6 |
| 13:5 | 25–28 | sin | n57001014001 | 1:14!1 | full | — |
| 13:6 | 29–31 | tu | n57001014003, n57001014004 | 1:14!3, 1:14!4 | full | — |
| 13:7 | 32–46 | consentimiento | n57001014005 | 1:14!5 | full | — |
| 13:8 | 48–56 | para que | n57001014009 | 1:14!9 | full | — |
| 13:9 | 57–59 | tu | n57001014014, n57001014016 | 1:14!14, 1:14!16 | full | — |
| 13:10 | 60–65 | favor | n57001014015 | 1:14!15 | full | — |
| 13:11 | 66–68 | no | n57001014010 | 1:14!10 | full | — |
| 13:12 | 69–74 | fuera | n57001014017 | 1:14!17 | full | — |
| 13:13 | 75–79 | como | n57001014011 | 1:14!11 | full | — |
| 13:14 | 80–83 | por | n57001014012 | 1:14!12 | full | — |
| 13:15 | 84–94 | obligación | n57001014013 | 1:14!13 | full | — |
| 13:16 | 96–100 | sino | n57001014018 | 1:14!18 | full | — |
| 13:17 | 101–118 | de buena voluntad | n57001014019, n57001014020 | 1:14!19, 1:14!20 | full | — |

### Filemón 1:15

| Unit | Span | Spanish | TR IDs | Native keys | Coverage | Shared native keys |
|---|---|---|---|---|---|---|
| 14:0 | 0–4 | Pues | n57001015002 | 1:15!2 | full | — |
| 14:1 | 5–10 | quizá | n57001015001 | 1:15!1 | full | — |
| 14:2 | 11–14 | por | n57001015003 | 1:15!3 | full | — |
| 14:3 | 15–19 | esto | n57001015004 | 1:15!4 | full | — |
| 14:4 | 20–32 | fue separado | n57001015005 | 1:15!5 | full | — |
| 14:5 | 33–36 | por | n57001015006 | 1:15!6 | full | — |
| 14:6 | 37–46 | un tiempo | n57001015007 | 1:15!7 | full | — |
| 14:7 | 48–56 | para que | n57001015008 | 1:15!8 | full | — |
| 14:8 | 57–59 | lo | n57001015010 | 1:15!10 | full | — |
| 14:9 | 60–68 | tuvieras | n57001015011 | 1:15!11 | full | — |
| 14:10 | 69–81 | para siempre | n57001015009 | 1:15!9 | full | — |

### Filemón 1:16

| Unit | Span | Spanish | TR IDs | Native keys | Coverage | Shared native keys |
|---|---|---|---|---|---|---|
| 15:0 | 0–5 | Ya no | n57001016001 | 1:16!1 | full | — |
| 15:1 | 6–10 | como | n57001016002 | 1:16!2 | full | — |
| 15:2 | 11–18 | esclavo | n57001016003 | 1:16!3 | full | — |
| 15:3 | 20–24 | sino | n57001016004 | — | absent | — |
| 15:4 | 25–32 | más que | n57001016005 | 1:16!5 | full | — |
| 15:5 | 33–40 | esclavo | n57001016006 | 1:16!6 | full | — |
| 15:6 | 42–52 | un hermano | n57001016007 | 1:16!7 | full | — |
| 15:7 | 53–58 | amado | n57001016008 | 1:16!8 | full | — |
| 15:8 | 60–73 | especialmente | n57001016009 | 1:16!9 | full | — |
| 15:9 | 74–81 | para mí | n57001016010 | 1:16!10 | full | — |
| 15:10 | 83–87 | pero | n57001016012 | 1:16!12 | full | — |
| 15:11 | 89–95 | cuánto | n57001016011 | 1:16!11 | full | — |
| 15:12 | 96–99 | más | n57001016013 | 1:16!13 | full | — |
| 15:13 | 100–107 | para ti | n57001016014 | 1:16!14 | full | — |
| 15:14 | 109–114 | tanto | n57001016015 | 1:16!15 | full | — |
| 15:15 | 115–117 | en | n57001016016 | 1:16!16 | full | — |
| 15:16 | 118–126 | la carne | n57001016017 | 1:16!17 | full | — |
| 15:17 | 127–131 | como | n57001016018 | 1:16!18 | full | — |
| 15:18 | 132–134 | en | n57001016019 | 1:16!19 | full | — |
| 15:19 | 135–143 | el Señor | n57001016020 | 1:16!20 | full | — |

### Filemón 1:17

| Unit | Span | Spanish | TR IDs | Native keys | Coverage | Shared native keys |
|---|---|---|---|---|---|---|
| 16:0 | 0–9 | Por tanto | n57001017002 | 1:17!2 | full | — |
| 16:1 | 11–13 | si | n57001017001 | 1:17!1 | full | — |
| 16:2 | 14–16 | me | n57001017003 | — | absent | — |
| 16:3 | 17–27 | consideras | n57001017004 | 1:17!4 | full | — |
| 16:4 | 28–37 | compañero | n57001017005 | 1:17!5 | full | — |
| 16:5 | 39–47 | recíbelo | n57001017006, n57001017007 | 1:17!6, 1:17!7 | full | — |
| 16:6 | 48–52 | como | n57001017008 | 1:17!8 | full | — |
| 16:7 | 53–57 | a mí | n57001017009 | 1:17!9 | full | — |

### Filemón 1:18

| Unit | Span | Spanish | TR IDs | Native keys | Coverage | Shared native keys |
|---|---|---|---|---|---|---|
| 17:0 | 0–4 | Pero | n57001018002 | 1:18!2 | full | — |
| 17:1 | 5–7 | si | n57001018001 | 1:18!1 | full | — |
| 17:2 | 8–10 | te | n57001018005 | 1:18!5 | full | 1:18!5 |
| 17:3 | 11–20 | perjudicó | n57001018004 | 1:18!4 | full | — |
| 17:4 | 21–28 | en algo | n57001018003 | 1:18!3 | full | — |
| 17:5 | 29–30 | o | n57001018006 | 1:18!6 | full | — |
| 17:6 | 31–33 | te | n57001018005 | 1:18!5 | full | 1:18!5 |
| 17:7 | 34–38 | debe | n57001018007 | 1:18!7 | full | — |
| 17:8 | 40–45 | carga | n57001018010 | — | absent | — |
| 17:9 | 46–50 | esto | n57001018008 | 1:18!8 | full | — |
| 17:10 | 51–62 | a mi cuenta | n57001018009, n57001018010 | 1:18!9 | partial | — |

### Filemón 1:19

| Unit | Span | Spanish | TR IDs | Native keys | Coverage | Shared native keys |
|---|---|---|---|---|---|---|
| 18:0 | 0–2 | Yo | n57001019001 | 1:19!1 | full | — |
| 18:1 | 4–9 | Pablo | n57001019002 | 1:19!2 | full | — |
| 18:2 | 11–18 | escribí | n57001019003 | 1:19!3 | full | — |
| 18:3 | 19–22 | con | n57001019006 | 1:19!6 | full | 1:19!6 |
| 18:4 | 23–32 | mi propia | n57001019004, n57001019005 | 1:19!4, 1:19!5 | full | — |
| 18:5 | 33–37 | mano | n57001019006 | 1:19!6 | full | 1:19!6 |
| 18:6 | 39–41 | yo | n57001019007 | 1:19!7 | full | — |
| 18:7 | 42–48 | pagaré | n57001019008 | 1:19!8 | full | — |
| 18:8 | 50–54 | para | n57001019009 | 1:19!9 | full | — |
| 18:9 | 55–57 | no | n57001019010 | 1:19!10 | full | — |
| 18:10 | 58–65 | decirte | n57001019011, n57001019012 | 1:19!11, 1:19!12 | full | — |
| 18:11 | 66–69 | que | n57001019013 | 1:19!13 | full | — |
| 18:12 | 71–77 | además | n57001019017 | 1:19!17 | full | 1:19!17 |
| 18:13 | 79–81 | me | n57001019016 | 1:19!16 | full | — |
| 18:14 | 82–87 | debes | n57001019017 | 1:19!17 | full | 1:19!17 |
| 18:15 | 88–95 | incluso | n57001019014 | 1:19!14 | full | — |
| 18:16 | 96–106 | a ti mismo | n57001019015 | 1:19!15 | full | — |

### Filemón 1:20

| Unit | Span | Spanish | TR IDs | Native keys | Coverage | Shared native keys |
|---|---|---|---|---|---|---|
| 19:0 | 0–2 | Sí | n57001020001 | 1:20!1 | full | — |
| 19:1 | 4–11 | hermano | n57001020002 | 1:20!2 | full | — |
| 19:2 | 13–18 | ojalá | n57001020005 | 1:20!5 | full | 1:20!5 |
| 19:3 | 19–21 | yo | n57001020003 | 1:20!3 | full | — |
| 19:4 | 22–34 | me beneficie | n57001020005 | 1:20!5 | full | 1:20!5 |
| 19:5 | 35–40 | de ti | n57001020004 | 1:20!4 | full | — |
| 19:6 | 41–43 | en | n57001020006 | 1:20!6 | full | — |
| 19:7 | 44–52 | el Señor | n57001020007 | 1:20!7 | full | — |
| 19:8 | 54–67 | da descanso a | n57001020008 | 1:20!8 | full | — |
| 19:9 | 68–71 | mis | n57001020009, n57001020010 | 1:20!9, 1:20!10 | full | — |
| 19:10 | 72–80 | entrañas | n57001020011 | 1:20!11 | full | — |
| 19:11 | 81–83 | en | n57001020012 | 1:20!12 | full | — |
| 19:12 | 84–92 | el Señor | n57001020013 | — | absent | — |

### Filemón 1:21

| Unit | Span | Spanish | TR IDs | Native keys | Coverage | Shared native keys |
|---|---|---|---|---|---|---|
| 20:0 | 0–8 | Confiado | n57001021001 | 1:21!1 | full | — |
| 20:1 | 9–11 | en | n57001021003 | 1:21!3 | full | 1:21!3 |
| 20:2 | 12–14 | tu | n57001021002, n57001021004 | 1:21!2, 1:21!4 | full | — |
| 20:3 | 15–25 | obediencia | n57001021003 | 1:21!3 | full | 1:21!3 |
| 20:4 | 27–29 | te | n57001021006 | 1:21!6 | full | — |
| 20:5 | 30–37 | escribí | n57001021005 | 1:21!5 | full | — |
| 20:6 | 39–47 | sabiendo | n57001021007 | 1:21!7 | full | — |
| 20:7 | 48–51 | que | n57001021008 | 1:21!8 | full | — |
| 20:8 | 52–57 | harás | n57001021013 | 1:21!13 | full | — |
| 20:9 | 58–65 | incluso | n57001021009 | 1:21!9 | full | — |
| 20:10 | 66–72 | más de | n57001021010 | 1:21!10 | full | — |
| 20:11 | 73–79 | lo que | n57001021011 | — | absent | — |
| 20:12 | 80–84 | digo | n57001021012 | 1:21!12 | full | — |

### Filemón 1:22

| Unit | Span | Spanish | TR IDs | Native keys | Coverage | Shared native keys |
|---|---|---|---|---|---|---|
| 21:0 | 0–1 | Y | n57001022002 | 1:22!2 | full | — |
| 21:1 | 2–17 | al mismo tiempo | n57001022001 | 1:22!1 | full | — |
| 21:2 | 18–25 | prepara | n57001022004 | 1:22!4 | full | — |
| 21:3 | 26–33 | también | n57001022003 | 1:22!3 | full | — |
| 21:4 | 34–43 | hospedaje | n57001022006 | 1:22!6 | full | — |
| 21:5 | 44–51 | para mí | n57001022005 | 1:22!5 | full | — |
| 21:6 | 53–57 | pues | n57001022008 | 1:22!8 | full | — |
| 21:7 | 58–64 | espero | n57001022007 | 1:22!7 | full | — |
| 21:8 | 65–68 | que | n57001022009 | 1:22!9 | full | — |
| 21:9 | 70–82 | por medio de | n57001022010 | 1:22!10 | full | — |
| 21:10 | 83–86 | las | n57001022011 | 1:22!11 | full | — |
| 21:11 | 87–96 | oraciones | n57001022012 | 1:22!12 | full | — |
| 21:12 | 97–107 | de ustedes | n57001022013 | 1:22!13 | full | — |
| 21:13 | 109–122 | sea concedido | n57001022014 | 1:22!14 | full | — |
| 21:14 | 123–132 | a ustedes | n57001022015 | 1:22!15 | full | — |

### Filemón 1:23

| Unit | Span | Spanish | TR IDs | Native keys | Coverage | Shared native keys |
|---|---|---|---|---|---|---|
| 22:0 | 0–2 | Te | n57001023002 | 1:23!2 | full | — |
| 22:1 | 3–10 | saludan | n57001023001 | — | absent | — |
| 22:2 | 11–18 | Epafras | n57001023003 | 1:23!3 | full | — |
| 22:3 | 20–22 | mi | n57001023004, n57001023006 | 1:23!4, 1:23!6 | full | — |
| 22:4 | 23–43 | compañero de prisión | n57001023005 | 1:23!5 | full | — |
| 22:5 | 44–46 | en | n57001023007 | 1:23!7 | full | — |
| 22:6 | 47–53 | Cristo | n57001023008 | 1:23!8 | full | — |
| 22:7 | 54–59 | Jesús | n57001023009 | 1:23!9 | full | — |

### Filemón 1:24

| Unit | Span | Spanish | TR IDs | Native keys | Coverage | Shared native keys |
|---|---|---|---|---|---|---|
| 23:0 | 0–6 | Marcos | n57001024001 | 1:24!1 | full | — |
| 23:1 | 8–17 | Aristarco | n57001024002 | 1:24!2 | full | — |
| 23:2 | 19–24 | Demas | n57001024003 | 1:24!3 | full | — |
| 23:3 | 26–31 | Lucas | n57001024004 | 1:24!4 | full | — |
| 23:4 | 33–36 | mis | n57001024005, n57001024007 | 1:24!5, 1:24!7 | full | — |
| 23:5 | 37–50 | colaboradores | n57001024006 | 1:24!6 | full | — |

### Filemón 1:25

| Unit | Span | Spanish | TR IDs | Native keys | Coverage | Shared native keys |
|---|---|---|---|---|---|---|
| 24:0 | 0–2 | La | n57001025001 | 1:25!1 | full | — |
| 24:1 | 3–9 | gracia | n57001025002 | 1:25!2 | full | 1:25!2 |
| 24:2 | 10–12 | de | n57001025003 | 1:25!3 | full | — |
| 24:3 | 13–20 | nuestro | n57001025005 | — | absent | — |
| 24:4 | 21–26 | Señor | n57001025004 | 1:25!4 | full | — |
| 24:5 | 27–32 | Jesús | n57001025006 | 1:25!5 | full | — |
| 24:6 | 35–37 | el | n57001025007 | 1:25!6 | full | 1:25!6 |
| 24:7 | 39–45 | Cristo | n57001025007 | 1:25!6 | full | 1:25!6 |
| 24:8 | 48–52 | esté | n57001025002, n57001025008 | 1:25!2, 1:25!7 | full | 1:25!2, 1:25!7 |
| 24:9 | 54–57 | con | n57001025002, n57001025008 | 1:25!2, 1:25!7 | full | 1:25!2, 1:25!7 |
| 24:10 | 58–60 | el | n57001025009 | 1:25!8 | full | — |
| 24:11 | 61–69 | espíritu | n57001025010 | 1:25!9 | full | — |
| 24:12 | 70–80 | de ustedes | n57001025011 | 1:25!10 | full | — |
| 24:13 | 82–86 | Amén | n57001025012 | — | absent | — |

## Native index in SBLGNT order

Group paths run from root to immediate parent. The XML ID also identifies the verified native token row. For spelling and lemma use that row and the pinned XML word. TR IDs belong to a separate inventory.

| Key | XML and native ID | LPF units | Group path | XML morph | Published | Separate features | Word labels |
|---|---|---|---|---|---|---|---|
| 1:1!1 | n57001001001 | 0:0 | g1 → g2 → g3 | N-NSM | N-----NSM- | — | class=noun, type=proper |
| 1:1!2 | n57001001002 | 0:1 | g1 → g2 → g3 → g4 | N-NSM | N-----NSM- | — | class=noun, type=common |
| 1:1!3 | n57001001003 | 0:2 | g1 → g2 → g3 → g4 → g5 | N-GSM | N-----GSM- | — | class=noun, type=proper |
| 1:1!4 | n57001001004 | 0:3 | g1 → g2 → g3 → g4 → g5 | N-GSM | N-----GSM- | — | class=noun, type=proper, junction=apposition |
| 1:1!5 | n57001001005 | 0:4 | g1 → g2 → g6 | CONJ | C--------- | — | class=conj |
| 1:1!6 | n57001001006 | 0:5 | g1 → g2 → g6 → g7 | N-NSM | N-----NSM- | — | class=noun, type=proper |
| 1:1!7 | n57001001007 | 0:6 | g1 → g2 → g6 → g7 → g8 | T-NSM | RA----NSM- | — | class=det |
| 1:1!8 | n57001001008 | 0:7 | g1 → g2 → g6 → g7 → g8 | N-NSM | N-----NSM- | — | class=noun, type=common |
| 1:1!9 | n57001001009 | 0:8 | g1 → g9 → g10 | N-DSM | N-----DSM- | — | class=noun, type=proper |
| 1:1!10 | n57001001010 | 0:9 | g1 → g9 → g10 → g11 | T-DSM | RA----DSM- | — | class=det |
| 1:1!11 | n57001001011 | 0:10 | g1 → g9 → g10 → g11 → g12 → g13 | A-DSM | A-----DSM- | — | class=adj |
| 1:1!12 | n57001001012 | 0:11 | g1 → g9 → g10 → g11 → g12 → g13 → g14 | CONJ | C--------- | — | class=conj |
| 1:1!13 | n57001001013 | 0:12 | g1 → g9 → g10 → g11 → g12 → g13 → g14 | A-DSM | A-----DSM- | — | class=adj |
| 1:1!14 | n57001001014 | 0:13 | g1 → g9 → g10 → g11 → g12 | P-1GP | RP----GP-- | pronoun person 1 | class=pron, type=personal, referent=n57001001001 n57001001006 |
| 1:2!1 | n57001002001 | 1:0 | g1 → g9 → g15 | CONJ | C--------- | — | class=conj |
| 1:2!2 | n57001002002 | 1:1 | g1 → g9 → g15 → g16 | N-DSF | N-----DSF- | — | class=noun, type=proper |
| 1:2!3 | n57001002003 | 1:2 | g1 → g9 → g15 → g16 → g17 | T-DSF | RA----DSF- | — | class=det |
| 1:2!4 | n57001002004 | — | g1 → g9 → g15 → g16 → g17 | N-DSF | N-----DSF- | — | class=noun, type=common |
| 1:2!5 | n57001002005 | 1:4 | g1 → g9 → g18 | CONJ | C--------- | — | class=conj |
| 1:2!6 | n57001002006 | 1:5 | g1 → g9 → g18 → g19 | N-DSM | N-----DSM- | — | class=noun, type=proper |
| 1:2!7 | n57001002007 | 1:6 | g1 → g9 → g18 → g19 → g20 | T-DSM | RA----DSM- | — | class=det |
| 1:2!8 | n57001002008 | 1:7 | g1 → g9 → g18 → g19 → g20 → g21 | N-DSM | N-----DSM- | — | class=noun, type=common |
| 1:2!9 | n57001002009 | 1:6 | g1 → g9 → g18 → g19 → g20 → g21 | P-1GP | RP----GP-- | pronoun person 1 | class=pron, type=personal, referent=n57001001001 n57001001006 |
| 1:2!10 | n57001002010 | 1:8 | g1 → g9 → g22 | CONJ | C--------- | — | class=conj |
| 1:2!11 | n57001002011 | 1:9 | g1 → g9 → g22 → g23 | T-DSF | RA----DSF- | — | class=det |
| 1:2!12 | n57001002012 | 1:11 | g1 → g9 → g22 → g23 → g24 → g25 | PREP | P--------- | — | class=prep |
| 1:2!13 | n57001002013 | 1:13 | g1 → g9 → g22 → g23 → g24 → g25 → g26 | N-ASM | N-----ASM- | — | class=noun, type=common |
| 1:2!14 | n57001002014 | 1:12 | g1 → g9 → g22 → g23 → g24 → g25 → g26 | P-2GS | RP----GS-- | pronoun person 2 | class=pron, type=personal, referent=n57001001009 |
| 1:2!15 | n57001002015 | 1:10 | g1 → g9 → g22 → g23 → g24 | N-DSF | N-----DSF- | — | class=noun, type=common |
| 1:3!1 | n57001003001 | 2:0 | g27 → g28 | N-NSF | N-----NSF- | — | class=noun, type=common |
| 1:3!2 | n57001003002 | 2:3 | g27 | P-2DP | RP----DP-- | pronoun person 2 | role=io, class=pron, type=personal, discontinuous=true, referent=n57001001009 n57001002002 n57001002006 n57001002015 |
| 1:3!3 | n57001003003 | 2:1 | g27 → g28 → g29 | CONJ | C--------- | — | class=conj |
| 1:3!4 | n57001003004 | 2:2 | g27 → g28 → g29 | N-NSF | N-----NSF- | — | class=noun, type=common |
| 1:3!5 | n57001003005 | 2:4 | g27 → g30 | PREP | P--------- | — | class=prep |
| 1:3!6 | n57001003006 | 2:5 | g27 → g30 → g31 → g32 | N-GSM | N-----GSM- | — | class=noun, type=common |
| 1:3!7 | n57001003007 | 2:7 | g27 → g30 → g31 → g32 → g33 | N-GSM | N-----GSM- | — | class=noun, type=common |
| 1:3!8 | n57001003008 | 2:6 | g27 → g30 → g31 → g32 → g33 | P-1GP | RP----GP-- | pronoun person 1 | class=pron, type=personal, referent=n57001001001 n57001001006 n57001001009 n57001002002 n57001002006 n57001002015 |
| 1:3!9 | n57001003009 | 2:8 | g27 → g30 → g31 → g34 | CONJ | C--------- | — | class=conj |
| 1:3!10 | n57001003010 | 2:9 | g27 → g30 → g31 → g34 → g35 | N-GSM | N-----GSM- | — | class=noun, type=common |
| 1:3!11 | n57001003011 | 2:10 | g27 → g30 → g31 → g34 → g35 → g36 | N-GSM | N-----GSM- | — | class=noun, type=proper |
| 1:3!12 | n57001003012 | 2:11, 2:12 | g27 → g30 → g31 → g34 → g35 → g36 | N-GSM | N-----GSM- | — | class=noun, type=proper, junction=apposition |
| 1:4!1 | n57001004001 | 3:0 | g37 | V-PAI-1S | V-1PAI-S-- | — | role=v, class=verb, frame=A0:n57001001001 A1:n57001004003, subjref=n57001001001 |
| 1:4!2 | n57001004002 | 3:2 | g37 → g38 | T-DSM | RA----DSM- | — | class=det |
| 1:4!3 | n57001004003 | 3:4 | g37 → g38 → g39 | N-DSM | N-----DSM- | — | class=noun, type=common |
| 1:4!4 | n57001004004 | 3:3 | g37 → g38 → g39 | P-1GS | RP----GS-- | pronoun person 1 | class=pron, type=personal, referent=n57001001001 |
| 1:4!5 | n57001004005 | 3:1 | g37 | ADV | D--------- | — | role=adv, class=adv |
| 1:4!6 | n57001004006 | 3:6 | g37 → g40 → g41 | N-ASF | N-----ASF- | — | class=noun, type=common |
| 1:4!7 | n57001004007 | 3:7 | g37 → g40 → g41 | P-2GS | RP----GS-- | pronoun person 2 | class=pron, type=personal, referent=n57001001009 |
| 1:4!8 | n57001004008 | 3:5 | g37 → g40 | V-PMP-NSM | V--PMPNSM- | — | role=v, class=verb, frame=A0:n57001001001 A1:n57001004006, subjref=n57001001001 |
| 1:4!9 | n57001004009 | 3:8 | g37 → g40 → g42 | PREP | P--------- | — | class=prep |
| 1:4!10 | n57001004010 | 3:9 | g37 → g40 → g42 → g43 | T-GPF | RA----GPF- | — | class=det |
| 1:4!11 | n57001004011 | 3:10 | g37 → g40 → g42 → g43 → g44 | N-GPF | N-----GPF- | — | class=noun, type=common |
| 1:4!12 | n57001004012 | 3:9 | g37 → g40 → g42 → g43 → g44 | P-1GS | RP----GS-- | pronoun person 1 | class=pron, type=personal, referent=n57001001001 |
| 1:5!1 | n57001005001 | 4:0, 4:4 | g37 → g45 | V-PAP-NSM | V--PAPNSM- | — | role=v, class=verb, frame=A0:n57001001001 A1:n57001005004;n57001005007, subjref=n57001001001 |
| 1:5!2 | n57001005002 | 4:1 | g37 → g45 → g46 → g47 | P-2GS | RP----GS-- | pronoun person 2 | class=pron, type=personal, referent=n57001001009 |
| 1:5!3 | n57001005003 | 4:1 | g37 → g45 → g46 → g47 → g48 → g49 | T-ASF | RA----ASF- | — | class=det |
| 1:5!4 | n57001005004 | 4:2 | g37 → g45 → g46 → g47 → g48 → g49 | N-ASF | N-----ASF- | — | class=noun, type=common |
| 1:5!5 | n57001005005 | 4:3 | g37 → g45 → g46 → g47 → g48 → g50 | CONJ | C--------- | — | class=conj |
| 1:5!6 | n57001005006 | 4:5 | g37 → g45 → g46 → g47 → g48 → g50 → g51 | T-ASF | RA----ASF- | — | class=det |
| 1:5!7 | n57001005007 | 4:6 | g37 → g45 → g46 → g47 → g48 → g50 → g51 | N-ASF | N-----ASF- | — | class=noun, type=common |
| 1:5!8 | n57001005008 | 4:7 | g37 → g45 → g46 → g52 | R-ASF | RR----ASF- | — | role=o, class=pron, type=relative, referent=n57001005004 n57001005007 |
| 1:5!9 | n57001005009 | 4:8 | g37 → g45 → g46 → g52 | V-PAI-2S | V-2PAI-S-- | — | role=v, class=verb, frame=A0:n57001001009 A1:n57001005008, subjref=n57001001009 |
| 1:5!10 | n57001005010 | 4:9 | g37 → g45 → g46 → g52 → g53 → g54 | PREP | P--------- | — | class=prep |
| 1:5!11 | n57001005011 | 4:10 | g37 → g45 → g46 → g52 → g53 → g54 → g55 → g56 | T-ASM | RA----ASM- | — | class=det |
| 1:5!12 | n57001005012 | 4:11 | g37 → g45 → g46 → g52 → g53 → g54 → g55 → g56 | N-ASM | N-----ASM- | — | class=noun, type=common |
| 1:5!13 | n57001005013 | 4:12 | g37 → g45 → g46 → g52 → g53 → g54 → g55 | N-ASM | N-----ASM- | — | class=noun, type=proper, junction=apposition |
| 1:5!14 | n57001005014 | 4:13 | g37 → g45 → g46 → g52 → g53 → g57 | CONJ | C--------- | — | class=conj |
| 1:5!15 | n57001005015 | 4:14 | g37 → g45 → g46 → g52 → g53 → g57 → g58 | PREP | P--------- | — | class=prep |
| 1:5!16 | n57001005016 | 4:15 | g37 → g45 → g46 → g52 → g53 → g57 → g58 → g59 | A-APM | A-----APM- | — | class=adj |
| 1:5!17 | n57001005017 | 4:16 | g37 → g45 → g46 → g52 → g53 → g57 → g58 → g59 → g60 | T-APM | RA----APM- | — | class=det |
| 1:5!18 | n57001005018 | 4:17 | g37 → g45 → g46 → g52 → g53 → g57 → g58 → g59 → g60 | A-APM | A-----APM- | — | class=adj |
| 1:6!1 | n57001006001 | 5:0 | g37 → g61 | ADV | C--------- | — | class=conj |
| 1:6!2 | n57001006002 | 5:1 | g37 → g61 → g62 → g63 | T-NSF | RA----NSF- | — | class=det |
| 1:6!3 | n57001006003 | 5:2 | g37 → g61 → g62 → g63 → g64 | N-NSF | N-----NSF- | — | class=noun, type=common |
| 1:6!4 | n57001006004 | 5:3 | g37 → g61 → g62 → g63 → g64 → g65 | T-GSF | RA----GSF- | — | class=det |
| 1:6!5 | n57001006005 | 5:5 | g37 → g61 → g62 → g63 → g64 → g65 → g66 | N-GSF | N-----GSF- | — | class=noun, type=common |
| 1:6!6 | n57001006006 | 5:4 | g37 → g61 → g62 → g63 → g64 → g65 → g66 | P-2GS | RP----GS-- | pronoun person 2 | class=pron, type=personal, referent=n57001001009 |
| 1:6!7 | n57001006007 | 5:7 | g37 → g61 → g62 | A-NSF | A-----NSF- | — | role=p, class=adj |
| 1:6!8 | n57001006008 | 5:6 | g37 → g61 → g62 | V-2ADS-3S | V-3AMS-S-- | second form, D middle deponent, published voice middle | role=vc, class=verb |
| 1:6!9 | n57001006009 | 5:8 | g37 → g61 → g62 → g67 | PREP | P--------- | — | class=prep |
| 1:6!10 | n57001006010 | 5:9 | g37 → g61 → g62 → g67 → g68 | N-DSF | N-----DSF- | — | class=noun, type=common |
| 1:6!11 | n57001006011 | 5:10 | g37 → g61 → g62 → g67 → g68 → g69 | A-GSN | A-----GSN- | — | class=adj |
| 1:6!12 | n57001006012 | 5:11 | g37 → g61 → g62 → g67 → g68 → g69 → g70 | A-GSN | A-----GSN- | — | class=adj, type=substantive |
| 1:6!13 | n57001006013 | 5:12 | g37 → g61 → g62 → g67 → g68 → g69 → g70 → g71 | T-GSN | RA----GSN- | — | class=det |
| 1:6!14 | n57001006014 | 5:13 | g37 → g61 → g62 → g67 → g68 → g69 → g70 → g71 → g72 → g73 | PREP | P--------- | — | class=prep |
| 1:6!15 | n57001006015 | — | g37 → g61 → g62 → g67 → g68 → g69 → g70 → g71 → g72 → g73 | P-1DP | RP----DP-- | pronoun person 1 | class=pron, type=personal, referent=n57001001001 n57001001006 n57001001009 n57001002002 n57001002006 n57001002015 |
| 1:6!16 | n57001006016 | 5:15 | g37 → g61 → g62 → g67 → g68 → g69 → g70 → g71 → g72 → g74 | PREP | P--------- | — | class=prep |
| 1:6!17 | n57001006017 | 5:16 | g37 → g61 → g62 → g67 → g68 → g69 → g70 → g71 → g72 → g74 | N-ASM | N-----ASM- | — | class=noun, type=proper |
| 1:7!1 | n57001007001 | 6:3 | g75 → g76 → g77 → g78 | N-ASF | N-----ASF- | — | class=noun, type=common |
| 1:7!2 | n57001007002 | 6:0 | g75 | CONJ | C--------- | — | class=conj, discontinuous=true |
| 1:7!3 | n57001007003 | 6:2 | g75 → g76 → g77 → g78 | A-ASF | A-----ASF- | — | class=adj |
| 1:7!4 | n57001007004 | — | g75 → g76 | V-2AAI-1S | V-1AAI-S-- | second form | role=v, class=verb, frame=A0:n57001001001 A1:n57001007001;n57001007006, subjref=n57001001001 |
| 1:7!5 | n57001007005 | 6:4 | g75 → g76 → g77 → g79 | CONJ | C--------- | — | class=conj |
| 1:7!6 | n57001007006 | 6:5 | g75 → g76 → g77 → g79 | N-ASF | N-----ASF- | — | class=noun, type=common, discontinuous=true |
| 1:7!7 | n57001007007 | 6:6 | g75 → g76 → g80 | PREP | P--------- | — | class=prep |
| 1:7!8 | n57001007008 | 6:7 | g75 → g76 → g80 → g81 | T-DSF | RA----DSF- | — | class=det |
| 1:7!9 | n57001007009 | 6:8 | g75 → g76 → g80 → g81 → g82 | N-DSF | N-----DSF- | — | class=noun, type=common |
| 1:7!10 | n57001007010 | 6:7 | g75 → g76 → g80 → g81 → g82 | P-2GS | RP----GS-- | pronoun person 2 | class=pron, type=personal, referent=n57001001009 |
| 1:7!11 | n57001007011 | 6:9 | g75 → g76 → g83 | CONJ | C--------- | — | class=conj |
| 1:7!12 | n57001007012 | 6:10 | g75 → g76 → g83 → g84 → g85 | T-NPN | RA----NPN- | — | class=det |
| 1:7!13 | n57001007013 | 6:11 | g75 → g76 → g83 → g84 → g85 → g86 | N-NPN | N-----NPN- | — | class=noun, type=common |
| 1:7!14 | n57001007014 | 6:12 | g75 → g76 → g83 → g84 → g85 → g86 → g87 | T-GPM | RA----GPM- | — | class=det |
| 1:7!15 | n57001007015 | 6:13 | g75 → g76 → g83 → g84 → g85 → g86 → g87 | A-GPM | A-----GPM- | — | class=adj |
| 1:7!16 | n57001007016 | 6:14 | g75 → g76 → g83 → g84 | V-RPI-3S | V-3XPI-S-- | — | role=v, class=verb, frame=A1:n57001007013 |
| 1:7!17 | n57001007017 | 6:15 | g75 → g76 → g83 → g84 → g88 | PREP | P--------- | — | class=prep |
| 1:7!18 | n57001007018 | 6:16 | g75 → g76 → g83 → g84 → g88 | P-2GS | RP----GS-- | pronoun person 2 | class=pron, type=personal, referent=n57001001009 |
| 1:7!19 | n57001007019 | 6:17 | g75 → g76 | N-VSM | N-----VSM- | — | role=aux, rule=np2cl, class=noun, type=common |
| 1:8!1 | n57001008001 | 7:0 | g89 | CONJ | C--------- | — | class=conj |
| 1:8!2 | n57001008002 | 7:2 | g89 → g90 → g91 → g92 | A-ASF | A-----ASF- | — | class=adj |
| 1:8!3 | n57001008003 | 7:4 | g89 → g90 → g91 → g92 → g93 → g94 | PREP | P--------- | — | class=prep |
| 1:8!4 | n57001008004 | 7:5 | g89 → g90 → g91 → g92 → g93 → g94 | N-DSM | N-----DSM- | — | class=noun, type=proper |
| 1:8!5 | n57001008005 | 7:3 | g89 → g90 → g91 → g92 → g93 | N-ASF | N-----ASF- | — | class=noun, type=common |
| 1:8!6 | n57001008006 | 7:1 | g89 → g90 → g91 | V-PAP-NSM | V--PAPNSM- | — | role=v, class=verb, frame=A0:n57001001001 A1:n57001008005, subjref=n57001001001 |
| 1:8!7 | n57001008007 | 7:6 | g89 → g90 → g91 → g95 | V-PAN | V--PAN---- | — | role=v, class=verb, frame=A0:n57001001001 A2:n57001008008 A1:n57001008010, subjref=n57001001001 |
| 1:8!8 | n57001008008 | 7:6 | g89 → g90 → g91 → g95 | P-2DS | RP----DS-- | pronoun person 2 | role=io, class=pron, type=personal, referent=n57001007019 |
| 1:8!9 | n57001008009 | 7:7 | g89 → g90 → g91 → g95 → g96 | T-ASN | RA----ASN- | — | class=det |
| 1:8!10 | n57001008010 | 7:8 | g89 → g90 → g91 → g95 → g96 | V-PAP-ASN | V--PAPASN- | — | role=v, rule=v2cl, class=verb, frame=A0:n00000000000 |
| 1:9!1 | n57001009001 | 8:0 | g89 → g90 → g97 | PREP | P--------- | — | class=prep |
| 1:9!2 | n57001009002 | 8:0 | g89 → g90 → g97 → g98 | T-ASF | RA----ASF- | — | class=det |
| 1:9!3 | n57001009003 | 8:0 | g89 → g90 → g97 → g98 | N-ASF | N-----ASF- | — | class=noun, type=common |
| 1:9!4 | n57001009004 | 8:1 | g89 → g90 | ADV | D--------- | — | role=adv, class=adv |
| 1:9!5 | n57001009005 | 8:2 | g89 → g90 | V-PAI-1S | V-1PAI-S-- | — | role=v, class=verb, frame=A0:n57001001001, subjref=n57001001001 |
| 1:9!6 | n57001009006 | 8:3 | g89 → g90 → g99 → g100 | D-NSM | RD----NSM- | — | role=p, class=pron, type=demonstrative, referent=n57001009009 |
| 1:9!7 | n57001009007 | 8:3 | g89 → g90 → g99 → g100 | V-PAP-NSM | V--PAPNSM- | — | role=vc, class=verb, subjref=n57001001001 |
| 1:9!8 | n57001009008 | 8:3 | g89 → g90 → g99 → g100 → g101 | ADV | C--------- | — | class=conj |
| 1:9!9 | n57001009009 | 8:4 | g89 → g90 → g99 → g100 → g101 → g102 | N-NSM | N-----NSM- | — | class=noun, type=proper |
| 1:9!10 | n57001009010 | 8:5 | g89 → g90 → g99 → g100 → g101 → g102 | N-NSM | N-----NSM- | — | class=noun, type=common, junction=apposition |
| 1:9!11 | n57001009011 | 8:7 | g89 → g90 → g99 → g103 → g104 | ADV | D--------- | — | role=adv, class=adv |
| 1:9!12 | n57001009012 | 8:6 | g89 → g90 → g99 → g103 | CONJ | C--------- | — | class=conj, discontinuous=true |
| 1:9!13 | n57001009013 | 8:8 | g89 → g90 → g99 → g103 → g104 → g105 | CONJ | D--------- | — | class=adv |
| 1:9!14 | n57001009014 | 8:9 | g89 → g90 → g99 → g103 → g104 → g105 → g106 | N-NSM | N-----NSM- | — | class=noun, type=common |
| 1:9!15 | n57001009015 | 8:11 | g89 → g90 → g99 → g103 → g104 → g105 → g106 → g107 | N-GSM | N-----GSM- | — | class=noun, type=proper |
| 1:9!16 | n57001009016 | 8:10 | g89 → g90 → g99 → g103 → g104 → g105 → g106 → g107 | N-GSM | N-----GSM- | — | class=noun, type=proper, junction=apposition |
| 1:10!1 | n57001010001 | 9:1 | g108 | V-PAI-1S | V-1PAI-S-- | — | role=v, class=verb, frame=A0:n57001009009 A1:n57001010002, subjref=n57001009009 |
| 1:10!2 | n57001010002 | 9:0 | g108 | P-2AS | RP----AS-- | pronoun person 2 | role=o, class=pron, type=personal, referent=n57001007019 |
| 1:10!3 | n57001010003 | 9:2 | g108 → g109 | PREP | P--------- | — | class=prep |
| 1:10!4 | n57001010004 | 9:3 | g108 → g109 → g110 → g111 | T-GSN | RA----GSN- | — | class=det |
| 1:10!5 | n57001010005 | 9:3 | g108 → g109 → g110 → g111 → g112 | S-1SGSN | A-----GSN- | possessor 1S | class=adj, referent=n57001009009 |
| 1:10!6 | n57001010006 | 9:4 | g108 → g109 → g110 → g111 → g112 | N-GSN | N-----GSN- | — | class=noun, type=common |
| 1:10!7 | n57001010007 | 9:6 | g108 → g109 → g110 → g113 → g116 | R-ASM | RR----ASM- | — | class=pron, type=relative, referent=n57001010012 |
| 1:10!8 | n57001010008 | 9:7 | g108 → g109 → g110 → g113 | V-AAI-1S | V-1AAI-S-- | — | role=v, class=verb, frame=A0:n57001009009 A1:n57001010012, subjref=n57001009009 |
| 1:10!9 | n57001010009 | 9:8 | g108 → g109 → g110 → g113 → g114 | PREP | P--------- | — | class=prep |
| 1:10!10 | n57001010010 | 9:9 | g108 → g109 → g110 → g113 → g114 → g115 | T-DPM | RA----DPM- | — | class=det |
| 1:10!11 | n57001010011 | 9:10 | g108 → g109 → g110 → g113 → g114 → g115 | N-DPM | N-----DPM- | — | class=noun, type=common, discontinuous=true |
| 1:10!12 | n57001010012 | 9:5 | g108 → g109 → g110 → g113 → g116 → g117 → g118 → g119 | N-ASM | N-----ASM- | — | class=noun, type=proper |
| 1:11!1 | n57001011001 | 10:0 | g108 → g109 → g110 → g113 → g116 → g117 → g118 → g119 → g120 | T-ASM | RA----ASM- | — | class=det |
| 1:11!2 | n57001011002 | 10:1 | g108 → g109 → g110 → g113 → g116 → g117 → g118 → g119 → g120 → g121 → g122 | PRT | X--------- | — | class=ptcl |
| 1:11!3 | n57001011003 | 10:4 | g108 → g109 → g110 → g113 → g116 → g117 → g118 → g119 → g120 → g121 → g122 → g123 | P-2DS | RP----DS-- | pronoun person 2 | class=pron, type=personal, referent=n57001007019 |
| 1:11!4 | n57001011004 | 10:2, 10:3 | g108 → g109 → g110 → g113 → g116 → g117 → g118 → g119 → g120 → g121 → g122 → g123 | A-ASM | A-----ASM- | — | class=adj |
| 1:11!5 | n57001011005 | 10:6 | g108 → g109 → g110 → g113 → g116 → g117 → g118 → g119 → g120 → g121 → g124 → g125 | ADV | D--------- | — | class=adv |
| 1:11!6 | n57001011006 | 10:5 | g108 → g109 → g110 → g113 → g116 → g117 → g118 → g119 → g120 → g121 → g124 | CONJ | C--------- | — | class=conj, discontinuous=true |
| 1:11!7 | n57001011007 | 10:9 | g108 → g109 → g110 → g113 → g116 → g117 → g118 → g119 → g120 → g121 → g124 → g125 → g126 → g127 | P-2DS | RP----DS-- | pronoun person 2 | class=pron, type=personal, referent=n57001007019 |
| 1:11!8 | n57001011008 | 10:10 | g108 → g109 → g110 → g113 → g116 → g117 → g118 → g119 → g120 → g121 → g124 → g125 → g126 → g127 → g128 | CONJ | C--------- | — | class=conj |
| 1:11!9 | n57001011009 | 10:11 | g108 → g109 → g110 → g113 → g116 → g117 → g118 → g119 → g120 → g121 → g124 → g125 → g126 → g127 → g128 | P-1DS | RP----DS-- | pronoun person 1 | class=pron, type=personal, referent=n57001009009 |
| 1:11!10 | n57001011010 | 10:7, 10:8 | g108 → g109 → g110 → g113 → g116 → g117 → g118 → g119 → g120 → g121 → g124 → g125 → g126 | A-ASM | A-----ASM- | — | class=adj |
| 1:12!1 | n57001012001 | — | g108 → g109 → g110 → g113 → g116 → g117 → g118 → g129 → g130 | R-ASM | RR----ASM- | — | class=pron, type=relative, referent=n57001010012 |
| 1:12!2 | n57001012002 | — | g108 → g109 → g110 → g113 → g116 → g117 → g118 → g129 | V-AAI-1S | V-1AAI-S-- | — | role=v, class=verb, frame=A0:n57001009009 A2:n57001012003 A1:n57001012004, subjref=n57001009009 |
| 1:12!3 | n57001012003 | — | g108 → g109 → g110 → g113 → g116 → g117 → g118 → g129 | P-2DS | RP----DS-- | pronoun person 2 | role=io, class=pron, type=personal, discontinuous=true, referent=n57001007019 |
| 1:12!4 | n57001012004 | 11:2 | g108 → g109 → g110 → g113 → g116 → g117 → g118 → g129 → g130 → g131 | P-ASM | RP----ASM- | — | class=pron, type=personal, referent=n57001010012 |
| 1:12!5 | n57001012005 | 11:3 | g108 → g109 → g110 → g113 → g116 → g117 → g118 → g129 → g130 → g131 → g132 | D-NSN | RD----NSN- | — | role=s, class=pron, type=demonstrative, referent=n57001010012 |
| 1:12!6 | n57001012006 | 11:3 | g108 → g109 → g110 → g113 → g116 → g117 → g118 → g129 → g130 → g131 → g132 | V-PAI-3S | V-3PAI-S-- | — | role=vc, class=verb |
| 1:12!7 | n57001012007 | 11:4 | g108 → g109 → g110 → g113 → g116 → g117 → g118 → g129 → g130 → g131 → g132 → g133 | T-NPN | RA----APN- | — | class=det |
| 1:12!8 | n57001012008 | 11:4 | g108 → g109 → g110 → g113 → g116 → g117 → g118 → g129 → g130 → g131 → g132 → g133 → g134 | S-1SNPN | A-----APN- | possessor 1S | class=adj, referent=n57001009009 |
| 1:12!9 | n57001012009 | 11:5 | g108 → g109 → g110 → g113 → g116 → g117 → g118 → g129 → g130 → g131 → g132 → g133 → g134 | N-NPN | N-----APN- | — | class=noun, type=common |
| 1:13!1 | n57001013001 | 12:0 | g108 → g109 → g110 → g113 → g116 → g117 → g135 → g136 | R-ASM | RR----ASM- | — | role=o, class=pron, type=relative, referent=n57001010012 |
| 1:13!2 | n57001013002 | 12:1 | g108 → g109 → g110 → g113 → g116 → g117 → g135 | P-1NS | RP----NS-- | pronoun person 1 | role=s, class=pron, type=personal, referent=n57001009009 |
| 1:13!3 | n57001013003 | 12:2 | g108 → g109 → g110 → g113 → g116 → g117 → g135 | V-INI-1S | V-1IMI-S-- | N middle/passive deponent, published voice middle | role=v, class=verb, discontinuous=true, frame=A0:n57001013002 A1:n57001013006 |
| 1:13!4 | n57001013004 | 12:4 | g108 → g109 → g110 → g113 → g116 → g117 → g135 → g136 → g137 | PREP | P--------- | — | class=prep |
| 1:13!5 | n57001013005 | 12:5 | g108 → g109 → g110 → g113 → g116 → g117 → g135 → g136 → g137 | F-1ASM | RP----ASM- | pronoun person 1 | class=pron, type=personal, referent=n57001009009 |
| 1:13!6 | n57001013006 | 12:3 | g108 → g109 → g110 → g113 → g116 → g117 → g135 → g136 | V-PAN | V--PAN---- | — | role=v, class=verb, frame=A0:n57001009009 A1:n57001013001, subjref=n57001009009 |
| 1:13!7 | n57001013007 | 12:6 | g108 → g109 → g110 → g113 → g116 → g117 → g135 → g138 | CONJ | C--------- | — | class=conj |
| 1:13!8 | n57001013008 | 12:7 | g108 → g109 → g110 → g113 → g116 → g117 → g135 → g138 → g139 → g140 | PREP | P--------- | — | class=prep |
| 1:13!9 | n57001013009 | 12:8 | g108 → g109 → g110 → g113 → g116 → g117 → g135 → g138 → g139 → g140 | P-2GS | RP----GS-- | pronoun person 2 | class=pron, type=personal, referent=n57001007019 |
| 1:13!10 | n57001013010 | 12:9 | g108 → g109 → g110 → g113 → g116 → g117 → g135 → g138 → g139 | P-1DS | RP----DS-- | pronoun person 1 | role=o, class=pron, type=personal, referent=n57001009009 |
| 1:13!11 | n57001013011 | 12:10 | g108 → g109 → g110 → g113 → g116 → g117 → g135 → g138 → g139 | V-PAS-3S | V-3PAS-S-- | — | role=v, class=verb, frame=A0:n57001010012 A1:n57001013010, subjref=n57001010012 |
| 1:13!12 | n57001013012 | 12:11 | g108 → g109 → g110 → g113 → g116 → g117 → g135 → g138 → g139 → g141 | PREP | P--------- | — | class=prep |
| 1:13!13 | n57001013013 | 12:12 | g108 → g109 → g110 → g113 → g116 → g117 → g135 → g138 → g139 → g141 → g142 | T-DPM | RA----DPM- | — | class=det |
| 1:13!14 | n57001013014 | 12:13 | g108 → g109 → g110 → g113 → g116 → g117 → g135 → g138 → g139 → g141 → g142 → g143 | N-DPM | N-----DPM- | — | class=noun, type=common |
| 1:13!15 | n57001013015 | 12:14 | g108 → g109 → g110 → g113 → g116 → g117 → g135 → g138 → g139 → g141 → g142 → g143 → g144 | T-GSN | RA----GSN- | — | class=det |
| 1:13!16 | n57001013016 | 12:15 | g108 → g109 → g110 → g113 → g116 → g117 → g135 → g138 → g139 → g141 → g142 → g143 → g144 | N-GSN | N-----GSN- | — | class=noun, type=common |
| 1:14!1 | n57001014001 | 13:5 | g145 → g146 → g147 | ADV | P--------- | — | class=prep |
| 1:14!2 | n57001014002 | 13:0 | g145 | CONJ | C--------- | — | class=conj, discontinuous=true |
| 1:14!3 | n57001014003 | 13:6 | g145 → g146 → g147 → g148 | T-GSF | RA----GSF- | — | class=det |
| 1:14!4 | n57001014004 | 13:6 | g145 → g146 → g147 → g148 → g149 | S-2SGSF | A-----GSF- | possessor 2S | class=adj, referent=n57001007019 |
| 1:14!5 | n57001014005 | 13:7 | g145 → g146 → g147 → g148 → g149 | N-GSF | N-----GSF- | — | class=noun, type=common |
| 1:14!6 | n57001014006 | 13:1, 13:4 | g145 → g146 → g150 | A-ASN-N | A-----ASN- | suffix N | role=o, class=adj |
| 1:14!7 | n57001014007 | 13:2 | g145 → g146 | V-AAI-1S | V-1AAI-S-- | — | role=v, class=verb, frame=A0:n57001009009 A1:n57001014008, subjref=n57001009009 |
| 1:14!8 | n57001014008 | 13:3 | g145 → g146 → g150 | V-AAN | V--AAN---- | — | role=v, class=verb, discontinuous=true, frame=A0:n57001009009 A1:n57001014006, subjref=n57001009009 |
| 1:14!9 | n57001014009 | 13:8 | g145 → g146 → g151 | CONJ | C--------- | — | class=conj |
| 1:14!10 | n57001014010 | 13:11 | g145 → g146 → g151 → g152 | PRT-N | D--------- | suffix N | class=adv |
| 1:14!11 | n57001014011 | 13:13 | g145 → g146 → g151 → g152 → g153 → g154 | ADV | C--------- | — | class=conj |
| 1:14!12 | n57001014012 | 13:14 | g145 → g146 → g151 → g152 → g153 → g154 → g155 | PREP | P--------- | — | class=prep |
| 1:14!13 | n57001014013 | 13:15 | g145 → g146 → g151 → g152 → g153 → g154 → g155 | N-ASF | N-----ASF- | — | class=noun, type=common |
| 1:14!14 | n57001014014 | 13:9 | g145 → g146 → g151 → g152 → g153 → g156 | T-NSN | RA----NSN- | — | class=det |
| 1:14!15 | n57001014015 | 13:10 | g145 → g146 → g151 → g152 → g153 → g156 → g157 | A-NSN | A-----NSN- | — | class=adj |
| 1:14!16 | n57001014016 | 13:9 | g145 → g146 → g151 → g152 → g153 → g156 → g157 | P-2GS | RP----GS-- | pronoun person 2 | class=pron, type=personal, referent=n57001007019 |
| 1:14!17 | n57001014017 | 13:12 | g145 → g146 → g151 → g152 → g153 | V-PAS-3S | V-3PAS-S-- | — | role=vc, class=verb |
| 1:14!18 | n57001014018 | 13:16 | g145 → g146 → g151 → g152 | CONJ | C--------- | — | class=conj |
| 1:14!19 | n57001014019 | 13:17 | g145 → g146 → g151 → g152 → g158 | PREP | P--------- | — | class=prep |
| 1:14!20 | n57001014020 | 13:17 | g145 → g146 → g151 → g152 → g158 | A-ASN | A-----ASN- | — | class=adj, type=substantive |
| 1:15!1 | n57001015001 | 14:1 | g159 → g160 | ADV | D--------- | — | role=adv, class=adv |
| 1:15!2 | n57001015002 | 14:0 | g159 | CONJ | C--------- | — | class=conj, discontinuous=true |
| 1:15!3 | n57001015003 | 14:2 | g159 → g160 → g161 | PREP | P--------- | — | class=prep |
| 1:15!4 | n57001015004 | 14:3 | g159 → g160 → g161 | D-ASN | RD----ASN- | — | class=pron, type=demonstrative |
| 1:15!5 | n57001015005 | 14:4 | g159 → g160 | V-API-3S | V-3API-S-- | — | role=v, class=verb, frame=A1:n57001010012, subjref=n57001010012 |
| 1:15!6 | n57001015006 | 14:5 | g159 → g160 → g162 | PREP | P--------- | — | class=prep |
| 1:15!7 | n57001015007 | 14:6 | g159 → g160 → g162 | N-ASF | N-----ASF- | — | class=noun, type=common |
| 1:15!8 | n57001015008 | 14:7 | g159 → g160 → g163 | CONJ | C--------- | — | class=conj |
| 1:15!9 | n57001015009 | 14:10 | g159 → g160 → g163 → g164 | A-ASM | A-----ASM- | — | role=adv, class=adj |
| 1:15!10 | n57001015010 | 14:8 | g159 → g160 → g163 → g164 | P-ASM | RP----ASM- | — | role=o, class=pron, type=personal, referent=n57001010012 |
| 1:15!11 | n57001015011 | 14:9 | g159 → g160 → g163 → g164 | V-PAS-2S | V-2AAS-S-- | — | role=v, class=verb, frame=A0:n57001007019 A1:n57001015010, subjref=n57001007019 |
| 1:16!1 | n57001016001 | 15:0 | g159 → g160 → g163 → g164 → g165 | ADV-N | D--------- | suffix N | class=adv |
| 1:16!2 | n57001016002 | 15:1 | g159 → g160 → g163 → g164 → g165 → g166 | ADV | C--------- | — | class=conj |
| 1:16!3 | n57001016003 | 15:2 | g159 → g160 → g163 → g164 → g165 → g166 | N-ASM | N-----ASM- | — | class=noun, type=common |
| 1:16!4 | n57001016004 | — | g159 → g160 → g163 → g164 → g165 | CONJ | C--------- | — | class=conj |
| 1:16!5 | n57001016005 | 15:4 | g159 → g160 → g163 → g164 → g165 → g167 | PREP | P--------- | — | class=prep |
| 1:16!6 | n57001016006 | 15:5 | g159 → g160 → g163 → g164 → g165 → g167 | N-ASM | N-----ASM- | — | class=noun, type=common |
| 1:16!7 | n57001016007 | 15:6 | g159 → g160 → g163 → g164 → g168 | N-ASM | N-----ASM- | — | class=noun, type=common |
| 1:16!8 | n57001016008 | 15:7 | g159 → g160 → g163 → g164 → g168 | A-ASM | A-----ASM- | — | class=adj |
| 1:16!9 | n57001016009 | 15:8 | g159 → g160 → g163 → g164 → g169 → g170 | ADV-S | D--------- | suffix S | role=adv, class=adv |
| 1:16!10 | n57001016010 | 15:9 | g159 → g160 → g163 → g164 → g169 → g170 | P-1DS | RP----DS-- | pronoun person 1 | role=io, class=pron, type=personal, referent=n57001009009 |
| 1:16!11 | n57001016011 | 15:11 | g159 → g160 → g163 → g164 → g169 → g171 → g172 → g173 | Q-DSN | RI----DSN- | — | class=pron, type=interrogative |
| 1:16!12 | n57001016012 | 15:10 | g159 → g160 → g163 → g164 → g169 → g171 | CONJ | C--------- | — | class=conj, discontinuous=true |
| 1:16!13 | n57001016013 | 15:12 | g159 → g160 → g163 → g164 → g169 → g171 → g172 → g173 | ADV | D--------- | — | class=adv |
| 1:16!14 | n57001016014 | 15:13 | g159 → g160 → g163 → g164 → g169 → g171 → g172 | P-2DS | RP----DS-- | pronoun person 2 | role=io, class=pron, type=personal, referent=n57001007019 |
| 1:16!15 | n57001016015 | 15:14 | g159 → g160 → g163 → g164 → g169 → g171 → g172 → g174 → g175 | CONJ | C--------- | — | class=conj |
| 1:16!16 | n57001016016 | 15:15 | g159 → g160 → g163 → g164 → g169 → g171 → g172 → g174 → g175 → g176 | PREP | P--------- | — | class=prep |
| 1:16!17 | n57001016017 | 15:16 | g159 → g160 → g163 → g164 → g169 → g171 → g172 → g174 → g175 → g176 | N-DSF | N-----DSF- | — | class=noun, type=common |
| 1:16!18 | n57001016018 | 15:17 | g159 → g160 → g163 → g164 → g169 → g171 → g172 → g174 → g177 | CONJ | C--------- | — | class=conj |
| 1:16!19 | n57001016019 | 15:18 | g159 → g160 → g163 → g164 → g169 → g171 → g172 → g174 → g177 → g178 | PREP | P--------- | — | class=prep |
| 1:16!20 | n57001016020 | 15:19 | g159 → g160 → g163 → g164 → g169 → g171 → g172 → g174 → g177 → g178 | N-DSM | N-----DSM- | — | class=noun, type=common |
| 1:17!1 | n57001017001 | 16:1 | g179 → g180 → g181 | COND | C--------- | — | class=conj |
| 1:17!2 | n57001017002 | 16:0 | g179 | CONJ | C--------- | — | class=conj, discontinuous=true |
| 1:17!3 | n57001017003 | — | g179 → g180 → g181 → g182 | P-1AS | RP----AS-- | pronoun person 1 | role=o, class=pron, type=personal, referent=n57001009009 |
| 1:17!4 | n57001017004 | 16:3 | g179 → g180 → g181 → g182 | V-PAI-2S | V-2PAI-S-- | — | role=v, class=verb, frame=A0:n57001007019 A1:n57001017003, subjref=n57001007019 |
| 1:17!5 | n57001017005 | 16:4 | g179 → g180 → g181 → g182 | N-ASM | N-----ASM- | — | role=o2, class=noun, type=common |
| 1:17!6 | n57001017006 | 16:5 | g179 → g180 | V-2AMM-2S | V-2AMD-S-- | second form | role=v, class=verb, frame=A0:n57001007019 A1:n57001017007, subjref=n57001007019 |
| 1:17!7 | n57001017007 | 16:5 | g179 → g180 | P-ASM | RP----ASM- | — | role=o, class=pron, type=personal, referent=n57001010012 |
| 1:17!8 | n57001017008 | 16:6 | g179 → g180 → g183 | ADV | C--------- | — | class=conj |
| 1:17!9 | n57001017009 | 16:7 | g179 → g180 → g183 | P-1AS | RP----AS-- | pronoun person 1 | role=o, rule=o2cl, class=pron, type=personal, referent=n57001009009 |
| 1:18!1 | n57001018001 | 17:1 | g184 → g185 → g186 | COND | C--------- | — | class=conj |
| 1:18!2 | n57001018002 | 17:0 | g184 | CONJ | C--------- | — | class=conj, discontinuous=true |
| 1:18!3 | n57001018003 | 17:4 | g184 → g185 → g186 → g187 → g188 | X-ASN | RI----ASN- | — | role=adv, class=pron, type=indefinite |
| 1:18!4 | n57001018004 | 17:3 | g184 → g185 → g186 → g187 → g188 | V-AAI-3S | V-3AAI-S-- | — | role=v, class=verb, frame=A0:n57001010012 A1:n57001018005, subjref=n57001010012 |
| 1:18!5 | n57001018005 | 17:2, 17:6 | g184 → g185 → g186 → g187 → g188 | P-2AS | RP----AS-- | pronoun person 2 | role=o, class=pron, type=personal, discontinuous=true, referent=n57001007019 |
| 1:18!6 | n57001018006 | 17:5 | g184 → g185 → g186 → g187 → g189 | PRT | C--------- | — | class=conj |
| 1:18!7 | n57001018007 | 17:7 | g184 → g185 → g186 → g187 → g189 | V-PAI-3S | V-3PAI-S-- | — | role=v, rule=v2cl, class=verb, frame=A0:n57001010012 A1:n57001018003 A2:n57001018005, subjref=n57001010012 |
| 1:18!8 | n57001018008 | 17:9 | g184 → g185 | D-ASN | RD----ASN- | — | role=o, class=pron, type=demonstrative, referent=n57001018004 |
| 1:18!9 | n57001018009 | 17:10 | g184 → g185 | P-1DS | RP----DS-- | pronoun person 1 | role=io, class=pron, type=personal, referent=n57001009009 |
| 1:18!10 | n57001018010 | — | g184 → g185 | V-PAM-2S | V-2PAD-S-- | — | role=v, class=verb, frame=A0:n57001007019 A1:n57001018008 A2:n57001018009, subjref=n57001007019 |
| 1:19!1 | n57001019001 | 18:0 | g190 → g191 | P-1NS | RP----NS-- | pronoun person 1 | class=pron, type=personal, referent=n57001009009 |
| 1:19!2 | n57001019002 | 18:1 | g190 → g191 | N-NSM | N-----NSM- | — | class=noun, type=proper, junction=apposition |
| 1:19!3 | n57001019003 | 18:2 | g190 | V-AAI-1S | V-1AAI-S-- | — | role=v, class=verb, frame=A0:n57001019001 |
| 1:19!4 | n57001019004 | 18:4 | g190 → g192 | T-DSF | RA----DSF- | — | class=det |
| 1:19!5 | n57001019005 | 18:4 | g190 → g192 → g193 | S-1SDSF | A-----DSF- | possessor 1S | class=adj, referent=n57001019002 |
| 1:19!6 | n57001019006 | 18:3, 18:5 | g190 → g192 → g193 | N-DSF | N-----DSF- | — | class=noun, type=common |
| 1:19!7 | n57001019007 | 18:6 | g190 → g194 | P-1NS | RP----NS-- | pronoun person 1 | role=s, class=pron, type=personal, referent=n57001019002 |
| 1:19!8 | n57001019008 | 18:7 | g190 → g194 | V-FAI-1S | V-1FAI-S-- | — | role=v, class=verb, frame=A0:n57001019007 |
| 1:19!9 | n57001019009 | 18:8 | g190 → g194 → g195 | CONJ | C--------- | — | class=conj |
| 1:19!10 | n57001019010 | 18:9 | g190 → g194 → g195 → g196 | PRT-N | D--------- | suffix N | role=adv, class=adv |
| 1:19!11 | n57001019011 | 18:10 | g190 → g194 → g195 → g196 | V-PAS-1S | V-1PAS-S-- | — | role=v, class=verb, frame=A0:n57001019002 A2:n57001019012, subjref=n57001019002 |
| 1:19!12 | n57001019012 | 18:10 | g190 → g194 → g195 → g196 | P-2DS | RP----DS-- | pronoun person 2 | role=io, class=pron, type=personal, referent=n57001007019 |
| 1:19!13 | n57001019013 | 18:11 | g190 → g194 → g195 → g196 → g197 | CONJ | C--------- | — | class=conj |
| 1:19!14 | n57001019014 | 18:15 | g190 → g194 → g195 → g196 → g197 → g198 → g199 | CONJ | D--------- | — | class=adv |
| 1:19!15 | n57001019015 | 18:16 | g190 → g194 → g195 → g196 → g197 → g198 → g199 | F-2ASM | RP----ASM- | pronoun person 2 | class=pron, type=personal, referent=n57001007019 |
| 1:19!16 | n57001019016 | 18:13 | g190 → g194 → g195 → g196 → g197 → g198 | P-1DS | RP----DS-- | pronoun person 1 | role=io, class=pron, type=personal, referent=n57001019002 |
| 1:19!17 | n57001019017 | 18:12, 18:14 | g190 → g194 → g195 → g196 → g197 → g198 | V-PAI-2S | V-2PAI-S-- | — | role=v, class=verb, frame=A0:n57001007019 A1:n57001019015 A2:n57001019016, subjref=n57001007019 |
| 1:20!1 | n57001020001 | 19:0 | g200 | PRT | X--------- | — | role=aux, rule=intj2cl, class=ptcl |
| 1:20!2 | n57001020002 | 19:1 | g200 | N-VSM | N-----VSM- | — | role=aux, rule=np2cl, class=noun, type=common |
| 1:20!3 | n57001020003 | 19:3 | g200 | P-1NS | RP----NS-- | pronoun person 1 | role=s, class=pron, type=personal, referent=n57001019002 |
| 1:20!4 | n57001020004 | 19:5 | g200 | P-2GS | RP----GS-- | pronoun person 2 | role=adv, class=pron, type=personal, referent=n57001020002 |
| 1:20!5 | n57001020005 | 19:2, 19:4 | g200 | V-2ADO-1S | V-1AMO-S-- | second form, D middle deponent, published voice middle | role=v, class=verb, frame=A0:n57001020003 |
| 1:20!6 | n57001020006 | 19:6 | g200 → g201 | PREP | P--------- | — | class=prep |
| 1:20!7 | n57001020007 | 19:7 | g200 → g201 | N-DSM | N-----DSM- | — | class=noun, type=common |
| 1:20!8 | n57001020008 | 19:8 | g202 | V-AAM-2S | V-2AAD-S-- | — | role=v, class=verb, frame=A0:n57001020002 A1:n57001020011, subjref=n57001020002 |
| 1:20!9 | n57001020009 | 19:9 | g202 → g203 | P-1GS | RP----GS-- | pronoun person 1 | class=pron, type=personal, referent=n57001019002 |
| 1:20!10 | n57001020010 | 19:9 | g202 → g203 → g204 | T-APN | RA----APN- | — | class=det |
| 1:20!11 | n57001020011 | 19:10 | g202 → g203 → g204 | N-APN | N-----APN- | — | class=noun, type=common |
| 1:20!12 | n57001020012 | 19:11 | g202 → g205 | PREP | P--------- | — | class=prep |
| 1:20!13 | n57001020013 | — | g202 → g205 | N-DSM | N-----DSM- | — | class=noun, type=proper |
| 1:21!1 | n57001021001 | 20:0 | g206 → g207 | V-2RAP-NSM | V--XAPNSM- | second form | role=v, class=verb, frame=A0:n57001019002, subjref=n57001019002 |
| 1:21!2 | n57001021002 | 20:2 | g206 → g207 → g208 | T-DSF | RA----DSF- | — | class=det |
| 1:21!3 | n57001021003 | 20:1, 20:3 | g206 → g207 → g208 → g209 | N-DSF | N-----DSF- | — | class=noun, type=common |
| 1:21!4 | n57001021004 | 20:2 | g206 → g207 → g208 → g209 | P-2GS | RP----GS-- | pronoun person 2 | class=pron, type=personal, referent=n57001020002 |
| 1:21!5 | n57001021005 | 20:5 | g206 | V-AAI-1S | V-1AAI-S-- | — | role=v, class=verb, frame=A0:n57001019002 A2:n57001021006, subjref=n57001019002 |
| 1:21!6 | n57001021006 | 20:4 | g206 | P-2DS | RP----DS-- | pronoun person 2 | role=io, class=pron, type=personal, referent=n57001020002 |
| 1:21!7 | n57001021007 | 20:6 | g206 → g210 | V-RAP-NSM | V--XAPNSM- | — | role=v, rule=v2cl, class=verb, frame=A0:n57001019002, subjref=n57001019002 |
| 1:21!8 | n57001021008 | 20:7 | g206 → g210 → g211 | CONJ | C--------- | — | class=conj |
| 1:21!9 | n57001021009 | 20:9 | g206 → g210 → g211 → g212 → g213 | CONJ | D--------- | — | class=adv |
| 1:21!10 | n57001021010 | 20:10 | g206 → g210 → g211 → g212 → g213 → g214 | PREP | P--------- | — | class=prep |
| 1:21!11 | n57001021011 | — | g206 → g210 → g211 → g212 → g213 → g214 → g215 | R-APN | RR----APN- | — | role=o, class=pron, type=relative |
| 1:21!12 | n57001021012 | 20:12 | g206 → g210 → g211 → g212 → g213 → g214 → g215 | V-PAI-1S | V-1PAI-S-- | — | role=v, class=verb, frame=A0:n57001019002 A1:n57001021011, subjref=n57001019002 |
| 1:21!13 | n57001021013 | 20:8 | g206 → g210 → g211 → g212 | V-FAI-2S | V-2FAI-S-- | — | role=v, class=verb, frame=A0:n57001020002, subjref=n57001020002 |
| 1:22!1 | n57001022001 | 21:1 | g216 → g217 → g218 | ADV | D--------- | — | class=adv |
| 1:22!2 | n57001022002 | 21:0 | g216 | CONJ | C--------- | — | class=conj, discontinuous=true |
| 1:22!3 | n57001022003 | 21:3 | g216 → g217 → g218 | CONJ | D--------- | — | class=adv |
| 1:22!4 | n57001022004 | 21:2 | g216 → g217 | V-PAM-2S | V-2PAD-S-- | — | role=v, class=verb, frame=A0:n57001020002 A2:n57001022005 A1:n57001022006, subjref=n57001020002 |
| 1:22!5 | n57001022005 | 21:5 | g216 → g217 | P-1DS | RP----DS-- | pronoun person 1 | role=io, class=pron, type=personal, referent=n57001019002 |
| 1:22!6 | n57001022006 | 21:4 | g216 → g217 | N-ASF | N-----ASF- | — | role=o, class=noun, type=common |
| 1:22!7 | n57001022007 | 21:7 | g216 → g217 → g219 → g220 | V-PAI-1S | V-1PAI-S-- | — | role=v, rule=v2cl, class=verb, frame=A0:n57001019002, subjref=n57001019002 |
| 1:22!8 | n57001022008 | 21:6 | g216 → g217 → g219 | CONJ | C--------- | — | class=conj, discontinuous=true |
| 1:22!9 | n57001022009 | 21:8 | g216 → g217 → g219 → g220 → g221 | CONJ | C--------- | — | class=conj |
| 1:22!10 | n57001022010 | 21:9 | g216 → g217 → g219 → g220 → g221 → g222 → g223 | PREP | P--------- | — | class=prep |
| 1:22!11 | n57001022011 | 21:10 | g216 → g217 → g219 → g220 → g221 → g222 → g223 → g224 | T-GPF | RA----GPF- | — | class=det |
| 1:22!12 | n57001022012 | 21:11 | g216 → g217 → g219 → g220 → g221 → g222 → g223 → g224 → g225 | N-GPF | N-----GPF- | — | class=noun, type=common |
| 1:22!13 | n57001022013 | 21:12 | g216 → g217 → g219 → g220 → g221 → g222 → g223 → g224 → g225 | P-2GP | RP----GP-- | pronoun person 2 | class=pron, type=personal, referent=n57001020002 n57001002002 n57001002006 n57001002015 |
| 1:22!14 | n57001022014 | 21:13 | g216 → g217 → g219 → g220 → g221 → g222 | V-FPI-1S | V-1FPI-S-- | — | role=v, class=verb, frame=A1:n57001019002 A2:n57001022015, subjref=n57001019002 |
| 1:22!15 | n57001022015 | 21:14 | g216 → g217 → g219 → g220 → g221 → g222 | P-2DP | RP----DP-- | pronoun person 2 | role=io, class=pron, type=personal, referent=n57001020002 n57001002002 n57001002006 n57001002015 |
| 1:23!1 | n57001023001 | — | g226 | V-PNI-3S | V-3PMI-S-- | N middle/passive deponent, published voice middle | role=v, class=verb, frame=A1:n57001023002 A0:n57001023003;n57001024001;n57001024002;n57001024003;n57001024004 |
| 1:23!2 | n57001023002 | 22:0 | g226 | P-2AS | RP----AS-- | pronoun person 2 | role=o, class=pron, type=personal, referent=n57001020002 |
| 1:23!3 | n57001023003 | 22:2 | g226 → g227 → g228 | N-NSM | N-----NSM- | — | class=noun, type=proper |
| 1:23!4 | n57001023004 | 22:3 | g226 → g227 → g228 → g229 | T-NSM | RA----NSM- | — | class=det |
| 1:23!5 | n57001023005 | 22:4 | g226 → g227 → g228 → g229 → g230 → g231 | A-NSM | N-----NSM- | — | class=noun, type=common |
| 1:23!6 | n57001023006 | 22:3 | g226 → g227 → g228 → g229 → g230 → g231 | P-1GS | RP----GS-- | pronoun person 1 | class=pron, type=personal, referent=n57001019002 |
| 1:23!7 | n57001023007 | 22:5 | g226 → g227 → g228 → g229 → g230 → g232 | PREP | P--------- | — | class=prep |
| 1:23!8 | n57001023008 | 22:6 | g226 → g227 → g228 → g229 → g230 → g232 → g233 | N-DSM | N-----DSM- | — | class=noun, type=proper |
| 1:23!9 | n57001023009 | 22:7 | g226 → g227 → g228 → g229 → g230 → g232 → g233 | N-DSM | N-----DSM- | — | class=noun, type=proper, junction=apposition |
| 1:24!1 | n57001024001 | 23:0 | g226 → g227 → g234 → g235 | N-NSM | N-----NSM- | — | class=noun, type=proper |
| 1:24!2 | n57001024002 | 23:1 | g226 → g227 → g234 → g235 | N-NSM | N-----NSM- | — | class=noun, type=proper |
| 1:24!3 | n57001024003 | 23:2 | g226 → g227 → g234 → g235 | N-NSM | N-----NSM- | — | class=noun, type=proper |
| 1:24!4 | n57001024004 | 23:3 | g226 → g227 → g234 → g235 | N-NSM | N-----NSM- | — | class=noun, type=proper |
| 1:24!5 | n57001024005 | 23:4 | g226 → g227 → g234 → g236 | T-NPM | RA----NPM- | — | class=det |
| 1:24!6 | n57001024006 | 23:5 | g226 → g227 → g234 → g236 → g237 | A-NPM | A-----NPM- | — | class=adj |
| 1:24!7 | n57001024007 | 23:4 | g226 → g227 → g234 → g236 → g237 | P-1GS | RP----GS-- | pronoun person 1 | class=pron, type=personal, referent=n57001019002 |
| 1:25!1 | n57001025001 | 24:0 | g238 → g239 | T-NSF | RA----NSF- | — | class=det |
| 1:25!2 | n57001025002 | 24:1, 24:8, 24:9 | g238 → g239 → g240 | N-NSF | N-----NSF- | — | class=noun, type=common |
| 1:25!3 | n57001025003 | 24:2 | g238 → g239 → g240 → g241 → g242 | T-GSM | RA----GSM- | — | class=det |
| 1:25!4 | n57001025004 | 24:4 | g238 → g239 → g240 → g241 → g242 | N-GSM | N-----GSM- | — | class=noun, type=common |
| 1:25!5 | n57001025005 | 24:5 | g238 → g239 → g240 → g241 → g243 | N-GSM | N-----GSM- | — | class=noun, type=proper |
| 1:25!6 | n57001025006 | 24:6, 24:7 | g238 → g239 → g240 → g241 → g243 | N-GSM | N-----GSM- | — | class=noun, type=proper, junction=apposition |
| 1:25!7 | n57001025007 | 24:8, 24:9 | g238 → g244 | PREP | P--------- | — | class=prep |
| 1:25!8 | n57001025008 | 24:10 | g238 → g244 → g245 | T-GSN | RA----GSN- | — | class=det |
| 1:25!9 | n57001025009 | 24:11 | g238 → g244 → g245 → g246 | N-GSN | N-----GSN- | — | class=noun, type=common |
| 1:25!10 | n57001025010 | 24:12 | g238 → g244 → g245 → g246 | P-2GP | RP----GP-- | pronoun person 2 | class=pron, type=personal, referent=n57001020002 n57001002002 n57001002006 n57001002015 |

## Group index in XML preorder

Children follow syntax order. Gap, partial and shared columns identify affected descendants. A dash in a coverage column means none of that kind.

| Key | Children | Published labels | XML only | Order differs | Gaps | Partial | Shared |
|---|---|---|---|---|---|---|---|
| g1 | g2, g9 | class=cl, rule=S-IO | predication=elided | no | 1:2!4 | — | — |
| g2 | g3, g6 | class=np, role=s, rule=NpaNp | — | no | — | — | — |
| g3 | 1:1!1, g4 | class=np, rule=Np-Appos, type=apposition | — | no | — | — | — |
| g4 | 1:1!2, g5 | class=np, rule=NPofNP | junction=apposition | no | — | — | — |
| g5 | 1:1!3, 1:1!4 | class=np, rule=Np-Appos, type=apposition | — | no | — | — | — |
| g6 | 1:1!5, g7 | type=group | — | no | — | — | — |
| g7 | 1:1!6, g8 | class=np, rule=Np-Appos, type=apposition | — | no | — | — | — |
| g8 | 1:1!7, 1:1!8 | class=np, rule=DetNP | articular=true, junction=apposition | no | — | — | — |
| g9 | g10, g15, g18, g22 | class=np, role=io, rule=Conj4Np | — | no | 1:2!4 | — | — |
| g10 | 1:1!9, g11 | class=np, rule=Np-Appos, type=apposition | — | no | — | — | — |
| g11 | 1:1!10, g12 | class=np, rule=DetNP | articular=true, junction=apposition | no | — | — | — |
| g12 | g13, 1:1!14 | class=np, rule=NPofNP | — | no | — | — | — |
| g13 | 1:1!11, g14 | class=adjp, rule=AdjpaAdjp | — | no | — | — | — |
| g14 | 1:1!12, 1:1!13 | type=group | — | no | — | — | — |
| g15 | 1:2!1, g16 | type=group | — | no | 1:2!4 | — | — |
| g16 | 1:2!2, g17 | class=np, rule=Np-Appos, type=apposition | — | no | 1:2!4 | — | — |
| g17 | 1:2!3, 1:2!4 | class=np, rule=DetNP | articular=true, junction=apposition | no | 1:2!4 | — | — |
| g18 | 1:2!5, g19 | type=group | — | no | — | — | — |
| g19 | 1:2!6, g20 | class=np, rule=Np-Appos, type=apposition | — | no | — | — | — |
| g20 | 1:2!7, g21 | class=np, rule=DetNP | articular=true, junction=apposition | no | — | — | — |
| g21 | 1:2!8, 1:2!9 | class=np, rule=NPofNP | — | no | — | — | — |
| g22 | 1:2!10, g23 | type=group | — | no | — | — | — |
| g23 | 1:2!11, g24 | class=np, rule=DetNP | articular=true | no | — | — | — |
| g24 | g25, 1:2!15 | class=np, rule=PpNp2Np | — | no | — | — | — |
| g25 | 1:2!12, g26 | class=pp, rule=PrepNp | — | no | — | — | — |
| g26 | 1:2!13, 1:2!14 | class=np, rule=NPofNP | — | no | — | — | — |
| g27 | 1:3!2, g28, g30 | class=cl, rule=IO-S-ADV | predication=elided | yes | — | — | 1:3!12 |
| g28 | 1:3!1, g29 | class=np, role=s, rule=NpaNp | — | no | — | — | — |
| g29 | 1:3!3, 1:3!4 | type=group | — | no | — | — | — |
| g30 | 1:3!5, g31 | class=pp, role=adv, rule=PrepNp | — | no | — | — | 1:3!12 |
| g31 | g32, g34 | class=np, rule=NpaNp | — | no | — | — | 1:3!12 |
| g32 | 1:3!6, g33 | class=np, rule=Np-Appos, type=apposition | — | no | — | — | — |
| g33 | 1:3!7, 1:3!8 | class=np, rule=NPofNP | junction=apposition | no | — | — | — |
| g34 | 1:3!9, g35 | type=group | — | no | — | — | 1:3!12 |
| g35 | 1:3!10, g36 | class=np, rule=Np-Appos, type=apposition | — | no | — | — | 1:3!12 |
| g36 | 1:3!11, 1:3!12 | class=np, rule=Np-Appos, type=apposition | junction=apposition | no | — | — | 1:3!12 |
| g37 | 1:4!1, g38, 1:4!5, g40, g45, g61 | class=cl | Rule=ClCl, nodeId=570010040010470 | no | 1:6!15 | — | 1:5!1 |
| g38 | 1:4!2, g39 | class=np, role=o, rule=DetNP | articular=true | no | — | — | — |
| g39 | 1:4!3, 1:4!4 | class=np, rule=NPofNP | — | no | — | — | — |
| g40 | g41, 1:4!8, g42 | class=cl, role=adv, rule=O-V-ADV | — | no | — | — | — |
| g41 | 1:4!6, 1:4!7 | class=np, role=o, rule=NPofNP | — | no | — | — | — |
| g42 | 1:4!9, g43 | class=pp, role=adv, rule=PrepNp | articular=true | no | — | — | — |
| g43 | 1:4!10, g44 | class=np, rule=DetNP | articular=true | no | — | — | — |
| g44 | 1:4!11, 1:4!12 | class=np, rule=NPofNP | — | no | — | — | — |
| g45 | 1:5!1, g46 | class=cl, role=adv, rule=V-O | — | no | — | — | 1:5!1 |
| g46 | g47, g52 | class=np, role=o, rule=NP-CL, type=apposition | articular=true | no | — | — | — |
| g47 | 1:5!2, g48 | class=np, rule=ofNPNP | articular=true | no | — | — | — |
| g48 | g49, g50 | class=np, rule=NpaNp | articular=true | no | — | — | — |
| g49 | 1:5!3, 1:5!4 | class=np, rule=DetNP | articular=true | no | — | — | — |
| g50 | 1:5!5, g51 | type=group | — | no | — | — | — |
| g51 | 1:5!6, 1:5!7 | class=np, rule=DetNP | articular=true | no | — | — | — |
| g52 | 1:5!8, 1:5!9, g53 | class=cl, rule=O-V-ADV | clauseType=nominalized, junction=apposition | no | — | — | — |
| g53 | g54, g57 | class=pp, role=adv, rule=Conj2Pp | articular=true | no | — | — | — |
| g54 | 1:5!10, g55 | class=pp, rule=PrepNp | articular=true | no | — | — | — |
| g55 | g56, 1:5!13 | class=np, rule=Np-Appos, type=apposition | articular=true | no | — | — | — |
| g56 | 1:5!11, 1:5!12 | class=np, rule=DetNP | articular=true | no | — | — | — |
| g57 | 1:5!14, g58 | type=group | — | no | — | — | — |
| g58 | 1:5!15, g59 | class=pp, rule=PrepNp | articular=true | no | — | — | — |
| g59 | 1:5!16, g60 | class=np, rule=All-NP | articular=true | no | — | — | — |
| g60 | 1:5!17, 1:5!18 | class=np, rule=DetAdj | articular=true | no | — | — | — |
| g61 | 1:6!1, g62 | class=cl, role=adv, rule=sub-CL | — | no | 1:6!15 | — | — |
| g62 | g63, 1:6!7, 1:6!8, g67 | class=cl, rule=S-P-VC-ADV | — | no | 1:6!15 | — | — |
| g63 | 1:6!2, g64 | class=np, role=s, rule=DetNP | articular=true | no | — | — | — |
| g64 | 1:6!3, g65 | class=np, rule=NPofNP | — | no | — | — | — |
| g65 | 1:6!4, g66 | class=np, rule=DetNP | articular=true | no | — | — | — |
| g66 | 1:6!5, 1:6!6 | class=np, rule=NPofNP | — | no | — | — | — |
| g67 | 1:6!9, g68 | class=pp, role=adv, rule=PrepNp | — | no | 1:6!15 | — | — |
| g68 | 1:6!10, g69 | class=np, rule=NPofNP | — | no | 1:6!15 | — | — |
| g69 | 1:6!11, g70 | class=np, rule=All-NP | — | no | 1:6!15 | — | — |
| g70 | 1:6!12, g71 | class=np, rule=Np-Appos, type=apposition | — | no | 1:6!15 | — | — |
| g71 | 1:6!13, g72 | class=np, rule=NpPp | junction=apposition | no | 1:6!15 | — | — |
| g72 | g73, g74 | rule=2Pp, type=group | — | no | 1:6!15 | — | — |
| g73 | 1:6!14, 1:6!15 | class=pp, rule=PrepNp | — | no | 1:6!15 | — | — |
| g74 | 1:6!16, 1:6!17 | class=pp, rule=PrepNp | — | no | — | — | — |
| g75 | 1:7!2, g76 | class=cl, rule=Conj-CL | — | yes | 1:7!4 | — | — |
| g76 | g77, 1:7!4, g80, g83, 1:7!19 | class=cl | Rule=ClCl, nodeId=570010070010180 | yes | 1:7!4 | — | — |
| g77 | g78, g79 | class=np, role=o, rule=NpaNp | — | no | — | — | — |
| g78 | 1:7!1, 1:7!3 | class=np, rule=NpAdjp | — | no | — | — | — |
| g79 | 1:7!5, 1:7!6 | type=group | — | no | — | — | — |
| g80 | 1:7!7, g81 | class=pp, role=adv, rule=PrepNp | articular=true | no | — | — | — |
| g81 | 1:7!8, g82 | class=np, rule=DetNP | articular=true | no | — | — | — |
| g82 | 1:7!9, 1:7!10 | class=np, rule=NPofNP | — | no | — | — | — |
| g83 | 1:7!11, g84 | class=cl, role=adv, rule=sub-CL | — | no | — | — | — |
| g84 | g85, 1:7!16, g88 | class=cl, rule=S-V-ADV | — | no | — | — | — |
| g85 | 1:7!12, g86 | class=np, role=s, rule=DetNP | articular=true | no | — | — | — |
| g86 | 1:7!13, g87 | class=np, rule=NPofNP | — | no | — | — | — |
| g87 | 1:7!14, 1:7!15 | class=np, rule=DetAdj | articular=true | no | — | — | — |
| g88 | 1:7!17, 1:7!18 | class=pp, role=adv, rule=PrepNp | — | no | — | — | — |
| g89 | 1:8!1, g90 | class=cl, rule=Conj-CL | — | yes | — | — | — |
| g90 | g91, g97, 1:9!4, 1:9!5, g99 | class=cl, rule=ADV-ADV-ADV-V-ADV | — | yes | — | — | — |
| g91 | g92, 1:8!6, g95 | class=cl, role=adv, rule=O-V-ADV | — | no | — | — | — |
| g92 | 1:8!2, g93 | class=np, role=o, rule=AdjpNp | — | no | — | — | — |
| g93 | g94, 1:8!5 | class=np, rule=PpNp2Np | — | no | — | — | — |
| g94 | 1:8!3, 1:8!4 | class=pp, rule=PrepNp | — | no | — | — | — |
| g95 | 1:8!7, 1:8!8, g96 | class=cl, role=adv, rule=V-IO-O | — | no | — | — | — |
| g96 | 1:8!9, 1:8!10 | class=cl, role=o, rule=DetCL | — | no | — | — | — |
| g97 | 1:9!1, g98 | class=pp, role=adv, rule=PrepNp | articular=true | no | — | — | — |
| g98 | 1:9!2, 1:9!3 | class=np, rule=DetNP | articular=true | no | — | — | — |
| g99 | g100, g103 | class=cl, role=adv, rule=CLaCL | — | yes | — | — | — |
| g100 | 1:9!6, 1:9!7, g101 | class=cl, rule=P-VC-ADV | — | no | — | — | — |
| g101 | 1:9!8, g102 | class=pp, role=adv, rule=PrepNp | — | no | — | — | — |
| g102 | 1:9!9, 1:9!10 | class=np, rule=Np-Appos, type=apposition | — | no | — | — | — |
| g103 | 1:9!12, g104 | type=group | — | yes | — | — | — |
| g104 | 1:9!11, g105 | class=cl, rule=ADV-P | predication=verbless | no | — | — | — |
| g105 | 1:9!13, g106 | class=np, role=p, rule=AdvpNp | — | no | — | — | — |
| g106 | 1:9!14, g107 | class=np, rule=NPofNP | — | no | — | — | — |
| g107 | 1:9!15, 1:9!16 | class=np, rule=Np-Appos, type=apposition | — | no | — | — | — |
| g108 | 1:10!1, 1:10!2, g109 | class=cl, rule=V-O-ADV | — | yes | 1:12!2, 1:12!3, 1:12!1 | 1:10!10, 1:12!4 | 1:11!4, 1:11!10 |
| g109 | 1:10!3, g110 | class=pp, role=adv, rule=PrepNp | articular=true | yes | 1:12!2, 1:12!3, 1:12!1 | 1:10!10, 1:12!4 | 1:11!4, 1:11!10 |
| g110 | g111, g113 | class=np, rule=NP-CL, type=apposition | articular=true | yes | 1:12!2, 1:12!3, 1:12!1 | 1:10!10, 1:12!4 | 1:11!4, 1:11!10 |
| g111 | 1:10!4, g112 | class=np, rule=DetNP | articular=true | no | — | — | — |
| g112 | 1:10!5, 1:10!6 | class=np, rule=AdjpNp | — | no | — | — | — |
| g113 | 1:10!8, g114, g116 | class=cl, rule=V-ADV-O | clauseType=nominalized, junction=apposition | yes | 1:12!2, 1:12!3, 1:12!1 | 1:10!10, 1:12!4 | 1:11!4, 1:11!10 |
| g114 | 1:10!9, g115 | class=pp, role=adv, rule=PrepNp | articular=true | no | — | 1:10!10 | — |
| g115 | 1:10!10, 1:10!11 | class=np, rule=DetNP | articular=true | no | — | 1:10!10 | — |
| g116 | 1:10!7, g117 | class=np, role=o, rule=PronNP | — | yes | 1:12!2, 1:12!3, 1:12!1 | 1:12!4 | 1:11!4, 1:11!10 |
| g117 | g118, g135 | class=np, rule=NP-CL, type=apposition | — | yes | 1:12!2, 1:12!3, 1:12!1 | 1:12!4 | 1:11!4, 1:11!10 |
| g118 | g119, g129 | class=np, rule=NP-CL, type=apposition | — | yes | 1:12!2, 1:12!3, 1:12!1 | 1:12!4 | 1:11!4, 1:11!10 |
| g119 | 1:10!12, g120 | class=np, rule=Np-Appos, type=apposition | — | yes | — | — | 1:11!4, 1:11!10 |
| g120 | 1:11!1, g121 | class=np, rule=DetAdj | articular=true, junction=apposition | yes | — | — | 1:11!4, 1:11!10 |
| g121 | g122, g124 | class=adjp, rule=AdjpaAdjp | — | yes | — | — | 1:11!4, 1:11!10 |
| g122 | 1:11!2, g123 | class=adjp, rule=AdvpAdjp | — | no | — | — | 1:11!4 |
| g123 | 1:11!3, 1:11!4 | class=adjp, rule=DativeAdjp | — | no | — | — | 1:11!4 |
| g124 | 1:11!6, g125 | type=group | — | yes | — | — | 1:11!10 |
| g125 | 1:11!5, g126 | class=adjp, rule=AdvpAdjp | — | no | — | — | 1:11!10 |
| g126 | g127, 1:11!10 | class=adjp, rule=DativeAdjp | — | no | — | — | 1:11!10 |
| g127 | 1:11!7, g128 | class=np, rule=NpaNp | — | no | — | — | — |
| g128 | 1:11!8, 1:11!9 | type=group | — | no | — | — | — |
| g129 | 1:12!2, 1:12!3, g130 | class=cl, rule=V-IO-O | clauseType=nominalized, junction=apposition | yes | 1:12!2, 1:12!3, 1:12!1 | 1:12!4 | — |
| g130 | 1:12!1, g131 | class=np, role=o, rule=PronNP | — | no | 1:12!1 | 1:12!4 | — |
| g131 | 1:12!4, g132 | class=np, rule=NP-CL, type=apposition | — | no | — | 1:12!4 | — |
| g132 | 1:12!5, 1:12!6, g133 | class=cl, rule=S-VC-P | clauseType=nominalized, articular=true, junction=apposition | no | — | — | — |
| g133 | 1:12!7, g134 | class=np, role=p, rule=DetNP | articular=true | no | — | — | — |
| g134 | 1:12!8, 1:12!9 | class=np, rule=AdjpNp | — | no | — | — | — |
| g135 | 1:13!2, 1:13!3, g136, g138 | class=cl | Rule=ClCl, nodeId=570010130020160, junction=apposition | yes | — | — | — |
| g136 | 1:13!1, g137, 1:13!6 | class=cl, role=o, rule=O-ADV-V | clauseType=nominalized | no | — | — | — |
| g137 | 1:13!4, 1:13!5 | class=pp, role=adv, rule=PrepNp | — | no | — | — | — |
| g138 | 1:13!7, g139 | class=cl, role=adv, rule=sub-CL | — | no | — | — | — |
| g139 | g140, 1:13!10, 1:13!11, g141 | class=cl, rule=ADV-O-V-ADV | — | no | — | — | — |
| g140 | 1:13!8, 1:13!9 | class=pp, role=adv, rule=PrepNp | — | no | — | — | — |
| g141 | 1:13!12, g142 | class=pp, role=adv, rule=PrepNp | articular=true | no | — | — | — |
| g142 | 1:13!13, g143 | class=np, rule=DetNP | articular=true | no | — | — | — |
| g143 | 1:13!14, g144 | class=np, rule=NPofNP | — | no | — | — | — |
| g144 | 1:13!15, 1:13!16 | class=np, rule=DetNP | articular=true | no | — | — | — |
| g145 | 1:14!2, g146 | class=cl, rule=Conj-CL | — | yes | — | — | 1:14!6 |
| g146 | g147, g150, 1:14!7, g151 | class=cl | Rule=ClCl, nodeId=570010140010190 | yes | — | — | 1:14!6 |
| g147 | 1:14!1, g148 | class=pp, role=adv, rule=PrepNp | articular=true | no | — | — | — |
| g148 | 1:14!3, g149 | class=np, rule=DetNP | articular=true | no | — | — | — |
| g149 | 1:14!4, 1:14!5 | class=np, rule=AdjpNp | — | no | — | — | — |
| g150 | 1:14!6, 1:14!8 | class=cl, role=o, rule=O-V | — | no | — | — | 1:14!6 |
| g151 | 1:14!9, g152 | class=cl, role=o, rule=sub-CL | — | no | — | — | — |
| g152 | 1:14!10, g153, 1:14!18, g158 | rule=notCLbutCL2CL, type=group | — | no | — | — | — |
| g153 | g154, g156, 1:14!17 | class=cl, rule=P-S-VC | — | no | — | — | — |
| g154 | 1:14!11, g155 | class=pp, role=p, rule=AdvPp | — | no | — | — | — |
| g155 | 1:14!12, 1:14!13 | class=pp, rule=PrepNp | — | no | — | — | — |
| g156 | 1:14!14, g157 | class=np, role=s, rule=DetNP | articular=true | no | — | — | — |
| g157 | 1:14!15, 1:14!16 | class=np, rule=NPofNP | — | no | — | — | — |
| g158 | 1:14!19, 1:14!20 | class=pp, role=p, rule=PrepNp | — | no | — | — | — |
| g159 | 1:15!2, g160 | class=cl, rule=Conj-CL | — | yes | 1:16!4 | — | — |
| g160 | 1:15!1, g161, 1:15!5, g162, g163 | class=cl | Rule=ClCl, nodeId=570010150010300 | yes | 1:16!4 | — | — |
| g161 | 1:15!3, 1:15!4 | class=pp, role=adv, rule=PrepNp | — | no | — | — | — |
| g162 | 1:15!6, 1:15!7 | class=pp, role=adv, rule=PrepNp | — | no | — | — | — |
| g163 | 1:15!8, g164 | class=cl, role=adv, rule=sub-CL | — | yes | 1:16!4 | — | — |
| g164 | 1:15!9, 1:15!10, 1:15!11, g165, g168, g169 | class=cl | Rule=ClCl, nodeId=570010150090230 | yes | 1:16!4 | — | — |
| g165 | 1:16!1, g166, 1:16!4, g167 | role=adv, rule=notPPbutPP, type=group | — | no | 1:16!4 | — | — |
| g166 | 1:16!2, 1:16!3 | class=pp, rule=PrepNp | — | no | — | — | — |
| g167 | 1:16!5, 1:16!6 | class=pp, rule=PrepNp | — | no | — | — | — |
| g168 | 1:16!7, 1:16!8 | class=np, role=o2, rule=NpAdjp | — | no | — | — | — |
| g169 | g170, g171 | class=cl, rule=CLaCL | — | yes | — | — | — |
| g170 | 1:16!9, 1:16!10 | class=cl, rule=ADV-IO | predication=elided | no | — | — | — |
| g171 | 1:16!12, g172 | type=group | — | yes | — | — | — |
| g172 | g173, 1:16!14, g174 | class=cl, rule=ADV-IO-ADV | predication=elided | no | — | — | — |
| g173 | 1:16!11, 1:16!13 | class=advp, role=adv, rule=2Advp_h2 | — | no | — | — | — |
| g174 | g175, g177 | class=pp, role=adv, rule=aPpaPp | — | no | — | — | — |
| g175 | 1:16!15, g176 | type=group | — | no | — | — | — |
| g176 | 1:16!16, 1:16!17 | class=pp, rule=PrepNp | — | no | — | — | — |
| g177 | 1:16!18, g178 | type=group | — | no | — | — | — |
| g178 | 1:16!19, 1:16!20 | class=pp, rule=PrepNp | — | no | — | — | — |
| g179 | 1:17!2, g180 | class=cl, rule=Conj-CL | — | yes | 1:17!3 | — | — |
| g180 | g181, 1:17!6, 1:17!7, g183 | class=cl | Rule=ClCl2, nodeId=570010170010080 | no | 1:17!3 | — | — |
| g181 | 1:17!1, g182 | class=cl, role=adv, rule=sub-CL | — | no | 1:17!3 | — | — |
| g182 | 1:17!3, 1:17!4, 1:17!5 | class=cl, rule=O-V-O2 | — | no | 1:17!3 | — | — |
| g183 | 1:17!8, 1:17!9 | class=cl, role=adv, rule=sub-CL | — | no | — | — | — |
| g184 | 1:18!2, g185 | class=cl, rule=Conj-CL | — | yes | 1:18!10 | 1:18!9 | 1:18!5 |
| g185 | g186, 1:18!8, 1:18!9, 1:18!10 | class=cl | Rule=ClCl2, nodeId=570010180010090 | yes | 1:18!10 | 1:18!9 | 1:18!5 |
| g186 | 1:18!1, g187 | class=cl, role=adv, rule=sub-CL | — | yes | — | — | 1:18!5 |
| g187 | g188, g189 | class=cl, rule=CLaCL | — | yes | — | — | 1:18!5 |
| g188 | 1:18!3, 1:18!5, 1:18!4 | class=cl, rule=ADV-O-V | — | yes | — | — | 1:18!5 |
| g189 | 1:18!6, 1:18!7 | type=group | — | no | — | — | — |
| g190 | g191, 1:19!3, g192, g194 | class=cl | Rule=ClCl, nodeId=570010190010170 | no | — | — | 1:19!6, 1:19!17 |
| g191 | 1:19!1, 1:19!2 | class=np, role=s, rule=Np-Appos, type=apposition | — | no | — | — | — |
| g192 | 1:19!4, g193 | class=np, role=adv, rule=DetNP | articular=true | no | — | — | 1:19!6 |
| g193 | 1:19!5, 1:19!6 | class=np, rule=AdjpNp | — | no | — | — | 1:19!6 |
| g194 | 1:19!7, 1:19!8, g195 | class=cl, role=o | Rule=ClCl, nodeId=570010190070110 | no | — | — | 1:19!17 |
| g195 | 1:19!9, g196 | class=cl, role=adv, rule=sub-CL | — | no | — | — | 1:19!17 |
| g196 | 1:19!10, 1:19!11, 1:19!12, g197 | class=cl | Rule=ClCl, nodeId=570010190100080 | no | — | — | 1:19!17 |
| g197 | 1:19!13, g198 | class=cl, role=o, rule=that-VP | — | no | — | — | 1:19!17 |
| g198 | g199, 1:19!16, 1:19!17 | class=cl, rule=O-IO-V | — | no | — | — | 1:19!17 |
| g199 | 1:19!14, 1:19!15 | class=np, role=o, rule=AdvpNp | — | no | — | — | — |
| g200 | 1:20!1, 1:20!2, 1:20!3, 1:20!4, 1:20!5, g201 | class=cl | Rule=ClCl2, nodeId=570010200010070 | no | — | — | 1:20!5 |
| g201 | 1:20!6, 1:20!7 | class=pp, role=adv, rule=PrepNp | — | no | — | — | — |
| g202 | 1:20!8, g203, g205 | class=cl, rule=V-O-ADV | — | no | 1:20!13 | — | — |
| g203 | 1:20!9, g204 | class=np, role=o, rule=ofNPNP | articular=true | no | — | — | — |
| g204 | 1:20!10, 1:20!11 | class=np, rule=DetNP | articular=true | no | — | — | — |
| g205 | 1:20!12, 1:20!13 | class=pp, role=adv, rule=PrepNp | — | no | 1:20!13 | — | — |
| g206 | g207, 1:21!5, 1:21!6, g210 | class=cl, rule=ADV-V-IO-ADV | — | no | 1:21!11 | — | 1:21!3 |
| g207 | 1:21!1, g208 | class=cl, role=adv, rule=V-ADV | — | no | — | — | 1:21!3 |
| g208 | 1:21!2, g209 | class=np, role=adv, rule=DetNP | articular=true | no | — | — | 1:21!3 |
| g209 | 1:21!3, 1:21!4 | class=np, rule=NPofNP | — | no | — | — | 1:21!3 |
| g210 | 1:21!7, g211 | class=cl, role=adv | Rule=ClCl, nodeId=570010210070070 | no | 1:21!11 | — | — |
| g211 | 1:21!8, g212 | class=cl, role=o, rule=that-VP | — | no | 1:21!11 | — | — |
| g212 | g213, 1:21!13 | class=cl, rule=ADV-V | clauseType=nominalized | no | 1:21!11 | — | — |
| g213 | 1:21!9, g214 | class=pp, role=adv, rule=AdvPp | — | no | 1:21!11 | — | — |
| g214 | 1:21!10, g215 | class=pp, rule=PrepNp | — | no | 1:21!11 | — | — |
| g215 | 1:21!11, 1:21!12 | class=cl, rule=O-V | clauseType=nominalized | no | 1:21!11 | — | — |
| g216 | 1:22!2, g217 | class=cl, rule=Conj-CL | — | yes | — | — | — |
| g217 | g218, 1:22!4, 1:22!5, 1:22!6, g219 | class=cl | Rule=ClCl, nodeId=570010220010140 | yes | — | — | — |
| g218 | 1:22!1, 1:22!3 | class=advp, role=adv, rule=2Advp_h1 | — | no | — | — | — |
| g219 | 1:22!8, g220 | class=cl, role=adv, rule=sub-CL | — | yes | — | — | — |
| g220 | 1:22!7, g221 | class=cl | Rule=ClCl, nodeId=570010220070080 | no | — | — | — |
| g221 | 1:22!9, g222 | class=cl, role=o, rule=that-VP | — | no | — | — | — |
| g222 | g223, 1:22!14, 1:22!15 | class=cl, rule=ADV-V-IO | — | no | — | — | — |
| g223 | 1:22!10, g224 | class=pp, role=adv, rule=PrepNp | articular=true | no | — | — | — |
| g224 | 1:22!11, g225 | class=np, rule=DetNP | articular=true | no | — | — | — |
| g225 | 1:22!12, 1:22!13 | class=np, rule=NPofNP | — | no | — | — | — |
| g226 | 1:23!1, 1:23!2, g227 | class=cl, rule=V-O-S | — | no | 1:23!1 | — | — |
| g227 | g228, g234 | role=s, rule=2Np, type=group | — | no | — | — | — |
| g228 | 1:23!3, g229 | class=np, rule=Np-Appos, type=apposition | — | no | — | — | — |
| g229 | 1:23!4, g230 | class=np, rule=DetNP | articular=true, junction=apposition | no | — | — | — |
| g230 | g231, g232 | class=np, rule=NpPp | — | no | — | — | — |
| g231 | 1:23!5, 1:23!6 | class=np, rule=NPofNP | — | no | — | — | — |
| g232 | 1:23!7, g233 | class=pp, rule=PrepNp | — | no | — | — | — |
| g233 | 1:23!8, 1:23!9 | class=np, rule=Np-Appos, type=apposition | — | no | — | — | — |
| g234 | g235, g236 | class=np, rule=Np-Appos, type=apposition | — | no | — | — | — |
| g235 | 1:24!1, 1:24!2, 1:24!3, 1:24!4 | rule=NpNpNpNp, type=group | — | no | — | — | — |
| g236 | 1:24!5, g237 | class=np, rule=DetNP | articular=true, junction=apposition | no | — | — | — |
| g237 | 1:24!6, 1:24!7 | class=np, rule=NPofNP | — | no | — | — | — |
| g238 | g239, g244 | class=cl, rule=S-P | articular=true, predication=verbless | no | — | — | 1:25!2, 1:25!6, 1:25!7 |
| g239 | 1:25!1, g240 | class=np, role=s, rule=DetNP | articular=true | no | — | — | 1:25!2, 1:25!6 |
| g240 | 1:25!2, g241 | class=np, rule=NPofNP | — | no | — | — | 1:25!2, 1:25!6 |
| g241 | g242, g243 | class=np, rule=Np-Appos, type=apposition | articular=true | no | — | — | 1:25!6 |
| g242 | 1:25!3, 1:25!4 | class=np, rule=DetNP | articular=true | no | — | — | — |
| g243 | 1:25!5, 1:25!6 | class=np, rule=Np-Appos, type=apposition | junction=apposition | no | — | — | 1:25!6 |
| g244 | 1:25!7, g245 | class=pp, role=p, rule=PrepNp | articular=true | no | — | — | 1:25!7 |
| g245 | 1:25!8, g246 | class=np, rule=DetNP | articular=true | no | — | — | — |
| g246 | 1:25!9, 1:25!10 | class=np, rule=NPofNP | — | no | — | — | — |
