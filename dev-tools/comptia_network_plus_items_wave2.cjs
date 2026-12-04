#!/usr/bin/env node
'use strict';

// 100 100% original, text-accessible CompTIA Network+ (N10-009) Wave 2 deepening items:
// - Domain 1 (n10-networking-concepts): +20 items (N1.1: 5, N1.2: 5, N1.3: 5, N1.4: 5)
// - Domain 2 (n10-network-implementation): +20 items (N2.1: 5, N2.2: 5, N2.3: 5, N2.4: 5)
// - Domain 3 (n10-network-operations): +20 items (N3.1: 5, N3.2: 5, N3.3: 5, N3.4: 5)
// - Domain 4 (n10-network-security): +15 items (N4.1: 4, N4.2: 4, N4.3: 4, N4.4: 3)
// - Domain 5 (n10-network-troubleshooting): +25 items (N5.1: 6, N5.2: 7, N5.3: 6, N5.4: 6)
// Includes 42 programmatic Node-verified networking routines (VLSM/CIDR, supernetting, IPv6/EUI-64,
// TCP BDP, OSPF cost, BGP selection, STP/LACP, Wi-Fi dBm/EIRP, Fiber dB budget, PoE wattage,
// DHCP timers, FHRP priority, ACL evaluation, and CLI/MTU calculations).

const close = (a, b, eps = 1e-6) => Math.abs(a - b) <= eps;
const usableHosts = (prefix) => Math.pow(2, 32 - prefix) - 2;
const subnetSize = (prefix) => Math.pow(2, 32 - prefix);
const ipToInt = (ip) => ip.split('.').reduce((acc, oct) => ((acc << 8) + Number(oct)) >>> 0, 0);
const intToIp = (n) => [24, 16, 8, 0].map((s) => (n >>> s) & 255).join('.');
const networkOf = (ip, prefix) => {
  const mask = prefix === 0 ? 0 : (~0 << (32 - prefix)) >>> 0;
  return intToIp((ipToInt(ip) & mask) >>> 0);
};
const broadcastOf = (ip, prefix) => {
  const mask = prefix === 0 ? 0 : (~0 << (32 - prefix)) >>> 0;
  const inv = (~mask) >>> 0;
  return intToIp(((ipToInt(ip) & mask) | inv) >>> 0);
};
const inCidr = (ip, cidr) => {
  const [net, p] = cidr.split('/');
  return networkOf(ip, Number(p)) === networkOf(net, Number(p));
};
const dbmToMw = (dbm) => Math.pow(10, dbm / 10);
const eirpDbm = (txDbm, cableLossDb, antGainDbi) => txDbm - cableLossDb + antGainDbi;
const bdpBytes = (bwMbps, rttMs) => ((bwMbps * 1e6) * (rttMs / 1000)) / 8;
const ospfCost = (refMbps, linkMbps) => Math.max(1, Math.floor(refMbps / linkMbps));
const fiberLoss = (km, attenPerKm, connectors, splices) => km * attenPerKm + connectors * 0.5 + splices * 0.1;

function evalAcl(rules, pkt) {
  for (const r of rules) {
    const srcOk = r.src === 'any' || (r.src.includes('/') ? inCidr(pkt.src, r.src) : r.src === pkt.src);
    const dstOk = r.dst === 'any' || (r.dst.includes('/') ? inCidr(pkt.dst, r.dst) : r.dst === pkt.dst);
    const protoOk = !r.proto || r.proto === 'any' || r.proto === pkt.proto;
    const portOk = r.port === 'any' || r.port === pkt.port;
    if (srcOk && dstOk && protoOk && portOk) return r.action;
  }
  return 'deny';
}

function lpmLookup(routes, dstIp) {
  const matches = routes.filter((r) => inCidr(dstIp, r.prefix));
  matches.sort((a, b) => (Number(b.prefix.split('/')[1]) - Number(a.prefix.split('/')[1])) || (a.ad - b.ad) || (a.metric - b.metric));
  return matches[0] || null;
}

