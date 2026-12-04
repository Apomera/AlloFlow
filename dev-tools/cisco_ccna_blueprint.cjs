#!/usr/bin/env node
'use strict';

// Public Cisco CCNA (200-301 v1.1) Foundation Pilot blueprint metadata:
// 6 Official CCNA 200-301 v1.1 Domains (60 + 60 + 75 + 30 + 45 + 30 = 300 items),
// 6 Native Chapters / 24 Topics (4 per domain), 6 Operational Skills (CCNA1-CCNA6),
// and reputable public HTTPS networking standards (Cisco public blueprint + IETF RFCs + IANA).
// 100% original Cisco IOS CLI & enterprise networking framework; zero copyrighted Cisco exam text.

const CISCO_CCNA_OVERVIEW_URL = 'https://www.cisco.com/site/us/en/learn/training-certifications/certifications/enterprise/ccna/index.html';
const CISCO_CCNA_TOPICS_URL = 'https://learningnetwork.cisco.com/s/ccna-exam-topics';
const RFC_791_URL = 'https://www.rfc-editor.org/rfc/rfc791';
const RFC_8200_URL = 'https://www.rfc-editor.org/rfc/rfc8200';
const RFC_2328_URL = 'https://www.rfc-editor.org/rfc/rfc2328';
const RFC_1918_URL = 'https://www.rfc-editor.org/rfc/rfc1918';
const IANA_PORTS_URL = 'https://www.iana.org/assignments/service-names-port-numbers/service-names-port-numbers.xhtml';

const ALLOWED_HOSTS = new Set([
  'www.cisco.com',
  'learningnetwork.cisco.com',
  'www.rfc-editor.org',
  'www.iana.org',
]);

const CCNA_SKILLS = [
  { id: 'CS1', label: 'Architecture, Media & IPv4/IPv6 Subnetting: Evaluate enterprise topologies, PoE/fiber cabling, TCP/UDP, VLSM, and IPv6 SLAAC/EUI-64.' },
  { id: 'CS2', label: 'Cisco IOS Layer 2 Switching & WLANs: Configure 802.1Q trunks, DTP/CDP/LLDP, LACP/PAgP EtherChannel, Rapid PVST+, and Cisco WLC modes.' },
  { id: 'CS3', label: 'IPv4/IPv6 Routing, OSPFv2 & FHRP: Parse Cisco IOS RIBs, AD/longest-prefix match, static/floating routes, single-area OSPF, and HSRP/VRRP/GLBP.' },
  { id: 'CS4', label: 'Enterprise IP Services & QoS: Implement NAT/PAT, NTP stratum sync, DNS/DHCP relay, SNMP/Syslog telemetry, DSCP PHB, and SSH.' },
  { id: 'CS5', label: 'IOS Access Control & Layer 2 Security: Enforce TACACS+/RADIUS AAA, standard/extended ACL wildcard masks, port-security/DAI/snooping, IPsec, and WPA3.' },
  { id: 'CS6', label: 'SDN Fabrics, REST/JSON & IaC Automation: Contrast control/data planes, Cisco Catalyst Center/SD-Access, HTTP CRUD/JSON, Ansible/Terraform, and AI/ML ops.' },
];

