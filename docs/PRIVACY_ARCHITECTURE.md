# AlloFlow District Privacy & Architecture Disclosure (1-Page Brief)

> **Open-source, local-first notice:** AlloFlow is free, open-source software licensed under the [GNU AGPL v3.0](../LICENSE) and provided **"AS IS"** without warranty. It is not a hosted SaaS subscription or student-record platform. AlloFlow does not make blanket statutory compliance claims (FERPA, COPPA, NY Ed Law 2-d, IL SOPPA, TX SCOPE, CA SOPIPA); each school or district evaluates its chosen deployment mode, network controls, and any optional AI or cloud providers under its own policies.

---

## 1. Architecture at a Glance

- **Zero student accounts & zero AlloFlow backend database:** Core classroom tools run directly in the browser or AlloFlow Desktop with local device storage (`IndexedDB` / `localStorage`) and offline-safe exported HTML files.
- **No analytics, ad trackers, or third-party font CDNs:** Static assets (JS, CSS, fonts, icons) are self-hosted with `Referrer-Policy: no-referrer`.
- **Teacher-first AI defaults:** Shared student links keep runtime AI off by default unless a teacher/district explicitly enables and configures an AI provider (Gemini Canvas under district Workspace terms, a district-owned API key, or local models such as Ollama via AlloFlow Desktop).
- **Direct Peer-to-Peer Live Class Share (optional):** Lessons, codenames, PINs, and student answers travel directly between the teacher's browser and student browsers over **DTLS-encrypted WebRTC DataChannels**—never through an AlloFlow database or TURN media relay.

---

## 2. Exact External Endpoints & Data-Flow Boundaries

Allowlist only the origins required by your chosen deployment tier:

| Origin / Service | When Contacted | What Crosses the Wire | Stored / Logged by AlloFlow? |
| :--- | :--- | :--- | :--- |
| `alloflow.dev` / `alloflow-cdn.pages.dev` / `apomera.github.io/AlloFlow` | Loading the public static browser app, STEM tools, or docs | Static HTML, JS, CSS, fonts, and lesson-pack files only | **No** (static CDN; zero student DB) |
| **Live Share Handshake Relay** *(optional)* — community default (`wss://signal.alloflow.dev/ws`) **or** your district's own Cloudflare Worker | Only when a teacher explicitly starts **Live Class Share** (~2-second WebRTC setup) | Source IP + opaque room bucket + **E2EE-sealed WebRTC SDP/ICE ciphertext** (HKDF-SHA256 + AES-256-GCM keyed by the QR `#hash` secret) | **No** (`ctx.storage` unused; `observability.enabled: false`; vanishes when room closes or after max 6h) |
| `stun:stun.cloudflare.com:3478` *(UDP)* | Only during Live Class Share WebRTC ICE discovery | Standard STUN NAT-mapping packets so classroom devices locate direct Wi-Fi/LAN paths | **No** (zero AlloFlow-hosted TURN servers) |
| `api.alloflow.dev` *(optional helper Worker)* | Only when a teacher uses Canvas-path web search, presses **Send** on a feedback form, or opts in to a bug report | Search query text; or the exact feedback / bug-report text the teacher confirmed before sending | **Search:** not stored (short-lived edge cache only). **Feedback / bug reports:** kept for maintainer review, never student rosters or accounts |
| **Peer-to-Peer WebRTC DataChannel** *(classroom LAN/Wi-Fi)* | Active Live Class Share session | Lesson packs, student codenames (`hello`), optional join PIN, student responses, teacher feedback | **No** (DTLS-encrypted direct browser-to-browser) |
| `gemini.google.com` / district AI endpoint / `script.google.com` / district Firebase | Only if explicitly chosen by the teacher/district | Prompt/content requests or teacher-owned Class Mailbox messages (expire ≤ 45 min) | Governed by **district's own provider account / DPA** |

---

## 3. Live Class Share Technical Safeguards (Auditable in ~5 Minutes)

District IT and security teams can verify every guarantee directly in the ~200-line relay and client code:

