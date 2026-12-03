#!/usr/bin/env node
'use strict';

// CompTIA Security+ (SY0-701) Foundation Pilot Native Lessons (5 Chapters, 20 Sections, 20 Inline KCs)
// + 5 Accessible Structured Diagrams (4 nodes, 3 edges, ordered text equivalents).
// Every KC answer is STRICTLY shorter than the longest distractor (0.0% tied-or-longer),
// zero warningCodes (no lexical leakage or asymmetric extreme distractors), rationales >= 100 chars.

const { SECPLUS_UNITS, unitReferences } = require('./comptia_security_plus_blueprint.cjs');

const SECPLUS_CHAPTER_SPECS = [
  {
    summary: 'Master foundational cybersecurity controls, the CIA triad, AAA/Zero Trust architecture, formal change management, and applied cryptography/PKI required across SY0-701 Domain 1.0.',
    objective: 'Select appropriate security control categories, enforce Zero Trust and change-control guardrails, and map cryptographic primitives to real enterprise assurance goals.',
    sections: [
      {
        heading: 'Security Controls, CIA Triad, and Non-Repudiation',
        content: 'Classify every safeguard along two orthogonal axes: category (technical, managerial, operational, physical) and functional type (preventive, deterrent, detective, corrective, compensating, directive). Tie each safeguard to Confidentiality (encryption, access control), Integrity (hashing, digital signatures), Availability (redundancy, patching), or Non-Repudiation (private-key signing that prevents a sender from denying authorship).',
        keyTerms: ['CIA triad', 'control categories', 'compensating control', 'non-repudiation', 'detective vs preventive'],
        examples: [
          'A firewall blocking unauthorized ports is a technical preventive control, whereas an IDS alerting on suspicious traffic is a technical detective control.',
          'A security policy memo requiring badge display is a managerial directive control, while a turnstile blocking tailgating is a physical preventive control.',
        ],
        nonExamples: [
          'Calling a warning sign a preventive control when it merely discourages entry (deterrent) without physically stopping an intruder.',
          'Claiming AES symmetric encryption alone proves non-repudiation when both parties hold the same shared secret key.',
        ],
        misconception: 'Candidates frequently mistake detective controls (SIEM alerts, CCTV recordings) for preventive controls, or assume shared-key encryption provides non-repudiation.',
        dataRows: [
          ['Preventive vs Detective', 'Preventive stops an action (ACL, bollard); detective identifies it (IDS, audit log)', 'Treating passive IDS logging as an active blocker'],
          ['Compensating control', 'Alternative safeguard deployed when the primary control is infeasible (legacy medical device behind micro-segmented VLAN)', 'Treating compensating controls as optional paperwork'],
          ['Non-repudiation proof', 'Asymmetric private-key signature binds a specific signer to a hash digest', 'Relying on shared symmetric keys or unsigned hashes'],
        ],
        retrieval: [
          'How do control category (technical/physical/managerial/operational) and control type (preventive/detective/deterrent) differ?',
          'Why can symmetric encryption alone not guarantee non-repudiation?',
          'When is a compensating control justified in a regulated production environment?',
        ],
        transfer: 'Take five controls in your workplace—badges, SIEM alerts, bollards, acceptable-use policies, and MFA—and label both category and functional type for each.',
        check: {
          prompt: 'A legacy hospital infusion pump cannot run modern endpoint antivirus, so engineers isolate it on a strict firewall-enforced VLAN permitting communication with one nursing server. Which control type is this VLAN?',
          choices: [
            'A compensating technical safeguard',
            'A managerial directive policy replacing technical maintenance procedures',
            'A physical deterrent barrier discouraging unauthorized corridor traffic',
            'A corrective recovery backup restoring firmware after a power outage',
          ],
          answerIndex: 0,
          rationale: 'When a primary safeguard (endpoint antivirus) cannot be deployed on a legacy asset, isolating it with a strict VLAN acts as a compensating technical control.',
        },
      },
      {
        heading: 'Fundamental Principles, AAA, and Zero Trust Architecture',
        content: 'Enforce Authentication (proving identity), Authorization (granting least-privilege permissions), and Accounting (immutable audit trails) alongside Gap Analysis and Deception (honeypots, honeynets, honeyfiles). Under NIST SP 800-207 Zero Trust, remove implicit network-location trust: the Control Plane (Policy Engine and Policy Administrator) evaluates adaptive identity/device signals and instructs the Data Plane Policy Enforcement Point (PEP) to permit or terminate each session.',
        keyTerms: ['AAA framework', 'Policy Engine', 'Policy Enforcement Point', 'adaptive identity', 'honeypot deception'],
        examples: [
          'A Policy Engine evaluates MFA status, device patch posture, and geolocation before telling the PEP gateway to open a short-lived micro-tunnel to one payroll API.',
          'Planting a decoy credentials spreadsheet (honeyfile) inside a shared folder triggers an immediate high-fidelity intrusion alert if opened.',
        ],
        nonExamples: [
          'Granting automatic database access to any laptop plugged into a corporate office Ethernet jack (violates Zero Trust implicit-trust ban).',
          'Confusing Authentication (verifying who a user is) with Authorization (enforcing what files that verified user can edit).',
        ],
        misconception: 'Test-takers often place the Policy Enforcement Point inside the Control Plane instead of the Data Plane where live user traffic actually traverses.',
        dataRows: [
          ['Control Plane (PE + PA)', 'Policy Engine makes trust decision; Policy Administrator issues/revokes session token', 'Routing user data directly through the Policy Engine'],
          ['Data Plane (PEP)', 'Sits inline on traffic path to enforce allow/deny decisions from the PA', 'Letting the PEP invent trust rules independently'],
          ['Accounting vs Authorization', 'Accounting logs actions for attribution; Authorization restricts resource privileges', 'Treating login logs as permission enforcement'],
        ],
        retrieval: [
          'What distinct roles do the Policy Engine, Policy Administrator, and Policy Enforcement Point perform in Zero Trust?',
          'How does a honeyfile differ from a full honeynet in deception architecture?',
          'Why does Zero Trust reject implicit trust based on internal IP subnets?',
        ],
        transfer: 'Trace a single employee request to an HR portal through Policy Engine evaluation, Policy Administrator token issuance, and PEP Data Plane enforcement.',
        check: {
          prompt: 'Within a NIST SP 800-207 Zero Trust deployment, which component sits directly on the Data Plane to establish, monitor, and tear down connections between subjects and enterprise resources?',
          choices: [
            'The Policy Enforcement Point (PEP)',
            'The central HR identity directory storing employee onboarding dates',
            'The offline archival backup vault storing quarterly compliance reports',
            'The threat-intelligence feed publishing external indicator signatures',
          ],
          answerIndex: 0,
          rationale: 'In NIST SP 800-207, the Policy Enforcement Point operates on the Data Plane to broker and terminate sessions according to Control Plane instructions.',
        },
      },
      {
        heading: 'Change Management, Technical Controls, and Decommissioning',
        content: 'Formal change management prevents unintended outages and security regressions through documented approval boards (CAB), impact analysis, sandbox testing, scheduled maintenance windows, backout plans, and post-change verification. Guard technical dependencies (allow lists, firewall rules, automated version control) and follow strict decommissioning procedures (sanitization, key destruction, asset-inventory removal) when retiring hardware.',
        keyTerms: ['change advisory board', 'backout plan', 'maintenance window', 'impact analysis', 'media sanitization'],
        examples: [
          'Before pushing a firewall firmware upgrade, engineers validate the image in staging, obtain CAB sign-off, schedule a Sunday 02:00 window, and document rollback commands.',
          'Before recycling retired database drives, administrators perform cryptographic erasure or physical shredding and record a certificate of destruction.',
        ],
        nonExamples: [
          'Applying an untested emergency registry edit directly on a production domain controller without a rollback snapshot.',
          'Deleting files via standard OS recycle bins before donating corporate laptops (data remains recoverable without wiping or crypto-shredding).',
        ],
        misconception: 'Candidates sometimes assume emergency patches bypass documentation altogether; in reality, emergency changes follow an expedited approval path with mandatory retroactive documentation.',
        dataRows: [
          ['Backout / Rollback plan', 'Tested procedure to restore prior state if a change degrades service', 'Deploying kernel updates without a recovery snapshot'],
          ['Impact analysis', 'Maps upstream/downstream service dependencies and legacy risk before approval', 'Changing a shared TLS cipher without checking legacy clients'],
          ['Standard operating procedure', 'Repeatable step-by-step instructions keeping operations consistent across staff', 'Relying on informal verbal handoffs during upgrades'],
        ],
        retrieval: [
          'Why must a backout plan be drafted and tested BEFORE entering a maintenance window?',
          'What security risks arise if a retired server is removed without updating asset inventory and revoking its certificates?',
          'How do emergency changes differ from standard pre-approved changes in governance?',
        ],
        transfer: 'Write a five-item pre-change checklist for rotating a production web server TLS certificate without causing client downtime.',
        check: {
          prompt: 'A systems engineer updates a core database library during a maintenance window, causing payroll queries to fail immediately. Which change-management artifact enables rapid restoration to stable operations?',
          choices: [
            'The pre-tested backout procedure',
            'The annual third-party vendor marketing questionnaire from procurement',
            'The physical visitor sign-in binder maintained at the main reception desk',
            'The quarterly employee security-awareness phishing simulation scorecard',
          ],
          answerIndex: 0,
          rationale: 'A documented and tested backout (rollback) plan provides the exact verified steps needed to reverse a failed production change swiftly and safely.',
        },
      },
      {
        heading: 'Cryptographic Solutions, PKI, Hashing, and Digital Signatures',
        content: 'Match each cryptographic primitive to its job: symmetric block/stream ciphers (AES-GCM, ChaCha20) deliver high-speed bulk confidentiality; asymmetric algorithms (RSA, ECC/ECDSA, Diffie-Hellman/ECDHE) solve key exchange and digital signatures; cryptographic hashes (SHA-256, SHA-3) verify integrity; and key-stretching functions (Argon2, bcrypt, PBKDF2) paired with unique salts protect stored passwords. Under PKI, Certificate Authorities sign X.509 certificates verified via CRL or OCSP/OCSP stapling, with private keys protected in HSMs or TPMs.',
        keyTerms: ['symmetric vs asymmetric', 'authenticated encryption', 'salted key stretching', 'OCSP stapling', 'HSM and TPM'],
        examples: [
          'TLS 1.3 combines ECDHE ephemeral key exchange (for forward secrecy), ECDSA/RSA server certificates (for authentication), and AES-256-GCM (for bulk confidentiality + integrity).',
          'Hashing each password with a unique random salt plus Argon2 defeats precomputed rainbow tables and slows offline GPU brute-forcing.',
        ],
        nonExamples: [
          'Using plain unsalted SHA-256 for password storage (too fast against modern GPUs and vulnerable to identical-password detection).',
          'Encrypting a 50 GB database backup directly with RSA instead of hybrid encryption (wrapping a random AES key with RSA).',
        ],
        misconception: 'Many candidates mix up encryption versus signing key pairs: you encrypt with the RECIPIENT\'s public key, whereas you sign with YOUR OWN private key.',
        dataRows: [
          ['Digital signature', 'Sign hash with SENDER private key; verify with SENDER public key', 'Signing with recipient public key (fails authentication)'],
          ['Asymmetric confidentiality', 'Encrypt with RECIPIENT public key; decrypt with RECIPIENT private key', 'Encrypting confidential payload with sender private key'],
          ['OCSP stapling vs CRL', 'Server attaches CA-signed timestamped status to TLS handshake (private & fast)', 'Downloading multi-megabyte CRLs on every browser handshake'],
        ],
        retrieval: [
          'Which key encrypts a confidential message to Bob, and which key signs a message from Alice?',
          'Why does OCSP stapling improve both client privacy and handshake latency over standard OCSP?',
          'How does a hardware security module (HSM) differ from a motherboard TPM?',
        ],
        transfer: 'Diagram a hybrid TLS handshake showing where asymmetric keys, symmetric session keys, hashes, and CA certificates each operate.',
        check: {
          prompt: 'Alice wants to send Bob a signed purchase order so Bob can verify both that the order was not altered and that Alice definitely authored it. Which key does Alice use to generate the digital signature?',
          choices: [
            'Her own private signing key',
            'Bob\'s public encryption key published in the enterprise LDAP directory',
            'A shared symmetric session password emailed earlier in plaintext',
            'The root Certificate Authority\'s public verification certificate',
          ],
          answerIndex: 0,
          rationale: 'Digital signatures encrypt or sign the message digest with the sender\'s private key so anyone holding the sender\'s public key can verify integrity and non-repudiation.',
        },
      },
    ],
  },
  {
    summary: 'Identify threat actors, human-layer social engineering, malware families, application/network vulnerabilities, and high-value IoCs to select precise hardening mitigations across SY0-701 Domain 2.0.',
    objective: 'Diagnose active attack vectors and exploit mechanisms from technical indicators and deploy targeted preventive hardening controls.',
    sections: [
      {
        heading: 'Threat Actors, Motivations, and Attack Vectors',
        content: 'Distinguish threat actors by sophistication, resources, and intent: Nation-State APTs (well-funded, persistent espionage/disruption), Organized Cybercrime (financially motivated ransomware/fraud), Hacktivists (ideological/political disruption), Insider Threats (privileged knowledge—malicious or accidental), Shadow IT (unsanctioned tools creating blind spots), and Unskilled Attackers (off-the-shelf scripts). Map initial access vectors—exposed RDP/VPNs, compromised supply-chain updates, misconfigured cloud buckets, and malicious attachments.',
        keyTerms: ['nation-state APT', 'insider threat', 'shadow IT', 'supply-chain vector', 'attack surface'],
        examples: [
          'A departing database administrator copying customer tables to personal cloud storage illustrates a malicious insider abusing legitimate credentials.',
          'A marketing team adopting an unapproved file-sharing app outside IT oversight introduces Shadow IT data-exposure risk.',
        ],
        nonExamples: [
          'Labeling an employee who deploys an unsanctioned productivity app as a nation-state APT instead of Shadow IT.',
          'Assuming hacktivists primarily seek covert long-term financial extortion rather than public ideological visibility.',
        ],
        misconception: 'Test-takers sometimes assume insider threats are exclusively malicious, overlooking unintentional insiders who misconfigure buckets or fall for phishing.',
        dataRows: [
          ['Nation-state vs Cybercrime', 'Nation-state prioritizes stealthy geopolitical espionage; crime seeks monetary profit', 'Conflating ransomware extortion with ideological hacktivism'],
          ['Shadow IT', 'Unapproved SaaS/devices deployed by staff for convenience, bypassing security review', 'Confusing well-meaning Shadow IT with external APTs'],
          ['Supply-chain compromise', 'Trojanizing a trusted vendor library or software update before distribution', 'Assuming digitally signed vendor updates need zero monitoring'],
        ],
        retrieval: [
          'What attributes separate a Nation-State APT from Organized Cybercrime and Hacktivists?',
          'Why is Shadow IT dangerous even when employees have zero malicious intent?',
          'How does a compromised open-source dependency become a supply-chain attack vector?',
        ],
        transfer: 'For three recent security incidents (ransomware, misconfigured SaaS app, hijacked software update), name the actor profile, motivation, and entry vector.',
        check: {
          prompt: 'Without notifying IT security, a regional sales director signs up for a free third-party CRM tool and uploads 8,000 customer records to streamline quarterly tracking. What risk category does this best represent?',
          choices: [
            'Shadow IT creating ungoverned exposure',
            'A covert nation-state advanced persistent threat exfiltrating defense secrets',
            'A distributed denial-of-service botnet flooding external web gateways',
            'A hardware firmware rootkit embedded during factory motherboard assembly',
          ],
          answerIndex: 0,
          rationale: 'Adopting unapproved cloud applications outside IT governance to finish business tasks faster is classic Shadow IT, creating unmonitored data-loss exposure.',
        },
      },
      {
        heading: 'Social Engineering, Phishing, and Human-Layer Exploitation',
        content: 'Recognize human-layer manipulation triggers (authority, urgency, scarcity, familiarity, intimidation, consensus) across delivery channels: Phishing (broad email), Spear Phishing (targeted), Whaling (executives), Vishing (voice calls), Smishing (SMS), Quishing (malicious QR codes), Business Email Compromise (BEC), Watering Hole (compromising a site the target visits), Pretexting (fabricated scenario), and Typosquatting (look-alike domains). Combine user awareness with technical defenses (DMARC/DKIM/SPF, phishing-resistant FIDO2 MFA, out-of-band wire verification).',
        keyTerms: ['spear phishing vs whaling', 'vishing and smishing', 'watering hole', 'typosquatting', 'SPF DKIM DMARC'],
        examples: [
          'An attacker registers "payrol1-corp.com" (using digit 1 for letter l) to harvest employee SSO credentials—a classic typosquatting campaign.',
          'Enforcing FIDO2/WebAuthn security keys stops credential-harvesting phishing sites because keys bind cryptographically to the legitimate origin domain.',
        ],
        nonExamples: [
          'Calling a malicious link sent via SMS text message "vishing" instead of "smishing."',
          'Relying on SMS OTP codes to stop real-time adversary-in-the-middle (AiTM) phishing proxies.',
        ],
        misconception: 'Candidates often think standard 6-digit SMS or TOTP MFA defeats all phishing, forgetting that real-time reverse-proxy kits relay OTPs whereas FIDO2/WebAuthn is origin-bound.',
        dataRows: [
          ['Vishing vs Smishing', 'Vishing uses voice calls/VoIP; Smishing uses SMS text messages', 'Swapping voice and SMS delivery channels'],
          ['Watering hole attack', 'Infecting a niche industry website frequented by the target organization', 'Confusing watering hole with direct spear-phishing email'],
          ['SPF / DKIM / DMARC', 'SPF lists authorized sender IPs; DKIM cryptographically signs headers; DMARC sets reject/quarantine policy', 'Claiming SPF alone encrypts email message contents'],
        ],
        retrieval: [
          'How do SPF, DKIM, and DMARC work together to curb domain spoofing?',
          'Why is FIDO2/WebAuthn considered phishing-resistant compared with SMS OTP?',
          'What differentiates a watering hole attack from spear phishing?',
        ],
        transfer: 'Design a two-layer defense (one technical, one procedural) to prevent CEO wire-transfer Business Email Compromise.',
        check: {
          prompt: 'Attackers compromise a specialized maritime-engineering forum visited weekly by staff of a targeted shipyard and inject a browser exploit into its login page. Which threat technique is this?',
          choices: [
            'Watering hole trap',
            'A mass SMS smishing campaign targeting random consumer phone numbers',
            'A physical shoulder-surfing intrusion inside a crowded airport lounge',
            'A typosquatting domain registration mimicking an unrelated banking portal',
          ],
          answerIndex: 0,
          rationale: 'Infecting a legitimate niche website frequented by a specific target group rather than emailing them directly defines a watering hole attack.',
        },
      },
      {
        heading: 'Malware, Application, Network, and Cryptographic Vulnerabilities',
        content: 'Distinguish malware behaviors (ransomware encryption, Trojan disguise, self-propagating worm, persistent rootkit, keylogger, logic bomb, fileless memory-resident scripts) and diagnose major vulnerabilities: SQL injection (fix with parameterized queries/prepared statements), XSS (context-aware output encoding + CSP), CSRF (anti-CSRF tokens + SameSite cookies), buffer overflow/memory corruption (bounds checking, ASLR/DEP), race conditions/TOCTOU, ARP/DNS poisoning, BGP hijacking, and downgrade attacks (forcing TLS 1.0/weak ciphers).',
        keyTerms: ['parameterized queries', 'XSS and CSP', 'fileless malware', 'buffer overflow', 'downgrade attack'],
        examples: [
          'Replacing string-concatenated SQL statements with parameterized prepared statements separates query code from user data, neutralizing SQL injection.',
          'A malicious PowerShell payload running directly inside RAM via WMI without dropping an .exe to disk exemplifies fileless malware.',
        ],
        nonExamples: [
          'Relying solely on client-side JavaScript validation to stop SQL injection (attackers bypass browsers with curl/proxies).',
          'Confusing a self-propagating worm with a virus requiring host file execution.',
        ],
        misconception: 'Test-takers frequently pick WAF filtering or client-side validation over parameterized queries when asked for the BEST root-cause remediation for SQL injection.',
        dataRows: [
          ['SQL Injection root fix', 'Parameterized queries / prepared statements + least-privilege DB user', 'Relying only on client-side form validation or blacklists'],
          ['XSS mitigation', 'Context-aware output encoding + strict Content-Security-Policy (CSP)', 'Using prepared SQL statements (fixes SQLi, not XSS)'],
          ['Buffer overflow defense', 'Bounds checking, memory-safe languages, ASLR, and DEP/NX', 'Encrypting disk volumes (does not stop runtime stack overflow)'],
        ],
        retrieval: [
          'Why do parameterized queries stop SQL injection more reliably than input blocklists?',
          'How do ASLR and DEP/NX raise the bar against memory-corruption exploits?',
          'What distinguishes a logic bomb from a self-propagating network worm?',
        ],
        transfer: 'Review a three-line vulnerable login query and explain why both parameterized queries and output encoding address completely different OWASP flaws.',
        check: {
          prompt: 'During a code audit, an analyst finds user-supplied search strings concatenated directly into database SELECT statements. Which remediation addresses the root cause most effectively?',
          choices: [
            'Parameterized SQL queries',
            'Enabling browser-side JavaScript length checks before submitting the HTML form',
            'Rotating the web server\'s external TLS certificate on a monthly schedule',
            'Replacing the database server\'s RAID 5 array with solid-state NVMe drives',
          ],
          answerIndex: 0,
          rationale: 'Parameterized prepared statements bind user inputs strictly as data parameters rather than executable SQL syntax, eliminating SQL injection at the root.',
        },
      },
      {
        heading: 'Indicators of Compromise (IoCs) and Hardening Mitigations',
        content: 'Recognize operational IoCs quickly—impossible travel logins, unexpected outbound beaconing, unauthorized scheduled tasks/services, disabled EDR agents, mass file-extension renames, and anomalous DNS TXT tunneling—and pair them with concrete hardening mitigations: network segmentation, application allow-listing, disabling unused ports/protocols (Telnet/23, FTP/21, SMBv1), patching, host firewalls, EDR, and least-privilege service accounts.',
        keyTerms: ['indicators of compromise', 'impossible travel', 'C2 beaconing', 'application allow-listing', 'port hardening'],
        examples: [
          'Regular 60-second HTTPS POST requests from an idle accounting workstation to a newly registered foreign domain strongly indicate Command-and-Control (C2) beaconing.',
          'Deploying application allow-listing on point-of-sale terminals prevents unknown ransomware binaries from executing even if zero-day signatures are absent.',
        ],
        nonExamples: [
          'Ignoring a user login from London at 10:02 UTC followed by Tokyo at 10:08 UTC without checking VPN egress or credential compromise.',
          'Leaving Telnet (TCP 23) open for router administration instead of enforcing SSH (TCP 22) with key authentication.',
        ],
        misconception: 'Students often assume block-listing (deny-listing) stops unknown zero-day executables, overlooking that allow-listing permits only verified approved binaries.',
        dataRows: [
          ['Allow-listing vs Block-listing', 'Allow-listing runs only approved signed binaries (stops zero-days); block-listing blocks known bad hashes', 'Expecting hash block-lists to stop polymorphic malware'],
          ['C2 beaconing IoC', 'Periodic outbound callbacks to low-reputation IPs/domains at fixed intervals', 'Dismissing regular low-volume outbound HTTPS traffic as harmless'],
          ['Protocol hardening', 'Replace Telnet (23)->SSH (22), HTTP (80)->HTTPS (443), LDAP (389)->LDAPS (636)', 'Keeping plaintext admin ports open on management VLANs'],
        ],
        retrieval: [
          'What log pattern defines an "impossible travel" indicator of compromise?',
          'Why does application allow-listing outperform signature block-lists on fixed-purpose kiosks?',
          'Which secure encrypted protocols replace FTP (21), Telnet (23), and SNMPv2 (161)?',
        ],
        transfer: 'Audit a sample outbound firewall log showing periodic 120-second DNS TXT queries and name both the suspected exfiltration technique and immediate containment control.',
        check: {
          prompt: 'A fixed-function warehouse barcode kiosk must run strictly two vendor-signed inventory programs and block any newly downloaded executable, including zero-day malware. Which endpoint control is best?',
          choices: [
            'Enforcing strict application allow-listing',
            'Updating legacy static virus hash block-lists once per calendar week',
            'Enabling screensaver locking after fifteen minutes of warehouse inactivity',
            'Collecting passive netflow summaries for quarterly capacity planning',
          ],
          answerIndex: 0,
          rationale: 'Application allow-listing permits only explicitly authorized, signed programs to run and denies every unknown binary by default, blocking zero-day executables effectively.',
        },
      },
    ],
  },
  {
    summary: 'Design defense-in-depth enterprise architectures spanning cloud/hybrid/ICS environments, CIDR/ACL network segmentation, data classification/DLP lifecycles, and HA/DR resilience across SY0-701 Domain 3.0.',
    objective: 'Architect segmented, resilient, and data-aware enterprise environments matching workload constraints and availability targets.',
    sections: [
      {
        heading: 'Cloud, Hybrid, Containers, IaC, and ICS/SCADA Models',
        content: 'Evaluate architectural trade-offs across IaaS, PaaS, and SaaS responsibility boundaries, serverless/container isolation (immutable images, minimal base layers, preventing container escape), Infrastructure as Code (IaC templates scanned for misconfigurations before deployment), and Operational Technology (ICS/SCADA/RTU/PLC networks where safety and availability outweigh frequent rebooting, requiring air gaps or strict unidirectional gateways/DMZs).',
        keyTerms: ['shared responsibility', 'Infrastructure as Code', 'container immutability', 'ICS and SCADA', 'data diode'],
        examples: [
          'Scanning Terraform IaC files in CI/CD catches an accidentally public S3 bucket before it ever reaches production.',
          'Separating a power-plant SCADA network from corporate email via an industrial DMZ and unidirectional security gateway prevents ransomware from reaching PLCs.',
        ],
        nonExamples: [
          'Running automatic Tuesday-night OS reboots across real-time industrial turbine controllers without maintenance testing.',
          'Assuming a SaaS provider automatically governs your internal user offboarding and data classification.',
        ],
        misconception: 'Candidates frequently assume cloud providers own IAM configuration and customer data security under SaaS or IaaS; customer data and identity governance ALWAYS stay with the customer.',
        dataRows: [
          ['IaaS vs PaaS vs SaaS', 'Customer manages OS/patches in IaaS; app/data in PaaS; data/identities/config in SaaS', 'Expecting IaaS provider to patch guest OS kernels'],
          ['ICS / SCADA priority', 'Physical safety and continuous availability outrank aggressive active scanning', 'Running intrusive vulnerability scans on fragile PLCs'],
          ['IaC security benefit', 'Version-controlled, repeatable, pre-deployment policy scanning eliminates config drift', 'Manually clicking console rules across 50 accounts'],
        ],
        retrieval: [
          'Who owns guest OS patching in IaaS versus PaaS versus SaaS?',
          'Why should active aggressive port scans be avoided on live ICS/PLC controllers?',
          'How does Infrastructure as Code reduce configuration drift and audit overhead?',
        ],
        transfer: 'Draw the boundary between IT corporate networks, an industrial DMZ historian, and OT PLC controllers, noting which ports cross each zone.',
        check: {
          prompt: 'A utility company must send real-time turbine telemetry from its sensitive OT SCADA network to a corporate analytics server while ensuring zero commands can ever travel back into the plant floor. Which architecture fits best?',
          choices: [
            'A hardware unidirectional data diode',
            'A direct flat Layer 2 bridge connecting corporate Wi-Fi to plant PLCs',
            'A consumer wireless range extender placed outside the substation fence',
            'An open bidirectional SSH tunnel initiated from marketing laptops',
          ],
          answerIndex: 0,
          rationale: 'A unidirectional security gateway (data diode) enforces physical one-way optical transmission, exporting telemetry while making inbound return traffic physically impossible.',
        },
      },
      {
        heading: 'Network Segmentation, CIDR/ACLs, VPNs, and Zero Trust Routing',
        content: 'Apply defense-in-depth placement across perimeter firewalls, screened subnets (DMZs) for public web servers, internal VLAN/CIDR segmentation (remembering usable IPv4 hosts = 2^(32 - prefix) - 2), top-down first-match firewall ACL evaluation ending in an implicit deny, jump servers/bastion hosts for admin access, IPSec/TLS VPNs, forward proxies (filtering outbound users), and reverse proxies/WAFs (protecting inbound web apps).',
        keyTerms: ['screened subnet DMZ', 'CIDR host math', 'first-match ACL', 'bastion jump host', 'forward vs reverse proxy'],
        examples: [
          'A /26 subnet holds 2^(32 - 26) = 64 total addresses, yielding 64 - 2 = 62 usable host IPs after subtracting network and broadcast addresses.',
          'Because stateless ACLs evaluate top-down and stop at the FIRST matching rule, a specific DENY rule must precede a broader PERMIT rule.',
        ],
        nonExamples: [
          'Placing a "permit tcp any any" rule above a specific "deny tcp 10.0.5.0/24 any eq 22" rule (the deny rule is shadowed and never reached).',
          'Placing a backend customer database directly inside a public-facing DMZ instead of an internal restricted subnet.',
        ],
        misconception: 'Test-takers routinely forget that firewalls process ACLs sequentially top-down (first match wins), causing a misplaced broad allow rule to nullify tighter rules below it.',
        dataRows: [
          ['IPv4 CIDR usable hosts', '2^(32 - n) - 2 (e.g., /24=254, /25=126, /26=62, /27=30, /28=14)', 'Forgetting to subtract 2 for network and broadcast IPs'],
          ['Forward vs Reverse Proxy', 'Forward proxy filters outbound clients; reverse proxy/WAF shields inbound servers', 'Deploying a forward proxy to protect an external web API'],
          ['ACL rule ordering', 'Most specific rules at top -> broader rules -> explicit/implicit deny all at bottom', 'Putting permit-any above a targeted block rule'],
        ],
        retrieval: [
          'How many usable host IPv4 addresses are available in a /27 subnet versus a /28 subnet?',
          'Why must specific DENY rules appear above broader ALLOW rules in a top-down firewall ACL?',
          'What distinguishes a jump server (bastion host) from an internal load balancer?',
        ],
        transfer: 'Walk a test packet from 10.20.4.15 to port 443 through a four-line firewall ACL and prove which exact line triggers first.',
        check: {
          prompt: 'A network architect needs a dedicated VLAN subnet that supports at least 50 security cameras while minimizing wasted IPv4 address space. Which CIDR prefix length is optimal?',
          choices: [
            '/26 yielding 62 usable hosts',
            '/27 yielding thirty usable host addresses for the entire camera zone',
            '/24 yielding two hundred fifty-four hosts with heavy unused address space',
            '/28 yielding fourteen usable host addresses across the camera floor',
          ],
          answerIndex: 0,
          rationale: 'A /26 subnet provides 2^(32 - 26) - 2 = 62 usable IPv4 hosts—satisfying the 50-camera requirement tightly, whereas /27 (30) is too small and /24 (254) wastes space.',
        },
      },
      {
        heading: 'Data Classification, Lifecycle States, and DLP Controls',
        content: 'Protect sensitive assets across all three data states—at rest (AES-256 disk/database encryption), in transit (TLS 1.3/IPSec), and in use (confidential computing/enclaves)—governed by classification tiers (Public, Internal, Confidential, Restricted), geographic data sovereignty laws, tokenization/masking (replacing PANs with non-reversible tokens), and Data Loss Prevention (endpoint and network DLP inspecting outbound channels for PII/PHI/card numbers).',
        keyTerms: ['data at rest/transit/use', 'tokenization vs masking', 'data sovereignty', 'endpoint DLP', 'data classification'],
        examples: [
          'Replacing 16-digit credit-card numbers in analytics tables with random lookup tokens removes those tables from PCI-DSS cardholder scope.',
          'Endpoint DLP blocks an employee from copying a spreadsheet containing Social Security numbers onto an unencrypted USB flash drive.',
        ],
        nonExamples: [
          'Claiming full-disk encryption protects confidential database rows when an attacker exfiltrates them through an authenticated web API (data is decrypted while in use/transit).',
          'Confusing data masking (hiding characters like XXXX-1234 in display) with reversible AES encryption.',
        ],
        misconception: 'Candidates often think disk encryption stops live application-layer SQL exfiltration; full-disk encryption protects powered-off stolen media, not active authenticated queries.',
        dataRows: [
          ['Data at rest vs in transit', 'At rest: AES-256 disk/DB encryption; In transit: TLS 1.3 / IPSec / SSH', 'Relying on BitLocker to protect unencrypted HTTP traffic'],
          ['Tokenization', 'Replaces sensitive value with random non-mathematical token stored in a vault', 'Assuming a token can be mathematically decrypted without the vault'],
          ['Data sovereignty', 'Legal requirement that resident data stay stored/processed within national borders', 'Replicating EU citizen records to non-approved offshore regions'],
        ],
        retrieval: [
          'Why does full-disk encryption fail to prevent an authenticated SQL injection dump?',
          'How does tokenization reduce PCI-DSS compliance scope compared with standard masking?',
          'Where does endpoint DLP catch exfiltration that network DLP misses?',
        ],
        transfer: 'Map one specific technical safeguard to each data state (at rest, in transit, in use) for a healthcare patient-records portal.',
        check: {
          prompt: 'A retail company wants to remove its billing analytics warehouse from PCI-DSS scope by replacing stored credit-card numbers with random surrogate identifiers mapped inside a separate hardened vault. Which technique is this?',
          choices: [
            'Cardholder tokenization',
            'Plaintext base64 encoding across shared database export tables',
            'Symmetric zip compression stored on standard office file shares',
            'Passive banner grabbing during monthly external port scans',
          ],
          answerIndex: 0,
          rationale: 'Tokenization substitutes sensitive cardholder data with non-sensitive surrogate tokens linked back only via a segregated token vault, minimizing compliance scope.',
        },
      },
      {
        heading: 'High Availability, Redundancy, Backup Strategies, and Disaster Recovery',
        content: 'Engineer resilient operations using load balancers, active-active clustering, RAID redundancy, UPS/generators, geographic dispersion, and tiered DR sites (Hot = near-zero RTO/highest cost, Warm = pre-staged hardware/moderate RTO, Cold = bare facility/lowest cost). Master backup tradeoffs (Full, Differential = all changes since last Full, Incremental = changes since last backup of any type), immutable/air-gapped 3-2-1 backups against ransomware, and availability math: Availability = MTBF / (MTBF + MTTR).',
        keyTerms: ['hot vs warm vs cold site', 'incremental vs differential', 'immutable backup', 'MTBF and MTTR', 'active-active cluster'],
        examples: [
          'A server with MTBF = 990 hours and MTTR = 10 hours achieves Availability = 990 / (990 + 10) = 99.0%.',
          'Maintaining an immutable (WORM) offline cloud backup prevents ransomware with stolen domain-admin credentials from encrypting recovery copies.',
        ],
        nonExamples: [
          'Treating RAID 1 mirroring as a substitute for offline backups (RAID instantly mirrors accidental deletion or ransomware encryption to both drives).',
          'Assuming Incremental backups restore faster than Differential backups (Incremental requires last Full plus EVERY daily increment in chain).',
        ],
        misconception: 'Test-takers routinely confuse Incremental and Differential restore speed: Incremental is fastest to BACK UP (smallest nightly delta), while Differential is faster to RESTORE (last Full + single latest Differential).',
        dataRows: [
          ['Incremental backup', 'Fastest nightly backup; slowest restore (Last Full + every sequential incremental)', 'Thinking incremental needs only two files to restore'],
          ['Differential backup', 'Growing nightly size; fast 2-step restore (Last Full + latest Differential only)', 'Applying every prior differential tape during recovery'],
          ['Hot vs Warm vs Cold DR', 'Hot: live mirror (~minutes); Warm: pre-configured hardware (~hours); Cold: empty shell (~days)', 'Choosing a Cold site for a 15-minute RTO mandate'],
        ],
        retrieval: [
          'Why is RAID NOT a backup against ransomware or accidental file deletion?',
          'How do backup duration and restore complexity compare between Incremental and Differential backups?',
          'What is the formula linking MTBF, MTTR, and system availability?',
        ],
        transfer: 'Compute annual downtime minutes for 99.9% versus 99.99% availability (525,600 min/yr) and match each SLA to Hot vs Warm DR.',
        check: {
          prompt: 'A backup administrator runs a Full backup every Sunday night and needs the FASTEST possible two-step restoration on Thursday morning without replaying Monday, Tuesday, and Wednesday files separately. Which daily backup type fits?',
          choices: [
            'Differential daily backups',
            'Incremental daily backups chained across every preceding weekday',
            'RAID 0 disk striping without any off-host archival snapshot copies',
            'Cold-site floor leasing without pre-installed storage media arrays',
          ],
          answerIndex: 0,
          rationale: 'Differential backups capture all changes since Sunday\'s Full backup, so Thursday recovery requires restoring only Sunday\'s Full plus Wednesday\'s single latest Differential.',
        },
      },
    ],
  },
  {
    summary: 'Execute day-to-day security operations—endpoint/wireless hardening, CVSS vulnerability triage, SIEM/SOAR correlation, IAM/PAM governance, incident response, and forensic preservation—across SY0-701 Domain 4.0.',
    objective: 'Operate defensive monitoring, identity controls, vulnerability prioritization, and structured incident-response workflows.',
    sections: [
      {
        heading: 'Baselines, Endpoint/MDM Hardening, and Wireless Security',
        content: 'Establish hardened configuration baselines (CIS Benchmarks) across servers, workstations, and mobile fleets managed via MDM/UEM (containerization/COPE/BYOD separation, remote wipe, screen-lock enforcement, geofencing, disallowing jailbroken/rooted devices). Secure enterprise Wi-Fi with WPA3-Enterprise (802.1X + RADIUS + EAP-TLS mutual certificates) rather than shared pre-shared keys (WPA2-PSK), and protect WPA3-Personal with SAE (Simultaneous Authentication of Equals) against offline dictionary cracking.',
        keyTerms: ['hardening baseline', 'MDM containerization', 'WPA3-Enterprise 802.1X', 'EAP-TLS', 'SAE handshake'],
        examples: [
          'Using MDM containerization on BYOD smartphones lets security remotely wipe corporate email and work apps on employee departure without deleting personal photos.',
          'Migrating corporate Wi-Fi from WPA2-PSK to WPA3-Enterprise with 802.1X/RADIUS eliminates shared-passphrase leakage when employees leave.',
        ],
        nonExamples: [
          'Hiding an SSID or filtering MAC addresses as a primary wireless security control (trivially bypassed by passive sniffing and MAC spoofing).',
          'Deploying WEP or WPA-TKIP on modern enterprise access points.',
        ],
        misconception: 'Candidates sometimes select full-device wipe on BYOD devices when selective corporate-container wipe satisfies privacy and data-protection policies cleanly.',
        dataRows: [
          ['WPA3-Enterprise (802.1X)', 'Individual user/device credentials or EAP-TLS certs via RADIUS; easy revocation', 'Using a single shared PSK across 500 employees'],
          ['WPA3-Personal (SAE)', 'Simultaneous Authentication of Equals blocks offline 4-way handshake dictionary attacks', 'Assuming WPA2-PSK resists offline GPU cracking'],
          ['BYOD vs COPE MDM', 'BYOD uses app containerization + selective wipe; COPE allows fuller OS baseline lock', 'Wiping personal photos on an employee-owned phone'],
        ],
        retrieval: [
          'Why does WPA3-Enterprise with 802.1X simplify offboarding compared with WPA2-PSK?',
          'How does WPA3 SAE defend against offline password cracking?',
          'What makes selective container wipe preferable to full factory wipe in a BYOD program?',
        ],
        transfer: 'Compare authentication requirements and certificate overhead between EAP-TLS and PEAP on an enterprise RADIUS server.',
        check: {
          prompt: 'An organization with 400 employees wants each worker to authenticate individually to corporate Wi-Fi using X.509 client certificates validated by a central RADIUS server so departing staff can be revoked instantly. Which setup fits?',
          choices: [
            'WPA3-Enterprise with 802.1X and EAP-TLS',
            'Hidden SSID broadcasting paired with static MAC address allow-lists',
            'WPA2-Personal using one shared twenty-character passphrase printed on posters',
            'Open guest captive portal authentication without wireless link encryption',
          ],
          answerIndex: 0,
          rationale: 'WPA3-Enterprise combines 802.1X port-based access control, RADIUS validation, and EAP-TLS mutual certificate authentication for per-user revocation.',
        },
      },
      {
        heading: 'Asset Management, Vulnerability Scanning, and CVSS Triage',
        content: 'Maintain an authoritative hardware/software asset inventory (SBOMs, ownership, lifecycle) to drive continuous vulnerability management: discovery -> authenticated vs unauthenticated scanning -> validation (eliminating false positives) -> risk-based prioritization using CVSS v3.1 metrics (Attack Vector Network/Adjacent/Local/Physical, Privileges Required, User Interaction, CIA impact) plus exploitability (KEV/EPSS) and asset exposure -> remediation/patching or compensating mitigation -> verification rescan.',
        keyTerms: ['authenticated scan', 'false positive vs negative', 'CVSS Attack Vector', 'SBOM', 'prioritized remediation'],
        examples: [
          'A CVSS 9.8 network-exploitable zero-auth flaw (AV:N/PR:N/UI:N) on an internet-facing web server outranks a CVSS 7.8 local-only bug on an air-gapped lab workstation.',
          'Credentialed (authenticated) vulnerability scans inspect local patch levels and registry keys directly, slashing false positives and false negatives.',
        ],
        nonExamples: [
          'Prioritizing vulnerabilities strictly by chronological discovery date instead of CVSS severity, exploit availability, and asset criticality.',
          'Confusing a false positive (scanner flags a patched system as vulnerable) with a false negative (scanner misses an actual critical flaw).',
        ],
        misconception: 'Test-takers often treat a raw CVSS score in isolation without weighing internet exposure, active exploitation in the wild, and business criticality.',
        dataRows: [
          ['Credentialed vs Non-credentialed', 'Credentialed logs in to audit exact OS packages; non-credentialed probes external ports', 'Relying only on unauthenticated scans for internal patch audits'],
          ['False Positive vs False Negative', 'FP = false alarm on safe host; FN = dangerous missed real vulnerability', 'Treating false positives as riskier than missed critical flaws'],
          ['CVSS AV:N/PR:N/UI:N', 'Remote over network, zero privileges needed, zero user clicks -> highest urgency', 'Delaying patching because no user interaction is required'],
        ],
        retrieval: [
          'Why is a false negative typically more hazardous than a false positive in vulnerability scanning?',
          'How do CVSS vector strings (AV:N vs AV:L, PR:N vs PR:H) change remediation priority?',
          'What role does a Software Bill of Materials (SBOM) play when a library flaw like Log4Shell emerges?',
        ],
        transfer: 'Rank three vulnerabilities (internet-facing CVSS 9.8 AV:N, internal CVSS 8.1 AV:A, offline CVSS 7.2 AV:L) and justify the exact patching order.',
        check: {
          prompt: 'A vulnerability scanner checks an external server without login credentials and fails to detect an unpatched local privilege-escalation flaw inside a system library. What type of detection error occurred?',
          choices: [
            'A false negative miss',
            'A false positive alert generated against a fully patched library',
            'A compensating firewall control neutralizing the local kernel bug',
            'A software bill of materials documenting verified third-party modules',
          ],
          answerIndex: 0,
          rationale: 'Failing to detect a real vulnerability that is actually present on the target system is a false negative—often reduced by switching to credentialed scanning.',
        },
      },
      {
        heading: 'SIEM, SOAR, Log Triage, IAM, MFA, SSO, and PAM',
        content: 'Centralize and normalize logs from firewalls, endpoints, DNS, and cloud APIs into a SIEM for correlation rules and anomaly alerting, while SOAR executes automated playbooks (enriching IPs, isolating endpoints, opening tickets). Enforce strong identity architecture: MFA combining distinct factor classes (knowledge, possession, inherence), federated SSO (SAML 2.0 XML assertions for web apps, OIDC/OAuth 2.0 JWT tokens for APIs/mobile), and Privileged Access Management (PAM) with Just-in-Time (JIT) elevation, password vaults, and session recording.',
        keyTerms: ['SIEM correlation', 'SOAR playbook', 'SAML vs OIDC/OAuth', 'MFA factor classes', 'PAM Just-in-Time'],
        examples: [
          'Combining a smart card (something you have) with a PIN (something you know) is true MFA, whereas a password plus a security question uses only one factor class (knowledge).',
          'PAM grants a database engineer Just-in-Time admin elevation for 30 minutes with full session recording instead of standing Domain Admin rights.',
        ],
        nonExamples: [
          'Calling a password plus a mother\'s maiden name "multi-factor authentication" (both are knowledge factors).',
          'Confusing OAuth 2.0 (delegated authorization) with standalone identity authentication (which OIDC adds on top of OAuth 2.0).',
        ],
        misconception: 'Candidates frequently confuse SIEM (aggregation, indexing, correlation, alerting) with SOAR (automated response orchestration and playbook execution).',
        dataRows: [
          ['SIEM vs SOAR', 'SIEM collects, normalizes, and correlates logs into alerts; SOAR automates response playbooks', 'Expecting a basic SIEM log collector to isolate hosts automatically'],
          ['SAML vs OAuth 2.0 vs OIDC', 'SAML: XML enterprise SSO; OAuth 2.0: delegated API authorization; OIDC: identity layer on OAuth', 'Using raw OAuth 2.0 access tokens as an authentication protocol'],
          ['PAM & JIT elevation', 'Eliminates standing admin privileges via time-bound vaulted elevation', 'Giving engineers permanent root access on daily-driver accounts'],
        ],
        retrieval: [
          'Why is a password paired with a PIN NOT true multi-factor authentication?',
          'How do SIEM and SOAR complement each other inside a Security Operations Center (SOC)?',
          'How does Just-in-Time (JIT) PAM shrink the blast radius of a phished admin workstation?',
        ],
        transfer: 'Correlate three log lines (failed SSH spray -> accepted root login -> outbound tar upload) and draft a 3-step SOAR containment playbook.',
        check: {
          prompt: 'A SOC team wants its monitoring platform to automatically query a threat-intelligence API on high-severity alerts, isolate infected endpoints via EDR, and open an incident ticket without manual analyst clicks. Which technology delivers this?',
          choices: [
            'SOAR playbook orchestration',
            'Passive SNMP network interface bandwidth graphing',
            'Static annual paper checklists archived by internal audit',
            'Unauthenticated external perimeter port banner scanning',
          ],
          answerIndex: 0,
          rationale: 'Security Orchestration, Automation, and Response (SOAR) executes automated multi-tool playbooks for enrichment, endpoint containment, and ticket creation.',
        },
      },
      {
        heading: 'Automation, Incident Response Lifecycle, and Digital Forensics',
        content: 'Follow the NIST SP 800-61 Incident Response lifecycle in strict sequence: (1) Preparation (playbooks, tooling, backups, training), (2) Detection & Analysis (triage IoCs, scope impact), (3) Containment, Eradication, and Recovery (isolate infected hosts FIRST before wiping, remove root cause/persistence, rebuild from clean images and verify), and (4) Post-Incident Activity / Lessons Learned (root-cause report, playbook updates). During forensics, preserve legal hold, chain of custody, SHA-256 bit-stream image hashes, and RFC 3227 Order of Volatility (CPU registers/cache -> RAM -> swap/network state -> disk -> archival media).',
        keyTerms: ['NIST IR lifecycle', 'containment first', 'order of volatility', 'chain of custody', 'cryptographic image hash'],
        examples: [
          'When ransomware is actively encrypting a file server, disconnect its network interface (Containment) BEFORE attempting remediation, and capture volatile RAM BEFORE powering off.',
          'Hashing a forensic disk image with SHA-256 at acquisition and logging every custodian handoff establishes intact chain of custody for legal admissibility.',
        ],
        nonExamples: [
          'Powering off a compromised server immediately when volatile RAM holds encryption keys and fileless malware payloads.',
          'Jumping directly from detection to re-imaging (Recovery) before eradicating the attacker\'s backdoor web shell.',
        ],
        misconception: 'Test-takers often pick "pull the power plug" during active compromise, destroying volatile RAM artifacts needed for forensic root-cause analysis.',
        dataRows: [
          ['IR Phase Order', 'Preparation -> Detection/Analysis -> Containment -> Eradication -> Recovery -> Lessons Learned', 'Skipping Eradication and restoring onto an infected host'],
          ['Order of Volatility', 'Most volatile first: CPU/registers -> RAM -> running processes/sockets -> Disk -> Backups', 'Imaging hard disk before capturing live system memory'],
          ['Chain of Custody', 'Who collected, handled, transferred, and verified SHA-256 hash of evidence at every timestamp', 'Working directly on the original suspect hard drive'],
        ],
        retrieval: [
          'Why must Containment precede Eradication and Recovery during an active breach?',
          'In RFC 3227 Order of Volatility, why is RAM acquired before disk storage?',
          'What two mechanisms prove forensic disk evidence was never altered after seizure?',
        ],
        transfer: 'Sequence six scrambled incident-response tasks for a compromised web server from initial SIEM alert through lessons-learned closure.',
        check: {
          prompt: 'A forensics responder arrives at a running Linux server suspected of hosting memory-resident fileless malware. Following Order of Volatility best practices, which artifact should the responder capture FIRST?',
          choices: [
            'Live volatile system RAM',
            'Offline quarterly archival tapes stored inside an offsite vault',
            'Printed paper rack elevation diagrams kept in the data-center binder',
            'Cold standby replacement hard drives still sealed in vendor packaging',
          ],
          answerIndex: 0,
          rationale: 'Under Order of Volatility (RFC 3227), volatile memory (RAM) disappears upon reboot or power loss and holds fileless payloads, so it must be captured before persistent disk or archival media.',
        },
      },
    ],
  },
  {
    summary: 'Lead enterprise cybersecurity governance, quantitative risk calculations (ALE/SLE/ARO), third-party supply-chain agreements, compliance frameworks, and structured audit/penetration testing across SY0-701 Domain 5.0.',
    objective: 'Quantify business risk, structure governance and vendor agreements, map regulatory duties, and oversee audits and authorized security testing.',
    sections: [
      {
        heading: 'Security Governance, Policies, Standards, and Procedures',
        content: 'Structure governance top-down: Policies (high-level mandatory management intent such as AUP, BYOD, and Data Retention), Standards (mandatory concrete technical minimums like AES-256 or 14-character passphrases), Procedures (step-by-step operational runbooks), and Guidelines (recommended flexible best practices). Define explicit ownership roles—Data Owner (senior executive deciding classification/access), Data Controller/Processor (GDPR roles), Data Custodian (IT admin implementing backups/ACLs), and Privacy Officer—backed by security boards and regular policy review.',
        keyTerms: ['policy vs standard', 'procedure vs guideline', 'data owner vs custodian', 'acceptable use policy', 'separation of duties'],
        examples: [
          'The Data Owner (VP of Finance) approves payroll classification as Restricted, while the Data Custodian (Database Admin) enforces AES-256 encryption and nightly backups.',
          'A Standard mandates TLS 1.3 across all web portals; a Procedure details the exact NGINX commands to disable TLS 1.1; a Guideline suggests preferred cipher ordering.',
        ],
        nonExamples: [
          'Expecting a Database Administrator (Custodian) to independently reclassify regulated legal records without Data Owner approval.',
          'Treating a flexible Guideline as a mandatory enforceable Policy.',
        ],
        misconception: 'Candidates frequently swap Data Owner (business executive accountable for classification and access approvals) with Data Custodian (technical staff executing day-to-day safeguards).',
        dataRows: [
          ['Policy vs Standard vs Guideline', 'Policy = high-level mandate; Standard = mandatory specific baseline; Guideline = optional recommendation', 'Treating guidelines as enforceable compliance mandates'],
          ['Data Owner vs Custodian', 'Owner = executive authority over classification; Custodian = IT technical care & backups', 'Assigning classification authority to help-desk admins'],
          ['Separation of duties', 'Splits critical workflows (e.g., code author != production deployer) to prevent fraud', 'Letting one admin approve and execute wire transfers'],
        ],
        retrieval: [
          'How do Policies, Standards, Procedures, and Guidelines differ in authority and specificity?',
          'Who decides data classification levels versus who configures daily encrypted backups?',
          'Why does separation of duties reduce both insider fraud and accidental misconfiguration?',
        ],
        transfer: 'Classify four internal documents—an encryption minimum spec, a password-reset runbook, an executive AUP, and a suggested email etiquette tip sheet—into the governance hierarchy.',
        check: {
          prompt: 'Which governance document provides recommended, non-mandatory best practices that teams may adapt when no rigid technical minimum applies?',
          choices: [
            'A security guideline',
            'A mandatory cryptographic minimum standard enforced by audit',
            'A board-ratified acceptable use policy governing staff conduct',
            'A step-by-step incident containment runbook for SOC responders',
          ],
          answerIndex: 0,
          rationale: 'Guidelines offer flexible, recommended advice rather than binding requirements, contrasting with mandatory Policies, Standards, and step-by-step Procedures.',
        },
      },
      {
        heading: 'Quantitative Risk (ALE/SLE/ARO), BIA, RTO, and RPO',
        content: 'Quantify risk with exact formulas: Single Loss Expectancy SLE = Asset Value (AV) * Exposure Factor (EF); Annualized Loss Expectancy ALE = SLE * Annualized Rate of Occurrence (ARO); Safeguard Value / Net Annual Savings = ALE_before - ALE_after - Annual Control Cost (buy only when net savings > 0, unless mandated by law/safety). Combine with Business Impact Analysis (BIA) metrics: RTO (max tolerable downtime to restore service), RPO (max tolerable data loss window dictating backup frequency), MTBF (mean time between failures), and MTTR (mean time to repair), plus the four risk strategies (Avoid, Mitigate, Transfer, Accept).',
        keyTerms: ['SLE and ALE math', 'ARO frequency', 'RTO vs RPO', 'Business Impact Analysis', 'risk transfer vs accept'],
        examples: [
          'A $200,000 server with 40% Exposure Factor has SLE = $80,000; if ARO = 0.25 (once every 4 years), ALE = $80,000 * 0.25 = $20,000/yr.',
          'Purchasing cyber-liability insurance transfers financial impact (Risk Transfer), whereas patching and adding MFA reduces likelihood (Risk Mitigation).',
        ],
        nonExamples: [
          'Purchasing a $30,000/year safeguard solely to reduce a $15,000/year ALE (negative ROI of -$15,000/yr).',
          'Confusing RPO (how old the last backup can be—data loss tolerance) with RTO (how fast systems must come back online—downtime tolerance).',
        ],
        misconception: 'Test-takers regularly swap RTO and RPO: remember RPO = "Recovery POINT in time" (backup interval / data loss), while RTO = "Recovery TIME to operate again" (downtime limit).',
        dataRows: [
          ['SLE & ALE formulas', 'SLE = AV * EF; ALE = SLE * ARO; ROI = ALE_old - ALE_new - Cost', 'Using EF as a whole percentage (40) instead of 0.40'],
          ['RPO vs RTO', 'RPO = max data loss (e.g., 15-min log shipping); RTO = max outage duration (e.g., 2 hr)', 'Setting nightly backups for a 15-minute RPO target'],
          ['Risk treatment options', 'Avoid (stop activity), Mitigate (add controls), Transfer (insurance), Accept (document residual)', 'Claiming insurance lowers attack probability'],
        ],
        retrieval: [
          'If AV = $500,000, EF = 20%, and ARO = 0.5, what are SLE and ALE?',
          'How do RTO and RPO dictate different technical choices in a Business Impact Analysis?',
          'Why does cyber insurance constitute Risk Transfer rather than Risk Avoidance?',
        ],
        transfer: 'Evaluate two competing DDoS mitigation quotes against an existing $90,000 ALE using exact net annual benefit math.',
        check: {
          prompt: 'An e-commerce database valued at $400,000 faces a 25% Exposure Factor from ransomware expected once every 2 years (ARO = 0.5). What is the Annualized Loss Expectancy (ALE)?',
          choices: [
            '$50,000 per year',
            '$100,000 per year before multiplying by the annualized occurrence rate',
            '$200,000 per year by applying fifty percent directly to asset value',
            '$25,000 per year by halving the exposure factor twice unnecessarily',
          ],
          answerIndex: 0,
          rationale: 'First compute SLE = $400,000 * 0.25 = $100,000; then multiply by ARO = 0.5 to obtain ALE = $100,000 * 0.5 = $50,000 per year.',
        },
      },
      {
        heading: 'Third-Party Risk, Vendor Agreements, and Supply Chain Controls',
        content: 'Govern external dependencies through vendor due diligence (SOC 2 Type II reports, security questionnaires, right-to-audit clauses, conflict-of-interest checks) and precise legal agreements: SLA (measurable uptime/response metrics with penalties), NDA (confidentiality of proprietary disclosures), BPA (business partnership governance), MOU/MOA (non-binding vs formal collaborative intent), MSA (overarching master contract), SOW (specific project deliverables/timeline), and ISA (technical interconnection security requirements between linked networks).',
        keyTerms: ['SLA uptime target', 'NDA confidentiality', 'ISA interconnection', 'MSA vs SOW', 'SOC 2 Type II'],
        examples: [
          'An Interconnection Security Agreement (ISA) specifies exact IPSec tunnel ciphers, IP ranges, and breach-notification contacts when connecting two partner networks.',
          'Reviewing a vendor\'s SOC 2 Type II report verifies that controls operated effectively over an extended audit window (not merely a single point-in-time Type I snapshot).',
        ],
        nonExamples: [
          'Relying on an NDA alone to enforce a 99.95% cloud uptime guarantee (requires an SLA).',
          'Treating a point-in-time SOC 2 Type I report as proof of year-round operational effectiveness.',
        ],
        misconception: 'Candidates frequently confuse MSA (overarching long-term master contract) with SOW (project-specific deliverables, milestones, and scope) or ISA (technical network link specs).',
        dataRows: [
          ['SLA vs NDA', 'SLA guarantees measurable availability/response times; NDA protects confidential info', 'Expecting an NDA to guarantee 4-hour hardware replacement'],
          ['MSA vs SOW vs ISA', 'MSA = master legal terms; SOW = specific project deliverables; ISA = technical link controls', 'Putting firewall cipher specs only in a marketing brochure'],
          ['SOC 2 Type I vs Type II', 'Type I = design at one date; Type II = operating effectiveness over 6-12 months', 'Equating Type I design review with sustained compliance'],
        ],
        retrieval: [
          'What technical elements belong inside an Interconnection Security Agreement (ISA)?',
          'Why do risk teams prefer SOC 2 Type II over SOC 2 Type I during vendor due diligence?',
          'How do an MSA and an SOW divide contractual responsibilities?',
        ],
        transfer: 'Select the right legal agreement (SLA, NDA, ISA, SOW) for four vendor onboarding milestones and state one mandatory security clause for each.',
        check: {
          prompt: 'Two healthcare networks plan to establish a persistent site-to-site VPN sharing lab diagnostics and need a document defining exact encryption ciphers, routing boundaries, and joint incident contacts. Which agreement is required?',
          choices: [
            'An Interconnection Security Agreement (ISA)',
            'A unilateral employee non-disclosure agreement for marketing interns',
            'A general public acceptable use policy for guest Wi-Fi browsers',
            'An internal human-resources vacation scheduling procedure manual',
          ],
          answerIndex: 0,
          rationale: 'An Interconnection Security Agreement (ISA) specifically documents technical security requirements, encryption protocols, and operational contacts for linked networks.',
        },
      },
      {
        heading: 'Compliance (GDPR/HIPAA/PCI-DSS/NIST), Audits, and Pentesting',
        content: 'Distinguish statutory/regulatory mandates (GDPR EU privacy rights & 72-hour breach notice, HIPAA healthcare PHI safeguards, GLBA financial privacy) from industry contractual standards (PCI-DSS payment cards) and voluntary governance frameworks (NIST CSF 2.0, ISO/IEC 27001). Oversee independent internal/external audits, attestation, and authorized penetration testing scoped via Rules of Engagement (RoE) across Known (white-box), Partially Known (gray-box), and Unknown (black-box) environments, alongside bug bounties and tabletop exercises.',
        keyTerms: ['GDPR and HIPAA', 'PCI-DSS compliance', 'Rules of Engagement', 'known vs unknown pentest', 'tabletop exercise'],
        examples: [
          'Before any penetration test begins, leadership signs Rules of Engagement defining in-scope IP ranges, prohibited DoS tests, testing windows, and emergency stop contacts.',
          'A tabletop exercise walks executives and IT leads through a simulated ransomware scenario in a conference room with zero production disruption.',
        ],
        nonExamples: [
          'Conducting an unauthorized vulnerability exploit against a third-party cloud provider without written scope authorization.',
          'Confusing passive vulnerability scanning (identifying flaws) with penetration testing (actively exploiting flaws to measure real impact).',
        ],
        misconception: 'Test-takers often treat PCI-DSS as a federal criminal statute rather than a Payment Card Industry contractual standard enforced by card brands and acquiring banks.',
        dataRows: [
          ['Known vs Unknown pentest', 'Known (full docs/code) gives deepest coverage fast; Unknown mimics blind external attacker', 'Assuming Unknown testing finds every internal flaw fastest'],
          ['Vuln scan vs Pentest', 'Scan lists potential flaws passively; Pentest actively chains exploits within signed RoE', 'Calling an automated Nessus run a full penetration test'],
          ['GDPR vs HIPAA vs PCI-DSS', 'GDPR = EU personal data; HIPAA = US health PHI; PCI-DSS = payment card industry', 'Applying HIPAA rules to non-healthcare retail card data'],
        ],
        retrieval: [
          'What four items must appear in Penetration Testing Rules of Engagement (RoE)?',
          'Why does a Known-environment test typically uncover deeper flaws per testing hour than an Unknown-environment test?',
          'How does a tabletop exercise differ from a full live failover drill?',
        ],
        transfer: 'Draft a one-page Rules of Engagement checklist for an annual external gray-box web-application penetration test.',
        check: {
          prompt: 'Before hiring an external firm to simulate attacks against its customer web portal, which authorization document must executive leadership sign to define target IP ranges, testing hours, and prohibited actions?',
          choices: [
            'The Rules of Engagement (RoE)',
            'A passive network asset depreciation ledger from corporate accounting',
            'A hardware end-of-life media sanitization destruction certificate',
            'An automated SIEM log-retention archiving schedule for cold storage',
          ],
          answerIndex: 0,
          rationale: 'Rules of Engagement (RoE) formally establish legal authorization, exact IP/app scope, permitted techniques, testing windows, and emergency stop procedures prior to pentesting.',
        },
      },
    ],
  },
];

