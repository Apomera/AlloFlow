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
- **Teacher slot bound to the teacher's key:** current apps use a room name that ends in a hash of the teacher's signing key. Only a signed proof from that key can open the teacher side, so a join-link holder cannot take it over after the teacher disconnects. No state is stored for this. Older apps' rooms are still accepted without a proof.
- **End-to-end encrypted signaling (v2):** Upgraded clients derive an AES-256-GCM key via HKDF-SHA256 from the QR `#hash` join secret and wrap SDP/ICE messages in `type: "sealed"` envelopes (`{ type: "sealed", v: 1, iv, ct, to? }`) so the relay forwards only opaque ciphertext (with automatic v1 fallback for older Workers).
- **Zero content or student PII:** `validateSignalEnvelope()` in `src/protocol.js` enforces a 16 KB ceiling and strict key whitelist. Names, codenames, lessons, images, and student answers are rejected at the edge and travel only over encrypted WebRTC DataChannels.
- **Zero query-string secrets & zero logging:** Join URLs carry room code and join secret exclusively in `#hash` fragments; HTTP long-poll fallback uses queryless `POST /signal/{open,poll,send}` JSON bodies; `observability.enabled` is `false` in `wrangler.jsonc`; and the Worker never logs IPs, room codes, secrets, or payloads.
- **Strict star topology & opaque buckets:** Students can only signal the teacher (never each other), every join requires the random QR `secret`, and rooms support opaque hashed bucket IDs (`b_...`).

## Optional district TURN relay

A school network can allow Live Share signalling while blocking direct peer connections. A district can enable TURN on its own worker. The existing class link still works. When the district worker advertises support, browsers can use an additional relay candidate, including TLS on port 443. Existing STUN and custom servers remain available.

Before enabling paid relay usage, restrict access to the district's network or authenticated gateway. Set `ALLOWED_ORIGINS` to the exact HTTPS app origins. A wildcard or an automatic Canvas origin alone cannot request credentials. Origin checks protect browsers but do not authenticate users. Anyone able to create a class can also request credentials for that class. Configure provider quotas, rate limits and usage alerts.

### Configure Cloudflare TURN

1. Use the district's Cloudflare account to create a [Realtime TURN key](https://developers.cloudflare.com/realtime/turn/generate-credentials/).
2. Check that Wrangler targets the district's worker and account. Store the key and its API token as worker secrets, then redeploy.
   ```bash
   npx wrangler secret put TURN_KEY_ID
   npx wrangler secret put TURN_KEY_API_TOKEN
   npx wrangler deploy
   ```
3. Open `https://<your-relay>/health`. `features` now includes `"district-turn"`.
4. Set a usage or billing alert on the TURN key in the Cloudflare dashboard.

For a district-managed TURN server such as coturn with `use-auth-secret`, set the worker secret `TURN_SHARED_SECRET` to match the server and set `TURN_URLS` to its comma-separated addresses. For TLS over TCP, use a value like `turns:turn.district.example:443?transport=tcp`.

The default lifetime is two hours. `TURN_TTL_SECONDS` accepts 600 to 21600 seconds. New credentials expire no later than the scheduled end of the class. Closing a class early stops new requests. Previously issued credentials can still work until expiry.

### Verify the deployment

- With no secrets, the worker omits the feature from its welcome messages and the browser skips the credential request.
- With the feature enabled, `POST /ice` requires an explicitly allowed origin and the derived join token of an active class. The in-memory room limits issuance separately from student joins.
- Verify with synthetic data and two devices on district Wi-Fi. Inspect the selected ICE candidate pair in the browser's WebRTC diagnostics. A relay candidate in the list alone does not establish that the selected connection used TURN.
- Cloudflare's port 53 relay addresses are dropped, because school DNS filters often block them.
- The shared AlloFlow hosts do not issue credentials. The browser rejects redirects and falls back to its existing configuration if the district service is unavailable. To disable TURN, remove the provider credentials and verify that `/health` no longer advertises `district-turn`.

### Privacy

WebRTC encrypts DataChannel content between browsers. A TURN provider handles connection metadata including IP addresses, ports, timing and traffic volume. Review provider terms, billing and retention with district IT. The worker does not persist or log TURN credentials. Keep the provider token and shared secret out of browser settings and public files.
