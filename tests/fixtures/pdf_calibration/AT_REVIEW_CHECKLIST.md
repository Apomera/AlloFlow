# Human Assistive-Technology (AT) Review Checklist

Use this printable worksheet to perform and record **real, independent human accessibility reviews** before claiming readiness or importing findings into `tests/fixtures/pdf_calibration/manifest.json` via `dev-tools/pdf_calibration_ingest.cjs`.

> Automated checks (veraPDF, axe-core, IBM Equal Access, Stage 1–3 QA) are advisory pre-screens only. Never record a completed review until a human has actually tested the exact output bytes.

## Review Metadata
- **Document / Kit ID:** ______________________________
- **Artifact Path & Format:** `[ ] Tagged PDF/UA-1  [ ] Tagged PDF/UA-2  [ ] Accessible HTML  [ ] EPUB 3  [ ] BRF`
- **Artifact SHA-256:** `________________________________________________________________`
- **Reviewer Name & Role:** ______________________________ (Independent of generator? `[ ] Yes  [ ] No`)
- **Review Date (ISO 8601):** ______________________________
- **Assistive Tech & Browser Used:** `[ ] NVDA + Chrome/Firefox  [ ] JAWS + Chrome/Edge  [ ] VoiceOver (macOS/iOS)  [ ] TalkBack  [ ] Refreshable Braille`

---

## 1. Document Integrity & Reading Order
- [ ] All printed headings, body text, footnotes, tables, and numbers match the original source (no dropped or hallucinated values).
- [ ] Multi-column prose, sidebars, callouts, and headers/footers read in logical visual order (running headers/footers artifacted).
- [ ] Page title (`<title>` / PDF `/Title` with `DisplayDocTitle`) identifies the document accurately.
- [ ] Document language (`lang` / `/Lang`) and inline foreign-language / RTL (`dir="rtl"`) switches pronounce correctly.

## 2. Screen-Reader Navigation (NVDA / JAWS / VoiceOver)
- [ ] **Heading outline** (`H` / Rotor): exactly one `H1`, no skipped levels, no bold-styled fake headings.
- [ ] **Landmarks & links** (`D` / `K` / Rotor): landmarks labeled clearly; links describe destination without raw URLs or "click here".
- [ ] **Lists**: bulleted, numbered, and definition lists announce item counts and nesting accurately.
- [ ] **Graphics & charts**: informative images/diagrams have concise, accurate alt text matching pixels; decorative graphics are skipped; data charts provide a readable table/summary.
- [ ] **Math & formulas** (if present): MathML / `/Formula /AF` reads algebra, fractions, subscripts, units, and Greek letters naturally (no raw LaTeX).

## 3. Tables & Interactive Forms
- [ ] **Tables** (`T` / `Ctrl+Alt+Arrows`): caption present; column/row headers announce accurately across data cells, including merged/spanning cells (`colspan`/`rowspan` + `id`/`headers`).
- [ ] **Fillable forms** (if present): every input/checkbox/radio/select has a spoken accessible name, required state, group `<legend>`, clear validation error message, and logical Tab order.

## 4. Keyboard, Low-Vision, Reflow & High Contrast
- [ ] Full keyboard navigation (`Tab`, `Shift+Tab`, `Enter`, `Space`, `Esc`) with zero keyboard traps and a clearly visible focus ring (`>= 3:1`).
- [ ] **320 px / 400% zoom reflow** (HTML/EPUB): no clipped text or horizontal page scroll (wide tables scroll inside a focusable region).
- [ ] **High contrast / Forced Colors**: text, borders, links, focus indicators, and low-vision theme toggles (`Yellow on Black`, `White on Black`) remain legible.
- [ ] **Braille (`.brf`, if delivered)**: verify line wrap, math/accent fidelity, and note if uncontracted Grade 1 fallback requires a certified transcriber review.

## 5. Audio / Read-Along (if delivered)
- [ ] MP3/EPUB audio plays cleanly, pronounces proper nouns/acronyms/numbers accurately, and matches visual text/highlighting.

---

## Recording the Outcome (Calibration Corpus)
Copy `tests/fixtures/pdf_calibration/review_template.json`, fill in:
- `status`: `"completed"`, `method`: `"human"`, `independent`: `true|false`
- `reviewer`, `reviewedAt`, `evidenceRef`, `artifactSha256`
- `readiness`: `"ready" | "caution" | "review-required" | "unavailable"`
- `layers` (`ai`, `axe`, `equalAccess`, `fidelity`, `export`): `"passed" | "failed" | "review-required" | "partial" | "unavailable" | "not-applicable"`
- `findings`: list each defect with `id`, `layer`, `summary`, and `detectedByAutomation` (`true|false`).

Import cleanly with:
```powershell
node dev-tools/pdf_calibration_ingest.cjs --observation observation.json --artifact output.pdf --review findings.json
```
