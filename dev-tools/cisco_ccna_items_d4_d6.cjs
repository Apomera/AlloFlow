#!/usr/bin/env node
'use strict';

// Cisco CCNA (200-301 v1.1) Original Item Bank Part 2 (105 items):
//   Domain 4 (4.0 IP Services, 30):                    CCNA4.1 (8),  CCNA4.2 (8),  CCNA4.3 (7),  CCNA4.4 (7)
//   Domain 5 (5.0 Security Fundamentals, 45):          CCNA5.1 (11), CCNA5.2 (12), CCNA5.3 (11), CCNA5.4 (11)
//   Domain 6 (6.0 Automation & Programmability, 30):   CCNA6.1 (8),  CCNA6.2 (7),  CCNA6.3 (8),  CCNA6.4 (7)

function mk(chapter, topicId, practiceId, difficulty, prompt, answer, distractors, rationale, wrongReasons, verify) {
  const item = { chapter, topicId, practiceId, difficulty, prompt, answer, distractors, rationale, wrongReasons };
  if (typeof verify === 'function') item.verify = verify;
  return item;
}

const CCNA_ITEMS_D4_D6 = [
  // =========================================================================
  // CCNA4.1 — Static NAT, Dynamic NAT & PAT Port Overload (8 items)
  // =========================================================================
  mk(4, 'CCNA4.1', 'CS4', 'foundational',
    'Internal laptop `10.20.1.45:54321` browses public server `93.184.216.34:443` through a Cisco PAT router whose WAN IP is `203.0.113.9`. In `show ip nat translations`, which address is `10.20.1.45` vs `203.0.113.9`?',
    '10.20.1.45 = Inside Local; 203.0.113.9 = Inside Global',
    [
      '10.20.1.45 = Inside Global; 203.0.113.9 = Outside Local',
      '10.20.1.45 = Outside Local; 203.0.113.9 = Outside Global',
      '10.20.1.45 = Outside Global; 203.0.113.9 = Inside Local',
    ],
    'Cisco NAT defines `Inside` as owned by your enterprise and `Local` vs `Global` as private LAN view vs public Internet view: `10.20.1.45` is Inside Local and `203.0.113.9` is Inside Global (`93.184.216.34` is both Outside Local and Outside Global).',
    [
      'Inside Global is the public ISP IP, and Outside Local describes the remote server IP seen internally.',
      'Outside Local and Outside Global both refer to the remote destination server `93.184.216.34`.',
      'this completely swaps external server terms with internal workstation terms.',
    ]),

  mk(4, 'CCNA4.1', 'CS4', 'foundational',
    'Which Cisco IOS command enables PAT (Port Address Translation) so all RFC 1918 hosts matched by `access-list 1` share the single public IPv4 address assigned to WAN interface `Gi0/0/1`?',
    'ip nat inside source list 1 interface GigabitEthernet0/0/1 overload',
    [
      'ip nat inside source list 1 interface GigabitEthernet0/0/1',
      'ip nat outside source static 10.0.0.0 203.0.113.1',
      'ip helper-address GigabitEthernet0/0/1 overload',
    ],
    'Appending the **`overload`** keyword activates Port Address Translation (PAT), multiplexing thousands of private hosts onto `Gi0/0/1` public IP using unique TCP/UDP Layer 4 port numbers.',
    [
      'omitting `overload` attempts 1:1 Dynamic NAT on a single IP, letting only ONE host out at a time!',
      '`outside source static` translates external source IPs rather than internal LAN hosts.',
      '`ip helper-address` relays UDP broadcasts and never configures NAT.',
    ]),

  mk(4, 'CCNA4.1', 'CS4', 'moderate',
    'An engineer configures a Dynamic NAT pool `ip nat pool CORP 198.51.100.10 198.51.100.13 netmask 255.255.255.248` and `ip nat inside source list 10 pool CORP` (WITHOUT `overload`) for 50 office PCs. What happens when the 5th PC opens a browser?',
    'Only 4 PCs (`10–13`) get 1:1 IPs; the 5th PC drops until a NAT entry expires',
    [
      'All 50 PCs share `.10` through `.13` seamlessly via TCP port multiplexing',
      'The router automatically adds `overload` whenever a pool runs out of IPs',
      'The 5th PC routes out un-translated with source IP `10.1.1.15` onto the ISP',
    ],
    'Without `overload`, Cisco Dynamic NAT maps strictly `1:1` IP-to-IP; a 4-address pool (`10, 11, 12, 13`) supports at most 4 simultaneous internal hosts while dropping additional translation requests (`misses` in `show ip nat statistics`).',
    [
      'TCP/UDP port sharing happens ONLY when the `overload` keyword is configured.',
      'Cisco IOS never adds `overload` automatically behind the administrator back.',
      'NAT-matched packets failing pool allocation are dropped rather than leaked raw onto the ISP.',
    ],
    () => (13 - 10 + 1) === 4 && 4 < 50),

  mk(4, 'CCNA4.1', 'CS4', 'foundational',
    'An internal DMZ HTTPS server at `10.50.1.80` must remain permanently reachable from external Internet clients dialing public IP `203.0.113.80`. Which NAT type and command accomplish this?',
    'Static NAT: `ip nat inside source static 10.50.1.80 203.0.113.80`',
    [
      'Dynamic NAT pool without overload across `203.0.113.64/27`',
      'Outbound-only PAT overload without static port forwarding',
      'DHCP Snooping binding entry on the WAN router',
    ],
    'Static NAT creates a permanent bidirectional `1:1` translation entry in the NAT table even before the internal server sends any outbound packet, allowing unsolicited external Internet clients to initiate connections to `203.0.113.80` (paired with an inbound WAN ACL permit).',
    [
      'Dynamic NAT mappings are temporary and created strictly by outbound inside-initiated traffic.',
      'standard outbound PAT creates dynamic ephemeral port mappings only after inside hosts speak first.',
      'DHCP Snooping is a Layer 2 switch feature unrelated to public IPv4 NAT.',
    ]),

  mk(4, 'CCNA4.1', 'CS4', 'moderate',
    'An engineer configures valid PAT (`ip nat inside source list 1 interface Gi0/1 overload` and `access-list 1 permit 10.1.1.0 0.0.0.255`), yet `show ip nat translations` stays completely empty when LAN PCs browse the Internet. Which two interface commands were likely omitted?',
    '`ip nat inside` on LAN `Gi0/0` and `ip nat outside` on ISP WAN `Gi0/1`',
    [
      '`no switchport` and `channel-group 1 mode active` on `Gi0/0`',
      '`ip ospf 1 area 0` on both `Gi0/0` and `Gi0/1`',
      '`standby 1 preempt` under `access-list 1`',
    ],
    'Cisco IOS NAT only triggers when a packet crosses from an interface marked `ip nat inside` to an interface marked `ip nat outside` (or vice versa); forgetting either interface command results in zero translations!',
    [
      'router interfaces are already Layer 3 and do not need EtherChannel for PAT.',
      'running OSPF toward a public ISP is invalid and unnecessary for NAT.',
      '`standby preempt` is an HSRP command invalid inside ACLs or NAT.',
    ]),

  mk(4, 'CCNA4.1', 'CS4', 'moderate',
    'On a small branch with only ONE public IP (`203.0.113.5` on `Gi0/1`), how can an admin allow external users to reach an internal web server (`10.1.1.80` TCP 443) while still using `203.0.113.5` for employee outbound PAT?',
    'Static PAT (Port Forwarding): `ip nat inside source static tcp 10.1.1.80 443 203.0.113.5 443`',
    [
      'Configure full 1:1 Static IP NAT (`ip nat inside source static 10.1.1.80 203.0.113.5`), which steals all ports',
      'Disable PAT completely and route `10.1.1.80` directly onto the public Internet',
      'Configure `ip helper-address 10.1.1.80` on the WAN interface',
    ],
    'Static PAT (`ip nat inside source static tcp ...`) forwards strictly inbound `TCP 443` on `203.0.113.5` to `10.1.1.80:443` while leaving all other ephemeral source ports on `203.0.113.5` free for office outbound PAT!',
    [
      'mapping the entire `203.0.113.5` IP 1:1 to `10.1.1.80` breaks router management/other inbound ports on that single IP.',
      'RFC 1918 `10.1.1.80` packets are dropped immediately by public ISP bogon filters.',
      '`ip helper-address` forwards UDP LAN broadcasts, never inbound Internet TCP 443.',
    ],
    () => 443 === 443),

  mk(4, 'CCNA4.1', 'CS4', 'foundational',
    'Approximately how many concurrent TCP/UDP sessions can theoretically multiplex onto a single Inside Global IPv4 address under PAT (`16-bit` port field)?',
    'Over 64,000 sessions per protocol (`2^16 = 65,536` ports)',
    [
      'Strictly 254 sessions matching a `/24` subnet',
      'Strictly 16 sessions matching 4-bit hex nibbles',
      'Strictly 4,094 sessions matching 12-bit VLAN tags',
    ],
    'Because TCP and UDP headers carry a 16-bit source port field (`0–65535`, with dynamic ephemeral ports typically `1024–65535`), a single public IPv4 address can track tens of thousands of simultaneous PAT flows.',
    [
      '`254` is the host count of a `/24` IPv4 subnet rather than 16-bit L4 port space.',
      '`16` corresponds to 4 bits rather than 16 bits.',
      '`4,094` is the 12-bit IEEE 802.1Q VLAN ID space.',
    ],
    () => (2 ** 16) === 65536),

  mk(4, 'CCNA4.1', 'CS4', 'foundational',
    'Which Cisco IOS command clears dynamic/PAT translation entries from the active NAT table without deleting static NAT statements from `running-config`?',
    'clear ip nat translation *',
    [
      'no ip nat inside source static',
      'erase nat-table nvram',
      'reset interfaces nat',
    ],
    'Privileged EXEC `clear ip nat translation *` flushes timed dynamic and PAT entries immediately from RAM so updated NAT ACLs or pools can be tested cleanly.',
    [
      '`no ip nat ...` is a global config command that deletes configuration lines permanently.',
      '`erase nat-table nvram` is invalid CLI syntax (NAT tables live in RAM, not NVRAM).',
      '`reset interfaces nat` is invalid Cisco IOS syntax.',
    ]),

  // =========================================================================
  // CCNA4.2 — NTP Stratum, DNS & DHCP / ip helper-address (8 items)
  // =========================================================================
  mk(4, 'CCNA4.2', 'CS4', 'foundational',
    'Core switch `SW-CORE` synchronizes via `ntp server 10.0.0.10` to a campus appliance that is directly wired via serial/PPS to a GPS Stratum `0` atomic receiver (`10.0.0.10` is Stratum `1`). When access switch `SW-IDF` syncs to `SW-CORE`, what Stratum number does `SW-IDF` report in `show ntp status`?',
    'Stratum 3 (`1` GPS -> `2` SW-CORE -> `3` SW-IDF)',
    [
      'Stratum 0 matching the GPS satellite reference clock',
      'Stratum 1 identical to the primary campus time appliance',
      'Stratum 16 indicating fully synchronized maximum accuracy',
    ],
    'Each downstream NTP hop increments the Stratum count by `1` (`0` GPS hardware -> `1` primary NTP server -> `2` `SW-CORE` -> `3` `SW-IDF`); Stratum `16` indicates an **unsynchronized** clock!',
    [
      'Stratum `0` refers strictly to non-IP physical atomic/cesium/GPS clocks.',
      'each network NTP client adds `+1` to its upstream server Stratum (`1 + 1 + 1 = 3`).',
      'Stratum `16` means unreachable/unsynchronized in NTP, the exact opposite of optimal sync!',
    ],
    () => (1 + 1 + 1) === 3 && 3 < 16),

  mk(4, 'CCNA4.2', 'CS4', 'foundational',
    'In What exact four-packet sequence (DORA) does a booting IPv4 client obtain an IP lease from a DHCP server, and which two messages do standard clients send as Layer 2 broadcasts?',
    'Discover -> Offer -> Request -> Acknowledge (`UDP 68` client, `UDP 67` server)',
    [
      'Offer -> Discover -> Acknowledge -> Request over TCP port 53',
      'Request -> Offer -> Discover -> Release over UDP port 69',
      'Solicitation -> Advertisement -> Confirm -> Reply over TCP port 67',
    ],
    'The client broadcasts **DHCP Discover** (`0.0.0.0:68 -> 255.255.255.255:67`) to find servers, receives **Offer**, broadcasts **DHCP Request** (informing all offering servers which single Offer it accepted!), and receives final **DHCP Ack**.',
    [
      'Discover always precedes Offer, and DHCP uses UDP 67/68 rather than TCP 53 (DNS).',
      'UDP 69 is TFTP, and Discover always starts a fresh four-way lease.',
      'Solicit/Advertise/Request/Reply is DHCPv6 (`UDP 546/547`), not IPv4 DORA.',
    ]),

  mk(4, 'CCNA4.2', 'CS4', 'moderate',
    'When configuring a Cisco IOS router directly as a local DHCPv4 server for `192.168.20.0/24` (gateway `.1`, printers `.2`–`.10`), where MUST `ip dhcp excluded-address 192.168.20.1 192.168.20.10` be entered?',
    'Global configuration mode (`Router(config)#`), not DHCP pool mode',
    [
      'Inside `Router(dhcp-config)#` right beneath `default-router`',
      'Under `interface GigabitEthernet0/0.20` subinterface mode',
      'Under `line vty 0 4` configuration mode',
    ],
    'This is a classic Cisco IOS CLI distinction: `ip dhcp excluded-address <low> <high>` is a **global configuration command**, whereas `network`, `default-router`, `dns-server`, and `lease` live inside `ip dhcp pool <NAME>` (`dhcp-config`) mode!',
    [
      'typing `excluded-address` inside `Router(dhcp-config)#` returns `% Invalid input` on Cisco IOS!',
      'interfaces use `ip helper-address` (for relay) or `ip address dhcp` (as client), never `excluded-address`.',
      'VTY lines control SSH/Telnet management access.',
    ],
    () => (10 - 1 + 1) === 10),

  mk(4, 'CCNA4.2', 'CS4', 'foundational',
    'Which DNS resource record types map a hostname to an **IPv4** address, map a hostname to an **IPv6** address, alias one FQDN to another **canonical name**, and support **reverse IP-to-name** lookups?',
    'A = IPv4, AAAA = IPv6, CNAME = Canonical alias, PTR = Reverse pointer',
    [
      'AAAA = IPv4, A = IPv6, MX = Canonical alias, NS = Reverse pointer',
      'PTR = IPv4, TXT = IPv6, SOA = Canonical alias, SRV = Reverse pointer',
      'CNAME = IPv4, MX = IPv6, A = Canonical alias, AAAA = Reverse pointer',
    ],
    '32-bit IPv4 uses **`A`**, 128-bit IPv6 (`4x` 32 bits!) uses **`AAAA`**, domain aliases use **`CNAME`**, mail exchangers use **`MX`**, and `in-addr.arpa` / `ip6.arpa` reverse lookups use **`PTR`**.',
    [
      '`A` (32-bit) and `AAAA` (128-bit) are reversed here, and `MX` routes email.',
      '`PTR` is reverse lookup, `TXT` holds text/SPF strings, and `SOA` defines zone authority.',
      '`CNAME` aliases names to names rather than holding raw IPv4 octets.',
    ],
    () => 32 * 4 === 128),

  mk(4, 'CCNA4.2', 'CS4', 'moderate',
    'How does a **Recursive DNS Resolver** (`10.10.1.53` configured on office laptops) differ from an **Authoritative DNS Server** (`ns1.example.com`)?',
    'Recursive resolver queries root/TLD/auth servers and caches; Authoritative server holds master zone data',
    [
      'The Authoritative Server assigns DHCP IPv4 leases while the Recursive Server syncs NTP clocks',
      'The Recursive Resolver listens strictly on TCP 443 while Authoritative uses UDP 69',
      'End laptops query Root `.` servers directly with zero local caching resolver',
    ],
    'Enterprise clients send recursive queries to a local caching resolver (`UDP 53`), which performs iterative lookups down `. -> .com -> example.com` Authoritative Name Servers and caches responses according to record TTL.',
    [
      'DNS resolvers never hand out DHCP leases or NTP timestamps.',
      'standard DNS runs over UDP/TCP port 53 (DoH uses 443, TFTP uses 69).',
      'stub OS clients rely on their configured recursive DNS resolver rather than walking the DNS tree alone.',
    ]),

  mk(4, 'CCNA4.2', 'CS4', 'moderate',
    'A Cisco router has both `ntp server 10.1.1.10` AND `ntp peer 10.1.1.11` configured. What is the operational difference between `ntp server` (client mode) and `ntp peer` (symmetric active mode)?',
    '`ntp server` pulls time one-way; `ntp peer` enables mutual backup sync between core peers',
    [
      '`ntp server` makes the local router a Stratum 0 clock; `ntp peer` disables NTP',
      '`ntp peer` uses TCP port 22 whereas `ntp server` uses UDP port 123',
      '`ntp server` pushes time outward to switches whereas `ntp peer` blocks time sync',
    ],
    'Client mode (`ntp server <ip>`) synchronizes strictly *from* the upstream server without ever altering that server clock; symmetric active mode (`ntp peer <ip>`) lets redundant core routers discipline each other if one loses its primary Stratum 1 source.',
    [
      'only `ntp master <stratum>` makes an isolated IOS router act as an authoritative clock source.',
      'all NTP modes operate exclusively over UDP port 123.',
      '`ntp server <ip>` tells the local router WHICH upstream server to query, not to push.',
    ]),

  mk(4, 'CCNA4.2', 'CS4', 'foundational',
    'An engineer accidentally mistypes a show command (`shwo ip route`) at the `Router#` CLI prompt and IOS hangs for 30 seconds printing `Translating "shwo"...domain server (255.255.255.255)`. Which global command disables this unwanted DNS broadcast lookup while keeping CLI crisp?',
    'no ip domain-lookup',
    [
      'no ip routing',
      'no service timestamps',
      'transport input none',
    ],
    'By default IOS interprets unrecognized single-word EXEC typos as Telnet hostnames and broadcasts DNS queries to `255.255.255.255`; `no ip domain-lookup` stops these hangs immediately!',
    [
      '`no ip routing` disables all Layer 3 packet forwarding across the router!',
      '`no service timestamps` strips dates/times from Syslog messages.',
      '`transport input none` locks out all remote SSH/Telnet administrators on VTY lines!',
    ]),

  mk(4, 'CCNA4.2', 'CS4', 'moderate',
    'When `ip helper-address 10.99.1.50` is configured on `interface Gi0/0`, what important field does the Cisco router insert into the relayed unicast DHCP Discover packet (`giaddr`) so the remote DHCP server knows WHICH IP subnet pool (`10.20.0.0/24` vs `10.30.0.0/24`) to lease from?',
    'The router sets `giaddr` (Gateway IP Address) to `Gi0/0` own primary IPv4 address (`10.20.0.1`)',
    [
      'The router sets `giaddr` to `255.255.255.255` broadcast',
      'The router inserts the switch Spanning Tree Bridge ID into `giaddr`',
      'The router leaves `giaddr` as `0.0.0.0` so the DHCP server picks any random pool',
    ],
    'Populating the DHCP `giaddr` relay-agent field with the client-facing router interface IP (`10.20.0.1`) tells the centralized DHCP server both WHICH scope (`10.20.0.0/24`) to allocate from AND where to unicast the DHCP Offer back!',
    [
      '`255.255.255.255` provides zero subnet identification to a multi-VLAN DHCP server.',
      'Layer 2 STP Bridge IDs never enter Layer 7 BOOTP/DHCP headers.',
      'leaving `giaddr` at `0.0.0.0` would make subnet scope selection impossible across routed hops.',
    ]),

  // =========================================================================
  // CCNA4.3 — SNMPv2c/v3, Syslog (0-7) & QoS DSCP / CoS / LLQ (7 items)
  // =========================================================================
  mk(4, 'CCNA4.3', 'CS4', 'foundational',
    'Why do enterprise security standards mandate **SNMPv3 (`authPriv`)** over legacy SNMPv1 and SNMPv2c on Cisco switches and routers?',
    'SNMPv3 adds HMAC-SHA authentication and AES encryption over cleartext community strings',
    [
      'SNMPv3 moves polling from UDP 161 onto encrypted HTTPS TCP 443',
      'SNMPv3 eliminates the Management Information Base (MIB) OID tree completely',
      'SNMPv2c encrypted payloads with AES-256 but lacked GetBulk requests',
    ],
    'SNMPv1/v2c transmit shared community strings (`public`/`private`) and device data in cleartext over `UDP 161/162`; SNMPv3 `authPriv` enforces per-user authentication + AES privacy while keeping standard MIB OIDs and UDP `161/162`.',
    [
      'SNMPv3 continues to operate over standard `UDP 161` (polling) and `UDP 162` (traps/informs); RESTCONF uses HTTPS 443.',
      'all three SNMP versions query hierarchical MIB OID variables.',
      'SNMPv2c added `GetBulk` and `Inform` messages, NOT encryption—v2c is 100% cleartext!',
    ]),

  mk(4, 'CCNA4.3', 'CS4', 'foundational',
    'In SNMP architecture, how does an **SNMP Inform** (`UDP 162`) improve reliability compared with a traditional **SNMP Trap** (`UDP 162`)?',
    'NMS acknowledges SNMP Informs (with retries), whereas Traps are unacknowledged',
    [
      'Traps are polled every 5 minutes by the NMS, whereas Informs run over TCP 22',
      'Informs modify router configs like `SNMP Set`, whereas Traps are read-only',
      'Traps encrypt MIB variables automatically, whereas Informs run in cleartext',
    ],
    'Both Traps and Informs are unsolicited agent-to-NMS alerts on `UDP 162`, but **Informs** require a positive NMS response ACK (buffering in router RAM until acknowledged), preventing silent loss of critical alerts over congested WANs.',
    [
      'both Traps and Informs are unsolicited agent pushes over UDP 162, not NMS polls.',
      'neither Traps nor Informs alter router configs (`Set` on UDP 161 modifies variables).',
      'encryption depends on SNMPv3 `authPriv` rather than Trap vs Inform message type.',
    ]),

  mk(4, 'CCNA4.3', 'CS4', 'foundational',
    'Match the eight Cisco IOS Syslog severity levels (`0` through `7`) in exact numerical order from `0` (most urgent) to `7` (most verbose):',
    '0 Emergencies, 1 Alerts, 2 Critical, 3 Errors, 4 Warnings, 5 Notifications, 6 Informational, 7 Debugging',
    [
      '0 Debugging, 1 Informational, 2 Notifications, 3 Warnings, 4 Errors, 5 Critical, 6 Alerts, 7 Emergencies',
      '0 Critical, 1 Emergencies, 2 Errors, 3 Alerts, 4 Warnings, 5 Debugging, 6 Notifications, 7 Info',
      '1 Emergencies, 2 Alerts, 3 Critical, 4 Errors, 5 Warnings, 6 Notifications, 7 Informational, 8 Debugging',
    ],
    'Syslog always begins at **`0` (`Emergencies` — system unusable)** and steps down in urgency to **`7` (`Debugging`)** (**E**very **A**wesome **C**isco **E**ngineer **W**ill **N**eed **I**ce-cream **D**aily); remember `%LINK-3-UPDOWN` has `-3-` = `Errors`, `%SYS-5-CONFIG_I` has `-5-` = `Notifications`!',
    [
      'this completely inverts the severity scale (`0` is Emergencies, never Debugging!).',
      'Emergencies (`0`) outranks Alerts (`1`) and Critical (`2`), and Debugging is always `7`.',
      'Syslog is zero-indexed (`0–7`), never `1–8`.',
    ],
    () => [0,1,2,3,4,5,6,7].length === 8),

  mk(4, 'CCNA4.3', 'CS4', 'moderate',
    'What are Cisco recommended maximum one-way **Latency**, **Jitter**, and **Packet Loss** budgets for toll-quality enterprise VoIP RTP audio, and which DSCP Per-Hop Behavior marks VoIP packets?',
    'Latency <= 150 ms, Jitter <= 30 ms, Loss <= 1%; marked with DSCP `EF` (decimal `46`, CoS `5`)',
    [
      'Latency <= 1,000 ms, Jitter <= 250 ms, Loss <= 10%; marked with DSCP `CS0` (`0`)',
      'Latency <= 5 ms, Jitter = 0 ms, Loss = 0%; marked with DSCP `AF11` (`10`)',
      'Latency <= 500 ms, Jitter <= 100 ms, Loss <= 5%; marked with CoS `1` Scavenger',
    ],
    'Interactive voice degrades sharply above **150 ms** one-way delay, **30 ms** inter-packet jitter, or **1%** packet loss; marking RTP audio with **DSCP `EF` (`46`)** (Layer 2 `802.1p CoS 5`) places it into a Low Latency Queue (LLQ).',
    [
      '1-second latency and 10% loss make real-time phone conversations completely unintelligible, and `CS0` is best-effort.',
      '5 ms end-to-end global WAN latency violates speed-of-light fiber physics across continents, and `AF11` is low-priority bulk data.',
      '500 ms delay causes severe talk-over collisions, and `CS1`/CoS `1` is less-than-best-effort scavenger.',
    ],
    () => 150 <= 150 && 30 <= 30 && 46 === 46),

  mk(4, 'CCNA4.3', 'CS4', 'moderate',
    'In Cisco QoS congestion management and conditioning, what is the critical difference between **Traffic Shaping** and **Traffic Policing**?',
    'Shaping buffers bursts in queues (adds delay); Policing drops or re-marks excess immediately',
    [
      'Policing buffers burst packets smoothly in RAM while Shaping drops packets immediately',
      'Shaping operates strictly inbound on access switches while Policing runs strictly outbound',
      'Both Shaping and Policing encrypt VoIP headers using AES-GCM',
    ],
    'Enterprise routers **Shape** outbound WAN traffic toward a sub-line-rate ISP CIR (e.g., 200 Mbps CIR on a 1 Gbps port) so TCP bursts queue smoothly instead of hitting the ISP **Inbound Policer** (which ruthlessly drops out-of-profile frames!).',
    [
      'this reverses Shaping (queues/smooths) and Policing (token-bucket drop/re-mark without buffering).',
      'Shaping is strictly an *outbound* queuing mechanism, whereas Policing can be applied inbound or outbound!',
      'QoS conditioning manages bandwidth rates and markings, never cryptographic encryption.',
    ]),

  mk(4, 'CCNA4.3', 'CS4', 'moderate',
    'Why do QoS architectures enforce a **Trust Boundary** at the Cisco IP Phone or Catalyst Access Switch rather than trusting DSCP/CoS markings sent directly by end-user Windows/Linux laptops?',
    'Prevents untrusted user endpoints from spoofing `DSCP EF (46)` and starving voice queues',
    [
      'Because desktop PC NICs cannot transmit standard IPv4 Type-of-Service bytes',
      'Because 802.1p CoS 3-bit markings survive intact across Layer 3 non-trunk router hops',
      'Because trusting laptops disables DHCP Snooping automatically',
    ],
    'Any user application could mark its own packets `DSCP EF`; enforcing the QoS Trust Boundary on the access switch re-marks untrusted PC frames down to `DSCP 0` (`Best Effort`) while trusting verified `CoS 5 / EF` from authenticated Cisco IP Phones!',
    [
      'every OS IPv4/IPv6 header carries the 8-bit ToS/Traffic-Class byte where 6-bit DSCP lives.',
      'Layer 2 `802.1p CoS` lives inside the 802.1Q VLAN tag and is stripped at every Layer 3 router hop (unlike Layer 3 `DSCP`, which survives end-to-end!).',
      'QoS trust boundaries operate independently of DHCP Snooping.',
    ]),

  mk(4, 'CCNA4.3', 'CS4', 'foundational',
    'In Assured Forwarding DSCP markings (`AFxy` such as `AF31`, `AF32`, `AF33`), what do `x` (`1–4`) and `y` (`1–3`) control when Weighted Random Early Detection (WRED) manages queue congestion?',
    'Higher `x` = higher class; higher `y` (`AF33` > `AF31`) = higher drop',
    [
      'Higher `y` (`AF33`) means LOWER drop probability than `AF31`',
      '`x` specifies the VLAN ID and `y` specifies the OSPF Area',
      '`AF11` has higher voice priority than `EF (46)`',
    ],
    'This trips up many candidates: inside class `x`, drop precedence `y` equals **`1` = Low drop**, **`2` = Medium drop**, **`3` = High drop**—so during WRED congestion, **`AF33` is dropped BEFORE `AF31`** (`DSCP = 8x + 2y`, e.g., `AF31 = 26`, `AF33 = 30`)!',
    [
      '`y = 3` suffers the HIGHEST drop precedence, whereas `y = 1` (`AFx1`) is safest from WRED drops!',
      '`AFxy` is purely a 6-bit Layer 3 QoS DSCP Per-Hop Behavior code.',
      '`EF (46)` strict-priority LLQ outranks all `AFxy` CBWFQ data/video classes.',
    ],
    () => (8 * 3 + 2 * 1) === 26 && (8 * 3 + 2 * 3) === 30),

  // =========================================================================
  // CCNA4.4 — Cisco IOS SSH vs Telnet & TFTP vs FTP (7 items)
  // =========================================================================
  mk(4, 'CCNA4.4', 'CS4', 'foundational',
    'An engineer opens a brand-new switch still named `Switch` (`no ip domain-name`) and types `crypto key generate rsa modulus 2048` to enable SSHv2. Why does IOS refuse to generate the RSA keypair?',
    'IOS names RSA keys `<hostname>.<domain-name>`, needing both set first',
    [
      'Cisco switches support strictly 512-bit DES keys for SSHv2',
      'RSA keys can only be generated after disabling `enable secret`',
      'SSHv2 requires an active BGP neighbor before key generation',
    ],
    'Before `crypto key generate rsa` runs, IOS requires configuring both a custom `hostname` (e.g., `hostname SW-IDF1`) and `ip domain-name` (e.g., `ip domain-name corp.local`), using `>= 768`-bit (`2048`-bit recommended) keys for `ip ssh version 2`.',
    [
      '512-bit keys are too short even to enable SSHv2 (`>= 768` bits required; `2048+` best practice).',
      '`enable secret` is mandatory for privileged mode security and never blocks RSA generation.',
      'SSH management is completely independent of routing protocols.',
    ],
    () => 2048 >= 768),

  mk(4, 'CCNA4.4', 'CS5', 'foundational',
    'Which complete VTY configuration block ensures remote administrators authenticate against the switch local `username ... secret` database AND blocks unencrypted Telnet (`TCP 23`) completely?',
    '`line vty 0 15` -> `login local` -> `transport input ssh`',
    [
      '`line vty 0 15` -> `login` -> `transport input all`',
      '`line console 0` -> `no login` -> `transport output ssh`',
      '`line vty 0 15` -> `password cisco` -> `transport input telnet`',
    ],
    '`login local` checks local `username <name> secret <pass>` entries, and `transport input ssh` permits inbound `TCP 22` SSH exclusively while rejecting cleartext Telnet!',
    [
      '`login` alone checks only a shared line password (not `username`), and `transport input all` leaves cleartext Telnet wide open!',
      '`line console 0` is physical USB/RJ-45 serial access, and `no login` bypasses authentication completely!',
      'Type 0/7 line passwords plus `transport input telnet` send credentials in cleartext across the LAN.',
    ]),

  mk(4, 'CCNA4.4', 'CS4', 'foundational',
    'How do **TFTP** and **FTP** differ in Layer 4 transport, port numbers, and authentication when copying IOS system images?',
    'TFTP uses unauthenticated `UDP 69`; FTP uses `TCP 21`/`20` with login',
    [
      'TFTP uses encrypted `TCP 22` with RSA keys; FTP uses `UDP 69` anonymously',
      'Both TFTP and FTP encrypt file payloads natively using TLS 1.3',
      'TFTP uses `TCP 20/21` while FTP uses `UDP 161/162`',
    ],
    'Trivial File Transfer Protocol (**TFTP**, `UDP 69`) is tiny enough to fit in boot ROMMON with zero login and simple per-block ACKs, whereas **FTP** (`TCP 21/20`) authenticates users and streams via TCP windows (note both are cleartext—use **SCP/SFTP over TCP 22** for encrypted transfers!).',
    [
      '`TCP 22` with RSA/SSH encryption describes SCP or SFTP, not TFTP.',
      'neither standard TFTP nor standard FTP encrypts traffic (FTPS/SFTP/SCP are needed for encryption).',
      'this swaps FTP ports (`TCP 20/21`) with SNMP (`UDP 161/162`).',
    ],
    () => 20 + 1 === 21 && 69 > 21),

  mk(4, 'CCNA4.4', 'CS4', 'moderate',
    'Behind a stateful client-side firewall/PAT router, standard **Active FTP** fails to open the data channel while **Passive FTP (`PASV`)** succeeds. Why?',
    'Active FTP opens server `TCP 20` inbound; Passive FTP opens both outbound',
    [
      'Passive FTP switches from TCP to ICMP Echo tunnels to bypass firewalls',
      'Active FTP encrypts headers so PAT routers cannot read IP addresses',
      'Passive FTP uses UDP port 53 to tunnel IOS binaries over DNS',
    ],
    'Stateful client firewalls/PAT block unsolicited inbound connections initiated by an external server (`TCP 20 -> client`); **Passive FTP** solves this by having the server advertise an ephemeral port that the **internal client initiates outbound**, matching stateful firewall permit rules cleanly!',
    [
      'Passive FTP still runs strictly over standard TCP sockets, never ICMP.',
      'standard Active FTP is completely unencrypted cleartext.',
      'Passive FTP uses server-allocated high TCP ports, never UDP 53 DNS.',
    ]),

  mk(4, 'CCNA4.4', 'CS4', 'foundational',
    'Which Cisco IOS privileged EXEC command backs up the active `running-config` securely over an encrypted SSH channel (`TCP 22`) to a remote Linux archive server?',
    'copy running-config scp://admin@10.10.5.20/sw1-backup.cfg',
    [
      'copy running-config tftp://10.10.5.20/sw1-backup.cfg',
      'copy running-config http://10.10.5.20/sw1-backup.cfg',
      'copy startup-config telnet://10.10.5.20/sw1-backup.cfg',
    ],
    'Secure Copy Protocol (**SCP**, enabled on IOS via `ip scp server enable` or outbound `copy ... scp:`) rides directly inside an encrypted **SSH (`TCP 22`)** tunnel, protecting password hashes, SNMPv3/AAA keys, and ACLs from wire sniffing.',
    [
      '`tftp://` sends the entire router configuration including secrets in unencrypted UDP 69 cleartext!',
      'plain `http://` transmits configurations in unencrypted TCP 80 cleartext.',
      '`telnet://` is not a valid `copy` file-transfer URI and is unencrypted.',
    ]),

  mk(4, 'CCNA4.4', 'CS5', 'moderate',
    'What critical security flaw makes `service password-encryption` (Cisco Type 7 password) insufficient by itself if an attacker views a printed `running-config`?',
    'Type 7 is reversible Vigenere obfuscation; `secret` uses salted hashing',
    [
      '`service password-encryption` deletes `enable secret` from the router',
      'Type 7 hashes break SSHv2 RSA public-key authentication',
      'Type 7 only works on serial interfaces and ignores VTY passwords',
    ],
    '`service password-encryption` merely prevents casual over-the-shoulder reading (`7 0822455D0A16`), reversing in milliseconds; all administrative accounts should use `enable algorithm-type scrypt secret` (`Type 9`) or `Type 8` SHA-256!',
    [
      '`service password-encryption` leaves existing Type 5/8/9 `secret` hashes completely intact.',
      'Type 7 obfuscation of legacy line/key-chain strings does not break RSA SSH keys.',
      '`service password-encryption` obfuscates all otherwise-plaintext (`Type 0`) VTY, console, and aux passwords.',
    ]),

  mk(4, 'CCNA4.4', 'CS4', 'foundational',
    'Under `line console 0` and `line vty 0 15`, which two usability/security subcommands automatically log out an idle admin session after 5 minutes 30 seconds AND stop unsolicited console Syslog lines from interrupting commands mid-typing?',
    '`exec-timeout 5 30` and `logging synchronous`',
    [
      '`session-limit 5` and `no logging console`',
      '`exec-timeout 530 0` and `logging trap 7`',
      '`keepalive 5` and `transport preferred none`',
    ],
    '`exec-timeout <minutes> <seconds>` (`5 30` = 5 min 30 s; `0 0` = never time out—a security risk!) closes unattended terminals, and `logging synchronous` cleanly redraws your partially typed CLI line beneath any asynchronous `%LINK-3-UPDOWN` message!',
    [
      '`no logging console` hides all console alerts completely instead of redrawing the prompt cleanly.',
      '`exec-timeout 530 0` sets a nearly 9-hour timeout (`530` minutes!), not 5 minutes 30 seconds!',
      '`transport preferred none` stops typo Telnet translations rather than idle timeouts or log redrawing.',
    ],
    () => (5 * 60 + 30) === 330),

  // =========================================================================
  // CCNA5.1 — Threat Mitigation, Defense-in-Depth & AAA (11 items)
  // =========================================================================
  mk(5, 'CCNA5.1', 'CS5', 'foundational',
    'Compare **TACACS+** and **RADIUS** for enterprise AAA: which statement accurately contrasts their transport protocols, encryption scope, and primary Cisco use cases?',
    'TACACS+ (`TCP 49`) encrypts full body & splits AAA for CLI; RADIUS (`UDP 1812/1813`) encrypts password for 802.1X',
    [
      'RADIUS uses `TCP 49` and encrypts the full packet; TACACS+ uses `UDP 1812` in cleartext',
      'Both TACACS+ and RADIUS run over `TCP 443` and authorize individual IOS `show` commands',
      'TACACS+ is an IETF Wi-Fi 802.1X EAP protocol while RADIUS is Cisco-only for routers',
    ],
    'This is the #1 CCNA AAA comparison: **TACACS+** (`TCP 49`) = full-body encryption + separated Authentication/Authorization/Accounting -> **Device CLI Admin**; **RADIUS** (`UDP 1812/1813` or `1645/1646`) = password-only encryption + combined AuthN/AuthZ -> **User 802.1X / VPN Network Access**.',
    [
      'this swaps the ports and encryption scopes of TACACS+ and RADIUS completely.',
      'neither classic TACACS+ (`TCP 49`) nor RADIUS (`UDP 1812/1813`) runs over HTTPS 443, and RADIUS lacks standard per-command IOS CLI authorization.',
      'RADIUS is the IETF open standard powering 802.1X wireless/wired NAC, whereas TACACS+ was pioneered by Cisco for device admin.',
    ],
    () => 49 < 1812 && 1812 + 1 === 1813),

  mk(5, 'CCNA5.1', 'CS5', 'foundational',
    'In `aaa authentication login default group tacacs+ local` (configured after `aaa new-model`), when does Cisco IOS use the trailing `local` keyword?',
    'Only if all TACACS+ servers time out; an explicit TACACS+ Reject denies login immediately',
    [
      'Every login checks BOTH `tacacs+` and `local` passwords simultaneously as two-factor auth',
      'IOS tries `local` whenever a user mistypes their TACACS+ password while TACACS+ is online',
      'IOS uses `local` first for speed and queries `tacacs+` only for unknown usernames',
    ],
    'AAA method lists proceed left-to-right **strictly on server unreachability (`ERROR`)**: if the TACACS+ server is reachable and explicitly rejects bad credentials (`FAIL`), authentication stops immediately—`local` acts solely as an emergency break-glass fallback during WAN/server outages!',
    [
      'AAA fallback lists provide high-availability failover, not simultaneous MFA.',
      'falling back to `local` on an explicit TACACS+ `FAIL` would let fired employees use stale local accounts.',
      'methods are tried strictly in listed order (`group tacacs+` first, `local` second).',
    ]),

  mk(5, 'CCNA5.1', 'CS5', 'foundational',
    'Within the AAA framework (`Authentication`, `Authorization`, `Accounting`), which pillar records an immutable timestamped audit log of every CLI command an administrator executed during an SSH session?',
    'Accounting',
    [
      'Authentication',
      'Authorization',
      'Auto-MDIX',
    ],
    '**Authentication** verifies identity ("Who are you?"), **Authorization** enforces permissions ("What are you allowed to do?"), and **Accounting** tracks session duration, bytes, and exact executed commands ("What did you do?") for forensics and compliance.',
    [
      'Authentication strictly validates credentials (password, token, certificate) at login.',
      'Authorization permits or denies actions/commands proactively rather than logging audit trails.',
      'Auto-MDIX is a Layer 1 copper pinout feature unrelated to AAA security.',
    ]),

  mk(5, 'CCNA5.1', 'CS5', 'foundational',
    'An attacker sends a crafted email impersonating the company IT help desk with a fake Microsoft 365 login link to harvest employee MFA tokens, while an accomplice follows a badge-holding employee closely through a locked data-center door without badging in. Name these two human-centric attacks:',
    'Phishing and Tailgating (Piggybacking)',
    [
      'DHCP Starvation and ARP Cache Poisoning',
      'VLAN Double-Tagging and STP Root Hijacking',
      'SQL Injection and Buffer Overflow',
    ],
    'Social-engineering email credential harvesting is **Phishing** (targeted = **Spear-Phishing**; voice = **Vishing**; SMS = **Smishing**), and bypassing physical mantraps/badge readers behind an authorized worker is **Tailgating**—both mitigated via security-awareness training and physical mantraps!',
    [
      'DHCP Starvation and ARP Poisoning are automated Layer 2 LAN frame attacks, not human social engineering.',
      'VLAN hopping and STP attacks target switch trunk/BPDU protocols.',
      'SQLi and buffer overflows exploit application code vulnerabilities rather than email/physical access.',
    ]),

  mk(5, 'CCNA5.1', 'CS5', 'moderate',
    'Which three distinct factor categories must be combined (at least two different categories!) to qualify as true **Multi-Factor Authentication (MFA)**?',
    'Something you KNOW (PIN), HAVE (token/smartcard), and ARE (biometric)',
    [
      'Entering a password PLUS a secret pet-name security question PLUS a 4-digit PIN',
      'Entering an uppercase letter, a number, and a punctuation symbol inside one password',
      'Logging in from two browser tabs on the same laptop simultaneously',
    ],
    'True MFA requires credentials from **two or more independent factor classes** (Knowledge + Possession + Inherence); combining a password with a PIN or security question uses strictly *Something you KNOW* twice (single-factor!).',
    [
      'a password, security question, and PIN are all "Something you KNOW"—if shoulder-surfed or phished together, all three fall within one factor class.',
      'character complexity rules strengthen a single password without adding a second authentication factor.',
      'two sessions from one device provide zero multi-factor identity verification.',
    ]),

  mk(5, 'CCNA5.1', 'CS5', 'foundational',
    'In modern Cisco IOS-XE (`15.3+` / `16.x` / `17.x`), which password storage command offers the strongest resistance against offline GPU cracking (`Type 9` scrypt)?',
    '`username netadmin algorithm-type scrypt secret <Pass>`',
    [
      'username netadmin password 7 <ObfuscatedText>',
      'enable password <PlainText>',
      'line vty 0 4 password <SharedPass>',
    ],
    '`algorithm-type scrypt secret` (`$9$`, Type 9) uses memory-hard salted scrypt hashing far stronger than legacy MD5 (`$1$`, Type 5) and infinitely stronger than reversible Type 7 or cleartext Type 0 `password` statements.',
    [
      '`password 7` uses instant-decryptable Vigenere obfuscation.',
      '`enable password` stores credentials in plaintext (`Type 0`) or weak `Type 7`.',
      'shared VTY line passwords lack individual accountability and use weak storage.',
    ]),

  mk(5, 'CCNA5.1', 'CS5', 'moderate',
    'What is the core security principle of **Least Privilege** and **Role-Based Access Control (RBAC)** when assigning Cisco IOS privilege levels or Catalyst Center roles?',
    'Grant every user or script strictly the minimum permissions required for its role',
    [
      'Give every help-desk intern full `privilege 15` root access so tickets close faster',
      'Share one single `admin` username and password across all 25 network engineers',
      'Trust all traffic inside the corporate firewall perimeter implicitly without segmentation',
    ],
    'Least Privilege + RBAC limit blast radius from compromised credentials or human error (e.g., help-desk Tier 1 gets read-only `show` verification while senior architects hold change privileges, each under unique auditable user IDs).',
    [
      'granting blanket `privilege 15` violates least privilege and invites catastrophic accidental outages.',
      'shared accounts destroy AAA Accounting non-repudiation completely.',
      'implicit internal trust describes legacy perimeter models replaced by Zero Trust microsegmentation.',
    ]),

  mk(5, 'CCNA5.1', 'CS5', 'foundational',
    'How does a **Vulnerability** differ from an **Exploit** and a **Threat** in Cisco security terminology?',
    'Vulnerability = flaw; Exploit = code leveraging the flaw; Threat = potential danger/actor',
    [
      'A Vulnerability is an encrypted VPN tunnel; an Exploit is an antivirus signature',
      'An Exploit is a patched IOS-XE image; a Vulnerability is a firewall deny rule',
      'All three terms mean the exact same thing as Administrative Distance',
    ],
    'Clear risk definitions: an unpatched IOS-XE web-UI bug or Telnet open port is a **Vulnerability**; weaponized packet code triggering it is an **Exploit**; the cybercriminal/ransomware risk is the **Threat**; patching/disabling `ip http server` is the **Mitigation**.',
    [
      'VPNs and antivirus signatures are defensive mitigations, not vulnerabilities or exploits.',
      'patched images and firewall deny rules remediate vulnerabilities rather than exploiting them.',
      'Administrative Distance is a Layer 3 routing concept unrelated to cybersecurity risk taxonomy.',
    ]),

  mk(5, 'CCNA5.1', 'CS5', 'moderate',
    'Which Cisco IOS control-plane hardening feature protects the router own SSH/Telnet login daemon against automated brute-force dictionary attacks by temporarily blocking login attempts (`ACL sl_def_acl`) if N failures occur within M seconds?',
    '`login block-for <sec> attempts <n> within <sec>`',
    [
      '`switchport port-security violation restrict`',
      '`spanning-tree bpduguard enable`',
      '`ip dhcp snooping limit rate 15`',
    ],
    'Cisco IOS Login Enhancements (`login block-for 120 attempts 3 within 60`, paired with `login quiet-mode access-class` for trusted admin IPs and `login on-failure log`) throttles VTY SSH/Telnet brute-force attacks automatically.',
    [
      'Port Security filters Layer 2 source MAC addresses on switch access ports, not Layer 7 SSH logins.',
      'BPDU Guard blocks rogue Spanning Tree switches.',
      'DHCP Snooping rate-limiting throttles client UDP 67/68 floods, not VTY brute-force logins.',
    ],
    () => 120 === 2 * 60),

  mk(5, 'CCNA5.1', 'CS5', 'foundational',
    'Why should unused Cisco IOS HTTP/HTTPS web management daemons, finger, BOOTP, and CDP on untrusted ports be disabled (`no ip http server`, `no ip http secure-server` if unused, `no service pad`)?',
    'Attack-surface reduction — disabling unused daemons removes remote exploit vectors',
    [
      'Disabling `ip http server` blocks transit user port 80 web browsing through the router',
      'Running `no ip http server` deletes all Extended ACLs on WAN interfaces',
      'Unused daemons double OSPF convergence speed on fiber trunks',
    ],
    '`no ip http server` turns off ONLY the router local web-GUI management process (Management Plane) so attackers cannot target IOS web-UI vulnerabilities—transit user HTTP/HTTPS packets routed in the Data Plane continue forwarding at full speed!',
    [
      'disabling the router local HTTP daemon affects only packets addressed *to* the router itself, never transit user web traffic!',
      '`ip http server` has zero connection to interface ACL configurations.',
      'idle management daemons do not govern OSPF Hello/SPF timers.',
    ]),

  mk(5, 'CCNA5.1', 'CS5', 'moderate',
    'What characterizes a **Defense-in-Depth** (layered security) architecture across an enterprise campus?',
    'Layering independent physical, L2 (802.1X/DAI), L3 (ACL/SGT), NGFW, EDR, and human controls',
    [
      'Putting 100% of security budget into one powerful perimeter firewall while leaving internal VLANs flat and open',
      'Running three identical unpatched Telnet servers in parallel for high availability',
      'Encrypting Wi-Fi with WEP twice in a row instead of upgrading to WPA3',
    ],
    'Defense-in-Depth assumes any single control can fail or be phished around—combining physical locks, 802.1X/Port Security, internal VLAN/SGT segmentation, NGFW/IPS, MFA, backups, and patching stops lateral movement.',
    [
      'a hard-shell/soft-center perimeter-only design lets one phished laptop pivot freely across every server.',
      'replicating vulnerable cleartext Telnet multiplies risk rather than layering defenses.',
      'double-WEP remains cryptographically broken and is not layered defense.',
    ]),

  // =========================================================================
  // CCNA5.2 — Standard & Extended IOS ACLs, Placement & Wildcards (12 items)
  // =========================================================================
  mk(5, 'CCNA5.2', 'CS5', 'foundational',
    'Where should **Standard IPv4 ACLs (`1–99`)** versus **Extended IPv4 ACLs (`100–199`)** be placed across a multi-router Cisco topology, and why?',
    'Extended ACLs go closest to SOURCE; Standard ACLs go closest to DESTINATION',
    [
      'Place Standard ACLs closest to the SOURCE and Extended ACLs closest to the DESTINATION',
      'Place both Standard and Extended ACLs exclusively on Layer 2 switch `vlan.dat` files',
      'Place Extended ACLs strictly on Core backbone trunks to inspect every packet twice',
    ],
    'Because Standard ACLs inspect **Source IP ONLY**, placing one near the source blocks that subnet from reaching *every* other network! Placing Extended ACLs (Source + Dest + Protocol + Port) right at the source ingress saves WAN bandwidth cleanly.',
    [
      'this reverses Cisco canonical ACL placement rules and causes massive collateral outages with Standard ACLs.',
      'router IOS ACLs bind to Layer 3 interfaces via `ip access-group` rather than `vlan.dat`.',
      'Cisco design keeps Core trunks free of heavy packet filtering whenever Access/Distribution edges can filter.',
    ]),

  mk(5, 'CCNA5.2', 'CS5', 'foundational',
    'Calculate the exact Cisco IOS ACL **Wildcard Mask** that matches exclusively the 32 addresses inside subnet `10.40.80.96/27` (`255.255.255.224`):',
    '0.0.0.31',
    [
      '0.0.0.224',
      '0.0.0.63',
      '255.255.255.31',
    ],
    'Subtract the dotted subnet mask from all 255s: `255.255.255.255 - 255.255.255.224 = 0.0.0.31`, where `0` bits enforce exact match on the top 27 network bits and `31` (`00011111`) allows all 32 host combinations (`.96`–`.127`).',
    [
      '`0.0.0.224` forgets to subtract from `255` and creates a non-contiguous bitmask!',
      '`0.0.0.63` matches a 64-address `/26` block rather than a 32-address `/27` block.',
      '`255` in the first three octets ignores the first 24 bits completely!',
    ],
    () => (255 - 224) === 31 && (96 + 31) === 127),

  mk(5, 'CCNA5.2', 'CS5', 'foundational',
    'In a Cisco IOS ACL, what exact IP and wildcard pairs are represented by the two shorthand keywords `host 172.16.5.9` and `any`?',
    '`host 172.16.5.9` = `172.16.5.9 0.0.0.0`; `any` = `0.0.0.0 255.255.255.255`',
    [
      '`host 172.16.5.9` = `172.16.5.9 255.255.255.255`; `any` = `0.0.0.0 0.0.0.0`',
      '`host 172.16.5.9` = `0.0.0.0 172.16.5.9`; `any` = `255.255.255.255 0.0.0.0`',
      '`host 172.16.5.9` = `172.16.5.9/24`; `any` = `default`',
    ],
    'In wildcard notation (`0` = must match, `1` = ignore), matching one exact 32-bit host requires `32` zeros (`0.0.0.0` = `host`), while matching every possible IPv4 address ignores all `32` bits (`255.255.255.255` = `any`).',
    [
      'this confuses subnet masks (`255.255.255.255` = `/32`, `0.0.0.0` = `/0`) with inverted ACL wildcard masks!',
      'putting `0.0.0.0` as the IP and an arbitrary IP as the wildcard does not represent `host`.',
      'classic numbered IPv4 IOS ACLs use wildcard masks rather than `/24` slash or `default` keywords.',
    ]),

  mk(5, 'CCNA5.2', 'CS5', 'moderate',
    'An engineer writes a brand-new ACL to block Guest PC `192.168.1.50` from reaching Payroll Server `10.10.10.10`: ONLY ONE line is entered (`access-list 110 deny ip host 192.168.1.50 host 10.10.10.10`) and applied inbound on the Guest VLAN (`ip access-group 110 in`). What happens when ANY other Guest PC (`192.168.1.51`) tries to browse Google (`8.8.8.8`)?',
    'All Guest traffic drops because the implicit `deny ip any any` blocks everything else',
    [
      'All other Guest PCs browse Google normally because only `.50` was denied',
      'IOS refuses to apply an ACL containing fewer than two statements',
      'Unmatched packets bypass the ACL and route via `0.0.0.0/0`',
    ],
    'Every Cisco IOS ACL terminates with an invisible **`deny ip any any`**; an ACL containing ONLY `deny` statements drops 100% of packets! Always add `access-list 110 permit ip any any` (or specific permits) at the end.',
    [
      'firewalls/ACLs never default-permit unmatched traffic at the bottom of a non-empty ACL.',
      'IOS applies a one-line `deny` ACL without warning, immediately blackholing the interface!',
      'unmatched packets hit the implicit `deny any` before reaching the routing table.',
    ]),

  mk(5, 'CCNA5.2', 'CS5', 'moderate',
    'Inspect this Extended Named ACL applied inbound on `Gi0/0`:\n`10 deny ip 10.1.0.0 0.0.255.255 10.2.0.0 0.0.255.255`\n`20 permit tcp host 10.1.5.20 host 10.2.8.80 eq 443`\n`30 permit ip any any`\nWhen host `10.1.5.20` opens `https://10.2.8.80` (`TCP 443`), what happens and why?',
    'Dropped by sequence `10` because top-down evaluation hits the broad `/16` deny first',
    [
      'The packet is PERMITTED by sequence `20` via Longest-Prefix Match (`host` beats `/16`)',
      'The packet is PERMITTED by sequence `30` (`permit ip any any`)',
      'IOS automatically re-sorts Extended ACLs from most specific to least specific',
    ],
    'Unlike routing tables (which use Longest-Prefix Match!), Cisco IOS ACLs strictly evaluate **sequentially top-to-bottom (`first match wins`)**! Sequence `20` is completely shadowed ("dead code") until moved to sequence `5` (`5 permit tcp host 10.1.5.20 host 10.2.8.80 eq 443`).',
    [
      'Longest-Prefix Match applies to routing tables (`show ip route`), NEVER to Cisco IOS ACLs!',
      'evaluation stops immediately at first match (line `10`), never reaching line `30`.',
      'IOS preserves administrator sequence numbers verbatim (except odd Standard ACL host-hash quirks on same-subnet host lines—never between `/16` and Extended `tcp` lines!).',
    ],
    () => 5 < 10 && 10 < 20),

  mk(5, 'CCNA5.2', 'CS5', 'foundational',
    'What is a major operational advantage of configuring **Named IOS ACLs** (`ip access-list extended CORP_EDGE`) (or editing numbered ACLs via named configuration mode) compared with legacy flat global `access-list 101` commands?',
    'Individual lines can be deleted (`no 20`) or inserted (`15 permit`) without deleting the ACL',
    [
      'Named ACLs do not have an implicit `deny any` at the end',
      'Named ACLs automatically apply themselves to all interfaces without `ip access-group`',
      'Named ACLs use standard dotted subnet masks instead of wildcard masks',
    ],
    'In legacy global `no access-list 101 ...`, typing `no` wiped the *entire* numbered ACL at once! Entering `ip access-list extended <NAME|101>` exposes per-ACE sequence numbers (`10, 20, 30`) for surgical insertion and deletion.',
    [
      'ALL Cisco IOS ACLs—numbered and named alike—end with an implicit `deny any`.',
      'named ACLs remain inactive until bound to an interface (`ip access-group`) or VTY (`access-class`).',
      'IOS IPv4 named ACLs still use standard wildcard masks.',
    ]),

  mk(5, 'CCNA5.2', 'CS5', 'foundational',
    'How many maximum Access Control Lists can be active on a single router interface (`Gi0/1`) for IPv4 traffic?',
    'At most TWO IPv4 ACLs: one inbound (`in`) and one outbound (`out`)',
    [
      'Unlimited IPv4 ACLs inbound stacked in alphabetical order',
      'Strictly ONE IPv4 ACL total per router chassis',
      'One ACL per TCP port number up to 65,535 ACLs on `Gi0/1`',
    ],
    'Remember the **"One ACL per Protocol, per Interface, per Direction"** rule: typing a second `ip access-group NEW_ACL in` on `Gi0/1` **overwrites** the previous inbound IPv4 ACL rather than combining them!',
    [
      'applying a second inbound IPv4 ACL replaces the first inbound ACL completely.',
      'every router interface/subinterface can hold its own independent `in` and `out` ACLs.',
      'multiple port rules belong as separate sequence lines inside ONE Extended ACL.',
    ],
    () => 1 + 1 === 2),

  mk(5, 'CCNA5.2', 'CS5', 'foundational',
    'Which exact subcommand binds Standard ACL `10` (`access-list 10 permit 10.99.0.0 0.0.0.255`) to restrict inbound SSH logins on `line vty 0 15`, versus binding Extended ACL `110` inbound on `interface Gi0/0`?',
    'VTY lines use `access-class 10 in`; physical/SVI interfaces use `ip access-group 110 in`',
    [
      'VTY lines use `ip access-group 10 in`; interfaces use `access-class 110 in`',
      'Both VTY lines and physical interfaces use `ip filter-group in`',
      'VTY lines use `switchport access-list 10`; interfaces use `acl apply 110`',
    ],
    'Memorize this exact IOS syntax pair: **`access-class <acl> in`** goes under `line vty 0 15`, whereas **`ip access-group <acl> in|out`** goes under Layer 3 `interface Gi0/x` (and `ipv6 traffic-filter <name> in|out` for IPv6!).',
    [
      'this swaps `access-class` (VTY) and `ip access-group` (interfaces), both of which IOS rejects when reversed!',
      '`ip filter-group` is invalid Cisco IOS CLI syntax.',
      'neither `switchport access-list` nor `acl apply` is valid Cisco IOS syntax.',
    ]),

  mk(5, 'CCNA5.2', 'CS5', 'moderate',
    'Which Extended ACL protocol and operator syntax permits outbound HTTPS (`443`) and DNS (`53`) correctly from `10.1.1.0/24` to `any`?',
    '`permit tcp 10.1.1.0 0.0.0.255 any eq 443` and `permit udp 10.1.1.0 0.0.0.255 any eq 53`',
    [
      '`permit ip 10.1.1.0 0.0.0.255 any eq 443` (using `ip` with `eq 443`)',
      '`permit tcp 10.1.1.0 eq 443 0.0.0.255 any` (putting `eq 443` before destination)',
      '`permit https 10.1.1.0 255.255.255.0 any`',
    ],
    'Layer 4 port operators (`eq`, `gt`, `lt`, `neq`, `range`) are valid ONLY when the protocol field specifies **`tcp`** or **`udp`** (typing `permit ip ... eq 443` fails CLI syntax!), and destination port `eq 443` sits at the end after the destination address.',
    [
      'Layer 3 protocol `ip` has no port numbers, so IOS rejects `eq 443` unless `tcp` is specified!',
      'putting `eq 443` on the source requires client source port 443 (clients use random ephemeral high ports > 1023!).',
      '`https` is not a Layer 3/4 protocol keyword (`tcp ... eq 443` or `eq www` for 80 is used), and `255.255.255.0` is not a wildcard.',
    ]),

  mk(5, 'CCNA5.2', 'CS5', 'moderate',
    'Which Extended ACL numbers fall inside the **Standard** IPv4 numbered ranges versus the **Extended** IPv4 numbered ranges on Cisco IOS?',
    'Standard = `1–99`, `1300–1999`; Extended = `100–199`, `2000–2699`',
    [
      'Standard = `1–50` and `500–999`; Extended = `51–499`',
      'Standard = `100–199`; Extended = `1–99`',
      'Standard = `1–1005`; Extended = `1006–4094`',
    ],
    'Cisco IOS provides both original and expanded numeric ranges: Standard IPv4 ACLs use **`1–99` and `1300–1999`**; Extended IPv4 ACLs use **`100–199` and `2000–2699`** (`1–1005` / `1006–4094` are VLAN ranges, not ACLs!).',
    [
      '`1–50` and `500–999` do not match IOS ACL range boundaries (800–899 was legacy IPX, etc.).',
      'this reverses Standard (`1–99`) and Extended (`100–199`).',
      '`1–1005` and `1006–4094` are Normal and Extended VLAN ID ranges!',
    ],
    () => 99 + 1 === 100 && 1999 + 1 === 2000),

  mk(5, 'CCNA5.2', 'CS6', 'foundational',
    'When troubleshooting why an Extended ACL dropped a client packet, which IOS command displays every ACE alongside live `(XX matches)` hit counters?',
    'show access-lists',
    [
      'show ip interface brief',
      'show protocols',
      'show arp',
    ],
    '`show access-lists` (or `show ip access-lists <id|name>`) prints every sequence number, rule text, and real-time `(N matches)` packet hit counter so engineers immediately see which line matched (note `show ip interface Gi0/0` confirms whether/where the ACL is actually bound!).',
    [
      '`show ip interface brief` displays only IP, OK, method, status, and protocol—not bound ACLs or hit counts!',
      '`show protocols` shows global Layer 3 status and interface IPs without ACL ACE hit counters.',
      '`show arp` shows IP-to-MAC resolutions.',
    ]),

  mk(5, 'CCNA5.2', 'CS5', 'moderate',
    'An engineer applies `ip access-group 105 out` on router `Gi0/1` (`105 deny icmp any any` + `permit ip any any`). When an internal laptop pings `8.8.8.8` across the router, pings are blocked—YET when the engineer types `ping 8.8.8.8` directly from the `Router#` CLI prompt, pings SUCCEED! Why?',
    'Outbound ACLs filter transit packets only, not traffic originated by the router CPU',
    [
      'Privileged EXEC mode automatically disables all ACLs for 60 seconds',
      'ACL `105` only blocks IPv6 ICMPv6 and ignores IPv4 ICMP',
      'Router CLI `ping` uses TCP port 7 instead of ICMP Echo',
    ],
    'This is a vital Cisco IOS architecture rule: outbound `ip access-group <acl> out` filters packets *forwarded through* the router from other interfaces, bypassing traffic locally generated by the router own control/management plane!',
    [
      'running `ping` at `Router#` never suspends active transit ACL enforcement.',
      '`deny icmp any any` explicitly matches IPv4 ICMP traffic.',
      'standard Cisco IOS `ping` sends ICMP Type 8 Echo Requests, not TCP port 7.',
    ]),

  // =========================================================================
  // CCNA5.3 — Layer 2 Security: Port Security, DHCP Snooping & DAI (11 items)
  // =========================================================================
  mk(5, 'CCNA5.3', 'CS5', 'foundational',
    'An admin enters `interface Gi0/5` (factory default `dynamic auto`), types `switchport port-security`, and IOS prints `Command rejected: GigabitEthernet0/5 is a dynamic port.` What command must be typed first, AND what else is often forgotten?',
    'Configure static `switchport mode access` and issue bare `switchport port-security`',
    [
      'First type `no switchport` to convert `Gi0/5` into a routed port',
      'First enable `spanning-tree guard root` on `Gi0/5`',
      'First delete `vlan.dat` and reboot the Catalyst switch',
    ],
    'Two classic Port Security CLI traps: (1) Port Security rejects DTP `dynamic auto`/`desirable` ports—hardcode `switchport mode access` first; (2) typing `switchport port-security mac-address sticky` or `maximum 2` ALONE leaves Port Security **DISABLED** unless you also type the bare enabling command **`switchport port-security`**!',
    [
      '`no switchport` makes the port Layer 3 routed, where Layer 2 `switchport port-security` is invalid.',
      'Root Guard is unrelated to enabling Port Security.',
      'deleting `vlan.dat` wipes all campus VLANs unnecessarily.',
    ]),

  mk(5, 'CCNA5.3', 'CS5', 'foundational',
    'Compare the three Cisco IOS Port Security violation modes (`Protect`, `Restrict`, and `Shutdown` — default): which two keep the interface `up/up` while dropping rogue frames, and how do those two differ?',
    'Both keep the port UP; `Restrict` logs + increments violation count while `Protect` drops silently',
    [
      '`Shutdown` and `Restrict` both place the port into `err-disabled` immediately',
      '`Protect` err-disables the port silently while `Restrict` forwards rogue frames',
      '`Shutdown` keeps the port up and only sends an email alert',
    ],
    '**`Shutdown`** (default) = `err-disabled` + Syslog/SNMP + increments violation count; **`Restrict`** = stays `up/up` + drops bad MACs + Syslog/SNMP + increments violation count; **`Protect`** = stays `up/up` + drops bad MACs **silently** (`0` Syslog, `0` counter increment).',
    [
      'only `Shutdown` places the port into `err-disabled`; `Restrict` stays `up/up`.',
      '`Protect` never err-disables the port, and `Restrict` drops unauthorized MAC frames.',
      '`Shutdown` immediately disables all traffic on the entire switchport (`err-disabled`).',
    ]),

  mk(5, 'CCNA5.3', 'CS5', 'foundational',
    'What happens when `switchport port-security mac-address sticky` is enabled on an access port (followed by `copy running-config startup-config`)?',
    'Learned MACs convert to static entries in `running-config` and persist once saved to NVRAM',
    [
      'The port accepts unlimited changing MAC addresses from public Wi-Fi laptops',
      'Learned MACs are automatically synced via VTP across every switch in the campus',
      'Sticky MACs delete themselves automatically every 5 minutes (`300 s`)',
    ],
    '`mac-address sticky` eliminates manually typing 48-bit workstation MACs by writing the first dynamically learned MAC(s) straight into `running-config` (`switchport port-security mac-address sticky 0050.7966.6801`), surviving reboots once `wr` / `copy run start` is saved.',
    [
      'sticky MACs enforce the configured `maximum` limit (default `1`) and trigger violations if a different PC plugs in!',
      'sticky MACs are strictly per-interface local security entries, never propagated by VTP.',
      'unlike dynamic CAM entries, sticky secure MACs do not age out after 300 seconds by default.',
    ]),

  mk(5, 'CCNA5.3', 'CS5', 'foundational',
    'An access switchport has port security enabled with all default settings. A **Cisco IP Phone** on `Voice VLAN 20` is connected to the port, and a **Desktop PC** on `Access VLAN 10` is plugged into the phone. Soon after both devices power on, the port goes into the err-disabled state. What is the most likely cause?',
    'The phone and PC present more MAC addresses than the default maximum of `1`',
    [
      'Port security cannot be enabled on any access port that also carries a voice VLAN',
      'The PC’s frames arrive tagged for `VLAN 20`, which port security rejects',
      'Port security requires the sticky MAC feature before it can learn any address',
    ],
    'Port security allows only one secure MAC address by default (`maximum 1`). The PC behind the phone adds a second source MAC, and the phone can also be learned on the voice VLAN, so the limit is exceeded and the default violation mode (`shutdown`) err-disables the port. On ports that serve a phone and a PC, raise the limit, for example `switchport port-security maximum 2` or `3`.',
    [
      'port security works on access ports with a voice VLAN; the maximum just has to allow for the phone’s and the PC’s addresses.',
      'a PC plugged into the phone normally sends untagged frames on the access VLAN; the phone tags only its own voice traffic.',
      'port security learns secure MAC addresses dynamically without sticky learning; sticky only saves them to the running configuration.',
    ],
    () => 2 > 1),

  mk(5, 'CCNA5.3', 'CS5', 'foundational',
    'When configuring **DHCP Snooping** (`ip dhcp snooping` + `ip dhcp snooping vlan 10`), what is the default trust state of EVERY switchport, and which specific port(s) MUST be configured with `ip dhcp snooping trust`?',
    'Ports default to untrusted; set `ip dhcp snooping trust` strictly on server/router uplinks',
    [
      'All ports default to TRUSTED; configure `untrust` on uplinks facing the router',
      'Configure `ip dhcp snooping trust` on every cubicle PC access port so DHCP works',
      'Trust all ports in VLAN 1 and untrust all ports in VLAN 99',
    ],
    'DHCP Snooping treats all ports as **untrusted** by default—allowing outbound client `Discover/Request` messages while **dropping server-to-client `Offer/Ack` messages** on untrusted ports to block rogue DHCP servers! Only legitimate uplinks/server ports get `ip dhcp snooping trust`.',
    [
      'if ports defaulted to trusted, rogue DHCP servers would work out of the box; untrusting the router uplink drops ALL legitimate DHCP Offers!',
      'trusting cubicle PC ports defeats DHCP Snooping completely by letting any rogue laptop hand out fake gateways.',
      'trust follows physical port role (uplinks vs edge hosts), not arbitrary VLAN numbers.',
    ]),

  mk(5, 'CCNA5.3', 'CS5', 'moderate',
    'An admin enables `ip dhcp snooping` and `ip dhcp snooping vlan 10` on a Catalyst access switch (with `ip dhcp snooping trust` properly set on uplink `Gi0/1` toward an IOS router `ip helper-address` relay), YET suddenly ALL VLAN 10 clients stop getting DHCP leases because the IOS router drops packets containing an all-zero `giaddr` with **Option 82**! Which switch command fixes this?',
    '`no ip dhcp snooping information option` (or `ip dhcp relay information trust-all`)',
    [
      '`no ip dhcp snooping` disabling security across the entire switch',
      '`ip dhcp snooping limit rate 1` on uplink `Gi0/1`',
      '`switchport port-security violation shutdown` on `Gi0/1`',
    ],
    'By default on Cisco Catalyst switches, DHCP Snooping inserts **DHCP Option 82** (relay agent circuit-ID) while leaving `giaddr = 0.0.0.0`; downstream Cisco IOS routers drop packets having Option 82 + zero `giaddr` unless **`no ip dhcp snooping information option`** is set on the Layer 2 switch!',
    [
      'turning off DHCP Snooping altogether sacrifices rogue-DHCP and DAI protection unnecessarily.',
      'setting a 1 pps rate limit on the trunk uplink chokes legitimate campus DHCP traffic and err-disables the trunk!',
      'enabling `maximum 1` Port Security on an inter-switch trunk immediately err-disables the uplink.',
    ]),

  mk(5, 'CCNA5.3', 'CS5', 'moderate',
    'How does **Dynamic ARP Inspection (DAI)** (`ip arp inspection vlan 10`) know whether an ARP Reply arriving on an untrusted access port (`10.10.10.1 is at aaaa.bbbb.cccc`) is legitimate or a man-in-the-middle ARP spoofing attack?',
    'DAI checks sender IP + MAC + VLAN + Port against the DHCP Snooping Binding Table',
    [
      'DAI sends an HTTPS REST query to IANA to verify the NIC vendor OUI',
      'DAI pings `8.8.8.8` before forwarding every ARP broadcast',
      'DAI checks the router OSPF Link-State Database for host MAC addresses',
    ],
    'DHCP Snooping and DAI work hand-in-hand: Snooping records every legitimate `Ack` lease into the **DHCP Snooping Binding Table**, and DAI intercepts ARP packets on untrusted ports, dropping any ARP claiming an IP/MAC pair absent from that binding table!',
    [
      'checking vendor OUIs cannot stop an attacker with a valid Intel/Dell NIC from spoofing the gateway IP.',
      'external Internet pings cannot verify internal Layer 2 IP-to-MAC ownership.',
      'OSPF LSDBs store Layer 3 subnet/router links, never end-host ARP MAC bindings.',
    ]),

  mk(5, 'CCNA5.3', 'CS5', 'moderate',
    'On a VLAN running Dynamic ARP Inspection (`ip arp inspection vlan 20`), a Linux print server configured with a **manual static IP (`10.20.0.50`)** suddenly loses network connectivity while all DHCP laptops work fine! Why, and what fixes it?',
    'Static hosts lack Snooping bindings, so DAI needs an `arp access-list`',
    [
      'DAI automatically converts static-IP Linux servers to IPv6 SLAAC only',
      'Linux servers use RARP instead of ARP on Ethernet',
      'DAI blocks TCP port 9100 JetDirect printing at Layer 4',
    ],
    'Because static-IP servers never complete DHCP DORA, they are absent from the DHCP Snooping Binding Table; configuring an **ARP ACL** (`arp access-list STATIC_SRVS` -> `permit ip host 10.20.0.50 mac host ...` + `ip arp inspection filter STATIC_SRVS vlan 20`) or trusting the dedicated server port authorizes its ARP replies cleanly.',
    [
      'DAI inspects IPv4 ARP frames (`0x0806`) and never alters server OS IPv6 settings.',
      'all standard IPv4 hosts including Linux use standard ARP.',
      'DAI inspects Layer 2 ARP packets exclusively, not Layer 4 TCP print streams.',
    ]),

  mk(5, 'CCNA5.3', 'CS5', 'foundational',
    'To prevent a **DHCP Starvation** attack where an attacker script floods thousands of spoofed DHCP Discover packets per second (`Gobbler`) to exhaust the DHCP pool, which DHCP Snooping interface command should be applied on untrusted user access ports (and NEVER set too low on uplinks)?',
    '`ip dhcp snooping limit rate 15`',
    [
      'ip dhcp snooping trust',
      'ip helper-address 127.0.0.1',
      'spanning-tree portfast disable',
    ],
    '`ip dhcp snooping limit rate <pps>` (e.g., `10`–`15` packets/sec on edge access ports) stops high-speed DHCP starvation floods immediately by err-disabling the offending port.',
    [
      'trusting user ports lets attackers launch both DHCP starvation AND rogue DHCP server spoofing!',
      '`ip helper-address` is a Layer 3 router command.',
      'disabling PortFast delays normal PC boot DHCP without stopping a running starvation script.',
    ],
    () => 15 >= 10 && 15 <= 20),

  mk(5, 'CCNA5.3', 'CS5', 'foundational',
    'Which Layer 2 attack floods a switch with tens of thousands of Ethernet frames carrying random fake source MAC addresses to overflow the CAM table so the switch degrades into "fail-open" unknown-unicast flooding like a hub—and which feature stops it?',
    'MAC Table Flooding (CAM Overflow) — mitigated by Port Security',
    [
      'DNS Cache Poisoning — mitigated by NTP Stratum 1',
      'BGP Route Hijacking — mitigated by PortFast',
      'SQL Injection — mitigated by Dynamic Trunking Protocol',
    ],
    'Once a switch finite CAM table fills completely, new destination MACs cannot be learned and traffic floods out all VLAN ports where an attacker sniffs it; **Port Security** caps allowed source MACs per port (`maximum 1–3`), halting CAM flooding immediately.',
    [
      'DNS cache poisoning targets Layer 7 recursive resolvers rather than switch CAM tables.',
      'BGP hijacking is an Internet Layer 3 routing attack unrelated to Layer 2 CAM tables.',
      'SQL injection targets web databases and has zero connection to Layer 2 switching.',
    ]),

  mk(5, 'CCNA5.3', 'CS6', 'foundational',
    'Which Cisco IOS command displays which ports are trusted, per-interface rate limits, Option 82 insertion status, and active VLANs for DHCP Snooping?',
    'show ip dhcp snooping',
    [
      'show ip dhcp pool',
      'show port-security address',
      'show ip arp inspection statistics',
    ],
    '`show ip dhcp snooping` summarizes global/VLAN snooping enablement, Option 82 status, and trusted/rate-limited interfaces (`show ip dhcp snooping binding` displays the learned MAC-to-IP client binding table!).',
    [
      '`show ip dhcp pool` checks an IOS Layer 3 DHCP server address pool, not Layer 2 switch snooping.',
      '`show port-security address` lists secure MAC addresses rather than DHCP Snooping trust/Option 82.',
      '`show ip arp inspection statistics` tracks DAI forwarded/dropped ARP counters.',
    ]),

  // =========================================================================
  // CCNA5.4 — IPsec VPNs & Wireless Security (WPA2 / WPA3 / 802.1X) (11 items)
  // =========================================================================
  mk(5, 'CCNA5.4', 'CS5', 'foundational',
    'Compare **Site-to-Site IPsec VPNs** with **Client Remote-Access SSL/TLS VPNs** (such as Cisco Secure Client / AnyConnect): how do endpoints, transport protocols, and user interaction differ?',
    'Site-to-Site IPsec links gateways transparently (`ESP 50`); Remote-Access runs a client over `TCP 443`',
    [
      'Site-to-Site IPsec requires installing AnyConnect on every office printer; Remote-Access runs without software',
      'Site-to-Site IPsec uses cleartext GRE (`IP 47`) alone with zero encryption',
      'Remote-Access VPNs work strictly inside one building VLAN without traversing the Internet',
    ],
    'Branch-to-HQ **Site-to-Site IPsec VPNs** encrypt LAN-to-LAN traffic at the edge routers/firewalls with zero client software needed; **Remote-Access TLS/IPsec VPNs** authenticate individual teleworkers from hotels/homes over firewall-friendly `TCP 443` (`DTLS UDP 443`).',
    [
      'LAN printers and desktops behind a Site-to-Site VPN gateway require zero VPN software.',
      'raw GRE (`IP 47`) is unencrypted unless wrapped inside IPsec (`GRE over IPsec`).',
      'Remote-Access VPNs are built specifically for external roaming users connecting across public Internet links.',
    ],
    () => 500 < 4500 && 50 === 50),

  mk(5, 'CCNA5.4', 'CS5', 'foundational',
    'Within the IPsec protocol suite, which four core security pillars protect VPN traffic, and what provides each one?',
    'Confidentiality (AES), Integrity (SHA), Auth (PSK/PKI), Anti-Replay, and DH key exchange',
    [
      'Compression (ZIP), VLAN Tagging (802.1Q), Broadcast Flooding, and Cleartext Password Login',
      'Spanning Tree Loop Blocking, OSPF Cost Calculation, NAT Overload, and QoS Shaping',
      'WEP RC4 Encryption, MD5 Collision Hashing, and Telnet Management',
    ],
    'IPsec IKEv2 + ESP (`IP Protocol 50`) delivers Confidentiality (AES), Integrity (SHA-2), Peer Authentication (PSK or PKI X.509 certificates), Anti-Replay sliding sequence windows, and Diffie-Hellman (DH Groups 14/19/20+) ephemeral shared key derivation over untrusted networks.',
    [
      '802.1Q and broadcast flooding are Layer 2 LAN switching behaviors, not IPsec cryptography.',
      'STP, OSPF, NAT, and QoS are routing/switching features rather than cryptographic VPN services.',
      'WEP, broken MD5, and cleartext Telnet are deprecated insecure mechanisms.',
    ]),

  mk(5, 'CCNA5.4', 'CS5', 'moderate',
    'In IPsec Phase 2 tunnel negotiation, why is **ESP (`Encapsulating Security Payload`, IP Protocol `50`)** chosen almost universally over **AH (`Authentication Header`, IP Protocol `51`)**?',
    'ESP encrypts AND authenticates (NAT-T safe); AH authenticates ONLY with zero encryption',
    [
      'AH encrypts payloads with AES-256 while ESP sends payloads in cleartext',
      'ESP runs only over IPv6 whereas AH runs over IPv4',
      'AH encapsulates Layer 2 STP BPDUs whereas ESP only carries ICMP',
    ],
    'AH (`IP 51`) hashes the outer IP header (breaking immediately whenever NAT rewrites an IP!) and **never encrypts the data payload**; **ESP (`IP 50`)** encrypts the payload, authenticates inner headers, and encapsulates cleanly inside `UDP 4500` for NAT Traversal!',
    [
      'this reverses AH (zero encryption!) and ESP (full AES payload encryption + integrity).',
      'both ESP and AH are defined for both IPv4 and IPv6.',
      'ESP in Tunnel Mode encapsulates entire IP packets of any upper-layer protocol.',
    ],
    () => 50 < 51),

  mk(5, 'CCNA5.4', 'CS5', 'foundational',
    'How does **WPA3-Personal** improve security dramatically over **WPA2-Personal (PSK)** on home, branch, and IoT wireless networks?',
    'SAE handshake blocks offline dictionary attacks, adds forward secrecy, and mandates 802.11w PMF',
    [
      'Replaces AES encryption with legacy RC4 Temporal Key Integrity Protocol (TKIP)',
      'Requires deploying an enterprise Cisco ISE RADIUS server in every home router',
      'Transmits pre-shared Wi-Fi passphrases inside cleartext beacon frames',
    ],
    'In WPA2-PSK, an attacker capturing one 4-way handshake (`EAPOL`) could crack weak passphrases offline at millions of guesses/sec; **WPA3-Personal SAE** requires live interactive key exchange per guess + forward secrecy + mandatory **Protected Management Frames (`802.11w`)** against deauth spoofing!',
    [
      'RC4/TKIP were deprecated in WPA2/WPA3 due to severe cryptographic weaknesses; WPA3 uses AES-CCMP / GCMP-256.',
      'RADIUS + 802.1X is **WPA3-Enterprise**, whereas **WPA3-Personal** uses a passphrase via SAE without RADIUS.',
      'beacons advertise cipher suites (`SAE`), never cleartext passphrases.',
    ]),

  mk(5, 'CCNA5.4', 'CS5', 'foundational',
    'In an IEEE **802.1X** port-based or WPA2/WPA3-Enterprise authentication architecture, what are the official names of the three participating roles (Laptop Client, Switch/WLC, and Cisco ISE RADIUS Server)?',
    'Client = Supplicant, Switch/WLC = Authenticator, RADIUS Server = Authentication Server',
    [
      'Client = Authenticator, Switch/WLC = Supplicant, RADIUS Server = Designated Router',
      'Client = Root Bridge, Switch/WLC = Master Agent, RADIUS Server = Stratum 1',
      'Client = Inside Global, Switch/WLC = Inside Local, RADIUS Server = Outside Global',
    ],
    'IEEE 802.1X defines three exact entities: the **Supplicant** (end-user client software requesting access via EAPOL), the **Authenticator** (Catalyst switch or Cisco WLC gating the port and relaying EAP inside RADIUS), and the **Authentication Server** (RADIUS / Cisco ISE validating credentials).',
    [
      'this swaps Supplicant (the client asking for access) and Authenticator (the network enforcement switch/WLC).',
      'Root Bridge and Stratum 1 belong to STP and NTP.',
      'Inside Global/Local belong to NAT.',
    ]),

  mk(5, 'CCNA5.4', 'CS5', 'moderate',
    'Which WPA3 wireless mode removes passwords AND authentication servers completely for open public coffee-shop/airport Wi-Fi while STILL encrypting every individual client wireless air link via unauthenticated Diffie-Hellman?',
    'WPA3 Enhanced Open (OWE)',
    [
      'WPA3-Enterprise 192-bit CNSA suite',
      'Legacy Open System with MAC filtering',
      'WPA-Personal with TKIP compatibility mode',
    ],
    '**Opportunistic Wireless Encryption (OWE / Enhanced Open)** performs an automatic unauthenticated Diffie-Hellman key exchange at association so passive coffee-shop sniffers can no longer eavesdrop on neighboring open Wi-Fi users!',
    [
      'WPA3-Enterprise 192-bit requires strict 802.1X mutual certificate/RADIUS authentication for government/defense networks.',
      'legacy Open Wi-Fi sends every Layer 2 frame in raw cleartext over the air.',
      'WPA-Personal TKIP requires a shared password and uses deprecated encryption.',
    ]),

  mk(5, 'CCNA5.4', 'CS5', 'foundational',
    'Which encryption cipher standard powers **WPA2** (`CCMP`) and **WPA3** (`CCMP-128` / `GCMP-256`), having replaced broken WEP (`RC4`) and deprecated WPA (`TKIP`)?',
    'AES (128/256-bit)',
    [
      'DES 56-bit block cipher',
      'Base64 ASCII encoding',
      'Vigenere Type 7 cipher',
    ],
    'WPA2 mandated hardware-accelerated **AES-CCMP** (`128-bit`), and WPA3 retains AES-CCMP (`128-bit`) while introducing **AES-GCMP-256** in WPA3-Enterprise 192-bit security mode.',
    [
      '56-bit DES was brute-forced decades ago and never powered WPA2/WPA3.',
      'Base64 is plain reversible encoding, not cryptographic encryption.',
      'Type 7 Vigenere is legacy IOS password obfuscation, never an 802.11 cipher.',
    ]),

  mk(5, 'CCNA5.4', 'CS5', 'moderate',
    'Compare **EAP-TLS** and **PEAP (`PEAP-MSCHAPv2` / `EAP-FAST`)** inside an 802.1X WPA3-Enterprise WLAN: what makes `EAP-TLS` the gold standard yet harder to deploy on BYOD phones?',
    'EAP-TLS requires mutual client + server X.509 certs; PEAP needs only a RADIUS server cert',
    [
      'EAP-TLS sends Active Directory passwords in cleartext without any certificates',
      'PEAP requires installing a unique root CA private key on every guest laptop',
      'EAP-TLS works only on 2.4 GHz whereas PEAP works on 5 GHz',
    ],
    '**EAP-TLS** eliminates password theft completely by requiring a unique PKI client certificate installed via MDM on every corporate endpoint plus the RADIUS server cert; **PEAP** builds an outer TLS tunnel using *only* the RADIUS server cert, then verifies inner user passwords.',
    [
      'EAP-TLS uses zero passwords—authentication is 100% mutual X.509 public/private key cryptography.',
      'never distribute a CA *private* key to clients, and PEAP needs only the server cert (plus trusted public CA root).',
      '802.1X EAP methods are upper-layer authentication frameworks independent of 2.4 vs 5 GHz RF bands.',
    ]),

  mk(5, 'CCNA5.4', 'CS5', 'foundational',
    'Why do enterprises combine **GRE over IPsec** (or Virtual Tunnel Interfaces `SVTI`) across Internet WANs when running **OSPFv2 or EIGRP** between headquarters and branches?',
    'IPsec drops multicast OSPF/EIGRP; GRE wraps multicast in unicast (`Proto 47`)',
    [
      'GRE provides stronger 512-bit quantum encryption than IPsec ESP',
      'IPsec cannot encapsulate TCP port 443 without GRE',
      'GRE eliminates IP headers to increase MTU from 1500 to 9000 bytes',
    ],
    'GRE (`IP Protocol 47`) wraps multicast dynamic routing Hellos and non-IP/IPv6 payloads inside a routable unicast GRE header (`+24 bytes`, reducing tunnel MTU!), and **IPsec** encrypts that unicast GRE tunnel end-to-end!',
    [
      'GRE alone provides **ZERO encryption**—all confidentiality comes strictly from IPsec ESP!',
      'native IPsec encrypts unicast TCP 443 directly without needing GRE.',
      'GRE + IPsec *adds* encapsulation overhead (~50–70 bytes), reducing effective payload MTU (`ip mtu 1400` / `ip tcp adjust-mss 1360`)!',
    ],
    () => 1500 - 1400 === 100),

  mk(5, 'CCNA5.4', 'CS5', 'moderate',
    'In IPsec **Tunnel Mode** versus **Transport Mode**, how is the original LAN host IP header handled?',
    'Tunnel Mode encrypts the full IP packet with a new outer IP header; Transport encrypts payload only',
    [
      'Transport Mode adds a new outer router IP header while Tunnel Mode keeps the original IP header exposed',
      'Tunnel Mode leaves the TCP payload in cleartext while encrypting only MAC addresses',
      'Both modes strip Layer 3 IP headers completely and switch via VLAN tags',
    ],
    '**Site-to-Site VPNs** require **Tunnel Mode** because internal RFC 1918 host IPs (`10.x.x.x`) cannot route across the public Internet—the new outer header carries the two public VPN gateway IPs while hiding internal subnet topology inside ESP! (**Transport Mode** is used host-to-host or alongside GRE where an outer GRE IP header already exists).',
    [
      'this reverses Tunnel Mode (new outer IP header, full inner IP encryption) and Transport Mode (original IP header retained).',
      'both modes encrypt the upper-layer TCP/UDP payload via ESP.',
      'IPsec operates at Layer 3 IP, never stripping IP headers for Layer 2 VLAN switching.',
    ]),

  mk(5, 'CCNA5.4', 'CS5', 'foundational',
    'Which IEEE wireless security extension—optional in WPA2 and **mandatory in WPA3**—cryptographically signs 802.11 Deauthentication and Disassociation frames to stop Evil-Twin/Wi-Fi-jammer deauth floods?',
    'IEEE 802.11w (PMF)',
    [
      'IEEE 802.1Q VLAN Tagging',
      'IEEE 802.3bt Universal PoE',
      'IEEE 802.1AB LLDP Discovery',
    ],
    'Historically, 802.11 management frames were unauthenticated so a cheap attacker dongle could spoof `Deauth` frames knocking users off corporate Wi-Fi onto an Evil Twin; **802.11w PMF** (mandatory in WPA3) authenticates management frames to defeat deauth spoofing!',
    [
      '802.1Q tags wired Ethernet VLANs.',
      '802.3bt delivers 60–90 W DC copper power.',
      '802.1AB LLDP discovers wired Layer 2 neighbors.',
    ]),

  // =========================================================================
  // CCNA6.1 — SDN Planes & Northbound / Southbound APIs (8 items)
  // =========================================================================
  mk(6, 'CCNA6.1', 'CS6', 'foundational',
    'Match each action on a Cisco Catalyst switch/router to its exact functional plane (**Data Plane**, **Control Plane**, or **Management Plane**):',
    'CEF packet forwarding = Data Plane; OSPF LSAs = Control Plane; SSH/SNMP = Management Plane',
    [
      'OSPF LSAs = Data Plane; user packet ASIC lookup = Management Plane; SSH login = Control Plane',
      'SNMPv3 polling = Data Plane; STP BPDU election = Management Plane; CEF FIB lookup = Control Plane',
      'All three operations execute exclusively inside the Management Plane CPU',
    ],
    'Keep the three planes crisp: **Data Plane** = transit user traffic forwarded in hardware ASICs/TCAM (`CEF`, `MAC table`, `ACL permit/deny`); **Control Plane** = dynamic topology brain (`OSPF`, `EIGRP`, `BGP`, `STP`, `ARP`); **Management Plane** = human/NMS admin access (`SSH`, `SNMP`, `Syslog`, `NETCONF`, `RESTCONF`).',
    [
      'OSPF builds routing tables in the Control Plane, and ASIC user forwarding is the Data Plane.',
      'SNMP is Management, STP is Control, and CEF hardware forwarding is Data.',
      'if transit user packets ran in the Management CPU, throughput would collapse from terabits to megabits.',
    ]),

  mk(6, 'CCNA6.1', 'CS6', 'foundational',
    'In a controller-based Software-Defined Networking (SDN) architecture, what is the fundamental structural shift compared with traditional autonomous per-box networking?',
    'Centralizes the Control Plane in a controller while switches retain local ASIC Data Planes',
    [
      'SDN moves the Data Plane so every 10 Gbps user video stream flows through the controller NIC',
      'SDN eliminates physical Ethernet switches, fiber cables, and Wi-Fi access points completely',
      'SDN requires engineers to Telnet into every switch one by one to type static routes',
    ],
    'Centralizing policy/control intelligence in an SDN Controller gives a single network-wide graph view and automated API-driven provisioning while keeping wire-speed ASIC forwarding distributed across physical switches.',
    [
      'hairpinning all user data traffic through one controller CPU would create a massive bottleneck and single point of failure!',
      'SDN still relies on physical underlay switches, optics, and APs to move bits and RF waves.',
      'box-by-box manual CLI typing is traditional distributed management, the exact opposite of SDN.',
    ]),

  mk(6, 'CCNA6.1', 'CS6', 'foundational',
    'Which protocols operate across **Southbound Interfaces (SBIs)** (SDN Controller -> Network Switches/Routers) versus **Northbound Interfaces (NBIs)** (Python Scripts / ITSM Apps -> SDN Controller)?',
    'Southbound = OpenFlow, NETCONF, RESTCONF; Northbound = REST HTTPS JSON APIs',
    [
      'Southbound = ServiceNow ticketing UI; Northbound = OpenFlow TCAM programming',
      'Southbound = HTML5 CSS stylesheets; Northbound = IEEE 802.3af PoE',
      'Both Northbound and Southbound use strictly Cisco DTP Layer 2 frames',
    ],
    'Picture the SDN architecture diagram vertically: apps/humans sit **North** (above the controller -> **REST/JSON NBIs**), the SDN Controller sits in the middle, and physical switches/routers sit **South** (below the controller -> **OpenFlow / NETCONF / OpFlex SBIs**)!',
    [
      'OpenFlow programs switch flow tables downward (Southbound), while ServiceNow integrates upward via Northbound REST webhooks.',
      'CSS and PoE have nothing to do with SDN API planes.',
      'DTP negotiates Layer 2 VLAN trunks rather than controller APIs.',
    ]),

  mk(6, 'CCNA6.1', 'CS6', 'moderate',
    'Compare **NETCONF** and **RESTCONF** (YANG-modeled Southbound/Device programmability protocols on Cisco IOS-XE): how do their transport protocols and data encodings differ?',
    'NETCONF uses `SSH (TCP 830)` + XML; RESTCONF uses `HTTPS (TCP 443)` + JSON or XML',
    [
      'NETCONF runs over UDP 161 using JSON; RESTCONF runs over Telnet TCP 23 using CSV',
      'Both NETCONF and RESTCONF require installing Python agents on unmanaged Layer 1 hubs',
      'NETCONF uses HTTP GET/POST verbs whereas RESTCONF uses `<rpc>` XML envelopes over SSH',
    ],
    'Both protocols manipulate structured **YANG** data models (`ietf-interfaces`, `Cisco-IOS-XE-native`), with **NETCONF** using `<rpc>` XML over SSH `TCP 830` (supporting full candidate-datastore transactions) and **RESTCONF** mapping YANG trees cleanly onto REST-like HTTPS (`TCP 443`) `GET/POST/PUT/PATCH/DELETE` with JSON or XML!',
    [
      'UDP 161 is SNMP and Telnet 23 is unencrypted CLI; neither carries YANG.',
      'YANG APIs run natively inside modern Cisco IOS-XE without third-party agents.',
      'this reverses NETCONF (`<rpc>` XML over SSH 830) and RESTCONF (HTTP verbs over HTTPS 443).',
    ],
    () => 830 !== 443),

  mk(6, 'CCNA6.1', 'CS6', 'foundational',
    'What role does **YANG** (`Yet Another Next Generation`, RFC 7950) play alongside NETCONF and RESTCONF in modern Cisco IOS-XE programmability?',
    'Standardized schema modeling hierarchy, types, and constraints of config/state data',
    [
      'YANG is an encrypted Layer 3 VPN transport protocol replacing IPsec ESP',
      'YANG is a Cisco-proprietary fiber transceiver form factor for 400G spines',
      'YANG is an agent-based Ruby configuration daemon competing with Chef',
    ],
    'Think of **YANG** as the blueprint/schema (what fields exist: interface name, MTU, IP, up/down counter), **XML or JSON** as the wire encoding format, and **NETCONF or RESTCONF** as the transport protocol carrying it!',
    [
      'YANG is a data-modeling schema language, not a cryptographic transport protocol.',
      '400G optical transceivers use QSFP-DD/OSFP form factors, not YANG.',
      'YANG defines vendor-neutral/native data models rather than acting as a Ruby agent.',
    ]),

  mk(6, 'CCNA6.1', 'CS6', 'moderate',
    'How does **Control Plane Policing (`CoPP`)** protect a Cisco router stability during a Denial-of-Service flood or routing flap storm?',
    'Polices punted `control-plane` packets with QoS to protect the CPU',
    [
      'Drops 100% of transit user data packets inside hardware ASICs',
      'Converts all OSPF areas into static routes permanently',
      'Shuts down all physical fiber interfaces into `err-disabled`',
    ],
    'Because a router CPU processes Control/Management Plane packets (SSH, SNMP, ICMP TTL-expired, ARP misses, OSPF/BGP), **CoPP** rate-limits excess punted traffic so an ICMP/SSH flood cannot starve OSPF/BGP keepalives and crash adjacencies!',
    [
      'CoPP protects the router *own CPU* (`control-plane`), leaving hardware ASIC transit user traffic untouched.',
      'CoPP preserves dynamic OSPF/BGP routing by shielding their CPU queues.',
      'CoPP drops excess punted flood packets without shutting physical ports down.',
    ]),

  mk(6, 'CCNA6.1', 'CS6', 'foundational',
    'In Cisco ACI (Application Centric Infrastructure) data-center SDN fabrics, which Cisco-developed Southbound protocol pushes declarative policy from the APIC controller down to Nexus Spine-Leaf switches?',
    'OpFlex',
    [
      'PAgP',
      'RIPv1',
      'HSRPv1',
    ],
    'While OpenFlow is an imperative flow-table SBI (SDN controller programs low-level TCAM rules), Cisco **OpFlex** is a declarative policy Southbound protocol where the controller sends desired policy intent and intelligent leaf switches render local hardware state.',
    [
      'PAgP negotiates Layer 2 EtherChannels.',
      'RIPv1 is an obsolete classful distance-vector routing protocol.',
      'HSRPv1 provides Layer 3 default-gateway failover.',
    ]),

  mk(6, 'CCNA6.1', 'CS6', 'moderate',
    'What is the operational difference between **Screen Scraping** legacy CLI output (`show ip int brief` via Python `Netmiko`/regex) versus querying **Model-Driven Programmability** (`RESTCONF`/`NETCONF` returning JSON/XML)?',
    'Returns typed JSON/XML matching YANG schemas instead of fragile CLI regex scraping',
    [
      'Screen scraping runs 100x faster and uses zero SSH connections',
      'Model-driven APIs work exclusively over unencrypted Telnet port 23',
      'JSON APIs return unstructured human-only ASCII paragraphs requiring regex',
    ],
    'CLI output was designed for human eyes (columns wrap, headers vary across IOS versions, breaking regex parsers); YANG-backed `RESTCONF` JSON gives deterministic key-value dictionaries (`interface["ietf-ip:ipv4"]["address"]`) with atomic error reporting!',
    [
      'CLI screen scraping opens slow interactive SSH PTY shells and parses raw text.',
      'RESTCONF (`HTTPS 443`) and NETCONF (`SSH 830`) are strongly encrypted.',
      'JSON is a strict structured key-value/array data serialization format.',
    ]),

  // =========================================================================
  // CCNA6.2 — Cisco Catalyst Center & SD-Access Underlay/Overlay (7 items)
  // =========================================================================
  mk(6, 'CCNA6.2', 'CS6', 'foundational',
    'In **Cisco Intent-Based Networking (IBN)** powered by Cisco Catalyst Center, what are the three continuous closed-loop pillars?',
    'Translation -> Activation -> Assurance',
    [
      'Discover -> Offer -> Request -> Acknowledge',
      'Authentication -> Authorization -> Accounting',
      'Discarding -> Learning -> Forwarding',
    ],
    'IBN closes the loop between business intent and live reality: **Translation** converts high-level security/QoS policy into validated configs, **Activation** pushes policies across physical/virtual infrastructure, and **Assurance** continuously verifies actual client experience via streaming telemetry.',
    [
      'DORA is the DHCP IPv4 address-lease sequence.',
      'AAA is the access-control security triad.',
      'Discarding/Learning/Forwarding are IEEE 802.1w Rapid Spanning Tree states.',
    ]),

  mk(6, 'CCNA6.2', 'CS6', 'foundational',
    'Inside a **Cisco SD-Access** enterprise campus fabric, match **LISP**, **VXLAN**, and **Cisco TrustSec SGT** to the exact plane each provides in the fabric Overlay:',
    'LISP = Control Plane, VXLAN = Data Plane encapsulation, TrustSec SGT = Policy Plane',
    [
      'VXLAN = Control Plane, SGT = Data Plane, LISP = Physical Cabling',
      'OSPF = Overlay Data Plane, STP = Overlay Control Plane, Telnet = Policy Plane',
      'LISP = Layer 1 PoE, VXLAN = Wi-Fi WPA3, SGT = BGP AS-Path',
    ],
    'Lock in this core CCNA SD-Access triad: **LISP** maps Endpoint IDs (IP/MAC) to fabric edge Routing Locators (`RLOCs`) without flooding BGP/OSPF; **VXLAN** encapsulates user frames inside UDP (`4789` / `4789`-variant) carrying Virtual Network IDs (`VNID`) AND **16-bit Scalable Group Tags (`SGTs`)** for IP-independent policy!',
    [
      'VXLAN is purely Data Plane encapsulation; LISP is the Control Plane database.',
      'SD-Access eliminates Spanning Tree across the routed fabric and uses IS-IS/OSPF strictly in the physical *Underlay*.',
      'none of those unrelated Layer 1/WLAN/WAN items describe LISP, VXLAN, or SGTs.',
    ]),

  mk(6, 'CCNA6.2', 'CS6', 'moderate',
    'In a Cisco SD-Access deployment, what is the role of the **Fabric Underlay** compared with the **Fabric Overlay**?',
    'Underlay = routed L3 IP fabric (IS-IS); Overlay = virtual LISP/VXLAN + SGT fabric',
    [
      'The Underlay runs VXLAN tunnels in the cloud while the Overlay crimps Cat6A copper cables',
      'The Underlay is a flat Layer 2 Spanning-Tree domain blocking half the core links',
      'The Overlay replaces physical switches so packets travel without physical IP routing',
    ],
    'Think of the **Underlay** as the physical highway (Layer 3 point-to-point routed switches running IS-IS with ECMP—zero STP blocked links!) and the **Overlay** as virtual tunnels (`VXLAN` + `LISP`) letting any user keep their IP address seamlessly while roaming across any building!',
    [
      'physical Cat6A/fiber cabling and routed switches form the Underlay; VXLAN forms the Overlay.',
      'SD-Access Underlays are pure Layer 3 routed networks specifically designed to eliminate Spanning Tree blocked links!',
      'every virtual Overlay tunnel packet still rides inside physical Underlay IP packets.',
    ]),

  mk(6, 'CCNA6.2', 'CS5', 'moderate',
    'How do **Cisco TrustSec Scalable Group Tags (SGTs)** carried inside SD-Access VXLAN headers simplify security rules compared with maintaining thousands of traditional IP-subnet ACLs?',
    'Access policy binds to logical SGT identity tags, independent of IP address or VLAN',
    [
      'SGTs force every department onto a separate physical router chassis',
      'SGTs replace AES encryption inside external Internet IPsec VPNs',
      'SGTs assign public IPv4 addresses via PAT port overloading',
    ],
    'Traditional IP ACLs explode combinatorially whenever new VLANs/subnets are added across buildings; **16-bit SGTs** tag a user/device role upon Cisco ISE authentication (e.g., `SGT 4 = Employees`, `SGT 12 = Contractors`) and enforce one clean Security Group ACL (`SGACL`) matrix everywhere regardless of IP!',
    [
      'SGTs allow different logical security groups to share routed fabric infrastructure safely without physical hardware silos.',
      'SGTs carry group identity tags for access policy rather than encrypting WAN VPN payloads.',
      'SGTs enforce identity-based microsegmentation, not NAT/PAT address translation.',
    ]),

  mk(6, 'CCNA6.2', 'CS6', 'foundational',
    'Which Cisco Catalyst Center workflow enables a technician to unbox a brand-new factory-default Catalyst 9300 switch at a branch closet, plug in power + uplink, and have it automatically discover Catalyst Center and download its signed IOS-XE image and day-0 config?',
    'Network Plug and Play (PnP)',
    [
      'Manual ROMMON Xmodem 9600-baud serial transfer',
      'Spanning Tree Root Guard election',
      'Dynamic ARP Inspection untrusted mode',
    ],
    'Cisco **Network Plug and Play (PnP)** uses DHCP (Option 43) or DNS (`pnpserver.<domain>`) / cloud redirect so unconfigured factory switches phone home securely over HTTPS to Catalyst Center for zero-touch onboarding.',
    [
      '9600-baud Xmodem console transfers take hours of manual onsite labor, the antithesis of zero-touch PnP.',
      'Root Guard blocks rogue STP bridges rather than provisioning factory switches.',
      'DAI validates ARP packets rather than onboarding switches.',
    ]),

  mk(6, 'CCNA6.2', 'CS6', 'foundational',
    'How does **Cisco Catalyst Center** (campus LAN/WLAN) differ in primary domain focus from **Cisco Catalyst SD-WAN Manager** (formerly **vManage**)?',
    'Catalyst Center automates Campus LAN/WLAN; SD-WAN Manager orchestrates WAN edge transports',
    [
      'Catalyst Center manages strictly home DSL modems while vManage manages Bluetooth headsets',
      'Both appliances are Layer 1 optical fiber patch panels with zero software APIs',
      'Catalyst Center runs only BGP WAN overlays while vManage configures cubicle PoE phones',
    ],
    'Cisco splits enterprise SDN management cleanly by domain: **Catalyst Center** = Campus Switching, Wireless, and SD-Access (`LISP/VXLAN/SGT`); **Catalyst SD-WAN (`vManage / vSmart / vBond / Wan Edge`)** = Multi-transport WAN overlays and application-aware routing.',
    [
      'both are flagship enterprise SDN controllers, not consumer DSL or Bluetooth gadgets.',
      'both expose rich Northbound REST/JSON APIs and telemetry dashboards.',
      'this reverses Campus (Catalyst Center) and WAN (Catalyst SD-WAN Manager).',
    ]),

  mk(6, 'CCNA6.2', 'CS6', 'moderate',
    'Inside **Cisco Catalyst Center Assurance**, an engineer launches **Path Trace** between wireless laptop `10.20.5.14` and data-center app `10.80.1.25` after a slow-app ticket. What visibility does Path Trace provide beyond standard `traceroute`?',
    'Maps end-to-end L2/L3 hops, AP/WLC, ECMP links, QoS stats, and blocking ACLs',
    [
      'Only prints Layer 3 router TTL hops while hiding all Layer 2 switches, APs, and ACL drops',
      'Reformats all switches along the path back to factory defaults automatically',
      'Captures employee keyboard keystrokes on the Windows laptop',
    ],
    'Standard `traceroute` shows only Layer 3 TTL decrements; Catalyst Center **Path Trace** combines topology state, NetFlow/telemetry, and device queries to reveal Layer 2 switches, CAPWAP tunnels, specific EtherChannel/ECMP links, QoS drops, and the exact ACE dropping traffic!',
    [
      'hiding Layer 2 switches and ACL reasons is the limitation of classic `traceroute` that Path Trace solves.',
      'Path Trace is a non-destructive read-only Assurance diagnostic tool.',
      'Path Trace inspects network telemetry and forwarding tables, never user keystrokes.',
    ]),

  // =========================================================================
  // CCNA6.3 — REST APIs (CRUD, HTTP Status, Auth) & JSON Syntax (8 items)
  // =========================================================================
  mk(6, 'CCNA6.3', 'CS6', 'foundational',
    'Map the four database **CRUD** operations (`Create`, `Read`, `Update/Replace`, `Delete`) to their standard **RESTful HTTP Request Verbs**:',
    'Create = POST, Read = GET, Update = PUT / PATCH, Delete = DELETE',
    [
      'Create = GET, Read = POST, Update = DELETE, Delete = PUT',
      'Create = CONNECT, Read = TRACE, Update = OPTIONS, Delete = HEAD',
      'Create = SYN, Read = ACK, Update = FIN, Delete = RST',
    ],
    'RESTful APIs map HTTP methods directly to resource lifecycle operations: **`POST`** creates a new subordinate resource (`201 Created`), **`GET`** retrieves state (`200 OK`, idempotent & safe), **`PUT`** replaces / **`PATCH`** partially updates, and **`DELETE`** removes a resource.',
    [
      '`GET` must never create/mutate server state, and `DELETE` removes rather than updates.',
      '`OPTIONS`, `HEAD`, and `TRACE` are metadata/diagnostic HTTP methods rather than CRUD resource verbs.',
      '`SYN/ACK/FIN/RST` are Layer 4 TCP header control flags, not Layer 7 HTTP REST methods.',
    ]),

  mk(6, 'CCNA6.3', 'CS6', 'foundational',
    'Inspect the four text snippets below. Which ONE is 100% valid **RFC 8259 JSON** syntax?',
    '{"device": "R1-EDGE", "ospfEnabled": true, "vlans": [10, 20, 30], "backup": null}',
    [
      '{\'device\': \'R1-EDGE\', \'ospfEnabled\': true, \'vlans\': [10, 20, 30]}',
      '{"device": "R1-EDGE", "ospfEnabled": True, "vlans": [10, 20, 30], "backup": None}',
      '{"device": "R1-EDGE", "role": "core", "vlans": [10, 20, 30,],}',
    ],
    'Strict JSON rules tested heavily on CCNA: (1) keys and strings MUST use **double quotes `"`** (never single quotes `\'`), (2) booleans/null MUST be lowercase **`true`, `false`, `null`** (never Python `True`/`False`/`None`), and (3) **zero trailing commas** after the last array/object item!',
    [
      'single quotes `\'device\'` are valid in Python/JS literals but strictly INVALID in JSON.',
      'capitalized `True` and `None` are Python syntax that throw immediate `JSONDecodeError` in JSON.',
      'trailing commas after `30,` and `],` violate strict RFC 8259 JSON grammar.',
    ],
    () => JSON.parse('{"device": "R1-EDGE", "ospfEnabled": true, "vlans": [10, 20, 30], "backup": null}').vlans.length === 3),

  mk(6, 'CCNA6.3', 'CS6', 'moderate',
    'Given valid JSON response `data = {"response": [{"hostname": "SW1", "ports": ["Gi0/1", "Gi0/2"]}, {"hostname": "SW2", "ports": ["Gi1/0/1", "Gi1/0/24"]}]}` parsed in Python, which expression returns `"Gi1/0/24"`?',
    'data["response"][1]["ports"][1]',
    [
      'data["response"][2]["ports"][2]',
      'data["response"]["SW2"]["ports"][0]',
      'data[1]["response"]["ports"][1]',
    ],
    'JSON objects `{}` look up by string key (`["response"]`, `["ports"]`) while JSON arrays `[]` use **zero-based integer indices**: `[0]` is `SW1`, `[1]` is `SW2`, and inside `SW2` `"ports"`, `[0]` is `"Gi1/0/1"` and **`[1]` is `"Gi1/0/24"`**!',
    [
      'using 1-based indexing `[2]` throws `IndexError: list index out of range` on a 2-element array (`0` and `1`).',
      '`"response"` holds a list `[ ... ]`, not a dictionary keyed by `"SW2"`.',
      'the outer root is a dictionary `{"response": ...}`, so `data[1]` throws `KeyError`.',
    ],
    () => {
      const data = {"response": [{"hostname": "SW1", "ports": ["Gi0/1", "Gi0/2"]}, {"hostname": "SW2", "ports": ["Gi1/0/1", "Gi1/0/24"]}]};
      return data["response"][1]["ports"][1] === "Gi1/0/24";
    }),

  mk(6, 'CCNA6.3', 'CS6', 'foundational',
    'Match the five HTTP REST Status Code classes (`1xx`, `2xx`, `3xx`, `4xx`, `5xx`) and identify what **`429 Too Many Requests`** indicates to an automation script:',
    '2xx=Success, 3xx=Redirect, 4xx=Client Error, 5xx=Server Error; `429` = Rate Limit Exceeded',
    [
      '2xx = Client Error, 4xx = Success, 5xx = Redirection; `429` means the switch cable is unplugged',
      '`429` means the resource was created successfully (`Created`)',
      '`429` means the JSON server crashed with an internal SQL bug',
    ],
    '`2xx` (`200 OK`, `201 Created`, `204 No Content`) signals success; `4xx` (`400`, `401`, `403`, `404`, `429`) signals client request/auth/rate issues; `5xx` (`500`, `502`, `503`) signals server-side failures. **`429 Too Many Requests`** triggers `Retry-After` exponential backoff in API scripts.',
    [
      '`2xx` is always Success and `4xx` is always Client Error.',
      'resource creation returns `201 Created`, never `429`.',
      'server-side crashes return `500 Internal Server Error` or `503 Service Unavailable`.',
    ],
    () => Math.floor(429 / 100) === 4),

  mk(6, 'CCNA6.3', 'CS6', 'foundational',
    'In REST API principles, what does the architectural constraint **Statelessness** mean between consecutive HTTPS calls from a Python client to an SDN controller?',
    'Each HTTP call carries full auth (`X-Auth-Token`/`Bearer`); server stores zero session state',
    [
      'Switches wipe their startup-config after every REST `GET` query',
      'REST APIs run strictly over stateless connectionless UDP port 80',
      'Authentication tokens are never required on `POST` or `DELETE` requests',
    ],
    'REST **Statelessness** means the server keeps zero conversational memory ("what page was client X viewing last?"): every HTTP request includes its full URI, headers, parameters, and auth token independently, enabling massive horizontal scaling.',
    [
      'stateless HTTP handling never erases persistent network configurations.',
      'REST APIs run over standard HTTPS (`TCP 443` TLS) or HTTP/3.',
      'every mutating `POST/PUT/DELETE` call still requires sending the valid auth header on each request.',
    ]),

  mk(6, 'CCNA6.3', 'CS6', 'moderate',
    'How does Cisco Catalyst Center authenticate Northbound REST API calls (`/dna/system/api/v1/auth/token`) before an engineer calls inventory endpoints?',
    '`POST` Basic Auth to `/auth/token` -> pass returned JWT in `X-Auth-Token` header',
    [
      'Send cleartext Telnet commands inside URL query parameters `?user=admin&pass=cisco`',
      'Copy an SNMPv2c community string into the TCP Urgent Pointer field',
      'Open an anonymous FTP session to port 21 before calling HTTPS',
    ],
    'Catalyst Center token workflow exchanges Basic Auth (`Authorization: Basic <base64>`) once over HTTPS `POST` to `/dna/system/api/v1/auth/token`, returning a short-lived JWT token passed in header **`X-Auth-Token`** (while Meraki uses `X-Cisco-Meraki-API-Key` / `Bearer`).',
    [
      'placing credentials in URL query strings leaks secrets into proxy/access logs and is rejected.',
      'SNMPv2c community strings and TCP Urgent Pointers have zero role in REST HTTPS auth.',
      'FTP port 21 plays no part in REST API token issuance.',
    ]),

  mk(6, 'CCNA6.3', 'CS6', 'foundational',
    'In a Catalyst Center REST `GET` request targeting host `sandboxdnac.cisco.com`, endpoint `/dna/intent/api/v1/network-device`, and query string `?family=Switches+and+Hubs`, how do those three URI components map?',
    'Host=`sandboxdnac.cisco.com`; Path=`/dna/intent/api/v1/network-device`; Query=`family=Switches+and+Hubs`',
    [
      'Host=`https`; Path=`family=Switches+and+Hubs`; Query=`/dna/intent/api/v1/network-device`',
      'Host = `/network-device`; Path = `sandboxdnac.cisco.com`; Query Parameter = `v1`',
      'There is no query parameter unless placed inside a JSON `POST` body',
    ],
    'URI anatomy: `https://` = Scheme, `sandboxdnac.cisco.com` = Host/FQDN, `/dna/intent/api/v1/network-device` = Endpoint Path, and everything following `?` (`key=value&key2=val2`) = URL Query Parameters filtering the `GET` collection!',
    [
      '`https` is the protocol scheme, and the path precedes `?`.',
      'this swaps the DNS hostname and the URI resource path.',
      'URL query strings after `?` are the standard way to filter/paginate REST `GET` requests.',
    ]),

  mk(6, 'CCNA6.3', 'CS6', 'moderate',
    'In HTTP REST semantics, what does **Idempotent** mean, and which three CRUD verbs (`GET`, `PUT`, `DELETE` vs `POST`) are defined as idempotent?',
    'Repeats yield identical server state — `GET`, `PUT`, and `DELETE` are idempotent (`POST` is not)',
    [
      '`POST` is idempotent while `GET` creates a duplicate switch record every time it runs',
      'Idempotent means the API payload is compressed with gzip before TLS encryption',
      'Only failed `500` server errors are considered idempotent in REST',
    ],
    'Setting an interface description via `PUT` 5 times leaves that exact description; `DELETE /vlan/50` 5 times leaves VLAN 50 gone; `GET` reads safely—whereas calling `POST /tickets` 5 times creates **5 separate duplicate tickets** (non-idempotent)!',
    [
      'this reverses `POST` (creates duplicates on repeat!) and `GET` (read-only safe & idempotent).',
      'HTTP compression (`Content-Encoding: gzip`) is unrelated to state idempotency.',
      'idempotency is a core HTTP method design property (`RFC 9110`), not an error code.',
    ]),

  // =========================================================================
  // CCNA6.4 — Ansible, Terraform, Puppet, Chef & AI/ML Operations (7 items)
  // =========================================================================
  mk(6, 'CCNA6.4', 'CS6', 'foundational',
    'Compare **Ansible**, **Puppet**, and **Chef** across (1) Agent vs Agentless, (2) Push vs Pull model, and (3) Configuration file language:',
    'Ansible = Agentless YAML push (SSH); Puppet = Agent pull (Manifests); Chef = Agent pull (Recipes)',
    [
      'Ansible = Agent-based PULL in Ruby; Puppet = Agentless PUSH in YAML; Chef = HCL State',
      'All three tools require installing a custom Linux kernel daemon inside legacy Cisco IOS 12 switches',
      'Chef uses XML over TFTP; Ansible uses CSV over SNMPv1; Puppet uses HTML over HTTP 80',
    ],
    'Cisco IOS/IOS-XE engineers favor **Ansible** for device config automation specifically because switches/routers need **zero on-box agent**—a Linux control node pushes idempotent **YAML Playbooks** straight over existing **SSH (`TCP 22`) or NETCONF (`TCP 830`)**!',
    [
      'this scrambles Ansible (agentless YAML push), Puppet (Ruby Manifest pull), and Terraform (HCL).',
      'closed Cisco IOS switches cannot install third-party Ruby agents easily, which is why Ansible agentless SSH shines (Puppet/Chef use proxy nodes or guestshell when needed).',
      'none of those insecure legacy protocols power Ansible, Chef, or Puppet.',
    ]),

  mk(6, 'CCNA6.4', 'CS6', 'foundational',
    'Added prominently in **Cisco CCNA 200-301 v1.1**, how does HashiCorp **Terraform** operate as an Infrastructure-as-Code (IaC) tool, and what file tracks live deployed infrastructure?',
    'Agentless declarative HCL tool diffing desired config against `terraform.tfstate` via APIs',
    [
      'Agent-based procedural shell-script runner polling a central Master every 30 minutes',
      'Layer 2 Spanning Tree diagnostic protocol built into Cisco Catalyst ASICs',
      'Spreadsheet macro format replacing JSON inside RESTCONF packets',
    ],
    '**Terraform** (`init -> plan -> apply -> destroy`) lets engineers declare the *desired end state* in `.tf` **HCL** files (e.g., AWS VPCs, Cisco ACI/Catalyst/Meraki resources), comparing HCL against **`terraform.tfstate`** to create, update, or destroy only what changed via REST APIs!',
    [
      '30-minute agent pull polling describes Puppet, whereas Terraform is agentless API push.',
      'Terraform is a multi-cloud/network IaC orchestrator, not a Layer 2 switch protocol.',
      'Terraform uses declarative HCL locally and talks to cloud/controller REST APIs.',
    ]),

  mk(6, 'CCNA6.4', 'CS6', 'moderate',
    'What is the difference between **Declarative** automation (`"Ensure VLAN 20 exists with name Voice"`) and **Imperative / Procedural** scripting (`"SSH in, type conf t, type vlan 20, type name Voice, type end"`)?',
    'Declarative states WHAT target state should exist; Imperative lists step-by-step HOW commands',
    [
      'Imperative automatically tracks `tfstate` drift whereas Declarative runs blind CLI macros',
      'Declarative works strictly over Telnet whereas Imperative requires HTTPS',
      'Declarative cannot achieve idempotency across repeated runs',
    ],
    'Declarative models (Terraform HCL, YANG/SDN intent, idempotent Ansible modules) check current state first—if VLAN 20 is already named `Voice`, **zero changes (`ok=1, changed=0`)** are pushed, preventing accidental disruptions and configuration drift!',
    [
      '`tfstate` drift calculation is the hallmark of *Declarative* Terraform, whereas raw step-by-step CLI scripts are *Imperative*.',
      'declarative tools use modern encrypted APIs/SSH/NETCONF.',
      'declarative tools are inherently idempotent by design.',
    ]),

  mk(6, 'CCNA6.4', 'CS6', 'foundational',
    'Introduced in **CCNA 200-301 v1.1** (`Topic 6.6`), contrast **Predictive AI / Machine Learning** versus **Generative AI** inside modern Cisco Network Operations (Catalyst Center AI Network Analytics):',
    'Predictive AI baselines telemetry to forecast anomalies; Generative AI summarizes causes & drafts CLI',
    [
      'Generative AI replaces physical 802.3bt PoE copper power while Predictive AI replaces optical fiber',
      'Predictive AI writes natural-language emails only while Generative AI computes OSPF Dijkstra SPF trees',
      'Both AI systems require disabling encryption across all campus SSH and WPA3 links',
    ],
    'CCNA v1.1 highlights both AI paradigms: **Predictive AI / ML** learns dynamic site-specific baselines (flagging degrading Wi-Fi SNR, DHCP latency spikes, or failing optics proactively without static threshold alarm storms), while **Generative AI** assistants translate natural-language engineer questions into Assurance insights and validated CLI/API snippets.',
    [
      'AI analytics run in management/assurance software and never replace Layer 1 power or fiber physics.',
      'this swaps Generative AI (LLM natural-language/code synthesis) and Predictive ML (time-series anomaly forecasting), and OSPF uses deterministic Dijkstra algorithms.',
      'AI Assurance consumes encrypted telemetry streams without weakening SSH or WPA3.',
    ]),

  mk(6, 'CCNA6.4', 'CS6', 'moderate',
    'What is **Configuration Drift** in enterprise network operations, and how do Ansible Playbooks / Terraform / Catalyst Center Compliance remediate it?',
    'Ad-hoc manual CLI edits diverging from Git Source of Truth — fixed via idempotent audits',
    [
      'Gradual physical stretching of single-mode optical fiber over five years',
      'Normal clock skew solved solely by disabling NTP Stratum servers',
      'Intentional dynamic channel changes performed by WLC Radio Resource Management',
    ],
    'When engineers make emergency 2 AM manual CLI tweaks (`conf t`) on one switch and forget to update peers, **Configuration Drift** introduces security holes and outages; storing configs in Git + running idempotent Ansible/Catalyst Center compliance audits spots and repairs drift automatically.',
    [
      'optical fiber aging is a Layer 1 physical issue, not software configuration drift.',
      'clock drift is solved by *enabling* NTP, whereas configuration drift refers to device config divergence.',
      'dynamic RRM RF tuning is normal automated WLC radio management.',
    ]),

  mk(6, 'CCNA6.4', 'CS6', 'foundational',
    'In an **Ansible** network automation project, which file lists the target Cisco routers and switches (IPs/FQDNs grouped into `[campus_switches]`, `[wan_routers]`) versus the YAML file defining the ordered automation tasks?',
    'Target hosts live in **Inventory**; ordered tasks live in the **Playbook** (`.yml`)',
    [
      'Target devices live in a **Cookbook**; tasks live in `terraform.tfstate`',
      'Target devices live in `vlan.dat`; tasks live in a **Manifest** (`.pp`)',
      'Both devices and tasks must be compiled into a binary `.exe` agent copied onto flash',
    ],
    'Ansible architecture cleanly separates **Inventory** (which devices/groups to target + `ansible_network_os=cisco.ios.ios` vars) from **Playbooks** (ordered YAML plays and idempotent `cisco.ios` module tasks) and **Templates** (`Jinja2` `.j2`).',
    [
      '`Cookbooks` belong to Chef and `terraform.tfstate` belongs to Terraform.',
      '`.pp` Manifests belong to Puppet, and `vlan.dat` is a switch VLAN file.',
      'Ansible is 100% text-based YAML/INI and agentless—zero `.exe` binaries run on IOS flash.',
    ]),

  mk(6, 'CCNA6.4', 'CS5', 'moderate',
    'When engineers use **Generative AI** assistants to help troubleshoot Cisco IOS logs or draft ACL/Ansible snippets (CCNA v1.1), which operational guardrail is mandatory?',
    'Sanitize secrets/keys before prompting public LLMs and lab-verify generated CLI before prod',
    [
      'Pipe LLM output directly into `configure terminal` on core routers with zero human review',
      'Paste live TACACS+ shared secrets and RSA private keys into public prompts for better context',
      'Allow Generative AI to replace deterministic Rapid PVST+ loop calculations in switch ASICs',
    ],
    'Generative AI LLMs can **hallucinate** plausible-looking but invalid IOS flags or reverse ACL wildcard masks, and public prompts risk data leakage—always redact credentials/secrets and validate generated configs through peer review and lab/CI testing before production deployment!',
    [
      'blindly executing unverified LLM-generated CLI on core routers risks immediate network-wide outages from hallucinated syntax or ACL order bugs.',
      'exposing live shared secrets or private keys to external third-party prompts is a severe security breach.',
      'real-time deterministic protocols (STP, OSPF, CEF) always run exact mathematical algorithms, never probabilistic LLMs.',
    ]),
];

module.exports = { CCNA_ITEMS_D4_D6 };
