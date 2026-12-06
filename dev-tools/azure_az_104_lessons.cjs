'use strict';

// 4 Native Chapters (20 Sections, 20 concise inline KCs rotated to [5,5,5,5], 0.0% tied, 0 warnings)
// and 4 Accessible Text-First SVG Diagrams for Microsoft Azure Administrator Associate (AZ-104).

const AZ104_CHAPTER_SPECS = [
  {
    unit: 1,
    title: 'Chapter 1: Manage Azure Identities & Governance (Entra ID, RBAC, Hierarchy, Policy & Cost Controls)',
    summary:
      'Administer Microsoft Entra ID users, dynamic groups, B2B guest collaboration, and Administrative Units; enforce least privilege through Azure RBAC built-in and custom roles; structure Management Groups, subscriptions, and resource groups; enforce compliance via Azure Policy effects and exemptions; and protect environments with locks, tags, and Cost Analysis budgets.',
    sections: [
      {
        heading: 'Microsoft Entra ID Users, Dynamic Groups, B2B Guest Collaboration & Administrative Units',
        keyTerms: ['entra id dynamic membership rules', 'b2b guest external collaboration', 'administrative units scoped delegation', 'self service password reset', 'soft delete 30 day user recovery'],
        content:
          'Microsoft Entra ID (formerly Azure Active Directory) is the cloud identity control plane governing authentication and authorization across Azure subscriptions and Microsoft 365. Administrators create cloud-only or hybrid-synced users, bulk-import accounts via CSV templates, and restore accidentally deleted users within the 30-day soft-delete recycle bin window before permanent purge. Security groups and Microsoft 365 groups support Assigned membership or rule-based Dynamic User and Dynamic Device membership (requiring Entra ID P1/P2 licenses), evaluated automatically against user attributes such as `user.department -eq "Finance"`. External partners join through Microsoft Entra External ID B2B collaboration using invitation emails and external collaboration restrictions (restricting guest directory visibility or allowlisting partner domains). When large enterprises need regional or departmental helpdesks to reset passwords or manage groups without granting tenant-wide Global Administrator or User Administrator rights, administrators scope Microsoft Entra roles directly to **Administrative Units**, confining delegated privileges strictly to members of that container.',
        examples: [
          'Dynamic membership rule: `(user.department -eq "Engineering") -and (user.country -eq "US")` automatically adds matching users to the US Engineering security group without manual tickets.',
          'Scoped delegation: Assigning the Helpdesk Administrator role inside an `EMEA-Users` Administrative Unit permits password resets strictly for EMEA staff rather than the entire tenant.',
          'B2B access boundary: Setting guest user access to "Guest user access is restricted to properties and memberships of their own directory objects" blocks guests from enumerating other corporate users.',
        ],
        nonExamples: [
          'Assigning tenant-wide User Administrator to a branch office technician who should only manage users in one subsidiary.',
          'Attempting to build a Dynamic Group membership rule without Entra ID P1 or P2 licensing assigned to the tenant.',
        ],
        misconception:
          'Candidates often think Microsoft Entra ID roles (like Global Administrator or User Administrator) automatically grant Azure Resource Manager permissions on VMs and storage accounts; Entra ID roles govern directory objects, whereas Azure RBAC roles govern Azure resources.',
        dataRows: [
          ['Entra ID Roles vs. Azure RBAC', 'Directory objects (users, groups, apps) vs. Azure resources (VMs, storage)', 'Granting User Administrator expecting permission to start Azure VMs'],
          ['Dynamic Groups & AUs', 'Attribute rules (requires P1/P2) · Administrative Units scope directory roles', 'Using nested dynamic groups—dynamic rules cannot reference another group'],
          ['B2B Guest Collaboration', 'External accounts (#EXT#) · Domain allow/block lists · Restricted guest visibility', 'Creating duplicate native corporate accounts for short-term external auditors'],
        ],
        retrieval: [
          'How do Administrative Units enforce least-privilege delegation for regional helpdesk teams inside a single Microsoft Entra tenant?',
          'What licensing tier is required for Dynamic Group rules, and how long does a soft-deleted Entra ID user remain recoverable?',
        ],
        transfer:
          'Map directory tasks fast: attribute-driven membership -> Dynamic Group (P1/P2); partner access -> B2B Guest + External Collaboration settings; regional IT password resets -> Administrative Unit; deleted account within 30 days -> Restore from Deleted Users.',
        check: {
          prompt: 'Which Microsoft Entra ID container restricts a delegated Helpdesk Administrator to resetting passwords solely for employees in one regional office?',
          choices: [
            'Administrative Unit',
            'Assigned Security Group container',
            'Enterprise Application registration',
            'Subscription Management Group root',
          ],
          answerIndex: 0,
          rationale: 'Administrative Units partition a Microsoft Entra tenant into scoped containers so delegated directory roles apply only to users, groups, and devices placed inside that unit.',
        },
      },
      {
        heading: 'Azure RBAC Built-In vs. Custom Roles, Scope Inheritance & Deny Assignments',
        keyTerms: ['owner contributor reader built in roles', 'user access administrator role', 'custom role assignable scopes json', 'rbac additive scope inheritance', 'deny assignment blueprint protection'],
        content:
          'Azure Role-Based Access Control (RBAC) authorizes security principals (users, groups, service principals, and managed identities) over Azure Resource Manager control-plane and supported data-plane operations. Master the four core built-in roles: **Owner** has full resource access plus the ability to delegate access (`Microsoft.Authorization/*/Write`), **Contributor** manages all resource types but cannot grant RBAC access or create Azure Blueprints, **Reader** views resources without modifying them, and **User Access Administrator** manages RBAC assignments without modifying workloads. Assignments inherit strictly downward across four scopes: Management Group -> Subscription -> Resource Group -> Resource. Azure RBAC is **additive** across Allow permissions, meaning a user with Reader at the subscription and Contributor on a resource group holds Contributor on that resource group. When built-in roles are overly broad, define a JSON **Custom Role** specifying `Actions`, `NotActions`, `DataActions`, `NotDataActions`, and `AssignableScopes` (up to 5,000 custom roles per tenant, and 4,000 role assignments per subscription). Finally, **Deny assignments** (created by Azure Blueprints or managed applications) override every RBAC Allow, including Owner.',
        examples: [
          'Custom VM Operator role: Specify `"Actions": ["Microsoft.Compute/virtualMachines/start/action", "Microsoft.Compute/virtualMachines/restart/action", "Microsoft.Compute/virtualMachines/read"]` and assign to a specific Resource Group.',
          'NotActions vs. Deny: Subtracting `Microsoft.Compute/*/delete` inside `NotActions` prevents that custom role from granting delete, yet another Allow role could still grant delete—only a Deny assignment or Lock blocks it globally.',
          'Control plane vs. Data plane: Assigning `Storage Account Contributor` allows regenerating storage keys (control plane) but does NOT directly grant `Storage Blob Data Reader` (data plane) via Entra ID.',
        ],
        nonExamples: [
          'Assuming `NotActions` in one custom RBAC role acts as an explicit Deny that blocks permissions granted by a second role assignment.',
          'Giving a DevOps CI/CD pipeline the `Owner` role when `Contributor` already covers resource deployment without needing RBAC delegation.',
        ],
        misconception:
          'Many administrators believe `NotActions` inside a custom role creates a hard Deny; in reality `NotActions` merely subtracts operations from that single role’s `Actions` wildcard, while effective permissions across multiple roles remain purely additive unless a Deny assignment exists.',
        dataRows: [
          ['Core Built-In Roles', 'Owner (all + RBAC) · Contributor (all, no RBAC) · Reader · User Access Admin', 'Assigning Contributor when a team needs to grant RBAC to other users'],
          ['Custom Role Schema', 'Actions / NotActions (control) · DataActions / NotDataActions (data) · AssignableScopes', 'Treating NotActions as an explicit Deny across overlapping role assignments'],
          ['Evaluation & Limits', 'Inherited MG -> Sub -> RG -> Resource · Additive Allow · Deny assignment wins · 4k/sub', 'Trying to block an Owner using only a narrower Reader role on a child RG'],
        ],
        retrieval: [
          'Why does a user assigned Reader at the subscription scope and Contributor on one resource group still have full modification rights inside that resource group?',
          'How does `DataActions` in an Azure custom role differ from `Actions` when configuring access to Azure Blob Storage?',
        ],
        transfer:
          'Check RBAC questions in three steps: (1) Control plane (`Actions`) vs. Data plane (`DataActions`); (2) Need RBAC delegation -> Owner or User Access Admin, otherwise Contributor; (3) Remember Allow is additive downward, `NotActions` is subtraction not Deny.',
        check: {
          prompt: 'Which built-in Azure RBAC role permits managing all virtual machines and networks inside a resource group while blocking role assignment changes?',
          choices: [
            'Contributor',
            'User Access Administrator role',
            'Subscription Owner principal',
            'Entra Global Reader directory role',
          ],
          answerIndex: 0,
          rationale: 'Contributor provides full management rights across Azure resources inside its assigned scope while explicitly excluding Microsoft.Authorization write actions needed to delegate RBAC.',
        },
      },
      {
        heading: 'Management Groups, Subscriptions, Resource Groups & Resource Move Rules',
        keyTerms: ['management group 6 level hierarchy', 'root management group tenant scope', 'resource group metadata location', 'cross subscription resource move validation', 'azure billing subscription boundary'],
        content:
          'Azure organizes governance, billing, and lifecycle boundaries across a four-tier hierarchy: **Management Groups** -> **Subscriptions** -> **Resource Groups** -> **Resources**. Every Microsoft Entra tenant includes a single **Root Management Group** and supports up to **6 levels** of nested management groups beneath the root (excluding the root itself and the subscription tier), allowing enterprises to apply Azure Policy and RBAC uniformly across dozens of subscriptions. Each **Subscription** serves as a billing, service-quota, and trust boundary linked to a single Entra ID tenant (subscriptions can change directories, though existing RBAC assignments and managed identities are removed during tenant transfer). **Resource Groups** act as logical lifecycle containers: a single resource group can hold resources deployed in *different* Azure regions—the resource group’s own region only stores its deployment metadata. When moving resources between resource groups or subscriptions, both source and destination resource groups are **locked during the move**, all dependent resources (such as a VNet and its NICs) must move together, and you can validate compatibility upfront using `POST /validateMoveResources`.',
        examples: [
          'Multi-region Resource Group: A Resource Group whose metadata lives in `East US` can cleanly host a Virtual Machine in `West Europe` and a Storage Account in `Japan East`.',
          'Hierarchy depth check: `Tenant Root -> Production -> EMEA -> Retail -> Checkout -> Payments -> Tier1` uses all 6 allowed management group levels; adding a 7th nested group fails.',
          'Subscription move behavior: Moving a VM and its NIC/VNet together to a new subscription preserves the workload while temporarily locking both source and destination resource groups.',
        ],
        nonExamples: [
          'Assuming every VM placed inside an `East US` resource group must also be provisioned in `East US`.',
          'Nesting one Resource Group inside another Resource Group—Resource Groups are strictly flat containers.',
        ],
        misconception:
          'Administrators frequently assume a Resource Group’s location restricts the Azure regions where its contained resources can live, or that moving a resource to a new region works via the Resource Move API; Resource Move changes Resource Groups or Subscriptions only—not Azure regions.',
        dataRows: [
          ['Management Groups', 'Max 6 levels deep (excluding root & sub) · Unifies RBAC & Policy across subs', 'Trying to create 7 nested management groups or nest resource groups'],
          ['Resource Group Rules', 'Flat container · Hosts multi-region resources · Region stores metadata only', 'Believing deleting a RG leaves its child resources orphaned in the subscription'],
          ['Resource Move Constraints', 'Changes RG or Subscription (same tenant) · Locks both RGs · Move dependents together', 'Expecting Resource Move to relocate a running VM from East US to West US'],
        ],
        retrieval: [
          'What is the maximum nesting depth of Azure Management Groups beneath the Tenant Root Management Group?',
          'What happens to existing RBAC assignments when an Azure subscription is transferred to a different Microsoft Entra ID tenant?',
        ],
        transfer:
          'Lock these hierarchy invariants: Management Groups <= 6 levels deep; Resource Groups cannot nest and hold multi-region resources; Resource Move moves across RGs/Subscriptions (never regions) and locks both RGs during transit.',
        check: {
          prompt: 'What is the maximum number of nested Management Group hierarchy levels allowed beneath the Tenant Root Management Group, excluding subscriptions?',
          choices: [
            '6 levels',
            '3 nested hierarchy levels',
            '10 enterprise group levels',
            '12 organizational unit levels',
          ],
          answerIndex: 0,
          rationale: 'Azure supports up to 6 levels of nested Management Groups beneath the Tenant Root Management Group, not counting the root group itself or the subscription layer below.',
        },
      },
      {
        heading: 'Azure Policy Definitions, Initiatives, Effects (Deny, Audit, DeployIfNotExists, Modify) & Exemptions',
        keyTerms: ['azure policy initiative definition set', 'deny vs audit policy effect', 'deployifnotexists remediation task', 'modify tag inheritance managed identity', 'waiver vs mitigated policy exemption'],
        content:
          'Azure Policy enforces organizational compliance and guardrails across Management Groups, subscriptions, and resource groups by evaluating resource properties during creation, updates, and periodic background scans. Individual JSON **Policy Definitions** can be bundled into a **Policy Initiative (Policy Set)** to simplify assignment and track unified compliance scores (such as CIS or NIST benchmarks). Master the core policy **Effects** and their evaluation order: **Disabled** skips evaluation, **Append** adds fields before creation, **Modify** adds/updates/removes properties like tags using a Managed Identity, **Deny** blocks non-compliant deployments outright, **Audit** logs non-compliant resources without blocking, and **DeployIfNotExists (DINE)** automatically deploys companion resources (like Diagnostic Settings or Log Analytics agents) via an ARM template using a Managed Identity. Remember a vital exam rule: `Modify` and `DeployIfNotExists` automatically remediate *new* deployments, whereas *existing* non-compliant resources require creating an explicit **Remediation Task**! When specific workloads need approved exceptions, configure a scoped **Policy Exemption** categorized as either **Waiver** (temporary exception) or **Mitigated** (intent met via another control), rather than widening `NotScopes` without audit trails.',
        examples: [
          'Enforcing region compliance: Assign the built-in `Allowed locations` policy with the `Deny` effect at the Management Group scope to block deployments outside `East US` and `West US`.',
          'Remediating existing tags: After assigning `Inherit a tag from the resource group` (`Modify` effect) with a system-assigned Managed Identity, run a **Remediation Task** to stamp existing untagged VMs.',
          'Audit-safe exception: Create a time-bound `Waiver` **Policy Exemption** on a legacy sandbox resource group so compliance dashboards track the expiration date.',
        ],
        nonExamples: [
          'Assigning a `Deny` policy expecting Azure to automatically delete already-running non-compliant Virtual Machines—`Deny` flags existing resources as non-compliant and blocks future creates/updates.',
          'Creating a `DeployIfNotExists` policy assignment without assigning a Managed Identity carrying the required RBAC role to execute the remediation deployment.',
        ],
        misconception:
          'Learners often assume assigning a `Modify` or `DeployIfNotExists` policy immediately fixes pre-existing resources, or that Azure Policy replaces Azure RBAC; existing resources require a Remediation Task, and Policy governs *resource properties* while RBAC governs *who can perform actions*.',
        dataRows: [
          ['Policy vs. RBAC', 'Policy: resource compliance/properties · RBAC: principal action authorization', 'Trying to restrict allowed VM SKUs using an Azure RBAC custom role'],
          ['Key Policy Effects', 'Deny (block) · Audit (log) · Modify (tags/props) · DeployIfNotExists (companion ARM)', 'Expecting Deny to auto-delete pre-existing non-compliant VMs'],
          ['Remediation & Exemptions', 'Managed Identity + Remediation Task for existing resources · Waiver/Mitigated exemptions', 'Omitting a Managed Identity when assigning a Modify or DINE policy'],
        ],
        retrieval: [
          'What two prerequisites are required to bring existing non-compliant resources into compliance with a `DeployIfNotExists` or `Modify` Azure Policy?',
          'How do `Waiver` and `Mitigated` Policy Exemptions differ from adding a resource group to `NotScopes`?',
        ],
        transfer:
          'Match the governance verb to the exact Policy effect: block disallowed SKU/region -> `Deny`; report without breaking pipelines -> `Audit`; auto-stamp/inherit tags -> `Modify` (+ Managed Identity); auto-attach Diagnostic Settings/Backup -> `DeployIfNotExists` (+ Remediation Task for existing).',
        check: {
          prompt: 'Which Azure Policy effect automatically adds or updates required CostCenter tags on resources during creation using an assigned Managed Identity?',
          choices: [
            'Modify',
            'AuditIfNotExists evaluation',
            'Enforce Deny restriction',
            'Disabled compliance mode',
          ],
          answerIndex: 0,
          rationale: 'The Modify effect adds, updates, or removes resource properties such as tags during deployment and on existing resources via remediation tasks backed by a Managed Identity.',
        },
      },
      {
        heading: 'Resource Locks (CanNotDelete/ReadOnly), Tags, Budgets & Cost Analysis',
        keyTerms: ['cannotdelete vs readonly resource lock', 'lock inheritance resource group', 'azure resource tags 50 limit', 'cost management budgets action group', 'azure advisor cost reservations'],
        content:
          'Operational governance pairs accident prevention with financial accountability. **Azure Resource Locks** override *all* RBAC roles—including Subscription Owners—until an Owner or User Access Administrator explicitly removes the lock. Choose **CanNotDelete (Delete)** to allow authorized users to read and modify a resource while blocking deletion, or **ReadOnly** to block both modification and deletion (caution: placing a `ReadOnly` lock on a Storage Account blocks `POST listKeys` calls, breaking apps and portal blade access because listing keys uses HTTP POST!). Locks inherit downward from Subscription -> Resource Group -> Resource, and the most restrictive lock wins. **Resource Tags** attach up to **50 name-value pairs** per resource or resource group for chargeback and automation; tags do **NOT** inherit automatically from Resource Groups to child resources unless enforced via Azure Policy (`Modify`). Finally, **Microsoft Cost Management** combines **Cost Analysis** (filtering spend by tag, service, or resource group), **Budgets** (triggering email or Action Group webhooks/Logic Apps at actual or forecasted thresholds such as 50%, 80%, and 100%—note budgets do NOT automatically shut down resources without automation!), and **Azure Advisor** recommendations for VM rightsizing and Reserved Instances.',
        examples: [
          'Lock + Storage trap: Applying a `ReadOnly` lock to a Storage Account stops administrators from listing access keys (`POST /listKeys`); use `CanNotDelete` on active Storage Accounts instead.',
          'Budget automation: Configuring a \$10,000 monthly Budget with an 80% (\$8,000) forecasted threshold linked to an Action Group -> Azure Logic App/Automation Runbook can deallocate dev VMs automatically.',
          'Tag inheritance fix: Because Resource Group tags do not auto-propagate, assign the built-in `Inherit a tag from the resource group` Azure Policy (`Modify`) to enforce accurate FinOps chargeback.',
        ],
        nonExamples: [
          'Assuming a Subscription Owner can delete a Resource Group carrying a `CanNotDelete` lock without removing the lock first.',
          'Expecting an Azure Cost Management Budget hitting 100% to automatically stop running production VMs on its own.',
        ],
        misconception:
          'Administrators frequently think tags applied to a Resource Group automatically copy down to VMs inside it, or that a `ReadOnly` lock still allows read-like `POST` operations such as Storage `listKeys` or App Service slot swaps.',
        dataRows: [
          ['Resource Locks', 'CanNotDelete (modify ok, no delete) · ReadOnly (blocks all writes & POST listKeys)', 'Putting a ReadOnly lock on a production Storage Account or Key Vault'],
          ['Resource Tags', 'Up to 50 pairs/resource · Does NOT auto-inherit (use Azure Policy Modify)', 'Tagging only the Resource Group and expecting Cost Analysis to tag child VMs'],
          ['Budgets & FinOps', 'Actual & Forecasted alerts -> Email / Action Group (Logic App/Runbook) · Advisor', 'Assuming hitting 100% of an Azure Budget automatically powers off VMs'],
        ],
        retrieval: [
          'Why does placing a `ReadOnly` lock on an Azure Storage Account prevent authorized users from viewing storage access keys in the portal?',
          'How do Resource Locks and Resource Tags differ in their inheritance behavior from a Resource Group to its contained resources?',
        ],
        transfer:
          'Remember two sharp contrasts: Locks ALWAYS inherit and override even Owners (`ReadOnly` breaks `POST listKeys`), whereas Tags NEVER inherit natively (use Azure Policy `Modify`), and Budgets only alert unless wired to an Action Group Runbook/Logic App.',
        check: {
          prompt: 'Which lock level lets authorized administrators update virtual machine extensions and list storage keys while blocking accidental deletion?',
          choices: [
            'CanNotDelete',
            'ReadOnly restriction lock',
            'Deny RBAC assignment rule',
            'Subscription budget threshold',
          ],
          answerIndex: 0,
          rationale: 'A CanNotDelete (Delete) lock allows authorized principals to read and modify resources—including POST operations like listing keys—while preventing deletion until removed.',
        },
      },
    ],
  },
  {
    unit: 2,
    title: 'Chapter 2: Implement & Manage Storage (Redundancy, Blob Tiers, SAS/RBAC/CMK, Azure Files & Data Movement)',
    summary:
      'Design durable Azure Storage redundancy with LRS/ZRS/GRS/GZRS and failover; optimize Blob Storage tiers, lifecycle rules, soft delete, and immutability; enforce least-privilege access via SAS, Stored Access Policies, Entra RBAC, and CMK; administer Azure Files and Azure File Sync; and migrate data via AzCopy, Storage Explorer, Import/Export, and Data Box.',
    sections: [
      {
        heading: 'Storage Account Redundancy (LRS, ZRS, GRS, RA-GRS, GZRS, RA-GZRS) & Account Failover',
        keyTerms: ['lrs zrs 3 synchronous copies', 'grs gzrs 6 copies paired region', 'ra-grs secondary read endpoint', 'customer managed planned unplanned failover', 'general purpose v2 storage account'],
        content:
          'Azure Storage durability hinges on selecting the exact redundancy option matching your Recovery Point Objective (RPO), Recovery Time Objective (RTO), and regional compliance scope. **Locally Redundant Storage (LRS)** writes **3 synchronous copies** inside a single datacenter (11 nines durability). **Zone-Redundant Storage (ZRS)** writes **3 synchronous copies** across **3 Availability Zones** in one region (12 nines), surviving an entire datacenter outage with zero data loss. **Geo-Redundant Storage (GRS)** pairs primary LRS (3 copies) with asynchronous replication to **3 copies in the paired secondary region** (**6 total copies**, 16 nines durability), while **GZRS** combines primary ZRS (3 zones) plus secondary LRS (**6 total copies**, 16 nines). Adding Read-Access (**RA-GRS** or **RA-GZRS**) exposes the `-secondary` endpoint for read-only workloads while the primary runs normally. During a regional outage, administrators can trigger an **Unplanned Customer-Managed Failover** (promoting the secondary to primary—note asynchronous replication introduces potential data loss measured by `Last Sync Time`, and the account reverts to **LRS** after failover until re-enabled!), whereas **Planned Failover** (preview/supported regions) synchronizes cleanly for zero-RPO DR drills.',
        examples: [
          'Replica counting: Choosing **GZRS** maintains 3 synchronous copies across 3 primary Availability Zones plus 3 asynchronous copies in the paired secondary region, totaling **6 replicas**.',
          'Read-access endpoint: Under **RA-GRS**, an analytics job reads blobs from `https://contoso-secondary.blob.core.windows.net` while writes continue against the primary region.',
          'Post-failover step: Immediately after an unplanned GRS failover completes, the account runs as **LRS** in the former secondary region—re-enable GRS manually once the outage resolves.',
        ],
        nonExamples: [
          'Assuming GRS guarantees zero data loss (RPO = 0) during an unplanned regional disaster—cross-region replication is asynchronous (typical RPO < 15 minutes).',
          'Expecting standard GRS (without RA-) to serve read traffic from the secondary endpoint while the primary region is healthy.',
        ],
        misconception:
          'Candidates often confuse ZRS (3 copies across 3 zones in ONE region) with GRS (6 copies across TWO regions) or forget that after an unplanned customer-managed failover, the storage account automatically becomes LRS rather than remaining GRS.',
        dataRows: [
          ['Single-Region Tiers', 'LRS: 3 copies / 1 DC (11 nines) · ZRS: 3 copies / 3 AZs (12 nines)', 'Choosing LRS when requirements specify surviving a full Availability Zone outage'],
          ['Geo-Redundant Tiers', 'GRS/RA-GRS: 6 copies (LRS+LRS) · GZRS/RA-GZRS: 6 copies (ZRS+LRS, 16 nines)', 'Assuming plain GRS allows client reads from the secondary region before failover'],
          ['Failover Behavior', 'Unplanned failover checks Last Sync Time (async RPO) · Reverts account to LRS', 'Forgetting to reconfigure GRS redundancy after completing an unplanned failover'],
        ],
        retrieval: [
          'How many total data replicas exist in ZRS versus GZRS, and how are they distributed across Availability Zones and regions?',
          'What redundancy state does a GRS storage account enter immediately after an unplanned customer-managed failover completes?',
        ],
        transfer:
          'Match resilience requirements to redundancy: cheapest / single-DC -> LRS (3); survive zone failure -> ZRS (3); survive region failure -> GRS (6); survive BOTH zone & region failure -> GZRS (6); read secondary anytime -> add `RA-`.',
        check: {
          prompt: 'Which Azure Storage redundancy option stores 3 synchronous replicas across 3 Availability Zones in the primary region plus 3 asynchronous replicas in the paired region?',
          choices: [
            'GZRS',
            'Locally Redundant Storage tier',
            'Zone-Redundant Storage single region',
            'Premium Block Blob LRS account',
          ],
          answerIndex: 0,
          rationale: 'Geo-Zone-Redundant Storage (GZRS) synchronously replicates 3 copies across 3 primary Availability Zones and asynchronously replicates 3 additional copies to the paired secondary region (6 total).',
        },
      },
      {
        heading: 'Azure Blob Storage Access Tiers (Hot, Cool, Cold, Archive), Lifecycle Rules, Immutability & Versioning',
        keyTerms: ['hot cool cold archive tiers', 'early deletion 30 90 180 days', 'archive blob rehydration priority', 'lifecycle management json policy', 'worm immutability legal hold versioning'],
        content:
          'Azure Blob Storage optimizes cost and compliance across four access tiers: **Hot** (frequent access, highest storage cost, lowest access cost, **0-day** minimum), **Cool** (infrequent access, **30-day** minimum retention), **Cold** (rarely accessed online data, **90-day** minimum retention), and **Archive** (offline lowest storage cost, **180-day** minimum retention). Deleting, overwriting, or moving a blob to a hotter tier before its minimum retention window incurs an **early deletion prorated fee** for the remaining days (for instance, deleting a Cold blob after 20 days charges 70 penalty days; deleting an Archive blob after 45 days charges 135 penalty days). Blobs in **Archive** are **offline** and cannot be read until **rehydrated** to Hot or Cool via `Standard` priority (up to 15 hours) or `High` priority (typically under 1 hour for blobs under 10 GB)—copying an archived blob to a new online blob leaves the original archived copy intact. Automate tier transitions and expirations with **Lifecycle Management** JSON rules (evaluating `daysAfterModificationGreaterThan` or `daysAfterLastAccessTimeGreaterThan` when Access Time Tracking is enabled). Protect critical objects against ransomware and accidental edits using **Blob Versioning**, **Soft Delete** (1–365 days), and **WORM Immutable Storage** (Time-Based Retention Policies or Legal Holds).',
        examples: [
          'Early-deletion math: A 500 GB dataset moved to **Archive** (180-day minimum) and deleted 30 days later triggers an early-deletion charge covering `180 - 30 = 150 days`.',
          'Lifecycle automation: A JSON rule matching prefix `logs/` transitions base blobs to `Cool` after 30 days, `Cold` after 90 days, `Archive` after 180 days, and deletes after 2,555 days.',
          'SEC 17a-4 compliance: Enabling **Version-Level WORM Immutability** with a locked Time-Based Retention Policy blocks even Subscription Owners from altering or purging financial records.',
        ],
        nonExamples: [
          'Attempting to download an `Archive`-tier blob directly via HTTP GET without rehydrating it to Hot or Cool first.',
          'Moving short-lived 7-day temporary build caches into the `Cold` (90-day) or `Archive` (180-day) tier—early deletion penalties erase any savings.',
        ],
        misconception:
          'Administrators often think changing a storage account’s default access tier moves existing blobs or allows `Archive` as the account-level default; `Archive` can ONLY be set at the individual blob level (never as the account default tier), and changing the account default affects only blobs inheriting the default.',
        dataRows: [
          ['Minimum Retention Days', 'Hot: 0d · Cool: 30d · Cold: 90d · Archive: 180d (offline; rehydrate Std<=15h/High<1h)', 'Putting 10-day temp files into Cool/Cold or expecting instant reads from Archive'],
          ['Lifecycle Management', 'Rule-based prefix/index filters · Runs once daily · Access Time Tracking optional', 'Writing custom cron scripts to move aging blobs instead of native Lifecycle rules'],
          ['Data Protection Stack', 'Soft Delete (1-365d) · Versioning · WORM Time-Based Retention & Legal Hold', 'Assuming Soft Delete alone satisfies regulatory immutable WORM compliance'],
        ],
        retrieval: [
          'How many early-deletion penalty days are billed if a blob is deleted 60 days after being placed in the Cold tier versus 120 days in the Archive tier?',
          'What is the difference between changing an archived blob’s tier directly versus copying an archived blob to a new online blob?',
        ],
        transfer:
          'Memorize `0 / 30 / 90 / 180` for Hot / Cool / Cold / Archive! Archive = offline + blob-level only + rehydrate before read; compliance WORM = Immutable Storage (Time-Based or Legal Hold); automated tiering = Lifecycle Management.',
        check: {
          prompt: 'How many minimum retention days apply to an Azure Blob Storage object placed in the Archive access tier before it avoids early-deletion fees?',
          choices: [
            '180 days',
            '30 calendar days retention',
            '90 minimum billing days',
            '365 annual archive days',
          ],
          answerIndex: 0,
          rationale: 'Azure Blob Storage enforces a 180-day minimum retention window for the Archive tier (compared with 90 days for Cold, 30 days for Cool, and 0 days for Hot).',
        },
      },
      {
        heading: 'Storage Access Control (Account/Service/User Delegation SAS, Stored Access Policies, Entra RBAC & CMK)',
        keyTerms: ['user delegation sas entra id', 'stored access policy 5 limit', 'storage blob data contributor rbac', 'customer managed key key vault', 'storage firewall trusted azure services'],
        content:
          'Securing Azure Storage demands migrating away from shared account access keys toward fine-grained, auditable credentials. **Shared Access Signatures (SAS)** grant time-bounded, IP-restricted, HTTPS-only delegated access in three flavors: **Account SAS** (signed with storage account key; spans multiple services like Blob, Queue, Table, File and service-level operations), **Service SAS** (signed with account key; scoped to a single service/container/blob), and **User Delegation SAS** (the **most secure** option for Blob/ADLS Gen2—signed with **Microsoft Entra ID** credentials instead of account keys, max **7-day** lifetime, revocable via `Revoke-AzStorageAccountUserDelegationKeys`). For Service SAS tokens, bind them to a **Stored Access Policy** (up to **5 per container**) so administrators can modify expiry or revoke leaked tokens instantly without rotating the storage account key! Whenever possible, authorize applications and users directly with **Microsoft Entra ID RBAC data roles** (`Storage Blob Data Reader/Contributor/Owner`) and disable Shared Key access (`allowSharedKeyAccess: false`). For encryption at rest, Azure encrypts all storage with 256-bit AES using Microsoft-Managed Keys by default; switch to **Customer-Managed Keys (CMK)** stored in **Azure Key Vault** (with **Soft Delete** and **Purge Protection** enabled, accessed via a Managed Identity) when compliance requires tenant-controlled key lifecycle.',
        examples: [
          'Revoking a leaked SAS cleanly: Deleting or expiring the container’s **Stored Access Policy** invalidates every Service SAS tied to that policy immediately without breaking other workloads.',
          'Entra-backed SAS: Generating a **User Delegation SAS** (up to 7 days) lets external vendors upload blobs while keeping Shared Key authorization disabled across the storage account.',
          'CMK prerequisites: Before pointing a storage account to an Azure Key Vault key, ensure the Key Vault has both **Soft Delete** and **Purge Protection** enabled and grant the storage Managed Identity Key Vault Crypto Service Encryption User.',
        ],
        nonExamples: [
          'Distributing an Account SAS signed with Key1 when an external partner only needs temporary read access to a single blob container.',
          'Issuing an ad-hoc Service SAS with a 90-day expiry and no Stored Access Policy—the only way to revoke it early is rotating the underlying storage account key.',
        ],
        misconception:
          'Candidates frequently assume rotating Key1 revokes a **User Delegation SAS** or that a **User Delegation SAS** works for Azure Files/Tables; User Delegation SAS is signed by Entra ID (revoked via User Delegation Key revocation, not Key1) and applies strictly to Blob Storage and ADLS Gen2.',
        dataRows: [
          ['3 SAS Types', 'User Delegation (Entra, Blob, <=7d, best) · Service (1 svc + SAP) · Account (multi-svc)', 'Using Account SAS when Microsoft Entra RBAC or User Delegation SAS fits'],
          ['Stored Access Policy', 'Max 5/container · Modifies/revokes Service SAS without rotating account keys', 'Trying to attach a Stored Access Policy to an Account SAS or User Delegation SAS'],
          ['Encryption & Network', 'CMK via Key Vault (Soft Delete + Purge Protection) · Firewall + Private Endpoint', 'Forgetting Purge Protection on Key Vault when configuring Storage CMK'],
        ],
        retrieval: [
          'Why is a User Delegation SAS more secure than a Service SAS or Account SAS, and what is its maximum validity window?',
          'How can an administrator revoke a leaked Service SAS token without regenerating the storage account’s primary or secondary access keys?',
        ],
        transfer:
          'Pick storage auth in security order: (1) Native Entra ID RBAC (`Storage Blob Data *`) + disable Shared Key; (2) Temporary Blob link -> User Delegation SAS (<=7d); (3) Revocable Service SAS -> bind to Stored Access Policy (max 5/container); (4) CMK -> Key Vault Soft Delete + Purge Protection.',
        check: {
          prompt: 'Which Shared Access Signature type is signed using Microsoft Entra ID credentials rather than storage account keys to grant temporary Blob Storage access?',
          choices: [
            'User Delegation SAS',
            'Multi-Service Account SAS token',
            'Container Stored Access Policy key',
            'Shared Key Primary Access signature',
          ],
          answerIndex: 0,
          rationale: 'A User Delegation SAS is secured with Microsoft Entra ID credentials (valid up to 7 days for Blob/ADLS Gen2), eliminating exposure of storage account shared keys.',
        },
      },
      {
        heading: 'Azure Files SMB/NFS Shares, Soft Delete, Snapshots & Azure File Sync Cloud Tiering',
        keyTerms: ['azure files smb port 445', 'nfs v4.1 premium file share', 'file share snapshot 200 limit', 'azure file sync server endpoint', 'cloud tiering volume free space policy'],
        content:
          'Azure Files delivers fully managed cloud file shares accessible via **SMB 3.0/3.1.1** (TCP port **445**; Windows, Linux, macOS—note many ISPs block outbound port 445, requiring VPN/ExpressRoute or Private Endpoints) and **NFS v4.1** (requires **Premium FileStorage** accounts plus Private Endpoint/Service Endpoint network restriction). Standard shares support up to **100 TiB** (with Large File Shares enabled on LRS/ZRS), while Premium SSD shares deliver single-digit millisecond latency. Protect shares with **Share Soft Delete** (recover entire deleted shares) and up to **200 Share Snapshots** per share (point-in-time read-only copies enabling self-service Previous Versions recovery in Windows). For hybrid branch offices running Windows Server, **Azure File Sync** centralizes files in an Azure File Share while keeping local Windows Servers as fast hot caches: deploy a **Storage Sync Service**, create a **Sync Group** with exactly **1 Cloud Endpoint** (the Azure File Share) and one or more **Server Endpoints** (local folders on registered Windows Servers). Enable **Cloud Tiering** with a **Volume Free Space Policy** (for example, keeping 20% of a 1,000 GB disk = 200 GB free) and optional Date Policy so infrequently used files turn into lightweight reparse stubs recalled seamlessly on open.',
        examples: [
          'Cloud Tiering math: On a 2,000 GB Windows Server volume with Volume Free Space set to 35%, Azure File Sync tiers the coldest files to Azure Files to maintain at least `700 GB` of local free disk space.',
          'NFS requirement: To mount a POSIX-compliant NFS v4.1 share from Azure Linux VMs, provision a **Premium FileStorage** account and connect via a Private Endpoint or VNet Service Endpoint (disabling Secure Transfer Required for NFS).',
          'ISP Port 445 workaround: When remote users cannot map an SMB share over home broadband because the ISP blocks TCP 445, route traffic over an Azure Point-to-Site VPN tunnel.',
        ],
        nonExamples: [
          'Attempting to configure two different Azure File Shares as Cloud Endpoints inside the exact same File Sync group (limit is strictly 1 Cloud Endpoint per Sync Group).',
          'Trying to create an NFS v4.1 file share inside a Standard General-Purpose v2 storage account.',
        ],
        misconception:
          'Administrators often think Azure File Sync replaces Share Snapshots or runs on Linux servers; Azure File Sync agents install strictly on **Windows Server** hosts, and you should pair it with Azure Backup/Share Snapshots because deletions on one synced endpoint replicate to every other endpoint in the Sync Group.',
        dataRows: [
          ['SMB vs. NFS Shares', 'SMB 3.x: TCP 445, Win/Linux/macOS, AD/Entra Kerberos · NFS 4.1: Premium FileStorage only', 'Creating a Standard GPv2 account when NFS v4.1 is required'],
          ['Recovery Controls', 'Share Soft Delete (deleted share) · Share Snapshots (<=200, individual files)', 'Relying on Share Soft Delete to restore one accidentally overwritten Excel file'],
          ['Azure File Sync', 'Storage Sync Service -> Sync Group (1 Cloud + N Windows Server Endpoints) + Cloud Tiering', 'Installing the Azure File Sync agent on an Ubuntu Linux file server'],
        ],
        retrieval: [
          'Why do on-premises SMB mounts to Azure Files frequently fail over residential ISPs, and how do administrators resolve it?',
          'In an Azure File Sync topology, how many Cloud Endpoints are allowed per Sync Group, and what does the Volume Free Space Policy control?',
        ],
        transfer:
          'Keep Azure Files crisp: SMB = TCP 445 (use VPN/PE if blocked); NFS 4.1 = Premium FileStorage + Private/Service Endpoint; 1 deleted file -> Snapshot (<=200); deleted share -> Soft Delete; hybrid Windows cache -> Azure File Sync (1 Cloud Endpoint + Cloud Tiering).',
        check: {
          prompt: 'Which Azure File Sync policy automatically converts infrequently accessed files on a Windows Server volume into stubs to maintain a target free disk percentage?',
          choices: [
            'Cloud Tiering',
            'Share Soft Delete retention',
            'Geo-Redundant Storage failover',
            'Immutable WORM retention lock',
          ],
          answerIndex: 0,
          rationale: 'Azure File Sync Cloud Tiering evaluates Volume Free Space and Date policies on each Server Endpoint, tiering cold files to Azure Files while keeping hot files cached locally.',
        },
      },
      {
        heading: 'Data Movement & Migration Tools (AzCopy, Azure Storage Explorer, Import/Export & Azure Data Box)',
        keyTerms: ['azcopy sync copy sas entra', 'azure storage explorer cross platform gui', 'azure import export customer drives', 'azure data box 80tb offline appliance', 'azure data box heavy 1pb transfer'],
        content:
          'Selecting the optimal Azure data-transfer tool depends on dataset size, available WAN bandwidth, operating system, and whether the job is scripted or interactive. **AzCopy** (`azcopy copy`, `azcopy sync`) is a high-performance, multi-threaded command-line utility supporting Windows, Linux, and macOS that authenticates via Microsoft Entra ID (`azcopy login`) or SAS tokens, performs server-to-server copies directly between storage accounts (and even from AWS S3 or Google Cloud Storage) without downloading through your workstation, and uses `--recursive` and incremental `sync` comparisons. **Azure Storage Explorer** wraps AzCopy inside a free cross-platform desktop GUI for interactive browsing, SAS generation, queue/table inspection, and drag-and-drop uploads. When network bandwidth is severely constrained and offline physical transfer is required, choose between **Azure Import/Export** (you supply and ship your own BitLocker-encrypted SATA/SSD drives—supports Blob and Azure Files import, Blob export) and the **Azure Data Box** family where Microsoft ships tamper-resistant, AES-256-encrypted appliances: **Data Box Disk** (up to 35 TB across SSDs), **Data Box** (80 TB usable rugged appliance), and **Data Box Heavy** (nearly 1 PB usable wheeled appliance).',
        examples: [
          'Zero-client-egress copy: Running `azcopy copy "https://src.blob.core.windows.net/data?<sas>" "https://dst.blob.core.windows.net/data?<sas>" --recursive` transfers terabytes directly over Microsoft’s Azure backbone.',
          'Offline 65 TB migration: With a 100 Mbps WAN link (taking ~60+ days saturated), ordering one **Azure Data Box** (80 TB usable) moves all 65 TB encrypted offline in under a week.',
          'Customer-supplied disks: When migrating 8 TB offline using existing corporate SATA SSDs, use **Azure Import/Export** with the `WAImportExport` tool to prepare BitLocker-encrypted drives.',
        ],
        nonExamples: [
          'Using Azure Import/Export to export data out of **Azure Files**—Import/Export supports *importing* into Blob and Azure Files, but *exporting* only from Azure Blob Storage.',
          'Ordering an 80 TB Azure Data Box appliance to migrate 50 GB over a 1 Gbps fiber circuit when `azcopy sync` finishes in minutes.',
        ],
        misconception:
          'Candidates often confuse **Azure Import/Export** (customer supplies own SATA disks) with **Azure Data Box** (Microsoft supplies rugged encrypted appliances), or think `azcopy copy` between two Azure regions streams all bytes through the administrator’s laptop.',
        dataRows: [
          ['Online Tools', 'AzCopy (CLI, sync, S2S, S3/GCS, Entra/SAS) · Storage Explorer (cross-platform GUI)', 'Downloading blobs to a local PC before uploading to a second Azure account'],
          ['Offline Appliances', 'Data Box Disk (<=35 TB) · Data Box (80 TB usable) · Data Box Heavy (~1 PB)', 'Ordering Data Box Disk for a 75 TB dataset instead of a single 80 TB Data Box'],
          ['Import/Export Service', 'Customer-supplied BitLocker SATA/SSD drives · Import Blob/Files · Export Blob only', 'Planning an Azure Import/Export outbound job from Azure Files shares'],
        ],
        retrieval: [
          'How does `azcopy sync` differ from `azcopy copy`, and why does account-to-account AzCopy avoid saturating the administrator’s local internet connection?',
          'When migrating 65 TB offline, why is Azure Data Box preferred over Azure Import/Export or Data Box Disk?',
        ],
        transfer:
          'Match the migration scenario fast: scripted CLI / incremental sync / S3-to-Blob -> `AzCopy`; interactive desktop GUI -> `Storage Explorer`; offline with YOUR SATA drives -> `Import/Export` (Export = Blob only); offline with MICROSOFT appliance -> `Data Box Disk` (<=35 TB), `Data Box` (80 TB), `Data Box Heavy` (~1 PB).',
        check: {
          prompt: 'Which cross-platform command-line utility performs high-throughput incremental directory synchronization and direct service-to-service copies between Azure Storage accounts?',
          choices: [
            'AzCopy',
            'Azure Data Box appliance',
            'Azure Import/Export service',
            'Azure File Sync server agent',
          ],
          answerIndex: 0,
          rationale: 'AzCopy is Microsoft’s multi-threaded CLI utility for high-speed uploads, incremental `azcopy sync`, and direct server-to-server transfers across Azure Storage accounts.',
        },
      },
    ],
  },
  {
    unit: 3,
    title: 'Chapter 3: Deploy & Manage Azure Compute Resources (ARM/Bicep, VMs, Scale Sets, App Service & Containers)',
    summary:
      'Automate infrastructure with ARM templates, Bicep modules, What-If, and Incremental/Complete modes; manage Azure Virtual Machines, disks, encryption, extensions, and Availability Sets/Zones; scale fleets via VMSS Uniform/Flexible orchestration; administer App Service plans and deployment slots; and run containers on ACR, ACI, and Azure Container Apps.',
    sections: [
      {
        heading: 'ARM Templates, Bicep Modules, What-If Validation & Incremental vs. Complete Deployment Modes',
        keyTerms: ['arm json vs bicep declarative iac', 'incremental vs complete deployment mode', 'what if deployment preview operation', 'template specs versioned governance', 'bicep build decompile modules'],
        content:
          'Azure Resource Manager (ARM) enables declarative, idempotent Infrastructure as Code (IaC) using either raw **ARM JSON templates** (`$schema`, `contentVersion`, `parameters`, `variables`, `functions`, `resources`, `outputs`) or **Bicep**—a concise domain-specific language that transpiles cleanly to ARM JSON (`az bicep build`), supports zero-state-file native Azure deployment, automatic dependency inference, and reusable **Bicep Modules** / **Template Specs**. Before applying changes in production, run the **What-If** operation (`az deployment group what-if` or `New-AzResourceGroupDeployment -WhatIf`) to preview exact creates, modifies, ignores, and deletes. Master the critical difference between the two Resource Group deployment modes: **Incremental mode** (the default) leaves existing resources inside the resource group untouched if they are omitted from the template, whereas **Complete mode** **DELETES** any resource in the target resource group that is NOT declared in the template! Protect sensitive credentials by referencing **Azure Key Vault secrets** dynamically inside parameter files (`reference.keyVault.id`) rather than committing plaintext passwords to source control.',
        examples: [
          'Complete mode danger: Running a Complete-mode deployment containing only a Storage Account against a Resource Group that already holds a production SQL Server will delete the SQL Server.',
          'Key Vault secret reference: Setting `"adminPassword": { "reference": { "keyVault": { "id": "..." }, "secretName": "vmAdminPwd" } }` in the parameters JSON injects the secret securely at deploy time.',
          'Exporting & modernizing: Export an existing Resource Group’s ARM JSON via Portal/CLI, then run `az bicep decompile --file template.json` to refactor it into maintainable Bicep modules.',
        ],
        nonExamples: [
          'Executing a `Complete` mode deployment without running `what-if` first on a shared Resource Group holding manually created networking resources.',
          'Hardcoding `adminPassword` directly inside `main.bicep` or `parameters.json` instead of using `@secure()` paired with Azure Key Vault.',
        ],
        misconception:
          'Learners frequently assume Bicep requires an external state file like Terraform; Bicep compiles directly to ARM JSON and queries Azure Resource Manager live as its single source of truth without maintaining any `.tfstate` storage blob.',
        dataRows: [
          ['Incremental vs. Complete', 'Incremental (default): keeps unlisted RG resources · Complete: DELETES unlisted resources', 'Deploying a 1-resource template in Complete mode into a shared production RG'],
          ['ARM JSON vs. Bicep', 'Bicep: concise syntax, auto dependsOn, modules, no state file, transpiles to ARM', 'Assuming Bicep requires an Azure Blob backend to lock a separate state file'],
          ['Pre-Deploy & Secrets', 'What-If previews changes · Key Vault parameter references + @secure() · Template Specs', 'Passing VM admin passwords in plaintext inside Git-tracked parameter files'],
        ],
        retrieval: [
          'What happens to an existing Virtual Network in a Resource Group when you deploy a new Storage Account template using `Incremental` mode versus `Complete` mode?',
          'How do you preview the exact resource additions, updates, and deletions an ARM or Bicep template will trigger before executing it?',
        ],
        transfer:
          'Lock four IaC reflexes: preview changes -> `what-if`; untouched existing resources -> `Incremental`; strict prune of unlisted RG resources -> `Complete`; reusable RBAC-governed library -> `Template Specs` or private `ACR Bicep registry`.',
        check: {
          prompt: 'Which ARM deployment mode deletes existing resources inside a target Resource Group whenever those resources are omitted from the submitted template?',
          choices: [
            'Complete mode',
            'Incremental default mode',
            'What-If dry-run preview',
            'Template Spec export mode',
          ],
          answerIndex: 0,
          rationale: 'Complete deployment mode reconciles the entire Resource Group strictly to the submitted template, deleting any pre-existing resources not declared in that template.',
        },
      },
      {
        heading: 'Azure Virtual Machines (Sizes, OS/Data Disks, Encryption, Custom Script Extensions & Availability Sets/Zones)',
        keyTerms: ['vm managed disk tiers ultra premium', 'encryption at host vs ade', 'custom script extension cloud init', 'availability set fault update domains', 'availability zones 99.99 sla'],
        content:
          'Azure Virtual Machines require disciplined choices across compute series (D-series general purpose, E-series memory-optimized, F-series compute-optimized, B-series burstable), managed disks (**Ultra Disk**, **Premium SSD v2/v1**, **Standard SSD**, **Standard HDD**—remember resizing a VM requires a reboot, and changing to a size unavailable on the current hardware cluster requires **Deallocating** first), and disk encryption (**Server-Side Encryption with PMK/CMK**, **Encryption at Host** covering temp/cache/OS/data disks without guest CPU overhead, or **Azure Disk Encryption (ADE)** using BitLocker/dm-crypt inside the OS). Remember that **Stop (Deallocated)** stops VM compute billing while managed disk storage still bills, whereas shutting down from inside the guest OS leaves the VM in **Stopped** state and keeps billing compute! Automate post-deployment configuration using **Custom Script Extensions** (Windows PowerShell / Linux Bash), **cloud-init** (Linux boot), or **Run Command**. Design high availability quantitatively: **Availability Sets** distribute VMs across up to **3 Fault Domains (FDs)** (power/network racks) and **20 Update Domains (UDs)** (reboot groups) for **99.95% SLA** (e.g., 9 VMs across 3 FDs keep `9 - ceil(9/3) = 6` VMs online during a rack outage; 10 VMs across 5 UDs keep `10 - ceil(10/5) = 8` VMs online during host maintenance—and VMs can ONLY join an Availability Set at creation time!). **Availability Zones** spread VMs across physically separate datacenters in one region for **99.99% SLA**.',
        examples: [
          'Availability Set math: With 12 VMs across 6 Update Domains, planned host maintenance reboots at most `ceil(12 / 6) = 2` VMs concurrently, leaving **10 VMs** serving traffic.',
          'Availability Set placement rule: You cannot move an already-created standalone VM into an Availability Set without deleting the VM (keeping its managed disks) and recreating it inside the Availability Set.',
          'Billing trap: Shutting down a Windows VM via the Start Menu leaves it in `Stopped` state (still charging compute); click **Stop** in Azure Portal/CLI so status reads `Stopped (deallocated)`.',
        ],
        nonExamples: [
          'Attempting to add an existing running VM into an Availability Set via the Portal without recreating the VM resource.',
          'Storing persistent SQL database logs on the ephemeral local temporary disk (`D:` on Windows / `/dev/sdb` on Linux)—temp disk data is wiped during deallocation or host healing.',
        ],
        misconception:
          'Administrators often think a single VM with Standard HDD gets a 99.9% SLA or that you can move a running VM into an Availability Set; a 99.9% single-VM SLA requires **Premium SSD** or **Ultra Disk** on all disks, 99.95% requires 2+ VMs in an Availability Set, and 99.99% requires 2+ VMs across Availability Zones.',
        dataRows: [
          ['VM Availability SLAs', '1 VM (Premium/Ultra): 99.9% · AvSet (2+ VMs, <=3 FD / <=20 UD): 99.95% · Zones: 99.99%', 'Trying to attach an existing VM into an Availability Set without recreating'],
          ['Disks & Billing States', 'Temp disk = ephemeral · Stopped (OS) = bills compute · Deallocated = stops compute bill', 'Saving critical database backups onto the local temporary D: drive'],
          ['Encryption & Bootstrap', 'Encryption at Host (temp+cache+OS/data, no guest CPU) · ADE · Custom Script / cloud-init', 'Assuming ADE encrypts the temporary disk without Encryption at Host'],
        ],
        retrieval: [
          'If 9 VMs run in an Availability Set with 3 Fault Domains and 5 Update Domains, how many VMs remain available during a single rack failure versus a planned host update?',
          'Why does a VM shut down from inside the guest operating system still incur Azure compute charges?',
        ],
        transfer:
          'Verify VM specs fast: SLA `99.9 / 99.95 / 99.99` -> Single Premium / AvSet / Zones; Surviving AvSet VMs = `N - ceil(N / Domains)`; Stop compute billing -> `Deallocate`; Full disk+temp encryption -> `Encryption at Host`; Join AvSet -> at creation only.',
        check: {
          prompt: 'How many virtual machines remain online during a single hardware rack failure if 9 virtual machines are distributed across an Availability Set with 3 Fault Domains?',
          choices: [
            '6 running VMs',
            '3 surviving rack instances',
            '7 online compute nodes',
            '8 active domain servers',
          ],
          answerIndex: 0,
          rationale: 'Distributing 9 VMs evenly across 3 Fault Domains places 3 VMs per rack; losing 1 Fault Domain takes at most 3 VMs offline, leaving 9 - 3 = 6 VMs running.',
        },
      },
      {
        heading: 'Virtual Machine Scale Sets (Uniform vs. Flexible Orchestration, Autoscale Rules & Upgrade Policies)',
        keyTerms: ['vmss uniform vs flexible orchestration', 'autoscale scale out scale in cooldown', 'rolling automatic manual upgrade policy', 'proximity placement group low latency', 'spot vm eviction workload savings'],
        content:
          'Azure **Virtual Machine Scale Sets (VMSS)** deploy and autoscale fleets of load-balanced VMs across Availability Zones or Fault Domains. Choose between two orchestration modes: **Flexible orchestration** (recommended default—mixes multiple VM sizes, Spot + On-Demand instances, and standalone standard Azure VMs via standard VM APIs, scaling across Fault Domains/Zones up to 1,000 instances) and **Uniform orchestration** (identical VM profile managed strictly as a homogeneous scale-set resource, up to 1,000 platform-image or 600 custom-image instances). **Azure Monitor Autoscale** adjusts instance counts via **Metric-based rules** (CPU %, memory, queue depth) or **Schedule-based rules** (time windows), bounded by Minimum, Maximum, and Default instance counts. Always pair a Scale-Out rule with a matching Scale-In rule separated by a buffer gap and tune the **Cooldown period** (minimum wait after a scaling action before another rule triggers) to eliminate **flapping** (for example, scaling out +2 from 4 -> 6 with a 5-minute cooldown caps at max 10). Control OS/model rollouts using three **Upgrade Policies**: **Automatic** (immediate parallel updates, may cause downtime), **Rolling** (updates configurable batches such as 20% at a time while checking health probes/Application Health Extension), and **Manual** (zero automatic changes until triggered per instance).',
        examples: [
          'Rolling batch math: A 15-instance VMSS configured with a 20% Rolling upgrade batch size updates `ceil(15 * 0.20) = 3` VMs per batch while verifying health probes before advancing.',
          'Flapping prevention: Setting Scale-Out at `CPU > 75% for 10 min (+2)` and Scale-In at `CPU < 30% for 10 min (-1)` with a 5-minute cooldown prevents rapid scale-out/scale-in oscillation.',
          'Scale-in protection: Enabling **Protect from scale-in** on a stateful worker VM ensures autoscale terminates idle stateless peers first.',
        ],
        nonExamples: [
          'Setting Scale-Out at `CPU > 60%` and Scale-In at `CPU < 55%` with a 1-minute cooldown—causes continuous flapping and degraded performance.',
          'Configuring `Rolling` upgrades on a VMSS without enabling an Application Health Extension or Load Balancer health probe.',
        ],
        misconception:
          'Administrators often think a VMSS `Automatic` upgrade policy gracefully drains traffic in zero-downtime batches; `Automatic` applies changes to instances in random order immediately, whereas **Rolling** is the policy that enforces staged batch percentages and health-probe gating.',
        dataRows: [
          ['Uniform vs. Flexible', 'Flexible: mixed SKUs, Spot+Std, standard VM APIs · Uniform: homogeneous profile only', 'Choosing Uniform when you need mixed VM sizes or standard VM management APIs'],
          ['Autoscale Guardrails', 'Metric + Schedule rules · Min/Max/Default bounds · Cooldown prevents flapping', 'Setting overlapping Scale-Out/Scale-In thresholds causing oscillation'],
          ['Upgrade Policies', 'Manual (admin triggers) · Automatic (immediate, disruption risk) · Rolling (batched + health)', 'Expecting Automatic upgrade mode to wait for health probes between batches'],
        ],
        retrieval: [
          'Why is Flexible orchestration now preferred over Uniform orchestration for most new Azure Virtual Machine Scale Sets?',
          'How do Rolling upgrades protect application availability compared with Automatic upgrades, and what prerequisite do Rolling upgrades require?',
        ],
        transfer:
          'Navigate VMSS scenarios rapidly: mixed SKUs/Spot -> `Flexible`; prevent oscillation -> threshold buffer + `Cooldown`; zero-downtime batched image rollouts -> `Rolling` (+ Health Probe/Extension); sub-millisecond inter-VM latency -> `Proximity Placement Group`.',
        check: {
          prompt: 'Which Virtual Machine Scale Set upgrade policy updates instances in configurable percentage batches while verifying load balancer or application health probes?',
          choices: [
            'Rolling',
            'Manual per-instance selection',
            'Automatic immediate rollout',
            'Uniform static profile mode',
          ],
          answerIndex: 0,
          rationale: 'The Rolling upgrade policy updates VMSS instances in controlled percentage batches and waits for health probe or Application Health Extension validation before proceeding.',
        },
      },
      {
        heading: 'Azure App Service (App Service Plans, Deployment Slots, Slot Swaps, Custom Domains/TLS & Scaling)',
        keyTerms: ['app service plan tier limits', 'deployment slots zero downtime swap', 'slot sticky app settings', 'custom domain txt cname verification', 'vnet integration vs private endpoint'],
        content:
          'Azure **App Service** hosts managed web apps, REST APIs, and containers backed by an **App Service Plan** (the shared compute billing unit defining OS—Windows or Linux—region, VM SKU, and feature tier). Memorize tier thresholds carefully: **Free/Shared** are dev/test only (no custom TLS/autoscale); **Basic** adds custom domains/TLS and manual scale (up to 3 instances); **Standard** unlocks **Autoscale**, **Daily Backups**, and up to **5 Deployment Slots**; **Premium v2/v3** expands to **20 Deployment Slots**, **VNet Integration**, and Zone Redundancy; **Isolated v2 (ASE)** runs inside a dedicated private VNet. **Deployment Slots** run live staging instances on the same App Service Plan (avoiding double billing—warning: heavy load testing on a staging slot shares CPU/RAM with production!). During a **Slot Swap**, Azure first applies production’s **Slot-Sticky (`Deployment slot setting`)** app settings/connection strings to the staging slot, warms it up via `applicationInitialization` / `WEBSITE_SWAP_WARMUP_PING_PATH`, and then flips the virtual IP seamlessly with zero downtime (note: non-sticky settings swap WITH the code, whereas slot-sticky settings stay pinned to the slot!). For custom domains, verify ownership via **TXT (`asuid`)** plus **CNAME** (subdomains) or **A record** (apex domains) and bind **App Service Managed Certificates** or Key Vault TLS certificates.',
        examples: [
          'Slot-sticky database string: Marking `ProdDbConnectionString` as a **Deployment slot setting** on the production slot ensures staging code receives the production database string before the swap completes.',
          'Canary testing: Routing `15%` of live traffic to the `staging` deployment slot leaves `85%` on `production` while validating real user telemetry.',
          'Outbound vs. Inbound networking: Use **Regional VNet Integration** for an App Service app to make *outbound* calls to an internal SQL VM, and **Private Endpoint** to restrict *inbound* access to the web app.',
        ],
        nonExamples: [
          'Attempting to create Deployment Slots or Autoscale rules on a **Basic (B1)** App Service Plan (requires **Standard** or higher).',
          'Forgetting to mark a staging database connection string as **Deployment slot setting**, accidentally pointing production users at the staging database after a swap.',
        ],
        misconception:
          'Candidates frequently reverse **VNet Integration** and **Private Endpoint** on App Service: VNet Integration controls **outbound** traffic from the web app *into* your VNet, whereas a Private Endpoint controls **inbound** traffic *to* your web app over a private VNet IP.',
        dataRows: [
          ['App Service Tiers', 'Basic (custom TLS, manual) · Standard (5 slots, autoscale) · Premium (20 slots, zones)', 'Trying to configure Deployment Slots or Autoscale on a Basic plan'],
          ['Slot Swap Mechanics', 'Warm-up first -> zero-downtime VIP flip · Slot-sticky settings stay pinned to slot', 'Assuming all App Settings automatically stay pinned to the production slot'],
          ['App Service Networking', 'VNet Integration = Outbound to VNet · Private Endpoint = Inbound from VNet', 'Enabling VNet Integration expecting it to give the web app a private inbound IP'],
        ],
        retrieval: [
          'What happens to a database connection string during a Deployment Slot Swap if the "Deployment slot setting" checkbox is unchecked versus checked?',
          'Which minimum App Service Plan tier is required for Deployment Slots and Autoscale rules, and how many slots do Standard versus Premium tiers allow?',
        ],
        transfer:
          'Check four App Service keys: Slots/Autoscale -> `Standard+` (5 Std / 20 Prem); keep prod DB string pinned -> `Deployment slot setting` (sticky); Outbound to VNet -> `VNet Integration`; Inbound private IP -> `Private Endpoint`; Apex domain -> `A + asuid TXT`.',
        check: {
          prompt: 'Which minimum Azure App Service Plan tier is required to configure Deployment Slots and automated metric-based scale-out rules?',
          choices: [
            'Standard',
            'Basic single-tier plan',
            'Shared development plan',
            'Free sandbox compute tier',
          ],
          answerIndex: 0,
          rationale: 'Deployment Slots (up to 5) and automated rule-based scaling first become available at the Standard App Service Plan tier (with Premium expanding to 20 slots).',
        },
      },
      {
        heading: 'Containerized Compute (Azure Container Registry, Azure Container Instances & Azure Container Apps)',
        keyTerms: ['azure container registry acr tasks', 'acr geo replication premium sku', 'azure container instances container group', 'azure container apps keda scale to zero', 'dapr revisions traffic splitting'],
        content:
          'Azure offers a streamlined container stack without requiring full Kubernetes cluster operations on AZ-104. **Azure Container Registry (ACR)** stores private OCI/Docker images and Helm/Bicep artifacts across three SKUs: **Basic** (dev/test), **Standard** (production throughput), and **Premium** (adds **Geo-Replication**, **Private Link**, **Content Trust**, and **Customer-Managed Keys**). Use **ACR Tasks** (`az acr build`) to build container images directly in Azure without a local Docker daemon, and grant compute services `AcrPull` via a **Managed Identity** instead of enabling the shared Admin User. **Azure Container Instances (ACI)** launches isolated, per-second-billed serverless containers in seconds inside a **Container Group** (co-scheduled containers sharing one IP, lifecycle, and mounted **Azure Files** volumes—remember ACI restart policies `Always`, `OnFailure`, and `Never` for batch jobs; ACI has NO built-in autoscaler or Layer-7 ingress!). For serverless microservices needing HTTPS ingress, **KEDA event-driven autoscaling (including scale-to-zero)**, **Revisions with blue/green traffic splitting**, and optional **Dapr** sidecars without managing AKS control planes, deploy **Azure Container Apps (ACA)**.',
        examples: [
          'Multi-region ACR: Upgrading an Azure Container Registry from Standard to **Premium** enables **Geo-Replication** so Container Apps in East US and West Europe pull images locally with minimal latency.',
          'ACI batch job: Running a nightly Python ETL image in **Azure Container Instances** with `--restart-policy OnFailure` and a mounted Azure Files share stops billing the second the container exits cleanly.',
          'Serverless HTTP + Queue scaling: Deploying an order processor to **Azure Container Apps** scales automatically from `0` to `30` replicas based on Azure Service Bus queue depth via built-in **KEDA**.',
        ],
        nonExamples: [
          'Trying to configure automatic CPU/HTTP scale-to-zero or canary traffic splitting natively inside **Azure Container Instances (ACI)**—use **Azure Container Apps** instead.',
          'Enabling the ACR Admin User account across production workloads instead of assigning the `AcrPull` RBAC role to a Managed Identity.',
        ],
        misconception:
          'Learners frequently confuse **Azure Container Instances (ACI)** with **Azure Container Apps (ACA)**: ACI runs individual lightweight containers or single container groups without native autoscaling or ingress routing, whereas ACA delivers a full serverless microservice runtime with HTTPS ingress, KEDA scale-to-zero, and revision traffic splitting.',
        dataRows: [
          ['Azure Container Registry', 'Basic / Standard / Premium (Geo-Rep, Private Link, CMK) · ACR Tasks · AcrPull MI', 'Leaving ACR Admin User enabled instead of Managed Identity + AcrPull'],
          ['Container Instances (ACI)', 'Fast single Container Group · Shared IP & Azure Files mount · Always/OnFailure/Never', 'Expecting ACI to autoscale HTTP replicas to zero or split canary traffic'],
          ['Container Apps (ACA)', 'Serverless microservices · HTTPS Ingress · KEDA scale-to-zero · Revisions · Dapr', 'Deploying full manual AKS clusters when AZ-104 asks for serverless KEDA microservices'],
        ],
        retrieval: [
          'Which Azure Container Registry SKU is mandatory for Geo-Replication and Private Link, and which RBAC role lets Container Apps pull images without passwords?',
          'When should an Azure administrator select Azure Container Instances (ACI) versus Azure Container Apps (ACA)?',
        ],
        transfer:
          'Pick the container service instantly: private image store / cloud `docker build` -> `ACR` (`Premium` for Geo-Rep/Private Link, `AcrPull` MI); simple 1-off batch container + Azure Files -> `ACI` (`OnFailure`/`Never`); serverless microservices + HTTP ingress + KEDA scale-to-zero + revisions -> `Azure Container Apps`.',
        check: {
          prompt: 'Which serverless Azure container service natively provides HTTPS ingress, KEDA event-driven scale-to-zero, and revision-based canary traffic splitting?',
          choices: [
            'Azure Container Apps',
            'Azure Container Instances group',
            'Azure Container Registry Premium',
            'Azure Virtual Machine Scale Set',
          ],
          answerIndex: 0,
          rationale: 'Azure Container Apps delivers managed HTTPS ingress, KEDA event-driven autoscaling down to zero replicas, and revision traffic splitting without managing Kubernetes nodes.',
        },
      },
    ],
  },
  {
    unit: 4,
    title: 'Chapter 4: Implement & Manage Virtual Networking & Monitor/Maintain Resources (VNets, Routing, Security, LB/AppGW & Monitor/Backup)',
    summary:
      'Design non-overlapping VNets with Azure 5-IP subnet math and Private DNS; connect networks via VNet Peering, Gateway Transit, Private Link, and UDRs; filter traffic with NSGs, ASGs, Bastion, and Firewall; distribute workloads via Load Balancer and Application Gateway WAF; and ensure resilience with Azure Monitor, KQL, Network Watcher, Backup, and Site Recovery.',
    sections: [
      {
        heading: 'Virtual Networks, Subnets with Azure 5-IP Reservation, Private/Public IPs, Custom DNS & Azure Private DNS Zones',
        keyTerms: ['azure 5 ip subnet reservation', 'cidr usable host formula', 'standard vs basic public ip', 'azure private dns zone vnet link', 'auto registration private dns'],
        content:
          'Every Azure Virtual Network (VNet) is regional and carved into subnets using RFC 4632 CIDR blocks. Master Azure’s signature subnet math: Azure reserves **5 IP addresses** in *every* subnet—`.0` (network address), `.1` (default gateway), `.2` and `.3` (Azure DNS mapping), and the last address (broadcast)—so usable host IPs equal **`2^(32 - prefix) - 5`**! Consequently, a `/29` yields `3` usable IPs, `/28` yields `11`, `/27` yields `27`, `/26` yields `59` (minimum for `AzureBastionSubnet` and `AzureFirewallSubnet`), `/25` yields `123`, and `/24` yields `251`. Splitting a `/22` into `/24` subnets yields `2^(24-22) = 4` subnets. Assign **Standard SKU Public IPs** (always **Static**, closed-by-default requiring an NSG allow rule, Zone-Redundant capable—Basic Public IPs are retired/deprecated!). For private hostname resolution across VNets without deploying Windows DNS VMs, create an **Azure Private DNS Zone** (such as `privatelink.blob.core.windows.net` or `corp.internal`) and attach **Virtual Network Links** (enabling **Auto-Registration** on VNet links automatically publishes A records for VMs—note each VNet can auto-register with only **1** Private DNS Zone, though it can link for resolution to many!).',
        examples: [
          'Usable IP sizing: Hosting 50 application VMs in one subnet requires a `/26` (`64 - 5 = 59` usable IPs), because a `/27` provides only `32 - 5 = 27` usable IPs.',
          'Dedicated Azure subnets: `AzureBastionSubnet` and `AzureFirewallSubnet` require at least `/26` (59 usable IPs); `GatewaySubnet` requires at least `/27` (27 usable IPs).',
          'Private DNS auto-registration: Linking `VNet-App` to `corp.internal` with Auto-Registration enabled automatically registers `vm-web01.corp.internal` without manual A-record edits.',
        ],
        nonExamples: [
          'Using standard on-premises `2^(32-prefix) - 2` math in Azure and sizing a subnet of 29 VMs into a `/27` (which only holds 27 usable Azure IPs).',
          'Enabling Private DNS Auto-Registration on a single VNet across two separate Private DNS Zones simultaneously.',
        ],
        misconception:
          'Engineers migrating from on-premises networking often subtract only 2 IPs per subnet instead of **5 IPs**, causing Azure subnet exhaustion on `/29` (3 usable, not 6) and `/27` (27 usable, not 30), or forget that changing a VNet’s Custom DNS Servers requires rebooting existing VMs to renew DHCP leases.',
        dataRows: [
          ['Azure CIDR Math', 'Usable IPs = 2^(32-prefix) - 5 · /29=3, /28=11, /27=27, /26=59, /25=123, /24=251', 'Subtracting 2 instead of 5 IPs and under-sizing /27 or /28 subnets'],
          ['Reserved Subnets', 'GatewaySubnet (>=/27) · AzureBastionSubnet (>=/26) · AzureFirewallSubnet (>=/26)', 'Renaming AzureBastionSubnet to Bastion-Sub or sizing it as /28'],
          ['Private DNS & Public IPs', 'Standard Public IP = Static, Secure-by-Default, Zonal · Private DNS: 1 auto-reg/VNet', 'Forgetting to reboot VMs after updating Custom DNS settings on a VNet'],
        ],
        retrieval: [
          'What exact five IP addresses does Azure reserve in every subnet, and how many usable host IPs remain inside a `/26` versus a `/25` subnet?',
          'How many Azure Private DNS Zones can a single VNet link to with Auto-Registration enabled versus Resolution-only?',
        ],
        transfer:
          'Drill `2^(32-p) - 5`: `/29=3`, `/28=11`, `/27=27`, `/26=59`, `/25=123`, `/24=251`. Standard Public IP = Static + NSG required; Custom DNS change -> restart VMs; Private DNS = VNet Link (+ Auto-Registration max 1/VNet).',
        check: {
          prompt: 'How many usable host IP addresses are available for virtual machines inside an Azure Virtual Network subnet configured with a /26 CIDR prefix?',
          choices: [
            '59 IP addresses',
            '62 usable host addresses',
            '64 total subnet addresses',
            '27 available client hosts',
          ],
          answerIndex: 0,
          rationale: 'A /26 subnet contains 2^(32-26) = 64 total addresses, and Azure reserves 5 addresses per subnet (.0, .1, .2, .3, and broadcast), leaving exactly 59 usable IP addresses.',
        },
      },
      {
        heading: 'VNet Peering, Gateway Transit, Service Endpoints, Private Link/Private Endpoints & User-Defined Routes',
        keyTerms: ['vnet peering non transitive non overlapping', 'gateway transit allow forwarded traffic', 'service endpoint vs private endpoint', 'user defined route next hop virtual appliance', 'longest prefix match route precedence'],
        content:
          'Interconnecting Azure VNets and PaaS services hinges on four core mechanisms. **VNet Peering** (regional or **Global VNet Peering** across regions) connects VNets directly over Microsoft’s low-latency private backbone, requires **non-overlapping CIDR address spaces**, and is strictly **non-transitive** (if Hub peers with Spoke-A and Spoke-B, Spoke-A cannot reach Spoke-B unless you route through an NVA/Azure Firewall with **Allow Forwarded Traffic** enabled, or create a direct peering!). To let spokes share a single VPN/ExpressRoute Gateway in the Hub, enable **Allow Gateway Transit** on the Hub peering and **Use Remote Gateways** on each Spoke peering. Compare **Service Endpoints** (extends VNet identity over the Azure backbone to a PaaS service’s *public* endpoint—free, but unreachable from on-premises!) against **Azure Private Link / Private Endpoints** (assigns a true **private IP address** from your VNet subnet directly to a Storage Account or Azure SQL instance, reachable over VPN/ExpressRoute and preventing data exfiltration!). Finally, override Azure’s default system routes with **User-Defined Routes (UDRs)** inside a Route Table attached to a subnet (e.g., `0.0.0.0/0 -> VirtualAppliance -> 10.0.1.4`, remembering to enable **IP Forwarding** on NVA NICs!). Azure picks routes by **Longest Prefix Match** first (`/32` beats `/24` beats `0.0.0.0/0`), breaking equal-prefix ties in strict order: **User-Defined Route -> BGP Route -> System Route**.',
        examples: [
          'Peering overlap check: `10.0.0.0/22` spans `10.0.0.0–10.0.3.255`, so peering it with `10.0.3.0/24` fails due to overlap, whereas `10.0.4.0/24` succeeds cleanly.',
          'Hub-and-Spoke NVA routing: Attach a UDR (`10.2.0.0/16 -> VirtualAppliance 10.0.1.4`) to Spoke-A’s subnet, enable **Allow Forwarded Traffic** on both peerings, and enable **IP Forwarding** on the Hub NVA NIC.',
          'Private Endpoint DNS: Resolving `mystorage.blob.core.windows.net` to `10.1.2.15` requires linking the `privatelink.blob.core.windows.net` Private DNS Zone to the querying VNet.',
        ],
        nonExamples: [
          'Expecting Spoke-A and Spoke-B to talk automatically merely because both are peered to Hub-VNet (VNet peering is non-transitive).',
          'Deploying a Service Endpoint expecting on-premises branch offices over Site-to-Site VPN to reach Azure Storage via a private IP address (requires Private Endpoint!).',
        ],
        misconception:
          'Administrators often forget that when routing traffic through a third-party firewall VM (Network Virtual Appliance) via a UDR, the traffic drops silently unless **IP Forwarding** is enabled both inside the Azure NIC resource AND inside the guest OS kernel.',
        dataRows: [
          ['VNet Peering Rules', 'Non-overlapping CIDRs · Non-transitive · Gateway Transit (Hub) + Use Remote (Spoke)', 'Assuming Hub-Spoke peering grants automatic Spoke-to-Spoke routing'],
          ['Service vs. Private EP', 'Service EP: free, PaaS public IP, VNet-only · Private EP: private VNet IP, on-prem ok', 'Using Service Endpoints when compliance mandates a private IP over VPN'],
          ['Route Precedence', '1st: Longest Prefix Match (/32 > /24 > /0) · Tie: UDR > BGP > System Route', 'Forgetting to enable IP Forwarding on an NVA NIC after attaching a UDR'],
        ],
        retrieval: [
          'What two VNet Peering flags must be paired on the Hub and Spoke so spokes share a single VPN Gateway located in the Hub?',
          'How does Azure select the winning route when both a `/24` BGP route and a `/26` User-Defined Route match a destination IP, versus when both are `/24`?',
        ],
        transfer:
          'Lock the connectivity rules: Peering = non-overlapping + non-transitive; Share Hub GW = Hub `Allow Gateway Transit` + Spoke `Use Remote Gateways`; Private IP for PaaS + on-prem access = `Private Endpoint` + `privatelink.*` DNS; Route winner = Longest Prefix, then `UDR > BGP > System`.',
        check: {
          prompt: 'Which Azure networking capability assigns an Azure SQL Database or Storage Account an internal RFC 1918 IP address inside your Virtual Network reachable over Site-to-Site VPN?',
          choices: [
            'Private Endpoint',
            'VNet Service Endpoint route',
            'Global VNet Peering link',
            'Public Standard Load Balancer',
          ],
          answerIndex: 0,
          rationale: 'Azure Private Link / Private Endpoint projects a PaaS resource directly into a private IP address in your VNet subnet, allowing private access from peered VNets and on-premises VPN/ExpressRoute.',
        },
      },
      {
        heading: 'Network Security Groups Priority Evaluation, Application Security Groups, Azure Bastion & Azure Firewall',
        keyTerms: ['nsg priority 100 4096 lowest wins', 'subnet and nic independent evaluation', 'application security group logical tag', 'azure bastion rdp ssh html5', 'azure firewall dnat network application'],
        content:
          'Layer-4 and Layer-7 perimeter security in Azure centers on four tightly coordinated services. **Network Security Groups (NSGs)** are **stateful** Layer-4 packet filters evaluated by priority (**100 to 4096**, **lowest number wins**, first match terminates processing!) ahead of default rules (`65000 AllowVnetInBound`, `65001 AllowAzureLoadBalancerInBound`, `65500 DenyAllInBound`). Crucially, when NSGs attach to **BOTH a Subnet and a VM NIC**, they evaluate **independently**: **Inbound** traffic must pass the Subnet NSG *AND* the NIC NSG; **Outbound** traffic must pass the NIC NSG *AND* the Subnet NSG (a Deny in either layer drops the packet!). Simplify rules without hardcoding IPs by grouping NICs into **Application Security Groups (ASGs)** (e.g., `ASG-Web -> ASG-App` on TCP 443—all NICs in an ASG must reside in the same VNet) and using Azure **Service Tags** (`Storage`, `AzureLoadBalancer`, `Internet`). Eliminate public RDP (3389) and SSH (22) exposure completely with **Azure Bastion** (deployed in `AzureBastionSubnet` >= `/26`, delivering TLS port-443 browser access; **Standard SKU** adds native RDP/SSH client tunneling and IP-based connections). For centralized hub inspection with FQDN filtering (`*.ubuntu.com`), Threat Intelligence, and TLS/IDPS (**Premium SKU**), deploy **Azure Firewall** (`AzureFirewallSubnet` >= `/26`), evaluating rule collections strictly in order: **DNAT -> Network -> Application**.',
        examples: [
          'NSG priority evaluation: Inbound Rule 150 (`Allow TCP 443`) beats Inbound Rule 300 (`Deny TCP 443`) because `150 < 300`; however, if the VM’s NIC NSG denies TCP 443 at priority 200, traffic is still blocked!',
          'ASG hygiene: Assigning web-tier NICs to `ASG-Web` and database NICs to `ASG-SQL` lets one NSG rule (`Source: ASG-Web, Dest: ASG-SQL, Port: 1433`) scale seamlessly as VMs are added.',
          'Firewall vs. NSG: Because NSGs filter strictly on IP/CIDR/Service Tags/Ports (Layer 4), allowing outbound HTTPS solely to `api.github.com` by FQDN requires **Azure Firewall** Application Rules.',
        ],
        nonExamples: [
          'Trying to filter outbound VM traffic by domain name (`*.windowsupdate.com`) inside a Network Security Group—NSGs cannot inspect FQDNs.',
          'Expecting a NIC-level `Allow` rule at priority 100 to override a Subnet-level `Deny` rule at priority 4000 (Subnet and NIC NSGs evaluate independently!).',
        ],
        misconception:
          'Many administrators think a lower-priority number on a VM’s NIC NSG overrides a higher-priority Deny on the Subnet NSG; in Azure, Subnet NSG and NIC NSG are two completely separate security checkpoints—traffic must be explicitly Allowed by **BOTH**!',
        dataRows: [
          ['NSG Priority & Scope', 'Custom 100-4096 (lowest wins) · Stateful · Inbound: Subnet->NIC · Outbound: NIC->Subnet', 'Assuming priority 100 Allow on a NIC overrides priority 500 Deny on the Subnet'],
          ['ASGs & Service Tags', 'ASG groups NICs inside 1 VNet · Service Tags track Azure IP ranges automatically', 'Attempting to span one Application Security Group across two peered VNets'],
          ['Bastion vs. Firewall', 'Bastion: TLS 443 RDP/SSH (no public VM IP) · Firewall: L4/L7 FQDN + DNAT->Net->App', 'Creating a Bastion subnet smaller than /26 or using NSGs for FQDN filtering'],
        ],
        retrieval: [
          'In what order are Subnet NSG and NIC NSG evaluated for inbound versus outbound traffic, and what happens if one allows while the other denies?',
          'In what strict order does Azure Firewall evaluate DNAT, Network, and Application rule collections?',
        ],
        transfer:
          'Apply the security checklist: L4 IP/Port -> `NSG` (100-4096 lowest wins, BOTH Subnet & NIC must Allow); group NICs cleanly -> `ASG`; no public RDP/SSH -> `Azure Bastion` (`/26`); outbound FQDN / centralized hub IDPS -> `Azure Firewall` (`DNAT -> Network -> App`).',
        check: {
          prompt: 'Which rule wins inside a single Azure Network Security Group when Rule A permits packets at priority 150 while Rule B blocks packets at priority 300 for the same TCP port?',
          choices: [
            'Priority 150 Allow',
            'Priority 300 Deny rule',
            'Default 65500 DenyAllInBound',
            'Default 65000 AllowVnetInBound',
          ],
          answerIndex: 0,
          rationale: 'Within a single NSG, rules are evaluated in ascending numerical priority order (100 to 4096) and processing stops at the first match, so priority 150 Allow wins over priority 300 Deny.',
        },
      },
      {
        heading: 'Azure Load Balancer (Basic vs. Standard, Health Probes) & Azure Application Gateway (Layer-7 Routing/WAF)',
        keyTerms: ['standard load balancer layer 4', 'health probe interval unhealthy threshold', 'ha ports internal load balancer', 'application gateway layer 7 path host', 'waf v2 prevention detection mode'],
        content:
          'Azure distributes traffic cleanly across **Layer-4 (Transport)** and **Layer-7 (HTTP/HTTPS)** load balancers. **Azure Load Balancer** operates at Layer 4 (TCP/UDP) using a 5-tuple hash (configurable to 2-tuple or 3-tuple Client IP session persistence). Always select **Standard SKU** (Basic is retired/deprecated): Standard supports up to 1,000 backend VMs across **Availability Zones**, requires **Standard Public IPs**, is **secure-by-default** (explicit NSG Allow rules required on backend subnets, and **Outbound Rules / NAT Gateway** recommended for predictable SNAT!), supports **HA Ports** on Internal Standard Load Balancers for active-active NVA firewalls, and uses TCP/HTTP/HTTPS **Health Probes** (detection time = `Interval x Unhealthy Threshold`, e.g., `15s x 2 = 30s`). For HTTP/HTTPS web apps needing **URL path-based routing** (`/images/*` vs. `/api/*`), **multi-site host-header routing**, **TLS/SSL termination**, **cookie-based session affinity**, URL rewriting, autoscaling, or **Web Application Firewall (WAF v2)** blocking OWASP SQLi/XSS attacks in Detection or Prevention mode, deploy **Azure Application Gateway** inside its own dedicated subnet.',
        examples: [
          'Health probe detection math: A Standard Load Balancer TCP probe with a `5-second` interval and `3` consecutive failures removes an unresponsive VM in `5 * 3 = 15 seconds`.',
          'Layer-7 routing choice: Routing `https://shop.contoso.com/video/*` to a media pool and `/checkout/*` to an App Service pool with OWASP CRS 3.2 WAF protection requires **Azure Application Gateway WAF_v2**.',
          'SNAT exhaustion fix: Replacing default outbound access on a high-connection backend pool with an **Azure Virtual Network NAT Gateway** (64,512 SNAT ports per Public IP) eliminates outbound SNAT port failures.',
        ],
        nonExamples: [
          'Trying to inspect HTTP URL paths (`/orders/*`) or terminate TLS certificates on an **Azure Standard Load Balancer** (Layer 4 cannot inspect HTTP payloads).',
          'Deploying **Azure Application Gateway** for non-HTTP/TCP database traffic on port 1433 or UDP gaming traffic (use **Standard Load Balancer** instead).',
        ],
        misconception:
          'Candidates often confuse **Azure Load Balancer** (regional Layer 4 TCP/UDP), **Azure Application Gateway** (regional Layer 7 HTTP/HTTPS + WAF), **Azure Front Door** (global Layer 7 HTTP/HTTPS CDN + WAF), and **Azure Traffic Manager** (global DNS-level routing).',
        dataRows: [
          ['Standard Load Balancer', 'Layer 4 TCP/UDP · Zone-redundant · Secure by default (NSG!) · HA Ports · Probes', 'Trying to do SSL offloading or /api path routing on a Standard Load Balancer'],
          ['Application Gateway v2', 'Layer 7 HTTP/HTTPS · Path/Host routing · SSL offload · Cookie affinity · WAF_v2', 'Placing regular workload VMs inside the dedicated Application Gateway subnet'],
          ['Global Routing Contrast', 'Traffic Manager: DNS-based (any protocol) · Front Door: Global L7 HTTP/WAF Anycast', 'Choosing Traffic Manager when instant HTTP path-based WAF failover is required'],
        ],
        retrieval: [
          'How do Azure Standard Load Balancer and Azure Application Gateway differ in OSI layer, TLS termination, and URL path routing?',
          'Why do backend VMs behind a Standard Public Load Balancer lose outbound internet connectivity unless explicitly configured, and what is the recommended outbound solution?',
        ],
        transfer:
          'Pick the exact balancer in 5 seconds: Regional TCP/UDP/Non-HTTP/NVA HA Ports -> `Standard Load Balancer`; Regional HTTP/HTTPS + Path/Host + SSL + WAF -> `Application Gateway WAF_v2`; Global HTTP/WAF -> `Front Door`; Global DNS (any protocol) -> `Traffic Manager`.',
        check: {
          prompt: 'Which regional Azure load-balancing service provides Layer-7 URL path-based routing, TLS termination, cookie-based session affinity, and integrated OWASP WAF protection?',
          choices: [
            'Application Gateway',
            'Standard Internal Load Balancer',
            'Azure Traffic Manager profile',
            'Virtual Network NAT Gateway',
          ],
          answerIndex: 0,
          rationale: 'Azure Application Gateway operates at Layer 7 (HTTP/HTTPS), delivering URL path and multi-site routing, SSL/TLS offloading, cookie affinity, and WAF v2 protection.',
        },
      },
      {
        heading: 'Azure Monitor (Metrics, Log Analytics KQL, Alerts, Action Groups), Network Watcher, Backup Vaults & Site Recovery',
        keyTerms: ['azure monitor metrics 93 days', 'log analytics workspace kql ama', 'action groups alert processing rules', 'network watcher ip flow next hop', 'recovery services vault backup asr'],
        content:
          'Operational excellence unites observability, network diagnostics, backup, and disaster recovery. **Azure Monitor** collects near-real-time numeric **Metrics** (retained **93 days**), **Activity Logs** (control-plane subscription events retained **90 days**—route via **Diagnostic Settings** to a **Log Analytics Workspace** or Storage Account for longer retention!), and rich telemetry collected via the **Azure Monitor Agent (AMA)** + **Data Collection Rules (DCRs)** into **Log Analytics** (30 days default, up to 730 days interactive, up to 12 years Archive), queried with **Kusto Query Language (KQL)** (`Perf | where CounterName == "% Processor Time" | summarize avg(CounterValue) by Computer`). Wire Metric, Log, and Activity Log **Alert Rules** to **Action Groups** (email, SMS, Webhook, Logic App, Azure Function; up to 5 per alert) and mute planned maintenance windows with **Alert Processing Rules**. Diagnose network faults using **Network Watcher**: **IP Flow Verify** (identifies exact blocking NSG rule), **Next Hop** (validates effective UDR/system route), **Connection Troubleshoot**, **NSG Flow Logs / VNet Flow Logs**, and **Packet Capture**. Protect workloads inside a **Recovery Services Vault** (same region as VMs; set LRS/ZRS/GRS **before** protecting items!): **Azure Backup** creates Instant Restore snapshots (1–5 days Standard, up to 30 days Enhanced with 4-hour RPO), long-term daily/weekly/monthly/yearly vault points, and **Soft Delete** (14 days default); **Azure Site Recovery (ASR)** replicates VMs continuously to a secondary region (5-minute crash-consistent / 1–12 hour app-consistent points) with isolated **Test Failovers** that never disrupt production. Finally, calculate **Composite SLA** (`SLA1 * SLA2`) and monthly downtime (`43,200 min * (1 - SLA)`): e.g., `99.95% * 99.99% = 99.94%` (`~25.92` minutes/month).',
        examples: [
          'Composite SLA math: A 99.95% Availability Set web tier depending on a 99.99% Azure SQL Database has a composite SLA of `0.9995 * 0.9999 = 0.99940005` (**99.94%**), allowing `43,200 * 0.0006 = 25.92` downtime minutes/month.',
          'Network Watcher triage: When a VM cannot reach TCP 1433 on a SQL VM, run **IP Flow Verify** to pinpoint the blocking NSG rule and **Next Hop** to confirm the effective UDR route.',
          'ASR validation: Executing a **Test Failover** in Azure Site Recovery spins up replicas inside an isolated non-production VNet without interrupting live replication or production traffic.',
        ],
        nonExamples: [
          'Deploying a Recovery Services Vault in `West US` to back up Azure VMs located in `East US` (Vault and VMs must be in the **same region** for Azure Backup; for **ASR**, the Vault lives in the *target* DR region!).',
          'Expecting Azure Activity Logs to retain subscription control-plane audit records beyond 90 days without exporting via Diagnostic Settings.',
        ],
        misconception:
          'Administrators frequently reverse Recovery Services Vault placement for Backup vs. Site Recovery: **Azure Backup** requires the Vault in the **SAME region** as the protected VMs, whereas **Azure Site Recovery (ASR)** requires the Vault in the **TARGET recovery region** so the vault survives if the primary region fails!',
        dataRows: [
          ['Monitor Retention & KQL', 'Metrics: 93d · Activity Log: 90d · Log Analytics: 30-730d (12yr Archive) · AMA + DCR', 'Leaving Activity Logs unexported when auditors demand 1-year retention'],
          ['Network Watcher Tools', 'IP Flow Verify (NSG rule) · Next Hop (effective route) · Connection Monitor · Flow Logs', 'Using Packet Capture first instead of instant IP Flow Verify for an NSG block'],
          ['Backup vs. ASR & SLA', 'Backup Vault = SAME region (14d Soft Delete) · ASR Vault = TARGET region · SLA1 x SLA2', 'Placing an ASR Recovery Services Vault in the primary region that might fail'],
        ],
        retrieval: [
          'Where must the Recovery Services Vault be located for Azure VM Backup versus Azure Site Recovery (ASR), and why?',
          'Compute the composite SLA and approximate monthly downtime minutes for two serial components rated at 99.95% and 99.95%.',
        ],
        transfer:
          'Nail Domain 4.5 instantaneously: NSG block -> `IP Flow Verify`; Route bug -> `Next Hop`; Mute maintenance alerts -> `Alert Processing Rule`; Backup Vault -> `SAME region`; ASR Vault -> `TARGET region` + isolated `Test Failover`; Serial SLA -> `SLA1 * SLA2`.',
        check: {
          prompt: 'Which Azure Network Watcher diagnostic tool verifies whether an inbound or outbound packet is permitted or blocked and names the exact Security Rule responsible?',
          choices: [
            'IP Flow Verify',
            'Effective Next Hop lookup',
            'VNet Flow Log export job',
            'Connection Monitor probe test',
          ],
          answerIndex: 0,
          rationale: 'Network Watcher IP Flow Verify evaluates packet 5-tuple parameters against effective Subnet and NIC NSGs and reports Allow/Deny along with the exact matching security rule name.',
        },
      },
    ],
  },
];

