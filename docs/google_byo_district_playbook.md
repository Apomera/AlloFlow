# Bring-Your-Own Google Workspace Playbook for Schools & Districts

AlloFlow and AlloFlow Packets never require a vendor backend, student logins, or third-party cloud storage. Schools and districts that use **Google Workspace for Education** can choose from three progressively connected deployment paths — from zero-Google offline files to a district-hosted Packets site pinned to their own Workspace domain and Internal Google Cloud OAuth app.

---

## Decision Matrix: Choose Your School's Google Mode

| Mode | What IT configures | Student Google sign-in? | External domains needed | Best fit |
| :--- | :--- | :--- | :--- | :--- |
| **Mode A: Zero-Google Offline** | Nothing (or host static files internally with `--offline-only`; optional `--slim-voices` ~837 MiB Slim site plan / ~877 MiB Slim full release with Math Studio + reading kit / ~945 MiB Standard site plan and opt-in `--allow-loopback-hub`) | **None** | None (`connect-src 'none'`; zero-external-host `connect-src 'self' blob:` on `packets-aac.html` & `packets-vocab.html` for local Heart Fast ONNX) | Maximum privacy, Chromebook offline rooms, sealed QR collection, or Class Folder workflows |
| **Mode B0: Mailbox Lite (Zero-Scope E2EE)** | Teacher/IT deploys `apps-script/mailbox_lite/` (`"oauthScopes": []`) | **None** | `script.google.com`, `script.googleusercontent.com` | Encrypted live classroom sessions in AlloFlow with **zero** Drive, email, or external request scopes |
| **Mode B1 / B2: Full Class Mailbox or `DOMAIN` Portal** | Teacher/IT deploys `session_mailbox` or `packets_domain_portal` | None for `session_mailbox`; school Workspace sign-in for `packets_domain_portal` | `script.google.com`, `script.googleusercontent.com` | Automated homework links & returns in Google Drive, plus optional Drive/Docs/Slides/Sheets/Forms delivery via `packets-drive.html` |
| **Mode C: District-Hosted Packets + Internal OAuth** | IT creates an **Internal** Google Cloud OAuth Client ID + builds a branded static site with `--district-config=<file.json>` | **Teachers only** (read-only Classroom roster import; no student sign-in) | Add `accounts.google.com`, `classroom.googleapis.com`, `oauth2.googleapis.com` | Districts wanting 1-click Google Classroom codename roster import + strict school-domain mailbox locking |

---

## Mode B0: Mailbox Lite — Zero-Scope E2EE Live Sessions (`apps-script/mailbox_lite/`)

For schools that want live teacher-led AlloFlow sessions without granting **any** Google Drive, Gmail, Forms, identity, or external-fetch OAuth permissions:

1. **Zero OAuth scopes:** Generated and AST-verified by `dev-tools/build_mailbox_lite.cjs` (and auto-bundled outside `site/` in every non-offline release by `dev-tools/build_district_release.cjs`). Its `appsscript.json` declares `"oauthScopes": []` and uses only `CacheService`, `ContentService`, `LockService`, `PropertiesService`, and `Utilities`.
2. **End-to-end encrypted payloads:** Each live session mints a fresh 256-bit `AES-GCM` room key (`L1.<64 hex>`) placed strictly in the student URL `#fragment` (`#allo_mb=L1...`). Google Apps Script receives only a domain-separated SHA-256 join proof (`lh1_...`) and encrypted `E1.` boxes, never plaintext lesson text, student codenames, poll options, or quiz receipts.
3. **Temporary Packets links and live returns** use encrypted messages. The teacher keeps the original tab open, checks for missing submissions and saves the results locally. Cache can clear early. Version 36 requests the selected window up to six hours for all lesson pieces and returns. Older encrypted scripts are limited to 30-minute private links. Choose Full for recordings or work that must be available later.
4. **Workspace URL support:** Both `/macros/s/.../exec` and Workspace `/a/macros/<domain>/s/.../exec` URLs are supported, and `doGet()` reports `{ lite: true, liteCrypto: 1 }` for unambiguous IT health checks.

---

## Mode B1: Standard Teacher-Owned Class Mailbox (`apps_script/session_mailbox`)

