#!/usr/bin/env node
'use strict';

// Public CompTIA Network+ (N10-009) Foundation Pilot blueprint metadata:
// 5 Official N10-009 Domains (50 + 45 + 40 + 35 + 50 = 220 items), 20 Topics (4 per domain),
// 5 Core Operational Skills (NET1-NET5), and reputable public HTTPS networking standards.
// 100% original study framework; zero copyrighted CompTIA questions, dumps, or exam text.

const COMPTIA_NETPLUS_URL = 'https://www.comptia.org/certifications/network';
const RFC_791_URL = 'https://www.rfc-editor.org/rfc/rfc791';
const RFC_8200_URL = 'https://www.rfc-editor.org/rfc/rfc8200';
const RFC_4291_URL = 'https://www.rfc-editor.org/rfc/rfc4291';
const RFC_2328_URL = 'https://www.rfc-editor.org/rfc/rfc2328';
const RFC_4271_URL = 'https://www.rfc-editor.org/rfc/rfc4271';
const RFC_1918_URL = 'https://www.rfc-editor.org/rfc/rfc1918';
const IANA_PORTS_URL = 'https://www.iana.org/assignments/service-names-port-numbers/service-names-port-numbers.xhtml';

const ALLOWED_HOSTS = new Set([
  'www.comptia.org',
  'www.rfc-editor.org',
  'www.iana.org',
]);

const NETPLUS_SKILLS = [
  { id: 'NET1', label: 'Networking Architecture & Addressing: Apply OSI/TCP-IP encapsulation, ports, NAT/PAT, VLSM/CIDR, IPv6, cloud overlays, and media specs.' },
  { id: 'NET2', label: 'Switching, Routing & Wireless Deployment: Configure 802.1Q VLANs, STP/LACP, OSPF/BGP metrics, Wi-Fi 6/6E/7 RF budgets, and MDF/IDF builds.' },
  { id: 'NET3', label: 'Network Operations & Continuity: Operate SNMP/Syslog/NetFlow monitoring, IPAM/documentation, FHRP/HA failover, and DNS/DHCP/NTP services.' },
  { id: 'NET4', label: 'Network Security & Segmentation: Enforce 802.1X NAC, Layer 2 defenses (DAI/DHCP snooping), stateful ACLs, IPsec/WireGuard VPNs, and Zero Trust.' },
  { id: 'NET5', label: 'Systematic Multi-Layer Troubleshooting: Execute the 7-step methodology across cabling/fiber optics, routing/VLAN faults, and CLI telemetry.' },
];

