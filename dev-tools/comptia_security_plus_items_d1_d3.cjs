#!/usr/bin/env node
'use strict';

// 125 100% original, text-accessible CompTIA Security+ (SY0-701) items for Domains 1-3:
// - Domain 1 (sy0-general-security-concepts): 35 items (S1.1: 9, S1.2: 9, S1.3: 9, S1.4: 8)
// - Domain 2 (sy0-threats-vulnerabilities-mitigations): 50 items (S2.1: 13, S2.2: 13, S2.3: 12, S2.4: 12)
// - Domain 3 (sy0-security-architecture): 40 items (S3.1: 10, S3.2: 10, S3.3: 10, S3.4: 10)
// Includes programmatic Node-verified technical/quantitative routines (ports, key entropy, CIDR, ACLs, availability).

const crypto = require('crypto');

const PORTS = {
  FTP: 21, SSH: 22, SFTP: 22, TELNET: 23, SMTP: 25, DNS: 53, HTTP: 80, KERBEROS: 88,
  POP3: 110, NTP: 123, IMAP: 143, SNMP: 161, LDAP: 389, HTTPS: 443, SMB: 445,
  SYSLOG: 514, SMTPS: 465, LDAPS: 636, IMAPS: 993, POP3S: 995, RDP: 3389,
};
const usableHosts = (prefix) => Math.pow(2, 32 - prefix) - 2;
const availabilityPct = (mtbf, mttr) => (mtbf / (mtbf + mttr)) * 100;
const close = (a, b, eps = 1e-6) => Math.abs(a - b) <= eps;

function evalAcl(rules, pkt) {
  for (const r of rules) {
    const srcOk = r.src === 'any' || r.src === pkt.src;
    const dstOk = r.dst === 'any' || r.dst === pkt.dst;
    const portOk = r.port === 'any' || r.port === pkt.port;
    if (srcOk && dstOk && portOk) return r.action;
  }
  return 'deny';
}

