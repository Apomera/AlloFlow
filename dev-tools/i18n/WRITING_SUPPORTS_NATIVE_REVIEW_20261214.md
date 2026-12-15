# "Writing Supports" rename: translations for native review (2026-12-14)

The resource called "Writing Scaffolds" or "Sentence Frames" in the app is now "Writing Supports". 26 English strings in ui_strings.js changed. This file records what was written into the language packs, and what a native speaker should check.

- Written by Claude Code in three groups, with no native review. Applied with apply_stale_hand_fix.cjs from writing_supports_rename_handfix_20261214.json (this folder): 1,429 entries across 56 packs, of which 1,259 changed a pack value and 170 already matched.
- The six native-review-hold packs (acholi, chin_falam, chin_hakha, karen, lingala, marshallese) were updated for the three guarded keys only; see "Held packs" below. Their other 23 strings keep the wording for the old name. maay_maay is not touched.
- Per-pack review records were added for the 56 packs (record_pack_translation_review.cjs, reason writing-supports-rename-2026-12-14): 560 records, the 10 renamed keys that lang_source_baseline.json tracks. The other 16 keys are not in that baseline, so they need no record. Only the three guarded keys were blessed later, once the held packs had them (see "Held packs").
- Export labels: roster.type_frames is the only renamed key in the export label catalog. export_labels/<tag>.js (all four copies) was changed for that key only, in 50 document languages. Mongolian and Malay have no pack, so their value is a new fill in export_label_translations.json ("Бичих дэмжлэг", "Sokongan Penulisan"); the 13 other fills for the key now match the pack wording.
- A full run of build_export_label_catalog.cjs --write was not kept: on 2026-12-14 it also changed about 410 other labels that come from other sessions' unpublished pack work.
- 24 of the 26 strings were translated one by one. Two were derived:
  - tour.dbq_text: only the bolded tool name inside the existing translation was replaced. Latin, Pashto, Polish and Russian use an inflected form of the term; Italian also changes "agli" to "ai".
  - about.udl_action_p2_label: the chosen term in sentence case, followed by the pack's own closing punctuation.
- Left as they were because they already used the new wording or had no translation:
  - amharic tour.dbq_text: already uses the new wording, unchanged
  - amharic about.udl_action_p2_label: already uses the new wording, unchanged
  - bengali about.udl_action_p2_label: already uses the new wording, unchanged
  - burmese about.udl_action_p2_label: already uses the new wording, unchanged
  - esperanto about.udl_action_p2_label: already uses the new wording, unchanged
  - french about.udl_action_p2_label: already uses the new wording, unchanged
  - french_canadian about.udl_action_p2_label: already uses the new wording, unchanged
  - german tour.dbq_text: already uses the new wording, unchanged
  - german about.udl_action_p2_label: already uses the new wording, unchanged
  - hausa tour.dbq_text: already uses the new wording, unchanged
  - hausa about.udl_action_p2_label: already uses the new wording, unchanged
  - kirundi about.udl_action_p2_label: already uses the new wording, unchanged
  - lao tour.dbq_text: no translation in the pack, unchanged
  - lao about.udl_action_p2_label: already uses the new wording, unchanged
  - marathi about.udl_action_p2_label: already uses the new wording, unchanged
  - polish about.udl_action_p2_label: already uses the new wording, unchanged
  - portuguese_angola about.udl_action_p2_label: already uses the new wording, unchanged
  - portuguese_portugal about.udl_action_p2_label: already uses the new wording, unchanged
  - romanian tour.dbq_text: already uses the new wording, unchanged
  - romanian about.udl_action_p2_label: already uses the new wording, unchanged
  - russian about.udl_action_p2_label: already uses the new wording, unchanged
  - tagalog tour.dbq_text: already uses the new wording, unchanged
  - tagalog about.udl_action_p2_label: already uses the new wording, unchanged
  - telugu tour.dbq_text: already uses the new wording, unchanged
  - thai tour.dbq_text: already uses the new wording, unchanged
  - ukrainian tour.dbq_text: already uses the new wording, unchanged
  - ukrainian about.udl_action_p2_label: already uses the new wording, unchanged

## Held packs: NEEDS NATIVE REVIEW

Aaron approved this on 2026-12-14 so the rename is not blocked by the guarded-namespace check. Only three keys were touched: sidebar.tool_scaffolds, sidebar.tool_sentence_frames and glossary.dictionary_other_types_need_ai. It follows the Image Editor rename (38e17e4b0b): every term is lifted from the pack's own existing strings, nothing is composed from outside the pack, and a value that already said "writing supports" in the pack's words is kept.