// 6 Official Cisco CCNA 200-301 v1.1 Domains (60 + 60 + 75 + 30 + 45 + 30 = 300 items)
const CCNA_DOMAINS = [
  {
    id: 'ccna-network-fundamentals',
    number: 1,
    sectionGroup: 'network-fundamentals',
    label: 'Domain 1 (1.0): Network Fundamentals',
    shortLabel: '1.0 Network Fundamentals',
    examWeightRange: '20% of CCNA 200-301 v1.1 (devices, spine-leaf, PoE/fiber, TCP/UDP, VLSM/IPv6 EUI-64/SLAAC, VMs/wireless)',
    weight: 60 / 300,
    expectedItems: 60,
    topics: [
      'CCNA1.1 Routers, L2/L3 Switches, NGFW/IPS, WLC, Catalyst Center, and 2-Tier/3-Tier/Spine-Leaf Topologies',
      'CCNA1.2 Copper and Fiber Media, SFP Optics, PoE Standards, Interface Errors, and TCP vs UDP',
      'CCNA1.3 IPv4 VLSM Subnetting, Private RFC 1918 Blocks, and IPv6 Address Types, EUI-64, and SLAAC',
      'CCNA1.4 Virtualization, Containers, Hypervisors, and 802.11 RF Wireless Fundamentals',
    ],
    sectionMap: { 'CCNA1.1': 0, 'CCNA1.2': 1, 'CCNA1.3': 2, 'CCNA1.4': 3 },
  },
  {
    id: 'ccna-network-access',
    number: 2,
    sectionGroup: 'network-access',
    label: 'Domain 2 (2.0): Network Access',
    shortLabel: '2.0 Network Access',
    examWeightRange: '20% of CCNA 200-301 v1.1 (VLANs/802.1Q/DTP/CDP/LLDP, LACP/PAgP EtherChannel, Rapid PVST+, Cisco WLC)',
    weight: 60 / 300,
    expectedItems: 60,
    topics: [
      'CCNA2.1 Cisco IOS VLANs, 802.1Q Trunking, Native and Voice VLANs, DTP, and CDP/LLDP Discovery',
      'CCNA2.2 Layer 2 and Layer 3 EtherChannel Bundles (LACP Active/Passive and PAgP Desirable/Auto)',
      'CCNA2.3 Rapid PVST+ (802.1w) Root Election, Port Roles and States, PortFast, and BPDU Guard',
      'CCNA2.4 Cisco Wireless Architectures, AP Modes (Local/FlexConnect/Monitor), and WLC Management',
    ],
    sectionMap: { 'CCNA2.1': 0, 'CCNA2.2': 1, 'CCNA2.3': 2, 'CCNA2.4': 3 },
  },
  {
    id: 'ccna-ip-connectivity',
    number: 3,
    sectionGroup: 'ip-connectivity',
    label: 'Domain 3 (3.0): IP Connectivity',
    shortLabel: '3.0 IP Connectivity',
    examWeightRange: '25% of CCNA 200-301 v1.1 (IOS routing table, longest-prefix, AD, static/floating routes, OSPFv2, FHRP)',
    weight: 75 / 300,
    expectedItems: 75,
    topics: [
      'CCNA3.1 Cisco IOS Routing Table Parsing, Longest-Prefix Match, and Administrative Distance',
      'CCNA3.2 IPv4 and IPv6 Static, Host, Default, and Floating Static Route Failover',
      'CCNA3.3 Single-Area OSPFv2 Adjacencies, Router ID, DR/BDR Election, and Reference-Bandwidth Cost',
      'CCNA3.4 First Hop Redundancy Protocols (HSRP Active/Standby/Preempt, VRRP, and GLBP)',
    ],
    sectionMap: { 'CCNA3.1': 0, 'CCNA3.2': 1, 'CCNA3.3': 2, 'CCNA3.4': 3 },
  },
  {
    id: 'ccna-ip-services',
    number: 4,
    sectionGroup: 'ip-services',
    label: 'Domain 4 (4.0): IP Services',
    shortLabel: '4.0 IP Services',
    examWeightRange: '10% of CCNA 200-301 v1.1 (NAT/PAT, NTP/DNS/DHCP ip helper-address, SNMP/Syslog/QoS DSCP, SSH/TFTP/FTP)',
    weight: 30 / 300,
    expectedItems: 30,
    topics: [
      'CCNA4.1 Inside Source Static NAT, Dynamic NAT Pools, and PAT Port Overload',
      'CCNA4.2 NTP Stratum Hierarchy, Authoritative/Recursive DNS, and IOS DHCP Relay (ip helper-address)',
      'CCNA4.3 SNMPv2c/v3, Syslog Severity Levels (0-7), and QoS Classification, Marking, and DSCP PHB',
      'CCNA4.4 Secure Cisco IOS SSH Access vs Telnet and TFTP vs FTP Image Transfer',
    ],
    sectionMap: { 'CCNA4.1': 0, 'CCNA4.2': 1, 'CCNA4.3': 2, 'CCNA4.4': 3 },
  },
  {
    id: 'ccna-security-fundamentals',
    number: 5,
    sectionGroup: 'security-fundamentals',
    label: 'Domain 5 (5.0): Security Fundamentals',
    shortLabel: '5.0 Security Fundamentals',
    examWeightRange: '15% of CCNA 200-301 v1.1 (AAA TACACS+/RADIUS, IOS ACLs + wildcard masks, port-security/DAI/snooping, IPsec/WPA3)',
    weight: 45 / 300,
    expectedItems: 45,
    topics: [
      'CCNA5.1 Threat Mitigation, Defense-in-Depth, Password Policies, and AAA (TACACS+ vs RADIUS)',
      'CCNA5.2 Standard and Extended Numbered/Named IOS ACLs, Placement, and Wildcard Mask Logic',
      'CCNA5.3 Layer 2 Mitigations: Port Security, DHCP Snooping, and Dynamic ARP Inspection (DAI)',
      'CCNA5.4 Site-to-Site and Remote-Access IPsec VPNs and Wireless Security (WPA2, WPA3-SAE, 802.1X)',
    ],
    sectionMap: { 'CCNA5.1': 0, 'CCNA5.2': 1, 'CCNA5.3': 2, 'CCNA5.4': 3 },
  },
  {
    id: 'ccna-automation-programmability',
    number: 6,
    sectionGroup: 'automation-programmability',
    label: 'Domain 6 (6.0): Automation and Programmability',
    shortLabel: '6.0 Automation & Programmability',
    examWeightRange: '10% of CCNA 200-301 v1.1 (SDN planes, Cisco Catalyst Center/SD-Access, REST CRUD/JSON, Ansible/Terraform, AI/ML ops)',
    weight: 30 / 300,
    expectedItems: 30,
    topics: [
      'CCNA6.1 Traditional Distributed Control vs Controller-Based SDN Planes and Northbound/Southbound APIs',
      'CCNA6.2 Cisco Catalyst Center (DNA Center) Assurance and SD-Access Fabric Underlay and Overlay',
      'CCNA6.3 REST-Based APIs (HTTP CRUD Verbs, Status Codes, Auth) and JSON Data Structures',
      'CCNA6.4 Ansible, Terraform, Puppet, and Chef IaC Automation and Predictive AI/ML Operations (v1.1)',
    ],
    sectionMap: { 'CCNA6.1': 0, 'CCNA6.2': 1, 'CCNA6.3': 2, 'CCNA6.4': 3 },
  },
];

