#!/usr/bin/env node
'use strict';

// Cisco CCNA (200-301 v1.1) Native Study Layers:
// 24 flashcards (back >= 80c), 6 memory aids, 6 quick-reference cards, 36 glossary terms,
// 6 misconception playbooks, 4 unscored Cisco CCNA IOS CLI & Topology Workshops,
// 24 topic diagnostic routes, 12 study sessions, 6 spaced review plans, 6 unit review routes,
// 3 review ladders, and 3 timed practice forms.

const { CCNA_DOMAINS, chapterReferences } = require('./cisco_ccna_blueprint.cjs');

function buildQuickReferenceCards() {
  const specs = [
    {
      title: 'Domain 1 (1.0): Network Fundamentals — Topologies, PoE, VLSM & IPv6 EUI-64',
      formulas: [
        'Usable IPv4 Hosts = 2^(32 - prefix) - 2 (/24=254, /25=126, /26=62, /27=30, /28=14, /29=6, /30=2; /31 RFC 3021=2 P2P).',
        'PoE PSE Budgets: 802.3af (PoE) = 15.4 W; 802.3at (PoE+) = 30.0 W; 802.3bt (UPoE / 4PPoE) = 60 W (Type 3) / 90 W (Type 4).',
        'IPv6 EUI-64: Split 48-bit MAC in half, insert FFFE in middle, invert 7th U/L bit (00:1A:2B:3C:4D:5E -> 021a:2bff:fe3c:4d5e).',
      ],
      decisionRules: [
        'Spine-Leaf data centers wire every Leaf to every Spine with zero Spine-to-Spine or Leaf-to-Leaf links for equal-hop east-west latency.',
        '2.4 GHz Wi-Fi provides strictly 3 non-overlapping 20-MHz channels (1, 6, 11); 5 GHz and 6 GHz UNII bands prevent high-density interference.',
        'Late collisions + runts/CRC errors on `show interfaces` point to a full-duplex vs half-duplex mismatch.',
        'IPv6 prefixes: Global Unicast 2000::/3, Unique Local fc00::/7 (fd00::/8), Link-Local fe80::/10, Multicast ff00::/8 (zero broadcast in IPv6).',
      ],
      cautions: [
        'Never use `::` more than once inside a compressed IPv6 address.',
        'Remember RFC 1918 `172.16.0.0/12` stops at `172.31.255.255` (`172.32.x.x` is public IP space!).',
      ],
      checklist: [
        'Compute subnet block size `256 - mask_octet` to identify network ID, first/last host, and broadcast.',
        'Verify Cat6A (100 m at 10G) vs single-mode OS2 fiber (kilometers) for inter-building uplinks.',
      ],
    },
    {
      title: 'Domain 2 (2.0): Network Access — VLANs, 802.1Q, EtherChannel, RSTP & WLC',
      formulas: [
        '802.1w Rapid PVST+ Bridge ID = Priority (multiples of 4096, default 32768 + VLAN ID) + Switch MAC (LOWEST wins Root!).',
        'IEEE STP Port Costs: 10 Mbps = 100, 100 Mbps = 19, 1 Gbps = 4, 10 Gbps = 2 (lowest cumulative root path cost -> Root Port).',
        'CAPWAP Lightweight AP Tunnels: Control = UDP 5246, Data = UDP 5247.',
      ],
      decisionRules: [
        'DTP: `dynamic auto` + `dynamic auto` = Access; `desirable` + `auto`/`desirable`/`trunk` = Trunk; disable DTP via `switchport nonegotiate`.',
        'EtherChannel: LACP (`active`+`active`/`passive`), PAgP (`desirable`+`desirable`/`auto`), Static (`on`+`on` ONLY); `(SU)`=L2 Up, `(RU)`=L3 Up.',
        'Always include `add` in `switchport trunk allowed vlan add <id>` so existing trunked VLANs are not wiped out!',
        'Enable `PortFast` + `BPDU Guard` strictly on end-host access ports (`err-disabled` if rogue BPDU arrives).',
        'Cisco AP Modes: `Local` tunnels all traffic to WLC; `FlexConnect` switches branch VLANs locally if WAN drops; `Monitor` scans RF only.',
      ],
      cautions: [
        'Check active trunks via `show interfaces trunk` (`show vlan brief` shows access ports only).',
        'All EtherChannel members must match speed, duplex, trunk/access mode, native VLAN, and allowed VLANs.',
      ],
      checklist: [
        'Confirm Native VLAN matches on both ends of every 802.1Q trunk to stop CDP native-VLAN mismatch & VLAN hopping.',
        'Verify `lldp run` is enabled globally when discovering multi-vendor switches or hypervisors.',
      ],
    },
    {
      title: 'Domain 3 (3.0): IP Connectivity — IOS RIB, AD, Static, OSPFv2 & FHRP',
      formulas: [
        'Default Cisco ADs: Connected=0, Static=1, eBGP=20, EIGRP=90, OSPF=110, IS-IS=115, RIP=120, Ext EIGRP=170, iBGP=200.',
        'OSPF Interface Cost = Reference_Bandwidth / Interface_Bandwidth (default ref 100 Mbps -> set `auto-cost reference-bandwidth 10000`).',
        'HSRPv1 Virtual MAC = `0000.0c07.acXX` (hex group); HSRPv2 = `0000.0c9f.fXXX`; VRRP = `0000.5e00.01XX`.',
      ],
      decisionRules: [
        'Packet Forwarding Rule #1: **Longest-Prefix Match** (`/29` > `/25` > `/24` > `/16` > `/0`) ALWAYS beats AD and metric!',
        'Floating Static Routes require an explicit AD **higher** than the primary dynamic protocol (e.g., AD `130` behind OSPF `110`).',
        'OSPF Router ID precedence: 1) manual `router-id`, 2) highest `up/up` Loopback IP, 3) highest `up/up` physical IP.',
        'OSPF Adjacency Must-Match: Area ID, Hello/Dead timers, subnet mask, authentication, MTU, and stub flags (Process ID is local).',
        'HSRP preemption is OFF by default (`standby <grp> preempt` required); VRRP preemption is ON by default; GLBP load-balances active-active.',
      ],
      cautions: [
        'OSPF DR/BDR election on broadcast segments is non-preemptive; priority `0` removes a router from DR/BDR eligibility.',
        'Remember `ipv6 unicast-routing` globally and exit-interface + `fe80::` next-hop on link-local IPv6 static routes.',
      ],
      checklist: [
        'Convert HSRP/VRRP group numbers from decimal to hexadecimal when reading virtual MAC addresses.',
        'Use `passive-interface` on user LAN subnets in OSPF to suppress Hellos while still advertising the subnet.',
      ],
    },
    {
      title: 'Domain 4 (4.0): IP Services — NAT/PAT, NTP/DNS/DHCP, SNMP/Syslog/QoS & SSH',
      formulas: [
        'NTP Stratum: 0 = atomic/GPS reference clock, 1 = primary network server, 2–15 = downstream clients (`parent + 1`), 16 = unsynchronized.',
        'Syslog Severities 0–7: 0=Emerg, 1=Alert, 2=Crit, 3=Err, 4=Warn, 5=Notif, 6=Info, 7=Debug (`logging trap 4` sends `0–4`).',
        'Voice QoS Targets: One-way latency <= 150 ms, Jitter <= 30 ms, Loss <= 1%; Marking = DSCP `EF` (`46`) / 802.1p CoS `5` + LLQ.',
      ],
      decisionRules: [
        'NAT Terms: Inside Local (private LAN IP) -> Inside Global (public ISP IP); PAT appends `overload` to share 1 public IP via L4 ports.',
        'Place `ip helper-address <dhcp-ip>` on the **client-facing router LAN interface** to relay broadcast DHCP Discovers as unicasts.',
        'SNMPv3 (`authPriv`, UDP 161/162) encrypts management polling/traps; Traffic Shaping buffers bursts while Policing drops/re-marks.',
        'IOS SSHv2 requires: `hostname`, `ip domain-name`, `crypto key generate rsa`, local/AAA user, and VTY `transport input ssh`.',
      ],
      cautions: [
        'Omitting `overload` on a dynamic NAT pool restricts concurrent translations strictly to the count of public IPs in the pool.',
        'Always reserve static gateway/server IPs via `ip dhcp excluded-address` before activating an IOS DHCP pool.',
      ],
      checklist: [
        'Confirm `ip nat inside` on LAN interfaces and `ip nat outside` on ISP WAN interfaces.',
        'Prefer SCP/SFTP (`TCP 22`) over cleartext TFTP (`UDP 69`) or FTP (`TCP 20/21`) across untrusted networks.',
      ],
    },
    {
      title: 'Domain 5 (5.0): Security Fundamentals — AAA, IOS ACLs, L2 Defense, VPN & WPA3',
      formulas: [
        'Cisco Wildcard Mask = `255.255.255.255 - Subnet_Mask` (`/24`->`0.0.0.255`, `/26`->`0.0.0.63`, `/27`->`0.0.0.31`, `/28`->`0.0.0.15`, `/30`->`0.0.0.3`).',
        'Wildcard Shortcuts: `host A.B.C.D` = `A.B.C.D 0.0.0.0`; `any` = `0.0.0.0 255.255.255.255`.',
        'IPsec Protocols: IKE = UDP 500, NAT-T = UDP 4500, ESP Encrypted Payload = IP Protocol 50.',
      ],
      decisionRules: [
        'TACACS+ (`TCP 49`) encrypts the whole packet for per-command CLI admin AAA; RADIUS (`UDP 1812/1813`) encrypts password only for 802.1X.',
        'Place **Extended ACLs** (`100–199`) closest to **SOURCE**; place **Standard ACLs** (`1–99`) closest to **DESTINATION**.',
        'Port Security modes: `Shutdown` (default err-disabled), `Restrict` (stays UP, drops + logs/counts), `Protect` (stays UP, drops silently).',
        'DHCP Snooping trusts **uplinks ONLY** (access ports untrusted); DAI validates untrusted ARP replies against the Snooping Binding DB.',
        'WPA3-Personal uses **SAE** + mandatory **802.11w PMF**; WPA3-Enterprise pairs **802.1X/EAP** with a backend **RADIUS** server.',
      ],
      cautions: [
        'Every Cisco ACL ends with an unseen `deny ip any any`—an ACL without at least one `permit` drops 100% of traffic!',
        'Apply interface ACLs with `ip access-group in|out`, and apply VTY line ACLs with `access-class in`.',
      ],
      checklist: [
        'Verify `enable secret` (Type 8/9) is used instead of weak reversible Type 7 `password` entries.',
        'Confirm `switchport mode access` is hardcoded before enabling `switchport port-security`.',
      ],
    },
    {
      title: 'Domain 6 (6.0): Automation & Programmability — SDN, SD-Access, REST/JSON & IaC',
      formulas: [
        'HTTP CRUD Mapping: `POST` = Create, `GET` = Read, `PUT`/`PATCH` = Update, `DELETE` = Delete.',
        'HTTP Status Codes: `200` OK, `201` Created, `400` Bad Syntax, `401` Unauthenticated, `403` Forbidden (RBAC), `404` Missing, `429` Rate Limit.',
        'SD-Access Overlay Triad: **LISP** = Control Plane, **VXLAN** = Data Plane, **TrustSec SGT** = Policy Plane.',
      ],
      decisionRules: [
        'SDN Northbound APIs (`REST/JSON`) face apps/scripts upward; Southbound APIs (`NETCONF`, `RESTCONF`, `OpenFlow`, `OpFlex`) program switches downward.',
        'Strict JSON requires double-quoted `"keys"`, colon separators, lowercase `true`/`false`/`null`, `{}` objects, `[]` arrays, and zero trailing commas.',
        'Ansible is **agentless push** (YAML Playbooks over SSH/NETCONF); Terraform (v1.1) is **agentless declarative** (HCL + `tfstate` file).',
        'Puppet (Manifests, TCP 8140) and Chef (Recipes/Cookbooks) use **agent-based pull** architectures.',
        'CCNA v1.1 AI Ops: **Predictive AI/ML** forecasts anomalies/RF drift from telemetry; **Generative AI** summarizes logs and drafts configs.',
      ],
      cautions: [
        'Do not confuse Cisco Catalyst Center (campus LAN/WLAN SD-Access) with Catalyst SD-WAN Manager (WAN overlay).',
        'Never send production secrets, private keys, or internal IPs to external unapproved Generative AI models.',
      ],
      checklist: [
        'Check double quotes, bracket balance, and lowercase booleans when validating JSON REST payloads.',
        'Differentiate `401 Unauthorized` (bad/expired token) from `403 Forbidden` (insufficient role permission).',
      ],
    },
  ];

  return specs.map((spec, idx) => {
    const dom = CCNA_DOMAINS[idx];
    return {
      id: `ccna-qr-${String(idx + 1).padStart(2, '0')}`,
      domainId: dom.id,
      domain: dom.shortLabel,
      title: spec.title,
      formulas: spec.formulas,
      decisionRules: spec.decisionRules,
      cautions: spec.cautions,
      checklist: spec.checklist,
      references: chapterReferences(dom.number),
      reviewStatus: 'source-reviewed-editorial-pass',
      releaseEligible: false,
    };
  });
}

