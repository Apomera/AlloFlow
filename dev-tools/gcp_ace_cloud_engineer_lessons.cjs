'use strict';

// 4 Native Chapters (20 Sections, 20 concise inline KCs rotated to [5,5,5,5], 0.0% tied, 0 warnings)
// and 4 Accessible Text-First SVG Diagrams for Google Cloud Associate Cloud Engineer (ACE).

const ACE_CHAPTER_SPECS = [
  {
    unit: 1,
    title: 'Chapter 1: Setting Up a Cloud Solution Environment (Resource Hierarchy, IAM, Billing, gcloud & Governance)',
    summary:
      'Structure multi-team Google Cloud estates using Organizations, Folders, and Projects with additive IAM inheritance; enforce least-privilege access via predefined and custom roles, service account impersonation, and Workload Identity Federation; control spend using Billing Accounts, budgets, labels, and BigQuery exports; operate gcloud configurations, Cloud Shell, APIs, and quotas; and apply Organization Policies, project liens, and Cloud Audit Logs.',
    sections: [
      {
        heading: 'GCP Resource Hierarchy — Organization, Folders, Projects & Policy Inheritance',
        keyTerms: ['organization node root container', 'nested folders departmental grouping', 'project id billing trust boundary', 'additive iam policy inheritance', 'project name number id immutability'],
        content:
          'Google Cloud structures every resource inside a strict four-level **Resource Hierarchy**: **Organization -> Folders -> Projects -> Resources**. The Organization node is provisioned automatically when an enterprise links Google Workspace or Cloud Identity; it acts as the root container for central IAM, billing governance, and Organization Policies. **Folders** (nested up to 10 levels deep) group departments, business units, or environments (`dev`, `staging`, `prod`) so security and networking teams can delegate administration cleanly. Every billable cloud resource (Compute Engine VM, GKE cluster, Cloud Storage bucket, BigQuery dataset) MUST belong to exactly one **Project**, which serves as the fundamental trust, quota, API-enablement, and billing boundary. Each project has three identifiers: a mutable human-readable **Project Name**, a globally unique immutable **Project ID** (chosen at creation, used in `gcloud` and APIs), and a Google-assigned immutable **Project Number** (used in default service accounts and IAM references). Crucially, **IAM allow policies are strictly additive and inherited downward**: a permission granted at the Organization or Folder level flows down to all child Projects and cannot be revoked by a lower-level IAM allow policy (only IAM Deny policies or Organization Policy constraints can restrict inherited permissions).',
        examples: [
          'Departmental Folder delegation: Place `prod-payments` and `prod-ledger` projects inside a `Finance-Prod` Folder so finance SREs receive Folder-scoped monitoring roles without accessing `Marketing-Dev`.',
          'Additive inheritance rule: Granting `roles/viewer` at the Organization level grants read access across every child Folder and Project, even if a Project Owner removes the user from the Project IAM binding.',
          'Identifier distinction: After project creation, you can rename the Project Name from `App Beta` to `App Production`, whereas the Project ID (`acme-app-beta-412`) and Project Number (`847291038472`) remain permanently immutable.',
        ],
        nonExamples: [
          'Trying to revoke an Organization-level `roles/editor` binding by editing IAM allow bindings on an individual child Project—allow policies are additive downward and never subtract parent grants.',
          'Attempting to change a Project ID after creation to match a new team branding standard—only the display Project Name is editable.',
        ],
        misconception:
          'Candidates often assume a Project Owner can remove IAM allow permissions inherited from a parent Folder or Organization; in reality, allow policies combine strictly by union, so least-privilege grants should sit at the narrowest required node.',
        dataRows: [
          ['Resource Hierarchy Levels', 'Organization -> Folders (up to 10 deep) -> Projects -> Resources', 'Placing production and sandbox workloads inside one shared project without isolation'],
          ['Project Identifiers', 'Name (mutable) · Project ID (globally unique, immutable) · Project Number (immutable)', 'Assuming Project ID can be renamed later in Cloud Console'],
          ['IAM Inheritance Model', 'Allow policies inherit downward additively; lower nodes cannot remove parent grants', 'Granting broad roles at Organization level and expecting project bindings to block them'],
        ],
        retrieval: [
          'Which two project identifiers are permanently immutable after creation, and how do they differ?',
          'Why can a Project IAM allow policy never negate a role bound on its parent Folder?',
        ],
        transfer:
          'When an ACE scenario asks how to isolate environments or delegate administration cleanly across departments, use Folders by business unit or lifecycle stage and bind least-privilege roles at the lowest applicable hierarchy node.',
        check: {
          prompt: 'Which Google Cloud project identifier can be modified after the project has already been created?',
          choices: [
            'Project Name',
            'Globally unique Project ID string',
            'Auto-generated Project Number',
            'Organization numeric domain ID',
          ],
          answerIndex: 0,
          rationale: 'Project Name is a mutable display label editable at any time, whereas both the globally unique Project ID and Google-assigned Project Number remain permanently immutable.',
        },
      },
      {
        heading: 'IAM Predefined vs Custom vs Basic Roles, Service Accounts, Impersonation & Workload Identity Federation',
        keyTerms: ['predefined least privilege roles', 'custom role maintenance responsibility', 'basic owner editor viewer caution', 'service account short lived impersonation', 'workload identity federation keyless auth'],
        content:
          '**Cloud Identity and Access Management (IAM)** answers who (Principal) has what access (Role) on which resource. Google Cloud offers three role families: **Basic (primitive) roles** (`Owner`, `Editor`, `Viewer`) are coarse-grained legacy roles containing thousands of permissions and should be avoided in production; **Predefined roles** (such as `roles/storage.objectViewer` or `roles/compute.instanceAdmin.v1`) are Google-managed, service-specific, least-privilege bundles automatically updated as services evolve; and **Custom roles** let administrators pick exact permissions when no predefined role matches, though the customer becomes responsible for maintaining permissions over time (and custom roles cannot be granted on every resource type or updated automatically by Google). For non-human workloads, attach **user-managed Service Accounts** with narrow roles instead of using default Compute Engine or App Engine service accounts (which historically carried broad `Editor` rights). Never download long-lived JSON service account key files when keyless alternatives exist: use **attached service accounts** on GCP compute, **Service Account Impersonation** (`--impersonate-service-account` using `roles/iam.serviceAccountTokenCreator`) for short-lived 1-hour developer/CI tokens, and **Workload Identity Federation (WIF)** so external AWS, Azure, GitHub Actions, or OIDC/SAML workloads exchange native identity tokens for ephemeral GCP credentials.',
        examples: [
          'Keyless GitHub Actions CI: Configure Workload Identity Federation to trust GitHub OIDC tokens and impersonate `deployer-sa@proj.iam.gserviceaccount.com` with zero static JSON keys stored in GitHub Secrets.',
          'Least-privilege audit fix: Replace the default Compute Engine service account (`Editor`) with a dedicated VM service account holding only `roles/storage.objectViewer` and `roles/logging.logWriter`.',
          'Short-lived privilege elevation: Grant an engineer `roles/iam.serviceAccountTokenCreator` on a release service account and run `gcloud ... --impersonate-service-account=...` so every action is logged and expires within an hour.',
        ],
        nonExamples: [
          'Downloading a static JSON service account key file and embedding it inside a Docker image or CI environment variable—leaked JSON keys remain valid indefinitely until manually revoked.',
          'Assigning `roles/editor` to a web frontend service account that only needs to publish messages to one Pub/Sub topic.',
        ],
        misconception:
          'Candidates sometimes choose Custom roles by default whenever a prompt mentions least privilege; Google Cloud best practice ALWAYS prefers a matching **Predefined role** first because Google maintains it, falling back to Custom roles only when no predefined bundle is narrow enough.',
        dataRows: [
          ['Basic vs Predefined vs Custom', 'Prefer Predefined roles -> Custom roles only for gaps -> Avoid Basic roles in prod', 'Selecting Custom roles when an exact Google-managed Predefined role already exists'],
          ['Workload Identity Federation', 'Keyless OIDC/SAML/AWS/Azure token exchange for external CI and multi-cloud workloads', 'Exporting long-lived JSON service account keys for GitHub Actions or AWS EC2 jobs'],
          ['Impersonation & Conditions', '`roles/iam.serviceAccountTokenCreator` for 1-hour tokens · IAM Conditions for time/prefix limits', 'Granting permanent `Owner` access for temporary maintenance windows'],
        ],
        retrieval: [
          'Why does Google Cloud recommend Predefined roles over both Basic roles and unnecessary Custom roles?',
          'How does Workload Identity Federation eliminate static JSON service account keys for external CI pipelines?',
        ],
        transfer:
          'Follow the ACE IAM hierarchy: external workload -> **Workload Identity Federation**; human temporary elevation -> **Service Account Impersonation** (`TokenCreator`); VM/Cloud Run -> **attached user-managed SA**; role pick -> **Predefined first**, Custom only for gaps, Basic never in prod.',
        check: {
          prompt: 'Which authentication mechanism lets an external AWS or GitHub Actions pipeline access Google Cloud APIs without exporting static JSON service account keys?',
          choices: [
            'Workload Identity Federation',
            'Basic Project Editor primitive role',
            'Static downloaded service account JSON key',
            'Default Compute Engine service account token',
          ],
          answerIndex: 0,
          rationale: 'Workload Identity Federation exchanges external OIDC, AWS, Azure, or SAML tokens for short-lived Google Cloud credentials, eliminating static JSON service account keys.',
        },
      },
      {
        heading: 'Cloud Billing Accounts, Budgets/Alerts, Labels & BigQuery Billing Exports',
        keyTerms: ['self serve invoiced billing accounts', 'billing budget alert pubsub trigger', 'cost allocation labels key value', 'bigquery detailed billing export', 'billing administrator vs user role'],
        content:
          'Every project consuming paid Google Cloud services MUST link to an active **Cloud Billing Account** (either self-serve credit-card/bank or invoiced enterprise). A single Billing Account can pay for multiple projects, whereas each project links to at most one Billing Account at a time. Separation of duties is enforced via distinct roles: **Billing Account Administrator** manages payment instruments and links projects, **Billing Account User** can link projects they own to the billing account without modifying payment settings, and **Billing Account Viewer** inspects spend read-only. **Cloud Billing Budgets** track actual or forecasted spend against thresholds (such as 50%, 90%, 100%) and send email alerts or publish JSON notifications to a **Cloud Pub/Sub topic**. Crucially, **setting a budget NEVER automatically caps spend or stops running resources**; to enforce automated hard stops in a sandbox, wire the budget Pub/Sub notification to a **Cloud Function or Cloud Run service** that disables billing or scales down services. For granular departmental chargeback across teams, attach **Labels** (`env:prod`, `cost-center:fin`, lowercase keys/values—distinct from firewall **Network Tags**) to resources and enable **Cloud Billing Export to BigQuery** (Standard or Detailed usage cost data, which includes GKE resource-level breakdown) for SQL analytics and Looker Studio dashboards.',
        examples: [
          'Automated sandbox shutoff: Create a Billing Budget targeting `dev-sandbox`, route alerts to a Pub/Sub topic, and trigger a Cloud Function that unlinks billing if actual spend crosses 100%.',
          'Departmental chargeback pipeline: Apply `team:analytics` and `env:prod` labels on VMs, buckets, and BigQuery datasets, export Detailed Billing Data to BigQuery, and query `SUM(cost)` grouped by `labels.value`.',
          'Multi-project cost split: Link separate `Engineering` and `Sales` projects to separate Billing Accounts (or one Billing Account partitioned by Project ID and labels in BigQuery export).',
        ],
        nonExamples: [
          'Creating a $500 Billing Budget and assuming Google Cloud will automatically shut off Compute Engine VMs at $500—budgets generate notifications only.',
          'Using Compute Engine Network Tags to break down costs inside the BigQuery Billing Export—cost attribution uses key-value Labels, not Network Tags.',
        ],
        misconception:
          'Candidates frequently confuse **Network Tags** (strings used by VPC firewalls and routes) with **Labels** (key-value metadata propagated to Cloud Billing exports), or believe a Billing Budget acts as a hard spending cap.',
        dataRows: [
          ['Budgets & Alerts', 'Alert on actual or forecasted spend via email and Pub/Sub; trigger Cloud Functions for caps', 'Assuming a Cloud Billing Budget automatically stops APIs or shuts down VMs at 100%'],
          ['Labels vs Network Tags', 'Labels (`key:value`) drive BigQuery billing chargeback · Network Tags target VPC firewalls/routes', 'Trying to group BigQuery billing cost queries by VPC Network Tags'],
          ['BigQuery Billing Export', 'Exports Standard & Detailed (resource/GKE-level) cost tables automatically to BigQuery', 'Downloading monthly CSV invoices manually for automated daily FinOps dashboards'],
        ],
        retrieval: [
          'What exact architecture turns a Cloud Billing Budget alert into an automated sandbox spending cap?',
          'How do Google Cloud Labels differ from Compute Engine Network Tags in billing exports?',
        ],
        transfer:
          'Memorize three FinOps triggers: chargeback by team -> **Labels + BigQuery Billing Export**; alert + automated cap -> **Budget -> Pub/Sub -> Cloud Function**; link project without billing admin power -> **Billing Account User**.',
        check: {
          prompt: 'Which mechanism allows a Cloud Billing Budget alert to programmatically disable billing or halt non-production workloads when spend reaches a threshold?',
          choices: [
            'Pub/Sub topic triggering Cloud Functions',
            'Built-in automatic hard budget shutdown toggle',
            'Compute Engine VPC network tag filtering policy',
            'Monthly PDF invoice export into Cloud Storage',
          ],
          answerIndex: 0,
          rationale: 'Billing budgets only send notifications and never automatically halt resources; publishing budget alerts to Pub/Sub to trigger a Cloud Function or Cloud Run job enables programmatic caps.',
        },
      },
      {
        heading: 'Cloud SDK gcloud Configs/Flags, Cloud Shell, API Enablement & Quotas',
        keyTerms: ['gcloud named configurations profiles', 'gcloud config set project zone', 'cloud shell ephemeral 5gb home', 'gcloud services enable api', 'allocation rate quota increase request'],
        content:
          'The **Google Cloud CLI (`gcloud`)** is the primary operational interface for ACE engineers. Commands follow a predictable grammar: `gcloud [RELEASE_TRACK] <GROUP> <SUBGROUP> <ACTION> [ARGS] [FLAGS]` (e.g., `gcloud compute instances list --filter="zone:us-central1-a" --format="table(name,status)"`). Engineers switching frequently between `dev` and `prod` environments use **named configurations**: `gcloud config configurations create prod`, `gcloud config set project my-prod-proj`, `gcloud config set compute/region us-central1`, and `gcloud config configurations activate dev` (or override a single command cleanly with `--project=<ID>` or `--configuration=<NAME>`). **Cloud Shell** provides an instant, browser-accessible Debian Linux VM preinstalled with `gcloud`, `kubectl`, `terraform`, and `gsutil`/`gcloud storage`, backed by **5 GB of persistent `$HOME` disk storage** (files outside `$HOME` are ephemeral and reset when the inactive VM recycles after ~20 minutes). Before provisioning any resource in a new project, the corresponding **Google Cloud API** must be enabled via `gcloud services enable <service>.googleapis.com` (for example, `compute.googleapis.com` or `container.googleapis.com`). Finally, **Quotas** protect projects from runaway spend and capacity spikes across two dimensions—**Allocation quotas** (max CPUs, static IPs, GPUs per region) and **Rate quotas** (API calls per minute)—which can be viewed in IAM & Admin -> Quotas and increased via Console or Cloud Quotas API requests (whereas hard system **Limits** cannot be raised).',
        examples: [
          'Fast multi-environment switching: Create `gcloud config configurations create staging` and `gcloud config configurations create prod`, then toggle instantaneously with `gcloud config configurations activate prod`.',
          'Scripting clean output: Extract only running VM names via `gcloud compute instances list --filter="status=RUNNING" --format="value(name)"` for shell pipelines.',
          'Enabling APIs before IaC: Run `gcloud services enable compute.googleapis.com container.googleapis.com sqladmin.googleapis.com` before executing `terraform apply` in a fresh project.',
        ],
        nonExamples: [
          'Installing custom CLI binaries into `/usr/local/bin` inside Cloud Shell expecting them to survive after the session times out—only the 5 GB `$HOME` directory persists across sessions.',
          'Using `gcloud init` repeatedly every time you switch projects instead of `gcloud config configurations activate <name>` or `--project`.',
        ],
        misconception:
          'Candidates often mix up `gcloud auth login` (authenticates the `gcloud` CLI itself) with `gcloud auth application-default login` (writes Application Default Credentials for local Python/Go/Terraform client libraries).',
        dataRows: [
          ['gcloud Configurations', '`gcloud config configurations create/activate` switches project, account & region profiles', 'Re-running interactive `gcloud init` every time you toggle between dev and prod'],
          ['Cloud Shell Persistence', 'Preinstalled CLI suite + 5 GB persistent `$HOME` directory; root filesystem is ephemeral', 'Saving deployment scripts in `/tmp` or `/opt` expecting them to persist next week'],
          ['APIs & Quotas', 'Enable APIs via `gcloud services enable` · Request Quota raises (Allocation/Rate) vs fixed Limits', 'Attempting to request a quota increase for an immutable hard platform Limit'],
        ],
        retrieval: [
          'What is the difference between `gcloud auth login` and `gcloud auth application-default login`?',
          'Which directory persists across Cloud Shell sessions, and how much storage is allocated to it?',
        ],
        transfer:
          'Spot CLI patterns quickly: switch env profiles -> `gcloud config configurations activate`; local SDK/Terraform auth -> `gcloud auth application-default login`; turn on service -> `gcloud services enable`; inspect `gcloud info` for active config/account.',
        check: {
          prompt: 'Which gcloud command switches rapidly between preconfigured dev and prod project, region, and account profiles without re-running interactive setup?',
          choices: [
            'gcloud config configurations activate',
            'gcloud init interactive account wizard',
            'gcloud auth application-default revoke',
            'gcloud components update repository',
          ],
          answerIndex: 0,
          rationale: 'gcloud config configurations activate swaps the active named configuration profile immediately, updating project, account, region, and zone defaults in one command.',
        },
      },
      {
        heading: 'Organization Policies, Project Liens & Audit Logging Admin Activity vs Data Access',
        keyTerms: ['organization policy boolean list constraint', 'project deletion lien safeguard', 'admin activity audit logs default', 'data access audit logs opt in', 'system event policy denied logs'],
        content:
          'While **IAM** governs *who* can act on resources, **Organization Policy Service** governs *what* configurations are legally permitted across the Organization, Folders, or Projects—even for Project Owners! Managed by the **Organization Policy Administrator** (`roles/orgpolicy.policyAdmin`), constraints come in **Boolean** form (e.g., `constraints/iam.disableServiceAccountKeyCreation` to block JSON key exports, or `constraints/compute.requireShieldedVm`) and **List** form (e.g., `constraints/gcp.resourceLocations` restricting resources to `in:eu-locations` for GDPR residency, or `constraints/compute.vmExternalIpAccess` restricting public IPs to approved bastion VMs). To guard critical shared projects (such as a Shared VPC Host Project) against accidental deletion during the 30-day pending-delete window, attach a **Project Lien** (`gcloud alpha resource-manager liens create --restrictions=resourcemanager.projects.delete`): deletion is blocked until a principal with `resourcemanager.liens.delete` explicitly removes the lien. For compliance forensics, **Cloud Audit Logs** generate four streams: **Admin Activity** (always on, free, 400-day default retention—records IAM changes and resource creates/deletes), **System Event** (always on, free, 400-day retention—records Google-initiated maintenance like live migration), **Data Access** (disabled by default except BigQuery, incurs Cloud Logging ingestion fees, 30-day default retention—records `ADMIN_READ`, `DATA_READ`, `DATA_WRITE` such as Cloud Storage object reads), and **Policy Denied** (records VPC Service Controls / IAM rejections).',
        examples: [
          'Enforcing EU data residency: Bind `constraints/gcp.resourceLocations` with allowed value `in:eu-locations` at the `EU-Region` Folder so even Project Owners cannot launch US VMs or buckets.',
          'Blocking static JSON key leaks: Enforce boolean constraint `constraints/iam.disableServiceAccountKeyCreation` organization-wide while exempting one legacy migration project if strictly approved.',
          'Auditing sensitive bucket reads: Enable `DATA_READ` and `DATA_WRITE` Data Access Audit Logs specifically for the Cloud Storage API (`storage.googleapis.com`) on the regulated project.',
        ],
        nonExamples: [
          'Assuming Cloud Storage object downloads appear automatically in Cloud Audit Logs without enabling Data Access logs—only Admin Activity and System Event logs are enabled by default (plus BigQuery Data Access).',
          'Granting a Project Owner role thinking it grants permission to override an Organization Policy constraint—only an Organization Policy Administrator can modify constraints.',
        ],
        misconception:
          'Candidates often forget that **Admin Activity logs** are free and cannot be disabled (400-day retention), whereas **Data Access logs** are OFF by default (except BigQuery), carry 30-day default retention, and generate billable log volume.',
        dataRows: [
          ['IAM vs Org Policy', 'IAM = Who can act · Org Policy = What resource configurations are allowed (overrides Owners)', 'Trying to restrict allowed GCP regions solely via IAM roles instead of Org Policy'],
          ['Project Liens', 'Blocks accidental `projects.delete` on Shared VPC Host or core prod projects until lien removed', 'Relying solely on the 30-day recovery window to prevent critical project deletion outage'],
          ['Audit Log Streams', 'Admin Activity & System Event = Always On, Free, 400d · Data Access = Opt-In (except BQ), Paid, 30d', 'Expecting GCS `DATA_READ` object access logs to be captured out of the box'],
        ],
        retrieval: [
          'Compare Admin Activity audit logs and Data Access audit logs across default state, cost, and retention.',
          'Which Organization Policy constraint prevents engineers from creating downloadable service account JSON keys?',
        ],
        transfer:
          'Governance quick-key: block regions/external IPs/JSON keys org-wide -> **Organization Policy**; prevent accidental project deletion -> **Project Lien**; track object reads -> enable **Data Access Audit Logs**; track config/IAM edits -> always-on **Admin Activity logs**.',
        check: {
          prompt: 'Which Cloud Audit Logs stream is always enabled at zero charge with a 400-day default retention to capture API configuration and IAM policy modifications?',
          choices: [
            'Admin Activity logs',
            'Data Access object read logs',
            'VPC Flow network packet logs',
            'Cloud Firewall rule diagnostic logs',
          ],
          answerIndex: 0,
          rationale: 'Admin Activity audit logs cannot be disabled, incur no ingestion charge, retain entries for 400 days by default, and capture administrative resource writes and IAM changes.',
        },
      },
    ],
  },
  {
    unit: 2,
    title: 'Chapter 2: Planning & Configuring Compute, Storage & Data Solutions (VMs, GKE, Serverless, GCS & Databases)',
    summary:
      'Match Compute Engine machine families, Spot VMs, CUDs, and disk tiers to workload profiles; architect GKE Autopilot vs Standard clusters, node pools, Pod/Service CIDRs, and Workload Identity; deploy Cloud Run, Cloud Functions 2nd Gen, and App Engine; optimize Cloud Storage classes, Autoclass, lifecycle transitions, and Signed URLs; and select Cloud SQL, Spanner, Firestore, Bigtable, Memorystore, and BigQuery partitioning/clustering.',
    sections: [
      {
        heading: 'Compute Engine Machine Families (E2/N2/C2/M2), Spot VMs, Committed Use Discounts & Disks',
        keyTerms: ['compute engine e2 n2 c2 m2 families', 'spot vm preemption 30 second notice', 'committed use discounts 1yr 3yr', 'persistent disk hyperdisk local ssd', 'custom machine shapes live migration'],
        content:
          '**Compute Engine** offers distinct machine families tuned to workload cost and performance: **General-Purpose** (`E2` cost-optimized dynamic CPU, `N2`/`N2D`/`N4` balanced price-performance with custom vCPU/RAM ratios), **Compute-Optimized** (`C2`/`C2D`/`C3` ultra-high single-thread clock speeds for gaming, HPC, and low-latency ad serving), **Memory-Optimized** (`M2`/`M3` up to 12 TB RAM for SAP HANA and large in-memory databases), and **Accelerator-Optimized** (`G2`/`A2`/`A3` GPU-backed ML training/inference). Cost optimization follows clear commitment rules: **Spot VMs** (successor to Preemptible VMs, no 24-hour hard runtime limit) deliver **60%–91% discounts** for fault-tolerant batch/stateless jobs with a **30-second ACPI shutdown notice** before preemption; **Resource-Based Committed Use Discounts (CUDs)** grant ~**37% off (1-year)** or ~**55% off (3-year)** (up to 70% on memory-optimized) for predictable steady-state regional compute usage, while **Flexible/Spend-Based CUDs** apply across families and regions (`E2` does NOT receive automatic Sustained Use Discounts, whereas `N1`/`N2` do). For block storage, choose **Balanced Persistent Disk (`pd-balanced`)** as the default cost-effective SSD, **`pd-standard`** (HDD) for sequential bulk throughput, **`pd-ssd`** / **`pd-extreme`** / **Hyperdisk** for high-IOPS databases, and **Local SSD** (physically attached NVMe—ultra-low latency, **ephemeral**, data lost on stop/termination, ideal for scratch caches).',
        examples: [
          'CUD cost math: Committing a $4,000/month steady-state `N2` workload to a 3-year resource CUD (55% off) lowers monthly spend to `$4,000 * 0.45 = $1,800/month` ($26,400 annual savings).',
          'Spot VM batch processing: Run checkpointed nightly video transcoding on `E2` Spot VMs (75% discount) with a shutdown script that flushes progress to Cloud Storage within the 30-second preemption window.',
          'Storage selection: Attach `pd-balanced` for boot/app disks, `pd-ssd` or Hyperdisk Extreme for PostgreSQL WAL volumes, and Local SSD solely for transient Spark shuffle scratch space.',
        ],
        nonExamples: [
          'Storing durable database tables exclusively on a Local SSD—stopping or migrating the VM wipes Local SSD contents permanently.',
          'Expecting automatic Sustained Use Discounts (SUDs) on `E2` machine types—`E2` instances already carry low baseline pricing and are excluded from SUDs.',
        ],
        misconception:
          'Candidates often believe Spot VMs still terminate automatically after 24 hours like legacy Preemptible VMs; Spot VMs have **no maximum runtime limit** and remain running until Google Cloud needs capacity (giving 30 seconds notice).',
        dataRows: [
          ['Machine Families', '`E2` (cost-opt) · `N2` (balanced) · `C2` (compute/HPC) · `M2/M3` (SAP HANA RAM) · `A2/G2` (GPU)', 'Running SAP HANA on `E2` or low-cost web dev on `C2` compute-optimized nodes'],
          ['Pricing Discounts', 'Spot VMs (60-91% off, 30s notice, no 24h cap) · 1yr CUD (~37%) · 3yr CUD (~55%)', 'Using Spot VMs for stateful non-checkpointed single-node databases'],
          ['Block Storage Tiers', '`pd-balanced` (default SSD) · `pd-ssd`/Hyperdisk (high IOPS) · Local SSD (ephemeral NVMe)', 'Saving critical customer backups onto ephemeral Local SSD volumes'],
        ],
        retrieval: [
          'How do Spot VMs differ from legacy Preemptible VMs regarding maximum runtime and preemption warnings?',
          'Which Compute Engine machine families and discount options fit steady-state 24/7 SAP HANA versus fault-tolerant batch rendering?',
        ],
        transfer:
          'Match compute keywords: lowest cost general -> `E2`; SAP HANA/TB RAM -> `M2`/`M3`; HPC/gaming clock speed -> `C2`/`C3`; fault-tolerant batch -> **Spot VM**; predictable 24/7 -> **1yr/3yr CUD**; ultra-fast ephemeral scratch -> **Local SSD**.',
        check: {
          prompt: 'Which Compute Engine block storage option delivers ultra-low latency NVMe performance for transient scratch data that does not persist across VM stop events?',
          choices: [
            'Local SSD',
            'Balanced Persistent Disk volume',
            'Regional SSD Persistent Disk',
            'Standard HDD Persistent Disk',
          ],
          answerIndex: 0,
          rationale: 'Local SSDs are physically attached NVMe drives offering sub-millisecond latency and high IOPS for ephemeral caches or scratch processing, and their data is lost on VM stop or deletion.',
        },
      },
      {
        heading: 'Google Kubernetes Engine (GKE) Autopilot vs Standard, Node Pools & Workload Identity',
        keyTerms: ['gke autopilot managed pod billing', 'gke standard custom node pools', 'gke workload identity federation', 'vpc native alias ip cidr sizing', 'regional vs zonal gke control plane'],
        content:
          '**Google Kubernetes Engine (GKE)** runs production Kubernetes in two operational modes. **GKE Autopilot** (Google recommended default) fully manages nodes, node scaling, security hardening, and upgrades while billing strictly per **Pod resource requests** (vCPU, RAM, ephemeral storage)—ideal when teams want zero node-management overhead and built-in security posture. **GKE Standard** gives engineers full control over **Node Pools** (for specialized machine shapes, Spot VM node pools, custom OS kernel flags, or GPUs), billing per underlying Compute Engine node VM; scale it using **Horizontal Pod Autoscaler (HPA)** for Pod replicas, **Vertical Pod Autoscaler (VPA)** for Pod sizing, **Cluster Autoscaler** for node count, and **Node Auto-Provisioning (NAP)** to dynamically create right-sized node pools. Choose **Regional clusters** (control plane and nodes replicated across 3 zones) for production HA, versus **Zonal clusters** for lower-cost dev/test. Modern GKE clusters are **VPC-native**, using subnet secondary alias IP ranges for Pods and Services: GKE allocates each node a power-of-two block of at least `2 * maxPodsPerNode` IPs (default `110` pods -> `/24` = 256 IPs/node; reducing `maxPodsPerNode` to `32` drops per-node allocation to `/26` = 64 IPs, quadrupling node density!). For GCP API authentication from Pods, ALWAYS use **Workload Identity Federation for GKE** (binding a Kubernetes ServiceAccount `KSA` to a Google IAM ServiceAccount `GSA` via `roles/iam.workloadIdentityUser`), eliminating mounted JSON keys and overly broad node service accounts.',
        examples: [
          'GKE Pod CIDR capacity math: With default `maxPodsPerNode = 110` (`/24` per node), a `/21` Pod secondary range supports `2^(24 - 21) = 8` nodes; tuning `maxPodsPerNode = 32` (`/26` per node) raises capacity to `2^(26 - 21) = 32` nodes.',
          'GKE Workload Identity binding: Annotate KSA `payments-ksa` with `iam.gke.io/gcp-service-account=payments-gsa@proj.iam.gserviceaccount.com` and grant `roles/iam.workloadIdentityUser` so Pods access Cloud SQL/GCS securely without JSON keys.',
          'Spot node pool cost savings: Create a tainted Spot VM node pool in GKE Standard (`--spot`) so stateless batch jobs with matching tolerations save 70%+ while core APIs stay on on-demand nodes.',
        ],
        nonExamples: [
          'Granting all GCP permissions directly to the GKE Node Compute Engine Service Account—every Pod on that node inherits those credentials, violating Pod-level least privilege.',
          'Attempting to SSH into worker nodes or install custom privileged kernel modules on GKE Autopilot—Autopilot restricts direct node-level mutation.',
        ],
        misconception:
          'Candidates often assume GKE allocates exactly 110 IPs per node when `maxPodsPerNode = 110`; GKE always reserves a power-of-two block of at least **2x `maxPodsPerNode`** (`/24` = 256 IPs for 110 pods) to support IP reuse during rolling replacements.',
        dataRows: [
          ['Autopilot vs Standard', 'Autopilot: Google manages nodes, bills per Pod · Standard: Full node pool/GPU/kernel control', 'Choosing GKE Standard when team wants hands-off ops and per-Pod billing'],
          ['Autoscaling Layers', 'HPA (Pod count) · VPA (Pod CPU/RAM) · Cluster Autoscaler (nodes) · NAP (new node pools)', 'Expecting HPA alone to provision new Compute Engine worker nodes when cluster is full'],
          ['Workload Identity & CIDR', 'Bind KSA -> GSA (`roles/iam.workloadIdentityUser`) · Pod CIDR `/nodeMask = 32 - ceil(log2(2*maxPods))`', 'Mounting static JSON keys as Kubernetes Secrets inside Pods'],
        ],
        retrieval: [
          'How many nodes can a `/21` Pod secondary range support at `maxPodsPerNode = 110` versus `maxPodsPerNode = 32`?',
          'Why is GKE Workload Identity safer than using the underlying node default service account?',
        ],
        transfer:
          'GKE decision tree: hands-off per-Pod billing -> **Autopilot**; custom node pools/kernel/Spot tuning -> **Standard**; HA control plane -> **Regional cluster**; Pod-to-GCP auth -> **Workload Identity (KSA -> GSA)**; tight IP space -> lower **`--max-pods-per-node`**.',
        check: {
          prompt: 'Which GKE authentication feature binds a Kubernetes ServiceAccount directly to a Google IAM ServiceAccount so Pods call GCP APIs without static keys?',
          choices: [
            'Workload Identity',
            'Cluster Autoscaler node pool binding',
            'Node default Compute Engine account',
            'Kubernetes Secret JSON key mount',
          ],
          answerIndex: 0,
          rationale: 'Workload Identity Federation for GKE maps a Kubernetes ServiceAccount to a least-privilege Google IAM ServiceAccount using short-lived tokens instead of node-wide credentials or static JSON keys.',
        },
      },
      {
        heading: 'Serverless Compute — Cloud Run, Cloud Functions 2nd Gen, App Engine Standard vs Flexible & Pub/Sub Triggers',
        keyTerms: ['cloud run stateless container scale zero', 'cloud run functions 2nd gen eventarc', 'app engine standard sandbox scale zero', 'app engine flexible custom docker vm', 'cloud pub sub asynchronous event trigger'],
        content:
          'Google Cloud serverless platforms eliminate VM patching and scale automatically on demand. **Cloud Run** is the flagship serverless container platform: deploy any stateless HTTP/gRPC container (any language, custom binaries, concurrency up to 1,000 requests/instance, max request timeout 60 minutes, scale-to-zero or `--min-instances` to eliminate cold starts, traffic splitting across revisions, plus **Cloud Run Jobs** for run-to-completion batch scripts). **Cloud Run Functions (Cloud Functions 2nd Gen)** runs event-driven code (built directly on Cloud Run and **Eventarc**) triggered by HTTP, **Cloud Pub/Sub** messages, Cloud Storage object uploads, Firestore edits, or 90+ Cloud Audit Log events—supporting concurrency, traffic splitting, and up to 60-minute HTTP / 9-minute event timeouts. **App Engine** offers two PaaS environments with built-in versioned traffic splitting: **App Engine Standard** runs supported language runtimes in fast sandboxes that **scale to zero** in seconds (no SSH, no arbitrary OS binaries), whereas **App Engine Flexible** runs custom Docker containers on managed Compute Engine VMs inside your VPC (supports SSH debugging, background threads, custom runtimes, minimum 1 running instance—**cannot scale to zero**). For decoupled asynchronous microservices, place **Cloud Pub/Sub** (global at-least-once push/pull messaging) between producers and Cloud Run or Cloud Functions consumers.',
        examples: [
          'Containerized microservice API: Package a Rust or .NET Core container in Artifact Registry and deploy to Cloud Run with `--min-instances=1` (eliminating cold starts) and `--max-instances=50`.',
          'Event-driven image thumbnailer: Upload to Cloud Storage -> Eventarc / GCS trigger -> Cloud Functions 2nd Gen resizes image and writes thumbnail to output bucket, scaling to zero when idle.',
          'App Engine traffic canary: Deploy version `v2` with `--no-promote`, then run `gcloud app services set-traffic --splits=v1=0.9,v2=0.1` to shift 10% of users safely.',
        ],
        nonExamples: [
          'Choosing App Engine Flexible for a sporadic webhook that must scale to zero to pay $0 when idle—App Engine Flexible always keeps at least one VM instance running.',
          'Deploying a custom C++ binary runtime onto App Engine Standard—Standard restricts workloads to supported language sandboxes without arbitrary OS packages.',
        ],
        misconception:
          'Candidates often think Cloud Run only serves short synchronous web requests; Cloud Run supports up to 60-minute HTTP timeouts, gRPC/WebSockets, Pub/Sub push subscriptions, and **Cloud Run Jobs** for non-HTTP batch execution.',
        dataRows: [
          ['Cloud Run', 'Any stateless container · scale-to-zero or min-instances · concurrency · Cloud Run Jobs', 'Building a full GKE cluster just to host one stateless containerized REST API'],
          ['Cloud Functions 2nd Gen', 'Event-driven snippets built on Cloud Run + Eventarc (GCS, Pub/Sub, Audit Logs)', 'Running long-lived stateful TCP daemons inside a short event function'],
          ['App Engine Std vs Flex', 'Standard: fast sandbox, scales to 0 · Flexible: custom Docker on VMs, min 1 instance', 'Expecting App Engine Flexible to scale to zero instances overnight'],
        ],
        retrieval: [
          'Compare App Engine Standard and App Engine Flexible across scale-to-zero support, startup speed, and custom Docker support.',
          'When should you choose Cloud Run over Cloud Functions 2nd Gen or GKE?',
        ],
        transfer:
          'Serverless picker: custom container + scale-to-zero + minimal ops -> **Cloud Run**; lightweight event glue (GCS/Pub/Sub/Audit) -> **Cloud Functions 2nd Gen**; legacy PaaS sandbox -> **App Engine Standard**; decoupled async queue -> **Cloud Pub/Sub**.',
        check: {
          prompt: 'Which serverless GCP platform deploys any custom stateless container image, supports concurrent requests per instance, and scales down to zero when idle?',
          choices: [
            'Cloud Run',
            'App Engine Flexible container VM',
            'Compute Engine Managed Instance Group',
            'GKE Standard zonal node pool',
          ],
          answerIndex: 0,
          rationale: 'Cloud Run executes arbitrary stateless container images with per-instance request concurrency and automatic scale-to-zero billing when no traffic arrives.',
        },
      },
      {
        heading: 'Cloud Storage Classes — Standard, Nearline (30d), Coldline (90d), Archive (365d), Autoclass, Lifecycle Rules & Signed URLs',
        keyTerms: ['standard nearline coldline archive classes', 'minimum storage duration early deletion', 'cloud storage autoclass automatic tiering', 'object lifecycle management rules', 'signed url time limited access'],
        content:
          '**Cloud Storage** provides globally durable (11 nines), strongly consistent object storage with identical millisecond time-to-first-byte across four **Storage Classes**: **Standard** (hot frequent access, **0-day** minimum duration, zero retrieval fee), **Nearline** (accessed < once/month, **30-day** minimum storage duration + small per-GB retrieval fee), **Coldline** (accessed < once/quarter, **90-day** minimum storage duration + higher retrieval fee), and **Archive** (lowest storage price for long-term compliance/DR accessed < once/year, **365-day** minimum storage duration + highest retrieval fee). Deleting, overwriting, or downgrading an object before its minimum storage duration incurs an **early-deletion charge** equal to the remaining days (`max(0, minDays - heldDays)`—for example, deleting an Archive object after 65 days bills 300 extra days!). Choose **Regional** locations for lowest latency/cost co-located with compute, **Dual-Region** for geo-redundant RPO=0/turbo replication across two specific regions, and **Multi-Region** for global content delivery. Automate cost optimization via **Object Lifecycle Management** rules (e.g., downgrade `Age >= 30` to Nearline, `>= 90` to Coldline, `>= 365` to Archive or Delete) or enable **Autoclass** for unpredictable access patterns (automatically transitions objects up and down with zero retrieval/early-deletion fees). Enforce **Uniform Bucket-Level Access** (IAM-only, disabling legacy per-object ACLs), **Bucket Lock Retention Policies** for WORM compliance, and **V4 Signed URLs** (max **7-day** expiry) for temporary unauthenticated upload/download links.',
        examples: [
          'Early-deletion billing math: An object stored in Archive (`365d` min) and deleted after `65` days incurs `365 - 65 = 300` days of early-deletion storage charges.',
          'Lifecycle policy automation: Configure JSON lifecycle rules transitioning raw log objects to Nearline at 30 days, Coldline at 90 days, and deleting at 730 days to enforce compliance retention automatically.',
          'Secure partner downloads: Generate a V4 Signed URL (`gcloud storage sign-url --duration=2h`) so an external partner without a Google account can download one specific invoice PDF safely.',
        ],
        nonExamples: [
          'Storing temporary 10-day ETL staging files in Archive storage thinking it is cheapest—early deletion charges for 355 unused days destroy the savings.',
          'Making an entire Cloud Storage bucket `allUsers:objectViewer` just so one external contractor can download a single report for one hour.',
        ],
        misconception:
          'Candidates often think Archive or Coldline storage requires hours of offline tape restoration like archival glacier tiers; all four Cloud Storage classes deliver **immediate millisecond access**, differing strictly in storage price, retrieval fee, and minimum storage duration.',
        dataRows: [
          ['4 Storage Classes', 'Standard (0d) · Nearline (30d) · Coldline (90d) · Archive (365d) — ALL millisecond access', 'Assuming Coldline or Archive requires a 4-hour restore job before reading'],
          ['Autoclass vs Lifecycle', 'Autoclass: unpredictable patterns (auto up/down) · Lifecycle: predictable age/version rules', 'Using static age lifecycle rules when cold data is frequently re-read unpredictably'],
          ['Access & Compliance', 'Uniform Bucket-Level Access (IAM) · Signed URLs (max 7d, no Google account) · Bucket Lock WORM', 'Granting `allUsers` public bucket permissions for temporary private file sharing'],
        ],
        retrieval: [
          'How many early-deletion days are billed if an object in Coldline storage is deleted after 15 days?',
          'When is Cloud Storage Autoclass preferable to manual Object Lifecycle Management rules?',
        ],
        transfer:
          'Lock in GCS numbers: **0 / 30 / 90 / 365 days** (`Standard / Nearline / Coldline / Archive`), **7-day max V4 Signed URL**, **Uniform Bucket-Level Access** (IAM over ACLs), **Bucket Lock** (WORM), and **Autoclass** for unpredictable reads.',
        check: {
          prompt: 'How many days of early-deletion storage charges are billed when an object placed in Cloud Storage Coldline is deleted 15 days after upload?',
          choices: [
            '75 days',
            '350 days of archive penalty',
            '15 days of nearline penalty',
            '0 days because Coldline has no minimum',
          ],
          answerIndex: 0,
          rationale: 'Coldline enforces a 90-day minimum storage duration; deleting an object after 15 days triggers early-deletion billing for the remaining 90 minus 15 equals 75 days.',
        },
      },
      {
        heading: 'Managed Databases & Analytics — Cloud SQL, Cloud Spanner, Firestore, Bigtable, Memorystore & BigQuery Partitioning/Clustering',
        keyTerms: ['cloud sql regional mysql postgres', 'cloud spanner global horizontal sql', 'firestore mobile document nosql', 'cloud bigtable wide column petabyte', 'bigquery partitioning clustering cost'],
        content:
          'Selecting the right managed database is a core ACE skill. For **relational OLTP**: use **Cloud SQL** (managed MySQL, PostgreSQL, SQL Server up to ~64 TB, vertical scaling, regional HA failover + read replicas) for regional web/ERP apps, and **Cloud Spanner** (globally distributed, horizontally scalable, strongly consistent ACID SQL with 99.999% multi-region SLA) for global financial ledgers or massive transactional scale beyond Cloud SQL limits. For **NoSQL**: use **Firestore** (serverless document database with real-time listeners and offline sync for mobile/web apps), **Cloud Bigtable** (managed wide-column HBase-compatible NoSQL with sub-10ms latency at petabyte scale for IoT time-series, FinTech telemetry, and AdTech—requires careful row-key design avoiding monotonically increasing timestamps that cause hotspotting!), and **Memorystore** (managed Redis/Valkey or Memcached for sub-millisecond in-memory caching and session state). For **OLAP data warehousing**: use **BigQuery** (serverless petabyte-scale columnar SQL warehouse). BigQuery on-demand pricing bills **`$6.25 per TiB scanned`** (after 1 TiB/month free tier), with **Long-Term Storage** automatically dropping storage cost by **50%** for tables/partitions unmodified for **90 consecutive days**. Minimize scanned bytes and query cost by avoiding `SELECT *`, using **`--dry_run`** estimates, **Partitioning** tables (by ingestion time, `DATE`/`TIMESTAMP`, or integer range) so queries prune irrelevant partitions, and **Clustering** (up to 4 columns) to sort data within partitions.',
        examples: [
          'BigQuery cost savings math: Partitioning a 100 TiB daily event table by `event_date` reduces a 1-month query scan from 100 TiB (`$625.00`) to 4 TiB (`$25.00`), saving `$600.00` per query.',
          'Bigtable row-key anti-hotspotting: Prefix keys with `device_id#reverse_timestamp` rather than raw sequential timestamps so writes distribute evenly across tablet nodes.',
          'Database matching: Regional WordPress/ERP -> Cloud SQL; global multi-region banking ledger -> Cloud Spanner; high-throughput IoT sensor ingestion -> Cloud Bigtable; sub-ms leaderboard cache -> Memorystore for Redis.',
        ],
        nonExamples: [
          'Deploying Cloud Bigtable for a 50 GB relational e-commerce database needing multi-table SQL joins and ACID transactions—Bigtable is non-relational and only atomic at single-row scope.',
          'Running `SELECT * FROM huge_table LIMIT 10` in BigQuery assuming `LIMIT` lowers on-demand query cost—BigQuery still scans every selected column across all unpruned partitions.',
        ],
        misconception:
          'Candidates often think adding `LIMIT 10` reduces BigQuery on-demand scan billing; `LIMIT` only caps returned rows AFTER scanning—actual cost reduction requires selecting specific columns, **partitioning**, **clustering**, or **materialized views**.',
        dataRows: [
          ['Relational OLTP', 'Cloud SQL (regional MySQL/PG/SQL Server) · Cloud Spanner (global horizontal ACID SQL)', 'Using Cloud SQL for global active-active multi-region writes or Spanner for tiny dev apps'],
          ['NoSQL & Cache', 'Firestore (mobile/web docs) · Bigtable (petabyte IoT/time-series) · Memorystore (Redis cache)', 'Using sequential timestamps as Bigtable row keys (causes single-node hotspotting)'],
          ['BigQuery Cost Controls', 'On-demand `$6.25/TiB` · Partition + Cluster + column projection + `--dry_run` · 90d = 50% storage', 'Assuming `LIMIT 10` reduces BigQuery on-demand bytes scanned'],
        ],
        retrieval: [
          'Why does `LIMIT 10` fail to lower BigQuery on-demand query charges, and which three techniques actually reduce bytes scanned?',
          'How do you distinguish Cloud SQL, Cloud Spanner, Firestore, and Cloud Bigtable on an exam scenario?',
        ],
        transfer:
          'Data service decoder: Regional SQL -> **Cloud SQL**; Global horizontal ACID SQL -> **Spanner**; Mobile/web real-time docs -> **Firestore**; Petabyte low-latency IoT/time-series -> **Bigtable**; Sub-ms Redis cache -> **Memorystore**; Serverless OLAP SQL -> **BigQuery**.',
        check: {
          prompt: 'Which managed Google Cloud database provides globally distributed, horizontally scalable, strongly consistent relational SQL with multi-region high availability?',
          choices: [
            'Cloud Spanner',
            'Cloud Bigtable wide-column store',
            'Cloud SQL regional PostgreSQL instance',
            'Memorystore managed Redis cache',
          ],
          answerIndex: 0,
          rationale: 'Cloud Spanner uniquely combines relational SQL schemas, external ACID consistency, horizontal scale, and active-active multi-region replication.',
        },
      },
    ],
  },
  {
    unit: 3,
    title: 'Chapter 3: Deploying & Implementing Networking, Load Balancing & CI/CD (VPC, Firewalls, Hybrid, LB, MIGs & Pipelines)',
    summary:
      'Design global VPCs with regional subnets, GCP 4-IP reservations, secondary alias ranges, and CIDR expansion; enforce VPC firewall priorities, routes, Cloud NAT, and Private Google Access; connect networks via VPC Peering, Shared VPC, Cloud VPN, and Interconnect; configure Cloud Load Balancing with Cloud Armor and CDN; and deliver infrastructure using MIGs, Cloud Build, Artifact Registry, and Terraform.',
    sections: [
      {
        heading: 'VPC Networks Auto vs Custom, Regional Subnets with GCP 4-IP Reservation, Secondary Alias Ranges & Expansion',
        keyTerms: ['global vpc regional subnets', 'auto mode vs custom mode vpc', 'gcp 4 reserved subnet addresses', 'secondary alias ip ranges gke', 'non disruptive subnet cidr expansion'],
        content:
          'Unlike AWS or Azure where VPCs/VNets are regional, a Google Cloud **VPC Network is a global resource** whose **Subnets are regional** (a single subnet automatically spans all availability zones within its region, meaning VMs in `us-central1-a` and `us-central1-b` share one subnet and communicate privately without extra routers). **Auto mode VPCs** automatically create one `/20` subnet in every GCP region out of `10.128.0.0/9`—convenient for quick labs, yet unsuitable for enterprise hybrid networking because fixed `10.128.0.0/9` ranges collide across peered VPCs or on-premises networks; production environments should ALWAYS use **Custom mode VPCs** (or convert Auto to Custom, which is one-way). For every primary IPv4 subnet range, Google Cloud reserves **4 IP addresses** (`usable = 2^(32 - p) - 4`): the **network address** (`.0`), **default gateway** (`.1`), **second-to-last address** (reserved for future use, e.g., `.254` in `/24`), and **broadcast address** (`.255`), so a `/24` provides **252 usable IPs** and a `/28` provides **12 usable IPs**. Subnets can be **expanded in-place without downtime** (e.g., `/24` -> `/23`) as long as the widened CIDR does not overlap existing subnets or peer ranges, though subnets can **never be shrunk**. Finally, configure **Secondary IPv4 Alias Ranges** on a subnet to host VPC-native GKE Pod and Service CIDRs independently of the primary node range.',
        examples: [
          'GCP 4-IP reservation math: A `/24` subnet yields `2^8 - 4 = 252` usable VM IPs; expanding it non-disruptively to `/23` yields `2^9 - 4 = 508` usable IPs (+256 IPs) with zero VM restarts.',
          'Cross-zone single-subnet reachability: VMs placed in `us-east1-b` and `us-east1-c` both attach to the single regional `us-east1` subnet `10.40.0.0/22` (`1,020` usable IPs).',
          'Auto-to-Custom conversion: Before peering two networks or connecting Cloud VPN to on-premises `10.128.0.0/16`, create Custom mode VPCs with non-overlapping RFC 1918 CIDRs.',
        ],
        nonExamples: [
          'Trying to shrink an oversized `/20` subnet down to `/24` in-place—GCP permits subnet expansion only; shrinking requires creating a new subnet and migrating VMs.',
          'Calculating GCP `/24` usable IPs as `254` (standard RFC) or `251` (AWS 5-IP rule)—Google Cloud reserves exactly **4** IPs (`252` usable).',
        ],
        misconception:
          'Engineers coming from AWS frequently subtract 5 IPs per subnet or create separate subnets per availability zone; in Google Cloud, **VPCs are global**, **subnets are regional** (spanning all zones), and GCP reserves **4 IPs** per primary subnet.',
        dataRows: [
          ['VPC & Subnet Scope', 'VPC = Global · Subnet = Regional (spans all zones in that region automatically)', 'Creating separate subnets for `us-central1-a` and `us-central1-b` thinking subnets are zonal'],
          ['GCP 4-IP Formula', 'Usable IPs = `2^(32 - p) - 4` (`/28`=12, `/26`=60, `/24`=252, `/23`=508, `/20`=4092)', 'Subtracting 5 IPs (AWS rule) or 2 IPs instead of Google Cloud 4 reserved IPs'],
          ['Expansion & Secondary Ranges', 'Expand primary CIDR non-disruptively (never shrink) · Secondary ranges power GKE Pods/Services', 'Trying to shrink a subnet CIDR in-place or using Auto mode for enterprise peering'],
        ],
        retrieval: [
          'Which exact four IP addresses does Google Cloud reserve in every primary IPv4 subnet?',
          'Why should enterprise networks choose Custom mode VPCs rather than Auto mode VPCs?',
        ],
        transfer:
          'Memorize GCP VPC laws: **Global VPC, Regional Subnet**; **`2^(32-p) - 4`** usable IPs; **expand yes, shrink no**; **Auto -> Custom** is one-way; **Custom mode** for prod/peering/hybrid.',
        check: {
          prompt: 'How many usable VM IP addresses are available in a Google Cloud VPC primary subnet configured with a /24 CIDR block?',
          choices: [
            '252 usable IPs',
            '251 usable IPs with five reserved',
            '254 usable IPs with two reserved',
            '256 usable IPs with zero reserved',
          ],
          answerIndex: 0,
          rationale: 'Google Cloud reserves 4 addresses per primary subnet (network, default gateway, second-to-last, and broadcast), yielding 2^8 minus 4 equals 252 usable VM IPs in a /24.',
        },
      },
      {
        heading: 'VPC Firewall Rules Priority (0-65535), Tags/Service Accounts, Routes, Cloud NAT & Private Google Access',
        keyTerms: ['stateful vpc firewall priority 0 65535', 'implied allow egress deny ingress', 'network tags vs service account targets', 'cloud nat outbound internet private vm', 'private google access subnet flag'],
        content:
          '**Google Cloud VPC Firewall Rules** are stateful, VPC-wide rules evaluated by **Priority integer (`0` to `65535`, lowest number wins; default `1000`; on equal priority, `DENY` overrides `ALLOW`)**. Every VPC includes two **implied rules at priority `65535`** that cannot be deleted (only overridden by lower-numbered rules): **implied allow egress** (`0.0.0.0/0`) and **implied deny ingress** (`0.0.0.0/0`). Target firewall rules cleanly to specific VMs via **Network Tags** (flexible strings, though anyone with Compute Instance Admin can change VM tags) or **Service Accounts** (stronger IAM-controlled security boundary—cannot be mixed with tags in the same rule). **VPC Routes** direct packet forwarding using longest-prefix match, then lowest priority metric; default routes cover local subnet traffic and the default internet gateway (`0.0.0.0/0`), while custom static routes and Cloud Router dynamic BGP routes direct hybrid or virtual-appliance traffic. For **private VMs with NO external IP addresses**: enable **Private Google Access** (a per-subnet toggle) so VMs reach Google APIs (`storage.googleapis.com`, `bigquery.googleapis.com`, Artifact Registry) over Google internal backbone via `199.36.153.8/30` (`private.googleapis.com`) or `restricted.googleapis.com`, and deploy **Cloud NAT** (a managed regional Cloud Router gateway) when private VMs need outbound access to external internet endpoints (such as third-party OS package repos or SaaS APIs) without exposing inbound public IPs.',
        examples: [
          'Firewall precedence check: An `ALLOW` rule at priority `500` and a `DENY` rule at priority `500` matching TCP/22 resolve to **`DENY`** (tie-breaker favors DENY); an `ALLOW` rule at priority `400` beats a `DENY` rule at `500`.',
          'Hardened private VM setup: Omit external IPs on backend VMs, turn ON **Private Google Access** on the subnet for Cloud Storage/BigQuery traffic, and attach **Cloud NAT** for outbound third-party Ubuntu apt updates.',
          'Service-account firewalling: Allow TCP/5432 ingress to target service account `db-sa@...` exclusively from source service account `app-sa@...` so rogue VM tag edits cannot bypass database segmentation.',
        ],
        nonExamples: [
          'Creating an explicit egress firewall rule just to allow return packets for an allowed inbound HTTPS connection—VPC firewall rules are **stateful** and permit return traffic automatically.',
          'Enabling Private Google Access expecting private VMs to pull packages from `github.com` or `pypi.org`—Private Google Access reaches Google APIs only; external internet egress requires **Cloud NAT**.',
        ],
        misconception:
          'Candidates frequently mix up **Private Google Access** (reaches Google Cloud APIs privately over Google backbone) with **Cloud NAT** (provides managed outbound-only SNAT to the public internet for private VMs).',
        dataRows: [
          ['Firewall Precedence', 'Priority `0-65535` (lowest wins) · Equal priority: `DENY` beats `ALLOW` · Stateful', 'Thinking higher priority numbers beat lower numbers or writing stateless return rules'],
          ['Target Scoping', 'Service Accounts (IAM-enforced, secure) vs Network Tags (string labels, mutable)', 'Combining target tags and target service accounts inside the same firewall rule'],
          ['Private VM Egress', 'Private Google Access = Google APIs (subnet flag) · Cloud NAT = External internet (outbound only)', 'Using Cloud NAT solely for GCS/BQ traffic or expecting Private Google Access to reach `github.com`'],
        ],
        retrieval: [
          'What happens when an ALLOW firewall rule and a DENY firewall rule match the same packet at equal priority 1000?',
          'When does a private VM subnet need Private Google Access versus Cloud NAT?',
        ],
        transfer:
          'Networking shortcut: lowest integer wins (`DENY` breaks ties); implied `65535` allows egress and denies ingress; private VM -> Google APIs = **Private Google Access**; private VM -> public internet = **Cloud NAT**.',
        check: {
          prompt: 'Which managed regional gateway enables private Compute Engine VMs without external IP addresses to initiate outbound connections to external internet package repositories while blocking unsolicited inbound traffic?',
          choices: [
            'Cloud NAT',
            'Private Google Access subnet toggle',
            'VPC Network Peering custom route',
            'Cloud Armor web security policy',
          ],
          answerIndex: 0,
          rationale: 'Cloud NAT provides managed regional outbound-only network address translation so VMs without external IPs can reach external internet destinations without accepting unsolicited inbound connections.',
        },
      },
      {
        heading: 'Hybrid & Multi-VPC Connectivity — VPC Peering, Shared VPC, Cloud VPN & Cloud Interconnect',
        keyTerms: ['vpc peering non transitive rfc1918', 'shared vpc host service project', 'ha cloud vpn 99 99 bgp', 'dedicated vs partner cloud interconnect', 'cloud router dynamic bgp'],
        content:
          'Connecting multiple GCP VPCs and on-premises data centers relies on four distinct architectures. **Shared VPC** centralizes networking inside one **Host Project** managed by network admins while multiple **Service Projects** deploy VMs, GKE clusters, and Cloud Run connectors into shared subnets—ideal for enterprise governance within a single Organization. **VPC Network Peering** privately connects two independent VPC networks (even across different Organizations!) with zero public internet traversal and full line-rate bandwidth, provided subnet CIDRs do not overlap; critically, **VPC Peering is non-transitive** (if VPC-A peers with VPC-B and VPC-B peers with VPC-C, VPC-A CANNOT reach VPC-C without a direct A-C peering or Network Connectivity Center hub). For hybrid on-premises links: **HA Cloud VPN** establishes encrypted IPSec tunnels over the public internet using **Cloud Router dynamic BGP** with a **99.99% SLA** (two interfaces/tunnels across redundant routers, up to ~3 Gbps per tunnel—fast and inexpensive for moderate encrypted traffic). For high-bandwidth, low-latency, non-internet enterprise links, use **Cloud Interconnect**: **Dedicated Interconnect** provides direct physical fiber links at Google colocation facilities in **10 Gbps or 100 Gbps** circuits (10 Gbps minimum), whereas **Partner Interconnect** connects through a supported service provider when your facility is not in a Google colocation site or needs sub-10 Gbps capacity (**50 Mbps to 50 Gbps**). Note that Cloud Interconnect traffic is private but NOT IPSec-encrypted by default—pair it with **HA VPN over Cloud Interconnect** or **MACsec** when end-to-end encryption is mandated.',
        examples: [
          'Centralized enterprise networking: Designate `net-host-prod` as the Shared VPC Host Project (protected with a Project Lien) and attach `app-payments-prod` and `app-orders-prod` as Service Projects.',
          'Non-transitive peering trap: VPC-Hub peers with Spoke-1 and Spoke-2; Spoke-1 cannot reach Spoke-2 until Spoke-1 and Spoke-2 peer directly or route via an NVA/NCC.',
          'Hybrid bandwidth selection: 500 Mbps encrypted branch office link -> HA Cloud VPN; 2 Gbps private link without colocation access -> Partner Interconnect; 20 Gbps direct fiber at a Google PoP -> Dedicated Interconnect.',
        ],
        nonExamples: [
          'Assuming Cloud Interconnect automatically encrypts traffic with IPSec in transit—Interconnect is a private Layer 2/3 link requiring HA VPN over Interconnect or MACsec for encryption.',
          'Trying to attach a Service Project from an outside company Organization to your internal Shared VPC Host Project—Shared VPC operates strictly within one Organization (use VPC Peering or Private Service Connect cross-org).',
        ],
        misconception:
          'Candidates often confuse **Dedicated Interconnect** (direct physical 10/100 Gbps fiber at a Google PoP) with **Partner Interconnect** (50 Mbps–50 Gbps via a telecom partner when not co-located), or forget that VPC Peering is **non-transitive**.',
        dataRows: [
          ['Shared VPC vs Peering', 'Shared VPC: 1 Org, central Host + Service Projects · Peering: cross-Org ok, NON-transitive', 'Expecting VPC-A to route through VPC-B to VPC-C over standard VPC Network Peering'],
          ['HA Cloud VPN', 'Encrypted IPSec over public internet · Cloud Router BGP · 99.99% SLA · ~3 Gbps/tunnel', 'Building Dedicated Interconnect for a quick 500 Mbps encrypted remote office tunnel'],
          ['Dedicated vs Partner IC', 'Dedicated: 10/100 Gbps at Google PoP · Partner: 50 Mbps-50 Gbps via carrier · Not IPSec by default', 'Assuming Dedicated Interconnect supports 1 Gbps circuits or includes default IPSec encryption'],
        ],
        retrieval: [
          'When should an organization select Shared VPC versus VPC Network Peering?',
          'How do Dedicated Interconnect, Partner Interconnect, and HA Cloud VPN differ in bandwidth, colocation, and default encryption?',
        ],
        transfer:
          'Hybrid quick-map: 1 Org central net team -> **Shared VPC**; cross-org/decentralized -> **VPC Peering** (non-transitive); cheap encrypted <=3 Gbps -> **HA VPN**; private 50M–50G via carrier -> **Partner IC**; direct >=10G fiber -> **Dedicated IC** (+ VPN/MACsec if encrypted).',
        check: {
          prompt: 'Which hybrid connectivity option delivers sub-10 Gbps private links (50 Mbps to 50 Gbps) to Google Cloud through a supported telecom provider when your data center is not in a Google colocation facility?',
          choices: [
            'Partner Interconnect',
            'Dedicated Interconnect 10 Gbps fiber',
            'VPC Network Peering private link',
            'Shared VPC Host Project subnet',
          ],
          answerIndex: 0,
          rationale: 'Partner Interconnect connects on-premises facilities to Google Cloud via a supported service provider in capacities from 50 Mbps to 50 Gbps without requiring physical presence at a Google colocation PoP.',
        },
      },
      {
        heading: 'Cloud Load Balancing — Global External Application HTTP(S), Network Passthrough, Internal LB & Cloud Armor/CDN',
        keyTerms: ['global external application http lb', 'passthrough network load balancer', 'internal regional load balancing', 'cloud armor waf ddos protection', 'cloud cdn edge caching'],
        content:
          '**Cloud Load Balancing** routes user and internal traffic across global or regional backends using software-defined networking with zero pre-warming. Select the exact load balancer along three axes: **External vs. Internal**, **Global vs. Regional**, and **Layer 7 Proxy vs. Layer 4 Proxy/Passthrough**: (1) **Global External Application Load Balancer (HTTP/HTTPS)** uses a single **Global Anycast IP** (Premium Tier), terminates TLS at Google edge PoPs, supports URL path/host-based routing, and integrates natively with **Cloud CDN** (caches static/cacheable HTTP responses at Google edge PoPs for low latency and reduced origin egress) and **Cloud Armor** (Layer 7 WAF blocking SQLi/XSS, IP allow/deny lists, geo-blocking, rate limiting, and Layer 3/4/7 DDoS mitigation); (2) **Global External Proxy Network Load Balancer** terminates SSL/TLS or TCP at edge proxies for non-HTTP global protocols; (3) **External Passthrough Network Load Balancer** is **regional**, handles non-HTTP **TCP/UDP/ESP/ICMP** traffic at Layer 4, and **preserves the original client source IP** directly to backend VMs without proxying; (4) **Internal Passthrough Network LB** (regional L4 TCP/UDP) and **Internal Application LB** (regional L7 HTTP/HTTPS Envoy-based) load-balance private RFC 1918 east-west microservices inside a VPC. Remember to allow Google Cloud **health check probe IP ranges** (`35.191.0.0/16` and `130.211.0.0/22`) in VPC ingress firewall rules so backends stay marked healthy!',
        examples: [
          'Global web API + WAF + edge cache: Deploy a Global External Application Load Balancer with Backend Services pointing to regional MIGs, enable Cloud CDN for `/static/*`, and attach a Cloud Armor policy blocking OWASP Top 10 and abusive IPs.',
          'UDP game server preserving client IPs: Use a Regional External Passthrough Network Load Balancer because Application LB is HTTP(S)-only and Passthrough handles UDP while preserving client source IP.',
          'Health-check troubleshooting: If every healthy VM in a MIG shows UNHEALTHY behind an Application LB, verify VPC ingress firewall permits `35.191.0.0/16` and `130.211.0.0/22` on the health-check port.',
        ],
        nonExamples: [
          'Selecting Global External Application Load Balancer for a raw UDP syslog or VoIP workload—Application LB supports HTTP/HTTPS/HTTP2/gRPC only; UDP requires a Passthrough Network LB.',
          'Forgetting to open firewall ingress from `35.191.0.0/16` and `130.211.0.0/22`—even if `0.0.0.0/0` is restricted, blocked health probes cause the LB to mark all backends down.',
        ],
        misconception:
          'Candidates often assume Standard Network Tier supports Global Anycast Load Balancing; a single **Global Anycast IP** across multiple regions requires **Premium Network Service Tier**, whereas Standard Tier restricts external load balancers to regional routing.',
        dataRows: [
          ['Global External App LB', 'L7 HTTP(S)/gRPC · Single Global Anycast IP (Premium Tier) · Cloud CDN + Cloud Armor', 'Using Global External Application LB for non-HTTP UDP traffic'],
          ['External Passthrough Net LB', 'Regional L4 TCP/UDP/ICMP · Preserves client source IP · No TLS proxy termination', 'Expecting External Passthrough Network LB to perform URL path routing or Cloud CDN caching'],
          ['Health Checks & Internal LB', 'Allow `35.191.0.0/16` & `130.211.0.0/22` · Internal App (L7) & Internal Passthrough (L4)', 'Blocking Google health-check probe ranges in VPC firewalls and causing false outages'],
        ],
        retrieval: [
          'Which two Google IP ranges must VPC ingress firewalls permit for Application Load Balancer health checks?',
          'When must you choose an External Passthrough Network Load Balancer over a Global External Application Load Balancer?',
        ],
        transfer:
          'LB decision tree: HTTP(S) + global Anycast + URL maps + CDN/Cloud Armor -> **Global External Application LB**; UDP or original client IP passthrough -> **External Passthrough Network LB**; private VPC east-west -> **Internal Application / Passthrough LB**.',
        check: {
          prompt: 'Which security service attaches directly to a Global External Application Load Balancer backend to block SQL injection, cross-site scripting, and volumetric DDoS attacks at Google edge PoPs?',
          choices: [
            'Cloud Armor',
            'Cloud NAT outbound gateway',
            'VPC Flow Logs collector',
            'Cloud Router BGP session',
          ],
          answerIndex: 0,
          rationale: 'Cloud Armor provides edge-enforced WAF rules (OWASP SQLi/XSS), IP/geo filtering, rate limiting, and DDoS protection integrated directly with External Application Load Balancers.',
        },
      },
      {
        heading: 'Managed Instance Groups (MIGs), Instance Templates, Autoscaling, Cloud Build, Artifact Registry & Terraform on GCP',
        keyTerms: ['immutable instance templates mig', 'regional mig autohealing autoscaling', 'cloud build yaml ci cd pipeline', 'artifact registry docker packages', 'terraform gcs remote backend gcp'],
        content:
          '**Managed Instance Groups (MIGs)** operate identical Compute Engine VMs created from an **Instance Template** (note: Instance Templates are **immutable**—to update an image, machine type, or startup script, create a new template and roll it out to the MIG!). Choose **Regional MIGs** to distribute VMs automatically across 3 zones for zone-failure resilience. MIGs provide **Autohealing** (recreating VMs failing application health checks after an initial delay), **Autoscaling** based on CPU utilization, HTTP load-balancing capacity, Cloud Monitoring metrics, or schedules using `replicas = ceil(totalLoad / targetUtilization)` clamped to `[minReplicas, maxReplicas]`, and **Zero-Downtime Rolling Updates** (`maxSurge` / `maxUnavailable`). For modern CI/CD on GCP: **Cloud Build** executes serverless build/test/deploy steps defined in `cloudbuild.yaml` triggered automatically by Cloud Source Repositories, GitHub, or GitLab pushes; **Artifact Registry** (the unified successor to deprecated Container Registry `gcr.io`) stores Docker images, Helm charts, Maven, npm, Python, and OS packages with regional/multi-regional replication, IAM granularity, and Vulnerability Scanning; **Cloud Deploy** manages continuous delivery pipelines across dev/stage/prod (GKE & Cloud Run); and **Terraform** (Google recommended IaC tool, replacing legacy Deployment Manager) stores shared remote state cleanly in an encrypted, versioned **Cloud Storage (`gcs`) backend** with built-in object locking.',
        examples: [
          'MIG autoscaling math: A MIG with 4 VMs averaging 85% CPU (`totalLoad = 340%`) and a 60% target CPU scales to `ceil(340 / 60) = 6` VMs.',
          'Immutable template update: Create `web-tmpl-v2` with the patched image, then run `gcloud compute instance-groups managed rolling-action start-update` on the Regional MIG with `--max-surge=2 --max-unavailable=0`.',
          'CI/CD container flow: Git push -> Cloud Build (`cloudbuild.yaml`) builds & tests Docker image -> pushes to Artifact Registry (`us-central1-docker.pkg.dev/proj/repo/app:sha`) -> Cloud Deploy promotes to Cloud Run or GKE.',
        ],
        nonExamples: [
          'Trying to edit an existing Instance Template machine type in-place—Instance Templates are immutable and must be replaced with a newly created template version.',
          'Pushing new container images to legacy Container Registry (`gcr.io`) instead of **Artifact Registry** (`<region>-docker.pkg.dev`) in new GCP architectures.',
        ],
        misconception:
          'Candidates often think Cloud Build requires managing Jenkins VMs or that Instance Templates can be modified in-place; Cloud Build is fully serverless (`cloudbuild.yaml`), and Instance Templates are strictly immutable.',
        dataRows: [
          ['MIGs & Templates', 'Instance Templates are IMMUTABLE · Regional MIG = 3-zone HA + Autohealing + Autoscaling', 'Attempting to modify an existing Instance Template in-place instead of creating v2'],
          ['Autoscaling Math', '`ceil(totalLoad / targetUtilization)` clamped between `minReplicas` and `maxReplicas`', 'Setting `maxUnavailable > 0` when zero capacity reduction is required during updates'],
          ['Cloud Build & Artifact Registry', 'Cloud Build (`cloudbuild.yaml`) -> Artifact Registry (`*.pkg.dev`) -> Cloud Deploy / Terraform GCS backend', 'Deploying new projects to deprecated `gcr.io` or Deployment Manager instead of Artifact Registry / Terraform'],
        ],
        retrieval: [
          'If 5 VMs in a MIG average 90% CPU against a 75% target CPU utilization, how many VMs will the autoscaler target?',
          'Why is Artifact Registry preferred over legacy Container Registry (`gcr.io`) for modern GCP pipelines?',
        ],
        transfer:
          'Delivery cues: update MIG VMs -> **new immutable Instance Template + rolling update**; serverless CI -> **Cloud Build (`cloudbuild.yaml`)**; container/package repo -> **Artifact Registry**; declarative IaC -> **Terraform with GCS backend**.',
        check: {
          prompt: 'Which managed repository stores container images, Helm charts, Python wheels, and npm packages with fine-grained IAM and vulnerability scanning, replacing legacy gcr.io hosting?',
          choices: [
            'Artifact Registry',
            'Cloud Source Repositories mirror',
            'Cloud Build YAML build trigger',
            'Compute Engine Instance Template store',
          ],
          answerIndex: 0,
          rationale: 'Artifact Registry replaces deprecated Container Registry by hosting Docker images and language packages with regional endpoints, granular IAM roles, and automated vulnerability scanning.',
        },
      },
    ],
  },
  {
    unit: 4,
    title: 'Chapter 4: Ensuring Successful Operations, Monitoring & Security (Observability, DR, Encryption & Perimeter Defense)',
    summary:
      'Operate production workloads using Cloud Monitoring, Ops Agent, Uptime Checks, and SLO error budgets; route logs via Cloud Logging Log Router sinks, log-based metrics, exclusion filters, Trace, and Profiler; protect resilience with snapshots, Regional PDs, and MIG rolling updates; enforce default encryption, Cloud KMS CMEK, CSEK, and Secret Manager; and secure perimeters with VPC Service Controls, IAP, Cloud IDS, and OS Patch Management.',
    sections: [
      {
        heading: 'Cloud Monitoring Metrics, Dashboards, Alerting Policies, Uptime Checks & SLO Error Budgets',
        keyTerms: ['cloud monitoring scoping project', 'ops agent guest memory disk metrics', 'alerting policy uptime check probes', 'slo sli error budget minutes', 'burn rate multi window alert'],
        content:
          '**Cloud Monitoring** ingests built-in GCP platform metrics, custom application metrics, and Prometheus metrics (Managed Service for Prometheus). To visualize and alert across multiple projects from one central pane of glass, configure a dedicated **Metrics Scope (Scoping Project)** that monitors up to hundreds of child GCP projects without duplicating telemetry. Crucially, Compute Engine reports hypervisor-level metrics (CPU, disk I/O, network bytes) automatically, whereas **in-guest OS metrics (RAM memory utilization, swap, disk free space, process metrics)** require installing the unified **Ops Agent** on the VM (replacing legacy Monitoring and Logging agents). Build **Uptime Checks** to probe public or private HTTP/HTTPS/TCP endpoints globally from multiple locations, and wire **Alerting Policies** to notification channels (Email, Slack, PagerDuty, Pub/Sub, SMS, Webhooks). For Site Reliability Engineering (SRE) governance, define **Service Level Indicators (SLIs)** (ratio of good events to total events) and **Service Level Objectives (SLOs)** to compute your **Error Budget**: over a 30-day window (`43,200` minutes), **`99.9%` allows `43.2` minutes**, **`99.95%` allows `21.6` minutes**, and **`99.99%` allows `4.32` minutes** of downtime; alert on **burn rate** to catch rapid budget exhaustion before the SLO breaches.',
        examples: [
          'SLO error budget math: A 99.95% availability SLO over 30 days (`43,200` min) gives `43,200 * 0.0005 = 21.6` minutes of error budget; burning at 10x consumes the entire 30-day budget in `720 / 10 = 72` hours.',
          'Collecting VM memory usage: Install the **Ops Agent** via VM Manager OS Policies (or startup script) so `agent.googleapis.com/memory/percent_used` streams to Cloud Monitoring.',
          'Multi-project central ops: Create a standalone `ops-monitoring-host` project, add `prod-web`, `prod-api`, and `prod-db` to its **Metrics Scope**, and build unified dashboards and alerts.',
        ],
        nonExamples: [
          'Creating a Cloud Monitoring alert on VM RAM utilization without installing the Ops Agent—hypervisor telemetry cannot observe inside-guest operating system memory usage.',
          'Putting production metrics scoping inside an ephemeral dev project instead of a dedicated Monitoring Scoping Project.',
        ],
        misconception:
          'Candidates often assume Compute Engine collects RAM and filesystem disk-full percentages out of the box; hypervisor metrics cover CPU/network/disk IOPS only—**RAM and disk space require the Ops Agent**.',
        dataRows: [
          ['Ops Agent vs Default Metrics', 'Hypervisor = CPU/Net/Disk IOPS · Ops Agent = Guest RAM, Disk %, Processes & Structured Logs', 'Alerting on VM memory exhaustion without deploying Ops Agent'],
          ['Multi-Project Scoping', 'Dedicated Metrics Scope (Scoping Project) aggregates metrics across multiple GCP projects', 'Duplicating dashboards manually inside 25 separate application projects'],
          ['SLO Error Budgets (30d)', '`99.9%` = `43.2m` · `99.95%` = `21.6m` · `99.99%` = `4.32m` · Alert on fast burn rate', 'Paging on raw single-VM CPU spikes instead of user-facing SLI/SLO burn rates'],
        ],
        retrieval: [
          'Why must the Ops Agent be installed on Compute Engine VMs to alert on memory utilization?',
          'How many minutes of monthly (30-day) error budget correspond to 99.9%, 99.95%, and 99.99% SLOs?',
        ],
        transfer:
          'Monitoring triggers: VM RAM/disk space -> **Ops Agent**; multi-project dashboard -> **Metrics Scope**; external synthetic probe -> **Uptime Check**; `43.2 / 21.6 / 4.32 min` -> **99.9 / 99.95 / 99.99% 30-day SLOs**.',
        check: {
          prompt: 'What is the exact 30-day error budget in minutes for a service targeting a 99.95% availability Service Level Objective?',
          choices: [
            '21.6 minutes',
            '43.2 minutes per rolling month',
            '4.32 minutes per rolling month',
            '216.0 minutes per rolling month',
          ],
          answerIndex: 0,
          rationale: 'A 30-day window contains 43,200 minutes; an unreliability allowance of 0.05% (100% minus 99.95%) equals 43,200 times 0.0005, or exactly 21.6 minutes.',
        },
      },
      {
        heading: 'Cloud Logging Log Router Sinks, Log-Based Metrics, Exclusion Filters & Cloud Trace/Profiler',
        keyTerms: ['cloud logging log router sinks', 'log router exclusion filters cost', 'log based counter distribution metrics', 'cloud trace distributed latency spans', 'cloud profiler cpu heap flamegraph'],
        content:
          'Every log entry entering **Cloud Logging** passes through the **Log Router**, which evaluates inclusion filters and exclusion filters against **Log Sinks** before storage. Default buckets are `_Required` (400-day non-configurable retention, free—holds Admin Activity & System Event logs) and `_Default` (30-day configurable retention up to 3,650 days). To route logs across destinations, create **Log Sinks** (at Project, Folder, or **Organization aggregated sink** level with `--include-children`): send to **Cloud Storage** for low-cost multi-year archival compliance, **BigQuery** for SQL security/incident analytics, **Cloud Pub/Sub** for real-time streaming into external SIEMs (Splunk, Datadog, Chronicle), or a centralized **Cloud Logging Bucket** (with Log Analytics). Control ingestion charges by adding **Exclusion Filters** on the `_Default` sink to drop noisy debug or health-check logs (note: excluded logs are NOT billed for Cloud Logging ingestion, and you can still route them to a separate GCS/BQ sink before exclusion, or count them only via non-excluded streams). Convert recurring log patterns (such as HTTP 500 error bursts or JSON latency fields) into numeric time series via **Log-Based Metrics** (Counter or Distribution) to drive Cloud Monitoring dashboards and alerts. For deep application performance diagnosis, use **Cloud Trace** (distributed end-to-end RPC latency waterfall spans across microservices) and **Cloud Profiler** (continuous low-overhead statistical CPU and heap memory flame graphs in production).',
        examples: [
          'Org-wide SIEM export: Create an **Aggregated Sink** at the Organization node (`--include-children`) routing all Audit Logs to a central **Pub/Sub topic** consumed by the corporate SIEM.',
          'Cutting noisy log bills: Add an **Exclusion Filter** on `_Default` dropping 90% of `severity=DEBUG` health-check logs while keeping `ERROR` and Audit Logs intact.',
          'APM tool pairing: Slow checkout API across 6 Cloud Run services -> inspect RPC spans in **Cloud Trace**; high CPU hotspot inside one Go binary -> inspect function flame graph in **Cloud Profiler**.',
        ],
        nonExamples: [
          'Expecting a Log-Based Metric to count log entries that were already dropped by a Log Router Exclusion Filter—exclusion filters prevent matched logs from reaching Cloud Logging storage and log-based metric extraction.',
          'Using Cloud Trace to find a memory leak inside a single JVM function—memory/CPU code-level profiling belongs to **Cloud Profiler**, whereas **Cloud Trace** tracks distributed request latency.',
        ],
        misconception:
          'Candidates often confuse **Cloud Trace** (distributed request latency spans across services) with **Cloud Profiler** (continuous CPU/memory function-level profiling inside a running process).',
        dataRows: [
          ['Log Router Sink Targets', 'GCS (cheap archive) · BigQuery (SQL analytics) · Pub/Sub (SIEM stream) · Log Bucket (central)', 'Keeping 7 years of raw logs in `_Default` instead of routing to Cloud Storage Archive'],
          ['Exclusions & Log Metrics', 'Exclusion Filters drop noisy logs (cut cost) · Log-Based Metrics turn log patterns into alerts', 'Applying an Exclusion Filter on `_Required` (impossible—`_Required` cannot be modified)'],
          ['Cloud Trace vs Profiler', 'Cloud Trace = Distributed RPC latency waterfalls · Cloud Profiler = Continuous CPU/heap flame graphs', 'Using Cloud Trace to inspect Go heap allocations or Profiler for cross-service network latency'],
        ],
        retrieval: [
          'Which Log Router destination should you choose for 7-year compliance archival, SQL threat hunting, and real-time Splunk ingestion respectively?',
          'How do Cloud Trace and Cloud Profiler complement each other during performance troubleshooting?',
        ],
        transfer:
          'Telemetry routing map: 7-yr cheap archive -> **GCS Sink**; SQL query -> **BigQuery Sink**; external SIEM stream -> **Pub/Sub Sink**; drop noisy debug -> **Exclusion Filter**; cross-service latency -> **Cloud Trace**; CPU/RAM code hotspot -> **Cloud Profiler**.',
        check: {
          prompt: 'Which Cloud Logging sink destination streams real-time audit and application log events directly to an external third-party SIEM platform such as Splunk or Datadog?',
          choices: [
            'Cloud Pub/Sub',
            'Cloud Trace latency span store',
            'Cloud Profiler continuous flame graph',
            'Cloud Storage Archive cold bucket',
          ],
          answerIndex: 0,
          rationale: 'Routing a Cloud Logging sink to a Cloud Pub/Sub topic delivers low-latency streaming log events directly to external SIEM connectors and pull/push subscribers.',
        },
      },
      {
        heading: 'Backup, Snapshots, Regional Persistent Disks, Disaster Recovery & MIG Rolling Updates',
        keyTerms: ['incremental global disk snapshots', 'regional persistent disk synchronous replication', 'rpo rto disaster recovery tiers', 'mig rolling update maxsurge maxunavailable', 'canary update selective rollback'],
        content:
          'Operational resilience balances Recovery Point Objective (**RPO**—maximum tolerable data loss) and Recovery Time Objective (**RTO**—maximum tolerable downtime) against cost. **Compute Engine Standard Snapshots** are **incremental** (only changed blocks since the last snapshot are stored, slashing storage cost), encrypted, stored **globally** (multi-regional or regional storage location), and automated via **Snapshot Schedules** with retention policies—ideal for backup/DR, though restoring across zones takes minutes. **Instant Snapshots** stay in the same zone/region for sub-minute local rollback prior to risky OS patching (not for zonal DR!). For **RPO = 0 synchronous block storage replication across two zones** within one region, attach a **Regional Persistent Disk** (doubles raw provisioned disk billing since data replicates synchronously to two zones; allows rapid failover force-attach in the surviving zone). **Machine Images** capture all attached disks, metadata, and VM configuration together for single-VM backup or cloning. For zero-downtime application releases on **Managed Instance Groups**, configure **Rolling Updates**: **`maxSurge`** controls extra temporary VMs spun up above target size, **`maxUnavailable`** controls how many VMs may be offline simultaneously (`0` for zero capacity drop), and wave count equals `ceil(instances / (maxSurge + maxUnavailable))`. Run **Canary Updates** (`--canary-version`) to validate a new template on a small slice (e.g., 10% or 2 VMs) before rolling out to 100%, and stop/rollback immediately if error rates rise.',
        examples: [
          'Incremental snapshot storage math: A 200 GB base snapshot plus 3 daily snapshots with 15 GB of changed blocks each consumes `200 + 3 * 15 = 245 GB` total (not `800 GB`).',
          'Zero-downtime MIG rolling waves: Updating 12 VMs with `maxSurge = 2` and `maxUnavailable = 1` processes up to 3 VMs per wave, completing in `ceil(12 / 3) = 4` waves; setting `maxUnavailable = 0` with `maxSurge = 2` completes in `6` waves with zero capacity dip.',
          'Zonal outage resilience: Place a stateful active-passive VM service on a **Regional Persistent Disk** across `us-central1-a` and `us-central1-b` so zonal failure triggers failover with RPO = 0.',
        ],
        nonExamples: [
          'Relying on Instant Snapshots to recover from a complete zone outage—Instant Snapshots are local to the source zone/region and require Standard Snapshots for cross-zone/cross-region DR.',
          'Assuming deleting an older Standard Snapshot breaks newer incremental snapshots—GCP transparently consolidates referenced blocks onto the next surviving snapshot.',
        ],
        misconception:
          'Candidates frequently fear deleting the first Standard Snapshot will corrupt subsequent incremental snapshots; Google Cloud automatically transfers any still-needed blocks to the next snapshot so every surviving snapshot restores cleanly.',
        dataRows: [
          ['Standard vs Instant Snapshots', 'Standard: incremental, global/regional DR, scheduled · Instant: fast local pre-patch rollback', 'Using local Instant Snapshots as a cross-region disaster recovery strategy'],
          ['Regional Persistent Disk', 'Synchronous 2-zone replication in 1 region (RPO = 0) · Bills 2x provisioned capacity', 'Assuming Zonal Persistent Disks survive a full zone outage without snapshot restore'],
          ['MIG Rolling & Canary Updates', 'Waves = `ceil(N / (maxSurge + maxUnavailable))` · `maxUnavailable=0` preserves 100% capacity', 'Deleting snapshot #1 and thinking incremental snapshot #2 becomes unreadable'],
        ],
        retrieval: [
          'How many waves does a MIG rolling update require for 10 VMs with `maxSurge = 2` and `maxUnavailable = 0`?',
          'When should you choose a Regional Persistent Disk versus scheduled Standard Snapshots?',
        ],
        transfer:
          'DR & rollout rules: incremental global backup -> **Standard Snapshot Schedule**; instant local pre-patch rollback -> **Instant Snapshot**; synchronous 2-zone RPO=0 disk -> **Regional PD**; full VM + multi-disk clone -> **Machine Image**; zero capacity loss rollout -> **`maxUnavailable = 0`**.',
        check: {
          prompt: 'Which Compute Engine storage feature synchronously replicates block data across two zones in the same region to achieve zero data loss during a single-zone failure?',
          choices: [
            'Regional Persistent Disk',
            'Instant local zone disk snapshot',
            'Ephemeral NVMe Local SSD array',
            'Daily scheduled Standard Snapshot',
          ],
          answerIndex: 0,
          rationale: 'Regional Persistent Disks synchronously replicate writes across two zones within a region, enabling RPO=0 failover if one zone experiences an outage.',
        },
      },
      {
        heading: 'Data Encryption — Default Google-Managed, CMEK with Cloud KMS, CSEK & Secret Manager',
        keyTerms: ['default google managed encryption rest', 'cmek cloud kms key rotation', 'csek customer supplied encryption keys', 'cloud hsm fips 140 2 level 3', 'secret manager versioned secrets'],
        content:
          'Google Cloud encrypts ALL customer data at rest by default using **Envelope Encryption** (data chunks encrypted by unique Data Encryption Keys `DEKs`, which are wrapped by Key Encryption Keys `KEKs`—typically AES-256) and encrypts data in transit via TLS/ALTS. Four key-management tiers address progressively stricter compliance needs: (1) **Google-Managed Encryption Keys (GMEK)**—zero configuration, automatic rotation, default across every GCP service; (2) **Customer-Managed Encryption Keys (CMEK)** via **Cloud KMS** (software keys, hardware **Cloud HSM** FIPS 140-2 Level 3 keys, or **Cloud EKM** external keys held outside Google)—customers control key IAM, automated rotation schedules, audit logs, and cryptographic **key destruction** (revoking access to data across Cloud Storage, BigQuery, Compute Engine, Cloud SQL, GKE, and Pub/Sub); (3) **Customer-Supplied Encryption Keys (CSEK)**—available strictly for **Compute Engine disks** and **Cloud Storage**, where the customer generates, stores, and supplies the raw 256-bit AES key on **every single API call** (Google holds the key purely in memory during the request and NEVER persists it—if you lose your CSEK, data is permanently unrecoverable!); and (4) **Secret Manager**—centralized, versioned, KMS-encrypted storage for application secrets (database passwords, API tokens, TLS private keys) featuring IAM per-secret access, audit logs, automatic replication, and rotation notifications (replacing plaintext environment variables or `.env` files).',
        examples: [
          'Regulated CMEK key control: Create a KeyRing and symmetric key in **Cloud KMS** (`us-central1`) with a 90-day automatic rotation schedule, grant the BigQuery service agent `roles/cloudkms.cryptoKeyEncrypterDecrypter`, and bind the key to the dataset.',
          'Eliminating hardcoded DB passwords: Store `prod-db-password` in **Secret Manager**, grant the Cloud Run service account `roles/secretmanager.secretAccessor`, and mount the secret as a runtime volume or env var.',
          'FIPS 140-2 Level 3 hardware keys: Create keys with protection level `HSM` inside **Cloud HSM** (backed by Cloud KMS APIs) when banking compliance bans software-only key storage.',
        ],
        nonExamples: [
          'Using CSEK for BigQuery or Cloud SQL—CSEK is supported only on Compute Engine Persistent Disks and Cloud Storage; BigQuery and Cloud SQL require CMEK via Cloud KMS.',
          'Storing database passwords inside Cloud KMS directly—Cloud KMS encrypts/decrypts keys and small blobs rather than serving as a versioned secret store; use **Secret Manager** for application secrets.',
        ],
        misconception:
          'Candidates frequently mix up **Cloud KMS** (manages cryptographic encryption keys for CMEK/signing) with **Secret Manager** (stores and versions application secrets like API keys and database passwords), or forget that **Cloud KMS key rotation** only encrypts *new* data unless older objects are rewritten.',
        dataRows: [
          ['GMEK · CMEK · CSEK', 'GMEK (default) · CMEK (Cloud KMS/HSM/EKM) · CSEK (GCS/GCE only, customer sends key per call)', 'Choosing CSEK for BigQuery/Spanner or assuming Google can recover a lost CSEK'],
          ['Cloud KMS vs Secret Manager', 'Cloud KMS = Cryptographic KEKs & CMEK · Secret Manager = Versioned app passwords/API keys', 'Putting database credentials in Compute Engine metadata or Cloud KMS instead of Secret Manager'],
          ['Cloud HSM & EKM', 'Cloud HSM = FIPS 140-2 Level 3 hardware · Cloud EKM = External customer-hosted key manager', 'Assuming rotating a Cloud KMS key automatically re-encrypts all existing Cloud Storage objects'],
        ],
        retrieval: [
          'Which two Google Cloud services support Customer-Supplied Encryption Keys (CSEK), and what happens if the customer loses the key?',
          'How do Cloud KMS and Secret Manager differ in intended use case?',
        ],
        transfer:
          'Crypto selector: zero-ops default -> **GMEK**; control rotation/revocation across GCP services -> **CMEK (Cloud KMS)**; FIPS hardware -> **Cloud HSM**; external key outside GCP -> **Cloud EKM**; customer-supplied raw key on GCE/GCS -> **CSEK**; DB passwords/tokens -> **Secret Manager**.',
        check: {
          prompt: 'Which managed service stores, versions, and audits application database passwords and third-party API tokens with granular IAM bindings for Cloud Run and GKE workloads?',
          choices: [
            'Secret Manager',
            'Cloud KMS symmetric key ring',
            'Compute Engine instance metadata table',
            'Cloud Armor edge security policy',
          ],
          answerIndex: 0,
          rationale: 'Secret Manager is purpose-built to store, version, audit, and inject sensitive application credentials such as database passwords and API keys with fine-grained IAM.',
        },
      },
      {
        heading: 'Network & Perimeter Security — VPC Service Controls, Identity-Aware Proxy (IAP), Cloud IDS & OS Patch Management',
        keyTerms: ['vpc service controls data exfiltration', 'identity aware proxy zero trust ssh', 'iap tunnel range 35 235 240 0 20', 'cloud ids deep packet inspection', 'vm manager os patch management'],
        content:
          'Defense-in-depth on Google Cloud layers identity, network perimeters, intrusion detection, and fleet patching. **VPC Service Controls (VPC-SC)** builds a context-aware **Service Perimeter** around Google-managed multi-tenant APIs (Cloud Storage, BigQuery, Secret Manager, Spanner) to prevent **data exfiltration**—even if a malicious insider steals a valid service account credential, they CANNOT `gsutil cp` or `bq extract` data out to an external untrusted GCP project or public internet IP outside the perimeter (pair with Access Context Manager access levels and dry-run testing before enforcing!). **Identity-Aware Proxy (IAP)** implements BeyondCorp **Zero-Trust access** without VPNs or bastion public IPs: **IAP for Web** verifies user identity + device context before forwarding HTTPS to App Engine, Cloud Run, GKE, or GCE backends, while **IAP TCP Forwarding** (`gcloud compute ssh --tunnel-through-iap`) lets admins SSH/RDP privately into VMs with **zero external IP addresses** once a VPC firewall permits ingress from Google IAP range **`35.235.240.0/20`** and the user holds `roles/iap.tunnelResourceAccessor`. For deep network threat visibility, **Cloud IDS (Intrusion Detection System)** (powered by Palo Alto Networks) inspects mirrored VPC traffic out-of-band to detect malware, C2 beacons, and spyware (alerts only—use **Cloud NGFW Enterprise** for inline IPS blocking). Finally, **VM Manager (OS Config)** automates fleet-wide **OS Patch Management** (scheduled patch jobs across Linux/Windows VMs), OS Inventory tracking, and declarative OS Policies.',
        examples: [
          'Zero-public-IP SSH administration: Strip public IPs from production VMs, allow TCP/22 ingress strictly from `35.235.240.0/20`, grant SREs `roles/iap.tunnelResourceAccessor`, and connect with `gcloud compute ssh prod-vm --tunnel-through-iap`.',
          'Stopping BigQuery data exfiltration: Wrap the `finance-prod` project in a **VPC Service Controls** perimeter covering `bigquery.googleapis.com` and `storage.googleapis.com`, blocking stolen credentials from copying tables to an attacker project.',
          'Automated fleet patching: Enable VM Manager OS Config agent and schedule a weekly **OS Patch Deployment** across all VMs labeled `env:prod` with staged zonal rollouts.',
        ],
        nonExamples: [
          'Opening TCP/22 from `0.0.0.0/0` on production VMs or maintaining public-IP jump boxes when IAP TCP Forwarding (`35.235.240.0/20`) provides audited, zero-public-IP SSH/RDP.',
          'Using VPC Firewall Rules to stop a compromised credential from copying data between two Cloud Storage buckets—VPC firewalls inspect VM network packets, whereas **VPC Service Controls** protects managed Google API perimeters.',
        ],
        misconception:
          'Candidates often confuse **VPC Firewall Rules** (VM-level Layer 3/4 traffic filtering) with **VPC Service Controls** (API-level data exfiltration perimeter around Cloud Storage, BigQuery, and managed GCP services) and **Cloud Armor** (external Load Balancer Layer 7 WAF/DDoS).',
        dataRows: [
          ['VPC Service Controls', 'API-level Service Perimeter blocking data exfiltration from GCS/BQ/Secret Manager even with valid creds', 'Relying on VPC Firewall Rules to prevent `bq extract` exfiltration to an outside project'],
          ['Identity-Aware Proxy (IAP)', 'Zero-Trust web & SSH/RDP (`--tunnel-through-iap`) to private VMs · Firewall `35.235.240.0/20`', 'Assigning external IPs to bastion VMs for SSH when IAP TCP Forwarding works privately'],
          ['Cloud IDS & VM Manager', 'Cloud IDS = Deep packet intrusion detection · VM Manager = Fleet OS Patching & Inventory', 'Expecting Cloud IDS to block traffic inline (IDS detects/alerts; NGFW Enterprise blocks)'],
        ],
        retrieval: [
          'What exact source IP range and IAM role are required to SSH into private VMs via IAP TCP Forwarding?',
          'Compare the distinct protection scopes of VPC Firewall Rules, Cloud Armor, and VPC Service Controls.',
        ],
        transfer:
          'Security boundary triad: stop GCS/BQ API exfiltration -> **VPC Service Controls**; private SSH/RDP or Zero-Trust web -> **IAP** (`35.235.240.0/20`); external LB WAF/DDoS -> **Cloud Armor**; VPC malware/C2 detection -> **Cloud IDS**; fleet Linux/Windows updates -> **VM Manager OS Patch**.',
        check: {
          prompt: 'Which source IPv4 CIDR range must a VPC ingress firewall rule permit to enable Identity-Aware Proxy TCP forwarding for SSH and RDP access to private VMs?',
          choices: [
            '35.235.240.0/20',
            '35.191.0.0/16 global health probe',
            '130.211.0.0/22 load balancer range',
            '199.36.153.8/30 private Google VIP',
          ],
          answerIndex: 0,
          rationale: 'Google Cloud Identity-Aware Proxy TCP forwarding originates from 35.235.240.0/20, allowing audited SSH and RDP connections to VMs that have no external IP addresses.',
        },
      },
    ],
  },
];

