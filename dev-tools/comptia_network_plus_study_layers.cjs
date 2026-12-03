#!/usr/bin/env node
'use strict';

// CompTIA Network+ (N10-009) Foundation Pilot Native Study Layers:
// 20 flashcards (back >= 80c), 5 memory aids, 5 quick-reference cards, 30 glossary terms,
// 6 misconception playbooks, 4 unscored PBQ & CLI Troubleshooting workshops,
// 20 topic diagnostic routes, 10 study sessions, 5 spaced review plans, 5 unit review routes,
// 3 review ladders, and 3 timed practice forms.

const { NETPLUS_UNITS, unitReferences } = require('./comptia_network_plus_blueprint.cjs');

function buildQuickReferenceCards() {
  const specs = [
    {
      title: '1.0 Networking Concepts: OSI, Ports, VLSM, IPv6 & Media',
      formulas: [
        'IPv4 usable hosts = 2^(32 - prefix) - 2 (/24=254, /25=126, /26=62, /27=30, /28=14, /29=6, /30=2); /31 = 2 p2p hosts (RFC 3021).',
        'TCP MSS = MTU - IP_Header(20) - TCP_Header(20) = 1,460 B (1500 MTU); BDP (bytes) = (bps * RTT_sec) / 8.',
        'VXLAN 24-bit VNI = 16,777,216 segments (UDP 4789) vs 802.1Q 12-bit VLAN = 4,094 usable IDs.',
      ],
      decisionRules: [
        'Allocate VLSM subnets LARGEST host block first to maintain power-of-two alignment and prevent overlaps.',
        'Use :: AT MOST ONCE per IPv6 address; Modified EUI-64 inserts ff:fe mid-MAC and flips the 7th U/L bit.',
        'Specify Cat 6A (not Cat 6) for 10GBASE-T runs between 56 m and 100 m; specify OS2 SMF for runs > 550 m.',
        'Map IANA ports fast: FTP 20/21, SSH 22, Telnet 23, DNS 53, DHCP 67/68, TFTP 69, NTP 123, SNMP 161/162, BGP 179, Syslog 514.',
        'Use PAT (NAT overload) for many private hosts sharing one public IP; use Static NAT/DNAT for inbound servers.',
      ],
      cautions: [
        'Layer 2 MACs rewrite at EVERY router hop; Layer 3 IPs persist end-to-end unless NAT modifies them.',
        'Never mate green APC (8-degree angled) fiber plugs with blue UPC (flat) fiber adapters.',
        'IPv6 eliminates Layer 3 broadcast—NDP uses multicast ICMPv6 Neighbor Solicitation (NS/NA) instead of ARP.',
      ],
      checklist: [
        'Subtract 2 (network + broadcast) on every standard IPv4 usable-host check.',
        'Check prefix alignment (start multiple of block size) before CIDR supernetting.',
        'Verify single-mode (9 um yellow 1310/1550 nm) vs multi-mode (50 um aqua 850 nm).',
      ],
    },
    {
      title: '2.0 Network Implementation: VLANs, STP, Routing, Wi-Fi & PoE',
      formulas: [
        'RF Rule of 3s & 10s: 0 dBm = 1 mW; +3 dB = 2x power; -3 dB = 0.5x power; +10 dB = 10x power (20 dBm = 100 mW).',
        'EIRP (dBm) = TX_Power (dBm) - Cable_Loss (dB) + Antenna_Gain (dBi); OSPF Cost = Reference_BW / Interface_BW.',
        'PoE PD limits: 802.3af = 12.95 W, 802.3at PoE+ = 25.5 W, 802.3bt T3 = 51 W, T4 = 71.3 W; Copper max = 90m solid + 10m patch.',
      ],
      decisionRules: [
        'Routing rule #1: Longest Prefix Match ALWAYS beats Administrative Distance; AD breaks ties ONLY on identical prefix lengths.',
        'AD order: Connected 0, Static 1, eBGP 20, Internal EIGRP 90, OSPF 110, IS-IS 115, RIP 120, iBGP 200.',
        'STP Root Bridge picks LOWEST Priority (multiples of 4096) first, then LOWEST System MAC address.',
        'LACP forms on Active-Active or Active-Passive, NEVER Passive-Passive; single TCP flow caps at 1 member link speed.',
        'Use 2.4 GHz channels 1, 6, 11 exclusively; enable WPA3 + PMF on 6 GHz Wi-Fi 6E/7.',
      ],
      cautions: [
        'Never let Static AD 1 beat a more specific OSPF /27 route—Longest Prefix Match always executes first.',
        'Match 802.1Q Native VLAN on both trunk ends and move it off default VLAN 1.',
        'Check BOTH per-port PoE class AND total switch PoE chassis wattage budget with 20% headroom.',
      ],
      checklist: [
        'Confirm prefix length before comparing Administrative Distance.',
        'Check STP lowest-priority vs VRRP highest-priority election direction.',
        'Subtract coax loss and add antenna dBi gain when calculating EIRP.',
      ],
    },
    {
      title: '3.0 Network Operations: Telemetry, IPAM, FHRP, DNS/DHCP/NTP',
      formulas: [
        'Syslog severity 0-7 (0 Emergency -> 7 Debug; LOWER = MORE urgent); filtering level N captures 0 through N.',
        'Parallel WAN availability = 1 - (1 - A1) * (1 - A2); DHCP timers: T1 unicast = 50% lease, T2 broadcast = 87.5%.',
        'NTP Stratum: 0 = GPS/atomic, 1 = primary server, 2-15 = downstream hops, 16 = unsynchronized.',
      ],
      decisionRules: [
        'Enforce SNMPv3 authPriv (HMAC-SHA + AES) and Syslog over TLS (TCP 6514) across production networks.',
        'Use NetFlow/IPFIX for 24/7 top-talker flow analytics; reserve full PCAP / hardware TAPs for deep packet forensics.',
        'Configure DHCP Relay (`ip helper-address`) on every routed VLAN gateway lacking a local DHCP server.',
        'Elect VRRP/HSRP Master/Active by HIGHEST priority; pair with WAN interface object tracking to prevent black holes.',
        'Lower public DNS A-record TTL to 300 s at least 24 hours BEFORE migrating production server IPs.',
      ],
      cautions: [
        'Terminating both teamed server NICs on ONE single switch leaves that switch as an SPOF—split across stack/MC-LAG.',
        'DHCP Exclusions remove static router IPs from the pool; Reservations bind one IP to a device MAC via DHCP.',
        'In DNS MX records, LOWER priority integer (10) is tried BEFORE higher priority integer (20).',
      ],
      checklist: [
        'Match Physical diagram (racks/patch ports) vs Logical diagram (VLANs/CIDR/OSPF).',
        'Verify DORA sequence (Discover -> Offer -> Request -> Acknowledge).',
        'Check diverse physical street conduit entry for dual-ISP WAN circuits.',
      ],
    },
    {
      title: '4.0 Network Security: 802.1X, L2 Defenses, ACLs & Zero Trust',
      formulas: [
        'AAA ports: RADIUS = UDP 1812 (Auth) / 1813 (Acct); TACACS+ = TCP 49 (full-packet encryption + CLI command authz).',
        'IPsec suite: IKEv2 UDP 500 + NAT-T UDP 4500 + ESP IP 50 (encryption + integrity) vs AH IP 51 (integrity only, breaks NAT).',
        'ACL rule: Top-down FIRST match wins + invisible implicit DENY IP ANY ANY at bottom.',
      ],
      decisionRules: [
        'Map 802.1X roles cleanly: Endpoint = Supplicant, Switch/AP = Authenticator, RADIUS = Authentication Server.',
        'Defeat Layer 2 attacks: MAC flood -> Port Security; Rogue DHCP -> DHCP Snooping; ARP spoof -> DAI; VLAN hop -> disable DTP + unused native VLAN.',
        'Place Extended ACLs close to SOURCE (save bandwidth); place Standard ACLs close to DESTINATION (avoid over-blocking).',
        'Use IPsec ESP Tunnel mode (or WireGuard) for NATed site-to-site VPNs; isolate public services in Screened Subnet (DMZ).',
        'Shut down unused switch ports and isolate OT/IoT devices on strict allow-list VLANs or hardware data diodes.',
      ],
      cautions: [
        'Applying a 1-line DENY ACL with zero PERMIT statements drops 100% of remaining traffic via implicit deny.',
        'Static-IP hosts break under DAI unless you add a static ARP ACL or move them to DHCP reservations.',
        'Captive portals alone provide ZERO Layer 2 wireless frame encryption unless paired with OWE or WPA3.',
      ],
      checklist: [
        'Trace ACLs strictly from Line 1 downward to catch shadowed specific denies.',
        'Verify DHCP Snooping runs BEFORE enabling Dynamic ARP Inspection (DAI).',
        'Check whether outbound egress filtering blocks rogue DNS/SMTP/C2 ports.',
      ],
    },
    {
      title: '5.0 Network Troubleshooting: 7-Step Method, Fiber Budget & CLI',
      formulas: [
        'CompTIA 7 Steps: 1 Identify -> 2 Theory -> 3 Test -> 4 Plan/Impact -> 5 Implement -> 6 Verify -> 7 Document.',
        'Fiber Loss (dB) = (km * dB/km) + (connectors * 0.5) + (splices * 0.1-0.2); RX_dBm = TX_dBm - Loss >= Sensitivity + 3 dB.',
        'Wi-Fi SNR (dB) = RSSI (dBm) - Noise_Floor (dBm) (target >= 25 dB for voice/video).',
      ],
      decisionRules: [
        'Use Divide-and-Conquer (ping gateway -> ping external IP -> dig hostname -> mtr/MTU) to isolate the exact faulty OSI layer fast.',
        'Late collisions + FCS/CRC errors = Duplex Mismatch; 169.254.x.x = DHCP failure; IP OK + hostname fails = DNS fault.',
        'Small 64B pings pass while large HTTPS/VPN stalls = MTU Black Hole -> clamp TCP MSS (`tunnel_MTU - 40`) & allow ICMP PMTUD.',
        'Middle-hop `* * *` or loss in `mtr` with 0% loss at destination = harmless ICMP rate limiting, NOT a transit outage.',
        'Unanswered TCP SYNs = silent firewall DROP/black hole; immediate TCP RST = host reached, port closed/rejected.',
      ],
      cautions: [
        'Never skip Step 3 (Test theory) or Step 4 (Plan action & assess impact) before editing production gear.',
        'Always change ONE controlled variable at a time so cause, effect, and rollback stay unambiguous.',
        'Use an inline optical attenuator when testing long-reach ER/ZR lasers over short patch cords to prevent RX saturation.',
      ],
      checklist: [
        'Verify scope first (1 user vs 1 switch/floor vs whole site vs ISP WAN).',
        'Check `show vlan brief`, `show spanning-tree`, `show interfaces`, and `show ip route`.',
        'Use `ss -tulnp` locally to verify daemon port binding (`0.0.0.0` vs `127.0.0.1`).',
      ],
    },
  ];

  return specs.map((spec, idx) => {
    const unit = NETPLUS_UNITS[idx];
    return {
      id: `netplus-qr-${String(idx + 1).padStart(2, '0')}`,
      domainId: unit.id,
      domain: unit.shortLabel,
      title: spec.title,
      formulas: spec.formulas,
      decisionRules: spec.decisionRules,
      cautions: spec.cautions,
      checklist: spec.checklist,
      references: unitReferences(unit.number),
      reviewStatus: 'source-reviewed-editorial-pass',
      releaseEligible: false,
    };
  });
}