- Applied with apply_stale_hand_fix.cjs from writing_supports_rename_held_packs_handfix_20261214.json: 13 values changed, 5 kept.
- Where each term comes from: acholi, chin_falam and marshallese, the pack's own sidebar.tool_scaffolds; chin_hakha and karen, the tool name inside the pack's own glossary.dictionary_other_types_need_ai sentence (karen without the plural marker); lingala, its source_start.scaffolds.
- The lower-case form is the same term with only the first word capitalised (acholi: taken from its about.udl_action_p2_label). Karen has no case, so both keys hold the same text.
- Lingala: the subject is now plural ("Bisungi ya Kokoma") and the verb "ezali" was left as it was. A reviewer should check the agreement.
- lang_source_baseline.json: the three keys were blessed after this (two of them were new to the baseline).

```
== acholi  (term: Kony me Coyo)
  sidebar.tool_scaffolds
     kept: Kony me Coyo
  sidebar.tool_sentence_frames
     was: Acaki me sentens
     now: Kony me coyo
  glossary.dictionary_other_types_need_ai
     was: Poko Tam ki Kony Coc mito AI. Yer Bok me Nyig Lok me tic ki buk gonyo lok ma tye iye.
     now: Poko Tam ki Kony me Coyo mito AI. Yer Bok me Nyig Lok me tic ki buk gonyo lok ma tye iye.
== chin_falam  (term: Caṭial Bawmhnak)
  sidebar.tool_scaffolds
     kept: Caṭial Bawmhnak
  sidebar.tool_sentence_frames
     was: Catluan tuah dan
     now: Caṭial bawmhnak
  glossary.dictionary_other_types_need_ai
     was: Ruahnak Ṭhennak le Cangan Bawmnak in AI an ṭul. A sungah um ciami ṭongfang cabu hman dingah Ṭongfang Sullam Cazin hril aw.
     now: Ruahnak Ṭhennak le Caṭial Bawmhnak in AI an ṭul. A sungah um ciami ṭongfang cabu hman dingah Ṭongfang Sullam Cazin hril aw.
== chin_hakha  (term: Caṭial Bawmhnak)
  sidebar.tool_scaffolds
     was: Tialnak Scaffolds
     now: Caṭial Bawmhnak
  sidebar.tool_sentence_frames
     was: Biatlang ṭialnak hmui
     now: Caṭial bawmhnak
  glossary.dictionary_other_types_need_ai
     kept: Ruahnak Ṭhennak le Caṭial Bawmhnak nih AI an herh. A chungah a um ciami biafang cauk hman awkah Biafang Sullam Cazin thim.
== karen  (term: တၢ်ကွဲးတၢ်မၤစၢၤ)
  sidebar.tool_scaffolds
     was: ကွဲးတၢ် Scaffolds
     now: တၢ်ကွဲးတၢ်မၤစၢၤ
  sidebar.tool_sentence_frames
     was: လံာ်ကျိၤအက့ၢ်အဂီၤ
     now: တၢ်ကွဲးတၢ်မၤစၢၤ
  glossary.dictionary_other_types_need_ai
     kept: တၢ်ရဲၣ်တၢ်ဆိကမိၣ် ဒီး တၢ်ကွဲးတၢ်မၤစၢၤတဖၣ်လိၣ်ဘၣ် AI လီၤ. ဃုထၢ တၢ်ကတိၤအခီပညီအစရီ ဒ်သိးကသူလံာ်ခီပညီလၢအအိၣ်ပာ်ပူၤအလီၢ်တက့ၢ်.
== lingala  (term: Bisungi ya Kokoma)
  sidebar.tool_scaffolds
     was: Kokoma Scaffolds
     now: Bisungi ya Kokoma
  sidebar.tool_sentence_frames
     was: Milongo ya bafrazɛ
     now: Bisungi ya kokoma
  glossary.dictionary_other_types_need_ai
     was: Bokaboli ya Makanisi mpe Lisungi ya Bokomi ezali na mposa ya AI. Poná Mokanda ya maloba mpo na kosalela diksionere ya kati na esika na yango.
     now: Bokaboli ya Makanisi mpe Bisungi ya Kokoma ezali na mposa ya AI. Poná Mokanda ya maloba mpo na kosalela diksionere ya kati na esika na yango.
== marshallese  (term: Kein Jipañ Jeje)
  sidebar.tool_scaffolds
     kept: Kein Jipañ Jeje
  sidebar.tool_sentence_frames
     was: Wāween jino jāntōj ko
     now: Kein jipañ jeje
  glossary.dictionary_other_types_need_ai
     was: Kōjāān Ḷōṃṇak im Jipañ in Jeje rej aikuji AI. Kāālōt Laajrak in Naan ñan kōjerbal tikjinede eo ilowaan ijelloḳin.
     now: Kōjāān Ḷōṃṇak im Kein Jipañ Jeje rej aikuji AI. Kāālōt Laajrak in Naan ñan kōjerbal tikjinede eo ilowaan ijelloḳin.
```