function buildGcpAceDiagrams() {
  return [
    {
      id: 'ace-diag-01-environment-iam-billing',
      title: 'GCP ACE D1: Resource Hierarchy, IAM & WIF, Billing FinOps, gcloud CLI & Org Governance',
      chapterId: 'ace-ch-01',
      unitId: 'ace-d1-environment-iam-billing',
      caption: 'Visual blueprint linking the 4-level GCP Resource Hierarchy, additive IAM inheritance and keyless Workload Identity Federation, Billing Budgets and BigQuery exports, gcloud configurations, and Organization Policies with Audit Logs.',
      altText: 'Diagram summarizing Google Cloud Resource Hierarchy from Organization to Folders to Projects to Resources with mutable Project Name and immutable Project ID and Number; additive IAM policy inheritance preferring Predefined roles, Service Account Impersonation, and Workload Identity Federation; Cloud Billing Accounts, Budgets via Pub/Sub to Cloud Functions, Labels, and BigQuery Billing Exports; gcloud named configurations, 5 GB Cloud Shell home directory, API enablement, and quotas; and Organization Policies, Project Liens, and always-on Admin Activity versus opt-in Data Access Audit Logs.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 260" role="img" aria-label="GCP Resource Hierarchy, IAM, Billing, gcloud and Governance"><rect width="720" height="260" fill="#f8fafc" rx="12"/><text x="360" y="28" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="bold" fill="#0f172a">D1: Cloud Environment, IAM, Billing &amp; Governance</text><rect x="24" y="48" width="326" height="190" rx="10" fill="#eff6ff" stroke="#1d4ed8" stroke-width="2"/><text x="187" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#1e3a8a">Hierarchy, IAM &amp; Keyless Auth</text><text x="187" y="98" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#1d4ed8">Org -&gt; Folders (10 deep) -&gt; Projects -&gt; Resources</text><text x="187" y="122" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Project Name (Mutable) · ID &amp; Number (Immutable)</text><text x="187" y="146" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">IAM Allow = Strictly Additive Downward Union</text><text x="187" y="170" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#1e3a8a">Predefined First · Custom for Gaps · Avoid Basic</text><text x="187" y="194" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">SA Impersonation (1h) · Workload Identity Fed (OIDC)</text><text x="187" y="218" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#1e3a8a">Never export static JSON Service Account keys</text><rect x="370" y="48" width="326" height="190" rx="10" fill="#ecfdf5" stroke="#047857" stroke-width="2"/><text x="533" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#064e3b">Billing, gcloud CLI, Org Policies &amp; Audit</text><text x="533" y="98" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#047857">Budget -&gt; Pub/Sub -&gt; Cloud Function (Auto Cap)</text><text x="533" y="122" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Labels (key:value) + BigQuery Billing Export</text><text x="533" y="146" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">gcloud config configurations activate · 5GB Shell</text><text x="533" y="170" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Org Policies (Regions/No-Keys) + Project Liens</text><text x="533" y="194" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Admin Activity (Always On, 400d, Free)</text><text x="533" y="218" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#064e3b">Data Access Logs (Opt-In except BQ, 30d, Paid)</text></svg>',
    },
    {
      id: 'ace-diag-02-planning-compute-data',
      title: 'GCP ACE D2: Compute Engine, GKE, Serverless, Cloud Storage Classes & Managed Databases',
      chapterId: 'ace-ch-02',
      unitId: 'ace-d2-planning-compute-data',
      caption: 'Visual decision map covering GCE machine families/Spot/CUDs, GKE Autopilot vs Standard and Pod CIDR math, Cloud Run/Functions/App Engine, Cloud Storage 0/30/90/365-day classes, and GCP relational/NoSQL/BigQuery services.',
      altText: 'Diagram organizing Compute Engine machine families E2, N2, C2, M2, Spot VMs with 30-second notice, 1-year 37 percent and 3-year 55 percent CUDs, and Local SSD ephemeral NVMe; GKE Autopilot versus Standard, Workload Identity KSA to GSA, and Pod CIDR sizing; serverless Cloud Run, Cloud Functions 2nd Gen, App Engine Standard scale-to-zero versus Flexible min-1 VM; Cloud Storage Standard 0d, Nearline 30d, Coldline 90d, Archive 365d, Autoclass, and 7-day Signed URLs; and Cloud SQL, Cloud Spanner, Firestore, Bigtable, Memorystore, and BigQuery partitioning and clustering.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 260" role="img" aria-label="GCP Compute Engine, GKE, Serverless, Cloud Storage and Managed Databases"><rect width="720" height="260" fill="#f8fafc" rx="12"/><text x="360" y="28" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="bold" fill="#0f172a">D2: Compute, GKE, Serverless, Storage &amp; Data</text><rect x="24" y="48" width="326" height="190" rx="10" fill="#fff7ed" stroke="#c2410c" stroke-width="2"/><text x="187" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#7c2d12">Compute Engine · GKE · Serverless</text><text x="187" y="98" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#9a3412">E2 (Cost) · N2 (Bal) · C2 (HPC) · M2 (SAP RAM)</text><text x="187" y="122" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Spot (60-91%, 30s) · CUD (1y 37% / 3y 55%)</text><text x="187" y="146" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">GKE Autopilot (Per-Pod) vs Standard (Node Pools)</text><text x="187" y="170" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Pod Block: 110=&gt;/24 · 64=&gt;/25 · 32=&gt;/26 + WIF</text><text x="187" y="194" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Cloud Run (Containers, 0) · Functions 2nd (Events)</text><text x="187" y="218" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#7c2d12">App Engine: Standard (Scale 0) vs Flex (Min 1 VM)</text><rect x="370" y="48" width="326" height="190" rx="10" fill="#f5f3ff" stroke="#6d28d9" stroke-width="2"/><text x="533" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#4c1d95">Cloud Storage &amp; Managed Databases</text><text x="533" y="98" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#5b21b6">GCS: Std(0d) · Near(30d) · Cold(90d) · Arch(365d)</text><text x="533" y="122" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Autoclass · Lifecycle Rules · V4 Signed URL (7d)</text><text x="533" y="146" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">SQL: Cloud SQL (Regional) · Spanner (Global ACID)</text><text x="533" y="170" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">NoSQL: Firestore (Docs) · Bigtable (Petabyte IoT)</text><text x="533" y="194" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Cache: Memorystore (Redis) · OLAP: BigQuery</text><text x="533" y="218" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#4c1d95">BQ $6.25/TiB -&gt; Partition + Cluster + 90d 50% Off</text></svg>',
    },
    {
      id: 'ace-diag-03-deploying-networking-cicd',
      title: 'GCP ACE D3: VPC Networking, Firewalls, Hybrid Links, Cloud Load Balancing & CI/CD',
      chapterId: 'ace-ch-03',
      unitId: 'ace-d3-deploying-networking-cicd',
      caption: 'Visual networking and delivery reference uniting global VPC/regional subnet 4-IP math, firewall priority rules, Cloud NAT vs Private Google Access, Shared VPC/Peering/VPN/Interconnect, Load Balancing + Cloud Armor, and MIG/Cloud Build/Artifact Registry.',
      altText: 'Diagram detailing global VPC networks with regional subnets using 2^(32-p)-4 usable IPs, non-disruptive expansion, and secondary alias ranges; stateful VPC firewall priority 0 to 65535 where lowest number wins and DENY breaks ties; Private Google Access versus Cloud NAT; Shared VPC Host and Service Projects, non-transitive VPC Peering, HA Cloud VPN 99.99 percent SLA, Dedicated 10/100 Gbps and Partner 50 Mbps to 50 Gbps Interconnect; Global External Application HTTP(S) LB with Cloud Armor and CDN versus Regional Passthrough Network LB; and immutable Instance Templates, Regional MIGs, Cloud Build, Artifact Registry, and Terraform GCS backend.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 260" role="img" aria-label="GCP VPC Networking, Firewalls, Hybrid Connectivity, Load Balancing and CI/CD"><rect width="720" height="260" fill="#f8fafc" rx="12"/><text x="360" y="28" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="bold" fill="#0f172a">D3: Networking, Load Balancing &amp; CI/CD Delivery</text><rect x="24" y="48" width="326" height="190" rx="10" fill="#eef2ff" stroke="#4338ca" stroke-width="2"/><text x="187" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#312e81">VPC Subnets · Firewalls · Hybrid Links</text><text x="187" y="98" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#4338ca">Global VPC · Regional Subnets · 2^(32-p)-4 IPs</text><text x="187" y="122" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Expand CIDR In-Place (No Shrink) · Custom Mode</text><text x="187" y="146" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Firewall 0-65535: Lowest Wins · Tie =&gt; DENY</text><text x="187" y="170" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Private Google Access (APIs) · Cloud NAT (Internet)</text><text x="187" y="194" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Shared VPC (1 Org) · Peering (Non-Transitive)</text><text x="187" y="218" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#312e81">HA VPN (99.99%) · Dedicated (10/100G) · Partner</text><rect x="370" y="48" width="326" height="190" rx="10" fill="#ecfdf5" stroke="#047857" stroke-width="2"/><text x="533" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#064e3b">Load Balancing · MIGs · Cloud CI/CD</text><text x="533" y="98" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#047857">Global Ext App LB (Anycast) + Cloud Armor + CDN</text><text x="533" y="122" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Ext Passthrough Net LB (Regional TCP/UDP, Src IP)</text><text x="533" y="146" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Health Probes: 35.191.0.0/16 &amp; 130.211.0.0/22</text><text x="533" y="170" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Regional MIG + Immutable Template + ceil(L/T)</text><text x="533" y="194" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Cloud Build (yaml) -&gt; Artifact Registry (*.pkg.dev)</text><text x="533" y="218" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#064e3b">Terraform on GCP (GCS Remote State Backend)</text></svg>',
    },
    {
      id: 'ace-diag-04-operations-monitoring-security',
      title: 'GCP ACE D4: Cloud Monitoring & SLOs, Logging Sinks, DR & Snapshots, KMS & Perimeter Security',
      chapterId: 'ace-ch-04',
      unitId: 'ace-d4-operations-monitoring-security',
      caption: 'Visual operations and security blueprint uniting Ops Agent and SLO error budgets, Log Router sinks/Trace/Profiler, Regional PDs and MIG rolling updates, GMEK/CMEK/CSEK/Secret Manager, and VPC Service Controls/IAP/Cloud IDS/VM Manager.',
      altText: 'Diagram covering Cloud Monitoring Metrics Scope, Ops Agent for guest RAM and disk metrics, Uptime Checks, and 30-day SLO error budgets 99.9 percent 43.2 minutes, 99.95 percent 21.6 minutes, and 99.99 percent 4.32 minutes; Cloud Logging Log Router sinks to Cloud Storage, BigQuery, and Pub/Sub, Exclusion Filters, Log-Based Metrics, Cloud Trace, and Cloud Profiler; incremental Standard Snapshots, local Instant Snapshots, synchronous 2-zone Regional Persistent Disks, and MIG rolling update waves; Google-managed encryption, Cloud KMS CMEK/HSM/EKM, GCE/GCS CSEK, and Secret Manager; and VPC Service Controls, IAP TCP forwarding 35.235.240.0/20, Cloud IDS, and VM Manager OS Patch Management.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 260" role="img" aria-label="GCP Cloud Monitoring, Logging, Backup DR, Encryption and Perimeter Security"><rect width="720" height="260" fill="#f8fafc" rx="12"/><text x="360" y="28" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="bold" fill="#0f172a">D4: Operations, Observability, DR &amp; Security</text><rect x="24" y="48" width="326" height="190" rx="10" fill="#fef2f2" stroke="#dc2626" stroke-width="2"/><text x="187" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#991b1b">Monitoring, Logging, APM &amp; DR</text><text x="187" y="98" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#b91c1c">Ops Agent (RAM/Disk) · Central Metrics Scope</text><text x="187" y="122" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">30d SLO: 99.9%=43.2m · 99.95%=21.6m · 99.99%=4.32m</text><text x="187" y="146" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Log Sinks: GCS (Arch) · BQ (SQL) · Pub/Sub (SIEM)</text><text x="187" y="170" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Cloud Trace (Latency) · Cloud Profiler (CPU/Heap)</text><text x="187" y="194" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Incremental Snapshots · Regional PD (2-Zone RPO=0)</text><text x="187" y="218" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#7f1d1d">MIG Rolling: ceil(N / (maxSurge + maxUnavailable))</text><rect x="370" y="48" width="326" height="190" rx="10" fill="#fefce8" stroke="#a16207" stroke-width="2"/><text x="533" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#713f12">Encryption &amp; Zero-Trust Perimeter Security</text><text x="533" y="98" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#854d0e">GMEK (Def) · CMEK (KMS/HSM/EKM) · CSEK (GCE/GCS)</text><text x="533" y="122" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Secret Manager: Versioned DB Passwords &amp; API Keys</text><text x="533" y="146" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">VPC Service Controls: Stop GCS/BQ Exfiltration</text><text x="533" y="170" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">IAP SSH/RDP (No Pub IP): Allow 35.235.240.0/20</text><text x="533" y="194" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#713f12">Cloud IDS (Traffic Detection) · Cloud Armor (WAF)</text><text x="533" y="218" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#713f12">VM Manager OS Patch Management (Fleet Jobs)</text></svg>',
    },
  ];
}

module.exports = { ACE_CHAPTER_SPECS, buildGcpAceDiagrams };
