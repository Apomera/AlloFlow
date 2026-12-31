# Canvas/Gemini API Boundaries & Ctrl+K Command Palette: Translations for Native Review (2026-12-30)

- **Batch**: `2026-12-30-canvas-cmd-15` (4 reworded Canvas/Gemini API boundary strings + 11 new Ctrl+K command palette strings)
- **Coverage**: 15 keys × 56 non-held language packs = **840 translated entries**, synced byte-for-byte to `lang/*.js` and `desktop/web-app/public/lang/*.js`.
- **Draft status**: **AI-drafted — pending native speaker review**. No key was globally re-blessed in `lang_source_baseline.json` so native reviewers can inspect and verify before clearing.
- **Native-review-hold packs left untouched (English preserved)**: `acholi`, `chin_falam`, `chin_hakha`, `karen`, `lingala`, `marshallese` (plus `maay_maay` per standing repo policy).
- **Payload file**: `dev-tools/i18n/canvas_cmd_handfix_20261230.json`

## Keys Covered (English Source)

### Reworded Canvas / Gemini API Boundary Warnings (4 keys)

- `ai_backend.guided_card_canvas_body`: "Use only public lesson materials. Leave out student names and records. A school sign-in does not confirm district approval for shared Canvas storage or AI requests."
- `ai_backend.guided_card_gemini_body`: "Connect with a Gemini API key. Check the separate API terms and how this device saves keys before you enter one. Keep student records out of prompts."
- `ai_backend.key_terms_review`: "Google requires API users to be 18 or older and restricts use in apps that people under 18 are likely to access."
- `session_modal.ui.share_your_canvas_link_as_usual`: "For an approved demo, share the Canvas link and the class code. Keep student information out of the session."

### New Ctrl+K Command Palette Strings (11 keys)

- `cmd.block_suggestions_request`: "Opening Document Builder. Look for Block suggestions in the highlighted panel near the top."
- `cmd.canvas_setup_request`: "Opening AI setup. The first card explains using AlloFlow inside Gemini Canvas with no setup."
- `cmd.cinematic_studio_title`: "Cinematic Studio"
- `cmd.poll_review_before_broadcast`: "Review it before you broadcast. Nothing has been sent."
- `cmd.reading_match`: "I found a good match"
- `cmd.reading_no_match`: "I could not find a strong match yet"
- `cmd.stem_catalog_unavailable`: "The tool catalog was not available, so browse the list."
- `cmd.stem_name_prompt`: "Name a tool and I can go straight to it."
- `cmd.stem_named_unavailable`: "This build cannot jump straight to a named tool."
- `cmd.submission_inbox_title`: "Submission inbox"
- `cmd.word_sounds_goal_request`: "Opening Word Sounds with your goals in Describe your goals. Press Suggest a lesson, then review it before using it."

## Integrity & Terminology Notes

- **Placeholders**: All 15 English source strings have 0 interpolation placeholders; 0 spurious `{...}` / `${...}` tokens introduced across all 840 entries.
- **Brand & technical terms preserved**: `AlloFlow`, `Gemini`, `Canvas`, `Google`, and `API` kept verbatim; `AI` localized where the pack already uses a local acronym (e.g. `IA` in FR/ES/PT/IT/RO, `KI` in DE, `ΤΝ` in EL, `ИИ` in RU, `ШІ` in UK, `YZ` in TR, `الذكاء الاصطناعي` in AR, `هوش مصنوعی` in FA/Dari, `مصنوعي ځیرکتیا` in PS, `בינה מלאכותית` in HE).
- **RTL locales verified**: `arabic`, `dari`, `farsi`, `hebrew`, `pashto`, `urdu` all use native RTL phrasing with embedded LTR brand names (`AlloFlow`, `Gemini`, `Canvas`, `Google`, `API`).
- **Priority native review recommended**:
  - All 4 Canvas/API legal & student-privacy warnings (`ai_backend.key_terms_review`, `ai_backend.guided_card_canvas_body`, `ai_backend.guided_card_gemini_body`, `session_modal.ui.share_your_canvas_link_as_usual`) — verify exact legal nuance of "18 or older", "restricts use", and "does not confirm district approval".
  - Lower-resource locales where idiom & UI label alignment should be checked first: `amharic`, `burmese`, `haitian_creole`, `hausa`, `hmong`, `igbo`, `khmer`, `kinyarwanda`, `kirundi`, `lao`, `latin`, `nepali`, `pashto`, `somali`, `tigrinya`, `yoruba`.
  - In-UI label references inside `cmd.block_suggestions_request` ("Document Builder", "Block suggestions") and `cmd.word_sounds_goal_request` ("Word Sounds", "Describe your goals", "Suggest a lesson") — confirm exact alignment with each pack’s rendered button text.

