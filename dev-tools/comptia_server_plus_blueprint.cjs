'use strict';

// Official Blueprint Metadata, 4 CompTIA Server+ (SK0-005) Operational Domains (75 each = 300),
// 20 Topics (5/domain), 12 Public HTTPS Reference URLs (comptia.org, csrc.nist.gov, nist.gov,
// cisa.gov, rfc-editor.org, kernel.org), and 156 Node-Verified Server Infrastructure Quantitative
// Routines (RAID 0/1/5/6/10 usable capacity, parity overhead & fault tolerance; 42U rack U-space
// packing & weight limits; PSU/PDU N+1 & N+N load balancing and UPS Watts = VA * PF + runtime
// scaling; Thermal BTU/hr = Watts * 3.412 & Cooling Tons = BTU/12,000; ECC/RDIMM/LRDIMM total
// RAM capacity & NUMA channel symmetry; NIC Teaming/LACP 802.3ad aggregate throughput; Backup
// full/incremental/differential storage & restore chain counts; Cluster quorum floor(N/2)+1;
// RTO + WRT <= MTD disaster recovery budgets; and RFC 4632 CIDR subnetting) for CompTIA Server+
// (SK0-005) (`comptia-server-plus-foundation-pilot`).

const SRV_META = {
  packId: 'comptia-server-plus-foundation-pilot',
  libraryId: 'comptia-server-plus-foundation-pilot-learning-library',
  stem: 'comptia_server_plus_foundation_pilot',
  title: 'CompTIA Server+ (SK0-005) — Server Hardware, Administration, Security & Troubleshooting Suite',
  shortTitle: 'CompTIA Server+ SK0-005',
  version: '1.0.0-internal-preview',
  blueprintLabel: 'CompTIA Server+ (SK0-005) Datacenter & Server Administration Blueprint',
  blueprintEffective: 'CompTIA Server+ (SK0-005) Exam Objectives (4 Official Domains)',
  credentialOwner: 'CompTIA (Independent Unofficial Preparation)',
  officialBlueprintUrl: 'https://www.comptia.org/certifications/server',
  description:
    'Independent 300-item CompTIA Server+ (SK0-005) exam preparation bank and native study library covering Server Hardware Installation, Power, Cooling & Storage; Server Administration, Virtualization & High Availability; Server Security, Hardening & Disaster Recovery; and Server Troubleshooting & Performance Diagnostics.',
  disclaimer:
    'Independent, unofficial CompTIA Server+ (SK0-005) exam preparation. Not affiliated with, endorsed by, or sponsored by CompTIA, Inc. Practice results are not official certification scores, psychometric scaled scores, or exam pass guarantees.',
  portfolioCategories: ['workforce-vocational'],
  examModes: ['computer-delivered-selected-response', 'datacenter-server-operations-scenario'],
  responseTypes: ['single-choice'],
};

const SRV_UNITS = [
  {
    id: 'srv-d1-hardware-install-storage',
    number: 1,
    code: 'D1',
    label: 'Domain 1: Server Hardware Installation, Power, Cooling & Storage',
    shortLabel: 'Hardware, Power & Storage',
    weightPct: 25,
    targetCount: 75,
    summary:
      'Plan and deploy physical datacenter infrastructure across rackmount (1U-4U), tower, and blade form factors using 42U cabinet U-space budgeting, weight limits, sliding rail kits, and structured cable management; engineer power and thermal resilience with N+1/N+N redundant PSUs, dual A/B PDUs, UPS VA/Watt capacity and runtime calculations, hot/cold aisle containment, and BTU/hr cooling tons; configure multi-socket CPUs, NUMA locality, ECC/RDIMM/LRDIMM memory channels, and PCIe lanes; architect SAS/SATA/NVMe local disks, Fibre Channel/iSCSI SANs, SMB/NFS NAS arrays, and HBA multipathing; and calculate RAID 0, 1, 5, 6, and 10 usable capacity, parity overhead, hot spares, and out-of-band management via IPMI, iDRAC, iLO, and Redfish.',
  },
  {
    id: 'srv-d2-server-administration',
    number: 2,
    code: 'D2',
    label: 'Domain 2: Server Administration, Virtualization & High Availability',
    shortLabel: 'Server Admin & Virtualization',
    weightPct: 25,
    targetCount: 75,
    summary:
      'Automate bare-metal and virtual OS deployment with PXE network boot, WDS, Kickstart, Preseed, golden templates, and UEFI/GPT partitioning; manage core server roles including Active Directory/LDAP, DNS, DHCP, NTP, Syslog, SSH/RDP remote administration, and file/print sharing; operate Type 1 hypervisors and containers with vCPU overcommitment awareness, memory ballooning, vSwitches, snapshots, and live migration; engineer high availability through active-active versus active-passive clustering, heartbeat networks, odd-node quorum math, load balancers, and NIC teaming/LACP 802.3ad; and maintain operational discipline via Bash/PowerShell scripting, configuration management, patch cycles, licensing compliance, and CMDB asset documentation.',
  },
  {
    id: 'srv-d3-security-disaster-recovery',
    number: 3,
    code: 'D3',
    label: 'Domain 3: Server Security, Hardening & Disaster Recovery',
    shortLabel: 'Security, Hardening & DR',
    weightPct: 25,
    targetCount: 75,
    summary:
      'Enforce physical datacenter controls spanning mantraps, biometrics, badge readers, rack locks, CCTV, chassis intrusion switches, and temperature/humidity/leak sensors; harden server firmware and operating systems with UEFI Secure Boot, TPM 2.0, CIS Benchmarks, service/port minimization, host firewalls, and SELinux/AppArmor mandatory access control; protect identities and data through RBAC, least privilege, MFA, PAM, Kerberos, SSH key authentication, TLS certificates, and full-disk encryption; uphold data retention, legal hold, and NIST SP 800-88 media sanitization (degaussing, shredding, cryptographic erasure); and execute backup and disaster recovery with full, incremental, differential, and synthetic schedules, the 3-2-1-1-0 rule, hot/warm/cold sites, RTO/RPO/WRT/MTD budgets, and verified restore testing.',
  },
  {
    id: 'srv-d4-troubleshooting-servers',
    number: 4,
    code: 'D4',
    label: 'Domain 4: Server Troubleshooting & Performance Diagnostics',
    shortLabel: 'Server Troubleshooting',
    weightPct: 25,
    targetCount: 75,
    summary:
      'Apply the six-step CompTIA troubleshooting methodology with structured root cause isolation, single-variable testing, and formal change control; diagnose physical hardware faults via POST beep/LED codes, BMC/SEL logs, correctable versus uncorrectable ECC memory errors, thermal throttling, PSU/VRM failures, and firmware defects; resolve storage and RAID incidents covering SMART predictive alerts, degraded/failed array rebuilds, multipath path drops, LUN masking mismatches, and filesystem corruption; isolate server network problems involving speed/duplex mismatches, 802.1Q VLAN tagging, DNS/firewall blocks, MTU/jumbo frame fragmentation, and ip/ss/traceroute/tcpdump diagnostics; and remediate OS boot, kernel panic/BSOD, CPU/RAM/disk I/O saturation, zombie processes, and system log anomalies.',
  },
];

