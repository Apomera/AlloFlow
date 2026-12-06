'use strict';

// Study Layers for HashiCorp Certified: Terraform Associate (003) (`hashicorp-terraform-foundation-pilot`):
// 4 quickReference, 30 glossary, 6 playbooks, 4 unique unscored Terraform workshops,
// 20 source-reviewed-editorial-pass flashcards (back >= 80c), 4 memoryAids,
// 20 topicDiagnosticRoutes, 10 studySessionPlans, 4 spacedReviewPlans,
// 4 unitReviewRoutes, 3 reviewLadders, 3 practiceForms.

const { TF_UNITS, TF_TOPICS } = require('./hashicorp_terraform_blueprint.cjs');

function buildTerraformStudyLayers({ items, chapters }) {
  const byTopic = (tid) => items.filter((it) => it.topicId === tid).map((it) => it.id);

  const quickReference = [
    {
      id: 'tf-qr-01',
      unitId: TF_UNITS[0].id,
      title: 'D1 Quick Reference: Core CLI Lifecycle, Version Constraints, Graph Ordering & Meta-Arguments',
      formulas: [
        'Core Workflow: init -> fmt (-check -recursive) -> validate (offline) -> plan (-out=tfplan) -> apply tfplan -> destroy',
        'Detailed Exit Codes (plan -detailed-exitcode): 0 = No Changes | 1 = Error | 2 = Changes Present',
        'Pessimistic Version Operator: ~> X.Y matches >= X.Y.0, < (X+1).0.0 | ~> X.Y.Z matches >= X.Y.Z, < X.(Y+1).0',
        'Parallelism Waves: ceil(independentResources / parallelism) [Default -parallelism=10]',
        'Meta-Arguments: count = int [0 to N-1] | for_each = map or toset(list) ["key"] (Cannot mix both in 1 block)',
      ],
      decisionRules: [
        'Commit `.terraform.lock.hcl` to Git; add `.terraform/` plugin binaries to `.gitignore`; upgrade deliberately with `terraform init -upgrade`.',
        'Prefer implicit attribute references for graph ordering; reserve `depends_on = [...]` strictly for hidden side-effect dependencies (IAM attachments, NAT gateways).',
        'Use `for_each` over `count` for named/removable collections; treat `local-exec`/`remote-exec` provisioners strictly as a last resort.',
      ],
      cautions: [
        '`terraform validate` requires `terraform init` first to download provider schemas, yet does NOT require cloud credentials or API access.',
        '`lifecycle { prevent_destroy = true }` does NOT stop deletion if the resource block itself is removed from HCL.',
      ],
    },
    {
      id: 'tf-qr-02',
      unitId: TF_UNITS[1].id,
      title: 'D2 Quick Reference: State Architecture, Remote Backends, Locking, Refactoring & Drift',
      formulas: [
        'State Core Functions: 1) Real-world ID mapping | 2) Dependency metadata | 3) Attribute caching (-refresh=false) | 4) Team sync',
        'State Integrity Guards: serial (increments +1 every write) + lineage (unique state history UUID)',
        'Backend Migration: terraform init -migrate-state (copy existing) | terraform init -reconfigure (ignore existing)',
        'Modern Drift & Replace: -refresh-only (replaces deprecated refresh) | -replace="<addr>" (replaces deprecated taint)',
        'TF_LOG Verbosity (Most -> Least): TRACE > DEBUG > INFO > WARN > ERROR (+ TF_LOG_PATH=<file>)',
      ],
      decisionRules: [
        'Never interpolate `var.` or `local.` inside `backend "..." {}`; supply omitted parameters via `terraform init -backend-config=env.tfbackend`.',
        'Refactor safely in Git using `moved {}` (rename/modularize), `removed { lifecycle { destroy = false } }` (untrack), and `import {}` + `-generate-config-out`.',
        'Verify zero active CI or teammate applies exist before running `terraform force-unlock <LOCK_ID>`.',
      ],
      cautions: [
        '`sensitive = true` masks CLI terminal output ONLY—resource secrets are STILL stored in plaintext inside `terraform.tfstate`.',
        '`terraform state rm` removes a resource from state ONLY while leaving the real cloud object running intact.',
      ],
    },
    {
      id: 'tf-qr-03',
      unitId: TF_UNITS[2].id,
      title: 'D3 Quick Reference: Module Scope, 6-Tier Variable Precedence, Expressions & Built-in Functions',
      formulas: [
        'Variable Precedence (Low -> High): 1.default < 2.TF_VAR_ < 3.terraform.tfvars < 4.terraform.tfvars.json < 5.*.auto.tfvars < 6.-var / -var-file (last wins)',
        'CIDR Subnet Split: cidrsubnet(prefix, newbits, netnum) -> newMask = oldMask + newbits | totalSubnets = 2^newbits (0-indexed)',
        'CIDR Host Offset: cidrhost(prefix, hostnum) -> positive counts from network start | negative counts back from broadcast (-2 = last usable)',
        'Module Addressing: Public = <NS>/<NAME>/<PROV> | Private = <HOST>/<NS>/<NAME>/<PROV> | Local = ./path (NO version arg)',
        'HCL Comprehensions: [for x in list : ...] -> list | {for k,v in map : k => v...} -> grouped map | values(for_each_res)[*].id',
      ],
      decisionRules: [
        'Use `map(T)` for uniform value types with arbitrary keys and `object({...})` for fixed schemas with mixed field types.',
        'Use `can(expr)` inside `validation` blocks (returns bool), `try(a, b)` for fallback values, `templatefile()` for rendered templates, and `terraform console` for live tests.',
        'Use `dynamic "<block>"` exclusively for repeatable nested blocks (like `ingress`), never for top-level resources.',
      ],
      cautions: [
        '`TF_VAR_` environment variables rank LOWER than `terraform.tfvars`, `*.auto.tfvars`, and CLI flags.',
        'A plain `prod.tfvars` file (without `.auto.tfvars`) is NEVER autoloaded; pass `-var-file=prod.tfvars` explicitly.',
      ],
    },
    {
      id: 'tf-qr-04',
      unitId: TF_UNITS[3].id,
      title: 'D4 Quick Reference: CLI vs HCP Workspaces, Execution Modes, Policy-as-Code & OIDC Security',
      formulas: [
        'HCP Run Pipeline Order: 1.Plan -> 2.Cost Estimation -> 3.Policy Check (Sentinel / OPA) -> 4.Apply',
        'Sentinel Enforcement Levels: advisory (warn) | soft-mandatory (authorized override) | hard-mandatory (zero override)',
        'OPA (Rego) Enforcement Levels: advisory (warn) | mandatory (zero override)',
        'HCP Variable Precedence: Workspace Variable > Project Variable Set > Global Variable Set',
        'Run Triggers Limit: Up to 20 upstream producer source workspaces per downstream consumer workspace',
      ],
      decisionRules: [
        'Choose Execution Mode: Remote (managed HCP + full governance), Agent (private VPC/on-prem outbound HTTPS + full governance), Local (state storage only, no policy/cost).',
        'Publish Private Registry VCS modules as `terraform-<PROVIDER>-<NAME>` with semantic version tags (`v1.2.0`).',
        'Eliminate static IAM keys with HCP Dynamic Provider Credentials (OIDC) using separate read-only Plan and scoped Apply roles (or Vault dynamic leases).',
      ],
      cautions: [
        'The CLI `default` workspace can NEVER be deleted, and CLI workspaces share one backend/credentials (use HCP Workspaces for strict prod/dev isolation).',
        'Speculative plans triggered by Pull Requests are read-only previews that NEVER lock state and can NEVER be applied.',
      ],
    },
  ];

  const glossary = [
    { term: 'Declarative IaC', definition: 'Infrastructure authoring paradigm specifying the desired target end state in HCL while Terraform Core automatically derives the idempotent create/update/destroy execution plan.', unitId: TF_UNITS[0].id },
    { term: 'terraform init', definition: 'Idempotent initialization command that configures the state backend, downloads required provider plugins and child modules, and writes or verifies `.terraform.lock.hcl`.', unitId: TF_UNITS[0].id },
    { term: 'terraform validate', definition: 'Offline static check verifying HCL syntax, attribute types, and internal references using locally installed provider schemas without calling remote cloud APIs.', unitId: TF_UNITS[0].id },
    { term: 'Saved Execution Plan (-out)', definition: 'Immutable binary plan artifact produced by `terraform plan -out=tfplan` and executed verbatim by `terraform apply tfplan` without re-prompting or drift.', unitId: TF_UNITS[0].id },
    { term: 'Pessimistic Version Constraint (~>)', definition: 'Semantic version operator allowing only the rightmost specified version digit to increment (`~> 1.2` allows `1.x`; `~> 1.2.3` allows `1.2.x`).', unitId: TF_UNITS[0].id },
    { term: 'Dependency Lock File (.terraform.lock.hcl)', definition: 'Git-committed HCL manifest recording exact selected provider versions and SHA-256 package hashes to enforce deterministic builds across teams and CI.', unitId: TF_UNITS[0].id },
    { term: 'Data Source', definition: 'Read-only HCL block (`data "<type>" "<name>"`) that queries existing infrastructure attributes from a provider without managing its lifecycle.', unitId: TF_UNITS[0].id },
    { term: 'Provider Alias', definition: 'Named alternate provider configuration (`alias = "west"`) passed via `provider = aws.west` to deploy resources across multiple regions or cloud accounts.', unitId: TF_UNITS[0].id },
    { term: 'for_each Meta-Argument', definition: 'Resource or module scaling meta-argument iterating over a map or set of strings so instances receive stable string-keyed addresses unaffected by middle removals.', unitId: TF_UNITS[0].id },
    { term: 'lifecycle create_before_destroy', definition: 'Resource lifecycle rule instructing Terraform to provision a replacement object before destroying the existing one to minimize service disruption.', unitId: TF_UNITS[0].id },
    { term: 'terraform.tfstate', definition: 'JSON state file mapping HCL resource addresses to real-world cloud IDs, storing destroy-order dependency metadata, and caching attributes for performance.', unitId: TF_UNITS[1].id },
    { term: 'State Lineage & Serial', definition: 'Integrity fields inside state JSON where `lineage` is a unique state-history UUID and `serial` increments monotonically on every state write.', unitId: TF_UNITS[1].id },
    { term: 'Partial Backend Configuration', definition: 'Pattern omitting sensitive or per-environment backend settings from HCL and injecting them via `terraform init -backend-config=...` because backends forbid variable interpolation.', unitId: TF_UNITS[1].id },
    { term: 'State Locking & force-unlock', definition: 'Automatic remote backend concurrency guard preventing simultaneous state writes; stale locks from crashed runs are cleared with `terraform force-unlock <LOCK_ID>` once idle.', unitId: TF_UNITS[1].id },
    { term: 'moved Block', definition: 'Declarative, version-controlled refactoring block (`moved { from = ... to = ... }`) that renames or modularizes resources cleanly inside normal `plan`/`apply` runs without recreation.', unitId: TF_UNITS[1].id },
    { term: 'removed Block', definition: 'Declarative block (`removed { from = ... lifecycle { destroy = false } }`) instructing Terraform to stop tracking a resource in state while leaving real infrastructure intact.', unitId: TF_UNITS[1].id },
    { term: 'Declarative import Block', definition: 'Version-controlled HCL block (`import { to = ... id = ... }`) that previews adopting existing infrastructure during `plan` and pairs with `-generate-config-out` to scaffold HCL.', unitId: TF_UNITS[1].id },
    { term: '-refresh-only Mode', definition: 'Safe `plan`/`apply` mode replacing deprecated `terraform refresh` to preview and reconcile external infrastructure drift into state without changing cloud resources.', unitId: TF_UNITS[1].id },
    { term: '-replace Flag', definition: 'Planning flag (`terraform apply -replace="<addr>"`) replacing deprecated `terraform taint` to force recreation of a specific resource safely within a reviewed plan.', unitId: TF_UNITS[1].id },
    { term: 'TF_LOG & TF_LOG_PATH', definition: 'Diagnostic environment variables enabling Terraform Core and provider logging (`TRACE` most verbose down to `ERROR`) and persisting output to a log file.', unitId: TF_UNITS[1].id },
    { term: 'Root vs. Child Module', definition: 'The root module is the active working directory; child modules are encapsulated reusable directories or Registry packages invoked via `module {}` blocks exposing values solely via `output` blocks.', unitId: TF_UNITS[2].id },
    { term: 'Variable Definition Precedence', definition: 'Strict 6-tier override ladder from lowest (`default`, `TF_VAR_`, `terraform.tfvars`, `terraform.tfvars.json`, `*.auto.tfvars`) to highest (`-var`/`-var-file`, last CLI flag wins).', unitId: TF_UNITS[2].id },
    { term: 'Splat Operator ([*])', definition: 'Concise HCL projection extracting an attribute across all elements of a list (`aws_instance.web[*].id`); `for_each` resource maps must first be wrapped with `values()`.', unitId: TF_UNITS[2].id },
    { term: 'dynamic Block', definition: 'HCL construct iterating over a collection with `for_each` to generate repeatable nested blocks (such as `ingress` rules) inside a single resource or data source.', unitId: TF_UNITS[2].id },
    { term: 'cidrsubnet & cidrhost', definition: 'Built-in IP networking functions where `cidrsubnet(prefix, newbits, netnum)` carves `2^newbits` equal sub-blocks and `cidrhost(prefix, hostnum)` returns a specific host IP.', unitId: TF_UNITS[2].id },
    { term: 'CLI vs. HCP Workspaces', definition: 'CLI workspaces manage multiple state files sharing one backend (`default` undeletable); HCP Terraform workspaces provide isolated encrypted state, variables, OIDC creds, RBAC, and run logs.', unitId: TF_UNITS[3].id },
    { term: 'HCP Execution Modes', definition: 'Per-workspace runtime settings: `Remote` (managed HCP workers), `Local` (state backend only, no policy/cost checks), and `Agent` (self-hosted outbound HTTPS polling inside private networks).', unitId: TF_UNITS[3].id },
    { term: 'Speculative Plan', definition: 'Read-only HCP Terraform plan preview triggered by VCS pull requests or CLI `plan` that displays diffs without locking state and can never be applied.', unitId: TF_UNITS[3].id },
    { term: 'Sentinel & OPA Policy-as-Code', definition: 'Post-plan, pre-apply compliance guardrails supporting Sentinel (`advisory`, `soft-mandatory`, `hard-mandatory`) and OPA Rego (`advisory`, `mandatory`) alongside Cost Estimation.', unitId: TF_UNITS[3].id },
    { term: 'Dynamic Provider Credentials (OIDC)', definition: 'Zero-static-secret HCP Terraform authentication issuing short-lived signed JWT tokens per run phase exchanged with AWS, Azure, GCP, or Vault for ephemeral least-privilege credentials.', unitId: TF_UNITS[3].id },
  ];

  const misconceptionRemediationPlaybooks = [
    {
      id: 'tf-pb-01',
      unitId: TF_UNITS[0].id,
      title: 'Fixing Version Constraint (~>) Misreads, Lockfile Gitignore Bugs & count vs. for_each Traps',
      misconception: 'Assuming `~> 1.2.3` allows `1.3.0`, adding `.terraform.lock.hcl` to `.gitignore`, or passing a raw `list(string)` to `for_each` without `toset()`.',
      remediationSteps: [
        'Count segments after `~>`: two digits (`~> 1.2`) lock major `1` and allow minor bumps (`< 2.0.0`); three digits (`~> 1.2.3`) lock `1.2` and allow patch bumps only (`< 1.3.0`).',
        'Commit `.terraform.lock.hcl` to Git while ignoring `.terraform/`; run `terraform init -upgrade` for intentional upgrades and `terraform providers lock -platform=...` for cross-OS hashes.',
        'Switch removable collections from `count` to `for_each` (wrapping lists with `toset(...)`), and never mix `count` and `for_each` in the same block.',
      ],
      practiceItemIds: [...byTopic('1.3').slice(0, 2), ...byTopic('1.4').slice(0, 2), ...byTopic('1.5').slice(0, 2)],
    },
    {
      id: 'tf-pb-02',
      unitId: TF_UNITS[1].id,
      title: 'Eliminating Plaintext Secret Assumptions, Backend Variable Errors & State Refactoring Mistakes',
      misconception: 'Thinking `sensitive = true` encrypts `terraform.tfstate`, interpolating `var.` inside `backend "s3"`, or expecting `terraform state rm` to destroy real cloud objects.',
      remediationSteps: [
        'Remember `sensitive = true` only masks CLI output—protect state with encrypted remote backends (TLS + KMS/SSE), strict IAM, and `.gitignore` for local state.',
        'Keep `backend` blocks free of `var.`/`local.` references; inject environment-specific keys via `terraform init -backend-config=env.tfbackend` and copy existing state using `-migrate-state`.',
        'Use declarative `moved {}`, `removed { lifecycle { destroy = false } }`, and `import {}` (`-generate-config-out`) instead of hand-editing `terraform.tfstate`.',
      ],
      practiceItemIds: [...byTopic('2.2').slice(0, 2), ...byTopic('2.3').slice(0, 2), ...byTopic('2.4').slice(0, 2)],
    },
    {
      id: 'tf-pb-03',
      unitId: TF_UNITS[1].id,
      title: 'Replacing Deprecated refresh/taint Commands & Debugging Efficiently with TF_LOG',
      misconception: 'Running `terraform refresh` or `terraform taint` in shared pipelines, setting `TF_LOG_PATH` without `TF_LOG`, or thinking `DEBUG` is more verbose than `TRACE`.',
      remediationSteps: [
        'Use `terraform plan -refresh-only` and `terraform apply -refresh-only` to review drift before updating state safely without changing cloud infrastructure.',
        'Use `terraform apply -replace="<addr>"` instead of `terraform taint` so forced replacement stays scoped to one reviewed plan without mutating shared state prematurely.',
        'Export `TF_LOG=TRACE` (highest verbosity above `DEBUG`, `INFO`, `WARN`, `ERROR`) paired with `TF_LOG_PATH=./tf.log` to capture full Core and provider RPC diagnostics.',
      ],
      practiceItemIds: [...byTopic('2.1').slice(0, 2), ...byTopic('2.5').slice(0, 4)],
    },
    {
      id: 'tf-pb-04',
      unitId: TF_UNITS[2].id,
      title: 'Mastering the 6-Tier Variable Precedence Ladder & Module Encapsulation Rules',
      misconception: 'Ranking `TF_VAR_` above `terraform.tfvars`, expecting `prod.tfvars` to autoload without `.auto.tfvars`, or trying to pin `version` on a local `./modules/` source.',
      remediationSteps: [
        'Apply the exact precedence order: `default` < `TF_VAR_` < `terraform.tfvars` < `terraform.tfvars.json` < `*.auto.tfvars` (lexical) < `-var`/`-var-file` (last CLI flag wins).',
        'Pass `-var-file=prod.tfvars` explicitly for non-auto `.tfvars` files, and remember `locals` cannot be overridden externally.',
        'Expose child module values strictly through child `output` blocks (`module.<name>.<out>`), and omit `version` on local `./` or parent-relative module sources.',
      ],
      practiceItemIds: [...byTopic('3.1').slice(0, 2), ...byTopic('3.2').slice(0, 2), ...byTopic('3.3').slice(0, 2)],
    },
    {
      id: 'tf-pb-05',
      unitId: TF_UNITS[2].id,
      title: 'Solving cidrsubnet/cidrhost Math, Splat on for_each Maps & dynamic Block Pitfalls',
      misconception: 'Passing the target mask `24` as `newbits` in `cidrsubnet`, running `[*]` directly on a `for_each` resource map, or calling `file()` expecting variable interpolation.',
      remediationSteps: [
        'Compute `cidrsubnet(prefix, newbits, netnum)` with `newMask = oldMask + newbits` and `2^newbits` zero-indexed sub-blocks; verify live expressions in `terraform console`.',
        'Wrap `for_each` resource maps with `values(res)[*].id` before splatting, and use `dynamic` strictly for nested blocks (`ingress`), never top-level resources.',
        'Use `templatefile(path, vars)` for rendered templates, `can()` for boolean validation rules, `try()` for fallback values, and remember `merge()` lets later maps win.',
      ],
      practiceItemIds: [...byTopic('3.4').slice(0, 3), ...byTopic('3.5').slice(0, 3)],
    },
    {
      id: 'tf-pb-06',
      unitId: TF_UNITS[3].id,
      title: 'Separating CLI vs. HCP Workspaces, Policy Enforcement Timing & OIDC Dynamic Credentials',
      misconception: 'Expecting Sentinel/OPA to run in Local execution mode or before `plan`, assuming Owners can override `hard-mandatory` rules, or opening inbound ports for HCP Agents.',
      remediationSteps: [
        'Use HCP Workspaces (not CLI workspaces) for prod/dev separation; choose `Agent` mode (outbound HTTPS polling) for private networks and `Remote` for public cloud governance.',
        'Remember run order `Plan -> Cost Estimation -> Sentinel/OPA -> Apply`: `soft-mandatory` allows authorized override, `hard-mandatory` and OPA `mandatory` permit zero overrides.',
        'Replace static IAM keys with OIDC Dynamic Provider Credentials (separate Plan/Apply roles) or Vault leases, and remember workspace variables override Variable Sets.',
      ],
      practiceItemIds: [...byTopic('4.1').slice(0, 1), ...byTopic('4.2').slice(0, 1), ...byTopic('4.3').slice(0, 1), ...byTopic('4.4').slice(0, 2), ...byTopic('4.5').slice(0, 1)],
    },
  ];

  const constructedResponseWorkshops = [
    {
      id: 'tf-ws-01-ci-workflow-providers-meta-design',
      title: 'Workshop 1: Multi-Region Provider Architecture, Lockfile Discipline, Saved Plans & for_each Migration',
      chapterId: 'tf-ch-01',
      unitId: TF_UNITS[0].id,
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 15,
      prompt: 'A platform team is standardizing an AWS multi-region web stack (`us-east-1` primary + `us-west-2` disaster recovery) using Terraform CLI in CI/CD. Review their requirements: (1) enforce exact formatting, offline validation, and immutable reviewed plan execution without drift between approval and deployment; (2) pin the `hashicorp/aws` provider to allow minor upgrades in the `5.x` line starting at `5.40` while blocking `6.0.0`, and keep Linux CI runners and macOS laptops aligned on cryptographic plugin hashes; (3) deploy an S3 replication bucket into `us-west-2` using a provider alias; and (4) replace a fragile `count`-based list of 4 subnets with `for_each` plus zero-downtime certificate replacement (`create_before_destroy`) without using `remote-exec` provisioners. Draft the complete engineering plan.',
      stimulus: 'CI saved plan + fmt/validate | hashicorp/aws ~> 5.40 + cross-OS lockfile | us-west-2 provider alias | for_each + create_before_destroy.',
      taskParts: [
        'Specify the exact CI pipeline CLI sequence (`fmt`, `init`, `validate`, `plan -out`, `apply`) and explain why binary plan artifacts must never be committed to Git.',
        'Write the `required_providers` constraint matching `>= 5.40.0, < 6.0.0`, contrast `.terraform.lock.hcl` vs. `.terraform/`, and explain cross-platform lockfile generation.',
        'Detail the `us-west-2` provider alias syntax, explain how `for_each` prevents cascading deletion when removing a middle subnet, and specify the `lifecycle` block for zero-downtime TLS swaps.',
      ],
      planningFrame: [
        { step: '1. CI Workflow & Saved Plans', guidance: 'Run `terraform fmt -check -recursive`, `terraform init`, `terraform validate` (offline schema check), and `terraform plan -out=release.tfplan` (optionally with `-detailed-exitcode` where `2` signals pending changes). After human approval, run `terraform apply release.tfplan` so Terraform applies the exact reviewed diff with no re-prompting. Treat `release.tfplan` as an ephemeral encrypted CI artifact (never commit to Git because plans may hold plaintext sensitive values).' },
        { step: '2. Provider Pinning & Lockfile', guidance: 'Set `source = "hashicorp/aws"` and `version = "~> 5.40"` inside `terraform { required_providers { ... } }` (2 segments -> allows `5.40.x` through `5.99.x`, blocks `6.0.0`). Commit `.terraform.lock.hcl` to Git while keeping `.terraform/` in `.gitignore`. Run `terraform providers lock -platform=linux_amd64 -platform=darwin_arm64` so both macOS and Linux CI checksums pass, and upgrade intentionally with `terraform init -upgrade`.' },
        { step: '3. Alias, for_each & Lifecycle', guidance: 'Define `provider "aws" { alias = "west" region = "us-west-2" }` and attach `provider = aws.west` (unquoted) on the DR S3 bucket. Convert `count` to `for_each = toset(var.subnet_names)` (or a map) so deleting one middle subnet destroys ONLY that key instead of shifting numeric indices. Add `lifecycle { create_before_destroy = true }` on the ACM certificate and use cloud-init/Packer instead of `remote-exec` provisioners.' },
      ],
      sampleOutline: [
        'Deterministic CI Pipeline: Enforce style with `terraform fmt -check -recursive`, initialize with `terraform init`, validate offline with `terraform validate`, and freeze the reviewed diff via `terraform plan -out=release.tfplan`. During the deploy stage, run `terraform apply release.tfplan` so the exact planned operations execute without drift or interactive prompts, keeping the binary plan file out of Git.',
        'Provider Versioning & Cross-OS Lockfile: Declare `hashicorp/aws` with `version = "~> 5.40"` (matching `>= 5.40.0, < 6.0.0`). Commit `.terraform.lock.hcl` to Git and exclude `.terraform/` in `.gitignore`. Populate multi-OS hashes with `terraform providers lock -platform=linux_amd64 -platform=darwin_arm64`, and perform deliberate upgrades exclusively with `terraform init -upgrade`.',
        'Multi-Region Alias, Stable for_each & Lifecycle: Add `provider "aws" { alias = "west" region = "us-west-2" }` and reference `provider = aws.west` on the DR bucket. Replace `count` with `for_each = toset(var.subnets)` (or a keyed map) so removing one middle subnet leaves sibling subnets untouched. Configure `lifecycle { create_before_destroy = true }` on TLS certificates for zero-downtime replacement and rely on Packer/cloud-init rather than last-resort provisioners.',
      ],
      commonPitfalls: [
        'Writing `~> 5.40.0` (which blocks `5.41.0`) or quoting `provider = "aws.west"` as a string literal.',
        'Gitignoring `.terraform.lock.hcl` or passing a raw `list(string)` to `for_each` without wrapping in `toset()`.',
      ],
      successCriteria: [
        'Exact CI sequence (`fmt -check`, `init`, `validate`, `plan -out`, `apply <file>`) and ephemeral plan artifact hygiene are complete.',
        '`~> 5.40` range verification, `.terraform.lock.hcl` vs `.terraform/` rules, and `terraform providers lock` / `init -upgrade` are accurate.',
        'Unquoted `provider = aws.west`, `for_each` key stability vs `count` index shift, and `create_before_destroy = true` are clear.',
      ],
    },
    {
      id: 'tf-ws-02-state-backend-refactor-drift-runbook',
      title: 'Workshop 2: S3 Remote State Migration, Locking Recovery, Declarative Refactoring & Drift Triage',
      chapterId: 'tf-ch-02',
      unitId: TF_UNITS[1].id,
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 15,
      prompt: 'An infrastructure squad is hardening a production Terraform workspace currently running on a local backend: (1) migrate `terraform.tfstate` safely to an encrypted AWS S3 backend using partial backend configuration (no hardcoded bucket or key in HCL) with automatic state locking and clear guidance on why `sensitive = true` does not protect secrets in state; (2) recover from a stale backend lock left after a killed CI job; (3) refactor `aws_s3_bucket.audit` into `module.compliance.aws_s3_bucket.audit`, adopt an existing manually created `aws_kms_key` (`key-09ab12cd`), and stop managing a legacy Route 53 zone without deleting it—all declaratively in Git; and (4) reconcile an emergency console security-group edit into state and replace one unhealthy EC2 node (`aws_instance.worker["b"]`) while capturing full trace logs.',
      stimulus: 'Local -> S3 partial backend + lock | force-unlock | moved + import + removed blocks | -refresh-only + -replace + TF_LOG=TRACE.',
      taskParts: [
        'Specify the partial S3 backend workflow (`-backend-config`, `-migrate-state` vs. `-reconfigure`), state encryption/IAM hardening, and stale lock recovery procedure.',
        'Write the exact declarative `moved`, `import` (with `-generate-config-out`), and `removed` (`destroy = false`) blocks for zero-downtime state refactoring.',
        'Provide the modern CLI commands for drift reconciliation (`-refresh-only`), forced node replacement (`-replace`), and diagnostic trace capture (`TF_LOG` / `TF_LOG_PATH`).',
      ],
      planningFrame: [
        { step: '1. Partial S3 Migration & Lock', guidance: 'Declare `terraform { backend "s3" { encrypt = true use_lockfile = true } }` (or `dynamodb_table`) with bucket/key omitted (since backends forbid `var.`), then run `terraform init -backend-config=prod.s3.tfbackend -migrate-state` (never `-reconfigure`, which skips state copy). Enforce KMS encryption, TLS-only policy, versioning, and strict IAM because `sensitive = true` only masks CLI output—secrets remain plaintext in state. If a CI runner dies leaving a lock, verify zero runs are active and execute `terraform force-unlock <LOCK_ID>`.' },
        { step: '2. Declarative State Blocks', guidance: 'Move without recreating: `moved { from = aws_s3_bucket.audit to = module.compliance.aws_s3_bucket.audit }`. Adopt existing KMS key: `import { to = aws_kms_key.prod id = "key-09ab12cd" }` and run `terraform plan -generate-config-out=kms.tf` to preview and scaffold HCL. Untrack legacy DNS zone safely: `removed { from = aws_route53_zone.legacy lifecycle { destroy = false } }`.' },
        { step: '3. Drift, Replace & Tracing', guidance: 'Sync the approved manual security-group edit into state without modifying AWS via `terraform plan -refresh-only` and `terraform apply -refresh-only` (replacing deprecated `terraform refresh`). Replace the degraded instance cleanly via `terraform apply -replace=\'aws_instance.worker["b"]\'` (replacing deprecated `taint`). Capture full RPC/Core diagnostics by exporting `TF_LOG=TRACE` and `TF_LOG_PATH=./tf-trace.log`.' },
      ],
      sampleOutline: [
        'Hardened S3 Partial Backend & Lock Recovery: Define `backend "s3"` with encryption and locking enabled while omitting environment-specific bucket/key values, then migrate local state via `terraform init -backend-config=prod.s3.tfbackend -migrate-state`. Protect the S3 bucket with KMS encryption, TLS enforcement, versioning, and least-privilege IAM because `terraform.tfstate` stores attributes in plaintext even when `sensitive = true`. After confirming no concurrent apply is running, clear an orphaned lock with `terraform force-unlock <LOCK_ID>`.',
        'Declarative Zero-Downtime Refactoring: Commit three version-controlled blocks: `moved { from = aws_s3_bucket.audit to = module.compliance.aws_s3_bucket.audit }` to modularize without destruction; `import { to = aws_kms_key.prod id = "key-09ab12cd" }` paired with `terraform plan -generate-config-out=kms.tf` to preview and scaffold the KMS key; and `removed { from = aws_route53_zone.legacy lifecycle { destroy = false } }` to release the legacy DNS zone from state without deleting it.',
        'Modern Drift Reconciliation, Replacement & Logging: Run `terraform plan -refresh-only` followed by `terraform apply -refresh-only` to accept the emergency console change into state safely. Recreate the unhealthy instance using `terraform apply -replace=\'aws_instance.worker["b"]\'` rather than deprecated `terraform taint`, and record maximum diagnostic detail using `TF_LOG=TRACE` alongside `TF_LOG_PATH=./tf-trace.log`.',
      ],
      commonPitfalls: [
        'Using `terraform init -reconfigure` instead of `-migrate-state` (stranding local state) or setting `TF_LOG_PATH` without `TF_LOG=TRACE`.',
        'Running `terraform state rm` believing it deletes the real cloud DNS zone, or using deprecated `terraform refresh` without plan review.',
      ],
      successCriteria: [
        'Partial `-backend-config` + `-migrate-state`, plaintext state secret risk, and idle-verified `force-unlock` are complete.',
        'Declarative `moved`, `import` + `-generate-config-out`, and `removed { lifecycle { destroy = false } }` blocks are exact.',
        '`-refresh-only`, `-replace`, and `TF_LOG=TRACE` + `TF_LOG_PATH` diagnostics are accurate.',
      ],
    },
    {
      id: 'tf-ws-03-modules-precedence-cidr-hcl-design',
      title: 'Workshop 3: Pinned Network Module, Variable Precedence Resolution, CIDR Math & Dynamic HCL',
      chapterId: 'tf-ch-03',
      unitId: TF_UNITS[2].id,
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 15,
      prompt: 'A cloud architect is building a reusable VPC module with base CIDR `10.20.0.0/16`: (1) split `10.20.0.0/16` into `/20` subnets using `cidrsubnet` and compute exact CIDRs for indices `0`, `1`, and `2` plus the last usable host IP (`-2`) of `10.20.16.0/20` via `cidrhost`; (2) design the module’s input `object` schema with a `validation` block using `can(cidrhost(...))`, expose `subnet_ids` cleanly across module encapsulation boundaries, and pin a Public Registry module vs. local `./modules/sg` path properly; (3) trace which value wins when `var.env` is set in `default = "dev"`, `TF_VAR_env="qa"`, `terraform.tfvars` (`"stage"`), `b.auto.tfvars` (`"preprod"`), and CLI `-var-file=prod.tfvars -var="env=hotfix"`; and (4) generate repeatable `ingress` blocks dynamically and collect all IDs from a `for_each` subnet resource using splat syntax.',
      stimulus: '10.20.0.0/16 -> /20 cidrsubnet(0,1,2) + cidrhost(-2) | object + can() validation | 6-tier precedence winner | dynamic ingress + values()[*].id.',
      taskParts: [
        'Calculate `cidrsubnet("10.20.0.0/16", 4, 0, 1, 2)`, total `/20` subnets possible (`2^4`), and `cidrhost("10.20.16.0/20", -2)`, and explain how to verify them in `terraform console`.',
        'Design the module encapsulation pattern (child `output` -> `module.<name>.<out>`), strict `object` + `validation` block with `can()`, and local vs. Registry pinning rules.',
        'Resolve the exact winning value of `var.env` across all 6 precedence layers, write the `dynamic "ingress"` block, and show the exact splat expression for a `for_each` resource map.',
      ],
      planningFrame: [
        { step: '1. CIDR Math & Console', guidance: 'Adding `newbits = 4` to `/16` yields `/20` subnets (`2^4 = 16` total subnets, stepping by `16` in the 3rd octet): `netnum=0 -> 10.20.0.0/20`, `netnum=1 -> 10.20.16.0/20`, `netnum=2 -> 10.20.32.0/20`. Inside `10.20.16.0/20` (range `10.20.16.0` to `10.20.31.255`), `cidrhost("10.20.16.0/20", -2)` returns **`10.20.31.254`**. Verify interactively with `terraform console`.' },
        { step: '2. Module Scope & Validation', guidance: 'Declare an `object({ cidr = string, azs = list(string), enable_nat = optional(bool, true) })` input variable with `validation { condition = can(cidrhost(var.net.cidr, 0)) error_message = "Must be a valid IPv4 CIDR." }`. Expose outputs via `output "subnet_ids"` inside the child module so the root accesses `module.vpc.subnet_ids`. Pin Registry modules with `version = "~> 5.0"`, and omit `version` on local `./modules/sg` paths.' },
        { step: '3. Precedence, Dynamic & Splat', guidance: 'Precedence ladder: `default` ("dev") < `TF_VAR_` ("qa") < `terraform.tfvars` ("stage") < `b.auto.tfvars` ("preprod") < CLI `-var-file=prod.tfvars` < CLI `-var="env=hotfix"` -> **`"hotfix"` wins** because `-var` appears LAST on the CLI! Generate nested rules with `dynamic "ingress" { for_each = var.ports content { from_port = ingress.value ... } }`, and splat a `for_each` resource map using `values(aws_subnet.priv)[*].id`.' },
      ],
      sampleOutline: [
        'CIDR Subnetting & Host Calculations: Extending `10.20.0.0/16` by `newbits = 4` produces `2^4 = 16` equal `/20` blocks stepping by `16` in the third octet: `cidrsubnet("10.20.0.0/16", 4, 0)` = `10.20.0.0/20`, index `1` = `10.20.16.0/20`, and index `2` = `10.20.32.0/20`. Evaluating `cidrhost("10.20.16.0/20", -2)` yields `10.20.31.254` (one below broadcast `10.20.31.255`). Engineers can verify each expression read-only inside `terraform console`.',
        'Module Encapsulation, Typed Schema & Pinning: Model mixed fields using a structural `object({...})` constraint paired with `validation { condition = can(cidrhost(var.net.cidr, 0)) error_message = "..." }` (using `can()` for boolean validation). Export subnet IDs via a child `output "subnet_ids"` referenced as `module.vpc.subnet_ids` in the root. Pin Public Registry modules (`terraform-aws-modules/vpc/aws`) using `version = "~> 5.0"`, while omitting `version` on local `./modules/sg` calls.',
        'Variable Precedence, Dynamic Blocks & Map Splat: Across all six layers (`default < TF_VAR_ < terraform.tfvars < terraform.tfvars.json < *.auto.tfvars < CLI -var/-var-file`), CLI flags hold top priority and evaluate left-to-right, so the trailing `-var="env=hotfix"` wins over `-var-file=prod.tfvars`. Use `dynamic "ingress"` inside `aws_security_group` for repeatable nested port rules, and wrap `for_each` resource maps with `values(aws_subnet.priv)[*].id` (or `[for s in aws_subnet.priv : s.id]`) to collect all subnet IDs.',
      ],
      commonPitfalls: [
        'Passing `20` instead of `4` as `newbits` in `cidrsubnet`, or picking `prod.tfvars` over the later `-var="env=hotfix"` flag.',
        'Writing `aws_subnet.priv[*].id` directly on a `for_each` map without `values(...)`, or adding `version = ...` to `./modules/sg`.',
      ],
      successCriteria: [
        '`10.20.0.0/20`, `10.20.16.0/20`, `10.20.32.0/20`, `16` subnets, and `10.20.31.254` plus `terraform console` are exact.',
        'Structural `object` + `can()` validation, child `output` -> `module.<name>.<out>`, and Registry vs. local pinning are accurate.',
        '`"hotfix"` precedence winner, `dynamic "ingress"`, and `values(aws_subnet.priv)[*].id` are verified.',
      ],
    },
    {
      id: 'tf-ws-04-hcp-governance-policy-oidc-architecture',
      title: 'Workshop 4: HCP Terraform Enterprise Architecture — Agent Mode, Run Triggers, Sentinel/OPA & OIDC Security',
      chapterId: 'tf-ch-04',
      unitId: TF_UNITS[3].id,
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 15,
      prompt: 'A regulated financial enterprise is onboarding 30 engineering teams onto HCP Terraform across both AWS cloud workloads and a private on-premises VMware cluster: (1) explain why HCP Terraform Workspaces replace CLI workspaces for `dev`/`prod` separation and select the exact Execution Modes for AWS versus private VMware (zero inbound firewall ports); (2) architect shared module distribution via the Private Registry, global tag injection via Variable Sets with per-workspace overrides, and automated propagation from `net-prod` to `app-prod` via Run Triggers; (3) place Cost Estimation and Sentinel/OPA policies in the exact run pipeline using `hard-mandatory` for encryption/public-bucket bans and `soft-mandatory` for monthly cost deltas over \$500; and (4) eliminate static IAM keys with OIDC Dynamic Provider Credentials (separate Plan vs. Apply roles), Vault leases, Team RBAC, and Audit Logging.',
      stimulus: 'HCP Workspaces (Remote + Agent) | Private Registry + VarSets + Run Triggers | Plan->Cost->Sentinel/OPA->Apply | OIDC Plan/Apply Roles + Vault + RBAC.',
      taskParts: [
        'Contrast CLI vs. HCP Workspaces and assign the optimal HCP Execution Modes (Remote vs. Agent, explaining why Local is unsuitable) and VCS speculative plan behavior.',
        'Specify Private Registry VCS naming (`terraform-<PROV>-<NAME>`), Variable Set override precedence, and Run Trigger chaining between `net-prod` and `app-prod`.',
        'Design the post-plan/pre-apply Sentinel/OPA + Cost Estimation guardrails and the zero-static-secret OIDC Dynamic Credentials (Plan vs. Apply roles), Vault, RBAC, and Audit Logging architecture.',
      ],
      planningFrame: [
        { step: '1. Workspaces & Execution', guidance: 'Replace shared-backend CLI workspaces with isolated **HCP Terraform Workspaces** (`dev` vs. `prod` get separate state, creds, and RBAC). Run AWS workspaces in **Remote** mode and private VMware workspaces in **Agent** mode (self-hosted agents poll HCP Terraform over outbound HTTPS—zero inbound firewall rules!). Avoid **Local** mode because it disables Policy-as-Code and Cost Estimation. Connect VCS so Pull Requests run read-only **speculative plans** automatically.' },
        { step: '2. Registry, VarSets & Triggers', guidance: 'Publish vetted internal modules to the **Private Registry** from VCS repos named `terraform-<PROVIDER>-<NAME>` with semver tags (`v1.2.0`). Attach shared tags/configs via a Global or Project **Variable Set**, knowing individual **workspace variables override Variable Sets** for exceptions. Link `net-prod` -> `app-prod` using a **Run Trigger** so successful `net-prod` applies automatically queue `app-prod` plans.' },
        { step: '3. Policy, Cost & Zero-Static-Secrets', guidance: 'Run pipeline: **`Plan -> Cost Estimation -> Policy Check (Sentinel/OPA) -> Apply`**. Enforce encryption and public-bucket bans as **`hard-mandatory`** (or OPA `mandatory`—zero overrides even by Owners) and enforce \$500 monthly cost delta limits as **`soft-mandatory`** (overridable by Finance/Platform approvers with audit logs). Configure **Dynamic Provider Credentials (OIDC)** with separate `PLAN` (read-only) and `APPLY` (scoped write) IAM roles, use **Vault** for dynamic DB secrets, mark any remaining HCP secret variables **Sensitive** (write-only), scope Teams via **Project/Workspace RBAC**, and stream **Audit Logs** to SIEM.' },
      ],
      sampleOutline: [
        'Workspace Isolation & Execution Modes: Separate `dev` and `prod` into distinct **HCP Terraform Workspaces** rather than CLI workspaces so each owns isolated encrypted state, credentials, and RBAC. Use **Remote** execution for AWS workspaces and **Agent** execution for the private VMware cluster (agents poll outbound over HTTPS with zero inbound ports); avoid **Local** mode since it bypasses Sentinel/OPA and Cost Estimation. VCS pull requests automatically execute read-only **speculative plans** without locking state.',
        'Enterprise Reuse & Chained Propagation: Distribute vetted internal modules through the **Private Registry** (`terraform-<PROVIDER>-<NAME>` repos with semantic tags, consumed as `app.terraform.io/<ORG>/<NAME>/<PROV>`). Apply baseline configuration via Global/Project **Variable Sets** while allowing specific workspace variables to override defaults cleanly. Configure a **Run Trigger** from `net-prod` to `app-prod` so every successful network apply automatically triggers a downstream plan.',
        'Policy-as-Code, Cost Estimation & OIDC/Vault Security: In the exact sequence **`Plan -> Cost Estimation -> Policy Check -> Apply`**, enforce encryption/public-access prohibitions as **`hard-mandatory`** Sentinel (or OPA `mandatory`, non-overridable) and \$500+ monthly cost deltas as **`soft-mandatory`** Sentinel (allowing logged executive override). Eliminate static IAM keys via **OIDC Dynamic Provider Credentials** using separate read-only `PLAN` and scoped `APPLY` roles alongside **HashiCorp Vault** dynamic leases, write-only HCP **Sensitive** variables, granular Project/Workspace **RBAC Teams**, and immutable **Audit Logging**.',
      ],
      commonPitfalls: [
        'Selecting `Local` execution mode for private networks (forgetting Local skips Sentinel/OPA) or assuming Agents need inbound firewall rules.',
        'Allowing Organization Owners to override `hard-mandatory` policies, or ranking Global Variable Sets above workspace-specific variables.',
      ],
      successCriteria: [
        'HCP vs. CLI workspaces, Remote (AWS) vs. Agent outbound HTTPS (VMware), Local limitation, and read-only PR speculative plans are exact.',
        'Private Registry `terraform-<PROV>-<NAME>` syntax, workspace > Variable Set precedence, and `net-prod` -> `app-prod` Run Trigger are complete.',
        '`Plan -> Cost -> Policy -> Apply`, `hard-mandatory` vs. `soft-mandatory`, OIDC Plan/Apply roles, Vault, RBAC, and Audit Logging are accurate.',
      ],
    },
  ];

  const flashcards = [
    { id: 'tf-fc-01', unitId: TF_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Explain declarative IaC, idempotency, and why Terraform is multi-cloud without cloud abstraction.', back: 'Declarative HCL specifies desired end state while Terraform Core computes create/update/destroy steps idempotently (unchanged re-applies do nothing). One workflow manages AWS, Azure, GCP, and SaaS together while preserving each provider’s native resource schemas.' },
    { id: 'tf-fc-02', unitId: TF_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Contrast terraform init, fmt, validate, plan -out, apply, destroy, and -detailed-exitcode.', back: '`init` downloads providers/modules and initializes the backend; `fmt -check` enforces HCL formatting; `validate` checks syntax offline without cloud credentials; `plan -out=file` freezes an immutable diff executed verbatim by `apply file`; `-detailed-exitcode` returns 0 (none), 1 (err), 2 (diff).' },
    { id: 'tf-fc-03', unitId: TF_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Give exact rules for the ~> pessimistic operator, .terraform.lock.hcl, and terraform init -upgrade.', back: '`~>` increments ONLY the rightmost version digit (`~> 1.2` = `>=1.2,<2.0`; `~> 1.2.3` = `>=1.2.3,<1.3.0`). Always commit `.terraform.lock.hcl` to Git while ignoring `.terraform/`. Upgrade providers intentionally using `terraform init -upgrade` and add OS hashes via `terraform providers lock`.' },
    { id: 'tf-fc-04', unitId: TF_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Differentiate resources, data sources, provider aliases, and implicit vs. explicit depends_on.', back: '`resource` manages full CRUD lifecycle whereas `data` performs read-only lookups (`data.<type>.<name>`). Multiple regions/accounts use `provider` `alias` referenced unquoted via `provider = aws.west`. Prefer implicit attribute references for DAG ordering; use `depends_on` only for hidden dependencies.' },
    { id: 'tf-fc-05', unitId: TF_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Compare count vs. for_each, all four lifecycle arguments, and Terraform provisioner boundaries.', back: '`count` uses `[0 to N-1]` indices (middle deletes shift all later instances); `for_each` uses stable map/set keys (`toset()` for lists). `lifecycle`: `create_before_destroy`, `prevent_destroy`, `ignore_changes`, `replace_triggered_by`. Provisioners (`local-exec`/`remote-exec`) are a last resort only.' },
    { id: 'tf-fc-06', unitId: TF_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'List the four purposes of terraform.tfstate plus the roles of serial and lineage.', back: '`terraform.tfstate` maps HCL addresses to real cloud IDs, stores dependency metadata for reverse destroy ordering, caches attributes for `-refresh=false` speed, and enables team collaboration. `serial` increments +1 on each write and `lineage` UUID blocks unrelated overwrites. Never hand-edit state.' },
    { id: 'tf-fc-07', unitId: TF_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Summarize remote backends, partial backend configuration, and -migrate-state vs. -reconfigure.', back: 'Remote backends (S3 with `use_lockfile`/DynamoDB, AzureRM, GCS, HCP `cloud {}`) centralize encrypted, locked state. Backend blocks forbid `var.`/`local.`—use `terraform init -backend-config=...` for partial configs. `-migrate-state` copies existing state; `-reconfigure` ignores prior state.' },
    { id: 'tf-fc-08', unitId: TF_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Explain state locking, force-unlock safety, and why sensitive = true does not protect tfstate.', back: 'Supported remote backends lock state automatically during writes; clear a stale lock with `terraform force-unlock <LOCK_ID>` only after verifying zero active runs. `sensitive = true` masks CLI output ONLY—resource secrets remain plaintext in `tfstate`, requiring remote encryption and strict IAM.' },
    { id: 'tf-fc-09', unitId: TF_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Compare state list/show/mv/rm with declarative moved, removed, and import blocks.', back: '`state list/show` inspect state; `state mv` or declarative `moved {}` renames/modularizes without recreation; `state rm` or `removed { lifecycle { destroy = false } }` forgets without deleting cloud infra; `import {}` + `-generate-config-out` plans imports and scaffolds HCL (unlike CLI `terraform import`).' },
    { id: 'tf-fc-10', unitId: TF_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Contrast -refresh-only, -replace (vs. taint), and the five TF_LOG debugging levels.', back: '`apply -refresh-only` safely previews and syncs drift into state only (replacing deprecated `refresh`). `apply -replace="<addr>"` forces planned replacement safely (replacing deprecated `taint`). `TF_LOG` runs `TRACE` (most verbose) > `DEBUG` > `INFO` > `WARN` > `ERROR`, saved via `TF_LOG_PATH`.' },
    { id: 'tf-fc-11', unitId: TF_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Summarize root vs. child module encapsulation, Registry addressing, and local path pinning rules.', back: 'The root module runs in the working directory and invokes encapsulated child modules via `module {}`, reading exposed child values via `module.<name>.<output>`. Public Registry uses `<NS>/<NAME>/<PROV>` (`version` pinned); Private prepends `<HOST>/`; local `./` or parent-relative paths forbid `version`.' },
    { id: 'tf-fc-12', unitId: TF_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Differentiate variable, locals, output, collection vs. structural types, and validation blocks.', back: '`variable` accepts external inputs; `locals` (`local.x`) holds internal DRY constants (never CLI-overridable); root `output` prints after `apply`. Collections (`list`/`set`/`map`) require one uniform element type; structural types (`object`/`tuple`) mix field types. `validation` enforces custom rules.' },
    { id: 'tf-fc-13', unitId: TF_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Recite the exact 6-tier Terraform variable definition precedence order from lowest to highest.', back: '1. `default` in `variable` block < 2. `TF_VAR_<name>` env var < 3. `terraform.tfvars` < 4. `terraform.tfvars.json` < 5. `*.auto.tfvars(.json)` (lexical order) < 6. CLI `-var` and `-var-file` (processed left-to-right, last flag wins). Plain `prod.tfvars` never autoloads.' },
    { id: 'tf-fc-14', unitId: TF_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Contrast for list/map comprehensions, splat [*] on for_each maps, and dynamic nested blocks.', back: '`[for x in l : ...]` produces a list; `{for k,v in m : k => v...}` produces a map (`...` groups duplicate keys). Splat `[*]` projects list attributes—wrap `for_each` maps in `values(res)[*].id`. `dynamic "<name>"` generates repeatable nested blocks inside a resource, never top-level resources.' },
    { id: 'tf-fc-15', unitId: TF_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Explain cidrsubnet, cidrhost, merge, flatten, distinct, try vs. can, file vs. templatefile, and console.', back: '`cidrsubnet(cidr, +newbits, idx)` splits into `2^newbits` sub-blocks; `cidrhost(cidr, off)` picks host IPs (`-2` = last usable). `merge` overwrites left-to-right; `flatten`/`distinct` normalize lists; `try()` returns fallback value vs. `can()` returns bool; `templatefile()` renders vars unlike raw `file()`; test in `terraform console`.' },
    { id: 'tf-fc-16', unitId: TF_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Compare Terraform CLI workspaces (default vs. named) with HCP Terraform workspaces.', back: 'CLI workspaces share one backend and credentials (`default` can never be deleted; active name in `terraform.workspace`), suited for ephemeral tests. HCP Terraform workspaces isolate encrypted state history, variables, OIDC credentials, RBAC teams, VCS links, and run logs for prod/dev separation.' },
    { id: 'tf-fc-17', unitId: TF_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Differentiate HCP Remote, Local, and Agent execution modes plus VCS/CLI/API workflows and speculative plans.', back: '`Remote` runs in HCP cloud workers; `Local` stores state only (no Sentinel/OPA/Cost); `Agent` runs inside private networks via outbound HTTPS polling (zero inbound ports). VCS PRs run read-only `speculative plans` that never lock state and cannot apply; CLI (`cloud {}`) and API also trigger runs.' },
    { id: 'tf-fc-18', unitId: TF_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Summarize HCP Private Registry conventions, Variable Set precedence, and Run Triggers.', back: 'Private Registry VCS modules use `terraform-<PROVIDER>-<NAME>` repos with semver tags (`app.terraform.io/<ORG>/<NAME>/<PROV>`). Variable Sets attach globally or per Project/Workspace, and workspace-specific variables always override Variable Sets. Run Triggers queue downstream runs after upstream apply.' },
    { id: 'tf-fc-19', unitId: TF_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'State the HCP run stage order, Sentinel vs. OPA enforcement levels, and Cost Estimation role.', back: 'Stages run `Plan -> Cost Estimation -> Policy Check -> Apply`. Sentinel offers `advisory` (warn), `soft-mandatory` (authorized override), and `hard-mandatory` (no override). OPA (Rego) offers `advisory` and `mandatory` (no override). Cost Estimation calculates monthly plan deltas usable inside policies.' },
    { id: 'tf-fc-20', unitId: TF_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Explain HCP RBAC, Audit Logging, OIDC Dynamic Provider Credentials, Vault, and write-only variables.', back: 'RBAC assigns SSO Teams Read/Plan/Write/Admin rights on Projects/Workspaces while Audit Logging streams immutable events to SIEM. Dynamic Provider Credentials issue per-run OIDC JWTs exchanged with AWS/Azure/GCP/Vault (separate Plan vs. Apply roles). HCP Sensitive variables are write-only in UI/API.' },
  ];

  const memoryAids = [
    {
      id: 'tf-aid-01',
      unitId: TF_UNITS[0].id,
      title: 'D1 Memory Anchor: "init->fmt/validate(offline)->plan -out->apply · ~> Rightmost Digit · Commit Lockfile · for_each=Map/Set"',
      content: 'Detailed exit codes: 0=none, 1=err, 2=diff. `~> 1.2` (<2.0) vs `~> 1.2.3` (<1.3.0). Commit `.terraform.lock.hcl`, ignore `.terraform/`. `data` = read-only; `provider = aws.west` (unquoted); `depends_on` = hidden deps only. `lifecycle`: create_before_destroy, prevent_destroy, ignore_changes, replace_triggered_by.',
    },
    {
      id: 'tf-aid-02',
      unitId: TF_UNITS[1].id,
      title: 'D2 Memory Anchor: "Map/Meta/Cache/Sync · No var. in Backend · Plaintext Secrets in State · moved/removed/import · -refresh-only/-replace"',
      content: 'Never hand-edit `tfstate` (`serial`+`lineage`). Partial backend: `init -backend-config` (`-migrate-state` copies, `-reconfigure` fresh). `sensitive = true` = CLI mask ONLY. `state rm` / `removed` leaves real cloud intact. Modern flags: `-refresh-only` (not `refresh`), `-replace` (not `taint`), `TF_LOG=TRACE` + `TF_LOG_PATH`.',
    },
    {
      id: 'tf-aid-03',
      unitId: TF_UNITS[2].id,
      title: 'D3 Memory Anchor: "D-E-T-J-A-C Precedence · cidrsubnet(+bits, idx) · values()[*].id · dynamic=Nested Only · can()=Bool / try()=Val"',
      content: 'Precedence (Low->High): Default < Env `TF_VAR_` < `terraform.tfvars` < `.json` < `*.auto.tfvars` < CLI `-var`/`-var-file` (last wins). Local `./mod` = NO `version`. `list/set/map` uniform vs `object/tuple` mixed. `merge` = last wins; `templatefile()` renders vars; verify live in `terraform console`.',
    },
    {
      id: 'tf-aid-04',
      unitId: TF_UNITS[3].id,
      title: 'D4 Memory Anchor: "Plan->Cost->Policy->Apply · Agent=Outbound HTTPS · Workspace > VarSet · Soft=Override / Hard=Never · OIDC Plan!=Apply"',
      content: 'CLI `default` workspace undeletable (`terraform.workspace`). HCP Modes: Remote (full), Local (state only, no policy/cost), Agent (private outbound HTTPS). PRs = Speculative Plans (never apply). Private Registry = `terraform-<prov>-<name>`. Sentinel: Adv/Soft/Hard; OPA: Adv/Mand. Zero static keys -> OIDC/Vault.',
    },
  ];

  const topicDiagnosticRoutes = TF_TOPICS.map((t) => {
    const unit = TF_UNITS.find((u) => u.id === t.unitId);
    return {
      topicId: t.id,
      topicLabel: t.label,
      unitId: t.unitId,
      chapterId: `tf-ch-0${unit.number}`,
      itemIds: byTopic(t.id),
      recommendedThreshold: 0.75,
    };
  });

  const studySessionPlans = Array.from({ length: 10 }, (_, idx) => {
    const uIdx = Math.floor(idx / 2.5);
    const ch = chapters[Math.min(uIdx, chapters.length - 1)];
    const startSec = (idx % 2) * 2;
    const secSlice = ch.sections.slice(startSec, startSec + 3);
    const topicIds = TF_TOPICS.filter((t) => t.unitId === ch.unitId).slice(startSec, startSec + 3).map((t) => t.id);
    const targetItems = items.filter((it) => topicIds.includes(it.topicId)).slice(0, 15);
    return {
      id: `tf-session-${String(idx + 1).padStart(2, '0')}`,
      title: `Session ${idx + 1}: ${ch.title.replace(/^Chapter \d+: /, '')} — Block ${(idx % 2) + 1}`,
      unitId: ch.unitId,
      chapterId: ch.id,
      estimatedMinutes: 30,
      topicIds,
      practiceItemIds: targetItems.map((it) => it.id),
      goal: `Complete ${secSlice.map((s) => s.heading).join(' & ')} and score >= 75% on 15 targeted Terraform Associate (003) items.`,
    };
  });

  const spacedReviewPlans = TF_UNITS.map((u, idx) => ({
    id: `tf-spaced-d${idx + 1}`,
    unitId: u.id,
    chapterId: chapters[idx].id,
    title: `Spaced Review — ${u.shortLabel}`,
    intervalsDays: [1, 3, 7, 14, 30],
    flashcardIds: flashcards.filter((f) => f.unitId === u.id).map((f) => f.id),
    checkpointItemIds: items.filter((it) => it.domainId === u.id).slice(0, 15).map((it) => it.id),
  }));

  const unitReviewRoutes = TF_UNITS.map((u, idx) => ({
    id: `tf-unit-route-${idx + 1}`,
    unitId: u.id,
    chapterId: chapters[idx].id,
    title: `Domain ${idx + 1} Complete Review: ${u.shortLabel}`,
    quickReferenceId: quickReference[idx].id,
    memoryAidId: memoryAids[idx].id,
    diagramId: `tf-diag-0${idx + 1}-${['iac-workflow-providers', 'state-backends-drift', 'modules-variables-hcl', 'hcp-workspaces-governance'][idx]}`,
    itemIds: items.filter((it) => it.domainId === u.id).map((it) => it.id),
  }));

  const reviewLadders = [
    {
      id: 'tf-ladder-foundation',
      title: 'Ladder 1: IaC Core CLI, State Purpose, Module Basics & Workspace Fundamentals (50 Items)',
      level: 'Foundation',
      itemIds: items.filter((it) => it.difficulty === 'easy').slice(0, 50).map((it) => it.id),
    },
    {
      id: 'tf-ladder-applied',
      title: 'Ladder 2: Version Constraints, Remote Locking, Variable Precedence, CIDR Math & HCP Runs (60 Items)',
      level: 'Applied',
      itemIds: items.filter((it) => it.difficulty === 'medium').slice(0, 60).map((it) => it.id),
    },
    {
      id: 'tf-ladder-mastery',
      title: 'Ladder 3: Complex State Refactoring, Dynamic HCL, Policy-as-Code & OIDC Governance Edge Cases (45 Items)',
      level: 'Exam Readiness',
      itemIds: items.filter((it) => it.difficulty === 'hard' || it.difficulty === 'medium').slice(0, 45).map((it) => it.id),
    },
  ];

  const practiceForms = [0, 1, 2].map((fIdx) => {
    const formItems = [];
    const perDomain = [15, 15, 15, 15]; // 60 items per timed Terraform Associate form (60 min)
    TF_UNITS.forEach((u, uIdx) => {
      const uItems = items.filter((it) => it.domainId === u.id);
      const take = perDomain[uIdx];
      const start = fIdx * 20;
      formItems.push(...uItems.slice(start, start + take));
    });
    return {
      id: `tf-form-${fIdx + 1}`,
      title: `HashiCorp Certified: Terraform Associate (003) Timed Practice Form ${fIdx + 1} (60 Items · 60 Min)`,
      timeLimitMinutes: 60,
      itemCount: formItems.length,
      itemIds: formItems.map((it) => it.id),
    };
  });

  return {
    quickReference,
    glossary,
    misconceptionRemediationPlaybooks,
    constructedResponseWorkshops,
    flashcards,
    memoryAids,
    topicDiagnosticRoutes,
    studySessionPlans,
    spacedReviewPlans,
    unitReviewRoutes,
    reviewLadders,
    practiceForms,
  };
}

module.exports = { buildTerraformStudyLayers };
