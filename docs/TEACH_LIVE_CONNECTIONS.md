# Choosing a connection in AlloFlow

Open **Teach live**. For a quick lesson, try **Share to students by QR** first. If your school blocks direct connections and has approved Google Apps Script, choose **Class Mailbox**. If your school already provides Firebase, Desktop LAN, or a Local District Server, look for its name on **Standard live session**.

**A QR code and a copied link open the same invitation.** Paste the complete link into a private class space if students cannot scan. If you change sessions, send the new invitation. A class code only works with the matching service.

## Before students arrive

1. Select **Teach live → Test my classroom**. This checks the browser's direct connection support and the configured handshake relay. It contacts a saved mailbox if present. Lite checks the saved teacher key. Full checks reachability only to avoid writing to Drive. Standard shows the configured route without opening a class or writing to Firebase.
2. For Live Class Share, choose **Test with a student device**. A temporary room opens without your lesson. Scan the test QR or copy the test link to a device on student Wi-Fi. Join using a codename. Leave the teacher dialog open until it confirms a verified join. The room closes after a successful join, after two minutes, or when you leave the dialog.
3. Start a real session and distribute its **new** invitation. The test invitation cannot be reused. A pass confirms that pair of devices on that network at that time. For a mailbox class, [test the mailbox separately](../apps_script/session_mailbox/README.md) with a sample lesson.

## Which option fits today's lesson?

| Choose | Use it for | Setup and joining |
| --- | --- | --- |
| **Live Class Share · Direct (P2P)** | Quick pages, timers, hand raises and check-ins. Classroom content travels over encrypted device connections. | Open the panel and select **Test my connection**. Try the QR or copied link with one student. Keep the teacher tab open. Some school networks block this path. |
| **Class Mailbox · Lite** | Live lessons, polls and quizzes when direct connections fail. The mailbox can check for updates every few seconds. | Use an approved school Google account for [one-time setup](../apps_script/session_mailbox/README.md). Students use the private QR or link. The class key is in the link. Use the original teacher browser to resume. |
| **Class Mailbox · Full** | Live teaching plus homework students can open later, large hosted packs and submitted work. | Set up the full Apps Script project with Drive permissions. Use the live invitation during class and the separate homework link afterward. Manage saved work in the owner's Drive under school retention rules. |
| **Standard · Firebase** | Shared lessons, groups and checkpoints across networks. Session data goes to the configured Firebase project. | IT configures the school project, access rules and retention. Open a lesson, start Standard and share the displayed code or invitation. Students need internet access and the same project. Turning on personal cloud sync does not create a classroom project. |
| **Standard · Gemini Canvas** | A class where everyone can open AlloFlow in Gemini Canvas. Google provides the managed session service. | Have students open the same Canvas app and enter the five-letter code. For a phone outside Canvas, use Live Class Share or Class Mailbox instead. |
| **Standard · Desktop LAN** | A class on a local network that allows student devices to reach the teacher computer. | In Desktop Command Center, save **Desktop LAN / Local Network** and start **LAN Share**. Start the lesson, enter its code in the LAN join tools, then share the LAN invitation and PIN privately. Keep Desktop running. |
| **Local District Server (Desktop Runtime)** | Ephemeral, memory-only room hosting on a school or district local network with zero cloud egress and no Docker requirement. | Opt in via Desktop runtime settings (`district-server` mode or `liveSession.district.enabled: true`). Binds `127.0.0.1` by default; enable `allowLanBind` on a private RFC1918/LAN interface for student devices on the same network. |
| **Local Preview Only** | Rehearsing on one computer. | No other device can join. Choose a shared session for class. |
| **Lesson file or printable** | Independent work, a network outage or a student who cannot connect. | Under **Other ways to teach live or share**, export the lesson. Arrange a separate way to return work. There is no live roster. |

**Prepare live lesson** adds presenter cues and checkpoints before teaching. Choose a connection separately.

## Local District Server hosting (Desktop Runtime)

AlloFlow Desktop includes an opt-in, FERPA-aligned **Local District Server** room host directly inside the desktop runtime (default port `32177`, no Docker stack required).

