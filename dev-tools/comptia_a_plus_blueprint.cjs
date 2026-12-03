'use strict';

// Blueprint, official public reference URLs, 5 CompTIA A+ Core 1 & Core 2 domains,
// 20 skill topics, and programmatic IT support/hardware/networking/OS verification routines.

const COMPTIA_APLUS_URL = 'https://www.comptia.org/certifications/a';
const COMPTIA_OBJECTIVES_URL = 'https://www.comptia.org/training/resources/exam-objectives';
const RFC1918_URL = 'https://www.rfc-editor.org/rfc/rfc1918';
const RFC3927_URL = 'https://www.rfc-editor.org/rfc/rfc3927';
const MS_WIN_CLI_URL = 'https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/windows-commands';
const NIST_SP_URL = 'https://csrc.nist.gov/publications/sp';

const ALLOWED_HOSTS = new Set([
  'www.comptia.org',
  'www.rfc-editor.org',
  'learn.microsoft.com',
  'csrc.nist.gov',
]);

const APLUS_UNITS = [
  {
    id: 'aplus-c1-mobile-network',
    unitNumber: 1,
    label: 'Core 1: Mobile Devices & Networking',
    shortLabel: 'Core 1: Mobile & Networking',
    weight: 0.25,
    officialWeightMin: 22,
    officialWeightMax: 28,
    targetItems: 80,
  },
  {
    id: 'aplus-c1-hardware-cloud-tshoot',
    unitNumber: 2,
    label: 'Core 1: Hardware, Virtualization, Cloud & Hardware/Network Troubleshooting',
    shortLabel: 'Core 1: Hardware, Cloud & Troubleshooting',
    weight: 0.25,
    officialWeightMin: 22,
    officialWeightMax: 28,
    targetItems: 80,
  },
  {
    id: 'aplus-c2-operating-systems',
    unitNumber: 3,
    label: 'Core 2: Operating Systems (Windows, macOS & Linux)',
    shortLabel: 'Core 2: Operating Systems',
    weight: 0.18,
    officialWeightMin: 16,
    officialWeightMax: 22,
    targetItems: 60,
  },
  {
    id: 'aplus-c2-endpoint-security',
    unitNumber: 4,
    label: 'Core 2: Endpoint, SOHO & Physical Security',
    shortLabel: 'Core 2: Endpoint & SOHO Security',
    weight: 0.16,
    officialWeightMin: 14,
    officialWeightMax: 19,
    targetItems: 50,
  },
  {
    id: 'aplus-c2-software-ops',
    unitNumber: 5,
    label: 'Core 2: Software Troubleshooting & Operational Procedures',
    shortLabel: 'Core 2: Software & Operations',
    weight: 0.16,
    officialWeightMin: 14,
    officialWeightMax: 19,
    targetItems: 50,
  },
];

const APLUS_PRACTICES = [
  { id: 'AP1', label: 'Hardware, Mobile & Networking Diagnostics' },
  { id: 'AP2', label: 'Operating Systems & Command-Line Administration' },
  { id: 'AP3', label: 'Endpoint/SOHO Hardening & Malware Remediation' },
  { id: 'AP4', label: 'Six-Step Troubleshooting & Operational Procedures' },
];

