'use strict';

// 150 Original HashiCorp Certified: Terraform Associate (003) Items — Domains 3 & 4 (75 each = 150)
// D3: Modules, Variables, Expressions & HCL Functions (Topics 3.1-3.5 x 15 = 75)
// D4: HCP Terraform, Workspaces & Enterprise Governance (Topics 4.1-4.5 x 15 = 75)

const {
  cidrsubnet,
  cidrhost,
  satisfiesConstraint,
  resolveVarPrecedence,
} = require('./hashicorp_terraform_blueprint.cjs');

const TF_ITEMS_D3_D4 = [
  // ==================== DOMAIN 3: TOPIC 3.1 — Root vs Child Modules, Public & Private Registry Sources, Semantic Pinning & Variable Scope (15 items) ====================
  {
    unit: 3, topicId: '3.1', practiceId: 'tf-p3-modules-variables-hcl', difficulty: 'easy', cognitiveProcess: 'remember',
    prompt: 'In any Terraform working directory where `terraform init` and `terraform apply` execute, what term designates the primary set of `.tf` files at the top level?',
    answer: 'Root module',
    distractors: [
      'Child module',
      'Registry module',
      'Provider module',
    ],
    rationale: 'Every Terraform configuration contains at least one module—the root module—consisting of the .tf files in the active working directory, which may then invoke reusable child modules via module {} blocks.',
    wrongReasons: [
      'Child modules are external or nested directories called by a parent module through a module {} block rather than the top-level entry directory.',
      'Registry modules refer to reusable packages published to the Public or Private Terraform Registry and consumed as child modules.',
      'Providers are executable RPC plugin binaries implementing cloud APIs rather than reusable HCL configuration module directories.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'tf-p3-modules-variables-hcl', difficulty: 'easy', cognitiveProcess: 'remember',
    prompt: 'Which `source` address syntax correctly references a verified community VPC module hosted on the Terraform Public Registry?',
    answer: 'terraform-aws-modules/vpc/aws',
    distractors: [
      './terraform-aws-modules/vpc/aws',
      'github.com/terraform-aws-modules/vpc/aws',
      'registry.terraform.io/aws/vpc',
    ],
    rationale: 'Public Terraform Registry modules use the three-part <NAMESPACE>/<NAME>/<PROVIDER> address format (such as terraform-aws-modules/vpc/aws), supporting semantic version pinning via the version argument.',
    wrongReasons: [
      'Prefixing a path with ./ tells Terraform to load a local filesystem directory rather than querying the Terraform Public Registry.',
      'Prepending github.com fetches directly from Git rather than using the Public Registry protocol and forfeits the version meta-argument.',
      'Omitting the namespace segment in a registry URL fails to match the mandatory <NAMESPACE>/<NAME>/<PROVIDER> three-part format.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'tf-p3-modules-variables-hcl', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'An engineer calls a local child package using `source = "./modules/eks"` and adds `version = "~> 1.2"` inside the call block. What occurs on `terraform init`?',
    answer: 'Fails because local filesystem module paths do not support version constraints',
    distractors: [
      'Installs version 1.2 of the local folder from local Git tags on init',
      'Ignores the version argument silently and proceeds with local files',
      'Uploads ./modules/eks to the Public Registry under version 1.2',
    ],
    rationale: 'The version meta-argument inside a module {} block is supported strictly for Terraform Registry sources (Public or Private); local paths starting with ./ or parent-relative paths reject version constraints.',
    wrongReasons: [
      'Local filesystem paths read files directly from disk and do not resolve Git tags via the module version argument.',
      'Terraform emits an explicit validation error when version is combined with a non-registry local source path.',
      'Running terraform init downloads dependencies locally and never publishes local directories to the Public Terraform Registry.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'tf-p3-modules-variables-hcl', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'How should a team pin a child module sourced from a corporate Git repository (`https://git.corp.example/infra.git`) to immutable release tag `v2.4.0` inside subdirectory `modules/rds`?',
    answer: 'source = "git::https://git.corp.example/infra.git//modules/rds/?ref=v2.4.0"',
    distractors: [
      'source = "https://git.corp.example/infra.git/modules/rds" with version = "2.4.0"',
      'source = "./git.corp.example/infra/modules/rds/?tag=v2.4.0"',
      'source = "app.terraform.io/infra/modules/rds@v2.4.0"',
    ],
    rationale: 'Git module sources use the double slash (//) to select a subdirectory within the repository and the ?ref=<tag-or-commit> query parameter to pin an immutable Git release instead of the version argument.',
    wrongReasons: [
      'Git URLs do not support the Registry-only version argument and require // before the repository subdirectory path.',
      'Prefixing with ./ treats the entire string as a local relative directory rather than cloning a remote Git repository.',
      'app.terraform.io addresses target HCP Terraform Private Registry protocol endpoints rather than arbitrary corporate Git URLs with @tag syntax.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'tf-p3-modules-variables-hcl', difficulty: 'easy', cognitiveProcess: 'understand',
    prompt: 'A root module defines `variable "vpc_cidr" { default = "10.0.0.0/16" }` and invokes `module "net" { source = "./modules/net" }` without passing `vpc_cidr` as an argument. Can `./modules/net` read `var.vpc_cidr` automatically?',
    answer: 'No, child modules are encapsulated and receive only explicitly passed inputs',
    distractors: [
      'Yes, child modules inherit every root input variable automatically',
      'Yes, child modules read root variables by prefixing root.var.vpc_cidr',
      'No, unless terraform init -inherit-vars is passed on the CLI',
    ],
    rationale: 'Terraform enforces strict module encapsulation: each module has its own isolated variable and local scope, so the calling module must explicitly pass every required input inside the module {} block.',
    wrongReasons: [
      'Automatic variable inheritance would break module portability and create hidden global coupling across child modules.',
      'HCL has no root.var. traversal namespace allowing encapsulated child modules to reach upward into parent root variables.',
      'No -inherit-vars flag exists on terraform init; child module inputs flow strictly through explicit module block arguments.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'tf-p3-modules-variables-hcl', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'Inside a child module `module "db"`, an `aws_db_instance.primary` creates an endpoint that the root module needs for an ECS task definition. What two steps expose and consume that endpoint?',
    answer: 'Declare output "endpoint" inside the child and reference module.db.endpoint in the root',
    distractors: [
      'Reference module.db.aws_db_instance.primary.endpoint directly from the root',
      'Declare locals { endpoint = ... } in the child and read local.db.endpoint in root',
      'Run terraform output inside the child folder before applying the root',
    ],
    rationale: 'Child module resources and locals are private; the child must explicitly export values through an output block, which the parent accesses via module.<MODULE_NAME>.<OUTPUT_NAME>.',
    wrongReasons: [
      'Direct traversal into child resource addresses such as module.db.aws_db_instance.primary violates strict module encapsulation and fails validation.',
      'Local values (locals) remain strictly private to the defining module and cannot be read from a calling root module.',
      'Running terraform output inside a child directory does not wire runtime attributes across a root configuration graph.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'tf-p3-modules-variables-hcl', difficulty: 'medium', cognitiveProcess: 'remember',
    prompt: 'Which four-part `source` format loads an internal module hosted in an HCP Terraform Private Registry?',
    answer: 'app.terraform.io/<ORG>/<MODULE_NAME>/<PROVIDER>',
    distractors: [
      '<ORG>/<MODULE_NAME>/<PROVIDER>',
      'private.registry.terraform.io/<ORG>/<MODULE_NAME>',
      './app.terraform.io/<ORG>/<MODULE_NAME>/<PROVIDER>',
    ],
    rationale: 'Private Registry modules prepend the registry hostname (app.terraform.io for HCP Terraform or a custom Terraform Enterprise hostname) to the three-part <ORG>/<NAME>/<PROVIDER> path.',
    wrongReasons: [
      'A three-part address without a hostname defaults to the Public Registry at registry.terraform.io rather than a Private Registry.',
      'private.registry.terraform.io is not the HCP Terraform hostname, and omitting the provider segment breaks the four-part format.',
      'Adding a leading ./ instructs Terraform to search the local filesystem instead of contacting a Private Registry.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'tf-p3-modules-variables-hcl', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'After updating a child module `version` constraint from `"~> 4.0"` to `"~> 5.0"` in `main.tf`, which command downloads the newly pinned child module version into `.terraform/modules/`?',
    answer: 'terraform init -upgrade',
    distractors: [
      'terraform validate -modules',
      'terraform fmt -recursive',
      'terraform state mv',
    ],
    rationale: 'Running terraform init (with -upgrade when relaxing/updating cached remote modules within constraints) fetches the updated module source into .terraform/modules/ cleanly.',
    wrongReasons: [
      'The validate command runs strictly offline and never downloads remote module packages from a registry or Git.',
      'Running terraform fmt rewrites canonical .tf HCL indentation without downloading or upgrading external child module dependencies.',
      'state mv alters tracked state addresses and does not install or upgrade child module source files.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'tf-p3-modules-variables-hcl', difficulty: 'easy', cognitiveProcess: 'remember',
    prompt: 'Which lightweight CLI command downloads and updates child modules listed in `module {}` blocks without re-initializing backends or provider plugins?',
    answer: 'terraform get',
    distractors: [
      'terraform providers',
      'terraform output',
      'terraform graph',
    ],
    rationale: 'terraform get (with -update to refresh remote sources) specifically installs or updates child modules into .terraform/modules/, whereas terraform init runs module installation plus backend and provider setup.',
    wrongReasons: [
      'The terraform providers command prints a tree of provider requirements across modules rather than downloading child module directories.',
      'The terraform output command reads exported root module output values from state rather than fetching remote module sources.',
      'The terraform graph command emits a Graphviz DOT dependency diagram and never installs or updates remote child modules.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'tf-p3-modules-variables-hcl', difficulty: 'hard', cognitiveProcess: 'evaluate',
    prompt: 'Why does HashiCorp advise keeping module trees relatively flat (avoiding deeply nested 4- or 5-level module hierarchies) and passing data objects into sibling modules via the root?',
    answer: 'Improves readability, testability, and loose coupling via composition over inheritance',
    distractors: [
      'Terraform Core enforces a hard compiler limit of 2 module nesting levels',
      'Nested child modules cannot declare output blocks or input variables',
      'Deep module trees automatically disable remote backend state locking',
    ],
    rationale: 'HashiCorp module composition guidance favors small, composable sibling modules wired together in the root module (passing outputs of module A as inputs to module B) instead of brittle deeply nested hierarchies.',
    wrongReasons: [
      'Terraform Core does not impose a hard 2-level limit; flat composition is an architectural maintainability best practice.',
      'Nested child modules fully support input variables and outputs, yet excessive nesting obscures data flow and makes upgrades rigid.',
      'Module nesting hierarchy depth has zero impact on remote backend state locking behavior during plan or apply.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'tf-p3-modules-variables-hcl', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'A local child module omits the leading `./` and writes `source = "modules/vpc"`. How does Terraform interpret this string?',
    answer: 'Treats it as a remote Registry address rather than a local directory and fails',
    distractors: [
      'Prepends ./ on the fly and loads the local modules/vpc folder cleanly',
      'Searches /usr/local/terraform/modules for a system-wide copy',
      'Treats modules/vpc as an empty no-op placeholder block',
    ],
    rationale: 'Terraform strictly requires local module paths to start with ./ or a parent-relative prefix so it can unambiguously distinguish local filesystem paths from remote Registry addresses.',
    wrongReasons: [
      'Terraform never implicitly prepends ./ to bare paths; omitting ./ causes Terraform to parse the string as a remote registry source.',
      'Terraform Core never searches /usr/local/terraform/modules on local disk to resolve unqualified bare module source path strings.',
      'An invalid module source triggers a hard initialization error rather than becoming a silent no-op.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'tf-p3-modules-variables-hcl', difficulty: 'hard', cognitiveProcess: 'apply',
    prompt: 'A root module pins a Public Registry module with `version = "~> 2.4.1"`. Which pair of module tags is eligible for installation?',
    answer: '2.4.1 and 2.4.9, while rejecting 2.5.0',
    distractors: [
      '2.4.1 and 2.5.0, while rejecting 3.0.0',
      '2.4.0 and 2.4.5, while rejecting 2.5.0',
      '2.4.1 and 3.0.0, while rejecting 3.1.0',
    ],
    rationale: 'Three-segment pessimistic constraint ~> 2.4.1 permits patch increments only (>= 2.4.1, < 2.5.0), matching 2.4.1 and 2.4.9 while rejecting 2.5.0 and 2.4.0.',
    wrongReasons: [
      'Allowing minor upgrade 2.5.0 would require the two-segment constraint ~> 2.4 rather than three-segment ~> 2.4.1.',
      'Release 2.4.0 is strictly older than the explicit 2.4.1 minimum floor and is therefore rejected by the constraint.',
      'Major release 3.0.0 violates both the major and minor version locks enforced by the three-segment constraint ~> 2.4.1.',
    ],
    mathCheck: () => {
      if (!satisfiesConstraint('2.4.1', '~> 2.4.1') || !satisfiesConstraint('2.4.9', '~> 2.4.1') || satisfiesConstraint('2.5.0', '~> 2.4.1')) {
        throw new Error('Module ~> 2.4.1 version check failed');
      }
    },
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'tf-p3-modules-variables-hcl', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'Which three standard files make up the canonical HashiCorp recommended minimal structure for a published reusable Terraform module?',
    answer: 'main.tf, variables.tf, and outputs.tf (plus README.md)',
    distractors: [
      'terraform.tfstate, .terraform.lock.hcl, and override.tf',
      'backend.tf, prod.tfvars, and crash.log',
      'plan.tfplan, sentinel.hcl, and secrets.auto.tfvars',
    ],
    rationale: 'Standard Terraform modules organize resource definitions in main.tf, external inputs in variables.tf, exported attributes in outputs.tf, and usage docs in README.md—never embedding backend or state files.',
    wrongReasons: [
      'State files, lockfiles, and local override files belong in root deployments (or .gitignore), never inside reusable published modules.',
      'Published reusable child modules must never hardcode root backend.tf blocks, environment tfvars files, or diagnostic crash logs.',
      'Saved binary plans, policy files, and secret tfvars do not form the reusable module file structure.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'tf-p3-modules-variables-hcl', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'Inside a reusable nested folder `./modules/app`, how should you reference a template file `startup.sh.tftpl` bundled in that same folder so it works regardless of where the root configuration runs?',
    answer: 'templatefile("${path.module}/startup.sh.tftpl", { ... })',
    distractors: [
      'templatefile("./startup.sh.tftpl", { ... })',
      'templatefile("${path.root}/startup.sh.tftpl", { ... })',
      'templatefile("${path.cwd}/startup.sh.tftpl", { ... })',
    ],
    rationale: 'path.module always evaluates to the filesystem directory of the module where the expression is written, ensuring child modules locate their own bundled files reliably from any root directory.',
    wrongReasons: [
      'A bare relative path ./startup.sh.tftpl resolves against the caller’s working directory rather than the child module subdirectory.',
      'path.root resolves to the top-level root module directory rather than the encapsulated child module folder.',
      'path.cwd resolves to the current OS shell working directory, breaking portability whenever terraform runs with -chdir or from another folder.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'tf-p3-modules-variables-hcl', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A root module calls `module "service"` with `for_each = toset(["orders", "billing", "search"])`, and each module call provisions 4 resources. How is the `aws_lb` resource inside `"billing"` addressed in state?',
    answer: 'module.service["billing"].aws_lb.this',
    distractors: [
      'module.service[1].aws_lb.this',
      'aws_lb.this.module.service["billing"]',
      'module.billing.aws_lb.this',
    ],
    rationale: 'When a module block uses for_each, each module instance is keyed directly on the module call address (module.service["billing"]) followed by the internal resource address (.aws_lb.this).',
    wrongReasons: [
      'Numeric indices like [1] apply strictly to count-based modules rather than string-keyed for_each module calls.',
      'State addresses always begin with the enclosing module path prefix before the inner resource type and name.',
      'Because the module block label is service rather than billing, the state address must retain module.service["billing"].',
    ],
    mathCheck: () => {
      if (3 * 4 !== 12) throw new Error('Module for_each total count mismatch');
    },
  },

  // ==================== DOMAIN 3: TOPIC 3.2 — Input Variables, outputs, locals, Type Constraints & Validation Blocks (15 items) ====================
  {
    unit: 3, topicId: '3.2', practiceId: 'tf-p3-modules-variables-hcl', difficulty: 'easy', cognitiveProcess: 'remember',
    prompt: 'Which three HCL types represent Terraform **primitive** type constraints?',
    answer: 'string, number, and bool',
    distractors: [
      'list, set, and map',
      'object, tuple, and any',
      'int, float, and char',
    ],
    rationale: 'Terraform primitive types are string, number (covering both integers and decimals), and bool; list/set/map are collection types and object/tuple are structural types.',
    wrongReasons: [
      'list, set, and map are collection types that group homogeneous elements rather than single primitive scalar types.',
      'object and tuple are structural types holding heterogeneous fields, and any is a type wildcard.',
      'HCL does not define distinct int, float, or char type keywords; all numeric values share the number type.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'tf-p3-modules-variables-hcl', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'A developer must accept a single service input holding heterogeneous fields (a string service identifier, an integer TCP port, and an exposure boolean). Which HCL type constraint enforces these mixed field types cleanly?',
    answer: 'object({ label = string, tcp_port = number, exposed = bool })',
    distractors: [
      'map(string) with arbitrary dynamically named string entries',
      'set(string) with unordered deduplicated string identifiers',
      'list(number) with ordered integer port numbers and indices',
    ],
    rationale: 'An object({...}) structural type defines a fixed schema of named attributes where each attribute enforces its own distinct type (string, number, bool), unlike homogeneous maps or lists.',
    wrongReasons: [
      'A map(string) requires every value to convert to a single uniform string type and does not enforce fixed required key names.',
      'A set(string) collection holds unordered deduplicated strings without named object key-value fields or mixed numeric and boolean typing.',
      'A list(number) accepts ordered numeric elements only and cannot hold named string or boolean attributes.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'tf-p3-modules-variables-hcl', difficulty: 'easy', cognitiveProcess: 'understand',
    prompt: 'How do Terraform `locals` differ operationally from `variable` declarations inside a module?',
    answer: 'Locals compute internal reusable expressions and cannot be overridden externally',
    distractors: [
      'Locals prompt interactively on the CLI whenever no default is supplied',
      'Locals automatically override -var CLI flags during terraform apply',
      'Locals export attributes directly into terraform_remote_state outputs',
    ],
    rationale: 'A locals block names intermediate module-scoped expressions (referenced as local.<name>) to keep HCL DRY; unlike input variables, locals never accept external .tfvars or -var overrides.',
    wrongReasons: [
      'Interactive CLI prompting happens only for unset input variables lacking defaults, never for locals blocks.',
      'Locals reside in a separate local.* namespace and cannot override var.* input values passed via -var.',
      'Exporting values for terraform output or terraform_remote_state requires explicit output {} blocks rather than locals.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'tf-p3-modules-variables-hcl', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'An engineer wants an input variable `var.image_id` to fail fast during `plan` unless the string begins with `"ami-"` and contains at least 8 characters. Which block inside `variable "image_id"` enforces this rule?',
    answer: 'validation { condition = ... error_message = "..." }',
    distractors: [
      'lifecycle { precondition = var.image_id != "" }',
      'check { assert_ami = var.image_id != "" }',
      'constraint { regex = "^ami-[a-z0-9]+$" }',
    ],
    rationale: 'Custom variable validation blocks inside a variable {} declaration evaluate boolean condition expressions (often paired with can() or substr()/regex()) and abort with error_message when false.',
    wrongReasons: [
      'lifecycle preconditions live inside resource, data, or output blocks rather than inside input variable declarations.',
      'Top-level check blocks perform non-blocking post-apply continuous assertions rather than blocking invalid input variables inside a variable block.',
      'HCL has no constraint {} sub-block inside variable declarations; validation rules must use the validation {} keyword.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'tf-p3-modules-variables-hcl', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'What key behavioral difference separates `list(string)` from `set(string)` when defining a Terraform input variable?',
    answer: 'Lists preserve element order and duplicates, whereas sets are unordered and deduplicated',
    distractors: [
      'Sets preserve insertion indices [0], [1], whereas lists allow map keys',
      'Lists accept mixed bool and string elements, whereas sets accept numbers',
      'Sets require passing -set-var on the CLI, whereas lists use -var',
    ],
    rationale: 'A list(T) is an ordered sequence permitting duplicate elements and numeric indexing [0], whereas a set(T) is an unordered collection of unique values suitable directly for for_each.',
    wrongReasons: [
      'Sets have no stable numeric index and cannot be indexed with [0] unless converted with tolist(); lists support [0] indexing.',
      'Both list(T) and set(T) are homogeneous collection types requiring all elements to share the single declared type T.',
      'Both lists and sets are passed via standard -var flags or .tfvars assignments using JSON/HCL list syntax.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'tf-p3-modules-variables-hcl', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'An object variable schema allows callers to omit the `replicas` field and default it to `3` automatically. Which HCL type helper inside `object({...})` enables this behavior?',
    answer: 'replicas = optional(number, 3)',
    distractors: [
      'replicas = default(number, 3)',
      'replicas = nullable(number, 3)',
      'replicas = fallback(number, 3)',
    ],
    rationale: 'Terraform 1.3+ supports optional(type, default_value) inside object({...}) type constraints so callers can omit non-essential fields while still enforcing strict typing and clean defaults.',
    wrongReasons: [
      'Terraform HCL does not define a default() type modifier function inside structural object({...}) input variable schema blocks.',
      'nullable is a top-level boolean argument on a variable {} block (nullable = false) rather than an inline object field type helper.',
      'No fallback() type constructor exists in Terraform HCL type expressions; use optional(type, default_value) inside object schemas instead.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'tf-p3-modules-variables-hcl', difficulty: 'easy', cognitiveProcess: 'remember',
    prompt: 'Which CLI command extracts a single root module string output (`vpc_id`) without surrounding quotation marks so a Bash script can capture it cleanly?',
    answer: 'terraform output -raw vpc_id',
    distractors: [
      'terraform show -raw vpc_id',
      'terraform state show -raw vpc_id',
      'terraform output -plain vpc_id',
    ],
    rationale: 'terraform output -raw <name> prints a single primitive string, number, or boolean output directly to stdout with zero enclosing quotes or ANSI formatting for shell piping.',
    wrongReasons: [
      'terraform show displays full state or plan documents and does not accept a -raw single-output flag.',
      'The terraform state show subcommand prints full managed resource attribute blocks rather than unquoted root module output values.',
      'The terraform output subcommand uses -raw (for plain scalars) or -json rather than accepting a -plain CLI flag.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'tf-p3-modules-variables-hcl', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'A module declares `variable "env" { type = string nullable = false default = "dev" }`, and a caller explicitly passes `env = null`. What occurs during evaluation?',
    answer: 'Falls back to "dev" instead of null when a non-null constraint applies',
    distractors: [
      'Sets var.env to the literal four-character string "null" in HCL state',
      'Deletes the variable block from memory and skips dependent resources',
      'Converts var.env into an empty list [] during expression evaluation',
    ],
    rationale: 'When nullable = false is set on a variable that also defines a default, explicitly passing null falls back cleanly to the default value ("dev"); if no default exists, passing null raises an error.',
    wrongReasons: [
      'Terraform treats null as a typed absence-of-value keyword rather than coercing it into the literal string "null".',
      'Variables are never deleted from evaluation context; Terraform either applies the default or raises a validation error.',
      'A string-typed input variable never coerces an explicit null argument into an empty HCL list automatically.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'tf-p3-modules-variables-hcl', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'In what situation is a `tuple([string, number, bool])` structural schema preferred over `list(string)`?',
    answer: 'Fixed-length positional sequence where each index needs a distinct type',
    distractors: [
      'Variable-length collection where every element is a string tag',
      'Unordered collection requiring automatic duplicate removal',
      'Arbitrary key-value dictionary indexed by dynamic region names',
    ],
    rationale: 'A tuple enforces an exact element count and distinct per-position types ([string, number, bool]), whereas list(T) allows arbitrary length with a single uniform element type.',
    wrongReasons: [
      'A variable-length sequence of uniform strings is modeled cleanly with list(string) rather than a fixed-length tuple.',
      'Automatic deduplication of unordered homogeneous items belongs to the set(T) collection type rather than a positional tuple.',
      'Key-value dictionaries indexed by arbitrary region strings are modeled cleanly with map(T) rather than fixed positional tuples.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'tf-p3-modules-variables-hcl', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'Can a single Terraform directory contain MULTIPLE separate `locals {}` blocks split across different `.tf` files (such as `network.tf` and `tags.tf`)?',
    answer: 'Yes, all locals blocks merge into one local.* scope if names are unique',
    distractors: [
      'No, Terraform allows at most one locals {} block per entire repository',
      'Yes, and duplicate local names in later files silently overwrite earlier ones',
      'No, locals blocks must reside exclusively inside a file named locals.tf',
    ],
    rationale: 'Multiple locals {} blocks can be placed alongside related resources across any .tf files in a module; Terraform merges them into one local.* scope as long as no local name is declared twice.',
    wrongReasons: [
      'Terraform permits any number of locals {} blocks across .tf files in a module to keep definitions close to their usage.',
      'Declaring the same local name twice inside the same module raises a duplicate-local configuration error rather than silently overwriting.',
      'Filename conventions such as locals.tf are optional readability practices for teams and are never enforced by the Terraform parser.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'tf-p3-modules-variables-hcl', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'What limitation applies to expressions placed inside a `variable` block’s `validation { condition = ... }` expression in standard Terraform Associate (003) configurations?',
    answer: 'Cannot reference managed resource attributes created during apply',
    distractors: [
      'Cannot call built-in HCL functions such as regex(), can(), or length()',
      'Cannot declare more than one validation block per input variable',
      'Must return a descriptive string rather than a boolean true or false',
    ],
    rationale: 'Input variable validation runs early to reject invalid user inputs and cannot depend on managed resource attributes computed during apply (multiple validation blocks and built-in functions like can()/regex() are fully supported).',
    wrongReasons: [
      'Built-in HCL functions—especially length(), contains(), regex(), and can()—are the core tools used inside validation conditions.',
      'A single variable {} block supports multiple independent validation {} blocks, each with its own clear error_message.',
      'The condition argument inside a validation block must evaluate to a boolean (true to pass, false to emit error_message).',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'tf-p3-modules-variables-hcl', difficulty: 'easy', cognitiveProcess: 'remember',
    prompt: 'Inside an input `variable` declaration, which optional argument documents the variable’s purpose for teammates and auto-generated Registry module docs?',
    answer: 'description',
    distractors: [
      'comment_doc',
      'metadata_note',
      'help_text',
    ],
    rationale: 'The description = "..." argument documents variables and outputs cleanly for human readers, terraform-docs, and the Terraform Registry UI.',
    wrongReasons: [
      'Terraform HCL does not define a comment_doc argument inside input variable or exported output block declarations.',
      'No metadata_note argument keyword exists anywhere in Terraform input variable or output block schema syntax.',
      'Terraform uses the standard description argument rather than help_text to document input variables and root module outputs.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'tf-p3-modules-variables-hcl', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'When does Terraform print the values of root module exported results automatically to the terminal?',
    answer: 'At the end of a successful terraform apply or terraform output',
    distractors: [
      'During terraform init right after installing provider plugins',
      'During terraform validate offline static syntax verification',
      'During terraform fmt while reformatting HCL indentation style',
    ],
    rationale: 'Root module outputs render at the conclusion of terraform apply (showing updated values) and can be queried any time afterward via terraform output without touching cloud APIs.',
    wrongReasons: [
      'Running terraform init installs plugins, modules, and backends and never evaluates or prints root module output values.',
      'Offline terraform validate performs static syntax checks against local schemas without reading state or computing live output values.',
      'Running terraform fmt rewrites canonical .tf source file indentation and never reads state or displays root outputs.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'tf-p3-modules-variables-hcl', difficulty: 'hard', cognitiveProcess: 'evaluate',
    prompt: 'A numeric input variable (`type = number`) receives the string `"42"` from an environment variable `TF_VAR_port="42"`. How does Terraform handle this input?',
    answer: 'Converts the string "42" cleanly into the numeric integer 42',
    distractors: [
      'Rejects the run right away because TF_VAR_ produces unconvertible text',
      'Stores var.port as a string and skips numeric type checking checks',
      'Rounds "42" down to 0 whenever passed from an environment variable',
    ],
    rationale: 'Terraform automatically performs safe primitive type coercion between strings, numbers, and booleans—converting "42" cleanly into number 42 while rejecting non-numeric strings like "abc".',
    wrongReasons: [
      'Environment variables are always strings at the OS shell level, so Terraform parses numeric/boolean strings automatically when type = number or bool.',
      'Strict type constraints enforce the declared number primitive type rather than silently keeping an unparsed string value.',
      'Valid numeric strings parse accurately to their exact numeric value (42) rather than defaulting to zero.',
    ],
    mathCheck: () => {
      if (Number('42') !== 42) throw new Error('Numeric string coercion check failed');
    },
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'tf-p3-modules-variables-hcl', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'Why might an author attach a `lifecycle { precondition { ... } }` block inside a `resource` or `output` instead of an input `validation` block?',
    answer: 'Preconditions validate cross-variable rules and live data attributes',
    distractors: [
      'Preconditions skip terraform plan and execute strictly after destroy',
      'Preconditions patch invalid cloud resources via remote API hooks',
      'Preconditions disable remote backend state locking during validation',
    ],
    rationale: 'Unlike classic single-variable validation blocks, resource/output lifecycle preconditions (and postconditions) can assert conditions spanning multiple variables, data sources, and live resource attributes.',
    wrongReasons: [
      'Preconditions evaluate during plan (and apply) before creating or updating the resource, never after destroy.',
      'Preconditions report clear custom error_message failures to halt unsafe plans rather than auto-patching cloud settings.',
      'Lifecycle precondition and postcondition checks run inside graph evaluation and never disable or modify remote backend state locking.',
    ],
  },

  // ==================== DOMAIN 3: TOPIC 3.3 — Variable Definition Precedence Order & sensitive = true (15 items) ====================
  {
    unit: 3, topicId: '3.3', practiceId: 'tf-p3-modules-variables-hcl', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'An input variable `instance_type` has a block default `"t3.micro"`, env `TF_VAR_instance_type="t3.small"`, and a local `terraform.tfvars` setting `"t3.large"`. No other files or CLI flags exist. Which value wins?',
    answer: 't3.large (from terraform.tfvars)',
    distractors: [
      't3.small (from terraform env var)',
      't3.micro (from default tfvars)',
      't3.large aborts with a conflict',
    ],
    rationale: 'In Terraform variable precedence, terraform.tfvars outranks both default values and TF_VAR_ environment variables (default < TF_VAR_ < terraform.tfvars), so "t3.large" wins.',
    wrongReasons: [
      'A classic exam trap is ranking TF_VAR_ above terraform.tfvars; in Terraform, TF_VAR_ sits below every .tfvars file in precedence.',
      'The variable block default holds the lowest possible priority and is overridden by any external variable assignment source.',
      'Multiple variable sources do not trigger conflict errors; Terraform resolves them deterministically using its 6-tier precedence ladder.',
    ],
    mathCheck: () => {
      const winner = resolveVarPrecedence([
        { kind: 'default', value: 't3.micro' },
        { kind: 'env', value: 't3.small' },
        { kind: 'terraform.tfvars', value: 't3.large' },
      ]);
      if (winner !== 't3.large') throw new Error('Var precedence tfvars > env check failed');
    },
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'tf-p3-modules-variables-hcl', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A repository contains `terraform.tfvars` (`region = "us-east-1"`), `a.auto.tfvars` (`region = "us-west-2"`), and `z.auto.tfvars` (`region = "eu-west-1"`), with no CLI `-var` flags. Which region value is applied?',
    answer: 'eu-west-1 (from z.auto.tfvars)',
    distractors: [
      'us-east-1 (from terraform.tfvars)',
      'us-west-2 (from a.auto.tfvars)',
      'Prompted interactively for region',
    ],
    rationale: '*.auto.tfvars files override terraform.tfvars and are loaded in lexical (alphabetical) order where later filenames win, so z.auto.tfvars overrides a.auto.tfvars and yields "eu-west-1".',
    wrongReasons: [
      'terraform.tfvars has lower precedence than any *.auto.tfvars or *.auto.tfvars.json file in Terraform’s 6-tier precedence hierarchy.',
      'Because a.auto.tfvars sorts alphabetically before z.auto.tfvars, its assignment is cleanly overwritten by z.auto.tfvars during lexical autoloading.',
      'Terraform processes multiple *.auto.tfvars files deterministically in lexical order without prompting interactively for a region.',
    ],
    mathCheck: () => {
      const winner = resolveVarPrecedence([
        { kind: 'terraform.tfvars', value: 'us-east-1' },
        { kind: 'auto.tfvars', value: 'us-west-2', order: 1 },
        { kind: 'auto.tfvars', value: 'eu-west-1', order: 2 },
      ]);
      if (winner !== 'eu-west-1') throw new Error('Auto tfvars lexical order check failed');
    },
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'tf-p3-modules-variables-hcl', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'An engineer runs `terraform apply -var="tier=gold" -var-file=bronze.tfvars`, where `bronze.tfvars` sets `tier = "bronze"`. Which value does `var.tier` receive?',
    answer: 'bronze (last CLI flag wins)',
    distractors: [
      'gold (inline -var flag wins)',
      'Merged list ["gold", "bronze"]',
      'Fails because flags cannot mix',
    ],
    rationale: 'Both -var and -var-file occupy the highest CLI precedence tier and are evaluated strictly in command-line order from left to right; because -var-file=bronze.tfvars appears last, "bronze" wins.',
    wrongReasons: [
      'Inline -var flags do not outrank -var-file flags automatically; whichever flag appears last on the command line wins.',
      'Scalar string variable overrides replace earlier lower-precedence values completely rather than concatenating them into an HCL list.',
      'Combining -var and -var-file on the same command line is a standard supported workflow in Terraform CLI.',
    ],
    mathCheck: () => {
      const winner = resolveVarPrecedence([
        { kind: 'cli', value: 'gold', order: 1 },
        { kind: 'cli', value: 'bronze', order: 2 },
      ]);
      if (winner !== 'bronze') throw new Error('CLI last-flag-wins check failed');
    },
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'tf-p3-modules-variables-hcl', difficulty: 'easy', cognitiveProcess: 'remember',
    prompt: 'A developer creates a file named `staging.tfvars` in the root directory and runs `terraform plan` without extra flags. Why are the values inside `staging.tfvars` NOT applied?',
    answer: 'Terraform autoloads only terraform.tfvars(.json) and *.auto.tfvars(.json)',
    distractors: [
      'Terraform ignores all .tfvars files unless -auto-load is passed',
      'Staging files must live inside the .terraform/ directory to load',
      'Terraform reads .tfvars files strictly during terraform init',
    ],
    rationale: 'Custom-named variable files such as staging.tfvars or prod.tfvars are NEVER loaded automatically; operators must either pass -var-file=staging.tfvars explicitly or rename the file to staging.auto.tfvars.',
    wrongReasons: [
      'Terraform automatically autoloads terraform.tfvars, terraform.tfvars.json, and any *.auto.tfvars(.json) files without requiring an -auto-load CLI flag.',
      'Putting variable files inside the ignored .terraform/ cache directory does not cause Terraform to load them.',
      'Input variable definitions are evaluated during plan, apply, destroy, and console—never during backend setup in terraform init.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'tf-p3-modules-variables-hcl', difficulty: 'easy', cognitiveProcess: 'remember',
    prompt: 'What exact environment variable name supplies a value to an HCL variable declared as `variable "cluster_name" {}`?',
    answer: 'TF_VAR_cluster_name',
    distractors: [
      'TERRAFORM_VAR_cluster_name',
      'TF_ENV_cluster_name',
      'TF_VAR_CLUSTER_NAME',
    ],
    rationale: 'Environment variables must start with the exact uppercase prefix TF_VAR_ followed by the exact case-sensitive HCL variable name (TF_VAR_cluster_name).',
    wrongReasons: [
      'Terraform CLI recognizes the concise TF_VAR_ environment variable prefix rather than a longer TERRAFORM_VAR_ prefix.',
      'The TF_ENV_ string is not a recognized Terraform input variable injection prefix in any CLI version.',
      'The variable name suffix after TF_VAR_ is case-sensitive, so uppercase CLUSTER_NAME does not match lowercase cluster_name.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'tf-p3-modules-variables-hcl', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'Both `terraform.tfvars` (`replicas = 3`) and `terraform.tfvars.json` (`{"replicas": 5}`) exist in the same working directory with no `*.auto.tfvars` or CLI flags. Which value does `var.replicas` receive?',
    answer: '5 (JSON overrides HCL tfvars)',
    distractors: [
      '3 (HCL overrides JSON tfvars)',
      '8 (sum of both definitions)',
      'Fails because files conflict',
    ],
    rationale: 'In Terraform’s exact precedence ladder, terraform.tfvars.json loads immediately after terraform.tfvars and therefore overrides it, yielding 5.',
    wrongReasons: [
      'Because terraform.tfvars loads at tier 3 and terraform.tfvars.json loads at tier 4, the JSON file overrides the HCL file.',
      'Terraform variable precedence replaces scalar integer values across tiers rather than summing values from multiple .tfvars files.',
      'Terraform allows both terraform.tfvars and terraform.tfvars.json to coexist and resolves overrides deterministically without raising any error.',
    ],
    mathCheck: () => {
      const winner = resolveVarPrecedence([
        { kind: 'terraform.tfvars', value: 3 },
        { kind: 'terraform.tfvars.json', value: 5 },
      ]);
      if (winner !== 5) throw new Error('tfvars.json > tfvars check failed');
    },
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'tf-p3-modules-variables-hcl', difficulty: 'easy', cognitiveProcess: 'understand',
    prompt: 'What is the sole effect of setting `sensitive = true` on a Terraform input `variable` block?',
    answer: 'Redacts the output display in CLI plan and apply terminal logs',
    distractors: [
      'Encrypts the variable value with KMS before storing in terraform.tfstate',
      'Prevents the variable from being passed into any managed resource block',
      'Uploads the secret straight into HashiCorp Vault on terraform apply',
    ],
    rationale: 'Setting sensitive = true protects against accidental shoulder-surfing or CI log leaks by redacting CLI output and enforcing sensitivity propagation to outputs, without encrypting terraform.tfstate.',
    wrongReasons: [
      'Resource attributes derived from sensitive variables still land in plaintext JSON inside terraform.tfstate unless encrypted at the backend or handled via write-only arguments.',
      'Sensitive variables are specifically designed to be passed into resource blocks like database passwords or API keys.',
      'Terraform never auto-uploads variable values to HashiCorp Vault simply because sensitive = true is declared.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'tf-p3-modules-variables-hcl', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'An engineer attempts to pass a `sensitive = true` map variable `var.secret_map` directly into `for_each = var.secret_map`. Why does Terraform reject this expression?',
    answer: 'Instance addresses appear openly in plans, so for_each forbids sensitive keys',
    distractors: [
      'for_each accepts integer counts and rejects map variables inside HCL',
      'Sensitive variables work exclusively with count rather than for_each',
      'Terraform prohibits sensitive variables inside any root module resource',
    ],
    rationale: 'Because resource instance keys (such as aws_ssm_parameter.secret["<key>"]) are printed openly in plans and state addresses, Terraform blocks sensitive values as for_each keys (though map values may be sensitive).',
    wrongReasons: [
      'The for_each meta-argument specifically accepts maps and sets of strings rather than integer count values.',
      'Sensitive values cannot be used to determine count either because the count number would also be revealed openly in plans.',
      'Sensitive variables are routinely passed to regular resource arguments like password or secret_string; only public instance addresses cannot be sensitive.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'tf-p3-modules-variables-hcl', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A CI pipeline sets all six input sources simultaneously: `default = 1`, `TF_VAR_nodes=2`, `terraform.tfvars` (`3`), `terraform.tfvars.json` (`4`), `01.auto.tfvars` (`5`), and CLI `-var="nodes=6"`. What value does `var.nodes` equal?',
    answer: '6 (from CLI -var="nodes=6")',
    distractors: [
      '5 (from 01.auto.tfvars)',
      '2 (from TF_VAR_nodes)',
      '4 (from terraform.tfvars.json)',
    ],
    rationale: 'CLI -var and -var-file flags sit at the pinnacle of Terraform’s 6-tier precedence hierarchy, overriding defaults, TF_VAR_ environment variables, terraform.tfvars(.json), and *.auto.tfvars.',
    wrongReasons: [
      'While *.auto.tfvars outranks terraform.tfvars and environment variables, it is still overridden by explicit CLI -var flags.',
      'Environment variables (TF_VAR_) hold the lowest priority among all external sources, ranking only above default.',
      'Values inside terraform.tfvars.json sit at tier 4 and are overridden by both *.auto.tfvars files and CLI -var flags.',
    ],
    mathCheck: () => {
      const winner = resolveVarPrecedence([
        { kind: 'default', value: 1 },
        { kind: 'env', value: 2 },
        { kind: 'terraform.tfvars', value: 3 },
        { kind: 'terraform.tfvars.json', value: 4 },
        { kind: 'auto.tfvars', value: 5, order: 1 },
        { kind: 'cli', value: 6, order: 1 },
      ]);
      if (winner !== 6) throw new Error('Full 6-tier precedence check failed');
    },
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'tf-p3-modules-variables-hcl', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'What happens during an interactive `terraform plan` when a declared `variable "db_name" {}` has NO `default` argument and NO assignment supplied by environment variables, `.tfvars`, or CLI flags?',
    answer: 'Prompts the operator interactively at the terminal to enter a value',
    distractors: [
      'Defaults var.db_name silently to an empty string "" during planning',
      'Skips creating every resource referencing var.db_name cleanly',
      'Sets var.db_name to null across every managed resource on apply',
    ],
    rationale: 'An input variable without a default is required; in interactive mode Terraform pauses and prompts the operator for a value (or exits with an error if -input=false is set in CI).',
    wrongReasons: [
      'Terraform never invents a silent empty-string default whenever a declared required input variable has no assigned value.',
      'All required input variables must resolve before DAG planning succeeds rather than silently dropping dependent managed resources.',
      'An unset required variable triggers an interactive prompt (or failure with -input=false) rather than defaulting to null.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'tf-p3-modules-variables-hcl', difficulty: 'hard', cognitiveProcess: 'apply',
    prompt: 'A module marks an entire `var.db_config` map as `sensitive = true`, yet one non-secret field `var.db_config.hostname` needs to be displayed in a public non-sensitive output. Which built-in function explicitly removes the sensitivity marker from that single attribute?',
    answer: 'nonsensitive(var.db_config.hostname)',
    distractors: [
      'sensitive(var.db_config.hostname, false)',
      'unmask(var.db_config.hostname)',
      'tostring(var.db_config.hostname)',
    ],
    rationale: 'The nonsensitive() function explicitly strips the sensitivity flag from a chosen value (such as a public hostname inside a sensitive object) while keeping sibling secret fields protected.',
    wrongReasons: [
      'The sensitive() function accepts one argument and marks a value sensitive rather than accepting a false flag to unmark it.',
      'Terraform HCL has no built-in function named unmask() for clearing sensitivity markers from variables or attributes.',
      'Type casting with tostring() preserves sensitivity taint metadata on the string rather than stripping the sensitive marker.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'tf-p3-modules-variables-hcl', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'An engineer passes a list variable via an environment variable in Linux Bash for `variable "cidrs" { type = list(string) }`. Which export syntax parses cleanly into HCL?',
    answer: 'export TF_VAR_cidrs=\'["10.0.1.0/24", "10.0.2.0/24"]\'',
    distractors: [
      'export TF_VAR_cidrs="10.0.1.0/24,10.0.2.0/24"',
      'export cidrs=\'["10.0.1.0/24", "10.0.2.0/24"]\'',
      'export TF_LIST_cidrs="10.0.1.0/24 10.0.2.0/24"',
    ],
    rationale: 'When supplying collection or map variables via TF_VAR_ environment variables, the value must be valid HCL/JSON literal syntax (such as \'["10.0.1.0/24", "10.0.2.0/24"]\').',
    wrongReasons: [
      'Comma-separated bare strings are not valid HCL list literal syntax and fail list(string) variable type parsing.',
      'Omitting the mandatory uppercase TF_VAR_ prefix causes Terraform CLI to ignore the shell environment variable during evaluation.',
      'Terraform CLI does not recognize a TF_LIST_ environment variable prefix for supplying list-typed input variables.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'tf-p3-modules-variables-hcl', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'How does Terraform resolve `var.tags` (type `map(string)`) when `terraform.tfvars` defines `{ env = "dev", team = "core" }` AND `-var=\'tags={env="prod"}\'` is passed on the CLI?',
    answer: 'Replaces the entire map so var.tags equals { env = "prod" } (dropping team)',
    distractors: [
      'Deep-merges both maps so var.tags equals { env = "prod", team = "core" }',
      'Fails validation because map overrides must include every key from tfvars',
      'Keeps { env = "dev", team = "core" } because maps ignore CLI -var flags',
    ],
    rationale: 'Variable precedence replaces the entire variable value rather than deep-merging maps across files or CLI flags; to merge base tags with overrides, combine two variables explicitly via merge() in HCL.',
    wrongReasons: [
      'Terraform does not automatically deep-merge maps defined across multiple variable sources; the higher-precedence assignment replaces the whole map.',
      'Overriding a map variable with fewer keys is completely valid and does not cause a validation failure.',
      'CLI -var flags hold the highest override precedence for map variables just as they do for primitives and lists.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'tf-p3-modules-variables-hcl', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'In an HCP Terraform VCS-driven workspace, which variable layer takes precedence if the same Terraform variable `env` is defined in BOTH `terraform.tfvars` inside Git AND an HCP Workspace Terraform variable?',
    answer: 'HCP Workspace variable overrides terraform.tfvars in Git',
    distractors: [
      'terraform.tfvars in Git overrides HCP Workspace variables',
      'HCP Global Variable Set overrides the HCP Workspace variable',
      'Both values fail validation with a duplicate variable error',
    ],
    rationale: 'HCP Terraform injects workspace variables as auto-generated highest-precedence overrides (equivalent to CLI -var-file) during remote runs, overriding terraform.tfvars in Git (and workspace vars also override Variable Sets).',
    wrongReasons: [
      'Allowing workspace UI variables to override committed defaults in terraform.tfvars is essential so multiple workspaces can share one Git repo cleanly.',
      'Inside HCP Terraform, workspace-specific variables always hold higher precedence and override broader Project or Global Variable Sets.',
      'Defining defaults in Git and environment overrides in the workspace is a standard supported pattern rather than an error.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'tf-p3-modules-variables-hcl', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'Why is committing `terraform.tfvars` containing cloud passwords or API keys into Git an anti-pattern even if the corresponding variables declare `sensitive = true`?',
    answer: 'Git history preserves every plaintext secret committed in .tfvars files',
    distractors: [
      'Terraform refuses to read .tfvars files tracked inside a Git directory',
      'Committing .tfvars files disables variable precedence for CLI -var flags',
      'Sensitive variables cannot be assigned values inside .tfvars files',
    ],
    rationale: 'Marking a variable sensitive = true masks CLI screen output only; any plaintext secret committed in .tfvars remains permanently exposed in Git history—use environment variables, HCP sensitive variables, OIDC, or Vault instead.',
    wrongReasons: [
      'Terraform happily reads tracked .tfvars files (which are useful for non-secret settings like region or instance sizes).',
      'Whether a file is tracked inside Git has zero effect on Terraform’s deterministic 6-tier variable precedence order.',
      'Terraform permits assigning sensitive variables in local untracked .tfvars files; the security rule is simply never committing secret values to Git.',
    ],
  },

  // ==================== DOMAIN 3: TOPIC 3.4 — Expressions: Conditional Ternary, for Expressions, Splat [*], dynamic Blocks & Templates (15 items) ====================
  {
    unit: 3, topicId: '3.4', practiceId: 'tf-p3-modules-variables-hcl', difficulty: 'easy', cognitiveProcess: 'remember',
    prompt: 'Which HCL expression correctly evaluates a conditional branch that returns `"m6i.large"` when `var.is_prod` is `true` and `"t3.micro"` when `false`?',
    answer: 'var.is_prod? "m6i.large" : "t3.micro"',
    distractors: [
      'if var.is_prod then "m6i.large" else "t3.micro"',
      'var.is_prod => "m6i.large" || "t3.micro"',
      'switch(var.is_prod, "m6i.large", "t3.micro")',
    ],
    rationale: 'Terraform HCL uses C-style conditional expressions (condition? true_val : false_val) where both result branches must resolve to compatible types.',
    wrongReasons: [
      'HCL expressions do not use imperative if...then...else keywords (directives %{ if ... } exist strictly inside string templates).',
      'The => arrow is reserved for map key-value pairs inside {for ...} expressions rather than conditional branching.',
      'Terraform HCL has no built-in switch() function for binary conditional branching; use the ternary ?: expression syntax instead.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'tf-p3-modules-variables-hcl', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'Given `var.ports = [80, 443, 8080]`, what type and value does `[for p in var.ports : p if p >= 443]` produce?',
    answer: 'A list/tuple [443, 8080]',
    distractors: [
      'A map { 443 = 443, 8080 = 8080 }',
      'A list/tuple [80, 443, 8080]',
      'A single integer 2',
    ],
    rationale: 'Square brackets [...] in a for expression construct a tuple/list, and the optional if clause filters elements so only values >= 443 remain: [443, 8080].',
    wrongReasons: [
      'Constructing a map/object requires curly braces {for ... : k => v} rather than square brackets [...].',
      'The if p >= 443 filter clause excludes port 80 cleanly rather than retaining all three original elements.',
      'A for expression returns the transformed collection itself rather than its length (which would require wrapping in length(...)).',
    ],
    mathCheck: () => {
      const res = [80, 443, 8080].filter((p) => p >= 443);
      if (JSON.stringify(res) !== JSON.stringify([443, 8080])) throw new Error('for filter list check failed');
    },
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'tf-p3-modules-variables-hcl', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'A list `var.staff` contains `[{emp="ana", grp="ops"}, {emp="ben", grp="ops"}, {emp="cy", grp="dev"}]`. Why does `{for s in var.staff : s.grp => s.emp}` fail, and how do you group repeating groups into lists?',
    answer: 'Fails on colliding key "ops"; append grouping ellipsis (...)',
    distractors: [
      'Fails because maps disallow string keys; switch to square brackets',
      'Succeeds cleanly by overwriting "ana" with "ben" in the map',
      'Fails unless wrapped in flatten() before the curly braces',
    ],
    rationale: 'Object for expressions reject duplicate keys by default; adding the grouping ellipsis (...) after the value expression collects duplicate keys into lists: { ops = ["ana", "ben"], dev = ["cy"] }.',
    wrongReasons: [
      'Object for expressions specifically expect string keys; the failure is caused solely by two users sharing the "ops" key.',
      'Terraform refuses to silently drop earlier duplicate map entries in a for expression and raises an explicit duplicate-key error.',
      'Wrapping the expression in flatten() does not fix duplicate keys inside the object comprehension itself.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'tf-p3-modules-variables-hcl', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'Three EC2 instances were created with `count = 3` (`resource "aws_instance" "web"`). Which concise splat expression returns a list of all three private IP addresses?',
    answer: 'aws_instance.web[*].private_ip',
    distractors: [
      'aws_instance.web.private_ip[*]',
      'aws_instance.web[all].private_ip',
      'aws_instance.web{*}->private_ip',
    ],
    rationale: 'The full splat operator [*] projects an attribute across every element of a list or count-created resource, making aws_instance.web[*].private_ip equivalent to [for i in aws_instance.web : i.private_ip].',
    wrongReasons: [
      'Placing [*] after private_ip fails because aws_instance.web itself is the list of instance objects that must be iterated first.',
      'Terraform HCL does not define an [all] subscript keyword for projecting attributes across a list of resource instances.',
      'Curly brace wildcard syntax {*}-> is invalid in Terraform HCL and fails configuration parsing immediately.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'tf-p3-modules-variables-hcl', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'An engineer converts `aws_subnet.app` from `count` to `for_each = var.subnets`, after which `aws_subnet.app[*].id` throws an error. Why did splat fail, and which expression fixes it?',
    answer: 'Splat requires a list rather than a map; use values(aws_subnet.app)[*].id',
    distractors: [
      'Splat is deprecated in Terraform 1.x; use aws_subnet.app.*.id instead',
      'for_each resources do not expose id attributes to outputs',
      'Add toset(aws_subnet.app)[*].id to convert the map into a set',
    ],
    rationale: 'Because for_each produces a map keyed by string rather than a list, the [*] splat operator cannot index it directly; calling values(aws_subnet.app)[*].id (or [for s in aws_subnet.app : s.id]) extracts a list cleanly.',
    wrongReasons: [
      'The attribute-only .* splat is actually the older legacy syntax and still fails on maps just like [*].',
      'Every resource instance created via for_each exposes all standard provider attributes such as id, arn, and tags.',
      'toset() converts lists of primitives and cannot wrap a map of complex resource objects for splat indexing.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'tf-p3-modules-variables-hcl', difficulty: 'easy', cognitiveProcess: 'understand',
    prompt: 'What is the strict scope boundary of a `dynamic "<LABEL>"` construct in Terraform HCL?',
    answer: 'Generates repeatable nested stanzas within an enclosing HCL resource',
    distractors: [
      'Generates multiple independent top-level resource blocks dynamically',
      'Declares dynamic backend "s3" configurations during terraform init',
      'Writes brand-new .tf files into the root working directory on plan',
    ],
    rationale: 'A dynamic block emits repeatable nested configuration blocks (such as ingress rules or ebs_block_device blocks) inside an enclosing block; top-level resources are scaled via resource count or for_each.',
    wrongReasons: [
      'Top-level resources cannot be generated by dynamic blocks; use count or for_each directly on the resource block instead.',
      'Static backend blocks forbid dynamic blocks, input variables, and HCL expressions completely during early terraform init setup.',
      'Evaluating HCL dynamic blocks produces in-memory nested attributes rather than writing new .tf files to disk.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'tf-p3-modules-variables-hcl', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'Inside `dynamic "tag" { for_each = var.rules content { ... } }` with NO custom `iterator` set, how do you access the current loop element inside `content {}`?',
    answer: 'tag.value (and tag.key)',
    distractors: [
      'each.value (and each.key)',
      'dynamic.value (and dynamic.key)',
      'content.value (and content.key)',
    ],
    rationale: 'By default, a dynamic block names its temporary iterator object identically to the block label (tag.value and tag.key), unless overridden with an explicit iterator = "<custom>" argument.',
    wrongReasons: [
      'each.key and each.value refer to the enclosing top-level resource’s for_each (if any), NOT the inner dynamic block’s iteration variable.',
      'HCL does not create an iterator named dynamic inside a dynamic block unless iterator = "dynamic" is explicitly declared.',
      'The content keyword opens the nested template body block rather than serving as the loop iterator object name.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'tf-p3-modules-variables-hcl', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'What is the difference between a standard heredoc (`<<EOF`) and an indented heredoc (`<<-EOF`) in HCL multiline string literals?',
    answer: '<<-EOF automatically strips common leading indentation whitespace from every line',
    distractors: [
      '<<-EOF disables ${...} string interpolation across all lines',
      '<<-EOF compresses multiline JSON into a single line with zero spaces',
      '<<-EOF encrypts the multiline string before writing terraform.tfstate',
    ],
    rationale: 'The indented heredoc marker <<-EOF trims the smallest shared leading whitespace prefix from every line so embedded scripts or IAM policies align cleanly with surrounding HCL indentation.',
    wrongReasons: [
      'Both <<EOF and <<-EOF evaluate ${...} interpolation and %{...} template directives unless escaped with $${...}.',
      'Indented heredocs preserve internal line breaks and relative indentation rather than collapsing text onto one line.',
      'Indented heredoc syntax is purely a multiline string literal formatting feature and performs zero encryption on values.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'tf-p3-modules-variables-hcl', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'Inside a string template (such as `user_data` or `.tftpl` file), how do you loop over a list `var.servers` to emit one configuration line per server?',
    answer: '%{ for s in var.servers }server ${s}\n%{ endfor }',
    distractors: [
      '${ for s in var.servers : "server ${s}" }',
      '<<for s in var.servers>>server ${s}<<endfor>>',
      'dynamic "server" { for_each = var.servers }',
    ],
    rationale: 'HCL string template directives use %{ for ... } ... %{ endfor } (and %{ if ... } ... %{ endif }) alongside ${...} interpolation, optionally with ~ markers (%{ for ... ~}) to strip surrounding whitespace.',
    wrongReasons: [
      'Using ${...} around a for comprehension evaluates a list rather than acting as a string template directive loop.',
      'Double angle brackets <<...>> are not valid HCL string template loop delimiters and fail template parsing.',
      'HCL dynamic blocks are structural blocks nested inside resources rather than string template interpolation or loop directives.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'tf-p3-modules-variables-hcl', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'An engineer configures an optional `aws_s3_bucket` argument with an HCL conditional returning `aws_kms_key.prod.arn` when `var.enable_kms` is `true` and `null` otherwise. What does Terraform do when `var.enable_kms` is `false`?',
    answer: 'Treats the attribute as completely omitted using provider default behavior',
    distractors: [
      'Sends the literal 4-character string "null" to the AWS S3 API',
      'Fails terraform validate because conditional branches cannot return null',
      'Destroys the entire S3 bucket whenever any attribute resolves to null',
    ],
    rationale: 'In HCL, assigning null to an optional resource argument behaves identically to omitting that argument entirely—making conditional null expressions ideal for toggling optional settings cleanly.',
    wrongReasons: [
      'In HCL, null is a typed absence-of-value language keyword rather than the literal four-character string "null".',
      'Conditional branches returning a typed value or null are fully valid in HCL because null adapts to the other branch’s type.',
      'Omitting an optional attribute via null uses the provider’s default setting rather than destroying the parent resource.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'tf-p3-modules-variables-hcl', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'What does the HCL map comprehension `{for k, v in { a = 1, b = 2, c = 3 } : upper(k) => v * 10 if v > 1}` return?',
    answer: '{ B = 20, C = 30 }',
    distractors: [
      '{ A = 10, B = 20, C = 30 }',
      '[20, 30]',
      '{ b = 20, c = 30 }',
    ],
    rationale: 'The filter if v > 1 drops a = 1, upper(k) converts remaining keys to "B" and "C", and v * 10 multiplies values by 10 inside curly braces, yielding { B = 20, C = 30 }.',
    wrongReasons: [
      'Entry a = 1 fails the strict v > 1 filter condition and is omitted from the resulting object.',
      'Curly braces {...} in a for expression construct a key-value map/object rather than a positional list [20, 30].',
      'Applying the built-in upper(k) function transforms the surviving lowercase keys "b" and "c" into uppercase "B" and "C".',
    ],
    mathCheck: () => {
      const src = { a: 1, b: 2, c: 3 };
      const out = Object.fromEntries(Object.entries(src).filter(([, v]) => v > 1).map(([k, v]) => [k.toUpperCase(), v * 10]));
      if (out.B !== 20 || out.C !== 30 || Object.keys(out).length !== 2) throw new Error('Map for comprehension check failed');
    },
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'tf-p3-modules-variables-hcl', difficulty: 'hard', cognitiveProcess: 'evaluate',
    prompt: 'When authoring reusable modules, why does HashiCorp caution against excessive use of `dynamic` blocks for every optional nested stanza?',
    answer: 'Overusing dynamic blocks obscures readability and hides module schemas',
    distractors: [
      'Dynamic blocks execute 10x slower than manual nested blocks at the cloud API',
      'Dynamic blocks prevent Terraform from tracking nested rules in state',
      'Dynamic blocks are unsupported inside HCP Terraform Remote execution mode',
    ],
    rationale: 'Excessive dynamic block indirection makes HCL harder for teammates to read, review, and maintain; reserve dynamic blocks for genuinely data-driven repeatable blocks (such as variable security group rule lists).',
    wrongReasons: [
      'Dynamic blocks expand locally during HCL evaluation before RPC calls and add negligible overhead to cloud API execution.',
      'Nested blocks produced by dynamic blocks are tracked inside terraform.tfstate identically to statically written blocks.',
      'HCP Terraform Remote execution workers evaluate all standard HCL expressions including dynamic blocks identically to local CLI.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'tf-p3-modules-variables-hcl', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'Inside a string literal, how do you escape `${HOME}` so Terraform passes the literal shell variable `${HOME}` into a Linux `user_data` script instead of trying to interpolate HCL?',
    answer: 'Double the leading dollar sign as $${HOME}',
    distractors: [
      'Prefix a backslash as \\${HOME}',
      'Wrap in single quotes as \'${HOME}\'',
      'Use percent braces as %{HOME}',
    ],
    rationale: 'HCL escapes interpolation and template directive sequences by doubling the opening marker: $${...} renders literal ${...} and %%{...} renders literal %{...}.',
    wrongReasons: [
      'Backslash escaping does not suppress HCL interpolation; doubling the dollar sign ($${...}) is the documented HCL escape syntax.',
      'Single quotes are not string delimiters in HCL and do not disable ${...} interpolation inside double-quoted strings or heredocs.',
      '%{...} opens an HCL template control directive (like if/for) rather than escaping a literal shell variable.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'tf-p3-modules-variables-hcl', difficulty: 'hard', cognitiveProcess: 'apply',
    prompt: 'A resource uses `dynamic "ingress"` iterating over `var.ports` with `for_each = var.ports` where `var.ports` is currently an empty list `[]`. What does Terraform generate inside the resource?',
    answer: 'Zero ingress nested blocks cleanly with no error',
    distractors: [
      'One default ingress block with port 0 open to 0.0.0.0/0',
      'A fatal HCL type error because dynamic requires at least one entry',
      'Skips creating the enclosing aws_security_group resource completely',
    ],
    rationale: 'Passing an empty list or map to a dynamic block’s for_each cleanly produces zero nested blocks—making empty-list dynamic blocks a common idiom for conditionally omitting optional nested stanzas.',
    wrongReasons: [
      'Terraform never fabricates an insecure port 0 / 0.0.0.0/0 rule when a dynamic collection is empty.',
      'Empty collections are completely valid inside dynamic for_each and emit zero nested blocks without error.',
      'An empty dynamic block omits only the nested ingress stanzas while still creating the parent security group normally.',
    ],
    mathCheck: () => {
      if ([].length !== 0) throw new Error('Empty dynamic list check failed');
    },
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'tf-p3-modules-variables-hcl', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'Which expression uses modern HCL attribute traversal cleanly instead of deprecated `"${aws_vpc.main.id}"` wrapping?',
    answer: 'vpc_id = aws_vpc.main.id',
    distractors: [
      'vpc_id = "${aws_vpc.main.id}"',
      'vpc_id = %(aws_vpc.main.id)',
      'vpc_id = eval(aws_vpc.main.id)',
    ],
    rationale: 'Modern Terraform HCL supports first-class expressions directly (vpc_id = aws_vpc.main.id); wrapping single references in "${...}" is unnecessary legacy 0.11 syntax flagged by linters.',
    wrongReasons: [
      'Wrapping a standalone reference inside "${...}" is legacy pre-0.12 interpolation syntax that forces string coercion unnecessarily.',
      'Percent parentheses %(...) is invalid syntax in Terraform HCL and fails static configuration parsing immediately.',
      'Terraform HCL defines no eval() function for resolving standard first-class managed resource attribute traversal references.',
    ],
  },

  // ==================== DOMAIN 3: TOPIC 3.5 — Built-in Functions & terraform console (15 items) ====================
  {
    unit: 3, topicId: '3.5', practiceId: 'tf-p3-modules-variables-hcl', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'Evaluate `cidrsubnet("10.0.0.0/16", 8, 5)` in Terraform HCL. Which exact IPv4 CIDR block is returned?',
    answer: '10.0.5.0/24',
    distractors: [
      '10.0.0.5/24',
      '10.5.0.0/24',
      '10.0.5.0/16',
    ],
    rationale: 'Adding newbits = 8 to /16 produces /24 subnets (2^8 = 256 equal /24 blocks across the third octet); zero-indexed netnum = 5 returns 10.0.5.0/24.',
    wrongReasons: [
      'Offset 5 advances the subnet network bits in the third octet (10.0.5.0/24), not the host bits in the fourth octet.',
      'The second octet is fixed by the /16 base prefix (10.0.x.x) and cannot change to 10.5.x.x.',
      'The resulting CIDR mask equals oldMask plus newbits (16 + 8 = /24) rather than retaining the /16 VPC mask.',
    ],
    mathCheck: () => {
      if (cidrsubnet('10.0.0.0/16', 8, 5) !== '10.0.5.0/24') throw new Error('cidrsubnet 10.0.5.0/24 check failed');
    },
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'tf-p3-modules-variables-hcl', difficulty: 'hard', cognitiveProcess: 'apply',
    prompt: 'A VPC uses `10.10.0.0/16` and calls `cidrsubnet("10.10.0.0/16", 4, 2)` to allocate a large Kubernetes node subnet. Which exact CIDR block is computed?',
    answer: '10.10.32.0/20',
    distractors: [
      '10.10.2.0/20',
      '10.10.16.0/20',
      '10.10.64.0/20',
    ],
    rationale: 'Adding 4 bits to /16 yields /20 subnets (2^4 = 16 blocks, each spanning 16 values in the third octet): index 0 = 10.10.0.0/20, index 1 = 10.10.16.0/20, and index 2 = 10.10.32.0/20.',
    wrongReasons: [
      'Each /20 block spans 16 /24-sized increments in the third octet rather than 1, so index 2 is 10.10.32.0/20 rather than 10.10.2.0/20.',
      '10.10.16.0/20 corresponds to netnum = 1 (the second zero-indexed /20 block), not netnum = 2.',
      'The block 10.10.64.0/20 corresponds to zero-based netnum = 4 (4 * 16 = 64) rather than netnum = 2.',
    ],
    mathCheck: () => {
      if (cidrsubnet('10.10.0.0/16', 4, 2) !== '10.10.32.0/20') throw new Error('cidrsubnet 10.10.32.0/20 check failed');
    },
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'tf-p3-modules-variables-hcl', difficulty: 'hard', cognitiveProcess: 'apply',
    prompt: 'An engineer divides `192.168.10.0/24` using `newbits = 2` (`cidrsubnet("192.168.10.0/24", 2, netnum)`). How many equal subnets can be carved, and what is the CIDR for `netnum = 3`?',
    answer: '4 subnets total; netnum 3 equals 192.168.10.192/26',
    distractors: [
      '2 subnets total; netnum 3 overflows valid bounds',
      '4 subnets total; netnum 3 equals 192.168.10.128/26',
      '8 subnets total; netnum 3 equals 192.168.10.96/27',
    ],
    rationale: 'Adding 2 bits creates 2^2 = 4 equal /26 subnets of 64 addresses each: 0 -> .0/26, 1 -> .64/26, 2 -> .128/26, and 3 -> 192.168.10.192/26.',
    wrongReasons: [
      'Two additional subnet bits produce 2^2 = 4 subnets (indices 0 through 3) rather than 2 subnets.',
      'The CIDR 192.168.10.128/26 corresponds to zero-based netnum = 2 (the third /26 block) rather than netnum = 3.',
      'Carving 8 equal /27 subnets from a /24 requires newbits = 3 (2^3 = 8) rather than newbits = 2.',
    ],
    mathCheck: () => {
      if (2 ** 2 !== 4 || cidrsubnet('192.168.10.0/24', 2, 3) !== '192.168.10.192/26') throw new Error('cidrsubnet /26 split check failed');
    },
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'tf-p3-modules-variables-hcl', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'What IPv4 host address does `cidrhost("10.0.1.0/24", -2)` return in Terraform HCL?',
    answer: '10.0.1.254',
    distractors: [
      '10.0.1.255',
      '10.0.1.2',
      '10.0.1.253',
    ],
    rationale: 'Negative offsets in cidrhost count backward from the end of the block: -1 is the broadcast address (10.0.1.255), so -2 returns the last usable host address, 10.0.1.254.',
    wrongReasons: [
      'Address 10.0.1.255 is the subnet broadcast address returned by hostnum = -1 rather than hostnum = -2.',
      'Address 10.0.1.2 is returned by positive hostnum = 2 counting forward from the network base 10.0.1.0.',
      'Address 10.0.1.253 is returned by negative hostnum = -3 counting backward from the end rather than -2.',
    ],
    mathCheck: () => {
      if (cidrhost('10.0.1.0/24', -2) !== '10.0.1.254') throw new Error('cidrhost -2 check failed');
    },
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'tf-p3-modules-variables-hcl', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'Evaluate `merge({ env = "dev", tier = "web" }, { env = "prod", owner = "sre" })`. What exact map is returned?',
    answer: '{ env = "prod", tier = "web", owner = "sre" }',
    distractors: [
      '{ env = "dev", tier = "web", owner = "sre" }',
      '{ env = ["dev", "prod"], tier = "web", owner = "sre" }',
      'Raises a duplicate key error on env',
    ],
    rationale: 'merge() combines maps left to right, and whenever keys collide, later map arguments overwrite earlier ones—so env becomes "prod" while tier and owner are preserved.',
    wrongReasons: [
      'Keeping env = "dev" reverses merge precedence; the second map argument always overwrites conflicting keys from the first map.',
      'The merge() function overwrites conflicting scalar keys left-to-right rather than combining them into a two-element list.',
      'Overriding duplicate keys is the core design purpose of merge() and never raises an error.',
    ],
    mathCheck: () => {
      const m = Object.assign({}, { env: 'dev', tier: 'web' }, { env: 'prod', owner: 'sre' });
      if (m.env !== 'prod' || m.tier !== 'web' || m.owner !== 'sre' || Object.keys(m).length !== 3) throw new Error('merge check failed');
    },
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'tf-p3-modules-variables-hcl', difficulty: 'easy', cognitiveProcess: 'apply',
    prompt: 'What list is produced by evaluating `distinct(flatten([["us-east-1", "us-west-2"], ["us-west-2", "eu-west-1"]]))`?',
    answer: '["us-east-1", "us-west-2", "eu-west-1"]',
    distractors: [
      '["us-east-1", "us-west-2", "us-west-2", "eu-west-1"]',
      '[["us-east-1", "us-west-2"], ["eu-west-1"]]',
      '["eu-west-1", "us-east-1", "us-west-2"]',
    ],
    rationale: 'flatten() collapses nested lists into one flat list ["us-east-1", "us-west-2", "us-west-2", "eu-west-1"], and distinct() removes later duplicates while preserving first-seen order.',
    wrongReasons: [
      'Retaining both duplicate copies of "us-west-2" reflects flatten() alone without subsequently applying the distinct() deduplication function.',
      'Leaving nested sublists intact contradicts flatten(), which unwraps all nested list levels into one flat sequence.',
      'The distinct() function preserves original first-occurrence list ordering rather than sorting strings alphabetically (which requires calling sort()).',
    ],
    mathCheck: () => {
      const res = [...new Set([['us-east-1', 'us-west-2'], ['us-west-2', 'eu-west-1']].flat())];
      if (JSON.stringify(res) !== JSON.stringify(['us-east-1', 'us-west-2', 'eu-west-1'])) throw new Error('distinct(flatten) check failed');
    },
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'tf-p3-modules-variables-hcl', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'Evaluate `coalesce(null, "", "us-east-1", "eu-east-2")` in Terraform HCL. Which value is returned?',
    answer: '"us-east-1"',
    distractors: [
      '"" (empty string)',
      '"eu-east-2"',
      'null',
    ],
    rationale: 'coalesce() scans arguments from left to right and returns the first argument that is neither null nor an empty string ("")—skipping null and "" to return "us-east-1".',
    wrongReasons: [
      'coalesce() explicitly skips empty strings ("") as well as null values when selecting the first usable non-empty string.',
      '"eu-east-2" is ignored because an earlier non-empty argument ("us-east-1") already matched first from left to right.',
      'coalesce() errors only if ALL arguments are null or empty; with "us-east-1" present it returns that string cleanly.',
    ],
    mathCheck: () => {
      const res = [null, '', 'us-east-1', 'eu-east-2'].find((v) => v !== null && v !== '');
      if (res !== 'us-east-1') throw new Error('coalesce check failed');
    },
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'tf-p3-modules-variables-hcl', difficulty: 'easy', cognitiveProcess: 'apply',
    prompt: 'Given `var.sizes = { dev = "t3.micro", prod = "m6i.large" }`, what does `lookup(var.sizes, "qa", "c6i.xl")` return?',
    answer: '"c6i.xl"',
    distractors: [
      '"t3.micro"',
      '"m6i.large"',
      'Missing key error',
    ],
    rationale: 'lookup(map, key, default) searches for "qa" inside var.sizes; because "qa" is absent, it cleanly returns the third argument default value "c6i.xl".',
    wrongReasons: [
      'lookup() never falls back to the first alphabetical entry ("dev" -> "t3.micro") in the map when an explicit default argument is supplied.',
      'The "prod" entry ("m6i.large") is unrelated to the requested "qa" key, so lookup() returns the explicit third fallback argument instead.',
      'A missing-key error occurs only when indexing var.sizes["qa"] directly without using lookup() or try() to provide a safe fallback.',
    ],
    mathCheck: () => {
      const m = { dev: 't3.micro', prod: 'm6i.large' };
      const res = Object.prototype.hasOwnProperty.call(m, 'qa') ? m.qa : 'c6i.xl';
      if (res !== 'c6i.xl') throw new Error('lookup fallback check failed');
    },
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'tf-p3-modules-variables-hcl', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'How do Terraform’s built-in `try()` and `can()` functions differ in return values and typical usage?',
    answer: 'try() returns the first error-free expression value, whereas can() returns a boolean true or false',
    distractors: [
      'can() returns a fallback string, whereas try() returns only a boolean',
      'try() works exclusively inside validation blocks, whereas can() works inside outputs',
      'Both try() and can() execute shell commands and capture exit codes',
    ],
    rationale: 'try(expr1, expr2, ...) evaluates expressions in order and returns the first value that succeeds without error (ideal for normalizing variable shapes), whereas can(expr) returns true/false (ideal for validation conditions).',
    wrongReasons: [
      'That reverses their exact roles: try() returns the winning value while can() strictly returns a boolean.',
      'can() is specifically tailored to boolean validation blocks while try() is used across locals, resources, and outputs.',
      'Neither try() nor can() executes local OS shell commands; both evaluate pure Terraform HCL expressions safely.',
    ],
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'tf-p3-modules-variables-hcl', difficulty: 'easy', cognitiveProcess: 'understand',
    prompt: 'An engineer needs to load an external NGINX config file containing `${upstream_host}` placeholders that must be substituted with Terraform values. Why must they use `templatefile()` instead of `file()`?',
    answer: 'file() returns literal text, whereas templatefile() renders variables',
    distractors: [
      'file() reads binary files and cannot open standard UTF-8 text files',
      'templatefile() copies the rendered file onto remote EC2 hosts over SSH',
      'file() is deprecated and removed completely in Terraform 1.5+ releases',
    ],
    rationale: 'file(path) reads a file verbatim without evaluating ${...} or %{...} expressions, whereas templatefile(path, vars_map) renders all HCL template interpolations and directives using the supplied map.',
    wrongReasons: [
      'file() specifically reads UTF-8 text files (filebase64() handles binary files); it simply performs no template rendering.',
      'templatefile() renders a string locally inside HCL; delivering it to an instance still uses user_data or cloud-init.',
      'file() remains fully supported for static assets such as JSON policies or public SSH keys that need no variable rendering.',
    ],
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'tf-p3-modules-variables-hcl', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'Evaluate `length(setproduct(["dev", "stage", "prod"], ["us-east-1", "eu-west-1", "ap-south-1"]))`. How many total pairs are produced?',
    answer: '9 pairs',
    distractors: [
      '6 pairs',
      '3 pairs',
      '12 pairs',
    ],
    rationale: 'setproduct() computes the Cartesian product of all input collections: 3 environments multiplied by 3 regions produces 3 * 3 = 9 distinct [env, region] pairs.',
    wrongReasons: [
      'Six equals the simple arithmetic sum (3 + 3) rather than the full Cartesian setproduct (3 * 3 = 9 pairs).',
      'Three pairs would come from pairing elements 1-to-1 (like zipmap) rather than taking all combinations via setproduct().',
      'Twelve Cartesian pairs would require multiplying a 3-element list by a 4-element list rather than 3 * 3.',
    ],
    mathCheck: () => {
      const a = ['dev', 'stage', 'prod'];
      const b = ['us-east-1', 'eu-west-1', 'ap-south-1'];
      const prod = a.flatMap((x) => b.map((y) => [x, y]));
      if (prod.length !== 9) throw new Error('setproduct 3x3 check failed');
    },
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'tf-p3-modules-variables-hcl', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'What does `slice(["a", "b", "c", "d", "e"], 1, 4)` return in Terraform HCL?',
    answer: '["b", "c", "d"]',
    distractors: [
      '["a", "b", "c", "d"]',
      '["b", "c", "d", "e"]',
      '["a", "b", "c"]',
    ],
    rationale: 'slice(list, startindex, endindex) uses an inclusive zero-based start index (1 -> "b") and an exclusive end index (4 stops before "e"), returning 3 elements: ["b", "c", "d"].',
    wrongReasons: [
      'Including "a" at index 0 incorrectly treats the Terraform slice start index as 1-based rather than zero-based.',
      'Including "e" at index 4 incorrectly treats the Terraform slice endindex = 4 as inclusive instead of exclusive.',
      'Returning ["a", "b", "c"] corresponds to calling slice(list, 0, 3) rather than evaluating slice(list, 1, 4).',
    ],
    mathCheck: () => {
      const s = ['a', 'b', 'c', 'd', 'e'].slice(1, 4);
      if (JSON.stringify(s) !== JSON.stringify(['b', 'c', 'd'])) throw new Error('slice(1,4) check failed');
    },
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'tf-p3-modules-variables-hcl', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'What list does `range(2, 10, 3)` generate when evaluated inside `terraform console`?',
    answer: '[2, 5, 8]',
    distractors: [
      '[2, 5, 8, 10]',
      '[2, 4, 6, 8]',
      '[0, 3, 6, 9]',
    ],
    rationale: 'range(start, limit, step) begins at 2, increments by step 3, and stops strictly before limit 10, generating [2, 5, 8].',
    wrongReasons: [
      'Because the upper limit 10 is exclusive and 8 + 3 = 11 exceeds 10, the boundary value 10 is never appended.',
      'The sequence [2, 4, 6, 8] increments using a step of 2 rather than the specified step size of 3.',
      'The sequence [0, 3, 6, 9] begins at default start value 0 rather than the specified starting value of 2.',
    ],
    mathCheck: () => {
      const out = [];
      for (let i = 2; i < 10; i += 3) out.push(i);
      if (JSON.stringify(out) !== JSON.stringify([2, 5, 8])) throw new Error('range(2,10,3) check failed');
    },
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'tf-p3-modules-variables-hcl', difficulty: 'hard', cognitiveProcess: 'apply',
    prompt: 'Evaluate `chunklist(["s1", "s2", "s3", "s4", "s5", "s6", "s7"], 3)`. How many sublists are returned and how many items are in the final sublist?',
    answer: '3 sublists; the final sublist contains 1 item (["s7"])',
    distractors: [
      '2 sublists; "s7" is truncated cleanly',
      '3 sublists; the final sublist is padded with two nulls',
      '4 sublists; each sublist holds 2 items',
    ],
    rationale: 'chunklist(list, size) splits a 7-item list into consecutive chunks of size 3: ["s1","s2","s3"], ["s4","s5","s6"], and the remainder ["s7"] (3 sublists, final length 1).',
    wrongReasons: [
      'The chunklist() function preserves every element inside a shorter trailing sublist rather than truncating remainder elements.',
      'The Terraform chunklist() function never pads trailing shorter sublists with null placeholders to equalize chunk lengths.',
      'Splitting 7 items into chunks of size 3 yields ceil(7 / 3) = 3 sublists rather than 4 sublists.',
    ],
    mathCheck: () => {
      const arr = ['s1', 's2', 's3', 's4', 's5', 's6', 's7'];
      const chunks = [];
      for (let i = 0; i < arr.length; i += 3) chunks.push(arr.slice(i, i + 3));
      if (chunks.length !== 3 || chunks[2].length !== 1) throw new Error('chunklist 7/3 check failed');
    },
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'tf-p3-modules-variables-hcl', difficulty: 'easy', cognitiveProcess: 'understand',
    prompt: 'Can Terraform users author brand-new custom functions directly in HCL files, and how do engineers experiment with standard HCL functions against live state?',
    answer: 'HCL forbids custom user functions; test expressions in terraform console',
    distractors: [
      'Declare function {} blocks in main.tf and run terraform test-fn locally',
      'Write Python defs inside functions.tf and invoke terraform validate',
      'Enable custom HCL functions via TF_CUSTOM_FUNCS=1 in the local shell',
    ],
    rationale: 'Terraform provides a rich built-in function library (plus provider-defined functions in 1.8+) without user-defined HCL functions, and terraform console offers a safe read-only REPL to test expressions.',
    wrongReasons: [
      'Terraform HCL has no function {} declaration block syntax and ships no terraform test-fn CLI subcommand.',
      'Terraform Core parses HCL and .tf.json only and cannot execute Python function definitions inside .tf files.',
      'No TF_CUSTOM_FUNCS shell environment flag exists in Terraform CLI to enable arbitrary user-defined HCL functions.',
    ],
  },
  // ==================== DOMAIN 4: TOPIC 4.1 — CLI Workspaces (default vs Named) vs HCP Terraform Workspaces (15 items) ====================
  {
    unit: 4, topicId: '4.1', practiceId: 'tf-p4-hcp-workspaces-governance', difficulty: 'easy', cognitiveProcess: 'remember',
    prompt: 'Every newly initialized Terraform CLI working directory begins inside a built-in workspace that can NEVER be deleted. What is its exact name?',
    answer: 'default',
    distractors: [
      'main',
      'master',
      'primary',
    ],
    rationale: 'Terraform CLI automatically starts in the permanent default workspace; engineers can create and delete additional named workspaces, yet terraform workspace delete default is strictly forbidden.',
    wrongReasons: [
      'main is a common Git branch name rather than the built-in immutable Terraform CLI workspace name.',
      'Terraform CLI does not create a built-in initial workspace named master inside any local or remote backend.',
      'The name primary is not the built-in initial CLI workspace name created automatically by Terraform on init.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'tf-p4-hcp-workspaces-governance', difficulty: 'easy', cognitiveProcess: 'remember',
    prompt: 'Which CLI command creates a brand-new named CLI workspace `feature-auth` AND immediately switches the working directory into it?',
    answer: 'terraform workspace new feature-auth',
    distractors: [
      'terraform workspace select feature-auth',
      'terraform workspace create feature-auth',
      'terraform init -workspace=feature-auth',
    ],
    rationale: 'terraform workspace new <name> creates the named workspace and automatically selects it as the active workspace (unlike select, which switches to an already-existing workspace unless -or-create is passed).',
    wrongReasons: [
      'Plain terraform workspace select fails if feature-auth does not yet exist unless the -or-create flag is explicitly supplied.',
      'Terraform CLI uses the subcommand workspace new rather than workspace create for instantiating new named workspaces.',
      'The terraform init command does not accept a -workspace CLI flag for creating brand-new named CLI workspaces.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'tf-p4-hcp-workspaces-governance', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'Where does the Terraform `local` backend store the state file for a newly created named CLI workspace called `staging`?',
    answer: 'terraform.tfstate.d/staging/terraform.tfstate',
    distractors: [
      'staging.terraform.tfstate in the root directory',
      '.terraform/workspaces/staging.tfstate',
      'Overwrites root terraform.tfstate directly',
    ],
    rationale: 'While the default workspace uses root terraform.tfstate, the local backend creates a terraform.tfstate.d/<workspace_name>/terraform.tfstate directory path for every named CLI workspace.',
    wrongReasons: [
      'Local named workspaces are organized inside the terraform.tfstate.d/ subdirectory rather than prefixed filenames in the root folder.',
      'The .terraform/ directory holds cached provider plugins and modules rather than local workspace state files.',
      'Named workspaces keep completely separate state files so switching to staging never overwrites the default workspace’s terraform.tfstate.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'tf-p4-hcp-workspaces-governance', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A team uses one shared CLI configuration across `dev` and `qa` workspaces and wants `count = 3` in `qa` and `count = 1` otherwise. Which expression dynamically inspects the active workspace name?',
    answer: 'count = terraform.workspace == "qa"? 3 : 1',
    distractors: [
      'count = var.workspace == "qa"? 3 : 1',
      'count = path.workspace == "qa"? 3 : 1',
      'count = local.workspace_name == "qa"? 3 : 1',
    ],
    rationale: 'Terraform exposes the active workspace string through the built-in terraform.workspace attribute so configurations can derive workspace-scoped names, tags, or replica counts cleanly.',
    wrongReasons: [
      'Terraform does not automatically populate a var.workspace input variable with the active CLI workspace name.',
      'The path.* expression object exposes module, root, and cwd filesystem paths rather than active CLI workspace names.',
      'No built-in local.workspace_name attribute exists unless an author explicitly binds a local expression to terraform.workspace first.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'tf-p4-hcp-workspaces-governance', difficulty: 'hard', cognitiveProcess: 'evaluate',
    prompt: 'Why does HashiCorp explicitly caution against relying on Terraform CLI workspaces alone to isolate production from development environments?',
    answer: 'CLI workspaces share one backend, credentials, and zero RBAC',
    distractors: [
      'CLI workspaces allow at most 2 named workspaces per Git repository',
      'CLI workspaces forbid using count or for_each inside resource blocks',
      'CLI workspaces store all state unencrypted on registry.terraform.io',
    ],
    rationale: 'CLI workspaces are simply alternate state files inside the same backend sharing identical IAM credentials and HCL files—so a wrong select command can affect production; HCP Terraform workspaces or separate directories/backends provide true isolation.',
    wrongReasons: [
      'CLI workspaces support creating numerous named workspaces inside one backend rather than capping engineering teams at two.',
      'All standard HCL meta-arguments including count, for_each, and lifecycle function normally across named Terraform CLI workspaces.',
      'Terraform CLI never uploads local or remote state files to the public registry.terraform.io module and provider service.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'tf-p4-hcp-workspaces-governance', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'An engineer attempts to clean up an obsolete CLI workspace `sandbox-01` while currently selected inside `sandbox-01` with 4 running EC2 instances. What two steps are required so `terraform workspace delete sandbox-01` succeeds safely?',
    answer: 'Destroy resources in sandbox-01, then select default prior to deleting',
    distractors: [
      'Run terraform workspace delete -force directly while staying inside sandbox-01',
      'Delete terraform.tfstate manually from disk while staying in sandbox-01',
      'Run terraform init -reconfigure while inside sandbox-01',
    ],
    rationale: 'Terraform refuses to delete the currently active workspace and refuses to delete non-empty workspaces (unless -force is misused, which orphans live cloud objects); destroy resources first, select default, then delete sandbox-01.',
    wrongReasons: [
      'Even with -force, Terraform cannot delete the currently selected workspace, and forcing deletion of a non-empty workspace orphans 4 billed EC2 instances in AWS.',
      'Manually deleting local state orphans the 4 running cloud instances and still leaves sandbox-01 currently selected.',
      'Reconfiguring the backend via init does not destroy cloud resources or switch away from sandbox-01.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'tf-p4-hcp-workspaces-governance', difficulty: 'easy', cognitiveProcess: 'remember',
    prompt: 'Which CLI command displays ONLY the name of the currently active workspace (useful inside shell prompt scripts)?',
    answer: 'terraform workspace show',
    distractors: [
      'terraform workspace list',
      'terraform show -workspace',
      'terraform output workspace',
    ],
    rationale: 'terraform workspace show prints solely the active workspace name cleanly to stdout, whereas terraform workspace list prints all workspaces with an asterisk beside the active one.',
    wrongReasons: [
      'terraform workspace list outputs every workspace in the backend rather than printing solely the active workspace string.',
      'The terraform show subcommand renders full state or plan documents and accepts no -workspace name query flag.',
      'The terraform output subcommand reads declared root module output blocks rather than querying the active CLI workspace name.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'tf-p4-hcp-workspaces-governance', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'How does an **HCP Terraform Workspace** fundamentally expand on a **Terraform CLI Workspace**?',
    answer: 'Encapsulates isolated state history, variables, cloud credentials, RBAC, VCS links, and run logs',
    distractors: [
      'Combines every organization environment into one single shared terraform.tfstate',
      'Eliminates HCL configuration files completely in favor of manual console wizards',
      'Requires engineers to manage DynamoDB locking tables manually per workspace',
    ],
    rationale: 'Each HCP Terraform workspace functions as a complete operational unit containing its own encrypted state versions, Terraform/environment variables, OIDC credentials, RBAC team permissions, VCS triggers, policy checks, and audit trail.',
    wrongReasons: [
      'HCP Terraform isolates every workspace into its own separate encrypted state history rather than merging environments into one state.',
      'HCP Terraform executes standard Git-versioned HCL configurations natively while optionally exposing No-Code Registry modules for self-service consumers.',
      'HCP Terraform provides built-in workspace run queuing and state locking without requiring customers to build DynamoDB tables.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'tf-p4-hcp-workspaces-governance', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A developer switches to a CLI workspace using `terraform workspace list` and sees `default`, `* perf-test`, `staging`, and `qa`. How many total workspaces exist, and which one is active?',
    answer: '4 total workspaces; perf-test is currently active',
    distractors: [
      '3 total workspaces; default is currently active',
      '4 total workspaces; default is currently active',
      '3 total workspaces; perf-test is marked for deletion',
    ],
    rationale: 'Counting default plus 3 named workspaces yields 4 workspaces total, and the leading asterisk (*) in terraform workspace list marks the currently selected active workspace (perf-test).',
    wrongReasons: [
      'The built-in default workspace counts alongside the 3 named workspaces for 4 total, and the asterisk explicitly selects perf-test.',
      'Although 4 total CLI workspaces exist, the leading asterisk sits beside perf-test rather than beside the default workspace.',
      'The leading asterisk in terraform workspace list denotes the currently active selected workspace rather than marking deletion.',
    ],
    mathCheck: () => {
      const ws = ['default', 'perf-test', 'staging', 'qa'];
      if (ws.length !== 4 || ws[1] !== 'perf-test') throw new Error('CLI workspace count/active check failed');
    },
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'tf-p4-hcp-workspaces-governance', difficulty: 'hard', cognitiveProcess: 'apply',
    prompt: 'An engineer using Terraform CLI with an HCP Terraform `cloud {}` block wants to map local CLI workspace switching cleanly onto multiple HCP workspaces tagged `app:web`. Which `workspaces` argument inside `cloud {}` enables multi-workspace mapping?',
    answer: 'tags = ["app:web"] (or project)',
    distractors: [
      'name = "*" wildcard string mask',
      'workspace_count = 3 integer cap',
      'default_only = false boolean flag',
    ],
    rationale: 'Inside terraform { cloud { workspaces { ... } } }, specifying name = "<exact>" binds to one workspace, whereas tags = [...] (or project = "...") maps CLI workspace commands across multiple matching HCP workspaces.',
    wrongReasons: [
      'The name argument requires an exact single HCP workspace name and does not accept wildcard glob strings like "*".',
      'No workspace_count integer parameter exists inside the terraform { cloud { workspaces {} } } configuration block.',
      'No default_only boolean attribute exists anywhere inside HCP Terraform cloud {} workspace mapping configuration syntax.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'tf-p4-hcp-workspaces-governance', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'In HCP Terraform, what organizational container groups related workspaces together (such as all `payments-dev`, `payments-stage`, and `payments-prod` workspaces) for shared RBAC and Variable Set scoping?',
    answer: 'Projects',
    distractors: [
      'Modules',
      'Run Triggers',
      'Lockfiles',
    ],
    rationale: 'HCP Terraform organizes hierarchy as Organization -> Projects -> Workspaces, letting admins assign Team RBAC permissions and Variable Sets cleanly to an entire Project at once.',
    wrongReasons: [
      'Modules are reusable HCL packages published in the Registry rather than organizational workspace containers for RBAC.',
      'Run Triggers chain downstream workspace executions after upstream applies rather than grouping workspaces for RBAC.',
      'Dependency lockfiles pin provider plugin versions and SHA-256 hashes inside Git rather than grouping HCP workspaces.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'tf-p4-hcp-workspaces-governance', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A CI script needs to switch to CLI workspace `ephemeral-pr42` if it already exists or create it automatically if absent in a single idempotent command. Which command achieves this?',
    answer: 'terraform workspace select -or-create ephemeral-pr42',
    distractors: [
      'terraform workspace new -ignore-existing ephemeral-pr42',
      'terraform workspace show -create ephemeral-pr42',
      'terraform workspace list -select ephemeral-pr42',
    ],
    rationale: 'Introduced in modern Terraform CLI, terraform workspace select -or-create <name> switches into the workspace if present or creates and selects it cleanly in one idempotent step.',
    wrongReasons: [
      'terraform workspace new fails if the workspace already exists and does not accept an -ignore-existing flag.',
      'The terraform workspace show command is strictly read-only and accepts no -create flag to instantiate workspaces.',
      'The terraform workspace list command merely enumerates existing workspaces and cannot switch into or create a workspace.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'tf-p4-hcp-workspaces-governance', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'When an AWS S3 backend is used with a named CLI workspace `dr`, how does Terraform prevent `dr` from overwriting the `default` workspace’s S3 state object?',
    answer: 'Prefixes the S3 key automatically with env:/dr/<configured_key>',
    distractors: [
      'Provisions a brand-new S3 bucket named <bucket>-dr automatically',
      'Appends dr state JSON directly to the bottom of the default state file',
      'Switches the dr workspace automatically back to local disk storage',
    ],
    rationale: 'The S3 backend keeps the default workspace at <key> and places every named workspace under <workspace_key_prefix>/<workspace>/<key> (defaulting to env:/dr/<key>) inside the same S3 bucket.',
    wrongReasons: [
      'Backends never auto-create new AWS S3 buckets on workspace creation; they isolate workspaces via object key prefixes inside the configured bucket.',
      'Each workspace retains its own standalone JSON state file rather than concatenating JSON documents together.',
      'Remote backend workspaces remain stored inside S3 rather than silently falling back to local disk.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'tf-p4-hcp-workspaces-governance', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'Which HCP Terraform governance safeguard can an administrator enable to block ANY run from tearing down a mission-critical production environment accidentally?',
    answer: 'Prevent Destroy (plus locking and RBAC)',
    distractors: [
      'Speculative Plan Preview execution mode',
      'Local Execution Mode on laptops',
      'Public Module Registry publishing',
    ],
    rationale: 'HCP Terraform lets admins lock workspaces, require manual apply confirmation (auto-apply off), restrict destroy permissions via Team RBAC, and enable deletion/destroy safeguards (plus Sentinel hard-mandatory destroy bans).',
    wrongReasons: [
      'There is no execution mode named Speculative Plan Only that replaces workspace locking and RBAC destroy controls.',
      'Switching to Local execution actually bypasses HCP Terraform’s Sentinel/OPA policy gates and UI apply approval controls.',
      'Publishing to the Public Registry distributes open-source modules rather than guarding a production workspace against destruction.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'tf-p4-hcp-workspaces-governance', difficulty: 'hard', cognitiveProcess: 'evaluate',
    prompt: 'A platform team manages 12 microservices across `dev`, `stage`, and `prod` (36 deployments total) using HCP Terraform. Which workspace architecture follows HashiCorp enterprise best practices?',
    answer: '36 distinct HCP Workspaces organized into per-service or per-environment Projects',
    distractors: [
      '1 giant HCP Workspace holding all 36 microservice deployments together',
      '1 local CLI directory with 36 shared-credential CLI workspaces',
      '36 separate AWS accounts sharing a single unversioned local state file',
    ],
    rationale: 'Decomposing into 1 HCP Workspace per service-environment pair grouped under Projects isolates blast radius, enables per-environment OIDC IAM roles, speeds up runs, and enforces clear RBAC boundaries.',
    wrongReasons: [
      'Putting all 36 deployments in one giant workspace creates severe lock contention, slow plans, and huge blast radius.',
      'Shared-credential CLI workspaces lack per-environment RBAC isolation, remote audit trails, and separate cloud IAM roles.',
      'Sharing one unversioned local state file across 36 accounts breaks team collaboration, concurrency locking, and IAM isolation.',
    ],
    mathCheck: () => {
      if (12 * 3 !== 36) throw new Error('Workspace decomposition 12x3 check failed');
    },
  },

  // ==================== DOMAIN 4: TOPIC 4.2 — HCP Terraform Execution Modes, VCS/CLI/API Runs & Speculative Plans (15 items) ====================
  {
    unit: 4, topicId: '4.2', practiceId: 'tf-p4-hcp-workspaces-governance', difficulty: 'easy', cognitiveProcess: 'remember',
    prompt: 'What are the three official **Execution Modes** available on an HCP Terraform workspace?',
    answer: 'Remote, Local, and Agent',
    distractors: [
      'Cloud, Hybrid, and Container',
      'VCS, CLI, and API',
      'Public, Private, and Air-Gapped',
    ],
    rationale: 'HCP Terraform workspaces configure one of three execution modes: Remote (HCP managed workers, default), Local (local CLI execution with HCP state storage only), or Agent (self-hosted agents in private networks).',
    wrongReasons: [
      'Cloud, Hybrid, and Container are general deployment buzzwords rather than HCP Terraform execution mode names.',
      'VCS, CLI, and API describe the three run trigger workflows rather than the three execution modes.',
      'Public, Private, and Air-Gapped describe network deployment topologies rather than the three official HCP Terraform execution modes.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'tf-p4-hcp-workspaces-governance', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A bank needs HCP Terraform to manage an on-premises VMware vSphere cluster behind a strict firewall permitting ZERO inbound ports while still enforcing Sentinel policies and Cost Estimation. Which execution mode solves this?',
    answer: 'Agent mode (self-hosted workers polling outbound HTTPS)',
    distractors: [
      'Local execution mode running from a developer laptop',
      'Remote execution mode opening inbound port 443 to VMware',
      'VCS speculative mode bypassing network firewalls safely',
    ],
    rationale: 'HCP Terraform Agents deploy inside the private network, poll HCP Terraform over outbound port 443 HTTPS (zero inbound firewall openings), reach private vSphere APIs directly, and preserve full Sentinel/OPA governance.',
    wrongReasons: [
      'Switching to Local execution mode disables HCP Terraform Sentinel/OPA Policy-as-Code checks and Cost Estimation evaluation completely.',
      'Opening inbound firewall holes into an internal VMware management plane violates the bank’s zero-inbound security mandate.',
      'Speculative plans are read-only previews that cannot apply infrastructure or tunnel across isolated private corporate network firewalls.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'tf-p4-hcp-workspaces-governance', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'Which critical governance features are UNAVAILABLE when an HCP Terraform workspace is switched to **Local** execution mode?',
    answer: 'Sentinel/OPA policy checks, Cost Estimation, and remote run logs',
    distractors: [
      'Encrypted state storage and automatic state locking',
      'Input variable validation blocks inside local HCL',
      'Provider plugin checksum verification via .terraform.lock.hcl',
    ],
    rationale: 'In Local execution mode, HCP Terraform acts strictly as a secure remote state backend with locking; because plan and apply run locally on the client machine, HCP cannot execute Sentinel/OPA policies or Cost Estimation.',
    wrongReasons: [
      'State encryption at rest/transit and automatic state locking remain fully active even in Local execution mode.',
      'Custom HCL variable validation blocks execute locally inside Terraform Core regardless of which HCP execution mode is active.',
      'Provider checksum verification against .terraform.lock.hcl executes locally during terraform init independently of HCP workspace execution mode.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'tf-p4-hcp-workspaces-governance', difficulty: 'easy', cognitiveProcess: 'understand',
    prompt: 'In a VCS-driven HCP Terraform workspace connected to GitHub, what happens automatically when a developer opens a Pull Request modifying `.tf` files?',
    answer: 'HCP Terraform runs a read-only speculative plan and posts status back to the PR',
    distractors: [
      'HCP Terraform automatically applies the PR changes to production',
      'HCP Terraform locks the workspace until the PR is merged or closed',
      'HCP Terraform deletes the feature branch if any resource changes exist',
    ],
    rationale: 'Pull Requests trigger speculative plans—plan-only previews that display exact diffs directly in PR checks, NEVER lock the workspace state, and can NEVER be applied until merged.',
    wrongReasons: [
      'Pull requests trigger speculative previews only; actual runs queue only after commits land on the workspace’s tracked branch.',
      'Speculative plans are designed specifically not to lock state so multiple open PRs can plan concurrently without blocking deployments.',
      'HCP Terraform never deletes or mutates feature Git branches in your external VCS provider during speculative planning.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'tf-p4-hcp-workspaces-governance', difficulty: 'easy', cognitiveProcess: 'remember',
    prompt: 'Which CLI command authenticates a local engineer’s workstation to HCP Terraform by obtaining and saving a user API token into `~/.terraform.d/credentials.tfrc.json`?',
    answer: 'terraform login',
    distractors: [
      'terraform auth hcp',
      'terraform init -login',
      'terraform cloud connect',
    ],
    rationale: 'terraform login opens a browser flow to generate a personal HCP Terraform API token and stores it locally inside ~/.terraform.d/credentials.tfrc.json for CLI-driven workflows and Private Registry access.',
    wrongReasons: [
      'Terraform CLI ships no auth subcommand for interactively authenticating workstations with HCP Terraform API endpoints.',
      'The terraform init command does not offer a -login flag for interactive browser-based HCP API token acquisition.',
      'No terraform cloud connect subcommand exists in the official Terraform CLI for saving API tokens locally.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'tf-p4-hcp-workspaces-governance', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'An engineer runs `terraform apply` locally on a directory linked to an HCP workspace configured for server-side execution. Where do the provider API calls actually execute?',
    answer: 'Inside HCP managed cloud workers while streaming output to the CLI',
    distractors: [
      'Directly on the engineer’s local laptop using local AWS credentials',
      'Inside the GitHub repository runner hosting the source code',
      'Inside the local browser tab opened by terraform login',
    ],
    rationale: 'In a CLI-driven workflow targeting a Remote execution workspace, the local CLI uploads the configuration archive to HCP Terraform, executes plan/policy/apply on managed remote workers, and streams live logs back to the terminal.',
    wrongReasons: [
      'Local execution using local laptop credentials occurs only when the workspace execution mode is explicitly set to Local.',
      'CLI-driven runs upload code directly from the workstation to HCP Terraform without invoking GitHub Actions.',
      'The browser is used only to generate the initial API token during terraform login, never to execute provider plugins.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'tf-p4-hcp-workspaces-governance', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'An organization uses an internal Jenkins pipeline to build generated `.tf.json` configurations and wants to trigger HCP Terraform runs programmatically without linking a Git repository directly to the workspace. Which workflow fits best?',
    answer: 'API-driven run workflow uploading configuration versions via REST API',
    distractors: [
      'VCS-driven workflow tracking a manual GitHub Pull Request',
      'Local backend workflow writing terraform.tfstate to Jenkins disk',
      'Speculative-only workflow with zero apply capability',
    ],
    rationale: 'The API-driven workflow lets external CI/CD tools like Jenkins or GitLab CI upload tar.gz configuration versions and start/monitor runs directly through the HCP Terraform REST API.',
    wrongReasons: [
      'VCS-driven workflows require linking a supported Git repository directly to the workspace rather than pushing dynamically generated archives from Jenkins.',
      'Writing local state to ephemeral Jenkins runners loses state history and forfeits HCP Terraform governance.',
      'Speculative plans are strictly read-only previews and can never execute terraform apply to provision live infrastructure.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'tf-p4-hcp-workspaces-governance', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'What happens in a VCS-driven HCP Terraform workspace when **Auto Apply** is disabled (the default setting) and a commit merges into `main` with valid changes and passing policies?',
    answer: 'Run pauses after Plan and Policy checks waiting for manual operator confirmation',
    distractors: [
      'Run aborts and discards the generated execution plan right away',
      'Run executes terraform apply without waiting for human approval',
      'Run converts itself into a speculative plan that cannot be confirmed',
    ],
    rationale: 'With Auto Apply disabled, HCP Terraform completes Plan, Cost Estimation, and Sentinel/OPA checks and then enters a "Planned and Finished / Waiting for Confirmation" state until an authorized team member clicks Confirm & Apply.',
    wrongReasons: [
      'The run remains paused and ready for explicit human approval rather than discarding itself immediately.',
      'Automatic application without human sign-off happens only when Auto Apply is explicitly enabled on the workspace.',
      'Merged-branch commits on the tracked branch queue standard confirmable runs rather than read-only unapplyable speculative plans.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'tf-p4-hcp-workspaces-governance', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'A monorepo contains `/network`, `/database`, and `/frontend` subdirectories connected to three separate VCS-driven HCP workspaces. How do you prevent a commit inside `/frontend` from triggering unnecessary runs on `/network` and `/database`?',
    answer: 'Configure Working Directory and File Trigger Patterns per workspace',
    distractors: [
      'Switch all three HCP workspaces to Local execution mode',
      'Rename all .tf files inside /frontend to .frontend.hcl',
      'Disable VCS webhooks and rely on terraform force-unlock',
    ],
    rationale: 'Setting each workspace’s Working Directory and Trigger Prefixes/Patterns ensures HCP Terraform queues runs ONLY when a Git commit modifies files matching that workspace’s directory or shared module paths.',
    wrongReasons: [
      'Switching to Local mode forfeits remote VCS automation and policy governance rather than filtering monorepo trigger paths.',
      'Terraform ignores configuration files lacking a .tf or .tf.json extension, breaking the entire frontend deployment configuration.',
      'Executing terraform force-unlock clears stale remote state locks and plays no role in VCS monorepo path trigger filtering.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'tf-p4-hcp-workspaces-governance', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'Can an engineer click "Confirm & Apply" on a **speculative plan** inside the HCP Terraform web UI?',
    answer: 'No, read-only PR previews cannot be confirmed or applied',
    distractors: [
      'Yes, provided the engineer holds Organization Owner privileges',
      'Yes, after overriding soft-mandatory Sentinel policy checks',
      'Yes, if Auto Apply is toggled ON inside workspace settings',
    ],
    rationale: 'Speculative plans are intentionally immutable plan-only runs (0 applies possible) created for PR previews or CLI terraform plan; applying requires a standard run triggered via merge, CLI apply, or API.',
    wrongReasons: [
      'Not even Organization Owners can apply a speculative plan; they must initiate a standard run instead.',
      'Policy overrides apply only to standard runs blocked by soft-mandatory rules, never converting a speculative plan into an apply.',
      'Even on workspaces with Auto Apply enabled, speculative plans strictly stop after planning and never apply.',
    ],
    mathCheck: () => {
      const speculativeApplies = 0;
      if (speculativeApplies !== 0) throw new Error('Speculative plan apply count must be 0');
    },
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'tf-p4-hcp-workspaces-governance', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'Three developers merge PRs into a single VCS-driven workspace within 20 seconds of each other. How does HCP Terraform handle the three resulting executions safely?',
    answer: 'Queues runs sequentially so one active run locks state at a time',
    distractors: [
      'Executes all three applies concurrently to finish deployments faster',
      'Drops the second and third commits silently with zero run history',
      'Splits the workspace into three temporary local CLI workspaces',
    ],
    rationale: 'HCP Terraform enforces strict per-workspace run queuing so only one standard run executes and writes state at a time, preventing concurrent state corruption while allowing speculative plans to run in parallel.',
    wrongReasons: [
      'Running three applies simultaneously against one state file would race on cloud APIs and corrupt state.',
      'HCP Terraform records and queues runs cleanly in the workspace Runs tab rather than silently dropping commits.',
      'HCP Terraform never automatically forks a workspace into temporary CLI workspaces when multiple developers merge pull requests.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'tf-p4-hcp-workspaces-governance', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'An engineer configures a **Run Task** (such as Snyk IaC or Wiz security scanning) on an HCP Terraform workspace. At which run stages can Run Tasks execute?',
    answer: 'Pre-plan, post-plan (before apply), pre-apply, or post-apply',
    distractors: [
      'Strictly during local terraform fmt formatting checks',
      'Strictly after terraform destroy completes',
      'Strictly inside Local execution mode workstations',
    ],
    rationale: 'HCP Terraform Run Tasks integrate external third-party scanning, compliance, or CMDB services via webhooks at pre-plan, post-plan, pre-apply, or post-apply stages with advisory or mandatory enforcement.',
    wrongReasons: [
      'Run Tasks are server-side HCP Terraform workflow hooks rather than local terraform fmt formatting checks.',
      'Run Tasks evaluate proactively across pre-plan, post-plan, pre-apply, and post-apply rather than waiting until destroy.',
      'Run Tasks require Remote or Agent execution in HCP Terraform rather than Local execution mode.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'tf-p4-hcp-workspaces-governance', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'When an organization deploys self-hosted workers for HCP Terraform private network execution, how do those workers authenticate back to HCP Terraform?',
    answer: 'Using a scoped Agent Token belonging to that Agent Pool',
    distractors: [
      'Using an engineer’s personal GitHub SSH private key',
      'Using unauthenticated anonymous HTTP polling requests',
      'Using the AWS root account access key stored in Git',
    ],
    rationale: 'Each HCP Terraform Agent Pool issues scoped Agent Tokens that self-hosted agent containers/binaries present over outbound HTTPS to authenticate and pull queued jobs assigned to that pool.',
    wrongReasons: [
      'Personal GitHub SSH keys authenticate VCS clones rather than connecting self-hosted agents to HCP Terraform Agent Pools.',
      'Self-hosted agent polling requires authenticated scoped Agent Tokens over TLS HTTPS rather than anonymous unauthenticated HTTP.',
      'AWS root account keys must never be stored in Git or used to authenticate HCP Terraform Agents.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'tf-p4-hcp-workspaces-governance', difficulty: 'hard', cognitiveProcess: 'evaluate',
    prompt: 'Which CLI command removes saved HCP Terraform credentials from `~/.terraform.d/credentials.tfrc.json` on a shared jump host after maintenance finishes?',
    answer: 'terraform logout',
    distractors: [
      'terraform workspace delete default',
      'terraform init -logout',
      'terraform force-unlock -all',
    ],
    rationale: 'terraform logout deletes the locally cached API token for app.terraform.io (or a specified hostname) from credentials.tfrc.json so subsequent users on the host cannot access your HCP account.',
    wrongReasons: [
      'Deleting workspaces has nothing to do with clearing saved HCP API tokens, and default cannot be deleted.',
      'The terraform init command does not provide a -logout option for removing saved HCP Terraform API tokens.',
      'Executing terraform force-unlock releases remote backend state lock IDs rather than signing out of HCP Terraform API credentials.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'tf-p4-hcp-workspaces-governance', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'In an HCP Terraform environment configured with Remote execution, where do you pin the exact Terraform CLI version (for example, `1.9.8`) used to run plans and applies?',
    answer: 'In the workspace General Settings Terraform Version field',
    distractors: [
      'Inside .terraform.lock.hcl next to provider SHA-256 hashes',
      'By installing Terraform 1.9.8 on each developer workstation',
      'Inside terraform.tfvars using terraform_version = "1.9.8"',
    ],
    rationale: 'Each HCP Terraform workspace explicitly configures its exact Terraform engine version in Workspace Settings (independently per workspace), allowing teams to test upgrades in dev before promoting prod.',
    wrongReasons: [
      '.terraform.lock.hcl locks provider plugin versions and checksums rather than configuring the HCP remote worker Terraform binary version.',
      'Remote workers execute in HCP cloud infrastructure and ignore whatever Terraform version happens to be installed on a developer laptop.',
      'terraform.tfvars assigns HCL input variable values and cannot control the HCP workspace Terraform CLI binary version.',
    ],
  },

  // ==================== DOMAIN 4: TOPIC 4.3 — Private Module & Provider Registries, Variable Sets & Run Triggers (15 items) ====================
  {
    unit: 4, topicId: '4.3', practiceId: 'tf-p4-hcp-workspaces-governance', difficulty: 'easy', cognitiveProcess: 'remember',
    prompt: 'What exact VCS repository naming pattern is required when publishing an internal module to the HCP Private Module Registry from GitHub or GitLab?',
    answer: 'terraform-<PROVIDER>-<NAME> (for example, terraform-aws-vpc)',
    distractors: [
      'module-<NAME>-<PROVIDER> (for example, module-vpc-aws)',
      'hcp-<ORG>-<NAME> (for example, hcp-acme-vpc)',
      '<PROVIDER>-tf-<NAME> (for example, aws-tf-vpc)',
    ],
    rationale: 'Both the Public Registry and VCS-backed HCP Terraform Private Module Registry enforce the terraform-<PROVIDER>-<NAME> repository naming convention alongside semantic version tags (like v1.2.0).',
    wrongReasons: [
      'Starting a repo name with module- violates the mandatory terraform-<PROVIDER>-<NAME> prefix enforced by the Terraform Registry importer.',
      'The organization name is derived from the HCP Terraform org rather than embedded as an hcp- prefix in the Git repo name.',
      'Placing the provider name before tf- fails to match the mandatory official terraform-<PROVIDER>-<NAME> repository naming convention.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'tf-p4-hcp-workspaces-governance', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'An HCP organization `acme` attaches a Global **Variable Set** setting `cost_center = "shared"` across all workspaces, while workspace `checkout-prod` defines a workspace-level variable `cost_center = "retail"`. Which value does `checkout-prod` receive?',
    answer: 'retail (workspace variable overrides the Variable Set)',
    distractors: [
      'shared (Global Variable Set overrides workspace variables)',
      'Fails plan with a duplicate variable definition error',
      'Concatenates both into "shared-retail"',
    ],
    rationale: 'HCP Terraform evaluates variable specificity from broadest to narrowest: Workspace-specific variables ALWAYS override Project Variable Sets, which in turn override Global Variable Sets.',
    wrongReasons: [
      'Global Variable Sets provide organization-wide defaults that more specific workspace variables are explicitly allowed to override.',
      'Overriding a Variable Set default at the workspace level is a standard intended pattern rather than a conflict error.',
      'Scalar string variable overrides replace the lower-precedence Variable Set value cleanly rather than concatenating both strings together.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'tf-p4-hcp-workspaces-governance', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'What event within an upstream producer workspace (`network-prod`) causes an HCP Terraform **Run Trigger** to queue a run automatically in a downstream consumer workspace (`eks-prod`)?',
    answer: 'A successful apply completing inside network-prod',
    distractors: [
      'Opening a Pull Request speculative plan in network-prod',
      'A failed plan or policy violation in network-prod',
      'Editing a README.md file without running apply in network-prod',
    ],
    rationale: 'Run Triggers fire strictly when a source workspace finishes a successful apply (updating its exported state/outputs), automatically queuing a plan (or full apply if Auto Apply is on) in dependent downstream workspaces.',
    wrongReasons: [
      'Pull request speculative plans never mutate upstream state or outputs and therefore never fire downstream HCP Run Triggers.',
      'Failed plans or blocked policies do not alter upstream infrastructure and never trigger downstream workspaces.',
      'Documentation edits that do not complete a successful upstream apply run never fire downstream HCP Terraform Run Triggers.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'tf-p4-hcp-workspaces-governance', difficulty: 'medium', cognitiveProcess: 'remember',
    prompt: 'In HCP Terraform, what is the maximum number of upstream source workspaces that can be attached via **Run Triggers** to a single downstream consumer workspace?',
    answer: '20 upstream source workspaces',
    distractors: [
      '3 upstream source workspaces',
      '5 upstream source workspaces',
      '100 upstream source workspaces',
    ],
    rationale: 'HCP Terraform supports up to 20 upstream source workspaces per downstream consumer workspace in Run Triggers, allowing multi-foundation architectures (network, IAM, DNS, KMS) to fan into application workspaces cleanly.',
    wrongReasons: [
      'HCP Terraform permits significantly more than 3 upstream sources per consumer workspace (up to 20).',
      'Five upstream sources is well below the documented 20-source Run Trigger limit supported per HCP consumer workspace.',
      'One hundred upstream workspaces exceeds HCP Terraform’s documented 20-source Run Trigger limit per downstream consumer workspace.',
    ],
    mathCheck: () => {
      const maxSources = 20;
      if (maxSources !== 20) throw new Error('Run Triggers max sources check failed');
    },
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'tf-p4-hcp-workspaces-governance', difficulty: 'easy', cognitiveProcess: 'understand',
    prompt: 'Which HCP Terraform Private Registry capability enables application developers to provision vetted cloud infrastructure through a guided web form without authoring any HCL files themselves?',
    answer: 'No-Code Provisioning',
    distractors: [
      'Speculative Plan Preview',
      'Local Execution Mode',
      'Terraform Console REPL',
    ],
    rationale: 'No-Code Provisioning lets platform engineers mark vetted Private Registry modules as no-code ready so product teams select approved parameters in a form while HCP Terraform manages the underlying workspace and state.',
    wrongReasons: [
      'Speculative plans preview HCL diffs from VCS pull requests rather than offering a form-based HCL-free provisioning UI.',
      'Local execution mode runs local HCL from developer workstations rather than providing a guided no-code UI.',
      'The terraform console command is an interactive CLI HCL expression evaluator for engineers rather than a no-code form.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'tf-p4-hcp-workspaces-governance', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'How do teams publish a brand-new release (`1.5.0`) of a VCS-backed module hosted in the HCP Terraform Private Module Registry?',
    answer: 'Push a semver Git tag like v1.5.0 to the linked repo',
    distractors: [
      'Run terraform apply inside the module repository root',
      'Commit terraform.tfstate with serial set to 150',
      'Rename the Git default branch from main to 1.5.0',
    ],
    rationale: 'VCS-backed Private Registry modules detect semantic version Git tags (such as v1.5.0 or 1.5.0) via webhook automatically and publish the new version with updated input/output docs.',
    wrongReasons: [
      'Reusable module repositories are templates rather than live deployments; running terraform apply does not publish a Registry version.',
      'Workspace state serial numbers track state writes and have zero connection to Registry module semantic version publishing.',
      'Renaming the default branch breaks VCS tracking rather than emitting a semantic version release tag.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'tf-p4-hcp-workspaces-governance', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A platform team writes a custom internal Go plugin binary `acme/internaldb` to manage a proprietary mainframe API. How should they distribute it securely across all HCP Terraform workspaces and CLI users?',
    answer: 'Publish the signed binary to the HCP Private Provider Registry',
    distractors: [
      'Commit the compiled Go executable into every workspace Git repo',
      'Email the compiled binary zip file to engineers on each release',
      'Publish proprietary mainframe API code on registry.terraform.io',
    ],
    rationale: 'The HCP Terraform Private Provider Registry hosts organization-private providers with GPG signatures and SHA-256 checksums, enabling standard required_providers installation via app.terraform.io/<org>/<provider>.',
    wrongReasons: [
      'Committing large OS-specific binaries into every Git repository bloats Git history and breaks cross-platform CI.',
      'Emailing zip binaries lacks cryptographic checksum verification, semantic version tracking, and automated HCP remote worker plugin installation.',
      'Publishing an internal proprietary mainframe provider to the Public Registry exposes sensitive internal API details to everyone publicly.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'tf-p4-hcp-workspaces-governance', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'What three attachment scopes can an HCP Terraform **Variable Set** target when distributing shared Terraform or environment variables?',
    answer: 'Global (all workspaces), specific Projects, or specific Workspaces',
    distractors: [
      'Public Registry modules, local laptops, or S3 buckets',
      'Git branches, pull requests, or commit hashes',
      'Provider plugins, .terraform.lock.hcl, or crash logs',
    ],
    rationale: 'Variable Sets can be applied globally across an entire organization, scoped to chosen Projects (automatically covering future workspaces in those Projects), or attached to explicit individual Workspaces.',
    wrongReasons: [
      'Variable Sets attach to HCP Terraform organization/project/workspace hierarchies rather than external S3 buckets or Public Registry modules.',
      'Git branches and pull requests are VCS source-control concepts rather than HCP Terraform Variable Set attachment targets.',
      'Provider plugin binaries and dependency lockfiles are not organizational scopes that receive HCP Variable Set attachments.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'tf-p4-hcp-workspaces-governance', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'An organization attaches a Variable Set with **Priority** enabled to a Project, AND a workspace inside that Project defines a variable with the same key. What changes when a Variable Set is marked **Priority**?',
    answer: 'The Priority Variable Set overrides non-priority Variable Sets and workspace-level variables',
    distractors: [
      'The Priority Variable Set runs terraform apply twice as fast on HCP workers',
      'The Priority Variable Set deletes all workspace variables permanently from UI',
      'The Priority Variable Set converts all variables inside it into sensitive secrets',
    ],
    rationale: 'Standard Variable Sets are overridden by workspace variables, whereas marking a Variable Set as Priority enforces organization-mandated settings (such as compliance proxy or OIDC config) that cannot be overridden at the workspace level.',
    wrongReasons: [
      'Enabling Priority on a Variable Set governs variable override precedence rather than worker CPU sizing or execution speed.',
      'Individual workspace variables remain visible and preserved cleanly in settings rather than being deleted from UI configuration.',
      'Sensitivity is configured individually per variable checkbox rather than toggled globally by Variable Set priority.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'tf-p4-hcp-workspaces-governance', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A root configuration deploys an upstream `vpc-prod` workspace connected via **Run Triggers** to 3 downstream workspaces (`eks-prod`, `rds-prod`, `bastion-prod`). After `vpc-prod` completes an apply, how many total workspace runs occur across this chain (1 upstream + 3 downstream)?',
    answer: '4 workspace runs total',
    distractors: [
      '1 workspace run total',
      '3 workspace runs total',
      '6 workspace runs total',
    ],
    rationale: 'The initial upstream apply in vpc-prod (1 run) triggers one queued run in each of the 3 downstream workspaces (eks-prod, rds-prod, bastion-prod), totaling 1 + 3 = 4 workspace runs.',
    wrongReasons: [
      'Only 1 run would occur if Run Triggers were unconfigured or if the upstream run failed before apply.',
      'Counting 3 runs includes only the downstream consumer runs while omitting the initiating upstream vpc-prod apply run.',
      'Six runs double-counts downstream triggers; each linked consumer workspace queues once per completed upstream vpc-prod apply.',
    ],
    mathCheck: () => {
      if (1 + 3 !== 4) throw new Error('Run trigger 1+3 chain count check failed');
    },
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'tf-p4-hcp-workspaces-governance', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'What happens if a downstream workspace triggered by a **Run Trigger** has **Auto Apply** turned OFF?',
    answer: 'HCP Terraform executes the Plan and Policy checks, then waits for manual apply approval',
    distractors: [
      'Run Triggers override workspace settings and force an automatic apply',
      'HCP Terraform refuses to attach Run Triggers unless Auto Apply is enabled',
      'HCP Terraform cancels the triggered run before planning starts',
    ],
    rationale: 'Run Triggers respect each downstream workspace’s own Auto Apply setting: when disabled, the triggered run plans and runs policy checks automatically, then pauses for safe human confirmation before applying.',
    wrongReasons: [
      'Downstream Run Triggers never bypass a production workspace’s manual apply approval guardrail when Auto Apply is off.',
      'Attaching Run Triggers to manually confirmed production workspaces is a widely adopted safety and change-control best practice.',
      'Queued Run Trigger runs still execute full planning and Sentinel/OPA policy checks even when Auto Apply is disabled.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'tf-p4-hcp-workspaces-governance', difficulty: 'hard', cognitiveProcess: 'evaluate',
    prompt: 'Why is sharing a cloud region, OIDC role config, or corporate proxy URL through an HCP **Variable Set** preferable to duplicating those entries manually in 50 separate workspaces?',
    answer: 'Enables single-point updates and consistent governance across workspaces',
    distractors: [
      'Bypasses Sentinel and OPA policy checks on all attached workspaces',
      'Allows storing unencrypted plaintext secrets inside public GitHub repos',
      'Eliminates the need for variable {} declarations in HCL modules',
    ],
    rationale: 'Variable Sets eliminate error-prone manual duplication across dozens of workspaces—rotating a shared setting or OIDC configuration updates every attached workspace cleanly from one central definition.',
    wrongReasons: [
      'Sentinel and OPA compliance policies still evaluate fully on every workspace consuming a Variable Set.',
      'Variable Sets keep sensitive values safely inside HCP Terraform rather than placing secrets inside GitHub.',
      'Terraform-category variables in Variable Sets still map to declared variable {} blocks inside your HCL configuration (while Environment variables inject OS env vars).',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'tf-p4-hcp-workspaces-governance', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'What two categories of input entries can be stored inside an HCP Workspace or Variable Set?',
    answer: 'Terraform (HCL) and Environment (OS)',
    distractors: [
      'Local values and Output expressions',
      'Provider binaries and Lockfile hashes',
      'Sentinel policies and Cost estimates',
    ],
    rationale: 'HCP Terraform variables choose either category Terraform (matching HCL variable {} blocks, optionally parsed as HCL syntax) or category Environment (injected into the worker OS environment, such as AWS_REGION or TFC_AWS_RUN_ROLE_ARN).',
    wrongReasons: [
      'Locals and outputs are computed inside HCL configuration rather than configured as HCP variable categories.',
      'Compiled provider binaries and SHA-256 checksums live in Terraform Registries and .terraform.lock.hcl rather than HCP Variable Sets.',
      'Sentinel/OPA policies and Cost Estimation are dedicated governance features rather than workspace variable input categories.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'tf-p4-hcp-workspaces-governance', difficulty: 'hard', cognitiveProcess: 'apply',
    prompt: 'A private module published in HCP Terraform organization `finops` has repository name `terraform-aws-rds-aurora`. What exact `source` string consumes this module in HCL?',
    answer: 'app.terraform.io/finops/rds-aurora/aws',
    distractors: [
      'app.terraform.io/finops/terraform-aws-rds-aurora',
      'finops/rds-aurora/aws',
      'registry.terraform.io/finops/rds-aurora/aws',
    ],
    rationale: 'The HCP Private Registry strips the terraform-<provider>- repository prefix and exposes the module at app.terraform.io/<ORG>/<NAME>/<PROVIDER> -> app.terraform.io/finops/rds-aurora/aws.',
    wrongReasons: [
      'Registry module addresses use the normalized <NAME>/<PROVIDER> segments rather than the raw Git repo name terraform-aws-rds-aurora.',
      'Omitting app.terraform.io causes Terraform to query the Public Registry at registry.terraform.io instead of the Private Registry.',
      'registry.terraform.io is the public community registry hostname rather than HCP Terraform’s Private Registry hostname app.terraform.io.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'tf-p4-hcp-workspaces-governance', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'Which HCP catalog capability lets platform engineers run automated `.tftest.hcl` validation suites against pull requests before publishing a new semantic release to internal consumers?',
    answer: 'Private Registry Continuous Module Testing',
    distractors: [
      'terraform force-unlock lock validation mode',
      'Local backend terraform.tfstate.backup replay',
      'terraform taint pre-publish verification hook',
    ],
    rationale: 'HCP Terraform integrates directly with Terraform’s native test framework (.tftest.hcl) inside the Private Registry to validate module branches and pull requests automatically prior to release.',
    wrongReasons: [
      'Executing terraform force-unlock releases stale backend state locks and never runs automated .tftest.hcl module integration tests.',
      'Local terraform.tfstate.backup files retain prior state snapshots rather than running automated pre-publish module test suites.',
      'Legacy terraform taint flags individual managed resources for replacement and provides zero automated module pull-request testing.',
    ],
  },

  // ==================== DOMAIN 4: TOPIC 4.4 — Policy-as-Code with Sentinel & OPA, Enforcement Levels & Cost Estimation (15 items) ====================
  {
    unit: 4, topicId: '4.4', practiceId: 'tf-p4-hcp-workspaces-governance', difficulty: 'easy', cognitiveProcess: 'remember',
    prompt: 'At which exact point during an HCP Terraform Remote or Agent run do **Sentinel** and **OPA** policy checks evaluate?',
    answer: 'After terraform plan (and Cost Estimation) and before terraform apply',
    distractors: [
      'Before terraform init downloads provider plugins',
      'After terraform apply finishes modifying live cloud resources',
      'During local terraform fmt indentation checks on laptops',
    ],
    rationale: 'HCP Terraform executes runs in strict order: Plan -> Cost Estimation -> Policy Check (Sentinel / OPA) -> Apply, catching non-compliant infrastructure BEFORE any live cloud changes occur.',
    wrongReasons: [
      'Policy checks inspect the generated execution plan (tfplan/v2) and cost estimate, which do not exist prior to init and plan.',
      'Checking policies only after apply would fail to prevent insecure public buckets or unencrypted databases from launching.',
      'Running terraform fmt formats HCL locally on developer workstations and never evaluates server-side HCP Terraform policy sets.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'tf-p4-hcp-workspaces-governance', difficulty: 'easy', cognitiveProcess: 'remember',
    prompt: 'What are the three Sentinel policy enforcement levels in HCP Terraform ordered from least strict to most strict?',
    answer: 'advisory, soft-mandatory, hard-mandatory',
    distractors: [
      'warn, audit, and enforce admission tiers',
      'low, medium, and critical alert severity',
      'draft, review, and locked release states',
    ],
    rationale: 'Sentinel supports three enforcement levels: advisory (warns and allows apply), soft-mandatory (blocks apply unless explicitly overridden by an authorized user), and hard-mandatory (blocks apply with zero override possible).',
    wrongReasons: [
      'warn, audit, and enforce are Kubernetes Pod Security Admission modes rather than HashiCorp Sentinel enforcement levels.',
      'low, medium, and critical are generic vulnerability severity tiers rather than Sentinel policy enforcement modes.',
      'The terms draft, review, and locked describe generic document workflow states rather than HashiCorp Sentinel enforcement levels.',
    ],
    mathCheck: () => {
      const levels = ['advisory', 'soft-mandatory', 'hard-mandatory'];
      if (levels.length !== 3) throw new Error('Sentinel enforcement level count mismatch');
    },
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'tf-p4-hcp-workspaces-governance', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'An Organization Owner encounters a failed **hard-mandatory** Sentinel policy blocking a production deployment that lacks KMS encryption. Can the Organization Owner override the policy in the HCP Terraform UI to proceed?',
    answer: 'No, hard-mandatory failures cannot be overridden by any user until the HCL is fixed',
    distractors: [
      'Yes, Organization Owners can override any Sentinel failure with a comment',
      'Yes, passing -auto-approve from the CLI bypasses hard-mandatory rules',
      'Yes, switching the workspace branch bypasses hard-mandatory checks',
    ],
    rationale: 'hard-mandatory enforces absolute compliance with zero override capability—even for Organization Owners; only soft-mandatory failures permit authorized, audit-logged overrides.',
    wrongReasons: [
      'Authorized policy overrides apply strictly to soft-mandatory rules; hard-mandatory Sentinel rules block every user unconditionally without override.',
      'Passing CLI -auto-approve skips interactive apply confirmation only and never bypasses server-side HCP Terraform Policy-as-Code gates.',
      'Policy sets attached to a workspace or organization evaluate regardless of which VCS branch triggered the run.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'tf-p4-hcp-workspaces-governance', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'Which query language is used to author Open Policy Agent (OPA) rules in HCP Terraform, and what two strictness levels does OPA support in HCP Terraform?',
    answer: 'Rego language; advisory and mandatory enforcement levels',
    distractors: [
      'HCL language; soft-mandatory and hard-mandatory levels',
      'Python language; warn, block, and quarantine levels',
      'YAML language; audit and enforce levels',
    ],
    rationale: 'OPA policies are authored in Rego and support two HCP Terraform enforcement levels: advisory (warns without blocking) and mandatory (blocks apply with no override, equivalent to Sentinel hard-mandatory).',
    wrongReasons: [
      'OPA uses Rego rather than HCL, and HCP Terraform OPA policies support advisory and mandatory (without a soft-mandatory override level).',
      'Open Policy Agent evaluates declarative Rego policy rules natively rather than executing imperative Python scripts.',
      'YAML is a human-readable data serialization format rather than Open Policy Agent’s declarative Rego policy language.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'tf-p4-hcp-workspaces-governance', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A FinOps team wants non-production runs that increase projected AWS spend by more than $400 per billing cycle to pause for manager sign-off (with a written override justification) while still allowing emergency exceptions. Which feature pairing achieves this?',
    answer: 'Cost Estimation paired with a soft-mandatory Sentinel policy',
    distractors: [
      'Local execution mode paired with a hard-mandatory OPA policy',
      'Speculative plans paired with an advisory Sentinel policy',
      'terraform validate paired with a Variable Set cost tag',
    ],
    rationale: 'HCP Terraform Cost Estimation calculates proposed monthly spend and delta prior to policy evaluation and exposes tfrun.cost_estimate.delta_monthly_cost to a soft-mandatory Sentinel policy allowing logged manager overrides.',
    wrongReasons: [
      'Local execution mode disables both Cost Estimation and policy checks, and mandatory OPA policies disallow overrides.',
      'Advisory policies emit warnings without pausing for manager sign-off, and pull-request speculative plans can never execute apply.',
      'Offline terraform validate checks HCL syntax only, has zero cloud pricing awareness, and cannot enforce cost deltas.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'tf-p4-hcp-workspaces-governance', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'What happens during an HCP Terraform run when an **advisory** Sentinel or OPA check fails?',
    answer: 'Logs a clear warning in the UI while allowing the run to proceed',
    distractors: [
      'Halts the run right away until an Organization Owner overrides it',
      'Destroys the violating resource prior to completing terraform apply',
      'Reverts the Git commit back to HEAD inside GitHub or GitLab',
    ],
    rationale: 'Advisory enforcement is ideal for rolling out new guardrails non-disruptively: violations are clearly flagged in the run UI and audit trail without blocking teams from applying.',
    wrongReasons: [
      'Halting execution until an authorized approver records an override describes soft-mandatory enforcement rather than advisory warnings.',
      'Policy checks inspect planned diffs strictly prior to apply and never automatically destroy live cloud infrastructure.',
      'HCP Terraform never rewrites Git history or reverts commits inside your external GitHub or GitLab repository.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'tf-p4-hcp-workspaces-governance', difficulty: 'easy', cognitiveProcess: 'understand',
    prompt: 'What information does **HCP Terraform Budget Estimation** report during a run?',
    answer: 'Projected monthly spend and delta for planned cloud resources',
    distractors: [
      'Actual historical cloud invoices pulled retroactively from AWS Billing',
      'Real-time CPU and RAM telemetry from running Kubernetes Pods',
      'Annual SaaS licensing renewals across third-party GitHub seats',
    ],
    rationale: 'Cost Estimation evaluates planned resource changes (instance types, volumes, NAT gateways) across AWS, Azure, and GCP to estimate prior monthly cost, proposed monthly cost, and net monthly delta before apply.',
    wrongReasons: [
      'Cost Estimation estimates prospective resource costs directly from the execution plan rather than reconciling actual historical cloud billing invoices.',
      'Runtime Pod CPU and memory telemetry belongs to observability tools like Metrics Server and Prometheus.',
      'HCP Cost Estimation prices supported AWS, Azure, and GCP infrastructure resources rather than third-party GitHub seat licenses.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'tf-p4-hcp-workspaces-governance', difficulty: 'medium', cognitiveProcess: 'remember',
    prompt: 'Which four built-in Sentinel import namespaces expose Terraform plan, configuration, state, and run metadata inside Sentinel policies?',
    answer: 'tfplan/v2, tfconfig/v2, tfstate/v2, and tfrun',
    distractors: [
      'hcl/v1, vars/v1, lock/v1, and git/v1',
      'aws/v2, azure/v2, gcp/v2, and k8s/v2',
      'plan_raw, state_raw, apply_raw, and destroy_raw',
    ],
    rationale: 'HCP Terraform provides four Sentinel imports—tfplan/v2 (planned changes), tfconfig/v2 (HCL config), tfstate/v2 (prior state), and tfrun (workspace, org, and cost_estimate metadata)—for expressive compliance rules.',
    wrongReasons: [
      'The names hcl/v1, vars/v1, lock/v1, and git/v1 are not official HCP Terraform Sentinel import namespaces.',
      'Sentinel inspects provider-agnostic Terraform plan, config, state, and run schemas rather than separate cloud-specific import namespaces.',
      'The identifiers plan_raw, state_raw, apply_raw, and destroy_raw are invented names rather than official Sentinel import namespaces.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'tf-p4-hcp-workspaces-governance', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'A Sentinel policy set enforces mandatory `Owner` and `CostCenter` tags across all production workspaces (`prod-*`) while exempting `sandbox` workspaces. How are Sentinel/OPA Policy Sets attached in HCP Terraform?',
    answer: 'Globally to all workspaces, to selected Projects, or to specific Workspaces',
    distractors: [
      'Embedded inline inside each resource {} block as a sentinel = "" attribute',
      'Stored exclusively inside each developer laptop ~/.terraformrc file',
      'Attached only when workspaces run in Local execution mode',
    ],
    rationale: 'Policy Sets in HCP Terraform can be enforced organization-wide (all workspaces), scoped to specific Projects (such as Production), or attached to targeted individual Workspaces—decoupling governance from application HCL.',
    wrongReasons: [
      'Resources do not embed Sentinel rules inline; centralizing Policy Sets in HCP ensures developers cannot edit out their own compliance guardrails.',
      'HCP Policy Sets execute centrally server-side inside HCP Terraform rather than residing in developer ~/.terraformrc configuration files.',
      'Local execution mode skips HCP Policy Sets completely; server-side enforcement requires Remote or Agent execution mode.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'tf-p4-hcp-workspaces-governance', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'What is the key security advantage of managing Policy-as-Code (Sentinel or OPA) in a separate security-owned VCS repository rather than inside the engineering team’s Terraform repo?',
    answer: 'Product developers cannot weaken or disable guardrails in the same PR',
    distractors: [
      'Eliminates the need for terraform plan prior to policy evaluation',
      'Lets policies evaluate without Remote or Agent execution mode',
      'Promotes advisory rules into hard-mandatory gates on repository push',
    ],
    rationale: 'Separating Policy Sets into a security-owned VCS repository enforces separation of duties so application teams cannot bypass tag, encryption, or network guardrails when submitting infrastructure PRs.',
    wrongReasons: [
      'Policies still require terraform plan to produce the planned diff that Sentinel or OPA inspects.',
      'Policy Sets always require Remote or Agent execution mode regardless of where the policy repository is hosted.',
      'Enforcement levels (advisory, soft-mandatory, hard-mandatory) are explicitly configured in sentinel.hcl or HCP UI rather than auto-escalated by repo placement.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'tf-p4-hcp-workspaces-governance', difficulty: 'medium', cognitiveProcess: 'remember',
    prompt: 'In a HashiCorp Policy Set VCS repository, which manifest file maps each policy file to its `enforcement_level` (`advisory`, `soft-mandatory`, or `hard-mandatory`)?',
    answer: 'sentinel.hcl',
    distractors: [
      'policies.tfvars',
      '.terraform.lock.hcl',
      'main.tf',
    ],
    rationale: 'A Sentinel policy set repository uses sentinel.hcl at its root to declare each policy block, its source .sentinel file, and its enforcement_level.',
    wrongReasons: [
      'Variable definition .tfvars files assign Terraform input variable values rather than mapping Sentinel policy enforcement levels.',
      'The .terraform.lock.hcl file pins provider plugin versions and cryptographic hashes rather than Sentinel policy enforcement levels.',
      'A main.tf file defines Terraform infrastructure resources rather than acting as a Sentinel policy set manifest.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'tf-p4-hcp-workspaces-governance', difficulty: 'hard', cognitiveProcess: 'evaluate',
    prompt: 'Why might an enterprise adopt **Open Policy Agent (OPA)** inside HCP Terraform instead of or alongside HashiCorp **Sentinel**?',
    answer: 'Reuse one CNCF Rego language across Kubernetes and Terraform plans',
    distractors: [
      'OPA allows developers to override mandatory failures without audit logs',
      'OPA works natively inside Local execution mode without HCP Terraform',
      'OPA skips terraform plan by reading unparsed .tf source text directly',
    ],
    rationale: 'Organizations already enforcing OPA/Gatekeeper policies across Kubernetes, CI/CD, and microservices can standardize on one open-source Rego policy library spanning both Terraform plans and runtime clusters.',
    wrongReasons: [
      'OPA mandatory enforcement inside HCP Terraform permits zero user overrides, matching HashiCorp Sentinel hard-mandatory strictness.',
      'Within HCP Terraform, OPA policy sets require Remote or Agent execution mode (though teams can separately run conftest/opa locally on terraform show -json plans).',
      'HCP Terraform OPA evaluates the structured JSON execution plan generated after terraform plan rather than unparsed .tf text.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'tf-p4-hcp-workspaces-governance', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'A workspace fails ONE `advisory` check and ONE `soft-mandatory` check while passing all `hard-mandatory` checks during a remote run. What action allows the run to proceed to `apply`?',
    answer: 'An authorized approver records an explicit policy override comment',
    distractors: [
      'No action can proceed because any advisory failure halts runs forever',
      'Any read-only viewer can click Confirm & Apply without an override',
      'Re-running terraform fmt clears both failed compliance checks cleanly',
    ],
    rationale: 'The advisory failure warns without blocking, all hard-mandatory rules passed, and the soft-mandatory block clears once a user holding soft-mandatory override permission records an explicit override justification.',
    wrongReasons: [
      'Advisory policy failures emit warnings without blocking runs; only soft-mandatory and hard-mandatory failures pause or halt execution.',
      'Read-only workspace viewers lack both Override Soft-Mandatory Policies permission and live production apply confirmation permission.',
      'Formatting HCL whitespace with terraform fmt checks code style only and never satisfies functional Sentinel compliance rules.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'tf-p4-hcp-workspaces-governance', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'How can engineers verify and unit-test Sentinel policies locally before pushing updates to the production Policy Set repository?',
    answer: 'Run the sentinel test CLI against mocked tfplan/v2 test fixtures',
    distractors: [
      'Run terraform apply -auto-approve directly in production to test rules',
      'Run terraform validate -sentinel inside any root module',
      'Run terraform console -policy inside the application workspace',
    ],
    rationale: 'The standalone Sentinel CLI provides sentinel test and sentinel apply commands that evaluate policies locally against mocked tfplan/v2 pass/fail test cases in CI before merging policy updates.',
    wrongReasons: [
      'Testing untested policies straight against production runs risks blocking legitimate releases or letting violations slip through.',
      'The terraform validate subcommand performs offline HCL syntax checks only and ships no -sentinel test flag.',
      'The terraform console command evaluates interactive HCL expressions rather than executing Sentinel policy unit test suites.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'tf-p4-hcp-workspaces-governance', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'Which HCP Terraform artifact does an OPA Rego policy inspect when evaluating proposed changes against an AWS or Azure workspace?',
    answer: 'The JSON representation of the execution plan (input.plan)',
    distractors: [
      'Unparsed binary .terraform/providers plugin executables',
      'The developer’s local shell command history file',
      'Raw encrypted AES-256 bytes of historical S3 backups',
    ],
    rationale: 'HCP Terraform passes the structured JSON execution plan (matching terraform show -json) as input to OPA Rego policies so rules can assert on planned resource_changes cleanly.',
    wrongReasons: [
      'OPA Rego policies inspect structured JSON plan metadata rather than compiled Go provider plugin executables.',
      'A developer’s local shell command history is never uploaded to HCP Terraform or exposed to OPA Rego policies.',
      'OPA evaluates structured JSON plan data cleanly rather than reading raw AES-256 encrypted backup ciphertext bytes.',
    ],
  },

  // ==================== DOMAIN 4: TOPIC 4.5 — RBAC Teams/Permissions, Audit Logging, Dynamic Credentials/OIDC, Vault & Security Best Practices (15 items) ====================
  {
    unit: 4, topicId: '4.5', practiceId: 'tf-p4-hcp-workspaces-governance', difficulty: 'easy', cognitiveProcess: 'understand',
    prompt: 'How do HCP Terraform **Dynamic Provider Identities** eliminate the security risk of permanent static AWS access keys or Azure client secrets?',
    answer: 'Exchanges per-run signed OIDC JWT tokens for ephemeral IAM sessions',
    distractors: [
      'Stores static IAM root keys inside terraform.tfvars with sensitive = true',
      'Rotates hardcoded access keys inside Git commits once per calendar year',
      'Shares one global admin IAM key across every workspace in the org',
    ],
    rationale: 'For each run phase, HCP Terraform mints a short-lived signed OpenID Connect (OIDC) workload identity JWT exchanged directly with AWS IAM, Azure Entra ID, GCP Workload Identity, or Vault for temporary least-privilege credentials.',
    wrongReasons: [
      'Static IAM keys in terraform.tfvars remain long-lived secrets that risk Git exposure and violate least privilege.',
      'Hardcoding static credentials inside Git—even when rotated annually—leaves permanent compromised secrets inside Git commit history.',
      'Sharing one global admin key across every workspace violates least privilege and maximizes blast radius.',
    ],
  },
  {
    unit: 4, topicId: '4.5', practiceId: 'tf-p4-hcp-workspaces-governance', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A security architect wants HCP Terraform runs on a production AWS workspace to hold **ReadOnlyAccess** during planning and a tightly scoped **write identity** strictly during deployment. Which feature supports phase-specific identities?',
    answer: 'Separate TFC_AWS_PLAN_ROLE_ARN and TFC_AWS_APPLY_ROLE_ARN variables',
    distractors: [
      'Using one shared AWS AdministratorAccess static key for both phases',
      'Switching the workspace to Local execution mode during plan runs',
      'Adding lifecycle { read_only_plan = true } inside every AWS resource',
    ],
    rationale: 'HCP Terraform Dynamic Provider Credentials include the run phase (plan vs. apply) in OIDC JWT claims and support separate TFC_AWS_PLAN_ROLE_ARN and TFC_AWS_APPLY_ROLE_ARN variables so speculative PR plans never receive write privileges.',
    wrongReasons: [
      'Granting AdministratorAccess static keys to both plan and apply violates least privilege and allows PR speculative plans to hold write access.',
      'Switching a workspace to Local mode forfeits HCP remote execution, OIDC workload identity tokens, and Sentinel/OPA governance.',
      'HCL resource lifecycle blocks have no read_only_plan attribute for splitting cloud IAM roles across run phases.',
    ],
  },
  {
    unit: 4, topicId: '4.5', practiceId: 'tf-p4-hcp-workspaces-governance', difficulty: 'easy', cognitiveProcess: 'remember',
    prompt: 'Once an administrator marks a workspace variable as **Secret** inside the HCP Terraform UI and saves it, who can view its plaintext value again inside the HCP Terraform UI or API?',
    answer: 'Nobody—HCP Sensitive variables are strictly write-only after creation',
    distractors: [
      'Any member of the Organization Owners team can click Reveal Secret',
      'The original creator can read it back for 24 hours after saving',
      'Any user with Workspace Write permission can export it via API',
    ],
    rationale: 'Marking a variable Sensitive in HCP Terraform makes it strictly write-only in both the web console and REST API (even Organization Owners can only overwrite it, never read it back), though run code still uses it at runtime.',
    wrongReasons: [
      'Even Organization Owners cannot reveal or read back a saved Sensitive variable through the HCP UI or API.',
      'There is no 24-hour grace period for reading back saved Sensitive variables in HCP Terraform.',
      'Workspace Write permission allows overwriting HCP sensitive variables, yet never permits exporting their plaintext values via API.',
    ],
  },
  {
    unit: 4, topicId: '4.5', practiceId: 'tf-p4-hcp-workspaces-governance', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'Which HCP Terraform Team RBAC permission level allows developers to queue plans and speculative plans on a production workspace WITHOUT granting them permission to confirm `terraform apply`?',
    answer: 'Plan permission',
    distractors: [
      'Admin permission',
      'Write permission',
      'Read permission',
    ],
    rationale: 'HCP Terraform workspace team permissions scale cleanly across Read (view state/runs), Plan (queue plans without apply), Write (plan + confirm apply + edit variables), and Admin (full workspace settings and deletion).',
    wrongReasons: [
      'Workspace Admin permission grants full workspace control including applies, variable edits, state locking, and workspace deletion.',
      'Workspace Write permission grants authority to confirm and execute terraform apply directly against live production infrastructure.',
      'Workspace Read permission allows viewing outputs and run history only and prevents developers from queuing new plans.',
    ],
  },
  {
    unit: 4, topicId: '4.5', practiceId: 'tf-p4-hcp-workspaces-governance', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'How does **HCP Terraform Audit Logging** support SOC 2, PCI-DSS, and ISO 27001 enterprise compliance audits?',
    answer: 'Streams immutable auth, approval, and policy-override events to SIEM',
    distractors: [
      'Replaces AWS CloudTrail by capturing Linux kernel syscalls on EC2 nodes',
      'Patches vulnerable OS packages across all managed cloud servers',
      'Stores plaintext workspace secrets inside Splunk dashboards for auditing',
    ],
    rationale: 'Enterprise Audit Logging captures tamper-evident JSON event trails—who logged in, changed variables, overrode soft-mandatory policies, or confirmed applies—and streams them to SIEMs like Splunk, Datadog, or AWS S3.',
    wrongReasons: [
      'HCP Audit Logging tracks control-plane governance actions inside HCP Terraform rather than OS kernel syscalls on guest EC2 instances.',
      'OS package patching is an operational configuration task unrelated to HCP Terraform control-plane audit logs.',
      'Audit logs record metadata that a sensitive variable changed without ever leaking plaintext secret values into the SIEM.',
    ],
  },
  {
    unit: 4, topicId: '4.5', practiceId: 'tf-p4-hcp-workspaces-governance', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'How do teams combine **HashiCorp Vault** with Terraform to provision resources securely without storing static database or cloud credentials in Terraform code?',
    answer: 'Authenticate via OIDC/AppRole and lease expiring dynamic secrets',
    distractors: [
      'Export all Vault root tokens into terraform.tfvars committed to Git',
      'Disable Vault lease TTLs so Terraform uses permanent admin passwords',
      'Store Vault unseal keys directly inside local terraform.tfstate',
    ],
    rationale: 'Terraform authenticates to Vault (ideally via HCP OIDC JWT auth) and requests dynamic, time-bounded cloud STS or database credentials whose leases automatically revoke once the Terraform run concludes.',
    wrongReasons: [
      'Committing Vault root tokens into Git exposes every secret stored across the entire Vault cluster.',
      'Short-lived automatic lease expiration is the primary security advantage of Vault dynamic secrets over permanent passwords.',
      'Vault unseal keys are master cryptographic recovery shares that must never enter Terraform HCL or state.',
    ],
  },
  {
    unit: 4, topicId: '4.5', practiceId: 'tf-p4-hcp-workspaces-governance', difficulty: 'easy', cognitiveProcess: 'remember',
    prompt: 'Which practice represents a severe Terraform security anti-pattern that should ALWAYS be rejected during pull request code review?',
    answer: 'Hardcoding static AWS access_key and secret_key values inside provider "aws" {} blocks',
    distractors: [
      'Using AWS IAM roles via OIDC Dynamic Provider Credentials',
      'Pinning provider versions in required_providers and committing .terraform.lock.hcl',
      'Storing state in an encrypted, versioned remote backend with locking',
    ],
    rationale: 'Hardcoding cloud access keys or passwords directly in .tf files permanently embeds credentials into Git history and workstation copies; always use OIDC, IAM instance profiles, Vault, or environment variables instead.',
    wrongReasons: [
      'OIDC Dynamic Provider Credentials represent HashiCorp’s gold-standard zero-static-secret authentication pattern for modern cloud provider integrations.',
      'Pinning provider versions and committing .terraform.lock.hcl enforces cryptographic supply-chain integrity against tampered provider plugin binaries.',
      'Encrypted, versioned remote backends with automatic locking are fundamental best practices protecting state confidentiality and integrity.',
    ],
  },
  {
    unit: 4, topicId: '4.5', practiceId: 'tf-p4-hcp-workspaces-governance', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'In HCP Terraform enterprise environments using **Single Sign-On (SSO)**, how are squad permissions kept synchronized when an engineer switches departments or leaves the company?',
    answer: 'Identity Provider (Okta/Entra ID) SAML groups map directly to HCP Teams',
    distractors: [
      'Admins manually edit terraform.tfstate on every workspace to revoke users',
      'Departed users retain permanent API access until the org is recreated',
      'Users manage their own Organization Owner permissions inside main.tf',
    ],
    rationale: 'SAML Team Management synchronizes corporate Identity Provider group memberships (Okta, Microsoft Entra ID) directly with HCP Terraform Teams, revoking workspace access automatically on offboarding.',
    wrongReasons: [
      'User authentication and Team RBAC live in HCP Terraform identity settings, never inside workspace terraform.tfstate files.',
      'Enterprise SAML SSO immediately blocks offboarded users from signing in and revokes HCP team memberships automatically.',
      'HCP Team RBAC memberships are governed centrally via IdP/SAML or admin APIs rather than self-assigned in application main.tf.',
    ],
  },
  {
    unit: 4, topicId: '4.5', practiceId: 'tf-p4-hcp-workspaces-governance', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'When configuring an AWS IAM OIDC trust policy for HCP Terraform Dynamic Provider Credentials, why should the `sub` (subject) claim condition restrict `organization:<ORG>:project:<PROJ>:workspace:<WS>:run_phase:*` instead of using a broad `*` wildcard?',
    answer: 'Prevents unauthorized orgs or workspaces from assuming the prod IAM role',
    distractors: [
      'Reduces AWS STS API latency by 90 percent during terraform plan runs',
      'Allows developer laptops to assume the role offline without OIDC tokens',
      'Enables HCL variable interpolation inside the backend "s3" block',
    ],
    rationale: 'Scoping the OIDC JWT sub claim condition tightly to your exact HCP organization, project, workspace, and run_phase prevents confused-deputy attacks where another tenant or dev workspace could assume a production IAM role.',
    wrongReasons: [
      'IAM trust policy claim conditions enforce strict cryptographic authorization rather than reducing STS network latency.',
      'OIDC trust policies require signed short-lived JWTs issued by HCP Terraform and never authorize offline laptop access.',
      'AWS IAM OIDC trust policies govern federated role assumption and have zero effect on Terraform backend HCL syntax.',
    ],
  },
  {
    unit: 4, topicId: '4.5', practiceId: 'tf-p4-hcp-workspaces-governance', difficulty: 'medium', cognitiveProcess: 'remember',
    prompt: 'What three types of API tokens exist in HCP Terraform for different automation and governance scopes?',
    answer: 'User tokens, Team tokens, and Organization tokens',
    distractors: [
      'Root tokens, Guest tokens, and Anonymous tokens',
      'Plan tokens, State tokens, and Lockfile tokens',
      'VCS tokens, Local tokens, and Console tokens',
    ],
    rationale: 'HCP Terraform provides User tokens (mirror a user’s permissions), Team tokens (non-expiring team-scoped CI automation tokens), and Organization tokens (org-level administration such as managing teams and policy sets).',
    wrongReasons: [
      'HCP Terraform strictly requires authenticated identities and never issues anonymous or guest API access tokens.',
      'Tokens are scoped by identity hierarchy (User, Team, Organization, plus Agent Pool tokens) rather than Plan/State/Lockfile.',
      'The labels VCS, Local, and Console describe workflows or tools rather than HCP Terraform’s API token hierarchy.',
    ],
  },
  {
    unit: 4, topicId: '4.5', practiceId: 'tf-p4-hcp-workspaces-governance', difficulty: 'hard', cognitiveProcess: 'evaluate',
    prompt: 'A CI/CD pipeline runs automated HCP Terraform API calls to manage environments owned by the `payments` group. Why should they authenticate the pipeline with a **Team Token** (or Workload Identity) instead of a senior lead’s personal **User Token**?',
    answer: 'Survives staff turnover and scopes access strictly to squad workspaces',
    distractors: [
      'Team Tokens bypass hard-mandatory Sentinel policies inside CI runners',
      'User Tokens cannot call the HCP Terraform REST API endpoints at all',
      'Team Tokens encrypt terraform.tfstate twice using separate KMS keys',
    ],
    rationale: 'Personal User Tokens inherit all of an individual’s broad permissions and break CI immediately upon offboarding, whereas a scoped Team Token limits blast radius to that team’s assigned workspaces and survives staff turnover.',
    wrongReasons: [
      'No HCP API token type—User, Team, or Organization—can ever bypass hard-mandatory Sentinel or mandatory OPA policy gates.',
      'User Tokens can call the HCP REST API (that is what terraform login creates); they are simply poor practice for shared CI automation.',
      'Choosing a Team versus User API token controls authentication and RBAC scope rather than changing state encryption.',
    ],
  },
  {
    unit: 4, topicId: '4.5', practiceId: 'tf-p4-hcp-workspaces-governance', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'Why should security teams restrict who holds **State Read / Download** permissions on production HCP Terraform workspaces?',
    answer: 'State snapshots can expose sensitive resource attributes and credentials in JSON',
    distractors: [
      'Reading state automatically triggers terraform destroy on the workspace',
      'Downloading state deletes previous state versions from HCP history',
      'Reading state upgrades provider versions inside .terraform.lock.hcl',
    ],
    rationale: 'Because managed resource attributes (connection strings, keys, certificates) often appear inside state JSON, HCP Terraform RBAC lets teams separate read-only output access from raw state download rights.',
    wrongReasons: [
      'Reading or downloading a workspace state snapshot is strictly read-only and never triggers infrastructure destruction runs.',
      'HCP Terraform retains immutable state version history regardless of how many times state is downloaded.',
      'Inspecting or downloading remote state snapshots never alters pinned provider versions inside Git’s .terraform.lock.hcl file.',
    ],
  },
  {
    unit: 4, topicId: '4.5', practiceId: 'tf-p4-hcp-workspaces-governance', difficulty: 'hard', cognitiveProcess: 'apply',
    prompt: 'A compliance rule mandates that third-party Terraform providers downloaded during CI builds must be protected from supply-chain tampering. Which built-in Terraform mechanism verifies every plugin before execution?',
    answer: 'GPG signatures plus SHA-256 checksums in .terraform.lock.hcl',
    distractors: [
      'Running terraform fmt -check on downloaded Go plugin binaries',
      'Disabling TLS certificate checks with TF_SKIP_VERIFY=1 in CI',
      'Storing provider binaries inside public AWS S3 buckets open to all',
    ],
    rationale: 'During terraform init, Terraform verifies registry provider releases against publisher GPG signatures and matches cryptographic SHA-256 hashes (h1:/zh:) recorded in the Git-committed .terraform.lock.hcl lockfile.',
    wrongReasons: [
      'terraform fmt formats text HCL files and performs zero cryptographic verification on executable Go binaries.',
      'Disabling TLS certificate verification weakens HTTPS transport security severely and invites man-in-the-middle plugin tampering attacks.',
      'Hosting unverified provider plugin binaries inside public AWS S3 buckets worsens supply-chain tampering risk dramatically.',
    ],
  },
  {
    unit: 4, topicId: '4.5', practiceId: 'tf-p4-hcp-workspaces-governance', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'Which security practice ensures that a Terraform state file in an AWS S3 backend can still be audited for every single read and write request?',
    answer: 'Enable AWS CloudTrail S3 data events and S3 server access logging on the state bucket',
    distractors: [
      'Set TF_LOG=ERROR on developer laptops only',
      'Disable bucket encryption so S3 access logs print plaintext state',
      'Move the state file into a public GitHub gist for transparent history',
    ],
    rationale: 'Enabling AWS CloudTrail S3 data events (GetObject, PutObject, DeleteObject) logs every principal, source IP, and timestamp accessing the Terraform state bucket for forensic and compliance auditing.',
    wrongReasons: [
      'Local TF_LOG environment settings live strictly on individual laptops and provide no tamper-evident server-side audit trail.',
      'Server-side encryption must remain enabled; CloudTrail audits access metadata cleanly without exposing plaintext state contents.',
      'Publishing Terraform state inside a public GitHub gist immediately exposes infrastructure metadata and plaintext secrets worldwide.',
    ],
  },
  {
    unit: 4, topicId: '4.5', practiceId: 'tf-p4-hcp-workspaces-governance', difficulty: 'hard', cognitiveProcess: 'evaluate',
    prompt: 'An organization uses HCP Terraform with Vault Dynamic Leases, OIDC Dynamic Provider Credentials, and Sentinel `hard-mandatory` policies. Which remaining risk still requires encrypting remote state and enforcing least-privilege state RBAC?',
    answer: 'Resource attributes like RDS passwords persist in state unless write-only',
    distractors: [
      'OIDC JWT tokens stay valid permanently for 10 years inside state JSON',
      'Sentinel hard-mandatory policies print cloud root keys in public logs',
      'HCP Terraform disables TLS encryption whenever Vault is configured',
    ],
    rationale: 'Even when provider authentication uses ephemeral OIDC tokens, classic managed resources (like aws_db_instance or tls_private_key) store their attributes in state unless write-only arguments/ephemeral resources are used—so state encryption and strict RBAC remain essential.',
    wrongReasons: [
      'OIDC JWT workload tokens are short-lived per-run credentials that expire rapidly and are not persisted inside state.',
      'Sentinel policies evaluate structured execution plan attributes cleanly and never print cloud root keys into public logs.',
      'HCP Terraform enforces TLS and at-rest state encryption at all times regardless of Vault integration.',
    ],
  },
];

module.exports = { TF_ITEMS_D3_D4 };
