# Packets language and readability audit

December 11, 2026 · Local staging workspace · Synthetic lessons only

Students can switch written language support on and off. The student interface is bilingual in selected areas. English is still required for some navigation, instructions, feedback and accessibility features. The teacher interface is predominantly English.

## What students see

With one home language, a new shared-player file opens with translations visible. The button shows the language’s own name and its on/off state. Press it with a pointer, Space or Enter to change the display without losing the current item. Files offering several languages open in English. With four or more choices, open the Language menu to see the list. It closes and returns focus to the menu after a selection. Select a language to show it, then choose English or press the active language again to hide it. Shared-device reset restores the opening choice. Written language selection does not change recorded audio.

The separate Sound Check and adaptive word reading players have their own language buttons. Paper and Word copies use the language selected when the teacher creates them. Existing offline files contain their own copy of the player and keep their original behavior.

## Coverage

All rows below have 93 populated shared labels, eight tested HTML print direction types, a generated Word handout with translated directions, and language packs for both assessment players. The spoken column refers to the Word Sounds directions bank. Recordings and new written translations await fluent-speaker review. Glossary coverage refers to the six science terms in the multilingual family kit and twelve suggested math terms. Individual starter packs can keep a smaller teacher-selected glossary.

| Language | Code | Writing direction | Spoken bank | Starter science glossary | Starter math glossaries |
|---|---|---|---|---|---|
| Spanish | es | LTR | Yes | Yes | Yes |
| Portuguese (Brazil) | pt | LTR | Yes | Yes | Yes |
| French | fr | LTR | Yes | Yes | Yes |
| Arabic | ar | RTL | Yes | Yes | Yes |
| Vietnamese | vi | LTR | Yes | Yes | Yes |
| Chinese | zh | LTR | Yes | Yes | Yes |
| Somali | so | LTR | Yes | Yes | Yes |
| Haitian Creole | ht | LTR | Yes | Yes | Yes |
| Swahili | sw | LTR | Yes | Yes | Yes |
| Farsi / Dari | fa | RTL | Dari (fa-AF) | Yes | Yes |
| Lingala | ln | LTR | Yes | Yes | Yes |
| Kinyarwanda | rw | LTR | Yes | Yes | Yes |
| Kirundi | rn | LTR | Yes | Yes | Yes |
| Pashto | ps | RTL | Yes | Yes | Yes |

## Word Sounds coverage

All 14 home languages in the table have a bank of 48 spoken clips, including the new Haitian Creole, Swahili and Kirundi banks. The teacher chooses one spoken language for a file. The student can change or hide written help independently. English practice words and sounds stay in English.

## Additional Word Sounds languages

The digital Word Sounds picker also offers Ukrainian, Russian, Hindi, Bengali, Urdu, Nepali, Korean and Tagalog. These eight choices provide draft written support for common controls and 15 activity prompts. Some activities still use English. This addition does not cover print, other makers or recorded audio. The [16-language recorder](../dev-tools/more_languages_directions_canvas.jsx) includes [48 draft lines per language](packets-word-sounds-directions-more-languages-draft.md). The eight new scripts await speaker review and recording.

The player reuses the complete direction transcripts for 15 activities. These cover blending, counting sounds, decoding, tracing, mapping, missing letters, orthography, passages, sentences, segmentation, sentence matching, spelling bee, syllable blending, syllable counting and word scramble. Orthography and spelling bee share a prompt. Other activities retain the general introduction where a complete prompt is unavailable. Only selected languages and relevant prompts travel with the file.

## Fixes verified

- Shared student subtitles previously used 78% of their parent’s font size. They now match the parent or use one root font unit, whichever is larger. Direction paragraphs start at 1.125 root units, normally 18 px. Labels wrap and the toolbar can use another line. Reading tools can scale text up.
- Added draft wording for covering an answer, progress, replaying a word, question or sounds, and listening again. The progress bar receives a translated accessibility description.
- Adaptive word reading now refreshes a visible retry or audio error when students switch the language display.
- Word exports previously discarded ln, rw, rn and ps in the language filter despite having translations. The filter now uses the directions table. Saved language preferences also accept these four codes in 12 maker and report scripts.
- Translated direction boxes in shared print layouts and the checked page-specific styles now use a 12 pt minimum. Word directions, bilingual glossaries and family callouts use at least 12 pt.

