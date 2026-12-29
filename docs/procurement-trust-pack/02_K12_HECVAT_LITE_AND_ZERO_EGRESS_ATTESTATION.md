# AlloFlow K–12 HECVAT-Lite & Zero-Egress Security Attestation

**Version:** 1.0 (Working IT Review Packet — December 27, 2026)  
**Target Reviewers:** Portland Public Schools Data & Technology Department (FY27–FY28 Goal 1 AI Governance & Goal 3 Cybersecurity), Maine SAU IT Directors, and External Security Evaluators  
**Source Verification Basis:** Audited directly against [DATA_PRIVACY_POSTURE.md](../DATA_PRIVACY_POSTURE.md), [packets-it.html](../../packets-it.html), [Oct 24, 2026 School District Cybersecurity Readiness Audit](../audits/2026-10-24-school-district/report.md), [apps_script/district_progress_hub/Code.gs](../../apps_script/district_progress_hub/Code.gs), [apps_script/packets_domain_portal/README.md](../../apps_script/packets_domain_portal/README.md), and [district-hub/store.cjs](../../district-hub/store.cjs).

> [!IMPORTANT]
> **Honest Assurance Boundary:** This document is a verified architectural self-attestation mapped to the Higher Education / K–12 Community Vendor Assessment Toolkit (**HECVAT-Lite**) and **NIST CSF 2.0 / CISA K–12** security domains. It is **not** a SOC 2 Type II report or an independent penetration test. Open deployment prerequisites (including the optional USM Cybersecurity / Roux Institute or third-party Apps Script code review) are explicitly listed in **Section 4**.

---

## 1. Executive Architecture Summary (10-Minute IT Self-Verification)

Unlike commercial SaaS tools that require IT to trust vendor privacy promises, any district technician can **independently verify** AlloFlow's offline student packets in under 10 minutes without trusting AlloFlow's website:

1. **Generate or download** any student packet `.html` file (e.g., Reading Pathway, Math Pathway, Offline Quiz, Focus Tool).
2. **Inspect on `packets-verify.html` ("Look inside a file")** — runs 100% client-side with `connect-src 'none'`, displaying the exact Content-Security-Policy (CSP), SHA-256 script hashes, and every occurrence of `location`, `open(`, `<form`, or `http`.
3. **Verify the browser-enforced CSP header** near the top of the file:
   ```html
   <meta http-equiv="Content-Security-Policy"
     content="default-src 'none'; script-src 'sha256-...'; style-src 'unsafe-inline'; img-src data:; media-src data: blob:; font-src data:; connect-src 'none'; form-action 'none'; base-uri 'none'">
   ```
4. **Run offline in Chrome DevTools → Network tab** (or with Wi-Fi disabled): **0 outbound network requests** occur during the entire student activity.
5. **Inspect District Deployment Modes** on `packets-district-setup.html`:
   - **Mode A (`--offline-only`):** Completely air-gapped static build; strips Google Drive/external lookup routes and routes quizzes to `packets-quiz-export.html`.
   - **Mode B (Google Workspace `DOMAIN` Apps Script + Sheet Hub, \$0/yr):** Runs exclusively inside the district's Google Workspace tenant (`apps_script/packets_domain_portal/` or `apps_script/district_progress_hub/`).
   - **Mode C (Self-Hosted Docker Hub, `district-hub/`):** Runs on district hardware using Node 22+ built-in `node:sqlite` with zero third-party npm runtime dependencies.

---

## 2. K–12 HECVAT-Lite Security & Privacy Questionnaire

### A. Company / Project Overview & Open-Source Continuity

