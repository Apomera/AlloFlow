'use strict';

// Native Learning Library Chapters (5 chapters x 4 sections = 20 sections, 20 inline KCs)
// and 5 text-accessible architecture/troubleshooting diagrams for CompTIA A+ Core 1 & Core 2.

const { unitReferences } = require('./comptia_a_plus_blueprint.cjs');

const APLUS_CHAPTER_SPECS = [
  {
    unit: 1,
    summary: 'Covers laptop modular replacement, display panels, mobile connectivity, TCP/IP ports, twisted-pair and fiber cabling, IPv4/IPv6 addressing, DHCP/DNS, and SOHO wireless networking.',
    objective: 'Install and service mobile hardware components while configuring and verifying SOHO wired and wireless network connectivity.',
    sections: [
      {
        heading: '1.1 Laptop Hardware, Display Technologies & Mobile Accessories',
        keyTerms: ['SO-DIMM', 'M.2 NVMe', 'IPS LCD', 'OLED', 'Digitizer', 'USB-C Power Delivery'],
        content: 'Laptop repairs require compact, power-efficient modules such as SO-DIMM memory, M.2 NVMe solid-state drives, and keyed mini-PCIe or M.2 wireless cards with fragile coaxial antenna leads routed through the display hinge. Display panels differ sharply: IPS panels deliver wide viewing angles and accurate color, TN panels prioritize fast response times at lower cost, VA panels emphasize high contrast, and OLED panels illuminate each pixel individually without a separate backlight. Touchscreens layer a glass digitizer over the display panel, while docking stations and port replicators expand desktop peripherals over single-cable USB-C or Thunderbolt links.',
        examples: [
          'Dim laptop image visible only under a flashlight indicates a failed LED backlight strip or display power circuit rather than a dead GPU.',
          'USB-C Power Delivery (PD) negotiates up to 100W or 240W Extended Power Range while carrying DisplayPort Alt Mode video and data simultaneously.',
        ],
        nonExamples: [
          'Forcing a desktop 288-pin DIMM module into a laptop 260-pin SO-DIMM slot damages both the motherboard latch and memory notch.',
          'Replacing a cracked capacitive digitizer with a non-matching cable revision disables touch input even when the underlying LCD still renders video.',
        ],
        misconception: 'Assuming every blurry or dark laptop display requires replacing the system motherboard instead of testing an external monitor first.',
        dataRows: [
          ['IPS vs. TN vs. OLED', 'IPS = wide angles/color; TN = fast/budget; OLED = self-lit pixels', 'Assuming OLED panels contain a replaceable LED backlight strip'],
          ['M.2 Keying & Bus', 'NVMe uses PCIe lanes; SATA M.2 runs over AHCI/SATA controller', 'Installing a SATA-only M.2 drive in a PCIe-only NVMe slot'],
          ['External Monitor Test', 'Clean external HDMI output isolates fault to laptop LCD/cable/hinge', 'Ordering a replacement motherboard before testing external video'],
        ],
        retrieval: [
          'What quick diagnostic test separates an internal laptop display cable fault from a failing integrated GPU?',
          'Why do wireless antenna leads run up into the laptop screen bezel instead of staying beneath the keyboard deck?',
        ],
        transfer: 'On Core 1 laptop scenarios, isolate external versus internal display output before replacing parts, and verify M.2 NVMe versus SATA keying before ordering upgrades.',
        check: {
          prompt: 'A technician observes a very faint desktop image on a laptop LCD under bright room light, while an external HDMI monitor displays a crisp, bright picture. Which component has most likely failed?',
          choices: [
            'Internal LED backlight circuit',
            'The motherboard integrated graphics processor and shared system VRAM',
            'The primary NVMe solid-state drive hosting the Windows graphics driver',
            'The external AC power adapter supplying wall current to the battery charger',
          ],
          answerIndex: 0,
          rationale: 'Clean external HDMI output proves the GPU, driver, and system board work properly; a faint image visible under external light on the internal panel isolates the failure to the LCD backlight circuit.',
        },
      },
      {
        heading: '1.2 Mobile Connectivity, Syncing, MDM & Cellular/Bluetooth Pairing',
        keyTerms: ['eSIM', 'PRL', 'NFC', 'Bluetooth PAN', 'MDM Policy', 'USB Tethering'],
        content: 'Enterprise mobile devices combine cellular radios (4G LTE/5G with physical nano-SIM or programmable eSIM profiles), Wi-Fi, Bluetooth personal area networks, and short-range Near Field Communication (NFC) for tap-to-pay or badge authentication. Mobile Device Management (MDM) platforms enforce screen-lock PIN length, full-device encryption, geofencing, application allowlists, and remote wipe for lost hardware. Reliable synchronization connects calendars, mail (Exchange ActiveSync/IMAP), and contacts over encrypted HTTPS or USB connections while separating corporate containers from personal user data.',
        examples: [
          'Enabling airplane mode shuts off cellular, Wi-Fi, and Bluetooth transmitters simultaneously, after which Bluetooth or Wi-Fi can be selectively re-enabled.',
          'An MDM container policy wipes corporate email and documents remotely when an employee leaves without erasing personal photos on a BYOD smartphone.',
        ],
        nonExamples: [
          'Expecting NFC to transmit files across a conference room fails because NFC operates only within roughly 4 centimeters.',
          'Using an unsecured public charging kiosk without a USB data blocker exposes the device to juice-jacking data synchronization.',
        ],
        misconception: 'Confusing a cellular hotspot with Bluetooth pairing range or expecting an eSIM to require a physical tray removal tool.',
        dataRows: [
          ['NFC vs. Bluetooth', 'NFC = <= 4 cm tap pairing/payments; Bluetooth = ~10 m peripherals', 'Using NFC for continuous audio streaming across a room'],
          ['SIM vs. eSIM', 'eSIM provisions carrier credentials digitally via QR or MDM', 'Disassembling a phone chassis to swap an embedded eSIM chip'],
          ['MDM Selective Wipe', 'Erases corporate container while preserving personal BYOD files', 'Triggering a full factory reset when policy permits container-only removal'],
        ],
        retrieval: [
          'How does an eSIM simplify provisioning for a traveling field technician compared to a physical SIM card?',
          'Which wireless technology supports tap-to-pair setup and contactless payments within a few centimeters?',
        ],
        transfer: 'Match range and power constraints first: <= 4 cm signals NFC, ~10 m peripheral audio signals Bluetooth, and corporate enforcement/remote wipe signals MDM.',
        check: {
          prompt: 'A company issues BYOD smartphones and needs to remove corporate email and VPN profiles when a contractor departs without deleting personal photos. Which capability satisfies this requirement?',
          choices: [
            'MDM selective container wipe',
            'Full factory reset triggered through the recovery bootloader menu',
            'Manual removal of the physical cellular SIM tray and carrier account',
            'Disabling Bluetooth and Near Field Communication radios in Settings',
          ],
          answerIndex: 0,
          rationale: 'An MDM selective container wipe removes only managed corporate applications, mail, and VPN profiles while keeping personal photos and non-work data intact on a BYOD phone.',
        },
      },
      {
        heading: '1.3 TCP/IP Ports, Protocols, Cabling, Connectors & Fiber Standards',
        keyTerms: ['TCP vs. UDP', 'Cat 6A', 'T568A/T568B', 'Plenum Jacket', 'Single-Mode Fiber', 'LC/SC Connectors'],
        content: 'Core 1 technicians must memorize essential well-known TCP/UDP ports: FTP (20/21), SSH (22), Telnet (23), SMTP (25), DNS (53), DHCP (67/68), HTTP (80), POP3 (110), IMAP (143), SNMP (161/162), LDAP (389), HTTPS (443), SMB (445), Syslog (514), and RDP (3389). Structured copper cabling uses twisted pairs terminated in RJ-45 plugs with T568A or T568B pinouts (Cat 6 supports 10 Gbps up to 55 m; Cat 6A sustains 10 Gbps across the full 100 m run), and air-handling ceiling spaces require fire-resistant plenum (CMP) jackets. Single-mode fiber (yellow jacket, laser light) spans kilometers across campuses, whereas multimode fiber (aqua/orange, LED/VCSEL) links shorter building backbones.',
        examples: [
          'Replacing a PVC patch cable routed through an HVAC return plenum with a CMP-rated plenum cable prevents toxic smoke release during a building fire.',
          'Choosing single-mode fiber with LC connectors links two warehouse buildings 1.8 km apart where copper Ethernet fails beyond 100 meters.',
        ],
        nonExamples: [
          'Running unshielded Cat 5e parallel to fluorescent ballasts and elevator motors invites severe electromagnetic interference (EMI).',
          'Using Telnet (TCP 23) instead of SSH (TCP 22) sends switch administrative credentials in cleartext over the LAN.',
        ],
        misconception: 'Treating UDP as "broken" because it lacks a three-way handshake, even though DNS queries, DHCP leases, SNMP traps, and VoIP rely on UDP low latency.',
        dataRows: [
          ['Cat 6 vs. Cat 6A', 'Cat 6 = 10G to 55 m; Cat 6A = 10G to 100 m with tighter twist/shielding', 'Expecting standard Cat 5e to deliver 10 Gbps at 100 meters'],
          ['SMF vs. MMF Fiber', 'SMF (yellow) = narrow core, long distance; MMF (aqua) = short backbone', 'Terminating single-mode fiber directly onto an LED multimode transceiver'],
          ['Plenum (CMP) Cable', 'Low-smoke fire-retardant jacket mandatory in air-handling ceilings', 'Installing standard PVC riser cable above drop-ceiling HVAC returns'],
        ],
        retrieval: [
          'Which port numbers map to SSH, DNS, HTTPS, SMB, and RDP?',
          'Why is single-mode fiber chosen over Cat 6A copper for an 800-meter inter-building uplink?',
        ],
        transfer: 'Verify three constraints on every cabling question: maximum distance (100 m copper limit), EMI environment (STP/fiber), and fire code (plenum above air-return ceilings).',
        check: {
          prompt: 'An office needs a 10 Gbps Ethernet run spanning 85 meters across a ceiling used as an HVAC air-return space. Which cabling choice meets both throughput and fire-safety standards?',
          choices: [
            'Plenum-rated Cat 6A cable',
            'Standard PVC-jacketed Cat 5e unshielded twisted-pair patch cabling',
            'RG-6 coaxial cable terminated with threaded F-type brass connectors',
            'Riser-rated Cat 6 cable bundled directly beside high-voltage lighting ballasts',
          ],
          answerIndex: 0,
          rationale: 'Cat 6A sustains 10 Gbps over the full 100-meter Ethernet limit (beyond Cat 6 55-meter 10G reach), and a plenum-rated (CMP) jacket is required inside HVAC air-return spaces.',
        },
      },
      {
        heading: '1.4 IPv4/IPv6 Addressing, Subnetting, APIPA, DHCP/DNS & SOHO Wi-Fi',
        keyTerms: ['RFC 1918', 'APIPA 169.254.0.0/16', 'CIDR /24-/28', 'DHCP DORA', 'DNS A/AAAA/MX', 'Wi-Fi 6 (802.11ax)'],
        content: 'Private IPv4 networks use RFC 1918 blocks (10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16) translated to public addresses via NAT on a SOHO router. When a DHCP client fails to receive a lease, it self-assigns a link-local APIPA address in 169.254.0.0/16, permitting local-segment traffic only with no default gateway. Subnet masks partition network and host bits: a /24 subnet provides 2^8 - 2 = 254 usable hosts, /26 provides 62, and /28 provides 14. DNS maps hostnames to IPv4 (A), IPv6 (AAAA), mail servers (MX), and anti-spoofing policies (SPF/DKIM/DMARC), while Wi-Fi 6 (802.11ax) operates on 2.4 GHz and 5 GHz (with 6E adding 6 GHz) using OFDMA for dense client rooms.',
        examples: [
          'A workstation showing IP 169.254.42.19 with no default gateway points immediately to a DHCP server outage, exhausted scope, or VLAN trunk misconfiguration.',
          'Assigning non-overlapping 2.4 GHz channels 1, 6, and 11 across adjacent office access points eliminates co-channel interference.',
        ],
        nonExamples: [
          'Assigning the subnet broadcast address (e.g., 192.168.10.255/24) as a printer static IP breaks communication.',
          'Configuring overlapping 2.4 GHz channels 2, 4, and 8 causes adjacent-channel crosstalk worse than channel reuse.',
        ],
        misconception: 'Blaming DNS when a workstation cannot ping an external numeric IP address such as 8.8.8.8, even though numeric ping failure indicates routing or gateway loss rather than DNS.',
        dataRows: [
          ['APIPA (169.254.x.x)', 'Client could not reach DHCP server; local link only, no gateway', 'Replacing the ISP modem when a single LAN switch port blocks DHCP'],
          ['Ping IP OK, Name Fails', 'Routing and gateway work; fault is DNS server or hosts resolution', 'Rebuilding the default gateway route when only DNS lookup fails'],
          ['2.4 GHz Non-Overlapping', 'Channels 1, 6, and 11 prevent adjacent-channel signal overlap', 'Setting neighboring SOHO access points to channels 1, 3, and 5'],
        ],
        retrieval: [
          'How many usable host IPv4 addresses exist inside a /26 subnet versus a /28 subnet?',
          'If a user can reach 1.1.1.1 by IP address but cannot browse websites by domain name, which service is failing?',
        ],
        transfer: 'Use the three-step connectivity split: 169.254.x.x = DHCP failure; ping IP fails = gateway/link/VLAN fault; ping IP succeeds but name fails = DNS fault.',
        check: {
          prompt: 'A newly connected desktop displays IP address 169.254.88.14 with subnet mask 255.255.0.0 and no default gateway. What is the immediate cause of this address?',
          choices: [
            'APIPA assigned after DHCP failure',
            'RFC 1918 private NAT translation configured by the corporate firewall',
            'IPv6 stateless address autoconfiguration overriding the IPv4 adapter',
            'DNS reverse lookup cache poisoning inside the local workstation resolver',
          ],
          answerIndex: 0,
          rationale: 'Addresses in 169.254.0.0/16 are Automatic Private IP Addressing (APIPA) link-local assignments generated automatically when a client cannot obtain a lease from a DHCP server.',
        },
      },
    ],
  },
  {
    unit: 2,
    summary: 'Covers motherboards, CPUs, RAM channels, storage/RAID arrays, power supplies, cooling, printers, virtualization hypervisors, cloud models, and systematic hardware/network troubleshooting.',
    objective: 'Build, upgrade, virtualize, and troubleshoot desktop/server hardware, RAID arrays, power systems, and imaging devices.',
    sections: [
      {
        heading: '2.1 Motherboards, CPUs, RAM Bandwidth/Channels, Storage & RAID Arrays',
        keyTerms: ['ATX/Mini-ITX', 'UEFI Secure Boot', 'Dual-Channel DDR5', 'ECC RAM', 'RAID 0/1/5/6/10', 'NVMe PCIe'],
        content: 'System boards match form factor (ATX, Micro-ATX, Mini-ITX), CPU socket (LGA pins on board vs. PGA pins on chip), chipset, PCIe expansion lanes, and UEFI firmware with Secure Boot and TPM 2.0 support. Dual-channel memory pairs matched DIMMs in color-coded slots to double peak memory bandwidth (e.g., DDR4-3200 rises from 25,600 MB/s single-channel to 51,200 MB/s dual-channel), while servers use ECC memory to detect and correct single-bit flips. Redundant storage arrays balance speed, capacity, and fault tolerance: RAID 0 stripes for speed with zero redundancy (N disks), RAID 1 mirrors (50% capacity), RAID 5 stripes with single distributed parity (N-1 usable, survives 1 drive loss), RAID 6 uses dual parity (N-2 usable, survives 2 losses), and RAID 10 combines mirrored pairs striped together (50% usable, minimum 4 drives).',
        examples: [
          'Four 4 TB drives in RAID 5 provide (4 - 1) x 4 TB = 12 TB usable storage while surviving any single drive failure.',
          'Installing two identical 16 GB DDR5 DIMMs in slots A2 and B2 activates dual-channel mode rather than bottlenecking on single-channel slots A1 and A2.',
        ],
        nonExamples: [
          'Deploying RAID 0 on an accounting database server because it yields 100% capacity risks total data loss from a single drive failure.',
          'Trying to configure RAID 5 with only two hard drives fails because RAID 5 requires at least three disks.',
        ],
        misconception: 'Treating RAID as a replacement for offline backups, even though RAID immediately mirrors accidental deletions or ransomware encryption across all drives.',
        dataRows: [
          ['RAID 5 vs. RAID 6', 'RAID 5 = N-1 usable (1 failure); RAID 6 = N-2 usable (2 failures)', 'Building a RAID 5 array with only two physical drives'],
          ['RAID 10 Minimum', 'Requires >= 4 drives; 50% usable; fast rebuild and high IOPS', 'Expecting 75% usable capacity from a 4-drive RAID 10 array'],
          ['Decimal TB vs. Binary GiB', '1 TB = 10^12 B = 931.3 GiB reported by Windows OS', 'Returning a healthy 1 TB SSD because Disk Management displays 931 GiB'],
        ],
        retrieval: [
          'What is the usable storage capacity and drive-failure tolerance of five 4 TB drives configured in RAID 6?',
          'Why does a brand-new 1 TB drive display approximately 931 GB (GiB) inside Windows Disk Management?',
        ],
        transfer: 'Calculate RAID usable space with the exact formula (RAID 5 = N-1, RAID 6 = N-2, RAID 1/10 = N/2) and remember RAID gives uptime, never backup.',
        check: {
          prompt: 'A small server uses four identical 4 TB drives configured in RAID 5. What is the usable storage capacity and maximum simultaneous drive failure tolerance?',
          choices: [
            '12 TB net; single-disk loss',
            '16 TB usable with zero parity overhead and single-drive recovery',
            '8 TB usable with dual-parity tolerance surviving two simultaneous drive failures',
            '12 TB usable with dual-parity protection surviving two simultaneous drive losses',
          ],
          answerIndex: 0,
          rationale: 'RAID 5 reserves the equivalent of one disk for distributed parity: (4 - 1) x 4 TB = 12 TB usable storage, sustaining up to one failed drive without data loss.',
        },
      },
      {
        heading: '2.2 Power Supplies, 80 Plus Efficiency, Cooling, UPS & Printers',
        keyTerms: ['80 Plus Gold', '12V Rail', 'Thermal Paste', 'UPS Battery Backup', 'Fuser Assembly', 'EP 7-Step Process'],
        content: 'Desktop power supplies convert AC mains into regulated +3.3V, +5V, and +12V DC rails (with the 24-pin ATX main, 4/8-pin EPS CPU, and 6+2/12VHPWR GPU connectors). An 80 Plus Gold PSU running at 90% efficiency draws 450 / 0.90 = 500 W from the wall to deliver 450 W DC; technicians size PSUs with 20-30% headroom above peak component draw and pair critical systems with an Uninterruptible Power Supply (UPS). Effective thermal design applies a thin layer of thermal paste between the CPU integrated heat spreader and heatsink with balanced front-to-back case airflow. Laser printers follow the 7-step electrophotographic (EP) imaging cycle—Processing, Charging, Exposing, Developing, Transferring, Fusing, and Cleaning—so smudged toner that wipes off paper points directly to a failing fuser assembly.',
        examples: [
          'Toner smearing easily off freshly printed sheets indicates the fuser heater failed to reach bonding temperature.',
          'Connecting a high-wattage laser printer to a standard desktop UPS overloads the battery inverter during fuser warm-up spikes.',
        ],
        nonExamples: [
          'Reusing modular PSU cables from a different manufacturer risks reversed pinouts and instant motherboard/drive destruction.',
          'Plugging a workstation into a surge-only strip when graceful shutdown during blackouts is required leaves open files vulnerable to corruption.',
        ],
        misconception: 'Assuming an 850 W PSU constantly draws 850 W from the wall outlet, when a PSU only draws the actual DC load divided by its efficiency.',
        dataRows: [
          ['Laser EP Cycle', 'Process -> Charge -> Expose -> Develop -> Transfer -> Fuse -> Clean', 'Replacing the toner cartridge when toner rubs off unfused paper'],
          ['Thermal Printer', 'Heat-sensitive paper; no ink/toner; common for POS receipts/labels', 'Installing an ink ribbon in a direct thermal receipt printer'],
          ['PSU Modular Cables', 'Pinouts are vendor- and model-specific at the PSU side', 'Swapping modular SATA power cables between two different PSU brands'],
        ],
        retrieval: [
          'If a workstation draws 450 W DC from a 90% efficient PSU, how many watts does it pull from the wall outlet?',
          'Which laser printer component is at fault when printed text smears immediately upon touching the page?',
        ],
        transfer: 'Link print defects directly to the EP step: smearing = fuser, ghosting = cleaning blade/drum, vertical white line = scratched drum or clogged toner path, faded print = low toner.',
        check: {
          prompt: 'Users report that text printed by a departmental laser printer smudges easily whenever anyone touches the freshly printed paper. Which component should the technician inspect first?',
          choices: [
            'The fuser assembly',
            'The duplexer feed rollers guiding paper back through the rear tray',
            'The primary corona charge roller neutralizing residual drum voltage',
            'The Ethernet print-server network interface card inside the chassis',
          ],
          answerIndex: 0,
          rationale: 'The fuser assembly uses heat and pressure to melt powdered toner permanently into paper fibers; when it fails to reach operating temperature, loose toner smudges easily.',
        },
      },
      {
        heading: '2.3 Virtualization Hypervisors, Resource Allocation & Cloud Models',
        keyTerms: ['Type 1 Hypervisor', 'Type 2 Hypervisor', 'Intel VT-x / AMD-V', 'IaaS / PaaS / SaaS', 'Rapid Elasticity', 'VDI'],
        content: 'Virtualization partitions physical hardware into isolated virtual machines managed by a hypervisor. Type 1 (bare-metal) hypervisors run directly on server hardware for high performance and density, whereas Type 2 (hosted) hypervisors run atop a desktop OS for lab testing and developer sandboxes; both require hardware-assisted virtualization (Intel VT-x or AMD-V) enabled in UEFI/BIOS. Cloud computing delivers five core characteristics—on-demand self-service, broad network access, resource pooling, rapid elasticity, and measured service—across Infrastructure as a Service (IaaS virtual servers/networks), Platform as a Service (PaaS managed runtimes/databases), and Software as a Service (SaaS turnkey applications like webmail), alongside Virtual Desktop Infrastructure (VDI) for centralized thin-client workstations.',
        examples: [
          'Enabling Intel VT-x in UEFI resolves an error preventing 64-bit guest VMs from launching inside a developer Type 2 hypervisor.',
          'Auto-scaling additional web servers during holiday traffic peaks and releasing them afterward demonstrates rapid elasticity and measured service.',
        ],
        nonExamples: [
          'Assuming a SaaS email tenant requires the customer IT team to patch the underlying hypervisor OS blurs IaaS and SaaS boundaries.',
          'Allocating 14 GB of static RAM to a VM on a 16 GB host starves the host OS and triggers severe disk paging.',
        ],
        misconception: 'Believing a Type 2 hypervisor is always better for production data-center clustering than a bare-metal Type 1 hypervisor.',
        dataRows: [
          ['Type 1 vs. Type 2', 'Type 1 = bare-metal production; Type 2 = hosted OS lab/testing', 'Deploying a hosted desktop hypervisor for mission-critical multi-node clusters'],
          ['IaaS vs. PaaS vs. SaaS', 'IaaS = guest OS+apps; PaaS = apps+data; SaaS = config+data only', 'Expecting PaaS developers to manually replace failed server fans'],
          ['VT-x / AMD-V Disabled', 'Blocks 64-bit guest VM execution until enabled in UEFI/BIOS', 'Reinstalling the host OS instead of toggling UEFI virtualization extensions'],
        ],
        retrieval: [
          'What distinguishes a Type 1 bare-metal hypervisor from a Type 2 hosted hypervisor?',
          'Which cloud characteristic explains paying strictly for compute minutes consumed during a burst workload?',
        ],
        transfer: 'Verify host hardware prerequisites (UEFI VT-x/AMD-V, RAM/vCPU headroom, NIC bridging) on VM issues, and separate IaaS/PaaS/SaaS by who patches the OS.',
        check: {
          prompt: 'A technician installs a hosted hypervisor on a Windows workstation, but every 64-bit guest VM refuses to start with a hardware virtualization error. What should the technician check first?',
          choices: [
            'UEFI VT-x or AMD-V setting',
            'Whether the guest virtual hard disk uses fixed rather than dynamic growth',
            'Replacing the workstation SATA optical drive with an NVMe storage controller',
            'Switching the virtual network adapter from bridged mode to host-only mode',
          ],
          answerIndex: 0,
          rationale: 'Running 64-bit guest virtual machines requires hardware virtualization extensions (Intel VT-x or AMD-V) to be enabled inside the host motherboard UEFI/BIOS firmware.',
        },
      },
      {
        heading: '2.4 Six-Step Methodology & Hardware, Storage, Display & Network Troubleshooting',
        keyTerms: ['Six-Step Methodology', 'POST Beep Codes', 'S.M.A.R.T. Warnings', 'Loopback 127.0.0.1', 'Cable Tester', 'Toner Probe'],
        content: 'CompTIA standardizes six troubleshooting steps: (1) Identify the problem (gather info, question users, identify changes, back up data before changes), (2) Establish a theory of probable cause (question the obvious), (3) Test the theory to determine the cause (if disproved, establish a new theory or escalate), (4) Establish a plan of action and implement the solution, (5) Verify full system functionality and implement preventive measures, and (6) Document findings, actions, and outcomes. Hardware clues guide rapid isolation: continuous POST beeps with no video point to unseated RAM or GPU, clicking HDDs and S.M.A.R.T. reallocated-sector alerts signal imminent drive failure requiring immediate backup, swollen motherboard capacitors cause random reboots, and a cable tester or toner probe isolates open/split pairs and unlabeled patch-panel drops.',
        examples: [
          'Backing up critical user spreadsheets immediately after spotting a S.M.A.R.T. predictive failure warning preserves data before running intrusive diagnostics.',
          'Pinging 127.0.0.1 verifies the local TCP/IP stack before testing the default gateway and external DNS servers.',
        ],
        nonExamples: [
          'Documenting findings and closing the ticket before verifying full functionality with the end user skips Step 5.',
          'Swapping three components simultaneously without testing between changes prevents knowing which part caused the failure.',
        ],
        misconception: 'Jumping directly to replacing expensive hardware before verifying simple power, cabling, or recent change history in Steps 1 and 2.',
        dataRows: [
          ['Step 1 Backup Rule', 'Always verify or create a backup before risky hardware/OS changes', 'Running destructive disk repairs before backing up readable user data'],
          ['S.M.A.R.T. / Clicking HDD', 'Imminent mechanical failure; back up data and replace drive', 'Defragmenting a clicking hard drive, accelerating head crash'],
          ['Cable Tester vs. Crimper', 'Tester detects opens/shorts/split pairs; toner traces unlabeled drops', 'Replacing a switch before testing an intermittent patch cable'],
        ],
        retrieval: [
          'What must a technician do immediately after testing a theory and discovering it was NOT the root cause?',
          'Why should a technician never run disk defragmentation on an SSD or a mechanically clicking hard drive?',
        ],
        transfer: 'Memorize the exact 6-step order: Identify -> Theory -> Test -> Plan/Implement -> Verify/Prevent -> Document; always protect data first.',
        check: {
          prompt: 'After replacing a failing power supply and observing the workstation boot normally, which step of the CompTIA troubleshooting methodology comes immediately next?',
          choices: [
            'Verify full system functionality',
            'Establish a second theory of probable cause for the original power rail',
            'Close the help-desk ticket immediately before speaking with the user',
            'Question the user to identify whether any software updates were installed',
          ],
          answerIndex: 0,
          rationale: 'Immediately after implementing the solution in Step 4, Step 5 requires verifying full system functionality and implementing preventive measures before documenting findings in Step 6.',
        },
      },
    ],
  },
  {
    unit: 3,
    summary: 'Covers Windows editions, partitioning, file systems, CLI/PowerShell/administrative tools, Active Directory and Group Policy, macOS administration, and Linux CLI/permissions.',
    objective: 'Install, configure, administer, and maintain Windows, macOS, and Linux client operating systems using GUI and CLI tools.',
    sections: [
      {
        heading: '3.1 Windows Editions, Installation, Upgrades, GPT/MBR & File Systems',
        keyTerms: ['Windows Pro vs. Home', 'GPT vs. MBR', 'NTFS Permissions', 'exFAT', 'In-Place Upgrade', 'BitLocker'],
        content: 'Windows editions control enterprise manageability: Windows Home lacks Active Directory domain join, BitLocker full-disk encryption, Group Policy Editor, and Remote Desktop host support, all of which require Windows Pro or Enterprise. Modern UEFI systems boot from GUID Partition Table (GPT) disks supporting drives over 2 TB and up to 128 primary partitions, replacing legacy Master Boot Record (MBR, limited to 2 TB and 4 primary partitions). NTFS supports file-level ACL permissions, compression, EFS encryption, and journaling; FAT32 caps single files at 4 GB; and exFAT removes the 4 GB cap for cross-platform USB flash drives shared between Windows and macOS.',
        examples: [
          'Formatting a 64 GB USB drive as exFAT allows transferring a 9 GB ISO image seamlessly between a Windows PC and a macOS laptop.',
          'Upgrading a workstation from Windows 11 Home to Windows 11 Pro enables Active Directory domain join and BitLocker encryption.',
        ],
        nonExamples: [
          'Copying a 6.5 GB backup archive onto a FAT32-formatted flash drive fails because FAT32 enforces a 4 GB maximum file size.',
          'Attempting an in-place architecture upgrade from 32-bit Windows to 64-bit Windows fails because cross-architecture migration requires a clean install.',
        ],
        misconception: 'Assuming a single Windows Home workstation can join an on-premises Active Directory domain simply by typing domain credentials.',
        dataRows: [
          ['MBR vs. GPT', 'MBR <= 2 TB, 4 primary partitions; GPT > 2 TB, 128 partitions, UEFI', 'Initializing a 4 TB internal drive as MBR, leaving half unusable'],
          ['NTFS vs. FAT32 vs. exFAT', 'NTFS = ACLs/EFS; FAT32 <= 4 GB/file; exFAT = large cross-OS USB', 'Formatting a USB drive as FAT32 for 8 GB video transfers'],
          ['Home vs. Pro Edition', 'Pro adds Domain Join, BitLocker, RDP Host, and Local Group Policy', 'Attempting to join Windows Home directly to on-premises Active Directory'],
        ],
        retrieval: [
          'Why does a 4 TB internal hard drive initialized with MBR only show 2 TB of usable partition space?',
          'Which file system lets a technician transfer an 8 GB archive between Windows and macOS without third-party drivers?',
        ],
        transfer: 'Check three installation gates immediately: 32-bit to 64-bit requires a clean install; > 2 TB requires GPT/UEFI; domain join/BitLocker/RDP Host require Pro or Enterprise.',
        check: {
          prompt: 'A user tries to copy a 7 GB disk image onto a newly formatted 64 GB USB drive used on both Windows and macOS, but the transfer fails with a file-too-large error. Which file system fixes this?',
          choices: [
            'Reformat the flash drive to exFAT',
            'Reformat the flash drive to FAT32 with smaller allocation unit clusters',
            'Convert the USB drive partition table from GPT back to legacy MBR',
            'Enable NTFS Encrypting File System compression on the existing volume',
          ],
          answerIndex: 0,
          rationale: 'FAT32 rejects individual files larger than 4 GB; reformatting the removable drive as exFAT removes the 4 GB file limit while maintaining native read/write compatibility on Windows and macOS.',
        },
      },
      {
        heading: '3.2 Windows CLI Utilities, PowerShell, Administrative Tools & Control Panel',
        keyTerms: ['ipconfig /flushdns', 'sfc /scannow', 'DISM', 'chkdsk /f /r', 'robocopy', 'Event Viewer'],
        content: 'Core 2 expects fluency across Windows administrative utilities. Network CLI tools include ipconfig (/all, /release, /renew, /flushdns), ping, tracert, nslookup, netstat (-ano to tie open sockets to PIDs), and net use (mapping shared drives). System repair relies on sfc /scannow to verify protected OS files, DISM /Online /Cleanup-Image /RestoreHealth to repair the component store, chkdsk /f /r to fix file-system errors and recover bad sectors, and robocopy for resilient scripted directory mirroring. GUI consoles in Windows Tools include Event Viewer (Application/Security/System logs), Task Manager (Startup/Processes/Performance), Services (services.msc), Disk Management (diskmgmt.msc), and Device Manager (devmgmt.msc).',
        examples: [
          'Running netstat -ano followed by checking the PID in Task Manager identifies which local executable opened an unexpected outbound port.',
          'Running gpupdate /force applies newly modified Group Policy settings immediately without waiting for the background refresh interval.',
        ],
        nonExamples: [
          'Using ipconfig /renew when stale cached DNS entries point to an old web server IP fails unless ipconfig /flushdns clears the resolver cache.',
          'Running format C: to fix a corrupt system DLL destroys all user data instead of repairing protected files with sfc /scannow.',
        ],
        misconception: 'Assuming sfc /scannow repairs corrupted Windows servicing images by itself when DISM /RestoreHealth must first repair the underlying component store.',
        dataRows: [
          ['sfc /scannow vs. DISM', 'SFC repairs protected OS files; DISM repairs the Windows image store', 'Skipping DISM when SFC reports unrepairable corrupt component files'],
          ['ipconfig /flushdns', 'Clears stale local DNS cache after a server IP migration', 'Releasing the DHCP lease when only cached DNS records are outdated'],
          ['netstat -ano', 'Lists active TCP/UDP connections alongside owning Process IDs', 'Using tracert to find which local Windows process opened port 4444'],
        ],
        retrieval: [
          'Which command lists all active network connections along with the numeric Process ID owning each socket?',
          'When sfc /scannow reports it cannot repair corrupted files, which command repairs the underlying component store?',
        ],
        transfer: 'Pair every Windows symptom to its exact native tool: file corruption -> SFC/DISM, disk sectors -> chkdsk, stale name -> ipconfig /flushdns, open socket owner -> netstat -ano.',
        check: {
          prompt: 'After a company migrates its intranet website to a new IP address, one Windows workstation still tries to reach the old IP while other PCs connect normally. Which command resolves this?',
          choices: [
            'ipconfig /flushdns',
            'chkdsk C: /f /r from an elevated administrative prompt',
            'sfc /scannow followed by a full disk defragmentation pass',
            'diskpart clean to rebuild the workstation volume table',
          ],
          answerIndex: 0,
          rationale: 'Running ipconfig /flushdns purges stale cached hostname-to-IP records from the local Windows DNS client resolver so it queries the DNS server for the new address.',
        },
      },
      {
        heading: '3.3 Windows Networking, Active Directory Join, Group Policy & Maintenance',
        keyTerms: ['Active Directory Domain', 'Workgroup vs. Domain', 'gpupdate /force', 'gpresult /r', 'NTFS vs. Share Permissions', 'System Restore'],
        content: 'Windows workgroups manage user accounts locally on each PC (practical only for tiny SOHO offices), whereas Active Directory domains centralize authentication, computer accounts, organizational units (OUs), and Group Policy Objects (GPOs). When combining network Share permissions with underlying NTFS permissions on a Windows file server, effective network access equals the MOST RESTRICTIVE intersection of the two (for example, Share Read + NTFS Full Control results in Read-only access over the network). Technicians verify applied policies with gpresult /r, refresh them with gpupdate /force, configure Windows Update active hours, and create System Restore points before major driver changes.',
        examples: [
          'A user with Share Change permission and NTFS Read permission over the network receives effective Read access because the stricter set wins.',
          'Running gpresult /r confirms which user and computer GPOs actually applied after moving a laptop into a new Active Directory OU.',
        ],
        nonExamples: [
          'Granting NTFS Modify while leaving the SMB Share set to Read-Only still prevents remote users from saving files to the share.',
          'Expecting Windows System Restore to recover deleted personal Excel spreadsheets fails because Restore targets system files, drivers, and registry keys.',
        ],
        misconception: 'Assuming the more permissive permission wins when combining SMB Share permissions with NTFS permissions.',
        dataRows: [
          ['Share + NTFS Rule', 'Effective remote access = MOST RESTRICTIVE of Share and NTFS', 'Assuming NTFS Full Control overrides a Read-Only SMB Share'],
          ['gpupdate /force vs. gpresult', 'gpupdate applies policies now; gpresult reports applied GPOs', 'Running gpupdate to inspect which GPO blocked a user setting'],
          ['Local vs. Domain Login', 'Local login ignores SMB Share permissions (NTFS only applies)', 'Troubleshooting SMB Share permissions for a user logged on locally'],
        ],
        retrieval: [
          'If a shared folder grants Everyone = Read at the Share level and Accounting = Modify at the NTFS level, what is an Accounting user\'s effective network permission?',
          'Which command displays the Resultant Set of Policy (RSoP) currently applied to a Windows user and computer?',
        ],
        transfer: 'Remember the Windows permission triangle: inside NTFS alone, multiple group allows are cumulative (except explicit Deny); across Share + NTFS over the network, the most restrictive wins.',
        check: {
          prompt: 'A Windows file share grants the Sales group Full Control under Share permissions and Read under NTFS permissions. What is a Sales member\'s effective access when connecting over the network?',
          choices: [
            'Read-only access',
            'Full Control because SMB Share permissions override local NTFS entries',
            'Modify access averaged between Share Full Control and NTFS Read',
            'No access because mismatched Share and NTFS levels block SMB sessions',
          ],
          answerIndex: 0,
          rationale: 'When accessing a shared folder over the network, Windows evaluates Share and NTFS permissions independently and applies the most restrictive combination—here, Read-only.',
        },
      },
      {
        heading: '3.4 macOS Features & Linux CLI Administration, Permissions & Packages',
        keyTerms: ['Time Machine', 'Spotlight & Finder', 'chmod Octal', 'chown', 'grep / ps / kill', 'apt / dnf'],
        content: 'Core 2 compares macOS and Linux administrative workflows alongside Windows. macOS uses Time Machine for incremental backups, Keychain for credential storage, Disk Utility for APFS volume repair, Force Quit (Command+Option+Esc) for frozen apps, and Spotlight for indexed search. Linux CLI administration centers on navigation and files (ls -la, cd, pwd, cp, mv, rm, find, cat, grep), process and service control (ps, top, kill, systemctl), privilege elevation (sudo), networking (ip a, ss, dig), package managers (apt on Debian/Ubuntu, dnf/rpm on RHEL/Fedora), and POSIX permissions where read=4, write=2, execute=1 across Owner/Group/Other (e.g., chmod 750 grants rwx to owner, r-x to group, and no access to others).',
        examples: [
          'Running chmod 640 config.ini sets owner read/write (6), group read-only (4), and blocks all access for others (0).',
          'Using sudo apt update && sudo apt upgrade refreshes package indexes and installs security patches on an Ubuntu workstation.',
        ],
        nonExamples: [
          'Running chmod 777 on a sensitive SSH private key file grants world read/write/execute and causes SSH to reject the insecure key.',
          'Attempting to install .deb packages with dnf on Ubuntu instead of apt fails due to distribution family mismatch.',
        ],
        misconception: 'Confusing chmod (which changes read/write/execute permission bits) with chown (which changes file owner and group ownership).',
        dataRows: [
          ['chmod vs. chown', 'chmod alters rwx mode bits; chown alters file owner/group', 'Running chmod when a web service needs file ownership reassigned'],
          ['Octal Permission Math', 'r = 4, w = 2, x = 1 (7 = rwx, 6 = rw-, 5 = r-x, 4 = r--)', 'Using chmod 555 when the file owner still needs write access'],
          ['macOS Time Machine', 'Automated incremental backups to external or network APFS/SMB targets', 'Relying on Spotlight indexing as a disaster-recovery backup system'],
        ],
        retrieval: [
          'What numeric chmod value assigns read/write/execute to the owner, read/execute to the group, and no permissions to others?',
          'Which Linux utility searches inside text log files for lines matching a specific keyword or error pattern?',
        ],
        transfer: 'Compute Linux octal permissions cleanly from r=4, w=2, x=1 per triad (Owner, Group, Other), and map apt -> Debian/Ubuntu vs. dnf -> RHEL/Fedora.',
        check: {
          prompt: 'A Linux administrator needs to grant a script\'s owner read, write, and execute permissions, grant the assigned group read and execute permissions, and deny all access to others. Which command accomplishes this?',
          choices: [
            'chmod 750 deploy.sh',
            'chown 750 deploy.sh to assign numeric user and group identifiers',
            'chmod 644 deploy.sh to allow execution across all workstation accounts',
            'grep -r 750 deploy.sh from an unprivileged shell prompt',
          ],
          answerIndex: 0,
          rationale: 'In POSIX octal notation, r=4, w=2, and x=1: Owner rwx = 7, Group r-x = 5, and Other --- = 0, making chmod 750 deploy.sh the exact permission command.',
        },
      },
    ],
  },
  {
    unit: 4,
    summary: 'Covers physical workstation controls, OS hardening, SOHO router and WPA3/WPA2 wireless security, malware and social engineering defense, seven-step malware removal, and media sanitization.',
    objective: 'Harden endpoints and SOHO networks against physical, wireless, social-engineering, and malware threats using structured remediation.',
    sections: [
      {
        heading: '4.1 Physical Security Controls, Workstation Hardening & OS Policies',
        keyTerms: ['Access Control Vestibule', 'Cable Lock', 'Privacy Screen', 'Least Privilege', 'BitLocker / FileVault', 'BIOS/UEFI Password'],
        content: 'Endpoint security begins with physical controls: badge readers, access control vestibules preventing tailgating, locking server racks, laptop cable locks, privacy screen filters against shoulder surfing, and hardware security tokens. At the OS layer, technicians enforce the Principle of Least Privilege (standard accounts for daily work, separate admin credentials for elevation via UAC), set BIOS/UEFI supervisor passwords while disabling unauthorized USB boot order, enable BitLocker (Windows) or FileVault (macOS) full-disk encryption with TPM backing, configure automatic idle screen locks, and remove unnecessary startup services and guest accounts.',
        examples: [
          'Installing a privacy filter on a clinic reception monitor prevents waiting-room visitors from viewing patient records via shoulder surfing.',
          'Setting a UEFI password and disabling external USB booting blocks an attacker with brief physical access from booting a live password-reset utility.',
        ],
        nonExamples: [
          'Assigning local Administrator rights to every standard office account lets drive-by malware modify system binaries effortlessly.',
          'Leaving full-disk encryption disabled on traveling sales laptops exposes customer files if a drive is removed from a stolen machine.',
        ],
        misconception: 'Believing a Windows login password alone protects data on a stolen laptop without full-disk encryption like BitLocker or FileVault.',
        dataRows: [
          ['BitLocker / FileVault', 'Encrypts entire volume so removing the SSD yields unreadable ciphertext', 'Relying solely on a Windows account password for stolen-laptop data safety'],
          ['Access Control Vestibule', 'Interlocking two-door entry preventing tailgating/piggybacking', 'Relying on a lobby sign-in sheet to stop unauthorized tailgating'],
          ['Least Privilege + UAC', 'Daily tasks run as standard user; elevation prompts only when needed', 'Disabling UAC and running daily web browsing as local Administrator'],
        ],
        retrieval: [
          'Why does removing an unencrypted SSD from a password-protected laptop still expose all user documents?',
          'Which physical control prevents an unauthorized visitor from following a badged employee through a secure server-room door?',
        ],
        transfer: 'Layer physical security (vestibule, locks, privacy filter) with firmware (UEFI password, Secure Boot) and OS encryption (BitLocker/FileVault) for complete workstation defense.',
        check: {
          prompt: 'A field technician\'s laptop is stolen from a hotel lobby. Which preexisting safeguard ensures the thief cannot read sensitive client spreadsheets even after removing the NVMe drive and mounting it in another PC?',
          choices: [
            'Full-disk encryption via BitLocker',
            'A complex local Windows sign-in password with account lockout thresholds',
            'Disabling hidden file extensions inside Windows File Explorer settings',
            'Applying a polarized privacy screen filter over the laptop display bezel',
          ],
          answerIndex: 0,
          rationale: 'Full-disk encryption (BitLocker/FileVault) encrypts stored sectors on the NVMe drive so mounting the hardware in another computer yields unreadable ciphertext without the recovery key.',
        },
      },
      {
        heading: '4.2 SOHO Wireless Encryption (WPA3/WPA2), Router Hardening & Firewalls',
        keyTerms: ['WPA3-SAE', 'WPA2-AES (CCMP)', 'WPS Disabled', 'Default Credentials', 'UPnP Disabled', 'Port Forwarding'],
        content: 'Securing a Small Office/Home Office (SOHO) router starts by changing the default administrator username/password, disabling remote WAN management, updating firmware, disabling Wi-Fi Protected Setup (WPS — vulnerable to PIN brute-forcing) and Universal Plug and Play (UPnP — opens ports silently), and selecting WPA3-Personal (Simultaneous Authentication of Equals) or WPA2-AES (CCMP) while rejecting deprecated WEP and TKIP. Guest networks isolate visitor devices from internal printers and file shares; static port forwarding exposes only a single explicit internal service port when required, and host/router firewalls filter unwanted inbound traffic by default.',
        examples: [
          'Disabling WPS closes an offline 8-digit PIN brute-force path that bypasses an otherwise strong wireless passphrase.',
          'Enabling a separate Guest SSID with client isolation lets visiting vendors reach the internet without seeing office NAS devices.',
        ],
        nonExamples: [
          'Hiding the SSID broadcast as the sole security measure fails because wireless analyzers capture the SSID from client probe frames.',
          'Enabling DMZ hosting for a workstation to fix one application exposes all 65,535 ports instead of forwarding only the single required port.',
        ],
        misconception: 'Treating MAC address filtering or SSID hiding as strong cryptographic security rather than weak administrative obscurity easily bypassed by spoofing.',
        dataRows: [
          ['WPA3 / WPA2-AES', 'Strong modern encryption; replaces broken WEP and WPA-TKIP', 'Selecting WEP or TKIP for compatibility on modern office laptops'],
          ['Disable WPS & UPnP', 'Blocks PIN brute-force attacks and automatic malware port openings', 'Leaving WPS push-button/PIN active alongside a 20-character passphrase'],
          ['Guest Network Isolation', 'Separates visitor internet access from internal office LAN hosts', 'Placing visiting contractors directly onto the main accounting VLAN'],
        ],
        retrieval: [
          'Why should both WPS and UPnP be disabled on a newly deployed SOHO wireless router?',
          'Which wireless encryption standard offers the strongest protection for modern SOHO Wi-Fi networks?',
        ],
        transfer: 'On SOHO hardening questions, always prioritize cryptographic strength (WPA3/WPA2-AES) and attack-surface reduction (change default login, disable WPS/UPnP/WAN admin, isolate guests).',
        check: {
          prompt: 'A technician configures a new SOHO wireless router for a dental office. Which combination provides the strongest baseline security against unauthorized LAN access?',
          choices: [
            'WPA3-AES, new admin login, WPS off',
            'Hidden SSID broadcast paired with WEP encryption and MAC address filtering',
            'WPA-TKIP encryption with UPnP enabled and remote WAN administration open',
            'Placing the office accounting server inside the router DMZ with default login',
          ],
          answerIndex: 0,
          rationale: 'Changing default credentials, enforcing modern WPA3-AES encryption, and disabling WPS eliminates default-login takeover, weak ciphers, and PIN brute-force bypasses.',
        },
      },
      {
        heading: '4.3 Malware Categories, Social Engineering Red Flags & Mobile Security',
        keyTerms: ['Ransomware', 'Trojan Horse', 'Rootkit', 'Keylogger', 'Phishing / Vishing / Smishing', 'Sideloading Risks'],
        content: 'Support technicians must distinguish malware behaviors quickly: ransomware encrypts user files and demands payment, Trojans disguise malicious payloads inside legitimate-looking utilities, worms self-propagate across networks without user clicks, rootkits hide deeply in kernel/boot layers to evade detection, spyware/keyloggers harvest credentials silently, and fileless malware lives strictly in RAM via abused PowerShell/WMI scripts. Social engineering exploits human trust through phishing (email), spear phishing (targeted), vishing (voice calls), smishing (SMS texts), impersonation, and shoulder surfing. Mobile security mitigates risks by blocking untrusted app sideloading, rejecting jailbroken/rooted corporate devices, requiring biometric/PIN locks, and applying OS patches promptly.',
        examples: [
          'An invoice macro spreadsheet that encrypts shared network folders and drops a ransom note demonstrates ransomware rather than adware.',
          'An urgent SMS claiming a payroll deposit failed and linking to a lookalike login page is smishing.',
        ],
        nonExamples: [
          'Calling a self-replicating network payload that spreads across unpatched SMB ports without user clicks a "Trojan" misidentifies a worm.',
          'Allowing users to sideload APK files from unofficial web forums bypasses official app-store malware vetting.',
        ],
        misconception: 'Assuming a quick antivirus scan automatically removes a kernel-mode rootkit without offline boot scanning or clean OS reinstallation.',
        dataRows: [
          ['Worm vs. Trojan', 'Worm self-propagates over networks; Trojan tricks users into running it', 'Assuming a worm requires a user to click an attachment on every host'],
          ['Phishing / Vishing / Smishing', 'Email vs. phone call vs. SMS text social-engineering lures', 'Labeling a fraudulent phone call from fake IT support as smishing'],
          ['Sideloading / Rooting', 'Bypasses mobile app-store verification and OS sandbox boundaries', 'Allowing rooted personal phones to access corporate email unchecked'],
        ],
        retrieval: [
          'What separates a worm from a Trojan horse in how each spreads across an office network?',
          'Why do corporate MDM policies routinely block rooted Android or jailbroken iOS devices?',
        ],
        transfer: 'Identify delivery vector first (email=phishing, voice=vishing, SMS=smishing) and payload behavior second (encrypts=ransomware, hides in kernel=rootkit, self-spreads=worm).',
        check: {
          prompt: 'Several employees receive text messages claiming their corporate courier package is held and requesting their Microsoft 365 password on a shortened link. Which attack is this?',
          choices: [
            'Smishing social engineering',
            'A kernel-mode boot sector rootkit infecting the cellular baseband',
            'A network worm propagating automatically across local Ethernet switches',
            'Hardware keylogger interception plugged into the office USB keyboard',
          ],
          answerIndex: 0,
          rationale: 'Smishing (SMS phishing) uses fraudulent text messages with urgent lures and deceptive links to trick victims into surrendering credentials.',
        },
      },
      {
        heading: '4.4 Seven-Step Malware Removal, Media Sanitization & Browser Hygiene',
        keyTerms: ['Quarantine System', 'Disable System Restore', 'Safe Mode Remediation', 'Re-enable System Restore', 'Degaussing / Shredding', 'Extension Audit'],
        content: 'CompTIA defines an exact 7-step malware removal sequence: (1) Investigate and verify malware symptoms, (2) Quarantine infected systems (disconnect Ethernet/Wi-Fi immediately), (3) Disable System Restore in Windows so infected shadow copies do not reinfect the OS, (4) Remediate infected systems (update anti-malware definitions, scan in Safe Mode or pre-installation environment), (5) Schedule regular scans and run OS/application updates, (6) Enable System Restore and create a clean restore point, and (7) Educate the end user. For retired storage media (NIST SP 800-88), standard formatting leaves recoverable sectors: HDDs require cryptographic erasure, full overwrite wiping, degaussing, or physical shredding, while SSDs cannot be degaussed and require manufacturer Secure Erase, cryptographic erase, or physical shredding.',
        examples: [
          'Disconnecting an infected workstation from the office switch immediately in Step 2 stops ransomware from encrypting mapped file shares.',
          'Purging a decommissioned NVMe SSD via ATA/NVMe Secure Erase or physical shredding works, whereas passing an SSD through a magnetic degausser does nothing.',
        ],
        nonExamples: [
          'Leaving Windows System Restore enabled during malware cleanup allows persistent malware stored in shadow snapshots to restore itself after reboot.',
          'Running a quick Windows format before donating a retired hard drive leaves deleted payroll records recoverable with basic forensic tools.',
        ],
        misconception: 'Attempting to sanitize an SSD by degaussing it, even though flash memory stores electrical charges in floating-gate transistors rather than magnetic platters.',
        dataRows: [
          ['Step 2: Quarantine First', 'Unplug Ethernet / disable Wi-Fi before scanning to halt lateral spread', 'Running an online scan while ransomware actively encrypts SMB shares'],
          ['Steps 3 & 6: System Restore', 'Disable before remediation; re-enable & create clean point afterward', 'Leaving System Restore permanently off after cleanup finishes'],
          ['HDD vs. SSD Sanitization', 'HDD = wipe/degausser/shred; SSD = Secure Erase/crypto-erase/shred', 'Using a magnetic degausser to sanitize a retired solid-state drive'],
        ],
        retrieval: [
          'Why must a technician disable Windows System Restore before scanning and remediating an infected PC, then re-enable it afterward?',
          'Why does a magnetic degausser fail to sanitize a solid-state drive (SSD)?',
        ],
        transfer: 'Memorize the 7 malware steps in strict sequence: Investigate -> Quarantine -> Disable Restore -> Remediate (Safe Mode/Updated defs) -> Schedule/Update -> Enable Restore -> Educate.',
        check: {
          prompt: 'A technician confirms a Windows laptop is actively communicating with a malware command server. After verifying symptoms, what is the immediate next step in the CompTIA malware removal process?',
          choices: [
            'Quarantine the laptop off the network',
            'Educate the employee on phishing recognition before unplugging Ethernet',
            'Enable Windows System Restore and create a fresh snapshot immediately',
            'Pass the laptop NVMe solid-state drive through a magnetic degausser',
          ],
          answerIndex: 0,
          rationale: 'Step 2 of the CompTIA 7-step malware removal process is quarantining the infected system immediately—disconnecting Wi-Fi and Ethernet—to prevent lateral spread or data exfiltration.',
        },
      },
    ],
  },
  {
    unit: 5,
    summary: 'Covers Windows OS/boot/app troubleshooting, mobile OS diagnostics, IT documentation, change management, backup strategies, ESD/safety protocols, remote access, scripting, and technician professionalism.',
    objective: 'Resolve OS and mobile software faults systematically while applying safe change control, documentation, scripting, and professional communication.',
    sections: [
      {
        heading: '5.1 Windows Boot/BSOD/App Crashes, Slow Performance & Service Recovery',
        keyTerms: ['BSOD Stop Code', 'Safe Mode', 'WinRE Startup Repair', 'bootrec /fixboot', 'Driver Rollback', 'Task Manager Startup'],
        content: 'Windows software failures follow clear diagnostic signatures. Blue Screen of Death (BSOD) crashes right after a new hardware or driver installation call for booting into Safe Mode, inspecting Event Viewer and stop codes, and using Device Manager Driver Rollback. Boot failures ("Bootmgr is missing" or BCD corruption) are repaired via Windows Recovery Environment (WinRE) Startup Repair or bcdboot/bootrec utilities. Sluggish workstations with 100% disk or memory usage are triaged in Task Manager and Resource Monitor by trimming excessive startup applications, verifying free SSD space, scanning for malware, and restarting hung background services in services.msc.',
        examples: [
          'Rolling back a newly installed GPU driver in Safe Mode resolves recurring VIDEO_TDR_FAILURE BSOD crashes.',
          'Disabling 15 non-essential startup apps in Task Manager cuts Windows sign-in time from three minutes to twenty seconds.',
        ],
        nonExamples: [
          'Performing a clean OS wipe as the first response to a single broken printer driver update wastes hours of user data restoration.',
          'Ignoring Event Viewer Critical Kernel-Power and BugCheck logs leaves technicians guessing blindly about recurring crashes.',
        ],
        misconception: 'Assuming every Windows BSOD is caused by malware rather than faulty kernel-mode device drivers, bad RAM, or recent Windows updates.',
        dataRows: [
          ['BSOD After Driver Update', 'Boot Safe Mode -> Device Manager -> Roll Back Driver', 'Reformatting C: before attempting driver rollback in Safe Mode'],
          ['Missing Boot Configuration', 'Launch WinRE -> Startup Repair or rebuild BCD via bcdboot', 'Replacing the motherboard battery for a corrupt Windows BCD store'],
          ['Hung Print Queue / Service', 'Stop Print Spooler, clear C:\\Windows\\System32\\spool\\PRINTERS, start', 'Reinstalling Windows when a single stuck print job freezes the spooler'],
        ],
        retrieval: [
          'Which three steps clear a stubbornly stuck Windows print queue without rebooting the entire file server?',
          'How should a technician isolate a BSOD that started immediately after installing a network adapter driver update?',
        ],
        transfer: 'Trace software faults to recent changes: driver update -> Safe Mode rollback; boot file error -> WinRE/BCD; slow login -> Task Manager Startup & Resource Monitor.',
        check: {
          prompt: 'A Windows 11 desktop begins throwing a Blue Screen of Death five minutes after a technician updates its network adapter driver. What is the fastest non-destructive remedy?',
          choices: [
            'Safe Mode Device Manager rollback',
            'Reformat the primary NVMe partition and perform a clean OS installation',
            'Disable UEFI Secure Boot and switch the system partition from GPT to MBR',
            'Run ipconfig /release and clear the local Windows Print Spooler folder',
          ],
          answerIndex: 0,
          rationale: 'When a BSOD begins immediately after a driver update, booting into Safe Mode and using Device Manager to roll back the offending driver reverses the change cleanly without data loss.',
        },
      },
      {
        heading: '5.2 Mobile OS App/Battery/Touchscreen Troubleshooting & Security Symptoms',
        keyTerms: ['Force-Close App', 'Soft Reset', 'Battery Calibration/Health', 'Screen Digitizer Drift', 'Excessive Data Usage', 'Rogue Profile'],
        content: 'Mobile OS troubleshooting balances non-destructive recovery with security awareness. Frozen applications call for force-closing the app, clearing cache, checking for OS/app updates, or performing a soft reset before uninstalling or factory resetting. Rapid battery drain, sudden overheating, unexpected cellular data spikes, or unsolicited pop-ups can indicate either a runaway background app, degraded lithium-ion battery health, or covert spyware/malicious configuration profiles. Unresponsive touchscreens require removing thick aftermarket screen protectors, cleaning moisture/debris, rebooting, and checking for swollen batteries pushing upward against the digitizer.',
        examples: [
          'Checking cellular data usage per application in mobile Settings quickly reveals an unauthorized background app uploading large files.',
          'Replacing a swollen smartphone battery safely in a fire-resistant container prevents digitizer separation and thermal runaway.',
        ],
        nonExamples: [
          'Performing a full factory reset immediately when a single email app freezes destroys unbacked-up local data unnecessarily.',
          'Puncturing or bending a swollen lithium-ion battery to flatten it back into a phone chassis creates an immediate fire hazard.',
        ],
        misconception: 'Assuming rapid battery drain and high cellular data usage are always hardware defects rather than checking battery/data telemetry for rogue apps.',
        dataRows: [
          ['Single Frozen Mobile App', 'Force-close app -> clear cache/update -> soft reset', 'Triggering an immediate factory wipe for one misbehaving app'],
          ['Data Spike + Overheating', 'Audit per-app cellular/battery stats and installed MDM/config profiles', 'Replacing the charging cable without checking rogue background apps'],
          ['Swollen Li-Ion Battery', 'Power down safely, stop charging, dispose via hazardous-waste protocol', 'Pressing a swollen battery flat or tossing it in standard office trash'],
        ],
        retrieval: [
          'Which mobile Settings diagnostics quickly reveal whether sudden battery drain is caused by a rogue app or degraded battery health?',
          'Why must a technician power down and isolate a smartphone whose screen is lifting due to a swollen battery?',
        ],
        transfer: 'Escalate mobile software fixes progressively: force-close -> clear cache/update -> soft reset -> reinstall app -> backup & factory reset; treat swollen batteries as a safety hazard.',
        check: {
          prompt: 'A user reports that their smartphone screen is slightly separating from the frame and feels unusually warm while charging. What should the technician do immediately?',
          choices: [
            'Power off and isolate the swollen battery',
            'Press the glass screen firmly back into the aluminum bezel with adhesive',
            'Run a full factory reset while keeping the device plugged into fast charging',
            'Clear the browser cache and disable Bluetooth to cool the display panel',
          ],
          answerIndex: 0,
          rationale: 'A lifting screen paired with heat signals a swollen lithium-ion battery at risk of thermal runaway; immediately unplug, power off, and isolate it for proper hazardous-waste disposal.',
        },
      },
      {
        heading: '5.3 Documentation, Change Management, Backups & ESD/Environmental Safety',
        keyTerms: ['Change Advisory Board', 'Rollback Plan', '3-2-1 Backup Rule', 'Incremental vs. Differential', 'ESD Wrist Strap', 'SDS Sheet'],
        content: 'Mature IT operations prevent self-inflicted outages through documentation (network topologies, asset inventories, standard operating procedures, incident logs) and formal Change Management: document scope, conduct risk analysis, secure Change Advisory Board (CAB) approval, schedule a maintenance window, prepare a verified rollback plan, implement, and record end-user acceptance. Reliable disaster recovery follows the 3-2-1 rule (3 copies, 2 media types, 1 offsite/immutable), balancing Full, Incremental (fastest daily backup, requires full + every incremental since), and Differential (grows daily, requires only full + latest differential) jobs. Hardware safety enforces ESD grounding straps and anti-static mats (never wear an ESD strap inside high-voltage CRT/PSU internals), proper knee-lift ergonomics, Safety Data Sheets (SDS) for chemicals, and Class C extinguishers for energized electrical fires.',
        examples: [
          'Preparing and testing a rollback plan before applying a midnight firewall firmware upgrade lets engineers restore service within minutes if routing breaks.',
          'Restoring a Thursday server crash using a Sunday Full + Monday-Wednesday Incremental backups requires all four backup sets in order.',
        ],
        nonExamples: [
          'Applying an unapproved switch configuration change during peak payroll processing violates change management and maintenance-window controls.',
          'Using a water-based Class A fire extinguisher on an energized server rack creates electrocution and equipment-destruction hazards.',
        ],
        misconception: 'Assuming an Incremental backup restores faster than a Differential backup, when Incremental backs up faster each night but requires chaining every incremental set during restore.',
        dataRows: [
          ['Incremental vs. Differential', 'Incremental = fast backup, slower multi-set restore; Diff = full + latest', 'Restoring only Sunday Full + Wednesday Incremental (skipping Mon/Tue)'],
          ['ESD Protection Rule', 'Use ESD strap/mat on low-voltage PC boards; touch unpainted chassis', 'Wearing a grounded ESD strap while probing high-voltage PSU capacitors'],
          ['Change Management', 'Scope -> Risk -> CAB Approval -> Maintenance Window -> Rollback Plan', 'Deploying major firmware upgrades ad hoc during business hours'],
        ],
        retrieval: [
          'If a full backup runs Sunday and differential backups run Monday through Thursday, how many backup sets are needed to restore a Thursday failure?',
          'Which fire extinguisher class is rated for energized electrical server equipment?',
        ],
        transfer: 'Verify change-control sequence (approval + window + rollback before editing production), distinguish Incremental vs. Differential restore counts, and apply ESD/Class C/SDS safety rules.',
        check: {
          prompt: 'A server completes a full backup on Sunday night and differential backups every weekday evening. If the server fails on Thursday morning, which backup sets are required for a full recovery?',
          choices: [
            'Sunday full and Wednesday differential',
            'Sunday full plus Monday, Tuesday, and Wednesday backups in exact order',
            'Wednesday differential alone because it automatically embeds the base OS image',
            'Monday and Tuesday backups because Wednesday overwrites Sunday archive blocks',
          ],
          answerIndex: 0,
          rationale: 'Each differential backup captures all changes made since the last full backup, so recovery requires only two sets: the Sunday full backup plus the latest (Wednesday) differential backup.',
        },
      },
      {
        heading: '5.4 Remote Access Protocols, Scripting Fundamentals & Professionalism',
        keyTerms: ['RDP (3389)', 'SSH (22)', 'VNC (5900)', 'PowerShell (.ps1)', 'Bash (.sh) / Python (.py)', 'Chain of Custody'],
        content: 'Remote support relies on encrypted channels: Remote Desktop Protocol (RDP, TCP 3389) for graphical Windows sessions, SSH (TCP 22) for encrypted Linux/network CLI administration, VPNs for tunneled corporate access, and audited Remote Monitoring and Management (RMM) tools. Basic scripting automates repetitive support tasks—PowerShell (.ps1) and Batch (.bat) on Windows, Bash (.sh) on Linux/macOS, Python (.py) cross-platform, and JavaScript (.js) for web/automation—using variables, loops, and conditionals, while requiring change review before running scripts against production fleets. Professional technicians communicate clearly without condescending jargon, avoid arguing or dismissing user frustration, set realistic callback expectations, respect privacy/confidentiality, and preserve chain of custody and escalate immediately if illegal or prohibited content is encountered.',
        examples: [
          'Escaping an angry caller\'s tone by acknowledging impact, restating the issue clearly, and giving an honest repair timeline de-escalates the incident.',
          'Recognizing .ps1 as a PowerShell script and testing it in a sandbox VM before pushing it to 200 workstations prevents mass misconfiguration.',
        ],
        nonExamples: [
          'Exposing RDP (TCP 3389) directly to the public internet without a VPN invites rapid credential brute-forcing.',
          'Deleting suspected illegal files found on a corporate laptop destroys forensic chain of custody instead of preserving evidence and escalating to management/legal.',
        ],
        misconception: 'Thinking technicians should quietly delete prohibited or illegal material found during a repair rather than preserving evidence, documenting chain of custody, and escalating through authorized channels.',
        dataRows: [
          ['Script Extensions', '.ps1 = PowerShell; .bat = Batch; .sh = Bash; .py = Python; .vbs = VBScript', 'Running an untrusted .ps1 script on production hosts without sandbox testing'],
          ['Remote Access Security', 'Tunnel RDP/VNC inside VPN; prefer SSH over cleartext Telnet', 'Exposing raw TCP 3389 directly to the public internet on a SOHO router'],
          ['Prohibited Content / Evidence', 'Stop, preserve system state, document chain of custody, escalate to leadership', 'Deleting suspicious files yourself or discussing the discovery with coworkers'],
        ],
        retrieval: [
          'Which file extensions correspond to PowerShell, Bash, Batch, and Python scripts?',
          'What is the required professional procedure if a technician discovers prohibited or illegal files on a company workstation during a repair?',
        ],
        transfer: 'On professionalism questions, pick calm active listening, jargon-free clarity, honest timelines, confidentiality, and strict chain-of-custody escalation over confrontation or unilateral deletion.',
        check: {
          prompt: 'During a routine hard-drive transfer on a company laptop, a technician unexpectedly encounters clearly illegal files. What is the required professional procedure?',
          choices: [
            'Preserve evidence, log custody, escalate',
            'Delete the files immediately so the user does not spread prohibited material',
            'Confront the employee directly in the hallway before notifying management',
            'Copy the files onto a personal USB flash drive and email them to coworkers',
          ],
          answerIndex: 0,
          rationale: 'When encountering illegal material, technicians must stop modifying the device, preserve forensic evidence with documented chain of custody, maintain confidentiality, and escalate immediately through authorized management/legal channels.',
        },
      },
    ],
  },
];

