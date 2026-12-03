#!/usr/bin/env node
'use strict';

// Public CompTIA Security+ (SY0-701) Foundation Pilot blueprint metadata:
// 5 Official SY0-701 Domains (50 + 75 + 60 + 80 + 55 = 320 items), 20 Topics (4 per domain),
// 5 Core Operational Skills (SEC1-SEC5), and reputable public HTTPS security standards.
// 100% original study framework; zero copyrighted CompTIA questions, dumps, or exam text.

const COMPTIA_SECPLUS_URL = 'https://www.comptia.org/certifications/security';
const NIST_800_53_URL = 'https://csrc.nist.gov/publications/detail/sp/800-53/rev-5/final';
const NIST_CSF_2_URL = 'https://nvlpubs.nist.gov/nistpubs/CSWP/NIST.CSWP.29.pdf';
const NIST_800_61_URL = 'https://csrc.nist.gov/publications/detail/sp/800-61/rev-2/final';
const NIST_800_207_URL = 'https://csrc.nist.gov/publications/detail/sp/800-207/final';
const OWASP_TOP10_URL = 'https://owasp.org/www-project-top-ten/';

const ALLOWED_HOSTS = new Set([
  'www.comptia.org',
  'csrc.nist.gov',
  'nvlpubs.nist.gov',
  'owasp.org',
]);

const SECPLUS_SKILLS = [
  { id: 'SEC1', label: 'Security Fundamentals & Cryptography: Apply CIA/AAA controls, Zero Trust, change control, and PKI/cryptographic primitives.' },
  { id: 'SEC2', label: 'Threat & Vulnerability Mitigation: Identify threat actors, social engineering, attack vectors, IoCs, and system hardening.' },
  { id: 'SEC3', label: 'Resilient Architecture Design: Engineer segmented networks, cloud/hybrid controls, DLP lifecycles, and HA/DR recovery.' },
  { id: 'SEC4', label: 'Security Operations & Response: Execute baselines, CVSS triage, SIEM/SOAR log analysis, IAM/PAM, incident response, and forensics.' },
  { id: 'SEC5', label: 'Governance, Risk & Compliance: Compute quantitative risk (ALE/SLE/ARO), manage vendor supply-chain risk, and audit compliance.' },
];

