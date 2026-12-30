# AlloFlow District Progress Hub (Self-Hosted Edition)

A lightweight, self-hosted consolidated progress monitoring server that school districts deploy entirely inside their own infrastructure (on-prem VM, Docker host, Azure, AWS, or GCP).

No external AlloFlow server is involved. All student rosters, session records, Guided Reading Pathway backpacks, teacher overrides, and audit logs remain inside the district's own SQLite database under district IT control.

## Features

- **Zero npm runtime dependencies:** Uses Node.js >= 22.5 built-in `node:http` and `node:sqlite` (WAL mode).
- **Optional pseudonymous-only mode (`PSEUDONYMOUS_ONLY=1`):** Stores only student code names (e.g., `RiverFox4`) while real names stay inside your district SIS.
- **Role-Based Access Control (RBAC):** Scoped tokens for `student`, `teacher`, `specialist`, `principal`, and `district_admin`.
- **Idempotent offline-first sync (`POST /api/v1/sessions`):** Deduplicates retries by `sessionId` so Chromebooks that work offline sync cleanly on reconnect.
- **Skill-grouped 5-minute DI clusters:** Automatically groups students flagged by the Guided Reading Pathway anti-frustration rule (`needs_teacher` after 2 micro-lesson cycles) by shared phonics/morphology skill with direct links to live Direct Instruction studios, 1-page Skill Builders, and the Weekly Rotation Planner.
- **Consolidated Classroom, School, and District dashboards:** Tracks weekly active minutes vs target, milestone distribution (Steps 1-10 + Secondary Tracks), and active teacher check-in queues.
- **Audit log & retention compliance:** Immutable `audit_log` table plus `DELETE /api/v1/student/:code` for permanent student record removal.

## Quick start (60-second local demo)

```bash
node district-hub/seed_demo.cjs
```

Then open `packets-district-console.html`, enter `http://127.0.0.1:8787` and token `demo-admin` (or `demo-principal-east` / `demo-teacher-104`) to test live RBAC, skill-grouped 5-minute DI cards, L1 transfer notes, student deep-dives, teacher overrides, OneRoster CSV import, and RTI export.

## Quick start (Docker)

```bash
cd district-hub
# Edit docker-compose.yml with your DISTRICT_NAME, ALLOWED_ORIGINS, and RBAC tokens
docker compose up -d
```

Place the container behind your district's TLS reverse proxy (Nginx, Caddy, Cloudflare Tunnel, or Azure App Gateway) so all traffic uses HTTPS.

## Quick start (Node.js >= 22.5 directly)

```bash
DISTRICT_NAME="My School District" \
PSEUDONYMOUS_ONLY=1 \
ALLOWED_ORIGINS="https://reading.mydistrict.org" \
DISTRICT_TOKENS_JSON='{"admin-secret":{"id":"it-admin","role":"district_admin"}}' \
node district-hub/server.cjs
```

## API overview

| Method & Route | Allowed Roles | Purpose |
|---|---|---|
| `GET /api/v1/health` | Network-local | Health & district config summary (no student data) |
| `POST /api/v1/roster/import` | `district_admin`, `principal` | Import schools, classes, and student codes |
| `POST /api/v1/roster/oneroster-csv` | `district_admin`, `principal` | Import OneRoster 1.1 CSVs (`orgs`, `classes`, `users`, `enrollments`) with pseudonymous code derivation + offline binder lookup CSV |
| `GET /api/v1/classes` | `teacher`, `specialist`, `principal`, `district_admin` | List classes visible to caller's role |
| `POST /api/v1/sessions` | `student` (own code), educators | Ingest signed `alloflow-take-home-result` JSON (idempotent by `sessionId`) |
| `GET / POST /api/v1/student/:code/backpack` | `student` (own code), scoped educators | Cross-device Guided Reading Pathway backpack + pending overrides |
| `GET /api/v1/student/:code/detail` | Scoped educators | Student deep-dive with 4-week rolling active minutes & recent sessions |
| `POST /api/v1/student/:code/override` | Scoped educators | Apply `set_step`, `set_weekly_goal`, or `mark_retaught` |
| `GET /api/v1/dashboard/class/:classId` | Scoped educators | Live classroom usage meters + skill-grouped 5-min DI clusters + L1 transfer notes |
| `GET /api/v1/dashboard/school/:schoolId` | `principal` (own school), `district_admin` | Building-wide usage, milestone distribution, top DI clusters |
| `GET /api/v1/dashboard/district` | `district_admin` | District-wide school rollups and milestone distribution |
| `GET /api/v1/dashboard/growth` | Scoped educators | Fall/Winter/Spring benchmark window growth & instructional support grouping |
| `GET /api/v1/export/rti` | Scoped educators | RTI-ready CSV export for `packets-rti.html` |
| `GET /api/v1/audit` | `district_admin` | Recent audit log entries |
| `DELETE /api/v1/student/:code` | `district_admin` | Permanent student record deletion for retention compliance |

## Privacy & scope notes

- Public AlloFlow pages never connect to this server. District sync activates only when your IT team points `packets-district-console.html` or your district-hosted copy of Packets at your own hub origin.
- Progress metrics are criterion-referenced practice guides, not standardized tests or formal diagnoses.
