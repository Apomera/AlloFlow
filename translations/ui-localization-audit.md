# AlloFlow UI localization review · December 12, 2026

This is a source and language-file review on staging. It includes targeted
rendered tests for live classroom entry. It does not establish what appears
on every route in every language.

## Where to start

Prioritize actions students and teachers need to complete a task. Give the
visible control and its accessible name the same meaning. Then check the
messages announced after the action, including errors.

All seven examples below now use language keys with drafts in the 62 eligible
packs. Review the wording in context before release. Other messages in these
tools still need review.

| Area | English source example | What to check |
| --- | --- | --- |
| [Test Prep](../test_prep_hub_source.jsx#L10032) | “Most questions”, “Fewest questions”, “In progress first” | Sort options in the exam catalog |
| [Behavior Lens](../behavior_lens_module.js#L1961) | “Discard your changes to this entry?” | Confirmation, title and action labels together |
| [Symbol Studio](../symbol_studio_module.js#L5265) | “Assign wish … to learner” | Let translators position the user-defined label |
| [AlloHaven](../allohaven_module.js#L5499) | “Journal entry from …” | Accessible name and local date formatting |
| [Dynamic Assessment](../dynamic_assessment_module.js#L10062) | “Dynamic Assessment Studio” | Review the dialog name separately from product branding |
| [Life Skills](../stem_lab/stem_tool_lifeskills.js#L10095) | “Started a targeted 3D … replay with less support.” | Screen reader feedback after starting a replay |
| [Beehive](../stem_lab/stem_tool_beehive.js#L7199) | “Recorded maneuver history” and “Browse recorded maneuvers” | Region and button group names |

The [desktop startup message](../desktop/web-app/public/index.html#L109)
and [public website navigation](../index.html#L97) also contain English.
These surfaces sit outside the app shell scan. The no-JavaScript message
cannot depend on the running app's translator.

## Reusing shared action labels

The host translator checks the English catalog label and the control key
before using a translated common action. A specific translation wins.
Caller defaults, parameterized text and object lookups stay unchanged.
This applies when the corresponding English catalog entry is loaded.

A comparison using the full English catalog and all 62 eligible local packs
found 909 matching keys. Shared labels changed 20,176 lookups across 793
keys, including 11,832 missing values. All 35,290 non-English overrides
were preserved. This runtime behavior does not change file coverage counts.

## Shared STEM labels

All 62 eligible packs include 14 shared STEM labels. These include tool
navigation, zoom, recording an observation, asking for help and explaining
a prediction. The host compares the exact English catalog text before
reusing a shared label. Numbered copies can reuse the base label inside
the same tool if the English matches and there are no placeholders.
Tool-specific translations and existing shared actions take precedence.

Comparing 3,441 candidate keys across the 62 packs with the previous host
showed 28,015 additional lookups returning text different from English.
These changes span 942 keys and 56 languages, including 8,236 lookups
without a direct translation. No previously translated result in the
comparison changed. These numbers describe catalog lookups, not screen
visits or native-speaker approval. Some valid labels such as “Menu” may
match English. The Arabic loading test reads the actual English tool files
with the Arabic core pack before localized STEM files arrive.

## Activity controls

The controls pass added 3,720 translated activity labels to 62 packs,
filled 89 older gaps, replaced 69 English copies and corrected 354
previous translations. Each correction is tied to the exact prior wording.
The [review file](pending/controls-en.json) includes 120 messages.

With those same packs loaded, a comparison of the earlier and updated
host lookup found 39,206 additional non-English results across 1,426 keys.
Of those results, 20,636 had no direct entry. All 128,870 non-English
overrides in the comparison were preserved. This comparison included
3,610 candidate keys outside the common group and the review list. It
counts lookups across languages, including repeated controls. A tool's own
translation can still replace the shared label when its language file arrives.

## Lesson Map and Test Prep

All 62 eligible packs include two source instructions and 25 exam catalog
messages. The Spanish rendering tests cover both DBQ input modes, exam
pinning, the pinned filter, the average score and all sort options. The exam content is unchanged.

## Classroom entry and navigation

This pass added 33 missing codename preview labels and six selector or
randomizer labels. All 62 eligible packs now have draft values for all four
controls. The classroom review set now covers 654 messages.
Maay Maay remains excluded from edits pending language review.

The navigation pass added 430 translations in 35 packs. All eligible packs
now include the 19 reviewed messages for the main header, classroom status,
privacy reminders, role-specific sidebar tabs and saved-item announcement.
Rendered tests cover the compact live and homework dialogs, expanded
connection and disconnect controls, and sidebar announcements. The new
privacy wording needs fluent review before release.

The next pass filled 27 missing AI, speech and microphone entries in each
of 33 packs, including service names. The review set includes these entries
and eight related messages for cloud and device status, image summaries,
browser speech and microphone activity. Check the spoken summaries with
and without image services and confirm the service names remain recognizable.

The audio and accessibility pass added 317 entries across 34 packs. It covers
the offline voice download and removal controls, progress labels, success and
failure messages, saved audio preferences and reduced-motion settings.

The assessment pass covers 10 messages. All 62 eligible packs now include
the show and hide translations controls, student portfolio download,
puzzle loading and retry notices, and the Concept Quest description.
The pass also filled missing answer labels, teacher feedback and puzzle
descriptions and corrected 15 mixed-language or ungrammatical answer labels.

The [teacher grading controls](../teacher_source.jsx#L8461) now share 13
messages across 18 review cards, including accessible input names, examples,
storage notices and the dashboard's save and clear confirmations. The forms
reuse the existing Edit and Cancel translations. Rendered tests switch from
Canadian French to Arabic with a draft open in Socratic and notebook reviews.
Other card content and standalone exports still need separate review.

## Classroom codenames · December 12, 2026

The [live picker](../live_share_source.jsx#L6668), student entry, homework
submission and teacher roster use the same active language lists. Hausa,
Hmong, Igbo, Indonesian, Kinyarwanda, Kirundi, Swahili, Tagalog and Yoruba
now offer 46 descriptive choices and 54 animal choices each. These are
localized sets of aliases. They do not translate existing student names
or require the animals to correspond by position across languages.

The new word lists need fluent review for classroom suitability and word
order. The animal lists in Acholi, Falam Chin, Hakha Chin, S’gaw Karen,
Lingala and Marshallese still match English. Maay Maay remains excluded.

The [rendered tests](../tests/localized_codenames.test.js) cover a language
change while choosing a name, rejoining with a multiword name, earlier
names in `codenames.previous` and a first name disabled on reentry. Newly
remembered joins store the separator position in the existing tab memory.
Each of the nine updated packs yields 2,484 distinct roster keys. The
longest pair has 37 UTF-16 code units, below the Live Share limit of 48.
The word lists are tracked separately from the classroom messages.

## Student submission · December 12, 2026

All 62 eligible packs now include the 41 messages added to the review set
for student entry, work summaries, submission and receipts. This pass added
or corrected 1,210 entries. At that point 58 packs covered the entire
review set and four packs still needed 1,210 entries between them.

The [rendered tests](../tests/localized_student_delivery.test.js) use simulated
uploads and downloads. They check the button, instructions, notification and
receipt for Mailbox Lite, Full Mailbox, an unsuccessful upload, a hosted
assignment and an ordinary file download. Lite syncs live answers only.
Students still need to send the downloaded file to their teacher.
The tests also cover the busy button and a failure to start a download
after either a Lite submission or a failed upload. A browser can still
cancel a download after it starts without notifying the app.

The spoken summary and successful delivery messages use the same text as
the open dialog. The test changes languages from Lao to Hakha Chin to Thai
and compares the narration text with the displayed activity counts and
receipt. It does not test synthesized audio.

## Submission voice commands · December 12, 2026

The eight command labels now work as spoken phrases. This pass filled 264
missing labels in 33 packs and added six messages to each of the 62 eligible
packs. That brought the review set to 36,672 draft entries across those packs.
The two codename commands accept a number after the label. The prompt
names the destination and gives the exact words to continue or cancel.
The app checks the current language and destination again before sending.

Review the localized replies in `STUDENT_VOICE_REPLIES` with fluent speakers.
Tests use text transcripts and a simulated speech recognizer. Recognition
and pronunciation on school devices depend on the installed speech engine.

## Saving projects and teacher backups · December 12, 2026

All 62 eligible packs have drafts for the 43 save messages added to this
review. That brought the classroom set to 39,338 entries across 654 messages.

The [spoken save tests](../tests/student_save_submit_voice.test.js) check
the six commands, changes to an open dialog and protection of private
codenames. Saving and submitting share the same spoken confirmation words.
Check pronunciation and recognition with fluent speakers on school devices.

The [privacy prompt tests](../tests/project_save_privacy_confirm_canvas.test.js)
use synthetic data to check both warnings together in Arabic, activity data
in Canadian French and a blocked recording prompt in Japanese. The student
notification announces the download starting without reading the filename.
The [encryption tests](../tests/project_save_cancellation_encryption.test.js)
cover short passwords, mismatches and unavailable encryption. Review the
three backup choices and privacy and recovery warnings with educators
before release.

## Classroom draft coverage · December 12, 2026

All 62 eligible packs now have drafts for all 654 classroom messages
(40,548 entries). The remaining gaps were in setup, joining, live sharing
and recovery. Falam Chin gained 290 entries, Hakha Chin 292, S’gaw Karen
313 and Marshallese 315. Existing localized entries were preserved.
The merge check now requires the complete set in each pack.

Check the distinction between the teacher key, class key and admin token
with fluent speakers. Review permission warnings in the Apps Script steps,
privacy and storage limits, technical terms, and the relay and invitation
instructions. These four languages, Acholi and Lingala still require native
review. Maay Maay is excluded. These counts apply to the classroom review
set only, and include technical labels that can be identical in English.

## Launch Pad, language selection and speech tools

All 62 eligible packs have entries for the 160 startup messages and the
266 speech, reading, role and student entry messages. The startup pass
changed 4,819 entries, including 958 corrections to previous translations.
The second pass changed 2,291 entries, including 935 corrections. The
review counts include names and technical labels that may match English.
See the [review steps](README.md#launch-pad-language-selection-and-speech-tools)
for the remaining language checks.

The [rendered tests](../tests/startup_localization.test.js) cover language
switches, missing packs and delayed responses. A failed pack request keeps
the last applied interface language and direction. The selector shows
partial drafts separately from English fallback. A missing prepared pack
does not trigger automatic AI translation. Microphone errors, voice model
progress and dictation actions use the active interface language. Tests
use simulated responses, without a live microphone or speech service.

## Scan results and limits

- The deep shell scan flagged 14,729 candidate occurrences in a scan of
  461 files. The largest results were Behavior Lens (1,946), Symbol Studio
  (1,124), Dynamic Assessment (1,047), AlloHaven (1,014), Teacher (816)
  and Test Prep (616). Review each candidate in context. Source examples,
  duplicate output, brand names and text handled by another translator can
  inflate these counts.
- The STEM accessibility scan flagged 1,306 announcements and 610 accessible
  names across 96 of 152 tools. It does not cover all visible STEM text.
- Before the codename edits the catalog audit compared 220,549 English
  string keys with 63 packs. It found 5,287,369 missing key and language
  combinations, including 4,678,049 in STEM, 47,246 in PDF Audit, 36,269
  in Export Preview and 33,728 in Test Prep. A further 3,403,710 values
  matched English exactly. Identical values can be appropriate for names,
  symbols and technical terms. These totals count repeated keys across
  languages, not distinct messages. Array entries need separate checks.
- All 63 placeholder warnings involved seven guided examples or output
  descriptions in nine packs. The checker compared whole brace-delimited
  examples containing translated prose. No simple named placeholders were
  implicated. Keep placeholder validation enabled.

## Reproduce from the repository root

```sh
node dev-tools/scan_shell_i18n.cjs --all --deep --csv
node dev-tools/scan_untranslated_a11y.cjs --json
node dev-tools/i18n/audit_ui_pack_coverage.cjs --json
node dev-tools/i18n/apply_classroom_translations.cjs --check
node dev-tools/i18n/apply_startup_translations.cjs --check
node dev-tools/i18n/apply_access_translations.cjs --check
node dev-tools/i18n/apply_controls_translations.cjs --check
node node_modules/vitest/vitest.mjs run tests/startup_localization.test.js tests/language_pack_refresh.test.js --maxWorkers=1 --testTimeout=30000
node node_modules/vitest/vitest.mjs run tests/live_share_client.test.js tests/localized_student_delivery.test.js --maxWorkers=1 --testTimeout=30000
```