- **Capabilities (ephemeral room lifecycle):** Supports cryptographic room creation (`POST /api/district/rooms`), participant join (`POST /api/district/rooms/:code/join`), host state publish/lock (`POST /api/district/rooms/:code/publish`), participant-scoped sync (`POST /api/district/rooms/:code/sync`), incremental polling (`GET /api/district/rooms/:code/poll?since=<seq>`), live Server-Sent Events (`GET /api/district/rooms/:code/events`), participant leave (`POST /api/district/rooms/:code/leave`), host close (`DELETE /api/district/rooms/:code`), and automatic TTL expiration.
- **Opt-in LAN & security posture:**
  - **Loopback by default:** Hosting is off until explicitly opted in (`district-server` mode or `liveSession.district.enabled: true`) and binds to `127.0.0.1` unless `allowLanBind: true` is explicitly enabled for a private RFC1918/ULA interface (`10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16`, `fc00::/7`, or `0.0.0.0`/`::`). Public internet bind addresses are rejected.
  - **Network, Host & Origin boundaries:** Canonicalizes IPv4-mapped IPv6 (dotted and hex) and expanded IPv6 addresses, rejects non-private/non-loopback peer IPs (configurable), rejects DNS-rebinding or loopback-spoofed `Host` headers, rejects Origin-less `Sec-Fetch-Site: cross-site` probes, and restricts CORS/Origins strictly to loopback, RFC1918/ULA private-network origins, or explicitly configured `liveSession.district.allowedOrigins` (never wildcard `*`, no HTTP scheme downgrade).
  - **Cryptographic tokens & student isolation:** Uses 8-character cryptographic room codes and 256-bit host/participant tokens verified with single-pass HMAC-SHA256 + timing-safe comparison (with query tokens restricted strictly to `/events` SSE), optional per-room join PIN with brute-force throttling and strict string validation, strict host-only publish/close controls, and participant-projected views so students cannot view or alter classmates' submissions.
  - **Zero cloud egress & zero disk PII:** Makes zero external cloud requests, keeps all rooms, codenames, tokens, and student submissions strictly in volatile RAM, never writes student work to disk or logs, and wipes room memory immediately on close, TTL expiration, or clean shutdown.
- **Default DoS & resource limits:** Up to **64** concurrent rooms (configurable max `128`), **60** participants per room (max `200`), **256 KiB** max request/room payload (configurable `1 KiB`–`1 MiB`; participant sync capped at `64 KiB`), pre-parse JSON depth (`16`) and node-count (`10,000`) guards, `10 s` body timeout (`408`) and compressed-body rejection (`415`), per-IP rate limiting applied before room lookup to prevent room-code enumeration, clean `426`/`405`/`400` rejection of unsupported WebSocket `Upgrade`/`CONNECT`/malformed HTTP frames, and **240-minute** default room TTL (configurable `1`–`720` minutes).
- **What still requires school IT / network-admin setup:**
  - **Wi-Fi client isolation & VLAN routing:** Many school Wi-Fi networks enable AP/client isolation or place staff and student devices on separate VLANs that block device-to-device traffic. IT must allow student devices to reach the host's private IP and TCP port (default `32177`) and permit the desktop runtime through host firewalls (e.g., Windows Firewall on Private networks).
  - **Optional HTTPS / DNS / multi-room reverse proxy:** Plain LAN hosting serves HTTP on the private school network. If district policy requires HTTPS (`https://`) or a district hostname, IT can place an internal TLS reverse proxy (such as nginx or Caddy) in front of the local server and add that origin to `liveSession.district.allowedOrigins`.
  - **Command Center note:** Everyday single-room teacher setup in the Command Center UI still defaults to **Desktop LAN / Local Network**; Local District Server hosting is controlled via the Desktop runtime API (`/api/district-server/*`, or `/api/schoolbox/*` when `schoolBox.mode` is set to `district-server`).

## If students cannot join

In Live Class Share, open **Trouble joining?** Help also expands after 30 seconds with no verified students or when the room reports a connection error. You can keep the room and retry, return to setup, open Class Mailbox or export a file. **Export responses before ending a room.** Switching requires confirmation. Students and answers do not transfer to the next session.

1. **The camera cannot scan.** Copy the link instead. Keep the entire link, including the part after `#`. Anyone with a Lite invitation has the group key. End the session and start a new one if the link is exposed.
2. **The page opens but nobody connects.** Try a student device on student Wi-Fi. A teacher-side test alone cannot confirm that path. In Live Class Share, the handshake relay introduces devices. A district TURN relay can carry encrypted traffic when allowed. Ask IT for those settings, or start a mailbox session and issue a fresh link.
3. **Google blocks setup.** Stop and consult IT. Lite encrypts live content before it reaches Apps Script, but routing information and some classroom controls remain visible. Full Mailbox uses separate permissions and storage. Use the approved deployment for the work you intend to collect.
4. **Standard is unavailable.** Open a lesson first and check the route shown. For LAN, run the Desktop classroom check. For Firebase, confirm the project with IT. For Canvas, make sure everyone is inside Canvas. Use a lesson file if class needs to continue immediately.
