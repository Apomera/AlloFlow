# Sequence order rules and Concept Sort "Ask why": translations for native review (2026-12-15)

44 strings were added by hand to the 56 language packs that are not on native-review hold, 2,464 values in all. A model wrote them. Nobody has reviewed them natively. The six held packs (acholi, chin_falam, chin_hakha, karen, lingala, marshallese) were left alone and show the English.

- Payload: order_rules_ask_why_handfix_20261215.json. It was applied with apply_stale_hand_fix.cjs, and a second dry run found 0 left to write.
- The 44 keys:
  - 26 timeline.order_rules.* and timeline.game.* strings for the order rules and path badges;
  - 5 concept_sort.* strings for "Ask why" and "Teacher asked";
  - 13 strings for the student note on a step or card ("Why does this fit here?", "Your note" and the rest). These 13 were never registered before, so they showed in English in every language.
- All 44 keys were added to lang_source_baseline.json, so a later English reword is caught.
- Five of them are also export labels: concept_sort.ask_reason_short, placement_reason_prompt and placement_reason_requested, plus timeline.order_rules.either_order and path_option. They were added to export_label_keys.json and filled in export_labels/ for 48 document languages.

## Problems seen in existing pack strings (not changed)

- Dari and Farsi: timeline.game.why_label is Arabic ("لماذا؟"). check_order and arrange_instruction are partly Arabic.
- Some packs have half-English check_order or arrange_instruction, for example German "Prüfen Order", Indonesian "Periksa Order" and Swahili "Angalia Order".


## Group 1

