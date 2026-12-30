# Symbol Studio handoff to Gemini

28 December 2026, 07:11 UTC · Local staging · Paused at the user's request to conserve quota

## Start here

Please finish and verify the seven Symbol Studio improvements below, in order. The working source, regression tests, and classroom guide are already on disk. **The app still serves the previous Studio build.** Preserve the work in progress. Start by reading this file, checking the current files and running the focused tests. The primary remaining work is language integration, a coordinated delivery update, and classroom walkthroughs. This supersedes the 27 December Studio handoff for this round.

- Work in `C:/Users/cabba/OneDrive/Desktop/UDL-Tool-Updated/.tmp-steam-staging` on branch `staging`. The parent checkout is protected. Read the current AGENTS.md, CLAUDE.md and .agent/workflows/alloflow-scope.md. Several people are editing the same worktree. Check the actual files and diffs before each write. The Git diff contains earlier work as well as this round.
- No index changes, commits, publication, deployment, or real student data. Use fictional profiles. Keep one heavy job running at a time and check RAM and disk first. The earlier build window was released to the lesson session. Arrange a new handoff before editing active shared inputs. There is no Studio lock or scheduled build to wait on.
- **Working source** is `symbol_studio_module.js`, a directly edited module. SHA-256 at pause was `74fd9bf6941c4b524430327e8b59c84dfff58e5df9423b91c2cfad3be39c6082`. There is no Studio JSX rebuild step. Its last approved `desktop/web-app/public/symbol_studio_module.js` had prefix `296823e55a86`. Never copy that older public version over the root. Check hashes again since other sessions can update shared files.
- **What I changed this round** includes the root module, [classroom guide](symbol-studio-classroom-guide.md), new `tests/symbol_studio_learner_access.test.js`, supporting edits to `tests/symbol_studio_backup_resilience.test.js`, `tests/symbol_studio_translation_ownership_runtime.test.js`, `tests/symbol_studio_visual_packs_speech_aac.test.js`, and `tests/__snapshots__/symbol_studio_golden.test.js.snap`. Keep prior Gemini changes and the existing Educator Hub launch routes. No new Live AAC edits required for this round.
- **No shared delivery or translation writes were made in this round.** A dry run stopped on unrelated language differences. The 53 prepared translations are included at the end of this file for portability.

## Seven changes and the checks that still matter

1. **Protect unfinished messages.** A completed request can clear only its unchanged original selections when auto-clear is on. Keep newer or replacement words, including a second identical word. Failure, interruption and mute offer **Try again** and **Show my message**. Verify Water → Speak → add Help → successful completion leaves Help. Simulate a late error, interruption and a stale completion after switching learners. Check recorded, browser and local playback. A play request does not establish that someone heard it.
2. **Complete a conversation with switches.** The Actions stop comes after the choices. Check manual Next and Select, timed single-switch, and row scanning. Back out of a wrong row, undo a choice, pause and resume, speak, confirm or cancel Clear, and return to the activity without a pointer. Verify masked choices and Quick phrases stay consistent. Keep the highlight visible and teacher settings out of the learner's path.
3. **Keep a familiar board.** The usual board belongs to the learner, independently of pins and recency. An activity can override it or explicitly use no board. Check a missing assignment, the replacement prompt, and backup ID remapping. Detour from a story or routine and return to the same folder and unfinished message within the same session. Finish, change learners and open Preview to check isolation. Do not persist the phrase.
4. **Keep a full row reachable in landscape.** The compact board folds secondary controls before moving words. In the isolated layout check with Quick phrases open there were four complete choices at 568 × 320 and 667 × 375, eight at 844 × 390, and four on a 320 px wide portrait screen. Repeat in the integrated app at normal and enlarged text sizes. Check rotation, keyboard focus, pinned words and access to Return.
5. **Confirm board language and pictures.** In Board Builder → Add a list, verify language, direction and Hear first choice separately from the teacher UI. Try Arabic, Latin American Spanish and English UI with Arabic speech. Language selection preserves written words. Translation is opt-in. Review local picture suggestions, preserving approved pictures, flagged exclusions and text-only choices. Check undo after language changes.
6. **Edit what the educator found.** Start Class → search/filter → Details → Edit board should open the correct learner and board, protect another unsaved draft, and restore search, filter, scroll and focus on cancel or save. Test Save changes, Save a copy, a renamed item outside the filter, Show saved board, shared read-only content, unique Load names, and the single Quick Board's Start now versus Preview. Retest rapid Details → Back. A late animation frame had been stealing focus.
7. **Use Word Garden to choose the next practice.** Show target, choice and prompt reason to the teacher. Distinguish learner-requested help, unavailable sound, no reveal, picture matching and older unknown data. Review the Cat and Dog pair before starting two-word practice. Keep original sets and the encouraging learner screen intact. Check Session only and Save to Word Garden for touch and switch, Preview isolation, storage failures and repeat speech counts. Keep communication separate from practice and teacher observations.

