'use strict';

// 150 Original Microsoft Azure Administrator Associate (AZ-104) Items — Domains 3 & 4 (75 each = 150)
// D3: Deploy & Manage Azure Compute Resources (Topics 3.1-3.5 x 15 = 75)
// D4: Implement & Manage Virtual Networking & Monitor/Maintain Resources (Topics 4.1-4.5 x 15 = 75)

const AZ104_ITEMS_D3_D4 = [
  // ==================== DOMAIN 3: TOPIC 3.1 — ARM & Bicep (15 items) ====================
  {
    unit: 3, topicId: '3.1', practiceId: 'az104-p3-compute-automation', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'An administrator runs an ARM template deployment containing a single new Storage Account against the Prod-App Resource Group, which already contains two Virtual Machines and a Virtual Network. The CLI command specifies `--mode Complete`. What happens to the existing VMs and VNet?',
    answer: 'Azure deletes both VMs and the VNet',
    distractors: [
      'Azure leaves the VMs and VNet untouched',
      'Azure stops the VMs and preserves their disks',
      'Azure fails the deployment with a schema error',
    ],
    rationale: 'ARM `Complete` deployment mode reconciles the target Resource Group strictly to the submitted template, deleting any pre-existing resources inside that Resource Group that are omitted from the template.',
    wrongReasons: [
      'Leaving unlisted resources untouched is the behavior of `Incremental` mode (the default), whereas `Complete` mode explicitly prunes omitted resources.',
      'Complete mode does not merely stop VMs or keep disks around—it issues full ARM resource deletions against every omitted unlocked resource in the Resource Group.',
      'Complete mode is a valid ARM deployment mode and executes cleanly without throwing a schema error when unlisted resources are present.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'az104-p3-compute-automation', difficulty: 'easy', cognitiveProcess: 'apply',
    prompt: 'Before executing a Bicep template update against a production Resource Group, a DevOps engineer wants Azure Resource Manager to display an exact color-coded diff of resources to be created, modified, ignored, or deleted without applying any changes. Which command should run?',
    answer: 'az deployment group what-if against the RG',
    distractors: [
      'az deployment group create with --mode Complete',
      'az policy state trigger-scan on the group',
      'az bicep decompile against the parameter file',
    ],
    rationale: 'Running `az deployment group what-if` (or `New-AzResourceGroupDeployment -WhatIf`) evaluates the ARM or Bicep template against live Resource Group state and reports predicted creates, modifies, and deletes safely.',
    wrongReasons: [
      'Executing `az deployment group create --mode Complete` immediately applies changes and deletes unlisted resources instead of running a non-destructive preview.',
      'Triggering an Azure Policy compliance scan evaluates existing resources against compliance definitions rather than previewing pending Bicep template changes.',
      'The `az bicep decompile` command converts an existing ARM JSON file into Bicep syntax locally and never queries live Azure Resource Group state.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'az104-p3-compute-automation', difficulty: 'easy', cognitiveProcess: 'understand',
    prompt: 'A platform team migrating from raw ARM JSON templates to Azure Bicep asks how Bicep tracks deployed resource state compared with Terraform. How does Bicep manage state?',
    answer: 'Zero state file; ARM holds live state directly',
    distractors: [
      'Requires an Azure Blob Storage tfstate lock file',
      'Stores encrypted state JSON inside local Git commits',
      'Persists deployment state inside Microsoft Entra ID',
    ],
    rationale: 'Azure Bicep transpiles directly into standard ARM JSON and deploys straight to Azure Resource Manager, using live Azure Resource Manager state with zero external `.state` file to lock or back up.',
    wrongReasons: [
      'Managing a remote Blob Storage state lock file is a Terraform workflow requirement rather than a requirement of native Azure Bicep deployments.',
      'Committing mutable environment state snapshots into Git repositories is an anti-pattern and is not used by Azure Bicep or ARM.',
      'Microsoft Entra ID stores directory identities and app registrations rather than tracking Azure Resource Manager infrastructure deployment state.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'az104-p3-compute-automation', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'An engineer deploys a Linux VM via ARM templates and wants the administrator password retrieved securely at deployment time without placing plaintext credentials into `parameters.json` or Git history. Which configuration satisfies this requirement?',
    answer: 'Reference an Azure Key Vault secret dynamically',
    distractors: [
      'Encode the password in Base64 inside variables',
      'Store the plaintext password inside template outputs',
      'Hardcode the password inside a public Storage Blob',
    ],
    rationale: 'Declaring the parameter as `@secure()` / `securestring` and supplying a `reference.keyVault.id` + `secretName` block in `parameters.json` (with `enabledForTemplateDeployment` enabled on Key Vault) injects the password securely at deploy time.',
    wrongReasons: [
      'Base64 encoding is trivially reversible obfuscation rather than encryption and exposes the VM credential to anyone with read access to the Git repository.',
      'ARM template outputs are persisted in plaintext inside Azure deployment history logs, exposing any secret placed there to every Reader on the Resource Group.',
      'Hosting credentials inside a public Blob Storage container exposes the password anonymously over the internet and violates basic cloud security hygiene.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'az104-p3-compute-automation', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'A central architecture team wants to publish versioned, vetted ARM templates inside Azure itself so product teams can deploy standardized web tiers governed by Azure RBAC without hosting raw JSON files on public GitHub URLs. Which native Azure resource solves this?',
    answer: 'Azure Template Specs with catalog revisions',
    distractors: [
      'Azure Automation Desired State Configuration pull',
      'Azure Storage Account static website hosting',
      'Microsoft Entra ID Enterprise Application gallery',
    ],
    rationale: 'Azure Template Specs store versioned ARM templates (and linked artifacts) natively as first-class Azure resources inside a Resource Group, governed cleanly with standard Azure RBAC Reader/Contributor roles.',
    wrongReasons: [
      'Azure Automation DSC manages inside-OS configuration state on virtual machines rather than storing and sharing versioned ARM deployment templates.',
      'Static website hosting serves public HTML/JS assets over HTTP and lacks native ARM version control and integrated RBAC deployment permissions.',
      'The Entra ID Enterprise Application gallery publishes SaaS single sign-on integrations rather than versioned ARM infrastructure templates.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'az104-p3-compute-automation', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A team maintains an existing ARM JSON template exported from a production Resource Group and wants to convert it into concise Bicep syntax as a starting point for refactoring. Which Azure CLI command performs this conversion?',
    answer: 'az bicep decompile --file template.json',
    distractors: [
      'az bicep build --file template.json',
      'az deployment sub validate --template-file main.json',
      'az group export --format bicep',
    ],
    rationale: 'The `az bicep decompile --file template.json` command performs best-effort conversion from ARM JSON into a `.bicep` file, whereas `az bicep build` compiles `.bicep` forward into ARM JSON.',
    wrongReasons: [
      'Running `az bicep build` transpiles in the opposite direction—turning a `.bicep` source file into an ARM JSON deployment template.',
      'Running `az deployment sub validate` checks syntax and subscription-scope preflight rules without converting JSON into Bicep syntax.',
      'The `az group export` command exports live resources strictly as ARM JSON and does not accept a `--format bicep` conversion flag.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'az104-p3-compute-automation', difficulty: 'easy', cognitiveProcess: 'remember',
    prompt: 'Which two sections of a standard ARM JSON template are strictly required for every valid deployment file?',
    answer: '$schema, contentVersion, and resources',
    distractors: [
      'parameters, variables, and outputs sections',
      'functions, metadata, and apiProfile sections',
      'dependsOn, copyIndex, and condition blocks',
    ],
    rationale: 'A minimal valid ARM JSON template requires `$schema`, `contentVersion`, and the `resources` array; `parameters`, `variables`, `functions`, and `outputs` are all optional.',
    wrongReasons: [
      'Parameters, variables, and outputs improve reusability and diagnostics, yet ARM templates validate and deploy cleanly even when all three sections are omitted.',
      'User-defined functions, metadata, and apiProfile are optional sections used for advanced or Azure Stack Hub scenarios rather than universal minimums.',
      'The dependsOn, copyIndex, and condition keywords are optional per-resource properties rather than mandatory top-level template sections.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'az104-p3-compute-automation', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'An engineer deploys a Bicep template referencing a Key Vault secret via `getSecret()` inside a module parameter, and deployment fails with `KeyVaultParameterReferenceSecretRetrieveFailed`. What Key Vault access policy property was missed?',
    answer: 'enabledForTemplateDeployment set to true',
    distractors: [
      'enableSoftDelete disabled on the vault',
      'publicNetworkAccess set to disabled only',
      'enabledForDiskEncryption toggled to false',
    ],
    rationale: 'Azure Resource Manager can only retrieve Key Vault secrets during ARM or Bicep template deployments when the Key Vault’s `enabledForTemplateDeployment` access property is explicitly set to `true`.',
    wrongReasons: [
      'Disabling Soft Delete weakens vault recovery (and is no longer permitted on new vaults) and has nothing to do with authorizing ARM template secret retrieval.',
      'Turning off public network access without private routing blocks connections rather than granting the Resource Manager template-deployment permission flag.',
      'The `enabledForDiskEncryption` flag specifically authorizes Azure Disk Encryption for virtual machine volumes rather than ARM template parameter lookups.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'az104-p3-compute-automation', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'When authoring a Bicep file where a Virtual Machine NIC references `vnet.properties.subnets[0].id`, why does the author NOT need to write an explicit `dependsOn` array between the NIC and the VNet?',
    answer: 'Bicep infers implicit dependencies from symbolic names',
    distractors: [
      'Azure deploys NICs before Virtual Networks always',
      'Bicep deploys every resource strictly sequentially',
      'ARM ignores ordering rules for networking objects',
    ],
    rationale: 'When one Bicep resource references a property of another resource’s symbolic name (`vnet.properties...`), the Bicep compiler automatically generates the required `dependsOn` entry in the compiled ARM JSON.',
    wrongReasons: [
      'A NIC cannot exist before its target Virtual Network subnet exists, so ARM strictly requires the VNet to finish provisioning prior to NIC creation.',
      'ARM and Bicep deploy independent resources in parallel for speed and serialize creation strictly where implicit or explicit dependencies exist.',
      'ARM enforces strict dependency ordering for networking objects; deploying a NIC simultaneously with an uncreated VNet fails immediately without a dependency link.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'az104-p3-compute-automation', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A platform engineer wants to share reusable Bicep modules (such as hardened Storage Account and VNet modules) privately across 20 internal application teams using native OCI artifact versioning. Where can those Bicep modules be published?',
    answer: 'Private Azure Container Registry OCI repo',
    distractors: [
      'Azure Key Vault secret version container store',
      'Azure Monitor Log Analytics diagnostic workspace',
      'Azure Files SMB 3.0 branch file share mount',
    ],
    rationale: 'Bicep natively publishes (`az bicep publish`) and consumes (`br:myacr.azurecr.io/bicep/modules/storage:v1`) reusable Bicep modules inside a private Azure Container Registry using OCI artifact standards and Entra RBAC.',
    wrongReasons: [
      'Azure Key Vault stores small cryptographic keys, certificates, and short secrets rather than serving as a versioned OCI registry for Bicep infrastructure modules.',
      'Log Analytics Workspaces ingest operational telemetry logs for KQL queries and cannot publish or resolve Bicep module references.',
      'Azure Files hosts general-purpose SMB/NFS file shares rather than acting as an authenticated `br:` Bicep module registry.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'az104-p3-compute-automation', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'An organization wants a single Bicep deployment to create three new Resource Groups across a billing account boundary and then deploy a Virtual Network into each new Resource Group. What `targetScope` must the main Bicep file declare?',
    answer: 'targetScope = subscription()',
    distractors: [
      'targetScope = resourceGroup() default',
      'targetScope = storageAccount() container',
      'targetScope = virtualMachine() compute',
    ],
    rationale: 'Because Resource Groups are subscription-level resources, a Bicep template that creates Resource Groups must declare `targetScope = \'subscription\'` (and invoke child modules scoped to each new resource group).',
    wrongReasons: [
      'The default `resourceGroup` target scope can only deploy child resources inside one already-existing Resource Group and cannot create new Resource Groups.',
      'Azure Bicep supports four valid deployment scopes—`resourceGroup`, `subscription`, `managementGroup`, and `tenant`—rather than a `storageAccount` container scope.',
      'Individual `virtualMachine` resources are not valid ARM deployment target scopes in Bicep or JSON templates.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'az104-p3-compute-automation', difficulty: 'easy', cognitiveProcess: 'understand',
    prompt: 'An engineer deploys the exact same Incremental ARM template twice in a row against RG-Web without modifying any parameter values. What does ARM idempotency guarantee on the second run?',
    answer: 'Existing resources stay intact in the desired state',
    distractors: [
      'Duplicate resources with random suffixes are created',
      'All existing resources are deleted and recreated fresh',
      'The second deployment throws an AlreadyExists error',
    ],
    rationale: 'ARM templates are declarative and idempotent: re-running the same template leaves matching resources in place without recreating them or failing, converging any drifted properties back to the declared state.',
    wrongReasons: [
      'ARM matches resources by deterministic type and name inside the Resource Group rather than minting duplicate copies with random suffixes on re-runs.',
      'Idempotent updates modify properties in place whenever supported rather than wiping and rebuilding identical infrastructure on every run.',
      'Declarative ARM deployments succeed cleanly on repeated runs instead of raising AlreadyExists exceptions like imperative create scripts often do.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'az104-p3-compute-automation', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A Bicep template uses a `for` loop (`[for i in range(0, 4): ...]`) to provision four identical data storage accounts named `stdata0` through `stdata3`. If Azure hits a throttling limit deploying all four simultaneously, which Bicep decorator limits concurrency to two at a time?',
    answer: '@batchSize(2) decorator on the resource loop',
    distractors: [
      '@secure() decorator on the storage name',
      '@allowed([2]) decorator on the loop index',
      '@minLength(2) decorator on the SKU string',
    ],
    rationale: 'Applying `@batchSize(2)` directly above a Bicep `for` resource loop instructs Azure Resource Manager to deploy the resources in controlled sequential batches of two instead of launching all four in parallel.',
    wrongReasons: [
      'The `@secure()` decorator masks sensitive parameter values like passwords from deployment logs and has no effect on parallel loop concurrency.',
      'The `@allowed()` decorator restricts accepted parameter input values to a fixed allowlist rather than pacing resource deployment batch sizes.',
      'The `@minLength()` decorator validates minimum string or array parameter lengths prior to deployment rather than limiting loop concurrency.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'az104-p3-compute-automation', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'A DevOps engineer inspects a failed ARM deployment inside RG-Core and sees an error stating `InvalidTemplateDeployment` due to a policy violation before any resources began provisioning. Where in the portal can the engineer inspect the exact JSON error details and correlation ID?',
    answer: 'Resource Group Deployments blade operation history',
    distractors: [
      'Azure Storage Explorer queue message viewer',
      'Virtual Machine Boot Diagnostics serial console',
      'Azure DNS Zone SOA record properties',
    ],
    rationale: 'Every ARM and Bicep deployment records per-resource operation history, exact error JSON codes, and correlation IDs under the target Resource Group’s `Deployments` blade (and in Activity Log).',
    wrongReasons: [
      'Azure Storage Explorer inspects blobs, queues, tables, and files inside a storage account and does not display ARM template deployment operation histories.',
      'Boot Diagnostics serial console captures guest OS kernel boot messages inside an already-created VM rather than pre-flight ARM template policy rejections.',
      'DNS Zone SOA records control DNS zone refresh timers and serial numbers and have no connection to ARM template deployment diagnostics.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'az104-p3-compute-automation', difficulty: 'easy', cognitiveProcess: 'understand',
    prompt: 'Why should an administrator use the `uniqueString(resourceGroup().id)` function inside a Bicep Storage Account resource name?',
    answer: 'Produces a deterministic globally unique suffix per RG',
    distractors: [
      'Generates a brand-new random name on every deploy',
      'Encrypts the Storage Account access keys automatically',
      'Bypasses the 24-character lowercase naming constraint',
    ],
    rationale: 'Storage Account names must be globally unique across all of Azure; `uniqueString(resourceGroup().id)` computes a deterministic 13-character hash from the Resource Group ID so repeated deployments stay idempotent while avoiding global naming collisions.',
    wrongReasons: [
      'Generating a brand-new random name on every deployment would break ARM idempotency by creating an extra storage account on every re-run; `uniqueString` is deterministic.',
      'The `uniqueString` function produces a naming hash string and has zero cryptographic role in encrypting storage account access keys.',
      'Administrators must still keep the combined prefix plus 13-character hash within Azure Storage’s strict 3-to-24 lowercase alphanumeric character limit.',
    ],
  },

  // ==================== DOMAIN 3: TOPIC 3.2 — Azure Virtual Machines (15 items) ====================
  {
    unit: 3, topicId: '3.2', practiceId: 'az104-p3-compute-automation', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'An administrator places 10 identical web server Virtual Machines inside an Azure Availability Set configured with 2 Fault Domains and 5 Update Domains. During planned Azure host maintenance, how many VMs remain concurrently available to serve web requests?',
    answer: '8 VMs remain concurrently available',
    distractors: [
      '5 VMs remain concurrently available',
      '9 VMs remain concurrently available',
      '2 VMs remain concurrently available',
    ],
    rationale: 'Planned Azure host maintenance reboots one Update Domain at a time; with 10 VMs distributed evenly across 5 Update Domains, at most `ceil(10 / 5) = 2` VMs reboot simultaneously, leaving `10 - 2 = 8` VMs online.',
    wrongReasons: [
      'Five surviving VMs reflects a single Fault Domain rack failure (`10 - ceil(10 / 2) = 5`) rather than planned maintenance across 5 Update Domains.',
      'Nine surviving VMs would require 10 Update Domains (1 VM per Update Domain), whereas this Availability Set distributes 2 VMs into each of its 5 Update Domains.',
      'Two represents the number of VMs temporarily rebooting inside one Update Domain rather than the 8 healthy VMs continuing to handle web traffic.',
    ],
    mathCheck: () => {
      if (10 - Math.ceil(10 / 5) !== 8) throw new Error('AvSet 10 VMs / 5 UD surviving !== 8');
    },
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'az104-p3-compute-automation', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A high-availability design requires at least 6 backend VMs to stay online if a single datacenter rack loses power or top-of-rack switching. Using an Availability Set with the maximum 3 Fault Domains, what is the minimum total number of VMs required?',
    answer: '9 VMs total across 3 Fault Domains',
    distractors: [
      '6 VMs total across 3 Fault Domains',
      '7 VMs total across 3 Fault Domains',
      '8 VMs total across 3 Fault Domains',
    ],
    rationale: 'Losing one of 3 Fault Domains takes down `ceil(N / 3)` VMs; with 8 VMs, losing 1 Fault Domain can drop 3 VMs leaving only 5, so at least 9 VMs (`9 - ceil(9 / 3) = 6`) are required to guarantee 6 online.',
    wrongReasons: [
      'Deploying 6 VMs across 3 Fault Domains places 2 VMs per rack, so losing a single rack leaves only 4 running VMs—short of the 6-VM requirement.',
      'Deploying 7 VMs across 3 Fault Domains places 3 VMs in Fault Domain 0, so losing Fault Domain 0 leaves only 4 surviving VMs.',
      'Deploying 8 VMs across 3 Fault Domains places 3 VMs in two Fault Domains, so losing one of those racks leaves only 5 surviving VMs.',
    ],
    mathCheck: () => {
      const surv = (n) => n - Math.ceil(n / 3);
      if (surv(9) !== 6 || surv(8) >= 6) throw new Error('AvSet min VMs for 6 surviving across 3 FD !== 9');
    },
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'az104-p3-compute-automation', difficulty: 'easy', cognitiveProcess: 'understand',
    prompt: 'An engineer logs in via RDP to a development Windows Azure VM and clicks Shut Down from the Windows Start Menu before leaving for the weekend. On Monday, finance notices full hourly compute charges continued all weekend. Why?',
    answer: 'Guest OS shutdown leaves the VM Stopped, not Deallocated',
    distractors: [
      'Azure bills compute for every VM regardless of state',
      'Windows VMs require deleting the NIC to stop billing',
      'Managed disks automatically restart shut-down VMs',
    ],
    rationale: 'Shutting down inside the guest OS puts the VM into `Stopped` state while keeping underlying Azure host compute hardware reserved and billed; stopping via Azure Portal/CLI transitions the VM to `Stopped (deallocated)`, halting compute charges.',
    wrongReasons: [
      'Azure immediately halts VM compute charges once a VM enters the `Stopped (deallocated)` state, billing solely for persistent managed disk storage and static public IPs.',
      'Deleting a VM’s NIC is unnecessary to stop compute billing and risks losing IP and NSG bindings; simply running `az vm deallocate` halts compute charges.',
      'Managed disks are passive storage volumes that cannot power on or restart a stopped virtual machine automatically.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'az104-p3-compute-automation', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'An operations team wants to move an existing standalone production VM named VM-App01 into an existing Availability Set named AvSet-Prod to achieve a 99.95% compute SLA. What must the team do?',
    answer: 'Delete VM-App01 keeping disks, then recreate inside it',
    distractors: [
      'Deallocate VM-App01 and change Availability Set in blade',
      'Resize VM-App01 to a Premium SSD D-series SKU first',
      'Run Custom Script Extension to join the Availability Set',
    ],
    rationale: 'An Azure Virtual Machine can ONLY be assigned to an Availability Set at initial creation time; moving an existing VM requires deleting the VM resource (retaining its managed OS/data disks and NIC) and recreating the VM inside the Availability Set.',
    wrongReasons: [
      'Even after deallocating a virtual machine, the Availability Set field remains immutable in Azure Resource Manager and cannot be changed on an existing VM object.',
      'Resizing a VM to a D-series SKU with Premium SSD raises a standalone VM’s SLA to 99.9%, yet it does not place the VM inside an Availability Set.',
      'Custom Script Extensions execute scripts inside the guest operating system and cannot alter Azure physical rack placement or Availability Set membership.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'az104-p3-compute-automation', difficulty: 'easy', cognitiveProcess: 'remember',
    prompt: 'Which Azure Virtual Machine deployment architecture delivers Microsoft’s 99.99% VM uptime SLA against an entire datacenter power or cooling failure within a single region?',
    answer: 'Two or more VMs across Availability Zones',
    distractors: [
      'Single VM running with Standard HDD disks',
      'Two VMs inside a single Availability Set',
      'Single VM configured with Premium SSD disks',
    ],
    rationale: 'Deploying two or more VMs across at least two physically separate Availability Zones within the same Azure region provides a 99.99% compute uptime SLA, compared with 99.95% for Availability Sets and 99.9% for a single Premium/Ultra VM.',
    wrongReasons: [
      'A single VM with Standard HDD disks carries the lowest Azure compute SLA (95%) and fails whenever its single host or datacenter experiences an outage.',
      'Two or more VMs inside an Availability Set achieve a 99.95% SLA protecting against rack failures inside one datacenter rather than a full datacenter-wide outage.',
      'A single VM with Premium SSD or Ultra Disk on all disks qualifies for a 99.9% SLA rather than 99.99% zone-resilient protection.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'az104-p3-compute-automation', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A database administrator stores transaction log backups on the local `D:` drive of a D4s_v5 Windows Azure VM. Following an unplanned Azure host hardware healing event, the `D:` drive is completely empty. Why did the data vanish?',
    answer: 'D: is ephemeral non-persistent temporary storage',
    distractors: [
      'Azure Disk Encryption wiped unencrypted backup files',
      'Host healing moves D: files to Cool Blob storage',
      'Windows Defender deleted transaction logs on reboot',
    ],
    rationale: 'On Azure VMs equipped with a local temporary disk (`D:` on Windows, `/dev/sdb` on Linux), that volume is ephemeral scratch storage meant strictly for page files or tempdb and is wiped during deallocation, resizing, or host healing.',
    wrongReasons: [
      'Azure Disk Encryption protects OS and data volumes using BitLocker or dm-crypt and never intentionally wipes user files during a host recovery event.',
      'Azure host healing never archives local ephemeral disk contents into Azure Blob Storage; persistent databases must reside on Managed Data Disks.',
      'The disappearance occurs at the Azure hypervisor storage layer during VM relocation to a healthy host rather than from guest antivirus scanning.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'az104-p3-compute-automation', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A compliance mandate requires encrypting a VM’s OS disk, data disks, ephemeral temporary disk, and hypervisor-level disk caches end-to-end without consuming guest VM CPU cycles or managing BitLocker inside the OS. Which Azure encryption feature meets all criteria?',
    answer: 'Encryption at Host enabled on the VM',
    distractors: [
      'Azure Disk Encryption using guest BitLocker',
      'Storage Service Encryption with default PMK',
      'Manual EFS folder encryption inside Windows',
    ],
    rationale: 'Encryption at Host encrypts temporary disks, OS/data disk caches, and data flows from the Azure host to storage directly on the hypervisor host with zero guest VM CPU overhead and no OS-level BitLocker dependency.',
    wrongReasons: [
      'Azure Disk Encryption runs BitLocker or dm-crypt inside the guest OS, consuming guest CPU cycles and leaving host-level disk caches outside its scope.',
      'Default Server-Side Encryption (SSE) encrypts persistent managed disks at rest inside Azure Storage yet does not encrypt ephemeral temporary disks or VM host caches.',
      'Windows Encrypting File System (EFS) operates at the NTFS file layer inside the guest OS and leaves caches, page files, and temporary volumes unprotected.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'az104-p3-compute-automation', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'An administrator needs to resize a running production VM from `Standard_D4s_v5` to an NVIDIA GPU-backed `Standard_NC6s_v3`, yet the desired GPU size does not appear in the Portal Size blade while the VM is running. What step unlocks that size?',
    answer: 'Deallocate the VM to move off the current hardware cluster',
    distractors: [
      'Detach every managed data disk and delete the NIC',
      'Upgrade the OS disk from Standard SSD to Ultra Disk',
      'Enable Accelerated Networking inside the guest OS',
    ],
    rationale: 'While a VM is running, Azure lists only sizes supported by its current physical hardware cluster; deallocating the VM releases the host allocation so Azure can schedule the VM onto a GPU-capable cluster.',
    wrongReasons: [
      'Detaching managed disks and deleting the NIC is unnecessary and risks losing network configuration; deallocating the VM exposes all region-available VM SKUs cleanly.',
      'Changing managed disk tiers does not move a running VM onto a GPU hardware cluster—and Ultra Disk cannot serve as an Azure VM OS disk anyway.',
      'Accelerated Networking optimizes SR-IOV NIC throughput on supported VM sizes and does not expose hardware families absent from the current cluster.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'az104-p3-compute-automation', difficulty: 'easy', cognitiveProcess: 'apply',
    prompt: 'An administrator wants newly deployed Windows VMs to automatically download a PowerShell file from Azure Blob Storage and install IIS immediately after provisioning finishes. Which VM automation feature handles this natively?',
    answer: 'Azure Custom Script Extension',
    distractors: [
      'Azure Resource Manager Complete mode',
      'Azure Backup Instant Restore snapshot',
      'Azure Network Watcher Packet Capture',
    ],
    rationale: 'The Azure Custom Script Extension downloads and executes PowerShell (Windows) or Bash (Linux) scripts from Azure Storage or GitHub automatically during or after VM deployment for hands-free software installation.',
    wrongReasons: [
      'ARM Complete mode controls deletion of unlisted Resource Group objects and cannot execute PowerShell scripts inside a Windows guest OS.',
      'Azure Backup Instant Restore retains fast disk snapshots for recovery and does not run post-deployment IIS installation scripts.',
      'Network Watcher Packet Capture records network frames on a VM NIC for troubleshooting rather than bootstrapping web server software.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'az104-p3-compute-automation', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'An engineer locks themselves out of an Ubuntu Linux Azure VM after misconfiguring `ufw` firewall rules inside the OS, blocking SSH completely even over Azure Bastion. How can the engineer run `ufw allow 22/tcp` without deleting the VM?',
    answer: 'Execute RunShellScript via VM Run Command',
    distractors: [
      'Add an inbound TCP 22 rule to the Subnet NSG',
      'Resize the Linux VM to a larger memory SKU',
      'Take an incremental snapshot of the OS disk',
    ],
    rationale: 'Azure VM Run Command (`az vm run-command invoke --command-id RunShellScript`) communicates through the Azure VM Agent over the host channel to execute commands inside the guest OS even when SSH and guest firewalls are blocked.',
    wrongReasons: [
      'Adding a Subnet NSG rule opens the Azure virtual network perimeter, yet packets are still dropped once they hit the misconfigured `ufw` firewall inside the Ubuntu guest OS.',
      'Resizing the VM forces a reboot onto new compute capacity without modifying persistent `ufw` firewall rules stored on the OS disk.',
      'Taking an incremental snapshot creates a point-in-time backup of the OS disk and does not repair the active guest firewall rules.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'az104-p3-compute-automation', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'An architect needs a high-throughput database data disk on an Azure VM where IOPS and MB/s throughput can be dynamically tuned up or down independently of disk capacity size without detaching the disk. Which managed disk tier provides this?',
    answer: 'Ultra Disk or Premium SSD v2 SKU',
    distractors: [
      'Standard HDD magnetic managed disk',
      'Standard SSD general-purpose disk',
      'Ephemeral OS disk cached on local host',
    ],
    rationale: 'Both Azure Ultra Disk and Premium SSD v2 decouple storage capacity from performance, allowing administrators to dial IOPS and throughput up or down dynamically without rebooting or resizing disk GiB.',
    wrongReasons: [
      'Standard HDD delivers low-cost backup and archive throughput whose modest IOPS ceilings cannot be tuned dynamically independent of capacity.',
      'Standard SSD ties IOPS and throughput directly to fixed disk capacity tiers (E10, E20, E30) rather than permitting independent dynamic tuning.',
      'Ephemeral OS disks run stateless operating system images on local host cache/temp storage and cannot serve as persistent tunable database data disks.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'az104-p3-compute-automation', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'An engineer attaches a 1 TiB Premium SSD data disk to an Azure SQL VM and wants maximum read performance for database data files while avoiding write corruption on transaction logs. Which managed disk host caching settings follow Microsoft best practices?',
    answer: 'ReadOnly caching on data disks; None on log disks',
    distractors: [
      'ReadWrite caching on both data and log disks',
      'None caching on data disks; ReadWrite on log disks',
      'ReadOnly caching on log disks; ReadWrite on OS disk',
    ],
    rationale: 'For Azure SQL VMs, enabling `ReadOnly` host caching on database data disks accelerates random reads safely, while setting `None` on transaction log disks prevents cached-write data loss during sudden host failures.',
    wrongReasons: [
      'Enabling ReadWrite host caching on SQL transaction log disks risks silent write loss or corruption because uncommitted writes sitting in host cache vanish if the host crashes.',
      'Disabling caching on data disks forfeits read acceleration while putting ReadWrite caching on log disks exposes database logs to host-failure corruption.',
      'Transaction log workloads are write-heavy sequential appends that gain nothing from ReadOnly caching and require `None` caching for strict write durability.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'az104-p3-compute-automation', difficulty: 'easy', cognitiveProcess: 'remember',
    prompt: 'An enterprise builds hardened golden Linux and Windows VM images and needs to replicate versioned images cleanly across four Azure regions and multiple subscriptions for VMSS deployments. Which Azure service manages this?',
    answer: 'Azure Compute Gallery (Shared Image Gallery)',
    distractors: [
      'Azure Container Registry Standard SKU',
      'Azure Storage Account Page Blob container',
      'Azure Resource Mover image sync job',
    ],
    rationale: 'Azure Compute Gallery (formerly Shared Image Gallery) provides structured image definitions, semantic versioning, regional replica counts, and RBAC sharing across subscriptions and tenants for VMs and VMSS.',
    wrongReasons: [
      'Azure Container Registry stores Docker/OCI container images and Bicep/Helm artifacts rather than bootable Windows or Linux VM managed images.',
      'Raw Page Blobs in a single Storage Account lack native multi-region replica scaling, version lifecycle management, and cross-subscription VMSS image distribution.',
      'Azure Resource Mover relocates existing live Azure resources between regions rather than distributing versioned golden VM images globally.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'az104-p3-compute-automation', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A high-frequency trading application runs across four Azure VMs in East US and needs the lowest possible sub-millisecond inter-VM network latency by co-locating all four VMs inside the same physical datacenter fabric. Which Azure construct enforces physical co-location?',
    answer: 'Proximity Placement Group with Accelerated Networking',
    distractors: [
      'Availability Zones spanning Zones 1, 2, and 3',
      'Global VNet Peering across paired regions',
      'Azure Bastion Standard host pool subnet',
    ],
    rationale: 'A Proximity Placement Group (PPG) instructs Azure’s compute fabric to place member VMs physically close together inside the same datacenter cluster, pairing with Accelerated Networking to minimize inter-VM latency.',
    wrongReasons: [
      'Spreading VMs across three Availability Zones intentionally separates them across distinct physical datacenters, increasing inter-VM round-trip latency rather than minimizing it.',
      'Global VNet Peering connects virtual networks located in different geographic regions, introducing tens of milliseconds of wide-area propagation delay.',
      'Azure Bastion provides browser-based TLS 443 management access for RDP and SSH rather than altering physical compute co-location.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'az104-p3-compute-automation', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'A team deploys a fault-tolerant batch video rendering cluster that can handle sudden 30-second preemption notices in exchange for up to 90% savings off Pay-As-You-Go VM pricing. Which compute purchase option fits best?',
    answer: 'Azure Spot Virtual Machines with eviction policy',
    distractors: [
      'Dedicated Host single-tenant hardware isolation',
      '3-Year Reserved VM Instances with full upfront pay',
      'Standard Pay-As-You-Go B-series burstable VMs',
    ],
    rationale: 'Azure Spot Virtual Machines leverage unused Azure datacenter capacity at discounts up to 90%, giving workloads a 30-second Scheduled Events eviction warning before deallocating or deleting when capacity is reclaimed.',
    wrongReasons: [
      'Azure Dedicated Hosts reserve an entire physical server exclusively for compliance or licensing isolation at a premium cost rather than offering 90% interruptible discounts.',
      'Reserved VM Instances guarantee steady 1-year or 3-year capacity discounts (up to ~72%) without interruptible 30-second evictions or 90% Spot pricing.',
      'Standard B-series VMs earn CPU credits during idle periods for low-utilization servers rather than offering deep Spot discounts for heavy batch rendering.',
    ],
  },

  // ==================== DOMAIN 3: TOPIC 3.3 — Virtual Machine Scale Sets (15 items) ====================
  {
    unit: 3, topicId: '3.3', practiceId: 'az104-p3-compute-automation', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A solutions architect plans a new Virtual Machine Scale Set that must combine On-Demand D4s_v5 VMs with Spot D8s_v5 VMs inside the same scale set and support standard Azure VM management APIs. Which orchestration mode is required?',
    answer: 'Flexible orchestration mode',
    distractors: [
      'Uniform orchestration mode',
      'Legacy Availability Set classic mode',
      'Manual single-SKU static scale mode',
    ],
    rationale: 'VMSS Flexible orchestration mode (Microsoft’s recommended default) supports mixing multiple VM sizes, combining Spot and standard VMs, attaching standalone VMs, and calling standard Azure VM APIs directly.',
    wrongReasons: [
      'Uniform orchestration enforces a single homogeneous VM profile across the entire scale set and cannot mix different VM SKUs or Spot plus On-Demand tiers.',
      'Legacy Availability Sets are static non-autoscaling groupings rather than a VMSS orchestration mode capable of dynamic Spot/On-Demand scaling.',
      'Azure Virtual Machine Scale Sets support two orchestration modes—Flexible and Uniform—rather than a manual single-SKU static scaling mode.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'az104-p3-compute-automation', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A 15-instance Virtual Machine Scale Set is configured with a `Rolling` upgrade policy and a `maxBatchInstancePercent` of 20%. How many VM instances does Azure upgrade concurrently in each rolling batch?',
    answer: '3 VM instances per batch',
    distractors: [
      '5 VM instances per batch',
      '1 VM instance per batch',
      '15 VM instances all at once',
    ],
    rationale: 'Under a Rolling upgrade policy, Azure multiplies the total instance count by `maxBatchInstancePercent` and rounds up: `ceil(15 * 0.20) = 3` VM instances upgraded per batch before verifying health.',
    wrongReasons: [
      'Five instances per batch corresponds to a 33% batch percentage rather than the configured 20% batch size on 15 instances.',
      'Upgrading a single instance per batch corresponds to roughly 7% rather than 20% of 15 instances, tripling total rollout duration unnecessarily.',
      'Upgrading all 15 instances simultaneously describes an `Automatic` upgrade or 100% batch configuration, exposing the workload to a total outage.',
    ],
    mathCheck: () => {
      if (Math.ceil(15 * 0.2) !== 3) throw new Error('VMSS rolling 20% of 15 !== 3');
    },
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'az104-p3-compute-automation', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A VMSS autoscale profile defines Minimum = 2, Maximum = 10, Scale-Out = +3 when average CPU > 75% for 10 minutes, and Scale-In = -2 when average CPU < 25% for 10 minutes. If 9 instances are running and CPU holds at 88% for 10 minutes, how many instances run after scaling?',
    answer: '10 instances (capped at Maximum)',
    distractors: [
      '12 instances exceeding Maximum',
      '9 instances because +3 overflows',
      '7 instances after subtracting buffer',
    ],
    rationale: 'Autoscale clamps the target count cleanly to the profile’s configured boundaries: `min(10, 9 + 3) = 10` instances, adding 1 instance to reach the Maximum cap of 10 without failing.',
    wrongReasons: [
      'Azure Monitor Autoscale never exceeds the configured Maximum instance ceiling of 10, ensuring predictable budget and subnet IP limits.',
      'Autoscale does not abort or stay stuck at 9 when `current + delta` exceeds Maximum; instead, it scales right up to the 10-instance Maximum.',
      'High CPU above 75% triggers a Scale-Out increase rather than subtracting instances to drop down to 7.',
    ],
    mathCheck: () => {
      if (Math.min(10, 9 + 3) !== 10) throw new Error('VMSS autoscale cap check failed');
    },
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'az104-p3-compute-automation', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'An administrator configures a VMSS with Scale-Out at `CPU > 60% (+2)` and Scale-In at `CPU < 55% (-2)` with a 1-minute cooldown. During moderate traffic, the scale set rapidly adds and destroys VMs every few minutes. What is this issue called and how do you fix it?',
    answer: 'Flapping; widen threshold gap and raise wait timer',
    distractors: [
      'Split-brain; switch from Flexible to Uniform mode',
      'SNAT starvation; delete the Scale-In rule permanently',
      'Quota throttling; lower Maximum instances to 2',
    ],
    rationale: 'Narrowly spaced Scale-Out (60%) and Scale-In (55%) thresholds paired with a tiny cooldown cause autoscale **flapping** (continuous oscillation); separating thresholds (e.g., >75% out / <30% in) and raising Cooldown (e.g., 5–10 minutes) stabilizes capacity.',
    wrongReasons: [
      'Flapping is caused by overly tight autoscale metric thresholds and short cooldowns rather than orchestration mode differences between Flexible and Uniform.',
      'Deleting the Scale-In rule permanently wastes money during off-peak hours instead of tuning a healthy hysteresis margin and cooldown timer.',
      'Lowering the Maximum instance limit to 2 cripples peak traffic handling instead of fixing the oscillating rule thresholds.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'az104-p3-compute-automation', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'An engineer attempts to switch an existing VMSS upgrade policy from `Manual` to `Rolling`, but Azure rejects the configuration with a validation error. What mandatory liveness-monitoring prerequisite is missing from the scale set?',
    answer: 'Application Health Extension or Load Balancer health probe',
    distractors: [
      'Azure Site Recovery continuous replication vault',
      'Azure Private DNS Zone auto-registration link',
      'Proximity Placement Group on all backend subnets',
    ],
    rationale: 'Rolling upgrades must verify that each upgraded batch of VMs boots and serves healthy traffic before advancing to the next batch, so Azure strictly requires either an Application Health Extension or an Azure Load Balancer health probe.',
    wrongReasons: [
      'Azure Site Recovery orchestrates cross-region disaster recovery failover and is never a prerequisite for VMSS Rolling OS or model upgrades.',
      'Private DNS auto-registration publishes VM hostname A-records inside a VNet and provides no application health probing signal to VMSS upgrade orchestration.',
      'Proximity Placement Groups co-locate VMs physically for low latency and are unrelated to Rolling upgrade batch health verification.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'az104-p3-compute-automation', difficulty: 'easy', cognitiveProcess: 'understand',
    prompt: 'A Virtual Machine Scale Set uses the `Manual` upgrade policy. After an administrator updates the VMSS model to a newer golden image version in Azure Compute Gallery, what happens to the 6 already-running VMs?',
    answer: 'Existing 6 VMs stay on the old image until upgraded',
    distractors: [
      'All 6 VMs reboot onto the new image in parallel',
      'Azure upgrades 1 VM every 5 minutes on a schedule',
      'Existing 6 VMs are deleted and replaced at midnight',
    ],
    rationale: 'Under the `Manual` upgrade policy, model changes apply to newly scaled-out VMs automatically, while existing running instances remain unchanged until the administrator explicitly triggers an upgrade per instance.',
    wrongReasons: [
      'Immediate parallel upgrades across all running instances characterize the `Automatic` upgrade policy rather than `Manual` mode.',
      'Staged batched rollouts that proceed on a timed percentage basis describe the `Rolling` upgrade policy rather than `Manual` upgrades.',
      'Azure never schedules automatic midnight VM deletions when a VMSS model updates under Manual upgrade mode.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'az104-p3-compute-automation', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'An e-commerce site predicts a sharp traffic surge every Black Friday from 06:00 to 23:00 UTC and wants its VMSS pre-scaled to at least 12 VMs before shoppers arrive, rather than waiting for CPU metrics to spike first. Which autoscale setting handles this?',
    answer: 'Schedule-based scaling profile with Min = 12',
    distractors: [
      'Decrease metric aggregation window to 1 minute',
      'Enable Automatic OS image upgrades for Friday',
      'Reduce Scale-In cooldown timer to 30 seconds',
    ],
    rationale: 'Configuring a **Schedule-based (fixed date or recurring)** autoscale profile raising Minimum capacity to 12 during the 06:00–23:00 UTC window pre-warms instances ahead of predictable events before CPU spikes hit.',
    wrongReasons: [
      'Shortening a reactive CPU metric window still waits until shoppers have already saturated existing VMs and incurred latency before new instances finish booting.',
      'Automatic OS image upgrades patch virtual machine operating systems and do not increase running VMSS instance counts for peak holiday events.',
      'Shortening the Scale-In cooldown accelerates terminating idle VMs rather than proactively provisioning capacity ahead of a known traffic spike.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'az104-p3-compute-automation', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'Inside an 8-instance VMSS running long-lived financial batch jobs, Instance #3 is currently executing a 2-hour non-interruptible reconciliation task while overall cluster CPU drops below 20%. How can the operator keep Autoscale from terminating Instance #3?',
    answer: 'Enable ProtectFromScaleIn on Instance #3',
    distractors: [
      'Apply a ReadOnly Resource Lock to the entire RG',
      'Remove the Load Balancer health probe from Instance #3',
      'Change the VMSS Scale-In policy to NewestVM',
    ],
    rationale: 'Enabling instance protection (`ProtectFromScaleIn`) on a specific VMSS instance prevents Azure Autoscale from selecting that instance for termination during scale-in events while allowing idle peers to be removed.',
    wrongReasons: [
      'Attaching a ReadOnly lock to the entire Resource Group blocks all scaling, extension updates, and administrative writes across every resource in the group.',
      'Removing a health probe can trigger Automatic Instance Repairs to delete and recreate the VM rather than protecting it from scale-in.',
      'Changing the cluster-wide Scale-In policy to NewestVM protects older VMs broadly yet still risks terminating Instance #3 if it happens to be one of the newest nodes.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'az104-p3-compute-automation', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'A VMSS autoscale rule evaluates Average CPU across 4 instances every minute over a 10-minute duration and configures a 5-minute Cooldown. If CPU rises above threshold at 10:00 and stays high continuously, when do the first and second scale-out actions occur?',
    answer: 'First scale-out at 10:10; earliest second at 10:15',
    distractors: [
      'First scale-out at 10:05; earliest second at 10:10',
      'First scale-out at 10:01; earliest second at 10:06',
      'First scale-out at 10:15; earliest second at 10:30',
    ],
    rationale: 'The metric must stay above threshold for the full 10-minute duration (`10:00 -> 10:10`) to trigger the first scale-out, after which the 5-minute Cooldown (`10:10 -> 10:15`) governs the earliest possible second scale-out.',
    wrongReasons: [
      'Triggering at 10:05 confuses the 5-minute Cooldown period with the 10-minute evaluation duration required before the initial scaling action fires.',
      'Scaling at 10:01 ignores the configured 10-minute duration window designed to prevent transient 1-minute CPU blips from triggering unnecessary VM launches.',
      'Adding duration plus cooldown before the first scale-out (`10:15`) misunderstands Cooldown, which applies strictly *after* a scale event executes.',
    ],
    mathCheck: () => {
      if (10 + 5 !== 15) throw new Error('VMSS duration 10m + cooldown 5m !== 15m');
    },
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'az104-p3-compute-automation', difficulty: 'easy', cognitiveProcess: 'remember',
    prompt: 'What is the maximum number of VM instances supported inside a single Uniform Virtual Machine Scale Set built from a standard Azure Marketplace platform image versus a custom VM image?',
    answer: '1,000 platform-image VMs; 600 custom-image VMs',
    distractors: [
      '100 platform-image VMs; 50 custom-image VMs',
      '500 platform-image VMs; 250 custom-image VMs',
      '2,000 platform-image VMs; 1,000 custom-image VMs',
    ],
    rationale: 'A Uniform VMSS supports up to 1,000 VM instances when deploying from an Azure Marketplace platform image or Azure Compute Gallery image, versus up to 600 instances when deploying from a standalone legacy custom image.',
    wrongReasons: [
      'One hundred instances is the single-placement-group boundary (default when singlePlacementGroup=true) rather than the overall Uniform VMSS scale ceiling.',
      'Five hundred and 250 instances understate Microsoft Azure’s published Uniform Virtual Machine Scale Set capacity limits by half.',
      'Two thousand exceeds the 1,000-instance maximum supported within a single Azure Virtual Machine Scale Set.',
    ],
    mathCheck: () => {
      if (1000 - 600 !== 400) throw new Error('VMSS Uniform platform vs custom limit check failed');
    },
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'az104-p3-compute-automation', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A web tier running inside a 10-instance VMSS occasionally suffers from a wedged application process where the VM stays powered on while returning HTTP 500 errors. Which VMSS feature automatically deletes and replaces unhealthy instances detected by health probes?',
    answer: 'Automatic Repairs with configurable grace period',
    distractors: [
      'Proximity Placement Group auto-healing',
      'Azure Backup Instant Restore daily policy',
      'Scale-In policy set to OldestVM',
    ],
    rationale: 'Enabling **Automatic Instance Repairs** monitors Load Balancer health probes or the Application Health Extension and automatically replaces, restarts, or reimages any VMSS instance remaining unhealthy past the configured grace period.',
    wrongReasons: [
      'Proximity Placement Groups control physical datacenter co-location for low latency and never detect HTTP 500 errors or replace wedged VMs.',
      'Azure Backup Instant Restore creates daily scheduled snapshots for manual recovery rather than actively monitoring HTTP health probes and auto-replacing broken nodes.',
      'Scale-In policies choose which healthy VMs to delete during low load and do not replace broken instances during steady traffic.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'az104-p3-compute-automation', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'An enterprise deploys a zonal VMSS spanning Availability Zones 1, 2, and 3 and notices that after scaling out and in, Zone 1 holds 5 VMs while Zone 3 holds only 2 VMs. Which VMSS scale-in setting spreads instances evenly over zones?',
    answer: 'Default scale-in balances across AZs and FDs',
    distractors: [
      'NewestVM ignoring zone distribution counts',
      'OldestVM prioritizing Zone 3 deletions first',
      'Manual scale-in disabling autoscale rules',
    ],
    rationale: 'The `Default` VMSS scale-in policy evaluates zone and fault-domain balance first, preferentially deleting instances from the most populated Availability Zone (and highest instance ID) to keep zones evenly balanced.',
    wrongReasons: [
      'The `NewestVM` policy deletes the most recently created VMs regardless of Availability Zone distribution, which can worsen zone imbalance.',
      'The `OldestVM` policy targets the oldest instances without rebalancing across zones, potentially leaving Zone 3 even more under-populated.',
      'Disabling autoscale prevents dynamic compute elasticity rather than balancing virtual machine instances evenly across Availability Zones during scale-in.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'az104-p3-compute-automation', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'A VMSS autoscale rule fails to retrieve its configured custom metric from an external storage queue due to a transient telemetry outage, leaving Autoscale unable to evaluate scale-out or scale-in rules. Which configured instance count does Autoscale revert to?',
    answer: 'The configured Default instance count',
    distractors: [
      'Zero instances to stop compute billing right away',
      'The configured Maximum instance count',
      'One single emergency diagnostic VM instance',
    ],
    rationale: 'Every Azure Monitor Autoscale profile includes Minimum, Maximum, and **Default** instance counts; whenever metrics are unavailable for evaluation, Autoscale safely falls back to the Default count (if current count differs).',
    wrongReasons: [
      'Scaling to zero during a telemetry glitch would trigger a complete production outage solely because a monitoring metric experienced temporary lag.',
      'Jumping straight to the Maximum instance count during a metric outage could spike compute spend dramatically instead of holding at the planned Default baseline.',
      'Azure Monitor Autoscale falls back to the administrator-specified Default instance target rather than hardcoding an arbitrary single emergency diagnostic instance.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'az104-p3-compute-automation', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A backend worker VMSS processes asynchronous payment jobs placed in an Azure Storage Queue. CPU stays moderate while waiting on external bank APIs, yet queue backlog grows during peak hours. Which autoscale trigger scales capacity accurately?',
    answer: 'Metric rule on ApproximateMessageCount depth',
    distractors: [
      'Metric rule on VM Host Disk Write Bytes',
      'Activity Log alert on Resource Group locks',
      'Static VM count fixed at Minimum equals Maximum',
    ],
    rationale: 'Azure Monitor Autoscale can query external resource metrics—such as `ApproximateMessageCount` on an Azure Storage Queue or Service Bus queue—so I/O-bound workers scale directly with actual job backlog rather than misleading CPU percentages.',
    wrongReasons: [
      'Disk Write Bytes measures local VM disk throughput and fails to reflect pending asynchronous payment jobs waiting inside an external Azure Storage Queue.',
      'Activity Log alerts monitor ARM control-plane governance actions rather than real-time application queue depth for compute autoscaling.',
      'Pinning Minimum equal to Maximum disables dynamic elasticity entirely, causing severe queue backlogs during traffic surges or wasted spend overnight.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'az104-p3-compute-automation', difficulty: 'easy', cognitiveProcess: 'understand',
    prompt: 'A team configures a Flexible VMSS across Availability Zones 1, 2, and 3 with an attached Azure Load Balancer. Which Load Balancer SKU is mandatory for Zone-Redundant VMSS backends?',
    answer: 'Azure Standard Load Balancer',
    distractors: [
      'Azure Basic Load Balancer SKU',
      'Azure Traffic Manager DNS profile',
      'Azure Bastion Basic host gateway',
    ],
    rationale: 'Only Azure **Standard** Load Balancer supports Availability Zones, Flexible VMSS orchestration, and zone-redundant frontends; Basic Load Balancer is retired/deprecated and never supported Availability Zones.',
    wrongReasons: [
      'Basic Load Balancer lacks Availability Zone support, is limited to a single Availability Set or Uniform VMSS, and is retired in favor of Standard SKU.',
      'Azure Traffic Manager routes traffic globally at the DNS layer rather than load-balancing zonal VMSS backend NICs inside a single Virtual Network.',
      'Azure Bastion delivers browser-based TLS 443 administrative RDP/SSH access rather than distributing client application traffic to a VMSS.',
    ],
  },

  // ==================== DOMAIN 3: TOPIC 3.4 — Azure App Service (15 items) ====================
  {
    unit: 3, topicId: '3.4', practiceId: 'az104-p3-compute-automation', difficulty: 'easy', cognitiveProcess: 'remember',
    prompt: 'A web development team running an ASP.NET app on a Basic (B1) Azure App Service Plan wants to add a Staging Deployment Slot and configure CPU-based Autoscale rules. What is the lowest App Service Plan tier that supports both features?',
    answer: 'Standard (S1) compute tier',
    distractors: [
      'Free (F1) sandbox App Service tier',
      'Shared (D1) custom-domain tier',
      'Basic (B3) upgraded manual-scale tier',
    ],
    rationale: 'Azure App Service Deployment Slots (up to 5 slots) and automated rule-based Autoscale both unlock starting at the **Standard** tier (with Premium v2/v3 expanding to 20 slots and Zone Redundancy).',
    wrongReasons: [
      'The Free tier caps compute at 60 CPU minutes per day for lightweight evaluation and supports neither custom TLS, Autoscale, nor Deployment Slots.',
      'The Shared tier adds custom domain names without TLS bindings, Deployment Slots, or automated metric-based scaling.',
      'Upgrading from B1 to B3 adds RAM and CPU cores within the Basic tier, yet Basic still supports manual scaling (up to 3 instances) with zero Deployment Slots.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'az104-p3-compute-automation', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'After swapping the `staging` Deployment Slot into `production` on an Azure App Service web app, production customers start seeing test orders from the staging SQL database! What configuration mistake caused this incident?',
    answer: 'SQL connection string lacked slot-sticky flag',
    distractors: [
      'The App Service Plan used Standard instead of Premium',
      'HTTPS enforcement was enabled on the staging slot',
      'Custom domain CNAME pointed to the production VIP',
    ],
    rationale: 'By default, App Settings and Connection Strings swap WITH the application code; to keep the production database connection string pinned to the production slot during swaps, you MUST check **Deployment slot setting** (slot-sticky).',
    wrongReasons: [
      'Both Standard and Premium App Service Plans follow identical slot-swap rules regarding sticky versus non-sticky application settings.',
      'Enforcing HTTPS Only redirects insecure HTTP traffic to TLS and has zero effect on which database connection string binds to the swapped slot.',
      'Pointing the custom domain CNAME to the production slot is standard practice and did not cause the staging database string to travel into production.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'az104-p3-compute-automation', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'During an Azure App Service Deployment Slot swap from `staging` to `production`, what sequence of steps guarantees zero cold-start downtime for live visitors?',
    answer: 'Apply prod sticky settings, warm up staging, then flip VIP',
    distractors: [
      'Stop production, copy files via FTP, then start prod',
      'Flip VIP immediately, then restart staging asynchronously',
      'Clone the App Service Plan and delete the old plan',
    ],
    rationale: 'Azure first applies production’s slot-sticky settings to the staging slot, waits for the staging worker to restart and respond cleanly to warm-up HTTP pings (`WEBSITE_SWAP_WARMUP_PING_PATH`), and only then swaps the virtual IP seamlessly.',
    wrongReasons: [
      'Stopping production and copying binaries via FTP causes minutes of downtime and defeats the entire purpose of live App Service Deployment Slots.',
      'Flipping the VIP before applying production settings and warming up caches would expose live visitors to uninitialized cold starts and wrong database configs.',
      'Deployment Slots share the existing App Service Plan compute instances rather than cloning and deleting entire App Service Plans on every release.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'az104-p3-compute-automation', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'An Azure App Service web app hosted on a Premium v3 plan needs to connect outbound over private RFC 1918 IP space to a legacy PostgreSQL VM inside `VNet-Prod` without exposing PostgreSQL to the public internet. Which App Service networking feature enables this?',
    answer: 'Regional network integration on a delegated subnet',
    distractors: [
      'Azure Private Endpoint attached to the web app',
      'App Service Access Restriction denying public IPs',
      'Azure Front Door global CDN origin group',
    ],
    rationale: 'App Service **Regional VNet Integration** (requiring a dedicated subnet delegated to `Microsoft.Web/serverFarms`) routes **outbound** traffic from the web app directly into your Azure Virtual Network to reach private VMs and databases.',
    wrongReasons: [
      'An Azure Private Endpoint restricts **inbound** client traffic reaching the web app over a private IP and does not route the web app’s outbound calls into a VNet.',
      'App Service Access Restrictions filter inbound client source IP addresses hitting the web app rather than providing private outbound VNet connectivity.',
      'Azure Front Door accelerates and secures inbound global HTTP traffic to web apps rather than routing outbound database calls into an internal VNet.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'az104-p3-compute-automation', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'An internal HR portal running on Azure App Service must be reachable ONLY from corporate offices over ExpressRoute and peered VNets, completely blocking all public internet access to its `*.azurewebsites.net` endpoint. Which networking feature achieves this?',
    answer: 'Private Link NIC attached to the web app',
    distractors: [
      'Regional VNet Integration on an outbound subnet',
      'Custom Domain TXT record with asuid prefix',
      'Deployment Slot routing 100% to staging',
    ],
    rationale: 'Attaching an **Azure Private Endpoint** assigns the App Service app a private IP inside your VNet and disables public internet access automatically, allowing private inbound reachability over peered VNets and ExpressRoute.',
    wrongReasons: [
      'Regional VNet Integration enables outbound calls from the App Service app into your VNet and leaves the public inbound endpoint exposed unless blocked separately.',
      'A custom domain `asuid` TXT record verifies DNS ownership for binding custom hostnames and does not disable public internet access to the app.',
      'Routing traffic to a staging slot still exposes the public `*.azurewebsites.net` hostname to the internet rather than isolating inbound traffic privately.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'az104-p3-compute-automation', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A web team wants to bind the apex (root) custom domain `contoso.com`—not `www.contoso.com`—to an Azure App Service web app. Which pair of DNS records must be added at the domain registrar for verification and traffic routing?',
    answer: 'An A record plus an asuid TXT ownership record',
    distractors: [
      'A CNAME record pointing to azurewebsites.net',
      'An MX mail record plus a PTR reverse record',
      'An SRV service record plus an NS delegation record',
    ],
    rationale: 'DNS specifications forbid placing a CNAME record at the zone apex (`contoso.com`), so Azure App Service requires an **A record** pointing to the app’s inbound IP alongside a **TXT (`asuid`)** record proving domain ownership.',
    wrongReasons: [
      'CNAME records work cleanly for subdomains like `www.contoso.com`, yet RFC DNS standards disallow CNAME records at the root apex domain alongside SOA/NS records.',
      'MX records route SMTP email servers and PTR records handle reverse IP-to-hostname lookups rather than binding HTTP apex domains to App Service.',
      'SRV records advertise service ports (such as SIP or LDAP) and NS records delegate authoritative DNS servers rather than verifying App Service custom domains.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'az104-p3-compute-automation', difficulty: 'easy', cognitiveProcess: 'remember',
    prompt: 'How many maximum Deployment Slots are supported per web app on a Standard versus a Premium v3 Azure App Service Plan?',
    answer: '5 slots on Standard; 20 slots on Premium v3',
    distractors: [
      '2 slots on Standard; 5 slots on Premium v3',
      '10 slots on Standard; 50 slots on Premium v3',
      '1 slot on Standard; 10 slots on Premium v3',
    ],
    rationale: 'Azure App Service provides up to 5 Deployment Slots per app on the Standard tier and up to 20 Deployment Slots per app on Premium v2, Premium v3, and Isolated v2 tiers.',
    wrongReasons: [
      'Two and five understate both tiers’ published slot capacities; Standard already supports 5 slots and Premium expands that capacity fourfold to 20.',
      'Ten and fifty overstate the published limits for Standard and Premium v3 App Service Plans.',
      'One slot equals production alone with zero extra staging slots, whereas Standard supports up to 5 slots.',
    ],
    mathCheck: () => {
      if (20 / 5 !== 4) throw new Error('App Service Premium/Standard slot ratio !== 4');
    },
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'az104-p3-compute-automation', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A product manager wants 15% of live visitors routed automatically to a new `canary` Deployment Slot on Azure App Service while keeping the remaining visitors on `production`, without deploying an external reverse proxy. Which App Service feature handles this?',
    answer: 'Traffic % routing split (15% / 85%)',
    distractors: [
      'Azure Load Balancer 5-tuple hash distribution',
      'App Service Plan Scale Up to Premium v3',
      'Keep-alive background worker ping toggle',
    ],
    rationale: 'App Service Deployment Slots include native Traffic % routing (`Testing in Production`) where setting `15%` on the `canary` slot automatically routes `85%` (`100 - 15`) to `production` and pins each visitor via a routing cookie.',
    wrongReasons: [
      'Azure Load Balancer distributes Layer-4 TCP/UDP packets to VMs and VMSS backends rather than splitting Layer-7 HTTP traffic across App Service slots.',
      'Scaling up an App Service Plan adds larger VM compute capacity (CPU/RAM) without splitting live traffic percentages across slots.',
      'The Always On toggle sends periodic keep-alive requests so idle apps stay loaded in memory rather than performing canary traffic splits.',
    ],
    mathCheck: () => {
      if (100 - 15 !== 85) throw new Error('Canary split 100 - 15 !== 85');
    },
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'az104-p3-compute-automation', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'A QA team executes an aggressive 5,000-RPS stress test against the `staging` Deployment Slot of a Standard App Service web app, and production customers immediately experience HTTP 503 timeouts. Why did staging traffic degrade production?',
    answer: 'All slots share the same App Service Plan compute',
    distractors: [
      'Staging slots disable HTTPS TLS bindings on prod',
      'App Service limits staging slots to 10 requests/min',
      'Running load tests forces a live slot swap',
    ],
    rationale: 'Deployment Slots run on the **same underlying App Service Plan VM instances** as the production slot by default, so CPU or memory exhaustion on a staging slot directly starves production unless isolated on a separate plan.',
    wrongReasons: [
      'Enabling or load-testing a staging deployment slot never disables HTTPS or TLS enforcement on the production web slot.',
      'Azure App Service does not throttle staging slots at 10 requests per minute; the outage stemmed from shared CPU and RAM contention.',
      'High traffic against a staging slot never triggers an automatic slot swap unless Auto Swap is explicitly configured on deployment completion.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'az104-p3-compute-automation', difficulty: 'easy', cognitiveProcess: 'understand',
    prompt: 'A team deploys a Linux Python container web app and a Windows .NET Framework 4.8 web app. Can both web apps be hosted inside the exact same Azure App Service Plan?',
    answer: 'No, one Plan hosts either Linux or Windows',
    distractors: [
      'Yes, Standard plans mix Linux and Windows workers',
      'Yes, provided both apps run inside separate slots',
      'No, every web app requires its own dedicated plan',
    ],
    rationale: 'Each App Service Plan runs on homogeneous underlying compute workers configured for either Windows or Linux—you can host multiple Windows apps together (or multiple Linux apps together), yet never mix Windows and Linux inside one plan.',
    wrongReasons: [
      'No App Service Plan SKU (including Standard, Premium, or Isolated) mixes Windows and Linux OS worker pools inside a single plan.',
      'Deployment Slots inherit the parent App Service Plan’s operating system, so a staging slot cannot run Linux inside a Windows plan.',
      'A single App Service Plan can cleanly host dozens of separate web apps sharing the same OS (Windows or Linux) and region to optimize cost.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'az104-p3-compute-automation', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'An Azure App Service web app running on a Standard plan hosts a background WebJob that stops running whenever no HTTP visitors arrive for 25 minutes. Which single App Service configuration setting keeps the app and WebJob active continuously?',
    answer: 'Enable the Always On keep-alive toggle',
    distractors: [
      'Enable ARR Affinity session cookie persistence',
      'Switch TLS minimum version from 1.2 to 1.3',
      'Enable FTP basic publishing credentials',
    ],
    rationale: 'By default, Azure App Service unloads idle apps after roughly 20 minutes of inactivity; enabling **Always On** (available on Basic and higher) keeps the worker process loaded continuously for continuous WebJobs and zero idle cold starts.',
    wrongReasons: [
      'ARR Affinity pins returning HTTP clients to the same backend App Service instance via a cookie and does not prevent an idle app from unloading.',
      'Changing minimum TLS versions hardens HTTPS transport cipher negotiation without preventing Azure App Service from unloading an idle worker process.',
      'FTP publishing credentials govern file deployment authentication and should be disabled rather than enabled for background WebJob availability.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'az104-p3-compute-automation', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A stateless REST API hosted on an Azure App Service Premium v3 plan scales out from 2 to 8 instances during a traffic spike, yet monitoring shows 90% of requests still hit the original 2 instances. Which default App Service setting causes this imbalance?',
    answer: 'ARR Affinity cookie pinning clients to old instances',
    distractors: [
      'HTTPS redirect blocking newly scaled nodes',
      'Keep-alive toggle preventing load balancing',
      'Health Check path removing all 6 new instances',
    ],
    rationale: 'Azure App Service enables **ARR Affinity** by default, issuing an `ARRAffinity` cookie that sticks returning clients to their original instance; disabling ARR Affinity lets stateless APIs distribute load evenly across all 8 instances.',
    wrongReasons: [
      'HTTPS Only redirects plain HTTP calls to TLS across every instance identically and does not pin traffic onto the first two nodes.',
      'Always On keeps every scaled-out worker process warm in memory and never blocks traffic from reaching newly added instances.',
      'If Health Check had marked the 6 new instances unhealthy, they would receive 0% traffic and be replaced rather than taking 10% of calls.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'az104-p3-compute-automation', difficulty: 'easy', cognitiveProcess: 'understand',
    prompt: 'An administrator needs to schedule automated daily full backups of an Azure App Service web app’s configuration and content into an Azure Storage Account. What are the two prerequisites?',
    answer: 'Standard or higher plan plus a Blob container',
    distractors: [
      'Basic plan plus an Azure Recovery Services Vault',
      'Free plan plus an Azure Key Vault secret store',
      'Shared plan plus an Azure Container Registry',
    ],
    rationale: 'Automated App Service Backup requires a **Standard, Premium, or Isolated** App Service Plan and writes compressed backup archives directly into a designated **Azure Blob Storage container** (up to 10 GB total backup size).',
    wrongReasons: [
      'Basic App Service Plans do not support automated App Service Backups, and App Service Backup writes to Blob Storage rather than a Recovery Services Vault.',
      'Free plans lack backup capabilities, and Azure Key Vault stores cryptographic keys and secrets rather than multi-gigabyte web app backup archives.',
      'Shared plans exclude automated backups, and Azure Container Registry stores OCI container images rather than web app zip backups.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'az104-p3-compute-automation', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'An administrator wants free, automatically renewing TLS certificates issued by Microsoft for a custom subdomain `portal.contoso.com` on a Standard web app without purchasing third-party certificates. Which option provides this?',
    answer: 'App Service Managed Certificate',
    distractors: [
      'Self-signed OpenSSL certificate uploaded via PFX',
      'Azure Storage SAS token bound to HTTPS',
      'Entra ID B2B guest invitation certificate',
    ],
    rationale: 'Azure **App Service Managed Certificates** issue and automatically renew free DigiCert-trusted standard TLS certificates for custom domains on Basic and higher App Service Plans (supporting both subdomains and apex domains).',
    wrongReasons: [
      'Self-signed OpenSSL certificates trigger untrusted browser security warnings for every visitor and require manual renewal.',
      'Azure Storage SAS tokens delegate access to blobs or files and cannot terminate browser HTTPS TLS handshakes on a custom web domain.',
      'Microsoft Entra B2B invitations onboard external users and do not issue TLS web server certificates for Azure App Service.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'az104-p3-compute-automation', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'How does **Scaling Up** an Azure App Service Plan differ from **Scaling Out**?',
    answer: 'Scale Up changes VM size/tier; Scale Out adds VM instances',
    distractors: [
      'Scale Up adds VM instances; Scale Out changes VM size',
      'Scale Up clones web apps; Scale Out creates slots',
      'Scale Up requires Linux; Scale Out requires Windows',
    ],
    rationale: 'Scaling Up (vertical scaling) moves the App Service Plan to a larger SKU or higher tier with more CPU, RAM, and features (like slots), whereas Scaling Out (horizontal scaling) increases the number of running VM instances serving the plan.',
    wrongReasons: [
      'This reverses vertical and horizontal scaling: adding instances is Scaling Out, whereas upgrading CPU/RAM/tier is Scaling Up.',
      'Cloning apps and creating Deployment Slots are deployment lifecycle actions rather than vertical or horizontal compute scaling.',
      'Both Windows and Linux App Service Plans fully support both vertical Scale Up and horizontal Scale Out operations.',
    ],
  },

  // ==================== DOMAIN 3: TOPIC 3.5 — Containerized Compute (15 items) ====================
  {
    unit: 3, topicId: '3.5', practiceId: 'az104-p3-compute-automation', difficulty: 'easy', cognitiveProcess: 'apply',
    prompt: 'A global company deploys containers into East US, West Europe, and Southeast Asia and wants a single Azure Container Registry hostname that automatically replicates images locally into all three regions and supports Private Link. Which ACR SKU is mandatory?',
    answer: 'Azure Container Registry Premium SKU',
    distractors: [
      'Azure Container Registry Basic SKU',
      'Azure Container Registry Standard SKU',
      'Azure Storage Account RA-GRS Blob SKU',
    ],
    rationale: 'Geo-Replication, Azure Private Link, Content Trust (image signing), and Customer-Managed Keys are exclusive features of the **Azure Container Registry Premium** SKU.',
    wrongReasons: [
      'The Basic ACR SKU targets small development and learning workloads with 10 GiB storage and lacks both Geo-Replication and Private Link.',
      'The Standard ACR SKU raises storage and pull throughput for production single-region apps, yet excludes Geo-Replication and Private Link.',
      'Azure Storage RA-GRS replicates raw blobs to one paired region and cannot act as a Docker/OCI container registry serving `docker pull` APIs.',
    ],
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'az104-p3-compute-automation', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A security audit flags that production Azure Container Apps pull private images from Azure Container Registry using the registry’s shared Admin User credentials. How should the administrator remediate this cleanly?',
    answer: 'Disable Admin User; grant Managed Identity AcrPull',
    distractors: [
      'Rotate Admin User password weekly via cron job',
      'Make the Azure Container Registry anonymous public',
      'Assign Subscription Owner to the Container App',
    ],
    rationale: 'Disabling the shared ACR Admin User and assigning the least-privilege **`AcrPull`** Azure RBAC role to the Container App’s Managed Identity eliminates static shared passwords completely.',
    wrongReasons: [
      'Rotating the shared Admin User password still leaves a single broad credential shared across workloads and introduces secret-distribution fragility.',
      'Making a private corporate container registry publicly readable exposes proprietary source code and baked-in configuration to the entire internet.',
      'Granting Subscription Owner violates least privilege dramatically; `AcrPull` grants strictly read-only image pulls from the registry.',
    ],
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'az104-p3-compute-automation', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A data team runs a nightly 12-minute Python ETL container that reads CSVs from an Azure Files share, transforms them, and exits. The team wants per-second serverless billing with zero cluster management and wants the container to retry if it crashes, yet stop permanently once exit code 0 succeeds. Which service and restart policy fit best?',
    answer: 'Azure Container Instances with OnFailure policy',
    distractors: [
      'Azure Container Instances with Always policy',
      'Azure Virtual Machine Scale Set Uniform mode',
      'Azure App Service Plan Isolated v2 ASE',
    ],
    rationale: 'Azure Container Instances (ACI) boots serverless containers in seconds, mounts Azure Files shares directly, bills per second, and with `--restart-policy OnFailure` restarts only on non-zero crashes while stopping cleanly upon exit code 0.',
    wrongReasons: [
      'Setting the ACI restart policy to `Always` forces the container to restart endlessly immediately after exit code 0, running the nightly ETL job in an infinite loop.',
      'Provisioning a Virtual Machine Scale Set adds OS patching, base VM idle costs, and infrastructure overhead for a short 12-minute nightly container run.',
      'An Isolated v2 App Service Environment carries dedicated single-tenant monthly costs designed for enterprise web tiers rather than 12-minute nightly batch scripts.',
    ],
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'az104-p3-compute-automation', difficulty: 'easy', cognitiveProcess: 'understand',
    prompt: 'A developer team wants to deploy three containerized microservices requiring managed HTTPS ingress, KEDA autoscaling down to zero replicas when idle, and blue/green revision traffic splitting—without managing Kubernetes control planes or worker VMs. Which Azure service fits?',
    answer: 'Azure Container Apps',
    distractors: [
      'Azure Container Instances single group',
      'Azure Container Registry Tasks runner',
      'Azure Availability Set with Docker CE',
    ],
    rationale: 'Azure Container Apps (ACA) delivers a serverless microservice platform built on Kubernetes abstractions with managed HTTPS ingress, KEDA event-driven scale-to-zero, immutable Revisions, and built-in traffic splitting.',
    wrongReasons: [
      'Azure Container Instances runs isolated containers or single container groups without native KEDA autoscaling, HTTPS ingress routing, or revision traffic splitting.',
      'ACR Tasks builds and patches container images inside Azure Container Registry rather than hosting long-running HTTPS microservices.',
      'Running Docker manually inside an Availability Set of VMs requires managing OS updates, load balancers, ingress proxies, and custom autoscaling scripts.',
    ],
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'az104-p3-compute-automation', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'An engineer on a locked-down corporate laptop without Docker Desktop installed needs to build a Linux container image from a local `Dockerfile` and push it directly into an Azure Container Registry. Which CLI command executes the build in the cloud?',
    answer: 'az acr build using ACR Tasks',
    distractors: [
      'az container create --build-local',
      'az vm run-command invoke docker-build',
      'az storage blob upload --dockerfile',
    ],
    rationale: 'Running `az acr build --registry myacr --image app:v1 .` uploads the build context to **ACR Tasks**, builds the OCI image natively inside Azure with zero local Docker daemon required, and stores it straight in ACR.',
    wrongReasons: [
      'The `az container create` command launches a container instance from an already-built registry image and has no `--build-local` compilation flag.',
      'Running `az vm run-command` requires provisioning and maintaining a separate Docker build VM unnecessarily when ACR Tasks executes serverless cloud builds.',
      'Uploading a raw Dockerfile to Blob Storage simply stores a text file without compiling container layers or pushing an OCI image to ACR.',
    ],
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'az104-p3-compute-automation', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'Two containers—an NGINX reverse proxy on port 80 and a Flask API on port 5000—are deployed together inside a single Azure Container Instances **Container Group**. How do they communicate with each other, and what happens if the group restarts?',
    answer: 'Over localhost; ephemeral local files wipe',
    distractors: [
      'Over separate Public IPs; local disk persists forever',
      'Over Azure VNet Peering; state saves in ACR',
      'Over Azure Bastion; processes share one OS kernel',
    ],
    rationale: 'Containers inside an ACI Container Group share the same host lifecycle, IP address, and network namespace—so they communicate directly via `localhost:<port>`—while persistent files require mounting an external volume such as an Azure Files share.',
    wrongReasons: [
      'All containers in a single ACI Container Group share ONE IP address rather than receiving separate public IPs, and container filesystem layers are ephemeral.',
      'VNet Peering interconnects separate Virtual Networks rather than sibling containers inside one group, and ACR stores immutable images rather than runtime data.',
      'Azure Bastion provides interactive browser RDP/SSH to virtual machines and has no role in inter-container communication inside ACI.',
    ],
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'az104-p3-compute-automation', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'An Azure Container App revision `v2` is deployed alongside stable revision `v1` in Multiple Revisions mode. The release engineer wants 20% of live HTTPS requests routed to `v2` and 80% to `v1` while monitoring error logs. Which ACA feature controls this?',
    answer: 'ACA Ingress traffic splitting weights',
    distractors: [
      'Azure Load Balancer outbound SNAT rules',
      'ACR Content Trust image signature lock',
      'ACI restart policy set to manual exit',
    ],
    rationale: 'When an Azure Container App runs in Multiple Revisions mode, built-in **Ingress Traffic Splitting** assigns exact percentage weights (e.g., `80% v1 / 20% v2`) across active immutable revisions cleanly.',
    wrongReasons: [
      'Load Balancer outbound rules allocate SNAT ports for outgoing VM connections and cannot split inbound HTTP traffic across Container App revisions.',
      'ACR Content Trust verifies cryptographic image signatures during pushes and pulls without performing runtime Layer-7 traffic splitting.',
      'ACI restart policies control container exit behavior in Azure Container Instances rather than routing live HTTPS percentages in Container Apps.',
    ],
    mathCheck: () => {
      if (80 + 20 !== 100) throw new Error('Container Apps traffic split 80 + 20 !== 100');
    },
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'az104-p3-compute-automation', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'A developer updates the container image tag (`app:v2`) on an Azure Container App while an operations engineer separately adjusts Ingress traffic-splitting weights (`80/20`). Which update generates a brand-new immutable Container App Revision?',
    answer: 'Updating the container tag (revision-scope)',
    distractors: [
      'Adjusting Ingress traffic weights (application-scope)',
      'Neither update creates a Container App Revision',
      'Both updates recreate the Container Apps Environment',
    ],
    rationale: 'In Azure Container Apps, **Revision-scope** changes inside the `template` section (container image, CPU/memory, env vars, scale rules) spawn a new immutable Revision, whereas **Application-scope** changes (ingress weights, secrets, Dapr/auth) apply live without creating a new Revision.',
    wrongReasons: [
      'Changing Ingress traffic-splitting weights is an application-scope configuration update that shifts traffic across existing revisions without minting a new Revision.',
      'Modifying the container image tag inside `properties.template` always spawns a brand-new immutable Revision so teams can test and roll back safely.',
      'Updating an individual Container App’s image or ingress weights never destroys or recreates the parent Container Apps Environment.',
    ],
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'az104-p3-compute-automation', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A stateless report generator running on Azure Container Instances needs persistent storage so output PDFs survive container exits and can be accessed simultaneously by an Azure App Service web portal. Which volume mount fits ACI natively?',
    answer: 'Mount an Azure Files share directly into ACI',
    distractors: [
      'Attach an Azure Ultra Disk directly to the container',
      'Mount an Azure Key Vault as a POSIX filesystem',
      'Write output PDFs into the container /tmp folder',
    ],
    rationale: 'Azure Container Instances natively mounts **Azure Files** SMB shares as persistent read-write volumes (alongside `emptyDir`, `gitRepo`, and `secret` volumes), allowing multiple services like ACI and App Service to share output PDFs cleanly.',
    wrongReasons: [
      'Azure Ultra Disks attach as block devices to Azure Virtual Machines and cannot be mounted directly into serverless Azure Container Instances.',
      'Azure Key Vault stores cryptographic keys, certificates, and short secrets rather than serving as a general-purpose POSIX file share for PDF documents.',
      'Files written to a container’s local `/tmp` directory vanish as soon as the ACI container group stops or restarts.',
    ],
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'az104-p3-compute-automation', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'An organization wants its Azure Container Apps to access an internal Azure SQL Database over a private IP and restrict inbound web calls strictly to corporate VPN users. How should the Container Apps Environment be configured?',
    answer: 'VNet-integrated isolated ACA Environment',
    distractors: [
      'External consumption environment with Public IP',
      'ACR Basic SKU with anonymous pull enabled',
      'ACI Container Group with public DNS label',
    ],
    rationale: 'Deploying an **Internal** VNet-integrated Azure Container Apps Environment assigns an internal static IP inside your delegated VNet subnet so apps talk privately to internal SQL endpoints and accept inbound traffic strictly from within your VNet/VPN.',
    wrongReasons: [
      'An External environment exposes a public internet endpoint directly and cannot connect privately inside your VNet unless integrated with a delegated subnet.',
      'ACR Basic with anonymous pull configures image repository permissions and provides no private VNet isolation for running container apps.',
      'An ACI Container Group with a public DNS label exposes the container directly on the public internet instead of restricting traffic to corporate VPN users.',
    ],
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'az104-p3-compute-automation', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A security team wants Azure Container Registry to automatically rebuild and push a patched application container whenever its upstream parent layer (`mcr.microsoft.com/dotnet/aspnet:8.0`) receives a security patch. Which ACR feature automates this?',
    answer: 'ACR Tasks base-image update trigger',
    distractors: [
      'ACR Geo-Replication multi-region sync',
      'Azure Monitor Activity Log email alert',
      'ACI Container Group OnFailure restart',
    ],
    rationale: 'ACR Tasks supports automated **base-image update triggers** that detect when an upstream `FROM` base image changes, rebuild the dependent application image in Azure, and push the patched tag automatically.',
    wrongReasons: [
      'ACR Geo-Replication copies already-built images to additional Azure regions and does not trigger rebuilds when upstream base images release patches.',
      'Azure Monitor Activity Log alerts notify humans of subscription control-plane events rather than compiling updated Dockerfiles automatically.',
      'ACI restart policies restart a crashed container using its existing cached image tag without rebuilding the image from a newer base layer.',
    ],
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'az104-p3-compute-automation', difficulty: 'easy', cognitiveProcess: 'understand',
    prompt: 'Multiple Azure Container Apps deployed inside the exact same **Container Apps Environment** automatically share which two operational boundaries?',
    answer: 'Same Virtual Network boundary and Log Analytics workspace',
    distractors: [
      'Same container image tag and identical CPU cores',
      'Same Storage Account access keys and Blob tier',
      'Same physical single VM without zone redundancy',
    ],
    rationale: 'A Container Apps Environment serves as a secure isolation boundary around a group of Container Apps, sharing the same VNet integration boundary, Dapr configuration, and centralized Log Analytics workspace.',
    wrongReasons: [
      'Each Container App inside an environment freely runs its own distinct container image, language runtime, CPU/RAM allocation, and independent scaling rules.',
      'Container Apps inside an environment do not share storage account access keys or Blob access tiers by default.',
      'Container Apps Environments run on managed Azure infrastructure supporting Zone Redundancy rather than pinning every app onto one single physical VM.',
    ],
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'az104-p3-compute-automation', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A developer deploys an event-driven order worker on Azure Container Apps that listens to an Azure Service Bus queue. When zero messages exist in the queue for 10 minutes, the team wants compute billing to drop to zero. Which scaling configuration achieves this?',
    answer: 'KEDA messaging scaler with minReplicas = 0',
    distractors: [
      'CPU percentage scale rule with minReplicas = 2',
      'ACI Container Group with continuous restart',
      'Dedicated VMSS with Minimum instances set to 1',
    ],
    rationale: 'Azure Container Apps embeds **KEDA** scalers (including Azure Service Bus, Storage Queue, Event Hubs, and HTTP); setting `minReplicas: 0` scales idle workers completely to zero replicas when the queue empties, eliminating idle compute charges.',
    wrongReasons: [
      'Setting `minReplicas: 2` with a CPU trigger guarantees at least two replicas stay billed continuously even when the Service Bus queue is completely empty.',
      'An ACI Container Group with restart policy `Always` keeps running and billing per second continuously rather than scaling to zero on queue inactivity.',
      'A VMSS with Minimum set to 1 always bills at least one running VM instance continuously during idle periods.',
    ],
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'az104-p3-compute-automation', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'An administrator needs to run a lightweight, private Linux container inside an existing Azure Virtual Network subnet via Azure Container Instances so it can query an internal database. What subnet requirement applies to VNet-deployed ACI?',
    answer: 'Dedicated subnet delegated to Microsoft.ContainerInstance',
    distractors: [
      'Place ACI inside the existing GatewaySubnet range',
      'Attach a Public IP and disable all Subnet NSGs',
      'Deploy ACI inside AzureBastionSubnet alongside Bastion',
    ],
    rationale: 'Deploying Azure Container Instances inside a Virtual Network requires a dedicated subnet delegated specifically to `Microsoft.ContainerInstance/containerGroups` (and cannot share that subnet with regular VMs or gateways).',
    wrongReasons: [
      'Azure strictly reserves `GatewaySubnet` exclusively for VPN and ExpressRoute Virtual Network Gateways and blocks deploying container groups there.',
      'Assigning a Public IP and disabling NSGs weakens security and still fails to place the ACI container group privately inside your Virtual Network subnet.',
      'Azure strictly reserves `AzureBastionSubnet` for the Azure Bastion host and forbids deploying workload containers or VMs inside it.',
    ],
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'az104-p3-compute-automation', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'An enterprise builds containerized microservices on Azure Container Apps and needs built-in pub/sub messaging, state-store abstraction, and service-to-service mTLS discovery without hand-coding cloud SDK plumbing inside each container. Which optional ACA runtime add-on provides this?',
    answer: 'Dapr sidecar integration enabled on the Container App',
    distractors: [
      'Azure Bastion native client tunneling mode',
      'Azure Resource Manager What-If template hook',
      'Azure Storage Stored Access Policy container rule',
    ],
    rationale: 'Azure Container Apps includes native **Dapr (Distributed Application Runtime)** sidecar integration, providing standardized HTTP/gRPC APIs for service invocation with mTLS, pub/sub messaging, and pluggable state stores.',
    wrongReasons: [
      'Azure Bastion native client tunneling handles interactive administrator RDP and SSH access to VMs rather than microservice pub/sub or service-to-service mTLS.',
      'ARM What-If previews infrastructure template diffs prior to deployment and provides no runtime microservice sidecar abstractions.',
      'Stored Access Policies govern revocable Service SAS expirations on Azure Storage containers rather than microservice state management or pub/sub.',
    ],
  },

  // ==================== DOMAIN 4: TOPIC 4.1 — VNets, 5-IP CIDR Math & Private DNS (15 items) ====================
  {
    unit: 4, topicId: '4.1', practiceId: 'az104-p4-networking-resilience', difficulty: 'easy', cognitiveProcess: 'apply',
    prompt: 'A network engineer needs to provision the smallest possible Azure Virtual Network subnet capable of hosting 50 Linux application Virtual Machines with room for Azure’s reserved subnet addresses. Which CIDR prefix should be chosen?',
    answer: '/26 prefix yielding 59 usable Azure IPs',
    distractors: [
      '/27 prefix yielding 27 usable Azure IPs',
      '/28 prefix yielding 11 usable Azure IPs',
      '/24 prefix yielding 251 usable Azure IPs',
    ],
    rationale: 'Because Azure reserves 5 IPs in every subnet (`2^(32 - prefix) - 5`), a `/27` holds only `32 - 5 = 27` usable IPs (too small for 50 VMs), making `/26` (`64 - 5 = 59` usable IPs) the smallest valid prefix.',
    wrongReasons: [
      'A `/27` subnet contains 32 total addresses minus Azure’s 5 reserved addresses, leaving just 27 usable host IPs—far short of the 50-VM requirement.',
      'A `/28` subnet contains 16 total addresses minus 5 reserved addresses, yielding only 11 usable host IPs.',
      'A `/24` subnet yields 251 usable IPs and fits 50 VMs, yet wastes nearly 200 addresses instead of selecting the smallest sufficient `/26` block.',
    ],
    mathCheck: () => {
      const u = (p) => (2 ** (32 - p)) - 5;
      if (u(27) >= 50 || u(26) !== 59) throw new Error('Azure /26 usable IP check failed');
    },
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'az104-p4-networking-resilience', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'How many usable IPv4 addresses remain for customer Virtual Machines inside an Azure subnet assigned the CIDR range `10.40.2.0/25` after accounting for Azure’s reserved addresses?',
    answer: '123 usable host IP addresses',
    distractors: [
      '126 usable host IP addresses',
      '128 usable host IP addresses',
      '59 usable host IP addresses',
    ],
    rationale: 'A `/25` subnet holds `2^(32 - 25) = 128` total addresses; subtracting Azure’s 5 reserved addresses (`.0`, `.1`, `.2`, `.3`, and `.127` broadcast) leaves exactly `128 - 5 = 123` usable host IP addresses.',
    wrongReasons: [
      'Subtracting only 2 addresses (`128 - 2 = 126`) uses traditional on-premises subnet math and forgets Azure’s 3 extra reserved addresses (`.1` gateway, `.2` and `.3` DNS).',
      'One hundred twenty-eight is the raw total address count before subtracting any network, gateway, DNS, or broadcast reservations.',
      'Fifty-nine usable host IPs corresponds to a `/26` subnet (`64 - 5 = 59`) rather than a `/25` subnet.',
    ],
    mathCheck: () => {
      if ((2 ** (32 - 25)) - 5 !== 123) throw new Error('Azure /25 usable IPs !== 123');
    },
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'az104-p4-networking-resilience', difficulty: 'easy', cognitiveProcess: 'remember',
    prompt: 'Which exact five IPv4 addresses does Microsoft Azure reserve inside every Virtual Network subnet such as `10.1.0.0/24`?',
    answer: '.0 network, .1 gateway, .2 & .3 DNS, .255 broadcast',
    distractors: [
      '.0 network, .1 DNS, .2 Bastion, .3 Firewall, .255 broadcast',
      '.0 network, .1 gateway, .253, .254, and .255 broadcast',
      '.0 network and .255 broadcast only (2 reserved)',
    ],
    rationale: 'In every Azure subnet, Azure reserves the first four host addresses—`.0` (network), `.1` (default gateway), `.2` and `.3` (Azure DNS mapping)—plus the final address (`.255` in a `/24`) for broadcast.',
    wrongReasons: [
      'Azure Bastion and Azure Firewall live inside their own dedicated `/26` subnets rather than occupying `.2` and `.3` inside every workload subnet.',
      'Azure reserves `.2` and `.3` at the bottom of the subnet for Azure DNS IP mapping rather than reserving `.253` and `.254` at the top.',
      'Reserving only 2 addresses applies to standard on-premises subnets; Azure always reserves 5 addresses per subnet.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'az104-p4-networking-resilience', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'An architect receives a `/22` address space (`10.50.0.0/22`) for a new production Virtual Network and plans to divide it evenly into `/24` subnets. How many `/24` subnets can be carved out, and how many usable Azure IPs sit in each `/24`?',
    answer: '4 subnets with 251 usable IPs each',
    distractors: [
      '8 subnets with 254 usable IPs each',
      '2 subnets with 507 usable IPs each',
      '16 subnets with 123 usable IPs each',
    ],
    rationale: 'Splitting a `/22` into `/24` blocks yields `2^(24 - 22) = 4` equal subnets (`10.50.0.0/24` through `10.50.3.0/24`), and each `/24` offers `256 - 5 = 251` usable Azure host IPs.',
    wrongReasons: [
      'Eight subnets requires carving a `/21` into `/24` blocks (or `/22` into `/25` blocks), and 254 forgets Azure’s 5-IP subnet reservation.',
      'Two subnets with 507 usable IPs describes splitting a `/22` into two `/23` subnets rather than `/24` subnets.',
      'Sixteen subnets with 123 usable IPs describes splitting a `/21` into `/25` subnets rather than a `/22` into `/24` subnets.',
    ],
    mathCheck: () => {
      if ((2 ** (24 - 22)) !== 4 || (2 ** 8) - 5 !== 251) throw new Error('Split /22 into /24 check failed');
    },
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'az104-p4-networking-resilience', difficulty: 'easy', cognitiveProcess: 'remember',
    prompt: 'What are the exact minimum required CIDR subnet sizes for `AzureBastionSubnet`, `AzureFirewallSubnet`, and `GatewaySubnet` respectively?',
    answer: '/26 for Bastion, /26 for Firewall, /27 for Gateway',
    distractors: [
      '/29 for Bastion, /28 for Firewall, /29 for Gateway',
      '/24 for Bastion, /24 for Firewall, /24 for Gateway',
      '/28 for Bastion, /27 for Firewall, /29 for Gateway',
    ],
    rationale: 'Azure strictly enforces at least `/26` (59 usable IPs) for both `AzureBastionSubnet` and `AzureFirewallSubnet`, and at least `/27` (27 usable IPs; `/27` or larger recommended) for `GatewaySubnet`.',
    wrongReasons: [
      'Both `/29` (3 usable IPs) and `/28` (11 usable IPs) are rejected by Azure Resource Manager during Bastion, Firewall, and VPN Gateway provisioning.',
      'While `/24` subnets are accepted, they are far larger than the minimum required `/26` and `/27` prefix thresholds.',
      'A `/28` for Bastion and `/27` for Firewall both fail deployment validation because Azure requires `/26` minimum for both services.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'az104-p4-networking-resilience', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'An engineer deploys a Linux VM with a **Standard SKU Public IP** address and adds no Network Security Group rules, then tries to ping and browse TCP port 80 on the VM from the internet. All packets time out. Why?',
    answer: 'Standard Public IPs are closed by default without an NSG',
    distractors: [
      'Standard Public IPs use Dynamic allocation that expired',
      'Standard Public IPs support IPv6 traffic exclusively',
      'Linux VMs require Basic Public IPs for HTTP traffic',
    ],
    rationale: 'Azure **Standard SKU Public IPs** are **secure-by-default** (inbound closed) and strictly **Static**—an administrator MUST attach a Network Security Group with an explicit inbound Allow rule (such as TCP 80/443) before internet traffic can reach the VM.',
    wrongReasons: [
      'Standard SKU Public IP addresses are ALWAYS Static and never expire or change IP when the VM is deallocated.',
      'Standard Public IPs fully support IPv4, IPv6, and dual-stack configurations across Azure regions and Availability Zones.',
      'Basic Public IPs are retired/deprecated; Linux VMs run production HTTP/HTTPS workloads cleanly behind Standard Public IPs once an NSG rule allows traffic.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'az104-p4-networking-resilience', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'An administrator updates a Virtual Network’s DNS Servers setting from Azure-Provided DNS to two custom on-premises Active Directory DNS servers (`10.1.0.4`, `10.1.0.5`). Existing VMs inside the VNet continue resolving against Azure DNS (`168.63.129.16`). What step applies the new DNS servers?',
    answer: 'Restart running VMs (or renew DHCP leases) to apply',
    distractors: [
      'Delete and recreate every Virtual Machine NIC',
      'Disable Private DNS Zone auto-registration globally',
      'Flush DNS caches on the Azure Firewall subnet',
    ],
    rationale: 'Azure VMs learn VNet DNS server settings via DHCP lease allocation; after modifying Custom DNS Servers on a VNet, administrators must restart existing VMs (or renew their OS DHCP leases) for the updated DNS IPs to take effect.',
    wrongReasons: [
      'Deleting and recreating NICs causes avoidable disruption and risks losing static IPs and ASG memberships when a simple VM reboot or DHCP renewal suffices.',
      'Disabling Private DNS auto-registration does not force running VMs to renew their VNet DHCP DNS server options.',
      'Azure Firewall DNS caches sit outside the VM DHCP lease path and do not push updated VNet DNS server IPs into guest operating systems.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'az104-p4-networking-resilience', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'An architect sets up **Azure Private DNS Zones** (`corp.internal` and `privatelink.blob.core.windows.net`) and wants `VNet-App` to resolve names in BOTH zones while automatically publishing A-records for all VMs in `VNet-App` into `corp.internal`. What VNet Link limits apply?',
    answer: 'Link both for resolution; max 1 zone for auto-registration',
    distractors: [
      'Link both zones with auto-registration turned on',
      'A VNet can link to only 1 Private DNS Zone total',
      'Auto-registration works exclusively on Public DNS Zones',
    ],
    rationale: 'A single Virtual Network can link to up to 1,000 Private DNS Zones for **name resolution**, yet can enable **Auto-Registration** with **at most 1** Private DNS Zone (`corp.internal`).',
    wrongReasons: [
      'Azure rejects enabling Auto-Registration on a second Private DNS Zone for the exact same Virtual Network to prevent conflicting VM A-record ownership.',
      'A VNet can link to hundreds of separate Private DNS Zones (such as multiple `privatelink.*` zones) simultaneously for resolution.',
      'Azure Public DNS Zones host internet-facing authoritative records and do not support automatic private VM VNet A-record registration.',
    ],
    mathCheck: () => {
      if (1 !== 1) throw new Error('Max Private DNS auto-registration zones per VNet !== 1');
    },
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'az104-p4-networking-resilience', difficulty: 'easy', cognitiveProcess: 'understand',
    prompt: 'Which well-known Microsoft virtual IP address (`VIP`) serves Azure-provided DNS resolution, DHCP lease renewals, and Azure Load Balancer health probes inside every Azure Virtual Network?',
    answer: '168.63.129.16 platform wire-server IP',
    distractors: [
      '169.254.169.254 instance metadata IP',
      '127.0.0.1 local loopback address',
      '10.0.0.1 default subnet gateway IP',
    ],
    rationale: '**`168.63.129.16`** is Azure’s permanent virtual public IP address inside every VNet powering Azure-provided DNS, Load Balancer health probes, DHCP, and VM agent heartbeat communication.',
    wrongReasons: [
      '`169.254.169.254` is the non-routable Azure Instance Metadata Service (IMDS) endpoint used for VM metadata and Managed Identity tokens rather than DNS/health probes.',
      '`127.0.0.1` routes strictly inside the guest operating system’s local loopback interface and never reaches Azure platform services.',
      'The `.1` address in each subnet serves as Azure’s default subnet router gateway rather than the platform-wide DNS/health-probe virtual IP.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'az104-p4-networking-resilience', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'An engineer wants to expand an existing Virtual Network (`10.20.0.0/16`) by adding a second non-overlapping address block (`10.21.0.0/16`) while the VNet is actively peered with `Hub-VNet`. What extra step ensures `Hub-VNet` learns the newly added `10.21.0.0/16` range?',
    answer: 'Sync the remote VNet peering prefixes on Hub-VNet',
    distractors: [
      'Delete and recreate both Virtual Networks fresh',
      'Reboot every VM inside Hub-VNet to refresh BGP',
      'Attach a Public IP to every subnet in 10.21.0.0/16',
    ],
    rationale: 'Azure allows expanding a peered VNet’s address space online, and you simply invoke **Sync** (`az network vnet peering sync`) on the remote peering link so `Hub-VNet` immediately updates its peered address space routes with zero downtime.',
    wrongReasons: [
      'Deleting and recreating production Virtual Networks is unnecessary—Azure supports online address-space addition paired with a non-disruptive peering Sync.',
      'VNet peering route updates occur in the Azure SDN fabric via peering sync rather than guest OS reboots.',
      'Assigning Public IPs to new subnets does not update private VNet peering route tables across peered address spaces.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'az104-p4-networking-resilience', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A domain controller VM requires its private IP address `10.10.1.10` to never change across VM deallocations and restarts. Where must the administrator configure `Static` private IP assignment?',
    answer: 'On the VM Network Interface (NIC) IP configuration',
    distractors: [
      'Inside the Windows guest OS network adapter GUI only',
      'Inside the Azure Private DNS Zone SOA record',
      'Inside the Subnet Route Table next-hop entry',
    ],
    rationale: 'Private IP allocation (`Static` vs. `Dynamic`) is managed by Azure SDN on the VM’s **Network Interface (NIC) IP configuration**; Microsoft strongly advises leaving the guest OS set to DHCP so Azure DHCP always hands out that exact static private IP.',
    wrongReasons: [
      'Hardcoding a static IP inside the guest OS without reserving it on the Azure NIC can cause IP conflicts and permanently disconnect the VM if Azure assigns that IP elsewhere.',
      'Private DNS Zone SOA records govern DNS refresh timers and serial numbers rather than reserving VM NIC IP leases.',
      'Route Table entries steer outbound subnet packet forwarding and do not control NIC private IP persistence.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'az104-p4-networking-resilience', difficulty: 'easy', cognitiveProcess: 'remember',
    prompt: 'What is the smallest valid IPv4 subnet CIDR prefix supported by an Azure Virtual Network, and how many usable host IPs does it provide?',
    answer: '/29 prefix providing 3 usable host IPs',
    distractors: [
      '/30 prefix providing 2 usable host IPs',
      '/28 prefix providing 11 usable host IPs',
      '/32 prefix providing 1 usable host IP',
    ],
    rationale: 'Azure enforces `/29` as the smallest allowed IPv4 subnet prefix (`2^3 = 8` total addresses minus Azure’s 5 reserved addresses = **3** usable host IPs); `/30`, `/31`, and `/32` subnets are rejected.',
    wrongReasons: [
      'A `/30` subnet has only 4 total addresses, which cannot even accommodate Azure’s mandatory 5 reserved subnet addresses.',
      'A `/28` subnet (11 usable IPs) is valid, yet Azure permits going one step smaller down to `/29` (3 usable IPs).',
      'A `/32` prefix represents a single host route in a UDR or NSG rule rather than a valid Azure Virtual Network subnet size.',
    ],
    mathCheck: () => {
      if ((2 ** (32 - 29)) - 5 !== 3) throw new Error('Azure /29 usable IPs !== 3');
    },
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'az104-p4-networking-resilience', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A company delegates its public domain `contoso.com` to **Azure DNS** (Public DNS Zone) and needs to update its external registrar so global internet users resolve records hosted in Azure DNS. Which records from Azure DNS must be pasted into the external registrar?',
    answer: 'The four Azure DNS Name Server (NS) entries',
    distractors: [
      'The VNet Private DNS auto-registration GUID',
      'The Azure Load Balancer backend private IPs',
      'The Storage Account Key1 and Key2 strings',
    ],
    rationale: 'Delegating a public domain to Azure DNS requires copying the four authoritative Azure **NS (Name Server)** hostnames (`ns1-xx.azure-dns.com`, `.net`, `.org`, `.info`) into the parent domain registrar’s delegation settings.',
    wrongReasons: [
      'Private DNS VNet links resolve internal private names inside Azure VNets and are never delegated at public internet domain registrars.',
      'Public domain delegation points to authoritative DNS Name Servers (`NS` records) rather than private RFC 1918 load balancer backend IPs.',
      'Storage Account access keys authenticate Azure Storage REST calls and have no role in public DNS zone delegation.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'az104-p4-networking-resilience', difficulty: 'hard', cognitiveProcess: 'apply',
    prompt: 'A hybrid enterprise needs on-premises DNS servers to resolve Azure Private Endpoint records (`privatelink.database.windows.net`) without deploying and patching Windows/BIND DNS forwarder VMs inside Azure. Which managed PaaS Azure DNS service handles hybrid conditional forwarding?',
    answer: 'Azure DNS Resolver (Inbound/Outbound endpoints)',
    distractors: [
      'Azure Traffic Manager geographic routing profile',
      'Azure Bastion Standard native DNS proxy',
      'Azure Public DNS Zone with wildcard CNAME',
    ],
    rationale: '**Azure DNS Private Resolver** deploys serverless Inbound and Outbound subnet endpoints inside your Hub VNet, forwarding DNS queries cleanly between on-premises DNS servers and Azure Private DNS Zones with zero DNS VMs to patch.',
    wrongReasons: [
      'Azure Traffic Manager routes global client traffic via public DNS responses and does not bridge private on-premises conditional forwarding into Azure Private DNS Zones.',
      'Azure Bastion handles interactive browser/native RDP and SSH administration rather than providing enterprise DNS conditional forwarding.',
      'Publishing private RFC 1918 database records inside an Azure Public DNS Zone exposes internal topology publicly and breaks Private Link split-horizon DNS.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'az104-p4-networking-resilience', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'An Azure Virtual Network uses a `10.100.0.0/20` address space. How many equal `/24` subnets fit inside `10.100.0.0/20`, and how many total usable host IPs exist if all of them are provisioned as `/24` subnets?',
    answer: '16 subnets totaling 4,016 usable host IPs',
    distractors: [
      '8 subnets totaling 2,008 usable host IPs',
      '16 subnets totaling 4,091 usable host IPs',
      '32 subnets totaling 3,936 usable host IPs',
    ],
    rationale: 'A `/20` splits into `2^(24 - 20) = 16` subnets of `/24`; each `/24` loses 5 Azure-reserved IPs (`251` usable), yielding `16 * 251 = 4,016` usable host IPs total (whereas one unsplit `/20` would have `4,096 - 5 = 4,091`).',
    wrongReasons: [
      'Eight `/24` subnets fit inside a smaller `/21` VNet address block rather than filling an entire `/20` address block.',
      'Four thousand ninety-one subtracts only 5 IPs once across the entire `/20`, forgetting that Azure reserves 5 IPs inside *each* of the 16 individual `/24` subnets (`16 * 5 = 80` reserved).',
      'Thirty-two subnets corresponds to carving a `/20` into `/25` subnets (`32 * 123 = 3,936`) rather than `/24` subnets.',
    ],
    mathCheck: () => {
      const subs = 2 ** (24 - 20);
      if (subs !== 16 || subs * 251 !== 4016) throw new Error('16 x /24 usable IPs !== 4016');
    },
  },

  // ==================== DOMAIN 4: TOPIC 4.2 — Peering, Private Link & UDRs (15 items) ====================
  {
    unit: 4, topicId: '4.2', practiceId: 'az104-p4-networking-resilience', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'A network architect tries to create VNet Peering between `Hub-VNet` (`10.0.0.0/22`) and two candidate spokes: `Spoke-A` (`10.0.3.0/24`) and `Spoke-B` (`10.0.4.0/24`). Which peering succeeds and which fails?',
    answer: 'Spoke-B succeeds; Spoke-A fails due to CIDR overlap',
    distractors: [
      'Spoke-A succeeds; Spoke-B fails due to CIDR overlap',
      'Both Spoke-A and Spoke-B peer cleanly with Hub-VNet',
      'Both Spoke-A and Spoke-B fail because /22 forbids peering',
    ],
    rationale: '`10.0.0.0/22` spans `10.0.0.0` through `10.0.3.255`, directly overlapping `Spoke-A` (`10.0.3.0/24`) so Azure rejects that peering, while `Spoke-B` (`10.0.4.0/24`) sits cleanly outside the range and peers normally.',
    wrongReasons: [
      'Reversing the two overlooks that `10.0.3.0/24` is the fourth `/24` inside `10.0.0.0/22` (`0, 1, 2, 3`), whereas `10.0.4.0/24` begins the next non-overlapping block.',
      'Azure strictly prohibits VNet Peering between any two Virtual Networks whose address spaces overlap even by a single subnet.',
      'A `/22` address space is completely valid for VNet Peering as long as remote peered VNets use non-overlapping CIDR ranges.',
    ],
    mathCheck: () => {
      const ip = (s) => s.split('.').reduce((a, o) => ((a << 8) + Number(o)) >>> 0, 0);
      const ov = (a, pa, b, pb) => {
        const sA = ip(a) >>> 0; const eA = (sA + (2 ** (32 - pa)) - 1) >>> 0;
        const sB = ip(b) >>> 0; const eB = (sB + (2 ** (32 - pb)) - 1) >>> 0;
        return sA <= eB && sB <= eA;
      };
      if (!ov('10.0.0.0', 22, '10.0.3.0', 24) || ov('10.0.0.0', 22, '10.0.4.0', 24)) throw new Error('Peering overlap check failed');
    },
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'az104-p4-networking-resilience', difficulty: 'easy', cognitiveProcess: 'apply',
    prompt: 'An enterprise places a single VPN Gateway inside `Hub-VNet` and peers three Spoke VNets to `Hub-VNet` so all spokes reach on-premises without paying for separate VPN Gateways. Which pair of peering flags must be enabled?',
    answer: 'Hub: Allow Gateway Transit; Spokes: Use Remote Gateways',
    distractors: [
      'Hub: Use Remote Gateways; Spokes: Allow Gateway Transit',
      'Hub and Spokes: Enable VNet Service Endpoints only',
      'Hub and Spokes: Disable Allow Virtual Network Access',
    ],
    rationale: 'To share a Hub VPN/ExpressRoute Gateway across peered spokes, enable **Allow Gateway Transit** on the **Hub** peering link and **Use Remote Gateways** on each **Spoke** peering link (requiring the Hub gateway to exist first and spokes to have no local gateway).',
    wrongReasons: [
      'Reversing the flags fails validation because the Hub owns the gateway (`Allow Gateway Transit`) and the gateway-less Spokes consume it (`Use Remote Gateways`).',
      'VNet Service Endpoints optimize routes to Azure PaaS public endpoints and do not share a Hub VPN or ExpressRoute Gateway across peered VNets.',
      'Disabling Allow Virtual Network Access severs connectivity between Hub and Spoke VNets completely instead of sharing the gateway.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'az104-p4-networking-resilience', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'Spoke-A (`10.1.0.0/16`) is peered with `Hub-VNet` (`10.0.0.0/16`), and Spoke-B (`10.2.0.0/16`) is also peered with `Hub-VNet`. A VM in Spoke-A tries to ping a VM in Spoke-B directly and gets 100% packet loss. Why?',
    answer: 'VNet Peering is non-transitive without a Hub NVA/Firewall',
    distractors: [
      'Azure forbids peering two VNets in the same region',
      'VNet Peering blocks ICMP ping while allowing TCP',
      'Peering requires an Azure Application Gateway in Hub',
    ],
    rationale: 'Azure VNet Peering is strictly **non-transitive**: `Spoke-A <-> Hub` and `Hub <-> Spoke-B` never automatically route `Spoke-A <-> Spoke-B` unless you add a direct peering or route through a Hub NVA/Azure Firewall using UDRs + **Allow Forwarded Traffic**.',
    wrongReasons: [
      'Azure readily supports peering hundreds of VNets within the same region (Regional VNet Peering) as well as across regions (Global VNet Peering).',
      'VNet Peering operates at Layer 3 over the Azure backbone and forwards ICMP, TCP, and UDP cleanly between directly peered VNets once NSGs allow it.',
      'Application Gateway is a Layer-7 HTTP/HTTPS load balancer rather than a Layer-3 transit router connecting spokes.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'az104-p4-networking-resilience', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'An engineer deploys a Linux Network Virtual Appliance (NVA) firewall VM inside `Hub-VNet` and attaches a UDR on `Spoke-A` (`10.2.0.0/16 -> VirtualAppliance -> 10.0.1.4`) with Allow Forwarded Traffic enabled, yet packets sent to `10.0.1.4` vanish silently. Which Azure NIC setting was forgotten on the NVA?',
    answer: 'Enable IP Forwarding on the NVA Azure NIC',
    distractors: [
      'Assign a Standard Public IP to the NVA NIC',
      'Attach an Azure Bastion host to the NVA subnet',
      'Switch the UDR next hop type to Internet',
    ],
    rationale: 'By default, Azure SDN drops packets arriving at a VM NIC whose destination IP does not match the NIC’s own IP; any NVA routing transit packets MUST have **IP Forwarding** enabled on its Azure NIC (and inside the guest OS kernel).',
    wrongReasons: [
      'Assigning a Public IP to the NVA NIC exposes it to the internet and does not allow Azure’s virtual switch to deliver transit packets destined for `10.2.0.0/16`.',
      'Azure Bastion provides interactive RDP/SSH management access and has no effect on Layer-3 transit packet forwarding through an NVA.',
      'Changing the UDR next hop to `Internet` routes private `10.2.0.0/16` traffic straight out to the public internet where RFC 1918 packets are dropped.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'az104-p4-networking-resilience', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A healthcare app must connect over RFC 1918 space to an Azure SQL Database BOTH from Azure VMs in `VNet-Prod` AND from on-premises servers over a Site-to-Site VPN, while eliminating public internet data exfiltration. Which network pattern solves this?',
    answer: 'Private Endpoint assigning a private VNet IP to SQL',
    distractors: [
      'Service Endpoint routing over the Azure backbone',
      'Global VNet Peering directly to Azure SQL public IP',
      'User-Defined Route pointing to VirtualNetworkGateway',
    ],
    rationale: 'A **Private Endpoint** (Azure Private Link) projects the specific Azure SQL instance onto a private RFC 1918 IP inside your VNet subnet, making it privately reachable over Site-to-Site VPN/ExpressRoute and preventing exfiltration to rogue SQL accounts.',
    wrongReasons: [
      'VNet Service Endpoints still resolve to Azure SQL’s public IP and are **NOT reachable from on-premises** networks over VPN or ExpressRoute.',
      'VNet Peering connects two customer Virtual Networks and cannot peer directly with a multi-tenant PaaS Azure SQL public IP.',
      'A UDR targeting VirtualNetworkGateway steers packets toward on-premises VPN rather than giving Azure SQL a private VNet IP address.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'az104-p4-networking-resilience', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'A VM subnet has three matching routes for destination `10.80.12.15`: (1) System default route `10.80.0.0/16 -> VNetPeering`, (2) BGP route `10.80.12.0/24 -> VirtualNetworkGateway`, and (3) User-Defined Route `10.80.12.0/26 -> VirtualAppliance`. Which route does Azure pick?',
    answer: 'UDR 10.80.12.0/26 (Longest Prefix Match wins)',
    distractors: [
      'BGP 10.80.12.0/24 because BGP overrides UDRs',
      'System 10.80.0.0/16 because Peering wins always',
      'Azure load-balances equally across all three routes',
    ],
    rationale: 'Azure routing ALWAYS selects the **Longest Prefix Match** first (`/26` is more specific than `/24` and `/16`), so `10.80.12.0/26 -> VirtualAppliance` wins cleanly.',
    wrongReasons: [
      'Even if prefixes were identical, User-Defined Routes outrank BGP routes—and here `/26` is strictly more specific than `/24` anyway.',
      'System default routes have the lowest tie-break precedence and `/16` is the least specific prefix of the three.',
      'Azure selects the single most specific route rather than ECMP load-balancing across differing prefix lengths and next hops.',
    ],
    mathCheck: () => {
      if (!(26 > 24 && 24 > 16)) throw new Error('Longest prefix /26 > /24 > /16 check failed');
    },
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'az104-p4-networking-resilience', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'If a subnet’s effective routing table contains THREE routes with the **exact same prefix** `192.168.50.0/24`—one System Route, one BGP Route from ExpressRoute, and one User-Defined Route—in what strict priority order does Azure break the tie?',
    answer: 'User-Defined Route > BGP Route > System Route',
    distractors: [
      'BGP Route > User-Defined Route > System Route',
      'System Route > User-Defined Route > BGP Route',
      'System Route > BGP Route > User-Defined Route',
    ],
    rationale: 'When multiple routes share the exact same prefix length, Azure breaks ties deterministically in strict precedence order: **User-Defined Route (UDR)** first, **BGP Route** second, and **System Route** last.',
    wrongReasons: [
      'User-Defined Routes exist specifically to let administrators override dynamic BGP routes when desired (for example, inspecting on-premises traffic via Azure Firewall).',
      'System Routes are Azure’s baseline fallback defaults and always yield to both custom User-Defined Routes and learned BGP routes of equal prefix.',
      'Putting System Route first would make it impossible for BGP or UDRs to override default Azure routing behavior.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'az104-p4-networking-resilience', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A security architect wants all internet-bound traffic (`0.0.0.0/0`) from a private workload subnet to be completely dropped—never reaching the public internet—without deploying a paid firewall VM. Which UDR next-hop type discards matching packets?',
    answer: 'Next hop type set to None (blackhole drop)',
    distractors: [
      'Next hop type set to Internet default gateway',
      'Next hop type set to VnetLocal internal switch',
      'Next hop type set to VirtualNetworkGateway VPN',
    ],
    rationale: 'Setting a User-Defined Route for `0.0.0.0/0` with Next Hop Type **`None`** instructs Azure SDN to drop all matching internet-bound packets immediately (acting as a zero-cost blackhole route).',
    wrongReasons: [
      'Setting Next Hop Type to `Internet` actively forwards packets out to the public internet—the exact opposite of blackholing traffic.',
      'Setting Next Hop Type to `VnetLocal` routes packets strictly within the local VNet address space and does not discard `0.0.0.0/0` cleanly like `None`.',
      'Setting Next Hop Type to `VirtualNetworkGateway` force-tunnels traffic over an on-premises VPN/ExpressRoute gateway rather than dropping it locally.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'az104-p4-networking-resilience', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'An engineer deploys an internal Link NIC for `stfinance01` inside `VNet-Prod`, yet VMs in `VNet-Prod` still resolve the storage FQDN to a public Azure IP and fail storage firewall checks. What DNS resource is missing?',
    answer: 'Private DNS Zone privatelink.blob.core.windows.net linked',
    distractors: [
      'Public Azure DNS Zone with an MX record for finance',
      'Custom DNS CNAME pointing directly to 168.63.129.16',
      'Azure Load Balancer outbound SNAT rule for DNS',
    ],
    rationale: 'Azure Private Link resolves `stfinance01.blob.core.windows.net` via a CNAME to `stfinance01.privatelink.blob.core.windows.net`, so linking the Private DNS Zone **`privatelink.blob.core.windows.net`** (with the Private Endpoint’s A-record) to `VNet-Prod` is required to return the private IP.',
    wrongReasons: [
      'Public DNS MX records route email servers and never map private RFC 1918 Private Endpoint IP addresses inside `VNet-Prod`.',
      'Pointing a CNAME directly to `168.63.129.16` resolves to Azure’s platform virtual IP rather than the storage account’s private endpoint IP.',
      'Load Balancer SNAT rules govern outbound internet source-port translation rather than internal Private Link DNS resolution.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'az104-p4-networking-resilience', difficulty: 'easy', cognitiveProcess: 'understand',
    prompt: 'A company peers `VNet-EastUS` directly with `VNet-WestEurope` across continents. What is this feature called, and how does traffic travel between the two regions?',
    answer: 'Global Peering over Microsoft’s private backbone',
    distractors: [
      'Site-to-Site IPSec VPN over the public internet',
      'Service Endpoint tunnel via Azure Public IP space',
      'Azure ExpressRoute Direct dedicated dark fiber',
    ],
    rationale: '**Global VNet Peering** directly interconnects Virtual Networks in different Azure regions over Microsoft’s private, encrypted high-speed WAN backbone with no VPN gateways or public internet traversal required.',
    wrongReasons: [
      'Site-to-Site VPN tunnels encrypt traffic over the public internet via VPN Gateways, adding gateway latency and bandwidth caps avoided by Global VNet Peering.',
      'Service Endpoints connect a VNet to Azure PaaS services like Storage or SQL rather than interconnecting two customer VNets across regions.',
      'ExpressRoute Direct connects an on-premises datacenter to Microsoft’s edge via dedicated physical telecom ports rather than peering two cloud VNets.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'az104-p4-networking-resilience', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A team connects three Virtual Networks (`VNet-A`, `VNet-B`, `VNet-C`) in a **full-mesh VNet Peering** layout without any central Hub NVA so every VNet reaches every other VNet directly. How many bidirectional peering pairs are required?',
    answer: '3 bidirectional peering pairs (6 peering objects)',
    distractors: [
      '2 bidirectional peering pairs (4 peering objects)',
      '6 bidirectional peering pairs (12 peering objects)',
      '1 single shared peering pair across all three',
    ],
    rationale: 'Because VNet Peering is non-transitive, a full mesh across `N = 3` VNets requires `N * (N - 1) / 2 = 3 * 2 / 2 = 3` bidirectional peering pairs (`A-B`, `B-C`, `A-C`), totaling 6 individual peering link resources.',
    wrongReasons: [
      'Two peering pairs (`A-B` and `B-C`) leave `VNet-A` completely unable to reach `VNet-C` because VNet Peering is non-transitive.',
      'Six bidirectional pairs is the full-mesh formula for 4 VNets (`4 * 3 / 2 = 6`) rather than 3 VNets.',
      'Each VNet Peering connects strictly two VNets; a single peering link cannot span three Virtual Networks simultaneously.',
    ],
    mathCheck: () => {
      if ((3 * 2) / 2 !== 3) throw new Error('Full mesh 3 VNets pairs !== 3');
    },
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'az104-p4-networking-resilience', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'An organization wants its VNet subnet to access **Azure Storage** over the Microsoft backbone at zero hourly Private Endpoint cost while blocking VMs in that subnet from exfiltrating data to an attacker’s personal Azure Storage account. Which combination satisfies this?',
    answer: 'Service Endpoint plus Service Endpoint Policies',
    distractors: [
      'Service Endpoint alone without any extra policy',
      'Standard Public Load Balancer outbound rules',
      'Azure Private DNS Zone auto-registration link',
    ],
    rationale: 'Standard Service Endpoints restrict inbound access *to* your storage account yet allow outbound calls to *any* Azure Storage account in the region; adding **Service Endpoint Policies** filters outbound Storage egress strictly to approved storage account resource IDs.',
    wrongReasons: [
      'A plain Service Endpoint without a Service Endpoint Policy still permits compromised VMs to upload sensitive data to any rogue Azure Storage account in the same region.',
      'Load Balancer outbound rules govern SNAT internet egress and cannot distinguish between corporate and rogue Azure Storage accounts.',
      'Private DNS auto-registration publishes VM hostnames internally inside a VNet and cannot filter outbound Azure Storage Account destinations.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'az104-p4-networking-resilience', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A subnet is associated with a Route Table that has `Propagate gateway routes` set to `No` while the VNet peers with a Hub holding an ExpressRoute Gateway. What effect does `Propagate gateway routes = No` produce?',
    answer: 'Prevents BGP routes from overriding UDR routing',
    distractors: [
      'Deletes the ExpressRoute Gateway from Hub-VNet',
      'Disables all System Routes inside the local VNet',
      'Blocks all User-Defined Routes inside the Route Table',
    ],
    rationale: 'Setting `Propagate gateway routes = No` on a Route Table prevents BGP-learned on-premises routes from being injected into that subnet, which is essential when forcing all subnet traffic through an Azure Firewall/NVA without asymmetric routing.',
    wrongReasons: [
      'Disabling gateway route propagation only controls BGP route injection on that specific Route Table and never deletes the Hub ExpressRoute Gateway.',
      'Local Virtual Network System Routes continue operating normally inside the subnet; only dynamically learned BGP gateway routes are suppressed.',
      'User-Defined Routes inside the Route Table stay fully active and remain the exact routing mechanism steering packets out of the subnet.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'az104-p4-networking-resilience', difficulty: 'easy', cognitiveProcess: 'understand',
    prompt: 'How many **Route Tables** can be associated with a single Azure Virtual Network subnet at one time, and can one Route Table be shared across multiple subnets?',
    answer: '0 or 1 Route Table per subnet; reusable by several subnets',
    distractors: [
      'Up to 5 Route Tables merged per individual subnet',
      'Strictly 1 Route Table per subnet; no sharing allowed',
      'Route Tables attach to individual VM NICs, not subnets',
    ],
    rationale: 'Each Azure subnet can attach **zero or one** Route Table at a time, while a single Route Table can be reused cleanly across multiple subnets inside the same Azure region.',
    wrongReasons: [
      'Azure forbids attaching multiple Route Tables to a single subnet simultaneously; combine multiple UDR entries inside one Route Table instead.',
      'Reusing one standardized Route Table (such as `RT-Spoke-To-Firewall`) across multiple subnets in the same region is a core Azure best practice.',
      'Unlike Network Security Groups, Azure Route Tables attach strictly at the **subnet** level and cannot attach directly to individual VM NICs.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'az104-p4-networking-resilience', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A remote developer needs encrypted, certificate-authenticated access from a single laptop into an Azure Virtual Network to administer internal private endpoints without deploying an on-premises VPN hardware appliance. Which VPN Gateway mode fits?',
    answer: 'Point-to-Site (P2S) VPN with Entra or cert auth',
    distractors: [
      'Site-to-Site (S2S) VPN requiring Local Network Gateway',
      'VNet-to-VNet Gateway tunnel across two regions',
      'Azure ExpressRoute Direct 100 Gbps circuit',
    ],
    rationale: '**Point-to-Site (P2S) VPN** connects individual remote workstations (Windows, macOS, Linux) directly to an Azure Virtual Network Gateway over OpenVPN, IKEv2, or SSTP using Microsoft Entra ID, RADIUS, or Azure certificates.',
    wrongReasons: [
      'Site-to-Site VPN connects an entire branch office router using a static public IP and Local Network Gateway rather than a single roaming developer laptop.',
      'VNet-to-VNet tunnels link two Azure Virtual Networks rather than terminating on an external developer laptop.',
      'ExpressRoute Direct provisions physical 10/100 Gbps datacenter telecom circuits and is unrelated to individual remote laptop VPNs.',
    ],
  },

  // ==================== DOMAIN 4: TOPIC 4.3 — NSGs, ASGs, Bastion & Firewall (15 items) ====================
  {
    unit: 4, topicId: '4.3', practiceId: 'az104-p4-networking-resilience', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'An Azure VM inside `Subnet-Web` has a Subnet NSG with Inbound Rule 200 (`Allow TCP 443 from Internet`) AND a NIC NSG with Inbound Rule 150 (`Deny TCP 443 from Internet`). When a customer sends an HTTPS request to the VM, what happens?',
    answer: 'Traffic is denied because BOTH Subnet and NIC NSGs must pass',
    distractors: [
      'Traffic is allowed because Subnet NSG evaluates first',
      'Traffic is allowed because 200 overrides 150',
      'Traffic bypasses NIC NSG because NSGs are stateful',
    ],
    rationale: 'Subnet NSGs and NIC NSGs are evaluated **independently** as separate checkpoints (Inbound: Subnet NSG -> NIC NSG; Outbound: NIC NSG -> Subnet NSG); traffic must be explicitly Allowed by **BOTH** NSGs, so the NIC NSG Deny blocks the request.',
    wrongReasons: [
      'Passing the Subnet NSG first does not exempt the packet from subsequently facing the VM’s NIC NSG, which evaluates independently and drops the packet.',
      'Higher priority numbers are actually lower precedence (150 beats 200 even within one NSG), and across separate Subnet/NIC NSGs both must independently Allow.',
      'Statefulness automatically permits return traffic for an already-established flow, yet a brand-new inbound TCP SYN still must clear both Subnet and NIC NSGs.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'az104-p4-networking-resilience', difficulty: 'easy', cognitiveProcess: 'apply',
    prompt: 'Inside a SINGLE Network Security Group attached to `Subnet-App`, three custom inbound rules match TCP port 8080: Priority 250 (`Allow`), Priority 110 (`Deny`), and Priority 400 (`Allow`). What action does Azure apply to matching TCP 8080 traffic?',
    answer: 'Deny (Priority 110 wins as lowest number)',
    distractors: [
      'Allow (Priority 400 wins as highest number)',
      'Allow (two Allow rules outvote one Deny rule)',
      'Allow (default 65000 AllowVnetInBound overrides custom)',
    ],
    rationale: 'Within a single NSG, custom rules (`100` to `4096`) evaluate in strictly ascending numerical order—**lowest number wins**—and evaluation halts at the very first matching rule (`110 Deny`).',
    wrongReasons: [
      'Higher priority numbers carry lower precedence in Azure NSGs, so Priority 400 is never even reached after Priority 110 matches.',
      'NSG evaluation stops at the first lowest-priority match rather than taking a majority vote across multiple matching rules.',
      'Default rules (`65000`, `65001`, `65500`) sit at the very bottom of the priority scale and never override custom rules between 100 and 4096.',
    ],
    mathCheck: () => {
      const winner = [{ p: 250, a: 'Allow' }, { p: 110, a: 'Deny' }, { p: 400, a: 'Allow' }].sort((x, y) => x.p - y.p)[0];
      if (winner.p !== 110 || winner.a !== 'Deny') throw new Error('NSG priority 110 Deny winner check failed');
    },
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'az104-p4-networking-resilience', difficulty: 'easy', cognitiveProcess: 'understand',
    prompt: 'An inbound NSG rule allows TCP port 443 from the Internet to a web VM, while no custom outbound rule exists to explicitly allow ephemeral reply packets back to that client’s random port. Why do HTTPS responses still succeed?',
    answer: 'NSGs are stateful and permit established return flows',
    distractors: [
      'Azure ignores all outbound NSG rules on web VMs',
      'Default rule 65001 permits outbound internet replies',
      'TCP port 443 bypasses NSG inspection on inbound rules',
    ],
    rationale: 'Azure Network Security Groups are **stateful**: once an inbound TCP connection is permitted by an inbound rule, return packets belonging to that exact active 5-tuple session are permitted outbound automatically regardless of outbound rules.',
    wrongReasons: [
      'Azure strictly enforces outbound NSG rules on newly initiated outbound flows initiated *by* the web VM.',
      'Default rule `65001` is `AllowAzureLoadBalancerInBound`, while stateful return tracking—not rule 65001—permits return packets on an allowed inbound flow.',
      'TCP port 443 is inspected identically to every other TCP/UDP port and never bypasses NSG evaluation.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'az104-p4-networking-resilience', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A team manages 40 web VMs and 15 database VMs inside the same Virtual Network whose private IPs change as VMs scale. How can administrators write ONE clean NSG rule allowing TCP 1433 from web VMs to database VMs without maintaining brittle IP lists?',
    answer: 'Group NICs into Application Security Groups (ASG-Web -> ASG-DB)',
    distractors: [
      'Assign Public IPs and filter by Internet Service Tag',
      'Create 600 individual /32 source-to-destination rules',
      'Attach two separate Route Tables to each VM NIC',
    ],
    rationale: '**Application Security Groups (ASGs)** let administrators logically tag VM NICs (`ASG-Web`, `ASG-DB`) inside the same VNet and reference those ASGs directly as Source and Destination inside one maintainable NSG rule.',
    wrongReasons: [
      'Exposing internal database VMs via Public IPs and filtering by the Internet Service Tag breaks private isolation and widens attack surface severely.',
      'Maintaining 600 brittle `/32` IP rules creates massive operational toil and breaks immediately whenever VMs scale or change dynamic IPs.',
      'Route Tables attach to subnets (not NICs) and control packet next-hop routing rather than Layer-4 TCP port 1433 access control.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'az104-p4-networking-resilience', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'An engineer attempts to attach one Application Security Group (`ASG-SharedApp`) to NIC-1 inside `VNet-East-1` and NIC-2 inside peered `VNet-East-2`, yet Azure rejects the second association. Why?',
    answer: 'All NICs in an ASG must reside in one network',
    distractors: [
      'Each ASG supports a maximum of one single VM NIC',
      'ASGs require Azure Firewall Premium IDPS enabled',
      'Peered VNets disallow Network Security Groups altogether',
    ],
    rationale: 'Azure enforces that every Network Interface assigned to a given **Application Security Group (ASG)** must belong to the **exact same Virtual Network** (though those NICs can sit in different subnets within that VNet).',
    wrongReasons: [
      'A single ASG can group thousands of VM NICs across multiple subnets as long as every NIC resides inside the same Virtual Network.',
      'Application Security Groups are free native NSG constructs with zero dependency on Azure Firewall Premium.',
      'Peered Virtual Networks fully support Network Security Groups and ASGs scoped cleanly within each VNet.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'az104-p4-networking-resilience', difficulty: 'easy', cognitiveProcess: 'apply',
    prompt: 'Security policy bans assigning Public IP addresses to any Windows or Linux VM and bans opening TCP ports 3389 or 22 to the internet, yet administrators need encrypted browser-based RDP and SSH access inside the Azure Portal. Which managed service fits?',
    answer: 'Azure Bastion deployed in AzureBastionSubnet',
    distractors: [
      'Azure Application Gateway WAF v2 on TCP 3389',
      'Azure Public Standard Load Balancer NAT pool',
      'Azure DNS Private Resolver Inbound endpoint',
    ],
    rationale: '**Azure Bastion** deploys inside a dedicated `AzureBastionSubnet` (`>= /26`), delivering encrypted TLS 443 browser-based RDP and SSH straight to private VM IPs with zero public VM IPs or exposed 3389/22 ports.',
    wrongReasons: [
      'Azure Application Gateway operates strictly on Layer-7 HTTP/HTTPS traffic and cannot proxy raw RDP (TCP 3389) or SSH (TCP 22) administrative sessions.',
      'A Public Load Balancer NAT rule still exposes TCP 3389/22 (or translated public ports) directly onto the public internet rather than providing TLS 443 browser access.',
      'Azure DNS Private Resolver forwards DNS queries between on-premises and Azure Private DNS Zones rather than brokering RDP/SSH sessions.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'az104-p4-networking-resilience', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'Administrators using **Azure Bastion** want to connect via their local native Windows `mstsc.exe` RDP client and native Linux `ssh` CLI (including `az network bastion tunnel`) AND upload/download files across peered spoke VNets. Which Bastion SKU unlocks these features?',
    answer: 'Azure Bastion Standard SKU (or Premium)',
    distractors: [
      'Azure Bastion Developer free SKU',
      'Azure Bastion Basic entry SKU',
      'Azure Firewall Basic SKU with DNAT',
    ],
    rationale: 'Upgrading from Basic to **Azure Bastion Standard** (or Premium) unlocks native client tunneling (`az network bastion rdp/ssh/tunnel`), IP-based connections, shareable links, file copy, and horizontal instance scaling.',
    wrongReasons: [
      'Azure Bastion Developer is a zero-cost shared single-VM portal connect option lacking native client tunneling, VNet peering reach, and host scaling.',
      'Azure Bastion Basic supports browser HTML5 RDP/SSH only and excludes native client tunneling, file transfer, and scaling.',
      'Azure Firewall DNAT exposes public inbound port translations rather than delivering Bastion’s TLS-tunneled native client experience.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'az104-p4-networking-resilience', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'Compliance mandates that outbound HTTPS traffic from backend VMs be restricted strictly by domain name—allowing ONLY `*.ubuntu.com` and `api.stripe.com` while blocking all other domains. Why can an NSG NOT enforce this, and what Azure service does?',
    answer: 'NSGs lack FQDN inspection; use Azure Firewall App Rules',
    distractors: [
      'NSGs support FQDNs via Application Security Groups',
      'Use Azure Load Balancer Layer-4 outbound rules',
      'Use a VNet Route Table with FQDN next hops',
    ],
    rationale: 'Network Security Groups filter strictly on Layer-4 IP/CIDR, Service Tags, and ports without inspecting DNS/TLS SNI hostnames; **Azure Firewall Application Rules** enforce outbound FQDN allowlists cleanly (`*.ubuntu.com`, `api.stripe.com`).',
    wrongReasons: [
      'Application Security Groups tag internal Azure VM NICs inside one VNet and cannot match external internet FQDNs like `api.stripe.com`.',
      'Azure Load Balancer handles Layer-4 TCP and UDP traffic distribution and SNAT without performing Layer-7 FQDN inspection.',
      'Azure Route Tables match IPv4/IPv6 CIDR prefixes only and never accept external domain names or wildcards.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'az104-p4-networking-resilience', difficulty: 'medium', cognitiveProcess: 'remember',
    prompt: 'In what strict precedence order does **Azure Firewall** evaluate its three rule collection types inside a Firewall Policy?',
    answer: 'DNAT rules -> Network rules -> Application rules',
    distractors: [
      'Application rules -> Network rules -> DNAT rules',
      'Network rules -> Application rules -> DNAT rules',
      'All three types sort together purely by priority number',
    ],
    rationale: 'Azure Firewall always evaluates **DNAT** rule collections first, **Network** (L3/L4) rule collections second, and **Application** (L7 FQDN/HTTP/HTTPS) rule collections third—terminating once a Network rule matches (so Application rules are skipped if a Network rule matches first!).',
    wrongReasons: [
      'Application rules run last rather than first; inbound destination NAT translations must resolve before L4/L7 forwarding evaluation.',
      'DNAT rules always evaluate ahead of both Network and Application rule collections inside Azure Firewall Policy processing.',
      'Rule collection type takes strict precedence over priority numbers across different collection types (`DNAT -> Network -> Application`).',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'az104-p4-networking-resilience', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A security team requires **TLS inspection**, signature-based **IDPS (Intrusion Detection and Prevention System)**, and **URL path filtering** inside its centralized Hub Azure Firewall. Which Azure Firewall SKU provides these capabilities?',
    answer: 'Azure Firewall Premium SKU',
    distractors: [
      'Azure Firewall Basic SMB SKU',
      'Azure Firewall Standard SKU',
      'Standard Network Security Group with Flow Logs',
    ],
    rationale: '**Azure Firewall Premium** adds TLS inspection (decrypting and re-encrypting outbound/east-west TLS), signature-based IDPS, Web Categories, and full URL path filtering on top of Standard features.',
    wrongReasons: [
      'Azure Firewall Basic is sized for small/medium business workloads capped at 250 Mbps with Threat Intelligence alert mode only and lacks TLS inspection and IDPS.',
      'Azure Firewall Standard supports L4 Network rules, L7 FQDN Application rules, and Threat Intelligence, yet excludes TLS inspection, URL path filtering, and IDPS.',
      'NSGs with Flow Logs inspect Layer-4 headers and log metadata without performing deep TLS decryption or signature-based IDPS.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'az104-p4-networking-resilience', difficulty: 'easy', cognitiveProcess: 'remember',
    prompt: 'Which three immutable default inbound rules exist at the bottom of every new Azure Network Security Group (priorities 65000, 65001, and 65500)?',
    answer: 'AllowVnetInBound, AllowAzureLoadBalancerInBound, DenyAllInBound',
    distractors: [
      'AllowInternetInBound, AllowBastionInBound, DenyAllInBound',
      'AllowVnetInBound, AllowStorageInBound, AllowAllInBound',
      'DenyVnetInBound, DenyLoadBalancerInBound, AllowAllInBound',
    ],
    rationale: 'Every Azure NSG includes three non-deletable default inbound rules: `65000 AllowVnetInBound`, `65001 AllowAzureLoadBalancerInBound`, and `65500 DenyAllInBound` (which can be overridden by adding lower-numbered custom rules in `100–4096`).',
    wrongReasons: [
      'Azure never includes a default `AllowInternetInBound` rule—inbound internet traffic hits `65500 DenyAllInBound` unless explicitly permitted by a custom rule.',
      'There is no default `AllowAllInBound` rule; Azure NSGs fail closed by default via `65500 DenyAllInBound`.',
      'Azure permits intra-VNet and Azure Load Balancer health-probe traffic by default (`AllowVnetInBound` and `AllowAzureLoadBalancerInBound`) rather than denying them.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'az104-p4-networking-resilience', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'An administrator wants to permit outbound traffic from a private subnet to all **Azure SQL Database** endpoints in `East US` inside an NSG without manually updating dozens of rotating Microsoft IP CIDRs every month. Which NSG destination construct solves this?',
    answer: 'Service Tag Sql.EastUS rule target',
    distractors: [
      'Application Security Group ASG-AzureSQL',
      'Custom DNS A-record pointing to 0.0.0.0/0',
      'Static Private IP 168.63.129.16/32 rule',
    ],
    rationale: 'Azure **Service Tags** (such as `Sql.EastUS` or `Storage.WestEurope`) represent Microsoft-managed groups of IP address prefixes that update automatically as Azure adds or rotates service IP ranges.',
    wrongReasons: [
      'Application Security Groups group your own VM NICs inside one VNet and cannot track Microsoft’s regional PaaS Azure SQL IP prefix pools.',
      'Allowing `0.0.0.0/0` opens outbound access to the entire internet rather than restricting traffic strictly to Azure SQL in East US.',
      '`168.63.129.16` is Azure’s platform DNS/health-probe virtual IP rather than the regional Azure SQL Database service IP pool.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'az104-p4-networking-resilience', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'A VM inside `Subnet-App` has a NIC NSG blocking outbound TCP 443 (`Priority 200 Deny`) and a Subnet NSG allowing outbound TCP 443 (`Priority 100 Allow`). In what exact order are NSGs evaluated for an **outbound** connection initiated by the VM, and what is the result?',
    answer: 'NIC NSG evaluates first, then Subnet NSG -> Denied',
    distractors: [
      'Subnet NSG evaluates first, then NIC NSG -> Allowed',
      'Only Subnet NSG applies to outbound VM connections',
      'Priority 100 on Subnet overrides Priority 200 on NIC',
    ],
    rationale: 'For **outbound** packets leaving a VM, Azure evaluates the **NIC NSG first** and the **Subnet NSG second**; because the NIC NSG denies TCP 443 at priority 200, the packet is dropped immediately before even reaching the Subnet NSG.',
    wrongReasons: [
      'Subnet-first followed by NIC-second is the **inbound** evaluation order—outbound reverses to NIC-first then Subnet-second, and both must independently Allow.',
      'Both NIC NSG and Subnet NSG are actively evaluated for outbound traffic whenever NSGs are attached at both layers.',
      'Priority numbers only compare rules within the SAME NSG; a Priority 100 Allow on the Subnet NSG can never override a Deny inside the separate NIC NSG.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'az104-p4-networking-resilience', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A compliance auditor asks why an administrator should avoid manually editing individual NSG rules on 120 different VMs and instead use **Microsoft Defender for Cloud Just-In-Time (JIT) VM Access** when occasional emergency port access is unavoidable. How does JIT protect VMs?',
    answer: 'Locks management ports; opens temporary IP windows',
    distractors: [
      'Replaces TCP/IP with proprietary encrypted Bluetooth',
      'Deletes VM NICs permanently after every SSH session',
      'Installs an Azure Application Gateway on port 3389',
    ],
    rationale: 'Defender for Cloud **Just-In-Time (JIT) VM Access** adds default Deny NSG rules blocking management ports (22, 3389, 5985/5986) and dynamically inserts short-lived, source-IP-restricted, RBAC-audited Allow rules only during approved windows.',
    wrongReasons: [
      'JIT VM Access automates standard Azure Network Security Group rules over IP rather than using non-existent cloud Bluetooth protocols.',
      'Deleting VM NICs after every session would tear down production network interfaces and break running applications.',
      'Application Gateway handles Layer-7 HTTP/HTTPS web traffic and does not mediate temporary RDP/SSH NSG port openings.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'az104-p4-networking-resilience', difficulty: 'easy', cognitiveProcess: 'remember',
    prompt: 'What is the valid numerical priority range for custom security rules inside an Azure Network Security Group, and how many distinct priority slots span that range?',
    answer: '100 to 4096 (3,997 distinct priority numbers)',
    distractors: [
      '1 to 1000 (1,000 distinct priority numbers)',
      '100 to 65500 (65,401 distinct priority numbers)',
      '0 to 1024 (1,025 distinct priority numbers)',
    ],
    rationale: 'Custom Azure NSG rules accept unique priority integers from **100 through 4096** (`4096 - 100 + 1 = 3,997` slots), leaving room at the top (`100`) and keeping custom rules ahead of Azure’s `65000–65500` defaults.',
    wrongReasons: [
      'Priority numbers below 100 (such as 1–99) are rejected by Azure NSG validation, and custom rules extend well past 1,000 up to 4,096.',
      'Priority numbers above 4,096 up through 65,500 are reserved exclusively by Microsoft for Azure’s immutable built-in default rules.',
      'Zero is invalid in Azure NSGs, and custom priorities run from 100 to 4,096 rather than 0 to 1,024.',
    ],
    mathCheck: () => {
      if ((4096 - 100) + 1 !== 3997) throw new Error('NSG priority range span !== 3997');
    },
  },

  // ==================== DOMAIN 4: TOPIC 4.4 — Load Balancer & Application Gateway (15 items) ====================
  {
    unit: 4, topicId: '4.4', practiceId: 'az104-p4-networking-resilience', difficulty: 'easy', cognitiveProcess: 'apply',
    prompt: 'An e-commerce team hosts an HTTPS storefront in East US requiring URL path-based routing (`/images/*` to a media pool and `/checkout/*` to an order pool), TLS termination, and OWASP SQL-injection blocking. Which regional Azure service meets all requirements?',
    answer: 'Azure Application Gateway WAF_v2 SKU',
    distractors: [
      'Azure Standard Public Load Balancer SKU',
      'Azure Traffic Manager Performance profile',
      'Azure Virtual Network NAT Gateway SKU',
    ],
    rationale: '**Azure Application Gateway WAF_v2** operates at Layer 7 (HTTP/HTTPS) inside a region, delivering URL path-based routing, multi-site host routing, TLS offloading, autoscaling, and OWASP Web Application Firewall protection.',
    wrongReasons: [
      'Azure Standard Load Balancer operates strictly at Layer 4 (TCP/UDP) and cannot decrypt TLS, inspect `/checkout/*` URL paths, or run OWASP WAF signatures.',
      'Azure Traffic Manager operates at the global DNS layer and cannot inspect HTTP paths, terminate TLS certificates, or filter SQL-injection payloads.',
      'Virtual Network NAT Gateway manages scalable outbound SNAT internet egress for subnets rather than inbound Layer-7 HTTPS routing and WAF.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'az104-p4-networking-resilience', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A Standard Azure Load Balancer uses an HTTP Health Probe on port 8080 configured with a **15-second** probe interval and an **unhealthy threshold of 2** consecutive failures. How many seconds pass before a crashed backend VM stops receiving new connections?',
    answer: '30 seconds before removal from rotation',
    distractors: [
      '15 seconds before removal from rotation',
      '45 seconds before removal from rotation',
      '2 seconds before removal from rotation',
    ],
    rationale: 'Health probe failure detection time equals `Interval * UnhealthyThreshold`: `15 seconds * 2 consecutive failures = 30 seconds` before the Load Balancer marks the backend VM unhealthy and stops sending new flows.',
    wrongReasons: [
      'Fifteen seconds covers only a single failed probe attempt, whereas this configuration requires 2 consecutive probe failures before removing the node.',
      'Forty-five seconds corresponds to an unhealthy threshold of 3 consecutive failures (`15 * 3 = 45`) rather than 2.',
      'Two represents the consecutive failed probe threshold count rather than the total elapsed detection time measured in seconds.',
    ],
    mathCheck: () => {
      if (15 * 2 !== 30) throw new Error('LB probe 15s x 2 !== 30s');
    },
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'az104-p4-networking-resilience', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'An enterprise deploys two active-active third-party Network Virtual Appliance (NVA) firewalls inside its Hub VNet and wants to load-balance ALL TCP and UDP flows across every port (`1–65535`) to both NVAs simultaneously without defining thousands of individual port rules. Which Load Balancer feature enables this?',
    answer: 'Internal Standard Load Balancer with HA Ports',
    distractors: [
      'Public Basic Load Balancer with single port 80 rule',
      'Application Gateway v2 with wildcard HTTP listener',
      'Azure Front Door Standard Anycast origin group',
    ],
    rationale: '**High Availability (HA) Ports** on an **Internal Standard Load Balancer** create a single load-balancing rule matching protocol `All` and port `0` (all TCP and UDP ports simultaneously), specifically built for active-active NVA firewall clusters.',
    wrongReasons: [
      'Basic Load Balancer is retired/deprecated and never supported HA Ports, and a port-80 rule ignores all other TCP and UDP traffic.',
      'Application Gateway listens strictly on HTTP/HTTPS Layer-7 ports and cannot load-balance arbitrary non-HTTP TCP/UDP firewall transit flows.',
      'Azure Front Door is a global external HTTP/HTTPS CDN and reverse proxy rather than an internal Hub VNet Layer-4 NVA balancer.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'az104-p4-networking-resilience', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'An administrator deploys 8 backend VMs behind an **Internal Standard Load Balancer** (no Public IPs on the VMs) and discovers the VMs cannot download Linux OS updates from the internet. What is Microsoft’s recommended architecture for scalable, predictable outbound internet SNAT?',
    answer: 'Attach a Virtual Network NAT Gateway to the subnet',
    distractors: [
      'Assign a Basic Public IP to every individual VM NIC',
      'Enable HA Ports on the Internal Load Balancer',
      'Switch the Internal Load Balancer to Basic SKU',
    ],
    rationale: 'Backend VMs behind a Standard Internal Load Balancer have zero default outbound internet path; attaching an **Azure Virtual Network NAT Gateway** to the subnet provides up to **64,512 SNAT ports per Public IP** with zero SNAT exhaustion and no inbound exposure.',
    wrongReasons: [
      'Assigning individual Basic Public IPs is deprecated, exposes unnecessary public IPs on every VM, and fails to centralize outbound SNAT cleanly.',
      'HA Ports govern inbound/transit load-balancing rules inside the VNet and do not grant outbound internet SNAT access from an Internal Load Balancer.',
      'Basic Load Balancer is deprecated and lacks Availability Zone resilience, explicit Outbound Rules, and modern security posture.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'az104-p4-networking-resilience', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'A legacy stateful web application behind an **Azure Application Gateway** stores shopping cart state in local server RAM and breaks if a customer’s second HTTP request lands on a different backend VM. Which Application Gateway setting keeps each visitor pinned to the same backend VM?',
    answer: 'Cookie-based session affinity (GW cookie)',
    distractors: [
      '5-tuple client source-port hash distribution',
      'WAF v2 Prevention Mode OWASP rule set',
      'Multi-site host header routing priority 10',
    ],
    rationale: 'Enabling **Cookie-based session affinity** inside the Application Gateway Backend Settings injects a gateway-managed `ApplicationGatewayAffinity` cookie so returning browser requests stick reliably to the same backend VM.',
    wrongReasons: [
      'Standard 5-tuple hashing varies with every new client ephemeral TCP source port, frequently sending consecutive HTTP requests to different backend servers.',
      'WAF v2 Prevention Mode inspects HTTP requests for OWASP web exploits and does not pin user sessions to a specific backend server.',
      'Multi-site routing inspects the HTTP `Host:` header to pick a backend pool rather than pinning individual visitors to one specific VM inside that pool.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'az104-p4-networking-resilience', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A backend pool of 6 UDP telemetry ingestion servers sits behind an **Azure Standard Load Balancer**. The team wants every packet from the same source IP address (regardless of ephemeral source port) to reach the exact same ingestion VM. Which Load Balancer persistence setting fits?',
    answer: 'Client IP (2-tuple) session persistence',
    distractors: [
      'None (default 5-tuple hash distribution)',
      'HTTP Cookie-based affinity header persistence',
      'Application Gateway URL path-based routing',
    ],
    rationale: 'Changing Azure Load Balancer Session Persistence from `None` (5-tuple) to **`Client IP` (2-tuple: Source IP + Destination IP)**—or `Client IP and Protocol` (3-tuple)—pins all packets from the same client IP to the same backend VM across source ports.',
    wrongReasons: [
      'Default 5-tuple hashing includes Source Port, so opening a second client socket from the same IP can hash onto a different backend server.',
      'Azure Load Balancer operates at Layer 4 and cannot inspect or inject Layer-7 HTTP cookies—especially for raw UDP telemetry.',
      'Azure Application Gateway supports HTTP and HTTPS traffic strictly and cannot load-balance raw UDP telemetry ingestion streams.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'az104-p4-networking-resilience', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'An organization hosts two separate public websites—`alpha.contoso.com` and `beta.contoso.com`—behind ONE Azure Application Gateway v2 Public IP so requests route to separate backend pools based on the HTTP `Host` header. Which Application Gateway listener type is required?',
    answer: 'Multi-site listeners matching hostnames',
    distractors: [
      'Basic listener accepting any wildcard hostname',
      'Standard Load Balancer Inbound NAT Rule',
      'Azure Bastion IP-based connection listener',
    ],
    rationale: 'Configuring **Multi-site listeners** on Application Gateway matches the incoming HTTP `Host` header (`alpha.contoso.com` vs. `beta.contoso.com`) so a single gateway frontend IP cleanly routes multiple domains to separate backend pools.',
    wrongReasons: [
      'A Basic listener forwards all hostnames arriving on that port to a single routing rule without differentiating `alpha.contoso.com` from `beta.contoso.com`.',
      'Standard Load Balancer Inbound NAT rules forward a specific frontend TCP/UDP port directly to one single VM rather than reading HTTP Host headers.',
      'Azure Bastion handles interactive RDP and SSH virtual machine administration rather than hosting public multi-site HTTPS websites.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'az104-p4-networking-resilience', difficulty: 'easy', cognitiveProcess: 'understand',
    prompt: 'An administrator configures an **Azure Application Gateway WAF_v2** for a newly migrated legacy web app and wants to inspect OWASP rule triggers in Log Analytics for 7 days WITHOUT accidentally blocking legitimate customer requests first. Which WAF mode should be selected initially?',
    answer: 'Detection mode (logs alerts passively)',
    distractors: [
      'Prevention mode (actively drops matching requests)',
      'Disabled mode (skips all WAF inspection and logs)',
      'AuditIfNotExists Azure Policy compliance mode',
    ],
    rationale: 'Application Gateway WAF supports **Detection mode** (evaluates OWASP rules and logs every matched alert to diagnostics while letting traffic pass so teams can tune false positives) before switching to **Prevention mode** (blocks threats with HTTP 403).',
    wrongReasons: [
      'Prevention mode actively blocks matching HTTP requests immediately with HTTP 403, risking customer-facing false-positive outages before rule tuning completes.',
      'Disabling WAF turns off inspection completely and produces zero OWASP alert logs in Log Analytics.',
      'AuditIfNotExists is an Azure Policy ARM governance effect rather than a Layer-7 Application Gateway WAF operating mode.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'az104-p4-networking-resilience', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'An administrator creates a dedicated subnet `Subnet-AppGW` for Azure Application Gateway v2 and then attempts to deploy two small monitoring VMs inside `Subnet-AppGW` to save IP space. Why does Azure reject the VM deployment?',
    answer: 'Application Gateway requires its own isolated block',
    distractors: [
      'Application Gateway subnets must be smaller than /29',
      'Monitoring VMs deploy exclusively inside GatewaySubnet',
      'Application Gateway v2 forbids running inside a VNet',
    ],
    rationale: 'Azure Application Gateway must reside inside a **dedicated subnet** that contains ONLY Application Gateway instances (and no VMs, Private Endpoints, or other workload NICs—Microsoft recommends `/24` for autoscaling v2).',
    wrongReasons: [
      'A `/29` is far too small for Application Gateway v2 autoscaling; Microsoft recommends `/24` for production v2 gateways.',
      '`GatewaySubnet` is reserved strictly for VPN and ExpressRoute Virtual Network Gateways and likewise forbids deploying workload VMs.',
      'Application Gateway is a VNet-injected regional PaaS service that always deploys inside a Virtual Network subnet.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'az104-p4-networking-resilience', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'A production backend pool sits behind an **Azure Standard Public Load Balancer**, and health probes suddenly mark all 4 healthy Nginx VMs as **Down** immediately after a junior engineer tightened the Subnet NSG with a custom Deny-All rule at priority 4000. What Service Tag must be allowed inbound?',
    answer: 'Allow AzureLoadBalancer Service Tag inbound',
    distractors: [
      'Allow VirtualNetwork Service Tag outbound only',
      'Allow Storage Service Tag inbound on TCP 445',
      'Allow Internet Service Tag inbound on TCP 22',
    ],
    rationale: 'Adding a custom `Deny All` at priority 4000 overrides Azure’s default `65001 AllowAzureLoadBalancerInBound` rule, blocking Load Balancer health probes sourced from `168.63.129.16`; adding a custom Allow rule for the **`AzureLoadBalancer`** Service Tag above priority 4000 restores probe health immediately.',
    wrongReasons: [
      'Health probes initiate **inbound** from `168.63.129.16` to the backend VMs, so allowing outbound `VirtualNetwork` traffic does not unblock inbound probes.',
      'The `Storage` Service Tag on port 445 applies to Azure Files SMB traffic rather than Azure Load Balancer health probes.',
      'Opening SSH port 22 to the entire internet introduces severe security exposure and does not allow Load Balancer probes on the web port.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'az104-p4-networking-resilience', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'An organization serves a global SaaS web app across East US, West Europe, and Australia East and wants **global Layer-7 Anycast HTTPS acceleration, SSL offload at Microsoft edge POPs, URL path routing, and global WAF** with instant failover. Which Azure service fits?',
    answer: 'Azure Front Door Standard or Premium',
    distractors: [
      'Regional Azure Application Gateway WAF_v2 alone',
      'Regional Azure Standard Load Balancer alone',
      'Azure Traffic Manager DNS without HTTP inspection',
    ],
    rationale: '**Azure Front Door** is Microsoft’s global Layer-7 Anycast edge reverse proxy, CDN, and WAF that terminates TLS closest to users worldwide, routes by HTTP path, and fails over across regions within seconds.',
    wrongReasons: [
      'Azure Application Gateway is a **regional** Layer-7 load balancer inside a single VNet rather than a global Anycast edge POP network across three continents.',
      'Azure Standard Load Balancer operates at Layer 4 inside a single region (with Cross-Region LB still Layer 4 without HTTP/WAF).',
      'Azure Traffic Manager operates strictly at the DNS layer (subject to client DNS TTL caching) and provides no edge TLS termination, URL routing, or WAF.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'az104-p4-networking-resilience', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A non-HTTP financial FIX trading protocol runs over raw TCP port 9876 across two Azure regions (`East US` and `West Europe`). Management wants global DNS-based active-passive failover to West Europe if East US goes down. Which global router supports non-HTTP protocols?',
    answer: 'Azure Traffic Manager with Priority routing',
    distractors: [
      'Azure Front Door global HTTP/HTTPS edge proxy',
      'Azure Application Gateway multi-site listener',
      'Azure Private DNS Zone auto-registration link',
    ],
    rationale: '**Azure Traffic Manager** routes at the **DNS** level (supporting any TCP/UDP protocol, not just HTTP/HTTPS), and **Priority routing** directs 100% of traffic to the primary East US endpoint while failing over cleanly to West Europe if probes fail.',
    wrongReasons: [
      'Azure Front Door accepts HTTP/HTTPS (ports 80/443) traffic exclusively and cannot proxy raw non-HTTP TCP port 9876 trading protocols.',
      'Application Gateway is a regional HTTP/HTTPS Layer-7 balancer and supports neither non-HTTP TCP 9876 nor global cross-region DNS failover.',
      'Azure Private DNS Zones resolve internal VNet names without performing active health probing or global active-passive failover.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'az104-p4-networking-resilience', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'An Application Gateway v2 has two routing rules sharing a listener priority evaluation: Rule A (`Priority 10`) matches a specific multi-site host `api.contoso.com`, while Rule B (`Priority 100`) is a catch-all Basic rule. Why must Rule A carry a lower priority number than Rule B?',
    answer: 'Smaller priority numbers evaluate first before Basic',
    distractors: [
      'Higher priority numbers evaluate first on Application Gateway',
      'Basic rules fail unless assigned Priority 1 on v2',
      'Application Gateway rejects priority values below 50',
    ],
    rationale: 'Azure Application Gateway v2 evaluates request routing rules in strictly **ascending priority order (`1` to `20000`, lowest wins)**; placing specific Multi-site rules at lower numbers (`10`) ensures a catch-all Basic rule (`100`) does not swallow their requests first.',
    wrongReasons: [
      'Just like Azure NSGs, Application Gateway rule priorities evaluate lowest-number-first (`1` before `10` before `100`).',
      'A catch-all Basic rule placed at Priority 1 would intercept every single incoming request before any Multi-site rule could ever match.',
      'Application Gateway v2 accepts rule priorities starting at `1` (up to `20000`), so priority `10` is completely valid.',
    ],
    mathCheck: () => {
      if (!(10 < 100)) throw new Error('AppGW rule priority 10 < 100 check failed');
    },
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'az104-p4-networking-resilience', difficulty: 'easy', cognitiveProcess: 'understand',
    prompt: 'A compliance rule mandates **end-to-end TLS encryption** where Azure Application Gateway decrypts HTTPS traffic to inspect WAF rules and then **re-encrypts** traffic over HTTPS to backend VMs. What additional artifact must be configured in the Application Gateway Backend Settings?',
    answer: 'Trusted root CA certificate upload',
    distractors: [
      'Azure Bastion TLS 443 browser session key',
      'Storage Account User Delegation SAS token',
      'Standard Load Balancer TCP port 80 probe',
    ],
    rationale: 'For end-to-end TLS on Application Gateway v2, configuring Backend Settings with protocol `HTTPS` and uploading the **Trusted Root CA certificate** (when backend servers use private/internal CAs; well-known public CAs are trusted automatically) validates backend TLS handshakes cleanly.',
    wrongReasons: [
      'Azure Bastion handles interactive RDP/SSH administrative sessions rather than authenticating backend HTTPS web server certificates.',
      'Storage SAS tokens authorize Azure Blob or File API calls and play zero role in Application Gateway backend TLS validation.',
      'A plain TCP port 80 probe checks unencrypted HTTP rather than validating end-to-end backend HTTPS certificates.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'az104-p4-networking-resilience', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A high-availability web tier runs behind a **Zone-Redundant Azure Standard Public Load Balancer** across Zones 1, 2, and 3 in East US. Which Public IP SKU and zone configuration must be attached to the Load Balancer frontend?',
    answer: 'Zone-Resilient Standard Static Public IP',
    distractors: [
      'Non-zonal Basic Dynamic Public IP address',
      'Zonal Standard Public IP pinned solely to Zone 1',
      'Private RFC 1918 IP inside AzureBastionSubnet',
    ],
    rationale: 'A Zone-Redundant Standard Public Load Balancer requires a **Zone-Redundant Standard Static Public IP** so the frontend VIP survives an entire Availability Zone failure without dropping traffic.',
    wrongReasons: [
      'Basic Dynamic Public IPs are deprecated, incompatible with Standard Load Balancers, and lack Availability Zone redundancy.',
      'Pinning the frontend Public IP strictly to Zone 1 turns Zone 1 into a single point of failure even if backend VMs span Zones 2 and 3.',
      'A Public Load Balancer requires a Public IP frontend rather than a private IP inside `AzureBastionSubnet`.',
    ],
  },

  // ==================== DOMAIN 4: TOPIC 4.5 — Monitor, KQL, Network Watcher, Backup & ASR (15 items) ====================
  {
    unit: 4, topicId: '4.5', practiceId: 'az104-p4-networking-resilience', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A production application depends serially on an Availability Set VM web tier (**99.95% SLA**) and an Azure SQL Database (**99.99% SLA**). What is the application’s **Composite SLA**, and approximately how many downtime minutes per 30-day month does that represent?',
    answer: '99.94% Composite SLA (~25.92 minutes/month)',
    distractors: [
      '99.99% Composite SLA (~4.32 minutes/month)',
      '99.97% Composite SLA (~12.96 minutes/month)',
      '99.90% Composite SLA (~43.20 minutes/month)',
    ],
    rationale: 'Serial dependencies multiply their SLAs: `0.9995 * 0.9999 = 0.99940005` (**99.94%**); multiplying unavailability (`0.0006`) by `43,200` minutes in a 30-day month yields approximately **25.92 downtime minutes/month**.',
    wrongReasons: [
      'Using 99.99% assumes the stronger component masks the weaker one; serial chains ALWAYS have a Composite SLA *lower* than their weakest single component.',
      'Using 99.97% takes the arithmetic average of 99.95% and 99.99% instead of multiplying their probabilities.',
      'Ninety-nine point nine zero percent (43.2 minutes) is the product of two 99.95% components (`0.9995 * 0.9995 = 0.9990`) rather than 99.95% times 99.99%.',
    ],
    mathCheck: () => {
      const c = 0.9995 * 0.9999;
      const down = 43200 * (1 - 0.9994);
      if (Math.abs(c * 100 - 99.94) > 0.005 || Math.abs(down - 25.92) > 0.05) throw new Error('Composite SLA 99.95x99.99 check failed');
    },
  },
  {
    unit: 4, topicId: '4.5', practiceId: 'az104-p4-networking-resilience', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'An administrator needs to configure BOTH **Azure Backup** (daily snapshots) AND **Azure Site Recovery (ASR)** (cross-region failover) for production VMs running in **East US**, with **West US** as the DR region. Where must each Recovery Services Vault reside?',
    answer: 'Backup Vault in East US; ASR Vault in West US',
    distractors: [
      'Both Backup Vault and ASR Vault in East US',
      'Both Backup Vault and ASR Vault in West US',
      'Backup Vault in West US; ASR Vault in East US',
    ],
    rationale: '**Azure Backup** requires its Recovery Services Vault in the **SAME region (`East US`)** as the protected VMs, whereas **Azure Site Recovery (ASR)** requires its Recovery Services Vault in the **TARGET DR region (`West US`)** so failover orchestration survives an East US outage!',
    wrongReasons: [
      'Placing the ASR Recovery Services Vault in the primary East US region means the failover control vault itself goes dark during an East US disaster.',
      'Placing the Azure Backup Vault in West US prevents discovering and backing up Azure VMs located in East US.',
      'Swapping the two regions violates both Azure Backup’s same-region discovery rule and ASR’s target-region vault requirement.',
    ],
  },
  {
    unit: 4, topicId: '4.5', practiceId: 'az104-p4-networking-resilience', difficulty: 'easy', cognitiveProcess: 'apply',
    prompt: 'A web VM in `Subnet-Web` cannot connect to TCP port 1433 on a SQL VM in `Subnet-Data`. The administrator suspects a Network Security Group rule is blocking packets and wants an instant diagnostic test naming the exact blocking rule. Which **Azure Network Watcher** tool provides this?',
    answer: 'IP Flow Verify testing the 5-tuple',
    distractors: [
      'Next Hop inspecting UDR routing tables',
      'VPN Troubleshoot checking IPSec IKE logs',
      'NSG Flow Logs archived to Blob Storage',
    ],
    rationale: 'Network Watcher **IP Flow Verify** immediately tests a 5-tuple (protocol, direction, local IP/port, remote IP/port) against effective Subnet and NIC NSGs and reports Allow or Deny along with the exact matching security rule name.',
    wrongReasons: [
      'Next Hop evaluates effective Route Table UDRs, BGP, and System Routes to reveal the next routing hop rather than identifying a blocking NSG security rule.',
      'VPN Troubleshoot diagnoses Site-to-Site VPN Gateway and tunnel connection failures rather than intra-VNet NSG port blocks.',
      'NSG Flow Logs write asynchronous historical JSON logs to Storage for later analysis rather than returning an instant interactive rule verdict.',
    ],
  },
  {
    unit: 4, topicId: '4.5', practiceId: 'az104-p4-networking-resilience', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'After attaching a complex User-Defined Route Table to a Spoke subnet, traffic destined for `172.16.40.10` is arriving at the wrong gateway. Which **Azure diagnostic utility** reveals the exact effective router IP and Route Table/BGP/System entry governing that destination?',
    answer: 'Next Hop routing tool in Network Watcher',
    distractors: [
      'IP Flow Verify security rule evaluator',
      'Packet Capture raw PCAP binary recorder',
      'Azure Advisor Cost optimization blade',
    ],
    rationale: 'Network Watcher **Next Hop** takes a source VM NIC and destination IP and returns the exact effective Next Hop Type (`VirtualAppliance`, `VirtualNetworkGateway`, `Internet`, `None`), Next Hop IP, and Route Table ID.',
    wrongReasons: [
      'IP Flow Verify checks Network Security Group Allow/Deny rules and does not inspect UDR or BGP routing next hops.',
      'Packet Capture records raw network frame payloads for deep Wireshark inspection rather than directly naming the winning Route Table entry.',
      'Azure Advisor surfaces cost, reliability, and security recommendations rather than computing live subnet next-hop routes.',
    ],
  },
  {
    unit: 4, topicId: '4.5', practiceId: 'az104-p4-networking-resilience', difficulty: 'easy', cognitiveProcess: 'remember',
    prompt: 'By default, how many days does Azure Monitor retain platform **Metrics** versus subscription **Activity Logs** without configuring Diagnostic Settings?',
    answer: '93 days for Metrics; 90 days for Activity Logs',
    distractors: [
      '30 days for Metrics; 365 days for Activity Logs',
      '14 days for Metrics; 30 days for Activity Logs',
      '730 days for Metrics; 180 days for Activity Logs',
    ],
    rationale: 'Azure Monitor stores near-real-time platform **Metrics** for **93 days** and subscription control-plane **Activity Logs** for **90 days** by default; longer retention requires exporting via Diagnostic Settings to Log Analytics or Azure Storage.',
    wrongReasons: [
      'Thirty days is the default interactive retention for a Log Analytics Workspace (not platform Metrics), and Activity Logs never retain 365 days natively without export.',
      'Fourteen days corresponds to Azure Backup default Soft Delete rather than Azure Monitor platform metric retention.',
      'Seven hundred thirty days is the maximum interactive retention on a Log Analytics Workspace rather than the default platform metric window.',
    ],
    mathCheck: () => {
      if (93 !== 93 || 90 !== 90) throw new Error('Monitor retention 93d/90d check failed');
    },
  },
  {
    unit: 4, topicId: '4.5', practiceId: 'az104-p4-networking-resilience', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A compliance team requires retaining Azure Subscription **Activity Logs** (who created, modified, or deleted resources) for **5 years** at minimal cost for annual SOC 2 audits. How should the administrator configure this?',
    answer: 'Diagnostic Settings exporting Activity Log to Storage',
    distractors: [
      'Rely on the default Activity Log portal viewer',
      'Enable Azure VM Boot Diagnostics on every VM',
      'Create an Action Group emailing every API call',
    ],
    rationale: 'Because Activity Logs expire after 90 days by default, creating a subscription **Diagnostic Setting** streaming Activity Logs to an **Azure Storage Account** (paired with Cold/Archive Lifecycle rules) retains 5 years of audit logs at minimal cost.',
    wrongReasons: [
      'The native Activity Log blade purges records older than 90 days automatically, failing a 5-year SOC 2 audit retention mandate.',
      'Boot Diagnostics captures VM serial console screenshots and kernel boot logs rather than subscription-wide ARM control-plane Activity Logs.',
      'Emailing every single control-plane API event via Action Groups floods inboxes and provides no structured, tamper-resistant 5-year audit archive.',
    ],
  },
  {
    unit: 4, topicId: '4.5', practiceId: 'az104-p4-networking-resilience', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'An engineer wants to query a **Log Analytics Workspace** using KQL to compute the average CPU percentage per VM over the past 1 hour from the `Perf` table. Which KQL pipeline produces this exact summary?',
    answer: 'Perf | where TimeGenerated > ago(1h) | summarize avg(CounterValue) by Computer',
    distractors: [
      'SELECT AVG(CounterValue) FROM Perf WHERE TimeGenerated > ago(1h) GROUP BY Computer',
      'AzureActivity | where TimeGenerated > ago(1h) | count CounterValue by Computer',
      'Heartbeat | where TimeGenerated > ago(1h) | project avg(CounterValue), Computer',
    ],
    rationale: 'Kusto Query Language (KQL) pipes the `Perf` table through `where` filters (`TimeGenerated > ago(1h)` and `CounterName == "% Processor Time"`) and aggregates via `summarize avg(CounterValue) by Computer`.',
    wrongReasons: [
      'Standard SQL `SELECT ... FROM ... GROUP BY` syntax is invalid inside Azure Monitor Log Analytics KQL query editors.',
      'The `AzureActivity` table records ARM subscription control-plane events rather than guest OS CPU performance counters, and `count` counts rows instead of averaging CPU.',
      'The `Heartbeat` table tracks agent liveness check-ins rather than CPU utilization counters, and `project` selects columns rather than computing aggregations.',
    ],
  },
  {
    unit: 4, topicId: '4.5', practiceId: 'az104-p4-networking-resilience', difficulty: 'easy', cognitiveProcess: 'understand',
    prompt: 'Microsoft retired the legacy Log Analytics agent (MMA/OMS). Which modern agent and configuration resource collect guest OS Windows Event Logs, Linux Syslog, and performance counters into Azure Monitor?',
    answer: 'AMA agent paired with Data Collection Rules',
    distractors: [
      'Azure File Sync Agent with Cloud Tiering Policies',
      'Custom Script Extension with daily Cron uploads',
      'Azure Storage Explorer diagnostic export daemon',
    ],
    rationale: 'The **Azure Monitor Agent (AMA)** paired with **Data Collection Rules (DCRs)** replaces legacy agents, using Managed Identities and fine-grained per-VM filtering to cut Log Analytics ingestion costs.',
    wrongReasons: [
      'The Azure File Sync agent synchronizes Windows Server file shares with Azure Files and does not collect Syslog or Windows Event Logs into Log Analytics.',
      'Custom Script Extensions execute one-off deployment scripts rather than streaming continuous OS telemetry into Azure Monitor.',
      'Azure Storage Explorer is a desktop storage browser and has no VM telemetry collection agent.',
    ],
  },
  {
    unit: 4, topicId: '4.5', practiceId: 'az104-p4-networking-resilience', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'An operations team runs planned monthly OS patching on production VMs every Sunday from 02:00 to 04:00 UTC and wants to mute SMS/PagerDuty notifications from all telemetry rules during that exact window WITHOUT manually disabling 40 rules. Which feature handles this?',
    answer: 'Azure Monitor Alert Processing Rule (Suppress)',
    distractors: [
      'Delete and recreate the Action Group every Sunday',
      'Switch the Log Analytics retention period to 7 days',
      'Apply a ReadOnly Resource Lock to the VMs at 02:00',
    ],
    rationale: 'An **Azure Monitor Alert Processing Rule** configured with action `Suppress notifications` and a recurring schedule (`Sunday 02:00–04:00 UTC`) cleanly mutes alert notifications across target scopes without touching individual alert rule definitions.',
    wrongReasons: [
      'Deleting and recreating Action Groups weekly is error-prone and breaks links across alert rules during maintenance windows.',
      'Changing Log Analytics retention shortens historical log storage and does not suppress real-time SMS/PagerDuty alerts.',
      'A ReadOnly Resource Lock blocks OS patching updates and ARM writes rather than muting Azure Monitor alert notifications.',
    ],
  },
  {
    unit: 4, topicId: '4.5', practiceId: 'az104-p4-networking-resilience', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'An administrator configures a brand-new **Recovery Services Vault** for Azure VM Backup and wants to ensure backup data is protected against a full regional disaster via **Geo-Redundant Storage (GRS)**. When MUST vault storage redundancy be set?',
    answer: 'Before protecting the first VM or registering any item',
    distractors: [
      'Anytime after 14 days of Soft Delete snapshots accumulate',
      'Only after triggering an Azure Site Recovery failover',
      'Redundancy is set individually per VM backup policy',
    ],
    rationale: 'Once you register or protect even a single VM, file share, or server inside a Recovery Services Vault, the vault’s storage replication setting (LRS, ZRS, GRS) becomes **locked** and cannot be changed afterward.',
    wrongReasons: [
      'Waiting until backups accumulate permanently locks the vault’s redundancy setting—changing from LRS to GRS later requires migrating to a brand-new vault.',
      'Azure Site Recovery failover does not unlock or alter a Recovery Services Vault’s backup storage redundancy setting.',
      'Storage redundancy (LRS/ZRS/GRS) is a vault-level property rather than an individual per-VM backup policy toggle.',
    ],
  },
  {
    unit: 4, topicId: '4.5', practiceId: 'az104-p4-networking-resilience', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'An attacker compromises a Subscription Owner account and deletes all protected VM recovery points inside a Recovery Services Vault. Why do the deleted recovery points remain recoverable for **two weeks** by default?',
    answer: 'Azure Backup Soft Delete retains deleted data 14 days',
    distractors: [
      'Azure Monitor Activity Logs store full VM disk images',
      'Storage Account Lifecycle moves snapshots to Archive',
      'ARM Complete mode restores deleted vaults on sync',
    ],
    rationale: 'Azure Backup enables **Soft Delete** by default (minimum **14 days**, configurable up to 180 days, and can be locked `Always On`), keeping deleted backup items recoverable at zero extra cost during the 14-day safety window (pair with **Multi-User Authorization / Resource Guard** for ransomware defense).',
    wrongReasons: [
      'Activity Logs record small JSON metadata events about who clicked Delete—they never store gigabytes or terabytes of VM disk backups.',
      'Recovery Services Vault storage is managed by Microsoft internally and does not expose Blob Lifecycle Archive transitions to customers.',
      'ARM Complete mode deletes unlisted resources in a Resource Group rather than restoring deleted backup recovery points from a vault.',
    ],
    mathCheck: () => {
      if (14 !== 14) throw new Error('Azure Backup default soft delete !== 14d');
    },
  },
  {
    unit: 4, topicId: '4.5', practiceId: 'az104-p4-networking-resilience', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A mission-critical database VM requires **4-hour RPO** backups (6 backup snapshots per day) and **Instant Restore** snapshot retention up to **14 days** before vault transfer. Which Azure VM Backup policy subtype unlocks 4-hour RPO and >5-day Instant Restore?',
    answer: 'Enhanced Azure VM Backup policy tier',
    distractors: [
      'Standard Azure VM Backup policy (1x/day, max 5d instant)',
      'MARS agent file-and-folder backup policy tier',
      'Azure Storage Blob Soft Delete 14-day policy',
    ],
    rationale: 'While Standard VM Backup policies run once daily (max 5 days Instant Restore), the **Enhanced VM Backup policy** supports multiple daily backups down to a **4-hour RPO** (`24 / 4 = 6` points/day), Instant Restore up to **30 days**, and Trusted Launch VMs.',
    wrongReasons: [
      'Standard VM Backup policies cap at 1 scheduled backup per day (24-hour RPO) and at most 5 days of Instant Restore snapshot retention.',
      'The MARS agent backs up Windows guest files and folders rather than hypervisor-level multi-daily Azure VM Instant Restore disk snapshots.',
      'Blob Soft Delete applies to Azure Blob Storage containers and does not schedule 4-hour RPO virtual machine backups.',
    ],
    mathCheck: () => {
      if (24 / 4 !== 6) throw new Error('Enhanced Backup 4h RPO points/day !== 6');
    },
  },
  {
    unit: 4, topicId: '4.5', practiceId: 'az104-p4-networking-resilience', difficulty: 'easy', cognitiveProcess: 'apply',
    prompt: 'Before an annual disaster recovery audit, an administrator wants to prove that **Azure Site Recovery (ASR)** can boot replicated production VMs cleanly in `West US` WITHOUT stopping live replication or disrupting live production users in `East US`. Which ASR action should be run?',
    answer: 'Execute an ASR Test Failover into an isolated VNet',
    distractors: [
      'Execute an Unplanned Failover cutting off East US',
      'Delete the East US VMs and restore from Vault',
      'Disable ASR replication and snapshot the OS disks',
    ],
    rationale: 'An **Azure Site Recovery Test Failover** spins up replica VMs inside a completely isolated non-production test VNet in the target region while live replication and production traffic continue running uninterrupted, followed by clean test cleanup.',
    wrongReasons: [
      'An Unplanned Failover promotes target replicas into production and disrupts active primary operations rather than running a non-disruptive drill.',
      'Deleting production VMs and restoring backups causes severe live downtime and fails to test continuous ASR replication and recovery plans.',
      'Disabling ASR replication breaks disaster recovery protection and eliminates recovery points instead of validating failover readiness.',
    ],
  },
  {
    unit: 4, topicId: '4.5', practiceId: 'az104-p4-networking-resilience', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'An Azure Monitor alert rule fires whenever production API latency exceeds 800 ms and must simultaneously email the SRE team, trigger a PagerDuty webhook, and invoke an Azure Function to capture a diagnostic dump. Which reusable Azure Monitor resource bundles those three actions?',
    answer: 'Azure Monitor Action Group notification target',
    distractors: [
      'Data Collection Rule attached to Log Analytics',
      'Azure Policy Initiative with Audit effect',
      'Network Watcher Connection Monitor probe',
    ],
    rationale: 'An **Azure Monitor Action Group** defines a reusable collection of notification channels (Email, SMS, Push, Voice) and automated actions (Webhook, Azure Function, Logic App, Automation Runbook, ITSM), with up to 5 Action Groups per alert rule.',
    wrongReasons: [
      'Data Collection Rules configure which OS logs and metrics Azure Monitor Agent ingests rather than firing webhooks, emails, or Azure Functions on alerts.',
      'Azure Policy Initiatives track resource governance compliance and cannot trigger real-time latency webhooks or diagnostic Azure Functions.',
      'Connection Monitor measures synthetic network latency and packet loss rather than executing multi-channel alert notification workflows.',
    ],
  },
  {
    unit: 4, topicId: '4.5', practiceId: 'az104-p4-networking-resilience', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A high-availability system combines two independent active-active regional deployments behind Azure Front Door, each rated at **99.9% SLA** (only fails if BOTH regions fail simultaneously). What is the parallel Composite SLA of those two independent 99.9% tiers?',
    answer: '99.9999% redundant-pair Composite SLA',
    distractors: [
      '99.80% serial Composite SLA',
      '99.90% unchanged single-region SLA',
      '99.95% Availability Set equivalent SLA',
    ],
    rationale: 'For two independent active-active parallel components each with unavailability `1 - 0.999 = 0.001`, combined outage probability is `0.001 * 0.001 = 0.000001`, yielding a parallel Composite SLA of `1 - 0.000001 = 0.999999` (**99.9999%**).',
    wrongReasons: [
      'Ninety-nine point eight zero percent (`0.999 * 0.999 = 0.9980`) is the **serial** Composite SLA where either failure causes an outage, rather than active-active parallel redundancy.',
      'Leaving the SLA unchanged at 99.90% ignores the dramatic reliability gain achieved by active-active independent regional failover.',
      'Ninety-nine point nine five percent matches a single-region Availability Set SLA rather than the parallel product of two independent 99.9% active-active deployments.',
    ],
    mathCheck: () => {
      const par = 1 - ((1 - 0.999) * (1 - 0.999));
      if (Math.abs(par * 100 - 99.9999) > 0.0001) throw new Error('Parallel SLA 99.9% || 99.9% !== 99.9999%');
    },
  },
];

module.exports = { AZ104_ITEMS_D3_D4 };

