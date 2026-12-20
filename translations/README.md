# Community translation corrections

User-submitted fixes to the language packs — same architecture as the community lesson
catalog (`catalog/`), reused for translations.

## Flow (mirrors the lesson-catalog flow)

1. **In-app submit.** A multilingual user in help-mode clicks a string and gets a
   "✎ Suggest a better <language> translation" pill → modal (`translation_feedback_module.js`).
2. **Worker.** The modal POSTs to the shared Cloudflare Worker `alloflow-catalog-submit`
   (`catalog/cloudflare-worker/`), route **`POST /v2/submitTranslation`**. The worker validates,
   runs the defense-in-depth PII scan, and commits one record to **`translations/pending/`**
   via the GitHub API (same `GITHUB_PAT` secret as lesson submissions). If the worker is
   unreachable, the modal falls back to the pre-filled bug-report Google Form so input is never lost.
3. **Review + apply (maintainer).** Triage and apply with the same i18n guards:
   ```bash
   node dev-tools/i18n/ingest_translation_feedback.cjs            # dry-run: accepted vs needs-review
   node dev-tools/i18n/ingest_translation_feedback.cjs --apply    # write accepted → lang/*, archive records
   npm run check:lang-json && node dev-tools/i18n/check_safety_string_spanglish.cjs
   git add lang/ translations/ && git commit -m "i18n: apply community translation corrections"
   ```
   `--apply` writes accepted corrections into `lang/<slug>.js`, then moves the applied record
   files from `pending/` to `applied/`. Records that fail a guard (unknown language, key not
   found, placeholder mismatch, still-Spanglish, no-op) stay in `pending/` flagged "needs review".
4. **Deploy.** The corrections ship with the next `deploy.sh` like any other lang-pack change.

## AlloBot hand-translation batches

AlloBot tips and completion messages are maintained as two namespaces in
`ui_strings.js` (`tips.*` and `bot_events.*`). The catalog currently contains
319 strings, including 116 strings with runtime placeholders. Reviewed hand
translations can be merged with the stricter AlloBot contract:

```bash
node dev-tools/i18n/apply_allobot_hand_translations.cjs translations/pending/allobot-<batch>.json --dry-run
node dev-tools/i18n/apply_allobot_hand_translations.cjs translations/pending/allobot-<batch>.json
npm run verify:allobot-i18n -- --gate
```

The payload is keyed by language slug and dotted AlloBot key. The contract
rejects unknown keys, placeholder drift, exact English copies, and pre-existing
drift in the AlloBot namespaces. It writes each AlloBot value to both pack trees
while preserving unrelated staged differences and existing values unless
`--replace` is explicitly supplied. This is a
review gate: it does not silently fill missing language values with English.

The current reviewed pass covers all 63 language packs (319/319 AlloBot keys
per pack). Long-tail packs use the hand-authored phrase sets in
`dev-tools/i18n/generate_allobot_hand_packs.cjs`; the generated payloads remain
in `translations/pending/` so language reviewers can refine individual wording
without losing placeholder or root/public parity checks.

## Classroom connections

[The English review file](pending/classroom-en.json) lists 654 messages for
Teach Live, connection tests, Mailbox setup, joining, saving projects,
teacher backups, homework submission by voice or button,
recovery, navigation, Lesson Map sources, Test Prep navigation, assessments,
teacher grading, AI, voice downloads, microphone status, motion settings,
selected accessibility labels in six other tools and shared STEM controls. A matching
`pending/classroom-<slug>.json` maps the same keys to draft translations.
The app reads `lang/<slug>.js`. For matching controls the app can reuse
a translated common action before falling back to English.

Review the following with fluent educators before release.

- In the submission dialog, try saying each of the eight action labels.
  Follow the adjective or animal command with an option number. Check that
  the app announces the number without saying either word of the codename.
  Preserve `{yes}`, `{no}` and `{count}` in the voice prompts. The accepted
  replies for both saving and submitting come from `STUDENT_VOICE_REPLIES`
  in `allo_commands_source.jsx`.
  Verify both replies on a device that supports the selected speech language.
