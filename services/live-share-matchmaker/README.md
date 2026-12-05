# AlloFlow Live Class Share Matchmaker

A minimal (~200-line), zero-storage Cloudflare Worker + hibernating Durable Object that passes ephemeral WebRTC connection handshakes between a teacher's browser and students' devices so lessons, codenames, and student answers travel strictly peer-to-peer over DTLS-encrypted WebRTC DataChannels.

> **Why self-host just this Worker instead of the whole AlloFlow platform?**
> AlloFlow is 100% open source, so districts *can* self-host the entire application—but most IT teams prefer not to maintain ongoing app builds and CDN updates. Deploying **only this tiny Worker** on your district's free Cloudflare account takes ~3 minutes, requires virtually zero ongoing maintenance, and ensures **zero student Live Share handshake traffic ever touches any third-party live server** while teachers continue using the public static app, PWA, Desktop app, or Gemini Canvas.
>
> For the full 1-page IT & privacy officer breakdown (domain allowlists, data-flow boundaries, and all 3 deployment tiers), see the [printable web brief](https://apomera.github.io/AlloFlow/privacy-architecture.html) or [`docs/PRIVACY_ARCHITECTURE.md`](../../docs/PRIVACY_ARCHITECTURE.md). The community relay runs at `wss://signal.alloflow.dev/ws`.

## 1-Click Deploy on Your District's Cloudflare Account

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/Apomera/AlloFlow/tree/main/services/live-share-matchmaker)

After clicking **Deploy to Cloudflare**:
1. Sign in to your district's Cloudflare account and confirm the deployment.
2. *(Optional)* Map a custom domain (e.g., `signal.yourdistrict.org`) and adjust `ALLOWED_ORIGINS` in `wrangler.jsonc` if you also self-host the AlloFlow web app.
3. Copy your deployed `wss://<your-worker-host>/ws` URL into AlloFlow's **Live Share → Handshake Matchmaker URL** setting (or pre-configure `REACT_APP_ALLOFLOW_MATCHMAKER_URL` / `window.__alloLiveShareMatchmakerUrl`).

## CLI Deploy (Alternative — 3 Steps)

1. Install Wrangler (`npm i -g wrangler`) and sign in (`wrangler login`).
2. Edit `ALLOWED_ORIGINS` in `wrangler.jsonc` if you host AlloFlow on a custom district origin.
3. Run `npx wrangler deploy` inside `services/live-share-matchmaker/`, then enter your deployed `wss://...` URL in AlloFlow's **Live Share → Handshake Matchmaker URL** setting.

## Hard-Disabling the Default Community Relay (District Self-Host Policy)

If your district self-hosts AlloFlow and wants to guarantee no browser ever falls back to the community relay:
- **CRA web-app build env:** set `REACT_APP_ALLOFLOW_DISABLE_DEFAULT_MATCHMAKER=true` (and optionally `REACT_APP_ALLOFLOW_MATCHMAKER_URL=wss://signal.yourdistrict.org/ws`).
- **Runtime / managed browser policy:** set `window.__alloDisableDefaultMatchmaker = true` or `localStorage.setItem('alloflow_disable_default_matchmaker', 'true')`.

## Privacy Guarantees Built Into Code

- **Zero persistent storage:** `ctx.storage` is never called. Ephemeral socket metadata lives only in active hibernating WebSocket attachments (`ws.serializeAttachment`) and vanishes when the room closes or expires (max 6 hours).
- **End-to-end encrypted signaling (v2):** Upgraded clients derive an AES-256-GCM key via HKDF-SHA256 from the QR `#hash` join secret and wrap SDP/ICE messages in `type: "sealed"` envelopes (`{ type: "sealed", v: 1, iv, ct, to? }`) so the relay forwards only opaque ciphertext (with automatic v1 fallback for older Workers).
- **Zero content or student PII:** `validateSignalEnvelope()` in `src/protocol.js` enforces a 16 KB ceiling and strict key whitelist. Names, codenames, lessons, images, and student answers are rejected at the edge and travel only over encrypted WebRTC DataChannels.
- **Zero query-string secrets & zero logging:** Join URLs carry room code and join secret exclusively in `#hash` fragments; HTTP long-poll fallback uses queryless `POST /signal/{open,poll,send}` JSON bodies; `observability.enabled` is `false` in `wrangler.jsonc`; and the Worker never logs IPs, room codes, secrets, or payloads.
- **Strict star topology & opaque buckets:** Students can only signal the teacher (never each other), every join requires the random QR `secret`, and rooms support opaque hashed bucket IDs (`b_...`).
