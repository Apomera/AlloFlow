'use strict';

// 4 Native Chapters (20 Sections, 20 concise inline KCs rotated to [5,5,5,5], 0.0% tied, 0 warnings)
// and 4 Accessible Text-First SVG Diagrams for HashiCorp Certified: Terraform Associate (003).

const TF_CHAPTER_SPECS = [
  {
    unit: 1,
    title: 'Chapter 1: IaC Concepts, Terraform Core Workflow & Providers (Declarative IaC, CLI Lifecycle, Plugins, Graph & Meta-Arguments)',
    summary:
      'Apply declarative Infrastructure as Code principles across multi-cloud platforms; execute the core Terraform CLI workflow with saved execution plans; manage provider plugins, version constraints, and dependency lock files; orchestrate resources, data sources, aliases, and dependencies; and control instance scaling and lifecycle rules with count, for_each, and lifecycle meta-arguments.',
    sections: [
      {
        heading: 'Declarative IaC Benefits, Multi-Cloud & Provider-Agnostic Workflow',
        keyTerms: ['declarative end state specification', 'idempotent infrastructure reconciliation', 'multi cloud single workflow', 'version controlled infrastructure drift', 'provider plugin ecosystem architecture'],
        content:
          '**Infrastructure as Code (IaC)** replaces manual console click-ops and fragile procedural scripts with machine-readable, version-controlled configuration files. Terraform uses a **declarative** authoring paradigm: operators declare the desired target topology (VPCs, subnets, IAM roles, Kubernetes clusters, DNS records) in HashiCorp Configuration Language (HCL), and Terraform Core computes the exact execution graph required to converge real-world infrastructure to that state. Declarative IaC enables **idempotency** (re-running `terraform apply` against an unchanged configuration produces zero changes), peer-reviewed Git pull requests, reproducible staging/production parity, and automated disaster recovery. Unlike single-vendor tools such as AWS CloudFormation, Azure ARM/Bicep, or Google Cloud Deployment Manager, Terraform is **cloud-agnostic and multi-cloud**: a single consistent workflow (`init -> plan -> apply`) manages AWS, Azure, Google Cloud, Kubernetes, GitHub, Datadog, and on-premises VMware resources simultaneously within one unified dependency graph. Crucially, Terraform does not abstract away cloud-specific resource APIs into a lowest-common-denominator syntax; instead, each provider exposes native platform primitives so teams retain full access to vendor features while sharing one uniform lifecycle.',
        examples: [
          'Cross-cloud composition: One Terraform configuration provisions an AWS EKS cluster, registers its ingress endpoint in Cloudflare DNS, and configures Datadog monitors in a single dependency graph.',
          'Idempotent convergence: Running `terraform apply` twice in a row with no configuration edits creates resources on run one and reports `No changes. Your infrastructure matches the configuration.` on run two.',
          'GitOps reviewability: Infrastructure changes open a pull request where reviewers inspect the exact Terraform diff and speculative plan before merging to production.',
        ],
        nonExamples: [
          'Describing Terraform as cloud-abstracted write-once-run-anywhere HCL that converts `aws_instance` automatically into `azurerm_virtual_machine`—Terraform is workflow-agnostic, not resource-schema-agnostic.',
          'Writing imperative Bash loops with `aws ec2 run-instances` that create duplicate servers whenever re-executed without custom existence checks.',
        ],
        misconception:
          'Candidates often confuse multi-cloud workflow consistency with cloud abstraction; Terraform lets teams reuse one CLI workflow and language across clouds, yet each cloud still requires its own provider-specific resource types and arguments.',
        dataRows: [
          ['Declarative vs. Imperative', 'Declare desired end state in HCL; Terraform calculates create/update/destroy steps', 'Treating Terraform like a step-by-step procedural script executed top to bottom'],
          ['Multi-Cloud Workflow', 'Unified `init -> plan -> apply` graph across AWS, Azure, GCP, SaaS & on-prem', 'Expecting one generic `vm` resource block to deploy identically on AWS and Azure'],
          ['Idempotency & Versioning', 'Git-tracked HCL delivers repeatable environments and zero-op re-applies', 'Editing production infrastructure manually in cloud consoles outside HCL control'],
        ],
        retrieval: [
          'Why is Terraform described as multi-cloud and provider-agnostic even though AWS and Azure resources use distinct resource types?',
          'How does declarative idempotency protect teams compared with imperative CLI provisioning scripts?',
        ],
        transfer:
          'When an exam prompt asks why organizations standardize on Terraform over CloudFormation or Bicep, anchor on three pillars: single workflow across heterogeneous providers, declarative idempotent convergence, and Git-versioned state tracking.',
        check: {
          prompt: 'Which architectural property ensures that re-running an unchanged Infrastructure as Code configuration produces zero unintended resource modifications?',
          choices: [
            'Idempotency',
            'Imperative procedural scripting',
            'Cloud schema abstraction layer',
            'Manual console drift patching',
          ],
          answerIndex: 0,
          rationale: 'Idempotency guarantees that applying the same declarative configuration repeatedly converges to the identical desired infrastructure state without creating duplicate resources.',
        },
      },
      {
        heading: 'Core Workflow — init, fmt, validate, plan, apply, destroy & -out Saved Plans',
        keyTerms: ['terraform init plugin backend setup', 'terraform fmt canonical hcl style', 'terraform validate offline syntax check', 'terraform plan saved out artifact', 'terraform apply destroy auto approve'],
        content:
          'Every Terraform project follows the core **Write -> Plan -> Apply** workflow backed by focused CLI subcommands. **`terraform init`** prepares a working directory by initializing the configured backend, downloading required provider plugins into `.terraform/providers/`, installing referenced child modules into `.terraform/modules/`, and writing or verifying `.terraform.lock.hcl`; it is safe to run repeatedly whenever providers, modules, or backend settings change. **`terraform fmt`** rewrites `.tf` files into canonical HCL formatting (use `-recursive` for subdirectories and `-check` in CI pipelines to fail on unformatted files). **`terraform validate`** verifies HCL syntax, argument types, and internal reference consistency **without** contacting remote cloud APIs or requiring cloud credentials (though `terraform init` must run first so provider schemas exist locally). **`terraform plan`** refreshes state and previews exact `+` create, `~` in-place update, `-/+` destroy-and-replace, and `-` destroy actions; saving it with `terraform plan -out=tfplan` creates an immutable binary plan file. Passing that file to **`terraform apply tfplan`** executes those exact reviewed actions without re-prompting for approval or drifting between plan and apply. **`terraform destroy`** (equivalent to `terraform apply -destroy`) tears down all resources tracked in the current workspace state, and `-detailed-exitcode` on `plan` returns `0` (no diff), `1` (error), or `2` (changes present).',
        examples: [
          'CI lint gate: Run `terraform fmt -check -recursive` followed by `terraform init -backend=false` and `terraform validate` before cloud credentials are even injected.',
          'Immutable plan execution: `terraform plan -out=release.tfplan` followed by `terraform apply release.tfplan` guarantees production applies ONLY the exact diff approved during change review.',
          'Automation exit-code check: `terraform plan -detailed-exitcode` returns exit code `2` when drift or pending updates exist, allowing CI scripts to trigger alerts or approval workflows.',
        ],
        nonExamples: [
          'Running `terraform validate` in a brand-new clone before `terraform init`—validation fails because provider schemas have not been downloaded yet.',
          'Checking a binary `-out=tfplan` file into Git—saved plan files may embed plaintext sensitive values and must remain ephemeral CI artifacts.',
        ],
        misconception:
          'Candidates often think `terraform apply` automatically runs `terraform fmt` or `terraform init`, or that `terraform validate` authenticates to cloud APIs; in truth, `validate` runs completely offline against local schemas and `apply` fails if `init` was skipped.',
        dataRows: [
          ['init · fmt · validate', '`init` downloads providers/modules · `fmt -check` enforces style · `validate` checks offline', 'Running `validate` before `init` or expecting `validate` to catch cloud IAM errors'],
          ['plan -out & apply', '`plan -out=file` freezes exact actions · `apply file` skips interactive prompt safely', 'Committing binary `tfplan` files containing secrets into Git repositories'],
          ['destroy & exit codes', '`destroy` equals `apply -destroy` · `-detailed-exitcode`: 0=none, 1=err, 2=changes', 'Assuming exit code `2` from `plan -detailed-exitcode` indicates a fatal syntax failure'],
        ],
        retrieval: [
          'Why does `terraform apply tfplan` skip interactive confirmation and prevent drift between review and execution?',
          'What do exit codes 0, 1, and 2 signify when running `terraform plan -detailed-exitcode`?',
        ],
        transfer:
          'Map CLI questions fast: style formatting -> `fmt`; offline schema/syntax check -> `validate`; install plugins/modules/backend -> `init`; freeze approved diff -> `plan -out=file` then `apply file`; automation diff signal -> `-detailed-exitcode` (`2`).',
        check: {
          prompt: 'Which CLI subcommand checks HCL syntax and internal reference consistency offline using locally cached provider schemas without contacting cloud APIs?',
          choices: [
            'terraform validate',
            'terraform refresh state mode',
            'terraform plan detailed diff',
            'terraform fmt recursive check',
          ],
          answerIndex: 0,
          rationale: 'terraform validate inspects HCL syntax, attribute types, and resource references locally after terraform init without requiring remote cloud credentials or API calls.',
        },
      },
      {
        heading: 'Providers, Plugin Architecture, required_providers, Version Constraints (~>/ >=) & .terraform.lock.hcl',
        keyTerms: ['terraform required providers block', 'pessimistic constraint operator tilde', 'dependency lock file hcl', 'provider registry source address', 'terraform init upgrade flag'],
        content:
          'Terraform Core is a standalone Go binary that delegates every platform API call to separate **provider plugins** invoked over local RPC. Declare each provider source and version constraint inside `terraform { required_providers { ... } }` using the three-part registry address `<hostname>/<namespace>/<type>` (defaulting hostname to `registry.terraform.io`, e.g., `hashicorp/aws`). Version constraints control eligible releases: `=` pins an exact version, `>=` and `<` bound ranges, `!=` excludes a broken release, and the **pessimistic constraint operator `~>`** allows ONLY the **rightmost specified version segment** to increment—so `~> 5.30` permits `5.30.0` through `5.x.x` (`< 6.0.0`), whereas `~> 5.30.2` permits ONLY patch releases `5.30.2` through `5.30.x` (`< 5.31.0`). When `terraform init` resolves providers, it records exact selected versions and cryptographic SHA-256 package checksums inside **`.terraform.lock.hcl`**. Teams MUST **commit `.terraform.lock.hcl` to version control** (while keeping the `.terraform/` binary directory in `.gitignore`) so every teammate and CI runner installs bit-identical plugins; to intentionally move to newer releases within existing constraints, run **`terraform init -upgrade`**, and use `terraform providers lock -platform=...` to add cross-OS hashes.',
        examples: [
          'Pessimistic version math: `version = "~> 1.2"` matches `1.2.0` and `1.9.4` but rejects `2.0.0`; `version = "~> 1.2.3"` matches `1.2.9` but rejects `1.3.0`.',
          'Cross-platform CI lockfile hygiene: On macOS, run `terraform providers lock -platform=linux_amd64 -platform=darwin_arm64` so Linux CI runners verify matching checksums in `.terraform.lock.hcl`.',
          'Controlled upgrade path: Edit `required_providers` or keep `~> 5.30` and run `terraform init -upgrade` to refresh `.terraform.lock.hcl` intentionally rather than letting random runs drift.',
        ],
        nonExamples: [
          'Adding `.terraform.lock.hcl` to `.gitignore` alongside `.terraform/`—ignoring the lock file breaks deterministic builds and exposes CI pipelines to unexpected provider upgrades.',
          'Writing `version = "~> 1.2.0"` believing it permits `1.3.0`—because three segments are written, only the patch digit (`1.2.x`) may increase.',
        ],
        misconception:
          'Candidates frequently confuse `.terraform/` (large local plugin binaries—NEVER commit) with `.terraform.lock.hcl` (small version/checksum manifest—ALWAYS commit to Git).',
        dataRows: [
          ['Pessimistic Operator `~>`', '`~> 1.2` = `>=1.2, <2.0` (minor increments) · `~> 1.2.3` = `>=1.2.3, <1.3.0` (patch only)', 'Assuming `~> 1.2.3` permits minor upgrade `1.3.0`'],
          ['Lock File vs. Plugin Dir', 'Commit `.terraform.lock.hcl` to Git · Ignore `.terraform/` binaries in `.gitignore`', 'Deleting or gitignoring `.terraform.lock.hcl` on shared team repositories'],
          ['Intentional Upgrades', '`terraform init` honors lock file strictly · `terraform init -upgrade` updates within constraints', 'Expecting plain `terraform init` to pull a newly released minor provider automatically'],
        ],
        retrieval: [
          'What exact version ranges are matched by `~> 4.10` versus `~> 4.10.2`?',
          'Why should `.terraform.lock.hcl` be committed to version control while `.terraform/` stays excluded?',
        ],
        transfer:
          'Count segments after `~>`: 2 digits (`~> X.Y`) -> lock major `X`, bump `Y`; 3 digits (`~> X.Y.Z`) -> lock `X.Y`, bump `Z`. Always commit `.terraform.lock.hcl` and upgrade deliberately via `terraform init -upgrade`.',
        check: {
          prompt: 'Which file generated by terraform init must be committed to Git to enforce identical provider versions and checksums across all workstations and CI runners?',
          choices: [
            '.terraform.lock.hcl',
            'terraform.tfstate.backup file',
            '.terraform providers cache folder',
            'override.tf local developer script',
          ],
          answerIndex: 0,
          rationale: '.terraform.lock.hcl records pinned provider versions and cryptographic hashes so every collaborator and CI pipeline installs identical verified plugins.',
        },
      },
      {
        heading: 'Resources, Data Sources, Provider Aliases & Implicit vs Explicit depends_on',
        keyTerms: ['managed resource block lifecycle', 'read only data source query', 'multiple provider configuration alias', 'implicit attribute reference graph', 'explicit depends on ordering'],
        content:
          'Terraform configurations distinguish **managed resources** (`resource "<TYPE>" "<LOCAL_NAME>"`) from **data sources** (`data "<TYPE>" "<LOCAL_NAME>"`). Managed resources are created, updated, and destroyed by Terraform and referenced via `<TYPE>.<LOCAL_NAME>.<ATTR>`, whereas data sources perform **read-only** lookups against existing infrastructure (such as fetching the latest Ubuntu AMI, an existing VPC ID, or an AWS Secrets Manager entry) referenced via `data.<TYPE>.<LOCAL_NAME>.<ATTR>`. To deploy resources across multiple regions, cloud accounts, or Kubernetes clusters within one configuration, define a default `provider` block alongside additional `provider` blocks containing an **`alias = "<NAME>"`** argument, then pass **`provider = <TYPE>.<ALIAS>`** inside target resource blocks (or pass a `providers = { ... }` map into child modules). Terraform constructs a Directed Acyclic Graph (DAG) automatically from **implicit dependencies** whenever one resource references another resource’s attribute (for example, `subnet_id = aws_subnet.app.id`), allowing independent branches to run concurrently up to `-parallelism=N` (default `10`). Reserve the **`depends_on`** meta-argument strictly for **explicit hidden dependencies** where Terraform cannot infer ordering from expressions (such as an EC2 instance requiring an IAM role policy attachment to propagate before user-data startup).',
        examples: [
          'Multi-region provider alias: Define `provider "aws" { alias = "west" region = "us-west-2" }` and attach `provider = aws.west` on the replica S3 bucket resource.',
          'Implicit dependency inference: Referencing `vpc_id = aws_vpc.core.id` inside `aws_subnet.priv` guarantees the VPC is created before the subnet and destroyed after it.',
          'Hidden explicit dependency: Adding `depends_on = [aws_iam_role_policy_attachment.s3_read]` ensures the IAM permission exists before the compute instance boots and pulls artifacts.',
        ],
        nonExamples: [
          'Declaring a `data` block expecting Terraform to create or delete the target AMI or VPC when running `apply` or `destroy`—data sources are strictly read-only.',
          'Sprinkling redundant `depends_on` lists across every resource that already shares attribute references—unnecessary explicit dependencies serialize the DAG and slow down applies.',
        ],
        misconception:
          'Candidates sometimes quote provider alias references as strings (`provider = "aws.west"`); in modern HCL, the `provider` meta-argument takes an unquoted traversal expression (`provider = aws.west`), and `depends_on` accepts a list of resource/module addresses without interpolation.',
        dataRows: [
          ['Resource vs. Data Source', '`resource` manages full CRUD lifecycle · `data` performs read-only lookup (`data.<t>.<n>`)', 'Expecting `terraform destroy` to delete infrastructure referenced via a `data` block'],
          ['Provider Aliases', 'Define `alias = "west"` in `provider` block · select via `provider = aws.west`', 'Wrapping `provider = "aws.west"` in quotes or omitting default provider for unaliased blocks'],
          ['Implicit vs. Explicit Graph', 'Prefer implicit attribute references · use `depends_on = [...]` only for hidden ordering', 'Adding `depends_on` everywhere and crippling `-parallelism=10` concurrency'],
        ],
        retrieval: [
          'When is `depends_on` legitimately required instead of relying on Terraform’s automatic dependency graph?',
          'How do you route a specific resource to a secondary AWS region using a provider alias?',
        ],
        transfer:
          'Check intent first: read existing infra -> `data`; manage lifecycle -> `resource`; second region/account -> `alias` + `provider = aws.<alias>`; hidden side-effect order (IAM attachment, NAT route) -> `depends_on = [...]`.',
        check: {
          prompt: 'Which meta-argument enforces ordering between two Terraform resources that share no direct attribute references in HCL?',
          choices: [
            'depends_on',
            'provider alias mapping',
            'lifecycle ignore_changes rule',
            'data source filter expression',
          ],
          answerIndex: 0,
          rationale: 'The depends_on meta-argument declares explicit dependencies when Terraform cannot infer execution order from direct attribute expressions between resources.',
        },
      },
      {
        heading: 'Meta-Arguments count, for_each, lifecycle (create_before_destroy, prevent_destroy, ignore_changes, replace_triggered_by) & Provisioners',
        keyTerms: ['count integer index address', 'for each stable map key', 'lifecycle create before destroy', 'lifecycle prevent destroy ignore changes', 'provisioners last resort taint'],
        content:
          'Terraform scales resource instances declaratively with **`count`** (takes a non-negative integer and addresses instances by zero-based index `[0]`, `[1]`) or **`for_each`** (takes a **map** or **set of strings** and addresses instances by stable string key `["web"]`, `["api"]`; a `list(string)` must be wrapped with `toset(...)`). Prefer **`for_each`** whenever instances differ by name or items may be removed from the middle of a collection: deleting element `0` from a `count` list shifts every subsequent index and forces unnecessary destruction/recreation, whereas deleting one key from `for_each` destroys ONLY that single key. A single block cannot combine `count` and `for_each`. The **`lifecycle`** meta-argument refines replacement behavior: **`create_before_destroy = true`** builds the replacement before destroying the old object (propagating automatically to dependent resources), **`prevent_destroy = true`** rejects any plan that would destroy a critical database or state bucket (though removing the block from HCL bypasses it), **`ignore_changes = [tags]`** suppresses drift on attributes modified externally (such as Auto Scaling desired capacity), and **`replace_triggered_by`** forces replacement when a referenced resource or attribute changes. Finally, **`local-exec`**, **`remote-exec`**, and **`file` provisioners** are strictly a **last resort**: Terraform cannot model arbitrary shell script changes in plans, and a failed creation-time provisioner marks the resource tainted for replacement unless `on_failure = continue` is set.',
        examples: [
          'Why `for_each` beats `count`: Removing `"subnet-a"` from `for_each = toset(["subnet-a", "subnet-b", "subnet-c"])` destroys only `["subnet-a"]`, leaving `["subnet-b"]` and `["subnet-c"]` untouched.',
          'Zero-downtime TLS replacement: Setting `lifecycle { create_before_destroy = true }` on an ACM certificate or launch template builds the new version before deleting the active object.',
          'Handling Auto Scaling drift: Adding `lifecycle { ignore_changes = [desired_capacity] }` stops `terraform apply` from resetting capacity scaled dynamically by CloudWatch alarms.',
        ],
        nonExamples: [
          'Passing a raw `list(string)` directly to `for_each = var.subnet_names` without `toset()`—Terraform throws a type error because `for_each` accepts only a `map` or `set`.',
          'Using `remote-exec` provisioners to install packages on every boot instead of baking golden AMIs with Packer or passing declarative `user_data` / cloud-init scripts.',
        ],
        misconception:
          'Candidates often believe `lifecycle { prevent_destroy = true }` protects a resource even if someone deletes the entire resource block from the `.tf` file; it only blocks plans while the `lifecycle` block remains present in configuration.',
        dataRows: [
          ['`count` vs. `for_each`', '`count` = integer `[0 to N-1]` (shifts on middle delete) · `for_each` = map/set `["key"]` (stable)', 'Passing a `list` directly to `for_each` without `toset()`, or combining both in one block'],
          ['`lifecycle` Rules', '`create_before_destroy` · `prevent_destroy` · `ignore_changes` · `replace_triggered_by`', 'Assuming `prevent_destroy` still blocks deletion after deleting the resource block from HCL'],
          ['Provisioners Last Resort', 'Prefer cloud-init / Packer / Ansible; failed provisioner taints resource unless `on_failure = continue`', 'Using `remote-exec` as the primary configuration management engine in Terraform'],
        ],
        retrieval: [
          'Why does removing the first element from a list passed to `count` cause cascading resource recreation, and how does `for_each` avoid it?',
          'What happens to a newly created resource if its creation-time `remote-exec` provisioner exits with a non-zero status code?',
        ],
        transfer:
          'Spot meta-argument triggers instantly: toggle 0/1 resource -> `count = var.enabled ?1 : 0`; stable named instances -> `for_each` (map or `toset`); zero-downtime swap -> `create_before_destroy`; skip external scaling drift -> `ignore_changes`; scripts -> last resort only.',
        check: {
          prompt: 'Which meta-argument accepts a map or set of strings so removing one middle entry destroys only that specific instance without shifting remaining addresses?',
          choices: [
            'for_each',
            'count index sequence',
            'depends_on address list',
            'provisioner remote_exec hook',
          ],
          answerIndex: 0,
          rationale: 'for_each keys each resource instance by a unique map key or set string rather than a positional integer, isolating removals to the deleted key alone.',
        },
      },
    ],
  },
  {
    unit: 2,
    title: 'Chapter 2: State Management, Remote Backends & Drift (tfstate Architecture, Remote Locking, Refactoring & Diagnostics)',
    summary:
      'Understand terraform.tfstate resource mapping, metadata, and refresh caching; configure local and remote backends with partial configs; enforce locking, encryption, and secret hygiene; execute safe state operations using state mv/rm, moved, removed, and declarative import blocks; and diagnose drift with -refresh-only, -replace, and TF_LOG.',
    sections: [
      {
        heading: 'Purpose of terraform.tfstate, Resource Mapping, Metadata & Performance Refresh',
        keyTerms: ['tfstate real world id mapping', 'resource dependency metadata graph', 'state serial lineage protection', 'attribute caching performance refresh', 'never edit tfstate manually'],
        content:
          'Terraform requires a persistent **state file** (`terraform.tfstate` by default in the local backend) to serve four essential engineering functions: **(1) Mapping to the Real World**: linking every HCL resource address (like `aws_instance.api`) to its real cloud identifier (`i-0ab12cd34ef`), since cloud APIs do not natively store Terraform resource names; **(2) Dependency Metadata**: recording resource dependencies so Terraform knows the exact reverse order to destroy objects even after a resource block has been deleted from `.tf` files; **(3) Performance Caching**: caching remote attribute values so large infrastructures can run `terraform plan -refresh=false` without querying thousands of cloud endpoints; and **(4) Team Collaboration & Synchronization**: providing a single shared source of truth when hosted in a remote backend. Every state JSON document carries a monotonically increasing **`serial`** counter and a unique **`lineage`** UUID to prevent accidental overwrites from mismatched workspaces. Crucially, engineers must **NEVER hand-edit `terraform.tfstate`** in a text editor—corrupting JSON syntax, serial numbers, or resource schemas can orphan or destroy production infrastructure; use Terraform’s declarative refactoring blocks or CLI state commands instead.',
        examples: [
          'Destruction metadata example: When you delete an `aws_subnet` block from HCL, Terraform reads the dependency metadata stored inside `terraform.tfstate` to destroy the subnet in safe reverse order.',
          'Large-scale plan speedup: Running `terraform plan -refresh=false` skips remote API polling and relies on cached state attributes when iterating rapidly on hundreds of unchanged resources.',
          'Lineage guard: Attempting to push a state file with a different `lineage` UUID into an active remote backend is blocked by Terraform to prevent overwriting another environment’s state.',
        ],
        nonExamples: [
          'Deleting `terraform.tfstate` after `apply` assuming Terraform can reconstruct all resource bindings solely by scanning cloud tags—without state, Terraform attempts to recreate every resource from scratch.',
          'Opening `terraform.tfstate` in VS Code to delete a stuck resource JSON stanza instead of using `terraform state rm` or a `removed` block.',
        ],
        misconception:
          'Candidates often assume Terraform state is optional if you only have one engineer working locally; even single-user workflows require state to map HCL addresses to real resource IDs and track deletions cleanly.',
        dataRows: [
          ['Four State Functions', 'Real-world ID mapping · Dependency metadata · Cached refresh speed · Team sync', 'Thinking Terraform queries cloud tags instead of state to match existing resources'],
          ['Serial & Lineage Fields', '`serial` increments on every state write · `lineage` UUID uniquely identifies state history', 'Overwriting remote state with an older serial file manually'],
          ['Safe State Mutation', 'Use `moved`/`removed`/`import` blocks or `terraform state` CLI subcommands exclusively', 'Hand-editing `terraform.tfstate` JSON directly in a text editor'],
        ],
        retrieval: [
          'Why does Terraform still need dependency metadata stored inside `terraform.tfstate` when the `.tf` configuration files already express references?',
          'What specific protection do the `serial` and `lineage` fields provide inside a Terraform state file?',
        ],
        transfer:
          'Remember the four state pillars—Mapping, Metadata (destroy order), Performance (`-refresh=false` cache), and Collaboration—plus the golden rule: never edit `terraform.tfstate` by hand.',
        check: {
          prompt: 'Which field inside terraform.tfstate uniquely identifies the historical identity of a state file so Terraform prevents overwriting it with an unrelated workspace state?',
          choices: [
            'lineage',
            'terraform_version metadata',
            'provider_schema cache tag',
            'outputs sensitivity attribute',
          ],
          answerIndex: 0,
          rationale: 'The lineage UUID uniquely identifies a state history; Terraform refuses to push a state file with a mismatched lineage to protect environments from accidental state clobbering.',
        },
      },
      {
        heading: 'Local vs Remote Backends (S3/DynamoDB, AzureRM, GCS, HCP Terraform) & Partial Backend Configuration',
        keyTerms: ['local backend terraform tfstate', 'remote backend s3 native locking', 'azurerm gcs remote state storage', 'hcp terraform cloud block backend', 'partial backend config init flag'],
        content:
          'A **backend** defines where Terraform stores state snapshots and, for enhanced backends like `local` and HCP Terraform (`cloud {}`), where operations execute. By default, Terraform uses the **`local`** backend, writing `terraform.tfstate` and `terraform.tfstate.backup` to the local disk—fine for solo sandboxes, yet unsafe for teams because it lacks shared access, remote encryption, and multi-user locking. Production teams configure a **remote backend** inside `terraform { backend "<type>" { ... } }` (or `terraform { cloud { ... } }` for HCP Terraform): **AWS S3** (supports native S3 lockfiles via `use_lockfile = true` in modern Terraform or classic **DynamoDB** table locking via `dynamodb_table`, plus SSE-KMS encryption), **AzureRM** (Azure Blob Storage with native lease locking), **GCS** (Google Cloud Storage with native object locking), or **HCP Terraform** (versioned encrypted state, locking, and remote runs). Crucially, **`backend` blocks cannot contain variables, locals, or function interpolations** because backends initialize before HCL evaluation! To keep credentials and environment-specific bucket keys out of committed code, use **partial backend configuration**: leave sensitive/varying attributes omitted in `backend.tf` and supply them at initialization time with `terraform init -backend-config=prod.s3.tfbackend` or `-backend-config="key=prod/app.tfstate"`. Changing backends requires re-running `terraform init -migrate-state` (to copy existing state) or `-reconfigure` (to ignore existing state).',
        examples: [
          'Partial backend CLI pattern: Commit `terraform { backend "s3" {} }` and initialize staging via `terraform init -backend-config=env/stage.s3.tfbackend` without hardcoding bucket names or keys.',
          'Migrating local to S3: Add the `backend "s3"` block and execute `terraform init -migrate-state`; Terraform prompts to copy local `terraform.tfstate` cleanly into S3.',
          'Cloud block exclusivity: A configuration may declare either a `terraform { cloud {} }` block OR a `terraform { backend "..." {} }` block—never both simultaneously.',
        ],
        nonExamples: [
          'Writing `bucket = var.state_bucket` inside a `backend "s3"` block—Terraform rejects variable interpolation in backend blocks with an initialization error.',
          'Running `terraform init -reconfigure` when you actually wanted to migrate existing resources from local state to S3—`-reconfigure` starts an empty remote state and strands local state.',
        ],
        misconception:
          'Candidates frequently confuse `terraform init -migrate-state` (copies state from the old backend to the new backend) with `terraform init -reconfigure` (discards the old backend link without migrating state).',
        dataRows: [
          ['Remote Backend Options', 'S3 (`use_lockfile`/DynamoDB) · AzureRM Blob (native lease) · GCS (native) · HCP `cloud {}`', 'Using `local` backend committed into a shared Git repository'],
          ['Partial Backend Config', 'Backend blocks forbid `var.` / `local.` -> pass `-backend-config=file.tfbackend` at `init`', 'Attempting `key = "${var.env}/terraform.tfstate"` inside `backend "s3"`'],
          ['Backend Migration Flags', '`-migrate-state` copies existing state · `-reconfigure` ignores prior state & re-inits clean', 'Running `-reconfigure` expecting Terraform to upload local state to S3 automatically'],
        ],
        retrieval: [
          'Why does Terraform disallow input variables and expressions inside a `terraform { backend "..." {} }` block, and how do teams solve environment reuse?',
          'When switching from a local backend to an S3 backend with existing infrastructure, what flag safely transfers state?',
        ],
        transfer:
          'Backend block = NO variables -> use partial config (`-backend-config=...`). Copy existing state to new backend -> `init -migrate-state`. Switch fresh without copying -> `init -reconfigure`.',
        check: {
          prompt: 'Which terraform init flag supplies omitted bucket, key, or region settings to a partial remote storage block during initialization?',
          choices: [
            '-backend-config',
            '-var-file partial override',
            '-reconfigure state transfer',
            '-upgrade provider lockfile',
          ],
          answerIndex: 0,
          rationale: 'Because backend blocks cannot reference Terraform variables, terraform init -backend-config=<file-or-key=value> injects omitted backend parameters at initialization time.',
        },
      },
      {
        heading: 'State Locking, force-unlock, Encryption at Rest/Transit & Sensitive Data Hygiene',
        keyTerms: ['automatic remote state locking', 'terraform force unlock lock id', 'state encryption at rest transit', 'plaintext secrets in tfstate', 'least privilege backend iam access'],
        content:
          'When multiple engineers or CI pipelines run Terraform against the same workspace concurrently, **state locking** prevents race conditions and state corruption by acquiring an exclusive lock automatically on every state-writing command (`plan`, `apply`, `destroy`, `import`, `state mv`). Backends such as S3 (via `use_lockfile = true` or DynamoDB `LockID`), AzureRM, GCS, Consul, and HCP Terraform support automatic locking; if a runner crashes mid-apply and leaves a stale lock behind, an authorized operator can clear it using **`terraform force-unlock <LOCK_ID>`** ONLY after verifying no other apply process is still running (use `-lock=false` solely for emergency read-only inspection, never for routine writes). Critically, **`terraform.tfstate` ALWAYS stores resource attributes—including database passwords, private keys, and API tokens—in plaintext JSON**, even when variables or outputs are marked `sensitive = true`! Marking an output `sensitive = true` masks CLI terminal display only; it does NOT encrypt state. Therefore, teams MUST: (1) NEVER commit `terraform.tfstate` or `.tfstate.backup` to Git; (2) store state in an encrypted remote backend (TLS in transit + KMS/SSE at rest, or Terraform state encryption); (3) restrict backend bucket/workspace IAM access strictly to least privilege; and (4) use ephemeral/dynamic credentials or Vault where possible.',
        examples: [
          'Stale lock recovery: After a CI runner terminates unexpectedly during `apply`, confirm no runner is active and run `terraform force-unlock 9a7f4c12-3b1e-...` using the Lock ID shown in the error output.',
          'Sensitive-attribute reality check: Setting `sensitive = true` on `variable "db_password"` hides the password from `terraform plan` console logs, yet the plaintext value still appears inside `aws_db_instance` attributes in `terraform.tfstate`.',
          'Defense-in-depth S3 backend: Enable `encrypt = true` with a dedicated KMS key, enforce TLS-only bucket policy, enable S3 bucket versioning for state recovery, and block all public access.',
        ],
        nonExamples: [
          'Running `terraform force-unlock` while a colleague’s `terraform apply` is actively modifying production—two concurrent writes corrupt state and leave orphaned cloud resources.',
          'Committing `terraform.tfstate` to a private GitHub repository believing `sensitive = true` encrypted all secrets inside the file.',
        ],
        misconception:
          'One of the highest-frequency Terraform Associate traps is assuming `sensitive = true` encrypts or redacts values inside `terraform.tfstate`; it ONLY suppresses CLI output, while real protection requires encrypted remote backends with strict IAM/RBAC controls.',
        dataRows: [
          ['Locking & Recovery', 'Automatic on state-writing ops · `terraform force-unlock <LOCK_ID>` only when no run is active', 'Using `-lock=false` routinely in CI pipelines or force-unlocking an active apply'],
          ['Secrets in State', 'State stores resource attributes in plaintext JSON even with `sensitive = true`', 'Believing `sensitive = true` prevents passwords from being written into `terraform.tfstate`'],
          ['Backend Hardening', 'TLS in transit + KMS/SSE at rest + bucket versioning + strict IAM + `.gitignore` local state', 'Storing local `terraform.tfstate` inside a Git repo alongside `.tf` files'],
        ],
        retrieval: [
          'Why does `sensitive = true` on a variable or output NOT eliminate the risk of exposing secrets in `terraform.tfstate`?',
          'What must an operator verify before executing `terraform force-unlock <LOCK_ID>`?',
        ],
        transfer:
          'Locking rule: never disable locks in CI; verify zero active runs before `force-unlock <ID>`. Secrets rule: `sensitive = true` = CLI screen mask ONLY; real state protection = remote backend + TLS + encryption at rest + strict IAM.',
        check: {
          prompt: 'Which CLI command manually releases a stale backend state lock left behind after an unexpectedly terminated CI runner?',
          choices: [
            'terraform force-unlock',
            'terraform state unlock-all',
            'terraform init lock-reset',
            'terraform apply lock-false',
          ],
          answerIndex: 0,
          rationale: 'terraform force-unlock <LOCK_ID> clears an orphaned state lock after confirming no other Terraform process is actively writing to the backend.',
        },
      },
      {
        heading: 'State Operations — terraform state list/show/mv/rm, moved Blocks, removed Blocks & import Blocks vs terraform import',
        keyTerms: ['terraform state list show mv rm', 'declarative moved refactoring block', 'declarative removed forget block', 'import block generate config out', 'terraform import cli state only'],
        content:
          'Refactoring live infrastructure without downtime requires updating state addresses cleanly. The CLI **`terraform state`** family inspects and mutates state safely: **`list`** enumerates all tracked resource addresses, **`show <addr>`** prints every cached attribute of one resource, **`mv <src> <dst>`** renames a resource or moves it into a child module without destroying the real cloud object, **`rm <addr>`** removes a resource from Terraform management without deleting the real cloud resource, and **`pull`/`push`** downloads or uploads raw state JSON. Modern Terraform (1.1+) strongly favors **declarative, version-controlled refactoring blocks** that execute cleanly inside normal `plan`/`apply` CI pipelines: **`moved { from = ... to = ... }`** renames or modularizes resources transparently without manual CLI state locks, and **`removed { from = ... lifecycle { destroy = false } }`** (Terraform 1.7+) declaratively stops tracking a resource without destroying it. Similarly, adopting pre-existing cloud infrastructure uses either legacy **`terraform import <addr> <id>`** (imperatively writes directly to state—does NOT generate `.tf` HCL, so you must write the resource block manually first) OR the modern declarative **`import { to = <addr> id = "<cloud-id>" }`** block (Terraform 1.5+), which previews imports inside `terraform plan`, works in HCP Terraform remote runs, and pairs with **`terraform plan -generate-config-out=generated.tf`** to scaffold starter HCL automatically.',
        examples: [
          'Declarative module refactor: Add `moved { from = aws_s3_bucket.logs to = module.logging.aws_s3_bucket.logs }` so teammates and CI pipelines apply the rename safely with zero downtime.',
          'Stop managing without deleting: Run `terraform state rm aws_route53_zone.legacy` (or add a `removed` block with `destroy = false`) so the DNS zone stays live in AWS while leaving Terraform state.',
          'Declarative bulk import: Place `import { to = aws_vpc.existing id = "vpc-09ab12cd" }` in HCL and run `terraform plan -generate-config-out=vpc.tf` to preview and generate starter configuration.',
        ],
        nonExamples: [
          'Running `terraform state rm` expecting Terraform to delete the real EC2 instance or S3 bucket from AWS—`state rm` forgets the resource in state while leaving real cloud infrastructure intact.',
          'Running `terraform import aws_s3_bucket.data my-bucket` expecting Terraform to auto-create the `resource "aws_s3_bucket" "data"` block in HCL—CLI `terraform import` updates state ONLY.',
        ],
        misconception:
          'Candidates often confuse `terraform state rm` (removes from state ONLY—real infrastructure keeps running) with `terraform destroy -target=...` (deletes real cloud infrastructure AND removes it from state).',
        dataRows: [
          ['Inspect & Refactor CLI', '`state list` · `state show` · `state mv` (rename, no destroy) · `state rm` (forget, keep cloud)', 'Thinking `state rm` deletes real infrastructure in the cloud provider'],
          ['Declarative Refactoring', '`moved { from = ... to = ... }` & `removed { from = ... lifecycle { destroy = false } }`', 'Running manual `state mv` commands against HCP Terraform remote workspaces unnecessarily'],
          ['CLI vs. Block Import', 'CLI `terraform import` = state only (no plan/HCL) · `import {}` block = planned + `-generate-config-out`', 'Assuming legacy CLI `terraform import` automatically writes `.tf` configuration files'],
        ],
        retrieval: [
          'What are two operational advantages of a declarative `moved {}` block over running `terraform state mv` manually?',
          'How does the declarative `import {}` block (with `-generate-config-out`) improve on the legacy `terraform import` CLI command?',
        ],
        transfer:
          'Quick state-command router: list tracked objects -> `state list`; inspect attributes -> `state show`; rename/modularize safely -> `moved {}` (or `state mv`); untrack without destroying -> `removed {}` (or `state rm`); adopt existing infra -> `import {}` block.',
        check: {
          prompt: 'Which declarative HCL block allows teams to rename a resource or move it into a child module during a normal plan and apply cycle without destroying the real object?',
          choices: [
            'moved',
            'import configuration block',
            'removed lifecycle block',
            'lifecycle replace_triggered_by',
          ],
          answerIndex: 0,
          rationale: 'A moved block records the old and new resource addresses in version-controlled HCL so Terraform updates state in place during normal plan and apply runs without recreating infrastructure.',
        },
      },
      {
        heading: 'Drift Detection, -refresh-only, -replace vs Deprecated taint & Debugging TF_LOG',
        keyTerms: ['infrastructure configuration drift', 'terraform apply refresh only', 'terraform apply replace flag', 'deprecated terraform taint command', 'tf log trace debug tf log path'],
        content:
          '**Configuration drift** occurs whenever real-world cloud infrastructure diverges from Terraform state due to emergency console edits, external scripts, or out-of-band deletions. During a normal `plan`/`apply`, Terraform refreshes state in memory and proposes reverting drifted attributes back to HCL. When an emergency manual fix SHOULD be accepted into state without modifying cloud resources, run **`terraform plan -refresh-only`** followed by **`terraform apply -refresh-only`** (which supersedes the deprecated `terraform refresh` command because it shows an explicit diff and prompts for confirmation before writing state!). To intentionally force recreation of a degraded or misbehaving resource on the next run, use **`terraform apply -replace="<RESOURCE_ADDRESS>"`** (or `terraform plan -replace=...`), which replaces the deprecated **`terraform taint`** / `untaint` commands—unlike `taint`, `-replace` does not mutate shared state ahead of time and displays the full replacement impact cleanly during planning. For troubleshooting provider crashes, HTTP API errors, or plugin protocol failures, set the **`TF_LOG`** environment variable across five verbosity levels from most to least verbose: **`TRACE`**, **`DEBUG`**, **`INFO`**, **`WARN`**, and **`ERROR`** (`JSON` is also supported), narrow output with `TF_LOG_CORE` or `TF_LOG_PROVIDER`, and persist diagnostic logs to disk using **`TF_LOG_PATH=./terraform.log`**.',
        examples: [
          'Safe state reconciliation: After ops widened a security group rule during an outage and updated HCL to match, run `terraform apply -refresh-only` to review and sync state without touching live traffic.',
          'Forced instance replacement: Replace a corrupted EC2 instance cleanly via `terraform apply -replace="aws_instance.worker[2]"` instead of mutating shared state with deprecated `terraform taint`.',
          'Capture full HTTP diagnostics: Export `TF_LOG=TRACE` and `TF_LOG_PATH=./debug.log` before running `terraform apply` so both Terraform Core and provider RPC calls are captured to file.',
        ],
        nonExamples: [
          'Running legacy `terraform refresh` directly in production—it mutates state immediately without showing a confirmation prompt, risking accidental bulk deletions if credentials or endpoints fail.',
          'Setting `TF_LOG_PATH=./tf.log` without also setting `TF_LOG`—nothing is written to the log file unless a valid `TF_LOG` severity level is enabled.',
        ],
        misconception:
          'Candidates often think `TF_LOG=DEBUG` is the highest verbosity level or that `-refresh-only` modifies cloud resources; **`TRACE`** is the most verbose logging level, and `-refresh-only` updates ONLY `terraform.tfstate` (never real cloud infrastructure).',
        dataRows: [
          ['Drift Reconciliation', '`plan/apply -refresh-only` safely previews & updates state only (replaces deprecated `refresh`)', 'Using deprecated `terraform refresh` which overwrites state with no confirmation prompt'],
          ['Forced Recreation', '`apply -replace="<addr>"` plans replacement safely (replaces deprecated `terraform taint`)', 'Using `terraform taint` which mutates shared state before anyone reviews the replacement plan'],
          ['Diagnostic Logging', '`TF_LOG` levels: `TRACE` (most) > `DEBUG` > `INFO` > `WARN` > `ERROR` + `TF_LOG_PATH`', 'Setting `TF_LOG_PATH` without enabling `TF_LOG`, or thinking `DEBUG` is more verbose than `TRACE`'],
        ],
        retrieval: [
          'Why did HashiCorp recommend `terraform apply -replace=<addr>` over `terraform taint` and `terraform apply -refresh-only` over `terraform refresh`?',
          'List the five standard `TF_LOG` verbosity levels in order from most verbose to least verbose, and name the variable that writes logs to a file.',
        ],
        transfer:
          'Remember the modern replacements: deprecated `refresh` -> `-refresh-only` (updates state only with preview); deprecated `taint` -> `-replace=<addr>` (safe planned recreate); deepest debug -> `TF_LOG=TRACE` + `TF_LOG_PATH`.',
        check: {
          prompt: 'Which TF_LOG environment variable setting emits the highest level of diagnostic detail including Terraform Core and provider plugin traces?',
          choices: [
            'TRACE',
            'DEBUG verbose output',
            'ERROR critical stream',
            'INFO standard telemetry',
          ],
          answerIndex: 0,
          rationale: 'TRACE is the most verbose TF_LOG level (above DEBUG, INFO, WARN, and ERROR), capturing detailed internal execution and provider RPC communication.',
        },
      },
    ],
  },
  {
    unit: 3,
    title: 'Chapter 3: Modules, Variables, Expressions & HCL Functions (Module Scope, Precedence, Dynamic HCL & Functions)',
    summary:
      'Compose reusable root and child modules with Registry version pinning; design strongly typed input variables, locals, outputs, and validation rules; master exact variable definition precedence and sensitivity rules; write conditional, for, splat, and dynamic block expressions; and evaluate cidrsubnet, cidrhost, collection, and template functions in terraform console.',
    sections: [
      {
        heading: 'Root vs Child Modules, Public & Private Registry Sources, Semantic Pinning & Variable Scope',
        keyTerms: ['root module working directory', 'child module source invocation', 'terraform registry version pinning', 'module encapsulation variable scope', 'terraform get init module install'],
        content:
          'Every Terraform configuration contains at least one module: the **root module**, consisting of the `.tf` files in the main working directory where `terraform` commands run. Reusable subdirectories or external repositories called via a `module "<NAME>" { source = "..." }` block are **child modules**. Child modules can load from **local paths** (must begin with `./` or a parent-relative prefix, e.g., `./modules/vpc`—local sources do NOT support a `version` argument), **Terraform Public Registry** (`<NAMESPACE>/<NAME>/<PROVIDER>`, e.g., `terraform-aws-modules/vpc/aws`), **Private Registry** (`<HOSTNAME>/<NAMESPACE>/<NAME>/<PROVIDER>`, e.g., `app.terraform.io/acme/vpc/aws`), or **Git / HTTP / S3 / GCS URLs** (pinning Git refs via `?ref=v2.1.0`). Registry modules SHOULD always pin releases using the **`version`** meta-argument (for example, `version = "~> 5.1"`). Modules enforce strict **encapsulation (variable scope)**: a child module CANNOT implicitly read the root module’s variables or locals, and the root module CANNOT read resources inside a child module unless the child explicitly exposes them via an **`output`** block (`module.<MOD_NAME>.<OUTPUT_NAME>`). Whenever you add a new `module` block or change its `source`/`version`, run **`terraform init`** (or `terraform get`) to download the module into `.terraform/modules/`.',
        examples: [
          'Public Registry pinned call: `module "vpc" { source = "terraform-aws-modules/vpc/aws" version = "~> 5.5" cidr = "10.0.0.0/16" }`.',
          'Accessing child output: Expose `output "vpc_id" { value = aws_vpc.this.id }` inside `./modules/vpc`, then reference `vpc_id = module.vpc.vpc_id` in the root module.',
          'Git tag pinning: `source = "git::https://example.com/infra-modules.git//networking/vpc/?ref=v3.2.0"` selects the `networking/vpc` subdirectory at immutable tag `v3.2.0`.',
        ],
        nonExamples: [
          'Adding `version = "~> 1.0"` inside a `module` block whose `source = "./modules/network"`—Terraform rejects `version` on local path modules.',
          'Attempting to read `module.vpc.aws_vpc.main.id` directly from the root module—child resources are encapsulated and only exposed via child `output` values.',
        ],
        misconception:
          'Candidates often think child modules automatically inherit root `variable` values or `local` values; every required input must be explicitly passed as an argument inside the `module` block, and every returned value requires a child `output` block.',
        dataRows: [
          ['Registry Source Syntax', 'Public: `<NS>/<NAME>/<PROV>` · Private: `<HOST>/<NS>/<NAME>/<PROV>` · Local: `./path`', 'Using `version = ...` on a local `./modules/...` path or omitting `./` prefix'],
          ['Module Encapsulation', 'Pass inputs explicitly into `module {}` · Read outputs via `module.<name>.<output>`', 'Referencing `module.net.aws_subnet.priv.id` directly without a child `output` block'],
          ['Module Installation', 'Run `terraform init` (or `terraform get`) after adding/changing module sources', 'Editing a `module` source URL and running `terraform plan` directly without re-initializing'],
        ],
        retrieval: [
          'What syntax distinguishes a Terraform Public Registry module address from a Private Registry module address?',
          'How does a root module access an attribute created inside a child module?',
        ],
        transfer:
          'Check module scope ruthlessly: inputs flow IN via `module` block arguments; outputs flow OUT via `output` blocks referenced as `module.<name>.<out>`; Registry sources pin with `version`; Git sources pin with `?ref=`; local paths start with `./` (or parent-relative paths) with NO `version`.',
        check: {
          prompt: 'How does a root module retrieve a subnet identifier created inside a child module named network?',
          choices: [
            'module.network.<output_name>',
            'var.network.subnet_identifier',
            'data.module.network.subnet_id',
            'local.network.aws_subnet.id',
          ],
          answerIndex: 0,
          rationale: 'Child modules encapsulate internal resources; the child must define an output block, which the parent accesses using the module.<MODULE_NAME>.<OUTPUT_NAME> expression.',
        },
      },
      {
        heading: 'Input Variables, outputs, locals, Type Constraints (string/number/bool/list/set/map/object) & Validation Blocks',
        keyTerms: ['input variable type constraints', 'primitive collection structural types', 'local values dry expressions', 'output value root display', 'variable custom validation block'],
        content:
          'Terraform offers three named value mechanisms: **Input Variables (`variable`)** parameterize modules from the outside; **Local Values (`locals`)** name reusable internal expressions (avoiding repetition, referenced as `local.<name>`) that CANNOT be overridden from the CLI or `.tfvars`; and **Output Values (`output`)** export attributes to parent modules, display results after root `terraform apply` (or via `terraform output`), and expose values for `terraform_remote_state`. Input variables support strict **type constraints** across three categories: **Primitives** (`string`, `number`, `bool`), **Collections** where every element shares one type (`list(T)` ordered with duplicates allowed, `set(T)` unordered and automatically deduplicated, `map(T)` keyed by strings), and **Structural types** allowing mixed per-field types (`object({ name = string, port = number })` with optional attributes via `optional(type, default)`, and `tuple([string, number, bool])`). Adding one or more **`validation { condition = ... error_message = "..." }`** blocks inside a `variable` enforces custom domain rules (such as regex prefix checks or CIDR ranges) early during plan/validate, while **`nullable = false`** rejects explicit `null` values.',
        examples: [
          'Structural object with optional field: `type = object({ name = string, replicas = optional(number, 2) })` enforces named fields of mixed types with a safe default.',
          'Custom validation rule: `validation { condition = can(regex("^ami-", var.ami_id)) error_message = "AMI ID must start with ami-." }` catches malformed inputs before any cloud API call.',
          'Root vs. child outputs: Root module outputs print automatically at the end of `terraform apply` and can be queried via `terraform output -raw vpc_id`; child outputs do NOT print unless re-exported by the root.',
        ],
        nonExamples: [
          'Trying to override a `locals` entry using `terraform apply -var="env=prod"`—only `variable` blocks accept external values; `locals` are computed internally.',
          'Assuming `set(string)` preserves element ordering or duplicate strings—sets are unordered and automatically deduplicate identical values.',
        ],
        misconception:
          'Candidates frequently confuse `map(string)` (uniform value type, arbitrary keys) with `object({...})` (fixed schema keys, heterogeneous value types), or expect child module `output` values to print automatically on the terminal without being re-output by the root module.',
        dataRows: [
          ['Variables vs. Locals', '`variable` = external inputs (overridable) · `locals` = internal DRY constants (`local.x`)', 'Attempting to pass `-var` flags to overwrite a `locals` value'],
          ['Collections vs. Structural', '`list`/`set`/`map` = homogeneous elements · `object`/`tuple` = heterogeneous types', 'Declaring `map(any)` expecting mixed string/bool/number values without type coercion'],
          ['Validation & Outputs', '`validation { condition + error_message }` checks inputs · Root `output` prints after `apply`', 'Expecting child module outputs to print on `terraform apply` without root re-export'],
        ],
        retrieval: [
          'What is the key difference between a `map` type constraint and an `object` type constraint in Terraform HCL?',
          'Why do child module `output` values not appear in `terraform output` unless the root module defines a corresponding output?',
        ],
        transfer:
          'Type picker: same type ordered -> `list`; same type unique unordered -> `set`; same type string-keyed -> `map`; mixed named fields -> `object`; mixed positional fields -> `tuple`. Internal constant -> `locals`; external input -> `variable`.',
        check: {
          prompt: 'Which Terraform HCL block defines reusable internal computed values that cannot be overridden via -var flags or tfvars files?',
          choices: [
            'locals',
            'variable default declaration',
            'output root module value',
            'terraform required_version block',
          ],
          answerIndex: 0,
          rationale: 'A locals block defines module-scoped internal expressions referenced as local.<name> to avoid repetition and cannot be supplied externally via CLI flags or tfvars.',
        },
      },
      {
        heading: 'Variable Definition Precedence Order (TF_VAR_, terraform.tfvars, *.auto.tfvars, -var) & sensitive = true',
        keyTerms: ['variable definition precedence order', 'tf var environment prefix', 'auto tfvars lexical loading', 'cli var and var file override', 'sensitive variable cli redaction'],
        content:
          'When the same input variable receives values from multiple sources, Terraform resolves the winner using a strict **lowest-to-highest precedence hierarchy**: **(1)** `default` argument in the `variable` block (lowest); **(2)** environment variables named **`TF_VAR_<name>`** (case-sensitive match to the HCL variable name); **(3)** **`terraform.tfvars`** if present; **(4)** **`terraform.tfvars.json`** if present; **(5)** any **`*.auto.tfvars`** or **`*.auto.tfvars.json`** files processed in **lexical (alphabetical)** order (later filename wins); and **(6)** **`-var`** and **`-var-file`** CLI flags (highest—processed in exact command-line order so the **last flag wins**!). Notice a classic trap: a file named `prod.tfvars` (without `.auto.tfvars`) is **NOT** loaded automatically; you must explicitly pass `-var-file=prod.tfvars`. If a variable has no `default` and no value from any source, Terraform prompts interactively during `plan`/`apply` (or fails in CI with `-input=false`). Marking a variable **`sensitive = true`** masks its value as `(sensitive value)` in CLI `plan`/`apply` output and propagates sensitivity to derived outputs (requiring any `output` referencing a sensitive value to ALSO declare `sensitive = true`), yet as covered in Domain 2, it STILL persists in plaintext inside `terraform.tfstate`.',
        examples: [
          'Exact precedence workout: Given `default = "t3.micro"`, `TF_VAR_size="t3.small"`, `terraform.tfvars` setting `"t3.medium"`, `z.auto.tfvars` setting `"t3.large"`, and `-var="size=t3.xlarge"`, the CLI `-var` flag wins (`"t3.xlarge"`).',
          'CLI ordering rule: In `terraform apply -var="env=dev" -var-file=prod.tfvars`, the `-var-file=prod.tfvars` flag appears LAST on the command line, so `prod.tfvars` overrides `-var="env=dev"`.',
          'Sensitivity propagation: Referencing `var.api_token` (`sensitive = true`) inside an `output` block without adding `sensitive = true` to the `output` fails validation until the output is also marked sensitive (or explicitly unwrapped with `nonsensitive()`).',
        ],
        nonExamples: [
          'Creating `staging.tfvars` in the root directory expecting Terraform to load it automatically—only `terraform.tfvars`, `terraform.tfvars.json`, and `*.auto.tfvars(.json)` autoload.',
          'Assuming `TF_VAR_region` overrides `terraform.tfvars`—environment variables have LOWER precedence than `terraform.tfvars`, `*.auto.tfvars`, and CLI flags.',
        ],
        misconception:
          'Candidates routinely rank `TF_VAR_` environment variables HIGHER than `terraform.tfvars` because many 12-factor apps let env vars override config files; in Terraform, `TF_VAR_` sits right above `default` and is overridden by EVERY `.tfvars` file and CLI flag!',
        dataRows: [
          ['Precedence Ladder (Low->High)', '1.`default` < 2.`TF_VAR_` < 3.`terraform.tfvars` < 4.`.json` < 5.`*.auto.tfvars` < 6.`-var`/`-var-file`', 'Assuming `TF_VAR_` beats `terraform.tfvars` or forgetting `-var`/`-var-file` last-flag-wins'],
          ['Autoloading Rules', 'Autoloads ONLY `terraform.tfvars(.json)` and `*.auto.tfvars(.json)` (lexical order)', 'Naming a file `prod.tfvars` and expecting Terraform to read it without `-var-file`'],
          ['Sensitivity Propagation', '`sensitive = true` masks CLI output and forces dependent `output` blocks to set `sensitive = true`', 'Assuming `sensitive = true` encrypts values inside `terraform.tfstate`'],
        ],
        retrieval: [
          'Rank `*.auto.tfvars`, `TF_VAR_name`, `-var-file`, `default`, and `terraform.tfvars` from lowest to highest precedence.',
          'What happens if two CLI flags (`-var="tier=web" -var-file=override.tfvars`) define the same variable on one command line?',
        ],
        transfer:
          'Memorize the 6-step precedence mnemonic: **D-E-T-J-A-C** (`Default` < `Env TF_VAR_` < `Terraform.tfvars` < `Json` < `Auto.tfvars` < `CLI -var/-var-file` last wins).',
        check: {
          prompt: 'Which external input source has the lowest override priority among non-default assignments when multiple sources specify the same parameter?',
          choices: [
            'TF_VAR_ environment variable',
            'terraform.tfvars project file',
            'prod.auto.tfvars autoloaded file',
            'CLI -var-file command flag',
          ],
          answerIndex: 0,
          rationale: 'External variable precedence runs from TF_VAR_ environment variables (lowest external source) up through terraform.tfvars, terraform.tfvars.json, *.auto.tfvars, and CLI -var/-var-file flags (highest).',
        },
      },
      {
        heading: 'Expressions — Conditional Ternary, for Expressions, Splat [*], dynamic Blocks & Templates',
        keyTerms: ['conditional ternary expression syntax', 'for expression list map comprehension', 'splat operator star projection', 'dynamic nested configuration blocks', 'heredoc string template directives'],
        content:
          'HCL provides expressive constructs to generate clean, DRY configurations without imperative code. **Conditional `?:` expressions** follow `condition? true_val : false_val` (both branches must return compatible types; commonly paired with `count = var.create_nat? 1 : 0`). **`for` expressions** transform collections: square brackets `[for s in var.names : upper(s) if s != ""]` return a **tuple/list**, whereas curly braces `{for k, v in var.map : k => upper(v)}` return an **object/map** (append `...` after the value, `{for u in var.users : u.role => u.name...}`, to group duplicate keys into lists!). The **splat operator `[*]`** concisely extracts one attribute across a list of objects or `count`-created resources (for example, `aws_instance.web[*].private_ip` replaces `[for i in aws_instance.web : i.private_ip]`; note that splat works on lists/tuples—not maps created by `for_each`, which require `values(aws_instance.web)[*].private_ip`). **`dynamic "<BLOCK_LABEL>"`** blocks programmatically generate repeatable **nested** configuration blocks inside a resource (such as `ingress` rules in an `aws_security_group`), iterating over `for_each` and referencing the current item via `<BLOCK_LABEL>.value` (or a custom `iterator` name)—note that `dynamic` creates nested blocks, NEVER top-level `resource` blocks. Finally, **string templates** interpolate with `${...}`, support `%{ if ... }...%{ endif }` and `%{ for ... }...%{ endfor }` directives, and trim indentation cleanly via indented heredocs (`<<-EOT`).',
        examples: [
          'Map grouping with ellipsis: `{for s in var.subnets : s.az => s.id...}` groups multiple subnet IDs under each Availability Zone key without duplicate-key collisions.',
          'Splat on `for_each` resources: Because `for_each` produces a map rather than a list, extract all IDs with `values(aws_subnet.priv)[*].id` or `[for s in aws_subnet.priv : s.id]`.',
          'Dynamic security group rules: `dynamic "ingress" { for_each = var.ports content { from_port = ingress.value to_port = ingress.value protocol = "tcp" } }` eliminates copy-pasted ingress stanzas.',
        ],
        nonExamples: [
          'Attempting `aws_instance.app[*].id` directly on a resource created with `for_each`—splat operates on lists, so applying `[*]` to a map raises an error unless wrapped in `values(...)`.',
          'Using a `dynamic "resource"` block to generate multiple top-level resources—`dynamic` is strictly for repeatable nested blocks inside a resource, data source, or provider.',
        ],
        misconception:
          'Candidates frequently forget that `[*]` splat expressions do NOT work directly on `for_each` resource maps, and that `dynamic` blocks only repeat nested configuration blocks (like `ingress` or `tag`), never top-level `resource` blocks.',
        dataRows: [
          ['`for` Expressions', '`[for x in list : ... if ...]` -> list · `{for k,v in map : k => v...}` -> grouped map', 'Using `[...]` when expecting an object or omitting `...` when keys repeat'],
          ['Splat Operator `[*]`', 'Concise projection over lists (`aws_instance.web[*].id`) · Wrap `for_each` maps with `values()`', 'Applying `[*]` directly to a `for_each` map resource without `values()`'],
          ['`dynamic` Blocks', 'Generates repeatable NESTED blocks inside a resource via `for_each` + `content {}`', 'Trying to generate top-level `resource` blocks with `dynamic` instead of resource `for_each`'],
        ],
        retrieval: [
          'Why does `{for u in var.users : u.team => u.email}` fail if two users belong to the same team, and what three-character suffix fixes it?',
          'How do you extract all `id` attributes from a resource configured with `for_each` using the splat operator?',
        ],
        transfer:
          'Match HCL constructs cleanly: 2-way branch -> `?:`; filter/transform list or map -> `for`; list attribute shorthand -> `[*]`; repeatable nested block (`ingress`, `ebs_block_device`) -> `dynamic`; whitespace-trimmed multiline string -> `<<-EOF`.',
        check: {
          prompt: 'Which HCL construct programmatically generates repeatable nested blocks such as security group ingress rules inside a single resource?',
          choices: [
            'dynamic block',
            'for_each top-level resource',
            'splat star projection syntax',
            'count integer resource scaling',
          ],
          answerIndex: 0,
          rationale: 'A dynamic block iterates over a collection with for_each and emits repeated nested content blocks (such as ingress rules) within a single enclosing resource.',
        },
      },
      {
        heading: 'Built-in Functions — cidrsubnet, cidrhost, merge, flatten, distinct, coalesce, lookup, try/can, file/templatefile & terraform console',
        keyTerms: ['cidrsubnet cidrhost ip math', 'merge flatten distinct collection', 'coalesce lookup try can fallback', 'file templatefile external rendering', 'terraform console interactive evaluator'],
        content:
          'Terraform ships with built-in functions (user-defined custom functions are NOT supported in pure HCL, though provider-defined functions exist in Terraform 1.8+) that you can test interactively against live state and variables inside **`terraform console`**. **IP networking functions** are classic exam staples: **`cidrsubnet(prefix, newbits, netnum)`** extends the prefix mask by `newbits` (creating `2^newbits` equal sub-blocks) and returns block `netnum` (`0`-indexed)—for example, `cidrsubnet("10.0.0.0/16", 8, 2)` yields **`10.0.2.0/24`**, and `cidrsubnet("192.168.0.0/24", 2, 1)` yields **`192.168.0.64/26`**; **`cidrhost(prefix, hostnum)`** computes a specific host IP inside a subnet (negative offsets count backward from the end, e.g., `cidrhost("10.0.1.0/24", -2)` = **`10.0.1.254`**). **Collection & map functions** power modular data shaping: **`merge(m1, m2)`** combines maps with **later maps winning** duplicate keys; **`flatten(list)`** unwraps nested lists into a single flat list; **`distinct(list)`** removes duplicates preserving first occurrence; **`setproduct(a, b)`** computes the Cartesian product; **`slice`**, **`range`**, **`chunklist`**, **`max`**, and **`min`** manipulate numeric/list ranges. **Defensive & file functions** handle missing data cleanly: **`coalesce(...)`** returns the first non-null, non-empty string; **`lookup(map, key, default)`** fetches a key with a safe fallback; **`try(expr1, expr2)`** returns the first error-free expression while **`can(expr)`** returns `true`/`false` (ideal for `validation` blocks); and **`file(path)`** reads a raw file while **`templatefile(path, vars)`** renders an external template with variable substitution.',
        examples: [
          'Exact `cidrsubnet` trace: `cidrsubnet("10.0.0.0/16", 4, 2)` -> new mask `/16 + 4 = /20`, step size `2^(24-20) = 16` in octet 3 -> `netnum 2` gives `10.0.32.0/20`.',
          'Exact `merge` precedence: `merge({ env = "dev", app = "api" }, { env = "prod" })` evaluates to `{ env = "prod", app = "api" }` because later arguments overwrite earlier keys.',
          'Interactive verification: Launch `terraform console` to test `cidrhost("10.12.112.0/20", 16)` (`"10.12.112.16"`) or `try(var.cfg.port, 443)` before running `terraform plan`.',
        ],
        nonExamples: [
          'Calling `file()` when you need `${var}` placeholder rendering inside a cloud-init or IAM policy file—`file()` returns raw literal bytes without interpolation; use `templatefile(path, vars)` instead.',
          'Assuming `terraform console` modifies real cloud resources or state—it is a read-only interactive expression evaluator.',
        ],
        misconception:
          'Candidates often miscalculate `cidrsubnet` by thinking `newbits` is the FINAL mask (writing `cidrsubnet("10.0.0.0/16", 24, 1)` instead of `8`), or confuse `try()` (returns the evaluated value) with `can()` (returns a boolean `true`/`false`).',
        dataRows: [
          ['IP Network Math', '`cidrsubnet(cidr, +newbits, netnum)` -> `2^newbits` splits · `cidrhost(cidr, offset)`', 'Passing final mask `24` as `newbits` instead of additional bits `8`'],
          ['Map & List Functions', '`merge` (last wins) · `flatten` · `distinct` · `setproduct` · `coalesce` · `lookup`', 'Expecting `merge(a, b)` to keep keys from `a` when `b` defines the same key'],
          ['Error & File Helpers', '`try()` returns value · `can()` returns bool · `file()` raw · `templatefile()` renders vars', 'Using `file()` to interpolate variables or forgetting `terraform console` for live tests'],
        ],
        retrieval: [
          'Evaluate `cidrsubnet("10.0.0.0/16", 4, 1)` and `cidrhost("10.0.1.0/24", -2)` step by step.',
          'When should you choose `can()` over `try()`, and when should you choose `templatefile()` over `file()`?',
        ],
        transfer:
          'Check `cidrsubnet` in 3 seconds: `newMask = oldMask + newbits`; total subnets = `2^newbits`; index starts at `0`. Use `can()` in `validation` blocks, `try()` for fallback values, `templatefile()` for rendered configs, and `terraform console` to verify.',
        check: {
          prompt: 'Which interactive Terraform CLI command lets engineers test built-in functions such as cidrsubnet and merge against the current state without modifying infrastructure?',
          choices: [
            'terraform console',
            'terraform validate expression mode',
            'terraform apply dry-run shell',
            'terraform output interactive repl',
          ],
          answerIndex: 0,
          rationale: 'terraform console opens a read-only interactive shell for evaluating HCL expressions, built-in functions, variables, and state attributes safely.',
        },
      },
    ],
  },
  {
    unit: 4,
    title: 'Chapter 4: HCP Terraform, Workspaces & Enterprise Governance (Workspaces, Runs, Private Registry, Sentinel/OPA & Security)',
    summary:
      'Contrast CLI workspaces with HCP Terraform workspaces; configure Remote, Local, and Agent execution modes with speculative plans; share modules, providers, Variable Sets, and Run Triggers; enforce Sentinel and OPA Policy-as-Code with Cost Estimation; and secure organizations via RBAC, audit logs, Dynamic OIDC Credentials, and Vault.',
    sections: [
      {
        heading: 'CLI Workspaces (default vs Named) vs HCP Terraform Workspaces',
        keyTerms: ['cli default workspace undeletable', 'terraform workspace new select list', 'terraform workspace interpolation name', 'hcp terraform isolated workspaces', 'cli vs hcp workspace boundaries'],
        content:
          'Both Terraform OSS CLI and **HCP Terraform** (formerly Terraform Cloud) use the word **workspace**, yet they serve distinct operational roles. Every CLI working directory starts in the **`default`** workspace (which can NEVER be deleted). Running `terraform workspace new staging`, `select`, `list`, `show`, or `delete` creates additional named CLI workspaces that share the **same HCL files and same backend** (storing separate state files under `terraform.tfstate.d/<name>/` locally or prefixed keys remotely) and expose the current name via **`${terraform.workspace}`**. CLI workspaces are ideal for testing short-lived feature branches against identical infrastructure, yet HashiCorp explicitly warns against using CLI workspaces alone for strict `dev`/`stage`/`prod` isolation because they share one backend, one set of IAM credentials, and no per-workspace RBAC. By contrast, **HCP Terraform Workspaces** are full operational boundaries: each workspace owns its own encrypted, versioned state history, dedicated environment/Terraform variables, cloud credentials, RBAC team permissions, VCS branch/directory trigger, run history, and policy attachments—making HCP Terraform workspaces the recommended architecture for separating environments and teams.',
        examples: [
          'CLI workspace sizing branch: `instance_type = terraform.workspace == "prod"? "m6i.large" : "t3.micro"` adapts resource sizing dynamically inside one shared CLI configuration.',
          'Safe CLI cleanup: You cannot delete the currently selected workspace or the `default` workspace—first switch (`terraform workspace select default`), destroy resources, and then run `terraform workspace delete feature-a`.',
          'HCP Terraform separation: Create separate HCP workspaces `payments-dev` and `payments-prod` with distinct AWS OIDC roles, different RBAC approver teams, and isolated state encryption.',
        ],
        nonExamples: [
          'Running `terraform workspace delete default`—Terraform refuses because the `default` CLI workspace is permanent and cannot be removed.',
          'Assuming CLI workspaces provide separate RBAC permissions or separate AWS accounts automatically—CLI workspaces share one backend and whoever runs the CLI uses their local credentials.',
        ],
        misconception:
          'Candidates frequently equate CLI workspaces with HCP Terraform workspaces; remember that CLI workspaces are merely multiple state files sharing one backend/config, whereas HCP Terraform workspaces are full self-contained units with independent variables, credentials, RBAC, and run logs.',
        dataRows: [
          ['CLI Workspaces', '`default` (undeletable) + named workspaces (`new`/`select`/`list`/`delete`) · `${terraform.workspace}`', 'Attempting to delete `default` or relying on CLI workspaces for strict prod/dev IAM isolation'],
          ['HCP Workspaces', 'Isolated state history, variables, OIDC credentials, RBAC teams, VCS links & run logs', 'Confusing HCP workspaces with shared-backend CLI workspaces'],
          ['Workspace Selection', 'Local state moves to `terraform.tfstate.d/<ws>/` for non-default CLI workspaces', 'Looking for a named workspace’s local state in root `terraform.tfstate`'],
        ],
        retrieval: [
          'Why does HashiCorp advise against using CLI workspaces alone to isolate production and development accounts?',
          'Which CLI workspace can never be deleted, and what expression interpolates the active workspace name in HCL?',
        ],
        transfer:
          'Compare quickly: CLI workspace = shared backend + `terraform.workspace` + undeletable `default` (good for ephemeral branches); HCP Terraform workspace = isolated state + separate vars/creds + RBAC + run history (built for prod/stage/dev separation).',
        check: {
          prompt: 'Which built-in HCL expression resolves to the name of the currently active CLI workspace?',
          choices: [
            'terraform.workspace',
            'var.workspace_name value',
            'local.current_workspace_id',
            'path.workspace_directory',
          ],
          answerIndex: 0,
          rationale: 'Terraform exposes the active workspace name through the built-in terraform.workspace expression so configurations can derive workspace-specific names or sizing.',
        },
      },
      {
        heading: 'HCP Terraform Execution Modes (Remote/Local/Agent), VCS/CLI/API-Driven Runs & Speculative Plans',
        keyTerms: ['hcp remote local agent execution', 'vcs driven pull request workflow', 'cli driven remote run streaming', 'api driven ci cd integration', 'speculative plan read only preview'],
        content:
          'HCP Terraform supports three **Execution Modes** configured per workspace: **(1) Remote** (default—HCP Terraform executes `plan` and `apply` inside managed ephemeral cloud workers with encrypted state, policy checks, and UI approvals); **(2) Local** (HCP Terraform acts purely as a secure remote state backend while `plan`/`apply` run on the local machine—Sentinel/OPA and Cost Estimation do NOT run in Local mode); and **(3) Agent** (self-hosted **HCP Terraform Agents** pull jobs over outbound HTTPS from inside private VPCs or on-premises networks to reach private APIs without exposing inbound firewall ports). Runs enter HCP Terraform via three workflows: **VCS-driven** (GitHub/GitLab/Bitbucket/Azure DevOps commits trigger automatic plans on the tracked branch, while pull requests trigger **speculative plans**—read-only plan previews that can NEVER be applied and never lock state), **CLI-driven** (engineers run `terraform plan`/`apply` locally via a `cloud {}` block and stream output from remote HCP workers), and **API-driven** (external CI/CD pipelines like Jenkins or GitHub Actions upload configuration versions via the HCP Terraform REST API).',
        examples: [
          'Private network provisioning: Deploy an **HCP Terraform Agent** inside an isolated on-premises data center so it polls HCP Terraform over outbound port 443 and manages internal vSphere clusters with zero inbound firewall openings.',
          'Pull request safety gate: Opening a GitHub PR against a VCS-connected workspace automatically runs a **speculative plan** showing the exact diff as a PR status check without modifying infrastructure or locking production state.',
          'CLI-driven remote execution: Configure `terraform { cloud { organization = "acme" workspaces { name = "web-prod" } } }`, authenticate with `terraform login`, and execute `terraform plan` locally while HCP Terraform runs remotely.',
        ],
        nonExamples: [
          'Switching a workspace to **Local** execution mode and expecting HCP Terraform Sentinel policies and Cost Estimation to evaluate before `apply`—governance checks require Remote or Agent execution.',
          'Attempting to click "Confirm & Apply" on a pull-request **speculative plan**—speculative plans are strictly read-only previews and cannot be applied.',
        ],
        misconception:
          'Candidates often assume HCP Terraform Agents require opening inbound firewall ports into a private data center; agents initiate outbound HTTPS polling connections to HCP Terraform, preserving strict zero-inbound network security.',
        dataRows: [
          ['Execution Modes', 'Remote (HCP managed) · Local (state only, no policy/cost) · Agent (self-hosted outbound poll)', 'Expecting Sentinel/OPA or Cost Estimation to run in Local execution mode'],
          ['Three Run Workflows', 'VCS-driven (Git push/PR) · CLI-driven (`cloud {}` + `terraform login`) · API-driven (CI/CD)', 'Thinking CLI-driven workspaces must use Local execution instead of Remote workers'],
          ['Speculative Plans', 'Plan-only preview triggered by PRs or `terraform plan`; NEVER applies and NEVER locks state', 'Trying to apply a speculative plan directly without merging or starting a standard run'],
        ],
        retrieval: [
          'Which HCP Terraform execution mode enables managing private on-premises resources without opening inbound firewall ports, and how does it connect?',
          'What distinguishes a speculative plan from a standard run in a VCS-driven HCP Terraform workspace?',
        ],
        transfer:
          'Execution mode decision tree: public cloud + full governance -> **Remote**; private VPC/on-prem + full governance -> **Agent** (outbound HTTPS); state storage only -> **Local**. PR check that never applies -> **Speculative Plan**.',
        check: {
          prompt: 'Which HCP Terraform execution mode runs plans and applies on self-hosted workers inside private networks using outbound HTTPS polling?',
          choices: [
            'Agent',
            'Local workstation state mode',
            'Remote managed cloud worker',
            'Speculative pull request mode',
          ],
          answerIndex: 0,
          rationale: 'Agent execution mode deploys lightweight HCP Terraform Agents inside private VPCs or on-premises data centers that poll HCP Terraform over outbound HTTPS without inbound firewall rules.',
        },
      },
      {
        heading: 'Private Module & Provider Registries, Variable Sets & Run Triggers',
        keyTerms: ['private module registry naming', 'private provider registry publishing', 'organization project variable sets', 'hcp workspace run triggers', 'variable precedence workspace overrides'],
        content:
          'HCP Terraform eliminates copy-paste sprawl across large engineering organizations through three sharing primitives. The **Private Registry** hosts organization-internal **modules** and **providers** published directly from VCS tags (following the `terraform-<PROVIDER>-<NAME>` repository naming convention and semantic tags like `v1.4.0`, referenced in HCL as `app.terraform.io/<ORG>/<NAME>/<PROVIDER>`) or via API, optionally offering **No-Code Provisioning** so application teams deploy vetted modules through a guided UI without writing HCL. **Variable Sets** centralize shared Terraform variables and environment variables (such as cloud OIDC configs, corporate proxy URLs, or mandatory cost-center tags) and attach them either **globally** across the entire organization or selectively to specific **Projects** or **Workspaces**—crucially, **workspace-specific variables always override Variable Set values** of the same key! **Run Triggers** connect upstream producer workspaces to downstream consumer workspaces (up to 20 source workspaces per consumer): whenever an upstream workspace (such as `core-network`) completes a successful `apply`, HCP Terraform automatically queues a run in downstream workspaces (such as `app-cluster`) that read its `terraform_remote_state` or HCP outputs, keeping multi-layer architectures synchronized cleanly.',
        examples: [
          'Private module source format: Calling `source = "app.terraform.io/finops/rds-postgres/aws"` with `version = "~> 2.1"` pulls a vetted internal module from the organization’s Private Registry.',
          'Variable Set override hierarchy: Attach a global Variable Set defining `log_retention_days = 30`, then set `log_retention_days = 365` directly on the `pci-prod` workspace to override the global default.',
          'Multi-layer Run Trigger: Configure `eks-prod` with a Run Trigger sourcing from `vpc-prod`; applying a new CIDR subnet in `vpc-prod` automatically plans `eks-prod` against the updated outputs.',
        ],
        nonExamples: [
          'Naming a Private Registry VCS repository `aws-vpc-module` instead of `terraform-aws-vpc`—VCS-backed module publishing requires the `terraform-<PROVIDER>-<NAME>` naming convention.',
          'Expecting a Variable Set value to overwrite a variable explicitly defined inside a target workspace—workspace variables hold higher precedence than Variable Sets.',
        ],
        misconception:
          'Candidates often assume Variable Sets override individual workspace variables because they are defined at the organization level; the reverse is true—more specific workspace-level variables ALWAYS override broader project or global Variable Sets.',
        dataRows: [
          ['Private Registry', 'Modules (`terraform-<PROV>-<NAME>` + semver tags) & Providers at `app.terraform.io/<ORG>/...`', 'Omitting the `terraform-<PROVIDER>-<NAME>` repo pattern when linking VCS modules'],
          ['Variable Sets', 'Global, Project, or Workspace scope · Workspace-level variable overrides Variable Set', 'Assuming a Global Variable Set takes precedence over a workspace-specific variable'],
          ['Run Triggers', 'Successful upstream `apply` automatically queues downstream workspace runs (max 20 sources)', 'Expecting a failed upstream plan or speculative plan to trigger downstream workspaces'],
        ],
        retrieval: [
          'What VCS repository naming convention and tagging scheme does the HCP Terraform Private Module Registry expect?',
          'If both a Global Variable Set and a specific workspace define `TF_VAR_env`, which value wins during a remote run?',
        ],
        transfer:
          'Map HCP sharing features fast: vetted internal modules/providers -> **Private Registry** (`terraform-<prov>-<name>`); shared credentials/tags -> **Variable Sets** (workspace overrides set); auto-chain downstream workspace runs after upstream apply -> **Run Triggers**.',
        check: {
          prompt: 'Which HCP Terraform feature automatically queues a run in a downstream consumer workspace whenever an upstream producer workspace completes a successful apply?',
          choices: [
            'Run Triggers',
            'Variable Sets global attachment',
            'Speculative pull request plans',
            'Private Registry no-code modules',
          ],
          answerIndex: 0,
          rationale: 'Run Triggers link producer and consumer workspaces so a successful apply in an upstream workspace automatically initiates a run in dependent downstream workspaces.',
        },
      },
      {
        heading: 'Policy-as-Code with Sentinel & OPA, Advisory/Soft-Mandatory/Hard-Mandatory Enforcement & Cost Estimation',
        keyTerms: ['policy as code sentinel opa', 'post plan pre apply gate', 'advisory soft hard mandatory', 'opa rego mandatory advisory', 'hcp terraform cost estimation'],
        content:
          '**Policy-as-Code** lets platform and security teams codify compliance guardrails (mandatory resource tags, prohibited public S3 buckets, approved instance families, encrypted disks) that evaluate automatically **after `terraform plan` and BEFORE `terraform apply`** (in Remote or Agent execution modes). HCP Terraform natively supports two policy frameworks: HashiCorp **Sentinel** (purpose-built policy language) and **Open Policy Agent (OPA)** written in **Rego**. Sentinel enforces three distinct levels: **`advisory`** (logs a warning on failure and lets the apply proceed), **`soft-mandatory`** (blocks the apply unless an authorized organization owner or user with override permission explicitly overrides it with a logged justification), and **`hard-mandatory`** (strictly halts the run with **zero override possible** until the HCL is fixed). OPA in HCP Terraform supports two enforcement levels: **`advisory`** and **`mandatory`** (equivalent to hard-mandatory, no override). Alongside policy checks, **Cost Estimation** inspects the Terraform plan for supported AWS, Azure, and GCP resources, calculates projected monthly spend and delta costs prior to apply, and exposes those cost metrics directly to Sentinel/OPA policies (for example, blocking any non-production plan whose monthly cost delta exceeds \$500).',
        examples: [
          'Run stage sequence: `Plan` -> `Cost Estimation` -> `Policy Check (Sentinel / OPA)` -> `Apply` (runs ONLY if all hard-mandatory/mandatory policies pass and soft-mandatory failures are resolved or overridden).',
          'Cost-aware Sentinel rule: A soft-mandatory Sentinel policy inspects `tfrun.cost_estimate.delta_monthly_cost` and requires manager override whenever a PR adds more than \$250/month.',
          'Hard-mandatory security guardrail: An unencrypted RDS database or `0.0.0.0/0` SSH ingress rule violates a `hard-mandatory` Sentinel policy, blocking even Organization Owners from applying until remediated.',
        ],
        nonExamples: [
          'Assuming Sentinel policies evaluate BEFORE `terraform plan`—Sentinel inspects the planned diff (`tfplan/v2`), config (`tfconfig/v2`), state (`tfstate/v2`), and cost estimate AFTER planning completes.',
          'Thinking Organization Owners can override a `hard-mandatory` Sentinel failure—ONLY `soft-mandatory` policies permit authorized overrides.',
        ],
        misconception:
          'Candidates frequently misplace the policy check stage BEFORE `plan` or confuse `soft-mandatory` (overridable by authorized users) with `hard-mandatory` (strictly non-overridable by anyone).',
        dataRows: [
          ['Execution Timing', 'Evaluates strictly AFTER `plan` (and Cost Estimation) and BEFORE `apply`', 'Believing Sentinel/OPA prevents `terraform plan` from generating a diff'],
          ['Sentinel Enforcement', '`advisory` (warn only) · `soft-mandatory` (authorized override) · `hard-mandatory` (no override)', 'Claiming an Organization Owner can click Override on a `hard-mandatory` policy'],
          ['OPA & Cost Estimation', 'OPA uses Rego (`advisory`/`mandatory`) · Cost Estimation feeds monthly delta into policies', 'Expecting Cost Estimation to monitor actual post-apply cloud billing invoices'],
        ],
        retrieval: [
          'In what exact order do Plan, Cost Estimation, Policy Check, and Apply execute during an HCP Terraform remote run?',
          'Compare Sentinel’s `advisory`, `soft-mandatory`, and `hard-mandatory` enforcement levels.',
        ],
        transfer:
          'Lock in the governance pipeline: **Plan -> Cost Estimation -> Sentinel/OPA Policy Check -> Apply**. Sentinel levels: `advisory` = warn, `soft-mandatory` = override allowed, `hard-mandatory` = zero override. OPA = Rego (`advisory`/`mandatory`).',
        check: {
          prompt: 'Which Sentinel enforcement level halts an HCP Terraform run when a policy fails while still permitting an authorized user to explicitly override the block?',
          choices: [
            'soft-mandatory',
            'hard-mandatory strict gate',
            'advisory warning notification',
            'opa mandatory rego rule',
          ],
          answerIndex: 0,
          rationale: 'A soft-mandatory Sentinel policy blocks automatic apply on violation but allows users with explicit policy override permissions to approve the run with an audit comment.',
        },
      },
      {
        heading: 'RBAC Teams/Permissions, Audit Logging, Dynamic Credentials/OIDC, Vault Integration & Security Best Practices',
        keyTerms: ['hcp rbac teams project permissions', 'immutable enterprise audit logging', 'dynamic provider credentials oidc', 'hashicorp vault short lived secrets', 'sensitive workspace variables write only'],
        content:
          'Enterprise Terraform governance combines least-privilege access control, auditable accountability, and zero-static-secret authentication. HCP Terraform structures **Role-Based Access Control (RBAC)** around **Organizations -> Projects -> Workspaces** and **Teams** (backed by SSO/SAML): teams receive granular permissions such as Read, Plan, Write, or Admin on specific Projects or Workspaces, separating developers who trigger plans from release managers who approve production applies. **Audit Logging** (available on enterprise tiers) records immutable, timestamped records of authentication events, variable changes, policy overrides, and run approvals for SIEM streaming and compliance audits. To eliminate risky long-lived static AWS access keys or Azure client secrets, HCP Terraform provides **Dynamic Provider Credentials** via **OpenID Connect (OIDC)**: for every run phase, HCP Terraform issues a short-lived signed JWT workload identity token that AWS IAM, Azure Entra ID, GCP Workload Identity, or **HashiCorp Vault** exchanges for ephemeral credentials scoped strictly to that workspace and run phase (separate read-only roles for `plan` versus write roles for `apply`!). When using **HashiCorp Vault** with Terraform, teams can generate dynamic database/cloud secrets on demand (and enable **ephemeral resources** / write-only arguments in modern Terraform so short-lived secrets are never written to state). Finally, any secret stored in an HCP Terraform workspace variable MUST be marked **Sensitive** (making it write-only in the UI and API—never readable back) and paired with encrypted remote state.',
        examples: [
          'Phase-scoped OIDC least privilege: Configure HCP Terraform Dynamic Credentials with `TFC_AWS_PLAN_ROLE_ARN` (ReadOnlyAccess during `plan`) and `TFC_AWS_APPLY_ROLE_ARN` (scoped write role during `apply`).',
          'Write-only HCP sensitive variables: Marking an API key `Sensitive` in HCP Terraform makes it write-only—even Organization Owners cannot view its plaintext value in the web console or API after saving.',
          'Vault + Terraform dynamic credentials: The Vault provider authenticates via OIDC JWT and leases a 15-minute AWS STS credential that expires automatically after the Terraform run finishes.',
        ],
        nonExamples: [
          'Hardcoding static `access_key` and `secret_key` strings inside `provider "aws" {}` and committing `main.tf` to Git—exposed keys lead to immediate credential compromise.',
          'Assuming marking a variable `Sensitive` in the HCP Terraform UI prevents it from appearing in `terraform.tfstate` if passed into a managed resource attribute.',
        ],
        misconception:
          'Candidates often think OIDC Dynamic Provider Credentials require running a Vault server; HCP Terraform can exchange OIDC JWTs directly with AWS IAM, Azure Entra ID, and GCP Workload Identity Federation natively, OR integrate with Vault when dynamic multi-system secret brokering is also needed.',
        dataRows: [
          ['RBAC & Audit Logging', 'SSO Teams assigned Read/Plan/Write/Admin on Projects/Workspaces · Immutable SIEM audit logs', 'Granting every engineer Organization Owner rights instead of Project/Workspace Team RBAC'],
          ['Dynamic Credentials (OIDC)', 'Short-lived per-run JWT exchanged with AWS/Azure/GCP/Vault · Separate Plan vs Apply roles', 'Storing static long-lived cloud IAM keys inside HCL or unrotated workspace variables'],
          ['Secret Hygiene', 'HCP Sensitive vars = write-only in UI/API · Never hardcode keys in `.tf` · Encrypt state', 'Assuming write-only HCP variables stop resource attributes from entering `tfstate`'],
        ],
        retrieval: [
          'How do HCP Terraform Dynamic Provider Credentials (OIDC) reduce blast radius compared with static IAM access keys?',
          'What happens in the HCP Terraform UI and API once a workspace variable is marked `Sensitive`?',
        ],
        transfer:
          'Security checklist: zero hardcoded keys in `.tf`; replace static IAM keys with **OIDC Dynamic Provider Credentials** (separate plan/apply roles) or **Vault** leases; assign least-privilege **Team RBAC** per Project/Workspace; stream **Audit Logs** to SIEM.',
        check: {
          prompt: 'Which authentication mechanism lets HCP Terraform request short-lived, phase-scoped AWS, Azure, or GCP IAM sessions per run without storing static cloud access keys?',
          choices: [
            'Dynamic Provider Credentials (OIDC)',
            'Hardcoded provider block access keys',
            'Local terraform.tfvars plaintext secrets',
            'Static long-lived API user tokens',
          ],
          answerIndex: 0,
          rationale: 'Dynamic Provider Credentials issue signed per-run OIDC workload identity tokens exchanged directly with AWS, Azure, GCP, or Vault for ephemeral, least-privilege credentials.',
        },
      },
    ],
  },
];

