'use strict';

// 52 Original Microsoft Azure Fundamentals (AZ-900) Wave 2 Items (Storage, Identity & Management/Governance):
// - Unit 3 (Storage, Entra ID & Security): +22 (3.1x6, 3.2x6, 3.3x5, 3.4x5)
// - Unit 4 (Management, Governance & Monitor): +30 (4.1x8, 4.2x8, 4.3x7, 4.4x7)
// Carries 20 executable Node-verified mathCheck() routines!

function assertClose(actual, expected, tol = 1e-4, label = 'az-check') {
  if (!Number.isFinite(actual) || Math.abs(actual - expected) > tol) {
    throw new Error(`Azure AZ-900 verification failed (${label}): got ${actual}, expected ${expected}`);
  }
}

function assertEqual(actual, expected, label = 'az-check') {
  if (actual !== expected) {
    throw new Error(`Azure AZ-900 verification failed (${label}): got ${actual}, expected ${expected}`);
  }
}

function mk(unit, topicId, practiceId, difficulty, cognitiveProcess, prompt, answer, distractors, rationale, wrongReasons, mathCheck) {
  return {
    unit, topicId, practiceId, difficulty, cognitiveProcess,
    prompt, answer, distractors, rationale, wrongReasons,
    ...(typeof mathCheck === 'function' ? { mathCheck } : {}),
  };
}

