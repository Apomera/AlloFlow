# Organizer sorts and flow chart activity: translations for native review (2026-12-15)

41 strings were added by hand to the 56 language packs that are not on native-review hold, 2,296 values in all. A model wrote them. Nobody has reviewed them natively. The six held packs (acholi, chin_falam, chin_hakha, karen, lingala, marshallese) were left alone and show the English.

- Payload: organizer_flow_sort_handfix_20261215.json, applied with apply_stale_hand_fix.cjs.
- The 41 keys:
  - 4 export_preview.ui.organizer_mode_* strings: the Document Builder setting for how organizers export.
  - 14 export.organizer_* strings: the student sort for T-charts, cause and effect and the other organizers.
  - 19 export.flow_* strings: the flow chart activity.
  - 4 submission_inbox.ui.auto_scored_against_(organizer|flow)_key* notes.
  None of these was in any pack before, so they showed in English in every language.
- All 41 keys were added to lang_source_baseline.json, so a later English reword is caught.
- The 32 export.* keys other than export.organizer_answer_key (teacher copy only) were added to export_label_keys.json and filled in export_labels/ for the 48 document languages that have a pack. Mongolian (mn) and Malay (ms) have no pack and still fall back to the app language.

## Also: export_menu.document_builder_formats (2026-12-16)

"PDF · Worksheet · Interactive HTML · Slides", under Document Builder in the Export menu, was added to the same 56 packs from export_menu_builder_formats_handfix_20261216.json and blessed. Each value reuses the pack's own export_menu.worksheet word and its slides word from export_menu.slides; only "Interactive HTML" is new. The six held packs and maay_maay still lack it, so check_main_ui_pack_parity.cjs reports those 7.

## Conventions

- Terms come from each pack's own strings: the Venn sort (export.venn_*) for the sort wording and the Place button, export.quiz_check_answers for "Check my answers", the pack's step and path words, and chat_guide.chips.org_flow for "flow chart".
- export.flow_howto quotes export.flow_end_option exactly, and export.flow_self_check_hint quotes export.flow_check exactly.
- END in export.flow_print_directions is the word a student writes on paper. It is translated, in capitals where the script has them.
- In non-Latin scripts, the key names Enter and Space are written in the script, for example एंटर / स्पेस, 回车键 / 空格键, مفتاح الإدخال. The export drops a value with English words left in. The packs' existing export.venn_howto strings still have Latin Enter/Space and are dropped from document-language exports for that reason.

## Terms used

