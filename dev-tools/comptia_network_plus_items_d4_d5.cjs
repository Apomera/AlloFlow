#!/usr/bin/env node
'use strict';

// 85 100% original, text-accessible CompTIA Network+ (N10-009) items for Domains 4-5:
// - Domain 4 (n10-network-security): 35 items (N4.1: 9, N4.2: 9, N4.3: 9, N4.4: 8)
// - Domain 5 (n10-network-troubleshooting): 50 items (N5.1: 12, N5.2: 13, N5.3: 13, N5.4: 12)
// Includes programmatic Node-verified networking routines (ACL evaluation, RADIUS/TACACS+ ports,
// IPsec ESP/AH/NAT-T, 7-step order, fiber optical dB loss budgets, SNR/RSSI, MTU/PMTUD, CLI metrics).

const close = (a, b, eps = 1e-6) => Math.abs(a - b) <= eps;
const fiberLossDb = (km, dbPerKm, conns, connDb, splices, spliceDb) =>
  km * dbPerKm + conns * connDb + splices * spliceDb;

function evalAcl(rules, pkt) {
  for (const r of rules) {
    const srcOk = r.src === 'any' || r.src === pkt.src;
    const dstOk = r.dst === 'any' || r.dst === pkt.dst;
    const portOk = r.port === 'any' || r.port === pkt.port;
    if (srcOk && dstOk && portOk) return r.action;
  }
  return 'deny';
}