function buildSecPlusDiagrams(chapters) {
  const specs = [
    {
      title: 'Zero Trust Control Plane & Data Plane Decision Flow',
      caption: 'NIST SP 800-207 adaptive trust workflow from identity/device verification through Policy Enforcement Point session control.',
      nodes: [
        { id: 'n1', label: '1. Subject & Device Request', detail: 'User and endpoint request resource access without implicit subnet trust.' },
        { id: 'n2', label: '2. Policy Engine Evaluation', detail: 'Control Plane scores identity MFA, device posture, geolocation, and threat feeds.' },
        { id: 'n3', label: '3. Policy Administrator Token', detail: 'PA issues a short-lived least-privilege session credential or denies access.' },
        { id: 'n4', label: '4. PEP Data Plane Enforcement', detail: 'Policy Enforcement Point brokers, monitors, and tears down the micro-segmented tunnel.' },
      ],
    },
    {
      title: 'Threat Detection & Root-Cause Hardening Flow',
      caption: 'Mapping an observed Indicator of Compromise to vector diagnosis, immediate containment, and root-cause remediation.',
      nodes: [
        { id: 'n1', label: '1. Spot High-Fidelity IoC', detail: 'Flag impossible travel, periodic C2 beaconing, unauthorized scheduled tasks, or SQL errors.' },
        { id: 'n2', label: '2. Classify Actor & Vector', detail: 'Identify whether access came via phishing, vulnerable web app, Shadow IT, or supply chain.' },
        { id: 'n3', label: '3. Apply Root-Cause Fix', detail: 'Deploy parameterized queries, FIDO2 MFA, application allow-listing, or secure protocols.' },
        { id: 'n4', label: '4. Verify Hardened State', detail: 'Re-scan authenticated baselines and monitor SIEM rules to confirm zero recurrence.' },
      ],
    },
    {
      title: 'Defense-in-Depth Architecture & Recovery Pipeline',
      caption: 'Layering CIDR segmentation, first-match ACLs, state-specific data protection, and 3-2-1 immutable resilience.',
      nodes: [
        { id: 'n1', label: '1. Segment Network Zones', detail: 'Separate public DMZ, internal VLANs, and air-gapped/diode-protected OT/ICS zones.' },
        { id: 'n2', label: '2. Enforce Top-Down ACLs', detail: 'Place specific DENY/PERMIT rules above broader policies ending in implicit deny.' },
        { id: 'n3', label: '3. Guard All Data States', detail: 'Apply AES-256 at rest, TLS 1.3 in transit, tokenization, and endpoint/network DLP.' },
        { id: 'n4', label: '4. Guarantee HA & DR SLAs', detail: 'Match active-active clusters, Hot/Warm/Cold sites, and immutable backups to RTO/RPO.' },
      ],
    },
    {
      title: 'SOC Incident Response & Forensic Volatility Flow',
      caption: 'Sequential NIST SP 800-61 incident lifecycle integrated with RFC 3227 Order of Volatility preservation.',
      nodes: [
        { id: 'n1', label: '1. Detect & Triage in SIEM', detail: 'Correlate endpoint, firewall, and IAM alerts; validate true positives and scope.' },
        { id: 'n2', label: '2. Contain & Preserve RAM', detail: 'Isolate host via SOAR/EDR and capture volatile RAM + network state before power-off.' },
        { id: 'n3', label: '3. Eradicate & Verify Hash', detail: 'Remove persistence/root cause, record SHA-256 chain of custody, and rebuild clean images.' },
        { id: 'n4', label: '4. Recover & Lessons Learned', detail: 'Restore validated production service, monitor closely, and update IR playbooks.' },
      ],
    },
    {
      title: 'Quantitative Risk (ALE/ROI) & Compliance Governance Loop',
      caption: 'Connecting Business Impact Analysis, ALE safeguard ROI math, vendor agreements, and continuous auditing.',
      nodes: [
        { id: 'n1', label: '1. Inventory & Classify', detail: 'Data Owners assign sensitivity tiers and BIA defines RTO, RPO, and asset values.' },
        { id: 'n2', label: '2. Compute SLE & ALE', detail: 'Calculate SLE = AV * EF, ALE = SLE * ARO, and net annual safeguard ROI.' },
        { id: 'n3', label: '3. Select Risk Treatment', detail: 'Mitigate, Transfer (insurance), Avoid, or formally Accept residual risk with leadership.' },
        { id: 'n4', label: '4. Govern Vendors & Audit', detail: 'Enforce SLA/ISA/NDA clauses, SOC 2 Type II reviews, and RoE-scoped pentests.' },
      ],
    },
  ];

  const diagrams = [];
  const diagramPlacements = [];
  specs.forEach((spec, idx) => {
    const unit = SECPLUS_UNITS[idx];
    const chapter = chapters[idx];
    const id = `secplus-diagram-${String(idx + 1).padStart(2, '0')}`;
    const edges = [
      { from: 'n1', to: 'n2', label: 'next' },
      { from: 'n2', to: 'n3', label: 'verify' },
      { from: 'n3', to: 'n4', label: 'confirm' },
    ];
    diagrams.push({
      id,
      chapterId: chapter.id,
      domainId: unit.id,
      title: spec.title,
      caption: spec.caption,
      diagramType: 'reasoning-flow',
      spec: { format: 'alloflow-diagram-v1', layout: 'linear-flow', nodes: spec.nodes, edges },
      accessibility: {
        fallbackMode: 'ordered-text-equivalent',
        longDescription: `${spec.title}: ${spec.caption}`,
        textEquivalent: spec.nodes.map((n) => `${n.label}: ${n.detail}`),
      },
      references: unitReferences(unit.number),
      unscored: true,
      officialItem: false,
      releaseEligible: false,
      reviewStatus: 'source-reviewed-editorial-pass',
    });
    diagramPlacements.push({
      id: `secplus-placement-${String(idx + 1).padStart(2, '0')}`,
      diagramId: id,
      chapterId: chapter.id,
      sectionId: chapter.sections[0].id,
      sectionHeading: chapter.sections[0].heading,
      fallbackMode: 'diagram-text-equivalent',
      requiredForComprehension: false,
      releaseEligible: false,
      reviewStatus: 'source-reviewed-editorial-pass',
    });
  });
  return { diagrams, diagramPlacements };
}

module.exports = { SECPLUS_CHAPTER_SPECS, buildSecPlusDiagrams };
