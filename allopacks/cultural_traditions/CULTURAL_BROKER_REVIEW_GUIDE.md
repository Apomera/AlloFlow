# Cultural Broker & Native Translator Review Guide

AlloFlow's opt-in [`cultural_traditions/`](README.md) collection is built around a clear principle: **AI can help draft UDL scaffolds and multilingual exercises, but communities own their stories, languages, and traditions.**

Every AlloPack in this collection remains tagged **`draft-awaiting-cultural-broker-and-translator`** until it has been reviewed by:
1. A **Cultural Broker** (a community educator, clergy member, elder, or cultural advisor from the represented tradition), and
2. A **Native Translator / Script Linguist** (a fluent speaker/reader verifying natural register, diacritics, roots, and pronunciation guides).

---

## Quick Reviewer Workflow (15–20 Minutes)

1. **Preview & redline offline immediately:** Open [`preview.html`](preview.html) in any browser (no login or install required), filter to your tradition, and inspect the **Illustrated Word Bank**, **Flip Flashcards Demo**, **Target-Language Matching Demo**, **Word Scramble Demo**, **Interactive Concept Sort (`Why?`)**, and **Full Reading & Quiz**. Toggle **📝 Review & Redline Mode** to enter inline card notes, score the 5-point rubric, and export `.md`/`.json` feedback (or batch-export across multiple packs via **📦 Export All Reviews**).
2. **Test the full UDL lesson in AlloFlow (optional):** Click **Download `.allopack.json`** and import it in AlloFlow via **Load Project** to inspect the reading passage, Anchor Chart, Memory Aids, Quiz, Sentence Frames, Crossword, Memory Pairs, and Educator Guide.
3. **Share quick notes using the 5-Point Rubric below:** Even 3–5 bullet notes (e.g., *"Change one vowel mark on word #4,"* *"Soften distractor in Q2,"* or *"Add a note honoring Sephardic/Mizrahi pronunciation"*) dramatically improve classroom authenticity.

---

## 5-Point Cultural Broker & Native Translator Review Rubric

| Dimension | 1 — Needs Revision | 2 — Minor Polish | 3 — Ready for Community Sign-Off |
|---|---|---|---|
| **1. Cultural Authenticity & Pluralism** | Stereotypes, flattens distinct communities into one monolith, or speaks of living Nations/cultures in the past tense. | Respectful overall, with 1–2 nuances or regional variations worth noting. | Honors lived diversity, names specific traditions accurately, and avoids clichés or romanticizing. |
| **2. Script, Diacritics & Pronunciation** | Spelling errors, wrong *nikud*/*harakat*/tone marks, broken RTL/LTR order, or misleading transliteration. | 1–2 minor diacritic, stress, or regional pronunciation preferences to tweak. | Accurate NFC native script, consistent diacritics/accents, and clear learner-friendly transliteration separate from native TTS. |
| **3. Natural Register & Age Fit** | Unnatural machine-translated phrasing, overly formal/archaic wording for the target grade band, or awkward gender assumptions. | Mostly natural with 1–2 sentences to smooth for children/teens. | Warm, natural, inclusive native definitions and grade-appropriate English scaffolding. |
| **4. Visual Artwork Sensitivity** | Contains text/glyph bleed, culturally inaccurate symbols/attire, or stereotypical depictions. | Clean and text-free, with 1 small visual detail to swap or caption better. | Text-free, joyful, culturally dignified artwork across all glossary and concept-sort cards. |
| **5. Institutional Framing (NCSS C3 vs. Heritage)** | Devotional/prescriptive language inside a `comparative-academic` pack, or unclear audience guidance. | Accurate framing with a small wording tweak for district clarity. | Crystal-clear third-person NCSS C3 framing (or explicit `heritage-supplementary` labeling) and accurate K–12 separation guidance. |

---

## Ready-to-Send Outreach Invitation Templates

### Template A — Cultural Broker / Community Educator / Clergy Invitation

