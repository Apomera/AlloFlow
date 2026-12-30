# Codex / ChatGPT Handoff — AlloFlow Blind/Low-Vision Accessibility (Phase 1 Done) & Phase 2 Continuation

**Date:** December 29, 2026  
**Worktree Path:** `C:\Users\cabba\.alloflow-worktrees\packets-blind-a11y`  
**Branch:** `feat/packets-blind-a11y-staging` (branched cleanly off `staging` at `f481dc2eb8`)  
**Main Repo Safety:** `C:\Users\cabba\OneDrive\Desktop\UDL-Tool-Updated` (`main`) was **NOT** touched. Continue all edits strictly inside `C:\Users\cabba\.alloflow-worktrees\packets-blind-a11y`. **Do NOT commit, push, merge, or deploy unless Aaron explicitly authorizes it.**  
**`node_modules`:** Junctioned to the main repo's `node_modules` (so `npx vitest` and `node dev-tools/...` work immediately inside this worktree).

---

## 1. What Is Already Completed & Verified Green (Phase 1 Checkpoint)

All **6 blind & low-vision accessibility gaps** plus **Option A (Opt-In Built-In Guided Page Reader & Low-Vision Reflow Helper)** are implemented, mirrored to `desktop/web-app/public/` via `node dev-tools/mirror_deliverables.cjs` (SHA-256 verified), and audited cleanly:

### A. Screen Reader Quiet Mode (`srQuiet`) & Opt-In Guided Page Reader (`Option A`)
- **`packets-page.js`**: Extended `AlloPacketUdl` (`alloflow-packets-udl/1`) with `srQuiet: false`, `data-udl-sr-quiet="1"`, 10th localized label across all 23 UDL languages (`en`: `"Screen reader mode (quiet audio)"`), toggle inside `#udl-comfort-bar` and `#udl-zen-comfort`, `AlloPacketUdl.isScreenReaderQuiet()`, `alloflow:udl-change` + `alloflow-udl-change` CustomEvents, immediate cancellation of active `speechSynthesis`/`<audio>` when enabled, and opt-in `AlloPacketGuidedReader` mount hook.
- **`packets_pathway_speech.js`, `packets-pathway.js`, `packets-math-pathway.js`, `packets-literacy-cbm.js`, `packets_di_audio_refresher.js`, `packets_sound_teach_studio.js`, `packets_math_teach_studio.js`**: Wired `srQuiet` arbitration suppressing automatic/ambient speech, auto-played directions, and chimes while preserving `aria-live` feedback and explicit `userInitiated` word/phoneme play clicks.
- **`packets_guided_reader.js` [NEW], `packets-guided-reader.css` [NEW], `packets-pathway.html`, `packets-math-pathway.html`**: Strict-CSP (`connect-src 'none'`, `0` `.innerHTML`, `0` inline `style=`), strictly **OFF by default**, labeled explicitly as a built-in reading aid (not an NVDA/JAWS/VoiceOver/ChromeVox replacement), semantic walker (Headings/Landmarks/Sections/Tables/Controls) + high-contrast focus ring + Elements Quick-Jump modal + offline speech (`0.6x`, `0.8x`, `1.0x`, `1.25x`, `1.5x`, `1.75x`, `2.0x`, Pause/Resume/Repeat/Esc-Stop) + fluid `125%/150%/200%` `rem` reflow + hard mutual exclusion when `srQuiet` activates.
- **`view_fab_stack_source.jsx` + rebuilt `view_fab_stack_module.js`**: Suppresses/tears down the `FabStack` magnifier lens when `allo_sr_quiet_mode` or `dataset.alloSrQuiet` is active.
- **Tests:** `tests/packets_sr_quiet_mode.test.js` (8 tests), `tests/packets_guided_reader.test.js` (6 tests).

### B. Real Semantic MathML (`<math>`), Visual Math Table Disclosures & 0 Untagged SVGs
- **`packets_math_render.js` [NEW]**: Pure-DOM `createElementNS('http://www.w3.org/1998/Math/MathML', ...)` MathML builder (`<mfrac>`, `<msup>`, `<msub>`, `<msqrt>`, `<mroot>`, `<mrow>`, `<mn>`, `<mi>`, `<mo>`, mixed-number invisible plus U+2064) + deterministic `toSpokenMath` + optional offline-only `AlloMathSpeech` (`sre-assets/`, `allowRemoteFallback: false`) with zero double-reading + `createVisualModelDisclosure` + `embedSource()` compaction.
- **`packets_math_models.js`, `packets-math-routines.js`, `packets-math-routines.html`, `packets-math-practice.js`, `packets_area_model_teach_studio.js`, `packets_balance_teach_studio.js`, `packets_fraction_teach_studio.js`, `packets_number_line_teach_studio.js`**: Wired pure-DOM `<details class="math-model-table-disclosure"><summary>Show visual model as text and table</summary>...</details>` beside visual math models without leaking unrevealed answers; embedded `AlloPacketMathRender.embedSource()` in offline student exports (`packets_verify_core.js` verifies `closed`).
- **Untagged `<svg>` closure (`0` remaining across all `packets*`, `packet_*`, `pae-study*` <= 2 MB)**: Fixed in `packets_fraction_teach_studio.js`, `packets_word_problem_teach_studio.js`, `packets-aac.js`, `packets-stem-lab.js`, and `packets-try.js`.
- **Tests:** `tests/packets_mathml_sre.test.js` (6 tests), `tests/packets_svg_a11y_gate.test.js` (2 tests).

