'use strict';

// 150 Original HashiCorp Certified: Terraform Associate (003) Items — Domains 1 & 2 (75 each = 150)
// D1: IaC Concepts, Terraform Core Workflow & Providers (Topics 1.1-1.5 x 15 = 75)
// D2: State Management, Remote Backends & Drift (Topics 2.1-2.5 x 15 = 75)

const {
  satisfiesConstraint,
  parallelismWaves,
} = require('./hashicorp_terraform_blueprint.cjs');

const TF_ITEMS_D1_D2 = [
  // ==================== DOMAIN 1: TOPIC 1.1 — Declarative IaC Benefits, Multi-Cloud & Provider-Agnostic Workflow (15 items) ====================
  {
    unit: 1, topicId: '1.1', practiceId: 'tf-p1-iac-workflow-providers', difficulty: 'easy', cognitiveProcess: 'understand',
    prompt: 'A platform director evaluates why Terraform suits a hybrid AWS, Azure, and Datadog footprint better than vendor-native templating tools. Which capability represents Terraform core multi-cloud strength?',
    answer: 'One unified CLI workflow across heterogeneous cloud providers',
    distractors: [
      'Automatic translation of AWS resource blocks into Azure schemas',
      'Built-in hypervisor virtualization across bare-metal data centers',
      'Single generic compute block deployed identically on every cloud',
    ],
    rationale: 'Terraform provides one consistent declarative workflow (init, plan, apply) and unified dependency graph across AWS, Azure, GCP, and SaaS APIs without abstracting away native provider resource types.',
    wrongReasons: [
      'Terraform does not translate or rewrite vendor-specific resource types from one cloud schema into another; engineers author native provider blocks for each platform.',
      'Terraform orchestrates APIs through provider plugins rather than acting as a bare-metal virtualization layer or kernel hypervisor for host machines.',
      'Because each cloud exposes unique capabilities and parameters, Terraform deliberately preserves native provider schemas instead of collapsing them into one lowest-common-denominator block.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'tf-p1-iac-workflow-providers', difficulty: 'easy', cognitiveProcess: 'remember',
    prompt: 'An engineer applies an unchanged Terraform configuration twice against the same environment and observes zero modifications on the second execution. Which IaC principle is demonstrated?',
    answer: 'Idempotent declarative state convergence',
    distractors: [
      'Imperative procedural loop execution',
      'Mutable manual console provisioning',
      'Ephemeral stateless script orchestration',
    ],
    rationale: 'Declarative IaC exhibits idempotency: repeating an apply against an unchanged configuration verifies current state against desired HCL and performs zero changes when infrastructure already matches.',
    wrongReasons: [
      'Procedural scripting runs ordered step-by-step instructions from top to bottom and risks duplicating resources unless engineers hand-code custom existence guards.',
      'Manual console provisioning lacks repeatable version-controlled specifications and tends to accumulate undocumented divergence across environments over time.',
      'Stateless orchestration scripts do not maintain persistent resource mappings, making it difficult to determine whether target objects already exist prior to execution.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'tf-p1-iac-workflow-providers', difficulty: 'easy', cognitiveProcess: 'understand',
    prompt: 'How does declarative Infrastructure as Code differ fundamentally from imperative shell automation when managing cloud networks and compute clusters?',
    answer: 'Authors specify the desired end topology while the engine derives transitions',
    distractors: [
      'Authors write explicit API loops detailing every creation and retry step',
      'Authors execute manual console wizards and export screenshots into Git',
      'Authors omit dependency tracking so resources deploy in file line order',
    ],
    rationale: 'In declarative IaC, engineers describe the target end state in HCL, and Terraform Core computes the dependency graph and exact create, update, or destroy operations needed to reach that state.',
    wrongReasons: [
      'Writing sequential API loops and manual retry logic describes imperative automation rather than a declarative model that reconciles actual state toward a target specification.',
      'Clicking through web consoles and archiving visual screenshots does not produce machine-readable, automated, or reproducible infrastructure code.',
      'Terraform constructs an automated Directed Acyclic Graph from resource references rather than processing blocks strictly in top-to-bottom source file order.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'tf-p1-iac-workflow-providers', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'A SaaS team currently tracks AWS EC2 instances in CloudFormation, Cloudflare DNS rules via curl scripts, and PagerDuty schedules manually. What primary architectural benefit do they gain by consolidating into one Terraform root module?',
    answer: 'Cross-provider dependency ordering inside a single execution graph',
    distractors: [
      'Elimination of all cloud provider IAM roles and API credentials',
      'Zero need to store state metadata for any managed SaaS resource',
      'Direct SSH package patching inside running Linux guest kernels',
    ],
    rationale: 'Terraform unites multiple providers inside one Directed Acyclic Graph so an AWS load balancer hostname can flow directly into a Cloudflare DNS record and PagerDuty monitor in one coordinated apply.',
    wrongReasons: [
      'Each configured provider plugin still requires valid least-privilege credentials or OIDC tokens to authenticate against AWS, Cloudflare, and PagerDuty APIs.',
      'Terraform tracks every managed resource—including DNS records and SaaS monitors—in state so subsequent plans can detect updates and deletions accurately.',
      'Terraform focuses on infrastructure provisioning across APIs rather than replacing OS configuration management tools for routine inside-guest kernel patching.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'tf-p1-iac-workflow-providers', difficulty: 'easy', cognitiveProcess: 'remember',
    prompt: 'Storing Terraform HCL configurations inside a Git repository unlocks which key operational advantage for distributed infrastructure teams?',
    answer: 'Peer-reviewed pull requests, audit history, and repeatable rollbacks',
    distractors: [
      'Automatic encryption of every cloud database table at rest',
      'Elimination of remote state backends for concurrent team applies',
      'Bypassing provider API rate limits during large parallel deployments',
    ],
    rationale: 'Version-controlling HCL in Git provides immutable commit history, peer review before infrastructure changes merge, branch-based testing, and reliable rollback to known-good configurations.',
    wrongReasons: [
      'Database encryption at rest depends on explicit resource encryption arguments and cloud KMS settings rather than simply storing HCL files inside Git.',
      'Git stores configuration source code, whereas a remote state backend with locking is still essential for storing live state safely across collaborators.',
      'Cloud API throttling limits are enforced by each cloud vendor endpoint regardless of whether source configurations live in a version control system.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'tf-p1-iac-workflow-providers', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'An operations architect is comparing Terraform with configuration management utilities such as Ansible or Chef. Which task aligns best with Terraform primary design purpose?',
    answer: 'Provisioning immutable cloud infrastructure and platform APIs',
    distractors: [
      'Continuous in-place OS daemon patching across long-lived pets',
      'Real-time container log aggregation and distributed tracing',
      'Interactive SQL schema query tuning on production replicas',
    ],
    rationale: 'Terraform excels at provisioning and lifecycle-managing immutable cloud infrastructure, networks, and platform APIs, whereas tools like Ansible specialize in in-guest software configuration.',
    wrongReasons: [
      'Ongoing mutable OS package management and daemon tuning on long-lived servers is the core strength of configuration management tools rather than Terraform.',
      'Log aggregation and distributed APM tracing belong to observability stacks such as Datadog, Prometheus, or OpenTelemetry rather than an IaC provisioner.',
      'Database query optimization and execution plan tuning are database engineering tasks outside the lifecycle scope of infrastructure provisioning.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'tf-p1-iac-workflow-providers', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'A startup manually tweaked production security group rules during an outage, causing divergence between staging and production. How does adopting Terraform directly mitigate this recurring risk?',
    answer: 'Reproducible environment parity and automated drift detection plans',
    distractors: [
      'Hardware-level firewall lockouts blocking all cloud console logins',
      'Zero-cost cloud compute billing across non-production accounts',
      'Automatic live memory snapshots of every running virtual machine',
    ],
    rationale: 'Expressing network rules in version-controlled Terraform enables identical staging and production topologies from shared modules while terraform plan detects out-of-band console drift immediately.',
    wrongReasons: [
      'Terraform does not enforce hardware console lockouts by itself; IAM policies restrict console writes while Terraform detects and reconciles drift.',
      'Standardizing infrastructure in HCL improves cost visibility and cleanup, yet cloud providers still bill normally for any provisioned non-production compute.',
      'Taking hypervisor memory snapshots of guest operating systems is a backup or forensics capability unrelated to Terraform declarative configuration management.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'tf-p1-iac-workflow-providers', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'Which statement accurately describes how Terraform handles multiple `.tf` files located inside the same root working directory?',
    answer: 'Merges all .tf files into one combined configuration regardless of filename',
    distractors: [
      'Executes .tf files strictly in alphabetical filename sequence',
      'Reads main.tf first and ignores custom filenames unless imported',
      'Requires explicit include statements linking variables.tf to main.tf',
    ],
    rationale: 'Terraform loads every .tf and .tf.json file in the active directory as a single unified module configuration, resolving execution order from the dependency graph rather than filenames or line positions.',
    wrongReasons: [
      'Alphabetical filename order does not dictate resource creation order; Terraform constructs a dependency graph across all loaded configuration blocks.',
      'Splitting configurations into network.tf, compute.tf, and outputs.tf works natively without requiring a single main.tf entry point or manual registration.',
      'HCL modules automatically share scope across all .tf files in the same directory, so no include or import preprocessor directive is needed.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'tf-p1-iac-workflow-providers', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A compliance auditor asks how Terraform reduces human error compared with step-by-step cloud deployment runbooks executed by junior engineers. Which mechanism directly enforces safe pre-deployment review?',
    answer: 'Execution plan previews showing exact additions, changes, and deletions',
    distractors: [
      'Silent background resource mutation without operator confirmation',
      'Mandatory manual editing of JSON state snapshots before deployment',
      'Compiling HCL source code into standalone Linux kernel modules',
    ],
    rationale: 'Terraform generates a deterministic execution plan preview detailing every resource to create, update in place, or destroy prior to modifying live cloud environments.',
    wrongReasons: [
      'Terraform explicitly previews proposed diffs and requires confirmation (or a saved plan file) rather than mutating production infrastructure silently.',
      'Manual editing of terraform.tfstate is strongly discouraged because it risks corrupting resource mappings and serial metadata.',
      'Terraform interprets HCL via its Go Core binary and RPC provider plugins rather than compiling infrastructure code into OS kernel modules.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'tf-p1-iac-workflow-providers', difficulty: 'hard', cognitiveProcess: 'evaluate',
    prompt: 'An engineering lead claims Terraform allows writing one cloud-neutral compute block that automatically deploys onto both AWS EC2 and Google Compute Engine by swapping a single flag. Why is this assumption inaccurate?',
    answer: 'Terraform standardizes workflow while preserving native provider resource types',
    distractors: [
      'Terraform supports AWS and GCP strictly inside separate OS installations',
      'Terraform prohibits declaring two cloud providers in one root module',
      'Terraform compiles HCL into native CloudFormation templates at runtime',
    ],
    rationale: 'Terraform is cloud-agnostic in workflow and language, yet each provider exposes its own native resource schemas (aws_instance versus google_compute_instance) so engineers access full platform capabilities.',
    wrongReasons: [
      'A single Terraform binary installs and coordinates multiple provider plugins side by side within the exact same workstation or CI container.',
      'One root module routinely combines AWS, Google Cloud, Kubernetes, and SaaS providers together inside a unified dependency graph.',
      'Terraform calls each cloud vendor API directly through Go RPC provider plugins rather than transpiling HCL into CloudFormation templates.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'tf-p1-iac-workflow-providers', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'Which serialization format can Terraform natively parse alongside human-authored `.tf` HCL modules when machine-generated configurations are required?',
    answer: 'JSON configuration files ending in .tf.json',
    distractors: [
      'YAML playbook manifests ending in .tf.yaml',
      'XML schema descriptors ending in .tf.xml',
      'TOML package manifests ending in .tf.toml',
    ],
    rationale: 'Terraform supports a 1-to-1 JSON configuration syntax stored in .tf.json files, enabling automated code generators and CDKTF toolchains to emit valid Terraform configurations natively.',
    wrongReasons: [
      'While YAML is common in Kubernetes and Ansible workflows, Terraform Core does not natively parse .tf.yaml files as configuration modules.',
      'Terraform Core has no native XML configuration parser and expects either HCL (.tf) or Terraform JSON (.tf.json) syntax.',
      'TOML is not a native Terraform configuration syntax; machine-generated configurations must target the documented .tf.json format.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'tf-p1-iac-workflow-providers', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'A disaster recovery drill requires rebuilding a 45-resource regional VPC and microservice stack from scratch in a clean secondary region within minutes. Which IaC characteristic makes this repeatable with minimal manual toil?',
    answer: 'Reusable parameterized HCL modules recreating identical topologies on demand',
    distractors: [
      'Copying the primary region local terraform.tfstate file into the backup region',
      'Relying on manual console checklists written during initial cluster setup',
      'Disabling state tracking so Terraform recreates servers on every single run',
    ],
    rationale: 'Parameterized HCL modules and clean region variables allow teams to provision an identical disaster-recovery stack predictably on demand without rebuilding resources by hand.',
    wrongReasons: [
      'Copying a live state file into a new region points to primary-region cloud IDs rather than creating fresh secondary-region infrastructure.',
      'Manual checklists are slow under incident pressure and prone to missed security groups, routing tables, or IAM policies during failover.',
      'Disabling state tracking is unsupported in Terraform and would break lifecycle tracking rather than providing controlled disaster recovery.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'tf-p1-iac-workflow-providers', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'During an immutable infrastructure rollout powered by Terraform and Packer, how are operating system security updates typically delivered to fleet instances?',
    answer: 'Bake a patched machine image and replace instances cleanly via plan and apply',
    distractors: [
      'SSH into every live instance manually and run package updates in place',
      'Edit terraform.tfstate directly to change the cached AMI identifier string',
      'Disable lifecycle tracking so cloud instances patch themselves outside HCL',
    ],
    rationale: 'Immutable infrastructure avoids configuration drift by building a freshly patched image (for example with Packer), updating the AMI reference in HCL, and letting Terraform replace instances cleanly.',
    wrongReasons: [
      'Mutating live servers over SSH reintroduces snowflake drift between running hosts and version-controlled machine images.',
      'Hand-editing terraform.tfstate corrupts state consistency and never upgrades the actual operating system running on cloud compute nodes.',
      'Untracking instances removes version-controlled governance and violates the reproducible audit trail that declarative Infrastructure as Code establishes.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'tf-p1-iac-workflow-providers', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'A team deploys 28 independent Terraform resources with zero inter-resource dependencies using Terraform default `-parallelism=10` concurrency setting. How many minimum execution waves are needed to process all 28 resources?',
    answer: '3 execution waves',
    distractors: [
      '2 execution waves',
      '4 execution waves',
      '28 sequential waves',
    ],
    rationale: 'With default -parallelism=10, Terraform processes up to 10 independent graph nodes concurrently, so 28 independent resources require ceil(28 / 10) = 3 execution waves (10 + 10 + 8).',
    wrongReasons: [
      'Two waves at default parallelism of 10 can execute at most 20 independent resources, leaving 8 resources unscheduled for a third wave.',
      'Four waves would only be needed once the independent resource count exceeds 30 (such as 31 to 40 resources at parallelism 10).',
      'Executing 28 sequential waves happens only if parallelism is explicitly throttled to -parallelism=1 or if every resource forms a strict linear dependency chain.',
    ],
    mathCheck: () => {
      if (parallelismWaves(28, 10) !== 3) throw new Error('Parallelism 28/10 wave count mismatch');
    },
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'tf-p1-iac-workflow-providers', difficulty: 'hard', cognitiveProcess: 'evaluate',
    prompt: 'When evaluating Infrastructure as Code cost and lifecycle governance for ephemeral feature-branch environments, what advantage does Terraform provide once testing concludes?',
    answer: 'Clean single-command teardown eliminating orphaned cloud billing',
    distractors: [
      'Automatic conversion of dev instances into reserved three-year savings plans',
      'Permanent archival of running VPC gateways without hourly provider charges',
      'Skipping resource deletion so engineers reuse leaked IP addresses later',
    ],
    rationale: 'Because Terraform tracks every created resource in state, teams can spin up complete feature environments on demand and tear down every tracked object cleanly with terraform destroy to prevent idle cloud spend.',
    wrongReasons: [
      'Purchasing three-year compute savings plans is a financial commitment suited to steady production workloads rather than temporary feature branches.',
      'Cloud providers continue billing hourly for active NAT gateways, load balancers, and disks until those resources are actually destroyed.',
      'Leaving orphaned subnets and elastic IPs behind wastes cloud quotas, increases attack surface, and generates unexpected recurring charges.',
    ],
  },

  // ==================== DOMAIN 1: TOPIC 1.2 — Core Workflow: init, fmt, validate, plan, apply, destroy & -out Saved Plans (15 items) ====================
  {
    unit: 1, topicId: '1.2', practiceId: 'tf-p1-iac-workflow-providers', difficulty: 'easy', cognitiveProcess: 'remember',
    prompt: 'After cloning a Terraform repository onto a fresh workstation, which CLI command must execute first to configure the backend, install provider plugins, and fetch child modules?',
    answer: 'terraform init',
    distractors: [
      'terraform plan',
      'terraform validate',
      'terraform apply',
    ],
    rationale: 'terraform init prepares the working directory by initializing the configured backend, downloading required provider plugins into .terraform/providers, installing child modules, and verifying .terraform.lock.hcl.',
    wrongReasons: [
      'Generating an execution plan fails on an uninitialized directory because neither the remote backend nor required provider plugins are installed yet.',
      'Configuration validation depends on provider schemas downloaded during initialization and reports an initialization-required error on a fresh clone.',
      'Applying changes requires an initialized working directory with downloaded provider binaries and an active backend connection first.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'tf-p1-iac-workflow-providers', difficulty: 'easy', cognitiveProcess: 'remember',
    prompt: 'A CI linting job must fail whenever any `.tf` file across nested subdirectories violates canonical HCL indentation without rewriting files in place. Which command achieves this check?',
    answer: 'terraform fmt -check -recursive',
    distractors: [
      'terraform validate -json -recursive',
      'terraform init -upgrade -recursive',
      'terraform plan -refresh=false -check',
    ],
    rationale: 'terraform fmt -check returns a non-zero exit code without modifying files if any formatting discrepancy exists, and -recursive extends inspection into every nested module subdirectory.',
    wrongReasons: [
      'Running validate checks HCL syntax and type consistency rather than canonical whitespace indentation, and it does not offer a -recursive formatting flag.',
      'Re-initializing with -upgrade updates provider versions inside the lockfile rather than auditing code indentation across repository folders.',
      'Planning with -refresh=false computes an execution diff against cached state instead of validating canonical HCL whitespace style.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'tf-p1-iac-workflow-providers', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'An air-gapped CI stage runs before AWS IAM credentials are injected and needs to verify HCL syntax, attribute names, and internal resource references. Which command sequence succeeds completely offline?',
    answer: 'terraform init -backend=false followed by terraform validate',
    distractors: [
      'terraform validate alone prior to initializing provider plugins',
      'terraform plan -refresh-only prior to authenticating cloud IAM',
      'terraform apply -auto-approve with empty credential variables',
    ],
    rationale: 'terraform validate operates completely offline without accessing remote state or cloud APIs, provided terraform init (with -backend=false in air-gapped CI) has already installed provider schemas locally.',
    wrongReasons: [
      'Executing validation before initialization fails immediately because Terraform needs local provider schema metadata to verify resource arguments.',
      'A refresh-only plan queries remote cloud provider endpoints and therefore requires valid cloud authentication credentials and backend access.',
      'Auto-approved applies attempt to read state and call real cloud APIs, failing immediately when valid provider credentials are absent.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'tf-p1-iac-workflow-providers', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A release pipeline generates an execution plan for security review and must guarantee that the later deployment executes those exact approved changes without interactive prompts or fresh drift. Which command pair meets this goal?',
    answer: 'terraform plan -out=release.tfplan then terraform apply release.tfplan',
    distractors: [
      'terraform plan > release.txt then terraform apply -auto-approve',
      'terraform validate -out=release.tfplan then terraform apply',
      'terraform plan -refresh=false then terraform apply -replace',
    ],
    rationale: 'Saving a binary plan with -out=release.tfplan freezes the exact planned operations; passing release.tfplan to terraform apply executes those exact steps verbatim and bypasses interactive approval prompts.',
    wrongReasons: [
      'Redirecting human-readable console output to a text file creates no binary artifact, so a later auto-approved apply recomputes a fresh plan that may include unexpected changes.',
      'The validate command does not produce execution plans or accept an -out flag to serialize resource graph changes.',
      'Running an unpersisted plan with -refresh=false does not freeze the diff, and -replace expects a specific target resource address rather than a plan file.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'tf-p1-iac-workflow-providers', difficulty: 'medium', cognitiveProcess: 'remember',
    prompt: 'An automated drift-detection pipeline runs `terraform plan -detailed-exitcode` nightly and receives exit code `2`. What does exit code `2` signify?',
    answer: 'Plan succeeded with a non-empty diff of pending changes',
    distractors: [
      'Plan failed because of an invalid HCL syntax error',
      'Plan succeeded with zero infrastructure differences detected',
      'Plan aborted because another process holds a state lock',
    ],
    rationale: 'With -detailed-exitcode enabled on terraform plan, exit code 0 means no changes, exit code 1 indicates an error, and exit code 2 signals that planning succeeded with pending infrastructure changes.',
    wrongReasons: [
      'Syntax errors, missing variables, or invalid provider credentials cause terraform plan -detailed-exitcode to return exit code 1 rather than 2.',
      'When live infrastructure matches desired HCL with zero pending updates, -detailed-exitcode exits cleanly with status code 0.',
      'Backend state lock contention causes the command to fail with exit code 1 rather than returning the pending-changes status code 2.',
    ],
    mathCheck: () => {
      const codes = { noDiff: 0, error: 1, changesPresent: 2 };
      if (codes.changesPresent !== 2 || codes.noDiff !== 0 || codes.error !== 1) throw new Error('Detailed exitcode mapping error');
    },
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'tf-p1-iac-workflow-providers', difficulty: 'easy', cognitiveProcess: 'remember',
    prompt: 'In `terraform plan` output, which prefix symbol denotes that modifying an immutable resource attribute forces Terraform to tear down the existing object and provision a new one?',
    answer: '-/+ (destroy and then create replacement)',
    distractors: [
      '~ (update existing resource in place)',
      '+ (create brand-new resource object)',
      '- (permanently destroy resource object)',
    ],
    rationale: 'In Terraform plan diffs, -/+ indicates an immutable attribute change requiring destruction of the current instance and creation of a replacement (or +/- when create_before_destroy is active).',
    wrongReasons: [
      'The tilde (~) symbol indicates an in-place attribute update that modifies the live cloud object without destroying or recreating it.',
      'The plus (+) symbol indicates creating a newly declared resource that does not currently exist in Terraform state.',
      'The standalone minus (-) symbol indicates permanently deleting a tracked resource without provisioning any replacement.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'tf-p1-iac-workflow-providers', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'Why do security guidelines strictly prohibit committing binary plan files generated with `terraform plan -out=tfplan` into shared Git repositories?',
    answer: 'Saved plan binaries can embed plaintext sensitive attributes and tokens',
    distractors: [
      'Saved plan files overwrite .terraform.lock.hcl hashes on git pull',
      'Git refuses to track files lacking a .tf or .tfvars extension',
      'Binary plan artifacts automatically execute applies whenever cloned',
    ],
    rationale: 'A saved plan artifact serializes the entire planned state, variables, and provider attributes—including unmasked sensitive passwords or keys—so committing it to Git leaks secrets permanently into history.',
    wrongReasons: [
      'Checking a plan binary into Git has no effect on .terraform.lock.hcl checksums; the risk is plaintext credential exposure inside the binary archive.',
      'Git readily commits arbitrary binary files unless excluded via .gitignore, which is why teams must explicitly ignore *.tfplan artifacts.',
      'Cloning a repository never triggers terraform apply; plan files stay passive until an operator or pipeline explicitly passes them to terraform apply.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'tf-p1-iac-workflow-providers', difficulty: 'easy', cognitiveProcess: 'understand',
    prompt: 'Which CLI command provides an exact functional equivalent to tearing down all tracked workspace infrastructure with `terraform destroy`?',
    answer: 'terraform apply -destroy',
    distractors: [
      'terraform state rm -destroy-all',
      'terraform plan -refresh=false',
      'terraform init -reconfigure',
    ],
    rationale: 'terraform destroy is a convenience alias for terraform apply -destroy; both build a destroy plan covering all tracked state resources and prompt for confirmation before tearing them down.',
    wrongReasons: [
      'Removing resources via state rm detaches objects from state tracking while leaving all real cloud infrastructure running and billed.',
      'Planning with -refresh=false previews desired HCL changes against cached state attributes rather than tearing down managed resources.',
      'Reconfiguring during init resets backend settings without deleting any cloud infrastructure provisioned in the workspace.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'tf-p1-iac-workflow-providers', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A developer needs to preview the exact resources that would be deleted before tearing down a sandbox environment without executing any deletion yet. Which command produces that preview safely?',
    answer: 'terraform plan -destroy',
    distractors: [
      'terraform destroy -auto-approve',
      'terraform apply -refresh-only',
      'terraform state list -destroy',
    ],
    rationale: 'Running terraform plan -destroy computes and displays the full destruction plan—including dependency order—without removing any live infrastructure or mutating state.',
    wrongReasons: [
      'Running destroy with -auto-approve skips confirmation and immediately deletes every tracked resource in the sandbox environment.',
      'A refresh-only apply reconciles external drift into state and never plans or executes resource destruction.',
      'The state list command simply prints tracked addresses and does not accept a -destroy flag or calculate a dependency deletion plan.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'tf-p1-iac-workflow-providers', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'An operator wants to inspect the full JSON contents of a saved binary execution plan (`release.tfplan`) for an automated OPA compliance script. Which command converts the binary plan to readable JSON?',
    answer: 'terraform show -json release.tfplan',
    distractors: [
      'terraform output -json release.tfplan',
      'terraform state show release.tfplan',
      'terraform fmt -list=true release.tfplan',
    ],
    rationale: 'terraform show -json <planfile> outputs the complete machine-readable JSON representation of a saved binary plan file, which OPA and custom policy checks inspect prior to apply.',
    wrongReasons: [
      'The output command prints root module output values from current state rather than decoding a saved binary execution plan file.',
      'The state show subcommand inspects a single resource address stored inside current state rather than parsing a binary .tfplan file.',
      'The fmt command reformats HCL source files and cannot decode or serialize binary execution plan artifacts.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'tf-p1-iac-workflow-providers', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'During an automated CI build, `terraform apply` hangs indefinitely waiting for interactive terminal prompts on a missing variable value. Which CLI flag prevents prompts and causes Terraform to fail fast instead?',
    answer: '-input=false',
    distractors: [
      '-lock=false',
      '-refresh=false',
      '-compact-warnings',
    ],
    rationale: 'Passing -input=false disables interactive CLI prompts for unset variables or approvals so non-interactive CI runners fail immediately with a clear error instead of hanging until timeout.',
    wrongReasons: [
      'Setting -lock=false bypasses backend state locking concurrency protection rather than controlling interactive variable input prompts.',
      'Passing -refresh=false skips remote API state refresh calls during planning and still prompts interactively if a required variable has no value.',
      'Using -compact-warnings condenses warning banner formatting in terminal output without suppressing interactive variable input prompts during CI.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'tf-p1-iac-workflow-providers', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'When an engineer runs `terraform plan` or `terraform apply` on a 40-resource module, how many API operations can Terraform execute simultaneously by default unless overridden?',
    answer: 'Up to 10 concurrent graph operations',
    distractors: [
      'Up to 4 concurrent graph operations',
      'Up to 25 concurrent graph operations',
      'Exactly 1 serial graph operation',
    ],
    rationale: 'Terraform defaults to -parallelism=10, allowing up to 10 independent DAG operations concurrently; 40 independent resources therefore execute in ceil(40 / 10) = 4 waves.',
    wrongReasons: [
      'Four concurrent operations is not the built-in default; engineers must explicitly pass -parallelism=4 to throttle concurrency down to 4.',
      'Twenty-five concurrent operations exceeds the built-in default of 10 and requires explicitly passing -parallelism=25 on the command line.',
      'Serial execution of one operation at a time occurs only when explicitly constrained via -parallelism=1 or strict linear dependencies.',
    ],
    mathCheck: () => {
      if (parallelismWaves(40, 10) !== 4) throw new Error('Default parallelism 40/10 check failed');
    },
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'tf-p1-iac-workflow-providers', difficulty: 'hard', cognitiveProcess: 'evaluate',
    prompt: 'During an outage recovery, an engineer uses `terraform apply -target=aws_security_group.edge` to update a single firewall resource. Why does HashiCorp caution against using `-target` in routine CI workflows?',
    answer: 'Partial applies leave unapplied configuration drift across omitted resources',
    distractors: [
      'Targeting skips provider authentication and writes unverified state JSON',
      'Targeting permanently deletes every untargeted resource from state',
      'Targeting disables .terraform.lock.hcl verification for all providers',
    ],
    rationale: 'The -target flag is intended strictly for exceptional recovery or bootstrapping; routine targeted applies leave other modified resources out of sync with HCL and can introduce subtle dependency inconsistencies.',
    wrongReasons: [
      'Targeted applies still authenticate normally with provider plugins and write valid serial-incremented state snapshots for the updated objects.',
      'Untargeted resources remain intact in both state and the cloud; the risk is partial convergence rather than deleting omitted infrastructure.',
      'Provider dependency lockfile verification runs during terraform init and is completely unaffected by passing -target to plan or apply.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'tf-p1-iac-workflow-providers', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'What happens if an engineer runs `terraform init` a second time inside an already-initialized working directory after adding a new nested module block?',
    answer: 'Safely installs the new child module while keeping existing state intact',
    distractors: [
      'Wipes existing terraform.tfstate and recreates every tracked resource',
      'Fails right away unless the .terraform folder is deleted manually first',
      'Applies the newly added module straight to the target cloud account',
    ],
    rationale: 'terraform init is safe and idempotent to run repeatedly; it installs newly added modules or providers and reconciles backend settings without altering existing state or live cloud resources.',
    wrongReasons: [
      'Initializing never erases existing state data or destroys live resources; migrating or reconfiguring backends requires explicit user action.',
      'Engineers do not need to delete .terraform manually before re-running init when adding a new child module or provider requirement.',
      'Initialization solely downloads plugins and modules and configures the backend; infrastructure creation occurs only during terraform apply.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'tf-p1-iac-workflow-providers', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'A pipeline needs to limit concurrent cloud API calls to `-parallelism=6` while provisioning 31 independent S3 buckets so vendor rate limits are never breached. How many minimum concurrent execution waves are required?',
    answer: '6 execution waves',
    distractors: [
      '5 execution waves',
      '7 execution waves',
      '4 execution waves',
    ],
    rationale: 'With -parallelism=6, five full waves process 5 * 6 = 30 independent S3 buckets, requiring a 6th wave for the 31st bucket: ceil(31 / 6) = 6 execution waves.',
    wrongReasons: [
      'Five waves at parallelism 6 accommodate at most 30 buckets, leaving 1 bucket uncreated until a sixth wave runs.',
      'Seven waves would only be needed once the independent bucket count exceeds 36 (37 through 42 buckets at parallelism 6).',
      'Four waves at parallelism 6 can provision at most 24 buckets, which falls 7 buckets short of the 31 required.',
    ],
    mathCheck: () => {
      if (parallelismWaves(31, 6) !== 6) throw new Error('Parallelism 31/6 wave count mismatch');
    },
  },

  // ==================== DOMAIN 1: TOPIC 1.3 — Providers, Plugin Architecture, required_providers, Version Constraints & .terraform.lock.hcl (15 items) ====================
  {
    unit: 1, topicId: '1.3', practiceId: 'tf-p1-iac-workflow-providers', difficulty: 'easy', cognitiveProcess: 'remember',
    prompt: 'How does Terraform Core communicate with cloud and SaaS provider plugins during `plan` and `apply` operations?',
    answer: 'Invokes separate provider plugin binaries over local RPC',
    distractors: [
      'Compiles every provider SDK directly inside the single Core binary',
      'Translates HCL into browser REST scripts executed inside Chrome',
      'Streams raw HCL source text directly to remote cloud IAM gateways',
    ],
    rationale: 'Terraform uses a decoupled plugin architecture where Terraform Core launches downloaded provider binaries as local subprocesses and exchanges schema and CRUD calls over gRPC/RPC.',
    wrongReasons: [
      'Provider code is decoupled from Terraform Core so hundreds of cloud and SaaS providers can release updates independently without rebuilding Core.',
      'Terraform executes native Go plugin binaries locally via RPC rather than running JavaScript browser automation scripts.',
      'Cloud provider endpoints expose JSON/XML/gRPC APIs and do not natively parse raw HCL files without a Terraform provider plugin.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'tf-p1-iac-workflow-providers', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A module declares `version = "~> 5.30"` inside `required_providers` for `hashicorp/aws`. Which set of provider releases satisfies this pessimistic constraint?',
    answer: '5.30.0 and 5.95.2, while rejecting 6.0.0',
    distractors: [
      '5.30.0 and 5.30.9, while rejecting 5.31.0',
      '5.30.0 and 6.0.0, while rejecting 6.1.0',
      '5.29.0 and 5.30.0, while rejecting 5.31.0',
    ],
    rationale: 'A two-segment pessimistic constraint (~> 5.30) allows the rightmost specified digit (minor) to increment, equivalent to >= 5.30.0, < 6.0.0, so 5.30.0 and 5.95.2 match while 6.0.0 is rejected.',
    wrongReasons: [
      'Restricting updates strictly to patch releases (< 5.31.0) requires a three-segment constraint (~> 5.30.0) rather than the two-segment ~> 5.30.',
      'The pessimistic operator prevents major version bumps to 6.0.0 because major digit 5 is pinned when two segments are specified.',
      'Versions older than the specified floor (5.29.0 < 5.30.0) violate the lower bound of ~> 5.30.',
    ],
    mathCheck: () => {
      if (!satisfiesConstraint('5.30.0', '~> 5.30') || !satisfiesConstraint('5.95.2', '~> 5.30') || satisfiesConstraint('6.0.0', '~> 5.30')) {
        throw new Error('Pessimistic ~> 5.30 check failed');
      }
    },
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'tf-p1-iac-workflow-providers', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A production configuration pins `hashicorp/azurerm` using `version = "~> 3.85.2"`. Which candidate release is allowed by this constraint?',
    answer: '3.85.14',
    distractors: [
      '3.86.0',
      '3.85.1',
      '4.0.0',
    ],
    rationale: 'With three version segments specified (~> 3.85.2), only the rightmost patch segment may increment (>= 3.85.2, < 3.86.0), so 3.85.14 matches while 3.86.0, 3.85.1, and 4.0.0 fail.',
    wrongReasons: [
      'Because three segments are declared in ~> 3.85.2, minor version 3.86.0 exceeds the < 3.86.0 upper bound and is rejected.',
      'Release 3.85.1 falls strictly below the explicit minimum floor of 3.85.2 and fails provider version constraint evaluation.',
      'Major release 4.0.0 breaks both the major and minor version locks imposed by the three-segment constraint ~> 3.85.2.',
    ],
    mathCheck: () => {
      if (!satisfiesConstraint('3.85.14', '~> 3.85.2') || satisfiesConstraint('3.86.0', '~> 3.85.2') || satisfiesConstraint('3.85.1', '~> 3.85.2')) {
        throw new Error('Pessimistic ~> 3.85.2 check failed');
      }
    },
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'tf-p1-iac-workflow-providers', difficulty: 'easy', cognitiveProcess: 'remember',
    prompt: 'Which repository file hygiene practice should every Terraform team follow regarding `.terraform.lock.hcl` and the `.terraform/` directory?',
    answer: 'Commit .terraform.lock.hcl to Git and exclude .terraform/ in .gitignore',
    distractors: [
      'Exclude both .terraform.lock.hcl and .terraform/ from version control',
      'Commit both .terraform.lock.hcl and .terraform/ binaries into Git',
      'Commit .terraform/ plugin executables and ignore .terraform.lock.hcl',
    ],
    rationale: '.terraform.lock.hcl is a small deterministic manifest of pinned provider versions and hashes that MUST be committed to Git, whereas .terraform/ holds large OS-specific binaries that belong in .gitignore.',
    wrongReasons: [
      'Ignoring the dependency lockfile allows teammates and CI runners to silently download differing provider releases within loose version constraints.',
      'Committing gigabytes of platform-specific provider executables inside .terraform/ bloats Git history and breaks cross-OS developer environments.',
      'Tracking platform binaries while discarding the checksum lockfile reverses Terraform best practice and sacrifices reproducible verification.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'tf-p1-iac-workflow-providers', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A provider constraint is set to `~> 5.0` and `.terraform.lock.hcl` currently pins `5.42.0`, even though `5.55.0` was just released. Which command intentionally updates the lockfile to the latest eligible release?',
    answer: 'terraform init -upgrade',
    distractors: [
      'terraform init',
      'terraform validate -upgrade',
      'terraform apply -refresh-only',
    ],
    rationale: 'Plain terraform init strictly honors versions already pinned in .terraform.lock.hcl; passing -upgrade instructs Terraform to select the newest eligible releases allowed by required_providers and update the lockfile.',
    wrongReasons: [
      'Running plain initialization preserves the exact 5.42.0 pin recorded inside .terraform.lock.hcl rather than upgrading to 5.55.0.',
      'The validate subcommand checks HCL syntax offline and neither downloads provider plugins nor accepts an -upgrade flag.',
      'A refresh-only apply updates terraform.tfstate against live cloud attributes and never modifies provider binaries or lockfile pins.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'tf-p1-iac-workflow-providers', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'A developer initializes Terraform on an Apple Silicon macOS laptop and commits `.terraform.lock.hcl`, after which Linux CI runners fail checksum verification during `terraform init`. Which command adds cross-OS hashes to the lockfile?',
    answer: 'terraform providers lock -platform=linux_amd64 -platform=darwin_arm64',
    distractors: [
      'terraform init -reconfigure -platform=linux_amd64 -platform=darwin_arm64',
      'terraform fmt -recursive -check .terraform.lock.hcl -platform=linux_amd64',
      'terraform state pull -platform=linux_amd64 -output=.terraform.lock.hcl',
    ],
    rationale: 'terraform providers lock fetches and writes cryptographic hashes for multiple target platforms (such as linux_amd64 and darwin_arm64) into .terraform.lock.hcl so every OS verifies cleanly.',
    wrongReasons: [
      'Reconfiguring during init resets backend connections and does not populate multi-platform provider checksums into the dependency lockfile.',
      'Code formatting rewrites HCL indentation in .tf files and never downloads provider package hashes for other CPU architectures.',
      'Pulling remote state outputs terraform.tfstate JSON and has no relationship to provider binary verification across operating systems.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'tf-p1-iac-workflow-providers', difficulty: 'easy', cognitiveProcess: 'remember',
    prompt: 'When a `required_providers` entry writes `source = "hashicorp/google"` without an explicit hostname prefix, which default public hostname does Terraform prepend?',
    answer: 'registry.terraform.io',
    distractors: [
      'releases.hashicorp.com',
      'app.terraform.io',
      'github.com',
    ],
    rationale: 'Two-part provider source addresses (<namespace>/<type>) automatically default to the public Terraform Registry hostname registry.terraform.io (resolving to registry.terraform.io/hashicorp/google).',
    wrongReasons: [
      'releases.hashicorp.com hosts binary downloads for HashiCorp products rather than acting as the default Registry API hostname for provider addresses.',
      'app.terraform.io is the hostname for HCP Terraform Private Registries and must be written explicitly when referencing private organization providers.',
      'Terraform does not prepend github.com to two-part provider addresses; providers must come from a Terraform Registry protocol endpoint or local mirror.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'tf-p1-iac-workflow-providers', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'In the Terraform Public Registry, which three ownership tiers distinguish provider maintenance and verification status?',
    answer: 'Official, Partner, and Community',
    distractors: [
      'Enterprise, Managed, and Unlisted',
      'Primary, Secondary, and Experimental',
      'Core, Plugin, and Deprecated',
    ],
    rationale: 'The Terraform Registry classifies providers into Official (owned and maintained by HashiCorp), Partner (written and verified by third-party technology partners), and Community (published by individual maintainers).',
    wrongReasons: [
      'Enterprise, Managed, and Unlisted are not official provider tier classifications in the Terraform Public Registry.',
      'Primary, Secondary, and Experimental are informal operational descriptors rather than official Terraform Registry provider ownership and verification tiers.',
      'Core and Plugin describe Terraform runtime architecture components rather than the three Registry provider ownership tiers.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'tf-p1-iac-workflow-providers', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A team writes the compound constraint `version = ">= 2.1.0, != 2.4.0, < 3.0.0"` to avoid a known regression in release `2.4.0`. Which candidate release is REJECTED by this rule?',
    answer: '2.4.0',
    distractors: [
      '2.1.0',
      '2.4.1',
      '2.9.5',
    ],
    rationale: 'Comma-separated constraints apply logical AND: 2.1.0, 2.4.1, and 2.9.5 satisfy >= 2.1.0 and < 3.0.0 without matching != 2.4.0, whereas 2.4.0 is explicitly excluded.',
    wrongReasons: [
      'Release 2.1.0 satisfies the inclusive >= 2.1.0 lower bound, is not 2.4.0, and lies strictly below 3.0.0.',
      'Patch release 2.4.1 is distinct from the excluded 2.4.0 release and satisfies every clause in the compound constraint.',
      'Release 2.9.5 lies cleanly inside the allowed range [2.1.0, 3.0.0) and avoids the explicitly excluded 2.4.0 provider version.',
    ],
    mathCheck: () => {
      const expr = '>= 2.1.0, != 2.4.0, < 3.0.0';
      if (satisfiesConstraint('2.4.0', expr) || !satisfiesConstraint('2.1.0', expr) || !satisfiesConstraint('2.4.1', expr) || !satisfiesConstraint('2.9.5', expr)) {
        throw new Error('Compound exclusion constraint check failed');
      }
    },
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'tf-p1-iac-workflow-providers', difficulty: 'easy', cognitiveProcess: 'remember',
    prompt: 'Which top-level HCL settings block declares both `required_version` for the CLI binary and `required_providers` for plugin sources?',
    answer: 'terraform',
    distractors: [
      'provider',
      'module',
      'locals',
    ],
    rationale: 'The top-level terraform {} settings block holds engine-wide metadata including required_version, required_providers, and the backend or cloud configuration block.',
    wrongReasons: [
      'A provider {} block configures runtime settings such as region or alias for an individual provider rather than declaring required_version or source registries.',
      'A module {} block invokes a reusable child module and passes input variables rather than setting root CLI version bounds.',
      'A locals {} block defines internal computed expressions and cannot declare CLI or provider plugin constraints.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'tf-p1-iac-workflow-providers', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'What does running `terraform providers` inside a top-level working directory display to the operator?',
    answer: 'Tree of provider requirements across the root and all child modules',
    distractors: [
      'Live cloud billing metrics aggregated across every active account',
      'All IAM users and access keys currently active in the AWS account',
      'Complete JSON contents of terraform.tfstate for every workspace',
    ],
    rationale: 'The terraform providers command prints a hierarchical tree showing every provider required by the root configuration, child modules, and existing state resources along with their version constraints.',
    wrongReasons: [
      'Inspecting provider requirements reads local HCL and state metadata rather than fetching live cloud billing dashboards.',
      'Terraform does not enumerate cloud IAM users or active access keys when running the providers inspection subcommand.',
      'Dumping raw state JSON is performed by terraform state pull or terraform show rather than terraform providers.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'tf-p1-iac-workflow-providers', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'A root module pins `hashicorp/aws` to `~> 5.20`, while a child module declares `>= 5.0, < 5.30`. Which version range satisfies BOTH constraints simultaneously during `terraform init`?',
    answer: '>= 5.20.0, < 5.30.0',
    distractors: [
      '>= 5.0.0, < 6.0.0',
      '>= 5.30.0, < 6.0.0',
      '= 5.20.0 with zero patch updates',
    ],
    rationale: 'Terraform intersects all provider version constraints across the root and every child module; intersecting [5.20.0, 6.0.0) with [5.0.0, 5.30.0) yields >= 5.20.0, < 5.30.0.',
    wrongReasons: [
      'Versions between 5.0.0 and 5.19.x violate the root module lower bound of 5.20.0, while 5.30.0+ violates the child module upper bound.',
      'Versions 5.30.0 and above violate the child module strict < 5.30 ceiling and would cause dependency resolution to fail.',
      'Both constraints allow minor and patch versions from 5.20.0 up through 5.29.x rather than locking exclusively to 5.20.0.',
    ],
    mathCheck: () => {
      const ok = (v) => satisfiesConstraint(v, '~> 5.20') && satisfiesConstraint(v, '>= 5.0.0, < 5.30.0');
      if (!ok('5.20.0') || !ok('5.29.4') || ok('5.19.9') || ok('5.30.0')) throw new Error('Intersection constraint check failed');
    },
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'tf-p1-iac-workflow-providers', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'Why is setting `version` directly inside `provider "aws" {}` discouraged in favor of `terraform { required_providers { ... } }`?',
    answer: 'Provider-block version arguments are deprecated and omit registry source addresses',
    distractors: [
      'Provider blocks cannot specify region or assume_role arguments anymore',
      'Putting version in required_providers disables .terraform.lock.hcl checks',
      'Terraform Core ignores all provider {} configuration blocks during apply',
    ],
    rationale: 'Declaring version inside provider {} is legacy deprecated syntax; required_providers cleanly specifies both the full registry source address and version constraints in one canonical block.',
    wrongReasons: [
      'Runtime settings such as region, profile, default_tags, and assume_role still belong inside the provider {} configuration block.',
      'Declaring constraints in required_providers works directly with .terraform.lock.hcl to verify exact provider versions and cryptographic package checksums.',
      'Terraform Core actively reads provider {} blocks during plan and apply to configure authentication, regions, and endpoints.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'tf-p1-iac-workflow-providers', difficulty: 'hard', cognitiveProcess: 'apply',
    prompt: 'An air-gapped enterprise environment blocks direct outbound internet access to `registry.terraform.io`. How can Terraform CLI install verified provider plugins during `terraform init`?',
    answer: 'Configure a filesystem or network provider mirror in the CLI configuration file',
    distractors: [
      'Set TF_REGISTRY_OFFLINE=true and skip installing provider binaries during init',
      'Copy raw HCL files into /etc/terraform/plugins without compiled binaries',
      'Run terraform apply -refresh=false to bypass provider plugin execution',
    ],
    rationale: 'Operators in air-gapped environments use provider_installation blocks (filesystem_mirror or network_mirror) in ~/.terraformrc or terraform.rc to fetch pre-staged provider binaries without public internet access.',
    wrongReasons: [
      'Terraform Core cannot execute cloud API operations without provider plugin binaries; an environment variable cannot eliminate plugin installation.',
      'Providers are compiled executable binaries conforming to the Terraform plugin RPC protocol rather than plain HCL source files.',
      'Skipping state refresh still requires invoking provider plugins during plan and apply to compute diffs and call cloud APIs.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'tf-p1-iac-workflow-providers', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'A configuration declares a resource `random_id.suffix` without an explicit `provider "random" {}` block or `required_providers` entry. What occurs on `terraform init`?',
    answer: 'Terraform infers hashicorp/random from the resource prefix and downloads it',
    distractors: [
      'Terraform fails immediately because every provider requires a provider {} block',
      'Terraform creates the resource locally inside state without any plugin binary',
      'Terraform skips random_id.suffix silently during planning and apply',
    ],
    rationale: 'For HashiCorp-namespaced providers without required runtime arguments, Terraform infers registry.terraform.io/hashicorp/<prefix> from the resource type prefix, though explicit required_providers blocks remain best practice.',
    wrongReasons: [
      'Providers that require no runtime arguments (like hashicorp/random or hashicorp/time) do not require an empty provider {} block to function.',
      'Every resource type in Terraform is backed by a provider plugin binary, even logical utility providers like random and null.',
      'Terraform never silently omits declared resources; it resolves the required provider or exits with a clear initialization error.',
    ],
  },

  // ==================== DOMAIN 1: TOPIC 1.4 — Resources, Data Sources, Provider Aliases & Implicit vs Explicit depends_on (15 items) ====================
  {
    unit: 1, topicId: '1.4', practiceId: 'tf-p1-iac-workflow-providers', difficulty: 'easy', cognitiveProcess: 'remember',
    prompt: 'A team must fetch the ID of an existing corporate VPC managed by another department without letting Terraform modify or delete that VPC. Which HCL block type is required?',
    answer: 'data block',
    distractors: [
      'resource block',
      'output block',
      'locals block',
    ],
    rationale: 'A data source block (data "aws_vpc" "corp" { ... }) performs a read-only query against the provider API and exposes attributes via data.<type>.<name>.<attr> without managing the object lifecycle.',
    wrongReasons: [
      'Declaring a resource block instructs Terraform to create, update, and eventually destroy a newly managed object rather than querying an existing external VPC read-only.',
      'An output block exports values produced within the current module rather than querying external cloud APIs for pre-existing infrastructure.',
      'A locals block evaluates internal expressions from existing variables or attributes and cannot issue read-only lookups to a cloud provider.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'tf-p1-iac-workflow-providers', difficulty: 'easy', cognitiveProcess: 'remember',
    prompt: 'How do you reference the `id` attribute returned by a read-only lookup block for `aws_ami` labeled `"ubuntu"` inside an `aws_instance` block?',
    answer: 'data.aws_ami.ubuntu.id',
    distractors: [
      'aws_ami.ubuntu.id',
      'var.aws_ami.ubuntu.id',
      'source.aws_ami.ubuntu.id',
    ],
    rationale: 'Data source references always begin with the data. prefix followed by the data source type, local name, and attribute: data.aws_ami.ubuntu.id.',
    wrongReasons: [
      'Omitting the data. prefix tells Terraform to look for a managed resource block named aws_ami.ubuntu instead of a read-only data source.',
      'The var. prefix resolves input variable declarations rather than attributes returned by a provider data source query.',
      'Terraform HCL has no source. traversal namespace for accessing exported attributes returned by read-only provider data blocks.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'tf-p1-iac-workflow-providers', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A root module defines a default `aws` provider in `us-east-1` and a secondary `provider "aws" { alias = "dr" region = "us-west-2" }`. Which line inside an S3 bucket resource places that bucket in `us-west-2`?',
    answer: 'provider = aws.dr',
    distractors: [
      'provider = "aws.dr"',
      'alias = aws.dr',
      'region = aws.dr',
    ],
    rationale: 'Inside a resource or data block, the provider meta-argument takes an unquoted traversal reference (<PROVIDER>.<ALIAS>), so provider = aws.dr binds the resource to the us-west-2 provider configuration.',
    wrongReasons: [
      'Wrapping the provider reference in quotation marks is legacy pre-0.12 syntax and triggers validation errors in modern Terraform HCL.',
      'The alias argument is declared inside the provider {} block itself, whereas resources select that configuration using the provider meta-argument.',
      'Resources do not accept a provider reference inside a region argument; region is configured on the aliased provider block.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'tf-p1-iac-workflow-providers', difficulty: 'easy', cognitiveProcess: 'understand',
    prompt: 'An `aws_subnet.app` block contains `vpc_id = aws_vpc.core.id`. How does Terraform determine whether to create the VPC before the subnet?',
    answer: 'Implicit dependency inferred automatically from the attribute expression',
    distractors: [
      'Explicit depends_on meta-argument required on every child subnet',
      'Top-to-bottom source line position inside main.tf',
      'Alphabetical sorting of resource local names core before app',
    ],
    rationale: 'Referencing aws_vpc.core.id inside aws_subnet.app creates an implicit edge in Terraform DAG so the VPC is created before the subnet and destroyed after the subnet automatically.',
    wrongReasons: [
      'Adding depends_on when an attribute reference already exists is redundant because Terraform already builds the dependency edge implicitly.',
      'Terraform ignores block line order inside .tf files and relies strictly on the computed dependency graph.',
      'Local resource labels have no influence on execution order; graph edges come solely from implicit references and explicit depends_on lists.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'tf-p1-iac-workflow-providers', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'An EC2 instance boots with an IAM instance profile whose role policy attachment (`aws_iam_role_policy_attachment.audit`) is not directly referenced in the instance attributes, causing boot scripts to fail on first run. What fixes this cleanly?',
    answer: 'Add depends_on = [aws_iam_role_policy_attachment.audit] on the instance',
    distractors: [
      'Move the aws_iam_role_policy_attachment.audit block above the instance in main.tf',
      'Pass -parallelism=1 on every future terraform apply execution',
      'Convert aws_iam_role_policy_attachment.audit into a read-only data block',
    ],
    rationale: 'When a hidden behavioral dependency exists without an attribute reference between two resources, declaring explicit depends_on ensures the policy attachment completes before the EC2 instance launches.',
    wrongReasons: [
      'Reordering blocks visually inside main.tf has zero effect on Terraform execution order because Terraform evaluates the dependency graph rather than file line numbers.',
      'Throttling parallelism to 1 serializes the entire configuration without guaranteeing that the policy attachment runs before the EC2 instance.',
      'Changing a managed policy attachment into a data block stops Terraform from creating the IAM attachment in the first place.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'tf-p1-iac-workflow-providers', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A root module calls a child module `module "replica"` that requires the root `aws.west` aliased provider for its resources. How should the root module pass that aliased provider into the child module?',
    answer: 'Pass providers = { aws = aws.west } inside the module block',
    distractors: [
      'Set provider = aws.west inside the module block directly',
      'Define a duplicate provider "aws" block inside the child module',
      'Pass aws_provider = "aws.west" as a string input variable',
    ],
    rationale: 'Child modules receive aliased providers through the providers = { <child_name> = <parent_ref> } meta-argument map inside the module call, keeping child modules reusable and free of embedded provider blocks.',
    wrongReasons: [
      'A module block uses the plural providers map rather than a singular provider argument so multiple provider configurations can be mapped cleanly.',
      'Embedding provider {} blocks inside reusable child modules breaks count/for_each on module calls and tightly couples modules to fixed regions.',
      'Provider configurations are special HCL references that cannot be serialized or passed as plain string input variables.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'tf-p1-iac-workflow-providers', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'What happens to an existing VPC referenced solely through a `data "aws_vpc" "shared"` block when an engineer executes `terraform destroy`?',
    answer: 'The shared VPC remains completely untouched in the cloud account',
    distractors: [
      'Terraform destroys the shared VPC after deleting all dependent subnets',
      'Terraform prompts to import the shared VPC before tearing it down',
      'Terraform marks the shared VPC tainted in remote state',
    ],
    rationale: 'Data sources are strictly read-only queries; Terraform never creates, updates, or destroys external infrastructure referenced via data blocks during apply or destroy.',
    wrongReasons: [
      'Only managed resource blocks are destroyed during terraform destroy; external objects queried through data blocks stay intact.',
      'Running destroy never triggers an automatic import workflow for external resources referenced via data sources.',
      'Data sources do not carry managed resource lifecycle taint flags and are never scheduled for replacement or deletion.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'tf-p1-iac-workflow-providers', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'A data source `data "aws_subnet" "selected"` references an attribute from a new `aws_vpc.core.id` that is not yet known during `terraform plan`. When does Terraform execute this lookup?',
    answer: 'Defers the data source query until apply after the VPC exists',
    distractors: [
      'Fails terraform plan right away because all data sources must resolve early',
      'Returns an empty string silently and skips querying the data source at apply',
      'Creates a temporary placeholder subnet during plan to satisfy the lookup',
    ],
    rationale: 'Normally Terraform reads data sources during plan, yet when a data source depends on a managed resource attribute unknown until creation (or has explicit depends_on), Terraform safely defers the read until the apply phase.',
    wrongReasons: [
      'Terraform handles unknown computed attributes gracefully by marking the data source as "(read during apply)" rather than failing the plan.',
      'Terraform never fabricates empty strings for deferred lookups; it executes the actual API read once the upstream dependency completes.',
      'Planning is strictly read-only in Terraform and never provisions temporary placeholder resources inside the target cloud account.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'tf-p1-iac-workflow-providers', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'What happens if a Terraform configuration defines two `provider "aws"` blocks where BOTH include an `alias` setting and NO default unaliased block exists?',
    answer: 'Every AWS resource must explicitly specify a provider meta-argument',
    distractors: [
      'Terraform uses the first aliased provider block as the implicit default',
      'Terraform fails init because aliases require at least three providers',
      'Terraform deploys every AWS resource concurrently into both regions',
    ],
    rationale: 'Without a default unaliased provider block, resources cannot fall back to an implicit default configuration and must explicitly reference an alias via provider = aws.<alias> (or Terraform prompts for missing default config).',
    wrongReasons: [
      'Terraform does not guess or promote the first aliased provider block into an implicit default configuration.',
      'There is no three-provider minimum; configurations commonly declare one default provider plus one or more aliased providers.',
      'A single resource block binds to exactly one provider configuration rather than duplicating itself automatically across all aliases.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'tf-p1-iac-workflow-providers', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'An engineer inspects the resource graph using `terraform graph` and notices an unnecessary `depends_on` chaining 15 independent S3 buckets in sequence. What is the main operational downside of overusing `depends_on`?',
    answer: 'Forces serial execution and defers downstream data reads unnecessarily',
    distractors: [
      'Prevents Terraform from writing resource IDs into terraform.tfstate',
      'Converts all chained resources into read-only data sources',
      'Disables automatic state locking on remote backends during apply',
    ],
    rationale: 'Unnecessary explicit depends_on edges artificially serialize the DAG (defeating -parallelism=10 concurrency) and force downstream data sources to defer reads from plan time to apply time.',
    wrongReasons: [
      'Explicit dependencies affect execution ordering only and never stop Terraform from persisting resource attributes in state.',
      'Adding depends_on leaves managed resource blocks fully managed rather than turning them into read-only data blocks.',
      'Backend locking operates at the workspace/state level before graph traversal and is unaffected by depends_on meta-arguments.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'tf-p1-iac-workflow-providers', difficulty: 'hard', cognitiveProcess: 'evaluate',
    prompt: 'What syntax restriction applies to entries listed inside the `depends_on` meta-argument array on a Terraform block?',
    answer: 'Accepts static resource or module addresses without dynamic expressions',
    distractors: [
      'Accepts arbitrary ternary conditions and string interpolations freely',
      'Accepts individual resource attribute paths like aws_vpc.main.id',
      'Accepts external remote state URLs from unrelated AWS accounts',
    ],
    rationale: 'Because Terraform builds the dependency graph before evaluating dynamic expressions, depends_on accepts only a static list of resource, data source, or module addresses (never functions, ternaries, or attribute paths).',
    wrongReasons: [
      'Dynamic expressions such as conditionals or string interpolations are forbidden inside depends_on because graph edges must be statically analyzable.',
      'Individual attribute paths like .id are invalid in depends_on; reference the resource address itself (for example, [aws_vpc.main]).',
      'External remote states are consumed via terraform_remote_state data sources rather than listed as URLs inside depends_on.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'tf-p1-iac-workflow-providers', difficulty: 'easy', cognitiveProcess: 'remember',
    prompt: 'In the declaration `resource "aws_s3_bucket" "audit_logs" { ... }`, what does the second label `"audit_logs"` identify?',
    answer: 'Local module-scoped identifier used in HCL and state references',
    distractors: [
      'Globally unique physical S3 bucket name provisioned inside AWS',
      'Remote provider plugin namespace inside the Terraform Registry',
      'Target AWS region where the storage bucket will be deployed',
    ],
    rationale: 'The first label (aws_s3_bucket) specifies the provider resource type, whereas the second label (audit_logs) is the local identifier unique within that module for HCL references and state addresses.',
    wrongReasons: [
      'The physical cloud bucket name is controlled by the bucket or bucket_prefix argument inside the block body rather than the local HCL label.',
      'The provider namespace is declared inside required_providers rather than in the second label of a resource block.',
      'Deployment region is controlled by the active provider configuration rather than the resource local label.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'tf-p1-iac-workflow-providers', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A team deploys a 3-tier dependency chain (1 VPC -> 1 Subnet -> 1 EC2 Instance) where each resource references the previous resource ID. How does `terraform destroy` order the deletion?',
    answer: 'EC2 Instance first, then Subnet, and VPC last',
    distractors: [
      'VPC first, then Subnet, and EC2 Instance last',
      'All three objects destroyed simultaneously in one parallel call',
      'Subnet first, then VPC, and EC2 Instance last',
    ],
    rationale: 'During destruction, Terraform traverses the Directed Acyclic Graph in exact reverse creation order so dependent leaf resources (EC2 instance, then subnet) are removed before the parent VPC.',
    wrongReasons: [
      'Attempting to delete the parent VPC first fails at the cloud API layer because active subnets and network interfaces still reside inside it.',
      'Parallel deletion across tightly coupled parent-child resources fails dependency constraints; Terraform respects reverse DAG ordering.',
      'Deleting the subnet while an EC2 ENI is still attached causes an AWS dependency violation error before the VPC can even be reached.',
    ],
    mathCheck: () => {
      const createOrder = ['vpc', 'subnet', 'ec2'];
      const destroyOrder = [...createOrder].reverse();
      if (destroyOrder[0] !== 'ec2' || destroyOrder[2] !== 'vpc') throw new Error('Reverse destroy DAG check failed');
    },
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'tf-p1-iac-workflow-providers', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'A child module needs TWO distinct AWS configurations passed in from the root module (`aws` for primary and `aws.replica` for cross-region replication). What must the child module declare inside its `terraform` settings block?',
    answer: 'configuration_aliases = [aws.replica] inside required_providers.aws',
    distractors: [
      'Two hardcoded provider "aws" blocks with credentials inside the child',
      'alias = "replica" inside the child module outputs.tf file',
      'depends_on = [aws.replica] on the child terraform block',
    ],
    rationale: 'Reusable child modules declare proxy provider slots using configuration_aliases = [aws.replica] inside required_providers so the calling root module can pass both providers via the providers = { ... } map.',
    wrongReasons: [
      'Hardcoding provider blocks with credentials inside a child module breaks reusability and prevents calling that module with count or for_each.',
      'Output blocks export module attribute values to parent callers and never declare aliased proxy provider configuration slots.',
      'The terraform settings block does not support a depends_on meta-argument for wiring aliased provider configurations.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'tf-p1-iac-workflow-providers', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'Which CLI command outputs a visual DOT-format representation of all implicit and explicit dependencies in a Terraform configuration?',
    answer: 'terraform graph',
    distractors: [
      'terraform providers',
      'terraform state list',
      'terraform console',
    ],
    rationale: 'terraform graph emits the Directed Acyclic Graph in Graphviz DOT format showing every resource, variable, provider, and dependency edge, which can be rendered via dot -Tsvg.',
    wrongReasons: [
      'The providers command prints a text tree of provider version constraints across modules rather than a DOT dependency graph.',
      'Listing state prints flat tracked resource addresses in text form without illustrating implicit or explicit dependency graph edges.',
      'Launching the console opens an interactive expression evaluator rather than exporting a Graphviz dependency diagram.',
    ],
  },

  // ==================== DOMAIN 1: TOPIC 1.5 — Meta-Arguments count, for_each, lifecycle & Provisioners (15 items) ====================
  {
    unit: 1, topicId: '1.5', practiceId: 'tf-p1-iac-workflow-providers', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'Four IAM users are created using `count = length(var.users)` over `["alice", "bob", "carol", "dave"]`. An admin deletes `"bob"` (index `1`) from the list. What unintended side effect occurs on the next plan?',
    answer: 'Shifts indices 2 and 3, modifying or recreating carol and dave',
    distractors: [
      'Deletes bob cleanly while leaving carol and dave untouched',
      'Fails terraform validate because count lists are immutable',
      'Converts all four IAM users automatically into for_each map keys',
    ],
    rationale: 'Because count addresses instances by positional integer [0 to N-1], removing index 1 shifts carol into [1] and dave into [2], forcing updates or replacements on remaining instances instead of touching bob alone.',
    wrongReasons: [
      'Isolating deletion strictly to bob requires stable string keys via for_each rather than integer list indices from count.',
      'Terraform validate permits shortening lists passed to count; the hazard appears in the resulting index-shifting execution plan.',
      'Terraform never converts count-indexed state addresses into for_each map addresses automatically without explicit moved blocks or state refactoring.',
    ],
    mathCheck: () => {
      const before = ['alice', 'bob', 'carol', 'dave'];
      const after = ['alice', 'carol', 'dave'];
      const shifted = after.filter((u, idx) => before[idx] !== u).length;
      if (shifted !== 2) throw new Error('Count middle-deletion shift count mismatch');
    },
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'tf-p1-iac-workflow-providers', difficulty: 'easy', cognitiveProcess: 'remember',
    prompt: 'Which two HCL collection types are directly accepted by the `for_each` meta-argument on a resource or module block?',
    answer: 'A map or a set of strings',
    distractors: [
      'A list of strings or an integer',
      'A tuple or a boolean flag',
      'A list of objects or a number',
    ],
    rationale: 'for_each accepts exclusively a map or a set of strings so every resource instance receives a unique, deterministic string key; raw lists of strings must first be converted with toset(...).',
    wrongReasons: [
      'Raw lists permit duplicate strings and positional indexing, and integers belong to count rather than for_each.',
      'Tuples allow mixed positional types and booleans represent single true/false conditions rather than keyed instance collections.',
      'A list of objects must first be projected into a keyed map (via a {for ...} expression) before passing it to for_each.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'tf-p1-iac-workflow-providers', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A variable `var.bucket_names` has type `list(string)` containing `["logs", "media", "logs", "backups"]`. If a resource sets `for_each = toset(var.bucket_names)`, how many S3 bucket instances are created?',
    answer: '3 bucket instances',
    distractors: [
      '4 bucket instances',
      '2 bucket instances',
      '1 bucket instance',
    ],
    rationale: 'Converting the list with toset() removes duplicate entries ("logs" appears twice), yielding a 3-element set {"logs", "media", "backups"} and provisioning exactly 3 S3 bucket instances.',
    wrongReasons: [
      'Four instances would only occur if all four list entries were unique; toset() deduplicates the repeated "logs" element automatically.',
      'Only the single duplicate "logs" entry is collapsed by toset(), leaving three distinct bucket names rather than two.',
      'for_each iterates over every unique member of the set rather than collapsing the collection into a single bucket.',
    ],
    mathCheck: () => {
      const uniqueCount = new Set(['logs', 'media', 'logs', 'backups']).size;
      if (uniqueCount !== 3) throw new Error('toset deduplication count mismatch');
    },
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'tf-p1-iac-workflow-providers', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A security team wants an `aws_acm_certificate` to provision a brand-new TLS certificate and attach it prior to deleting the expiring certificate whenever its domain name changes. Which lifecycle argument enforces this order?',
    answer: 'create_before_destroy = true',
    distractors: [
      'prevent_destroy = true',
      'ignore_changes = [domain_name]',
      'replace_triggered_by = [aws_acm_certificate.this]',
    ],
    rationale: 'Setting lifecycle { create_before_destroy = true } reverses default replacement ordering so Terraform creates the new certificate first and destroys the old one afterward, preventing TLS downtime.',
    wrongReasons: [
      'Setting prevent_destroy = true aborts any plan that attempts to replace or destroy the certificate rather than performing a zero-downtime swap.',
      'Ignoring domain_name changes suppresses updates entirely so the new certificate would never be issued when the domain changes.',
      'The replace_triggered_by argument forces replacement when another referenced object changes rather than reversing create-before-destroy replacement sequencing.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'tf-p1-iac-workflow-providers', difficulty: 'hard', cognitiveProcess: 'evaluate',
    prompt: 'An engineer adds `lifecycle { prevent_destroy = true }` to a production RDS database, yet a teammate later deletes the entire `resource "aws_db_instance" "prod"` block from `database.tf` and runs `apply`. What happens?',
    answer: 'Terraform plans and destroys the RDS database normally',
    distractors: [
      'Terraform blocks deletion permanently using a flag cached in state',
      'Terraform converts the RDS instance into a passive data source',
      'Terraform runs terraform state rm on its own to spare the database',
    ],
    rationale: 'prevent_destroy is enforced strictly while the lifecycle block remains present in HCL; deleting the entire resource block removes the lifecycle rule itself, allowing Terraform to plan destruction (cloud deletion_protection is needed for deeper safety).',
    wrongReasons: [
      'The prevent_destroy guard is evaluated from current HCL configuration rather than enforced permanently by a state-file lock.',
      'Deleting a managed resource block tells Terraform the object is no longer desired rather than converting it into a data block.',
      'Untracking without destruction requires an explicit removed { lifecycle { destroy = false } } block or terraform state rm, not deleting the resource block.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'tf-p1-iac-workflow-providers', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'An AWS Auto Scaling Group scales `desired_capacity` dynamically based on CPU alarms, causing every `terraform plan` to try resetting capacity back to `2`. Which lifecycle setting resolves this noise cleanly?',
    answer: 'ignore_changes = [desired_capacity]',
    distractors: [
      'create_before_destroy = true',
      'prevent_destroy = true',
      'replace_triggered_by = [desired_capacity]',
    ],
    rationale: 'Adding lifecycle { ignore_changes = [desired_capacity] } instructs Terraform to disregard post-creation external modifications to desired_capacity while still managing all other Auto Scaling Group settings.',
    wrongReasons: [
      'create_before_destroy controls replacement sequencing and does not prevent Terraform from reverting externally scaled capacity values.',
      'The prevent_destroy rule guards against resource deletion only and still proposes in-place desired_capacity resets on every plan.',
      'The replace_triggered_by rule forces full resource replacement on upstream edits rather than suppressing external scaling attribute drift.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'tf-p1-iac-workflow-providers', difficulty: 'hard', cognitiveProcess: 'apply',
    prompt: 'An application server must be automatically recreated whenever a separate `aws_ssm_parameter.app_config` payload is updated, even though the server block does not directly change any ForceNew attribute. Which lifecycle argument accomplishes this?',
    answer: 'replace_triggered_by = [aws_ssm_parameter.app_config.value]',
    distractors: [
      'ignore_changes = [aws_ssm_parameter.app_config.value]',
      'depends_on = [aws_ssm_parameter.app_config.version]',
      'prevent_destroy = false # triggers recreation',
    ],
    rationale: 'lifecycle { replace_triggered_by = [...] } instructs Terraform to plan a full replacement of the enclosing resource whenever any listed resource or specific attribute changes.',
    wrongReasons: [
      'ignore_changes suppresses diff detection on attributes of the current resource rather than triggering replacement from another resource.',
      'depends_on controls creation and destruction ordering only; updating an upstream parameter does not force recreation of a downstream instance.',
      'Setting prevent_destroy to false simply restores default destruction permission without tying replacement to SSM parameter edits.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'tf-p1-iac-workflow-providers', difficulty: 'easy', cognitiveProcess: 'understand',
    prompt: 'Why does HashiCorp classify `local-exec`, `remote-exec`, and `file` provisioners as a last resort in Terraform configurations?',
    answer: 'Terraform cannot model arbitrary script side effects inside execution plans',
    distractors: [
      'Provisioners execute exclusively on HCP Terraform Enterprise paid tiers',
      'Provisioners require writing custom Go RPC binaries for every shell command',
      'Provisioners automatically delete terraform.tfstate after script completion',
    ],
    rationale: 'Provisioners run imperative commands or copy files outside declarative state tracking, so Terraform cannot preview their actions in plans, guarantee idempotency, or detect later drift—prefer cloud-init, Packer, or Ansible instead.',
    wrongReasons: [
      'Provisioners are built into open-source Terraform CLI and are discouraged for architectural reliability reasons rather than licensing restrictions.',
      'Shell and file provisioners invoke standard local shells or SSH/WinRM connections directly without requiring custom Go RPC plugin development.',
      'Running a provisioner updates resource state normally (or marks it tainted on failure) rather than deleting terraform.tfstate.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'tf-p1-iac-workflow-providers', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'A newly launched `aws_instance.app` succeeds at the AWS API layer, yet its creation-time `remote-exec` provisioner exits with error code `1` (using default `on_failure` behavior). What does Terraform do?',
    answer: 'Marks aws_instance.app tainted so the next apply replaces it',
    distractors: [
      'Ignores the non-zero exit code and leaves the instance healthy in state',
      'Automatically retries the remote-exec script 10 times before failing',
      'Removes aws_instance.app from state while keeping the VM running',
    ],
    rationale: 'By default (on_failure = fail), a failed creation-time provisioner leaves the object in an unknown half-configured state, so Terraform records it as tainted and schedules destroy-and-recreate on the next apply.',
    wrongReasons: [
      'Continuing past a provisioner error without tainting occurs only when the author explicitly configures on_failure = continue.',
      'Terraform does not automatically loop 10 retries on a failed provisioner command; it fails the apply and marks the resource tainted.',
      'Leaving an orphaned running VM untracked in state would leak cloud resources; tainting ensures Terraform cleans up and replaces it.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'tf-p1-iac-workflow-providers', difficulty: 'easy', cognitiveProcess: 'remember',
    prompt: 'Which provisioner executes a shell command directly on the host machine running Terraform rather than connecting over SSH or WinRM to the remote resource?',
    answer: 'local-exec',
    distractors: [
      'remote-exec',
      'file',
      'null-exec',
    ],
    rationale: 'The local-exec provisioner invokes a command locally on the workstation or CI runner executing terraform apply (useful as a last resort for local inventory scripts), whereas remote-exec connects to the remote host.',
    wrongReasons: [
      'remote-exec opens an SSH or WinRM connection into the newly provisioned cloud instance to run commands inside the guest OS.',
      'The file provisioner copies files or directories from the local machine to the remote host over SSH or WinRM rather than running local shell commands.',
      'Terraform has no built-in provisioner named null-exec; standalone provisioners attach to terraform_data (or legacy null_resource) using local-exec.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'tf-p1-iac-workflow-providers', difficulty: 'medium', cognitiveProcess: 'remember',
    prompt: 'What happens if an engineer declares BOTH `count = 2` AND `for_each = toset(["a", "b"])` inside the same `resource` block?',
    answer: 'Terraform rejects the configuration with a validation error',
    distractors: [
      'Terraform provisions 4 resource instances as the Cartesian product',
      'Terraform ignores count and applies for_each silently',
      'Terraform applies count first and nests for_each inside each index',
    ],
    rationale: 'The count and for_each meta-arguments are mutually exclusive on any single resource or module block; combining them produces an immediate configuration error (use setproduct() with for_each instead).',
    wrongReasons: [
      'Computing a 4-instance Cartesian product requires combining setproduct() in a local expression and passing the resulting map into for_each alone.',
      'Terraform does not silently ignore conflicting meta-arguments; it halts validation with an explicit error message.',
      'HCL does not support nesting for_each inside count on one resource block; use a flattened map with for_each.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'tf-p1-iac-workflow-providers', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A module invokes a child module with `for_each = toset(["dev", "stage", "prod"])`, and that child module declares 6 resources internally (including a subnet with `count = 2`). How many total managed resource instances exist across all three module calls?',
    answer: '21 managed resource instances',
    distractors: [
      '18 managed resource instances',
      '15 managed resource instances',
      '24 managed resource instances',
    ],
    rationale: 'Each child module call expands 5 single resources plus 1 resource with count = 2, totaling 7 instances per environment; across 3 for_each environments, 3 * 7 = 21 managed resource instances exist.',
    wrongReasons: [
      'Eighteen instances counts only 6 instances per module call and forgets that the subnet with count = 2 contributes 2 instances instead of 1.',
      'Fifteen instances omits the subnet instances altogether, counting just 5 * 3 = 15 objects.',
      'Twenty-four instances overcounts by 1 resource per module call (8 * 3 = 24 rather than 7 * 3 = 21).',
    ],
    mathCheck: () => {
      const perModule = 5 + 2;
      if (3 * perModule !== 21) throw new Error('Module for_each expansion total mismatch');
    },
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'tf-p1-iac-workflow-providers', difficulty: 'easy', cognitiveProcess: 'apply',
    prompt: 'How do you conditionally create either `1` or `0` instances of an `aws_nat_gateway` based on a boolean variable `var.enable_nat`?',
    answer: 'count = var.enable_nat? 1 : 0',
    distractors: [
      'for_each = var.enable_nat',
      'lifecycle { enabled = var.enable_nat }',
      'depends_on = var.enable_nat',
    ],
    rationale: 'Setting count = var.enable_nat? 1 : 0 is the idiomatic Terraform pattern for optional single resources: true creates instance [0], whereas false creates zero instances cleanly.',
    wrongReasons: [
      'Passing a boolean directly to for_each fails type validation because for_each requires a map or set of strings.',
      'The lifecycle meta-argument block has no enabled attribute to toggle resource creation on or off.',
      'The depends_on meta-argument accepts a static list of resource addresses and cannot evaluate boolean toggle variables.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'tf-p1-iac-workflow-providers', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'Inside a `resource "aws_subnet" "tier"` block iterating over `for_each = var.subnet_map`, which two special object attributes expose the current map entry name and its mapped object?',
    answer: 'each.key and each.value',
    distractors: [
      'count.index and count.value',
      'self.key and self.value',
      'item.name and item.data',
    ],
    rationale: 'Within any resource or module block using for_each, the special each object provides each.key (the map key or set member) and each.value (the corresponding map value or identical set member).',
    wrongReasons: [
      'count.index applies strictly to resources using the integer count meta-argument, and no count.value attribute exists.',
      'The self object is valid strictly inside provisioner and connection blocks to reference attributes of the enclosing parent resource.',
      'HCL does not define an item object inside for_each resource blocks; iterator labels exist only inside dynamic nested blocks.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'tf-p1-iac-workflow-providers', difficulty: 'hard', cognitiveProcess: 'understand',
    prompt: 'Which modern built-in Terraform resource (introduced in Terraform 1.4) replaces the external `hashicorp/null` `null_resource` for trigger-based lifecycle actions and replacement hooks without installing an extra provider?',
    answer: 'terraform_data',
    distractors: [
      'terraform_remote_state',
      'local_file',
      'external_trigger',
    ],
    rationale: 'terraform_data is a built-in managed resource inside Terraform Core (requiring zero external providers) supporting input, output, and triggers_replace arguments—ideal with lifecycle replace_triggered_by.',
    wrongReasons: [
      'terraform_remote_state is a built-in read-only data source for fetching root outputs from another workspace state rather than a triggerable resource.',
      'local_file belongs to the external hashicorp/local provider and manages files on disk rather than acting as a built-in Core replacement trigger.',
      'Terraform Core has no built-in managed resource named external_trigger for managing lifecycle triggers or replacement hooks.',
    ],
  },
  // ==================== DOMAIN 2: TOPIC 2.1 — Purpose of terraform.tfstate, Resource Mapping, Metadata & Performance Refresh (15 items) ====================
  {
    unit: 2, topicId: '2.1', practiceId: 'tf-p2-state-backends-drift', difficulty: 'easy', cognitiveProcess: 'remember',
    prompt: 'What is the primary architectural reason Terraform maintains a persistent `terraform.tfstate` file even for a solo engineer managing a single cloud account?',
    answer: 'Maps HCL resource addresses to real-world cloud resource identifiers',
    distractors: [
      'Stores compiled Go provider binaries downloaded during initialization',
      'Caches Git commit messages and pull request approval signatures',
      'Replaces IAM policies by authenticating directly to cloud consoles',
    ],
    rationale: 'Cloud APIs do not natively store Terraform HCL resource labels, so terraform.tfstate persists the 1-to-1 mapping between HCL addresses (aws_instance.api) and real cloud IDs (i-09ab12cd) alongside dependency metadata.',
    wrongReasons: [
      'Downloaded provider plugin binaries reside inside the local .terraform/providers directory rather than inside the JSON state file.',
      'Git commit histories and pull request approvals live in your version control host rather than inside Terraform state snapshots.',
      'Provider authentication relies on cloud IAM credentials, profiles, or OIDC tokens rather than storing console login sessions in state.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'tf-p2-state-backends-drift', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'An engineer deletes an `aws_route_table_association` and an `aws_subnet` block simultaneously from `network.tf`. How does the IaC engine determine the safe reverse order to destroy both deleted objects?',
    answer: 'Reads stored dependency metadata recorded inside terraform.tfstate',
    distractors: [
      'Scans Git commit diffs to reconstruct deleted HCL attribute references',
      'Destroys cloud resources in random order and retries API failures',
      'Requires the operator to pass manual -target flags for every deletion',
    ],
    rationale: 'Because deleted blocks no longer exist in HCL, Terraform consults the dependency metadata stored inside terraform.tfstate to destroy leaf objects before their parent resources cleanly.',
    wrongReasons: [
      'Terraform Core never reads Git history or commit diffs during planning; it relies purely on current HCL, state metadata, and provider refreshes.',
      'Random deletion with API retries would break multi-tier infrastructure cleanly; Terraform computes deterministic reverse DAG order from state metadata.',
      'Operators do not need manual -target flags to delete multiple related resources because state already preserves their dependency edges.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'tf-p2-state-backends-drift', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A monolithic configuration manages 600 cloud resources, making every routine `terraform plan` slow due to hundreds of provider refresh API calls. Which flag skips remote API polling and relies on cached state attributes?',
    answer: '-refresh=false',
    distractors: [
      '-refresh-only',
      '-lock=false',
      '-input=false',
    ],
    rationale: 'Passing -refresh=false instructs Terraform to trust the cached attributes inside terraform.tfstate instead of querying every remote cloud endpoint, accelerating plans on very large states (at the trade-off of not detecting external drift).',
    wrongReasons: [
      'Running with -refresh-only still queries every remote cloud endpoint to detect external drift and skips proposing HCL configuration changes.',
      'Disabling locking with -lock=false skips backend concurrency safety while continuing to execute all 600 remote API refresh calls.',
      'Disabling prompts with -input=false suppresses interactive CLI questions during automation without skipping remote cloud attribute refresh polling.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'tf-p2-state-backends-drift', difficulty: 'easy', cognitiveProcess: 'remember',
    prompt: 'A production state file currently shows `"serial": 47` inside `terraform.tfstate`. After an authorized `terraform apply` modifies two tags successfully, what value will `"serial"` contain?',
    answer: '48',
    distractors: [
      '47',
      '49',
      '1',
    ],
    rationale: 'Terraform increments the state serial integer monotonically by 1 on every state write so backends can detect conflicting writes and preserve strict chronological state versioning.',
    wrongReasons: [
      'Leaving the serial unchanged at 47 occurs only when a run produces zero state mutations rather than after writing updated resource tags.',
      'A single successful apply writes one consolidated new state revision (+1 to 48) rather than incrementing once per modified tag.',
      'Resetting the serial back to 1 would destroy state version monotonicity and fail backend conflict protection checks.',
    ],
    mathCheck: () => {
      if (47 + 1 !== 48) throw new Error('State serial increment check failed');
    },
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'tf-p2-state-backends-drift', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'What happens when a developer tries to upload a local state file whose `"lineage"` UUID differs from the active remote state stored in S3 or HCP Terraform?',
    answer: 'Terraform rejects the push to prevent overwriting an unrelated environment',
    distractors: [
      'Terraform merges both JSON state files into one combined workspace',
      'Terraform overwrites the remote state silently and resets serial to 0',
      'Terraform generates a new random lineage UUID and deletes both states',
    ],
    rationale: 'The lineage field is a permanent UUID minted when a state history is created; refusing mismatched lineages protects production environments from accidental cross-workspace state overwrites.',
    wrongReasons: [
      'Terraform does not automatically merge two unrelated state histories because overlapping resource addresses could corrupt live cloud mappings.',
      'Silently replacing remote state with a different lineage would risk catastrophic data loss; only explicit force flags bypass lineage guards.',
      'Terraform preserves the existing remote state untouched rather than deleting both state files on a lineage mismatch error.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'tf-p2-state-backends-drift', difficulty: 'easy', cognitiveProcess: 'understand',
    prompt: 'Why does HashiCorp explicitly warn engineers NEVER to edit `terraform.tfstate` manually in a text editor?',
    answer: 'Manual edits risk corrupting JSON schemas, serials, and resource mappings',
    distractors: [
      'State files are stored as encrypted compiled Go binary executables',
      'Text editors cannot open files with the .tfstate filename extension',
      'Opening terraform.tfstate triggers an automatic terraform destroy run',
    ],
    rationale: 'Hand-editing state JSON easily breaks schema versions, dependency arrays, or serial integrity and can cause Terraform to orphan or destroy live production infrastructure—always use declarative blocks or terraform state commands.',
    wrongReasons: [
      'Local terraform.tfstate is plain UTF-8 JSON rather than a compiled Go executable binary, which is precisely why accidental manual edits are hazardous.',
      'Any standard editor can open .tfstate JSON files; the prohibition exists to protect operational integrity rather than file format unreadability.',
      'Viewing or editing a JSON file on disk does not invoke the Terraform CLI or trigger resource destruction automatically.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'tf-p2-state-backends-drift', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'A junior engineer accidentally deletes the local `terraform.tfstate` file for an active AWS sandbox without any backup or remote backend, then runs `terraform plan`. What will Terraform propose?',
    answer: 'Creating brand-new duplicates of every resource declared in HCL',
    distractors: [
      'Rebuilding terraform.tfstate automatically by scanning all AWS tags',
      'Destroying all existing AWS resources because state is empty',
      'Reporting zero changes because the cloud objects already exist',
    ],
    rationale: 'Without state mapping HCL addresses to existing AWS IDs, Terraform assumes zero managed objects exist and plans to create everything anew (often colliding on unique names until resources are imported back).',
    wrongReasons: [
      'Terraform never auto-discovers existing cloud objects by scanning AWS tags; adopting untracked resources requires explicit import blocks or terraform import.',
      'Terraform can only plan deletions for resources recorded inside state; an empty state causes creation plans rather than destruction plans.',
      'Without state mappings, Terraform cannot verify that existing cloud resources correspond to HCL blocks and will not report zero changes.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'tf-p2-state-backends-drift', difficulty: 'easy', cognitiveProcess: 'remember',
    prompt: 'Whenever Terraform modifies a local state file, what safety file does the local backend automatically write alongside `terraform.tfstate`?',
    answer: 'terraform.tfstate.backup',
    distractors: [
      'terraform.tfstate.lock',
      '.terraform.lock.hcl',
      'terraform.tfplan.bak',
    ],
    rationale: 'Before overwriting local terraform.tfstate, the local backend copies the prior state revision into terraform.tfstate.backup (which also contains plaintext attributes and must be excluded in .gitignore).',
    wrongReasons: [
      'While temporary lock files may exist transiently during a local run, terraform.tfstate.backup is the prior-revision snapshot written on every local state update.',
      '.terraform.lock.hcl tracks provider plugin versions and SHA-256 checksums rather than backing up previous state snapshots.',
      'Terraform does not generate any .tfplan.bak file when updating local state; it writes terraform.tfstate.backup instead.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'tf-p2-state-backends-drift', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'Which data source enables one root Terraform configuration to read root-level `output` values exported by a completely separate Terraform state file?',
    answer: 'terraform_remote_state',
    distractors: [
      'terraform_data',
      'local_file',
      'external_state_query',
    ],
    rationale: 'The built-in terraform_remote_state data source reads the root module output values from another backend state snapshot (though HashiCorp also notes that sharing values via HCP outputs or cloud parameter stores avoids broad state read permissions).',
    wrongReasons: [
      'terraform_data is a built-in managed resource for lifecycle replacement triggers rather than a data source reading another workspace state.',
      'local_file reads arbitrary files from the local filesystem rather than parsing remote backend state snapshots natively.',
      'No built-in Terraform data source named external_state_query exists in HCL for reading outputs from remote state files.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'tf-p2-state-backends-drift', difficulty: 'hard', cognitiveProcess: 'evaluate',
    prompt: 'Why does HashiCorp recommend limiting `terraform_remote_state` in favor of dedicated data sources or HCP Terraform workspace outputs when sharing values across teams?',
    answer: 'Reading remote state grants access to every attribute and secret in that state',
    distractors: [
      'Remote state data sources fail whenever outputs exceed 10 strings',
      'Using terraform_remote_state requires switching back to local backends',
      'Remote state data sources delete the producer workspace after reading',
    ],
    rationale: 'Because terraform_remote_state downloads the entire state JSON file, the consumer IAM role must hold read permission to the entire producer state—including plaintext database passwords and private keys.',
    wrongReasons: [
      'Terraform imposes no 10-string ceiling on outputs exposed via terraform_remote_state; the concern is overly broad secret exposure.',
      'terraform_remote_state works specifically with remote backends like S3, AzureRM, GCS, and HCP Terraform rather than forcing local backends.',
      'Because terraform_remote_state is strictly a read-only data source, it never modifies or deletes the upstream producer workspace state.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'tf-p2-state-backends-drift', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'Which CLI command displays the entire current state in human-readable HCL-like format without modifying any infrastructure or state?',
    answer: 'terraform show',
    distractors: [
      'terraform apply -refresh-only',
      'terraform state mv',
      'terraform init -migrate-state',
    ],
    rationale: 'Running terraform show with no arguments reads the active state file and renders all tracked resources, attributes, and outputs cleanly (or machine-readable JSON when combined with -json).',
    wrongReasons: [
      'Running apply with -refresh-only actively queries cloud APIs and updates state to match remote drift rather than simply displaying current state.',
      'The state mv subcommand mutates resource addresses inside state rather than printing the full human-readable state snapshot.',
      'Initializing with -migrate-state transfers state snapshots between configured storage backends rather than displaying current tracked resource attributes.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'tf-p2-state-backends-drift', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'When a Terraform configuration includes ONLY `data` sources and zero `resource` blocks, does `terraform apply` still write a state snapshot?',
    answer: 'Yes, state records queried data source attributes and root outputs',
    distractors: [
      'No, Terraform skips creating state whenever managed resources equal zero',
      'No, data sources write exclusively to .terraform.lock.hcl instead',
      'Yes, and Terraform converts every data source into a managed resource',
    ],
    rationale: 'Even without managed resources, Terraform records read data source values and root outputs inside state so terraform output and subsequent plans have a consistent baseline.',
    wrongReasons: [
      'Terraform still persists a valid state document containing root outputs and data source reads even when managed resource count is zero.',
      'The .terraform.lock.hcl file tracks pinned provider plugin versions and package hashes rather than runtime data source query results.',
      'Data sources remain strictly read-only in state (marked mode = "data") and are never promoted into managed resources.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'tf-p2-state-backends-drift', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'A top-level module invokes a child module that defines `output "db_endpoint" { ... }`, yet `terraform output` in the main directory displays nothing. Why is `db_endpoint` absent?',
    answer: 'State root outputs include only outputs explicitly declared in the root module',
    distractors: [
      'Child module outputs are deleted from state right after apply completes',
      'Terraform requires passing -recursive to terraform output for children',
      'Outputs from child modules appear strictly when using HCP Terraform Agent mode',
    ],
    rationale: 'Only output blocks defined directly in the root module are persisted as top-level state outputs visible to terraform output and terraform_remote_state; root HCL must explicitly re-export any child output.',
    wrongReasons: [
      'Child resource attributes remain tracked in state normally, yet child outputs are scoped internally for parent consumption unless re-exported.',
      'The terraform output CLI command has no -recursive flag to surface encapsulated child module outputs automatically.',
      'Root-versus-child output scoping is a core HCL language rule identical across local CLI, S3 backends, and HCP Terraform.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'tf-p2-state-backends-drift', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'Which state storage practice best prevents blast-radius accidents across unrelated business units (such as core networking versus stateless web microservices)?',
    answer: 'Decompose into smaller domain-aligned configurations with separate state files',
    distractors: [
      'Consolidate every cloud account into one giant 5,000-resource state file',
      'Disable state refreshing globally across all enterprise environments',
      'Store all environments together inside one local terraform.tfstate in Git',
    ],
    rationale: 'Splitting infrastructure into cohesive, smaller root modules with dedicated state files minimizes blast radius, speeds up plans, reduces state lock contention, and enables least-privilege IAM per component.',
    wrongReasons: [
      'Giant monolithic state files increase lock contention, slow down plans, widen IAM permissions, and amplify the blast radius of any misconfiguration.',
      'Disabling refreshes hides external drift rather than isolating blast radius or preventing concurrent lock contention across teams.',
      'Storing local state inside Git exposes plaintext secrets and lacks concurrency locking across engineering teams.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'tf-p2-state-backends-drift', difficulty: 'hard', cognitiveProcess: 'evaluate',
    prompt: 'During a `terraform plan`, what are the exact two phases Terraform executes before displaying proposed resource changes (assuming default flags)?',
    answer: 'Reads current state and refreshes live cloud attributes, then diffs against HCL',
    distractors: [
      'Writes desired HCL straight to state first, then queries cloud APIs',
      'Deletes drifted cloud resources first, then checks HCL syntax offline',
      'Locks Git branches first, then compiles new provider binaries from source',
    ],
    rationale: 'By default, terraform plan first refreshes an in-memory copy of state against real cloud APIs to detect external drift, then compares that refreshed reality against desired HCL to compute the execution diff.',
    wrongReasons: [
      'Planning never writes desired HCL prematurely into terraform.tfstate; state persists only after a confirmed terraform apply completes.',
      'Planning is strictly read-only and never deletes drifted infrastructure before presenting the plan to the operator.',
      'Terraform neither locks remote Git branches nor compiles Go provider plugins from source code during terraform plan.',
    ],
  },

  // ==================== DOMAIN 2: TOPIC 2.2 — Local vs Remote Backends & Partial Backend Configuration (15 items) ====================
  {
    unit: 2, topicId: '2.2', practiceId: 'tf-p2-state-backends-drift', difficulty: 'easy', cognitiveProcess: 'remember',
    prompt: 'If a Terraform configuration omits both `backend` and `cloud` settings inside `terraform {}`, where does Terraform store state by default?',
    answer: 'Local disk storage writing terraform.tfstate in the working directory',
    distractors: [
      'HCP Terraform free tier workspace provisioned on first terraform init',
      'Default AWS S3 bucket named terraform-default-state inside us-east-1',
      'In-memory RAM buffer discarded once terraform apply finishes running',
    ],
    rationale: 'When no explicit backend or cloud block is configured, Terraform defaults to the local backend, persisting state to terraform.tfstate on the local workstation disk.',
    wrongReasons: [
      'Connecting to HCP Terraform requires explicitly configuring a terraform { cloud {} } block and authenticating via terraform login or token.',
      'Terraform never provisions or selects an AWS S3 bucket automatically without an explicit backend "s3" configuration.',
      'State must persist across runs; discarding it in RAM would break resource tracking immediately after apply completes.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'tf-p2-state-backends-drift', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'An engineer attempts to write `bucket = var.state_bucket_name` inside a `terraform { backend "s3" { ... } }` block and receives an initialization error. Why does Terraform forbid variables in backend blocks?',
    answer: 'Backends initialize before Terraform evaluates input variables or locals',
    distractors: [
      'AWS S3 bucket names can contain strictly hardcoded numeric identifiers',
      'Input variables are supported exclusively inside HCP cloud {} blocks',
      'Variables work in backend blocks strictly after running terraform apply twice',
    ],
    rationale: 'Because Terraform initializes the backend first during terraform init—prior to loading variables, locals, or functions—backend blocks accept only static literals or partial -backend-config inputs.',
    wrongReasons: [
      'AWS S3 bucket names support standard lowercase DNS-safe strings; the restriction is Terraform initialization lifecycle order rather than S3 naming.',
      'Neither backend {} blocks nor cloud {} blocks accept HCL input variable interpolations (cloud {} supports TF_CLOUD_* environment variables instead).',
      'Running terraform apply later cannot bypass an initialization-phase static syntax restriction enforced strictly inside the backend block.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'tf-p2-state-backends-drift', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A team wants to share one `backend "s3" {}` block across `dev`, `stage`, and `prod` without hardcoding environment keys or bucket names in Git. Which initialization pattern solves this cleanly?',
    answer: 'Partial backend config passed via terraform init -backend-config=env.s3.tfbackend',
    distractors: [
      'Pass -var-file=env.s3.tfvars directly to terraform init',
      'Use local.backend_key interpolation inside backend "s3"',
      'Commit three separate terraform.tfstate files inside the Git repo',
    ],
    rationale: 'Partial backend configuration leaves varying or sensitive settings omitted in HCL and injects them during initialization using terraform init -backend-config=<file> or -backend-config="key=value".',
    wrongReasons: [
      'The terraform init command does not accept -var-file because input variables are not evaluated during backend initialization.',
      'Local values (local.*) are disallowed inside backend blocks just like input variables and function calls.',
      'Committing state files to Git exposes plaintext secrets and lacks remote concurrency locking across teams.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'tf-p2-state-backends-drift', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A project currently manages 35 AWS resources using local `terraform.tfstate`. After adding a `backend "s3"` block, which command copies the existing local state cleanly into the new S3 backend?',
    answer: 'terraform init -migrate-state',
    distractors: [
      'terraform init -reconfigure',
      'terraform state mv local s3',
      'terraform apply -refresh-only',
    ],
    rationale: 'Running terraform init -migrate-state detects the backend transition and prompts to copy existing local state seamlessly into the newly configured S3 bucket.',
    wrongReasons: [
      'Using -reconfigure intentionally ignores any previous backend state and starts fresh against the new backend without migrating existing resources.',
      'The state mv command renames resource addresses within one active state rather than migrating state storage between backend types.',
      'Running apply -refresh-only syncs cloud drift against the active backend and cannot migrate state across backends.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'tf-p2-state-backends-drift', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'An engineer edits `backend "s3"` to point to a brand-new empty S3 key for a separate account and wants Terraform to discard the old local backend cache WITHOUT copying prior state. Which flag achieves this?',
    answer: 'terraform init -reconfigure',
    distractors: [
      'terraform init -migrate-state',
      'terraform init -upgrade',
      'terraform force-unlock -reconfigure',
    ],
    rationale: 'terraform init -reconfigure instructs Terraform to ignore the previously cached backend configuration and initialize against the new backend cleanly without attempting to migrate prior state.',
    wrongReasons: [
      'Using -migrate-state attempts to copy the old state file into the new account S3 key, which would mix unrelated environments.',
      'The -upgrade flag updates pinned provider versions in .terraform.lock.hcl rather than reconfiguring backend state links.',
      'force-unlock clears a stale state lock ID and does not switch or reconfigure backend storage settings.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'tf-p2-state-backends-drift', difficulty: 'easy', cognitiveProcess: 'remember',
    prompt: 'Which AWS backend capability provides state locking for the Terraform S3 backend?',
    answer: 'Native S3 lockfile (use_lockfile = true) or DynamoDB',
    distractors: [
      'AWS CloudTrail event history log stream auditing',
      'Amazon SQS standard message queue polling worker',
      'AWS Route 53 TXT record lease validation entries',
    ],
    rationale: 'The Terraform S3 backend supports automatic state locking either via native S3 conditional lockfiles (use_lockfile = true in modern Terraform 1.10+) or a DynamoDB table with a LockID primary key (dynamodb_table).',
    wrongReasons: [
      'CloudTrail records asynchronous API audit logs and provides no atomic conditional write primitive for state locking.',
      'SQS queues deliver asynchronous messages rather than offering atomic lock acquisition and release for Terraform state.',
      'Amazon Route 53 DNS records propagate with eventual consistency and are completely unsuitable for atomic backend state locking.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'tf-p2-state-backends-drift', difficulty: 'easy', cognitiveProcess: 'remember',
    prompt: 'Which two native object-store backends provide built-in state concurrency protection out of the box without requiring a separate external database table?',
    answer: 'AzureRM (Blob Storage leases) and GCS (Cloud Storage locks)',
    distractors: [
      'Local disk files and public HTTP static endpoints',
      'AWS CloudWatch Logs and Azure Event Hubs streams',
      'GitHub raw URLs and Amazon Glacier Deep Archive',
    ],
    rationale: 'Both the azurerm backend (via Azure Blob Storage native lease APIs) and the gcs backend (via Google Cloud Storage native object preconditions) support automatic state locking natively.',
    wrongReasons: [
      'Local disk files and standard HTTP endpoints are not cloud object-storage backends supporting native blob lease locking.',
      'AWS CloudWatch Logs and Azure Event Hubs are observability telemetry ingestion services rather than Terraform state backends.',
      'GitHub raw URLs and Amazon Glacier Deep Archive are not supported Terraform remote state storage backends.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'tf-p2-state-backends-drift', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'How do **enhanced backends** (such as workstation disk and HCP Terraform `cloud {}`) differ from **standard backends** (such as `s3`, `azurerm`, and `gcs`)?',
    answer: 'Enhanced backends handle both state storage and remote or local operations',
    distractors: [
      'Standard backends execute terraform apply inside S3 or GCS buckets directly',
      'Enhanced backends forbid state locking and omit encryption in transit',
      'Standard backends support variable interpolation inside backend blocks',
    ],
    rationale: 'Standard backends store and lock state while Terraform executes operations locally; enhanced backends (local and HCP Terraform) manage both state persistence and operation execution (plan/apply).',
    wrongReasons: [
      'Object stores like S3 and GCS only persist and lock state files while the local CLI or CI runner executes provider API calls.',
      'HCP Terraform is an enhanced backend that provides automatic state locking and TLS/at-rest encryption by default.',
      'No Terraform backend type—whether standard or enhanced—allows HCL variable interpolation inside its static backend configuration block.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'tf-p2-state-backends-drift', difficulty: 'medium', cognitiveProcess: 'remember',
    prompt: 'What happens if a Terraform configuration declares BOTH a `terraform { cloud { ... } }` block AND a `terraform { backend "s3" { ... } }` block at the same time?',
    answer: 'Terraform fails validation because cloud and backend blocks cannot coexist',
    distractors: [
      'Terraform mirrors state simultaneously to both HCP cloud and S3 buckets',
      'Terraform uses S3 for plans and HCP Terraform strictly for applies',
      'Terraform ignores the S3 backend block silently without any warning',
    ],
    rationale: 'A configuration may specify at most one state storage integration: either a cloud {} block for HCP Terraform or a single backend "<type>" {} block, never both concurrently.',
    wrongReasons: [
      'Terraform Core does not dual-write state snapshots simultaneously to two active storage backends within one single configuration.',
      'Splitting plan storage and apply storage across two backends would break serial and lineage integrity immediately.',
      'Terraform emits an explicit initialization configuration error rather than silently ignoring conflicting cloud and backend block declarations.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'tf-p2-state-backends-drift', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'An engineer wants to configure an AWS S3 backend with server-side encryption enabled on the state object. Which boolean argument inside `backend "s3"` enforces SSE encryption on upload?',
    answer: 'encrypt = true',
    distractors: [
      'sensitive = true',
      'tls_only = true',
      'kms_auto_lock = true',
    ],
    rationale: 'Setting encrypt = true inside backend "s3" instructs Terraform to pass server-side encryption headers (SSE-S3 or SSE-KMS when kms_key_id is also specified) when writing state to S3.',
    wrongReasons: [
      'The sensitive attribute belongs on input variable and output blocks to mask CLI display rather than configuring S3 backend encryption.',
      'The S3 backend block has no tls_only argument; HTTPS transport is used by default for AWS S3 API endpoints.',
      'No kms_auto_lock parameter exists in backend "s3"; locking uses use_lockfile = true or dynamodb_table while KMS uses kms_key_id.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'tf-p2-state-backends-drift', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'When configuring an AWS DynamoDB table for classic S3 backend state locking, what exact partition key name and data type must the DynamoDB table define?',
    answer: 'Partition key named LockID of type String (S)',
    distractors: [
      'Partition key named StateSerial of type Number (N)',
      'Composite key named WorkspaceUUID and Timestamp of type Binary (B)',
      'Partition key named TerraformLock of type Boolean (BOOL)',
    ],
    rationale: 'Classic Terraform S3 + DynamoDB state locking requires a DynamoDB table with a primary partition key named exactly LockID (case-sensitive) of type String (S).',
    wrongReasons: [
      'StateSerial of type Number does not match the LockID String key schema expected by the S3 backend plugin.',
      'The S3 backend requires a single String partition key named LockID rather than a composite Binary key.',
      'DynamoDB primary partition keys cannot use the Boolean data type and must match the exact case-sensitive name LockID.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'tf-p2-state-backends-drift', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'Why is enabling S3 bucket versioning (or GCS object versioning) strongly recommended on remote Terraform state buckets?',
    answer: 'Allows recovering prior state snapshots if a state file is corrupted or overwritten',
    distractors: [
      'Enables HCL variable interpolation inside the backend "s3" block',
      'Automatically executes sentinel policies before every CLI terraform apply',
      'Prevents sensitive database passwords from appearing in state JSON',
    ],
    rationale: 'Object versioning retains historical state revisions so operators can inspect diffs or restore a known-good prior state snapshot if an errant state operation or crash corrupts the latest version.',
    wrongReasons: [
      'Cloud storage bucket features have no effect on Terraform static HCL initialization rules inside backend blocks.',
      'Sentinel Policy-as-Code runs inside HCP Terraform Remote or Agent execution modes rather than inside an S3 bucket.',
      'Bucket versioning preserves historical copies of state JSON (requiring encryption and strict IAM) rather than scrubbing plaintext attributes.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'tf-p2-state-backends-drift', difficulty: 'hard', cognitiveProcess: 'apply',
    prompt: 'A CI runner executes `terraform init -backend-config=common.s3.tfbackend -backend-config="key=payments/prod.tfstate"`. How does Terraform resolve settings when multiple `-backend-config` entries are supplied?',
    answer: 'Merges all entries in order with later -backend-config options overriding earlier ones',
    distractors: [
      'Rejects the command because a single -backend-config option is the hard limit',
      'Uses the first file alone and silently drops inline key=value overrides',
      'Concatenates both entries into a list inside terraform.tfstate on disk',
    ],
    rationale: 'terraform init accepts multiple -backend-config options (files and inline key=value pairs), merging them sequentially so later flags override earlier conflicting keys cleanly.',
    wrongReasons: [
      'Terraform explicitly supports stacking multiple -backend-config arguments so shared bucket settings can be combined with per-service keys.',
      'Inline key=value overrides are applied rather than dropped, making them ideal for CI pipelines injecting dynamic state keys.',
      'Backend configuration merges scalar attributes into the backend settings rather than concatenating them into a list inside state.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'tf-p2-state-backends-drift', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'Which backend capability makes HCP Terraform `cloud {}` especially advantageous over a plain S3 backend for multi-team enterprise deployments?',
    answer: 'Built-in remote run execution, versioned state history, RBAC, and policy gates',
    distractors: [
      'Eliminating the need for provider plugins during plan and apply',
      'Storing state as unencrypted plaintext files inside public GitHub repos',
      'Allowing simultaneous unlocked writes from multiple engineers at once',
    ],
    rationale: 'HCP Terraform combines encrypted, versioned, locked remote state with managed remote workers, team-level RBAC, speculative PR plans, Cost Estimation, and Sentinel/OPA policy checks.',
    wrongReasons: [
      'Remote workers inside HCP Terraform still download and execute required provider plugins to communicate with cloud APIs.',
      'HCP Terraform stores state encrypted at rest and in transit inside isolated workspaces rather than pushing state into GitHub.',
      'HCP Terraform serializes runs via automatic workspace queuing and locking to prevent concurrent state corruption.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'tf-p2-state-backends-drift', difficulty: 'hard', cognitiveProcess: 'evaluate',
    prompt: 'Where should a `backend` block be declared inside a multi-module repository containing a top-level entry configuration and 8 nested child components?',
    answer: 'Strictly inside the root module, never inside reusable child modules',
    distractors: [
      'Inside every child module so each child writes its own separate state',
      'Inside .terraform.lock.hcl alongside provider package checksum hashes',
      'Inside terraform.tfvars so backends switch per environment on init',
    ],
    rationale: 'Terraform evaluates backend settings exclusively in the root module; child modules inherit the root state and never declare their own backend blocks.',
    wrongReasons: [
      'Backend blocks placed inside child modules are ignored by Terraform because state belongs to the root configuration as a whole.',
      '.terraform.lock.hcl is auto-managed by Terraform for provider versions and checksums and cannot contain backend declarations.',
      'Variable definition files (.tfvars) assign input variable values only and cannot declare terraform {} or backend {} blocks.',
    ],
  },

  // ==================== DOMAIN 2: TOPIC 2.3 — State Locking, force-unlock, Encryption at Rest/Transit & Sensitive Data Hygiene (15 items) ====================
  {
    unit: 2, topicId: '2.3', practiceId: 'tf-p2-state-backends-drift', difficulty: 'easy', cognitiveProcess: 'understand',
    prompt: 'What primary failure scenario does automatic remote locking prevent when a five-engineer team shares a single cloud backend?',
    answer: 'Concurrent state writes corrupting terraform.tfstate or creating duplicates',
    distractors: [
      'Engineers pushing unformatted HCL code into main Git repository branches',
      'Cloud providers upgrading VM instance types without user notification',
      'Expired TLS certificates failing on public application load balancers',
    ],
    rationale: 'State locking acquires an exclusive lock before state-mutating operations begin so two simultaneous applies cannot read stale serials, race on cloud APIs, and corrupt shared state.',
    wrongReasons: [
      'Code formatting enforcement in Git relies on terraform fmt -check CI hooks rather than remote backend state locks.',
      'Backend state locks guard Terraform CLI/HCP operations and do not freeze cloud vendor maintenance windows.',
      'Public TLS certificate renewals are automated by AWS ACM or cert-manager rather than managed through Terraform state locks.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'tf-p2-state-backends-drift', difficulty: 'easy', cognitiveProcess: 'remember',
    prompt: 'A developer marks `variable "rds_master_password"` and `output "rds_password"` with `sensitive = true`. How does that password appear inside `terraform.tfstate` after `terraform apply`?',
    answer: 'Written in plaintext JSON inside the state file attributes',
    distractors: [
      'Encrypted with AES-256 using a unique per-variable random salt',
      'Replaced with the literal string "(sensitive value)" inside state',
      'Omitted from state JSON so Terraform forgets the password field',
    ],
    rationale: 'Marking variables or outputs sensitive = true suppresses terminal display only; terraform.tfstate still records full resource attributes in plaintext JSON, making encrypted remote backends and strict IAM mandatory.',
    wrongReasons: [
      'The sensitive = true flag performs no per-variable AES encryption inside JSON state; encryption at rest comes from backend KMS/SSE or Terraform state encryption configuration.',
      'The "(sensitive value)" placeholder appears solely in CLI console output, whereas state preserves actual attribute values so future plans can detect drift.',
      'Classic managed resource attributes remain persisted in state unless newer write-only attributes and ephemeral resources are explicitly used.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'tf-p2-state-backends-drift', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A GitHub Actions runner crashes abruptly due to an OOM kill midway through `terraform apply`, leaving an active lock in the S3/DynamoDB backend. What critical check MUST precede running `terraform force-unlock <LOCK_ID>`?',
    answer: 'Confirm no other CI job or teammate is actively applying against that workspace',
    distractors: [
      'Delete terraform.tfstate from S3 so Terraform regenerates it cleanly',
      'Run terraform destroy -auto-approve to clear partial resources first',
      'Add -lock=false permanently to all future CI workflow scripts',
    ],
    rationale: 'Forcing a lock open while another process is genuinely running causes concurrent writes and state corruption; always confirm the previous runner is completely dead before executing terraform force-unlock <LOCK_ID>.',
    wrongReasons: [
      'Deleting remote state from S3 orphans every tracked production resource and causes catastrophic duplication on the next plan.',
      'Destroying production infrastructure is unnecessary and destructive; unlocking cleanly lets you run a safe follow-up plan to reconcile partial changes.',
      'Permanently disabling locks with -lock=false in CI invites race conditions on every future concurrent deployment.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'tf-p2-state-backends-drift', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'Which flag instructs Terraform to wait up to 5 minutes retrying lock acquisition if another CI pipeline is finishing a brief apply?',
    answer: '-lock-timeout=5m',
    distractors: [
      '-lock=false',
      '-parallelism=5',
      '-refresh=false',
    ],
    rationale: 'Passing -lock-timeout=5m (default 0s) tells Terraform to poll and wait up to 5 minutes for an existing lock to clear before failing, smoothing out short CI overlaps safely without disabling locking.',
    wrongReasons: [
      'Passing -lock=false dangerously disables state locking altogether rather than waiting patiently for the active lock to finish.',
      'The -parallelism flag limits concurrent graph operations within a run rather than controlling backend lock wait duration.',
      'Passing -refresh=false skips remote attribute polling and still fails immediately at 0s if another process holds the state lock.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'tf-p2-state-backends-drift', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'An engineer needs to run a read-only `terraform plan` against a locked workspace solely to inspect an unrelated diff and passes `-lock=false`. Why must `-lock=false` NEVER be used on `terraform apply`?',
    answer: 'Applying without a lock allows simultaneous writers to corrupt remote state',
    distractors: [
      'Applying with -lock=false deletes .terraform.lock.hcl from the repo',
      'Applying with -lock=false disables TLS encryption to cloud APIs',
      'Applying with -lock=false forces destruction of all stateful databases',
    ],
    rationale: 'Running terraform apply with -lock=false removes concurrency protection, letting two overlapping applies overwrite each other’s state serials and leave cloud resources orphaned or half-configured.',
    wrongReasons: [
      'The -lock CLI flag governs remote backend state locking rather than touching the provider dependency file .terraform.lock.hcl.',
      'Disabling state locking on a run does not downgrade HTTPS/TLS transport encryption between provider plugins and cloud endpoints.',
      'Skipping the state lock does not rewrite your execution plan into a destroy plan; the hazard is concurrent state corruption.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'tf-p2-state-backends-drift', difficulty: 'easy', cognitiveProcess: 'remember',
    prompt: 'Which set of files must ALWAYS appear in a Terraform repository `.gitignore` to protect sensitive data and avoid platform binary bloat?',
    answer: '.terraform/, *.tfstate, *.tfstate.backup, and *.tfplan',
    distractors: [
      '.terraform.lock.hcl, main.tf, variables.tf, and outputs.tf',
      'modules/, versions.tf, .terraform.lock.hcl, and README.md',
      '*.tf, *.tf.json, *.auto.tfvars, and .terraform.lock.hcl',
    ],
    rationale: 'Exclude .terraform/ binaries, *.tfstate and *.tfstate.backup (plaintext secrets), and binary *.tfplan files in .gitignore, while committing *.tf source files and .terraform.lock.hcl.',
    wrongReasons: [
      'Excluding .terraform.lock.hcl and core .tf source files would prevent teammates and CI from building or reproducing the infrastructure.',
      'Child modules, version constraints, and the dependency lockfile belong in Git so the repository stays self-contained and deterministic.',
      'Ignoring .tf source files and .terraform.lock.hcl leaves the repository empty of infrastructure definitions and provider pins.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'tf-p2-state-backends-drift', difficulty: 'hard', cognitiveProcess: 'evaluate',
    prompt: 'A security audit flags that plaintext RDS passwords appear in an S3 state bucket. Which layered defense-in-depth architecture best protects Terraform state end to end?',
    answer: 'TLS in transit, SSE-KMS at rest, versioning, strict IAM, and Vault secrets',
    distractors: [
      'Marking all variables sensitive = true while storing local state inside Git',
      'Base64-encoding variable defaults inside terraform.tfvars in a public repo',
      'Running terraform apply -lock=false with public-read S3 bucket ACL policies',
    ],
    rationale: 'Protecting state requires defense in depth: HTTPS/TLS in transit, KMS encryption at rest, strict least-privilege IAM/bucket policies blocking public access, versioning, and avoiding static secrets via Vault or ephemeral/write-only attributes.',
    wrongReasons: [
      'Local state in Git exposes plaintext secrets to anyone with repo clone access because sensitive = true masks terminal output only.',
      'Base64 is trivial reversible encoding rather than cryptographic encryption, and public repositories expose embedded secrets to everyone.',
      'Disabling state locks and enabling public-read S3 bucket ACLs worsen both state integrity and credential confidentiality severely.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'tf-p2-state-backends-drift', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'Where does Terraform display the exact `LOCK_ID` string needed when an operator must execute `terraform force-unlock <LOCK_ID>`?',
    answer: 'Printed directly inside the lock-acquisition error message output',
    distractors: [
      'Stored inside .terraform.lock.hcl next to provider checksums',
      'Embedded inside the resource tags of the first EC2 instance',
      'Emailed exclusively to the HashiCorp Support billing contact',
    ],
    rationale: 'When a command fails to acquire a backend lock, Terraform prints detailed Lock Info—including ID, Path, Operation, Who, Version, and Created timestamp—directly in the error output.',
    wrongReasons: [
      '.terraform.lock.hcl tracks provider plugin pins and cryptographic hashes rather than active runtime backend lock IDs.',
      'Backend state locks live in the state backend (such as S3/DynamoDB or HCP Terraform) rather than inside EC2 resource tags.',
      'Lock metadata is surfaced locally in the CLI error output and backend lock record rather than sent to HashiCorp billing contacts.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'tf-p2-state-backends-drift', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'When does Terraform acquire a concurrency lock against a lock-capable remote backend?',
    answer: 'Automatically on every operation that can write or mutate state',
    distractors: [
      'Strictly when the user passes an explicit -enable-lock CLI flag',
      'Strictly during terraform destroy while skipping plan and apply',
      'Strictly when running terraform fmt and terraform validate',
    ],
    rationale: 'Lock-capable backends lock automatically without extra flags during operations that may write state (such as plan, apply, destroy, import, and state mv/rm) and release the lock upon completion.',
    wrongReasons: [
      'State locking is enabled automatically by default (-lock=true) on supported remote backends without needing any -enable-lock flag.',
      'Plan, apply, import, and state refactoring commands all acquire locks automatically to prevent concurrent state conflicts.',
      'Static local commands like fmt and validate never touch remote state and therefore do not acquire backend locks.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'tf-p2-state-backends-drift', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'An engineer outputs a database connection string derived from `var.db_password` (marked secret), but forgets to mark the `output` block secret too. What happens during `terraform plan`?',
    answer: 'Terraform fails with an error requiring sensitive = true on the output',
    distractors: [
      'Terraform prints the plaintext database password to the terminal screen',
      'Terraform silently strips the password substring from the output value',
      'Terraform encrypts the output inside terraform.tfstate using local keys',
    ],
    rationale: 'Sensitivity propagates through HCL expressions: Terraform refuses to expose a sensitive-derived value in a root output unless the output explicitly declares sensitive = true (or the author explicitly unwraps it via nonsensitive()).',
    wrongReasons: [
      'Terraform enforces sensitivity propagation specifically to prevent accidental plaintext printing of sensitive-derived values on screen.',
      'Terraform does not silently redact substrings from output values; it halts with a clear configuration error instead.',
      'Sensitivity tracking controls CLI output redaction and validation rather than adding automatic encryption inside state JSON.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'tf-p2-state-backends-drift', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'Which AWS S3 bucket policy guardrail enforces encryption in transit so no misconfigured Terraform client can ever fetch or upload state over plaintext HTTP?',
    answer: 'Deny all S3 actions whenever aws:SecureTransport is false',
    distractors: [
      'Grant s3:GetObject publicly to Principal "*" for fast CI reads',
      'Disable S3 bucket versioning to reduce historical state exposure',
      'Enable static website hosting on the Terraform state S3 bucket',
    ],
    rationale: 'Attaching a bucket policy explicitly denying s3:* when condition Bool aws:SecureTransport is false guarantees that every Terraform state read and write occurs strictly over HTTPS/TLS.',
    wrongReasons: [
      'Granting public s3:GetObject access exposes plaintext Terraform state attributes and embedded cloud credentials to the entire internet.',
      'Disabling bucket versioning removes critical state rollback safety without enforcing HTTPS or TLS encryption in transit.',
      'Static website hosting exposes objects over unencrypted public HTTP endpoints and must never be enabled on a state bucket.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'tf-p2-state-backends-drift', difficulty: 'hard', cognitiveProcess: 'understand',
    prompt: 'Why should an organization avoid running `terraform state pull > state.json` on shared developer laptops as a routine debugging habit?',
    answer: 'Pulling state writes unencrypted plaintext secrets to local disks outside IAM',
    distractors: [
      'Pulling state deletes the remote state file from S3 or HCP Terraform buckets',
      'Pulling state increments the remote serial counter and breaks active locks',
      'Pulling state disables KMS encryption on the remote S3 state bucket policy',
    ],
    rationale: 'terraform state pull downloads the full raw JSON state—including every plaintext credential and private key—onto local storage where it escapes remote KMS encryption, audit logs, and IAM boundaries.',
    wrongReasons: [
      'state pull is a read-only download operation and leaves the remote state object untouched in the backend.',
      'Reading state with state pull does not mutate remote state or increment the serial counter.',
      'Downloading a local copy of remote state via state pull never modifies server-side S3 bucket KMS encryption settings.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'tf-p2-state-backends-drift', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'A team runs `terraform output -json` in a CI script on a workspace containing a redacted `sensitive` output `api_key`. What does `terraform output -json` print for `api_key`?',
    answer: 'Prints the actual plaintext value alongside "sensitive": true metadata',
    distractors: [
      'Replaces the JSON value with "(sensitive value)" to block CI usage',
      'Omits the api_key field from the JSON output payload during export',
      'Throws an exit code 1 error whenever any sensitive output exists',
    ],
    rationale: 'While default human-readable terraform output redacts sensitive values as <sensitive>, explicit machine-readable queries (terraform output -json or terraform output -raw <name>) emit the actual value so automation must handle stdout carefully.',
    wrongReasons: [
      'Machine-readable output modes expose the real value so scripts can consume credentials when needed, making CI log masking critical.',
      'The JSON payload includes sensitive outputs along with a boolean sensitive flag rather than omitting them.',
      'Querying sensitive outputs via -json or -raw succeeds with exit code 0 rather than failing.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'tf-p2-state-backends-drift', difficulty: 'hard', cognitiveProcess: 'evaluate',
    prompt: 'In modern Terraform (1.10+), how do **ephemeral resources** (`ephemeral "..."`) and **write-only arguments** address the classic plaintext secret problem in `terraform.tfstate`?',
    answer: 'Allow short-lived secrets to be fetched and passed without persisting them to state or plans',
    distractors: [
      'Replace remote backends completely by storing state inside browser cookies',
      'Encrypt the entire HCL repository so Git commits become unreadable',
      'Disable state locking whenever a secret variable is referenced',
    ],
    rationale: 'Ephemeral resources exist strictly for the duration of a single Terraform phase and, paired with provider write-only arguments, allow passing database passwords or tokens without ever writing them into terraform.tfstate or plan files.',
    wrongReasons: [
      'Ephemeral resources operate within standard local or remote backends rather than storing state inside browser cookies.',
      'HCL source code remains readable in Git while ephemeral runtime secret values stay out of state and saved plans.',
      'Remote backend state locking remains fully active during plan and apply operations that consume short-lived ephemeral resources.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'tf-p2-state-backends-drift', difficulty: 'easy', cognitiveProcess: 'remember',
    prompt: 'Which HCP Terraform state security feature protects workspace state files automatically without extra customer KMS scripting?',
    answer: 'Automatic TLS encryption in transit and AES-256 encryption at rest',
    distractors: [
      'Public unauthenticated read links for fast cross-team sharing',
      'Plaintext Git synchronization back to the connected VCS repository',
      'Manual operator encryption using local GPG shell scripts before push',
    ],
    rationale: 'HCP Terraform encrypts all state snapshots automatically in transit over TLS and at rest (AES-256, with Customer Managed Keys available on Enterprise tiers) while enforcing workspace RBAC.',
    wrongReasons: [
      'HCP Terraform strictly enforces authenticated RBAC access and never exposes workspace state via unauthenticated public URLs.',
      'HCP Terraform isolates state securely inside its backend service and never pushes state JSON back into Git repositories.',
      'Operators never run manual local GPG encryption scripts because HCP Terraform handles state encryption transparently at rest and transit.',
    ],
  },

  // ==================== DOMAIN 2: TOPIC 2.4 — State Operations: state list/show/mv/rm, moved, removed & import Blocks vs terraform import (15 items) ====================
  {
    unit: 2, topicId: '2.4', practiceId: 'tf-p2-state-backends-drift', difficulty: 'easy', cognitiveProcess: 'remember',
    prompt: 'Which CLI command lists every tracked resource address currently managed inside the active workspace?',
    answer: 'terraform state list',
    distractors: [
      'terraform providers',
      'terraform validate',
      'terraform workspace list',
    ],
    rationale: 'terraform state list prints all managed resource and data source addresses stored in state (and supports optional address prefix filters like module.network).',
    wrongReasons: [
      'The providers command prints provider plugin requirements across modules rather than enumerating tracked state resource addresses.',
      'The validate command checks HCL syntax offline and does not inspect or list tracked resources in state.',
      'Listing workspaces displays workspace names (such as default and staging) rather than the resources inside a workspace.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'tf-p2-state-backends-drift', difficulty: 'easy', cognitiveProcess: 'remember',
    prompt: 'An engineer wants to inspect every cached attribute of a single tracked EC2 instance (`aws_instance.api`) directly from state. Which command displays that resource?',
    answer: 'terraform state show aws_instance.api',
    distractors: [
      'terraform output aws_instance.api',
      'terraform state list aws_instance.api --full',
      'terraform graph aws_instance.api',
    ],
    rationale: 'terraform state show <ADDRESS> prints all stored attributes—such as instance ID, ARN, private IP, and tags—for one specific resource address in state.',
    wrongReasons: [
      'The output command prints declared root module output values rather than inspecting arbitrary resource addresses from state.',
      'state list prints address names only and has no --full flag to dump resource attribute maps.',
      'terraform graph outputs the Graphviz DOT dependency diagram rather than a resource’s cached state attributes.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'tf-p2-state-backends-drift', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'A team needs to remove an `aws_route53_record.legacy` resource from Terraform management so another platform team can manage it, WITHOUT deleting the live DNS record in AWS. Which CLI command accomplishes this safely?',
    answer: 'terraform state rm aws_route53_record.legacy',
    distractors: [
      'terraform destroy -target=aws_route53_record.legacy',
      'terraform apply -replace=aws_route53_record.legacy',
      'terraform state mv aws_route53_record.legacy null',
    ],
    rationale: 'terraform state rm detaches the specified address from terraform.tfstate while leaving the real cloud object completely intact (and you should remove its HCL block as well).',
    wrongReasons: [
      'Running destroy with -target permanently deletes the live Route 53 DNS record in AWS, causing a production DNS outage.',
      'Using -replace destroys and recreates the live DNS record rather than untracking it from state.',
      'state mv requires a valid destination HCL resource address rather than the literal word null.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'tf-p2-state-backends-drift', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'Which declarative HCL block (introduced in Terraform 1.7) stops managing a resource in state during a normal `plan`/`apply` cycle while keeping the real cloud object intact?',
    answer: 'removed { from = ... lifecycle { destroy = false } }',
    distractors: [
      'moved { from = ... to = null # stops tracking }',
      'import { to = ... id = "" # detaches object }',
      'lifecycle { prevent_destroy = false # untrack }',
    ],
    rationale: 'A declarative removed block with lifecycle { destroy = false } lets teams review and apply state untracking cleanly inside GitOps and HCP Terraform pipelines without running imperative terraform state rm commands.',
    wrongReasons: [
      'A moved block renames or relocates a resource to another valid HCL address rather than accepting null to untrack it.',
      'An import block brings existing external objects under Terraform management rather than releasing tracked objects.',
      'Setting prevent_destroy = false allows normal deletion of real cloud objects rather than forgetting them from state.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'tf-p2-state-backends-drift', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'An engineer refactors a root S3 bucket into a child compliance component (`aws_s3_bucket.audit` -> `module.compliance.aws_s3_bucket.audit`) and wants zero downtime across dev, stage, and prod pipelines via Git PRs. What is the best practice?',
    answer: 'Add a declarative moved block mapping old and new addresses in Git',
    distractors: [
      'Delete the old bucket block and let Terraform destroy and recreate it',
      'Hand-edit every environment terraform.tfstate JSON file in a text editor',
      'Run terraform import on every environment after deleting prior state',
    ],
    rationale: 'Declarative moved blocks live in version-controlled HCL so every environment (dev, stage, prod) and CI pipeline automatically updates resource state addresses during normal plan/apply with zero recreation.',
    wrongReasons: [
      'Destroying and recreating a production S3 bucket causes data loss or fails when the bucket is non-empty.',
      'Manually editing state JSON files across multiple environments is error-prone and violates Terraform state integrity rules.',
      'Deleting state and re-importing every resource manually adds unnecessary downtime risk compared with a two-line moved block.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'tf-p2-state-backends-drift', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'What happens if an engineer runs the legacy CLI command `terraform import aws_vpc.corp vpc-0a1b2c3d` BEFORE writing a matching HCL VPC block?',
    answer: 'Fails with an error because CLI import requires an existing resource block',
    distractors: [
      'Generates a complete vpc.tf configuration file in the root directory',
      'Creates a brand-new duplicate VPC in AWS using the same CIDR block',
      'Writes an import {} block into main.tf prior to importing the VPC',
    ],
    rationale: 'Legacy CLI terraform import updates state ONLY and does not generate HCL; it requires the target resource block to already exist in configuration (whereas modern declarative import {} blocks support -generate-config-out).',
    wrongReasons: [
      'Automatic HCL generation requires the declarative import {} block combined with terraform plan -generate-config-out=<file>, not legacy CLI terraform import.',
      'Importing adopts an existing cloud resource into state rather than creating a duplicate VPC in AWS.',
      'Legacy CLI terraform import updates state only and never edits .tf source files or inserts declarative import blocks.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'tf-p2-state-backends-drift', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A team writes 12 declarative `import { to = ... id = ... }` blocks to adopt manually created AWS IAM roles and wants Terraform to scaffold starter HCL automatically during planning. Which command performs this?',
    answer: 'terraform plan -generate-config-out=generated_iam.tf',
    distractors: [
      'terraform import -generate-config-out=generated_iam.tf',
      'terraform fmt -generate=generated_iam.tf',
      'terraform state pull > generated_iam.tf',
    ],
    rationale: 'Running terraform plan -generate-config-out=<filename.tf> evaluates declarative import {} blocks, previews the import plan, and writes starter resource HCL into the specified new file for review.',
    wrongReasons: [
      'The legacy terraform import subcommand does not support -generate-config-out or read declarative import {} blocks.',
      'Code formatting via terraform fmt rewrites existing .tf whitespace and cannot generate HCL from cloud APIs.',
      'Running state pull dumps raw terraform.tfstate JSON snapshots rather than generating clean HCL resource configuration blocks.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'tf-p2-state-backends-drift', difficulty: 'hard', cognitiveProcess: 'evaluate',
    prompt: 'Why are declarative `import {}` blocks strongly preferred over legacy CLI `terraform import` in enterprise GitOps and HCP Terraform workflows?',
    answer: 'Imports are previewed during plan, version-controlled, and run remotely',
    distractors: [
      'Declarative import blocks skip provider authentication and IAM checks',
      'Declarative import blocks encrypt all imported attributes inside state',
      'Declarative import blocks permanently lock resources against updates',
    ],
    rationale: 'Unlike CLI terraform import (which mutates state immediately one resource at a time with no plan preview), import {} blocks are code-reviewed in Git, batch-previewed during plan, and execute seamlessly on HCP Terraform.',
    wrongReasons: [
      'Provider authentication and read IAM permissions are still required to fetch the live cloud object attributes during import.',
      'Imported resource attributes are persisted in standard state JSON just like any other resource rather than receiving per-block encryption.',
      'Once imported and applied, resources behave identically to normal Terraform-managed objects and can be updated cleanly.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'tf-p2-state-backends-drift', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'An engineer renames `aws_security_group.web` to `aws_security_group.edge` in HCL and updates state imperatively from the CLI so Terraform does not destroy and recreate the security group. Which command updates state in place?',
    answer: 'terraform state mv aws_security_group.web aws_security_group.edge',
    distractors: [
      'terraform state rm aws_security_group.web aws_security_group.edge',
      'terraform apply -replace=aws_security_group.edge',
      'terraform state push aws_security_group.edge',
    ],
    rationale: 'terraform state mv <source> <destination> renames a resource address inside state without destroying or recreating the real security group (and can be replaced by a declarative moved {} block in GitOps).',
    wrongReasons: [
      'state rm removes addresses from state without transferring the real security group ID to the new aws_security_group.edge address.',
      'Using -replace forces destruction and recreation of the live security group rather than preserving it in place.',
      'state push uploads a full raw state file JSON snapshot rather than renaming one resource address.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'tf-p2-state-backends-drift', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'After a team applies a `moved { from = aws_instance.a to = aws_instance.b }` block across all environments, what happens if they leave the `moved` block in HCL for future runs?',
    answer: 'Terraform treats it as a harmless no-op once aws_instance.a no longer exists in state',
    distractors: [
      'Terraform fails every subsequent plan until the moved block is deleted',
      'Terraform renames aws_instance.b back to aws_instance.a on the next run',
      'Terraform destroys aws_instance.b whenever a stale moved block remains',
    ],
    rationale: 'Once state has already been migrated, Terraform safely ignores historical moved blocks whose source address is absent from state—enabling published modules to maintain backward compatibility across upgrades.',
    wrongReasons: [
      'Keeping moved blocks in shared modules intentionally supports consumers upgrading from older module versions without breaking plans.',
      'A moved block executes strictly in the from -> to direction and never reverses an already completed rename.',
      'Historical moved blocks whose source address no longer exists never trigger destruction; Terraform evaluates them cleanly as no-ops.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'tf-p2-state-backends-drift', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'What occurs after you run `terraform state rm aws_s3_bucket.scratch` if you forget to ALSO delete the corresponding `aws_s3_bucket` block from `main.tf`?',
    answer: 'The next terraform plan proposes creating a brand-new bucket instance',
    distractors: [
      'Terraform re-imports the existing bucket cleanly on the next apply',
      'Terraform deletes the resource block from main.tf on the next plan',
      'Terraform ignores main.tf permanently for any previously removed address',
    ],
    rationale: 'Because state rm removes the bucket from state while leaving the HCL block intact, Terraform sees a declared resource missing from state and plans to create a new bucket on the next run.',
    wrongReasons: [
      'Terraform never auto-imports untracked cloud objects into state simply because an HCL block shares a matching local label.',
      'Imperative CLI state commands mutate terraform.tfstate only and never modify or delete HCL blocks inside .tf files.',
      'Terraform does not blacklist previously removed addresses; any remaining HCL block is treated as desired infrastructure.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'tf-p2-state-backends-drift', difficulty: 'hard', cognitiveProcess: 'apply',
    prompt: 'A configuration converts `aws_subnet.app` from `count = 2` (`aws_subnet.app[0]`) to `for_each = toset(["az1", "az2"])` (`aws_subnet.app["az1"]`). How can you avoid destroying and recreating the live subnets?',
    answer: 'Add moved blocks mapping aws_subnet.app[0] to aws_subnet.app["az1"] and [1] to ["az2"]',
    distractors: [
      'Run terraform apply -refresh-only so Terraform auto-maps indices to strings',
      'Add lifecycle { ignore_changes = [for_each] } inside aws_subnet.app',
      'Run terraform init -migrate-state to convert count indices to map keys',
    ],
    rationale: 'Declarative moved blocks support transitioning cleanly between numeric count indices ([0], [1]) and string for_each keys (["az1"], ["az2"]) without destroying live subnets.',
    wrongReasons: [
      'Refresh-only reconciles external cloud attribute drift and cannot automatically translate count indices into new for_each string keys.',
      'Resource meta-arguments such as for_each, count, and depends_on cannot be listed inside a lifecycle ignore_changes attribute list.',
      'init -migrate-state copies state between storage backends rather than refactoring resource addresses from count to for_each.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'tf-p2-state-backends-drift', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'When does a declarative `import {}` block actually modify `terraform.tfstate` to record the newly adopted cloud resource?',
    answer: 'During terraform apply once the planned adoption is confirmed',
    distractors: [
      'During terraform init right when parsing HCL configuration files',
      'During terraform plan prior to operator review and confirmation',
      'During terraform validate while checking offline schema syntax',
    ],
    rationale: 'Declarative import blocks follow the standard Terraform plan-and-apply safety model: terraform plan previews the import without mutating state, and terraform apply commits the imported resource into state.',
    wrongReasons: [
      'Running terraform init downloads providers and modules locally without calling cloud APIs or importing external resources into state.',
      'Running terraform plan is strictly read-only and previews the planned import without writing any changes into terraform.tfstate.',
      'Offline validation checks syntax and schema only and never contacts cloud providers or alters state.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'tf-p2-state-backends-drift', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'What is the behavior of a declarative `import {}` block on subsequent runs AFTER the target resource has already been imported into state and applied?',
    answer: 'Becomes a safe idempotent no-op and can be removed cleanly later',
    distractors: [
      'Fails every subsequent plan with a duplicate-resource error until removed',
      'Re-imports and overwrites all HCL edits on every future terraform apply',
      'Deletes the imported resource if the import block stays longer than one run',
    ],
    rationale: 'Declarative import blocks are idempotent: once the destination address is already tracked in state, subsequent plans treat the import block as a no-op so teams can remove it in a clean follow-up PR.',
    wrongReasons: [
      'Unlike legacy CLI terraform import (which errors if the address is already in state), declarative import blocks are designed to be idempotent.',
      'After the resource is tracked in state, Terraform manages it normally from HCL rather than reverting changes.',
      'Leaving a completed declarative import block in HCL never triggers resource deletion or duplication on subsequent Terraform runs.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'tf-p2-state-backends-drift', difficulty: 'medium', cognitiveProcess: 'remember',
    prompt: 'Which CLI subcommand writes a locally modified or recovered state JSON file back into a remote backend (used only as an emergency last resort with extreme caution)?',
    answer: 'terraform state push',
    distractors: [
      'terraform state pull',
      'terraform apply -refresh-only',
      'terraform init -upgrade',
    ],
    rationale: 'terraform state push uploads a local state file to the configured remote backend while verifying lineage and higher serial checks (reserved strictly for disaster recovery when standard commands cannot help).',
    wrongReasons: [
      'state pull downloads remote state JSON to stdout rather than uploading a local snapshot back to the backend.',
      'Applying in refresh-only mode queries cloud APIs to update state rather than pushing an arbitrary local JSON file.',
      'Initializing with -upgrade updates pinned provider plugins inside .terraform.lock.hcl and never uploads raw state files.',
    ],
  },

  // ==================== DOMAIN 2: TOPIC 2.5 — Drift Detection, -refresh-only, -replace vs Deprecated taint & Debugging TF_LOG (15 items) ====================
  {
    unit: 2, topicId: '2.5', practiceId: 'tf-p2-state-backends-drift', difficulty: 'easy', cognitiveProcess: 'remember',
    prompt: 'During an incident, an engineer manually opened port 8443 on an AWS Security Group via the web console. What term describes this divergence between live cloud state and Terraform HCL?',
    answer: 'Configuration drift',
    distractors: [
      'State lineage corruption',
      'Provider checksum mismatch',
      'Circular module recursion',
    ],
    rationale: 'Configuration drift occurs whenever real-world infrastructure changes outside Terraform (console click-ops, external scripts, or auto-remediation), diverging from terraform.tfstate and HCL.',
    wrongReasons: [
      'State lineage corruption involves mismatched state file history UUIDs rather than out-of-band cloud web console firewall edits.',
      'Provider checksum mismatches occur inside .terraform.lock.hcl during plugin verification rather than from out-of-band console firewall edits.',
      'Circular module recursion is an invalid HCL dependency graph cycle rather than live out-of-band cloud infrastructure divergence.',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'tf-p2-state-backends-drift', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'An emergency manual tag edit in the AWS console was approved by management and copied into HCL; now the team wants to sync `terraform.tfstate` with live AWS without altering any cloud resource. Which modern command should they run?',
    answer: 'terraform apply -refresh-only',
    distractors: [
      'terraform refresh',
      'terraform apply -replace=aws_instance.app',
      'terraform apply -refresh=false',
    ],
    rationale: 'terraform apply -refresh-only (paired with plan -refresh-only) replaces deprecated terraform refresh by displaying exact state diffs and prompting for approval before updating state without touching live cloud infrastructure.',
    wrongReasons: [
      'Legacy terraform refresh is deprecated because it mutates state immediately with zero interactive diff review, risking accidental mass state removals.',
      'Running apply with -replace destroys and recreates live cloud infrastructure rather than passively synchronizing external drift into state.',
      'Running with -refresh=false skips querying live cloud attributes altogether and will not detect or reconcile external drift.',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'tf-p2-state-backends-drift', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'Why did HashiCorp deprecate `terraform taint` in favor of `terraform apply -replace="<ADDRESS>"`?',
    answer: '-replace plans replacement safely without mutating shared state prematurely',
    distractors: [
      'terraform taint deleted real cloud servers before showing any plan',
      '-replace skips state locking so replacements finish twice as fast',
      'terraform taint worked exclusively on local backend workspaces',
    ],
    rationale: 'Legacy terraform taint immediately mutated shared remote state—risking another teammate accidentally replacing the object on an unrelated apply—whereas -replace scopes forced replacement cleanly to one reviewed plan.',
    wrongReasons: [
      'Legacy taint merely flagged a resource in state for replacement on the next apply rather than deleting it immediately.',
      'Passing -replace during apply still obeys standard remote backend state locking to preserve full team concurrency integrity.',
      'Legacy taint functioned on both local and remote backends; the motivation for -replace is safer plan-scoped team workflows.',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'tf-p2-state-backends-drift', difficulty: 'easy', cognitiveProcess: 'remember',
    prompt: 'An engineer wants to inspect provider HTTP payloads and deep internal Terraform Core calls while diagnosing an intermittent API error. Which `TF_LOG` level produces maximum verbosity?',
    answer: 'TF_LOG=TRACE',
    distractors: [
      'TF_LOG=DEBUG',
      'TF_LOG=INFO',
      'TF_LOG=WARN',
    ],
    rationale: 'From most verbose to least verbose, TF_LOG levels are TRACE > DEBUG > INFO > WARN > ERROR, making TRACE the deepest diagnostic setting for Core and provider troubleshooting.',
    wrongReasons: [
      'DEBUG is the second most verbose level and omits the ultra-granular trace-level events emitted by TRACE.',
      'INFO records high-level lifecycle milestones rather than detailed provider HTTP payloads and internal RPC calls.',
      'The WARN level prints only non-fatal warnings and errors, hiding detailed provider HTTP requests and diagnostic execution traces.',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'tf-p2-state-backends-drift', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A developer sets `export TF_LOG_PATH=./terraform-debug.log` and runs `terraform plan`, yet no log file is written. What is the most likely cause?',
    answer: 'TF_LOG (or TF_LOG_CORE / TF_LOG_PROVIDER) was not set to a valid level',
    distractors: [
      'TF_LOG_PATH works exclusively during terraform destroy operations',
      'Log files must always be placed inside the .terraform/ directory',
      'TF_LOG_PATH requires running terraform init -debug first',
    ],
    rationale: 'TF_LOG_PATH specifies the destination file only; Terraform writes zero diagnostic logs to disk unless TF_LOG (or TF_LOG_CORE / TF_LOG_PROVIDER) is also exported to a valid level such as TRACE or DEBUG.',
    wrongReasons: [
      'Diagnostic logging configured via TF_LOG and TF_LOG_PATH works consistently across terraform init, plan, apply, and destroy operations.',
      'The TF_LOG_PATH variable accepts any writable filesystem path and never requires placing diagnostic log files inside .terraform/.',
      'The terraform init subcommand has no -debug flag to activate or configure file-based diagnostic logging output.',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'tf-p2-state-backends-drift', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A single worker instance (`aws_instance.worker["blue"]`) inside a `for_each` resource has an unrecoverable OS fault and must be cleanly destroyed and recreated on the next apply. Which command targets that exact instance?',
    answer: 'terraform apply -replace=\'aws_instance.worker["blue"]\'',
    distractors: [
      'terraform state rm \'aws_instance.worker["blue"]\'',
      'terraform apply -refresh-only \'aws_instance.worker["blue"]\'',
      'terraform init -replace=\'aws_instance.worker["blue"]\'',
    ],
    rationale: 'Passing -replace with the exact quoted resource address schedules destroy-and-recreate of aws_instance.worker["blue"] (and shows any downstream cascade in the plan) without touching sibling instances.',
    wrongReasons: [
      'state rm untracks the faulty instance without destroying it, leaving the broken server running in AWS while creating an extra VM.',
      'Running terraform apply -refresh-only reconciles drifted attributes into state without destroying or recreating any live cloud infrastructure.',
      'Initialization downloads providers and modules and does not accept -replace flags for recreating compute instances.',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'tf-p2-state-backends-drift', difficulty: 'hard', cognitiveProcess: 'understand',
    prompt: 'An engineer debugging a noisy third-party plugin wants full `TRACE` logs exclusively from that plugin while suppressing verbose Terraform Core logs. Which environment variable isolates plugin-only logs?',
    answer: 'TF_LOG_PROVIDER=TRACE',
    distractors: [
      'TF_LOG_CORE=TRACE',
      'TF_PLUGIN_DEBUG=ALL',
      'TF_VAR_log_level=TRACE',
    ],
    rationale: 'Terraform provides split logging variables: TF_LOG_PROVIDER captures plugin-only diagnostics while TF_LOG_CORE isolates Terraform Core engine logs without flooding output with both streams.',
    wrongReasons: [
      'TF_LOG_CORE isolates Terraform Core internal graph/engine traces rather than filtering strictly for the external provider plugin.',
      'Terraform CLI does not recognize an environment variable named TF_PLUGIN_DEBUG for isolating or controlling provider plugin log verbosity.',
      'Variables prefixed with TF_VAR_ assign values to HCL input variables rather than configuring CLI diagnostic log levels.',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'tf-p2-state-backends-drift', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'If a live AWS EC2 instance tracked in `terraform.tfstate` was accidentally terminated via the AWS console, what does a standard `terraform plan` propose?',
    answer: 'Recreating the missing EC2 instance to converge back to HCL',
    distractors: [
      'Deleting the aws_instance block from main.tf automatically',
      'Exiting with an unrecoverable lineage mismatch error',
      'Reporting zero changes until terraform taint is executed manually',
    ],
    rationale: 'During plan refresh, Terraform discovers the tracked instance ID no longer exists in AWS and plans to create (+) a replacement matching the desired HCL specification.',
    wrongReasons: [
      'Terraform never edits .tf source files automatically in response to out-of-band deletions in the cloud console.',
      'Out-of-band console deletion triggers standard resource drift detection during refresh rather than raising a state lineage UUID mismatch.',
      'Because refresh detects the missing cloud ID automatically, Terraform immediately plans recreation without requiring taint.',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'tf-p2-state-backends-drift', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'What happens if an engineer runs `terraform plan -refresh-only` against a workspace where someone manually terminated a managed S3 bucket in the console?',
    answer: 'Proposes dropping the missing bucket from state with zero new buckets',
    distractors: [
      'Proposes recreating the deleted S3 bucket inside AWS on the next apply',
      'Proposes reverting all HCL files to match the missing cloud S3 bucket',
      'Refuses to execute because -refresh-only skips deleted cloud objects',
    ],
    rationale: 'Refresh-only mode modifies state ONLY to match live cloud reality: it shows that the deleted bucket will be dropped from terraform.tfstate and makes zero cloud creation or modification calls.',
    wrongReasons: [
      'Recreating the missing bucket occurs during a normal terraform plan/apply, whereas -refresh-only never creates or modifies cloud infrastructure.',
      'Terraform CLI reads HCL configuration files as desired input and never rewrites .tf files after console deletions.',
      'Refresh-only specifically detects both attribute edits and out-of-band deletions so operators can inspect and reconcile state.',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'tf-p2-state-backends-drift', difficulty: 'medium', cognitiveProcess: 'remember',
    prompt: 'Which `TF_LOG` setting outputs structured machine-parseable log entries suitable for automated CI log ingestion and filtering?',
    answer: 'TF_LOG=JSON',
    distractors: [
      'TF_LOG=CSV',
      'TF_LOG=XML',
      'TF_LOG=YAML',
    ],
    rationale: 'Alongside TRACE, DEBUG, INFO, WARN, and ERROR, setting TF_LOG=JSON emits structured JSON log objects (at TRACE level) that CI log aggregators and jq scripts can filter cleanly.',
    wrongReasons: [
      'Terraform CLI diagnostic logging does not support CSV spreadsheets as a valid TF_LOG verbosity or output format.',
      'XML is not a recognized TF_LOG diagnostic verbosity level or structured serialization format in Terraform CLI.',
      'YAML is not a supported verbosity level or output format for the Terraform TF_LOG environment variable.',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'tf-p2-state-backends-drift', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'When an organization runs a scheduled CI drift-detection job, what combination of flags previews external cloud drift without proposing HCL changes and signals drift via exit code `2`?',
    answer: 'terraform plan -refresh-only -detailed-exitcode',
    distractors: [
      'terraform plan -refresh=false -detailed-exitcode',
      'terraform apply -auto-approve -refresh-only',
      'terraform validate -detailed-exitcode',
    ],
    rationale: 'Combining -refresh-only with -detailed-exitcode inspects live cloud infrastructure strictly for drift against state and returns exit code 2 whenever external divergence exists (0 if clean, 1 on error).',
    wrongReasons: [
      'Passing -refresh=false skips calling cloud APIs completely, making it impossible to detect out-of-band cloud drift.',
      'Running apply -auto-approve -refresh-only silently overwrites state with drifted cloud values instead of alerting on drift.',
      'Offline validation checks HCL syntax only and has no cloud drift awareness or -detailed-exitcode flag.',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'tf-p2-state-backends-drift', difficulty: 'hard', cognitiveProcess: 'evaluate',
    prompt: 'If a legacy script previously ran `terraform taint aws_instance.cache` by mistake and nobody has run `apply` yet, which command clears the taint marker from state safely?',
    answer: 'terraform untaint aws_instance.cache',
    distractors: [
      'terraform state rm aws_instance.cache',
      'terraform apply -refresh-only',
      'terraform force-unlock aws_instance.cache',
    ],
    rationale: 'terraform untaint <address> removes the tainted flag recorded in state so the next apply will not unnecessarily destroy and recreate the instance (while modern workflows avoid taint entirely via -replace).',
    wrongReasons: [
      'Running state rm removes the entire instance from state tracking rather than merely clearing the taint marker.',
      'Applying in refresh-only mode reconciles external cloud attributes and does not clear an explicit taint flag.',
      'Executing terraform force-unlock releases a stale remote backend lock UUID rather than clearing a legacy resource taint marker.',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'tf-p2-state-backends-drift', difficulty: 'easy', cognitiveProcess: 'remember',
    prompt: 'Which file does Terraform automatically generate inside the working directory if Terraform Core or a provider plugin suffers an unhandled Go panic crash?',
    answer: 'crash.log',
    distractors: [
      'panic.tfstate',
      'terraform.err.json',
      '.terraform.crash.hcl',
    ],
    rationale: 'When Terraform encounters an unexpected internal panic, it writes a stack trace and diagnostic dump to crash.log in the current directory for bug reporting to HashiCorp or the provider maintainer.',
    wrongReasons: [
      'Terraform does not create or emit a panic.tfstate file when an unhandled Go runtime panic crash occurs.',
      'Unhandled Go panic crash dumps are written directly to crash.log rather than to a terraform.err.json output file.',
      'No .terraform.crash.hcl file is generated when Terraform Core or a provider plugin suffers an internal crash.',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'tf-p2-state-backends-drift', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'A Terraform run encounters an unexpected bug while updating 3 resources, and the engineer checks `TF_LOG=TRACE` logs before attaching them to a public GitHub issue. What crucial security step must they perform first?',
    answer: 'Sanitize and redact tokens, authorization headers, and secrets from the trace log',
    distractors: [
      'Commit crash.log and the trace file directly into the public repository',
      'Re-run with sensitive = true so TF_LOG=TRACE strips HTTP headers cleanly',
      'Convert the trace log to TF_LOG=JSON so secrets are encrypted in output',
    ],
    rationale: 'Because TF_LOG=TRACE captures raw provider HTTP requests, responses, and plugin RPC payloads, trace logs frequently contain bearer tokens, passwords, and session keys that MUST be scrubbed before sharing.',
    wrongReasons: [
      'Pushing unsanitized trace logs into a public repository immediately leaks captured cloud tokens and credentials.',
      'HCL sensitive = true masks standard plan/apply terminal output but does not sanitize raw TRACE-level HTTP debugging logs.',
      'Formatting diagnostic logs as JSON structures log lines for parsing without encrypting or redacting sensitive authorization tokens.',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'tf-p2-state-backends-drift', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'How does HCP Terraform Health Assessments (Drift Detection) help platform engineers continuously monitor cloud divergence at enterprise scale?',
    answer: 'Runs periodic background refreshes alerting operators when live state diverges',
    distractors: [
      'Disables all cloud console web logins across AWS, Azure, and GCP accounts',
      'Triggers terraform destroy whenever any manually modified tag is detected',
      'Eliminates the need for remote state files on production workspaces',
    ],
    rationale: 'HCP Terraform Continuous Validation and Drift Detection run scheduled background refreshes against managed workspaces and surface drift notifications so teams can reconcile or remediate proactively.',
    wrongReasons: [
      'Console login restrictions are controlled by cloud IAM policies rather than HCP Terraform drift assessments.',
      'Drift detection alerts engineers and displays exact diffs rather than destructively tearing down production infrastructure.',
      'Continuous drift detection compares live cloud API resource attributes specifically against the workspace remote state snapshot.',
    ],
  },
];

module.exports = { TF_ITEMS_D1_D2 };
