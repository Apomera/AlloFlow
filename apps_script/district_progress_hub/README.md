# AlloFlow District Progress Hub (Reading & Math) — Google Workspace Edition ($0/year)

Run consolidated **Guided Reading (Steps 1–16)** and **Guided Math (Steps 1–20)** progress monitoring completely inside your school or district's own Google Workspace domain using Google Apps Script and a district-owned Google Sheet — zero external servers, zero per-seat cost.

## Best fit
- Single schools or Google-first districts (~100 to 3,000 students).
- For larger district-wide deployments or higher write concurrency, deploy the self-hosted Docker server in `district-hub/` — both share the same client contract.

## Domain separation & payload safety guards
- **Domain-keyed `Backpacks` sheet:** Reading and Math learner backpacks are stored under separate composite keys (`student_code:reading` vs. `student_code:math`) so Guided Reading (Steps 1–16) and Guided Math (Steps 1–20) sync independently without overwriting each other.
- **Separated dashboard metrics:** Teacher and district dashboard responses expose domain-specific progress fields (`readingStep` / `mathStep` and `readingMinutes` / `mathMinutes`) alongside combined session history.
- **Request & cell-size caps:** `doPost` enforces a **`512 KB`** incoming payload cap and guards Google Sheets writes at **`49,000` characters per cell** (below the 50,000-character Sheets cell ceiling) to prevent oversized-payload failures or silent cell truncation.

## 5-minute setup
1. Create a new Google Sheet in a district-controlled Shared Drive (e.g., `AlloFlow Reading & Math Progress Hub`).
2. Open **Extensions → Apps Script**, paste `Code.gs`, and save.
3. Open **Project Settings → Script Properties** and add:
   - `DISTRICT_NAME`: your school or district name
   - `PSEUDONYMOUS_ONLY`: `1` (recommended so only student code names are stored)
   - `ADMIN_TOKEN`: a strong random secret for district admins
   - `TEACHER_TOKENS_JSON`: JSON map of teacher/class tokens
4. Click **Deploy → New deployment → Web app**:
   - **Execute as:** Me (district service/owner account)
   - **Who has access:** Anyone within your Google Workspace domain (or per IT policy)
5. Paste the Web App URL into **5-Minute District Setup (`packets-district-setup.html`)** or **District Progress Console (`packets-district-console.html`)**.