function buildAz104Diagrams() {
  return [
    {
      id: 'az104-diag-01-identities-governance',
      title: 'Azure Identities & Governance: Entra ID, RBAC Scope Inheritance, Management Groups, Policy & Locks',
      chapterId: 'az104-ch-01',
      unitId: 'az104-d1-identities-governance',
      caption: 'Visual governance map connecting Microsoft Entra ID Administrative Units and B2B, Azure RBAC additive inheritance, 6-level Management Group hierarchy, Azure Policy effects, and Locks versus Tags.',
      altText: 'Diagram detailing Microsoft Entra ID dynamic groups, B2B guests, and Administrative Units, Azure RBAC Owner Contributor Reader and custom roles, 6-level Management Group hierarchy and Resource Move rules, Azure Policy Deny Audit Modify and DeployIfNotExists effects, and CanNotDelete versus ReadOnly locks, non-inheriting tags, and Cost Budgets.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 260" role="img" aria-label="Azure Entra ID, RBAC, Management Groups, Azure Policy and Resource Locks"><rect width="720" height="260" fill="#f8fafc" rx="12"/><text x="360" y="28" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="bold" fill="#0f172a">D1: Entra ID, Azure RBAC, Hierarchy, Policy &amp; Cost Governance</text><rect x="24" y="48" width="326" height="190" rx="10" fill="#eff6ff" stroke="#1d4ed8" stroke-width="2"/><text x="187" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#1e3a8a">Entra ID &amp; Azure RBAC</text><text x="187" y="98" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#1d4ed8">Tenant Root -&gt; Mgmt Group (6) -&gt; Sub -&gt; RG -&gt; Res</text><text x="187" y="122" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Dynamic Groups (P1/P2) · B2B Guest · Admin Units</text><text x="187" y="146" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Owner (RBAC) · Contributor · Reader · User Access</text><text x="187" y="170" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">RBAC: Additive Allow · NotActions != Deny</text><text x="187" y="194" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Deny Assignments Override All · 4,000 / Sub</text><text x="187" y="218" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#1e3a8a">Resource Move: RG/Sub Only (Locks Both RGs)</text><rect x="370" y="48" width="326" height="190" rx="10" fill="#ecfdf5" stroke="#047857" stroke-width="2"/><text x="533" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#064e3b">Azure Policy, Locks, Tags &amp; Cost</text><text x="533" y="98" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#047857">Deny · Audit · Modify · DeployIfNotExists (DINE)</text><text x="533" y="122" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Modify/DINE Existing = Managed ID + Remediation</text><text x="533" y="146" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Exemptions: Waiver vs. Mitigated (Audit Tracked)</text><text x="533" y="170" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Locks Inherit &amp; Beat Owner (ReadOnly = No listKeys)</text><text x="533" y="194" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Tags: Max 50 · Do NOT Auto-Inherit (Use Policy)</text><text x="533" y="218" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#064e3b">Budgets Alert Only (Wire Action Group to Stop VMs)</text></svg>',
    },
    {
      id: 'az104-diag-02-storage-management',
      title: 'Azure Storage Architecture: Redundancy Replicas, Blob Tiers, SAS/RBAC, Azure Files & Data Movement',
      chapterId: 'az104-ch-02',
      unitId: 'az104-d2-storage-management',
      caption: 'Visual storage operations map uniting 3 vs. 6 replica redundancy, 0/30/90/180-day Blob access tier retention, SAS/Entra/CMK security, Azure Files/File Sync, and AzCopy/Data Box migration.',
      altText: 'Diagram summarizing Azure Storage LRS and ZRS 3 copies versus GRS and GZRS 6 copies, Blob Hot Cool Cold Archive 0 30 90 180 day minimum retention and rehydration, User Delegation versus Service and Account SAS with Stored Access Policies and Key Vault CMK, Azure Files SMB 445 NFS v4.1 and Azure File Sync Cloud Tiering, and AzCopy versus Import/Export and Data Box 80 TB.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 260" role="img" aria-label="Azure Storage Redundancy, Blob Tiers, SAS, Azure Files and Data Movement"><rect width="720" height="260" fill="#f8fafc" rx="12"/><text x="360" y="28" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="bold" fill="#0f172a">D2: Storage Redundancy, Blob Tiers, Security, Files &amp; Transfer</text><rect x="24" y="48" width="326" height="190" rx="10" fill="#fef2f2" stroke="#dc2626" stroke-width="2"/><text x="187" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#991b1b">Redundancy &amp; Blob Lifecycle Tiers</text><text x="187" y="98" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#b91c1c">3 Copies: LRS (1 DC), ZRS (3 AZ) | 6: GRS, GZRS</text><text x="187" y="122" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">RA-GRS / RA-GZRS = Read Secondary Endpoint</text><text x="187" y="146" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Unplanned Failover -&gt; Reverts Account to LRS</text><text x="187" y="170" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#991b1b">Early Delete: Hot 0d · Cool 30d · Cold 90d · Arch 180d</text><text x="187" y="194" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Archive = Offline · Rehydrate Std(&lt;=15h) / High(&lt;1h)</text><text x="187" y="218" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#7f1d1d">Lifecycle JSON · Soft Delete (1-365d) · WORM Lock</text><rect x="370" y="48" width="326" height="190" rx="10" fill="#f5f3ff" stroke="#6d28d9" stroke-width="2"/><text x="533" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#4c1d95">Access Control, Azure Files &amp; Tools</text><text x="533" y="98" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#5b21b6">Best: Entra RBAC -&gt; User Delegation SAS (&lt;=7d)</text><text x="533" y="122" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Service SAS + Stored Access Policy (Max 5/Cont)</text><text x="533" y="146" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">CMK: Key Vault Soft Delete + Purge Protection</text><text x="533" y="170" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Files: SMB 445 · NFS 4.1 (Prem) · Snapshots (&lt;=200)</text><text x="533" y="194" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">File Sync: 1 Cloud EP + Cloud Tiering Free Space %</text><text x="533" y="218" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#4c1d95">AzCopy (CLI/S2S) · Import/Export · Data Box (80 TB)</text></svg>',
    },
    {
      id: 'az104-diag-03-compute-deployment',
      title: 'Azure Compute Deployment: ARM/Bicep, VMs & Availability Sets/Zones, VMSS, App Service & Containers',
      chapterId: 'az104-ch-03',
      unitId: 'az104-d3-compute-deployment',
      caption: 'Visual compute administration guide linking ARM/Bicep deployment modes, VM availability SLAs and FD/UD survival math, VMSS Flexible/Rolling upgrades, App Service slots, and ACR/ACI/ACA.',
      altText: 'Diagram covering ARM and Bicep Incremental versus Complete modes and What-If, Azure VM 99.9 to 99.99 percent SLAs with Availability Set Fault and Update Domain math and Encryption at Host, VMSS Flexible versus Uniform orchestration with Rolling upgrades and Autoscale Cooldown, App Service Standard 5 slots and Premium 20 slots with slot-sticky settings, and ACR Premium, ACI, and Azure Container Apps KEDA scale-to-zero.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 260" role="img" aria-label="Azure ARM Bicep, Virtual Machines, Scale Sets, App Service and Containers"><rect width="720" height="260" fill="#f8fafc" rx="12"/><text x="360" y="28" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="bold" fill="#0f172a">D3: ARM/Bicep, VMs, Scale Sets, App Service &amp; Containers</text><rect x="24" y="48" width="326" height="190" rx="10" fill="#fff7ed" stroke="#c2410c" stroke-width="2"/><text x="187" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#7c2d12">ARM/Bicep · VMs · Scale Sets</text><text x="187" y="98" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#9a3412">Incremental (Keep) vs. Complete (DELETE Unlisted)</text><text x="187" y="122" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Bicep (No State File) · What-If · Key Vault Refs</text><text x="187" y="146" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">SLA: 1 Prem 99.9% · AvSet 99.95% · Zones 99.99%</text><text x="187" y="170" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">AvSet: &lt;=3 FD / &lt;=20 UD · Online = N - ceil(N/D)</text><text x="187" y="194" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">VMSS: Flexible (Mixed) · Rolling (+Health) · Cooldown</text><text x="187" y="218" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#7c2d12">Deallocate Stops Billing · Encryption at Host</text><rect x="370" y="48" width="326" height="190" rx="10" fill="#eef2ff" stroke="#4338ca" stroke-width="2"/><text x="533" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#312e81">App Service &amp; Container Stack</text><text x="533" y="98" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#4338ca">Slots/Autoscale: Std (5) · Prem (20) · Sticky Settings</text><text x="533" y="122" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Slot Swap: Apply Prod Sticky -&gt; Warm Up -&gt; VIP Flip</text><text x="533" y="146" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">VNet Integration (Out) vs. Private Endpoint (In)</text><text x="533" y="170" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">ACR: Premium (Geo-Rep/PL) · AcrPull MI · ACR Tasks</text><text x="533" y="194" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">ACI: Fast Container Group + Azure Files (No Scale)</text><text x="533" y="218" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#312e81">ACA: Serverless HTTPS · KEDA Scale-to-0 · Revisions</text></svg>',
    },
    {
      id: 'az104-diag-04-networking-monitoring',
      title: 'Azure Networking & Operations: 5-IP CIDR Math, Peering/Private Link, NSG/LB/AppGW & Monitor/Backup/ASR',
      chapterId: 'az104-ch-04',
      unitId: 'az104-d4-networking-monitoring',
      caption: 'Visual network and operations blueprint linking Azure 5-IP CIDR math, non-transitive peering and UDR precedence, NSG/Bastion/Firewall, Standard LB vs. App Gateway WAF, and Monitor/Backup/ASR.',
      altText: 'Diagram detailing Azure CIDR usable IPs equals 2 to the 32 minus prefix minus 5, VNet Peering Gateway Transit, Private Endpoints, and Longest Prefix plus UDR greater than BGP greater than System routing, NSG 100 to 4096 independent Subnet and NIC checks, Standard Load Balancer versus Application Gateway WAF v2, and Azure Monitor 93 and 90 day retention, Network Watcher IP Flow Verify, Backup same-region versus ASR target-region vaults, and Composite SLA.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 260" role="img" aria-label="Azure Virtual Networking, Routing, Security, Load Balancing and Monitoring"><rect width="720" height="260" fill="#f8fafc" rx="12"/><text x="360" y="28" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="bold" fill="#0f172a">D4: Virtual Networking, Security, Load Balancing &amp; Resilience</text><rect x="24" y="48" width="326" height="190" rx="10" fill="#ecfdf5" stroke="#047857" stroke-width="2"/><text x="187" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#064e3b">VNet CIDR, Peering, NSG &amp; Balancers</text><text x="187" y="98" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#047857">Usable IPs = 2^(32-p) - 5 (/26=59, /24=251)</text><text x="187" y="122" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Peering: Non-Overlap · Non-Transitive · GW Transit</text><text x="187" y="146" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Routes: Longest Prefix -&gt; UDR &gt; BGP &gt; System</text><text x="187" y="170" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">NSG: 100-4096 (Lowest) · Subnet &amp; NIC BOTH Allow</text><text x="187" y="194" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Bastion (/26) · Firewall (DNAT -&gt; Net -&gt; App)</text><text x="187" y="218" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#064e3b">Std LB (L4, Probes, HA Ports) vs. AppGW (L7, WAF)</text><rect x="370" y="48" width="326" height="190" rx="10" fill="#fefce8" stroke="#a16207" stroke-width="2"/><text x="533" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#713f12">Monitor, Watcher, Backup, ASR &amp; SLA</text><text x="533" y="98" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Metrics (93d) · Activity Log (90d) · Log Analytics</text><text x="533" y="122" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">AMA + DCR · KQL · Action Groups · Alert Rules</text><text x="533" y="146" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#854d0e">Watcher: IP Flow Verify (NSG) · Next Hop (UDR)</text><text x="533" y="170" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Backup Vault = SAME Region (14d Soft Delete)</text><text x="533" y="194" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">ASR Vault = TARGET Region · Isolated Test Failover</text><text x="533" y="218" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#713f12">Composite SLA = SLA1 x SLA2 · Down = 43,200(1-SLA)</text></svg>',
    },
  ];
}

module.exports = { AZ104_CHAPTER_SPECS, buildAz104Diagrams };