| Guarantee | Where to Audit in Source |
| :--- | :--- |
| **Zero persistent storage & zero logging:** `ctx.storage` is never called; `observability.enabled` is `false`. | [`services/live-share-matchmaker/src/index.js`](../services/live-share-matchmaker/src/index.js), [`wrangler.jsonc`](../services/live-share-matchmaker/wrangler.jsonc) |
| **Strict edge schema whitelist (≤ 16 KB):** Relay accepts only signaling envelopes (`sealed`, `offer`, `answer`, `candidate`, `bye`, `ping`) and rejects names, codenames, lessons, images, and student responses at the edge. | [`services/live-share-matchmaker/src/protocol.js`](../services/live-share-matchmaker/src/protocol.js) |
| **End-to-end encrypted signaling (v2):** Client derives an AES-256-GCM key via HKDF-SHA256 from the QR join secret and seals SDP/ICE payloads (`type: "sealed"`) before transmission; relay forwards opaque ciphertext only. | [`live_share_source.jsx`](../live_share_source.jsx) (`_lsDeriveSignalKey`, `_lsSealSignalPayload`) |
| **URL `#hash`-only secrets & queryless HTTP fallback:** Join links place `liveShare`, `s` (secret), `pin`, and `mm` strictly in the URL `#hash` fragment (never transmitted in HTTP requests or referrer logs); HTTP fallback uses `POST` JSON bodies with empty query strings. | [`live_share_source.jsx`](../live_share_source.jsx) (`buildLiveShareUrl`, `createLiveShareHttpSignalSocket`) |
| **Codenames strictly over DTLS DataChannel:** Even on optional district-Firebase sessions, student codenames are withheld from signaling documents and sent only after the encrypted WebRTC DataChannel opens. | [`live_polling_module.js`](../live_polling_module.js), [`live_share_source.jsx`](../live_share_source.jsx) |

---

## 4. Three District Deployment Tiers (Pick Your Control Level)

You do **not** need to host the entire AlloFlow platform just to keep student handshake traffic on district infrastructure:

1. **Tier 1 — Offline / Local-Only (Zero External Live Traffic):**
   Use AlloFlow Desktop (with local Ollama models), exported HTML Quick Practice & Checks, or the browser app without Live Class Share. Zero live server endpoints are contacted.
2. **Tier 2 — Public Static App + 3-Minute District-Owned Signaling Relay *(Recommended for Most Districts)*:**
   Keep using the official static browser edition / Gemini Canvas / Desktop app (zero ongoing app-build maintenance) while deploying **only** the ~200-line Cloudflare Worker to your district's own Cloudflare account ([1-click deploy guide](../services/live-share-matchmaker/README.md)). Paste your district `wss://...` URL into **Live Share → Handshake Matchmaker URL** (or pre-seed `window.__alloLiveShareMatchmakerUrl`). **Result:** zero student handshake traffic ever touches any third-party live server.
3. **Tier 3 — Full District Self-Host + Hard Policy Lock:**
   Host the full open-source repository on your own web server / Cloudflare Pages / Firebase Hosting, and disable the default community matchmaker at build or runtime:
   - **Build-time (CRA web-app):** set `REACT_APP_ALLOFLOW_DISABLE_DEFAULT_MATCHMAKER=true` (and optionally `REACT_APP_ALLOFLOW_MATCHMAKER_URL=wss://signal.yourdistrict.org/ws`).
   - **Runtime / managed policy:** set `window.__alloDisableDefaultMatchmaker = true` (or `localStorage.setItem('alloflow_disable_default_matchmaker', 'true')`).
   - When enabled, AlloFlow refuses to fall back to or connect to the default community relay and requires a district-configured matchmaker URL (or offline / Class Mailbox workflows).

---

*Printable web edition:* <https://apomera.github.io/AlloFlow/privacy-architecture.html> · *Canonical repository:* <https://github.com/Apomera/AlloFlow> · *License:* GNU AGPL v3.0 · *Maintainer:* Aaron Pomeranz, PsyD
