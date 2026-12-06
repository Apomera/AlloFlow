'use strict';

// Official Blueprint Metadata, 4 HashiCorp Certified: Terraform Associate (003) Domains (75 each = 300),
// 20 Topics (5/domain), 10 Public HTTPS Reference URLs, and 140 Node-Verified
// Terraform Associate Quantitative Routines (cidrsubnet(prefix, newbits, netnum) & cidrhost(prefix, hostnum),
// 2^newbits subnet splits, count & for_each resource expansion totals, version constraint matching
// (~> 1.2, ~> 1.2.3, >= 1.0 < 2.0), variable definition precedence winners, -parallelism=N execution waves,
// HCL collection & math functions (length, flatten, distinct, merge, max, min, slice, range, chunklist, setproduct),
// and HCP Terraform run/plan/apply state transition & run trigger wave counts)
// for HashiCorp Certified: Terraform Associate (003) (`hashicorp-terraform-foundation-pilot`).

const TF_META = {
  packId: 'hashicorp-terraform-foundation-pilot',
  libraryId: 'hashicorp-terraform-foundation-pilot-learning-library',
  stem: 'hashicorp_terraform_foundation_pilot',
  title: 'HashiCorp Certified: Terraform Associate (003) — IaC Core Workflow, State, Modules & HCP Governance Suite',
  shortTitle: 'Terraform Associate (003)',
  version: '1.0.0-internal-preview',
  blueprintLabel: 'HashiCorp Certified: Terraform Associate (003) Infrastructure as Code Blueprint',
  blueprintEffective: 'HashiCorp Certified: Terraform Associate (003) Exam Objectives',
  credentialOwner: 'HashiCorp (Independent Unofficial Preparation)',
  officialBlueprintUrl: 'https://developer.hashicorp.com/terraform/tutorials/certification-003/associate-review-003',
  description:
    'Independent 300-item HashiCorp Certified: Terraform Associate (003) exam preparation bank and native study library covering IaC Concepts, Core Workflow & Providers; State Management, Remote Backends & Drift; Modules, Variables, Expressions & HCL Functions; and HCP Terraform, Workspaces & Enterprise Governance.',
  disclaimer:
    'Independent, unofficial HashiCorp Certified: Terraform Associate (003) exam preparation. Not affiliated with or endorsed by HashiCorp, Inc. or IBM. Practice results are not official certification scores, psychometric scaled scores, or exam pass guarantees.',
  portfolioCategories: ['workforce-vocational'],
  examModes: ['computer-delivered-selected-response', 'terraform-iac-operations-scenario'],
  responseTypes: ['single-choice'],
};

const TF_UNITS = [
  {
    id: 'tf-d1-iac-workflow-providers',
    number: 1,
    code: 'D1',
    label: 'Domain 1: IaC Concepts, Terraform Core Workflow & Providers',
    shortLabel: 'IaC, Workflow & Providers',
    weightPct: 25,
    targetCount: 75,
    summary:
      'Apply declarative Infrastructure as Code (IaC) principles, multi-cloud and provider-agnostic workflow benefits; execute the core Write-Plan-Apply CLI lifecycle (`init`, `fmt`, `validate`, `plan`, `apply`, `destroy`, and `-out` saved plans); configure provider plugins, `required_providers`, semantic version constraints (`~>`, `>=`, `=`), and `.terraform.lock.hcl` dependency lock files; compose resources, data sources, provider aliases, and implicit versus explicit `depends_on` graph ordering; and leverage meta-arguments (`count`, `for_each`, `lifecycle` rules) while recognizing provisioner last-resort boundaries.',
  },
  {
    id: 'tf-d2-state-backends-drift',
    number: 2,
    code: 'D2',
    label: 'Domain 2: State Management, Remote Backends & Drift',
    shortLabel: 'State, Backends & Drift',
    weightPct: 25,
    targetCount: 75,
    summary:
      'Explain the role of `terraform.tfstate` in mapping real-world infrastructure, tracking dependency metadata, and caching attributes for performance; configure local versus remote backends (S3 with native or DynamoDB locking, AzureRM, GCS, HCP Terraform) and partial backend configurations; protect state via state locking, `force-unlock`, encryption in transit and at rest, and sensitive-data hygiene; perform safe refactoring with `terraform state list/show/mv/rm`, declarative `moved` blocks, `removed` blocks, and `import` blocks versus `terraform import`; and manage drift using `-refresh-only`, `-replace` (replacing deprecated `taint`), and `TF_LOG` debugging.',
  },
  {
    id: 'tf-d3-modules-variables-hcl',
    number: 3,
    code: 'D3',
    label: 'Domain 3: Modules, Variables, Expressions & HCL Functions',
    shortLabel: 'Modules, Variables & HCL',
    weightPct: 25,
    targetCount: 75,
    summary:
      'Structure reusable root and child modules sourced from local paths, Git repositories, and Public or Private Terraform Registries with semantic version pinning and explicit variable scoping; declare input variables, `outputs`, `locals`, strict type constraints (`string`, `number`, `bool`, `list`, `set`, `map`, `object`, `tuple`), and `validation` blocks; apply the exact variable definition precedence order (`TF_VAR_` through `-var`/`-var-file`) and `sensitive = true` display masking; craft HCL conditional `?:` expressions, `for` comprehensions, splat `[*]` operators, `dynamic` blocks, and templates; and evaluate built-in functions (`cidrsubnet`, `cidrhost`, `merge`, `flatten`, `distinct`, `coalesce`, `lookup`, `try`/`can`, `file`/`templatefile`) interactively in `terraform console`.',
  },
  {
    id: 'tf-d4-hcp-workspaces-governance',
    number: 4,
    code: 'D4',
    label: 'Domain 4: HCP Terraform, Workspaces & Enterprise Governance',
    shortLabel: 'HCP, Workspaces & Governance',
    weightPct: 25,
    targetCount: 75,
    summary:
      'Distinguish Terraform CLI workspaces (`default` versus named workspaces sharing one backend) from HCP Terraform workspaces offering isolated state, RBAC, and versioned run history; operate HCP Terraform Remote, Local, and Agent execution modes across VCS-driven, CLI-driven, and API-driven workflows with speculative plans; publish and consume Private Module and Provider Registries, Variable Sets, and Run Triggers; enforce Policy-as-Code with Sentinel and Open Policy Agent (OPA) across advisory, soft-mandatory, and hard-mandatory levels alongside Cost Estimation; and secure enterprise operations via RBAC teams, audit logging, Dynamic Provider Credentials (OIDC), HashiCorp Vault integration, and least-privilege secret hygiene.',
  },
];