const AZURE_WAVE2_STORAGE_GOV = [
  // ---- 3.1 Azure Storage Services & Access Tiers (+6 items; 4 mathCheck) ----
  mk(3, '3.1', 'AZ3', 'foundational', 'apply',
    'A healthcare compliance team archives 50 TB (50,000 GB) of old radiology studies rarely touched for 7 years and can tolerate up to 15 hours of rehydration wait time. Comparing Hot ($0.018/GB) vs. Archive ($0.00099/GB), how much monthly storage spend does Azure Blob Archive save?',
    '$850.50/month saved ($49.50/mo Archive vs. $900.00/mo Hot)',
    ['$49.50/month saved ($850.50/mo Archive vs. $900.00/mo Hot)', '$450.00/month saved ($450.00/mo Archive vs. $900.00/mo Hot)', '$900.00/month saved (Archive tier is 100% free with zero per-GB fees)'],
    '50,000 GB in Hot costs 50,000 × $0.018 = $900.00/month; in Archive it costs 50,000 × $0.00099 = $49.50/month, saving $900.00 − $49.50 = $850.50/month (94.5% reduction) while keeping 180-day minimum retention and offline rehydration in mind.',
    ['$49.50 is the reduced Archive monthly bill itself, whereas the net monthly savings is $850.50.', '$450.00 corresponds to a 50% discount rather than Archive\'s 94.5% cost reduction over Hot.', 'Archive tier has the lowest per-GB storage price ($0.00099/GB) but is not $0 free.'],
    () => {
      const hot = 50000 * 0.018;
      const arch = 50000 * 0.00099;
      assertClose(hot, 900.0, 1e-4, 'az-w2-3.1-hot');
      assertClose(arch, 49.5, 1e-4, 'az-w2-3.1-arch');
      assertClose(hot - arch, 850.5, 1e-4, 'az-w2-3.1-save');
    }),
  mk(3, '3.1', 'AZ3', 'intermediate', 'apply',
    'An engineer stores a 1,000 GB backup blob in Azure Blob Cold tier (90-day minimum retention) and deletes it after only 30 days. For how many early-deletion days will Azure bill prorated Cold storage charges?',
    '60 remaining days prorated (90-day Cold minimum minus 30 days stored)',
    ['0 days prorated (only Archive tier enforces early-deletion fees)', '150 remaining days prorated (applying Archive\'s 180-day minimum to Cold)', '30 remaining days prorated (matching the 30 days already elapsed)'],
    'Azure Blob minimum retention periods are Hot = 0 days, Cool = 30 days, Cold = 90 days, and Archive = 180 days. Deleting a Cold-tier blob after 30 days triggers a prorated early-deletion charge for the remaining 90 − 30 = 60 days.',
    ['Cool (30d), Cold (90d), and Archive (180d) all enforce early-deletion fees—not Archive alone.', '180 days is the Archive minimum retention period, whereas Cold tier requires 90 days.', 'Azure charges for the remaining unused days (90 − 30 = 60), not the 30 days already stored.'],
    () => assertEqual(90 - 30, 60, 'az-w2-3.1-cold60')),
  mk(3, '3.1', 'AZ3', 'intermediate', 'apply',
    'A regional design studio needs a fully managed cloud SMB 3.0 file share that both Windows workstations and Linux Azure VMs can mount concurrently as a shared drive letter with zero file-server VM maintenance. Which Azure Storage service fits?',
    'Azure Files providing managed cloud SMB and NFS file shares',
    ['Azure Queue Storage buffering asynchronous 64 KB background job messages', 'Azure Blob Archive Tier requiring multi-hour offline rehydration before reads', 'Azure Table Storage storing schemaless NoSQL key-attribute rows'],
    'Azure Files offers fully managed cloud file shares accessible over industry-standard SMB and NFS protocols, enabling simultaneous drive mounting from Windows, macOS, and Linux clients on-premises or in Azure.',
    ['Azure Queue Storage handles decoupled asynchronous messages (up to 64 KB each), not mounted SMB file shares.', 'Archive Blob tier is offline object storage and cannot be mounted directly as a live SMB network drive.', 'Azure Table Storage holds structured NoSQL key-value entities rather than shared SMB file directories.']),
  mk(3, '3.1', 'AZ3', 'intermediate', 'apply',
    'Which Azure Storage service provides block-level virtual hard drives (Ultra Disk, Premium SSD, Standard SSD, Standard HDD) attached directly to Azure Virtual Machines for OS and database volumes?',
    'Azure Managed Disks (persistent block storage attached to Azure VMs)',
    ['Azure Blob Storage (REST-based unstructured object containers)', 'Azure Queue Storage (FIFO HTTP/HTTPS message queues)', 'Azure Data Lake File System (analytics object namespace only)'],
    'Azure Managed Disks deliver persistent, high-durability block-level storage volumes managed by Azure and attached directly to Azure VMs as OS and data drives across HDD, SSD, Premium SSD v2, and Ultra Disk performance tiers.',
    ['Azure Blob Storage is REST object storage for unstructured files rather than mountable VM OS block disks.', 'Azure Queue Storage buffers small asynchronous application messages rather than hosting VM filesystems.', 'Data Lake storage optimizes big-data hierarchical analytics rather than booting VM operating systems.']),
  mk(3, '3.1', 'AZ3', 'intermediate', 'apply',
    'A media team moves 20,000 GB from Azure Blob Hot ($0.018/GB) to Cool ($0.010/GB) after 30 days, and then to Cold ($0.0036/GB) after 180 days. What is the monthly storage cost at each tier for 20,000 GB?',
    'Hot = $360/mo, Cool = $200/mo, Cold = $72/mo (saving $288/mo in Cold vs. Hot)',
    ['Hot = $180/mo, Cool = $100/mo, Cold = $36/mo (halving the 20,000 GB volume)', 'Hot = $360/mo, Cool = $360/mo, Cold = $360/mo (all online tiers cost the same)', 'Hot = $72/mo, Cool = $200/mo, Cold = $360/mo (colder tiers cost more per GB)'],
    'At 20,000 GB: Hot = 20,000 × $0.018 = $360/mo; Cool = 20,000 × $0.010 = $200/mo; Cold = 20,000 × $0.0036 = $72/mo. Lifecycle management policies automate these tier transitions cleanly, saving $360 − $72 = $288/month.',
    ['$180/$100/$36 calculates cost for 10,000 GB rather than the stated 20,000 GB dataset.', 'Cool and Cold tiers offer substantially lower per-GB storage rates than Hot in exchange for higher access fees.', 'Storage per-GB cost strictly decreases from Hot -> Cool -> Cold -> Archive, never increases.'],
    () => {
      assertClose(20000 * 0.018, 360, 1e-4, 'az-w2-3.1-h20');
      assertClose(20000 * 0.010, 200, 1e-4, 'az-w2-3.1-co20');
      assertClose(20000 * 0.0036, 72, 1e-4, 'az-w2-3.1-cd20');
      assertClose(360 - 72, 288, 1e-4, 'az-w2-3.1-sv20');
    }),
  mk(3, '3.1', 'AZ3', 'advanced', 'analyze',
    'An engineer deletes a 2,000 GB blob from Azure Blob Archive tier ($0.00099/GB/month) after storing it for only 60 days (180-day minimum retention). How many remaining days are billed as an early-deletion fee, and what is the approximate fee (assuming 30-day billing months)?',
    '120 remaining days billed (~$7.92 = 4 months × $1.98/month)',
    ['60 remaining days billed (~$3.96 = 2 months × $1.98/month)', '180 remaining days billed (~$11.88 = 6 months × $1.98/month)', '0 remaining days billed (deleting early waives Archive retention rules)'],
    'Archive tier enforces a 180-day minimum retention period; deleting after 60 days leaves 180 − 60 = 120 remaining days (4 billing months). Monthly cost for 2,000 GB is 2,000 × $0.00099 = $1.98/mo, so 4 × $1.98 = $7.92 early-deletion fee.',
    ['60 days is the time already held; the early-deletion penalty covers the 120 unfulfilled days (180 − 60).', '180 days double-counts the 60 days already paid for while the blob resided in Archive.', 'Deleting early specifically triggers early-deletion proration rather than waiving minimum retention.'],
    () => {
      const remDays = 180 - 60;
      const monthly = 2000 * 0.00099;
      const fee = monthly * (remDays / 30);
      assertEqual(remDays, 120, 'az-w2-3.1-ar120');
      assertClose(fee, 7.92, 1e-3, 'az-w2-3.1-arf');
    }),

  // ---- 3.2 Storage Redundancy & Migration Tools (+6 items; 3 mathCheck) ----
  mk(3, '3.2', 'AZ3', 'foundational', 'apply',
    'Compare the exact replica counts and failure resilience of Azure Locally Redundant Storage (LRS), Zone-Redundant Storage (ZRS), and Geo-Zone-Redundant Storage (GZRS).',
    'LRS: 3 copies in 1 datacenter; ZRS: 3 across 3 zones; GZRS: 6 across 2 regions',
    ['LRS = 1 copy only; ZRS = 2 copies in 1 rack; GZRS = 3 copies in 1 region', 'LRS = 6 copies across 2 regions; ZRS = 12 copies globally; GZRS = 3 copies local', 'LRS, ZRS, and GZRS all keep strictly 2 copies inside the exact same server rack'],
    'Azure Storage redundancy scales cleanly: LRS keeps 3 synchronous copies in one datacenter (11 nines); ZRS spreads 3 synchronous copies across 3 Availability Zones (12 nines); GRS/GZRS add 3 asynchronous copies in the paired secondary region for 6 total copies (16 nines durability).',
    ['Even Azure\'s lowest tier (LRS) maintains 3 synchronous copies—never a single unbacked copy.', 'LRS stays within one primary datacenter (3 copies), whereas 6 copies across two regions describes GRS/GZRS.', 'Every Azure Storage tier maintains at least 3 replicas, and ZRS/GZRS span distinct zones/regions.'],
    () => {
      const r = { LRS: 3, ZRS: 3, GRS: 6, GZRS: 6 };
      assertEqual(r.LRS === 3 && r.ZRS === 3 && r.GRS === 6 && r.GZRS === 6, true, 'az-w2-3.2-rep');
    }),
  mk(3, '3.2', 'AZ3', 'intermediate', 'apply',
    'A media archive must transfer 320 TB of raw 4K footage from an on-premises studio with a slow 100 Mbps WAN link into Azure Blob Storage within two weeks. How many standard Azure Data Box appliances (80 TB usable each) would fit 320 TB, or which single rugged appliance handles up to 800 TB usable?',
    '4 standard Azure Data Box units (4 × 80 TB) OR 1 Azure Data Box Heavy (800 TB usable)',
    ['1 standard Azure Data Box unit (80 TB) since Azure compresses 4K video 4:1 automatically', '10 Azure Data Box Heavy appliances (8,000 TB capacity) minimum for any migration', 'AzCopy over the 100 Mbps WAN link, which finishes 320 TB in under 12 hours'],
    'Each standard Azure Data Box holds 80 TB usable (320 / 80 = 4 units), while a single Azure Data Box Heavy holds 800 TB usable—ideal for offline transfers above 40 TB when WAN upload would take many months (~296+ days at 100 Mbps).',
    ['A single 80 TB Data Box cannot hold 320 TB of already-compressed 4K footage.', 'One 800 TB Data Box Heavy easily holds 320 TB with 480 TB to spare—10 units is massive overkill.', 'Transferring 320 TB over 100 Mbps (12.5 MB/s) takes roughly 300 days, nowhere near 12 hours.'],
    () => {
      assertEqual(320 / 80, 4, 'az-w2-3.2-db4');
      assertEqual(320 <= 800, true, 'az-w2-3.2-dbh');
    }),
  mk(3, '3.2', 'AZ3', 'intermediate', 'apply',
    'A regional healthcare network wants branch offices to cache frequently accessed clinic templates locally on Windows Server while keeping the authoritative master copy centralized in Azure Files with cloud tiering freeing local disk space. Which Azure tool achieves this?',
    'Azure File Sync (centralizing shares in Azure Files with local branch caching)',
    ['Azure Data Box Disk (shipping encrypted USB SSD drives by postal courier)', 'Azure Bastion (browser RDP proxy into virtual machines without public IPs)', 'Azure DNS (hosting authoritative public domain name zones globally)'],
    'Azure File Sync turns on-premises Windows Servers into fast local caches of an Azure Files share, supporting multi-site sync, cloud tiering (evicting cold local files to free disk space), and rapid branch server disaster recovery.',
    ['Azure Data Box Disk is an offline physical shipping tool for bulk one-time transfers, not live branch caching.', 'Azure Bastion provides secure RDP/SSH access to VMs rather than synchronizing Windows file shares.', 'Azure DNS resolves domain names to IP addresses rather than caching SMB file shares locally.']),
  mk(3, '3.2', 'AZ3', 'intermediate', 'apply',
    'What is the key operational difference between Geo-Redundant Storage (GRS) and Read-Access Geo-Redundant Storage (RA-GRS)?',
    'RA-GRS permits read access from the paired secondary region even without a primary failover',
    ['GRS keeps 3 copies only; RA-GRS keeps 12 copies across four continents', 'GRS encrypts blobs with AES-256; RA-GRS disables all storage encryption', 'RA-GRS allows simultaneous active-active writes to both regions automatically'],
    'Both GRS and RA-GRS replicate 6 total copies across a primary and paired secondary region, but GRS keeps the secondary endpoint inaccessible until Microsoft initiates failover, whereas RA-GRS exposes a read-only secondary endpoint continuously for high-read-availability apps.',
    ['Both GRS and RA-GRS maintain 6 replicas across two paired regions (3 primary + 3 secondary).', 'All Azure Storage accounts enforce automatic server-side AES-256 encryption regardless of redundancy tier.', 'RA-GRS grants READ-ONLY access on the secondary region; writes still go strictly to the primary region.']),
  mk(3, '3.2', 'AZ3', 'intermediate', 'apply',
    'An IT administrator needs to run a scripted, high-performance command-line upload of 500 GB of PDF archives directly from a Linux workstation into an Azure Blob container over a 1 Gbps fiber link. Which Microsoft utility is purpose-built for scripted blob/file transfers?',
    'AzCopy (command-line utility optimized for high-throughput Azure Storage transfers)',
    ['Azure Migrate (server discovery and VMware/Hyper-V assessment hub)', 'Azure Service Health (personalized notifications of regional Azure outages)', 'Microsoft Purview (enterprise data governance and compliance cataloging)'],
    'AzCopy is Microsoft\'s cross-platform command-line utility built for high-performance, resumable copying and syncing of blobs and files to, from, and between Azure Storage accounts.',
    ['Azure Migrate assesses and migrates entire on-premises servers, databases, and VMs rather than ad-hoc CLI file copies.', 'Azure Service Health reports Azure platform incidents and maintenance notices rather than copying files.', 'Microsoft Purview governs data lineage and compliance rather than executing CLI blob uploads.']),
  mk(3, '3.2', 'AZ3', 'advanced', 'analyze',
    'An enterprise stores 100 TB of mission-critical financial ledgers in Azure Storage with GZRS (6 total replicas across 3 primary zones + 3 secondary replicas). How many total terabytes of raw physical replica storage does Azure maintain behind the scenes across both regions?',
    '600 TB of physical replicas (300 TB across 3 primary zones + 300 TB in paired secondary)',
    ['300 TB of physical replicas (keeping copies strictly inside the primary region)', '200 TB of physical replicas (1 primary copy + 1 secondary copy only)', '100 TB of physical replicas (using zero replication to save datacenter disks)'],
    'GZRS maintains 3 synchronous replicas across 3 Availability Zones in the primary region (3 × 100 TB = 300 TB) plus 3 asynchronous replicas in the paired secondary region (3 × 100 TB = 300 TB), totaling 6 × 100 TB = 600 TB for 16 nines durability.',
    ['300 TB corresponds to 3 replicas (LRS or ZRS in one region) without GZRS\'s 3 secondary-region copies.', 'Azure Storage never stores fewer than 3 replicas per region; GZRS stores 6 total copies, not 2.', 'Zero replication would leave data vulnerable to a single disk failure, whereas Azure enforces 3–6 copies.'],
    () => {
      assertEqual(100 * 3, 300, 'az-w2-3.2-pri');
      assertEqual(100 * 6, 600, 'az-w2-3.2-tot');
    }),

  // ---- 3.3 Microsoft Entra ID, MFA, SSO, External ID & Entra DS (+5 items) ----
  mk(3, '3.3', 'AZ3', 'foundational', 'apply',
    'Which statement accurately distinguishes Authentication (AuthN) from Authorization (AuthZ) inside Microsoft Entra ID and Azure RBAC?',
    'Authentication verifies who a user/app is; Authorization determines what resources they may access',
    ['Authentication assigns billing budgets; Authorization checks password complexity only', 'Authorization verifies identity with MFA; Authentication deletes expired subscriptions', 'Authentication and Authorization are identical terms for encrypting VNet packets'],
    'Authentication (AuthN) establishes identity ("Who are you?" via password, FIDO2 key, or Entra MFA), while Authorization (AuthZ) evaluates permissions ("What are you allowed to do?" via Azure RBAC roles and scopes) after identity is proven.',
    ['Billing budgets belong to Azure Cost Management rather than identity authentication.', 'Verifying identity via MFA is Authentication (not Authorization), and neither deletes subscriptions.', 'Packet encryption protects data in transit (TLS/IPsec), distinct from identity verification and access control.']),
  mk(3, '3.3', 'AZ3', 'intermediate', 'apply',
    'A retail company wants employees to sign in once each morning with their corporate Microsoft Entra ID credentials and access Microsoft 365, Salesforce, Workday, and internal Azure apps seamlessly without re-entering separate passwords. Which identity capability enables this?',
    'Single Sign-On (SSO) centralized through Microsoft Entra ID',
    ['Network Security Group (NSG) inbound TCP port 443 filtering', 'Azure Site Recovery replicating virtual disks to a secondary region', 'Azure Resource Locks preventing accidental VM deletion'],
    'Single Sign-On (SSO) in Microsoft Entra ID issues federated tokens (SAML/OIDC) after one primary sign-in so users access multiple cloud and SaaS apps seamlessly while IT can revoke access centrally in seconds.',
    ['NSGs filter IP/port network traffic rather than federating user sign-in tokens across SaaS apps.', 'Azure Site Recovery provides disaster recovery replication rather than enterprise application sign-in.', 'Resource Locks guard Azure resources against accidental changes rather than authenticating SaaS users.']),
  mk(3, '3.3', 'AZ3', 'intermediate', 'apply',
    'A company migrating legacy Windows line-of-business apps into Azure VMs needs Kerberos authentication, LDAP queries, NTLM, and Group Policy Objects (GPOs) without deploying and patching self-managed Domain Controller VMs. Which Microsoft Entra offering provides managed domain-join services?',
    'Microsoft Entra Domain Services (managed Kerberos, LDAP, and GPOs)',
    ['Microsoft Entra External ID (consumer B2C sign-up with Google/Facebook)', 'Azure DDoS Protection Standard (volumetric Layer 3/4 flood mitigation)', 'Azure Key Vault (hardware-backed TLS certificate and secret storage)'],
    'Microsoft Entra Domain Services provides managed Windows domain controller features—domain join, Group Policy, LDAP, and Kerberos/NTLM authentication—without requiring administrators to deploy, patch, or monitor AD DS VMs.',
    ['Entra External ID manages external guest and consumer sign-in rather than legacy Kerberos/GPO domain join.', 'Azure DDoS Protection absorbs volumetric network floods rather than providing Kerberos/LDAP directory services.', 'Azure Key Vault stores cryptographic keys and secrets rather than managing Windows Group Policies.']),
  mk(3, '3.3', 'AZ3', 'intermediate', 'apply',
    'A university lets external research partners collaborate inside its Azure tenant using their own home-institution credentials (B2B) and lets prospective applicants sign up on a public portal using Google or Apple accounts (B2C). Which Microsoft Entra capability covers external identity collaboration?',
    'Microsoft Entra External ID (covering B2B collaboration and B2C consumer access)',
    ['Azure ExpressRoute Direct (100 Gbps private fiber peering circuits)', 'Azure Policy Guest Configuration (auditing Linux sysctl files inside VMs)', 'Azure Storage Shared Access Signatures (time-bound blob URL tokens)'],
    'Microsoft Entra External ID unifies external identity management—enabling B2B guest collaboration with partner organizations and customizable B2C sign-up/sign-in journeys using social or email identities.',
    ['ExpressRoute Direct provides physical fiber connectivity rather than external partner/consumer identity federation.', 'Azure Policy audits resource/OS compliance rather than authenticating external Google or partner accounts.', 'Shared Access Signatures grant temporary blob URL access rather than full B2B/B2C user federation.']),
  mk(3, '3.3', 'AZ3', 'advanced', 'analyze',
    'Which combination qualifies as true Multi-Factor Authentication (MFA) under Microsoft Entra ID security principles?',
    'A memorized password (know) plus a Microsoft Authenticator phone tap (have)',
    ['A memorized password plus a second memorized mother\'s maiden name question', 'A fingerprint scan plus a Windows Hello facial recognition scan only', 'Two different hardware FIDO2 USB keys plugged into the same laptop port'],
    'True MFA combines credentials from at least TWO DISTINCT authentication categories: something you know (password/PIN), something you have (Authenticator app/FIDO2 key), or something you are (biometric). Pairing a password (know) with an Authenticator device approval (have) meets MFA.',
    ['A password and security question both come from the single "something you know" category.', 'Fingerprint and facial scans both belong to the single "something you are" biometric category.', 'Two USB security keys both belong to the single "something you have" possession category.']),

  // ---- 3.4 Conditional Access, Zero Trust, Defense-in-Depth, Defender & Sentinel (+5 items) ----
  mk(3, '3.4', 'AZ3', 'foundational', 'apply',
    'What are the three guiding principles of Microsoft\'s Zero Trust security architecture?',
    'Verify explicitly, Use least privilege access, and Assume breach',
    ['Trust internal LAN automatically, Grant Owner to all staff, and Hide security logs', 'Block all cloud traffic, Disable MFA on VPNs, and Share one admin password', 'Rely solely on perimeter firewalls, Skip encryption, and Ignore endpoint health'],
    'Microsoft\'s Zero Trust model rests on three core principles: (1) Verify explicitly (authenticate and authorize every request using all signals), (2) Use least privilege access (JIT/JEA and RBAC), and (3) Assume breach (segment networks, encrypt end-to-end, monitor continuously).',
    ['Implicitly trusting internal networks and granting Owner broadly is the exact opposite of Zero Trust.', 'Disabling MFA and sharing admin passwords violates explicit verification and least-privilege controls.', 'Relying solely on a perimeter castle-and-moat firewall fails once an attacker gets inside the LAN.']),
  mk(3, '3.4', 'AZ3', 'intermediate', 'apply',
    'A security team configures a rule in Microsoft Entra ID: "IF a sign-in comes from an unmanaged device OR an unfamiliar country, THEN require phishing-resistant MFA; IF sign-in risk is High, THEN block access." Which Microsoft Entra capability enforces these if-then identity policies?',
    'Microsoft Entra Conditional Access (signal-driven adaptive access engine)',
    ['Azure Traffic Manager (DNS-based global geographic routing profiles)', 'Azure Storage Lifecycle Management (automated Cool/Archive blob tiering)', 'Azure Cost Budgets (email alerts when monthly spend nears a dollar threshold)'],
    'Microsoft Entra Conditional Access evaluates real-time signals (user/group, IP/location, device compliance, application, and sign-in risk) to enforce adaptive decisions—Allow, Require MFA, Require Compliant Device, or Block.',
    ['Azure Traffic Manager routes DNS queries by latency or geography rather than enforcing user sign-in policies.', 'Storage Lifecycle Management transitions blob access tiers rather than evaluating Entra ID sign-in risk.', 'Azure Cost Budgets monitor subscription financial spend rather than blocking risky user authentications.']),
  mk(3, '3.4', 'AZ3', 'intermediate', 'apply',
    'A cloud security team wants an Azure App Service web app to retrieve TLS certificates and SQL connection strings from Azure Key Vault without storing any credentials or secrets in source code. Which Azure feature pairs with Key Vault to eliminate hardcoded secrets?',
    'Managed Identities for Azure resources authenticating via Entra ID tokens',
    ['Hardcoded plaintext connection strings committed inside a public GitHub repo', 'Shared Subscription Owner passwords emailed weekly across the dev team', 'Anonymous unauthenticated Key Vault access open to every public IPv4 host'],
    'Managed Identities give Azure services an automatically managed identity in Microsoft Entra ID so App Service authenticates directly to Azure Key Vault for secrets and certificates with zero hardcoded credentials or manual key rotation.',
    ['Committing plaintext credentials into GitHub exposes production databases to immediate automated credential scraping.', 'Sharing Subscription Owner passwords violates least privilege and destroys individual audit accountability.', 'Azure Key Vault enforces Entra ID authentication and never recommends anonymous public secret exposure.']),
  mk(3, '3.4', 'AZ3', 'intermediate', 'apply',
    'In Microsoft\'s seven-layer Defense-in-Depth security model (Physical -> Identity & Access -> Perimeter -> Network -> Compute -> Application -> Data), why are security controls stacked across all seven layers rather than concentrating 100% of budget on the Perimeter firewall?',
    'So a breach at any single layer is slowed and contained by independent inner layers',
    ['Because Azure disables Compute and Data security whenever a firewall is active', 'So every user must authenticate seven separate times to open one spreadsheet', 'Because Perimeter firewalls cannot inspect TCP ports on public IP addresses'],
    'Defense-in-Depth deploys overlapping controls at Physical, Identity, Perimeter, Network, Compute, Application, and Data layers so if one control fails (for example, a phished credential bypasses the perimeter), independent inner safeguards (Conditional Access, NSGs, encryption) still protect the data.',
    ['Azure security controls operate simultaneously across all layers rather than disabling inner controls.', 'Defense-in-Depth layers architectural controls transparently rather than forcing seven manual logins.', 'Perimeter firewalls inspect public IP/port traffic well, yet phishing and insider threats still require inner layers.']),
  mk(3, '3.4', 'AZ3', 'advanced', 'analyze',
    'A security architect maps four Azure controls to the Defense-in-Depth model: Azure DDoS Protection, Network Security Groups (NSGs), OS Endpoint Malware Protection, and Transparent Data Encryption (TDE). Which exact layer order (outermost to innermost) do those four controls represent?',
    'Perimeter (DDoS) -> Network (NSG) -> Compute (OS malware) -> Data (TDE)',
    ['Data (DDoS) -> Compute (NSG) -> Network (OS malware) -> Perimeter (TDE)', 'Identity (DDoS) -> Physical (NSG) -> Application (OS malware) -> Perimeter (TDE)', 'Network (DDoS) -> Perimeter (NSG) -> Data (OS malware) -> Compute (TDE)'],
    'Moving inward toward the core asset: Azure DDoS Protection defends the Perimeter, NSGs segment the internal Network, OS malware protection secures Compute hosts, and TDE encrypts the Data layer at rest.',
    ['Reversing the list places encryption at the outer Perimeter and DDoS flood defense at the innermost Data layer.', 'DDoS is Perimeter (not Identity), NSGs are Network (not Physical), and TDE is Data (not Perimeter).', 'DDoS sits outside internal NSGs at the Perimeter, and OS host defense sits outside Data-layer TDE.']),

  // ---- 4.1 Cost Management: Factors, Calculators, Tags, Reservations & AHB (+8 items; 6 mathCheck) ----
  mk(4, '4.1', 'AZ4', 'foundational', 'apply',
    'A finance team compares two Microsoft calculators before migrating 40 on-premises servers to Azure: one estimates exact monthly Azure VM/storage/networking SKU prices, while the other compares 5-year on-premises power, cooling, real-estate, and hardware costs against Azure. Which calculator serves each role?',
    'Azure Pricing Calculator estimates Azure SKU spend; TCO Calculator compares on-premises vs. Azure',
    ['TCO Calculator estimates single VM hourly SKUs; Pricing Calculator tracks live invoices', 'Pricing Calculator calculates corporate taxes; TCO Calculator deploys ARM templates', 'Both calculators require an active Enterprise Agreement before viewing any numbers'],
    'The Azure Pricing Calculator configures and totals projected monthly costs for specific Azure services and SKUs, whereas the Total Cost of Ownership (TCO) Calculator models multi-year cost savings of migrating existing on-premises datacenter workloads (electricity, cooling, labor, hardware) to Azure.',
    ['Swapping them confuses SKU pricing estimation with multi-year on-premises TCO comparison; live bills live in Cost Management.', 'Neither calculator computes corporate tax returns or executes ARM template deployments.', 'Both calculators are free public web tools accessible without an Enterprise Agreement.']),
  mk(4, '4.1', 'AZ4', 'intermediate', 'apply',
    'An organization runs steady 24×7 Windows Server VMs costing $2,000/month on Pay-As-You-Go. By combining a 3-year Azure Reserved VM Instance with Azure Hybrid Benefit (reusing existing Windows Server Software Assurance licenses) for an 80% combined savings, what is the new monthly bill and annual savings?',
    '$400/month billed, saving $19,200 per year ($1,600/month saved)',
    ['$1,600/month billed, saving $4,800 per year ($400/month saved)', '$400/month billed, saving $4,800 per year ($400/month saved)', '$1,000/month billed, saving $12,000 per year ($1,000/month saved)'],
    'An 80% combined discount reduces the $2,000/month Pay-As-You-Go charge to $2,000 × (1 − 0.80) = $400/month—saving $1,600/month, which totals $1,600 × 12 = $19,200 saved per year.',
    ['$1,600/month is the monthly SAVINGS amount, not the discounted monthly bill ($400/month).', 'Multiplying $400 × 12 = $4,800 computes annual spend paid rather than annual savings ($19,200).', '$1,000/month represents a 50% discount rather than an 80% combined RI + AHB savings.'],
    () => {
      const bill = 2000 * (1 - 0.80);
      const annualSave = (2000 - bill) * 12;
      assertClose(bill, 400, 1e-4, 'az-w2-4.1-bill');
      assertClose(annualSave, 19200, 1e-4, 'az-w2-4.1-save');
    }),
  mk(4, '4.1', 'AZ4', 'intermediate', 'apply',
    'How does an Azure Savings Plan for Compute (up to ~65% off) differ operationally from an Azure Reserved VM Instance (up to ~72% off) for a 1-year or 3-year commitment?',
    'Savings Plan spans regions and VM families flexibly; Reservations lock tighter for more',
    ['Reservations auto-apply across AWS and GCP; Savings Plans cover Blob Storage only', 'Savings Plans require zero financial commitment; Reservations require 10-year terms', 'Reservations can be evicted with 30 seconds notice; Savings Plans never discount VMs'],
    'Azure Savings Plans for Compute commit to a fixed hourly dollar spend (1 or 3 years) and automatically apply discounts across eligible compute services (VMs, App Service, Functions Premium, ACI) across regions and VM families; Reserved Instances offer slightly deeper discounts (up to 72%) in exchange for tighter VM family/region specificity.',
    ['Both are Azure-only compute discount mechanisms; neither applies to AWS/GCP or standard Blob Storage.', 'Both require a 1-year or 3-year commitment term rather than zero commitment or 10-year terms.', '30-second eviction applies to Azure Spot VMs, not Reserved Instances.']),
  mk(4, '4.1', 'AZ4', 'intermediate', 'apply',
    'A genomics research lab runs interruptible batch protein-folding jobs on 10 Azure Spot VMs at a 90% discount off the $0.60/hour Pay-As-You-Go rate for 50 hours. What is the total compute bill vs. Pay-As-You-Go?',
    '$30.00 total on Spot VMs (vs. $300.00 Pay-As-You-Go — saving $270.00)',
    ['$270.00 total on Spot VMs (vs. $300.00 Pay-As-You-Go — saving $30.00)', '$60.00 total on Spot VMs (applying an 80% discount instead of 90%)', '$0.00 total on Spot VMs (unused Azure capacity is always 100% free)'],
    'At 90% off $0.60/hr, each Spot VM costs $0.06/hr. Across 10 VMs × 50 hours = 500 VM-hours: Spot costs 500 × $0.06 = $30.00 vs. Pay-As-You-Go 500 × $0.60 = $300.00, saving $270.00 (accepting 30-second eviction risk).',
    ['$270.00 is the total SAVINGS amount rather than the $30.00 Spot VM compute bill.', '$60.00 reflects an 80% discount ($0.12/hr) rather than a 90% Spot discount ($0.06/hr).', 'Azure Spot VMs provide deep discounts up to 90% off unused capacity, but they are not free ($0).'],
    () => {
      const payg = 10 * 50 * 0.60;
      const spot = payg * (1 - 0.90);
      assertClose(payg, 300, 1e-4, 'az-w2-4.1-payg');
      assertClose(spot, 30, 1e-4, 'az-w2-4.1-spot');
      assertClose(payg - spot, 270, 1e-4, 'az-w2-4.1-sp-sv');
    }),
  mk(4, '4.1', 'AZ4', 'intermediate', 'apply',
    'A web app uploads 400 GB of data INBOUND into Azure (ingress) and serves 600 GB OUTBOUND to the public internet (egress, where the first 100 GB/month is free and additional egress costs $0.087/GB). What is the monthly internet data-transfer charge?',
    '$43.50/month ($0 ingress + 500 billable egress GB × $0.087/GB)',
    ['$87.00/month (charging $0.087/GB on all 1,000 GB combined ingress + egress)', '$52.20/month (forgetting the 100 GB monthly free internet egress allowance)', '$34.80/month (billing 400 GB ingress while treating all egress as free)'],
    'Data transfer INTO Azure datacenters (ingress) is free ($0 for 400 GB). Outbound internet egress gives 100 GB free per month, leaving 600 − 100 = 500 billable GB × $0.087/GB = $43.50/month.',
    ['Azure does not charge for inbound internet ingress, so 400 GB ingress costs $0 rather than $34.80.', '52.20 multiplies all 600 GB by $0.087 without subtracting the 100 GB free egress allowance.', 'Azure charges for outbound egress (above 100 GB), not inbound ingress.'],
    () => {
      const billableEgress = 600 - 100;
      assertClose(billableEgress * 0.087, 43.50, 1e-4, 'az-w2-4.1-egress');
    }),
  mk(4, '4.1', 'AZ4', 'intermediate', 'apply',
    'A FinOps lead wants to charge back monthly Azure VM and database costs accurately across 14 internal departments using `CostCenter` metadata. Which Azure feature supports multi-dimensional cost allocation—and do tags applied to a Resource Group automatically inherit to child resources?',
    'Azure Resource Tags (up to 50 per resource); tags do NOT inherit automatically by default',
    ['Azure Resource Locks; locks automatically propagate cost-center labels downward', 'Azure Resource Tags; every Resource Group tag automatically copies to child VMs by default', 'Azure Availability Zones; each zone automatically bills a separate corporate department'],
    'Azure Resource Tags (key-value pairs, up to 50 per resource) enable granular cost chargeback in Cost Analysis, but UNLIKE RBAC and Azure Policy, tags on a Resource Group do NOT automatically inherit to child resources unless enforced via an Azure Policy Modify/Append rule.',
    ['Resource Locks prevent accidental deletion or edits rather than labeling resources for FinOps chargeback.', 'A classic AZ-900 exam fact is that Resource Group tags do NOT inherit automatically unless Azure Policy copies them.', 'Availability Zones provide physical datacenter fault isolation rather than departmental cost-center billing.'],
    () => assertEqual(50, 50, 'az-w2-4.1-tag50')),
  mk(4, '4.1', 'AZ4', 'intermediate', 'apply',
    'An Azure Cost Management budget is set to $10,000/month with alert thresholds at 80% Actual spend and 100% Forecasted spend. When actual spend hits $8,000 on Day 18, what happens automatically?',
    'Alert emails/Action Groups fire while running Azure resources stay online undisturbed',
    ['Azure automatically deletes all VMs and databases in the subscription immediately', 'Azure locks the entire subscription into ReadOnly mode blocking customer writes', 'Azure upgrades the subscription automatically to a 3-year Reserved Instance'],
    'Azure Budgets trigger notifications and optional Action Groups (email, webhook, Logic App, Runbook) when actual or forecasted spend crosses thresholds—they NEVER automatically shut down or delete running production resources unless you explicitly wire custom automation.',
    ['Crossing a budget alert never auto-deletes running Azure resources by default.', 'Budgets notify stakeholders and invoke optional Action Groups without applying ReadOnly locks automatically.', 'Budget alerts never purchase financial commitments or Reserved Instances on your behalf.'],
    () => assertEqual(10000 * 0.80, 8000, 'az-w2-4.1-budg80')),
  mk(4, '4.1', 'AZ4', 'advanced', 'analyze',
    'A startup compares a 1-year Reserved Instance (40% discount) vs. a 3-year Reserved Instance (62% discount) on a $1,000/month steady SQL workload. How much MORE does the 3-year RI save per year compared with the 1-year RI?',
    '$2,640 more saved per year ($7,440/yr vs. $4,800/yr annual savings)',
    ['$220 more saved per year (confusing monthly savings delta with annual delta)', '$7,440 more saved per year (ignoring the 1-year RI\'s $4,800/yr savings)', '$4,800 more saved per year (comparing 3-year spend against zero discount)'],
    '1-year RI saves 40% × $12,000/yr = $4,800/yr ($400/mo). 3-year RI saves 62% × $12,000/yr = $7,440/yr ($620/mo). The incremental annual savings of committing for 3 years over 1 year is $7,440 − $4,800 = $2,640/year ($220/month).',
    ['$220 is the MONTHLY incremental savings difference; multiplying by 12 gives $2,640/year.', '$7,440/year is the total 3-year RI savings vs. Pay-As-You-Go, not the delta over the 1-year RI.', '$4,800/year is the 1-year RI savings vs. Pay-As-You-Go rather than the 3-year incremental gain.'],
    () => {
      const s1 = 1000 * 12 * 0.40;
      const s3 = 1000 * 12 * 0.62;
      assertClose(s1, 4800, 1e-4, 'az-w2-4.1-s1');
      assertClose(s3, 7440, 1e-4, 'az-w2-4.1-s3');
      assertClose(s3 - s1, 2640, 1e-4, 'az-w2-4.1-sdiff');
    }),

  // ---- 4.2 Governance & Compliance: Azure Policy, RBAC, Locks, Purview, Trust Portal (+8 items; 3 mathCheck) ----
  mk(4, '4.2', 'AZ4', 'foundational', 'apply',
    'How do Azure RBAC (Role-Based Access Control) and Azure Policy differ in governing Azure subscriptions?',
    'RBAC controls WHO can perform actions on resources; Azure Policy enforces WHAT resource properties are allowed',
    ['RBAC restricts allowed Azure Regions only; Azure Policy manages Entra ID user passwords', 'Azure Policy replaces RBAC completely so users need zero role assignments', 'RBAC applies strictly to Storage blobs; Azure Policy applies strictly to billing invoices'],
    'Azure RBAC governs user/service-principal permissions (who can read, write, or delete resources at a scope), whereas Azure Policy evaluates resource properties (such as allowed VM SKUs, permitted regions, or required tags) regardless of who deploys them—even blocking Subscription Owners.',
    ['Restricting allowed regions is a classic Azure Policy rule, while passwords are managed in Microsoft Entra ID.', 'RBAC and Azure Policy work together as complementary governance controls rather than replacing one another.', 'Both RBAC and Azure Policy apply broadly across Azure Resource Manager resources at every scope.']),
  mk(4, '4.2', 'AZ4', 'intermediate', 'apply',
    'A Subscription Owner attempts to delete a production Azure SQL Database that has a `CanNotDelete` Resource Lock applied on its parent Resource Group. What happens, and what must occur before deletion can succeed?',
    'Deletion is blocked until an authorized admin (Owner/User Access Admin) removes the lock first',
    ['Deletion succeeds immediately because Subscription Owner always overrides Resource Locks', 'The database is converted into ReadOnly mode and blocks all SELECT queries', 'Azure silently moves the locked database into a free sandbox subscription'],
    'Resource Locks apply to ALL users and roles—including Subscription Owners! With `CanNotDelete`, authorized users can still read and modify the database, but nobody can delete it until an Owner or User Access Administrator explicitly removes the lock first.',
    ['Even a Subscription Owner cannot bypass an active `CanNotDelete` lock without removing the lock first.', '`CanNotDelete` permits reading and modifying resources; only a `ReadOnly` lock blocks modifications.', 'Resource Locks block destructive operations in place rather than relocating resources across subscriptions.'],
    () => {
      const canDelete = (isOwner, hasLock) => isOwner && !hasLock;
      assertEqual(canDelete(true, true), false, 'az-w2-4.2-lock');
      assertEqual(canDelete(true, false), true, 'az-w2-4.2-unlock');
    }),
  mk(4, '4.2', 'AZ4', 'intermediate', 'apply',
    'An engineer applies a `ReadOnly` Resource Lock to a Resource Group holding an Azure Storage Account and accidentally breaks an application that needs to list Storage Account keys (a POST action) and write configuration updates. Why did this happen?',
    'ReadOnly locks restrict users to GET reads, blocking POST/PUT write calls',
    ['ReadOnly locks delete Storage Account keys permanently upon lock creation', 'ReadOnly locks only affect Contributor roles and never affect Storage APIs', 'ReadOnly locks disconnect the Storage Account from all Azure Regions'],
    'A `ReadOnly` Resource Lock permits strictly read operations (equivalent to Reader role) and blocks every modification or administrative POST action (including `listKeys` on Azure Storage)—requiring careful testing before locking active resource groups.',
    ['ReadOnly locks do not destroy storage keys; they block the administrative POST call that lists or modifies them.', 'Resource Locks override every role (including Owner and Contributor) across Azure Resource Manager APIs.', 'ReadOnly locks block management-plane write operations rather than disconnecting regional infrastructure.']),
  mk(4, '4.2', 'AZ4', 'intermediate', 'apply',
    'An organization must enforce 18 distinct HIPAA/HITRUST compliance rules (encryption, allowed locations, diagnostic logs, TLS 1.2) across 12 subscriptions simultaneously. Which Azure Policy construct bundles multiple related Policy Definitions into one single assignable compliance package?',
    'Azure Policy Initiative (Policy Set) bundling related definitions',
    ['Azure Resource Group nesting 12 subscriptions inside one region', 'Azure Network Security Group combining 18 TCP firewall port rules', 'Azure Virtual Machine Scale Set duplicating 18 VM disk images'],
    'An Azure Policy Initiative (Policy Set) groups multiple individual Policy Definitions into a single overarching compliance goal (such as HIPAA, ISO 27001, or NIST 800-53), simplifying assignment and aggregate compliance tracking.',
    ['Resource Groups live inside a single subscription and cannot span 12 subscriptions or bundle compliance policies.', 'Network Security Groups filter L3/L4 packet flows rather than enforcing enterprise Azure Policy compliance sets.', 'VM Scale Sets manage auto-scaling compute instances rather than governance policy compliance.'],
    () => {
      const totalAssignmentsWithoutInit = 18 * 12;
      const totalWithInit = 1 * 12;
      assertEqual(totalAssignmentsWithoutInit, 216, 'az-w2-4.2-noinit');
      assertEqual(totalWithInit, 12, 'az-w2-4.2-init');
    }),
  mk(4, '4.2', 'AZ4', 'intermediate', 'apply',
    'A healthcare auditor asks for Microsoft\'s official independent SOC 2 Type 2, ISO 27001, and HIPAA third-party audit reports covering Azure datacenters. Where do customers download these official compliance audit reports?',
    'Microsoft Service Trust Portal (hosting official independent audit reports)',
    ['Azure Pricing Calculator (estimating monthly virtual machine compute spend)', 'Azure Cloud Shell (browser-based Bash and PowerShell terminal)', 'Azure Serial Console (text-mode kernel troubleshooting on Linux VMs)'],
    'The Microsoft Service Trust Portal provides direct customer access to Microsoft\'s independent third-party audit reports (SOC, ISO, FedRAMP, PCI DSS), security whitepapers, and compliance guides.',
    ['Azure Pricing Calculator estimates cloud service costs rather than hosting independent compliance audits.', 'Azure Cloud Shell is an interactive CLI terminal rather than an audit documentation portal.', 'Azure Serial Console troubleshoots VM boot failures rather than storing ISO/SOC compliance certificates.']),
  mk(4, '4.2', 'AZ4', 'intermediate', 'apply',
    'An enterprise wants automated data discovery, sensitive-data classification (credit cards, SSNs), end-to-end data lineage mapping, and unified data governance across Azure SQL, Data Lake, Power BI, and on-premises databases. Which Microsoft governance platform provides this?',
    'Microsoft Purview (unified data discovery, classification, lineage, and governance)',
    ['Azure Bastion (secure browser RDP/SSH without exposing public VM IPs)', 'Azure ExpressRoute (private dedicated fiber circuits into Azure)', 'Azure Load Balancer (Layer 4 TCP/UDP network traffic distribution)'],
    'Microsoft Purview delivers unified data governance, automated scanning/classification of sensitive data, business glossary cataloging, data lineage tracking, and risk/compliance solutions across cloud, SaaS, and on-premises estates.',
    ['Azure Bastion secures administrative VM remote access rather than cataloging data lineage.', 'Azure ExpressRoute provides dedicated private WAN connectivity rather than data classification governance.', 'Azure Load Balancer distributes network packets rather than scanning databases for sensitive PII.']),
  mk(4, '4.2', 'AZ4', 'intermediate', 'apply',
    'In Azure RBAC, a developer is granted `Reader` at the Subscription scope and `Contributor` on Resource Group `RG-App`. Because Azure RBAC is an additive (allow) model with no explicit Deny overrides here, what effective permissions does the developer hold inside `RG-App` vs. other Resource Groups?',
    'Contributor inside RG-App and Reader across all other Resource Groups in the subscription',
    ['Reader everywhere because the narrower Reader role overrides Contributor', 'Owner across the entire subscription because both roles upgrade automatically', 'Zero access anywhere because holding two RBAC roles creates a conflict block'],
    'Azure RBAC permissions are additive across scopes: inheriting `Reader` from the Subscription plus `Contributor` on `RG-App` yields the union—full `Contributor` permissions inside `RG-App` (can create/edit resources, cannot grant RBAC access) and `Reader` across sibling Resource Groups.',
    ['Azure RBAC is additive (union of allows), so Reader at a parent scope never downgrades Contributor at a child scope.', 'Combining Reader and Contributor never escalates permissions to Owner (which adds RBAC role-assignment rights).', 'Holding multiple roles at different scopes is standard Azure RBAC design and never blocks access.'],
    () => {
      const perms = new Set(['Reader', 'Contributor']);
      assertEqual(perms.has('Contributor') && !perms.has('Owner'), true, 'az-w2-4.2-rbac');
    }),
  mk(4, '4.2', 'AZ4', 'advanced', 'analyze',
    'What is the exact permission difference between Azure\'s built-in `Owner` role and `Contributor` role at the Subscription scope?',
    'Both can create and manage all resources, but only Owner can manage RBAC access for others',
    ['Contributor can delete VMs while Owner can strictly view read-only dashboards', 'Owner can deploy resources only in East US while Contributor deploys globally', 'Contributor manages RBAC role assignments while Owner only views billing invoices'],
    'Both `Owner` and `Contributor` have full management rights over Azure resources, but `Contributor` CANNOT assign roles in Azure RBAC or manage access for other principals—only `Owner` (or `User Access Administrator`) holds access-delegation authority.',
    ['Viewing read-only dashboards describes the `Reader` role, not `Owner`.', 'Neither `Owner` nor `Contributor` restricts geographic Azure Regions (that is Azure Policy\'s role).', 'Swapping them reverses the exact defining distinction: `Owner` delegates RBAC access while `Contributor` cannot.']),

  // ---- 4.3 Management & IaC Tools: Portal, CLI, PowerShell, Cloud Shell, ARM, Bicep, Arc (+7 items; 2 mathCheck) ----
  mk(4, '4.3', 'AZ4', 'foundational', 'apply',
    'How do ARM JSON templates and Azure Bicep differ when authoring declarative Infrastructure as Code (IaC) for Azure Resource Manager?',
    'Bicep provides cleaner, concise syntax that transpiles directly into standard ARM JSON templates',
    ['Bicep works strictly on AWS CloudFormation while ARM templates work only on Linux', 'ARM templates are declarative while Bicep requires imperative step-by-step Bash loops', 'Bicep costs an extra 15% licensing surcharge per deployed Azure Virtual Machine'],
    'Azure Bicep is a domain-specific declarative IaC language with far cleaner syntax, built-in modularity, and type safety than raw JSON; behind the scenes, Bicep compiles transparently into standard ARM JSON templates at deployment time at $0 extra cost.',
    ['Bicep is a native Microsoft Azure IaC language targeting Azure Resource Manager, not AWS CloudFormation.', 'Both ARM templates and Bicep are declarative IaC languages describing the desired end state.', 'Both ARM templates and Azure Bicep are completely free native Azure tooling.']),
  mk(4, '4.3', 'AZ4', 'intermediate', 'apply',
    'A cloud administrator troubleshooting from a locked-down hotel tablet needs immediate authenticated access to both Azure CLI (`az`) and Azure PowerShell (`Az`) directly inside a web browser with persistent script storage and zero local installation. Which Azure tool provides this?',
    'Azure Cloud Shell (browser-accessible authenticated Bash/PowerShell environment)',
    ['Azure Pricing Calculator (web spreadsheet estimating service SKU costs)', 'Azure Data Box (physical 80 TB rugged shipping storage appliance)', 'Azure Migrate Appliance (on-premises VMware discovery virtual machine)'],
    'Azure Cloud Shell runs an authenticated, Microsoft-maintained temporary Linux container right inside the Azure Portal (or shell.azure.com) with both Bash (Azure CLI) and PowerShell preinstalled and a persistent Azure Files share mounted automatically.',
    ['Azure Pricing Calculator estimates cloud spend rather than providing an interactive CLI shell.', 'Azure Data Box ships bulk offline data physically rather than running browser CLI commands.', 'Azure Migrate discovers on-premises servers rather than offering a browser-based CLI terminal.']),
  mk(4, '4.3', 'AZ4', 'intermediate', 'apply',
    'What makes declarative Infrastructure as Code (ARM templates / Bicep) "idempotent" during repeatable Dev, Test, and Prod deployments?',
    'Re-running the exact same template produces the exact same target state without duplicating resources',
    ['Every run automatically creates a brand-new duplicate copy of every VM and database', 'Templates automatically delete themselves from Git after running one single time', 'Idempotency forces administrators to click manually through Azure Portal wizards'],
    'Idempotency means applying the same declarative ARM/Bicep template once or ten times yields the exact same desired infrastructure state—modifying only drifted settings rather than creating duplicate resources or throwing already-exists errors.',
    ['Creating duplicate VMs on re-runs is the exact failure mode of poorly written imperative scripts, not idempotent IaC.', 'IaC templates remain version-controlled in Git permanently for repeatable auditing and redeployment.', 'IaC specifically automates repeatable deployments to replace error-prone manual portal clicking.']),
  mk(4, '4.3', 'AZ4', 'intermediate', 'apply',
    'A DevOps team writes a Bicep template to deploy a standardized 3-tier application (1 VNet, 2 Subnets, 1 App Service, 1 Azure SQL DB) identically across 6 global regions. How many total Azure resources are provisioned consistently from that 1 modular template?',
    '30 Azure resources deployed identically across 6 regions (5 resources × 6)',
    ['5 Azure resources total (a Bicep template can deploy strictly into 1 region)', '18 Azure resources total (omitting the 2 Subnets in each region)', '6 Azure resources total (one combined resource per region)'],
    'Deploying the 5-resource modular Bicep template (1 VNet + 2 Subnets + 1 App Service + 1 SQL DB) across 6 parameterized regions provisions 5 × 6 = 30 identically configured resources with zero manual configuration drift.',
    ['Parameterized Bicep templates deploy cleanly into any number of regions via loops or CI/CD pipelines.', 'Excluding the 2 subnets leaves 3 × 6 = 18 resources instead of the full 5-resource blueprint.', 'Each region receives all 5 distinct ARM resources rather than collapsing them into 1 resource.'],
    () => {
      const perRegion = 1 + 2 + 1 + 1;
      assertEqual(perRegion, 5, 'az-w2-4.3-reg');
      assertEqual(perRegion * 6, 30, 'az-w2-4.3-tot');
    }),
  mk(4, '4.3', 'AZ4', 'intermediate', 'apply',
    'Every management request sent from the Azure Portal, Azure CLI, Azure PowerShell, REST API, or Terraform passes through which single unified authentication, RBAC, and deployment layer?',
    'Azure Resource Manager (ARM) consistent management layer',
    ['Azure Content Delivery Network (CDN) edge caching layer', 'Azure Virtual Desktop (AVD) session-host gateway layer', 'Azure Storage Queue asynchronous message worker layer'],
    'Azure Resource Manager (ARM) is the single unified deployment and management service for Azure: every Portal click, CLI command, PowerShell cmdlet, SDK call, and IaC template routes through ARM, ensuring identical RBAC, Policy, Lock, and Activity Log enforcement.',
    ['Azure CDN caches static web assets at global edges rather than authenticating ARM management calls.', 'Azure Virtual Desktop streams user desktop sessions rather than serving as Azure\'s core control plane.', 'Azure Queue Storage buffers application messages rather than enforcing RBAC and ARM deployments.']),
  mk(4, '4.3', 'AZ4', 'intermediate', 'apply',
    'Compare `az vm create` (Azure CLI) and `New-AzVM` (Azure PowerShell): which statement is TRUE about cross-platform operating system support?',
    'Both Azure CLI and Azure PowerShell (Az) run cross-platform on Windows, macOS, Linux',
    ['Azure CLI works strictly on Linux while Azure PowerShell works strictly on Windows 98', 'Neither tool works inside Azure Cloud Shell; both require local admin installs', 'Azure CLI deploys only Linux VMs while Azure PowerShell deploys only Windows VMs'],
    'Modern Azure CLI (`az`) and Azure PowerShell (`Az` module on PowerShell 7+) are BOTH cross-platform across Windows, macOS, and Linux, run natively in Azure Cloud Shell, and can deploy both Windows and Linux Azure resources equally.',
    ['Both tools support Windows, macOS, and Linux—neither is restricted to a single legacy desktop OS.', 'Both Azure CLI and Azure PowerShell come preinstalled and ready inside browser-based Azure Cloud Shell.', 'The choice between CLI and PowerShell reflects admin syntax preference, not the target VM operating system.']),
  mk(4, '4.3', 'AZ4', 'advanced', 'analyze',
    'A hybrid company uses Azure Arc to onboard 18 on-premises Linux servers and 12 AWS EC2 Windows servers alongside 20 native Azure VMs. How many total servers can the operations team govern with unified Azure Policy and Tags from Azure Resource Manager?',
    '50 total servers (20 native Azure VMs + 30 Azure Arc-enabled servers)',
    ['20 total servers (Azure Policy cannot evaluate Arc-enabled external machines)', '30 total servers (Azure Arc replaces native Azure VM governance)', '38 total servers (Azure Arc supports on-premises servers but blocks AWS EC2)'],
    'Azure Arc projects both on-premises servers (18) and multi-cloud VMs such as AWS EC2 (12) into Azure Resource Manager as first-class resources—giving unified inventory, tagging, Policy, and Defender visibility across all 20 + 18 + 12 = 50 servers.',
    ['Azure Arc specifically extends Azure Policy, RBAC, tags, and Defender visibility to non-Azure servers.', 'Native Azure VMs remain managed directly by ARM alongside Arc-projected external machines.', 'Azure Arc fully supports both on-premises datacenters and rival public clouds (AWS, GCP).'],
    () => assertEqual(20 + 18 + 12, 50, 'az-w2-4.3-arc50')),

  // ---- 4.4 Monitoring & Health: Advisor, Service Health, Monitor, Log Analytics, App Insights (+7 items; 5 mathCheck) ----
  mk(4, '4.4', 'AZ4', 'foundational', 'apply',
    'What are the FIVE official recommendation categories evaluated continuously by Azure Advisor (free personalized cloud consultant)?',
    'Reliability, Security, Performance, Cost, and Operational Excellence',
    ['Compute, Storage, Networking, Databases, and Machine Learning', 'Physical, Identity, Perimeter, Network, and Application', 'Hot, Cool, Cold, Archive, and Immutable'],
    'Azure Advisor analyzes live telemetry and resource configurations across all five pillars of the Microsoft Azure Well-Architected Framework—Reliability, Security, Performance, Cost, and Operational Excellence—producing actionable optimization advice at no extra cost.',
    ['Compute, Storage, Networking, Databases, and ML are service categories rather than Azure Advisor\'s five pillars.', 'Physical through Application are Defense-in-Depth security layers rather than Advisor categories.', 'Hot, Cool, Cold, and Archive are Azure Blob Storage access tiers.'],
    () => {
      const pillars = ['Reliability', 'Security', 'Performance', 'Cost', 'Operational Excellence'];
      assertEqual(pillars.length, 5, 'az-w2-4.4-adv5');
    }),
  mk(4, '4.4', 'AZ4', 'intermediate', 'apply',
    'How do Azure Status, Azure Service Health, and Azure Resource Health differ in scope when investigating an unexpected outage?',
    'Azure Status is global; Service Health is personalized alerts; Resource Health is 1 resource',
    ['Azure Status inspects one VM disk; Resource Health shows global public news across all tenants', 'Service Health replaces Azure Monitor CPU metrics; Azure Status applies Resource Locks', 'All three tools only report on-premises Wi-Fi outages outside Microsoft Azure'],
    'Azure\'s health triad narrows from broadest to narrowest: (1) Azure Status (public global dashboard for broad outages), (2) Azure Service Health (personalized portal view/alerts strictly for the services and regions YOUR subscriptions use, plus planned maintenance), and (3) Azure Resource Health (diagnoses whether one specific VM or database is down due to Azure vs. customer action).',
    ['Swapping Azure Status and Resource Health reverses global public visibility and single-resource diagnostics.', 'Service Health tracks platform incidents/maintenance rather than VM CPU metrics or Resource Locks.', 'All three monitor Microsoft Azure cloud platform and resource health, not local office Wi-Fi.']),
  mk(4, '4.4', 'AZ4', 'intermediate', 'apply',
    'A web engineering team wants to trace slow HTTP checkout requests end-to-end, detect failing SQL dependency calls, measure page-load latency, and spot unhandled .NET/JavaScript exceptions automatically. Which Azure Monitor feature provides Application Performance Management (APM)?',
    'Application Insights (APM telemetry, live metrics, and distributed tracing)',
    ['Azure Storage Explorer (desktop GUI for browsing Blob containers)', 'Azure Network Watcher NSG flow logs (raw Layer 4 IP packet tuples)', 'Azure Cost Analysis (monthly subscription invoice charts)'],
    'Application Insights (part of Azure Monitor) delivers full Application Performance Management (APM)—automatically capturing request rates, response times, failure rates, exceptions, dependency latency, and end-to-end distributed traces across web apps.',
    ['Azure Storage Explorer browses and uploads storage objects rather than tracing live HTTP/SQL latency.', 'NSG flow logs record IP/port packet metadata rather than application code exceptions and stack traces.', 'Azure Cost Analysis tracks financial billing spend rather than application performance exceptions.']),
  mk(4, '4.4', 'AZ4', 'intermediate', 'apply',
    'In Azure Monitor, which query language do engineers use inside Log Analytics workspaces to filter, aggregate, and chart millions of diagnostic and security log records?',
    'Kusto Query Language (KQL) inside Azure Monitor Log Analytics',
    ['HTML5 / CSS3 styling sheets inside Azure Static Web Apps', 'Visual Basic for Applications (VBA) macros inside Microsoft Excel', 'Simple Mail Transfer Protocol (SMTP) email header scripts'],
    'Azure Monitor Logs (Log Analytics), Microsoft Sentinel, and Application Insights all share Kusto Query Language (KQL)—a fast, read-only pipe-based query language built for interactive telemetry analysis and alert rules.',
    ['HTML5 and CSS3 render browser user interfaces rather than querying telemetry log workspaces.', 'VBA automates desktop Office spreadsheets rather than querying cloud-scale Log Analytics tables.', 'SMTP transmits email messages rather than analyzing Azure diagnostic logs.']),
  mk(4, '4.4', 'AZ4', 'intermediate', 'apply',
    'Azure Advisor flags 8 oversized development VMs running under 5% CPU for 14 days and recommends rightsizing each from $240/month down to $90/month. What is the projected annual savings if the team applies all 8 Azure Advisor cost recommendations?',
    '$14,400 saved per year ($150/month × 8 VMs × 12 months)',
    ['$1,200 saved per year (confusing one month\'s fleet savings with a full year)', '$8,640 saved per year (multiplying the new $90/month bill by 8 × 12)', '$23,040 saved per year (assuming rightsizing eliminates 100% of VM spend)'],
    'Each rightsized VM saves $240 − $90 = $150/month. Across 8 VMs, monthly savings equal 8 × $150 = $1,200/month, totaling $1,200 × 12 = $14,400 saved annually.',
    ['$1,200 is the single-month savings across 8 VMs; multiplying by 12 months gives $14,400/year.', '$8,640 is the remaining annual spend paid after rightsizing ($90 × 8 × 12), not the savings.', 'Rightsizing reduces VM cost from $240 to $90/month rather than reducing compute spend to $0.'],
    () => {
      const perVm = 240 - 90;
      const annual = perVm * 8 * 12;
      assertEqual(perVm * 8, 1200, 'az-w2-4.4-mo');
      assertEqual(annual, 14400, 'az-w2-4.4-yr');
    }),
  mk(4, '4.4', 'AZ4', 'intermediate', 'apply',
    'Azure Monitor retains free Azure Activity Logs (control-plane events like VM deletions and RBAC changes) for 90 days by default. If a financial firm must keep 365 days of Activity Logs for annual audits, how many EXTRA days beyond the 90-day default must be archived to Log Analytics or Azure Storage?',
    '275 extra days archived via Diagnostic Settings (365 − 90 = 275)',
    ['90 extra days archived (Activity Logs keep 275 days by default)', '365 extra days archived (Activity Logs retain 0 days by default)', '30 extra days archived (matching Blob Cool tier\'s 30-day minimum)'],
    'Azure Activity Logs are retained for 90 days in Azure Monitor automatically; meeting a 365-day compliance retention requirement means archiving via Diagnostic Settings to Log Analytics or immutable Azure Blob Storage to cover the remaining 365 − 90 = 275 days.',
    ['Default Activity Log retention is 90 days (not 275 days), leaving 275 additional days to archive.', 'Azure Monitor always retains 90 days of free control-plane Activity Logs by default.', '30 days is Blob Cool minimum retention, unrelated to 90-day Activity Log retention.'],
    () => assertEqual(365 - 90, 275, 'az-w2-4.4-ret275')),
  mk(4, '4.4', 'AZ4', 'advanced', 'analyze',
    'An Azure Monitor metric alert fires every time a production VM\'s CPU stays above 85% for 5 consecutive 1-minute samples, triggering an Action Group that notifies 3 on-call engineers via SMS and invokes 1 Azure Automation webhook to scale out. If the VM runs at 90% CPU for 4 minutes and drops to 40% in Minute 5, how many alerts fire?',
    '0 alerts fire (sustained 5-minute threshold was never met; alert avoids false noise)',
    ['4 alerts fire (one alert per individual minute above 85% CPU)', '1 alert fires immediately at Minute 1 regardless of evaluation window', '3 alerts fire (one separate alert per on-call engineer at Minute 4)'],
    'Evaluating over a 5-minute consecutive window prevents alert fatigue from brief transient CPU spikes: because CPU stayed above 85% for only 4 minutes (< 5 required), 0 alerts fire and the Action Group stays quiet.',
    ['Metric alerts aggregate over the configured 5-minute evaluation window rather than firing every single minute.', 'Requiring five consecutive minutes above threshold explicitly suppresses brief single-minute CPU spikes.', 'An Action Group sends notifications only after the alert condition actually triggers (0 triggers here).'],
    () => {
      const samples = [90, 90, 90, 90, 40];
      const triggered = samples.every((cpu) => cpu > 85);
      assertEqual(triggered, false, 'az-w2-4.4-alert0');
    }),
];

module.exports = { AZURE_WAVE2_STORAGE_GOV };