function buildGlossary(chapters) {
  const entries = [
    ['VLSM (Variable-Length Subnet Masking)', 'Allocating right-sized CIDR subnets of varying prefix lengths within one parent block, always assigning the largest host requirement first.', 1],
    ['CIDR Supernetting (Route Summarization)', 'Combining 2^k aligned contiguous subnets into a single shorter aggregate prefix to shrink Layer 3 routing tables.', 1],
    ['PAT (Port Address Translation / NAT Overload)', 'Many-to-one translation mapping numerous RFC 1918 private hosts onto one public IPv4 address using unique ephemeral source ports.', 1],
    ['Modified EUI-64', 'Method deriving a 64-bit IPv6 interface identifier from a 48-bit MAC by inserting ff:fe in the middle and inverting the 7th U/L bit.', 1],
    ['VXLAN (Virtual Extensible LAN)', 'Layer 2 overlay encapsulating Ethernet frames inside Layer 3 UDP 4789 packets with a 24-bit VNI supporting 16.7 million segments.', 1],
    ['Bandwidth-Delay Product (BDP)', 'Product of link capacity (bps) and round-trip latency (seconds) divided by 8, defining the TCP window size needed to saturate a WAN link.', 1],
    ['IEEE 802.1Q VLAN Trunking', 'Standard inserting a 4-byte VLAN tag (TPID 0x8100 + 12-bit VLAN ID) into Ethernet frames to multiplex multiple VLANs across one switch link.', 2],
    ['STP Root Bridge', 'Logical center of a Layer 2 Spanning Tree topology elected by lowest Bridge Priority (multiples of 4096) with lowest System MAC breaking ties.', 2],
    ['LACP (IEEE 802.3ad / 802.1AX)', 'Dynamic link aggregation protocol bundling parallel Ethernet links into one logical Port-Channel (Active-Active or Active-Passive).', 2],
    ['Longest Prefix Match', 'Primary Layer 3 router forwarding rule ensuring the most specific matching CIDR prefix (/27 over /24) always wins before checking AD.', 2],
    ['Administrative Distance (AD)', 'Numeric trustworthiness score (lower preferred: Connected 0, Static 1, eBGP 20, EIGRP 90, OSPF 110, RIP 120) breaking ties on identical prefixes.', 2],
    ['EIRP (Effective Isotropic Radiated Power)', 'Total wireless transmit power radiated from an antenna: TX_Power (dBm) minus Cable/Connector Loss (dB) plus Antenna Gain (dBi).', 2],
    ['PoE+ (802.3at) & PoE++ (802.3bt)', 'IEEE copper Ethernet power standards delivering up to 25.5 W (at), 51 W (bt Type 3), or 71.3 W (bt Type 4) at the powered device.', 2],
    ['SNMPv3 AuthPriv', 'Secure network monitoring level combining cryptographic authentication (HMAC-SHA) and symmetric AES encryption over UDP 161/162.', 3],
    ['Syslog Severity Levels (0-7)', 'RFC 5424 log classification ranking urgency from 0 (Emergency, highest) down to 7 (Debug, lowest) over UDP 514 or TLS TCP 6514.', 3],
    ['NetFlow / IPFIX', 'Flow-level network telemetry exporting compact source/destination IP, port, protocol, and byte-count summaries for top-talker analytics.', 3],
    ['IPAM (IP Address Management)', 'Centralized platform tracking IPv4/IPv6 subnet blocks alongside synchronized DNS and DHCP allocations to prevent address collisions.', 3],
    ['VRRP (Virtual Router Redundancy Protocol)', 'Open IETF First-Hop Redundancy Protocol (RFC 5798) sharing a Virtual IP default gateway across Master/Backup routers elected by highest priority.', 3],
    ['DHCP Relay Agent (ip helper-address)', 'Router interface feature converting local Layer 2 DHCP Discover broadcasts into unicast packets routed to a central DHCP server.', 3],
    ['NTP Stratum Hierarchy', 'Network Time Protocol accuracy tiers spanning Stratum 0 (GPS/atomic clock) and Stratum 1 primary servers down to Stratum 15 (16 = unsynced).', 3],
    ['IEEE 802.1X NAC', 'Port-based network admission standard pairing endpoint Supplicant, switch/AP Authenticator, and RADIUS Authentication Server.', 4],
    ['TACACS+ (TCP 49)', 'Device-administration AAA protocol encrypting the entire packet payload and separating AuthN/AuthZ/Accounting for per-command CLI control.', 4],
    ['DHCP Snooping', 'Layer 2 switch defense dropping rogue DHCP Offers/ACKs on untrusted access ports while building an authoritative IP-to-MAC binding table.', 4],
    ['Dynamic ARP Inspection (DAI)', 'Layer 2 switch safeguard validating incoming ARP frames against the DHCP Snooping binding table to defeat ARP spoofing/poisoning.', 4],
    ['IPsec ESP Tunnel Mode', 'Site-to-site VPN protocol (IP 50, UDP 4500 NAT-T) encrypting both original private IP headers and payloads across untrusted networks.', 4],
    ['Screened Subnet (DMZ)', 'Firewall-isolated perimeter network segment hosting public-facing web/mail relays to prevent direct lateral pivoting into internal VLANs.', 4],
    ['OTDR (Optical Time-Domain Reflectometer)', 'Precision fiber-optic tester injecting laser pulses and analyzing backscatter to pinpoint exact meter distances to fiber breaks and splices.', 5],
    ['Duplex Mismatch', 'Layer 1/2 link error (one end full-duplex, one half-duplex) generating late collisions, FCS/CRC errors, and severe throughput collapse.', 5],
    ['MTU Black Hole (PMTUD Failure)', 'Condition where small pings succeed across a VPN/tunnel while full-sized TCP transfers hang because ICMP Fragmentation Needed is blocked.', 5],
    ['Divide-and-Conquer Troubleshooting', 'OSI diagnostic strategy beginning at Layer 3 (ping gateway/IP) to eliminate half the protocol stack with a single rapid test.', 5],
  ];

  return entries.map(([term, definition, unitNum], idx) => {
    const ch = chapters[unitNum - 1];
    return {
      id: `netplus-gloss-${String(idx + 1).padStart(2, '0')}`,
      term,
      definition,
      aliases: [],
      domainId: ch.domainId,
      chapterIds: [ch.id],
      occurrenceRecords: [{ chapterId: ch.id, occurrences: 1 }],
      references: unitReferences(unitNum),
      reviewStatus: 'source-reviewed-editorial-pass',
      releaseEligible: false,
    };
  });
}