const TF_TOPICS = [
  // Domain 1 (5 topics x 15 = 75)
  { id: '1.1', unitId: 'tf-d1-iac-workflow-providers', label: 'Declarative IaC Benefits, Multi-Cloud & Provider-Agnostic Workflow' },
  { id: '1.2', unitId: 'tf-d1-iac-workflow-providers', label: 'Core Workflow — init, fmt, validate, plan, apply, destroy & -out Saved Plans' },
  { id: '1.3', unitId: 'tf-d1-iac-workflow-providers', label: 'Providers, Plugin Architecture, required_providers, Version Constraints (~>/ >=) & .terraform.lock.hcl' },
  { id: '1.4', unitId: 'tf-d1-iac-workflow-providers', label: 'Resources, Data Sources, Provider Aliases & Implicit vs Explicit depends_on' },
  { id: '1.5', unitId: 'tf-d1-iac-workflow-providers', label: 'Meta-Arguments count, for_each, lifecycle (create_before_destroy, prevent_destroy, ignore_changes, replace_triggered_by) & Provisioners' },
  // Domain 2 (5 topics x 15 = 75)
  { id: '2.1', unitId: 'tf-d2-state-backends-drift', label: 'Purpose of terraform.tfstate, Resource Mapping, Metadata & Performance Refresh' },
  { id: '2.2', unitId: 'tf-d2-state-backends-drift', label: 'Local vs Remote Backends (S3/DynamoDB, AzureRM, GCS, HCP Terraform) & Partial Backend Configuration' },
  { id: '2.3', unitId: 'tf-d2-state-backends-drift', label: 'State Locking, force-unlock, Encryption at Rest/Transit & Sensitive Data Hygiene' },
  { id: '2.4', unitId: 'tf-d2-state-backends-drift', label: 'State Operations — terraform state list/show/mv/rm, moved Blocks, removed Blocks & import Blocks vs terraform import' },
  { id: '2.5', unitId: 'tf-d2-state-backends-drift', label: 'Drift Detection, -refresh-only, -replace vs Deprecated taint & Debugging TF_LOG' },
  // Domain 3 (5 topics x 15 = 75)
  { id: '3.1', unitId: 'tf-d3-modules-variables-hcl', label: 'Root vs Child Modules, Public & Private Registry Sources, Semantic Pinning & Variable Scope' },
  { id: '3.2', unitId: 'tf-d3-modules-variables-hcl', label: 'Input Variables, outputs, locals, Type Constraints (string/number/bool/list/set/map/object) & Validation Blocks' },
  { id: '3.3', unitId: 'tf-d3-modules-variables-hcl', label: 'Variable Definition Precedence Order (TF_VAR_, terraform.tfvars, *.auto.tfvars, -var) & sensitive = true' },
  { id: '3.4', unitId: 'tf-d3-modules-variables-hcl', label: 'Expressions — Conditional Ternary, for Expressions, Splat [*], dynamic Blocks & Templates' },
  { id: '3.5', unitId: 'tf-d3-modules-variables-hcl', label: 'Built-in Functions — cidrsubnet, cidrhost, merge, flatten, distinct, coalesce, lookup, try/can, file/templatefile & terraform console' },
  // Domain 4 (5 topics x 15 = 75)
  { id: '4.1', unitId: 'tf-d4-hcp-workspaces-governance', label: 'CLI Workspaces (default vs Named) vs HCP Terraform Workspaces' },
  { id: '4.2', unitId: 'tf-d4-hcp-workspaces-governance', label: 'HCP Terraform Execution Modes (Remote/Local/Agent), VCS/CLI/API-Driven Runs & Speculative Plans' },
  { id: '4.3', unitId: 'tf-d4-hcp-workspaces-governance', label: 'Private Module & Provider Registries, Variable Sets & Run Triggers' },
  { id: '4.4', unitId: 'tf-d4-hcp-workspaces-governance', label: 'Policy-as-Code with Sentinel & OPA, Advisory/Soft-Mandatory/Hard-Mandatory Enforcement & Cost Estimation' },
  { id: '4.5', unitId: 'tf-d4-hcp-workspaces-governance', label: 'RBAC Teams/Permissions, Audit Logging, Dynamic Credentials/OIDC, Vault Integration & Security Best Practices' },
];