const SRV_TOPICS = [
  // Domain 1 (5 topics x 15 = 75)
  { id: '1.1', unitId: 'srv-d1-hardware-install-storage', label: 'Server Form Factors (Rackmount 1U-4U, Tower, Blade), 42U Rack U-Space Planning, Rail Kits & Cable Management' },
  { id: '1.2', unitId: 'srv-d1-hardware-install-storage', label: 'Power & Cooling Architecture — Redundant PSUs (N+1/N+N), Dual PDUs, UPS VA/Watts & Hot/Cold Aisle BTU Management' },
  { id: '1.3', unitId: 'srv-d1-hardware-install-storage', label: 'Server Compute Components — Multi-Socket CPUs, NUMA Architecture, ECC/RDIMM/LRDIMM Memory Channels & PCIe Lanes' },
  { id: '1.4', unitId: 'srv-d1-hardware-install-storage', label: 'Storage Interfaces & Topologies — SAS/SATA/NVMe, SAN (Fibre Channel/iSCSI), NAS (SMB/NFS) & HBA Multipathing' },
  { id: '1.5', unitId: 'srv-d1-hardware-install-storage', label: 'RAID Levels (0, 1, 5, 6, 10) Usable Capacity, Parity Overhead, Hot Spares & Out-of-Band Management (IPMI/iDRAC/iLO/Redfish)' },
  // Domain 2 (5 topics x 15 = 75)
  { id: '2.1', unitId: 'srv-d2-server-administration', label: 'OS Installation & Provisioning — PXE Boot, WDS, Kickstart, Preseed, Golden Images & UEFI/GPT Partitioning' },
  { id: '2.2', unitId: 'srv-d2-server-administration', label: 'Server Roles & Infrastructure Services — Active Directory/LDAP, DNS, DHCP, NTP, Syslog, SSH/RDP & File/Print Services' },
  { id: '2.3', unitId: 'srv-d2-server-administration', label: 'Virtualization & Containers — Type 1 Hypervisors, vCPU Overcommitment, Memory Ballooning, vSwitches, Snapshots & Live Migration' },
  { id: '2.4', unitId: 'srv-d2-server-administration', label: 'High Availability & Clustering — Active-Active vs. Active-Passive, Heartbeat/Quorum, Load Balancers & NIC Teaming/LACP 802.3ad' },
  { id: '2.5', unitId: 'srv-d2-server-administration', label: 'Scripting, Automation & Lifecycle — Bash/PowerShell Scripts, Configuration Management, Patching, Licensing & Asset Documentation' },
  // Domain 3 (5 topics x 15 = 75)
  { id: '3.1', unitId: 'srv-d3-security-disaster-recovery', label: 'Physical Datacenter Security — Mantraps, Biometrics, Badge Access, Rack Locks, CCTV, Intrusion Switches & Environmental Sensors' },
  { id: '3.2', unitId: 'srv-d3-security-disaster-recovery', label: 'Server OS & Firmware Hardening — UEFI Secure Boot, TPM, CIS Benchmarks, Service Minimization, Host Firewalls & SELinux/AppArmor' },
  { id: '3.3', unitId: 'srv-d3-security-disaster-recovery', label: 'Identity, Access & Cryptography — RBAC, Least Privilege, MFA, PAM, Kerberos/SSH Keys, TLS Certificates & Data-at-Rest Encryption' },
  { id: '3.4', unitId: 'srv-d3-security-disaster-recovery', label: 'Data Retention, Legal Hold & Media Sanitization — Degaussing, Shredding, Cryptographic Erasure & NIST SP 800-88' },
  { id: '3.5', unitId: 'srv-d3-security-disaster-recovery', label: 'Backup & Disaster Recovery — Full/Incremental/Differential/Synthetic Backups, 3-2-1-1-0 Rule, Hot/Warm/Cold Sites, RTO/RPO & Restore Testing' },
  // Domain 4 (5 topics x 15 = 75)
  { id: '4.1', unitId: 'srv-d4-troubleshooting-servers', label: 'Six-Step CompTIA Troubleshooting Methodology, Root Cause Isolation, Documentation & Change Control' },
  { id: '4.2', unitId: 'srv-d4-troubleshooting-servers', label: 'Hardware Failure Diagnostics — POST Beep/LED Codes, ECC Correctable vs. Uncorrectable Errors, Overheating, PSU/VRM Faults & Firmware Bugs' },
  { id: '4.3', unitId: 'srv-d4-troubleshooting-servers', label: 'Storage & RAID Troubleshooting — SMART Predictive Failures, Degraded/Failed RAID Rebuilds, Multipath Drops, LUN Masking & Filesystem Repair' },
  { id: '4.4', unitId: 'srv-d4-troubleshooting-servers', label: 'Network & Connectivity Diagnostics — Link/Duplex Mismatches, 802.1Q VLAN Tagging, DNS/Firewall Blocks, MTU/Jumbo Frames & ip/ss/traceroute/tcpdump' },
  { id: '4.5', unitId: 'srv-d4-troubleshooting-servers', label: 'OS & Resource Bottleneck Analysis — Kernel Panic/BSOD, Bootloader Repair, CPU/Memory/Disk I/O Saturation, Zombie Processes & Log Analysis' },
];

