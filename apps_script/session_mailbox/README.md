# AlloFlow Class Mailbox setup and updates

The Class Mailbox is a tiny message-drop that runs on **your own Google
account** (Google Apps Script). It lets students join live sessions and open
image-rich homework QR codes without separate student app accounts or installs.
School approval and the account's deployment restrictions still apply. AlloFlow
maintainer servers are not the mailbox backend; live state and hosted homework
remain in the Google account chosen for the deployment.

## Choose the mailbox for the task

| What you need | Choose | Before leaving |
| --- | --- | --- |
| Live class, poll, quiz or in-class Packets practice | Lite, the initial choice for live setup | Keep the original teacher tab open, collect results and save a local copy. |
| Homework, recordings, Drive history or Packets links for 1–14 days | Full | Test the private folder and confirm the work appears in the inbox. |
| School sign-in for every student | The school-approved Packets School Portal or offline files | Test with a school account on the student network. |

The standard web apps require school approval for links that open without
sign-in. A Workspace address limits which deployment you contact. It does
not verify a student's identity. The normal mailbox requests omit Google
credentials. Treat the Lite `DOMAIN` manifest as an IT test option for a
separate authenticated client.

## Set up Mailbox Lite

In **Student QR → Live class without accounts**, choose **Mailbox Lite**.
Use a separate private project from Full. If you already use Full, save its
private connection file before switching. Hosted assignments need Full.

1. Select **Copy private Lite script**. Leave AlloFlow open. This fills the
   admin token and places a copy of it in the script. Treat the clipboard
   contents and the project as passwords. Never share the project with students.
2. Create a **new** private project at https://script.new and replace the
   starter code. Review and save it. Do not paste the full mailbox manifest
   or run the full mailbox owner setup. Check **Overview → Project OAuth scopes**.
   Lite uses Apps Script cache, properties, locks, utilities and JSON responses.
   It does not need Drive, account email or external HTTP request permissions.
3. If approved by IT, deploy a Web app executing as **Me** with **Anyone**
   access. Stop if the setting is unavailable, Google shows an unverified
   app warning or unexpected permissions appear. Record the warning and scopes
   for IT without sharing any tokens, project code or join links.
4. Paste the **/exec** URL in the original tab, connect and save your private
   connection file. Lite has no Drive recovery note. After connecting, the
   current key is also in Project Settings → Script properties → admin.
5. Select **Teach live**. Use a test lesson, a codename and a second school
   device on student Wi-Fi. Scan the QR, check lesson delivery, vote and
   submit a quiz response. Allow several seconds for polling. End the class
   and confirm that the old QR can no longer join.

Live data can be evicted early from cache. Session credentials expire after
six hours. Session markers in Script Properties are removed when closed or
pruned, and the admin key persists. Lite does not host homework, back up
lesson packs or collect completed submissions in Drive. Use the full mailbox
for those workflows. No Google deployment or district approval is implied by
the local tests.

### Collecting Packets work in Lite