const SECPLUS_UNITS = [
  {
    number: 1,
    sectionGroup: 'general-concepts',
    id: 'sy0-general-security-concepts',
    label: 'Domain 1 (1.0): General Security Concepts',
    shortLabel: '1.0 General Security Concepts',
    examWeightRange: '12% of SY0-701 (controls, CIA/AAA, Zero Trust, change mgmt, cryptography)',
    weight: 50 / 320,
    topics: [
      'S1.1 Security Controls, CIA Triad, and Non-Repudiation',
      'S1.2 Fundamental Principles, AAA, and Zero Trust Architecture',
      'S1.3 Change Management, Technical Controls, and Decommissioning',
      'S1.4 Cryptographic Solutions, PKI, Hashing, and Digital Signatures',
    ],
    sectionMap: { 'S1.1': 0, 'S1.2': 1, 'S1.3': 2, 'S1.4': 3 },
  },
  {
    number: 2,
    sectionGroup: 'threats-mitigations',
    id: 'sy0-threats-vulnerabilities-mitigations',
    label: 'Domain 2 (2.0): Threats, Vulnerabilities, and Mitigations',
    shortLabel: '2.0 Threats & Mitigations',
    examWeightRange: '22% of SY0-701 (actors, social engineering, malware/app/network vulns, hardening)',
    weight: 75 / 320,
    topics: [
      'S2.1 Threat Actors, Motivations, and Attack Vectors',
      'S2.2 Social Engineering, Phishing, and Human-Layer Exploitation',
      'S2.3 Malware, Application, Network, and Cryptographic Vulnerabilities',
      'S2.4 Indicators of Compromise (IoCs) and Hardening Mitigations',
    ],
    sectionMap: { 'S2.1': 0, 'S2.2': 1, 'S2.3': 2, 'S2.4': 3 },
  },
  {
    number: 3,
    sectionGroup: 'security-architecture',
    id: 'sy0-security-architecture',
    label: 'Domain 3 (3.0): Security Architecture',
    shortLabel: '3.0 Security Architecture',
    examWeightRange: '18% of SY0-701 (cloud/IaC/ICS, segmentation/VPN, DLP, HA/backup/DR)',
    weight: 60 / 320,
    topics: [
      'S3.1 Cloud, Hybrid, Containers, IaC, and ICS/SCADA Models',
      'S3.2 Network Segmentation, CIDR/ACLs, VPNs, and Zero Trust Routing',
      'S3.3 Data Classification, Lifecycle States, and DLP Controls',
      'S3.4 High Availability, Redundancy, Backup Types, and Disaster Recovery',
    ],
    sectionMap: { 'S3.1': 0, 'S3.2': 1, 'S3.3': 2, 'S3.4': 3 },
  },
  {
    number: 4,
    sectionGroup: 'security-operations',
    id: 'sy0-security-operations',
    label: 'Domain 4 (4.0): Security Operations',
    shortLabel: '4.0 Security Operations',
    examWeightRange: '28% of SY0-701 (baselines/MDM/Wi-Fi, vuln mgmt, SIEM/SOAR, IAM, IR/forensics)',
    weight: 80 / 320,
    topics: [
      'S4.1 Baselines, Endpoint/MDM Hardening, and Wireless Security',
      'S4.2 Asset Management, Vulnerability Scanning, and CVSS Triage',
      'S4.3 SIEM, SOAR, Log Triage, IAM, MFA, SSO, and PAM',
      'S4.4 Automation, Incident Response Lifecycle, and Digital Forensics',
    ],
    sectionMap: { 'S4.1': 0, 'S4.2': 1, 'S4.3': 2, 'S4.4': 3 },
  },
  {
    number: 5,
    sectionGroup: 'program-management',
    id: 'sy0-program-management-oversight',
    label: 'Domain 5 (5.0): Security Program Management and Oversight',
    shortLabel: '5.0 Program Management',
    examWeightRange: '20% of SY0-701 (governance, ALE/SLE/ARO/BIA, third-party, compliance, audits)',
    weight: 55 / 320,
    topics: [
      'S5.1 Security Governance, Policies, Standards, and Procedures',
      'S5.2 Quantitative Risk (ALE/SLE/ARO), BIA, RTO, and RPO',
      'S5.3 Third-Party Risk, Vendor Agreements, and Supply Chain Controls',
      'S5.4 Compliance (GDPR/HIPAA/PCI-DSS/NIST), Audits, and Pentesting',
    ],
    sectionMap: { 'S5.1': 0, 'S5.2': 1, 'S5.3': 2, 'S5.4': 3 },
  },
];

const OFFICIAL_TOPIC_IDS = SECPLUS_UNITS.flatMap((u) => u.topics.map((t) => t.split(' ')[0]));

const SECPLUS_SOURCE_CATALOG = [
  {
    id: 'comptia-sy0-701',
    title: 'CompTIA Security+ (SY0-701) Certification Overview and Exam Domains',
    organization: 'CompTIA',
    url: COMPTIA_SECPLUS_URL,
    credibility: 'Official public certification overview specifying the five SY0-701 domain weights, exam format, and cybersecurity operations scope.',
  },
  {
    id: 'nist-sp-800-53r5',
    title: 'NIST SP 800-53 Rev. 5: Security and Privacy Controls for Information Systems',
    organization: 'National Institute of Standards and Technology (NIST)',
    url: NIST_800_53_URL,
    credibility: 'Authoritative public U.S. federal catalog defining technical, administrative, and physical security controls and assessment baselines.',
  },
  {
    id: 'nist-csf-2',
    title: 'NIST Cybersecurity Framework (CSF) 2.0',
    organization: 'National Institute of Standards and Technology (NIST)',
    url: NIST_CSF_2_URL,
    credibility: 'Publicly available cybersecurity governance framework covering Govern, Identify, Protect, Detect, Respond, and Recover functions.',
  },
  {
    id: 'nist-sp-800-61r2',
    title: 'NIST SP 800-61 Rev. 2: Computer Security Incident Handling Guide',
    organization: 'National Institute of Standards and Technology (NIST)',
    url: NIST_800_61_URL,
    credibility: 'Authoritative public incident-response standard detailing Preparation, Detection & Analysis, Containment/Eradication/Recovery, and Lessons Learned.',
  },
  {
    id: 'nist-sp-800-207',
    title: 'NIST SP 800-207: Zero Trust Architecture',
    organization: 'National Institute of Standards and Technology (NIST)',
    url: NIST_800_207_URL,
    credibility: 'Authoritative public architecture specification defining Control Plane (Policy Engine/Administrator), Data Plane (PEP), and adaptive trust.',
  },
  {
    id: 'owasp-top-10',
    title: 'OWASP Top 10 Web Application Security Risks',
    organization: 'Open Worldwide Application Security Project (OWASP)',
    url: OWASP_TOP10_URL,
    credibility: 'Globally recognized open consensus standard documenting injection, broken access control, cryptographic failures, and SSRF mitigations.',
  },
];