## Resume safely

### 1. Recheck focused behavior

Run commands from the staging worktree, one at a time. The existing tests use the parent checkout's Vitest installation.

```powershell
git branch --show-current
Get-FileHash -Algorithm SHA256 -LiteralPath symbol_studio_module.js,desktop/web-app/public/symbol_studio_module.js
node --check symbol_studio_module.js
node ../node_modules/vitest/vitest.mjs run --maxWorkers=1 --no-file-parallelism --testTimeout 25000 tests/symbol_studio_learner_access.test.js tests/symbol_studio_visual_packs_speech_aac.test.js
node ../node_modules/vitest/vitest.mjs run --maxWorkers=1 --no-file-parallelism --testTimeout 25000 tests/symbol_studio_classroom_consistency.test.js -t "filtered list"
```

The first broad run passed **610 of 630 tests in 47 files** on a moving, pre-delivery version. The 20 failures comprised 12 old render snapshots, 7 expected root/public equality failures and 1 filtered-list focus failure. Since then I guarded stale focus callbacks, added a regression case and refined interrupted speech handling. The golden-only rerun passed 18/18 and updated 12 snapshots. I reviewed the changes, including CSS selector escaping and flex wrapping for the language chooser. The full run has **not** passed on the final source yet. Keep the parity assertions. They should pass after the reviewed mirror update.

### 2. Reconcile only approved translations

The Studio labels go under `symbol_studio` in `i18n_src/en/core/_shared.json`, `lang/spanish_latin_america.js` and `lang/arabic.js`. Preserve placeholders, all existing keys and locale-specific order. The module also contains learner-facing labels keyed by board language. Check any existing matching keys before adding.

**Why the dry run stopped.** At this check the approved merged `ui_strings.js` contained 28 Classroom Reliability labels absent from canonical English. Their owner confirmed all 28 and requested preservation. The groups were `common`, `errors`, `timeline`, `storage` and `lesson_map` in `_shared.json`. The same labels were already present in both locale outputs. Before Studio, the catalog count was 238674 while actual English counted 238702. Arabic was 228149 keys and 6622529 bytes, Latin American Spanish 228085 keys and 5495745 bytes. These are historical checkpoints. Recompute from live inputs.

A later read-only comparison after accounting for the 28 found **961 additional value differences** during concurrent work, including new `stem.areamodel` content and a key-order difference in `educator_hub`. Recheck this against current files and coordinate with actual writers. Compare `dev-tools/build_ui_strings.cjs`'s `assembleFromSource(process.cwd())` with the approved English. Restore any still-missing approved Classroom entries into canonical in their current order. Keep unfinished peer changes out of generated outputs. Avoid a blanket regeneration over unrelated edits. If peer work is still active, derive the scoped outputs from the current approved merged file plus the reviewed Studio keys, preserving other bytes, and coordinate canonical reconciliation with the owner.

Use `dev-tools/build_ui_strings_split.cjs`'s `derive` to compare merged English, core, studios, boot and STEM. Studio alone should change the merged, core and studios files. Check `lang/manifest.json` totals, date, and both locale records using full pack key counts and actual core byte sizes. Include missing help keys per the project convention. Do not hard-code these historic totals or the previous release ID.

### 3. Update delivery and prove the real route

- Re-read the three hosts, public records and pending diffs. At the last initial preflight the hosts were `6be6174739d6e1` with delivery `4e88cb339eed` and 807 public entries. Treat all as historical. Keep Classroom's manifest-based `_alloStringsRelease`, the optional Hub initialTab and every unrelated change. Narrowly update the Studio short content pin and affected integrity entries. Keep deploy-time 40-character pins intact.
- Use `node dev-tools/mirror_deliverables.cjs <reviewed browser files>` for the approved module and generated browser files only. Never copy root index.html into desktop. Use the repo's browser delivery manifest helpers and atomic writer. Verify the approved public asset digests and all three host copies, `AlloFlowANTI.txt`, `desktop/web-app/src/AlloFlowANTI.txt` and `desktop/web-app/src/App.jsx`. Preserve approved public versions when other roots are ahead. No publishing.
- Once shared sources are coherent, run the checks below. Investigate any changed inputs or failures before declaring success.

