'use strict';

// Study Layers for Google Cloud Associate Cloud Engineer (ACE) (`gcp-ace-cloud-engineer-foundation-pilot`):
// 4 quickReference, 30 glossary, 6 playbooks, 4 unique unscored GCP ACE workshops,
// 20 source-reviewed-editorial-pass flashcards (back >= 80c), 4 memoryAids,
// 20 topicDiagnosticRoutes, 10 studySessionPlans, 4 spacedReviewPlans,
// 4 unitReviewRoutes, 3 reviewLadders, 3 practiceForms.

const { ACE_UNITS, ACE_TOPICS } = require('./gcp_ace_cloud_engineer_blueprint.cjs');

function buildGcpAceStudyLayers({ items, chapters }) {
  const byTopic = (tid) => items.filter((it) => it.topicId === tid).map((it) => it.id);

  const quickReference = [
    {
      id: 'ace-qr-01',
      unitId: ACE_UNITS[0].id,
      title: 'D1 Quick Reference: Resource Hierarchy, IAM & WIF, Billing FinOps, gcloud & Governance',
      formulas: [
        'Resource Hierarchy: Organization -> Folders (up to 10 deep) -> Projects (Billing/Quota/API boundary) -> Resources',
        'Project Identifiers: Project Name (Mutable) | Project ID (Globally Unique, Immutable) | Project Number (Immutable)',
        'IAM Allow Inheritance: Strictly Additive Downward (Union) — Child Allow Bindings NEVER Subtract Parent Grants',
        'Budget Automated Cap Pipeline: Billing Budget Threshold -> Cloud Pub/Sub Topic -> Cloud Function / Cloud Run',
        'Audit Log Defaults: Admin Activity & System Event (Always On, Free, 400d) | Data Access (Opt-In except BQ, Paid, 30d)',
      ],
      decisionRules: [
        'Prefer Predefined roles over Custom roles (and avoid Basic Owner/Editor/Viewer in production); use Workload Identity Federation (external CI/AWS/Azure) or SA Impersonation instead of JSON keys.',
        'Use key-value Labels (`env:prod`, `team:fin`) paired with BigQuery Detailed Billing Export for departmental chargeback; never confuse Labels with VPC Network Tags.',
        'Switch environments rapidly via `gcloud config configurations activate <name>`; use Organization Policies to restrict regions/external IPs/JSON keys and Project Liens to block accidental project deletion.',
      ],
      cautions: [
        'Cloud Billing Budgets send alerts ONLY and never automatically shut down running resources unless wired to Pub/Sub + Cloud Functions.',
        'In Cloud Shell, only the 5 GB `$HOME` directory persists across inactive sessions; system directories like `/tmp` or `/usr/local/bin` reset.',
      ],
    },
    {
      id: 'ace-qr-02',
      unitId: ACE_UNITS[1].id,
      title: 'D2 Quick Reference: Compute Engine, GKE CIDR Math, Serverless, Cloud Storage & Databases',
      formulas: [
        'Compute Discounts: Spot VMs = 60-91% off (30s notice, no 24h cap) | 1-yr CUD = ~37% off | 3-yr CUD = ~55% off',
        'GKE Node Pod Block: mask = 32 - ceil(log2(2 * maxPodsPerNode)) [110->/24, 64->/25, 32->/26, 16->/27] | maxNodes = 2^(nodeMask - podRangeMask)',
        'Cloud Storage Early Deletion: max(0, minDays - heldDays) | Standard=0d · Nearline=30d · Coldline=90d · Archive=365d',
        'Cloud Storage V4 Signed URL Max Expiry: 7 days (604,800 seconds) for temporary unauthenticated object access',
        'BigQuery On-Demand Cost: $6.25 / TiB scanned (after 1 TiB/mo free) | Long-Term Storage (unmodified >= 90d) = 50% off',
      ],
      decisionRules: [
        'Choose GKE Autopilot for hands-off per-Pod billing and built-in hardening; choose GKE Standard for custom node pools, Spot pools, GPUs, or kernel tuning; always bind KSA->GSA with Workload Identity.',
        'Choose Cloud Run for stateless containers with scale-to-zero, Cloud Functions 2nd Gen for event glue, and App Engine Standard (scale-to-zero) over Flexible (min 1 VM) for idle savings.',
        'Database selector: Regional SQL -> Cloud SQL; Global horizontal ACID SQL -> Cloud Spanner; Mobile/web docs -> Firestore; Petabyte IoT/time-series -> Bigtable; Sub-ms Redis -> Memorystore; OLAP SQL -> BigQuery.',
      ],
      cautions: [
        'All four Cloud Storage classes offer immediate millisecond access—Coldline and Archive do NOT require offline restore waits, only retrieval fees and minimum duration billing.',
        'Adding `LIMIT 10` in BigQuery does NOT reduce on-demand scan cost; reduce scanned bytes via Partitioning, Clustering, and explicit column selection.',
      ],
    },
    {
      id: 'ace-qr-03',
      unitId: ACE_UNITS[2].id,
      title: 'D3 Quick Reference: VPC 4-IP Math, Firewalls, Hybrid Links, Load Balancing & CI/CD',
      formulas: [
        'GCP Primary Subnet Usable IPs: 2^(32 - p) - 4 (Reserved: network, gateway .1, second-to-last, broadcast) [/24=252, /23=508, /20=4092]',
        'VPC Firewall Precedence: Priority 0-65535 (Lowest Wins) | Equal Priority Tie-Breaker: DENY beats ALLOW | Implied 65535: Allow Egress / Deny Ingress',
        'Load Balancer Health Check Probe Ranges: 35.191.0.0/16 and 130.211.0.0/22 (must be allowed in VPC ingress firewalls)',
        'MIG Autoscaler Target Replicas: clamp(ceil(totalLoad / targetUtilization), minReplicas, maxReplicas)',
        'Hybrid Capacities: HA VPN = 99.99% SLA (~3 Gbps/tunnel, IPSec) | Partner IC = 50 Mbps-50 Gbps | Dedicated IC = 10/100 Gbps',
      ],
      decisionRules: [
        'Use Custom mode VPCs for production (subnets are regional and expand non-disruptively, never shrink); use Private Google Access for Google APIs and Cloud NAT for outbound external internet.',
        'Use Shared VPC for centralized networking inside one Organization; use VPC Peering (non-transitive!) for cross-organization or decentralized private peering.',
        'Use Global External Application LB (Anycast Premium Tier) for HTTP(S) + Cloud Armor + Cloud CDN; use Regional External Passthrough Network LB for UDP or original client IP preservation.',
      ],
      cautions: [
        'VPC Network Peering is strictly NON-TRANSITIVE (A-B and B-C do not connect A to C), and Cloud Interconnect is NOT IPSec-encrypted by default.',
        'Compute Engine Instance Templates are IMMUTABLE—create a new template version to roll updates across a Regional MIG.',
      ],
    },
    {
      id: 'ace-qr-04',
      unitId: ACE_UNITS[3].id,
      title: 'D4 Quick Reference: Cloud Monitoring SLOs, Logging Sinks, DR Waves, KMS & Security',
      formulas: [
        '30-Day SLO Error Budgets (43,200 min): 99.0%=432m | 99.5%=216m | 99.9%=43.2m | 99.95%=21.6m | 99.99%=4.32m | 99.999%=0.432m',
        '28-Day SLO Error Budgets (40,320 min): 99.9%=40.32m | 99.95%=20.16m | 99.99%=4.032m | Burn Exhaustion Hours = WindowHours / BurnRate',
        'MIG Rolling Update Waves: ceil(instanceCount / (maxSurge + maxUnavailable)) [Set maxUnavailable=0 for zero capacity dip]',
        'Incremental Snapshot Storage: BaseFullSize + Sum(DeltaBlocks) | Regional PD Cost = 2x Provisioned GB (Synchronous 2-Zone RPO=0)',
        'IAP TCP Forwarding (Zero-Public-IP SSH/RDP): Allow Ingress from 35.235.240.0/20 + Grant roles/iap.tunnelResourceAccessor',
      ],
      decisionRules: [
        'Install Ops Agent on Compute Engine VMs to collect guest RAM/disk-space metrics and structured logs; use a central Metrics Scope project for multi-project observability.',
        'Route Cloud Logging sinks to GCS (cheap archive), BigQuery (SQL analytics), or Pub/Sub (external SIEM stream); use Cloud Trace for RPC latency spans and Cloud Profiler for CPU/heap flame graphs.',
        'Use Secret Manager for versioned app passwords/tokens, Cloud KMS (CMEK/HSM/EKM) for customer-controlled encryption keys, and VPC Service Controls to stop GCS/BQ API data exfiltration.',
      ],
      cautions: [
        'Log Router Exclusion Filters drop logs BEFORE storage and Log-Based Metric extraction—do not exclude log streams needed by alert metrics.',
        'CSEK works ONLY on Compute Engine Persistent Disks and Cloud Storage, and losing a CSEK key renders the encrypted data permanently unrecoverable.',
      ],
    },
  ];

  const glossary = [
    { term: 'GCP Resource Hierarchy', definition: 'Four-tier containment tree (Organization -> Folders -> Projects -> Resources) governing additive IAM allow inheritance, Organization Policies, quotas, and billing boundaries.', unitId: ACE_UNITS[0].id },
    { term: 'Project ID vs. Project Name vs. Project Number', definition: 'Project Name is a mutable display label, whereas Project ID (globally unique) and Project Number (Google-assigned) remain permanently immutable after project creation.', unitId: ACE_UNITS[0].id },
    { term: 'Predefined vs. Custom vs. Basic IAM Roles', definition: 'Predefined roles are Google-managed least-privilege bundles (preferred); Custom roles fill narrow permission gaps with customer upkeep; Basic roles (Owner/Editor/Viewer) are coarse legacy roles avoided in production.', unitId: ACE_UNITS[0].id },
    { term: 'Workload Identity Federation (WIF)', definition: 'Keyless authentication mechanism letting external AWS, Azure, GitHub Actions, or OIDC/SAML workloads exchange native tokens for short-lived GCP credentials without JSON key files.', unitId: ACE_UNITS[0].id },
    { term: 'Service Account Impersonation', definition: 'Temporary privilege elevation (`--impersonate-service-account` via `roles/iam.serviceAccountTokenCreator`) issuing audited 1-hour tokens rather than downloading static service account keys.', unitId: ACE_UNITS[0].id },
    { term: 'Cloud Billing Budget & Pub/Sub Trigger', definition: 'Spend monitoring rule emitting actual or forecasted threshold alerts to email or Pub/Sub; never halts resources alone unless wired to Cloud Functions or Cloud Run.', unitId: ACE_UNITS[0].id },
    { term: 'Resource Labels vs. Network Tags', definition: 'Key-value Labels propagate to BigQuery Billing Exports for FinOps chargeback, whereas simple string Network Tags target VPC firewall rules and custom routes.', unitId: ACE_UNITS[0].id },
    { term: 'Organization Policy Service', definition: 'Centralized guardrail enforcing Boolean or List constraints (such as restricting regions or disabling JSON key creation) across Organizations, Folders, and Projects—even overriding Project Owners.', unitId: ACE_UNITS[0].id },
    { term: 'Project Lien', definition: 'Safeguard attached to critical projects (such as a Shared VPC Host Project) blocking accidental project deletion until an authorized admin explicitly removes the lien.', unitId: ACE_UNITS[0].id },
    { term: 'Admin Activity vs. Data Access Audit Logs', definition: 'Admin Activity logs are always on, free, and kept 400 days for config/IAM writes; Data Access logs are opt-in (except BigQuery), billable, and kept 30 days by default for data reads/writes.', unitId: ACE_UNITS[0].id },
    { term: 'Spot VMs & Committed Use Discounts (CUDs)', definition: 'Spot VMs offer 60-91% discounts with 30-second preemption notice and no 24-hour cap for fault-tolerant jobs; 1-year (~37%) and 3-year (~55%) CUDs discount predictable steady-state compute.', unitId: ACE_UNITS[1].id },
    { term: 'Local SSD vs. Persistent Disk', definition: 'Local SSD provides ultra-low-latency ephemeral NVMe scratch storage lost on VM stop/termination, whereas Persistent Disk (`pd-balanced`, `pd-ssd`, Hyperdisk) delivers durable network-attached block storage.', unitId: ACE_UNITS[1].id },
    { term: 'GKE Autopilot vs. GKE Standard', definition: 'Autopilot manages nodes and security automatically with per-Pod billing; Standard exposes full node pool, Spot VM, GPU, and OS kernel configuration billed per underlying VM node.', unitId: ACE_UNITS[1].id },
    { term: 'Workload Identity for GKE', definition: 'Recommended keyless Pod authentication binding a Kubernetes ServiceAccount (KSA) to a Google IAM ServiceAccount (GSA) via `roles/iam.workloadIdentityUser`.', unitId: ACE_UNITS[1].id },
    { term: 'Cloud Run & Cloud Run Functions (2nd Gen)', definition: 'Serverless container platform (`Cloud Run`) and Eventarc-backed event-driven functions (`2nd Gen`) offering request concurrency, traffic splitting, and automatic scale-to-zero.', unitId: ACE_UNITS[1].id },
    { term: 'Cloud Storage Classes & Early Deletion', definition: 'Four millisecond-access classes—Standard (0d), Nearline (30d), Coldline (90d), Archive (365d)—where deleting or overwriting before minimum duration bills remaining days (`Autoclass` automates tiering).', unitId: ACE_UNITS[1].id },
    { term: 'Cloud Spanner vs. Cloud SQL', definition: 'Cloud SQL runs managed regional MySQL/PostgreSQL/SQL Server with vertical scale, whereas Cloud Spanner delivers globally distributed, horizontally scalable, strongly consistent ACID SQL.', unitId: ACE_UNITS[1].id },
    { term: 'BigQuery Partitioning & Clustering', definition: 'Cost and latency optimizations that prune unqueried date/range partitions and sort rows by up to 4 clustering columns to slash `$6.25/TiB` on-demand scan costs.', unitId: ACE_UNITS[1].id },
    { term: 'GCP Regional Subnet 4-IP Reservation', definition: 'Google Cloud reserves 4 IPs per primary subnet (network, gateway `.1`, second-to-last, broadcast), giving `2^(32-p) - 4` usable VM IPs; subnets expand in-place without downtime.', unitId: ACE_UNITS[2].id },
    { term: 'VPC Firewall Rule Priority', definition: 'Stateful VPC-wide rules evaluated from priority `0` to `65535` (lowest number wins; equal priority favors `DENY`), sitting above implied `65535` allow-egress and deny-ingress rules.', unitId: ACE_UNITS[2].id },
    { term: 'Private Google Access vs. Cloud NAT', definition: 'Private Google Access (per-subnet flag) lets private VMs reach Google APIs internally, whereas Cloud NAT (regional Cloud Router gateway) provides outbound-only SNAT to the public internet.', unitId: ACE_UNITS[2].id },
    { term: 'Shared VPC vs. VPC Network Peering', definition: 'Shared VPC centralizes Host Project subnets for Service Projects within one Organization; VPC Network Peering links independent or cross-Org VPCs privately but is strictly non-transitive.', unitId: ACE_UNITS[2].id },
    { term: 'Dedicated vs. Partner Cloud Interconnect', definition: 'Dedicated Interconnect provides 10/100 Gbps direct fiber at a Google PoP; Partner Interconnect provides 50 Mbps-50 Gbps via a carrier when not co-located; neither adds IPSec by default.', unitId: ACE_UNITS[2].id },
    { term: 'Global External Application LB & Cloud Armor', definition: 'Single Global Anycast IP (Premium Tier) Layer 7 HTTP(S) proxy integrating edge caching (`Cloud CDN`) and OWASP WAF/DDoS protection (`Cloud Armor`), probed by `35.191.0.0/16` and `130.211.0.0/22`.', unitId: ACE_UNITS[2].id },
    { term: 'Managed Instance Group (MIG) & Immutable Template', definition: 'Autoscaled, autohealed fleet of identical VMs (Regional MIG spans 3 zones) built from an immutable Instance Template and updated via rolling `maxSurge`/`maxUnavailable` waves.', unitId: ACE_UNITS[2].id },
    { term: 'Ops Agent & Metrics Scope', definition: 'Unified VM telemetry agent collecting guest OS memory/disk metrics and structured logs into Cloud Monitoring, aggregated across projects via a central Metrics Scope project.', unitId: ACE_UNITS[3].id },
    { term: 'SLO Error Budget & Burn Rate', definition: 'Permitted unreliability window (`30d`: `99.9% = 43.2m`, `99.95% = 21.6m`, `99.99% = 4.32m`) monitored via burn-rate alerts to balance release velocity against user reliability.', unitId: ACE_UNITS[3].id },
    { term: 'Cloud Logging Log Router Sinks & Exclusions', definition: 'Routing pipeline forwarding logs to GCS, BigQuery, Pub/Sub, or Log Buckets while Exclusion Filters drop noisy logs before billing (and before Log-Based Metric extraction).', unitId: ACE_UNITS[3].id },
    { term: 'Regional Persistent Disk & Incremental Snapshots', definition: 'Regional PDs synchronously replicate block storage across 2 zones (`RPO=0`, 2x storage cost); Standard Snapshots store incremental global backups safely consolidated if older snapshots are deleted.', unitId: ACE_UNITS[3].id },
    { term: 'VPC Service Controls & Identity-Aware Proxy (IAP)', definition: 'VPC-SC creates API-level data-exfiltration perimeters around GCS/BigQuery/Secret Manager; IAP enables Zero-Trust web auth and private SSH/RDP via `35.235.240.0/20` without external VM IPs.', unitId: ACE_UNITS[3].id },
  ];

  const misconceptionRemediationPlaybooks = [
    {
      id: 'ace-pb-01',
      unitId: ACE_UNITS[0].id,
      title: 'Fixing IAM Additive Inheritance Errors, Static JSON Key Traps & Budget Cap Myths',
      misconception: 'Trying to revoke parent Folder IAM roles inside a child Project, exporting JSON service account keys for CI/CD, or assuming Billing Budgets stop VMs automatically at 100%.',
      remediationSteps: [
        'Keep IAM allow bindings at the narrowest Folder or Project node because IAM allow policies are strictly additive downward and cannot be subtracted by child allow policies.',
        'Replace static JSON keys with Workload Identity Federation for external CI/AWS/Azure pipelines, Service Account Impersonation for humans, and `constraints/iam.disableServiceAccountKeyCreation` org-wide.',
        'Wire Cloud Billing Budget alerts to a Pub/Sub topic triggering a Cloud Function when automated spend caps are required, and attach `key:value` Labels for BigQuery Billing Export chargeback.',
      ],
      practiceItemIds: [...byTopic('1.1').slice(0, 2), ...byTopic('1.2').slice(0, 2), ...byTopic('1.3').slice(0, 2)],
    },
    {
      id: 'ace-pb-02',
      unitId: ACE_UNITS[0].id,
      title: 'Separating Org Policies from IAM, Admin Activity vs Data Access Logs & Cloud Shell Persistence',
      misconception: 'Assuming Project Owners can bypass Organization Policies, expecting GCS object reads in default Audit Logs, or storing tools outside `$HOME` in Cloud Shell.',
      remediationSteps: [
        'Use Organization Policy constraints (`gcp.resourceLocations`, `compute.vmExternalIpAccess`) to restrict *what* resources can be configured across the hierarchy—even overriding Project Owners.',
        'Remember Admin Activity & System Event logs are always on (free, 400d), whereas Data Access logs (`DATA_READ`/`DATA_WRITE`) must be explicitly enabled (except BigQuery) and incur ingestion charges.',
        'Persist scripts exclusively inside Cloud Shell 5 GB `$HOME`, switch profiles with `gcloud config configurations activate`, and protect core host projects with a Project Lien.',
      ],
      practiceItemIds: [...byTopic('1.4').slice(0, 3), ...byTopic('1.5').slice(0, 3)],
    },
    {
      id: 'ace-pb-03',
      unitId: ACE_UNITS[1].id,
      title: 'Mastering GKE Pod CIDR Sizing, Spot VM Rules & App Engine Standard vs Flexible Boundaries',
      misconception: 'Sizing GKE Pod ranges at 1x `maxPodsPerNode`, thinking Spot VMs expire after 24 hours, or expecting App Engine Flexible to scale to zero.',
      remediationSteps: [
        'Compute GKE per-node Pod CIDR as `32 - ceil(log2(2 * maxPodsPerNode))` (`110 -> /24`, `64 -> /25`, `32 -> /26`) and `maxNodes = 2^(nodeMask - podRangeMask)`; bind KSA->GSA via Workload Identity.',
        'Remember Spot VMs carry 60-91% discounts, 30-second preemption warnings, and NO 24-hour runtime cap; never place durable data on ephemeral Local SSDs.',
        'Pick Cloud Run for scale-to-zero containers, Cloud Functions 2nd Gen for Eventarc events, and App Engine Standard (not Flexible, which requires >= 1 VM) when idle scale-to-zero is mandatory.',
      ],
      practiceItemIds: [...byTopic('2.1').slice(0, 2), ...byTopic('2.2').slice(0, 2), ...byTopic('2.3').slice(0, 2)],
    },
    {
      id: 'ace-pb-04',
      unitId: ACE_UNITS[1].id,
      title: 'Eliminating Cloud Storage Early-Deletion Traps, BigQuery LIMIT Myths & Database Mismatches',
      misconception: 'Assuming Archive storage has slow restore delays, adding `LIMIT 10` expecting lower BigQuery bills, or choosing Bigtable for relational SQL joins.',
      remediationSteps: [
        'Apply early-deletion math `max(0, minDays - heldDays)` across `0 / 30 / 90 / 365` days (all classes deliver millisecond access); enable Autoclass for unpredictable reads and V4 Signed URLs (max 7d) for external shares.',
        'Slash `$6.25/TiB` BigQuery on-demand scan bills using Partitioning, Clustering, explicit column selection, and `--dry_run` checks (and leverage automatic 50% Long-Term Storage after 90 unmodified days).',
        'Match databases cleanly: Regional SQL -> Cloud SQL; Global horizontal ACID SQL -> Spanner; Mobile docs -> Firestore; Petabyte low-latency IoT -> Bigtable (avoid monotonic timestamp row keys); Redis cache -> Memorystore.',
      ],
      practiceItemIds: [...byTopic('2.4').slice(0, 3), ...byTopic('2.5').slice(0, 3)],
    },
    {
      id: 'ace-pb-05',
      unitId: ACE_UNITS[2].id,
      title: 'Solving GCP 4-IP Subnet Math, Firewall Tie-Breakers, Private Egress & Hybrid Links',
      misconception: 'Subtracting 5 IPs per GCP subnet, confusing Private Google Access with Cloud NAT, assuming VPC Peering is transitive, or forgetting Load Balancer health-check probe ranges.',
      remediationSteps: [
        'Calculate primary GCP subnet capacity with `2^(32 - p) - 4` (`/24=252`, `/23=508`), remember VPCs are global and subnets are regional (expandable in-place, never shrinkable), and use Custom mode in prod.',
        'Evaluate VPC firewalls by lowest priority (`0-65535`, `DENY` wins ties), allow `35.191.0.0/16` & `130.211.0.0/22` for LB health probes, enable Private Google Access for Google APIs, and deploy Cloud NAT for external internet egress.',
        'Use Shared VPC inside one Org, remember VPC Peering is non-transitive, pick Partner Interconnect (50M-50G) vs Dedicated (10/100G) vs HA VPN (IPSec 99.99%), and always create a new immutable Instance Template for MIG rollouts.',
      ],
      practiceItemIds: [...byTopic('3.1').slice(0, 2), ...byTopic('3.2').slice(0, 1), ...byTopic('3.3').slice(0, 1), ...byTopic('3.4').slice(0, 1), ...byTopic('3.5').slice(0, 1)],
    },
    {
      id: 'ace-pb-06',
      unitId: ACE_UNITS[3].id,
      title: 'Separating Ops Agent Metrics, Log Exclusions, KMS vs Secret Manager & VPC-SC vs Firewalls',
      misconception: 'Expecting default VM RAM monitoring without Ops Agent, storing DB passwords in Cloud KMS, or using VPC Firewall Rules to stop GCS/BigQuery API data exfiltration.',
      remediationSteps: [
        'Deploy the Ops Agent for VM guest RAM/disk metrics, compute 30-day SLO budgets (`99.9%=43.2m`, `99.95%=21.6m`, `99.99%=4.32m`), and pair Cloud Trace (latency spans) with Cloud Profiler (CPU/heap hotspots).',
        'Verify Log Router Exclusion Filters never drop logs needed by Log-Based Metrics, and choose Regional Persistent Disks (`RPO=0`) for 2-zone synchronous failover versus incremental Standard Snapshots for global backup.',
        'Store app credentials in Secret Manager, control encryption keys in Cloud KMS (CMEK/HSM/EKM; CSEK is GCE/GCS only), enforce API exfiltration perimeters with VPC Service Controls, and tunnel private SSH via IAP (`35.235.240.0/20`).',
      ],
      practiceItemIds: [...byTopic('4.1').slice(0, 1), ...byTopic('4.2').slice(0, 1), ...byTopic('4.3').slice(0, 1), ...byTopic('4.4').slice(0, 1), ...byTopic('4.5').slice(0, 2)],
    },
  ];

  const constructedResponseWorkshops = [
    {
      id: 'ace-ws-01-org-iam-billing-governance-design',
      title: 'Workshop 1: Multi-Department Resource Hierarchy, Keyless CI Auth, FinOps Chargeback & Org Governance',
      chapterId: 'ace-ch-01',
      unitId: ACE_UNITS[0].id,
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 15,
      prompt: 'A retail enterprise is onboarding 3 business units (Payments, Logistics, Marketing) across dev and prod onto Google Cloud: (1) design the Organization -> Folder -> Project hierarchy so production workloads stay isolated, engineers cannot override parent security boundaries, and the Shared VPC Host Project cannot be deleted accidentally; (2) eliminate static JSON service account keys for GitHub Actions CI/CD and temporary human troubleshooting while applying least-privilege IAM roles; (3) architect departmental cost attribution across teams plus an automated spending cap for the dev sandbox; and (4) enforce EU-only resource residency and capture every read of sensitive Cloud Storage customer exports in Cloud Audit Logs.',
      stimulus: 'Org -> Folders -> Projects + Project Lien | Predefined Roles + WIF + SA Impersonation | Labels + BQ Billing Export + Budget->Pub/Sub->Function | Org Policy + Data Access Logs.',
      taskParts: [
        'Outline the Folder/Project topology, explain why IAM allow inheritance forbids lower-level subtraction, and specify the exact mechanism protecting the Host Project from accidental deletion.',
        'Detail the keyless authentication architecture for GitHub Actions (Workload Identity Federation) and temporary human elevation (Service Account Impersonation), plus the Org Policy preventing JSON key creation.',
        'Design the FinOps chargeback pipeline (Labels + Detailed BigQuery Export), automated sandbox cap (Budget -> Pub/Sub -> Cloud Function), EU residency Org Policy, and Data Access Audit Log configuration.',
      ],
      planningFrame: [
        { step: '1. Hierarchy & Project Lien', guidance: 'Structure `Organization -> BU Folders (Payments, Logistics, Marketing) -> Environment Sub-Folders (Dev, Prod) -> Dedicated Projects` so billing, quotas, and blast radius stay isolated. Bind IAM roles at the narrowest Folder/Project because IAM allow policies are strictly additive downward. Protect the Shared VPC Host Project with a **Project Lien** (`resourcemanager.projects.delete`) so even an Owner cannot delete it accidentally.' },
        { step: '2. Keyless IAM & Org Guardrail', guidance: 'Use Google-managed **Predefined roles** (avoiding Basic `Owner`/`Editor` roles). Authenticate GitHub Actions via **Workload Identity Federation** (exchanging GitHub OIDC tokens for ephemeral GCP credentials) and grant engineers `roles/iam.serviceAccountTokenCreator` for 1-hour `--impersonate-service-account` sessions. Enforce boolean Organization Policy `constraints/iam.disableServiceAccountKeyCreation` organization-wide.' },
        { step: '3. FinOps, Residency & Audit', guidance: 'Enforce standardized `cost-center` and `env` **Labels** across all resources and enable **Detailed Cloud Billing Export to BigQuery** for SQL/Looker chargeback. Because Budgets never stop spend automatically, connect the Dev Budget to **Pub/Sub -> Cloud Function** to unlink billing at 100%. Enforce `constraints/gcp.resourceLocations` (`in:eu-locations`) on EU Folders, and explicitly opt in to **Data Access Audit Logs** (`DATA_READ`/`DATA_WRITE`) for `storage.googleapis.com` (noting 30d default retention and ingestion cost).' },
      ],
      sampleOutline: [
        'Hierarchy Isolation & Deletion Protection: Build `Organization -> Business Unit Folders -> Dev/Prod Sub-Folders -> Per-Workload Projects` so quotas, APIs, and IAM stay cleanly segmented. Apply least-privilege grants at the lowest required node because IAM allow inheritance is purely additive downward. Attach a **Project Lien** (`resourcemanager.projects.delete`) on the Shared VPC Host Project to block accidental deletion.',
        'Zero-Static-Key Identity Architecture: Standardize on Google-managed **Predefined roles** and enforce `constraints/iam.disableServiceAccountKeyCreation` at the Organization node. Connect GitHub Actions via **Workload Identity Federation** (OIDC token exchange) and use **Service Account Impersonation** (`roles/iam.serviceAccountTokenCreator`) for short-lived, audited human operations.',
        'FinOps Chargeback, Automated Sandbox Cap & Compliance Logging: Tag resources with `team` and `env` **Labels** flowing into **BigQuery Detailed Billing Export**. Attach a Billing Budget on dev projects publishing threshold alerts to **Cloud Pub/Sub -> Cloud Function** to disable billing automatically at 100%. Enforce EU data residency via `constraints/gcp.resourceLocations` (`in:eu-locations`), and enable **Data Access Audit Logs** (`DATA_READ`) for Cloud Storage alongside always-on Admin Activity logs.',
      ],
      commonPitfalls: [
        'Assuming a Billing Budget automatically stops running VMs at 100% without a Pub/Sub + Cloud Function trigger.',
        'Expecting Cloud Storage object downloads to appear in default Admin Activity logs without opting into Data Access Audit Logs.',
      ],
      successCriteria: [
        'Organization -> Folder -> Project hierarchy, additive IAM inheritance rule, and Project Lien safeguard are accurate.',
        'Predefined-first role selection, Workload Identity Federation, Service Account Impersonation, and `disableServiceAccountKeyCreation` are specified.',
        'Labels + BigQuery Billing Export, Budget -> Pub/Sub -> Cloud Function cap, `gcp.resourceLocations` constraint, and Data Access logs are complete.',
      ],
    },
    {
      id: 'ace-ws-02-compute-gke-storage-bigquery-plan',
      title: 'Workshop 2: Compute Cost Optimization, GKE Pod CIDR Capacity, GCS Lifecycle & BigQuery Architecture',
      chapterId: 'ace-ch-02',
      unitId: ACE_UNITS[1].id,
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 15,
      prompt: 'A SaaS analytics company is architecting four production workloads on Google Cloud: (1) a steady-state 24/7 core engine ($4,000/month on-demand `N2` VMs) plus a checkpointed nightly transcoding batch ($2,000/month on-demand) requiring sub-millisecond scratch space; (2) a VPC-native GKE cluster constrained to a `/21` secondary Pod CIDR that must scale up to 32 nodes using keyless Pod authentication to Cloud Storage; (3) a compliance document repository accessed heavily for 30 days, rarely for 60 days, and retained for 7 years with temporary 2-hour downloads for external auditors; and (4) a 100 TiB daily event warehouse in BigQuery currently costing $625 per query when analysts run `SELECT * ... LIMIT 10`. Produce the complete architecture and quantitative savings plan.',
      stimulus: '3-yr CUD (55%) + Spot VMs (75%) + Local SSD | GKE /21 Pod CIDR -> 32 nodes (maxPods=32) + Workload Identity | GCS 0/30/90/365 + V4 Signed URL | BigQuery Partitioning/Clustering.',
      taskParts: [
        'Calculate monthly costs using a 3-year CUD (55% off) for the steady-state `N2` workload and Spot VMs (75% off) with Local SSD for the batch job, explaining preemption and ephemerality.',
        'Compute the exact `maxPodsPerNode` setting required so a `/21` GKE Pod secondary range supports 32 nodes, contrast Autopilot vs. Standard, and specify keyless Pod-to-GCS IAM via Workload Identity.',
        'Design the Cloud Storage lifecycle transitions (accounting for 30/90/365-day minimums) + V4 Signed URLs, and calculate the BigQuery cost reduction from Partitioning, Clustering, and column projection.',
      ],
      planningFrame: [
        { step: '1. Compute Discounts & Scratch', guidance: 'Apply a **3-year Resource CUD (55% off)** to the steady-state `$4,000/mo` `N2` fleet -> **`$1,800/mo`** (`$2,200/mo` savings). Run the fault-tolerant nightly batch on **Spot VMs** (75% off `$2,000/mo` -> **`$500/mo`**, 30-second shutdown notice, no 24h cap) attached to ephemeral **Local SSD** for fast scratch space (flushing final outputs to Cloud Storage).' },
        { step: '2. GKE /21 CIDR & Workload Identity', guidance: 'Default `maxPodsPerNode = 110` consumes a `/24` per node (`2^(24-21) = 8` nodes max—too small!). Setting **`--max-pods-per-node=32`** reduces each node block to **`/26`** (`64` IPs = `2 * 32`), allowing `2^(26-21) = 32` nodes inside `/21`! Use **GKE Standard** if custom `--max-pods-per-node` + Spot node pools are needed (or Autopilot for hands-off per-Pod ops), and bind KSA -> GSA via **Workload Identity** (`roles/iam.workloadIdentityUser`) instead of JSON keys.' },
        { step: '3. GCS Tiering & BigQuery Cost', guidance: 'Start objects in **Standard** (`0d`), configure **Object Lifecycle Management** to transition at `Age >= 30` to **Nearline** (`30d`), `Age >= 90` to **Coldline** (`90d`), and `Age >= 365` to **Archive** (`365d`, with Bucket Lock for 7-year WORM retention; avoid early deletions). Issue **V4 Signed URLs** (`duration=2h`, max 7d) for auditors. In **BigQuery**, explain `LIMIT 10` does NOT lower `$6.25/TiB` scans—**Partition** by `event_date`, **Cluster** by `tenant_id`, and project explicit columns (dropping a 100 TiB scan to 4 TiB cuts query cost from **`$625` to `$25`**; partitions untouched 90 days automatically drop storage cost 50%).' },
      ],
      sampleOutline: [
        'Compute Optimization & Ephemeral Scratch: Purchase a 3-year CUD (55% discount) on the steady-state `$4,000/mo` `N2` compute tier to reduce monthly spend to `$1,800/mo`. Move the checkpointed nightly batch job onto **Spot VMs** (at 75% off, `$500/mo`, handling the 30-second preemption notice gracefully with no 24-hour runtime limit) paired with ephemeral **Local SSD** scratch volumes whose durable outputs write to Cloud Storage.',
        'GKE Pod CIDR Sizing & Keyless Pod Identity: Because default `maxPodsPerNode = 110` assigns `/24` per node (supporting only 8 nodes in `/21`), configure **`maxPodsPerNode = 32`** so each node receives a `/26` block (`64` IPs), supporting exactly `2^(26 - 21) = 32` nodes within the `/21` secondary range. Authenticate Pods to Cloud Storage using **Workload Identity Federation for GKE** (binding KSA to GSA with `roles/iam.workloadIdentityUser`).',
        'Cloud Storage Lifecycle, Signed URLs & BigQuery Pruning: Use **Uniform Bucket-Level Access** with Lifecycle rules stepping Standard -> Nearline (30d) -> Coldline (90d) -> Archive (365d) plus Bucket Lock for 7-year compliance, and generate 2-hour **V4 Signed URLs** for auditors. Replace `SELECT * ... LIMIT 10` in BigQuery with date **Partitioning**, **Clustering**, explicit column projection, and `--dry_run` checks, reducing a 100 TiB (`$625`) scan to 4 TiB (`$25`) while earning automatic 50% Long-Term Storage after 90 days.',
      ],
      commonPitfalls: [
        'Leaving `maxPodsPerNode` at 110 (limiting a `/21` Pod range to only 8 nodes instead of 32) or storing durable checkpoints on Local SSD.',
        'Assuming `LIMIT 10` reduces BigQuery on-demand scan billing or making the compliance bucket public instead of issuing Signed URLs.',
      ],
      successCriteria: [
        '3-year CUD (`$1,800/mo`), Spot VM (`$500/mo`, 30s notice), and Local SSD ephemerality are mathematically verified.',
        '`maxPodsPerNode = 32` -> `/26` per node -> `32` nodes in `/21`, plus Workload Identity KSA->GSA binding, are exact.',
        'GCS 30/90/365 lifecycle + Bucket Lock + V4 Signed URL, and BigQuery `$625` -> `$25` partition/column pruning are complete.',
      ],
    },
    {
      id: 'ace-ws-03-vpc-hybrid-lb-mig-cicd-blueprint',
      title: 'Workshop 3: Global VPC 4-IP Sizing, Private Egress, Hybrid Interconnect, Global LB & MIG CI/CD',
      chapterId: 'ace-ch-03',
      unitId: ACE_UNITS[2].id,
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 15,
      prompt: 'A cloud network engineer is deploying a multi-region public web API connected to an on-premises data center (requiring 2 Gbps private encrypted bandwidth, NOT co-located at a Google PoP): (1) design a Custom mode VPC with a regional subnet sized for at least 400 VMs (accounting for Google Cloud 4-IP reservation) and configure zero-external-IP backend VMs to access both Cloud Storage and external PyPI package repos; (2) select the optimal hybrid link (with encryption) and explain how to share this VPC across 8 application projects cleanly without peering transitivity issues; (3) configure Global External Application Load Balancing with WAF, edge caching, and required health-check firewall rules; and (4) autoscaling math for 4 backend VMs running at 85% average CPU against a 60% target inside a Regional MIG fed by Cloud Build and Artifact Registry.',
      stimulus: 'Custom VPC /23 (508 usable) + PGA + Cloud NAT | Shared VPC + Partner IC (2 Gbps) + HA VPN | Global Ext App LB + Armor + CDN + 35.191/130.211 | Regional MIG (ceil(340/60)=6) + Cloud Build/AR.',
      taskParts: [
        'Size the minimum primary IPv4 subnet CIDR for 400 VMs using `2^(32-p) - 4`, verify non-disruptive expansion rules, and separate Private Google Access from Cloud NAT for zero-public-IP VMs.',
        'Select Shared VPC (Host/Service Projects) over VPC Peering, and choose Partner Interconnect (2 Gbps) + HA VPN over Interconnect for encrypted non-colocated hybrid connectivity.',
        'Specify Global External Application LB + Cloud Armor + Cloud CDN + health-check probe CIDRs (`35.191.0.0/16`, `130.211.0.0/22`), compute the MIG target replicas (`ceil(340/60)`), and outline the Cloud Build -> Artifact Registry -> Immutable Template rollout.',
      ],
      planningFrame: [
        { step: '1. Custom VPC, /23 & Private Egress', guidance: 'Create a **Custom mode VPC** (global VPC, regional subnets). A `/24` provides only `256 - 4 = 252` usable IPs (< 400), so select **`/23`** (`512 - 4 = 508` usable IPs; can expand non-disruptively later if needed, never shrink). Keep backend VMs free of external IPs: enable **Private Google Access** on the subnet for Cloud Storage/Artifact Registry APIs and attach **Cloud NAT** on a Cloud Router for outbound-only external PyPI downloads.' },
        { step: '2. Shared VPC & Encrypted Partner IC', guidance: 'Configure **Shared VPC** with one central Host Project attaching all 8 application Service Projects (avoiding non-transitive VPC Peering meshes). Because 2 Gbps is under Dedicated Interconnect 10 Gbps minimum and the site is not co-located at a Google PoP, deploy **Partner Interconnect** (supports 50 Mbps–50 Gbps via carrier), layered with **HA VPN over Cloud Interconnect** because Interconnect does not include IPSec encryption by default.' },
        { step: '3. Global LB, Health Probes & MIG CI/CD', guidance: 'Front the multi-region MIGs with a **Global External Application Load Balancer** (Premium Tier Anycast IP), attach **Cloud Armor** (OWASP WAF/DDoS) and **Cloud CDN** (edge cache), and add a VPC ingress firewall allowing Google health checks **`35.191.0.0/16`** and **`130.211.0.0/22`**. For autoscaling: `4 VMs * 85% = 340%` total load -> `ceil(340 / 60) = 6` target VMs. Automate builds via **Cloud Build (`cloudbuild.yaml`) -> Artifact Registry (`*.pkg.dev`)**, bake a new **immutable Instance Template**, and trigger a zero-downtime Regional MIG rolling update.' },
      ],
      sampleOutline: [
        'Custom VPC Sizing & Private Egress: Deploy a Custom mode global VPC with a regional **`/23`** subnet (`2^9 - 4 = 508` usable IPs, exceeding the 400-VM requirement where `/24` gives only 252). Omit external VM IPs, enable **Private Google Access** on the subnet for Google APIs, and deploy regional **Cloud NAT** for outbound external package downloads.',
        'Shared VPC & Encrypted Hybrid Connectivity: Centralize networking in a **Shared VPC Host Project** shared across all 8 Service Projects (eliminating non-transitive VPC Peering limitations). Provision **Partner Interconnect** (2 Gbps through a supported carrier without needing Google PoP colocation) paired with **HA VPN over Cloud Interconnect** to enforce end-to-end IPSec encryption.',
        'Global Application LB, Autoscaling & CI/CD Rollout: Configure a **Global External Application Load Balancer** (Premium Tier) integrated with **Cloud Armor** and **Cloud CDN**, allowing ingress health-check probes from `35.191.0.0/16` and `130.211.0.0/22`. With 4 VMs at 85% CPU (`340%` total) against a 60% target, the Regional MIG scales to **`ceil(340 / 60) = 6` VMs**. Run **Cloud Build** to publish images to **Artifact Registry**, build a new **immutable Instance Template**, and perform a rolling update.',
      ],
      commonPitfalls: [
        'Picking a `/24` subnet (only 252 usable IPs) or forgetting Cloud Interconnect lacks native IPSec encryption.',
        'Omitting `35.191.0.0/16` and `130.211.0.0/22` health-check firewall rules or trying to edit an existing Instance Template in-place.',
      ],
      successCriteria: [
        'Custom mode `/23` (`508` usable IPs via `2^9 - 4`), Private Google Access vs. Cloud NAT distinction are exact.',
        'Shared VPC vs. non-transitive Peering and Partner Interconnect (2 Gbps) + HA VPN over Interconnect encryption are accurate.',
        'Global External App LB + Cloud Armor + Cloud CDN + health-check ranges, `ceil(340/60) = 6` MIG replicas, and Cloud Build -> Artifact Registry -> immutable template are complete.',
      ],
    },
    {
      id: 'ace-ws-04-sre-observability-dr-kms-perimeter-plan',
      title: 'Workshop 4: SRE Observability & SLO Budgets, Log Routing, Regional PD/Rolling Updates & Zero-Trust Defense',
      chapterId: 'ace-ch-04',
      unitId: ACE_UNITS[3].id,
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 15,
      prompt: 'A regulated healthcare platform running on Google Cloud needs a complete operations and security hardening plan: (1) monitor VM memory utilization across 12 projects from one central dashboard, compute exact 30-day error budgets for a `99.95%` availability SLO, route Audit Logs to Splunk in real time + 7-year compliance storage cheaply while dropping noisy debug logs, and diagnose distributed API latency vs. CPU hotspots; (2) protect a stateful database VM against single-zone failure with RPO=0 and compute rolling update wave counts for 12 stateless web VMs (`maxSurge=2, maxUnavailable=0`); (3) encrypt BigQuery/GCS using customer-controlled FIPS 140-2 Level 3 hardware keys and remove hardcoded DB passwords from startup scripts; and (4) prevent stolen credentials from exfiltrating BigQuery/GCS data while enabling zero-public-IP SSH administration and automated fleet OS patching.',
      stimulus: 'Central Metrics Scope + Ops Agent + 99.95% (21.6m) | Sinks (Pub/Sub + GCS) + Exclusions + Trace/Profiler | Regional PD + 6 Rolling Waves | Cloud HSM CMEK + Secret Manager | VPC-SC + IAP (35.235.240.0/20) + VM Manager.',
      taskParts: [
        'Architect central multi-project Monitoring (Metrics Scope + Ops Agent), calculate the 30-day `99.95%` SLO error budget, design Log Router Sinks + Exclusion Filter caution, and assign Cloud Trace vs. Cloud Profiler.',
        'Specify Regional Persistent Disk (`RPO=0`, 2x storage) alongside scheduled Standard Snapshots, and compute the exact rolling update waves for 12 VMs with `maxSurge=2, maxUnavailable=0`.',
        'Design Cloud KMS/Cloud HSM CMEK encryption + Secret Manager credential storage, and layer VPC Service Controls, IAP TCP Forwarding (`35.235.240.0/20`), Cloud IDS, and VM Manager OS Patch Management.',
      ],
      planningFrame: [
        { step: '1. Observability, SLOs & APM', guidance: 'Create a dedicated **Metrics Scope** project aggregating all 12 projects and deploy the **Ops Agent** across VMs for guest RAM/disk metrics. For a 30-day (`43,200` min) **`99.95%`** SLO, error budget = **`21.6` minutes** (alert on fast burn rate). Configure an Org-level aggregated **Log Router Sink** to **Pub/Sub** (real-time Splunk SIEM) and **Cloud Storage Archive** (7-year cheap retention), adding an **Exclusion Filter** on `_Default` for noisy `DEBUG` logs (ensuring it never drops logs required by Log-Based Metrics). Use **Cloud Trace** for distributed latency waterfalls and **Cloud Profiler** for continuous CPU/heap flame graphs.' },
        { step: '2. RPO=0 Storage & MIG Rollout', guidance: 'Attach a **Regional Persistent Disk** (synchronous 2-zone replication, **RPO=0**, 2x raw GB billing) for single-zone failover, paired with scheduled incremental **Standard Snapshots** for cross-region backup. For 12 stateless web VMs with `maxSurge = 2` and `maxUnavailable = 0` (zero capacity dip), wave count = `ceil(12 / (2 + 0)) = 6` waves.' },
        { step: '3. HSM CMEK, Secrets & Zero-Trust', guidance: 'Create **Cloud HSM** (FIPS 140-2 Level 3) CMEK keys inside Cloud KMS with automated rotation and bind to BigQuery/GCS; migrate DB passwords from startup scripts into **Secret Manager** (`roles/secretmanager.secretAccessor`). Wrap sensitive projects in a **VPC Service Controls** perimeter to block GCS/BigQuery API data exfiltration even with stolen credentials; enable private zero-public-IP SSH via **IAP TCP Forwarding** (ingress firewall `35.235.240.0/20` + `roles/iap.tunnelResourceAccessor`), add **Cloud IDS** for VPC intrusion alerts, and automate patching with **VM Manager OS Patch Management**.' },
      ],
      sampleOutline: [
        'Centralized Observability, SLO Budget & Log Routing: Aggregate all 12 projects in a central **Metrics Scope** project and install the **Ops Agent** on VMs to capture guest RAM/disk utilization. Enforce a 30-day **`99.95%`** SLO (`21.6` minutes error budget) with burn-rate alerts. Route logs via **Log Router Sinks** to **Pub/Sub** (Splunk SIEM) and **Cloud Storage** (7-year archive), drop noisy `DEBUG` entries via `_Default` **Exclusion Filters** (preserving metric streams), and diagnose latency in **Cloud Trace** vs. CPU hotspots in **Cloud Profiler**.',
        'Resilient Block Storage & Zero-Capacity-Dip Updates: Protect the stateful DB VM with a **Regional Persistent Disk** (synchronous 2-zone replication, RPO=0, 2x GB cost) complemented by incremental **Standard Snapshot** schedules. Update the 12-VM web MIG with `maxSurge=2, maxUnavailable=0`, completing zero-capacity-loss rollout in `ceil(12 / 2) = 6` waves.',
        'Hardware CMEK, Secret Manager & Zero-Trust Perimeter: Enforce FIPS 140-2 Level 3 **CMEK** keys in **Cloud HSM / Cloud KMS** for BigQuery and GCS while moving database passwords into versioned **Secret Manager** entries. Block API-level data exfiltration with **VPC Service Controls**, eliminate public SSH IPs via **IAP TCP Forwarding** (`35.235.240.0/20`), detect VPC threats via **Cloud IDS**, and automate Linux/Windows updates through **VM Manager OS Patch Management**.',
      ],
      commonPitfalls: [
        'Forgetting Ops Agent is required for VM memory telemetry, or excluding logs needed by a Log-Based Metric.',
        'Choosing CSEK instead of Cloud HSM CMEK for BigQuery, or opening `0.0.0.0/0` SSH instead of IAP `35.235.240.0/20`.',
      ],
      successCriteria: [
        'Metrics Scope + Ops Agent, `21.6`-minute `99.95%` 30d SLO budget, Pub/Sub + GCS Sinks, Exclusion caveat, and Trace vs. Profiler are exact.',
        'Regional PD (2-zone RPO=0) + incremental Standard Snapshots and `6`-wave MIG calculation (`maxUnavailable=0`) are verified.',
        'Cloud HSM CMEK, Secret Manager, VPC Service Controls, IAP `35.235.240.0/20`, Cloud IDS, and VM Manager OS Patching are complete.',
      ],
    },
  ];

  const flashcards = [
    { id: 'ace-fc-01', unitId: ACE_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Summarize the 4-level GCP Resource Hierarchy, mutable vs. immutable project IDs, and IAM inheritance.', back: 'Organization -> Folders (up to 10 deep) -> Projects -> Resources. Project Name is mutable, whereas globally unique Project ID and Project Number are immutable. IAM allow policies inherit downward additively (union) and cannot be revoked by child allow bindings.' },
    { id: 'ace-fc-02', unitId: ACE_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Compare Basic, Predefined, and Custom IAM roles plus keyless authentication options on GCP.', back: 'Prefer Google-managed Predefined roles first, Custom roles only for gaps, and avoid Basic (Owner/Editor/Viewer) in production. Eliminate static JSON keys using attached service accounts on GCP, SA Impersonation (`TokenCreator`) for humans, and Workload Identity Federation for external CI/AWS/Azure.' },
    { id: 'ace-fc-03', unitId: ACE_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Explain how Cloud Billing Budgets, Labels, and BigQuery Billing Exports work together for FinOps.', back: 'Billing Budgets send alerts on actual/forecasted spend but NEVER halt resources automatically—connect Budget -> Pub/Sub -> Cloud Function for automated sandbox caps. Use key-value Labels (not Network Tags) + Detailed BigQuery Billing Export for granular departmental chargeback.' },
    { id: 'ace-fc-04', unitId: ACE_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Contrast gcloud named configurations, Cloud Shell persistence, API enablement, and Quotas vs. Limits.', back: 'Use `gcloud config configurations create/activate` to swap dev/prod profiles fast, and `gcloud auth application-default login` for local SDK/Terraform auth. Cloud Shell persists only its 5 GB `$HOME` folder. Enable APIs via `gcloud services enable`; request Allocation/Rate Quota raises (hard Limits cannot change).' },
    { id: 'ace-fc-05', unitId: ACE_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Differentiate Organization Policies, Project Liens, and Admin Activity vs. Data Access Audit Logs.', back: 'Organization Policies enforce Boolean/List constraints (e.g., `gcp.resourceLocations`, `disableServiceAccountKeyCreation`) overriding Project Owners. Project Liens block accidental deletion. Admin Activity logs are always on, free, and 400d; Data Access logs are opt-in (except BQ), paid, and 30d default.' },
    { id: 'ace-fc-06', unitId: ACE_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Match Compute Engine machine families (E2/N2/C2/M2), Spot VMs, CUDs, and Local SSD vs. Persistent Disks.', back: '`E2` (cost-opt, no SUD), `N2` (balanced), `C2` (compute/HPC), `M2` (SAP HANA TB RAM). Spot VMs give 60-91% off with 30s preemption notice and no 24h cap; 1yr/3yr CUDs give ~37%/55% off. Local SSD is ephemeral ultra-fast NVMe (lost on stop); `pd-balanced`/`pd-ssd`/Hyperdisk are durable.' },
    { id: 'ace-fc-07', unitId: ACE_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Compare GKE Autopilot vs. Standard, Pod CIDR sizing from maxPodsPerNode, and GKE Workload Identity.', back: 'Autopilot manages nodes and bills per Pod; Standard exposes node pools, Spot pools, GPUs, and kernel tuning. GKE reserves `2 * maxPodsPerNode` rounded up to a power of two per node (`110 -> /24`, `64 -> /25`, `32 -> /26`). Workload Identity binds KSA -> GSA (`roles/iam.workloadIdentityUser`) without JSON keys.' },
    { id: 'ace-fc-08', unitId: ACE_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Differentiate Cloud Run, Cloud Functions 2nd Gen, App Engine Standard vs. Flexible, and Pub/Sub.', back: 'Cloud Run deploys stateless containers with concurrency, scale-to-zero, and Cloud Run Jobs. Cloud Functions 2nd Gen runs event-driven code via Cloud Run + Eventarc. App Engine Standard scales to zero in sandboxes; Flexible runs custom Docker on VMs (min 1 instance). Pub/Sub decouples async events.' },
    { id: 'ace-fc-09', unitId: ACE_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'State the 4 Cloud Storage classes, minimum durations, Autoclass, Lifecycle Rules, and Signed URL limits.', back: 'Standard (0d), Nearline (30d), Coldline (90d), Archive (365d)—ALL deliver millisecond access, but early deletion bills `max(0, minDays - heldDays)`. Use Lifecycle rules for predictable aging or Autoclass for unpredictable reads; enable Uniform Bucket-Level Access, Bucket Lock (WORM), and V4 Signed URLs (max 7d).' },
    { id: 'ace-fc-10', unitId: ACE_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Match Cloud SQL, Spanner, Firestore, Bigtable, Memorystore, and BigQuery cost-optimization levers.', back: 'Regional SQL -> Cloud SQL; Global horizontal ACID SQL -> Spanner; Mobile/web docs -> Firestore; Petabyte low-latency IoT/time-series -> Bigtable (avoid monotonic timestamp keys); Redis cache -> Memorystore. Cut `$6.25/TiB` BigQuery scans via Partitioning, Clustering, column projection, and `--dry_run` (not `LIMIT`).' },
    { id: 'ace-fc-11', unitId: ACE_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Recite GCP VPC scope, Auto vs. Custom mode, 4-IP subnet math, expansion rules, and secondary alias ranges.', back: 'GCP VPCs are global while Subnets are regional (spanning all zones). Use Custom mode for production/hybrid. Primary subnets reserve 4 IPs (network, `.1` gateway, second-to-last, broadcast -> `2^(32-p) - 4`, `/24 = 252`). Subnets expand in-place without downtime (never shrink); secondary ranges serve GKE Pods/Services.' },
    { id: 'ace-fc-12', unitId: ACE_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Explain VPC Firewall priority precedence, Tags vs. Service Accounts, Cloud NAT, and Private Google Access.', back: 'VPC firewalls are stateful, priority `0-65535` (lowest wins; equal priority favors `DENY`), overriding implied `65535` allow-egress and deny-ingress. Service Account targets beat Network Tags for IAM security. Private VMs reach Google APIs via Private Google Access and external internet via outbound Cloud NAT.' },
    { id: 'ace-fc-13', unitId: ACE_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Compare Shared VPC, VPC Network Peering, HA Cloud VPN, Dedicated Interconnect, and Partner Interconnect.', back: 'Shared VPC centralizes Host/Service Projects in 1 Org; VPC Peering works cross-Org but is NON-transitive. HA Cloud VPN delivers encrypted BGP IPSec over internet (`99.99%` SLA). Dedicated Interconnect offers 10/100 Gbps at a Google PoP; Partner offers 50 Mbps-50 Gbps via carrier (add HA VPN/MACsec for encryption).' },
    { id: 'ace-fc-14', unitId: ACE_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Contrast Global External Application LB, External Passthrough Network LB, Cloud Armor, CDN, and probe ranges.', back: 'Global External Application LB (Premium Tier Anycast IP) handles L7 HTTP(S)/gRPC with Cloud Armor WAF/DDoS and Cloud CDN edge caching. External Passthrough Network LB is regional L4 TCP/UDP preserving client source IPs. Always allow health-check probes `35.191.0.0/16` and `130.211.0.0/22` in VPC firewalls.' },
    { id: 'ace-fc-15', unitId: ACE_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Summarize Regional MIGs, Immutable Instance Templates, Autoscaling math, Cloud Build, Artifact Registry & Terraform.', back: 'Regional MIGs spread identical VMs across 3 zones with Autohealing and `ceil(totalLoad / target)` autoscaling; Instance Templates are immutable (create v2 to update). Cloud Build (`cloudbuild.yaml`) builds and pushes to Artifact Registry (`*.pkg.dev`, replacing `gcr.io`); Terraform manages GCP IaC with a GCS backend.' },
    { id: 'ace-fc-16', unitId: ACE_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Explain Cloud Monitoring Metrics Scope, Ops Agent guest metrics, Uptime Checks, and 30-day SLO error budgets.', back: 'A central Metrics Scope project monitors multiple projects. Hypervisor telemetry lacks guest RAM/disk free space—install Ops Agent on VMs. Uptime Checks probe endpoints globally. Over 30 days (`43,200` min), SLO error budgets are `99.9% = 43.2m`, `99.95% = 21.6m`, and `99.99% = 4.32m`.' },
    { id: 'ace-fc-17', unitId: ACE_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Differentiate Cloud Logging Log Router Sinks, Exclusion Filters, Log-Based Metrics, Cloud Trace, and Cloud Profiler.', back: 'Log Router Sinks forward logs to GCS (cheap archive), BigQuery (SQL analytics), Pub/Sub (external SIEM), or Log Buckets. Exclusion Filters cut `_Default` cost before storage and before Log-Based Metric extraction. Cloud Trace inspects distributed RPC latency spans; Cloud Profiler captures continuous CPU/heap flame graphs.' },
    { id: 'ace-fc-18', unitId: ACE_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Compare Standard Snapshots, Instant Snapshots, Regional Persistent Disks, Machine Images, and MIG rolling waves.', back: 'Standard Snapshots are incremental and global (deleting old ones safely consolidates blocks); Instant Snapshots enable fast local pre-patch rollback. Regional PDs replicate synchronously across 2 zones (`RPO=0`, 2x GB). Machine Images clone full VM+disks. MIG update waves = `ceil(N / (maxSurge + maxUnavailable))`.' },
    { id: 'ace-fc-19', unitId: ACE_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Contrast GMEK, CMEK (Cloud KMS/HSM/EKM), CSEK, and Secret Manager on Google Cloud.', back: 'GMEK encrypts all data at rest by default. CMEK uses Cloud KMS (software, FIPS 140-2 L3 Cloud HSM, or external Cloud EKM) for customer key control/rotation/revocation. CSEK works ONLY on GCE/GCS (key sent every API call; lost key = permanent data loss). Secret Manager stores versioned app passwords/API keys.' },
    { id: 'ace-fc-20', unitId: ACE_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Distinguish VPC Service Controls, Identity-Aware Proxy (IAP), Cloud IDS, and VM Manager OS Patch Management.', back: 'VPC Service Controls stops GCS/BigQuery/Secret Manager API data exfiltration even with stolen credentials. IAP enables Zero-Trust web auth and private SSH/RDP (`--tunnel-through-iap`) via `35.235.240.0/20` with zero public VM IPs. Cloud IDS detects VPC malware/C2 traffic; VM Manager automates fleet OS patching.' },
  ];

  const memoryAids = [
    {
      id: 'ace-aid-01',
      unitId: ACE_UNITS[0].id,
      title: 'D1 Memory Anchor: "Org->Folder->Project · Additive IAM · Predefined->WIF · Budget->Pub/Sub->Fn · Admin=400d / Data=Opt-In"',
      content: 'Name mutable; ID & Number immutable. Allow IAM = downward union only. No static JSON keys -> WIF (external) / Impersonation (1h). Chargeback = Labels + BQ Export. Cloud Shell = 5GB `$HOME`. Org Policies override Owners; Liens block delete.',
    },
    {
      id: 'ace-aid-02',
      unitId: ACE_UNITS[1].id,
      title: 'D2 Memory Anchor: "E2/N2/C2/M2 · Spot 30s (No 24h) · GKE 2xMaxPods · GCS 0/30/90/365 + 7d Signed · BQ Partition/Cluster"',
      content: 'CUD: 1y 37% / 3y 55%. Local SSD = ephemeral. GKE: 110->/24, 64->/25, 32->/26 + Workload Identity. Cloud Run = containers scale 0; App Engine Flex = min 1 VM. SQL->Cloud SQL; Global ACID->Spanner; Docs->Firestore; Petabyte IoT->Bigtable; Redis->Memorystore.',
    },
    {
      id: 'ace-aid-03',
      unitId: ACE_UNITS[2].id,
      title: 'D3 Memory Anchor: "Global VPC/Regional Subnet · 2^(32-p)-4 · FW Low Wins/Tie=DENY · PGA=APIs/NAT=Net · 35.191 & 130.211"',
      content: 'Expand CIDR yes, shrink no. Shared VPC = 1 Org; Peering = non-transitive. HA VPN = 99.99% IPSec; Partner = 50M-50G; Dedicated = 10/100G (no default IPSec). Global Ext App LB + Armor + CDN vs Regional Passthrough Net LB (UDP/Src IP). Immutable Templates -> Regional MIG.',
    },
    {
      id: 'ace-aid-04',
      unitId: ACE_UNITS[3].id,
      title: 'D4 Memory Anchor: "Ops Agent=RAM · 43.2/21.6/4.32m SLO · GCS/BQ/PubSub Sinks · Regional PD=RPO0 · KMS vs Secrets · IAP 35.235.240.0/20"',
      content: 'Trace = distributed latency; Profiler = CPU/heap flame graph. Standard Snapshots = incremental global; Instant = local. MIG waves = `ceil(N/(surge+unavail))`. CSEK = GCE/GCS only. VPC-SC stops API exfiltration; IAP tunnels private SSH; Cloud IDS alerts; VM Manager patches.',
    },
  ];

  const topicDiagnosticRoutes = ACE_TOPICS.map((t) => {
    const unit = ACE_UNITS.find((u) => u.id === t.unitId);
    return {
      topicId: t.id,
      topicLabel: t.label,
      unitId: t.unitId,
      chapterId: `ace-ch-0${unit.number}`,
      itemIds: byTopic(t.id),
      recommendedThreshold: 0.75,
    };
  });

  const studySessionPlans = Array.from({ length: 10 }, (_, idx) => {
    const uIdx = Math.floor(idx / 2.5);
    const ch = chapters[Math.min(uIdx, chapters.length - 1)];
    const startSec = (idx % 2) * 2;
    const secSlice = ch.sections.slice(startSec, startSec + 3);
    const topicIds = ACE_TOPICS.filter((t) => t.unitId === ch.unitId).slice(startSec, startSec + 3).map((t) => t.id);
    const targetItems = items.filter((it) => topicIds.includes(it.topicId)).slice(0, 15);
    return {
      id: `ace-session-${String(idx + 1).padStart(2, '0')}`,
      title: `Session ${idx + 1}: ${ch.title.replace(/^Chapter \d+: /, '')} — Block ${(idx % 2) + 1}`,
      unitId: ch.unitId,
      chapterId: ch.id,
      estimatedMinutes: 30,
      topicIds,
      practiceItemIds: targetItems.map((it) => it.id),
      goal: `Complete ${secSlice.map((s) => s.heading).join(' & ')} and score >= 75% on 15 targeted Google Cloud ACE items.`,
    };
  });

  const spacedReviewPlans = ACE_UNITS.map((u, idx) => ({
    id: `ace-spaced-d${idx + 1}`,
    unitId: u.id,
    chapterId: chapters[idx].id,
    title: `Spaced Review — ${u.shortLabel}`,
    intervalsDays: [1, 3, 7, 14, 30],
    flashcardIds: flashcards.filter((f) => f.unitId === u.id).map((f) => f.id),
    checkpointItemIds: items.filter((it) => it.domainId === u.id).slice(0, 15).map((it) => it.id),
  }));

  const unitReviewRoutes = ACE_UNITS.map((u, idx) => ({
    id: `ace-unit-route-${idx + 1}`,
    unitId: u.id,
    chapterId: chapters[idx].id,
    title: `Domain ${idx + 1} Complete Review: ${u.shortLabel}`,
    quickReferenceId: quickReference[idx].id,
    memoryAidId: memoryAids[idx].id,
    diagramId: `ace-diag-0${idx + 1}-${['environment-iam-billing', 'planning-compute-data', 'deploying-networking-cicd', 'operations-monitoring-security'][idx]}`,
    itemIds: items.filter((it) => it.domainId === u.id).map((it) => it.id),
  }));

  const reviewLadders = [
    {
      id: 'ace-ladder-foundation',
      title: 'Ladder 1: Resource Hierarchy, Compute & Storage Fundamentals, VPC Basics & Monitoring Core (50 Items)',
      level: 'Foundation',
      itemIds: items.filter((it) => it.difficulty === 'easy').slice(0, 50).map((it) => it.id),
    },
    {
      id: 'ace-ladder-applied',
      title: 'Ladder 2: IAM Keyless Auth, GKE CIDR Sizing, GCS Lifecycle, Hybrid Networking & Log Routing (60 Items)',
      level: 'Applied',
      itemIds: items.filter((it) => it.difficulty === 'medium').slice(0, 60).map((it) => it.id),
    },
    {
      id: 'ace-ladder-mastery',
      title: 'Ladder 3: Complex Multi-VPC Topologies, SLO Budgets, CMEK/VPC-SC Hardening & FinOps Edge Cases (45 Items)',
      level: 'Exam Readiness',
      itemIds: items.filter((it) => it.difficulty === 'hard' || it.difficulty === 'medium').slice(0, 45).map((it) => it.id),
    },
  ];

  const practiceForms = [0, 1, 2].map((fIdx) => {
    const formItems = [];
    const perDomain = [13, 13, 12, 12]; // 50 items per timed Google Cloud ACE form (120 min official pace)
    ACE_UNITS.forEach((u, uIdx) => {
      const uItems = items.filter((it) => it.domainId === u.id);
      const take = perDomain[uIdx];
      const start = fIdx * 20;
      formItems.push(...uItems.slice(start, start + take));
    });
    return {
      id: `ace-form-${fIdx + 1}`,
      title: `Google Cloud Associate Cloud Engineer (ACE) Timed Practice Form ${fIdx + 1} (50 Items · 120 Min)`,
      timeLimitMinutes: 120,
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

module.exports = { buildGcpAceStudyLayers };
