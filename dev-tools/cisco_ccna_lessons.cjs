#!/usr/bin/env node
'use strict';

// Cisco CCNA (200-301 v1.1) Native Lessons & Accessible Diagrams:
// 6 chapters / 24 navigable sections / 24 inline 4-choice KCs (kl < maxDist, 0 lexical leakage)
// + 6 original non-essential SVG diagrams with ordered plain-text equivalents.

const { CCNA_DOMAINS, chapterReferences } = require('./cisco_ccna_blueprint.cjs');

const CCNA_CHAPTER_SPECS = [
  {
    summary: 'Establishes enterprise device roles, 2-tier/3-tier/spine-leaf architectures, copper/fiber/PoE standards, TCP/UDP transport, IPv4 VLSM, IPv6 SLAAC/EUI-64, virtualization, and 802.11 RF fundamentals.',
    objective: 'Analyze physical media, campus/data-center topologies, and IPv4/IPv6 addressing schemes across enterprise networks.',
    sections: [
      {
        heading: 'Enterprise Devices and 2-Tier, 3-Tier, and Spine-Leaf Topologies',
        content: 'Routers isolate broadcast domains and route packets via IP tables; Layer 2 switches forward frames by destination MAC, whereas Layer 3 switches add hardware ASIC inter-VLAN routing. Next-Generation Firewalls (NGFW) add application visibility and IPS, Wireless LAN Controllers (WLC) manage lightweight APs via CAPWAP, and Cisco Catalyst Center centralizes SDN policy. Three-tier campus designs separate Access, Distribution, and Core layers; collapsed core merges Core and Distribution into two tiers; data-center Spine-Leaf connects every leaf switch directly to every spine switch (never spine-to-spine or leaf-to-leaf) for predictable equal-cost east-west latency.',
        keyTerms: ['Spine-Leaf Architecture', 'Collapsed Core (2-Tier)', 'Next-Generation Firewall (NGFW)', 'CAPWAP Tunnel'],
        examples: [
          'Connecting every rack leaf switch to every spine switch guarantees deterministic two-hop east-west traffic between servers.',
          'Deploying a collapsed core combines Distribution and Core functions on redundant Layer 3 switches for medium branch campuses.',
        ],
        nonExamples: [
          'Running direct inter-spine trunk links in a standard Clos spine-leaf fabric.',
          'Expecting a pure Layer 2 access switch to block IP broadcast storms across ports inside the same VLAN.',
        ],
        misconception: 'Assuming routers break collision domains only, when every router interface breaks both collision AND Layer 2 broadcast domains.',
        dataRows: [
          ['3-Tier Campus', 'Access -> Distribution -> Core', 'Scales large multi-building enterprises cleanly'],
          ['2-Tier Collapsed Core', 'Access -> Combined Core/Distribution', 'Cost-effective design for small-to-mid campuses'],
          ['Spine-Leaf Data Center', 'Every Leaf uplinks to every Spine', 'Consistent low latency for east-west VM traffic'],
        ],
        retrieval: [
          'Which two campus layers merge inside a 2-tier collapsed-core architecture?',
          'Why are spine switches never cabled directly to other spine switches in a Clos fabric?',
        ],
        transfer: 'Match east-west server traffic requirements to Spine-Leaf and multi-building user aggregation to 3-tier Access/Distribution/Core.',
        check: {
          prompt: 'In a modern data-center Clos fabric, how are inter-tier connections structured to guarantee predictable east-west latency?',
          choices: [
            'Every leaf switch uplinks to every spine switch with zero horizontal links',
            'Every aggregation node connects directly to adjacent neighbour routers in a ring topology',
            'Access switches daisy-chain across four sequential aggregation tiers with STP blocking',
            'Top-of-rack switches bond directly to each other using Spanning Tree blocked interfaces',
          ],
          answerIndex: 0,
          rationale: 'In a Clos Spine-Leaf fabric, every leaf connects to every spine and neither spines nor leaves cross-connect to peers of the same tier, keeping every server-to-server path an equal hop count.',
        },
      },
      {
        heading: 'Copper/Fiber Media, SFP Optics, PoE Standards, Interface Errors & TCP/UDP',
        content: 'Twisted-pair copper runs up to 100 meters (Cat6 10GBASE-T to 55 m, Cat6A to 100 m); multimode fiber (OM3/OM4, 850 nm LED/VCSEL) serves short building runs while single-mode fiber (OS2, 1310/1550 nm laser) spans kilometers. IEEE PoE standards supply DC power over Ethernet: 802.3af (PoE, 15.4 W PSE), 802.3at (PoE+, 30 W), and 802.3bt (UPoE/4PPoE, 60-90 W). On `show interfaces`, runts (< 64 bytes) and late collisions signal half-duplex mismatches, while giants (> 1518 bytes) and CRC/FCS errors point to physical EMI, bad cables, or duplex mismatch. TCP provides reliable connection-oriented sequencing/windowing; UDP offers low-overhead connectionless delivery for voice, video, DNS, DHCP, TFTP, and SNMP.',
        keyTerms: ['802.3af / 802.3at / 802.3bt PoE', 'Single-Mode vs Multimode Fiber', 'Runts, Giants & CRC Errors', 'TCP Three-Way Handshake'],
        examples: [
          'Rising late collisions on a full-duplex switch port linked to a half-duplex server indicate an immediate duplex mismatch.',
          'Selecting OS2 single-mode LX/LH SFP transceivers connects campus buildings separated by 4 kilometers.',
        ],
        nonExamples: [
          'Pulling unshielded Cat6 copper 220 meters between IDFs without an intermediate switch.',
          'Powering a 45-watt pan-tilt-zoom camera from a legacy 15.4 W 802.3af PoE switch port.',
        ],
        misconception: 'Believing TCP is faster for real-time VoIP audio, when TCP retransmissions introduce jitter worse than dropping a brief UDP voice packet.',
        dataRows: [
          ['802.3af (PoE)', '15.4 W at switch port', 'Basic VoIP desk phones and single-radio sensors'],
          ['802.3at (PoE+)', '30.0 W at switch port', 'Dual-band Wi-Fi 6 APs and video phones'],
          ['802.3bt (Type 3/4)', '60 W / 90 W over 4 pairs', 'Multi-radio Wi-Fi 6E/7 APs and PTZ cameras'],
        ],
        retrieval: [
          'What maximum per-port wattage does IEEE 802.3at (PoE+) supply at the switch PSE?',
          'Which `show interfaces` counters spike when one link partner runs full-duplex and the other runs half-duplex?',
        ],
        transfer: 'Diagnose `show interfaces` CRC + late-collision spikes by checking `duplex`/`speed` settings and physical patch cords first.',
        check: {
          prompt: 'An engineer inspects `show interfaces Gi0/1` and sees rapidly climbing late collisions and FCS/CRC counters. What is the primary cause?',
          choices: [
            'One end is locked at full-duplex while the peer operates at half-duplex',
            'An OSPF Hello timer mismatch is dropping multicast keepalive packets',
            'A standard numbered ACL on the router is denying inbound TCP port 443',
            'The VLAN database is missing Voice VLAN 20 on the upstream distribution node',
          ],
          answerIndex: 0,
          rationale: 'Late collisions (occurring after the first 64 bytes) paired with CRC errors are the classic physical/data-link signature of a full-duplex vs half-duplex mismatch across a copper Ethernet link.',
        },
      },
      {
        heading: 'IPv4 VLSM Subnetting, Private RFC 1918 Space & IPv6 SLAAC / EUI-64',
        content: 'Variable Length Subnet Masking (VLSM) sizes subnets tightly (`2^(32 - prefix) - 2` usable IPv4 hosts; `/30` = 2 hosts for point-to-point WANs, `/31` RFC 3021 = 2 point-to-point hosts with zero broadcast). RFC 1918 private blocks are `10.0.0.0/8`, `172.16.0.0/12` (`172.16.0.0`–`172.31.255.255`), and `192.168.0.0/16`. IPv6 uses 128-bit hex addresses compressed via one `::` zero run and stripped leading zeros: Global Unicast (`2000::/3`), Unique Local (`fc00::/7` / `fd00::/8`), Link-Local (`fe80::/10`), Multicast (`ff00::/8`), Loopback (`::1/128`), and Anycast. SLAAC builds a `/64` host address from Router Advertisements (`ff02::2` RS -> `ff02::1` RA); EUI-64 inserts `fffe` into the middle of a 48-bit MAC and flips the 7th universal/local bit.',
        keyTerms: ['VLSM Usable Host Math', 'RFC 1918 Private Blocks', 'IPv6 Link-Local (fe80::/10)', 'Modified EUI-64 (fffe + 7th bit)'],
        examples: [
          'A `/26` IPv4 subnet (`255.255.255.192`) has block size 64 and yields `64 - 2 = 62` usable host addresses.',
          'MAC `00:1A:2B:3C:4D:5E` converts via EUI-64 to interface ID `021a:2bff:fe3c:4d5e` (00 -> 02 after flipping bit 7).',
        ],
        nonExamples: [
          'Using `::` twice inside one IPv6 address (e.g., `2001::db8::1`), which makes bit expansion ambiguous.',
          'Treating `172.32.0.1` as RFC 1918 private space when `172.16.0.0/12` ends at `172.31.255.255`.',
        ],
        misconception: 'Forgetting to invert the 7th bit (the second hex digit changes by 2, e.g., `0 -> 2`, `2 -> 0`, `c -> e`) when computing IPv6 EUI-64.',
        dataRows: [
          ['2000::/3', 'Global Unicast (GUA)', 'Publicly routable IPv6 Internet addresses'],
          ['fe80::/10', 'Link-Local Unicast', 'Auto-assigned on every IPv6 interface; non-routable'],
          ['fc00::/7 (fd00::/8)', 'Unique Local (ULA)', 'Internal enterprise IPv6 equivalent to RFC 1918'],
          ['ff00::/8', 'IPv6 Multicast', 'Replaces IPv4 broadcast completely (e.g., ff02::1 all nodes)'],
        ],
        retrieval: [
          'How many usable host IPs exist inside an IPv4 `/27` (`255.255.255.224`) subnet?',
          'What two transformations convert a 48-bit MAC into a 64-bit IPv6 EUI-64 interface ID?',
        ],
        transfer: 'Verify subnet boundaries rapidly using magic block size `256 - interesting_octet` before checking ACLs or routing entries.',
        check: {
          prompt: 'Which IPv6 address prefix identifies a non-routable Link-Local unicast address automatically enabled on an active router interface?',
          choices: [
            'fe80::/10',
            '2001:db8::/32 documentation global block',
            'ff02::5 all-OSPF-routers multicast group',
            'fd00::/8 unique local enterprise summary',
          ],
          answerIndex: 0,
          rationale: 'IPv6 Link-Local addresses always reside inside fe80::/10 (commonly fe80::/64 in practice), stay confined to the local Layer 2 link, and power OSPF/NDP next-hop communication.',
        },
      },
      {
        heading: 'Server Virtualization, Containers, Hypervisors & 802.11 RF Fundamentals',
        content: 'Type 1 bare-metal hypervisors (VMware ESXi, KVM, Hyper-V) run directly on server hardware and link Guest VMs through virtual switches (vSwitches) supporting 802.1Q trunking, whereas Type 2 hypervisors run atop a host OS. Containers share the host OS kernel for lightweight microservice startup without per-instance guest kernels. In 802.11 wireless, 2.4 GHz spans farther through walls but offers only three non-overlapping 20-MHz channels (`1, 6, 11`), while 5 GHz and 6 GHz (Wi-Fi 6E) deliver cleaner high-throughput UNII channels. Adjacent cells using overlapping channels (e.g., Ch 1 and Ch 3) suffer destructive adjacent-channel interference; BSS describes one AP cell (BSSID = radio MAC), and ESS links multiple APs sharing one SSID for seamless roaming.',
        keyTerms: ['Type 1 Bare-Metal Hypervisor', 'Virtual Switch (vSwitch)', 'Channels 1, 6, and 11 (2.4 GHz)', 'BSS vs ESS Wireless Cells'],
        examples: [
          'Assigning neighboring 2.4 GHz APs exclusively to channels 1, 6, and 11 eliminates adjacent-channel spectral overlap.',
          'Overlapping neighboring AP coverage cells by roughly 15%-20% in an ESS supports smooth VoWiFi client roaming.',
        ],
        nonExamples: [
          'Configuring 2.4 GHz APs on channels 1, 4, 8, and 11, which causes severe sideband interference.',
          'Treating containers as full hardware virtual machines running separate guest OS kernels.',
        ],
        misconception: 'Thinking co-channel contention (two distant APs on Ch 6 sharing CSMA/CA airtime politely) is worse than adjacent-channel overlap (Ch 6 + Ch 7 corrupting frames as raw noise).',
        dataRows: [
          ['Type 1 Hypervisor', 'Runs directly on bare server hardware', 'Production data-center ESXi/KVM hosts + vSwitches'],
          ['Containers', 'Share host OS kernel + isolated namespaces', 'Rapid lightweight cloud-native app deployment'],
          ['2.4 GHz Non-Overlapping', 'Channels 1, 6, and 11 (20 MHz)', 'Longer indoor range; crowded spectrum'],
          ['5 GHz / 6 GHz UNII', '20/40/80/160 MHz clean channels', 'High-density enterprise Wi-Fi 6 / 6E capacity'],
        ],
        retrieval: [
          'Which three 2.4 GHz channels avoid overlapping in North American 802.11 deployments?',
          'How does a container differ architecturally from a virtual machine running on a hypervisor?',
        ],
        transfer: 'Pair vSwitch 802.1Q trunk uplinks on ESXi hosts with clean 5 GHz channel plans on campus wireless designs.',
        check: {
          prompt: 'Which set of 2.4 GHz Wi-Fi channels should be assigned across neighboring access points to prevent overlapping sideband interference?',
          choices: [
            'Channels 1, 6, and 11',
            'Channels 2, 5, 9, and 12 across four cells',
            'Channels 1, 3, 6, and 9 across hallways',
            'Channels 36, 40, 44, and 48 on 2.4 GHz',
          ],
          answerIndex: 0,
          rationale: 'In North American 2.4 GHz 802.11 spectrum, channels are spaced only 5 MHz apart while each channel occupies ~22 MHz, making 1, 6, and 11 the sole non-overlapping three-channel plan (36-48 are 5 GHz channels).',
        },
      },
    ],
  },
  {
    summary: 'Covers Cisco IOS VLANs, 802.1Q trunking, native/voice VLANs, DTP, CDP/LLDP discovery, LACP/PAgP EtherChannel, Rapid PVST+ root election and toolkit, and Cisco WLC AP architectures.',
    objective: 'Configure, verify, and troubleshoot Layer 2 campus switching, link aggregation, spanning tree, and controller-based wireless access.',
    sections: [
      {
        heading: 'Cisco IOS VLANs, 802.1Q Trunking, Native/Voice VLANs, DTP & CDP/LLDP',
        content: 'Access ports carry untagged traffic for one data VLAN (`switchport mode access`, `switchport access vlan 10`) plus an optional tagged auxiliary Voice VLAN (`switchport voice vlan 20`) for Cisco IP phones with integrated 3-port switches. IEEE 802.1Q trunks insert a 4-byte tag carrying 12-bit VLAN IDs (1–4094; normal range 1–1005, extended 1006–4094) except on the single untagged Native VLAN (default VLAN 1; best practice moves native to an unused VLAN and prunes allowed VLANs via `switchport trunk allowed vlan`). Cisco Dynamic Trunking Protocol (DTP: `dynamic desirable` initiates, `dynamic auto` listens; `auto`+`auto` stays access; disable DTP on trunks with `switchport nonegotiate`). CDP (Cisco proprietary, 60 s timer) and IEEE 802.1AB LLDP (vendor-neutral) discover directly connected Layer 2 neighbors.',
        keyTerms: ['IEEE 802.1Q 4-Byte Tag', 'Native VLAN Mismatch', 'Dynamic Trunking Protocol (DTP)', 'CDP vs IEEE 802.1AB LLDP'],
        examples: [
          '`switchport mode dynamic auto` connected to `dynamic auto` results in an Access link because neither side actively initiates trunking.',
          'Hardcoding `switchport mode trunk` + `switchport nonegotiate` stops DTP frame transmission on secure switch uplinks.',
        ],
        nonExamples: [
          'Using `switchport trunk allowed vlan 50` instead of `switchport trunk allowed vlan add 50`, which accidentally overwrites and drops all existing VLANs on the trunk!',
          'Expecting Cisco-proprietary CDP to discover a non-Cisco third-party Linux router without enabling vendor-neutral `lldp run`.',
        ],
        misconception: 'Forgetting the keyword `add` in `switchport trunk allowed vlan add <id>`, causing a production outage by wiping every other VLAN off the trunk.',
        dataRows: [
          ['DTP Dynamic Auto + Auto', 'Becomes Access port', 'Neither switch actively initiates trunk negotiation'],
          ['DTP Desirable + Auto/Desirable', 'Becomes 802.1Q Trunk', 'Desirable actively sends DTP trunk proposals'],
          ['CDP (`show cdp neighbors detail`)', 'Cisco proprietary (60 s / 180 s hold)', 'Reveals neighbor IOS version, IP, port, duplex, native VLAN'],
          ['LLDP (`lldp run`)', 'IEEE 802.1AB open standard (30 s)', 'Discovers multi-vendor switches, IP phones, and hypervisors'],
        ],
        retrieval: [
          'What dangerous operational mistake happens if you omit `add` from `switchport trunk allowed vlan add 30`?',
          'Which link mode forms when two Cisco ports both run `switchport mode dynamic auto`?',
        ],
        transfer: 'Verify trunk operational status with `show interfaces trunk` (not `show vlan brief`, which displays only access ports!).',
        check: {
          prompt: 'Two Cisco Catalyst interfaces are cabled together with default `switchport mode dynamic auto` on both ends. What link mode forms?',
          choices: [
            'Static un-trunked Layer 2 access ports',
            'An 802.1Q trunk forms automatically using native VLAN 99',
            'Both GigabitEthernet interfaces enter err-disabled shutdown state',
            'An LACP Layer 2 EtherChannel bundle forms across the cable',
          ],
          answerIndex: 0,
          rationale: 'Because `dynamic auto` passively waits for the remote peer to initiate DTP negotiation, pairing `dynamic auto` with `dynamic auto` never negotiates a trunk and leaves both ends operating as access ports.',
        },
      },
      {
        heading: 'Layer 2 and Layer 3 EtherChannel (LACP Active/Passive vs PAgP Desirable/Auto)',
        content: 'EtherChannel bundles up to 8 active physical links (up to 16 total with LACP standby) into one logical `Port-channel` interface so Spanning Tree treats the bundle as a single loop-free link with aggregated bandwidth and sub-second failover. IEEE 802.3ad/802.1AX LACP uses `active` (initiates) and `passive` (responds); Cisco-proprietary PAgP uses `desirable` (initiates) and `auto` (responds); static `on` forces bundling with zero protocol checks (never mix `on` with LACP/PAgP!). All member ports MUST match speed, duplex, access/trunk mode, native VLAN, and allowed VLAN list. Layer 3 EtherChannels run `no switchport` on both physical members and `interface Port-channel <n>` before assigning an IP address.',
        keyTerms: ['IEEE 802.3ad LACP (Active/Passive)', 'Cisco PAgP (Desirable/Auto)', 'show etherchannel summary Flags', 'Layer 3 Routed Port-Channel'],
        examples: [
          'In `show etherchannel summary`, `(SU)` denotes a Layer 2 (`S`) bundle In-Use (`U`), while `(RU)` denotes a Layer 3 routed (`R`) bundle In-Use (`U`).',
          'Pairing LACP `active` with LACP `passive` forms an industry-standard multi-vendor EtherChannel cleanly.',
        ],
        nonExamples: [
          'Pairing LACP `passive` with `passive` or PAgP `auto` with `auto`, which fails to bundle because neither end transmits negotiation packets.',
          'Setting `channel-group 1 mode on` on Switch A and `channel-group 1 mode active` on Switch B, causing unbundled loops or `(I)` stand-alone state.',
        ],
        misconception: 'Assigning an IP address to a physical member interface instead of `interface Port-channel 1` when building a Layer 3 EtherChannel.',
        dataRows: [
          ['LACP (IEEE 802.3ad)', 'Active + Active or Active + Passive', 'Passive + Passive FAILS to bundle'],
          ['PAgP (Cisco Only)', 'Desirable + Desirable or Desirable + Auto', 'Auto + Auto FAILS to bundle'],
          ['Static Mode (`on`)', 'On + On ONLY (no LACP/PAgP frames)', 'Mixing On + Active causes STP/loop faults'],
          ['Summary Flags', '(SU)=L2 Up, (RU)=L3 Up, (P)=Bundled', '(I)=Stand-alone, (s)=Suspended, (D)=Down'],
        ],
        retrieval: [
          'Which `show etherchannel summary` code indicates a healthy operational Layer 2 Port-channel vs Layer 3 Port-channel?',
          'Which five interface parameters must match identically across all physical ports joining a Layer 2 EtherChannel?',
        ],
        transfer: 'Apply interface changes solely under `interface Port-channel <n>` after forming the bundle so member ports never drift out of sync.',
        check: {
          prompt: 'Which `channel-group` mode pairing successfully negotiates an open-standard IEEE 802.3ad EtherChannel between two switches?',
          choices: [
            'Active on Switch A and Passive on Switch B',
            'Passive on Switch A and Passive on Switch B',
            'Desirable on Switch A and Auto on Switch B',
            'On on Switch A and Active on Switch B',
          ],
          answerIndex: 0,
          rationale: 'IEEE 802.3ad LACP uses `active` and `passive` keywords, requiring at least one side set to `active`; `desirable`/`auto` belong to Cisco-proprietary PAgP, and mixing `on` with `active` fails negotiation.',
        },
      },
      {
        heading: 'Rapid PVST+ (802.1w) Root Election, Port Roles/States, PortFast & BPDU Guard',
        content: 'Rapid PVST+ runs one IEEE 802.1w Spanning Tree instance per VLAN to block Layer 2 broadcast loops with sub-second convergence. The Root Bridge is elected via the lowest Bridge ID (`Priority + Extended System ID [VLAN ID]` concatenated with the switch MAC; default priority `32768 + VLAN`). Lower priority (multiples of `4096`, or `spanning-tree vlan 10 root primary`) wins; lowest MAC breaks ties. Every non-root switch elects one Root Port (lowest cumulative root path cost: 10 Mbps=`100`, 100 Mbps=`19`, 1 Gbps=`4`, 10 Gbps=`2`; tie-breakers: lowest sender BID -> lowest sender port priority/ID). Each segment elects one Designated Port (`Forwarding`); remaining redundant ports become `Alternate` (`Discarding` backup to Root Port) or `Backup`. Rapid STP states are `Discarding`, `Learning`, and `Forwarding`. Enable `PortFast` on end-host access ports for instant `Forwarding` paired with `BPDU Guard`, which places the port into `err-disabled` immediately if a rogue switch sends a BPDU.',
        keyTerms: ['Bridge ID (32768 + VLAN + MAC)', '802.1w Path Costs (100/19/4/2)', 'Discarding, Learning & Forwarding', 'PortFast + BPDU Guard (err-disabled)'],
        examples: [
          'Between three switches all at default priority `32769` for VLAN 1, the switch with MAC `000a.1111.2222` beats `000b.9999.0000` to become Root Bridge.',
          'If a user plugs an unauthorized desktop switch into an access port running BPDU Guard, the port shuts down (`err-disabled`) immediately.',
        ],
        nonExamples: [
          'Assuming the highest Bridge Priority or newest switch wins STP Root Bridge election (LOWEST BID always wins!).',
          'Enabling PortFast and BPDU Guard on inter-switch 802.1Q trunk links, which immediately err-disables the uplink when BPDUs arrive.',
        ],
        misconception: 'Thinking legacy 802.1D `Disabled/Blocking/Listening` states exist in Rapid PVST+ 802.1w—802.1w collapses those three into `Discarding`.',
        dataRows: [
          ['IEEE Cost Table', '10M=100, 100M=19, 1G=4, 10G=2', 'Lowest cumulative cost to Root elects Root Port'],
          ['802.1w Port Roles', 'Root, Designated, Alternate, Backup', 'All ports on the Root Bridge are Designated Ports'],
          ['802.1w Port States', 'Discarding -> Learning -> Forwarding', 'RSTP converges in < 1-2 s via proposal/agreement'],
          ['PortFast + BPDU Guard', 'Access host ports ONLY', 'Instant DHCP startup + err-disables rogue BPDUs'],
        ],
        retrieval: [
          'What are the three port states in IEEE 802.1w Rapid Spanning Tree?',
          'Why must PortFast edge ports always be protected with BPDU Guard?',
        ],
        transfer: 'Recover a BPDU-Guard `err-disabled` port only after removing the rogue switch, then issuing `shutdown` + `no shutdown` (or `errdisable recovery`).',
        check: {
          prompt: 'What happens immediately when a rogue switch transmits a BPDU into a Cisco access port configured with `spanning-tree bpduguard enable`?',
          choices: [
            'The port transitions into the err-disabled state',
            'The access switch automatically becomes Root Bridge',
            'The interface converts dynamically into an 802.1Q trunk',
            'Rapid PVST+ holds the port in Listening for 15 seconds',
          ],
          answerIndex: 0,
          rationale: 'BPDU Guard protects PortFast edge access ports by immediately shutting the interface down into `err-disabled` whenever any BPDU arrives, preventing unauthorized switches from causing bridging loops or root hijacks.',
        },
      },
      {
        heading: 'Cisco Wireless Architectures, AP Modes (Local/FlexConnect/Monitor) & WLC Config',
        content: 'Autonomous APs carry full independent configurations locally, whereas Lightweight APs (LAPs) join a centralized Cisco Wireless LAN Controller (WLC) over split-MAC CAPWAP tunnels (UDP `5246` control, UDP `5247` data). In `Local` mode (default), the AP tunnels all client data and control back to the WLC. In `FlexConnect` mode (remote branch offices), the AP can switch client VLAN traffic locally at the branch switch and survive WAN outages to the central WLC. `Monitor` mode scans RF channels exclusively for rogue APs/IDS without serving clients; `Sniffer` captures 802.11 frames to Wireshark; `Rogue Detector` correlates wired MACs; `Bridge` links outdoor buildings point-to-point. WLC administration uses SSH/HTTPS on the Management interface, Service-Port for out-of-band recovery, and Dynamic interfaces mapped 1:1 to enterprise WLAN SSIDs and VLANs.',
        keyTerms: ['Split-MAC CAPWAP (UDP 5246/5247)', 'Local vs FlexConnect AP Mode', 'Monitor & Sniffer AP Modes', 'WLC Dynamic Interface -> WLAN Mapping'],
        examples: [
          'Deploying branch-office APs in FlexConnect mode keeps local printers and LAN traffic working if the WAN link to headquarters WLC drops.',
          'Binding a Corporate SSID on the WLC GUI to Dynamic Interface VLAN 40 places authenticated WPA3-Enterprise users onto VLAN 40.',
        ],
        nonExamples: [
          'Placing lightweight APs onto `Monitor` mode in a conference room and expecting laptops to associate to the SSID.',
          'Connecting a Cisco WLC multi-VLAN distribution port to an access switch port instead of an 802.1Q trunk.',
        ],
        misconception: 'Confusing `Local` mode (which tunnels all traffic back to the central WLC!) with `FlexConnect` mode (which switches branch traffic locally).',
        dataRows: [
          ['Local Mode (Default)', 'Tunnels all data via CAPWAP to WLC', 'Campus buildings with high-speed LAN links to WLC'],
          ['FlexConnect Mode', 'Switches branch client VLANs locally', 'Remote WAN branches needing survivability'],
          ['Monitor Mode', 'Dedicated full-time RF/IDS scanner', 'Zero client associations served'],
          ['CAPWAP Ports', 'UDP 5246 (Control) & UDP 5247 (Data)', 'Encrypted DTLS control plane between LAP and WLC'],
        ],
        retrieval: [
          'Which Cisco lightweight AP mode switches branch user traffic locally when the WAN link to the central WLC fails?',
          'Which two UDP port numbers carry CAPWAP control and data tunnels between a lightweight AP and a WLC?',
        ],
        transfer: 'Ensure switch ports facing Local-mode APs are access ports (CAPWAP encapsulates user VLANs), whereas FlexConnect APs switching multiple VLANs locally require 802.1Q trunk switch ports!',
        check: {
          prompt: 'Which Cisco lightweight AP mode enables a remote branch access point to switch client VLAN traffic locally if the WAN tunnel to the central WLC drops?',
          choices: [
            'FlexConnect mode',
            'Local mode tunneling over UDP 5247',
            'Monitor mode dedicated WIPS radio scan',
            'Rogue Detector wired-only ARP listener',
          ],
          answerIndex: 0,
          rationale: 'FlexConnect is specifically engineered for remote WAN branches so lightweight APs can perform local VLAN switching at the branch switch and maintain local connectivity during WAN outages.',
        },
      },
    ],
  },
  {
    summary: 'Masters Cisco IOS routing table selection, longest-prefix match, Administrative Distance, IPv4/IPv6 static and floating routes, single-area OSPFv2, and First Hop Redundancy Protocols.',
    objective: 'Select optimal forwarding paths and configure static routing, single-area OSPFv2, and gateway redundancy on Cisco routers.',
    sections: [
      {
        heading: 'Cisco IOS Routing Table Parsing, Longest-Prefix Match & Administrative Distance',
        content: 'Cisco routers separate route installation (RIB) from packet forwarding (FIB/CEF) using two distinct rules: (1) when competing routing protocols advertise the **exact same prefix AND prefix length** (e.g., both offer `10.5.0.0/16`), the router installs only the source with the **lowest Administrative Distance (AD)**: Connected=`0`, Static=`1`, eBGP=`20`, EIGRP internal=`90`, OSPF=`110`, IS-IS=`115`, RIP=`120`, EIGRP external=`170`, iBGP=`200` (AD `255` = untrusted/ignored). Within the same protocol, lowest **metric** wins. (2) Once routes sit inside `show ip route`, packet forwarding ALWAYS obeys **Longest-Prefix Match** (most specific mask, e.g., `/28` beats `/24` beats `/16` beats `0.0.0.0/0`) regardless of AD or metric! Key IOS codes: `C` connected, `L` local `/32` host interface IP, `S` static, `S*` candidate default, `O` OSPF, `D` EIGRP, `B` BGP.',
        keyTerms: ['Longest-Prefix Match Priority', 'Administrative Distance (0/1/20/90/110/120)', 'RIB Installation vs Packet Forwarding', 'Local (L /32) vs Connected (C) Codes'],
        examples: [
          'Packet to `10.1.2.9` matches RIP route `10.1.2.0/28` [120/3] ahead of Static `10.1.2.0/24` [1/0] because `/28` is a longer prefix match than `/24`!',
          'When OSPF [110] and Static [1] both advertise `192.168.50.0/24`, only Static [1/0] enters `show ip route` because AD 1 < AD 110.',
        ],
        nonExamples: [
          'Picking an OSPF `/16` route over a RIP `/24` route for forwarding just because OSPF has lower AD (longest mask ALWAYS wins forwarding!).',
          'Confusing `L` (`192.168.1.1/32` local router interface IP in IOS 15+) with `C` (`192.168.1.0/24` connected subnet).',
        ],
        misconception: 'Checking Administrative Distance before prefix length when forwarding a packet—Longest-Prefix Match ALWAYS comes first!',
        dataRows: [
          ['Connected / Static', 'AD 0 / AD 1', 'Highest-trust directly attached and manual routes'],
          ['eBGP / EIGRP / OSPF', 'AD 20 / AD 90 / AD 110', 'Standard enterprise exterior and interior protocols'],
          ['IS-IS / RIP / iBGP', 'AD 115 / AD 120 / AD 200', 'Higher ADs lose RIB ties on identical prefix lengths'],
          ['Longest-Prefix Rule', '/30 > /26 > /24 > /16 > /0', 'Overrides AD and metric for every forwarded packet'],
        ],
        retrieval: [
          'What are the default Cisco Administrative Distances for Static, EIGRP, OSPF, and RIP?',
          'If `show ip route` holds `O 10.10.0.0/16 [110/2]` and `R 10.10.4.0/24 [120/5]`, which route forwards a packet for `10.10.4.25`?',
        ],
        transfer: 'On every CCNA routing question, first check whether prefixes differ (apply Longest-Prefix Match) or are identical (apply lowest AD, then lowest metric).',
        check: {
          prompt: 'A router table contains `S 172.16.0.0/16 [1/0]`, `D 172.16.8.0/22 [90/28160]`, and `O 172.16.10.0/24 [110/65]`. Which path forwards traffic destined for `172.16.10.55`?',
          choices: [
            'The OSPF /24 route via longest-prefix match',
            'The Static /16 route because AD 1 is lowest',
            'The EIGRP /22 route because AD 90 beats OSPF 110',
            'Equal-cost load balancing across all three entries',
          ],
          answerIndex: 0,
          rationale: 'Packet forwarding across entries already installed in the routing table strictly follows Longest-Prefix Match: `/24` (24 matching bits) beats `/22` and `/16` regardless of Administrative Distance.',
        },
      },
      {
        heading: 'IPv4 and IPv6 Static, Host, Default & Floating Static Route Failover',
        content: 'Cisco IOS static routes specify network, mask, and next-hop IP, exit interface, or both (fully specified static route avoids recursive lookups and Proxy ARP reliance on Ethernet): `ip route 10.20.30.0 255.255.255.0 192.0.2.2`. Host routes target a single endpoint (`255.255.255.255` in IPv4, `/128` in IPv6). Default routes (`ip route 0.0.0.0 0.0.0.0 <nh>` and `ipv6 route ::/0 <nh>`, requiring `ipv6 unicast-routing` globally) act as the gateway of last resort (`S*`). A **Floating Static Route** sets an explicit Administrative Distance strictly **higher** than the primary dynamic protocol (e.g., `ip route 10.20.30.0 255.255.255.0 203.0.113.2 130` to back up OSPF AD `110`), staying hidden until the OSPF route disappears and withdrawing automatically once OSPF recovers.',
        keyTerms: ['Gateway of Last Resort (0.0.0.0/0 & ::/0)', 'Floating Static Route AD > Primary AD', 'Fully Specified Static Route', 'ipv6 unicast-routing Global Enable'],
        examples: [
          'To back up a primary OSPF (`AD 110`) WAN link over LTE, configure `ip route 0.0.0.0 0.0.0.0 198.51.100.1 115`.',
          'When an IPv6 next-hop is a `fe80::` Link-Local address, IOS requires specifying BOTH the outgoing interface AND the `fe80::` next-hop.',
        ],
        nonExamples: [
          'Setting a backup floating static route AD to `105` for an OSPF (`110`) primary path—`105 < 110` preempts OSPF immediately instead of floating!',
          'Configuring `ipv6 route ::/0 ...` without enabling `ipv6 unicast-routing` in global config.',
        ],
        misconception: 'Assuming a floating static route appears in `show ip route` while the primary OSPF route is healthy—it stays only in `running-config` until OSPF fails!',
        dataRows: [
          ['Network Static Route', '`ip route 10.1.0.0 255.255.252.0 10.0.0.2`', 'Routes an entire `/22` summary block'],
          ['Host Static Route', '`ip route 10.1.5.9 255.255.255.255 10.0.0.2`', 'Targets one exact `/32` server (`::/128` in IPv6)'],
          ['Default Static (`S*`)', '`ip route 0.0.0.0 0.0.0.0 <next-hop>`', 'Matches any destination lacking a more specific route'],
          ['Floating Static Backup', 'Append AD > dynamic AD (e.g., `125` > OSPF `110`)', 'Installs into RIB strictly during primary path failure'],
        ],
        retrieval: [
          'What AD range makes a static route act as a standby backup behind a primary OSPF (`110`) route?',
          'Why must an IPv6 static route using a `fe80::` next-hop also include the local exit interface?',
        ],
        transfer: 'Test floating static failover in labs by shutting down the primary OSPF interface and verifying `S [115/0]` replaces `O [110/...]` in `show ip route`.',
        check: {
          prompt: 'Which IOS command creates a floating static default route that remains inactive unless the primary OSPF (`AD 110`) default route fails?',
          choices: [
            'ip route 0.0.0.0 0.0.0.0 203.0.113.1 125',
            'ip route 0.0.0.0 0.0.0.0 203.0.113.1 95',
            'ip route 0.0.0.0 0.0.0.0 203.0.113.1 1',
            'ip route 255.255.255.255 0.0.0.0 203.0.113.1 110',
          ],
          answerIndex: 0,
          rationale: 'A floating static backup behind OSPF (`AD 110`) requires an Administrative Distance strictly greater than `110` (such as `125`); AD `95` or `1` would override OSPF immediately.',
        },
      },
      {
        heading: 'Single-Area OSPFv2 Adjacencies, Router ID, DR/BDR & Reference-Bandwidth Cost',
        content: 'OSPFv2 (IP protocol `89`, multicast `224.0.0.5` all-SPF and `224.0.0.6` DR/BDR, backbone `Area 0`) builds link-state databases (LSDBs) and runs Dijkstra SPF. Router ID (32-bit IPv4 format) chooses strictly: (1) manual `router-id A.B.C.D`, (2) highest active loopback IP, (3) highest active physical interface IP. Neighbors MUST match **Area ID, Hello/Dead timers** (10/40 s broadcast & point-to-point; 30/120 s NBMA), **subnet mask**, **authentication**, **MTU**, and **stub flags** (Process ID is locally significant!). On multi-access Ethernet (`broadcast`), highest OSPF interface priority (`1` default; `0` = never DR/BDR) then highest Router ID elects a non-preemptive **DR** and **BDR** (`DROTHER`-to-`DROTHER` stays securely in `2-WAY`). Point-to-point links skip DR/BDR election. OSPF interface cost = `Reference_Bandwidth / Interface_Bandwidth` (default reference `100 Mbps`, capping FastEthernet, 1G, 10G, and 100G all at cost `1` until raised on every router via `auto-cost reference-bandwidth 10000`).',
        keyTerms: ['OSPF Router ID Precedence', 'Hello/Dead Match Requirements', 'DR/BDR Election (Non-Preemptive)', 'OSPF Cost = Ref_BW / Int_BW'],
        examples: [
          'With `auto-cost reference-bandwidth 10000` (10 Gbps = 10,000 Mbps), a 10G link costs `1`, 1G costs `10`, and 100M FastEthernet costs `100`.',
          'Enable OSPF directly per interface (`ip ospf 1 area 0`) or via wildcard `network 10.1.1.0 0.0.0.255 area 0`; suppress Hellos on user LANs with `passive-interface`.',
        ],
        nonExamples: [
          'Assuming a newly booted router with `ip ospf priority 255` immediately steals DR from an existing active DR (OSPF DR election is non-preemptive!).',
          'Expecting two OSPF routers with mismatched Hello timers (`10 s` vs `15 s`) or mismatched IP MTUs to reach `FULL` adjacency.',
        ],
        misconception: 'Thinking OSPF process IDs (`router ospf 1` vs `router ospf 99`) must match between neighbors—OSPF process IDs are strictly local!',
        dataRows: [
          ['Router ID Order', '1) `router-id` -> 2) Highest Loopback -> 3) Highest Physical Up/Up IP', 'Changing RID requires `clear ip ospf process`'],
          ['Adjacency Match Musts', 'Area ID, Hello/Dead, Subnet, Auth, MTU, Stub flag', 'Process ID & Router ID do NOT match (RIDs must differ!)'],
          ['Broadcast DR/BDR', 'Highest Priority (0=ineligible), tiebreak Highest RID', 'DROTHER-to-DROTHER normal steady state = `2-WAY`'],
          ['Default Ref Bandwidth', '100 Mbps -> 100M, 1G, 10G all cost `1`!', 'Fix across domain with `auto-cost reference-bandwidth`'],
        ],
        retrieval: [
          'In what exact three-step order does Cisco IOS select an OSPF Router ID?',
          'Why is `2-WAY/DROTHER` a healthy expected neighbor state between two non-DR routers on an Ethernet segment?',
        ],
        transfer: 'Always inspect `show ip ospf interface` and `show ip ospf neighbor` to check Hello/Dead timers, network type, and `passive-interface` blocks when adjacencies stall.',
        check: {
          prompt: 'If `auto-cost reference-bandwidth 10000` (10,000 Mbps) is configured across an OSPF domain, what OSPF cost is assigned to a 1 Gbps (`1,000 Mbps`) GigabitEthernet interface?',
          choices: [
            'Cost 10',
            'Cost 1 under the legacy 100 Mbps ceiling',
            'Cost 100 matching FastEthernet links',
            'Cost 64 matching T1 serial links',
          ],
          answerIndex: 0,
          rationale: 'OSPF calculates cost as Reference_Bandwidth / Interface_Bandwidth = 10,000 Mbps / 1,000 Mbps = 10, allowing 10 Gbps links (cost 1) to be preferred cleanly over 1 Gbps links (cost 10).',
        },
      },
      {
        heading: 'First Hop Redundancy Protocols (HSRP Active/Standby/Preempt, VRRP & GLBP)',
        content: 'First Hop Redundancy Protocols present end hosts with one shared virtual default-gateway IP and virtual MAC so gateway hardware failure causes near-zero downtime. Cisco-proprietary **HSRP** elects one **Active** router (forwards traffic) and one **Standby** router (highest priority wins, default `100`, tiebreak highest interface IP; requires `standby <grp> preempt` to reclaim Active role after recovery!). HSRPv1 uses multicast `224.0.0.2` and virtual MAC `0000.0c07.acXX` (`XX` = hex group ID); HSRPv2 (`standby version 2`) expands groups `0–4095` using `224.0.0.102` and `0000.0c9f.fXXX`. Open-standard **VRRP** (RFC 5798, `224.0.0.18`, MAC `0000.5e00.01XX`) elects one Master and Backups with preemption **enabled by default**. Cisco **GLBP** elects one Active Virtual Gateway (AVG) that hands out up to four virtual MACs across Active Virtual Forwarders (AVFs) for true per-host active-active load balancing.',
        keyTerms: ['HSRP Active & Standby (`standby preempt`)', 'HSRPv1 (`0000.0c07.acXX`) vs HSRPv2', 'VRRP Open Standard (Preempt Default On)', 'GLBP AVG & AVF Load Balancing'],
        examples: [
          'HSRP Group `10` (`0x0A` in hex) under HSRPv1 generates virtual MAC `0000.0c07.ac0a`.',
          'Without `standby 10 preempt`, a rebooted HSRP router with priority `150` stays `Standby` behind an online router running default priority `100`.',
        ],
        nonExamples: [
          'Expecting standard HSRP inside a single group to load-balance traffic across two routers simultaneously without multiple groups or GLBP.',
          'Confusing OSPF DR election (non-preemptive permanently) with VRRP (preemptive by default) or HSRP (preemptive only when `preempt` is configured).',
        ],
        misconception: 'Forgetting hex conversion on HSRPv1 virtual MACs—Group `16` is `0x10` (`0000.0c07.ac10`), NOT `ac16`!',
        dataRows: [
          ['HSRPv1 / HSRPv2', 'Cisco only; Active + Standby; Preempt OFF default', 'MAC `0000.0c07.acXX` (v1) / `0000.0c9f.fXXX` (v2)'],
          ['VRRP (IETF Open)', 'Multi-vendor; Master + Backup; Preempt ON default', 'Multicast `224.0.0.18`; MAC `0000.5e00.01XX`'],
          ['GLBP (Cisco Only)', '1 AVG + up to 4 active AVFs', 'Active-active ARP load sharing on one virtual IP'],
        ],
        retrieval: [
          'What exact virtual MAC address does HSRPv1 generate for HSRP Group `16`?',
          'Which FHRP protocol supports automatic active-active load balancing across multiple gateways using a single virtual IP?',
        ],
        transfer: 'Combine `standby <grp> priority 120`, `standby <grp> preempt`, and uplink object tracking (`standby <grp> track`) so WAN loss lowers priority automatically.',
        check: {
          prompt: 'Two Cisco routers run HSRPv1 in Group 16 (`standby 16 ip 10.1.1.1`). What virtual MAC address do LAN hosts learn via ARP for `10.1.1.1`?',
          choices: [
            '0000.0c07.ac10',
            '0000.0c07.ac16 using decimal digits',
            '0000.5e00.0110 open-standard VRRP MAC',
            '0000.0c9f.f016 HSRPv2 12-bit group MAC',
          ],
          answerIndex: 0,
          rationale: 'HSRPv1 builds its virtual MAC as `0000.0c07.acXX` where `XX` is the two-digit hexadecimal group ID; decimal 16 equals hexadecimal `10`, yielding `0000.0c07.ac10`.',
        },
      },
    ],
  },
  {
    summary: 'Examines enterprise NAT/PAT address translation, NTP time hierarchy, DNS/DHCP relay (`ip helper-address`), SNMP/Syslog/QoS DSCP PHB, and SSH vs Telnet / TFTP vs FTP.',
    objective: 'Deploy and verify essential Cisco IOS IP infrastructure services, telemetry, QoS markings, and secure remote management.',
    sections: [
      {
        heading: 'Static NAT, Dynamic NAT Pools & PAT Port Overload (`ip nat`)',
        content: 'Network Address Translation maps RFC 1918 Inside Local private IPs to Inside Global public IPs across `ip nat inside` (LAN) and `ip nat outside` (ISP) router interfaces; Outside Global/Local refer to the remote Internet server. **Static NAT** maps `1:1` permanently (`ip nat inside source static 10.1.1.10 203.0.113.10`) for inbound-reachable DMZ servers. **Dynamic NAT** maps `1:1` first-come from a public pool without `overload` (exhausts when active hosts exceed public IPs). **PAT (NAT Overload)** appends the `overload` keyword (`ip nat inside source list 1 interface Gi0/0/1 overload`), multiplexing thousands of Inside Local hosts onto one Inside Global IP using unique Layer 4 source TCP/UDP port numbers tracked in `show ip nat translations`.',
        keyTerms: ['Inside Local vs Inside Global', 'Static NAT (1:1 Inbound Reachable)', 'PAT (`overload` Layer 4 Ports)', 'ip nat inside / ip nat outside'],
        examples: [
          'In `show ip nat translations`, `10.1.1.25:51422` is the Inside Local socket and `198.51.100.5:51422` is the translated Inside Global socket.',
          'Omitting the single keyword `overload` on a one-IP NAT pool lets only ONE internal laptop browse the web while everyone else drops!',
        ],
        nonExamples: [
          'Swapping `ip nat inside` and `ip nat outside` on router interfaces, which breaks translation completely.',
          'Confusing Inside Global (your own public NAT IP) with Outside Global (the remote web server public IP).',
        ],
        misconception: 'Thinking Outside Global changes during standard Inside Source PAT—Outside Local and Outside Global stay identical (the remote server public IP)!',
        dataRows: [
          ['Inside Local', 'Private RFC 1918 host IP (`10.1.1.5`)', 'Assigned on the internal enterprise LAN'],
          ['Inside Global', 'Public ISP-routable IP (`203.0.113.5`)', 'Represents the internal host out on the Internet'],
          ['Outside Local / Global', 'Remote Internet server IP (`93.184.216.34`)', 'Destination server IP seen inside and outside'],
          ['PAT (`overload`)', 'Many-to-one via unique TCP/UDP ports', 'Standard enterprise Internet egress conservation'],
        ],
        retrieval: [
          'Which NAT address term describes your internal laptop RFC 1918 IP *after* it is translated onto the public ISP link?',
          'What happens if an engineer configures `ip nat inside source list 1 pool PUB` without the `overload` keyword?',
        ],
        transfer: 'Verify NAT mismatches rapidly by checking ACL matches, `ip nat inside`/`outside` interface placement, and `show ip nat statistics`.',
        check: {
          prompt: 'In Cisco IOS `show ip nat translations`, which term identifies the public ISP-routable IPv4 address representing an internal LAN workstation on the Internet?',
          choices: [
            'Inside Global',
            'Inside Local RFC 1918 workstation address',
            'Outside Global remote destination server IP',
            'Outside Local translated remote server address',
          ],
          answerIndex: 0,
          rationale: 'Inside Global is the public globally routable IPv4 address assigned by NAT/PAT to represent an Inside Local enterprise host to external networks.',
        },
      },
      {
        heading: 'NTP Stratum Sync, Authoritative/Recursive DNS & DHCP Relay (`ip helper-address`)',
        content: 'Network Time Protocol (UDP `123`) synchronizes clocks across a **Stratum** hierarchy (`0` = atomic/GPS reference clock, `1` = directly attached primary NTP server, `2–15` = downstream clients/peers; `16` = unsynchronized) so Syslog timestamps and PKI certificates validate accurately (`ntp server <ip>`, `ntp master <stratum>`). DNS (UDP `53` queries, TCP `53` zone transfers / large responses) resolves FQDNs to A (IPv4) and AAAA (IPv6) records (`ip name-server`, `ip domain-lookup`). DHCP (UDP `67` server / UDP `68` client) executes the **DORA** four-step exchange (**Discover** broadcast -> **Offer** -> **Request** broadcast -> **Ack**). Because routers drop Layer 2 broadcasts (`255.255.255.255`), configuring `ip helper-address <dhcp-server-ip>` on the **router LAN gateway interface facing the clients** converts client DHCP broadcasts into routed unicasts toward a centralized DHCP server.',
        keyTerms: ['NTP Stratum 0-15 (16 Unsynced)', 'DHCP DORA (UDP 68 -> UDP 67)', 'ip helper-address Placement', 'DNS A / AAAA / CNAME / PTR'],
        examples: [
          'Placing `ip helper-address 10.100.1.50` under `interface Gi0/0.20` relays VLAN 20 client DHCP Discover broadcasts directly to `10.100.1.50`.',
          'An IOS router synced to a Stratum 2 campus server advertises itself at Stratum `3` (`2 + 1`) to downstream switches.',
        ],
        nonExamples: [
          'Configuring `ip helper-address` on the WAN interface facing the DHCP server instead of the LAN gateway interface where broadcasts arrive!',
          'Forgetting `ip dhcp excluded-address 10.1.1.1 10.1.1.10` before creating an IOS DHCP pool, causing duplicate-IP conflicts on the gateway!',
        ],
        misconception: 'Believing Stratum 0 is configured on an IOS router—Stratum 0 is a physical atomic/GPS hardware clock, never an IP network host!',
        dataRows: [
          ['NTP (UDP 123)', 'Stratum 1 (best network server) to 15; 16 = unsynced', 'Aligns Syslog correlation and TLS cert validity'],
          ['DHCP DORA (UDP 67/68)', 'Discover (bcast) -> Offer -> Request (bcast) -> Ack', 'Assigns IP, mask, default-router, dns-server, lease'],
          ['`ip helper-address`', 'Applied on client-facing router LAN interface', 'Wraps local UDP broadcasts into unicast to DHCP server'],
        ],
        retrieval: [
          'On which specific router interface must `ip helper-address <ip>` be configured to relay remote VLAN DHCP requests?',
          'What Stratum number does an IOS switch adopt after synchronizing with a Stratum 2 NTP server?',
        ],
        transfer: 'Verify `show ntp associations` and `show ntp status` (`Clock is synchronized, stratum X`) before auditing multi-router Syslog timelines.',
        check: {
          prompt: 'Workstations on VLAN 30 (`Gi0/0.30`) must obtain IPv4 leases from a centralized DHCP server at `10.99.0.10` reachable out WAN `Gi0/1`. Where is `ip helper-address 10.99.0.10` configured?',
          choices: [
            'Under subinterface Gi0/0.30 facing the VLAN 30 clients',
            'Under WAN interface Gi0/1 facing the remote DHCP server',
            'Inside global OSPF router configuration mode on Area 0',
            'On the Layer 2 access switch VLAN 30 database entry',
          ],
          answerIndex: 0,
          rationale: '`ip helper-address` must sit directly on the ingress router interface or subinterface (`Gi0/0.30`) that receives the clients Layer 2 DHCP Discover broadcasts so it can relay them as unicasts.',
        },
      },
      {
        heading: 'SNMPv2c/v3, Syslog Severity Levels (0–7) & QoS DSCP Per-Hop Behaviors',
        content: 'SNMP monitors managed devices via NMS polling (`UDP 161` Get/Set) and unsolicited agent Traps/Informs (`UDP 162`) against MIB OIDs: **SNMPv3** (`authPriv`) adds HMAC authentication and AES encryption over plaintext community-string v2c. **Syslog** (`UDP 514`) logs events across 8 severities **`0`–`7`** (**E**very **A**wesome **C**isco **E**ngineer **W**ill **N**eed **I**ce-cream **D**aily: `0` Emergencies, `1` Alerts, `2` Critical, `3` Errors, `4` Warnings, `5` Notifications, `6` Informational, `7` Debugging—setting `logging trap 4` sends levels `0` through `4`!). **QoS** combats congestion, delay (`<= 150 ms` one-way voice), jitter (`<= 30 ms`), and loss (`<= 1%`): classify & mark at the **trust boundary** (Layer 2 802.1p **CoS** 3-bit `0–7`, Voice=`5`; Layer 3 IPv4/IPv6 **DSCP** 6-bit: **EF `46`** expedited voice via strict-priority **LLQ** policing so voice cannot starve data, **AF11–AF43** assured classes with drop precedence, **CS0/DF `0`** best effort) plus **CBWFQ** bandwidth guarantees, **WRED** tail-drop avoidance, and **Shaping** (buffers excess) vs **Policing** (drops/remarks excess).',
        keyTerms: ['SNMPv3 authPriv (UDP 161/162)', 'Syslog Severity 0-7 (`logging trap`)', 'QoS DSCP EF (46) + LLQ Strict Priority', 'Traffic Shaping (Buffers) vs Policing (Drops)'],
        examples: [
          'Configuring `logging trap warnings` (`4`) exports Emergencies (`0`), Alerts (`1`), Critical (`2`), Errors (`3`), and Warnings (`4`), suppressing `5–7`.',
          'Marking RTP VoIP payloads with DSCP `EF` (`46`) / CoS `5` and queuing via LLQ guarantees `< 150 ms` latency and `< 30 ms` jitter.',
        ],
        nonExamples: [
          'Thinking Syslog level `7` (Debugging) is more urgent than level `0` (Emergencies)—LOWER numbers indicate HIGHER severity!',
          'Using Traffic Policing instead of Shaping on an outbound enterprise router WAN edge when you want to buffer bursts smoothly without TCP drops.',
        ],
        misconception: 'Assuming unlimited strict-priority queuing cannot hurt data traffic—Cisco **LLQ** enforces a built-in priority policer specifically so misbehaving voice traffic never starves other queues!',
        dataRows: [
          ['Syslog 0–3', '0=Emergencies, 1=Alerts, 2=Critical, 3=Errors', 'High-urgency hardware, routing, and link failures'],
          ['Syslog 4–7', '4=Warnings, 5=Notifications, 6=Info, 7=Debug', '`logging trap N` forwards levels `0` through `N`'],
          ['DSCP EF (Decimal 46)', 'CoS 5 -> Low Latency Queuing (LLQ)', 'Real-time interactive VoIP audio packets'],
          ['Shaping vs Policing', 'Shaping queues/delays; Policing drops/re-marks', 'Shape outbound to ISP CIR; Police inbound at ISP'],
        ],
        retrieval: [
          'Which exact Syslog severity numbers are forwarded when `logging trap 4` is configured?',
          'Which DSCP marking and queuing mechanism protect real-time VoIP RTP streams on Cisco routers?',
        ],
        transfer: 'Trust CoS/DSCP markings strictly at Cisco IP phones or access switches (the QoS trust boundary), never on untrusted user laptops.',
        check: {
          prompt: 'A network administrator configures `logging trap 4` on a Cisco router exporting to a Syslog collector. Which severity messages are transmitted?',
          choices: [
            'Levels 0 through 4 (Emergencies to Warnings)',
            'Strictly level 4 Warning messages without higher-priority alerts',
            'Levels 4 through 7 (Warnings down through verbose Debugging)',
            'Strictly level 7 Debugging trace output from active sessions',
          ],
          answerIndex: 0,
          rationale: 'Cisco IOS Syslog numbers run from `0` (Emergencies, most severe) to `7` (Debugging, least severe), and `logging trap 4` forwards the configured threshold and every higher-priority lower number (`0, 1, 2, 3, 4`).',
        },
      },
      {
        heading: 'Secure Cisco IOS SSH Configuration vs Telnet & TFTP vs FTP File Transfer',
        content: 'Telnet (`TCP 23`) transmits CLI credentials and configs in cleartext and must be disabled in production; **SSH** (`TCP 22`) encrypts VTY management sessions end-to-end. Enabling Cisco IOS SSHv2 requires five steps: (1) non-default `hostname`, (2) `ip domain-name <domain>`, (3) `crypto key generate rsa modulus 2048` (`>= 768` bits required for SSHv2), (4) local user (`username admin secret ...`) or AAA list + `ip ssh version 2`, and (5) under `line vty 0 15`: `login local` and `transport input ssh` (blocks Telnet!). For IOS image/config transfers, **TFTP** (`UDP 69`) is trivial, unauthenticated, and lock-step acknowledged for fast LAN boot recovery, whereas **FTP** (`TCP 21` control, `TCP 20` data; Passive vs Active mode) adds username/password login, directory listing, and reliable TCP windowing (with **SCP/SFTP** over `TCP 22` preferred for encrypted transfers).',
        keyTerms: ['IOS SSHv2 5-Step Prerequisites', '`transport input ssh` on VTY Lines', 'TFTP (UDP 69 Unauthenticated)', 'FTP Control (TCP 21) & Data (TCP 20)'],
        examples: [
          'Running `transport input ssh` under `line vty 0 4` rejects inbound cleartext Telnet connections while permitting encrypted SSH.',
          'Generating a `2048`-bit RSA key (`crypto key generate rsa`) requires `hostname` and `ip domain-name` to build the `host.domain` key label.',
        ],
        nonExamples: [
          'Configuring `transport input all` on VTY lines, which leaves cleartext Telnet (`TCP 23`) exposed to packet sniffers.',
          'Attempting `crypto key generate rsa` on a factory-default switch still named `Switch` with zero domain name.',
        ],
        misconception: 'Thinking `ip ssh version 2` alone blocks Telnet—Telnet stays open on VTY lines unless `transport input ssh` replaces `transport input all`!',
        dataRows: [
          ['SSH (`TCP 22`)', 'Encrypted CLI; needs hostname + domain + RSA key', 'Enforce `ip ssh version 2` + `transport input ssh`'],
          ['Telnet (`TCP 23`)', 'Unencrypted cleartext credentials & commands', 'Vulnerable to sniffing; disable on VTY lines'],
          ['TFTP (`UDP 69`)', 'Connectionless, zero auth, minimal boot footprint', 'Quick isolated lab/LAN config & IOS recovery'],
          ['FTP (`TCP 21 / 20`)', 'Authenticated TCP file transfer (cleartext login)', 'Prefer SCP/SFTP (`TCP 22`) across untrusted links'],
        ],
        retrieval: [
          'Which two global naming commands must exist before `crypto key generate rsa` succeeds on Cisco IOS?',
          'Which VTY line subcommand blocks inbound Telnet while allowing SSH?',
        ],
        transfer: 'Pair `transport input ssh` with an `access-class` VTY standard/extended ACL so only management-subnet Jump Hosts can reach TCP 22.',
        check: {
          prompt: 'After generating RSA keys and creating a local `secret` user, which VTY line subcommand blocks cleartext Telnet while allowing encrypted SSH logins?',
          choices: [
            'transport input ssh',
            'transport output ssh',
            'ip ssh version 2',
            'service password-encryption',
          ],
          answerIndex: 0,
          rationale: '`transport input ssh` under `line vty` restricts inbound VTY remote-management sessions exclusively to SSH (`TCP 22`); `transport output` controls outbound sessions initiated from the router itself.',
        },
      },
    ],
  },
  {
    summary: 'Delivers Defense-in-Depth, AAA TACACS+/RADIUS, standard/extended numbered and named Cisco IOS ACLs with wildcard masks, Layer 2 port-security/DHCP snooping/DAI, IPsec VPNs, and WPA3.',
    objective: 'Implement Cisco IOS traffic filtering, wildcard-mask calculations, Layer 2 LAN protections, VPN cryptography, and wireless security.',
    sections: [
      {
        heading: 'Threat Mitigation, Defense-in-Depth, Password Hardening & AAA (TACACS+ vs RADIUS)',
        content: 'Defense-in-depth layers physical locks, MFA, endpoint posture, segmentation, IPS, and user security-awareness training against phishing/tailgating. On Cisco IOS, `enable secret` stores a strong salted hash (Type 5 MD5 / Type 8 PBKDF2 / Type 9 scrypt), whereas `enable password` + `service password-encryption` applies weak reversible Type 7 Vigenere obfuscation. **AAA** separates **Authentication** (who are you?), **Authorization** (what commands/access may you run?), and **Accounting** (audit trail of actions). Cisco-favored **TACACS+** (`TCP 49`) encrypts the **entire AAA payload** and separates Authentication, Authorization, and Accounting cleanly for granular per-command CLI router/switch admin control; **RADIUS** (`UDP 1812/1813` or legacy `1645/1646`) encrypts **only the password** field and combines Authentication + Authorization for 802.1X Wi-Fi/VPN network user access.',
        keyTerms: ['enable secret (Type 8/9) vs Type 7', 'AAA (Authentication, Authorization, Accounting)', 'TACACS+ (TCP 49 Full Payload Encryption)', 'RADIUS (UDP 1812/1813 User 802.1X)'],
        examples: [
          'Deploying TACACS+ (`TCP 49`) lets a senior engineer run `configure terminal` while restricting a junior NOC operator solely to `show` commands.',
          '`aaa new-model` unlocks fallback lists (`aaa authentication login default group tacacs+ local`) so local credentials work if the AAA server is unreachable.',
        ],
        nonExamples: [
          'Relying on `service password-encryption` (Type 7) alone for sensitive admin passwords instead of `username ... algorithm-type scrypt secret`.',
          'Using RADIUS when per-command Cisco IOS CLI authorization auditing is required.',
        ],
        misconception: 'Thinking RADIUS encrypts the entire packet—RADIUS encrypts ONLY the password attribute over UDP, whereas TACACS+ encrypts the whole packet over TCP 49!',
        dataRows: [
          ['TACACS+ (`TCP 49`)', 'Encrypts entire packet; separates AuthN & AuthZ', 'Device CLI administration & per-command control'],
          ['RADIUS (`UDP 1812/1813`)', 'Encrypts password only; merges AuthN + AuthZ', '802.1X wireless/wired & VPN user access'],
          ['Type 8 / Type 9 Secret', 'PBKDF2 SHA-256 / scrypt strong one-way hashes', 'Recommended IOS `secret` storage'],
          ['Type 7 Password', 'Weak reversible Vigenere obfuscation', 'Prevents casual shoulder-surfing ONLY'],
        ],
        retrieval: [
          'How do TACACS+ and RADIUS differ in transport protocol, packet encryption scope, and AAA separation?',
          'Why must a `local` fallback follow `group tacacs+` in `aaa authentication login`?',
        ],
        transfer: 'Select TACACS+ whenever an item specifies device CLI command authorization, and select RADIUS whenever an item specifies 802.1X network/WLAN user access.',
        check: {
          prompt: 'Which AAA protocol uses TCP port 49, encrypts the entire AAA packet body, and authorizes individual Cisco IOS CLI commands?',
          choices: [
            'TACACS+',
            'RADIUS running over UDP ports 1812 and 1813',
            'Kerberos ticket-granting UDP port 88',
            'LDAP directory bind over TCP port 389',
          ],
          answerIndex: 0,
          rationale: 'TACACS+ operates over TCP port 49, encrypts the entire AAA payload, and decouples authentication from per-command CLI authorization—making it ideal for router/switch device administration.',
        },
      },
      {
        heading: 'Standard & Extended IOS ACLs, Optimal Placement & Wildcard Mask Math',
        content: 'Cisco IOS Access Control Lists evaluate ACEs sequentially top-to-bottom (first match wins) and end with an unseen **`deny ip any any` implicit deny** (an ACL needs at least one `permit` or it drops all traffic!). **Wildcard masks** invert subnet masks (`255.255.255.255 - mask`): `0` = bit MUST match, `1` = don\'t-care (`0.0.0.0` = `host` exact IP; `255.255.255.255` = `any`; `/26` `.192` -> wildcard `0.0.0.63`). **Standard ACLs** (`1–99`, `1300–1999`, or `ip access-list standard`) match **source IPv4 ONLY** -> place as close to the **DESTINATION** as possible so legitimate traffic to other subnets isn\'t blocked early! **Extended ACLs** (`100–199`, `2000–2699`, or `ip access-list extended`) match protocol (`ip/tcp/udp/icmp`), source IP/port, and destination IP/port (`eq 80`, `eq 443`) -> place as close to the **SOURCE** as possible to drop unwanted traffic immediately! Apply on interfaces via `ip access-group <id|name> in|out` (VTY lines use `access-class`).',
        keyTerms: ['Wildcard Mask = 255.255.255.255 - Mask', 'Standard ACL (1-99) Near Destination', 'Extended ACL (100-199) Near Source', 'ip access-group vs VTY access-class'],
        examples: [
          'Subnet `/27` (`255.255.255.224`) yields wildcard `0.0.0.31`, matching a contiguous 32-address block such as `10.5.5.0`–`10.5.5.31`.',
          'Named ACLs (`ip access-list extended WEB_FILTER`) allow inserting or deleting specific sequence numbers (e.g., `no 20`, `15 permit ...`) without deleting the whole ACL!',
        ],
        nonExamples: [
          'Placing a Standard ACL close to the source, which accidentally blocks that source subnet from reaching ALL destinations across the enterprise!',
          'Applying an ACL to a physical router interface with `access-class` instead of `ip access-group`.',
        ],
        misconception: 'Forgetting that router self-generated control traffic leaving the router locally is NOT filtered by an outbound interface ACL, whereas transit user packets ARE filtered.',
        dataRows: [
          ['Standard ACL (`1–99`)', 'Matches Source IP ONLY', 'Place closest to DESTINATION'],
          ['Extended ACL (`100–199`)', 'Matches L3/L4 Proto + Src/Dst IP & Port', 'Place closest to SOURCE'],
          ['Wildcard `host 10.1.1.5`', 'Equivalent to `10.1.1.5 0.0.0.0`', 'Every single bit of all 32 bits must match'],
          ['Wildcard `/28` (`.240`)', '`255 - 240 = 15` -> `0.0.0.15`', 'Matches exact 16-address `/28` block'],
        ],
        retrieval: [
          'What exact Cisco wildcard mask corresponds to a `/26` (`255.255.255.192`) subnet?',
          'Where in a multi-router topology should Standard vs Extended ACLs be placed, and why?',
        ],
        transfer: 'Check top-down rule order carefully: placing `deny ip 10.1.0.0 0.0.255.255 any` at line 10 shadows and breaks `permit tcp host 10.1.1.5 any eq 443` at line 20!',
        check: {
          prompt: 'Which Cisco IOS wildcard mask matches exclusively the 64 addresses inside the `192.168.10.64/26` (`255.255.255.192`) subnet?',
          choices: [
            '0.0.0.63',
            '0.0.0.192 matching the dotted mask',
            '0.0.0.31 matching a /27 block',
            '255.255.255.63 inverted network octets',
          ],
          answerIndex: 0,
          rationale: 'Subtracting the `/26` subnet mask from all 255s (`255.255.255.255 - 255.255.255.192`) produces `0.0.0.63`, matching `192.168.10.64` through `192.168.10.127`.',
        },
      },
      {
        heading: 'Layer 2 LAN Mitigations: Port Security, DHCP Snooping & Dynamic ARP Inspection',
        content: 'Layer 2 switches defend access networks against MAC flooding, rogue DHCP servers, and ARP poisoning: (1) **Port Security** (`switchport mode access` + `switchport port-security`) caps learned MACs (`maximum 1` default, static or `mac-address sticky`) with three violation modes: **`Shutdown`** (default: err-disables port, logs SNMP/Syslog, increments violation counter), **`Restrict`** (keeps port UP, drops rogue frames, logs + increments counter), and **`Protect`** (keeps port UP, drops rogue frames **silently** with zero log or counter increment). (2) **DHCP Snooping** (`ip dhcp snooping`) marks uplinks toward legitimate DHCP servers **`ip dhcp snooping trust`** and leaves access ports **untrusted** (default: drops rogue DHCP Offer/Ack replies!), building the **DHCP Snooping Binding Table** (MAC + IP + VLAN + Port). (3) **Dynamic ARP Inspection (DAI)** (`ip arp inspection vlan <id>`) validates ARP packets on untrusted access ports directly against that DHCP Snooping Binding Table (plus static ARP ACLs for static-IP servers) to stop man-in-the-middle ARP spoofing.',
        keyTerms: ['Shutdown vs Restrict vs Protect', 'mac-address sticky', 'DHCP Snooping Trusted Uplink', 'Dynamic ARP Inspection (DAI) Binding Check'],
        examples: [
          'Leaving all switch ports untrusted under DHCP Snooping drops legitimate DHCP Offers coming down the trunk until `ip dhcp snooping trust` is added on the uplink!',
          'Choosing `switchport port-security violation restrict` drops unauthorized MAC frames and sends Syslog alerts without shutting down a shared IP-phone+PC port.',
        ],
        nonExamples: [
          'Attempting to enable `switchport port-security` on a `dynamic auto` port before hardcoding `switchport mode access`!',
          'Enabling Dynamic ARP Inspection on a VLAN without DHCP Snooping (or ARP ACLs), which drops all dynamic client ARP traffic!',
        ],
        misconception: 'Confusing `Protect` and `Restrict`—both keep the port UP and drop bad frames, but ONLY `Restrict` increments the violation counter and generates Syslog/SNMP alerts!',
        dataRows: [
          ['Shutdown (Default)', 'Port goes `err-disabled`; logs + increments counter', 'Strongest containment; recover via `shut`/`no shut`'],
          ['Restrict', 'Port stays UP; drops bad MACs; logs + increments counter', 'Alerts SOC while keeping authorized host online'],
          ['Protect', 'Port stays UP; drops bad MACs SILENTLY (0 logs/count)', 'Avoids CPU/log floods on noisy ports'],
          ['Snooping + DAI', 'Trust uplinks ONLY; untrust user access ports', 'Snooping builds DB -> DAI validates ARP replies'],
        ],
        retrieval: [
          'How do Port Security `Protect`, `Restrict`, and `Shutdown` violation modes differ in port state and logging?',
          'Which interfaces are configured as `trusted` vs `untrusted` for DHCP Snooping and Dynamic ARP Inspection?',
        ],
        transfer: 'Add `ip arp inspection limit rate` on untrusted ports alongside `ip dhcp snooping limit rate` to prevent ARP/DHCP starvation DoS.',
        check: {
          prompt: 'Which Cisco IOS Port Security violation mode keeps the interface operational, drops frames from unauthorized MACs, AND increments the violation counter with a Syslog alert?',
          choices: [
            'Restrict',
            'Shutdown default err-disabled mode',
            'Protect silent frame-drop mode',
            'Sticky dynamic NVRAM learning mode',
          ],
          answerIndex: 0,
          rationale: '`Restrict` keeps the switchport up for legitimate MACs while dropping unauthorized MAC frames, incrementing the violation counter, and generating Syslog/SNMP notifications (`Protect` drops silently; `Shutdown` err-disables the port).',
        },
      },
      {
        heading: 'Site-to-Site & Remote-Access IPsec VPNs and Wireless Security (WPA2 / WPA3 / 802.1X)',
        content: '**Site-to-Site IPsec VPNs** build permanent router/firewall-to-firewall encrypted tunnels over public Internet links (transparent to LAN hosts) using IKE Phase 1 (`UDP 500` / `UDP 4500` NAT-T ISAKMP/IKEv2 control channel via Diffie-Hellman + PSK/certificates) and IKE Phase 2 **ESP** (`IP protocol 50`, AES-GCM confidentiality + SHA integrity + anti-replay). **Remote-Access VPNs** connect individual roaming laptops via Cisco Secure Client (AnyConnect) using **TLS/SSL (`TCP 443`)** or IPsec IKEv2. In 802.11 wireless security: legacy WEP and TKIP are deprecated; **WPA2** introduced **AES-CCMP**; **WPA3-Personal** replaces vulnerable 4-way PSK handshakes with **SAE (Simultaneous Authentication of Equals)** to defeat offline dictionary attacks and provide forward secrecy, plus **Protected Management Frames (802.11w PMF)** mandatory against deauthentication spoofing. **Enterprise** mode (**WPA2/WPA3-Enterprise**) replaces shared passphrases with per-user **802.1X / EAP** authenticated against a central **RADIUS** server.',
        keyTerms: ['Site-to-Site IPsec (IKE + ESP Proto 50)', 'Remote-Access SSL/TLS VPN (TCP 443)', 'WPA3-Personal SAE (Offline-Attack Resistant)', 'WPA2/WPA3-Enterprise (802.1X + RADIUS)'],
        examples: [
          'WPA3-Personal SAE prevents an attacker who captures Wi-Fi handshake frames from running offline GPU dictionary cracking against the passphrase.',
          'WPA3-Enterprise with 802.1X/EAP-TLS revokes a departing employee certificate centrally in RADIUS without changing Wi-Fi passwords on 500 laptops.',
        ],
        nonExamples: [
          'Deploying WPA2-PSK in a 1,000-employee enterprise where one leaked shared password forces reconfiguring every device.',
          'Using IPsec AH (Authentication Header, IP 51) when payload encryption is required—only ESP (IP 50) encrypts traffic!',
        ],
        misconception: 'Thinking Site-to-Site IPsec VPNs require VPN client software on every office desktop—the edge routers/firewalls encrypt traffic transparently!',
        dataRows: [
          ['Site-to-Site IPsec VPN', 'Gateway-to-gateway IKE + ESP (UDP 500/4500, IP 50)', 'Permanent encrypted branch-to-HQ WAN overlay'],
          ['Remote-Access TLS VPN', 'Client agent (AnyConnect) over HTTPS TCP 443', 'Roaming teleworkers traversing hotel/home NAT'],
          ['WPA3-Personal (SAE)', 'Simultaneous Auth of Equals + mandatory 802.11w PMF', 'Blocks offline PSK cracking & deauth spoofing'],
          ['WPA3-Enterprise', '802.1X + EAP + RADIUS server + 192-bit CNSA option', 'Individual user/cert credentials on corporate WLANs'],
        ],
        retrieval: [
          'Which cryptographic handshake replaces the WPA2 4-way PSK exchange inside WPA3-Personal?',
          'What authentication framework and backend server power WPA2/WPA3-Enterprise WLANs?',
        ],
        transfer: 'Verify UDP `500`, UDP `4500` (NAT-T), and IP protocol `50` (ESP) are permitted on edge ACLs whenever troubleshooting a stuck Site-to-Site IPsec tunnel.',
        check: {
          prompt: 'Which wireless security enhancement in WPA3-Personal replaces the legacy WPA2 Pre-Shared Key 4-way handshake to defeat offline dictionary attacks?',
          choices: [
            'Simultaneous Authentication of Equals (SAE)',
            'Temporal Key Integrity Protocol (TKIP) packet-key mixing',
            'TACACS+ TCP port 49 centralized CLI command encryption',
            'Wired Equivalent Privacy (WEP) shared 40-bit RC4 stream',
          ],
          answerIndex: 0,
          rationale: 'WPA3-Personal introduces Simultaneous Authentication of Equals (SAE, Dragonfly key exchange), providing forward secrecy and neutralizing offline dictionary attacks against captured handshakes.',
        },
      },
    ],
  },
  {
    summary: 'Synthesizes controller-based SDN planes, Cisco Catalyst Center & SD-Access fabrics, REST HTTP CRUD/JSON payloads, Ansible/Terraform/Puppet/Chef IaC, and CCNA v1.1 AI/ML network operations.',
    objective: 'Compare SDN architectures, parse JSON and REST API calls, and select agentless/declarative network automation and AI/ML assurance tools.',
    sections: [
      {
        heading: 'Distributed vs Controller-Based SDN Planes & Northbound/Southbound APIs',
        content: 'Traditional routers and switches house three logical planes inside every box: **Data Plane** (hardware ASICs/TCAM forwarding frames/packets at line rate), **Control Plane** (CPU running OSPF/STP/ARP to build tables), and **Management Plane** (SSH/SNMP/Syslog/NETCONF admin access). **Software-Defined Networking (SDN)** centralizes the Control Plane into an SDN Controller while switches retain fast local Data Planes. **Southbound APIs (SBIs)** connect the controller downward to network switches/routers (OpenFlow, NETCONF, RESTCONF, Cisco OpFlex), whereas **Northbound APIs (NBIs)** expose intent/orchestration upward to business apps and Python scripts using **RESTful HTTPS JSON APIs**.',
        keyTerms: ['Data Plane (ASIC/CEF) vs Control Plane (CPU)', 'Management Plane (SSH/SNMP/NETCONF)', 'Southbound APIs (NETCONF/OpenFlow/OpFlex)', 'Northbound APIs (REST HTTPS/JSON)'],
        examples: [
          'CEF/ASIC MAC and FIB lookups execute entirely inside the hardware Data Plane, whereas OSPF SPF calculations run in the Control Plane.',
          'A Python script querying Cisco Catalyst Center inventory calls a Northbound REST API, while Catalyst Center pushes device configs via Southbound NETCONF/CLI.',
        ],
        nonExamples: [
          'Calling OpenFlow or NETCONF a Northbound API—they sit between the SDN controller and physical switches (Southbound!).',
          'Thinking SDN routes every single user data packet through the central controller CPU instead of local switch ASICs.',
        ],
        misconception: 'Confusing Southbound APIs (controller -> network devices) with Northbound APIs (applications/engineers -> controller).',
        dataRows: [
          ['Data (Forwarding) Plane', 'ASIC / TCAM / CEF table lookups', 'Forwards transit user frames & packets at wire speed'],
          ['Control Plane', 'OSPF, EIGRP, BGP, Rapid PVST+, ARP', 'Computes topology paths to populate forwarding tables'],
          ['Northbound API (NBI)', 'REST over HTTPS (JSON)', 'Apps/scripts <-> SDN Controller'],
          ['Southbound API (SBI)', 'NETCONF, RESTCONF, OpenFlow, OpFlex, SSH', 'SDN Controller <-> Switches/Routers'],
        ],
        retrieval: [
          'Which network plane executes hardware ASIC forwarding vs OSPF SPF computation?',
          'Which API direction links an external Python automation app to an SDN controller?',
        ],
        transfer: 'Map protocol roles cleanly: SSH/SNMP = Management, OSPF/STP = Control, CEF/MAC forwarding = Data, REST = NBI, NETCONF/OpenFlow = SBI.',
        check: {
          prompt: 'In a controller-based SDN architecture, which interface connects an external Python automation script upward to the SDN controller?',
          choices: [
            'Northbound REST API',
            'Southbound OpenFlow flow-table channel',
            'Hardware ASIC Data Plane TCAM bus',
            'IEEE 802.1Q Layer 2 trunk encapsulation',
          ],
          answerIndex: 0,
          rationale: 'Northbound APIs (almost universally RESTful HTTPS APIs exchanging JSON) expose the SDN controller upward to external orchestration tools, web portals, and Python scripts.',
        },
      },
      {
        heading: 'Cisco Catalyst Center (DNA Center) Assurance & SD-Access Underlay/Overlay',
        content: '**Cisco Catalyst Center** (formerly Cisco DNA Center) delivers **Intent-Based Networking (IBN)** through Translation (capturing business policy intent), Activation (pushing validated configs across switches/routers/WLCs), and **Assurance** (streaming telemetry + AI analytics scoring network/client health and guided root-cause remediation). In **Cisco SD-Access** campus fabrics: the **Underlay** is the physical routed Layer 3 IP transport network (typically IS-IS or OSPF) providing IP reachability between switches. Over that underlay, the **Overlay** builds virtualized campus networks using **LISP** (Control Plane tracking endpoint IP-to-RLOC location for seamless Layer 2/3 mobility), **VXLAN** (Data Plane UDP encapsulation carrying virtual networks), and **Cisco TrustSec SGTs** (Scalable Group Tags inside VXLAN headers enforcing identity-based microsegmentation independent of IP subnets!).',
        keyTerms: ['Intent-Based Networking (Translation/Activation/Assurance)', 'Underlay (Physical L3 IS-IS/OSPF)', 'Overlay (LISP Control + VXLAN Data + SGT Policy)', 'Cisco Catalyst Center Assurance'],
        examples: [
          'Plug-and-Play (PnP) onboarding in Catalyst Center provisions a brand-new factory Catalyst switch automatically once it obtains DHCP and reaches the controller.',
          'Scalable Group Tags (SGTs) enforce "IoT Cameras cannot talk to Finance Servers" inside the VXLAN header without rewriting complex IP subnet ACLs.',
        ],
        nonExamples: [
          'Confusing Cisco Catalyst Center (enterprise campus LAN/WLAN controller) with Cisco Catalyst SD-WAN Manager (vManage WAN edge controller).',
          'Describing VXLAN as the SD-Access control-plane routing protocol (LISP is Control Plane; VXLAN is Data Plane encapsulation!).',
        ],
        misconception: 'Mixing up the three SD-Access fabric pillars: **LISP** = Control Plane, **VXLAN** = Data Plane, **TrustSec SGT** = Policy Plane!',
        dataRows: [
          ['IBN Closed Loop', 'Translation -> Activation -> Assurance', 'Continuous intent verification via telemetry'],
          ['SD-Access Underlay', 'Physical L3 routed switches (IS-IS / OSPF)', 'Provides pure IP reachability across fabric nodes'],
          ['SD-Access Overlay', 'LISP (Control) + VXLAN (Data) + SGT (Policy)', 'Decouples endpoint IP/policy from physical ports'],
        ],
        retrieval: [
          'Which three technologies supply the Control Plane, Data Plane, and Policy Plane inside a Cisco SD-Access fabric overlay?',
          'How does the SD-Access Underlay differ from the Overlay?',
        ],
        transfer: 'Associate LISP -> endpoint location lookup, VXLAN -> packet tunnel header, and SGT -> group security policy on every SD-Access stem.',
        check: {
          prompt: 'Within a Cisco SD-Access campus fabric overlay, which protocol provides the Data Plane tunnel encapsulation that carries Scalable Group Tags (SGTs)?',
          choices: [
            'VXLAN',
            'LISP endpoint-ID location database',
            'Rapid PVST+ Layer 2 loop blocker',
            'PAgP proprietary port bundling',
          ],
          answerIndex: 0,
          rationale: 'Cisco SD-Access uses VXLAN for Data Plane packet encapsulation (carrying both virtual network IDs and TrustSec SGTs), while LISP serves as the Control Plane tracking endpoint locations.',
        },
      },
      {
        heading: 'REST-Based APIs (HTTP CRUD Verbs, Status Codes, Auth) & JSON Data Parsing',
        content: '**REST** (Representational State Transfer) APIs are stateless client-server interfaces over HTTPS using URI endpoints, headers (`Content-Type: application/json`, `Authorization: Bearer <token>` or `X-Auth-Token`), HTTP **CRUD** verbs (**`POST`**=Create, **`GET`**=Read, **`PUT`/`PATCH`**=Update/Replace, **`DELETE`**=Delete), and HTTP status codes (`200 OK`, `201 Created`, `204 No Content`, `400 Bad Request`, `401 Unauthorized` [missing/invalid credentials], `403 Forbidden` [valid auth but insufficient privilege], `404 Not Found`, `429 Too Many Requests` rate limit, `500/503` Server Error). **JSON** (JavaScript Object Notation) formats structured data cleanly using **`{ "key": value }` objects** (double-quoted string keys, colon separators, comma-separated pairs—NO trailing commas!) and **`[ ... ]` ordered arrays** holding strings, numbers, booleans (`true`/`false` lowercase), `null`, or nested objects/arrays.',
        keyTerms: ['CRUD -> POST / GET / PUT-PATCH / DELETE', 'HTTP 2xx / 401 vs 403 / 404 / 429 / 5xx', 'JSON Object `{}` vs Array `[]` Syntax', 'Stateless Bearer / Token Authentication'],
        examples: [
          'Valid JSON: `{"hostname": "R1", "ospfArea": 0, "up": true, "vlans": [10, 20, 30]}` (double quotes on keys, lowercase `true`, array `[]`).',
          'Receiving HTTP `401 Unauthorized` indicates an expired or missing API token, whereas `403 Forbidden` indicates valid login lacking admin RBAC rights.',
        ],
        nonExamples: [
          'Single-quoted keys `{\'vlan\': 10}`, capitalized Python `True`/`None`, or unquoted keys `{vlan: 10}`, all of which fail strict RFC 8259 JSON parsing!',
          'Using HTTP `GET` with a body to delete a firewall rule instead of `DELETE`.',
        ],
        misconception: 'Swapping `401 Unauthorized` (authentication failed—who are you?) with `403 Forbidden` (authorization failed—you aren\'t allowed!).',
        dataRows: [
          ['GET / POST', 'Read resource / Create new resource', '`200 OK` (GET) / `201 Created` (POST)'],
          ['PUT / PATCH / DELETE', 'Replace full / Modify partial / Remove', 'Idempotent updates (PUT/DELETE)'],
          ['401 vs 403 vs 429', '401=Bad AuthN, 403=Denied AuthZ, 429=Rate Limit', 'Client-side 4xx HTTP error family'],
          ['Strict JSON Rules', 'Double-quoted `"keys"`, `true`/`false`/`null`, `{}`/`[]`', 'Zero single quotes, comments, or trailing commas'],
        ],
        retrieval: [
          'Which HTTP status code distinguishes missing/expired API authentication from insufficient RBAC permissions?',
          'Which syntax rules make `{\'router\': True}` invalid JSON?',
        ],
        transfer: 'Validate JSON brackets (`{}` objects vs `[]` zero-indexed arrays), double quotes, and comma placement systematically on every CCNA payload question.',
        check: {
          prompt: 'A script calls a Cisco Catalyst Center REST endpoint with a valid Bearer token belonging to a read-only auditor and attempts a `DELETE` request, receiving an HTTP error. Which status code indicates insufficient permissions?',
          choices: [
            '403 Forbidden',
            '401 Unauthorized missing token',
            '201 Created resource accepted',
            '503 Service Unavailable backend down',
          ],
          answerIndex: 0,
          rationale: 'HTTP `403 Forbidden` means the server authenticated the caller token (`AuthN` passed) but the caller role lacks authorization (`AuthZ`) to perform `DELETE`; `401` signals unauthenticated/expired credentials.',
        },
      },
      {
        heading: 'Ansible, Terraform, Puppet & Chef IaC Tools and AI/ML Operations (CCNA v1.1)',
        content: 'Infrastructure as Code (IaC) eliminates manual CLI configuration drift: **Ansible** is **agentless** (pushes **YAML** Playbooks over **SSH / NETCONF** from a control node using an inventory file—ideal for Cisco IOS switches/routers that cannot host agents!). **Terraform** (added in CCNA 200-301 **v1.1**) is **agentless** and **declarative** (uses **HCL** HashiCorp Configuration Language + `terraform.tfstate` state files to provision cloud/on-prem infrastructure via provider APIs). **Puppet** (Ruby DSL Manifests, TCP `8140`) and **Chef** (Ruby Recipes/Cookbooks) typically use **agent-based pull** models where device agents poll a central Master/Server for desired state. CCNA **v1.1** also introduces **Generative vs Predictive AI/ML** in network operations: **Predictive AI/ML** analyzes historical streaming telemetry in Catalyst Center to forecast Wi-Fi congestion, optic degradation, and dynamic baselines, while **Generative AI** assistants synthesize natural-language troubleshooting summaries and validated configuration templates.',
        keyTerms: ['Ansible (Agentless Push, YAML over SSH)', 'Terraform (Declarative HCL + State File, v1.1)', 'Puppet & Chef (Agent-Based Pull Models)', 'Predictive vs Generative AI in NetOps (v1.1)'],
        examples: [
          'Choosing Ansible lets a network team push VLAN and NTP standards to 200 legacy IOS switches over SSH (`TCP 22`) with zero software installed on the switches.',
          'Predictive AI in Cisco Catalyst Center compares real-time RF noise against learned site baselines to flag degrading Wi-Fi before users open tickets.',
        ],
        nonExamples: [
          'Describing Ansible as an agent-based pull tool written in Ruby (that describes Puppet/Chef!).',
          'Pasting sensitive production private keys or customer PII into unvetted public Generative AI chat prompts.',
        ],
        misconception: 'Confusing **imperative/procedural** step-by-step scripts with **declarative** IaC (like Terraform HCL), which declares the desired end-state and computes the execution diff against `tfstate`.',
        dataRows: [
          ['Ansible', 'Agentless PUSH over SSH/NETCONF; YAML Playbooks', 'Zero agent needed on Cisco IOS-XE switches/routers'],
          ['Terraform (v1.1)', 'Agentless Declarative HCL + State file (`tfstate`)', 'Multi-cloud & network API provisioning'],
          ['Puppet / Chef', 'Agent-based PULL from Master/Server; Ruby DSL', 'Continuous host/switch drift enforcement'],
          ['Predictive vs Gen AI (v1.1)', 'Predictive=telemetry anomaly forecast; GenAI=NLU/config assist', 'Reduces MTTR via Cisco AI Network Analytics'],
        ],
        retrieval: [
          'How does Ansible differ from Puppet and Chef in agent architecture, direction (push vs pull), and file format?',
          'How do Predictive AI and Generative AI differ inside CCNA v1.1 network operations?',
        ],
        transfer: 'Match YAML + Playbook + Agentless SSH -> Ansible; HCL + State File + Plan/Apply -> Terraform; Manifest + Agent Pull -> Puppet; Recipe/Cookbook -> Chef.',
        check: {
          prompt: 'Which configuration-management tool is agentless, formats Playbooks in YAML, and pushes tasks to Cisco IOS routers over SSH?',
          choices: [
            'Ansible',
            'Puppet running TCP 8140 agent pull manifests',
            'Chef executing Ruby recipes via local client',
            'SNMPv2c polling read-only OID counters',
          ],
          answerIndex: 0,
          rationale: 'Ansible is agentless, defines automation playbooks in human-readable YAML, and pushes configuration tasks from a control node over standard SSH or NETCONF without installing agents on routers.',
        },
      },
    ],
  },
];

