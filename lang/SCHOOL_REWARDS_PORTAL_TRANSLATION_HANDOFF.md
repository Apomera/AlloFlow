# School Rewards Portal Translation Handoff

**As of:** 2026-12-09

The School Rewards portal is the one AlloFlow surface that cannot use the shared
translation helper or the 63 `lang/*.js` packs: Google serves it from the school's
own Apps Script project, so it has no access to the app's runtime. Its English lives
in `apps_script/school_rewards/portal_strings.json` and each language is a file in
`apps_script/school_rewards/i18n_src/`. Run `node _build_school_rewards_i18n.js` after
editing either.

## What a translator does

1. Copy `i18n_src/es.json` to `i18n_src/<code>.json` and set `code`, `name` (the
   language's own name, shown in the menu), and `englishName`.
2. Translate the values under `strings`. Keys are shared with the catalogue; the
   English for each key is in `portal_strings.json`.
3. Translate the values under `patterns`. These contain numbered placeholders such
   as `{1}`. Every placeholder in the English must appear in the translation, and
   they may be reordered freely. The build fails if one is dropped or invented.
4. Leave a key out rather than guessing. Missing keys fall back to English at
   runtime, and the language menu shows each language's coverage.

## Do not translate

School-entered content: prize names, recognition category names, student names,
the school name, and store window names. Those belong to the school.

## Current coverage

| Language | Coverage | Entries |
| --- | --- | --- |
| English (en) | 100% | 1277/1277 |
| العربية (ar) | 100% | 1277/1277 |
| Español (es) | 100% | 1277/1277 |
| Français (fr) | 100% | 1277/1277 |
| Kreyòl Ayisyen (ht) | 100% | 1277/1277 |
| Português (Brasil) (pt-BR) | 100% | 1277/1277 |
| Русский (ru) | 100% | 1277/1277 |
| Soomaali (so) | 100% | 1277/1277 |
| Tiếng Việt (vi) | 100% | 1277/1277 |
| 简体中文 (zh-CN) | 100% | 1277/1277 |

A language is treated as complete at 95% or above; below that the menu
shows the percentage so nobody chooses a language expecting a translated portal.

## Not covered by these packs

Balance statement emails are rendered by `Code.gs` (`statementCopy_`) and support English,
Spanish, Haitian Creole, Somali, Arabic (RTL), Portuguese (Brazil), French, Vietnamese,
Chinese (Simplified), and Russian. Other languages fall back to English until added.

## Untranslated entries (0 of 1277)

| Key | English | Have |
| --- | --- | --- |