## Locale Matrix (All 56 Updated Packs + 7 Held/Skipped Packs)

| Slug | Dir | Status | `cmd.cinematic_studio_title` | `cmd.submission_inbox_title` |
| --- | --- | --- | --- | --- |
| `amharic` | ltr | AI-drafted (pending native review) | የሲኒማ ስቱዲዮ | የተላኩ ሥራዎች ሳጥን |
| `arabic` | rtl | AI-drafted (pending native review) | الاستوديو السينمائي | صندوق التسليمات |
| `bengali` | ltr | AI-drafted (pending native review) | সিনেমাটিক স্টুডিও | জমা দেওয়ার ইনবক্স |
| `burmese` | ltr | AI-drafted (pending native review) | ရုပ်ရှင်စတူဒီယို | တင်သွင်းချက် ဝင်စာပုံး |
| `chinese_simplified` | ltr | AI-drafted (pending native review) | 影视工作室 | 提交收件箱 |
| `chinese_traditional` | ltr | AI-drafted (pending native review) | 電影工作室 | 作業收件匣 |
| `dari` | rtl | AI-drafted (pending native review) | استودیوی سینمایی | صندوق ارسال کارها |
| `dutch` | ltr | AI-drafted (pending native review) | Filmstudio | Inleverpostvak |
| `esperanto` | ltr | AI-drafted (pending native review) | Kinostudio | Enirkesto de sendaĵoj |
| `farsi` | rtl | AI-drafted (pending native review) | استودیوی سینمایی | صندوق تحویل تکالیف |
| `french` | ltr | AI-drafted (pending native review) | Studio cinématographique | Boîte de réception des remises |
| `french_canadian` | ltr | AI-drafted (pending native review) | Studio cinématographique | Boîte de réception des travaux |
| `german` | ltr | AI-drafted (pending native review) | Filmstudio | Abgabeposteingang |
| `greek` | ltr | AI-drafted (pending native review) | Κινηματογραφικό Στούντιο | Εισερχόμενα υποβολών |
| `gujarati` | ltr | AI-drafted (pending native review) | સિનેમેટિક સ્ટુડિયો | સબમિશન ઇનબૉક્સ |
| `haitian_creole` | ltr | AI-drafted (pending native review) | Estidyo Sinema | Bwat resepsyon travay |
| `hausa` | ltr | AI-drafted (pending native review) | Gidan Fim | Akwatin karɓar ayyuka |
| `hebrew` | rtl | AI-drafted (pending native review) | אולפן קולנוע | תיבת הגשות |
| `hindi` | ltr | AI-drafted (pending native review) | सिनेमैटिक स्टूडियो | सबमिशन इनबॉक्स |
| `hmong` | ltr | AI-drafted (pending native review) | Chaw Tsim Yeeb Yaj Kiab | Lub thawv xa ntaub ntawv |
| `igbo` | ltr | AI-drafted (pending native review) | Ụlọ Ọrụ Ihe Nkiri | Igbe nnyefe ọrụ |
| `indonesian` | ltr | AI-drafted (pending native review) | Studio Sinematik | Kotak masuk pengumpulan |
| `italian` | ltr | AI-drafted (pending native review) | Studio cinematografico | Casella delle consegne |
| `japanese` | ltr | AI-drafted (pending native review) | シネマティックスタジオ | 提出物受信トレイ |
| `kannada` | ltr | AI-drafted (pending native review) | ಸಿನಿಮ್ಯಾಟಿಕ್ ಸ್ಟುಡಿಯೋ | ಸಲ್ಲಿಕೆ ಇನ್‌ಬಾಕ್ಸ್ |
| `khmer` | ltr | AI-drafted (pending native review) | ស្ទូឌីយោភាពយន្ត | ប្រអប់ទទួលកិច្ចការ |
| `kinyarwanda` | ltr | AI-drafted (pending native review) | Sitidiyo ya Sinema | Agasanduku k’imikoro yatanzwe |
| `kirundi` | ltr | AI-drafted (pending native review) | Sitidiyo ya Sinema | Agasanduku k’ibikorwa vyatanzwe |
| `korean` | ltr | AI-drafted (pending native review) | 시네마틱 스튜디오 | 제출물 받은편지함 |
| `lao` | ltr | AI-drafted (pending native review) | ສະຕູດິໂອຮູບເງົາ | ກ່ອງຂາເຂົ້າວຽກທີ່ສົ່ງ |
| `latin` | ltr | AI-drafted (pending native review) | Officina Cinematographica | Capsa operum traditorum |
| `malayalam` | ltr | AI-drafted (pending native review) | സിനിമാറ്റിക് സ്റ്റുഡിയോ | സമർപ്പണ ഇൻബോക്സ് |
| `marathi` | ltr | AI-drafted (pending native review) | सिनेमॅटिक स्टुडिओ | सबमिशन इनबॉक्स |
| `nepali` | ltr | AI-drafted (pending native review) | सिनेमाटिक स्टुडियो | बुझाइएका कार्य इनबक्स |
| `pashto` | rtl | AI-drafted (pending native review) | سینمايي سټوډیو | د سپارل شوو کارونو صندوق |
| `polish` | ltr | AI-drafted (pending native review) | Studio filmowe | Skrzynka oddanych prac |
| `portuguese_angola` | ltr | AI-drafted (pending native review) | Estúdio Cinematográfico | Caixa de entregas |
| `portuguese_brazil` | ltr | AI-drafted (pending native review) | Estúdio Cinematográfico | Caixa de entregas |
| `portuguese_portugal` | ltr | AI-drafted (pending native review) | Estúdio Cinematográfico | Caixa de entregas |
| `punjabi` | ltr | AI-drafted (pending native review) | ਸਿਨੇਮੈਟਿਕ ਸਟੂਡੀਓ | ਸਬਮਿਸ਼ਨ ਇਨਬਾਕਸ |
| `romanian` | ltr | AI-drafted (pending native review) | Studio cinematografic | Cutie de lucrări trimise |
| `russian` | ltr | AI-drafted (pending native review) | Киностудия | Входящие работы |
| `somali` | ltr | AI-drafted (pending native review) | Istuudiyaha Filimka | Sanduuqa shaqooyinka la soo diray |
| `spanish_castilian` | ltr | AI-drafted (pending native review) | Estudio cinematográfico | Bandeja de entregas |
| `spanish_latin_america` | ltr | AI-drafted (pending native review) | Estudio cinematográfico | Bandeja de entregas |
| `swahili` | ltr | AI-drafted (pending native review) | Studio ya Sinema | Kikasha cha kazi zilizowasilishwa |
| `tagalog` | ltr | AI-drafted (pending native review) | Estudyo ng Pelikula | Inbox ng mga ipinasa |
| `tamil` | ltr | AI-drafted (pending native review) | சினிமாடிக் ஸ்டுடியோ | சமர்ப்பிப்பு இன்பாக்ஸ் |
| `telugu` | ltr | AI-drafted (pending native review) | సినీమాటిక్ స్టూడియో | సమర్పణ ఇన్‌బాక్స్ |
| `thai` | ltr | AI-drafted (pending native review) | สตูดิโอภาพยนตร์ | กล่องรับงานที่ส่ง |
| `tigrinya` | ltr | AI-drafted (pending native review) | ስቱድዮ ሲነማ | ሳጹን ዝተረከቡ ስራሓት |
| `turkish` | ltr | AI-drafted (pending native review) | Sinema Stüdyosu | Gönderim gelen kutusu |
| `ukrainian` | ltr | AI-drafted (pending native review) | Кіностудія | Вхідні роботи |
| `urdu` | rtl | AI-drafted (pending native review) | سنیما اسٹوڈیو | جمع شدہ کاموں کا ان باکس |
| `vietnamese` | ltr | AI-drafted (pending native review) | Xưởng phim | Hộp thư bài nộp |
| `yoruba` | ltr | AI-drafted (pending native review) | Ilé-iṣẹ́ Sinimá | Àpótí iṣẹ́ tí a fi ránṣẹ́ |
| `acholi` | ltr | Held / untouched (English preserved) | — | — |
| `chin_falam` | ltr | Held / untouched (English preserved) | — | — |
| `chin_hakha` | ltr | Held / untouched (English preserved) | — | — |
| `karen` | ltr | Held / untouched (English preserved) | — | — |
| `lingala` | ltr | Held / untouched (English preserved) | — | — |
| `maay_maay` | ltr | Held / untouched (English preserved) | — | — |
| `marshallese` | ltr | Held / untouched (English preserved) | — | — |