function buildGlossary(chapters) {
  const entries = [
    ['Spine-Leaf Architecture', 'Two-tier Clos data-center topology connecting every leaf switch directly to every spine switch (with zero spine-to-spine or leaf-to-leaf links) for deterministic east-west latency.', 1],
    ['Power over Ethernet (802.3af / at / bt)', 'IEEE standards supplying DC power over twisted-pair copper: 15.4 W (PoE 802.3af), 30 W (PoE+ 802.3at), and 60-90 W (UPoE/4PPoE 802.3bt).', 1],
    ['Modified EUI-64 Interface ID', 'IPv6 SLAAC rule converting a 48-bit MAC into a 64-bit host ID by inserting hex FFFE in the middle and inverting the 7th universal/local bit.', 1],
    ['Stateless Address Autoconfiguration (SLAAC)', 'IPv6 host mechanism forming a routable global address from ICMPv6 Router Advertisement `/64` prefixes without requiring a stateful DHCPv6 server.', 1],
    ['Late Collisions', 'Ethernet collision counter occurring after the first 64 bytes of a frame, almost always signaling a full-duplex vs half-duplex mismatch (or cable > 100 m).', 1],
    ['Extended Service Set (ESS)', 'Multiple 802.11 access points linked by a switched distribution system advertising the same SSID so wireless clients roam seamlessly.', 1],
    ['IEEE 802.1Q Trunking', 'Standard VLAN trunking protocol inserting a 4-byte VLAN tag into Ethernet frames for all VLANs except the single untagged Native VLAN.', 2],
    ['Dynamic Trunking Protocol (DTP)', 'Cisco-proprietary Layer 2 negotiation protocol (`dynamic desirable` / `dynamic auto`); disabled on secure trunks via `switchport nonegotiate`.', 2],
    ['LACP (IEEE 802.3ad / 802.1AX)', 'Open-standard EtherChannel negotiation protocol using `active` and `passive` modes to bundle multiple physical ports into one logical `Port-channel`.', 2],
    ['PAgP (Port Aggregation Protocol)', 'Cisco-proprietary EtherChannel negotiation protocol using `desirable` and `auto` modes.', 2],
    ['Rapid PVST+ (IEEE 802.1w)', 'Cisco per-VLAN Rapid Spanning Tree implementation using Discarding, Learning, and Forwarding states for sub-second loop-free convergence.', 2],
    ['BPDU Guard', 'Cisco STP access-port safeguard that immediately places a PortFast port into `err-disabled` if any Bridge Protocol Data Unit arrives.', 2],
    ['FlexConnect AP Mode', 'Cisco lightweight AP mode enabling remote WAN branch access points to switch client VLAN traffic locally if the CAPWAP tunnel to the WLC fails.', 2],
    ['Longest-Prefix Match', 'Primary router packet-forwarding rule selecting the active routing table entry with the longest subnet mask (`/28` over `/24`) regardless of AD or metric.', 3],
    ['Administrative Distance (AD)', 'Cisco trustworthiness score (`0` Connected, `1` Static, `20` eBGP, `90` EIGRP, `110` OSPF, `120` RIP) used to choose between protocols advertising the exact same prefix.', 3],
    ['Floating Static Route', 'Backup static route configured with an Administrative Distance higher than the primary dynamic routing protocol so it installs strictly on primary failure.', 3],
    ['OSPF Router ID (RID)', '32-bit identifier chosen by manual `router-id`, then highest `up/up` loopback IP, then highest `up/up` physical interface IP.', 3],
    ['OSPF Designated Router (DR)', 'Router elected on broadcast multi-access segments (highest OSPF priority, then highest RID; non-preemptive) to reduce LSA flooding adjacencies.', 3],
    ['HSRP (Hot Standby Router Protocol)', 'Cisco FHRP providing Active/Standby default-gateway redundancy (`standby preempt` required to reclaim Active role).', 3],
    ['Inside Global Address', 'Public ISP-routable IPv4 address representing an internal enterprise Inside Local host to external Internet destinations after NAT/PAT.', 4],
    ['PAT (NAT Overload)', 'Many-to-one translation mapping thousands of private internal hosts onto one public IP using unique TCP/UDP source port numbers (`overload`).', 4],
    ['ip helper-address', 'Cisco IOS interface command placed on a client-facing LAN gateway to convert Layer 2 DHCP Discover broadcasts into routed unicasts.', 4],
    ['NTP Stratum', 'Hierarchical distance (`1`–`15`; `16` = unsynchronized) from an authoritative Stratum `0` atomic or GPS reference clock.', 4],
    ['Low Latency Queuing (LLQ)', 'Cisco QoS strict-priority queue paired with built-in bandwidth policing to deliver VoIP (`DSCP EF 46`) with minimal latency and jitter without starving data.', 4],
    ['TACACS+', 'Device-administration AAA protocol (`TCP 49`) encrypting the entire AAA payload and providing granular per-command IOS CLI authorization.', 5],
    ['Cisco Wildcard Mask', 'Inverted 32-bit ACL mask (`255.255.255.255 - mask`) where `0` bits require exact IP match and `1` bits ignore bit values.', 5],
    ['Port Security Violation Modes', 'Cisco L2 MAC-limit responses: `Shutdown` (err-disables port), `Restrict` (stays up, drops + logs/counts), and `Protect` (stays up, drops silently).', 5],
    ['DHCP Snooping', 'Layer 2 security feature dropping rogue DHCP server Offers on untrusted access ports and building the trusted MAC-to-IP binding database.', 5],
    ['Dynamic ARP Inspection (DAI)', 'Layer 2 switch defense validating ARP packets on untrusted ports against the DHCP Snooping Binding Table to block ARP poisoning.', 5],
    ['WPA3-Personal (SAE)', 'Modern Wi-Fi security standard using Simultaneous Authentication of Equals and mandatory 802.11w PMF to defeat offline dictionary attacks.', 5],
    ['Northbound vs Southbound API', 'Northbound REST/JSON APIs connect apps/scripts upward to an SDN controller; Southbound APIs (NETCONF/OpenFlow) program network switches downward.', 6],
    ['Cisco Catalyst Center', 'Enterprise SDN controller (formerly DNA Center) delivering Intent-Based Networking provisioning, Plug-and-Play, SD-Access, and AI Assurance.', 6],
    ['Cisco SD-Access Overlay', 'Campus fabric combining LISP (Control Plane), VXLAN (Data Plane encapsulation), and TrustSec Scalable Group Tags (Policy Plane).', 6],
    ['JSON (JavaScript Object Notation)', 'Lightweight text data format built from `{ "key": value }` objects and `[ ... ]` arrays exchanged by REST APIs.', 6],
    ['Ansible', 'Agentless network automation tool pushing YAML Playbooks from a control node over SSH or NETCONF without installing device agents.', 6],
    ['Terraform', 'Agentless declarative Infrastructure-as-Code tool (CCNA v1.1) using HCL configuration files and state tracking (`tfstate`) to provision resources.', 6],
  ];

  return entries.map(([term, definition, chNum], idx) => {
    const ch = chapters[chNum - 1];
    return {
      id: `ccna-gloss-${String(idx + 1).padStart(2, '0')}`,
      term,
      definition,
      aliases: [],
      domainId: ch.domainId,
      chapterIds: [ch.id],
      occurrenceRecords: [{ chapterId: ch.id, occurrences: 1 }],
      references: chapterReferences(chNum),
      reviewStatus: 'source-reviewed-editorial-pass',
      releaseEligible: false,
    };
  });
}