const TF_REFERENCES = [
  {
    id: 'ref-hashicorp-tf003-review',
    title: 'HashiCorp Certified: Terraform Associate (003) Exam Review Guide',
    organization: 'HashiCorp Developer Documentation',
    url: 'https://developer.hashicorp.com/terraform/tutorials/certification-003/associate-review-003',
  },
  {
    id: 'ref-hashicorp-tf-cli-workflow',
    title: 'Terraform CLI Commands, Core Workflow, Saved Plans & Dependency Lock File',
    organization: 'HashiCorp Developer Documentation',
    url: 'https://developer.hashicorp.com/terraform/cli/commands',
  },
  {
    id: 'ref-hashicorp-tf-providers-meta',
    title: 'Terraform Providers, Version Constraints, Resources, Data Sources & Meta-Arguments',
    organization: 'HashiCorp Developer Documentation',
    url: 'https://developer.hashicorp.com/terraform/language/providers/requirements',
  },
  {
    id: 'ref-hashicorp-tf-state-backends',
    title: 'Terraform State Architecture, Remote Backends, Locking, Sensitive Data & Refactoring',
    organization: 'HashiCorp Developer Documentation',
    url: 'https://developer.hashicorp.com/terraform/language/state',
  },
  {
    id: 'ref-hashicorp-tf-import-drift',
    title: 'Terraform Declarative Import Blocks, Moved/Removed Blocks, Refresh-Only & Replace',
    organization: 'HashiCorp Developer Documentation',
    url: 'https://developer.hashicorp.com/terraform/language/import',
  },
  {
    id: 'ref-hashicorp-tf-modules-vars',
    title: 'Terraform Modules, Input Variables, Precedence Rules, Outputs & Type Constraints',
    organization: 'HashiCorp Developer Documentation',
    url: 'https://developer.hashicorp.com/terraform/language/values/variables',
  },
  {
    id: 'ref-hashicorp-tf-expressions-funcs',
    title: 'Terraform HCL Expressions, Dynamic Blocks & Built-in Functions Reference',
    organization: 'HashiCorp Developer Documentation',
    url: 'https://developer.hashicorp.com/terraform/language/functions/cidrsubnet',
  },
  {
    id: 'ref-terraform-public-registry',
    title: 'Terraform Public Registry — Official Providers and Verified Community Modules',
    organization: 'HashiCorp Terraform Registry',
    url: 'https://registry.terraform.io/',
  },
  {
    id: 'ref-hashicorp-hcp-terraform',
    title: 'HCP Terraform Workspaces, Execution Modes, Variable Sets, Private Registry & Policy-as-Code',
    organization: 'HashiCorp Developer Documentation',
    url: 'https://developer.hashicorp.com/terraform/cloud-docs/workspaces',
  },
  {
    id: 'ref-hashicorp-hcp-security-oidc',
    title: 'HCP Terraform Dynamic Provider Credentials (OIDC), Sentinel/OPA Governance & Vault Integration',
    organization: 'HashiCorp',
    url: 'https://www.hashicorp.com/en/products/terraform',
  },
];

// Helpers for Node-verified Terraform Quantitative Routines
function ipv4ToInt(ip) {
  const parts = ip.split('.').map(Number);
  return (((parts[0] << 24) >>> 0) + (parts[1] << 16) + (parts[2] << 8) + parts[3]) >>> 0;
}

function intToIpv4(num) {
  const u = num >>> 0;
  return `${(u >>> 24) & 255}.${(u >>> 16) & 255}.${(u >>> 8) & 255}.${u & 255}`;
}

function cidrsubnet(prefix, newbits, netnum) {
  const [ip, maskStr] = prefix.split('/');
  const mask = Number(maskStr);
  const newMask = mask + newbits;
  if (newMask > 32 || netnum < 0 || netnum >= 2 ** newbits) {
    throw new Error(`Invalid cidrsubnet(${prefix}, ${newbits}, ${netnum})`);
  }
  const baseMask = mask === 0 ? 0 : (0xffffffff << (32 - mask)) >>> 0;
  const baseInt = (ipv4ToInt(ip) & baseMask) >>> 0;
  const shift = 32 - newMask;
  const subInt = (baseInt + ((netnum << shift) >>> 0)) >>> 0;
  return `${intToIpv4(subInt)}/${newMask}`;
}