const TOPIC_SPECS = [
  { id: '1.1', unit: 1, sec: 0, label: 'Laptop Hardware, Display Panels, Inverters & Mobile Accessories', practices: ['AP1'] },
  { id: '1.2', unit: 1, sec: 1, label: 'Mobile Connectivity, Cellular/Bluetooth Pairing, Syncing & MDM', practices: ['AP1'] },
  { id: '1.3', unit: 1, sec: 2, label: 'TCP/IP Ports, Protocols, Twisted-Pair Cabling & Fiber Connectors', practices: ['AP1'] },
  { id: '1.4', unit: 1, sec: 3, label: 'IPv4/IPv6 Addressing, Subnetting, APIPA, DHCP/DNS & SOHO Wi-Fi', practices: ['AP1'] },
  { id: '2.1', unit: 2, sec: 0, label: 'Motherboards, CPUs, RAM Channels/Bandwidth, Storage & RAID Levels', practices: ['AP1'] },
  { id: '2.2', unit: 2, sec: 1, label: 'Power Supplies, 80 Plus Efficiency, Cooling, UPS & Laser/Thermal Printers', practices: ['AP1'] },
  { id: '2.3', unit: 2, sec: 2, label: 'Virtualization Hypervisors, Resource Allocation & Cloud Computing Models', practices: ['AP1', 'AP4'] },
  { id: '2.4', unit: 2, sec: 3, label: 'Six-Step Methodology & Hardware, Storage, Display & Network Troubleshooting', practices: ['AP4'] },
  { id: '3.1', unit: 3, sec: 0, label: 'Windows Editions, Clean Installs, Upgrades, GPT/MBR & File Systems', practices: ['AP2'] },
  { id: '3.2', unit: 3, sec: 1, label: 'Windows Command Prompt, PowerShell, Administrative Tools & Control Panel', practices: ['AP2'] },
  { id: '3.3', unit: 3, sec: 2, label: 'Windows Networking, Domain Join, Group Policy & System Maintenance', practices: ['AP2'] },
  { id: '3.4', unit: 3, sec: 3, label: 'macOS Administration Features & Linux CLI Commands, Permissions & Packages', practices: ['AP2'] },
  { id: '4.1', unit: 4, sec: 0, label: 'Physical Security Controls, Workstation Hardening & OS Security Policies', practices: ['AP3'] },
  { id: '4.2', unit: 4, sec: 1, label: 'SOHO Router Hardening, WPA3/WPA2 Wireless Security & Firewall Rules', practices: ['AP3'] },
  { id: '4.3', unit: 4, sec: 2, label: 'Malware Types, Social Engineering Vectors & Mobile Endpoint Protections', practices: ['AP3'] },
  { id: '4.4', unit: 4, sec: 3, label: 'Seven-Step Malware Removal Process, Media Sanitization & Browser Hygiene', practices: ['AP3', 'AP4'] },
  { id: '5.1', unit: 5, sec: 0, label: 'Windows OS Boot Failures, BSODs, Slow Performance & Application Crashes', practices: ['AP4'] },
  { id: '5.2', unit: 5, sec: 1, label: 'Mobile OS App/Battery/Touchscreen Troubleshooting & Security Symptoms', practices: ['AP4'] },
  { id: '5.3', unit: 5, sec: 2, label: 'IT Documentation, Change Management, Backup Strategies & ESD/Lab Safety', practices: ['AP4'] },
  { id: '5.4', unit: 5, sec: 3, label: 'Remote Access Utilities, Scripting Fundamentals & Technician Professionalism', practices: ['AP4', 'AP2'] },
];

const OFFICIAL_TOPIC_IDS = TOPIC_SPECS.map((t) => t.id);

const PUBLIC_SOURCES = [
  {
    url: COMPTIA_APLUS_URL,
    title: 'CompTIA A+ Certification Program Overview',
    organization: 'CompTIA',
    credibility: 'Official public overview of the two-exam CompTIA A+ certification covering Core 1 hardware/networking/cloud and Core 2 operating systems/security/operations.',
  },
  {
    url: COMPTIA_OBJECTIVES_URL,
    title: 'CompTIA Public Exam Objectives Hub (A+ Core 1 & Core 2)',
    organization: 'CompTIA',
    credibility: 'Public domain weighting and objective framework reference used to structure Core 1 and Core 2 study coverage without reproducing official exam items.',
  },
  {
    url: RFC1918_URL,
    title: 'RFC 1918 — Address Allocation for Private Internets',
    organization: 'Internet Engineering Task Force (IETF)',
    credibility: 'Authoritative internet standard defining private IPv4 ranges (10.0.0.0/8, 172.16.0.0/12, and 192.168.0.0/16) used in SOHO and enterprise LANs.',
  },
  {
    url: RFC3927_URL,
    title: 'RFC 3927 — Dynamic Configuration of IPv4 Link-Local Addresses (APIPA)',
    organization: 'Internet Engineering Task Force (IETF)',
    credibility: 'Authoritative IETF specification defining the 169.254.0.0/16 APIPA self-assignment range when a DHCP server is unreachable.',
  },
  {
    url: MS_WIN_CLI_URL,
    title: 'Windows Commands Reference Documentation',
    organization: 'Microsoft Learn',
    credibility: 'Official Microsoft technical reference for Windows administrative CLI utilities including ipconfig, sfc, dism, chkdsk, netstat, robocopy, and diskpart.',
  },
  {
    url: NIST_SP_URL,
    title: 'NIST Special Publications (SP 800-88 Media Sanitization & Endpoint Hygiene)',
    organization: 'National Institute of Standards and Technology (NIST)',
    credibility: 'Federal technical guidance defining media clearing, purging, physical destruction, and workstation security hygiene standards.',
  },
];

function unitReferences(unitNum) {
  if (unitNum === 1) return [COMPTIA_APLUS_URL, COMPTIA_OBJECTIVES_URL, RFC1918_URL, RFC3927_URL];
  if (unitNum === 2) return [COMPTIA_APLUS_URL, COMPTIA_OBJECTIVES_URL];
  if (unitNum === 3) return [COMPTIA_APLUS_URL, COMPTIA_OBJECTIVES_URL, MS_WIN_CLI_URL];
  if (unitNum === 4) return [COMPTIA_APLUS_URL, COMPTIA_OBJECTIVES_URL, NIST_SP_URL];
  return [COMPTIA_APLUS_URL, COMPTIA_OBJECTIVES_URL, MS_WIN_CLI_URL, NIST_SP_URL];
}