function buildMisconceptions(items) {
  const specs = [
    {
      id: 'netplus-mc-01',
      domainId: 'n10-networking-concepts',
      title: 'VLSM Off-By-Two, IPv6 Double-Colon & SMF vs MMF Distance',
      pattern: 'Forgetting to subtract 2 for IPv4 usable hosts, writing :: twice in IPv6, or assuming wider-core Multi-Mode Fiber travels farther than Single-Mode.',
      diagnosis: 'Rushed subnet/media heuristics confuse total addresses with usable hosts and equate larger physical fiber core diameter with longer laser reach.',
      repairSteps: [
        'Always compute usable IPv4 hosts as 2^(32 - prefix) - 2 (except RFC 3021 /31 point-to-point links) and allocate largest VLSM block first.',
        'Use :: AT MOST ONCE per IPv6 address on the longest all-zero hextet run; flip the 7th U/L bit on Modified EUI-64.',
        'Remember narrow 9 um Single-Mode Fiber (yellow, 1310/1550 nm) travels 10-80+ km, whereas 50 um Multi-Mode (aqua, 850 nm) caps at 300-550 m at 10G.',
      ],
      unitNumber: 1,
    },
    {
      id: 'netplus-mc-02',
      domainId: 'n10-network-implementation',
      title: 'Applying Administrative Distance Before Longest Prefix Match',
      pattern: 'Picking a Static /24 route (AD 1) over an OSPF /27 route (AD 110) or inverting STP lowest-priority vs VRRP highest-priority elections.',
      diagnosis: 'Candidates memorize Administrative Distance numbers and apply them globally before checking prefix bit specificity.',
      repairSteps: [
        'Step 1 ALWAYS check Longest Prefix Match (/28 beats /26 beats /24 beats /0) regardless of which protocol learned the route.',
        'Step 2 ONLY compare Administrative Distance when two protocols advertise the EXACT SAME prefix length.',
        'Anchor election polarity: STP Root Bridge = LOWEST Priority/MAC; VRRP/HSRP Master = HIGHEST Priority; DNS MX = LOWEST Preference.',
      ],
      unitNumber: 2,
    },
    {
      id: 'netplus-mc-03',
      domainId: 'n10-network-implementation',
      title: 'Linearizing RF Decibels & Ignoring Total Switch PoE Budgets',
      pattern: 'Treating +6 dB as 6x power instead of 4x, adding cable loss to EIRP, or ignoring aggregate chassis PoE wattage across multiple PoE+ ports.',
      diagnosis: 'Logarithmic RF math and chassis-wide electrical budgets are easy to misread when treated like simple linear port ratings.',
      repairSteps: [
        'Use the Rule of 3s & 10s: 0 dBm = 1 mW, +3 dB = 2x, -3 dB = 0.5x, +10 dB = 10x (so +6 dB = 2x * 2x = 4x).',
        'Calculate EIRP strictly as TX_Power (dBm) - Cable_Loss (dB) + Antenna_Gain (dBi).',
        'Multiply device count by per-device PD draw and add 20% headroom against the switch\'s TOTAL PoE power supply rating.',
      ],
      unitNumber: 2,
    },
    {
      id: 'netplus-mc-04',
      domainId: 'n10-network-operations',
      title: 'Reversing Syslog Severities & Leaving Switch SPOFs Under NIC Teaming',
      pattern: 'Treating Syslog level 7 (Debug) as more urgent than level 0 (Emergency), or plugging both teamed server NICs into one single switch.',
      diagnosis: 'Higher numbers intuitively feel "stronger" in Syslog, and NIC bonding alone feels redundant until a standalone switch reboots.',
      repairSteps: [
        'Anchor Syslog 0 = Emergency (highest) down to 7 = Debug (lowest); setting level N captures 0 through N inclusive.',
        'Always terminate dual teamed server NICs across TWO independent switches (stack or MC-LAG) and dual A/B PDUs.',
        'Configure `ip helper-address` on routed VLAN gateways whenever clients on remote VLANs obtain 169.254.x.x APIPA addresses.',
      ],
      unitNumber: 3,
    },
    {
      id: 'netplus-mc-05',
      domainId: 'n10-network-security',
      title: 'ACL Rule Shadowing, Single-Line Implicit Deny & Swapping 802.1X Roles',
      pattern: 'Placing broad PERMIT above specific DENY, applying a deny-only ACL that blocks all traffic, or calling the switch the 802.1X Supplicant.',
      diagnosis: 'Skipping top-down line simulation and invisible implicit-deny rules causes immediate production lockouts.',
      repairSteps: [
        'Walk every ACL strictly top-down from Rule 1 and verify an explicit PERMIT exists above the invisible implicit DENY ANY.',
        'Place Extended ACLs near the SOURCE and Standard ACLs near the DESTINATION.',
        'Anchor 802.1X roles: Endpoint = Supplicant, Switch/AP = Authenticator, RADIUS = Authentication Server.',
      ],
      unitNumber: 4,
    },
    {
      id: 'netplus-mc-06',
      domainId: 'n10-network-troubleshooting',
      title: 'Misreading mtr Middle-Hop Stars & Missing VPN MTU Black Holes',
      pattern: 'Blaming a middle-hop `* * *` in traceroute when the destination has 0% loss, or missing MTU/MSS issues when 64-byte pings succeed.',
      diagnosis: 'Focusing solely on basic 64-byte ICMP echo replies masks path-MTU drops and misinterprets router control-plane ICMP rate limiting.',
      repairSteps: [
        'In `mtr`/`traceroute`, ignore loss at Hop K if Hops K+1 through destination stay at 0% loss (Hop K merely rate-limits ICMP TTL-exceeded).',
        'Whenever small pings pass but HTTPS/VPN hangs, test DF-bit ping sizes (`ping -M do -s 1392`) and clamp TCP MSS to `tunnel_MTU - 40`.',
        'Follow CompTIA 7 steps without skipping Step 3 (Test theory) or Step 4 (Plan action & assess impact).',
      ],
      unitNumber: 5,
    },
  ];

  const misconceptionFamilies = specs.map((s) => ({
    id: s.id,
    domainId: s.domainId,
    title: s.title,
    pattern: s.pattern,
    diagnosis: s.diagnosis,
    itemIds: items.filter((it) => it.domainId === s.domainId).slice(0, 8).map((it) => it.id),
    references: unitReferences(s.unitNumber),
  }));

  const misconceptionRemediationPlaybooks = specs.map((s) => ({
    id: `${s.id}-playbook`,
    familyId: s.id,
    domainId: s.domainId,
    title: `Repair Playbook: ${s.title}`,
    trigger: s.pattern,
    diagnosis: s.diagnosis,
    repairSteps: s.repairSteps,
    practiceItemIds: items.filter((it) => it.domainId === s.domainId).slice(0, 8).map((it) => it.id),
    references: unitReferences(s.unitNumber),
    unscored: true,
    releaseEligible: false,
    reviewStatus: 'source-reviewed-editorial-pass',
  }));

  return { misconceptionFamilies, misconceptionRemediationPlaybooks };
}

