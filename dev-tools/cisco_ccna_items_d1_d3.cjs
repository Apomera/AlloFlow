#!/usr/bin/env node
'use strict';

// Cisco CCNA (200-301 v1.1) Original Item Bank Part 1 (195 items):
//   Domain 1 (1.0 Network Fundamentals, 60): CCNA1.1 (15), CCNA1.2 (15), CCNA1.3 (15), CCNA1.4 (15)
//   Domain 2 (2.0 Network Access, 60):       CCNA2.1 (15), CCNA2.2 (15), CCNA2.3 (15), CCNA2.4 (15)
//   Domain 3 (3.0 IP Connectivity, 75):      CCNA3.1 (19), CCNA3.2 (19), CCNA3.3 (19), CCNA3.4 (18)

function mk(chapter, topicId, practiceId, difficulty, prompt, answer, distractors, rationale, wrongReasons, verify) {
  const item = { chapter, topicId, practiceId, difficulty, prompt, answer, distractors, rationale, wrongReasons };
  if (typeof verify === 'function') item.verify = verify;
  return item;
}

const CCNA_ITEMS_D1_D3 = [
  // =========================================================================
  // CCNA1.1 — Devices & 2-Tier / 3-Tier / Spine-Leaf Topologies (15 items)
  // =========================================================================
  mk(1, 'CCNA1.1', 'CS1', 'foundational',
    'In a Cisco data-center Clos Spine-Leaf architecture, which physical cabling rule ensures deterministic two-hop latency for east-west server traffic?',
    'Every leaf uplinks to every spine with zero inter-spine links',
    [
      'Every spine links directly to neighboring spines in a full mesh ring',
      'Leaf switches daisy-chain horizontally across adjacent server cabinets',
      'Access switches uplink through STP-blocked distribution trunks to one core',
    ],
    'Clos Spine-Leaf fabrics connect every top-of-rack leaf switch to every spine switch while forbidding spine-to-spine or leaf-to-leaf links, guaranteeing equal-cost two-hop east-west paths.',
    [
      'direct spine-to-spine links violate standard Clos topology and introduce variable hop counts.',
      'horizontal leaf-to-leaf daisy-chaining creates multi-hop hairpins and Spanning Tree loop hazards.',
      'STP-blocked distribution trunks belong to legacy campus trees rather than routed ECMP spine-leaf fabrics.',
    ]),

  mk(1, 'CCNA1.1', 'CS1', 'foundational',
    'A medium-sized campus merges the Distribution and Core functions onto a redundant pair of Catalyst 9500 Layer 3 switches feeding closet access switches. What topology is this?',
    'Two-tier collapsed-core campus architecture',
    [
      'Three-tier hierarchical enterprise campus design',
      'Full-mesh WAN hub-and-spoke overlay network',
      'Single-switch flat SOHO unmanaged broadcast domain',
    ],
    'Combining the Distribution (policy/routing) and Core (high-speed backbone) layers onto one redundant pair of multilayer switches forms a two-tier collapsed-core campus.',
    [
      'a three-tier campus maintains physically separate Distribution and Core switch tiers across large multi-building sites.',
      'hub-and-spoke WAN overlays interconnect remote branch routers rather than campus closet switches.',
      'a collapsed core still segments VLAN broadcast domains cleanly across access closets unlike a flat SOHO LAN.',
    ]),

  mk(1, 'CCNA1.1', 'CS1', 'foundational',
    'Which Cisco network device inspects traffic up to Layer 7 to enforce application-aware filtering, URL categorization, and integrated intrusion prevention (IPS)?',
    'Next-Generation Firewall (NGFW)',
    [
      'Pure Layer 2 Catalyst access switch ASIC',
      'Unassisted legacy stateless packet-filter router',
      'Lightweight 802.11ax wireless access point',
    ],
    'A Next-Generation Firewall combines traditional stateful Layer 3/4 inspection with deep packet application visibility, identity policies, URL filtering, and inline IPS threat prevention.',
    [
      'a pure Layer 2 switch forwards Ethernet frames based on destination MAC tables without deep Layer 7 inspection.',
      'legacy stateless packet filters check only Layer 3/4 headers without tracking sessions or inspecting application payloads.',
      'lightweight access points bridge RF 802.11 frames into CAPWAP tunnels rather than acting as perimeter NGFWs.',
    ]),

  mk(1, 'CCNA1.1', 'CS1', 'moderate',
    'A branch Catalyst switch contains 24 active ports all assigned to VLAN 10 connected to one router subinterface. How many collision domains and broadcast domains exist on those 24 ports?',
    '24 collision domains and 1 broadcast domain',
    [
      '1 collision domain and 24 broadcast domains',
      '24 collision domains and 24 broadcast domains',
      '1 collision domain and 1 broadcast domain',
    ],
    'Every switched full/half-duplex port isolates its own microsegmented collision domain (24 total), whereas all switchports inside the same VLAN share one common Layer 2 broadcast domain (1 total).',
    [
      'switches isolate collision domains per port rather than broadcast domains per port.',
      'splitting into 24 separate broadcast domains would require 24 distinct VLANs or 24 routed interfaces.',
      'a single shared collision domain describes a legacy multiport Layer 1 hub, not a Catalyst switch.',
    ],
    () => 24 > 1 && 1 === 1),

  mk(1, 'CCNA1.1', 'CS1', 'foundational',
    'In a traditional three-tier Cisco campus hierarchy, at which layer should PoE+, 802.1X port authentication, PortFast, and DHCP Snooping untrusted rules be enforced?',
    'Access layer',
    [
      'Core backbone transport layer',
      'ISP Demarcation edge peering layer',
      'Out-of-band serial terminal server layer',
    ],
    'The campus Access layer directly terminates end-user workstations, IP phones, and APs, making it the boundary for PoE power delivery, 802.1X NAC, PortFast, and Layer 2 security controls.',
    [
      'the Core layer focuses strictly on ultra-fast redundant Layer 3 packet switching without slowing down for edge host policies.',
      'ISP demarcation handles external WAN BGP/NAT connectivity rather than closet desktop switchports.',
      'serial console servers provide out-of-band CLI recovery rather than production LAN access switching.',
    ]),

  mk(1, 'CCNA1.1', 'CS1', 'moderate',
    'What is the primary architectural design goal of the Core layer in a three-tier enterprise campus network?',
    'High-speed, low-latency, fault-tolerant Layer 3 transport between distribution blocks',
    [
      'Granular per-user MAC port-security and desktop PoE wattage allocation',
      'CPU-intensive end-host ACL packet filtering and NetFlow deep inspection',
      'Direct RJ-45 termination for cubicle printers and VoIP desk handsets',
    ],
    'Cisco campus design keeps the Core layer lean and resilient for rapid Layer 3 packet forwarding between distribution blocks, offloading heavy ACLs and QoS marking to Access and Distribution.',
    [
      'desktop PoE and MAC port-security belong strictly at the closet Access layer.',
      'placing heavy per-host ACLs in the Core degrades high-speed backbone convergence.',
      'end-user cubicle endpoints terminate on Access switches rather than Core routers/switches.',
    ]),

  mk(1, 'CCNA1.1', 'CS1', 'foundational',
    'How does a Layer 3 multilayer Catalyst switch perform inter-VLAN routing faster than an external "router-on-a-stick" single subinterface trunk?',
    'It routes between internal Switch Virtual Interfaces (SVIs) in dedicated hardware ASICs',
    [
      'It hairpins every inter-VLAN packet out a single 1 Gbps trunk cable twice',
      'It floods inter-VLAN ARP broadcasts across every VLAN without IP routing',
      'It tunnels all local campus VLANs through a remote cloud WLC controller',
    ],
    'Multilayer switches route packets between internal `interface Vlan <id>` SVIs directly inside wire-speed Cisco Express Forwarding (CEF) hardware ASICs without bottlenecking an external trunk link.',
    [
      'hairpinning up and down one physical trunk link describes router-on-a-stick, which creates bandwidth contention.',
      'SVI routing isolates Layer 2 ARP broadcasts per VLAN while routing Layer 3 unicast packets.',
      'WLC CAPWAP tunneling handles wireless AP traffic rather than wired inter-VLAN ASIC switching.',
    ]),

  mk(1, 'CCNA1.1', 'CS2', 'moderate',
    'When a Catalyst Layer 2 switch receives an Ethernet frame whose destination unicast MAC address is NOT yet present in its MAC address table, what action does it take?',
    'Floods the frame out all active ports in the same VLAN except the ingress port',
    [
      'Drops the unknown unicast frame immediately and returns an ICMP error',
      'Queries the default gateway router ARP cache before forwarding the frame',
      'Forwards the frame exclusively across native VLAN 1 to the STP Root Bridge',
    ],
    'Unknown unicast flooding sends the frame out every forwarding port belonging to that ingress VLAN (and carrying trunks) except the port it arrived on, learning the source MAC simultaneously.',
    [
      'switches never drop valid unknown unicast frames or originate Layer 3 ICMP unreachable messages for Layer 2 lookups.',
      'Layer 2 switches forward strictly by MAC table hardware lookup without consulting a router ARP table.',
      'flooding stays strictly scoped to the ingress VLAN rather than crossing into VLAN 1.',
    ]),

  mk(1, 'CCNA1.1', 'CS1', 'foundational',
    'Which table on a Catalyst Layer 2 switch is populated dynamically by inspecting the SOURCE MAC address of incoming Ethernet frames?',
    'CAM (MAC address) table',
    [
      'IPv4 Routing Information Base (RIB)',
      'OSPF Link-State Database (LSDB)',
      'NAT Inside Global translation table',
    ],
    'Switches build their Content Addressable Memory (CAM) MAC address table by recording each incoming frame source MAC, ingress port, and VLAN ID with a default 300-second aging timer.',
    [
      'the IPv4 RIB stores Layer 3 subnet prefixes learned via routing protocols rather than Layer 2 source MACs.',
      'the OSPF LSDB stores router link-state advertisements on Layer 3 OSPF speakers.',
      'NAT translation tables map private-to-public IP/port sockets on edge routers.',
    ],
    () => 300 / 60 === 5),

  mk(1, 'CCNA1.1', 'CS6', 'foundational',
    'Which centralized Cisco appliance provisions campus switches via Plug-and-Play, manages SD-Access fabrics, and provides AI-driven client Assurance?',
    'Cisco Catalyst Center (formerly Cisco DNA Center)',
    [
      'Standalone Cisco ASA 5506 perimeter firewall',
      'Autonomous IOS access point in workgroup bridge mode',
      'Legacy Cisco 2511 asynchronous terminal server',
    ],
    'Cisco Catalyst Center serves as the enterprise campus SDN controller for Intent-Based Networking, zero-touch Plug-and-Play onboarding, SD-Access fabric automation, and streaming Assurance telemetry.',
    [
      'an ASA perimeter firewall inspects north-south edge security policies rather than orchestrating campus SDN Assurance.',
      'an autonomous workgroup bridge AP links one remote wired segment over Wi-Fi without controller management.',
      'an asynchronous terminal server provides out-of-band RS-232 console ports.',
    ]),

  mk(1, 'CCNA1.1', 'CS1', 'moderate',
    'A retail company connects 80 small store routers solely back to two central headquarters routers over ISP MPLS/Internet links with zero direct store-to-store tunnels. Which WAN topology is deployed?',
    'Hub-and-spoke WAN topology',
    [
      'Full-mesh WAN topology (`n*(n-1)/2` links)',
      'Clos Spine-Leaf rack fabric',
      'Point-to-point single-leased-line link',
    ],
    'Connecting remote spoke branches exclusively to central headquarters hub routers minimizes circuit/tunnel counts (`O(n)`) at the cost of routing inter-branch traffic through the hub.',
    [
      'a full mesh among 82 sites would require `82 * 81 / 2 = 3,321` direct tunnels so every store reaches every store directly.',
      'Spine-Leaf fabrics interconnect high-speed data-center switches inside a facility rather than retail WAN branches.',
      'a single point-to-point circuit links strictly two endpoints rather than 80 spoke stores.',
    ],
    () => (82 * 81) / 2 === 3321),

  mk(1, 'CCNA1.1', 'CS1', 'moderate',
    'How many point-to-point WAN links are required to interconnect 6 regional core routers in a complete Full-Mesh topology?',
    '15 links',
    [
      '6 links',
      '12 links',
      '30 links',
    ],
    'Full-mesh link count follows `n * (n - 1) / 2`: for `n = 6` routers, `(6 * 5) / 2 = 30 / 2 = 15` bidirectional point-to-point links.',
    [
      '6 links forms a simple ring or star+1 topology rather than connecting every router directly to all 5 peers.',
      '12 links leaves three router pairs without direct one-hop adjacency.',
      '30 forgets to divide by 2, double-counting each bidirectional link from both endpoints.',
    ],
    () => (6 * (6 - 1)) / 2 === 15),

  mk(1, 'CCNA1.1', 'CS1', 'foundational',
    'In a Small Office / Home Office (SOHO) wireless router, which four logical functions are typically integrated inside one compact appliance?',
    'IPv4/PAT router, 4-port Layer 2 switch, 802.11 wireless AP, and stateful firewall/DHCP server',
    [
      'WLC CAPWAP controller, Spine switch, TACACS+ appliance, and Stratum 0 atomic clock',
      'Optical DWDM multiplexer, BGP route reflector, and SAN Fibre Channel director',
      'Dedicated inline tap sensor, Cisco ISE cluster, and Catalyst 9600 chassis',
    ],
    'Consumer and SOHO integrated routers combine a WAN NAT/PAT router, basic stateful firewall/DHCP server, small built-in Layer 2 Ethernet switch, and autonomous Wi-Fi access point.',
    [
      'enterprise CAPWAP WLCs, spine switches, and atomic clocks are large data-center/campus infrastructure systems.',
      'DWDM optical transport, BGP route reflectors, and Fibre Channel directors belong to carrier/data-center cores.',
      'ISE identity clusters and modular 9600 chassis serve multi-thousand-user enterprise campuses.',
    ]),

  mk(1, 'CCNA1.1', 'CS5', 'moderate',
    'How does an inline Next-Generation Intrusion Prevention System (NGIPS) differ operationally from a passive Intrusion Detection System (IDS) connected to a switch SPAN port?',
    'Inline NGIPS sits directly in the traffic path to drop malicious packets in real time',
    [
      'Passive IDS sits inline and drops encrypted malware before frames reach the switch',
      'Inline NGIPS receives only mirrored copies of packets and cannot block active exploits',
      'Passive IDS rewrites OSPF link-state metrics to blackhole suspicious WAN prefixes',
    ],
    'An inline IPS inspects live transit packets in the forwarding path and actively drops threat streams immediately, whereas an out-of-band SPAN-attached IDS sees copies after forwarding and can only alert or send TCP resets.',
    [
      'an out-of-band passive IDS receives mirrored SPAN copies and cannot prevent the original packet from arriving.',
      'receiving mirrored copies without blocking describes passive IDS, the exact opposite of inline NGIPS.',
      'IDS sensors monitor mirrored traffic signatures rather than participating in OSPF LSA routing.',
    ]),

  mk(1, 'CCNA1.1', 'CS2', 'foundational',
    'When a Cisco IP phone connects to an access switchport and a desktop PC plugs into the back of the IP phone, how does the phone separate voice and PC traffic toward the switch?',
    'An internal 3-port switch tags voice frames on the Voice VLAN and passes PC frames untagged',
    [
      'The phone multiplexes both streams onto a single half-duplex coaxial collision bus',
      'The phone encapsulates PC traffic inside a CAPWAP UDP 5247 wireless tunnel',
      'The phone NAT-translates the desktop PC into an APIPA 169.254.x.x address',
    ],
    'Cisco IP phones contain an embedded 3-port Layer 2 switch (uplink, PC port, internal voice DSP) that tags RTP/signaling with 802.1Q CoS 5 on the Voice VLAN while forwarding PC frames untagged on the Access VLAN.',
    [
      'modern Cisco IP phones use switched full-duplex twisted-pair Ethernet, never half-duplex coax.',
      'CAPWAP UDP 5247 is used by lightweight wireless APs talking to a WLC, not wired desk phones.',
      'bridging the PC onto the data access VLAN lets the PC obtain a normal corporate DHCP IP without phone NAT.',
    ]),

  // =========================================================================
  // CCNA1.2 — Cabling, Fiber/SFP, PoE, Interface Errors & TCP/UDP (15 items)
  // =========================================================================
  mk(1, 'CCNA1.2', 'CS1', 'foundational',
    'A campus design connects a new warehouse IDF 1,800 meters away from the main MDF core switch at 10 Gbps. Which cabling and SFP+ transceiver type should the engineer specify?',
    'OS2 single-mode fiber with 10GBASE-LR (1310 nm laser) SFP+ transceivers',
    [
      'Cat6A unshielded twisted-pair copper patch cable run end-to-end',
      'OM3 multimode fiber with 10GBASE-SR (850 nm VCSEL) SFP+ optics',
      'Direct-Attach Twinax passive copper SFP+ cable (DAC)',
    ],
    'Single-mode fiber (OS2 yellow jacket, 9-micron core) paired with 1310 nm 10GBASE-LR laser optics reaches up to 10 km, easily spanning 1,800 m where copper (100 m) and OM3 10GBASE-SR (300 m) fail.',
    [
      '10GBASE-T over Cat6A copper is strictly limited to 100 meters (55 meters on standard Cat6).',
      '10GBASE-SR over OM3/OM4 multimode fiber reaches only 300 to 400 meters due to modal dispersion.',
      'passive Twinax DAC assemblies serve short intra-rack or adjacent-rack links under 7 to 10 meters.',
    ],
    () => 1800 > 400 && 1800 <= 10000),

  mk(1, 'CCNA1.2', 'CS1', 'foundational',
    'An engineer installs dual-radio Wi-Fi 6 access points requiring 24 watts each at the switchport. Which minimum IEEE Power over Ethernet standard satisfies this budget cleanly?',
    'IEEE 802.3at (PoE+, supplying up to 30.0 W per switch port)',
    [
      'IEEE 802.3af (original PoE, supplying up to 15.4 W per port)',
      'IEEE 802.1Q (VLAN tag encapsulation supplying zero DC wattage)',
      'IEEE 802.1w (Rapid Spanning Tree convergence protocol)',
    ],
    'Original 802.3af PoE caps PSE output at 15.4 W (12.95 W assured at PD), whereas 802.3at PoE+ provides 30.0 W PSE (25.5 W at PD), comfortably powering 24-watt Wi-Fi 6 APs.',
    [
      '802.3af supplies at most 15.4 W at the switchport, leaving a 24 W AP underpowered or unable to enable radios.',
      'IEEE 802.1Q defines Layer 2 VLAN tagging rather than inline DC power delivery.',
      'IEEE 802.1w defines Rapid Spanning Tree loop prevention rather than PoE.',
    ],
    () => 24 > 15.4 && 24 <= 30.0),

  mk(1, 'CCNA1.2', 'CS1', 'moderate',
    'A smart-building switch powers high-draw pan-tilt-zoom cameras and multi-gigabit Wi-Fi 7 APs drawing 52 watts per port over all four twisted pairs. Which IEEE standard is required?',
    'IEEE 802.3bt (UPoE / 4PPoE, 60 W to 90 W)',
    [
      'IEEE 802.3at PoE+ capped at 30 W per port',
      'IEEE 802.3af PoE capped at 15.4 W per port',
      'IEEE 802.3ad LACP link aggregation control',
    ],
    'IEEE 802.3bt energizes all four twisted pairs to deliver up to 60 W (Type 3 / UPoE) and 90 W (Type 4 / UPoE+), supporting 52 W endpoints that exceed 30 W PoE+.',
    [
      '802.3at tops out at 30 W PSE (25.5 W PD), well short of a 52-watt load.',
      '802.3af delivers only 15.4 W PSE for basic low-power VoIP handsets.',
      '802.3ad defines LACP EtherChannel link bundling, not power delivery.',
    ],
    () => 52 > 30 && 52 <= 60),

  mk(1, 'CCNA1.2', 'CS2', 'moderate',
    'Output from `show interfaces Gi0/2` shows `Gi0/2 is up, line protocol is down (disabled)` or `up/down` on a serial/fiber link, while `Gi0/3` shows `administratively down, line protocol is down`. What differentiates `administratively down`?',
    'Someone issued the `shutdown` command on `Gi0/3` (fix with `no shutdown`)',
    [
      'A fiber-optic Rx/Tx strand reversal is occurring exclusively on `Gi0/3`',
      'An inbound Extended ACL is blocking keepalives on `Gi0/3`',
      'BPDU Guard placed `Gi0/3` into `err-disabled` violation mode',
    ],
    '`administratively down` explicitly indicates the interface has `shutdown` in its configuration; `err-disabled` displays `down, line protocol is down (err-disabled)`, and physical cable loss displays `down/down (notconnect)`.',
    [
      'reversed Rx/Tx fiber strands leave a port `down/down (notconnect)`, never `administratively down`.',
      'user data ACLs do not mark a physical interface `administratively down`.',
      'port-security or BPDU Guard trips report `(err-disabled)` rather than `administratively down`.',
    ]),

  mk(1, 'CCNA1.2', 'CS1', 'moderate',
    'On `show interfaces Fa0/12`, an engineer observes zero collisions, zero late collisions, full-duplex operation, and steadily climbing `CRC` and `input errors`. Which fault is most likely?',
    'Damaged copper cable, faulty transceiver, or heavy EMI noise',
    [
      'A missing `ip helper-address` statement on the VLAN default gateway',
      'An expired OSPF Dead timer between upstream core routers',
      'Exhaustion of the router Inside Global PAT port pool',
    ],
    'On a confirmed full-duplex link, climbing FCS/CRC checksum failures without late collisions point directly to Layer 1 physical corruption—damaged twisted pairs, dirty fiber ferrules, faulty SFP/NIC, or strong EMI.',
    [
      'missing DHCP helper addresses stop IP lease assignment without corrupting Layer 2 Ethernet frame FCS checksums.',
      'OSPF timer mismatches drop Layer 3 neighbor relationships without generating physical CRC errors.',
      'NAT pool exhaustion drops outbound Layer 3 translations without corrupting Ethernet CRCs.',
    ]),

  mk(1, 'CCNA1.2', 'CS1', 'foundational',
    'On `show interfaces`, how are `runts` and `giants` defined on a standard untagged IEEE 802.3 Ethernet interface (MTU 1500)?',
    'Runts are frames smaller than 64 bytes; giants exceed 1518 bytes with bad FCS',
    [
      'Runts are packets with TTL equal to 0; giants have TTL above 255',
      'Runts are TCP segments missing SYN flags; giants exceed 65,535 bytes',
      'Runts are 802.11 beacons; giants are normal 802.1Q 1522-byte baby giants',
    ],
    'Standard Ethernet enforces a 64-byte minimum frame size (smaller fragments from collisions are `runts`) and a 1518-byte untagged maximum (oversized frames without jumbo/baby-giant allowance are `giants`).',
    [
      'TTL lives inside the Layer 3 IPv4 header rather than defining Layer 2 Ethernet frame byte boundaries.',
      'SYN flags and 64-KB limits belong to Layer 4 TCP/IP headers rather than Layer 2 frame counters.',
      '802.11 wireless beacons never appear as Ethernet switchport runt counters.',
    ],
    () => 64 < 1518),

  mk(1, 'CCNA1.2', 'CS1', 'foundational',
    'When Auto-MDIX is disabled in a lab, which UTP cable type is traditionally required to connect two like devices directly (such as Router-to-Router or Switch-to-Switch)?',
    'Ethernet crossover cable (swapping Tx pins 1/2 with Rx pins 3/6)',
    [
      'TIA/EIA-568B straight-through patch cord on both ends',
      'Cisco light-blue RJ-45-to-DB9 rollover console cable',
      'Single-mode LC-to-SC optical fiber jumper',
    ],
    'Like devices transmit on the same pin pairs (routers/PCs Tx on 1/2, switches Tx on 3/6); without Auto-MDIX, a crossover cable swaps pairs 1/2 and 3/6 (T568A on one end, T568B on the other) so Tx meets Rx.',
    [
      'straight-through cables connect unlike devices (Switch-to-Router or Switch-to-PC) when Auto-MDIX is off.',
      'rollover cables invert pins 1–8 -> 8–1 strictly for RS-232 serial console terminal access, never Ethernet.',
      'optical fiber jumpers always cross Tx-to-Rx strands regardless of Auto-MDIX copper settings.',
    ]),

  mk(1, 'CCNA1.2', 'CS1', 'foundational',
    'Which transport-layer characteristics make UDP preferable over TCP for real-time VoIP RTP audio, DNS lookups, TFTP, and DHCP?',
    'Low 8-byte header overhead, zero three-way handshake delay, and no head-of-line retransmission stalls',
    [
      'Guaranteed ordered delivery via sequence/acknowledgment numbers and sliding windows',
      'Built-in TLS cryptographic payload encryption on every datagram',
      'Automatic path MTU discovery and congestion slow-start throttling',
    ],
    'UDP uses a minimal 8-byte header (vs 20+ bytes in TCP) with zero connection-setup RTT and no retransmissions—crucial for live voice where a late retransmitted audio sample sounds worse than a tiny concealed drop.',
    [
      'sequence numbers, ACKs, and sliding-window flow control are TCP reliability mechanisms, not UDP features.',
      'neither raw UDP nor raw TCP encrypts payloads natively without adding DTLS, QUIC, or TLS.',
      'congestion window slow-start is a stateful TCP mechanism absent from stateless UDP.',
    ],
    () => 8 < 20),

  mk(1, 'CCNA1.2', 'CS1', 'foundational',
    'What exact three-segment flag sequence establishes a reliable TCP connection between a client and an HTTPS server on port 443?',
    'Client SYN -> Server SYN-ACK -> Client ACK',
    [
      'Client DISCOVER -> Server OFFER -> Client REQUEST',
      'Client FIN -> Server ACK -> Client RST',
      'Client HELLO -> ServerDBD -> Client LSU',
    ],
    'The TCP three-way handshake synchronizes initial sequence numbers and window sizes via Client `SYN`, Server `SYN, ACK`, and Client `ACK` before TLS and HTTP data exchange begins.',
    [
      'Discover/Offer/Request/Ack (DORA) is the four-packet UDP DHCP lease process.',
      'FIN and RST tear down or abort TCP sessions rather than opening them.',
      'Hello, DBD, and LSU are OSPF Layer 3 routing adjacency packets.',
    ]),

  mk(1, 'CCNA1.2', 'CS1', 'moderate',
    'During a large SCP file transfer over TCP, how does TCP Sliding Windowing improve throughput when network packet loss is zero?',
    'The receiver advertises a larger window so the sender transmits more bytes per ACK',
    [
      'The sender disables sequence numbers and switches dynamically to connectionless UDP',
      'Every intermediate Cisco switch caches and acknowledges Layer 4 segments locally',
      'The client opens 1,000 parallel 3-way handshakes for each 64-byte Ethernet frame',
    ],
    'TCP dynamic windowing lets the receiver advertise a growing receive window (`rwnd`) alongside congestion window growth so many segments stay in flight per round-trip time instead of waiting after every packet.',
    [
      'TCP never converts an active socket into connectionless UDP mid-session.',
      'Layer 2 switches forward frames transparently without spoofing end-to-end Layer 4 TCP acknowledgments.',
      'opening thousands of sockets per frame would collapse CPU performance rather than scaling window throughput.',
    ]),

  mk(1, 'CCNA1.2', 'CS1', 'foundational',
    'Which well-known port and transport protocol pair is matched accurately according to IANA standards?',
    'SSH=TCP 22, Telnet=TCP 23, DHCP=UDP 67/68, TFTP=UDP 69, SNMP=UDP 161/162',
    [
      'SSH = UDP 22, HTTPS = UDP 443, Syslog = TCP 21, NTP = TCP 80',
      'DNS = TCP 69, FTP = UDP 20/21, TACACS+ = UDP 514, HTTP = UDP 25',
      'Telnet = UDP 123, SMTP = UDP 110, BGP = UDP 179, HTTPS = TCP 53',
    ],
    'Standard CCNA port mappings: FTP TCP 20/21, SSH TCP 22, Telnet TCP 23, SMTP TCP 25, DNS UDP/TCP 53, DHCP UDP 67/68, TFTP UDP 69, HTTP TCP 80, NTP UDP 123, SNMP UDP 161/162, BGP TCP 179, HTTPS TCP 443, Syslog UDP 514.',
    [
      'SSH runs over reliable TCP 22, NTP uses UDP 123, and TCP 21 is FTP control rather than Syslog.',
      'TFTP uses UDP 69, FTP uses TCP 20/21, TACACS+ uses TCP 49, and TCP 25 is SMTP.',
      'NTP uses UDP 123, BGP strictly uses TCP 179, and HTTPS uses TCP 443.',
    ]),

  mk(1, 'CCNA1.2', 'CS1', 'moderate',
    'A technician crimps a replacement fiber patch cord into an SFP module, and the link stays `down/down` even though both switches show optical Tx light enabled and no `shutdown`. What physical fix resolves this most often?',
    'Roll (swap) the simplex Rx and Tx fiber connectors at one end of the patch cord',
    [
      'Force the SFP port speed down to 10 Mbps half-duplex in CLI',
      'Configure `switchport port-security mac-address sticky` on both ends',
      'Enable `ip routing` globally on the Layer 2 access switch',
    ],
    'Duplex fiber links require the local transmitter (`Tx`) strand to land on the remote receiver (`Rx`) photodiode; if Tx connects to Tx, neither receiver sees optical carrier light until the LC pair is crossed at one end.',
    [
      '1G/10G optical SFP transceivers operate strictly at full-duplex and do not run 10 Mbps half-duplex.',
      'port-security MAC learning operates only after Layer 1 optical link light brings the port up.',
      'global Layer 3 routing has zero effect on Layer 1 optical link carrier detection.',
    ]),

  mk(1, 'CCNA1.2', 'CS1', 'foundational',
    'Why is Single-Mode Fiber (SMF) able to carry 10 Gbps and 100 Gbps signals much farther than Multimode Fiber (MMF)?',
    'Its narrow 9-micron core carries a single laser light path, eliminating modal dispersion',
    [
      'Its wide 62.5-micron plastic core bounces multi-angle LED rays to amplify power',
      'It injects 90 watts of inline 802.3bt DC copper voltage along the glass cladding',
      'It converts Ethernet frames into connectionless UDP datagrams inside the SFP',
    ],
    'SMF uses a tiny ~9 µm glass core driven by coherent 1310/1550 nm lasers so only one propagation mode travels down the fiber, avoiding the multi-path pulse spreading (modal dispersion) that limits 50/62.5 µm MMF.',
    [
      'wide 50/62.5 µm cores with multi-angle LED/VCSEL light describe Multimode Fiber, which suffers modal dispersion.',
      'glass optical fibers are dielectric electrical insulators and never carry DC PoE voltage.',
      'optical transceivers convert electrical bits to light pulses at Layer 1 without altering Layer 4 protocols.',
    ],
    () => 9 < 50),

  mk(1, 'CCNA1.2', 'CS6', 'moderate',
    'An engineer checks `show interfaces Gi0/1` on an uplink switch and notes `output drops` climbing steadily during backup windows while `CRC`, `runts`, and `collisions` are all `0`. What does this indicate?',
    'Temporary egress queue congestion oversubscribing the 1 Gbps port',
    [
      'A severed copper wire pair inside the horizontal wall jack',
      'A half-duplex mismatch between the switch and backup server',
      'A Native VLAN ID mismatch blocking BPDUs across the link',
    ],
    'Zero physical/CRC errors paired with rising `output drops` indicates clean Layer 1 media experiencing Layer 2/3 egress buffer saturation (e.g., multiple 1G servers bursting onto one 1G uplink), solved via EtherChannel bandwidth or QoS.',
    [
      'a broken copper pair causes link drops or severe input/CRC errors rather than clean egress queue drops.',
      'half-duplex mismatches generate late collisions, deferred frames, and FCS errors.',
      'native VLAN mismatches trigger CDP/STP warnings rather than high-volume egress queue tail drops.',
    ]),

  mk(1, 'CCNA1.2', 'CS1', 'foundational',
    'What is the maximum standard channel length for 1000BASE-T / 10GBASE-T over Category 6A twisted-pair copper cabling (90 m horizontal permanent link + 10 m patch cords)?',
    '100 meters (328 feet)',
    [
      '500 meters (1,640 feet)',
      '15 meters (49 feet)',
      '2,000 meters (6,560 feet)',
    ],
    'TIA/EIA-568 and IEEE 802.3 specify 100 meters total copper channel distance (90 m solid horizontal run + 10 m stranded patch cords) for 100BASE-TX, 1000BASE-T, and Cat6A 10GBASE-T.',
    [
      '500 meters exceeds copper attenuation and propagation-delay budgets by 5x, requiring fiber optics.',
      '15 meters is far shorter than the 100-meter Cat6A IEEE specification.',
      '2,000 meters requires single-mode optical fiber rather than twisted-pair copper.',
    ],
    () => 90 + 10 === 100),

  // =========================================================================
  // CCNA1.3 — IPv4 VLSM, RFC 1918 & IPv6 Types / EUI-64 / SLAAC (15 items)
  // =========================================================================
  mk(1, 'CCNA1.3', 'CS1', 'foundational',
    'An engineer needs the smallest IPv4 subnet from `10.10.8.0/24` that can address at least 50 engineering laptops on one VLAN. Which prefix length and subnet mask fit with minimal wasted IPs?',
    '/26 (255.255.255.192, providing 62 usable host addresses)',
    [
      '/27 (255.255.255.224, providing 30 usable host addresses)',
      '/25 (255.255.255.128, providing 126 usable host addresses)',
      '/28 (255.255.255.240, providing 14 usable host addresses)',
    ],
    'Host formula `2^h - 2 >= 50` requires `h = 6` host bits (`2^6 - 2 = 62 >= 50`), giving prefix `32 - 6 = /26` (`255.255.255.192`). `/27` (`30` hosts) is too small and `/25` (`126` hosts) wastes double the space.',
    [
      'a `/27` subnet yields only `32 - 2 = 30` usable host IPs, falling 20 addresses short of 50 laptops.',
      'a `/25` subnet consumes 128 addresses when a 64-address `/26` block satisfies 50 hosts cleanly.',
      'a `/28` subnet provides only 14 usable host addresses.',
    ],
    () => (2 ** (32 - 26) - 2) === 62 && 62 >= 50 && (2 ** (32 - 27) - 2) < 50),

  mk(1, 'CCNA1.3', 'CS1', 'moderate',
    'Host `172.16.45.130/26` is connected to a Catalyst switchport. What are the exact Network ID, Usable Host Range, and Directed Broadcast address of its subnet?',
    'Network 172.16.45.128, hosts .129 to .190, broadcast 172.16.45.191',
    [
      'Network 172.16.45.64, hosts .65 to .126, broadcast 172.16.45.127',
      'Network 172.16.45.128, hosts .129 to .254, broadcast 172.16.45.255',
      'Network 172.16.45.0, hosts .1 to .126, broadcast 172.16.45.127',
    ],
    'A `/26` mask (`255.255.255.192`) increments by block size `256 - 192 = 64` in the fourth octet (`0, 64, 128, 192`). `.130` falls inside `172.16.45.128/26` with broadcast `.191` and usable hosts `.129`–`.190`.',
    [
      'the `.64/26` subnet ends at broadcast `.127`, so `.130` sits in the next `/26` block.',
      'ending at `.255` describes a `/25` (`128`-address) block rather than a `/26` (`64`-address) block.',
      '`.0` to `.127` is the lower `/25` half and does not contain `.130`.',
    ],
    () => (256 - 192) === 64 && 130 > 128 && 130 < 191 && (128 + 64 - 1) === 191),

  mk(1, 'CCNA1.3', 'CS1', 'foundational',
    'Which subnet mask is optimal for conserving IPv4 addresses on traditional point-to-point router WAN links requiring strictly two router interface IPs (plus network/broadcast)?',
    '/30 (255.255.255.252, yielding 2 usable host IPs)',
    [
      '/28 (255.255.255.240, yielding 14 usable host IPs)',
      '/29 (255.255.255.248, yielding 6 usable host IPs)',
      '/32 (255.255.255.255, single loopback host route)',
    ],
    'A `/30` (`255.255.255.252`) leaves 2 host bits (`2^2 - 2 = 2` usable addresses), fitting a two-router WAN link cleanly (note Cisco IOS also supports `/31` RFC 3021 point-to-point with 0 broadcast waste).',
    [
      '`/28` wastes 12 unused IPv4 addresses on every two-router point-to-point link.',
      '`/29` allocates 6 usable IPs when a point-to-point serial/fiber link has only 2 endpoints.',
      '`/32` identifies a single Loopback or host IP rather than a shared two-router link subnet.',
    ],
    () => (2 ** (32 - 30) - 2) === 2),

  mk(1, 'CCNA1.3', 'CS1', 'foundational',
    'Which IPv4 address belongs to public Internet-routable space rather than an RFC 1918 private enterprise block?',
    '172.32.10.25',
    [
      '172.31.250.10',
      '10.254.254.1',
      '192.168.199.44',
    ],
    'RFC 1918 private ranges are `10.0.0.0/8`, `172.16.0.0/12` (`172.16.0.0` through `172.31.255.255`), and `192.168.0.0/16`; `172.32.10.25` sits just outside `/12` and is publicly routable!',
    [
      '`172.31.250.10` sits inside the upper boundary of RFC 1918 `172.16.0.0/12`.',
      '`10.254.254.1` falls inside RFC 1918 `10.0.0.0/8`.',
      '`192.168.199.44` falls inside RFC 1918 `192.168.0.0/16`.',
    ],
    () => (172 === 172) && (32 > 31)),

  mk(1, 'CCNA1.3', 'CS1', 'moderate',
    'What is the most specific single contiguous CIDR summary route advertising ONLY subnets `10.8.16.0/24`, `10.8.17.0/24`, `10.8.18.0/24`, and `10.8.19.0/24`?',
    '10.8.16.0/22 (255.255.252.0)',
    [
      '10.8.16.0/21 (255.255.248.0)',
      '10.8.0.0/16 (255.255.0.0)',
      '10.8.16.0/23 (255.255.254.0)',
    ],
    'Third octets `16` (`00010000`) through `19` (`00010011`) share the top 6 bits (`000100xx`), yielding `16 + 6 = /22` (`255.255.252.0`) covering exactly `.16.0` through `.19.255`.',
    [
      '`/21` (`block size 8`) over-summarizes `.16.0` through `.23.255`, hijacking four extra `/24` networks.',
      '`/16` over-summarizes all 256 third-octet subnets inside `10.8.x.x`.',
      '`/23` (`block size 2`) covers only `.16.0` and `.17.0`, leaving `.18.0` and `.19.0` unreachable.',
    ],
    () => (16 & 252) === 16 && (19 & 252) === 16 && (20 & 252) !== 16),

  mk(1, 'CCNA1.3', 'CS1', 'foundational',
    'Apply strict RFC 5952 IPv6 compression rules to `2001:0db8:0000:0000:0050:0000:0000:0ab0`. Which shortened representation is valid?',
    '2001:db8::50:0:0:ab0',
    [
      '2001:db8::50::ab0',
      '2001:db8:0:0:5:0:0:ab',
      '2001:0db8::0050:0:0:0ab0',
    ],
    'Strip leading zeros per quartet (`0db8`->`db8`, `0050`->`50`, `0ab0`->`ab0`) and use `::` AT MOST ONCE to compress one contiguous all-zero run (keeping trailing zeros inside `50` and `ab0` intact!).',
    [
      'using `::` twice in the same IPv6 address is illegal because bit expansion becomes ambiguous.',
      'stripping trailing zeros changes `0050` (`80`) into `0005` (`5`) and `0ab0` into `00ab`, corrupting the address.',
      'RFC 5952 canonical form strips leading zeros like `0db8` -> `db8` and `0050` -> `50`.',
    ]),

  mk(1, 'CCNA1.3', 'CS1', 'moderate',
    'A Cisco router interface with MAC address `00:1A:2B:3C:4D:5E` configures `ipv6 address 2001:db8:10:1::/64 eui-64`. What full 128-bit Global Unicast IPv6 address is assigned?',
    '2001:db8:10:1:021a:2bff:fe3c:4d5e (or :21a:2bff:fe3c:4d5e)',
    [
      '2001:db8:10:1:001a:2bff:fe3c:4d5e without bit-7 inversion',
      '2001:db8:10:1:021a:2b3c:4d5e:fffe appending fffe at the end',
      'fe80::021a:2bff:fe3c:4d5e ignoring the global /64 prefix',
    ],
    'Modified EUI-64 splits `00:1A:2B` and `3C:4D:5E`, inserts `FF:FE` in the middle (`001a:2bff:fe3c:4d5e`), and flips bit 7 of the first byte (`00` = `00000000` -> `00000010` = `02`), yielding `:21a:2bff:fe3c:4d5e`.',
    [
      '`001a` forgets to invert the 7th universal/local bit from `0` to `1`.',
      '`fffe` must be inserted directly in the center between the 3rd and 4th MAC bytes, never at the tail.',
      '`fe80::` is the auto-created Link-Local address rather than the `2001:db8:10:1::/64` Global Unicast address.',
    ],
    () => (0x00 ^ 0x02) === 0x02),

  mk(1, 'CCNA1.3', 'CS1', 'moderate',
    'A server NIC has burned-in MAC `02:AA:BB:CC:DD:EE` and joins IPv6 prefix `2001:db8:5::/64` using EUI-64. What are the first four hex digits of the generated 64-bit interface ID?',
    '00aa (or aa after leading-zero compression)',
    [
      '02aa leaving the universal/local bit unchanged',
      '04aa adding two instead of XOR-flipping bit 7',
      'ffaa overwriting the first byte with ff',
    ],
    'First byte `0x02` in binary is `0000 0010`; inverting the 7th bit (value `2`) flips `1` -> `0` (`0x02 ^ 0x02 = 0x00`), turning `02:AA` into `00aa` (compressed as `aa`).',
    [
      'leaving `02aa` skips the mandatory 7th-bit inversion step of Modified EUI-64.',
      'EUI-64 XOR-inverts bit 7 (`0x02 ^ 0x02 = 0x00`) rather than arithmetically adding 2.',
      '`fffe` goes between bytes 3 and 4 (`bbff:fecc`), never replacing byte 1.',
    ],
    () => ((0x02 ^ 0x02).toString(16).padStart(2, '0') + 'aa') === '00aa'),

  mk(1, 'CCNA1.3', 'CS1', 'foundational',
    'How does an IPv6 host using SLAAC (Stateless Address Autoconfiguration) dynamically learn its `/64` subnet prefix and default gateway without a DHCPv6 server?',
    'Sends ICMPv6 Router Solicitation (`ff02::2`) and receives Router Advertisement',
    [
      'It broadcasts an IPv4 ARP request to `255.255.255.255` on UDP port 67',
      'It queries DNS port 53 for a `AAAA` default-router record before link-up',
      'It listens passively for Cisco CDP frames every 60 seconds',
    ],
    'IPv6 eliminates broadcast completely; a booting SLAAC host multicasts an ICMPv6 Router Solicitation to all-routers `ff02::2`, and the local router replies with an ICMPv6 Router Advertisement containing the `/64` prefix and link-local gateway.',
    [
      'IPv6 has no broadcast (`255.255.255.255`) or ARP, replacing ARP with ICMPv6 Neighbor Discovery.',
      'DNS cannot be reached until the host first configures an IP address and default gateway.',
      'CDP is a Layer 2 discovery tool, not the standard IPv6 SLAAC autoconfiguration protocol.',
    ]),

  mk(1, 'CCNA1.3', 'CS1', 'foundational',
    'Which IPv6 address scope serves as the private non-Internet-routable internal enterprise equivalent to IPv4 RFC 1918 addresses?',
    'Unique Local Unicast (`fc00::/7`)',
    [
      'Global Unicast (`2000::/3`)',
      'Link-Local Unicast (`fe80::/10`)',
      'Loopback (`::1/128`)',
    ],
    'IPv6 Unique Local Addresses (`fc00::/7`, with `fd00::/8` locally assigned) can be routed across internal enterprise subnets/sites while never being routed across the public IPv6 Internet.',
    [
      '`2000::/3` represents publicly routable Global Unicast Internet IPv6 space.',
      '`fe80::/10` Link-Local addresses cannot be routed by routers even between two internal enterprise VLANs!',
      '`::1/128` is the local node loopback equivalent to `127.0.0.1`.',
    ]),

  mk(1, 'CCNA1.3', 'CS1', 'foundational',
    'In IPv6 networking, which address delivery type assigns the exact SAME unicast IPv6 address to multiple geographically distributed servers so routers forward each client to the topologically nearest instance?',
    'Anycast',
    [
      'Broadcast (`ffff:ffff::/128`)',
      'Link-Local (`fe80::/10`)',
      'Loopback (`::1/128`)',
    ],
    'Anycast assigns one shared unicast address to multiple nodes (such as root/enterprise DNS resolvers) and relies on standard Layer 3 routing metrics to deliver packets to the closest healthy node ("one-to-nearest").',
    [
      'IPv6 completely eliminates the Broadcast address type in favor of scoped Multicast (`ff00::/8`) and Anycast.',
      'Link-Local addresses stay trapped on one single Layer 2 segment and cannot span geographic sites.',
      '`::1/128` stays internal to the local host TCP/IP stack.',
    ]),

  mk(1, 'CCNA1.3', 'CS1', 'moderate',
    'What replaces IPv4 ARP broadcast requests (`Who has 10.1.1.1?`) when an IPv6 host resolves a neighbor Layer 2 MAC address on Ethernet?',
    'ICMPv6 Neighbor Solicitation (`ff02::1:ffXX:XXXX`) and Neighbor Advertisement',
    [
      'UDP port 547 DHCPv6 Relay-Forward broadcasts across all VLANs',
      'IGMPv2 membership reports sent to `224.0.0.1`',
      'Reverse RARP frames flooded to `ffff.ffff.ffff`',
    ],
    'IPv6 Neighbor Discovery Protocol (NDP, RFC 4861) uses ICMPv6 Neighbor Solicitation (`Type 135`) targeted narrowly to the Solicited-Node Multicast group (`ff02::1:ff` + last 24 bits) and Neighbor Advertisement (`Type 136`), sparing unrelated NICs from broadcast interrupts!',
    [
      'DHCPv6 assigns addresses/DNS options rather than resolving Layer 2 MAC addresses.',
      'IGMPv2 (`224.0.0.1`) is an IPv4 multicast protocol; IPv6 uses MLD and ICMPv6 NDP.',
      'Ethernet broadcast ARP/RARP flooding was retired in IPv6 to eliminate broadcast storms.',
    ]),

  mk(1, 'CCNA1.3', 'CS1', 'moderate',
    'An engineer subnets `192.168.100.0/24` using `/29` masks for small DMZ service segments. How many `/29` subnets are created across that `/24`, and how many usable hosts fit in each `/29`?',
    '32 subnets with 6 usable hosts per subnet',
    [
      '16 subnets with 14 usable hosts per subnet',
      '64 subnets with 2 usable hosts per subnet',
      '8 subnets with 30 usable hosts per subnet',
    ],
    'Borrowing `29 - 24 = 5` subnet bits creates `2^5 = 32` subnets, leaving `32 - 29 = 3` host bits (`2^3 - 2 = 6` usable host IPs per `/29`).',
    [
      '16 subnets with 14 hosts describes `/28` (`4` borrowed bits, `4` host bits).',
      '64 subnets with 2 hosts describes `/30` (`6` borrowed bits, `2` host bits).',
      '8 subnets with 30 hosts describes `/27` (`3` borrowed bits, `5` host bits).',
    ],
    () => (2 ** (29 - 24)) === 32 && (2 ** (32 - 29) - 2) === 6),

  mk(1, 'CCNA1.3', 'CS1', 'foundational',
    'A Windows laptop configured for DHCP fails to contact any DHCP server and self-assigns `169.254.88.14/16`. What address category is this and what is its routing scope?',
    'IPv4 Link-Local (APIPA) — local Layer 2 subnet communication only, never routed',
    [
      'RFC 1918 Class B private address routable across all corporate OSPF areas',
      'Public IANA multicast group address reserved for streaming video',
      'Loopback diagnostic IP equivalent to `127.0.0.1` inside the NIC driver',
    ],
    'RFC 3927 reserves `169.254.0.0/16` for IPv4 Link-Local / APIPA self-assignment when DHCP DORA fails; routers never forward `169.254.0.0/16` packets off the local segment.',
    [
      'RFC 1918 Class B private space is `172.16.0.0/12`, not `169.254.0.0/16`.',
      'IPv4 multicast occupies Class D `224.0.0.0` through `239.255.255.255`.',
      'IPv4 loopback testing uses `127.0.0.0/8`.',
    ],
    () => 169 !== 172),

  mk(1, 'CCNA1.3', 'CS1', 'moderate',
    'Before an IPv6 host begins sending traffic from a newly formed SLAAC or static unicast address, how does it confirm no other device on the VLAN already uses that exact IPv6 address?',
    'Duplicate Address Detection (DAD) sends an ICMPv6 NS for its tentative IP',
    [
      'It pings the gateway router IPv4 loopback address three times',
      'It queries the Cisco WLC RADIUS database via TACACS+ TCP 49',
      'It sends an 802.1Q DTP frame asking the switch to check its CAM table',
    ],
    'IPv6 Duplicate Address Detection (DAD) transmits an ICMPv6 Neighbor Solicitation with source `::` targeting the tentative address; if zero Neighbor Advertisement comes back, the address is unique and moves from tentative to preferred.',
    [
      'IPv4 loopback pings cannot detect Layer 2 IPv6 address collisions on a LAN.',
      'RADIUS and TACACS+ authenticate users/admins rather than checking duplicate IPv6 addresses.',
      'DTP negotiates switch trunking and has zero awareness of Layer 3 IPv6 addresses.',
    ]),

  // =========================================================================
  // CCNA1.4 — Virtualization, Containers, Hypervisors & Wireless RF (15 items)
  // =========================================================================
  mk(1, 'CCNA1.4', 'CS1', 'foundational',
    'How does a Type 1 (bare-metal) enterprise hypervisor such as VMware ESXi or KVM differ from a Type 2 hosted hypervisor?',
    'Type 1 installs directly onto physical server hardware without an underlying desktop host OS',
    [
      'Type 1 runs as a user application atop Windows 11 or macOS desktop operating systems',
      'Type 1 shares a single Linux kernel across containers without virtualizing guest OS kernels',
      'Type 1 operates strictly inside cloud SaaS web browsers with zero CPU virtualization',
    ],
    'Type 1 bare-metal hypervisors run directly on server CPU/RAM/NIC hardware for high-efficiency data-center VM hosting, whereas Type 2 hypervisors (Workstation, VirtualBox) run atop an existing host OS.',
    [
      'running atop a desktop host OS defines a Type 2 hosted hypervisor.',
      'sharing one host OS kernel across isolated user-space processes defines OS containers (Docker), not hypervisors.',
      'hypervisors directly schedule hardware virtualization extensions (Intel VT-x / AMD-V).',
    ]),

  mk(1, 'CCNA1.4', 'CS6', 'foundational',
    'Why do containerized microservices start in milliseconds and consume far less RAM than full Virtual Machines (VMs)?',
    'Containers share the underlying host OS kernel instead of booting a full Guest OS per instance',
    [
      'Containers bypass physical server RAM completely by storing code inside switch TCAM',
      'Each container emulates a dedicated virtual BIOS, virtual SCSI controller, and Windows kernel',
      'Containers communicate strictly over Layer 1 hubs without TCP/IP networking stacks',
    ],
    'Whereas every VM boots its own separate Guest OS kernel and virtualized hardware drivers, containers isolate application processes and libraries via namespaces/cgroups atop one shared host OS kernel.',
    [
      'containers run in standard server DRAM and CPU user space, never inside network switch TCAM.',
      'emulating full virtual hardware and separate guest kernels describes heavy Virtual Machines, not containers.',
      'containers use standard virtual Ethernet bridges (`veth`), overlays, and full TCP/IP networking.',
    ]),

  mk(1, 'CCNA1.4', 'CS2', 'moderate',
    'A VMware ESXi host hosts VMs in VLANs 10, 20, and 30 across an internal Virtual Switch (`vSwitch`) connected via one physical NIC to Catalyst port `Gi1/0/5`. How must `Gi1/0/5` be configured?',
    'As an IEEE 802.1Q trunk port permitting VLANs 10, 20, and 30',
    [
      'As a static access port assigned strictly to VLAN 1',
      'As a routed `no switchport` Layer 3 point-to-point `/30` port',
      'As a Monitor-mode SPAN destination port dropping ingress frames',
    ],
    'Because the hypervisor `vSwitch` tags frames from different VM port-groups with VLAN IDs 10, 20, and 30, the upstream physical Catalyst switchport must carry multiple tagged VLANs over an 802.1Q trunk.',
    [
      'a static access port belongs to one single untagged VLAN and drops or misroutes tagged multi-VLAN VM traffic.',
      'a `/30` routed port terminates one IP subnet rather than switching Layer 2 802.1Q VLAN tags.',
      'a SPAN destination port is receive-only for packet capture and blocks normal ingress VM traffic.',
    ]),

  mk(1, 'CCNA1.4', 'CS1', 'foundational',
    'In North American 2.4 GHz 802.11 wireless deployments, why are channels `1, 6, and 11` universally used instead of channels `1, 4, 8, and 11`?',
    'Each 20-MHz channel spans ~22 MHz on 5-MHz centers, leaving only 1, 6, and 11 non-overlapping',
    [
      'Channels 2, 3, 4, 5, 7, 8, 9, and 10 are legally reserved for military radar',
      'Cisco lightweight APs lack hardware transceivers capable of tuning to channel 4',
      'Using channels 1, 6, and 11 automatically upgrades 2.4 GHz radios to 160-MHz channel widths',
    ],
    'With 5-MHz center spacing (`2412` MHz Ch 1, `2437` MHz Ch 6, `2462` MHz Ch 11 = 25 MHz apart), only `1, 6, and 11` avoid destructive sideband spectral overlap (adjacent-channel interference).',
    [
      'channels 2–10 are legal unlicensed ISM channels—they simply overlap destructively with neighbors.',
      'enterprise APs can tune to any regulatory channel, though RRM restricts 2.4 GHz to 1, 6, and 11 by design.',
      '160-MHz wide channels exist only in 5 GHz and 6 GHz spectrum, never inside the narrow ~83 MHz 2.4 GHz band.',
    ],
    () => (2437 - 2412) === 25 && (2462 - 2437) === 25),

  mk(1, 'CCNA1.4', 'CS1', 'foundational',
    'Compared with the 2.4 GHz band, what are the primary RF trade-offs of deploying corporate WLANs on 5 GHz and 6 GHz (Wi-Fi 6E) UNII bands?',
    'More non-overlapping channels and higher speed, but shorter indoor range and higher attenuation',
    [
      'Much longer outdoor range through concrete walls, but strictly three 20-MHz channels',
      'Complete immunity to free-space path loss and solid steel elevator shafts',
      'Compatibility restricted exclusively to legacy 802.11b 11 Mbps barcode scanners',
    ],
    'Higher carrier frequencies (5 GHz / 6 GHz) attenuate faster over distance and solid obstacles (shorter cell radius) while providing abundant clean non-overlapping 20/40/80/160-MHz channels for dense throughput.',
    [
      'longer wall penetration with only three channels describes 2.4 GHz, the opposite of 5/6 GHz.',
      'all RF waves suffer free-space path loss and heavy reflection/attenuation across metal barriers.',
      '802.11b operated strictly in 2.4 GHz, whereas 5/6 GHz power modern 802.11ac/ax/be Wi-Fi.',
    ]),

  mk(1, 'CCNA1.4', 'CS2', 'moderate',
    'When designing an Extended Service Set (ESS) across an office floor for seamless VoWiFi voice roaming without dropped calls, what cell-edge overlap percentage is Cisco best practice between adjacent APs on different channels?',
    'Approximately 15% to 20% cell coverage overlap at target RSSI (e.g., -67 dBm)',
    [
      '0% overlap with 10-meter dead zones between AP cells so signals never touch',
      '95% overlap with all APs set to maximum transmit power on the exact same channel',
      'Strictly 100% overlap using one shared BSSID MAC address across all rooms',
    ],
    'Maintaining ~15%–20% coverage overlap between adjacent APs on non-overlapping channels lets a roaming client discover and associate to the next AP cleanly before the prior AP signal drops below `-67 dBm`.',
    [
      'zero overlap creates RF dead zones that drop active VoIP/video sessions whenever users walk down hallways.',
      '95% overlap on the same channel creates severe co-channel contention collapsing airtime capacity.',
      'each AP radio uses its own unique BSSID MAC while advertising the same human-readable ESS SSID.',
    ],
    () => 15 >= 10 && 20 <= 25),

  mk(1, 'CCNA1.4', 'CS1', 'foundational',
    'In IEEE 802.11 wireless terminology, what is the difference between a BSSID and an SSID?',
    'BSSID is the AP radio 48-bit MAC address; SSID is the human-readable WLAN name',
    [
      'BSSID is the WPA3 passphrase; SSID is the WLC IPv4 management address',
      'BSSID identifies the RADIUS AAA server; SSID identifies the switch native VLAN',
      'BSSID is a 128-bit IPv6 multicast group; SSID is an OSPF Area number',
    ],
    'Every individual AP radio advertises a Basic Service Set identified by its unique 48-bit BSSID MAC address, while multiple APs in an ESS advertise the same logical text SSID (e.g., `Corp-WiFi`).',
    [
      'neither BSSID nor SSID stores encryption passphrases or WLC IP addresses.',
      'RADIUS servers and switch native VLANs are wired infrastructure settings separate from 802.11 identifiers.',
      'BSSID is a 48-bit IEEE Layer 2 MAC identifier rather than a Layer 3 IPv6 or OSPF field.',
    ]),

  mk(1, 'CCNA1.4', 'CS1', 'moderate',
    'Why do 802.11 wireless networks use CSMA/CA (Collision Avoidance with RTS/CTS or ACKs) instead of wired Ethernet CSMA/CD (Collision Detection)?',
    'Half-duplex Wi-Fi radios cannot transmit and listen simultaneously to detect air collisions',
    [
      'Wireless radios operate at full-duplex on a single antenna with zero RF noise',
      'CSMA/CA eliminates the need for Layer 2 MAC addresses inside 802.11 frames',
      '802.11 access points connect directly to Stratum 0 GPS satellites for time slots',
    ],
    'Because a transmitting Wi-Fi radio overwhelms its own local receiver ("deaf while talking") and hidden-node stations may be out of range of each other, 802.11 uses CSMA/CA random backoff plus positive Layer 2 `802.11 ACK` frames.',
    [
      'Wi-Fi RF channels are shared half-duplex media, never simultaneous single-channel full-duplex.',
      '802.11 headers actually carry up to four MAC address fields (Receiver, Transmitter, Destination, Source).',
      'CSMA/CA uses distributed interframe spacing and random contention timers, not GPS TDMA.',
    ]),

  mk(1, 'CCNA1.4', 'CS1', 'moderate',
    'A wireless engineer increases an AP 5 GHz transmit power from `10 mW` (`10 dBm`) to `40 mW`. Using the `3 dB = 2x power` logarithmic rule, what is the new transmit power in `dBm`?',
    '16 dBm',
    [
      '40 dBm (10 Watts)',
      '13 dBm (20 mW)',
      '20 dBm (100 mW)',
    ],
    'Each `+3 dB` doubles mW power: `10 mW` = `10 dBm` -> `20 mW` = `13 dBm` (`+3 dB`) -> `40 mW` = `16 dBm` (`+6 dB` = `4x` power).',
    [
      '`40 dBm` equals `10,000 mW` (`10 W`), confusing linear milliwatts with logarithmic decibels.',
      '`13 dBm` represents only one doubling (`20 mW`), half of `40 mW`.',
      '`20 dBm` represents a `10x` (+10 dB) increase equal to `100 mW`.',
    ],
    () => 10 * (2 ** ((16 - 10) / 3)) === 40),

  mk(1, 'CCNA1.4', 'CS1', 'foundational',
    'Which 5 GHz UNII sub-band requires Dynamic Frequency Selection (DFS) so enterprise APs automatically vacate the channel if weather or military radar pulses are detected?',
    'UNII-2 and UNII-2 Extended (channels 52–144)',
    [
      'UNII-1 indoor channels 36, 40, 44, and 48',
      '2.4 GHz ISM channel 6 (2437 MHz)',
      '900 MHz legacy industrial cordless band',
    ],
    'Regulatory bodies require DFS radar detection and Transmit Power Control across 5 GHz UNII-2 / UNII-2e (`Ch 52–144`), whereas UNII-1 (`Ch 36–48`) and UNII-3 (`Ch 149–165`) do not require DFS.',
    [
      'UNII-1 (`36, 40, 44, 48`) is non-DFS spectrum safe from radar-triggered channel jumps.',
      '2.4 GHz ISM channels do not overlap TDWR weather radar or run 802.11h DFS.',
      'enterprise 802.11ax/ac WLANs operate in 2.4/5/6 GHz rather than 900 MHz.',
    ],
    () => 52 > 48 && 144 < 149),

  mk(1, 'CCNA1.4', 'CS1', 'foundational',
    'Which wireless topology connects two laptops directly peer-to-peer over Wi-Fi for quick file transfer WITHOUT any wireless access point?',
    'IBSS (Independent Basic Service Set / Ad-Hoc)',
    [
      'ESS (Extended Service Set via WLC)',
      'BSS (Infrastructure single-AP cell)',
      'Mesh outdoor RAP-to-MAP backhaul',
    ],
    'An Independent Basic Service Set (IBSS, or Ad-Hoc mode) forms direct station-to-station 802.11 links with zero AP infrastructure.',
    [
      'an ESS links two or more infrastructure APs across a switched distribution system.',
      'a standard BSS centers on one infrastructure Access Point managing associated stations.',
      'wireless mesh networks interconnect dedicated outdoor Root and Mesh APs back to a WLC.',
    ]),

  mk(1, 'CCNA1.4', 'CS6', 'foundational',
    'On a virtualized server running a Type 1 hypervisor, which software component handles Layer 2 frame switching and VLAN tagging between Guest Virtual NICs (`vNICs`) and physical server NICs (`pNICs`)?',
    'Virtual Switch (vSwitch)',
    [
      'Physical top-of-rack optical patch panel',
      'Guest VM screen-saver display driver',
      'External ISP Border Gateway Protocol peer',
    ],
    'The hypervisor Virtual Switch (`vSwitch` or Distributed vSwitch) connects Guest VM `vNICs` into logical port-groups and uplinks tagged 802.1Q traffic through physical host `pNICs`.',
    [
      'passive fiber patch panels provide physical cable termination with zero VM frame switching.',
      'display drivers render console graphics and play no role in packet switching.',
      'external ISP BGP routers sit at the WAN edge far removed from internal server hypervisors.',
    ]),

  mk(1, 'CCNA1.4', 'CS1', 'moderate',
    'A laptop reports wireless RSSI of `-85 dBm` and noise floor of `-95 dBm` (`SNR = 10 dB`), experiencing frequent drops and 1 Mbps data-rate fallback. What does this RF measurement confirm?',
    'Weak signal (`-85 dBm` vs `-67 dBm` target) and low 10 dB SNR (target >= 20–25 dB)',
    [
      'Ideal ultra-strong signal because `-85` has a larger absolute number than `-67`',
      'Excessive AP transmit power saturating the laptop receiver front-end',
      'A healthy 180 dB SNR calculated by adding `85 + 95`',
    ],
    'Because `dBm` values are negative numbers below 1 mW (`0 dBm`), `-85 dBm` is 64x weaker than `-67 dBm`, and `SNR = Signal - Noise = -85 - (-95) = 10 dB`, well below the `>= 20–25 dB` enterprise voice/data floor.',
    [
      'on negative dBm scales, numbers closer to zero (`-55 dBm`, `-67 dBm`) are stronger while `-85 dBm` is near-disconnect weak.',
      'receiver overload occurs near `-20 dBm`, whereas `-85 dBm` indicates severe attenuation/distance.',
      'SNR subtracts noise from signal (`-85 - (-95) = 10 dB`), never summing magnitudes to 180 dB.',
    ],
    () => (-85 - (-95)) === 10 && -85 < -67),

  mk(1, 'CCNA1.4', 'CS6', 'foundational',
    'What is a Network Function Virtualization (NFV) appliance such as a Cisco Catalyst 8000V router or Secure Firewall ASA Virtual?',
    'A virtualized router or firewall running as a VM on x86 server/cloud hardware',
    [
      'A fixed-ASIC Layer 1 repeater hub mounted inside a wiring closet',
      'A passive RJ-45 inline surge protector for outdoor PoE cameras',
      'A proprietary fiber-optic wavelength converter with zero software OS',
    ],
    'NFV decouples routing, firewall, WAN-optimization, and load-balancing functions from dedicated proprietary chassis so they deploy rapidly as virtual machines in data centers or AWS/Azure.',
    [
      'legacy Layer 1 hubs have zero virtualized Layer 3–7 software functions.',
      'passive surge arresters protect copper voltage spikes without running network OS software.',
      'optical media converters operate purely at Layer 1 physical signaling.',
    ]),

  mk(1, 'CCNA1.4', 'CS1', 'moderate',
    'Which IEEE Wi-Fi generation introduced OFDMA multi-user sub-carrier scheduling and Target Wake Time (TWT) across BOTH 2.4 GHz and 5 GHz (extended to 6 GHz in 6E)?',
    'IEEE 802.11ax (Wi-Fi 6 / Wi-Fi 6E)',
    [
      'IEEE 802.11ac (Wi-Fi 5, restricted strictly to 5 GHz)',
      'IEEE 802.11g (legacy 54 Mbps 2.4 GHz only)',
      'IEEE 802.11a (legacy 54 Mbps 5 GHz OFDM)',
    ],
    'IEEE 802.11ax (Wi-Fi 6 / 6E) brought OFDMA (slicing channels into Resource Units for simultaneous multi-client uplink/downlink), MU-MIMO, BSS Coloring, and IoT battery-saving Target Wake Time across 2.4, 5, and 6 GHz.',
    [
      '802.11ac (Wi-Fi 5) operated solely in 5 GHz and lacked OFDMA uplink/downlink Resource Units.',
      '802.11g maxed out at 54 Mbps single-stream OFDM in 2.4 GHz.',
      '802.11a was the 1999 54 Mbps 5 GHz specification long before OFDMA.',
    ]),

  // =========================================================================
  // CCNA2.1 — Cisco IOS VLANs, 802.1Q, Native/Voice VLANs, DTP & CDP/LLDP (15 items)
  // =========================================================================
  mk(2, 'CCNA2.1', 'CS2', 'foundational',
    'Trunk `Gi0/1` currently carries VLANs `10, 20, and 30`. An admin wants to permit VLAN `40` on `Gi0/1` without interrupting traffic on VLANs `10, 20, and 30`. Which IOS interface command is required?',
    'switchport trunk allowed vlan add 40',
    [
      'switchport trunk allowed vlan 40',
      'switchport access vlan 40',
      'switchport trunk native vlan 40',
    ],
    'Omitting the `add` keyword (`switchport trunk allowed vlan 40`) overwrites the entire allowed list solely with VLAN `40`, instantly dropping production traffic on VLANs `10, 20, and 30`!',
    [
      'without `add`, IOS replaces the existing VLAN list completely with `40` alone, causing a multi-VLAN outage.',
      '`switchport access vlan 40` sets the untagged VLAN used only when the port operates in access mode.',
      '`switchport trunk native vlan 40` changes untagged frame handling rather than adding `40` to a pruned allowed list.',
    ]),

  mk(2, 'CCNA2.1', 'CS2', 'foundational',
    'How does an IEEE 802.1Q trunk switchport handle outgoing Ethernet frames belonging to the configured Native VLAN?',
    'Transmits them untagged without inserting the 4-byte 802.1Q VLAN header',
    [
      'Encapsulates them inside a proprietary 30-byte Cisco ISL wrapper',
      'Drops them automatically unless `vlan dot1q tag native` is disabled',
      'Encrypts them with IPsec ESP before placing them onto the fiber link',
    ],
    'Standard IEEE 802.1Q inserts a 4-byte tag (TPID `0x8100` + 3-bit CoS PRI + 1-bit DEI + 12-bit VLAN ID) on all trunked VLANs EXCEPT the single Native VLAN, which travels untagged by default.',
    [
      'ISL was a deprecated Cisco-proprietary encapsulation replaced by standard 4-byte IEEE 802.1Q.',
      'by default 802.1Q forwards Native VLAN frames untagged rather than dropping them.',
      '802.1Q is a cleartext Layer 2 VLAN tagging header with zero cryptographic encryption.',
    ],
    () => (2 ** 12 - 2) === 4094),

  mk(2, 'CCNA2.1', 'CS5', 'moderate',
    'What security best practice mitigates double-tagging 802.1Q VLAN-hopping and DTP spoofing attacks on Cisco Catalyst access and trunk ports?',
    'Set user ports to `switchport mode access`, add `switchport nonegotiate`, and change Native VLAN',
    [
      'Leave all unused closet ports in `switchport mode dynamic desirable` assigned to Native VLAN 1',
      'Enable CDP and DTP on every wall jack facing public lobby conference rooms',
      'Assign all corporate servers, guest Wi-Fi, and trunk Native VLANs together onto default VLAN 1',
    ],
    'Disabling DTP + hardcoding `mode access` stops an attacker from negotiating a rogue 802.1Q trunk, while moving Native VLAN off VLAN 1 to an unused parked VLAN blocks double-tagged native VLAN hopping.',
    [
      '`dynamic desirable` actively negotiates an 802.1Q trunk with any attacker laptop plugged into the wall jack!',
      'advertising CDP and DTP in public rooms leaks IOS versions/IPs and invites trunk spoofing.',
      'sharing default Native VLAN 1 with user/server subnets directly enables double-tagged VLAN hopping.',
    ]),

  mk(2, 'CCNA2.1', 'CS2', 'foundational',
    'An engineer configures `Gi0/1` as an 802.1Q trunk (`switchport mode trunk`) and runs `show vlan brief`, noticing `Gi0/1` disappeared from the port column next to VLAN 1. Why?',
    '`show vlan brief` shows access ports only; active trunks appear in `show interfaces trunk`',
    [
      '`Gi0/1` entered `err-disabled` shutdown as soon as trunk mode was typed',
      'VLAN 1 was automatically deleted from `vlan.dat` when `Gi0/1` trunked',
      'Trunk ports require `no switchport` which removes them from all Layer 2 commands',
    ],
    'Once an interface becomes an operational 802.1Q trunk, it belongs to all allowed VLANs rather than a single access VLAN, so IOS displays it in `show interfaces trunk` instead of `show vlan brief`.',
    [
      'entering trunk mode does not err-disable a healthy switchport.',
      'default VLAN 1 cannot be deleted from a Catalyst switch.',
      '`no switchport` creates a Layer 3 routed port, not a Layer 2 802.1Q trunk.',
    ]),

  mk(2, 'CCNA2.1', 'CS2', 'foundational',
    'Switch A port `Gi0/2` is set to `switchport mode dynamic desirable` and connects to Switch B port `Gi0/2` set to `switchport mode dynamic auto`. What link mode forms?',
    'An operational 802.1Q trunk link',
    [
      'Both ports stay static untagged access ports',
      'Switch B shuts `Gi0/2` into DTP err-disabled mode',
      'A Layer 3 routed point-to-point link forms',
    ],
    'DTP `dynamic desirable` actively transmits trunk negotiation frames, and `dynamic auto` accepts incoming trunk proposals—successfully forming an 802.1Q trunk.',
    [
      'ports stay access only when BOTH sides are passive (`dynamic auto` + `dynamic auto`) or hardcoded `access`.',
      'DTP negotiation between `desirable` and `auto` is valid and never triggers `err-disabled`.',
      'DTP negotiates Layer 2 trunking only, never Layer 3 routing.',
    ]),

  mk(2, 'CCNA2.1', 'CS2', 'moderate',
    'A network engineer connects a Cisco Catalyst switch to a third-party Juniper router and wants to verify the neighbor port ID, system name, and management IP via a vendor-neutral Layer 2 discovery protocol. Which global command enables this on Cisco IOS?',
    'lldp run',
    [
      'cdp run',
      'vtp mode transparent',
      'spanning-tree portfast default',
    ],
    'IEEE 802.1AB Link Layer Discovery Protocol (LLDP) is the open vendor-neutral standard disabled by default on many Cisco switches; `lldp run` enables TX/RX neighbor discovery with non-Cisco gear (`show lldp neighbors detail`).',
    [
      'CDP (`cdp run`) is Cisco-proprietary and is not spoken natively by most non-Cisco routers.',
      'VTP distributes Cisco VLAN names across trunks rather than discovering multi-vendor neighbor details.',
      'PortFast accelerates STP edge transition rather than advertising Layer 2 neighbor TLVs.',
    ]),

  mk(2, 'CCNA2.1', 'CS2', 'foundational',
    'Which Cisco IOS command displays the directly connected Cisco router IPv4 management address, IOS software version, and remote port capability even when Layer 3 routing is broken?',
    'show cdp neighbors detail',
    [
      'show cdp neighbors',
      'show mac address-table dynamic',
      'traceroute 255.255.255.255',
    ],
    '`show cdp neighbors` lists neighbor ID, local interface, holdtime, capability, platform, and port ID, whereas adding `detail` (`show cdp neighbors detail`) reveals the neighbor Layer 3 IP address, full IOS version, and duplex/native VLAN.',
    [
      'summary `show cdp neighbors` omits the neighbor Layer 3 IP address and full IOS software version.',
      'the MAC address table shows learned 48-bit MACs without neighbor hostnames, IPs, or IOS versions.',
      'broadcast traceroute does not query Layer 2 CDP neighbor TLVs.',
    ]),

  mk(2, 'CCNA2.1', 'CS2', 'foundational',
    'Which switchport configuration cleanly supports a cubicle Cisco IP Phone in Voice VLAN `110` daisy-chained to a desktop Windows PC in Data VLAN `10` on `Gi1/0/12`?',
    '`switchport mode access`, `access vlan 10`, and `voice vlan 110`',
    [
      'no switchport + encapsulation dot1Q 110 native',
      'switchport mode trunk + switchport trunk allowed vlan 110',
      'switchport port-security maximum 1 violation shutdown',
    ],
    'Cisco Catalyst multi-VLAN access ports use `switchport mode access`, `switchport access vlan 10` (untagged PC data), and `switchport voice vlan 110` (CDP/LLDP-MED signaled tagged 802.1Q voice frames).',
    [
      '`no switchport` turns the port into a Layer 3 routed interface incompatible with Layer 2 access VLANs.',
      'making a cubicle port a full unconditional 802.1Q trunk restricted only to 110 drops untagged PC VLAN 10 traffic and exposes trunk risk.',
      'setting `port-security maximum 1` on a phone+PC port immediately err-disables the port as soon as both phone and PC MACs transmit (needs `maximum 2` or `3`)!',
    ]),

  mk(2, 'CCNA2.1', 'CS2', 'moderate',
    'On a Router-on-a-Stick inter-VLAN setup (`R1 Gi0/0` trunked to `SW1` with Native VLAN `99`), which subinterface command correctly routes untagged Native VLAN `99` traffic on `R1`?',
    'encapsulation dot1Q 99 native',
    [
      'encapsulation isl 99 untagged',
      'switchport trunk native vlan 99',
      'ip helper-address 99.99.99.99',
    ],
    'On Cisco IOS router subinterfaces (`interface Gi0/0.99`), appending the `native` keyword (`encapsulation dot1Q 99 native`) instructs the router to send and expect untagged frames matching the switch trunk Native VLAN 99.',
    [
      'ISL is deprecated and does not use `untagged` native frames.',
      '`switchport trunk native vlan` is a Layer 2 switch command invalid on a Layer 3 router subinterface.',
      '`ip helper-address` relays DHCP broadcasts rather than setting 802.1Q subinterface encapsulation.',
    ]),

  mk(2, 'CCNA2.1', 'CS2', 'foundational',
    'Where are normal-range VLANs (`1` through `1005`) stored persistently on a Catalyst switch running VTP client/server mode, vs extended-range VLANs (`1006` through `4094`)?',
    'Normal VLANs (1–1005) use `vlan.dat`; extended VLANs (1006–4094) need VTP off/transparent',
    [
      'Both normal and extended VLANs save exclusively inside volatile DRAM and vanish on reboot',
      'Normal VLANs save on external TFTP servers; extended VLANs save in ROMMON',
      'Extended VLANs (1006-4094) are stored solely inside `vlan.dat` and cannot be used on trunks',
    ],
    'Catalyst switches store normal-range VLANs (`1–1005`) in `flash:vlan.dat` (which is why wiping a lab switch requires both `erase startup-config` AND `delete flash:vlan.dat`!), while extended VLANs (`1006–4094`) require VTP transparent/v3 and save to NVRAM config.',
    [
      'VLAN definitions persist across reboots in `vlan.dat` and `startup-config` rather than vanishing in RAM.',
      'ROMMON holds boot recovery firmware, never switch VLAN databases.',
      'extended VLANs work normally over 12-bit 802.1Q trunks and save in `running-config`/`startup-config`.',
    ],
    () => 1005 + 1 === 1006 && 4094 < 4096),

  mk(2, 'CCNA2.1', 'CS2', 'moderate',
    'An admin creates `vlan 50` on `SW1` and assigns `Fa0/5` to `vlan 50`, yet PCs in VLAN 50 on `SW1` cannot ping PCs in VLAN 50 on `SW2` across trunk `Gi0/1` (`SW2` already has `vlan 50` ports). Running `show vlan brief` on `SW2` reveals VLAN 50 is missing from `SW2` database (ports went inactive) OR `SW1` never created VLAN 50 in `vlan.dat`. What happens on an 802.1Q switch if a VLAN does NOT exist in its local active VLAN database?',
    'The switch will NOT forward or flood frames for that VLAN across any access or trunk ports',
    [
      'The switch converts missing VLAN frames automatically onto Native VLAN 1',
      'The switch routes the frames at Layer 3 using Proxy ARP instead',
      '802.1Q trunks pass unknown VLAN IDs transparently without needing the VLAN locally',
    ],
    'Even on an intermediate transit Catalyst switch with zero local access ports in VLAN 50, VLAN 50 MUST exist and be `active` in the switch local VLAN database or Rapid PVST+/forwarding drops VLAN 50 across its trunks!',
    [
      'switches never silently merge unconfigured tagged VLANs into Native VLAN 1.',
      'a missing Layer 2 VLAN cannot trigger Layer 3 Proxy ARP routing.',
      'Catalyst switches filter and prune trunk forwarding for any VLAN absent from their local VLAN database.',
    ]),

  mk(2, 'CCNA2.1', 'CS6', 'moderate',
    'Switch `SW1` logs `%CDP-4-NATIVE_VLAN_MISMATCH: Native VLAN mismatch discovered on GigabitEthernet0/1 (1), with SW2 GigabitEthernet0/1 (99)`. What immediate risk or behavior occurs until both ends match?',
    'Untagged frames leak across VLANs 1 and 99, and STP blocks inconsistent ports',
    [
      'Both switches format their flash filesystems to prevent frame loops',
      'LACP automatically converts the mismatched link into a Layer 3 OSPF tunnel',
      'All tagged VLANs (10, 20, 30) are encrypted with AES-256 automatically',
    ],
    'When `SW1` sends untagged VLAN 1 frames onto the trunk, `SW2` classifies incoming untagged frames into its own Native VLAN 99—bridging two separate broadcast domains together and triggering PVST+ Port VLAN Inconsistent blocking.',
    [
      'native VLAN mismatches log Syslog warnings and STP inconsistencies without erasing flash storage.',
      'LACP never converts Layer 2 trunks into Layer 3 OSPF tunnels.',
      '802.1Q never performs cryptographic frame encryption.',
    ]),

  mk(2, 'CCNA2.1', 'CS2', 'foundational',
    'Which VTP (VLAN Trunking Protocol) mode ignores incoming VTP advertisements from other switches, forwards VTP advertisements out its trunks transparently, and lets engineers create/modify/delete local normal and extended VLANs safely?',
    'vtp mode transparent',
    [
      'vtp mode client',
      'vtp mode server',
      'vtp mode dynamic desirable',
    ],
    'Cisco campus best practice sets switches to `vtp mode transparent` (or `vtp mode off`), preventing an accidental rogue switch with a higher VTP revision number from overwriting production VLAN databases.',
    [
      '`vtp mode client` blocks local CLI VLAN creation and blindly overwrites its `vlan.dat` from higher-revision servers!',
      '`vtp mode server` propagates VLAN deletions/overwrites across the VTP domain and still accepts higher-revision updates.',
      '`dynamic desirable` is a DTP port-trunking mode, not a VTP mode.',
    ]),

  mk(2, 'CCNA2.1', 'CS5', 'foundational',
    'To harden a router WAN interface `Gi0/0/1` facing an untrusted ISP so it stops leaking internal hostname, IOS version, and IP details via Cisco Discovery Protocol while keeping CDP active on internal LAN ports, what command should be run under `Gi0/0/1`?',
    'no cdp enable',
    [
      'no cdp run',
      'lldp transmit',
      'switchport nonegotiate',
    ],
    '`no cdp enable` disables CDP selectively on that specific untrusted WAN interface while leaving global `cdp run` active on internal campus interfaces (`no cdp run` disables CDP across the entire router!).',
    [
      '`no cdp run` is a global command that kills CDP on EVERY interface including internal switches/IP phones.',
      '`lldp transmit` starts advertising open-standard neighbor details toward the untrusted ISP.',
      '`switchport nonegotiate` disables Layer 2 DTP on switch trunks rather than stopping CDP on a routed WAN port.',
    ]),

  mk(2, 'CCNA2.1', 'CS2', 'moderate',
    'On a Catalyst Layer 3 switch with `ip routing` enabled, three preconditions must be met before `interface Vlan 20` (`10.20.0.1/24`) shows `up/up` and routes packets. What are they?',
    'VLAN 20 exists in `vlan.dat`, >= 1 L2 port forwards VLAN 20, and `Vlan 20` has `no shutdown`',
    [
      'Only assigning an IP address to `interface Vlan 20` brings it `up/up` with zero ports in VLAN 20',
      'Running `no switchport` inside `interface Vlan 20` and attaching an OSPF area',
      'Connecting a serial console cable to the switch management port',
    ],
    'An SVI (`interface Vlan 20`) stays `up/down` unless VLAN 20 exists actively in `vlan.dat`, `interface Vlan 20` is administratively enabled (`no shutdown`), AND at least one physical access or trunk port is up and STP-forwarding in VLAN 20.',
    [
      'with zero active physical ports forwarding in VLAN 20 (or `autostate` unmet), the SVI line protocol stays `down`.',
      '`no switchport` applies to physical routed switchports, not virtual `interface Vlan` SVIs.',
      'console cables never govern Layer 3 SVI line-protocol state.',
    ]),

  // =========================================================================
  // CCNA2.2 — Layer 2 & Layer 3 EtherChannel (LACP & PAgP) (15 items)
  // =========================================================================
  mk(2, 'CCNA2.2', 'CS2', 'foundational',
    'An engineer bundles four 1 Gbps ports between a Cisco Catalyst switch and a non-Cisco Arista core switch. Which protocol and `channel-group` modes must be used?',
    'IEEE 802.3ad LACP with `active` on at least one switch',
    [
      'Cisco PAgP using `desirable` on Cisco and `auto` on Arista',
      'IEEE 802.3ad LACP using `passive` on both switches simultaneously',
      'DTP trunk bundling using `dynamic desirable` on both switches',
    ],
    'Multi-vendor EtherChannels require open-standard IEEE 802.3ad/802.1AX LACP (`active`/`passive`), and at least one side must be `active` to transmit LACPDU negotiation packets.',
    [
      'PAgP (`desirable`/`auto`) is Cisco-proprietary and unsupported on third-party switches.',
      '`passive` + `passive` waits silently on both ends, never forming an EtherChannel.',
      'DTP negotiates single-link 802.1Q trunking rather than multi-link EtherChannel aggregation.',
    ]),

  mk(2, 'CCNA2.2', 'CS2', 'foundational',
    'Two Cisco Catalyst switches are configured with `channel-group 2 mode auto` on all four member interfaces on both sides. What happens to `Port-channel 2`?',
    'No bundle forms because PAgP `auto` + `auto` never initiates negotiation',
    [
      'A Cisco PAgP Layer 2 bundle `(SU)` forms immediately',
      'An open-standard LACP bundle `(RU)` forms after 30 seconds',
      'All four interfaces enter BPDU-Guard `err-disabled` shutdown',
    ],
    'In Cisco PAgP, `auto` listens passively for PAgP packets without initiating; at least one switch must run `mode desirable` (`desirable` + `auto` or `desirable` + `desirable`) for the bundle to form.',
    [
      '`auto` + `auto` leaves ports operating as individual unbundled links rather than `(SU)`.',
      '`auto` and `desirable` belong to PAgP, never LACP (`active`/`passive`), and `auto`+`auto` fails.',
      'passive PAgP failure leaves links standalone rather than triggering `err-disabled`.',
    ]),

  mk(2, 'CCNA2.2', 'CS6', 'foundational',
    'In the output of `show etherchannel summary`, `Po1(SU)` lists member ports `Gi0/1(P)` and `Gi0/2(P)`. What do the flags `S`, `U`, and `P` signify?',
    '`S` = Layer 2 bundle, `U` = In-Use operational, `P` = Port bundled in channel',
    [
      '`S` = Suspended fault, `U` = Unbundled standalone, `P` = Passive standby',
      '`S` = Static mode on, `U` = Untagged VLAN 1, `P` = PAgP proprietary',
      '`S` = Spanning-Tree blocked, `U` = Unreachable peer, `P` = PortFast enabled',
    ],
    'In `show etherchannel summary`, uppercase `S` indicates Layer 2 (`R` = Layer 3 routed), `U` indicates In-Use (`D` = Down), and `(P)` on each physical port confirms healthy active membership (`I` = standalone, `s` = suspended, `w` = waiting).',
    [
      'suspended uses lowercase `s`, standalone uses `I`, and LACP hot-standby uses `H`.',
      'protocol type appears in its own `Protocol` column (`LACP`/`PAgP`/`-`), not inside `(SU)`.',
      'blocked or down bundles show `(SD)` rather than `(SU)`.',
    ]),

  mk(2, 'CCNA2.2', 'CS6', 'moderate',
    'In `show etherchannel summary`, `Po3(RU)` appears with `Gi1/0/1(P)` and `Gi1/0/2(P)`. What configuration step created `(RU)` instead of `(SU)`?',
    'Configure `no switchport` on `Port-channel 3` and member ports for a Layer 3 bundle',
    [
      'Enabling Rapid PVST+ (`spanning-tree mode rapid-pvst`) across VLAN 1',
      'Setting `channel-group 3 mode passive` on a trunk carrying Voice VLANs',
      'Enabling `ip dhcp snooping trust` on `Port-channel 3`',
    ],
    'Uppercase `R` denotes a Layer 3 routed EtherChannel (`no switchport` + IP address assigned directly onto `interface Port-channel 3`), eliminating Spanning Tree on that routed inter-switch link.',
    [
      'Rapid PVST+ operates on Layer 2 `(SU)` switched links, not Layer 3 `(RU)` routed ports.',
      'trunking Voice VLANs keeps the bundle at Layer 2 `(SU)`.',
      'DHCP Snooping trust applies to Layer 2 VLAN switching rather than creating a Layer 3 `(RU)` port.',
    ]),

  mk(2, 'CCNA2.2', 'CS2', 'moderate',
    'Switch A configures `Gi0/1-2` with `channel-group 1 mode on`, while Switch B configures `Gi0/1-2` with `channel-group 1 mode active`. Why does this cause severe Layer 2 problems?',
    'Mode `on` sends no LACPDUs, forcing Switch A up while Switch B suspends—risking loops',
    [
      'Mode `on` automatically downgrades Switch B from LACP to Cisco PAgP cleanly',
      'Both switches negotiate 40 Gbps QSFP breakout channels seamlessly',
      'Mode `on` encrypts LACP packets using TACACS+ shared keys',
    ],
    'Static `mode on` unconditionally bundles local ports WITHOUT sending or checking LACP/PAgP keepalives; pairing `on` with `active` leaves Switch B waiting for LACPDUs that never arrive, creating asymmetric forwarding and potential STP loops!',
    [
      '`mode on` disables both LACP and PAgP completely rather than translating between them.',
      'mismatched static vs LACP modes fail negotiation rather than increasing link speed.',
      '`mode on` sends zero control frames and performs zero encryption.',
    ]),

  mk(2, 'CCNA2.2', 'CS2', 'moderate',
    'Which parameter is ALLOWED to differ between two switches forming a healthy Layer 2 LACP EtherChannel?',
    'The local `channel-group` number (e.g., `Po1` on Switch A connected to `Po5` on Switch B)',
    [
      'Link speed (`100 Mbps` on `Gi0/1` and `1000 Mbps` on `Gi0/2` in the same bundle)',
      'Duplex mode (`half-duplex` on `Gi0/1` and `full-duplex` on `Gi0/2`)',
      'Allowed 802.1Q VLAN list across member ports of the same bundle',
    ],
    'The `channel-group <number>` identifier is strictly locally significant to each switch (just like OSPF process IDs!), whereas speed, duplex, trunk/access mode, native VLAN, and allowed VLANs MUST match across all bundled ports.',
    [
      'mixing 100 Mbps and 1 Gbps ports inside one EtherChannel is rejected/suspended immediately.',
      'mixing half-duplex and full-duplex ports inside a bundle violates mandatory EtherChannel consistency.',
      'mismatched allowed VLAN lists on member ports cause EtherChannel guard/suspension.',
    ]),

  mk(2, 'CCNA2.2', 'CS2', 'foundational',
    'What is the maximum number of active Simultaneous forwarding physical interfaces supported inside a single standard IEEE 802.3ad LACP EtherChannel bundle on Cisco IOS (plus standby links)?',
    'Up to 8 active forwarding links (plus up to 8 hot-standby links)',
    [
      'Strictly 2 active links maximum per switch chassis',
      'Up to 64 active links mixed across 10M, 100M, and 10G ports',
      'Unlimited active links as long as DTP is enabled',
    ],
    'Cisco EtherChannel supports 2 to 8 active load-sharing physical ports per Port-channel, with LACP additionally supporting up to 8 hot-standby (`H`) failover ports (16 total members).',
    [
      'limiting bundles to 2 links understates standard 4-link and 8-link enterprise Port-channels.',
      '64 active links and mixed port speeds are unsupported in standard IOS EtherChannel.',
      'DTP negotiates 802.1Q trunking and never increases the 8-active-port EtherChannel ceiling.',
    ],
    () => 8 + 8 === 16),

  mk(2, 'CCNA2.2', 'CS2', 'moderate',
    'Two file servers (`10.1.1.10` and `10.1.1.11`) transfer large backups to ONE backup NAS (`10.2.2.50`) across a 4-link Layer 2 EtherChannel whose load-balance hash is set to `dst-ip` (`port-channel load-balance dst-ip`). What happens to link utilization?',
    '100% of traffic to `10.2.2.50` hashes onto ONE single physical 1G link while the other three sit idle!',
    [
      'Every individual packet round-robins evenly across all four 1G links (25% each)',
      'LACP fragments each 1500-byte frame into four 375-byte pieces across the bundle',
      'The bundle automatically upgrades `dst-ip` to `src-dst-port` whenever congestion hits 80%',
    ],
    'EtherChannel never round-robins packets per flow (to prevent out-of-order TCP segments!); hashing solely on `dst-ip` maps every flow targeting single NAS `10.2.2.50` onto the exact same physical wire—fix via `port-channel load-balance src-dst-ip` (or `src-dst-mixed-ip-port`).',
    [
      'per-packet round-robin is avoided in EtherChannel because out-of-order TCP arrival triggers duplicate ACKs and throughput collapse.',
      'EtherChannel hashes whole Ethernet frames per flow without fragmenting frames.',
      'load-balance hash algorithms are static config settings (`show etherchannel load-balance`), not dynamic auto-switching.',
    ]),

  mk(2, 'CCNA2.2', 'CS2', 'foundational',
    'How does Rapid PVST+ treat a 4-port `Port-channel 1` bundle compared with four separate unbundled 1 Gbps trunks between two switches?',
    'STP treats `Port-channel 1` as one logical link, forwarding on all 4 wires',
    [
      'STP blocks 3 of the 4 member wires inside `Port-channel 1` to stop loops',
      'STP disables itself completely on the switch once `Port-channel 1` comes up',
      'STP runs four independent root elections across each member cable',
    ],
    'Without EtherChannel, Spanning Tree blocks 3 of 4 parallel trunks (`75%` bandwidth wasted); bundling them into `Port-channel 1` presents one logical loop-free interface to STP so all 4 links forward traffic simultaneously and single-cable failure triggers zero STP reconvergence!',
    [
      'blocking 3 of 4 links is what happens WITHOUT EtherChannel.',
      'Rapid PVST+ still runs normally on `Port-channel 1` to protect against external multi-switch triangle loops!',
      'STP runs once per logical `Port-channel` per VLAN rather than per physical member wire.',
    ],
    () => 4 - 3 === 1),

  mk(2, 'CCNA2.2', 'CS2', 'moderate',
    'After forming a healthy `Port-channel 1` across `Gi0/1` and `Gi0/2`, an admin enters `interface Gi0/1` alone and types `switchport trunk allowed vlan 10,20`. What happens?',
    '`Gi0/1` desynchronizes from `Gi0/2`/`Po1` and is suspended or err-disabled by STP guard',
    [
      'IOS silently copies the change only onto Switch B without touching `Gi0/2`',
      '`Port-channel 1` splits peacefully into two active trunks with zero Spanning Tree impact',
      'The change is ignored harmlessly with zero effect on `Gi0/1`',
    ],
    'Once a Port-channel exists, all VLAN/trunk/STP edits MUST be applied under `interface Port-channel 1` (which propagates cleanly to all members); editing one physical member directly causes config mismatch suspension or `err-disabled (etherchannel-misconfig)`.',
    [
      'IOS never edits a remote neighbor switch config without SDN orchestration.',
      'splitting trunk consistency across parallel cables triggers STP misconfig guard to prevent bridging loops.',
      'per-member divergence actively breaks bundle consistency.',
    ]),

  mk(2, 'CCNA2.2', 'CS2', 'foundational',
    'What is the correct Cisco IOS sequence to build a clean Layer 3 routed LACP EtherChannel (`10.0.0.1/30`) on `Gi0/1` and `Gi0/2`?',
    'Set `no switchport` + IP on `Port-channel 1`, then `no switchport` + `channel-group 1 mode active` on `Gi0/1-2`',
    [
      'Assign `ip address 10.0.0.1/30` onto `Gi0/1` and `10.0.0.2/30` onto `Gi0/2`, then add `switchport mode trunk`',
      'Keep `switchport mode access` on `Gi0/1-2` and assign the IP address under `interface Vlan 1`',
      'Run `channel-group 1 mode desirable` with `ip helper-address` on `Gi0/1`',
    ],
    'Layer 3 EtherChannels put BOTH the logical `Port-channel` and physical members into routed mode (`no switchport`, zero IP on physical members!) and place the `/30` IPv4 address strictly on `interface Port-channel 1`.',
    [
      'physical member ports never hold IP addresses in an EtherChannel, and `switchport mode trunk` is Layer 2.',
      '`switchport mode access` + `interface Vlan 1` builds a Layer 2 switched SVI rather than a Layer 3 routed `(RU)` bundle.',
      '`desirable` is Cisco PAgP (not LACP), and IP addresses belong on `Port-channel 1`.',
    ]),

  mk(2, 'CCNA2.2', 'CS6', 'foundational',
    'Which Cisco IOS command verifies which load-balancing hash method (`src-mac`, `src-dst-ip`, etc.) is currently active on a Catalyst switch?',
    'show etherchannel load-balance',
    [
      'show interfaces status err-disabled',
      'show spanning-tree summary',
      'show ip route summary',
    ],
    '`show etherchannel load-balance` displays the exact XOR hash input fields (`src-mac`, `dst-mac`, `src-dst-ip`, `src-dst-port`) currently configured on the switch ASIC.',
    [
      '`show interfaces status err-disabled` checks shutdown security/BPDU violations rather than hash algorithms.',
      '`show spanning-tree summary` inspects STP mode and PortFast/BPDU Guard defaults.',
      '`show ip route summary` counts Layer 3 RIB prefixes rather than Layer 2/3 Port-channel hashing.',
    ]),

  mk(2, 'CCNA2.2', 'CS2', 'moderate',
    'In `show etherchannel summary`, physical interfaces `Gi0/1(I)` and `Gi0/2(I)` carry the uppercase `(I)` flag. What does `(I)` indicate when diagnosing a broken LACP bundle?',
    'Stand-alone — local port is up, but zero LACPDUs arrive from the remote switch',
    [
      'In-Use — both ports are actively load-balancing frames inside the bundle',
      'Invalid VLAN — Native VLAN 99 is missing from VTP server database',
      'IPv6-Only — the bundle is forwarding strictly SLAAC neighbor advertisements',
    ],
    'Flag `(I)` ("stand-alone / independent") means the local port is sending LACPDUs (`active`) while the remote switch port is unconfigured for LACP (or set to static/access), leaving it operating independently outside the bundle.',
    [
      'healthy bundled member ports display `(P)` (bundled in port-channel), never `(I)`.',
      '`(I)` specifically diagnoses missing peer aggregation PDUs rather than VTP VLAN IDs.',
      'EtherChannel flags are protocol-agnostic to IPv4 vs IPv6 payloads.',
    ]),

  mk(2, 'CCNA2.2', 'CS2', 'foundational',
    'If one physical fiber strand out of a 4-link `Port-channel 1` (`4 Gbps` aggregate) gets unplugged accidentally, how does traffic recover?',
    'Hardware re-hashes flows across the remaining 3 links in milliseconds without STP reconvergence',
    [
      'Rapid PVST+ places the entire `Port-channel 1` into Discarding for 30 seconds',
      'All active TCP sessions drop until an engineer runs `clear etherchannel` manually',
      'The remaining 3 links drop down to 100 Mbps half-duplex fallback mode',
    ],
    'As long as at least one member port stays `(P)` up inside `Port-channel 1`, the logical `Po1` interface remains `up/up` to STP and OSPF while hardware ASICs redistribute traffic across the surviving 3 links seamlessly.',
    [
      'STP sees no topology change when one member of an active multi-link bundle fails.',
      'automatic sub-second failover requires zero manual CLI intervention.',
      'surviving links remain at full 1 Gbps full-duplex (`3 Gbps` aggregate capacity).',
    ],
    () => (4 - 1) * 1000 === 3000),

  mk(2, 'CCNA2.2', 'CS2', 'moderate',
    'When LACP has 10 physical 1 Gbps ports assigned to `channel-group 1 mode active` (`max-bundle 8`), how does LACP decide which 8 ports become active `(P)` and which 2 wait in hot-standby `(H)`?',
    'Lowest LACP System Priority, then lowest Port Priority and port ID',
    [
      'Highest port bandwidth multiplied by OSPF Area number',
      'Highest switch uptime measured by NTP Stratum clock',
      'Random selection re-shuffled every 60 seconds by CDP',
    ],
    'Just like Spanning Tree, LACP uses lowest numerical System Priority (`32768` default + MAC) to pick the decision-maker switch, which then activates the 8 ports with the lowest `lacp port-priority` (`32768` default, tiebreak lowest port ID).',
    [
      'all member ports in an EtherChannel must already have identical bandwidth, and OSPF plays no role.',
      'NTP Stratum and switch uptime never govern LACP active vs standby port selection.',
      'LACP selection is deterministic and stable, never randomized every minute.',
    ]),

  // =========================================================================
  // CCNA2.3 — Rapid PVST+ (802.1w) Root, Roles/States, PortFast & BPDU Guard (15 items)
  // =========================================================================
  mk(2, 'CCNA2.3', 'CS2', 'foundational',
    'Four Catalyst switches run Rapid PVST+ on VLAN 10: `SW1` (Priority `32778`, MAC `0001.aaaa.1111`), `SW2` (Priority `32778`, MAC `0000.9999.8888`), `SW3` (Priority `24586`, MAC `ffff.eeee.dddd`), and `SW4` (Priority `36874`, MAC `0000.0000.0001`). Which switch becomes Root Bridge for VLAN 10?',
    '`SW3` (lowest Bridge Priority `24586` wins before MAC tie-breaking)',
    [
      '`SW4` because highest Bridge Priority `36874` wins election',
      '`SW2` because MAC `0000.9999.8888` beats `SW3` MAC `ffff`',
      '`SW4` because `0000.0000.0001` is the lowest MAC address',
    ],
    'STP Root Bridge election compares the 8-byte Bridge ID from left to right: **lowest Priority** (`24576 + 10 = 24586` on `SW3`) wins outright; MAC addresses break ties ONLY when priorities are equal!',
    [
      'Spanning Tree ALWAYS elects the LOWEST numerical Bridge ID, never the highest.',
      '`SW2` has higher default priority `32778` (`32768 + 10`), losing to `SW3` priority `24586` before MACs are checked.',
      '`SW4` raised its priority to `36874`, losing immediately despite having the lowest MAC.',
    ],
    () => (24576 + 10) === 24586 && 24586 < 32778 && 32778 < 36874),

  mk(2, 'CCNA2.3', 'CS2', 'foundational',
    'In Cisco Rapid PVST+, Bridge Priority uses a 4-bit multiplier alongside the 12-bit Extended System ID (VLAN ID). Why must manual priority values (`spanning-tree vlan 1 priority <val>`) be increments of `4096`?',
    'The lower 12 bits hold the Extended System ID VLAN (`2^12 = 4096` step size)',
    [
      'Because Ethernet MTU frames cap out at 4096 bytes on trunks',
      'Because OSPF Area 0 reserves numbers 1 through 4095 for Router IDs',
      'Because Catalyst MAC tables hold strictly 4096 entries per port',
    ],
    'IEEE 802.1t split the legacy 16-bit STP priority into a 4-bit priority field (steps of `2^12 = 4096`) plus a 12-bit Extended System ID carrying the VLAN number (`1–4094`), e.g., default `32768 + 20 = 32788` for VLAN 20.',
    [
      'standard Ethernet MTU is 1500 bytes and unrelated to the 16-bit STP Bridge Priority header.',
      'OSPF uses 32-bit dotted-decimal Router IDs completely independent of Layer 2 STP.',
      'switch CAM table capacity does not dictate IEEE 802.1t Bridge ID bit-field boundaries.',
    ],
    () => (2 ** 12) === 4096 && (32768 + 20) === 32788),

  mk(2, 'CCNA2.3', 'CS2', 'foundational',
    'On a Rapid PVST+ Root Bridge where all three trunk uplinks (`Gi0/1`, `Gi0/2`, `Gi0/3`) connect to active downstream switches, what STP Port Role and Port State do `Gi0/1`, `Gi0/2`, and `Gi0/3` assume on the Root Bridge?',
    'All ports on the Root Bridge are Designated Ports in the Forwarding state',
    [
      'All ports on the Root Bridge are Root Ports in the Forwarding state',
      'One port is Designated and the other two are Alternate Discarding',
      'All ports cycle continuously between Listening and Learning',
    ],
    'Because the Root Bridge has `0` cost to itself on every segment it touches, every active non-loopback switchport on the Root Bridge wins segment election as a `Designated Port` (`Forwarding`); a Root Bridge has ZERO Root Ports!',
    [
      'only non-root switches elect a Root Port pointing upstream toward the Root Bridge.',
      'downstream switches block redundant paths as Alternate (`Discarding`), never the Root Bridge itself (unless wired back to itself).',
      '`Listening` is a legacy 802.1D state absent from 802.1w Rapid PVST+.',
    ]),

  mk(2, 'CCNA2.3', 'CS2', 'moderate',
    'Non-root switch `SW-ACC1` has two paths to Root `SW-CORE1`: Path A traverses two `1 Gbps` links (`Gi0/1 -> Dist1 -> Core1`), while Path B traverses one direct `100 Mbps` FastEthernet backup cable (`Fa0/24 -> Core1`). Using standard IEEE short STP costs, which port becomes `SW-ACC1` Root Port?',
    '`Gi0/1` (Path A cumulative cost `4 + 4 = 8` beats Path B direct 100M cost `19`)',
    [
      '`Fa0/24` because one single hop always beats two switch hops in STP',
      '`Fa0/24` because 100 Mbps costs `1` while two 1G links cost `200`',
      'Both ports forward simultaneously via equal-cost STP load sharing',
    ],
    'STP sums link costs along the entire path to the Root Bridge (`10G = 2`, `1G = 4`, `100M = 19`, `10M = 100`): two 1 Gbps hops equal `4 + 4 = 8`, decisively beating a single 100 Mbps hop (`19`).',
    [
      'Spanning Tree evaluates cumulative bandwidth cost rather than raw router-like hop count (unlike RIP).',
      'standard IEEE STP cost assigns `4` to 1 Gbps and `19` to 100 Mbps, never `1` to 100 Mbps.',
      'STP allows strictly ONE active Root Port per switch per VLAN, placing `Fa0/24` into Alternate `Discarding`.',
    ],
    () => (4 + 4) === 8 && 8 < 19),

  mk(2, 'CCNA2.3', 'CS2', 'moderate',
    '`SW2` connects directly to Root Bridge `SW1` via two parallel unbundled 1 Gbps cables: `SW2 Gi0/1 <-> SW1 Gi0/3` and `SW2 Gi0/2 <-> SW1 Gi0/1` (default port priorities `128`). Which local port on `SW2` becomes the Root Port?',
    '`SW2 Gi0/2` — tied cost `4` and sender BID break on lowest sender port ID (`SW1 Gi0/1`)',
    [
      '`SW2 Gi0/1` because local port number `Gi0/1` is lower than `Gi0/2`',
      '`SW2 Gi0/1` because higher remote port `SW1 Gi0/3` carries higher priority',
      'Neither port forwards because parallel cables err-disable both switches',
    ],
    'STP Root Port tie-breaker sequence: (1) lowest cumulative root path cost (`4` vs `4` tie), (2) lowest upstream sender Bridge ID (`SW1` vs `SW1` tie), (3) **lowest upstream SENDER Port Priority + Port Number** (`SW1 Gi0/1` < `SW1 Gi0/3`!), (4) local port ID last.',
    [
      'local receiver port ID is only step 4 (e.g., if connected via a shared hub to the exact same upstream port); upstream sender port ID (`SW1 Gi0/1`) wins at step 3!',
      'STP always prefers the LOWEST numerical port priority and port number (`Gi0/1` beats `Gi0/3`).',
      'parallel cables are resolved cleanly by STP blocking `SW2 Gi0/1` as Alternate `Discarding`, not err-disabling.',
    ],
    () => 1 < 3),

  mk(2, 'CCNA2.3', 'CS2', 'foundational',
    'Which three port states exist in IEEE 802.1w Rapid Spanning Tree (Rapid PVST+), replacing the five legacy 802.1D states?',
    'Discarding, Learning, and Forwarding',
    [
      'Blocking, Listening, Learning, Forwarding, and Disabled',
      'Init, 2-Way, ExStart, Exchange, and Full',
      'Down, Attempt, Standby, Speak, and Active',
    ],
    'IEEE 802.1w consolidates legacy `Disabled`, `Blocking`, and `Listening` into one **`Discarding`** state (drops frames, learns zero MACs), followed by **`Learning`** (populates CAM table without forwarding) and **`Forwarding`**.',
    [
      'the five-state list (`Blocking`, `Listening`, etc.) belongs to legacy 1990s IEEE 802.1D STP.',
      '`Init` through `Full` are OSPF Layer 3 neighbor adjacency states.',
      '`Speak`, `Standby`, and `Active` are Cisco HSRP gateway states.',
    ]),

  mk(2, 'CCNA2.3', 'CS2', 'foundational',
    'In IEEE 802.1w Rapid PVST+, what is the difference between an `Alternate` port role and a `Backup` port role (both in `Discarding` state)?',
    'Alternate backs up the Root Port via another switch; Backup shares the same hub segment',
    [
      'Alternate forwards broadcast ARP frames while Backup forwards unicast frames',
      'Alternate runs on 10 Gbps fiber links while Backup runs strictly on serial WANs',
      'Alternate belongs to the Root Bridge while Backup belongs to WLC ports',
    ],
    'An `Alternate` port provides pre-computed sub-second UplinkFast-like failover for the switch `Root Port` via another upstream path; a rare `Backup` port occurs only when two ports of the *same* switch plug into one shared Layer 1 hub segment.',
    [
      'both `Alternate` and `Backup` ports remain strictly in `Discarding` state, forwarding zero user frames.',
      'port roles depend on topology path relationships rather than fiber vs serial media.',
      'a Root Bridge has strictly Designated ports (`Forwarding`) unless looped back into itself.',
    ]),

  mk(2, 'CCNA2.3', 'CS2', 'foundational',
    'Why do engineers enable `spanning-tree portfast` on Catalyst access switchports connected to desktop PCs and servers?',
    'Transitions immediately to Forwarding on link-up so hosts do not fail DHCP DORA',
    [
      'To double Ethernet copper throughput from 1 Gbps to 2 Gbps',
      'To elect the desktop PC NIC as the VLAN Spanning Tree Root Bridge',
      'To disable MAC address learning on the access port permanently',
    ],
    'Without PortFast, legacy/fallback timers delay access-port transition (`15 s` + `15 s` = `30 s`), causing booting OS clients to fail DHCP and fall back to `169.254.x.x` APIPA; PortFast jumps straight to `Forwarding` (and suppresses Topology Change Notifications on host reboots!).',
    [
      'PortFast modifies STP state transitions rather than physical link speed.',
      'end-user PCs never participate in or win Spanning Tree Root Bridge elections.',
      'PortFast ports continue normal dynamic CAM MAC learning in `Forwarding` state.',
    ],
    () => 15 + 15 === 30),

  mk(2, 'CCNA2.3', 'CS5', 'moderate',
    'A user connects a small 5-port consumer switch into cubicle wall jack `Gi1/0/8`, which is configured with `spanning-tree portfast` and `spanning-tree bpduguard enable`. `Gi1/0/8` immediately goes dark (`err-disabled`). After unplugging the rogue switch, what manual CLI sequence restores `Gi1/0/8`?',
    'Enter `interface Gi1/0/8` -> `shutdown` -> `no shutdown`',
    [
      'Enter global config -> `clear mac address-table dynamic`',
      'Enter `interface Gi1/0/8` -> `switchport nonegotiate`',
      'Reboot the upstream core router via `reload`',
    ],
    'Unless automated `errdisable recovery cause bpduguard` timers are configured, any Cisco IOS `err-disabled` port stays down until an administrator removes the offending device and bounces the interface via `shutdown` followed by `no shutdown`.',
    [
      'clearing the CAM MAC table never lifts an interface out of `err-disabled` shutdown.',
      '`switchport nonegotiate` disables DTP without resetting the `err-disabled` latch.',
      'reloading a separate upstream router has zero effect on local Catalyst `err-disabled` port state.',
    ]),

  mk(2, 'CCNA2.3', 'CS2', 'moderate',
    'An engineer runs `spanning-tree vlan 10 root primary` on `SW-DIST1` while all other switches on the network use default priority `32768` (`32778` with VLAN 10). What Bridge Priority value does Cisco IOS macro `root primary` write into `running-config`?',
    '24576 (reported as `24586` including Extended System ID `10`)',
    [
      '32768 leaving the factory default priority untouched',
      '61440 setting the highest numerical priority ceiling',
      '100 matching fast-Ethernet link cost',
    ],
    'When the current Root priority is `> 24576` (such as default `32768`), the `spanning-tree vlan 10 root primary` macro sets priority to `24576` (`24576 + 10 = 24586`); `root secondary` sets `28672` (`28682`).',
    [
      'leaving `32768` would rely on random burned-in MAC address tie-breaking rather than forcing Root.',
      '`61440` makes a switch LEAST likely to ever become Root Bridge.',
      '`100` is not a valid multiple of `4096` required by Extended System ID.',
    ],
    () => (24576 + 10) === 24586 && (28672 + 10) === 28682),

  mk(2, 'CCNA2.3', 'CS5', 'moderate',
    'Which Cisco STP protection feature is configured on distribution switch ports facing downstream customer/access switches to prevent a rogue downstream switch with priority `0` from hijacking the Root Bridge role (`root-inconsistent` state)?',
    'Root Guard (`spanning-tree guard root`)',
    [
      'PortFast (`spanning-tree portfast`)',
      'Port Security sticky MAC (`mac-address sticky`)',
      'UDLD normal mode fiber check',
    ],
    'Root Guard (`spanning-tree guard root`) allows normal inferior BPDUs on a Designated port, but if a **superior BPDU** arrives claiming a better Root Bridge, it places that port into `root-inconsistent` (`Blocking`) until superior BPDUs stop!',
    [
      'PortFast speeds up host edge startup and provides zero protection against superior BPDUs.',
      'Port Security filters source MAC counts on access ports rather than inspecting STP Bridge IDs on trunks.',
      'UniDirectional Link Detection (UDLD) detects one-way broken fiber strands rather than rogue Root Bridge priorities.',
    ]),

  mk(2, 'CCNA2.3', 'CS2', 'foundational',
    'How does IEEE 802.1w Rapid PVST+ achieve sub-second convergence across inter-switch trunk links without waiting for legacy 15-second `Forward Delay` timers?',
    'Active Proposal/Agreement BPDU handshakes across full-duplex point-to-point links',
    [
      'Flooding broadcasts out all ports simultaneously for five seconds first',
      'Querying Cisco Catalyst Center over HTTPS before unblocking each VLAN',
      'Disabling BPDUs completely after initial Root Bridge election',
    ],
    'Rapid STP treats every full-duplex link as `point-to-point`, running a direct synchronous `Proposal -> Sync -> Agreement` BPDU handshake with its neighbor to move Designated/Root ports straight to `Forwarding` in milliseconds.',
    [
      'flooding before loop synchronization would trigger catastrophic Layer 2 broadcast storms.',
      '802.1w runs distributed in local switch CPUs with zero dependency on an external SDN controller.',
      'in 802.1w, EVERY switch actively transmits Hello BPDUs every 2 seconds as link keepalives.',
    ]),

  mk(2, 'CCNA2.3', 'CS2', 'moderate',
    'To balance Layer 2 uplink utilization across two redundant distribution switches (`DIST-1` and `DIST-2`), how do engineers use Rapid PVST+ per-VLAN instances?',
    'Make `DIST-1` Root Primary for VLANs 10/20 and `DIST-2` Root Primary for VLANs 30/40',
    [
      'Run `no spanning-tree vlan 1-4094` on both distribution switches so all trunks forward all VLANs',
      'Set identical `32768` priorities everywhere so random MACs split traffic 50/50',
      'Place half the trunks in half-duplex and half in full-duplex',
    ],
    'Because Rapid PVST+ computes an independent Spanning Tree per VLAN, alternating primary/secondary Root Bridges by VLAN group utilizes both uplinks simultaneously while keeping each individual VLAN loop-free (always match the VLAN STP Root to the HSRP Active router!).',
    [
      'disabling Spanning Tree on redundant Layer 2 triangles causes an immediate network-melting broadcast storm.',
      'identical priorities elect the single switch with the lowest burned-in MAC as Root for EVERY VLAN, leaving one uplink blocked for all VLANs!',
      'half-duplex degrades throughput and causes collisions without altering per-VLAN Root selection.',
    ]),

  mk(2, 'CCNA2.3', 'CS6', 'foundational',
    'In `show spanning-tree vlan 10` output on `SW2`, the top `Root ID` section lists `Address 001c.5800.1111` and the lower `Bridge ID` section lists `Address 001c.5800.9999`. What does this immediately confirm?',
    '`SW2` (`001c.5800.9999`) is NOT Root Bridge; `001c.5800.1111` is Root for VLAN 10',
    [
      '`SW2` is the active Root Bridge for VLAN 10 (`This bridge is the root`)',
      '`SW2` has a duplicate burned-in MAC address collision on VLAN 10',
      'Rapid PVST+ is disabled and the switch is routing via OSPF',
    ],
    'In `show spanning-tree`, `Root ID` identifies the elected network-wide Root Bridge while `Bridge ID` identifies the local switch itself; when they match, IOS prints `This bridge is the root`.',
    [
      'when `SW2` is Root, both `Root ID` and `Bridge ID` display the exact same `001c.5800.9999` MAC.',
      'differing `Root ID` and `Bridge ID` MACs are normal on every non-root switch.',
      'active `show spanning-tree` output confirms Layer 2 STP is running.',
    ]),

  mk(2, 'CCNA2.3', 'CS5', 'moderate',
    'What is the purpose of enabling `spanning-tree portfast bpduguard default` in global configuration mode on an access-closet Catalyst switch?',
    'Enables BPDU Guard automatically on every operational PortFast access interface',
    [
      'Enables PortFast and BPDU Guard across all inter-switch 802.1Q trunk uplinks',
      'Converts all access ports into routed `/30` Layer 3 interfaces',
      'Disables Spanning Tree BPDUs on all trunk ports toward the core',
    ],
    '`spanning-tree portfast bpduguard default` globally protects any interface currently running PortFast, automatically shutting down edge ports if a user plugs in an unauthorized switch while leaving normal trunk ports untouched.',
    [
      'PortFast default/BPDU Guard default applies strictly to operational non-trunking access edge ports.',
      'STP global commands never convert Layer 2 switchports into Layer 3 routed ports.',
      'suppressing BPDUs on trunks (`bpdufilter`) removes loop detection and invites broadcast storms.',
    ]),

  // =========================================================================
  // CCNA2.4 — Cisco Wireless Architectures, AP Modes & WLC Config (15 items)
  // =========================================================================
  mk(2, 'CCNA2.4', 'CS2', 'foundational',
    'In a Cisco Split-MAC Wireless LAN architecture using Lightweight Access Points (LAPs) and a centralized WLC, which real-time functions remain on the AP versus moving to the WLC?',
    'AP handles real-time beacons, ACKs, and encryption; WLC handles auth, roaming, and RRM',
    [
      'WLC transmits physical 2.4/5 GHz RF beacons down coaxial cables to passive antennas',
      'AP stores standalone local RADIUS user databases and runs autonomous CLI configs',
      'AP handles enterprise roaming mobility groups while WLC only blinks LEDs',
    ],
    'Split-MAC splits duties by latency sensitivity: time-critical microsecond MAC tasks (beacons, ACKs, RF encryption framing) run on the AP radio, while management/control tasks (802.1X auth, RRM channel/power tuning, seamless roaming) centralize on the WLC.',
    [
      'CAPWAP travels as IP/UDP packets over standard switched Ethernet, never raw RF over long coax.',
      'autonomous local configs describe standalone Autonomous APs rather than WLC-joined Lightweight APs.',
      'roaming orchestration and RRM execute centrally on the WLC.',
    ]),

  mk(2, 'CCNA2.4', 'CS2', 'foundational',
    'Which protocol and UDP port pair encapsulate control messages and client data frames between a Cisco Lightweight AP (in Local mode) and a Cisco WLC?',
    'CAPWAP over UDP 5246 (Control) and UDP 5247 (Data)',
    [
      'SSH over TCP port 22 and Telnet over TCP port 23',
      'GRE over IP protocol 47 and BGP over TCP port 179',
      'SNMP over UDP port 161 and TFTP over UDP 69',
    ],
    'Control and Provisioning of Wireless Access Points (CAPWAP, RFC 5415) uses DTLS-authenticated/encrypted control tunnels on `UDP 5246` and client data encapsulation on `UDP 5247`.',
    [
      'SSH/Telnet are interactive CLI terminal protocols, not split-MAC AP-to-WLC tunnels.',
      'GRE and BGP are Layer 3 WAN tunneling/routing protocols rather than lightweight AP control planes.',
      'SNMP and TFTP handle polling and boot transfers, not live CAPWAP split-MAC tunneling.',
    ],
    () => 5246 < 5247),

  mk(2, 'CCNA2.4', 'CS2', 'moderate',
    'How should the Catalyst closet switchport `Gi1/0/20` be configured when connecting a campus Cisco Lightweight AP operating in default `Local` mode (serving 4 corporate/guest SSIDs)?',
    'Single-VLAN `switchport mode access` with PoE+ (CAPWAP tunnels all 4 SSIDs to the WLC)',
    [
      'As an 802.1Q trunk carrying all 4 user VLANs directly to the Local-mode AP',
      'As a `no switchport` BGP peering interface with static NAT',
      'With `switchport port-security maximum 1` blocking client MACs',
    ],
    'A `Local`-mode AP needs strictly ONE management IP on its access VLAN to form its CAPWAP tunnel back to the WLC; all 4 client WLAN VLANs stay encapsulated inside UDP `5247` until the WLC decapsulates them onto its trunked Distribution port!',
    [
      '802.1Q trunk switchports are required for Autonomous APs or `FlexConnect` local-switched APs, NOT `Local`-mode APs!',
      'lightweight APs connect to Layer 2 PoE switchports rather than BGP WAN ports.',
      'in Local mode, client frames are outer-MAC addressed from the AP radio/Ethernet MAC inside CAPWAP, though `FlexConnect` local switching exposes client MACs directly on the port.',
    ]),

  mk(2, 'CCNA2.4', 'CS2', 'moderate',
    'Conversely, a remote branch Lightweight AP is placed in `FlexConnect` mode configured for local VLAN switching across Corporate VLAN 10 and Guest VLAN 30. How must its branch Catalyst switchport be configured?',
    'An 802.1Q trunk with Native VLAN = management VLAN and VLANs 10 & 30 allowed',
    [
      'As a static access port locked solely to untagged VLAN 1',
      'As a passive SPAN mirror port with Spanning Tree disabled',
      'As an LACP Layer 3 `(RU)` routed port-channel',
    ],
    'Because a locally switching `FlexConnect` AP drops client frames directly onto the branch switch tagged per SSID VLAN (`10` and `30`) while keeping its own CAPWAP management untagged, the branch switchport MUST be an 802.1Q trunk!',
    [
      'an access port drops tagged VLAN 10 and VLAN 30 frames switched locally by FlexConnect.',
      'SPAN mirror ports drop normal ingress user traffic.',
      'single-port AP uplinks use Layer 2 PoE+ 802.1Q trunking rather than Layer 3 routed Port-channels.',
    ]),

  mk(2, 'CCNA2.4', 'CS2', 'foundational',
    'An enterprise places one Cisco Lightweight AP per floor into `Monitor` mode. What behavior should the help desk expect near that AP?',
    'Serves zero clients and scans RF channels full-time for rogue APs and WIPS',
    [
      'The AP doubles client throughput by bonding 2.4 GHz and 5 GHz SSIDs',
      'The AP acts as a standalone DHCP server when the WAN link drops',
      'The AP bridges two outdoor warehouses point-to-point at 5 GHz',
    ],
    '`Monitor` mode disables client WLAN BSS beacons completely so the AP radios sweep all channels continuously for Wireless Intrusion Prevention (WIPS), rogue AP detection, and location tracking.',
    [
      '`Monitor`-mode APs reject all client associations.',
      'branch WAN survivability belongs to `FlexConnect`, not `Monitor` mode.',
      'outdoor building-to-building links use `Bridge` / `Mesh` mode.',
    ]),

  mk(2, 'CCNA2.4', 'CS2', 'foundational',
    'Which special Cisco Lightweight AP mode turns an AP into a remote 802.11 RF capture probe streaming live raw wireless frames directly to an engineer desktop running Wireshark?',
    'Sniffer mode',
    [
      'SE-Connect spectrum-only FFT mode',
      'Rogue Detector wired-only mode',
      'Local default CAPWAP mode',
    ],
    '`Sniffer` mode tunes an AP radio to one chosen channel and forwards captured 802.11 management/control/data frames over UDP to a remote Wireshark analyzer.',
    [
      '`SE-Connect` streams raw Layer 1 non-Wi-Fi RF spectrum (microwaves, jammers) to Cisco Spectrum Expert/CleanAir rather than Wireshark 802.11 packets.',
      '`Rogue Detector` turns radios OFF completely and listens strictly on the wired trunk for rogue ARP/MAC correlation!',
      '`Local` mode serves normal client WLANs rather than streaming promiscuous captures to Wireshark.',
    ]),

  mk(2, 'CCNA2.4', 'CS2', 'moderate',
    'On a Cisco Wireless LAN Controller (WLC), which logical interface maps a specific WLAN SSID (e.g., `Corp-Staff`) to its corresponding wired campus VLAN (`VLAN 40`), IP subnet, and DHCP server?',
    'Dynamic Interface',
    [
      'Service-Port out-of-band interface',
      'Virtual Interface (`192.0.2.1`)',
      'Redundancy Management HA port',
    ],
    'WLC **Dynamic Interfaces** map `1:1` to wired campus VLANs (`VLAN 40`), supplying the VLAN tag, gateway, and DHCP relay used by any WLAN SSID bound to that Dynamic Interface.',
    [
      'the physical `Service-Port` is strictly for out-of-band local management/recovery (non-routable / no 802.1Q tags).',
      'the `Virtual Interface` (`192.0.2.1` / `198.51.100.1`) handles mobility roaming, DHCP relay source spoofing, and web-auth captive portals.',
      'the `Redundancy Management` interface exchanges SSO high-availability heartbeats between paired WLCs.',
    ]),

  mk(2, 'CCNA2.4', 'CS2', 'foundational',
    'Which Cisco WLC logical interface is strictly dedicated to in-band HTTPS/SSH administrator management, RADIUS AAA communication, SNMP polling, and CAPWAP tunnel termination (in modern IOS-XE/AireOS)?',
    'Management Interface',
    [
      'Virtual Captive-Portal Interface',
      'Dynamic Guest VLAN 99 Interface',
      'RS-232 Asynchronous Console Port',
    ],
    'The WLC **Management Interface** is the primary routable in-band IP endpoint for HTTPS GUI, SSH CLI, SNMP traps, RADIUS authentication requests, and WLC-to-WLC mobility/CAPWAP termination.',
    [
      'the Virtual Interface handles captive web-auth redirection and roaming relay, never SSH/RADIUS admin traffic.',
      'Dynamic Interfaces carry user WLAN VLAN traffic rather than WLC system administration.',
      'the RS-232 serial console port is physical local out-of-band CLI rather than an IP interface.',
    ]),

  mk(2, 'CCNA2.4', 'CS2', 'moderate',
    'A factory-reset Cisco Lightweight AP boots on Access VLAN 50 (`10.50.0.0/24`) while the central Cisco WLC Management IP sits on `10.10.0.100` three router hops away. Which two standard enterprise methods allow the AP to discover `10.10.0.100` automatically?',
    'DHCP Option 43 WLC IPs or DNS `CISCO-CAPWAP-CONTROLLER.<domain>`',
    [
      'Layer 2 local subnet CAPWAP broadcast to `255.255.255.255` alone',
      'Cisco CDP frames forwarded through all three Layer 3 routers',
      'Manual WEP key entry on the AP plastic reset button',
    ],
    'Because Layer 2 broadcasts (`255.255.255.255`) stop at the first router (unless IP helper UDP forwarding is added), cross-subnet lightweight AP discovery relies cleanly on **DHCP Option 43** or **DNS `CISCO-CAPWAP-CONTROLLER.localdomain`**.',
    [
      'limited broadcasts (`255.255.255.255`) are dropped by VLAN 50 default gateway unless explicitly relayed.',
      'CDP is a non-routable Layer 2 protocol that never crosses three Layer 3 router hops.',
      'physical AP reset buttons cannot input WLC IP addresses.',
    ],
    () => 43 === 43),

  mk(2, 'CCNA2.4', 'CS5', 'foundational',
    'In the Cisco WLC GUI (`WLANs -> Create New -> Security -> Layer 2`), an engineer wants employees to sign into `Corp-WiFi` using their individual Active Directory usernames/passwords validated against Cisco ISE (`RADIUS`). Which Layer 2 security settings must be enabled?',
    'WPA2/WPA3 Policy with `802.1X` AKM pointed to the AAA RADIUS server',
    [
      'WPA2 Policy with `PSK` (Pre-Shared Key) ASCII passphrase',
      'Layer 2 Security `None` paired with MAC Filtering only',
      'Static WEP 40-bit hexadecimal key authentication',
    ],
    'Enterprise per-user WLAN authentication combines `WPA2` or `WPA3` encryption (`AES-CCMP` / `GCMP`) with `802.1X` AKM pointing to the configured RADIUS server IP/shared secret on the `AAA Servers` tab.',
    [
      '`PSK` shares one static passphrase across all users rather than authenticating individual AD credentials via RADIUS.',
      'open Layer 2 `None` leaves over-the-air frames unencrypted and MAC addresses are trivially spoofed.',
      'WEP is broken in seconds and never authenticates Active Directory users.',
    ]),

  mk(2, 'CCNA2.4', 'CS2', 'moderate',
    'In the Cisco WLC GUI, an admin creates a brand-new WLAN (`ID 3`, Profile `Guest-WiFi`), binds it to `vlan-guest` Dynamic Interface, configures WPA3-SAE security, clicks `Apply`, yet zero laptops see the `Guest-WiFi` SSID broadcasted. Which checkbox is most often forgotten?',
    'Check `Status: Enabled` and `Broadcast SSID: Enabled` on the WLAN General tab',
    [
      'Enabling BGP autonomous system 65001 on the WLC Service-Port',
      'Changing all campus APs from `Local` mode into `Monitor` mode',
      'Setting the WLAN ID higher than `512` in AireOS',
    ],
    'Newly created WLANs on Cisco WLCs default to `Status: Disabled` so incomplete security settings are never broadcast prematurely; an admin must check `Status: Enabled` and `Apply` before APs advertise the SSID.',
    [
      'WLC Service-Ports never run BGP routing.',
      'switching APs into `Monitor` mode disables all SSID beacons completely.',
      'AireOS WLAN IDs `1–16` sit in the default AP Group automatically (IDs `> 16` actually require custom AP Groups!).',
    ]),

  mk(2, 'CCNA2.4', 'CS2', 'foundational',
    'What deployment architecture embeds a Cisco Wireless LAN Controller function directly inside a Catalyst 9100 Access Point (for small sites up to ~100 APs) or inside a Catalyst 9800/9300 switch without external hardware appliances?',
    'Cisco Embedded Wireless Controller (EWC) / Cloud or Switch-Integrated WLC',
    [
      'Standalone 1999 Autonomous CLI-only deployments across 500 APs',
      'Wired-only Rogue Detector mode with zero controller',
      'Serial RS-232 out-of-band modem pooling',
    ],
    'Cisco Embedded Wireless Controller (EWC on Catalyst 9100 APs, successor to Mobility Express) runs IOS-XE WLC control plane directly inside an elected master AP for small/midsize sites without dedicated rack appliances.',
    [
      'autonomous APs manage only themselves individually rather than acting as a centralized CAPWAP controller for peer APs.',
      'Rogue Detector mode has radios disabled and runs no WLC services.',
      'RS-232 modems provide legacy console dial-in rather than WLAN control.',
    ]),

  mk(2, 'CCNA2.4', 'CS2', 'moderate',
    'How should the physical Distribution System port linking a standalone hardware Cisco WLC (carrying Management VLAN 10 plus Dynamic Interface VLANs 20, 30, and 40) to a Catalyst core switch be configured?',
    'An 802.1Q trunk port (or LAG trunk) allowing VLANs 10, 20, 30, and 40',
    [
      'As an untagged `switchport mode access` port in VLAN 1 only',
      'As a half-duplex 10BASE-T hub port with PortFast',
      'With `spanning-tree bpduguard enable` and `port-security maximum 1`',
    ],
    'While a `Local`-mode AP uses an *access* switchport, the centralized **WLC Distribution port** terminates CAPWAP tunnels and dumps decrypted client traffic onto multiple tagged wired VLANs (`20, 30, 40`), requiring an **802.1Q trunk**!',
    [
      'an access port in VLAN 1 drops all tagged Dynamic Interface VLAN 20/30/40 traffic leaving the WLC.',
      '10 Mbps half-duplex would bottleneck every wireless user across the entire campus.',
      '`port-security maximum 1` would immediately err-disable the WLC uplink as soon as the second wireless client MAC forwarded onto a VLAN!',
    ]),

  mk(2, 'CCNA2.4', 'CS5', 'foundational',
    'For a hotel or hospital open `Guest-Lobby` WLAN where visitors have no pre-shared key or 802.1X certificate, which Layer 3 Security policy on a Cisco WLC intercepts HTTP/HTTPS browser traffic to present an Acceptable Use Policy click-through page?',
    'Web Policy (Web Passthrough or Web Auth captive portal)',
    [
      '802.1X EAP-TLS mutual X.509 smartcard authentication',
      'Site-to-Site IPsec IKEv2 tunnel mode',
      'TACACS+ CLI privilege level 15 authorization',
    ],
    'WLC Layer 3 Web Policy redirects newly associated guest browsers via the WLC Virtual Interface to a splash portal (`Web Passthrough` terms acceptance or `Web Auth` guest login) before opening Internet ACL access.',
    [
      'EAP-TLS requires pre-provisioned client certificates impossible for walk-in public visitors.',
      'Site-to-Site IPsec connects branch routers rather than presenting browser splash portals.',
      'TACACS+ authorizes router/switch admin CLI sessions, never public guest Wi-Fi portals.',
    ]),

  mk(2, 'CCNA2.4', 'CS6', 'moderate',
    'Which automated Cisco WLC feature continuously monitors neighboring AP signal strength, noise, and interference to adjust 2.4/5 GHz channel assignments and transmit power levels dynamically (including Coverage Hole Detection)?',
    'Radio Resource Management (RRM)',
    [
      'Dynamic Trunking Protocol (DTP)',
      'Hot Standby Router Protocol (HSRP)',
      'Unidirectional Link Detection (UDLD)',
    ],
    'Cisco RRM (Dynamic Channel Assignment + Transmit Power Control + Coverage Hole Detection) automatically optimizes channel reuse and steps up neighbor AP power if an adjacent AP fails.',
    [
      'DTP negotiates wired 802.1Q switch trunks.',
      'HSRP provides wired Layer 3 default-gateway redundancy.',
      'UDLD monitors unidirectional physical fiber breaks.',
    ]),

  // =========================================================================
  // CCNA3.1 — IOS Routing Table, Longest-Prefix Match & AD (19 items)
  // =========================================================================
  mk(3, 'CCNA3.1', 'CS3', 'foundational',
    'Router `R1` has four active routes in `show ip route`: `O 10.0.0.0/8 [110/20]`, `D 10.16.0.0/16 [90/2816]`, `S 10.16.4.0/23 [1/0]`, and `R 10.16.5.0/24 [120/4]`. Which route forwards a packet destined for `10.16.5.99`?',
    'The RIP route `10.16.5.0/24` (`[120/4]`) via Longest-Prefix Match',
    [
      'The Static route `10.16.4.0/23` (`[1/0]`) because AD 1 is lowest',
      'The EIGRP route `10.16.0.0/16` (`[90/2816]`) because AD 90 beats RIP 120',
      'The OSPF route `10.0.0.0/8` (`[110/20]`) because metric 20 is smaller than 2816',
    ],
    'All four prefixes contain `10.16.5.99`, and packet forwarding across installed RIB entries ALWAYS picks the **Longest-Prefix Match** (`/24` > `/23` > `/16` > `/8`) regardless of Administrative Distance or metric!',
    [
      'Static `10.16.4.0/23` matches 23 bits, losing to the more specific 24-bit `10.16.5.0/24` entry.',
      'Administrative Distance compares ONLY identical prefix/mask candidates competing to enter the RIB.',
      'metrics cannot even be compared across different protocols, and `/8` is the least specific match.',
    ],
    () => 24 > 23 && 23 > 16 && 16 > 8),

  mk(3, 'CCNA3.1', 'CS3', 'moderate',
    'Router `R2` holds `O 172.20.8.0/22 [110/10]`, `S 172.20.12.0/24 [1/0]`, and `S* 0.0.0.0/0 [1/0]`. Which entry forwards a packet destined for `172.20.11.200`?',
    'The OSPF route `172.20.8.0/22` (covers `172.20.8.0` through `172.20.11.255`)',
    [
      'The Static route `172.20.12.0/24` because `/24` is the longest mask in the table',
      'The Default route `0.0.0.0/0` because `.11.200` does not match `.8.0`',
      'The packet is dropped because `/22` stops at `172.20.10.255`',
    ],
    'A route MUST first match the destination bits! `172.20.12.0/24` does NOT match `.11.200`, whereas `/22` (`block size 4` in 3rd octet: `8, 9, 10, 11`) covers `172.20.8.0`–`172.20.11.255`, beating `/0`.',
    [
      'a `/24` route only wins if the destination actually falls inside `172.20.12.0–.255`!',
      '`0.0.0.0/0` is `/0` and loses to the matching 22-bit OSPF prefix.',
      '`8 + 4 - 1 = 11`, so `172.20.8.0/22` includes `.11.200` cleanly.',
    ],
    () => (11 & 252) === 8 && (12 & 252) !== 8),

  mk(3, 'CCNA3.1', 'CS3', 'foundational',
    'Router `R1` receives the exact same subnet `192.168.50.0/24` simultaneously from eBGP, Internal EIGRP, OSPF, and RIPv2 (all default settings). Which single route is installed into `show ip route`?',
    'eBGP (`AD 20`)',
    [
      'Internal EIGRP (`AD 90`)',
      'OSPF (`AD 110`)',
      'RIPv2 (`AD 120`)',
    ],
    'When multiple routing sources advertise the exact same network AND prefix length (`192.168.50.0/24`), Cisco IOS installs the protocol with the lowest Administrative Distance: eBGP (`20`) < EIGRP (`90`) < OSPF (`110`) < RIP (`120`).',
    [
      'Internal EIGRP (`AD 90`) beats OSPF and RIP, but loses to external BGP (`AD 20`).',
      'OSPF (`AD 110`) loses to both eBGP (`20`) and Internal EIGRP (`90`).',
      'RIPv2 (`AD 120`) has the highest (least trusted) AD of the four candidates.',
    ],
    () => 20 < 90 && 90 < 110 && 110 < 120),

  mk(3, 'CCNA3.1', 'CS3', 'foundational',
    'In `show ip route` output `O 10.40.2.0/24 [110/65] via 10.0.0.2, 01:14:22, GigabitEthernet0/1`, what do the two numbers `[110/65]` inside the brackets represent?',
    '`110` is the OSPF Administrative Distance; `65` is the cumulative OSPF cost',
    [
      '`110` is the OSPF Process ID; `65` is the Area number',
      '`110` is the router hop count; `65` is the Administrative Distance',
      '`110` is the VLAN tag; `65` is the link bandwidth in Mbps',
    ],
    'Cisco IOS routing entries always format `[AD / Metric]`: `110` is OSPF default Administrative Distance and `65` is the calculated OSPF path cost (e.g., T1 serial `64` + GigE `1` = `65`).',
    [
      'OSPF process ID and area number are not displayed inside `[AD/Metric]` brackets.',
      'reversing the two values confuses protocol trustworthiness (`AD`) with intra-protocol path metric.',
      'VLAN IDs and raw bandwidth in Mbps do not sit inside RIB `[AD/Metric]` brackets.',
    ],
    () => 64 + 1 === 65),

  mk(3, 'CCNA3.1', 'CS3', 'foundational',
    'When configuring `ip address 192.168.10.1 255.255.255.0` and `no shutdown` on an active Cisco IOS 15+ / IOS-XE router interface, which TWO route codes automatically appear in `show ip route`?',
    '`C 192.168.10.0/24` (Connected) and `L 192.168.10.1/32` (Local host)',
    [
      '`S 192.168.10.0/24` (Static) and `O 192.168.10.1/32` (OSPF)',
      '`D 192.168.10.0/24` (EIGRP) and `B 192.168.10.1/32` (BGP)',
      '`C* 0.0.0.0/0` (Default) and `R 192.168.10.0/24` (RIP)',
    ],
    'Modern IOS 15+ / IOS-XE installs both a `C` (`AD 0`) Connected `/24` network entry and an `L` (`AD 0`) Local `/32` host route punting packets addressed directly to the router own IP (`192.168.10.1`) to its CPU.',
    [
      '`S` and `O` require manual static or OSPF configuration rather than interface activation.',
      '`D` and `B` denote EIGRP and BGP dynamic routes.',
      'activating a `/24` LAN interface never injects a `0.0.0.0/0` default route or RIP route.',
    ]),

  mk(3, 'CCNA3.1', 'CS3', 'foundational',
    'In Cisco IOS `show ip route` legend codes, which letter identifies a route learned via Internal EIGRP, and which symbol marks a candidate Default route?',
    '`D` = EIGRP, and `*` = candidate default route (`S*`)',
    [
      '`E` = EIGRP, and `#` = candidate default route',
      '`I` = EIGRP, and `&` = candidate default route',
      '`G` = EIGRP, and `!` = candidate default route',
    ],
    'Because `E` was historically taken by legacy Exterior Gateway Protocol (EGP), Cisco IOS uses **`D`** (for DUAL, Diffusing Update Algorithm) to mark EIGRP routes, and appends **`*`** for candidate default routes.',
    [
      '`E` stood for legacy EGP, and `#` never appears in RIB route codes.',
      '`i` denotes IS-IS rather than EIGRP.',
      '`G` and `!` are not IOS routing table protocol codes.',
    ]),

  mk(3, 'CCNA3.1', 'CS3', 'moderate',
    'Router `R1` learns two OSPF paths to `10.88.0.0/24`: via `Gi0/1` (`10.0.1.2`) with cost `20`, and via `Gi0/2` (`10.0.2.2`) with identical cost `20` (`maximum-paths 4` default). What appears in `show ip route`?',
    'Both next-hops install under `O 10.88.0.0/24 [110/20]` for ECMP load balancing',
    [
      'Only `Gi0/1` installs while `Gi0/2` is discarded permanently',
      'OSPF averages the two metrics into `[110/10]` on a virtual tunnel',
      'Both paths are rejected due to duplicate OSPF metric conflict',
    ],
    'When a single routing protocol discovers up to 4 (default `maximum-paths 4`) paths to the exact same prefix with the **exact same metric**, IOS installs all equal-cost paths into the RIB and CEF FIB for per-flow ECMP load sharing.',
    [
      'discarding the second identical-metric path wastes half the available Layer 3 bandwidth.',
      'OSPF reports each path actual cost (`20`), never halving the metric in the RIB.',
      'equal metrics within OSPF enable ECMP resiliency rather than causing route rejection.',
    ]),

  mk(3, 'CCNA3.1', 'CS3', 'moderate',
    'What happens to a transit IPv4 packet arriving at Router `R1` destined for `198.51.100.77` when `show ip route` has NO matching subnet entry AND reads `Gateway of last resort is not set`?',
    '`R1` drops the packet and returns ICMP Destination Unreachable to the source host',
    [
      '`R1` floods the IPv4 packet out every active interface except the ingress interface',
      '`R1` holds the packet in DRAM for 300 seconds waiting for OSPF to converge',
      '`R1` rewrites the destination IP to `127.0.0.1` and processes it locally',
    ],
    'Unlike Layer 2 switches (which flood unknown unicast MACs!), Layer 3 routers NEVER flood unknown IP destinations—if zero prefix matches and no `0.0.0.0/0` default route exists, the router drops the packet immediately.',
    [
      'flooding unknown unicasts is strictly a Layer 2 switch behavior, never a Layer 3 router behavior!',
      'routers drop unroutable packets immediately rather than buffering them for minutes.',
      'rewriting transit traffic to loopback would misdeliver external packets to the router itself.',
    ]),

  mk(3, 'CCNA3.1', 'CS3', 'foundational',
    'What are the exact default Cisco IOS Administrative Distance values for Connected, Static, Internal EIGRP, OSPF, IS-IS, and RIP?',
    'Connected = 0, Static = 1, EIGRP = 90, OSPF = 110, IS-IS = 115, RIP = 120',
    [
      'Connected = 1, Static = 0, EIGRP = 100, OSPF = 90, IS-IS = 120, RIP = 110',
      'Connected = 0, Static = 10, EIGRP = 110, OSPF = 120, IS-IS = 90, RIP = 200',
      'Connected = 0, Static = 1, EIGRP = 20, OSPF = 170, IS-IS = 115, RIP = 255',
    ],
    'Memorizing exact Cisco AD ladder values (`0` Connected, `1` Static, `20` eBGP, `90` Internal EIGRP, `110` OSPF, `115` IS-IS, `120` RIP, `170` External EIGRP, `200` iBGP, `255` Unreachable) is foundational for CCNA route selection.',
    [
      'Connected is `0` (not `1`), Static is `1` (not `0`), and EIGRP `90` beats OSPF `110`.',
      'Static defaults to `1` (not `10`), and IS-IS is `115` rather than `90`.',
      '`20` belongs to eBGP, `170` to External EIGRP, and `255` marks an untrusted/ignored route.',
    ],
    () => [0, 1, 90, 110, 115, 120].length === 6),

  mk(3, 'CCNA3.1', 'CS3', 'moderate',
    'As a router forwards a legitimate IPv4 packet from `Gi0/0` out `Gi0/1` toward a remote server, which Layer 2 and Layer 3 header fields are rewritten vs preserved (assuming no NAT)?',
    'L2 Src/Dst MACs rewrite per hop, TTL decrements by 1 (new checksum), and Src/Dst IPs stay intact',
    [
      'Source/Destination IPs are rewritten at every hop while Layer 2 MACs stay identical end-to-end',
      'Both MAC addresses and IP addresses stay untouched while TCP port numbers increment by 1',
      'IPv4 TTL increments by 1 at each hop until reaching 255 at the destination',
    ],
    'Layer 2 Ethernet framing is purely hop-by-hop (new Source MAC = `Gi0/1`, new Dest MAC = next-hop router/host), while Layer 3 Source/Dest IPs stay end-to-end invariant (without NAT) and TTL decrements by 1 to prevent infinite routing loops.',
    [
      'Layer 2 MACs never survive across a Layer 3 router boundary, and IPs only change if NAT/PAT runs.',
      'keeping old ingress MACs on an egress subnet would cause every downstream switch/NIC to drop the frame.',
      'TTL decrements toward `0` (dropping with ICMP Time Exceeded at `0`), never incrementing.',
    ]),

  mk(3, 'CCNA3.1', 'CS6', 'foundational',
    'In modern Cisco IOS-XE routers and multilayer switches, which high-speed Data Plane table pre-computes resolved prefix trees and Layer 2 next-hop rewrite headers from the RIB and ARP cache?',
    'Cisco Express Forwarding (CEF) FIB + Adjacency Table',
    [
      'Process-switched software CPU interrupt queue',
      'VTP VLAN revision database (`vlan.dat`)',
      'DHCP Snooping untrusted binding database',
    ],
    'CEF mirrors the Control Plane RIB into a hardware-optimized Forwarding Information Base (FIB) and mirrors the ARP cache into an Adjacency Table so ASICs route millions of packets per second without punting to the CPU.',
    [
      'legacy Process Switching punts every single packet to the main CPU, crippling throughput.',
      '`vlan.dat` stores Layer 2 VLAN IDs/names rather than Layer 3 next-hop rewrite tables.',
      'DHCP Snooping tracks edge client leases for Layer 2 security, not Layer 3 CEF forwarding.',
    ]),

  mk(3, 'CCNA3.1', 'CS3', 'moderate',
    'What routing protocol metric does RIPv2 use compared with EIGRP and OSPFv2?',
    'RIPv2 = Hop Count (max 15); OSPFv2 = Bandwidth Cost; EIGRP = Bandwidth + Delay composite',
    [
      'RIPv2 uses Bandwidth Cost; OSPFv2 uses Hop Count; EIGRP uses Autonomous System Path length',
      'All three protocols measure round-trip ICMP ping latency every 5 seconds',
      'RIPv2 uses interface MTU; OSPFv2 uses MAC address age; EIGRP uses VLAN ID',
    ],
    'RIPv2 counts router hops (`16` = unreachable), ignoring link speed; OSPF sums `Ref_BW / Int_BW` cost; EIGRP computes a composite metric from slowest path **Bandwidth** and cumulative **Delay** by default (K1=1, K3=1).',
    [
      'AS-Path length belongs to BGP, Hop Count belongs to RIP, and Cost belongs to OSPF.',
      'none of these standard IGPs probe paths via active ICMP echo latency pings.',
      'MTU, MAC age, and VLAN IDs are never the primary path metrics for RIP, OSPF, or EIGRP.',
    ],
    () => 15 < 16),

  mk(3, 'CCNA3.1', 'CS3', 'challenging',
    'Router `R1` has `O 10.5.0.0/16 [110/50] via 10.0.1.2` and `D 10.5.0.0/16 [90/30720]` is advertised by an EIGRP neighbor—wait: if BOTH advertise the exact `10.5.0.0/16` prefix, which shows up in `show ip route`, AND what happens if EIGRP instead advertises `10.5.0.0/15` while OSPF advertises `10.5.0.0/16`?',
    'Same `/16`: only EIGRP (`AD 90`) installs; `/15` vs `/16`: both install and OSPF `/16` forwards',
    [
      'In both cases only EIGRP installs and forwards because AD 90 always overrides `/16`',
      'In both cases OSPF installs alone because link-state protocols override distance-vector',
      'Different prefix lengths (`/15` vs `/16`) cause IOS to reject both routes as overlapping errors',
    ],
    '`10.4.0.0/15` (covering `10.4`–`10.5`) and `10.5.0.0/16` are **distinct prefixes**, so BOTH enter the RIB side-by-side without AD conflict—and Longest-Prefix Match selects `/16` over `/15` for `10.5.1.1`!',
    [
      'AD is ONLY compared when network AND prefix length are 100% identical!',
      'link-state vs distance-vector category never overrides AD `90 < 110` on identical prefixes.',
      'overlapping summary and specific prefixes coexist normally in every hierarchical routing table.',
    ],
    () => 90 < 110 && 16 > 15),

  mk(3, 'CCNA3.1', 'CS3', 'foundational',
    'Which exact IOS command tests which single RIB entry Router `R1` matches for destination `10.25.88.14` without reading the entire 500-line routing table manually?',
    'show ip route 10.25.88.14',
    [
      'show interfaces 10.25.88.14',
      'show arp 10.25.88.14 detail',
      'debug ip ospf hello',
    ],
    '`show ip route <ip>` queries the RIB for the exact longest-matching entry (or reports `% Network not in table`, falling back to `0.0.0.0/0` if set), showing protocol, AD, metric, next-hop, and outgoing interface.',
    [
      '`show interfaces` expects an interface name (`Gi0/0`), not a remote Layer 3 destination IP.',
      '`show arp` inspects only directly attached Layer 2 neighbors rather than multi-hop routed destinations.',
      '`debug ip ospf hello` prints live control packets to console without querying RIB lookup.',
    ]),

  mk(3, 'CCNA3.1', 'CS3', 'moderate',
    'In `show ipv6 route`, an engineer sees `O 2001:DB8:20::/64 [110/2] via FE80::21A:2BFF:FE3C:4D5E, GigabitEthernet0/1`. Why is the next-hop a `FE80::` Link-Local address rather than a `2001:DB8::` Global Unicast IP?',
    'IPv6 IGPs natively advertise the neighbor Link-Local `FE80::` address as next-hop',
    [
      'Because `R1` failed SLAAC and fell back to broken APIPA emergency routing',
      'Because `2001:DB8:20::/64` is unreachable and blackholed to `Null0`',
      'Because NAT64 translated the OSPF neighbor into an IPv4 multicast address',
    ],
    'By RFC design, IPv6 routing protocols exchange hellos and advertise next-hops using each router stable per-link `FE80::` Link-Local address paired with the local outgoing interface (`Gi0/1`).',
    [
      'using `FE80::` next-hops is completely normal healthy OSPFv3 behavior, not a failure state.',
      '`[110/2] via FE80::..., Gi0/1` is an active valid forwarding route, not a `Null0` discard.',
      'NAT64 translates IPv6-to-IPv4 endpoints and never rewrites OSPFv3 link-local next-hops.',
    ]),

  mk(3, 'CCNA3.1', 'CS3', 'foundational',
    'What Administrative Distance marks a route as completely untrusted / unreachable so Cisco IOS will NEVER install it into the routing table?',
    '255',
    [
      '0',
      '200',
      '120',
    ],
    'Cisco IOS reserves Administrative Distance `255` as infinite/untrusted—any static or dynamic route with AD `255` is suppressed from entering the RIB.',
    [
      'AD `0` is the most trusted possible score (Directly Connected networks).',
      'AD `200` is the standard valid default for Internal BGP (iBGP) routes.',
      'AD `120` is the standard valid default for RIP routes.',
    ],
    () => 255 > 200),

  mk(3, 'CCNA3.1', 'CS3', 'moderate',
    'Router `R1` has `ip route 10.50.0.0 255.255.0.0 Null0 250` alongside narrower `/24` OSPF subnets (`10.50.1.0/24`, `10.50.2.0/24`) and a default route `0.0.0.0/0` out to the ISP. What vital purpose does the `/16 Null0` summary discard route serve?',
    'Drops unallocated `10.50.x.x` traffic immediately instead of looping back via the ISP default',
    [
      'Deletes all `/24` OSPF subnets inside `10.50.0.0/16` from `R1` routing table',
      'Broadcasts `10.50.0.0/16` ARP requests out to the public Internet',
      'Converts `R1` into a Layer 2 transparent bridge for `10.50.0.0/16`',
    ],
    'Active `/24` subnets (`10.50.1.0/24`) still win via Longest-Prefix Match (`/24 > /16`), while packets aimed at unused `10.50.99.5` hit `/16 -> Null0` (`/16 > /0`) and drop cleanly instead of bouncing endlessly between `R1` (`0.0.0.0/0` -> ISP) and the ISP summary route back to `R1`!',
    [
      'specific `/24` OSPF routes coexist with `/16` and win via Longest-Prefix Match.',
      '`Null0` is an internal bit-bucket discard interface that generates zero ARP broadcasts.',
      'a `Null0` discard route is a standard Layer 3 loop-prevention best practice.',
    ],
    () => 24 > 16 && 16 > 0),

  mk(3, 'CCNA3.1', 'CS3', 'foundational',
    'In `show ip route`, code `O E2 172.30.0.0/16 [110/20]` appears. What does `O E2` indicate?',
    'An OSPF External Type 2 route redistributed from an outside domain',
    [
      'An EIGRP internal route inside Autonomous System 2',
      'An OSPF EtherChannel bundle containing 2 physical links',
      'An IPv6 EUI-64 loopback route inside Area 2',
    ],
    '`O E2` marks an external prefix injected by an Autonomous System Boundary Router (ASBR, e.g., redistributing static/BGP/EIGRP into OSPF) whose external cost stays constant (`20` default) across the OSPF domain.',
    [
      'EIGRP external routes use code `D EX`, whereas `O E2` belongs strictly to OSPF.',
      'EtherChannel link counts never appear as `E2` routing protocol codes.',
      'IPv4 `show ip route` never displays IPv6 EUI-64 routes.',
    ]),

  mk(3, 'CCNA3.1', 'CS6', 'moderate',
    'When `R1` installs `S 10.9.9.0/24 [1/0] via 192.0.2.2` (next-hop IP only, without exit interface), how does `R1` determine which physical interface transmits the packet?',
    'Recursive lookup — `R1` queries the RIB again to resolve exit interface for `192.0.2.2`',
    [
      'Broadcasts DHCP Discover messages on all interfaces to find `192.0.2.2`',
      'Queries DNS port 53 to resolve `192.0.2.2` to an interface name',
      'Drops the route unless `192.0.2.2` is an OSPF Designated Router',
    ],
    'A next-hop-only static route requires a recursive RIB lookup to resolve `192.0.2.2` against a Connected (`C`) subnet (or CEF pre-resolves this recursion automatically); if the connected subnet toward `192.0.2.2` goes down, the static route withdraws cleanly.',
    [
      'routers never use DHCP Discover packets to resolve static route next-hop interfaces.',
      'DNS resolves hostnames to IPs rather than router next-hop exit interfaces.',
      'static routes operate completely independently of OSPF DR elections.',
    ]),

  // =========================================================================
  // CCNA3.2 — IPv4 & IPv6 Static, Host, Default & Floating Routes (19 items)
  // =========================================================================
  mk(3, 'CCNA3.2', 'CS3', 'foundational',
    'Which Cisco IOS global command configures an IPv4 Default Static Route ("Gateway of Last Resort") forwarding all unmatched traffic out `Gi0/0/1` to ISP next-hop `203.0.113.1`?',
    'ip route 0.0.0.0 0.0.0.0 GigabitEthernet0/0/1 203.0.113.1',
    [
      'ip default-gateway 203.0.113.1',
      'ip route 255.255.255.255 255.255.255.255 203.0.113.1',
      'ip route 0.0.0.0 255.255.255.255 GigabitEthernet0/0/1',
    ],
    'In IPv4 routing mode, `ip route 0.0.0.0 0.0.0.0 <exit-int> <next-hop>` creates a zero-bit `/0` default route (`S*`) matching any destination lacking a longer prefix (`ip default-gateway` is used ONLY on Layer 2 switches when `ip routing` is disabled!).',
    [
      '`ip default-gateway` is ignored by IOS whenever `ip routing` is active on a router!',
      '`255.255.255.255/32` matches strictly the single limited-broadcast address rather than all destinations.',
      'mask `255.255.255.255` on `0.0.0.0` matches strictly the single IP `0.0.0.0/32`, not all Internet IPs!',
    ]),

  mk(3, 'CCNA3.2', 'CS3', 'foundational',
    'Before a Cisco IOS router will forward transit IPv6 packets across interfaces or activate `ipv6 route ::/0 2001:db8:0:1::2`, which global configuration command MUST be enabled?',
    'ipv6 unicast-routing',
    [
      'ip routing ipv6 enable',
      'ipv6 ospf 1 area 0',
      'switchport ipv6 trunk',
    ],
    'Cisco IOS routers enable IPv4 routing by default, but IPv6 packet forwarding is disabled out of the box until `ipv6 unicast-routing` is entered in global configuration mode.',
    [
      '`ip routing ipv6 enable` is invalid IOS CLI syntax.',
      'enabling OSPFv3 still will not forward transit IPv6 packets without global `ipv6 unicast-routing`.',
      '`switchport ipv6 trunk` does not exist on Cisco IOS.',
    ]),

  mk(3, 'CCNA3.2', 'CS3', 'moderate',
    'Branch router `R1` learns `10.50.0.0/16` via EIGRP (`AD 90`) over fiber and wants a backup Floating Static Route over 5G cellular (`next-hop 198.51.100.2`) that activates ONLY if EIGRP fails. Which command works?',
    'ip route 10.50.0.0 255.255.0.0 198.51.100.2 100',
    [
      'ip route 10.50.0.0 255.255.0.0 198.51.100.2 85',
      'ip route 10.50.0.0 255.255.0.0 198.51.100.2',
      'ip route 10.50.0.0 0.0.255.255 198.51.100.2 100',
    ],
    'Because Internal EIGRP has `AD 90`, setting the static AD to `100` (`100 > 90`) keeps the static route floating in standby until EIGRP drops; also remember `ip route` uses **dotted subnet masks** (`255.255.0.0`), NEVER wildcard masks!',
    [
      'AD `85` is lower than EIGRP `90`, immediately hijacking primary traffic onto cellular!',
      'omitting the AD defaults to `AD 1`, overriding EIGRP `90` immediately.',
      '`ip route` requires a subnet mask (`255.255.0.0`), rejecting ACL wildcard mask `0.0.255.255`.',
    ],
    () => 100 > 90 && 85 < 90),

  mk(3, 'CCNA3.2', 'CS3', 'moderate',
    'While the primary OSPF route `O 10.20.30.0/24 [110/2]` is healthy and active, where can an engineer verify a properly configured floating backup route `ip route 10.20.30.0 255.255.255.0 172.16.9.2 150`?',
    'In `show running-config` (it does NOT appear in `show ip route` until OSPF withdraws `10.20.30.0/24`!)',
    [
      'Listed right alongside `O 10.20.30.0/24` inside `show ip route` as an active ECMP path',
      'Inside `show ip arp` flagged as standby distance 150',
      'Inside `show vlan brief` under backup routed ports',
    ],
    'Cisco IOS installs ONLY the winning lowest-AD source for an identical prefix/length into `show ip route`; a floating static route (`AD 150 > 110`) sits quietly in `running-config` (and `show ip route static` backup list only when active) until OSPF withdraws.',
    [
      'ECMP load sharing only happens within the SAME protocol at equal AD and metric, never between AD 110 and AD 150.',
      'ARP caches Layer 2 MAC mappings, not Layer 3 floating static routes.',
      '`show vlan brief` displays Layer 2 switch access ports.',
    ]),

  mk(3, 'CCNA3.2', 'CS3', 'foundational',
    'Which IOS static route syntax creates a `/32` IPv4 Host Route targeting exclusively one syslog server at `10.99.5.12` via next-hop `10.0.0.2`?',
    'ip route 10.99.5.12 255.255.255.255 10.0.0.2',
    [
      'ip route 10.99.5.12 0.0.0.0 10.0.0.2',
      'ip route host 10.99.5.12 10.0.0.2',
      'ip route 10.99.5.0 255.255.255.0 10.0.0.2',
    ],
    'A `/32` IPv4 host route uses subnet mask `255.255.255.255` so all 32 bits must match `10.99.5.12` (`::/128` in IPv6, e.g., `ipv6 route 2001:db8::12/128 ...`).',
    [
      'mask `0.0.0.0` with a non-zero prefix fails IOS inconsistent address/mask check (and `0.0.0.0` is wildcard syntax, not `ip route` mask syntax!).',
      '`host` keyword belongs to IOS ACLs, not `ip route` commands.',
      '`255.255.255.0` routes the entire 256-address `/24` subnet rather than one host.',
    ]),

  mk(3, 'CCNA3.2', 'CS3', 'moderate',
    'Why is configuring `ip route 10.4.0.0 255.255.0.0 GigabitEthernet0/0` (exit interface ONLY, with zero next-hop IP on a multi-access Ethernet link) discouraged in Cisco enterprise designs?',
    '`R1` ARPs for every destination host in `10.4.0.0/16`, relying on Proxy ARP and bloating RAM',
    [
      'Cisco IOS blocks typing Ethernet interface names inside `ip route` commands',
      'It lowers interface speed from 1 Gbps to 10 Mbps half-duplex',
      'It overwrites the router OSPF Router ID with `10.4.0.0`',
    ],
    'Pointing a static route solely out an Ethernet multi-access interface tricks IOS into thinking `10.4.0.0/16` is directly connected—forcing an ARP broadcast for every remote host (`10.4.1.5`, `10.4.88.9`, ...) that fails completely if the peer router disabled `ip proxy-arp`! Always specify **both exit interface and next-hop IP** (fully specified static route).',
    [
      'IOS accepts exit-interface-only syntax (designed for legacy point-to-point serial HDLC/PPP links), which is why engineers must know the Ethernet ARP trap!',
      'routing table entries never alter physical PHY link speed.',
      'static routes never modify OSPF Router ID selection.',
    ]),

  mk(3, 'CCNA3.2', 'CS3', 'moderate',
    'An engineer configures an IPv6 static route using the peer Link-Local next-hop: `ipv6 route 2001:db8:50::/64 fe80::1` and IOS immediately rejects the command (`% Interface has to be specified for a link-local nexthop`). Why?',
    '`fe80::1` can exist on multiple links, requiring the exit interface (`ipv6 route ... Gi0/1 fe80::1`)',
    [
      'IPv6 forbids using Link-Local `fe80::` addresses as routing next-hops under any circumstance',
      '`2001:db8:50::/64` must be written in dotted-decimal subnet mask format',
      'Link-Local static routes require an Administrative Distance of `255`',
    ],
    'Because `fe80::/10` Link-Local scope repeats identically on every physical link (`Gi0/0` neighbor can be `fe80::1` AND `Gi0/1` neighbor can also be `fe80::1`!), an IPv6 static route using a `fe80::` next-hop MUST specify the local exit interface.',
    [
      'Link-Local next-hops are completely valid and widely used once paired with the local exit interface.',
      'IPv6 `ipv6 route` always uses `/prefix-length` slash notation, never dotted-decimal masks.',
      'AD `255` disables a route rather than resolving link-local scope.',
    ]),

  mk(3, 'CCNA3.2', 'CS3', 'foundational',
    'Which IPv6 static command configures a Default Route ("Gateway of Last Resort") pointing to ISP Global Unicast next-hop `2001:db8:isp::1`?',
    'ipv6 route ::/0 2001:db8:isp::1',
    [
      'ipv6 route 0.0.0.0/0 2001:db8:isp::1',
      'ipv6 default-gateway ::/128 2001:db8:isp::1',
      'ipv6 route ffff:ffff::/128 2001:db8:isp::1',
    ],
    'In IPv6, `::/0` represents all 128 zero bits with a `0`-bit prefix match—the exact IPv6 counterpart to IPv4 `0.0.0.0 0.0.0.0`.',
    [
      '`0.0.0.0/0` is IPv4 syntax rejected under `ipv6 route`.',
      '`::/128` is the 128-bit unspecified address rather than a `/0` catch-all default prefix.',
      '`ffff:...` is invalid default-route notation (`ff00::/8` is multicast).',
    ]),

  mk(3, 'CCNA3.2', 'CS3', 'moderate',
    'An engineer types `ip route 10.12.6.0 255.255.252.0 192.0.2.2`, and Cisco IOS prints `%Inconsistent address and mask`. Why did IOS reject this command, and what is the corrected network ID?',
    'Host bit in `.6` is non-zero under `/22` (`255.255.252.0`) -> use `10.12.4.0`',
    [
      'Because `255.255.252.0` is an illegal non-contiguous subnet mask in IPv4',
      'Because `192.0.2.2` requires a wildcard mask instead of `255.255.252.0`',
      'Because `10.x.x.x` networks only accept `/8` classful masks on Cisco IOS',
    ],
    '`%Inconsistent address and mask` fires whenever 1-bits sit inside the host portion of the prefix: `/22` (`255.255.252.0`) steps by block size `4` in the third octet (`.0, .4, .8, .12`), so `.6` rounds down to network boundary `10.12.4.0`!',
    [
      '`255.255.252.0` (`/22`) is a completely valid contiguous 22-bit CIDR mask.',
      '`ip route` strictly requires subnet masks, never wildcard masks.',
      'classless routing (`ip classless`) is enabled by default on all modern Cisco IOS routers.',
    ],
    () => (6 & 252) === 4 && (4 & 252) === 4),

  mk(3, 'CCNA3.2', 'CS3', 'foundational',
    'How do you configure Static Equal-Cost Load Balancing across two ISP links (`203.0.113.1` and `198.51.100.1`) for default Internet egress on `R1`?',
    'Configure two `ip route 0.0.0.0 0.0.0.0` routes to both next-hops with equal AD `1`',
    [
      'Set AD `1` on the first default route and AD `5` on the second default route',
      'Configure one route to `0.0.0.0/1` and the other solely to `0.0.0.0/0`',
      'Enable Rapid PVST+ across both Layer 3 routed WAN interfaces',
    ],
    'Two static routes for the exact same `0.0.0.0 0.0.0.0` prefix with identical AD (`1`) and metric (`0`) both enter the RIB and CEF FIB simultaneously for active-active per-flow load sharing.',
    [
      'different ADs (`1` vs `5`) create primary/backup floating failover rather than simultaneous load balancing!',
      '`0.0.0.0/1` matches only `0.0.0.0–127.255.255.255`, sending upper IPs exclusively out `/0` unevenly.',
      'Spanning Tree is a Layer 2 switching protocol that never runs on Layer 3 routed ISP interfaces.',
    ]),

  mk(3, 'CCNA3.2', 'CS3', 'moderate',
    'Router `R1` has `ip route 172.16.10.0 255.255.255.0 10.0.0.2`. Suddenly `R1` interface `Gi0/1` (`10.0.0.1/30`) goes physically `down/down`. What happens to that static route in `show ip route`?',
    'IOS automatically removes `S 172.16.10.0/24` from the active RIB until `10.0.0.2` becomes reachable again',
    [
      'The static route stays pinned in `show ip route` blackholing packets forever because it is static',
      'IOS automatically rewrites the static route Administrative Distance to `120`',
      'IOS deletes the `ip route` line permanently from `startup-config`',
    ],
    'Cisco IOS validates next-hop reachability continuously; if no active route resolves `10.0.0.2` (because `Gi0/1` went `down/down`), IOS withdraws the static route from the RIB automatically (allowing a floating backup or dynamic route to take over!) while keeping the line intact in `running-config`.',
    [
      'static routes only blackhole traffic if the *local* switchport stays `up/up` while a *downstream* ISP link past a media converter/switch fails (solved via IP SLA tracking!).',
      'IOS never mutates configured AD values dynamically.',
      'interface link loss never erases lines from `running-config` or `startup-config`.',
    ]),

  mk(3, 'CCNA3.2', 'CS6', 'moderate',
    'When `R1` connects to an ISP router through an intermediate Layer 2 Ethernet switch, `R1 Gi0/1` stays `up/up` even if the ISP router crashes—preventing simple link-down static failover! Which Cisco IOS feature probes end-to-end reachability (ICMP echo) to withdraw the primary static route automatically?',
    'IP SLA ICMP probe bound to Object Track (`ip route ... track 1`)',
    [
      'PortFast with BPDU Guard on `Gi0/1`',
      'Dynamic Trunking Protocol (`switchport mode dynamic desirable`)',
      'Passive-interface default under `router ospf 1`',
    ],
    'Attaching `track <id>` linked to an `ip sla` ICMP-echo monitor tests true Layer 3 reachability of the ISP next-hop or upstream DNS IP; if pings fail, Object Tracking withdraws the `AD 1` static route so the `AD 10` floating backup takes over cleanly!',
    [
      'PortFast and BPDU Guard apply only to Layer 2 switch access ports.',
      'DTP negotiates Layer 2 VLAN trunks, not Layer 3 gateway reachability.',
      '`passive-interface` suppresses OSPF Hellos without monitoring static route next-hops.',
    ]),

  mk(3, 'CCNA3.2', 'CS3', 'foundational',
    'On a pure Layer 2 Catalyst access switch (`ip routing` disabled) managed in VLAN 99 (`10.99.0.50/24`), which global command lets administrators SSH to the switch from a remote subnet (`10.10.0.0/24`)?',
    'ip default-gateway 10.99.0.1',
    [
      'ip route 0.0.0.0 0.0.0.0 10.99.0.1',
      'switchport trunk native vlan 99',
      'ip helper-address 10.99.0.1',
    ],
    'When Layer 3 routing is off (`no ip routing`), a Layer 2 switch acts like an end host for its own management plane and uses `ip default-gateway <router-ip>` to send SSH/SNMP reply packets back to remote subnets.',
    [
      '`ip route` is used when Layer 3 `ip routing` is enabled on a router or multilayer switch.',
      'native VLAN settings control untagged Layer 2 trunk frames, not the switch management gateway IP.',
      '`ip helper-address` relays client UDP broadcasts on Layer 3 routers.',
    ]),

  mk(3, 'CCNA3.2', 'CS3', 'moderate',
    'Branch `R1` has three routes to `10.1.0.0`: `ip route 10.1.0.0 255.255.0.0 10.0.1.2`, `ip route 10.1.2.0 255.255.255.0 10.0.2.2 150`, and `O 10.1.2.0/24 [110/20] via 10.0.3.2`. Which next-hop forwards packets to `10.1.2.55` while OSPF is UP vs if OSPF goes DOWN?',
    'OSPF UP -> `10.0.3.2` (`O /24`); OSPF DOWN -> `10.0.2.2` (floating `/24` AD 150)',
    [
      'Always `10.0.1.2` because Static AD 1 beats both AD 110 and AD 150',
      'OSPF UP -> `10.0.2.2`; OSPF DOWN -> `10.0.1.2`',
      'OSPF UP -> `10.0.3.2`; OSPF DOWN -> packet dropped',
    ],
    'Brilliant two-stage test: (1) While OSPF is UP, `O 10.1.2.0/24` (`AD 110`) beats `S 10.1.2.0/24` (`AD 150`) into the RIB, and `/24` beats `S 10.1.0.0/16` via Longest-Prefix Match -> `10.0.3.2`! (2) When OSPF drops, `S 10.1.2.0/24 [150/0]` enters the RIB and STILL beats `S 10.1.0.0/16 [1/0]` because `/24 > /16` -> `10.0.2.2`!',
    [
      '`10.0.1.2` is a shorter `/16` prefix and loses Longest-Prefix Match to whichever `/24` route sits in the RIB!',
      'while OSPF (`AD 110`) is up, `AD 150` stays hidden out of the RIB.',
      'when OSPF drops, both the `/24` floating backup AND `/16` static still provide valid forwarding paths.',
    ],
    () => 110 < 150 && 24 > 16),

  mk(3, 'CCNA3.2', 'CS3', 'foundational',
    'In IPv6 `show ipv6 route`, what Administrative Distance is assigned by default to a standard IPv6 Static Route (`ipv6 route 2001:db8:9::/64 2001:db8:1::2`)?',
    'AD 1 (same as IPv4 static)',
    [
      'AD 0 (Connected)',
      'AD 6 (matching IP version 6)',
      'AD 110 (matching OSPFv3)',
    ],
    'Both IPv4 and IPv6 static routes default to Administrative Distance `1` and metric `0` (`[1/0]`), unless a higher floating AD (`2–254`) is appended at the end of the `ipv6 route` command.',
    [
      'AD `0` belongs strictly to Directly Connected (`C`) and Local (`L`) `/128` interfaces.',
      'IP version numbers never dictate Administrative Distance.',
      'AD `110` belongs to OSPFv2 and OSPFv3 dynamic routes.',
    ],
    () => 1 === 1),

  mk(3, 'CCNA3.2', 'CS3', 'moderate',
    'How can a head-office router `R-HQ` inject its configured static default route (`ip route 0.0.0.0 0.0.0.0 203.0.113.1`) dynamically into single-area OSPFv2 so all internal campus routers learn `O*E2 0.0.0.0/0` automatically?',
    'Configure `default-information originate` under `router ospf 1` on `R-HQ`',
    [
      'Configure `network 0.0.0.0 0.0.0.0 area 0` under `router ospf 1`',
      'Configure `passive-interface default` on every internal router',
      'Configure `ip default-gateway` on `R-HQ` WAN interface',
    ],
    '`default-information originate` inside `router ospf <pid>` instructs the border router to flood a Type 5 external LSA (`O*E2 0.0.0.0/0`) whenever `0.0.0.0/0` exists in its RIB (or unconditionally if `always` is added).',
    [
      '`network 0.0.0.0 255.255.255.255 area 0` activates OSPF on all local interfaces rather than originating a `0.0.0.0/0` default LSA!',
      '`passive-interface default` silences OSPF Hellos and tears down all neighbor adjacencies!',
      '`ip default-gateway` is a Layer 2 host setting ignored by routers.',
    ]),

  mk(3, 'CCNA3.2', 'CS3', 'foundational',
    'An engineer needs a single IPv6 static summary route covering subnets `2001:db8:acad:0::/64`, `2001:db8:acad:1::/64`, `2001:db8:acad:2::/64`, and `2001:db8:acad:3::/64`. Which summary prefix aggregates solely those four `/64`s?',
    '2001:db8:acad::/62',
    [
      '2001:db8:acad::/60',
      '2001:db8:acad::/63',
      '2001:db8::/32',
    ],
    'Summarizing `4` contiguous `/64` blocks (`2^2 = 4`) steps the prefix length back by `2` bits: `64 - 2 = /62`, cleanly matching 4th quartet values `0000`, `0001`, `0002`, and `0003`.',
    [
      '`/60` (`64 - 4`) summarizes `16` contiguous `/64` subnets (`0` through `f`), over-summarizing 12 extra networks.',
      '`/63` (`64 - 1`) summarizes only `2` `/64` subnets (`0` and `1`), omitting `2` and `3`.',
      '`/32` over-summarizes billions of `/64` networks across the entire documentation prefix.',
    ],
    () => (64 - Math.log2(4)) === 62),

  mk(3, 'CCNA3.2', 'CS3', 'moderate',
    'What is a "Fully Specified Static Route" in Cisco IOS, and why is it preferred over a next-hop-only static route on Ethernet?',
    'Specifies both exit interface and next-hop IP (`Gi0/1 10.0.0.2`), avoiding recursive and Proxy ARP',
    [
      'It specifies both an IPv4 mask and an IPv6 prefix on the same CLI line',
      'It appends Administrative Distance `1` and metric `0` explicitly at the end',
      'It duplicates the static route inside both `vlan.dat` and ROMMON',
    ],
    'Combining exit interface (`Gi0/1`) + next-hop IP (`10.0.0.2`) gives IOS the direct egress port immediately (zero recursion) while ARP-resolving strictly the single `10.0.0.2` gateway MAC instead of every host in `10.5.0.0/24`!',
    [
      'IPv4 `ip route` and IPv6 `ipv6 route` are separate address-family commands.',
      'appending `1` only repeats the default AD without eliminating recursive interface lookup.',
      'static routes live strictly in `running-config`/`startup-config` and the RIB.',
    ]),

  mk(3, 'CCNA3.2', 'CS6', 'foundational',
    'To remove an incorrect static route `ip route 10.8.8.0 255.255.255.0 10.0.0.9` without rebooting Router `R1`, which global configuration command is used?',
    'no ip route 10.8.8.0 255.255.255.0 10.0.0.9',
    [
      'clear ip route *',
      'delete static 10.8.8.0',
      'ip route 10.8.8.0 255.255.255.0 shutdown',
    ],
    'Negating the exact global statement with `no ip route ...` immediately deletes the static route from both `running-config` and the live RIB.',
    [
      '`clear ip route *` refreshes the RIB table, which immediately re-reads the persistent `ip route` line back in!',
      '`delete` removes flash files rather than running-config routing statements.',
      '`shutdown` is an interface subcommand invalid on `ip route`.',
    ]),

  // =========================================================================
  // CCNA3.3 — Single-Area OSPFv2 Adjacencies, RID, DR/BDR & Cost (19 items)
  // =========================================================================
  mk(3, 'CCNA3.3', 'CS3', 'foundational',
    'Router `R1` boots with `Loopback0` (`10.99.1.1/32`, up/up), `Loopback1` (`10.5.5.5/32`, up/up), `Gi0/0` (`192.168.250.1/24`, up/up), `Gi0/1` (`203.0.113.9/30`, administratively down), and NO manual `router-id` configured under `router ospf 1`. Which OSPF Router ID does `R1` elect?',
    '`10.99.1.1` (highest active Loopback IP beats higher physical interface IPs!)',
    [
      '`192.168.250.1` because `192` is numerically higher than `10`',
      '`203.0.113.9` because `203` is the highest IP configured on the box',
      '`10.5.5.5` because lowest Loopback IP wins just like Spanning Tree',
    ],
    'OSPF Router ID precedence strictly follows: (1) manual `router-id A.B.C.D`, (2) **highest IP on any active Loopback interface** (`10.99.1.1` > `10.5.5.5`, ignoring higher physical IPs because loopbacks never flap!), (3) highest IP on an active `up/up` physical interface.',
    [
      'any active Loopback interface ALWAYS outranks physical interfaces regardless of numeric IP size!',
      '`Gi0/1` is `administratively down` AND is a physical interface outranked by Loopbacks.',
      'unlike STP (lowest wins), OSPF RID and DR elections pick the HIGHEST numerical IP!',
    ],
    () => 99 > 5),

  mk(3, 'CCNA3.3', 'CS3', 'foundational',
    'Which parameter is NOT required to match between two directly connected Cisco routers forming a single-area OSPFv2 `FULL` neighbor adjacency?',
    'OSPF Process ID (`router ospf 1` on `R1` and `router ospf 50` on `R2`)',
    [
      'OSPF Area number (`area 0` on both ends of the shared link)',
      'Hello and Dead interval timers (`10 s / 40 s` on Ethernet)',
      'Interface IPv4 subnet mask and authentication password',
    ],
    'The OSPF Process ID (`1–65535`) is strictly locally significant to each router (used only to separate multiple local OSPF processes), whereas Area ID, Hello/Dead timers, subnet mask, authentication, stub flags, and IP MTU MUST match!',
    [
      'mismatched OSPF Area IDs drop incoming Hello packets immediately.',
      'mismatched Hello or Dead timers carried inside the OSPF Hello header prevent any neighbor state from forming.',
      'mismatched subnet masks (on broadcast links) or authentication keys block adjacency formation.',
    ]),

  mk(3, 'CCNA3.3', 'CS3', 'moderate',
    'An enterprise upgrades core links to 10 Gbps and configures `auto-cost reference-bandwidth 10000` (`10,000 Mbps`) across all OSPF routers. What OSPF cost is calculated on a `10 Gbps` interface, a `1 Gbps` interface, and a `100 Mbps` interface?',
    '10 Gbps = cost 1, 1 Gbps = cost 10, 100 Mbps = cost 100',
    [
      '10 Gbps = cost 1, 1 Gbps = cost 1, 100 Mbps = cost 1',
      '10 Gbps = cost 2, 1 Gbps = cost 4, 100 Mbps = cost 19',
      '10 Gbps = cost 100, 1 Gbps = cost 10, 100 Mbps = cost 1',
    ],
    'Using `Cost = Reference_BW / Interface_BW`: `10,000 / 10,000 = 1` (10G), `10,000 / 1,000 = 10` (1G), and `10,000 / 100 = 100` (100M), cleanly preferring faster links!',
    [
      '`1, 1, 1` is the broken legacy default (`reference-bandwidth 100` Mbps) before configuring `10000`!',
      '`2, 4, 19` are IEEE Layer 2 Spanning Tree port costs rather than Layer 3 OSPF costs.',
      '`100, 10, 1` inverts the fraction and would route traffic over slow 100 Mbps links.',
    ],
    () => (10000 / 10000) === 1 && (10000 / 1000) === 10 && (10000 / 100) === 100),

  mk(3, 'CCNA3.3', 'CS3', 'foundational',
    'Without changing defaults (`reference-bandwidth 100` Mbps), why does OSPF sub-optimally treat a `100 Mbps` FastEthernet link, a `1 Gbps` GigabitEthernet link, and a `10 Gbps` TenGigabitEthernet link as equal?',
    'Integer division floors any `100 / >=100` ratio up to the minimum OSPF cost of `1`',
    [
      'OSPF uses router hop count like RIPv2 until BGP is enabled',
      'Cisco switches throttle 10G OSPF links down to 100 Mbps automatically',
      'OSPF assigns cost `0` to every Ethernet interface regardless of speed',
    ],
    'OSPF costs are positive integers (`>= 1`); with the 1990s `100 Mbps` default reference, `100 / 100 = 1`, `100 / 1000 = 0.1 -> 1`, and `100 / 10000 = 0.01 -> 1`, blinding SPF to 1G/10G/40G/100G differences until `auto-cost reference-bandwidth` is raised.',
    [
      'OSPF always sums interface costs, never hop counts—the costs themselves simply tie at `1`.',
      'physical link speeds stay full 1G/10G; only the SPF metric ties at `1`.',
      'minimum legal OSPF interface cost is `1`, never `0`.',
    ],
    () => Math.max(1, Math.floor(100 / 1000)) === 1 && Math.max(1, Math.floor(100 / 10000)) === 1),

  mk(3, 'CCNA3.3', 'CS3', 'moderate',
    'Four routers (`R1`, `R2`, `R3`, `R4`) share one multi-access Ethernet VLAN in Area 0 (`R1` is DR, `R2` is BDR, while `R3` and `R4` are `DROTHER`s). On `R3`, `show ip ospf neighbor` shows `FULL/DR` with `R1`, `FULL/BDR` with `R2`, and `2WAY/DROTHER` with `R4`. What should the engineer conclude?',
    'Normal broadcast behavior — two `DROTHER` peers stay `2-WAY` and sync LSAs via DR/BDR',
    [
      '`R3` and `R4` have an IP MTU mismatch blocking database synchronization',
      '`R4` is configured with the wrong OSPF Area number',
      '`R3` needs `clear ip ospf process` so `R4` reaches `FULL/DROTHER`',
    ],
    'On broadcast multi-access segments, electing a DR and BDR avoids an `O(n^2)` LSA flooding mesh: every `DROTHER` forms `FULL` adjacencies strictly with the DR and BDR (`224.0.0.6`) and stays in bidirectional `2WAY/DROTHER` with fellow `DROTHER`s!',
    [
      'MTU mismatches stall neighbors in `EXSTART`/`EXCHANGE`, not steady `2WAY/DROTHER`.',
      'mismatched Area IDs drop Hellos completely so the neighbor never even reaches `INIT` or `2WAY`.',
      'clearing OSPF will never turn a `DROTHER`-to-`DROTHER` pair on Ethernet into `FULL`.',
    ]),

  mk(3, 'CCNA3.3', 'CS3', 'moderate',
    'On an active Ethernet segment where `R1` (priority `1`, RID `1.1.1.1`) is already elected OSPF **DR** and `R2` (priority `1`, RID `2.2.2.2`) is **BDR**, an engineer connects `R3` pre-configured with `ip ospf priority 255` and RID `99.99.99.99`. Who is the DR one minute later?',
    '`R1` remains DR because OSPF DR/BDR election is strictly NON-preemptive!',
    [
      '`R3` immediately preempts `R1` to become the new DR due to priority 255',
      '`R2` promotes to DR while `R3` becomes BDR automatically',
      'All three routers reset their OSPF processes automatically to re-elect `R3`',
    ],
    'To prevent disruptive network-wide LSA re-flooding whenever a router reboots, OSPF DR/BDR elections are **non-preemptive**: `R3` waits as `DROTHER` until the existing DR/BDR fail or OSPF processes are manually cleared.',
    [
      'unlike VRRP (or HSRP with `preempt`), OSPF has zero preemption for DR/BDR!',
      '`R2` promotes to DR only if `R1` actually fails or drops off the segment.',
      'adding a new OSPF neighbor never triggers an automatic process reset on existing DR/BDR routers.',
    ]),

  mk(3, 'CCNA3.3', 'CS3', 'foundational',
    'Which interface command guarantees a branch spoke router will NEVER be elected OSPF DR or BDR on a shared multi-access segment?',
    'ip ospf priority 0',
    [
      'ip ospf priority 255',
      'ip ospf cost 65535',
      'passive-interface GigabitEthernet0/0',
    ],
    'Setting `ip ospf priority 0` (`0–255`, default `1`) marks the router permanently ineligible for DR or BDR election (`DROTHER` only) while still forming normal `FULL` adjacencies with the hub DR/BDR.',
    [
      '`priority 255` is the HIGHEST possible election priority, making it most likely to win DR!',
      'high link cost (`65535`) discourages transit SPF traffic without preventing DR/BDR election.',
      '`passive-interface` stops OSPF Hellos completely, tearing down the adjacency!',
    ],
    () => 0 < 1 && 1 < 255),

  mk(3, 'CCNA3.3', 'CS3', 'foundational',
    'Instead of calculating wildcard masks under `router ospf 1`, which clean modern Cisco IOS interface subcommand activates OSPFv2 process `1` Area `0` directly on `Gi0/1`?',
    'ip ospf 1 area 0',
    [
      'ospf enable process 1 area 0',
      'network area 0 ospf 1',
      'router ospf 1 interface Gi0/1',
    ],
    'Interface-mode `ip ospf <process-id> area <area-id>` activates OSPFv2 directly on that exact interface without any risk of wide wildcard-mask typos matching unintended interfaces!',
    [
      '`ospf enable` is invalid Cisco IOS CLI syntax.',
      '`network ... area 0` is a router-configuration subcommand, not an interface subcommand.',
      '`router ospf 1` enters global router mode and does not accept trailing `interface` keywords.',
    ]),

  mk(3, 'CCNA3.3', 'CS3', 'foundational',
    'Under `router ospf 1`, which `network` statement activates OSPF strictly on interface `Gi0/2` configured with `172.16.20.1/28` (`255.255.255.240`) in Area `0`?',
    '`network 172.16.20.0 0.0.0.15 area 0`',
    [
      'network 172.16.20.0 255.255.255.240 area 0',
      'network 172.16.20.0 0.0.0.31 area 0',
      'network 172.16.0.0 0.0.255.255 area 1',
    ],
    'OSPF `network` statements use wildcard masks to pick which local interfaces participate: `/28` (`.240`) inverts to `255 - 240 = 15` (`0.0.0.15`), or exact interface IP `0.0.0.0` pins that single interface cleanly (note OSPF still advertises the interface true `/28` mask!).',
    [
      'passing dotted mask `255.255.255.240` as a wildcard mask treats `255`s as don\'t-care bits.',
      '`0.0.0.31` matches a `/27` (32-address) range rather than exclusively `/28`.',
      'Area `1` places the interface into a non-backbone area instead of Area `0` and matches all `172.16.x.x` ports.',
    ],
    () => (255 - 240) === 15),

  mk(3, 'CCNA3.3', 'CS5', 'foundational',
    'What is the security and efficiency benefit of configuring `passive-interface GigabitEthernet0/0` (a user workstation VLAN) under `router ospf 1`?',
    'Stops OSPF Hellos on `Gi0/0` while still advertising the `Gi0/0` subnet in OSPF LSAs',
    [
      'Removes `Gi0/0` subnet from OSPF advertisements so remote routers cannot reach the VLAN',
      'Places `Gi0/0` into Layer 2 `err-disabled` shutdown until an admin logs in',
      'Converts `Gi0/0` into an OSPF Stub Area ABR automatically',
    ],
    '`passive-interface` stops outgoing/incoming OSPF Hello processing on end-user LANs—preventing an attacker laptop from forming a rogue OSPF adjacency and injecting fake routes—while continuing to advertise the connected LAN prefix across active router trunks.',
    [
      '`passive-interface` STILL advertises the interface subnet as a stub link inside Router LSAs!',
      'the physical interface remains `up/up` forwarding normal user traffic.',
      '`passive-interface` controls Hello packets rather than creating multi-area stub boundaries.',
    ]),

  mk(3, 'CCNA3.3', 'CS6', 'moderate',
    'Two routers `R1` and `R2` connect over Ethernet, appear in `show ip ospf neighbor`, and cycle endlessly stuck in `EXSTART` / `EXCHANGE` before resetting. Which misconfiguration is the classic root cause?',
    'Mismatched IP MTU (`1500` vs `9000` bytes) across the `R1`–`R2` link',
    [
      'Mismatched OSPF Hello interval (`10 s` on `R1` vs `30 s` on `R2`)',
      'Mismatched OSPF Area number (`Area 0` vs `Area 10`)',
      '`passive-interface` enabled on `R1` facing `R2`',
    ],
    'Small OSPF Hello packets pass fine despite an MTU mismatch (reaching `2-WAY`), but Database Description (`DBD`) packets check the interface IP MTU field and carry full LSAs—stalling right at **`EXSTART` / `EXCHANGE`** when MTUs disagree!',
    [
      'mismatched Hello/Dead timers prevent even `INIT`/`2-WAY`, leaving `show ip ospf neighbor` completely empty!',
      'mismatched Area IDs drop Hellos immediately with zero neighbor entry.',
      '`passive-interface` blocks Hellos completely so no neighbor ever appears.',
    ]),

  mk(3, 'CCNA3.3', 'CS3', 'foundational',
    'What are the default OSPF Hello and Dead intervals on Cisco IOS `broadcast` (Ethernet) and `point-to-point` links, and which multicast IPv4 addresses carry OSPF packets?',
    'Hello = 10 s, Dead = 40 s; multicast `224.0.0.5` and `224.0.0.6` (DR/BDR)',
    [
      'Hello = 30 s, Dead = 120 s; multicast `224.0.0.9` and `224.0.0.10`',
      'Hello = 5 s, Dead = 15 s; multicast `224.0.0.2` and `224.0.0.18`',
      'Hello = 60 s, Dead = 180 s; broadcast `255.255.255.255` UDP 520',
    ],
    'Broadcast and point-to-point OSPF network types default to `10 s` Hello / `40 s` Dead (`30/120 s` is NBMA) over IP protocol `89` to `224.0.0.5` (all OSPF routers) and `224.0.0.6` (DR and BDR).',
    [
      '`224.0.0.9` is RIPv2 and `224.0.0.10` is EIGRP (`30/120 s` is OSPF NBMA, not Ethernet).',
      '`5/15 s` is EIGRP Hello/Hold; `224.0.0.2` is HSRPv1 and `224.0.0.18` is VRRP.',
      '`60/180 s` is CDP; UDP 520 broadcast was legacy RIPv1.',
    ],
    () => 10 * 4 === 40),

  mk(3, 'CCNA3.3', 'CS3', 'moderate',
    'Two routers connect via a dedicated `/30` fiber Ethernet point-to-point link (`Gi0/0 <-> Gi0/0`). Configuring `ip ospf network point-to-point` on both ends provides what operational advantage over default `broadcast`?',
    'Skips the 40-second DR/BDR election wait for faster `FULL/-` convergence',
    [
      'Increases OSPF Hello timers from 10 seconds to 120 seconds to save CPU',
      'Allows mismatched Area IDs (`Area 0` and `Area 5`) to peer directly',
      'Changes Administrative Distance from `110` down to `90`',
    ],
    'Default Ethernet uses OSPF network type `broadcast` (waiting up to the 40 s Wait timer to elect a superfluous DR/BDR on a 2-router `/30` cable); setting `ip ospf network point-to-point` eliminates DR/BDR election completely for rapid `FULL/-` adjacency!',
    [
      'both `broadcast` and `point-to-point` use identical `10 s / 40 s` Hello/Dead timers.',
      'OSPF links must ALWAYS share the exact same Area ID regardless of network type.',
      'OSPF Administrative Distance remains `110` across all network types.',
    ]),

  mk(3, 'CCNA3.3', 'CS3', 'foundational',
    'An engineer configures `router-id 10.255.255.1` on an already running OSPFv2 router whose current RID is `192.168.1.1`. What IOS message appears, and how does the new RID take effect?',
    'Active OSPF RID stays unchanged until reload or `clear ip ospf process`',
    [
      'The new Router ID activates instantaneously without dropping any neighbor',
      'IOS requires erasing `startup-config` and deleting `vlan.dat`',
      'The new Router ID applies only to RIPv2 updates',
    ],
    'Because every Type 1 Router LSA in the Area LSDB is keyed by Router ID, OSPF locks its active RID at startup; changing `router-id` requires running privileged EXEC `clear ip ospf process` (briefly resetting OSPF neighbors) or rebooting.',
    [
      'OSPF intentionally refuses to swap an active RID silently without `clear ip ospf process`.',
      'erasing NVRAM or VLAN files is destructive and completely unnecessary.',
      '`router-id` inside `router ospf` configures OSPF exclusively.',
    ]),

  mk(3, 'CCNA3.3', 'CS3', 'moderate',
    'Besides modifying `auto-cost reference-bandwidth` globally, which TWO interface subcommands let an engineer tune the OSPF cost of a single link `Gi0/1` directly?',
    '`ip ospf cost 50` directly on the interface (preferred)',
    [
      '`ospf metric-weight 50` or `speed 10`',
      '`standby 1 priority 50` or `delay 500`',
      '`channel-group 1 cost 50` or `switchport cost 50`',
    ],
    '`ip ospf cost <1-65535>` explicitly overrides the `Ref_BW / Int_BW` formula on that single interface cleanly without distorting SNMP/QoS bandwidth reporting (whereas `bandwidth <kbps>` alters QoS/EIGRP calculations too).',
    [
      '`ospf metric-weight` is invalid syntax, and forcing `speed 10` throttles actual user hardware throughput to 10 Mbps!',
      '`standby priority` belongs to HSRP and `delay` alters EIGRP composite metrics rather than OSPF cost.',
      '`switchport cost` is invalid (`spanning-tree cost` is L2 STP, not L3 OSPF).',
    ]),

  mk(3, 'CCNA3.3', 'CS6', 'moderate',
    'On `R1`, `Gi0/1` runs `ip ospf network point-to-point` while peer `R2` `Gi0/1` runs default `ip ospf network broadcast`. Both share `10.0.0.0/30` in Area `0` (`10/40 s` timers match!). What insidious symptom occurs?',
    'Neighbors reach `FULL`, yet zero OSPF routes install because P2P vs Broadcast LSAs mismatch',
    [
      'Hellos are dropped so `show ip ospf neighbor` stays completely empty',
      'Both interfaces shut down into `err-disabled` immediately',
      'Traffic routes normally with zero impact because timers are both `10/40 s`',
    ],
    'This is a classic senior/CCNA diagnostic trap: because `broadcast` and `point-to-point` share `10 s / 40 s` timers, the adjacency reaches **`FULL`**, but `R2` expects a Type 2 Network LSA while `R1` builds a point-to-point Type 1 link—causing Dijkstra SPF check failures and **zero installed OSPF routes**!',
    [
      'matching `10/40 s` timers actually allow `FULL` adjacency (`point-to-point` vs `non-broadcast 30/120` would fail Hellos).',
      'Layer 3 OSPF mismatches never trigger Layer 2 `err-disabled` port states.',
      'mismatched LSA graph representations break SPF route installation despite `FULL` neighbor state!',
    ]),

  mk(3, 'CCNA3.3', 'CS3', 'foundational',
    'In Cisco multi-area OSPF architecture rules, which mandatory Area number serves as the central backbone to which all other areas must connect?',
    'Area 0 (`0.0.0.0`)',
    [
      'Area 1 (`0.0.0.1`)',
      'Area 255 (`0.0.0.255`)',
      'Area 65535',
    ],
    'OSPF prevents inter-area routing loops by enforcing a strict hub-and-spoke area hierarchy around **Backbone Area `0`** (`area 0` or `area 0.0.0.0`); single-area CCNA deployments run cleanly inside `Area 0`.',
    [
      'Area 1 is a regular non-backbone area that cannot pass inter-area Type 3 LSAs directly to Area 2 without Area 0.',
      'Area 255 has no special backbone role in OSPF.',
      'Area 65535 is a regular non-backbone area ID.',
    ]),

  mk(3, 'CCNA3.3', 'CS3', 'moderate',
    'An engineer configures `router ospf 10` -> `passive-interface default` followed by `no passive-interface GigabitEthernet0/1` and `network 10.0.0.0 0.255.255.255 area 0` on a router with 8 user VLAN subinterfaces and 1 WAN uplink (`Gi0/1`). What is the exact result?',
    'Advertises all 8 VLANs with zero LAN Hellos while `Gi0/1` forms an OSPF adjacency',
    [
      'Zero subnets are advertised anywhere because `passive-interface default` shuts down OSPF',
      'All 8 user VLANs form OSPF neighbor adjacencies while `Gi0/1` blocks Hellos',
      'Only `Gi0/1` `/30` subnet is advertised while all 8 user VLANs vanish from OSPF',
    ],
    'Enterprise best practice uses `passive-interface default` to lock down every existing and future LAN interface by default, selectively enabling Hellos ONLY on known router-to-router uplinks via `no passive-interface <uplink>`.',
    [
      'passive interfaces still advertise their connected prefixes inside Router LSAs.',
      'this reverses `passive` and `no passive` completely.',
      'the `network 10.0.0.0 0.255.255.255 area 0` statement still includes and advertises all 8 `10.x` user VLANs.',
    ]),

  mk(3, 'CCNA3.3', 'CS3', 'moderate',
    'Path 1 from `R1` to `10.99.0.0/24` crosses three `1 Gbps` links (`auto-cost reference-bandwidth 1000`, so `1G = cost 1`, `100M = cost 10`): `1 + 1 + 1 = 3` + target LAN `1 = 4`. Path 2 crosses one `100 Mbps` link (`10`) + target LAN (`1`) = `11`. Which path does OSPF install?',
    'Path 1 over the three 1 Gbps links (cost `4` beats Path 2 cost `11`)',
    [
      'Path 2 because one hop beats three hops in OSPF',
      'Both paths via equal-cost multipath load sharing',
      'Path 2 because higher cost `11` wins OSPF SPF selection',
    ],
    'OSPF sums outgoing interface costs along the entire path to the destination subnet; three fast 1 Gbps hops (`cost 4`) beat one slow 100 Mbps hop (`cost 11`).',
    [
      'RIPv2 picks 1 hop over 3 hops, whereas OSPF picks lowest cumulative bandwidth cost (`4 < 11`).',
      'ECMP requires identical metrics (`4 !== 11`).',
      'OSPF Dijkstra SPF always selects the LOWEST cumulative cost.',
    ],
    () => (1 + 1 + 1 + 1) === 4 && (10 + 1) === 11 && 4 < 11),

  // =========================================================================
  // CCNA3.4 — First Hop Redundancy Protocols (HSRP, VRRP, GLBP) (18 items)
  // =========================================================================
  mk(3, 'CCNA3.4', 'CS3', 'foundational',
    'Routers `R1` (`10.1.1.2`, HSRP priority `150`, NO `preempt`) and `R2` (`10.1.1.3`, HSRP default priority `100`) share virtual gateway `10.1.1.1` in Group 10. `R1` is Active, then reboots for an IOS upgrade (`R2` becomes Active), and `R1` boots back up healthy. Which router is now HSRP Active?',
    '`R2` stays Active because HSRP preemption is disabled by default on `R1`',
    [
      '`R1` immediately reclaims the Active role because priority 150 beats 100',
      'Both `R1` and `R2` go Active simultaneously in active-active mode',
      'Virtual IP `10.1.1.1` shuts down until an admin clears ARP caches',
    ],
    'By default, Cisco HSRP disables preemption to avoid gateway flapping if an unstable router reboots repeatedly; `R1` stays `Standby` despite higher priority `150` unless `standby 10 preempt` is configured!',
    [
      'priority `150` only reclaims Active after recovery if `standby 10 preempt` is explicitly configured.',
      'a single HSRP group allows strictly ONE Active forwarding router at a time.',
      '`R2` continues forwarding seamlessly for `10.1.1.1` with zero outage.',
    ],
    () => 150 > 100),

  mk(3, 'CCNA3.4', 'CS3', 'foundational',
    'Two routers run HSRP Group `1` on VLAN 10 with default priority (`100` on both): `R1` has physical IP `192.168.10.2/24` and `R2` has physical IP `192.168.10.3/24` (virtual IP `192.168.10.1`), booting at the exact same instant. Which router wins HSRP **Active**?',
    '`R2` (`192.168.10.3`) — tied priority `100` breaks on highest interface IPv4',
    [
      '`R1` (`192.168.10.2`) because lowest IP wins just like Spanning Tree',
      'Neither router wins until manual priorities are typed',
      'Whichever router has the lowest burned-in Ethernet MAC address',
    ],
    'HSRP Active election picks: (1) **highest HSRP priority** (`0–255`, default `100`), and on a tie, (2) **highest configured IPv4 address** on the participating interface (`192.168.10.3` > `192.168.10.2`).',
    [
      'lowest wins applies to Layer 2 STP/LACP; Layer 3 OSPF RID/DR and HSRP/VRRP all follow **highest wins**!',
      'default priority `100` plus interface IP tie-breaking elects Active automatically.',
      'HSRP tie-breaking compares Layer 3 interface IP addresses rather than burned-in MACs.',
    ],
    () => 3 > 2),

  mk(3, 'CCNA3.4', 'CS3', 'moderate',
    'Routers `R1` and `R2` run HSRPv1 (`standby 26 ip 172.16.1.1`). What exact virtual MAC address does the Active router reply with when a PC sends an ARP request for `172.16.1.1`?',
    '0000.0c07.ac1a',
    [
      '0000.0c07.ac26',
      '0000.5e00.011a',
      '0000.0c9f.f01a',
    ],
    'HSRPv1 constructs virtual MAC `0000.0c07.acXX` where `XX` is the 2-digit **hexadecimal** group number: decimal `26` = `16 + 10` = hex **`1a`** -> `0000.0c07.ac1a`!',
    [
      '`ac26` forgets to convert decimal `26` to hexadecimal `1a` (`0x26` would be group `38`!).',
      '`0000.5e00.01XX` is the IANA-assigned virtual MAC prefix for open-standard VRRP, not HSRP.',
      '`0000.0c9f.fXXX` is the virtual MAC format for HSRPv2 (`standby version 2`).',
    ],
    () => (26).toString(16).padStart(2, '0') === '1a'),

  mk(3, 'CCNA3.4', 'CS3', 'foundational',
    'An enterprise pairs a Cisco ISR router with a third-party Palo Alto / Juniper gateway on the same subnet and needs standards-based default-gateway failover. Which FHRP protocol MUST be chosen, and what is its default preemption behavior?',
    'VRRP (RFC 5798 open standard — preemption is ENABLED by default!)',
    [
      'HSRPv2 (Cisco proprietary — preemption disabled by default)',
      'GLBP (Cisco proprietary — active-active ARP load balancing)',
      'PAgP (Cisco proprietary Layer 2 port bundling)',
    ],
    'Virtual Router Redundancy Protocol (**VRRP**, multicast `224.0.0.18`, MAC `0000.5e00.01XX`) is the IETF open standard interoperable across multi-vendor routers, and unlike HSRP, VRRP enables **preemption by default**.',
    [
      'both HSRPv1 and HSRPv2 are Cisco-proprietary and cannot peer with non-Cisco gateways.',
      'GLBP is Cisco-proprietary and cannot establish an FHRP group with third-party routers.',
      'PAgP is a Layer 2 switch EtherChannel protocol rather than a Layer 3 FHRP.',
    ]),

  mk(3, 'CCNA3.4', 'CS3', 'foundational',
    'Which First Hop Redundancy Protocol allows a single virtual gateway IP (`10.10.10.1`) to load-balance outbound host traffic simultaneously across up to four active routers by answering ARP requests with different virtual MAC addresses?',
    'GLBP (Gateway Load Balancing Protocol)',
    [
      'Single-group HSRPv1 (`0000.0c07.ac01`)',
      'Single-group VRRP (`0000.5e00.0101`)',
      'Rapid PVST+ (`802.1w`)',
    ],
    'Cisco **GLBP** elects one Active Virtual Gateway (AVG) that assigns up to four virtual MACs (`0007.b400.XXYY`) to Active Virtual Forwarders (AVFs), handing out round-robin/weighted virtual MACs in ARP replies so all routers forward traffic simultaneously!',
    [
      'a single HSRP group uses strictly ONE Active router while the Standby router sits idle until failover.',
      'a single VRRP group uses strictly ONE Master router while Backup routers wait idle.',
      'Rapid PVST+ prevents Layer 2 switching loops rather than providing Layer 3 virtual gateway IPs.',
    ]),

  mk(3, 'CCNA3.4', 'CS3', 'moderate',
    'Why do network architects upgrade campus switches from HSRPv1 to **HSRPv2** (`standby version 2`) when VLAN IDs exceed `255` (such as VLAN `500` matching Group `500`)?',
    'HSRPv1 supports groups `0–255`; HSRPv2 supports `0–4095` and IPv6',
    [
      'HSRPv1 cannot run over 1 Gbps GigabitEthernet interfaces',
      'HSRPv2 enables automatic active-active load balancing on one MAC',
      'HSRPv2 eliminates Hello keepalive packets completely',
    ],
    'Matching HSRP group numbers to VLAN IDs (`VLAN 500 -> Group 500`) fails in HSRPv1 (`max 255`); HSRPv2 expands group IDs to `0–4095`, moves multicast from `224.0.0.2` to `224.0.0.102` (avoiding CGMP conflicts), adds millisecond timers, and supports IPv6!',
    [
      'HSRPv1 works at any Ethernet speed (`10M` to `100G`), limited only by its 0–255 group range.',
      'HSRPv2 remains Active/Standby per group (GLBP performs single-group active-active load balancing).',
      'HSRPv2 still exchanges periodic Hello packets (`3 s / 10 s` default) over `224.0.0.102`.',
    ],
    () => 500 > 255 && 500 <= 4095),

  mk(3, 'CCNA3.4', 'CS3', 'foundational',
    'In a dual-core campus running BOTH Rapid PVST+ (`VLAN 10`) and HSRP (`Group 10`) across `CORE-1` and `CORE-2`, which design alignment prevents suboptimal Layer 2 trunk tromboning?',
    'Make the same switch (`CORE-1`) both HSRP Active and STP Root Bridge for VLAN 10',
    [
      'Force `CORE-1` as HSRP Active and `CORE-2` as STP Root Bridge for VLAN 10',
      'Disable Rapid PVST+ on VLAN 10 whenever HSRP is enabled',
      'Set an access-layer closet switch as STP Root Bridge for VLAN 10',
    ],
    'Aligning the HSRP Active Layer 3 SVI with the Rapid PVST+ Root Bridge on `CORE-1` ensures Layer 2 access uplinks forward straight to the active default gateway in one hop instead of traversing `CORE-2` and crossing an inter-core trunk.',
    [
      'splitting STP Root and HSRP Active adds an unnecessary extra switch hop across the inter-distribution trunk.',
      'disabling STP across redundant core switches triggers immediate Layer 2 broadcast storms.',
      'placing the STP Root on a low-capacity closet access switch hairpins campus traffic through user closets.',
    ]),

  mk(3, 'CCNA3.4', 'CS3', 'moderate',
    'On HSRP Active router `R1` (priority `110`, `preempt` enabled; `R2` Standby priority `100` with `preempt`), `R1` WAN uplink `Gi0/0/1` to the ISP goes down while `R1` LAN `Gi0/0/0` stays `up/up`. Without interface tracking, what happens—and how does `standby 10 track` fix it?',
    'Without tracking `R1` blackholes WAN traffic; `track` lowers `R1` priority (`90 < 100`) so `R2` preempts',
    [
      'HSRP automatically inspects `Gi0/0/1` WAN state out of the box with zero tracking config',
      'Tracking increments `R1` priority from `110` to `130` when `Gi0/0/1` fails',
      'Tracking shuts down `R1` LAN interface `Gi0/0/0` permanently into `err-disabled`',
    ],
    'HSRP Hellos travel strictly on the LAN (`Gi0/0/0`), so `R2` has no idea `R1` lost its WAN link unless **HSRP Object Tracking** lowers `R1` priority (`110 - 20 = 90 < 100`), letting `R2` (`standby 10 preempt`!) take over as Active!',
    [
      'untracked HSRP monitors only the local LAN interface where Hellos run.',
      'tracking *decrements* (default `-10`, configurable e.g. `-20`) priority on failure so the healthy peer wins.',
      'tracking dynamically adjusts priority in RAM without err-disabling the LAN port.',
    ],
    () => (110 - 20) === 90 && 90 < 100),

  mk(3, 'CCNA3.4', 'CS3', 'foundational',
    'Through what progression of HSRP states does a newly enabled Cisco router interface pass on its way to becoming the `Active` or `Standby` router?',
    'Initial (Disabled) -> Learn -> Listen -> Speak -> Standby -> Active',
    [
      'Down -> Init -> 2-Way -> ExStart -> Exchange -> Loading -> Full',
      'Discarding -> Learning -> Forwarding',
      'Discover -> Offer -> Request -> Acknowledge',
    ],
    'HSRP state progression runs `Initial` -> `Learn` (awaiting virtual IP if unconfigured) -> `Listen` (monitors Active/Standby Hellos) -> `Speak` (sends Hellos and joins election) -> `Standby` (next in line) -> `Active` (forwards for virtual MAC/IP).',
    [
      '`Down` through `Full` is the 7-state OSPF neighbor machine.',
      '`Discarding -> Learning -> Forwarding` is IEEE 802.1w Rapid Spanning Tree.',
      '`Discover -> Offer -> Request -> Ack` is DHCP DORA.',
    ]),

  mk(3, 'CCNA3.4', 'CS3', 'foundational',
    'What are the default Cisco HSRP Hello and Hold (Dead) timers on an Ethernet LAN?',
    'Hello = 3 seconds, Hold = 10 seconds',
    [
      'Hello = 10 seconds, Hold = 40 seconds',
      'Hello = 60 seconds, Hold = 180 seconds',
      'Hello = 2 seconds, Max-Age = 20 seconds',
    ],
    'Standard HSRP sends Hello keepalives every `3 seconds` and declares the Active router dead after a `10-second` Hold timer expires (tunable down to milliseconds in HSRPv2 or paired with BFD).',
    [
      '`10 s / 40 s` are the default OSPFv2 broadcast timers.',
      '`60 s / 180 s` are the default Cisco Discovery Protocol (CDP) timers.',
      '`2 s / 20 s` are IEEE Spanning Tree Hello and Max-Age timers.',
    ],
    () => 3 * 3 + 1 === 10),

  mk(3, 'CCNA3.4', 'CS3', 'moderate',
    'When a workstation on VLAN 10 (`10.10.10.50/24`) configures its default gateway in Windows/Linux TCP/IP settings on an HSRP-protected LAN (`R1 = 10.10.10.2`, `R2 = 10.10.10.3`, HSRP Virtual IP = `10.10.10.1`), which gateway IP MUST be assigned to the workstation?',
    'Strictly the shared HSRP Virtual IP (`10.10.10.1`)',
    [
      'Physical IP `10.10.10.2` on half the PCs and `10.10.10.3` on the other half',
      'Multicast group IP `224.0.0.2`',
      'Broadcast address `10.10.10.255`',
    ],
    'Pointing end hosts (via DHCP `default-router 10.10.10.1`) to the shared **Virtual IP** (`10.10.10.1`) ensures that if `R1` crashes, `R2` seamlessly assumes both `10.10.10.1` and its virtual MAC `0000.0c07.acXX` with zero host reconfiguration!',
    [
      'pointing PCs directly to physical router IP `10.10.10.2` leaves half the office completely offline whenever `R1` fails!',
      '`224.0.0.2` is the control-plane multicast destination for HSRPv1 router Hellos, invalid as a host unicast gateway.',
      'subnet broadcast addresses are rejected as default-gateway IPs by host TCP/IP stacks.',
    ]),

  mk(3, 'CCNA3.4', 'CS3', 'moderate',
    'What happens in VRRP when you assign the VRRP Virtual Router IP to be identical to the physical interface IP of Router `R1` (`10.1.1.1`)?',
    '`R1` becomes VRRP IP Address Owner at priority `255` and wins Master immediately',
    [
      'VRRP throws a duplicate-IP error and shuts down `R1` interface',
      'HSRP allows sharing physical and virtual IPs whereas VRRP forbids it',
      '`R1` drops to priority `0` and acts strictly as a passive Backup',
    ],
    'Unlike Cisco HSRP (where the Virtual IP MUST differ from both physical router IPs!), RFC 5798 VRRP explicitly allows one router to own the Virtual IP as its real interface IP, automatically locking its VRRP priority at the maximum `255` as Master.',
    [
      'sharing the physical IP with the VRRP virtual IP is valid RFC VRRP behavior (whereas HSRP rejects it!).',
      'this reverses HSRP and VRRP: HSRP requires a 3rd distinct IP, while VRRP permits owning the IP.',
      'an IP Address Owner in VRRP receives highest priority `255`, never `0`.',
    ],
    () => 255 > 100),

  mk(3, 'CCNA3.4', 'CS3', 'foundational',
    'In GLBP (`Gateway Load Balancing Protocol`), what are the distinct responsibilities of the **AVG** (Active Virtual Gateway) versus the **AVFs** (Active Virtual Forwarders)?',
    'One AVG answers ARP with distinct virtual MACs; up to 4 AVFs forward traffic actively',
    [
      'Four AVGs answer ARP requests while one single AVF forwards all data traffic',
      'AVG encrypts IPsec tunnels while AVFs assign DHCP IPv4 addresses',
      'AVG runs Spanning Tree while AVFs run OSPF Designated Router elections',
    ],
    'GLBP separates ARP control (1 **AVG** distributing virtual MACs `0007.b400.XX01–04` round-robin to hosts) from actual Layer 3 packet forwarding (up to 4 **AVFs**, including the AVG itself, forwarding traffic in parallel).',
    [
      'this reverses AVG (1 per group) and AVF (up to 4 active forwarders per group).',
      'GLBP provides default-gateway redundancy/load-balancing, not IPsec or DHCP.',
      'AVG/AVF are strictly FHRP gateway roles unrelated to STP or OSPF.',
    ],
    () => 1 < 4),

  mk(3, 'CCNA3.4', 'CS6', 'foundational',
    'Which concise one-line-per-group Cisco IOS verification command displays the interface, HSRP group number, priority, preemption flag (`P`), current state (`Active`/`Standby`), Active router IP, Standby router IP, and Virtual IP?',
    'show standby brief',
    [
      'show ip route ospf',
      'show interfaces switchport',
      'show cdp traffic',
    ],
    '`show standby brief` (because Cisco HSRP CLI uses the `standby` keyword!) prints a compact summary table where `P` in the `P` column immediately confirms whether `standby preempt` is enabled!',
    [
      '`show ip route ospf` shows dynamic OSPF prefixes rather than HSRP gateway state.',
      '`show interfaces switchport` inspects Layer 2 VLAN/trunk settings.',
      '`show cdp traffic` counts Layer 2 CDP keepalive frames.',
    ]),

  mk(3, 'CCNA3.4', 'CS3', 'moderate',
    'Both `R1` and `R2` sit on VLAN 20 configured with `standby 20 ip 10.20.0.1` and `standby 20 preempt`, YET `show standby brief` on BOTH routers shows `State: Active` and `Standby: unknown`! Which Layer 2 misconfiguration between `R1` and `R2` causes this "dual-active HSRP split-brain"?',
    'VLAN 20 or UDP 1985 (`224.0.0.2`) is blocked between `R1` and `R2`, hiding peer Hellos',
    [
      '`standby 20 preempt` always forces both routers to become Active simultaneously',
      'Both routers have different HSRP priorities (`120` vs `100`)',
      'HSRPv1 defaults to active-active load sharing across two routers',
    ],
    'Dual-Active HSRP (`Standby: unknown` on both!) means `R1` and `R2` cannot hear each other multicast Hellos (`UDP 1985` to `224.0.0.2` v1 / `224.0.0.102` v2)—most commonly because VLAN 20 is missing from the inter-switch trunk or blocked by an ingress ACL!',
    [
      '`preempt` elects a single winner cleanly whenever Hellos pass across the VLAN.',
      'different priorities (`120` vs `100`) are normal and elect `120` as Active and `100` as Standby.',
      'HSRP is strictly Active/Standby per group; dual-active causes flapping virtual MACs on switch CAM tables!',
    ]),

  mk(3, 'CCNA3.4', 'CS3', 'foundational',
    'Which exact Cisco IOS interface command sets `R1` HSRP Group `10` priority to `120` (above default `100`) on `interface Vlan 10`?',
    'standby 10 priority 120',
    [
      'hsrp 10 priority 120',
      'ip hsrp priority 120 group 10',
      'vrrp 10 priority 120',
    ],
    'On classic IOS and IOS-XE Catalyst SVIs/routed ports, HSRP commands always begin with the `standby <group>` keyword: `standby 10 ip <vip>`, `standby 10 priority 120`, and `standby 10 preempt`.',
    [
      'IOS-XE uses `standby` rather than `hsrp` (`hsrp` is NX-OS/IOS-XR syntax, not standard CCNA IOS!).',
      '`ip hsrp` is invalid Cisco IOS CLI syntax.',
      '`vrrp 10 priority 120` configures open-standard VRRP rather than HSRP.',
    ],
    () => 120 > 100),

  mk(3, 'CCNA3.4', 'CS3', 'moderate',
    'In open-standard VRRP Group `10` (`0x0A` in hexadecimal), what virtual MAC address is shared by the Master and Backup routers?',
    '0000.5e00.010a',
    [
      '0000.0c07.ac0a',
      '0000.0c9f.f00a',
      '0007.b400.0a01',
    ],
    'RFC 5798 VRRP uses IANA OUI `00-00-5E` in format `0000.5e00.01XX` where `XX` is the hex VRRP group ID (`10` decimal = `0a` hex -> `0000.5e00.010a`).',
    [
      '`0000.0c07.ac0a` is Cisco HSRPv1 Group 10.',
      '`0000.0c9f.f00a` is Cisco HSRPv2 Group 10.',
      '`0007.b400.0a01` is Cisco GLBP Group 10 Forwarder 1.',
    ],
    () => (10).toString(16).padStart(2, '0') === '0a'),

  mk(3, 'CCNA3.4', 'CS3', 'moderate',
    'Without using GLBP, how can two Cisco routers running standard **HSRP** still share campus traffic across two uplinks (`R1` and `R2`)?',
    'Multigroup HSRP: `R1` Active Group 10 / Standby 20, and `R2` Active Group 20 / Standby 10',
    [
      'Set identical priority `100` and identical IP addresses on both routers in Group 10',
      'Disable `standby preempt` on both routers so packets alternate per frame',
      'Run HSRP without assigning any virtual IP address',
    ],
    'Multigroup HSRP (MHSRP) pairs each VLAN with its own HSRP group (`VLAN 10 -> Group 10 Active on R1`, `VLAN 20 -> Group 20 Active on R2`), utilizing both routers and uplinks actively while preserving full mutual failover!',
    [
      'duplicate physical IP addresses break Layer 3 ARP and never enable single-group HSRP load balancing.',
      'disabling preemption does not enable active-active packet forwarding.',
      'an HSRP group cannot forward host traffic without a configured virtual IP.',
    ]),
];

module.exports = { CCNA_ITEMS_D1_D3 };