### Commit check: the kept translations are recorded as reviewed

29 pack values already said "writing supports" and were kept. check_staleness_delta.cjs used to count a pack as up to date only when its value changed in the same commit, so it listed all 29 although nothing was wrong with them. Aaron approved a change to the check on 2026-12-14:

- check_staleness_delta.cjs now also accepts a per-pack review record in lang_pack_review_baseline.json whose hashes match the new English and the pack's translation. This is the evidence check_lang_staleness.cjs already accepted. A pack with no changed translation and no matching record still fails.
- record_pack_translation_review.cjs now accepts a key whose English is reworded in the working tree and not committed yet. Before, it refused any key that was already blessed or was never in the baseline.

The 29 values:

- sidebar.tool_scaffolds, 18 packs: acholi, amharic, burmese, chin_falam, hausa, hmong, igbo, italian, khmer, kinyarwanda, kirundi, marshallese, portuguese_brazil, punjabi, tagalog, tigrinya, urdu, yoruba. The 15 packs outside the hold had a record from the main pass. acholi, chin_falam and marshallese were recorded on 2026-12-14.
- glossary.dictionary_other_types_need_ai, 11 packs: amharic, chin_hakha, french, german, haitian_creole, japanese, karen, malayalam, portuguese_portugal, spanish_castilian, swahili. All 11 were recorded on 2026-12-14.
- sidebar.tool_sentence_frames changed in all 62 packs and needs no record.

The 14 new records carry the reason writing-supports-rename-2026-12-14-kept-unchanged. The five in held packs (acholi, chin_falam, marshallese, chin_hakha, karen) end in -held-pack-needs-native-review. A record means the value was checked by the model against the new English. It is not a native review.

Result on the working tree, 2026-12-14: the three keys are clear in every pack. To commit the rename, include lang_pack_review_baseline.json and lang_source_baseline.json with ui_strings.js and the packs. In hook mode the check reads the records from the commit itself.

Still listed by the check:

- Not blocking: renamed strings outside the guarded namespaces. These are the held packs' other strings, which keep the old wording, and renamed strings that are not in the English baseline and so have no review record.
- Blocking, from another session's "Adapted Text" rename: guided.detail.alignment.example, guided.detail.lesson_plan.example and guided.detail.simplified.example, 53 packs each.

## Group 1

19 languages x 24 keys = 456 strings. File parses as JSON, has no \uXXXX escapes, and every language holds every key of its worklist.

### Term chosen for "Writing Supports"

| Language | Term (name form) | Running-text form | Source |
|---|---|---|---|
| amharic | የጽሑፍ ድጋፎች | የጽሑፍ ድጋፎች (ለጽሑፍ ድጋፎች / የጽሑፍ ድጋፎችን when inflected) | already the pack's main wording |
| arabic | دعامات الكتابة | same | pack had it in lesson_map; replaces سقالات الكتابة |
| bengali | লেখার সহায়তা | same | pack had it in about + teacher_ui |
| burmese | စာရေးခြင်း အထောက်အကူများ | same | already the pack's main wording |
| chinese_simplified | 写作辅助 | same | new; replaces 写作支架 |
| chinese_traditional | 寫作輔助 | same | new; replaces 寫作支架 / 寫作鷹架 |
| dari | ابزارهای کمکی نوشتن | same | new (pack had الگوهای کمکی نوشتن) |
| dutch | Schrijfondersteuning | schrijfondersteuning | pack had it in scaffolds.title |
| esperanto | Skribaj Helpiloj | skribaj helpiloj (label: Skribaj helpiloj) | pack had it in sidebar / source_start / about |
| farsi | ابزارهای کمکی نوشتن | same | new (pack had قالب‌های کمکی نوشتن) |
| french | Aides à l'écriture | aides à l'écriture | pack had it in about + glossary |
| french_canadian | Aides à l'écriture | aides à l'écriture | pack had it in about |
| german | Schreibhilfen | Schreibhilfen | pack had it in 4 keys |
| greek | Βοηθήματα γραφής (mid-sentence name: Βοηθήματα Γραφής) | βοηθήματα γραφής | new; pack had Υποστηρίγματα γραφής once |
| gujarati | લેખન સહાય | same | pack had it in teacher_ui |
| haitian_creole | Sipò Ekriti | sipò ekriti | pack had it in glossary + roster desc |
| hausa | Tallafin Rubutu | tallafin rubutu | already the pack's main wording |
| hebrew | עזרי כתיבה | עזרי כתיבה / עזרי הכתיבה (definite) | new; replaces פיגומי כתיבה |
| hindi | लेखन सहायता | same | pack had it in status_steps |