> **Subject:** Would you consider a quick 15-minute cultural review of a UDL [Hebrew / Arabic / South Asian / East Asian / Greek / Swahili / Indigenous] learning pack?
>
> Hi [Name],
>
> I'm building **AlloFlow**, a Universal Design for Learning (UDL) classroom tool that helps neurodivergent and multilingual learners access lessons through toggleable vowel marks (*nikud* / *harakat*), toggleable pronunciation transliteration, native audio, illustrated concept sorts, and interactive vocabulary games.
>
> We drafted an opt-in **[Grade Band] AlloPack** titled **"[Pack Title]"**, kept in a dedicated opt-in World Cultures & Heritage Languages collection (separate from public-school core lessons). Right now it is clearly marked **⏳ Draft — Awaiting Cultural Broker & Native Translator Review**, because we don't want to distribute cultural or heritage content without authentic community review first.
>
> Would you be open to glancing through the offline preview ([attach `preview.html` or share link]) for 15 minutes and flagging anything that feels inaccurate, oversimplified, or could be framed more warmly and authentically for [students / families / educators]?
>
> You can review at whatever depth feels helpful — even a quick list of 3–5 tweaks is hugely valuable — and we'd love to credit you (or keep your review anonymous, whichever you prefer).
>
> Warmly,
> [Your Name]

---

### Template B — Native Translator & Script Linguist Invitation

> **Subject:** Native [Target Language] check on a 10-word illustrated UDL AlloPack (15 min)
>
> Hi [Name],
>
> We're preparing a free/open CC-BY-4.0 educational AlloPack (**"[Pack Title]"**, Grades [Grade Band]) in AlloFlow that pairs English UDL scaffolds with **[Target Language]** script, toggleable pronunciation transliteration, morphological roots, and native read-aloud audio.
>
> Every pack is currently flagged **⏳ Awaiting Cultural Broker & Native Translator Review**. Could you do a quick native-speaker pass on:
> 1. The **10 glossary terms & native definitions** (natural phrasing, inclusive tone, and grade-level register),
> 2. **Diacritics / tone marks / accents** (e.g., Academy *nikud*, MSA *harakat*, Pinyin tones, monotonic Greek), and
> 3. **Transliteration & root notes** (making sure English-dominant learners hear and pronounce each word accurately)?
>
> Everything opens directly in a browser with no account required ([attach `preview.html` + `.allopack.json`]). Thank you so much for helping us get the language right!
>
> Best,
> [Your Name]

---

### Template C — Public-School / NCSS C3 Comparative Studies Educator Invitation

> **Subject:** NCSS C3 framing check — opt-in World Cultures & Languages AlloPack
>
> Hi [Name],
>
> We created a separated, opt-in World Cultures & Languages collection for AlloFlow (strictly isolated from our default K–12 public-school catalog) so districts and educators who teach comparative social studies or world languages can access multilingual UDL packs aligned with the **NCSS C3 Framework Religious Studies Companion Document**.
>
> Before removing the **"Awaiting Cultural Broker & Native Translator Review"** draft notice on **"[Pack Title]"**, would you mind checking whether our third-person descriptive framing, quiz questions, and institutional guidance note meet your district's standards for objective, non-devotional comparative study?
>
> Warm regards,
> [Your Name]

---

## Promoting a Pack After Sign-Off (CLI & JSON Record)

Once both a Cultural Broker and a Native Translator have reviewed and exported their `*_signoff.json` files from `preview.html` (with all 5 rubric criteria marked `pass` and every pack-specific checklist item verified), run the dry-run governance verifier before applying:

```powershell
# 1. Dry-run verification (blocks if either role is missing, any criterion is Needs Edit, or any checklist/schema gate fails)
node dev-tools/apply_cultural_review_signoff.cjs allopacks/cultural_traditions/<pack>.allopack.json broker_signoff.json translator_signoff.json

# 2. Apply promotion once verified
node dev-tools/apply_cultural_review_signoff.cjs allopacks/cultural_traditions/<pack>.allopack.json broker_signoff.json translator_signoff.json --apply
```

The CLI updates the pack's `allopack` envelope cleanly (and re-runs all 4 native validation gates before writing):

```json
"reviewStatus": "community-reviewed",
"reviewGate": {
  "status": "community-reviewed",
  "label": "Reviewed by Cultural Broker & Native Translator",
  "reviewedAt": "YYYY-MM-DD",
  "reviewers": [
    { "role": "Cultural Broker", "name": "Reviewer Name (or Community Partner)", "affiliation": "Organization / Congregation / School" },
    { "role": "Native Translator", "name": "Translator Name", "language": "Target Language" }
  ],
  "notes": "Summary of verified diacritics, framing adjustments, and community notes."
}
```

> Note: Inside AlloFlow's live app workspace, packs whose `reviewGate.status` is `"community-reviewed"` (or `"reviewed"` / `"approved"`) automatically clear the amber draft warning banner!