- Try all six spoken save commands. Say the localized filename command
  followed by a name. Check that the app keeps the spelling and refuses to
  read aloud a filename containing the student's codename. Change the
  filename after the spoken question and check that a fresh confirmation
  is required. Keep the file extension `.html` in the reopening instructions.
- With synthetic data, compare the privacy notices for a voice recording,
  activity data and both together. Check the storage instructions and the
  difference between declining and a browser blocking the prompt.
- In the teacher dialog, verify that the full backup includes class data,
  the shared lesson excludes student work and the locked student view
  excludes teacher answer keys. Review the minimum password length of 8,
  the two confirmation messages and the warning about lost passwords.
- Check the submission button and its spoken label while work is being sent.
  In Mailbox Lite, live answers sync but the student must give the downloaded
  file to the teacher. Only a successful upload should say the teacher has
  received the work. A failed upload should explain how to turn in the backup.
  If the backup cannot start, check that the retry message appears instead.
  Keep the file format `JSON` in the mailbox instructions.
- Check the classroom codename lists in Hausa, Hmong, Igbo, Indonesian,
  Kinyarwanda, Kirundi, Swahili, Tagalog and Yoruba. The words are draft
  choices for aliases. Review how they sound in pairs and flag anything
  embarrassing or confusing. Keep the previous lists in `codenames.previous`
  for recognizing existing names. The pickers use only the current lists.
- Review `common.stem_controls` in the tools. In Aquarium, check that Log
  means to record an observation. In Bird Lab, check the menu arrow. In
  Plate Tectonics, check that zoom in and zoom out are distinct and that
  headings keep the space before the accompanying text.
- Review the discard dialog in Behavior Lens and the assignment label in
  Symbol Studio. Keep the user’s exact text in `{wish}`, the formatted date
  in `{date}` and the activity name in `{activity}`. Check that the Life Skills
  replay announces less assistance.
- Verify that Lesson Map asks for one URL per line and keeps the literal
  `---` between primary sources. In Test Prep, check the pin and unpin
  actions with an exam name. Preserve `{pack}` and `{pct}` in the messages.
- In the teacher grade editor, distinguish replacing a grade from clearing
  the replacement. Check that the private dashboard and device storage
  notices retain their different meanings. Keep the `{score}` example intact.
- Check that offline voice downloads name the selected language, retain the
  download size and distinguish a saved voice from one still downloading.
  Confirm the reduced-motion description mentions the device preference.
- Check the homework and live session status menus, including signal announcements.
  Confirm the student reminder asks learners to avoid entering real names and
  personal information. Read the saved-item announcement with each role's tab name.
- Check the distinction between the private class key, the administrator
  token and a public-facing room code. Confirm that the Lite instructions
  tell teachers to stop if Google asks for unexpected permissions or warns
  about an unverified app.
- Compare relay setup, QR and link sharing, test room closure and recovery
  on both teacher and learner screens. Keep technical names and literal
  values such as `Code.gs`, `/exec`, `#hash` and `ALLOWED_ORIGINS` intact.
- Preserve each occurrence of placeholders such as `{origin}`, even when
  moving them within a sentence. Preserve the spaces around text fragments.
- Check that the incorrect PIN message asks for the four-digit class PIN
  and that the locked room instructions name the retry button correctly.
  Check that an offline teacher and an ended session sound distinct.
- Check the expanded and collapsed student bar with a screen reader. Confirm
  that raising a hand and having a hand raised sound distinct, and that the
  reply button changes from sending to updating after the first response.
- All 62 eligible packs have classroom drafts for every message. Acholi,
  Lingala, Falam Chin, Hakha Chin, S’gaw Karen and Marshallese remain on
  native review hold. Review the school access warnings, student links,
  teacher keys and storage instructions before distributing these drafts.
  The shared [language exclusion list](../dev-tools/i18n/lang_src_lib.cjs)
  leaves Maay Maay unchanged pending language identification.