function buildAplusDiagrams(chapters) {
  const specs = [
    {
      id: 'aplus-diag-01',
      unit: 1,
      secIdx: 3,
      title: 'SOHO Connectivity & TCP/IP Fault Isolation Decision Tree',
      caption: 'Structured Core 1 triage separating physical link, DHCP/APIPA (169.254.0.0/16), gateway routing, and DNS resolution.',
      asciiDiagram: [
        '[Client Cannot Browse Web]',
        '      |',
        '      +--> Check Link LED / Wi-Fi Assoc ---> [OFF] ---> Cable / Port / SSID / WPA3 Key',
        '      |',
        '      +--> Check IP (ipconfig / ip a)',
        '             +--> 169.254.x.x (APIPA) -----> DHCP Server / Scope / VLAN Fault',
        '             +--> Valid RFC 1918 IP',
        '                    +--> Ping 127.0.0.1 ---> [FAIL] ---> Local TCP/IP Stack / NIC Driver',
        '                    +--> Ping Gateway -----> [FAIL] ---> Switch / Subnet Mask / Router',
        '                    +--> Ping 1.1.1.1 -----> [OK] but Name Fails ---> DNS Server / Flush Cache',
      ].join('\n'),
      altText: 'Text-accessible decision tree tracing client web failure through link lights, APIPA 169.254.x.x DHCP check, 127.0.0.1 loopback check, gateway ping, and DNS name resolution.',
      keyTakeaways: [
        '169.254.x.x immediately diagnoses DHCP failure rather than DNS or ISP outage.',
        'Succeeding on numeric IP ping while failing hostname lookup isolates DNS cleanly.',
      ],
    },
    {
      id: 'aplus-diag-02',
      unit: 2,
      secIdx: 0,
      title: 'RAID Capacity, Minimum Disks & Fault-Tolerance Comparison Matrix',
      caption: 'Quick visual calculator comparing RAID 0, 1, 5, 6, and 10 across disk minimums, usable space, and drive-failure survival.',
      asciiDiagram: [
        'RAID Level | Min Disks | Usable Capacity (N x S) | Max Failed Drives | Primary Use',
        '-----------+-----------+-------------------------+-------------------+-------------------------',
        'RAID 0     |     2     | N x S  (100%)           | 0 (NO redundancy) | Scratch/temp high speed',
        'RAID 1     |     2     | (N/2) x S (50%)         | 1 per mirror pair | OS boot volume mirroring',
        'RAID 5     |     3     | (N - 1) x S             | 1 drive           | Balanced file storage',
        'RAID 6     |     4     | (N - 2) x S             | 2 drives          | Large arrays / high uptime',
        'RAID 10    |     4     | (N/2) x S (50%)         | 1 per mirror pair | High-IOPS databases',
      ].join('\n'),
      altText: 'Text-accessible comparison table showing RAID 0, 1, 5, 6, and 10 minimum disk counts, usable capacity formulas, fault tolerance, and workload roles.',
      keyTakeaways: [
        'RAID 5 requires at least 3 disks (N-1 usable); RAID 6 requires at least 4 disks (N-2 usable).',
        'RAID provides hardware availability only and never substitutes for offline 3-2-1 backups.',
      ],
    },
    {
      id: 'aplus-diag-03',
      unit: 3,
      secIdx: 2,
      title: 'Windows Network File Access: Share vs. NTFS Effective Permission Flow',
      caption: 'Demonstrates how Windows merges multiple NTFS group grants cumulatively, applies explicit Deny, and takes the most restrictive intersection with SMB Share permissions.',
      asciiDiagram: [
        '[Remote User Connects via SMB Share]',
        '      |',
        '      +--> Evaluate Share Permissions (Cumulative Allow, Deny overrides) = S',
        '      +--> Evaluate NTFS Permissions  (Cumulative Allow, Deny overrides) = N',
        '      |',
        '      +--> Effective Network Permission = MOST RESTRICTIVE (S, N)',
        '      |    Example: Share = Full Control, NTFS = Read  ===> Effective = READ',
        '      |    Example: Share = Read, NTFS = Modify        ===> Effective = READ',
        '[Local Interactive Sign-In] ===> Ignores Share; NTFS Permissions Only',
      ].join('\n'),
      altText: 'Text-accessible flowchart illustrating that remote Windows SMB file access applies the most restrictive intersection of Share and NTFS permissions, whereas local logins evaluate NTFS only.',
      keyTakeaways: [
        'Explicit Deny overrides Allow inside either permission layer.',
        'Over the network, Share and NTFS intersect at the stricter permission level.',
      ],
    },
    {
      id: 'aplus-diag-04',
      unit: 4,
      secIdx: 3,
      title: 'CompTIA 7-Step Malware Removal & Containment Pipeline',
      caption: 'Strict end-to-end remediation order preventing lateral network spread and shadow-copy reinfection.',
      asciiDiagram: [
        '1. Investigate & Verify Symptoms (Logs, Task Manager, Pop-ups, Network Spikes)',
        '      |',
        '2. Quarantine Infected System (Disconnect Ethernet / Turn Off Wi-Fi Immediately)',
        '      |',
        '3. Disable System Restore (Prevents Infected Shadow Copies Re-seeding OS)',
        '      |',
        '4. Remediate (Update Definitions -> Scan/Clean in Safe Mode or Pre-Boot Environment)',
        '      |',
        '5. Schedule Recurring Scans & Apply OS / Application Security Updates',
        '      |',
        '6. Re-enable System Restore & Create Verified Clean Restore Point',
        '      |',
        '7. Educate End User (Phishing, Attachments, Sideloading, Least Privilege)',
      ].join('\n'),
      altText: 'Text-accessible seven-stage vertical workflow listing CompTIA malware removal from symptom verification and network quarantine through Safe Mode cleanup, restore re-enablement, and user education.',
      keyTakeaways: [
        'Quarantine always precedes scanning so active malware cannot encrypt shared drives.',
        'Disable System Restore before cleaning and re-enable it with a fresh point afterward.',
      ],
    },
    {
      id: 'aplus-diag-05',
      unit: 5,
      secIdx: 2,
      title: 'CompTIA 6-Step Troubleshooting & Change Management Control Loop',
      caption: 'Aligns Core 1/Core 2 troubleshooting discipline with formal rollback planning and post-fix verification.',
      asciiDiagram: [
        '[1. Identify Problem] (User Qs, Recent Changes, Backup First)',
        '         |',
        '[2. Establish Theory of Probable Cause] (Question the Obvious)',
        '         |',
        '[3. Test Theory] --(Disproved)--> Return to Step 2 or Escalate',
        '         | (Confirmed)',
        '[4. Plan Action & Implement] (Change Approval, Maintenance Window, Rollback Ready)',
        '         |',
        '[5. Verify Full System Functionality & Implement Preventive Measures]',
        '         |',
        '[6. Document Findings, Actions, Outcomes & Close Ticket]',
      ].join('\n'),
      altText: 'Text-accessible six-step troubleshooting loop showing data backup in Step 1, theory testing branch in Step 3, change-controlled implementation in Step 4, verification in Step 5, and documentation in Step 6.',
      keyTakeaways: [
        'Always verify backups before risky repairs and verify full functionality before closing tickets.',
        'Production changes require scope, risk review, CAB approval, maintenance window, and rollback plan.',
      ],
    },
  ];

  const diagrams = specs.map((d) => ({
    id: d.id,
    domainId: chapters[d.unit - 1].domainId,
    chapterId: chapters[d.unit - 1].id,
    sectionId: chapters[d.unit - 1].sections[d.secIdx].id,
    title: d.title,
    caption: d.caption,
    format: 'text-diagram',
    asciiDiagram: d.asciiDiagram,
    altText: d.altText,
    requiredForComprehension: false,
    keyTakeaways: d.keyTakeaways,
    references: unitReferences(d.unit),
  }));

  const diagramPlacements = diagrams.map((d) => ({
    diagramId: d.id,
    chapterId: d.chapterId,
    sectionId: d.sectionId,
    position: 'after-table',
    optionalVisual: true,
  }));

  return { diagrams, diagramPlacements };
}

module.exports = { APLUS_CHAPTER_SPECS, buildAplusDiagrams };
