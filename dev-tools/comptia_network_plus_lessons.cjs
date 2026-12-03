#!/usr/bin/env node
'use strict';

// Native CompTIA Network+ (N10-009) learning-library chapters (5 chapters x 4 sections = 20 lessons),
// 20 inline 4-choice retrieval checks (0.0% tied-or-longer, 0 warningCodes),
// and 5 original accessible plain-text / SVG architectural diagrams with placements.

const { NETPLUS_UNITS, unitReferences } = require('./comptia_network_plus_blueprint.cjs');

const NETPLUS_CHAPTER_SPECS = [
  {
    summary: 'Master OSI and TCP/IP encapsulation, switching/routing/NAT/PAT, IANA ports, IPv4 VLSM and supernetting, IPv6 addressing, cloud overlays (SD-WAN/VXLAN), and copper/fiber cabling standards across N10-009 Domain 1.0.',
    objective: 'Map protocol behaviors, addressing boundaries, encapsulation layers, and physical cabling limits accurately across enterprise topologies.',
    sections: [
      {
        heading: 'OSI and TCP/IP Encapsulation, Frames, and Segments',
        content: 'Trace data encapsulation down the seven-layer OSI stack: Application (L7), Presentation (L6), Session (L5), Transport (L4 segments/datagrams with TCP/UDP ports), Network (L3 packets with IPv4/IPv6 headers and TTL/Hop Limit), Data Link (L2 Ethernet frames with source/destination MAC addresses, EtherType, and FCS CRC trailer), and Physical (L1 bits/electrical voltages/light pulses/RF waves). Remember that Layer 2 MAC headers are rewritten at every router hop while Layer 3 IP addresses stay end-to-end (absent NAT).',
        keyTerms: ['OSI encapsulation', 'PDU naming', 'Ethernet frame FCS', 'TCP three-way handshake', 'MTU and fragmentation'],
        examples: [
          'When a router forwards a packet from VLAN 10 to VLAN 20, it decrements IPv4 TTL by 1, recalculates the header checksum, and wraps the packet in a brand-new Layer 2 Ethernet frame using the next-hop MAC.',
          'TCP uses SYN, SYN-ACK, ACK plus sequence numbers and sliding window scaling for reliable delivery, while UDP omits handshakes for low-latency VoIP, DNS, and NTP.',
        ],
        nonExamples: [
          'Assuming a Layer 2 switch decrements IPv4 TTL or rewrites source MAC addresses while forwarding frames within one VLAN.',
          'Confusing Layer 5 Session management with Layer 4 Transport TCP port multiplexing.',
        ],
        misconception: 'Candidates frequently mix up which addresses change per router hop: Layer 2 MAC addresses change on EVERY routed hop, whereas Layer 3 source and destination IPs persist end-to-end unless NAT modifies them.',
        dataRows: [
          ['Layer 4 Transport', 'PDU = Segment (TCP) / Datagram (UDP); ports, windowing, flow control', 'Assigning IP routing or MAC switching to Layer 4'],
          ['Layer 3 Network', 'PDU = Packet; logical IPv4/IPv6 addressing, TTL decrement, routing tables', 'Assuming Ethernet switches forward based on Layer 3 IP tables'],
          ['Layer 2 Data Link', 'PDU = Frame; MAC addresses, 802.1Q tags, CRC/FCS error detection', 'Claiming Layer 2 switches route traffic between different IP subnets'],
        ],
        retrieval: [
          'Name the exact PDU for Layers 4, 3, 2, and 1 of the OSI model.',
          'Which header fields change at every Layer 3 router hop and which remain unchanged?',
          'How does TCP Bandwidth-Delay Product govern optimal TCP receive window sizing on high-latency WAN links?',
        ],
        transfer: 'Trace a web request from a browser tab through a Layer 2 switch and two routers to an origin server, listing source/destination MAC and IP at each hop.',
        check: {
          prompt: 'As an IPv4 packet traverses three routers between a branch workstation and a headquarters file server without NAT, which pair of header fields changes at EVERY single router hop?',
          choices: [
            'Layer 2 MACs and IPv4 TTL',
            'Destination TCP port number and application HTTP request hostname string',
            'Source IPv4 host address and destination IPv4 server address in the header',
            'TCP initial sequence number and client browser TLS cipher selection list',
          ],
          answerIndex: 0,
          rationale: 'Each router decrements the IPv4 TTL by one and encapsulates the packet inside a new Layer 2 Ethernet frame carrying the local outgoing interface MAC and next-hop MAC.',
        },
      },
      {
        heading: 'Switching, Routing, NAT/PAT, Load Balancing, and Ports',
        content: 'Distinguish Layer 2 MAC-table switching from Layer 3 routing, Layer 4/7 load balancing (round-robin, least connections, weighted, TLS offload, sticky sessions), and Address Translation: Static NAT (1-to-1 public-to-private mapping for inbound servers), Dynamic NAT (pool of public IPs), and PAT/NAT Overload (many RFC 1918 hosts sharing one public IP distinguished by unique ephemeral source ports 49152-65535). Master IANA ports: FTP 20/21, SSH/SFTP 22, Telnet 23, SMTP 25, DNS 53, DHCP 67/68, TFTP 69, HTTP 80, NTP 123, SNMP 161/162, BGP 179, LDAP 389, HTTPS 443, SMB 445, Syslog 514, LDAPS 636, RDP 3389.',
        keyTerms: ['PAT port overload', 'Layer 7 load balancer', 'MAC address table', 'well-known IANA ports', 'proxy vs reverse proxy'],
        examples: [
          'Two hundred branch workstations sharing a single ISP IPv4 address `203.0.113.10` rely on PAT (NAT overload) mapping each private socket to a distinct outbound source TCP/UDP port.',
          'A Layer 7 Application Load Balancer inspects HTTP URL paths (`/api/` vs `/images/`) and routes requests to specialized backend pools while terminating TLS.',
        ],
        nonExamples: [
          'Deploying Static 1-to-1 NAT to give 500 internal workstations outbound web access using only one public IPv4 address.',
          'Confusing SNMP polling (UDP 161) with unsolicited SNMP trap alerts (UDP 162).',
        ],
        misconception: 'Test-takers sometimes believe NAT alone is a stateful firewall or confuse Static NAT (1-to-1 inbound server publishing) with PAT (many-to-1 outbound translation using ports).',
        dataRows: [
          ['PAT (NAT Overload)', 'Translates many RFC 1918 clients onto 1 public IP via unique source ports', 'Using static 1-to-1 NAT when only one public IP exists'],
          ['L4 vs L7 Load Balancer', 'L4 routes by IP/TCP port fast; L7 inspects HTTP path/cookies and offloads TLS', 'Expecting an L4 balancer to route by URL cookie or path'],
          ['SNMP 161 vs 162', 'UDP 161 = Manager polls Agent; UDP 162 = Agent sends Trap/Inform to Manager', 'Swapping polling and trap ports in firewall ACLs'],
        ],
        retrieval: [
          'How does PAT allow two internal PCs to contact the exact same external HTTPS server concurrently over one public IP?',
          'What traffic inspection capability differentiates a Layer 7 load balancer from a Layer 4 load balancer?',
          'Which TCP/UDP ports carry BGP (179), NTP (123), TFTP (69), and DHCP (67/68)?',
        ],
        transfer: 'Compare how a firewall ACL permits outbound employee browsing via PAT versus inbound HTTPS access to an internal web server via Static NAT.',
        check: {
          prompt: 'A branch office has 180 internal workstations using RFC 1918 addresses (`10.20.0.0/24`) but only a single public IPv4 address assigned by its ISP. Which translation method allows all 180 hosts to browse the internet simultaneously?',
          choices: [
            'PAT overload mapping',
            'Static one-to-one address mapping configured manually for every internal laptop',
            'Bridge-mode Layer 2 MAC forwarding without Layer 3 gateway translation',
            'Dynamic pool translation requiring one hundred eighty separate public IPv4 leases',
          ],
          answerIndex: 0,
          rationale: 'Port Address Translation (PAT / NAT Overload) maps many private hosts onto a single public IPv4 address by tracking unique translated ephemeral source port numbers per session.',
        },
      },
      {
        heading: 'IPv4 VLSM Subnetting, Supernetting, and IPv6 Addressing',
        content: 'Master Variable-Length Subnet Masking (VLSM): always allocate the LARGEST host block first to prevent overlap, calculate usable hosts as `2^(32 - prefix) - 2` (except `/31` point-to-point RFC 3021), identify block size (`256 - interesting_octet`), network ID, broadcast ID, and CIDR supernetting (finding the longest common binary prefix across contiguous subnets). For IPv6 (128 bits, 8 hextets), apply RFC 4291 compression (omit leading zeros per hextet; replace ONE longest run of all-zero hextets with `::`), recognize `fe80::/10` link-local, `fc00::/7` (`fd00::/8`) ULA, `2000::/3` Global Unicast, `ff00::/8` Multicast, and Modified EUI-64 (insert `ff:fe` mid-MAC and invert the 7th U/L bit).',
        keyTerms: ['VLSM allocation order', 'CIDR route aggregation', 'IPv6 zero compression', 'Modified EUI-64', 'link-local vs ULA'],
        examples: [
          'Summarizing `192.168.16.0/24` through `192.168.19.0/24` (4 contiguous `/24` blocks starting on a multiple of 4) yields exact aggregate route `192.168.16.0/22`.',
          'Converting MAC `00:1a:2b:3c:4d:5e` to Modified EUI-64 flips bit 7 (`00` -> `02`) and inserts `ff:fe`, yielding interface ID `021a:2bff:fe3c:4d5e`.',
        ],
        nonExamples: [
          'Using `::` twice inside a single IPv6 address (ambiguous hextet count and invalid under RFC 4291).',
          'Allocating a `/26` (62 usable hosts) before a `/25` (126 usable hosts) starting at `.0`, which breaks alignment boundaries.',
        ],
        misconception: 'Students often forget to flip the 7th (Universal/Local) bit when computing IPv6 EUI-64 interface IDs, or forget that IPv6 uses Multicast (`ff02::1`) instead of Layer 3 broadcast.',
        dataRows: [
          ['VLSM sizing', 'Size = 2^(32-n) - 2 (/25=126, /26=62, /27=30, /28=14, /29=6, /30=2)', 'Forgetting to subtract network and broadcast addresses'],
          ['CIDR supernetting', 'Merge 2^k aligned contiguous prefixes by shortening mask by k bits', 'Summarizing non-aligned blocks that leak neighboring routes'],
          ['IPv6 compression', 'Strip leading zeros per hextet and use :: AT MOST ONCE per address', 'Writing two :: tokens or stripping trailing zeros inside a hextet'],
        ],
        retrieval: [
          'Why must VLSM engineers assign the largest required subnet first?',
          'How do you compress `2001:0db8:0000:0000:0000:00a0:0000:0001` cleanly under RFC 4291?',
          'What exact bit flip distinguishes Modified EUI-64 from raw MAC insertion of `ff:fe`?',
        ],
        transfer: 'Design a zero-overlap VLSM plan inside `10.50.10.0/24` for 100 office users, 50 Wi-Fi guests, 20 VoIP phones, and two router point-to-point links.',
        check: {
          prompt: 'Which exact CIDR summary prefix aggregates the four contiguous subnets `172.20.8.0/24`, `172.20.9.0/24`, `172.20.10.0/24`, and `172.20.11.0/24` without advertising any extra ranges?',
          choices: [
            '172.20.8.0/22',
            '172.20.8.0/23 covering only the first two blocks of the range',
            '172.20.0.0/20 summarizing sixteen contiguous class C ranges',
            '172.20.8.0/21 advertising eight blocks including unused ranges',
          ],
          answerIndex: 0,
          rationale: 'Four contiguous /24 subnets aligned on a multiple of 4 (8 through 11) share the first 22 bits (24 - log2(4) = 22), aggregating cleanly into 172.20.8.0/22.',
        },
      },
      {
        heading: 'Cloud Networking, SD-WAN, VXLAN, and Copper/Fiber Media',
        content: 'Connect on-premises infrastructure to cloud VPCs/VNets via IPsec VPNs or dedicated private circuits (Direct Connect / ExpressRoute), deploy SD-WAN for application-aware steering across MPLS/broadband/5G, and understand VXLAN (encapsulating L2 Ethernet frames inside L3 UDP 4789 packets across spine-leaf fabrics with 24-bit VNIs supporting over 16 million segments vs 4,094 VLANs). Compare copper twisted-pair limits (Cat 5e 1 Gbps / 100 m; Cat 6 10 Gbps up to 55 m; Cat 6A 10 Gbps / 100 m; Cat 8 40 Gbps / 30 m) and fiber optics: Single-Mode (OS2, yellow jacket, 9 um core, 1310/1550 nm lasers, 10-80+ km) vs Multi-Mode (OM3/OM4 aqua/violet, 50 um core, 850 nm VCSEL LEDs, 300-550 m at 10G), LC/SC/ST/MPO connectors, and SFP/SFP+/QSFP28 transceivers.',
        keyTerms: ['VXLAN UDP 4789', 'SD-WAN overlay', 'Cat 6 vs Cat 6A distance', 'SMF OS2 vs MMF OM4', 'SFP+ and QSFP28'],
        examples: [
          'A spine-leaf cloud data center needing 50,000 isolated tenant Layer 2 domains deploys VXLAN (24-bit VNI = 16,777,216 IDs) rather than classic 12-bit 802.1Q VLANs (4,094 usable IDs).',
          'Linking two campus buildings 1.8 km apart at 10 Gbps requires OS2 Single-Mode Fiber with 10GBASE-LR SFP+ transceivers because OM4 Multi-Mode reaches at most 400-550 m.',
        ],
        nonExamples: [
          'Running Cat 6 UTP 95 meters for a 10GBASE-T link (Cat 6 supports 10 Gbps only up to 55 m; Cat 6A is required for 100 m).',
          'Plugging a Single-Mode 1310 nm LR optic into an aqua OM3 Multi-Mode patch cable without mode-conditioning, causing high optical attenuation.',
        ],
        misconception: 'Learners frequently assume Multi-Mode Fiber travels farther than Single-Mode because it has a wider core; in reality, Single-Mode (9 um narrow laser path) eliminates modal dispersion and travels kilometers farther.',
        dataRows: [
          ['Cat 6 vs Cat 6A', 'Cat 6 = 10G to 55 m (1G to 100 m); Cat 6A = 10G full 100 m', 'Specifying Cat 6 for a 90-meter 10 Gbps trunk run'],
          ['SMF (OS2) vs MMF (OM4)', 'SMF: 9 um laser, yellow, 10+ km; MMF: 50 um LED/VCSEL, aqua, <=550 m', 'Choosing MMF for a 2 km inter-building fiber link'],
          ['VXLAN vs 802.1Q', 'VXLAN uses 24-bit VNI (16.7M segments) over L3 UDP 4789', 'Expecting 12-bit 802.1Q VLANs to scale past 4,094 IDs'],
        ],
        retrieval: [
          'What maximum distance do Cat 6 and Cat 6A support at 10GBASE-T?',
          'Why does Single-Mode Fiber achieve much longer spans than Multi-Mode Fiber?',
          'How does VXLAN overcome both the 4,094 VLAN cap and STP blocked-link limits in modern data centers?',
        ],
        transfer: 'Select the exact cabling grade and transceiver type (10GBASE-SR vs 10GBASE-LR vs 10GBASE-T) for an 80-meter horizontal run, a 250-meter riser, and a 4-km metro link.',
        check: {
          prompt: 'An engineer must install a 10 Gbps uplink connecting two hospital buildings located 1,400 meters apart through underground conduit. Which fiber cable and optical standard meet this span reliably?',
          choices: [
            'OS2 single-mode 10GBASE-LR',
            'OM3 aqua multi-mode fiber paired with 850 nm short-reach transceivers',
            'Unshielded Cat 6A copper twisted pair terminated with standard RJ45 plugs',
            'Shielded Cat 8 copper twinax cabling rated for thirty-meter data center racks',
          ],
          answerIndex: 0,
          rationale: 'OS2 Single-Mode Fiber with 1310 nm 10GBASE-LR SFP+ transceivers easily spans up to 10 km, whereas Cat 6A stops at 100 m and OM3/OM4 multi-mode stops at 300-400 m at 10 Gbps.',
        },
      },
    ],
  },
  {
    summary: 'Implement resilient Layer 2 switching (VLANs, 802.1Q, STP/RSTP, LACP), Layer 3 dynamic routing (OSPF, BGP, AD), enterprise Wi-Fi 6/6E/7 RF engineering, and structured MDF/IDF/PoE cabling across N10-009 Domain 2.0.',
    objective: 'Design loop-free switched fabrics, optimal routing tables, interference-free wireless cells, and standards-compliant wiring closets.',
    sections: [
      {
        heading: 'VLANs, 802.1Q Trunking, STP Root Election, and LACP',
        content: 'Segment broadcast domains logically with IEEE 802.1Q VLANs (inserting a 4-byte tag containing the 12-bit VLAN ID; native VLAN traverses untagged—change native VLAN away from default VLAN 1 and match both trunk ends to prevent mismatches). Prevent Layer 2 broadcast storms with STP (802.1D) / RSTP (802.1w): Root Bridge election picks the LOWEST Bridge ID (`Priority [default 32768, increments of 4096] + System MAC`), then Root Ports pick lowest cumulative path cost to the root (10G = 2, 1G = 4, 100M = 19 in classic STP, or short/long IEEE costs), while PortFast skips listening/learning on host access ports and BPDU Guard shuts down access ports receiving unexpected BPDUs. Aggregate parallel uplinks cleanly with IEEE 802.3ad / 802.1AX LACP (Active-Active or Active-Passive; never Passive-Passive).',
        keyTerms: ['802.1Q 4-byte tag', 'STP Root Bridge ID', 'BPDU Guard and PortFast', 'LACP Active-Passive', 'native VLAN mismatch'],
        examples: [
          'Between Switch A (Priority 28672, MAC `aa:bb:cc:00:00:99`) and Switch B (Priority 32768, MAC `00:11:22:00:00:01`), Switch A wins STP Root Bridge because lower Priority beats lower MAC.',
          'Bundling four 1 Gbps switch uplinks via LACP Active-Active delivers 4 Gbps aggregate throughput across multiple flows plus seamless link failover without STP blocking three links.',
        ],
        nonExamples: [
          'Configuring both ends of an LACP trunk as Passive-Passive (neither switch initiates LACPDU negotiation, so the channel never forms).',
          'Enabling PortFast on an inter-switch trunk port, risking temporary Layer 2 switching loops.',
        ],
        misconception: 'Candidates often assume LACP gives a single TCP stream 4x speed across four 1G links; LACP hashes flows per link so one single flow stays capped at 1 Gbps while aggregate multi-flow traffic reaches 4 Gbps.',
        dataRows: [
          ['STP Root Election', 'Lowest Bridge Priority (multiples of 4096) wins first; lowest MAC breaks ties', 'Picking the highest priority number or ignoring priority for MAC'],
          ['LACP Modes', 'Active-Active or Active-Passive form bundle; Passive-Passive fails to form', 'Configuring both switches Passive and expecting dynamic bundle'],
          ['802.1Q Native VLAN', 'Carries untagged frames on trunk; must match both ends (avoid VLAN 1)', 'Allowing mismatched native VLANs across a trunk link'],
        ],
        retrieval: [
          'In what exact order does STP compare Priority and MAC address to elect the Root Bridge?',
          'Why should BPDU Guard always accompany PortFast on end-user access ports?',
          'Why does a Passive-Passive LACP configuration fail to bring up a link aggregation group?',
        ],
        transfer: 'Given three core switches with priorities 32768, 24576, and 24576 plus MAC addresses, identify the Root Bridge and explain which ports transition to Blocking.',
        check: {
          prompt: 'Three switches share a Layer 2 broadcast domain: SW1 (Priority 32768, MAC `00:0a:11:22:33:01`), SW2 (Priority 24576, MAC `cc:dd:ee:00:00:99`), and SW3 (Priority 24576, MAC `aa:bb:cc:00:00:55`). Which switch becomes the Root Bridge?',
          choices: [
            'SW3 via lower hardware ID',
            'SW1 because its system MAC address begins with the lowest hex digits overall',
            'SW2 because its priority and upper hex MAC digits sum to the largest value',
            'All three switches share Root Bridge authority simultaneously using load sharing',
          ],
          answerIndex: 0,
          rationale: 'STP elects the lowest Bridge Priority first (24576 beats 32768, eliminating SW1), and breaks the tie between SW2 and SW3 using the lowest MAC address (`aa:bb:cc` < `cc:dd:ee`), selecting SW3.',
        },
      },
      {
        heading: 'Dynamic Routing: OSPF, BGP, Administrative Distance, and Metrics',
        content: 'Evaluate router forwarding using two strict rules: FIRST, **Longest Prefix Match** ALWAYS wins regardless of routing protocol (e.g., `/26` beats `/24` beats `/16` beats `0.0.0.0/0`); SECOND, when two protocols advertise the EXACT same prefix length, the router installs the route with the **LOWEST Administrative Distance (AD)**: Connected = 0, Static = 1, eBGP = 20, Internal EIGRP = 90, OSPF = 110, IS-IS = 115, RIP = 120, iBGP = 200. Distinguish IGP Link-State **OSPF** (Area 0 backbone, IP protocol 89, multicast `224.0.0.5`/`224.0.0.6`, cost = `Reference_BW / Interface_BW`, fast SPF convergence) from EGP Path-Vector **BGP-4** (TCP 179, autonomous systems, AS_PATH loop prevention, Local Preference for outbound exit, MED for inbound hinting).',
        keyTerms: ['longest prefix match', 'Administrative Distance', 'OSPF Area 0 cost', 'BGP AS_PATH and TCP 179', 'floating static route'],
        examples: [
          'For destination `10.10.5.33`, a router holding OSPF `10.10.5.0/26` (AD 110) and Static `10.10.5.0/24` (AD 1) chooses the OSPF `/26` route because longest prefix match overrides AD.',
          'A floating static backup route configured with AD 150 remains dormant while OSPF (AD 110) is healthy, automatically activating if OSPF withdraws the primary path.',
        ],
        nonExamples: [
          'Selecting a `/24` Static route (AD 1) over a `/27` OSPF route (AD 110) for a destination matching both prefixes.',
          'Assuming BGP runs over UDP or chooses paths purely by hop count instead of policy attributes (Weight, Local Pref, AS_PATH, MED).',
        ],
        misconception: 'The number-one N10-009 routing trap is applying Administrative Distance BEFORE Longest Prefix Match; AD only breaks ties between IDENTICAL prefix lengths!',
        dataRows: [
          ['Longest Prefix vs AD', 'More specific prefix (/26) ALWAYS beats shorter prefix (/24); AD ties equal prefixes', 'Letting Static AD 1 override a more specific OSPF /26 route'],
          ['OSPF vs BGP', 'OSPF = IGP link-state (IP 89, AD 110, cost); BGP = EGP path-vector (TCP 179, eBGP AD 20)', 'Confusing OSPF Area 0 internal routing with internet BGP peering'],
          ['Floating Static Route', 'Static route assigned higher AD (e.g., 150 > OSPF 110) for automatic backup', 'Leaving default AD 1 on a backup static route so it hijacks primary traffic'],
        ],
        retrieval: [
          'Which route is selected for `192.168.4.18` between Static `192.168.4.0/24` (AD 1) and OSPF `192.168.4.0/27` (AD 110)?',
          'List standard Administrative Distances for Connected, Static, eBGP, EIGRP, OSPF, and RIP.',
          'How does BGP prevent inter-domain routing loops across internet autonomous systems?',
        ],
        transfer: 'Calculate OSPF link costs for 100 Mbps, 1 Gbps, and 10 Gbps links under default 100 Mbps reference bandwidth versus an updated 10 Gbps reference bandwidth.',
        check: {
          prompt: 'A router forwarding table contains two active entries matching `10.44.8.19`: a Static route to `10.44.8.0/24` (AD 1) and an OSPF route to `10.44.8.0/27` (AD 110). Which route forwards the packet?',
          choices: [
            'The OSPF /27 prefix',
            'The Static /24 entry because Administrative Distance 1 always overrides OSPF',
            'Both paths equally using per-packet round-robin equal-cost multipath load sharing',
            'Neither path because conflicting protocols force the router to drop the packet',
          ],
          answerIndex: 0,
          rationale: 'Longest Prefix Match ALWAYS takes precedence over Administrative Distance: /27 matches 27 bits versus /24 matching 24 bits, so the router forwards via the OSPF /27 entry.',
        },
      },
      {
        heading: 'Wireless LANs: Wi-Fi 6/6E/7, Channels, dBm/mW, and EIRP',
        content: 'Engineer enterprise Wi-Fi across three bands: 2.4 GHz (longest range, highest congestion, ONLY three non-overlapping 20 MHz channels: **1, 6, 11**), 5 GHz (UNII bands, 20/40/80 MHz channels, DFS radar avoidance), and 6 GHz (Wi-Fi 6E/7, clean spectrum up to 160/320 MHz, mandatory WPA3). Master RF math (Rule of 3s and 10s): `0 dBm = 1 mW`, **+3 dB doubles power (2x)**, **-3 dB halves power (0.5x)**, **+10 dB multiplies power by 10x**, and `EIRP (dBm) = TX_Power (dBm) - Cable_Loss (dB) + Antenna_Gain (dBi)`. Choose omnidirectional antennas for 360-degree interior rooms and directional Yagi/patch/parabolic antennas for hallways and point-to-point outdoor bridges.',
        keyTerms: ['channels 1 6 11', 'Rule of 3s and 10s', 'EIRP calculation', 'Wi-Fi 6E 6 GHz WPA3', 'OFDMA and MU-MIMO'],
        examples: [
          'A radio transmitting at `20 dBm` (`100 mW`) through `2 dB` of coax loss into a `5 dBi` patch antenna radiates `EIRP = 20 - 2 + 5 = 23 dBm` (`200 mW`).',
          'Using channels 1, 6, and 11 on adjacent 2.4 GHz access points eliminates co-channel and adjacent-channel interference across dense office floors.',
        ],
        nonExamples: [
          'Assigning 2.4 GHz channels 1, 3, and 5 to neighboring access points, which creates severe adjacent-channel RF corruption.',
          'Adding cable loss instead of subtracting it when computing EIRP.',
        ],
        misconception: 'Test-takers often treat decibels linearly (thinking +6 dB is 6x power instead of 4x power, or thinking 20 dBm is twice 10 dBm instead of 10x power: 100 mW vs 10 mW).',
        dataRows: [
          ['dBm <-> mW Math', '0 dBm = 1 mW; +3 dB = 2x; +10 dB = 10x (10 dBm = 10 mW, 20 dBm = 100 mW)', 'Treating +10 dB as doubling instead of multiplying by ten'],
          ['EIRP Formula', 'EIRP = TX_dBm - Cable/Connector_Loss_dB + Antenna_Gain_dBi', 'Adding coaxial cable attenuation instead of subtracting it'],
          ['2.4 / 5 / 6 GHz', '2.4 GHz: ch 1/6/11; 5 GHz: DFS/wider; 6 GHz (6E/7): WPA3 mandatory, 320 MHz', 'Deploying 80 MHz bonded channels on crowded 2.4 GHz'],
        ],
        retrieval: [
          'Convert `13 dBm` and `23 dBm` to milliwatts using the Rule of 3s and 10s.',
          'Compute EIRP for TX = 17 dBm, cable loss = 3 dB, and antenna gain = 6 dBi.',
          'Why must adjacent 2.4 GHz APs stick strictly to channels 1, 6, and 11?',
        ],
        transfer: 'Plan a 3-floor office Wi-Fi 6E channel and transmit-power scheme explaining how 6 GHz solves high-density auditorium congestion.',
        check: {
          prompt: 'An outdoor wireless bridge transmitter outputs `20 dBm` (`100 mW`) into a coaxial jumper with `3 dB` of loss connected to a `9 dBi` directional patch antenna. What is the resulting EIRP in dBm?',
          choices: [
            '26 dBm effective power',
            '14 dBm after subtracting directional antenna gain from transmitter power',
            '32 dBm obtained by adding coaxial cable attenuation onto antenna gain',
            '11 dBm representing the difference between antenna gain and cable loss',
          ],
          answerIndex: 0,
          rationale: 'EIRP equals Transmitter Power minus Cable Loss plus Antenna Gain: 20 dBm - 3 dB + 9 dBi = 26 dBm (approximately 400 mW).',
        },
      },
      {
        heading: 'Physical Topology, MDF/IDF Wiring, Patch Panels, and PoE',
        content: 'Structure enterprise facilities cleanly with a central MDF (Main Distribution Frame / Demarcation Point where ISP circuits enter) feeding floor-level IDFs (Intermediate Distribution Frames) over redundant fiber backbones, keeping every horizontal copper run under **100 m total** (`90 m` solid permanent horizontal cable + `10 m` stranded patch cords). Follow TIA/EIA-568A/B pinouts consistently across both cable ends (matching ends = straight-through; 568A-to-568B = crossover), punch down onto 110/patch panels cleanly, maintain hot-aisle/cold-aisle containment in server rooms, and budget Power over Ethernet accurately: **802.3af PoE** (15.4 W PSE / 12.95 W PD), **802.3at PoE+** (30 W PSE / 25.5 W PD), **802.3bt Type 3** (60 W PSE / 51 W PD), and **802.3bt Type 4** (90-100 W PSE / 71.3 W PD).',
        keyTerms: ['MDF and IDF closets', 'TIA/EIA-568A and 568B', '90m horizontal + 10m patch', 'PoE 802.3af/at/bt wattage', 'hot-aisle cold-aisle'],
        examples: [
          'Powering twelve PTZ security cameras drawing 24 W each (288 W total) requires an 802.3at PoE+ switch with at least 370 W PoE budget, since 802.3af caps per-port delivery at 12.95 W.',
          'Facing server intake fans into cold aisles and exhaust fans into enclosed hot aisles stops heated air from recirculating into adjacent rack intakes.',
        ],
        nonExamples: [
          'Installing 98 meters of solid in-wall plenum cable plus two 5-meter patch cords (108 m exceeds the 100-meter IEEE 802.3 limit).',
          'Terminating one wall jack as T568A and the patch panel end as T568B on a structured straight-through run.',
        ],
        misconception: 'Candidates often check only whether a switch supports PoE+ per port while ignoring the TOTAL switch PoE power budget across all simultaneous connected devices.',
        dataRows: [
          ['PoE Standards (PD)', '802.3af = 12.95 W; 802.3at PoE+ = 25.5 W; 802.3bt T3 = 51 W; T4 = 71.3 W', 'Using 802.3af PoE to power a 25 W Wi-Fi 6E AP or PTZ camera'],
          ['MDF vs IDF', 'MDF = primary building demarc/core room; IDF = floor closet wired to MDF', 'Treating the ISP demarcation handoff as an edge IDF closet'],
          ['100m Copper Rule', '90 m solid permanent link + up to 10 m combined patch cords = 100 m max', 'Running 100 m solid cable plus 10 m patch cords (110 m total)'],
        ],
        retrieval: [
          'What maximum wattage reaches a Powered Device (PD) under 802.3af, 802.3at, and 802.3bt Type 3?',
          'How does the 90 m + 10 m structured-cabling budget partition a 100 m Ethernet channel?',
          'Why is Plenum-rated (CMP) jacket cable mandatory inside air-handling ceiling spaces?',
        ],
        transfer: 'Calculate the required PoE switch budget for 16 VoIP phones (7 W each) plus 8 Wi-Fi 6E access points (24 W each) with a 20% headroom margin.',
        check: {
          prompt: 'A warehouse installs ten outdoor pan-tilt-zoom cameras that each require `22 W` at the powered device (PD). What is the minimum IEEE PoE standard and total PD wattage draw required?',
          choices: [
            '802.3at PoE+ and 220 W',
            'Legacy 802.3af PoE delivering 15.4 W maximum across a 120 W budget',
            'Passive unnegotiated 5 V USB injectors totaling 110 W at the switch',
            '802.3af Type 1 standard paired with a 150 W total switch power supply',
          ],
          answerIndex: 0,
          rationale: 'Each camera needs 22 W at the PD—exceeding 802.3af (12.95 W PD) and requiring at least 802.3at PoE+ (25.5 W PD)—and 10 cameras * 22 W = 220 W total PD draw.',
        },
      },
    ],
  },
  {
    summary: 'Operate enterprise networks reliably with SNMPv3/Syslog/NetFlow monitoring, IPAM and living diagrams, VRRP/HSRP high availability, and resilient DNS, DHCP, and NTP services across N10-009 Domain 3.0.',
    objective: 'Maintain full operational observability, gateway redundancy, accurate address records, and resilient core network services.',
    sections: [
      {
        heading: 'Monitoring and Telemetry: SNMPv3, Syslog, NetFlow, and Baselines',
        content: 'Establish quantitative performance baselines (normal CPU, interface utilization, latency, packet loss) so anomalies stand out immediately. Combine three telemetry pillars: **SNMPv3** (AuthPriv enforcing SHA-256 authentication + AES encryption over UDP 161 polling / UDP 162 traps, querying MIB OIDs—replacing insecure plaintext SNMPv1/v2c community strings), **Syslog** (centralized event logs over UDP 514 or TLS TCP 6514 classified across 8 severity levels: 0 Emergency, 1 Alert, 2 Critical, 3 Error, 4 Warning, 5 Notice, 6 Informational, 7 Debug—lower number = higher urgency), and **NetFlow/IPFIX/sFlow** (flow-level metadata showing top talkers, protocols, and bytes without storing bulky full PCAP payloads).',
        keyTerms: ['SNMPv3 AuthPriv', 'Syslog severity 0-7', 'NetFlow vs PCAP', 'MIB and OID', 'performance baseline'],
        examples: [
          'Configuring Syslog logging level 3 (Error) forwards severities 0, 1, 2, and 3 to the SIEM while suppressing noisy Informational (6) and Debug (7) chatter.',
          'NetFlow telemetry rapidly identifies which single internal server is saturating a 1 Gbps WAN circuit with outbound backups without capturing gigabytes of raw packet payloads.',
        ],
        nonExamples: [
          'Keeping SNMPv2c with community string `public` in production (transmits credentials and telemetry in cleartext).',
          'Thinking Syslog level 7 (Debug) is more critical than level 0 (Emergency).',
        ],
        misconception: 'Candidates frequently reverse Syslog severity numbering—remember the mnemonic "Every Awesome Cisco Engineer Will Need Icecream Daily" (0 Emergency down to 7 Debug; LOWER number = MORE severe).',
        dataRows: [
          ['SNMPv3 AuthPriv', 'Authenticates and encrypts MIB/OID polls (161) and traps (162)', 'Using plaintext SNMPv2c community strings across WAN links'],
          ['Syslog Levels 0-7', '0=Emerg, 1=Alert, 2=Crit, 3=Err, 4=Warn, 5=Notice, 6=Info, 7=Debug', 'Treating level 7 Debug as higher severity than level 1 Alert'],
          ['NetFlow vs PCAP', 'NetFlow = compact IP/port/byte summaries; PCAP = complete raw packet payloads', 'Enabling full 10G PCAP storage just to view top bandwidth talkers'],
        ],
        retrieval: [
          'Which Syslog severities are captured when a router is set to trap level 4 (Warning)?',
          'What security upgrade distinguishes SNMPv3 AuthPriv from SNMPv2c?',
          'Why do NOC teams collect NetFlow continuously while running tcpdump/PCAP selectively?',
        ],
        transfer: 'Design a minimal monitoring stack (SNMPv3, Syslog, NetFlow, and baseline thresholds) for a 20-switch campus LAN.',
        check: {
          prompt: 'A network administrator sets a core router to forward Syslog messages at severity level 2 (`Critical`) and above to an incident pager. Which exact numeric severity levels trigger alerts?',
          choices: [
            'Levels 0, 1, and 2',
            'Levels 2, 3, 4, 5, 6, and 7 including all routine debug messages',
            'Only level 2 while ignoring level 0 Emergency and level 1 Alert events',
            'Levels 5, 6, and 7 representing notice, informational, and debug logs',
          ],
          answerIndex: 0,
          rationale: 'Syslog severity runs from 0 (Emergency, highest) down to 7 (Debug, lowest); filtering at level 2 and more severe captures levels 0, 1, and 2.',
        },
      },
      {
        heading: 'Network Diagrams, IPAM, Change Control, and Life-Cycle SOPs',
        content: 'Maintain authoritative operational artifacts so any engineer can troubleshoot outages swiftly: **Physical Diagrams** (rack elevations, MDF/IDF locations, cable types, port numbers), **Logical Diagrams** (VLANs, IPv4/IPv6 subnets, routing protocols, firewall zones, default gateways), **IPAM (IP Address Management)** integrating DNS/DHCP leases to prevent duplicate static IPs and track subnet exhaustion, **SOPs/Runbooks** (repeatable procedures), **SLA/MOU/MSA** vendor contracts, and **Life-Cycle Management** (tracking End-of-Life / End-of-Support hardware, configuration backups, and CAB change windows with backout plans).',
        keyTerms: ['logical vs physical diagram', 'IPAM tracking', 'End-of-Life EoL', 'configuration backup', 'MTBF and MTTR'],
        examples: [
          'Consulting a Logical Network Diagram during an OSPF outage reveals Area 0 boundaries, subnet masks, and peering IPs without walking to a wiring closet.',
          'Automating nightly switch running-config backups to a Git-backed repository lets engineers diff unauthorized edits and restore a replaced switch in minutes.',
        ],
        nonExamples: [
          'Looking at a rack elevation diagram expecting to read BGP AS numbers and VLAN subnet masks.',
          'Tracking 150 enterprise VLAN subnets manually inside an outdated unshared spreadsheet instead of centralized IPAM.',
        ],
        misconception: 'Test-takers sometimes confuse Physical topology (exact patch-panel ports, fiber runs, rack U slots) with Logical topology (IP subnets, VLAN IDs, routing adjacencies).',
        dataRows: [
          ['Physical vs Logical', 'Physical = racks, ports, cables; Logical = VLANs, IP subnets, routing paths', 'Using a logical subnet map to trace which patch-panel port failed'],
          ['IPAM Benefits', 'Centralized subnet utilization, DHCP/DNS sync, zero duplicate static IP collisions', 'Relying on manual spreadsheets across multi-site teams'],
          ['EoL vs EoS', 'EoL = vendor stops selling hardware; EoS = vendor stops security patches/support', 'Running EoS perimeter firewalls assuming they still receive CVE patches'],
        ],
        retrieval: [
          'Which diagram (physical or logical) shows switch rack unit positions and fiber patch-panel ports?',
          'How does IPAM prevent overlapping subnet assignments and static/DHCP IP conflicts?',
          'Why is End-of-Support (EoS) a more urgent security risk than initial End-of-Sale?',
        ],
        transfer: 'Draft a four-item change-closure checklist ensuring diagrams, IPAM, config backups, and monitoring remain synchronized after adding a new branch VLAN.',
        check: {
          prompt: 'During a fiber cut between two wiring closets, a field technician needs to identify the exact rack unit, patch-panel port number, and cable jacket type connecting Switch 3 to Core 1. Which document should the technician open?',
          choices: [
            'Physical facility blueprint',
            'Logical Layer 3 routing diagram displaying OSPF area numbers and CIDR masks',
            'Executive Service Level Agreement detailing annual ISP uptime credit tiers',
            'Application-layer software bill of materials listing third-party web libraries',
          ],
          answerIndex: 0,
          rationale: 'A physical network and wiring diagram documents exact rack elevations, patch-panel port mappings, closet locations, and copper/fiber cable types.',
        },
      },
      {
        heading: 'High Availability, FHRP (VRRP/HSRP), NIC Teaming, and DR',
        content: 'Eliminate Single Points of Failure (SPOFs) from host NICs to WAN edge: **NIC Teaming / Bonding** (active-active or active-standby dual host NICs wired to separate access switches), **Switch Stacking / MC-LAG** (multi-chassis redundancy), **First-Hop Redundancy Protocols (FHRP)**—standard **VRRP** (RFC 5798, Master/Backup, multicast `224.0.0.18`, IP 112) and Cisco **HSRP** (Active/Standby, virtual MAC `0000.0c07.acXX`)—sharing one Virtual IP (VIP) default gateway so endpoints never notice a gateway router failure, plus dual-homed ISP links with BGP, redundant power supplies (RPS/dual PDUs/UPS), and Cold/Warm/Hot DR sites aligned to RTO and RPO targets.',
        keyTerms: ['VRRP and HSRP VIP', 'MC-LAG redundancy', 'NIC teaming failover', 'dual-homed ISP BGP', 'RTO vs RPO'],
        examples: [
          'Two core routers running VRRP share Virtual IP `10.10.1.1`; when Router A (Priority 120) loses power, Router B (Priority 100) assumes the VIP within seconds without reconfiguring any host gateway.',
          'Connecting a hypervisor host with dual 10G NICs to two independent top-of-rack switches via MC-LAG eliminates both single-NIC and single-switch points of failure.',
        ],
        nonExamples: [
          'Plugging both teamed server NICs into the SAME standalone switch (leaves the switch as a single point of failure).',
          'Deploying only VRRP on one single router without a standby peer.',
        ],
        misconception: 'Candidates sometimes confuse VRRP/HSRP (which default-gateway failover via Virtual IP inside a LAN) with LACP (which bundles Layer 2 physical switch ports between directly connected devices).',
        dataRows: [
          ['VRRP vs HSRP', 'VRRP = open IETF standard (Master/Backup); HSRP = Cisco (Active/Standby); higher priority wins', 'Expecting lowest priority number to win VRRP/HSRP election (unlike STP)'],
          ['NIC Teaming + Dual Switch', 'Connect each teamed NIC to separate switches/PDUs to eliminate SPOF', 'Terminating both teamed NICs on one single switch'],
          ['Hot vs Warm vs Cold DR', 'Hot = live mirror (min RTO); Warm = staged gear (hr RTO); Cold = empty shell (day RTO)', 'Selecting a Cold site for a 15-minute RTO core network'],
        ],
        retrieval: [
          'How does VRRP differ from STP regarding whether HIGHER or LOWER priority wins election?',
          'Why must dual teamed server NICs connect to two distinct access switches?',
          'What single point of failure remains if two ISP fiber circuits enter the building through the same street conduit?',
        ],
        transfer: 'Identify three hidden Single Points of Failure in a branch architecture having two routers, one PoE switch, one ISP fiber trench, and one UPS.',
        check: {
          prompt: 'Two gateway routers run VRRP on a corporate VLAN sharing Virtual IP `10.30.1.1`: Router A has VRRP Priority `150` and Router B has Priority `100` (preemption enabled). Which router actively forwards traffic as Master?',
          choices: [
            'Router A (higher priority)',
            'Router B because VRRP always elects the lowest numeric priority value like STP',
            'Both routers split every single host ARP request across separate MAC addresses',
            'Neither router because VRRP requires matching priority values on both gateways',
          ],
          answerIndex: 0,
          rationale: 'Unlike STP (where lower priority wins), FHRPs such as VRRP and HSRP elect the HIGHEST numeric priority (150 > 100) as Master/Active gateway.',
        },
      },
      {
        heading: 'Core Infrastructure Services: DNS, DHCP, and NTP/PTP',
        content: 'Run core network naming, addressing, and timing cleanly: **DNS** maps names to IPs via resource records (`A` IPv4, `AAAA` IPv6, `CNAME` alias, `MX` mail server priority, `PTR` reverse lookup, `NS` authoritative server, `SOA` zone timer/serial, `TXT` SPF/DKIM/DMARC/verification, `SRV` service port discovery) secured with **DNSSEC** (cryptographic record signing) and **DoH/DoT** (encrypted resolver transport). **DHCP** leases IPv4 addresses via 4-step **DORA** (**D**iscover broadcast -> **O**ffer -> **R**equest -> **A**cknowledge) across routed subnets using a **DHCP Relay Agent (`ip helper-address`)**, using reservations for fixed MACs and exclusions for static server ranges. **NTP** (UDP 123, Stratum 0 atomic/GPS clock -> Stratum 1 primary server -> Stratum 2-15; Stratum 16 = unsynchronized) keeps logs, Kerberos, and TLS certificates synchronized, while **PTP (IEEE 1588)** achieves sub-microsecond precision.',
        keyTerms: ['DNS record types', 'DHCP DORA and relay', 'DHCP exclusion vs reservation', 'NTP Stratum 0-15', 'DNSSEC and DoT'],
        examples: [
          'A router configured with `ip helper-address 10.1.50.10` converts client Layer 2 DHCP Discover broadcasts (`255.255.255.255`) into unicast packets routed to the central DHCP server.',
          'An NTP server synchronized directly to a Stratum 0 GPS receiver operates at Stratum 1, and campus switches syncing from it operate at Stratum 2.',
        ],
        nonExamples: [
          'Creating an `A` record for an IPv6 address instead of an `AAAA` record.',
          'Assuming routers forward DHCP Discover broadcasts across VLAN boundaries automatically without a DHCP relay.',
        ],
        misconception: 'Test-takers frequently mix up DHCP Exclusions (removing static router/printer IPs from the lease pool so nobody gets them) with DHCP Reservations (binding one specific IP permanently to a device MAC via DHCP).',
        dataRows: [
          ['DNS Records', 'A (IPv4), AAAA (IPv6), CNAME (alias), MX (mail), PTR (reverse), TXT (SPF/DKIM)', 'Putting an IPv6 address inside an A record or pointing MX to an IP directly'],
          ['DHCP Relay & DORA', 'Discover -> Offer -> Request -> ACK; ip helper-address relays broadcasts across L3', 'Expecting DHCP broadcasts to cross routers without a relay agent'],
          ['NTP Stratum', 'Stratum 0 = GPS/atomic; Stratum 1 = primary; max valid = 15 (16 = unsynced)', 'Treating Stratum 15 as more accurate than Stratum 1'],
        ],
        retrieval: [
          'List the four DHCP DORA messages and identify which are client-originated versus server-originated.',
          'What is the difference between a DHCP exclusion range and a DHCP MAC reservation?',
          'What NTP Stratum level indicates an unsynchronized clock source?',
        ],
        transfer: 'Explain why a newly added VLAN receives `169.254.x.x` APIPA addresses even though the central DHCP server has a valid scope configured for that subnet.',
        check: {
          prompt: 'Workstations in a newly routed VLAN 40 cannot reach the central DHCP server located on VLAN 10 and self-assign `169.254.x.x` APIPA addresses even though a valid VLAN 40 scope exists. What router configuration fixes this?',
          choices: [
            'Configure a DHCP relay agent',
            'Change the central DHCP server scope from IPv4 to an IPv6 link-local range',
            'Disable Spanning Tree Protocol across every access switch inside VLAN 40',
            'Add a static DNS AAAA record pointing every workstation hostname to VLAN 10',
          ],
          answerIndex: 0,
          rationale: 'Routers drop Layer 2 broadcast frames (including DHCP Discover) by default; configuring a DHCP relay agent (`ip helper-address`) on VLAN 40\'s gateway forwards requests as unicast to VLAN 10.',
        },
      },
    ],
  },
  {
    summary: 'Harden enterprise networks with 802.1X NAC, Layer 2 switch defenses (DHCP Snooping, DAI, Port Security), stateful firewall ACL ordering, IPsec/WireGuard VPNs, and Zero Trust microsegmentation across N10-009 Domain 4.0.',
    objective: 'Prevent unauthorized Layer 2 and Layer 3 network access through layered authentication, traffic filtering, encrypted tunneling, and segmentation.',
    sections: [
      {
        heading: 'Network Access Control (NAC), 802.1X, RADIUS, and TACACS+',
        content: 'Control port admission via **IEEE 802.1X** with three roles: **Supplicant** (endpoint client), **Authenticator** (switch/WLC enforcing port block until verified), and **Authentication Server** (RADIUS/EAP-TLS verifying certificates/credentials). Pair 802.1X with posture-checking **NAC** (agent-based or agentless) that quarantines unpatched or unauthenticated devices into a remediation VLAN. Distinguish **RADIUS** (UDP 1812/1813, encrypts password only, combines AuthN + AuthZ, standard for Wi-Fi/VPN/802.1X) from **TACACS+** (TCP 49, encrypts ENTIRE packet payload, separates AuthN/AuthZ/Accounting for per-command router/switch CLI governance).',
        keyTerms: ['802.1X three roles', 'NAC posture quarantine', 'RADIUS UDP 1812/1813', 'TACACS+ TCP 49', 'EAP-TLS mutual auth'],
        examples: [
          'When a guest plugs an unmanaged laptop into a conference-room Ethernet jack, the 802.1X Authenticator switch rejects corporate VLAN admission and assigns the port to an isolated Guest VLAN.',
          'Network engineers authenticate router SSH sessions via TACACS+ so junior techs can run `show` commands while `configure terminal` requires senior authorization.',
        ],
        nonExamples: [
          'Claiming the Ethernet switch itself is the 802.1X Supplicant (the endpoint is the Supplicant; the switch is the Authenticator).',
          'Deploying classic UDP RADIUS to authorize individual Cisco/Juniper CLI commands when TACACS+ provides full-payload encryption and granular command authorization.',
        ],
        misconception: 'Students frequently swap the 802.1X Supplicant (endpoint laptop/phone) and Authenticator (network switch/AP) roles.',
        dataRows: [
          ['802.1X Roles', 'Supplicant = endpoint; Authenticator = switch/AP; Auth Server = RADIUS', 'Labeling the switch as the Supplicant instead of Authenticator'],
          ['RADIUS vs TACACS+', 'RADIUS: UDP 1812/1813, password encrypted; TACACS+: TCP 49, full payload + CLI authz', 'Claiming RADIUS encrypts the full packet over TCP 49'],
          ['NAC Quarantine', 'Routes non-compliant endpoints (missing EDR/patches) to remediation VLAN', 'Dropping all corporate VLANs globally when one host fails posture'],
        ],
        retrieval: [
          'Name the three IEEE 802.1X architectural roles and map each to a real network device.',
          'Why do enterprises prefer TACACS+ over RADIUS for router and switch CLI administration?',
          'How does an 802.1X switch handle an unmanaged printer that lacks an 802.1X supplicant (MAB)?',
        ],
        transfer: 'Trace the exact EAPOL and RADIUS message sequence when a managed corporate laptop connects to an 802.1X-enabled switch port.',
        check: {
          prompt: 'In an IEEE 802.1X Ethernet port-authentication deployment, which device acts as the **Authenticator** holding the port in an unauthorized state until the backend RADIUS server approves admission?',
          choices: [
            'The edge LAN switch',
            'The employee laptop operating system running the local EAP client agent',
            'The external internet DNS recursive resolver answering domain lookups',
            'The offline hardware security module storing root certificate authority keys',
          ],
          answerIndex: 0,
          rationale: 'In IEEE 802.1X, the endpoint is the Supplicant, the access switch or wireless AP is the Authenticator enforcing port state, and the RADIUS server is the Authentication Server.',
        },
      },
      {
        heading: 'Layer 2 Attacks and Defenses: ARP, VLAN Hopping, and DHCP Snooping',
        content: 'Defend Ethernet switches against Layer 2 exploitation: **MAC Flooding** (overflowing the CAM table to force unicast flooding -> mitigate with **Port Security** limiting max MACs per port + violation `restrict`/`shutdown`), **DHCP Starvation & Rogue DHCP Servers** (exhausting leases or handing out an attacker gateway -> mitigate with **DHCP Snooping** marking uplink ports `trusted` and host ports `untrusted`), **ARP Spoofing / Poisoning** (forged Layer 2 gateway replies -> mitigate with **Dynamic ARP Inspection [DAI]** validating ARP against the DHCP Snooping binding table), and **VLAN Hopping** (switch spoofing or double 802.1Q tagging -> mitigate by disabling DTP/auto-trunking, setting unused ports to an isolated parking VLAN, and never using the native VLAN for end-user ports).',
        keyTerms: ['Port Security max MAC', 'DHCP Snooping trusted port', 'Dynamic ARP Inspection DAI', 'VLAN hopping defense', 'BPDU Guard'],
        examples: [
          'Enabling DHCP Snooping with strictly the core uplink marked `trusted` blocks a rogue Wi-Fi router plugged into an office desk from issuing bogus DHCP Offers.',
          'Dynamic ARP Inspection (DAI) drops forged gratuitous ARP replies on untrusted host ports whenever the IP-to-MAC pair mismatches the DHCP Snooping database.',
        ],
        nonExamples: [
          'Enabling DAI without first enabling DHCP Snooping (or static ARP ACLs), leaving DAI with an empty binding table.',
          'Leaving switch access ports set to `dynamic auto` / `dynamic desirable` DTP negotiation, inviting switch-spoofing VLAN hopping.',
        ],
        misconception: 'Test-takers often think DHCP Snooping blocks rogue DHCP Discover requests; it actually drops rogue DHCP **Offers and ACKs** arriving on untrusted access ports while permitting client Discovers.',
        dataRows: [
          ['MAC Flooding -> Port Security', 'Caps max learned MACs per port; sticky MAC or shutdown on violation', 'Using a Layer 3 firewall ACL to stop Layer 2 CAM table overflow'],
          ['Rogue DHCP -> DHCP Snooping', 'Drops DHCP Offers/ACKs on untrusted ports; builds IP-MAC binding table', 'Marking every desk wall jack as a DHCP Snooping trusted port'],
          ['ARP Poisoning -> DAI', 'Validates ARP replies against DHCP Snooping binding table on switches', 'Enabling DAI before configuring DHCP Snooping or ARP ACLs'],
        ],
        retrieval: [
          'Which specific DHCP message types does DHCP Snooping drop on untrusted access ports?',
          'Why does Dynamic ARP Inspection depend directly on the DHCP Snooping binding table?',
          'List three switch hardening steps that defeat both switch-spoofing and double-tagging VLAN hopping.',
        ],
        transfer: 'Write a 4-line Layer 2 access-port hardening standard covering Port Security, DTP disable, BPDU Guard, and DHCP Snooping/DAI.',
        check: {
          prompt: 'A technician configures an access switch to stop an attacker on an office desk port from poisoning local host ARP caches with a forged default-gateway MAC address. Which pair of switch controls stops this attack directly?',
          choices: [
            'DHCP Snooping with DAI',
            'Disabling OSPF Area 0 hello timers across every core WAN router interface',
            'Replacing all Cat 6A office patch cables with unshielded Cat 5e cables',
            'Setting every access switch port to dynamic auto trunk negotiation mode',
          ],
          answerIndex: 0,
          rationale: 'DHCP Snooping records legitimate IP-to-MAC bindings on untrusted ports, and Dynamic ARP Inspection (DAI) drops any ARP packet whose source IP/MAC violates that binding table.',
        },
      },
      {
        heading: 'Stateful Firewalls, ACL Order, IPsec, and WireGuard VPNs',
        content: 'Enforce perimeter and inter-VLAN filtering cleanly: **Stateless ACLs** evaluate rules top-down and stop at the **FIRST match**, ending with an **implicit `DENY ANY ANY`** (place specific host denies ABOVE broad subnet permits to avoid rule shadowing; place extended ACLs close to the SOURCE and standard ACLs close to the DESTINATION). **Stateful Firewalls** track TCP/UDP connection tables so return traffic for permitted outbound sessions passes automatically, while **NGFWs** add Layer 7 app-ID and IPS. Build encrypted site-to-site and remote tunnels using **IPsec** (IKEv2 UDP 500/4500 NAT-T, **ESP** IP 50 encrypting payloads + integrity vs **AH** IP 51 integrity only; Tunnel mode wraps full IP header for gateways vs Transport mode for host-to-host) or modern **WireGuard** (lean UDP cryptokey routing with ChaCha20-Poly1305 and Noise protocol).',
        keyTerms: ['top-down first-match ACL', 'implicit deny any', 'IPsec ESP vs AH', 'Tunnel vs Transport mode', 'WireGuard UDP VPN'],
        examples: [
          'An ACL placing `PERMIT tcp any 10.2.0.10 eq 443` on Line 1 before `DENY tcp 198.51.100.5 10.2.0.10 eq 443` on Line 2 shadows Line 2—swapping them blocks the attacker while permitting other HTTPS clients.',
          'Site-to-site branch VPNs run IPsec ESP in Tunnel mode so the original private RFC 1918 IP header is encrypted inside a new public gateway IP header.',
        ],
        nonExamples: [
          'Choosing IPsec AH (Authentication Header) when regulatory policy mandates payload confidentiality (AH never encrypts payloads).',
          'Forgetting that a single `DENY` line with no `PERMIT` lines blocks 100% of remaining traffic via implicit deny.',
        ],
        misconception: 'Candidates often forget that an ACL containing ONLY a `DENY` rule drops ALL other traffic too because of the invisible implicit deny at the bottom—you must add an explicit permit for wanted traffic!',
        dataRows: [
          ['ACL Ordering', 'Top-down first match + implicit deny at bottom; specific rules go first', 'Placing broad PERMIT above a specific DENY (shadowed rule)'],
          ['IPsec ESP vs AH', 'ESP (IP 50) = encryption + integrity; AH (IP 51) = integrity only, breaks NAT', 'Deploying AH when payload encryption or NAT traversal is needed'],
          ['Tunnel vs Transport', 'Tunnel encrypts full original IP packet (site-to-site); Transport keeps IP header', 'Using Transport mode between two NATed branch VPN gateways'],
        ],
        retrieval: [
          'What happens if you apply a 1-line ACL containing only `DENY ip 203.0.113.5 any` to an interface?',
          'Why does IPsec ESP work cleanly through NAT (via UDP 4500 NAT-T) whereas IPsec AH breaks across NAT?',
          'What cryptographic and performance advantages make WireGuard popular for modern VPN mesh links?',
        ],
        transfer: 'Reorder a 4-line firewall ACL blocking one abusive IP while allowing HTTPS/SSH from an admin subnet and dropping all other traffic.',
        check: {
          prompt: 'A branch router needs a site-to-site VPN link that encrypts internal RFC 1918 headers and payloads across a NATed ISP gateway. Which cryptographic protocol and encapsulation mode satisfy both requirements?',
          choices: [
            'IPsec ESP Tunnel mode',
            'Authentication Header (AH) in Transport mode across unencrypted UDP ports',
            'Stateless GRE cleartext encapsulation without cryptographic authentication',
            'Plaintext Telnet forwarding over TCP port 23 across the public gateway',
          ],
          answerIndex: 0,
          rationale: 'IPsec Encapsulating Security Payload (ESP) provides payload confidentiality and NAT traversal (UDP 4500), and Tunnel mode encapsulates and encrypts the entire original private IP header.',
        },
      },
      {
        heading: 'Zero Trust Microsegmentation, Screened Subnets, and Hardening',
        content: 'Replace flat "castle-and-moat" trust with **Zero Trust Architecture** (explicit per-request identity + device posture verification, least-privilege microsegmentation, and continuous telemetry). Isolate internet-facing web/mail relays inside a **Screened Subnet (DMZ)** bounded by dual firewalls or a three-legged firewall so external compromises cannot pivot directly to internal database VLANs. Segment IoT/OT/ICS devices onto tightly restricted VLANs with egress allow-lists, harden infrastructure devices (disable unused switch ports, shut down Telnet/HTTP/SNMPv1, enforce SSHv2 + HTTPS + console/exec timeouts, separate Out-of-Band Management VLANs, and apply signed firmware patches).',
        keyTerms: ['Zero Trust verification', 'screened subnet DMZ', 'out-of-band management', 'IoT VLAN isolation', 'unused port shutdown'],
        examples: [
          'Placing public web servers in a Screened Subnet that allows inbound TCP 443 from the internet and strictly TCP 5432 to the internal PostgreSQL tier blocks attackers from scanning corporate workstations.',
          'Isolating switch/firewall SSH and SNMPv3 interfaces onto a dedicated Out-of-Band Management VLAN reachable only from an MFA-protected jump box prevents lateral credential capture.',
        ],
        nonExamples: [
          'Placing the company Active Directory Domain Controller and primary customer SQL database directly inside the public DMZ.',
          'Leaving unused wiring-closet switch ports active on the Finance VLAN.',
        ],
        misconception: 'Learners sometimes assume Zero Trust eliminates firewalls or VLANs; Zero Trust actually relies MORE heavily on granular microsegmentation, policy enforcement points, and encrypted east-west inspection.',
        dataRows: [
          ['Screened Subnet (DMZ)', 'Hosts public-facing services; blocks direct DMZ-to-internal lateral pivoting', 'Placing internal databases or domain controllers in the public DMZ'],
          ['Out-of-Band Mgmt', 'Dedicated admin VLAN/network for SSH, SNMPv3, IPMI/iLO behind jump host', 'Exposing switch web GUIs and IPMI consoles on employee user VLANs'],
          ['IoT/OT Isolation', 'Separate VLAN with strict egress allow-list and no access to corporate LAN', 'Connecting smart HVAC/cameras directly onto the corporate PC VLAN'],
        ],
        retrieval: [
          'Why should public-facing web servers sit in a Screened Subnet rather than on the internal server VLAN?',
          'How does an Out-of-Band Management network protect network devices during both attacks and production outages?',
          'What four hardening actions should be applied to every new enterprise switch before deployment?',
        ],
        transfer: 'Map firewall zone rules across Internet, Screened Subnet (DMZ), Internal App/DB, and Out-of-Band Management zones for a retail checkout platform.',
        check: {
          prompt: 'A hospital installs 120 network-connected infusion pumps and HVAC controllers that cannot run EDR agents or receive frequent OS updates. Which architectural control minimizes lateral breach risk most effectively?',
          choices: [
            'Isolated OT VLAN with ACLs',
            'Placing every medical pump directly onto the open guest Wi-Fi subnet',
            'Assigning public routable IPv4 addresses to every bedside controller directly',
            'Connecting all pumps onto the Finance VLAN with unrestricted SMB file sharing',
          ],
          answerIndex: 0,
          rationale: 'Placing legacy/embedded OT and IoT devices into a dedicated isolated VLAN guarded by strict least-privilege firewall ACLs prevents lateral movement to or from corporate systems.',
        },
      },
    ],
  },
  {
    summary: 'Apply CompTIA\'s 7-step troubleshooting methodology to isolate physical cabling/fiber dB loss/RF faults, IPv4/IPv6/VLAN/STP/routing/DNS/DHCP errors, and CLI diagnostic output (`ping`, `traceroute`, `dig`, `mtr`, `tcpdump`, `show`) across N10-009 Domain 5.0.',
    objective: 'Diagnose complex multi-layer enterprise network outages systematically from physical optics through CLI telemetry.',
    sections: [
      {
        heading: 'Structured Troubleshooting Methodology and Layer Isolation',
        content: 'Follow the exact CompTIA 7-step troubleshooting sequence: **(1) Identify the problem** (gather info, question users, identify recent changes, duplicate problem, scope impact), **(2) Establish a theory of probable cause** (question the obvious; pick Bottom-Up, Top-Down, or Divide-and-Conquer OSI approach), **(3) Test the theory to determine cause** (confirm or re-establish new theory/escalate), **(4) Establish a plan of action and identify potential effects** (change window, rollback prep), **(5) Implement the solution or escalate**, **(6) Verify full system functionality and implement preventive measures**, and **(7) Document findings, actions, outcomes, and lessons learned**. Always isolate scope first (one user vs one VLAN vs whole building vs WAN).',
        keyTerms: ['7-step methodology', 'divide-and-conquer OSI', 'scope isolation', 'probable cause testing', 'post-fix verification'],
        examples: [
          'When only ONE workstation cannot reach the intranet while 30 neighbors on the same switch work fine, scope immediately isolates the issue to that host\'s NIC, patch cable, switch port, or local IP config.',
          'Using Divide-and-Conquer at Layer 3 (`ping` default gateway): success proves Layers 1-3 local link health and points upward to routing/DNS/app; failure points downward to VLAN/IP/cabling.',
        ],
        nonExamples: [
          'Rebooting the core firewall immediately before identifying whether the outage affects one user or the entire campus.',
          'Skipping Step 6 (verifying full system functionality) or Step 7 (documenting the root cause) right after connectivity returns.',
        ],
        misconception: 'Test-takers often jump directly from "Establish a theory" to "Implement the solution" on exam scenarios, skipping Step 3 ("Test the theory") and Step 4 ("Establish a plan of action & identify potential effects").',
        dataRows: [
          ['Step 1 -> Step 3', 'Identify scope/changes -> Form theory -> TEST theory before changing prod', 'Editing core router configs before confirming the theory'],
          ['Step 4 -> Step 7', 'Plan + impact check -> Implement -> Verify full system -> Document lessons', 'Closing the ticket without verifying dependent services or documenting'],
          ['Divide-and-Conquer', 'Start at Layer 3 (ping gateway/IP) to eliminate half the OSI stack instantly', 'Inspecting browser TLS settings when the Ethernet link LED is dark'],
        ],
        retrieval: [
          'Recite all seven steps of the CompTIA troubleshooting methodology in exact order.',
          'When is Bottom-Up OSI troubleshooting faster than Divide-and-Conquer?',
          'Why is "identify potential effects" built directly into Step 4 before implementing a fix?',
        ],
        transfer: 'Walk a sudden branch-wide internet outage through all 7 steps, naming the exact diagnostic test used at Step 3.',
        check: {
          prompt: 'A network engineer confirms via testing that a misconfigured outbound NAT rule caused branch web failures and prepares to modify the perimeter firewall. According to the CompTIA 7-step methodology, what must happen immediately BEFORE applying the production fix?',
          choices: [
            'Plan action and assess impact',
            'Close the incident ticket and email a final root-cause lessons document',
            'Replace all horizontal Cat 6A patch cables in the branch wiring closet',
            'Disable all SNMPv3 and Syslog telemetry across the branch switches first',
          ],
          answerIndex: 0,
          rationale: 'Step 4—establishing a clear plan of action and identifying potential side effects (and rollback steps)—always precedes Step 5 (implementing the solution in production).',
        },
      },
      {
        heading: 'Physical Media, Fiber Loss Budget, Transceiver, and RF Faults',
        content: 'Diagnose Layer 1 faults rapidly using cable certifiers, TDRs, OTDRs (for fiber break distance and splice loss), optical power meters, and Wi-Fi spectrum analyzers. Compute **Fiber Optical Loss Budget**: `Total_Loss_dB = (Length_km * Fiber_Loss_per_km) + (Connectors * 0.5_to_0.75_dB) + (Splices * 0.1_to_0.3_dB)` and verify `TX_Power_dBm - Total_Loss_dB >= RX_Sensitivity_dBm` (plus 3 dB safety margin). Spot classic L1 symptoms: **TX/RX fiber polarity swap** (no link light; swap duplex LC pair), **transceiver wavelength/mode mismatch** (850 nm SR vs 1310 nm LR), **duplex mismatch** (one side full, one side half -> late collisions and slow unidirectional throughput), **CRC/FCS errors** (EMI, bad crimp, damaged cable), **attenuation/crosstalk** (NEXT/FEXT, untwisted pairs > 0.5 in), and **Wi-Fi co-channel interference / sticky clients / dead zones**.',
        keyTerms: ['fiber dB loss budget', 'OTDR fault locator', 'duplex mismatch late collisions', 'TX/RX polarity swap', 'CRC and EMI faults'],
        examples: [
          'A 10 km OS2 link (`0.35 dB/km` = `3.5 dB`) with 4 connectors (`0.5 dB` each = `2.0 dB`) and 2 fusion splices (`0.1 dB` each = `0.2 dB`) has `5.7 dB` total loss; with TX `-2 dBm`, RX arrives at `-7.7 dBm` (healthy above `-14.4 dBm` sensitivity).',
          'Seeing skyrocketing **late collisions** on one switch port paired with **FCS/CRC errors** on the opposite side while throughput crawls at 2 Mbps is the textbook signature of a **duplex mismatch**.',
        ],
        nonExamples: [
          'Using a copper wiremap tester to locate a crushed glass bend 800 meters inside an underground fiber duct (requires an OTDR).',
          'Forcing one switch port to `1000/full` while leaving the connected server on `auto-negotiate`, triggering half-duplex fallback.',
        ],
        misconception: 'Candidates frequently confuse a basic continuity wiremap tester (detects opens/shorts/split pairs) with an **OTDR** (measures exact meter distance to fiber breaks and splice reflections).',
        dataRows: [
          ['Duplex Mismatch', 'Late collisions on half-duplex side + FCS/CRC errors on full-duplex side', 'Blaming DNS latency for Layer 1/2 late collisions'],
          ['Fiber Loss Budget', 'RX_dBm = TX_dBm - (km*dB/km + conn*loss + splice*loss); keep >=3 dB margin', 'Ignoring connector and splice losses when budgeting fiber links'],
          ['OTDR vs Cable Certifier', 'OTDR pinpoints exact fiber break/splice distance; certifier validates TIA Cat specs', 'Using a simple tone generator to measure optical dB attenuation'],
        ],
        retrieval: [
          'Compute total fiber attenuation for 6 km at 0.4 dB/km plus 4 connectors at 0.5 dB and 2 splices at 0.2 dB.',
          'What exact switch interface counters pinpoint a duplex mismatch between a server and switch?',
          'Why does a split-pair copper wiring error pass a basic continuity test yet fail high-speed Ethernet?',
        ],
        transfer: 'Troubleshoot a newly pulled 2 km OS2 fiber trunk showing zero link light on both SFP+ ports, listing three ordered L1 checks.',
        check: {
          prompt: 'A 4 km single-mode fiber run has cable attenuation of `0.4 dB/km`, four mated LC connectors (`0.5 dB` each), and two fusion splices (`0.2 dB` each). What is the cumulative optical attenuation?',
          choices: [
            '4.0 dB total drop',
            '1.6 dB counting solely cable distance without connectors or splices',
            '6.4 dB obtained by multiplying total fiber length by every connector',
            '2.2 dB summing one connector and one splice across the fiber channel',
          ],
          answerIndex: 0,
          rationale: 'Total optical loss = (4 km * 0.4 dB/km) + (4 * 0.5 dB) + (2 * 0.2 dB) = 1.6 + 2.0 + 0.4 = 4.0 dB.',
        },
      },
      {
        heading: 'IPv4/IPv6, VLAN, STP, Routing, DNS, and DHCP Fault Diagnosis',
        content: 'Pinpoint Layer 2-7 logical misconfigurations fast: **Wrong subnet mask or default gateway** (host pings local LAN peers cleanly but cannot reach remote subnets), **APIPA `169.254.x.x`** (DHCP server unreachable, scope exhausted, or missing relay agent), **Duplicate IP conflict** (intermittent drops and ARP flapping), **VLAN / 802.1Q trunk pruning error** (host on VLAN 20 cannot reach gateway because VLAN 20 is missing from trunk allowed-VLAN list), **Asymmetric routing** (stateful firewall drops return packets taking a different path), **MTU black hole** (small pings succeed while large HTTPS/VPN transfers stall due to blocked ICMP Fragmentation Needed / PMTUD), **BGP/OSPF adjacency failure** (mismatched area ID, hello/dead timers, subnet mask, or MTU), and **DNS failure** (`ping 8.8.8.8` succeeds while `ping example.com` fails).',
        keyTerms: ['MTU black hole PMTUD', 'asymmetric routing drop', 'trunk allowed VLAN', 'OSPF neighbor mismatch', 'DNS vs IP reachability'],
        examples: [
          'If `ping 1.1.1.1` succeeds at 12 ms but opening websites by hostname times out, Layer 1-3 routing is healthy and the fault lies in DNS resolution (`dig` / `/etc/resolv.conf` / UDP 53 ACL).',
          'When `ping -f -l 1472` fails over an IPsec VPN tunnel while `ping -f -l 1350` succeeds, Path MTU Discovery (PMTUD) is broken or interface MSS clamping is missing.',
        ],
        nonExamples: [
          'Replacing a workstation Ethernet card when `ping 8.8.8.8` already works and only DNS hostname resolution fails.',
          'Blaming DHCP scope exhaustion when a host already holds a valid static IP but has a typo in its default gateway.',
        ],
        misconception: 'Candidates often miss **MTU black holes**: small 64-byte ICMP pings pass effortlessly across a tunnel with 1400-byte MTU, while full 1500-byte TLS handshakes hang silently when ICMP Type 3 Code 4 ("Fragmentation Needed") is blocked!',
        dataRows: [
          ['IP OK, Name Fails', 'ping 8.8.8.8 succeeds; web hostnames fail -> DNS server/ACL/record fault', 'Troubleshooting L1 cabling or default gateway when raw IP pings succeed'],
          ['MTU Black Hole', 'Small pings work; large TLS/VPN transfers hang -> clamp TCP MSS / allow ICMP PMTUD', 'Increasing switch port speed to solve oversized-frame tunnel drops'],
          ['OSPF Adjacency Stuck', 'Requires matching Area ID, subnet mask, Hello/Dead timers, auth, and MTU', 'Checking only BGP AS numbers during an internal OSPF neighbor stall'],
        ],
        retrieval: [
          'What exact symptom distinguishes a DNS fault from a missing default gateway?',
          'Why do stateful firewalls drop valid traffic under asymmetric routing?',
          'Which five parameters must match for two OSPF routers to form a Full neighbor adjacency?',
        ],
        transfer: 'Diagnose why hosts on VLAN 30 can ping each other on Switch B, cannot ping VLAN 30 hosts on Switch A, yet VLAN 10 works across both switches.',
        check: {
          prompt: 'Remote VPN users can ping headquarters servers with default 64-byte packets and connect via SSH banners, but large HTTPS file downloads and database queries consistently stall and time out. What is the MOST likely root cause?',
          choices: [
            'VPN MTU black hole',
            'Exhausted internal DHCP scope issuing APIPA addresses to VPN clients',
            'Broken physical patch cable between the remote user laptop and home Wi-Fi',
            'Expired external DNS MX record blocking outbound HTTPS web resolution',
          ],
          answerIndex: 0,
          rationale: 'Small 64-byte ICMP pings fit easily inside IPsec/GRE encapsulation overhead, whereas 1,500-byte TCP data segments stall when Path MTU Discovery (ICMP Fragmentation Needed) is blocked—fixed by TCP MSS clamping.',
        },
      },
      {
        heading: 'CLI Diagnostics: ping, traceroute, dig, mtr, tcpdump, and show',
        content: 'Read live command-line diagnostics fluently on both hosts and network gear: **`ping`** (ICMP Echo; `-c`/`-n` count, `-s`/`-l` payload size, `-M do`/`-f` DF bit for MTU testing), **`traceroute` / `tracert` / `mtr`** (increments IP TTL 1, 2, 3... to reveal each hop; `* * *` at one middle hop with later hops responding means that router merely deprioritizes ICMP TTL-exceeded, NOT a black hole!), **`dig` / `nslookup`** (query specific DNS record types `A`/`MX`/`TXT`/`SOA` against explicit resolvers `@8.8.8.8`), **`ip addr` / `ip route` / `arp -a` / `ss -tulnp` / `netstat -ano`** (verify local IP/mask, route table, ARP cache, and listening TCP/UDP sockets), **`tcpdump`** (live packet capture filtering host/port/flags), and switch/router **`show`** commands (`show interfaces`, `show vlan brief`, `show spanning-tree`, `show mac address-table`, `show ip route`, `show ip ospf neighbor`, `show ip bgp summary`).',
        keyTerms: ['traceroute TTL stars', 'dig record query', 'ss and netstat sockets', 'tcpdump BPF filter', 'show interfaces errors'],
        examples: [
          'Running `dig @10.1.1.53 corp.example.org MX +short` tests whether internal DNS server `10.1.1.53` returns accurate mail-exchanger records directly.',
          'In `traceroute` output where Hop 4 prints `* * *` while Hops 5 through 9 reply cleanly at 18 ms, Hop 4 is simply filtering ICMP Time Exceeded replies—not dropping transit packets.',
        ],
        nonExamples: [
          'Declaring a total routing outage solely because one intermediate ISP hop displays `* * *` while the final destination replies cleanly in `mtr`.',
          'Running `arp -a` expecting to see the MAC address of a remote server located three routers away (ARP caches hold ONLY local subnet MACs, including the default gateway).',
        ],
        misconception: 'One of the most frequently tested CLI nuances is `traceroute`/`mtr` middle-hop packet loss or `* * *`: if subsequent hops and the final target show 0% loss, the middle hop is just rate-limiting control-plane ICMP!',
        dataRows: [
          ['mtr / traceroute * * *', 'Middle-hop * * * with healthy downstream hops = ICMP rate-limiting, not an outage', 'Escalating a middle-hop ICMP filter as a transit packet-drop outage'],
          ['arp -a Scope', 'Shows IP-to-MAC entries strictly for the local broadcast subnet + default gateway', 'Expecting arp -a to list MAC addresses of external internet servers'],
          ['ss -tulnp / netstat', 'Lists active TCP/UDP listening ports and owning server processes locally', 'Using ping to verify whether a local daemon bound to TCP port 8443'],
        ],
        retrieval: [
          'How do you interpret 40% loss at Hop 3 in `mtr` when Hops 4, 5, and the destination all show 0% loss?',
          'Which `show` commands verify whether an access port is in the wrong VLAN versus blocked by Spanning Tree?',
          'What `tcpdump` filter captures strictly TCP port 443 traffic to or from host `10.10.2.5`?',
        ],
        transfer: 'Read a mock `show interfaces Gi0/1` output reporting `up/up`, `input errors: 4182`, `CRC: 4180`, `full-duplex` and identify the probable cause and next test.',
        check: {
          prompt: 'An engineer runs `mtr` to a cloud API: Hops 1-2 show 0% loss, Hop 3 shows 65% loss, and Hops 4 through 8 (the destination API) all show 0% loss at 22 ms. What does Hop 3 indicate?',
          choices: [
            'ICMP control-plane rate limit',
            'A severed single-mode fiber trunk dropping sixty-five percent of API traffic',
            'A broken DNS A record preventing the local host from resolving the API name',
            'A full Layer 2 broadcast storm paralyzing the local corporate access switch',
          ],
          answerIndex: 0,
          rationale: 'Because all downstream hops (4-8) including the final destination have 0% loss, transit forwarding is completely healthy; Hop 3 is merely rate-limiting ICMP Time-Exceeded responses to its own CPU.',
        },
      },
    ],
  },
];