General: "Your note" is the same for both keys in every language. saved_toggle = prompt + "(Note added)". badge_either, either_order, parallel_step_badge, swap_accept use one "either order" phrase per language. path_option uses the same word as path_label / path_main (the pack's guided.path_label). "AI" is translated (KI, IA, YZ, هوش مصنوعی, etc.) except in Indonesian and Vietnamese, where "AI" is the normal word.

Ref-sheet problems seen (not fixed, outside scope): dari/farsi `timeline.game.why_label` is Arabic "لماذا؟", `check_order` "تحقق از ترتیب" and `arrange_instruction` "رتِّب..." are Arabic-mixed. Several packs have half-English `arrange_instruction` / `check_order` (german "Prüfen Order", indonesian "Periksa Order", swahili "Angalia Order", etc.). I used "چرا" for Why in Dari and Farsi.

| lang | path | either order | branch / branching | cycle |
|---|---|---|---|---|
| amharic | መንገድ | በማንኛውም ቅደም ተከተል | ቅርንጫፍ | ዑደት |
| burmese | လမ်းကြောင်း | မည်သည့်အစီအစဉ်ဖြင့်မဆို | အကိုင်းအခက် / အကိုင်းအခက်ခွဲခြင်း | စက်ဝန်း |
| dari | مسیر | به هر ترتیب | شاخه / شاخه‌دار | چرخه |
| farsi | مسیر | به هر ترتیب | شاخه / شاخه‌دار | چرخه |
| german | Pfad | beliebige Reihenfolge | Zweig / Verzweigung | Kreislauf |
| haitian_creole | Pakou | nenpòt lòd | Branchman | Sik |
| hindi | पथ | किसी भी क्रम में | शाखा / शाखाएँ | चक्र |
| indonesian | Alur | urutan bebas | Cabang / Bercabang | Siklus |
| kannada | ಮಾರ್ಗ | ಯಾವುದೇ ಕ್ರಮದಲ್ಲಿ | ಶಾಖೆ / ಶಾಖೆಗಳು | ಚಕ್ರ |
| kirundi | Inzira | urutonde urwo ari rwo rwose | Ishami / Amashami | Uruziga |
| latin | Iter | quolibet ordine | Rāmus / Ramificatio | Circulus |
| nepali | मार्ग | जुनसुकै क्रममा | शाखा / शाखाहरू | चक्र |
| portuguese_angola | Percurso | qualquer ordem | Ramo / Ramificação | Ciclo |
| punjabi | ਮਾਰਗ | ਕਿਸੇ ਵੀ ਕ੍ਰਮ ਵਿੱਚ | ਸ਼ਾਖਾ / ਸ਼ਾਖਾਵਾਂ | ਚੱਕਰ |
| somali | Waddada (waddo) | nidaam kasta | Laan / Laamo | Wareeg |
| swahili | Njia | mpangilio wowote | Tawi / Matawi | Mzunguko |
| telugu | మార్గం | ఏ క్రమంలోనైనా | శాఖ / శాఖలు | చక్రం |
| turkish | Yol | her iki sırada da | Dal / Dallanma | Döngü |
| vietnamese | Lộ trình | thứ tự nào cũng được | Nhánh / Phân nhánh | Chu trình |

### Low-confidence strings (native review suggested)

- **amharic**: structure_cycle_badge (ምዕራፍ for "stage"); either_order_blocked; AI rendered as "ሰው ሰራሽ አስተውሎት" (long); ask_reason_short "ለምን ብለው ይጠይቁ".
- **burmese**: structure_cycle_badge; leads_to_label / cycles_back_to (noun-phrase labels "ဆက်သွားရာ", "ပြန်လည်ရောက်ရှိရာ"); either_order_blocked; AI rendered as "ဉာဏ်ရည်တု".
- **dari**: either_order_blocked ("نشانی شود"); edit_placement_reason wording; "مرتب‌سازی" for sorting.
- **farsi**: edit_placement_reason ("ویرایش دلیل جا داشتن این در اینجا") is clunky.
- **german**: "Lehrer fragt nach" (pack uses "Lehrer", not gender-neutral "Lehrkraft"); ask_reason_short "Begründung erfragen"; "Bearbeiten, warum ..." edit labels.
- **haitian_creole**: "Remak" chosen for note (to avoid "nòt" = grade); structure_cycle_badge.
- **hindi**: leads_to_label "इस ओर ले जाता है"; edit labels ("..., संपादित करें").
- **indonesian**: edit_placement_reason "Ubah alasan ini cocok di sini".
- **kannada**: either_order_blocked; swap_suggested_toast "ಸ್ಥಳ(ಗಳನ್ನು)" plural marker.
- **kirundi**: most strings; especially structure_cycle_badge, "icarimwe" for parallel, "ubwenge bw'ubukorano" for AI, "Icandiko congeweho" for (Note added). Highest-risk language in this batch.
- **latin**: structure_cycle_badge; condition_placeholder ("Si responsum affirmat"); edit labels "Muta cur ...".
- **nepali**: cycles_back_to "फेरि यहाँ फर्किन्छ"; edit labels.
- **portuguese_angola**: "Pedido do professor" for the badge; "sítio(s)" in toast.
- **punjabi**: either_order_blocked; "ਇੱਛਾ ਅਨੁਸਾਰ ਨੋਟ" (pack's "Optional" used as an adjective).
- **somali**: structure_cycle_badge; either_order_blocked; "sirdoonka macmalka" for AI; "Qoraal" for note.
- **swahili**: "Maelezo" for note (pack's "kidokezo" = hint); "Akili Bandia" for AI.
- **telugu**: structure_cycle_badge ("ఘట్టం" for stage); swap_suggested_toast.
- **turkish**: "her iki sırada da" phrasing in either_order_blocked; leads_to_label "Şuraya gider"; "Adım {steps} öncesine".
- **vietnamese**: "Hợp {n} lộ trình" (merge); "thứ tự nào cũng được" in swap_accept.

## Group 2

The terms for "Step", "Path", "Branch", "Teacher", "Category" and "Card" come from the pack refs. All placeholders use "...", as every pack's concept_sort.reasoning_placeholder does. In every language, saved_toggle is the prompt followed by the "(Note added)" phrase, and both "Your note" keys are identical.

| Language | path | either order | branch / branching | cycle |
|---|---|---|---|---|
| arabic | المسار / مسارات | بأي ترتيب | فرع / تفرّع | دورة |
| chinese_simplified | 路径 | 任意顺序 | 分支 / 分支 | 循环 |
| dutch | Pad / paden | (in) willekeurige volgorde | Tak / Vertakking | Cyclus |
| french | Parcours | (dans) n'importe quel ordre | Branche / Ramification | Cycle |
| greek | Διαδρομή | με οποιαδήποτε σειρά | Κλάδος / Διακλάδωση | Κύκλος |
| hausa | Hanya / hanyoyi | a kowane tsari | Reshe / Rassa | Zagaye |
| hmong | Txoj kev | txawm kab twg los tau | Ceg / Faib ceg | Voj voog |
| italian | Percorso | in qualsiasi ordine | Ramo / Ramificazione | Ciclo |
| khmer | ផ្លូវ | តាមលំដាប់ណាក៏បាន | មែកធាង / ការបែកមែក | វដ្ត |
| korean | 경로 | 어느 순서든 (가능) | 가지 / 분기 | 순환 |
| malayalam | പാത | ഏത് ക്രമത്തിലും | ശാഖ / ശാഖാ ഘടന | ചക്രം |
| pashto | لار / لارې | په هر ترتیب | څانګه / څانګه‌ییز | دوره |
| portuguese_brazil | Caminho | em qualquer ordem | Ramo / Ramificação | Ciclo |
| romanian | Traseu / trasee | în orice ordine | Ramură / Ramificare | Ciclu |
| spanish_castilian | Recorrido | en cualquier orden | Rama / Ramificación | Ciclo |
| tagalog | Landas | kahit anong pagkakasunod | Sanga / Pagsasanga | Siklo |
| thai | เส้นทาง | ลำดับใดก็ได้ | กิ่ง / การแตกแขนง | วัฏจักร |
| ukrainian | Шлях / шляхи | у будь-якому порядку | Гілка / Розгалуження | Цикл |
| yoruba | Ọ̀nà | ní ètò èyíkéyìí | Ẹ̀ka / Pínpín sí ẹ̀ka | Àyíká |

### Strings I am NOT confident a native speaker would accept

- **Every language, structure_cycle_badge.** "Any valid starting stage works in order" is hard to say naturally, so I paraphrased it in each language. A native speaker should read it.
- **AI abbreviation.** Some packs use a local form: French, Spanish, Portuguese, Italian and Romanian use "IA", Greek uses "ΤΝ", Ukrainian uses "ШІ", Arabic uses "الذكاء الاصطناعي" and Pashto uses "مصنوعي ځیرکتیا". All other packs keep "AI".
- **arabic**
  - fork/merge "{n} مسارات" uses the plural form, which does not agree with every number.
- **chinese_simplified**
  - custom_graph_note uses "此顺序" for "this sequence".
- **dutch**
  - cycles_back_to "Keert in een cyclus terug naar" is wordy.
- **greek**
  - The pack's term for teacher is δάσκαλος (lowercase in the pack). "Ζήτησε ο δάσκαλος" may read as too masculine; εκπαιδευτικός is the neutral alternative.
  - The "με οποιαδήποτε σειρά σε σχέση με" construction is wordy.
- **hausa**
  - "Tare" (together) for "Parallel".
  - "Rassa" for "Branching".
  - "Yana komawa zagaye zuwa" for cycles_back_to.
  - Condition placeholder "Idan amsar e ce".
- **hmong**
  - "txawm kab twg los tau" for "either order".
  - "Voj voog" for cycle.
  - "Sib luag" for parallel.
  - "Faib ceg" for branching.
  - Condition placeholder "Yog teb tias yog".
  - All of the order_rules strings are low confidence overall.
- **khmer**
  - "មែកធាង" (from the pack's a11y.branch, meaning tree branch) for "Branch".
  - The Yes/No placeholder "បាទ/ចាស".
- **korean**
  - leads_to_label "다음으로 이어짐".
  - cycles_back_to "다시 돌아가는 단계": these labels are followed by step names, so the word order may read oddly.
- **malayalam**
  - leads_to_label "ഇതിലേക്ക് നയിക്കുന്നു".
  - cycles_back_to: postposition order.
  - "ശാഖാ ഘടന" for branching.
- **pashto** (lowest confidence)
  - leads_to_label "ورپسې" (means "next/after it").
  - cycles_back_to "په دوره کې بېرته ګرځي".
  - "څانګه‌ییز" for branching.
  - "1 پړاو ته" for "Step 1".
  - The swap_suggested_toast wording.
- **thai**
  - "ครูขอให้ตอบ" for "Teacher asked".
  - The cycle badge paraphrase.
- **ukrainian**
  - fork/merge are written as "Розділяється на шляхи ({n})" / "Об’єднує шляхи ({n})" and the toast count is put at the end to avoid plural agreement. This is grammatical but stiff.
- **yoruba**
  - "Ẹ̀ka" is used for both branch and category (the pack has both).
  - "Pínpín sí ẹ̀ka" for branching.
  - "Papọ̀" for parallel.
  - "Àyíká" for cycle.
  - Some tone marks may need checking.
- **tagalog**
  - "Magkasabay" for parallel.
  - "pagkakasunod" (the pack's header uses "pagkakasunod-sunod").

## Group 3

Terms per language: path / either order / branch, branching / cycle. "Low confidence" lists strings a native speaker might reject or reword.

### bengali
- path: পথ (pack guided.path_label) / either order: যেকোনো ক্রমে / branch: শাখা, branching: শাখাবিভাজন / cycle: চক্র
- Register: students তুমি (as in concept_sort.reasoning_*), teacher controls আপনি-imperative (করুন).
- Low confidence: structure_cycle_badge (rephrased as "start at any valid stage, arranging in order is fine"); cycles_back_to "চক্রাকারে ফিরে যায়"; either_order_blocked ("যেকোনো ক্রমে হিসেবেও" reads a bit stiff).

### chinese_traditional
- path: 路徑 / either order: 任意順序 (可任意順序) / branch: 分支, branching: 分支 / cycle: 循環
- Optional: used 選填, NOT the pack's 選配 (launch_pad.optional_label), because 選配 means "optional accessory" and does not fit a note field.
- Ellipsis "…" to match the pack's concept_sort.reasoning_placeholder.
- Low confidence: structure_branching_badge uses 分支 for both branch and branching; cycle_wraps_connector 繞回步驟 1（循環）.

### esperanto
- path: Vojo / either order: en ajna ordo / branch: Branĉo, branching: Disbranĉiĝo / cycle: Ciklo
- Low confidence: cycles_back_to "Ciklas reen al"; swap_suggested_toast "loko(j)n"; structure_cycle_badge "funkcias laŭorde".

### french_canadian
- path: Parcours / either order: dans n'importe quel ordre / branch: Branche, branching: Embranchement / cycle: Cycle
- Register: students tu, teacher vous (matches pack). "carte" for card; "schéma d'embranchements" (not "carte") in custom_graph_note to avoid a clash with card.
- Low confidence: structure_cycle_badge; placement_reason_prompt "Pourquoi est-ce que ça va ici ?" (colloquial; fine for Quebec students).

### gujarati
- path: માર્ગ / either order: કોઈપણ ક્રમમાં / branch: શાખા, branching: શાખાવિભાજન / cycle: ચક્ર
- Low confidence: leads_to_label "આ તરફ લઈ જાય છે"; either_order_blocked; cycles_back_to.

### hebrew
- path: מסלול / either order: בכל סדר / branch: ענף, branching: הסתעפות / cycle: מחזור
- Register: plural address (הסבירו, as in the pack). "AI" rendered as בינה מלאכותית (the pack's AI strings do not keep "AI").
- Low confidence: either_order_blocked; edit_* phrased as "עריכת הנימוק למה..."; placement_reason_requested_hint uses "ביקש/ה".

### igbo
- path: Ụzọ / either order: n'usoro ọ bụla / branch: Alaka, branching: Nkewa alaka / cycle: Okirikiri
- clue = ihe nrịbama (the pack uses ihe ngosi for "hint"). note = ndetu.
- Low confidence: most long strings, especially structure_cycle_badge, structure_branching_badge ("na-aga n'otu oge" for parallel), parallel_step_badge, either_order_blocked, custom_graph_note, swap_accept "Kwe ka usoro ọ bụla".

### japanese
- path: パス / either order: どちらの順でも可 / branch, branching: 分岐 / cycle: サイクル
- Teacher = 教師 (pack). Ellipsis "…".
- Low confidence: leads_to_label "つながる先" and cycles_back_to "循環して戻る先" (depend on layout); structure_cycle_badge uses casual "OK".

### kinyarwanda
- path: Inzira / either order: mu rutonde urwo ari rwo rwose / branch: Ishami, branching: Amashami / cycle: Uruziga
- note = Inyandiko. "Igishushanyo" (not ikarita, which is card) for the branching map.
- Low confidence: the either-order phrase is long and repeated; structure_cycle_badge; parallel_step_badge "Zibangikanye"; either_order_blocked; swap_suggested_toast.

### lao
- path: ເສັ້ນທາງ (the pack has no guided.path_label) / either order: ລຳດັບໃດກໍໄດ້ / branch: ສາຂາ, branching: ການແຕກສາຂາ / cycle: ວົງຈອນ
- Optional = ບໍ່ບັງຄັບ (the pack's ເລືອກໃຊ້ໄດ້ "can choose to use" does not fit a note). Students ເຈົ້າ, teacher ທ່ານ.
- Low confidence: placement_reason_requested "ຄູຂໍ" (terse); condition_placeholder "ເຊັ່ນ: ຖ້າຕອບວ່າແມ່ນ"; either_order_blocked.

### marathi
- path: मार्ग / either order: कोणत्याही क्रमाने / branch: शाखा, branching: शाखाविभाजन / cycle: चक्र
- Low confidence: leads_to_label "येथे नेते"; cycles_back_to "चक्राने परत जाते"; either_order_note "ही पायरी पायरी {steps}..." (word repeated).

### polish
- path: Ścieżka / either order: w dowolnej kolejności / branch: Gałąź, branching: Rozgałęzienie / cycle: Cykl
- Count strings use the "label: {n}" pattern to avoid plural agreement (fork/merge badges, toast "(liczba: {count})"). AI kept as "AI".
- Low confidence: fork_step_badge / merge_step_badge (the colon form is unnatural but safe); either_order_blocked.

### portuguese_portugal
- path: Percurso / either order: em qualquer ordem / branch: Ramo, branching: Ramificação / cycle: Ciclo
- European Portuguese: passo, cartão, "Porque é que", "num", "sítio(s)". Formal imperatives (Ligue, Explique), matching the pack's "Organize"/"Prima".
- Low confidence: structure_cycle_badge "funciona por ordem"; "A sua nota" (some reviewers would prefer "A tua nota" for students).

### russian
- path: Маршрут / either order: в любом порядке / branch: Ветвь, branching: Ветвление / cycle: Цикл
- Formal вы (as in the pack). Counts use "label: {n}" to avoid plural agreement.
- Low confidence: fork/merge badges ("Разделяется на маршруты: {n}"); cycles_back_to "По циклу возвращается к".

### spanish_latin_america
- path: Recorrido (pack) / either order: en cualquier orden / branch: Rama, branching: Ramificación / cycle: Ciclo
- tú register; "tarjeta" for concept-sort cards (the pack's concept_sort strings use tarjetas; memory.card_prefix "Carta" is a different game).
- Low confidence: "Recorrido A" etc. ("Ruta" might read better, but the pack term was kept); cycles_back_to "Vuelve en ciclo a".

### tamil
- path: பாதை / either order: எந்த வரிசையிலும் / branch: கிளை, branching: கிளைபிரிதல் / cycle: சுழற்சி
- Optional prefix: the pack's விருப்பத்திற்குரியது; the note uses விருப்பக் குறிப்பு.
- Low confidence: leads_to_label "இட்டுச் செல்வது", cycles_back_to "சுழன்று திரும்புவது"; teacher buttons use informal imperatives (அனுமதி, வைத்திரு, கேள்), as the pack does for its buttons.

### tigrinya
- path: መገዲ / either order: ብዝኾነ ቅደም ተኸተል / branch: ጨንፈር, branching: ምጭንፋር / cycle: ዑደት
- note = መዘኻኸሪ; Optional = ብምርጫኻ (pack). Masculine singular informal, as in the pack.
- Low confidence: parallel "ጎኒ ንጎኒ"; leads_to_label "ናብዚ ይመርሕ", cycles_back_to "ብዑደት ናብዚ ይምለስ"; structure_cycle_badge; the optional_hint wording "ብምርጫኻ ዝጽሓፍ መዘኻኸሪ".

### urdu
- path: راستہ / either order: کسی بھی ترتیب میں / branch: شاخ, branching: شاخ بندی / cycle: چکر
- Low confidence: either_order_blocked ("کسی بھی ترتیب میں کے طور پر" is clunky); leads_to_label "یہاں لے جاتا ہے"; structure_cycle_badge.

## Existing-pack repairs, 2026-12-15 (second pass)

These were older Sequence Builder and Concept Sort strings, not new ones. Each was machine-mixed, garbled or partly English. 419 values were rewritten by hand (model-written) in 30 packs. The test tests/review_backlog_followups_round3_2026_12_15.test.js now fails if Arabic words come back into the Persian packs, or if English left-overs ("Arrange", "Sequence", "Check Order", "(s)" plurals) come back into any pack.

- **dari, farsi (50 each):** many strings were Arabic, or Arabic-Persian gibberish ("اسحب", "لماذا", "دربارهاصر"). They are rewritten in Persian, in the formal register each pack already uses. Dari keeps "شاگردان".
- **German (16), Indonesian (26), Italian (26), Romanian (18), Latin (22), Hmong (24), Hausa (19), Igbo (17), Tagalog (17), Swahili (16), Kirundi (26), Yoruba (13):** "Arrange", "Sequence", "Check Order" and half-English keyboard instructions are replaced. Tool names now match each pack's header term.
- **Korean, Hindi, Nepali, Bengali (8 each), Tigrinya (7), Ukrainian (6), Amharic, Burmese, Khmer, Greek, Punjabi (5 each), Telugu, Tamil (3 each):** these fix word-for-word phrasings ("Position {pos} of {total}", "in correct position"), "hint(s)" plurals and reversed verb-noun order in "Show answer".
- **French, French (Canada):** arrange_instruction is now "Classe du premier au dernier". **Portuguese (Angola):** hints_used is now "{n} dica(s) usada(s)".

A native speaker should check these first:
- **Kirundi:** every repair (Kwega, Fyonda, imyampi, Ivyiza kuruta).
- **Igbo:** every repair (welite/tụpụ, igodo akụ).
- **Hmong:** keyboard wording and "kab sijhawm".
- **Yoruba:** the header and title "Olùkọ́ Ìtẹ̀léra" also reads as "Sequence Teacher", because Olùkọ́ is the pack's word for teacher. The announcements use "Olùṣètò Ìtẹ̀léǹtẹ̀lé". Consider changing the header to match.
- **German:** tg.desc uses Sie while the rest uses du. This was left as it is.
- **Hindi:** strings were aligned to the header "अनुक्रम बिल्डर". "अनुक्रम निर्माता" may be better Hindi, and if the header changes these should follow.
- **Dari:** the pack's Concept Sort name, ترتیب مفاهیم, is weak but was kept because it is the reference term.

## Concept Sort pictures, Quick Board toast, Bird Lab, held-pack rename (2026-12-15, third pass)

Six English strings had changed with no new translations. They were re-translated by hand (model-written) in the 56 packs that are not on hold. A review record was added for each.
- concept_sort.card_visuals_auto, the help_mode.concept_sort_image_mode help text, toasts.board_pushed_students and stem.birdlab.random_question ("🎲 Reshuffle deck"): 223 new values. Farsi card_visuals_auto already matched the new English and has a "kept" record.
- The two Bird Lab "15 species" strings now say 20 in every language. The number was swapped in the existing text; 94 of those values are still untranslated English.
- STEM strings are read from lang/stem/<pack>.p11.js, which overrides lang/<pack>.js. The Bird Lab values were written to both, and to their deploy copies.
- Concept Sort option labels that were half English were fixed in 14 packs, using the same word as each pack's help text: german, hausa, hmong, igbo, indonesian, italian, kirundi, latin, romanian, swahili, tagalog, yoruba and urdu. chinese_traditional had a simplified character (终) and now uses 始終.
- The six held packs got the 9 Writing Supports strings: the pack's existing term, current English where the old value was English or half English, and a "kept" record where the value already used the term. They still hold the old text for the six strings above.

A native speaker should check these first:
- The help text as a whole in **Amharic, Burmese, Hausa, Hmong, Igbo, Kinyarwanda, Kirundi and Tigrinya**.
- **Latin** coinages: accēnsa, in instrumento recensendi, scrinia.
- **Hausa:** "allon" next to "Allo Mai Sauri" in the toast.
- **Yoruba:** the toast says "devices" rather than "screens".
- **Lao:** "ກະດານດ່ວນ" for Quick Board is new, because the pack had no term for it.
- **Somali and Thai:** the Never-label word, which reads oddly in the help text.
- **Kinyarwanda:** the Auto label is now "Byikora" (it was "Ubwiriza").
- **Held packs:** "Thlen Caṭial Bawmhnak" (chin_hakha word order), and Lingala roster.type_frames_desc, which was kept although it is less specific than the new English.

## Solar System, batch 1 of the reworded English (2026-12-15)

The Solar System tool's English was rewritten with updated facts (moon counts, interiors, the Cosmic Timeline dates, Local Group galaxies), and 272 strings had no new translations. Batch 1 covers 42 of them, the fact-heavy ones, in the 56 packs not on hold. That is 2,352 values (model-written), each with a review record. The other 230 strings and the six held packs are still stale.
- The strings are written to lang/stem/<pack>.p10.js and its deploy copy. The core pack files do not hold these keys.
- In 17 packs, the Saturn, Jupiter and Uranus moon counts, the Mariana depth and "56 million km" were already current in the shard and were kept.
- Numbers use each pack's own convention. Hindi, Bengali, Gujarati, Urdu, Tamil and Telugu use lakh/crore; Chinese, Japanese and Korean use 万/亿 (億); Spanish uses "1.600 millones". A strict digit match flags these, but each was checked to be the same value.
- Khmer, Lao, Tigrinya, Burmese and Amharic held untranslated English for most of these strings, so their values are all new.
- Fixes on the way: Punjabi ("worlds" not "people" around other stars), the Romanian typo "craterizată", Latin agreement, and the Hindi first-galaxies figure (the old value was wrong by 10×).

A native speaker should check these first:
- **The whole batch** in Tigrinya, Khmer, Lao, Igbo, Kirundi, Kinyarwanda, Hmong, Burmese, Amharic and Hausa.
- **Terms that had no precedent in many packs:** Local Group, starburst, stellar stream, Earth Similarity Index, Period–Luminosity law and jet stream.
- **Starburst in Punjabi, Tamil, Yoruba and Somali:** the existing pack term literally means "star explosion".
- **Russian and Ukrainian:** Wolf-Rayet is written in Cyrillic.
- **Portuguese (Portugal):** the batch is written in European Portuguese, although the pack mixes Brazilian and European forms.

## Solar System, batch 2 (2026-12-16)

Batch 2 adds 55 more strings in the 56 packs not on hold, 3,080 values (model-written), each with a review record. It covers the remaining short strings with changed numbers (telescopes, missions, nebulae, buying advice, the 100+ tools count) and 19 short labels: slider ends High/Deep, Epoch, Alt (log), Size (log), UTC Time, NYC/Maine/São Paulo, Diffuse Core, Hot Ice Mantle, Cool red giant and Sun (G2 V star). They are written to the p10 shard and all three mirrors (public, app-build, web-app/build).
- Values that already translated the new English were kept, e.g. red giant, Sun (G2 V) and most city names.
- Persian packs: Arabic words were replaced with Persian ones (ژرف, ماکیان for Cygnus, اژدها for Draco, پروین for the Pleiades).
- Khmer now uses តេឡេស្កុប for telescope; the pack's ទូរទស្សន៍ means television.
- The English for Cassini says "Huygens landed on Titan & found Enceladus geysers", but Cassini found the geysers. Most packs avoid the error with a passive; Hmong, Kannada and Korean follow the English. The English source should say "Cassini found".
- Portugal now writes "Nova Iorque" (European form). Polish writes 10.000–20.000, following the pack's existing thousands separator, which is not standard Polish.

A native speaker should check these first:
- **The whole batch** in Tigrinya, Khmer and Lao, where almost everything is new.
- **The long blurbs** in Hmong, Igbo, Kinyarwanda, Kirundi, Hausa, Amharic and Burmese.
- **Coined terms:** "Epoch" in Igbo, Kinyarwanda and Kirundi, and "Diffuse Core" and "Hot Ice Mantle" in the low-resource packs.
- **Kinyarwanda:** "urusobe rw'izuba" for Solar System, replacing the pack's "Umubumbe w'izuba" ("planet of the sun").

## Solar System, batch 3 (2026-12-16)

Batch 3 adds 80 more short strings (15–67 characters) in the 56 packs not on hold, 4,480 values (model-written). They are written to the p10 shard and its three mirrors, with review records. Values that already translated the new English were kept.
- Fixes on the way:
  - Thai "Irregular": ไม่แน่นอน ("uncertain") is now ไร้รูปแบบ.
  - Telugu "molecular": the old word meant "atomic"; it is now అణు, which can also mean "nuclear".
  - Vietnamese: Neptune's colour is now pale greenish-blue.
  - Hindi: "200 million" had been written as 200 करोड़ and is now ~20 करोड़.
  - Somali, Turkish and Yoruba: English Gy/My is replaced with words.
- Kept as each pack had them: Persian دایرةالبروج (ecliptic; an Arabic compound, but the standard Persian term), and the Portuguese abbreviation RCF for the CMB.

A native speaker should check these first:
- **The whole batch** in Tigrinya, Amharic and Burmese, where most values are new.
- **Hmong, Igbo, Kinyarwanda, Kirundi, Khmer, Lao, Somali and Yoruba:** coined terms for Cosmic Noon, sidereal day, discrete aurora, orbit radius and jet stream.
- **"Population III" in Hindi, Marathi, Nepali, Bengali, Gujarati, Punjabi, Tamil, Telugu, Kannada and Malayalam:** every one uses the everyday word for a human population (जनसंख्या and equivalents). Consider a transliteration or the stellar-population term.
- **Hebrew:** check that ">10²⁶" displays correctly next to right-to-left text.
- **Hmong and Igbo:** "Ecliptic (λ / β)" and "Galactic (l / b)" stay in English.

## Solar System, batch 4 (2026-12-16)

Batch 4 adds 46 longer descriptions (72–136 characters) in the 56 packs not on hold, 2,576 values (model-written). They are written to the p10 shard and its three mirrors, with review records. About 10 per pack already matched the new English and were kept.
- Kept values were also corrected where they had missed a new qualifier: "one of", "at least", "likely", and Voyager's "interstellar space" (Hmong, Pashto, Japanese, Kannada, Nepali, Kinyarwanda, Kirundi).
- Tamil, Telugu and Urdu: "extremophiles" had been worded as "extremists" and is now a life-science term.
- Tagalog: key 21 still had the old "made from" meaning and is fixed. The Esperanto typo helioŭzon is now heliopaŭzon.
- Portugal and Angola: the new text is European Portuguese. Some kept values in Angola still use Brazilian forms ("Experimentos", "Seu corpo", "sulfeto").

A native speaker should check these first:
- **Entirely new** in Amharic, Burmese, Tigrinya, Khmer and Lao.
- **Coined terms:** Igbo and Hmong (standard candle, standard ruler, model), and Latin (telemetry, coronagraph, retroreflector, rotorcraft).
- **Kinyarwanda and Kirundi:** "Merikuri" for Mercury.
- **Kannada, Marathi, Nepali and Malayalam:** the spelling of Syene.
- **Hausa and Haitian Creole:** items 30–32 and 42–44.

## Solar System, batch 5 (2026-12-16)

Batch 5 adds 30 descriptions (137–200 characters) in the 56 packs not on hold: 1,680 values, model-written, in the p10 shard and its three mirrors, with review records. About 6 per pack already matched the new English and were kept.
- "A dozen" telescopes had been written as ten in Arabic, Dari, Farsi and Hebrew, and as "ten-odd" in both Chinese packs. All now say twelve.
- Hebrew: km/s had been written קמ"ש, which means km/h. The new values use ק״מ לשנייה.
- Hausa: the Voyager value was missing "fastest" and "outbound".
- Portugal and Angola: kept values written in Brazilian Portuguese were rewritten in European Portuguese.
- Number formats differ from the English on purpose: 23:48:35 for 11:48:35 PM in many packs, Chinese, Japanese and Korean 億/万 units, and lakh/crore in Indic packs.

A native speaker should check these first:
- **Entirely new** in Amharic, Burmese, Tigrinya, Khmer and Lao.
- **Coined terms:** Kinyarwanda and Kirundi (magnetosphere, blueshift), Igbo, Hmong, Somali, Swahili and Yoruba (binoculars, dome, "powers of 10", GoTo mounts), and Pashto (blueshift/redshift).
- **Yoruba:** "Ṣí" for "move" in the earlier pack value may be a mistranslation.
- **Phrasing:** the "tumble daily" aurora wording is loose in most packs, Haitian Creole items 2, 3 and 13, and Punjabi key 14.
- **Dari** follows the Farsi wording with Dari spelling.

## Solar System, batch 6 (2026-12-16)

Batch 6 adds the last 19 descriptions (201–335 characters) in the 56 packs not on hold: 1,064 values, model-written, in the p10 shard and its three mirrors, with review records. Most packs already had correct text for the eclipse, Sun-size and Hubble keys, which were kept. Formulas (Mᵥ, log₁₀, the Drake product, Rₛ = 2GM/c²) stay as written.
- Fixed existing errors: Yoruba wrote April as Èrèlè (February), now Ìgbé. Latin said a thousand times where the English says over a million. Portugal and Tagalog said "in one billion years" instead of "in billions of years". The Sun comparison was ungrammatical or got the volume wrong in Russian, Ukrainian, Turkish and Urdu. The eclipse text was ungrammatical in Punjabi and Swahili.
- Khmer named the planet Mercury បារត (the chemical element) in its 5 name keys; now ភពពុធ, matching ភពសុក្រ and the other planets.
- Portugal keeps «zona de Cachinhos Dourados» (the helper had used «Caracóis Dourados»; reverted for consistency with the pack and Angola).
- The "3D Distance Depth View" button is hard-coded English (stem_tool_solarsystem.js, data-const-depth-toggle). The packs translate the name in the description, so the description won't match the button until the button is translated.

A native speaker should check these first:
- **Entirely new** in Amharic, Burmese, Tigrinya, Khmer and Lao.
- **Coined terms** for recombination, tidal force, triple point, transmission spectroscopy and photosynthesis: Amharic, Burmese, Tigrinya, Khmer, Lao, Kinyarwanda, Kirundi, Somali, Swahili and Yoruba. Hausa, Hmong, Igbo and Tagalog keep English loans as their packs do.
- **The ZHR (Zenithal Hourly Rate) explanation** in Amharic, Burmese, Hausa, Gujarati and Hindi.
- **Angola:** the kept eclipse and Sun values have Brazilian-leaning forms ("1º de maio", "seu volume").

## Held packs: Solar System and the 6 strings (2026-12-16, approved by Aaron)

Lingala, Acholi, Marshallese, Chin Falam, Chin Hakha and Karen now carry the reworded Solar System strings (about 272 per pack) and the 6 Concept Sort / Quick Board / Bird Lab strings, with review records. These were edits of each pack's existing text, model-written, and need native review more than any other pack.
- **Karen:** the pack's Solar System strings were English apart from about 12, so its 271 stale English values were replaced with the new English, not a translation. A Karen draft of those strings exists (model-written, low confidence) but was not applied, to avoid a few hundred Karen strings in an otherwise English tool. The 7 keys that already held Karen were updated in Karen.
- **Chin Falam:** the pack's Solar System strings are the Hakha text with a few word swaps (lian→ngan, tete→hmete, rili→tikulh, hmaan→dik). The new values follow that pattern, so they carry no Falam grammar. A native reviewer may want Falam forms across the whole tool.
- **Marshallese:** the Somali word "dayax-gacmeed" (satellite) appeared in 5 keys; all now use Marshallese (wa in mejatoto).
- Each pack translates the "3D Distance Depth View" button name, but the button itself is hard-coded English.

A native speaker should check these first:
- **Coined terms** in all six: standard candle, Cosmic Noon, filaments, cometary knots, dome, violet-blue, "denser" (Marshallese eddo means heavy), tidal force.
- **Acholi:** existing terms that look doubtful and were followed for consistency: "piny" for planetary rings, "Lakwan" in the Hohmann calculator title, "rumo" for storm.
- **Chin Hakha and Falam:** "Thla a dirmi" (full Moon) and "eek zam" (debris stream) were kept from the pack and may be poor choices. Hakha uses both "hmanthlak" and "limceu" for images in the Concept Sort options.
- **Lingala:** pluto_3 keeps "Plutoni" while other keys say "Pluto".
- **The Concept Sort help text** names the options Auto / Always / Never in English, because those option labels are English in these packs.