| ID | HECVAT-Lite Question | AlloFlow Response | Verification Source |
| :--- | :--- | :--- | :--- |
| **GEN-01** | Product name, license, and hosting model | **AlloFlow** (GNU AGPL-3.0 open-source). Local-first static web apps + optional district-hosted Google Apps Script (`apps_script/`) or Docker (`district-hub/`). No central vendor student database. | `LICENSE`, `DATA_PRIVACY_POSTURE.md` |
| **GEN-02** | Business continuity / vendor lock-in risk | **Zero vendor lock-in.** Full source code is publicly auditable and permanently self-hostable by the district; student/teacher outputs export in open CSV, JSON, HTML, and PDF/UA-2 formats. | Public repository + `dev-tools/build_district_release.cjs` |
| **GEN-03** | Do you maintain SOC 2 Type II or ISO 27001? | **No — not applicable to LEA-hosted/offline Modes A–C.** SOC 2 Type II audits a vendor's cloud data center operations. Because AlloFlow runs on district browsers or the district's own Google Workspace tenant (covered by Google's SOC 2 / ISO 27001), AlloFlow proposes a **focused external code security audit / penetration test** of `apps_script/` and `district-hub/` instead (Section 4). | `docs/audits/2026-10-24-school-district/report.md` |

### B. Data Privacy, Minimization & Ownership

| ID | HECVAT-Lite Question | AlloFlow Response | Verification Source |
| :--- | :--- | :--- | :--- |
| **DAT-01** | Does the vendor collect, sell, or share student PII or run ad trackers? | **No.** Zero advertising SDKs, zero cookies, zero cross-site analytics, zero student accounts in Modes A–C. | `packets-it.html`, `DATA_PRIVACY_POSTURE.md` |
| **DAT-02** | Can the system operate using pseudonymous student identifiers only? | **Yes (Default).** `PSEUDONYMOUS_ONLY=1` is enabled by default in `apps_script/district_progress_hub/Code.gs` and `district-hub/store.cjs`. OneRoster 1.1 CSV import derives deterministic nature codes from `sourcedId` + district salt and generates an offline `binderLookupCsv` kept solely by staff. | `Code.gs` (`parseOneRosterBundle_`), `district-hub/oneroster.cjs` |
| **DAT-03** | How are student records deleted upon district request (Maine 45-day rule)? | District Admin runs `POST route=delete_student` to hard-delete a learner across `Sessions`, `Backpacks`, `Overrides`, `SyncTokens`, and `Roster` with an `AuditLog` receipt. Teacher/student browser storage clears via standard managed Chrome ephemeral profiles or "Start over". Optional adult-only feedback inbox (`api.alloflow.dev`) auto-purges at **14 days**. | `Code.gs:2804` (`deleteStudent_`), `DATA_PRIVACY_POSTURE.md` |
| **DAT-04** | Where is student data physically stored? | **Mode A:** Student browser `localStorage` / downloaded file only. **Mode B:** District's own Google Drive / Google Sheets. **Mode C:** District's own Docker host SQLite database. **Shared-Device Station Mode:** Tab memory only (max 15 encrypted QR codes; cleared on tab close). | `packets-it.html` |

### C. Cryptography, Authentication & Access Control (RBAC)

| ID | HECVAT-Lite Question | AlloFlow Response | Verification Source |
| :--- | :--- | :--- | :--- |
| **AUTH-01** | How are users authenticated in District Hub & Domain Portal? | **Domain Portal (`packets_domain_portal`):** Google Workspace SSO (`"access": "DOMAIN"`) with fail-closed `Session.getActiveUser().getEmail()` suffix check against `ALLOWED_DOMAIN` + owner-only teacher RPCs. **Progress Hub (`Code.gs` / `store.cjs`):** Role-scoped RBAC tokens (`district_admin`, `principal`, `teacher`, `specialist`, `student`) validated via constant-time comparison (`constTimeEq_`), strict school/class scoping (`canAccessClass_`, `canAccessStudent_`), and `LockService` write serialization. | `apps_script/packets_domain_portal/README.md`, `Code.gs:416,617,1197` |
| **AUTH-02** | How do student QR sync tokens prevent privilege escalation? | Student QR sync tokens (`st_<hex>`) are stored **only as SHA-256 hashes** in `SyncTokens`, expire automatically (1–30 days, default 7), scrub immediately from browser URL history, are strictly `ingest_only` for that student's own `studentCode` (rejected on all dashboards, rosters, and other students), and are revocable instantly (`route: "revoke_sync_tokens"`). | `Code.gs:564,2726,2874,3013` |
| **AUTH-03** | What encryption protects sealed exports and clinical workspaces? | - **Sealed QR Results (`AFQR1:`):** On-device `X25519 + HKDF-SHA-256 + ChaCha20-Poly1305`; passphrase derived with `PBKDF2-HMAC-SHA-256` (600,000 rounds).<br>- **Encrypted Submissions:** RSA-OAEP + fresh AES-GCM keys (`submission_crypto_module.js`).<br>- **Protected Clinical Workspace** (`BehaviorLens`, `Dynamic Assessment`, `Report Writer`): Separate authenticated encrypted workspace with verified offline recovery key (`PBKDF2-SHA-256`, 600,000 iterations).<br>- **Mailbox Lite:** Zero-OAuth-scope (`"oauthScopes": []`) E2EE classroom relay. | `packets-it.html`, `allo_crypto_module.js`, `submission_crypto_module.js`, `packets-it.html:143` |
| **AUTH-04** | Are client-side teacher access codes treated as security authorization? | **No (Explicitly Disclosed).** Client-side educator access codes are documented strictly as shared-device friction, never server authorization. Shared staff services require district-managed Workspace auth or server-verified RBAC tokens. | `DATA_PRIVACY_POSTURE.md`, `device_access_code_module.js` |

### D. Application Security & Input Hardening

| ID | HECVAT-Lite Question | AlloFlow Response | Verification Source |
| :--- | :--- | :--- | :--- |
| **APP-01** | How are XSS, formula injection, and prototype pollution mitigated? | - Offline student packets enforce strict SHA-256 `script-src` + `connect-src 'none'` CSPs.<br>- Domain Portal runs student HTML packets inside `<iframe sandbox="allow-scripts">` (never `allow-same-origin`).<br>- All CSV and Google Sheets cell writers escape leading `=`, `+`, `-`, `@`, `|`, and control characters (`sheetCell_`, `csvCell_`, `downloadSessionsCSV`).<br>- JSON parsers strip `__proto__`, `constructor`, and `prototype` keys (`safeJsonParse_`, `safeParseJson`).<br>- Automated static security checks in CI: `verify:xss`, `verify:eval`, `verify:secrets`, `verify:cors`, `verify:audit`. | `Code.gs:378,388,395`, `packets_district_sync.js:65`, `package.json:140-144` |
| **APP-02** | How are Apps Script OAuth permissions minimized? | - **`packets_domain_portal`:** Only `userinfo.email` + `drive.file` (files created by the script only — zero broad Drive read or Classroom write scope).<br>- **`mailbox_lite`:** Zero OAuth scopes (`"oauthScopes": []`), AST-verified.<br>- **`district_progress_hub`:** Bound to a single district Shared Drive Sheet. | `apps_script/packets_domain_portal/appsscript.json`, `packets-it.html:143` |
| **APP-03** | How is supply-chain / remote code drift controlled for district builds? | **Important Distinction:** The public hosted/Canvas build historically supported remote module fallbacks (flagged as Finding R09 in the Oct 2026 audit). For school district production deployments, districts should use pinned, self-hosted release bundles built via `dev-tools/build_district_release.cjs` with `--district-config` / `--offline-only` and verify build hashes (`build_browser_delivery_manifest.cjs`). | `docs/audits/2026-10-24-school-district/report.md` (R09), `packets-it.html:142-143` |

### E. AI Governance (Aligned to PPS Data & Technology Goal 1, Jan–Jun 2027)

| ID | HECVAT-Lite Question | AlloFlow Response | Verification Source |
| :--- | :--- | :--- | :--- |
| **AI-01** | Does generative AI run during student use of Packets or Typing Practice? | **No (Default Off / Zero AI).** All offline Packets, Pathways, Quizzes, and District Console pages run 100% deterministically with zero AI calls. Optional TTS uses pre-recorded static audio shards or on-device voices (`localService === true`; optional teacher-side Kokoro/Piper models run locally in-browser). | `packets-it.html`, `packets-research.html` |
| **AI-02** | Can a district globally disable all student-facing AI features? | **Yes — Hard Multi-Layer Gate.** Setting `--offline-only` or managed flags (`__alloOfflineOnly`, `__alloStudentAiDisabled`, `hideStudentAiFeatures`, QR student mode `aiPolicy: 'off'`) blocks student AI paths across **489 verified modules** (continuously enforced by `dev-tools/check_student_ai_gating.cjs --strict-stale`). | `VPAT-2.5-WCAG-AlloFlow.md`, `view_socratic_chat_source.jsx:248` |
| **AI-03** | How are teacher AI prompts and clinical tools governed? | Teacher AI features (Mode D) target only the district-configured endpoint (`gemini_api_module.js` managed policy or local Ollama). Protected clinical tools (`BehaviorLens`, `Dynamic Assessment`, `Report Writer`) disable external AI by default and require explicit deployment approval + editable text preview before any outbound call. | `DATA_PRIVACY_POSTURE.md`, `docs/audits/2026-10-24-school-district/report.md` |
| **AI-04** | Are student inputs used to train AI models? | **Never by AlloFlow.** AlloFlow operates no AI model training pipeline. When a district enables Mode D teacher authoring with Google Workspace Gemini or another district-contracted API, model training/retention terms are governed strictly by the LEA's own contract with that provider (confirmed in the LEA AI Service Map prior to enabling). | `DATA_PRIVACY_POSTURE.md` |

---

## 3. District IT Pre-Deployment Acceptance Checklist (P0/P1 Gates Carried Forward)

Consistent with the [October 24, 2026 Cybersecurity Readiness Audit](../audits/2026-10-24-school-district/report.md), a district should check off only the items applicable to its chosen Deployment Mode:

### Required for Modes A–C (Offline Packets, Typing, Progress Hub — Recommended Pilot Scope)
- `[ ]` Confirm selected deployment mode (`--offline-only` Mode A, Google Workspace Apps Script Mode B, or Docker Mode C) and pin exact release archive hash.
- `[ ]` IT technician completes 10-minute verification of 1 sample student packet on `packets-verify.html` and DevTools Network tab (`0` outbound requests).
- `[ ]` Set `PSEUDONYMOUS_ONLY=1` and `ALLOWED_DOMAIN=<district domain>` in Apps Script **Project Settings → Script Properties** (Mode B) or Docker env (Mode C).
- `[ ]` Run synthetic-student end-to-end test of `POST route=delete_student` and confirm `AuditLog` deletion receipt (Maine 45-day deletion test).
- `[ ]` Confirm managed Chromebook ephemeral profile / site-data clear policy for shared student devices.
- `[ ]` Execute Maine SDPC / MSPA NDPA + [01_MAINE_SDPC_MSPA_ZERO_PII_ADDENDUM_DRAFT.md](01_MAINE_SDPC_MSPA_ZERO_PII_ADDENDUM_DRAFT.md).

### Additional Gates Required ONLY If Enabling Mode D (Cloud AI Authoring, Hosted Firebase, or Clinical Tools)
- `[ ]` Complete LEA-specific **AI & Cloud Service Map** (confirming exact Google Workspace Gemini / API contractual boundary — Audit R01).
- `[ ]` Keep clinical tools (`BehaviorLens`, `Dynamic Assessment`, `Report Writer`) restricted to synthetic data until LEA approves managed OS profiles, encrypted backup key custody, and clinical AI prohibition/redaction policy (Audit R02, R04).
- `[ ]` Deploy enforced HTTP CSP + `X-Frame-Options` headers on any LEA-hosted web origin (Audit R10) and disable unpinned remote GitHub `main` fallbacks (Audit R09).

---

## 4. Scoped Third-Party Security Review & Penetration Test Plan (Optional Low-Cost Assurance)

To provide external cybersecurity verification without a \$40K+ SaaS SOC 2 audit, commission a **2-to-4-week focused application security review** (eligible for a **USM Cyber Defense / Roux Institute** applied capstone/faculty review at \$0–\$5K, or a boutique K–12 security firm at \$5K–\$15K):

| In-Scope Component | Target Test Cases (OWASP ASVS 5.0 Level 2 Subset) |
| :--- | :--- |
| `apps_script/district_progress_hub/Code.gs` | RBAC bypass attempts across `teacher`/`principal`/`student` tokens; student QR `SyncTokens` privilege escalation (`ingest_only` boundary); formula injection into Google Sheets; `LockService` race conditions; hard-delete completeness. |
| `apps_script/packets_domain_portal/Code.gs` + `Index.html` | `ALLOWED_DOMAIN` spoofing/fail-closed checks; iframe sandbox escape attempts; owner-only RPC authorization; `postMessage` origin/payload validation. |
| `district-hub/server.cjs` + `store.cjs` + `oneroster.cjs` | SQL injection (parameterized `node:sqlite` checks), CORS origin enforcement, rate limiting, OneRoster CSV malformed-input fuzzing, `delete_student` cascade integrity. |
| `packets_district_sync.js` + `packets-verify.html` | Dormant zero-egress guarantee when unconfigured; URL validation (`http://` rejection outside localhost, `/dev` rejection); CSP bypass verification on generated student HTML files. |