function buildMisconceptions(items) {
  const specs = [
    {
      id: 'ccna-mc-01',
      domainId: 'ccna-network-fundamentals',
      title: 'Forgetting the 7th-Bit Flip in IPv6 EUI-64 & Overlapping 2.4 GHz Wi-Fi Channels',
      pattern: 'Inserting FFFE into a MAC address without inverting bit 7, or spacing 2.4 GHz APs across channels 1, 3, 6, and 9.',
      diagnosis: 'Applying half of the EUI-64 rule and treating 5-MHz channel numbers as non-overlapping 22-MHz channels.',
      repairSteps: [
        'On every EUI-64 item, flip bit 7 of the first byte (second hex character shifts by 2: `00`->`02`, `02`->`00`, `0c`->`0e`) AND insert `fffe` in the center.',
        'Restrict 2.4 GHz cells strictly to non-overlapping channels `1, 6, and 11`, moving high-density traffic onto 5 GHz / 6 GHz UNII channels.',
        'Check `show interfaces` late collisions + runts immediately for half/full-duplex mismatches.',
      ],
      chapterNumber: 1,
    },
    {
      id: 'ccna-mc-02',
      domainId: 'ccna-network-access',
      title: 'Wiping Trunk VLANs Without `add`, Mixing Passive+Passive LACP & Highest-BID STP Traps',
      pattern: 'Running `switchport trunk allowed vlan 50` (dropping all other VLANs), pairing LACP `passive`+`passive`, or picking highest priority as STP Root.',
      diagnosis: 'Overlooking IOS CLI overwrite defaults, passive negotiation deadlocks, and STP lowest-wins rules.',
      repairSteps: [
        'Always type `switchport trunk allowed vlan add <id>` when appending a VLAN to a live production 802.1Q trunk.',
        'Ensure at least one end is `active` (LACP) or `desirable` (PAgP), and never mix `mode on` with dynamic protocols.',
        'Remember LOWEST Bridge ID (`Priority + VLAN + MAC`) wins STP Root Bridge and LOWEST cumulative path cost wins Root Port.',
      ],
      chapterNumber: 2,
    },
    {
      id: 'ccna-mc-03',
      domainId: 'ccna-ip-connectivity',
      title: 'Checking AD Before Longest-Prefix Match & Setting Floating Static AD Too Low',
      pattern: 'Choosing an OSPF `/16` route over a RIP `/24` route because AD 110 < 120, or setting a floating backup static AD to `90` behind OSPF `110`.',
      diagnosis: 'Confusing RIB installation tie-breaking (same prefix!) with FIB packet-forwarding lookup (longest mask always wins!).',
      repairSteps: [
        'Always compare mask length FIRST on `show ip route` forwarding questions (`/30` > `/26` > `/24` > `/16` > `0.0.0.0/0`).',
        'Set floating static backup ADs strictly HIGHER than the primary protocol (e.g., `130` > OSPF `110`) so the static stays in standby.',
        'Update OSPF `auto-cost reference-bandwidth` across all routers so 10G (`1`) beats 1G (`10`) and 100M (`100`).',
      ],
      chapterNumber: 3,
    },
    {
      id: 'ccna-mc-04',
      domainId: 'ccna-ip-services',
      title: 'Misplacing `ip helper-address`, Omitting PAT `overload` & Reversing Syslog 0-7',
      pattern: 'Putting `ip helper-address` on the WAN link, leaving `overload` off PAT, or thinking Syslog `7` is higher urgency than `0`.',
      diagnosis: 'Misaligning broadcast ingress boundaries, many-to-one port translation, and numerical severity ordering.',
      repairSteps: [
        'Configure `ip helper-address <dhcp-ip>` strictly on the client-facing LAN interface/subinterface where broadcasts arrive.',
        'Append `overload` to `ip nat inside source list ...` for PAT so multiple hosts share one Inside Global IP via TCP/UDP ports.',
        'Lock in Syslog `0` (Emergencies) -> `7` (Debugging): `logging trap 4` sends `0, 1, 2, 3, and 4`.',
      ],
      chapterNumber: 4,
    },
    {
      id: 'ccna-mc-05',
      domainId: 'ccna-security-fundamentals',
      title: 'Swapping Standard/Extended ACL Placement, Protect vs Restrict & Trusting Access Ports',
      pattern: 'Putting Standard ACLs near the source, confusing `Protect` (silent) with `Restrict` (logs/counts), or trusting user access ports in DHCP Snooping.',
      diagnosis: 'Ignoring source-only collateral filtering and reversing Layer 2 security alert/trust behaviors.',
      repairSteps: [
        'Place Extended ACLs (`100–199`) near the SOURCE and Standard ACLs (`1–99`) near the DESTINATION; compute Wildcard = `255 - mask`.',
        'Distinguish Port Security: `Shutdown` err-disables; `Restrict` drops + logs/counts; `Protect` drops silently.',
        'Trust ONLY switch uplinks toward legitimate DHCP servers/routers (`ip dhcp snooping trust`, `ip arp inspection trust`).',
      ],
      chapterNumber: 5,
    },
    {
      id: 'ccna-mc-06',
      domainId: 'ccna-automation-programmability',
      title: 'Swapping Northbound/Southbound APIs, 401 vs 403 & Ansible vs Puppet/Terraform',
      pattern: 'Calling OpenFlow a Northbound API, confusing HTTP `401` with `403`, or labeling Ansible as an agent-based pull tool.',
      diagnosis: 'Blurring SDN controller boundaries, AuthN vs AuthZ status codes, and IaC execution models.',
      repairSteps: [
        'Apps/scripts -> Controller = Northbound REST/JSON; Controller -> Switches = Southbound NETCONF/RESTCONF/OpenFlow.',
        'Separate `401 Unauthorized` (bad/missing login token) from `403 Forbidden` (authenticated user lacks role permission).',
        'Anchor IaC: Ansible = agentless YAML push over SSH; Terraform = agentless declarative HCL + `tfstate`; Puppet/Chef = Ruby agent pull.',
      ],
      chapterNumber: 6,
    },
  ];

  const misconceptionFamilies = specs.map((s) => ({
    id: s.id,
    domainId: s.domainId,
    title: s.title,
    pattern: s.pattern,
    diagnosis: s.diagnosis,
    itemIds: items.filter((it) => it.domainId === s.domainId).slice(0, 8).map((it) => it.id),
    references: chapterReferences(s.chapterNumber),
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
    references: chapterReferences(s.chapterNumber),
    unscored: true,
    releaseEligible: false,
    reviewStatus: 'source-reviewed-editorial-pass',
  }));

  return { misconceptionFamilies, misconceptionRemediationPlaybooks };
}