const SECTION_HEADINGS_BY_UNIT = {
  1: [
    'Security Controls, CIA Triad, and Non-Repudiation',
    'Fundamental Principles, AAA, and Zero Trust Architecture',
    'Change Management, Technical Controls, and Decommissioning',
    'Cryptographic Solutions, PKI, Hashing, and Digital Signatures',
  ],
  2: [
    'Threat Actors, Motivations, and Attack Vectors',
    'Social Engineering, Phishing, and Human-Layer Exploitation',
    'Malware, Application, Network, and Cryptographic Vulnerabilities',
    'Indicators of Compromise (IoCs) and Hardening Mitigations',
  ],
  3: [
    'Cloud, Hybrid, Containers, IaC, and ICS/SCADA Models',
    'Network Segmentation, CIDR/ACLs, VPNs, and Zero Trust Routing',
    'Data Classification, Lifecycle States, and DLP Controls',
    'High Availability, Redundancy, Backup Types, and Disaster Recovery',
  ],
  4: [
    'Baselines, Endpoint/MDM Hardening, and Wireless Security',
    'Asset Management, Vulnerability Scanning, and CVSS Triage',
    'SIEM, SOAR, Log Triage, IAM, MFA, SSO, and PAM',
    'Automation, Incident Response Lifecycle, and Digital Forensics',
  ],
  5: [
    'Security Governance, Policies, Standards, and Procedures',
    'Quantitative Risk (ALE/SLE/ARO), BIA, RTO, and RPO',
    'Third-Party Risk, Vendor Agreements, and Supply Chain Controls',
    'Compliance (GDPR/HIPAA/PCI-DSS/NIST), Audits, and Pentesting',
  ],
};

const sectionMetaByTopic = new Map();
for (const unit of SECPLUS_UNITS) {
  const chId = `secplus-ch-${String(unit.number).padStart(2, '0')}`;
  const headings = SECTION_HEADINGS_BY_UNIT[unit.number];
  for (const topicLabel of unit.topics) {
    const topicId = topicLabel.split(' ')[0];
    const secIdx = unit.sectionMap[topicId] ?? 0;
    sectionMetaByTopic.set(topicId, {
      unitNumber: unit.number,
      unitId: unit.id,
      chapterId: chId,
      sectionIndex: secIdx,
      sectionId: `${chId}-section-${String(secIdx + 1).padStart(2, '0')}`,
      sectionLabel: headings[secIdx],
    });
  }
}

function unitReferences(unitNumber) {
  if (unitNumber === 1) return [COMPTIA_SECPLUS_URL, NIST_800_53_URL, NIST_800_207_URL, NIST_CSF_2_URL];
  if (unitNumber === 2) return [COMPTIA_SECPLUS_URL, OWASP_TOP10_URL, NIST_800_53_URL, NIST_800_61_URL];
  if (unitNumber === 3) return [COMPTIA_SECPLUS_URL, NIST_800_207_URL, NIST_800_53_URL, NIST_CSF_2_URL];
  if (unitNumber === 4) return [COMPTIA_SECPLUS_URL, NIST_800_61_URL, NIST_800_53_URL, OWASP_TOP10_URL];
  return [COMPTIA_SECPLUS_URL, NIST_CSF_2_URL, NIST_800_53_URL, NIST_800_61_URL];
}

function sourceDetailsForUnit(unitNumber) {
  const urls = new Set(unitReferences(unitNumber));
  return SECPLUS_SOURCE_CATALOG.filter((src) => urls.has(src.url)).slice(0, 3);
}

module.exports = {
  COMPTIA_SECPLUS_URL,
  NIST_800_53_URL,
  NIST_CSF_2_URL,
  NIST_800_61_URL,
  NIST_800_207_URL,
  OWASP_TOP10_URL,
  ALLOWED_HOSTS,
  SECPLUS_SKILLS,
  SECPLUS_UNITS,
  OFFICIAL_TOPIC_IDS,
  SECPLUS_SOURCE_CATALOG,
  SECTION_HEADINGS_BY_UNIT,
  sectionMetaByTopic,
  unitReferences,
  sourceDetailsForUnit,
};
