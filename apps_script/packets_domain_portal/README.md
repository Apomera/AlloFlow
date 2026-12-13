# AlloFlow Packets — Domain-Locked Student Portal (`DOMAIN` Apps Script)

Use this optional Apps Script web app when your school district's Google Workspace policy blocks `Anyone` (`ANYONE_ANONYMOUS`) Apps Script deployments.

## Why a separate `DOMAIN`-locked portal?
Browser `fetch()` from a static site cannot send Google session cookies cross-origin to a `DOMAIN`-locked Apps Script web app. Hosting the thin student portal directly inside Apps Script (`HtmlService` + `google.script.run`) lets Google enforce Workspace sign-in first and keeps every read and submission strictly inside your school's Google Workspace domain.

## Security & privacy properties
- **Access:** `DOMAIN` only (`appsscript.json` sets `"access": "DOMAIN"`, `"executeAs": "USER_DEPLOYING"`).
- **Minimal scopes:** `userinfo.email` (domain verification only) and `drive.file` (files created/opened by the script only — no broad Drive or Classroom scope).
- **Fail-closed domain & owner checks:** `Code.gs` verifies `Session.getActiveUser().getEmail()` ends with `ALLOWED_DOMAIN` before serving any page, lesson, or submission, and gates all teacher console RPCs (`publishPortalHtmlPack`, `listPortalPacks`, `revokePortalPack`, `purgeClosedPortalPacks`, `listPortalSubmissions`, `getPortalSubmission`, `downloadPortalReturnsZip`) strictly to the deploying teacher (`isOwner`).
- **No student emails stored:** Student email addresses are checked in memory for domain membership and are never written into submission `.csv` or `.json` files.
- **Sandboxed playback & automatic turn-in:** Standalone offline Packets `.html` files run inside `<iframe sandbox="allow-scripts">` (never `allow-same-origin`). When a student presses **Save my work**, the portal automatically intercepts `alloflow-packet-save` and saves the `.csv` or `.json` result privately into the teacher's `"AlloFlow Class Mailbox"` Drive folder.
- **Batch class publishing, cut-apart access cards, returns ZIP & cleanup (v4):** Upload up to 40 personalized `.html` files from an unzipped Class folder in one click, export a formula-safe **Roster Links (.csv)** or zero-script **Print student access cards (.html)** for Chromebook stations, click **Download returns ZIP** to collect all student returns as a single `.zip` archive ready to drop onto **Add up results** or **Make for my class**, and click **Clean up closed links** (`purgeClosedPortalPacks`) to move revoked/expired link JSON files to Drive trash while preserving returned student submissions.

## 3-minute deployment (Google Workspace)
1. Open [script.google.com](https://script.google.com/) signed in with your school Workspace teacher account and create a **New project** (e.g., `AlloFlow Packets School Portal`).
2. Enable **Project Settings → Show "appsscript.json" manifest file in editor**.
3. Copy `appsscript.json`, `Code.gs`, and create an HTML file named `Index` (`Index.html`) with the contents from this folder (or copy them in one click from `packets-drive.html`).
4. *(Optional)* In **Project Settings → Script properties**, add `ALLOWED_DOMAIN` = `yourschool.edu` (defaults automatically to the deploying teacher's domain).
5. Click **Deploy → New deployment → Web app**:
   - **Execute as:** Me
   - **Who has access:** Anyone within `<your school domain>`
6. Open the `/a/macros/<your-domain>/s/.../exec` URL yourself: the built-in **Teacher Console** appears automatically for the deploying teacher. Upload one or up to 40 saved offline Packets `.html` files, copy the domain-locked link(s) or download the Roster Links CSV for Google Classroom, and click **Download returns ZIP** to open collected returns directly in **Add up results** or **Make for my class**.
