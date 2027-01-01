# AlloFlow District Progress Hub (Reading, Math & Typing) — Google Workspace Edition ($0/year)

Run consolidated **Guided Reading (Steps 1–16)** and **Guided Math (Steps 1–20)** progress monitoring completely inside your school or district's own Google Workspace domain using Google Apps Script and a district-owned Google Sheet — zero external servers, zero per-seat cost, with full contract parity to the self-hosted `district-hub/server.cjs` edition.

## Best fit
- Single schools or Google-first districts (~100 to 3,000 students).
- Supports **Core Steps 1–10** and **PowerUp Steps 11–16** (morphology, academic syntax, comprehension craft, cross-text synthesis), embedded Oral Reading WCPM checks, L1 phonological transfer alerts, and 5-minute Direct Instruction skill grouping.
- For larger district-wide deployments or higher write concurrency, deploy the self-hosted Docker server in `district-hub/` — both share the same client contract.

## Domain separation & payload safety guards
- **Domain-keyed `Backpacks` sheet:** Reading and Math learner backpacks are stored under separate composite keys (`student_code:reading` vs. `student_code:math`) so Guided Reading (Steps 1–16) and Guided Math (Steps 1–20) sync independently without overwriting each other.
- **Separated dashboard metrics:** Teacher and district dashboard responses expose domain-specific progress fields (`readingStep` / `mathStep` and `readingMinutes` / `mathMinutes`) alongside combined session history.
- **Typing practice** uses `student_code:typing` for its Backpack. Each student's `typingSummary` keeps the latest drill separate from the comparable drills used to calculate best speed and average accuracy. Practice-only drills count toward the number of drills. Typing time and scores stay out of reading and math progress.
- This Apps Script endpoint does not support `delete_student`. An unsupported request leaves the student's saved records intact.
- **Request & cell-size caps:** `doPost` enforces a **`512 KB`** incoming payload cap and guards Google Sheets writes at **`49,000` characters per cell** (below the 50,000-character Sheets cell ceiling) to prevent oversized-payload failures or silent cell truncation.

## 5-minute setup
1. Create a new Google Sheet in a district-controlled Shared Drive (e.g., `AlloFlow Reading & Math Progress Hub`). Tabs (`Schools`, `Classes`, `Roster`, `Sessions`, `Backpacks`, `Overrides`, `SyncTokens`, `AuditLog`) are created automatically on first use.
2. Open **Extensions → Apps Script**, paste `Code.gs`, and save.
3. Open **Project Settings → Script Properties** and add:
   - `DISTRICT_NAME`: your school or district name
   - `PSEUDONYMOUS_ONLY`: `1` (recommended so only pseudonymous learner codes are stored in Sheets)
   - `ADMIN_TOKEN`: a strong random secret for district admins
   - `TEACHER_TOKENS_JSON`: JSON map of role-scoped tokens, e.g.:
     ```json
     {
       "tok-prin-east": { "id": "prin_east", "role": "principal", "schoolId": "sch_east" },
       "tok-teach-104": { "id": "t_morales", "role": "teacher", "schoolId": "sch_east", "classIds": ["cls_rm104"] }
     }
     ```
4. Click **Deploy → New deployment → Web app**:
   - **Execute as:** Me (district service/owner account)
   - **Who has access:** Anyone within your Google Workspace domain (or per IT policy)
5. Paste the Web App URL into **5-Minute District Setup (`packets-district-setup.html`)** or **District Progress Console (`packets-district-console.html`)** with mode set to **Google Workspace Apps Script (`apps_script`)**.

## CORS & Wire Protocol (`text/plain` POST)
Google Apps Script Web Apps do not answer browser CORS `OPTIONS` preflight requests. To work reliably in every browser:
- All **POST** requests from `packets_district_sync.js` in `apps_script` mode use `Content-Type: text/plain;charset=utf-8` (CORS simple request — no preflight), never `application/json`, and never send an `Authorization` header.
- Authentication tokens and route names travel in the query string (`?route=...&token=...`) on `GET` requests and inside the JSON body (`{ "route": "...", "token": "...", ... }`) on `POST` requests.

## Supported Endpoints
`Code.gs` accepts both clean route names and `/api/v1/...` paths with strict RBAC (`district_admin`, `principal`, `teacher`, `specialist`, `student`), constant-time token comparison, formula-injection escaping, prototype-pollution-safe JSON parsing, `LockService` write serialization, and `AuditLog` entries.