### Decisions a reviewer should know about

- **Strings identical to "current".** Where the pack's old wording already was the chosen "support" term, the string is returned unchanged: hausa 13 keys, amharic 11, burmese 7, german 4, french 2, bengali 2, and 1 each in arabic, dutch, esperanto, french_canadian, gujarati, haitian_creole, hindi. None equals the English text.
- **Localized punctuation kept from "current"** in adventure.scaffolds_custom_instructions and the glossary key: each pack's own quote marks (« », „ “, ‘ ’, 「 」, ' ') and its own "e.g." word (ex., z. B., bijv., π.χ., مثلاً, לדוגמה, 例如 ...). I did not convert these to the English ' ' and "e.g.". Trailing ".", "..." and "…" match the English in every string (native full stops ። । ။ 。 where the pack uses them).
- **Casing.** Standalone titles use each pack's title style. Where the English names the resource mid-sentence ("Also make Writing Supports ...", "... portfolio exported."), the term is capitalized in French, Dutch, Greek, Esperanto, Haitian Creole and Hausa. Exception: french_canadian glossary key keeps the lowercase the pack uses for both names in that sentence ("Le tri de concepts et les aides à l’écriture ...").
- **French apostrophes.** The term is written with a straight apostrophe (as most of the pack does), except the french_canadian glossary key, which keeps that string's typographic ’ throughout.
- **Broken "current" values replaced outright** (they were half-English or garbled): german roster.type_frames ("Gesendetence Frames"); bengali tour/sidebar/scaffolds.title/scaffolds.edit/roster.*/blueprint/status_steps; amharic tour, roster.type_frames, blueprint; burmese tour, roster.type_frames, blueprint; greek tour, roster.type_frames, blueprint; hindi tour, roster.type_frames, blueprint; hausa scaffolds.edit, roster.type_frames; farsi + dari status_steps ("سقاخیرت"); chinese_traditional scaffolds.edit (had a Simplified character).
- **scaffolds.rubric_stale** now has a plural subject ("the writing supports changed"); the subject was made plural, with verb agreement changed where the language marks it (amharic, arabic, farsi, dari, french, german, greek, hebrew; haitian_creole takes the plural marker "yo"). The "it was not added / generate it again" part still refers to the rubric, as in "current".
- **esperanto scaffolds.rubric_stale and french_canadian teacher_ui.writing_scaffolds_exported** had no "current" (null); written fresh.

### Low-confidence list (a native speaker should check)

Ordered from least to most confident.

1. **hausa** - whole set is modest confidence. Weakest: roster.type_frames_desc ("Kalmomin fara jimla, tsarin sakin layi da jagororin tattaunawa ..."), my own coinages for sentence starters / paragraph frames / discussion prompts. Also "Tallafin rubutu ya shirya." and "Yi tallafin rubutu".
2. **burmese** - term is the pack's own, but roster.type_frames_desc (ဝါကျအစပြုစကားစုများ / စာပိုဒ်ဘောင်များ / ဆွေးနွေးမှုလမ်းညွှန်များ) is my construction and unverified.
3. **amharic** - roster.type_frames_desc (የዓረፍተ ነገር መጀመሪያዎች / የአንቀጽ ቅርጾች / የውይይት መነሻዎች) unverified; cmd.generate_sentence_frames keeps the pack's verb "ሥራ" for "Make", which can also read as the noun "work".
4. **dari** - term "ابزارهای کمکی نوشتن" is a Persian-style rendering ("auxiliary writing tools"); an Afghan reader may prefer وسایل کمکی نوشتن or مواد ممد. roster.type_frames_desc uses "پاراگراف" and "آغازگرهای جمله", also unverified for Dari.
5. **farsi** - same term; it means "writing aids/tools" rather than literally "supports". Natural, but a reviewer may prefer another word. "راهنماهای بحث" for discussion prompts follows the pack's "راهنمای نوشتن" for writing prompts.
6. **haitian_creole** - "Sipò Ekriti" follows the pack; "Sipò pou Ekriti" may read more naturally. roster.type_frames_desc "Kòmansman fraz" (sentence starters) is unverified.
7. **esperanto** - scaffolds.rubric_stale: "taksa rubriko" for an assessment rubric is a guess (no pack value to copy). Title-casing "Skribaj Helpiloj" vs the label "Skribaj helpiloj" mirrors the English and the pack is mixed on this.
8. **gujarati** - scaffolds.rubric_stale: I changed the agreement to feminine ("બદલાઈ ... ઉમેરાઈ નથી") to fit લેખન સહાય and રુબ્રિક; roster.type_frames_desc "વાક્યની શરૂઆતના શબ્દો" is a descriptive rendering of sentence starters.
9. **bengali** - choice between লেখার সহায়তা (chosen) and লেখার সহায়ক is a judgement call; "বাক্য শুরুর অংশ" for sentence starters is descriptive.
10. **hindi** - लेखन सहायता chosen over the pack's other variant लेखन सहारे; "वाक्य के शुरुआती अंश" for sentence starters is descriptive.
11. **greek** - "Βοηθήματα γραφής" chosen over the pack's single "Υποστηρίγματα γραφής"; "Εναρκτήριες φράσεις" for sentence starters drops the word "sentence".
12. **arabic** - دعامات الكتابة is accurate, but some reviewers may prefer مُعينات الكتابة ("writing aids"). roster desc uses "بدايات الجمل".
13. **chinese_simplified / chinese_traditional** - 写作辅助 / 寫作輔助 chosen over 写作支持 / 寫作支持; both are acceptable, a reviewer may have a preference. "句子开头语 / 句子開頭語" for sentence starters.
14. **dutch** - "Schrijfondersteuning" is uncountable, so "Maak schrijfondersteuning" is slightly stiff; "discussieprompts" follows the pack's "schrijfprompts".
15. **hebrew** - "פתיחי משפטים" for sentence starters (alternative: פותחי משפטים).