function buildTerraformDiagrams() {
  return [
    {
      id: 'tf-diag-01-iac-workflow-providers',
      title: 'Terraform D1: Core Write-Plan-Apply Workflow, Provider Lockfile, Dependency Graph & Meta-Arguments',
      chapterId: 'tf-ch-01',
      unitId: 'tf-d1-iac-workflow-providers',
      caption: 'Visual blueprint linking declarative multi-cloud IaC, the init/fmt/validate/plan -out/apply CLI lifecycle, pessimistic ~> constraints and .terraform.lock.hcl, implicit vs. depends_on graphs, and count/for_each/lifecycle rules.',
      altText: 'Diagram summarizing declarative multi-cloud Terraform IaC workflow with init, fmt, validate offline check, plan -out saved plan, apply, and destroy; provider plugin architecture with required_providers, pessimistic version operator tilde-greater-than, and committing .terraform.lock.hcl while ignoring .terraform; resources versus read-only data sources, provider aliases, implicit versus explicit depends_on; and meta-arguments count, for_each, lifecycle create_before_destroy, prevent_destroy, ignore_changes, replace_triggered_by, and provisioners as last resort.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 260" role="img" aria-label="Terraform Core Workflow, Providers, Dependency Graph and Meta-Arguments"><rect width="720" height="260" fill="#f8fafc" rx="12"/><text x="360" y="28" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="bold" fill="#0f172a">D1: IaC Workflow, Providers, Graph &amp; Meta-Arguments</text><rect x="24" y="48" width="326" height="190" rx="10" fill="#eff6ff" stroke="#1d4ed8" stroke-width="2"/><text x="187" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#1e3a8a">Core CLI Workflow &amp; Providers</text><text x="187" y="98" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#1d4ed8">init -&gt; fmt / validate (offline) -&gt; plan -out -&gt; apply</text><text x="187" y="122" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Multi-Cloud Declarative Idempotent Convergence</text><text x="187" y="146" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">plan -detailed-exitcode: 0=None · 1=Err · 2=Diff</text><text x="187" y="170" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#1e3a8a">~&gt; 1.2 (&gt;=1.2,&lt;2.0) · ~&gt; 1.2.3 (&gt;=1.2.3,&lt;1.3.0)</text><text x="187" y="194" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Commit .terraform.lock.hcl · Ignore .terraform/</text><text x="187" y="218" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#1e3a8a">Upgrade intentionally via terraform init -upgrade</text><rect x="370" y="48" width="326" height="190" rx="10" fill="#ecfdf5" stroke="#047857" stroke-width="2"/><text x="533" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#064e3b">Resources, Graph &amp; Meta-Arguments</text><text x="533" y="98" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#047857">resource (CRUD) vs data (Read-Only) · provider Alias</text><text x="533" y="122" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Implicit Ref Graph (default) · depends_on (Hidden)</text><text x="533" y="146" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">count [0 to N-1] vs for_each (Map/Set Stable Keys)</text><text x="533" y="170" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">lifecycle: create_before_destroy · prevent_destroy</text><text x="533" y="194" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">lifecycle: ignore_changes · replace_triggered_by</text><text x="533" y="218" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#064e3b">Provisioners (local/remote-exec) = Last Resort Only</text></svg>',
    },
    {
      id: 'tf-diag-02-state-backends-drift',
      title: 'Terraform D2: State Architecture, Remote Backends, Locking, Declarative Refactoring & Drift Recovery',
      chapterId: 'tf-ch-02',
      unitId: 'tf-d2-state-backends-drift',
      caption: 'Visual state management guide covering tfstate purpose, remote backends and partial configuration, locking and plaintext secret hygiene, moved/removed/import blocks, and -refresh-only/-replace/TF_LOG diagnostics.',
      altText: 'Diagram detailing terraform.tfstate four functions mapping metadata cache and sync with serial and lineage protection; remote backends S3 AzureRM GCS HCP Terraform and partial -backend-config initialization with -migrate-state versus -reconfigure; automatic locking, force-unlock, encryption at rest and transit, and plaintext secret warning; state list show mv rm plus declarative moved, removed, and import blocks with -generate-config-out; and drift management via -refresh-only, -replace over deprecated taint, and TF_LOG TRACE to ERROR with TF_LOG_PATH.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 260" role="img" aria-label="Terraform State, Remote Backends, Locking, Refactoring and Drift"><rect width="720" height="260" fill="#f8fafc" rx="12"/><text x="360" y="28" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="bold" fill="#0f172a">D2: State Management, Remote Backends &amp; Drift</text><rect x="24" y="48" width="326" height="190" rx="10" fill="#fff7ed" stroke="#c2410c" stroke-width="2"/><text x="187" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#7c2d12">State Purpose, Backends &amp; Security</text><text x="187" y="98" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#9a3412">tfstate: Map IDs · Metadata · Cache · Team Sync</text><text x="187" y="122" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">serial + lineage Guard · NEVER Hand-Edit tfstate</text><text x="187" y="146" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Backends: S3 / AzureRM / GCS / HCP (No var. Refs)</text><text x="187" y="170" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Partial: init -backend-config · -migrate-state</text><text x="187" y="194" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Auto Lock · force-unlock &lt;ID&gt; (Verify Idle First)</text><text x="187" y="218" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#7c2d12">Plaintext Secrets in State -&gt; Encrypt + Remote IAM</text><rect x="370" y="48" width="326" height="190" rx="10" fill="#f5f3ff" stroke="#6d28d9" stroke-width="2"/><text x="533" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#4c1d95">Refactoring, Import &amp; Drift Debugging</text><text x="533" y="98" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#5b21b6">state list / show / mv (Rename) / rm (Untrack)</text><text x="533" y="122" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Declarative: moved {} &amp; removed { destroy=false }</text><text x="533" y="146" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">import {} + -generate-config-out vs CLI import</text><text x="533" y="170" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Drift Sync: apply -refresh-only (Replaces refresh)</text><text x="533" y="194" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Force Swap: apply -replace=&lt;addr&gt; (Replaces taint)</text><text x="533" y="218" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#4c1d95">TF_LOG: TRACE &gt; DEBUG &gt; INFO &gt; WARN &gt; ERROR</text></svg>',
    },
    {
      id: 'tf-diag-03-modules-variables-hcl',
      title: 'Terraform D3: Module Scope, Variable Precedence Ladder, HCL Expressions & Built-in Functions',
      chapterId: 'tf-ch-03',
      unitId: 'tf-d3-modules-variables-hcl',
      caption: 'Visual HCL engineering reference uniting module encapsulation and registry pinning, the 6-tier variable precedence ladder, for/splat/dynamic expressions, and cidrsubnet/collection functions.',
      altText: 'Diagram organizing Terraform root versus child module encapsulation and registry pinning; input variable primitive, collection, and structural types with validation blocks and locals; the 6-tier variable precedence order default, TF_VAR_, terraform.tfvars, terraform.tfvars.json, *.auto.tfvars, and CLI -var/-var-file; HCL conditional ternary, for list/map comprehensions, splat operator, dynamic nested blocks; and built-in functions cidrsubnet, cidrhost, merge, flatten, distinct, coalesce, lookup, try/can, file/templatefile, and terraform console.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 260" role="img" aria-label="Terraform Modules, Variable Precedence, HCL Expressions and Functions"><rect width="720" height="260" fill="#f8fafc" rx="12"/><text x="360" y="28" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="bold" fill="#0f172a">D3: Modules, Variable Precedence, Expressions &amp; Functions</text><rect x="24" y="48" width="326" height="190" rx="10" fill="#eef2ff" stroke="#4338ca" stroke-width="2"/><text x="187" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#312e81">Modules · Types · Precedence Ladder</text><text x="187" y="98" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#4338ca">Root -&gt; Child Args In · module.&lt;name&gt;.&lt;out&gt; Out</text><text x="187" y="122" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Registry: version Pin · Local ./path (No version)</text><text x="187" y="146" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Types: list/set/map (Same) · object/tuple (Mixed)</text><text x="187" y="170" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#312e81">1.def &lt; 2.TF_VAR_ &lt; 3.tfvars &lt; 4.json &lt; 5.auto &lt; 6.CLI</text><text x="187" y="194" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">CLI -var / -var-file: Last Flag on Line Wins</text><text x="187" y="218" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#312e81">locals (Internal DRY) · sensitive=true (CLI Mask)</text><rect x="370" y="48" width="326" height="190" rx="10" fill="#ecfdf5" stroke="#047857" stroke-width="2"/><text x="533" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#064e3b">HCL Expressions &amp; Built-in Functions</text><text x="533" y="98" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#047857">for: [list] vs {map} (k=&gt;v... Groups Duplicates)</text><text x="533" y="122" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Splat [*]: Lists (Wrap for_each in values())</text><text x="533" y="146" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">dynamic Blocks: Nested Resource Blocks Only</text><text x="533" y="170" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#064e3b">cidrsubnet(cidr, +bits, idx) · cidrhost(cidr, off)</text><text x="533" y="194" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">merge (Last Wins) · flatten · distinct · lookup</text><text x="533" y="218" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#064e3b">try() Val vs can() Bool · templatefile() · console</text></svg>',
    },
    {
      id: 'tf-diag-04-hcp-workspaces-governance',
      title: 'Terraform D4: HCP Terraform Workspaces, Execution Modes, Policy-as-Code & Enterprise Security',
      chapterId: 'tf-ch-04',
      unitId: 'tf-d4-hcp-workspaces-governance',
      caption: 'Visual governance diagram contrasting CLI vs. HCP workspaces, Remote/Local/Agent execution and speculative plans, Private Registry/Variable Sets/Run Triggers, Sentinel/OPA/Cost stages, and OIDC/Vault/RBAC security.',
      altText: 'Diagram comparing CLI workspaces with undeletable default against isolated HCP Terraform workspaces; HCP Remote, Local, and Agent outbound polling execution modes with VCS, CLI, and API workflows and read-only speculative plans; Private Registry, Variable Sets overridden by workspace variables, and Run Triggers; run pipeline Plan to Cost Estimation to Sentinel advisory/soft-mandatory/hard-mandatory and OPA Rego policies to Apply; and enterprise RBAC teams, audit logging, Dynamic Provider Credentials OIDC, and HashiCorp Vault.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 260" role="img" aria-label="HCP Terraform Workspaces, Execution Modes, Policy-as-Code and Enterprise Security"><rect width="720" height="260" fill="#f8fafc" rx="12"/><text x="360" y="28" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="bold" fill="#0f172a">D4: HCP Terraform, Workspaces &amp; Enterprise Governance</text><rect x="24" y="48" width="326" height="190" rx="10" fill="#fef2f2" stroke="#dc2626" stroke-width="2"/><text x="187" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#991b1b">Workspaces, Execution &amp; Sharing</text><text x="187" y="98" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#b91c1c">CLI (Shared Backend) vs HCP (Isolated State/RBAC)</text><text x="187" y="122" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Modes: Remote (Def) · Local (No Policy) · Agent</text><text x="187" y="146" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Runs: VCS (PR=Speculative) · CLI · API-Driven</text><text x="187" y="170" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Private Registry: terraform-&lt;prov&gt;-&lt;name&gt; + Tags</text><text x="187" y="194" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Variable Sets: Workspace Vars Override VarSets</text><text x="187" y="218" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#7f1d1d">Run Triggers: Upstream Apply -&gt; Downstream Queue</text><rect x="370" y="48" width="326" height="190" rx="10" fill="#fefce8" stroke="#a16207" stroke-width="2"/><text x="533" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#713f12">Policy-as-Code, Cost &amp; Zero-Static-Secret Security</text><text x="533" y="98" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#854d0e">Plan -&gt; Cost Estimate -&gt; Sentinel / OPA -&gt; Apply</text><text x="533" y="122" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Sentinel: Advisory · Soft-Mand (Override) · Hard</text><text x="533" y="146" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">OPA (Rego): Advisory &amp; Mandatory (No Override)</text><text x="533" y="170" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">RBAC: Org -&gt; Project -&gt; Workspace Teams + Audit</text><text x="533" y="194" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#713f12">OIDC Dynamic Creds (Plan vs Apply Roles) + Vault</text><text x="533" y="218" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#713f12">HCP Sensitive Vars = Write-Only in UI &amp; API</text></svg>',
    },
  ];
}

module.exports = { TF_CHAPTER_SPECS, buildTerraformDiagrams };
