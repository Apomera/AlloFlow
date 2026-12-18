# Code Signing Policy

Free code signing provided by [SignPath.io](https://signpath.io/), certificate by [SignPath Foundation](https://signpath.org/).

## Purpose & Scope

This policy governs code signing for official **AlloFlow Desktop** Windows installers and binaries published from the canonical repository [github.com/Apomera/AlloFlow](https://github.com/Apomera/AlloFlow).

- **Signed artifacts:** Only official Windows desktop release binaries (`AlloFlow-Desktop-*-setup.exe` and architecture-specific x64/ARM64 installers) built directly from this repository on GitHub-hosted runners via [`.github/workflows/desktop-release.yml`](./.github/workflows/desktop-release.yml) on tagged releases (`desktop-v*`).
- **Build provenance:** Unsigned pull-request builds, local developer builds, and third-party forks are never signed with the project certificate.
- **License & open-source compliance:** AlloFlow software is distributed under the OSI-approved **GNU AGPL v3 (`AGPL-3.0-or-later`)** license ([LICENSE](./LICENSE)) with no commercial dual-licensing and no proprietary code components published by the maintainer.

## Team Roles

All team members with commit, review, or signing-approval privileges are required to use Two-Factor Authentication (2FA) on both GitHub and SignPath.

| Role | GitHub Account(s) | Responsibility |
|---|---|---|
| **Committer / Author** | `@Apomera` (Aaron Pomeranz, PsyD) | Authors and maintains source code and release workflows in `Apomera/AlloFlow`. |
| **Reviewer** | `@Apomera` | Reviews external pull requests, dependency audits, and release validation runs before tagging. |
| **Approver** | `@Apomera` | Explicitly reviews and approves each release signing request in SignPath before a signed Windows release is published. |

## Verification & Release Gates

Before any release signing request is approved:

1. Automated desktop verification (`npm run verify:release`), dependency audit (`npm audit --audit-level=high`), packaged layout verification, and installer checksums must pass in `.github/workflows/desktop-release.yml` on GitHub-hosted runners.
2. Release artifacts are uploaded as GitHub Actions workflow artifacts for origin verification by SignPath.
3. SHA-256 checksums (`SHA256SUMS-windows.txt`) are published alongside signed installers on GitHub Releases.

## Privacy Policy

**AlloFlow Desktop is local-first and does not collect analytics, usage telemetry, or student records.**

- When run with the built-in local AI engine (`alloflow-local`), Ollama, LM Studio, or LocalAI, plus on-device voices (Kokoro/Piper) and local Whisper speech recognition, **no user or student data leaves the device**.
- Network transmission occurs only when a user explicitly configures a cloud AI provider (such as Gemini, OpenAI, or Claude), opts into a teacher-controlled Live Classroom Session (Direct WebRTC P2P, user-owned Google Apps Script Class Mailbox, or user-owned Firebase), checks for desktop updates via `electron-updater` (manual opt-in, never auto-installed), or submits an optional feedback/error report.
- Full privacy documentation:
  - [Privacy Policy](https://apomera.github.io/AlloFlow/privacy.html) ([`privacy.html`](./privacy.html))
  - [Privacy Architecture](https://apomera.github.io/AlloFlow/privacy-architecture.html) ([`privacy-architecture.html`](./privacy-architecture.html))
  - [Data Privacy Posture](./docs/DATA_PRIVACY_POSTURE.md)

## Contact & Security Reporting

For questions about this policy, signed releases, or security concerns, open an issue at [github.com/Apomera/AlloFlow/issues](https://github.com/Apomera/AlloFlow/issues) or follow the project's security guidance in the repository.