Confident: french, french_canadian, german.

## Group 2

19 languages x 24 keys = 456 strings. 389 differ from the pack's current value; 67 are identical to current because it already said the right thing.

### Term chosen for "Writing Supports"

| Language | Name / title form | Running-text form | Was it already in the pack? |
|---|---|---|---|
| hmong | Kev Pab Txhawb Sau Ntawv | kev pab txhawb sau ntawv | yes, majority term |
| igbo | Ihe Nkwado Ide Ihe | ihe nkwado ide ihe | yes, majority term |
| indonesian | Dukungan Menulis | dukungan menulis | yes (1 key); replaces "Perancah/Kerangka Menulis" |
| italian | Supporti per la scrittura | supporti per la scrittura | yes, majority term |
| japanese | ライティング支援 | same | yes (4 keys); replaces ライティングスキャフォールド |
| kannada | ಬರವಣಿಗೆ ಬೆಂಬಲ | same (inflected: ಬೆಂಬಲವನ್ನು, ಬೆಂಬಲಕ್ಕೆ) | only inside "ಬರವಣಿಗೆ ಬೆಂಬಲ ಚೌಕಟ್ಟುಗಳು"; replaces ಸ್ಕ್ಯಾಫೋಲ್ಡ್‌ಗಳು |
| khmer | ជំនួយសម្រាប់ការសរសេរ | same | yes, majority term |
| kinyarwanda | Inkunga zo Kwandika | inkunga zo kwandika | yes, majority term |
| kirundi | Imfashanyo zo Kwandika | imfashanyo zo kwandika | yes, majority term |
| korean | 쓰기 도움 자료 | same | yes (1 key); replaces 쓰기 스캐폴드 |
| lao | ຕົວຊ່ວຍການຂຽນ | same | yes (1 key); replaces ຂົວການຂຽນ ("writing bridge") |
| latin | Adminicula Scribendi | adminicula scribendi (inflected: adminiculis, Adminiculorum) | yes (3 keys); replaces "Fulcra Scrīptiōnis" |
| malayalam | എഴുത്ത് സഹായങ്ങൾ | same (inflected: സഹായങ്ങളും, സഹായങ്ങൾക്കും, സഹായങ്ങളുടെ) | yes (1 key); replaces സ്കാഫോൾഡുകൾ |
| marathi | लेखन आधार | same (oblique: लेखन आधारांसाठी) | yes (4 keys); replaces स्कॅफोल्ड्स |
| nepali | लेखन सहायता | same | majority term was "लेखन सहायता ढाँचा"; dropped ढाँचा ("frame") |
| pashto | د لیکلو مرستې | same (oblique: د لیکلو د مرستو) | yes (5 keys); replaces "مرستندویه چوکاټونه" (helping frames) |
| polish | Wsparcie pisania | wsparcie pisania (genitive: wsparcia pisania) | yes (4 keys); replaces "Pisemne wsparcie" and "rusztowania pisarskie" |
| portuguese_angola | Apoios à Escrita | apoios à escrita | yes (4 keys, including the tool's own title) |
| portuguese_brazil | Suportes de Escrita | suportes de escrita | yes, majority term |

### Decisions that apply to several languages

- Where rule 1 (keep current wording) and rule 3 (punctuation as in English) pulled apart, I kept what the pack already does: native full stops (。 । ។), localized quote marks around the example (Polish „…”, Japanese 「…」, Pashto «…», Nepali ‘…’, Lao “…”), and each pack's own abbreviation for "e.g." (es., np., ex.:, mis., 例：, 예:, ಉದಾ., उदा., and so on). "..." and "…" endings and parentheses match the English in every string.
- Languages that inflect do not show the term as one fixed string in every key (Polish, Latin, Kannada, Malayalam, Marathi, Pashto, and "ku nkunga / ku mfashanyo" in Kinyarwanda and Kirundi). A plain substring check for the term will miss those keys.
- Indonesian uses the serial comma in roster.type_frames_desc ("..., kerangka paragraf, dan ..."), which is the Indonesian standard; the English has none.
- Latin: the pack mixes macron and plain spelling. I used plain "Adminicula Scribendi" everywhere except glossary.dictionary_other_types_need_ai, whose sentence is fully macronized, so it has "Adminicula Scrībendī".

### Strings and languages where I am not confident a native speaker would accept the wording

Lowest confidence (please get a native check):

- **kirundi**: roster.type_frames_desc, adventure.scaffolds_custom_instructions and status_steps.constructing_scaffolds were English or mixed machine output, so all three are new sentences from me ("Intango z'interuro, ibishusho vy'ibika n'ibibazo vyo kuganirako bijanye n'urugero rw'ubumenyi"; "... (akarorero, 'Shiramwo amajambo ahuza')."; "Turubaka imfashanyo zo kwandika..."). Also the agreement I changed in cmd.generate_sentence_frames_hint ("zihereye") and scaffolds.rubric_stale ("zarahindutse").
- **kinyarwanda**: roster.type_frames_desc (new), and adventure.scaffolds_custom_instructions, where the current text had dropped the example, so I added "(urugero, 'Shyiramo amagambo ahuza')". Agreement in scaffolds.rubric_stale ("zahindutse").
- **lao**: scaffolds.rubric_stale and teacher_ui.writing_scaffolds_exported had no current translation. I wrote them without seeing how the pack translates "rubric" (I used ເກນການໃຫ້ຄະແນນ) or "portfolio" (I used ແຟ້ມສະສົມຜົນງານ). roster.type_frames_desc is also new.
- **hmong**: roster.type_frames_desc ("Cov lus pib kab lus, cov qauv nqe lus thiab cov lus qhia sib tham ...").
- **igbo**: roster.type_frames_desc ("Mmalite ahịrịokwu, ụkpụrụ paragraf na ntuziaka mkparịta ụka ...").
- **pashto**: roster.type_frames_desc ("د جملو پیلونه، د پراګرافونو چوکاټونه او د بحث پوښتنې ..."); status_steps.constructing_scaffolds, rewritten because the current value was corrupt; and the feminine plural agreement I applied (سمې, جوړې, بدلې شوې).
- **latin**: scaffolds.rubric_stale (no current; "rubrica" is my word for rubric), status_steps.constructing_scaffolds (current was English), "formulae paragraphorum" and "incitamenta disputandi" in the description.

Medium confidence (understandable, but a reviewer may prefer another word):

- **portuguese_brazil**: "Suportes de Escrita" is the pack's term and a literal match, but "suportes de escrita" can also mean writing media (paper, screen). "Apoios à Escrita" is the alternative.
- **portuguese_angola**: the pack was split ("Suportes de Escrita" in about 12 keys, "Apoios à Escrita" in 4, including the tool title). I chose "Apoios à Escrita" as the more idiomatic European-norm wording, so more strings changed here than the English strictly required. Say if you want "Suportes de Escrita" to match Brazil.
- **polish**: "Wsparcie pisania" is a mass noun, so "Utwórz / Generuję wsparcie pisania" reads slightly stiff. "Pomoce do pisania" is the countable alternative. In the description I used "pytania do dyskusji" (discussion questions) for "discussion prompts" and "poziom biegłości" for proficiency level.
- **kannada**: ಬೆಂಬಲ is a singular mass noun ("writing support"), so "ಬರವಣಿಗೆ ಬೆಂಬಲವನ್ನು ರಚಿಸಿ" is a little abstract. "ವಾಕ್ಯ ಆರಂಭಗಳು" for sentence starters is my coinage.
- **marathi**: "लेखन आधार" can also be read as "basis for writing"; "लेखन सहाय्य" is the alternative already in the pack. "वाक्यारंभ" for sentence starters is formal.
- **malayalam**: "വാക്യ തുടക്കങ്ങൾ" (sentence starters) and "ഖണ്ഡിക മാതൃകകൾ" (paragraph frames) are new; the export string uses a genitive ("എഴുത്ത് സഹായങ്ങളുടെ പോർട്ട്ഫോളിയോ").
- **nepali**: "वाक्य थालनी" for sentence starters; the term is treated as singular ("लेखन सहायता तयार छ।").
- **khmer**: roster.type_frames_desc is new (list items separated by spaces, Khmer style); adventure.scaffolds_custom_instructions now has "សម្រាប់" twice in a row.
- **japanese**: "ライティング支援を作成" treats an abstract noun as something you create. I left the pack's "遷移語" (transition words) untouched although つなぎ言葉 would be more natural.
- **korean**: "토론 프롬프트" follows the pack's "쓰기 프롬프트"; "토론 질문" may read more naturally.

Confident: **italian**, **indonesian**.

## Group 3

18 languages x 24 keys = 432 strings. Every worklist had the same 24 keys and the same English.
JSON parsed with node; no `\uXXXX` escapes; all values NFC; every worklist key present, no extras.

### Term chosen per language

| Language | Name / title form | Running-text form | Was it already in the pack? |
|---|---|---|---|
| portuguese_portugal | Apoios à Escrita | apoios à escrita | Yes, in 2 keys. Pack majority was "Suportes de Escrita" |
| punjabi | ਲਿਖਾਈ ਸਹਾਇਤਾ | same | Yes, pack majority |
| romanian | Sprijin pentru scriere | sprijin(ul) pentru scriere | Yes, in 2 keys. Pack majority was "Schele de scriere" |
| russian | Опоры для письма | опоры для письма (declined: опор / опорам для письма) | Yes, in 3 keys. Pack majority was "Письменные опоры" |
| somali | Taageerooyinka Qoraalka | taageerooyinka qoraalka (subject form: qoraalku) | Yes, with two spellings (see below) |
| spanish_castilian | Apoyos de Escritura | apoyos de escritura | Yes, in 1 key. Pack majority was "Andamiajes de Escritura" |
| spanish_latin_america | Apoyos de Escritura | apoyos de escritura | Yes, in 1 key. Pack majority was "Andamiajes de Escritura" |
| swahili | Misaada ya Uandishi | misaada ya uandishi | Yes, in 3 keys |
| tagalog | Mga Gabay sa Pagsulat | mga gabay sa pagsulat | Yes, pack majority |
| tamil | எழுத்து உதவிகள் | same (case endings: உதவிகளை / உதவிகளுக்கு) | Yes, in 1 key |
| telugu | రచనా సహాయకాలు | same (case endings: సహాయకాలను / సహాయకాలకు / సహాయకాల) | Close variants in 3 keys |
| thai | ตัวช่วยการเขียน | same | Yes, in 1 key. Pack majority was "สะพานการเขียน" |
| tigrinya | ሓገዝ ጽሕፈት | same | Yes, pack majority |
| turkish | Yazma Destekleri | yazma destekleri | Yes, in 4 keys |
| ukrainian | Опори для письма | опори для письма (declined: опор для письма) | Yes, in 5 keys. Pack majority was "Письмові опори" |
| urdu | تحریری معاونت | same | Yes, pack majority |
| vietnamese | Hỗ trợ viết | hỗ trợ viết / phần hỗ trợ viết | No. Pack used "Khung hỗ trợ viết" |
| yoruba | Àwọn Ìrànlọ́wọ́ Ìkọ̀wé | àwọn ìrànlọ́wọ́ ìkọ̀wé | Yes, pack majority |

### Decisions the applier should know about

1. **Some values are returned identical to "current".** Where the pack already used the chosen term, nothing needed to change (for example 10 Urdu keys, 7 Punjabi, 7 Tigrinya, 7 Tagalog, 5 Turkish). This is intended, not a skipped key.

2. **Four packs move away from their majority wording**, because the majority wording carries a different meaning to a teacher:
   - portuguese_portugal: "suportes de escrita" in Portuguese schooling usually means the medium you write on (paper, screen). "Apoios à Escrita" is the pack's own wording in two newer keys.
   - russian / ukrainian: "письменные опоры / письмові опори" reads as "supports in written form". "Опоры для письма / Опори для письма" says "supports for writing" and was already in the pack.
   - vietnamese: "Khung hỗ trợ" is the usual rendering of "scaffolding" (khung = frame), so "Khung" was dropped. In three full sentences I wrote "phần hỗ trợ viết" so the phrase reads as a noun.
   If you would rather keep the pack majority, the swap is mechanical.

3. **Trailing punctuation follows each pack's existing convention, not the ASCII English character**, in four languages. This matches what "current" does in the same keys:
   - thai: no sentence-final full stop (6 keys end without "."). "..." and "…" are kept.
   - punjabi "।", tigrinya "።", urdu "۔" in place of ".".
   If your check needs a literal ".", these are the keys to adjust.

4. **Quotation marks are kept as "current" has them**, not converted to the English single quotes: romanian „…”, russian and ukrainian «…», tigrinya «…» in `adventure.scaffolds_custom_instructions`; russian «…» around feature names and urdu "فرہنگ" in `glossary.dictionary_other_types_need_ai`. I added none.

5. **Casing.** Keys whose English is "Writing Supports" get the pack's title style, including two Spanish keys and one Portuguese key that were sentence case before (`blueprint.tools.scaffolds`, `lesson_map.grab_frames_title`). Romanian, Russian, Ukrainian and Vietnamese capitalise only the first word, as those packs do. In `glossary.dictionary_other_types_need_ai` I kept each pack's existing casing of the two feature names.

6. **somali spelling.** The pack spelled the word both "Tageerooyinka" (majority) and "Taageerooyinka". I used "Taageerooyinka" (standard long vowel) in all 24 keys. Three keys use the subject form "qoraalku / Qoraalku" where the term is the subject of the sentence.

7. **English words left in place because "current" keeps them:** "AI" (several packs), tagalog "prompt", "portfolio", "available", "I-edit".

### Low-confidence list

I do not have native-speaker review for any of these. Ordered from least to most confident.

- **tigrinya — all 24 keys, lowest confidence.** The term is the pack's own, but I am unsure of: `roster.type_frames_desc` (word choices መጀመሪታት ምሉእ ሓሳብ for sentence starters, ሕጡበ-ጽሑፍ for paragraph, መበገሲታት ዘተ for discussion prompts, and the -ን…-ን coordination); singular verb agreement in `status_steps.constructing_scaffolds` (ይህነጽ ኣሎ) and `cmd.generate_sentence_frames_ready` (ተዳልዩ).
- **somali** — `roster.type_frames_desc` ("Bilowyada weedhaha", "tuducyada" for paragraphs, "doodda" for discussion); plural verb "way isbeddeleen" in `scaffolds.rubric_stale`; the subject-marked forms; the spelling choice above.
- **yoruba** — `roster.type_frames_desc` ("ìbẹ̀rẹ̀ gbólóhùn", "ìgbékalẹ̀ ìpínrọ̀", "ìtọ́sọ́nà ìjíròrò"); "tún wọn ṣẹ̀dá" in `scaffolds.empty_resource`; `scaffolds.edit` keeps the pack's untoned "Ṣatunṣe".
- **punjabi** — `roster.type_frames_desc` ("ਵਾਕ ਸ਼ੁਰੂ ਕਰਨ ਵਾਲੇ ਵਾਕੰਸ਼", "ਪੈਰੇ ਦੇ ਢਾਂਚੇ"); the term is a singular feminine noun, so verbs were changed to feminine singular in 4 keys.
- **tamil** — the term itself ("எழுத்து உதவிகள்" = writing aids; "எழுத்து" can also read as "letter"); `roster.type_frames_desc`; `teacher_ui.writing_scaffolds_exported`.
- **telugu** — the term ("రచనా సహాయకాలు"; the pack mixes రచన / రచనా); "పేరా చట్రాలు" for paragraph frames.
- **vietnamese** — the new term (see decision 2); "Mẫu mở đầu câu" for sentence starters.
- **swahili** — "Vianzio vya sentensi" for sentence starters; class agreement "ilibadilika / iko tayari" with "misaada".
- **thai** — "โจทย์การอภิปราย" for discussion prompts (reuses the pack's "โจทย์"; "ประเด็นอภิปราย" may read more naturally); list written with spaces, not commas.
- **urdu** — `roster.type_frames_desc` ("جملوں کے ابتدائی الفاظ", "تبادلۂ خیال کے اشارے").
- **tagalog** — kept the pack's "Mga Gabay sa Pagsulat" (literally "writing guides"). "Mga Pantulong sa Pagsulat" (writing aids) is closer to "supports" if a reviewer prefers it.
- **romanian** — the term is a singular mass noun, so sentences use "sprijinul pentru scriere"; `teacher_ui.writing_scaffolds_exported` keeps the pack's apposition "Portofoliul Sprijin pentru scriere"; `adventure.scaffolds_custom_instructions` uses "privind" to avoid "pentru … pentru".
- **portuguese_portugal** — `teacher_ui.writing_scaffolds_exported` is new ("current" was null): "Portefólio" is the European spelling but I could not see what the pack uses elsewhere. `status_steps.constructing_scaffolds` keeps the pack's Brazilian-style gerund "Construindo".
- **spanish_castilian** — `teacher_ui.writing_scaffolds_exported` is new ("current" was null): "Portafolio", matching the Latin America pack; Spain also uses "porfolio". "indicaciones para el debate" reuses the pack's "indicaciones" for prompts.
- **spanish_latin_america, russian, ukrainian, turkish** — confident, apart from the term choice explained in decision 2.