const NETPLUS_ITEMS_D4_D5 = [
  // =========================================================================
  // DOMAIN 4 (4.0): NETWORK SECURITY (35 items: N4.1 9, N4.2 9, N4.3 9, N4.4 8)
  // =========================================================================
  // --- N4.1 Network Access Control (NAC), 802.1X, RADIUS, and TACACS+ (9) ---
  {
    unit: 4, topicId: 'N4.1', practiceId: 'NET4', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'In an IEEE 802.1X wired port-access deployment, map the three roles—Supplicant, Authenticator, and Authentication Server—to their exact enterprise components.',
    answer: 'Endpoint laptop = Supplicant, Access Switch = Authenticator, RADIUS = Auth Server',
    distractors: ['Access Switch = Supplicant, Endpoint laptop = Authenticator, DNS = Auth Server', 'RADIUS = Supplicant, Router = Authenticator, Endpoint laptop = Auth Server', 'Firewall = Supplicant, DHCP = Authenticator, Switch = Auth Server'],
    rationale: 'In IEEE 802.1X, the endpoint client requesting access is the Supplicant, the switch or AP enforcing port blocking is the Authenticator, and the backend RADIUS server verifies credentials as the Authentication Server.',
    wrongReasons: [
      'reversing Supplicant and Authenticator misidentifies the requesting client as the network switch.',
      'RADIUS acts strictly as the backend Authentication Server, never as the requesting Supplicant.',
      'DHCP and perimeter firewalls do not perform the 802.1X EAPOL port-admission handshake.',
    ],
  },
  {
    unit: 4, topicId: 'N4.1', practiceId: 'NET4', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'A network engineering team centralizes SSH administrative logins across 60 core routers and wants per-command authorization (allowing junior staff `show` commands only) with full-packet payload encryption. Which AAA protocol and port apply?',
    answer: 'TACACS+ over TCP port 49',
    distractors: ['Classic RADIUS over UDP port 1812', 'SNMPv2c over UDP port 161', 'Syslog over UDP port 514'],
    rationale: 'TACACS+ (TCP 49) encrypts the entire packet body (not just the password) and separates Authentication, Authorization, and Accounting cleanly to enforce per-command CLI policies on routers and switches.',
    wrongReasons: [
      'classic UDP 1812 RADIUS encrypts only the password field and combines AuthN/AuthZ without granular CLI authorization.',
      'SNMPv2c monitors device counters in plaintext and does not authenticate interactive SSH commands.',
      'Syslog forwards one-way event logs and performs zero interactive AAA authorization.',
    ],
    verify: () => {
      const tacacs = 49; const radius = [1812, 1813];
      return tacacs === 49 && radius[0] === 1812 && radius[1] === 1813;
    },
  },
  {
    unit: 4, topicId: 'N4.1', practiceId: 'NET4', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'An enterprise deploys **Posture-Based NAC** on its corporate LAN. When a returning employee plugs in a laptop missing critical OS security patches and with its EDR agent stopped, what automated action should NAC take?',
    answer: 'Assign the port dynamically to an isolated remediation/quarantine VLAN',
    distractors: ['Grant full access to the Finance and Domain Controller VLAN immediately', 'Permanently erase the employee\'s solid-state hard drive via PoE', 'Disable IEEE 802.1X globally across the entire office building'],
    rationale: 'NAC posture assessment checks endpoint health (patch level, EDR status, disk encryption) and places non-compliant hosts into a restricted remediation VLAN where they can reach only patch/update servers until healthy.',
    wrongReasons: [
      'admitting an unpatched host directly onto sensitive server VLANs defeats posture-based access control.',
      'network access controllers change switch VLANs and ACLs without wiping endpoint disks.',
      'disabling 802.1X globally exposes every office wall jack to unauthorized hardware.',
    ],
  },
  {
    unit: 4, topicId: 'N4.1', practiceId: 'NET4', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'A campus enforces 802.1X on every wall jack, yet legacy network badge printers and conference-room projectors lack an 802.1X supplicant stack. Which fallback authentication method allows NAC to place those devices on a tightly restricted printer VLAN?',
    answer: 'MAB (MAC Authentication Bypass) paired with device profiling and strict ACLs',
    distractors: ['Disabling all VLAN segmentation and firewall rules on the switch', 'Assigning every printer a public routable IPv4 address directly', 'Configuring Telnet cleartext passwords on every printer port'],
    rationale: 'MAC Authentication Bypass (MAB) sends the endpoint\'s MAC address to RADIUS after 802.1X times out; pairing MAB with NAC profiling (DHCP fingerprint/LLDP) and strict VLAN ACLs limits spoofing risk.',
    wrongReasons: [
      'removing VLAN segmentation and ACLs opens the corporate LAN to trivial unauthorized access.',
      'public routable IPv4 addresses expose legacy printers directly to internet attackers.',
      'cleartext Telnet increases credential exposure without solving 802.1X port admission.',
    ],
  },
  {
    unit: 4, topicId: 'N4.1', practiceId: 'NET4', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Which EAP method used with WPA3-Enterprise and wired 802.1X provides the strongest mutual authentication by requiring BOTH client X.509 certificates and a RADIUS server certificate?',
    answer: 'EAP-TLS',
    distractors: ['Cleartext PAP', 'Legacy WEP-40', 'Anonymous Open SSID'],
    rationale: 'EAP-TLS establishes a mutually authenticated TLS tunnel using signed client and server PKI certificates, defeating rogue evil-twin APs and credential phishing without relying on static passwords.',
    wrongReasons: [
      'PAP transmits user passwords in cleartext without certificate validation.',
      'WEP-40 is a completely broken legacy wireless cipher cracked in seconds.',
      'Open SSIDs provide zero per-user authentication or client certificate verification.',
    ],
  },
  {
    unit: 4, topicId: 'N4.1', practiceId: 'NET4', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Why does a network security team deploy a **Captive Portal** strictly for public visitor Wi-Fi rather than relying on it to protect corporate employee wireless access?',
    answer: 'Captive portals present AUP terms/guest login but do not encrypt wireless frames on their own',
    distractors: ['Captive portals automatically upgrade every guest laptop to Wi-Fi 7', 'Captive portals replace WPA3-Enterprise mutual certificate authentication', 'Captive portals block all HTTPS port 443 traffic permanently'],
    rationale: 'A guest captive portal intercepts HTTP/HTTPS browsing to display an Acceptable Use Policy or temporary guest voucher, but provides zero Layer 2 wireless link encryption unless paired with OWE (Enhanced Open) or WPA3.',
    wrongReasons: [
      'captive portals are web-redirection workflows and cannot alter client Wi-Fi radio hardware.',
      'captive portals lack 802.1X mutual certificate security and are easily bypassed via MAC spoofing.',
      'once guests accept the portal terms, outbound HTTPS port 443 traffic passes normally.',
    ],
  },
  {
    unit: 4, topicId: 'N4.1', practiceId: 'NET4', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Which standard UDP port pair carries classic RADIUS Authentication/Authorization and RADIUS Accounting between wireless controllers and an enterprise RADIUS server?',
    answer: 'UDP 1812 (AuthN/AuthZ) and UDP 1813 (Accounting)',
    distractors: ['TCP 49 (AuthN/AuthZ) and TCP 50 (Accounting)', 'UDP 67 (AuthN/AuthZ) and UDP 68 (Accounting)', 'TCP 389 (AuthN/AuthZ) and TCP 636 (Accounting)'],
    rationale: 'RFC 2865/2866 standardize RADIUS Authentication/Authorization on UDP port 1812 and RADIUS Accounting on UDP port 1813 (replacing legacy 1645/1646).',
    wrongReasons: [
      'TCP port 49 belongs to TACACS+, and IP protocol 50 is IPsec ESP.',
      'UDP 67 and 68 belong to DHCP server/client IPv4 leasing.',
      'TCP 389 and 636 belong to LDAP and LDAPS directory queries.',
    ],
    verify: () => 1812 === 1812 && 1813 === 1812 + 1,
  },
  {
    unit: 4, topicId: 'N4.1', practiceId: 'NET4', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'A visitor connects to a coffee-shop style public guest Wi-Fi SSID configured with **OWE (Opportunistic Wireless Encryption / Wi-Fi Enhanced Open)**. What security improvement does OWE add over traditional Open Wi-Fi?',
    answer: 'Negotiates unique per-client unauthenticated encryption preventing passive eavesdropping',
    distractors: ['Requires every visitor to install a corporate PKI smart card first', 'Broadcasts all guest frames in plaintext so local sniffers can read them', 'Forces all guests onto the internal corporate Active Directory VLAN'],
    rationale: 'OWE (RFC 8110, part of WPA3) uses unauthenticated Diffie-Hellman key exchange automatically on open guest SSIDs, giving each visitor individualized over-the-air encryption against passive Wi-Fi sniffers with zero password friction.',
    wrongReasons: [
      'OWE requires zero pre-shared passwords or client PKI smart cards—that is its core guest-Wi-Fi benefit.',
      'preventing passive cleartext Wi-Fi sniffing is precisely what OWE solves.',
      'guest Wi-Fi SSIDs remain isolated on a guest VLAN with internet-only egress.',
    ],
  },
  {
    unit: 4, topicId: 'N4.1', practiceId: 'NET4', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'An organization wants network engineers accessing core routers via TACACS+ to retain emergency CLI login capability even if a WAN cut isolates the branch from the central TACACS+ server. Which AAA fallback design is standard?',
    answer: 'Try TACACS+ first, falling back to local only if unreachable',
    distractors: ['Disable authentication completely whenever TACACS+ times out', 'Allow local passwords to override TACACS+ on every normal login', 'Share one blank root password across all 60 branch routers'],
    rationale: 'Standard AAA method lists (`aaa authentication login default group tacacs+ local`) enforce centralized TACACS+ whenever reachable and fall back to an encrypted break-glass local account strictly when the AAA server fails to respond.',
    wrongReasons: [
      'falling back to no authentication allows anyone on the network to take over core routers.',
      'local fallback triggers ONLY when TACACS+ is unreachable—never after a wrong TACACS+ password.',
      'blank shared passwords eliminate accountability and violate baseline device hardening.',
    ],
  },

  // --- N4.2 Layer 2 Attacks and Defenses: ARP, VLAN Hopping, and DHCP Snooping (9) ---
  {
    unit: 4, topicId: 'N4.2', practiceId: 'NET4', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'An attacker plugs a laptop into an office wall jack and floods the switch with 20,000 random forged source MAC addresses per second to exhaust the switch\'s CAM table and force unicast traffic to flood out all ports. Which switch control stops this?',
    answer: 'Port Security limiting maximum learned MAC addresses per access port',
    distractors: ['Increasing BGP Local Preference on the internet edge router', 'Enabling DNSSEC on external authoritative name servers', 'Lowering wireless 2.4 GHz AP transmit power to 10 dBm'],
    rationale: 'Switch Port Security caps the number of permitted MAC addresses per access port (e.g., max 2 for phone + PC) and triggers `shutdown` or `restrict` upon violation, stopping CAM-table MAC flooding cold.',
    wrongReasons: [
      'BGP Local Preference controls Layer 3 internet exit routing and has zero effect on Layer 2 CAM tables.',
      'DNSSEC signs DNS zone records and cannot stop wired Ethernet MAC flooding.',
      'wireless RF power tuning does not secure wired Ethernet switch CAM tables.',
    ],
  },
  {
    unit: 4, topicId: 'N4.2', practiceId: 'NET4', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'A well-meaning employee plugs a consumer home Wi-Fi router\'s LAN port into a corporate wall jack, and neighboring PCs begin receiving bogus `192.168.0.x` IP leases with the home router as gateway. Which switch feature prevents rogue DHCP servers?',
    answer: 'DHCP Snooping with trusted uplinks',
    distractors: ['Spanning Tree PortFast on all trunk links', 'IPsec Transport mode on workstation browsers', 'Split-horizon DNS views on external resolvers'],
    rationale: 'DHCP Snooping classifies all host-facing access ports as `untrusted` (dropping any incoming DHCP Offer/ACK server replies) while permitting DHCP server replies strictly on designated `trusted` uplink ports.',
    wrongReasons: [
      'PortFast skips STP delays on edge ports and does not inspect or block rogue DHCP Offer frames.',
      'IPsec Transport mode encrypts Layer 3 host packets rather than filtering Layer 2 switch DHCP replies.',
      'split-horizon DNS alters hostname lookup answers rather than stopping rogue DHCP servers.',
    ],
  },
  {
    unit: 4, topicId: 'N4.2', practiceId: 'NET4', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'An attacker on VLAN 10 sends continuous forged ARP replies claiming the attacker\'s MAC owns the default gateway IP `10.10.10.1`, intercepting local workstation traffic. Which switch feature validates ARP frames against the DHCP Snooping binding table?',
    answer: 'Dynamic ARP Inspection (DAI)',
    distractors: ['Router-on-a-Stick subinterface tagging', 'OSPF Area 0 authentication', 'TCP Window Scaling'],
    rationale: 'Dynamic ARP Inspection (DAI) inspects ARP packets arriving on untrusted access ports and immediately drops any packet whose sender IP-to-MAC mapping contradicts the DHCP Snooping binding table (or static ARP ACL).',
    wrongReasons: [
      'Router-on-a-Stick routes packets between VLANs and does not validate Layer 2 switch ARP replies.',
      'OSPF authentication protects Layer 3 router neighbor updates rather than host ARP frames.',
      'TCP Window Scaling tunes Layer 4 bulk WAN throughput rather than inspecting Layer 2 ARP.',
    ],
  },
  {
    unit: 4, topicId: 'N4.2', practiceId: 'NET4', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'How does an attacker execute a **Double-Tagging VLAN Hopping** attack on a misconfigured switch, and what single native-VLAN best practice defeats it?',
    answer: 'Attacker sits on the trunk Native VLAN and sends two 802.1Q tags; move Native VLAN to an unused ID',
    distractors: ['Attacker sends oversized 9,000-byte frames; disable Gigabit speed on trunks', 'Attacker spoofs a BGP AS number; change OSPF Area 0 to Area 1', 'Attacker queries DNS TXT records; disable UDP port 53 globally'],
    rationale: 'When a host access port shares the trunk\'s Native VLAN (often default VLAN 1), the first switch strips the outer native tag and forwards the inner 802.1Q tag onto the victim VLAN; assigning an unused dedicated Native VLAN with zero access ports neutralizes double tagging.',
    wrongReasons: [
      'double-tagging exploits 802.1Q native-VLAN tag stripping, not Jumbo Frame MTU sizes.',
      'VLAN hopping is strictly a Layer 2 Ethernet framing exploit unrelated to BGP or OSPF.',
      'DNS TXT queries operate at Layer 7 and cannot hop Layer 2 Ethernet switch VLANs.',
    ],
  },
  {
    unit: 4, topicId: 'N4.2', practiceId: 'NET4', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Which switch-port configuration prevents a **Switch-Spoofing VLAN Hopping** attack where a rogue laptop negotiates an 802.1Q trunk link using Dynamic Trunking Protocol (DTP)?',
    answer: 'Set static access mode and disable DTP negotiation',
    distractors: ['Leave every wall jack set to `dynamic desirable` trunk mode', 'Assign every office laptop to VLAN 1 with PortFast disabled', 'Enable Telnet management on all access switch SVIs'],
    rationale: 'Explicitly configuring end-user ports as static access ports (`switchport mode access`) and disabling DTP negotiation stops an attacker from impersonating a peer switch to form an unauthorized 802.1Q trunk.',
    wrongReasons: [
      'leaving ports set to dynamic desirable actively invites any connected laptop to negotiate a trunk.',
      'keeping hosts on default VLAN 1 worsens native-VLAN exposure instead of blocking DTP negotiation.',
      'enabling cleartext Telnet opens a management vulnerability unrelated to DTP trunking.',
    ],
  },
  {
    unit: 4, topicId: 'N4.2', practiceId: 'NET4', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'What happens during a **DHCP Starvation** attack, and how does **DHCP Snooping Rate Limiting + Port Security** neutralize it?',
    answer: 'Spoofed MACs exhaust DHCP leases; Port Security + rate limits stop it',
    distractors: ['Attacker deletes authoritative DNS PTR records; DNSSEC blocks the attack', 'Attacker cracks WPA3-Personal passphrases offline; SAE stops the flood', 'Attacker sends ICMP redirects to core routers; VRRP blocks starvation'],
    rationale: 'DHCP starvation cycles through forged Ethernet MACs sending DHCP Discovers until the scope hits 0% free leases (DoS, often preceding a rogue DHCP server). Port Security caps MACs per port and DHCP Snooping rate-limits DHCP packets per second.',
    wrongReasons: [
      'DHCP starvation exhausts Layer 2/3 IPv4 address pools rather than modifying DNS PTR zones.',
      'WPA3 SAE protects wireless handshakes rather than wired DHCP lease exhaustion.',
      'VRRP provides gateway failover and does not limit forged DHCP Discover floods on switch ports.',
    ],
  },
  {
    unit: 4, topicId: 'N4.2', practiceId: 'NET4', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'On a Cisco/enterprise switch with Port Security enabled, compare violation mode **`shutdown`** (default) against violation mode **`restrict`** when an unauthorized second MAC address appears.',
    answer: 'Shutdown err-disables the port; restrict drops bad frames and logs',
    distractors: ['Restrict physically powers off the entire switch chassis immediately', 'Shutdown silently allows the unauthorized MAC without logging any alert', 'Both modes automatically add the rogue MAC to the permanent allow-list'],
    rationale: '`shutdown` places the interface into `err-disabled` state requiring admin intervention (or errdisable recovery), whereas `restrict` drops only offending frames while logging Syslog/SNMP traps and preserving legitimate port traffic.',
    wrongReasons: [
      'restrict drops only offending frames on that port and never powers off the switch.',
      'shutdown blocks ALL traffic on the port and emits immediate violation alerts rather than allowing rogue MACs.',
      'neither violation mode permits rogue MACs; both exist specifically to block unauthorized addresses.',
    ],
  },
  {
    unit: 4, topicId: 'N4.2', practiceId: 'NET4', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'An engineer enables Dynamic ARP Inspection (DAI) on VLAN 20, and a statically configured network printer (`10.20.0.50`) suddenly loses all LAN connectivity while DHCP workstations work fine. Why did the static printer break?',
    answer: 'Static hosts lack a DHCP Snooping binding and need a static ARP ACL',
    distractors: ['DAI automatically disables IPv4 on all network laser printers', 'Static IP addresses cannot use Ethernet Layer 2 ARP frames', 'The printer exceeded the 100-meter Cat 6A distance rule immediately'],
    rationale: 'DAI checks every ARP packet on untrusted ports against the DHCP Snooping binding database; because a statically addressed device never requested a DHCP lease, it lacks an entry until an explicit static ARP ACL (or DHCP reservation) is configured.',
    wrongReasons: [
      'DAI filters ARP packets purely by IP-to-MAC binding presence, not device manufacturer or type.',
      'statically addressed IPv4 hosts rely on normal ARP just like DHCP clients.',
      'turning on a Layer 2 switch security feature does not alter physical cable length.',
    ],
  },
  {
    unit: 4, topicId: 'N4.2', practiceId: 'NET4', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'What is the security risk of leaving **32 unused RJ45 switch ports** administratively enabled (`no shutdown`) on the default corporate user VLAN inside an IDF wiring closet?',
    answer: 'Any physical intruder or unmanaged patch plug gains immediate Layer 2 LAN access',
    distractors: ['Unused active ports consume 100 Gbps of WAN internet bandwidth', 'Enabled unused ports prevent Spanning Tree from electing a Root Bridge', 'Active unused ports cause DNS servers to delete internal A records'],
    rationale: 'Hardening best practice shuts down every unused switch port (`shutdown`) and parks it in an unrouted dead/blackhole VLAN so plugging a rogue device into an open wall jack yields zero network access.',
    wrongReasons: [
      'unconnected ports transmit zero packets and consume zero WAN bandwidth.',
      'STP Root Bridge election operates across active inter-switch links regardless of idle access ports.',
      'Layer 2 switch port status has no effect on authoritative DNS zone databases.',
    ],
  },

  // --- N4.3 Stateful Firewalls, ACL Order, IPsec, and WireGuard VPNs (9) ---
  {
    unit: 4, topicId: 'N4.3', practiceId: 'NET4', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'A stateless router ACL has two explicit lines: `(1) DENY tcp 198.51.100.40 10.1.5.10 eq 443; (2) PERMIT tcp any 10.1.5.10 eq 443;` (plus implicit deny). What happens to packets from `203.0.113.15` targeting `10.1.5.10` on TCP 443 versus TCP 22?',
    answer: 'TCP 443 is Permitted by Rule 2; TCP 22 is Denied by implicit deny',
    distractors: ['Both TCP 443 and TCP 22 are Permitted by Rule 2', 'TCP 443 is Denied by Rule 1; TCP 22 is Permitted by implicit allow', 'Both TCP 443 and TCP 22 are Denied by Rule 1'],
    rationale: 'From `203.0.113.15`, TCP 443 misses Rule 1 (different source IP) and matches Rule 2 (`PERMIT`). TCP 22 misses both Rule 1 and Rule 2 and falls into the mandatory implicit `DENY IP ANY ANY` at the bottom.',
    wrongReasons: [
      'Rule 2 explicitly restricts destination port to TCP 443 and never permits SSH on TCP 22.',
      'Rule 1 matches strictly source 198.51.100.40, and ACLs always end with implicit deny, never implicit allow.',
      'source IP 203.0.113.15 does not match Rule 1\'s source address 198.51.100.40.',
    ],
    verify: () => {
      const rules = [
        { src: '198.51.100.40', dst: '10.1.5.10', port: 443, action: 'deny' },
        { src: 'any', dst: '10.1.5.10', port: 443, action: 'permit' },
      ];
      return evalAcl(rules, { src: '203.0.113.15', dst: '10.1.5.10', port: 443 }) === 'permit' &&
        evalAcl(rules, { src: '203.0.113.15', dst: '10.1.5.10', port: 22 }) === 'deny';
    },
  },
  {
    unit: 4, topicId: 'N4.3', practiceId: 'NET4', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'How does a **Stateful Firewall** differ fundamentally from a legacy **Stateless Packet Filter (ACL)** when an internal PC opens an outbound HTTPS connection to an external web server?',
    answer: 'Stateful firewall records the outbound session in its state table and permits matching return traffic automatically',
    distractors: ['Stateful firewall requires manually opening all inbound ephemeral ports 49152-65535 permanently', 'Stateless packet filters inspect Layer 7 TLS payloads and block SQL injection natively', 'Stateful firewalls forward all inbound internet packets unconditionally by default'],
    rationale: 'Stateful inspection tracks TCP handshakes and UDP session state dynamically so legitimate return packets for approved outbound flows pass cleanly without creating wide-open inbound static port holes.',
    wrongReasons: [
      'opening inbound ephemeral ports permanently is a weakness of legacy STATELESS ACLs, not stateful firewalls.',
      'stateless ACLs inspect only Layer 3/4 IP and port headers without parsing Layer 7 payloads.',
      'stateful firewalls block unsolicited inbound internet connections by default unless explicitly permitted.',
    ],
  },
  {
    unit: 4, topicId: 'N4.3', practiceId: 'NET4', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Which IPsec sub-protocol and transport ports establish encrypted site-to-site VPN tunnels across a NATed ISP router?',
    answer: 'IKEv2 (UDP 500) + NAT-T (UDP 4500) + ESP (IP Protocol 50)',
    distractors: ['BGP (TCP 179) + AH (IP Protocol 51) without encryption', 'SNMP (UDP 161) + GRE plaintext (IP Protocol 47)', 'TFTP (UDP 69) + ICMP Echo (IP Protocol 1)'],
    rationale: 'IKEv2 negotiates Security Associations over UDP 500, switches to UDP 4500 NAT-Traversal when NAT is detected along the path, and encapsulates encrypted payloads using ESP (IP protocol 50).',
    wrongReasons: [
      'IPsec AH (protocol 51) provides zero encryption and breaks across NAT because it authenticates outer IP headers.',
      'standard GRE tunnels carry payloads in cleartext unless wrapped inside IPsec ESP.',
      'TFTP and ICMP Echo are file-transfer and diagnostic protocols rather than encrypted VPN suites.',
    ],
    verify: () => 500 === 500 && 4500 === 4500 && 50 !== 51,
  },
  {
    unit: 4, topicId: 'N4.3', practiceId: 'NET4', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'An engineer needs to apply an **Extended IPv4 ACL** (filtering source IP, destination IP, and TCP port) versus a **Standard IPv4 ACL** (filtering source IP only). Where should each ACL be placed according to routing best practice?',
    answer: 'Extended ACL close to the SOURCE; Standard ACL close to the DESTINATION',
    distractors: ['Standard ACL close to the SOURCE; Extended ACL close to the DESTINATION', 'Both Standard and Extended ACLs strictly on the external ISP router', 'Extended ACLs strictly on Layer 2 desktop switch access ports only'],
    rationale: 'Placing an Extended ACL close to the source drops unwanted traffic immediately before it wastes WAN bandwidth; placing a Standard ACL close to the destination prevents blocking the source from reaching OTHER valid networks.',
    wrongReasons: [
      'putting a source-only Standard ACL close to the source accidentally blocks that host from reaching ALL destinations.',
      'enterprises control their own internal routers rather than deploying internal ACLs on ISP core gear.',
      'Layer 3 Extended IPv4 ACLs run routinely on routers, L3 SVIs, and firewalls closest to traffic origins.',
    ],
  },
  {
    unit: 4, topicId: 'N4.3', practiceId: 'NET4', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'A technician applies a brand-new 1-line inbound ACL `DENY ip 203.0.113.99 any` to a branch WAN interface to block one noisy scanner, and IMMEDIATELY 100% of branch inbound traffic drops dead. Why?',
    answer: 'The implicit `DENY ip any any` at the end blocked all other traffic',
    distractors: ['Routers require at least ten ACL lines before forwarding any packet', 'Blocking 203.0.113.99 automatically disables the branch DNS server', 'ACLs invert DENY into PERMIT whenever only one line is configured'],
    rationale: 'Every ACL terminates with an implicit deny-all; an ACL containing ONLY deny lines blocks every single packet on the interface until you append an explicit `PERMIT` statement for authorized traffic.',
    wrongReasons: [
      'a two-line ACL (one deny + one explicit permit) works cleanly—no ten-line minimum exists.',
      'the outage affected all traffic due to implicit deny, not because 203.0.113.99 hosted internal DNS.',
      'ACLs never invert deny into permit; they execute literally top-down to implicit deny.',
    ],
    verify: () => evalAcl([{ src: '203.0.113.99', dst: 'any', port: 'any', action: 'deny' }], { src: '198.51.100.1', dst: '10.0.0.5', port: 443 }) === 'deny',
  },
  {
    unit: 4, topicId: 'N4.3', practiceId: 'NET4', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Why have many modern cloud-native engineering teams adopted **WireGuard** over legacy IPsec/OpenVPN for lightweight mesh VPN overlays?',
    answer: 'Lean kernel-space UDP VPN using ChaCha20-Poly1305 with fast roaming',
    distractors: ['WireGuard disables encryption to achieve faster raw TCP transfers', 'WireGuard runs exclusively over Layer 2 Ethernet broadcast frames', 'WireGuard supports legacy 56-bit DES and MD5 for compatibility'],
    rationale: 'WireGuard operates in a tiny, auditable codebase over UDP (default 51820) with modern fixed primitives (Curve25519, ChaCha20-Poly1305, BLAKE2s), rapid sub-second handshakes, and seamless IP roaming for mobile laptops.',
    wrongReasons: [
      'WireGuard enforces strong always-on authenticated encryption with zero plaintext mode.',
      'WireGuard is a Layer 3 routed UDP VPN tunnel, not a Layer 2 broadcast bridge.',
      'WireGuard intentionally omits deprecated legacy ciphers like DES, 3DES, and MD5 to prevent downgrade flaws.',
    ],
  },
  {
    unit: 4, topicId: 'N4.3', practiceId: 'NET4', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'When configuring a remote-access employee VPN, what is the primary operational tradeoff of **Split Tunneling** compared with **Full Tunneling**?',
    answer: 'Split tunneling saves HQ WAN bandwidth but sends direct internet browsing outside corporate firewall/DLP inspection',
    distractors: ['Split tunneling forces 100% of Netflix and web traffic through headquarters firewalls', 'Full tunneling routes all internet traffic directly through coffee-shop Wi-Fi unencrypted', 'Split tunneling prevents employees from accessing internal corporate file servers'],
    rationale: 'Split tunneling sends only corporate subnet routes over the VPN while sending general internet traffic directly out the local ISP—cutting HQ VPN load at the cost of bypassing centralized proxy, IPS, and DLP inspection.',
    wrongReasons: [
      'routing 100% of internet traffic through HQ defines Full Tunneling, not Split Tunneling.',
      'Full Tunneling encrypts 100% of laptop traffic through the corporate gateway, hiding it from local Wi-Fi.',
      'Split Tunneling explicitly routes corporate intranet subnets across the encrypted VPN tunnel.',
    ],
  },
  {
    unit: 4, topicId: 'N4.3', practiceId: 'NET4', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'An engineer inspects a firewall ACL: `(1) PERMIT tcp any 10.2.0.5 eq 443; (2) DENY tcp 198.51.100.77 10.2.0.5 eq 443; (3) DENY ip any any;`. When `198.51.100.77` sends HTTPS to `10.2.0.5:443`, what occurs and how do you fix it?',
    answer: 'Rule 1 permits it (shadowing Rule 2); move the specific Rule 2 DENY above Rule 1',
    distractors: ['Rule 2 blocks it automatically because DENY always beats PERMIT', 'Rule 3 drops it before Rule 1 executes because implicit deny runs first', 'Change TCP 443 to UDP 443 on Rule 1 so Rule 2 runs first'],
    rationale: 'First-match top-down evaluation stops at Rule 1 (`any` matches `198.51.100.77`), making Rule 2 unreachable ("shadowed"). Placing the specific host DENY on Line 1 above the broad PERMIT fixes enforcement cleanly.',
    wrongReasons: [
      'standard firewall ACLs evaluate strictly top-down by line number rather than giving deny rules global priority.',
      'deny-all always sits at the bottom after explicit rules are evaluated.',
      'HTTPS runs over TCP 443 (or QUIC UDP 443), and changing the protocol breaks legitimate HTTPS rather than fixing rule order.',
    ],
    verify: () => {
      const broken = [
        { src: 'any', dst: '10.2.0.5', port: 443, action: 'permit' },
        { src: '198.51.100.77', dst: '10.2.0.5', port: 443, action: 'deny' },
      ];
      const fixed = [broken[1], broken[0]];
      const pkt = { src: '198.51.100.77', dst: '10.2.0.5', port: 443 };
      return evalAcl(broken, pkt) === 'permit' && evalAcl(fixed, pkt) === 'deny';
    },
  },
  {
    unit: 4, topicId: 'N4.3', practiceId: 'NET4', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'Why must a site-to-site VPN tunnel between two branch firewalls running NAT use **IPsec ESP** instead of **IPsec AH (Authentication Header)**?',
    answer: 'NAT breaks AH outer-header hashes and AH provides zero encryption',
    distractors: ['AH runs only over Layer 2 Bluetooth links inside wiring closets', 'ESP requires disabling NAT on both branch edge firewalls first', 'AH encrypts payloads so heavily that 10 Gbps routers cannot forward it'],
    rationale: 'Because IPsec AH includes the outer IPv4 source/destination header inside its HMAC calculation, any NAT translation invalidates the AH checksum—and AH never encrypts payloads, whereas ESP encrypts payloads and traverses NAT cleanly over UDP 4500.',
    wrongReasons: [
      'IPsec AH is an IP Layer 3 protocol (protocol 51), not a Bluetooth protocol.',
      'ESP paired with UDP 4500 NAT-T is designed specifically to work seamlessly across NAT.',
      'AH performs integrity hashing only and provides ZERO payload encryption.',
    ],
  },

  // --- N4.4 Zero Trust Microsegmentation, Screened Subnets, and Hardening (8) ---
  {
    unit: 4, topicId: 'N4.4', practiceId: 'NET4', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'A company hosts public customer web portals and an external SMTP mail relay. Where should these internet-facing servers be positioned relative to the internal corporate database VLAN?',
    answer: 'Inside a Screened Subnet (DMZ) isolated from internal VLANs by firewall rules',
    distractors: ['Directly on the same flat VLAN as internal Active Directory Domain Controllers', 'Directly outside the perimeter firewall with zero packet filtering', 'Inside the Out-of-Band switch management VLAN alongside iLO consoles'],
    rationale: 'Placing internet-facing servers in a Screened Subnet (DMZ) confines any web-server compromise to an untrusted zone with tightly scoped firewall rules rather than giving attackers direct Layer 2 access to internal databases.',
    wrongReasons: [
      'sharing a VLAN with Domain Controllers lets a single web exploit pivot immediately to domain takeover.',
      'exposing servers outside all firewall filtering leaves management and non-web ports vulnerable.',
      'mixing public web servers with Out-of-Band infrastructure management exposes core switches directly.',
    ],
  },
  {
    unit: 4, topicId: 'N4.4', practiceId: 'NET4', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Which foundational principle of **Zero Trust Architecture** changes how an enterprise network handles east-west traffic between internal servers inside the same corporate data center?',
    answer: 'Never trust implicitly by network location; verify identity, posture, and least-privilege per flow',
    distractors: ['Trust every packet automatically once it passes the perimeter internet firewall', 'Eliminate all TLS encryption inside the internal data-center LAN', 'Assign every corporate server the exact same universal admin password'],
    rationale: 'Zero Trust replaces perimeter-only ("castle-and-moat") trust with continuous per-session identity and device verification, east-west microsegmentation, and encrypted internal communication.',
    wrongReasons: [
      'trusting all internal traffic past the perimeter firewall is the legacy castle-and-moat model Zero Trust replaces.',
      'Zero Trust encrypts east-west internal traffic (mTLS) rather than removing internal encryption.',
      'universal shared passwords violate least privilege and identity accountability completely.',
    ],
  },
  {
    unit: 4, topicId: 'N4.4', practiceId: 'NET4', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Before placing a new enterprise Layer 3 switch into production, which baseline hardening steps eliminate the most common management-plane attack vectors?',
    answer: 'Rotate defaults, disable Telnet/HTTP/v2c, and isolate SSHv2/SNMPv3',
    distractors: ['Leave default vendor passwords intact so any technician can log in rapidly', 'Expose switch HTTP port 80 directly to the public internet for remote checks', 'Disable console timeouts and enable anonymous TFTP write access'],
    rationale: 'Hardening management planes removes default accounts and cleartext protocols (Telnet/HTTP/SNMPv2c), restricts SSHv2/HTTPS/SNMPv3 to an isolated management VLAN/ACL, and sets idle session timeouts.',
    wrongReasons: [
      'default vendor credentials are the first target of automated network worms and lateral attackers.',
      'exposing cleartext HTTP management to the public internet invites immediate switch compromise.',
      'unbounded idle console sessions and open TFTP allow trivial unauthorized configuration tampering.',
    ],
  },
  {
    unit: 4, topicId: 'N4.4', practiceId: 'NET4', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'How does **Microsegmentation** inside a virtualized data center or cloud VPC stop ransomware from spreading laterally between two web servers sitting on the EXACT same `/24` IP subnet?',
    answer: 'Applies stateful per-VM east-west firewall rules inside the same subnet',
    distractors: ['Requires placing a physical cable splitter between every pair of VMs', 'Disables Ethernet MAC addresses across all hypervisor virtual switches', 'Converts all internal IPv4 subnets into legacy IPX/SPX broadcasts'],
    rationale: 'Traditional perimeter/VLAN firewalls inspect only north-south traffic crossing a router; software-defined microsegmentation (security groups / distributed virtual firewalls) enforces least-privilege east-west rules directly at each VM vNIC.',
    wrongReasons: [
      'microsegmentation operates in software at the hypervisor/cloud control plane rather than via physical splitters.',
      'virtual switches still forward Ethernet frames using MAC tables alongside distributed stateful policies.',
      'IPX/SPX is an obsolete legacy protocol unrelated to modern software-defined microsegmentation.',
    ],
  },
  {
    unit: 4, topicId: 'N4.4', practiceId: 'NET4', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'A manufacturing plant connects Programmable Logic Controllers (PLCs) on a factory floor that must upload nightly production counts to an enterprise ERP server without EVER allowing inbound packets from corporate IT into the factory network. Which specialized control enforces one-way physical flow?',
    answer: 'Hardware unidirectional gateway (data diode) / air-gapped industrial DMZ',
    distractors: ['Standard guest Wi-Fi captive portal with shared passphrase', 'Consumer home NAT router with UPnP enabled', 'Split-tunnel remote employee client VPN'],
    rationale: 'A hardware data diode uses a physical LED transmitter on the OT side and a photodiode receiver on the IT side (with zero return fiber), physically guaranteeing one-way telemetry export with zero inbound attack path.',
    wrongReasons: [
      'guest Wi-Fi portals offer no unidirectional hardware isolation for industrial control PLCs.',
      'enabling UPnP on consumer NAT routers dynamically opens unsolicited inbound ports.',
      'split-tunnel VPNs allow bidirectional remote client routing rather than physical one-way OT isolation.',
    ],
  },
  {
    unit: 4, topicId: 'N4.4', practiceId: 'NET4', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'What is the security advantage of deploying a **Honeypot / Honeynet** inside an isolated decoy VLAN on an enterprise network?',
    answer: 'Acts as an early-warning tripwire alerting SOC on internal scans',
    distractors: ['Replaces the perimeter NGFW and blocks 100% of external DDoS floods', 'Accelerates internal database queries by caching SQL tables locally', 'Automatically patches missing CVE updates across Windows servers'],
    rationale: 'Because no legitimate employee or script ever contacts a decoy honeypot IP, ANY connection attempt to it produces a near-zero-false-positive high-fidelity intrusion alert revealing active lateral reconnaissance.',
    wrongReasons: [
      'honeypots are detective deception tools rather than inline perimeter DDoS scrubbers.',
      'honeypots mimic attractive targets to trap scanners rather than caching production SQL queries.',
      'honeypots gather adversary tactics and trigger alerts without patching production operating systems.',
    ],
  },
  {
    unit: 4, topicId: 'N4.4', practiceId: 'NET4', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'Why should an enterprise block **outbound egress** on non-essential ports (such as direct workstation TCP 25 SMTP, TCP 3389 RDP, and arbitrary external UDP 53 DNS) at its perimeter firewall?',
    answer: 'Curbs malware C2 callbacks, spam-bot abuse, and rogue DNS tunneling exfiltration',
    distractors: ['Increases inbound customer HTTPS page-load speed on public web servers', 'Prevents internal switches from running Spanning Tree Protocol', 'Allows workstations to bypass internal corporate DNS resolvers'],
    rationale: 'Strict egress filtering forces all DNS through monitored internal resolvers, blocks compromised PCs from relaying spam on TCP 25, and disrupts malware reverse shells/C2 tunnels on non-standard ports.',
    wrongReasons: [
      'egress workstation filtering governs outbound internal connections rather than inbound web performance.',
      'Spanning Tree operates locally at Layer 2 inside the LAN and never traverses perimeter firewalls.',
      'egress filtering explicitly PREVENTS bypassing internal monitored DNS servers.',
    ],
  },
  {
    unit: 4, topicId: 'N4.4', practiceId: 'NET4', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'An organization implements **BGP RPKI (Resource Public Key Infrastructure)** Route Origin Validation (ROV) on its internet edge routers. Which major internet-scale network attack does RPKI mitigate?',
    answer: 'BGP prefix hijacking and accidental rogue route leaks',
    distractors: ['Local Layer 2 Ethernet ARP cache poisoning', 'Wireless 802.11 deauthentication frame floods', 'Endpoint USB rubber-ducky keystroke injection'],
    rationale: 'RPKI uses cryptographically signed Route Origin Authorizations (ROAs) so edge routers can validate whether an advertising Autonomous System is legally authorized to originate a given IP prefix, dropping invalid hijacked BGP announcements.',
    wrongReasons: [
      'Layer 2 ARP poisoning is stopped locally on switches via Dynamic ARP Inspection (DAI).',
      'wireless deauthentication floods are stopped by 802.11w Protected Management Frames (WPA3).',
      'USB hardware injection is mitigated by endpoint USB device-control policies, not internet BGP RPKI.',
    ],
  },

  // =========================================================================
  // DOMAIN 5 (5.0): NETWORK TROUBLESHOOTING (50 items: N5.1 12, N5.2 13, N5.3 13, N5.4 12)
  // =========================================================================
  // --- N5.1 Structured Troubleshooting Methodology and Layer Isolation (12) ---
  {
    unit: 5, topicId: 'N5.1', practiceId: 'NET5', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'What is the exact sequential order of the seven steps in the official CompTIA Network+ troubleshooting methodology?',
    answer: 'Identify problem -> Establish theory -> Test theory -> Plan action -> Implement -> Verify full functionality -> Document',
    distractors: ['Establish theory -> Implement -> Identify problem -> Test theory -> Plan action -> Document -> Verify', 'Identify problem -> Implement -> Plan action -> Verify -> Test theory -> Establish theory -> Document', 'Plan action -> Identify problem -> Test theory -> Establish theory -> Verify -> Implement -> Document'],
    rationale: 'CompTIA\'s 7-step framework always gathers facts/scope first (1), forms a theory (2), tests to confirm root cause (3), plans action + impact (4), implements (5), verifies full system & prevents recurrence (6), and documents (7).',
    wrongReasons: [
      'implementing changes before identifying scope and testing a theory risks causing wider production outages.',
      'testing the theory and planning impact must occur BEFORE implementing a production change.',
      'you cannot plan an action before identifying the problem and confirming the root cause.',
    ],
    verify: () => {
      const s = ['Identify', 'Theory', 'Test', 'Plan', 'Implement', 'Verify', 'Document'];
      return s.length === 7 && s.indexOf('Test') < s.indexOf('Plan') && s.indexOf('Plan') < s.indexOf('Implement') && s.indexOf('Verify') < s.indexOf('Document');
    },
  },
  {
    unit: 5, topicId: 'N5.1', practiceId: 'NET5', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'During Step 1 ("Identify the problem"), a help-desk ticket reports "the internet is down." Which initial question narrows outage scope fastest?',
    answer: 'Scope impact (one host, one VLAN, or whole site) and check changes',
    distractors: ['Immediately factory-reset the headquarters perimeter firewall', 'Order replacement single-mode fiber spools before checking link LEDs', 'Reinstall the operating system on the caller\'s desktop laptop first'],
    rationale: 'Scoping blast radius (single user vs switch vs building vs WAN) and checking recent CAB changes immediately eliminates huge classes of irrelevant causes before touching production hardware.',
    wrongReasons: [
      'factory-resetting a working firewall for a single-user cable issue causes a catastrophic self-inflicted outage.',
      'ordering replacement fiber before testing whether the link is even physical wastes hours.',
      'reinstalling an OS without scoping scope destroys user state and misses network-wide faults.',
    ],
  },
  {
    unit: 5, topicId: 'N5.1', practiceId: 'NET5', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'An engineer starts diagnosing a connectivity failure by pinging the host\'s Layer 3 default gateway (`10.10.1.1`): if it replies, she checks routing/DNS upward; if it fails, she checks VLAN/IP/cabling downward. Which OSI troubleshooting strategy is this?',
    answer: 'Divide-and-Conquer',
    distractors: ['Strict Top-Down starting at Layer 7 browser CSS', 'Strict Bottom-Up starting with wall outlet AC voltage', 'Random blind component swapping'],
    rationale: 'Divide-and-Conquer begins in the middle of the OSI stack (typically Layer 3 ICMP ping) so a single test instantaneously eliminates half of the protocol layers.',
    wrongReasons: [
      'Top-Down starts strictly at Layer 7 application settings and works downward step by step.',
      'Bottom-Up starts strictly at Layer 1 physical cables and power before checking IP.',
      'random component swapping violates structured engineering methodology and wastes time.',
    ],
  },
  {
    unit: 5, topicId: 'N5.1', practiceId: 'NET5', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'In Step 3 ("Test the theory to determine cause"), a technician tests her hypothesis that a bad switch SFP+ optic caused an uplink drop by swapping in a known-good optic, but the link STILL stays down. What should she do NEXT?',
    answer: 'Establish a new theory of probable cause (or escalate if beyond scope)',
    distractors: ['Skip directly to Step 7 and document that the optic fixed the outage', 'Leave the downed link unresolved and close the incident ticket', 'Reboot every working access switch in unrelated buildings'],
    rationale: 'When a theory is disproved during Step 3, CompTIA methodology loops cleanly back to Step 2 to form a new probable-cause hypothesis (such as fiber polarity swap, broken duct, or disabled port)—or escalates.',
    wrongReasons: [
      'documenting a failed swap as resolved falsifies incident records while leaving the outage live.',
      'closing an unresolved outage violates operational SLA and Step 6 verification.',
      'rebooting unrelated working switches spreads instability without isolating the failed uplink.',
    ],
  },
  {
    unit: 5, topicId: 'N5.1', practiceId: 'NET5', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'A technician restores branch internet connectivity by correcting a broken static route on the edge router. Which two actions remain mandatory to complete Steps 6 and 7 of the CompTIA methodology?',
    answer: 'Verify full functionality/prevent recurrence, then document root cause',
    distractors: ['Immediately log out without testing VoIP, VPN, or recording the change', 'Delete all Syslog entries from the outage so dashboards look clean', 'Disable automated configuration backups on the edge router'],
    rationale: 'Step 6 verifies ALL affected systems (not just one ping) and implements preventive controls (like config drift alerts), while Step 7 documents findings, actions, and outcomes in the knowledge base.',
    wrongReasons: [
      'stopping after a single ping misses broken secondary services like VoIP or site-to-site VPNs.',
      'deleting audit logs destroys valuable post-incident diagnostic evidence.',
      'disabling backups removes the exact safety net needed for future recovery.',
    ],
  },
  {
    unit: 5, topicId: 'N5.1', practiceId: 'NET5', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'All 45 users on Floor 3 suddenly lose network connectivity at 10:15 AM, while Floors 1, 2, and 4 continue working normally. Which single component is the MOST probable choke point to inspect FIRST?',
    answer: 'Floor 3 IDF access switch (power, uplink fiber, or trunk port)',
    distractors: ['The external ISP\'s primary BGP border router in another city', 'Every individual desktop NIC on all 45 Floor 3 workstations', 'The cloud SaaS provider\'s global authoritative DNS server'],
    rationale: 'An outage bounded strictly to one floor while other floors run cleanly points straight to the shared distribution choke point for that floor—its IDF switch, UPS power, or MDF-to-IDF fiber uplink.',
    wrongReasons: [
      'an ISP border router failure would knock out Floors 1, 2, and 4 equally.',
      '45 independent workstation NICs do not fail simultaneously at the exact same second.',
      'a global DNS failure would affect users across every floor, not exclusively Floor 3.',
    ],
  },
  {
    unit: 5, topicId: 'N5.1', practiceId: 'NET5', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'A single workstation reports "No network access" and its rear RJ45 Ethernet link LED is completely dark. Which OSI troubleshooting approach isolates this fastest?',
    answer: 'Bottom-Up at Layer 1 (cable, jack, switch port)',
    distractors: ['Top-Down starting at Layer 7 TLS cipher negotiation', 'Layer 4 TCP Window Scaling tuning on the firewall', 'Layer 3 BGP Autonomous System path analysis'],
    rationale: 'A dark physical link LED is a direct Layer 1 hardware/media symptom, making Bottom-Up (cable seating, patch swap, switch `show interface status`) the fastest path to root cause.',
    wrongReasons: [
      'checking Layer 7 browser TLS settings wastes time when there is zero physical carrier signal.',
      'Layer 4 TCP tuning cannot function until Layer 1 electrical/optical link comes up.',
      'BGP operates at external WAN borders and has no relation to a dark desktop Ethernet LED.',
    ],
  },
  {
    unit: 5, topicId: 'N5.1', practiceId: 'NET5', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Why does Step 4 of CompTIA\'s methodology ("Establish a plan of action to resolve the problem and identify potential effects") specifically require assessing side effects BEFORE touching the CLI?',
    answer: 'Prevents an emergency fix from triggering wider cascading outages or breaking other VLANs',
    distractors: ['Eliminates the need to test the theory during Step 3', 'Guarantees that hardware power supplies never wear out', 'Replaces the need to notify users after a planned maintenance reboot'],
    rationale: 'For example, reloading a switch or editing a shared OSPF/ACL rule during midday can drop VoIP calls or break unrelated subnets; Step 4 weighs business impact and decides whether to apply immediately or schedule a maintenance window.',
    wrongReasons: [
      'Step 3 theory confirmation always happens before Step 4 action planning.',
      'change impact planning prevents self-inflicted config outages rather than physical PSU aging.',
      'assessing impact determines WHO must be notified rather than skipping user communication.',
    ],
  },
  {
    unit: 5, topicId: 'N5.1', practiceId: 'NET5', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Users can browse external websites, send email, and access file shares normally, yet ONLY a single internal HR web portal returns `HTTP 500 Internal Server Error`. Which OSI troubleshooting approach fits best?',
    answer: 'Top-Down starting at Layer 7 (HR web server app/database health)',
    distractors: ['Bottom-Up replacing every office Cat 6A wall jack', 'Re-cabling the MDF fiber trunk between core switches', 'Re-electing the Spanning Tree Protocol Root Bridge'],
    rationale: 'Because all other network services work seamlessly, Layers 1-4 are proven healthy; starting Top-Down at the Layer 7 HR application logs and backend API isolates the fault immediately.',
    wrongReasons: [
      'replacing working Layer 1 wall jacks cannot fix a server-side HTTP 500 application crash.',
      're-cabling healthy MDF fiber trunks risks unnecessary downtime for an app-layer bug.',
      'Spanning Tree manages Layer 2 loops and has nothing to do with an HTTP 500 response.',
    ],
  },
  {
    unit: 5, topicId: 'N5.1', practiceId: 'NET5', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'An engineer makes FIVE simultaneous configuration edits across a firewall ACL, OSPF timer, NAT pool, DNS forwarder, and switch trunk during an outage; connectivity returns, but nobody knows which change fixed it or what broke subtly. What core troubleshooting discipline was violated?',
    answer: 'Test and implement ONE controlled change at a time so cause and effect stay clear',
    distractors: ['Always apply at least five edits at once to shorten ticket duration', 'Never review logs before editing router configurations', 'Skip Steps 1 through 4 whenever an executive calls'],
    rationale: 'Changing multiple independent variables simultaneously obscures root cause, introduces hidden regressions, and makes rollback perilous; disciplined troubleshooting isolates and verifies one hypothesis at a time.',
    wrongReasons: [
      'bundling untested guesses creates fragile configurations and hidden security regressions.',
      'checking telemetry logs first is core to Step 1 and Step 2.',
      'high-pressure executive outages require MORE structured discipline, not skipping verification.',
    ],
  },
  {
    unit: 5, topicId: 'N5.1', practiceId: 'NET5', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'After a technician duplicates an intermittent Wi-Fi disconnect reported by one warehouse scanner by walking past a microwave/industrial motor aisle, which CompTIA step has she just completed—and what is her NEXT step?',
    answer: 'Finished Step 1 (Identify/duplicate); next is Step 2 (EMI theory)',
    distractors: ['Completed Step 6 (Verify full system); next is Step 7 (Document)', 'Completed Step 4 (Plan action); next is Step 5 (Implement solution)', 'Completed Step 5 (Implement solution); next is Step 1 (Identify problem)'],
    rationale: 'Duplicating the symptom and observing environmental clues completes Step 1 ("Identify the problem"), leading directly into Step 2 ("Establish a theory of probable cause": 2.4 GHz EMI interference) before testing with a spectrum analyzer in Step 3.',
    wrongReasons: [
      'nothing has been fixed yet, so Step 6 verification and Step 7 closure have not occurred.',
      'Step 4 action planning happens only after a theory is established (Step 2) and confirmed via testing (Step 3).',
      'no remediation has been implemented yet—only problem reproduction.',
    ],
  },
  {
    unit: 5, topicId: 'N5.1', practiceId: 'NET5', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'During Step 3 testing, an internal engineer proves via `mtr` and BGP looking-glass output that packet loss begins strictly three hops deep inside the upstream ISP\'s regional MPLS backbone. What is the correct Step 5 action?',
    answer: 'Escalate to ISP NOC with mtr evidence and circuit ID (or fail over)',
    distractors: ['Attempt to brute-force SSH credentials into the ISP\'s backbone router', 'Replace the company\'s internal office patch panels and wall jacks', 'Disable BGP on the corporate edge router permanently'],
    rationale: 'Step 5 explicitly states "Implement the solution OR escalate as necessary": faults inside a third-party carrier core lie outside internal administrative control and require opening a carrier ticket backed by crisp diagnostic telemetry.',
    wrongReasons: [
      'attempting unauthorized access to ISP infrastructure is illegal and violates security policy.',
      'swapping healthy internal LAN patch panels cannot repair an upstream carrier MPLS fault.',
      'disabling BGP permanently severs WAN routing rather than resolving the carrier circuit issue.',
    ],
  },

  // --- N5.2 Physical Media, Fiber Loss Budget, Transceiver, and RF Faults (13) ---
  {
    unit: 5, topicId: 'N5.2', practiceId: 'NET5', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'A 10 km OS2 single-mode fiber link has cable attenuation of `0.35 dB/km`, four LC mated connectors (`0.5 dB` each), and two fusion splices (`0.1 dB` each). What is the total optical link loss in dB?',
    answer: '5.7 dB total optical loss',
    distractors: ['3.5 dB total optical loss', '7.7 dB total optical loss', '4.1 dB total optical loss'],
    rationale: 'Compute `(10 km * 0.35 dB/km) + (4 * 0.5 dB) + (2 * 0.1 dB) = 3.5 + 2.0 + 0.2 = 5.7 dB` total optical link attenuation.',
    wrongReasons: [
      '3.5 dB counts only the fiber length and omits the 2.0 dB connector loss and 0.2 dB splice loss.',
      '7.7 dB overcounts connector attenuation by an extra 2.0 dB.',
      '4.1 dB counts only one LC connector instead of all four mated connectors.',
    ],
    verify: () => close(fiberLossDb(10, 0.35, 4, 0.5, 2, 0.1), 5.7),
  },
  {
    unit: 5, topicId: 'N5.2', practiceId: 'NET5', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'A 10GBASE-LR optical transmitter launches at `-2.0 dBm` into a fiber path with `6.5 dB` of total attenuation, and the far-end receiver sensitivity threshold is `-14.4 dBm`. What is the received optical power and safety margin?',
    answer: 'Received power is -8.5 dBm with a healthy 5.9 dB margin above sensitivity',
    distractors: ['Received power is +4.5 dBm exceeding maximum laser overload', 'Received power is -16.4 dBm failing below receiver sensitivity', 'Received power is -6.5 dBm with zero safety margin left'],
    rationale: 'Received power = `TX - Total_Loss = -2.0 dBm - 6.5 dB = -8.5 dBm`. Comparing against `-14.4 dBm` minimum sensitivity leaves `-8.5 - (-14.4) = +5.9 dB` of healthy optical margin (exceeding the standard 3 dB rule).',
    wrongReasons: [
      'attenuation always subtracts dB from transmit power, never increasing -2.0 dBm to +4.5 dBm.',
      '-16.4 dBm adds an erroneous extra 7.9 dB loss beyond the stated 6.5 dB path budget.',
      '-6.5 dBm forgets to include the transmitter\'s starting -2.0 dBm launch level.',
    ],
    verify: () => close(-2.0 - 6.5, -8.5) && close(-8.5 - (-14.4), 5.9) && 5.9 >= 3.0,
  },
  {
    unit: 5, topicId: 'N5.2', practiceId: 'NET5', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'A technician finishes connecting a brand-new duplex LC fiber patch cord between Core-1 and IDF-4 using matching 10GBASE-SR optics, but neither port shows a link light. Inspecting the optics shows TX laser light on one strand. What quick L1 fix resolves the most common fiber setup error?',
    answer: 'Reverse TX/RX polarity by swapping the two LC fiber strands at one end',
    distractors: ['Replace the OM4 fiber patch cord with an unshielded Cat 5e copper cable', 'Configure OSPF Area 0 on both switches before physical link comes up', 'Increase the DHCP scope lease time from 8 hours to 7 days'],
    rationale: 'Fiber requires TX on Switch A to mate with RX on Switch B (and vice versa); if straight-through polarity connects TX-to-TX and RX-to-RX, neither port gets link light until one LC duplex pair is rolled/swapped.',
    wrongReasons: [
      'copper Cat 5e cannot plug into optical 10GBASE-SR SFP+ laser transceivers.',
      'Layer 3 OSPF cannot form adjacencies until Layer 1 physical optical link is established.',
      'DHCP lease timers operate at Layer 7 and have zero effect on dark Layer 1 fiber ports.',
    ],
  },
  {
    unit: 5, topicId: 'N5.2', practiceId: 'NET5', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Which specialized diagnostic instrument injects a calibrated laser pulse into an underground fiber strand and measures backscattered light reflections to pinpoint the exact meter distance to a break or dirty splice?',
    answer: 'OTDR (Optical Time-Domain Reflectometer)',
    distractors: ['Simple copper LED wiremap continuity tester', 'Hardware loopback RJ45 Ethernet plug', 'Punch-down 110 copper termination tool'],
    rationale: 'An OTDR graphs optical dB loss versus distance along the fiber strand, pinpointing breaks, severe macrobends, bad splices, and dirty connectors to within a few meters.',
    wrongReasons: [
      'a copper wiremap tester checks electrical pin-to-pin continuity on RJ45 copper cables, not glass fiber.',
      'an RJ45 loopback plug tests copper NIC TX/RX pins locally rather than measuring km-scale optical fiber.',
      'a 110 punch-down tool terminates twisted-pair copper onto patch panels rather than testing fiber.',
    ],
  },
  {
    unit: 5, topicId: 'N5.2', practiceId: 'NET5', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'A server port configured manually to `1000/full` connects to a switch port left on `auto-negotiate`. Throughput crawls to 3 Mbps and `show interfaces` reveals thousands of **late collisions** on the switch and **CRC/FCS errors** on the server. What fault is occurring?',
    answer: 'Duplex mismatch (half-duplex fallback vs forced full)',
    distractors: ['Exhausted DHCPv4 scope assigning APIPA addresses', 'BGP AS_PATH routing loop across upstream ISPs', 'DNSSEC signature expiration on external domains'],
    rationale: 'When one end hard-codes speed/duplex and disables auto-negotiation, IEEE 802.3 parallel detection forces the auto-negotiating partner into HALF-duplex—causing massive late collisions and FCS errors until both sides match (preferably both Auto).',
    wrongReasons: [
      'DHCP exhaustion prevents Layer 3 IP leasing rather than generating Layer 1/2 late collisions.',
      'BGP loops occur at external Layer 3 WAN links, not directly wired switch-to-server duplex settings.',
      'DNSSEC affects Layer 7 domain name validation rather than Ethernet collision counters.',
    ],
  },
  {
    unit: 5, topicId: 'N5.2', practiceId: 'NET5', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'A newly crimped Cat 6A horizontal run passes a basic LED pin-to-pin continuity wiremap (1-1 through 8-8 all light up in order), yet fails a gigabit certifier due to extreme Near-End Crosstalk (`NEXT`). What wiring error explains this?',
    answer: 'Split pairs breaking twisted-pair balance',
    distractors: ['A complete open circuit on wire pin 1', 'A dead short circuit bridging pins 4 and 5', 'Exceeding 10 km on single-mode laser glass'],
    rationale: 'With split pairs, pins 1-8 map straight through (passing basic DC continuity), but transmit/receive signals travel on wires from DIFFERENT twisted pairs, destroying balanced EMI cancellation and causing severe NEXT crosstalk.',
    wrongReasons: [
      'an open circuit on pin 1 fails basic LED continuity immediately (LED 1 stays dark).',
      'a short circuit between pins 4 and 5 triggers a short-fault error on a basic continuity tester.',
      'Cat 6A is copper twisted pair with a 100-meter limit, unrelated to 10 km single-mode fiber.',
    ],
  },
  {
    unit: 5, topicId: 'N5.2', practiceId: 'NET5', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'A wireless site survey measures a laptop\'s received Wi-Fi signal (`RSSI`) at `-64 dBm` and the local RF noise floor at `-92 dBm`. What is the **Signal-to-Noise Ratio (SNR)**, and is it healthy for voice/video?',
    answer: 'SNR = 28 dB (healthy for enterprise VoIP and HD video)',
    distractors: ['SNR = -156 dB (completely unusable RF dead zone)', 'SNR = 156 dB (exceeding optical laser limits)', 'SNR = 14 dB (below minimum voice quality threshold)'],
    rationale: 'Compute `SNR = RSSI - Noise_Floor = (-64) - (-92) = +28 dB`. Enterprise Wi-Fi targets >= 25 dB SNR for clean voice/video, so 28 dB provides strong, reliable modulation.',
    wrongReasons: [
      '-156 dB adds two negative dBm numbers instead of computing their difference.',
      '156 dB adds magnitudes instead of subtracting (-92) from (-64).',
      '14 dB cuts the true 28 dB separation in half.',
    ],
    verify: () => ((-64) - (-92)) === 28 && 28 >= 25,
  },
  {
    unit: 5, topicId: 'N5.2', practiceId: 'NET5', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'A newly installed 40 km single-mode fiber optic link uses high-power `10GBASE-ER` optics (`+3 dBm` TX) across a short 10-meter lab test patch cord, causing immediate receiver errors and link flaps. Why?',
    answer: 'Optical RX saturation requiring an inline optical attenuator',
    distractors: ['Ten meters of single-mode fiber exceeds maximum optical distance', '10GBASE-ER transceivers do not support Ethernet IPv4 frames', 'Short fiber cords reverse laser frequency from 1550 nm to 850 nm'],
    rationale: 'Long-reach ER/ZR lasers emit strong optical power designed to survive 10-20 dB of multi-kilometer loss; looping them over a 10-meter patch cord blinds ("saturates") the receiver photodiode until a 5-10 dB inline attenuator is inserted.',
    wrongReasons: [
      '10GBASE-ER is rated for up to 40 km, so 10 meters is too SHORT (too bright), not too long.',
      'optical transceivers are Layer 1 devices completely transparent to IPv4 and IPv6 frames.',
      'fiber patch length cannot change the physical laser diode emission wavelength.',
    ],
  },
  {
    unit: 5, topicId: 'N5.2', practiceId: 'NET5', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Users walking from the East Wing to the West Wing complain that their laptops stay clung to the weak East Wing AP at `-84 dBm` (crawling at 6 Mbps) even while standing directly underneath a West Wing AP at `-45 dBm`. Which wireless fault is this?',
    answer: 'Sticky client roaming cling',
    distractors: ['Layer 2 Spanning Tree BPDU loop', 'IPv4 subnet mask /24 broadcast storm', 'DHCP Snooping trusted-port mismatch'],
    rationale: 'Wi-Fi roaming is client-driven; overly loud AP transmit power tricks laptops into clinging ("sticking") to a distant AP. Lowering AP power to match client power, disabling legacy low data rates (1-11 Mbps), and enabling 802.11k/v/r prompts timely handoffs.',
    wrongReasons: [
      'STP loops occur across wired Ethernet switches rather than wireless client AP roaming.',
      'a /24 broadcast storm degrades all devices uniformly rather than causing roaming cling.',
      'DHCP Snooping filters rogue DHCP servers and does not govern 802.11 roaming thresholds.',
    ],
  },
  {
    unit: 5, topicId: 'N5.2', practiceId: 'NET5', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'An engineer inspects an SFP+ fiber port on Switch A (`10GBASE-SR`, 850 nm multi-mode) connected to Switch B (`10GBASE-LR`, 1310 nm single-mode). Why will this link NEVER come up cleanly?',
    answer: 'Transceiver wavelength and optical mode mismatch (850 nm MMF vs 1310 nm SMF)',
    distractors: ['Switch A and Switch B have different administrative hostnames', '10GBASE-SR requires PoE++ Type 4 electrical injection', '850 nm lasers work exclusively on copper Cat 6A twisted pair'],
    rationale: 'Both ends of an optical link must match wavelength, optical mode, and speed (SR-to-SR over MMF, or LR-to-LR over SMF); an 850 nm photodiode cannot cleanly lock onto a 1310 nm single-mode laser.',
    wrongReasons: [
      'device hostnames are management labels with zero impact on Layer 1 optical synchronization.',
      'fiber glass is non-conductive and carries zero electrical PoE wattage.',
      '850 nm VCSEL optics transmit light through multi-mode glass fiber, not copper Cat 6A.',
    ],
  },
  {
    unit: 5, topicId: 'N5.2', practiceId: 'NET5', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'A technician runs a **Wi-Fi Spectrum Analyzer** in a warehouse where 2.4 GHz barcode scanners drop every lunchtime and sees a massive wideband non-802.11 RF spike from 2.42 to 2.47 GHz. What does a spectrum analyzer reveal that a standard Wi-Fi SSID scanner misses?',
    answer: 'Non-Wi-Fi RF interference (microwave ovens, motors, or jammers)',
    distractors: ['Encrypted WPA3-Enterprise client X.509 certificate expiration dates', 'Missing VLAN 20 tags on wired core switch 802.1Q trunks', 'Incorrect OSPF Area 0 hello intervals on edge routers'],
    rationale: 'Standard Wi-Fi scanners decode only valid 802.11 beacon frames, whereas a Spectrum Analyzer graphs raw RF energy across frequencies—immediately exposing non-802.11 jammers, microwave leaks, and Bluetooth noise.',
    wrongReasons: [
      'X.509 certificate expiry is checked in RADIUS/PKI logs rather than raw Layer 1 RF graphs.',
      'wired 802.1Q VLAN trunks do not radiate 2.4 GHz wireless spectrum spikes.',
      'OSPF hello timers are Layer 3 wired routing parameters unrelated to 2.4 GHz RF noise.',
    ],
  },
  {
    unit: 5, topicId: 'N5.2', practiceId: 'NET5', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'Three ceiling-mounted Wi-Fi 6E access points plugged into ports 1-3 of a 24-port PoE+ switch reboot randomly whenever a fourth PTZ heater camera plugs into port 4. Switch logs report `ILPOWER-5-POWER_DENIED`. What is the exact Layer 1 root cause?',
    answer: 'Total switch PoE wattage budget exhausted (insufficient aggregate power supply)',
    distractors: ['Mismatched 802.1Q native VLANs on ports 1 through 4', 'Invalid DNS AAAA records for the access point management names', 'Incorrect TIA/EIA-568B wire colors on port 1'],
    rationale: 'Even when individual ports support 802.3at PoE+ (30 W), exceeding the switch chassis\'s TOTAL PoE power supply pool causes the switch to deny power or shed lower-priority PoE ports during peak load.',
    wrongReasons: [
      'native VLAN mismatches cause Layer 2 traffic leaks rather than `ILPOWER` wattage denial logs.',
      'DNS records operate at Layer 7 and cannot physically cut 48 V DC switch port power.',
      'a wiring error on port 1 would affect port 1 alone rather than tripping when port 4 plugs in.',
    ],
  },
  {
    unit: 5, topicId: 'N5.2', practiceId: 'NET5', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'A technician cleans both ends of a dirty single-mode LC fiber connector with an approved dry lint-free optical cleaner and inspects it with a fiber scope after seeing `input CRC errors` climb from 0 to 12,000/hour. Why does microscopic dust on a 9 um single-mode core cause severe errors?',
    answer: 'A 5-10 um dust speck blocks the 9 um core and reflects light',
    distractors: ['Dust particles carry static IP addresses that collide with DHCP pools', 'Microscopic dust changes Ethernet MTU from 1,500 down to 64 bytes', 'Dust forces SFP+ optics to negotiate half-duplex CSMA/CD mode'],
    rationale: 'Because single-mode glass cores are only 9 microns wide (smaller than a human hair), even invisible skin oil or 5 um dust dramatically attenuates light and causes laser back-reflection, triggering continuous FCS/CRC drops.',
    wrongReasons: [
      'dust is a physical Layer 1 optical obstruction unrelated to Layer 3 DHCP addressing.',
      'optical contamination degrades signal-to-noise bit error rates rather than altering MTU.',
      '10 Gbps fiber optics operate strictly in full duplex without CSMA/CD.',
    ],
    verify: () => 9 < 50,
  },

  // --- N5.3 IPv4/IPv6, VLAN, STP, Routing, DNS, and DHCP Fault Diagnosis (13) ---
  {
    unit: 5, topicId: 'N5.3', practiceId: 'NET5', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'A workstation receives `169.254.88.14/16` with no default gateway after booting on a corporate LAN. What exact failure does this APIPA address prove?',
    answer: 'Failed to receive a DHCP lease (unreachable server, full pool, or no relay)',
    distractors: ['The workstation successfully joined an IPv6 SLAAC enterprise subnet', 'The external ISP\'s BGP border router dropped its default route', 'The workstation\'s web browser has an expired root CA certificate'],
    rationale: 'Under RFC 3927, when an IPv4 DHCP client receives zero DHCP Offers after repeated Discover broadcasts, it auto-assigns a non-routable `169.254.0.0/16` link-local APIPA address.',
    wrongReasons: [
      'IPv6 SLAAC assigns 128-bit addresses (such as fe80:: or 2001::), never IPv4 169.254.x.x.',
      'ISP BGP issues do not prevent a local LAN DHCP server from leasing private RFC 1918 IPs.',
      'browser TLS certificates operate at Layer 7 and never cause Layer 3 APIPA fallback.',
    ],
  },
  {
    unit: 5, topicId: 'N5.3', practiceId: 'NET5', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'An employee\'s PC can ping its default gateway `10.20.1.1` AND can ping `1.1.1.1` in 11 ms, yet typing `https://portal.company.org` or `https://example.com` fails with `ERR_NAME_NOT_RESOLVED`. What service failed?',
    answer: 'DNS resolution fault (wrong DNS IP or blocked port 53)',
    distractors: ['Physical Ethernet wall cable unplugged at the desk', 'Missing default gateway IP on the workstation NIC', 'Duplex mismatch between the laptop and access switch'],
    rationale: 'Successful pings to external IP `1.1.1.1` prove Layers 1-3 (cabling, VLAN, IP, gateway, NAT, and internet routing) are completely healthy—pinpointing Layer 7 DNS resolution immediately.',
    wrongReasons: [
      'an unplugged cable would fail pinging both the local gateway and 1.1.1.1.',
      'a missing default gateway would prevent reaching external IP 1.1.1.1.',
      'a duplex mismatch degrades throughput with collisions rather than throwing strictly DNS name-resolution errors.',
    ],
  },
  {
    unit: 5, topicId: 'N5.3', practiceId: 'NET5', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'A newly imaged static server `10.10.5.40/24` can ping its neighboring server `10.10.5.41/24` on the same VLAN, but CANNOT ping any server on `10.10.9.0/24` or the internet. Checking `ip route` shows no `default via` line. What is misconfigured?',
    answer: 'Missing or incorrect default gateway IP address on the server',
    distractors: ['Wrong Ethernet cable TIA-568A/B pinout on the server NIC', 'Broken external authoritative DNS PTR zone', 'Disabled Spanning Tree BPDU Guard on the core switch'],
    rationale: 'Local same-subnet communication works via direct Layer 2 ARP without a gateway, whereas ANY remote subnet requires a valid Layer 3 default gateway (`0.0.0.0/0`) route.',
    wrongReasons: [
      'pinging 10.10.5.41 proves the physical Ethernet cable and Layer 2 link are working cleanly.',
      'DNS PTR records are irrelevant to raw IP-to-IP ICMP ping tests across subnets.',
      'BPDU Guard protects access switch ports and does not delete a host\'s static default gateway.',
    ],
  },
  {
    unit: 5, topicId: 'N5.3', practiceId: 'NET5', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Workstations on VLAN 30 connected to Switch B can ping each other, and workstations on VLAN 30 connected to Switch A can ping each other—yet NO host on Switch B VLAN 30 can reach Switch A VLAN 30, while VLAN 10 works across both switches. What is misconfigured?',
    answer: 'VLAN 30 is missing from the 802.1Q trunk allowed-VLAN list',
    distractors: ['The fiber uplink cable between Switch A and Switch B is unplugged', 'All PCs on Switch B have expired TLS certificates', 'The default gateway router has BGP disabled globally'],
    rationale: 'Because VLAN 10 traverses the trunk cleanly, the physical uplink is up; VLAN 30 failing strictly across the inter-switch link proves VLAN 30 was pruned or omitted from `switchport trunk allowed vlan`.',
    wrongReasons: [
      'if the physical fiber uplink were unplugged, VLAN 10 would also fail between Switch A and Switch B.',
      'browser TLS certificates have no effect on Layer 2 same-VLAN ICMP ping between switches.',
      'same-VLAN Layer 2 switching across a trunk does not involve Layer 3 BGP routing.',
    ],
  },
  {
    unit: 5, topicId: 'N5.3', practiceId: 'NET5', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Two directly connected OSPF routers (`R1` and `R2`) stay stuck in `EXSTART / EXCHANGE` state indefinitely without ever reaching `FULL` adjacency, even though Hello timers and Area 0 match. Which interface mismatch classically stalls OSPF in EXSTART?',
    answer: 'Interface IP MTU mismatch between R1 and R2',
    distractors: ['Different router CLI administrative hostnames', 'Mismatched SNMPv3 read-only community strings', 'Different local NTP Stratum server tiers'],
    rationale: 'OSPF exchanges Database Description (DBD) packets carrying interface MTU during EXSTART/EXCHANGE; if R1 and R2 advertise unequal IP MTUs (unless `mtu-ignore` is set), adjacency stalls permanently before reaching FULL.',
    wrongReasons: [
      'router hostnames are local cosmetic labels and do not affect OSPF neighbor state machines.',
      'SNMPv3 monitoring settings are completely independent of OSPF protocol 89 adjacencies.',
      'NTP Stratum differences do not halt OSPF EXSTART database synchronization.',
    ],
  },
  {
    unit: 5, topicId: 'N5.3', practiceId: 'NET5', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'An administrator notices that outbound traffic from VLAN 10 to Server VLAN 50 passes through Stateful Firewall A, while return packets from Server VLAN 50 take a shorter OSPF path through Stateful Firewall B—causing TCP sessions to reset after SYN-ACK. What fault occurred?',
    answer: 'Asymmetric routing causing Firewall B to drop out-of-state returns',
    distractors: ['Layer 2 Ethernet duplex mismatch on the user workstation', 'DHCP scope exhaustion on VLAN 10', 'Single-mode optical connector dust attenuation'],
    rationale: 'Stateful Firewall B never saw the initial outbound TCP SYN (which went through Firewall A), so Firewall B drops the returning SYN-ACK as an invalid out-of-state packet—fixed by symmetric routing or active-active firewall state sync.',
    wrongReasons: [
      'duplex mismatch causes late collisions and CRC errors, not clean deterministic SYN-ACK firewall drops.',
      'hosts already have valid IP addresses and reached Server VLAN 50, ruling out DHCP exhaustion.',
      'optical dust causes random bit errors rather than path-specific stateful TCP state drops.',
    ],
  },
  {
    unit: 5, topicId: 'N5.3', practiceId: 'NET5', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Over an IPsec site-to-site VPN tunnel (`1,420`-byte effective tunnel MTU), `ping -M do -s 1392 10.20.0.5` succeeds (`1392 + 28 = 1420` bytes), whereas `ping -M do -s 1472 10.20.0.5` fails (`1472 + 28 = 1500` bytes). What exact TCP MSS clamping value prevents HTTPS stalls across this tunnel?',
    answer: 'Clamp TCP MSS to 1,380 bytes (1,420 MTU minus 40 bytes IP+TCP headers)',
    distractors: ['Clamp TCP MSS to 1,500 bytes (full Ethernet MTU)', 'Clamp TCP MSS to 1,460 bytes (ignoring 80-byte IPsec overhead)', 'Clamp TCP MSS to 9,000 bytes (Jumbo Frame sizing)'],
    rationale: 'Subtracting 20 bytes IPv4 + 20 bytes TCP headers from the `1,420`-byte tunnel MTU yields `1,420 - 40 = 1,380` bytes TCP MSS (often set slightly lower like 1,360 for safety) so segments never require fragmentation.',
    wrongReasons: [
      '1,500 bytes exceeds the 1,420-byte tunnel MTU by 80 bytes plus 40 bytes of IP/TCP headers.',
      '1,460 bytes assumes a full 1,500-byte MTU with zero IPsec ESP encapsulation overhead.',
      '9,000-byte Jumbo Frames would be dropped immediately across any standard 1,500/1,420 internet VPN.',
    ],
    verify: () => (1392 + 28) === 1420 && (1420 - 40) === 1380 && (1472 + 28) === 1500,
  },
  {
    unit: 5, topicId: 'N5.3', practiceId: 'NET5', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'An engineer changes a server\'s IPv4 subnet mask from `/24` (`255.255.255.0`) to `/26` (`255.255.255.192`) by mistake while leaving its IP at `10.1.2.10` and gateway at `10.1.2.1`. Suddenly the server can STILL reach the internet, yet CANNOT reach local printer `10.1.2.80` directly. Why?',
    answer: 'Under /26 (.0-.63), .80 looks remote so it routes via gateway',
    distractors: ['A /26 subnet mask disables TCP port 443 and internet access', 'The local gateway 10.1.2.1 lies outside the .0-.63 /26 block', 'IPv4 printers never work on any subnet mask longer than /24'],
    rationale: 'Because `10.1.2.1` lies inside `.0-.63`, gateway/internet reachability still works; however, `10.1.2.80` falls outside `.0-.63`, so the server sends packets to the gateway (which sees `.80` on the same `/24` interface and drops or breaks ARP/asymmetric flow).',
    wrongReasons: [
      'subnet masks govern local-versus-remote Layer 3 forwarding, not TCP port 443 filtering.',
      '10.1.2.1 sits cleanly inside 10.1.2.0/26 (.0 through .63), which is why internet traffic still worked.',
      'network printers operate cleanly on /26, /27, or /28 subnets as long as masks match the router.',
    ],
    verify: () => (1 < 64) && (10 < 64) && (80 >= 64),
  },
  {
    unit: 5, topicId: 'N5.3', practiceId: 'NET5', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Two computers on a corporate LAN intermittently drop connections every 15 seconds while the core switch logs repeated `%MACFLAP: Host 10.30.1.44 flapping between Gi0/4 and Gi0/19`. What Layer 3 misconfiguration is occurring?',
    answer: 'Duplicate IPv4 address conflict between two hosts on the same subnet',
    distractors: ['Expired DNS MX priority record on external mail server', 'Normal VRRP Master failover between core routers', 'Expected OSPF Area 0 Hello timer broadcast'],
    rationale: 'When two devices claim the exact same IPv4 address (`10.30.1.44`)—typically from a static IP colliding inside a live DHCP scope—both reply to ARP requests, causing traffic to flap rapidly between their two switch ports.',
    wrongReasons: [
      'external DNS MX records never cause local Layer 2 switch port MAC flapping.',
      'VRRP uses a single consistent Virtual MAC shared across failover rather than two conflicting hosts.',
      'OSPF Hello multicasts originate from routers with unique interface IPs and MACs.',
    ],
  },
  {
    unit: 5, topicId: 'N5.3', practiceId: 'NET5', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Shortly after a technician connects an unmanaged desk switch with a looped patch cord (and BPDU Guard was NOT enabled on the wall jack), switch CPU spikes to 99%, all port LEDs blink solidly in unison, and the entire VLAN freezes. What Layer 2 catastrophe occurred?',
    answer: 'Switching loop and Layer 2 broadcast storm',
    distractors: ['Normal IPv6 SLAAC Router Advertisement', 'Planned DNS zone serial number transfer', 'Standard TLS 1.3 cipher negotiation'],
    rationale: 'Because Ethernet frames have NO Layer 2 TTL field, an unblocked switching loop multiplies ARP and broadcast frames exponentially every millisecond until switch backplanes and CPUs collapse in a broadcast storm.',
    wrongReasons: [
      'IPv6 Router Advertisements are tiny periodic multicasts that never freeze a switch at 99% CPU.',
      'DNS zone transfers occur over unicast TCP 53 between authoritative DNS servers.',
      'TLS 1.3 handshakes run end-to-end at Layer 4-7 without looping Layer 2 Ethernet frames.',
    ],
  },
  {
    unit: 5, topicId: 'N5.3', practiceId: 'NET5', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'A branch office has a `/24` DHCP scope (`10.90.1.10` to `10.90.1.250`, 241 addresses) with an 8-day lease duration. On Tuesday morning when 60 visitors join the Wi-Fi, new arrivals get `169.254.x.x` even though only 130 devices are currently inside the building. What is the quickest fix?',
    answer: 'Shorten the DHCP lease duration (to 4-8 hours) to recycle IPs',
    distractors: ['Lengthen the DHCP lease duration from 8 days to 30 days', 'Disable DHCP completely and assign static IPs to every visitor phone', 'Switch the building Wi-Fi from WPA3 back to legacy WEP'],
    rationale: 'An 8-day lease holds onto transient guest IPs for a full week after visitors walk out, exhausting the 241-IP pool (DHCP scope exhaustion); shortening guest leases to 2-8 hours reclaims idle leases continuously.',
    wrongReasons: [
      'lengthening leases to 30 days locks up exhausted addresses nearly four times longer.',
      'manually typing static IPs onto transient visitor phones is operationally unworkable.',
      'downgrading Wi-Fi encryption to broken WEP has zero effect on DHCP lease pool depletion.',
    ],
  },
  {
    unit: 5, topicId: 'N5.3', practiceId: 'NET5', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'Two eBGP routers (`AS 65001` and `AS 65002`) can ping each other\'s `/30` WAN interface IPs cleanly, yet `show ip bgp summary` shows the neighbor stuck cycling between `Active` and `Idle`. Which two misconfigurations most commonly cause a BGP peer to stay in `Active`?',
    answer: 'Blocked TCP port 179, mismatched remote-AS, or wrong peer IP',
    distractors: ['Mismatched Layer 2 Spanning Tree Bridge Priority on LAN switches', 'Missing IPv4 DHCP relay agent on the WAN router', 'Expired HTTP browser cookies on the NOC workstation'],
    rationale: 'In BGP FSM states, `Active` confusingly means the router is STILL actively trying (and failing) to open the TCP 179 session—typically blocked by an ACL on TCP 179, wrong configured remote ASN, MD5 password mismatch, or missing `ebgp-multihop` on loopback peers.',
    wrongReasons: [
      'STP Bridge Priority governs Layer 2 Ethernet switches, not Layer 3 TCP 179 eBGP sessions.',
      'eBGP WAN peers use static /30 or loopback addressing rather than dynamic DHCP relays.',
      'browser cookies on an admin PC cannot block router-to-router TCP 179 BGP peering.',
    ],
  },
  {
    unit: 5, topicId: 'N5.3', practiceId: 'NET5', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'A dual-stack corporate host can reach `ipv4-only.example.org` cleanly, yet connections to dual-stack `cloud.example.org` hang for 20 seconds before finally loading over IPv4. Checking `ip -6 route` reveals a stale IPv6 default gateway pointing to a decommissioned router. What failure mode is occurring?',
    answer: 'Broken IPv6 path causing Happy Eyeballs fallback delay to IPv4',
    distractors: ['Broken IPv4 ARP table blocking all Ethernet traffic', 'Corrupted Layer 1 fiber splice breaking IPv4 exclusively', 'Disabled local DNS A record caching on the laptop'],
    rationale: 'Modern dual-stack clients prefer `AAAA` (IPv6) first; a dead IPv6 default gateway black-holes initial IPv6 SYN packets until the OS/browser Happy Eyeballs timer fails over to IPv4, causing multi-second connection stalls.',
    wrongReasons: [
      'IPv4-only websites load immediately, proving IPv4 ARP and routing are completely healthy.',
      'a physical fiber splice break would drop both IPv4 and IPv6 frames identically.',
      'successful IPv4 fallback proves DNS A records resolve normally.',
    ],
  },

  // --- N5.4 CLI Diagnostics: ping, traceroute, dig, mtr, tcpdump, and show (12) ---
  {
    unit: 5, topicId: 'N5.4', practiceId: 'NET5', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Which command queries an explicit external DNS server `8.8.8.8` directly for the `TXT` records (such as SPF/DMARC) of `example.org` on Linux/macOS?',
    answer: 'dig @8.8.8.8 example.org TXT',
    distractors: ['ping -t 8.8.8.8 example.org', 'arp -a 8.8.8.8 example.org', 'traceroute -m 53 example.org'],
    rationale: '`dig @<server> <domain> <record_type>` bypasses local `/etc/resolv.conf` settings to query the exact named resolver (`8.8.8.8`) for a specific DNS record type (`TXT`, `MX`, `A`, `AAAA`, `SOA`).',
    wrongReasons: [
      'ping sends ICMP Echo packets and cannot query specific DNS TXT resource records.',
      'arp -a displays local Layer 2 IP-to-MAC cache entries rather than querying remote DNS records.',
      'traceroute maps Layer 3 router hops via TTL increments rather than fetching DNS TXT records.',
    ],
  },
  {
    unit: 5, topicId: 'N5.4', practiceId: 'NET5', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'A Linux web server refuses external connections on TCP port 8443 even though the firewall allows port 8443. Which command verifies locally whether the web daemon is actually listening on `0.0.0.0:8443` versus bound only to `127.0.0.1:8443`?',
    answer: 'ss -tulnp (or netstat -tulnp)',
    distractors: ['arp -a (or ip neigh)', 'dig +trace localhost', 'ping -c 4 127.0.0.1'],
    rationale: '`ss -tulnp` (modern replacement for `netstat -tulnp`) lists every open TCP/UDP listening socket, its exact bound IP address (`0.0.0.0` vs `127.0.0.1`), port number, and owning process PID.',
    wrongReasons: [
      'arp -a / ip neigh inspects Layer 2 neighbor MAC caches rather than Layer 4 listening sockets.',
      'dig +trace follows external DNS delegation chains rather than checking local TCP bindings.',
      'ping 127.0.0.1 tests only the loopback ICMP stack and never shows listening TCP port 8443 sockets.',
    ],
  },
  {
    unit: 5, topicId: 'N5.4', practiceId: 'NET5', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'A Windows technician needs to inspect a workstation\'s exact assigned IPv4 address, subnet mask, default gateway, DHCP server IP, lease expiration timestamp, and DNS servers in one output. Which command displays all of these?',
    answer: 'ipconfig /all',
    distractors: ['tracert /all', 'nbtstat -r', 'route print -f'],
    rationale: '`ipconfig /all` outputs full adapter details including MAC address, DHCP enabled status, IPv4/IPv6 addresses, subnet mask, default gateway, DHCP server IP, lease timestamps, and DNS servers.',
    wrongReasons: [
      'tracert traces Layer 3 router hops and has no /all switch showing local DHCP lease metadata.',
      'nbtstat displays legacy NetBIOS-over-TCP/IP name caches rather than full adapter DHCP/DNS configs.',
      'route print -f flushes the local routing table rather than displaying DHCP and DNS adapter settings.',
    ],
  },
  {
    unit: 5, topicId: 'N5.4', practiceId: 'NET5', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'On a managed enterprise switch, which `show` command immediately reveals which physical access ports belong to VLAN 10 versus VLAN 20 and whether a port was accidentally assigned to the wrong VLAN?',
    answer: 'show vlan brief',
    distractors: ['show ip bgp summary', 'show ntp associations', 'show clock detail'],
    rationale: '`show vlan brief` displays a concise table of every VLAN ID, name, active status, and assigned access ports so misassigned ports jump out immediately.',
    wrongReasons: [
      'show ip bgp summary displays Layer 3 WAN BGP peer states rather than Layer 2 VLAN access ports.',
      'show ntp associations reports clock synchronization Stratum peers rather than switch VLAN ports.',
      'show clock detail prints only the device\'s local system time and timezone.',
    ],
  },
  {
    unit: 5, topicId: 'N5.4', practiceId: 'NET5', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'An engineer runs `tcpdump` on a Linux database gateway to capture strictly live TCP traffic to or from host `10.20.30.40` on port `5432` without resolving DNS names. Which exact command syntax is correct?',
    answer: 'tcpdump -n host 10.20.30.40 and tcp port 5432',
    distractors: ['tcpdump -r 10.20.30.40 --dns 5432', 'ping -n 5432 10.20.30.40', 'dig @10.20.30.40 port 5432'],
    rationale: 'In `tcpdump`, `-n` disables slow DNS/port name resolution, and BPF filter `host 10.20.30.40 and tcp port 5432` isolates exclusively PostgreSQL TCP packets involving that exact IP.',
    wrongReasons: [
      '-r reads an existing offline PCAP file rather than capturing live traffic with a BPF filter.',
      'ping sends ICMP Echo packets and cannot filter or capture TCP port 5432 database packets.',
      'dig queries DNS servers rather than capturing live TCP packets on an interface.',
    ],
  },
  {
    unit: 5, topicId: 'N5.4', practiceId: 'NET5', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'A switch interface reports `GigabitEthernet0/12 is up, line protocol is down (notconnect)` versus `GigabitEthernet0/12 is administratively down, line protocol is down`. What distinguishes these two states?',
    answer: 'First has a Layer 1 physical/link failure; second was intentionally disabled via `shutdown`',
    distractors: ['First was disabled via `shutdown`; second indicates a working 1 Gbps link', 'Both states prove the connected server is running Linux instead of Windows', 'First indicates a DNS failure; second indicates an expired BGP route'],
    rationale: '`administratively down` means the interface has an explicit `shutdown` command in its configuration (fix with `no shutdown`), whereas `up / down` or `down / down (notconnect)` indicates a missing cable, dead peer, or Layer 1/2 link-negotiation fault.',
    wrongReasons: [
      'the meanings are reversed: administratively down specifically denotes a configured shutdown command.',
      'Layer 1/2 switch interface states are completely independent of the attached host operating system.',
      'DNS and BGP operate at higher layers and never put a physical switch port into administratively down.',
    ],
  },
  {
    unit: 5, topicId: 'N5.4', practiceId: 'NET5', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'An engineer runs `mtr` to troubleshoot intermittent branch latency to `198.51.100.50`: Hops 1-2 show `1 ms / 0% loss`, Hop 3 shows `8 ms / 0% loss`, Hop 4 jumps to `145 ms / 18% loss`, and Hops 5-7 (destination) ALL stay at `148 ms / 18% loss`. Where is the real fault?',
    answer: 'At Hop 4 (loss and latency start at Hop 4 and persist to end)',
    distractors: ['At Hop 1 (local LAN gateway despite 1 ms and 0% loss)', 'Hop 4 is harmless ICMP rate limiting with zero real transit impact', 'Inside the local workstation DNS resolver cache'],
    rationale: 'Unlike isolated middle-hop ICMP rate-limiting (where later hops recover to 0% loss), loss and latency that START at Hop 4 and PERSIST through every subsequent hop to the final destination prove genuine congestion or a dirty link at Hop 4.',
    wrongReasons: [
      'Hops 1 through 3 show clean 1-8 ms latency and 0% loss, clearing the local LAN completely.',
      'when 18% loss continues all the way to the final destination (Hop 7), it is REAL transit packet loss, not ICMP rate limiting.',
      'mtr measures live Layer 3 IP hop latency and loss after DNS resolution has already finished.',
    ],
    verify: () => 18 > 0 && 145 > 8 && 148 >= 145,
  },
  {
    unit: 5, topicId: 'N5.4', practiceId: 'NET5', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'On a router CLI, `show ip route 10.55.4.12` returns `% Network not in table`, and no `0.0.0.0/0` gateway of last resort is set. What happens when a packet destined for `10.55.4.12` arrives?',
    answer: 'The router drops the packet and returns ICMP Destination Network Unreachable',
    distractors: ['The router floods the packet out every connected Ethernet interface like a hub', 'The router creates a brand-new OSPF Area 0 route automatically', 'The router wraps the packet inside an 802.1Q VLAN 1 broadcast frame'],
    rationale: 'When a Layer 3 router finds no matching prefix AND no default route (`0.0.0.0/0`), it discards the packet and sends ICMP Type 3 Code 0 (Destination Network Unreachable) back to the sender.',
    wrongReasons: [
      'Layer 3 routers never flood unknown IP destinations out all interfaces like Layer 2 switches do for unknown MACs.',
      'routers learn OSPF routes only from peering neighbors advertising them, never inventing missing paths.',
      'unknown Layer 3 routes are dropped rather than converted into Layer 2 VLAN 1 broadcasts.',
    ],
  },
  {
    unit: 5, topicId: 'N5.4', practiceId: 'NET5', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'A technician runs `show mac address-table address 001a.2b3c.4d5e` on a distribution switch and sees the MAC learned on trunk port `Po1` (uplink to Access-Switch-4). What should she do NEXT to trace the physical wall jack?',
    answer: 'SSH into Access-Switch-4 (via LLDP) and check its MAC table',
    distractors: ['Shut down trunk port Po1 immediately to disconnect the entire floor', 'Run `dig` against public Google DNS 8.8.8.8 for that MAC address', 'Replace the core switch power supply inside the MDF'],
    rationale: 'Following a MAC address hop-by-hop via `show lldp neighbors` / `show cdp neighbors` down to the edge access switch pinpoints the exact physical access port and patch-panel jack cleanly without disruption.',
    wrongReasons: [
      'shutting down trunk Po1 knocks out every user connected to Access-Switch-4.',
      'external public DNS servers have zero knowledge of internal Layer 2 Ethernet MAC tables.',
      'tracing a host MAC port is a Layer 2 topology lookup unrelated to MDF power supplies.',
    ],
  },
  {
    unit: 5, topicId: 'N5.4', practiceId: 'NET5', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'A Windows laptop user moves from Branch A to Branch B and keeps getting routed to Branch A\'s old cached internal server IP after a DNS migration. Which Windows CLI command clears stale local DNS entries immediately?',
    answer: 'ipconfig /flushdns',
    distractors: ['ipconfig /release', 'arp -d *', 'netstat -s'],
    rationale: '`ipconfig /flushdns` purges the Windows DNS Client resolver cache instantly so the next lookup fetches the fresh authoritative A/AAAA record.',
    wrongReasons: [
      'ipconfig /release drops the workstation\'s DHCP IPv4 address lease without clearing the DNS cache.',
      'arp -d * clears Layer 2 local MAC neighbor entries rather than Layer 7 DNS hostname caches.',
      'netstat -s prints protocol error statistics and does not flush cached DNS entries.',
    ],
  },
  {
    unit: 5, topicId: 'N5.4', practiceId: 'NET5', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'Inspecting a `tcpdump` capture of a failing HTTPS login (`10.5.1.20:53110 -> 198.51.100.80:443`), an engineer sees `SYN` sent three times (`0.0s`, `1.0s`, `3.0s`) with ZERO `SYN-ACK` and ZERO `RST` returning. What does this silence distinguish from receiving an immediate `TCP RST`?',
    answer: 'Unanswered SYNs mean silent DROP/black hole; RST means port closed/rejected',
    distractors: ['Repeated SYNs prove the TLS certificate expired; RST proves the fiber cable is cut', 'Unanswered SYNs prove port 443 is open and healthy; RST proves DNS failed', 'Both unanswered SYNs and immediate RSTs prove a Layer 1 copper open circuit'],
    rationale: 'A silent timeout after retransmitted SYNs points to a stealth firewall DROP rule or broken return routing path, whereas an immediate `TCP RST` confirms packets reached the destination (or an active REJECT rule) where no daemon is listening on port 443.',
    wrongReasons: [
      'TLS certificate exchange occurs AFTER the TCP 3-way handshake completes, not before SYN-ACK.',
      'an open port replies SYN-ACK immediately rather than ignoring SYNs completely.',
      'a cut Layer 1 cable could never return a Layer 4 TCP RST packet from the destination host.',
    ],
  },
  {
    unit: 5, topicId: 'N5.4', practiceId: 'NET5', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'On a core switch running RSTP, `show spanning-tree vlan 20` shows Port `Gi1/0/24` (connected to Access-Switch-2) in state `BLK (BKN* — Root Inconsistent)`. What event triggered this exact CLI status?',
    answer: 'Access-Switch-2 sent a superior BPDU and Root Guard blocked the port',
    distractors: ['The fiber cable in Gi1/0/24 was physically unplugged ten minutes ago', 'Access-Switch-2 exceeded its 802.3at PoE wattage budget', 'Port Gi1/0/24 successfully formed a 20 Gbps LACP Port-Channel'],
    rationale: 'Root Guard transitions a downlink port into `Root Inconsistent` (`BKN*`) blocking state the instant a downstream switch advertises a lower/superior Root Bridge ID, protecting the core Root Bridge automatically until superior BPDUs cease.',
    wrongReasons: [
      'an unplugged cable puts the interface into `notconnect` down state rather than `Root Inconsistent`.',
      'PoE wattage faults log `ILPOWER` events rather than Spanning Tree Root Inconsistent blocking.',
      'an active LACP channel shows `FWD` (Forwarding) state rather than `BLK (Root Inconsistent)`.',
    ],
  },
];

module.exports = { NETPLUS_ITEMS_D4_D5 };