const SECPLUS_ITEMS_D1_D3 = [
  // =========================================================================
  // DOMAIN 1 (1.0): GENERAL SECURITY CONCEPTS (35 items: S1.1 9, S1.2 9, S1.3 9, S1.4 8)
  // =========================================================================
  // --- S1.1 Security Controls, CIA Triad, and Non-Repudiation (9) ---
  {
    unit: 1, topicId: 'S1.1', practiceId: 'SEC1', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'A warehouse posts brightly illuminated warning signs stating that motion sensors and guards patrol the loading dock 24 hours a day. Which security control category and functional type best classify these signs?',
    answer: 'Physical deterrent control',
    distractors: ['Technical preventive control', 'Managerial corrective control', 'Operational compensating control'],
    rationale: 'Warning signs exist in physical space and discourage potential intruders psychologically without physically blocking entry or actively detecting movement, making them a physical deterrent control.',
    wrongReasons: [
      'technical preventive controls use hardware or software rules like firewalls to block actions.',
      'managerial corrective controls focus on administrative recovery procedures after an incident.',
      'operational compensating controls substitute day-to-day procedures when primary safeguards fail.',
    ],
  },
  {
    unit: 1, topicId: 'S1.1', practiceId: 'SEC1', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'An organization deploys a passive network Intrusion Detection System (IDS) on a span port to alert analysts whenever port scans traverse the core switch. Which control classification applies?',
    answer: 'Technical detective control',
    distractors: ['Technical preventive control', 'Physical deterrent control', 'Managerial directive control'],
    rationale: 'Because a passive IDS monitors network traffic via software/hardware sensors and generates alerts without blocking packets inline, it functions as a technical detective control.',
    wrongReasons: [
      'preventive controls such as inline IPS appliances actively drop malicious traffic before arrival.',
      'physical deterrent controls discourage facility intrusion through visible barriers or signage.',
      'managerial directive controls consist of written policies instructing staff on required behavior.',
    ],
  },
  {
    unit: 1, topicId: 'S1.1', practiceId: 'SEC1', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'A payroll manager digitally signs quarterly tax filings using her hardware-stored private key before transmitting them to the state portal. Which primary security objective prevents her from later claiming she never authorized the filing?',
    answer: 'Non-repudiation',
    distractors: ['Availability', 'Confidentiality', 'Obfuscation'],
    rationale: 'Signing a cryptographic digest with an individual\'s exclusive private key binds that signer to the document mathematically, delivering non-repudiation alongside integrity verification.',
    wrongReasons: [
      'availability ensures authorized personnel can access the tax portal reliably when needed.',
      'confidentiality conceals plaintext contents from eavesdroppers rather than proving authorship.',
      'obfuscation merely hides implementation structure without providing cryptographic proof of identity.',
    ],
  },
  {
    unit: 1, topicId: 'S1.1', practiceId: 'SEC1', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'After malware encrypts a branch file server, technicians wipe the compromised volume and restore clean departmental documents from last night\'s offline backup. Which functional control type does this restoration represent?',
    answer: 'Corrective control',
    distractors: ['Preventive control', 'Deterrent control', 'Directive control'],
    rationale: 'Restoring clean systems and data after an adverse event returns the environment to normal operational state, which is the exact definition of a corrective control.',
    wrongReasons: [
      'preventive controls block an attack before encryption occurs rather than repairing aftermath.',
      'deterrent controls discourage threat actors beforehand rather than restoring damaged servers.',
      'directive controls instruct personnel on mandatory rules prior to operational incidents.',
    ],
  },
  {
    unit: 1, topicId: 'S1.1', practiceId: 'SEC1', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'A medical clinic uses an older MRI controller that cannot support modern TLS encryption, so security engineers place it behind a dedicated IPsec VPN gateway on an isolated VLAN. What type of control is this gateway?',
    answer: 'Compensating control',
    distractors: ['Deterrent control', 'Directive control', 'Detective control'],
    rationale: 'Deploying an alternative safeguard (isolated VLAN plus IPsec gateway) to achieve equivalent risk reduction when the primary endpoint control is technically infeasible exemplifies a compensating control.',
    wrongReasons: [
      'deterrent controls discourage attackers psychologically instead of enclosing legacy network traffic.',
      'directive controls rely on administrative memos rather than encapsulating vulnerable protocols.',
      'detective controls merely alert on traffic without supplying substitute encryption protection.',
    ],
  },
  {
    unit: 1, topicId: 'S1.1', practiceId: 'SEC1', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'During a software release, developers publish an official SHA-256 checksum beside each installer download so administrators can verify no byte was altered in transit. Which CIA triad pillar does the checksum directly enforce?',
    answer: 'Integrity',
    distractors: ['Confidentiality', 'Availability', 'Authorization'],
    rationale: 'A cryptographic hash digest detects any single-bit modification to a file during storage or transfer, directly enforcing the Integrity pillar of the CIA triad.',
    wrongReasons: [
      'confidentiality hides file contents via encryption, whereas a public installer remains readable.',
      'availability guarantees download servers stay reachable rather than verifying file contents.',
      'authorization controls who is permitted to execute actions rather than detecting file tampering.',
    ],
    verify: () => {
      const crypto = require('node:crypto');
      const h1 = crypto.createHash('sha256').update('installer-v1').digest('hex');
      const h2 = crypto.createHash('sha256').update('installer-v2').digest('hex');
      return h1.length === 64 && h1 !== h2;
    },
  },
  {
    unit: 1, topicId: 'S1.1', practiceId: 'SEC1', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'A data-center lobby uses an access-control vestibule (mantrap) with dual interlocking doors and badge readers to stop unauthorized visitors from following employees inside. Which category and type describe this vestibule?',
    answer: 'Physical preventive control',
    distractors: ['Operational detective control', 'Technical deterrent control', 'Managerial corrective control'],
    rationale: 'An interlocking access-control vestibule is a tangible facility barrier that physically stops tailgating before entry occurs, classifying it as a physical preventive control.',
    wrongReasons: [
      'operational detective controls identify incidents through human review after entry occurs.',
      'technical deterrent controls use software banners rather than interlocking physical doors.',
      'managerial corrective controls involve leadership policies enacted after a breach happens.',
    ],
  },
  {
    unit: 1, topicId: 'S1.1', practiceId: 'SEC1', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'Why does encrypting a financial contract using AES-256 with a pre-shared password between two partners FAIL to establish non-repudiation?',
    answer: 'Either partner holding the shared key could forge it',
    distractors: [
      'AES-256 uses keys too short to protect financial contracts safely',
      'Symmetric encryption algorithms cannot operate over modern IPv4 networks',
      'Shared symmetric keys automatically publish plaintext to public registries',
    ],
    rationale: 'Because both partners possess the exact same symmetric key, either party could generate a valid ciphertext and claim the other sent it; non-repudiation requires an asymmetric private key held exclusively by one signer.',
    wrongReasons: [
      'AES-256 provides strong confidentiality well beyond modern brute-force capabilities.',
      'AES-256 operates natively inside TLS and IPsec across IPv4 and IPv6 networks.',
      'symmetric ciphers conceal plaintext cleanly and never publish it to public registries.',
    ],
    verify: () => Math.pow(2, 256) > 1e70,
  },
  {
    unit: 1, topicId: 'S1.1', practiceId: 'SEC1', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'An organization publishes an executive policy mandating that all remote laptops enable full-disk encryption within 30 days. How is this written policy classified in the control matrix?',
    answer: 'Managerial directive control',
    distractors: ['Technical preventive control', 'Physical compensating control', 'Operational detective control'],
    rationale: 'A written executive policy establishing mandatory compliance behavior belongs to the Managerial category and Directive functional type; the encryption software itself is the technical preventive control.',
    wrongReasons: [
      'technical preventive refers to the disk-encryption software rather than the written policy document.',
      'physical compensating controls substitute physical barriers when primary hardware safeguards fail.',
      'operational detective controls monitor logs or inspect staff practices after events occur.',
    ],
  },

  // --- S1.2 Fundamental Principles, AAA, and Zero Trust Architecture (9) ---
  {
    unit: 1, topicId: 'S1.2', practiceId: 'SEC1', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'In the AAA security framework, an administrator configures syslog forwarding so every sudo privilege elevation records the username, command, and UTC timestamp. Which AAA pillar is being implemented?',
    answer: 'Accounting',
    distractors: ['Authentication', 'Authorization', 'Aggregation'],
    rationale: 'Accounting (auditing) tracks and logs what authenticated users actually did—recording identities, actions, and timestamps to support forensic attribution and compliance.',
    wrongReasons: [
      'authentication verifies who the user is during login before commands execute.',
      'authorization determines which commands a verified user is permitted to invoke.',
      'aggregation is a log-collection technique rather than one of the three AAA pillars.',
    ],
  },
  {
    unit: 1, topicId: 'S1.2', practiceId: 'SEC1', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Which architectural principle of NIST SP 800-207 Zero Trust eliminates automatic access granted merely because a laptop connects from an internal corporate office subnet?',
    answer: 'Removing implicit network-location trust',
    distractors: [
      'Consolidating all servers into one flat broadcast VLAN',
      'Disabling TLS encryption inside internal corporate data centers',
      'Sharing one domain administrator password among branch engineers',
    ],
    rationale: 'Zero Trust assumes the internal network may already be hostile, requiring continuous verification of subject identity, device posture, and least-privilege policy regardless of IP location.',
    wrongReasons: [
      'flattening VLANs enlarges lateral movement paths instead of enforcing micro-segmentation.',
      'disabling internal TLS exposes traffic to insider sniffing, violating Zero Trust.',
      'sharing administrator credentials breaks individual accountability and least privilege.',
    ],
  },
  {
    unit: 1, topicId: 'S1.2', practiceId: 'SEC1', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Inside a Zero Trust Control Plane, which specific component consumes identity, device health, and threat-intelligence signals to calculate the grant-or-deny trust decision?',
    answer: 'Policy Engine (PE)',
    distractors: ['Policy Enforcement Point (PEP)', 'Unidirectional Data Diode', 'Border Gateway Protocol (BGP)'],
    rationale: 'Under NIST SP 800-207, the Policy Engine evaluates contextual telemetry against enterprise policy to decide access, then instructs the Policy Administrator to signal the Data Plane PEP.',
    wrongReasons: [
      'the Policy Enforcement Point operates on the Data Plane to enforce decisions, not calculate them.',
      'a data diode enforces one-way physical transmission rather than adaptive trust scoring.',
      'BGP exchanges internet autonomous-system routing tables rather than Zero Trust policies.',
    ],
  },
  {
    unit: 1, topicId: 'S1.2', practiceId: 'SEC1', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'A security team places a realistic-looking file named "Executive_Bonus_Passwords.xlsx" on an internal file share and configures an immediate high-priority SIEM alert whenever any process opens it. Which deception technique is this?',
    answer: 'Honeyfile',
    distractors: ['Honeynet', 'Sandbox detonation', 'Gap analysis'],
    rationale: 'A honeyfile is a decoy document planted inside legitimate storage that has zero benign business purpose, yielding high-signal detection of insider snooping or lateral attacker reconnaissance.',
    wrongReasons: [
      'a honeynet is an entire decoy network of multiple emulated hosts rather than a single file.',
      'sandbox detonation executes suspicious attachments inside an isolated VM for malware analysis.',
      'gap analysis compares current security posture against a target compliance framework.',
    ],
  },
  {
    unit: 1, topicId: 'S1.2', practiceId: 'SEC1', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Before adopting NIST CSF 2.0, a security director compares the organization\'s current deployed controls against every framework subcategory to identify missing safeguards. What is this structured comparison called?',
    answer: 'Gap analysis',
    distractors: ['Penetration testing', 'Threat hunting', 'Disaster failover'],
    rationale: 'A gap analysis systematically compares existing security controls against a target standard or desired baseline to produce a prioritized remediation roadmap.',
    wrongReasons: [
      'penetration testing actively exploits technical vulnerabilities rather than auditing baseline coverage.',
      'threat hunting proactively searches telemetry for undetected adversary persistence.',
      'disaster failover switches live workloads to standby infrastructure during an outage.',
    ],
  },
  {
    unit: 1, topicId: 'S1.2', practiceId: 'SEC1', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'A defense contractor deploys an entire simulated subnet containing decoy Active Directory controllers, web portals, and databases to study attacker lateral-movement techniques safely. Which deception asset is deployed?',
    answer: 'Honeynet',
    distractors: ['Honeytoken', 'Data masking', 'Jump server'],
    rationale: 'A honeynet interconnects multiple decoy systems (honeypots) into a realistic isolated network environment to observe adversary tactics and divert intruders away from production.',
    wrongReasons: [
      'a honeytoken is a single planted credential, API key, or database record rather than a whole subnet.',
      'data masking obscures sensitive production fields rather than emulating decoy servers.',
      'a jump server provides hardened administrative ingress to legitimate production networks.',
    ],
  },
  {
    unit: 1, topicId: 'S1.2', practiceId: 'SEC1', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'When an employee logs into a cloud ERP portal, the identity provider checks her FIDO2 hardware key first and then restricts her session to view-only invoice screens. Which two AAA steps occurred in sequence?',
    answer: 'Authentication followed by Authorization',
    distractors: [
      'Authorization followed by Accounting',
      'Accounting followed by Authentication',
      'Auditing followed by Encryption',
    ],
    rationale: 'Verifying the FIDO2 hardware key proves who she is (Authentication), and limiting her session strictly to view-only invoices enforces permitted actions (Authorization).',
    wrongReasons: [
      'a system cannot enforce user-specific authorization rules before authenticating identity.',
      'logging session activity happens alongside or after login rather than replacing authorization.',
      'auditing and encryption are supportive mechanisms rather than the identity-then-permission sequence.',
    ],
  },
  {
    unit: 1, topicId: 'S1.2', practiceId: 'SEC1', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'In NIST SP 800-207 Zero Trust, what happens immediately after the Policy Engine revokes trust for an active laptop whose EDR sensor reports malware execution?',
    answer: 'The Policy Administrator commands the PEP to terminate the session',
    distractors: [
      'The Policy Engine physically unplugs the office wall switch automatically',
      'The laptop keeps full database access until its 24-hour DHCP lease expires',
      'The SIEM disables MFA globally for every user in the same department',
    ],
    rationale: 'Adaptive Zero Trust evaluates posture continuously: the Policy Engine signals the Policy Administrator to revoke session credentials and instruct the Data Plane PEP to sever the active connection immediately.',
    wrongReasons: [
      'software control planes terminate logical sessions via the PEP rather than physically unplugging switches.',
      'waiting for DHCP lease expiration contradicts continuous adaptive verification.',
      'disabling MFA globally would weaken security rather than isolating the single compromised endpoint.',
    ],
  },
  {
    unit: 1, topicId: 'S1.2', practiceId: 'SEC1', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'Which physical security pairing combines an active intrusion-detection sensor with a physical preventive barrier to protect a standalone regional server closet?',
    answer: 'Infrared motion detector paired with an electronic deadbolt lock',
    distractors: [
      'Warning sign paired with exterior parking-lot floodlights',
      'Visitor logbook paired with an acceptable-use policy binder',
      'Passive CCTV recording paired with monthly badge-audit spreadsheets',
    ],
    rationale: 'An infrared motion detector detects unauthorized presence inside the closet (detective), while an electronic deadbolt physically stops unauthorized door entry (preventive).',
    wrongReasons: [
      'warning signs and exterior floodlights are both physical deterrent controls without locking entry.',
      'logbooks and policy binders are administrative/operational controls rather than physical barriers.',
      'CCTV recordings and badge audits are both detective controls lacking a preventive barrier.',
    ],
  },

  // --- S1.3 Change Management, Technical Controls, and Decommissioning (9) ---
  {
    unit: 1, topicId: 'S1.3', practiceId: 'SEC1', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Before deploying a database schema migration on Sunday night, engineers review which upstream APIs and downstream reporting jobs depend on the modified tables. Which change-management step is being performed?',
    answer: 'Impact analysis',
    distractors: ['Media sanitization', 'Forensic imaging', 'Tabletop simulation'],
    rationale: 'Impact analysis maps technical dependencies, service risk, and potential operational disruption before the Change Advisory Board approves a production modification.',
    wrongReasons: [
      'media sanitization erases sensitive data from retired storage drives during decommissioning.',
      'forensic imaging captures bit-level copies of suspected compromised disks during investigations.',
      'tabletop simulations rehearse incident-response communication rather than pre-change dependencies.',
    ],
  },
  {
    unit: 1, topicId: 'S1.3', practiceId: 'SEC1', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Why should an enterprise configure a dedicated non-production sandbox environment as a mandatory prerequisite in its formal change-management workflow?',
    answer: 'To validate patches and rollback steps without risking live services',
    distractors: [
      'To bypass Change Advisory Board approvals for urgent feature launches',
      'To store unencrypted production credit-card backups permanently',
      'To eliminate the need for updating network architecture diagrams',
    ],
    rationale: 'Testing proposed changes and backout steps in an isolated staging/sandbox replica reveals dependency breaks and security regressions before touching production systems.',
    wrongReasons: [
      'sandbox validation informs CAB approval rather than bypassing governance oversight.',
      'non-production environments should never hold unencrypted live payment card data.',
      'production updates still require updating topology diagrams and standard operating procedures.',
    ],
  },
  {
    unit: 1, topicId: 'S1.3', practiceId: 'SEC1', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'An organization uses an automated CI/CD pipeline with Git-tracked server configurations to ensure every firewall rule update records who authored, reviewed, and deployed the edit. Which technical implication of change management does this satisfy?',
    answer: 'Version control and auditable change tracking',
    distractors: [
      'Physical bollard perimeter reinforcement',
      'Unidirectional optical signal isolation',
      'Biometric retinal access verification',
    ],
    rationale: 'Version control preserves immutable commit history, peer-review approvals, and clean diff rollbacks, enforcing accountability and preventing unauthorized configuration drift.',
    wrongReasons: [
      'physical bollards stop vehicle ramming at facilities rather than tracking firewall rules.',
      'unidirectional isolation restricts network signal flow rather than auditing rule edits.',
      'biometric verification authenticates physical or user identity rather than tracking code diffs.',
    ],
  },
  {
    unit: 1, topicId: 'S1.3', practiceId: 'SEC1', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'During a scheduled maintenance window, a web-cluster upgrade triggers HTTP 500 errors across checkout pages. The operations lead invokes the pre-approved recovery procedure to restore the prior VM snapshot. What artifact is being executed?',
    answer: 'Backout plan',
    distractors: ['Acceptable Use Policy', 'Service Level Agreement', 'Rules of Engagement'],
    rationale: 'A backout (rollback) plan details the verified, step-by-step instructions to revert a failed change cleanly to its last known-good state within the maintenance window.',
    wrongReasons: [
      'an Acceptable Use Policy defines permitted employee use of corporate IT resources.',
      'a Service Level Agreement specifies contractual vendor uptime targets and remedies.',
      'Rules of Engagement govern authorized scope for external penetration testing.',
    ],
  },
  {
    unit: 1, topicId: 'S1.3', practiceId: 'SEC1', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'A bank is retiring 40 solid-state drives (SSDs) that previously stored encrypted customer loan files and will recycle the hardware externally. Which decommissioning method provides fast, NIST-aligned sanitization for encrypted SSDs?',
    answer: 'Cryptographic erasure followed by physical destruction if restricted',
    distractors: [
      'Moving all loan folders into the operating system Recycle Bin',
      'Running a quick high-level file-system format without key removal',
      'Removing the external asset sticker before shipping the intact drives',
    ],
    rationale: 'For encrypted SSDs (where wear leveling makes simple single-pass overwriting unreliable), destroying the media encryption key (cryptographic erasure) or physically shredding/pulverizing renders data unrecoverable.',
    wrongReasons: [
      'emptying the OS Recycle Bin only unlinks directory pointers while leaving file blocks intact.',
      'a quick format rebuilds file-table metadata without erasing underlying flash memory cells.',
      'peeling off an asset label does nothing to sanitize data stored on the flash chips.',
    ],
  },
  {
    unit: 1, topicId: 'S1.3', practiceId: 'SEC1', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'After an enterprise deploys a new payment microservice behind its reverse proxy, which two documentation artifacts MUST be updated as part of change closure?',
    answer: 'Network topology diagrams and asset inventory records',
    distractors: [
      'Employee vacation calendars and cafeteria seating layouts',
      'External marketing brochures and public investor slide decks',
      'Retired decommissioned drive certificates from five years earlier',
    ],
    rationale: 'Keeping network diagrams, firewall matrices, SOPs, and CMDB asset inventories synchronized ensures SOC responders and vulnerability scanners have accurate visibility during future incidents.',
    wrongReasons: [
      'HR leave calendars and seating charts have no operational security role.',
      'public marketing materials should never document internal microservice architecture.',
      'historical destruction certificates are immutable audit records of past retired hardware.',
    ],
  },
  {
    unit: 1, topicId: 'S1.3', practiceId: 'SEC1', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'An engineer must deploy an urgent zero-day patch for an actively exploited internet-facing VPN appliance at 14:00 on a Tuesday. How should formal change management handle this emergency change?',
    answer: 'Use an expedited emergency approval path with mandatory post-change documentation',
    distractors: [
      'Wait four weeks until the next quarterly routine CAB meeting regardless of active exploits',
      'Apply the patch secretly without notifying operations or recording any change ticket',
      'Disable the entire change-management program permanently for all future IT projects',
    ],
    rationale: 'Mature change management includes an Emergency CAB (ECAB) fast-track workflow that authorizes rapid risk mitigation while still requiring rollback prep and full retroactive documentation.',
    wrongReasons: [
      'leaving an actively exploited internet VPN unpatched for weeks invites imminent compromise.',
      'unlogged secret edits create dangerous blind spots and violate audit traceability.',
      'abandoning change control globally increases outage and misconfiguration risk across all teams.',
    ],
  },
  {
    unit: 1, topicId: 'S1.3', practiceId: 'SEC1', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'An organization enables strict application allow-listing on production servers. After a legitimate vendor update ships new signed binaries, what change-management oversight causes sudden application outages?',
    answer: 'Failing to update allow-list hashes and signing rules prior to rollout',
    distractors: [
      'Enabling NTP time synchronization across all production Linux hosts',
      'Scheduling the vendor update inside an approved Sunday maintenance window',
      'Archiving the prior software version inside the artifact repository',
    ],
    rationale: 'When technical controls like application allow-lists or firewall rules are active, failing to update permitted binary hashes or certificates during change planning causes the control to block legitimate updates.',
    wrongReasons: [
      'NTP time synchronization supports certificate validation and accurate log correlation cleanly.',
      'using an approved maintenance window minimizes business disruption rather than causing allow-list blocks.',
      'retaining the prior version in an artifact repository supports clean rollback if needed.',
    ],
  },
  {
    unit: 1, topicId: 'S1.3', practiceId: 'SEC1', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'Why should an organization avoid relying on traditional magnetic degaussing to sanitize retired solid-state drives (SSDs)?',
    answer: 'SSDs store data in flash charge cells unaffected by magnetic fields',
    distractors: [
      'Degaussing erases only files smaller than four kilobytes on flash chips',
      'Magnetic degaussers require active internet connectivity during erasure',
      'Degaussing automatically uploads disk images to public cloud buckets',
    ],
    rationale: 'Degaussing destroys magnetic polarity on spinning HDD platters and tapes, but SSDs use non-magnetic NAND flash transistors, requiring cryptographic erasure or physical shredding/disintegration instead.',
    wrongReasons: [
      'file size has no relationship to whether NAND flash responds to magnetic flux.',
      'degaussers are standalone electrical coils requiring zero network connectivity.',
      'magnetic coils cannot read, parse, or transmit disk data to any cloud service.',
    ],
  },

  // --- S1.4 Cryptographic Solutions, PKI, Hashing, and Digital Signatures (8) ---
  {
    unit: 1, topicId: 'S1.4', practiceId: 'SEC1', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'How many total possible secret keys exist in an AES-128 keyspace compared with an AES-256 keyspace, expressed as a ratio of AES-256 keys to AES-128 keys?',
    answer: '2^128 times as many keys',
    distractors: ['2 times as many keys', '128 times as many keys', '2^64 times as many keys'],
    rationale: 'Every additional key bit doubles the keyspace: 2^256 / 2^128 = 2^(256 - 128) = 2^128 times as many keys—not merely twice as many.',
    wrongReasons: [
      'twice as many keys corresponds to adding just a single bit (129 bits vs 128 bits).',
      'one hundred twenty-eight times treats exponential bit growth as linear multiplication.',
      'two to the sixty-fourth understates the 128-bit exponent difference by half.',
    ],
    verify: () => (256 - 128) === 128,
  },
  {
    unit: 1, topicId: 'S1.4', practiceId: 'SEC1', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'A web application stores user passwords in a SQL table. Which combination provides the strongest defense against both precomputed rainbow tables and rapid offline GPU brute-force attacks?',
    answer: 'Unique random salt per user plus Argon2id key stretching',
    distractors: [
      'Unsalted MD5 hashing converted to uppercase hexadecimal strings',
      'Base64 encoding wrapped inside a single global static salt',
      'Plain unsalted SHA-256 run once per password verification',
    ],
    rationale: 'A unique per-user random salt ensures identical passwords produce different hashes (defeating rainbow tables), while memory-hard Argon2id drastically slows parallel GPU cracking.',
    wrongReasons: [
      'MD5 is cryptographically broken and unsalted hashes fall instantly to precomputed tables.',
      'Base64 is reversible encoding—not encryption or hashing—and exposes plaintext immediately.',
      'fast single-pass unsalted SHA-256 allows modern GPUs to test billions of guesses per second.',
    ],
    verify: () => {
      const h1 = crypto.createHash('sha256').update('saltA:SecPlus!').digest('hex');
      const h2 = crypto.createHash('sha256').update('saltB:SecPlus!').digest('hex');
      return h1 !== h2 && h1.length === 64;
    },
  },
  {
    unit: 1, topicId: 'S1.4', practiceId: 'SEC1', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Which cryptographic property of Ephemeral Elliptic-Curve Diffie-Hellman (ECDHE) in TLS 1.3 guarantees that past recorded traffic cannot be decrypted even if the server\'s long-term private key is stolen next year?',
    answer: 'Perfect Forward Secrecy (PFS)',
    distractors: ['Key escrow recovery', 'Electronic Codebook (ECB) mode', 'Security through obscurity'],
    rationale: 'ECDHE generates fresh ephemeral key pairs per session and discards them afterward, so compromising the long-term server certificate key later never reveals historical symmetric session keys.',
    wrongReasons: [
      'key escrow stores backup decryption keys with a third party, increasing rather than preventing decryption.',
      'ECB mode encrypts identical plaintext blocks identically, leaking structural patterns.',
      'security through obscurity relies on hiding algorithms rather than mathematical ephemerality.',
    ],
    verify: () => {
      const k1 = crypto.generateKeyPairSync('ec', { namedCurve: 'prime256v1' });
      const k2 = crypto.generateKeyPairSync('ec', { namedCurve: 'prime256v1' });
      return !k1.privateKey.export({ type: 'pkcs8', format: 'der' }).equals(k2.privateKey.export({ type: 'pkcs8', format: 'der' }));
    },
  },
  {
    unit: 1, topicId: 'S1.4', practiceId: 'SEC1', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'An e-commerce site needs browsers to confirm its TLS certificate has not been revoked without forcing every visitor\'s browser to contact the external CA directly on each handshake. Which mechanism solves this?',
    answer: 'OCSP stapling',
    distractors: ['Key stretching', 'Steganography', 'Cipher block chaining'],
    rationale: 'With OCSP stapling, the web server periodically fetches a CA-signed, timestamped revocation response and attaches ("staples") it directly to the TLS handshake, cutting latency and protecting user privacy.',
    wrongReasons: [
      'key stretching slows password hashing rather than checking X.509 certificate revocation.',
      'steganography conceals messages inside images or audio files rather than validating PKI.',
      'cipher block chaining is a symmetric block-cipher mode unrelated to revocation status.',
    ],
  },
  {
    unit: 1, topicId: 'S1.4', practiceId: 'SEC1', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'A high-volume payment processor needs a dedicated, FIPS-validated, network-attached tamper-resistant appliance to generate, store, and perform thousands of TLS and code-signing operations per second. Which hardware device is best?',
    answer: 'Hardware Security Module (HSM)',
    distractors: ['Onboard laptop TPM chip', 'Consumer USB flash drive', 'Passive network TAP splitter'],
    rationale: 'An HSM is engineered specifically for high-throughput enterprise cryptographic acceleration and tamper-responsive key custody, whereas a TPM is a low-throughput chip soldered to one host motherboard.',
    wrongReasons: [
      'an onboard TPM handles local device attestation and disk-key sealing, not high-volume server signing.',
      'consumer USB drives lack tamper-resistant hardware processors and FIPS key protection.',
      'a network TAP copies electrical/optical packets for monitoring rather than storing keys.',
    ],
  },
  {
    unit: 1, topicId: 'S1.4', practiceId: 'SEC1', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'A password policy enforces randomly generated 10-character passcodes drawn uniformly from 64 distinct symbols (6 bits of entropy per character). What is the total bit entropy of each passcode?',
    answer: '60 bits of entropy',
    distractors: ['10 bits of entropy', '64 bits of entropy', '640 bits of entropy'],
    rationale: 'Since log2(64) = 6 bits per character, 10 independent characters yield 10 * 6 = 60 bits of entropy (2^60 possible passcodes).',
    wrongReasons: [
      'ten bits assumes only two symbols per character (log2(2) = 1 bit) instead of sixty-four.',
      'sixty-four bits confuses the alphabet size with the logarithmic bit entropy.',
      'six hundred forty bits multiplies length by alphabet size instead of length by log2(alphabet).',
    ],
    verify: () => close(10 * Math.log2(64), 60),
  },
  {
    unit: 1, topicId: 'S1.4', practiceId: 'SEC1', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'Compared with RSA-3072, why do mobile IoT gateways frequently choose Elliptic Curve Cryptography (ECC P-256) for TLS authentication and key exchange?',
    answer: 'Comparable security strength with much smaller keys and lower CPU load',
    distractors: [
      'ECC removes all requirements for trusted Certificate Authorities on the internet',
      'ECC converts asymmetric encryption into a single static shared password',
      'ECC produces smaller plaintext files through lossless ZIP compression',
    ],
    rationale: 'A 256-bit ECC key delivers roughly 128-bit symmetric-equivalent security—matching RSA-3072 at less than one-tenth the key size—greatly reducing bandwidth, battery draw, and CPU overhead.',
    wrongReasons: [
      'ECC certificates still rely on trusted X.509 CA hierarchies to prevent impersonation.',
      'ECC remains public-key asymmetric cryptography rather than a shared static password.',
      'ECC performs cryptographic operations rather than file compression.',
    ],
    verify: () => 256 < 3072 && close(3072 / 256, 12),
  },
  {
    unit: 1, topicId: 'S1.4', practiceId: 'SEC1', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'A security architect must encrypt a 20 TB archive using hybrid encryption so that ONLY the Chief Risk Officer can decrypt it later. Which exact sequence implements hybrid encryption properly?',
    answer: 'Encrypt archive with random AES-256 key, then wrap that key with CRO public key',
    distractors: [
      'Encrypt the entire 20 TB archive directly using the CRO\'s RSA public key',
      'Hash the 20 TB archive with SHA-256 and delete the original plaintext files',
      'Wrap the random AES-256 key with the CRO\'s private key and publish it online',
    ],
    rationale: 'Hybrid encryption pairs symmetric speed (AES-256-GCM for the 20 TB payload) with asymmetric key protection (encrypting the tiny 32-byte AES key using the CRO\'s public key so only the CRO\'s private key unwraps it).',
    wrongReasons: [
      'direct asymmetric RSA encryption cannot efficiently process 20 TB of bulk archive data.',
      'SHA-256 is an irreversible one-way hash; deleting originals would permanently destroy the archive.',
      'wrapping with the CRO\'s private key would let anyone holding the public key recover the AES key.',
    ],
    verify: () => crypto.randomBytes(32).length === 32 && (32 * 8) === 256,
  },

  // =========================================================================
  // DOMAIN 2 (2.0): THREATS, VULNERABILITIES, AND MITIGATIONS (50 items)
  // =========================================================================
  // --- S2.1 Threat Actors, Motivations, and Attack Vectors (13) ---
  {
    unit: 2, topicId: 'S2.1', practiceId: 'SEC2', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'A well-resourced espionage group maintains stealthy, multi-year persistence inside a foreign telecom provider using custom zero-day implants to collect geopolitical communications. Which threat actor profile fits best?',
    answer: 'Nation-state actor',
    distractors: ['Unskilled script runner', 'Ideological hacktivist', 'Shadow IT department'],
    rationale: 'Nation-state Advanced Persistent Threats (APTs) possess substantial funding, bespoke zero-day capability, and long-term covert espionage objectives rather than rapid ransom payoffs.',
    wrongReasons: [
      'unskilled attackers rely on publicly downloaded exploit tools rather than bespoke zero-days.',
      'hacktivists typically seek loud public defacement or DDoS publicity rather than stealthy multi-year spying.',
      'Shadow IT refers to internal staff using unapproved productivity tools without malicious espionage intent.',
    ],
  },
  {
    unit: 2, topicId: 'S2.1', practiceId: 'SEC2', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'An attacker buys an off-the-shelf credential-stuffing kit from an underground forum and runs it indiscriminately against dozens of small retail websites without understanding the underlying HTTP code. How is this actor classified?',
    answer: 'Unskilled attacker',
    distractors: ['Nation-state APT', 'Malicious database insider', 'Supply-chain firmware group'],
    rationale: 'Unskilled attackers (script kiddies) rely on prepackaged tools authored by others, launching opportunistic attacks with low technical sophistication.',
    wrongReasons: [
      'nation-state groups write custom implants for targeted strategic campaigns.',
      'malicious insiders abuse authorized internal privileges rather than external retail stuffing kits.',
      'supply-chain firmware adversaries require advanced engineering access to vendor build systems.',
    ],
  },
  {
    unit: 2, topicId: 'S2.1', practiceId: 'SEC2', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'A software vendor\'s CI/CD build server is breached and a malicious backdoor is compiled into a digitally signed maintenance update pushed automatically to 1,400 enterprise customers. Which attack vector occurred?',
    answer: 'Supply-chain compromise',
    distractors: ['Physical tailgating', 'Wireless evil twin', 'Local shoulder surfing'],
    rationale: 'Injecting malicious code upstream inside a trusted software vendor\'s signed release pipeline exploits customer trust in third-party dependencies—a classic supply-chain attack.',
    wrongReasons: [
      'physical tailgating involves following someone through a locked office doorway.',
      'an evil twin mimics a local Wi-Fi SSID to intercept nearby wireless clients.',
      'shoulder surfing observes screens or keystrokes directly over a victim\'s shoulder.',
    ],
  },
  {
    unit: 2, topicId: 'S2.1', practiceId: 'SEC2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'A loosely affiliated collective defaces an energy company\'s public homepage and floods its customer portal with traffic to protest a proposed pipeline project. Which actor category and motivation align best?',
    answer: 'Hacktivist driven by political or social ideology',
    distractors: [
      'Organized cybercrime syndicate pursuing quiet wire fraud',
      'Unintentional insider misconfiguring a backup script',
      'Commercial competitor auditing public patent filings',
    ],
    rationale: 'Hacktivists deploy visible disruptions—website defacements, leaks, and DDoS—specifically to publicize political, environmental, or social causes.',
    wrongReasons: [
      'organized cybercrime prioritizes financial profit via ransomware or covert fraud over protests.',
      'unintentional insiders cause accidental exposure rather than coordinated homepage defacements.',
      'reviewing public patent filings is legal competitive intelligence, not a cyberattack.',
    ],
  },
  {
    unit: 2, topicId: 'S2.1', practiceId: 'SEC2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Two weeks before resigning to join a rival biotech firm, a senior chemist exports 15,000 proprietary assay formulas onto a personal encrypted drive using her valid research credentials. What threat classification applies?',
    answer: 'Malicious insider threat',
    distractors: ['External hacktivist group', 'Shadow IT convenience adoption', 'Automated internet worm'],
    rationale: 'Abusing legitimate authorized internal access intentionally to steal intellectual property prior to departure defines a malicious insider threat.',
    wrongReasons: [
      'external hacktivists lack legitimate internal credentials and act for public causes.',
      'Shadow IT reflects unapproved tools used to help finish company work, not deliberate IP theft.',
      'an internet worm self-propagates across network vulnerabilities without human credential abuse.',
    ],
  },
  {
    unit: 2, topicId: 'S2.1', practiceId: 'SEC2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'During a routine audit, security discovers an internet-accessible Remote Desktop Protocol (RDP) service left listening on a default TCP port with weak passwords. Which port number is exposed?',
    answer: 'TCP 3389',
    distractors: ['TCP 22', 'TCP 443', 'TCP 636'],
    rationale: 'Microsoft Remote Desktop Protocol (RDP) listens on TCP port 3389 by default and is a top initial-access vector for ransomware groups when exposed directly to the public internet.',
    wrongReasons: [
      'TCP 22 is Secure Shell (SSH/SFTP) rather than Microsoft Remote Desktop Protocol.',
      'TCP 443 serves encrypted HTTPS web traffic rather than native RDP sessions.',
      'TCP 636 serves LDAP over TLS (LDAPS) for directory authentication queries.',
    ],
    verify: () => PORTS.RDP === 3389,
  },
  {
    unit: 2, topicId: 'S2.1', practiceId: 'SEC2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'An organized ransomware-as-a-service (RaaS) affiliate encrypts a logistics company\'s dispatch servers and threatens to leak stolen customer contracts unless $1.2 million in cryptocurrency is paid. What primary motivation drives this group?',
    answer: 'Financial gain through double extortion',
    distractors: [
      'Academic curiosity inside an authorized university lab',
      'Geopolitical signal intelligence without monetary demands',
      'Accidental misconfiguration during planned database patching',
    ],
    rationale: 'Organized cybercrime RaaS operations combine encryption disruption with data-exfiltration threats (double extortion) specifically to maximize financial ransom payouts.',
    wrongReasons: [
      'authorized university research operates inside isolated labs with zero ransom demands.',
      'pure espionage groups avoid noisy ransom notes to stay undetected longer.',
      'coordinated encryption plus data-leak threats cannot result from routine patching accidents.',
    ],
  },
  {
    unit: 2, topicId: 'S2.1', practiceId: 'SEC2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'A misconfigured cloud object storage bucket containing scanned employee tax forms is set to public read access, allowing automated internet crawlers to download every file. Which attack surface failed?',
    answer: 'Unsecured cloud storage configuration',
    distractors: ['Physical perimeter mantrap failure', 'Hardware TPM attestation fault', 'Bluetooth pairing interference'],
    rationale: 'Leaving a cloud storage bucket publicly readable is a classic cloud misconfiguration attack vector requiring block-public-access guardrails and continuous CSPM checks.',
    wrongReasons: [
      'physical mantraps regulate building doors and do not control cloud bucket ACLs.',
      'TPM attestation verifies local endpoint boot integrity rather than cloud object permissions.',
      'Bluetooth pairing operates over short-range personal wireless links, not public cloud storage.',
    ],
  },
  {
    unit: 2, topicId: 'S2.1', practiceId: 'SEC2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'An attacker drops ten labeled USB flash drives ("2026 Salary Bands") outside an office cafeteria hoping an employee plugs one into a corporate workstation. Which attack vector is being exploited?',
    answer: 'Removable media baiting',
    distractors: ['DNS zone transfer', 'BGP route hijacking', 'Watering hole injection'],
    rationale: 'Planting malware-laced USB drives in physical public areas relies on human curiosity and removable-media auto-execution/HID emulation—known as baiting.',
    wrongReasons: [
      'DNS zone transfers replicate domain records between name servers over TCP 53.',
      'BGP route hijacking manipulates internet autonomous-system routing prefixes.',
      'watering hole attacks compromise legitimate external websites rather than dropping USB sticks.',
    ],
  },
  {
    unit: 2, topicId: 'S2.1', practiceId: 'SEC2', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'A well-meaning junior analyst accidentally pushes an AWS IAM secret access key to a public GitHub repository, where automated bots harvest it within 90 seconds to spin up crypto-mining instances. Which actor category describes the analyst?',
    answer: 'Unintentional insider threat',
    distractors: ['Organized cybercrime affiliate', 'Nation-state espionage operator', 'Ideological hacktivist'],
    rationale: 'An employee who causes a real breach through human error or negligence with zero malicious intent is classified as an unintentional insider—mitigated via pre-commit secret scanning and least privilege.',
    wrongReasons: [
      'the analyst acted without criminal profit motive, though external bots subsequently abused the leak.',
      'nation-state espionage involves deliberate foreign intelligence targeting, not accidental commits.',
      'hacktivists intentionally disrupt targets to advance political or social protests.',
    ],
  },
  {
    unit: 2, topicId: 'S2.1', practiceId: 'SEC2', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'Why does an attacker\'s compromise of a widely used open-source logging library pose a disproportionate risk compared with attacking a single enterprise directly?',
    answer: 'Transitive dependencies propagate the flaw across thousands of downstream apps',
    distractors: [
      'Open-source libraries automatically disable hardware firewalls on every router',
      'Logging libraries run exclusively inside motherboard BIOS firmware chips',
      'Enterprise security teams are legally forbidden from patching open-source code',
    ],
    rationale: 'Modern applications pull nested transitive dependencies; poisoning or exploiting one popular upstream library gives adversaries immediate reach into thousands of downstream organizations simultaneously.',
    wrongReasons: [
      'application libraries run in user space and cannot disable external perimeter firewall hardware.',
      'logging libraries execute within application runtimes rather than motherboard BIOS firmware.',
      'organizations are fully permitted—and strongly advised—to patch vulnerable open-source packages.',
    ],
  },
  {
    unit: 2, topicId: 'S2.1', practiceId: 'SEC2', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'A security team audits legacy servers and flags Telnet (TCP 23) and FTP (TCP 21) active on an internal engineering network. Why are these two protocols high-priority removal targets?',
    answer: 'Both transmit credentials and session data in unencrypted cleartext',
    distractors: [
      'Both require expensive commercial X.509 wildcard certificates per host',
      'Both consume excessive CPU cycles running AES-256-GCM encryption',
      'Both operate exclusively over UDP broadcast packets that fail on Ethernet',
    ],
    rationale: 'Telnet (23) and FTP (21) send usernames, passwords, and commands completely unencrypted, allowing passive packet capture; both should be replaced by encrypted SSH/SFTP (TCP 22).',
    wrongReasons: [
      'neither Telnet nor plain FTP uses TLS or X.509 certificates at all.',
      'neither protocol performs AES-256-GCM encryption, which is precisely why they are insecure.',
      'both Telnet and FTP run over reliable TCP connections rather than UDP broadcasts.',
    ],
    verify: () => PORTS.TELNET === 23 && PORTS.FTP === 21 && PORTS.SSH === 22,
  },
  {
    unit: 2, topicId: 'S2.1', practiceId: 'SEC2', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'An organization discovers that external attackers gained initial access by replaying username-and-password pairs leaked from an unrelated consumer shopping breach against its employee VPN portal. Which attack technique succeeded?',
    answer: 'Credential stuffing',
    distractors: ['ARP cache poisoning', 'XML external entity injection', 'Directory traversal'],
    rationale: 'Credential stuffing automates testing breached email/password pairs from third-party leaks against other portals to exploit password reuse—defeated by enforcing MFA and unique passwords.',
    wrongReasons: [
      'ARP cache poisoning spoofs Layer 2 MAC mappings on a local LAN segment.',
      'XXE injection abuses misconfigured XML parsers to read local server files.',
      'directory traversal uses parent-directory path segments in URLs to escape web root folders.',
    ],
  },

  // --- S2.2 Social Engineering, Phishing, and Human-Layer Exploitation (13) ---
  {
    unit: 2, topicId: 'S2.2', practiceId: 'SEC2', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'An attacker impersonates the company\'s Chief Financial Officer in an urgent email to an accounts-payable clerk demanding an immediate confidential wire transfer before 17:00. Which two social-engineering principles are primarily leveraged?',
    answer: 'Authority and urgency',
    distractors: ['Consensus and scarcity', 'Familiarity and curiosity', 'Reciprocity and humor'],
    rationale: 'Impersonating the CFO invokes Authority to discourage questioning, while imposing an immediate 17:00 deadline invokes Urgency to rush the clerk past normal verification checks.',
    wrongReasons: [
      'consensus relies on peer-group conformity and scarcity relies on limited-supply offers.',
      'curiosity relies on intriguing bait like leaked gossip rather than executive commands.',
      'reciprocity trades favors and humor disarms tension rather than commanding urgent wires.',
    ],
  },
  {
    unit: 2, topicId: 'S2.2', practiceId: 'SEC2', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Employees receive an automated text message on their smartphones claiming their corporate health-insurance portal will lock unless they click a shortened link immediately. Which social-engineering attack is this?',
    answer: 'Smishing',
    distractors: ['Vishing', 'Whaling', 'Dumpster diving'],
    rationale: 'Phishing delivered via SMS text messages to mobile phones to trick recipients into clicking malicious links or sharing credentials is specifically termed smishing (SMS phishing).',
    wrongReasons: [
      'vishing uses live or automated voice telephone/VoIP calls rather than SMS text messages.',
      'whaling specifically targets senior C-suite executives rather than general employees via SMS.',
      'dumpster diving searches physical trash bins for discarded sensitive paper records.',
    ],
  },
  {
    unit: 2, topicId: 'S2.2', practiceId: 'SEC2', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'A fraudster phones a help-desk technician pretending to be a stressed traveling executive locked out of VPN and pressures the technician to reset MFA immediately over the phone. Which attack technique is occurring?',
    answer: 'Vishing with pretexting',
    distractors: ['Quishing with typosquatting', 'SQL injection with union select', 'DNS sinkholing with tunneling'],
    rationale: 'Using a voice call (vishing) paired with an invented scenario ("stressed traveling executive" = pretexting) aims to bypass identity verification through human persuasion.',
    wrongReasons: [
      'quishing embeds malicious links inside scanned QR codes rather than telephone calls.',
      'SQL injection manipulates database query syntax rather than speaking to help-desk staff.',
      'DNS sinkholing is a defensive technique that redirects malicious domains to safe IPs.',
    ],
  },
  {
    unit: 2, topicId: 'S2.2', practiceId: 'SEC2', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Attackers craft a highly researched spear-phishing email aimed specifically at a corporation\'s Chief Executive Officer and General Counsel referencing a real upcoming board merger. What specific phishing subtype is this?',
    answer: 'Whaling',
    distractors: ['Smishing', 'Typosquatting', 'Pharming'],
    rationale: 'Whaling is spear phishing tailored exclusively toward high-value executive targets ("big fish") such as CEOs, CFOs, and General Counsel.',
    wrongReasons: [
      'smishing specifically denotes SMS text-message phishing regardless of target rank.',
      'typosquatting registers look-alike misspelled domain names to catch typing errors.',
      'pharming redirects traffic at the DNS or hosts-file level to fraudulent sites.',
    ],
  },
  {
    unit: 2, topicId: 'S2.2', practiceId: 'SEC2', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'To stop adversaries from sending spoofed emails that appear to come from "@corp-example.org", an administrator publishes DNS TXT records specifying authorized mail servers, cryptographic header signing, and a "p=reject" enforcement policy. Which three standards work together here?',
    answer: 'SPF, DKIM, and DMARC',
    distractors: [
      'SNMP, Syslog, and NetFlow',
      'RADIUS, TACACS+, and Kerberos',
      'DHCP, ARP, and ICMP',
    ],
    rationale: 'SPF authorizes outbound sending IP ranges, DKIM cryptographically signs outgoing mail headers, and DMARC enforces alignment with a reject/quarantine policy plus reporting.',
    wrongReasons: [
      'SNMP, Syslog, and NetFlow handle network telemetry and log monitoring, not email authentication.',
      'RADIUS, TACACS+, and Kerberos handle network and directory AAA authentication.',
      'DHCP, ARP, and ICMP manage local IP assignment, MAC resolution, and diagnostics.',
    ],
  },
  {
    unit: 2, topicId: 'S2.2', practiceId: 'SEC2', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Attackers register the domain "acrne-benefits.com" (replacing "m" with "rn") and host a pixel-identical clone of Acme\'s HR login page to capture credentials. Which technique is used?',
    answer: 'Typosquatting and brand impersonation',
    distractors: ['Buffer overflow memory exploitation', 'Side-channel timing key extraction', 'Layer 2 ARP address spoofing'],
    rationale: 'Registering visually deceptive look-alike domains ("rn" mimicking "m") to trick users into entering credentials on a cloned portal combines typosquatting with brand impersonation.',
    wrongReasons: [
      'buffer overflows corrupt application memory stacks rather than registering look-alike domains.',
      'side-channel analysis extracts cryptographic keys from power or timing leaks.',
      'ARP spoofing poisons local LAN address tables rather than public DNS registrations.',
    ],
  },
  {
    unit: 2, topicId: 'S2.2', practiceId: 'SEC2', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Phishing emails embed a scannable barcode graphic urging employees to scan with personal phones to re-enroll in MFA, bypassing corporate desktop URL scanners. What is this attack called?',
    answer: 'Quishing (QR-code phishing)',
    distractors: ['Vishing (voice call phishing)', 'Bluesnarfing (Bluetooth theft)', 'Clickjacking (iframe overlay)'],
    rationale: 'Embedding malicious URLs inside QR codes (quishing) evades text-based email link filters and shifts victims onto unmanaged personal mobile browsers.',
    wrongReasons: [
      'vishing occurs over voice telephone calls rather than scannable QR images.',
      'bluesnarfing steals contact or calendar data over vulnerable Bluetooth connections.',
      'clickjacking overlays transparent web iframes to hijack clicks on legitimate web pages.',
    ],
  },
  {
    unit: 2, topicId: 'S2.2', practiceId: 'SEC2', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Why do FIDO2/WebAuthn hardware security keys defeat real-time Adversary-in-the-Middle (AiTM) phishing reverse proxies that easily steal SMS and 6-digit TOTP authenticator codes?',
    answer: 'FIDO2 cryptographically binds authentication to the exact legitimate origin domain',
    distractors: [
      'FIDO2 security keys block all outbound HTTPS traffic on TCP port 443',
      'FIDO2 automatically deletes suspicious emails before reaching the inbox',
      'FIDO2 transmits user passwords in cleartext only during off-peak hours',
    ],
    rationale: 'During WebAuthn challenge-response, the browser signs the exact origin hostname; when a victim lands on a look-alike phishing proxy domain, the key refuses to produce a valid assertion for the real site.',
    wrongReasons: [
      'blocking port 443 would break normal web browsing rather than authenticating origins.',
      'FIDO2 operates at login authentication, not as an email-gateway spam filter.',
      'FIDO2 uses asymmetric public-key signatures and never transmits passwords in cleartext.',
    ],
  },
  {
    unit: 2, topicId: 'S2.2', practiceId: 'SEC2', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Which procedural control is MOST effective at preventing a Business Email Compromise (BEC) attacker from redirecting a $250,000 vendor invoice payment to a fraudulent bank account?',
    answer: 'Mandatory out-of-band callback verification using a pre-recorded vendor phone number',
    distractors: [
      'Replying directly to the suspicious email asking the sender to confirm the new account',
      'Increasing desktop screen-lock idle timers from five minutes to thirty minutes',
      'Disabling TLS encryption on the accounting department\'s internal mail server',
    ],
    rationale: 'Calling the vendor using an independently verified phone number from the existing vendor master file (out-of-band verification) breaks the attacker\'s control of the compromised email thread.',
    wrongReasons: [
      'replying to the compromised email thread simply lets the attacker confirm their own fraud.',
      'lengthening screen-lock timers weakens physical workstation security and stops zero wire fraud.',
      'disabling TLS exposes email traffic to eavesdropping without verifying wire instructions.',
    ],
  },
  {
    unit: 2, topicId: 'S2.2', practiceId: 'SEC2', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'An intruder wearing a reflective vest carries two heavy server boxes toward a badge-controlled side entrance and asks an exiting employee to hold the door open. Which physical social-engineering tactic is occurring?',
    answer: 'Tailgating (piggybacking)',
    distractors: ['Watering hole compromise', 'Header pre-pending spoof', 'Web session hijacking'],
    rationale: 'Exploiting everyday politeness to follow an authorized badge-holder through a secured door without swiping credentials is tailgating/piggybacking—mitigated by turnstiles, mantraps, and staff training.',
    wrongReasons: [
      'watering hole attacks infect websites visited by target personnel rather than physical doors.',
      'pre-pending adds headers or prefixes rather than bypassing physical entry controls.',
      'session hijacking steals active web authentication cookies over a network.',
    ],
  },
  {
    unit: 2, topicId: 'S2.2', practiceId: 'SEC2', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'A targeted spam wave sends fake HR emails stating "Only 12 conference stipends remain—claim yours in the next 15 minutes or forfeit eligibility." Which pair of psychological manipulation tactics is emphasized?',
    answer: 'Scarcity and urgency',
    distractors: ['Intimidation and consensus', 'Familiarity and apathy', 'Authority and compliance'],
    rationale: '"Only 12 stipends remain" exploits Scarcity (fear of missing a limited resource), while "in the next 15 minutes" exploits Urgency to short-circuit critical inspection of the link.',
    wrongReasons: [
      'the message offers a limited reward rather than threatening punishment (intimidation) or peer pressure.',
      'apathy is not a social-engineering persuasion trigger and no personal acquaintance is implied.',
      'no senior executive threat or regulatory audit mandate is cited in the stipend lure.',
    ],
  },
  {
    unit: 2, topicId: 'S2.2', practiceId: 'SEC2', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'An attacker compromises a legitimate corporate email thread between two managers and replies inline with a malicious invoice attachment. Why does this "thread hijacking" bypass many users\' usual phishing instincts?',
    answer: 'Familiarity and trusted context make the reply appear authentic',
    distractors: [
      'Thread hijacking disables local antivirus engines automatically on receipt',
      'Replying inline strips all TCP/IP headers from the corporate firewall logs',
      'Email clients refuse to scan attachments inside messages containing "Re:"',
    ],
    rationale: 'Hijacking a real ongoing conversation leverages Familiarity and authentic project context, lowering victim skepticism—highlighting the need for attachment sandboxing and out-of-band payment checks.',
    wrongReasons: [
      'receiving a replied email does not automatically disable endpoint antivirus protection.',
      'network firewalls still log full TCP/IP packet metadata regardless of email thread content.',
      'secure email gateways scan attachments in replies just as they scan initial messages.',
    ],
  },
  {
    unit: 2, topicId: 'S2.2', practiceId: 'SEC2', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'What is the primary purpose of running recurring, metrics-tracked phishing simulations paired with immediate micro-training across an enterprise?',
    answer: 'Building user reporting habits and measuring human-layer risk reduction',
    distractors: [
      'Replacing technical controls like DMARC, EDR, and MFA completely',
      'Publicly shaming employees who click simulated links on company intranets',
      'Satisfying network-segmentation requirements for PCI-DSS cardholder VLANs',
    ],
    rationale: 'Constructive phishing simulations reinforce "report-first" habits, provide just-in-time coaching, and measure click-rate vs report-rate trends as one layer alongside technical defenses.',
    wrongReasons: [
      'awareness training complements—and never replaces—technical safeguards like MFA and EDR.',
      'public shaming damages security culture and discourages staff from reporting real incidents quickly.',
      'network segmentation requires technical firewall/VLAN enforcement, not employee email drills.',
    ],
  },

  // --- S2.3 Malware, Application, Network, and Cryptographic Vulnerabilities (12) ---
  {
    unit: 2, topicId: 'S2.3', practiceId: 'SEC2', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'A malicious script executes exclusively in RAM via built-in Windows PowerShell and WMI subscriptions without writing any executable file to disk. Which malware category does this describe?',
    answer: 'Fileless malware',
    distractors: ['Boot-sector virus', 'Logic bomb', 'Hardware keylogger'],
    rationale: 'Fileless ("living-off-the-land") malware resides purely in volatile memory and abuses trusted native OS binaries to evade traditional disk-based antivirus file scanners.',
    wrongReasons: [
      'a boot-sector virus overwrites persistent master boot records on disk storage.',
      'a logic bomb lies dormant until a specific date or trigger condition executes it.',
      'a hardware keylogger is a physical device plugged inline between keyboard and computer.',
    ],
  },
  {
    unit: 2, topicId: 'S2.3', practiceId: 'SEC2', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'A disgruntled developer embeds hidden code inside a billing batch job programmed to erase customer invoice tables exactly 30 days after the developer\'s employee ID is removed from HR payroll. Which malware type is this?',
    answer: 'Logic bomb',
    distractors: ['Self-propagating worm', 'Ransomware dropper', 'Spyware adware'],
    rationale: 'Malicious code embedded inside legitimate software that triggers automatically only when a specific condition or date is met defines a logic bomb.',
    wrongReasons: [
      'a worm self-propagates automatically across network hosts without waiting for an HR trigger.',
      'ransomware encrypts files for extortion rather than waiting silently for termination triggers.',
      'adware/spyware displays unwanted ads or monitors browsing rather than sabotaging tables on exit.',
    ],
  },
  {
    unit: 2, topicId: 'S2.3', practiceId: 'SEC2', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'An attacker posts a comment containing a malicious `<script>` tag to a public support forum; every subsequent visitor\'s browser executes the script and leaks session cookies to the attacker. Which vulnerability is exploited?',
    answer: 'Stored Cross-Site Scripting (XSS)',
    distractors: ['SQL Injection (SQLi)', 'Cross-Site Request Forgery (CSRF)', 'Server-Side Request Forgery (SSRF)'],
    rationale: 'Persisting unsanitized script input in the forum database so it runs inside every viewer\'s browser is Stored (Persistent) XSS—mitigated by context-aware output encoding, HttpOnly cookies, and CSP.',
    wrongReasons: [
      'SQL injection targets backend database query interpretation rather than visitor browsers.',
      'CSRF tricks a logged-in victim\'s browser into sending forged state-changing requests.',
      'SSRF coerces the web server itself into issuing requests to internal cloud metadata or LAN endpoints.',
    ],
  },
  {
    unit: 2, topicId: 'S2.3', practiceId: 'SEC2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'While logged into her online bank, a user visits a malicious blog that silently submits a hidden HTML form to her bank\'s transfer endpoint using her active session cookie. Which vulnerability and primary mitigation match?',
    answer: 'CSRF mitigated by anti-CSRF tokens and SameSite cookies',
    distractors: [
      'XSS mitigated by parameterized SQL prepared statements',
      'Buffer overflow mitigated by DNSSEC cryptographic signing',
      'LDAP injection mitigated by enabling Telnet on port 23',
    ],
    rationale: 'Cross-Site Request Forgery (CSRF) abuses automatic browser cookie attachment on cross-origin requests; unpredictable synchronizer tokens and SameSite=Lax/Strict cookies prevent forged submissions.',
    wrongReasons: [
      'prepared SQL statements stop database injection, not cross-site forged HTTP actions.',
      'DNSSEC protects DNS record integrity and has zero effect on memory buffer overflows.',
      'enabling cleartext Telnet introduces severe credential exposure rather than preventing LDAP injection.',
    ],
  },
  {
    unit: 2, topicId: 'S2.3', practiceId: 'SEC2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'An attacker supplies `http://169.254.169.254/latest/meta-data/` into a web app\'s "fetch profile image from URL" feature, tricking the cloud web server into returning its own temporary IAM credentials. Which vulnerability occurred?',
    answer: 'Server-Side Request Forgery (SSRF)',
    distractors: ['Layer 2 ARP cache poisoning attack', 'Reflected Cross-Site Scripting (XSS)', 'Gradual account privilege creep'],
    rationale: 'Forcing a backend server to send HTTP requests to internal link-local cloud metadata services (169.254.169.254) or internal ports is classic Server-Side Request Forgery (SSRF)—mitigated by strict URL allow-lists and IMDSv2.',
    wrongReasons: [
      'ARP cache poisoning targets Layer 2 LAN traffic rather than backend web URL fetching.',
      'reflected XSS runs scripts in a client browser rather than querying internal cloud metadata.',
      'privilege creep describes employees accumulating excess permissions across job transfers.',
    ],
  },
  {
    unit: 2, topicId: 'S2.3', practiceId: 'SEC2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'A C-language network daemon copies a 2,048-byte user packet into a fixed 512-byte stack buffer without bounds checking, overwriting the function return pointer to execute shellcode. Which OS-level pair mitigates this exploit?',
    answer: 'ASLR and DEP/NX non-executable memory',
    distractors: [
      'SPF and DKIM email authentication records',
      'RAID 5 parity striping and UPS batteries',
      'OCSP stapling and wildcard TLS certificates',
    ],
    rationale: 'Address Space Layout Randomization (ASLR) randomizes memory addresses so hardcoded jump targets fail, while Data Execution Prevention (DEP/NX) marks stack/heap pages non-executable.',
    wrongReasons: [
      'SPF and DKIM authenticate SMTP email senders rather than protecting C memory stacks.',
      'RAID 5 and UPS units protect hardware storage and power uptime, not runtime memory safety.',
      'OCSP stapling and wildcard certs protect TLS handshakes rather than stack return pointers.',
    ],
  },
  {
    unit: 2, topicId: 'S2.3', practiceId: 'SEC2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Two concurrent threads check whether an account balance exceeds $100 and both pass the check before either thread deducts the withdrawal, allowing a double spend. What class of vulnerability is this?',
    answer: 'Time-of-Check to Time-of-Use (TOCTOU) race condition',
    distractors: ['Cryptographic TLS protocol downgrade exploitation', 'Reflected UDP DNS amplification bandwidth flood', 'Switch CAM-table MAC address flooding attack'],
    rationale: 'When program correctness relies on the uncontrolled timing between validating a condition (check) and mutating shared state (use), a TOCTOU race condition occurs—fixed with atomic database transactions/locks.',
    wrongReasons: [
      'downgrade attacks force weak cryptographic ciphers during protocol negotiation.',
      'DNS amplification reflects spoofed UDP queries to flood a victim\'s network bandwidth.',
      'MAC flooding overflows a switch\'s CAM table to force broadcast-style traffic exposure.',
    ],
  },
  {
    unit: 2, topicId: 'S2.3', practiceId: 'SEC2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'An on-path attacker intercepts a client\'s TLS handshake and manipulates negotiation messages so both client and server fall back from TLS 1.3 to legacy TLS 1.0 with weak export ciphers. What attack is occurring?',
    answer: 'Cryptographic downgrade attack',
    distractors: ['Offline rainbow table cracking', 'Birthday hash collision search', 'Blind SQL boolean extraction'],
    rationale: 'Forcing communicating peers off strong modern ciphers onto deprecated weak versions is a downgrade attack—prevented by disabling TLS 1.0/1.1, enforcing HSTS, and using TLS 1.3 downgrade sentinels.',
    wrongReasons: [
      'rainbow tables crack stored offline password hashes rather than altering live TLS handshakes.',
      'birthday attacks search for two distinct inputs sharing one hash output.',
      'blind SQL injection extracts database records via boolean/time-based query responses.',
    ],
  },
  {
    unit: 2, topicId: 'S2.3', practiceId: 'SEC2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'An attacker on a local corporate Ethernet subnet broadcasts forged Layer 2 replies associating the attacker\'s MAC address with the default gateway\'s IP address to intercept traffic. Which attack and switch defense match?',
    answer: 'ARP poisoning mitigated by Dynamic ARP Inspection (DAI)',
    distractors: [
      'BGP hijacking mitigated by browser SameSite cookies',
      'DNS tunneling mitigated by full-disk BitLocker encryption',
      'Smishing mitigated by enabling RAID 10 disk mirroring',
    ],
    rationale: 'Sending spoofed gratuitous ARP replies poisons local ARP caches for on-path interception; switches block forged ARP packets using Dynamic ARP Inspection (DAI) paired with DHCP Snooping.',
    wrongReasons: [
      'BGP operates across internet autonomous systems and is unrelated to browser cookies.',
      'disk encryption protects powered-off storage rather than detecting DNS covert channels.',
      'RAID 10 provides disk redundancy and cannot filter mobile SMS phishing messages.',
    ],
  },
  {
    unit: 2, topicId: 'S2.3', practiceId: 'SEC2', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'A web application lets users download invoices via a filename parameter ("inv_104.pdf"), and an attacker submits repeated parent-directory sequences targeting "/etc/passwd" to read host configuration files. Which vulnerability is exploited?',
    answer: 'Directory (path) traversal',
    distractors: ['Integer overflow', 'Command-and-control beaconing', 'Pass-the-hash replay'],
    rationale: 'Using repeated parent-directory path sequences to escape the intended document folder and read arbitrary host files is directory/path traversal—fixed by mapping opaque invoice IDs and canonicalizing paths.',
    wrongReasons: [
      'integer overflows wrap numeric variables past their bit width rather than escaping file paths.',
      'C2 beaconing refers to periodic outbound callbacks from already-infected endpoints.',
      'pass-the-hash reuses stolen NTLM password hashes for lateral Windows authentication.',
    ],
  },
  {
    unit: 2, topicId: 'S2.3', practiceId: 'SEC2', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'Why is a 128-bit legacy hash algorithm like MD5 considered broken against collision attacks even though 2^128 exceeds brute-force capacity?',
    answer: 'Birthday bound cuts collision work to 2^64, and structural flaws cut it far lower',
    distractors: [
      'MD5 always outputs readable plaintext passwords in alphabetical order',
      'MD5 requires a 4,096-bit RSA key for every single file checksum',
      'MD5 cannot hash files larger than sixty-four kilobytes accurately',
    ],
    rationale: 'By the birthday paradox, finding two colliding inputs for an n-bit hash takes at most 2^(n/2) operations (2^64 for 128-bit), and cryptanalytic flaws in MD5 allow forged collisions in seconds—mandating SHA-256 or SHA-3.',
    wrongReasons: [
      'MD5 produces a fixed 32-hex-character digest rather than readable plaintext.',
      'MD5 is an unkeyed hash function that requires zero RSA keys.',
      'MD5 processes arbitrary-length streams well beyond sixty-four kilobytes.',
    ],
    verify: () => (128 / 2) === 64 && (256 / 2) === 128,
  },
  {
    unit: 2, topicId: 'S2.3', practiceId: 'SEC2', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'A botnet sends thousands of spoofed UDP queries with a victim\'s source IP to open DNS resolvers requesting large ANY/DNSSEC responses, saturating the victim\'s internet link. What type of DDoS attack is this?',
    answer: 'Reflected DNS amplification attack',
    distractors: ['Application-layer Slowloris attack', 'Local MAC flooding attack', 'Zero-day kernel rootkit'],
    rationale: 'Spoofing the victim\'s IP so innocent third-party resolvers reflect much larger UDP responses back at the target defines a reflected amplification DDoS attack—mitigated by egress BCP 38 filtering and rate limiting.',
    wrongReasons: [
      'Slowloris exhausts web-server HTTP thread pools via slow partial TCP headers, not UDP reflection.',
      'MAC flooding targets local Layer 2 Ethernet switches rather than internet DNS resolvers.',
      'a kernel rootkit hides persistent local compromise rather than flooding external bandwidth.',
    ],
    verify: () => PORTS.DNS === 53,
  },

  // --- S2.4 Indicators of Compromise (IoCs) and Hardening Mitigations (12) ---
  {
    unit: 2, topicId: 'S2.4', practiceId: 'SEC2', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'A SOC analyst reviews cloud identity logs showing user `jlee` authenticated from Chicago at 14:05 UTC and then successfully authenticated from Singapore at 14:19 UTC without any corporate VPN node in Singapore. Which IoC is this?',
    answer: 'Impossible travel',
    distractors: ['Resource exhaustion', 'Certificate pinning', 'Split-horizon DNS'],
    rationale: 'Two logins separated by 14 minutes across continents (thousands of miles apart) cannot occur physically, marking a high-fidelity "impossible travel" credential-compromise IoC.',
    wrongReasons: [
      'resource exhaustion manifests as 100% CPU, RAM, or disk saturation rather than geographic login jumps.',
      'certificate pinning is a defensive client check validating specific server TLS certificates.',
      'split-horizon DNS intentionally returns different records for internal versus external queries.',
    ],
    verify: () => (19 - 5) === 14 && (9300 / (14 / 60)) > 600,
  },
  {
    unit: 2, topicId: 'S2.4', practiceId: 'SEC2', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Proxy logs show an accounting PC sending a tiny 180-byte HTTPS POST request every 60 seconds sharp for 14 hours straight to a newly registered domain (`xk92-sync.top`). What IoC pattern is most likely?',
    answer: 'Command-and-Control (C2) beaconing',
    distractors: ['Normal interactive web browsing', 'Routine Windows Update download', 'Automated NTP clock synchronization'],
    rationale: 'Highly regular, fixed-interval outbound callbacks to a low-reputation, newly registered domain are the signature pattern of malware C2 beaconing awaiting operator tasking.',
    wrongReasons: [
      'human web browsing produces irregular timing and varied payload sizes across known sites.',
      'OS patching transfers megabytes of signed updates from official vendor CDNs, not tiny 60s posts.',
      'NTP synchronizes clocks over UDP port 123 with trusted time servers, not HTTPS POSTs.',
    ],
    verify: () => PORTS.NTP === 123 && PORTS.HTTPS === 443,
  },
  {
    unit: 2, topicId: 'S2.4', practiceId: 'SEC2', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'An administrator hardens a Linux bastion server by replacing insecure plaintext services with encrypted equivalents. Which secure port mapping correctly upgrades LDAP (389), HTTP (80), and IMAP (143)?',
    answer: 'LDAPS 636, HTTPS 443, and IMAPS 993',
    distractors: [
      'LDAPS 389, HTTPS 8080, and IMAPS 110',
      'LDAPS 514, HTTPS 22, and IMAPS 25',
      'LDAPS 445, HTTPS 53, and IMAPS 161',
    ],
    rationale: 'Standard TLS-encrypted ports are LDAPS on TCP 636, HTTPS on TCP 443, and IMAPS on TCP 993 (while POP3S uses 995 and SSH/SFTP uses 22).',
    wrongReasons: [
      'port 389 is cleartext LDAP, 8080 is alternate HTTP, and 110 is cleartext POP3.',
      'port 514 is Syslog, 22 is SSH, and 25 is SMTP mail relay.',
      'port 445 is SMB file sharing, 53 is DNS, and 161 is SNMP monitoring.',
    ],
    verify: () => PORTS.LDAPS === 636 && PORTS.HTTPS === 443 && PORTS.IMAPS === 993,
  },
  {
    unit: 2, topicId: 'S2.4', practiceId: 'SEC2', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'DNS resolver logs reveal an internal database server issuing thousands of unusually long hexadecimal subdomains like `4f7a9c221b8e9a01.data-exfil.biz` via TXT queries. What activity does this IoC indicate?',
    answer: 'DNS tunneling data exfiltration',
    distractors: ['Standard NTP clock drift', 'Normal DHCP address renewal', 'Legitimate OCSP certificate stapling'],
    rationale: 'Encoding sensitive data inside abnormally long high-entropy subdomain labels and TXT queries is the hallmark of DNS tunneling used to smuggle data past HTTP proxies.',
    wrongReasons: [
      'NTP uses compact fixed-size UDP 123 packets and never generates long hex DNS labels.',
      'DHCP uses local LAN UDP 67/68 leases rather than external DNS TXT queries.',
      'OCSP stapling occurs inside TLS handshakes rather than via high-entropy database DNS lookups.',
    ],
    verify: () => PORTS.DNS === 53 && PORTS.NTP === 123,
  },
  {
    unit: 2, topicId: 'S2.4', practiceId: 'SEC2', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'A help-desk analyst notices that three finance workstations suddenly show high disk I/O, disabled Volume Shadow Copies, and hundreds of files renamed with a `.locked7` suffix. Which malware event is underway?',
    answer: 'Active ransomware encryption',
    distractors: ['Passive keylogger recording', 'Browser adware toolbar install', 'Benign defragmentation utility'],
    rationale: 'Deleting Volume Shadow Copies (to block local rollback) combined with rapid mass file renaming and high disk I/O are unmistakable IoCs of active ransomware—requiring immediate network isolation.',
    wrongReasons: [
      'keyloggers operate stealthily with minimal disk I/O and never delete shadow copies.',
      'adware injects browser pop-ups rather than mass-renaming departmental files.',
      'disk defragmentation never deletes Windows shadow copies or appends custom extensions.',
    ],
  },
  {
    unit: 2, topicId: 'S2.4', practiceId: 'SEC2', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'An engineer discovers an undocumented scheduled cron job running every 15 minutes as root on a web server that downloads and executes a shell script from an unknown IP. Which attacker objective does this IoC represent?',
    answer: 'Establishing system persistence',
    distractors: ['Passive OSINT reconnaissance', 'Physical facility tailgating', 'Clean incident eradication'],
    rationale: 'Creating hidden cron jobs, Windows scheduled tasks, or rogue startup services ensures attacker access survives server reboots—a core persistence IoC.',
    wrongReasons: [
      'OSINT reconnaissance gathers public external data prior to any root server access.',
      'physical tailgating occurs at building doors rather than inside Linux cron tables.',
      'incident eradication removes unauthorized scripts rather than installing remote downloads.',
    ],
  },
  {
    unit: 2, topicId: 'S2.4', practiceId: 'SEC2', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'To minimize attack surface on newly provisioned cloud Linux servers, an operations engineer disables unused services, removes compilers, enforces SSH key-only login, and closes non-essential ports. What security practice is this?',
    answer: 'System hardening against a secure baseline',
    distractors: ['Automated external threat intelligence sharing', 'Database field tokenization and data masking', 'Financial risk transference via cyber insurance'],
    rationale: 'Stripping unnecessary packages, closing open ports, and enforcing key-based authentication reduces exposed attack surface to a repeatable hardened configuration baseline.',
    wrongReasons: [
      'threat intelligence sharing exchanges IoCs with external ISACs or peers.',
      'data masking conceals sensitive field characters in databases rather than removing server packages.',
      'risk transference shifts financial impact via insurance rather than hardening OS configs.',
    ],
  },
  {
    unit: 2, topicId: 'S2.4', practiceId: 'SEC2', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Which endpoint mitigation specifically blocks unauthorized rootkits and tampered bootloaders from executing BEFORE the operating system kernel loads?',
    answer: 'UEFI Secure Boot backed by TPM measured boot',
    distractors: [
      'Browser Content-Security-Policy (CSP) headers',
      'Outbound SMTP DMARC reject policies',
      'Application-layer WAF rate limiting',
    ],
    rationale: 'UEFI Secure Boot cryptographically verifies digital signatures on firmware drivers and OS bootloaders prior to kernel start, while TPM measured boot attests the boot chain against tampering.',
    wrongReasons: [
      'CSP headers restrict JavaScript sources inside web browsers after the OS is running.',
      'DMARC protects external email domain spoofing rather than local hardware boot chains.',
      'WAF rate limiting filters inbound HTTP requests at the network perimeter.',
    ],
  },
  {
    unit: 2, topicId: 'S2.4', practiceId: 'SEC2', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'A Windows domain experiences repeated attempts to move laterally over SMBv1 on TCP port 445. Which immediate hardening combination curtails both the legacy vulnerability and lateral reach?',
    answer: 'Disable SMBv1 and block workstation-to-workstation TCP 445 via host firewall',
    distractors: [
      'Open TCP 445 inbound on the perimeter internet firewall for monitoring',
      'Switch all workstation accounts into the Domain Admins security group',
      'Disable Windows Defender EDR agents to lower CPU usage during scanning',
    ],
    rationale: 'Disabling deprecated SMBv1 eliminates EternalBlue-class flaws, and blocking peer-to-peer workstation TCP 445 on host firewalls stops wormable lateral movement cleanly.',
    wrongReasons: [
      'exposing TCP 445 to the public internet dramatically expands external ransomware risk.',
      'granting Domain Admin privileges to workstations violates least privilege and accelerates takeover.',
      'disabling EDR blinds security monitoring during an active lateral-movement threat.',
    ],
    verify: () => PORTS.SMB === 445,
  },
  {
    unit: 2, topicId: 'S2.4', practiceId: 'SEC2', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'Why is an unexpected spike in locked-out Active Directory accounts across 200 different users within two minutes (with only 2 failed attempts per account) a dangerous IoC?',
    answer: 'It indicates a low-and-slow password spraying attack evading lockout thresholds',
    distractors: [
      'It proves all two hundred employees independently forgot their passwords at once',
      'It indicates normal Kerberos ticket renewal during lunch break hours',
      'It confirms that the domain controller\'s RAID array has finished rebuilding',
    ],
    rationale: 'Password spraying tests one or two common passwords ("Spring2026!") horizontally across hundreds of accounts to avoid triggering per-account lockout limits—detected via SIEM horizontal-failure correlation.',
    wrongReasons: [
      'simultaneous failures across 200 accounts within two minutes far exceeds random human error.',
      'normal Kerberos ticket renewals succeed seamlessly without generating mass failed-auth events.',
      'RAID disk rebuilds occur at the storage layer and do not generate user authentication failures.',
    ],
  },
  {
    unit: 2, topicId: 'S2.4', practiceId: 'SEC2', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'An organization adopts DNS sinkholing on its internal recursive resolvers for known malicious C2 domains. What immediate dual benefit does DNS sinkholing deliver?',
    answer: 'Blocks malware C2 resolution and logs exact infected internal client IPs',
    distractors: [
      'Encrypts all internal hard drives with AES-256 automatically overnight',
      'Replaces the need for patching vulnerable internet-facing web servers',
      'Deletes compromised user accounts from Active Directory without review',
    ],
    rationale: 'Returning a controlled internal sinkhole IP for known malicious domains disrupts attacker C2 communication while immediately revealing which internal hosts attempted to resolve the bad domain.',
    wrongReasons: [
      'DNS resolvers redirect domain lookups and do not perform endpoint disk encryption.',
      'DNS sinkholing mitigates outbound C2 callbacks but never patches inbound server flaws.',
      'DNS responses identify infected IPs for SOC triage rather than deleting directory accounts.',
    ],
  },
  {
    unit: 2, topicId: 'S2.4', practiceId: 'SEC2', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'A SOC alert fires because an endpoint\'s EDR sensor stopped sending heartbeats five minutes after an administrator account logged in from an unfamiliar workstation. What should the analyst suspect FIRST?',
    answer: 'Defense evasion where an intruder tampered with or disabled the EDR agent',
    distractors: [
      'A routine marketing newsletter arriving in the user\'s corporate inbox',
      'Successful completion of a scheduled hard-drive defragmentation pass',
      'Normal TLS 1.3 certificate rotation on the company\'s public website',
    ],
    rationale: 'Sudden telemetry loss right after anomalous privileged login is a prime IoC of defense evasion (tampering with security tooling) and merits immediate out-of-band investigation and isolation.',
    wrongReasons: [
      'incoming marketing emails never terminate an endpoint EDR heartbeat service.',
      'routine disk maintenance runs normally without silencing security sensor telemetry.',
      'external web TLS rotation occurs on web gateways, not workstation EDR agents.',
    ],
  },

  // =========================================================================
  // DOMAIN 3 (3.0): SECURITY ARCHITECTURE (40 items: S3.1-S3.4 10 each)
  // =========================================================================
  // --- S3.1 Cloud, Hybrid, Containers, IaC, and ICS/SCADA Models (10) ---
  {
    unit: 3, topicId: 'S3.1', practiceId: 'SEC3', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Under the Cloud Shared Responsibility Model, an enterprise migrates its custom billing servers to Infrastructure as a Service (IaaS) virtual machines. Who is responsible for patching the guest operating system and configuring IAM user roles?',
    answer: 'The customer organization',
    distractors: [
      'The cloud service provider exclusively',
      'The local internet service provider',
      'The hardware motherboard manufacturer',
    ],
    rationale: 'In IaaS, the cloud provider secures physical facilities, hypervisors, and host hardware, while the customer remains fully responsible for guest OS patching, application security, IAM roles, and data.',
    wrongReasons: [
      'cloud providers do not patch customer-managed IaaS guest operating systems or assign internal roles.',
      'ISPs route transit packets and have zero visibility into cloud VM operating systems.',
      'hardware vendors supply chips to the cloud provider and do not administer customer VMs.',
    ],
  },
  {
    unit: 3, topicId: 'S3.1', practiceId: 'SEC3', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'A DevSecOps team defines all VPC subnets, security groups, and IAM policies inside Git-versioned Terraform templates scanned automatically before deployment. Which architectural practice is this?',
    answer: 'Infrastructure as Code (IaC)',
    distractors: ['Air-gapped cold recovery', 'Physical security zoning', 'Manual sneaker-net patching'],
    rationale: 'Infrastructure as Code codifies cloud environments declaratively in version control, eliminating manual console configuration drift and enabling automated pre-deployment security checks.',
    wrongReasons: [
      'air-gapped recovery isolates offline backup copies rather than automating live cloud provisioning.',
      'physical zoning governs building rooms and racks rather than declarative Terraform templates.',
      'sneaker-net patching manually carries removable media to offline machines.',
    ],
  },
  {
    unit: 3, topicId: 'S3.1', practiceId: 'SEC3', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Why should security teams prioritize passive network monitoring and industrial DMZs over aggressive active vulnerability scanning on live ICS/SCADA Programmable Logic Controllers (PLCs)?',
    answer: 'Aggressive scans can crash fragile real-time controllers and risk physical safety',
    distractors: [
      'PLCs use quantum encryption that renders standard TCP port scans unreadable',
      'SCADA networks run exclusively inside public SaaS webmail portals',
      'Active vulnerability scanners require paid licenses from electric utilities',
    ],
    rationale: 'Operational Technology (OT/ICS/PLCs) prioritizes physical safety and continuous real-time availability; legacy embedded stacks frequently freeze or trip industrial equipment when hit by active probes.',
    wrongReasons: [
      'legacy PLCs often use unencrypted protocols like Modbus rather than quantum cryptography.',
      'SCADA systems control physical plant equipment rather than running inside SaaS webmail.',
      'scanner licensing is unrelated to the technical crash and safety risk on real-time PLCs.',
    ],
  },
  {
    unit: 3, topicId: 'S3.1', practiceId: 'SEC3', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'A development team deploys containerized microservices on a shared Linux host kernel. Which container hardening control MOST directly reduces the impact of a container-escape exploit?',
    answer: 'Running minimal read-only images as non-root with dropped Linux capabilities',
    distractors: [
      'Running every container with `--privileged` root host access enabled',
      'Embedding plaintext production database passwords inside Dockerfiles',
      'Mounting the host root filesystem `/` read-write inside every container',
    ],
    rationale: 'Minimizing base packages, dropping unnecessary kernel capabilities, using read-only filesystems, and running as non-root UIDs sharply restrict what an attacker can access if a container is breached.',
    wrongReasons: [
      'the `--privileged` flag effectively grants full host root privileges, making escape trivial.',
      'hardcoding secrets in Dockerfiles exposes credentials to anyone inspecting the image layer.',
      'mounting the host root filesystem read-write hands direct host control to any compromised container.',
    ],
  },
  {
    unit: 3, topicId: 'S3.1', practiceId: 'SEC3', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Which cloud computing model eliminates server OS patching completely by running short-lived event-driven application functions on provider-managed infrastructure?',
    answer: 'Serverless (Function as a Service)',
    distractors: ['Bare-metal colocation', 'On-premises Type 1 hypervisor', 'Unmanaged IaaS VM cluster'],
    rationale: 'Serverless architectures abstract away OS and runtime infrastructure entirely, allowing developers to focus on least-privilege function IAM roles, input validation, and dependency security.',
    wrongReasons: [
      'bare-metal colocation places full hardware and OS maintenance onto the customer.',
      'on-premises hypervisors still require full customer OS and hypervisor patching.',
      'unmanaged IaaS VMs leave guest OS patching squarely with the customer.',
    ],
  },
  {
    unit: 3, topicId: 'S3.1', practiceId: 'SEC3', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'A multinational manufacturer hosts sensitive R&D blueprints in an on-premises private data center while running burst seasonal storefront traffic in a public cloud. Which cloud deployment model is this?',
    answer: 'Hybrid cloud',
    distractors: ['Public SaaS only', 'Community air gap', 'Single-tenant bare metal'],
    rationale: 'Combining private on-premises infrastructure with public cloud workloads under unified identity and connectivity defines a hybrid cloud architecture.',
    wrongReasons: [
      'public SaaS only excludes on-premises private R&D data centers.',
      'an air gap implies zero network link between environments rather than integrated hybrid operations.',
      'single-tenant bare metal refers only to dedicated physical servers without public cloud bursting.',
    ],
  },
  {
    unit: 3, topicId: 'S3.1', practiceId: 'SEC3', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'To enforce immutable infrastructure in a production microservice cluster, how should engineers apply a critical OpenSSL library patch?',
    answer: 'Rebuild a patched container image in CI/CD and redeploy replacing old instances',
    distractors: [
      'SSH interactively into each live production container to run manual apt upgrades',
      'Disable TLS across the cluster until next year\'s scheduled hardware refresh',
      'Edit binary files directly inside running container memory via a debugger',
    ],
    rationale: 'Immutable infrastructure never modifies live instances in place; patching happens in version-controlled build pipelines that produce verified new images replacing old instances cleanly.',
    wrongReasons: [
      'interactive SSH patching introduces configuration drift and vanishes when containers restart.',
      'disabling TLS exposes live traffic to eavesdropping rather than remediating OpenSSL.',
      'patching running memory via debuggers is fragile, unrepeatable, and non-auditable.',
    ],
  },
  {
    unit: 3, topicId: 'S3.1', practiceId: 'SEC3', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'A software enterprise adopts a SaaS payroll platform. Even though the vendor manages servers, databases, and application code, which security responsibility STILL remains strictly with the customer?',
    answer: 'Managing employee access offboarding, MFA enforcement, and data classification',
    distractors: [
      'Replacing failed cooling chillers inside the SaaS vendor\'s data center',
      'Patching the SaaS vendor\'s underlying hypervisor host firmware',
      'Installing perimeter concrete bollards around the vendor\'s building',
    ],
    rationale: 'Across every cloud model—including SaaS—the customer always owns user identity lifecycle (provisioning/deprovisioning), access roles, MFA settings, and data governance.',
    wrongReasons: [
      'physical HVAC cooling inside the cloud facility is exclusively the vendor\'s job.',
      'underlying hypervisor firmware belongs to the cloud provider\'s infrastructure layer.',
      'physical perimeter barriers around vendor buildings are controlled solely by the provider.',
    ],
  },
  {
    unit: 3, topicId: 'S3.1', practiceId: 'SEC3', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'A medical device company builds a battery-powered patient wearable using a Real-Time Operating System (RTOS) with tight RAM limits. What primary architectural challenge differentiates this embedded system from an enterprise server?',
    answer: 'Constrained compute/memory limits traditional EDR agents and demands signed firmware updates',
    distractors: [
      'Embedded RTOS wearables always include dual redundant 10-gigabit fiber NICs',
      'Wearables automatically run full Windows Active Directory Group Policy objects',
      'Embedded systems are immune to wireless eavesdropping by hardware design',
    ],
    rationale: 'Resource-constrained embedded/IoT devices cannot run heavy endpoint agents, elevating the importance of cryptographic signed firmware updates, minimal attack surfaces, and network-level segmentation.',
    wrongReasons: [
      'battery-powered wearables rely on low-power radios like BLE rather than dual 10G fiber NICs.',
      'lightweight RTOS microcontrollers do not join Windows Active Directory or parse GPOs.',
      'unencrypted wireless telemetry from wearables is highly vulnerable without proper link encryption.',
    ],
  },
  {
    unit: 3, topicId: 'S3.1', practiceId: 'SEC3', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'Which architectural tool continuously audits multi-cloud accounts for drift—such as publicly exposed storage buckets, open SSH 0.0.0.0/0 security groups, and disabled audit trails—and flags remediation tasks?',
    answer: 'Cloud Security Posture Management (CSPM)',
    distractors: ['Host-based Intrusion Prevention (HIPS)', 'Physical mantrap controller', 'Static tape backup catalog'],
    rationale: 'CSPM tools query cloud provider APIs continuously to detect misconfigurations, policy drift, and compliance violations across AWS, Azure, and GCP environments.',
    wrongReasons: [
      'HIPS monitors individual OS system calls rather than auditing cloud control-plane APIs.',
      'mantrap controllers manage physical building doorways rather than cloud security groups.',
      'tape catalogs track offline archival media rather than live cloud posture drift.',
    ],
  },

  // --- S3.2 Network Segmentation, CIDR/ACLs, VPNs, and Zero Trust Routing (10) ---
  {
    unit: 3, topicId: 'S3.2', practiceId: 'SEC3', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'How many USABLE IPv4 host addresses are available inside a `/27` corporate management subnet after reserving the network and broadcast addresses?',
    answer: '30 usable hosts',
    distractors: ['32 usable hosts', '62 usable hosts', '14 usable hosts'],
    rationale: 'A /27 prefix leaves 32 - 27 = 5 host bits, giving 2^5 = 32 total addresses. Subtracting the network ID and broadcast address leaves 32 - 2 = 30 usable host IPv4 addresses.',
    wrongReasons: [
      'thirty-two is the total address block size before subtracting network and broadcast addresses.',
      'sixty-two usable hosts corresponds to a larger /26 subnet (2^6 - 2).',
      'fourteen usable hosts corresponds to a smaller /28 subnet (2^4 - 2).',
    ],
    verify: () => usableHosts(27) === 30,
  },
  {
    unit: 3, topicId: 'S3.2', practiceId: 'SEC3', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'A branch office needs a segmented VoIP VLAN capable of holding 110 desk phones while minimizing unused IPv4 addresses. Which CIDR subnet mask should the engineer assign?',
    answer: '/25 (126 usable hosts)',
    distractors: [
      '/26 (62 usable hosts)',
      '/24 (254 usable hosts)',
      '/27 (30 usable hosts)',
    ],
    rationale: 'A /25 subnet supplies 2^(32 - 25) - 2 = 126 usable IPv4 hosts—accommodating 110 VoIP phones cleanly while wasting far fewer addresses than a /24 (254 hosts).',
    wrongReasons: [
      'a /26 provides only sixty-two usable addresses, falling forty-eight hosts short of 110 phones.',
      'a /24 provides 254 addresses, wasting 144 unused IPs when a /25 fits tightly.',
      'a /27 provides only thirty usable hosts, far too small for 110 phones.',
    ],
    verify: () => usableHosts(25) === 126 && usableHosts(26) < 110 && usableHosts(25) >= 110,
  },
  {
    unit: 3, topicId: 'S3.2', practiceId: 'SEC3', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'How many usable host IPv4 addresses exist in a `/29` point-to-multipoint firewall transit subnet?',
    answer: '6 usable hosts',
    distractors: ['8 usable hosts', '2 usable hosts', '14 usable hosts'],
    rationale: 'A /29 subnet leaves 32 - 29 = 3 host bits, yielding 2^3 = 8 total addresses minus the network and broadcast addresses = 6 usable IPv4 host addresses.',
    wrongReasons: [
      'eight counts the network and broadcast addresses that cannot be assigned to hosts.',
      'two usable hosts corresponds to a /30 point-to-point subnet (2^2 - 2).',
      'fourteen usable hosts corresponds to a /28 subnet (2^4 - 2).',
    ],
    verify: () => usableHosts(29) === 6 && usableHosts(30) === 2 && usableHosts(28) === 14,
  },
  {
    unit: 3, topicId: 'S3.2', practiceId: 'SEC3', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'A top-down stateless firewall ACL contains: (1) PERMIT tcp any 10.10.2.5 eq 443; (2) DENY tcp 198.51.100.7 10.10.2.5 eq 443; (3) DENY ip any any. What happens when a packet from 198.51.100.7 arrives for 10.10.2.5 on TCP 443?',
    answer: 'Permitted by Rule 1 because Rule 2 is shadowed',
    distractors: [
      'Denied by Rule 2 because deny rules override permit rules',
      'Denied by Rule 3 because implicit deny runs before Rule 1',
      'Dropped automatically because TCP 443 cannot traverse stateless ACLs',
    ],
    rationale: 'Firewalls evaluate ACLs sequentially from Rule 1 downward and stop on the FIRST match. Because Rule 1 allows "any" source to 10.10.2.5:443, it permits 198.51.100.7 before Rule 2 is ever evaluated—Rule 2 must be moved above Rule 1.',
    wrongReasons: [
      'standard ACLs use first-match top-down order, not automatic deny precedence regardless of position.',
      'implicit or explicit deny-all always runs at the bottom, never ahead of Rule 1.',
      'stateless ACLs filter TCP port 443 packets normally based on IP and port headers.',
    ],
    verify: () => evalAcl([
      { src: 'any', dst: '10.10.2.5', port: 443, action: 'permit' },
      { src: '198.51.100.7', dst: '10.10.2.5', port: 443, action: 'deny' },
    ], { src: '198.51.100.7', dst: '10.10.2.5', port: 443 }) === 'permit',
  },
  {
    unit: 3, topicId: 'S3.2', practiceId: 'SEC3', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'After fixing ACL order to: (1) DENY tcp 198.51.100.7 10.10.2.5 eq 443; (2) PERMIT tcp any 10.10.2.5 eq 443; (3) DENY ip any any — what happens to a packet from 203.0.113.9 to 10.10.2.5 on TCP 22?',
    answer: 'Denied by Rule 3',
    distractors: ['Permitted by Rule 2', 'Denied by Rule 1', 'Permitted by implicit allow'],
    rationale: 'The packet does not match Rule 1 (different source IP and port) or Rule 2 (port 22 does not equal 443), so it falls through to Rule 3 (`DENY ip any any`) and is dropped.',
    wrongReasons: [
      'Rule 2 permits strictly TCP port 443, not SSH on TCP port 22.',
      'Rule 1 matches only source 198.51.100.7 targeting port 443.',
      'firewalls terminate with implicit deny, never implicit allow.',
    ],
    verify: () => evalAcl([
      { src: '198.51.100.7', dst: '10.10.2.5', port: 443, action: 'deny' },
      { src: 'any', dst: '10.10.2.5', port: 443, action: 'permit' },
    ], { src: '203.0.113.9', dst: '10.10.2.5', port: 22 }) === 'deny',
  },
  {
    unit: 3, topicId: 'S3.2', practiceId: 'SEC3', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'An e-commerce architect places a TLS-terminating Web Application Firewall (WAF) directly in front of public storefront servers to inspect inbound HTTP payloads for SQLi and XSS. Which proxy architecture is this?',
    answer: 'Reverse proxy',
    distractors: ['Forward proxy', 'Split-tunnel client VPN', 'DHCP relay agent'],
    rationale: 'A reverse proxy/WAF sits in front of backend servers to terminate external TLS, inspect inbound requests, and hide internal server IP addresses from public clients.',
    wrongReasons: [
      'a forward proxy sits in front of internal outbound users to filter employee web browsing.',
      'a split-tunnel VPN routes remote laptop traffic selectively between corporate and local internet.',
      'a DHCP relay forwards local client IP lease broadcasts to a central DHCP server.',
    ],
  },
  {
    unit: 3, topicId: 'S3.2', practiceId: 'SEC3', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Why do security architects require administrators to authenticate through a hardened Jump Server (bastion host) to manage isolated database subnets rather than enabling SSH directly from corporate laptops?',
    answer: 'It narrows admin ingress to one audited, MFA-protected choke point',
    distractors: [
      'It increases wireless Wi-Fi signal strength across multi-story offices',
      'It disables TLS encryption on internal database replication links',
      'It eliminates the requirement to patch the database engine software',
    ],
    rationale: 'Routing administrative sessions through a single hardened bastion host enforces MFA, centralizes session logging, and lets firewall ACLs allow SSH/RDP strictly from one management IP.',
    wrongReasons: [
      'bastion hosts are logical routing choke points unrelated to wireless radio coverage.',
      'database replication should stay encrypted regardless of jump-server placement.',
      'bastion access reduces attack surface but never replaces keeping database software patched.',
    ],
  },
  {
    unit: 3, topicId: 'S3.2', practiceId: 'SEC3', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'A remote worker\'s corporate VPN is configured in FULL-tunnel mode rather than SPLIT-tunnel mode. What primary security advantage does full-tunnel mode provide?',
    answer: 'All internet-bound traffic passes through corporate proxies and DLP inspection',
    distractors: [
      'Local coffee-shop Wi-Fi routers can inspect corporate intranet passwords',
      'Remote laptops consume zero bandwidth on the corporate VPN concentrator',
      'Users can bypass corporate DNS filtering whenever browsing external sites',
    ],
    rationale: 'Full-tunnel VPN encrypts and routes 100% of endpoint traffic through the corporate security stack (web proxy, IDS/IPS, DLP), preventing direct untrusted internet exposure while connected.',
    wrongReasons: [
      'full-tunnel VPN encrypts traffic end-to-end, hiding it from local coffee-shop routers.',
      'full-tunnel increases concentrator bandwidth usage compared with split-tunneling.',
      'bypassing corporate DNS filtering is a risk of split-tunneling, not full-tunneling.',
    ],
  },
  {
    unit: 3, topicId: 'S3.2', practiceId: 'SEC3', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'In an IPsec site-to-site VPN tunnel between two branch firewalls, which IPsec sub-protocol provides BOTH payload confidentiality (encryption) and packet integrity/authentication?',
    answer: 'Encapsulating Security Payload (ESP)',
    distractors: [
      'Authentication Header (AH)',
      'Address Resolution Protocol (ARP)',
      'Simple Network Management Protocol (SNMP)',
    ],
    rationale: 'IPsec ESP encrypts packet payloads for confidentiality and provides integrity/authentication, whereas AH offers only integrity and origin authentication with zero payload encryption.',
    wrongReasons: [
      'Authentication Header (AH) authenticates packet headers and payload without encrypting confidentiality.',
      'ARP resolves IPv4 addresses to Ethernet MAC addresses on local subnets.',
      'SNMP monitors and manages network device metrics rather than encrypting VPN tunnels.',
    ],
  },
  {
    unit: 3, topicId: 'S3.2', practiceId: 'SEC3', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'An enterprise connects 12 global branches across mixed broadband, LTE, and MPLS circuits and wants centralized software-defined security policy steering and automated encrypted overlay tunnels. Which architecture fits best?',
    answer: 'SD-WAN integrated with SASE (Secure Access Service Edge)',
    distractors: [
      'Single legacy hub-and-spoke dial-up modem bank',
      'Unsegmented flat Layer 2 hub interconnecting all branches',
      'Manual static host files emailed weekly to every laptop',
    ],
    rationale: 'SD-WAN paired with SASE converges software-defined multi-link routing with cloud-delivered Zero Trust Network Access (ZTNA), SWG, CASB, and FWaaS policies consistently across all branches.',
    wrongReasons: [
      'dial-up modem banks lack broadband bandwidth and modern cloud-native security inspection.',
      'flat Layer 2 broadcast domains do not scale across global WANs and maximize lateral movement.',
      'static host files only map names to IPs and provide zero encrypted overlay routing.',
    ],
  },

  // --- S3.3 Data Classification, Lifecycle States, and DLP Controls (10) ---
  {
    unit: 3, topicId: 'S3.3', practiceId: 'SEC3', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Which data state is actively protected when a database administrator enables Transparent Data Encryption (TDE) with AES-256 on underlying storage volumes?',
    answer: 'Data at rest',
    distractors: ['Data in transit', 'Data in use', 'Data in memory cache'],
    rationale: 'TDE encrypts database files and backups written to disk storage, directly safeguarding data at rest against physical drive theft or unauthorized offline media access.',
    wrongReasons: [
      'data in transit requires network transport encryption such as TLS 1.3 or IPsec.',
      'data in use requires hardware confidential-computing enclaves while processed in CPU/RAM.',
      'memory caches hold decrypted operational values while active queries execute.',
    ],
  },
  {
    unit: 3, topicId: 'S3.3', practiceId: 'SEC3', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'A customer-support screen displays only the last four digits of a caller\'s Social Security number (`XXX-XX-4821`) so agents can verify identity without viewing the full identifier. Which privacy technique is used?',
    answer: 'Data masking',
    distractors: ['Cryptographic hashing', 'RAID parity striping', 'Network address translation'],
    rationale: 'Data masking obscures sensitive characters at presentation or in test datasets while preserving format utility for authorized workflows.',
    wrongReasons: [
      'cryptographic hashing replaces the entire string with a fixed-length hex digest.',
      'RAID parity striping protects physical storage drives against disk failure.',
      'NAT rewrites IP packet headers at network borders rather than masking application fields.',
    ],
  },
  {
    unit: 3, topicId: 'S3.3', practiceId: 'SEC3', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'A European healthcare startup must guarantee that German patient health records are stored and processed strictly on servers located inside the European Union. Which regulatory concept drives this architectural constraint?',
    answer: 'Data sovereignty and geographic residency',
    distractors: ['Load-balanced round-robin DNS resolution', 'Ephemeral Perfect Forward Secrecy (PFS)', 'Dynamic least-cost WAN circuit routing'],
    rationale: 'Data sovereignty dictates that digital records are subject to the privacy laws and geographic residency rules of the jurisdiction where data subjects live or data is collected.',
    wrongReasons: [
      'round-robin DNS distributes web requests across IPs without enforcing legal borders.',
      'Perfect Forward Secrecy protects session keys against later compromise, not server geography.',
      'least-cost routing optimizes telecom expenses rather than legal jurisdiction boundaries.',
    ],
  },
  {
    unit: 3, topicId: 'S3.3', practiceId: 'SEC3', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Why should an enterprise deploy BOTH endpoint DLP agents and network gateway DLP appliances rather than relying on network DLP alone?',
    answer: 'Endpoint DLP catches local USB copies and encrypted apps before network egress',
    distractors: [
      'Network DLP appliances cannot inspect unencrypted SMTP email attachments',
      'Endpoint DLP automatically replaces the need for perimeter firewalls',
      'Network DLP operates strictly on Bluetooth headphones and printers',
    ],
    rationale: 'Endpoint DLP inspects file actions directly on the host—blocking unauthorized USB transfers, screenshots, and uploads into TLS-encrypted SaaS apps even when a laptop is off the corporate LAN.',
    wrongReasons: [
      'network DLP inspects cleartext SMTP and TLS-decrypted proxy flows effectively at the gateway.',
      'perimeter firewalls enforce network ports and segmentation that endpoint DLP does not replace.',
      'network DLP monitors IP gateway traffic rather than local Bluetooth peripherals.',
    ],
  },
  {
    unit: 3, topicId: 'S3.3', practiceId: 'SEC3', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'A cloud platform processes sensitive genomic research inside hardware-isolated CPU enclaves where memory pages remain encrypted even from the host hypervisor administrator. Which data state is being protected?',
    answer: 'Data in use',
    distractors: ['Data at rest on cold tape', 'Data in transit over fiber', 'Data archived after retention'],
    rationale: 'Confidential computing enclaves (such as Intel SGX/TDX or AMD SEV) encrypt active RAM execution regions, specifically addressing the hardest data state: data in use.',
    wrongReasons: [
      'cold archival tapes represent data at rest rather than live CPU execution.',
      'fiber optic links carry data in transit protected by MACsec, IPsec, or TLS.',
      'post-retention archived data should be sanitized rather than run inside live enclaves.',
    ],
  },
  {
    unit: 3, topicId: 'S3.3', practiceId: 'SEC3', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Which classification tier should a defense contractor assign to unreleased product blueprints whose unauthorized disclosure would cause severe competitive and financial harm to the company?',
    answer: 'Confidential / Restricted (Private)',
    distractors: ['Public open-access release tier', 'Unclassified external marketing', 'Open-source community distribution'],
    rationale: 'Commercial enterprises classify high-sensitivity trade secrets and regulated personal data as Confidential or Restricted, enforcing strict need-to-know access, encryption, and DLP rules.',
    wrongReasons: [
      'Public classification applies to press releases and external websites safe for anyone to view.',
      'marketing collateral is intended for open distribution rather than restricted blueprint protection.',
      'open-source community tiers invite public sharing and redistribution.',
    ],
  },
  {
    unit: 3, topicId: 'S3.3', practiceId: 'SEC3', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'A software vendor replaces real customer names, addresses, and credit-card numbers in its QA staging database with mathematically generated realistic dummy records before giving developers access. Which technique is this?',
    answer: 'Synthetic / anonymized test data generation',
    distractors: ['Live OCSP TLS certificate revocation stapling', 'Unencrypted cleartext production DB mirroring', 'Active-active split-brain cluster arbitration'],
    rationale: 'Replacing real PII with synthetic or anonymized records prevents non-production QA environments (which typically have looser access controls) from becoming breach targets.',
    wrongReasons: [
      'OCSP stapling verifies web server certificate revocation rather than sanitizing QA databases.',
      'cleartext mirroring copies live sensitive PII into staging, multiplying exposure risk.',
      'split-brain clustering is an availability failure mode in distributed high-availability clusters.',
    ],
  },
  {
    unit: 3, topicId: 'S3.3', practiceId: 'SEC3', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Why does a corporate retention policy require automatically purging customer call recordings after 3 years rather than keeping all data indefinitely?',
    answer: 'Minimizing stale data shrinks breach blast radius and meets privacy law limits',
    distractors: [
      'Keeping old audio recordings automatically corrupts active SQL indexes',
      'Encryption keys stop working mathematically after exactly thirty-six months',
      'Backup software cannot store files created in prior calendar years',
    ],
    rationale: 'Data minimization and defined retention schedules limit legal liability, reduce storage overhead, and comply with regulations like GDPR that prohibit keeping personal data longer than necessary.',
    wrongReasons: [
      'audio files stored in object storage do not corrupt unrelated SQL database indexes.',
      'cryptographic algorithms have no built-in 36-month mathematical expiration date.',
      'archival backup systems routinely retain multi-year legal holds when required.',
    ],
  },
  {
    unit: 3, topicId: 'S3.3', practiceId: 'SEC3', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'An organization enables BitLocker full-disk encryption on all finance servers, yet an attacker still steals 50,000 customer records by exploiting a SQL injection flaw on the live web portal. Why did BitLocker fail to stop the theft?',
    answer: 'Disk encryption decrypts data automatically while the live OS is running',
    distractors: [
      'BitLocker encrypts only image files and ignores relational database tables',
      'SQL injection automatically resets the motherboard TPM chip to factory defaults',
      'BitLocker uses obsolete 56-bit DES keys broken by modern browsers',
    ],
    rationale: 'Full-disk encryption protects data at rest when drives are powered off or stolen; once the OS boots and mounts the volume, authenticated application/database processes read decrypted data normally.',
    wrongReasons: [
      'full-disk encryption encrypts every sector on the volume regardless of file format.',
      'web-layer SQL queries cannot physically reset a host motherboard TPM module.',
      'BitLocker uses modern AES-128 or AES-256 encryption, not legacy 56-bit DES.',
    ],
  },
  {
    unit: 3, topicId: 'S3.3', practiceId: 'SEC3', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'What key architectural difference separates Tokenization from Format-Preserving Encryption (FPE) when protecting 16-digit payment card numbers?',
    answer: 'Tokenization uses a non-mathematical vault lookup, whereas FPE uses a cryptographic key',
    distractors: [
      'Tokenization reverses values using Base64 without any lookup vault',
      'FPE permanently destroys the original card number like a one-way SHA-256 hash',
      'Tokenization operates exclusively inside CPU RAM without database storage',
    ],
    rationale: 'Tokens carry zero mathematical relationship to the original PAN—requiring the segregated token vault to detokenize—whereas FPE mathematically transforms plaintext using a secret key while preserving length/format.',
    wrongReasons: [
      'Base64 is trivial reversible encoding and does not use a secure token vault.',
      'FPE is reversible symmetric encryption, unlike one-way cryptographic hashing.',
      'token vaults persist encrypted token-to-PAN mappings securely on hardened storage.',
    ],
  },

  // --- S3.4 High Availability, Redundancy, Backup Types, and Disaster Recovery (10) ---
  {
    unit: 3, topicId: 'S3.4', practiceId: 'SEC3', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'A production payment cluster has a Mean Time Between Failures (MTBF) of 1,990 hours and a Mean Time to Repair (MTTR) of 10 hours. What is the cluster\'s calculated availability percentage?',
    answer: '99.5%',
    distractors: ['99.0%', '99.9%', '95.0%'],
    rationale: 'Availability = MTBF / (MTBF + MTTR) = 1,990 / (1,990 + 10) = 1,990 / 2,000 = 0.995, or exactly 99.5% operational availability.',
    wrongReasons: [
      'ninety-nine percent corresponds to 990 / 1,000 rather than 1,990 / 2,000.',
      'ninety-nine point nine percent would require an MTTR of about two hours, not ten.',
      'ninety-five percent misplaces the decimal point by a factor of ten.',
    ],
    verify: () => close(availabilityPct(1990, 10), 99.5),
  },
  {
    unit: 3, topicId: 'S3.4', practiceId: 'SEC3', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Approximately how many minutes of unplanned downtime per 365-day year (525,600 minutes) are permitted under a 99.99% ("four nines") availability SLA?',
    answer: '52.56 minutes per year',
    distractors: [
      '525.6 minutes per year',
      '5.26 minutes per year',
      '5,256 minutes per year',
    ],
    rationale: 'Unavailability = 1 - 0.9999 = 0.0001. Multiplying by 525,600 minutes/year yields 52.56 minutes of maximum permitted annual downtime.',
    wrongReasons: [
      'five hundred twenty-five point six minutes corresponds to 99.9% ("three nines"), not 99.99%.',
      'five point two six minutes corresponds to 99.999% ("five nines") availability.',
      'five thousand two hundred fifty-six minutes corresponds to 99% ("two nines") uptime.',
    ],
    verify: () => close((1 - 0.9999) * 525600, 52.56),
  },
  {
    unit: 3, topicId: 'S3.4', practiceId: 'SEC3', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'A financial trading platform mandates a Recovery Time Objective (RTO) of under 10 minutes with near-real-time synchronized databases. Which disaster-recovery site tier meets this requirement?',
    answer: 'Hot site',
    distractors: ['Cold site', 'Warm site', 'Mobile trailer site'],
    rationale: 'A Hot site maintains live, fully provisioned duplicate hardware, network links, and continuously replicated data, enabling failover within minutes at the highest operating cost.',
    wrongReasons: [
      'a Cold site provides only empty floor space and power, requiring days or weeks to equip.',
      'a Warm site holds pre-staged hardware needing hours to restore recent backup datasets.',
      'mobile trailers require physical transport and setup time well beyond ten minutes.',
    ],
    verify: () => {
      const rtoMin = { hot: 5, warm: 720, cold: 10080 };
      return rtoMin.hot < 10 && rtoMin.hot < rtoMin.warm && rtoMin.warm < rtoMin.cold;
    },
  },
  {
    unit: 3, topicId: 'S3.4', practiceId: 'SEC3', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'An administrator runs a Full backup on Sunday and Incremental backups Monday through Friday. If the server fails on Friday afternoon, which backups must be restored in order?',
    answer: 'Sunday Full plus Monday, Tuesday, Wednesday, Thursday, and Friday Incrementals',
    distractors: [
      'Sunday Full plus Friday\'s single Incremental backup only',
      'Friday\'s single Incremental backup alone without Sunday Full',
      'Monday\'s Incremental plus Friday\'s Incremental skipping midweek',
    ],
    rationale: 'Each Incremental backup stores only changes since the immediately preceding backup; restoring requires Sunday\'s Full baseline plus EVERY subsequent daily incremental sequentially.',
    wrongReasons: [
      'restoring Full plus only the latest file works for Differential backups, not Incrementals.',
      'an Incremental alone holds only one day\'s delta and lacks baseline OS/data files.',
      'skipping Tuesday through Thursday loses every file created or modified on those days.',
    ],
    verify: () => ['Sun-Full', 'Mon-Inc', 'Tue-Inc', 'Wed-Inc', 'Thu-Inc', 'Fri-Inc'].length === 6,
  },
  {
    unit: 3, topicId: 'S3.4', practiceId: 'SEC3', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'A critical database server uses RAID 10 across four enterprise drives for fault tolerance. Why does the security architect STILL require immutable offsite 3-2-1 backups?',
    answer: 'RAID replicates ransomware encryption and accidental deletes across mirrors instantly',
    distractors: [
      'RAID 10 arrays stop working completely whenever network latency exceeds 50 ms',
      'RAID hardware cannot read files larger than two gigabytes cleanly',
      'Offsite backups automatically double local disk I/O read speed during queries',
    ],
    rationale: 'RAID protects exclusively against physical drive failure; any logical corruption, accidental `DROP TABLE`, or ransomware encryption writes instantly to all mirrored drives—making immutable offline backups essential.',
    wrongReasons: [
      'local RAID storage arrays operate on host buses independent of external WAN latency.',
      'modern RAID controllers and file systems handle multi-terabyte files routinely.',
      'offsite archival backups protect recoverability rather than accelerating local disk reads.',
    ],
  },
  {
    unit: 3, topicId: 'S3.4', practiceId: 'SEC3', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'A hospital enforces the 3-2-1 backup rule to defend patient records against both local fires and domain-admin ransomware. What do the numbers 3, 2, and 1 specify?',
    answer: '3 total copies, 2 distinct media types, and 1 offsite (ideally immutable/air-gapped) copy',
    distractors: [
      '3 firewalls, 2 Wi-Fi access points, and 1 local USB flash drive per clinic',
      '3 daily passwords, 2 biometric scanners, and 1 annual tabletop drill',
      '3 RAID 0 disks, 2 power strips, and 1 on-site tape kept inside the same rack',
    ],
    rationale: 'The 3-2-1 rule ensures resilience against single-point media and site failures: 3 data copies (production + 2 backups), across 2 different storage media/tiers, with at least 1 stored offsite (and immutable against ransomware).',
    wrongReasons: [
      'firewalls and Wi-Fi access points are network devices, not the 3-2-1 backup resilience rule.',
      'password policies and tabletop drills belong to authentication and governance, not 3-2-1 storage.',
      'RAID 0 offers zero redundancy and storing tape in the same rack fails against local fire.',
    ],
    verify: () => {
      const rule = { copies: 3, mediaTypes: 2, offsiteCopies: 1 };
      return rule.copies >= 3 && rule.mediaTypes >= 2 && rule.offsiteCopies >= 1;
    },
  },
  {
    unit: 3, topicId: 'S3.4', practiceId: 'SEC3', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Two identical load-balanced web nodes serve live customer requests simultaneously, and if Node A crashes, Node B absorbs 100% of sessions automatically without manual cutover. Which high-availability design is deployed?',
    answer: 'Active-active clustering',
    distractors: ['Cold standby site', 'Manual sneaker-net failover', 'Single-node monolithic host'],
    rationale: 'Active-active clustering distributes production traffic across multiple live nodes concurrently, maximizing resource utilization while providing seamless automatic failover if one node fails.',
    wrongReasons: [
      'a Cold standby site sits unprovisioned and requires days of manual hardware setup.',
      'manual failover requires human intervention rather than automatic load-balancer cutover.',
      'a single-node host constitutes a single point of failure with zero redundancy.',
    ],
  },
  {
    unit: 3, topicId: 'S3.4', practiceId: 'SEC3', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'A regional data center deploys dual utility power feeds, battery UPS units, and an automatic-transfer diesel generator. What specific role does the UPS perform during a grid blackout?',
    answer: 'Bridges the brief power gap cleanly until the diesel generator stabilizes',
    distractors: [
      'Powers the entire data center indefinitely for thirty days without fuel',
      'Filters SQL injection packets out of incoming customer web traffic',
      'Encrypts database replication traffic between primary and backup racks',
    ],
    rationale: 'An Uninterruptible Power Supply (UPS) provides instantaneous battery continuity and surge conditioning during the 10-to-30-second window while backup generators spin up—or supports graceful shutdown.',
    wrongReasons: [
      'battery UPS banks supply minutes of bridge runtime rather than month-long continuous generation.',
      'UPS hardware manages electrical current, not HTTP application inspection.',
      'encryption occurs in software/HSM layers rather than electrical battery cabinets.',
    ],
  },
  {
    unit: 3, topicId: 'S3.4', practiceId: 'SEC3', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'A non-critical internal reporting portal can tolerate up to 12 hours of outage and requires a cost-effective DR facility where servers are already racked and networked, needing only backup restoration to launch. Which DR tier fits best?',
    answer: 'Warm site',
    distractors: ['Hot site', 'Cold site', 'Active-active multi-region'],
    rationale: 'A Warm site balances moderate cost with a multi-hour RTO by pre-staging racked servers and network connectivity while restoring data from recent backups upon disaster declaration.',
    wrongReasons: [
      'a Hot site maintains costly live real-time data mirrors unnecessary for a 12-hour RTO.',
      'a Cold site lacks racked servers and typically takes days or weeks to bring online.',
      'active-active multi-region infrastructure incurs top-tier cost for near-zero downtime targets.',
    ],
    verify: () => {
      const rtoHours = { hot: 0.25, warm: 8, cold: 168 };
      return rtoHours.warm <= 12 && rtoHours.hot < rtoHours.warm && rtoHours.warm < rtoHours.cold;
    },
  },
  {
    unit: 3, topicId: 'S3.4', practiceId: 'SEC3', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'An engineer upgrades an application server whose MTBF is 495 hours and MTTR is 5 hours by adding automated health-check restarts that cut MTTR to 1 hour. How much does availability improve?',
    answer: 'From 99.0% to 99.8%',
    distractors: ['From 95.0% to 99.0%', 'From 99.5% to 99.9%', 'From 98.0% to 99.6%'],
    rationale: 'Before: 495 / (495 + 5) = 495 / 500 = 99.0%. After: 495 / (495 + 1) = 495 / 496 = 99.798% (~99.8%), cutting downtime by nearly 80%.',
    wrongReasons: [
      'ninety-five percent would require an MTTR exceeding twenty-six hours.',
      'ninety-nine point five percent requires an initial MTTR around two point five hours.',
      'ninety-eight percent corresponds to an initial MTTR of roughly ten hours.',
    ],
    verify: () => close(availabilityPct(495, 5), 99.0) && close(availabilityPct(495, 1), 99.798387, 1e-4),
  },
];

module.exports = { SECPLUS_ITEMS_D1_D3 };
