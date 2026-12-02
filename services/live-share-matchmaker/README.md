# AlloFlow Live Class Share Matchmaker

A minimal, zero-storage Cloudflare Worker + hibernating Durable Object that passes WebRTC connection notes (`offer`, `answer`, `candidate`, `bye`, `ping`) between a teacher's browser and students' devices so lessons and answers travel strictly peer-to-peer.

## Privacy Guarantees Built Into Code
- **Zero persistent storage:** `ctx.storage` is never called. Ephemeral socket metadata lives only in active WebSocket attachments (`ws.serializeAttachment`) and vanishes when the room closes or expires (max 6 hours).
- **Zero content or student PII:** `validateSignalEnvelope()` in `src/protocol.js` enforces a 16 KB ceiling and strict key whitelist (`type`, `to`, `sdp`, `candidate`, `sdpMid`, `sdpMLineIndex`, `reason`). Names, codenames, lessons, images, and student answers are rejected at the edge and travel only over encrypted WebRTC data channels.
- **Zero logging / analytics:** `observability.enabled` is `false` in `wrangler.jsonc`, and the Worker never logs IPs, room codes, secrets, or payloads.
- **Strict star topology & join secret:** Students can only signal the teacher (never each other), and every join requires both the room code and the random QR `secret`.

## Self-Host on Your District's Cloudflare Account (3 Steps)
1. Install Wrangler (`npm i -g wrangler`) and sign in (`wrangler login`).
2. Edit `ALLOWED_ORIGINS` in `wrangler.jsonc` to include your hosted AlloFlow URL.
3. Run `npx wrangler deploy` inside `services/live-share-matchmaker/`, then enter your deployed `wss://...` URL in AlloFlow's **Live Share → District Matchmaker URL** setting (optional).