1. Open **Make for my class** (`packets-class.html`) → **Share** → **Make private links** → **Need a school Class Mailbox? 2-minute setup**.
2. Click **Generate private mailbox script**, copy `Code.gs` and `appsscript.json`, and paste into a new project at `script.google.com`.
3. Click **Deploy → New deployment → Web app**:
   - **Execute as:** Me (`USER_DEPLOYING`)
   - **Who has access:** Anyone (`ANYONE_ANONYMOUS`)
4. Paste the `/exec` URL back into Packets. Both consumer (`/macros/s/.../exec`) and Workspace (`/a/macros/<domain>/s/.../exec`) URLs work. Verify the teacher token and the disposable Drive write, read, lookup and removal test. The Full manifest includes Drive v3 with `drive.file`. If your district uses a standard Cloud project, have IT verify that the Drive API is enabled.
5. Save a private `alloflow-mailbox-connection/1` file to reconnect in the app or Packets. Keep it like a password. Enable device storage only on private computers. Replace backups after rotation. The current `admin` in Script properties takes priority over the original code.

**Updating Full to version 36.** Keep the same private project, deployment and teacher account. Replace the code and required manifest. Keep any approved Forms scope. Set the Script property `mailbox_folder_id` to the ID of the existing private app folder. Run `testMailboxDrive` and verify that the teacher can still open older files. Stop if access fails. `startNewMailboxFolder` starts empty and does not migrate existing files.

**Student sign-in.** Only use standard Full or Lite pages where school policy permits no-sign-in links. The domain lock checks the address. Packets omits Google credentials when contacting the script. A Lite `DOMAIN` manifest needs a separately tested signed-in client. Use the School Portal below or offline files when required.

### Optional Google Forms delivery
By default, `appsscript.json` requests only `userinfo.email`, `drive.file`, and `script.external_request`. To enable Google Form quiz creation from `packets-drive.html`, add `"https://www.googleapis.com/auth/forms"` to `oauthScopes` in `appsscript.json` and redeploy.

---

## Mode B2: `DOMAIN`-Locked Student Portal (`apps_script/packets_domain_portal`)

If your district Workspace policy disables `Anyone` (`ANYONE_ANONYMOUS`) Apps Script deployments:

1. Deploy `apps_script/packets_domain_portal/` (`Code.gs`, `Index.html`, `appsscript.json`) as a Web App with:
   - **Execute as:** Me (`USER_DEPLOYING`)
   - **Who has access:** Anyone within `<your school domain>` (`DOMAIN`)