function buildCcnaWorkshops() {
  return [
    {
      id: 'ccna-ws-01',
      title: 'VLAN, 802.1Q Trunk & Rapid PVST+ Switch Config Audit',
      taskType: 'Cisco CCNA IOS CLI & Topology Workshop',
      domainId: 'ccna-network-access',
      topicIds: ['CCNA2.1', 'CCNA2.2', 'CCNA2.3'],
      estimatedMinutes: 25,
      calculatorUse: 'Unscored Cisco Catalyst IOS Layer 2 trunking, LACP EtherChannel, and Rapid PVST+ root/PortFast CLI audit',
      prompt: 'Audit and repair a two-switch campus IDF-to-MDF deployment (`SW-IDF1` connected via dual 1 Gbps links `Gi0/1-2` to `SW-MDF1`) carrying Data VLAN 10, Voice VLAN 20, Guest VLAN 30, and unused Native VLAN 99—resolving a native-VLAN mismatch, forming an IEEE 802.3ad LACP Port-channel safely without wiping existing VLANs, forcing `SW-MDF1` as Rapid PVST+ Root Bridge, and hardening user edge ports.',
      stimulus: 'Campus outages frequently stem from four Layer 2 misconfigurations: forgetting `add` on `switchport trunk allowed vlan`, pairing `passive`+`passive` LACP modes, leaving an old access switch with a lower MAC as accidental STP Root, and omitting `BPDU Guard` on `PortFast` user ports.',
      taskParts: [
        'Part A (LACP & Safe 802.1Q Trunk CLI): Write the exact IOS interface range commands on `SW-IDF1` (`Gi0/1-2`) and `Port-channel 1` to negotiate LACP (`active`), disable DTP, set Native VLAN `99`, and safely append VLAN `40` later without dropping VLANs `10, 20, 30`.',
        'Part B (Rapid PVST+ Root & Path Cost): Configure `SW-MDF1` with deterministic Root Bridge priority (`4096`) for VLANs `10, 20, 30` and compute the combined Port-channel vs single-link STP path cost.',
        'Part C (Access Edge Hardening): Configure user port `Gi0/10` for PC Data VLAN `10` + Cisco IP Phone Voice VLAN `20` with `PortFast` and `BPDU Guard`.',
      ],
      planningFrame: [
        { label: 'Step 1: LACP Bundle Creation', guidance: 'Under `interface range Gi0/1 - 2`, apply matching trunk configs + `channel-group 1 mode active` (`passive` or `active` on peer) -> verify `(SU)` and `(P)` in `show etherchannel summary`.' },
        { label: 'Step 2: Trunk Native & Safe Add', guidance: 'On `interface Port-channel 1`: `switchport mode trunk`, `switchport nonegotiate`, `switchport trunk native vlan 99`, `switchport trunk allowed vlan 10,20,30`, then `switchport trunk allowed vlan add 40`.' },
        { label: 'Step 3: Rapid PVST+ Root Control', guidance: 'Run `spanning-tree mode rapid-pvst` on both switches and `spanning-tree vlan 10,20,30 priority 4096` (or `root primary`) on `SW-MDF1` so lowest BID (`4096 + VLAN`) wins.' },
        { label: 'Step 4: Edge PortFast + BPDU Guard', guidance: 'On `Gi0/10`: `switchport mode access`, `switchport access vlan 10`, `switchport voice vlan 20`, `spanning-tree portfast`, `spanning-tree bpduguard enable`.' },
      ],
      successCriteria: [
        'Forms a clean LACP Layer 2 bundle (`channel-group 1 mode active`) and disables DTP via `switchport nonegotiate`.',
        'Matches Native VLAN `99` on both peers and uses `switchport trunk allowed vlan add 40` so active VLANs stay uninterrupted.',
        'Sets deterministic low Rapid PVST+ priority (`4096`) on `SW-MDF1` instead of relying on default `32768` MAC tie-breakers.',
        'Applies `PortFast` + `BPDU Guard` strictly on edge host ports (`Gi0/10`) and never on inter-switch `Port-channel 1`.',
      ],
      commonPitfalls: [
        'Issuing `switchport trunk allowed vlan 40` without `add`, severing VLANs 10, 20, and 30 across the building!',
        'Configuring physical `Gi0/1` after bundling instead of editing `interface Port-channel 1`, triggering member suspension.',
        'Setting `channel-group 1 mode passive` on both switches so LACP never initiates.',
        'Enabling `bpduguard` on `Port-channel 1`, which immediately err-disables the uplink when `SW-MDF1` sends BPDUs.',
      ],
      sampleOutline: [
        '1. LACP + Trunk (`SW-IDF1`): `int range Gi0/1-2` -> `channel-group 1 mode active`; `int Po1` -> `switchport mode trunk`, `switchport nonegotiate`, `switchport trunk native vlan 99`, `switchport trunk allowed vlan 10,20,30`, `switchport trunk allowed vlan add 40`.',
        '2. Rapid PVST+ (`SW-MDF1`): `spanning-tree mode rapid-pvst`, `spanning-tree vlan 10,20,30 priority 4096` -> verify via `show spanning-tree vlan 10`.',
        '3. User Edge (`Gi0/10`): `switchport mode access`, `switchport access vlan 10`, `switchport voice vlan 20`, `spanning-tree portfast`, `spanning-tree bpduguard enable`.',
      ],
      references: chapterReferences(2),
      unscored: true,
      automatedScoring: false,
      scorePrediction: false,
      officialItem: false,
      releaseEligible: false,
      reviewStatus: 'source-reviewed-editorial-pass',
    },
    {
      id: 'ccna-ws-02',
      title: 'Single-Area OSPFv2 & Floating Static Route Lab',
      taskType: 'Cisco CCNA Routing & Resiliency Workshop',
      domainId: 'ccna-ip-connectivity',
      topicIds: ['CCNA3.1', 'CCNA3.2', 'CCNA3.3'],
      estimatedMinutes: 25,
      calculatorUse: 'Unscored OSPFv2 Router-ID, reference-bandwidth cost, passive-interface, and floating static AD tabletop',
      prompt: 'Design the Layer 3 routing configuration between Branch Router `R-BR1` and Core Router `R-HQ1` connected via a primary 10 Gbps fiber link (`10.0.12.0/30`, Area 0) and a backup 100 Mbps LTE link (`10.0.99.0/30`), advertising branch LAN `10.20.0.0/22` via OSPFv2 without sending Hellos onto the user LAN, scaling OSPF cost for 10 Gbps links, and keeping a floating static default route on standby over LTE.',
      stimulus: 'Enterprise WAN designs pair dynamic single-area OSPFv2 (`AD 110`) on primary fiber with a floating static route (`AD > 110`) on secondary LTE, while tuning `auto-cost reference-bandwidth` so 10G fiber (`cost 1`) is distinguished from 1G (`cost 10`) and 100M (`cost 100`).',
      taskParts: [
        'Part A (OSPFv2 RID, Reference Bandwidth & Wildcard/Interface Config): Assign deterministic Router ID `1.1.1.1` on `R-BR1`, set `auto-cost reference-bandwidth 10000` on both routers, advertise `10.0.12.0/30` and `10.20.0.0/22` in Area `0`, and suppress LAN Hellos.',
        'Part B (Floating Static Backup & Longest-Prefix Check): Write the exact `ip route` command on `R-BR1` pointing `0.0.0.0/0` to LTE next-hop `10.0.99.1` so it floats behind OSPF `O*E2` (`AD 110`), and verify failover/recovery behavior.',
        'Part C (Adjacency Troubleshooting): Diagnose why `R-BR1` and `R-HQ1` would stick in `EXSTART/EXCHANGE` vs disappear completely if misconfigured.',
      ],
      planningFrame: [
        { label: 'OSPFv2 Core Setup', guidance: '`router ospf 1` -> `router-id 1.1.1.1`, `auto-cost reference-bandwidth 10000` (10G=1, 1G=10, 100M=100), `passive-interface Gi0/0` (user `/22` LAN).' },
        { label: 'Exact Wildcard Masks', guidance: '`/30` (`255.255.255.252`) -> wildcard `0.0.0.3`; `/22` (`255.255.252.0`) -> wildcard `0.0.3.255` (or interface-level `ip ospf 1 area 0`).' },
        { label: 'Floating Static Default', guidance: '`ip route 0.0.0.0 0.0.0.0 10.0.99.1 130` (`AD 130 > OSPF 110`): stays out of `show ip route` while primary OSPF default is up, installs immediately if fiber drops.' },
        { label: 'Adjacency Diagnostics', guidance: 'Stuck in `EXSTART/EXCHANGE` = IP MTU mismatch; zero neighbor seen = mismatched Area ID, Hello/Dead timers, subnet mask, or accidental `passive-interface` on WAN.' },
      ],
      successCriteria: [
        'Computes exact `/30` (`0.0.0.3`) and `/22` (`0.0.3.255`) OSPF wildcard masks and sets `auto-cost reference-bandwidth 10000` on BOTH routers.',
        'Applies `passive-interface` strictly on the `10.20.0.0/22` user LAN and NOT on the `10.0.12.0/30` fiber WAN.',
        'Configures floating static default route with `AD > 110` (e.g., `130`) so primary OSPF routing wins during normal operation.',
        'Maps `EXSTART` stalls accurately to MTU mismatch and missing neighbors to Hello/Dead/Area/mask mismatches.',
      ],
      commonPitfalls: [
        'Setting `auto-cost reference-bandwidth 10000` on `R-BR1` only while leaving `R-HQ1` at default `100`, causing asymmetric SPF path costs.',
        'Using `passive-interface default` without `no passive-interface Te0/1/0`, tearing down the WAN OSPF adjacency!',
        'Configuring `ip route 0.0.0.0 0.0.0.0 10.0.99.1 100` (`100 < 110`), routing all primary traffic over slow metered LTE!',
        'Calculating `/22` wildcard mask as `0.0.4.255` instead of `255 - 252 = 3` (`0.0.3.255`).',
      ],
      sampleOutline: [
        '1. OSPF (`R-BR1`): `router ospf 1` -> `router-id 1.1.1.1`, `auto-cost reference-bandwidth 10000`, `passive-interface Gi0/0`, `network 10.0.12.0 0.0.0.3 area 0`, `network 10.20.0.0 0.0.3.255 area 0` (plus point-to-point network type on `/30`).',
        '2. Floating Backup: `ip route 0.0.0.0 0.0.0.0 10.0.99.1 130` -> test by shutting `Te0/1/0` and confirming `S* 0.0.0.0/0 [130/0]` enters `show ip route`.',
        '3. Diagnostics: Verify `FULL/-` on P2P fiber via `show ip ospf neighbor`; check MTU (`EXSTART`) and timers/Area (`show ip ospf interface`).',
      ],
      references: chapterReferences(3),
      unscored: true,
      automatedScoring: false,
      scorePrediction: false,
      officialItem: false,
      releaseEligible: false,
      reviewStatus: 'source-reviewed-editorial-pass',
    },
    {
      id: 'ccna-ws-03',
      title: 'Extended Named IOS ACL & Wildcard-Mask Policy Plan',
      taskType: 'Cisco CCNA Network Security & ACL Workshop',
      domainId: 'ccna-security-fundamentals',
      topicIds: ['CCNA5.1', 'CCNA5.2', 'CCNA4.4'],
      estimatedMinutes: 25,
      calculatorUse: 'Unscored Cisco IOS Extended Named ACL sequence, wildcard-mask math, and VTY SSH `access-class` plan',
      prompt: 'Author an Extended Named Cisco IOS ACL (`GUEST_RESTRICT`) and a VTY management ACL (`MGMT_SSH`) for campus router `R1`: Guest subnet `192.168.80.0/26` on `Gi0/0.80` must be BLOCKED from reaching Finance server `10.50.10.25` on HTTPS (`TCP 443`) and blocked from reaching the entire internal `10.50.0.0/16` corporate block, EXCEPT DNS (`UDP 53`) to internal resolver `10.50.1.53` must be PERMITTED, AND all public Internet HTTPS/HTTP traffic must be PERMITTED. Simultaneously lock `line vty 0 15` to SSHv2 strictly from Admin subnet `10.99.99.0/28`.',
      stimulus: 'ACL engineering tests three exact skills simultaneously: ordering specific `permit` exceptions BEFORE broad `deny` summaries, computing exact wildcard masks (`255 - mask`), and applying `ip access-group in` near the source vs `access-class in` on VTY lines.',
      taskParts: [
        'Part A (Wildcard Calculations): Compute exact wildcard masks for Guest `/26` (`0.0.0.63`), Corporate `/16` (`0.0.255.255`), Admin `/28` (`0.0.0.15`), and single hosts (`host`).',
        'Part B (Top-Down Extended Named ACL `GUEST_RESTRICT`): Write ordered ACEs (`10, 20, 30, 40`) ensuring DNS to `10.50.1.53` works before `10.50.0.0/16` is denied, followed by explicit Internet permit, and bind it to the optimal interface/direction.',
        'Part C (VTY Hardening `MGMT_SSH`): Write the Standard ACL for `10.99.99.0/28` and apply it with SSH-only transport under `line vty 0 15`.',
      ],
      planningFrame: [
        { label: 'Wildcard Math Check', guidance: '`/26` (`.192`) -> `0.0.0.63`; `/16` (`255.255.0.0`) -> `0.0.255.255`; `/28` (`.240`) -> `0.0.0.15`; single server -> `host 10.50.1.53` (`0.0.0.0`).' },
        { label: 'Specific-Before-General ACE Order', guidance: 'Seq 10: `permit udp 192.168.80.0 0.0.0.63 host 10.50.1.53 eq 53` -> Seq 20: `deny tcp 192.168.80.0 0.0.0.63 host 10.50.10.25 eq 443` -> Seq 30: `deny ip 192.168.80.0 0.0.0.63 10.50.0.0 0.0.255.255` -> Seq 40: `permit ip 192.168.80.0 0.0.0.63 any`.' },
        { label: 'Source-Closest Placement', guidance: 'Apply `ip access-group GUEST_RESTRICT in` directly under `interface Gi0/0.80` (Extended ACL closest to the Guest source!).' },
        { label: 'VTY `access-class` Lock', guidance: '`ip access-list standard MGMT_SSH` -> `permit 10.99.99.0 0.0.0.15`; under `line vty 0 15`: `transport input ssh`, `login local`, `access-class MGMT_SSH in`.' },
      ],
      successCriteria: [
        'Computes `0.0.0.63` (`/26`), `0.0.255.255` (`/16`), and `0.0.0.15` (`/28`) with zero mask-inversion errors.',
        'Places the specific UDP 53 DNS `permit` ABOVE the `10.50.0.0 0.0.255.255` corporate `deny` so top-down matching does not shadow DNS.',
        'Includes the final `permit ip 192.168.80.0 0.0.0.63 any` so the unseen implicit `deny ip any any` does not block Internet access!',
        'Binds `GUEST_RESTRICT` inbound on `Gi0/0.80` (`ip access-group`) and binds `MGMT_SSH` on VTY (`access-class` + `transport input ssh`).',
      ],
      commonPitfalls: [
        'Putting `deny ip 192.168.80.0 0.0.0.63 10.50.0.0 0.0.255.255` at line 10, which silently kills DNS to `10.50.1.53` on line 20!',
        'Forgetting the trailing `permit ip ... any` line so the implicit `deny any` drops 100% of Guest Internet traffic.',
        'Typing `ip access-group MGMT_SSH in` under `line vty 0 15` instead of `access-class MGMT_SSH in`.',
        'Placing `GUEST_RESTRICT` outbound on the Internet WAN port instead of inbound right on the Guest subinterface.',
      ],
      sampleOutline: [
        '1. `ip access-list extended GUEST_RESTRICT`: `10 permit udp 192.168.80.0 0.0.0.63 host 10.50.1.53 eq 53`, `20 deny tcp 192.168.80.0 0.0.0.63 host 10.50.10.25 eq 443`, `30 deny ip 192.168.80.0 0.0.0.63 10.50.0.0 0.0.255.255`, `40 permit ip 192.168.80.0 0.0.0.63 any`.',
        '2. Bind Extended ACL near source: `interface Gi0/0.80` -> `ip access-group GUEST_RESTRICT in`.',
        '3. VTY SSH Lock: `ip access-list standard MGMT_SSH` -> `permit 10.99.99.0 0.0.0.15`; `line vty 0 15` -> `login local`, `transport input ssh`, `access-class MGMT_SSH in`.',
      ],
      references: chapterReferences(5),
      unscored: true,
      automatedScoring: false,
      scorePrediction: false,
      officialItem: false,
      releaseEligible: false,
      reviewStatus: 'source-reviewed-editorial-pass',
    },
    {
      id: 'ccna-ws-04',
      title: 'REST API JSON Payload & Ansible Playbook Automation Brief',
      taskType: 'Cisco CCNA SDN, REST/JSON & IaC Workshop',
      domainId: 'ccna-automation-programmability',
      topicIds: ['CCNA6.1', 'CCNA6.3', 'CCNA6.4'],
      estimatedMinutes: 20,
      calculatorUse: 'Unscored Northbound REST/JSON syntax validation, HTTP status triage, and Ansible vs Terraform architecture brief',
      prompt: 'Review an enterprise network-automation workflow querying Cisco Catalyst Center Northbound REST APIs (`GET /dna/intent/api/v1/network-device`) and pushing standardized NTP/Syslog settings across 40 IOS-XE switches: (1) repair three syntax bugs in a broken JSON payload, (2) interpret HTTP `200`, `401`, `403`, and `429` API responses, and (3) justify selecting Ansible YAML Playbooks over SSH vs Terraform HCL for switch configuration vs cloud VPC provisioning.',
      stimulus: 'CCNA 200-301 v1.1 tests practical network programmability: spotting subtle JSON syntax errors (single quotes, Python capitalized booleans, trailing commas), diagnosing HTTP authentication/authorization/rate-limit codes, and matching agentless push/declarative IaC tools to operational use cases.',
      taskParts: [
        'Part A (JSON Repair & Path Indexing): Fix all three errors in `{\'hostname\': "SW-CORE-01", "up": True, "vlans": [10, 20, 30,],}` and write the zero-indexed expression selecting `20` from `"vlans"`.',
        'Part B (REST CRUD & Status Code Triage): Map `POST/GET/PUT/DELETE` to CRUD operations and give the exact fix for `401 Unauthorized`, `403 Forbidden`, and `429 Too Many Requests`.',
        'Part C (Ansible vs Terraform vs Puppet Tool Selection): Contrast how Ansible (YAML/SSH) and Terraform (HCL/`tfstate`) operate without switch agents versus Puppet agent-pull manifests.',
      ],
      planningFrame: [
        { label: 'JSON RFC 8259 Repair', guidance: '1) Replace single quotes `\'hostname\'` with double quotes `"hostname"`; 2) change Python `True` to lowercase `true`; 3) remove trailing commas after `30` and `]` -> index `"vlans"[1]` equals `20`.' },
        { label: 'HTTP Response Remediation', guidance: '`200 OK` = valid JSON returned; `401` = refresh expired `X-Auth-Token` via auth endpoint; `403` = upgrade read-only RBAC role; `429` = add exponential backoff/rate throttling.' },
        { label: 'Agentless IaC Split', guidance: 'Use Ansible (agentless YAML push over SSH/NETCONF) for day-2 IOS-XE NTP/Syslog/VLAN compliance; use Terraform (declarative HCL + `tfstate`) for cloud/API infrastructure lifecycle.' },
        { label: 'Northbound vs Southbound Check', guidance: 'Confirm script -> Catalyst Center `/dna/intent/api/v1/...` is a Northbound REST call, whereas Catalyst Center -> IOS-XE switches over NETCONF/SSH is Southbound.' },
      ],
      successCriteria: [
        'Produces 100% valid RFC 8259 JSON (`{"hostname": "SW-CORE-01", "up": true, "vlans": [10, 20, 30]}`) and identifies zero-based index `vlans[1] = 20`.',
        'Cleanly separates `401` (invalid/expired token) from `403` (insufficient RBAC role) and `429` (API rate-limiting).',
        'Matches Ansible to agentless YAML push over SSH and Terraform to agentless declarative HCL with state tracking.',
        'Correctly classifies Catalyst Center intent endpoints as Northbound REST APIs.',
      ],
      commonPitfalls: [
        'Leaving capitalized `True` or `None` from Python dictionaries inside raw HTTP JSON request bodies.',
        'Counting JSON array indices starting at `1` instead of `0` (`vlans[1]` is the second item `20`, not `10`).',
        'Regenerating API tokens repeatedly for a `403 Forbidden` error when the user RBAC role itself lacks write permissions.',
        'Claiming Cisco IOS switches must install a Ruby client daemon in order to be automated by Ansible.',
      ],
      sampleOutline: [
        '1. Repaired JSON: `{"hostname": "SW-CORE-01", "up": true, "vlans": [10, 20, 30]}`; zero-based `payload["vlans"][1]` returns `20`.',
        '2. REST Triage: `POST`=Create, `GET`=Read (`200`), `PUT`=Replace, `DELETE`=Remove; fix `401` by re-authenticating `X-Auth-Token`, `403` by granting admin RBAC, `429` by throttling request rate.',
        '3. IaC Architecture: Ansible pushes idempotent YAML Playbooks agentlessly over SSH (`TCP 22`) to 40 IOS-XE switches; Terraform manages declarative HCL cloud/API resources via `tfstate`.',
      ],
      references: chapterReferences(6),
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
    ['Spine-Leaf Data Center vs 3-Tier Campus Architecture', 'Three-tier campus networks separate Access (PoE/edge), Distribution (L3 policy/routing), and Core (fast transport). Data-center Spine-Leaf wires every Leaf switch directly to every Spine switch (zero Spine-to-Spine or Leaf-to-Leaf links) for predictable equal-hop east-west latency.', 1],
    ['PoE Standards (802.3af/at/bt) & `show interfaces` Error Cues', 'IEEE PoE budgets at the switch port: 802.3af (PoE) = 15.4 W, 802.3at (PoE+) = 30 W, 802.3bt (UPoE/4PPoE) = 60-90 W. On `show interfaces`, rising late collisions and runts indicate a half/full-duplex mismatch; CRC/giants point to faulty cabling or EMI.', 1],
    ['IPv4 VLSM Subnetting & RFC 1918 Private Blocks', 'Usable IPv4 hosts = `2^(32 - prefix) - 2` (`/26` = 62, `/27` = 30, `/28` = 14, `/29` = 6, `/30` = 2). RFC 1918 private blocks are `10.0.0.0/8`, `172.16.0.0/12` (`172.16.0.0`–`172.31.255.255`), and `192.168.0.0/16`.', 1],
    ['IPv6 Address Prefixes, SLAAC & Modified EUI-64', 'IPv6 prefixes: Global Unicast `2000::/3`, Unique Local `fc00::/7` (`fd00::/8`), Link-Local `fe80::/10`, Multicast `ff00::/8` (no broadcast). Modified EUI-64 splits the 48-bit MAC, inserts `FFFE` in the middle, and flips the 7th U/L bit.', 1],
    ['802.1Q Trunks, Native VLAN, DTP & `allowed vlan add`', '802.1Q tags VLANs with a 4-byte header except on the untagged Native VLAN (match on both ends!). DTP `auto`+`auto` stays Access; disable DTP via `switchport nonegotiate`. Always use `switchport trunk allowed vlan add <id>` to avoid wiping active VLANs!', 2],
    ['EtherChannel Negotiation (LACP vs PAgP vs On)', 'IEEE 802.3ad LACP bundles `active`+`active` or `active`+`passive` (`passive`+`passive` fails). Cisco PAgP bundles `desirable`+`desirable` or `desirable`+`auto` (`auto`+`auto` fails). Static `on` pairs strictly with `on`. `(SU)` = L2 Up, `(RU)` = L3 Up.', 2],
    ['Rapid PVST+ (802.1w) Root Election, Costs & PortFast/BPDU Guard', 'Lowest Bridge ID (`Priority + VLAN + MAC`, default `32768 + VLAN`) wins Root Bridge. IEEE path costs: 10M=100, 100M=19, 1G=4, 10G=2 across Discarding, Learning, and Forwarding states. Pair `PortFast` + `BPDU Guard` strictly on host access ports (`err-disabled` on rogue BPDU).', 2],
    ['Cisco Lightweight AP Modes & CAPWAP Tunnels', 'Lightweight APs join a Cisco WLC over CAPWAP (`UDP 5246` control, `UDP 5247` data). `Local` mode tunnels all traffic to the WLC; `FlexConnect` switches branch VLANs locally if the WAN drops; `Monitor` scans RF full-time without serving clients.', 2],
    ['Longest-Prefix Match vs Administrative Distance (AD)', 'Packet forwarding across `show ip route` ALWAYS follows Longest-Prefix Match first (`/28` beats `/24` regardless of AD!). AD breaks ties ONLY when competing protocols advertise the exact same prefix/mask: Connected=0, Static=1, eBGP=20, EIGRP=90, OSPF=110, IS-IS=115, RIP=120.', 3],
    ['Static, Default (`0.0.0.0/0`, `::/0`) & Floating Static Routes', 'Default routes (`ip route 0.0.0.0 0.0.0.0`, `ipv6 route ::/0` with `ipv6 unicast-routing`) set the Gateway of Last Resort (`S*`). A Floating Static Route sets an AD strictly higher than the primary dynamic protocol (e.g., `130` > OSPF `110`) to stay hidden until failover.', 3],
    ['Single-Area OSPFv2 RID, Adjacencies & Reference Cost', 'OSPF RID selects: 1) `router-id`, 2) highest Loopback IP, 3) highest physical Up/Up IP. Neighbors must match Area, Hello/Dead timers, mask, auth, MTU, and stub flags. Cost = `Ref_BW / Int_BW` (raise default 100 Mbps via `auto-cost reference-bandwidth 10000`).', 3],
    ['First Hop Redundancy: HSRP vs VRRP vs GLBP', 'Cisco HSRP elects Active + Standby (`standby preempt` OFF by default; v1 MAC `0000.0c07.acXX` hex). Open IETF VRRP elects Master + Backups (preempt ON by default; MAC `0000.5e00.01XX`). Cisco GLBP load-balances active-active across up to 4 AVFs.', 3],
    ['Static NAT, Dynamic NAT & PAT (`overload`)', 'Inside Local = private RFC 1918 LAN IP; Inside Global = public ISP IP; Outside Local/Global = remote server IP. Static NAT maps 1:1 inbound; PAT appends `overload` to multiplex thousands of Inside Local hosts onto one Inside Global IP via TCP/UDP ports.', 4],
    ['NTP Stratum Hierarchy, DNS & DHCP `ip helper-address`', 'NTP (`UDP 123`) runs Stratum 0 (atomic clock) -> 1 (primary server) -> 15 (`16` = unsynced). DHCP DORA runs over `UDP 67/68`; place `ip helper-address <server-ip>` on the client-facing router LAN interface to relay DHCP broadcasts as unicasts.', 4],
    ['SNMPv3, Syslog Severities `0–7` & Voice QoS (`DSCP EF` + LLQ)', 'SNMPv3 (`authPriv`, UDP 161/162) encrypts polling/traps. Syslog (`UDP 514`) runs `0` Emergencies to `7` Debugging (`logging trap 4` sends `0–4`). VoIP requires `<= 150 ms` delay / `<= 30 ms` jitter using `DSCP EF (46)` / `CoS 5` and policed strict-priority LLQ.', 4],
    ['Cisco IOS SSHv2 Configuration vs Telnet & TFTP vs FTP', 'Enable IOS SSHv2 (`TCP 22`): set `hostname` + `ip domain-name`, `crypto key generate rsa modulus 2048`, `username ... secret`, `ip ssh version 2`, and VTY `login local` + `transport input ssh`. TFTP (`UDP 69`) is unauthenticated; FTP (`TCP 20/21`) or SCP (`TCP 22`) authenticates.', 4],
    ['AAA: TACACS+ (`TCP 49`) vs RADIUS (`UDP 1812/1813`)', 'TACACS+ (`TCP 49`) encrypts the entire AAA packet and separates Authentication from granular per-command IOS CLI Authorization. RADIUS (`UDP 1812/1813`) encrypts only the password and merges AuthN + AuthZ for 802.1X wireless/VPN user access.', 5],
    ['Standard vs Extended IOS ACL Placement & Wildcard Masks', 'Extended ACLs (`100–199`, L3/L4 src+dst+ports) go closest to SOURCE; Standard ACLs (`1–99`, src IP only) go closest to DESTINATION. Wildcard = `255.255.255.255 - Mask` (`/26` -> `0.0.0.63`). Every ACL ends with an implicit `deny ip any any`.', 5],
    ['Port Security (`Shutdown`/`Restrict`/`Protect`), Snooping & DAI', 'Port Security: `Shutdown` err-disables; `Restrict` stays UP, drops + logs/counts; `Protect` stays UP and drops silently. DHCP Snooping trusts uplinks ONLY and builds the MAC-IP-VLAN-Port table used by Dynamic ARP Inspection (DAI) on untrusted access ports.', 5],
    ['Site-to-Site IPsec vs Remote-Access TLS VPN & WPA3-SAE', 'Site-to-Site IPsec tunnels gateways transparently (`UDP 500/4500` IKE + `IP 50` ESP); Remote-Access VPN connects roaming AnyConnect endpoints over TLS (`TCP 443`). WPA3-Personal uses SAE + mandatory 802.11w PMF; WPA3-Enterprise uses 802.1X + RADIUS.', 5],
    ['SDN Control/Data Planes & Northbound vs Southbound APIs', 'Hardware ASICs execute the Data Plane; OSPF/STP build tables in the Control Plane; SSH/SNMP run in the Management Plane. SDN Northbound APIs (`REST/JSON`) face apps/scripts upward; Southbound APIs (`NETCONF`, `RESTCONF`, `OpenFlow`) program switches downward.', 6],
    ['Cisco Catalyst Center IBN & SD-Access Overlay Triad', 'Cisco Catalyst Center delivers Intent-Based Networking (Translation, Activation, Assurance) and PnP onboarding. Over a routed L3 IS-IS/OSPF Underlay, the SD-Access Overlay pairs **LISP** (Control), **VXLAN** (Data encapsulation), and **TrustSec SGTs** (Policy).', 6],
    ['REST HTTP CRUD Verbs, `401` vs `403` & Strict JSON Rules', 'REST CRUD: `POST`=Create (`201`), `GET`=Read (`200`), `PUT/PATCH`=Update, `DELETE`=Delete. `401 Unauthorized` = missing/bad auth token; `403 Forbidden` = authenticated role lacks permission; `429` = rate limit. JSON mandates double-quoted `"keys"`, `true`/`false`/`null`, `{}`/`[]`.', 6],
    ['Ansible vs Terraform vs Puppet/Chef & CCNA v1.1 AI Ops', 'Ansible is agentless push (YAML Playbooks over SSH/NETCONF); Terraform (v1.1) is agentless declarative (HCL + `tfstate`); Puppet (Manifests) & Chef (Recipes) are agent-based pull. Predictive AI forecasts telemetry anomalies; Generative AI assists troubleshooting/configs.', 6],
  ];

  return specs.map(([front, back, chNum], idx) => {
    const ch = chapters[chNum - 1];
    return {
      id: `ccna-fc-${String(idx + 1).padStart(2, '0')}`,
      front,
      back,
      domainId: ch.domainId,
      domain: ch.domain,
      chapterId: ch.id,
      references: chapterReferences(chNum),
      reviewStatus: 'source-reviewed-editorial-pass',
      releaseEligible: false,
    };
  });
}

function buildMemoryAids(chapters) {
  const specs = [
    {
      title: 'Domain 1 Anchor: 1-6-11 Wi-Fi, 15.4/30/60-90W PoE & EUI-64 FFFE+Bit7',
      mnemonic: '1-6-11 / FFFE-7',
      content: '2.4 GHz non-overlapping = 1, 6, 11. PoE: af=15.4W, at=30W, bt=60/90W. EUI-64 = insert FFFE in middle of MAC + flip 7th bit (`00`->`02`). Spine-Leaf = every Leaf to every Spine (zero Spine-Spine).',
      tags: ['spine-leaf', 'poe', 'eui-64', 'wifi-channels'],
    },
    {
      title: 'Domain 2 Anchor: LACP Active/Passive, 100-19-4-2 STP & Trunk `add`',
      mnemonic: 'ACTIVE-ADD / 19-4-2',
      content: 'LACP = Active + Active/Passive; PAgP = Desirable + Desirable/Auto; DTP Auto+Auto = Access. STP lowest BID wins Root; costs 10M=100, 100M=19, 1G=4, 10G=2. Always type `switchport trunk allowed vlan ADD <id>`!',
      tags: ['etherchannel', 'rapid-pvst', '802.1q', 'flexconnect'],
    },
    {
      title: 'Domain 3 Anchor: Longest-Mask First & 0-1-20-90-110-120 AD Ladder',
      mnemonic: 'MASK-FIRST / 0-1-20-90-110-120',
      content: 'Packet forwarding ALWAYS picks Longest-Prefix Match (`/28` > `/24`) BEFORE AD! RIB tiebreaker ADs: Connected=0, Static=1, eBGP=20, EIGRP=90, OSPF=110, IS-IS=115, RIP=120. Floating static AD > dynamic AD.',
      tags: ['longest-prefix', 'admin-distance', 'ospf', 'hsrp'],
    },
    {
      title: 'Domain 4 Anchor: E-A-C-E-W-N-I-D Syslog 0–7 & EF-46 Voice LLQ',
      mnemonic: 'EACEWNID / EF-46',
      content: 'Syslog 0-7: Every(0) Awesome(1) Cisco(2) Engineer(3) Will(4) Need(5) Ice-cream(6) Daily(7)—`logging trap 4` sends 0–4! VoIP = DSCP EF (46) + LLQ (<=150ms delay, <=30ms jitter). Put `ip helper-address` on LAN gateway.',
      tags: ['syslog', 'qos-dscp', 'nat-pat', 'dhcp-helper'],
    },
    {
      title: 'Domain 5 Anchor: Extended=Source, Standard=Dest & S-R-P Port Security',
      mnemonic: 'EXT-SRC / STD-DST / S-R-P',
      content: 'Extended ACL (`100-199`) near SOURCE; Standard ACL (`1-99`) near DEST; Wildcard = `255 - mask`. Port Security: Shutdown (err-disabled), Restrict (drops + logs/counts), Protect (drops silently). Snooping trusts uplinks ONLY -> feeds DAI.',
      tags: ['ios-acl', 'wildcard', 'port-security', 'dai-snooping'],
    },
    {
      title: 'Domain 6 Anchor: LISP-VXLAN-SGT Overlay & Ansible-YAML vs Terraform-HCL',
      mnemonic: 'L-V-S / YAML-HCL',
      content: 'SD-Access Overlay: LISP=Control, VXLAN=Data, SGT=Policy. Northbound=REST/JSON (`401` AuthN vs `403` AuthZ); Southbound=NETCONF/OpenFlow. Ansible=Agentless YAML Push (SSH); Terraform=Declarative HCL+State; Puppet/Chef=Agent Pull.',
      tags: ['sd-access', 'rest-json', 'ansible', 'terraform'],
    },
  ];

  return specs.map((spec, idx) => {
    const dom = CCNA_DOMAINS[idx];
    const chapter = chapters[idx];
    return {
      id: `ccna-aid-${String(idx + 1).padStart(2, '0')}`,
      chapterId: chapter.id,
      domainId: dom.id,
      domain: dom.shortLabel,
      title: spec.title,
      mnemonic: spec.mnemonic,
      content: spec.content,
      tags: spec.tags,
      references: chapterReferences(dom.number),
      reviewStatus: 'source-reviewed-editorial-pass',
      releaseEligible: false,
    };
  });
}

function buildRoutingAndStudyPlans(chapters, items, flashcards, memoryAids, quickReference, diagrams, playbooks) {
  const topicDiagnosticRoutes = [];
  chapters.forEach((chapter, chIdx) => {
    const dom = CCNA_DOMAINS[chIdx];
    chapter.sections.forEach((section, secIdx) => {
      const secItems = items.filter((item) => item.learningSectionId === section.id);
      const topicLabel = dom.topics[secIdx];
      const topicId = topicLabel.split(' ')[0];
      topicDiagnosticRoutes.push({
        id: `ccna-route-${topicId.toLowerCase().replace('.', '-')}`,
        topicId,
        domainId: dom.id,
        chapterId: chapter.id,
        sectionId: section.id,
        title: `${topicId}: ${section.heading}`,
        itemIds: secItems.map((it) => it.id),
        flashcardId: flashcards[chIdx * 4 + secIdx]?.id || '',
        memoryAidId: memoryAids[chIdx]?.id || '',
        quickReferenceId: quickReference[chIdx]?.id || '',
        diagramId: diagrams[chIdx]?.id || '',
        playbookId: playbooks[Math.min(playbooks.length - 1, chIdx)]?.id || '',
        unscored: true,
        releaseEligible: false,
        reviewStatus: 'source-reviewed-editorial-pass',
      });
    });
  });

  const studySessionPlans = [
    ...CCNA_DOMAINS.map((dom, idx) => {
      const chId = chapters[idx].id;
      const chItems = items.filter((it) => (it.chapterIds || []).includes(chId)).slice(0, 15).map((it) => it.id);
      return {
        id: `ccna-session-${String(idx + 1).padStart(2, '0')}`,
        title: `Domain ${dom.number} Focus Session: ${dom.shortLabel}`,
        sessionType: 'CCNA domain mastery block',
        durationMinutes: 45,
        domainId: dom.id,
        purpose: `Master ${dom.label} across 4 structured IOS/networking lessons, active recall flashcards, inline checks, and ${chItems.length} CCNA-aligned scenarios.`,
        itemIds: chItems,
        steps: [
          { order: 1, id: 'lesson', label: 'Study domain lessons', durationMinutes: 14, action: `Read all four sections of "${dom.label}" and verify CLI/protocol tables.` },
          { order: 2, id: 'retrieval', label: 'Active flashcard recall', durationMinutes: 6, action: 'Recall all 4 domain flashcards aloud before checking the detailed backs.' },
          { order: 3, id: 'checks', label: 'Inline knowledge checks', durationMinutes: 7, action: 'Complete all 4 domain knowledge checks and audit every rationale.' },
          { order: 4, id: 'drill', label: 'Targeted CCNA item bank', durationMinutes: 18, action: `Complete ${chItems.length} linked ${dom.shortLabel} items.` },
        ],
        unscored: true,
        releaseEligible: false,
      };
    }),
    {
      id: 'ccna-session-07',
      title: 'IPv4 VLSM, IPv6 EUI-64/SLAAC & Wildcard Mask Speed Lab',
      sessionType: 'Quantitative addressing lab',
      durationMinutes: 40,
      domainId: 'ccna-network-fundamentals',
      purpose: 'Build fast error-free fluency across IPv4 VLSM host blocks, IPv6 prefix/EUI-64 conversions, and Cisco ACL wildcard masks.',
      itemIds: items.filter((it) => ['CCNA1.3', 'CCNA3.1', 'CCNA5.2'].includes(it.topicIds[0])).slice(0, 20).map((it) => it.id),
      steps: [
        { order: 1, id: 'qr', label: 'Subnet & wildcard review', durationMinutes: 10, action: 'Review Quick References 1 and 5 covering prefix block sizes, EUI-64, and `255 - mask` wildcards.' },
        { order: 2, id: 'drill', label: '20-item subnetting & ACL drill', durationMinutes: 30, action: 'Solve 20 verified VLSM, IPv6, and wildcard-mask scenarios.' },
      ],
      unscored: true,
      releaseEligible: false,
    },
    {
      id: 'ccna-session-08',
      title: 'Catalyst Switching: 802.1Q Trunks, LACP EtherChannel & Rapid PVST+ Lab',
      sessionType: 'Layer 2 CLI workshop block',
      durationMinutes: 45,
      domainId: 'ccna-network-access',
      purpose: 'Integrate VLAN trunks, DTP/CDP/LLDP, LACP/PAgP Port-channels, and Rapid PVST+ Root/PortFast/BPDU Guard.',
      itemIds: items.filter((it) => ['CCNA2.1', 'CCNA2.2', 'CCNA2.3'].includes(it.topicIds[0])).slice(0, 20).map((it) => it.id),
      steps: [
        { order: 1, id: 'ws', label: 'Switch Config Audit Workshop', durationMinutes: 15, action: 'Complete Workshop 1 auditing 802.1Q native VLANs, LACP, and Rapid PVST+.' },
        { order: 2, id: 'drill', label: '20-item switching sprint', durationMinutes: 30, action: 'Solve 20 Catalyst switching and spanning-tree items.' },
      ],
      unscored: true,
      releaseEligible: false,
    },
    {
      id: 'ccna-session-09',
      title: 'IOS Routing Table, OSPFv2 Adjacencies, Floating Static & HSRP Lab',
      sessionType: 'Layer 3 routing mastery',
      durationMinutes: 45,
      domainId: 'ccna-ip-connectivity',
      purpose: 'Synthesize longest-prefix match, AD tie-breakers, floating static failover, single-area OSPFv2 cost/RID/DR, and HSRP/VRRP/GLBP.',
      itemIds: items.filter((it) => ['CCNA3.1', 'CCNA3.2', 'CCNA3.3', 'CCNA3.4'].includes(it.topicIds[0])).slice(0, 25).map((it) => it.id),
      steps: [
        { order: 1, id: 'ws', label: 'OSPFv2 & Floating Static Workshop', durationMinutes: 15, action: 'Complete Workshop 2 configuring Area 0 reference bandwidth and LTE floating backup.' },
        { order: 2, id: 'drill', label: '25-item IP Connectivity sprint', durationMinutes: 30, action: 'Solve 25 RIB parsing, OSPF, static, and FHRP scenarios.' },
      ],
      unscored: true,
      releaseEligible: false,
    },
    {
      id: 'ccna-session-10',
      title: 'NAT/PAT, DHCP Helper, QoS DSCP & Layer 2/ACL Security Sprint',
      sessionType: 'IP Services & Security lab',
      durationMinutes: 45,
      domainId: 'ccna-security-fundamentals',
      purpose: 'Combine Inside Global PAT, `ip helper-address`, Syslog/QoS EF, TACACS+/RADIUS, Extended Named ACLs, Port Security, Snooping/DAI, and WPA3.',
      itemIds: items.filter((it) => ['CCNA4.1', 'CCNA4.2', 'CCNA4.3', 'CCNA5.2', 'CCNA5.3', 'CCNA5.4'].includes(it.topicIds[0])).slice(0, 25).map((it) => it.id),
      steps: [
        { order: 1, id: 'ws', label: 'Extended Named ACL Workshop', durationMinutes: 15, action: 'Complete Workshop 3 ordering DNS permit before corporate deny and locking VTY SSH.' },
        { order: 2, id: 'drill', label: '25-item services & security drill', durationMinutes: 30, action: 'Solve 25 NAT, DHCP, QoS, ACL, and Layer 2 security items.' },
      ],
      unscored: true,
      releaseEligible: false,
    },
    {
      id: 'ccna-session-11',
      title: 'SDN, Catalyst Center SD-Access, REST/JSON & Ansible/Terraform v1.1 Sprint',
      sessionType: 'Automation & AI NetOps lab',
      durationMinutes: 40,
      domainId: 'ccna-automation-programmability',
      purpose: 'Master Northbound/Southbound APIs, LISP/VXLAN/SGT, HTTP status codes, JSON syntax, Ansible/Terraform/Puppet/Chef, and v1.1 AI Ops.',
      itemIds: items.filter((it) => ['CCNA6.1', 'CCNA6.2', 'CCNA6.3', 'CCNA6.4'].includes(it.topicIds[0])).slice(0, 20).map((it) => it.id),
      steps: [
        { order: 1, id: 'ws', label: 'REST JSON & Ansible Workshop', durationMinutes: 15, action: 'Complete Workshop 4 repairing JSON payloads and contrasting Ansible vs Terraform.' },
        { order: 2, id: 'drill', label: '20-item automation sprint', durationMinutes: 25, action: 'Solve 20 SDN, SD-Access, REST/JSON, and IaC items.' },
      ],
      unscored: true,
      releaseEligible: false,
    },
    {
      id: 'ccna-session-12',
      title: 'Full CCNA Six-Domain Stamina Rehearsal (50 Mixed Items)',
      sessionType: 'Cross-domain certification rehearsal',
      durationMinutes: 60,
      domainId: 'ccna-ip-connectivity',
      purpose: 'Rehearse timed accuracy across all 6 official Cisco CCNA 200-301 v1.1 domains and all 24 blueprint topics.',
      itemIds: items.filter((_, i) => i % 6 === 0).slice(0, 50).map((it) => it.id),
      steps: [
        { order: 1, id: 'mixed', label: '50-item mixed CCNA block', durationMinutes: 48, action: 'Complete 50 mixed items spanning Network Fundamentals through Automation.' },
        { order: 2, id: 'debrief', label: 'Misconception playbook audit', durationMinutes: 12, action: 'Map any missed items to Playbooks 1–6 and verify CLI/math rules.' },
      ],
      unscored: true,
      releaseEligible: false,
    },
  ];

  const spacedReviewPlans = CCNA_DOMAINS.map((dom, idx) => ({
    id: `ccna-spaced-${String(idx + 1).padStart(2, '0')}`,
    domainId: dom.id,
    title: `${dom.shortLabel} Spaced Retrieval Schedule`,
    diagnosticRouteId: topicDiagnosticRoutes[idx * 4]?.id || '',
    intervals: [
      { step: 1, hoursAfterInitial: 0, label: 'Day 0: Domain lessons + 5-item diagnostic bank' },
      { step: 2, hoursAfterInitial: 24, label: 'Day 1: Domain flashcards + targeted IOS CLI retry' },
      { step: 3, hoursAfterInitial: 72, label: 'Day 3: CLI/Topology workshop + subnet/ACL math drill' },
      { step: 4, hoursAfterInitial: 168, label: 'Day 7: Quick-reference formulas + mixed timed check' },
    ],
    unscored: true,
    releaseEligible: false,
  }));

  const unitReviewRoutes = CCNA_DOMAINS.map((dom, idx) => {
    const chId = chapters[idx].id;
    const chItemIds = items.filter((i) => (i.chapterIds || []).includes(chId)).map((i) => i.id);
    return {
      id: `ccna-unit-route-${String(idx + 1).padStart(2, '0')}`,
      unitNumber: dom.number,
      domainId: dom.id,
      chapterId: chId,
      title: `Domain ${dom.number} Consolidation: ${dom.shortLabel}`,
      purpose: `Consolidate "${dom.label}" across 4 IOS/networking lessons, 4 inline knowledge checks, and ${chItemIds.length} linked practice items.`,
      itemIds: chItemIds,
      unscored: true,
      releaseEligible: false,
    };
  });

  const foundationalIds = items.filter((i) => i.difficulty === 'foundational').slice(0, 60).map((i) => i.id);
  const moderateIds = items.filter((i) => i.difficulty === 'moderate').slice(0, 60).map((i) => i.id);
  const challengingIds = items.filter((i) => i.difficulty === 'challenging').slice(0, 60).map((i) => i.id);

  const reviewLadders = [
    {
      id: 'ccna-ladder-foundation',
      stage: 'foundation',
      title: 'Ladder 1: Topologies, PoE/Fiber, 802.1Q VLANs, AD Values & Core Ports',
      description: 'Establish instant recall on Spine-Leaf, PoE budgets, IPv4/IPv6 prefixes, VLAN trunks, default ADs, Syslog/NTP, and SDN planes.',
      itemIds: foundationalIds.length >= 20 ? foundationalIds : items.slice(0, 60).map((i) => i.id),
      unscored: true,
      releaseEligible: false,
    },
    {
      id: 'ccna-ladder-depth',
      stage: 'depth',
      title: 'Ladder 2: VLSM, LACP/Rapid PVST+, OSPFv2 Cost, PAT/Helper & Wildcard ACLs',
      description: 'Connect VLSM/EUI-64 math, EtherChannel/RSTP root election, OSPF adjacencies/FHRP, NAT overload, Layer 2 snooping/DAI, and REST/JSON.',
      itemIds: moderateIds.length >= 20 ? moderateIds : items.slice(60, 120).map((i) => i.id),
      unscored: true,
      releaseEligible: false,
    },
    {
      id: 'ccna-ladder-transfer',
      stage: 'transfer',
      title: 'Ladder 3: Multi-Hop IOS RIB Troubleshooting, Extended ACL Ordering & SD-Access/IaC',
      description: 'Solve multi-cue Cisco IOS CLI diagnostics combining longest-prefix vs AD, OSPF EXSTART/timer faults, ordered named ACLs, and Ansible/Terraform workflows.',
      itemIds: challengingIds.length >= 20 ? challengingIds : items.slice(-60).map((i) => i.id),
      unscored: true,
      releaseEligible: false,
    },
  ];

  // 3 balanced timed practice forms (100 items each covering all 6 CCNA domains = 300 total)
  const practiceForms = [0, 1, 2].map((formIdx) => {
    const formItems = [];
    for (let i = formIdx; i < items.length; i += 3) formItems.push(items[i].id);
    return {
      id: `ccna-form-${formIdx + 1}`,
      title: `Cisco CCNA 200-301 v1.1 Independent Practice Form ${formIdx + 1}`,
      description: `Unofficial ${formItems.length}-question balanced sampler spanning all 6 Cisco CCNA 200-301 v1.1 domains for timed pacing practice only; does not predict official Cisco scaled exam scores.`,
      estimatedMinutes: 100,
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
  buildCcnaWorkshops,
  buildFlashcards,
  buildMemoryAids,
  buildRoutingAndStudyPlans,
};