function buildNetPlusWorkshops() {
  return [
    {
      id: 'netplus-ws-01',
      title: 'Workshop 1: VLSM Enterprise Subnet Allocation Plan (PBQ Lab)',
      taskType: 'Network+ VLSM & CIDR Design Workshop',
      domainId: 'n10-networking-concepts',
      topicIds: ['N1.3', 'N1.2'],
      estimatedMinutes: 25,
      calculatorUse: 'N10-009 Performance-Based Question (PBQ) subnetting design tabletop; plain-text VLSM allocation worksheet',
      prompt: 'Partition parent block `10.70.4.0/23` (512 total addresses) cleanly using VLSM for five branch segments—Corporate Wi-Fi (200 hosts), Engineering LAN (110 hosts), VoIP Phones (55 hosts), Server DMZ (25 hosts), and three `/30` WAN router links—with zero overlap and a concise CIDR summary.',
      stimulus: 'CompTIA Network+ (N10-009) PBQs routinely ask candidates to allocate non-overlapping subnets for mixed department sizes, assign exact gateway/broadcast addresses, and verify IPv6 EUI-64 or summary routes. Common mistakes include allocating smaller blocks before larger blocks (breaking alignment boundaries) and forgetting to subtract 2 for network/broadcast addresses.',
      taskParts: [
        'Part A (Largest-First Sizing): Rank all seven required subnets from largest to smallest host count and pick the tightest CIDR prefix (`2^(32-n) - 2`) for each.',
        'Part B (Non-Overlapping Address Table): Compute exact Network ID, First Usable (Gateway), Last Usable, and Broadcast IP for every block starting from `10.70.4.0`.',
        'Part C (Route Summarization & IPv6 Check): Confirm the parent aggregate `10.70.4.0/23` covers all blocks cleanly and derive one Modified EUI-64 interface ID from MAC `00:1a:2b:3c:4d:5e`.',
      ],
      planningFrame: [
        { label: 'Sort Largest to Smallest', guidance: 'Order demands: 200 (/24 = 254), 110 (/25 = 126), 55 (/26 = 62), 25 (/27 = 30), and three p2p links (/30 = 2 each).' },
        { label: 'Verify Boundary Alignment', guidance: 'Confirm every subnet starts on an exact multiple of its block size (`256`, `128`, `64`, `32`, `4`) across `10.70.4.0` and `10.70.5.0`.' },
        { label: 'Assign Gateway & Broadcast', guidance: 'Document `.1` (or first usable) as VRRP/router gateway and `next_network - 1` as broadcast for every VLAN.' },
        { label: 'Audit Spare Capacity', guidance: 'Sum all allocated addresses (`256 + 128 + 64 + 32 + 12 = 492 <= 512`) and verify 20 spare IPs remain cleanly at the top.' },
      ],
      successCriteria: [
        'Every department receives the tightest CIDR prefix satisfying its host count (`200->/24`, `110->/25`, `55->/26`, `25->/27`, `p2p->/30`).',
        'Zero IP ranges overlap and every subnet starts on a mathematically valid power-of-two boundary.',
        'Exact Network ID, Gateway IP, Usable Host Range, and Broadcast IP are listed for all seven subnets.',
        'Total allocated address space (492) fits cleanly inside the 512-address `10.70.4.0/23` parent block.',
      ],
      commonPitfalls: [
        'Placing `/30` WAN links at `10.70.4.0` first, which misaligns the subsequent `/24` and `/25` blocks.',
        'Using `/25` (126 usable) for 200 Wi-Fi users or `/27` (30 usable) for 55 VoIP phones.',
        'Forgetting that `10.70.4.0/23` spans `10.70.4.0` through `10.70.5.255` (two `/24` ranges).',
        'Forgetting to flip the 7th U/L bit (`00` -> `02`) when deriving an IPv6 Modified EUI-64 ID.',
      ],
      sampleOutline: [
        '1. Wi-Fi (200): 10.70.4.0/24 (GW .4.1, hosts .4.1-.4.254, bcast .4.255).',
        '2. Engineering (110): 10.70.5.0/25 (GW .5.1, hosts .5.1-.5.126, bcast .5.127); VoIP (55): 10.70.5.128/26 (.129-.190, bcast .191).',
        '3. DMZ (25): 10.70.5.192/27 (.193-.222, bcast .223); WAN p2p x3: .5.224/30, .5.228/30, .5.232/30; Spare: .5.236-.5.255; EUI-64 = 021a:2bff:fe3c:4d5e.',
      ],
      references: unitReferences(1),
      unscored: true,
      automatedScoring: false,
      scorePrediction: false,
      officialItem: false,
      releaseEligible: false,
      reviewStatus: 'source-reviewed-editorial-pass',
    },
    {
      id: 'netplus-ws-02',
      title: 'Workshop 2: VLAN/802.1Q Trunk & STP Root Bridge Lab (PBQ Lab)',
      taskType: 'Network+ Switching & Layer 2 Implementation Workshop',
      domainId: 'n10-network-implementation',
      topicIds: ['N2.1', 'N4.2'],
      estimatedMinutes: 25,
      calculatorUse: 'N10-009 Layer 2 switching PBQ tabletop: 802.1Q trunking, STP Root election, LACP bundling, and Layer 2 hardening',
      prompt: 'Configure and repair a three-switch campus triangle (`Core-1`, `Core-2`, `Access-1`) carrying VLANs 10 (Staff), 20 (Voice), and 30 (Guest)—electing `Core-1` deterministically as STP Root Bridge, fixing a broken Passive-Passive LACP uplink, aligning Native VLAN 99, and applying Layer 2 switch security.',
      stimulus: 'Enterprise Layer 2 PBQ scenarios embed subtle trunk and loop defects: default 32768 STP priorities letting an old edge switch win Root Bridge by lower MAC, mismatched Native VLANs (1 vs 99) leaking frames, Passive-Passive LACP channels refusing to bundle, and missing BPDU Guard/DHCP Snooping on user wall jacks.',
      taskParts: [
        'Part A (STP Root & Path Costs): Set Bridge Priorities on Core-1 (4096) and Core-2 (8192), determine every port\'s STP role (Root, Designated, Alternate Blocking), and enable Root Guard on core downlinks.',
        'Part B (802.1Q Trunk & LACP Repair): Fix Passive-Passive LACP to Active-Active between Core-1 and Core-2, prune allowed VLANs strictly to 10/20/30, and standardize Native VLAN 99 across all trunk ends.',
        'Part C (Access-Port Hardening): Specify Voice + Data VLAN access config plus PortFast, BPDU Guard, Port Security, DHCP Snooping (`trusted` uplinks only), and DAI.',
      ],
      planningFrame: [
        { label: 'Deterministic STP Root', guidance: 'Assign Core-1 Priority 4096 (Primary Root) and Core-2 Priority 8192 (Secondary Root); confirm Access-1 selects shortest cost path to Core-1.' },
        { label: 'Clean 802.1Q & LACP', guidance: 'Verify both ends of Core-to-Core bundle use LACP Active, matching speed/duplex, identical allowed VLAN list (10,20,30), and identical Native VLAN 99.' },
        { label: 'Edge Port Protection', guidance: 'Disable DTP (`nonegotiate`), set static `mode access`, enable PortFast + BPDU Guard, and cap Port Security to max 2 MACs (phone + PC).' },
        { label: 'Anti-Spoofing Layer 2', guidance: 'Enable DHCP Snooping (marking strictly trunk uplinks `trusted`) BEFORE activating Dynamic ARP Inspection (DAI) on VLANs 10/20/30.' },
      ],
      successCriteria: [
        'Core-1 wins STP Root Bridge explicitly via Priority 4096 with Core-2 staged at 8192 for clean failover.',
        'LACP link aggregation forms reliably via Active-Active (or Active-Passive) with matching Native VLAN 99 across all trunks.',
        'Access-1 redundant uplink transitions cleanly to Alternate Blocking while Access-1 uplinks carry VLANs 10, 20, and 30.',
        'Access ports include PortFast + BPDU Guard, DTP disabled, Port Security, DHCP Snooping, and DAI.',
      ],
      commonPitfalls: [
        'Leaving Core-1 at default priority 32768 so Access-1 accidentally becomes Root Bridge via an older lower MAC.',
        'Leaving one end of a trunk on Native VLAN 1 while setting the other end to Native VLAN 99.',
        'Configuring Passive-Passive LACP or enabling PortFast on an inter-switch trunk port.',
        'Enabling DAI without first enabling DHCP Snooping or marking trunk uplinks as trusted.',
      ],
      sampleOutline: [
        '1. STP: Core-1 Priority 4096 (Root, all ports Designated FWD); Core-2 Priority 8192 (Secondary); Access-1 link to Core-1 = Root Port FWD, link to Core-2 = Alternate BLK.',
        '2. Trunks/LACP: Core-1 <-> Core-2 = 2x10G LACP Active-Active, 802.1Q allowed VLANs 10,20,30, Native VLAN 99, DTP off; Core downlinks enable Root Guard.',
        '3. Access Ports: Data VLAN 10 untagged + Voice VLAN 20 tagged, PortFast + BPDU Guard, Port Security max 2 MACs (restrict/shutdown), DHCP Snooping (uplinks trusted) + DAI.',
      ],
      references: unitReferences(2),
      unscored: true,
      automatedScoring: false,
      scorePrediction: false,
      officialItem: false,
      releaseEligible: false,
      reviewStatus: 'source-reviewed-editorial-pass',
    },
    {
      id: 'netplus-ws-03',
      title: 'Workshop 3: ACL & Firewall Rule Order Audit (PBQ Lab)',
      taskType: 'Network+ Firewall & Routing Policy Workshop',
      domainId: 'n10-network-security',
      topicIds: ['N4.3', 'N4.4'],
      estimatedMinutes: 25,
      calculatorUse: 'N10-009 perimeter & inter-VLAN ACL debugging tabletop; top-down packet evaluation and IPsec/NAT design',
      prompt: 'Audit a three-zone branch firewall (`WAN`, `Screened DMZ 172.16.10.0/28`, `Internal LAN 10.20.0.0/24`) that has shadowed ACL rules, an exposed Telnet management port, a broken single-line deny ACL, and a failing NATed IPsec AH tunnel—producing a clean ordered rule table and encrypted VPN fix.',
      stimulus: 'Network+ firewall PBQs test whether engineers catch top-down rule shadowing, understand implicit deny behavior, place Extended vs Standard ACLs properly, and pick IPsec ESP Tunnel mode (UDP 500/4500) rather than AH across NATed ISPs.',
      taskParts: [
        'Part A (Rule Shadowing & Implicit Deny Repair): Reorder a 7-line ACL so specific abusive-IP denies precede broad DMZ HTTPS permits, cleartext Telnet/FTP/SNMPv2c are blocked, and an explicit logged deny-all closes the table.',
        'Part B (NAT & IPsec Site-to-Site Fix): Map public IP `198.51.100.25` via Static DNAT to DMZ web server `172.16.10.5`, configure outbound PAT for `10.20.0.0/24`, and migrate the broken IPsec AH tunnel to ESP Tunnel mode with UDP 4500 NAT-T.',
        'Part C (Four-Packet Walkthrough): Simulate four packets (blocked scanner IP to DMZ:443, public user to DMZ:443, DMZ web host to internal DB:5432, rogue DMZ scan to internal workstation:445) confirming exact rule hits.',
      ],
      planningFrame: [
        { label: 'Specific Before Broad', guidance: 'Place explicit host/CIDR denies at the top (Lines 1-2) before broad zone-to-zone service permits so zero rules are shadowed.' },
        { label: 'Least-Privilege Zone Flows', guidance: 'Allow WAN->DMZ TCP 443, DMZ->Internal DB strictly TCP 5432 (no SMB 445 or SSH), and Management Jump->Gear SSH 22/SNMPv3 161.' },
        { label: 'NAT + VPN Coexistence', guidance: 'Configure Static NAT for inbound DMZ HTTPS, PAT for outbound LAN, and IPsec IKEv2 (UDP 500/4500) + ESP Tunnel mode (IP 50).' },
        { label: 'Line-by-Line Packet Proof', guidance: 'Verify each of the four test packets stops at the exact intended rule line with zero accidental implicit-deny lockouts.' },
      ],
      successCriteria: [
        'Specific abusive-source DENY sits strictly above broad WAN-to-DMZ TCP 443 PERMIT with zero shadowed rules.',
        'Cleartext admin ports (TCP 23 Telnet, TCP 21 FTP, UDP 161 SNMPv2c) are blocked and replaced with SSHv2/SNMPv3 on management VLAN.',
        'Broken IPsec AH tunnel is replaced by IPsec ESP Tunnel mode over UDP 500/4500 NAT-T (or WireGuard UDP 51820).',
        'All four test packets trace accurately to the correct allow or deny rule line.',
      ],
      commonPitfalls: [
        'Leaving `PERMIT tcp any 172.16.10.5 eq 443` on Line 1 above a specific host DENY on Line 2.',
        'Writing a deny-only ACL on the LAN interface without an explicit permit, cutting off 100% of users.',
        'Choosing IPsec AH across a NATed ISP link (NAT breaks AH outer-header integrity and AH never encrypts).',
        'Allowing unrestricted `DMZ -> Internal LAN any` instead of limiting strictly to application DB port 5432.',
      ],
      sampleOutline: [
        '1. Ordered ACL: L1 DENY 203.0.113.77->DMZ any; L2 PERMIT WAN->DMZ(172.16.10.5) TCP 443; L3 PERMIT DMZ(172.16.10.5)->DB(10.20.0.50) TCP 5432; L4 PERMIT Mgmt-Jump->Infra TCP 22/UDP 161(v3); L5 PERMIT LAN->WAN HTTPS/DNS (stateful); L6 DENY IP ANY ANY (log).',
        '2. NAT & VPN: Static DNAT 198.51.100.25:443 -> 172.16.10.5:443; PAT for 10.20.0.0/24; IPsec IKEv2 UDP 500/4500 + ESP Tunnel mode (TCP MSS clamped 1,380 B).',
        '3. Packet Walk: Scanner 203.0.113.77 -> L1 DENY; Public HTTPS -> L2 PERMIT; DMZ->DB:5432 -> L3 PERMIT; DMZ->LAN:445 -> L6 DENY.',
      ],
      references: unitReferences(4),
      unscored: true,
      automatedScoring: false,
      scorePrediction: false,
      officialItem: false,
      releaseEligible: false,
      reviewStatus: 'source-reviewed-editorial-pass',
    },
    {
      id: 'netplus-ws-04',
      title: 'Workshop 4: Multi-Layer CLI Outage Triage Report (PBQ Lab)',
      taskType: 'Network+ End-to-End Troubleshooting & CLI Workshop',
      domainId: 'n10-network-troubleshooting',
      topicIds: ['N5.1', 'N5.2', 'N5.3', 'N5.4'],
      estimatedMinutes: 25,
      calculatorUse: 'N10-009 multi-ticket CLI triage tabletop: CompTIA 7-step methodology, optical loss math, and CLI output analysis',
      prompt: 'Triage four concurrent enterprise trouble tickets using the CompTIA 7-step methodology and raw CLI outputs (`ipconfig /all`, `mtr`, `dig`, `show interfaces`, `show spanning-tree`, `tcpdump`)—pinpointing the exact OSI layer, root cause, verified fix, and Step 6/7 closure plan for each.',
      stimulus: 'Real-world and N10-009 troubleshooting PBQs test rapid pattern recognition across layers: Ticket A shows `169.254.41.9` on a new VLAN; Ticket B shows `ping 1.1.1.1` working while `dig` times out; Ticket C shows `input errors / CRC / late collisions` on a forced-full server link; Ticket D shows 64B VPN pings succeeding while large HTTPS hangs (`1,420`-byte tunnel MTU).',
      taskParts: [
        'Part A (Layer Isolation & Probable Cause): Map Tickets A, B, C, and D to their exact OSI layer and root cause from the telemetry clues.',
        'Part B (Step 3 Confirmation Commands): Name the exact CLI confirmation command (`show running-config`, `dig @resolver`, `show interfaces`, `ping -M do -s 1392`) proving each theory BEFORE editing production.',
        'Part C (Plan, Fix & Closure): Draft the targeted fix (DHCP relay, DNS port 53/resolver, auto-negotiate duplex match, TCP MSS clamping 1,380 B), Step 4 impact check, Step 6 verification, and Step 7 documentation.',
      ],
      planningFrame: [
        { label: 'Ticket A: APIPA 169.254', guidance: 'Layer 2/3/7 DHCP path: verify VLAN assignment, DHCP scope free leases, and `ip helper-address` relay on the routed gateway.' },
        { label: 'Ticket B: IP OK, Name Fails', guidance: 'Layer 7 DNS isolation: run `dig @10.1.1.53 corp.example` and check UDP/TCP 53 firewall ACLs plus `/etc/resolv.conf`.' },
        { label: 'Ticket C: Late Collisions + CRC', guidance: 'Layer 1/2 Duplex Mismatch: inspect `show interfaces` on both ends, set both to `auto-negotiate`, and verify error counters stop climbing.' },
        { label: 'Ticket D: VPN Large Transfer Stall', guidance: 'Layer 3/4 MTU Black Hole: run DF-bit pings (`-s 1392` vs `-s 1472`), allow ICMP Fragmentation Needed, and clamp TCP MSS to `1,380` bytes.' },
      ],
      successCriteria: [
        'Every ticket is mapped to its exact OSI layer, root cause, and non-destructive Step 3 confirmation CLI command.',
        'Includes Step 4 impact/rollback checks before applying any production fix in Step 5.',
        'Calculates exact TCP MSS clamp (`1,420 - 40 = 1,380` bytes) for Ticket D and fixes duplex auto-negotiation on Ticket C.',
        'Closes all four tickets with Step 6 end-to-end verification and Step 7 KB/diagram documentation.',
      ],
      commonPitfalls: [
        'Troubleshooting Layer 1 cabling on Ticket B when `ping 1.1.1.1` already proved Layers 1-3 healthy.',
        'Swapping working SFP optics or patch cables on Ticket C instead of fixing the half/full duplex mismatch.',
        'Ignoring Ticket D because 64-byte ICMP pings show 0% packet loss.',
        'Closing tickets immediately after a single ping without Step 6 full verification or Step 7 documentation.',
      ],
      sampleOutline: [
        '1. Ticket A (APIPA): Test with `show ip interface vlan 40` -> add `ip helper-address <DHCP_IP>` -> verify `ipconfig /renew` yields valid lease.',
        '2. Ticket B (DNS): Test with `dig @10.1.1.53 example.org` -> permit UDP/TCP 53 on internal ACL -> verify browser + `ipconfig /flushdns`.',
        '3. Ticket C (Duplex) & D (MTU): Set both server/switch ports to Auto (verify 0 new late collisions/CRCs); test `ping -M do -s 1392` -> clamp tunnel TCP MSS 1,380 B -> verify full HTTPS downloads and document all 4 root causes.',
      ],
      references: unitReferences(5),
      unscored: true,
      automatedScoring: false,
      scorePrediction: false,
      officialItem: false,
      releaseEligible: false,
      reviewStatus: 'source-reviewed-editorial-pass',
    },
  ];
}

