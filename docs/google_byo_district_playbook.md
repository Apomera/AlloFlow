# Bring-Your-Own Google Workspace Playbook for Schools & Districts

AlloFlow and AlloFlow Packets never require a vendor backend, student logins, or third-party cloud storage. Schools and districts that use **Google Workspace for Education** can choose from three progressively connected deployment paths — from zero-Google offline files to a district-hosted Packets site pinned to their own Workspace domain and Internal Google Cloud OAuth app.

---

## Decision Matrix: Choose Your School's Google Mode

| Mode | What IT configures | Student Google sign-in? | External domains needed | Best fit |
| :--- | :--- | :--- | :--- | :--- |
| **Mode A: Zero-Google Offline** | Nothing (or host static files internally with `--offline-only`) | **None** | None (`connect-src 'none'`) | Maximum privacy, Chromebook offline rooms, sealed QR collection, or Class Folder workflows |
| **Mode B: School Apps Script Relay** | Teacher or IT deploys their own Google Apps Script Web App (`session_mailbox` or `packets_domain_portal`) | None for `session_mailbox`; school Workspace domain sign-in for `packets_domain_portal` | `script.google.com`, `script.googleusercontent.com` | Automated homework links & returns in Google Drive, plus optional Drive/Docs/Slides/Sheets/Forms delivery via `packets-drive.html` |
| **Mode C: District-Hosted Packets + Internal OAuth** | IT creates an **Internal** Google Cloud OAuth Client ID + builds a branded static site with `--district-config=<file.json>` | **Teachers only** (read-only Classroom roster import; no student sign-in) | Add `accounts.google.com`, `classroom.googleapis.com`, `oauth2.googleapis.com` | Districts wanting 1-click Google Classroom codename roster import + strict school-domain mailbox locking |

---

## Mode B1: Standard Teacher-Owned Class Mailbox (`apps_script/session_mailbox`)

1. Open **Make for my class** (`packets-class.html`) → **Share** → **Make private links** → **Need a school Class Mailbox? 2-minute setup**.
2. Click **Generate private mailbox script**, copy `Code.gs` and `appsscript.json`, and paste into a new project at `script.google.com`.
3. Click **Deploy → New deployment → Web app**:
   - **Execute as:** Me (`USER_DEPLOYING`)
   - **Who has access:** Anyone (`ANYONE_ANONYMOUS`)
4. Paste the `/exec` URL back into Packets. Both consumer (`/macros/s/.../exec`) and Workspace (`/a/macros/<domain>/s/.../exec`) URLs are supported across Packets and the main AlloFlow app.
5. *(Optional)* Save the private connection file (`alloflow-mailbox-connection/1` JSON) in a private teacher folder to reconnect quickly in `packets-class.html` or `packets-drive.html`. Keep it private like a password.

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
- Locks `packets-class.html`, `packets-lesson.html`, and `packets-drive.html` to accept **only** `/a/macros/springfield.k12.us/s/.../exec` mailbox URLs via `<meta name="alloflow-mailbox-domain">`.
- Injects your district's RTI recovery public key (`AFPK1...`) into `packets-rti.html`.
- Bundles `classroom-import.html` + `classroom_import_service.js` + `classroom_import_app.js` with a frozen `classroom_import_config.js` and matching `_headers` rules.
- Updates every SHA-256 hash in `packets-site-manifest.json`.
- For air-gapped hosting, add `--offline-only` (omits `packets-drive.html`, `classroom-import.html`, and all outbound helper pages).

### Step 4: Verify the built folder before uploading

Run the zero-network post-build verifier before publishing to Cloudflare Pages, Netlify, or your district web server:

```bash
node dev-tools/verify_district_build.cjs \
  --site=../springfield-packets-site \
  --district-config=../springfield-district-config.json
```

This checks every file's SHA-256 hash against `packets-site-manifest.json`, confirms `_headers` framing/referrer locks, verifies zero secret keys (`AFSK1.`, `GOCSPX-`, `.pem`, `.key`) appear anywhere in the build, and confirms your school domain lock, RTI public key, and Classroom OAuth origins are active in the built pages (add `--offline-only` to also assert zero outbound helper pages).

### One-Command Turnkey Release (Steps 3 + 4 + Portal Bundle Combined)

District IT can run a single command to validate `district-config.json`, build the static site into `<out>/site/`, run the full post-build SHA-256 & secret-leak audit, and package the tailored `docs/IT-Security-Review-Brief.html`, `docs/IT-Allowlist-Checklist.txt`, `docs/IT-Approval-Email.txt`, Apps Script `DOMAIN` portal template, and `IT-RELEASE-SUMMARY.txt` (with `Manifest SHA256`) alongside (outside) the web root:

```bash
node dev-tools/build_district_release.cjs \
  --out=../springfield-release \
  --district-config=../springfield-district-config.json
```

Upload **only** `<out>/site/` to Cloudflare Pages, Netlify, or your district web server. (Pass `--offline-only` for an air-gapped build with zero Google/Apps Script helpers.)

### Alternative: Using hosted `alloflow-packets.pages.dev` with a district OAuth config file
If a school uses the hosted site rather than building its own static host, IT can still add `https://alloflow-packets.pages.dev` to their Internal OAuth Client ID's Authorized JavaScript origins and distribute a reviewed `district-oauth-config.json` file that teachers load locally on `classroom-import.html` (held in tab memory only, never persisted or read from URL parameters).

---

## IT Allowlist Summary

- **Core static site (optional if self-hosted):** `apomera.github.io`, `alloflow.dev`, `alloflow-cdn.pages.dev`
- **Optional Class Mailbox / School Rewards / Drive Delivery:** `script.google.com`, `script.googleusercontent.com`
- **Optional Teacher Google Classroom Roster Import (Mode C):** `accounts.google.com`, `classroom.googleapis.com`, `oauth2.googleapis.com`