function buildNetPlusDiagrams(chapters) {
  const specs = [
    {
      id: 'netplus-diag-01',
      unitNumber: 1,
      title: 'OSI Encapsulation & Hop-by-Hop Header Rewrite Pipeline',
      caption: 'Visualizes how Layer 4-7 payloads stay intact end-to-end while Layer 2 MAC frames are rewritten and Layer 3 TTL decrements at every router hop.',
      altText: 'Plain-text flow showing Host A (L7 Data -> L4 TCP Segment -> L3 IP Packet Src 10.1.1.10 Dst 10.2.2.20 TTL 64 -> L2 Frame Src MAC A Dst MAC R1) traversing Router 1 (TTL 63, new L2 Frame Src MAC R1 Dst MAC B) to Host B.',
      textEquivalent: [
        '1. Host A encapsulates Data -> TCP Segment (L4) -> IPv4 Packet (Src 10.1.1.10, Dst 10.2.2.20, TTL 64) -> Ethernet Frame (Src MAC_A, Dst MAC_R1_In).',
        '2. Layer 2 Switch reads Dst MAC_R1_In and forwards without changing IP, TTL, or MAC headers.',
        '3. Router 1 strips L2 header, decrements TTL to 63, performs Longest Prefix Match, and builds new L2 Frame (Src MAC_R1_Out, Dst MAC_B).',
        '4. Host B validates FCS checksum, strips L2/L3/L4 headers, and delivers payload to the target TCP port.',
      ],
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 760 220" role="img" aria-label="OSI Encapsulation and Router Rewrite Flow"><rect width="760" height="220" fill="#f8fafc" rx="12"/><rect x="20" y="55" width="150" height="90" rx="8" fill="#dbeafe" stroke="#1d4ed8" stroke-width="2"/><text x="95" y="92" text-anchor="middle" font-size="13" font-weight="bold" fill="#1e3a8a">Host A (10.1.1.10)</text><text x="95" y="114" text-anchor="middle" font-size="11" fill="#1e40af">TTL=64 | MAC A->R1</text><rect x="215" y="55" width="130" height="90" rx="8" fill="#e0f2fe" stroke="#0369a1" stroke-width="2"/><text x="280" y="92" text-anchor="middle" font-size="13" font-weight="bold" fill="#0c4a6e">L2 Switch</text><text x="280" y="114" text-anchor="middle" font-size="11" fill="#075985">MAC unchanged</text><rect x="390" y="55" width="160" height="90" rx="8" fill="#fef3c7" stroke="#b45309" stroke-width="2"/><text x="470" y="92" text-anchor="middle" font-size="13" font-weight="bold" fill="#78350f">L3 Router 1</text><text x="470" y="114" text-anchor="middle" font-size="11" fill="#92400e">TTL=63 | New L2 MAC</text><rect x="595" y="55" width="145" height="90" rx="8" fill="#dcfce7" stroke="#15803d" stroke-width="2"/><text x="667" y="92" text-anchor="middle" font-size="13" font-weight="bold" fill="#14532d">Host B (10.2.2.20)</text><text x="667" y="114" text-anchor="middle" font-size="11" fill="#166534">IP intact | Port L4</text><path d="M170 100 H215 M345 100 H390 M550 100 H595" stroke="#334155" stroke-width="2.5"/></svg>',
    },
    {
      id: 'netplus-diag-02',
      unitNumber: 2,
      title: 'Enterprise 802.1Q VLAN Trunking, STP Root & LACP Aggregation',
      caption: 'Illustrates an STP Root Bridge core pair linked via 802.3ad LACP trunks carrying tagged VLANs 10/20/30 while blocking redundant loops cleanly.',
      altText: 'Plain-text diagram showing Core-1 (STP Root Priority 4096) and Core-2 (Secondary Priority 8192) linked by a 2x10G LACP channel, feeding Access switches over 802.1Q trunks with one STP Alternate Blocking uplink.',
      textEquivalent: [
        '1. Core-1 (Bridge Priority 4096) wins STP Root Bridge election; all its active ports become Designated Forwarding.',
        '2. Core-1 and Core-2 bundle two 10G links via LACP Active-Active carrying 802.1Q tagged VLANs 10, 20, and 30 (native VLAN 99).',
        '3. Access-1 picks shortest path to Core-1 as Root Port (Forwarding) and sets redundant uplink to Core-2 as Alternate (Blocking) until failover.',
        '4. End-user access ports enable PortFast + BPDU Guard to come online immediately while blocking rogue switches.',
      ],
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 760 220" role="img" aria-label="VLAN Trunking STP Root and LACP"><rect width="760" height="220" fill="#f8fafc" rx="12"/><rect x="110" y="25" width="200" height="65" rx="8" fill="#dcfce7" stroke="#15803d" stroke-width="2"/><text x="210" y="53" text-anchor="middle" font-size="13" font-weight="bold" fill="#14532d">Core-1 (STP Root)</text><text x="210" y="73" text-anchor="middle" font-size="11" fill="#166534">Priority 4096 | LACP Active</text><rect x="450" y="25" width="200" height="65" rx="8" fill="#e0f2fe" stroke="#0369a1" stroke-width="2"/><text x="550" y="53" text-anchor="middle" font-size="13" font-weight="bold" fill="#0c4a6e">Core-2 (Secondary)</text><text x="550" y="73" text-anchor="middle" font-size="11" fill="#075985">Priority 8192 | LACP Active</text><rect x="270" y="135" width="220" height="65" rx="8" fill="#fef3c7" stroke="#b45309" stroke-width="2"/><text x="380" y="162" text-anchor="middle" font-size="13" font-weight="bold" fill="#78350f">Access-1 (802.1Q Trunks)</text><text x="380" y="182" text-anchor="middle" font-size="11" fill="#92400e">Left=Root(FWD) | Right=ALT(BLK)</text><path d="M310 57 H450" stroke="#0f766e" stroke-width="4"/><path d="M210 90 L330 135" stroke="#15803d" stroke-width="2.5"/><path d="M550 90 L430 135" stroke="#dc2626" stroke-width="2.5" stroke-dasharray="6,4"/></svg>',
    },
    {
      id: 'netplus-diag-03',
      unitNumber: 3,
      title: 'FHRP (VRRP) Gateway Redundancy & DHCP Relay Architecture',
      caption: 'Shows two VRRP routers sharing Virtual IP 10.20.1.1 with DHCP relay forwarding client DORA broadcasts to a central server.',
      altText: 'Plain-text diagram showing Client VLAN 20 targeting VRRP Virtual IP 10.20.1.1 backed by Router A (Master Priority 150) and Router B (Backup Priority 100), relaying DHCP Discover unicast to Central DHCP/DNS 10.1.50.10.',
      textEquivalent: [
        '1. All VLAN 20 endpoints configure default gateway 10.20.1.1 (VRRP Virtual IP).',
        '2. Router A (Priority 150) serves as VRRP Master; Router B (Priority 100) monitors hello ads and takes over automatically if Router A fails.',
        '3. Client broadcasts DHCP Discover; VRRP gateway ip helper-address converts it into unicast routed to DHCP Server 10.1.50.10.',
        '4. SNMPv3 AuthPriv (UDP 161/162), Syslog (TCP 6514), and NetFlow feed the NOC monitoring platform continuously.',
      ],
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 760 220" role="img" aria-label="VRRP Gateway and DHCP Relay"><rect width="760" height="220" fill="#f8fafc" rx="12"/><rect x="30" y="75" width="160" height="75" rx="8" fill="#dbeafe" stroke="#1d4ed8" stroke-width="2"/><text x="110" y="108" text-anchor="middle" font-size="13" font-weight="bold" fill="#1e3a8a">Client VLAN 20</text><text x="110" y="128" text-anchor="middle" font-size="11" fill="#1e40af">GW: 10.20.1.1 (VIP)</text><rect x="260" y="25" width="190" height="65" rx="8" fill="#dcfce7" stroke="#15803d" stroke-width="2"/><text x="355" y="53" text-anchor="middle" font-size="13" font-weight="bold" fill="#14532d">Router A (VRRP Master)</text><text x="355" y="73" text-anchor="middle" font-size="11" fill="#166534">Priority 150 | ip helper</text><rect x="260" y="130" width="190" height="65" rx="8" fill="#f1f5f9" stroke="#475569" stroke-width="2"/><text x="355" y="158" text-anchor="middle" font-size="13" font-weight="bold" fill="#1e293b">Router B (VRRP Backup)</text><text x="355" y="178" text-anchor="middle" font-size="11" fill="#334155">Priority 100 | Standby</text><rect x="530" y="75" width="200" height="75" rx="8" fill="#fef3c7" stroke="#b45309" stroke-width="2"/><text x="630" y="108" text-anchor="middle" font-size="13" font-weight="bold" fill="#78350f">DHCP / DNS / NTP</text><text x="630" y="128" text-anchor="middle" font-size="11" fill="#92400e">10.1.50.10 (Unicast Relay)</text><path d="M190 112 L260 57 M190 112 L260 162 M450 57 L530 112 M450 162 L530 112" stroke="#334155" stroke-width="2"/></svg>',
    },
    {
      id: 'netplus-diag-04',
      unitNumber: 4,
      title: 'Layered Network Security: 802.1X NAC, DAI & Screened Subnet',
      caption: 'Combines Layer 2 switch defenses (802.1X, DHCP Snooping, DAI) with a three-zone perimeter firewall isolating the DMZ from internal servers.',
      altText: 'Plain-text flow showing Internet -> Stateful Firewall -> Screened Subnet (DMZ Web/Proxy) and Internal LAN protected by 802.1X Authenticator Switch, RADIUS Auth Server, DHCP Snooping, and DAI.',
      textEquivalent: [
        '1. Untrusted Internet traffic enters the perimeter NGFW and reaches ONLY hardened public services in the Screened Subnet (DMZ).',
        '2. Internal Firewall ACLs evaluate top-down first-match rules (specific denies first, explicit permits, implicit deny all at bottom).',
        '3. Access switches enforce IEEE 802.1X NAC against RADIUS (UDP 1812/1813), quarantining non-compliant devices into a remediation VLAN.',
        '4. DHCP Snooping + Dynamic ARP Inspection (DAI) + Port Security stop rogue DHCP offers, ARP spoofing, and CAM flooding at Layer 2.',
      ],
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 760 220" role="img" aria-label="Network Security Zones and 802.1X"><rect width="760" height="220" fill="#f8fafc" rx="12"/><rect x="20" y="75" width="120" height="70" rx="8" fill="#fee2e2" stroke="#b91c1c" stroke-width="2"/><text x="80" y="114" text-anchor="middle" font-size="13" font-weight="bold" fill="#7f1d1d">Internet</text><rect x="180" y="75" width="140" height="70" rx="8" fill="#fef3c7" stroke="#b45309" stroke-width="2"/><text x="250" y="105" text-anchor="middle" font-size="13" font-weight="bold" fill="#78350f">Stateful NGFW</text><text x="250" y="125" text-anchor="middle" font-size="11" fill="#92400e">Top-Down ACLs</text><rect x="360" y="20" width="160" height="65" rx="8" fill="#ffedd5" stroke="#c2410c" stroke-width="2"/><text x="440" y="48" text-anchor="middle" font-size="13" font-weight="bold" fill="#7c2d12">Screened DMZ</text><text x="440" y="68" text-anchor="middle" font-size="11" fill="#9a3412">Public Web / Proxy</text><rect x="360" y="135" width="160" height="65" rx="8" fill="#dcfce7" stroke="#15803d" stroke-width="2"/><text x="440" y="163" text-anchor="middle" font-size="13" font-weight="bold" fill="#14532d">802.1X Switch</text><text x="440" y="183" text-anchor="middle" font-size="11" fill="#166534">Snooping + DAI</text><rect x="570" y="135" width="165" height="65" rx="8" fill="#dbeafe" stroke="#1d4ed8" stroke-width="2"/><text x="652" y="163" text-anchor="middle" font-size="13" font-weight="bold" fill="#1e3a8a">RADIUS / NAC</text><text x="652" y="183" text-anchor="middle" font-size="11" fill="#1e40af">EAP-TLS AuthZ</text><path d="M140 110 H180 M320 95 L360 52 M320 125 L360 167 M520 167 H570" stroke="#334155" stroke-width="2"/></svg>',
    },
    {
      id: 'netplus-diag-05',
      unitNumber: 5,
      title: 'Divide-and-Conquer CLI Network Triage Decision Tree',
      caption: 'Maps rapid Layer 3 entry diagnostics (ping gateway -> ping external IP -> dig hostname -> mtr/MTU check) to pinpoint root cause in seconds.',
      altText: 'Plain-text decision tree starting at ping default gateway: if FAIL check L1/L2 (cabling, VLAN, DHCP/APIPA); if PASS ping external IP (if FAIL check routing/NAT/ACL); if PASS run dig (if FAIL fix DNS); if large transfers stall check MTU/MSS.',
      textEquivalent: [
        '1. Start at Layer 3: ping Default Gateway. FAIL -> Drop to L1/L2 (link LED, duplex/CRC, 802.1Q VLAN, DHCP/169.254 APIPA).',
        '2. Gateway PASS -> ping remote IP (e.g., 1.1.1.1). FAIL -> Check L3 routing table, OSPF/BGP neighbors, NAT/PAT, or firewall ACLs.',
        '3. Remote IP PASS -> run dig/nslookup on hostname. FAIL -> Fix DNS server reachability, UDP/TCP 53 ACL, or zone record.',
        '4. Small pings PASS but large TLS/VPN stalls -> Test DF-bit ping sizes and fix Path MTU Discovery / TCP MSS clamping.',
      ],
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 760 220" role="img" aria-label="Divide and Conquer CLI Triage"><rect width="760" height="220" fill="#f8fafc" rx="12"/><rect x="20" y="75" width="150" height="70" rx="8" fill="#dbeafe" stroke="#1d4ed8" stroke-width="2"/><text x="95" y="105" text-anchor="middle" font-size="12" font-weight="bold" fill="#1e3a8a">1. ping Gateway</text><text x="95" y="125" text-anchor="middle" font-size="11" fill="#1e40af">FAIL -> L1/L2/DHCP</text><rect x="210" y="75" width="150" height="70" rx="8" fill="#e0f2fe" stroke="#0369a1" stroke-width="2"/><text x="285" y="105" text-anchor="middle" font-size="12" font-weight="bold" fill="#0c4a6e">2. ping Remote IP</text><text x="285" y="125" text-anchor="middle" font-size="11" fill="#075985">FAIL -> Route/NAT/ACL</text><rect x="400" y="75" width="150" height="70" rx="8" fill="#fef3c7" stroke="#b45309" stroke-width="2"/><text x="475" y="105" text-anchor="middle" font-size="12" font-weight="bold" fill="#78350f">3. dig Hostname</text><text x="475" y="125" text-anchor="middle" font-size="11" fill="#92400e">FAIL -> DNS / Port 53</text><rect x="590" y="75" width="150" height="70" rx="8" fill="#dcfce7" stroke="#15803d" stroke-width="2"/><text x="665" y="105" text-anchor="middle" font-size="12" font-weight="bold" fill="#14532d">4. mtr / DF-MTU</text><text x="665" y="125" text-anchor="middle" font-size="11" fill="#166534">Stall -> MTU / MSS</text><path d="M170 110 H210 M360 110 H400 M550 110 H590" stroke="#334155" stroke-width="2.5"/></svg>',
    },
  ];

  const diagrams = specs.map((s) => {
    const unit = NETPLUS_UNITS[s.unitNumber - 1];
    return {
      id: s.id,
      title: s.title,
      domainId: unit.id,
      domain: unit.shortLabel,
      caption: s.caption,
      altText: s.altText,
      textEquivalent: s.textEquivalent,
      svgMarkup: s.svgMarkup,
      originalDiagram: true,
      essentialVisual: false,
      reviewStatus: 'source-reviewed-editorial-pass',
      references: unitReferences(s.unitNumber),
    };
  });

  const diagramPlacements = specs.map((s, idx) => {
    const ch = chapters[idx];
    return {
      id: `${s.id}-placement`,
      diagramId: s.id,
      chapterId: ch.id,
      sectionId: ch.sections[0].id,
      position: 'after-intro',
      requiredForComprehension: false,
    };
  });

  return { diagrams, diagramPlacements };
}

module.exports = {
  NETPLUS_CHAPTER_SPECS,
  buildNetPlusDiagrams,
};