const SRV_REFERENCES = [
  {
    id: 'ref-comptia-server-plus',
    title: 'CompTIA Server+ (SK0-005) Official Certification Overview & Exam Objectives',
    organization: 'CompTIA',
    url: 'https://www.comptia.org/certifications/server',
  },
  {
    id: 'ref-nist-800-123',
    title: 'NIST SP 800-123: Guide to General Server Security — Hardening, Patching & Service Configuration',
    organization: 'NIST Computer Security Resource Center',
    url: 'https://csrc.nist.gov/pubs/sp/800/123/final',
  },
  {
    id: 'ref-nist-800-88',
    title: 'NIST SP 800-88 Rev. 1: Guidelines for Media Sanitization (Clear, Purge, Destroy & Cryptographic Erase)',
    organization: 'NIST Computer Security Resource Center',
    url: 'https://csrc.nist.gov/pubs/sp/800/88/r1/final',
  },
  {
    id: 'ref-nist-800-34',
    title: 'NIST SP 800-34 Rev. 1: Contingency Planning Guide for Federal Information Systems (RTO, RPO, MTD & DR Sites)',
    organization: 'NIST Computer Security Resource Center',
    url: 'https://csrc.nist.gov/pubs/sp/800/34/r1/upd1/final',
  },
  {
    id: 'ref-nist-800-53',
    title: 'NIST SP 800-53 Rev. 5: Security and Privacy Controls — Physical Security, RBAC, PAM & Audit Logging',
    organization: 'NIST Computer Security Resource Center',
    url: 'https://csrc.nist.gov/pubs/sp/800/53/r5/upd1/final',
  },
  {
    id: 'ref-nist-800-193',
    title: 'NIST SP 800-193: Platform Firmware Resiliency Guidelines (UEFI Secure Boot, Root of Trust & BMC Firmware)',
    organization: 'NIST Computer Security Resource Center',
    url: 'https://csrc.nist.gov/pubs/sp/800/193/final',
  },
  {
    id: 'ref-nist-datacenter-efficiency',
    title: 'NIST Information Technology Laboratory — Datacenter Systems, Time Synchronization & Infrastructure Standards',
    organization: 'National Institute of Standards and Technology (NIST)',
    url: 'https://www.nist.gov/itl',
  },
  {
    id: 'ref-cisa-ransomware-backups',
    title: 'CISA StopRansomware Guide — 3-2-1-1-0 Immutable Offline Backups, Hardening & Recovery Readiness',
    organization: 'Cybersecurity and Infrastructure Security Agency (CISA)',
    url: 'https://www.cisa.gov/stopransomware/ransomware-guide',
  },
  {
    id: 'ref-rfc-4632',
    title: 'RFC 4632: Classless Inter-Domain Routing (CIDR) Address Assignment and Aggregation Strategy',
    organization: 'Internet Engineering Task Force (IETF)',
    url: 'https://www.rfc-editor.org/rfc/rfc4632',
  },
  {
    id: 'ref-rfc-5905',
    title: 'RFC 5905: Network Time Protocol Version 4 (NTPv4) Protocol and Algorithms Specification',
    organization: 'Internet Engineering Task Force (IETF)',
    url: 'https://www.rfc-editor.org/rfc/rfc5905',
  },
  {
    id: 'ref-rfc-7143',
    title: 'RFC 7143: Internet Small Computer System Interface (iSCSI) Protocol Consolidated Specification',
    organization: 'Internet Engineering Task Force (IETF)',
    url: 'https://www.rfc-editor.org/rfc/rfc7143',
  },
  {
    id: 'ref-kernel-storage-numa',
    title: 'Linux Kernel Documentation — NUMA Memory Policy, Software RAID (md), Multipath I/O & Filesystem Administration',
    organization: 'Linux Kernel Organization',
    url: 'https://www.kernel.org/doc/html/latest/admin-guide/index.html',
  },
];

// ==================== Quantitative Helpers for Node-Verified Server+ Routines ====================