Version 36 requests the selected link duration for every lesson piece and
return, up to six hours. Older encrypted deployments offer 30-minute private
links. Ordinary live messages still request 45 minutes. Google can [evict
cached data early](https://developers.google.com/apps-script/reference/cache/cache).

Keep the original teacher tab and device available. A tracking file cannot
recover Lite lesson keys. A receipt for temporary storage, pickup by a
teacher tab and a file saved locally are three different events. Ask students
to keep their copies. Check for gaps, pause new submissions and collect any
missing files before closing. If new work arrives during closure, collect
again and retry. Save the ZIP and verify the file count, even after the room
has closed. Closing a room clears its temporary data.

### Encrypted Lite sessions

The current Lite client requires a secure browser context with Web Crypto
and a Lite deployment advertising `liteCrypto: 1`. For an existing Lite
pilot, end all classes first. On the connected teacher device, open
**Update an existing Lite deployment → Copy encrypted Lite update**.
Keep the same private project and its existing admin property. Replace
Code.gs, save, then select **Deploy → Manage deployments → Edit → New
version → Deploy**. Start a new class and distribute its new QR. Do not
apply this update to a full mailbox.

Each new room gets a random 256-bit key. The browser keeps it in the
invitation fragment and, for a remembered main-app session, the original
teacher browser's local live-session record. The script receives a SHA-256
join proof. The script's session list and a connection backup cannot recover
this key. Resume in the original teacher browser while its local record
is available. Protect the device, printed QRs, clipboard and link history.
Anyone with the complete link has the group key. End the room and start a
fresh one if the link is exposed.

Browsers use AES-GCM with fresh 96-bit nonces and authenticated context
for message payloads and protected document values. These include lesson
text, quiz questions, roster names, progress, quiz receipts and signaling
payloads. The script still handles authentication, access checks and
participant-specific filtering. It can see deployment and participant
identifiers, document paths and map keys, sizes, timing, presence, teams,
some activity phases and game controls. Poll choices are encrypted but
votes reuse the sealed option, so equality and option positions are visible.
Do not put identifying information in keys, codes or control labels.

This protects content from passive mailbox inspection. It does not give
each student a separate cryptographic identity, guarantee message freshness,
or protect against malicious client code, compromised browsers or someone
with the invitation and access to the ciphertext. Encryption also uses
some of the Apps Script cache budget. Test representative class sizes and
lesson packs on school devices before classroom use. Full Mailbox and
direct Live Class Share use separate protocols.

## Set up Full for a new project

1. In the app, select **Full Class Mailbox** and copy the private script.
   In Packets, use **Make private links → Make my script → Copy the script**.
   Keep the setup tab open. It generates and fills in the teacher token.
   Paste the code into a new private project at [script.new](https://script.new)
   under the approved school account. Save it as `Code.gs`.
2. In **Project Settings**, enable **Show appsscript.json manifest file in
   editor**. Replace the manifest with [the Full settings](appsscript.json)
   and save. The manifest includes Drive v3 and limits Drive access to
   [files used by this app](https://developers.google.com/workspace/drive/api/guides/api-specific-auth).
   For a standard Cloud project, ask IT to verify that the Drive API is
   enabled. See [Google's service setup](https://developers.google.com/apps-script/guides/services/advanced).
3. The generated script uses the prefilled teacher token on first successful
   authentication. For an unconfigured copy from the repository, run
   `setupMailboxOwner` in the editor as the deploying teacher. This keeps
   the existing or prefilled token and generates one only if needed. Copy
   `admin` from **Project Settings → Script properties**. Never share it.
4. Choose **Deploy → New deployment → Web app**. Execute as **Me** and
   select **Anyone** only if the school approves this workflow. Review the
   permissions with IT if Google shows a warning or an unexpected request.
5. Paste the **/exec** URL and current teacher token into the setup tab.
   Connect. Version 36 tests a temporary file by writing, reading, finding
   and removing it in the private folder. Look for separate teacher, Drive
   and optional Forms results. Try a sample assignment before real work.

## Update an existing Full mailbox to version 36

* Keep the same project, deploying account, deployment URL and `admin`
  property. Back up the private connection. Replace Code.gs and the Full
  manifest, preserving any approved optional Forms scope.
* Open the original private **AlloFlow Class Mailbox** folder in Drive.
  Copy just its ID from the folder URL into the Script property
  `mailbox_folder_id`. The folder must be owned by the deploying teacher,
  private and accessible to that project. The script never guesses by name.
* Run `testMailboxDrive` from the editor as the owner. If access fails, stop
  and review the folder and API permissions with IT. A folder ID alone grants
  no access. Use `startNewMailboxFolder` only for an empty setup with no
  bound folder. It does not move older work or restore old links.
* Choose **Deploy → Manage deployments → Edit → New version → Deploy**.
  Reconnect, check older submissions and test a new return. Updating the
  editor alone leaves the deployed version unchanged.
* If the check reports a cleanup failure, look for an `alloflow-check-`
  file in the folder. Review it before removing it.


**Version 30:** the fixes made on 2026-11-14 without a new number. Sign-in
tokens are compared in constant time and repeated failed sign-ins are slowed
down, sign-up and availability polls are erased on their delete date, pack
downloads are rate-limited, and the page reader refuses private network
addresses. Nothing needs to be set up again; tokens and files are kept.

**Updating later:** paste new code, then Deploy → **Manage deployments** →
pencil icon → Version: New version → Deploy. The URL stays the same.

> **v8 (required for secure live QR sessions and automatic Drive submissions):**
> separates the QR join secret
> from teacher authority. Each student receives a signed, session-scoped
> participant credential. Older scripts must be updated before new AlloFlow
> builds will show a live-session QR.

## v24: Send to Drive, Google Docs, Forms, and page import

Version 24 lets AlloFlow hand finished work to **your own Drive** and read a
web page **for you**. Everything stays in your account; the mailbox never
serves any of it to students.

| Request | What happens | Needs |
| --- | --- | --- |
| `{a:'deliver'}` with a DOCX, PPTX, HTML, CSV, PDF or JSON file | The file lands in **AlloFlow Class Mailbox / Delivered documents**. DOCX and HTML become a native Google Doc, PPTX a Google Slides deck, CSV a Sheet; `convert:'none'` keeps the original. The reply carries the link. | `drive.file` + outbound requests (the shipped manifest) |
| `{a:'deliverform'}` with quiz items | Builds a quiz with up to 60 rows and 12 choices per question. Invalid graded choices are rejected before creation. Short answers remain for teacher grading. Check the edit link and file location before sharing. | optional Forms scope |
| `{a:'fetchpage'}` with a URL | The page is fetched from Google's servers and returned as plain text with its title, so an article can be leveled without a browser-side reader proxy that sites flag as a bot. Private and local addresses are refused; 60 requests per minute. | outbound requests (the shipped manifest) |

All three require the admin token: the deployment is reachable by anyone, so
without that gate it would be an open upload box.

**The manifest** (`appsscript.json`, see step 2):

```json
{
  "timeZone": "America/New_York",
  "dependencies": {
    "enabledAdvancedServices": [
      { "userSymbol": "Drive", "version": "v3", "serviceId": "drive" }
    ]
  },
  "exceptionLogging": "STACKDRIVER",
  "runtimeVersion": "V8",
  "webapp": {
    "access": "ANYONE_ANONYMOUS",
    "executeAs": "USER_DEPLOYING"
  },
  "oauthScopes": [
    "https://www.googleapis.com/auth/userinfo.email",
    "https://www.googleapis.com/auth/drive.file",
    "https://www.googleapis.com/auth/script.external_request"
  ]
}
```

**Google Forms is opt-in.** If approved, add
`"https://www.googleapis.com/auth/forms"` to `oauthScopes`, deploy a new
version and authorize it. Reconnect and check Forms availability. The
default settings request only owner email identity, `drive.file` and
external requests. A scope change may require fresh consent. Review the
settings and the owner account before approving. If you see `forms-scope`,
check the approved permission and the version of the deployed web app.

## What it stores

| Data | Where | Lifetime |
| --- | --- | --- |
| Live messages and session documents | Apps Script cache in **your** Google account | eligible for early eviction; requested expiry at most 45 min or 6 h |
| Live-session markers and random join secrets | Apps Script Properties in **your** Google account | absolute 6 h access window in v26; marker/cache cleanup on close, lookup or pruning, not a scheduled physical purge |
| Homework pack manifests and chunks | AlloFlow Class Mailbox folder in **your** Drive | until you delete them |
| Completed mailbox student submissions (JSON) | the same private Drive folder | until you delete them according to school policy |
| Optional admin recovery note | private Drive folder, only on explicit Full owner request | until replaced or deleted, stale after rotation |
| Documents you send to Drive (Docs, Slides, Sheets, PDFs, Forms) | a "Delivered documents" subfolder of the same folder | until you delete them |

No student accounts exist. A live QR carries a random **join-only secret**.
The mailbox exchanges it for a signed participant credential bound to one
random student id. Participants can send their own presence and activity
signals, read a privacy-filtered session view, and modify only their own
approved fields. The admin token is required for teacher broadcasts, complete
class state, ending sessions, and pack management; it is never placed in a QR.
Treat a QR like a classroom invitation and the admin token like a password.

**v26 live-session expiry:** redeploy the reviewed script before relying on the
absolute six-hour access limit. Cached secrets retain their original creation
deadline, and an eviction/reconnect cannot extend it by another six hours.
Malformed, future or expired durable markers cannot rewarm the cache. Normal
warm polling does not read Script Properties on every request. Use `end` or
`closeall` to close a live session; manually deleting a Script Property does
not instantly revoke an already validated cache envelope.

Ending a session does not delete Drive submissions or delivered documents.
`delpack` moves its located manifest, declared chunks and activity sidecars to
trash; it does not remove those other files or establish permanent deletion.
Use the [mailbox retention and deletion runbook](../../docs/audits/2026-10-24-school-district/mailbox-deletion-runbook.md)
for exact-scope review, holds, trash/permanent-deletion distinctions and an
offline evidence packet. Do not erase held or unreviewed records.

## School accounts and student privacy

Some Workspace districts disable "Anyone" access for Apps Script web apps.
If the **Who has access** dropdown has no "Anyone" option, ask school or
district IT whether this workflow can be approved. Do not bypass an
administrative control by moving student records to a personal account.

A Google account or Workspace for Education account does not by itself make a
workflow FERPA-compliant. The school remains responsible for approval,
legitimate educational purpose, access controls, required notices or consent,
and retention. Use codenames and avoid unnecessary student identifiers. See
the U.S. Department of Education student-privacy FAQ:
https://studentprivacy.ed.gov/frequently-asked-questions
## Your admin token (reconnecting from a new device)

Use the current **admin** value in **Project Settings → Script properties**.
It takes priority over the original script and any older connection file.
The public URL cannot issue or recover an administrator token.

Use **Remember** only on a trusted private device. Otherwise reconnect with
your current private file next time. The app and Packets read both previous
connection file formats and save `alloflow-mailbox-connection/1`. Verify a
restored file before relying on it. A device-storage warning means that you
should save a fresh private file. Forgetting a connection does not revoke
copies of the token that you saved elsewhere.

For Full, the owner can run `saveMailboxRecoveryNote` in the editor if
school policy permits a private Drive copy. Connecting and rotating do not
write or refresh it. To replace a lost or exposed token, first save returns
and end active sessions, then choose **Rotate token** in AlloFlow or run
`rotateMailboxOwnerToken` in the Full editor. Replace saved files and any
old Drive note. Do not delete the `admin` property.

## Live sessions are real-time when the network allows

Students first connect through the mailbox (poll every few seconds), then
AlloFlow automatically upgrades each student to a direct device-to-device
WebRTC channel using the mailbox only for the handshake. Upgraded students
get instant pushes and hand-raises; students whose network blocks
peer-to-peer stay on mailbox polling and everything still works, just a few
seconds slower. Participant and class-wide rate limits, bounded replay rings,
and retry guidance protect the teacher's Apps Script execution capacity.

## Capacity notes

Designed for classroom-scale testing. Each connected device makes two kinds of
request: a **message poll** (`recv`, carrying new pushes, hand-raises, and
signaling) and a **session-document poll** (`dget`, carrying roster, groups,
quiz, and poll state). For polling-only students and teachers, the message poll
runs about every 2.5 seconds active, stretching to 4 seconds after 2 minutes
idle, 30 seconds (students) / 15 seconds (teacher) after 10 minutes idle, and
parking at 60 seconds (students) / 15 seconds (teacher) while the tab is
hidden.

**WebRTC buys both latency and read quota.** The session-document watch list
(`ps`) rides along on every `recv` poll so the standalone `dget` pump stays
idle whenever `recv` fed docs within the piggyback window (4 seconds while
polling-only). As soon as a student's WebRTC data channel opens (`dc.onopen`),
the client immediately marks the session bridge `rtcOpen = true`, widens the
piggyback feed window to `1.4 × 20s` (28 seconds), and backs off the student's
`recv` safety-net poll to roughly 20 seconds (~3 reads/min). Because `recv`
arrives inside that 28-second window, upgraded students do **not** fall back to
1.8-second standalone `dget` polling: steady-state document updates ride on the
20-second `recv` safety net, while active teacher writes arrive immediately over
WebRTC as `sdocv` nudges (and contiguous resource-pointer advances apply locally
without an extra `dget` read). If the data channel closes or fails, the student
immediately clears `rtcOpen` and wakes fast 2.5-second mailbox polling so no
device stays stranded on the 20-second cadence.

Server-side ceilings, per rolling minute: **120 reads and 120 writes per
participant**, and **1,800 reads per session** across all devices and both poll
types. A class of 30 students mostly upgraded to WebRTC typically lands around
**120–300 steady-state reads per minute** (plus short jittered bursts when
nudged on interactive poll/quiz writes), well within the 1,800/min session
ceiling. A class of 30 kept entirely on mailbox polling uses roughly **740
reads per minute** (~41% of the per-session ceiling), with rate-limit backoff
starting past ~70 polling-only devices or earlier during simultaneous
interactive bursts (AlloFlow retries with the server's own `retryAfterMs`, so
the class degrades to slower updates rather than failing).

Google also limits **simultaneous** Apps Script executions per user, and quotas
can change; request rate is not the same as concurrency, and neither figure
above is a Google-published guarantee. Monitor the Apps Script **Executions**
dashboard during pilots and treat the numbers here as a starting estimate to
check against your own account.

Hosted packs are capped at ~8 MB and stored as individual download chunks.
Live messages cap at 90 KB; AlloFlow chunks larger resource pushes
automatically.

## Images in live sessions

Live packs include supported pictures in image resources, glossary and timeline
entries, visual panels (including animation frames), and quiz questions/choices.
The app packages these separately from the small session document and sends them
through the existing chunked mailbox and WebRTC paths. Hosted live packs retain
the same pictures for students who join later.

Large embedded PNG, JPEG, WebP and AVIF still pictures are resized for delivery
when possible, preserving the teacher's original. Animated GIFs are not flattened.
If an image cannot fit or uses an unsupported source, the teacher gets a warning
and the student sees that it was omitted. Ordinary resource images share a 5 MiB
character budget; the hosted pack limit still applies to the complete pack.
HTTPS images are checked on the student device; a browser-local blob URL cannot
be transferred to another device.

The Live Dashboard distinguishes **Images: awaiting device**, **Images loading**,
**Images loaded**, and **Images missing**. These receipts confirm that the images
loaded on the learner device, not that the learner looked at them. Students can
choose **Retry images** for failed downloads; teachers can resend and reassign
the resource with the learner's **Retry images** button. Pictures omitted from the
pack require the teacher to replace or resize them; an omission alone does not
show a retry button. Mixed failures explain both actions.

Mailbox **v23+** stores image counts in the participant's independent `imageDelivery`
receipt, preserving activity progress. Each receipt matches a resource and its
assignment nonce, so a previous assignment cannot appear loaded for a newer one.
Only bounded counts, a resource id, status and timestamps cross this channel.
Older deployments still transfer images and offer local student retry controls;
the teacher dashboard explains that independent image status needs a script update.

Transfers are acknowledged after successful decoding. Interrupted decoding can
retry automatically, while **Retry resource** restarts replay and hosted-pack
recovery without discarding already acknowledged transfers. Incomplete buffers
expire and automatic attempts are bounded so failures cannot loop indefinitely.

Earlier app builds stripped ordinary images before mailbox transfer. Reload the
updated teacher and student apps and share the resource again (or use **Share
full resource pack**). Image transfer fixes require the updated app. For independent
teacher image status, update the mailbox script to v23 and reconnect/self-test.

## Two-device smoke test (after deploying or updating the script)

1. Teacher: connect the mailbox, start a live session, scan the QR with a
   phone, pick a codename — the student should appear in the roster within a
   few seconds and gain the ⚡ badge within ~10–30 s on open networks.
2. Push a resource — it should appear on the phone; raise a hand on the
   phone — it should appear next to the codename.
3. With a v7 script: open a Quick Check or Live Poll from the Live Session
   Center — the question should reach the phone and the answer should come
   back to the teacher dashboard.
4. For a remembered main-app class with local storage, refresh the original
   teacher browser and verify that the class is available. Use a synthetic
   session. Keep the Packets Lite tab open while collecting real work.
5. **Lock the student phone for a minute, then wake it** — it should
   reconnect on its own within ~30 s, without any taps.

## Admin lifecycle and incident controls

AlloFlow masks the saved admin token by default. Use **Rotate token** when a
token may have been exposed; rotation invalidates the old token. Active
sessions must be closed first. **Close all sessions** removes every durable
session marker, causing participant requests to fail closed.

Before AlloFlow displays a new live QR, it opens the session, obtains a real
participant credential, and performs a privacy-filtered session read. A stale
script or broken permission deployment therefore fails on the teacher device
instead of producing a QR that students cannot use.

Apps Script cache is intentionally ephemeral: Google may evict entries before
their requested expiry. AlloFlow can re-seed teacher state after eviction and
uses a version precondition so a stale recovery cannot overwrite a document
that was already recreated. Very recent transient student activity can still
need resubmission after a cache eviction.

## Student submission behavior

**Full.** Student uploads require a signed live participant credential or a
hosted assignment capability. Only the teacher token permits listing and
reading saved submissions. Check the Submission Inbox or the private Drive
folder. Filter by assignment and use the older-results control in District
Console. If the index is incomplete, compare the files in Drive before
counting anyone as missing. Link expiry and closing a live session leave
saved submissions in place.

**Encrypted HTML homework.** Open the intended class and verify the Full
mailbox before hosting the assignment. When exporting, select the same
resources in the same order. Automatic return requires exactly one active
share for that mailbox, class, public key and assignment. If you change
classes or keys, refresh the preview before exporting. An older share with
no saved class association can still open, but it cannot supply an automatic
return address for a new export.

When there is no unique match, **Save my work** downloads an encrypted
file. Students also get a file if the mailbox does not confirm a saved
filename. Have them keep it and send it through the school's approved
channel. Use the matching class key to open it. If a receipt was lost,
check the inbox for a saved copy before counting the file twice.

**Lite.** Packets can collect temporary encrypted returns during class.
Save local files before leaving. Keep a student backup if the receipt is
missing or the teacher has not confirmed pickup. A connection file contains
a teacher credential, never the class keys or completed submissions.

## Lesson board retry compatibility

Lesson boards require mailbox v22 or later. This version checks each response
against the current retry window, so a delayed response from an earlier attempt
cannot replace a newer pending response. Existing classroom activity request
fields remain compatible. After replacing Code.gs, deploy a new Web App version
using the same URL and reconnect the mailbox in AlloFlow.

## Participant roster protection (revision 25)

Revision 25 checks whole roster replacements against the latest stored record
under the script lock. Students cannot remove or change teacher assignments or
unknown retained metadata. Compatible replacements preserve those fields exactly;
updated clients use individual join fields so a reconnect also preserves concurrent
teacher changes. Fixed metadata schemas reject inherited JavaScript property names.
Normal progress, reading preferences and optional student-field deletion remain
supported. See the [authorization validation record](../../docs/audits/2026-10-24-school-district/session-transport-authorization-followup.md).

The source and tests alone do not update an existing Google deployment. After a
reviewed release, update the owned Web App version and verify assignment followed
by reconnect on staging before classroom rollout.
