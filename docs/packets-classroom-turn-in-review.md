# Classroom turn-in review

December 12, 2026

Automatic Classroom turn-in remains a proposal. Schools can still use a downloaded packet, an attached file, the sealed QR code or Class Mailbox. This release adds no Google sign-in, OAuth client, student-data service or background submission queue.

## What the simulated tests showed

The starter created a five-word packet link, posted it to a simulated class, attached a sealed result, turned it in and opened it with the teacher key. The packet URL was 282 characters and the result URL was 334 characters. The test used fake accounts and a fake API. A network request outside the simulation would have failed.

Five additional checks exposed risks on shared devices. Each row describes behavior reproduced locally in the starter. No starter code runs in the public app.

| Test | Observed result | Required behavior before rollout |
| --- | --- | --- |
| Queue two different results for one course and packet | The second replaced the first | Keep a separate entry per submission and isolate each signed-in account. Never send a previous user's work. |
| Queue a plain string instead of a sealed result link | Storage accepted it | Validate the exact school origin and result path, then parse the sealed payload before writing or sending. Reject any other value. |
| Queue 51 unsent results | The oldest entry disappeared | Stop before eviction, explain the problem and offer a file or QR recovery option. |
| Put the same packet ID on materials from two origins | The first match selected a different origin | Bind to the returned Classroom coursework ID. Verify the course, district origin, path and packet ID. Stop on ambiguous matches. |
| Activate the proposed service worker beside another app | It deleted the other app's cache | Limit the worker to the practice player and delete only older caches with its own prefix. |

## Proposed implementation

- Reuse the practice-only checks from `packets_class_mailbox.js`. Allow only lesson fields required by the player. Reject rosters, student records and staff-only settings. Bound the decompressed size while streaming.
- Treat the lesson URL as shared content. A fragment stays out of an ordinary HTTP request to the player, but a Classroom assignment includes the whole URL. Compression provides no confidentiality. Keep real names on the teacher device.
- Seal results with `packets_qr_crypto.js`. Check the intended lesson and recipient after opening. Start with the teacher key only. A second recipient needs an explicit district access decision.
- Use an account-scoped IndexedDB transaction for each sealed result and its opaque identifiers. Do not store access tokens. Retry only for the same user. After an interrupted attachment request, read the submission again before retrying. Keep the first turn-in unless the teacher and student explicitly choose otherwise.
- Require district-controlled hosting and a district-owned Internal OAuth app. [Google's submission API](https://developers.google.com/workspace/classroom/reference/rest/v1/courses.courseWork.studentSubmissions/turnIn) ties turn-in to the project that created the coursework or a corresponding add-on attachment. Use the district project for the assignment and the submission.
- Offer a visible **Turn in my saved work** button after token expiry. [Google's token model](https://developers.google.com/identity/oauth2/web/guides/use-token-model) requires a user action to request a new token. Show **Turned in** only after Classroom confirms it. Leave the downloaded file's offline policy intact.

## District test plan

Use synthetic coursework in a district test environment before enabling this path. Verify that Classroom preserves long lesson and attachment URLs including fragments, that the student scope exposes the expected course materials, and that a managed Chromebook can authorize and renew access. Test staff and student organizational boundaries separately. Check previews for unintended disclosures. Finally, repeat the cases above across two student accounts on one shared device, including disconnection between attachment and turn-in.