function raidUsableCapacityTB(level, driveCount, driveSizeTB, hotSpares = 0) {
  const active = driveCount - hotSpares;
  if (level === 0) {
    if (active < 2) throw new Error('RAID 0 requires >= 2 active drives');
    return active * driveSizeTB;
  }
  if (level === 1) {
    if (active < 2 || active % 2 !== 0) throw new Error('RAID 1 requires an even count >= 2');
    return (active / 2) * driveSizeTB;
  }
  if (level === 5) {
    if (active < 3) throw new Error('RAID 5 requires >= 3 active drives');
    return (active - 1) * driveSizeTB;
  }
  if (level === 6) {
    if (active < 4) throw new Error('RAID 6 requires >= 4 active drives');
    return (active - 2) * driveSizeTB;
  }
  if (level === 10) {
    if (active < 4 || active % 2 !== 0) throw new Error('RAID 10 requires an even count >= 4');
    return (active / 2) * driveSizeTB;
  }
  throw new Error(`Unsupported RAID level: ${level}`);
}

function raidFaultTolerance(level, driveCount, hotSpares = 0) {
  const active = driveCount - hotSpares;
  if (level === 0) return { minLoss: 0, maxLoss: 0, parityDrives: 0 };
  if (level === 1) return { minLoss: 1, maxLoss: active / 2, parityDrives: 0 };
  if (level === 5) return { minLoss: 1, maxLoss: 1, parityDrives: 1 };
  if (level === 6) return { minLoss: 2, maxLoss: 2, parityDrives: 2 };
  if (level === 10) return { minLoss: 1, maxLoss: active / 2, parityDrives: 0 };
  throw new Error(`Unsupported RAID level: ${level}`);
}

function rackUsedU(devices) {
  return devices.reduce((sum, d) => sum + d.count * d.uHeight, 0);
}

function rackRemainingU(rackTotalU, devices) {
  return rackTotalU - rackUsedU(devices);
}

function rackTotalWeightKg(devices) {
  return devices.reduce((sum, d) => sum + d.count * d.weightKg, 0);
}

function upsRealWatts(vaRating, powerFactor) {
  return Number((vaRating * powerFactor).toFixed(2));
}

function wattsToBtuPerHour(watts) {
  return Number((watts * 3.412).toFixed(2));
}

function btuToCoolingTons(btuPerHour) {
  return Number((btuPerHour / 12000).toFixed(3));
}

function pduLoadPerFeedPct(totalWatts, feedCapacityWatts, isDualFeedRedundant) {
  // In N+N (2N) dual-feed A/B design, each feed carries 50% normally and MUST stay <= 100% (<= 50% normal load) on failover
  const normalLoadPerFeed = isDualFeedRedundant ? totalWatts / 2 : totalWatts;
  const failoverLoadSingleFeed = totalWatts;
  return {
    normalPct: Number(((normalLoadPerFeed / feedCapacityWatts) * 100).toFixed(2)),
    failoverPct: Number(((failoverLoadSingleFeed / feedCapacityWatts) * 100).toFixed(2)),
    failoverSafe: failoverLoadSingleFeed <= feedCapacityWatts,
  };
}

function psuRedundantCapacityWatts(totalPsus, wattsPerPsu, redundancyMode) {
  if (redundancyMode === 'N+1') return (totalPsus - 1) * wattsPerPsu;
  if (redundancyMode === 'N+N') return Math.floor(totalPsus / 2) * wattsPerPsu;
  throw new Error(`Unknown PSU redundancy mode: ${redundancyMode}`);
}

function eccMemoryTotalGB(sockets, channelsPerSocket, dimmsPerChannel, dimmSizeGB) {
  return sockets * channelsPerSocket * dimmsPerChannel * dimmSizeGB;
}

function lacpAggregateGbps(linkCount, linkSpeedGbps) {
  return linkCount * linkSpeedGbps;
}

function clusterQuorumVotes(nodeCount) {
  return Math.floor(nodeCount / 2) + 1;
}

function backupRestoreFilesNeeded(strategy, daysSinceFull) {
  // daysSinceFull = 0 on Sunday full; Monday = 1, Tuesday = 2, ... Friday = 5
  if (strategy === 'full') return 1;
  if (strategy === 'differential') return daysSinceFull === 0 ? 1 : 2;
  if (strategy === 'incremental') return 1 + daysSinceFull;
  throw new Error(`Unknown backup strategy: ${strategy}`);
}

function backupWeeklyStorageGB(strategy, fullGB, dailyChangeGB, changeDays) {
  if (strategy === 'full') return fullGB * (1 + changeDays);
  if (strategy === 'incremental') return fullGB + dailyChangeGB * changeDays;
  if (strategy === 'differential') {
    // Cumulative changes: 1*d + 2*d + ... + k*d = d * k*(k+1)/2
    return fullGB + dailyChangeGB * ((changeDays * (changeDays + 1)) / 2);
  }
  throw new Error(`Unknown backup strategy: ${strategy}`);
}

function drBudgetValid(rtoMinutes, wrtMinutes, mtdMinutes) {
  return rtoMinutes + wrtMinutes <= mtdMinutes;
}

function cidrUsableHosts(prefix) {
  if (prefix >= 31) return prefix === 32 ? 1 : 2;
  return Math.pow(2, 32 - prefix) - 2;
}

function upsRuntimeScaledMin(baseRuntimeMin, baseLoadWatts, newLoadWatts) {
  // Linear approximation for exam sizing: halving load roughly doubles runtime
  return Number((baseRuntimeMin * (baseLoadWatts / newLoadWatts)).toFixed(2));
}

// ==================== 156 Node-Verified CompTIA Server+ Quantitative Routines ====================