const OFFICIAL_TOPIC_IDS = CCNA_DOMAINS.flatMap((u) => u.topics.map((t) => t.split(' ')[0]));

const CCNA_SOURCE_CATALOG = [
  {
    id: 'cisco-ccna-overview',
    title: 'Cisco Certified Network Associate (CCNA) Certification Overview',
    organization: 'Cisco Systems, Inc.',
    url: CISCO_CCNA_OVERVIEW_URL,
    credibility: 'Official public Cisco enterprise networking certification overview defining exam scope and core skill domains.',
  },
  {
    id: 'cisco-ccna-200-301-topics',
    title: 'Cisco CCNA 200-301 v1.1 Official Exam Topics Blueprint',
    organization: 'Cisco Learning Network',
    url: CISCO_CCNA_TOPICS_URL,
    credibility: 'Official public six-domain blueprint specifying CCNA 200-301 v1.1 weights, IOS routing/switching, security, and AI/Terraform automation updates.',
  },
  {
    id: 'ietf-rfc791-ipv4',
    title: 'RFC 791: Internet Protocol (IPv4) Specification',
    organization: 'Internet Engineering Task Force (IETF)',
    url: RFC_791_URL,
    credibility: 'Foundational public Internet standard defining IPv4 packet headers, TTL, fragmentation, and addressing.',
  },
  {
    id: 'ietf-rfc8200-ipv6',
    title: 'RFC 8200: Internet Protocol, Version 6 (IPv6) Specification',
    organization: 'Internet Engineering Task Force (IETF)',
    url: RFC_8200_URL,
    credibility: 'Authoritative IETF standard governing IPv6 128-bit headers, prefix notation, extension headers, and neighbor discovery.',
  },
  {
    id: 'ietf-rfc2328-ospfv2',
    title: 'RFC 2328: OSPF Version 2 Link-State Routing Protocol',
    organization: 'Internet Engineering Task Force (IETF)',
    url: RFC_2328_URL,
    credibility: 'Canonical IETF specification defining OSPF Hello/Dead timers, neighbor states, Router ID, DR/BDR election, and SPF cost.',
  },
  {
    id: 'ietf-rfc1918-private-ip',
    title: 'RFC 1918: Address Allocation for Private Internets',
    organization: 'Internet Engineering Task Force (IETF)',
    url: RFC_1918_URL,
    credibility: 'Authoritative IETF standard defining private non-routable IPv4 blocks translated via enterprise NAT and PAT.',
  },
  {
    id: 'iana-service-ports',
    title: 'IANA Service Name and Transport Protocol Port Number Registry',
    organization: 'Internet Assigned Numbers Authority (IANA)',
    url: IANA_PORTS_URL,
    credibility: 'Global standards registry governing well-known TCP and UDP port assignments for SSH, DNS, DHCP, NTP, SNMP, Syslog, TACACS+, and HTTPS.',
  },
];