const NETPLUS_UNITS = [
  {
    number: 1,
    sectionGroup: 'networking-concepts',
    id: 'n10-networking-concepts',
    label: 'Domain 1 (1.0): Networking Concepts',
    shortLabel: '1.0 Networking Concepts',
    examWeightRange: '23% of N10-009 (OSI/TCP-IP, ports, switching/routing/NAT, IPv4/IPv6 VLSM, cloud/SD-WAN, copper/fiber)',
    weight: 50 / 220,
    topics: [
      'N1.1 OSI and TCP/IP Encapsulation, Frames, and Segments',
      'N1.2 Switching, Routing, NAT/PAT, Load Balancing, and Ports',
      'N1.3 IPv4 VLSM Subnetting, Supernetting, and IPv6 Addressing',
      'N1.4 Cloud Networking, SD-WAN, VXLAN, and Copper/Fiber Media',
    ],
    sectionMap: { 'N1.1': 0, 'N1.2': 1, 'N1.3': 2, 'N1.4': 3 },
  },
  {
    number: 2,
    sectionGroup: 'network-implementation',
    id: 'n10-network-implementation',
    label: 'Domain 2 (2.0): Network Implementation',
    shortLabel: '2.0 Network Implementation',
    examWeightRange: '20% of N10-009 (VLANs/802.1Q/STP/LACP, OSPF/BGP/AD, Wi-Fi 6/6E/7 RF, MDF/IDF/PoE)',
    weight: 45 / 220,
    topics: [
      'N2.1 VLANs, 802.1Q Trunking, STP Root Election, and LACP',
      'N2.2 Dynamic Routing: OSPF, BGP, Administrative Distance, and Metrics',
      'N2.3 Wireless LANs: Wi-Fi 6/6E/7, Channels, dBm/mW, and EIRP',
      'N2.4 Physical Topology, MDF/IDF Wiring, Patch Panels, and PoE',
    ],
    sectionMap: { 'N2.1': 0, 'N2.2': 1, 'N2.3': 2, 'N2.4': 3 },
  },
  {
    number: 3,
    sectionGroup: 'network-operations',
    id: 'n10-network-operations',
    label: 'Domain 3 (3.0): Network Operations',
    shortLabel: '3.0 Network Operations',
    examWeightRange: '19% of N10-009 (SNMP/Syslog/NetFlow, IPAM/diagrams, HA/VRRP/HSRP/DR, DNS/DHCP/NTP)',
    weight: 40 / 220,
    topics: [
      'N3.1 Monitoring and Telemetry: SNMPv3, Syslog, NetFlow, and Baselines',
      'N3.2 Network Diagrams, IPAM, Change Control, and Life-Cycle SOPs',
      'N3.3 High Availability, FHRP (VRRP/HSRP), NIC Teaming, and DR',
      'N3.4 Core Infrastructure Services: DNS, DHCP, and NTP/PTP',
    ],
    sectionMap: { 'N3.1': 0, 'N3.2': 1, 'N3.3': 2, 'N3.4': 3 },
  },
  {
    number: 4,
    sectionGroup: 'network-security',
    id: 'n10-network-security',
    label: 'Domain 4 (4.0): Network Security',
    shortLabel: '4.0 Network Security',
    examWeightRange: '14% of N10-009 (NAC/802.1X, L2 attacks/DAI/snooping, ACLs/IPsec/WireGuard, Zero Trust)',
    weight: 35 / 220,
    topics: [
      'N4.1 Network Access Control (NAC), 802.1X, RADIUS, and TACACS+',
      'N4.2 Layer 2 Attacks and Defenses: ARP, VLAN Hopping, and DHCP Snooping',
      'N4.3 Stateful Firewalls, ACL Order, IPsec, and WireGuard VPNs',
      'N4.4 Zero Trust Microsegmentation, Screened Subnets, and Hardening',
    ],
    sectionMap: { 'N4.1': 0, 'N4.2': 1, 'N4.3': 2, 'N4.4': 3 },
  },
  {
    number: 5,
    sectionGroup: 'network-troubleshooting',
    id: 'n10-network-troubleshooting',
    label: 'Domain 5 (5.0): Network Troubleshooting',
    shortLabel: '5.0 Network Troubleshooting',
    examWeightRange: '24% of N10-009 (7-step method, physical/fiber/RF faults, IP/VLAN/routing/DNS faults, CLI tools)',
    weight: 50 / 220,
    topics: [
      'N5.1 Structured Troubleshooting Methodology and Layer Isolation',
      'N5.2 Physical Media, Fiber Loss Budget, Transceiver, and RF Faults',
      'N5.3 IPv4/IPv6, VLAN, STP, Routing, DNS, and DHCP Fault Diagnosis',
      'N5.4 CLI Diagnostics: ping, traceroute, dig, mtr, tcpdump, and show',
    ],
    sectionMap: { 'N5.1': 0, 'N5.2': 1, 'N5.3': 2, 'N5.4': 3 },
  },
];

const OFFICIAL_TOPIC_IDS = NETPLUS_UNITS.flatMap((u) => u.topics.map((t) => t.split(' ')[0]));

const NETPLUS_SOURCE_CATALOG = [
  {
    id: 'comptia-n10-009',
    title: 'CompTIA Network+ (N10-009) Certification Overview and Exam Domains',
    organization: 'CompTIA',
    url: COMPTIA_NETPLUS_URL,
    credibility: 'Official public certification overview specifying the five N10-009 domain weights, exam format, and enterprise networking scope.',
  },
  {
    id: 'ietf-rfc-791',
    title: 'RFC 791: Internet Protocol (IPv4) Specification',
    organization: 'Internet Engineering Task Force (IETF)',
    url: RFC_791_URL,
    credibility: 'Foundational public IETF standard defining IPv4 packet headers, fragmentation, TTL decrement, and Layer 3 forwarding semantics.',
  },
  {
    id: 'ietf-rfc-8200',
    title: 'RFC 8200: Internet Protocol, Version 6 (IPv6) Specification',
    organization: 'Internet Engineering Task Force (IETF)',
    url: RFC_8200_URL,
    credibility: 'Authoritative public IETF Internet Standard specifying IPv6 40-byte fixed headers, extension headers, and 1,280-byte minimum MTU.',
  },
  {
    id: 'ietf-rfc-4291',
    title: 'RFC 4291: IP Version 6 Addressing Architecture',
    organization: 'Internet Engineering Task Force (IETF)',
    url: RFC_4291_URL,
    credibility: 'Authoritative IETF standard specifying IPv6 zero-compression rules, link-local fe80::/10, multicast ff00::/8, and Modified EUI-64.',
  },
  {
    id: 'ietf-rfc-2328',
    title: 'RFC 2328: OSPF Version 2 Link-State Routing Protocol',
    organization: 'Internet Engineering Task Force (IETF)',
    url: RFC_2328_URL,
    credibility: 'Authoritative public routing specification defining OSPF Area 0 backbone, LSAs, SPF Dijkstra calculation, and DR/BDR election.',
  },
  {
    id: 'ietf-rfc-4271',
    title: 'RFC 4271: A Border Gateway Protocol 4 (BGP-4)',
    organization: 'Internet Engineering Task Force (IETF)',
    url: RFC_4271_URL,
    credibility: 'Authoritative public standard defining inter-domain path-vector routing, TCP port 179 peering, AS_PATH loop prevention, and policies.',
  },
  {
    id: 'ietf-rfc-1918',
    title: 'RFC 1918: Address Allocation for Private Internets',
    organization: 'Internet Engineering Task Force (IETF)',
    url: RFC_1918_URL,
    credibility: 'Authoritative IETF standard specifying private IPv4 ranges (10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16) used behind NAT/PAT.',
  },
  {
    id: 'iana-service-ports',
    title: 'IANA Service Name and Transport Protocol Port Number Registry',
    organization: 'Internet Assigned Numbers Authority (IANA)',
    url: IANA_PORTS_URL,
    credibility: 'Authoritative global registry for well-known (0-1023), registered (1024-49151), and dynamic/ephemeral TCP and UDP ports.',
  },
];