2. Set `ALLOWED_DOMAIN` in Script Properties (optional; defaults to the deploying teacher's domain).
3. Google enforces school sign-in before the portal opens, `Code.gs` fails closed if the active user's email domain does not match, student HTML executes inside `<iframe sandbox="allow-scripts">` (never `allow-same-origin`), and submissions are written privately to the teacher's `"AlloFlow Class Mailbox"` Drive folder with code names only (never student email addresses).

---

## Mode C: District-Hosted Packets + Internal Google Cloud OAuth (`--district-config`)

A district can deploy its own Internal Google Cloud OAuth app for read-only Google Classroom roster import — **without submitting to Google's public OAuth app verification** — because Google treats `User Type: Internal` apps as organization-private.

### Step 1: Create the Internal OAuth Client in Google Cloud Console
1. Sign in to Google Cloud Console under your school Google Workspace organization and create a project (e.g., `alloflow-classroom-import`).
2. Enable **Google Classroom API**.
3. Configure **Google Auth Platform → Branding / Audience → User Type: Internal**.
4. Add only the two read-only scopes:
   - `https://www.googleapis.com/auth/classroom.courses.readonly`
   - `https://www.googleapis.com/auth/classroom.rosters.readonly`
5. Create an **OAuth Client ID → Web application** and add your district's hosted Packets origin (e.g., `https://packets.springfield.k12.us`) under **Authorized JavaScript origins**. (No client secret is used or stored.)
6. In **Google Admin Console → Security → API controls → App access control**, mark the Client ID as **Trusted** for teachers' organizational unit.

### Step 2: Generate & verify `district-config.json` (kept private outside git)

Run the turnkey offline CLI to generate a schema-checked config (and optionally a fresh `AFPK1` district RTI keypair, saving the private recovery key into a separate `*.PRIVATE-RECOVERY-KEY.txt` file that stays out of the config JSON):

```bash
node dev-tools/init_district_config.cjs \
  --out=../springfield-district-config.json \
  --name="Springfield USD" \
  --domain=springfield.k12.us \
  --client-id=1234567890-abcdef.apps.googleusercontent.com \
  --origin=https://packets.springfield.k12.us \
  --generate-rti-key \
  --emit-oauth-loader
```

To preflight-check an existing config file (including verifying zero secret keys or tokens leaked into the JSON):

```bash
node dev-tools/init_district_config.cjs --verify=../springfield-district-config.json
```

Example generated `district-config.json`:

```json
{
  "kind": "alloflow-district-config/1",
  "version": 1,
  "districtName": "Springfield USD",
  "allowedMailboxDomain": "springfield.k12.us",
  "rtiDistrictPublicKey": "AFPK1...",
  "classroomOAuth": {
    "enabled": true,
    "reviewedDeployment": true,
    "clientId": "1234567890-abcdef.apps.googleusercontent.com",
    "allowedOrigins": ["https://packets.springfield.k12.us"],
    "allowedAccountIds": []
  }
}
```

### Step 3: Build your static district site

```bash
node dev-tools/build_packets_site.cjs \
  --out=../springfield-packets-site \
  --district-config=../springfield-district-config.json
```

What this automatically enforces in the built output (without touching the source repository):
- Locks `packets-class.html`, `packets-lesson.html`, `packets-drive.html`, `packets-pathway.html`, `packets-math-pathway.html`, `packets-story-trail.html`, and `packets-district-console.html` to accept **only** `/a/macros/springfield.k12.us/s/.../exec` mailbox URLs via `<meta name="alloflow-mailbox-domain">`.
- Injects your district's RTI recovery public key (`AFPK1...`) into `packets-rti.html`.
- Bundles `classroom-import.html` + `classroom_import_service.js` + `classroom_import_app.js` with a frozen `classroom_import_config.js` and matching `_headers` rules.
- Updates every SHA-256 hash in `packets-site-manifest.json`.
- For air-gapped hosting, add `--offline-only` (omits `packets-drive.html`, `classroom-import.html`, and all outbound helper pages, stamps `<meta name="alloflow-offline-only" content="1">`, strips every external `https://` origin from every built HTML page's `Content-Security-Policy` so the browser itself blocks external egress, and hides Drive/Mailbox/Hugging Face AI-voice download buttons at runtime; local bundled Heart Fast ONNX synthesis on `packets-read-along.html`, `packets-aac.html`, and `packets-vocab.html` continues to work 100% offline under strict zero-external-host `connect-src 'self' blob:` / `'wasm-unsafe-eval'`).
- For smaller static bundles, add `--slim-voices` (`~837 MiB` for the Mode A Slim site plan, `~877 MiB` for the Mode A Slim full release including Math Studio and the reading kit, vs. `~945 MiB` for the Standard site plan — ships the default 2.19 MiB Heart Fast ONNX voice and omits 9 optional voice weights).
- If an air-gapped `--offline-only` deployment connects to a local District Hub on loopback (`localhost` / `127.0.0.1`), pass opt-in `--allow-loopback-hub` to retain loopback `connect-src` on `packets-district-console.html`.
- Optional Google Workspace **District Progress Hub** (`apps_script/district_progress_hub/`) supports both **Guided Reading (Steps 1–16)** and **Guided Math (Steps 1–20)** with composite domain-keyed `Backpacks` (`student_code:reading` vs. `student_code:math`), separated `readingStep`/`mathStep` and `readingMinutes`/`mathMinutes` dashboard metrics, and `512 KB` `doPost` / `49,000`-character Sheets cell guards.
- Unified **22-language + 4-RTL (`ar, fa, ps, ur`)** parity is bundled offline across Reading and Math pathways, L1 Contrastive Phonology Lens, IEP Family Prep sheets, District Console caregiver notes, Secondary Literacy Profiles, and Reading Comfort (`Slower voice 0.85x`), verified at **WCAG 2.2 AA** across `77/77` Packets + root pages and `25/25` embedded `math-studio/` runs (`0` live `.innerHTML` sinks, `0` strict-CSP inline styles).

### Step 4: Verify the built folder before uploading

Run the zero-network post-build verifier before publishing to Cloudflare Pages, Netlify, or your district web server:

```bash
node dev-tools/verify_district_build.cjs \
  --site=../springfield-packets-site \
  --district-config=../springfield-district-config.json
```

This checks every file's SHA-256 hash against `packets-site-manifest.json`, confirms `_headers` framing/referrer locks, verifies zero secret keys (`AFSK1.`, `GOCSPX-`, `.pem`, `.key`) appear anywhere in the build, and confirms your school domain lock, RTI public key, and Classroom OAuth origins are active in the built pages (add `--offline-only` to also assert zero outbound helper pages and **zero external `http(s)://` origins in any built HTML page's `Content-Security-Policy`**).

### One-Command Turnkey Release (Steps 3 + 4 + Portal Bundle Combined)

District IT can run a single command to validate `district-config.json`, build the static site into `<out>/site/`, run the full post-build SHA-256 & secret-leak audit, and package `SHA256SUMS.txt`, the tailored `docs/IT-Security-Review-Brief.html` & `.docx`, `docs/IT-Go-Live-Runbook.html`, `docs/TEACHER-DAY-1-QUICK-CARD.html` & `.docx`, `docs/IT-Allowlist-Checklist.txt`, `docs/IT-Approval-Email.txt`, `docs/GOOGLE-WORKSPACE-ADMIN-GUIDE.txt`, `docs/server-headers/`, Apps Script `DOMAIN` portal v6 (`apps-script/packets_domain_portal/`), AST-verified zero-scope Mailbox Lite (`apps-script/mailbox_lite/`), and `IT-RELEASE-SUMMARY.txt` (with `Manifest SHA256`) alongside (outside) the web root:

```bash
node dev-tools/build_district_release.cjs \
  --out=../springfield-release \
  --district-config=../springfield-district-config.json
```

Upload **only** `<out>/site/` to Cloudflare Pages, Netlify, or your district web server. (Pass `--offline-only` for an air-gapped build with zero Google/Apps Script helpers, `--slim-voices` for the ~837 MiB Mode A Slim site plan / ~877 MiB Mode A Slim full release vs. ~945 MiB Standard site plan keeping the default 2.19 MiB Heart Fast ONNX voice and omitting 9 optional voice weights, and opt-in `--allow-loopback-hub` when pairing Mode A with a local District Hub.)

---

## Turnkey Browser IT Setup Wizard (`packets-district-setup.html`)

District admins who prefer a visual offline checklist over editing JSON by hand can open `packets-district-setup.html` (strict `connect-src 'none'`, zero network calls, zero browser storage):

1. **5-Minute Mode A / B / C Wizard & Pre-Flight Scorecard:** Validates school Workspace domain, Internal OAuth Client ID, HTTPS Authorized JavaScript origins, and optional `AFPK1` RTI public key (while refusing private `AFSK1.` keys or `GOCSPX-` secrets).
2. **Live Config Change Diff Preview:** Load an existing `district-config.json` to see a field-by-field diff before re-exporting an updated config.
3. **Offline Built-Site Manifest & `SHA256SUMS.txt` Auditor:** Drop any built `packets-site-manifest.json`, `SHA256SUMS.txt`, or `DISTRICT-SHA256SUMS.txt` to audit file counts, 64-hex SHA-256 formatting, zero secret/traversal paths, and active Mode A / B / C policies offline before upload.
4. **Self-Hosting Security Header Templates:** Copy ready-to-paste `Content-Security-Policy` / framing / referrer configs for **Cloudflare Pages (`_headers`)**, **Nginx**, **Apache (`.htaccess`)**, and **IIS (`web.config`)**.
5. **Printable IT Go-Live & Cutover Runbook:** Download a 1-page zero-script `IT-Go-Live-Runbook.html` (also auto-bundled under `docs/` by `build_district_release.cjs`) covering pre-flight checks, DNS/hosting upload, Admin Console OAuth trust, smoke tests, and rollback.
6. **Multi-School District Roster Builder:** Build a single `alloflow-multi-school-roster/1` JSON listing up to 50 schools (sharing district defaults or overriding subdomain/origin per school) ready for batch packaging below.

---

## Multi-School District Batch Packaging (`build_multi_school_release.cjs`)

Districts hosting isolated subdomains or per-school bundles (up to 50 schools) can generate all releases in one reproducible command from the roster JSON exported by `packets-district-setup.html`:

```bash
node dev-tools/build_multi_school_release.cjs \
  --roster=../springfield-multi-school-roster.json \
  --out=../springfield-district-rollout
```

What this enforces automatically:
- Validates the roster schema (`alloflow-multi-school-roster/1`) and fails closed if any secret key (`AFSK1.`, `GOCSPX-`, `.pem`, `.key`) or duplicate slug appears.
- Builds and SHA-256-verifies each school into `<out>/<school-slug>/` (`site/` + outside-web-root `docs/` and `apps_script/`).
- Writes `<out>/DISTRICT-ROLLOUT-SUMMARY.txt`, `<out>/DISTRICT-SHA256SUMS.txt` (verify cross-platform with `node dev-tools/verify_district_build.cjs --checksums=<out>/DISTRICT-SHA256SUMS.txt` or `sha256sum -c DISTRICT-SHA256SUMS.txt`), and a formula-injection-safe `<out>/DISTRICT-ROLLOUT-INDEX.csv` listing each school's mode, domain lock, egress posture, manifest SHA-256, checksum path, and verified file count.

---

### Alternative: Using hosted `alloflow-packets.pages.dev` with a district OAuth config file
If a school uses the hosted site rather than building its own static host, IT can still add `https://alloflow-packets.pages.dev` to their Internal OAuth Client ID's Authorized JavaScript origins and distribute a reviewed `district-oauth-config.json` file that teachers load locally on `classroom-import.html` (held in tab memory only, never persisted or read from URL parameters).

---

## IT Allowlist Summary

- **Core static site (optional if self-hosted):** `apomera.github.io`, `alloflow.dev`, `alloflow-cdn.pages.dev`
- **Optional Class Mailbox / School Rewards / Drive Delivery:** `script.google.com`, `script.googleusercontent.com`
- **Optional Teacher Google Classroom Roster Import (Mode C):** `accounts.google.com`, `classroom.googleapis.com`, `oauth2.googleapis.com`

---

## Post-Deploy Live Host Smoke Test

After uploading the verified static folder to Cloudflare Pages, Netlify, Nginx, Apache, or IIS, run the zero-dependency live host smoke test from any workstation with Node 18+:

```bash
# Mode A (air-gapped offline-only host)
node dev-tools/smoke_test_district_host.cjs --url=https://packets.school.edu --offline-only

# Mode B (district-locked host with Google Workspace domain lock)
node dev-tools/smoke_test_district_host.cjs --url=https://packets.school.edu --domain=school.edu

# Multi-school batch rollout (smoke-tests every school listed in DISTRICT-ROLLOUT-INDEX.csv with its exact posture)
node dev-tools/smoke_test_district_host.cjs --rollout-index=./district-rollout/DISTRICT-ROLLOUT-INDEX.csv
```

What it verifies live over HTTPS (pass `--json` for CI/CD logs):
- `packets-site-manifest.json` returns HTTP 200 and served HTML pages match their exact manifest SHA-256 digests (catches proxy HTML injection, CDN Rocket Loader/email obfuscation, or stale caches).
- Required security headers are active (`X-Frame-Options: DENY`, `Content-Security-Policy: frame-ancestors 'none'`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: no-referrer`, and per-page `Permissions-Policy` denying `camera` everywhere except `packets-qr.html` and denying `microphone` everywhere except the 6 audio-recording pages with `microphone=(self)`: `pae-study.html`, `packets-make.html`, `packets-read-along.html`, `packets-pathway.html`, `packets-literacy-cbm.html`, and `packets-story-trail.html`).
- Under `--offline-only`: verifies `<meta name="alloflow-offline-only" content="1">`, zero external origins in HTML CSP meta tags, and HTTP non-200 (404) on all omitted outbound helper pages (`packets-drive.html`, `classroom-import.html`, `packets-feedback.html`, `packets-voice.html`, `packets-vocab-lookup.html`, `packets-pictures.html`).
- Under `--domain=<school.edu>`: verifies the Mode B **7-page Domain Lock** (`packets-class.html`, `packets-lesson.html`, `packets-drive.html`, `packets-pathway.html`, `packets-math-pathway.html`, `packets-story-trail.html`, `packets-district-console.html`) carries `<meta name="alloflow-mailbox-domain" content="<school.edu>">`.
