# AlloFlow District Progress Hub — Google Workspace Edition ($0/year)

Run consolidated reading progress monitoring completely inside your school or district's own Google Workspace domain using Google Apps Script and a district-owned Google Sheet — zero external servers, zero per-seat cost.

## Best fit
- Single schools or Google-first districts (~100 to 3,000 students).
- For larger district-wide deployments or higher write concurrency, deploy the self-hosted Docker server in `district-hub/` — both share the same client contract.

## 5-minute setup
1. Create a new Google Sheet in a district-controlled Shared Drive (e.g., `AlloFlow Reading Progress Hub`).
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
