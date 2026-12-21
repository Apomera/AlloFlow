# Day-2 Turnkey Accessibility Intake Workflow

> **Honesty notice:** Automated heuristics and validators never certify legal WCAG, Section 508, Title VI, or ADA Title II conformance. Every public document stays blocked from publish readiness until all three human sign-off stages complete with zero stale derived artifacts.

## 1. One-Command Workflow (Non-Technical Staff)

1. Drop newly posted **public** files (`.pdf`, `.docx`, `.html`, `.md` — **zero student or private records**) into `<workspace>/inbox/`.
2. Run one command:

```powershell
node dev-tools/day2_drop_run.cjs --root C:\path\to\day2-queue
```

This single command automatically:
1. Initializes the workspace folders (`inbox/`, `drafts/`, `approved/`, `rejected/`, `archive_on_request/`) if missing.
2. Scans `inbox/` with SHA-256 deduplication and symlink/path-traversal protection (originals in `inbox/` are **never** deleted).
3. Applies deterministic triage (`T1_ACTIVE_VITAL` through `ARCHIVE_EXEMPT_35_201`) and fail-closed gates (`NEEDS_HUMAN_QA`, `REQUIRES_RE_EXTRACTION`, `OCR_PENDING`).
4. Detects changed HTML sources and flags stale derived outputs (`taggedPdf`, `audioMp3`, `brf`, `epub`).
5. Renders **`REVIEW_QUEUE.html`** (WCAG 2.2 AA, CSP-locked, `noindex, nofollow`) and formula-safe **`CMS_PUBLISH_MANIFEST.csv`**.
6. Prints plain-English next steps.

## 2. Three-Stage Role-Gated Sign-Off (`drafter` → `reviewer` → `legal_approver`)

Every approval progresses strictly in order:

```powershell
# 1. Drafter prepares and confirms source extraction
node dev-tools/day2_intake_cli.cjs decide --root .\day2-queue --id doc-<hash12> --stage drafter --decision approved --reviewer "Alex Smith" --role "Comms Staff"

# 2. Reviewer completes AT + accuracy rubric (blocked until drafter approves)
node dev-tools/day2_intake_cli.cjs decide --root .\day2-queue --id doc-<hash12> --stage reviewer --decision approved --reviewer "Jordan Lee" --role "AT Specialist"

# 3. Legal Approver authorizes publication (blocked until drafter+reviewer approve AND zero stale artifacts exist)
node dev-tools/day2_intake_cli.cjs decide --root .\day2-queue --id doc-<hash12> --stage legal_approver --decision approved --reviewer "Morgan Patel" --role "District Counsel"
```

## 3. Stale Derived-Artifact Invalidation

Whenever a reviewed HTML file's SHA-256 changes after a wording edit, run:

```powershell
node dev-tools/day2_intake_cli.cjs stale-check --root .\day2-queue
```

Any derived `taggedPdf`, `audioMp3`, `brf`, or `epub` tied to the older HTML hash is automatically marked **`STALE_REGENERATION_REQUIRED`**, any prior `legal_approver` sign-off reverts to **`NEEDS_RE_APPROVAL`**, and a red badge appears in `REVIEW_QUEUE.html` and `CMS_PUBLISH_MANIFEST.csv` until the artifact is regenerated and re-approved.

## 4. Auditability & Privacy-Safe Logging

- **`audit_log.jsonl`** — append-only, tamper-evident SHA-256 hash chain recording `{ seq, ts, docId, stage, actor, role, decision, prevGate, nextGate, contentSha256, prevEntrySha256, entrySha256 }` (zero student PII). Verify anytime with:
  ```powershell
  node dev-tools/day2_intake_cli.cjs verify-log --root .\day2-queue
  ```
- **`privacy_safe_errors.jsonl`** — records **only** `{ ts, stage, errorCode, sha256Prefix, byteLength, recoverable }` (strips paths, filenames, URLs, and document text).

## 5. Connector Boundary

- **Offline today (zero credentials):** folder-backed intake, SHA-256 dedup, fail-closed gates, 3-stage sign-off, stale-artifact invalidation, `audit_log.jsonl`, `privacy_safe_errors.jsonl`, `REVIEW_QUEUE.html`, and formula-safe `CMS_PUBLISH_MANIFEST.csv`.
- **Requires institution credentials later:** live Finalsite Resource Manager API uploads, WordPress REST/OAuth uploads, Squarespace API publishing, and Google Drive / SharePoint webhook triggers.