### C. 1-Click TVI Exports, Bilingual DOM `lang` & 300–500% Magnification / Blind-Teacher Parity
- **`packets_docx.js`, `packet_exports_source.js`, `packet_exports_module.js`, `packets-*-print.css`**: Added `DENSITY.largePrintAPH` (20pt `bodyHp: 40`, Atkinson Hyperlegible, 1.5x line spacing `lineTw: 360`, 1" margins, single column, zero italics -> bold, `#000000` ink), `DENSITY.braillePrep` (strictly linear single-column unboxed `Heading1`/`Heading2`/`Normal`, zero layout tables/borders/shading/media binaries, explicit `[Graphic description: ...]` placeholders, OMML `<m:oMath>`), `exportBraillePrepText(payload)` `.txt` serializer, `TVI_EXPORT_OPTIONS` handlers, and `@media print` `.print-large-aph` CSS.
- **`packets_station_bilingual.js`, `packets_iep_family.js`, `packets_plaafp.js`**: Replaced CSS-only `::after { content: attr(data-bi-label)/""; }` subtitles with real DOM `<span class="bi-ctrl-sub" lang="{code}" dir="{ltr|rtl}">` nodes (deduplicated & cleanly removed on English reset) + explicit `lang`/`dir` attributes across IEP/PLAAFP/bilingual family exports.
- **`packets-results.html/.js/.css`, `packets-district-console.html/.js/.css`, `packets-qr.html/.js`, `packets-open.js`**: Added adjacent `<span class="inline-action-status" role="status" aria-live="polite">` beside Save/Import/Export/Copy/Filter actions for 300–500% magnification; elevated keyboard-accessible CSV/JSON/ZIP import alongside QR scanning + added non-camera guidance banner on `packets-qr.html`; verified `<caption>`, `<th scope>`, keyboard-focusable `tabindex="0" role="region"` scroll containers, and SVG sparkline `role="img"` + `aria-label`; added deterministic step-heading focus transfer (`focusStepHeading` + `scroll-margin-top`) in `packets-open.js`.
- **Tests:** `tests/packets_tvi_exports.test.js` (6 tests), `tests/packets_bilingual_sr_lang.test.js` (4 tests), `tests/packets_blind_teacher_mag.test.js` (5 tests).

### Verified Evidence Snapshot (Phase 1)
- **Vitest (10 suites):** `168/168` passed (`packets_sr_quiet_mode`, `packets_guided_reader`, `packets_mathml_sre`, `packets_svg_a11y_gate`, `packets_tvi_exports`, `packets_bilingual_sr_lang`, `packets_blind_teacher_mag`, plus `packets_results_page` 101, `packets_open_page` 18, `packets_plaafp_evidence` 12).
- **Hygiene & Mirrors:** `0` `.innerHTML` / `outerHTML` / `insertAdjacentHTML` sinks added; `0` inline `style=` CSP violations; `0` untagged `<svg>` elements; `0` `desktop/web-app/public/` mirror mismatches (44 modified + 3 new deliverables verified).
- **Consistency & Smoke:** `node dev-tools/check_packets_consistency.cjs --check` OK (`67` pages, `0` errors); Playwright Chromium smoke across **67/67 `packets*.html`**: `0` console errors, `0` pageerrors, `0` CSP refusals, `0` 404s.
- **Live Chromium `axe-core` WCAG 2.2 AA (8 key pages):** `0` violations across Light (1280px), High Contrast, `forced-colors: active`, `320px` (400% zoom, `0px` overflow), Guided Reader open, and `srQuiet=true` (`0` speech/audio calls, Guided Reader hidden).
- **Note on `staging` vs `main` delta:** `packets-math-placement.js` and `packets-math-secondary.js` were not yet on `staging` at `f481dc2eb8` (they exist on newer `main`). Once this branch is rebased/merged with those files, wire `AlloPacketMathRender` + `createVisualModelDisclosure` into them too (plus verify `tests/fab_stack_magnifier.test.js` in an environment where `desktop/web-app/node_modules/react` is installed).

---

## 2. Phase 2 Queue — Ready for Codex to Execute Immediately

All Phase 2 items are independent of each other and safe to parallelize across Codex subagents inside `C:\Users\cabba\.alloflow-worktrees\packets-blind-a11y` (remember: always run `node dev-tools/mirror_deliverables.cjs <files...>` for any browser deliverables and verify strict CSP / `0` `.innerHTML` / `0` inline styles!):

### Task P2-1 (Highest Real-World Impact): Phone-First 3-Tap Waitlist Bridge in `pae-study.html`
- **Problem:** `pae-study.html` (`1.83 MB`, 25+ modules) is rich for PAE directors, but overwhelming on a `360px` phone for a waitlisted Level 1 ESOL adult with no teacher beside them.
- **Goal:** Add an opt-in, phone-first **3-Tap Waitlist Onboarding Funnel** at the top of `pae-study.html` (strict CSP, `0` `.innerHTML`, `0` inline `style=`, works offline on `320px`–`390px` viewports, respects `srQuiet` & RTL):
  1. **Tap 1 — Language:** Big 44px+ touch buttons in native script for top PAE languages (English, Português, Lingála, Español, Français, العربية RTL, Soomaali, Kinyarwanda, Tiếng Việt, ខ្មែរ, Kirundi, پښتو/فارسی).
  2. **Tap 2 — Pick 1 Goal:** 4 simple cards (*Learn English / ESOL*, *HiSET High School Diploma*, *US Citizenship (USCIS)*, *Jobs, CNA & Driver's License*).
  3. **Tap 3 — Today's 10-Minute Session:** Jumps straight into the matching first micro-activity and hides the other 20+ sections behind a clear **"Explore all study tools & Career/STEM labs"** disclosure (including a small curated **"Career & Technical Lab Shelf"** linking adult-relevant tools: Auto Repair, Welding, RoadReady, PaperTrail, Typing Practice, Career Compass, Kitchen/Food Safety).
  4. **Waitlist Study Receipt:** Ensure the existing 10-Hour Study Tracker exports a crisp, printable / shareable **"Waitlist Study Receipt"** (hours + modules practiced, zero PII required) that learners can bring to PAE intake.
- **Also verify:** `pae-study.html` loads `packets_guided_reader.js` or respects `AlloPacketUdl.srQuiet`, and passes `0` `axe-core` violations at `320px` & `375px` (LTR + Arabic RTL) and High Contrast.
- **Test to add:** `tests/pae_waitlist_funnel.test.js`.

### Task P2-2: Accurate, Non-Alarmist Canvas & Manual API Key Boundary Warnings
- **Files:** `launch.html`, `AlloFlowANTI.txt` (or `view_session_modal_source.jsx` + `ui_modals_source.jsx`, rebuilding affected modules & mirrors cleanly — do NOT copy root `index.html` into `desktop/`!).
- **Goal (grounded in October 24, 2026 Audit R01 & Google Workspace docs):**
  1. **`launch.html` (Gemini Canvas card, around lines 232–241):** Refine *"using the AI that comes with your Google account"* to clearly note: *"Best for public or curriculum text (no student names or records). Signing in with a school Google account does not automatically confirm district approval for shared Canvas app storage or runtime API routes—use Offline Packets or a district-hosted build for student work."*
  2. **Manual API Key input UI (`launch.html` line ~275 & AI Settings modal):** Keep the existing unencrypted-storage warning AND add: *"Not covered by a Google Workspace for Education DPA. A Google AI Studio API key uses separate Gemini Developer API terms (unpaid US keys may be used for model improvement and human review—never submit student PII)."*
  3. **Canvas Live Session / Shared Storage notice (`view_session_modal_source.jsx`):** When running on Canvas-provisioned Firebase (`__firebase_config` without district-owned Firebase / Apps Script Mailbox), surface a clear warning citing Google's multi-user Canvas database notice (anyone with a shared link may view/edit shared Canvas app data; outside district IT admin controls) and steer teachers to Offline Packets or a district-owned Apps Script Mailbox / Domain Portal.
- **Test to add:** `tests/canvas_api_boundary_warnings.test.js`.

### Task P2-3: Update `FEATURE_INVENTORY.md` Narrative to Match Dec 29 Reality
- **Problem:** `FEATURE_INVENTORY.md` was last narratively updated Nov 20, 2026 (`204` commands, `67` AlloPacks, `222` modules, `6` Apps Scripts, `~9.6K` unit test files), whereas `docs/FEATURE_REGISTRY_INVENTORY.md` (Dec 29) has:
  - `417` commands, `101` AlloPacks, `246` `build.js` modules, `8` Apps Scripts, `11,220` unit test files, `1,973` E2E specs.
- **Goal:** Update the snapshot callout, §14, and §15.4 of `FEATURE_INVENTORY.md` (preserving `tests/feature_inventory_coverage.test.js` compliance!) to add:
  - `district_progress_hub`, `packets_domain_portal`, `mailbox_lite`, and `session_mailbox` v36 in §15.4.
  - December 2026 Packets Waves 1–9: Guided Reading 3.3 (Steps 1–16 + Secondary PowerUp 3-strand), Guided Math (Steps 1–20), Story Trail, PAE Adult Ed (`pae-study.html` + 237 offline MP3s + WIOA TVM + Waitlist Bridge), AlloPedia K–3 (520 MP3s), 23-language / 4-RTL Reading Comfort (`Slower voice 0.85x` + `Screen reader mode` + opt-in `Guided Page Reader`), MathML/SRE, 1-click TVI APH 20pt/Braille-Prep exports, District Progress Console, ADA Title II Workbench, and Procurement Trust Pack.
- **Verify:** `npx vitest run tests/feature_inventory_coverage.test.js tests/feature_registry_inventory.test.js --maxWorkers=1`.

### Task P2-4: Wire Guided Reader & `srQuiet` Across Remaining High-Priority Packets Pages + Iris Network Wave 1 Bundle
- **Goal:** Extend `<script src="packets_guided_reader.js" defer>` + `<link rel="stylesheet" href="packets-guided-reader.css">` (and `AlloPacketUdl` comfort bar mounting where appropriate) across the remaining top Wave 1 Iris Network / PPS target pages (`packets-comprehension.html`, `packets-morphology.html`, `packets-grammar.html`, `packets-quiz-export.html`, `packets-sel.html`, `packets-typing.html`, `pae-study.html`), mirror via `node dev-tools/mirror_deliverables.cjs`, and update `docs/accessibility-manual-test-plan.md` + `docs/procurement-trust-pack/03_SCOPED_VPAT_ACR_RFQ_AND_GRANT_BUDGET.md` with the new Phase 1 blind/low-vision capabilities (Screen Reader Quiet Mode, MathML, 0 untagged SVGs, APH 20pt & Braille-Prep TVI exports, DOM `lang` bilingual speech, 400% inline feedback, Guided Page Reader).

### Task P2-5: Final Pre-Merge Audit & Cleanup
- Run `node dev-tools/check_packets_consistency.cjs --check`
- Run full targeted Vitest suite (`--maxWorkers=1` or `--maxWorkers=2`)
- Run serialized live Chromium `axe-core` WCAG 2.2 AA check across all modified pages (Light, High Contrast, `forced-colors: active`, `320px` LTR + Arabic RTL)
- Confirm `git status` shows zero untracked temp artifacts and 100% `desktop/web-app/public/` mirror parity (`node dev-tools/mirror_deliverables.cjs`).
- **Stop and ask Aaron** before committing or merging `feat/packets-blind-a11y-staging` into `staging`.

---

## 3. Copy-Paste Prompt for Codex / ChatGPT

```text
Continue the AlloFlow accessibility & PAE readiness work in the isolated worktree:
C:\Users\cabba\.alloflow-worktrees\packets-blind-a11y (branch: feat/packets-blind-a11y-staging, branched from staging f481dc2eb8).

FIRST read docs/CODEX_HANDOFF_BLIND_A11Y_AND_PAE_2026-12-29.md in that worktree.

Rules:
- Work ONLY inside C:\Users\cabba\.alloflow-worktrees\packets-blind-a11y. NEVER touch C:\Users\cabba\OneDrive\Desktop\UDL-Tool-Updated or main.
- Do NOT run git commit, git push, git checkout, or git reset without explicit user approval.
- Strict Packets hygiene: connect-src 'none' on offline pages, ZERO .innerHTML/outerHTML/insertAdjacentHTML sinks, ZERO inline style= attributes, pure DOM createElement/textContent, and ZERO untagged <svg> elements.
- Mirror all modified/new browser deliverables into desktop/web-app/public/ using `node dev-tools/mirror_deliverables.cjs <files...>`.

Execute Phase 2 tasks P2-1 through P2-5 in docs/CODEX_HANDOFF_BLIND_A11Y_AND_PAE_2026-12-29.md, adding unit tests and running serialized Vitest + live Chromium axe-core WCAG 2.2 AA verification (Light, High Contrast, forced-colors, 320px LTR + Arabic RTL) until everything passes with 0 violations.
```