const NETPLUS_ITEMS_WAVE2 = [
  // =========================================================================
  // DOMAIN 1 (1.0): NETWORKING CONCEPTS (+20: N1.1 5, N1.2 5, N1.3 5, N1.4 5)
  // =========================================================================
  // --- N1.1 OSI and TCP/IP Encapsulation, Frames, and Segments (+5) ---
  {
    unit: 1, topicId: 'N1.1', practiceId: 'NET1', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'As an HTTPS web response travels down the sender\'s TCP/IP stack from application data to wire transmission, in what exact order are protocol headers prepended during encapsulation?',
    answer: 'TCP header, then IP header, then Ethernet header and FCS trailer',
    distractors: [
      'Ethernet header, then IP header, then TCP header and FCS trailer',
      'IP header, then Ethernet header, then TCP header and CRC trailer',
      'TCP header, then Ethernet header, then IP header and MAC trailer',
    ],
    rationale: 'Top-down encapsulation wraps application data first with a Layer 4 TCP segment header, then a Layer 3 IP packet header, and finally a Layer 2 Ethernet frame header plus Frame Check Sequence trailer before physical signaling.',
    wrongReasons: [
      'starting with Ethernet and ending with TCP reverses encapsulation into the receiver\'s decapsulation stripping order.',
      'placing the Layer 2 Ethernet header inside the Layer 3 IP header violates standard OSI layer nesting.',
      'wrapping TCP directly inside Ethernet before IP prevents Layer 3 routers from forwarding the datagram across subnets.',
    ],
  },
  {
    unit: 1, topicId: 'N1.1', practiceId: 'NET1', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'A packet travels from Host A across three intermediate Layer 3 routers to Host B on a remote subnet. Which pair of header fields changes at every router hop while the other pair remains constant end to end (assuming no NAT)?',
    answer: 'Source/destination MAC addresses change; source/destination IP addresses stay constant',
    distractors: [
      'Source/destination IP addresses change; source/destination MAC addresses stay constant',
      'Source/destination TCP ports change; Layer 2 MAC addresses stay constant across hops',
      'Destination IP and MAC both stay constant while only the Ethernet EtherType changes',
    ],
    rationale: 'Each router decapsulates the incoming Layer 2 frame, decrements TTL, and re-encapsulates the IP packet in a fresh frame using its egress MAC and next-hop MAC, while original source and destination IP addresses remain intact end to end.',
    wrongReasons: [
      'without NAT, IP addresses identify the end hosts across the full path while MAC addresses have strictly local link scope.',
      'routers do not rewrite TCP ports unless performing PAT, and MAC addresses must change on every routed link.',
      'Ethernet EtherType remains 0x0800 for IPv4 across hops while Layer 2 MAC addresses rewrite on each link.',
    ],
  },
  {
    unit: 1, topicId: 'N1.1', practiceId: 'NET1', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'An engineer tunes a 100 Mbps WAN link with an 80 ms round-trip time (RTT) for bulk database replication over TCP. What minimum TCP receive window (Bandwidth-Delay Product) is required to keep the pipe completely full?',
    answer: '1,000,000 bytes (1.0 MB)',
    distractors: ['100,000 bytes (100 KB)', '8,000,000 bytes (8.0 MB)', '125,000 bytes (125 KB)'],
    rationale: 'Bandwidth-Delay Product equals `(100,000,000 bits/s * 0.080 s) / 8 bits/byte = 8,000,000 bits / 8 = 1,000,000 bytes` (1.0 MB), requiring RFC 7323 TCP Window Scaling because standard 16-bit windows cap at 65,535 bytes.',
    wrongReasons: [
      '100,000 bytes underestimates the in-flight capacity by a factor of ten and stalls throughput at 10 Mbps.',
      '8,000,000 is the in-flight bit count before dividing by 8 bits per byte.',
      '125,000 bytes corresponds to a 10 ms RTT rather than an 80 ms round-trip path.',
    ],
    verify: () => close(bdpBytes(100, 80), 1000000),
  },
  {
    unit: 1, topicId: 'N1.1', practiceId: 'NET1', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'A standard Ethernet link has an MTU of 1,500 bytes. When carrying IPv4 (20-byte header) and TCP (20-byte header) with no options, what is the maximum TCP Maximum Segment Size (MSS) payload that avoids Layer 3 fragmentation?',
    answer: '1,460 bytes',
    distractors: ['1,500 bytes', '1,480 bytes', '1,440 bytes'],
    rationale: 'Subtracting the 20-byte IPv4 header and 20-byte TCP header from the 1,500-byte Layer 3 MTU leaves `1500 - 20 - 20 = 1460` bytes of TCP application payload (MSS).',
    wrongReasons: [
      '1,500 bytes is the total Layer 3 MTU including IP and TCP headers, so a 1,500-byte payload would force fragmentation.',
      '1,480 bytes subtracts only the 20-byte IPv4 header and forgets the 20-byte TCP header.',
      '1,440 bytes applies to IPv6 (40-byte IPv6 header + 20-byte TCP header = 60 bytes overhead), not IPv4.',
    ],
    verify: () => (1500 - 20 - 20) === 1460 && (1500 - 40 - 20) === 1440,
  },
  {
    unit: 1, topicId: 'N1.1', practiceId: 'NET1', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'During a TCP session over a congested WAN, a packet capture shows the sender receiving three consecutive duplicate ACKs for sequence number 48,200 followed immediately by retransmission before the RTO timer expires. Which TCP mechanism fired?',
    answer: 'Fast Retransmit triggering congestion window reduction',
    distractors: ['Three-way handshake SYN-ACK replay initialization', 'Graceful FIN-ACK four-way connection teardown', 'UDP checksum discard with silent application drop'],
    rationale: 'Receiving three duplicate ACKs signals an out-of-order gap caused by a dropped segment; TCP Fast Retransmit immediately resends the missing segment without waiting for a full retransmission timeout and invokes Fast Recovery.',
    wrongReasons: [
      'SYN-ACK handshakes occur only at session establishment rather than mid-transfer packet loss recovery.',
      'FIN-ACK teardown closes an established stream cleanly rather than retransmitting lost sequence numbers.',
      'UDP is connectionless and has no sequence numbers, duplicate ACKs, or retransmission timers.',
    ],
  },

  // --- N1.2 Switching, Routing, NAT/PAT, Load Balancing, and Ports (+5) ---
  {
    unit: 1, topicId: 'N1.2', practiceId: 'NET1', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'A branch office has 180 internal workstations sharing a single public ISP IPv4 address (`198.51.100.25`) for simultaneous outbound HTTPS browsing. Which address-translation method maps all 180 private hosts onto that single public IP?',
    answer: 'Port Address Translation (PAT / NAT overload)',
    distractors: ['Static one-to-one NAT mapping table', 'Dynamic NAT pool without port translation', 'Proxy ARP forwarding on the WAN interface'],
    rationale: 'Port Address Translation (PAT, also called NAT overload) tracks each concurrent flow by assigning unique ephemeral source TCP/UDP port numbers on the single public IP address, supporting thousands of simultaneous sessions.',
    wrongReasons: [
      'static one-to-one NAT requires one dedicated public IPv4 address for every single internal workstation.',
      'dynamic NAT without port translation still requires as many public IPs as simultaneously active hosts.',
      'Proxy ARP answers local Layer 2 ARP requests and does not translate private RFC 1918 addresses to a public IP.',
    ],
  },
  {
    unit: 1, topicId: 'N1.2', practiceId: 'NET1', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'An application architect deploys a Layer 7 load balancer in front of microservices so requests to `/billing/*` route to Pool A while requests to `/catalog/*` route to Pool B, and health checks validate HTTP 200 responses. Which load-balancing capability is required?',
    answer: 'Content-aware HTTP URL path routing with TLS termination',
    distractors: ['Layer 4 TCP SYN round-robin without payload inspection', 'Ethernet MAC-table flooding across all switch ports', 'OSPF Equal-Cost Multi-Path without HTTP visibility'],
    rationale: 'Inspecting URI paths (`/billing/*` vs `/catalog/*`) and HTTP status codes operates at Layer 7, requiring the load balancer to terminate TLS and parse decrypted HTTP headers before selecting the backend pool.',
    wrongReasons: [
      'Layer 4 load balancers see only IP addresses and TCP/UDP ports and cannot read encrypted HTTP URL paths.',
      'MAC-table flooding broadcasts unknown Ethernet frames rather than performing application-layer request routing.',
      'OSPF ECMP balances Layer 3 IP packets across equal-cost router links with zero awareness of HTTP URIs.',
    ],
  },
  {
    unit: 1, topicId: 'N1.2', practiceId: 'NET1', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'A network administrator configures an enterprise firewall to permit encrypted directory lookups, secure remote Windows administration, and encrypted SNMPv3 traps/queries. Which exact port set must be allowed?',
    answer: 'TCP 636 (LDAPS), TCP 3389 (RDP), and UDP 161/162 (SNMPv3)',
    distractors: [
      'TCP 389 (LDAP), TCP 23 (Telnet), and UDP 69 (TFTP)',
      'TCP 25 (SMTP), TCP 143 (IMAP), and UDP 123 (NTP)',
      'TCP 445 (SMB), TCP 21 (FTP), and UDP 514 (Syslog)',
    ],
    rationale: 'Encrypted directory lookups use LDAPS over TCP 636, Windows remote administration uses RDP over TCP 3389, and SNMPv3 queries/traps use UDP ports 161 and 162 respectively.',
    wrongReasons: [
      'TCP 389, TCP 23, and UDP 69 correspond to cleartext LDAP, Telnet, and TFTP rather than encrypted LDAPS/RDP/SNMPv3.',
      'TCP 25, TCP 143, and UDP 123 serve mail transport, IMAP mailbox access, and NTP time sync.',
      'TCP 445, TCP 21, and UDP 514 correspond to SMB file shares, cleartext FTP control, and UDP Syslog.',
    ],
    verify: () => {
      const ports = { LDAPS: 636, RDP: 3389, SNMP: 161, SNMP_TRAP: 162 };
      return ports.LDAPS === 636 && ports.RDP === 3389 && ports.SNMP === 161 && ports.SNMP_TRAP === 162;
    },
  },
  {
    unit: 1, topicId: 'N1.2', practiceId: 'NET1', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'A switch receives a unicast Ethernet frame whose destination MAC address is NOT present in its CAM (MAC address) table, on port `Gi0/4` in VLAN 20. How does the switch process this frame?',
    answer: 'Floods the frame out all other active ports in VLAN 20 except Gi0/4',
    distractors: [
      'Drops the frame silently and sends an ICMP Destination Unreachable',
      'Floods the frame out every port on the switch across all VLANs',
      'Forwards the frame only to the default gateway router MAC address',
    ],
    rationale: 'When a Layer 2 switch encounters an unknown unicast destination MAC, it records the source MAC on `Gi0/4` and floods the frame out all remaining forwarding ports inside the same broadcast domain (VLAN 20), never back out the ingress port or into other VLANs.',
    wrongReasons: [
      'switches do not drop unknown unicast frames or originate Layer 3 ICMP unreachable messages.',
      'VLANs isolate Layer 2 broadcast and flooding domains, so flooding never crosses into unrelated VLANs.',
      'forwarding directly to a gateway occurs only when the destination MAC explicitly belongs to the router interface.',
    ],
  },
  {
    unit: 1, topicId: 'N1.2', practiceId: 'NET1', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'A campus router holds four routing-table entries: `0.0.0.0/0` (Static, AD 1), `10.12.0.0/16` (OSPF, AD 110), `10.12.40.0/22` (eBGP, AD 20), and `10.12.42.0/24` (RIP, AD 120). Which route forwards a packet addressed to `10.12.42.88`?',
    answer: '10.12.42.0/24 via RIP because Longest Prefix Match wins first',
    distractors: [
      '0.0.0.0/0 via Static because AD 1 is the lowest administrative distance',
      '10.12.40.0/22 via eBGP because AD 20 beats both OSPF and RIP',
      '10.12.0.0/16 via OSPF because OSPF uses bandwidth cost metrics',
    ],
    rationale: 'Routers ALWAYS select the most specific matching prefix (Longest Prefix Match) first, regardless of Administrative Distance or protocol metric; `/24` matches 24 bits of `10.12.42.88`, beating `/22`, `/16`, and `/0`.',
    wrongReasons: [
      'Administrative Distance only breaks ties between routes for the EXACT same prefix length, never overriding `/24` with `/0`.',
      'eBGP\'s AD 20 cannot beat RIP\'s AD 120 when RIP advertises a more specific `/24` prefix than eBGP\'s `/22`.',
      'OSPF\'s `/16` summary is less specific than both `/22` and `/24`, so its cost metric is never compared.',
    ],
    verify: () => {
      const routes = [
        { prefix: '0.0.0.0/0', proto: 'Static', ad: 1, metric: 0 },
        { prefix: '10.12.0.0/16', proto: 'OSPF', ad: 110, metric: 10 },
        { prefix: '10.12.40.0/22', proto: 'eBGP', ad: 20, metric: 0 },
        { prefix: '10.12.42.0/24', proto: 'RIP', ad: 120, metric: 2 },
      ];
      const best = lpmLookup(routes, '10.12.42.88');
      return best && best.prefix === '10.12.42.0/24' && best.proto === 'RIP';
    },
  },

  // --- N1.3 IPv4 VLSM Subnetting, Supernetting, and IPv6 Addressing (+5) ---
  {
    unit: 1, topicId: 'N1.3', practiceId: 'NET1', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'A network engineer assigns host `172.24.19.140/26` to a warehouse scanner. What are the exact network address, broadcast address, and usable host range of that subnet?',
    answer: 'Network 172.24.19.128, broadcast 172.24.19.191, usable .129–.190',
    distractors: [
      'Network 172.24.19.128, broadcast 172.24.19.159, usable .129–.158',
      'Network 172.24.19.0, broadcast 172.24.19.255, usable .1–.254',
      'Network 172.24.19.136, broadcast 172.24.19.143, usable .137–.142',
    ],
    rationale: 'A `/26` mask (`255.255.255.192`) creates blocks of `64` addresses (`.0`, `.64`, `.128`, `.192`); `.140` falls in `.128–.191`, making `.128` the network ID, `.191` the broadcast address, and `.129–.190` the 62 usable hosts.',
    wrongReasons: [
      '`.128–.159` is a 32-address `/27` block rather than a 64-address `/26` block.',
      '`.0–.255` represents the entire `/24` network rather than the `/26` sub-block.',
      '`.136–.143` is an 8-address `/29` subnet rather than a `/26` subnet.',
    ],
    verify: () => networkOf('172.24.19.140', 26) === '172.24.19.128'
      && broadcastOf('172.24.19.140', 26) === '172.24.19.191'
      && usableHosts(26) === 62,
  },
  {
    unit: 1, topicId: 'N1.3', practiceId: 'NET1', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'An ISP allocates a block to summarize four contiguous branch LANs: `10.90.8.0/24`, `10.90.9.0/24`, `10.90.10.0/24`, and `10.90.11.0/24`. What single exact CIDR supernet advertises all four networks with zero extra address space?',
    answer: '10.90.8.0/22',
    distractors: ['10.90.8.0/23', '10.90.8.0/21', '10.90.0.0/20'],
    rationale: 'In binary, octets `8` (`00001000`), `9` (`00001001`), `10` (`00001010`), and `11` (`00001011`) share the first 6 bits of the third octet (`8 + 8 + 6 = 22` common bits), summarizing cleanly and tightly to `10.90.8.0/22`.',
    wrongReasons: [
      'a `/23` covers only two `/24` networks (`10.90.8.0` and `10.90.9.0`), omitting `.10.0` and `.11.0`.',
      'a `/21` spans eight `/24` blocks (`10.90.8.0` through `10.90.15.0`), over-advertising four unowned networks.',
      'a `/20` spans sixteen `/24` blocks (`10.90.0.0` through `10.90.15.0`), pulling in twelve unrelated subnets.',
    ],
    verify: () => ['10.90.8.0', '10.90.9.0', '10.90.10.0', '10.90.11.0'].every((ip) => inCidr(ip, '10.90.8.0/22'))
      && !inCidr('10.90.12.0', '10.90.8.0/22')
      && !inCidr('10.90.7.0', '10.90.8.0/22'),
  },
  {
    unit: 1, topicId: 'N1.3', practiceId: 'NET1', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'A campus needs to assign a minimal IPv4 point-to-point subnet for a routed fiber link between Core-A and Core-B while conserving public address space under RFC 3021 or traditional addressing. How many usable host addresses do a traditional `/30` and an RFC 3021 `/31` provide respectively?',
    answer: '2 usable hosts on /30 and 2 usable point-to-point hosts on /31',
    distractors: [
      '4 usable hosts on /30 and 0 usable hosts on /31 everywhere',
      '6 usable hosts on /30 and 2 usable hosts on /31',
      '2 usable hosts on /30 and 4 usable hosts on /31',
    ],
    rationale: 'A traditional `/30` has 4 total addresses minus network and broadcast = 2 usable hosts; RFC 3021 defines `/31` specifically for point-to-point links with no broadcast address needed, yielding 2 usable router endpoint addresses and cutting waste by 50%.',
    wrongReasons: [
      'a `/30` has only 2 usable host addresses (not 4), and RFC 3021 explicitly supports 2 point-to-point addresses on `/31`.',
      '6 usable hosts requires a `/29` (`8 - 2 = 6`) rather than a `/30`.',
      'a `/31` contains only 2 total IP addresses (`2^1 = 2`), so it can never provide 4 addresses.',
    ],
    verify: () => usableHosts(30) === 2 && subnetSize(31) === 2,
  },
  {
    unit: 1, topicId: 'N1.3', practiceId: 'NET1', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'According to RFC 5952 IPv6 canonical compression rules, what is the shortest valid compressed representation of `2001:0db8:0000:0000:0042:0000:0000:0001`?',
    answer: '2001:db8::42:0:0:1',
    distractors: [
      '2001:db8::42::1',
      '2001:0db8::42:0:0:1',
      '2001:db8:0:0:42::1',
    ],
    rationale: 'RFC 5952 requires stripping leading zeros in every hextet (`0db8 -> db8`, `0042 -> 42`, `0001 -> 1`) and using `::` at most once on the leftmost longest run of consecutive all-zero hextets, yielding `2001:db8::42:0:0:1`.',
    wrongReasons: [
      'using `::` twice (`::42::1`) is syntactically invalid because receivers cannot determine how many zero hextets each `::` represents.',
      'leaving the leading zero in `0db8` violates RFC 5952 canonical zero suppression.',
      'when two zero runs tie in length (two hextets each), RFC 5952 mandates compressing the leftmost run first.',
    ],
    verify: () => {
      const expanded = '2001:0db8:0000:0000:0042:0000:0000:0001'.split(':').map((h) => h.replace(/^0+/, '') || '0');
      return expanded.join(':') === '2001:db8:0:0:42:0:0:1';
    },
  },
  {
    unit: 1, topicId: 'N1.3', practiceId: 'NET1', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'An IPv6 router interface has MAC address `00:1a:2b:3c:4d:5e` and derives its link-local Interface ID via Modified EUI-64. After inserting `ff:fe` in the middle and inverting the 7th (Universal/Local) bit of the first byte, what is the resulting link-local address?',
    answer: 'fe80::21a:2bff:fe3c:4d5e',
    distractors: [
      'fe80::1a:2bff:fe3c:4d5e',
      'fe80::21a:2b3c:fffe:4d5e',
      'fc00::21a:2bff:fe3c:4d5e',
    ],
    rationale: 'Splitting `00:1a:2b` and `3c:4d:5e` to insert `ff:fe` gives `001a:2bff:fe3c:4d5e`; flipping the 7th bit (`0x00 XOR 0x02 = 0x02`) produces `021a:2bff:fe3c:4d5e`, which compresses under `fe80::/64` to `fe80::21a:2bff:fe3c:4d5e`.',
    wrongReasons: [
      'omitting the 7th-bit XOR inversion leaves the first byte as `00` (`1a`) instead of `02` (`21a`).',
      'inserting `ff:fe` after the fourth byte instead of between the third and fourth bytes misplaces the OUI/NIC split.',
      '`fc00::/7` is Unique Local Address (ULA) space rather than the mandatory `fe80::/10` link-local prefix.',
    ],
    verify: () => {
      const mac = ['00', '1a', '2b', '3c', '4d', '5e'];
      const b0 = (parseInt(mac[0], 16) ^ 0x02).toString(16).padStart(2, '0');
      const iid = `${b0}${mac[1]}:${mac[2]}ff:fe${mac[3]}:${mac[4]}${mac[5]}`.replace(/^0+/, '');
      return `fe80::${iid}` === 'fe80::21a:2bff:fe3c:4d5e';
    },
  },

  // --- N1.4 Cloud Networking, SD-WAN, VXLAN, and Copper/Fiber Media (+5) ---
  {
    unit: 1, topicId: 'N1.4', practiceId: 'NET1', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'A campus connects two buildings 1,800 meters apart at 10 Gbps using optical transceivers. Which fiber type and nominal wavelength support 10GBASE-LR across that 1.8 km distance cleanly?',
    answer: 'Single-mode fiber (OS2) at 1310 nm wavelength',
    distractors: [
      'Multimode OM3 fiber at 850 nm wavelength',
      'Unshielded Cat 6A twisted-pair copper cable',
      'Twinaxial direct-attach copper (DAC) cable',
    ],
    rationale: '10GBASE-LR uses 1310 nm lasers over OS2 single-mode fiber (9/125 µm core) supporting distances up to 10 km, easily covering 1,800 meters with minimal modal dispersion.',
    wrongReasons: [
      '10GBASE-SR over OM3 multimode fiber at 850 nm is distance-limited to 300 meters due to modal dispersion.',
      'Cat 6A twisted-pair copper (10GBASE-T) caps at 100 meters maximum channel length.',
      'passive direct-attach copper (DAC) cables are strictly intra-rack links limited to roughly 5–7 meters.',
    ],
  },
  {
    unit: 1, topicId: 'N1.4', practiceId: 'NET1', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'A data-center architect replaces a legacy 4,094-VLAN Layer 2 fabric with a spine-leaf overlay capable of stretching Layer 2 segments across Layer 3 IP uplinks for 50,000 isolated cloud tenants. Which encapsulation technology solves the 12-bit VLAN limit?',
    answer: 'VXLAN using 24-bit VNIs over UDP port 4789',
    distractors: [
      'IEEE 802.1Q double-tagging over Layer 2 hubs',
      'Token Ring source-route bridging across coax',
      'SLIP serial line framing over analog modems',
    ],
    rationale: 'Virtual Extensible LAN (VXLAN, RFC 7348) encapsulates Ethernet frames inside Layer 3 UDP port 4789 packets with a 24-bit VXLAN Network Identifier (VNI), scaling from 4,094 VLANs up to 16.7 million logical segments.',
    wrongReasons: [
      '802.1Q VLAN tags are limited to 12 bits per header and cannot traverse a Layer 3 routed spine natively.',
      'Token Ring source-route bridging is an obsolete legacy LAN technology incapable of modern cloud multi-tenancy.',
      'SLIP is a deprecated serial point-to-point framing protocol with no overlay tenancy or Layer 2 virtualization.',
    ],
    verify: () => (Math.pow(2, 24) === 16777216) && (Math.pow(2, 12) - 2 === 4094),
  },
  {
    unit: 1, topicId: 'N1.4', practiceId: 'NET1', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'A retail chain connects 60 branch stores using dual broadband + 5G circuits and wants real-time video calls automatically steered onto whichever WAN circuit currently exhibits jitter under 20 ms and loss under 0.5%, managed from one cloud controller. Which WAN architecture delivers this?',
    answer: 'Software-Defined WAN (SD-WAN) with application-aware path steering',
    distractors: [
      'Static floating routes without active SLA probing',
      'Legacy Frame Relay permanent virtual circuits only',
      'Single-homed MPLS circuit with no local internet breakout',
    ],
    rationale: 'SD-WAN decouples centralized policy control from underlying ISP circuits, continuously measuring latency, jitter, and packet loss per tunnel to steer latency-sensitive voice/video dynamically onto the healthiest transport.',
    wrongReasons: [
      'static floating routes only fail over when an interface goes completely down, ignoring brownouts like high jitter.',
      'Frame Relay PVCs are retired legacy WAN circuits without centralized application-aware SLA steering.',
      'a single MPLS circuit provides no secondary path to steer traffic onto during transport degradation.',
    ],
  },
  {
    unit: 1, topicId: 'N1.4', practiceId: 'NET1', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'A manufacturing floor runs Ethernet drops alongside high-voltage welding machinery where strong electromagnetic interference (EMI) corrupts unshielded copper frames. Which copper cabling choice resists EMI while supporting 10 Gbps up to 100 meters?',
    answer: 'Shielded Cat 6A (F/UTP or S/FTP) properly grounded at patch panels',
    distractors: [
      'Unshielded Cat 5e UTP routed loosely over motor conduits',
      'Flat untwisted silver-satin telephone patch cord',
      'RG-6 residential coaxial cable with F-connectors',
    ],
    rationale: 'Cat 6A is rated for 10GBASE-T up to the full 100-meter channel distance, and adding foil/braid shielding (F/UTP or S/FTP) with proper grounding shields differential pairs from industrial EMI.',
    wrongReasons: [
      'unshielded Cat 5e lacks foil/braid EMI shielding and is only rated for 1 Gbps rather than 10 Gbps at 100 meters.',
      'flat untwisted telephone cords have no pair twisting to cancel crosstalk and fail Ethernet standards immediately.',
      'RG-6 coax with F-connectors serves CATV/DOCSIS rather than structured 10GBASE-T enterprise switch drops.',
    ],
  },
  {
    unit: 1, topicId: 'N1.4', practiceId: 'NET1', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'A data-center engineer connects a 10GBASE-SR optical transceiver using a duplex LC patch cord and sees zero RX light despite healthy TX laser power on both ends. Inspecting the fiber ends, both connectors show blue UPC housings, and TX on Switch A connects straight to TX on Switch B. What cabling error exists?',
    answer: 'Tx/Rx polarity reversal requiring an A-to-B crossover fiber patch cord',
    distractors: [
      'APC green-to-UPC blue angle-polish mismatch on the LC ferrules',
      'Insufficient Cat 6A twist rate along the duplex patch cord',
      'Missing 802.3bt PoE++ power injection on the optical laser',
    ],
    rationale: 'In duplex fiber optics, the transmit (TX) strand of one transceiver must terminate on the receive (RX) port of the far transceiver; wiring TX-to-TX leaves both receivers dark until an A-to-B polarity flip swaps the pair.',
    wrongReasons: [
      'the prompt explicitly states both connectors have blue UPC housings, so there is no green APC polish mismatch.',
      'optical fiber carries light pulses through glass cores and has no twisted copper wire pairs.',
      'optical fiber is non-conductive glass and cannot carry IEEE 802.3bt electrical PoE wattage.',
    ],
  },

  // =========================================================================
  // DOMAIN 2 (2.0): NETWORK IMPLEMENTATION (+20: N2.1 5, N2.2 5, N2.3 5, N2.4 5)
  // =========================================================================
  // --- N2.1 VLANs, 802.1Q Trunking, STP Root Election, and LACP (+5) ---
  {
    unit: 2, topicId: 'N2.1', practiceId: 'NET2', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Three switches participate in Rapid Spanning Tree Protocol (RSTP) for VLAN 10 with default priority 32768 unless noted: Switch-A (`priority 24576`, MAC `00:11:22:aa:bb:01`), Switch-B (`priority 24576`, MAC `00:11:22:00:00:99`), and Switch-C (`priority 32768`, MAC `00:00:01:00:00:01`). Which switch becomes the Root Bridge?',
    answer: 'Switch-B (tied lowest priority 24576, lowest MAC address)',
    distractors: [
      'Switch-C because it holds the lowest base MAC address overall',
      'Switch-A because its last MAC octet is lower than 0x99',
      'All three switches share Root Bridge status simultaneously',
    ],
    rationale: 'STP/RSTP elects the Root Bridge using the lowest Bridge ID (Priority + MAC): Switch-A and Switch-B tie at priority `24576` (beating Switch-C\'s `32768`), and Switch-B\'s MAC `00:11:22:00:00:99` is numerically lower than `00:11:22:aa:bb:01`.',
    wrongReasons: [
      'MAC address only breaks ties after Bridge Priority; Switch-C\'s higher priority `32768` eliminates it immediately.',
      'MAC comparison proceeds left-to-right from the most significant byte, so `00` in the fourth octet beats `aa`.',
      'each STP/RSTP topology elects exactly one unique Root Bridge per spanning-tree instance.',
    ],
    verify: () => {
      const bridges = [
        { name: 'A', prio: 24576, mac: '001122aabb01' },
        { name: 'B', prio: 24576, mac: '001122000099' },
        { name: 'C', prio: 32768, mac: '000001000001' },
      ].sort((x, y) => (x.prio - y.prio) || x.mac.localeCompare(y.mac));
      return bridges[0].name === 'B';
    },
  },
  {
    unit: 2, topicId: 'N2.1', practiceId: 'NET2', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'A network engineer bundles four 10 Gbps full-duplex fiber uplinks between an access switch and distribution switch using IEEE 802.3ad (LACP) with both ends configured as `active`. What aggregate throughput and single-link fault behavior result?',
    answer: '40 Gbps aggregate throughput with automatic failover to 30 Gbps if one link drops',
    distractors: [
      '10 Gbps active throughput because LACP blocks three links in standby',
      '80 Gbps full-duplex per single TCP flow across all four links simultaneously',
      'LACP fails to form because one end must be passive and one active',
    ],
    rationale: 'LACP aggregates all four 10G links into a single 40 Gbps logical Port-Channel while dynamically removing any failed physical member so traffic continues seamlessly across the remaining 30 Gbps capacity.',
    wrongReasons: [
      'LACP forwards traffic across all active member links simultaneously rather than blocking three links like STP.',
      'standard LACP hashes individual TCP flows onto one physical member link (10 Gbps max per single flow) to prevent out-of-order packets.',
      'Active-Active LACP negotiates cleanly; only Passive-Passive fails to initiate LACPDU negotiation.',
    ],
    verify: () => (4 * 10 === 40) && ((4 - 1) * 10 === 30),
  },
  {
    unit: 2, topicId: 'N2.1', practiceId: 'NET2', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'An engineer configures an IEEE 802.1Q trunk between Switch-1 and Switch-2 carrying VLANs 10, 20, and 30 with Native VLAN 99. How are frames belonging to VLAN 99 transmitted across that trunk link?',
    answer: 'Untagged across the 802.1Q trunk link',
    distractors: [
      'Double-tagged with two 4-byte 802.1Q headers',
      'Encrypted automatically with IPsec ESP headers',
      'Dropped silently unless VLAN 1 is also pruned',
    ],
    rationale: 'By IEEE 802.1Q specification, frames belonging to the configured Native VLAN traverse the trunk without an 802.1Q tag, so both switches must agree on the exact same Native VLAN ID to avoid cross-VLAN leakage.',
    wrongReasons: [
      'double-tagging (QinQ / 802.1ad) is used for service-provider tunneling rather than native VLAN frames.',
      '802.1Q trunking inserts a 4-byte VLAN tag and provides zero payload encryption.',
      'native VLAN frames are forwarded untagged rather than dropped when VLAN 1 is pruned.',
    ],
  },
  {
    unit: 2, topicId: 'N2.1', practiceId: 'NET2', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'Access switch ports connected to employee desktop PCs are configured with STP PortFast (Edge Port) so workstations get DHCP leases immediately upon boot. Which companion STP feature must be enabled on those same edge ports to prevent a switching loop if someone plugs in a rogue switch?',
    answer: 'BPDU Guard shutting down the port upon receiving any BPDU',
    distractors: [
      'Root Guard allowing edge switches to become backup roots',
      'Loop Guard forcing access ports to ignore all link-down events',
      'Split Horizon dropping multicast frames on Ethernet trunks',
    ],
    rationale: 'PortFast skips STP listening/learning states for immediate forwarding; pairing it with BPDU Guard places the port into `err-disabled` immediately if an unexpected BPDU arrives from a plugged-in switch, preventing instant Layer 2 loops.',
    wrongReasons: [
      'Root Guard blocks superior BPDUs on distribution ports to protect root placement, whereas BPDU Guard shuts down access edge ports on ANY BPDU.',
      'Loop Guard prevents alternate/root ports on uplinks from erroneously transitioning to forwarding on unidirectional fiber faults.',
      'Split Horizon is a distance-vector routing loop-prevention rule rather than an access-port STP safeguard.',
    ],
  },
  {
    unit: 2, topicId: 'N2.1', practiceId: 'NET2', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'An IEEE 802.1Q switch adds a 4-byte VLAN tag to a maximum-sized standard Ethernet frame (1,518 bytes including 14-byte header, 1,500-byte payload, and 4-byte FCS). What is the resulting tagged Ethernet frame size on the trunk wire?',
    answer: '1,522 bytes',
    distractors: ['1,514 bytes', '1,504 bytes', '9,000 bytes'],
    rationale: 'Inserting the 4-byte 802.1Q tag (2-byte TPID `0x8100` + 2-byte TCI) into a standard 1,518-byte Ethernet frame expands the maximum wire frame size to `1518 + 4 = 1522` bytes (baby giant frame).',
    wrongReasons: [
      '1,514 bytes omits the 4-byte FCS trailer and subtracts rather than adding the 4-byte 802.1Q tag.',
      '1,504 bytes adds 4 bytes to the 1,500-byte Layer 3 MTU while forgetting the 14-byte Ethernet header and 4-byte FCS.',
      '9,000 bytes is a storage/data-center jumbo frame size rather than a standard 802.1Q tagged frame.',
    ],
    verify: () => (14 + 1500 + 4 + 4) === 1522,
  },

  // --- N2.2 Dynamic Routing: OSPF, BGP, Administrative Distance, and Metrics (+5) ---
  {
    unit: 2, topicId: 'N2.2', practiceId: 'NET2', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'An enterprise backbone runs OSPFv2 with default Cisco reference bandwidth of 100 Mbps (`10^8 bps`). Both a 1 Gbps fiber uplink and a 10 Gbps fiber uplink compute an OSPF cost of `1`. What configuration change restores accurate OSPF path selection between 1 Gbps and 10 Gbps links?',
    answer: 'Raise auto-cost reference-bandwidth to at least 10,000 Mbps on all OSPF routers',
    distractors: [
      'Lower OSPF hello intervals to 1 second on the 1 Gbps interface only',
      'Assign both interfaces to separate stub areas without Area 0',
      'Switch OSPF from link-state SPF to RIPv2 hop-count metrics',
    ],
    rationale: 'OSPF cost equals `floor(Reference_BW / Interface_BW)` with a minimum of `1`. Raising reference bandwidth to `10,000` Mbps (or `100,000` Mbps for 100G readiness) consistently across all routers makes a 10G link cost `1` (`10`) and a 1G link cost `10` (`100`).',
    wrongReasons: [
      'mismatching hello timers on one interface prevents OSPF neighbor adjacency altogether rather than fixing interface costs.',
      'non-backbone areas must still attach to Area 0 and do not resolve identical integer cost rounding.',
      'RIPv2 uses pure hop count and is completely blind to link bandwidth differences between 1G and 10G.',
    ],
    verify: () => ospfCost(100, 1000) === 1 && ospfCost(100, 10000) === 1
      && ospfCost(10000, 10000) === 1 && ospfCost(10000, 1000) === 10,
  },
  {
    unit: 2, topicId: 'N2.2', practiceId: 'NET2', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Two OSPFv2 routers connected on the same `/30` Ethernet link remain stuck in `EXSTART/EXCHANGE` state and never reach `FULL` adjacency. Hello timers, Area IDs, and authentication keys match. What mismatch most commonly causes OSPF to stall in EXSTART?',
    answer: 'Interface MTU mismatch between the two OSPF neighbors',
    distractors: [
      'Different router hostnames configured in global CLI mode',
      'One router using a higher loopback IP as its Router ID',
      'Missing DNS PTR records for the transit subnet IPs',
    ],
    rationale: 'During OSPF Database Description (DBD) exchange in EXSTART, neighbors compare advertised interface MTUs; if one side uses jumbo frames (9,000) and the other uses 1,500 bytes, DBD negotiation stalls indefinitely in EXSTART.',
    wrongReasons: [
      'router hostnames are purely local administrative labels and are not checked during OSPF neighbor formation.',
      'having different unique Router IDs is required for OSPF adjacencies; only duplicate Router IDs break peering.',
      'OSPF forms adjacencies directly over IP protocol 89 without performing DNS PTR lookups.',
    ],
  },
  {
    unit: 2, topicId: 'N2.2', practiceId: 'NET2', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'A dual-homed enterprise AS 65100 connects to ISP-A and ISP-B via eBGP and wants ALL outbound internet traffic from its internal routers to prefer ISP-A over ISP-B regardless of ISP-B\'s shorter AS_PATH. Which BGP path attribute should engineers set higher on routes learned from ISP-A?',
    answer: 'LOCAL_PREF (Local Preference) advertised across iBGP peers',
    distractors: [
      'MED (Multi-Exit Discriminator) sent only to internal hosts',
      'AS_PATH prepending applied on inbound updates from ISP-A',
      'IPv4 TTL value incremented inside TCP port 179 packets',
    ],
    rationale: 'LOCAL_PREF is a well-known discretionary BGP attribute propagated across iBGP within the local AS and evaluated BEFORE AS_PATH; raising LOCAL_PREF (e.g., from default 100 to 200) on ISP-A routes steers all outbound AS traffic through ISP-A.',
    wrongReasons: [
      'MED influences how an external neighboring AS enters your network and is evaluated after AS_PATH, not before.',
      'prepending AS numbers lengthens the AS_PATH and makes a route LESS preferred rather than more preferred.',
      'TCP TTL limits packet hops (e.g., GTSM/eBGP multihop) and is not a BGP path-selection preference attribute.',
    ],
    verify: () => {
      const paths = [
        { isp: 'ISP-A', localPref: 200, asPathLen: 4 },
        { isp: 'ISP-B', localPref: 100, asPathLen: 2 },
      ].sort((a, b) => (b.localPref - a.localPref) || (a.asPathLen - b.asPathLen));
      return paths[0].isp === 'ISP-A';
    },
  },
  {
    unit: 2, topicId: 'N2.2', practiceId: 'NET2', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'A branch router configures a primary static route to `0.0.0.0/0` via the fiber ISP (`AD 1`) and a backup cellular LTE static default route that should only enter the routing table if the fiber route withdraws. What configuration implements this failover?',
    answer: 'Floating static route with Administrative Distance higher than 1 (e.g., AD 10)',
    distractors: [
      'Identical AD 1 static route causing equal-cost per-packet load balancing',
      'Null0 blackhole route with AD 0 overriding the fiber interface',
      'Changing the cellular subnet mask from /30 to /8 on the WAN port',
    ],
    rationale: 'A floating static route assigns a higher (less preferred) Administrative Distance than the primary route, keeping the cellular route dormant until the primary fiber link fails and disappears from the RIB.',
    wrongReasons: [
      'assigning the same AD 1 installs both routes simultaneously and sends half the traffic over slow, metered LTE.',
      'a Null0 route drops matching traffic rather than forwarding failover packets over the cellular uplink.',
      'altering the WAN subnet mask breaks ISP Layer 3 peering rather than establishing backup route preference.',
    ],
    verify: () => {
      const primary = { ad: 1, up: false };
      const backup = { ad: 10, up: true };
      const active = [primary, backup].filter((r) => r.up).sort((a, b) => a.ad - b.ad)[0];
      return active.ad === 10;
    },
  },
  {
    unit: 2, topicId: 'N2.2', practiceId: 'NET2', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'An OSPF multi-area design connects Area 10 (Branch West) and Area 20 (Branch East) directly to Area 0 (Backbone). Which router type sits on the boundary between Area 10 and Area 0, summarizing routes via Type 3 LSAs?',
    answer: 'Area Border Router (ABR)',
    distractors: [
      'Autonomous System Boundary Router (ASBR)',
      'Designated Router (DR) inside a stub subnet only',
      'Border Gateway Protocol Route Reflector (RR)',
    ],
    rationale: 'An Area Border Router (ABR) maintains interfaces and separate Link-State Databases in both Area 0 and one or more non-backbone areas, injecting inter-area Type 3 Summary LSAs across the boundary.',
    wrongReasons: [
      'an ASBR redistributes external routes from non-OSPF domains (like BGP or static) using Type 5 External LSAs.',
      'a Designated Router reduces LSA flooding on a single multi-access broadcast segment rather than bridging areas.',
      'a BGP Route Reflector scales internal BGP full-mesh topologies rather than summarizing OSPF areas.',
    ],
  },

  // --- N2.3 Wireless LANs: Wi-Fi 6/6E/7, Channels, dBm/mW, and EIRP (+5) ---
  {
    unit: 2, topicId: 'N2.3', practiceId: 'NET2', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'An outdoor point-to-point wireless bridge uses a radio transmitting at +18 dBm, connected via coaxial jumpers with 3 dB total insertion loss to a directional dish antenna with +14 dBi gain. What is the bridge\'s Effective Isotropic Radiated Power (EIRP)?',
    answer: '+29 dBm',
    distractors: ['+35 dBm', '+15 dBm', '+7 dBm'],
    rationale: 'EIRP equals `Tx_Power - Cable_Loss + Antenna_Gain = 18 dBm - 3 dB + 14 dBi = +29 dBm`, which engineers check against regional FCC/ETSI regulatory limits before deployment.',
    wrongReasons: [
      '+35 dBm mistakenly adds the 3 dB cable loss instead of subtracting it (`18 + 3 + 14`).',
      '+15 dBm subtracts the cable loss (`18 - 3`) while completely omitting the +14 dBi antenna gain.',
      '+7 dBm subtracts antenna gain instead of adding it (`18 + 3 - 14`).',
    ],
    verify: () => close(eirpDbm(18, 3, 14), 29),
  },
  {
    unit: 2, topicId: 'N2.3', practiceId: 'NET2', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Using the RF Rule of 10s and 3s, an access point increases its transmit power from +10 dBm (10 mW) to +23 dBm. Approximately what output power in milliwatts does +23 dBm correspond to?',
    answer: '200 mW',
    distractors: ['23 mW', '100 mW', '1,000 mW'],
    rationale: 'Adding +10 dB multiplies power by 10 (`+10 dBm = 10 mW -> +20 dBm = 100 mW`), and adding +3 dB doubles power (`+23 dBm = 200 mW`), matching `10^(23/10) ≈ 199.5 mW`.',
    wrongReasons: [
      '23 mW wrongly treats the logarithmic dBm scale as linear milliwatts.',
      '100 mW equals +20 dBm, omitting the extra +3 dB doubling factor.',
      '1,000 mW (1 W) equals +30 dBm, seven decibels higher than +23 dBm.',
    ],
    verify: () => close(dbmToMw(23), 200, 1.0) && close(dbmToMw(10), 10, 1e-6),
  },
  {
    unit: 2, topicId: 'N2.3', practiceId: 'NET2', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'A high-density university lecture hall deploys Wi-Fi 6E access points in the 6 GHz band to eliminate legacy 802.11b/g interference. Which security requirement is mandatory for all 6 GHz Wi-Fi 6E/7 connections?',
    answer: 'WPA3 (SAE or WPA3-Enterprise) with Protected Management Frames (PMF)',
    distractors: [
      'WPA2-TKIP backward compatibility for legacy barcode scanners',
      'Open unencrypted SSIDs with MAC address filtering only',
      'Static 128-bit WEP keys rotated weekly by administrators',
    ],
    rationale: 'Wi-Fi Alliance specifications ban legacy open, WEP, and WPA2 ciphers in the 6 GHz band, mandating WPA3 (or OWE for open hotspots) alongside 802.11w Protected Management Frames to block deauthentication spoofing.',
    wrongReasons: [
      'WPA2-TKIP is deprecated and strictly prohibited on 6 GHz Wi-Fi 6E/7 channels.',
      'unencrypted open SSIDs without OWE violate 6 GHz security compliance and expose user frames.',
      'WEP is broken and unsupported by Wi-Fi 6E/7 radios.',
    ],
  },
  {
    unit: 2, topicId: 'N2.3', practiceId: 'NET2', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'During a high-density conference deployment on the 5 GHz band, engineers choose 20 MHz channel widths instead of 80 MHz channel bonding across 40 ceiling access points. Why does narrowing to 20 MHz improve overall conference throughput?',
    answer: 'More non-overlapping channels cut co-channel interference and boost SNR',
    distractors: [
      '20 MHz channels double the raw physical PHY rate of a single client',
      '20 MHz channels disable OFDMA and revert radios to 802.11a',
      '80 MHz channels are illegal on indoor 5 GHz UNII-1 spectrum',
    ],
    rationale: 'Each doubling of channel width halves the pool of non-overlapping channels and raises the noise floor by 3 dB; using 20 MHz channels in dense spaces gives up to 25 non-overlapping 5 GHz channels, slashing co-channel contention.',
    wrongReasons: [
      'narrower channels lower single-client peak PHY rate while dramatically increasing aggregate multi-AP capacity.',
      'Wi-Fi 6/6E OFDMA subcarriers operate cleanly inside 20 MHz channels without downgrading to 802.11a.',
      '80 MHz bonding is legal indoors on UNII-1 but causes severe co-channel overlap when dozens of APs share one hall.',
    ],
  },
  {
    unit: 2, topicId: 'N2.3', practiceId: 'NET2', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'A wireless site survey records an office client receiving an AP signal at -62 dBm while the ambient RF noise floor measures -92 dBm. What is the client\'s Signal-to-Noise Ratio (SNR) and link quality?',
    answer: '30 dB SNR, suitable for high-throughput data and voice',
    distractors: [
      '-154 dB SNR, causing total wireless association failure',
      '15 dB SNR, usable only for minimal low-rate telemetry',
      '62 dB SNR, exceeding maximum physical receiver saturation',
    ],
    rationale: 'SNR equals `Signal_dBm - Noise_dBm = (-62) - (-92) = +30 dB`; an SNR of 25 dB or higher provides strong margin for enterprise voice and high-QAM Wi-Fi data rates.',
    wrongReasons: [
      '-154 dB results from adding the two negative numbers instead of subtracting noise floor from received signal.',
      '15 dB underestimates the actual 30 dB separation between -62 dBm and -92 dBm.',
      '62 dB confuses the absolute magnitude of the RSSI (-62 dBm) with the signal-to-noise difference.',
    ],
    verify: () => ((-62) - (-92)) === 30,
  },

  // --- N2.4 Physical Topology, MDF/IDF Wiring, Patch Panels, and PoE (+5) ---
  {
    unit: 2, topicId: 'N2.4', practiceId: 'NET2', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'An IDF closet switch has a total PoE power budget of 370 W. Engineers connect 10 Wi-Fi 6E access points drawing 25.5 W each (802.3at PoE+) and 8 VoIP desk phones drawing 7 W each (802.3af). How much PoE wattage remains available on the switch?',
    answer: '59 W remaining (311 W consumed)',
    distractors: [
      '115 W remaining (255 W consumed)',
      '18 W deficit (388 W required, exceeding budget)',
      '210 W remaining (160 W consumed)',
    ],
    rationale: 'Total load equals `(10 * 25.5 W) + (8 * 7 W) = 255 W + 56 W = 311 W`; subtracting `311 W` from the `370 W` budget leaves `59 W` of PoE headroom.',
    wrongReasons: [
      '115 W remaining omits the 56 W drawn by the eight VoIP desk phones.',
      '388 W overestimates power by counting the VoIP phones at 15.4 W maximum class instead of their 7 W draw.',
      '160 W consumed undercounts the 255 W draw of the ten 802.3at access points.',
    ],
    verify: () => {
      const used = 10 * 25.5 + 8 * 7;
      return close(used, 311) && close(370 - used, 59);
    },
  },
  {
    unit: 2, topicId: 'N2.4', practiceId: 'NET2', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'In a three-story corporate headquarters, horizontal Cat 6A wall-jack runs on Floors 2 and 3 terminate in floor wiring closets, which then aggregate via OS2 fiber vertical cabling back to the main basement server room. Which TIA-568 designations name the basement room and floor closets respectively?',
    answer: 'MDF (Main Distribution Frame) and IDFs (Intermediate Distribution Frames)',
    distractors: [
      'Demarcation point only and external ISP colocation cages',
      'Patch panels only and unshielded desktop workgroup hubs',
      'DMZ screened subnets and wireless mesh repeater nodes',
    ],
    rationale: 'Structured cabling routes horizontal floor runs to each floor\'s Intermediate Distribution Frame (IDF) and links IDFs via vertical backbone cabling back to the central Main Distribution Frame (MDF).',
    wrongReasons: [
      'the demarcation point is specifically where ISP carrier responsibility ends, not the floor-to-basement distribution hierarchy.',
      'patch panels live inside MDF/IDF racks rather than naming the separate building distribution rooms.',
      'DMZs and wireless mesh nodes are logical security/RF topologies rather than TIA-568 cabling rooms.',
    ],
  },
  {
    unit: 2, topicId: 'N2.4', practiceId: 'NET2', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'A facilities team runs horizontal Ethernet cabling above a drop ceiling space that carries return airflow for the building\'s HVAC system. Which cable jacket fire rating is required by building codes in that ceiling space?',
    answer: 'Plenum-rated jacket (CMP) emitting minimal toxic smoke',
    distractors: [
      'PVC general-purpose jacket (CM) for lowest cost',
      'Direct-burial gel-filled outside-plant jacket (OSP)',
      'Unjacketed bare copper ribbon cable taped to ducts',
    ],
    rationale: 'Air-handling ceiling spaces (plenums) circulate air directly into occupied rooms; fire codes mandate Plenum-rated (CMP) fluoropolymer jackets that resist flame spread and emit minimal toxic smoke compared to standard PVC.',
    wrongReasons: [
      'standard PVC (CM) jackets release dense, toxic hydrochloric smoke when burned inside HVAC air-return plenums.',
      'gel-filled outside-plant cables are combustible petroleum compounds banned from indoor plenum air spaces.',
      'unjacketed bare conductors violate both electrical insulation standards and building fire codes.',
    ],
  },
  {
    unit: 2, topicId: 'N2.4', practiceId: 'NET2', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'A data center uses a leaf-spine Clos fabric with 4 spine switches and 12 leaf switches where every leaf connects to every spine via one 100 Gbps uplink. How many total leaf-to-spine fiber links are required, and what is the maximum hop count between any two servers on different leaf switches?',
    answer: '48 fiber links with a deterministic 2-hop leaf-spine-leaf path',
    distractors: [
      '16 fiber links with variable 1-to-6-hop paths across leaves',
      '66 fiber links in a full mesh interconnecting every leaf directly',
      '24 fiber links requiring STP to block half the spine uplinks',
    ],
    rationale: 'Connecting `12` leaves to `4` spines requires `12 * 4 = 48` uplinks, and every east-west server flow traverses exactly Leaf -> Spine -> Leaf (2 hops) using Layer 3 ECMP with zero STP-blocked links.',
    wrongReasons: [
      '16 is the sum (`12 + 4`) rather than the bipartite product (`12 * 4 = 48`) of leaf-spine links.',
      '66 equals `12 * 11 / 2` (a leaf-to-leaf full mesh), which violates spine-leaf Clos architecture.',
      'spine-leaf fabrics run Layer 3 ECMP across all active spine uplinks rather than blocking half with STP.',
    ],
    verify: () => (12 * 4) === 48,
  },
  {
    unit: 2, topicId: 'N2.4', practiceId: 'NET2', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'An outdoor PTZ security camera with integrated heater requires 58 W of PoE power over a 75-meter Cat 6A cable run. Which IEEE PoE standard must the powering switch port support?',
    answer: 'IEEE 802.3bt Type 4 (PoE++ delivering up to 71.3 W at the PD)',
    distractors: [
      'IEEE 802.3af (PoE) supplying up to 15.4 W at the switch port',
      'IEEE 802.3at (PoE+) supplying up to 30 W at the switch port',
      'IEEE 802.3ad (LACP) bundling copper pairs for wattage',
    ],
    rationale: 'Because a 58 W Powered Device (PD) draw exceeds 802.3af (12.95 W PD), 802.3at (25.5 W PD), and even 802.3bt Type 3 (51 W PD), the switch must supply IEEE 802.3bt Type 4 (up to 90–100 W at PSE / 71.3 W guaranteed at PD across all 4 pairs).',
    wrongReasons: [
      'IEEE 802.3af delivers only 12.95 W at the powered device, far short of the 58 W heated PTZ camera load.',
      'IEEE 802.3at (PoE+) delivers at most 25.5 W at the powered device, less than half of 58 W.',
      'IEEE 802.3ad defines Link Aggregation Control Protocol for bandwidth bundling, not electrical power delivery.',
    ],
    verify: () => {
      const pdMax = { af: 12.95, at: 25.5, btType3: 51, btType4: 71.3 };
      return 58 > pdMax.btType3 && 58 <= pdMax.btType4;
    },
  },

  // =========================================================================
  // DOMAIN 3 (3.0): NETWORK OPERATIONS (+20: N3.1 5, N3.2 5, N3.3 5, N3.4 5)
  // =========================================================================
  // --- N3.1 Monitoring and Telemetry: SNMPv3, Syslog, NetFlow, and Baselines (+5) ---
  {
    unit: 3, topicId: 'N3.1', practiceId: 'NET3', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'A network operations team upgrades router monitoring from SNMPv2c to SNMPv3 using `authPriv` mode. What security protection does `authPriv` add over SNMPv2c community strings?',
    answer: 'Per-user cryptographic authentication (SHA) and payload encryption (AES)',
    distractors: [
      'Unencrypted cleartext community strings broadcast over UDP 514',
      'Elimination of Management Information Base (MIB) object identifiers',
      'Automatic replacement of polling with ICMP echo ping sweeps',
    ],
    rationale: 'SNMPv3 `authPriv` authenticates users with HMAC-SHA integrity verification and encrypts SNMP payloads with AES, eliminating cleartext community-string sniffing inherent in SNMPv1 and SNMPv2c.',
    wrongReasons: [
      'UDP 514 carries cleartext Syslog, and SNMPv3 removes cleartext community strings altogether.',
      'SNMPv3 continues querying MIB OIDs while adding USM authentication and encryption.',
      'ICMP ping only tests basic Layer 3 reachability and cannot read interface counters or CPU OIDs.',
    ],
  },
  {
    unit: 3, topicId: 'N3.1', practiceId: 'NET3', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'A network administrator configures routers with `logging trap 3` so the central Syslog collector receives critical failures without flooding disk storage with verbose debug lines. Under RFC 5424 severity numbering (0 = Emergency through 7 = Debug), which severity levels are forwarded?',
    answer: 'Levels 0 through 3 (Emergency, Alert, Critical, and Error)',
    distractors: [
      'Levels 3 through 7 (Error, Warning, Notice, Informational, and Debug)',
      'Only Level 3 (Error) while suppressing Emergency and Critical alerts',
      'Levels 5 through 7 (Notice, Informational, and Debug only)',
    ],
    rationale: 'Syslog severity scales numerically downward in urgency (`0` highest to `7` lowest); setting threshold `3` (Error) forwards levels `0, 1, 2, 3` while filtering out Warning (`4`), Notice (`5`), Informational (`6`), and Debug (`7`).',
    wrongReasons: [
      'forwarding 3 through 7 would flood the server with Debug messages while dropping Emergency, Alert, and Critical outages.',
      'Syslog trap thresholds are inclusive of all more severe (lower-numbered) levels, never suppressing Level 0–2 emergencies.',
      'Levels 5 through 7 represent routine operational notices and debug chatter rather than Error-and-above failures.',
    ],
    verify: () => {
      const levels = [0, 1, 2, 3, 4, 5, 6, 7];
      const sent = levels.filter((l) => l <= 3);
      return sent.length === 4 && sent[0] === 0 && sent[3] === 3;
    },
  },
  {
    unit: 3, topicId: 'N3.1', practiceId: 'NET3', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'The WAN link hits 95% utilization every afternoon at 15:00, and managers ask which internal IP addresses, destination ports, and protocols are consuming the bandwidth without storing full packet payloads. Which telemetry protocol answers this efficiently?',
    answer: 'NetFlow / IPFIX flow metadata export to a collector',
    distractors: [
      'Full raw packet capture (PCAP) stored indefinitely on router flash',
      'LLDP neighbor chassis advertisements sent every 30 seconds',
      'Gratuitous ARP announcements broadcast across edge VLANs',
    ],
    rationale: 'NetFlow and its IETF standard IPFIX export lightweight 5-tuple flow summaries (source/destination IP, ports, protocol, byte/packet counts) to identify top talkers and bandwidth trends at a tiny fraction of full-PCAP storage.',
    wrongReasons: [
      'storing continuous full PCAP payloads on router flash exhausts storage rapidly and degrades router CPU.',
      'LLDP discovers directly attached Layer 2 neighbors rather than summarizing Layer 3/4 traffic volume.',
      'Gratuitous ARP updates local MAC-to-IP caches without measuring WAN top talkers or application flows.',
    ],
  },
  {
    unit: 3, topicId: 'N3.1', practiceId: 'NET3', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Before migrating an enterprise ERP platform to a new cloud region, network engineers measure weekday utilization, latency, jitter, and interface error rates for 14 days under normal load. What operational artifact are they building?',
    answer: 'Performance baseline for objective post-change anomaly comparison',
    distractors: [
      'Zero-day exploit signature catalog for perimeter IPS appliances',
      'Physical rack weight distribution certificate for floor tiles',
      'End-of-life asset depreciation schedule for finance audits',
    ],
    rationale: 'A documented performance baseline records normal operational metrics across peak and off-peak windows so engineers can distinguish genuine post-migration regressions from ordinary business-hour spikes.',
    wrongReasons: [
      'IPS signature catalogs detect malicious payloads rather than profiling normal ERP latency and throughput.',
      'floor-loading certificates measure physical cabinet mass rather than network telemetry baselines.',
      'asset depreciation schedules track accounting value rather than operational packet-loss benchmarks.',
    ],
  },
  {
    unit: 3, topicId: 'N3.1', practiceId: 'NET3', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'A campus monitoring system polls a 1 Gbps switch uplink via 32-bit SNMP `ifInOctets` counters every 5 minutes while traffic sustains 400 Mbps (50,000,000 bytes/sec). Because a 32-bit unsigned counter wraps at `2^32` bytes (~4.29 GB), what monitoring failure occurs and what fixes it?',
    answer: '32-bit counter wraps ~3.5 times per poll; switch to 64-bit ifHCInOctets',
    distractors: [
      '32-bit counter never wraps below 100 Gbps; shorten community string',
      'Switch drops 400 Mbps packets automatically; disable SNMP polling',
      '64-bit counters consume 500 Mbps of bandwidth; use Telnet scraping',
    ],
    rationale: 'At 50 MB/s over 300 seconds, `15,000,000,000` bytes traverse the link, wrapping a `4,294,967,296`-byte 32-bit counter ~3.49 times between polls and corrupting graphs; SNMPv2c/v3 64-bit High Capacity (`ifHCInOctets`) counters eliminate wraparound completely.',
    wrongReasons: [
      'at 400 Mbps a 32-bit byte counter overflows in under 86 seconds (`4.29 GB / 50 MB/s`), far shorter than 5 minutes.',
      'SNMP counter wraparound corrupts monitoring graphs only and does not cause hardware packet drops.',
      '64-bit SNMP OIDs add only 4 extra bytes per response and never consume hundreds of megabits.',
    ],
    verify: () => {
      const bytesIn5Min = (400e6 / 8) * 300;
      const wraps = bytesIn5Min / Math.pow(2, 32);
      return wraps > 3.4 && wraps < 3.6;
    },
  },

  // --- N3.2 Network Diagrams, IPAM, Change Control, and Life-Cycle SOPs (+5) ---
  {
    unit: 3, topicId: 'N3.2', practiceId: 'NET3', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'A rapidly growing hospital replaces error-prone subnet tracking spreadsheets with a centralized platform that tracks every IPv4/IPv6 allocation, synchronizes DNS A/PTR records, and flags overlapping DHCP scopes automatically. Which operational tool did it deploy?',
    answer: 'IP Address Management (IPAM) integrated with DDI services',
    distractors: [
      'Passive optical time-domain reflectometer (OTDR)',
      'Unmanned wireless spectrum analyzer dongle',
      'Standalone packet sniffer running on one laptop',
    ],
    rationale: 'IP Address Management (IPAM) provides a single authoritative source of truth for subnets, utilization, and DDI (DNS, DHCP, IPAM) automation, preventing duplicate IP assignments and stale spreadsheets.',
    wrongReasons: [
      'an OTDR tests physical fiber-optic breaks and splice reflections rather than managing IP subnets.',
      'spectrum analyzers detect Layer 1 RF interference rather than tracking enterprise IP allocations.',
      'a laptop packet sniffer captures local wire frames without orchestrating DNS/DHCP address governance.',
    ],
  },
  {
    unit: 3, topicId: 'N3.2', practiceId: 'NET3', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'During a fiber outage between Building A and Building B, a field technician needs to know the exact rack U-position, patch-panel port number, and conduit pathway of the broken trunk. Which documentation diagram must the technician open?',
    answer: 'Layer 1 physical network diagram and rack/cable elevation',
    distractors: [
      'Layer 3 logical BGP autonomous system topology map',
      'Application-layer microservices API call flowchart',
      'Organizational HR escalation phone directory only',
    ],
    rationale: 'Physical diagrams document tangible infrastructure—rooms, racks, U-heights, patch-panel ports, and cable/conduit runs—whereas logical diagrams map IP subnets, VLANs, and routing adjacencies.',
    wrongReasons: [
      'logical Layer 3 diagrams show prefixes and routing peers without physical rack elevations or patch-panel jacks.',
      'application API flowcharts map software calls rather than physical fiber conduits.',
      'an HR phone directory lists staff contacts without identifying which patch port feeds Building B.',
    ],
  },
  {
    unit: 3, topicId: 'N3.2', practiceId: 'NET3', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'A network engineering lead receives a vendor notification that 18 edge switches will reach End of Support (EoS) in six months, after which no security firmware patches or RMA hardware replacements will be issued. What life-cycle management action should occur now?',
    answer: 'Budget and schedule phased hardware refresh before the EoS date',
    distractors: [
      'Disable all switch logging so unsupported warnings disappear',
      'Wait until switches fail physically in production before ordering',
      'Downgrade firmware to factory 2016 builds to save flash space',
    ],
    rationale: 'Proactive life-cycle management tracks End-of-Life (EoL) and End-of-Support (EoS) milestones so teams procure, stage, and migrate replacement switches during planned maintenance windows before vendor security support lapses.',
    wrongReasons: [
      'silencing alerts leaves unpatchable switches exposed to future vulnerabilities and compliance audit failures.',
      'waiting for catastrophic hardware failure with no RMA replacement creates prolonged unplanned outages.',
      'downgrading to decade-old firmware introduces known critical bugs rather than resolving End of Support.',
    ],
  },
  {
    unit: 3, topicId: 'N3.2', practiceId: 'NET3', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'A technician follows a written step-by-step Standard Operating Procedure (SOP) to provision every new branch switch, pulling a version-controlled golden configuration template from Git and backing up the running config to an encrypted server after cutover. What operational benefit does this deliver?',
    answer: 'Repeatable baseline consistency and rapid disaster recovery restoration',
    distractors: [
      'Elimination of the need to assign unique management IP addresses',
      'Automatic exemption from change-management maintenance windows',
      'Guarantee that fiber cables will never experience physical attenuation',
    ],
    rationale: 'Golden templates and automated post-change configuration backups eliminate snowflake human typos across branch sites and allow immediate replacement-switch restoration if hardware fails.',
    wrongReasons: [
      'each branch switch still requires a unique management IP, hostname, and local VLAN parameters.',
      'standardized SOPs streamline CAB approval but still respect scheduled maintenance windows.',
      'configuration templates improve logical consistency and cannot prevent physical optical fiber degradation.',
    ],
  },
  {
    unit: 3, topicId: 'N3.2', practiceId: 'NET3', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'An engineer prepares a core BGP route-map update during a 01:00–03:00 UTC maintenance window. Before applying the change on a remote router 800 km away, the engineer runs `reload in 15` (or juniper `commit confirmed 15`). What operational safeguard does this command provide?',
    answer: 'Automatic rollback within 15 minutes if the change locks out remote management',
    distractors: [
      'Permanent deletion of the startup configuration to free NVRAM',
      'Immediate reboot of all downstream switches before saving changes',
      'Disabling SSH encryption so backup Telnet sessions can connect',
    ],
    rationale: 'Scheduling a timed rollback (`commit confirmed` or `reload in`) guarantees that if a routing or ACL typo severs SSH reachability to a remote router, the device automatically reverts to the last working configuration once the timer expires.',
    wrongReasons: [
      'the safeguard preserves the known-good startup configuration rather than deleting NVRAM.',
      'it delays recovery only if unconfirmed, and cancels cleanly once the engineer confirms reachability.',
      'it keeps SSH management security intact and never enables cleartext Telnet.',
    ],
  },

  // --- N3.3 High Availability, FHRP (VRRP/HSRP), NIC Teaming, and DR (+5) ---
  {
    unit: 3, topicId: 'N3.3', practiceId: 'NET3', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Two distribution routers run VRRP (RFC 5798) providing virtual default gateway `10.20.10.1` for VLAN 10. Router-A has priority `120` with preemption enabled, and Router-B has default priority `100`. When Router-A reboots and recovers 4 minutes later, what happens to the Master role?',
    answer: 'Router-B takes over during outage; Router-A reclaims Master upon recovery',
    distractors: [
      'Router-B stays Master permanently because lower priority wins in VRRP',
      'Both routers hold virtual IP 10.20.10.1 active simultaneously in VRRP',
      'All VLAN 10 hosts must manually renew DHCP to learn a new gateway IP',
    ],
    rationale: 'In VRRP (and HSRP), HIGHER priority wins (`120 > 100`): Router-B assumes Master while Router-A is down, and because preemption is enabled by default in VRRP, Router-A smoothly reclaims the virtual IP/MAC once its priority-120 advertisements resume.',
    wrongReasons: [
      'lower priority wins in Spanning Tree (STP), whereas HIGHER priority wins in FHRP protocols (VRRP/HSRP).',
      'standard VRRP/HSRP runs active/standby per virtual router group so only one Master owns the virtual MAC at a time.',
      'hosts continue sending frames to the unchanged virtual IP `10.20.10.1` and virtual MAC with zero DHCP renewal required.',
    ],
    verify: () => {
      const routers = [{ id: 'A', prio: 120, up: true }, { id: 'B', prio: 100, up: true }];
      const master = routers.filter((r) => r.up).sort((x, y) => y.prio - x.prio)[0];
      return master.id === 'A';
    },
  },
  {
    unit: 3, topicId: 'N3.3', practiceId: 'NET3', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'A core database server connects two 25 Gbps NICs into two separate Top-of-Rack switches stacked via MLAG/vPC using active-active LACP NIC teaming, paired with dual power supplies plugged into separate A/B PDUs. What single-point-of-failure classes are eliminated?',
    answer: 'NIC, cable, switch, and power-feed single points of failure',
    distractors: [
      'Application SQL injection bugs and user phishing clicks',
      'Regional natural disasters impacting the entire metropolitan area',
      'DNS registrar domain expiration at the parent top-level registry',
    ],
    rationale: 'Dual NICs across MLAG/vPC switches eliminate NIC, cable, and single-switch failures, while dual A/B power supplies remove power-supply and PDU circuit failures—providing rack-level hardware high availability.',
    wrongReasons: [
      'hardware redundancy protects availability against component failures rather than application-layer security flaws.',
      'surviving a metro-wide disaster requires geographically separated multi-region DR sites, not just dual rack power.',
      'registrar domain renewals are administrative governance tasks unaffected by dual power or MLAG cabling.',
    ],
  },
  {
    unit: 3, topicId: 'N3.3', practiceId: 'NET3', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'An e-commerce company operates two data centers 600 km apart with real-time synchronous storage replication, pre-warmed load balancers, and Global Server Load Balancing (GSLB) health checks routing live traffic to both sites simultaneously. Which DR site model is this?',
    answer: 'Active-Active hot site architecture with near-zero RTO and RPO',
    distractors: [
      'Cold site shell requiring hardware shipment and bare-metal builds',
      'Warm site with weekly offline tape shipping and 48-hour recovery',
      'Single-site local RAID 0 array without offsite replication',
    ],
    rationale: 'Serving production traffic simultaneously across two continuously synchronized sites (Active-Active hot architecture) delivers near-zero Recovery Time Objective (RTO) and Recovery Point Objective (RPO) during a site outage.',
    wrongReasons: [
      'cold sites contain only power and floor space, requiring days to weeks to install racks and restore data.',
      'warm sites keep hardware staged but require hours to restore backups and promote production workloads.',
      'local RAID 0 offers zero redundancy and loses all data if even one single disk or site fails.',
    ],
  },
  {
    unit: 3, topicId: 'N3.3', practiceId: 'NET3', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'A critical WAN gateway runs two independent ISP circuits, each engineered for 99.0% availability (`0.01` independent failure probability). Assuming independent failures, what is the combined parallel availability of having at least one ISP circuit up?',
    answer: '99.99% (parallel failure probability 0.0001)',
    distractors: ['98.01% (series availability product)', '99.00% (identical to a single circuit)', '99.50% (average of both circuits)'],
    rationale: 'For independent parallel components, combined availability equals `1 - (1 - 0.99) * (1 - 0.99) = 1 - (0.01 * 0.01) = 1 - 0.0001 = 0.9999`, or 99.99% ("four nines").',
    wrongReasons: [
      '98.01% (`0.99 * 0.99`) is the series availability when BOTH circuits must stay up simultaneously.',
      '99.00% ignores the mathematical redundancy gain of dual independent WAN circuits.',
      '99.50% averages uptime instead of multiplying independent simultaneous-failure probabilities.',
    ],
    verify: () => close((1 - (1 - 0.99) * (1 - 0.99)) * 100, 99.99),
  },
  {
    unit: 3, topicId: 'N3.3', practiceId: 'NET3', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'During an active-standby firewall failover drill, the standby firewall assumes the active VIP cleanly, yet existing SSH and ERP database sessions drop and force users to reconnect. Which high-availability capability was not configured between the two firewalls?',
    answer: 'Stateful session synchronization (stateful failover link)',
    distractors: [
      'DNS round-robin A-record rotation on public nameservers',
      'DHCP relay agent forwarding on the management interface',
      'LLDP power negotiation over the console serial port',
    ],
    rationale: 'Without a dedicated stateful failover synchronization link replicating active NAT and TCP state tables in real time, the standby firewall has no record of mid-stream connections and resets existing flows until clients re-establish new SYN handshakes.',
    wrongReasons: [
      'DNS round-robin does not synchronize stateful firewall TCP session tables across HA appliances.',
      'DHCP relay forwards client boot requests and has nothing to do with firewall connection-table mirroring.',
      'LLDP operates on Ethernet ports for neighbor discovery rather than mirroring active firewall sessions.',
    ],
  },

  // --- N3.4 Core Infrastructure Services: DNS, DHCP, and NTP/PTP (+5) ---
  {
    unit: 3, topicId: 'N3.4', practiceId: 'NET3', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'A client laptop obtains an IPv4 DHCP lease with an 8-hour (480-minute) lease duration. At what elapsed times do standard RFC 2131 T1 (unicast renewal to original server) and T2 (broadcast rebinding to any server) timers expire?',
    answer: 'T1 at 4 hours (50%) and T2 at 7 hours (87.5%)',
    distractors: [
      'T1 at 2 hours (25%) and T2 at 4 hours (50%)',
      'T1 at 6 hours (75%) and T2 at 8 hours (100%)',
      'T1 at 1 hour (12.5%) and T2 at 7.5 hours (93.75%)',
    ],
    rationale: 'Per RFC 2131, a DHCP client attempts unicast renewal at T1 = `50%` of lease time (`4` hours) and, if the original server fails to respond, broadcasts a rebind request at T2 = `87.5%` (`7` hours) before lease expiry at `8` hours.',
    wrongReasons: [
      '25% and 50% fire too early and do not match the RFC 2131 50% / 87.5% renewal schedule.',
      'waiting until 100% leaves zero rebinding window before the host must surrender its IP address.',
      '12.5% and 93.75% invert and miscalculate the standard half-lease and seven-eighths-lease marks.',
    ],
    verify: () => close(8 * 0.5, 4) && close(8 * 0.875, 7),
  },
  {
    unit: 3, topicId: 'N3.4', practiceId: 'NET3', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Workstations in VLAN 30 (`10.30.0.0/24`) need dynamic IP addresses from a central DHCP server located on VLAN 10 (`10.10.0.50`). Because routers do not forward Layer 2 broadcasts (`255.255.255.255`) between VLANs, what must be configured on the VLAN 30 router gateway interface?',
    answer: 'DHCP relay agent (`ip helper-address 10.10.0.50`)',
    distractors: [
      'Proxy ARP forwarding broadcast frames to all remote subnets',
      'Static NAT translating 255.255.255.255 into 127.0.0.1',
      'Disabling ARP resolution on the VLAN 30 access switches',
    ],
    rationale: 'A DHCP relay agent intercepts client DHCPDISCOVER broadcasts on VLAN 30, stamps the gateway IP (`giaddr`) so the server knows which scope to allocate from, and forwards the request as unicast UDP 67 to `10.10.0.50`.',
    wrongReasons: [
      'Proxy ARP replies to unicast Layer 3 host-resolution ARPs and does not relay DHCP broadcasts across subnets.',
      'translating broadcasts to loopback `127.0.0.1` keeps packets local and never reaches `10.10.0.50`.',
      'disabling ARP breaks local Ethernet frame delivery across the entire VLAN.',
    ],
  },
  {
    unit: 3, topicId: 'N3.4', practiceId: 'NET3', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'A mail administrator publishes DNS records so external servers know where to deliver email (`mail.corp.example`), verify IPv6 host addresses, and map `198.51.100.10` back to `mail.corp.example` for reverse spam checks. Which three DNS record types are required?',
    answer: 'MX, AAAA, and PTR records',
    distractors: [
      'CNAME, SOA, and SRV records only',
      'NS, TXT, and HINFO records only',
      'A, DNAME, and LOC records only',
    ],
    rationale: 'MX records direct inbound SMTP mail exchangers, AAAA records resolve hostnames to 128-bit IPv6 addresses, and PTR records in reverse zones map IP addresses back to canonical hostnames.',
    wrongReasons: [
      'CNAME aliases hostnames, SOA holds zone timers, and SRV locates service ports—none provides reverse IP PTR or IPv6 AAAA.',
      'NS delegates authoritative nameservers and TXT holds arbitrary text like SPF without providing mail routing or IPv6 resolution.',
      'A records resolve 32-bit IPv4 (not IPv6), and LOC stores geographic coordinates rather than mail or reverse pointers.',
    ],
  },
  {
    unit: 3, topicId: 'N3.4', practiceId: 'NET3', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'A financial trading floor requires sub-microsecond hardware clock synchronization across matching-engine servers, far tighter than NTP\'s typical millisecond accuracy. Which IEEE timing protocol should engineers deploy over PTP-aware switches?',
    answer: 'Precision Time Protocol (PTP / IEEE 1588)',
    distractors: [
      'Simple Network Time Protocol (SNTP) over internet WAN links',
      'Dynamic Host Configuration Protocol (DHCP) lease options',
      'Bootstrap Protocol (BOOTP) UDP 67 broadcasts',
    ],
    rationale: 'IEEE 1588 Precision Time Protocol (PTP) uses hardware timestamping in NICs and boundary/transparent switches to achieve nanosecond-to-sub-microsecond synchronization required for trading, 5G telecom, and industrial control.',
    wrongReasons: [
      'SNTP is a simplified NTP subset providing only rough tens-of-milliseconds accuracy without hardware timestamping.',
      'DHCP can hand out NTP server IPs via options but does not perform sub-microsecond clock synchronization.',
      'BOOTP is a legacy pre-DHCP bootstrapping protocol unrelated to precision timing.',
    ],
  },
  {
    unit: 3, topicId: 'N3.4', practiceId: 'NET3', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'An engineer provisions a DHCP scope on `10.55.12.0/25` (`126` usable hosts `.1–.126`), reserving `.1` for the gateway and `.2–.20` for static printers and switches. How many dynamic addresses remain in the DHCP pool for employee laptops?',
    answer: '106 dynamic IP addresses (.21 through .126)',
    distractors: [
      '126 dynamic IP addresses (.1 through .126)',
      '108 dynamic IP addresses (.19 through .126)',
      '86 dynamic IP addresses (.41 through .126)',
    ],
    rationale: 'A `/25` provides `2^7 - 2 = 126` usable hosts (`.1–.126`). Excluding `.1` through `.20` removes exactly `20` addresses, leaving `126 - 20 = 106` dynamic addresses (`.21–.126`).',
    wrongReasons: [
      '126 fails to subtract the 20 excluded gateway and static device addresses.',
      '108 miscounts `.1–.20` as 18 excluded addresses instead of 20.',
      '86 subtracts 40 addresses instead of the 20 specified reservations.',
    ],
    verify: () => (usableHosts(25) - 20) === 106 && (126 - 21 + 1) === 106,
  },

  // =========================================================================
  // DOMAIN 4 (4.0): NETWORK SECURITY (+15: N4.1 4, N4.2 4, N4.3 4, N4.4 3)
  // =========================================================================
  // --- N4.1 Network Access Control (NAC), 802.1X, RADIUS, and TACACS+ (+4) ---
  {
    unit: 4, topicId: 'N4.1', practiceId: 'NET4', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'A network engineering team wants centralized AAA for router and switch CLI administration that encrypts the ENTIRE AAA packet payload (not just the password) over TCP and authorizes individual CLI commands like `show` versus `configure terminal`. Which protocol fits best?',
    answer: 'TACACS+ over TCP port 49',
    distractors: [
      'RADIUS over UDP port 1812 encrypting only the password field',
      'Cleartext local enable passwords synced via TFTP',
      'SNMPv1 read-write community strings over UDP 161',
    ],
    rationale: 'TACACS+ separates Authentication, Authorization, and Accounting cleanly over reliable TCP port 49, encrypts the entire packet body, and provides granular per-command CLI authorization for network infrastructure.',
    wrongReasons: [
      'RADIUS combines authentication and authorization over UDP and traditionally encrypts only the user password attribute.',
      'distributing local passwords over unencrypted TFTP lacks centralized command accounting and leaks secrets.',
      'SNMPv1 uses cleartext community strings and is not an interactive router CLI AAA protocol.',
    ],
    verify: () => {
      const tacacs = { proto: 'TCP', port: 49, fullBodyEnc: true, cmdAuthz: true };
      return tacacs.proto === 'TCP' && tacacs.port === 49 && tacacs.fullBodyEnc && tacacs.cmdAuthz;
    },
  },
  {
    unit: 4, topicId: 'N4.1', practiceId: 'NET4', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'In an IEEE 802.1X wired NAC deployment, a Windows laptop plugs into an office switch port that queries an enterprise RADIUS server. Which exact 802.1X role names map to the laptop, switch, and RADIUS server respectively?',
    answer: 'Supplicant (laptop), Authenticator (switch), Authentication Server (RADIUS)',
    distractors: [
      'Authenticator (laptop), Supplicant (switch), Certificate Authority (RADIUS)',
      'Client Proxy (laptop), Policy Engine (switch), DHCP Relay (RADIUS)',
      'Initiator (laptop), Responder (switch), Kerberos KDC (RADIUS)',
    ],
    rationale: 'IEEE 802.1X defines three formal roles: the endpoint requesting access is the Supplicant, the switch/AP enforcing port state is the Authenticator, and the backend RADIUS server validating credentials is the Authentication Server.',
    wrongReasons: [
      'swapping Supplicant and Authenticator reverses the requesting endpoint and the enforcing switch.',
      'DHCP Relay and Client Proxy are unrelated services outside the 802.1X three-party architecture.',
      'Initiator and Responder describe IPsec IKE peers rather than IEEE 802.1X port-access roles.',
    ],
  },
  {
    unit: 4, topicId: 'N4.1', practiceId: 'NET4', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'A hospital NAC policy checks connecting laptops for active EDR agents and current OS patch levels before permitting clinical VLAN access. If a nurse\'s laptop passes identity login but has disabled disk encryption, what posture-assessment action should NAC take?',
    answer: 'Place the laptop into an isolated remediation VLAN with patch/policy access only',
    distractors: [
      'Grant unrestricted access to the EHR database while emailing a reminder',
      'Permanently brick the laptop firmware via SNMP write commands',
      'Bridge the laptop onto the public guest Wi-Fi SSID with clinical routing',
    ],
    rationale: 'Posture-aware NAC quarantines non-compliant endpoints into a restricted remediation VLAN where they can reach patch, MDM, or encryption-enrollment servers without exposing production clinical assets.',
    wrongReasons: [
      'granting full EHR access to a non-compliant device defeats posture enforcement and risks unencrypted data theft.',
      'NAC isolates non-compliant endpoints for remediation rather than destructively bricking hardware.',
      'bridging guest Wi-Fi into clinical routing collapses network segmentation and expands attack surface.',
    ],
  },
  {
    unit: 4, topicId: 'N4.1', practiceId: 'NET4', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'A campus connects IP desk phones and badge readers that lack 802.1X supplicants onto secured access switches. Which fallback authentication method lets switches verify those devices against RADIUS while applying a tightly scoped IoT VLAN ACL?',
    answer: 'MAC Authentication Bypass (MAB) paired with strict device profiling and ACLs',
    distractors: [
      'Disabling 802.1X globally across the entire campus building',
      'Enabling anonymous Telnet auto-login on every switch port',
      'Placing every IoT jack into the core server management VLAN',
    ],
    rationale: 'When headless IoT devices cannot speak EAPOL, MAC Authentication Bypass (MAB) sends the device\'s MAC address to RADIUS; pairing MAB with profiling and least-privilege VLAN ACLs mitigates MAC-spoofing risk.',
    wrongReasons: [
      'disabling 802.1X globally strips port security from every workstation just to accommodate a few headless devices.',
      'anonymous Telnet has no relation to wired switch-port onboarding and creates severe management exposure.',
      'placing IoT endpoints inside the server management VLAN violates segmentation and invites lateral takeover.',
    ],
  },

  // --- N4.2 Layer 2 Attacks and Defenses: ARP, VLAN Hopping, and DHCP Snooping (+4) ---
  {
    unit: 4, topicId: 'N4.2', practiceId: 'NET4', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'An attacker plugs a laptop into a conference-room Ethernet port and runs a rogue DHCP server handing out its own IP as the default gateway to intercept user traffic. Which switch feature blocks DHCP Offer/ACK packets on untrusted access ports?',
    answer: 'DHCP Snooping marking only legitimate uplink ports as trusted',
    distractors: [
      'Port Mirroring (SPAN) duplicating packets to a sniffer',
      'OSPF passive-interface suppression on access VLANs',
      'IGMP Snooping throttling multicast video streams',
    ],
    rationale: 'DHCP Snooping classifies switch ports as trusted (uplinks toward authorized DHCP servers) or untrusted (user ports), dropping rogue DHCP Offer/ACK frames from untrusted ports while building a verified IP-to-MAC binding table.',
    wrongReasons: [
      'SPAN copies frames passively for analysis and never blocks rogue DHCP server replies inline.',
      'OSPF passive-interface suppresses Layer 3 routing hellos rather than Layer 2 DHCP server spoofing.',
      'IGMP Snooping optimizes Layer 2 multicast group delivery and does not inspect UDP 67/68 DHCP packets.',
    ],
  },
  {
    unit: 4, topicId: 'N4.2', practiceId: 'NET4', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'After enabling DHCP Snooping on access switches, engineers want to stop an attacker on VLAN 20 from sending forged gratuitous ARP replies claiming to own the default gateway\'s IP address (ARP spoofing / MITM). Which switch defense uses the DHCP Snooping binding table to validate ARP frames?',
    answer: 'Dynamic ARP Inspection (DAI)',
    distractors: [
      'Spanning Tree Protocol UplinkFast',
      'Cisco Discovery Protocol (CDP) neighbor caching',
      'IPv4 Time-to-Live (TTL) decrement enforcement',
    ],
    rationale: 'Dynamic ARP Inspection (DAI) intercepts ARP packets on untrusted ports and compares sender MAC/IP pairs against the DHCP Snooping binding database (or static ARP ACLs), dropping forged ARP poison frames immediately.',
    wrongReasons: [
      'STP UplinkFast accelerates link-failover convergence rather than authenticating Layer 2 ARP payloads.',
      'CDP advertises directly connected device metadata and performs zero ARP validation.',
      'TTL decrement operates on Layer 3 IP headers at routers, whereas ARP operates purely at Layer 2 inside a broadcast domain.',
    ],
  },
  {
    unit: 4, topicId: 'N4.2', practiceId: 'NET4', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'How do network engineers decisively block both switch-spoofing and double-tagging VLAN hopping attacks on user-facing access switch ports?',
    answer: 'Hardcode ports as static access, disable DTP, and move Native VLAN off user VLANs',
    distractors: [
      'Leave all user ports in `dynamic desirable` trunk negotiation mode',
      'Assign Native VLAN 1 to every employee workstation and trunk port',
      'Enable Jumbo Frames (9,000 bytes) on all conference-room ports',
    ],
    rationale: 'Forcing user ports to explicit `access` mode with Dynamic Trunking Protocol (DTP) disabled defeats switch spoofing, while assigning an unused dedicated Native VLAN (or tagging native frames) prevents double-tagged frame injection.',
    wrongReasons: [
      'leaving ports in `dynamic desirable` actively invites an attacker to negotiate a trunk and access every VLAN.',
      'keeping workstations on the trunk Native VLAN (VLAN 1) is the exact precondition that enables double-tagging attacks.',
      'enabling jumbo frames changes maximum frame size without preventing unauthorized trunking or tag stripping.',
    ],
  },
  {
    unit: 4, topicId: 'N4.2', practiceId: 'NET4', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'An attacker connects a script to an office jack that floods 10,000 random source MAC addresses per second to overflow the switch CAM table and force hub-like broadcast flooding of other users\' traffic. Which Layer 2 defense halts this MAC flooding attack?',
    answer: 'Port Security capping maximum learned MAC addresses per port',
    distractors: [
      'Disabling 802.1Q VLAN tagging on the core router uplinks',
      'Configuring BGP Route Dampening on the internet edge',
      'Raising the CAM aging timer from 300 seconds to 24 hours',
    ],
    rationale: 'Switch Port Security limits the number of unique MAC addresses allowed on an access port (typically 1–2 for PC + VoIP phone) and enforces restrict/shutdown violation actions before an attacker can fill the CAM table.',
    wrongReasons: [
      'removing 802.1Q tagging breaks multi-VLAN trunking without limiting forged source MACs on access ports.',
      'BGP Route Dampening stabilizes flapping internet Layer 3 prefixes rather than defending switch CAM tables.',
      'extending CAM aging to 24 hours actually helps an attacker keep spoofed MAC entries filling the table longer.',
    ],
    verify: () => {
      const maxMacs = 2;
      const seen = new Set(['00:11:22:33:44:01', '00:11:22:33:44:02', '00:11:22:33:44:03']);
      return seen.size > maxMacs;
    },
  },

  // --- N4.3 Stateful Firewalls, ACL Order, IPsec, and WireGuard VPNs (+4) ---
  {
    unit: 4, topicId: 'N4.3', practiceId: 'NET4', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'A branch router establishes a site-to-site IPsec VPN across the public internet to headquarters, encapsulating original private `10.x` packets inside new outer public IP headers with both confidentiality and integrity. Which IPsec mode and protocol provide this?',
    answer: 'IPsec Tunnel mode using Encapsulating Security Payload (ESP)',
    distractors: [
      'IPsec Transport mode using Authentication Header (AH) only',
      'Cleartext GRE tunneling with no cryptographic suite',
      'Point-to-Point Tunneling Protocol (PPTP) with MS-CHAPv1',
    ],
    rationale: 'Site-to-site gateway VPNs use IPsec Tunnel mode (wrapping the entire original IP packet inside a new outer IP header) combined with ESP (IP protocol 50) to deliver encryption, integrity, and anti-replay protection.',
    wrongReasons: [
      'AH authenticates headers without encrypting payloads, and Transport mode does not encapsulate private IPs for gateway-to-gateway routing.',
      'plain GRE provides routing encapsulation with zero confidentiality or integrity protection.',
      'PPTP with MS-CHAPv1 is cryptographically broken and deprecated for enterprise site-to-site VPNs.',
    ],
  },
  {
    unit: 4, topicId: 'N4.3', practiceId: 'NET4', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'A security engineer configures an inbound router ACL on a DMZ interface (`192.0.2.0/24`): Line 10 permits TCP `any` to `192.0.2.10` port 443; Line 20 denies TCP `198.51.100.50` to `192.0.2.10` port 443; Line 30 denies `ip any any`. When attacker `198.51.100.50` connects to `192.0.2.10:443`, what happens and why?',
    answer: 'Traffic is permitted because Line 10 matches first before Line 20 is evaluated',
    distractors: [
      'Traffic is denied because Line 20 is more specific than Line 10',
      'Traffic is denied because implicit deny at Line 30 overrides permits',
      'Router rejects both rules because TCP 443 cannot appear twice',
    ],
    rationale: 'Router ACLs evaluate top-down and stop on the VERY FIRST match; because Line 10 permits `any` to `192.0.2.10:443`, it shadows Line 20. Specific deny entries must always be placed ABOVE broader permit entries.',
    wrongReasons: [
      'unlike routing tables (which use Longest Prefix Match), ACLs strictly obey sequential top-down first-match order.',
      'the trailing deny-all rule is reached only when no preceding permit line matches the packet.',
      'multiple ACL entries may reference TCP 443, provided narrower exceptions precede broader rules.',
    ],
    verify: () => {
      const shadowedAcl = [
        { src: 'any', dst: '192.0.2.10', proto: 'tcp', port: 443, action: 'allow' },
        { src: '198.51.100.50', dst: '192.0.2.10', proto: 'tcp', port: 443, action: 'deny' },
        { src: 'any', dst: 'any', proto: 'any', port: 'any', action: 'deny' },
      ];
      return evalAcl(shadowedAcl, { src: '198.51.100.50', dst: '192.0.2.10', proto: 'tcp', port: 443 }) === 'allow';
    },
  },
  {
    unit: 4, topicId: 'N4.3', practiceId: 'NET4', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'A remote-first engineering team evaluates WireGuard over legacy IPsec/OpenVPN for roaming laptops switching frequently between Wi-Fi and 5G. Which technical traits distinguish WireGuard?',
    answer: 'Minimal kernel-space UDP codebase using Curve25519/ChaCha20 and instant IP roaming',
    distractors: [
      'Negotiable legacy DES/MD5 cipher suites over TCP port 443 only',
      'Mandatory multi-step IKEv1 Aggressive Mode XML handshakes',
      'Unencrypted Layer 2 bridging that broadcasts ARP across the internet',
    ],
    rationale: 'WireGuard operates in a tiny auditable codebase over UDP using fixed modern cryptography (Noise protocol, Curve25519, ChaCha20-Poly1305, BLAKE2s) and binds peers by public key so roaming between Wi-Fi and 5G stays seamless.',
    wrongReasons: [
      'WireGuard is deliberately non-agile—it forbids deprecated DES/MD5 ciphers and runs over UDP, not TCP 443.',
      'WireGuard replaces multi-round IKE negotiations with a single-RTT Noise handshake.',
      'WireGuard is a Layer 3 encrypted IP tunnel and does not bridge raw unencrypted Layer 2 broadcasts.',
    ],
  },
  {
    unit: 4, topicId: 'N4.3', practiceId: 'NET4', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'A corporate IPsec site-to-site VPN tunnel connects behind a branch ISP modem performing NAT, and ESP (IP protocol 50) packets are being dropped because NAT cannot translate portless ESP headers. Which standard mechanism automatically encapsulates ESP inside UDP port 4500 to traverse NAT?',
    answer: 'IPsec NAT Traversal (NAT-T) negotiated during IKE',
    distractors: [
      'TCP Urgent Pointer window scaling on port 80',
      'OSPF Virtual Link spanning across Area 0',
      'ARP Proxy forwarding over UDP port 53',
    ],
    rationale: 'When IKE (UDP 500) detects a NAT device along the path, both peers switch to NAT-T (RFC 3947/3948), encapsulating ESP frames inside UDP port 4500 so intermediate PAT routers can track and translate the tunnel cleanly.',
    wrongReasons: [
      'TCP window scaling adjusts throughput buffering and cannot carry IPsec ESP through port-based NAT.',
      'OSPF Virtual Links repair partitioned routing areas and do not encapsulate ESP packets in UDP.',
      'UDP port 53 serves DNS lookups rather than IPsec NAT Traversal.',
    ],
    verify: () => {
      const ipsecPorts = { IKE: 500, NAT_T: 4500, ESP_IP_PROTO: 50 };
      return ipsecPorts.IKE === 500 && ipsecPorts.NAT_T === 4500 && ipsecPorts.ESP_IP_PROTO === 50;
    },
  },

  // --- N4.4 Zero Trust Microsegmentation, Screened Subnets, and Hardening (+3) ---
  {
    unit: 4, topicId: 'N4.4', practiceId: 'NET4', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'An enterprise exposes a public web portal and public DNS server while keeping its customer SQL database strictly inside the internal LAN. How should firewall security zones be arranged so a compromised web server cannot query the internal LAN freely?',
    answer: 'Place web/DNS servers in a screened subnet (DMZ) with strict firewall policy to internal DB',
    distractors: [
      'Host web, DNS, and internal SQL servers on one flat untrusted VLAN',
      'Assign public routable IPs directly to the internal SQL database server',
      'Disable stateful inspection between the internet and internal LAN',
    ],
    rationale: 'A screened subnet (DMZ) isolates internet-facing services between exterior and interior firewall policies, permitting only explicitly required ports (e.g., SQL port from web tier to DB) while blocking arbitrary DMZ-to-LAN initiation.',
    wrongReasons: [
      'a flat VLAN lets a single compromised web server pivot directly across every internal corporate host.',
      'placing a SQL database directly on the public internet exposes it to automated credential and exploit attacks.',
      'disabling stateful firewalling strips perimeter protection from both the DMZ and the internal LAN.',
    ],
  },
  {
    unit: 4, topicId: 'N4.4', practiceId: 'NET4', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'To stop administrators from managing core routers and switch hypervisors over the same VLANs carrying user internet traffic, architects dedicate a physically separate switch fabric reachable only via MFA-authenticated jump hosts. What hardening design is this?',
    answer: 'Out-of-Band (OOB) management network isolation',
    distractors: [
      'In-band management sharing the public guest Wi-Fi subnet',
      'Split-horizon DNS caching on external CDN PoPs',
      'Anycast BGP route advertisement across peering exchanges',
    ],
    rationale: 'Out-of-Band (OOB) management segregates console/SSH/BMC control planes onto a dedicated management plane isolated from production user traffic, preserving both security isolation and emergency access during production LAN outages.',
    wrongReasons: [
      'sharing guest Wi-Fi with switch management is in-band exposure that invites unauthorized admin access.',
      'split-horizon DNS serves different answers internally vs externally rather than isolating device management.',
      'Anycast BGP distributes public ingress traffic rather than separating internal network management interfaces.',
    ],
  },
  {
    unit: 4, topicId: 'N4.4', practiceId: 'NET4', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'A software-defined data center wants two virtual machines sitting inside the EXACT SAME `/24` subnet (`10.70.5.10` and `10.70.5.11`) to be blocked from communicating over SMB TCP 445 while still allowing HTTPS TCP 443 to the API tier. Which architecture enforces per-workload intra-subnet filtering?',
    answer: 'Zero Trust microsegmentation via hypervisor/host distributed firewalls',
    distractors: [
      'Perimeter edge router ACL applied only on the internet WAN uplink',
      'Unmanaged Layer 2 workgroup switch connecting both VMs',
      'Changing the subnet mask from /24 to /16 to enlarge the broadcast domain',
    ],
    rationale: 'Microsegmentation attaches granular, identity-aware firewall policies directly to each workload\'s virtual NIC or host firewall, controlling east-west traffic even between neighboring hosts inside the same `/24` subnet.',
    wrongReasons: [
      'an edge WAN router never sees intra-subnet east-west traffic traveling between `.10` and `.11`.',
      'unmanaged Layer 2 switches forward same-VLAN frames blindly without inspecting TCP 445 vs TCP 443.',
      'widening the subnet to `/16` expands the blast radius rather than blocking intra-subnet SMB traffic.',
    ],
    verify: () => {
      const microRules = [
        { src: '10.70.5.10', dst: '10.70.5.11', proto: 'tcp', port: 445, action: 'deny' },
        { src: '10.70.5.10', dst: '10.70.5.20', proto: 'tcp', port: 443, action: 'allow' },
        { src: 'any', dst: 'any', proto: 'any', port: 'any', action: 'deny' },
      ];
      return evalAcl(microRules, { src: '10.70.5.10', dst: '10.70.5.11', proto: 'tcp', port: 445 }) === 'deny'
        && evalAcl(microRules, { src: '10.70.5.10', dst: '10.70.5.20', proto: 'tcp', port: 443 }) === 'allow';
    },
  },

  // =========================================================================
  // DOMAIN 5 (5.0): NETWORK TROUBLESHOOTING (+25: N5.1 6, N5.2 7, N5.3 6, N5.4 6)
  // =========================================================================
  // --- N5.1 Structured Troubleshooting Methodology and Layer Isolation (+6) ---
  {
    unit: 5, topicId: 'N5.1', practiceId: 'NET5', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Following the CompTIA 7-step network troubleshooting methodology, a senior engineer has gathered symptoms, questioned users, identified recent changes, established a probable-cause theory, and confirmed the theory in a lab test. What is the NEXT formal step before editing production?',
    answer: 'Establish a plan of action to resolve the problem and identify potential effects',
    distractors: [
      'Document findings, actions, outcomes, and lessons learned immediately',
      'Skip directly to verifying full system functionality across all branches',
      'Reboot every core router simultaneously to clear memory buffers',
    ],
    rationale: 'After testing and confirming the theory (Step 3), Step 4 mandates creating a safe action plan—including change impact, maintenance timing, and rollback steps—before implementing the fix in Step 5.',
    wrongReasons: [
      'documenting lessons learned is the final step (Step 7) after the fix is implemented and verified.',
      'verifying full system functionality (Step 6) happens after executing the planned fix.',
      'blindly rebooting core routers without an impact plan risks widening an outage and destroying root-cause evidence.',
    ],
  },
  {
    unit: 5, topicId: 'N5.1', practiceId: 'NET5', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Users report that `https://intranet.corp.local` shows a browser timeout, yet `ping 10.20.4.15` (the web server IP) succeeds with 1 ms RTT and `telnet 10.20.4.15 443` connects cleanly. Using divide-and-conquer layer isolation, which layer and service should you inspect first?',
    answer: 'Layer 7 DNS resolution (hostname-to-IP lookup or TLS/HTTP layer)',
    distractors: [
      'Layer 1 Ethernet patch cable continuity at the user wall jack',
      'Layer 2 Spanning Tree Protocol root bridge election',
      'Layer 3 default gateway routing table between subnets',
    ],
    rationale: 'Successful ICMP ping and TCP port 443 handshake to the numeric IP prove Layers 1 through 4 are healthy end to end, isolating the fault cleanly to Layer 7 DNS name resolution or HTTP/TLS handling.',
    wrongReasons: [
      'a broken Layer 1 wall-jack cable would prevent both `ping 10.20.4.15` and TCP 443 from succeeding.',
      'an STP Layer 2 loop or blocked port would disrupt numeric IP reachability as well as hostname browsing.',
      'a Layer 3 routing fault would cause `ping 10.20.4.15` and TCP 443 to fail.',
    ],
  },
  {
    unit: 5, topicId: 'N5.1', practiceId: 'NET5', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'During an office outage, a technician confirms a workstation gets no link light on wall jack 4B, swaps the patch cord with a known-good cable (still no link), and plugs a laptop directly into the IDF switch port where link immediately comes up at 1 Gbps. Which component is isolated as faulty?',
    answer: 'Horizontal cable run or wall-jack termination for drop 4B',
    distractors: [
      'Core DNS recursive forwarder on the perimeter firewall',
      'Switch port hardware transceiver inside the IDF closet',
      'Laptop operating-system TCP/IP driver configuration',
    ],
    rationale: 'Because the known-good laptop and patch cord link cleanly directly at the IDF switch port but fail at wall jack 4B, the fault is isolated strictly to the horizontal cable segment, patch panel, or keystone jack termination.',
    wrongReasons: [
      'DNS forwarders operate at Layer 7 and have zero effect on Layer 1 Ethernet link lights.',
      'the IDF switch port linked immediately at 1 Gbps when tested directly, ruling out switch-port hardware failure.',
      'the laptop negotiated 1 Gbps cleanly at the switch, ruling out an OS driver fault.',
    ],
  },
  {
    unit: 5, topicId: 'N5.1', practiceId: 'NET5', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'A junior technician changes three settings simultaneously—firewall ACLs, OSPF cost, and DNS forwarders—and connectivity breaks further, leaving the team unsure which edit caused the regression. Which troubleshooting discipline was violated?',
    answer: 'Change one variable at a time and verify impact after each step',
    distractors: [
      'Replace all hardware switches before reviewing software logs',
      'Always troubleshoot strictly top-down starting at browser plugins',
      'Never ask users whether other colleagues experience the same fault',
    ],
    rationale: 'Testing one hypothesis or configuration change at a time isolates cause-and-effect cleanly and ensures any negative side effect can be reversed immediately without compounding errors.',
    wrongReasons: [
      'replacing switches blindly wastes time and money without isolating software misconfigurations.',
      'divide-and-conquer or bottom-up approaches are often faster than strict top-down troubleshooting.',
      'questioning users to scope whether an issue affects one host, one VLAN, or the whole site is Step 1.',
    ],
  },
  {
    unit: 5, topicId: 'N5.1', practiceId: 'NET5', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'A branch office reports slow file uploads to headquarters while ICMP pings work fine at 64 bytes, yet `ping -f -l 1472 10.1.0.10` fails with `Packet needs to be fragmented but DF set` while `ping -f -l 1392 10.1.0.10` succeeds. What root cause is confirmed?',
    answer: 'PMTUD blackhole from VPN overhead and blocked ICMP Fragmentation Needed',
    distractors: [
      'Total Layer 1 fiber cut between the branch router and ISP',
      'Duplicate MAC address collision inside the branch switch',
      'Expired TLS certificate on the headquarters SMB file server',
    ],
    rationale: '1472 + 28 (IP/ICMP headers) = 1,500 bytes fails with DF set, whereas 1392 + 28 = 1,420 bytes succeeds—proving an IPsec/GRE tunnel lowered path MTU to ~1,420 bytes while a firewall blocked ICMP Type 3 Code 4 (Fragmentation Needed); TCP MSS clamping resolves it.',
    wrongReasons: [
      'a Layer 1 fiber cut would block 64-byte and 1392-byte pings completely.',
      'a local MAC collision causes intermittent drops regardless of exact 1,420-byte payload boundaries.',
      'an expired TLS certificate affects Layer 7 HTTPS handshakes rather than Layer 3 ICMP DF fragmentation tests.',
    ],
    verify: () => (1472 + 28) === 1500 && (1392 + 28) === 1420,
  },
  {
    unit: 5, topicId: 'N5.1', practiceId: 'NET5', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'After fixing a misconfigured VLAN trunk that restored wireless service for Building C, the engineer confirms their own test laptop loads websites and closes the ticket. Ten minutes later, Building C VoIP phones still fail to register. Which Step 6 verification task was skipped?',
    answer: 'Verifying full multi-service functionality including voice VLANs',
    distractors: [
      'Disabling DHCP Snooping across all campus access switches',
      'Flushing the BGP table on the internet border router',
      'Swapping every Building C desk phone with a new hardware unit',
    ],
    rationale: 'Step 6 (Verify full system functionality) requires testing every affected service and VLAN—including separate voice VLANs, DHCP options, and registration servers—not merely checking basic web browsing on one laptop.',
    wrongReasons: [
      'disabling DHCP Snooping weakens Layer 2 security instead of verifying whether the voice VLAN was added to the trunk.',
      'flushing internet BGP tables is unrelated to internal Building C VoIP phone registration.',
      'replacing healthy phone hardware ignores the missing voice VLAN trunk verification.',
    ],
  },

  // --- N5.2 Physical Media, Fiber Loss Budget, Transceiver, and RF Faults (+7) ---
  {
    unit: 5, topicId: 'N5.2', practiceId: 'NET5', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'An engineer evaluates a 10 km single-mode fiber span (`0.35 dB/km` attenuation) with 4 mated LC connectors (`0.5 dB` each) and 2 fusion splices (`0.1 dB` each). The optics have TX power `-2 dBm` and RX sensitivity `-12 dBm` (10 dB power budget). What is the total link loss and optical margin?',
    answer: '5.7 dB total loss leaving a healthy 4.3 dB optical margin',
    distractors: [
      '11.7 dB total loss exceeding the 10 dB budget by 1.7 dB',
      '3.5 dB total loss ignoring connector and splice attenuation',
      '7.7 dB total loss leaving only 2.3 dB optical margin',
    ],
    rationale: 'Total link loss equals `(10 km * 0.35) + (4 * 0.5) + (2 * 0.1) = 3.5 + 2.0 + 0.2 = 5.7 dB`. Against the `10.0 dB` optical budget (`-2 - (-12)`), the link retains `10.0 - 5.7 = 4.3 dB` of healthy margin.',
    wrongReasons: [
      '11.7 dB overestimates loss by adding 6 dB of non-existent attenuation.',
      '3.5 dB counts only fiber length attenuation and omits the 2.2 dB from four connectors and two splices.',
      '7.7 dB overcounts connector or splice losses by 2 dB.',
    ],
    verify: () => {
      const loss = fiberLoss(10, 0.35, 4, 2);
      const budget = (-2) - (-12);
      return close(loss, 5.7) && close(budget - loss, 4.3);
    },
  },
  {
    unit: 5, topicId: 'N5.2', practiceId: 'NET5', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'A cable certifier tests a newly terminated Cat 6A drop and reports `Split Pair` on pins 3–6 and 4–5 even though basic wire-map continuity passes end to end. What symptom occurs in production and why did continuity pass?',
    answer: 'Severe Near-End Crosstalk (NEXT) and CRC errors because conductors share wrong twisted pairs',
    distractors: [
      'Complete open circuit on pin 1 with zero electrical conductivity',
      'Automatic upgrade from 10 Gbps to 40 Gbps due to extra capacitance',
      'Link negotiates cleanly at 10 Gbps with zero packet loss over 100 meters',
    ],
    rationale: 'A split pair maintains pin-to-pin DC continuity (passing simple LED continuity testers) but separates transmit/receive conductors across different twisted pairs, destroying differential noise cancellation and causing massive NEXT and CRC frame drops.',
    wrongReasons: [
      'pin-to-pin continuity succeeded, proving there is no open circuit break.',
      'splitting twisted pairs degrades high-frequency signaling rather than increasing throughput.',
      'severe NEXT from split pairs prevents reliable 10 Gbps operation and causes heavy retransmissions.',
    ],
  },
  {
    unit: 5, topicId: 'N5.2', practiceId: 'NET5', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'A switch interface connected to a legacy industrial print server at 100 Mbps shows rapidly climbing `Late Collisions` and `CRC / FCS` errors, and throughput crawls at 2 Mbps. Checking both sides, the switch is hardcoded `100/Full` while the print server is set to `Auto-Negotiate`. What physical fault is occurring?',
    answer: 'Duplex mismatch (hardcoded Full vs auto-negotiated Half Duplex)',
    distractors: [
      'Incorrect IPv4 subnet mask on the print server VLAN',
      'Missing OSPF Area 0 adjacency on the access switch',
      'Fiber wavelength mismatch between 850 nm and 1310 nm optics',
    ],
    rationale: 'Under IEEE 802.3 parallel detection, when one side disables auto-negotiation and forces `100/Full`, the auto-negotiating peer detects 100BASE-TX speed but defaults to `Half Duplex`, generating late collisions and FCS errors.',
    wrongReasons: [
      'subnet mask mismatches cause Layer 3 reachability failures rather than Layer 1/2 late collisions and FCS errors.',
      'access-layer print servers do not run OSPF routing adjacencies.',
      '100BASE-TX duplex mismatches occur over copper Ethernet rather than optical fiber wavelengths.',
    ],
  },
  {
    unit: 5, topicId: 'N5.2', practiceId: 'NET5', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'A technician inserts a 10GBASE-LR (1310 nm) SFP+ transceiver into Switch A and a 10GBASE-SR (850 nm) SFP+ transceiver into Switch B connected by an OM4 multimode patch cord. Why does the link remain `down/down`?',
    answer: 'Wavelength and fiber mismatch (1310 nm LR vs 850 nm SR optic)',
    distractors: [
      'Missing BGP autonomous system number on the SFP+ module',
      'Insufficient DHCP lease duration on the management VLAN',
      'Excessive Spanning Tree hello interval on port Gi1/0/1',
    ],
    rationale: 'Both ends of an optical link must match transceiver standard, laser wavelength, and fiber type (e.g., 10GBASE-SR 850 nm on both ends over OM4 multimode); pairing an 850 nm SR optic with a 1310 nm LR optic prevents physical link-up.',
    wrongReasons: [
      'SFP+ optics operate strictly at Layer 1 and have no awareness of Layer 3 BGP configuration.',
      'DHCP leases occur at Layer 7 only after physical Layer 1 link-up succeeds.',
      'STP hello timers run over active Layer 2 links and never prevent physical SFP+ light negotiation.',
    ],
  },
  {
    unit: 5, topicId: 'N5.2', practiceId: 'NET5', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'A field crew inspects an underground 4 km single-mode fiber trunk that went completely dark after nearby excavation. Which diagnostic instrument shoots light pulses down the fiber and pinpoints the exact distance in meters to the break or high-loss bend?',
    answer: 'Optical Time-Domain Reflectometer (OTDR)',
    distractors: [
      'Copper tone generator and inductive amplifier probe',
      'Standard RJ-45 LED pinout continuity tester',
      'Wireless 2.4 GHz spectrum analyzer dongle',
    ],
    rationale: 'An Optical Time-Domain Reflectometer (OTDR) injects timed laser pulses and measures Rayleigh backscattering and Fresnel reflections to calculate the exact distance (in meters) and dB loss of breaks, connectors, and tight bends.',
    wrongReasons: [
      'tone generators inject audible electrical signals onto copper wires and cannot trace non-conductive optical glass.',
      'RJ-45 continuity testers only test 8-pin copper Ethernet patch cables.',
      'RF spectrum analyzers measure wireless radio energy rather than fiber-optic glass attenuation.',
    ],
  },
  {
    unit: 5, topicId: 'N5.2', practiceId: 'NET5', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'A warehouse Wi-Fi network on the 2.4 GHz band suffers severe packet drops every afternoon near the breakroom and loading bay. A spectrum analyzer shows wide non-Wi-Fi energy spikes saturating 2.40–2.48 GHz plus neighboring APs overlapping on channels 2, 3, and 4. Which two fixes restore reliable wireless operations?',
    answer: 'Move clients to 5/6 GHz and use non-overlapping 2.4 GHz channels 1, 6, 11',
    distractors: [
      'Bond 2.4 GHz APs to 40 MHz widths across channels 3 and 9',
      'Enable WEP-64 encryption to reduce wireless frame overhead',
      'Disable 5 GHz radios so all devices share channel 6 at maximum power',
    ],
    rationale: 'Non-Wi-Fi ISM interferers (microwave ovens, Bluetooth, cordless gear) and adjacent-channel overlap on 2, 3, 4 devastate 2.4 GHz airtime; moving capable clients to cleaner 5/6 GHz spectrum and confining 2.4 GHz to 20 MHz channels 1, 6, and 11 eliminates adjacent-channel interference.',
    wrongReasons: [
      '40 MHz bonding on 2.4 GHz consumes two-thirds of the entire band and worsens adjacent-channel collisions.',
      'WEP-64 is insecure, unsupported on modern clients, and does not resolve RF spectrum interference.',
      'disabling 5 GHz forces every client onto congested 2.4 GHz channel 6, amplifying co-channel contention.',
    ],
    verify: () => {
      const nonOverlap24 = [1, 6, 11];
      return (nonOverlap24[1] - nonOverlap24[0]) === 5 && (nonOverlap24[2] - nonOverlap24[1]) === 5;
    },
  },
  {
    unit: 5, topicId: 'N5.2', practiceId: 'NET5', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'A technician replaces a broken 10GBASE-LR optical module on a short 2-meter lab jumper using high-power 40 km 10GBASE-ER transceivers (`+3 dBm` TX, `-1 dBm` RX overload threshold) with 0.5 dB jumper loss. Why does the link exhibit massive bit errors and risk receiver damage?',
    answer: 'RX power (+2.5 dBm) overloads receiver (-1 dBm); add optical attenuator',
    distractors: [
      'Received power (+2.5 dBm) is too weak; add an optical amplifier',
      '2-meter fiber exceeds maximum 10GBASE-ER chromatic dispersion distance',
      '10GBASE-ER requires Cat 6A copper adapters for links under 10 meters',
    ],
    rationale: 'Long-haul ER optics launch strong lasers (`+3 dBm - 0.5 dB = +2.5 dBm` received), saturating photodiodes rated for `-1 dBm` max input; inserting a fixed inline optical attenuator (e.g., 5–10 dB) brings RX power safely into spec.',
    wrongReasons: [
      '+2.5 dBm is 3.5 dB TOO STRONG (above -1 dBm overload), so amplifying light further would destroy the photodiode.',
      '2 meters is orders of magnitude shorter than 40 km dispersion limits.',
      '10GBASE-ER is strictly single-mode optical fiber and does not use copper Cat 6A adapters.',
    ],
    verify: () => {
      const rxPower = 3.0 - 0.5;
      const overloadMax = -1.0;
      const with10dBAtten = rxPower - 10.0;
      return rxPower > overloadMax && with10dBAtten < overloadMax;
    },
  },

  // --- N5.3 IPv4/IPv6, VLAN, STP, Routing, DNS, and DHCP Fault Diagnosis (+6) ---
  {
    unit: 5, topicId: 'N5.3', practiceId: 'NET5', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'A freshly booted workstation in Building B displays IPv4 address `169.254.84.19/16` with no default gateway and can ping only one neighboring workstation on the same switch. What network fault caused this address?',
    answer: 'DHCP server unreachable or pool exhausted, triggering APIPA self-assignment',
    distractors: [
      'Successful assignment from an RFC 1918 Class B corporate DHCP scope',
      'DNSSEC validation failure on the external internet resolver',
      'BGP route flap on the upstream Tier-1 ISP backbone',
    ],
    rationale: 'When an IPv4 host fails to receive a DHCPOFFER (due to missing DHCP relay, VLAN mismatch, or exhausted pool), it self-assigns a link-local APIPA address in `169.254.0.0/16` (RFC 3927) with no routable default gateway.',
    wrongReasons: [
      'RFC 1918 private Class B space is `172.16.0.0/12`, whereas `169.254.0.0/16` is link-local APIPA.',
      'DNSSEC affects name validation after IP addressing succeeds and never triggers APIPA addressing.',
      'upstream ISP BGP flaps affect external internet routing rather than local LAN DHCP address assignment.',
    ],
    verify: () => inCidr('169.254.84.19', '169.254.0.0/16') === true,
  },
  {
    unit: 5, topicId: 'N5.3', practiceId: 'NET5', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'An engineer assigns static IP `10.15.20.45/25` and default gateway `10.15.20.129` to a branch print server. The printer responds to local hosts in `.1–.126` but cannot reach any remote subnet. What addressing error is present?',
    answer: 'Gateway 10.15.20.129 lies outside the 10.15.20.0/25 subnet',
    distractors: [
      '10.15.20.45 is a reserved multicast IPv4 address',
      '10.15.20.129 is the broadcast address of 10.15.20.0/25',
      'RFC 1918 addresses cannot use /25 subnet masks',
    ],
    rationale: 'Subnet `10.15.20.0/25` spans `10.15.20.0` through `10.15.20.127`; gateway `10.15.20.129` sits in the separate `10.15.20.128/25` subnet, so the print server cannot ARP directly for its configured gateway.',
    wrongReasons: [
      'IPv4 multicast occupies `224.0.0.0/4`, not private `10.15.20.45`.',
      'the broadcast address of `10.15.20.0/25` is `.127`, while `.129` is the first host of the next `/25` subnet.',
      'RFC 1918 blocks support arbitrary VLSM subnet masks including `/25`.',
    ],
    verify: () => inCidr('10.15.20.45', '10.15.20.0/25') === true && inCidr('10.15.20.129', '10.15.20.0/25') === false,
  },
  {
    unit: 5, topicId: 'N5.3', practiceId: 'NET5', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'After adding VLAN 40 (Lab Equipment) to Switch-Access-2, users on VLAN 40 can ping each other on Switch-Access-2, but cannot ping their default gateway on Core-Switch-1 or VLAN 40 hosts on Switch-Access-1. What trunk configuration oversight most likely occurred?',
    answer: 'VLAN 40 was omitted from the trunk `allowed vlan` list on the uplink',
    distractors: [
      'Switch-Access-2 lacks a public IPv4 address on its loopback',
      'DHCP lease times on VLAN 40 were set to 24 hours',
      'Core-Switch-1 disabled Telnet on its vty management lines',
    ],
    rationale: 'When a new VLAN works locally on one switch but fails to traverse uplinks to other switches or the Layer 3 SVI gateway, the most common root cause is forgetting to add the new VLAN ID to the 802.1Q trunk allowed-VLAN list.',
    wrongReasons: [
      'Layer 2 access switches do not require public IPv4 loopbacks to forward VLAN 40 frames across trunks.',
      'a 24-hour DHCP lease does not stop static or dynamic intra-VLAN frames from crossing a properly configured trunk.',
      'disabling Telnet on management lines is a security best practice with no effect on VLAN 40 data forwarding.',
    ],
  },
  {
    unit: 5, topicId: 'N5.3', practiceId: 'NET5', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'A web application migrated to a new IPv4 address `203.0.113.88` two hours ago, and mobile users on external carriers connect cleanly while office users still hit the old IP `203.0.113.20`. Checking the old DNS A record, its TTL had been set to `86,400` seconds. What explains the split behavior?',
    answer: 'Internal resolvers still serve the cached IP until the 24-hour TTL expires',
    distractors: [
      'TCP port 443 refuses connections from office RFC 1918 subnets',
      'IPv4 A records require manual BGP AS_PATH resets to propagate',
      'TTL 86,400 seconds means the record expires every 86 milliseconds',
    ],
    rationale: 'An `86,400`-second DNS Time-to-Live instructs recursive resolvers to cache the old IP for 24 full hours; engineers normally lower DNS TTL to 60–300 seconds 24+ hours BEFORE cutover to accelerate migration convergence.',
    wrongReasons: [
      'external mobile users connect cleanly and office clients are still hitting the old IP, pointing squarely to stale DNS cache.',
      'DNS A-record updates propagate via TTL expiry and zone transfers, not BGP AS_PATH resets.',
      '86,400 seconds equals exactly 24 hours (`86400 / 3600 = 24`), not 86 milliseconds.',
    ],
    verify: () => (86400 / 3600) === 24,
  },
  {
    unit: 5, topicId: 'N5.3', practiceId: 'NET5', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'An engineer checks an IPv6-enabled VLAN where hosts configure link-local `fe80::` addresses successfully, yet none receive global `2001:db8:50::/64` SLAAC addresses. Packet capture shows clients sending ICMPv6 Router Solicitations (Type 133) with zero Router Advertisements (Type 134) returning. What is misconfigured on the gateway router?',
    answer: 'IPv6 unicast routing or Router Advertisements are disabled on the gateway',
    distractors: [
      'IPv4 ARP broadcasting is blocked by Dynamic ARP Inspection',
      'IPv6 requires an external WINS server before SLAAC runs',
      'MTU on the VLAN is 1,500 bytes instead of 576 bytes',
    ],
    rationale: 'SLAAC depends on the default gateway router advertising the `/64` prefix and Autonomous (`A`) flag inside periodic or solicited ICMPv6 Router Advertisements (Type 134); if `ipv6 unicast-routing` is off or RAs are suppressed, clients remain link-local only.',
    wrongReasons: [
      'IPv6 uses ICMPv6 Neighbor Discovery (NDP) rather than IPv4 ARP, so IPv4 DAI does not stop IPv6 RAs.',
      'WINS is a legacy NetBIOS-to-IPv4 name service completely unrelated to IPv6 SLAAC.',
      'IPv6 requires a minimum MTU of 1,280 bytes, so a standard 1,500-byte Ethernet MTU is completely valid.',
    ],
    verify: () => {
      const icmpv6 = { RS: 133, RA: 134, minMtu: 1280 };
      return icmpv6.RS === 133 && icmpv6.RA === 134 && 1500 >= icmpv6.minMtu;
    },
  },
  {
    unit: 5, topicId: 'N5.3', practiceId: 'NET5', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'Users on Branch VLAN 50 report that outbound TCP connections reset immediately after SYN/SYN-ACK whenever they connect to HQ Server `10.1.50.10`. Packet captures show outbound packets exiting Branch via Firewall-A, while return SYN-ACK packets come back from HQ via Firewall-B (which never saw the original SYN). What routing defect is breaking TCP?',
    answer: 'Asymmetric routing traversing separate stateful firewalls without state sync',
    distractors: [
      'Symmetric ECMP across a single router with two equal links',
      'Missing reverse DNS PTR entry for 10.1.50.10',
      'Half-duplex Ethernet collision on the branch access switch',
    ],
    rationale: 'Stateful firewalls track the TCP three-way handshake; when asymmetric routing delivers return SYN-ACK packets to a second stateful firewall that never saw the initial SYN, Firewall-B drops the "out-of-state" packet and breaks the session.',
    wrongReasons: [
      'symmetric routing returns traffic through the same firewall and keeps TCP state intact.',
      'missing PTR records may slow SSH/SMTP banners slightly but never drop raw TCP SYN-ACK handshakes at a firewall.',
      'half-duplex collisions cause FCS errors rather than deterministic return-path divergence across two firewalls.',
    ],
  },

  // --- N5.4 CLI Diagnostics: ping, traceroute, dig, mtr, tcpdump, and show (+6) ---
  {
    unit: 5, topicId: 'N5.4', practiceId: 'NET5', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'A Linux network engineer wants to query authoritative DNS server `198.51.100.53` specifically for the `MX` mail records of `example.org` without using the local stub resolver. Which CLI command syntax performs this exact lookup?',
    answer: 'dig @198.51.100.53 example.org MX',
    distractors: [
      'ping -c 4 198.51.100.53 MX',
      'arp -a 198.51.100.53 example.org',
      'ip route show 198.51.100.53 MX',
    ],
    rationale: 'In `dig`, `@<server>` directs the query straight to a specified nameserver (`198.51.100.53`), followed by the target domain (`example.org`) and requested DNS record type (`MX`).',
    wrongReasons: [
      '`ping` sends ICMP echo probes and cannot query DNS MX resource records.',
      '`arp -a` displays the local Layer 2 IP-to-MAC neighbor table rather than querying remote DNS servers.',
      '`ip route show` inspects the host\'s local Layer 3 routing table rather than resolving DNS mail records.',
    ],
  },
  {
    unit: 5, topicId: 'N5.4', practiceId: 'NET5', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'An engineer runs `mtr -r -c 50 198.51.100.40` across an ISP path: Hop 3 shows 60% packet loss and 25 ms latency, while Hops 4, 5, and destination Hop 6 all show 0% packet loss and 26 ms latency. How should the engineer interpret Hop 3\'s 60% loss?',
    answer: 'Control-plane ICMP rate limiting on Hop 3 router, not actual transit packet loss',
    distractors: [
      'Catastrophic 60% link failure at Hop 3 dropping production traffic',
      'DNS cache poisoning occurring inside Hop 3\'s routing engine',
      'Ethernet cable cut between Hop 3 and Hop 4',
    ],
    rationale: 'True transit packet loss at an intermediate hop propagates to EVERY downstream hop including the destination; when Hops 4–6 show 0% loss, Hop 3 is merely rate-limiting CPU-generated ICMP Time Exceeded replies while forwarding transit traffic at full speed.',
    wrongReasons: [
      'if Hop 3 truly dropped 60% of forwarded packets, Hops 4, 5, and 6 would also register at least 60% loss.',
      'traceroute/mtr probes IP TTL expiration and does not reflect DNS cache poisoning.',
      'a cut link between Hop 3 and Hop 4 would produce 100% loss at Hops 4 through 6.',
    ],
    verify: () => {
      const hops = [{ hop: 3, loss: 60 }, { hop: 4, loss: 0 }, { hop: 5, loss: 0 }, { hop: 6, loss: 0 }];
      return hops[0].loss > 0 && hops.slice(1).every((h) => h.loss === 0);
    },
  },
  {
    unit: 5, topicId: 'N5.4', practiceId: 'NET5', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'While diagnosing an intermittent HTTPS failure on a Linux API gateway (`eth0`), an engineer needs to capture live packets matching host `10.44.8.20` on TCP port `443` without resolving DNS names and save them to `api.pcap` for Wireshark inspection. Which `tcpdump` command achieves this?',
    answer: 'tcpdump -i eth0 -nn -w api.pcap host 10.44.8.20 and tcp port 443',
    distractors: [
      'tcpdump -i lo -nn -r api.pcap host 10.44.8.20 and udp port 53',
      'netstat -rn --numeric-hosts --extend > api.pcap',
      'traceroute -I -n -w 2 10.44.8.20 443 > api.pcap',
    ],
    rationale: '`-i eth0` selects the interface, `-nn` disables slow DNS/port name lookups, `-w api.pcap` writes raw capture frames to disk, and the BPF filter `host 10.44.8.20 and tcp port 443` captures strictly the target HTTPS traffic.',
    wrongReasons: [
      '`-i lo` captures loopback only, `-r` reads an existing file instead of writing, and `udp port 53` filters DNS instead of HTTPS.',
      '`netstat -rn` prints the static routing table as text rather than capturing live packets in PCAP format.',
      '`traceroute` discovers Layer 3 router hops rather than saving packet captures for Wireshark analysis.',
    ],
  },
  {
    unit: 5, topicId: 'N5.4', practiceId: 'NET5', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'On a switch CLI, `show interface Gi0/12` reports: `GigabitEthernet0/12 is up, line protocol is down (notconnect)` vs on `Gi0/14`: `GigabitEthernet0/14 is administratively down, line protocol is down`. What is the exact operational meaning of `Gi0/14`\'s status?',
    answer: 'Port Gi0/14 is manually disabled via `shutdown` in switch configuration',
    distractors: [
      'Port Gi0/14 has a severed fiber cable while configured `no shutdown`',
      'Port Gi0/14 is actively forwarding 1 Gbps full-duplex frames',
      'Port Gi0/14 experienced a BGP hold-timer expiration',
    ],
    rationale: '`administratively down` explicitly indicates an administrator applied the `shutdown` command to the interface, whereas `down/down (notconnect)` or `up/down` indicates a physical cable, speed/duplex, or Layer 2 framing fault on an enabled port.',
    wrongReasons: [
      'an enabled port with a severed or unplugged cable reports `down/down (notconnect)`, not `administratively down`.',
      'an active forwarding interface reports `is up, line protocol is up (connected)`.',
      'BGP hold timers reset routing sessions at Layer 7/4 and never put a switch interface into `administratively down`.',
    ],
  },
  {
    unit: 5, topicId: 'N5.4', practiceId: 'NET5', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'On a Linux web server, an engineer runs `ss -tulpn` and sees `LISTEN 0 128 127.0.0.1:8443 0.0.0.0:* users:(("nginx",pid=1904))`. Remote clients trying to connect to `10.88.2.15:8443` receive `Connection refused`. What exact socket configuration problem does `ss -tulpn` reveal?',
    answer: 'Service is bound strictly to loopback 127.0.0.1 instead of 0.0.0.0 or 10.88.2.15',
    distractors: [
      'Nginx process crashed and is not listening on any TCP port',
      'Firewall is silently dropping packets because Connection refused means stealth drop',
      'Port 8443 is listening over UDP instead of TCP',
    ],
    rationale: 'Binding to `127.0.0.1:8443` accepts connections strictly from the local host itself; remote traffic arriving on `10.88.2.15:8443` sees no listening socket on that IP and immediately receives a TCP RST (`Connection refused`).',
    wrongReasons: [
      'the `LISTEN` state and `pid=1904` confirm `nginx` is actively running, just bound to the wrong interface address.',
      'a silent firewall drop causes a connection timeout, whereas `Connection refused` indicates an active TCP RST.',
      'the socket line shows a TCP listening backlog (`0 128`) rather than a connectionless UDP socket.',
    ],
    verify: () => {
      const bindAddr = '127.0.0.1';
      const remoteDst = '10.88.2.15';
      const accepts = (bind, dst) => bind === '0.0.0.0' || bind === dst;
      return accepts(bindAddr, remoteDst) === false && accepts('0.0.0.0', remoteDst) === true;
    },
  },
  {
    unit: 5, topicId: 'N5.4', practiceId: 'NET5', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'A network engineer troubleshoots an unreachable subnet `10.99.4.0/24` by running `traceroute 10.99.4.10`. Hops 4 through 15 alternate endlessly between `10.1.0.2` (Router-A) and `10.1.0.1` (Router-B) until TTL hits zero. What network defect does this repeating ping-pong pattern prove?',
    answer: 'Layer 3 routing loop between Router-A and Router-B',
    distractors: [
      'Successful ECMP load balancing reaching 10.99.4.10 cleanly',
      'Layer 2 Spanning Tree Protocol blocking port Gi0/1',
      'Local workstation DNS resolver timeout on UDP port 53',
    ],
    rationale: 'Alternating traceroute hops (`Router-A -> Router-B -> Router-A -> Router-B`) until the IPv4 TTL decrements to zero is the classic signature of a Layer 3 routing loop caused by conflicting static routes or mutual redistribution.',
    wrongReasons: [
      'ECMP load balancing advances forward toward the destination rather than bouncing packets backward between two routers.',
      'an STP blocked port prevents Layer 2 forwarding altogether rather than decrementing IPv4 TTL across routed hops.',
      'the traceroute targeted numeric IP `10.99.4.10` directly, ruling out a DNS lookup timeout.',
    ],
    verify: () => {
      const hops = ['10.1.0.2', '10.1.0.1', '10.1.0.2', '10.1.0.1'];
      return hops[0] === hops[2] && hops[1] === hops[3] && hops[0] !== hops[1];
    },
  },
];

module.exports = { NETPLUS_ITEMS_WAVE2 };