function buildFlashcards(chapters) {
  const specs = [
    ['OSI L4-L1 PDU sequence & router hop header changes', 'Downward PDUs: Segment (L4) -> Packet (L3) -> Frame (L2) -> Bits (L1). Every router hop decrements IPv4 TTL and rewrites Layer 2 MAC addresses while keeping Layer 3 IPs intact (absent NAT).', 1],
    ['TCP MSS formula & Bandwidth-Delay Product (BDP)', 'On standard 1,500-byte Ethernet MTU, TCP MSS = 1500 - 20(IP) - 20(TCP) = 1,460 bytes. Bandwidth-Delay Product in bytes = (bandwidth_bps * RTT_seconds) / 8, sizing the minimum TCP receive window.', 1],
    ['VLSM allocation rule & IPv4 usable host formula', 'Always allocate the LARGEST host subnet first on power-of-two boundaries. Usable IPv4 hosts = 2^(32 - prefix) - 2 (/25=126, /26=62, /27=30, /28=14, /29=6, /30=2); RFC 3021 /31 gives 2 p2p hosts.', 1],
    ['IPv6 compression, Modified EUI-64 & key prefixes', 'Strip leading zeros per hextet and use :: AT MOST ONCE. EUI-64 inserts ff:fe mid-MAC and flips the 7th U/L bit. Prefixes: fe80::/10 Link-Local, fd00::/8 ULA, 2000::/3 Global Unicast, ff00::/8 Multicast.', 1],
    ['STP Root Bridge election & BPDU Guard + PortFast', 'STP elects the LOWEST Bridge Priority (multiples of 4096) first, then LOWEST System MAC. Pair PortFast with BPDU Guard on edge access ports to err-disable rogue switches immediately.', 2],
    ['LACP negotiation modes & single-flow speed limit', 'IEEE 802.3ad/802.1AX LACP bundles parallel uplinks via Active-Active or Active-Passive (Passive-Passive NEVER forms). Aggregate bandwidth scales across flows, while one single TCP flow caps at 1 member link.', 2],
    ['Routing precedence: Longest Prefix Match vs AD', 'Routers ALWAYS select Longest Prefix Match FIRST (/27 beats /24 regardless of protocol). Administrative Distance (Connected 0, Static 1, eBGP 20, EIGRP 90, OSPF 110, RIP 120) breaks ties ONLY on identical prefixes.', 2],
    ['RF Rule of 3s & 10s, EIRP & 2.4 GHz channels', '0 dBm = 1 mW; +3 dB doubles power (2x); +10 dB multiplies power 10x (20 dBm = 100 mW). EIRP = TX_dBm - Cable_Loss + Antenna_Gain_dBi. Only 2.4 GHz channels 1, 6, and 11 are non-overlapping.', 2],
    ['SNMPv3 AuthPriv vs Syslog 0-7 severity numbering', 'SNMPv3 AuthPriv enforces SHA authentication + AES encryption over UDP 161/162. Syslog levels run 0 (Emergency, highest) down to 7 (Debug, lowest)—filtering level N captures 0 through N over UDP 514 or TLS 6514.', 3],
    ['NetFlow/IPFIX telemetry vs Hardware Network TAP', 'NetFlow exports compact flow metadata (IPs, ports, bytes) for 24/7 top-talker analytics; passive hardware optical TAPs capture 100% of full-duplex raw frames including CRC errors without SPAN oversubscription.', 3],
    ['VRRP vs HSRP election & dual-ISP parallel uptime', 'VRRP (open IETF Master/Backup) and HSRP (Cisco Active/Standby) share a Virtual IP default gateway elected by HIGHEST priority. Two independent 99% ISPs yield 1 - (0.01 * 0.01) = 99.99% parallel availability.', 3],
    ['DHCP DORA, Relay Agent & T1/T2 renewal timers', 'DHCP runs Discover -> Offer -> Request -> Acknowledge. Routers drop Layer 2 broadcasts unless `ip helper-address` relays unicast to the DHCP server. Clients renew unicast at T1 (50%) and broadcast at T2 (87.5%).', 3],
    ['IEEE 802.1X roles vs RADIUS (1812) & TACACS+ (49)', '802.1X maps Endpoint = Supplicant, Switch/AP = Authenticator, RADIUS = Auth Server. RADIUS (UDP 1812/1813) encrypts passwords only; TACACS+ (TCP 49) encrypts the full payload and authorizes per-command CLI.', 4],
    ['Layer 2 switch defenses: Port Security, Snooping & DAI', 'Port Security stops MAC flooding; DHCP Snooping drops rogue DHCP Offers on untrusted ports and builds an IP-MAC table; Dynamic ARP Inspection (DAI) checks ARP frames against that table to block ARP spoofing.', 4],
    ['ACL top-down order, placement & IPsec ESP vs AH', 'ACLs stop on FIRST match and end in implicit deny any (specific denies go above broad permits). Place Extended ACLs near SOURCE and Standard near DESTINATION. Use IPsec ESP Tunnel mode (UDP 500/4500) across NAT.', 4],
    ['Zero Trust microsegmentation & Screened Subnet (DMZ)', 'Zero Trust verifies every session by identity and posture regardless of network location; host/hypervisor microsegmentation controls east-west VM traffic, while public servers sit isolated inside a Screened DMZ.', 4],
    ['CompTIA 7-step troubleshooting sequence', '1 Identify problem/scope -> 2 Establish theory -> 3 Test theory -> 4 Plan action & assess impact -> 5 Implement/escalate -> 6 Verify full functionality -> 7 Document findings, actions, and outcomes.', 5],
    ['Fiber optical dB loss budget & OTDR vs wiremap', 'Total Fiber Loss = (km * dB/km) + (connectors * 0.5) + (splices * 0.1-0.2); verify TX - Loss >= RX_Sensitivity + 3 dB margin. OTDR pinpoints exact meter distance to fiber breaks and dirty splices.', 5],
    ['Diagnosing Duplex Mismatch vs DNS vs MTU Black Hole', 'Late collisions + CRC errors = Duplex Mismatch. `ping 1.1.1.1` OK + hostname fails = DNS fault. Small 64B pings OK + large VPN/HTTPS stalls = MTU Black Hole (fix via TCP MSS clamping `tunnel_MTU - 40`).', 5],
    ['Interpreting mtr/traceroute `* * *` & TCP SYN vs RST', 'Middle-hop `* * *` or loss with 0% loss at destination is harmless ICMP rate limiting; loss persisting to destination marks a real link fault. Unanswered SYNs = silent firewall DROP; TCP RST = closed/rejected port.', 5],
  ];

  return specs.map(([front, back, unitNum], idx) => {
    const ch = chapters[unitNum - 1];
    return {
      id: `netplus-fc-${String(idx + 1).padStart(2, '0')}`,
      front,
      back,
      domainId: ch.domainId,
      domain: ch.domain,
      chapterId: ch.id,
      references: unitReferences(unitNum),
      reviewStatus: 'source-reviewed-editorial-pass',
      releaseEligible: false,
    };
  });
}