Run `node dev-tools/i18n/apply_classroom_translations.cjs --check` from the
repository root to verify the drafts, the published file layout in the
workspace and the three desktop mirrors. Supply one or more slugs to narrow
the check. Without a flag the command previews additions. With `--apply`
it fills missing or English-only entries, updates the language manifest and
mirrors the affected files. It also corrects 15 specific old quiz labels
listed in `oldAnswerLabels` when the new text matches the pack's correct
answer wording. The 114 older submission and file labels can be corrected
only if they still match `oldSubmissionLabels`. The same check applies to
older save labels in `oldSaveLabels`. Other conflicts stop the merge for review.
These commands do not deploy.

## Launch Pad, language selection and speech tools

The [startup list](pending/startup-en.json) covers 160 labels and messages.
The [access list](pending/access-en.json) covers 266 more in speech setup,
dictation, reading settings, role choice and student entry. Each language
file in `pending/` lists additions and proposed corrections only. To review
an unchanged message, look up the dotted key in `lang/<slug>.js`.
The same six native review holds and Maay Maay exclusion apply here.

- In Launch Pad, switch languages during voice setup. Confirm that progress,
  permission errors and the next available action are clear. Keep
  `{percent}` intact. The app supplies a number with its percent sign.
- Try a missing language pack offline. Check that the previous interface
  remains readable while the selector explains the problem. Check the draft
  warning and the English fallback separately. Refreshing a language pack
  leaves lessons alone.
- In speech setup, distinguish a blocked, busy or missing microphone.
  Check the difference between device and cloud processing, including the
  text and audio options. Keep provider names, download hosts,
  `{free}` and `{count}` intact.
- Switch the interface language with a transcript open. Check that spoken
  input keeps its own language and the transcript remains unchanged.

Run these checks from the repository root. Omit `--check` to preview
changes. The `--apply` option updates local files and mirrors. The merge
accepts changes to existing translations only when the previous wording
still matches the corresponding `*_previous.json` entry.

```sh
node dev-tools/i18n/apply_startup_translations.cjs --check
node dev-tools/i18n/apply_access_translations.cjs --check
```

## Shared activity controls

The [controls list](pending/controls-en.json) covers 60 activity labels
and 60 existing shared actions. Check the file formats PNG, JSON and CSV,
the difference between moving and rotating an object and the choices for
showing an answer or a hint. A matching English spelling may be correct
in another language. The validator lists the accepted language and key
pairs explicitly.

Open Money and check an answer. Try loading a saved construction in Volume.
Check that Rocks uses the mineral meaning of “Streak” and that Machine Lab
does not describe a load as opening a file. Tool translations take priority
over shared labels, even when the translated tool loads later.

Run `node dev-tools/i18n/apply_controls_translations.cjs --check` to
compare the drafts with the language packs, manifest and desktop mirrors.

## Record shape (`translations/pending/<ts>-<lang>-<keyslug>.json`)

```json
{
  "schema_version": "1.0",
  "kind": "translation_correction",
  "submitted_at": "<ISO 8601>",
  "language": "Greek",
  "key": "help_mode.pdf_audit_view_web_audit_btn",
  "current": "<current value the user saw>",
  "suggested": "<user's correction>",
  "english": "<English source>",
  "note": "<optional reason>",
  "pii_scan": { "ran_server_side": true, "findings": [] },
  "submitter": { "ip_country": "GR", "user_agent": "<first 200 chars>" }
}
```

Unlike the lesson catalog, corrections are **submit-only** — the app never reads them back,
so there is no public manifest/`index.json`.

## Worker setup (one-time, Aaron)

The `/v2/submitTranslation` route lives in the existing worker and reuses its `GITHUB_PAT` secret —
just redeploy it:
```bash
cd catalog/cloudflare-worker && npx wrangler deploy
```
No new secret or binding is needed.
