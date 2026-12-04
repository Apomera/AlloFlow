#!/usr/bin/env node
'use strict';

// CompTIA CySA+ (CS0-003) Domain 4: Reporting & Communication — 51 Original Scenario Items
// Topics: CYSA4.1 (11), CYSA4.2 (10), CYSA4.3 (10), CYSA4.4 (10), CYSA4.5 (10) = 51 items.

const S5 = 'cysa-skill-governance-reporting';

const CYSA_ITEMS_D4 = [
  // ================= CYSA4.1 (11 items) =================
  {
    chapter: 4, topicId: 'CYSA4.1', practiceId: S5, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'A business-unit VP refuses to allow downtime to patch a `Critical` CVE on an internal order-processing server for 60 days due to quarter-end close. What is the vulnerability analyst\'s proper governance procedure?',
    answer: 'Document quantified risk, compensating controls, and a 60-day expiry in a formal Risk Exception for executive risk-owner sign-off in the Risk Register.',
    distractors: [
      'Delete the server from Nessus scan targets so SLA compliance stays at 100%.',
      'Have the Tier-1 vulnerability analyst sign off on indefinite risk acceptance personally.',
      'Reboot and patch the server covertly at noon without CAB approval.',
    ],
    rationale: 'Security analysts advise and verify controls, while **authorized business/executive risk owners** hold authority to accept residual risk; every SLA exception must be **logged in the Risk Register**, backed by **compensating controls**, and bound to a **hard expiration/re-evaluation date**.',
    wrongReasons: [
      'hiding assets from scan scope falsifies governance metrics and leaves untracked risk.',
      'SOC/VM analysts never own business P&L risk and lack authority to grant permanent waivers.',
      'unauthorized production reboots violate change control and can corrupt financial close ledgers.',
    ],
  },
  {
    chapter: 4, topicId: 'CYSA4.1', practiceId: S5, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Corporate Vulnerability SLA policy mandates: `CISA KEV <= 48h`, `Critical <= 7d`, `High <= 30d`, `Medium <= 90d`. Out of `80` Critical CVEs discovered last month, `72` were patched and verified within `7 days`, `5` were patched on `Day 11`, and `3` have active executive-approved Risk Exceptions (`with WAF/VLAN controls`). What is the unadjusted **7-day Critical Patch SLA Compliance %** (`72 / 80`), and how should the `3` Risk Exceptions be reported?',
    answer: '90.0% raw 7-day patch compliance (`72/80`); report `93.75%` policy-compliant (`75/80`) separately alongside the `3` active Risk Register exceptions and `5` SLA breaches.',
    distractors: [
      '100.0% raw patch compliance by deleting the 8 unpatched CVEs from history.',
      '6.25% SLA compliance by dividing the 5 late items by 80.',
      '96.25% raw 7-day compliance by counting Day-11 patches as on-time.',
    ],
    rationale: '`72 / 80 = 90.0%` remediated on time within 7 days; transparent governance dashboards distinguish **remediated within SLA (`90.0%`)**, **governed active exceptions (`3.75%` — `3/80`)**, and **true SLA breaches (`5` overdue items — `6.25%`)** so risk exceptions never masquerade as patched code!',
    wrongReasons: [
      'erasing late/excepted items falsifies audit trails and hides lingering attack surface.',
      '`5 / 80 = 6.25%` is the overdue breach rate, not the compliance rate.',
      'patches completed on Day 11 missed the 7-day Critical SLA window by 4 days.',
    ],
    verify: () => (72 / 80) * 100 === 90 && (75 / 80) * 100 === 93.75,
  },
  {
    chapter: 4, topicId: 'CYSA4.1', practiceId: S5, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Compare the four classic risk-response strategies (**Mitigate**, **Accept**, **Avoid**, **Transfer**) using concrete vulnerability management examples.',
    answer: 'Mitigate = patch/WAF; Accept = time-bound signed Risk Register waiver; Avoid = decommission legacy FTP service; Transfer = cyber-liability insurance / SLA contract.',
    distractors: [
      'Mitigate = cyber insurance; Accept = apply OS patch; Avoid = ignore scanner alerts; Transfer = install WAF.',
      'Mitigate = delete logs; Accept = verbal developer promise; Avoid = open port 23; Transfer = disable MFA.',
      'All four terms describe purchasing cyber-insurance deductibles.',
    ],
    rationale: '**Mitigation** lowers technical likelihood/impact (patching, hardening, WAF/ACL); **Acceptance** formally acknowledges residual risk within appetite via executive sign-off; **Avoidance** eliminates the activity/system entirely (decommissioning risky legacy services); **Transfer/Sharing** shifts financial consequences (insurance/vendor indemnity—never eliminating technical exploitability!).',
    wrongReasons: [
      'insurance is Risk Transfer (not Mitigation), and patching/WAF are Mitigation (not Accept/Transfer).',
      'deleting logs, verbal promises, opening Telnet, and disabling MFA are control failures rather than valid governance strategies.',
      'only Risk Transfer involves insurance or contractual risk-sharing.',
    ],
  },
  {
    chapter: 4, topicId: 'CYSA4.1', practiceId: S5, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'A Risk Register entry approved a 90-day exception for `CVE-2026-3100` (`EPSS = 0.03`, no public exploit at signing). On Day 22, CISA adds `CVE-2026-3100` to the **Known Exploited Vulnerabilities (`KEV`)** catalog after ransomware gangs weaponize it! What must happen to the 90-day Risk Exception?',
    answer: 'Trigger immediate **dynamic risk re-evaluation / exception revocation**, escalating `CVE-2026-3100` to emergency patching or full isolation.',
    distractors: [
      'Do nothing until Day 90 because signed exceptions are immutable regardless of active attacks.',
      'Extend the exception automatically for an additional 180 days.',
      'Lower the asset\'s criticality rating in the CMDB so risk scores stay flat.',
    ],
    rationale: 'Risk Acceptance is predicated on threat assumptions at the time of signature (`EPSS 0.03`, unexploited); a material threat change—such as **CISA KEV addition or active wild weaponization**—invalidates those assumptions and triggers mandatory immediate re-triage!',
    wrongReasons: [
      'treating a paper waiver as a shield against active ransomware campaigns invites catastrophic breach.',
      'extending waivers when threats *increase* reverses sound risk management.',
      'manipulating CMDB criticality labels hides real business risk from executive owners.',
    ],
  },
  {
    chapter: 4, topicId: 'CYSA4.1', practiceId: S5, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Why should engineering vulnerability remediation reports group findings by **asset owner / team and remediation action** (e.g., `"Upgrade OpenSSL to 3.0.15 across 40 Web-Platform nodes fixes 280 CVE instances"`) rather than emailing a flat `11,200-row` raw CVE spreadsheet?',
    answer: 'Action-grouped deduplication shows sysadmins that **one package/image update resolves ratusan of CVE rows**, accelerating MTTR and preventing ticket paralysis.',
    distractors: [
      'Grouping findings hides Critical CVEs so engineers never install patches.',
      'Spreadsheets larger than 1,000 rows cannot be encrypted with TLS.',
      'CVE identifiers are confidential secrets that engineers are forbidden to see.',
    ],
    rationale: 'A single outdated base library (`OpenSSL`, `Java JRE`, `Chromium`) or kernel often triggers `15–40` individual CVE plugin rows per server; rolling them up into **owner-routed, fix-centric work packages** turns overwhelming `11,200-row` noise into a clear, executable sprint backlog.',
    wrongReasons: [
      'all underlying CVE IDs remain attached to the parent remediation task and verified on rescan.',
      'TLS encrypts payloads of any size regardless of spreadsheet row count.',
      'CVE IDs are public NVD identifiers essential for engineering patch verification.',
    ],
    verify: () => 40 * 7 === 280,
  },
  {
    chapter: 4, topicId: 'CYSA4.1', practiceId: S5, difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'Track a vulnerability backlog burn-down: Team Alpha starts Q4 with `180` open High CVEs. Over 4 weeks, scanners discover `15` new High CVEs/week (`60` total new), while Team Alpha remediates and verifies `35` High CVEs/week (`140` total closed). What is the Q4 Week-4 ending backlog and net weekly burn-down rate?',
    answer: 'Ending backlog = `100` High CVEs (`net reduction of 20 CVEs/week`).',
    distractors: [
      'Ending backlog = `40` High CVEs (`ignoring newly discovered weekly CVEs`).',
      'Ending backlog = `240` High CVEs (`adding closures instead of subtracting`).',
      'Ending backlog = `160` High CVEs (`computing only 1 week of net burn-down`).',
    ],
    rationale: 'Net weekly burn-down = `35 closed - 15 newly discovered = 20 CVEs/week` net reduction; over `4` weeks (`-80` net), `180 + 60 - 140 = 100` remaining open High CVEs (requiring `5` more weeks at the same velocity to hit zero backlog!).',
    wrongReasons: [
      '`180 - 140 = 40` ignores the `60` newly disclosed CVEs arriving during those 4 weeks.',
      '`180 + 60 = 240` forgets to subtract the `140` verified closures.',
      '`180 - 20 = 160` applies only 1 week of net reduction instead of 4 weeks.',
    ],
    verify: () => 180 + (15 * 4) - (35 * 4) === 100 && (35 - 15) === 20,
  },
  {
    chapter: 4, topicId: 'CYSA4.1', practiceId: S5, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'In an enterprise **Risk Matrix (`Likelihood x Impact`)**, how does **Inherent Risk** differ from **Residual Risk**?',
    answer: '**Inherent Risk** is baseline exposure *before* controls are considered; **Residual Risk** is the exposure remaining *after* existing/compensating controls are applied and verified.',
    distractors: [
      'Inherent Risk is always lower than Residual Risk after patching.',
      'Residual Risk measures cyber-insurance premiums whereas Inherent Risk measures firewall throughput.',
      'Inherent Risk applies only to cloud assets whereas Residual Risk applies only to mainframes.',
    ],
    rationale: 'Governance evaluates **Inherent Risk** first (e.g., High likelihood x Critical impact on an exposed payment DB), applies technical/administrative controls (patching, MFA, WAF, microsegmentation), and then evaluates whether **Residual Risk** falls within organizational **Risk Appetite / Tolerance**.',
    wrongReasons: [
      'effective controls reduce exposure so `Residual Risk <= Inherent Risk`, never higher.',
      'both Inherent and Residual Risk measure likelihood and business impact across any asset class.',
      'both concepts apply universally across cloud, SaaS, endpoint, OT, and mainframe environments.',
    ],
  },
  {
    chapter: 4, topicId: 'CYSA4.1', practiceId: S5, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Why is an accurate, continuously reconciled **CMDB (`Asset Inventory` with business owner, data classification, and environment tier)** a foundational prerequisite for SLA-driven vulnerability reporting?',
    answer: 'Without owner and criticality mapping, Critical CVEs sit orphaned in unassigned queues and internet-facing prod hosts cannot be distinguished from sandboxes.',
    distractors: [
      'CMDB databases automatically block zero-day SQLi payloads inline at Layer 7.',
      'Having a CMDB eliminates the need to run credentialed vulnerability scans.',
      'CMDB records encrypt network traffic between routers and switches.',
    ],
    rationale: 'You cannot route or prioritize what you cannot attribute: linking every IP/hostname/cloud-ARN to an **accountable system owner**, **environment (`Prod/DR/Dev`)**, and **data sensitivity (`PCI/HIPAA/Confidential`)** enables automated ticket routing, accurate SLA clocks, and risk-weighted prioritization.',
    wrongReasons: [
      'a CMDB is an inventory/governance metadata repository rather than an inline WAF.',
      'asset inventories tell scanners *what* exists and *who* owns it; scanners still assess patch state.',
      'CMDBs do not perform network link encryption.',
    ],
  },
  {
    chapter: 4, topicId: 'CYSA4.1', practiceId: S5, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'When a third-party SaaS vendor notifies your company of a Critical vulnerability in their hosted platform under a shared-responsibility contract, which document governs required vendor remediation turnaround times and breach notification duties?',
    answer: 'The executed **Service Level Agreement (`SLA`)** and **Master Services Agreement / Data Processing Addendum (`MSA / DPA`)** security exhibits.',
    distractors: [
      'An informal unarchived marketing brochure from the vendor\'s booth.',
      'Your internal employee dress-code handbook.',
      'An unsigned draft RFQ from a competing vendor.',
    ],
    rationale: 'Third-party vendor risk governance relies on binding **SLA / MSA / Security Addendum / DPA** clauses specifying vulnerability remediation windows (e.g., Critical <= 7 days), SOC 2 / ISO 27001 attestation rights, and 24–48 hour security incident notification mandates.',
    wrongReasons: [
      'sales brochures carry zero enforceable contractual SLA remedies.',
      'internal HR dress codes never bind external SaaS vendors.',
      'unsigned competitor RFQs have zero legal standing.',
    ],
  },
  {
    chapter: 4, topicId: 'CYSA4.1', practiceId: S5, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'A vulnerability analyst discovers that `12` High CVEs marked `"False Positive — Ignored Permanently"` two years ago were suppressed because TLS port `8443` was closed back then, yet a firewall rule opened `8443` to the internet last month—and the permanent suppression hid all `12` active exposures! Which governance rule prevents stale suppressions?',
    answer: 'Forbid permanent global suppressions; require peer-reviewed evidence and **periodic 90/180-day auto-expiration re-validation** on all false-positive/risk exclusions.',
    distractors: [
      'Allow any developer to click `"Ignore Forever"` without review comments.',
      'Suppress CVEs globally across `0.0.0.0/0` whenever one host is unaffected.',
      'Delete vulnerability scan histories older than thirty days.',
    ],
    rationale: 'Architectures, ports, and feature flags change constantly; scoping suppressions strictly to the verified `asset + port + evidence` AND enforcing **time-bound re-validation (`<= 90–180 days`)** prevents yesterday\'s valid exclusion from becoming tomorrow\'s silent perimeter breach.',
    wrongReasons: [
      'unreviewed permanent `"Ignore Forever"` buttons invite abuse and blind spots.',
      'global `0.0.0.0/0` suppressions hide genuinely vulnerable servers across every other business unit!',
      'deleting audit history destroys compliance traceability without uncovering suppressed active flaws.',
    ],
  },
  {
    chapter: 4, topicId: 'CYSA4.1', practiceId: S5, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Compare **Key Performance Indicators (`KPIs`)** vs **Key Risk Indicators (`KRIs`)** in a monthly vulnerability management report.',
    answer: '**KPIs** measure operational execution efficiency (e.g., `94% Critical SLA met`, `5.2-day mean time to patch`); **KRIs** provide early-warning signals of rising threat exposure (e.g., `4 internet-facing CISA KEV items > 48h`, `scan coverage dropped from 98% to 84%`).',
    distractors: [
      'KPIs measure past breaches only; KRIs measure helpdesk printer tickets.',
      'KPIs are strictly qualitative adjectives; KRIs cannot use numbers.',
      'KPIs apply only to firewalls; KRIs apply only to antivirus signatures.',
    ],
    rationale: '**KPIs** look inward at how effectively the remediation program executes its process targets, whereas **KRIs** look outward/forward at **leading indicators of unacceptable risk** (unpatched KEV exposure, expanding unscanned shadow IT, expiring EOL operating systems) before a breach occurs.',
    wrongReasons: [
      'KRIs are forward-looking cyber-risk thresholds rather than printer ticket counts.',
      'both KPIs and KRIs rely on precise quantitative thresholds and trendlines.',
      'KPIs and KRIs span the entire security operations and vulnerability lifecycle.',
    ],
  },

  // ================= CYSA4.2 (10 items) =================
  {
    chapter: 4, topicId: 'CYSA4.2', practiceId: S5, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Calculate quantitative risk metrics (**`SLE`** and **`ALE`**): An e-commerce checkout cluster is valued at **`$800,000` (`AV`)**. An unpatched application vulnerability is estimated to cause a **`25%` (`EF = 0.25`)** loss per exploit incident, occurring once every **two years (`ARO = 0.50`)**. If a WAF + microsegmentation compensating control costs **`$18,000/year`** and cuts `ARO` down to **`0.05`**, is the control financially justified?',
    answer: 'Yes: baseline `SLE = $200,000` and `ALE = $100,000/yr`; post-control `ALE = $10,000/yr`, yielding **`$72,000/yr` net risk savings** (`$90k ALE reduction - $18k cost`).',
    distractors: [
      'No: baseline `ALE = $10,000/yr`, which is less than the `$18,000/yr` control cost.',
      'Yes: baseline `SLE = $400,000` and `ALE = $1,600,000/yr`.',
      'No: `EF = 0.25` means `ARO` increases to `4.0` incidents per year.',
    ],
    rationale: '`SLE = AV * EF = $800,000 * 0.25 = $200,000`; `ALE_before = SLE * ARO = $200,000 * 0.50 = $100,000/yr`; `ALE_after = $200,000 * 0.05 = $10,000/yr`. Annual risk reduction = `$90,000/yr` vs `$18,000/yr` control cost = **`+$72,000/yr` positive ROI (`ROS`)**!',
    wrongReasons: [
      '`$200,000 * 0.50` is `$100,000/yr`, not `$10,000/yr` (`$10k` is the *post-control* ALE).',
      '`$800,000 * 0.25` equals `$200,000` SLE, not `$400,000`.',
      '`EF` (`Exposure Factor`) and `ARO` (`Annualized Rate of Occurrence`) are independent inputs.',
    ],
    verify: () => {
      const sle = 800000 * 0.25;
      const ale0 = sle * 0.50;
      const ale1 = sle * 0.05;
      return sle === 200000 && ale0 === 100000 && ale1 === 10000 && (ale0 - ale1 - 18000) === 72000;
    },
  },
  {
    chapter: 4, topicId: 'CYSA4.2', practiceId: S5, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Map each regulatory / industry compliance standard to its primary protected data or sector scope: **PCI DSS**, **HIPAA**, **GDPR**, **GLBA / SOX**, and **FISMA / FedRAMP**.',
    answer: 'PCI DSS = payment cardholder data (`CHD/PAN`); HIPAA = healthcare `ePHI`; GDPR = EU personal data/privacy; SOX = public-company financial reporting internal controls; FISMA/FedRAMP = U.S. federal information & cloud systems.',
    distractors: [
      'PCI DSS = hospital X-rays; HIPAA = credit-card CVVs; GDPR = U.S. military satellites; FISMA = retail coupons.',
      'All five standards apply exclusively to European Union public universities.',
      'PCI DSS is a U.S. federal criminal statute enforced by local fire marshals.',
    ],
    rationale: 'CySA+ compliance mapping elevates vulnerability and incident priority whenever scoped systems touch **Cardholder Data Environments (`PCI DSS 4.0`)**, **Protected Health Information (`HIPAA`)**, **EU data subjects (`GDPR`)**, **financial ledger ITGCs (`SOX`)**, or **federal agency workloads (`FISMA / FedRAMP / NIST 800-53`)**.',
    wrongReasons: [
      'this swaps PCI DSS (payment cards) and HIPAA (healthcare ePHI) and misstates GDPR/FISMA.',
      'only GDPR is EU-centric (extraterritorial to global firms handling EU residents\' data); HIPAA, SOX, and FISMA are U.S. laws and PCI DSS is global payment-brand contractual.',
      'PCI DSS is a contractual payment-card security standard (`PCI SSC`), not a fire code.',
    ],
  },
  {
    chapter: 4, topicId: 'CYSA4.2', practiceId: S5, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'A customer contract carries a strict **`99.99%` ("four nines")** monthly uptime SLA (`30-day month = 43,200 minutes`), which operations cites as a **remediation inhibitor** blocking 30-minute single-server reboot windows. How many minutes of unplanned/unexempted monthly downtime does `99.99%` allow, and how does engineering patch OS kernels **without** consuming SLA downtime?',
    answer: '`4.32 minutes` per 30-day month; patch with **zero service downtime** using load-balanced rolling connection drains or Blue/Green cluster node replacement.',
    distractors: [
      '`432 minutes` (`7.2 hours`) per month; reboot the single server at midday.',
      '`43.2 minutes` per month; stop patching production kernels permanently.',
      '`0.00 seconds` per century; disable TCP health checks during reboots to fool clients.',
    ],
    rationale: '`43,200 minutes * (1 - 0.9999) = 43,200 * 0.0001 = 4.32 minutes/month` (`~52.6 min/year`); high-availability architectures eliminate single-host reboot downtime by draining one node at a time from the ALB/load balancer (or cutting over Blue/Green ASGs) under Change Advisory Board (`CAB`) coordination.',
    wrongReasons: [
      '`432 minutes` corresponds to `99.0%` ("two nines"), 100x looser than `99.99%`.',
      '`43.2 minutes` corresponds to `99.9%` ("three nines"), and halting security patching invites multi-day breach outages.',
      'disabling health checks sends live customer requests to rebooting nodes, *causing* HTTP 502 SLA breaches!',
    ],
    verify: () => Math.abs(43200 * (1 - 0.9999) - 4.32) < 1e-9,
  },
  {
    chapter: 4, topicId: 'CYSA4.2', practiceId: S5, difficulty: 'moderate', cognitiveProcess: 'evaluate',
    prompt: 'A critical manufacturing spectrometer runs on an **End-of-Life (`EOL`) Windows 7 Embedded** controller whose hardware vendor went bankrupt (`no OS patches or newer drivers exist`), and replacing the `$1.2M` spectrometer takes `14 months` of capital procurement. Which layered strategy properly addresses this **EOL remediation inhibitor**?',
    answer: 'Air-gap or microsegment the controller in a dedicated restricted VLAN (blocking internet & SMB), enforce application allowlisting + read-only brokered file transfer, log all flows in SIEM, and track the funded 14-month hardware replacement in the Risk Register.',
    distractors: [
      'Connect the Windows 7 controller directly to corporate Wi-Fi and grant Domain Admin rights.',
      'Force-install Windows 11 desktop drivers tonight and risk bricking the `$1.2M` spectrometer.',
      'Mark the asset `"Compliant"` and remove all network firewalls around the lab.',
    ],
    rationale: 'When **EOL / legacy proprietary hardware** blocks OS patching, defenders wrap the asset in **strict compensating network/host isolation** (`Purdue/VLAN segmentation`, zero internet egress, jump-host/broker transfer, allowlisting, NDR monitoring) paired with an executive-tracked **capital sunset/replacement milestone**.',
    wrongReasons: [
      'corporate Wi-Fi + Domain Admin on unpatched Windows 7 guarantees instant EternalBlue/lateral compromise.',
      'incompatible OS upgrades brick unreplaceable `$1.2M` hardware without vendor drivers.',
      'pretending EOL Windows 7 is compliant without compensating isolation invites catastrophic lab outage.',
    ],
  },
  {
    chapter: 4, topicId: 'CYSA4.2', practiceId: S5, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Under **PCI DSS 4.0**, why do architects isolate payment-processing servers into a tightly firewalled **Cardholder Data Environment (`CDE`)** separate from general corporate laptops, printers, and guest Wi-Fi?',
    answer: 'Network segmentation shrinks both the **attack blast radius** AND the **PCI DSS compliance audit scope** (preventing every corporate laptop from falling in-scope!).',
    distractors: [
      'Segmentation allows storing plaintext 3-digit `CVV2` codes in SQL databases.',
      'Segmentation exempts the CDE itself from quarterly ASV scans and MFA.',
      'Segmentation replaces TLS encryption on public e-commerce checkout pages.',
    ],
    rationale: 'Without verified firewall segmentation, a flat network pulls **every** connected workstation and server into PCI DSS scope; isolating the **CDE** (plus tokenization / P2PE) slashes compliance cost AND blocks compromised office laptops from reaching cardholder systems.',
    wrongReasons: [
      'PCI DSS *strictly forbids* storing `CVV2/CVC2` sensitive authentication data post-authorization under any architecture!',
      'in-scope CDE assets must still pass quarterly **Approved Scanning Vendor (`ASV`)** external scans (`CVSS < 4.0`), internal scans, pen tests, and MFA.',
      'public checkout transport must always use strong TLS encryption.',
    ],
  },
  {
    chapter: 4, topicId: 'CYSA4.2', practiceId: S5, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'During a peak retail **Black Friday – Cyber Monday Change Freeze**, CISA adds an actively exploited unauthenticated RCE (`CVSS 9.8`, `EPSS 0.96`) affecting the company\'s public edge load balancer! How do **Change Advisory Board (`CAB`)** governance and security operations interact here?',
    answer: 'Invoke the **Emergency Change Control procedure** (expedited CISO + Ops Director sign-off, immediate WAF/config mitigation + rolling HA patch, and retrospective CAB documentation).',
    distractors: [
      'Wait six weeks until January 5 to avoid filing an Emergency Change ticket.',
      'Bypass logging and patch silently without informing Operations or testing HA failover.',
      'Shut down the online store for four days over Black Friday weekend.',
    ],
    rationale: 'Change freezes pause *routine feature releases*, NEVER active perimeter zero-day emergencies! ITIL/governance frameworks include a pre-defined **Emergency CAB (`ECAB`)** fast-track that pairs rapid executive authorization, HA rolling deployment, rollback readiness, and post-change audit logging within hours.',
    wrongReasons: [
      'leaving an active CISA KEV RCE exposed on peak retail weekend invites catastrophic card skimming or ransomware.',
      'uncoordinated cowboy patching without Ops awareness risks breaking checkout clusters.',
      'HA rolling node updates or immediate virtual patches protect revenue without shutting down the store.',
    ],
  },
  {
    chapter: 4, topicId: 'CYSA4.2', practiceId: S5, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Distinguish **Memorandum of Understanding (`MOU`)**, **Interconnection Security Agreement (`ISA`)**, and **Non-Disclosure Agreement (`NDA`)** when establishing a site-to-site VPN + vulnerability-sharing workflow with an external healthcare partner.',
    answer: '**MOU** outlines shared high-level intent/roles; **ISA** specifies technical VPN security controls, logging, encryption, and incident notification rules (`NIST SP 800-47`); **NDA** legally binds confidentiality of shared vuln/architecture data.',
    distractors: [
      '**ISA** governs employee vacation days; **MOU** configures IPsec Phase-2 cipher suites; **NDA** assigns BGP ASNs.',
      '**NDA** opens firewall ports automatically; **ISA** transfers company equity.',
      'All three documents are informal non-security Slack channel topics.',
    ],
    rationale: 'Per NIST SP 800-47, connecting external partner networks requires a high-level **MOU/MOA** (governance partnership terms), a technical **Interconnection Security Agreement (`ISA`)** (exact IPsec parameters, patch SLAs, audit rights, emergency disconnect triggers), and a bilateral **NDA** protecting sensitive scan/incident disclosures.',
    wrongReasons: [
      'HR policies govern PTO, and **ISA** (not MOU/NDA) defines technical interconnection controls.',
      'legal agreements never auto-open firewall ports or transfer stock.',
      'formal B2B network interconnections require signed legal and security governance instruments.',
    ],
  },
  {
    chapter: 4, topicId: 'CYSA4.2', practiceId: S5, difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'A PCI QSA auditor reviews a merchant\'s **Compensating Control Worksheet** for a legacy mainframe unable to enforce native 12-character passwords (`supports max 8 chars`). Which submission meets PCI DSS compensating-control rigor—and which is rejected?',
    answer: 'Accepted: MFA-enforced PAM jump proxy (`16-char SSO + FIDO2`) isolating all 3270 mainframe sessions + 15-min lockout + SIEM session logging (`addresses intent & exceeds baseline`); Rejected: citing an existing PCI requirement (`firewall at perimeter`) with zero extra login protection.',
    distractors: [
      'Accepted: posting 8-character passwords on monitor bezels; Rejected: requiring FIDO2 MFA.',
      'Accepted: using standard perimeter firewall rules already required by PCI Req. 1; Rejected: PAM jump hosts.',
      'PCI DSS forbids compensating controls under any circumstance.',
    ],
    rationale: 'PCI DSS requires a valid **Compensating Control** to: (1) respond to a legitimate technical/business constraint, (2) **meet the intent and rigor** of the original authentication requirement, (3) provide commensurate defense **above and beyond** other baseline PCI requirements (existing Req. 1 firewalls *cannot* double-count!), and (4) be validated and maintained.',
    wrongReasons: [
      'sticky-note passwords fail basic security and violate PCI DSS immediately.',
      'controls already mandated by *another* PCI DSS requirement cannot be reused alone as a compensating control for authentication.',
      'PCI DSS explicitly defines Appendix B Compensating Controls for documented technical constraints.',
    ],
  },
  {
    chapter: 4, topicId: 'CYSA4.2', practiceId: S5, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'In **NIST Cybersecurity Framework (`CSF`) 2.0**, which newly elevated core sixth function sits alongside `Identify`, `Protect`, `Detect`, `Respond`, and `Recover` to anchor enterprise risk appetite, roles, supply-chain oversight, and policy?',
    answer: '**Govern (`GV`)**.',
    distractors: [
      '**Exploit (`EX`)**.',
      '**Obfuscate (`OB`)**.',
      '**Monetize (`MN`)**.',
    ],
    rationale: '**NIST CSF 2.0** added **Govern (`GV`)** as the central cross-cutting core function governing organizational context, risk management strategy, roles/responsibilities, policies, oversight, and cyber supply-chain risk management (`C-SCRM`) across `Identify, Protect, Detect, Respond, Recover`.',
    wrongReasons: [
      '`Exploit` is an offensive term rather than a NIST CSF 2.0 defensive governance function.',
      '`Obfuscate` is not a NIST CSF function.',
      '`Monetize` is unrelated to cybersecurity risk frameworks.',
    ],
  },
  {
    chapter: 4, topicId: 'CYSA4.2', practiceId: S5, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'External **PCI DSS Approved Scanning Vendor (`ASV`)** quarterly scan rules state that an organization **fails** external scan compliance if any internet-facing asset exhibits an unmitigated vulnerability at or above which CVSS threshold (unless verified false positive)?',
    answer: '`CVSS >= 4.0` (`Medium, High, or Critical` — plus automatic failure on Cleartext/SQLi/XSS/default credentials).',
    distractors: [
      'Only `CVSS == 10.0` fails an external PCI ASV scan; `9.8 Critical` passes automatically.',
      'Any `CVSS 0.0` Informational TCP timestamp note causes automatic merchant revocation.',
      '`CVSS >= 8.5` only, with Medium and High findings ignored.',
    ],
    rationale: 'Under PCI DSS Req. 11.3.2, passing an external quarterly **ASV scan** requires **zero unresolved vulnerabilities scored `CVSS >= 4.0`** (`Medium` and above) across all externally reachable CDE IPs/domains!',
    wrongReasons: [
      '`CVSS 9.8`, `7.5`, and `4.3` all fail PCI ASV scans immediately (`threshold is 4.0, not 10.0`).',
      '`CVSS 0.0` Informational notes do not fail ASV compliance (unless tied to specific prohibited insecure services).',
      'allowing `CVSS 4.0–8.4` Medium/High web flaws on payment perimeters violates PCI DSS 11.3.2.',
    ],
    verify: () => 4.0 <= 6.1 && 4.0 > 3.9,
  },

  // ================= CYSA4.3 (10 items) =================
  {
    chapter: 4, topicId: 'CYSA4.3', practiceId: S5, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'During an active ransomware & Active Directory compromise where the adversary has read access to Microsoft 365 Exchange and corporate Slack, how MUST the Incident Response team communicate containment plans and domain-reset schedules?',
    answer: 'Switch immediately to a pre-provisioned, encrypted **Out-of-Band (`OOB`)** communication channel (independent of corporate AD/SSO/email).',
    distractors: [
      'Create a `"#secret-ir-war-room"` channel inside the compromised corporate Slack workspace.',
      'Email the containment spreadsheet to `all-it@company.com` marked `"Confidential"` in Outlook.',
      'Schedule unencrypted PSTN conference bridges posted on the internal intranet wiki.',
    ],
    rationale: 'Any channel tied to compromised corporate **AD / SSO / Exchange / Slack** lets a privileged threat actor watch IR plans live and counter-attack before eviction; pre-staged **Out-of-Band (`OOB`)** communications (e.g., Signal, dedicated clean break-glass cloud tenant, out-of-band satellite/cell bridge) keep responder coordination dark to the intruder.',
    wrongReasons: [
      'compromised Workspace/Slack admins or stolen OAuth tokens can read private channels inside the breached tenant.',
      'Outlook `"Confidential"` sensitivity headers do zero to stop an attacker holding `Exchange Mail.ReadWrite` or Domain Admin.',
      'intranet wikis are routinely scraped first by lateral intruders hunting IT documentation and passwords.',
    ],
  },
  {
    chapter: 4, topicId: 'CYSA4.3', practiceId: S5, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Forensic logs confirm an attacker exfiltrated unencrypted names, emails, and passport numbers of `18,000` European Union residents at `08:00Z` Monday (`when the SOC confirmed awareness of the personal data breach`). Under **GDPR Article 33**, within what maximum timeframe must the supervisory authority be notified—and who in the company leads that filing?',
    answer: 'Within **72 hours** of becoming aware of the breach (`by 08:00Z Thursday`), led by **Legal Counsel and the Data Protection Officer (`DPO`)**.',
    distractors: [
      'Within **90 calendar days**, filed directly on Twitter by the Tier-1 SOC analyst.',
      'Within **15 minutes** before verifying whether any personal data existed.',
      'Only at the end of the fiscal year during tax filing by Accounts Payable.',
    ],
    rationale: '**GDPR Article 33** mandates notifying the competent EU Data Protection Supervisory Authority **without undue delay and, where feasible, not later than `72 hours`** after becoming aware of a personal data breach (unless unlikely to result in risk to rights/freedoms), coordinated strictly through **Legal Counsel + DPO**.',
    wrongReasons: [
      'waiting 90 days violates GDPR\'s 72-hour mandate by 87 days, and SOC analysts never post unauthorized public disclosures.',
      '15-minute unverified panic filings before basic fact confirmation are neither required nor productive.',
      'annual fiscal filings fail statutory privacy breach timelines.',
    ],
    verify: () => 3 * 24 === 72,
  },
  {
    chapter: 4, topicId: 'CYSA4.3', practiceId: S5, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Under U.S. **SEC Cybersecurity Disclosure Rules** for publicly traded companies (`Form 8-K Item 1.05`), once executive leadership and Legal determine a cybersecurity incident is **material** to investors, within how many business days must `Form 8-K` generally be filed?',
    answer: 'Within **4 business days** after determining that the cybersecurity incident is material (unless U.S. Attorney General national-security delay applies).',
    distractors: [
      'Within **180 business days** after the next annual shareholder meeting.',
      'Within **1 hour** of any blocked firewall port scan regardless of materiality.',
      'Never—public companies are exempt from disclosing material cyber breaches.',
    ],
    rationale: 'SEC `Form 8-K Item 1.05` requires registrants to disclose material cybersecurity incidents (nature, scope, timing, and material impact) within **4 business days** of the materiality determination—making crisp, accurate SOC-to-Legal/CFO impact data essential!',
    wrongReasons: [
      '180 business days violates the 4-business-day Form 8-K investor disclosure rule.',
      'routine non-material port scans never trigger SEC Form 8-K; the 4-day clock starts upon *materiality determination*.',
      'public registrants face severe SEC enforcement for concealing material cyber incidents.',
    ],
  },
  {
    chapter: 4, topicId: 'CYSA4.3', practiceId: S5, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'During a high-profile ransomware outage, a tech reporter calls the SOC direct line asking an analyst to confirm whether `2 TB` of patient records were stolen. What MUST the SOC analyst do?',
    answer: 'Politely decline to comment, record the reporter\'s contact details, and route the inquiry immediately to **Corporate Communications / Public Relations and Legal** per the IR Communications Plan.',
    distractors: [
      'Speculate off-the-cuff that `"probably around 2 TB leaked, we\'re still checking"` to be helpful.',
      'Email raw SIEM screenshots to the reporter to prove the firewall worked.',
      'Lie to the reporter that `"our servers are simply undergoing routine paint maintenance."`',
    ],
    rationale: 'Incident Communication Plans enforce a **single authorized external voice (`PR / Corporate Comms + Legal`)**; unauthorized analyst speculation leaks unverified facts, tips off threat actors, waives privilege, and creates severe legal/regulatory liability.',
    wrongReasons: [
      'unverified analyst guesses become headline admissions that often turn out inaccurate after full forensics.',
      'sending internal SIEM telemetry to external media leaks internal IPs, hostnames, and investigation scope.',
      'fabricating deceptive public cover stories destroys corporate credibility and invites regulatory scrutiny.',
    ],
  },
  {
    chapter: 4, topicId: 'CYSA4.3', practiceId: S5, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'In an Incident Response **RACI Matrix** (`Responsible, Accountable, Consulted, Informed`) for **activating external Law Enforcement (`FBI / Secret Service`)** during a `$4M` BEC wire-fraud heist, which role assignments are appropriate?',
    answer: '**Accountable (`A`)**: General Counsel / Executive Leadership; **Responsible (`R`)**: CISO / Legal Liaison; **Consulted (`C`)**: DFIR Lead & CFO (`for IC3 / bank recall timing`); **Informed (`I`)**: Board.',
    distractors: [
      '**Accountable (`A`)**: Junior SOC Intern; **Informed (`I`)**: General Counsel (notified next month).',
      '**Responsible (`R`)**: Building Janitorial Vendor; **Accountable (`A`)**: Helpdesk Tier 1.',
      'Assign **four different VPs all as Accountable (`A`)** so nobody owns the final decision.',
    ],
    rationale: 'RACI governance rules require **exactly ONE `Accountable (A)` decision-maker** per task; engaging external Law Enforcement (`FBI IC3` / financial wire recall within the critical 24–48h window!) carries legal/discovery implications owned by **General Counsel / Executive Leadership (`A`)** with technical evidence prepared by CISO/DFIR.',
    wrongReasons: [
      'leaving General Counsel out while an intern calls federal law enforcement violates corporate governance.',
      'facilities vendors and Tier-1 helpdesk never own federal law-enforcement referrals.',
      'assigning multiple `Accountable (A)` owners creates diffusion of responsibility ("when everyone is A, nobody is A").',
    ],
  },
  {
    chapter: 4, topicId: 'CYSA4.3', practiceId: S5, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Why does General Counsel frequently engage an external DFIR retainer firm directly under a **tri-party / legal-engagement letter** during breaches with high litigation risk?',
    answer: 'Helps structure forensic work-product and legal-advice communications under **Attorney-Client Privilege / Work-Product Doctrine** where applicable by law.',
    distractors: [
      'Exempts the company from patching CISA KEV vulnerabilities.',
      'Allows external responders to delete server logs legally.',
      'Automatically cancels GDPR 72-hour notification requirements.',
    ],
    rationale: 'Routing external DFIR retention through **Legal Counsel** to inform legal advice—while keeping pure factual forensic reports cleanly separated from legal strategy memos as courts require—protects sensitive legal risk deliberations under **Attorney-Client / Work-Product privilege**.',
    wrongReasons: [
      'legal engagement letters never exempt systems from technical security patching.',
      'destroying evidence violates spoliation laws regardless of who is retained.',
      'statutory breach-notification duties (`GDPR`, `HIPAA`, state breach laws) still apply fully.',
    ],
  },
  {
    chapter: 4, topicId: 'CYSA4.3', practiceId: S5, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Under the **HIPAA Breach Notification Rule**, if an unencrypted clinic laptop containing `1,200` patients\' Protected Health Information (`ePHI`) is stolen, which notifications are triggered—versus what happens if the laptopSSD was verified encrypted at rest via **FIPS 140-2/3 BitLocker** (and the PIN did not leak)?',
    answer: 'Unencrypted `>= 500` individuals requires notifying affected patients, **HHS OCR**, AND **prominent local media** (`<= 60 days`); verified NIST-compliant encryption qualifies for **HIPAA Safe Harbor** (no breach of *unsecured* PHI!).',
    distractors: [
      'Both encrypted and unencrypted laptops require front-page newspaper ads within 2 hours.',
      'Unencrypted theft of 1,200 patient records requires zero notice if the laptop cost under `$1,000`.',
      'BitLocker encryption increases HIPAA civil penalties rather than providing Safe Harbor.',
    ],
    rationale: 'HIPAA\'s **Encryption Safe Harbor** applies only to *unsecured* PHI: proving via MDM/asset inventory logs that **BitLocker/FileVault full-disk encryption** was active (`with uncompromised keys`) means PHI was rendered unreadable/unusable—avoiding reportable breach status! Conversely, unencrypted loss of **`>= 500` records** triggers individual + **HHS OCR** + **media** notice within 60 days.',
    wrongReasons: [
      'verified NIST-standard FDE qualifies for Safe Harbor because the PHI is cryptographically secured, not "unsecured PHI."',
      'hardware purchase price is irrelevant—`1,200` unencrypted ePHI records exceeds the `500-record` threshold.',
      'validated encryption is the #1 technical Safe Harbor recognized by HHS OCR!',
    ],
    verify: () => 1200 >= 500,
  },
  {
    chapter: 4, topicId: 'CYSA4.3', practiceId: S5, difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'A software supplier discovers its signed update agent was compromised (`affecting 90 enterprise customers`). An executive suggests waiting 30 days until all internal code refactoring is finished before telling any customer, even though attackers are actively exploiting customers today! Evaluate this against responsible incident communication.',
    answer: 'Unacceptable — issue a Legal-vetted **timely, actionable security advisory** (providing immediate **compensating mitigation/IOCs** so customers can contain active attacks today while the final patch compiles).',
    distractors: [
      'Approve the 30-day silence so stock prices stay calm while 90 customers suffer ransomware.',
      'Push an untested broken binary silently without telling customers why.',
      'Post internal customer IP addresses publicly on social media.',
    ],
    rationale: 'When downstream customers face **active exploitation** via your product, withholding actionable defensive indicators and workarounds (`e.g., isolate service X / block URI Y / check SHA-256 Z`) for a month causes preventable cascading breaches, breaches contractual `24–72h` MSA notice clauses, and destroys trust.',
    wrongReasons: [
      'concealing active supply-chain exploitation multiplies downstream damage and legal liability.',
      'silent broken updates crash customer operations without enabling SOC IOC hunts.',
      'customer-identifying data must NEVER be exposed publicly—advisories share product IOCs and mitigations.',
    ],
  },
  {
    chapter: 4, topicId: 'CYSA4.3', practiceId: S5, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Why should an organization\'s **Incident Response Plan, RACI contact numbers, ISP/cloud emergency pins, and out-of-band runbooks** be stored in an **offline / printed / independent break-glass repository** in addition to corporate Confluence/SharePoint?',
    answer: 'During a full Active Directory, DNS, or ransomware outage, corporate Confluence/SharePoint is unreachable right when responders need those runbooks most!',
    distractors: [
      'Printed binders automatically patch Linux servers over Bluetooth.',
      'Confluence pages self-delete every Sunday night by default.',
      'Auditors prohibit storing any digital security policies.',
    ],
    rationale: 'Storing your *"How to recover Active Directory & SSO"* playbook exclusively behind the very **Active Directory SSO** that just went down in a ransomware attack creates a circular dependency deadlock! Offline encrypted USB jump-kits + secure out-of-band cloud/printed copies guarantee access at `T+0`.',
    wrongReasons: [
      'offline binders provide human crisis procedures and contact PINs, not automated Bluetooth patching.',
      'Confluence does not self-delete weekly; the risk is AD/network unavailability or encryption during an incident.',
      'auditors explicitly require *both* accessible digital documentation and resilient break-glass copies.',
    ],
  },
  {
    chapter: 4, topicId: 'CYSA4.3', practiceId: S5, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'When notifying internal employees during a company-wide phishing campaign that is currently hitting inboxes (`200+ lures delivered`), what **concise, actionable guidance** should Security Operations send?',
    answer: 'Describe the exact lure theme/sender cues (without live clickable links!), instruct staff **not to click** and to use the **Report Phish** button, and provide a no-blame urgent contact path for anyone who already entered credentials.',
    distractors: [
      'Forward the live clickable malicious phishing attachment to all 5,000 employees as an example.',
      'Threaten immediate termination for anyone who admits clicking the link.',
      'Include technical Volatility memory offsets with zero instructions for staff.',
    ],
    rationale: 'Defanged screenshots/subject cues + **one-click Report Phish** instructions + **psychological safety ("if you clicked or approved MFA, call x5555 right now—thank you for fast reporting!")** slashes MTTD from days down to minutes!',
    wrongReasons: [
      'forwarding a live malicious link to 5,000 employees guarantees dozens more will click it!',
      'threatening termination guarantees employees who clicked will hide it while the attacker moves laterally.',
      'non-technical staff need clear behavioral actions, not memory forensics hex offsets.',
    ],
  },

  // ================= CYSA4.4 (10 items) =================
  {
    chapter: 4, topicId: 'CYSA4.4', practiceId: S5, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Tailor the **same** vulnerability & incident dataset to three distinct stakeholders: (1) **Board / C-Suite**, (2) **IT Infrastructure / DevOps**, and (3) **External Compliance Auditors**.',
    answer: 'Board = business/financial risk trend, SLA %, & investment asks; IT/DevOps = asset-grouped CVEs, exact patches, & verify steps; Auditors = control-mapped evidence, timestamps, scan parity, & signed Risk Exceptions.',
    distractors: [
      'Board = 500-page raw PCAP hex dump; IT/DevOps = high-level pie chart with no hostnames; Auditors = unverified Slack memes.',
      'Send identical unedited Nessus `.nessus` XML files to all three groups.',
      'Board = Python exploit scripts; IT/DevOps = SEC 10-K prose; Auditors = marketing slides.',
    ],
    rationale: 'Audience-appropriate communication matches abstraction to action: **Executives** govern risk appetite and budget; **Engineers** remediate concrete hosts and packages; **Auditors** verify traceable control operation, timestamps, hashes, and exception signatures against PCI/SOC2/ISO criteria.',
    wrongReasons: [
      'giving hex dumps to the Board and hostname-free pie charts to sysadmins paralyzes both audiences.',
      'raw `.nessus` XML is unreadable by executives and lacks control-mapping context for auditors.',
      'every deliverable is mismatched to the decisions its recipient must execute.',
    ],
  },
  {
    chapter: 4, topicId: 'CYSA4.4', practiceId: S5, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'A post-incident report lists `"Root Cause: Receptionist clicked a spoofed invoice link"` and stops there. Using the **5 Whys / Systemic Root-Cause Analysis (`RCA`)** method, why is stopping at `"human clicked"` inadequate, and what systemic root causes must be documented?',
    answer: 'Humans inevitably click lures; systemic RCA identifies **why technical guardrails failed** (`missing DMARC p=reject`, `phishable push MFA instead of FIDO2`, `unrestricted Word macro/PowerShell execution`, and `flat LAN SMB access`).',
    distractors: [
      'Systemic RCA should name and shame the receptionist in the public annual report.',
      'Technical controls can never reduce phishing impact once a user clicks.',
      'Root-cause analysis is only performed for hardware power-supply failures.',
    ],
    rationale: 'In resilient defense-in-depth engineering, **a single human click must never equal domain compromise**; 5-Whys systemic RCA uncovers every missing preventive and detective layer across email auth, macro/ASR policies, phishing-resistant MFA, least privilege, and East-West segmentation.',
    wrongReasons: [
      'blaming individuals suppresses incident reporting while leaving every systemic technical gap wide open for tomorrow\'s phish.',
      'DMARC, Attack Surface Reduction (`ASR`) macro blocks, FIDO2 MFA, and EDR isolation stop >99% of single-click chains.',
      'systemic RCA is a core pillar of NIST SP 800-61 Phase 4 cybersecurity incident reporting.',
    ],
  },
  {
    chapter: 4, topicId: 'CYSA4.4', practiceId: S5, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'When authoring the **Evidentiary & Timeline Section** of a formal DFIR Incident Report that could be subpoenaed in litigation or regulatory enforcement, which writing standard MUST the analyst follow?',
    answer: 'Stick strictly to **verifiable, UTC-timestamped facts** (`"At 19:22:10Z, PID 4412 on FIN-WS-14 wrote 38.4 KB to 198.51.100.77"`), clearly labeling analytic confidence and avoiding speculative opinions or blame.',
    distractors: [
      'Use colorful hyperbole (`"Our negligent firewall team left the barn door wide open!"`).',
      'State unverified guesses about foreign intelligence agencies as 100% proven facts.',
      'Omit UTC timestamps and SHA-256 hashes to make the story read faster.',
    ],
    rationale: 'Opposing counsel and regulators scrutinize every sentence of a forensic report; separating **observed artifacts (`host, UTC time, Event ID, hash`)** from **structured analytic assessments** (using calibrated estimative language) and **zero inflammatory legal conclusions** ("negligence") preserves credibility.',
    wrongReasons: [
      'editorializing `"negligence"` hands plaintiffs\' attorneys devastating legal admissions.',
      'overstating unverified nation-state attribution collapses under cross-examination.',
      'omitting UTC timestamps and cryptographic hashes strips the report of evidentiary value.',
    ],
  },
  {
    chapter: 4, topicId: 'CYSA4.4', practiceId: S5, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'What are the essential sections of a complete **Final Incident Response Report** at case closure?',
    answer: 'Executive Summary, Scope & Business Impact, Chronological UTC Attack Timeline (mapped to ATT&CK), Containment/Eradication/Recovery Actions Taken, Evidence & IOC Appendix, Systemic Root-Cause Analysis, and Prioritized Remediation Roadmap.',
    distractors: [
      'Only a list of raw IP addresses with no narrative, dates, or remediation plan.',
      'Employee salary tables and unredacted customer credit-card numbers.',
      'Marketing competitor comparisons and next year\'s holiday party menu.',
    ],
    rationale: 'A complete incident report serves executives (Executive Summary + Business Impact + Roadmap), engineers/SOC (ATT&CK Timeline + IOCs + Systemic RCA fixes), and Legal/Auditors (Containment/Recovery verification + Chain-of-Custody Evidence Summary).',
    wrongReasons: [
      'a bare IP list provides zero impact assessment, timeline causality, or systemic remediation.',
      'embedding raw PII/PANs inside incident reports creates secondary compliance exposure!',
      'non-security marketing content has no place in a DFIR closure report.',
    ],
  },
  {
    chapter: 4, topicId: 'CYSA4.4', practiceId: S5, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'A monthly Executive Vulnerability Dashboard shows a single headline gauge: **`Total Open Vulnerabilities: Down 12%`**. However, looking deeper, `600` Low informational banners were closed while **Internet-Facing Critical / CISA KEV vulnerabilities jumped from `0` up to `9`**! Why was the headline gauge misleading, and what visualization fixes it?',
    answer: 'Unweighted volume totals let trivial Low closures mask surging Critical/KEV risk; segment trendlines by **Severity + CISA KEV + Asset Exposure (`External vs Internal`)** and **SLA Aging**.',
    distractors: [
      'Keep only the `Down 12%` vanity metric so the Board stays happy.',
      'Multiply Critical vulnerabilities by `0` in executive charts.',
      'Remove trendlines completely and show only a static company logo.',
    ],
    rationale: 'Vanity volume totals treat one `CVSS 2.1` banner note identically to one `CVSS 9.8` CISA KEV RCE! Mature executive reporting breaks down **Risk-Weighted Exposure**, **KEV / Critical SLA Aging (`0–7d, 8–30d, >30d`)**, and **External Attack Surface** so rising high-severity danger jumps off the page.',
    wrongReasons: [
      'hiding 9 unpatched internet-facing KEVs behind vanity totals misleads Board fiduciary oversight.',
      'zeroing out Critical findings falsifies risk reporting.',
      'removing quantitative trends eliminates visibility into security posture.',
    ],
  },
  {
    chapter: 4, topicId: 'CYSA4.4', practiceId: S5, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'In Intelligence and Incident Reporting, analysts use **Words of Estimative Probability** (`Almost Certainly ~95-99%`, `Likely ~60-80%`, `Roughly Even Chance ~45-55%`, `Unlikely ~15-30%`) paired with **Source Reliability / Information Credibility (`Admiralty A1–F6` scale)**. Why is standardized confidence language vital?',
    answer: 'Prevents executives from misinterpreting an early low-confidence lead (`"possible exfiltration"`) as either `0%` safe or `100%` confirmed fact.',
    distractors: [
      'Replaces the need to collect forensic disk or SIEM evidence.',
      'Allows analysts to change CVSS Base math arbitrarily.',
      'Encrypts PDF reports using Admiralty cipher suites.',
    ],
    rationale: 'Without explicit probability/confidence scales, words like *"could"* or *"suggests"* mean `10%` to an engineer and `80%` to a lawyer! Standardized estimative phrasing + evidence basis (`High Confidence: corroborated across Sysmon, Zeek, and MFT`) aligns high-stakes Legal/Board decisions accurately.',
    wrongReasons: [
      'confidence ratings explicitly *depend* on the breadth and corroboration of collected forensic evidence.',
      'Admiralty `A1–F6` rates intelligence source reliability and credibility, not CVSS math.',
      'Admiralty codes are analytic evaluation tags rather than cryptographic ciphers.',
    ],
  },
  {
    chapter: 4, topicId: 'CYSA4.4', practiceId: S5, difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'During data-exfiltration scoping on a compromised file server where **NetFlow was NOT enabled**, proxy logs show `0` HTTP uploads, yet the attacker had `SSH (TCP 22)` egress open for 3 hours over a **`100 Mbps` (`megabits/sec`)** WAN circuit. How must the DFIR report state **worst-case theoretical upper-bound exfiltration** vs **confirmed artifact evidence**?',
    answer: 'Report factually: *"No NetFlow byte counters exist on TCP 22; `SRUM` / firewall session duration (`10,800s` on `100 Mbps` = theoretical ceiling `135 GB`) sets worst-case exposure, while `$UsnJrnl`/staging artifacts confirm `4.2 GB` archived in `C:\\Temp`."*',
    distractors: [
      'Report `"Zero bytes were exfiltrated"` because HTTP proxy logs were empty.',
      'Report `"1,080 GB was exfiltrated"` by forgetting to divide megabits by `8` bits/byte.',
      'Fabricate synthetic NetFlow records to fill the 3-hour telemetry gap.',
    ],
    rationale: 'Absence of evidence on HTTP is **not** evidence of absence when TCP 22 was open! Rigorous DFIR reporting distinguishes **telemetry gaps**, **physical link upper bounds** (`100 Mbps / 8 = 12.5 MB/s * 10,800s = 135,000 MB = 135 GB`), **`SRUM` host byte counters**, and **local archive staging artifacts (`4.2 GB`)** so Legal can assess exposure honestly.',
    wrongReasons: [
      'claiming zero exfiltration solely from HTTP proxy logs ignores the unmonitored 3-hour SSH tunnel!',
      '`100 megabits/sec * 10,800s = 1,080,000 megabits`, which equals **`135 GB`** (`divide by 8 bits/byte`), not `1,080 GB`!',
      'fabricating evidence is fraudulent and destroys forensic admissibility.',
    ],
    verify: () => (100 / 8) * (3 * 3600) / 1000 === 135,
  },
  {
    chapter: 4, topicId: 'CYSA4.4', practiceId: S5, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Why should technical vulnerability and penetration-test reports **redact or mask live cleartext passwords, session cookies, customer SSNs, and private keys** inside Proof-of-Concept (`PoC`) screenshots (`e.g.,AKIAIOSF****EXAMPLE`)?',
    answer: 'Prevents the security report itself from becoming a crown-jewel credential/PII trove if leaked from email, Jira, or auditor shares!',
    distractors: [
      'Masking `12` characters makes the vulnerability impossible for engineers to locate.',
      'Unredacted SSNs are required by PCI DSS inside Jira developer tickets.',
      'Screenshots cannot be saved in PDF format if characters are masked.',
    ],
    rationale: 'Penetration-test and DFIR reports get distributed across ticketing queues, executive folders, and audit portals; showing the first/last 2–4 characters + line number/hostname proves impact conclusively **without** proliferating live credentials or regulated PII/PANs.',
    wrongReasons: [
      'exact hostname, file path, line number, and partial key prefix identify the secret unambiguously for rotation.',
      'PCI DSS and privacy regulations strictly *prohibit* scattering unmasked PANs/SSNs into Jira tickets.',
      'redacted screenshots export to PDF normally.',
    ],
  },
  {
    chapter: 4, topicId: 'CYSA4.4', practiceId: S5, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'When tracking **Recurring Vulnerability Root Causes** across six monthly scan cycles, an analyst notices `78%` of all new High server findings appear on freshly provisioned VMs within 24 hours of launch because base templates are 14 months outdated! Which strategic recommendation delivers the highest leverage?',
    answer: 'Automate monthly **CI/CD Golden Image (`Packer`) rebuilds + pre-launch vulnerability gating** rather than chasing manual post-launch tickets on every new VM.',
    distractors: [
      'Hire ten contractors to manually patch every newly launched VM by hand forever.',
      'Delay scanning new VMs for sixty days so initial findings aren\'t recorded.',
      'Stop provisioning new virtual machines across all business units.',
    ],
    rationale: 'Trend & root-cause reporting shines by spotting **upstream pipeline defects**: baking latest patches + CIS hardening directly into monthly automated **Golden Images** eliminates `78%` of recurring ticket volume at the source before VMs ever boot!',
    wrongReasons: [
      'manual post-boot patching leaves every new VM vulnerable during its initial window and scales linearly in toil.',
      'delaying scans for 60 days leaves newly launched servers exposed to attackers for two months!',
      'freezing VM provisioning halts business delivery unnecessarily.',
    ],
  },
  {
    chapter: 4, topicId: 'CYSA4.4', practiceId: S5, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Which visual chart type in an executive security report best communicates **(1) vulnerability remediation velocity over 12 months by severity** versus **(2) cross-domain control maturity against NIST CSF 2.0 target profiles**?',
    answer: '(1) Stacked area / multi-line time-series trend chart (with SLA burn-down); (2) Radar (`spider`) or grouped target-vs-current bar chart across the 6 CSF functions.',
    distractors: [
      '(1) 3D exploding pie chart of 400 hostnames; (2) Unsorted raw CSV text dump.',
      '(1) Single unlabelled speedometer needle; (2) Packet hex dump.',
      'Pie charts for multi-period time trends and pie charts for gap comparisons.',
    ],
    rationale: '**Time-series line / stacked area / burn-down charts** clearly show velocity and backlog trajectory across 12 monthly intervals, while **Radar (`spider`)** or **paired Current-vs-Target bar charts** visually highlight maturity gaps across `Govern, Identify, Protect, Detect, Respond, Recover`.',
    wrongReasons: [
      '400-slice 3D pie charts are unreadable visual clutter and cannot represent 12-month time trends.',
      'unlabelled gauges and hex dumps convey zero multi-domain maturity or historical velocity.',
      'pie charts show static single-point proportions (`summing to 100%`), never multi-month trajectories.',
    ],
  },

  // ================= CYSA4.5 (10 items) =================
  {
    chapter: 4, topicId: 'CYSA4.5', practiceId: S5, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Trace a single intrusion\'s UTC timestamps:\n- `T0` (Initial Phishing Compromise): `Nov 10, 08:00Z`\n- `T1` (SIEM Alert Triggered): `Nov 10, 11:30Z`\n- `T2` (SOC Analyst Acknowledges & Starts Triage): `Nov 10, 11:45Z`\n- `T3` (Host Contained & Service Recovered): `Nov 10, 13:15Z`\nCompute this incident\'s **Time-to-Detect (`TTD`)**, **Time-to-Acknowledge (`TTA`)**, and **Time-to-Respond/Recover (`TTR`, measured from alert `T1` -> `T3`)** in minutes.',
    answer: '`TTD = 210 minutes` (`3.5h`), `TTA = 15 minutes`, and `TTR = 105 minutes` (`1h 45m`; total compromise-to-recovery = `315 min`).',
    distractors: [
      '`TTD = 15 minutes`, `TTA = 210 minutes`, and `TTR = 315 minutes`.',
      '`TTD = 90 minutes`, `TTA = 30 minutes`, and `TTR = 60 minutes`.',
      '`TTD = 315 minutes`, `TTA = 105 minutes`, and `TTR = 15 minutes`.',
    ],
    rationale: '`T0 -> T1` (`08:00Z -> 11:30Z`) = **`210 min` (`TTD`)**; `T1 -> T2` (`11:30Z -> 11:45Z`) = **`15 min` (`TTA`)**; `T1 -> T3` (`11:30Z -> 13:15Z`) = **`105 min` (`TTR`)**, summing `210 + 105 = 315 min` (`5h 15m`) end-to-end.',
    wrongReasons: [
      'this swaps `TTD` (`210m`) and `TTA` (`15m`) and conflates total end-to-end duration (`315m`) with post-detection `TTR` (`105m`).',
      'none of `90`, `30`, or `60` match the stated UTC timestamps.',
      '`315 min` is `T0 -> T3` total lifecycle rather than `T0 -> T1` detection.',
    ],
    verify: () => (3.5 * 60 === 210) && 15 === 15 && (1.75 * 60 === 105) && (210 + 105 === 315),
  },
  {
    chapter: 4, topicId: 'CYSA4.5', practiceId: S5, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Over Q3, a SOC handled `5` confirmed intrusions with **Time-to-Detect (`TTD`)** values of **`25, 40, 35, 50, and 1,850 minutes`** (Incident #5 was a stealthy supply-chain implant caught during a hunt after ~`30.8 hours`). Compute both **Mean Time to Detect (`MTTD`)** and **Median TTD**—and explain why reporting *both* prevents metric distortion!',
    answer: '`MTTD = 400 minutes` and `Median TTD = 40 minutes`; a single long-dwell outlier skews the arithmetic mean 10x higher than typical SOC detection speed.',
    distractors: [
      '`MTTD = 40 minutes` and `Median TTD = 400 minutes`.',
      '`MTTD = 370 minutes` and `Median TTD = 50 minutes`.',
      '`MTTD = 2,000 minutes` and `Median TTD = 35 minutes`.',
    ],
    rationale: 'Sorted values `[25, 35, 40, 50, 1850]`: arithmetic **`MTTD = (25 + 35 + 40 + 50 + 1850) / 5 = 2000 / 5 = 400 minutes`**, whereas **`Median TTD = 40 minutes`** (middle value)! Reporting both Mean and Median (`+ P90`) shows typical operational velocity (`40m`) *without* hiding extreme long-dwell tail risk (`1,850m`).',
    wrongReasons: [
      'this swaps the Mean (`400 min`) and Median (`40 min`).',
      '`2000 / 5` equals `400`, not `370`, and the 3rd of 5 sorted items `[25, 35, 40, 50, 1850]` is `40`, not `50`.',
      '`2,000` is the sum before dividing by `5` incidents.',
    ],
    verify: () => {
      const arr = [25, 40, 35, 50, 1850].sort((a, b) => a - b);
      const mean = arr.reduce((s, x) => s + x, 0) / arr.length;
      const median = arr[2];
      return mean === 400 && median === 40;
    },
  },
  {
    chapter: 4, topicId: 'CYSA4.5', practiceId: S5, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'What does **Adversary Dwell Time** measure, and why has global median ransomware dwell time shrinking from `~60+ days` down to `~5–10 days` forced major changes in SOC architecture?',
    answer: 'Dwell Time measures how long an attacker operates undetected inside the victim network (`Compromise -> Detection`); compressed `5-day` breakouts require **automated EDR/SOAR containment and continuous hunting** rather than monthly log reviews.',
    distractors: [
      'Dwell Time measures how many seconds a user lingers on the corporate login webpage.',
      'Longer 200-day Adversary Dwell Time proves the SOC is performing better.',
      'Shrinking attacker breakout times mean organizations can switch from real-time EDR to quarterly batch scans.',
    ],
    rationale: '**Dwell Time** quantifies the attacker\'s silent window to harvest credentials, poison backups, and stage exfiltration; when modern affiliates move from initial phishing/VPN exploit to domain-wide ransomware in **hours or days**, manual weekly log reviews are far too slow—demanding real-time TTP detections and sub-hour MTTR.',
    wrongReasons: [
      'marketing web bounce/session metrics are unrelated to cybersecurity Adversary Dwell Time.',
      '*shorter* Dwell Time (`minutes/hours` instead of months) is the goal—200 days means 200 days of undetected compromise!',
      'faster attacker breakout times demand *faster* real-time automation, never slower quarterly checks.',
    ],
  },
  {
    chapter: 4, topicId: 'CYSA4.5', practiceId: S5, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'A SOC fires `1,200` SIEM alerts per week, of which `1,140` are closed as **False Positives**, `48` are **Benign True Positives** (authorized admin/pen-test activity), and `12` are **Malicious True Positives**. With `6` Tier-1 analysts spending `15 minutes` (`0.25 hr`) per alert, how many analyst hours per week are wasted solely on the `1,140` False Positives—and what human risk does a `95%` FP rate create?',
    answer: '`285 analyst-hours/week` (`47.5 hrs/analyst`!) wasted on FPs, driving severe **alert fatigue** where analysts reflexively bulk-close real intrusions.',
    distractors: [
      '`47.5 total hours/week` across the whole team (`8 hours/analyst`), improving alertness.',
      '`15 hours/week` wasted on FPs, proving rules need zero tuning.',
      '`1,200 hours/week` wasted on the `12` Malicious True Positives.',
    ],
    rationale: '`1,140 FPs * 0.25 hr/alert = 285 analyst-hours/week` (`95.0%` false-positive rate: `1140 / 1200 = 0.95`), consuming more than six full-time 40-hour workweeks in pure noise! **Alert fatigue / desensitization** is one of the top root causes of missed breaches when real attacks hide inside noisy queues.',
    wrongReasons: [
      '`285 hours` is the team total (`47.5 hours *per* analyst`), over 100% of a standard 40-hour shift!',
      '`15` was the per-alert *minute* duration, not weekly team hours.',
      '`12 * 0.25 = 3 hours` was spent on real malicious alerts vs `285 hours` on false positives.',
    ],
    verify: () => 1140 * 0.25 === 285 && 1140 / 1200 === 0.95,
  },
  {
    chapter: 4, topicId: 'CYSA4.5', practiceId: S5, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'A vulnerability manager reports **`99.2%` Critical Patch Compliance** (`496 / 500` scanned servers patched within 7 days). However, an EASM + cloud inventory audit reveals the enterprise actually runs **`800` production servers** (`300` AWS/Azure VMs were never added to the scanner!). What is the **true enterprise-wide verified Critical compliance floor** (`496 / 800`)?',
    answer: 'At most **`62.0%` verified across all `800` production servers** (`37.5%` of the fleet is completely unscanned!).',
    distractors: [
      'Still `99.2%` because unscanned cloud servers are immune to CVEs.',
      '`100.0%` once the 4 unpatched servers are rebooted.',
      '`38.0%` verified across the 500 scanned servers.',
    ],
    rationale: 'Compliance metrics are meaningless without **Denominator / Scan Coverage % (`500 / 800 = 62.5%` coverage)**: `496` verified-clean hosts out of `800` real production hosts proves only **`62.0%`** (`496 / 800`) of the fleet is verified clean while `300` unmonitored cloud VMs (`37.5%`) sit dark!',
    wrongReasons: [
      'unscanned cloud VMs suffer identical or worse CVE exposure than scanned servers.',
      'patching the 4 known hosts still leaves `300 / 800` (`37.5%`) unassessed (`max 62.5%` verified).',
      'within the 500 scanned servers compliance was `99.2%`, while `496 / 800` equals `62.0%` fleet-wide.',
    ],
    verify: () => (496 / 800) * 100 === 62 && (500 / 800) * 100 === 62.5,
  },
  {
    chapter: 4, topicId: 'CYSA4.5', practiceId: S5, difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Leadership sets a new SOC incentive bonus tied **exclusively** to `"Highest Number of Tickets Closed per Analyst per Hour"` and `"Lowest Average Ticket Open Duration"`. Predict the unintended perverse behavior (**Goodhart\'s Law**) and design a balanced metric set instead.',
    answer: 'Analysts cherry-pick trivial false positives and prematurely close complex stealthy intrusions without deep scoping; balance speed (`MTTA/MTTR`) with **Quality QA audits, Reopen Rate, Alert Precision, and Purple-Team Detection Coverage %**.',
    distractors: [
      'Ticket-count bonuses guarantee 100% of APT rootkits are thoroughly forensically imaged.',
      'Replace all metrics with `"Highest SIEM Daily Storage Terabytes"` so noisy debug logs win bonuses.',
      'Eliminate all SOC metrics so leadership has zero operational visibility.',
    ],
    rationale: 'By **Goodhart\'s Law** (*"when a measure becomes a target, it ceases to be a good measure"*), rewarding raw ticket closure velocity punishes the analyst who spends 2 hours uncovering a Domain Controller DCSync attack! Pairing velocity (`MTTA`, `MTTR`) with **Peer Escalation Accuracy**, **False-Negative / Purple-Team Catch Rate**, and **Incident Reopen Rate (`0%` target)** aligns incentives with real security outcomes.',
    wrongReasons: [
      'forensic imaging takes time—raw tickets-per-hour bonuses actively *discourage* deep investigation.',
      'rewarding raw log storage bloat wastes millions in SIEM licensing on useless debug noise.',
      'mature SOCs fix *bad* metrics with balanced quality + speed KPIs rather than flying blind.',
    ],
  },
  {
    chapter: 4, topicId: 'CYSA4.5', practiceId: S5, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'How do **Purple Team exercises** measure and improve SOC **MITRE ATT&CK Detection Coverage %** quantitatively?',
    answer: 'Red Team emulates specific scoped ATT&CK techniques (`e.g., 40 adversary TTPs`) transparently alongside Blue Team, measuring `% Logged`, `% Alerted`, and `% Prevented`—and fixing gaps in real time.',
    distractors: [
      'Purple Teams only review paper policies without running a single command or log query.',
      'Red Team hides findings for six months without ever telling Blue Team which SIEM rules failed.',
      'Purple Teams test building fire sprinklers rather than SIEM/EDR telemetry.',
    ],
    rationale: 'Collaborative **Purple Teaming** (`Atomic Red Team` / `Caldera` / adversary emulation) tests concrete ATT&CK sub-techniques against live telemetry pipelines—for instance, raising `% Alerted` from `22/40 (55%)` to `37/40 (92.5%)` in one week by fixing missing Sysmon configs and tuning Sigma rules on the spot.',
    wrongReasons: [
      'paper-only reviews are tabletop/audit exercises; Purple Teaming executes real/emulated TTP commands against live sensors.',
      'adversarial secrecy with zero collaborative tuning is traditional blind Red Teaming rather than Purple Teaming.',
      'physical fire suppression is facilities safety rather than ATT&CK detection engineering.',
    ],
    verify: () => Math.abs((37 / 40) * 100 - 92.5) < 1e-9 && Math.abs((22 / 40) * 100 - 55) < 1e-9,
  },
  {
    chapter: 4, topicId: 'CYSA4.5', practiceId: S5, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Calculate **Mean Time Between Failures (`MTBF`)**, **Mean Time To Repair (`MTTR`)**, and resulting **Operational Availability (`A = MTBF / [MTBF + MTTR]`)** for a mission-critical SIEM cluster that ran `1,995 hours` across `5` outage cycles totaling `5 hours` of repair (`average MTBF = 399 hours`, `average MTTR = 1 hour`).',
    answer: 'Operational Availability = **`99.75%`** (`399 / [399 + 1] = 399 / 400`).',
    distractors: [
      'Operational Availability = **`95.00%`** (`subtracting 5 hours as 5%`).',
      'Operational Availability = **`99.99%`** (`four nines`).',
      'Operational Availability = **`97.50%`** (`tenfold error`).',
    ],
    rationale: 'Availability `A = MTBF / (MTBF + MTTR) = 399 / (399 + 1) = 399 / 400 = 0.9975` = **`99.75%`** (`equivalently 1,995 uptime hours / 2,000 total elapsed hours = 99.75%`).',
    wrongReasons: [
      '`5` outage hours out of `2,000` total hours is `0.25%` downtime (`99.75%` uptime), not `5.00%`.',
      '`99.99%` over `2,000` hours allows at most `0.2 hours` (`12 minutes`) of downtime, not `5 hours`.',
      '`399 / 400` equals `0.9975` (`99.75%`), not `0.975` (`97.50%`).',
    ],
    verify: () => 399 / (399 + 1) === 0.9975 && 1995 / 2000 === 0.9975,
  },
  {
    chapter: 4, topicId: 'CYSA4.5', practiceId: S5, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Phishing simulation + real-campaign metrics over 3 quarters show:\n- Q1: `14.0%` click rate, `6.0%` report-phish rate\n- Q2: `7.5%` click rate, `24.0%` report-phish rate\n- Q3: `3.2%` click rate, `48.0%` report-phish rate (`first user report arriving in 2.4 minutes`!)\nWhy is the rising **Report-Phish Rate + Time-to-First-Report (`2.4m`)** just as valuable to the SOC as the falling click rate?',
    answer: 'Even at a `3.2%` click rate across `5,000` staff (`160` clicks!), a `2.4-minute` human phish report triggers automated SOAR URL/mailbox purge across all remaining inboxes BEFORE most users open the lure!',
    distractors: [
      'Once click rate drops below `5%`, email gateways and MFA can be turned off.',
      'User phish reports slow down SIEM indexing and should be discouraged.',
      '`3.2%` of `5,000` employees equals `0` clicks.',
    ],
    rationale: '`3.2% * 5,000 = 160` potential clickers in a large enterprise! Turning employees into a fast sensor network (`48%` reporting, first report in `2.4 minutes`) lets SOAR pull malicious links/attachments out of `4,800+` unread mailboxes (`ZAP / auto-remediation`) within minutes.',
    wrongReasons: [
      '`160` clicks per campaign would be catastrophic without MFA, SEG, and EDR defense in depth!',
      'high-signal user phish reports paired with SOAR clustering dramatically accelerate campaign containment.',
      '`0.032 * 5000 = 160` employees, not zero.',
    ],
    verify: () => 0.032 * 5000 === 160,
  },
  {
    chapter: 4, topicId: 'CYSA4.5', practiceId: S5, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'A SOC tracks **Mean Time to Remediate (`MTTRem`)** across vulnerability severities: `Critical = 4.8 days` (`SLA 7d`), `High = 21.0 days` (`SLA 30d`), and `CISA KEV = 18 hours` (`SLA 48h`), while **Vulnerability Recurrence Rate** (same CVE reappearing within 60 days due to unpatched golden images or rollbacks) sits at **`22%`**. What operational defect does the `22%` Recurrence Rate pinpoint?',
    answer: 'Teams patch live running hosts fast enough to meet initial SLAs, but fail to update **upstream golden images, Auto Scaling AMIs, or DR templates**—reintroducing closed CVEs upon scale-out or failover!',
    distractors: [
      '`22%` recurrence proves the vulnerability scanner\'s clock is running backward.',
      'Meeting initial 7-day SLAs guarantees zero recurrence is possible.',
      'Recurrence Rate measures employee turnover inside the SOC.',
    ],
    rationale: 'Tracking **Vulnerability Recurrence / Reopen Rate** catches "patch-and-regress" anti-patterns—where Ops patches live instances via SSH/WSUS to close tickets in `4.8 days`, yet forgets to bake those fixes into **Packer Golden AMIs, Docker base images, or DR standby snapshots**, causing 1 in 5 closed CVEs to come right back!',
    wrongReasons: [
      'scanner clocks do not reinstall old unpatched packages onto newly scaled servers.',
      'fast runtime patching frequently regresses whenever immutable/auto-scaled templates stay stale.',
      'Vulnerability Recurrence Rate tracks reopened host+CVE pairs, not HR attrition.',
    ],
  },
];

module.exports = { CYSA_ITEMS_D4 };
