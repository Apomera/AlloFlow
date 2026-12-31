# AlloFlow District Self-Hosting & Sustainability Runbook

**Audience:** Superintendent, CFO, Director of Technology, District IT & Security  
**Purpose:** Concrete 1-page answer to *"What happens if the original creator leaves?"*

---

## 1. Zero-Vendor Continuity Architecture ("Bus Factor = 0")

AlloFlow is engineered so Portland Public Schools (or any public school district) can own, audit, host, and operate the entire suite indefinitely with **zero vendor dependency**:

- **Static web assets** include HTML, JavaScript, CSS, SVG and 2,257 recordings. The bundle includes 1,585 PAE, 624 AlloPedia, 30 high school reading and 18 fluency recordings. No application server or runtime database is required.
- **GNU AGPL-3.0 Open-Source License:** Full source code is permanently licensed under **GNU AGPL-3.0** (`LICENSE`). The district can fork the repository into a district-owned Git organization, retain it forever, and pay **$0/year in software licensing**.
- **Zero Lockout Surfaces:** Zero backend database, zero license server, zero expiring API keys, zero subscription kill-switches, zero third-party trackers, and **zero student PII egress**.

---

## 2. Five-Minute Static Deployment Options

### Turnkey 2-Command Self-Host Build & Verify (Recommended)

From the repository root, build and verify the static folder. It includes the Packets studios, `pps-launch.html`, `pae-study.html`, `pae-library.html`, `allopedia-k3.html`, `ada-title2-workbench.html`, `remediation.html`, `video_studio/video_studio.html`, audio, service workers, `_headers`, `_redirects` and the SHA-256 inventory in `packets-site-manifest.json`.

```bash
node dev-tools/build_pps_district_bundle.cjs --out=../pps-static-deploy
node dev-tools/verify_district_build.cjs --site=../pps-static-deploy
```

*(For strictly air-gapped networks with zero outbound helper pages and zero external CSP origins, append `--offline-only` to both commands.)*

Once verified, replace `https://YOUR-ALLOFLOW-HOST` in `docs/pps-deployment/chromebook-managed-bookmarks.json` with your district HTTPS hostname and deploy `../pps-static-deploy` using any of the three standard district stacks below:

### Option A: Cloudflare Pages (Recommended — Zero-Ops Static CDN)
1. Fork the repository into the district's GitHub/GitLab organization (or prepare a static build folder).
2. In **Cloudflare Dashboard → Workers & Pages → Create → Pages**, connect the fork (Build command: *none*, Output directory: `/`) or upload the static folder directly via Wrangler/UI.
3. Cloudflare Pages automatically applies the repository's `_headers` (strict `X-Frame-Options`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: no-referrer`, CSP) and `_redirects`.
4. Attach your custom district subdomain (e.g., `alloflow.YOUR-DISTRICT.org`) with automatic TLS.

### Option B: Google Cloud Storage / Firebase Hosting
- **Firebase Hosting:** From `desktop/web-app/`, run `firebase login` and `firebase deploy --only hosting` against a district-owned GCP/Firebase project. `desktop/web-app/firebase.json` already defines strict HSTS, CSP, `nosniff`, and cache headers.
- **Google Cloud Storage (GCS) + Cloud Load Balancer:** Upload static files to a district bucket (`gcloud storage cp -r <site-dir>/* gs://<DISTRICT-BUCKET>/`), enable HTTPS via Cloud Load Balancer / Cloud CDN, and attach response security headers (`X-Content-Type-Options: nosniff`, `Referrer-Policy: no-referrer`, `X-Frame-Options: DENY` on standalone tool pages).

### Option C: On-Premise District Web Server (IIS / Nginx / Apache)
1. Copy the static directory directly into the web root (e.g., `C:\inetpub\wwwroot\alloflow` for IIS or `/var/www/alloflow` for Nginx/Apache). Zero Node.js, PHP, Python, or database services are needed on the web server.
2. Confirm standard MIME types for `.html`, `.js`, `.css`, `.json`, `.svg`, `.mp3`, and `.wasm`.
3. Set response headers at the server/vhost level:
   - `X-Content-Type-Options: nosniff`
   - `Referrer-Policy: no-referrer`
   - `X-Frame-Options: DENY` for standalone pages including `pps-launch.html`, `pae-study.html`, `pae-library.html`, `allopedia-k3.html`, `ada-title2-workbench.html` and `packets-*.html`
   - `Strict-Transport-Security: max-age=31536000; includeSubDomains`

---

### Verify the Waitlist Bridge before sharing a QR code

Keep the two PAE pages, `pae-offline-sw.js`, `pae_audio/`, `pae_bridge_audio/`, `pae_multilingual_audio/` and `pae_prelit_audio/` together. Serve the original bytes over HTTPS. Disable HTML rewriting. Let the worker and guided prompts revalidate. Guided lessons use no microphone. Only the library needs optional same-origin microphone access for its speaking tools.

Use a fresh browser profile and synthetic practice only. Open `pae-study.html`, choose a language and a goal, download the guide, and check the download. Disconnect, reload and finish a lesson with audio. Return to the same browser and confirm the saved step. Repeat with the library and a selected language pack. Check both the language choice and playback on actual phones before sharing the address. For shared devices use `pae-study.html?shared=1` and guest practice. The [pilot guide](../pae-waitlist-bridge-pilot.md) covers device checks and privacy.

## 3. Chromebook Fleet Rollout (2 Minutes)

1. **Managed Bookmarks (Google Admin Console):** Go to **Devices → Chrome → Settings → User & browser settings → Managed bookmarks**, paste `docs/pps-deployment/chromebook-managed-bookmarks.json`, and replace `https://YOUR-ALLOFLOW-HOST` with your hosted origin.
2. **URL Allowlist (Securly / GoGuardian / Google Admin):** Allowlist **only** `https://YOUR-ALLOFLOW-HOST/*` per `docs/pps-deployment/chromebook-allowlist-urls.txt`. Keep optional Staff-Only AI endpoints **blocked** on Student OUs.

---

## 4. Verification & Pre-Audit Commands

Run these deterministic, zero-network verification commands from the repository root before publishing or after any district update:

```bash
# 1. Verify a built static site folder (SHA-256 manifest, _headers, zero leaked secrets, optional air-gap CSP)
node dev-tools/verify_district_build.cjs --site=<built-folder> --offline-only

# 2. Generate the deterministic pre-audit engineering evidence packet (Git-ignored output in .codex-artifacts/pps-review/)
node dev-tools/generate_pps_trust_evidence.cjs
```

**On-Device Chromebook Verification (3 Seconds):**  
Open `https://YOUR-ALLOFLOW-HOST/app/pps-launch.html` on any managed Chromebook and click **"Test This Chromebook (IT Check)"** in the header. It runs a 3-second local audit (strict CSP verification, bundled MP3 audio decode, local speech availability, optional microphone API presence without triggering a permission prompt, and viewport accessibility) and generates a copyable zero-PII readiness receipt.

> **Accessibility & Compliance Honesty Note:** Automated engineering verification supports, and does **not** replace, independent third-party WCAG 2.2 AA / VPAT manual assistive-technology testing (e.g., MaineCITE / The Iris Network).
