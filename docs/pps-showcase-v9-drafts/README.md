# PPS Accessibility Showcase — v9 Parallel Prep Pack

Prepared December 20, 2026 alongside the v9 remediation rebuild. **Nothing here touches Desktop v8, FPPS, FPAE, `desktop/`, or `main`.** All items remain unsigned drafts with zero student data.

## Quick Map (26 Files)

### A. Drop-In HTML / Text Pages (copy into v9 root once rebuilt)
| File | Purpose |
| :--- | :--- |
| `01_EXECUTIVE_SUMMARY_FOR_PPS_LEADERSHIP.html` | Fixed exec summary (no dup `"2."`, `127 days / ~18 wks`, honest `$0` donation + human review + `$50K` Year 1 anchor). |
| `03_TRIAGE_AND_MULTI_YEAR_ROADMAP.html` | Legal boundary (`§ 35.200(b)(1)` vs. `§ 35.201` vs. `§ 35.160`), 6-bucket triage, on-demand pull-forward SLAs, 3-year roadmap. |
| `04_FPPS_USM_ROUX_FUNDING_BRIEF.html` | 1-page Letter funding brief for FPPS / USM / SMCC / Roux (`$5K–$10K` / `$18K–$32K`–`$50K` / `$55K–$110K`). |
| `04_FPPS_USM_ROUX_FUNDING_BRIEF_SIMPLIFIED.html` | Executive-friendly simplified 1-page Letter rewrite (zero internal jargon, clear 1-sentence value prop, 4-option cost table, real grant pathways incl. Jan 15 Sam L. Cohen / MaineCF / FWS / Title IV-A / NSF–NIDILRR). |
| `REQUEST_ACCESSIBLE_COPY.html` | Fixed `§ 35.160` request form (email-**OR**-phone accessible validation, urgency selector, copy/print fallback, no `innerHTML`). |
| `REVIEWER_CHECKLIST_AND_RUBRIC.html` | 2-page printable onboarding checklist for student fellows, AT testers & native-language reviewers. |
| `STEM_MATH_DEMO.html` | Fixed synthetic capability demo (removes overriding `role="math"` wrappers, adds `F_net = ma`, explicit synthetic disclaimer). |
| `README_v9_template.txt` | Tokenized `README.txt` template (`[FROM V9 MANIFEST: ...]`) preventing hardcoded count drift. |

### B. Automation Scripts (zero-dependency Node.js)
| Script | Exact Command |
| :--- | :--- |
| `audit_pps_v9_gate.cjs` | `node docs/pps-showcase-v9-drafts/audit_pps_v9_gate.cjs <path-to-v9-dir>` *(fail-closed: exits `1` if any P0 blocker remains)* |
| `match_finalsite_csv.cjs` | `node docs/pps-showcase-v9-drafts/match_finalsite_csv.cjs <FINALSITE_UPLOAD_MANIFEST.csv> <finalsite_export.csv> --out matched.csv` |
| `finalize_mmc_batch.cjs` | Hardened replacement for `multilingual/finalize_mmc_batch.cjs` (fixes `ach` 3-letter regex, enforces fidelity hold gate, symmetric audio-bar stripping, HTML escaping, slug traversal guard, stale-audio notice). |

### C. Triage Data & Review Trackers
| File | Contents |
| :--- | :--- |
| `PPS_990_TRIAGE_MANIFEST.csv` / `.json` | All 990 v8 English docs triaged (`130` T1, `623` T2, `120` T3, `73` conservative archive floor, `41` external, `3` FPPS; `388` primary re-run, `344` HTML-conversion candidates). |
| `WAVE1_VITAL_CORE_CANDIDATES.md` | Exact breakdown of all 96 `multilingual/` docs (`25` Wave 1 = `18,680` EN words; `55` Wave 2; `2` confirm; `11` expired; `3` FPPS). |
| `ENGLISH_REVIEW_PROGRESS_TRACKER.csv` | 990 priority-ranked English QA sign-off rows for fellows & PPS Comms. |
| `WAVE1_MULTILINGUAL_REVIEW_TRACKER.csv` | 275 bilingual review slots (`25 × 11` non-English languages) flagging low-resource priority languages. |

### D. Replacement Sheets & Handoff Prompt
| File | Purpose |
| :--- | :--- |
| `VALUE_ACCELERATORS_PACK.md` | ROI accelerators: `714` alt-text verification note, `8`-doc T1 HTML pilot, vendor quote request template, specialty-work valuation footnote, and Day-2 Tuesday workflow. |
| `CONVERT_TO_HTML_PILOT_SHORTLIST.csv` | All `258` `ConvertToHtmlCandidate=YES` rows ranked (`8` immediate `PILOT_NOW_T1_READY` winners). |
| `PPS_WAVE1_GLOSSARY_SEED.csv` | `29` verified recurring Wave 1 English terms + do-not-translate rules + blank MMC-locked translation columns across 11 languages. |
| `V9_ROOT_CAUSE_FIX_PLAYBOOK.md` | Exact root-cause fixes for all `44` remaining ML failures (`415`/`462` flattened EN vs good ES, `273`/`336` numeric-tokenizer bug, `420` filename typo), `84` non-defect proof, Roux MathML check, FPPS `229` Snellen eye chart, and 3 PPTX polish edits. |
| `HUMAN_SPOT_CHECK_PROTOCOL.md` | Ready-to-run 4–12 hr human QA protocol (NVDA/JAWS/VoiceOver test script for 5 hero docs + `REQUEST_ACCESSIBLE_COPY`, plus bilingual Wave 1 error-rate log template). |
| `PORTFOLIO_HANDOFF_V9_AND_OTHER_ORGS.md` | Unified copy-paste handoff prompt covering remaining PPS v9 blockers and all sibling/portfolio showcase gaps (`FPPS`, `Iris`, `MECDHH`, `USM`, `Roux`, `SMCC`, `Federal Corpus`). |
| `OUTREACH_V9_TALKING_POINTS_UPDATE.md` | Drop-in updates for `outreach_fpps_tom_andi_draft.md` (without overwriting the Dec 16 draft). |
| `PPTX_V9_SLIDE_REPLACEMENTS.md` | Slide-by-slide edits for all 14 slides of `AlloFlow-FPPS-PPS-Accessibility-Proposal.pptx`. |
| `FIX_SPECS_MMC_DEMO_AND_SIBLINGS.md` | Fix specs for `finalize_mmc_batch.cjs`, `BEFORE_AFTER_DEMO.html`, `STEM_MATH_DEMO.html`, and FPPS/FPAE audit notes. |

## Execution Order After v9 Rebuild
1. Replace `multilingual/finalize_mmc_batch.cjs` with the hardened copy here (test `--dry-run` on `ach`, `km`, and an altered `ar` doc).
2. Drop the 6 HTML pages into v9 root; sync all counts from v9's single manifest.
3. Run `audit_pps_v9_gate.cjs <v9-dir>` → confirm **exit 0 (0 P0 blockers)**.
4. Run live browser / `axe-core` / print-preview checks (`04` = 1 Letter page, `REVIEWER_CHECKLIST` = 2 Letter pages), fill `[INSERT EMAIL]` / `[CONFIRM WITH PPS]` / `[CONFIRM WITH FPPS]`, and keep `noindex, nofollow` + `robots.txt` enabled.
5. On Day 1 with PPS, run `match_finalsite_csv.cjs` on PPS's Finalsite Resource Manager CSV export to close the 844 unmatched URLs.
