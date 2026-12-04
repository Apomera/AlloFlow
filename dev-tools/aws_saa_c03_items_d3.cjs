#!/usr/bin/env node
'use strict';

// AWS SAA-C03 — Domain 3: Design High-Performing Architectures
// (24% = 72 items: SAA3.1=15, SAA3.2=15, SAA3.3=14, SAA3.4=14, SAA3.5=14).

function mk(chapter, topicId, practiceId, difficulty, prompt, answer, distractors, rationale, wrongReasons, verify) {
  return {
    chapter,
    topicId,
    practiceId,
    difficulty,
    prompt,
    answer,
    distractors,
    rationale,
    wrongReasons,
    verify,
  };
}

const SAA_ITEMS_D3 = [
  // =========================================================================
  // SAA3.1 High-Throughput Object & File Storage (15)
  // =========================================================================
  mk(3, 'SAA3.1', 'SAA5', 'foundational',
    'A media studio uploads `40 GB` raw 8K camera files from remote film sets in Australia and Brazil into a central `us-east-1` Amazon S3 bucket over variable public broadband links. Single-stream uploads frequently stall or crawl at low throughput. Which two native S3 features combine to maximize upload speed and reliability?',
    'S3 Multipart Upload (parallel chunks) plus S3 Transfer Acceleration',
    [
      'Single-request `PutObject` of the entire 40 GB file over HTTP port 80',
      'Enabling S3 Versioning and S3 Object Lock Governance mode on the bucket',
      'Switching the target storage class to S3 Glacier Deep Archive on upload',
    ],
    'A single unchunked S3 `PutObject` hard-caps at **`5 GB`** (`5 TB` max with Multipart!): **Multipart Upload** parallelizes chunks and retries failed parts independently, while **S3 Transfer Acceleration** ingests chunks at the nearest CloudFront Edge Location onto the fast AWS private backbone!',
    [
      'single-PUT requests fail immediately above `5 GB` (`40 GB > 5 GB` hard ceiling).',
      'Versioning and Object Lock protect against overwrites rather than accelerating transoceanic throughput.',
      'Glacier Deep Archive lowers cold-storage cost without accelerating long-haul network uploads.',
    ],
    () => 40 > 5 && 40 <= 5120),

  mk(3, 'SAA3.1', 'SAA5', 'foundational',
    'Hundreds of Linux containers across `ECS` and `AWS Lambda` across 3 Availability Zones must concurrently mount and read/write the **exact same shared POSIX (`NFSv4`) file system** (`growing elastically from 50 GB to 12 TB` without pre-provisioning capacity). Which storage service fits?',
    'Amazon Elastic File System (`Amazon EFS`) with Multi-AZ mount targets',
    [
      'Standard Amazon EBS `gp3` volume mounted concurrently across three AZs',
      'Amazon FSx for Windows File Server speaking SMB with Active Directory',
      'EC2 ephemeral Instance Store NVMe shared across serverless Lambda functions',
    ],
    '**Amazon EFS** provides a serverless, auto-scaling Multi-AZ **NFSv4 POSIX** shared file system natively mountable concurrently by thousands of EC2 instances, ECS tasks, EKS pods, and **AWS Lambda** functions!',
    [
      'EBS volumes are strictly locked to a single Availability Zone (even `io2` Multi-Attach stays inside 1 AZ) and cannot mount directly on Lambda.',
      'FSx for Windows uses Windows SMB/NTFS rather than serverless Linux POSIX EFS integration.',
      'ephemeral Instance Store disks live inside one physical EC2 host and cannot be shared.',
    ]),

  mk(3, 'SAA3.1', 'SAA5', 'moderate',
    'A corporate `.NET` Windows application migrating to EC2 across two Availability Zones requires **shared native Windows `SMB` network shares**, **NTFS ACL permissions**, **DFS Namespaces**, Volume Shadow Copies, and seamless integration with **AWS Managed Microsoft AD**. Which service meets every requirement natively?',
    'Amazon **FSx for Windows File Server** (Multi-AZ deployment)',
    [
      'Amazon EFS mounted via Linux NFS clients installed manually on Windows',
      'Amazon S3 bucket mounted through unauthenticated FTP scripts',
      'Amazon FSx for Lustre Scratch file system (Linux POSIX HPC)',
    ],
    '**Amazon FSx for Windows File Server** runs native Windows Server storage supporting full **SMB**, NTFS ACLs, Shadow Copies, DFS consolidation, data deduplication, and Active Directory domain joining across Multi-AZ failover.',
    [
      'Amazon EFS is a Linux POSIX NFSv4 service lacking native Windows SMB, NTFS ACLs, or AD integration.',
      'object-store FTP workarounds lack POSIX/SMB file locking, NTFS permissions, and shadow copies.',
      'FSx for Lustre is a Linux parallel POSIX file system built for HPC/ML rather than Windows AD shares.',
    ]),

  mk(3, 'SAA3.1', 'SAA5', 'moderate',
    'Autonomous-vehicle engineers store `400 TB` of LiDAR frames in **Amazon S3** and spin up `300` GPU instances for **8 hours** each Friday to train perception models requiring **sub-millisecond POSIX reads at `250 GB/s`** with **lowest burst cost** (and raw training outputs written back to S3 when finished). Which FSx option is optimal?',
    'Amazon FSx for Lustre (`Scratch` mode) linked directly to the S3 repository',
    [
      'Amazon FSx for Lustre (`Persistent` Multi-AZ) kept provisioned empty all week long',
      'Amazon EFS One Zone configured in Bursting Throughput mode',
      'AWS Storage Gateway Tape Gateway mounted over 1 Gbps iSCSI',
    ],
    '**FSx for Lustre Scratch** is purpose-built for **short-duration, high-throughput burst HPC/ML jobs**—delivering higher burst MB/s per TiB at ~50% lower hourly cost than Persistent while syncing transparently from and back to the durable **S3 data repository**!',
    [
      'keeping a 400 TB Persistent file system running 168 hours/week for an 8-hour job wastes ~95% of storage hours.',
      'EFS Bursting cannot match `250 GB/s` sub-millisecond Lustre parallel striping or native S3 lazy hydration.',
      'Tape Gateway emulates sequential archival backup tapes rather than parallel GPU POSIX filesystems.',
    ],
    () => 8 / 168 < 0.05),

  mk(3, 'SAA3.1', 'SAA5', 'moderate',
    'An analytics worker fleet issues **`28,000 GET requests/second`** against `s3://telemetry-bucket/2026-12-03/sensor.parquet`, hitting occasional **`HTTP 503 Slow Down`** responses even though S3 scales elastically! Given S3 supports **`5,500 GET/s` (and `3,500 PUT/s`) per partitioned prefix**, what is the minimum number of distributed key prefixes needed (or caching fix)?',
    'Distribute keys across at least `6` prefixes (`6 * 5,500 = 33,000 GET/s`) or CloudFront',
    [
      'Keep all keys under 1 prefix (`5,500 GET/s`) and increase EC2 network MTU',
      'Distribute keys across `3` prefixes (`3 * 5,500 = 16,500 GET/s`, still below `28,000`)',
      'Switch S3 from HTTPS to HTTP so the `5,500 GET/s` prefix limit disappears',
    ],
    'Each S3 partitioned prefix sustains **`5,500 GET/HEAD/s`** and **`3,500 PUT/COPY/POST/DELETE/s`**: `ceil(28,000 / 5,500) = 6 prefixes` (`6 * 5,500 = 33,000 GET/s`) scales throughput linearly across prefixes without throttling!',
    [
      'changing EC2 Ethernet MTU has zero impact on server-side S3 single-prefix partition limits.',
      '`3` prefixes provide `16,500 GET/s`, leaving `11,500 GET/s` still hitting `503 Slow Down`.',
      'prefix request limits apply equally to HTTP and HTTPS.',
    ],
    () => Math.ceil(28000 / 5500) === 6 && 6 * 5500 >= 28000),

  mk(3, 'SAA3.1', 'SAA5', 'foundational',
    'A worker process needs to extract only a **`2 MB` header index** located at byte offset `0` to `2,097,151` from a **`50 GB` compressed archive** stored in Amazon S3—without downloading the other `49.998 GB`! Which S3 feature retrieves specific byte slices natively?',
    'Issue an S3 `GetObject` request with `Range: bytes=0-2097151` header',
    [
      'Initiate an S3 Multipart Upload to read a subset of an existing object',
      'Restore the entire 50 GB object onto an EBS `sc1` volume first',
      'Use S3 Inventory CSV daily reports to read inside binary file headers',
    ],
    '**S3 Byte-Range Fetches** (`Range: bytes=start-end`) retrieve exact byte offsets of an object in milliseconds—and also let high-speed clients download huge files by fetching multiple non-overlapping byte ranges **in parallel**!',
    [
      'Multipart Upload accelerates *writing* (`PUT`), whereas Byte-Range Fetch accelerates partial/parallel *reading* (`GET`).',
      'downloading all `50 GB` onto EBS wastes `25,000x` more network transfer than a `2 MB` range read.',
      'S3 Inventory lists object metadata (`key, size, ETag`), never internal file contents.',
    ],
    () => 2097151 - 0 + 1 === 2 * 1024 * 1024),

  mk(3, 'SAA3.1', 'SAA5', 'moderate',
    'A hospital laboratory generates `5 TB/day` of microscope TIFF images on local NAS shares. Technicians on site need **low-latency LAN NFS/SMB access to the most recent 10 TB** while seamlessly storing the full `800 TB` multi-year dataset as native objects in **Amazon S3** (so AWS cloud analytics tools can read those exact S3 objects directly!). Which hybrid service fits?',
    'AWS **S3 File Gateway** (`AWS Storage Gateway` presenting NFS/SMB shares backed 1:1 by S3 objects + local cache)',
    [
      'AWS Storage Gateway **Volume Gateway** (`iSCSI` block LUNs—objects are NOT individually readable in S3!)',
      'AWS Storage Gateway **Tape Gateway** (`iSCSI` Virtual Tape Library archives)',
      'Shipping an AWS Snowcone courier box back and forth every afternoon',
    ],
    '**S3 File Gateway** maps on-premises **NFS and SMB** files **1-to-1 as native S3 objects** (usable directly by Athena, Macie, Lambda, and S3 Lifecycles!) while caching hot/recent files locally on the on-premises VM/hardware appliance.',
    [
      'Volume Gateway exposes raw `iSCSI` block volumes backed by EBS snapshots—cloud apps cannot read individual files natively in S3!',
      'Tape Gateway emulates sequential backup tapes rather than live LAN NFS/SMB shares.',
      'daily physical Snowcone shipping cannot provide continuous real-time S3 object access.',
    ]),

  mk(3, 'SAA3.1', 'SAA5', 'moderate',
    'An enterprise is migrating **`60 TB` of millions of small NFS files** from an on-premises NetApp filer over an existing **`10 Gbps` Direct Connect** link (`with 6 Gbps spare bandwidth`) into **Amazon EFS** this weekend, requiring automatic **parallel multi-threaded transfer, inline TLS encryption, checksum verification, and incremental delta sync** before cutover. Which AWS tool is purpose-built for this?',
    'AWS **DataSync** (with an on-premises DataSync agent transferring over Direct Connect to EFS)',
    [
      'Single-threaded Linux `scp` loop executed over an SSH bastion host',
      'Ordering 8 physical AWS Snowball Edge Storage Optimized appliances (`takes weeks`)',
      'AWS Database Migration Service (`DMS`, which migrates relational/NoSQL tables, not NFS files)',
    ],
    '**AWS DataSync** accelerates online file/object transfers up to `10x` faster than open-source `rsync`/`scp` via parallel multi-threaded network optimization, preserving POSIX/SMB metadata and verifying end-to-end data integrity (`60 TB` at `6 Gbps` finishes in `~24 hours`!).',
    [
      'single-threaded `scp` across millions of tiny files stalls on per-file round-trip latency.',
      '`60 TB` over `6 Gbps` (`~0.75 GB/s`) transfers online in **~1 day**—far faster than shipping physical Snowball hardware!',
      'AWS DMS migrates database rows/tables rather than POSIX NFS file hierarchies.',
    ],
    () => (60 * 8000) / (6 * 3600) < 24),

  mk(3, 'SAA3.1', 'SAA5', 'challenging',
    'A remote geological survey ship with **only a `50 Mbps` satellite link** collects **`140 TB` of seismic data** that must reach Amazon S3 within **10 days**. Online transfer at `80%` link utilization (`40 Mbps = 5 MB/s`) would take **`324 days`**! Which migration strategy meets the 10-day deadline?',
    'Ship two **AWS Snowball Edge Storage Optimized** (`~80 TB` usable each) ruggedized devices for offline transfer into S3',
    [
      'Enable S3 Transfer Acceleration over the 50 Mbps satellite bottleneck (`cannot exceed physical 50 Mbps!`)',
      'Run AWS DataSync with 64 parallel threads over the 50 Mbps link',
      'Request an AWS Snowmobile semi-truck (`for multi-petabyte 10+ PB data centers, not ships`)',
    ],
    'Rule of thumb: whenever online transfer takes **more than ~1 week** (`140,000,000 MB / 5 MB/s = 28,000,000s ~= 324 days >> 10 days`!), use offline **AWS Snowball Edge Storage Optimized** (`~80 TB` usable NVMe/HDD per device -> `2` devices hold `140 TB` with AES-256 KMS encryption!).',
    [
      'Transfer Acceleration optimizes WAN hops *after* the edge PoP, but can never push > 50 Mbps across the local satellite bottleneck!',
      'DataSync parallel threads still saturate at the physical `50 Mbps` (`~432 GB/day`) link ceiling.',
      'Snowmobile was built for `10+ PB` data-center evacuations, not `140 TB` aboard a vessel.',
    ],
    () => (140 * 1e6) / (5 * 86400) > 300 && 2 * 80 >= 140),

  mk(3, 'SAA3.1', 'SAA5', 'moderate',
    'An enterprise migrating complex on-premises **NetApp ONTAP** workloads to AWS requires **multi-protocol (`NFS + SMB + iSCSI`) access to the exact same datasets**, instantaneous **zero-copy `FlexClone` dev/test environments**, `SnapMirror` hybrid replication, inline compression/deduplication, and automatic tiering to cold capacity storage. Which service matches 100%?',
    'Amazon **FSx for NetApp ONTAP** (Multi-AZ)',
    [
      'Amazon EFS Standard (`NFSv4` only—no SMB, no iSCSI, no SnapMirror)',
      'Amazon FSx for OpenZFS (`NFS` only—no native SMB or NetApp SnapMirror)',
      'Amazon EBS `gp3` (`single-AZ block only—no NFS/SMB file shares`)',
    ],
    '**Amazon FSx for NetApp ONTAP** runs complete NetApp ONTAP storage OS in AWS—uniquely supporting simultaneous **NFS, SMB, and iSCSI** access, native **SnapMirror** hybrid sync, instantaneous space-efficient **FlexClones**, and automatic capacity-pool tiering.',
    [
      'EFS supports Linux NFSv4 only and lacks SMB, iSCSI, FlexClone, and SnapMirror.',
      'FSx for OpenZFS targets ZFS Linux NFS workloads (`no native SMB or NetApp SnapMirror`).',
      'EBS is raw block storage without multi-protocol NAS capabilities.',
    ]),

  mk(3, 'SAA3.1', 'SAA5', 'moderate',
    'A low-latency semiconductor EDA simulation workload running on Linux requires migrating an on-premises **ZFS** file server to AWS with **sub-millisecond latency (`~100–200 microseconds`), up to `1,000,000+ IOPS`, ZFS point-in-time snapshots, and in-place copy-on-write clones** over `NFSv3/v4`. Which FSx engine is purpose-built for this?',
    'Amazon **FSx for OpenZFS**',
    [
      'Amazon S3 Glacier Instant Retrieval accessed via REST HTTP calls',
      'Amazon FSx for Windows File Server (`SMB/NTFS` rather than OpenZFS `NFS`)',
      'AWS Storage Gateway Tape Gateway (`sequential VTL backup`)',
    ],
    '**Amazon FSx for OpenZFS** delivers managed OpenZFS storage on AWS Graviton/NVMe caching, hitting **million-scale IOPS at a few hundred microseconds** over `NFSv3/v4.1/v4.2` with native ZFS snapshots and zero-copy clones.',
    [
      'S3 Glacier Instant Retrieval is an object archive (`tens of ms`), not a microsecond POSIX ZFS filesystem.',
      'FSx for Windows serves Windows SMB/NTFS rather than OpenZFS NFS semantics.',
      'Tape Gateway is an archival backup interface unsuitable for live EDA chip simulations.',
    ]),

  mk(3, 'SAA3.1', 'SAA5', 'foundational',
    'An engineer mounts a new **Amazon EFS** file system onto an EC2 Linux instance (`running in private subnet 10.0.2.0/24`), yet `mount -t nfs4` **hangs and times out** (`Connection timed out`). DNS resolves the EFS mount target IP cleanly. What is the #1 SAA-C03 misconfiguration causing EFS mount timeouts?',
    'The EFS Mount Target Security Group blocks inbound `TCP 2049` (`NFS`) from EC2',
    [
      'Amazon EFS requires opening inbound UDP port 69 (`TFTP`) from `0.0.0.0/0`',
      'EFS mount targets work only inside public subnets with Elastic IP addresses',
      'S3 Bucket Public Access Block prevents EC2 from mounting EFS',
    ],
    'Every **Amazon EFS Mount Target** sits on an ENI inside your VPC subnet protected by a **VPC Security Group**—you must explicitly allow inbound **`TCP 2049` (`NFS`)** from the client EC2/ECS/Lambda Security Group!',
    [
      'NFSv4 runs strictly over **`TCP 2049`**, never UDP 69 TFTP.',
      'EFS mount targets are private VPC ENIs designed specifically for private subnets without public IPs.',
      'S3 Block Public Access has zero connection to Amazon EFS network mounts.',
    ],
    () => 2049 === 2049),

  mk(3, 'SAA3.1', 'SAA5', 'moderate',
    'External B2B logistics partners still upload nightly EDI CSV manifests using legacy **`SFTP` (`SSH File Transfer Protocol`) and `FTPS`** client scripts that they refuse to rewrite to AWS SDK calls, while your cloud data pipeline needs those files to land **directly inside Amazon S3 (or Amazon EFS)** with zero EC2 SFTP servers to patch! Which managed service bridges this?',
    'AWS Transfer Family managed `SFTP / FTPS` endpoints backed by S3 or EFS',
    [
      'AWS Global Accelerator translating SFTP commands into DynamoDB items',
      'Amazon Simple Notification Service (`SNS`) listening on TCP port 22',
      'Self-managed `vsftpd` on a single unpatched `t2.micro` in a public subnet',
    ],
    '**AWS Transfer Family** provides fully managed, Multi-AZ **SFTP, FTPS, FTP, and AS2** endpoints (with custom hostnames, static IPs via VPC/NLB, and AD/Lambda/Secrets Manager auth) writing files straight into **Amazon S3 or Amazon EFS**.',
    [
      'Global Accelerator routes Layer 4 packets to endpoints rather than terminating SFTP into S3.',
      'SNS is a pub/sub messaging service and never hosts TCP port 22 SFTP servers.',
      'a single unpatched `t2.micro` creates both a security liability and a single point of failure.',
    ]),

  mk(3, 'SAA3.1', 'SAA5', 'moderate',
    'Previously, when two concurrent jobs issued `PUT s3://reports/daily.json` or an app wrote a brand-new S3 object and **immediately** called `GET` or `LIST` 10 milliseconds later, architects worried about eventual consistency. What consistency guarantee does **Amazon S3** provide natively today across all Regions at `$0` extra cost?',
    'Strong read-after-write consistency across all `PUT`, `DELETE`, and `LIST` calls',
    [
      'Eventual consistency taking up to 60 seconds on overwrite `PUT`s and `DELETE`s',
      'Strong consistency on `GET` only if DynamoDB locks every S3 key externally',
      'Strong consistency restricted exclusively to S3 One Zone-IA buckets',
    ],
    'Amazon S3 natively provides **strong read-after-write consistency** automatically for **all** `GET`, `PUT`, `DELETE` (including overwrites!), `HEAD`, and `LIST` requests across **all storage classes and all Regions** with zero extra DynamoDB coordination needed!',
    [
      'legacy overwrite/delete eventual consistency was eliminated—S3 is strongly consistent across overwrites and deletes too.',
      'external DynamoDB S3 consistency guards (like old `EMRFS` S3Guard) are no longer required.',
      'strong consistency applies across *every* S3 storage class, not just One Zone-IA.',
    ]),

  mk(3, 'SAA3.1', 'SAA5', 'challenging',
    'An analytics application used to download an entire **`4 GB` GZIP-compressed CSV object** from Amazon S3 into Lambda (`blowing past memory and network budgets`) just to extract `12` matching rows (`SELECT * FROM s3object s WHERE s.region = \'WEST\'`)—or query across thousands of files serverlessly. What S3/analytics capability avoids pulling entire `4 GB` raw files over the network into compute?',
    'Query partitioned columnar Parquet in S3 directly via Amazon Athena',
    [
      'Download all 4 GB into API Gateway WebSocket memory on every request',
      'Copy all 4 GB CSVs into SSM Parameter Store Standard tier for indexing',
      'Mount the 4 GB S3 object over iSCSI Tape Gateway inside Lambda',
    ],
    'Converting CSVs into partitioned **Apache Parquet** and querying via **Amazon Athena** leverages **columnar projection + predicate pushdown** so only the exact matching row-groups and columns are read over the network—slashing I/O and latency by >95%!',
    [
      'API Gateway WebSockets cap frame/payload sizes in KB (`128 KB`), nowhere near `4 GB`.',
      'SSM Parameter Store caps at `4 KB` / `8 KB`, a million times smaller than `4 GB`.',
      'Lambda cannot mount iSCSI Tape Gateways.',
    ]),

  // =========================================================================
  // SAA3.2 Block Storage IOPS & Throughput: EBS & Instance Store (15)
  // =========================================================================
  mk(3, 'SAA3.2', 'SAA5', 'foundational',
    'An engineer provisions a **`100 GiB` Amazon EBS `gp3`** volume for a PostgreSQL workload requiring **`10,000 IOPS`** and **`500 MiB/s`** throughput. Because `gp3` includes **`3,000 IOPS`** and **`125 MiB/s`** free in its baseline price, how many **additional provisioned IOPS and MiB/s** must be billed above baseline—and does the engineer need to enlarge the `100 GiB` disk?',
    'Add `+7,000 IOPS` and `+375 MiB/s` above baseline with zero GiB disk size increase on `gp3`',
    [
      'Enlarge disk to `3,334 GiB` (`3 IOPS/GiB`) because `gp3` ties IOPS strictly to GiB capacity',
      'Switch to `io2` because `gp3` hard-caps at `3,000 IOPS` and `125 MiB/s` maximum',
      'Provision `+10,000 IOPS` and `+500 MiB/s` because `gp3` includes zero free baseline',
    ],
    'Unlike legacy `gp2` (`3 IOPS/GiB`), **`gp3` decouples IOPS and throughput from storage size**: keep the compact `100 GiB` disk (`since 10,000 <= 16,000 max gp3 IOPS` and `500 <= 1,000 max gp3 MiB/s`!) and pay strictly for **`10,000 - 3,000 = 7,000` extra IOPS** and **`500 - 125 = 375 MiB/s`**!',
    [
      '`3 IOPS/GiB` over-provisioning was the legacy `gp2` limitation eliminated by `gp3`!',
      '`gp3` scales up to **`16,000 IOPS`** and **`1,000 MiB/s`** (`3,000 / 125` is the *free baseline*, not the ceiling!).',
      'every `gp3` volume includes `3,000 IOPS` and `125 MiB/s` at zero extra charge.',
    ],
    () => (10000 - 3000 === 7000) && (500 - 125 === 375) && 10000 <= 16000),

  mk(3, 'SAA3.2', 'SAA5', 'moderate',
    'A clustered financial lock-manager runs across **4 Nitro EC2 instances (`r6i.4xlarge`) inside `us-east-1b`** that all need **concurrent low-latency block-level read/write access to the EXACT SAME shared `2 TiB` EBS volume**. Which EBS configuration AND guest filesystem rule are BOTH mandatory?',
    'An EBS `io2` volume with Multi-Attach (`same AZ`) formatted with a cluster-aware FS (`GFS2/OCFS2`)',
    [
      'An EBS `gp3` volume attached simultaneously across 3 different Availability Zones with `ext4`',
      'An EBS `io2` Multi-Attach volume formatted with standard Linux `XFS` or `NTFS` without clustering',
      'An EBS `st1` magnetic volume shared via Multi-Attach across 25 instances',
    ],
    '**EBS Multi-Attach** is supported strictly on Provisioned IOPS **`io1` and `io2`** volumes for up to **16 Nitro instances in the SAME Availability Zone**—and because EBS does not coordinate block locks across OS kernels, you **must** use a cluster-aware filesystem (`GFS2`, `OCFS2`) or raw block clustering (`ext4`/`XFS` corrupts immediately!).',
    [
      '`gp3` does not support Multi-Attach, and no EBS volume can attach directly across multiple AZs.',
      'mounting standard single-host `XFS`, `ext4`, or `NTFS` concurrently across multiple writers corrupts block metadata.',
      '`st1` HDD does not support Multi-Attach (`and Multi-Attach caps at 16 instances in 1 AZ`).',
    ],
    () => 4 <= 16),

  mk(3, 'SAA3.2', 'SAA5', 'foundational',
    'A real-time ad-bidding cache fleet on `i4i.4xlarge` instances needs **`600,000 random read IOPS` at `< 100 microseconds`** for temporary bid-scoring lookup tables that are **regenerated automatically from S3 in 90 seconds if a node fails**. What storage delivers this performance at lowest cost?',
    'Local EC2 Instance Store (`NVMe SSD`) on the `i4i` host',
    [
      'Amazon EBS `sc1` Cold HDD volumes striped in RAID 1',
      'Amazon EFS Standard mounted over network TCP port 2049',
      'Amazon S3 Standard-IA queried directly via HTTP on every bid',
    ],
    'Physically attached **EC2 Instance Store NVMe SSDs** (`I3, I4i, Im4gn, C6gd`) bypass network storage hops completely to deliver **millions of IOPS at sub-100-microsecond latency** included in the instance hourly price—ideal whenever data is **ephemeral, cached, or replicated across a cluster**!',
    [
      '`sc1` magnetic HDD delivers ~250 IOPS, thousands of times too slow for 600,000 random IOPS.',
      'networked NFS (`EFS`) adds millisecond latency unsuitable for 100-microsecond local cache lookups.',
      'S3 HTTP calls take milliseconds to tens of milliseconds and incur massive per-request charges at 600k RPS.',
    ]),

  mk(3, 'SAA3.2', 'SAA5', 'foundational',
    'An admin stores temporary scratch datasets on an **EC2 Instance Store (`NVMe`)** volume AND persistent application binaries on an **Amazon EBS `gp3`** root volume. First the admin clicks **Reboot instance**; an hour later the admin clicks **Stop instance** followed by **Start instance**. What survives each action?',
    'Reboot preserves both Instance Store and EBS; Stop + Start wipes Instance Store only',
    [
      'Reboot wipes Instance Store immediately while Stop + Start preserves Instance Store',
      'Both Reboot and Stop + Start wipe Amazon EBS volumes unless RAID 0 is configured',
      'Both Reboot and Stop + Start preserve EC2 Instance Store data indefinitely',
    ],
    'An OS/EC2 **Reboot** stays on the **exact same physical hypervisor**, keeping local Instance Store intact; **Stopping** an EBS-backed instance releases the physical host (and **Starting** places it on a new host), **wiping ephemeral Instance Store** while persistent networked **EBS** reattaches cleanly!',
    [
      'this reverses Reboot (`same host -> preserved`) and Stop/Start (`new host -> wiped`).',
      'Amazon EBS is persistent network block storage that survives both Reboot and Stop/Start.',
      'Instance Store is strictly lost upon `Stop`, `Hibernate`, `Terminate`, or underlying hardware failure.',
    ]),

  mk(3, 'SAA3.2', 'SAA5', 'moderate',
    'A Big Data team runs self-managed Apache Kafka log brokers on EC2 that perform **continuous, large-block (`1 MiB`) sequential disk writes and reads at `450 MiB/s` per disk** (`32 TiB` total) and wants **low magnetic HDD cost** rather than SSD pricing (`note: the OS boots from a separate small 30 GiB gp3 disk`). Which EBS volume type fits the `32 TiB` data disks?',
    'Amazon EBS `st1` Throughput Optimized HDD (`up to 500 MiB/s` non-boot sequential streaming)',
    [
      'Using `st1` as the single root **boot** volume without a `gp3` OS disk (`st1 cannot boot!`)',
      'Amazon EBS `io2 Block Express` provisioned at 200,000 random IOPS (`10x+ cost`)',
      'Amazon EBS `sc1` Cold HDD (`capped at 250 MiB/s < 450 MiB/s` needed)',
    ],
    '**EBS `st1` (Throughput Optimized HDD)** delivers up to **`500 MiB/s`** (`>= 450 MiB/s`) at magnetic HDD cost specifically for **large sequential streaming workloads** (`Kafka, MapReduce, Kinesis consumers, log warehouses`), paired with a separate small `gp3` boot disk since `st1/sc1` cannot boot EC2!',
    [
      'AWS explicitly prohibits using `st1` or `sc1` HDD volumes as bootable EC2 root volumes.',
      'paying Provisioned IOPS SSD rates (`io2`) for sequential streaming log writes wastes massive budget.',
      '`sc1` max throughput caps at `250 MiB/s` per volume, short of `450 MiB/s`.',
    ],
    () => 500 >= 450 && 250 < 450),

  mk(3, 'SAA3.2', 'SAA5', 'moderate',
    'A disaster-recovery drill restores `20` critical **`8 TiB` EBS `gp3` database volumes** from S3-backed **EBS Snapshots** right before peak traffic opens. Historically, newly restored EBS volumes suffer **high I/O latency ("first-touch penalty")** until lazy block hydration finishes! What AWS feature guarantees **100% instant provisioned performance the second a volume is restored**?',
    'Enable EBS Fast Snapshot Restore (`FSR`) in the target AZs',
    [
      'Run `rm -rf` across the restored disk to warm empty sectors',
      'Convert the restored `gp3` volumes into `sc1` Cold HDD volumes',
      'Disable EBS encryption so S3 blocks bypass lazy network loading',
    ],
    '**EBS Fast Snapshot Restore (`FSR`)** pre-initializes snapshot blocks in designated Availability Zones (billed per DSU-hour while enabled) so volumes created from that snapshot deliver **full provisioned IOPS/throughput immediately at creation with zero `dd`/`fio` pre-warming delay**!',
    [
      '`rm -rf` deletes production data rather than pre-hydrating snapshot blocks.',
      '`sc1` magnetic HDD drops IOPS drastically and still lazy-loads from S3 without FSR.',
      'lazy S3 block hydration applies to both encrypted and unencrypted EBS snapshots unless FSR is enabled.',
    ]),

  mk(3, 'SAA3.2', 'SAA5', 'challenging',
    'A high-throughput analytics engine on a single `m6in.16xlarge` (`100 Gbps` EBS-optimized bandwidth!) needs **`3,200 MiB/s` of sustained sequential block throughput** on persistent EBS storage, while minimizing cost compared with `io2 Block Express` (`4,000 MiB/s` max, expensive). Since a single `gp3` volume caps at **`1,000 MiB/s`**, how do you reach `3,200 MiB/s` cleanly with `gp3`?',
    'Stripe `4` EBS `gp3` volumes (`1,000 MiB/s` each) in software RAID 0 (`4,000 MiB/s >= 3,200`)',
    [
      'Attach `4` EBS `gp3` volumes mirrored in **RAID 1** (`caps at 1,000 MiB/s write` and wastes 75% space)',
      'Attach `1` single `gp3` volume and set throughput to `3,200 MiB/s` (`gp3 caps at 1,000 MiB/s`)',
      'Configure **RAID 5** across EBS volumes (`AWS explicitly discourages RAID 5/6 parity overhead on EBS!`)',
    ],
    '**RAID 0 (striping)** aggregates both IOPS and throughput across multiple EBS volumes (`4 * 1,000 MiB/s = 4,000 MiB/s >= 3,200 MiB/s`), backed by automated multi-volume crash-consistent AWS Backup / EBS Snapshots (`AWS discourages RAID 1 doubling EBS network writes and RAID 5/6 consuming 20–30% IOPS on parity`!).',
    [
      'RAID 1 mirrors identical writes across disks—it *never* increases write throughput above 1 disk (`1,000 MiB/s`) and EBS already mirrors internally within its AZ!',
      'a single `gp3` volume hard-caps at `1,000 MiB/s` and `16,000 IOPS`.',
      'AWS documentation explicitly advises against RAID 5 and RAID 6 on EBS because parity writes consume provisioned IOPS.',
    ],
    () => Math.ceil(3200 / 1000) === 4 && 4 * 1000 >= 3200),

  mk(3, 'SAA3.2', 'SAA5', 'foundational',
    'An engineer creates an `800 GiB` EBS `gp3` volume in **`us-east-1a`**, then launches a replacement EC2 instance in **`us-east-1b`** and tries to call `AttachVolume`—which fails! What is the standard AWS procedure to move or clone an EBS volume into another Availability Zone (`or another Region`)?',
    'Create an S3-backed EBS Snapshot and restore a new EBS volume inside `us-east-1b`',
    [
      'Enable EBS Multi-Attach to stretch the `us-east-1a` volume into `us-east-1b`',
      'Add a VPC Peering route between `us-east-1a` and `us-east-1b` for raw block attachment',
      'Toggle the volume `AvailabilityZone` string directly in place via `ModifyVolume`',
    ],
    'Every EBS volume is physically replicated **within one specific Availability Zone**; however, **EBS Snapshots** are stored durably across multiple AZs in Amazon S3, allowing you to restore a new volume into **any AZ in that Region** (or `CopySnapshot` to another Region)!',
    [
      'even `io2` Multi-Attach works strictly within the *same* Availability Zone.',
      'EBS attaches over AWS Nitro hypervisor storage fabric within one AZ, never over VPC Peering.',
      '`ModifyVolume` can live-edit size, volume type (`gp2 -> gp3`), and IOPS, **never** `AvailabilityZone`!',
    ]),

  mk(3, 'SAA3.2', 'SAA5', 'moderate',
    'A production database runs on a `500 GiB` legacy **`gp2`** EBS volume that is `92%` full and throttling at `1,500` baseline IOPS. Operations wants to **both expand it to `1,000 GiB` AND upgrade its type to `gp3` with `8,000 IOPS`—with ZERO downtime and without detaching the volume**! Is this possible?',
    'Yes—resize live via EBS Elastic Volumes (`ModifyVolume`), then extend the OS filesystem online',
    [
      'No—changing `gp2` to `gp3` requires stopping EC2 and detaching the root disk first',
      'Yes, and you can also shrink a `1,000 GiB` EBS volume back down to `500 GiB` in place via `ModifyVolume`',
      'No—upgrading IOPS requires migrating data over FTP to a second EC2 server',
    ],
    '**EBS Elastic Volumes (`ModifyVolume`)** allows **zero-downtime live increases in volume size, live type migrations (`e.g., gp2 -> gp3 -> io2`), and live IOPS/throughput adjustments** without detaching—followed by an online OS filesystem resize (`note: Elastic Volumes can NEVER shrink GiB in place`!).',
    [
      'modern Nitro/current-generation instances support live `ModifyVolume` (`gp2 -> gp3`) with zero detachment or stop.',
      'EBS volumes can **only increase** in GiB size via `ModifyVolume`—shrinking requires attaching a smaller new volume and copying files at the OS level!',
      'live `ModifyVolume` avoids server-to-server file migrations completely.',
    ],
    () => 1000 > 500),

  mk(3, 'SAA3.2', 'SAA5', 'moderate',
    'An EC2 instance has `1` root EBS volume and `4` attached data EBS volumes (`RAID 0`) hosting a busy PostgreSQL database. Taking 5 individual `CreateSnapshot` calls one by one produces **skewed timestamps** across the 5 disks (`corrupting RAID/WAL crash consistency!`). What single EBS call snapshots **all 5 attached volumes at the exact same crash-consistent point in time**?',
    'Call multi-volume `CreateSnapshots` targeting the EC2 instance directly',
    [
      'Snapshot one volume per hour across five hours while writes continue',
      'Enable S3 Versioning on the EC2 Security Group',
      'Copy `/dev/nvme*` sequentially with `cp` while PostgreSQL writes dirty pages',
    ],
    'The multi-volume **`CreateSnapshots`** API coordinates I/O across **all EBS volumes attached to a single EC2 instance** automatically at one exact crash-consistent point in time—without needing to stop the instance or unmount RAID arrays!',
    [
      'staggering 5 volume snapshots across 5 hours guarantees irrecoverable RAID 0 stripe corruption.',
      'S3 Versioning does not coordinate block-storage EBS volume snapshots.',
      'uncordinated live raw device `cp` reads torn blocks across multi-disk stripes.',
    ]),

  mk(3, 'SAA3.2', 'SAA5', 'moderate',
    'How much **Provisioned IOPS** can be configured per GiB (`max IOPS : GiB ratio`) on standard **EBS `gp3`** (`500:1`) versus **`io2` (`500:1`)** versus **`io2 Block Express` (`1,000:1`)**—specifically, what is the **minimum GiB size** of an `io2 Block Express` volume needed to provision **`80,000 IOPS`**?',
    'At `1,000 : 1` on `io2 Block Express`, `80 GiB` suffices!',
    [
      '`26,667 GiB` (`26.7 TiB`), assuming a `3 : 1` IOPS-to-GiB ratio',
      '`1,600 GiB`, assuming a `50 : 1` legacy `io1` ratio',
      '`80,000 GiB`, assuming `1` IOPS per GiB',
    ],
    '`io2 Block Express` supports up to a **`1,000 : 1` IOPS-to-GiB ratio** (up to `256,000 IOPS` max), so achieving `80,000 IOPS` requires as little as **`80,000 / 1,000 = 80 GiB`** (`standard io2 is 500:1 -> 160 GiB`, compared to `io1` `50:1 -> 1,600 GiB`!).',
    [
      '`3 : 1` was the legacy `gp2` baseline ratio.',
      '`50 : 1` (`1,600 GiB`) is the older `io1` ceiling, whereas `io2 Block Express` supports `1,000 : 1`.',
      '`1 : 1` dramatically understates SSD Provisioned IOPS density.',
    ],
    () => 80000 / 1000 === 80),

  mk(3, 'SAA3.2', 'SAA5', 'foundational',
    'A database server provisions `32,000 IOPS` (`256 KiB` average I/O size? Or `16 KiB` = `500 MiB/s`) on an EBS `io2` volume, yet `VolumeQueueLength` spikes and actual disk throughput plateaus at **`160 MiB/s`**! Checking the EC2 console reveals the database is running on an undersized **`m6i.large`** (`whose baseline EC2-to-EBS network bandwidth is lower than 500 MiB/s`!). What limits performance here?',
    'The EC2 EBS-optimized bandwidth cap bottlenecks throughput; upsize the EC2 instance',
    [
      'EBS `io2` volumes throttle automatically whenever attached inside a private subnet',
      'VPC Network ACLs cap internal Nitro EBS storage frames at `160 MiB/s`',
      'Enabling KMS encryption cuts `io2` throughput by 70% on Nitro instances',
    ],
    'Realized block throughput equals **`min(EBS Volume Limit, EC2 Instance EBS-Optimized Bandwidth)`**! Even if an `io2` volume is provisioned for `1,000 MiB/s`, attaching it to a small EC2 size caps throughput at that instance dedicated EBS link!',
    [
      'subnet public/private routing has zero effect on dedicated Nitro EBS storage fabric.',
      'EBS traffic flows over dedicated storage fabric rather than customer subnet NACLs.',
      'Nitro hardware offloads AES-XTS EBS encryption in silicon with negligible throughput impact.',
    ]),

  mk(3, 'SAA3.2', 'SAA5', 'moderate',
    'An engineer configures automated nightly EBS snapshots (`retained 14 days`) on a `4 TiB` volume where only **`50 GiB`** of blocks change each day. How much S3 snapshot storage does AWS bill across all 14 snapshots (`incremental behavior`), and what happens if **Snapshot #1 (Day 1)** is deleted on Day 15?',
    'Snapshots are incremental (`~4.63 TiB` total); deleting #1 safely forwards blocks',
    [
      'AWS bills `14 * 4 TiB = 56 TiB` because every EBS snapshot copies all 4 TiB in full',
      'Deleting Snapshot #1 corrupts Snapshots #2 through #14 because base blocks vanish',
      'Snapshots are stored inside the single Availability Zone and lost if that AZ fails',
    ],
    'EBS Snapshots copy **only changed blocks since the last snapshot** (`incremental`), and AWS reference-counts blocks behind the scenes so deleting the oldest snapshot **automatically preserves any blocks still referenced by newer snapshots** while deleting exclusively orphaned blocks!',
    [
      'only the very first snapshot copies all allocated blocks; subsequent snapshots bill strictly for changed `50 GiB` deltas.',
      'AWS snapshot lifecycle automatically shifts referenced base blocks forward so remaining snapshots stay 100% restorable.',
      'EBS snapshots are stored redundantly across **multiple Availability Zones** in AWS-managed S3.',
    ],
    () => (4096 + 13 * 50) === 4746 && 4746 < 14 * 4096),

  mk(3, 'SAA3.2', 'SAA5', 'challenging',
    'To prevent ransomware or rogue scripts from deleting critical **EBS Snapshots** (`even outside AWS Backup`), which native **Amazon EBS** feature locks snapshots directly into **WORM Governance or Compliance mode** for a specified retention duration (`1–36,500 days`)?',
    'Amazon **EBS Snapshot Lock** (Compliance mode locks snapshots against deletion even by root after cooling-off)',
    [
      'EBS Recycle Bin alone without retention rules (`root can still empty unlocked rules` unless IAM-locked, vs WORM Snapshot Lock)',
      'Enabling EC2 Termination Protection on the running instance',
      'Formatting the EBS volume with read-only ISO9660 inside Linux',
    ],
    '**EBS Snapshot Lock** enforces WORM immutability directly on EBS snapshots (`Governance` or root-proof `Compliance` mode after the `1–72 hour` cooling-off period expires); pairing with **Recycle Bin for EBS Snapshots** also catches accidental unlocked deletes!',
    [
      'Snapshot Lock Compliance Mode provides true WORM immutability against credential compromise.',
      'EC2 Termination Protection guards the VM instance, not `ec2:DeleteSnapshot` API calls.',
      'guest OS filesystem flags have zero effect on AWS control-plane `DeleteSnapshot` calls.',
    ]),

  mk(3, 'SAA3.2', 'SAA5', 'foundational',
    'When an EC2 instance terminates during an Auto Scaling scale-in event, its **`gp3` OS root volume disappears automatically**, whereas a **secondary `2 TiB` data EBS volume attached after launch remains `available` (unattached) and keeps billing monthly**! Why did the two EBS volumes behave differently?',
    '`DeleteOnTermination` defaults to `true` on root EBS and `false` on extra data EBS',
    [
      'Additional data EBS volumes can never be deleted until 90 days after detachment',
      'Root EBS volumes are actually ephemeral Instance Store volumes in disguise',
      'Auto Scaling deletes volumes smaller than 100 GiB and keeps volumes above 1 TiB',
    ],
    'AWS sets the block-device mapping attribute **`DeleteOnTermination = true`** by default on the **root volume** and **`false`** on **secondary EBS volumes** to protect persistent data by default (you can override `DeleteOnTermination` in your Launch Template!).',
    [
      'unattached `available` EBS volumes can be snapshotted and deleted immediately if unneeded.',
      'EBS-backed root volumes are genuine networked EBS volumes governed by `DeleteOnTermination`.',
      '`DeleteOnTermination` depends on the block-device flag, never volume GiB size.',
    ]),

  // =========================================================================
  // SAA3.3 Elastic Compute: EC2 Families, Placement, Lambda & Containers (14)
  // =========================================================================
  mk(3, 'SAA3.3', 'SAA5', 'foundational',
    'A quantitative computational-fluid-dynamics (`CFD`) MPI solver runs across `32` tightly coupled `hpc6a` / `c7gn` EC2 instances that exchange billions of messages per second and require **lowest-possible inter-node microsecond latency, non-blocking bisection bandwidth, and `100+ Gbps` OS-bypass RDMA** inside one Availability Zone. Which configuration is optimal?',
    '**Cluster Placement Group** in a single AZ with **Elastic Fabric Adapter (`EFA`)** enabled',
    [
      'Spread Placement Group spanning 3 Availability Zones (`capped at 7/AZ` and adds cross-AZ ms latency)',
      'Partition Placement Group spreading nodes across distant racks in 3 AZs',
      'Standard public IPv4 routing across NAT Gateways between instances',
    ],
    'A **Cluster Placement Group** packs instances onto adjacent high-speed low-oversubscription hardware inside **1 AZ**, and **Elastic Fabric Adapter (`EFA`)** provides OS-bypass `libfabric` RDMA for tightly coupled MPI/HPC and distributed ML training (launch all nodes in a single request so contiguous capacity succeeds!).',
    [
      'Spread Placement caps at **`7` instances/AZ** (`21` max across 3 AZs < `32`!) and separates hardware, increasing latency.',
      'Partition Placement separates failure racks for HDFS/Kafka rather than packing nodes tightly for MPI latency.',
      'public IP / NAT routing adds millisecond hops and `$0.045/GB` fees.',
    ],
    () => 32 > 3 * 7),

  mk(3, 'SAA3.3', 'SAA5', 'foundational',
    'A critical consensus quorum (`5` ZooKeeper / etcd coordinator VMs in `us-east-1a` and `5` in `us-east-1b`) requires **strictly zero two instances sharing the same underlying physical rack, power supply, or top-of-rack switch**. Because each AZ has `5 <= 7` instances, which Placement Group guarantees 1 instance per rack?',
    '**Spread Placement Group** (`strictly 1 instance per distinct hardware rack, max 7 per AZ`)',
    [
      'Cluster Placement Group (`packs all 5 instances onto the same rack!`)',
      'Dedicated Instances without a Placement Group (`may co-locate on the same host/rack`)',
      'Auto Scaling Capacity Rebalancing (`manages Spot replacement, not rack anti-affinity`)',
    ],
    '**Spread Placement Groups** place every single instance onto a **completely distinct underlying hardware rack** with independent power and networking, supporting up to **`7` running instances per Availability Zone** (`5 <= 7` fits cleanly!).',
    [
      'Cluster Placement maximizes single-rack co-location—so one rack power loss kills all 5 quorum nodes at once!',
      'Dedicated Instances isolate you from *other AWS accounts*, not from *your own* instances landing on the same host.',
      'Spot Capacity Rebalancing does not enforce physical rack anti-affinity.',
    ],
    () => 5 <= 7),

  mk(3, 'SAA3.3', 'SAA5', 'moderate',
    'Match four production workloads to their optimal **Amazon EC2 Instance Family** (`C`, `R`, `I`, `G/P/Inf`):\n(1) In-memory SAP HANA / `512 GiB` Redis cache\n(2) CPU-bound video encoding & high-RPS web frontends\n(3) Self-managed ScyllaDB/NoSQL needing high local NVMe random IOPS\n(4) Deep-learning LLM GPU training & inference:',
    '`(1) R / X` Memory, `(2) C` Compute, `(3) I` NVMe, `(4) P / G / Trn` GPU/ML',
    [
      '`(1) C` (Compute), `(2) R` (Memory), `(3) T` (Burstable), `(4) M` (General)',
      '`(1) I` (Storage), `(2) P` (GPU), `(3) C` (Compute), `(4) R` (Memory)',
      '`(1) T` (Burstable), `(2) D` (Dense HDD), `(3) G` (GPU), `(4) C` (Compute)',
    ],
    'AWS EC2 naming conventions: **`R` / `X`** = Memory-optimized (`high RAM:vCPU`); **`C`** = Compute-optimized (`high clock/vCPU:cost`); **`I`** = Storage-optimized (`fast local NVMe IOPS`; `D` = dense HDD); **`P / G / Trn / Inf`** = GPU / Trainium / Inferentia ML accelerators!',
    [
      'this swaps Compute (`C`) and Memory (`R`) and puts heavy NoSQL I/O onto burstable `T` instances.',
      'this scrambles every workload family (`P` GPUs are overkill for web servers while `R` lacks GPUs for LLM training).',
      'burstable `T` instances throttle CPU credits under sustained SAP HANA load.',
    ]),

  mk(3, 'SAA3.3', 'SAA5', 'moderate',
    'A Spring Boot **Java 21** REST API deployed on **AWS Lambda** (`invoked irregularly by customers`) suffers **`4.5-second` JVM class-loading cold starts** on initial bursts, and the team wants **near-zero cold-start latency at `$0` idle pre-warming hourly fee**! Which AWS Lambda feature snapshots an initialized Firecracker microVM after `Init` and restores it in milliseconds?',
    '**AWS Lambda SnapStart** (caches encrypted initialized microVM snapshots at no extra hourly warm fee)',
    [
      'Increasing Lambda timeout from 30 seconds up to 900 seconds (`15 minutes`)',
      'Moving all JAR dependencies into an external public HTTP server downloaded on every request',
      'Setting Lambda Reserved Concurrency to `1` (`throttles concurrent requests at 2+ RPS!`)',
    ],
    '**Lambda SnapStart** (supported for Java, Python, and .NET managed runtimes) runs your function initialization phase once on publish, snapshots the memory/disk microVM state, and resumes new execution environments in **sub-second latency** without continuous **Provisioned Concurrency** idle fees! (`Use Provisioned Concurrency when strict zero-jitter warm pools or any runtime/container is needed`.)',
    [
      'raising the max timeout ceiling does nothing to speed up 4.5-second JVM initialization.',
      'downloading JARs over HTTP on every invocation makes startup drastically *slower*.',
      'setting `ReservedConcurrency = 1` caps max simultaneous executions at `1` (`HTTP 429` for everyone else!) and does not pre-warm.',
    ]),

  mk(3, 'SAA3.3', 'SAA5', 'moderate',
    'An AWS Lambda image-resizing function (`CPU-bound Sharp/SIMD computation`) currently runs with **`256 MB` RAM** and takes **`3,600 ms`**, whereas bumping memory **`6x` to `1,536 MB` RAM** drops execution time **`6x` to `600 ms`**! Why did changing **Memory (`MB`)** speed up a purely **CPU-bound** function by `6x` at nearly **identical GB-second cost**?',
    'AWS Lambda scales vCPU and network proportionally with Memory (`~1,769 MB = 1 vCPU`)',
    [
      'Lambda unlocks GPU hardware automatically whenever memory exceeds 1,024 MB',
      'Lambda skips TLS signature verification above 1,000 MB RAM',
      'Higher memory disables CloudWatch Logs billing and doubles timeout to 30 minutes',
    ],
    'In AWS Lambda, you do not pick vCPUs separately—**vCPU shares scale linearly with Memory (`128 MB` up to `10,240 MB`, `1,769 MB = 1 vCPU`, up to `6 vCPUs`)**! Because `256 MB * 3.6s = 921.6 MB-s` and `1,536 MB * 0.6s = 921.6 MB-s`, the user gets **`6x` faster latency for ~$0 extra compute cost**!',
    [
      'AWS Lambda standard environments allocate CPU cores (`x86_64` or `arm64` Graviton2), not GPUs.',
      'TLS security stays fully enforced regardless of memory size.',
      'Lambda max timeout is always **`15 minutes` (`900s`)** regardless of memory.',
    ],
    () => Math.abs((256 * 3.6) - (1536 * 0.6)) < 1e-9),

  mk(3, 'SAA3.3', 'SAA5', 'foundational',
    'A nightly genomics simulation runs as a Docker container requiring **`64 GB` RAM**, **`16` vCPUs**, and **`3.5 hours`** of uninterrupted compute per sample (`1,200` samples queued each night), automatically spinning compute **up from `0` to hundreds of Spot/On-Demand instances and back down to `0` at dawn**. Why does **AWS Lambda** fail here, and which managed service fits?',
    'Lambda caps at `15 min` and `10 GB` RAM; run the job on AWS Batch (Spot/Fargate)',
    [
      'Run inside AWS Lambda by setting `Timeout = 14400` seconds (`Lambda max is 900s!`)',
      'Deploy onto CloudFront Functions at edge locations (`max < 1 ms` CPU, `2 MB` memory)',
      'Use API Gateway REST API synchronous integration (`29-second` integration timeout)',
    ],
    'AWS Lambda enforces hard ceilings of **`15 minutes` (`900s`) duration** and **`10,240 MB` (`10 GB`) RAM / `6` vCPUs**; **AWS Batch** dynamically provisions optimal EC2/Spot/Fargate compute environments from `0` to thousands of cores for multi-hour high-RAM containerized batch jobs!',
    [
      'Lambda rejects any timeout above `900 seconds` (`15 minutes`).',
      'CloudFront Functions execute sub-millisecond header manipulations in JavaScript, not 3.5-hour 64 GB Docker jobs.',
      'API Gateway REST integrations time out in seconds (`29s` default), not hours.',
    ],
    () => (3.5 * 60 > 15) && (64 > 10)),

  mk(3, 'SAA3.3', 'SAA5', 'moderate',
    'A Kubernetes platform team runs **Amazon EKS** (`or Amazon ECS`) and wants **zero EC2 worker nodes to patch, zero AMI upgrades, and zero cluster-autoscaler EC2 bin-packing**, paying strictly per pod/task vCPU-second and GB-second. Which serverless compute engine backs **both** ECS and EKS?',
    'AWS Fargate serverless compute profile for Amazon ECS and EKS',
    [
      'Amazon Lightsail Containers connected to EKS control planes',
      'EC2 Dedicated Hosts managed manually with `kubectl drain` every week',
      'AWS Outposts on-premises hardware racks',
    ],
    '**AWS Fargate** runs each ECS Task or EKS Pod in its own isolated serverless microVM—eliminating EC2 worker node provisioning, OS kernel patching, and cluster over-provisioning (`note: GPU workloads and DaemonSets require EC2 managed node groups / Karpenter rather than Fargate`!).',
    [
      'Lightsail does not act as a serverless data-plane compute provider for Amazon EKS.',
      'Dedicated Hosts maximize manual physical-host administration rather than removing node management.',
      'Outposts deploys physical racks on premises rather than serverless cloud containers.',
    ]),

  mk(3, 'SAA3.3', 'SAA5', 'moderate',
    'A bursty internal dev tool runs on **`t3.medium` (burstable performance)** EC2 instances in `Standard` mode (`not Unlimited`). Every Thursday afternoon during load tests, response latency suddenly spikes `5x` while CloudWatch shows `CPUUtilization` flat-lining at exactly **`20%`** even though `top` inside Linux shows `0%` idle! What happened?',
    'Exhausted `t3` CPU credits (`20%` cap); enable `T3 Unlimited` or `m7g`',
    [
      'The Application Load Balancer capped HTTP requests at 20 per minute',
      'Amazon EBS `gp3` throttled network packets to 20% of 1 Gbps',
      'VPC Security Groups drop 80% of packets every Thursday afternoon',
    ],
    'Burstable **`T` family (`t3, t3a, t4g`)** instances earn CPU credits below baseline (`20%` on `t3.medium`) and burn credits above baseline; in `Standard` mode, hitting **`CPUCreditBalance = 0`** hard-throttles CPU to `20%`! Enabling **`Unlimited` mode** bursts seamlessly (`paying small surplus credit fees ONLY if 24h average exceeds baseline`, otherwise move sustained high-CPU apps to `C` or `M`!).',
    [
      'ALBs scale elastically without throttling EC2 guest CPU to 20%.',
      'an EBS I/O bottleneck shows high `iowait`, whereas flat-lining at the exact 20% baseline with `CPUCreditBalance = 0` is textbook T-series credit exhaustion.',
      'Security Groups never rate-limit CPU.',
    ],
    () => 20 < 100),

  mk(3, 'SAA3.3', 'SAA5', 'challenging',
    'An AWS Lambda function (`concurrency peaks at 800`) processes uploaded `1.5 GB` video files by downloading from S3, extracting keyframes with `ffmpeg`, and re-uploading thumbnails. Previously, Lambda `/tmp` ephemeral disk was fixed at `512 MB`, forcing network EFS mounts! Can Lambda handle `1.5 GB` directly in fast local `/tmp` today without mounting EFS?',
    'Yes—increase Lambda Ephemeral Storage (`/tmp`) up to `10,240 MB` (`e.g., 2,048 MB` local scratch)',
    [
      'No—Lambda `/tmp` is still permanently hard-capped at `512 MB` across all Regions',
      'Store the 1.5 GB temporary video inside Lambda environment variables (`4 KB` limit!)',
      'Pass the 1.5 GB binary video inline inside the synchronous Lambda JSON event payload (`6 MB` limit!)',
    ],
    'AWS Lambda lets you configure local **`/tmp` ephemeral storage anywhere from `512 MB` (free baseline) up to `10,240 MB` (`10 GB`)**—ideal for fast, isolated per-invocation scratch files up to `10 GB` (whereas **Amazon EFS on Lambda** fits when files exceed `10 GB` or must be **shared persistently across invocations**!).',
    [
      'Lambda expanded `/tmp` from `512 MB` up to `10,240 MB` (`10 GB`).',
      'Lambda environment variables total at most `4 KB` across all keys.',
      'Lambda invocation payloads cap at `6 MB` synchronous (`256 KB` asynchronous), far below `1.5 GB`.',
    ],
    () => 2048 >= 1536 && 2048 <= 10240),

  mk(3, 'SAA3.3', 'SAA5', 'moderate',
    'A stateless Go / Python / Node.js containerized API and an RDS PostgreSQL / ElastiCache Redis stack want up to **`40%` better price-performance** (`~20% lower hourly cost + higher throughput per watt`) on AWS with minimal effort. Which processor architecture family delivers this across EC2 (`m7g, c7g, r7g`), Fargate, Lambda, RDS, and ElastiCache?',
    'AWS Graviton (`arm64` `g`-suffix families) with multi-arch builds',
    [
      'Legacy previous-generation `m4` and `c4` x86 instances',
      'Dedicated x86 Bare Metal `.metal` instances running idle cores',
      'GPU `p4d.24xlarge` instances running single-threaded Node.js REST CRUD',
    ],
    'Custom-designed **AWS Graviton (`ARM64`)** processors (`m7g, c7g, r7g`, Lambda `arm64`, Fargate `ARM64`, RDS/Aurora/ElastiCache/OpenSearch `g` nodes) deliver up to **40% better price-performance** for interpreted languages, compiled multi-arch Go/Rust/Java containers, and managed engines!',
    [
      'older `m4/c4` generations cost more per unit of performance than modern Nitro Graviton.',
      'bare-metal x86 hosts target specialized hypervisors/licensing rather than cloud-native price-performance.',
      'attaching 8 enterprise GPUs to an I/O-bound Node.js CRUD app wastes tens of thousands of dollars per month.',
    ]),

  mk(3, 'SAA3.3', 'SAA5', 'moderate',
    'One critical payment Lambda (`needs guaranteed capacity up to 400 concurrent executions`) shares an AWS account (`1,000` regional concurrency quota) with a noisy experimental analytics Lambda that occasionally spikes to `1,000` concurrent runs and **throttles (`429`) the whole account—including payments**! How do you isolate the two?',
    'Set Reserved Concurrency (`400` on Payment to guarantee capacity, and cap Analytics at `200`)',
    [
      'Increase analytics Lambda timeout to 15 minutes so invocations stay open longer',
      'Enable Lambda SnapStart on the analytics function (`speeds init, does not cap concurrency`)',
      'Put both Lambda functions inside the same VPC Security Group',
    ],
    'Lambda **Reserved Concurrency** (`$0` feature!) does two things simultaneously: it **guarantees** a dedicated slice of your regional concurrency pool exclusively for that function AND **hard-caps** that function so a runaway neighbor can never exhaust account-wide concurrency!',
    [
      'longer execution duration *increases* concurrent active invocations (`Concurrency = RPS * Duration` by Little Law!).',
      'SnapStart reduces cold-start time without restricting runaway concurrency.',
      'VPC Security Groups govern network ports and have zero awareness of Lambda concurrency quotas.',
    ],
    () => 1000 - (400 + 200) === 400),

  mk(3, 'SAA3.3', 'SAA5', 'foundational',
    'Using **Little Law (`Concurrency = Requests_Per_Second * Duration_Seconds`)**, how many concurrent AWS Lambda execution environments are active in steady state when a webhook processes **`250 requests/second`** and each invocation averages **`0.4 seconds` (`400 ms`)**?',
    '`100` concurrent executions (`250 RPS * 0.4s = 100`)',
    [
      '`250` concurrent executions (`ignoring sub-second 0.4s completion reuse`)',
      '`625` concurrent executions (`dividing 250 by 0.4 instead of multiplying`)',
      '`1,000` concurrent executions (`multiplying 250 by 4 full seconds`)',
    ],
    'Each warm Lambda environment finishes `1 / 0.4 = 2.5` requests per second, so `Concurrency = Arrival Rate * Average Duration = 250 * 0.4 = 100` concurrent environments (`well within the default 1,000 regional soft limit`).',
    [
      '`250` concurrency would occur only if average duration equaled `1.0` full second.',
      'dividing `250 / 0.4 = 625` inverts Little Law.',
      '`400 ms` equals `0.4 seconds`, not `4.0 seconds`.',
    ],
    () => 250 * 0.4 === 100),

  mk(3, 'SAA3.3', 'SAA5', 'challenging',
    'Ten different AWS Lambda functions (`written in Python and Node.js`) all share the **exact same `45 MB` internal cryptography & observability SDK + C-compiled `libxml` binaries**. Copy-pasting `45 MB` into all 10 deployment `.zip` packages bloats CI/CD builds and complicates security patching! Which native Lambda feature centralizes shared libraries across functions (and even across accounts)?',
    'Package shared libraries into a versioned AWS Lambda Layer mounted under `/opt`',
    [
      'Paste 45 MB of compiled binaries into Lambda Environment Variables (`4 KB max!`)',
      'Use CloudFront Functions to inject shared C binaries at runtime',
      'Attach an EBS `io2` Multi-Attach volume directly onto all 10 Lambda functions',
    ],
    '**AWS Lambda Layers** let you publish immutable versioned archives of shared libraries, custom runtimes, or config files (`mounted automatically under /opt`, up to `5` layers per function within the `250 MB` unzipped code+layers limit; for `> 250 MB` up to **`10 GB`**, package Lambda as an **OCI Container Image** in ECR!).',
    [
      'environment variables cap at `4 KB` total, `11,000x` smaller than `45 MB`.',
      'CloudFront Functions run tiny edge JS snippets and have zero relationship to backend Lambda packages.',
      'Lambda cannot attach EBS volumes (`only EFS or /tmp`).',
    ],
    () => 45 < 250),

  mk(3, 'SAA3.3', 'SAA5', 'moderate',
    'A data-science team deploys a massive PyTorch inference model inside **AWS Lambda** whose dependencies + model weights total **`3.8 GB`**. Standard `.zip` Lambda uploads reject anything over **`50 MB` zipped / `250 MB` unzipped**! Can AWS Lambda still run this `3.8 GB` package without external EFS downloads?',
    'Yes—package and deploy the Lambda function as an Amazon ECR Container Image (`up to 10 GB`)',
    [
      'No—split the 3.8 GB zip across 16 Lambda Layers (`still capped at 250 MB total unzipped`!)',
      'Compress 3.8 GB with GZIP and upload to `.zip` API (`still capped at 250 MB unzipped`!)',
      'Store the 3.8 GB package inside API Gateway stage variables',
    ],
    'While `.zip` + Layers combined hard-cap at **`250 MB` unzipped**, **AWS Lambda Container Image support** runs OCI images stored in **Amazon ECR up to `10 GB` in size** (`3.8 GB <= 10 GB` fits cleanly with lazy chunk loading)!',
    [
      'Lambda allows at most `5` layers AND the combined unzipped function + all layers still hard-caps at **`250 MB`**!',
      'AWS enforces the `250 MB` unzipped limit on `.zip` deployments regardless of zip compression ratio.',
      'API Gateway stage variables hold tiny string values, not gigabyte binaries.',
    ],
    () => 3.8 <= 10 && 3800 > 250),

  // =========================================================================
  // SAA3.4 Database & Caching Acceleration: DAX, ElastiCache, Aurora, Athena (14)
  // =========================================================================
  mk(3, 'SAA3.4', 'SAA5', 'foundational',
    'Calculate the exact **Provisioned `RCUs` and `WCUs`** required for an **Amazon DynamoDB** table sustaining:\n• **`120` Strongly Consistent reads/sec** of items averaging **`6 KB`** each\n• **`80` Eventually Consistent reads/sec** of items averaging **`8 KB`** each\n• **`50` standard writes/sec** of items averaging **`2.3 KB`** each:',
    '**`320 RCUs`** (`240` strong + `80` eventual) and **`150 WCUs`** (`50 * ceil(2.3) = 150`)',
    [
      '`260 RCUs` and `115 WCUs` (`failing to round 6 KB up to 8 KB and 2.3 KB up to 3 KB`)',
      '`400 RCUs` and `50 WCUs` (`forgetting eventual reads cost half and writes bill per 1 KB`)',
      '`160 RCUs` and `300 WCUs` (`treating strong reads as 0.5x and writes as 2x transactional`)',
    ],
    'Always round item size UP first! (1) Strong reads: `ceil(6 / 4) = 2` units * `120` = **`240 RCUs`**; (2) Eventual reads: `ceil(8 / 4) = 2` units * `0.5` * `80` = **`80 RCUs`** (`Total = 240 + 80 = 320 RCUs`); (3) Standard writes: `ceil(2.3 / 1) = 3` units * `50` = **`150 WCUs`**!',
    [
      'DynamoDB rounds *each item operation* UP to the next `4 KB` (`reads`) or `1 KB` (`writes`) integer multiple before multiplying by RPS.',
      'eventual consistency halves RCU cost (`0.5x`), while a `2.3 KB` write consumes `3 WCUs`, not `1`.',
      'transactional writes cost `2x` (`300 WCUs`), whereas standard writes cost `1 WCU per ceil(KB)`.',
    ],
    () => {
      const strongRcu = Math.ceil(6 / 4) * 120;
      const eventualRcu = Math.ceil(8 / 4) * 0.5 * 80;
      const wcu = Math.ceil(2.3 / 1) * 50;
      return (strongRcu + eventualRcu === 320) && (wcu === 150);
    }),

  mk(3, 'SAA3.4', 'SAA5', 'foundational',
    'A product-catalog microservice written against the **Amazon DynamoDB SDK** (`GetItem` and `Query`) experiences `100:1` read-to-write ratios during flash sales (`hot celebrity SKUs hit 25,000 reads/sec`, exceeding the **`3,000 RCU` single-partition limit**!) and needs **microsecond read latency with minimal code changes**. Which service solves both hot-key throttling and latency?',
    '**Amazon DynamoDB Accelerator (`DAX`)** (API-compatible in-memory write-through DynamoDB cache)',
    [
      'Adding 10 DynamoDB Global Secondary Indexes (`GSIs` share/consume separate throughput, do not cache hot `GetItem` keys in microseconds)',
      'Switching all catalog reads from Eventually Consistent to Transactional Reads (`4x RCU burn!`)',
      'Enabling DynamoDB Point-in-Time Recovery (`PITR`)',
    ],
    '**DynamoDB DAX** speaks the exact same DynamoDB API (just point the SDK client at the DAX cluster endpoint!), serving cached `GetItem` and `Query` hits from RAM in **microseconds** and absorbing `25,000 RPS` hot-key bursts before they ever hit the `3,000 RCU` partition ceiling!',
    [
      'GSIs enable alternate query patterns rather than providing microsecond in-memory hot-key caching.',
      'Transactional reads consume **`2x`** strong RCUs (`4x` eventual!), making hot-partition throttling 4x *worse*!',
      'PITR provides backups and has zero effect on read latency or hot keys.',
    ],
    () => 25000 > 3000),

  mk(3, 'SAA3.4', 'SAA5', 'moderate',
    'An e-commerce app runs **Amazon RDS for PostgreSQL** where `85%` of DB CPU goes to repeating identical complex `5-table SQL JOIN` product-recommendation queries every second. Developers want a sub-millisecond in-memory cache with **Multi-AZ automatic failover and TLS**. Should they pick **DAX**, **ElastiCache Memcached**, or **ElastiCache Redis/Valkey**?',
    'Amazon ElastiCache for Redis / Valkey (sub-ms cache in front of RDS with Multi-AZ auto-failover)',
    [
      'Amazon DynamoDB Accelerator (`DAX`, which works exclusively with DynamoDB, never RDS!)',
      'Amazon ElastiCache for Memcached (lacks Multi-AZ replication, persistence, and automatic failover)',
      'Amazon S3 Glacier Instant Retrieval (`tens of milliseconds`, object storage)',
    ],
    '**DAX works ONLY with DynamoDB**; for relational **RDS/Aurora** SQL join results (plus Multi-AZ replication, automatic failover, and TLS), **Amazon ElastiCache for Redis / Valkey** is the standard sub-millisecond caching tier!',
    [
      'DAX speaks DynamoDB APIs exclusively and cannot sit in front of PostgreSQL or MySQL.',
      'Memcached has no replication or automatic failover—losing a node drops its entire cache partition cold.',
      'S3 object tiers are orders of magnitude slower than sub-millisecond RAM.',
    ]),

  mk(3, 'SAA3.4', 'SAA5', 'moderate',
    'A SaaS multi-tenant B2B analytics app runs on **Amazon Aurora PostgreSQL** where tenant load swings wildly—from nearly idle overnight to sudden `10x` executive Monday-morning bursts—and resizing provisioned `db.r6g` instances causes brief connection blips or wastes 80% idle capacity! Which Aurora deployment option scales compute **in fine-grained `0.5 ACU` increments instantaneously in sub-seconds** without dropping connections?',
    'Amazon Aurora Serverless v2 (instant `0.5 ACU` scaling with Multi-AZ, Replicas & Global DB)',
    [
      'Manual nightly `ModifyDBInstance` vertical reboots between `db.r6g.large` and `db.r6g.8xlarge`',
      'Migrating all relational foreign-key SQL schemas into Amazon S3 Glacier',
      'Disabling Multi-AZ and running on a fixed `db.t3.micro` instance',
    ],
    '**Aurora Serverless v2** scales database compute capacity (`Aurora Capacity Units`, `1 ACU ~= 2 GiB RAM` + proportional CPU/networking) **up and down seamlessly in milliseconds in `0.5 ACU` steps** (including scaling down to `0 ACU` auto-pause in supported versions!) without dropping active SQL sessions.',
    [
      'manual instance-class changes trigger failover/connection drops and react far too slowly to sudden bursts.',
      'S3 Glacier is cold archival storage incapable of running live multi-tenant PostgreSQL transactions.',
      'a `db.t3.micro` collapses immediately under 10x enterprise analytics spikes.',
    ]),

  mk(3, 'SAA3.4', 'SAA5', 'moderate',
    'An enterprise runs a `60 TB` **Amazon Redshift** data warehouse (`storing hot 12-month sales tables locally`) and also keeps **`1.5 PB` of 7-year historical Parquet clickstreams in Amazon S3**. Analysts want to write **single SQL `JOIN` queries spanning hot Redshift tables AND all `1.5 PB` of S3 Parquet files** without loading `1.5 PB` into Redshift disks! Which feature enables this?',
    'Amazon Redshift Spectrum querying external S3 tables via Glue Data Catalog',
    [
      'Copying all 1.5 PB from S3 onto provisioned Redshift `ra3` SSD nodes first',
      'Exporting the 60 TB Redshift warehouse into CSV files on EC2 desktops',
      'Using DynamoDB DAX to join petabyte S3 Parquet files with Redshift',
    ],
    '**Redshift Spectrum** spins up thousands of serverless Spectrum worker nodes independent of your cluster compute to scan/filter/aggregate exabytes of **S3 Parquet/ORC** files in parallel and `JOIN` results directly with local Redshift tables!',
    [
      'loading `1.5 PB` into cluster storage is slow and unnecessary when `ra3` + Spectrum query S3 in place.',
      'desktop EC2 CSV scripts cannot join `1.5 PB` + `60 TB` interactively.',
      'DAX is an operational DynamoDB cache, not a petabyte SQL join engine.',
    ]),

  mk(3, 'SAA3.4', 'SAA5', 'moderate',
    'Every Monday between `09:00` and `10:30`, `250` executives refresh BI dashboards simultaneously against **Amazon Redshift**, queuing read queries behind WLM slots (`while the cluster sits lightly loaded the rest of the week`). Which Redshift feature **automatically adds transient burst read-cluster capacity within seconds** (`with up to 1 hour/day of free credits!`)?',
    'Enable Redshift **Concurrency Scaling** on the Workload Management (`WLM`) queue',
    [
      'Run a permanent 5x larger Redshift cluster 168 hours a week for a 90-minute Monday peak',
      'Enable Cross-Region Snapshot Copy without changing query execution capacity',
      'Switch S3 logging buckets to Requester Pays',
    ],
    'Redshift **Concurrency Scaling** automatically spins up transparent transient clusters when WLM queues build up, routing concurrent read/write burst queries with near-linear throughput scaling—and active Redshift clusters earn **1 free hour of Concurrency Scaling credits every 24 hours**!',
    [
      'paying 24/7 for 5x permanent nodes to cover 90 minutes/week wastes >90% of added cluster spend.',
      'Cross-Region Snapshot Copy is a DR backup feature and never accelerates live Monday morning queries.',
      'S3 Requester Pays is unrelated to Redshift query concurrency.',
    ]),

  mk(3, 'SAA3.4', 'SAA5', 'foundational',
    'Security and SRE teams ingest `2 TB/day` of JSON application logs, Nginx access logs, and trace spans and need **near-real-time full-text search, fuzzy matching, aggregations, and interactive Kibana/OpenSearch Dashboards visualizations**. Which managed AWS service is purpose-built for this?',
    'Amazon OpenSearch Service with OpenSearch Dashboards for full-text log search',
    [
      'Amazon RDS for MariaDB running `LIKE \'%error%\'` full-table scans across 60 TB',
      'Amazon Neptune graph traversal engine',
      'AWS Secrets Manager encrypted key-value store',
    ],
    '**Amazon OpenSearch Service** provides inverted-index sub-second **full-text search, log analytics, SIEM dashboards (`OpenSearch Dashboards`), and vector KNN search** fed seamlessly from CloudWatch Logs, Amazon Data Firehose, or Kinesis.',
    [
      'unindexed SQL `LIKE %...%` scans across terabytes of relational text take hours and crush OLTP CPUs.',
      'Neptune models connected social/fraud graphs rather than full-text log search dashboards.',
      'Secrets Manager stores credentials (`<= 64 KB`), never terabytes of application logs.',
    ]),

  mk(3, 'SAA3.4', 'SAA5', 'moderate',
    'A fintech fraud engine models `400 million` accounts, devices, cards, and IP addresses as **highly connected nodes and edges**, running **6-hop relationship traversals** (`"Does Card X share a device with any user within 4 hops of a known mule ring?"`) in `< 30 milliseconds`. Relational 6-way self-`JOIN`s time out! Which purpose-built AWS database excels here?',
    'Amazon Neptune managed Multi-AZ graph database engine',
    [
      'Amazon Timestream time-series database',
      'Amazon ElastiCache for Memcached flat key-value store',
      'Amazon S3 Glacier Flexible Retrieval archive',
    ],
    '**Amazon Neptune** is purpose-built for **deeply connected graph datasets** (fraud rings, identity graphs, knowledge graphs, social networks), storing adjacency pointers natively to traverse multi-hop relationships orders of magnitude faster than SQL `JOIN` tables.',
    [
      'Timestream optimizes time-indexed IoT metrics rather than multi-hop entity relationship graphs.',
      'flat Memcached key-value lookups cannot execute 6-hop graph query traversals.',
      'Glacier Flexible Retrieval takes minutes to hours per archive fetch.',
    ]),

  mk(3, 'SAA3.4', 'SAA5', 'challenging',
    'An IoT fleet writes `50,000` sensor writes/sec into **Amazon DynamoDB**, yet developers chose `SensorDate = "2026-12-03"` as the **sole Partition Key** (`with SensorId as Sort Key`)! Every write today lands on **1 single physical partition** (`hard-capped at 1,000 WCUs/sec and 3,000 RCUs/sec`), causing `98%` write throttling even with `60,000` Provisioned WCUs! What schema design eliminates this **Hot Partition**?',
    'Use a high-cardinality Partition Key (`SensorId` or `SensorDate#Shard0-99` write sharding) across partitions',
    [
      'Double table Provisioned WCUs from `60,000` to `120,000` while keeping `SensorDate` as the Partition Key',
      'Deploy DynamoDB Accelerator (`DAX`, a read cache that cannot bypass `1,000 WCU` single-partition write caps!)',
      'Enable DynamoDB Point-in-Time Recovery to split hot write keys',
    ],
    'No matter how much table-level throughput you buy, **a single DynamoDB physical partition never exceeds `1,000 WCUs/sec` or `3,000 RCUs/sec`**! Choosing high-cardinality `SensorId` (or appending calculated/random shard suffixes `2026-12-03#00-99` -> `100 * 1,000 = 100,000 WCUs/sec`!) distributes writes cleanly.',
    [
      'buying `120,000 WCUs` still throttles at **`1,000 WCUs/sec`** when `100%` of today traffic hashes to one key `"2026-12-03"`!',
      'DAX accelerates *reads*, whereas write-through operations still hit the underlying `1,000 WCU` DynamoDB partition ceiling.',
      'PITR manages backups and never alters partition key hashing.',
    ],
    () => 50000 > 1000 && 100 * 1000 >= 50000),

  mk(3, 'SAA3.4', 'SAA5', 'moderate',
    'A data-lake team runs `4,000` ad-hoc **Amazon Athena** SQL queries/month over `10 TB` of raw uncompressed CSV logs in S3 (`scanning all 10 TB every query = $50/query = $200,000/mo` and taking 90 seconds per query!). Which Serverless ETL + S3 layout cuts scanned bytes, cost, and query latency by **`> 90%`**?',
    'Convert CSV into Snappy-compressed Apache Parquet partitioned by `year=/month=/day=` via Glue or CTAS',
    [
      'Rename `.csv` extensions to `.parquet` without changing internal comma-delimited text format',
      'Move raw CSVs from S3 Standard into S3 Glacier Deep Archive (`Athena cannot query Deep Archive directly!`)',
      'Copy raw CSVs into 10,000 individual S3 buckets without partitioning or compression',
    ],
    'Athena bills **`$5.00 per TB of data scanned`**: **Snappy compression** (`~4x` smaller) + **columnar Parquet** (`reads only 2 of 40 columns = ~20x less`) + **date partition pruning** (`scans 1 day instead of 365 days`) compounds to **`95–99%+` faster and cheaper** Athena queries!',
    [
      'changing a filename suffix without converting to binary columnar Parquet fails Athena Parquet readers.',
      'Athena cannot directly query cold un-restored objects in S3 Glacier Flexible or Deep Archive.',
      'scattering uncompressed CSVs across buckets neither prunes columns nor compresses bytes.',
    ],
    () => 10 * 5 * 4000 === 200000),

  mk(3, 'SAA3.4', 'SAA5', 'foundational',
    'Smart-factory turbines emit `200,000` timestamped vibration, RPM, and temperature metrics per second that require **built-in time-series SQL interpolation functions**, automatic lifecycle movement from **fast in-memory store (recent hours) to cost-effective magnetic store (historical years)**, and zero index/shard tuning. Which managed database fits?',
    '**Amazon Timestream** (purpose-built serverless time-series database)',
    [
      'Amazon RDS for Oracle Enterprise with manual hourly table drops',
      'Amazon Neptune RDF SPARQL graph store',
      'AWS Systems Manager Parameter Store',
    ],
    '**Amazon Timestream** is purpose-built for IoT, DevOps, and industrial telemetry—automatically tiering recent hot metrics in memory and historical data in magnetic storage with native time-windowing/interpolation SQL.',
    [
      'relational Oracle carries heavy licensing/index overhead compared with append-optimized serverless time-series storage.',
      'Neptune optimizes graph edges rather than high-rate time-series rollups.',
      'Parameter Store holds static config strings (`<= 10,000` standard), never 200k/sec sensor streams.',
    ]),

  mk(3, 'SAA3.4', 'SAA5', 'moderate',
    'An enterprise runs self-managed **Apache Cassandra** (`using CQL — Cassandra Query Language`) and wants to migrate to a **100% serverless, Multi-AZ AWS-managed database** that speaks native `CQL` with zero nodes/compaction/tombstone servers to manage and single-digit millisecond latency. Which AWS service is purpose-built for Cassandra workloads?',
    '**Amazon Keyspaces (for Apache Cassandra)**',
    [
      'Amazon DocumentDB (`speaks MongoDB API, not Cassandra CQL`)',
      'Amazon MemoryDB (`speaks Redis/Valkey API, not Cassandra CQL`)',
      'Amazon RDS for SQL Server (`speaks T-SQL`)',
    ],
    '**Amazon Keyspaces (for Apache Cassandra)** is a scalable, serverless, highly available (`3-AZ` replicated, `99.99%` SLA) Apache Cassandra–compatible database supporting both On-Demand and Provisioned CQL throughput.',
    [
      'DocumentDB implements MongoDB wire protocol rather than Cassandra CQL.',
      'MemoryDB is a Redis/Valkey-compatible durable in-memory database, not CQL.',
      'RDS SQL Server runs Microsoft relational T-SQL.',
    ]),

  mk(3, 'SAA3.4', 'SAA5', 'moderate',
    'Microservices need **BOTH** sub-millisecond **Redis/Valkey data-structure speed** (`streams, hashes, sorted sets`) **AND** **primary-database durability** (`multi-AZ synchronous transactional log so zero acknowledged writes are lost even on node failure—eliminating a separate DynamoDB/RDS persistence tier underneath Redis`!). Which AWS database delivers durable in-memory Redis/Valkey?',
    '**Amazon MemoryDB** (Redis/Valkey-compatible in-memory database with Multi-AZ transactional log durability)',
    [
      'Amazon ElastiCache for Memcached (`volatile cache, zero persistence`)',
      'Standard ElastiCache Redis async replication (`cache-first; failover can lose recent async in-flight writes`)',
      'Amazon S3 Standard (`durable, but tens of milliseconds latency`)',
    ],
    'Unlike ElastiCache (an ephemeral/semi-durable *cache* sitting in front of another DB), **Amazon MemoryDB** writes every mutation to a **distributed Multi-AZ transactional log** *before* acknowledging, combining **microsecond reads / single-digit-ms durable writes** as a standalone primary database!',
    [
      'Memcached loses all keys immediately upon node failure.',
      'standard ElastiCache replicates asynchronously to replicas, so primary node crashes can drop recent un-replicated cache writes.',
      'S3 cannot provide microsecond Redis sorted-set/hash operations.',
    ]),

  mk(3, 'SAA3.4', 'SAA5', 'challenging',
    'An application using **ElastiCache for Redis/Valkey** (`lazy-loading / cache-aside`) caches user profiles with **exact `TTL = 3600s`**. Every hour on the hour when `500,000` popular keys expire simultaneously (or when a popular celebrity posts), `50,000` concurrent cache misses slam the backend RDS database at once (**"cache stampede / thundering herd"**)! Which architectural technique prevents this?',
    'Add random TTL jitter (`3600s +/- 300s`), proactive refresh, or single-flight miss locking',
    [
      'Remove TTLs completely so stale deleted user profiles stay cached forever without updates',
      'Decrease TTL from 3600 seconds down to 1 second across all 500,000 keys',
      'Disable ElastiCache and send 100% of reads straight to the RDS Writer',
    ],
    'Adding **random jitter** (`3,300–3,900s`) spreads expirations smoothly over 10 minutes instead of one synchronized second, while **write-through** or **single-flight request coalescing (`mutex` lock)** ensures only *one* worker queries RDS per cold key while peers read the newly populated cache!',
    [
      'never expiring or updating cache entries serves permanently stale data (`stale-data bug`) and overflows RAM (`eviction churn`).',
      'a 1-second TTL destroys cache hit ratio and hammers RDS continuously.',
      'removing the cache guarantees permanent RDS overload.',
    ]),

  // =========================================================================
  // SAA3.5 Edge Caching, Global Accelerator, ENA/EFA & Kinesis (14)
  // =========================================================================
  mk(3, 'SAA3.5', 'SAA5', 'foundational',
    'A multiplayer real-time **UDP** battle-royale game hosts dedicated game-server fleets behind regional **Network Load Balancers** in `us-west-2`, `eu-central-1`, and `ap-northeast-1`. Players need **two unchanging static Anycast IPv4 addresses**, lowest-jitter onboarding onto the **AWS Global Network**, and **automatic `< 30s` regional health-check failover** (`no HTTP caching`). Which service is built for this?',
    '**AWS Global Accelerator** pointing to the three regional Network Load Balancers',
    [
      'Amazon CloudFront CDN (`caches HTTP/HTTPS; does not proxy arbitrary raw UDP game sockets!`)',
      'Route 53 Simple DNS with 24-hour TTL (`caches dead regional IPs on player ISPs for a full day`)',
      'AWS Storage Gateway cached volumes deployed in player homes',
    ],
    '**AWS Global Accelerator** allocates **2 static Anycast IPv4 addresses** advertised from global AWS Edge Locations, ingesting **TCP and UDP** packets immediately onto the private congestion-free AWS backbone with fast health-check failover and optional client-affinity!',
    [
      'Amazon CloudFront is an HTTP/HTTPS Layer 7 CDN and cannot proxy raw stateful UDP game protocols.',
      'long-TTL public DNS cannot bypass congested public ISP hops or switch dead IPs inside 30 seconds.',
      'Storage Gateway is an enterprise hybrid storage appliance, not a global UDP network accelerator.',
    ]),

  mk(3, 'SAA3.5', 'SAA5', 'moderate',
    'A news site on **Amazon CloudFront** (`serving 150,000 HTTP requests/second`) needs a tiny edge script on every Viewer Request to **normalize `Accept-Language` headers, rewrite clean URLs (`/2026/news` -> `/index.html`), and validate a lightweight HMAC JWT token** in **under `1 millisecond`** at minimal cost (`no external network calls needed`). Should the architect choose **CloudFront Functions** or **Lambda@Edge**?',
    '**CloudFront Functions** (runs at 600+ Edge Locations in `< 1 ms`, scales to millions RPS at ~1/6th the cost of Lambda@Edge)',
    [
      'Lambda@Edge Origin Response (`runs at Regional Edge Caches in Node/Python, heavier & 6x+ costlier for simple header/URL rewrites`)',
      'Forwarding 100% of requests uncached back to an EC2 `t3.micro` in `us-east-1`',
      'AWS Glue Python Shell jobs triggered per HTTP browser request',
    ],
    '**CloudFront Functions** run lightweight JavaScript (`viewer-request` and `viewer-response` only, `< 1 ms` CPU limit, `2 MB` memory) right at every Edge PoP for **URL rewrites, redirects, cache-key header normalization, and simple JWT validation**; reserve **Lambda@Edge** for `origin-request`/`origin-response`, third-party network calls, S3/DB SDK access, or HTTP body manipulation!',
    [
      'Lambda@Edge adds higher latency and cost when external network access or origin-event triggers are unnecessary.',
      'bypassing edge caching at `150,000 RPS` instantly overwhelms a single origin server.',
      'AWS Glue runs batch/streaming ETL jobs over minutes, never sub-millisecond edge HTTP filters.',
    ]),

  mk(3, 'SAA3.5', 'SAA5', 'foundational',
    'Size a **Provisioned Amazon Kinesis Data Stream** ingesting smart-meter telemetry peaking at **`9,200 records/second`** where each record is **`600 bytes`** (`9,200 * 0.6 KB = 5,520 KB/s ~= 5.39 MB/s` total write bandwidth). Given each shard supports **`1 MB/s` OR `1,000 records/s` IN**, what is the **minimum shard count** required so neither limit throttles?',
    '**`10 shards`** (`max(ceil(5.39 MB/s / 1), ceil(9,200 rec/s / 1,000)) = max(6, 10) = 10 shards`)',
    [
      '`6 shards` (`sizing strictly from 5.39 MB/s while ignoring the 1,000 records/s per-shard cap!`)',
      '`3 shards` (`dividing 5.39 MB/s by the 2 MB/s *read* limit instead of the 1 MB/s *write* limit`)',
      '`92 shards` (`assuming 100 records/s per shard instead of 1,000 records/s`)',
    ],
    'Every Kinesis shard enforces **BOTH** `<= 1 MB/s` write throughput **AND** `<= 1,000 records/s` write rate: bandwidth needs `ceil(5.39) = 6` shards, but record count needs **`ceil(9,200 / 1,000) = 10` shards**—so `6` shards would throw `ProvisionedThroughputExceededException`! Provision **`max(6, 10) = 10` shards** (or use **Kinesis On-Demand** mode).',
    [
      '`6` shards allow at most `6,000 records/s`, throttling `3,200 records/s` even though MB/s is under 6 MB/s!',
      '`2 MB/s` is the shared *consumer read* quota per shard, whereas *ingestion write* caps at `1 MB/s`.',
      'each shard accepts `1,000` records/s (`not 100`), so `10` shards suffice.',
    ],
    () => Math.max(Math.ceil((9200 * 600) / (1024 * 1024)), Math.ceil(9200 / 1000)) === 10),

  mk(3, 'SAA3.5', 'SAA5', 'moderate',
    'Six independent real-time fraud, alerting, and dashboard microservices consume the **exact same Provisioned Kinesis Data Stream** simultaneously, and each consumer needs the full `1 MB/s` per shard with **`< 70 ms` push propagation**. Standard `GetRecords` shares a **single `2 MB/s` per-shard read pool across all 6 consumers** (`6 * 1 MB/s = 6 MB/s > 2 MB/s -> ReadProvisionedThroughputExceeded!`). What fixes read contention without duplicating the stream?',
    'Register each consumer with Kinesis **Enhanced Fan-Out** (`dedicated 2 MB/s/shard HTTP/2 push pipe per consumer`)',
    [
      'Clone the producer pipeline into 6 separate duplicate Kinesis Data Streams (`6x write cost`)',
      'Switch to Amazon Data Firehose with a 900-second S3 batch buffer (`loses < 70 ms real-time`)',
      'Increase standard polling frequency to 50 `GetRecords` calls/sec per shard (`capped at 5 GetRecords/sec/shard!`)',
    ],
    'Standard Kinesis shared polling caps at **`2 MB/s` and `5 GetRecords calls/sec` shared across ALL consumers** on a shard; **Enhanced Fan-Out** gives **each registered consumer its own dedicated `2 MB/s/shard` HTTP/2 push stream** at `~50–70 ms` latency!',
    [
      'duplicating 6 entire streams multiplies producer complexity and ingestion charges 6x.',
      'Firehose buffers for `60–900s` into storage and cannot serve `< 70 ms` real-time stream consumers.',
      'standard `GetRecords` hard-caps at `5 calls/sec/shard`, so polling faster triggers immediate throttling!',
    ],
    () => 6 * 1 > 2),

  mk(3, 'SAA3.5', 'SAA5', 'moderate',
    'A marketing website caches product pages in **Amazon CloudFront**, yet cache-hit ratio sits at an abysmal **`8%`** because marketing links append unique tracking query strings (`?utm_source=...&fbclid=...`) and browsers send thousands of distinct `User-Agent` strings—and an old legacy setting forwards *all* query strings and headers into the cache key! How do you boost cache-hit ratio above **`90%`** while still letting the origin read `utm_source` if needed?',
    'Exclude tracking query strings/headers in the Cache Policy (forward via Origin Request)',
    [
      'Set CloudFront Minimum, Default, and Maximum TTLs to `0 seconds` (`0%` cache hits!)',
      'Create a `/*` CloudFront Cache Invalidation every 60 seconds via cron',
      'Disable CloudFront compression (`Gzip` / `Brotli`) at the edge',
    ],
    'Separating **Cache Policy** (which headers, cookies, and query strings form the **Cache Key**) from **Origin Request Policy** (what gets forwarded on a cache miss) prevents `fbclid`/`utm_*` permutations from fragmenting the edge cache into millions of duplicate entries!',
    [
      'setting `TTL = 0` disables edge caching completely (`every GET hits origin`!).',
      'wiping the entire global CDN cache every minute destroys hit ratios and incurs invalidation charges.',
      'disabling Brotli/Gzip bloats payload bytes without fixing cache-key fragmentation.',
    ]),

  mk(3, 'SAA3.5', 'SAA5', 'moderate',
    'A video-on-demand service stores `2 PB` of HLS video segments in an `us-east-1` S3 origin behind **Amazon CloudFront**. During live sports premieres, viewers across **14 Regional Edge Caches** worldwide miss cache simultaneously on new segments, sending **14 duplicate origin requests** per segment back to S3/packaging origins! Which CloudFront feature adds a single centralized caching layer right in front of the origin to collapse those 14 misses down to **1**?',
    'Enable Amazon CloudFront Origin Shield in `us-east-1` to collapse multi-region cache misses',
    [
      'Disable Regional Edge Caches so all 600 Edge PoPs query S3 individually (`600x origin load!`)',
      'Configure CloudFront Origin Failover to an empty backup S3 bucket',
      'Replace CloudFront with Route 53 Geolocation DNS pointing directly at EC2',
    ],
    '**CloudFront Origin Shield** designates one optimal Regional Edge Cache closest to your origin (`us-east-1`) as a unified shield layer—consolidating concurrent requests from all global Regional Edge Caches into a **single origin fetch** and protecting origin CPU/egress!',
    [
      'bypassing Regional Edge Caches would multiply origin misses across hundreds of PoPs rather than collapsing them.',
      'Origin Failover handles `5xx` errors rather than collapsing concurrent multi-region cache misses.',
      'removing the CDN pushes 100% of global viewer bandwidth onto origin servers.',
    ],
    () => 14 / 1 === 14),

  mk(3, 'SAA3.5', 'SAA5', 'foundational',
    'An e-commerce team deploys a crucial pricing hotfix to `s3://web-prod/pricing.js` behind **Amazon CloudFront** (`configured with a 24-hour Cache-Control max-age`). What are the two clean AWS ways to ensure customers see the updated JavaScript immediately—and which one is **preferred at scale** for zero invalidation fees and instant atomic rollbacks?',
    'Use versioned filenames (`pricing.a8f31c.js`), or run a CloudFront Cache Invalidation',
    [
      'Wait 24 hours because cached CloudFront objects can never be evicted early',
      'Delete the entire CloudFront distribution and wait 20 minutes to provision a new domain',
      'Reboot the AWS Route 53 authoritative name servers',
    ],
    'AWS recommends **cache-busting versioned filenames (`app.<git-sha>.js`)** in CI/CD (`$0` invalidation cost, instant atomic rollout + instant rollback, `1-year` immutable TTLs!), while **CloudFront Invalidations** (`first 1,000 paths/month free`) purge unversioned URLs like `/index.html` or emergency overwrites in seconds.',
    [
      'CloudFront Invalidations purge cached edge objects on demand without waiting 24 hours.',
      'recreating distributions changes `d111.cloudfront.net` DNS names and causes unnecessary downtime.',
      'Route 53 DNS has nothing to do with HTTP objects cached inside CloudFront edge storage.',
    ]),

  mk(3, 'SAA3.5', 'SAA5', 'moderate',
    'A CloudFront distribution uses **S3 (`static /assets/*`)** as Origin 1 and an **Application Load Balancer (`dynamic /api/*`)** as Origin 2. If the primary `us-east-1` S3 bucket returns `HTTP 500 / 503 / 404` during an incident, architects want CloudFront **itself** to automatically retry the `GET` request against a replica `us-west-2` S3 bucket in milliseconds without waiting for DNS TTLs! Which native CloudFront feature does this?',
    'Configure a CloudFront Origin Group failing over to Secondary S3 on `5xx/404`',
    [
      'Wait 15 minutes for a manual Terraform `origin_domain_name` update to deploy',
      'Use an S3 Lifecycle policy to transition objects after 30 days',
      'Enable ALB Sticky Sessions on the static S3 bucket',
    ],
    'A **CloudFront Origin Group** pairs a primary origin and a secondary failover origin for `GET/HEAD/OPTIONS` requests—automatically retrying the secondary origin transparently inside the same viewer HTTP request whenever configured `4xx`/`5xx` error codes occur!',
    [
      'manual Terraform edits take minutes to propagate and require human intervention.',
      'Lifecycle rules manage storage cost tiers, not real-time cross-Region HTTP origin failover.',
      'S3 buckets do not use ALB sticky cookies.',
    ]),

  mk(3, 'SAA3.5', 'SAA5', 'challenging',
    'A telemetry team streams live clickstream JSON into **Amazon Kinesis Data Streams** and wants to compute **continuous 1-minute sliding-window anomaly scores and SQL/Flink aggregations in flight (`sub-second latency`)** *before* writing alerts to SNS! Which fully managed streaming compute engine runs continuous SQL / **Apache Flink** directly over Kinesis Data Streams and MSK?',
    '**Amazon Managed Service for Apache Flink** (`formerly Kinesis Data Analytics`)',
    [
      'Amazon Athena (`ad-hoc batch SQL on static S3 files, not continuous stateful sliding windows on live streams`)',
      'AWS Glue Crawler (`discovers table schemas on schedule rather than sub-second stream windowing`)',
      'AWS Snowball Edge Compute Optimized (`offline physical edge box`)',
    ],
    '**Amazon Managed Service for Apache Flink** executes stateful, exactly-once **real-time stream processing** (tumbling, hopping/sliding, and session windows, anomaly detection, stream joins) continuously over **Kinesis Data Streams** and **Amazon MSK (`Kafka`)**.',
    [
      'Athena queries persisted objects at rest in S3 rather than maintaining continuous sub-second stateful sliding windows.',
      'Glue Crawlers catalog metadata schemas rather than computing sub-second streaming alerts.',
      'Snowball Edge is physical edge hardware rather than a cloud Kinesis stream processor.',
    ]),

  mk(3, 'SAA3.5', 'SAA5', 'moderate',
    'An enterprise runs a large on-premises **Apache Kafka (`v3.x`)** ecosystem (`using Kafka Connect, MirrorMaker, Kafka Streams, and native producer/consumer protocols`) and wants to migrate to a **fully managed Multi-AZ AWS Kafka service** without rewriting producer or consumer Kafka client code to proprietary Kinesis APIs! Which AWS service fits?',
    '**Amazon Managed Streaming for Apache Kafka (`Amazon MSK`)** (Provisioned or MSK Serverless)',
    [
      'Amazon SQS FIFO (`proprietary queue API, no Kafka topics/offsets/partitions`)',
      'Amazon Simple Notification Service (`push pub/sub, not Apache Kafka wire protocol`)',
      'Amazon EventBridge (`JSON event bus, incompatible with binary Kafka clients`)',
    ],
    '**Amazon MSK** runs fully managed, Multi-AZ open-source **Apache Kafka** clusters (or **MSK Serverless** with automatic capacity scaling), preserving 100% compatibility with native Kafka producers, consumers, Schema Registry, and **MSK Connect**!',
    [
      'SQS FIFO requires rewriting Kafka clients and deletes consumed messages instead of retaining offset-replayable partitions.',
      'SNS does not speak the Apache Kafka binary TCP protocol.',
      'EventBridge routes serverless JSON events rather than hosting Apache Kafka brokers.',
    ]),

  mk(3, 'SAA3.5', 'SAA5', 'moderate',
    'Compare **Enhanced Networking (`ENA` — Elastic Network Adapter)** against **Elastic Fabric Adapter (`EFA`)** on modern Nitro EC2 instances: when is `ENA` already active and sufficient versus when do you specifically attach `EFA`?',
    '`ENA` provides `100+ Gbps` VPC networking; `EFA` adds OS-bypass RDMA for HPC/ML clusters',
    [
      '`EFA` accelerates public internet HTTP downloads from S3, whereas `ENA` works only offline',
      '`EFA` runs on Windows IIS web servers to replace Application Load Balancers',
      '`ENA` bypasses TCP/IP completely and cannot route across VPC subnets or Internet Gateways',
    ],
    'Standard **ENA** handles high-pps, low-jitter **VPC TCP/IP** networking across all modern Nitro workloads; **EFA** includes all ENA features PLUS an **OS-bypass hardware interface** allowing MPI/NCCL user-space libraries to talk directly to the NIC without Linux kernel context-switch overhead (`note: EFA OS-bypass traffic does not cross subnet boundaries`!).',
    [
      'EFA OS-bypass communication stays strictly within a single subnet/Cluster Placement Group, never over the public internet.',
      'EFA targets Linux HPC (`MPI`) and ML (`NCCL`) clusters, never Windows IIS load-balancer replacement.',
      'ENA *is* the standard VPC TCP/IP network interface supporting full subnet and internet routing.',
    ]),

  mk(3, 'SAA3.5', 'SAA5', 'moderate',
    'A global B2B SaaS hosts dynamic, **100% uncacheable (`POST / PUT`) personalized GraphQL mutations** on an **Application Load Balancer** in `us-east-1` for users in Singapore and Sydney (`250 ms` public internet RTT with frequent TCP handshake & packet-loss retransmissions!). Can **Amazon CloudFront** (or **Global Accelerator**) still cut latency by 30–50% on **completely uncacheable** dynamic `POST` calls—and why?',
    'Yes—local Edge TLS termination (`10 ms` RTT) plus warm AWS Global Backbone links cut dynamic latency',
    [
      'No—CloudFront and Global Accelerator drop `POST` and `PUT` methods unless responses are cached for 1 hour',
      'Only if dynamic user mutations are cached publicly across all users for 60 seconds',
      'No—edge networks route packets over the exact same public ISP hops as direct origin DNS',
    ],
    'Without edge termination, a distant client pays `1 RTT` (`250 ms`) for TCP SYN/ACK + `1–2 RTTs` (`250–500 ms`) for TLS **before sending byte 1**! Terminating TCP/TLS at a local **CloudFront Edge PoP** (`or onboarding TCP at a Global Accelerator Edge`) cuts handshake RTT from `250 ms` to `~10 ms` and carries the `POST` over uncongested, pre-warmed AWS fiber!',
    [
      'both CloudFront (`configured to allow GET, HEAD, OPTIONS, PUT, POST, PATCH, DELETE`) and Global Accelerator accelerate dynamic mutating traffic.',
      'caching private user mutations publicly leaks cross-tenant data and corrupts APIs.',
      'AWS edge networks bypass congested public transit ISPs via AWS private transoceanic fiber.',
    ],
    () => 3 * 10 + 250 < 3 * 250),

  mk(3, 'SAA3.5', 'SAA5', 'foundational',
    'An IoT producer writes `2,000` sensor readings/sec into **Amazon Kinesis Data Streams (`4` shards)**, yet `3` of the `4` shards sit at `0%` utilization while **Shard 1 throttles at `100%`**! Inspecting the producer code reveals `PartitionKey = "factory-alpha"` hardcoded on every `PutRecord` call. What fixes shard utilization?',
    'Use a high-cardinality `PartitionKey` (`DeviceId`) to spread hashes across all 4 shards',
    [
      'Split Shard 2 into 8 smaller shards while keeping `PartitionKey = "factory-alpha"`',
      'Switch consumer Lambda batch size from 100 down to 1',
      'Enable S3 Transfer Acceleration on the Kinesis producer SDK',
    ],
    'Kinesis hashes the **`PartitionKey`** (`128-bit MD5`) to assign each record to a shard: hardcoding `"factory-alpha"` hashes **100% of records onto a single shard (`1,000 rec/s` cap)**! Using `DeviceId` hashes evenly across all `4` shards (`4,000 rec/s` capacity).',
    [
      'splitting *other* shards leaves `"factory-alpha"` still hashing onto the exact same overloaded key range.',
      'consumer batch size affects read Lambda invocations, not producer `PutRecord` write shard throttling.',
      'S3 Transfer Acceleration applies strictly to Amazon S3, not Kinesis Data Streams.',
    ],
    () => 2000 > 1000 && 4 * 1000 >= 2000),

  mk(3, 'SAA3.5', 'SAA5', 'challenging',
    'A global live-video streaming platform wants **server-side personalized A/B origin selection** (`inspecting a user entitlement cookie, calling a regional DynamoDB Global Table in < 5 ms to look up the user tier, and dynamically rewriting the CloudFront Origin host header from s3-free-tier to mediapackage-4k-vip BEFORE fetching on a cache miss`). Why must this use **Lambda@Edge (`Origin Request`)** rather than **CloudFront Functions**?',
    'CloudFront Functions run at Viewer only with no network/SDK; `Lambda@Edge` supports SDK & origin routing',
    [
      'CloudFront Functions support Python 3.12 and DynamoDB SDK calls, whereas Lambda@Edge supports Ruby only',
      'Lambda@Edge executes exclusively on client mobile browsers offline',
      'Origin Request policies can execute custom SQL queries against DynamoDB without compute',
    ],
    'This is the classic SAA-C03 **CloudFront Functions vs Lambda@Edge** boundary: **CloudFront Functions** have **no network access, no filesystem, no request-body access, and no `origin-request` / `origin-response` triggers**; dynamic origin routing + external DynamoDB/HTTP lookups on cache misses require **Lambda@Edge**!',
    [
      'CloudFront Functions run a sandboxed JavaScript runtime (`ECMAScript`) with zero external network sockets; Lambda@Edge runs Node.js and Python with full AWS SDK access.',
      'Lambda@Edge executes on AWS Regional Edge Caches, not client browsers.',
      'declarative Origin Request Policies forward headers/cookies/queries only and cannot query DynamoDB.',
    ]),
];

module.exports = { SAA_ITEMS_D3 };
