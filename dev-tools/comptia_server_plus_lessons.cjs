'use strict';

// 4 Native Chapters (20 Sections, 20 concise inline KCs rotated to [5,5,5,5], 0.0% tied, 0 warnings)
// and 4 Accessible Text-First SVG Diagrams for CompTIA Server+ (SK0-005).

const SRV_CHAPTER_SPECS = [
  {
    unit: 1,
    title: 'Chapter 1: Server Hardware Installation, Power, Cooling & Storage',
    summary:
      'Deploy physical servers across rackmount (1U-4U), tower, and blade form factors using 42U cabinet planning, weight limits, sliding rail kits, and cable management; engineer power and thermal stability with N+1/N+N PSUs, dual A/B PDUs, UPS VA/Watt/runtime math, and hot/cold aisle BTU cooling; configure multi-socket CPUs, NUMA locality, ECC/RDIMM/LRDIMM channels, and PCIe lanes; architect SAS/SATA/NVMe local storage, Fibre Channel/iSCSI SANs, SMB/NFS NAS arrays, and MPIO multipathing; and calculate RAID 0, 1, 5, 6, and 10 capacity, fault tolerance, hot spares, and out-of-band BMC management via IPMI, iDRAC, iLO, and Redfish.',
    sections: [
      {
        heading: 'Server Form Factors (Rackmount 1U-4U, Tower, Blade), 42U Rack U-Space Planning, Rail Kits & Cable Management',
        keyTerms: ['eia 310 rack unit 1.75 inches', '42u cabinet elevation weight budget', 'blade enclosure shared backplane', 'sliding rails cable management arm', 'blanking panels hot air bypass'],
        content:
          'Physical datacenter deployment begins with choosing the right chassis form factor and budgeting vertical elevation, floor weight, and airflow inside standard 19-inch **EIA-310 cabinets**. One rack unit (**1U**) equals exactly **1.75 inches (44.45 mm)**, giving a full **42U cabinet** `73.5 inches` of mounting elevation. **Rackmount servers (1U–4U)** balance modularity and density; **tower servers** run quietly for small branch offices without rack infrastructure; and **blade enclosures** maximize compute density by sharing centralized power supplies, cooling fans, and interconnect switches across slim host blades. Always mount the heaviest equipment (UPS battery shelves and 4U storage enclosures) at the **bottom** of the cabinet to maintain a low center of gravity and prevent dangerous forward tipping when sliding rails extend. Track total mass carefully against static cabinet weight ratings (typically 600–1,000+ kg). Use **Zero-U vertical PDUs** along rear cabinet posts to supply outlets without sacrificing U-space, attach **sliding rail kits** with articulated **cable management arms (CMAs)** for live servicing, route power cords and copper Ethernet down opposite rear rails to cut EMI and preserve rear exhaust clearance, install **blanking panels** across every unused U-slot to stop hot exhaust recirculation, and ground yourself with an **ESD wrist strap** before opening any chassis.',
        examples: [
          '42U U-space budgeting: A 42U cabinet holding ten 2U hosts (20U) plus four 1U top-of-rack switches (4U) consumes `24U`, leaving exactly `18U` free—and reserving 6U of overhead allows at most `18` two-unit servers (`36U / 2U`).',
          'Static weight verification: Installing sixteen 25 kg hosts (`400 kg`) and two 50 kg battery shelves (`100 kg`) totals `500 kg` (safely under a 600 kg limit), whereas twenty-five 45 kg storage chassis weigh `1,125 kg` and exceed a 1,000 kg cabinet rating.',
          'Airflow and servicing hygiene: Sealing six open U-slots with solid blanking panels stops hot rear exhaust from recirculating forward into the cold aisle, while snap-in cage nuts secure non-tool-less rails into square-hole uprights.',
        ],
        nonExamples: [
          'Mounting heavy 4U battery shelves at U38–U42 near the top of a cabinet, creating a severe forward-tipping hazard whenever sliding rails are pulled out.',
          'Leaving open empty U-slots unsealed between active 2U servers, allowing hot rear air to bypass straight back into front server intakes.',
        ],
        misconception:
          'Candidates often assume **Zero-U PDUs** consume 1U or 2U of mounting space or ignore cabinet weight limits when vertical U-space still remains; Zero-U strips mount along rear side posts (`0U`), and dense storage racks frequently hit weight limits long before filling 42U.',
        dataRows: [
          ['Form Factors & Elevation', '1U = 1.75 in (42U = 73.5 in) · Tower (quiet branch) · Rack (1U-4U) · Blade (max density)', 'Ignoring static rack weight limits simply because open U-slots remain'],
          ['Rack Mounting & Cabling', 'Heavy UPS/storage at bottom · Sliding rails + CMA · Separate AC power & copper data rails', 'Mounting heavy battery packs at the top or bundling power cords over copper NIC drops'],
          ['Airflow & ESD Safety', 'Blanking panels seal empty U-slots · Zero-U vertical PDUs · ESD strap on bare chassis metal', 'Leaving open U-gaps causing hot-air recirculation or servicing energized internals'],
        ],
        retrieval: [
          'Why must heavy UPS batteries and 4U disk enclosures be installed at the bottom of a 42U server cabinet?',
          'How much vertical space remains in a 42U cabinet housing twelve 2U hosts, two 1U switches, and two 2U battery shelves?',
        ],
        transfer:
          '1U = **1.75 in**; heavy gear -> **bottom of rack**; empty U-slots -> **blanking panels**; save U-space on outlets -> **Zero-U vertical PDU**; check **both U-height AND total kg weight**.',
        check: {
          prompt: 'Which passive cabinet accessory seals unused vertical rack slots so hot rear exhaust cannot recirculate forward into cool server intakes?',
          choices: [
            'Blanking panels',
            'Articulated rear cable trays',
            'Zero-U vertical power strips',
            'Tool-less sliding rail brackets',
          ],
          answerIndex: 0,
          rationale: 'Solid blanking panels close empty front rack openings to maintain pressure separation between the cold intake aisle and the hot exhaust aisle.',
        },
      },
      {
        heading: 'Power & Cooling Architecture — Redundant PSUs (N+1/N+N), Dual PDUs, UPS VA/Watts & Hot/Cold Aisle BTU Management',
        keyTerms: ['ups real watts va power factor', 'dual feed a b pdu fifty percent rule', 'psu n plus 1 versus n plus n', 'thermal btu per hour cooling tons', 'hot cold aisle ashrae humidity'],
        content:
          'Resilient datacenter power and thermal engineering starts with exact quantitative sizing. Every server with dual hot-swap **PSUs** should connect PSU 1 to **PDU-A (Circuit A)** and PSU 2 to **PDU-B (Circuit B)**—adding a rack **Automatic Transfer Switch (ATS)** for single-corded switches. Under **N+1** PSU redundancy, four 1,000 W modules support `(4 - 1) × 1,000 = 3,000 W`; under **N+N (2N)** grid redundancy, surviving an entire A-side grid failure caps continuous draw at `(4 / 2) × 1,000 = 2,000 W`. Crucially, on dual-feed A/B PDUs, keep normal load on each PDU at **<= 50%** of its continuous rating (respecting the **80% electrical breaker derating rule**: `208 V × 30 A × 0.80 = 4,992 W`)—if each PDU sits at 60% normally, losing Feed A forces Feed B to **120%**, tripping the breaker! For battery protection, **Online Double-Conversion UPS** units deliver **0 ms transfer time**, with real output governed by **`Watts = VA × Power Factor`** (e.g., `5,000 VA × 0.90 = 4,500 W`) and halving load roughly doubles runtime. Finally, nearly all IT wattage becomes heat at **`BTU/hr = Watts × 3.412`** (`10,000 W = 34,120 BTU/hr`), and **`1 Cooling Ton = 12,000 BTU/hr`** (`60,000 BTU/hr = 5.0 tons`). Arrange rows front-to-front along **Cold Aisles** and back-to-back along **Hot Aisles**, keeping relative humidity near **40%–55% RH** (avoiding low-RH static ESD and high-RH condensation), and measure efficiency via **`PUE = Total Facility Power / IT Power`**.',
        examples: [
          'Dual-PDU failover trap: Two 5,000 W PDUs sharing a 6,000 W rack show 60% load (3,000 W) each normally; when Feed A fails, Feed B absorbs all 6,000 W (`120%`) and trips instantly—safe normal ceiling per feed is 50% (`2,500 W` each = `5,000 W` total).',
          'UPS and thermal conversion: A `3,000 VA` UPS at `0.80 PF` supplies `2,400 W` real power (and running at `1,200 W` doubles a 15-min runtime to ~30 min); a `60,000 W` server room dissipates `204,720 BTU/hr`, needing `17.06 tons` of CRAC cooling.',
          'Electrical circuit derating & PUE: A `208 V / 30 A` circuit (`6,240 VA`) derates to `4,992 W` continuous (`80%`), while a facility using `150 kW` total for `100 kW` IT runs at **`1.50` PUE**.',
        ],
        nonExamples: [
          'Plugging both redundant server power cords into the same vertical PDU strip, leaving the entire server vulnerable to a single breaker or PDU failure.',
          'Treating a 5,000 VA UPS with a 0.80 power factor as capable of carrying 5,000 W of real server load instead of its true 4,000 W limit.',
        ],
        misconception:
          'Candidates frequently assume 70% normal load on each side of a dual A/B PDU cabinet is safe because 70% < 100%; during an A-feed outage, the surviving B-feed jumps to **140%** and trips—dual-feed normal load MUST stay **<= 50%** per feed!',
        dataRows: [
          ['UPS & Breaker Formulas', 'Watts = VA × PF · Continuous Circuit = V × A × 0.80 · Online Double-Conversion = 0 ms transfer', 'Equating VA directly to Watts or ignoring the 80% electrical derating rule'],
          ['PSU/PDU Redundancy Math', 'N+1 = (N-1)×W · N+N = (N/2)×W · Dual A/B PDU normal load <= 50% · ATS for single-cord gear', 'Loading dual A/B PDUs above 50% each, causing failover breaker trips'],
          ['Thermal & HVAC Math', 'BTU/hr = Watts × 3.412 · Cooling Tons = BTU/hr / 12,000 · Front-to-Front Cold / Back-to-Back Hot', 'Orienting rows front-to-back or letting RH drop <20% (ESD) or climb >80% (condensation)'],
        ],
        retrieval: [
          'Why does a dual-feed cabinet showing 60% load on PDU-A and 60% on PDU-B drop completely if Circuit A fails?',
          'Convert a 10,000 W datacenter rack load into BTU/hr and required refrigeration cooling tons.',
        ],
        transfer:
          'Real power -> **`VA × PF`**; Heat -> **`Watts × 3.412 BTU/hr`**; Tons -> **`BTU / 12,000`**; Dual A/B PDU normal cap -> **`<= 50%`**; Zero transfer time -> **Online Double-Conversion UPS**.',
        check: {
          prompt: 'How many BTU per hour of heat must datacenter cooling reject from a server rack drawing 5,000 W continuously?',
          choices: [
            '17,060 BTU/hr',
            '12,000 BTU/hr across one ton',
            '34,120 BTU/hr at peak load',
            '25,590 BTU/hr under derating',
          ],
          answerIndex: 0,
          rationale: 'Multiplying 5,000 watts by the 3.412 BTU/hr-per-watt thermal conversion factor equals exactly 17,060 BTU/hr of heat dissipation.',
        },
      },
      {
        heading: 'Server Compute Components — Multi-Socket CPUs, NUMA Architecture, ECC/RDIMM/LRDIMM Memory Channels & PCIe Lanes',
        keyTerms: ['ecc single bit error correction', 'numa local versus remote memory', 'rdimm versus lrdimm buffered load', 'pcie lane budget riser cards', 'intel vt x amd v sr iov'],
        content:
          'Enterprise servers achieve high throughput and reliability through symmetric multi-socket **SMP** processors (requiring identical CPU models, core counts, and steppings), **NUMA (Non-Uniform Memory Access)** locality, and **ECC** memory protection. In a NUMA system, each processor socket contains integrated memory controllers wired directly to local DIMM channels; accessing RAM wired to a remote socket traverses the inter-socket link (UPI/Infinity Fabric), incurring higher latency. Always populate memory symmetrically across sockets and channels (`Sockets × Channels × DIMMs/Channel × Size` — e.g., `2 × 8 × 2 × 64 GB = 2,048 GB` with `1,024 GB` local per NUMA node). **ECC (Error-Correcting Code)** memory transparently fixes single-bit errors and halts on multi-bit errors to prevent silent corruption. Choose **RDIMMs** (registered command/address buffers) for standard enterprise builds or **LRDIMMs** (buffering both control and data lines to cut electrical bus load) for maximum high-rank density—never mixing UDIMM, RDIMM, and LRDIMM in one chassis! For extreme RAS uptime, **Memory Mirroring** duplicates RAM across paired channels at 50% usable capacity. On the expansion bus, budget **PCIe lanes** carefully (e.g., six `x4` NVMe drives + two `x8` NICs = `40 lanes`), use right-angle **riser cards** in 1U/2U enclosures, remember an `x8` card works cleanly in an `x16` slot at `x8` speed, and enable **Intel VT-x/AMD-V** plus **VT-d/AMD-Vi IOMMU** for virtualization and direct **SR-IOV** virtual NIC functions.',
        examples: [
          'Balanced ECC capacity math: Two 8-channel CPUs populated at 2 DIMMs per channel (`2DPC`) with 64 GB ECC RDIMMs provide `2 × 8 × 2 × 64 = 2,048 GB` (`1,024 GB` local RAM per NUMA node).',
          'PCIe lane allocation: Installing six `x4` NVMe SSDs (`24 lanes`) plus two `x8` 25GbE NICs (`16 lanes`) uses `40 lanes`, leaving `8` lanes free out of a 48-lane CPU socket.',
          'Virtualization firmware setup: Enabling Intel VT-x/AMD-V unlocks 64-bit Type 1 hypervisors, while VT-d/AMD-Vi IOMMU + SR-IOV maps hardware NIC Virtual Functions straight into latency-sensitive guest VMs.',
        ],
        nonExamples: [
          'Populating 12 DIMMs on CPU Socket 0 and only 4 DIMMs on CPU Socket 1, breaking multi-channel interleaving and causing chronic cross-socket NUMA latency stalls.',
          'Installing two CPUs with different core counts or mixing consumer UDIMMs with enterprise RDIMMs inside the same server motherboard.',
        ],
        misconception:
          'Candidates sometimes believe an **x8 PCIe card** placed into an **x16 slot** will either fail to boot or magically double to x16 speed; PCIe negotiates smoothly down to the lower width (`x8`) and operates reliably at full `x8` bandwidth.',
        dataRows: [
          ['NUMA & ECC Memory Math', 'Total RAM = Sockets × Channels × DPC × DIMM GB · Populate sockets identically · ECC fixes 1-bit', 'Asymmetric socket DIMM population or mixing UDIMM/RDIMM/LRDIMM modules'],
          ['RDIMM vs. LRDIMM & Mirror', 'RDIMM = Cmd/Addr buffer · LRDIMM = Cmd/Addr + Data buffer (max capacity) · Mirroring = 50% RAM', 'Assuming LRDIMMs drop ECC parity or that Memory Mirroring keeps 100% RAM usable'],
          ['PCIe, Risers & Virtualization', 'x8 card in x16 slot runs at x8 · 1U/2U passive heatsinks + risers · VT-x/AMD-V + VT-d SR-IOV', 'Expecting 64-bit hypervisors to boot before enabling VT-x/AMD-V in UEFI'],
        ],
        retrieval: [
          'Why do LRDIMMs scale to higher per-channel memory densities and speeds than RDIMMs?',
          'Calculate total ECC RAM and per-NUMA-node local RAM on a 2-socket, 8-channel server populated with 2DPC 32 GB DIMMs.',
        ],
        transfer:
          'Max RAM capacity -> **LRDIMM**; symmetric channels -> **balanced NUMA**; 50% RAM full DIMM failover -> **Memory Mirroring**; direct VM PCIe NIC bypass -> **SR-IOV + IOMMU**.',
        check: {
          prompt: 'Which memory module type buffers both command signals and data lines to lower electrical bus load for peak enterprise RAM capacity?',
          choices: [
            'LRDIMM',
            'Unbuffered UDIMM module',
            'Consumer non-ECC SODIMM',
            'Single-channel SDRAM stick',
          ],
          answerIndex: 0,
          rationale: 'Load-Reduced DIMMs (LRDIMMs) isolate both control/address and data lines electrically, allowing higher-rank capacity per channel than RDIMMs or UDIMMs.',
        },
      },
      {
        heading: 'Storage Interfaces & Topologies — SAS/SATA/NVMe, SAN (Fibre Channel/iSCSI), NAS (SMB/NFS) & HBA Multipathing',
        keyTerms: ['sas full duplex dual port sata compat', 'nvme pcie 64k parallel queues', 'san block lun fc iscsi vs nas smb nfs', 'wwn zoning iqn mutual chap', 'multipath io mpio dm multipath'],
        content:
          'Selecting server storage requires matching drive interfaces, network topologies, and redundancy layers cleanly. Locally, **SAS** drives deliver full-duplex dual-port signaling and deeper SCSI command queuing than half-duplex **SATA**; critically, **SATA drives work on a SAS backplane, but SAS drives do NOT work on SATA-only controllers**. **NVMe** SSDs connect straight over PCIe lanes (U.2/M.2/EDSFF) with up to 64,000 parallel command queues, crushing legacy SATA AHCI bottlenecks—always verify high **DWPD** endurance ratings for heavy database write tiers and protect controller **Write-Back caches** with a healthy battery or flash supercapacitor! Across the datacenter network, a **SAN (Storage Area Network)** presents raw **block-level LUNs** over **Fibre Channel** (dedicated optical HBAs identified by 64-bit **WWN/WWPN** with switch **Zoning** and array **LUN Masking**) or **iSCSI (RFC 7143)** over Ethernet VLANs (identified by **IQN**, secured with **Mutual CHAP**, tuned with end-to-end **MTU 9000 Jumbo Frames**, where `10 Gbps = 1,250 MB/s` raw). In contrast, **NAS (Network-Attached Storage)** serves **file-level directories** via **SMB/CIFS** (Windows) and **NFS** (Linux). Finally, whenever a server links to a SAN over dual redundant HBAs or iSCSI NICs, enable **Multipath I/O (`MPIO` / `DM-Multipath`)** so the OS merges redundant paths into one fault-tolerant, load-balanced LUN (e.g., two active-active `32 Gbps` FC links = `64 Gbps`) instead of corrupting duplicate disks, and monitor **thin-provisioned** pools proactively to prevent out-of-space stalls.',
        examples: [
          'SAN vs. NAS selection: Shared VMware/Hyper-V VMFS block datastores over existing 10GbE Ethernet use an **iSCSI SAN** (`MTU 9000` + Mutual CHAP + MPIO), while shared department folders for Windows and Linux clients use an **SMB + NFS NAS**.',
          'Multipath bandwidth & failover: Connecting dual `32 Gbps` Fibre Channel HBAs across Fabric A and Fabric B under active-active round-robin MPIO provides `64 Gbps` aggregate throughput and zero downtime if Switch B fails.',
          'SAS/SATA compatibility check: Emergency insertion of a SATA drive into an open SAS server bay functions cleanly at SATA speed, whereas a SAS disk is physically keyed out of a SATA-only host controller.',
        ],
        nonExamples: [
          'Connecting two iSCSI NICs to the same SAN LUN without enabling MPIO/DM-Multipath, causing Windows or Linux to mount duplicate copies of the exact same disk and risk immediate signature/data corruption.',
          'Deploying low-endurance consumer QLC SATA SSDs inside a write-intensive transactional database tier instead of high-DWPD enterprise NVMe/SAS drives.',
        ],
        misconception:
          'Candidates often confuse **Fibre Channel Zoning** (switch-level control allowing an HBA WWN to see an array port) with **LUN Masking** (array-level control granting that WWN access to specific LUNs), or think NAS exposes raw block LUNs like a SAN.',
        dataRows: [
          ['Local Interfaces', 'SAS (full-duplex, dual-port, accepts SATA) · SATA (6 Gbps = 600 MB/s) · NVMe (PCIe, 64K queues)', 'Trying to plug a SAS drive into a SATA-only controller or using consumer QLC for heavy writes'],
          ['SAN vs. NAS Topologies', 'SAN = Raw Block LUNs (FC WWN/Zoning or iSCSI IQN/CHAP) · NAS = File Shares (SMB / NFS)', 'Confusing SMB/NFS file-level NAS with Fibre Channel/iSCSI block-level SAN'],
          ['Multipathing & Cache', 'MPIO / DM-Multipath merges dual SAN paths · BBU/Supercap protects Write-Back RAM cache', 'Wiring dual SAN paths without MPIO or ignoring thin-provisioning pool alerts'],
        ],
        retrieval: [
          'What is the difference between a block-level SAN (Fibre Channel / iSCSI) and a file-level NAS (SMB / NFS)?',
          'Why must MPIO or DM-Multipath be installed before wiring a second redundant iSCSI or Fibre Channel path to the same LUN?',
        ],
        transfer:
          'Block LUN -> **SAN (FC WWN / iSCSI IQN + Mutual CHAP)**; File share -> **NAS (SMB/NFS)**; Dual SAN links -> **MPIO/DM-Multipath**; SATA in SAS bay -> **OK** (reverse fails).',
        check: {
          prompt: 'Which storage network protocol presents raw block-level LUNs over standard 10GbE Ethernet switches using IQN identifiers and Mutual CHAP?',
          choices: [
            'iSCSI',
            'SMB file sharing service',
            'NFSv4 directory export',
            'Fibre Channel optical fabric',
          ],
          answerIndex: 0,
          rationale: 'iSCSI (RFC 7143) encapsulates block-level SCSI commands inside TCP/IP frames over standard Ethernet using IQN names and Mutual CHAP authentication.',
        },
      },
      {
        heading: 'RAID Levels (0, 1, 5, 6, 10) Usable Capacity, Parity Overhead, Hot Spares & Out-of-Band Management (IPMI/iDRAC/iLO/Redfish)',
        keyTerms: ['raid 0 1 5 6 10 usable formulas', 'raid 5 ure risk versus raid 6', 'hot spare versus cold spare drive', 'out of band bmc ipmi idrac ilo', 'dmtf redfish https rest api'],
        content:
          'Hardware and software **RAID** balances capacity, write speed, and disk fault tolerance—remembering always that **RAID is hardware availability, NEVER a backup**! Master the exact usable capacity formulas for `N` active drives of size `S` (always subtract **hot spares** first, and cap every disk at the smallest member size): **RAID 0** (Striping, min 2) = `N × S`, **0** fault tolerance (ephemeral scratch only); **RAID 1** (Mirroring, 2) = `(N/2) × S`, survives **1** disk; **RAID 5** (Single Distributed Parity, min 3) = `(N - 1) × S`, survives **1** disk (4x write penalty; avoid on huge 16 TB+ drives due to rebuild URE risk!); **RAID 6** (Dual Parity, min 4) = `(N - 2) × S`, survives **any 2** disks (ideal for large high-capacity nearline arrays); and **RAID 10** (Striped Mirrors, min 4 even) = `(N/2) × S`, guaranteed **1** disk (up to `N/2` across distinct pairs), fast 2x write penalty and rapid mirror rebuilds for heavy OLTP databases. Keep a powered **hot spare** in the bay for instant automatic rebuilds (unlike a shelf **cold spare**). Finally, manage servers remotely even when the OS crashes or power is off via **Out-of-Band (OOB) BMC interfaces** (Dell iDRAC, HPE iLO, Lenovo XClarity)—preferring modern TLS-encrypted **DMTF Redfish REST APIs** over legacy UDP/623 IPMI, and always isolating dedicated BMC NIC ports onto a firewalled **management VLAN** rather than sharing production LOM ports.',
        examples: [
          'RAID capacity with hot spares: Twelve `6 TB` drives in **RAID 6** with `2` dedicated hot spares leave `10` active drives -> `(10 - 2) × 6 TB = 48 TB` usable, tolerating `2` active losses plus `2` automatic rebuild spares.',
          'OLTP vs. archive choice: Eight `4 TB` NVMe drives in **RAID 10** yield `16 TB` usable with fast random writes and quick mirror rebuilds for SQL OLTP, whereas eight `4 TB` disks in **RAID 6** yield `24 TB` usable with guaranteed dual-drive fault tolerance.',
          'Out-of-band disaster console: Mounting a recovery ISO via iDRAC/iLO Virtual Media and viewing UEFI POST over a dedicated management VLAN restores a frozen server 500 miles away when SSH/RDP are completely dead.',
        ],
        nonExamples: [
          'Counting dedicated hot-spare drives inside usable RAID capacity instead of subtracting hot spares before applying `(N-1)`, `(N-2)`, or `(N/2)`.',
          'Assigning public internet IPs or bridging legacy IPMI UDP/623 directly onto corporate user VLANs instead of an isolated Redfish management VLAN.',
        ],
        misconception:
          'Candidates often think **RAID 10** can survive any arbitrary two failed drives like RAID 6; RAID 10 is only **guaranteed** to survive **1** drive failure because losing both disks inside the same mirrored pair destroys the array.',
        dataRows: [
          ['RAID 0, 1 & 10', 'RAID 0 = N×S (0 tol) · RAID 1 = 1×S (1 tol) · RAID 10 = (N/2)×S (min 1 tol, fast OLTP writes)', 'Claiming RAID 10 guarantees survival of any 2 arbitrary disk failures'],
          ['RAID 5 & RAID 6', 'RAID 5 = (N-1)×S (1 parity/tol) · RAID 6 = (N-2)×S (2 parity/tol, safe for big HDDs)', 'Forgetting to subtract hot spares first or using RAID 5 on massive 16 TB+ drives'],
          ['Out-of-Band BMC', 'iDRAC/iLO/BMC = Pre-boot KVM, Virtual ISO, hard power · Prefer HTTPS Redfish on isolated VLAN', 'Sharing production LOM ports or exposing legacy IPMI UDP/623 on user networks'],
        ],
        retrieval: [
          'Compute usable capacity for eight 6 TB disks in RAID 5 with one hot spare, and for eight 4 TB disks in RAID 6.',
          'Why is DMTF Redfish over a dedicated out-of-band VLAN preferred over legacy IPMI over a shared production NIC?',
        ],
        transfer:
          'Subtract hot spares first! RAID 5 = `(N-1)S`, RAID 6 = `(N-2)S`, RAID 10 = `(N/2)S`; heavy DB writes -> **RAID 10**; huge archive disks -> **RAID 6**; OS dead remote ISO/KVM -> **OOB BMC / Redfish**.',
        check: {
          prompt: 'Which modern out-of-band server management standard uses HTTPS RESTful JSON APIs to replace legacy binary IPMI over UDP port 623?',
          choices: [
            'DMTF Redfish',
            'Legacy SNMPv1 polling agent',
            'Standard Telnet remote shell',
            'Unencrypted TFTP boot daemon',
          ],
          answerIndex: 0,
          rationale: 'DMTF Redfish secures baseboard management controllers with modern TLS-encrypted RESTful HTTPS JSON APIs, superseding vulnerable legacy IPMI protocols.',
        },
      },
    ],
  },
  {
    unit: 2,
    title: 'Chapter 2: Server Administration, Virtualization & High Availability',
    summary:
      'Automate zero-touch OS deployments via PXE/UEFI HTTP Boot, WDS, Kickstart, Preseed, Sysprep golden templates, and UEFI/GPT layouts; operate core infrastructure roles (Active Directory/RODC, DNS SRV/DNSSEC, DHCP Failover, NTP Stratum, Syslog, SNMPv3, SSH/RDP, SMB/NFS); manage Type 1 hypervisors and containers (vCPU overcommitment, memory ballooning, vSwitches, snapshots, live migration, EVC, persistent volumes); engineer high availability (Active-Active/Passive, odd-node quorum math, STONITH fencing, VRRP load balancers, LACP 802.3ad); and enforce lifecycle hygiene via Bash/PowerShell, Ansible/Puppet, Git, staged patching, Windows licensing, and CMDB runbooks.',
    sections: [
      {
        heading: 'OS Installation & Provisioning — PXE Boot, WDS, Kickstart, Preseed, Golden Images & UEFI/GPT Partitioning',
        keyTerms: ['pxe uefi http boot ip helper', 'uefi gpt esp versus legacy mbr 2tb', 'kickstart preseed unattend xml', 'sysprep generalize machine id hygiene', 'server core separate lvm partitions'],
        content:
          'Scalable bare-metal and virtual provisioning replaces slow manual USB installs with automated, deterministic pipelines. Over the network, **PXE Boot** (or faster TCP-based **UEFI HTTP Boot / iPXE** for 100+ hosts) uses **DHCP Relay / IP Helper** across routed VLANs to pull boot images from **WDS** (injecting storage/NIC drivers into both `boot.wim` and `install.wim`) or Linux provisioning servers. Drive hands-free OS installs with answer files: **`unattend.xml`** (Windows), **Kickstart (`ks.cfg`)** (RHEL/Rocky/Alma), and **Preseed / cloud-init Autoinstall** (Debian/Ubuntu). Always initialize disks over **2 TB** with **UEFI + GPT** (up to 128 primary partitions and a FAT32 **EFI System Partition / ESP**) because legacy **MBR** caps addressable disks at `2 TB` and 4 primary partitions. Minimize Windows attack surface and patch reboots using **Windows Server Core**, choose **XFS** for scalable online-growable Linux servers, and isolate `/var/log` and `/tmp` onto separate **LVM logical volumes** so runaway logs never crash `/`. Finally, generalize golden templates properly before cloning: run **`sysprep /generalize`** on Windows to strip the unique SID, and clear SSH host keys plus truncate **`/etc/machine-id`** on Linux so clones never request identical DHCP leases!',
        examples: [
          'Cross-VLAN PXE routing: Configuring router IP Helper addresses pointing to both the DHCP server and WDS/PXE server smoothly boots mixed UEFI x64 and legacy BIOS servers without hardcoding a single Option 67 filename.',
          'Linux template DHCP collision fix: Truncating `/etc/machine-id` and clearing `/etc/ssh/ssh_host_*` before sealing a golden Linux VM stops cloned hosts from sending duplicate DHCPv4 Client-IDs and stealing each other IP leases.',
          'Windows storage driver injection: Injecting new NVMe RAID controller drivers into BOTH `boot.wim` (WinPE setup) and `install.wim` (installed OS) prevents setup blindness and first-boot stop errors.',
        ],
        nonExamples: [
          'Cloning a domain-joined Windows Server VM directly without running `sysprep /generalize`, creating duplicate SIDs and WSUS/AD collisions.',
          'Initializing a 12 TB logical RAID volume with legacy MBR partitioning, stranding 10 TB of unaddressable disk space above the 2 TB limit.',
        ],
        misconception:
          'Candidates often remember `sysprep` for Windows templates yet forget `/etc/machine-id` on Linux templates; modern `systemd-networkd` and `dhclient` derive DHCP Client-IDs from `/etc/machine-id`, causing identical IPs on clones if left populated.',
        dataRows: [
          ['Network & Unattended Boot', 'PXE / UEFI HTTP Boot + IP Helper · Windows: WDS + unattend.xml · Linux: Kickstart / Preseed', 'Injecting RAID drivers only into boot.wim while forgetting install.wim'],
          ['UEFI/GPT & Partitioning', 'GPT + FAT32 ESP (>2 TB, 128 parts) · Server Core (minimal GUI) · Separate LVM /var/log & /tmp', 'Using MBR on >2 TB volumes or keeping /var/log inside root / partition'],
          ['Golden Template Hygiene', 'Windows: sysprep /generalize · Linux: wipe ssh_host_* & truncate /etc/machine-id', 'Cloning VMs directly with populated /etc/machine-id or identical Windows SIDs'],
        ],
        retrieval: [
          'Why must a 12 TB RAID boot disk use UEFI with GPT and an EFI System Partition instead of legacy MBR?',
          'Which Linux template file causes cloned virtual machines to receive identical DHCP IPv4 leases if not truncated before cloning?',
        ],
        transfer:
          '>2 TB boot disk -> **UEFI + GPT (ESP)**; RHEL auto -> **Kickstart**; Ubuntu auto -> **Preseed/Autoinstall**; Windows clone -> **Sysprep**; Linux clone DHCP bug -> **truncate `/etc/machine-id`**.',
        check: {
          prompt: 'Which Windows utility strips unique machine SIDs and host identity so a patched server can be cloned safely as a golden image?',
          choices: [
            'Sysprep generalize',
            'Diskpart clean partition',
            'Robocopy directory mirror',
            'Chkdsk surface volume scan',
          ],
          answerIndex: 0,
          rationale: 'Running sysprep /generalize removes host-specific SIDs, driver bindings, and event logs so each cloned server initializes a unique identity on first boot.',
        },
      },
      {
        heading: 'Server Roles & Infrastructure Services — Active Directory/LDAP, DNS, DHCP, NTP, Syslog, SSH/RDP & File/Print Services',
        keyTerms: ['kerberos five minute ntp skew', 'dns srv records dnssec integrity', 'dhcp reservation failover versus split', 'smb share ntfs most restrictive', 'nfs root squash snmpv3 authpriv'],
        content:
          'Core infrastructure roles interlock tightly across every enterprise datacenter. **NTP (RFC 5905)** keeps all clocks aligned (GPS/atomic = **Stratum 0**, direct server = **Stratum 1**, downstream server = **Stratum 2**; in Active Directory, the forest **PDC Emulator** syncs externally)—critical because **Kerberos rejects tickets beyond 5 minutes of clock skew** and SIEM logs rely on accurate timestamps. **DNS** relies on **SRV records** (`_ldap._tcp`, `_kerberos._tcp`) for Active Directory discovery and **DNSSEC** cryptographic signatures to stop cache poisoning (integrity/authenticity, not encryption). **DHCP** uses MAC-bound **Reservations** for fixed managed IPs (not Exclusions, which block DHCP issuance) and **DHCP Failover** (live replicated leases) over legacy 80/20 split-scope. Secure remote administration uses **SSH (TCP/22)**, **RDP (TCP/3389)**, **LDAPS (TCP/636)**, **SNMPv3 `authPriv`** (SHA-2 + AES, never plaintext SNMPv1/v2c), and centralized **Syslog over TLS** to protect forensic logs from local tampering. For shared storage and edge services, remember Windows network access enforces the **most restrictive intersection of SMB Share + NTFS permissions**, Linux NFSv4 exports require **`root_squash`** to block remote root escalation, insecure branch offices deploy **Read-Only Domain Controllers (RODCs)**, print servers centralize drivers/ACLs/queues, and **Reverse Proxies** (NGINX/HAProxy) offload TLS and hide internal web servers.',
        examples: [
          'SMB + NTFS effective permission: A folder with SMB Share `Everyone: Read` and NTFS `Finance: Modify` grants `Finance` members **Read only** over the network because the stricter permission wins.',
          'Branch security with RODC: Deploying a Read-Only Domain Controller with a restricted Password Replication Policy in an unguarded remote office limits credential theft if the physical server is stolen.',
          'NFSv4 security safeguard: Enabling `root_squash` in `/etc/exports` maps remote client UID 0 requests down to unprivileged `nobody`, blocking cross-host root takeover.',
        ],
        nonExamples: [
          'Creating a DHCP Exclusion range for a network printer expecting the DHCP server to assign that address to the printer automatically.',
          'Using `no_root_squash` on Linux NFS exports or polling core servers with SNMPv1 `public` community strings over cleartext UDP/161.',
        ],
        misconception:
          'Candidates often think **DNSSEC** encrypts DNS lookups like HTTPS; DNSSEC provides **cryptographic signature validation** against forged/poisoned records—confidentiality requires DNS-over-HTTPS (DoH) or DNS-over-TLS (DoT).',
        dataRows: [
          ['Time, AD & DNS', 'NTP Stratum (PDC Emulator root, <=5m Kerberos skew) · DNS SRV (AD lookup) · DNSSEC (integrity)', 'Assuming DNSSEC encrypts query payloads or ignoring PDC Emulator NTP drift'],
          ['DHCP, Logging & Telemetry', 'DHCP Reservation (MAC->IP) + Failover · Centralized TLS Syslog · SNMPv3 authPriv', 'Confusing DHCP Exclusions with Reservations or running cleartext SNMPv1/v2c'],
          ['File, Print & Edge Ports', 'Windows = strictest(Share, NTFS) · NFS = root_squash · SSH 22, RDP 3389, LDAPS 636 · RODC branch', 'Using no_root_squash or assuming NTFS Modify overrides a Read-only SMB Share'],
        ],
        retrieval: [
          'Why does a 7-minute NTP clock drift on a Linux or Windows server break Active Directory Kerberos authentication?',
          'If a shared folder has SMB Share `Everyone: Read` and NTFS `Engineering: Full Control`, what can Engineering users do over the network?',
        ],
        transfer:
          'Kerberos clock skew -> **5 min (PDC Emulator NTP)**; Fixed DHCP IP -> **Reservation**; Strictest wins -> **SMB ∩ NTFS**; Block remote NFS root -> **`root_squash`**; Secure SNMP -> **SNMPv3 `authPriv`**.',
        check: {
          prompt: 'Which DNS resource record type allows domain-joined hosts to locate Active Directory LDAP and Kerberos services by priority and port?',
          choices: [
            'SRV record',
            'Reverse PTR pointer record',
            'SMTP MX exchanger record',
            'Arbitrary TXT string record',
          ],
          answerIndex: 0,
          rationale: 'DNS SRV records advertise service hostnames, priorities, weights, and TCP/UDP ports such as _ldap._tcp and _kerberos._tcp for Active Directory discovery.',
        },
      },
      {
        heading: 'Virtualization & Containers — Type 1 Hypervisors, vCPU Overcommitment, Memory Ballooning, vSwitches, Snapshots & Live Migration',
        keyTerms: ['type 1 bare metal hypervisor', 'vcpu overcommitment cpu ready', 'memory ballooning guest tools', 'vm snapshots delta disk bloat', 'containers shared kernel persistent volume'],
        content:
          'Datacenter virtualization runs on **Type 1 bare-metal hypervisors** (ESXi, Hyper-V, KVM) directly atop physical hardware for minimal overhead and strict isolation, enhanced by **paravirtualized drivers** (`virtio`, VMXNET3, PVSCSI) that avoid slow legacy device emulation. Manage compute and memory carefully: calculate **vCPU overcommitment** (`Total vCPUs / Physical Cores` — e.g., `144 / 48 = 3:1`), and avoid oversizing single VMs (e.g., giving four VMs 16 vCPUs on a 16-core host triggers **CPU Ready / co-scheduling** stalls!). Under host RAM contention, the **Memory Ballooning** driver cooperates with guest integration tools to reclaim idle guest pages gracefully before slow host swapping. Inside hypervisor networking, **vSwitches** map 802.1Q VLAN port groups—keep **Promiscuous Mode OFF** on production switches to prevent sibling VM packet sniffing! Remember two golden operational rules: **VM Snapshots are NOT backups** (forgotten snapshots grow huge delta files that crush I/O and fill datastores), and enforce **VM-to-VM Anti-Affinity rules** so redundant app nodes never land on the same physical host. For zero-downtime hardware maintenance, **Live Migration** requires shared storage (or storage migration), dedicated fast migration networking, and **CPU masking (EVC / Processor Compatibility Mode)** across mixed CPU generations. Guard against **VM Escape** (hypervisor breakout) and **VM Sprawl** (untracked zombie VMs). Finally, **OCI/Docker Containers** share the host OS kernel via Linux **namespaces** and **cgroups** for millisecond startup—always attach **persistent named volumes** for stateful databases.',
        examples: [
          'Anti-affinity & live migration: Placing an Anti-Affinity rule between `Web-01` and `Web-02` guarantees they run on separate physical hosts, while enabling EVC CPU masking allows zero-downtime Live Migration across mixed Intel generations.',
          'vCPU right-sizing vs. co-scheduling: Trimming four oversized 16-vCPU VMs down to 4 vCPUs on a 16-core host drops CPU Ready wait time from 28% down below 2%, speeding up response latency immediately.',
          'Stateful container persistence: Mounting a named Docker/CSI persistent volume to `/var/lib/postgresql/data` preserves database commits across container upgrades instead of losing everything inside ephemeral overlay layers.',
        ],
        nonExamples: [
          'Leaving a pre-upgrade VM snapshot open for four months as a "long-term backup," filling the SAN datastore with massive delta files.',
          'Enabling Promiscuous Mode globally on a production vSwitch, allowing any compromised VM on that port group to sniff neighbor VM traffic.',
        ],
        misconception:
          'Candidates frequently equate **VM Snapshots** with backups or assume giving a slow VM *more* vCPUs always speeds it up; snapshots depend on the same base disk and degrade I/O over time, while oversized vCPU counts cause hypervisor co-scheduling (**CPU Ready**) delays.',
        dataRows: [
          ['Hypervisor Compute & RAM', 'Type 1 bare-metal · Paravirtual drivers (virtio/VMXNET3) · Ballooning reclaims idle guest RAM', 'Oversizing VM vCPUs causing CPU Ready co-scheduling stalls'],
          ['Networking, HA & Snapshots', 'vSwitch VLANs (Promiscuous OFF) · Anti-Affinity separates pairs · EVC enables mixed Live Migration', 'Treating VM snapshots as backups or forgetting to commit/delete old delta chains'],
          ['Security & Containers', 'VM Escape = breakout · VM Sprawl = untracked bloat · Containers share kernel + Persistent Volumes', 'Storing production database tables inside ephemeral container overlay layers or tmpfs'],
        ],
        retrieval: [
          'Why can assigning 16 vCPUs to each of four VMs on a 16-core physical host make performance WORSE instead of better?',
          'How do containers differ fundamentally from full virtual machines, and how must stateful databases persist data inside containers?',
        ],
        transfer:
          'Reclaim idle VM RAM -> **Balloon driver**; Keep redundant VMs apart -> **Anti-Affinity**; Mixed CPU live migration -> **EVC masking**; Snapshots -> **short-lived deltas, NOT backups**; Stateful container -> **Persistent Volume**.',
        check: {
          prompt: 'Which hypervisor cluster scheduling policy ensures two redundant web server VMs never execute on the same physical host simultaneously?',
          choices: [
            'Anti-Affinity rule',
            'Host pinning affinity rule',
            'Thin disk overcommitment cap',
            'Promiscuous port group mode',
          ],
          answerIndex: 0,
          rationale: 'A VM-to-VM Anti-Affinity rule forces the cluster scheduler to keep redundant virtual machines separated onto distinct physical servers for hardware fault resilience.',
        },
      },
      {
        heading: 'High Availability & Clustering — Active-Active vs. Active-Passive, Heartbeat/Quorum, Load Balancers & NIC Teaming/LACP 802.3ad',
        keyTerms: ['cluster quorum floor n over 2 plus 1', 'split brain witness stonith fencing', 'dual active versus active standby clustering', 'lacp 802 3ad mlag single flow cap', 'vrrp keepalived l7 health check'],
        content:
          'High availability eliminates single points of failure across network uplinks, load balancers, and clustered compute nodes. **Active-Active** clusters serve live workloads across every node concurrently (scaling throughput + resilience), whereas **Active-Passive** keeps standby nodes idle awaiting failover. Every quorum-based cluster obeys strict majority vote math: **`Quorum = floor(N / 2) + 1`**. Always deploy **odd** voting counts (`3` nodes -> `2` votes, survives `1`; `5` nodes -> `3` votes, survives `2`; `7` nodes -> `4` votes, survives `3`)—a `4`-node cluster needs `3` votes and still survives only `1` failure (same as 3 nodes!). For **2-node** failover clusters, add a **3rd voting Witness** (file share/disk/cloud) AND configure **STONITH fencing** (power-off via IPMI/PDU) plus a **dedicated heartbeat VLAN** so network saturation never causes false failovers or **split-brain** shared-disk corruption. At Layer 2, **IEEE 802.3ad (LACP)** NIC teaming across an **MLAG/stacked switch pair** delivers switch-redundant aggregate throughput (`4 × 10 Gbps = 40 Gbps` across flows, while **any single TCP flow caps at 10 Gbps** to prevent out-of-order packets); when upstream switches are unstacked, Linux **`active-backup` (mode 1)** gives switch-independent failover. At Layer 4/7, eliminate load-balancer SPOFs with **VRRP (Keepalived)** floating VIPs, verify app health via **Layer 7 `/healthz` HTTP 200** checks, drain active sessions gracefully before patching, use **Least Connections** for variable-length sessions, and apply **sticky sessions** only as a temporary workaround for local in-memory state.',
        examples: [
          'Odd vs. even quorum math: A 5-node cluster requires `floor(5/2)+1 = 3` votes (`2` simultaneous failures tolerated); a 7-node cluster requires `4` votes (`3` failures tolerated); a 2-node cluster + 1 witness forms 3 total votes (`quorum = 2`), defeating split-brain.',
          'LACP aggregate vs. single-flow speed: Four `10 Gbps` NICs bonded via 802.3ad LACP across an MLAG switch pair carry `40 Gbps` aggregate across many clients while capping any single TCP transfer at `10 Gbps`.',
          'Zero-downtime patching with VRRP + drain: Two Keepalived VRRP load balancers share a floating VIP while L7 `/healthz` probes and graceful connection draining allow rolling reboots across backend web servers with zero dropped user requests.',
        ],
        nonExamples: [
          'Running a 2-node shared-SAN failover cluster with zero quorum witness and zero STONITH fencing, risking instant split-brain LUN corruption if the heartbeat cable snaps.',
          'Plugging all four LACP-teamed NICs into one single top-of-rack switch, leaving the entire server offline whenever that switch reboots.',
        ],
        misconception:
          'Candidates frequently think **LACP 802.3ad** doubles or quadruples a *single* TCP transfer (expecting 40 Gbps from one file copy across 4×10G links) or think a 4-node cluster survives 2 failures; LACP hashes per flow (10 Gbps max per single flow), and 4 nodes still survive only 1 failure (`quorum = 3`).',
        dataRows: [
          ['Quorum & Fencing', 'Quorum = floor(N/2)+1 · Always odd (3->1, 5->2, 7->3) · 2-node + Witness + STONITH + dedicated heartbeat', 'Deploying 4-node clusters expecting 2-node fault tolerance or omitting STONITH'],
          ['NIC Teaming & LACP', '802.3ad LACP across MLAG = N×Link agg (1×Link per flow) · Mode 1 active-backup for unstacked switches', 'Expecting 40 Gbps from a single TCP flow over 4×10G LACP or teaming into one switch'],
          ['Load Balancing & VRRP', 'VRRP/Keepalived VIP · Least Connections · L7 HTTP 200 health probe · Graceful connection drain', 'Using L4 TCP-open checks that miss HTTP 500 bugs or killing nodes without draining'],
        ],
        retrieval: [
          'How many votes does a 5-node cluster require for quorum, and why is a 4-node cluster inferior to a 3-node or 5-node cluster?',
          'If four 10 Gbps NICs are bonded with LACP 802.3ad, what is the maximum aggregate multi-client bandwidth versus single-TCP-stream speed?',
        ],
        transfer:
          'Quorum -> **`floor(N/2)+1`** (odd nodes); 2-node split-brain fix -> **Witness + STONITH**; LACP 4×10G -> **40G agg / 10G single flow**; Floating LB VIP -> **VRRP**; Unstacked switch failover -> **active-backup**.',
        check: {
          prompt: 'How many surviving voting nodes are required to maintain majority quorum in a 7-node high-availability cluster?',
          choices: [
            '4 nodes',
            '3 nodes minimum threshold',
            '5 nodes under strict rules',
            '6 nodes excluding witness',
          ],
          answerIndex: 0,
          rationale: 'Standard majority quorum equals floor(N / 2) + 1; for 7 nodes, floor(7 / 2) + 1 = 3 + 1 = 4 online voting nodes, allowing up to 3 simultaneous failures.',
        },
      },
      {
        heading: 'Scripting, Automation & Lifecycle — Bash/PowerShell Scripts, Configuration Management, Patching, Licensing & Asset Documentation',
        keyTerms: ['idempotency configuration drift', 'ansible agentless ssh winrm vs puppet', 'bash set euo pipefail cron syntax', 'powershell object pipeline invoke command', 'staged patching cmdb runbook eol controls'],
        content:
          'Repeatable automation and lifecycle discipline keep large server fleets secure, auditable, and compliant. Write **idempotent** scripts and desired-state playbooks—re-running them produces the exact same compliant state without duplicating lines or breaking services. On Linux, harden Bash scripts with `set -euo pipefail` (stop on errors, undefined variables, and broken pipes) and schedule jobs via 5-field **cron** (`minute hour dom month dow` — e.g., `30 2 * * *` runs nightly at 02:30 AM). On Windows, leverage object-oriented **PowerShell** pipelines (`|`) and **`Invoke-Command`** for parallel fleet execution over WinRM. Scale configuration across hundreds of hosts via **Ansible** (agentless push over SSH/WinRM) or **Puppet/Chef** (agent-based pull), storing all playbooks and configs in **Git** for peer review, audit history, and instant rollback. Govern fleet lifecycles end-to-end: deploy patches in **staged rings** (dev/staging -> backups/snapshots -> canary -> production waves) using internal mirrors (**Red Hat Satellite / WSUS**) for air-gapped fleets; right-size **Windows Server Datacenter** (unlimited VMs per fully licensed core host) vs. **Standard** (2 VMs per license pack); maintain an accurate **CMDB** (locations, serials, warranties, dependencies) and step-by-step **SOP Runbooks**; wrap unavoidable **End-of-Life (EOL)** servers in strict compensating controls (VLAN isolation, tight firewalls, SIEM monitoring); and follow a formal **decommissioning checklist** (archive, AD/DNS/CMDB cleanup, license reclamation, media sanitization).',
        examples: [
          'Safe Bash & PowerShell automation: Adding `set -euo pipefail` stops a script cleanly before `rm -rf "$UNSET_VAR/"` can ever execute, while `Invoke-Command -ComputerName $servers` checks and restarts stopped Windows services across 20 hosts in seconds.',
          'Windows Server core licensing crossover: Licensing all physical cores on a dense 20-VM hypervisor host with **Windows Server Datacenter** edition grants unlimited Windows guest VMs far more cheaply than stacking ten separate 2-VM Standard licenses.',
          'Air-gapped patch management: Mirroring vetted RPMs through Red Hat Satellite / Foreman or local WSUS stages dev/prod patch rings across 250 isolated servers without exposing any node directly to the internet.',
        ],
        nonExamples: [
          'Deploying freshly released Tuesday OS patches simultaneously to all 80 production servers without staging validation or rollback snapshots.',
          'Retiring an old server by simply pulling its power cord while leaving stale DNS records, Active Directory computer objects, paid licenses, and unsanitized disks behind.',
        ],
        misconception:
          'Candidates sometimes believe **Windows Server Datacenter edition** eliminates the need for Client Access Licenses (CALs) or that **Ansible** requires a background daemon on every target Linux host; CALs remain separately required for domain users, and Ansible is specifically **agentless** over SSH/WinRM.',
        dataRows: [
          ['Scripting & Config Mgmt', 'Idempotent desired state · Bash set -euo pipefail + cron · PowerShell Invoke-Command · Ansible (SSH/WinRM) vs Puppet (agent)', 'Writing non-idempotent append scripts or skipping Git version control'],
          ['Patching & Licensing', 'Dev -> Backup -> Staged Prod Waves · Air-gapped Satellite/WSUS · Win Datacenter = unlimited VMs', 'Pushing untested patches fleet-wide or assuming Datacenter waives user CALs'],
          ['CMDB, EOL & Decommission', 'CMDB asset tracking + SOP Runbooks · EOL compensating VLAN isolation · Full decommission checklist', 'Leaving stale AD/DNS objects or unsanitized disks during server retirement'],
        ],
        retrieval: [
          'What exact safeguard does placing `set -euo pipefail` at the top of a Linux Bash automation script provide?',
          'When is Windows Server Datacenter edition more cost-effective than Windows Server Standard edition on a hypervisor host?',
        ],
        transfer:
          'Safe re-runs -> **Idempotency**; Agentless push -> **Ansible**; Remote Windows parallel -> **`Invoke-Command`**; `30 2 * * *` -> **02:30 daily**; Dense Windows VMs -> **Datacenter edition**; EOL server -> **microsegment + tighten firewall + SIEM**.',
        check: {
          prompt: 'Which configuration management tool pushes idempotent server configurations agentlessly over standard SSH and WinRM connections?',
          choices: [
            'Ansible',
            'Nagios monitoring daemon',
            'Sysprep imaging utility',
            'WDS network boot server',
          ],
          answerIndex: 0,
          rationale: 'Ansible connects from a control node directly over SSH (Linux) or WinRM (Windows) to enforce idempotent desired state with zero persistent agent installed on target servers.',
        },
      },
    ],
  },
  {
    unit: 3,
    title: 'Chapter 3: Server Security, Hardening & Disaster Recovery',
    summary:
      'Enforce physical datacenter controls (mantraps, physical MFA, rack locks, slab-to-slab cages, CCTV, chassis intrusion switches, clean-agent fire suppression, fail-safe vs. fail-secure doors, EPO guards, and environmental sensors); harden firmware and OS stacks (UEFI Secure Boot, TPM 2.0, CIS Benchmarks, attack-surface reduction, host firewalls, SELinux/AppArmor, `/tmp` mount flags, FIM, and application allowlisting); secure identities and cryptography (RBAC, PAM JIT, LAPS, gMSA, Kerberos TGT, SSH keys, LDAPS, TLS 1.3/mTLS, SAN certificates, BitLocker/LUKS, and NBDE); uphold data retention, Legal Hold, and NIST SP 800-88 sanitization (Clear/Purge/Destroy, Cryptographic Erase, SSD vs. HDD rules); and engineer backups and DR (Full/Incremental/Differential/Synthetic math, 3-2-1-1-0, VSS, Cold/Warm/Hot sites, RTO+WRT<=MTD, and verified restores).',
    sections: [
      {
        heading: 'Physical Datacenter Security — Mantraps, Biometrics, Badge Access, Rack Locks, CCTV, Intrusion Switches & Environmental Sensors',
        keyTerms: ['mantrap vestibule physical mfa', 'rack locks slab to slab cages', 'chassis intrusion switch bmc sel', 'clean agent fire suppression epo', 'biometric far frr fail safe secure'],
        content:
          'Logical server hardening fails instantly if an intruder can walk up to a rack, pull a hard drive, or boot a live USB stick. Layered **physical datacenter security** begins at the perimeter with **access control vestibules (mantraps)** whose dual interlocking doors stop tailgating, paired with true **physical MFA** combining distinct factors—such as an **RFID smart badge** (possession) plus a **biometric scanner** (inherence; know that tightening matching sensitivity lowers **FAR** [impostors admitted] while raising **FRR** [legitimate staff rejected]). Inside the facility, extend colocation cage walls **slab-to-slab** (from sub-floor beneath raised tiles up to structural ceiling deck) to block crawl-over bypasses, secure individual cabinets with **rack locks**, require **visitor logs plus continuous escort** for contractors, disable front USB ports with UEFI locks + physical port blockers, and stage retired servers inside locked camera-monitored cages. Monitor physical events via **CCTV** across all doors and aisles, **chassis intrusion switches** wired to standby BMC power (logging lid removal even while powered off), and SNMP-alerted **environmental sensors** (temperature, humidity, sub-floor water-leak ropes). Protect life and hardware using **clean-agent gaseous fire suppression** (FM-200 / Novec 1230, zero conductive water damage) or dry-pipe pre-action sprinklers, guarded flip-cover **Emergency Power Off (EPO)** buttons, and properly matched **fail-safe** (unlocks on power loss for human egress) versus **fail-secure** (stays locked to protect assets) doors.',
        examples: [
          'True physical 2FA vs. fake 2FA: Pairing an RFID smart card with a palm-vein or fingerprint reader combines two distinct categories (possession + inherence), whereas swiping two badges or entering two PINs repeats a single factor.',
          'Defense-in-depth inside shared rooms: Locking individual cabinets, disabling front USB ports in UEFI, and enabling chassis intrusion switches stops visiting contractors from tampering with adjacent production racks.',
          'Biometric threshold tuning: Raising matching strictness on a financial vault scanner decreases False Acceptance Rate (FAR) while raising False Rejection Rate (FRR), balanced around the Crossover Error Rate (CER).',
        ],
        nonExamples: [
          'Stopping colocation wire-mesh cage walls at the drop ceiling, letting intruders climb over ceiling tiles or crawl under raised floor tiles into adjacent cages.',
          'Pointing aisle CCTV cameras straight at administrator console keyboards/monitors or leaving an uncovered Emergency Power Off button where a passing cart can bump it.',
        ],
        misconception:
          'Candidates often invert **fail-safe** and **fail-secure** door locks; remember **fail-SAFE = human SAFEty** (unlocks on power loss for emergency exit), whereas **fail-SECURE = asset SECURity** (remains locked during outages).',
        dataRows: [
          ['Perimeter & Rack Controls', 'Mantrap stops tailgating · Physical MFA (Badge + Biometric) · Slab-to-slab cages · Individual rack locks', 'Using two RFID cards thinking it is 2FA or stopping cage walls at drop-ceiling tiles'],
          ['Detection & Environment', 'Chassis intrusion switch (logs even powered off) · Aisle/door CCTV · Water/temp/humidity alerts', 'Assuming chassis intrusion switches only work when the OS is booted and online'],
          ['Fire, EPO & Lock Safety', 'Clean-agent gas (FM-200/Novec) · Guarded flip-cover EPO · Fail-safe (egress) vs Fail-secure (vault)', 'Confusing fail-safe with fail-secure or deploying standard wet-pipe sprinklers over racks'],
        ],
        retrieval: [
          'What happens to a fail-safe door lock versus a fail-secure door lock when building electrical power fails completely?',
          'How does tightening a biometric scanner sensitivity threshold affect False Acceptance Rate (FAR) versus False Rejection Rate (FRR)?',
        ],
        transfer:
          'Stop tailgating -> **Mantrap**; Lid opened while powered off -> **Chassis intrusion switch**; Human safety unlock -> **Fail-safe**; Fire without water damage -> **Clean-agent suppression**; Stricter biometric -> **FAR down, FRR up**.',
        check: {
          prompt: 'Which physical datacenter entryway mechanism interlocks two doors sequentially so only one verified person passes inside without tailgating?',
          choices: [
            'Mantrap vestibule',
            'Standard spring office latch',
            'Passive motion hallway lamp',
            'Unmanned paper visitor sheet',
          ],
          answerIndex: 0,
          rationale: 'An access control vestibule (mantrap) interlocks outer and inner doors so the inner door remains locked until the outer door closes and single-person authorization completes.',
        },
      },
      {
        heading: 'Server OS & Firmware Hardening — UEFI Secure Boot, TPM, CIS Benchmarks, Service Minimization, Host Firewalls & SELinux/AppArmor',
        keyTerms: ['uefi secure boot tpm 2 0 pcr', 'cis benchmarks attack surface reduction', 'host firewall east west microsegmentation', 'selinux enforcing permissive apparmor', 'tmp noexec nosuid fim allowlisting'],
        content:
          'Hardening locks down every layer from silicon firmware to userspace daemons before a server ever touches production traffic. At the hardware root of trust (**NIST SP 800-193**), set a strong **UEFI password**, remove USB/CD-ROM from boot order, apply vendor-signed **UEFI/BMC/NIC/RAID firmware updates**, enable **UEFI Secure Boot** (validating cryptographic signatures on bootloaders and kernels against NVRAM keys), and leverage **TPM 2.0** silicon (storing sealed encryption keys and measuring boot integrity via PCR hashes). Apply consensus baselines (**CIS Benchmarks / DISA STIGs**) to harden OS configs, audit open sockets with `ss -tulnp`, and practice **attack surface reduction** by stopping, disabling, and uninstalling unused services (Telnet, FTP, CUPS). Keep **host firewalls** (`nftables`/`firewalld`, Windows Defender Firewall) active even behind perimeter firewalls to stop **east-west lateral movement** inside the same VLAN. Enforce Mandatory Access Control via **SELinux Enforcing** (RHEL-family; use **Permissive** temporarily to inspect AVC logs in `/var/log/audit/audit.log`—never leave Disabled!) or **AppArmor** (Ubuntu/Debian), mount `/tmp` with **`noexec,nosuid,nodev`**, harden `sshd_config` (testing with `sshd -t` and a second live session before closing!), harden kernel `sysctl` (`tcp_syncookies=1`, `ip_forward=0`), deploy **File Integrity Monitoring (FIM)** (`AIDE`/Wazuh) plus EDR, and enforce **Application Allowlisting** (WDAC/AppLocker) on Windows Server.',
        examples: [
          'Safe SSH hardening cutover: Setting `PermitRootLogin no` and `PasswordAuthentication no` in `/etc/ssh/sshd_config`, validating with `sshd -t`, reloading `sshd`, and confirming key login in a second terminal prevents remote lockout.',
          'MAC daemon confinement: Keeping SELinux in Enforcing mode blocks a compromised `httpd` web worker from reading `/etc/shadow` even if an attacker gains web-process code execution.',
          'Stopping `/tmp` exploit staging: Adding `noexec,nosuid,nodev` to the `/tmp` line in `/etc/fstab` blocks attackers from dropping and launching binary payloads from world-writable temporary storage.',
        ],
        nonExamples: [
          'Disabling SELinux or turning off the host firewall completely on internal VLAN servers simply because a corporate perimeter firewall exists at the internet edge.',
          'Moving plaintext Telnet (`TCP/23`) to port `2323` as "hardening" instead of removing Telnet and enforcing SSH key authentication.',
        ],
        misconception:
          'Candidates often confuse **SELinux Permissive** with **Disabled**; Permissive logs every policy violation cleanly to `audit.log` without breaking services so you can fix labels (`restorecon`) and return to Enforcing, whereas Disabled turns off labeling completely and requires a full filesystem relabel on reboot.',
        dataRows: [
          ['Firmware & Boot Integrity', 'UEFI Secure Boot (signed boot/kernel) · TPM 2.0 (keys + PCRs) · Signed BMC/RAID firmware updates', 'Neglecting BMC/UEFI firmware patching or leaving USB first in boot order'],
          ['OS Baselines & MAC', 'CIS/STIG baselines · Remove Telnet/FTP/CUPS · SELinux Enforcing (RHEL) / AppArmor (Ubuntu) · /tmp noexec,nosuid,nodev', 'Leaving SELinux Disabled or mounting /tmp read-only (ro) breaking apps'],
          ['Firewalls, FIM & Allowlist', 'Host firewall stops east-west lateral pivot · FIM (AIDE) detects file tampering · WDAC/AppLocker blocks rogue EXEs', 'Dropping host firewalls inside LANs or rebooting after sshd_config edits without sshd -t'],
        ],
        retrieval: [
          'Why must host firewalls remain enabled on datacenter servers even when an enterprise perimeter firewall protects the network edge?',
          'What three `/etc/fstab` mount flags harden Linux `/tmp` without breaking normal temporary file writes?',
        ],
        transfer:
          'Signed boot chain -> **UEFI Secure Boot**; Hardware sealed keys -> **TPM 2.0**; East-west pivot block -> **Host firewall**; RHEL MAC -> **SELinux**; Ubuntu MAC -> **AppArmor**; Detect binary tampering -> **FIM**.',
        check: {
          prompt: 'Which Linux kernel Mandatory Access Control framework is natively used on Ubuntu and Debian servers to confine daemons via path-based profiles?',
          choices: [
            'AppArmor',
            'GRUB2 boot loader manager',
            'LVM2 volume pool daemon',
            'Netplan interface builder',
          ],
          answerIndex: 0,
          rationale: 'AppArmor enforces path-based Mandatory Access Control security profiles natively on Ubuntu, Debian, and SUSE Linux servers to confine daemon permissions.',
        },
      },
      {
        heading: 'Identity, Access & Cryptography — RBAC, Least Privilege, MFA, PAM, Kerberos/SSH Keys, TLS Certificates & Data-at-Rest Encryption',
        keyTerms: ['rbac pam jit laps gmsa', 'kerberos tgt ssh ed25519 keys', 'tls 1 3 mtls san certificate renewal', 'bitlocker luks nbde clevis tang', 'separation of duties ldaps starttls'],
        content:
          'Modern server security eliminates shared static passwords and protects data both in transit and at rest. Govern human access with **RBAC** job-function groups, **Least Privilege**, **Separation of Duties (SoD)** (sysadmins cannot erase SIEM audit logs), named accounts + **`sudo`** (non-repudiation), and **Privileged Access Management (PAM)** providing Just-in-Time (JIT) MFA elevation, automatic credential rotation, and session recording. Eliminate standing shared local passwords across Windows servers via **Windows LAPS** (unique auto-rotated local Admin password per host), and run Windows background services under **Group Managed Service Accounts (gMSA)** (automatic 240-char password rotation every 30 days). Understand core authentication protocols: **Kerberos** issues time-limited **TGTs** from the KDC for domain SSO, **SSH key authentication (`Ed25519` / `RSA-4096`)** defeats brute-force password attacks, and **LDAPS (TCP/636) / LDAP+StartTLS** stops cleartext credential sniffing. Protect network services with **TLS 1.2/1.3** (AEAD forward-secret ciphers; disable TLS 1.0/1.1/SSLv3/RC4), use **Subject Alternative Name (SAN)** extensions for multi-hostname X.509 certs, automate renewal (ACME / PKI Auto-Enrollment) to avoid sudden expiration outages, and deploy **Mutual TLS (mTLS)** when both service endpoints must prove X.509 identity. Finally, encrypt disks at rest via **BitLocker** (Windows) and **LUKS/`dm-crypt`** (Linux), pairing headless datacenter hosts with **Network-Bound Disk Encryption (NBDE via Clevis + Tang)** or **BitLocker Network Unlock** for unattended trusted-LAN reboots.',
        examples: [
          'Stopping Pass-the-Hash lateral movement: Enabling Windows LAPS randomizes a unique local Administrator password per server stored securely in Active Directory, while PAM brokering eliminates standing Domain Admin logins.',
          'Headless datacenter disk encryption: Pairing Linux LUKS full-disk encryption with Clevis + Tang (NBDE) lets servers reboot unattended inside the secure datacenter VLAN while keeping stolen drives cryptographically locked outside.',
          'Zero-trust service identity: Enforcing mTLS with TLS 1.3 and SAN certificates ensures both the API gateway and backend payment server verify each other cryptographically and auto-renew before expiry.',
        ],
        nonExamples: [
          'Running production SQL services under a permanent Domain Admin user account or reusing one static local Administrator password across 500 servers.',
          'Relying solely on a deprecated Common Name (CN) field without SAN entries or leaving TLS 1.0/RC4 enabled on public HTTPS listeners.',
        ],
        misconception:
          'Candidates often think full-disk encryption on headless rack servers forces an operator to type a boot passphrase on every patch reboot; **NBDE (Clevis/Tang)** on Linux and **BitLocker Network Unlock / TPM** on Windows unlock volumes automatically inside the trusted datacenter network while still protecting stolen disks.',
        dataRows: [
          ['Identity & Privilege', 'RBAC + Least Privilege + SoD · PAM (JIT/MFA) · LAPS (unique local Admin) · gMSA (auto-rotated svc)', 'Reusing one static local Administrator password or running services as Domain Admin'],
          ['Auth & Transport Crypto', 'Kerberos TGT · SSH Ed25519 keys · LDAPS 636/StartTLS · TLS 1.2/1.3 + SAN certs + mTLS', 'Leaving TLS 1.0/1.1 enabled, ignoring cert expiry, or relying on legacy CN without SAN'],
          ['Data-at-Rest Encryption', 'BitLocker (Windows) · LUKS/dm-crypt (Linux) · NBDE (Clevis+Tang) / Network Unlock for headless boot', 'Storing plaintext decryption keys inside an unencrypted /boot partition'],
        ],
        retrieval: [
          'How do Windows LAPS and Group Managed Service Accounts (gMSA) eliminate two distinct static-password risks across enterprise servers?',
          'How does Network-Bound Disk Encryption (NBDE via Clevis + Tang) protect stolen drives without blocking unattended patch reboots?',
        ],
        transfer:
          'Unique local Admin passwords -> **LAPS**; Auto-rotated Windows service account -> **gMSA**; JIT MFA elevation -> **PAM**; Mutual X.509 auth -> **mTLS**; Multi-domain cert -> **SAN**; Headless LUKS unlock -> **NBDE (Clevis+Tang)**.',
        check: {
          prompt: 'Which Active Directory account type automatically generates and rotates complex 240-character passwords for background Windows services across server clusters?',
          choices: [
            'gMSA account',
            'Built-in local Guest account',
            'Interactive Domain Admin user',
            'Unauthenticated NTLM anonymous',
          ],
          answerIndex: 0,
          rationale: 'A Group Managed Service Account (gMSA) automatically creates and rotates strong passwords every 30 days across authorized servers without manual updates or expiration outages.',
        },
      },
      {
        heading: 'Data Retention, Legal Hold & Media Sanitization — Degaussing, Shredding, Cryptographic Erasure & NIST SP 800-88',
        keyTerms: ['nist sp 800 88 clear purge destroy', 'cryptographic erase sed nvme sanitize', 'degaussing hdd fails on ssd', 'legal hold spoliation data classification', 'kyhd dmr certificate of destruction nvram'],
        content:
          'Data governance protects sensitive records from creation through final certified disposal. Start with **Data Classification** (Public, Internal, Confidential, Restricted) to drive encryption, access, and retention schedules (meeting statutory minimums while purging expired PII under GDPR/CCPA)—always remembering that a **Legal Hold (Litigation Hold)** immediately overrides and freezes routine deletion across primary disks, emails, and backups to prevent illegal evidence spoliation! When retiring or redeploying media, follow **NIST SP 800-88 Rev. 1** three tiers: **Clear** (logical overwrite protecting against simple keyboard recovery—often inadequate as Purge on SSDs because wear-leveling FTL hides remapped/over-provisioned flash cells), **Purge** (resists lab recovery while allowing internal reuse, using **Cryptographic Erase** destroying the AES Media Encryption Key on SEDs, firmware `NVMe Sanitize` / ATA Secure Erase, or **Degaussing** on magnetic media), and **Destroy** (physical shredding/disintegrating/pulverizing/incinerating—mandatory for electrically dead SSDs!). Remember two crucial rules: **Degaussing destroys magnetic HDDs (wiping factory servo tracks permanently) and LTO tapes, but does NOTHING to NAND flash SSDs**, and ALWAYS **verify** sanitization and archive a serial-numbered **Certificate of Destruction (CoD)**. Pair warranties with **Keep Your Hard Drive (KYHD / DMR)**, protect archives with **WORM** immutability, audit residual copies (backups/snapshots/swap), and factory-wipe **BMC/switch NVRAM** to clear stored keys and bind credentials before returning leased gear.',
        examples: [
          'SSD vs. HDD sanitization decision: An encrypted working NVMe SSD being redeployed internally uses **NIST Purge via Cryptographic Erase** (`nvme format --ses=2`) + verification; a dead SSD uses **NIST Destroy physical shredding** (<= 2 mm); never waste time degaussing SSDs!',
          'Litigation override: Receiving legal notice of a vendor dispute requires placing an immediate **Legal Hold** halting scheduled 3-year archive purges on all relevant shares and backup tapes.',
          'Complete lease-return hygiene: Beyond wiping drives (with KYHD/DMR for failed disks), factory-resetting iDRAC/iLO and switch NVRAM purges embedded LDAP bind passwords, SNMPv3 keys, and TLS private certificates.',
        ],
        nonExamples: [
          'Running retired NVMe SSDs through an electromagnetic HDD degausser assuming magnetic flux erases NAND flash cells.',
          'Accepting a bulk weight receipt from an e-waste recycler instead of a serial-numbered Certificate of Destruction matched against CMDB records.',
        ],
        misconception:
          'Candidates frequently assume **degaussing** works on all storage drives or lets a spinning HDD be formatted and reused afterward; degaussing has **zero effect on SSDs** and permanently kills spinning HDDs by erasing factory servo tracks.',
        dataRows: [
          ['NIST SP 800-88 Tiers', 'Clear = Logical overwrite · Purge = Crypto Erase / NVMe Sanitize / Degauss (mag) · Destroy = Shred/Incinerate', 'Assuming dd /dev/zero is a NIST Purge on wear-leveled SSDs'],
          ['HDD vs. SSD & NVRAM', 'Degauss = HDD/Tape ONLY (kills HDD permanently) · Dead SSD = Physical Shred · Wipe BMC/Switch NVRAM', 'Degaussing SSDs or forgetting stored TLS/LDAP credentials in BMC flash'],
          ['Legal, WORM & Custody', 'Legal Hold overrides routine deletion · WORM locks retention · KYHD/DMR + Serial-numbered CoD', 'Deleting records under litigation notice or shipping failed drives back without KYHD'],
        ],
        retrieval: [
          'Why is magnetic degaussing completely ineffective on retired NVMe SSDs, and what NIST SP 800-88 method should be used instead?',
          'How does a Legal Hold interact with an organization automated 3-year data retention purge policy?',
        ],
        transfer:
          'Working SED/SSD purge -> **Cryptographic Erase / NVMe Sanitize**; Dead SSD -> **Physical Shred (Destroy)**; Degauss -> **HDD/Tape only (never SSD)**; Lawsuit notice -> **Legal Hold**; Failed warranty drive -> **KYHD/DMR + CoD**.',
        check: {
          prompt: 'Which NIST SP 800-88 Purge technique renders a working Self-Encrypting SSD unrecoverable in seconds by permanently destroying its internal AES media key?',
          choices: [
            'Cryptographic Erase',
            'Magnetic coil degaussing pass',
            'Quick OS partition formatting',
            'Multi-pass logical zeroing',
          ],
          answerIndex: 0,
          rationale: 'Cryptographic Erase (CE) destroys and replaces the drive internal Media Encryption Key, rendering all user and hidden wear-leveled flash blocks mathematically unrecoverable instantly.',
        },
      },
      {
        heading: 'Backup & Disaster Recovery — Full/Incremental/Differential/Synthetic Backups, 3-2-1-1-0 Rule, Hot/Warm/Cold Sites, RTO/RPO & Restore Testing',
        keyTerms: ['full incremental differential synthetic math', 'cisa 3 2 1 1 0 immutable backup rule', 'rto rpo wrt mtd continuity budget', 'cold warm hot site sync distance limit', 'vss quiesce isolated restore drills bmr'],
        content:
          'Disaster recovery turns catastrophic hardware loss, site outages, or ransomware into bounded, predictable recoveries. Master backup chain math for a Sunday Full (`F`) + `d` changed days (`Δ/day`): **Full** restores in `1` set (highest storage); **Incremental** clears the archive bit, stores minimum space (`F + d·Δ`), and requires **`1 + d` sets** in sequence to restore (slowest restore, fragile chain); **Differential** preserves the archive bit, grows cumulatively (`F + Δ·d(d+1)/2`), and restores in exactly **`2` sets** (Full + latest Differential); and **Synthetic Full** merges prior Full + Incrementals on the backup server without scanning production. Follow CISA **3-2-1-1-0**: `3` copies, `2` media types, `1` off-site, `1` offline/air-gapped or WORM-immutable (off-domain credentials + MFA so compromised Domain Admins cannot wipe backups!), and `0` errors verified via **isolated restore tests**. Quiesce live Windows databases/AD with **VSS writers**, and inject dissimilar storage/NIC drivers during **Bare-Metal Recovery (BMR)**. Budget continuity rigorously (**NIST SP 800-34**): **RPO** = max acceptable data loss (synchronous `RPO = 0` faces ~50–100 km fiber latency limits), **RTO** = infrastructure restore target, **WRT** = application validation/re-entry, and **`RTO + WRT <= MTD`**! Match site tiers to RTO (**Cold** = shell only, cheapest/slowest; **Warm** = racked hardware awaiting data restore; **Hot** = live replicated failover, fastest/costliest) and test via **Tabletop -> Parallel -> Full Interruption** drills.',
        examples: [
          'Incremental vs. Differential weekly math: On `1,000 GB` Full + `100 GB/day` for `6` days, Incremental uses `1,600 GB` total (`7` sets to restore Saturday) while Differential uses `3,100 GB` total (`2` sets to restore Saturday).',
          'Continuity budget equation: A `240-minute` MTD with `60 minutes` of Work Recovery Time (WRT) caps infrastructure RTO at `240 - 60 = 180 minutes` (`RTO + WRT <= MTD`).',
          'Defeating Domain Admin ransomware: Moving backup servers off the production Active Directory domain onto WORM-immutable / air-gapped storage with separate MFA prevents ransomware from wiping both primary servers and backups simultaneously.',
        ],
        nonExamples: [
          'Joining the primary backup NAS to the exact same Active Directory domain and granting Domain Admins write/delete access to all backup repositories.',
          'Assuming green "Backup Job Succeeded" emails guarantee recoverability without ever running isolated sandbox restore tests.',
        ],
        misconception:
          'Candidates often invert **Incremental** and **Differential** restore counts or confuse **RPO** with **RTO**; remember **D**ifferential = **2** sets (Full + latest Diff) with larger storage, **I**ncremental = **1 + days** sets with smallest storage, **RPO** = data loss point backward, and **RTO** = downtime forward.',
        dataRows: [
          ['Backup Chain Math', 'Incremental = min space (F+d·Δ), 1+d sets · Differential = larger (F+Δ·d(d+1)/2), 2 sets · Synthetic = repo merge', 'Restoring only Sunday Full + Thursday Incremental while skipping Mon-Wed'],
          ['3-2-1-1-0 & Consistency', '3 copies, 2 media, 1 offsite, 1 immutable/air-gapped (off-AD + MFA), 0 errors · Windows VSS quiesce', 'Joining backup storage to prod AD or equating RAID 6 with ransomware backups'],
          ['DR Sites & Continuity', 'RTO + WRT <= MTD · RPO (sync <50-100km) · Cold / Warm / Hot sites · Tabletop -> Parallel -> Full Cutover', 'Exceeding MTD by forgetting WRT or skipping dissimilar-hardware BMR drivers'],
        ],
        retrieval: [
          'If Sunday Full runs and a server crashes Friday morning (after Thursday night backup), how many sets restore an Incremental vs. Differential chain?',
          'Given an MTD of 4 hours (240 minutes) and WRT of 60 minutes, what is the maximum allowable RTO?',
        ],
        transfer:
          'Incremental restore -> **`1 + days`**; Differential restore -> **`2`**; Budget -> **`RTO + WRT <= MTD`**; Ransomware defense -> **Off-AD + WORM/Air-gap (3-2-1-1-0)**; Live SQL/AD snapshot -> **VSS**; Zero prod outage test -> **Parallel DR test**.',
        check: {
          prompt: 'How many total backup sets must be restored on Friday morning after a Sunday Full and Monday through Thursday nightly Differential backups?',
          choices: [
            '2 sets',
            '5 sequential incremental sets',
            '4 daily weekday volumes',
            '6 combined archive tapes',
          ],
          answerIndex: 0,
          rationale: 'Because each Differential backup captures all changes since the last Full backup, restoring requires only 2 sets: the Sunday Full plus the latest Thursday Differential.',
        },
      },
    ],
  },
  {
    unit: 4,
    title: 'Chapter 4: Server Troubleshooting & Performance Diagnostics',
    summary:
      'Execute the six-step CompTIA troubleshooting methodology with single-variable testing, divide-and-conquer isolation, performance baselines, CAB/eCAB change control, and blameless RCAs; diagnose physical faults via POST codes, BMC SEL, correctable vs. uncorrectable ECC errors, thermal throttling, PSU/VRM failures, CMOS batteries, and dual-BIOS recovery; resolve storage incidents spanning SMART alerts, degraded RAID rebuilds, dead cache batteries, LUN masking, MPIO paths, inode exhaustion, open deleted descriptors, and `fsck`; isolate network problems covering gateways, duplex mismatches, MTU 9000 blackholes, 802.1Q VLAN tags, CIDR sizing, asymmetric routing, `ss`/`tcpdump`/`traceroute`, and `TIME_WAIT` exhaustion; and fix OS boot, kernel panics/BSOD, OOM Killer, load averages, swap thrashing, zombie/D-state tasks, `ulimit`, `%st` steal time, and `kdump`.',
    sections: [
      {
        heading: 'Six-Step CompTIA Troubleshooting Methodology, Root Cause Isolation, Documentation & Change Control',
        keyTerms: ['six step comptia troubleshooting cycle', 'single variable testing divide conquer', 'performance baseline cab rollback plan', 'emergency ecab change control', 'blameless post mortem rca'],
        content:
          'Disciplined troubleshooting eliminates guesswork and prevents outages from spiraling worse during crisis response. Master the **Six-Step CompTIA Troubleshooting Methodology** in exact order: **(1) Identify the problem** (gather info, ask scope—one user vs. VLAN vs. global, review recent maintenance changes, duplicate safely, **back up critical data first**); **(2) Establish a theory of probable cause** (question the obvious; use **divide-and-conquer / half-split** across multi-tier stacks); **(3) Test the theory** (test **one variable at a time** with non-disruptive checks like `ethtool -S` / DOM optics before pulling cables; if disproved, loop back to Step 2 or escalate!); **(4) Establish a plan of action & implement** (secure CAB approval, maintain a verified **Rollback Plan**, pilot on a canary OU/wave before 1,200 servers—or use **Emergency CAB / eCAB** with retrospective documentation for active security/P1 outages); **(5) Verify full system functionality & implement preventative measures** (test full business workflows—never just ICMP ping—clean up temporary debug rules, roll fixes across sibling hosts); and **(6) Document findings, actions, outcomes, and lessons learned** (update CMDB, SOP runbooks, and conduct a **blameless Root Cause Analysis**). Always compare symptoms against recorded healthy **performance baselines** and push permanent fixes through configuration management to avoid silent drift.',
        examples: [
          'Recent-change triage: When 20 users lose ERP access at 09:05 AM right after a 09:00 AM maintenance window closes, auditing the 09:00 AM patch/ACL/DNS change log isolates root cause faster than inspecting hardware.',
          'Non-disruptive Step 3 validation: Checking `ethtool -S` CRC counters and switch DOM optical dBm levels proves a failing SFP+ transceiver before scheduling any physical cable pull.',
          'High-blast-radius Step 4 rollout: Before pushing a Group Policy fix to 1,200 servers, submit a CAB ticket with GPO rollback backup, verify on a small canary OU, and deploy in scheduled waves.',
        ],
        nonExamples: [
          'Applying three simultaneous untested fixes during an active outage so nobody knows which edit helped or broke another dependency.',
          'Verifying recovery with a single ICMP `ping` while leaving a temporary `ALLOW ANY` debug firewall rule enabled permanently.',
        ],
        misconception:
          'Candidates often think **Emergency Changes (eCAB)** skip documentation and review entirely; eCAB accelerates *upfront* approval for urgent containment while still mandating full retrospective ticketing, audit records, and post-incident review.',
        dataRows: [
          ['Steps 1-3 (Isolate)', '1: Identify (scope, recent changes, backup) · 2: Theory (divide-and-conquer) · 3: Test 1 variable (loop if false)', 'Rebooting blindly in Step 1 or changing 3 settings simultaneously'],
          ['Steps 4-6 (Fix & Learn)', '4: Plan + CAB + Rollback · 5: Verify full end-to-end + preventative fixes · 6: Document CMDB/runbook/RCA', 'Checking only ICMP ping in Step 5 or leaving debug rules open'],
          ['Governance & Baselines', 'Healthy performance baselines · Canary waves · eCAB for urgent containment · Blameless RCA', 'Making unlogged SSH snowflake edits that Ansible overwrites later'],
        ],
        retrieval: [
          'In the six-step CompTIA troubleshooting cycle, what should an administrator do immediately if testing disproves their hypothesis in Step 3?',
          'Why is verifying full end-to-end application functionality required in Step 5 instead of stopping after a successful ICMP ping?',
        ],
        transfer:
          'First step -> **Identify scope/changes/backup**; Theory false -> **Return to Step 2 or escalate**; Test discipline -> **1 variable at a time**; Multi-tier isolation -> **Divide-and-conquer**; Emergency fix -> **eCAB + retrospective docs**.',
        check: {
          prompt: 'If testing disproves your initial root-cause hypothesis during Step 3 of the troubleshooting cycle, what action must follow immediately?',
          choices: [
            'Form a new theory or escalate',
            'Implement three unrelated fixes together',
            'Close the incident ticket and document',
            'Reinstall the server operating system',
          ],
          answerIndex: 0,
          rationale: 'When Step 3 testing refutes the current hypothesis, disciplined troubleshooting loops back to Step 2 to establish a new probable cause or escalates the issue.',
        },
      },
      {
        heading: 'Hardware Failure Diagnostics — POST Beep/LED Codes, ECC Correctable vs. Uncorrectable Errors, Overheating, PSU/VRM Faults & Firmware Bugs',
        keyTerms: ['post beep led bmc sel triage', 'ecc correctable sbe versus uncorrectable mbe', 'thermal throttling heatsink shroud fan', 'psu input lost vrm capacitors cmos', 'dual bios crisis recovery firmware errata'],
        content:
          'Diagnosing bare-metal hardware faults starts non-invasively with the out-of-band **BMC System Event Log (SEL)** and front-panel **POST beep/LED codes** before ever opening the chassis lid. Distinguish **Correctable Single-Bit ECC Errors (SBE)** (transparently repaired in silicon, yet a high spike on one slot like `DIMM_A3` is a critical predictive warning to replace that DIMM during scheduled maintenance!) from **Uncorrectable Multi-Bit ECC Errors (MBE)** (triggers an immediate **Machine Check Exception / kernel panic / BSOD** fail-stop to prevent silent data corruption). Watch thermal clues carefully: cool 21°C ambient intake paired with 96°C CPU die temperature and 800 MHz throttling points straight to a loose heatsink, dried thermal paste, missing airflow shroud, or vacant hot-swap fan bay (always replace failed hot-swap fans within ~60 seconds to keep static air pressure sealed!). For power faults: check power cords and PDU-B outlets first on `"PSU 2 Input Lost"`, replace dead **CR2032 CMOS/RTC** batteries when cold power loss resets BIOS settings/clock, replace motherboards showing bulging **VRM capacitors** or `Vcore Lower Critical` resets, and upgrade undersized PSUs when heavy GPU bursts trip over-current protection. For undetected PCIe cards (`lspci` empty) or disabled memory channels, reseat risers/DIMMs and check UEFI slot/channel rules; fix fleet-wide NVMe timeouts matching vendor errata via staged **firmware updates**, and recover interrupted BIOS flashes via **Dual-BIOS / BMC crisis recovery**.',
        examples: [
          'ECC SBE escalation path: Seeing 450 Correctable Single-Bit ECC errors on `DIMM_A3` in 24 hours triggers a proactive planned maintenance DIMM swap before an Uncorrectable MBE crashes the live database.',
          'Non-invasive power triage: Seeing `"PSU 2 Input Lost"` while PSU 1 stays green prompts checking PSU 2 IEC cable seating and PDU-B breaker status first—never unplugging healthy PSU 1!',
          'Undersized PSU under GPU load: A compute node idling cleanly at 55°C that shuts off instantaneously whenever dual GPUs hit 100% indicates PSU wattage/over-current exhaustion rather than thermal failure.',
        ],
        nonExamples: [
          'Ignoring hundreds of daily correctable ECC errors on one DIMM indefinitely simply because the server has not crashed yet.',
          'Pulling a failing non-hot-plug DDR4/DDR5 DIMM out of a live running server motherboard instead of scheduling a graceful power-down window.',
        ],
        misconception:
          'Candidates sometimes think **Correctable ECC errors** require zero maintenance action because ECC fixes them; an accelerating SBE burst on a single DIMM slot is a textbook **predictive failure** preceding an uncorrectable MCE crash.',
        dataRows: [
          ['POST, SEL & ECC Errors', 'Check BMC SEL + POST codes first · SBE spike = schedule DIMM swap · MBE = instant MCE panic/BSOD', 'Ignoring rising SBE bursts or trying to hot-pull standard DDR4/DDR5 DIMMs'],
          ['Thermal & Cooling Faults', 'Cool intake + 96°C CPU = heatsink/paste/baffle · Replace hot-swap fan quickly to keep static pressure', 'Leaving open fan bays or blaming ambient CRAC when intake is cool 21°C'],
          ['Power, CMOS & Firmware', 'PSU Input Lost = check cord/PDU first · Dead CR2032 = resets BIOS/date · Bulging VRM = swap board · Dual-BIOS recovery', 'Unplugging surviving PSU 1 to test PSU 2 or flashing BIOS without UPS'],
        ],
        retrieval: [
          'How should an administrator respond to 450 Correctable ECC errors on DIMM A3 versus an Uncorrectable Multi-Bit ECC error?',
          'Why does a server reset its UEFI boot order and clock to 2018 every time AC utility power is completely disconnected?',
        ],
        transfer:
          'No video/beeps -> **POST table + BMC SEL**; Rising SBE -> **Schedule DIMM replacement**; MBE -> **MCE panic/BSOD**; Cool intake + hot CPU -> **Heatsink/baffle**; Clock resets on unplug -> **CR2032 CMOS**; Bricked flash -> **Dual-BIOS**.',
        check: {
          prompt: 'Which hardware interrupt halts an operating system immediately upon an Uncorrectable Multi-Bit ECC memory error to stop silent data corruption?',
          choices: [
            'Machine Check Exception',
            'Standard SMART wear alert',
            'Automatic RAID rebuild flag',
            'Periodic NTP stratum drift',
          ],
          answerIndex: 0,
          rationale: 'An Uncorrectable Multi-Bit ECC error raises a fatal Machine Check Exception (MCE) / NMI so the OS halts cleanly before corrupted RAM reaches disk.',
        },
      },
      {
        heading: 'Storage & RAID Troubleshooting — SMART Predictive Failures, Degraded/Failed RAID Rebuilds, Multipath Drops, LUN Masking & Filesystem Repair',
        keyTerms: ['smartctl predictive failure degraded raid', 'dead raid cache battery write through', 'lun masking versus zoning mpio', 'inode exhaustion lsof deleted open fd', 'fsck unmounted xfs growfs iostat await'],
        content:
          'Storage incidents demand calm precision because one hasty click (like initializing a RAID array or running `mkfs`) can turn a recoverable fault into permanent data loss. Monitor drive health with **`smartctl`** / **`nvme smart-log`** (`Reallocated_Sector_Ct`, `Current_Pending_Sector`); replace **SMART Predictive Failure** drives promptly while RAID redundancy is intact! Know why **degraded RAID 5** slows dramatically (on-the-fly XOR reconstruction + heavy rebuild I/O), why a **dead RAID cache battery/supercapacitor** slashes random write IOPS by ~70% (controller drops from **Write-Back** to safe **Write-Through**), and how to recover an **accidentally pulled healthy drive** on a degraded array (STOP writes, reinsert into original bay, import foreign config—NEVER initialize!). On SANs, if FC links and switch **Zoning** are green yet zero LUNs appear, check array **LUN Masking**; if a LUN appears twice with signature collisions, enable **MPIO / DM-Multipath**; and if `multipath -ll` shows Fabric B failed while Fabric A carries live I/O, repair Fabric B urgently to restore redundancy. On Linux filesystems: `No space left` with 42% `df -h` and `100% df -i` = **inode exhaustion**; `df -h` stuck at 100% after `rm` = **open deleted file descriptor** (`lsof +L1` -> reload daemon); `EXT4-fs remounting read-only` = underlying disk error; ALWAYS run **`e2fsck`/`fsck`** strictly **unmounted**; extend OS partitions + `xfs_growfs`/`resize2fs` after SAN LUN growth; and read **`iostat -xz`** (`%util ~99%`, `await 185 ms`, CPU idle 88%) to isolate disk saturation.',
        examples: [
          'Phantom full disk troubleshooting: Two classic Linux puzzles—`df -h` 42% full yet `No space left` points to `df -i` 100% **inode exhaustion**, whereas `df -h` staying 100% after deleting a 180 GB log points to a running daemon holding an **open deleted file descriptor** (`lsof +L1`).',
          'RAID write-cliff diagnosis: Healthy drives plus a sudden 70% random-write drop and BMC cache battery failure alert confirms the RAID card shifted safely from **Write-Back** to **Write-Through** mode.',
          'Post-LUN-expansion visibility: After growing a SAN LUN from 2 TB to 4 TB and rescanning SCSI (`lsblk` = 4 TB), `df -h` stays 2 TB until running `growpart`/`pvresize`/`lvextend` and `xfs_growfs`/`resize2fs`.',
        ],
        nonExamples: [
          'Running `e2fsck` repair mode on a live read-write mounted partition or running `mkfs.xfs` to "fix" an offline RAID volume.',
          'Initializing a new RAID virtual disk after accidentally pulling the wrong healthy drive from a degraded RAID 5 array.',
        ],
        misconception:
          'Candidates often confuse **Fibre Channel Zoning** (switch fabric port visibility) with **LUN Masking** (storage array host-group WWN mapping), or forget that `rm` on a running process log file does not release disk blocks until the file descriptor closes (`lsof +L1`).',
        dataRows: [
          ['RAID & Cache Faults', 'SMART pending/reallocated -> swap early · Dead BBU -> Write-Through (-70% writes) · Pulled disk -> reinsert & import (never init)', 'Initializing a degraded/offline RAID volume or running RAID 6 with 2 dead disks without urgency'],
          ['SAN & Multipath Triage', 'Zero LUNs after zoning -> check LUN Masking · Duplicate disk -> enable MPIO · multipath -ll failed Fabric B -> fix urgently', 'Forgetting MPIO when cabling dual iSCSI NICs causing Windows disk signature collisions'],
          ['Filesystem & Disk I/O', 'df -i 100% = inodes · lsof +L1 = open deleted log · fsck unmounted ONLY · LUN grow -> xfs_growfs · iostat await/util', 'Running fsck on mounted RW volume or mkfs after expanding a SAN LUN'],
        ],
        retrieval: [
          'Why did a healthy 8-drive RAID 10 array suddenly lose 70% of its random write IOPS when its RAID controller cache battery failed?',
          'Explain why `df -h` still reports 100% usage immediately after running `rm /var/log/httpd/access_log` on a 180 GB log file.',
        ],
        transfer:
          'Dead BBU write drop -> **Write-Through mode**; FC green but 0 LUNs -> **LUN Masking**; Duplicate SAN disk -> **MPIO**; 42% full `No space` -> **Inodes (`df -i`)**; `rm` did not free space -> **`lsof +L1` reload daemon**; `fsck` -> **Unmounted ONLY**.',
        check: {
          prompt: 'Which diagnostic check reveals why a Linux partition remains 100% full in df even after deleting a massive 180 GB active web log file?',
          choices: [
            'lsof +L1 open handles',
            'ethtool speed duplex dump',
            'dmidecode memory slot scan',
            'dig reverse pointer lookup',
          ],
          answerIndex: 0,
          rationale: 'Running lsof +L1 (or lsof | grep deleted) identifies running processes still holding open file descriptors to unlinked files so reloading the daemon releases the disk blocks.',
        },
      },
      {
        heading: 'Network & Connectivity Diagnostics — Link/Duplex Mismatches, 802.1Q VLAN Tagging, DNS/Firewall Blocks, MTU/Jumbo Frames & ip/ss/traceroute/tcpdump',
        keyTerms: ['ip route default gateway arping conflict', 'ethtool duplex mismatch late collisions', 'mtu 9000 jumbo frame ping m do', 'ss tulnp loopback bind tcpdump syn drop', 'asymmetric routing ip rule time wait'],
        content:
          'Work systematically across OSI layers using native Linux/Windows server CLI tools (`ip`, `ss`, `ethtool`, `dig`, `traceroute`/`mtr`, `arping`, `tcpdump`). If same-VLAN pings work yet remote subnets fail, check **`ip route`** for a missing **default gateway**. Slow 12 Mbps throughput on a 1 Gbps link with `Duplex: Half` in `ethtool` and late collisions signals a **speed/duplex mismatch** (set both ends to Auto-Negotiate!). Small pings passing while large transfers and **`ping -M do -s 8972`** drop isolates an **MTU 9000 Jumbo Frame** mismatch on an intermediate switch or target. An untagged `eth0` plugged into a tagged 802.1Q trunk fails until you add `eth0.<vlan>` subinterfaces or change the switch port to Access. If `https://10.40.12.25` loads while `dig` returns `NXDOMAIN`, fix DNS (not routing!). Inspect listeners via **`ss -tulnp`**: a daemon bound to **`127.0.0.1:8080`** refuses remote clients until rebound to `0.0.0.0`; if **`tcpdump -nn -i eth0`** captures incoming client `SYN` packets with ZERO outgoing `SYN-ACK` despite a healthy listener, the **local host firewall** is silently dropping the port! Catch **duplicate IPv4 conflicts** via `arping -D`, trace multi-hop drops via `traceroute`/`mtr`, fix dual-homed **asymmetric routing** via static/policy routes (`ip rule`), size server VLANs tightly via RFC 4632 **`2^(32-p) - 2`** (`/26 = 62` usable, four `/26`s per `/24`), and resolve `Cannot assign requested address` **`TIME_WAIT` ephemeral port exhaustion** via backend HTTP keep-alive pooling plus widening `net.ipv4.ip_local_port_range`.',
        examples: [
          'Host firewall vs. upstream block via `tcpdump`: Seeing client `SYN` packets arrive on `eth0` with zero `SYN-ACK` (while `curl 127.0.0.1` works) proves upstream routers delivered the traffic and isolates a local `firewalld`/`nftables` silent `DROP`.',
          'Jumbo frame path test: Running `ping -M do -s 8972 <san-ip>` sets Don\'t Fragment on an exact 9000-byte IP packet (`8972 + 28`); failure pinpoints a hop still stuck at MTU 1500.',
          'Asymmetric routing on dual-homed hosts: Adding a specific route for `10.10.0.0/16` (or `ip rule` policy table) out `eth1` stops replies to internal subnets from leaking out the DMZ `eth0` default gateway.',
        ],
        nonExamples: [
          'Blaming an upstream perimeter router when `tcpdump -nn -i eth0` on the server itself already captured the incoming TCP `SYN` packets cleanly.',
          'Running unfiltered `tcpdump` on a saturated 10GbE production server without `-nn` or BPF filters, causing dropped capture packets and CPU spikes.',
        ],
        misconception:
          'Candidates often assume `tcpdump` sees traffic only *after* the local Linux firewall; on ingress, `tcpdump` captures frames **before** `netfilter`/`firewalld` drops them—making `SYN` seen + no `SYN-ACK` the definitive fingerprint of a local host firewall block!',
        dataRows: [
          ['Layer 1-3 Triage', 'Duplex mismatch = Half + late collisions -> Auto · MTU 9000 test = ping -M do -s 8972 · Missing default via = no off-VLAN', 'Leaving one NIC hardcoded Full while switch stays Auto-Negotiate'],
          ['Socket, DNS & Firewall', 'ss -tulnp (check 127.0.0.1 vs 0.0.0.0) · Direct IP works + NXDOMAIN = DNS · tcpdump SYN + no SYN-ACK = local firewall', 'Blaming upstream routers when tcpdump on eth0 already sees incoming SYN'],
          ['Advanced Routing & CIDR', 'arping -D = duplicate IP · Asymmetric dual-NIC -> ip rule · TIME_WAIT -> keep-alive + port_range · /26 = 62 hosts', 'Forgetting 28-byte IP+ICMP headers in ping -s 8972 or sizing 51 hosts in /27 (30)'],
        ],
        retrieval: [
          'What does capturing incoming TCP `SYN` packets on `eth0` via `tcpdump` with zero outgoing `SYN-ACK` (while local `127.0.0.1` works) prove?',
          'How do you verify end-to-end MTU 9000 Jumbo Frame support across an iSCSI storage path from Linux CLI?',
        ],
        transfer:
          'Half-duplex + collisions -> **Auto-Negotiate both ends**; Test MTU 9000 -> **`ping -M do -s 8972`**; Remote `Connection Refused` + local works -> **Bound to `127.0.0.1`**; `SYN` on `tcpdump` + no reply -> **Local firewall DROP**; `TIME_WAIT` -> **Keep-alive + `ip_local_port_range`**.',
        check: {
          prompt: 'Which modern Linux command displays all listening TCP and UDP sockets together with the exact bound IP address and owning process PID?',
          choices: [
            'ss -tulnp',
            'lsblk -f block layout',
            'smartctl -a drive log',
            'crontab -l user tasks',
          ],
          answerIndex: 0,
          rationale: 'The ss -tulnp utility queries kernel Netlink tables rapidly to list all listening TCP/UDP sockets, numeric bind addresses/ports, and owning process PIDs.',
        },
      },
      {
        heading: 'OS & Resource Bottleneck Analysis — Kernel Panic/BSOD, Bootloader Repair, CPU/Memory/Disk I/O Saturation, Zombie Processes & Log Analysis',
        keyTerms: ['grub2 prior kernel bcdboot uefi', 'oom killer swap thrashing vmstat', 'load average cpu steal percent st', 'zombie z versus uninterruptible d state', 'ulimit emfile journalctl eventvwr kdump'],
        content:
          'When OS boot fails or workloads slow to a crawl, match exact telemetry signatures to root causes. If a kernel patch triggers a Linux **Kernel Panic** (`VFS: Unable to mount root fs`), recover in minutes via BMC KVM by selecting the **previous known-good kernel in GRUB2** and rebuilding `initramfs` (`dracut`), enabling **`kdump`** (`crashkernel=`) to capture future `vmcore` dumps in `/var/crash`. Fix mistyped `/etc/fstab` UUIDs in **`emergency.target`** (`mount -o remount,rw /`, edit, `mount -a`), repair Windows UEFI BCD (`0xc000000f`) via WinRE **`bcdboot C:\\Windows /s S: /f UEFI`**, and diagnose Windows **BSOD** stop codes (`DRIVER_IRQL_NOT_LESS_OR_EQUAL`) via `MEMORY.DMP` and Safe Mode driver rollback. For performance bottlenecks: high **load average** (e.g., `16.4` on 4 cores) with `97% us` and `0.2% wa` = **CPU saturation**; high **`%st` (CPU Steal Time = 38%)** inside a VM = **oversubscribed hypervisor host**; continuous **`vmstat` `si`/`so` spikes** = **RAM exhaustion / swap thrashing**; abrupt Java kills logged in `dmesg` = **Linux OOM Killer**; and `Too many open files` (`EMFILE`) with idle CPU/RAM = exhausted **`ulimit -n` / `LimitNOFILE=`** file descriptors. Separate process states cleanly: **`Z` (Zombie/defunct)** processes are already dead (`kill -9` on them does nothing—reap via signaling/restarting the buggy `PPID`), whereas **`D` (Uninterruptible Sleep)** tasks are blocked inside kernel storage/NFS I/O (restore the NAS!). Always inspect **`journalctl -u <svc> -b`** (Linux) or **Event Viewer / `Get-WinEvent`** (Windows) and enforce **`logrotate`** so logs never fill `/var/log`.',
        examples: [
          'Decoding Linux process states (`Z` vs. `D`): 250 `Z` zombies ignore `kill -9` because they are already dead—restart their parent (`PPID`); 12 `D`-state tasks ignore `kill -9` because they are blocked in kernel NFS RPCs—restore the rebooting NAS.',
          'Isolating guest vs. hypervisor CPU lag: Seeing `%st = 38%` inside `top` on a Linux VM proves the physical hypervisor host is heavily CPU-overcommitted rather than a runaway script inside the VM (`%us`).',
          'Zero-data-loss boot recovery: Selecting the prior working kernel in GRUB2 via BMC KVM after a bad patch (or running `bcdboot C:\\Windows /s S: /f UEFI` in WinRE) restores production in minutes without formatting disks.',
        ],
        nonExamples: [
          'Running `kill -9` repeatedly on `Z` zombie PIDs expecting them to disappear without addressing their parent process.',
          'Formatting the entire root OS partition when an `/etc/fstab` UUID typo drops Linux into `emergency.target` or when a previous GRUB2 kernel is intact.',
        ],
        misconception:
          'Candidates often confuse **`Z` (Zombie)** with **`D` (Uninterruptible Sleep)** because BOTH ignore `kill -9`; Zombies are already dead awaiting parent `wait()` reaping (fix parent `PPID`), whereas `D`-state tasks are live kernel I/O syscalls stuck waiting on storage/NFS hardware.',
        dataRows: [
          ['Boot & Crash Recovery', 'Linux panic -> GRUB2 prior kernel + kdump · fstab error -> remount rw · Win BCD -> bcdboot /f UEFI · BSOD -> MEMORY.DMP', 'Wiping the root disk before trying prior GRUB2 kernel or WinRE bcdboot'],
          ['CPU, RAM & FD Bottlenecks', 'Load > Cores + high %us = CPU · High %st = VM host steal · vmstat si/so = swap thrash · OOM Killer · EMFILE = ulimit -n', 'Blaming guest apps when %st is 38% or adding disk space for EMFILE errors'],
          ['Process States & Logs', 'Z (Zombie) = dead, restart PPID · D (Uninterruptible) = stuck kernel I/O (NFS) · journalctl -u -b / Event Viewer + logrotate', 'Running kill -9 on Z or D PIDs expecting immediate termination'],
        ],
        retrieval: [
          'Why does `kill -9` fail on both a `Z` (Zombie) process and a `D` (Uninterruptible Sleep) process, and how do their actual remedies differ?',
          'What does a `%st` (CPU Steal Time) reading of 38% inside `top` tell you about a sluggish Linux virtual machine?',
        ],
        transfer:
          'Kernel panic after patch -> **GRUB2 prior kernel**; `Too many open files` -> **`LimitNOFILE` / `ulimit -n`**; High `%st` -> **Hypervisor CPU contention**; `vmstat si/so` -> **Swap thrashing**; `Z` state -> **Restart `PPID`**; `D` state -> **Fix stuck NFS/storage**.',
        check: {
          prompt: 'Which top CPU metric inside a Linux virtual machine proves the guest is waiting on physical CPU cycles from an oversubscribed hypervisor host?',
          choices: [
            'Steal time (%st)',
            'User space compute (%us)',
            'Idle processor reserve (%id)',
            'Hardware IRQ handling (%hi)',
          ],
          answerIndex: 0,
          rationale: 'High CPU Steal Time (%st) measures the percentage of time a runnable virtual CPU was forced to wait while the physical hypervisor served other competing guests.',
        },
      },
    ],
  },
];