const SECTION_HEADINGS_BY_UNIT = {
  1: [
    'OSI and TCP/IP Encapsulation, Frames, and Segments',
    'Switching, Routing, NAT/PAT, Load Balancing, and Ports',
    'IPv4 VLSM Subnetting, Supernetting, and IPv6 Addressing',
    'Cloud Networking, SD-WAN, VXLAN, and Copper/Fiber Media',
  ],
  2: [
    'VLANs, 802.1Q Trunking, STP Root Election, and LACP',
    'Dynamic Routing: OSPF, BGP, Administrative Distance, and Metrics',
    'Wireless LANs: Wi-Fi 6/6E/7, Channels, dBm/mW, and EIRP',
    'Physical Topology, MDF/IDF Wiring, Patch Panels, and PoE',
  ],
  3: [
    'Monitoring and Telemetry: SNMPv3, Syslog, NetFlow, and Baselines',
    'Network Diagrams, IPAM, Change Control, and Life-Cycle SOPs',
    'High Availability, FHRP (VRRP/HSRP), NIC Teaming, and DR',
    'Core Infrastructure Services: DNS, DHCP, and NTP/PTP',
  ],
  4: [
    'Network Access Control (NAC), 802.1X, RADIUS, and TACACS+',
    'Layer 2 Attacks and Defenses: ARP, VLAN Hopping, and DHCP Snooping',
    'Stateful Firewalls, ACL Order, IPsec, and WireGuard VPNs',
    'Zero Trust Microsegmentation, Screened Subnets, and Hardening',
  ],
  5: [
    'Structured Troubleshooting Methodology and Layer Isolation',
    'Physical Media, Fiber Loss Budget, Transceiver, and RF Faults',
    'IPv4/IPv6, VLAN, STP, Routing, DNS, and DHCP Fault Diagnosis',
    'CLI Diagnostics: ping, traceroute, dig, mtr, tcpdump, and show',
  ],
};

const sectionMetaByTopic = new Map();
for (const unit of NETPLUS_UNITS) {
  const chId = `netplus-ch-${String(unit.number).padStart(2, '0')}`;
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
  if (unitNumber === 1) return [COMPTIA_NETPLUS_URL, RFC_791_URL, RFC_8200_URL, RFC_4291_URL, IANA_PORTS_URL];
  if (unitNumber === 2) return [COMPTIA_NETPLUS_URL, RFC_2328_URL, RFC_4271_URL, RFC_1918_URL];
  if (unitNumber === 3) return [COMPTIA_NETPLUS_URL, IANA_PORTS_URL, RFC_1918_URL, RFC_791_URL];
  if (unitNumber === 4) return [COMPTIA_NETPLUS_URL, RFC_1918_URL, IANA_PORTS_URL, RFC_8200_URL];
  return [COMPTIA_NETPLUS_URL, RFC_791_URL, RFC_2328_URL, RFC_4271_URL, RFC_8200_URL];
}

function sourceDetailsForUnit(unitNumber) {
  const urls = new Set(unitReferences(unitNumber));
  return NETPLUS_SOURCE_CATALOG.filter((src) => urls.has(src.url)).slice(0, 3);
}

module.exports = {
  COMPTIA_NETPLUS_URL,
  RFC_791_URL,
  RFC_8200_URL,
  RFC_4291_URL,
  RFC_2328_URL,
  RFC_4271_URL,
  RFC_1918_URL,
  IANA_PORTS_URL,
  ALLOWED_HOSTS,
  NETPLUS_SKILLS,
  NETPLUS_UNITS,
  OFFICIAL_TOPIC_IDS,
  NETPLUS_SOURCE_CATALOG,
  SECTION_HEADINGS_BY_UNIT,
  sectionMetaByTopic,
  unitReferences,
  sourceDetailsForUnit,
};