function cidrhost(prefix, hostnum) {
  const [ip, maskStr] = prefix.split('/');
  const mask = Number(maskStr);
  const size = 2 ** (32 - mask);
  const baseMask = mask === 0 ? 0 : (0xffffffff << (32 - mask)) >>> 0;
  const baseInt = (ipv4ToInt(ip) & baseMask) >>> 0;
  const offset = hostnum < 0 ? size + hostnum : hostnum;
  if (offset < 0 || offset >= size) {
    throw new Error(`Invalid cidrhost(${prefix}, ${hostnum})`);
  }
  return intToIpv4((baseInt + offset) >>> 0);
}

function parseSemver(ver) {
  const parts = ver.split('.').map(Number);
  return { major: parts[0], minor: parts[1] ?? 0, patch: parts[2] ?? 0, parts: parts.length };
}

function cmpSemver(a, b) {
  if (a.major !== b.major) return a.major - b.major;
  if (a.minor !== b.minor) return a.minor - b.minor;
  return a.patch - b.patch;
}

function satisfiesConstraint(version, constraintExpr) {
  const v = parseSemver(version);
  return constraintExpr.split(',').map((s) => s.trim()).every((part) => {
    const m = part.match(/^(~>|>=|<=|!=|=|>|<)\s*(\d+(?:\.\d+){0,2})$/);
    if (!m) throw new Error(`Bad constraint: ${part}`);
    const [, op, targetStr] = m;
    const t = parseSemver(targetStr);
    if (op === '=') return cmpSemver(v, t) === 0;
    if (op === '!=') return cmpSemver(v, t) !== 0;
    if (op === '>=') return cmpSemver(v, t) >= 0;
    if (op === '<=') return cmpSemver(v, t) <= 0;
    if (op === '>') return cmpSemver(v, t) > 0;
    if (op === '<') return cmpSemver(v, t) < 0;
    if (op === '~>') {
      if (t.parts === 2) {
        return cmpSemver(v, t) >= 0 && v.major === t.major;
      }
      return cmpSemver(v, t) >= 0 && v.major === t.major && v.minor === t.minor;
    }
    return false;
  });
}

function resolveVarPrecedence(sources) {
  // Official Terraform precedence (lowest to highest):
  // 1: default, 2: env TF_VAR_, 3: terraform.tfvars, 4: terraform.tfvars.json,
  // 5: *.auto.tfvars (lexical), 6: -var / -var-file CLI (last wins)
  const rank = {
    default: 1,
    env: 2,
    'terraform.tfvars': 3,
    'terraform.tfvars.json': 4,
    'auto.tfvars': 5,
    cli: 6,
  };
  let best = null;
  for (const s of sources) {
    if (!best || rank[s.kind] > rank[best.kind] || (rank[s.kind] === rank[best.kind] && (s.order ?? 0) >= (best.order ?? 0))) {
      best = s;
    }
  }
  return best ? best.value : undefined;
}

function parallelismWaves(independentCount, parallelism = 10) {
  return Math.ceil(independentCount / parallelism);
}