```powershell
node dev-tools/build_ui_strings.cjs --check
node dev-tools/build_ui_strings_split.cjs --check
node dev-tools/check_cdn_pins.cjs --host=AlloFlowANTI.txt
node build.js --dry-run --shell-only
node ../node_modules/vitest/vitest.mjs run --maxWorkers=1 --no-file-parallelism --testTimeout 25000 symbol_studio
```

- Rehearse the matching local production-mode app at `/app/` through Educator tools → Symbol Studio. Verify the loaded module digest first. Check the seven flows above, keyboard navigation, touch, contrast, enlarged text and RTL. Use fictional learners only. Report simulated speech and switch tests separately from any actual device checks. Update the classroom guide if the final controls change.

## Local evidence and helpers

These folders are on the original machine. All paths below are for reading or copying to private scratch. The document remains usable if they are unavailable.

- Original review, examples and acceptance criteria in `C:/Users/cabba/.codex/visualizations/2026/12/27/01a2b59d-b87f-78d3-8bfc-baec9cdd3fb8/studio-discovery-28/review-notes.md`.
- Current scratch in `C:/Users/cabba/.codex/visualizations/2026/12/27/01a2b59d-b87f-78d3-8bfc-baec9cdd3fb8/studio-seven`. See `test-initial-regression.txt`, `test-layout-golden.txt`, `ship-try2.txt`, `labels.json` and isolated `lite-*.cjs` Playwright cases. They are fixtures, not proof of a completed full-app pass. The fixture scripts expect the staging working directory, local pictures, prior sample boards and relative paths. Check those before reuse.
- `refresh.cjs` in scratch is a **failed dry-run draft** with historical hash assertions. It did not write shared files. Do not run it with --write unchanged. Recheck the live worktree, resolve the language differences above, inspect a fresh dry run and preserve peer edits.
- The handoff is complete when the verified working source reaches the local app, the catalog and pins match, the Studio suite passes, and the real-route walkthroughs are documented. Send the user a concise summary including any checks requiring actual classroom hardware.

## Portable translation appendix

Each key is relative to `symbol_studio`. Each array is ordered English, Latin American Spanish, Arabic. The following JSON is the prepared label set.