function buildSrvDiagrams() {
  return [
    {
      id: 'srv-diag-01-hardware-install-storage',
      title: 'CompTIA Server+ D1: 42U Rack Planning, Power/BTU Math, NUMA/ECC, SAN/NAS & RAID/OOB',
      chapterId: 'srv-ch-01',
      unitId: 'srv-d1-hardware-install-storage',
      caption: 'Visual datacenter physical architecture map connecting 42U EIA-310 rack planning and weight limits, dual A/B PDU 50% failover math, UPS VA/Watt and BTU/Ton cooling conversions, NUMA/ECC/LRDIMM and PCIe lane budgets, SAS/NVMe/SAN/NAS/MPIO storage, and RAID 0/1/5/6/10 plus Redfish OOB management.',
      altText: 'Diagram detailing 1U equals 1.75 inches and 42U cabinet planning with heavy UPS and storage mounted at the bottom, blanking panels, Zero-U vertical PDUs, and static kg limits; dual A/B PDU 50 percent normal ceiling, N+1 and N+N PSU redundancy, UPS Watts equals VA times PF, BTU per hour equals Watts times 3.412, Cooling Tons equals BTU divided by 12000, and hot/cold aisles; dual-socket NUMA symmetry, ECC single-bit correction, RDIMM versus LRDIMM, PCIe lanes, and VT-x/AMD-V with SR-IOV; SAS backward compatibility with SATA, NVMe 64K queues, block SAN Fibre Channel WWN and iSCSI IQN with MPIO versus file NAS SMB and NFS; and RAID 0, 1, 5, 6, 10 usable formulas after subtracting hot spares alongside isolated Redfish BMC management.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 260" role="img" aria-label="CompTIA Server+ Hardware Installation, Power, Cooling and Storage"><rect width="720" height="260" fill="#f8fafc" rx="12"/><text x="360" y="28" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="bold" fill="#0f172a">D1: Hardware, Power, Cooling &amp; Storage</text><rect x="24" y="48" width="326" height="190" rx="10" fill="#eff6ff" stroke="#1d4ed8" stroke-width="2"/><text x="187" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#1e3a8a">42U Rack · Power/UPS · BTU Cooling</text><text x="187" y="98" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#1d4ed8">1U = 1.75 in · Heavy Bottom · Blanking Panels</text><text x="187" y="122" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Dual A/B PDU &lt;= 50% Load · 80% Breaker Derate</text><text x="187" y="146" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">UPS Watts = VA x PF · Online Double-Conv = 0 ms</text><text x="187" y="170" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#1e3a8a">BTU/hr = W x 3.412 · 1 Ton = 12,000 BTU/hr</text><text x="187" y="194" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">NUMA Balanced ECC · LRDIMM (Max) · PCIe Lanes</text><text x="187" y="218" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#1e3a8a">Front-to-Front Cold Aisle · 40-55% RH · PUE = Total/IT</text><rect x="370" y="48" width="326" height="190" rx="10" fill="#ecfdf5" stroke="#047857" stroke-width="2"/><text x="533" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#064e3b">SAN/NAS · MPIO · RAID 0/1/5/6/10 · OOB</text><text x="533" y="98" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#047857">SAN = Block LUN (FC/iSCSI) | NAS = File (SMB/NFS)</text><text x="533" y="122" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">SAS accepts SATA (Not Reverse) · NVMe = PCIe 64K Q</text><text x="533" y="146" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Dual SAN Paths -&gt; MPIO / DM-Multipath Required</text><text x="533" y="170" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#064e3b">RAID5=(N-1)S · RAID6=(N-2)S · RAID10=(N/2)S</text><text x="533" y="194" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Subtract Hot Spares First · RAID != Backup</text><text x="533" y="218" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#064e3b">OOB BMC (iDRAC/iLO/Redfish HTTPS) on Isolated VLAN</text></svg>',
    },
    {
      id: 'srv-diag-02-server-administration',
      title: 'CompTIA Server+ D2: Provisioning, Core Roles, Virtualization, Clustering & Automation',
      chapterId: 'srv-ch-02',
      unitId: 'srv-d2-server-administration',
      caption: 'Visual server administration map uniting PXE/UEFI HTTP Boot and template hygiene, AD/DNS/DHCP/NTP/Syslog/SMB/NFS core roles, Type 1 hypervisors/ballooning/snapshots/containers, odd-node quorum/STONITH/LACP/VRRP high availability, and Bash/PowerShell/Ansible/patching lifecycle automation.',
      altText: 'Diagram covering PXE and UEFI HTTP Boot with IP Helper, UEFI GPT with ESP over 2 TB, Kickstart, Preseed, Sysprep, and truncating /etc/machine-id; Active Directory PDC Emulator NTP within 5 minutes for Kerberos, DNS SRV and DNSSEC, DHCP Reservations and Failover, SNMPv3 authPriv, SMB and NTFS intersection, and NFS root_squash; Type 1 hypervisors, Memory Ballooning, vSwitch Promiscuous Mode off, Anti-Affinity, EVC Live Migration, Snapshots not backups, and Container persistent volumes; Cluster Quorum floor(N/2)+1 with odd nodes, 2-node Witness plus STONITH, LACP 802.3ad MLAG single-flow cap, and VRRP L7 health checks; and Idempotent Ansible/Puppet, Bash set -euo pipefail, PowerShell Invoke-Command, staged patching, Windows Datacenter licensing, and CMDB runbooks.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 260" role="img" aria-label="CompTIA Server+ Administration, Virtualization and High Availability"><rect width="720" height="260" fill="#f8fafc" rx="12"/><text x="360" y="28" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="bold" fill="#0f172a">D2: Server Admin, Virtualization &amp; HA</text><rect x="24" y="48" width="326" height="190" rx="10" fill="#fff7ed" stroke="#c2410c" stroke-width="2"/><text x="187" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#7c2d12">Provisioning · Infrastructure Roles</text><text x="187" y="98" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#9a3412">PXE / UEFI HTTP + IP Helper · GPT (&gt;2TB) + ESP</text><text x="187" y="122" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Kickstart / Preseed / unattend.xml · Sysprep + machine-id</text><text x="187" y="146" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">NTP &lt;= 5m (Kerberos) · DNS SRV/DNSSEC · DHCP Failover</text><text x="187" y="170" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#9a3412">Windows = Strictest(SMB, NTFS) · NFS root_squash</text><text x="187" y="194" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">SSH 22 · RDP 3389 · LDAPS 636 · SNMPv3 authPriv</text><text x="187" y="218" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#7c2d12">RODC for Remote Branches · Separate /var/log &amp; /tmp</text><rect x="370" y="48" width="326" height="190" rx="10" fill="#f5f3ff" stroke="#6d28d9" stroke-width="2"/><text x="533" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#4c1d95">Virtualization · HA Quorum · Automation</text><text x="533" y="98" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#5b21b6">Type 1 · Ballooning · Anti-Affinity · EVC Live Mig</text><text x="533" y="122" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Snapshots != Backups · Containers = Shared Kernel + Vol</text><text x="533" y="146" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#4c1d95">Quorum = floor(N/2)+1 · 2-Node + Witness + STONITH</text><text x="533" y="170" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">LACP 802.3ad MLAG (1x Link/Flow) · VRRP + L7 /healthz</text><text x="533" y="194" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Idempotent Ansible (SSH/WinRM) · Bash set -euo pipefail</text><text x="533" y="218" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#4c1d95">Staged Patch Rings · Win Datacenter · CMDB &amp; SOPs</text></svg>',
    },
    {
      id: 'srv-diag-03-security-disaster-recovery',
      title: 'CompTIA Server+ D3: Physical Security, Hardening, IAM/Crypto, NIST 800-88 & DR Math',
      chapterId: 'srv-ch-03',
      unitId: 'srv-d3-security-disaster-recovery',
      caption: 'Visual server security and disaster recovery architecture covering mantraps/physical MFA/rack locks/clean-agent fire suppression, UEFI Secure Boot/TPM/SELinux/AppArmor/FIM, RBAC/PAM/LAPS/gMSA/TLS 1.3/mTLS/BitLocker/LUKS, NIST SP 800-88 Clear/Purge/Destroy and Legal Hold, and 3-2-1-1-0 backup math plus RTO+WRT<=MTD.',
      altText: 'Diagram detailing physical mantraps, badge plus biometric MFA, slab-to-slab cages, chassis intrusion switches, clean-agent fire suppression, and fail-safe versus fail-secure locks; UEFI Secure Boot, TPM 2.0, CIS Benchmarks, host firewalls stopping east-west movement, SELinux Enforcing, AppArmor, /tmp noexec nosuid nodev, FIM, and application allowlisting; RBAC, PAM JIT, LAPS, gMSA, Kerberos TGT, SSH keys, LDAPS, TLS 1.3 with SAN and mTLS, and BitLocker/LUKS with NBDE; NIST SP 800-88 Clear, Purge via Cryptographic Erase, Destroy via Shredding for dead SSDs, degaussing strictly for magnetic media, Legal Hold, KYHD/DMR, and Certificate of Destruction; and Incremental 1+d versus Differential 2 restore sets, CISA 3-2-1-1-0 off-domain WORM backups, VSS quiescing, Cold/Warm/Hot sites, and RTO + WRT <= MTD.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 260" role="img" aria-label="CompTIA Server+ Security, Hardening and Disaster Recovery"><rect width="720" height="260" fill="#f8fafc" rx="12"/><text x="360" y="28" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="bold" fill="#0f172a">D3: Security, Hardening &amp; Disaster Recovery</text><rect x="24" y="48" width="326" height="190" rx="10" fill="#fef2f2" stroke="#dc2626" stroke-width="2"/><text x="187" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#991b1b">Physical · Hardening · IAM &amp; Crypto</text><text x="187" y="98" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#b91c1c">Mantrap · Badge+Bio · Rack Locks · Intrusion Sw</text><text x="187" y="122" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Clean-Agent Fire · Fail-Safe (Exit) vs Fail-Secure</text><text x="187" y="146" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">UEFI Secure Boot + TPM 2.0 · CIS · Host Firewall</text><text x="187" y="170" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#991b1b">SELinux (RHEL) / AppArmor (Ubuntu) · FIM · WDAC</text><text x="187" y="194" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">RBAC · PAM JIT · LAPS · gMSA · SSH Keys · LDAPS</text><text x="187" y="218" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#7f1d1d">TLS 1.3 + SAN + mTLS · BitLocker / LUKS + NBDE</text><rect x="370" y="48" width="326" height="190" rx="10" fill="#eef2ff" stroke="#4338ca" stroke-width="2"/><text x="533" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#312e81">NIST 800-88 Sanitization · Backups &amp; DR</text><text x="533" y="98" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#4338ca">Clear / Purge (Crypto Erase) / Destroy (Shred)</text><text x="533" y="122" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Degauss = HDD/Tape ONLY (Never SSD) · Wipe NVRAM</text><text x="533" y="146" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Legal Hold Overrides Purge · KYHD/DMR + CoD</text><text x="533" y="170" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#312e81">Incr = 1+d Sets (Small) · Diff = 2 Sets (Fast)</text><text x="533" y="194" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">CISA 3-2-1-1-0 (Off-AD WORM) · VSS · Test Restores</text><text x="533" y="218" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#312e81">RTO + WRT &lt;= MTD · Cold / Warm / Hot DR Sites</text></svg>',
    },
    {
      id: 'srv-diag-04-troubleshooting-servers',
      title: 'CompTIA Server+ D4: 6-Step Methodology, Hardware/RAID, Network CLI & OS Bottlenecks',
      chapterId: 'srv-ch-04',
      unitId: 'srv-d4-troubleshooting-servers',
      caption: 'Visual server troubleshooting reference uniting the 6-step CompTIA methodology and CAB/eCAB control, BMC SEL/POST/ECC SBE vs. MBE/PSU/thermal triage, SMART/RAID Write-Through/LUN Masking/inode/lsof/fsck storage fixes, ip/ss/ethtool/ping -M do/tcpdump network isolation, and GRUB2/bcdboot/OOM/Z vs. D/%st OS diagnostics.',
      altText: 'Diagram detailing the six-step CompTIA troubleshooting cycle, single-variable testing, divide-and-conquer, baselines, CAB rollback plans, and blameless RCA; POST beep codes and BMC SEL, correctable ECC SBE predictive swap versus uncorrectable MBE Machine Check Exception, thermal throttling, PSU input lost, CR2032 CMOS battery, VRM capacitors, and Dual-BIOS; SMART predictive alerts, dead RAID cache battery Write-Through slowdown, LUN Masking, MPIO, df -i inode exhaustion, lsof +L1 open deleted logs, unmounted fsck, xfs_growfs, and iostat await; ip route default gateway, ethtool half-duplex collisions, ping -M do -s 8972 MTU 9000, ss -tulnp 127.0.0.1 bind, tcpdump SYN drop local firewall, arping -D duplicate IP, asymmetric ip rule, and TIME_WAIT port exhaustion; and GRUB2 prior kernel, WinRE bcdboot, OOM Killer, vmstat si/so swap thrashing, EMFILE ulimit, %st steal time, Z zombie PPID versus D-state NFS, journalctl, and kdump.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 260" role="img" aria-label="CompTIA Server+ Troubleshooting and Performance Diagnostics"><rect width="720" height="260" fill="#f8fafc" rx="12"/><text x="360" y="28" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="bold" fill="#0f172a">D4: Server Troubleshooting &amp; Diagnostics</text><rect x="24" y="48" width="326" height="190" rx="10" fill="#fefce8" stroke="#a16207" stroke-width="2"/><text x="187" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#713f12">6-Step Cycle · Hardware · Storage/RAID</text><text x="187" y="98" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#854d0e">1:ID 2:Theory 3:Test(1-Var) 4:Plan 5:Verify 6:Doc</text><text x="187" y="122" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">BMC SEL + POST · ECC SBE (Swap) vs MBE (MCE)</text><text x="187" y="146" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Cool Intake+96C = Heatsink · Dead CMOS = Date Reset</text><text x="187" y="170" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#713f12">Dead RAID BBU -&gt; Write-Through (-70% Writes)</text><text x="187" y="194" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">0 LUNs = Masking · df -i = Inodes · lsof +L1 = Open FD</text><text x="187" y="218" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#713f12">fsck Unmounted ONLY · iostat await/util = Disk Sat</text><rect x="370" y="48" width="326" height="190" rx="10" fill="#ecfdf5" stroke="#047857" stroke-width="2"/><text x="533" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#064e3b">Network CLI · OS Boot &amp; Bottlenecks</text><text x="533" y="98" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#047857">ethtool Half-Duplex -&gt; Auto · ping -M do -s 8972</text><text x="533" y="122" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">ss -tulnp (127.0.0.1?) · tcpdump SYN Only = Firewall</text><text x="533" y="146" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">arping -D (Dup IP) · Asymmetric -&gt; ip rule · /26 = 62</text><text x="533" y="170" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#064e3b">Panic -&gt; GRUB2 Prior Kernel · Win -&gt; bcdboot /f UEFI</text><text x="533" y="194" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">OOM Killer · vmstat si/so (Thrash) · EMFILE = ulimit -n</text><text x="533" y="218" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#064e3b">High %st = Host CPU Steal · Z (PPID) vs D (NFS I/O)</text></svg>',
    },
  ];
}

module.exports = { SRV_CHAPTER_SPECS, buildSrvDiagrams };