const sourceByUrl = new Map(CCNA_SOURCE_CATALOG.map((s) => [s.url, s]));

const sectionMetaByTopic = new Map();
for (const dom of CCNA_DOMAINS) {
  const chapterId = `ccna-ch-${String(dom.number).padStart(2, '0')}`;
  for (const [topicId, secIdx] of Object.entries(dom.sectionMap)) {
    const topicLabel = dom.topics.find((t) => t.startsWith(topicId + ' ')) || topicId;
    sectionMetaByTopic.set(topicId, {
      chapterNumber: dom.number,
      chapterId,
      domainId: dom.id,
      sectionId: `${chapterId}-section-${String(secIdx + 1).padStart(2, '0')}`,
      sectionLabel: topicLabel.slice(topicId.length + 1),
    });
  }
}

function chapterReferences(chapterNum) {
  const map = {
    1: [CISCO_CCNA_TOPICS_URL, RFC_791_URL, RFC_8200_URL],
    2: [CISCO_CCNA_TOPICS_URL, CISCO_CCNA_OVERVIEW_URL, IANA_PORTS_URL],
    3: [CISCO_CCNA_TOPICS_URL, RFC_2328_URL, RFC_791_URL],
    4: [CISCO_CCNA_TOPICS_URL, RFC_1918_URL, IANA_PORTS_URL],
    5: [CISCO_CCNA_TOPICS_URL, CISCO_CCNA_OVERVIEW_URL, RFC_1918_URL],
    6: [CISCO_CCNA_TOPICS_URL, CISCO_CCNA_OVERVIEW_URL, IANA_PORTS_URL],
  };
  return map[chapterNum] || map[1];
}

function sourceDetailsForChapter(chapterNum) {
  return chapterReferences(chapterNum).map((url) => {
    const s = sourceByUrl.get(url);
    return { title: s.title, organization: s.organization, url: s.url, credibility: s.credibility };
  });
}

module.exports = {
  CISCO_CCNA_OVERVIEW_URL,
  CISCO_CCNA_TOPICS_URL,
  RFC_791_URL,
  RFC_8200_URL,
  RFC_2328_URL,
  RFC_1918_URL,
  IANA_PORTS_URL,
  ALLOWED_HOSTS,
  CCNA_SKILLS,
  CCNA_DOMAINS,
  OFFICIAL_TOPIC_IDS,
  CCNA_SOURCE_CATALOG,
  sectionMetaByTopic,
  chapterReferences,
  sourceDetailsForChapter,
};