| pack | step | path | next step | flow chart | END |
|---|---|---|---|---|---|
| amharic | ደረጃ | መንገድ | ቀጣዩ ደረጃ | የፍሰት ገበታ | መጨረሻ |
| arabic | خطوة | المسار | الخطوة التالية | مخطط انسيابي | نهاية |
| bengali | ধাপ | পথ | পরবর্তী ধাপ | ফ্লো চার্ট | শেষ |
| burmese | အဆင့် | လမ်းကြောင်း | နောက်အဆင့် | လုပ်ငန်းစဉ်ဇယား | အဆုံး |
| chinese_simplified | 步骤 | 路径 | 下一步 | 流程图 | 结束 |
| chinese_traditional | 步驟 | 路徑 | 下一個步驟 | 流程圖 | 結束 |
| dari / farsi | مرحله | مسیر | مرحلهٔ بعدی | نمودار جریان | پایان |
| dutch | Stap | Pad | Volgende stap | Stroomdiagram | EINDE |
| esperanto | Paŝo | Vojo | Sekva paŝo | Fludiagramo | FINO |
| french / french_canadian | Étape | Parcours | Étape suivante | Organigramme | FIN |
| german | Schritt | Pfad | Nächster Schritt | Flussdiagramm | ENDE |
| greek | Βήμα | Διαδρομή | Επόμενο βήμα | Διάγραμμα ροής | ΤΕΛΟΣ |
| gujarati | પગલું | માર્ગ | આગલું પગલું | ફ્લો ચાર્ટ | અંત |
| haitian_creole | Etap | Pakou | Pwochen etap | Dyagram sikwi | FEN |
| hausa | Mataki | Hanya | Mataki na gaba | Jadawalin gudana | ƘARSHE |
| hebrew | שלב | מסלול | השלב הבא | תרשים זרימה | סוף |
| hindi | चरण | पथ | अगला चरण | प्रवाह चार्ट | अंत |
| hmong | Kauj ruam | Txoj kev | Kauj ruam tom ntej | Daim duab txheej txheem | XAUS |
| igbo | Nzọụkwụ | Ụzọ | Nzọụkwụ na-esote | Chaatị usoro | NJEDEBE |
| indonesian | Langkah | Alur | Langkah berikutnya | Diagram alir | SELESAI |
| italian | Passaggio | Percorso | Passaggio successivo | Diagramma di flusso | FINE |
| japanese | ステップ | パス | 次のステップ | フローチャート | おわり |
| kannada | ಹಂತ | ಮಾರ್ಗ | ಮುಂದಿನ ಹಂತ | ಹರಿವು ನಕ್ಷೆ | ಅಂತ್ಯ |
| khmer | ជំហាន | ផ្លូវ | ជំហានបន្ទាប់ | គំនូសតាងលំហូរ | ចប់ |
| kinyarwanda / kirundi | Intambwe | Inzira | Intambwe ikurikira | Igishushanyo cy'uruhererekane / c'uruhererekane | IHEREZO |
| korean | 단계 | 경로 | 다음 단계 | 순서도 | 끝 |
| lao | ຂັ້ນຕອນ | ເສັ້ນທາງ | ຂັ້ນຕອນຕໍ່ໄປ | ແຜນວາດຂັ້ນຕອນ | ສິ້ນສຸດ |
| latin | Gradus | Iter | Gradus proximus | Tabula fluxus | FINIS |
| malayalam | ഘട്ടം | പാത | അടുത്ത ഘട്ടം | ഫ്ലോ ചാർട്ട് | അവസാനം |
| marathi | पायरी | मार्ग | पुढील पायरी | प्रवाह तक्ता | शेवट |
| nepali | चरण | मार्ग | अर्को चरण | प्रवाह चित्र | अन्त्य |
| pashto | پړاو | لار | بل پړاو | بهیر چارټ | پای |
| polish | Krok | Ścieżka | Następny krok | Schemat blokowy | KONIEC |
| portuguese_angola / portuguese_portugal | Passo | Percurso | Passo seguinte | Fluxograma | FIM |
| portuguese_brazil | Etapa | Caminho | Próxima etapa | Fluxograma | FIM |
| punjabi | ਕਦਮ | ਮਾਰਗ | ਅਗਲਾ ਕਦਮ | ਫਲੋ ਚਾਰਟ | ਅੰਤ |
| romanian | Pas | Traseu | Pasul următor | Diagramă de flux | SFÂRȘIT |
| russian | Шаг | Маршрут | Следующий шаг | Блок-схема | КОНЕЦ |
| somali | Tallaabo | Waddada | Tallaabada xigta | Shaxda socodka | DHAMMAAD |
| spanish_castilian / spanish_latin_america | Paso | Recorrido | Paso siguiente | Diagrama de flujo | FIN |
| swahili | Hatua | Njia | Hatua inayofuata | Chati mtiririko | MWISHO |
| tagalog | Hakbang | Landas | Susunod na hakbang | Flow chart | WAKAS |
| tamil | படி | பாதை | அடுத்த படி | பாய்வு விளக்கப்படம் | முடிவு |
| telugu | దశ | మార్గం | తదుపరి దశ | ఫ్లో చార్ట్ | ముగింపు |
| thai | ขั้นตอน | เส้นทาง | ขั้นตอนถัดไป | ผังงาน | จบ |
| tigrinya | ስጉምቲ | መገዲ | ቀጻሊ ስጉምቲ | ናይ ፍሰት ስእሊ | መወዳእታ |
| turkish | Adım | Yol | Sonraki adım | Akış şeması | SON |
| ukrainian | Крок | Шлях | Наступний крок | Блок-схема | КІНЕЦЬ |
| urdu | مرحلہ | راستہ | اگلا مرحلہ | فلو چارٹ | ختم |
| vietnamese | Bước | Lộ trình | Bước tiếp theo | Sơ đồ quy trình | HẾT |
| yoruba | Ìgbésẹ̀ | Ọ̀nà | Ìgbésẹ̀ tó tẹ̀lé | Àtẹ ìṣàn | ÒPIN |


## Low-confidence strings (native review suggested)