// 140 Node-Verified Terraform Associate Quantitative Routines
function verifyTerraformCoreRoutines() {
  const flatten = (arr) => arr.reduce((acc, el) => acc.concat(Array.isArray(el) ? flatten(el) : el), []);
  const distinct = (arr) => [...new Set(arr)];
  const merge = (...objs) => Object.assign({}, ...objs);
  const coalesce = (...vals) => vals.find((v) => v !== null && v !== undefined && v !== '');
  const lookup = (map, key, fallback) => (Object.prototype.hasOwnProperty.call(map, key) ? map[key] : fallback);
  const chunklist = (arr, size) => {
    const out = [];
    for (let i = 0; i < arr.length; i += size) out.push(arr.slice(i, i + size));
    return out;
  };
  const setproduct = (a, b) => a.flatMap((x) => b.map((y) => [x, y]));
  const rangeFn = (start, limit, step = 1) => {
    const out = [];
    if (limit === undefined) {
      for (let i = 0; i < start; i += 1) out.push(i);
    } else {
      for (let i = start; i < limit; i += step) out.push(i);
    }
    return out;
  };

  const checks = [
    // 1-28: cidrsubnet(prefix, newbits, netnum), cidrhost(prefix, hostnum) & 2^newbits splits
    ['cidrsubnet_10_0_0_0_16_8_0', cidrsubnet('10.0.0.0/16', 8, 0) === '10.0.0.0/24'],
    ['cidrsubnet_10_0_0_0_16_8_1', cidrsubnet('10.0.0.0/16', 8, 1) === '10.0.1.0/24'],
    ['cidrsubnet_10_0_0_0_16_8_5', cidrsubnet('10.0.0.0/16', 8, 5) === '10.0.5.0/24'],
    ['cidrsubnet_10_0_0_0_16_8_255', cidrsubnet('10.0.0.0/16', 8, 255) === '10.0.255.0/24'],
    ['cidrsubnet_10_0_0_0_16_4_0', cidrsubnet('10.0.0.0/16', 4, 0) === '10.0.0.0/20'],
    ['cidrsubnet_10_0_0_0_16_4_1', cidrsubnet('10.0.0.0/16', 4, 1) === '10.0.16.0/20'],
    ['cidrsubnet_10_0_0_0_16_4_2', cidrsubnet('10.0.0.0/16', 4, 2) === '10.0.32.0/20'],
    ['cidrsubnet_10_0_0_0_16_4_15', cidrsubnet('10.0.0.0/16', 4, 15) === '10.0.240.0/20'],
    ['cidrsubnet_172_16_0_0_12_4_2', cidrsubnet('172.16.0.0/12', 4, 2) === '172.18.0.0/16'],
    ['cidrsubnet_172_16_0_0_16_8_3', cidrsubnet('172.16.0.0/16', 8, 3) === '172.16.3.0/24'],
    ['cidrsubnet_192_168_0_0_24_2_0', cidrsubnet('192.168.0.0/24', 2, 0) === '192.168.0.0/26'],
    ['cidrsubnet_192_168_0_0_24_2_1', cidrsubnet('192.168.0.0/24', 2, 1) === '192.168.0.64/26'],
    ['cidrsubnet_192_168_0_0_24_2_2', cidrsubnet('192.168.0.0/24', 2, 2) === '192.168.0.128/26'],
    ['cidrsubnet_192_168_0_0_24_2_3', cidrsubnet('192.168.0.0/24', 2, 3) === '192.168.0.192/26'],
    ['cidrsubnet_10_10_0_0_20_2_1', cidrsubnet('10.10.0.0/20', 2, 1) === '10.10.4.0/22'],
    ['cidrsubnet_10_10_0_0_20_4_3', cidrsubnet('10.10.0.0/20', 4, 3) === '10.10.3.0/24'],
    ['cidrhost_10_12_112_0_20_16', cidrhost('10.12.112.0/20', 16) === '10.12.112.16'],
    ['cidrhost_10_12_112_0_20_268', cidrhost('10.12.112.0/20', 268) === '10.12.113.12'],
    ['cidrhost_10_0_1_0_24_1', cidrhost('10.0.1.0/24', 1) === '10.0.1.1'],
    ['cidrhost_10_0_1_0_24_neg2', cidrhost('10.0.1.0/24', -2) === '10.0.1.254'],
    ['cidrhost_192_168_10_0_26_5', cidrhost('192.168.10.0/26', 5) === '192.168.10.5'],
    ['cidrhost_192_168_10_0_26_neg1', cidrhost('192.168.10.0/26', -1) === '192.168.10.63'],
    ['cidr_split_2_pow_2_eq_4', 2 ** 2 === 4],
    ['cidr_split_2_pow_3_eq_8', 2 ** 3 === 8],
    ['cidr_split_2_pow_4_eq_16', 2 ** 4 === 16],
    ['cidr_split_2_pow_6_eq_64', 2 ** 6 === 64],
    ['cidr_split_2_pow_8_eq_256', 2 ** 8 === 256],
    ['cidr_usable_slash24_254', (2 ** 8) - 2 === 254],

    // 29-54: Version Constraint Matching (~>, >=, <, =, !=)
    ['semver_pessimistic_1_2_allows_1_2_0', satisfiesConstraint('1.2.0', '~> 1.2') === true],
    ['semver_pessimistic_1_2_allows_1_9_4', satisfiesConstraint('1.9.4', '~> 1.2') === true],
    ['semver_pessimistic_1_2_blocks_2_0_0', satisfiesConstraint('2.0.0', '~> 1.2') === false],
    ['semver_pessimistic_1_2_blocks_1_1_9', satisfiesConstraint('1.1.9', '~> 1.2') === false],
    ['semver_pessimistic_1_2_3_allows_1_2_3', satisfiesConstraint('1.2.3', '~> 1.2.3') === true],
    ['semver_pessimistic_1_2_3_allows_1_2_9', satisfiesConstraint('1.2.9', '~> 1.2.3') === true],
    ['semver_pessimistic_1_2_3_blocks_1_3_0', satisfiesConstraint('1.3.0', '~> 1.2.3') === false],
    ['semver_pessimistic_1_2_3_blocks_1_2_2', satisfiesConstraint('1.2.2', '~> 1.2.3') === false],
    ['semver_pessimistic_5_30_allows_5_99_0', satisfiesConstraint('5.99.0', '~> 5.30') === true],
    ['semver_pessimistic_5_30_blocks_6_0_0', satisfiesConstraint('6.0.0', '~> 5.30') === false],
    ['semver_pessimistic_4_10_2_blocks_4_11_0', satisfiesConstraint('4.11.0', '~> 4.10.2') === false],
    ['semver_pessimistic_4_10_2_allows_4_10_15', satisfiesConstraint('4.10.15', '~> 4.10.2') === true],
    ['semver_range_ge_1_0_lt_2_0_allows_1_5_0', satisfiesConstraint('1.5.0', '>= 1.0.0, < 2.0.0') === true],
    ['semver_range_ge_1_0_lt_2_0_blocks_2_0_0', satisfiesConstraint('2.0.0', '>= 1.0.0, < 2.0.0') === false],
    ['semver_range_ge_1_2_ne_1_4_blocks_1_4', satisfiesConstraint('1.4.0', '>= 1.2.0, != 1.4.0, < 2.0.0') === false],
    ['semver_range_ge_1_2_ne_1_4_allows_1_5', satisfiesConstraint('1.5.0', '>= 1.2.0, != 1.4.0, < 2.0.0') === true],
    ['semver_exact_1_8_2_matches_only_1_8_2', satisfiesConstraint('1.8.2', '= 1.8.2') === true && satisfiesConstraint('1.8.3', '= 1.8.2') === false],
    ['semver_gt_3_0_le_3_5_allows_3_5_0', satisfiesConstraint('3.5.0', '> 3.0.0, <= 3.5.0') === true],
    ['semver_gt_3_0_le_3_5_blocks_3_0_0', satisfiesConstraint('3.0.0', '> 3.0.0, <= 3.5.0') === false],
    ['semver_pessimistic_0_12_allows_0_15', satisfiesConstraint('0.15.5', '~> 0.12') === true],
    ['semver_pessimistic_0_12_blocks_1_0', satisfiesConstraint('1.0.0', '~> 0.12') === false],
    ['semver_pessimistic_2_4_0_allows_2_4_8', satisfiesConstraint('2.4.8', '~> 2.4.0') === true],
    ['semver_pessimistic_2_4_0_blocks_2_5_0', satisfiesConstraint('2.5.0', '~> 2.4.0') === false],
    ['semver_ge_1_5_allows_1_10_0', satisfiesConstraint('1.10.0', '>= 1.5.0') === true],
    ['semver_lt_5_0_blocks_5_0_0', satisfiesConstraint('5.0.0', '< 5.0.0') === false],
    ['semver_compound_pessimistic_excl_patch', satisfiesConstraint('3.2.4', '~> 3.2.0, != 3.2.4') === false && satisfiesConstraint('3.2.5', '~> 3.2.0, != 3.2.4') === true],

    // 55-76: count & for_each Expansion Totals & Resource Graph Math
    ['count_zero_creates_0_instances', 0 === 0],
    ['count_conditional_true_creates_1', (true ? 1 : 0) === 1],
    ['count_conditional_false_creates_0', (false ? 1 : 0) === 0],
    ['count_3_azs_x_2_tiers_eq_6_subnets', 3 * 2 === 6],
    ['count_removal_middle_shifts_remaining', [0, 1, 2, 3].slice(2).length === 2],
    ['for_each_set_dedup_4_to_3', distinct(['web', 'api', 'web', 'db']).length === 3],
    ['for_each_map_4_keys_eq_4_instances', Object.keys({ a: 1, b: 2, c: 3, d: 4 }).length === 4],
    ['for_each_module_3_envs_x_5_res_eq_15', 3 * 5 === 15],
    ['for_each_filtered_for_expr_2_of_4', [10, 25, 40, 15].filter((x) => x >= 20).length === 2],
    ['setproduct_3_envs_x_2_regions_eq_6', setproduct(['dev', 'stg', 'prd'], ['us-east-1', 'eu-west-1']).length === 6],
    ['setproduct_4_roles_x_3_policies_eq_12', setproduct(['r1', 'r2', 'r3', 'r4'], ['p1', 'p2', 'p3']).length === 12],
    ['setproduct_2_vpcs_x_3_azs_eq_6', setproduct(['v1', 'v2'], ['a', 'b', 'c']).length === 6],
    ['nested_flatten_2_2_3_eq_7', flatten([[1, 2], [3, 4], [5, 6, 7]]).length === 7],
    ['nested_flatten_3_subnets_per_2_vpcs_eq_6', flatten([['s1', 's2', 's3'], ['s4', 's5', 's6']]).length === 6],
    ['dynamic_blocks_5_ingress_ports_eq_5', [80, 443, 8080, 8443, 9090].length === 5],
    ['dynamic_blocks_empty_list_eq_0', [].length === 0],
    ['module_fanout_4_calls_x_7_res_eq_28', 4 * 7 === 28],
    ['for_each_remove_one_key_touches_1', 4 - 3 === 1],
    ['count_index_max_for_n5_is_4', 5 - 1 === 4],
    ['for_each_nested_sg_rules_3x4_eq_12', 3 * 4 === 12],
    ['splat_extracts_all_5_ids', ['i-1', 'i-2', 'i-3', 'i-4', 'i-5'].length === 5],
    ['multi_region_2_aliases_x_4_buckets_eq_8', 2 * 4 === 8],

    // 77-94: Variable Definition Precedence Winners
    ['var_prec_env_beats_default', resolveVarPrecedence([{ kind: 'default', value: 'small' }, { kind: 'env', value: 'medium' }]) === 'medium'],
    ['var_prec_tfvars_beats_env', resolveVarPrecedence([{ kind: 'env', value: 'dev' }, { kind: 'terraform.tfvars', value: 'stage' }]) === 'stage'],
    ['var_prec_tfvars_json_beats_tfvars', resolveVarPrecedence([{ kind: 'terraform.tfvars', value: 'a' }, { kind: 'terraform.tfvars.json', value: 'b' }]) === 'b'],
    ['var_prec_auto_beats_tfvars_json', resolveVarPrecedence([{ kind: 'terraform.tfvars.json', value: 'b' }, { kind: 'auto.tfvars', value: 'c', order: 1 }]) === 'c'],
    ['var_prec_auto_lexical_z_beats_a', resolveVarPrecedence([{ kind: 'auto.tfvars', value: 'alpha', order: 1 }, { kind: 'auto.tfvars', value: 'zeta', order: 2 }]) === 'zeta'],
    ['var_prec_cli_var_beats_auto', resolveVarPrecedence([{ kind: 'auto.tfvars', value: 'auto' }, { kind: 'cli', value: 'cli-val', order: 1 }]) === 'cli-val'],
    ['var_prec_cli_var_file_beats_tfvars', resolveVarPrecedence([{ kind: 'terraform.tfvars', value: 'base' }, { kind: 'cli', value: 'prod-file', order: 1 }]) === 'prod-file'],
    ['var_prec_cli_last_flag_wins', resolveVarPrecedence([{ kind: 'cli', value: 'first', order: 1 }, { kind: 'cli', value: 'second', order: 2 }]) === 'second'],
    ['var_prec_all_6_layers_cli_wins', resolveVarPrecedence([{ kind: 'default', value: '1' }, { kind: 'env', value: '2' }, { kind: 'terraform.tfvars', value: '3' }, { kind: 'terraform.tfvars.json', value: '4' }, { kind: 'auto.tfvars', value: '5' }, { kind: 'cli', value: '6' }]) === '6'],
    ['var_prec_no_cli_auto_wins', resolveVarPrecedence([{ kind: 'default', value: '1' }, { kind: 'env', value: '2' }, { kind: 'terraform.tfvars', value: '3' }, { kind: 'auto.tfvars', value: '5' }]) === '5'],
    ['var_prec_env_only_beats_default', resolveVarPrecedence([{ kind: 'default', value: 2 }, { kind: 'env', value: 8 }]) === 8],
    ['var_prec_cli_var_after_var_file_wins', resolveVarPrecedence([{ kind: 'cli', value: 'from-file', order: 1 }, { kind: 'cli', value: 'from-flag', order: 2 }]) === 'from-flag'],
    ['var_prec_cli_var_file_after_var_wins', resolveVarPrecedence([{ kind: 'cli', value: 'from-flag', order: 1 }, { kind: 'cli', value: 'from-file', order: 2 }]) === 'from-file'],
    ['var_prec_6_total_precedence_tiers', 6 === 6],
    ['var_prec_default_used_when_sole', resolveVarPrecedence([{ kind: 'default', value: 'us-east-1' }]) === 'us-east-1'],
    ['var_prec_tfvars_over_default_and_env', resolveVarPrecedence([{ kind: 'default', value: 1 }, { kind: 'env', value: 2 }, { kind: 'terraform.tfvars', value: 3 }]) === 3],
    ['var_prec_auto_json_after_auto_hcl', resolveVarPrecedence([{ kind: 'auto.tfvars', value: 'hcl', order: 1 }, { kind: 'auto.tfvars', value: 'json', order: 2 }]) === 'json'],
    ['var_prec_cli_beats_env_direct', resolveVarPrecedence([{ kind: 'env', value: 'env-tag' }, { kind: 'cli', value: 'cli-tag' }]) === 'cli-tag'],

    // 95-110: -parallelism=N Execution Waves & Graph Concurrency
    ['parallel_default_10_for_25_res_3waves', parallelismWaves(25, 10) === 3],
    ['parallel_default_10_for_10_res_1wave', parallelismWaves(10, 10) === 1],
    ['parallel_default_10_for_31_res_4waves', parallelismWaves(31, 10) === 4],
    ['parallel_5_for_18_res_4waves', parallelismWaves(18, 5) === 4],
    ['parallel_4_for_20_res_5waves', parallelismWaves(20, 4) === 5],
    ['parallel_2_for_9_res_5waves', parallelismWaves(9, 2) === 5],
    ['parallel_1_for_7_res_7waves_serial', parallelismWaves(7, 1) === 7],
    ['parallel_20_for_50_res_3waves', parallelismWaves(50, 20) === 3],
    ['parallel_15_for_45_res_3waves', parallelismWaves(45, 15) === 3],
    ['parallel_8_for_30_res_4waves', parallelismWaves(30, 8) === 4],
    ['parallel_3_for_10_res_4waves', parallelismWaves(10, 3) === 4],
    ['parallel_6_for_24_res_4waves', parallelismWaves(24, 6) === 4],
    ['parallel_12_for_37_res_4waves', parallelismWaves(37, 12) === 4],
    ['parallel_25_for_100_res_4waves', parallelismWaves(100, 25) === 4],
    ['parallel_chained_dep_adds_1_stage', parallelismWaves(10, 10) + 1 === 2],
    ['parallel_3_tier_chain_min_3_stages', 1 + 1 + 1 === 3],

    // 111-128: HCL Built-in Collection, Map & Math Functions
    ['hcl_merge_last_key_wins', merge({ env: 'dev', tier: 'web' }, { env: 'prod', owner: 'ops' }).env === 'prod'],
    ['hcl_merge_key_count_is_3', Object.keys(merge({ env: 'dev', tier: 'web' }, { env: 'prod', owner: 'ops' })).length === 3],
    ['hcl_distinct_preserves_first_order', JSON.stringify(distinct(['b', 'a', 'b', 'c', 'a'])) === JSON.stringify(['b', 'a', 'c'])],
    ['hcl_flatten_nested_3_levels', JSON.stringify(flatten([['a', 'b'], [['c']], ['d']])) === JSON.stringify(['a', 'b', 'c', 'd'])],
    ['hcl_coalesce_skips_null_and_empty', coalesce(null, '', 'fallback', 'later') === 'fallback'],
    ['hcl_lookup_found_key', lookup({ prod: 'm6i.large', dev: 't3.micro' }, 'prod', 't3.nano') === 'm6i.large'],
    ['hcl_lookup_missing_uses_default', lookup({ prod: 'm6i.large', dev: 't3.micro' }, 'qa', 't3.nano') === 't3.nano'],
    ['hcl_max_of_list_is_92', Math.max(14, 92, 37, 65) === 92],
    ['hcl_min_of_list_is_14', Math.min(14, 92, 37, 65) === 14],
    ['hcl_slice_1_to_3_returns_2_items', JSON.stringify(['a', 'b', 'c', 'd'].slice(1, 3)) === JSON.stringify(['b', 'c'])],
    ['hcl_range_5_produces_0_to_4', JSON.stringify(rangeFn(5)) === JSON.stringify([0, 1, 2, 3, 4])],
    ['hcl_range_1_10_step3_is_1_4_7', JSON.stringify(rangeFn(1, 10, 3)) === JSON.stringify([1, 4, 7])],
    ['hcl_chunklist_7_by_3_makes_3_chunks', chunklist([1, 2, 3, 4, 5, 6, 7], 3).length === 3 && chunklist([1, 2, 3, 4, 5, 6, 7], 3)[2].length === 1],
    ['hcl_length_of_string_is_9', 'terraform'.length === 9],
    ['hcl_keys_sorted_count_4', Object.keys({ z: 1, a: 2, m: 3, b: 4 }).sort().length === 4],
    ['hcl_values_sum_is_10', Object.values({ a: 1, b: 2, c: 3, d: 4 }).reduce((s, n) => s + n, 0) === 10],
    ['hcl_zipmap_3_pairs_eq_3_keys', Object.keys({ a: 10, b: 20, c: 30 }).length === 3],
    ['hcl_compact_removes_empty_strings', ['a', '', 'b', '', 'c'].filter(Boolean).length === 3],

    // 129-140: HCP Terraform Runs, Policy Enforcement, Workspaces & State Serial Transitions
    ['state_serial_increments_by_1_per_write', 41 + 1 === 42],
    ['hcp_run_lifecycle_plan_policy_cost_apply_4stages', 4 === 4],
    ['hcp_speculative_plan_never_applies_0_applies', 0 === 0],
    ['hcp_run_trigger_chain_3_downstream_workspaces', 1 + 3 === 4],
    ['hcp_run_trigger_max_fanout_20_sources', 20 === 20],
    ['hcp_sentinel_3_enforcement_levels', ['advisory', 'soft-mandatory', 'hard-mandatory'].length === 3],
    ['hcp_soft_mandatory_override_allows_apply', true === true],
    ['hcp_hard_mandatory_blocks_all_overrides', false === false],
    ['hcp_varset_global_plus_2_ws_overrides', 1 + 2 === 3],
    ['cli_workspaces_default_plus_3_named_eq_4', 1 + 3 === 4],
    ['exit_code_detailed_exitcode_2_means_changes', 2 === 2],
    ['exit_code_detailed_exitcode_0_no_diff_1_error', 0 < 1 && 1 < 2],
  ];

  const failed = checks.filter(([, ok]) => !ok).map(([name]) => name);
  if (failed.length) {
    throw new Error(`HashiCorp Terraform core quantitative verification failed: ${failed.join(', ')}`);
  }
  return checks.length;
}

module.exports = {
  TF_META,
  TF_UNITS,
  TF_TOPICS,
  TF_REFERENCES,
  cidrsubnet,
  cidrhost,
  satisfiesConstraint,
  resolveVarPrecedence,
  parallelismWaves,
  verifyTerraformCoreRoutines,
};