function buildMemoryAids(chapters) {
  const specs = [
    {
      title: 'Domain 1 Anchor: O-V-E-M (Encapsulation, VLSM, EUI-64, Media)',
      mnemonic: 'O-V-E-M',
      content: 'O = OSI PDUs (Segment->Packet->Frame->Bits; MACs rewrite per router, IPs stay); V = VLSM largest block first (2^(32-n)-2); E = EUI-64 inserts ff:fe & flips 7th bit (one :: in IPv6); M = Media (Cat 6A 100m 10G, OS2 SMF 9 um km-range vs OM4 MMF 50 um <=550m).',
      tags: ['osi', 'vlsm', 'ipv6', 'fiber'],
    },
    {
      title: 'Domain 2 Anchor: L-A-S-E (Longest Prefix, AD, STP vs VRRP, EIRP)',
      mnemonic: 'L-A-S-E',
      content: 'L = Longest Prefix Match ALWAYS wins first; A = Administrative Distance breaks equal-prefix ties (0 Conn, 1 Stat, 20 eBGP, 90 EIGRP, 110 OSPF, 120 RIP); S = STP Root picks LOWEST Priority/MAC while LACP needs >=1 Active; E = EIRP = TX - Loss + Gain (+3 dB = 2x, +10 dB = 10x; 2.4 GHz ch 1/6/11).',
      tags: ['routing', 'stp', 'lacp', 'wifi'],
    },
    {
      title: 'Domain 3 Anchor: S-V-D-N (Syslog 0-7, VRRP High, DORA Relay, NTP Stratum)',
      mnemonic: 'S-V-D-N',
      content: 'S = Syslog 0 Emergency down to 7 Debug (Every Awesome Cisco Engineer Will Need Icecream Daily) + SNMPv3 AuthPriv; V = VRRP/HSRP HIGHEST priority wins VIP; D = DHCP DORA + ip helper-address + T1 50%/T2 87.5%; N = NTP Stratum 0 GPS -> 1 Primary -> 15 max (16 unsynced).',
      tags: ['syslog', 'vrrp', 'dhcp', 'ntp'],
    },
    {
      title: 'Domain 4 Anchor: S-D-A-E (802.1X Supplicant, DAI+Snooping, ACL Top-Down, ESP NAT-T)',
      mnemonic: 'S-D-A-E',
      content: 'S = Supplicant(PC) -> Authenticator(Switch) -> AuthServer(RADIUS 1812 / TACACS+ 49); D = DHCP Snooping trusted uplinks BEFORE DAI + Port Security; A = ACL first-match top-down + implicit deny (Extended near source, Standard near dest); E = IPsec ESP Tunnel UDP 500/4500 survives NAT.',
      tags: ['802.1x', 'dai', 'acl', 'ipsec'],
    },
    {
      title: 'Domain 5 Anchor: I-T-T-P-I-V-D & Divide-and-Conquer CLI',
      mnemonic: 'I-T-T-P-I-V-D',
      content: 'CompTIA 7 Steps: Identify -> Theory -> Test -> Plan/Impact -> Implement -> Verify -> Document. Rapid CLI: ping GW (L1-3) -> ping 1.1.1.1 (NAT/Route) -> dig (DNS) -> mtr (real loss persists to end) -> DF-ping (MTU black hole) -> show interfaces (late collisions = duplex mismatch).',
      tags: ['troubleshooting', 'cli', 'mtu', 'fiber-budget'],
    },
  ];

  return specs.map((spec, idx) => {
    const unit = NETPLUS_UNITS[idx];
    const chapter = chapters[idx];
    return {
      id: `netplus-aid-${String(idx + 1).padStart(2, '0')}`,
      chapterId: chapter.id,
      domainId: unit.id,
      domain: unit.shortLabel,
      title: spec.title,
      mnemonic: spec.mnemonic,
      content: spec.content,
      tags: spec.tags,
      references: unitReferences(unit.number),
      reviewStatus: 'source-reviewed-editorial-pass',
      releaseEligible: false,
    };
  });
}

