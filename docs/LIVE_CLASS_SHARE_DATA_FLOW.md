# AlloFlow Live Class Share — Data-Flow & Privacy Sheet

> **Draft for district privacy & IT review** (architectural specification, not legal advice).

**In one sentence:** Lesson pages, images, student codenames, hand-raises, and student answers travel **directly between the teacher's browser and each student's device over an encrypted WebRTC (DTLS) link**; AlloFlow stores **no student data anywhere**.

---

## 1. Data-Flow Table

| Data | Goes from → to | Passes through | Stored where | How long |
| --- | --- | --- | --- | --- |
| **Lesson pages & pictures** *(class-wide or private UDL small-group/individual push)* | Teacher browser → Student browser(s) | Direct encrypted WebRTC DataChannel only | Teacher browser; student browser while open | Until student closes the tab |
| **Student answers, Quick Pulse votes, short-answer exit tickets, hand-raises** | Student browser → Teacher browser | Direct encrypted WebRTC DataChannel only | Teacher browser RAM only | Until teacher exports CSV/JSON or clicks **Clear class data** |
| **Classroom pacing signals** *(Eyes-Up pause screen, synchronized countdown timer, lower-hand reset)* | Teacher browser → Student browser(s) | Direct encrypted WebRTC DataChannel only | In-memory while session is open | Cleared automatically when class ends |
| **Student codename** *(default: curated list; optional teacher-gated first name)* | Student browser → Teacher browser | Direct encrypted WebRTC DataChannel only *(sent only after channel opens)* | Teacher browser RAM; tab-only `sessionStorage` on student device for accidental reload recovery | Until class ends, cleared, or student tab closes |
| **WebRTC connection notes** *(SDP offer/answer, ICE candidates, room lock `bye`, ≤16 KB)* | Teacher ↔ Student | Handshake Matchmaker Worker (`services/live-share-matchmaker`), in-memory WebSocket only | **Nowhere** (`ctx.storage` is never called) | Seconds during handshake; room closes when class ends or after 6 hours |
| **Class code & random QR join secret** | Teacher QR → Student browser | Handshake Matchmaker Worker, in-memory socket attachment only | **Nowhere** | Until class ends (max 6 hours) |
| **Device IP addresses** | Device → Matchmaker & Cloudflare STUN (`stun.cloudflare.com:3478`) | Cloudflare network (single provider for handshake + STUN) | AlloFlow keeps **no logs** (`observability.enabled: false`) | Not kept by AlloFlow |

---

## 2. Hard Privacy & Security Controls Built Into Code

- **What AlloFlow never receives:** Student names or codenames, lesson text or images, student answers, poll votes, short-answer exit tickets, grades, audio, or video. The Matchmaker's `validateSignalEnvelope()` physically rejects any message >16 KB or carrying keys outside `type`, `to`, `sdp`, `candidate`, `sdpMid`, `sdpMLineIndex`, `reason`.
- **Zero persistent storage & zero logging:** `services/live-share-matchmaker` makes zero `ctx.storage.*` calls, uses Cloudflare WebSocket Hibernation attachments only for active sockets, disables Worker observability (`observability.enabled: false`), and never logs IPs, rooms, or messages.
- **Always-on encryption:** WebRTC DTLS encryption is mandatory and cannot be turned off.
- **No AlloFlow-run TURN relay:** AlloFlow operates no relay server. If a school Wi-Fi network blocks direct device-to-device links (client isolation), students see a clear **Get this as a file** fallback — or a district may plug in its own TURN server via Settings (`window.__alloRtcConfig`).
- **Classroom projector & stranger protection:** Every QR carries a cryptographically random 24-character join secret (stripping any Firebase config or teacher credentials), optional 4-digit join PIN verified over the encrypted channel, a **Lock room** button that blocks new joiners once attendance is in, a **Hide names** projection toggle (on by default whenever First Names are enabled) for anonymous whiteboard display of Quick Pulse & short-answer replies, and a live roster where the teacher sees and can remove any device.
- **Zero-vendor escape hatches:** A district can remove AlloFlow from the network path completely by deploying the open-source `services/live-share-matchmaker` Worker on its own Cloudflare account, using **Class Mailbox** (teacher's Google account), using its own Firebase, or using **AlloFlow Desktop LAN Share** offline.

---

## 3. Five-Minute School & Canvas Readiness Check

Before rolling Live Class Share out school-wide, verify two local environment facts:
1. **Gemini Canvas check (1 min, zero server):** Open AlloFlow in Gemini Canvas, open **Teach live → Live Class Share**, and click **Test WebRTC here**. Confirm `✓ DataChannel` and `✓ Cloudflare STUN` pass, then start a room and scan the QR from a phone on the same Wi-Fi.
2. **One-room school Wi-Fi check:** Connect a teacher laptop + 3–5 student devices (including a school-managed Chromebook and staff-vs-student Wi-Fi if split) and inspect the Live Share roster's **`Direct` / `Relayed` / `Not connected`** badges.
3. **One question for school IT:** *"Can student devices on the same Wi-Fi reach the teacher's laptop directly, and is outbound UDP/TCP port 443 open?"*

---

## 4. Items for District Counsel Review
- **COPPA (under 13):** Whether transient IP handling during WebRTC handshake + Cloudflare STUN with zero retention/logging requires a district notice or DPA.
- **FERPA role & state privacy laws:** Confirmation that zero stored education records keeps AlloFlow out of a school-official / data-processor role, or whether a lightweight district DPA is still requested.
