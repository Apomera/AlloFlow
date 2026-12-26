# Release Evidence Template

Copy this file for each externally shared release and name the copy with the release date or version. Replace every placeholder; do not publish an incomplete template as release evidence.

## Release identity

| Field | Value |
|---|---|
| Version | _Required_ |
| Git commit | _Required_ |
| Release date | _Required_ |
| Build/deployment tested | _Required_ |
| Evidence owner | _Required_ |

## Product scope

- Deployment modes included: _Required_
- AI providers included: _Required_
- Teacher workflows included: _Required_
- Student workflows included: _Required_
- Export formats included: _Required_
- Explicit exclusions: _Required_

## Automated evidence

Use the [release candidate workflow](../.github/workflows/release-candidate.yml) for a signed Pages candidate. It checks the latest successful attempts for the exact source commit before building. The [candidate verifier](../dev-tools/security_release_candidate.cjs) also checks each required job, shard and artifact. Record the run links below. A local test run alone cannot establish those results.

The legacy `deploy.sh` can publish from `main` before CI finishes. It refuses development branches. Check branch rules and any automatic publishing connections separately before promotion. The stable status for the blocking jobs in `verify` is **AlloFlow verification**.

| Check | Command / workflow | Result | Artifact or run link |
|---|---|---|---|
| Documentation accuracy and links | `npm run audit:docs` | Not run | |
| Promotional-site integrity | `npm run audit:promo` | Not run | |
| Registry and build checks | `npm run verify:gate` | Not run | |
| Local security scanners | `npm run verify:security` | Not run | |
| Blocking jobs for the release commit, including all eight unit shards | `verify` → `AlloFlow verification` | Not run | |
| Security and dependency checks for the same commit | `security-safeguards` → both jobs | Not run | |
| Exact commit and latest successful CI attempts | `node dev-tools/security_release_candidate.cjs check-ci --sha=<40-character-commit>` | Not run | |
| Unit tests | `npm test` | Not run | |
| Accessibility source audit | `npm run audit:a11y` | Not run | |
| Accessibility runtime audit | `npm run audit:a11y:runtime -- <tested URL>` | Not run | |
| PDF structure and independent validation | Relevant CI jobs and veraPDF evidence | Not run | |

## Manual accessibility evidence

Complete [the manual accessibility test plan](accessibility-manual-test-plan.md) and link the dated results here. Identify assistive-technology versions and record Fail, Blocked, and Not tested outcomes explicitly.

## Privacy, security, and deployment review

- Data flows verified for each tested deployment: _Required_
- Provider terms and quotas checked on: _Required_
- District-controlled storage, retention, and access assumptions: _Required_
- Security checks and known findings: _Required_
- FERPA/COPPA statement reviewed as deployment-dependent: _Required_

## Known limitations and unresolved issues

List each limitation with severity, affected users, workaround, issue link, and planned disposition. A missing test result is a limitation, not evidence of a pass.

## Approval

| Role | Name | Date | Decision |
|---|---|---|---|
| Engineering | | | Pending |
| Accessibility reviewer | | | Pending |
| Product / clinical reviewer | | | Pending |

This record describes only the named release, build, environments, and workflows. It is not a blanket certification of every configuration or generated output.