```json
{
  "prompt_sound": [
    "Word shown because sound was unavailable",
    "Se mostró la palabra porque no había audio",
    "ظهرت الكلمة لأن الصوت لم يكن متاحًا"
  ],
  "prompt_requested": [
    "Show word was selected",
    "Se eligió «Ver palabra»",
    "تم اختيار «عرض الكلمة»"
  ],
  "prompt_none": [
    "Word was not shown",
    "No se mostró la palabra",
    "لم تُعرض الكلمة"
  ],
  "prompt_picture": [
    "Picture matching",
    "Emparejar imágenes",
    "مطابقة الصور"
  ],
  "prompt_unknown": [
    "Prompt details were not recorded",
    "No se registraron los detalles de la ayuda",
    "لم تُسجّل تفاصيل المساعدة"
  ],
  "prompt_chosen": [
    "Chosen word",
    "Palabra elegida",
    "الكلمة المختارة"
  ],
  "prompt_missing": [
    "Choice was not recorded",
    "No se registró la elección",
    "لم يُسجّل الاختيار"
  ],
  "prompt_together": [
    "Practice {first} and {second}",
    "Practicar {first} y {second}",
    "التدرّب على «{first}» و«{second}»"
  ],
  "prompt_target": [
    "Target word",
    "Palabra objetivo",
    "الكلمة المطلوبة"
  ],
  "prompt_notes": [
    "These details describe the prompt on screen. Record independent use separately as a teacher observation.",
    "Estos detalles muestran qué ayuda apareció en pantalla. Registra el uso independiente por separado como observación docente.",
    "توضح هذه التفاصيل ما ظهر على الشاشة. سجّل الاستخدام المستقل بشكل منفصل في ملاحظات المعلّم."
  ],
  "list_offers": [
    "Possible pictures on this device",
    "Imágenes sugeridas en este dispositivo",
    "صور مقترحة على هذا الجهاز"
  ],
  "list_verify": [
    "Check the meaning. Choose only the pictures you want to try. Your words will stay the same.",
    "Revisa el significado. Elige solo las imágenes que quieras probar. Tus palabras no cambiarán.",
    "تحقّق من المعنى واختر فقط الصور التي تريد تجربتها. ستبقى كلماتك كما هي."
  ],
  "list_concept": [
    "Picture for “{word}”",
    "Imagen para «{word}»",
    "صورة لكلمة «{word}»"
  ],
  "list_use_matches": [
    "Use selected pictures ({count})",
    "Usar las imágenes elegidas ({count})",
    "استخدام الصور المختارة ({count})"
  ],
  "list_rtl": [
    "Right to left",
    "De derecha a izquierda",
    "من اليمين إلى اليسار"
  ],
  "list_ltr": [
    "Left to right",
    "De izquierda a derecha",
    "من اليسار إلى اليمين"
  ],
  "list_language": [
    "Language for this board",
    "Idioma de este tablero",
    "لغة هذه اللوحة"
  ],
  "list_lang_existing": [
    "Changes speech and direction on every page. Your words stay as written.",
    "Cambia la voz y el orden de lectura de todas las páginas. El texto se conserva tal como lo escribiste.",
    "يغيّر لغة النطق واتجاه القراءة في كل الصفحات. تبقى الكلمات كما كتبتها."
  ],
  "list_lang_hint": [
    "For speech and reading order. Your words stay as written.",
    "Se usa para la voz y el orden de lectura. Se conserva el texto original.",
    "للنطق واتجاه القراءة. تبقى الكلمات كما كتبتها."
  ],
  "list_listen": [
    "Hear first choice",
    "Escuchar la primera opción",
    "سماع الخيار الأول"
  ],
  "edit_cancel_text": [
    "Return to the saved board and discard the edits you made here?",
    "¿Quieres volver al tablero guardado y descartar los cambios que hiciste aquí?",
    "هل تريد العودة إلى اللوحة المحفوظة وتجاهل التغييرات التي أجريتها هنا؟"
  ],
  "edit_cancel_title": [
    "Discard board changes?",
    "¿Descartar cambios del tablero?",
    "هل تريد تجاهل تغييرات اللوحة؟"
  ],
  "edit_discard": [
    "Discard changes",
    "Descartar cambios",
    "تجاهل التغييرات"
  ],
  "edit_continue": [
    "Keep editing",
    "Seguir editando",
    "متابعة التعديل"
  ],
  "recording_private_note": [
    "Communication selections were not saved to Word Garden.",
    "Las selecciones de comunicación no se guardaron en el Jardín de palabras.",
    "لم تُحفظ اختيارات التواصل في حديقة الكلمات."
  ],
  "recording_save": [
    "Save to Word Garden",
    "Guardar en el Jardín de palabras",
    "حفظ في حديقة الكلمات"
  ],
  "recording_private": [
    "Session only",
    "Solo esta sesión",
    "لهذه الجلسة فقط"
  ],
  "recording_short": [
    "Selections",
    "Selecciones",
    "الاختيارات"
  ],
  "recording_title": [
    "Communication selections",
    "Selecciones de comunicación",
    "اختيارات التواصل"
  ],
  "recording_default": [
    "By access method",
    "Según el método de acceso",
    "حسب طريقة الوصول"
  ],
  "recording_method": [
    "Touch and keyboard save words to Word Garden. Switch selections stay in this session unless you save them after a standalone board.",
    "La pantalla táctil y el teclado guardan las palabras en el Jardín de palabras. Las selecciones con pulsador duran solo esta sesión, salvo que las guardes al terminar de usar un tablero independiente.",
    "تُحفظ الكلمات المختارة باللمس أو لوحة المفاتيح في حديقة الكلمات. تبقى اختيارات مفتاح التحكّم لهذه الجلسة فقط، إلا إذا حفظتها بعد استخدام لوحة مستقلة."
  ],
  "recording_methods": [
    "Applies to touch, keyboard and switches for this learner until you leave Start Class.",
    "Se aplica al tacto, al teclado y a los pulsadores de este estudiante hasta que salgas de Iniciar clase.",
    "ينطبق على اللمس ولوحة المفاتيح ومفاتيح التحكّم لهذا الطالب حتى تخرج من «بدء الحصة»."
  ],
  "recording_hint": [
    "Preview saves nothing. Practice answers are separate. Paused routines keep counts.",
    "La vista previa no guarda nada. Las respuestas de práctica se registran aparte. Al pausar una rutina se conservan los totales.",
    "لا تحفظ المعاينة شيئًا. تُسجّل إجابات التدريب بشكل منفصل. تحتفظ الأنشطة الروتينية بالأعداد عند إيقافها مؤقتًا."
  ],
  "prompt_recheck": [
    "A picture changed or has more than one match. Check both words before starting.",
    "Una imagen cambió o hay más de una coincidencia. Revisa ambas palabras antes de empezar.",
    "تغيّرت إحدى الصور أو وُجد أكثر من تطابق. راجع الكلمتين قبل البدء."
  ],
  "prompt_pair_choose": [
    "Choose 2 words to practice together",
    "Elige 2 palabras para practicar juntas",
    "اختر كلمتين للتدرّب عليهما معًا"
  ],
  "prompt_pair_now": [
    "This two-word round leaves the original set unchanged. To save a new set, add another word.",
    "Esta ronda de dos palabras no cambia el conjunto original. Agrega otra palabra para guardar un conjunto nuevo.",
    "لن تغيّر هذه الجولة المكوّنة من كلمتين المجموعة الأصلية. أضف كلمة أخرى لحفظ مجموعة جديدة."
  ],
  "usual_lost": [
    "This board is unavailable. Choose a replacement or continue without a linked board.",
    "Este tablero no está disponible. Elige otro o continúa sin vincular un tablero.",
    "هذه اللوحة غير متاحة. اختر لوحة أخرى أو تابع من دون لوحة مرتبطة."
  ],
  "usual_title": [
    "My communication board",
    "Mi tablero de comunicación",
    "لوحة التواصل الخاصة بي"
  ],
  "usual_auto_name": [
    "Automatic · {board}",
    "Automático · {board}",
    "تلقائي · {board}"
  ],
  "usual_auto": [
    "Automatic",
    "Automático",
    "تلقائي"
  ],
  "usual_hint": [
    "Choose the board this learner uses across activities. An activity’s own link takes priority. Pinning only changes the library order.",
    "Elige el tablero que este estudiante usará en sus actividades. Si la actividad ya tiene un tablero vinculado, se usará ese. Fijar solo cambia el orden de la biblioteca.",
    "اختر اللوحة التي يستخدمها هذا الطالب في الأنشطة. تكون الأولوية للوحة المرتبطة بالنشاط نفسه. يغيّر التثبيت ترتيب المكتبة فقط."
  ],
  "library_saved_title": [
    "Saved · {name}",
    "Se guardó · {name}",
    "تم الحفظ · {name}"
  ],
  "library_reveal_board": [
    "Show saved board",
    "Ver tablero guardado",
    "عرض اللوحة المحفوظة"
  ],
  "library_edit_board": [
    "Edit board",
    "Editar tablero",
    "تعديل اللوحة"
  ],
  "library_edit_named": [
    "Edit board · {name}",
    "Editar tablero · {name}",
    "تعديل اللوحة · {name}"
  ],
  "usual_set": [
    "Use as my communication board",
    "Usar como mi tablero de comunicación",
    "استخدامها كلوحة تواصل خاصة بي"
  ],
  "usual_kept": [
    "Saved for this activity on this device.",
    "Se guardó para esta actividad en este dispositivo.",
    "تم حفظ الاختيار لهذا النشاط على هذا الجهاز."
  ],
  "usual_keep": [
    "Remember for this activity",
    "Recordar para esta actividad",
    "تذكّر الاختيار لهذا النشاط"
  ],
  "editing_for": [
    "Editing for {learner}",
    "Editando para {learner}",
    "تعديل لوحة {learner}"
  ],
  "translate_page": [
    "Translate this page with AI",
    "Traducir esta página con IA",
    "ترجمة هذه الصفحة بالذكاء الاصطناعي"
  ],
  "original_page": [
    "Restore original labels on this page",
    "Restaurar las etiquetas originales de esta página",
    "استعادة التسميات الأصلية لهذه الصفحة"
  ],
  "quick_start_name": [
    "Start now · {name}",
    "Empezar ahora · {name}",
    "ابدأ الآن · {name}"
  ],
  "quick_start_now": [
    "Start now",
    "Empezar ahora",
    "ابدأ الآن"
  ]
}
```
