# Procurement Trust Pack · Wave 1 accessibility review and budget

**Draft for district review, December 29, 2026**

Use this request for quotes to scope an independent review of the Packets workflows below. The district and reviewer should agree on the exact release, languages, user tasks and exclusions before pricing. Invite the Iris Network and Portland Public Schools to review the proposed sample. Record participation and findings only after a session takes place.

## Request for quotes

Please quote a task-based WCAG 2.2 Level A and AA evaluation, an accessible findings report, a scoped Accessibility Conformance Report (ACR) using the agreed VPAT® edition, and a separate retest. Identify the reviewer, estimated effort, schedule, assumptions and support for accessible meeting materials. Use fictional content and return reproducible steps and source files.

### Proposed sample

| Area | Include in the quote | Evidence to return |
|---|---|---|
| Reading, math and audio | Guided Reading and Guided Math. Enable Screen reader mode while audio is playing, then advance and request a sound. Review native MathML, optional local Speech Rule Engine speech and a visual model’s text and table view. | Results for automatic and requested audio, reading order, math navigation and any answer exposed before reveal. |
| Teacher and learner controls | Packets home, Literacy, Math, Phonics & Sounds, Symbol Runner, Comprehension, Morphology, Grammar, Quiz Export, SEL and Typing. Where offered, test focus view and the reading ruler at all three heights. Test the opt-in Guided Page Reader using keyboard navigation, quick jumps, local speech, text sizing and a missing voice. Repeat with the built-in reader off and a native screen reader running. | Keyboard paths and screen reader transcripts. Note hidden content read aloud, lost focus, obscured controls and language changes. |
| Accessible worksheets | In [Comprehension](../../packets-comprehension.html), export the APH Large Print 20-point Word copy, Braille-Prep Linear Word copy and plain text. Include a paired passage. Have a TVI or transcriber inspect reading order and transcribe a sample. | Actual documents, typography and print inspection, headings and braille review. Check the student copies for unintended keys, teacher notes or personal information. Document graphics needing human descriptions. |
| Story and adult study | [Story Trail](../../packets-story-trail.html) in the Village and one alternative setting. Compare final sound playback and result saving in the full and smaller files. Follow [PAE](../../pae-study.html) from language and goal choice through an activity and study receipt. Test **Read step by step** in English and Arabic, including return to the selected item. | Evidence that a learner can interpret the scene without the picture, reach an activity on a phone and distinguish a practice record from staff verification. |
| Return and reporting | Keyboard file import, a malformed file, recovery, filtering and save in Open, QR, Results and District Progress Console. Compare status placement at 400% with speech announcements. | Focus order, adjacent inline feedback, table captions and headers, and alternatives to visual charts and camera use. |

Test a hosted copy and a downloaded student file separately. Include Windows with NVDA, macOS with VoiceOver, a managed Chromebook with ChromeVox, a mobile screen reader, keyboard-only use, high contrast, forced colors, 320 CSS pixels and 400% browser zoom. Test at least one English and one Arabic path and a bilingual station. Check the actual DOM language and direction (`lang` and `dir`), spoken labels and number order with fluent reviewers. Quote any alternate device matrix or additional languages separately. Disclose any workflow that cannot run on a selected platform.

The review covers only the agreed pages, states, downloads and devices. Price the full authoring platform, unrelated STEM simulations, AI providers, third-party hosting, live district account setup and a full language audit separately if requested. Use a demonstration setup with synthetic records for district features.

## What to submit

1. Complete the [manual test plan](../accessibility-manual-test-plan.md) with build ID, exact setup and pass, fail, blocked, untested or inapplicable outcomes for each task.
2. Give each issue an identifier, affected criterion, user impact, severity, reproduction steps, accessible evidence, suggested fix and workaround. Include an accessible summary for educators.
3. Provide the scoped ACR with criterion-level reasoning, explicit exclusions, evaluation methods and dates. Keep differences from the [existing project report](../../VPAT-2.5-WCAG-AlloFlow.md) traceable.
4. Quote a retest on a specified corrected build. Report resolved issues, remaining barriers and any regressions separately.

**Evidence limits.** The Phase 1 source review reported zero untagged SVGs within its 2 MiB per-file scan of root Packets and PAE HTML and JavaScript. Reviewers still need to judge graphic descriptions and inspect generated scenes. Automated scans, large-print presets and Braille-Prep source files by themselves cannot establish conformance or braille readiness.

## Grant budget worksheet

Request units, rates, currency, quote expiration and inclusions for each line. Use vendor quotes or approved local rates. Leave unknown costs blank until confirmed.

| Cost line | Unit | Quantity | Rate | Extended cost | Quote or assumption |
|---|---|---:|---:|---:|---|
| Scope, test plan and setup | reviewer hour | | | | |
| Independent audit and accessible findings | reviewer hour | | | | |
| Blind and low-vision participant time | participant session | | | | |
| Language review and interpretation | reviewer hour | | | | |
| TVI review and sample braille transcription | document | | | | |
| Accessible materials and device access | item | | | | |
| ACR preparation and project briefing | deliverable | | | | |
| Remediation by the project team | staff hour | | | | |
| Independent retest and revised findings | reviewer hour | | | | |

Multiply quantity by rate for each line. Sum the confirmed costs once, separating requested grant funds, district contributions and donated time. Mark bundled costs as included in another line. Record tax, travel and other exclusions explicitly and identify who will confirm the final budget.

**Acceptance record**

- Build and files reviewed ____________________
- Reviewer and date ____________________
- Unresolved barriers and owners ____________________
- Alternative access and retest date ____________________