function buildRoutingAndStudyPlans(chapters, items, flashcards, memoryAids, quickReference, diagrams, playbooks) {
  const topicDiagnosticRoutes = [];
  chapters.forEach((chapter, unitIdx) => {
    const unit = NETPLUS_UNITS[unitIdx];
    chapter.sections.forEach((section, secIdx) => {
      const secItems = items.filter((item) => item.learningSectionId === section.id);
      const topicLabel = unit.topics[secIdx];
      const topicId = topicLabel.split(' ')[0];
      topicDiagnosticRoutes.push({
        id: `netplus-route-${topicId.toLowerCase().replace('.', '-')}`,
        topicId,
        domainId: unit.id,
        chapterId: chapter.id,
        sectionId: section.id,
        title: `${topicId}: ${section.heading}`,
        itemIds: secItems.map((it) => it.id),
        flashcardId: flashcards[unitIdx * 4 + secIdx]?.id || '',
        memoryAidId: memoryAids[unitIdx]?.id || '',
        quickReferenceId: quickReference[unitIdx]?.id || '',
        diagramId: diagrams[unitIdx]?.id || '',
        playbookId: playbooks[Math.min(playbooks.length - 1, unitIdx)]?.id || '',
        unscored: true,
        releaseEligible: false,
        reviewStatus: 'source-reviewed-editorial-pass',
      });
    });
  });

  const studySessionPlans = [
    ...NETPLUS_UNITS.map((unit, idx) => {
      const unitItems = items.filter((it) => it.domainId === unit.id).slice(0, 12).map((it) => it.id);
      return {
        id: `netplus-session-${String(idx + 1).padStart(2, '0')}`,
        title: `Domain ${unit.number} Focus Session: ${unit.shortLabel}`,
        sessionType: 'Domain deep-dive block',
        durationMinutes: 40,
        domainId: unit.id,
        purpose: `Build operational mastery across ${unit.label} using four structured lessons, retrieval cards, and ${unitItems.length} targeted N10-009 items.`,
        itemIds: unitItems,
        steps: [
          { order: 1, id: 'lesson', label: 'Review chapter lessons', durationMinutes: 12, action: `Read all four sections of "${unit.label}" and verify the engineering matrices.` },
          { order: 2, id: 'retrieval', label: 'Active flashcard recall', durationMinutes: 6, action: 'Recall the 4 domain flashcards aloud before flipping to inspect the backs.' },
          { order: 3, id: 'checks', label: 'Inline knowledge checks', durationMinutes: 6, action: 'Complete all 4 chapter checks and verify every rationale.' },
          { order: 4, id: 'drill', label: 'Targeted practice drill', durationMinutes: 16, action: `Work through ${unitItems.length} linked ${unit.shortLabel} scenarios.` },
        ],
        unscored: true,
        releaseEligible: false,
      };
    }),
    {
      id: 'netplus-session-06',
      title: 'VLSM Subnetting, CIDR Supernetting & IPv6 EUI-64 Sprint',
      sessionType: 'Addressing mastery sprint',
      durationMinutes: 40,
      domainId: 'n10-networking-concepts',
      purpose: 'Combine largest-first VLSM allocation, CIDR summarization, RFC 4291 IPv6 compression, EUI-64 bit-flip, and TCP MSS/BDP math.',
      itemIds: items.filter((it) => ['N1.1', 'N1.3'].includes(it.topicIds[0])).slice(0, 20).map((it) => it.id),
      steps: [
        { order: 1, id: 'vlsm-lab', label: 'VLSM workshop plan', durationMinutes: 15, action: 'Walk through Workshop 1 allocating 10.70.4.0/23 cleanly.' },
        { order: 2, id: 'drill', label: '20-item addressing drill', durationMinutes: 25, action: 'Complete 20 targeted VLSM, CIDR, IPv6, and encapsulation items.' },
      ],
      unscored: true,
      releaseEligible: false,
    },
    {
      id: 'netplus-session-07',
      title: 'VLANs, STP Root Election, OSPF/BGP & Wi-Fi EIRP Lab',
      sessionType: 'Implementation PBQ sprint',
      durationMinutes: 40,
      domainId: 'n10-network-implementation',
      purpose: 'Practice 802.1Q trunking, STP Root election, LACP modes, Longest Prefix Match vs AD, RF dBm/EIRP math, and PoE budgeting.',
      itemIds: items.filter((it) => ['N2.1', 'N2.2', 'N2.3', 'N2.4'].includes(it.topicIds[0])).slice(0, 20).map((it) => it.id),
      steps: [
        { order: 1, id: 'stp-lab', label: 'STP & 802.1Q PBQ lab', durationMinutes: 15, action: 'Complete Workshop 2 fixing STP priorities, LACP, and Native VLAN 99.' },
        { order: 2, id: 'drill', label: '20-item implementation drill', durationMinutes: 25, action: 'Solve 20 switching, routing, wireless RF, and PoE scenarios.' },
      ],
      unscored: true,
      releaseEligible: false,
    },
    {
      id: 'netplus-session-08',
      title: 'Telemetry, VRRP Failover & DNS/DHCP/NTP Operations Lab',
      sessionType: 'Operations reliability sprint',
      durationMinutes: 35,
      domainId: 'n10-network-operations',
      purpose: 'Master SNMPv3 AuthPriv, Syslog 0-7 thresholds, NetFlow vs TAP, VRRP tracking, DHCP relay/T1-T2, and NTP Stratum tiers.',
      itemIds: items.filter((it) => it.unitNumber === 3).slice(0, 20).map((it) => it.id),
      steps: [
        { order: 1, id: 'qr', label: 'Operations quick-ref check', durationMinutes: 10, action: 'Review Quick Reference 3 covering Syslog, VRRP, DORA, and Stratum rules.' },
        { order: 2, id: 'drill', label: '20-item operations drill', durationMinutes: 25, action: 'Complete 20 telemetry, HA/DR, and infrastructure-services items.' },
      ],
      unscored: true,
      releaseEligible: false,
    },
    {
      id: 'netplus-session-09',
      title: '802.1X NAC, Layer 2 Hardening & Firewall ACL Audit Lab',
      sessionType: 'Network security PBQ sprint',
      durationMinutes: 40,
      domainId: 'n10-network-security',
      purpose: 'Verify 802.1X roles, RADIUS/TACACS+, DHCP Snooping + DAI, top-down ACL shadowing fixes, and IPsec ESP/WireGuard tunnels.',
      itemIds: items.filter((it) => it.unitNumber === 4).slice(0, 20).map((it) => it.id),
      steps: [
        { order: 1, id: 'acl-lab', label: 'Firewall ACL & VPN lab', durationMinutes: 15, action: 'Work through Workshop 3 fixing shadowed rules and NATed IPsec.' },
        { order: 2, id: 'drill', label: '20-item security drill', durationMinutes: 25, action: 'Solve 20 NAC, Layer 2 security, ACL, and Zero Trust questions.' },
      ],
      unscored: true,
      releaseEligible: false,
    },
    {
      id: 'netplus-session-10',
      title: 'Full N10-009 CLI Troubleshooting & Five-Domain Stamina Rehearsal',
      sessionType: 'Cross-domain exam rehearsal',
      durationMinutes: 55,
      domainId: 'n10-network-troubleshooting',
      purpose: 'Rehearse multi-layer CLI diagnostics (`mtr`, `dig`, `tcpdump`, `show`) and rapid switching across all 5 N10-009 domains.',
      itemIds: items.filter((_, i) => i % 5 === 0).slice(0, 44).map((it) => it.id),
      steps: [
        { order: 1, id: 'triage', label: 'CLI triage workshop', durationMinutes: 10, action: 'Walk through Workshop 4 mapping APIPA, DNS, Duplex, and MTU faults.' },
        { order: 2, id: 'mixed', label: '44-item mixed set', durationMinutes: 35, action: 'Complete 44 mixed questions spanning all 20 N10-009 topics.' },
        { order: 3, id: 'debrief', label: 'Playbook error audit', durationMinutes: 10, action: 'Map any misses to Playbooks 1-6 and restate the repair rule.' },
      ],
      unscored: true,
      releaseEligible: false,
    },
  ];

  const spacedReviewPlans = NETPLUS_UNITS.map((unit, idx) => ({
    id: `netplus-spaced-${String(idx + 1).padStart(2, '0')}`,
    domainId: unit.id,
    title: `${unit.shortLabel} Spaced Retrieval Schedule`,
    diagnosticRouteId: topicDiagnosticRoutes[idx * 4]?.id || '',
    intervals: [
      { step: 1, hoursAfterInitial: 0, label: 'Day 0: Chapter lessons + 5-item diagnostic bank' },
      { step: 2, hoursAfterInitial: 24, label: 'Day 1: Domain flashcards + 5-item targeted retry' },
      { step: 3, hoursAfterInitial: 72, label: 'Day 3: Cross-domain PBQ & CLI transfer drill' },
      { step: 4, hoursAfterInitial: 168, label: 'Day 7: Quick-reference recall + timed check' },
    ],
    unscored: true,
    releaseEligible: false,
  }));

  const unitReviewRoutes = NETPLUS_UNITS.map((unit, idx) => {
    const unitItemIds = items.filter((i) => i.domainId === unit.id).map((i) => i.id);
    return {
      id: `netplus-unit-route-${String(idx + 1).padStart(2, '0')}`,
      unitNumber: unit.number,
      domainId: unit.id,
      chapterId: chapters[idx].id,
      title: `Domain ${unit.number} Consolidation: ${unit.shortLabel}`,
      purpose: `Consolidate "${unit.label}" across 4 lessons, 4 inline checks, and ${unitItemIds.length} linked practice items.`,
      itemIds: unitItemIds,
      unscored: true,
      releaseEligible: false,
    };
  });

  const foundationalIds = items.filter((i) => i.difficulty === 'foundational').slice(0, 60).map((i) => i.id);
  const moderateIds = items.filter((i) => i.difficulty === 'moderate').slice(0, 60).map((i) => i.id);
  const challengingIds = items.filter((i) => i.difficulty === 'challenging').slice(0, 60).map((i) => i.id);

  const reviewLadders = [
    {
      id: 'netplus-ladder-foundation',
      stage: 'foundation',
      title: 'Ladder 1: OSI PDUs, Ports, CIDR Masks, PoE & 7-Step Method',
      description: 'Lock in fast accuracy on OSI encapsulation, IANA ports, RFC 1918, basic /26-/30 subnets, PoE tiers, and CompTIA troubleshooting order.',
      itemIds: foundationalIds.length >= 20 ? foundationalIds : items.slice(0, 60).map((i) => i.id),
      unscored: true,
      releaseEligible: false,
    },
    {
      id: 'netplus-ladder-depth',
      stage: 'depth',
      title: 'Ladder 2: VLSM, STP/LACP, OSPF/BGP AD, Wi-Fi EIRP & Layer 2 Security',
      description: 'Connect VLSM alignment, supernetting, IPv6 EUI-64, Longest Prefix Match vs AD, RF dBm/EIRP, VRRP, DHCP Snooping, and DAI.',
      itemIds: moderateIds.length >= 20 ? moderateIds : items.slice(60, 120).map((i) => i.id),
      unscored: true,
      releaseEligible: false,
    },
    {
      id: 'netplus-ladder-transfer',
      stage: 'transfer',
      title: 'Ladder 3: Fiber Budgets, ACL Shadowing, MTU Black Holes & CLI Telemetry',
      description: 'Master PBQ-grade troubleshooting combining optical dB loss math, asymmetric firewall drops, BGP Active states, mtr analysis, and tcpdump captures.',
      itemIds: challengingIds.length >= 20 ? challengingIds : items.slice(-60).map((i) => i.id),
      unscored: true,
      releaseEligible: false,
    },
  ];

  // 3 balanced timed practice forms (73-74 items each covering all 5 N10-009 domains = 220 total)
  const practiceForms = [0, 1, 2].map((formIdx) => {
    const formItems = [];
    for (let i = formIdx; i < items.length; i += 3) formItems.push(items[i].id);
    return {
      id: `netplus-form-${formIdx + 1}`,
      title: `CompTIA Network+ (N10-009) Independent Practice Form ${formIdx + 1}`,
      description: `Unofficial ${formItems.length}-question balanced sampler spanning all 5 N10-009 domains for timed pacing practice only; does not predict official 100-900 scaled CompTIA scores.`,
      estimatedMinutes: 85,
      itemIds: formItems,
      unscored: true,
      officialItem: false,
      scorePrediction: false,
      releaseEligible: false,
    };
  });

  return {
    topicDiagnosticRoutes,
    studySessionPlans,
    spacedReviewPlans,
    unitReviewRoutes,
    reviewLadders,
    practiceForms,
  };
}

module.exports = {
  buildQuickReferenceCards,
  buildGlossary,
  buildMisconceptions,
  buildNetPlusWorkshops,
  buildFlashcards,
  buildMemoryAids,
  buildRoutingAndStudyPlans,
};