| Method | Route (`?route=` or JSON `route`) | Role | Description |
| --- | --- | --- | --- |
| `GET` | `health` | Public | Service status, `districtName`, `pseudonymousOnly` (zero student data) |
| `GET` | `classes` | Educator | RBAC-scoped class list synthesized from `Classes`, `Roster`, and `Sessions` |
| `GET` | `dashboard_class` (`&classId=`) | Educator | Class dashboard: `classInfo`, `usageSummary`, `skillGroups` (with DI Studio / Skill Builder / Week Planner / Oral Check links & `l1Notes`), `students` (Steps 1–16, `stepsGained`, `latestWcpm`, `latestOralAccuracy`) |
| `GET` | `dashboard_pulse` (`&classId=`) | Educator | Live classroom pulse: active now, alerts waiting, certificates ready, oral WCPM checks |
| `GET` | `dashboard_school` (`&schoolId=`) | Principal / Admin | School rollup with Steps 1–16 `stepDistribution`, `topSkillGroups`, and per-class metrics |
| `GET` | `dashboard_district` | Admin | Multi-school district rollup with Steps 1–16 `stepDistribution` |
| `GET` | `dashboard_growth` (`&schoolId=`, `&classId=`) | Educator | Benchmark window, step velocity, and instructional support grouping |
| `GET` | `student_detail` (`&code=`) | Educator | 6-week rolling minutes, Steps 1–16 velocity, WCPM trend, recent sessions, and `pendingOverrides` |
| `GET` | `mtss_packet` (`&schoolId=`) | Educator | 1-page MTSS Data-Team brief (Core vs. PowerUp counts, oral fluency avg, L1 equity note) |
| `GET` | `export_rti` (`&schoolId=`, `&classId=`) | Educator | Formula-safe RTI CSV export |
| `GET` | `backpack` (`&code=`) | Student (self) / Educator | Saved Guided Reading Pathway backpack + `pendingOverrides` from `Overrides` tab |
| `GET` | `audit` (`&limit=`) | Admin | Recent `AuditLog` entries |
| `POST` | `sessions` | Student (self) / Educator | Idempotent ingestion of `alloflow-take-home-result` sessions + optional backpack sync |
| `POST` | `backpack` | Student (self) / Educator | Save a reading, math or typing Backpack |
| `POST` | `override` | Educator | Apply `set_step` (1–16), `set_weekly_goal`, `mark_retaught`, or `set_accommodations` (`untimedMode` / `homeLanguage`) |
| `POST` | `sync_token` | Educator | Issue a time-limited (`1–30` days, default `7`) student QR sync token (`st_<hex>`) stored only as a SHA-256 hash in `SyncTokens` |
| `POST` | `revoke_sync_tokens` | Educator | Immediately mark all active QR sync tokens for a student as revoked in `SyncTokens` |
| `POST` | `oneroster_csv` | Principal / Admin | Import OneRoster 1.1 CSV bundle with pseudonymous nature-code derivation + offline `binderLookupCsv` |
| `POST` | `roster_import` | Principal / Admin | JSON roster import for `schools`, `classes`, and `students` |

## 1-Scan Student QR Sync (`SyncTokens`)
- When connected to a live Google Workspace District Hub in `packets-district-console.html`, educators can check **Include one-scan Hub sync** before clicking **Print QR Student Cards**.
- Each card requests a learner-scoped token (`st_<hex>`, default 7-day expiry) via CORS-safe `text/plain` POST (`route: "sync_token"`). Only the SHA-256 hex hash (`token_hash`) is stored in the `SyncTokens` tab — raw tokens are never written to the Sheet or `AuditLog`.
- Scanning a card launches `packets-pathway.html` with `#hub=...&syncToken=...` in the URL fragment; `packets-pathway.js` auto-detects `script.google.com` / `script.googleusercontent.com` as `apps_script` mode and immediately scrubs the token from browser history.
- Student QR tokens can only submit `sessions` / `backpack` updates and read pending teacher overrides for their own `studentCode` — never dashboards, class lists, other learners, or token management — and can be revoked anytime from Learner Deep-Dive (`route: "revoke_sync_tokens"`).