function assertClose(actual, expected, tol = 1e-6, label = 'check') {
  if (!Number.isFinite(actual) || Math.abs(actual - expected) > tol) {
    throw new Error(`CompTIA A+ verification failed (${label}): got ${actual}, expected ${expected}`);
  }
}

function assertEqual(actual, expected, label = 'check') {
  if (actual !== expected) {
    throw new Error(`CompTIA A+ verification failed (${label}): got ${actual}, expected ${expected}`);
  }
}

function raidUsableCapacity(level, driveCount, driveSizeTB) {
  if (level === 'RAID0') return driveCount * driveSizeTB;
  if (level === 'RAID1') return Math.floor(driveCount / 2) * driveSizeTB;
  if (level === 'RAID5') return (driveCount - 1) * driveSizeTB;
  if (level === 'RAID6') return (driveCount - 2) * driveSizeTB;
  if (level === 'RAID10') return (driveCount / 2) * driveSizeTB;
  throw new Error(`Unknown RAID level: ${level}`);
}

function usableHostsIPv4(prefixLen) {
  return (2 ** (32 - prefixLen)) - 2;
}

function verifyAplusCoreRoutines() {
  const checks = [
    ['raid0-capacity', () => assertEqual(raidUsableCapacity('RAID0', 4, 2), 8, 'raid0-4x2tb')],
    ['raid1-capacity', () => assertEqual(raidUsableCapacity('RAID1', 2, 4), 4, 'raid1-2x4tb')],
    ['raid5-capacity', () => assertEqual(raidUsableCapacity('RAID5', 4, 4), 12, 'raid5-4x4tb')],
    ['raid6-capacity', () => assertEqual(raidUsableCapacity('RAID6', 5, 4), 12, 'raid6-5x4tb')],
    ['raid10-capacity', () => assertEqual(raidUsableCapacity('RAID10', 4, 6), 12, 'raid10-4x6tb')],
    ['psu-80plus-gold-draw', () => {
      // 450W DC load at 90% PSU efficiency -> 450 / 0.90 = 500W AC wall draw
      assertClose(450 / 0.90, 500, 1e-6, 'psu-wall-draw');
    }],
    ['ohms-power-wattage', () => {
      // P = V * I -> 12V rail at 18A supplies 216W
      assertEqual(12 * 18, 216, '12v-rail-power');
    }],
    ['ups-runtime-minutes', () => {
      // 300 Wh usable battery energy feeding 150 W workstation -> 2.0 hours = 120 minutes
      assertEqual((300 / 150) * 60, 120, 'ups-runtime');
    }],
    ['subnet-slash24-hosts', () => assertEqual(usableHostsIPv4(24), 254, 'slash24-hosts')],
    ['subnet-slash26-hosts', () => assertEqual(usableHostsIPv4(26), 62, 'slash26-hosts')],
    ['subnet-slash28-hosts', () => assertEqual(usableHostsIPv4(28), 14, 'slash28-hosts')],
    ['ram-ddr4-3200-dual-channel', () => {
      // Single channel DDR4-3200 = 3200 MT/s * 8 B = 25,600 MB/s; Dual channel = 51,200 MB/s
      assertEqual(3200 * 8 * 2, 51200, 'ddr4-3200-dual');
    }],
    ['decimal-tb-to-binary-gib', () => {
      // 1 decimal TB (1e12 bytes) / 1024^3 = 931.32 GiB
      assertClose(1e12 / (1024 ** 3), 931.322575, 1e-3, 'tb-to-gib');
    }],
    ['chmod-octal-750', () => {
      // rwx (4+2+1=7), r-x (4+0+1=5), --- (0) -> 750
      assertEqual((4 + 2 + 1) * 100 + (4 + 1) * 10 + 0, 750, 'chmod-750');
    }],
    ['well-known-ports-map', () => {
      const ports = { SSH: 22, DNS: 53, DHCP_SRV: 67, HTTP: 80, HTTPS: 443, SMB: 445, RDP: 3389 };
      assertEqual(ports.SSH + ports.HTTPS + ports.RDP, 3854, 'ports-check');
    }],
  ];
  for (const [, fn] of checks) fn();
  return checks.map(([name]) => name);
}

module.exports = {
  COMPTIA_APLUS_URL,
  COMPTIA_OBJECTIVES_URL,
  RFC1918_URL,
  RFC3927_URL,
  MS_WIN_CLI_URL,
  NIST_SP_URL,
  ALLOWED_HOSTS,
  APLUS_UNITS,
  APLUS_PRACTICES,
  TOPIC_SPECS,
  OFFICIAL_TOPIC_IDS,
  PUBLIC_SOURCES,
  unitReferences,
  assertClose,
  assertEqual,
  raidUsableCapacity,
  usableHostsIPv4,
  verifyAplusCoreRoutines,
};