function buildCcnaDiagrams(chapters) {
  const specs = [
    {
      id: 'ccna-diag-01',
      title: 'Spine-Leaf Data Center vs 3-Tier Campus & IPv6 EUI-64 Flow',
      caption: 'Compares Spine-Leaf equal-hop east-west switching against 3-Tier Access/Distribution/Core and shows 48-bit MAC to 64-bit EUI-64 conversion.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 220" role="img" aria-label="Spine-Leaf fabric and IPv6 EUI-64 conversion"><rect width="640" height="220" rx="12" fill="#f8fafc"/><rect x="20" y="20" width="280" height="180" rx="8" fill="#e0f2fe" stroke="#0284c7"/><text x="35" y="45" font-family="sans-serif" font-size="13" font-weight="bold" fill="#0f172a">Spine-Leaf Fabric (Clos)</text><text x="35" y="75" font-family="sans-serif" font-size="12" fill="#1e293b">Spines: S1   S2 (Zero Spine-Spine links)</text><text x="35" y="105" font-family="sans-serif" font-size="12" fill="#1e293b">Leaves: L1   L2   L3 (Every Leaf -&gt; Every Spine)</text><text x="35" y="135" font-family="sans-serif" font-size="12" fill="#0369a1">Result: Deterministic 2-hop East-West latency</text><rect x="325" y="20" width="295" height="180" rx="8" fill="#eef2ff" stroke="#4f46e5"/><text x="340" y="45" font-family="sans-serif" font-size="13" font-weight="bold" fill="#0f172a">IPv6 Modified EUI-64</text><text x="340" y="75" font-family="sans-serif" font-size="12" fill="#1e293b">1. Split 48-bit MAC: 00:1A:2B | 3C:4D:5E</text><text x="340" y="105" font-family="sans-serif" font-size="12" fill="#1e293b">2. Insert FFFE middle: 001a:2bff:fe3c:4d5e</text><text x="340" y="135" font-family="sans-serif" font-size="12" fill="#4338ca">3. Flip 7th U/L bit: 021a:2bff:fe3c:4d5e</text></svg>',
      textEquivalent: [
        '1. Spine-Leaf Data Center Topology: Every Leaf switch connects to every Spine switch; zero Spine-to-Spine or Leaf-to-Leaf links exist, guaranteeing deterministic two-hop east-west server latency.',
        '2. Three-Tier Campus Topology: Access switches aggregate end users/PoE -> Distribution switches enforce L3 routing/ACLs -> Core switches deliver high-speed backbone transport.',
        '3. IPv6 Modified EUI-64: Split the 48-bit MAC in half, insert hex FFFE in the center, and invert the 7th universal/local bit (e.g., 00:1A:2B:3C:4D:5E becomes 021a:2bff:fe3c:4d5e).',
      ],
    },
    {
      id: 'ccna-diag-02',
      title: 'EtherChannel Negotiation Matrix & Rapid PVST+ Root Election',
      caption: 'Maps valid LACP/PAgP/Static EtherChannel mode pairs alongside IEEE 802.1w Rapid PVST+ Bridge ID and path cost rules.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 220" role="img" aria-label="EtherChannel modes and Rapid PVST+ root election"><rect width="640" height="220" rx="12" fill="#f8fafc"/><rect x="20" y="20" width="290" height="180" rx="8" fill="#ecfdf5" stroke="#059669"/><text x="35" y="45" font-family="sans-serif" font-size="13" font-weight="bold" fill="#064e3b">EtherChannel Matrix</text><text x="35" y="75" font-family="sans-serif" font-size="12" fill="#065f46">LACP (802.3ad): Active+Active or Active+Passive</text><text x="35" y="105" font-family="sans-serif" font-size="12" fill="#065f46">PAgP (Cisco): Desirable+Desirable or +Auto</text><text x="35" y="135" font-family="sans-serif" font-size="12" fill="#991b1b">FAIL: Passive+Passive, Auto+Auto, On+Active</text><rect x="330" y="20" width="290" height="180" rx="8" fill="#fefce8" stroke="#ca8a04"/><text x="345" y="45" font-family="sans-serif" font-size="13" font-weight="bold" fill="#713f12">Rapid PVST+ (802.1w)</text><text x="345" y="75" font-family="sans-serif" font-size="12" fill="#713f12">Lowest BID wins Root: Priority (32768+VLAN) + MAC</text><text x="345" y="105" font-family="sans-serif" font-size="12" fill="#713f12">Costs: 10M=100, 100M=19, 1G=4, 10G=2</text><text x="345" y="135" font-family="sans-serif" font-size="12" fill="#713f12">States: Discarding -&gt; Learning -&gt; Forwarding</text></svg>',
      textEquivalent: [
        '1. LACP (IEEE 802.3ad): Bundles form with Active+Active or Active+Passive; Passive+Passive fails to negotiate.',
        '2. PAgP (Cisco proprietary): Bundles form with Desirable+Desirable or Desirable+Auto; Auto+Auto fails; Static On pairs strictly with On.',
        '3. Rapid PVST+ (802.1w): Lowest Bridge ID (Priority + VLAN + MAC) becomes Root Bridge; lowest root path cost (10G=2, 1G=4, 100M=19, 10M=100) elects each non-root switch Root Port across Discarding, Learning, and Forwarding states.',
      ],
    },
    {
      id: 'ccna-diag-03',
      title: 'Cisco IOS Route Selection Funnel: Longest Prefix vs AD vs Metric',
      caption: 'Distinguishes RIB route installation (lowest AD, then lowest metric) from FIB packet forwarding (strictly longest-prefix match first).',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 220" role="img" aria-label="Cisco IOS route selection hierarchy"><rect width="640" height="220" rx="12" fill="#f8fafc"/><rect x="20" y="20" width="600" height="180" rx="8" fill="#f0f9ff" stroke="#0369a1"/><text x="35" y="48" font-family="sans-serif" font-size="14" font-weight="bold" fill="#0c4a6e">Cisco IOS Packet Forwarding vs RIB Installation</text><text x="35" y="82" font-family="sans-serif" font-size="12" fill="#0f172a">Step 1 (Packet Forwarding): LONGEST PREFIX MATCH ALWAYS WINS (/30 &gt; /27 &gt; /24 &gt; /16 &gt; /0)</text><text x="35" y="114" font-family="sans-serif" font-size="12" fill="#0f172a">Step 2 (Same Exact Prefix/Mask -&gt; RIB): LOWEST AD WINS (C=0, S=1, eBGP=20, EIGRP=90, OSPF=110, RIP=120)</text><text x="35" y="146" font-family="sans-serif" font-size="12" fill="#0f172a">Step 3 (Same Protocol + Same Prefix): LOWEST METRIC WINS (Tie = Equal-Cost Load Balancing)</text></svg>',
      textEquivalent: [
        '1. Packet Forwarding Rule: Among active routes in `show ip route`, the entry with the most matching mask bits (Longest-Prefix Match, e.g., /28 over /24) ALWAYS forwards the packet regardless of AD.',
        '2. RIB Installation Rule (Identical Prefix/Length): When multiple sources advertise the exact same prefix and mask, only the lowest Administrative Distance enters the routing table (Connected 0, Static 1, eBGP 20, EIGRP 90, OSPF 110, IS-IS 115, RIP 120).',
        '3. Intra-Protocol Tiebreaker: Within one protocol advertising identical prefixes, lowest metric wins (e.g., OSPF Ref_BW / Int_BW cost), with equal metrics enabling ECMP load sharing.',
      ],
    },
    {
      id: 'ccna-diag-04',
      title: 'Enterprise IP Services: Inside PAT Overload, DHCP Relay & Syslog 0-7',
      caption: 'Illustrates Inside Local to Inside Global PAT port mapping, `ip helper-address` broadcast-to-unicast DHCP relay, and Syslog severities.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 220" role="img" aria-label="PAT overload, DHCP relay, and Syslog levels"><rect width="640" height="220" rx="12" fill="#f8fafc"/><rect x="20" y="20" width="295" height="180" rx="8" fill="#fdf4ff" stroke="#a21caf"/><text x="35" y="45" font-family="sans-serif" font-size="13" font-weight="bold" fill="#701a75">PAT &amp; DHCP Helper</text><text x="35" y="75" font-family="sans-serif" font-size="12" fill="#4a044e">Inside Local 10.1.1.5:49200 -&gt; Inside Global 203.0.113.2:49200</text><text x="35" y="108" font-family="sans-serif" font-size="12" fill="#4a044e">DHCP DORA: Put ip helper-address on LAN gateway</text><rect x="330" y="20" width="290" height="180" rx="8" fill="#fff7ed" stroke="#c2410c"/><text x="345" y="45" font-family="sans-serif" font-size="13" font-weight="bold" fill="#7c2d12">Syslog 0-7 &amp; Voice QoS</text><text x="345" y="75" font-family="sans-serif" font-size="12" fill="#7c2d12">0 Emerg, 1 Alert, 2 Crit, 3 Err, 4 Warn, 5 Notif, 6 Info, 7 Debug</text><text x="345" y="108" font-family="sans-serif" font-size="12" fill="#7c2d12">VoIP RTP: DSCP EF (46) / CoS 5 + LLQ (&lt;=150 ms)</text></svg>',
      textEquivalent: [
        '1. PAT (`overload`): Maps many private Inside Local sockets (`10.1.1.x:port`) onto one public Inside Global IP (`203.0.113.2:port`) across `ip nat inside` and `ip nat outside`.',
        '2. DHCP Relay: Place `ip helper-address <server-ip>` on the router LAN subinterface facing clients to convert broadcast DHCP Discovers into unicasts.',
        '3. Syslog & QoS: Syslog runs 0 (Emergencies) to 7 (Debugging); VoIP audio uses DSCP EF (46) / CoS 5 serviced by strict-priority Low Latency Queuing (LLQ).',
      ],
    },
    {
      id: 'ccna-diag-05',
      title: 'IOS ACL Placement, Wildcard Masks & Layer 2 Trust Chain',
      caption: 'Contrasts Standard vs Extended ACL placement and links DHCP Snooping trusted uplinks to Dynamic ARP Inspection and Port Security.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 220" role="img" aria-label="IOS ACL placement and Layer 2 security trust chain"><rect width="640" height="220" rx="12" fill="#f8fafc"/><rect x="20" y="20" width="295" height="180" rx="8" fill="#fef2f2" stroke="#dc2626"/><text x="35" y="45" font-family="sans-serif" font-size="13" font-weight="bold" fill="#7f1d1d">IOS ACL Placement &amp; Wildcard</text><text x="35" y="75" font-family="sans-serif" font-size="12" fill="#7f1d1d">Extended (100-199): Place NEAR SOURCE</text><text x="35" y="102" font-family="sans-serif" font-size="12" fill="#7f1d1d">Standard (1-99): Place NEAR DESTINATION</text><text x="35" y="129" font-family="sans-serif" font-size="12" fill="#7f1d1d">Wildcard = 255.255.255.255 - Subnet Mask</text><rect x="330" y="20" width="290" height="180" rx="8" fill="#f0fdf4" stroke="#16a34a"/><text x="345" y="45" font-family="sans-serif" font-size="13" font-weight="bold" fill="#14532d">Layer 2 LAN Defense</text><text x="345" y="75" font-family="sans-serif" font-size="12" fill="#14532d">Port-Security: Shutdown | Restrict (logs) | Protect (silent)</text><text x="345" y="102" font-family="sans-serif" font-size="12" fill="#14532d">DHCP Snooping (Trust Uplink) -&gt; Binding DB -&gt; DAI</text></svg>',
      textEquivalent: [
        '1. ACL Placement: Extended ACLs (100-199, L3/L4 src+dst) belong closest to the Source; Standard ACLs (1-99, src IP only) belong closest to the Destination; Wildcard = 255.255.255.255 - Mask.',
        '2. Port Security Modes: Shutdown err-disables the port; Restrict stays up, drops bad frames, and logs/counts; Protect stays up and drops silently.',
        '3. Snooping -> DAI Pipeline: Trust only uplinks facing legitimate DHCP servers; DHCP Snooping builds the MAC-IP-VLAN-Port binding table that Dynamic ARP Inspection (DAI) uses to drop spoofed ARP replies on untrusted access ports.',
      ],
    },
    {
      id: 'ccna-diag-06',
      title: 'SDN Architecture, SD-Access Overlay & IaC Tool Comparison',
      caption: 'Maps Northbound REST/JSON and Southbound NETCONF/OpenFlow planes alongside LISP/VXLAN/SGT and Ansible/Terraform/Puppet/Chef.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 220" role="img" aria-label="SDN APIs, SD-Access, and IaC comparison"><rect width="640" height="220" rx="12" fill="#f8fafc"/><rect x="20" y="20" width="295" height="180" rx="8" fill="#eef2ff" stroke="#4338ca"/><text x="35" y="45" font-family="sans-serif" font-size="13" font-weight="bold" fill="#312e81">SDN &amp; Cisco SD-Access</text><text x="35" y="75" font-family="sans-serif" font-size="12" fill="#312e81">Northbound API: REST HTTPS + JSON (CRUD)</text><text x="35" y="102" font-family="sans-serif" font-size="12" fill="#312e81">Southbound API: NETCONF / RESTCONF / OpenFlow</text><text x="35" y="129" font-family="sans-serif" font-size="12" fill="#312e81">SD-Access: LISP (Ctrl) + VXLAN (Data) + SGT</text><rect x="330" y="20" width="290" height="180" rx="8" fill="#ecfeff" stroke="#0891b2"/><text x="345" y="45" font-family="sans-serif" font-size="13" font-weight="bold" fill="#164e63">IaC &amp; CCNA v1.1 AI Ops</text><text x="345" y="75" font-family="sans-serif" font-size="12" fill="#164e63">Ansible: Agentless Push | YAML | SSH</text><text x="345" y="102" font-family="sans-serif" font-size="12" fill="#164e63">Terraform: Agentless Declarative | HCL + State</text><text x="345" y="129" font-family="sans-serif" font-size="12" fill="#164e63">Puppet/Chef: Agent Pull | Predictive vs Gen AI</text></svg>',
      textEquivalent: [
        '1. SDN Planes: Applications talk to the SDN Controller via Northbound REST/JSON APIs; the Controller programs switches via Southbound NETCONF, RESTCONF, or OpenFlow.',
        '2. Cisco SD-Access Overlay: LISP provides endpoint location Control Plane, VXLAN provides UDP Data Plane encapsulation, and TrustSec SGTs enforce group policy.',
        '3. IaC & v1.1 AI: Ansible pushes YAML over SSH agentlessly; Terraform applies declarative HCL using state files; Puppet/Chef pull via agents; Predictive AI forecasts telemetry anomalies while Generative AI assists troubleshooting.',
      ],
    },
  ];

  const diagrams = specs.map((spec, idx) => {
    const ch = chapters[idx];
    return {
      id: spec.id,
      chapterId: ch.id,
      sectionId: ch.sections[0].id,
      domainId: ch.domainId,
      domain: ch.domain,
      title: spec.title,
      caption: spec.caption,
      originalDiagram: true,
      essentialVisual: false,
      svgMarkup: spec.svgMarkup,
      textEquivalent: spec.textEquivalent,
      references: chapterReferences(idx + 1),
      reviewStatus: 'source-reviewed-editorial-pass',
      releaseEligible: false,
    };
  });

  const diagramPlacements = diagrams.map((d) => ({
    id: `${d.id}-placement`,
    diagramId: d.id,
    chapterId: d.chapterId,
    sectionId: d.sectionId,
    placement: 'after-intro',
    essentialVisual: false,
  }));

  return { diagrams, diagramPlacements };
}

module.exports = { CCNA_CHAPTER_SPECS, buildCcnaDiagrams };