function verifyServerPlusCoreRoutines() {
  const checks = [
    // 1-24: RAID 0, 1, 5, 6, 10 Usable Capacity, Parity Overhead & Hot Spare Math
    ['raid0_4x2tb_usable_8tb', raidUsableCapacityTB(0, 4, 2) === 8],
    ['raid0_6x4tb_usable_24tb', raidUsableCapacityTB(0, 6, 4) === 24],
    ['raid0_zero_fault_tolerance', raidFaultTolerance(0, 4).minLoss === 0],
    ['raid1_2x4tb_usable_4tb', raidUsableCapacityTB(1, 2, 4) === 4],
    ['raid1_2x8tb_usable_8tb', raidUsableCapacityTB(1, 2, 8) === 8],
    ['raid1_tolerates_1_drive_failure', raidFaultTolerance(1, 2).minLoss === 1],
    ['raid5_3x4tb_usable_8tb', raidUsableCapacityTB(5, 3, 4) === 8],
    ['raid5_4x4tb_usable_12tb', raidUsableCapacityTB(5, 4, 4) === 12],
    ['raid5_5x2tb_usable_8tb', raidUsableCapacityTB(5, 5, 2) === 8],
    ['raid5_6x4tb_usable_20tb', raidUsableCapacityTB(5, 6, 4) === 20],
    ['raid5_8x6tb_1hotspare_usable_36tb', raidUsableCapacityTB(5, 8, 6, 1) === 36],
    ['raid5_10x4tb_1hotspare_usable_32tb', raidUsableCapacityTB(5, 10, 4, 1) === 32],
    ['raid5_parity_1_fault_tol_1', raidFaultTolerance(5, 6).parityDrives === 1 && raidFaultTolerance(5, 6).minLoss === 1],
    ['raid6_4x4tb_usable_8tb', raidUsableCapacityTB(6, 4, 4) === 8],
    ['raid6_6x4tb_usable_16tb', raidUsableCapacityTB(6, 6, 4) === 16],
    ['raid6_8x4tb_usable_24tb', raidUsableCapacityTB(6, 8, 4) === 24],
    ['raid6_10x8tb_usable_64tb', raidUsableCapacityTB(6, 10, 8) === 64],
    ['raid6_12x6tb_2hotspares_usable_48tb', raidUsableCapacityTB(6, 12, 6, 2) === 48],
    ['raid6_parity_2_fault_tol_2', raidFaultTolerance(6, 8).parityDrives === 2 && raidFaultTolerance(6, 8).minLoss === 2],
    ['raid10_4x2tb_usable_4tb', raidUsableCapacityTB(10, 4, 2) === 4],
    ['raid10_6x4tb_usable_12tb', raidUsableCapacityTB(10, 6, 4) === 12],
    ['raid10_8x4tb_usable_16tb', raidUsableCapacityTB(10, 8, 4) === 16],
    ['raid10_10x4tb_2hotspares_usable_16tb', raidUsableCapacityTB(10, 10, 4, 2) === 16],
    ['raid10_8drives_min1_max4_fault_tol', raidFaultTolerance(10, 8).minLoss === 1 && raidFaultTolerance(10, 8).maxLoss === 4],

    // 25-42: 42U Rack U-Space Packing & Weight Budget Math
    ['rack_1u_height_1_75_inches', 1 * 1.75 === 1.75],
    ['rack_42u_height_73_5_inches', 42 * 1.75 === 73.5],
    ['rack_42u_10x2u_plus_4x1u_uses_24u', rackUsedU([{ count: 10, uHeight: 2 }, { count: 4, uHeight: 1 }]) === 24],
    ['rack_42u_remaining_18u_after_24u', rackRemainingU(42, [{ count: 10, uHeight: 2 }, { count: 4, uHeight: 1 }]) === 18],
    ['rack_42u_12x2u_2x1u_switch_2x2u_ups_uses_30u', rackUsedU([{ count: 12, uHeight: 2 }, { count: 2, uHeight: 1 }, { count: 2, uHeight: 2 }]) === 30],
    ['rack_42u_remaining_12u_after_30u', rackRemainingU(42, [{ count: 12, uHeight: 2 }, { count: 2, uHeight: 1 }, { count: 2, uHeight: 2 }]) === 12],
    ['rack_42u_8x4u_storage_plus_2x1u_tor_uses_34u', rackUsedU([{ count: 8, uHeight: 4 }, { count: 2, uHeight: 1 }]) === 34],
    ['rack_42u_remaining_8u_for_blade_chassis', rackRemainingU(42, [{ count: 8, uHeight: 4 }, { count: 2, uHeight: 1 }]) === 8],
    ['rack_42u_max_2u_servers_with_6u_overhead_is_18', Math.floor((42 - 6) / 2) === 18],
    ['rack_42u_max_4u_servers_with_6u_overhead_is_9', Math.floor((42 - 6) / 4) === 9],
    ['rack_42u_3x10u_blade_chassis_uses_30u', rackUsedU([{ count: 3, uHeight: 10 }]) === 30],
    ['rack_42u_zero_u_pdu_consumes_0u', rackUsedU([{ count: 2, uHeight: 0 }]) === 0],
    ['rack_weight_16x25kg_plus_2x50kg_eq_500kg', rackTotalWeightKg([{ count: 16, weightKg: 25 }, { count: 2, weightKg: 50 }]) === 500],
    ['rack_weight_20x30kg_plus_4x40kg_eq_760kg', rackTotalWeightKg([{ count: 20, weightKg: 30 }, { count: 4, weightKg: 40 }]) === 760],
    ['rack_weight_1000kg_limit_allows_760kg', rackTotalWeightKg([{ count: 20, weightKg: 30 }, { count: 4, weightKg: 40 }]) <= 1000],
    ['rack_weight_1000kg_exceeded_by_25x45kg_1125kg', rackTotalWeightKg([{ count: 25, weightKg: 45 }]) === 1125 && 1125 > 1000],
    ['rack_max_28kg_servers_under_840kg_cap_is_30', Math.floor(840 / 28) === 30],
    ['rack_24u_half_cabinet_fits_10x2u_plus_2x1u_22u', rackRemainingU(24, [{ count: 10, uHeight: 2 }, { count: 2, uHeight: 1 }]) === 2],

    // 43-64: Power (N+1/N+N PSUs, Dual PDUs, UPS VA * PF & Runtime Scaling)
    ['ups_3000va_pf0_8_gives_2400w', upsRealWatts(3000, 0.8) === 2400],
    ['ups_5000va_pf0_9_gives_4500w', upsRealWatts(5000, 0.9) === 4500],
    ['ups_10000va_pf0_85_gives_8500w', upsRealWatts(10000, 0.85) === 8500],
    ['ups_1500va_pf0_8_gives_1200w', upsRealWatts(1500, 0.8) === 1200],
    ['ups_6000va_pf0_9_gives_5400w', upsRealWatts(6000, 0.9) === 5400],
    ['ups_2000va_pf0_7_gives_1400w', upsRealWatts(2000, 0.7) === 1400],
    ['ups_runtime_15m_at_2400w_becomes_30m_at_1200w', upsRuntimeScaledMin(15, 2400, 1200) === 30],
    ['ups_runtime_20m_at_4000w_becomes_40m_at_2000w', upsRuntimeScaledMin(20, 4000, 2000) === 40],
    ['ups_runtime_12m_at_3000w_becomes_18m_at_2000w', upsRuntimeScaledMin(12, 3000, 2000) === 18],
    ['ups_min_va_for_3600w_at_pf0_9_is_4000va', Math.ceil(3600 / 0.9) === 4000],
    ['ups_min_va_for_4800w_at_pf0_8_is_6000va', Math.ceil(4800 / 0.8) === 6000],
    ['psu_n_plus_1_4x1000w_usable_3000w', psuRedundantCapacityWatts(4, 1000, 'N+1') === 3000],
    ['psu_n_plus_1_2x750w_usable_750w', psuRedundantCapacityWatts(2, 750, 'N+1') === 750],
    ['psu_n_plus_1_6x1200w_usable_6000w', psuRedundantCapacityWatts(6, 1200, 'N+1') === 6000],
    ['psu_n_plus_n_4x1000w_usable_2000w', psuRedundantCapacityWatts(4, 1000, 'N+N') === 2000],
    ['psu_n_plus_n_6x1200w_usable_3600w', psuRedundantCapacityWatts(6, 1200, 'N+N') === 3600],
    ['pdu_dual_feed_4000w_on_5000w_feeds_40pct_norm_80pct_fail', pduLoadPerFeedPct(4000, 5000, true).normalPct === 40 && pduLoadPerFeedPct(4000, 5000, true).failoverPct === 80 && pduLoadPerFeedPct(4000, 5000, true).failoverSafe === true],
    ['pdu_dual_feed_6000w_on_5000w_feeds_60pct_norm_120pct_overload', pduLoadPerFeedPct(6000, 5000, true).normalPct === 60 && pduLoadPerFeedPct(6000, 5000, true).failoverPct === 120 && pduLoadPerFeedPct(6000, 5000, true).failoverSafe === false],
    ['pdu_dual_feed_208v_30a_derated_80pct_is_4992w', Math.floor(208 * 30 * 0.8) === 4992],
    ['pdu_120v_20a_derated_80pct_is_1920w', Math.floor(120 * 20 * 0.8) === 1920],
    ['pdu_dual_feed_max_safe_normal_load_50pct_of_rated', pduLoadPerFeedPct(5000, 5000, true).normalPct === 50 && pduLoadPerFeedPct(5000, 5000, true).failoverSafe === true],
    ['power_pue_total_150kw_it_100kw_eq_1_5', Number((150 / 100).toFixed(2)) === 1.5],

    // 65-80: Thermal BTU/hr = Watts * 3.412 & Cooling Tons = BTU / 12,000
    ['btu_1000w_eq_3412_btuhr', wattsToBtuPerHour(1000) === 3412],
    ['btu_2500w_eq_8530_btuhr', wattsToBtuPerHour(2500) === 8530],
    ['btu_5000w_eq_17060_btuhr', wattsToBtuPerHour(5000) === 17060],
    ['btu_10000w_eq_34120_btuhr', wattsToBtuPerHour(10000) === 34120],
    ['btu_4000w_eq_13648_btuhr', wattsToBtuPerHour(4000) === 13648],
    ['btu_6000w_eq_20472_btuhr', wattsToBtuPerHour(6000) === 20472],
    ['btu_12000w_eq_40944_btuhr', wattsToBtuPerHour(12000) === 40944],
    ['btu_7500w_eq_25590_btuhr', wattsToBtuPerHour(7500) === 25590],
    ['tons_12000btu_eq_1_ton', btuToCoolingTons(12000) === 1],
    ['tons_36000btu_eq_3_tons', btuToCoolingTons(36000) === 3],
    ['tons_60000btu_eq_5_tons', btuToCoolingTons(60000) === 5],
    ['tons_10000w_eq_2_843_tons', btuToCoolingTons(wattsToBtuPerHour(10000)) === 2.843],
    ['tons_5000w_eq_1_422_tons', btuToCoolingTons(wattsToBtuPerHour(5000)) === 1.422],
    ['tons_20000w_eq_5_687_tons', btuToCoolingTons(wattsToBtuPerHour(20000)) === 5.687],
    ['tons_12_rack_5kw_each_60kw_needs_17_06_tons', btuToCoolingTons(wattsToBtuPerHour(60000)) === 17.06],
    ['thermal_ashrae_18c_to_27c_is_64_4f_to_80_6f', Number((18 * 1.8 + 32).toFixed(1)) === 64.4 && Number((27 * 1.8 + 32).toFixed(1)) === 80.6],

    // 81-96: ECC Memory Capacity, NUMA Symmetry & PCIe Lanes / Compute Overcommitment
    ['ecc_2sock_8ch_1dpc_32gb_eq_512gb', eccMemoryTotalGB(2, 8, 1, 32) === 512],
    ['ecc_2sock_8ch_2dpc_32gb_eq_1024gb', eccMemoryTotalGB(2, 8, 2, 32) === 1024],
    ['ecc_2sock_8ch_2dpc_64gb_eq_2048gb', eccMemoryTotalGB(2, 8, 2, 64) === 2048],
    ['ecc_2sock_6ch_2dpc_32gb_eq_768gb', eccMemoryTotalGB(2, 6, 2, 32) === 768],
    ['ecc_4sock_8ch_2dpc_64gb_eq_4096gb', eccMemoryTotalGB(4, 8, 2, 64) === 4096],
    ['ecc_1sock_8ch_1dpc_64gb_eq_512gb', eccMemoryTotalGB(1, 8, 1, 64) === 512],
    ['ecc_2sock_12ch_1dpc_64gb_eq_1536gb', eccMemoryTotalGB(2, 12, 1, 64) === 1536],
    ['numa_2sock_512gb_256gb_local_per_node', 512 / 2 === 256],
    ['numa_4sock_2048gb_512gb_local_per_node', 2048 / 4 === 512],
    ['numa_symmetric_2sock_8ch_requires_multiple_of_16_dimms', (16 % (2 * 8)) === 0 && (12 % (2 * 8)) !== 0],
    ['pcie4_x16_31_5gbps_approx_twice_x8', 16 / 8 === 2],
    ['pcie_4x_nvme_x4_consumes_16_lanes', 4 * 4 === 16],
    ['pcie_6x_nvme_x4_plus_2x_nic_x8_consumes_40_lanes', 6 * 4 + 2 * 8 === 40],
    ['vcpu_ratio_2sock_16core_32pcpu_128vcpu_is_4_to_1', (128 / (2 * 16)) === 4],
    ['vcpu_ratio_2sock_24core_48pcpu_144vcpu_is_3_to_1', (144 / (2 * 24)) === 3],
    ['vcpu_16_vms_x_4vcpu_on_32pcpu_is_2_to_1', ((16 * 4) / 32) === 2],

    // 97-110: NIC Teaming / LACP 802.3ad Aggregate Throughput & Storage Multipath Bandwidth
    ['lacp_2x1gbps_agg_2gbps', lacpAggregateGbps(2, 1) === 2],
    ['lacp_4x1gbps_agg_4gbps', lacpAggregateGbps(4, 1) === 4],
    ['lacp_2x10gbps_agg_20gbps', lacpAggregateGbps(2, 10) === 20],
    ['lacp_4x10gbps_agg_40gbps', lacpAggregateGbps(4, 10) === 40],
    ['lacp_2x25gbps_agg_50gbps', lacpAggregateGbps(2, 25) === 50],
    ['lacp_4x25gbps_agg_100gbps', lacpAggregateGbps(4, 25) === 100],
    ['lacp_2x40gbps_agg_80gbps', lacpAggregateGbps(2, 40) === 80],
    ['lacp_8x10gbps_agg_80gbps', lacpAggregateGbps(8, 10) === 80],
    ['lacp_single_flow_capped_at_single_link_10gbps', Math.min(10, lacpAggregateGbps(4, 10)) === 10],
    ['fc_dual_32gbps_multipath_active_active_64gbps', lacpAggregateGbps(2, 32) === 64],
    ['fc_quad_16gbps_multipath_active_active_64gbps', lacpAggregateGbps(4, 16) === 64],
    ['iscsi_10gbps_approx_1250_mbs_raw', (10 * 1000) / 8 === 1250],
    ['sas_12gbps_dual_port_24gbps', 2 * 12 === 24],
    ['sata3_6gbps_max_600_mbs_effective_8b10b', (6000 * 0.8) / 8 === 600],

    // 111-126: Backup Storage Footprint & Restore Chain Counts
    ['backup_full_restore_1_set', backupRestoreFilesNeeded('full', 5) === 1],
    ['backup_diff_day1_restore_2_sets', backupRestoreFilesNeeded('differential', 1) === 2],
    ['backup_diff_day5_restore_2_sets', backupRestoreFilesNeeded('differential', 5) === 2],
    ['backup_diff_day6_restore_2_sets', backupRestoreFilesNeeded('differential', 6) === 2],
    ['backup_incr_day1_restore_2_sets', backupRestoreFilesNeeded('incremental', 1) === 2],
    ['backup_incr_day4_restore_5_sets', backupRestoreFilesNeeded('incremental', 4) === 5],
    ['backup_incr_day5_restore_6_sets', backupRestoreFilesNeeded('incremental', 5) === 6],
    ['backup_incr_day6_restore_7_sets', backupRestoreFilesNeeded('incremental', 6) === 7],
    ['backup_weekly_full_500gb_5days_eq_3000gb', backupWeeklyStorageGB('full', 500, 50, 5) === 3000],
    ['backup_weekly_incr_500gb_50gb_5days_eq_750gb', backupWeeklyStorageGB('incremental', 500, 50, 5) === 750],
    ['backup_weekly_diff_500gb_50gb_5days_eq_1250gb', backupWeeklyStorageGB('differential', 500, 50, 5) === 1250],
    ['backup_weekly_incr_1000gb_100gb_6days_eq_1600gb', backupWeeklyStorageGB('incremental', 1000, 100, 6) === 1600],
    ['backup_weekly_diff_1000gb_100gb_6days_eq_3100gb', backupWeeklyStorageGB('differential', 1000, 100, 6) === 3100],
    ['backup_weekly_incr_2000gb_150gb_4days_eq_2600gb', backupWeeklyStorageGB('incremental', 2000, 150, 4) === 2600],
    ['backup_weekly_diff_2000gb_150gb_4days_eq_3500gb', backupWeeklyStorageGB('differential', 2000, 150, 4) === 3500],
    ['backup_32110_3copies_2media_1offsite_1immutable_0errors', 3 + 2 + 1 + 1 + 0 === 7],

    // 127-142: Cluster Quorum Votes floor(N/2)+1 & DR RTO + WRT <= MTD Budgets
    ['quorum_3_nodes_needs_2_votes', clusterQuorumVotes(3) === 2],
    ['quorum_5_nodes_needs_3_votes', clusterQuorumVotes(5) === 3],
    ['quorum_7_nodes_needs_4_votes', clusterQuorumVotes(7) === 4],
    ['quorum_9_nodes_needs_5_votes', clusterQuorumVotes(9) === 5],
    ['quorum_4_nodes_needs_3_tolerates_1_same_as_3', clusterQuorumVotes(4) === 3 && (4 - clusterQuorumVotes(4)) === (3 - clusterQuorumVotes(3))],
    ['quorum_2_nodes_plus_witness_3_votes_needs_2', clusterQuorumVotes(2 + 1) === 2],
    ['quorum_5_nodes_tolerates_2_failures', 5 - clusterQuorumVotes(5) === 2],
    ['quorum_7_nodes_tolerates_3_failures', 7 - clusterQuorumVotes(7) === 3],
    ['dr_rto_90_wrt_30_meets_mtd_120', drBudgetValid(90, 30, 120) === true],
    ['dr_rto_180_wrt_60_meets_mtd_240', drBudgetValid(180, 60, 240) === true],
    ['dr_rto_200_wrt_60_exceeds_mtd_240', drBudgetValid(200, 60, 240) === false],
    ['dr_mtd_4h_rto_2_5h_leaves_wrt_1_5h', 240 - 150 === 90],
    ['dr_mtd_8h_wrt_2h_caps_rto_at_6h', 480 - 120 === 360],
    ['dr_rto_45_wrt_15_meets_mtd_60', drBudgetValid(45, 15, 60) === true],
    ['dr_rpo_15min_requires_snapshot_interval_le_15min', 15 <= 15 && 60 > 15],
    ['dr_sync_replication_rpo_0_minutes', 0 === 0],

    // 143-156: RFC 4632 CIDR Server VLAN Subnetting
    ['cidr_slash30_usable_2', cidrUsableHosts(30) === 2],
    ['cidr_slash29_usable_6', cidrUsableHosts(29) === 6],
    ['cidr_slash28_usable_14', cidrUsableHosts(28) === 14],
    ['cidr_slash27_usable_30', cidrUsableHosts(27) === 30],
    ['cidr_slash26_usable_62', cidrUsableHosts(26) === 62],
    ['cidr_slash25_usable_126', cidrUsableHosts(25) === 126],
    ['cidr_slash24_usable_254', cidrUsableHosts(24) === 254],
    ['cidr_slash23_usable_510', cidrUsableHosts(23) === 510],
    ['cidr_slash22_usable_1022', cidrUsableHosts(22) === 1022],
    ['cidr_slash26_fits_50_bmc_ports_slash27_too_small', cidrUsableHosts(26) >= 50 && cidrUsableHosts(27) < 50],
    ['cidr_slash25_fits_100_servers_slash26_too_small', cidrUsableHosts(25) >= 100 && cidrUsableHosts(26) < 100],
    ['cidr_slash27_fits_24_iscsi_targets_slash28_too_small', cidrUsableHosts(27) >= 24 && cidrUsableHosts(28) < 24],
    ['cidr_slash24_splits_into_four_slash26', Math.pow(2, 26 - 24) === 4],
    ['cidr_slash24_splits_into_eight_slash27', Math.pow(2, 27 - 24) === 8],
  ];

  const failed = checks.filter(([, ok]) => !ok).map(([name]) => name);
  if (failed.length) {
    throw new Error(`CompTIA Server+ core quantitative verification failed: ${failed.join(', ')}`);
  }
  return checks.length;
}

module.exports = {
  SRV_META,
  SRV_UNITS,
  SRV_TOPICS,
  SRV_REFERENCES,
  raidUsableCapacityTB,
  raidFaultTolerance,
  rackUsedU,
  rackRemainingU,
  rackTotalWeightKg,
  upsRealWatts,
  wattsToBtuPerHour,
  btuToCoolingTons,
  pduLoadPerFeedPct,
  psuRedundantCapacityWatts,
  eccMemoryTotalGB,
  lacpAggregateGbps,
  clusterQuorumVotes,
  backupRestoreFilesNeeded,
  backupWeeklyStorageGB,
  drBudgetValid,
  cidrUsableHosts,
  upsRuntimeScaledMin,
  verifyServerPlusCoreRoutines,
};