- Both assessment players now reuse the shared control translations. The assessment choices themselves are excluded. Students can hide and restore control subtitles, including replay, slower playback, stopping and saving results.
- Reading tools now include translated tab names, custom size and color labels, and theme names. The spreadsheet copy action also has a subtitle.
- Added 108 draft translations to the three starter glossary tables and raised the ten-language cutoff in the affected builders, print and starter pack paths. The science kit now offers 14 languages.

## Remaining work, in priority order

1. **Student controls and error recovery.** Check the remaining dynamic hints, error messages, adult confirmations and results screens. The shared translator matches a fixed list of English control labels. Changed or dynamic text can miss that list.
2. **Reading tools and accessibility.** Some translated controls use CSS subtitles and an accessibility description while keeping their English accessible name. Check pronunciation, focus order and announcements with screen readers. Keep font names and English decoding targets intact.
3. **Optional glossaries.** Review the new terms in context, especially science vocabulary and the differences between a factor, product and quotient. The starter glossary tables do not cover all teacher-authored lessons. The voice preview table in `packets-read-along.js` has separate coverage that depends on voice availability.
4. **Teacher and family workflows.** The 33 page shells declare English. Maker settings, confirmations, result exports and teacher actions such as “Copy for a spreadsheet” need their own interface translation coverage. Family notes can be bilingual while the report surrounding them stays English. Check long handouts for page breaks with the larger type.
5. **Language review.** Ask fluent readers to check reading level, regional usage, accuracy and pronunciation, including the new labels and glossary entries. Automated checks establish presence and layout only.

## Reproduce

Run `node dev-tools/audit_packets_localization.cjs` from the repository root with Chrome installed. Use `--inventory` for JSON source locations and candidate strings. This list includes code fragments, brand names and lesson content. Review in context before translating.

The source scan covered 33 HTML pages and 74 scripts. Of 69 object literals containing at least six supported language keys, 68 contained all 14 codes. The remaining partial table contains the voice preview phrases described above. This heuristic does not find every constructed string or prove that a translation is displayed.

Chrome exercised all 14 languages at 320 and 1024 CSS pixels on a generated math lesson, including reading tools, feedback, completion and keyboard toggling. It also checked the two separate assessment players at 320 pixels on setup and the first item. In the 320 px family kit it selected each language, opened the six-term glossary, checked the translations against the source data, and switched back to English. No measured translated label fell below 16 px or overflowed its box in these runs. The audit rendered 112 print direction boxes with print media styles and checked text, size and bidirectional markup in 14 Word handouts. It did not inspect every activity, error path, physical printout, device, zoom setting or screen reader.

---

## December 28, 2026 Addendum (Wave 9)

The December 11, 2026 audit above is retained verbatim as the historical baseline. Subsequent Waves 1–9 expanded multilingual and accessibility coverage across the Packets suite:

- **Suite scale:** `67` Packets HTML pages (up from `33` HTML pages in the December 11 scan), plus embedded `math-studio/`.
- **Unified language & RTL parity:** `22` non-English home languages + English (`23` total), including `4` RTL languages (`ar` Arabic, `fa` Farsi/Dari, `ps` Pashto, `ur` Urdu), replacing the earlier `14`-language baseline across student and family workflows.
- **Logical RTL CSS & 4-theme Reading Comfort:** `60/60` Packets surfaces use logical RTL CSS properties alongside 4 themes (**Light, Dark, Warm Paper, High Contrast**) and **`Slower voice (0.85x)`**, paired with `24/24` themed Math Studio surfaces.
- **23-language family & student outputs:** Unified 23-language (`22` non-English + English, `4` RTL) support now covers the **Unified Student Learning Portfolio** (`packets-my-progress.html`), **IEP Family Prep sheets** (`packets-rti.html`), **District Console caregiver notes** (`packets-district-console.html`), **Secondary Literacy Profiles** (`packets-results.html`), and the **L1 Contrastive Phonology Lens** (`packets-pathway.html`).
- **Verification hygiene:** Live Chromium `axe-core` WCAG 2.2 AA verification covers `77/77` Packets + root pages and `25/25` embedded `math-studio/` runs across all 4 themes and Mobile `375px`, with `0` live `.innerHTML` sinks and `0` strict-CSP inline styles. Fluent-speaker review for lower-resource language strings remains recommended prior to district rollout.