- **lao**: the whole set. The pack has almost no related strings to follow. "Answer key" is ຄຳຕອບທີ່ຖືກຕ້ອງ ("the correct answers").
- **kirundi**: lower confidence overall (Kirundi against Kinyarwanda spellings).
- **burmese**: Enter/Space as အင်တာ / စပေ့စ်; questions end in "။".
- **khmer**: Enter/Space as អ៊ិនធឺ / គ្រាប់ចុចដកឃ្លា; "route" as ផ្លូវបំបែក.
- **chinese_traditional**: Enter as 輸入鍵 (Taiwan often writes "Enter 鍵").
- **hmong**: "route" as "ceg"; placement "Qhov chaw tso"; headings "cov npe ntu".
- **bengali**: student strings use তুমি as the Venn strings do; flow_check keeps the pack's formal করুন.
- **thai**: no final punctuation, following the pack; flow_next_for has no question mark.
- **japanese**: END as 「おわり」.
- **dari**: "ورقهٔ کار" for Worksheet.
- **pashto**: key names "د انټر کیلي / د فاصلې کیلي"; "خاکې" for outlines. **urdu**: "خاکے" for outlines.
- **yoruba**: placement "Ipò"; quick place "Gbé {item} sí ipò".
- **kinyarwanda / kirundi**: placement "Umwanya" / "Ikibanza"; "Not this one" as "Si iki" / "Si ico".
- **igbo**: paper directions "Dee ìgwè ihe ọ bụla dị n'ime ya". **hausa**: "kanun" for headings.
- **tigrinya**: "ብርእሱ ተመዚኑ" (from the pack) agreement not checked.
- **greek**: "Τι ακολουθεί μετά από {step};" may read stiffly; Venn written Βεν.
- **esperanto**: Enter as "Enigo" (the pack's Venn string has "Enen", which means "inward").
- **german**: "Nicht dieser" assumes a step (masculine); "Ausgefüllte Strukturierungshilfe" is long.
- **dutch**: "Ingevuld schema" for "Completed organizer".
- **french / french_canadian**: "Pas celle-ci" assumes "réponse"; "Bonne réponse" for Correct (the pack has no Correct string).
- **latin**: the help text and the auto-scored phrasing are coined; "Non hic" is terse.
- **polish**: "Co następuje po kroku {step}?" adds "kroku" to avoid declining the step title.
- **russian / ukrainian**: Enter as "Ввод" / "Введення"; route as ветвь / гілка.
- **romanian**: "căi" / "cale" for route.
- **tagalog**: the help text keeps English loanwords (organizer, Worksheet, heading), as the pack's chips do.
- **indonesian**: "Apa yang muncul setelah {step}?" is a bit stiff.
- **vietnamese**: "Đúng {correct}/{total}" uses a slash; "Không phải cái này" is colloquial.
- **spanish_latin_america**: "mouse"; the pack's Venn instructions use "ratón".
- **portuguese_angola**: close to the Portugal file; the pack has no Venn strings to follow.

## Problems seen in existing pack strings (not changed)

- export.answer_key_title is garbled in many packs: word order reversed or English "Key" left in (italian, latin, romanian, ukrainian, tagalog, indonesian, bengali, tamil, telugu, hmong, hausa, igbo, yoruba, kinyarwanda, kirundi, greek, swahili); the Arabic مفتاح in farsi, dari, pashto and urdu; a cryptographic "key" in chinese_simplified and chinese_traditional; "checking tool" in lao.
- chat_guide.chips.org_outline is the Arabic "مخطط" in farsi, dari, pashto and urdu. urdu common.end "خمکمل" is garbled.
- export.venn_howto and export.cs_howto_interactive keep Latin Enter/Space in most non-Latin packs, so document-language exports drop them.
- The Venn self-check hint does not quote its button's text in japanese, korean, hmong, nepali, kinyarwanda and yoruba.
- Venn is spelled several ways inside punjabi, marathi, chinese_simplified, burmese and khmer.
- german outline.structured is "Strukturiert Outline". chinese_simplified export.type_outline mixes in "mind map".
- igbo venn_howto names the button "Debe" while venn_place_in says "Tinye". greek venn_print_cards_aria says "printable" rather than "cut-out".
- portuguese_angola spells Correct two ways ("Correcto" / "Correto"); somali spells End two ways; hindi spells "check" two ways.
- punjabi "placements" is ਸਥਾਪਨਾਵਾਂ ("installations"); telugu "expected" is ఊహించినది ("guessed").
