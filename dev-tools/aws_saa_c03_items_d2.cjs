#!/usr/bin/env node
'use strict';

// AWS SAA-C03 — Domain 2: Design Resilient Architectures
// (26% = 78 items: SAA2.1=16, SAA2.2=16, SAA2.3=16, SAA2.4=15, SAA2.5=15).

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

const SAA_ITEMS_D2 = [
  // =========================================================================
  // SAA2.1 Multi-AZ VPC CIDR, Transit Gateway, DX + VPN & Route 53 (16)
  // =========================================================================
  mk(2, 'SAA2.1', 'SAA4', 'foundational',
    'A network architect carves an Amazon VPC subnet with IPv4 CIDR `10.20.4.0/27` for a database tier. Under AWS VPC reservation rules, exactly how many **usable IPv4 addresses** are available for ENIs inside that `/27` subnet?',
    '27 usable IPv4 addresses (`32 total minus 5 AWS-reserved IPs`)',
    [
      '30 usable IPv4 addresses subtracting only network `.0` and broadcast `.31`',
      '32 usable IPv4 addresses because SDN virtual overlays skip reserved IPs',
      '59 usable IPv4 addresses confusing `/27` with a `/26` subnet mask',
    ],
    'A `/27` block holds `2^(32 - 27) = 32` total IPs; AWS reserves **5 IPs** in every subnet (`.0` network, `.1` VPC router, `.2` DNS, `.3` future use, `.31` broadcast), leaving `32 - 5 = 27` usable host IPs.',
    [
      'traditional on-premises subnets subtract 2, whereas AWS VPC subnets always reserve 5 IPs.',
      'AWS SDN still reserves 5 addresses per subnet regardless of virtual overlay routing.',
      '`59` (`64 - 5`) corresponds to a `/26` block rather than `/27`.',
    ],
    () => (2 ** (32 - 27)) - 5 === 27),

  mk(2, 'SAA2.1', 'SAA4', 'moderate',
    'Each of 3 Availability Zones in a Kubernetes (`EKS`) VPC must accommodate **up to 230 pod/node ENI IPv4 addresses** inside one private subnet per AZ, using the smallest standard CIDR prefix that fits without exhausting IPs. Which subnet mask is required per AZ?',
    '`/24` subnet per AZ (`256 - 5 = 251` usable IPv4 addresses)',
    [
      '`/25` subnet per AZ (`128 - 5 = 123` usable IPv4 addresses)',
      '`/23` subnet per AZ (`512 - 5 = 507` usable IPs, twice as large as needed)',
      '`/26` subnet per AZ (`64 - 5 = 59` usable IPv4 addresses)',
    ],
    'A `/25` yields only `123` usable IPs (`< 230`), whereas a **`/24`** provides `2^(32 - 24) - 5 = 256 - 5 = 251` usable IPs—the smallest prefix satisfying `230` hosts per AZ.',
    [
      '`123` usable IPs in a `/25` falls `107` addresses short of the `230`-host requirement.',
      '`/23` (`507` IPs) works but is not the smallest prefix when `/24` (`251 >= 230`) already fits.',
      '`59` usable IPs in a `/26` can hold barely a quarter of the cluster.',
    ],
    () => ((2 ** 7) - 5 < 230) && ((2 ** 8) - 5 >= 230)),

  mk(2, 'SAA2.1', 'SAA4', 'foundational',
    'An enterprise grows from 3 VPCs to **35 regional VPCs** plus 2 Direct Connect hybrid links and needs full **transitive** any-to-any routing governed from central route tables without maintaining `35 * 34 / 2 = 595` non-transitive peering connections! Which service replaces the peering mesh?',
    'AWS Transit Gateway connecting all 35 VPCs and hybrid attachments in a hub-and-spoke topology',
    [
      'VPC Peering chained `VPC-1 <-> VPC-2 <-> VPC-3` with transitive forwarding enabled',
      'Thirty-five public NAT Gateways communicating over Elastic IP addresses',
      'Amazon CloudFront distributions deployed between internal private subnets',
    ],
    'VPC Peering never supports transitive routing and scales poorly (`N*(N-1)/2 = 595` links for `35` VPCs!), whereas **AWS Transit Gateway** needs just `35` spoke attachments (`O(N)`) with segmented route domains.',
    [
      'VPC Peering strictly forbids transitive routing—there is no transitive peering toggle.',
      'routing internal east-west traffic across public NAT Gateways adds cost, latency, and exposure.',
      'CloudFront is an internet edge CDN rather than an east-west private VPC transit router.',
    ],
    () => (35 * 34) / 2 === 595),

  mk(2, 'SAA2.1', 'SAA4', 'moderate',
    'A hospital has a single `10 Gbps` **AWS Direct Connect** circuit linking its primary data center to AWS. Compliance now requires **BOTH** (1) **IPsec encryption in transit** over the private fiber AND (2) **automated resilient backup connectivity** over the internet if a backhoe severs the Direct Connect fiber. What architecture satisfies both?',
    'Run Site-to-Site VPN over Direct Connect (`Transit/Private VIF`) plus backup internet VPN to TGW',
    [
      'Rely on standard Direct Connect alone because DX already includes IPsec and dual-carrier failover',
      'Order a second Direct Connect circuit at the exact same colocation cage with no encryption',
      'Replace Direct Connect with monthly AWS Snowball Edge physical appliance shipments',
    ],
    'Standard Direct Connect is **neither encrypted by default nor immune to single-fiber cuts**: running **Site-to-Site VPN over DX** encrypts the fiber with IPsec, and a **secondary internet Site-to-Site VPN** (with BGP preference favoring DX) provides instant automated failover!',
    [
      'standard Direct Connect lacks built-in IPsec encryption and a single circuit is a single point of failure.',
      'a second port in the *same* colocation facility still lacks encryption and shares single-facility risk.',
      'physical Snowball shipments take days and cannot serve live hospital network traffic.',
    ]),

  mk(2, 'SAA2.1', 'SAA4', 'foundational',
    'A SaaS application runs **Active-Passive** across `us-east-1` (Primary ALB) and `us-west-2` (DR Warm Standby ALB). All traffic should hit `us-east-1` during normal operations and automatically switch `100%` to `us-west-2` only if `us-east-1` fails health checks. Which **Amazon Route 53** routing policy implements this?',
    'Route 53 Failover routing policy (Primary + Secondary records with health checks)',
    [
      'Route 53 Latency routing policy splitting global users across both Regions 24/7',
      'Route 53 Weighted routing policy set to 50% Primary and 50% Secondary',
      'Route 53 Simple routing policy with a 24-hour DNS TTL and no health checks',
    ],
    'Route 53 **Failover routing** pairs an Active `PRIMARY` record (monitored by a Route 53 health check) with a Passive `SECONDARY` DR record, steering `100%` of DNS responses to `us-west-2` only when `us-east-1` goes unhealthy.',
    [
      'Latency routing runs Active-Active 24/7 by sending West Coast users to `us-west-2` during normal operation.',
      '50/50 Weighted routing sends half of production traffic to the passive DR stack continuously.',
      'Simple routing does not support Route 53 health checks or automatic failover.',
    ]),

  mk(2, 'SAA2.1', 'SAA4', 'moderate',
    'A streaming service deploys **Active-Active** identical stacks in `us-east-1`, `eu-west-1`, and `ap-northeast-1` and wants each global user routed automatically to whichever AWS Region currently delivers the **lowest round-trip network latency**, failing over cleanly if a Region goes unhealthy. Which Route 53 policy fits?',
    'Route 53 Latency-based routing with Evaluate Target Health enabled',
    [
      'Route 53 Geolocation routing locked strictly by legal country borders',
      'Route 53 Failover routing keeping two of the three Regions completely idle',
      'Static `/etc/hosts` files distributed manually to customer laptops',
    ],
    'Route 53 **Latency routing** uses AWS global RTT measurements to direct each DNS query to the lowest-latency healthy Region (when `Evaluate Target Health` / health checks are attached).',
    [
      'Geolocation routes by country/continent boundaries (for licensing/compliance), which does not always match lowest network RTT.',
      'Active-Passive Failover leaves two Regions idle instead of serving global users Active-Active.',
      'customer `/etc/hosts` files cannot be managed for public internet audiences.',
    ]),

  mk(2, 'SAA2.1', 'SAA4', 'moderate',
    'Due to regional media licensing laws, users located in **France** must see the French catalog (`eu-paris-alb`), users in **Japan** must see the Japanese catalog (`ap-tokyo-alb`), and users in **all other countries** must see a "Not Available in Your Country" static S3/CloudFront page. Which Route 53 policy enforces country-boundary rules?',
    'Route 53 Geolocation routing with France, Japan, and a `Default` catch-all record',
    [
      'Route 53 Latency routing (which could route northern France to London or Frankfurt)',
      'Route 53 Multi-Value Answer returning up to eight random IP addresses',
      'Route 53 Weighted routing sending 10% canary traffic to Tokyo globally',
    ],
    'Route 53 **Geolocation routing** matches client/EDNS0 IP geography against explicit continent/country/state rules—and adding a **`Default`** record cleanly serves un-licensed regions a compliance fallback page.',
    [
      'Latency routing optimizes milliseconds rather than enforcing strict legal country borders.',
      'Multi-Value Answer returns multiple healthy A-records without geographic compliance filtering.',
      'Weighted routing distributes percentages globally regardless of user country.',
    ]),

  mk(2, 'SAA2.1', 'SAA4', 'foundational',
    'A company wants its **zone apex (root domain `example.com`, without `www`)** in Route 53 to point directly to an **Application Load Balancer** (`whose IPs change dynamically`) at zero Route 53 query charge. Standard DNS RFCs forbid `CNAME` records at the zone apex! What should be created?',
    'A Route 53 `A` / `AAAA` **Alias** record pointing `example.com` to the ALB',
    [
      'A standard DNS `CNAME` record at `example.com` overriding RFC rules',
      'Hardcoded `A` records listing the current dynamic IPv4s of the ALB',
      'An `MX` mail-exchange record pointing port 443 traffic to the ALB',
    ],
    'Route 53 **Alias** records work at the **zone apex (`example.com`)**, track dynamic AWS target IPs automatically (`ALB, NLB, CloudFront, S3 Website, API Gateway`), and incur **$0 Route 53 query fees** for AWS resource targets!',
    [
      'DNS standards disallow `CNAME` at the zone apex because it conflicts with `SOA` and `NS` records.',
      'hardcoding ALB IPv4 addresses breaks as soon as AWS scales or replaces load-balancer nodes.',
      '`MX` records route SMTP email delivery rather than HTTPS browser requests.',
    ]),

  mk(2, 'SAA2.1', 'SAA4', 'moderate',
    'Hybrid corporate DNS: on-premises servers (`corp.local`) over Direct Connect must resolve private AWS Route 53 Private Hosted Zone names (`db.aws.internal`), AND EC2 instances inside the VPC must resolve `erp.corp.local` hosted on on-premises Active Directory DNS servers. Which pair of components solves bidirectional hybrid DNS?',
    'Route 53 Resolver Inbound Endpoint plus Outbound Endpoint with forwarding rules',
    [
      'Opening UDP port 53 on the VPC `.2` address directly over the public internet',
      'Copying zone files hourly via S3 Transfer Acceleration and cron scripts',
      'Replacing Private Hosted Zones with public Route 53 zones exposing internal IPs',
    ],
    'Route 53 Resolver **Inbound Endpoints** give on-premises DNS forwarders private ENI IPs inside your VPC to resolve Private Hosted Zones, while **Outbound Endpoints** + Resolver Rules forward `*.corp.local` queries from the VPC back to on-premises DNS servers.',
    [
      'the `.2` VPC Resolver is non-routable from outside the VPC without Resolver Inbound Endpoint ENIs.',
      'hourly cron zone-file syncs are brittle and drift during failover or Auto Scaling.',
      'publishing internal RFC 1918 topology in public DNS leaks infrastructure reconnaissance.',
    ]),

  mk(2, 'SAA2.1', 'SAA4', 'challenging',
    'An organization acquired 8 subsidiaries that all used `10.0.0.0/16` in their VPCs and now wants central security/logging subnets (`172.31.0.0/16`) to share common VPC subnets across multiple AWS accounts inside the same AWS Organization **without** VPC Peering or NAT Gateway duplication! Which AWS feature shares subnets natively across accounts?',
    'AWS Resource Access Manager (`RAM`) **VPC Subnet Sharing** within AWS Organizations',
    [
      'Cross-Region S3 Replication mirroring VPC route tables every five minutes',
      'Attaching one Elastic Network Interface simultaneously across two VPCs',
      'AWS Global Accelerator bridging overlapping RFC 1918 private subnets',
    ],
    '**VPC Sharing** (via AWS Resource Access Manager) lets a network-owner account manage central VPCs, CIDRs, route tables, and NAT Gateways while participant accounts launch EC2/RDS/Lambda into shared subnets—eliminating peering overhead and cutting NAT/interface costs!',
    [
      'S3 replication copies storage objects rather than sharing VPC networking.',
      'a single ENI cannot belong to two separate VPCs simultaneously.',
      'Global Accelerator routes public internet ingress to regional endpoints rather than sharing subnets.',
    ]),

  mk(2, 'SAA2.1', 'SAA4', 'moderate',
    'A VPC started with `10.10.0.0/20` (`4,096` total IPs) and has exhausted all available subnet space after rapid container growth. How can the architect add `65,536` more private IPs to this **existing** VPC without rebuilding the VPC or terminating running workloads?',
    'Associate a secondary IPv4 CIDR block (`e.g., 100.64.0.0/16`) with the existing VPC',
    [
      'Edit the primary CIDR `10.10.0.0/20` in place to `10.10.0.0/16` while instances run',
      'Delete the Internet Gateway so AWS unlocks the 5 reserved IPs per subnet',
      'Enable Jumbo Frames (`9001 MTU`) to quadruple available IPv4 addresses',
    ],
    'While you cannot resize an existing VPC primary CIDR block in place, Amazon VPC lets you attach **up to 5 (soft limit, expandable) secondary IPv4 CIDR blocks** (`such as non-overlapping RFC 1918 or RFC 6598 100.64.0.0/10 for EKS pods!`) seamlessly.',
    [
      'AWS does not permit modifying the prefix length of an existing primary VPC CIDR block in place.',
      'the 5 reserved AWS subnet IPs remain reserved whether or not an Internet Gateway exists.',
      '`9001 MTU` increases Ethernet payload size for throughput and has zero effect on IPv4 address counts.',
    ],
    () => (2 ** 16) === 65536 && (2 ** 12) === 4096),

  mk(2, 'SAA2.1', 'SAA4', 'moderate',
    'A company opens 18 retail branch offices this week that all need quick encrypted connectivity over existing broadband internet into an **AWS Transit Gateway** (or single Virtual Private Gateway `VGW`) using dynamic BGP routing across their customer gateway routers. Which architecture connects all 18 branches cleanly?',
    'AWS VPN CloudHub (on VGW) or 18 BGP Site-to-Site VPN attachments on Transit Gateway',
    [
      'Order 18 physical AWS Direct Connect dedicated fiber circuits installed by Friday',
      'Configure AWS Client VPN software manually on every cash-register printer',
      'Use unencrypted HTTP webhooks over public S3 website endpoints',
    ],
    'IPsec **AWS Site-to-Site VPN** attachments into **Transit Gateway** (or **VPN CloudHub** on a VGW for branch-to-branch + branch-to-AWS) provision in minutes over existing internet links with redundant dual tunnels per VPN connection!',
    [
      'dedicated physical Direct Connect fiber circuits take weeks to months with telecom carriers, never days.',
      'AWS Client VPN is OpenVPN software for individual remote laptops rather than site-to-site branch routers.',
      'unencrypted HTTP violates security and provides no private VPC routing.',
    ]),

  mk(2, 'SAA2.1', 'SAA4', 'challenging',
    'An enterprise connects 4 AWS Regions (`us-east-1`, `us-west-2`, `eu-west-1`, `ap-southeast-1`)—each having its own regional **Transit Gateway**—back to 3 global data centers via **2 Direct Connect locations** in New York and London. What single global construct connects those Direct Connect circuits to Transit Gateways across **multiple AWS Regions** without provisioning per-Region DX circuits?',
    'AWS Direct Connect Gateway (`DXGW`) with a Transit VIF to regional TGWs',
    [
      'A single Availability Zone NAT Instance forwarding BGP across four oceans',
      'VPC Peering directly from the on-premises router into S3 buckets',
      'Route 53 CNAME records tunneling Layer 2 VLAN tags over DNS',
    ],
    'An **AWS Direct Connect Gateway (`DXGW`)** is a global logical resource bridging Direct Connect circuits (`via a Transit VIF` for Transit Gateways, or `Private VIF` for VGWs) to VPCs/TGWs in **any commercial AWS Region** worldwide!',
    [
      'a single-AZ NAT instance handles VPC internet egress, not global multi-Region Direct Connect routing.',
      'VPC Peering operates strictly between AWS VPCs, never directly to on-premises routers.',
      'Route 53 resolves domain names and never tunnels Layer 2 VLAN traffic.',
    ]),

  mk(2, 'SAA2.1', 'SAA4', 'foundational',
    'Why do AWS Well-Architected Reliability guidelines require deploying **one NAT Gateway in EACH Availability Zone** (`e.g., 3 NAT Gateways across 3 AZs`, each referenced by that AZ private route table) rather than a single NAT Gateway in `AZ-a` shared by `AZ-a`, `AZ-b`, and `AZ-c`?',
    'NAT Gateways are zonal: an `AZ-a` outage breaks internet egress for `AZ-b` and `AZ-c`',
    [
      'A single NAT Gateway is capped at 10 Mbps total bandwidth across a VPC',
      'AWS blocks routing tables in `AZ-b` from pointing to a NAT Gateway in `AZ-a`',
      'NAT Gateways automatically replicate ENIs across all 3 AZs under one Elastic IP',
    ],
    'Each NAT Gateway is highly available **within one Availability Zone only** (scales up to `100 Gbps`); sharing one `AZ-a` NAT Gateway creates a cross-AZ single point of failure (AND incurs `$0.02/GB` cross-AZ data-transfer fees!).',
    [
      'each managed NAT Gateway scales automatically from `5 Gbps` up to `100 Gbps`, far above 10 Mbps.',
      'AWS permits cross-AZ routes, which is precisely how teams accidentally create hidden zonal blast-radius dependencies!',
      'a NAT Gateway lives inside one specific subnet/AZ rather than spanning 3 AZs automatically.',
    ]),

  mk(2, 'SAA2.1', 'SAA4', 'moderate',
    'A release team wants to test v2.0 of their web stack by steering **strictly `5%` of live DNS queries** to the new `v2-alb` while keeping **`95%`** on `v1-alb`, and dialing `v2` back to **`0%`** instantly if error rates climb. Which Route 53 routing policy fits?',
    'Route 53 Weighted routing policy (`Weight 5` on v2-alb, `Weight 95` on v1-alb)',
    [
      'Route 53 Failover routing (which is strictly 100% / 0% Active-Passive)',
      'Route 53 Geolocation routing sending Antarctica traffic to v2-alb',
      'Route 53 Simple routing returning both ALB IPs with no traffic weights',
    ],
    'Route 53 **Weighted routing** distributes DNS responses proportionally (`w_i / sum(w)` -> `5 / (5 + 95) = 5%`), and setting `Weight = 0` halts traffic to `v2-alb` immediately for safe blue/green and canary rollouts.',
    [
      'Failover routing sends 0% to secondary while primary is healthy, preventing a 5% live canary.',
      'Geolocation slices by region/country rather than a clean 5% statistical sample.',
      'Simple routing cannot express `95% / 5%` canary ratios.',
    ],
    () => 5 / (5 + 95) === 0.05),

  mk(2, 'SAA2.1', 'SAA4', 'moderate',
    'How do you monitor an **internal private metric** (such as SQS queue depth exceeding `50,000` or private DB health inside an isolated subnet unreachable from public Route 53 health-checker IPs) to trigger a **Route 53 DNS Failover**?',
    'Create a CloudWatch Alarm on the internal metric and bind a Route 53 Health Check to that alarm',
    [
      'Open inbound TCP port 3306 on the private RDS instance to `0.0.0.0/0` so Route 53 probes SQL',
      'Use Route 53 Simple routing, which automatically polls internal SQS queue depths',
      'Deploy public SSH bastions that rewrite `/etc/resolv.conf` every ten seconds',
    ],
    'Route 53 supports **Health Checks that monitor a CloudWatch Alarm** (`State = OK` vs `ALARM`), letting internal VPC health, custom app metrics, or composite alarms drive DNS failover without exposing private endpoints publicly!',
    [
      'exposing private databases to `0.0.0.0/0` creates a severe security breach.',
      'Simple routing supports zero health checks.',
      'custom bastion DNS scripts are fragile and unnecessary.',
    ]),

  // =========================================================================
  // SAA2.2 Decoupled Messaging: SQS, SNS, EventBridge & Step Functions (16)
  // =========================================================================
  mk(2, 'SAA2.2', 'SAA3', 'foundational',
    'An AWS Lambda consumer function configured with a **`120-second` (`2-minute`) function timeout** polls an **Amazon SQS Standard** queue whose `VisibilityTimeout` was left at the **`30-second` default**. Under heavy PDF jobs taking `95 seconds`, every PDF gets generated **three times**! What fixes this duplicate processing?',
    'Increase SQS `VisibilityTimeout` to at least `6x` Lambda timeout (`>= 720s`)',
    [
      'Decrease the SQS queue `VisibilityTimeout` to `5 seconds` for faster retries',
      'Switch from SQS Long Polling (`20s`) back to Short Polling (`0s`)',
      'Delete the SQS Dead-Letter Queue so messages stay inside the main queue forever',
    ],
    'When `VisibilityTimeout (30s) < processing time (95s)`, SQS assumes the consumer died at `t = 30s` and makes the message visible again to other Lambda workers! AWS recommends **`VisibilityTimeout >= 6 * Lambda Timeout`** (`6 * 120 = 720s`) to accommodate batch retries cleanly.',
    [
      'lowering `VisibilityTimeout` to `5s` makes duplicate concurrent invocations 6x worse!',
      'polling wait time (`0s` vs `20s`) governs empty-queue waits, not in-flight message visibility.',
      'removing a DLQ risks infinite poison-pill retry loops without fixing premature re-visibility.',
    ],
    () => 6 * 120 === 720 && 720 > 95),

  mk(2, 'SAA2.2', 'SAA3', 'foundational',
    'A stock-ledger microservice processes buy/sell/cancel commands per brokerage account and requires **strict first-in-first-out ordering within each `AccountId`** AND **zero duplicate executions within a 5-minute window**, while allowing different accounts to process concurrently in parallel. Which queue configuration meets all three rules?',
    'Amazon SQS **FIFO** queue (`*.fifo`) using `AccountId` as `MessageGroupId` and content/ID deduplication',
    [
      'Amazon SQS Standard queue using `DelaySeconds = 300` on every message',
      'Amazon SQS FIFO queue setting a single hardcoded `MessageGroupId = "ALL"` for every account',
      'Amazon SNS Standard topic delivering HTTP webhooks directly to EC2 without queuing',
    ],
    'SQS **FIFO** enforces strict order **per `MessageGroupId`**—setting `MessageGroupId = AccountId` keeps each customer trades strictly ordered while allowing thousands of distinct accounts to scale in parallel, paired with 5-minute deduplication.',
    [
      'SQS Standard offers best-effort ordering and at-least-once delivery (duplicates can occur).',
      'using one global `MessageGroupId = "ALL"` serializes the entire exchange behind one consumer at a time!',
      'SNS Standard does not preserve strict FIFO order or buffer offline consumers durably like SQS FIFO.',
    ]),

  mk(2, 'SAA2.2', 'SAA3', 'moderate',
    'Workers polling an SQS queue sit idle 90% of the night, yet CloudWatch bills show **millions of empty `ReceiveMessage` API calls** per day from fleet pollers returning `0` messages immediately! What single SQS setting slashes empty-poll CPU and API costs?',
    'Configure SQS **Long Polling** by setting `ReceiveMessageWaitTimeSeconds = 20`',
    [
      'Set `MessageRetentionPeriod` to the minimum of `60 seconds` (`1 minute`)',
      'Increase maximum message payload size from `256 KB` to `2 MB` in SQS settings',
      'Attach an S3 Bucket Key onto the SQS queue policy',
    ],
    'SQS **Long Polling (`WaitTimeSeconds = 1–20s`, max `20s`)** holds each `ReceiveMessage` connection open until a message arrives or 20 seconds elapse, cutting empty `ReceiveMessage` calls and SQS API spend dramatically.',
    [
      'shortening retention to 60 seconds deletes unprocessed night jobs without reducing empty polls.',
      'SQS hard-caps native message size at `256 KB` (larger payloads use the S3 Extended Client Library).',
      'S3 Bucket Keys optimize S3 KMS encryption, not SQS empty receives.',
    ],
    () => 20 > 0),

  mk(2, 'SAA2.2', 'SAA3', 'moderate',
    'Occasionally, malformed third-party JSON messages arrive on an SQS production queue, causing worker containers to throw unhandled parse exceptions, fail repeatedly, and clog healthy messages behind retries. How should architects isolate malformed messages automatically after `3` failed attempts without losing them?',
    'Configure an SQS Dead-Letter Queue (`DLQ`) with `maxReceiveCount = 3` and a depth alarm',
    [
      'Set main queue `MessageRetentionPeriod = 60` seconds so all slow messages vanish silently',
      'Disable exception handling so worker containers ignore JSON syntax errors and write nulls',
      'Enable S3 Object Lock Compliance Mode on the worker container root filesystem',
    ],
    'Attaching a **Dead-Letter Queue** (`maxReceiveCount = 3`, matching Standard->Standard or FIFO->FIFO) moves poison-pill messages out of the hot path after 3 failed receives so healthy traffic flows freely while engineers inspect and **Redrive** fixed messages back!',
    [
      '60-second retention deletes valid queued customer orders during brief downstream blips!',
      'writing corrupted null records into production databases corrupts financial data integrity.',
      'S3 Object Lock applies to S3 buckets, not SQS message redrive handling.',
    ]),

  mk(2, 'SAA2.2', 'SAA3', 'moderate',
    'A loan-origination workflow orchestrates 6 serverless steps: credit check -> fraud score -> **email a human underwriter and wait up to 21 days for an `Approve/Reject` click** -> fund wire -> archive PDF, automatically executing compensating rollbacks if any step fails. Which service orchestrates this with **`$0` idle compute cost** during the 21-day human wait?',
    'AWS Step Functions **Standard Workflow** using a `.waitForTaskToken` callback state',
    [
      'A single AWS Lambda function running `time.sleep()` while polling an email inbox for 21 days',
      'AWS Step Functions **Express Workflow** (which hard-caps execution duration at 5 minutes)',
      'Amazon SQS Delay Queues delaying messages for 21 days (`SQS max delay is 15 minutes!`)',
    ],
    'Step Functions **Standard Workflows** can run up to **`1 year`**, bill per state transition (`$0` idle wait charge!), support Saga compensating rollbacks, and pause cleanly on `.waitForTaskToken` until `SendTaskSuccess` arrives.',
    [
      'AWS Lambda hard-caps execution at **`15 minutes`** (`900s`) and bills per millisecond while running.',
      'Step Functions **Express Workflows** have a strict **`5-minute`** maximum execution duration.',
      'SQS `DelaySeconds` caps at `15 minutes` (`900s`) and total retention caps at `14 days` (`< 21 days`).',
    ],
    () => 21 <= 365 && 21 > 14),

  mk(2, 'SAA2.2', 'SAA3', 'moderate',
    'A SaaS CRM needs to ingest real-time webhook events natively from **Zendesk, Datadog, and Shopify**, filter JSON event bodies by nested attributes (`detail.plan == "ENTERPRISE" && detail.amount >= 5000`), route matching events to 14 different AWS targets across accounts, AND **archive/replay** events from the past 30 days to test new microservices. Which service is built for this?',
    'Amazon EventBridge (SaaS Partner Event Bus + Content Filtering Rules + Event Archive & Replay)',
    [
      'Amazon SQS Standard queue polling Shopify REST APIs via cron scripts',
      'Amazon SNS Standard topic (which lacks native SaaS partner buses and 30-day event replay)',
      'AWS Direct Connect Private VIF peering directly with Zendesk web servers',
    ],
    '**Amazon EventBridge** provides native **SaaS Partner Event Buses**, rich nested JSON content-based routing rules, Schema Registry code bindings, cross-account event buses, and built-in **Event Archive & Replay**!',
    [
      'SQS is a point-to-point pull queue lacking native SaaS partner ingestion, multi-target routing, or replay.',
      'SNS supports attribute/payload filtering on pub/sub, but lacks native SaaS partner buses, Schema Registry, and event archive/replay.',
      'Direct Connect connects your own data centers, not third-party multi-tenant SaaS webhooks.',
    ]),

  mk(2, 'SAA2.2', 'SAA3', 'challenging',
    'An imaging pipeline sends **`45 MB` medical DICOM scan payloads** from an upload service to worker nodes via **Amazon SQS**. Standard SQS rejects messages larger than **`256 KB`**! How do architects keep SQS decoupling (`DLQ, visibility timeout, ASG scaling on queue depth`) for `45 MB` payloads with minimal rework?',
    'Store the 45 MB object in S3 and send its pointer via SQS (`SQS Extended Client Library`)',
    [
      'Split every 45 MB binary file into 185 unordered SQS Standard chunks reassembled in RAM',
      'Base64-encode the 45 MB file so it fits inside a 256 KB SQS message attribute',
      'Write the 45 MB binary blob into an AWS Systems Manager Standard Parameter',
    ],
    'The **Claim-Check pattern / Amazon SQS Extended Client Library for Java/Python** automatically writes payloads `> 256 KB` (up to **`2 GB`**) into an S3 bucket and sends a tiny S3 reference message over SQS transparently.',
    [
      'manual 185-part chunking over unordered at-least-once SQS Standard creates complex partial-failure bugs.',
      'Base64 *increases* payload size by `~33%` (`~60 MB`), still exceeding the `256 KB` SQS limit by `240x`!',
      'SSM Parameter Store caps at `4 KB` (Standard) or `8 KB` (Advanced), nowhere near `45 MB`.',
    ],
    () => 45 * 1024 > 256 && 45 < 2048),

  mk(2, 'SAA2.2', 'SAA3', 'moderate',
    'An order-processing system requires **both** strict per-customer **FIFO ordering** AND **1-to-4 fanout** so a single `OrderConfirmed` event reaches four independent downstream consumer queues (`Inventory.fifo`, `Tax.fifo`, `Loyalty.fifo`, `Audit.fifo`) in exact sequence without duplicates. Which pattern works?',
    'Publish to an **Amazon SNS FIFO** topic subscribed by the four **Amazon SQS FIFO** queues',
    [
      'Publish to an Amazon SNS Standard topic subscribed by four SQS Standard queues',
      'Have all four services compete as consumers on a single SQS FIFO queue',
      'Publish to an SNS FIFO topic subscribed directly to personal SMS text numbers',
    ],
    'Pairing **SNS FIFO** (`*.fifo`) with multiple subscribed **SQS FIFO** (`*.fifo`) queues preserves strict `MessageGroupId` ordering and end-to-end message deduplication across all four fanout branches!',
    [
      'SNS Standard + SQS Standard provides high throughput but best-effort ordering and at-least-once duplicates.',
      'four services polling *one* shared SQS queue steal messages from each other (`1` service gets each order instead of all `4`!).',
      'SNS FIFO supports SQS FIFO (and Standard) queue subscriptions, not direct SMS endpoints.',
    ]),

  mk(2, 'SAA2.2', 'SAA3', 'moderate',
    'A legacy on-premises banking application relies heavily on industry-standard **`AMQP 0-9-1` / `MQTT` / `JMS` / `OpenWire`** message broker protocols (`ActiveMQ` or `RabbitMQ`) and leadership demands migrating to managed Multi-AZ AWS messaging **without rewriting application messaging code to proprietary AWS SQS/SNS SDKs**. Which service fits?',
    'Amazon MQ (managed Multi-AZ ActiveMQ or RabbitMQ broker)',
    [
      'Amazon SQS Standard (uses proprietary AWS HTTPS API rather than AMQP/JMS)',
      'Amazon Kinesis Data Streams (uses shard stream SDK rather than JMS/RabbitMQ)',
      'Amazon Simple Email Service (`SES`) SMTP relay',
    ],
    '**Amazon MQ** provides fully managed, Multi-AZ ActiveMQ and RabbitMQ brokers speaking native open protocols (`JMS, AMQP, STOMP, MQTT, OpenWire`) for lift-and-shift migrations (`prefer SQS/SNS for greenfield cloud-native apps`!).',
    [
      'migrating to SQS requires refactoring JMS/AMQP client libraries to the AWS SQS SDK.',
      'Kinesis is a streaming log platform that does not speak RabbitMQ AMQP or JMS.',
      'SES sends transactional/marketing email rather than brokering microservice queues.',
    ]),

  mk(2, 'SAA2.2', 'SAA3', 'foundational',
    'An EC2 Auto Scaling Group processes video transcode jobs from an **Amazon SQS** queue (`each job takes ~8 minutes`). Scaling on `CPUUtilization` fails because 1 instance hits `95%` CPU whether `2` jobs or `5,000` jobs sit waiting in the queue! What custom Target Tracking metric reflects **per-worker backlog** accurately?',
    'Scale on `BacklogPerInstance = ApproximateNumberOfMessagesVisible / InServiceInstances`',
    [
      'Scale strictly on `NetworkPacketsIn` measured on the NAT Gateway',
      'Scale on fixed daily cron schedules ignoring actual SQS queue depth',
      'Scale solely on raw `ApproximateNumberOfMessagesVisible` without dividing by fleet size',
    ],
    'AWS Auto Scaling guidance recommends computing **`BacklogPerInstance`** (`queue depth / running ASG capacity`) against your acceptable latency target (`e.g., if 1 worker clears 7 jobs/hr and SLA is 15 min -> target ~2 jobs/instance`) so capacity scales linearly with real backlog!',
    [
      'NAT packet rates do not measure how many unprocessed SQS jobs are waiting.',
      'static schedules under-provision unexpected viral spikes and waste money on quiet days.',
      'target-tracking raw queue depth without dividing by instance count causes oscillation as fleet size grows.',
    ]),

  mk(2, 'SAA2.2', 'SAA3', 'moderate',
    'An IoT ingestion microservice executes **250,000 short, 3-step serverless orchestrations per second**, each finishing in **under 4 seconds**, and cost under Step Functions Standard (`$25 per million state transitions`) would be huge. Which orchestration mode is built specifically for high-rate short-duration workflows?',
    'AWS Step Functions **Express Workflows** (up to 100k+ starts/sec, <= 5 min, billed by count & GB-s duration)',
    [
      'AWS Step Functions Standard Workflows (capped at 2,000 starts/sec, billed per state transition)',
      'AWS CloudFormation nested stack deployments per IoT sensor packet',
      'AWS OpsWorks Chef recipes triggered on every telemetry event',
    ],
    'Step Functions **Express Workflows** support `100,000+` executions/sec for workflows lasting **`<= 5 minutes`**, billing economically by execution count + memory-duration (Async Express = at-least-once; Sync Express = synchronous API responses).',
    [
      'Standard Workflows target long-running (`up to 1 year`) auditable exactly-once processes rather than 250k/sec micro-flows.',
      'CloudFormation provisions infrastructure over minutes, never 250k/sec runtime telemetry.',
      'configuration management tools never orchestrate sub-second IoT streams.',
    ]),

  mk(2, 'SAA2.2', 'SAA3', 'moderate',
    'An SNS topic receives `50,000` e-commerce events/sec (`OrderPlaced`, `OrderShipped`, `OrderRefunded`, `CartAbandoned`). The Fraud SQS queue cares **ONLY** about `OrderPlaced` events over `$1,000` (`2%` of events). Right now, Fraud Lambda burns 98% of its invocations discarding irrelevant events! What eliminates that waste?',
    'Attach an SNS Subscription Filter Policy on the Fraud SQS subscription',
    [
      'Create 50,000 separate SNS topics—one topic per customer order ID',
      'Insert an EC2 proxy fleet between SNS and SQS to drop 98% of HTTP POSTs',
      'Reduce Fraud SQS retention to 1 minute so ignored messages expire faster',
    ],
    'An **SNS Subscription Filter Policy** evaluates message attributes or JSON payload fields (`eventType = ["OrderPlaced"]`, `amount >= 1000`) inside SNS before delivery, so the Fraud SQS queue and Lambda receive **only the 2% matching events**!',
    [
      'creating one SNS topic per order hits account topic quotas immediately.',
      'maintaining custom EC2 filter proxies adds operational fragility and cost when SNS filters natively.',
      'expiring messages in SQS would lose valid high-value fraud checks during traffic bursts!',
    ],
    () => Math.round(50000 * 0.02) === 1000),

  mk(2, 'SAA2.2', 'SAA3', 'challenging',
    'A payment webhook endpoint on **API Gateway** receives bursty callbacks from a credit-card network (`peaks of 15,000 RPS`), while the downstream legacy SOAP core-banking database can safely absorb at most `150 writes/sec`. Zero webhooks may be lost even if the legacy DB reboots for 30 minutes! What architecture is most resilient?',
    'Integrate API Gateway directly with SQS, drained by a `ReservedConcurrency`-capped Lambda to the DB',
    [
      'Have API Gateway invoke an uncapped Lambda that opens 15,000 direct SOAP connections simultaneously',
      'Cache POST webhooks inside CloudFront edge locations for 30 minutes',
      'Drop HTTP 429 errors back to the card network whenever traffic exceeds 150 RPS',
    ],
    '**API Gateway -> direct SQS service integration** durably persists all `15,000 RPS` webhooks without invoking Lambda on ingress, while a downstream SQS-triggered Lambda with **Reserved Concurrency / MaxConcurrency** drains into the legacy DB at a steady `<= 150 writes/sec` (and pauses safely on retries/DLQ during the 30-min DB reboot!).',
    [
      '`15,000` concurrent SOAP writes immediately crash the `150 write/sec` legacy database.',
      'CloudFront caches GET/HEAD responses rather than durably queuing mutating payment POST webhooks.',
      'dropping webhooks violates the zero-lost-payment mandate.',
    ],
    () => 15000 / 150 === 100),

  mk(2, 'SAA2.2', 'SAA3', 'foundational',
    'A cron scheduler currently runs on a single `t3.small` EC2 instance (`crontab`) to trigger nightly ETL jobs, weekly RDS snapshots, and hourly S3 reports. Last Tuesday the EC2 instance failed hardware checks and all nightly jobs silently missed! What serverless AWS replacement removes single-host failure?',
    'Amazon EventBridge Scheduler invoking targets with retry and DLQ',
    [
      'Move `crontab` onto a bigger `m6i.4xlarge` single-AZ EC2 instance',
      'Use an S3 Lifecycle rule to execute Python ETL code every midnight',
      'Configure Route 53 Geoproximity routing to send pings every hour',
    ],
    '**Amazon EventBridge Scheduler** is a fully managed, serverless, Multi-AZ scheduling service supporting cron/rate expressions, time zones/DST, target retries, and SQS Dead-Letter Queues with zero EC2 servers to patch or monitor.',
    [
      'a larger single EC2 instance remains a single point of failure and costs far more.',
      'S3 Lifecycle rules transition or expire objects rather than executing arbitrary cron targets.',
      'Route 53 routing policies resolve DNS rather than running scheduled ETL jobs.',
    ]),

  mk(2, 'SAA2.2', 'SAA3', 'moderate',
    'When an AWS Lambda function is invoked **asynchronously** (for example, directly by **S3 Event Notifications** or **SNS**) and fails after its built-in retries (`0–2`), where should engineers route detailed execution context (`request payload + stack trace + response`) natively using modern Lambda best practices?',
    'Configure AWS Lambda `OnFailure` Destinations to SQS or SNS',
    [
      'Read failed payloads out of VPC Network ACL deny counters',
      'Enable ALB Sticky Sessions on the asynchronous S3 event trigger',
      'Switch Lambda runtime memory down to 128 MB to prevent timeouts',
    ],
    'For asynchronous Lambda invocations, **Lambda Destinations** (`OnSuccess` / `OnFailure`) capture not just the original event (like legacy Lambda DLQ), but also **execution metadata, error stack traces, and response payloads** directly into SQS, SNS, EventBridge, or another Lambda!',
    [
      'Network ACL counters contain zero Lambda payload or stack-trace context.',
      'asynchronous S3->Lambda triggers do not pass through an Application Load Balancer.',
      'lowering memory reduces vCPU and makes timeouts *more* likely, not less.',
    ]),

  mk(2, 'SAA2.2', 'SAA3', 'moderate',
    'Mobile GraphQL clients need **real-time WebSocket push updates** (live sports scores, collaborative chat, and offline local cache sync) backed directly by DynamoDB, Aurora, and Lambda data sources without managing WebSocket EC2 fleets. Which managed service provides this?',
    'AWS AppSync (managed serverless GraphQL & Pub/Sub WebSockets)',
    [
      'AWS Batch managed compute environments running Docker containers',
      'AWS Storage Gateway File Gateway over NFSv4.1',
      'Amazon Simple Workflow Service (`SWF`) legacy polling workers',
    ],
    '**AWS AppSync** delivers fully managed serverless GraphQL APIs and real-time WebSocket subscriptions (`@aws_subscribe`) integrated natively with Cognito, IAM, WAF, DynamoDB, RDS, and Lambda.',
    [
      'AWS Batch executes offline batch compute jobs rather than real-time mobile GraphQL subscriptions.',
      'Storage Gateway exposes on-premises NFS/SMB shares rather than mobile WebSockets.',
      'legacy SWF coordinates background workflow tasks, not consumer GraphQL APIs.',
    ]),

  // =========================================================================
  // SAA2.3 Auto Scaling, ALB/NLB/GWLB, Health Checks & Stateless Compute (16)
  // =========================================================================
  mk(2, 'SAA2.3', 'SAA3', 'foundational',
    'An EC2 Auto Scaling Group (`ASG`) sits behind an **Application Load Balancer (`ALB`)**. Yesterday, a memory leak caused Java Tomcat on two EC2 instances to hang (`returning HTTP 504`), so the ALB marked both targets `Unhealthy`—yet the ASG **never terminated or replaced** either instance! What single ASG configuration was missed?',
    'Change the Auto Scaling Group `HealthCheckType` from `EC2` to `ELB`',
    [
      'Disable ALB target-group health checks so targets always appear healthy',
      'Move the EC2 Auto Scaling Group into a single Availability Zone',
      'Replace the Application Load Balancer with a static S3 website bucket',
    ],
    'By default, an ASG checks **`EC2` hypervisor/VM status only**—a hung JVM on a running Linux kernel passes `EC2` checks forever! Enabling **`ELB` health checks** tells the ASG to terminate and replace any instance marked unhealthy by the ALB target group.',
    [
      'disabling health checks routes live customer requests straight to hung HTTP 504 servers!',
      'collapsing to one Availability Zone degrades fault tolerance without fixing application health replacement.',
      'an S3 static bucket cannot run stateful server-side Java business logic.',
    ]),

  mk(2, 'SAA2.3', 'SAA3', 'foundational',
    'Users logged into a legacy PHP shopping cart behind an ALB + 6-instance Auto Scaling Group randomly get **logged out mid-checkout** whenever Auto Scaling terminates an instance during evening scale-in, even though **ALB Sticky Sessions** are enabled! What architectural change makes the web tier genuinely resilient?',
    'Externalize session state into Amazon ElastiCache (Redis/Valkey) or DynamoDB',
    [
      'Extend the ALB sticky-session cookie duration from 1 hour to 30 days',
      'Disable scale-in permanently so the fleet stays at peak 40 instances 24/7',
      'Store user session files on each EC2 instance ephemeral NVMe Instance Store',
    ],
    'Sticky cookies bind a browser to one EC2 target, **which still loses local session data the moment that EC2 target crashes or scales in**! Storing sessions in **ElastiCache** or **DynamoDB** makes any healthy EC2 instance interchangeable.',
    [
      'a 30-day cookie still points to a dead target when that specific EC2 instance terminates or fails.',
      'disabling scale-in wastes massive compute spend and still loses sessions whenever an instance fails hardware checks.',
      'ephemeral Instance Store is still local to one EC2 host and vanishes on termination.',
    ]),

  mk(2, 'SAA2.3', 'SAA3', 'moderate',
    'During Auto Scaling scale-in or rolling deployments behind an ALB, long-running `45-second` report-download HTTP requests are abruptly severed (`HTTP 502`) the instant an EC2 target enters terminating state! Which target-group / ASG settings let in-flight requests finish cleanly?',
    'Configure ALB Target Group Deregistration Delay (`>= 60s`) plus ASG Lifecycle Hooks',
    [
      'Set ALB Target Group Deregistration Delay to `0 seconds` for instant termination',
      'Switch the ALB listener from HTTPS port 443 to unencrypted HTTP port 80',
      'Lower the EC2 instance CPU credit specification from Unlimited to Standard',
    ],
    '**Deregistration Delay (Connection Draining)** stops routing *new* requests to a deregistering target while keeping existing in-flight connections open up to the configured timeout (`1–3600s`, default `300s`) before termination.',
    [
      'setting Deregistration Delay to `0s` drops every active in-flight HTTP connection immediately!',
      'removing TLS encryption breaks security without preserving in-flight connections during scale-in.',
      'burstable T-series CPU credits have zero connection to target deregistration draining.',
    ],
    () => 300 >= 45),

  mk(2, 'SAA2.3', 'SAA3', 'moderate',
    'A retail website experiences a **highly predictable traffic surge every weekday at exactly 08:55 a.m.** when push notifications go out, plus organic fluctuations throughout the day. Reactive Target Tracking (`CPU > 60%`) launches new instances *after* 08:55 a.m., causing 4 minutes of slow responses because EC2 boot takes 3 minutes! What eliminates the 08:55 lag?',
    'Enable Predictive or Scheduled Scaling paired with ASG Warm Pools',
    [
      'Raise the reactive CPU Target Tracking threshold from 60% up to 95%',
      'Increase the Auto Scaling cooldown period from 300 seconds to 3,600 seconds',
      'Move all EC2 instances out of Auto Scaling into manual CLI launches',
    ],
    '**Predictive Scaling** forecasts recurring daily/weekly patterns from historical CloudWatch metrics to launch capacity *ahead* of the 08:55 spike, and **ASG Warm Pools** keep pre-initialized (`Stopped` or `Hibernated`) instances ready to enter `InService` in seconds!',
    [
      'raising the CPU trigger to 95% delays scale-out *longer*, worsening the morning bottleneck.',
      'a 1-hour cooldown delays subsequent scaling adjustments rather than pre-provisioning ahead of 08:55.',
      'manual launches fail automated elasticity.',
    ]),

  mk(2, 'SAA2.3', 'SAA3', 'challenging',
    'Enterprise hospital clients connect over HTTPS (`path routing /v1/hl7` and `/v1/fhir` + AWS WAF) **AND** their strict corporate firewalls can only whitelist **three unchanging static IPv4 addresses** (one per AZ). ALB supports path routing + WAF (`dynamic IPs`); NLB supports static Elastic IPs (`Layer 4`). How do you satisfy **BOTH** requirements?',
    'Place a static-EIP Network Load Balancer in front of an internal ALB running WAF',
    [
      'Resolve the ALB DNS name once today and tell hospitals those 3 IPs will never change',
      'Attach AWS WAF and URL path routing directly onto a standalone Network Load Balancer',
      'Assign three Elastic IP addresses directly onto the Application Load Balancer ENIs',
    ],
    'ALB natively registers as a **target type (`arn` target group) behind a Network Load Balancer**: hospitals whitelist the 3 static **NLB Elastic IPs**, and the NLB forwards traffic cleanly to the **ALB** for TLS, AWS WAF, and `/v1/*` path routing!',
    [
      'ALB underlying IP addresses change dynamically without notice—hardcoding them causes production outages.',
      'Network Load Balancer operates at Layer 4 and supports neither URL path routing nor direct AWS WAF attachment.',
      'AWS does not permit attaching static Elastic IPs directly to an Application Load Balancer.',
    ]),

  mk(2, 'SAA2.3', 'SAA3', 'moderate',
    'A Multi-AZ Auto Scaling Group distributes `6` EC2 instances (`2` each across `AZ-a`, `AZ-b`, and `AZ-c`) behind a **Network Load Balancer** where **Cross-Zone Load Balancing is disabled** (the default on NLB!). During a rollout, `AZ-a` temporarily has `1` healthy instance while `AZ-b` has `2` and `AZ-c` has `3`. If DNS splits queries evenly `33.3%` per AZ node, how much traffic hits that lone `AZ-a` instance?',
    '`33.3%` hits the lone `AZ-a` host (`2x` `AZ-b`, `3x` `AZ-c`) unless Cross-Zone LB is ON',
    [
      'Exactly `16.7%` (`1/6`) hits every instance automatically even with Cross-Zone disabled',
      '`0%` hits `AZ-a` whenever its instance count differs from `AZ-b` and `AZ-c`',
      '`100%` of traffic shifts to `AZ-c` because NLB picks the largest AZ pool only',
    ],
    'With **Cross-Zone Load Balancing OFF** (default on **NLB**; whereas **ALB** has Cross-Zone **ON and free** by default!), each AZ load-balancer node distributes its `1/3` share strictly inside its own AZ (`33.3% / 1 = 33.3%` on `AZ-a` vs `33.3% / 3 = 11.1%` per host in `AZ-c`)! Enabling Cross-Zone evens every host to `1/6 = 16.7%`.',
    [
      '`1/6 = 16.7%` across uneven AZ counts occurs ONLY when Cross-Zone Load Balancing is **enabled**.',
      '`AZ-a` still has 1 healthy target, so its NLB node continues serving its full `1/3` DNS share.',
      'NLB nodes never ignore healthy smaller AZs.',
    ],
    () => Math.abs((1 / 3) / (1 / 6) - 2) < 1e-9),

  mk(2, 'SAA2.3', 'SAA3', 'foundational',
    'A web tier behind an **Application Load Balancer** logs `clientIp` inside Nginx access logs, yet every single log line shows the **private `10.0.x.x` IP of the ALB ENI** instead of the real internet visitor IP! Where is the true visitor IP preserved by the ALB?',
    'Read the `X-Forwarded-For` HTTP header injected by the ALB',
    [
      'Read the `Host` HTTP header, which contains the client home router IP',
      'Disable VPC Security Groups so ALB stops NATing source addresses',
      'Query AWS KMS `GetPublicKey` on each HTTP request to decode the IP',
    ],
    'Because Layer 7 ALBs terminate client TCP/TLS connections and open new backend connections from ALB private ENIs, ALB appends the original client IP inside the **`X-Forwarded-For`** HTTP header (alongside `X-Forwarded-Proto` and `X-Forwarded-Port`).',
    [
      'the HTTP `Host` header holds the destination domain (`app.example.com`), not the client IP.',
      'ALB connection termination—not Security Groups—causes backend packets to carry ALB ENI source IPs.',
      'AWS KMS manages encryption keys and has nothing to do with HTTP client IP headers.',
    ]),

  mk(2, 'SAA2.3', 'SAA3', 'moderate',
    'A critical 2-AZ production cluster must maintain **at least `12` healthy EC2 instances running even if one entire Availability Zone suffers a complete power/network blackout**, while minimizing total normal-day instance count across **`3` Availability Zones** (`vs 2 AZs`). Compare minimum normal-day fleet size for `2 AZs` vs `3 AZs`:',
    '`2 AZs` need `24` instances (`12 + 12`), whereas `3 AZs` need only `18` (`6 + 6 + 6`, saving 25%)',
    [
      '`2 AZs` require `12` instances (`6 + 6`), whereas `3 AZs` require `36` instances (`12 + 12 + 12`)',
      'Both `2 AZs` and `3 AZs` require `24` instances on normal days to survive one AZ loss',
      '`3 AZs` require `12` instances (`4 + 4 + 4`), leaving `12` running when one AZ fails',
    ],
    'If `1` AZ fails: in a **2-AZ** design (`12` per AZ = `24` total), losing 1 AZ leaves `12`; in a **3-AZ** design (`6` per AZ = **`18` total**), losing any 1 AZ still leaves `6 + 6 = 12` running—cutting steady-state over-provisioning by **`25%`** (`6` fewer instances)!',
    [
      'in a `6 + 6` 2-AZ setup, losing 1 AZ drops capacity to `6` (`50%` short of `12`!).',
      '`3` AZs need only `6` per AZ (`18` total) so the remaining `2` AZs supply `6 + 6 = 12`.',
      'in a `4 + 4 + 4` setup, losing 1 AZ leaves only `4 + 4 = 8` instances (`< 12`!).',
    ],
    () => (2 * 12 === 24) && (3 * 6 === 18) && (18 - 6 === 12) && ((24 - 18) / 24 === 0.25)),

  mk(2, 'SAA2.3', 'SAA3', 'moderate',
    'A monolith is being strangled into microservices behind **one single HTTPS domain (`api.acme.com`)** and **one single Application Load Balancer** to save load-balancer hourly fees: `/users/*` goes to ECS Fargate, `/orders/*` goes to EC2 Auto Scaling, and `/webhooks/*` goes directly to **AWS Lambda**. Can one ALB route to all three compute types?',
    'Yes—use path rules on one ALB routing to IP (Fargate), Instance, and Lambda targets',
    [
      'No—AWS Lambda requires deploying a separate API Gateway on a different domain',
      'No—ECS Fargate tasks can only register behind Layer 4 Network Load Balancers',
      'No—each target group type requires purchasing a separate Application Load Balancer',
    ],
    'A single **Application Load Balancer** supports host-, header-, method-, query-string-, and **path-based listener rules** routing across multiple heterogeneous target groups (`instance` for EC2, `ip` for Fargate `awsvpc`, and `lambda` functions!).',
    [
      'ALB natively invokes AWS Lambda functions registered in `lambda`-type target groups.',
      'ECS Fargate (`awsvpc` mode) integrates seamlessly with ALB using `ip`-type target groups.',
      'consolidating multiple services/apps onto shared ALBs via host/path rules is an official SAA-C03 best practice.',
    ]),

  mk(2, 'SAA2.3', 'SAA3', 'moderate',
    'Before terminating an EC2 worker during Auto Scaling **scale-in**, a financial batch service needs up to **15 minutes** to upload local transaction logs from `/var/log/tx` to S3 and flush in-memory checkpoints, notifying the ASG via API the moment upload finishes. Which ASG feature pauses termination cleanly?',
    'Use an ASG Scale-In Lifecycle Hook (`Terminating:Wait`) with EventBridge/SSM',
    [
      'Increasing the EC2 status-check interval to 24 hours',
      'Enabling EC2 Termination Protection permanently on every Auto Scaling instance',
      'Attaching a Spot Interruption 2-minute handler onto On-Demand instances',
    ],
    'An ASG **`autoscaling:EC2_INSTANCE_TERMINATING` Lifecycle Hook** places the terminating instance into `Terminating:Wait` (for up to `100x` heartbeats / hours), triggers EventBridge -> SSM Run Command / Lambda to archive logs, and terminates immediately upon `CompleteLifecycleAction`.',
    [
      'status-check intervals cannot run log-archival scripts prior to scale-in termination.',
      'ASG scale-in uses **Instance Scale-In Protection** (`not EC2 Termination Protection`), and permanent protection blocks elastic scale-in.',
      '2-minute Spot notices apply only to Spot reclamations and are shorter than the 15-minute flush.',
    ]),

  mk(2, 'SAA2.3', 'SAA3', 'foundational',
    'Users typing `http://shop.example.com` (port `80`) into browsers must be redirected automatically to encrypted **`https://shop.example.com` (port `443`)** at the load balancer without forwarding unencrypted requests to backend web containers. What is the cleanest zero-code configuration?',
    'Add an ALB HTTP `:80` listener rule with a `301 Redirect` action to HTTPS `:443`',
    [
      'Drop inbound TCP port 80 in the ALB Security Group so `http://` users see connection refused',
      'Deploy Nginx sidecar containers solely to issue HTTP 301 redirects on port 80',
      'Create a Route 53 CNAME record converting `http://` protocol strings into `https://`',
    ],
    'Application Load Balancer listeners support native **`redirect` actions (`HTTP 301`)** right at the edge listener on port `80`, upgrading every browser to `HTTPS :443` without touching backend targets.',
    [
      'blocking port 80 breaks user bookmarks and typed bare domains with browser timeout errors.',
      'running extra sidecar compute just for 301 redirects wastes memory when ALB handles it natively.',
      'DNS resolves hostnames to IPs only and has zero awareness of `http://` vs `https://` schemes.',
    ]),

  mk(2, 'SAA2.3', 'SAA3', 'moderate',
    'A machine-learning inference server on EC2 takes **7 minutes** to load a `14 GB` model into RAM during boot before `/healthz` returns `HTTP 200`. When the ASG launches a new instance with default `HealthCheckGracePeriod = 300s` (`5 min`), the ASG kills the instance at minute 5 in an endless boot-termination loop! What solves this cleanly?',
    'Increase ASG `HealthCheckGracePeriod` above `420s` (e.g., `600s`) AND pre-bake or use **Hibernated ASG Warm Pools**',
    [
      'Decrease `HealthCheckGracePeriod` to `30 seconds` so ASG retries faster',
      'Switch `/healthz` to return `HTTP 200` at second 1 before the model loads, serving `500` errors to users',
      'Disable Auto Scaling and run one unmonitored oversized EC2 instance',
    ],
    'Setting `HealthCheckGracePeriod` safely above initialization time (`600s > 420s`) stops premature termination during boot—and an **ASG Warm Pool (`Hibernated` state)** pre-loads the `14 GB` RAM image onto EBS beforehand so scale-out resumes in seconds!',
    [
      '30-second grace periods guarantee 100% premature termination on a 7-minute startup.',
      'returning fake `HTTP 200` before initialization routes live inference calls to an unready server!',
      'abandoning Auto Scaling sacrifices Multi-AZ self-healing and elasticity.',
    ],
    () => 600 > 7 * 60 && 300 < 7 * 60),

  mk(2, 'SAA2.3', 'SAA3', 'challenging',
    'An Auto Scaling Group uses **Launch Configurations**, which AWS has deprecated and which cannot express mixed Spot + On-Demand pools, IMDSv2 enforcement, `gp3` volume defaults, or versioned rollouts. What modern resource replaces Launch Configurations and enables rolling fleet updates (`Instance Refresh`)?',
    'Versioned EC2 Launch Templates with ASG Mixed Instances & Refresh',
    [
      'AWS OpsWorks Stacks legacy Chef 11 cookbooks',
      'Manual AMI snapshots copied onto Classic Load Balancer listeners',
      'AWS Snowcone edge appliances racked inside VPC subnets',
    ],
    '**EC2 Launch Templates** support immutable versioning (`$Latest`, `$Default`), T-series unlimited burst, IMDSv2 enforcement, `gp3` volumes, and **Mixed Instances Policies** combining On-Demand baselines + multi-family Spot pools, rolled out zero-downtime via **ASG Instance Refresh**.',
    [
      'OpsWorks Stacks is retired/legacy and does not replace ASG Launch Templates.',
      'AMIs store disk images only, not network/IAM/Spot/EBS launch parameters.',
      'Snowcone is a physical edge migration device, not a VPC launch specification.',
    ]),

  mk(2, 'SAA2.3', 'SAA3', 'moderate',
    'A custom worker node inside an EC2 Auto Scaling Group pulls jobs directly from **SQS** (with **NO Elastic Load Balancer** attached). If the worker local disk fills `100%` or its local Redis socket hangs while the Linux kernel stays responsive, `EC2` status checks stay green! How can the worker report itself unhealthy to the ASG?',
    'Call `autoscaling:SetInstanceHealth` (`Unhealthy`) from a local daemon',
    [
      'Attach an empty ALB that never receives traffic just to ping TCP port 22',
      'Wait for AWS Support to manually inspect `/dev/xvda1` disk space',
      'Write `"UNHEALTHY"` into `/etc/motd` so the EC2 hypervisor reads it',
    ],
    'The **`SetInstanceHealth`** Auto Scaling API allows custom application-level health checks on non-ELB worker fleets (like SQS consumers) to mark a degraded instance `Unhealthy`, triggering clean ASG replacement.',
    [
      'paying hourly for an unused ALB checking TCP 22 still fails to detect full disk or hung worker threads.',
      'AWS Support has zero visibility inside guest OS filesystems under the Shared Responsibility Model.',
      'the EC2 hypervisor never parses `/etc/motd` text files.',
    ]),

  mk(2, 'SAA2.3', 'SAA3', 'foundational',
    'Developers want to deploy a containerized Java + Node.js web application where **AWS automatically handles capacity provisioning, load balancing, Auto Scaling, TLS, and OS/platform patching** from a simple `.zip`/Docker upload, **while retaining full visibility and access to the underlying EC2/ALB/RDS resources** in their VPC. Which service fits?',
    'AWS Elastic Beanstalk (Multi-AZ load-balanced environment)',
    [
      'AWS Lightsail (abstracted flat-rate VPS separated from full VPC/ASG control)',
      'AWS Outposts physical hardware racks installed on-premises',
      'Amazon S3 static website hosting (cannot execute server-side Java/Node.js)',
    ],
    '**AWS Elastic Beanstalk** is a free PaaS orchestration layer (you pay only for underlying EC2, ALB, S3, RDS resources!) providing managed platform updates, health monitoring, and Blue/Green or Rolling deployments with full VPC resource control.',
    [
      'Lightsail abstracts away standard VPC ASG/ALB tuning for simple flat-rate projects.',
      'AWS Outposts ships physical racks to customer premises rather than simplifying cloud PaaS.',
      'S3 static hosting serves client-side HTML/JS/CSS only and cannot run server-side JVM/Node processes.',
    ]),

  mk(2, 'SAA2.3', 'SAA3', 'moderate',
    'A microservices team wants the **simplest zero-VPC-boilerplate path** to take a public/ECR **container image or GitHub source repo** and get a production-grade HTTPS URL with **automatic horizontal scaling (`down to minimal warm instances`) and load balancing**—without configuring ECS clusters, ALB listeners, or target groups! Which service is tailored for this?',
    'AWS App Runner (with optional VPC Connector for private RDS/ElastiCache access)',
    [
      'Self-managed Kubernetes (`kubeadm`) installed manually across EC2 Spot instances',
      'AWS Batch multi-node parallel MPI compute queues',
      'Amazon Elastic MapReduce (`EMR`) Spark clusters',
    ],
    '**AWS App Runner** builds and runs containerized web apps and APIs directly from source code or ECR images with built-in TLS, load balancing, request-concurrency auto scaling, and optional VPC Connectors for private databases.',
    [
      'self-managed Kubernetes on EC2 carries maximum operational complexity, opposite of zero-boilerplate.',
      'AWS Batch executes finite offline jobs rather than serving public HTTPS web APIs.',
      'EMR processes big-data Hadoop/Spark workloads rather than hosting stateless web microservices.',
    ]),

  // =========================================================================
  // SAA2.4 RDS Multi-AZ, Aurora Global, DynamoDB Global Tables & PITR (15)
  // =========================================================================
  mk(2, 'SAA2.4', 'SAA3', 'foundational',
    'A relational database on **Amazon RDS for PostgreSQL (Single-AZ)** must be upgraded so that if its Availability Zone loses power or the underlying host fails, the database **automatically fails over to another AZ within 1–2 minutes with zero committed transaction loss (`RPO = 0`)** and **no application connection-string change**. What should be enabled?',
    'Modify the RDS instance to enable **Multi-AZ deployment** (synchronous standby + DNS CNAME flip)',
    [
      'Create one cross-Region asynchronous RDS Read Replica and promote it manually during outages',
      'Take manual RDS snapshots every six hours and restore via CloudFormation',
      'Place an Application Load Balancer across two independent Single-AZ RDS databases',
    ],
    'RDS **Multi-AZ** maintains a **synchronously replicated standby** in a second AZ (`RPO = 0`) and flips the existing RDS DNS endpoint CNAME automatically upon primary failure (`RTO ~60–120s`) with zero app config edits.',
    [
      'Read Replicas replicate *asynchronously* (`RPO > 0` data loss risk) and require manual promotion + endpoint change.',
      '6-hour snapshots risk up to 6 hours of lost data (`RPO = 6h`) and slow manual restore (`RTO = hours`).',
      'ALBs speak HTTP/gRPC rather than PostgreSQL wire protocol, and two independent DBs split data inconsistently.',
    ]),

  mk(2, 'SAA2.4', 'SAA3', 'foundational',
    'An **Amazon RDS for MySQL (Multi-AZ)** primary database hits `92%` CPU every afternoon because BI analysts run heavy read-only `SELECT ... GROUP BY` reports against the primary endpoint. An engineer asks to point BI tools at the existing Multi-AZ standby IP! Why won\'t that work, and what solves it?',
    'Standard Multi-AZ standbys are non-readable; add RDS Read Replicas or use Multi-AZ DB Cluster',
    [
      'Standard Multi-AZ standbys accept reads on port 3307 automatically if Security Groups open it',
      'Scale down to Single-AZ so replication overhead disappears and frees 80% CPU',
      'Put CloudFront in front of port 3306 to cache dynamic MySQL TCP packets',
    ],
    'In a standard 2-node **RDS Multi-AZ DB Instance**, the standby exists strictly for HA failover and **cannot accept client `SELECT` connections**; create **asynchronous Read Replicas** (up to 15, optionally behind a custom Route 53 weighted alias) or use a **3-node RDS Multi-AZ DB Cluster / Amazon Aurora** (`reader endpoint`!).',
    [
      'standard RDS Multi-AZ standby instances block all user SQL connections.',
      'dropping Multi-AZ sacrifices high availability without isolating analytical `SELECT` scans.',
      'CloudFront caches HTTP/HTTPS web responses, never MySQL port 3306 binary TCP queries.',
    ]),

  mk(2, 'SAA2.4', 'SAA3', 'moderate',
    'A global financial ledger running on **Amazon Aurora PostgreSQL** in `us-east-1` requires **cross-Region disaster recovery** in `eu-west-1` with **`RPO <= 1 second`** and **`RTO < 1 minute`**, PLUS the ability to serve low-latency local read queries to European offices 24/7. Which architecture delivers both?',
    'Amazon Aurora Global Database (`< 1s` lag + local `eu-west-1` replicas)',
    [
      'Nightly AWS Backup cross-Region snapshot copies restored manually on failover',
      'Standard RDS PostgreSQL Multi-AZ inside `us-east-1` (`single-Region only`)',
      'Exporting Aurora tables hourly to S3 CSV via AWS Glue jobs',
    ],
    '**Aurora Global Database** uses dedicated AWS backbone infrastructure at the storage layer (zero CPU impact on the writer!) to replicate across up to **5 secondary Regions with `< 1 second` lag (`RPO ~1s`)**, serving local secondary reads and promoting to full read/write in **`< 1 minute` (`RTO < 60s`)**!',
    [
      'nightly snapshots yield `24-hour RPO` and multi-hour restore times.',
      'single-Region Multi-AZ protects against AZ outages inside `us-east-1`, not a full `us-east-1` regional outage.',
      'hourly CSV exports fail both `RPO <= 1s` and `RTO < 1 min` by orders of magnitude.',
    ],
    () => 1 <= 1 && 59 < 60),

  mk(2, 'SAA2.4', 'SAA3', 'moderate',
    'A global ride-hailing app stores rider state in **Amazon DynamoDB** and needs **Active-Active local single-digit millisecond reads AND writes** in `us-east-1`, `sa-east-1`, and `eu-central-1` with automatic sub-second conflict resolution (`last-writer-wins`). Which feature enables this, and what prerequisite does it use?',
    'Amazon DynamoDB **Global Tables** (automatically backed by **DynamoDB Streams**)',
    [
      'DynamoDB Point-in-Time Recovery (`PITR`) restored manually across three Regions',
      'DynamoDB Accelerator (`DAX`) deployed in `us-east-1` accessed over transoceanic VPNs',
      'Single-Region DynamoDB Standard-IA table fronted by an S3 Gateway Endpoint',
    ],
    '**DynamoDB Global Tables** provide turnkey **multi-Region, multi-active (`Active-Active`)** replication across AWS Regions (typically `< 1 second` propagation, `99.999%` availability SLA!) powered under the hood by **DynamoDB Streams**.',
    [
      'PITR protects against accidental single-Region item deletion/corruption up to 35 days, not live multi-active writes.',
      'transoceanic VPN hops from Brazil/Europe to `us-east-1` add `100–180 ms` speed-of-light RTT.',
      'a single-Region table cannot provide local multi-Region write endpoints.',
    ]),

  mk(2, 'SAA2.4', 'SAA3', 'foundational',
    'At `14:23:10 UTC` today, a buggy deployment script accidentally executed `DELETE FROM orders WHERE status = \'OPEN\'` on an **Amazon RDS** database! Because synchronous Multi-AZ immediately replicated the `DELETE` to the standby (`Multi-AZ protects hardware failure, NOT logical human SQL bugs!`), how does the team recover data to **`14:23:05 UTC`**?',
    'Use RDS Point-in-Time Recovery (`PITR`) restoring to `14:23:05 UTC`',
    [
      'Force a Multi-AZ failover so the standby rolls back five seconds automatically',
      'Reboot the primary RDS instance without failover to undo committed SQL deletes',
      'Detach the underlying RDS EBS disk and run Linux `undelete` over SSH',
    ],
    'With RDS Automated Backups (`1–35 day` retention; `0` disables automated backups!) enabled, AWS uploads transaction logs every 5 minutes to S3, enabling **Point-in-Time Recovery (`PITR`)** to **any specific second** within the retention window (restoring into a new DB instance)!',
    [
      'synchronous Multi-AZ commits `DELETE` statements on the standby instantly—failing over sees the exact same deleted rows!',
      'committed ACID transactions survive database reboots by design.',
      'RDS is a managed service with zero SSH or raw EBS volume detachment.',
    ]),

  mk(2, 'SAA2.4', 'SAA3', 'challenging',
    'During QA staging tests on **Amazon Aurora MySQL**, engineers want to run destructive schema migrations (`ALTER TABLE`, bulk `UPDATE`) and **roll the entire `12 TB` cluster back to `10 minutes ago` in under 30 seconds**—repeatedly—**without** waiting hours to restore a brand-new `12 TB` DB cluster! Which Aurora-exclusive feature does this in place?',
    'Amazon Aurora Backtrack (rewinds the existing cluster in place up to 72 hours)',
    [
      'Standard RDS Point-in-Time Recovery creating a new 12 TB instance every test run',
      'Aurora Global Database cross-Region promotion in ap-south-1',
      'Exporting 12 TB to Amazon S3 Parquet and re-importing via `LOAD DATA`',
    ],
    '**Aurora Backtrack** (available on Aurora MySQL, up to `72 hours` target window) rewinds the **existing** DB cluster **in place inside seconds/minutes** without provisioning a new cluster—and you can backtrack forward and backward across timestamps!',
    [
      'standard PITR always provisions a *brand-new* DB cluster, taking much longer than in-place Backtrack.',
      'failing over across Regions does not rewind destructive schema changes replicated to storage.',
      'exporting and reloading 12 TB takes hours rather than seconds.',
    ],
    () => 72 * 60 >= 10),

  mk(2, 'SAA2.4', 'SAA3', 'moderate',
    'How does **Amazon Aurora** achieve higher storage resilience and faster crash/replica scaling than traditional disk-per-instance MySQL/PostgreSQL engines within a single AWS Region?',
    'Aurora shares self-healing storage with 6 copies across 3 AZs (`4/6` write, `3/6` read)',
    [
      'Aurora stores 1 copy on local EC2 ephemeral NVMe disks and backs up weekly to tape',
      'Aurora requires all 15 read replicas to copy the entire 64 TB EBS disk before booting',
      'Aurora disables write-ahead transaction redo logs to skip durability checks',
    ],
    'Aurora stripes `10 GB` protection groups into **6 copies across 3 AZs**: writes succeed with `4 of 6` copies (surviving an entire AZ outage + 1 extra node loss without write impact!), reads need `3 of 6`, and adding an **Aurora Replica** attaches to the **shared storage volume** in minutes without copying TB of data!',
    [
      'Aurora storage is durable across 3 AZs rather than volatile single-host NVMe.',
      'because all up-to-15 Aurora Replicas read the *same shared 6-copy storage volume*, adding replicas requires zero full-disk copy!',
      'Aurora *relies* on shipping lightweight redo log records to storage rather than disabling durability.',
    ],
    () => 6 / 3 === 2 && 6 - 2 === 4),

  mk(2, 'SAA2.4', 'SAA3', 'moderate',
    'An accidental `DropTable` or bad batch job threatens a critical `8 TB` **Amazon DynamoDB** table. Compliance requires continuous protection capable of restoring the table to **any exact second within the past 35 days** with zero impact on production read/write throughput (`RCU/WCU`). Which feature provides this?',
    'Enable DynamoDB **Point-in-Time Recovery (`PITR`)** (continuous 35-day per-second backups)',
    [
      'Run hourly `Scan` scripts on EC2 writing JSON dumps to S3 (`burns massive RCUs`)',
      'Enable DynamoDB Streams (`24-hour` window only) without backups',
      'Turn on DynamoDB Time to Live (`TTL`) on the primary partition key',
    ],
    'DynamoDB **Point-in-Time Recovery (`PITR`)** maintains continuous incremental backups for **35 days** (`per-second granularity`) completely off the data plane—consuming **zero `RCUs` or `WCUs`**—and pairable with AWS Backup for multi-year retention!',
    [
      'hourly full-table `Scan` jobs on `8 TB` consume enormous RCUs, degrade latency, and still lose up to 59 minutes of writes.',
      'DynamoDB Streams retain change records for **24 hours max**, not 35 days.',
      'TTL *deletes* expired rows rather than backing up the table.',
    ],
    () => 35 * 24 > 24),

  mk(2, 'SAA2.4', 'SAA3', 'moderate',
    'Data scientists need a full copy of today `25 TB` **Amazon Aurora** production database every afternoon to run heavy ad-hoc ML feature-engineering SQL **and** test `UPDATE` queries, without impacting production I/O and **without paying immediately for a second `25 TB` storage copy**! Which Aurora feature is instant and copy-on-write?',
    'Amazon Aurora **Database Cloning** (fast copy-on-write clone sharing unchanged storage pages)',
    [
      'Take a 25 TB DB snapshot, copy it across Regions, and restore a full independent cluster',
      'Give data scientists write credentials directly on the production Aurora Writer endpoint',
      'Add a read-only Aurora Replica (which rejects `UPDATE`/temp-table write queries)',
    ],
    '**Aurora Cloning** uses a **copy-on-write** protocol: the clone is ready in **minutes** regardless of `25 TB` size, initially shares unchanged `10 GB` pages (`$0` duplicate base storage!), and allocates new storage pages **only** when either production or the clone modifies data!',
    [
      'snapshot-and-restore on `25 TB` takes much longer and bills for a full second `25 TB` storage footprint.',
      'running ad-hoc `UPDATE` experiments on production risks corrupting live customer data and starving OLTP CPU.',
      'Aurora Replicas are strictly read-only (`SELECT`) and cannot execute the scientists `UPDATE` experiments.',
    ]),

  mk(2, 'SAA2.4', 'SAA3', 'moderate',
    'An **Amazon ElastiCache for Redis/Valkey** cluster storing critical real-time inventory counters must survive an entire Availability Zone outage with **automatic primary promotion** and minimal data loss, AND stretch read-heavy replicas across **`us-east-1` and `eu-west-1`**. Which configuration achieves both?',
    'ElastiCache Redis/Valkey Multi-AZ Auto-Failover plus Global Datastore cross-Region',
    [
      'ElastiCache for Memcached with 6 shards (no replication, no failover, no cross-Region)',
      'Single-node ElastiCache Redis with daily S3 `.rdb` snapshot exports only',
      'Storing inventory counters inside CloudFront edge cache headers',
    ],
    'ElastiCache for Redis/Valkey **Multi-AZ with Auto-Failover** promotes a replica shard automatically on primary AZ loss, and **Global Datastore** replicates across up to 2 secondary Regions in typically `< 1 second` with cross-Region promotion support!',
    [
      'Memcached has zero persistence, zero replication, and zero automatic failover—node loss wipes shard keys.',
      'daily `.rdb` snapshots lose up to 24 hours of inventory updates and require slow manual cluster recreation.',
      'CloudFront HTTP caches cannot maintain atomic inventory counters.',
    ]),

  mk(2, 'SAA2.4', 'SAA3', 'challenging',
    'A healthcare system runs **Microsoft SQL Server Enterprise** with legacy **SQL Server Agent jobs, Linked Servers, and OS-level third-party auditing agents**, yet still wants AWS-managed **Multi-AZ synchronous HA, automated backups, and patching** without full manual EC2 DBA administration. Standard RDS blocks OS access and certain SQL features! Which middle-ground service fits?',
    'Amazon RDS Custom (for SQL Server or Oracle)',
    [
      'Amazon Aurora Serverless v2 (MySQL/PostgreSQL compatible only)',
      'Amazon DynamoDB Global Tables with PartiQL queries',
      'Amazon Athena querying SQL `.bak` files directly inside S3 Glacier',
    ],
    '**Amazon RDS Custom** (available for **Oracle and Microsoft SQL Server**) automates provisioning, backups, and Multi-AZ HA while granting **privileged underlying OS (`SSM`) and DBA `sysadmin` access** for legacy agents/features unsupported on standard RDS (with `Automation Mode` pause windows during custom tweaks!).',
    [
      'Aurora supports MySQL and PostgreSQL engines, not proprietary Microsoft SQL Server Agent/Linked Server features.',
      'DynamoDB is a key-value/document NoSQL store incompatible with legacy SQL Server T-SQL features.',
      'Athena cannot mount or execute transactions against proprietary `.bak` database backups.',
    ]),

  mk(2, 'SAA2.4', 'SAA3', 'moderate',
    'An **Amazon Aurora** cluster runs `1` Writer and `6` Aurora Replicas (`3` giant `r6g.8xlarge` instances dedicated to internal executive BI dashboards, and `3` `r6g.2xlarge` instances serving mobile customer `GET` APIs). Using the single built-in **Reader Endpoint** mixes heavy BI scans onto mobile API replicas! How do you isolate traffic cleanly inside Aurora?',
    'Create two Aurora Custom Endpoints separating BI replicas from mobile API replicas',
    [
      'Hardcode individual EC2 private IP addresses of each replica inside the mobile app',
      'Split into two separate unrelated Aurora clusters synced via nightly CSV files',
      'Point both BI and mobile apps at the single Aurora Cluster Writer endpoint',
    ],
    'Aurora **Custom Endpoints** (up to 5 per cluster) let you group specific subsets of Aurora Replicas (`by size or workload role`) behind dedicated DNS endpoints so heavy BI queries never starve latency-sensitive customer API reads!',
    [
      'hardcoding replica IPs breaks whenever Aurora auto-scales, patches, or promotes a replica.',
      'splitting into two clusters doubles storage cost and introduces 24-hour data staleness.',
      'sending all reads to the single Writer overloads the primary instance and wastes all 6 replicas.',
    ]),

  mk(2, 'SAA2.4', 'SAA3', 'foundational',
    'A company migrating a `4 TB` on-premises **Oracle** database to **Amazon Aurora PostgreSQL** needs **near-zero cutover downtime**—keeping the on-premises Oracle DB live and serving users during migration while continuously replicating ongoing changes (`CDC`) until final weekend cutover! Which two AWS tools pair together?',
    'AWS Schema Conversion Tool (`SCT`) plus AWS DMS Continuous Replication (`CDC`)',
    [
      'Shut down Oracle for 48 hours and ship a Snowball Edge device via courier',
      'Restore an Oracle `.dmp` backup directly onto an Aurora PostgreSQL writer',
      'AWS DataSync copying raw `/var/lib/oracle` binary datafiles into PostgreSQL',
    ],
    'For **heterogeneous** engine migrations (`Oracle -> PostgreSQL`), **AWS SCT** converts schemas, views, and stored procedures first, and **AWS DMS** performs full initial load + ongoing **Change Data Capture (`CDC`)** while the source Oracle DB remains online!',
    [
      'shutting down production for 48 hours violates the near-zero downtime requirement.',
      'proprietary Oracle `.dmp` backups cannot be restored directly into a PostgreSQL engine.',
      'copying raw binary Oracle datafiles via DataSync cannot be mounted by PostgreSQL.',
    ]),

  mk(2, 'SAA2.4', 'SAA3', 'moderate',
    'An event-sourcing architecture must trigger an AWS Lambda function **within 1 second whenever any item in an Amazon DynamoDB table is inserted, updated, or deleted**, passing **both the before-image (`OldImage`) and after-image (`NewImage`)** in exact per-item sequence without polling! Which feature enables this?',
    'Amazon DynamoDB Streams (`NEW_AND_OLD_IMAGES`) triggering AWS Lambda',
    [
      'CloudTrail management events filtering `CreateTable` API calls',
      'Scheduled EventBridge rules running full DynamoDB `Scan` every 60 seconds',
      'S3 Event Notifications attached onto the DynamoDB partition key',
    ],
    '**DynamoDB Streams** captures a time-ordered, deduplicated sequence of item-level modifications (`KEYS_ONLY`, `NEW_IMAGE`, `OLD_IMAGE`, or **`NEW_AND_OLD_IMAGES`**) retained for `24 hours` and invokes AWS Lambda near-instantly.',
    [
      'CloudTrail management events log control-plane `CreateTable`/`UpdateTable` calls, not item-level `OldImage`/`NewImage` diffs.',
      '60-second full-table `Scan` jobs miss intermediate changes, lack `OldImage` values, and burn huge RCUs.',
      'S3 Event Notifications apply exclusively to Amazon S3 buckets.',
    ]),

  mk(2, 'SAA2.4', 'SAA3', 'moderate',
    'A MongoDB-compatible JSON document application (`using MongoDB 5.0 drivers, indexes, and aggregation pipelines`) currently runs self-managed on EC2 in one AZ and needs a **fully managed AWS Multi-AZ service** with **6-way storage durability across 3 AZs** and up to 15 low-latency read replicas without rewriting MongoDB queries. Which AWS database fits?',
    'Amazon DocumentDB (with MongoDB compatibility)',
    [
      'Amazon Neptune (managed property-graph and RDF SPARQL database)',
      'Amazon Timestream (managed IoT time-series telemetry database)',
      'Amazon Quantum Ledger Database / cryptographic immutable journal',
    ],
    '**Amazon DocumentDB** emulates MongoDB wire protocol and query APIs on top of an Aurora-like decoupled architecture (6 storage copies across 3 AZs, automatic failover in `< 30s`, up to 15 read replicas).',
    [
      'Amazon Neptune is purpose-built for Gremlin/openCypher/SPARQL graph traversals, not MongoDB JSON collections.',
      'Amazon Timestream targets append-only time-series sensor metrics rather than general MongoDB document apps.',
      'ledger databases target cryptographic hash-chained journals rather than MongoDB driver workloads.',
    ]),

  // =========================================================================
  // SAA2.5 Disaster Recovery Tiers & AWS Backup / Composite SLAs (15)
  // =========================================================================
  mk(2, 'SAA2.5', 'SAA4', 'foundational',
    'An internal HR archive application can tolerate up to **`6 hours` of data loss (`RPO = 6h`)** and up to **`8 hours` of recovery time (`RTO = 8h`)** during a full regional disaster, and leadership mandates the **absolute lowest ongoing monthly DR cost**. Which AWS Disaster Recovery strategy fits best?',
    'Backup and Restore (cross-Region AWS Backup snapshots + IaC deployed on DR)',
    [
      'Multi-Site Active/Active across two Regions with DynamoDB Global Tables',
      'Warm Standby running scaled-down EC2 and RDS Multi-AZ instances 24/7 in DR',
      'Pilot Light keeping a live Aurora Global Database cluster running 24/7 in DR',
    ],
    'When `RPO` and `RTO` are measured in **hours** (`6h / 8h`), **Backup & Restore** meets both SLAs at the lowest possible cost—paying strictly for cross-Region snapshot/S3 storage until an actual regional disaster triggers IaC deployment.',
    [
      'Multi-Site Active/Active delivers near-zero RTO/RPO at `4–10x` the monthly cost needed for an 8-hour SLA.',
      'Warm Standby bills 24/7 for live compute and database instances unnecessarily.',
      'Pilot Light still incurs 24/7 secondary database storage/instance charges unneeded for a 6-hour RPO.',
    ],
    () => 6 >= 1 && 8 >= 4),

  mk(2, 'SAA2.5', 'SAA4', 'moderate',
    'A payment-settlement platform mandates **`RPO <= 5 seconds`** and **`RTO <= 4 minutes`** across `us-east-1` and `us-west-2`, while keeping secondary-Region compute costs **lower than full 100% duplicate production capacity**. Booting cold EC2 AMIs from scratch takes `9 minutes` (`violating the 4-minute RTO!`). Which DR tier hits `<= 4 min RTO` cleanly?',
    'Warm Standby (live cross-Region DB replica + scaled-down always-on app stack in `us-west-2`)',
    [
      'Backup and Restore redeploying VPCs, ALBs, and RDS from snapshots (`RTO = hours`)',
      'Pilot Light with EC2 Auto Scaling at `0` requiring a 9-minute cold boot (`violates 4-min RTO`)',
      'Single-Region Multi-AZ without any resources in `us-west-2`',
    ],
    'Because cold-booting stopped compute takes `9 minutes > 4 minutes`, **Pilot Light misses the 4-minute RTO**! **Warm Standby** keeps a minimal functional copy of web/app/DB **running 24/7** in `us-west-2` so Route 53 fails over in `< 1–2 minutes` while Auto Scaling adds full capacity.',
    [
      'Backup & Restore takes hours to restore databases and launch infrastructure.',
      'a 9-minute AMI cold-boot under Pilot Light exceeds the strict 4-minute RTO ceiling.',
      'single-Region Multi-AZ provides zero protection if all of `us-east-1` experiences a regional event.',
    ],
    () => 9 > 4 && 2 <= 4),

  mk(2, 'SAA2.5', 'SAA4', 'moderate',
    'A tier-0 global healthcare emergency hotline requires **near-zero downtime (`RTO ~ 0 seconds`)** and **near-zero data loss (`RPO < 1 second`)** if any entire AWS Region goes offline. Cost is secondary to uninterrupted patient safety. Which architecture satisfies this?',
    'Multi-Site Active/Active across Regions using Route 53 + DynamoDB Global Tables',
    [
      'Warm Standby keeping one Region passive behind Route 53 Failover (`1–5 min RTO`)',
      'Pilot Light keeping secondary EC2 servers stopped until manual promotion',
      'AWS Backup Vault Lock replicating hourly EBS snapshots across Regions',
    ],
    '**Multi-Site Active/Active** serves live traffic concurrently from multiple full-capacity Regions with bidirectional active-active data replication (**DynamoDB Global Tables**), achieving near-instantaneous regional failover.',
    [
      'Warm Standby requires DNS health-check failover plus horizontal scale-out (`minutes RTO`, not near-zero).',
      'Pilot Light takes 10–30 minutes to boot compute capacity.',
      'hourly snapshot backups yield `1-hour RPO` and multi-hour `RTO`.',
    ]),

  mk(2, 'SAA2.5', 'SAA4', 'moderate',
    'A company operates 120 heterogeneous physical and VMware Linux/Windows servers on-premises (and on EC2 in `us-east-1`) and wants **continuous block-level replication** into a low-cost staging subnet in `us-west-2` (`using tiny staging disks/replication servers`) achieving **`RPO` in seconds and `RTO` in minutes**, plus one-click **non-disruptive DR drills**. Which purpose-built AWS service does this?',
    'AWS Elastic Disaster Recovery (`AWS DRS`)',
    [
      'AWS Application Migration Service (`MGN`) used permanently without cutover for 5 years',
      'AWS Snowmobile 45-foot shipping container parked at the data center',
      'Manual weekly `rsync` cron scripts copying `/etc` into S3 Glacier',
    ],
    '**AWS Elastic Disaster Recovery (`AWS DRS`)** continuously replicates OS + app + data blocks into a lightweight **staging area subnet** (`no duplicate production EC2 fees until drill/failover!`), delivering **seconds RPO, minutes RTO**, point-in-time recovery, and automated failback.',
    [
      '`AWS MGN` targets **one-time lift-and-shift cloud migration** cutovers, whereas **`AWS DRS`** is purpose-built for ongoing disaster recovery + failback!',
      'Snowmobile moves exabytes offline over weeks rather than providing seconds-RPO block replication.',
      'weekly `rsync` to Glacier has a 7-day RPO and cannot boot full OS images in minutes.',
    ]),

  mk(2, 'SAA2.5', 'SAA4', 'foundational',
    'An enterprise runs **EBS, RDS, Aurora, DynamoDB, EFS, FSx, and S3** across 30 AWS Organizations accounts and wants **one centralized backup policy** automating daily backups, lifecycle tiering to cold storage, **automated cross-Region + cross-account isolated backup copies**, and **WORM ransomware immutability (`Vault Lock`)**. Which service unifies all of these?',
    'AWS Backup with Organizations Backup Policies and **AWS Backup Vault Lock** (Compliance mode)',
    [
      'Separate custom Python boto3 Lambda scripts written per service in all 30 accounts',
      'Amazon Data Lifecycle Manager (`DLM`), which covers EBS/AMIs only (not RDS, DynamoDB, EFS, or S3)',
      'Enabling S3 Versioning alone without backing up EBS, RDS, or DynamoDB',
    ],
    '**AWS Backup** centrally governs automated backup schedules, cross-Region and cross-account air-gapped vault copies, and **Backup Vault Lock** (`WORM` immutability blocking ransomware deletion even by root in Compliance mode!) across EC2, EBS, RDS, Aurora, DynamoDB, EFS, FSx, Storage Gateway, and S3.',
    [
      'maintaining 30 custom per-service backup scripts is error-prone and lacks immutable Vault Lock guarantees.',
      'Amazon Data Lifecycle Manager (`DLM`) manages EBS snapshots and EBS-backed AMIs only, missing RDS, DynamoDB, EFS, FSx, and S3.',
      'S3 Versioning protects S3 buckets only and does nothing for databases or block/file volumes.',
    ]),

  mk(2, 'SAA2.5', 'SAA4', 'challenging',
    'Calculate the **composite availability SLA** of two architectures:\n• **Architecture S (Serial, Single-AZ)**: One web server (`99.0%`) synchronously calls one app server (`99.0%`) in a single AZ with no redundancy.\n• **Architecture P (Parallel Multi-AZ)**: Two independent AZ stacks (`each stack = 99.0%` availability) run in active-active parallel behind a `99.99%` ALB (ignoring ALB `0.01%` for stack comparison, compare `0.99 * 0.99` vs `1 - (1 - 0.99)^2`):',
    'Serial SLA drops to `98.01%`, whereas two parallel `99.0%` AZ stacks hit `99.99%`',
    [
      'Serial SLA stays `99.00%`, whereas two parallel `99.0%` stacks average `99.00%`',
      'Serial SLA rises to `99.99%`, whereas parallel stacks drop to `98.01%`',
      'Both Serial and Parallel architectures achieve `198.0%` combined availability',
    ],
    'Components chained **in series** multiply availabilities (`0.99 * 0.99 = 0.9801 = 98.01%` -> nearly `14.3 hours` downtime/month!), whereas independent redundant components **in parallel** multiply *failure* probabilities: `1 - (1 - 0.99) * (1 - 0.99) = 1 - 0.0001 = 0.9999 = 99.99%` (`~4.3 minutes`/month)!',
    [
      'dependent serial components degrade below 99%, while parallel redundancy raises availability far above 99%.',
      'this swaps the serial (`A1 * A2`) and parallel (`1 - (1-A1)*(1-A2)`) reliability formulas.',
      'probabilities lie strictly in `[0%, 100%]` and can never sum to `198%`.',
    ],
    () => Math.abs(0.99 * 0.99 - 0.9801) < 1e-9 && Math.abs((1 - (1 - 0.99) ** 2) - 0.9999) < 1e-9),

  mk(2, 'SAA2.5', 'SAA4', 'moderate',
    'Before signing a customer SLA promising **`99.95%` monthly uptime** (`over a standard 30-day = 43,200-minute month`), the architect calculates the **maximum total unplanned downtime minutes allowed per month**. What is that exact budget?',
    '`21.6 minutes` per 30-day month (`43,200 * (1 - 0.9995) = 21.6 min`)',
    [
      '`216.0 minutes` (`3.6 hours`, which corresponds to `99.5%` uptime)',
      '`4.32 minutes` per month (`which corresponds to 99.99% four-nines uptime`)',
      '`0.50 minutes` (`30 seconds`, confusing `0.05%` directly with minutes)',
    ],
    'In a `30-day` month (`30 * 24 * 60 = 43,200 minutes`), `99.95%` availability permits `0.05%` (`0.0005`) downtime: `43,200 * 0.0005 = 21.6 minutes`—proving why manual `45-minute` failover runbooks CANNOT meet a `99.95%` SLA!',
    [
      '`216 minutes` is `0.5%` downtime (`99.5%` SLA), 10x looser than `99.95%`.',
      '`4.32 minutes` (`~52.6 min/year`) is `99.99%` four-nines availability.',
      '`0.05%` is a percentage fraction (`0.0005`) that must multiply `43,200` minutes.',
    ],
    () => Math.abs(43200 * (1 - 0.9995) - 21.6) < 1e-9),

  mk(2, 'SAA2.5', 'SAA4', 'moderate',
    'A media platform stores `300 TB` of master assets in `s3://media-us-east-1` and requires **automatic asynchronous replication of every new object, tag, and KMS-encrypted (`CMK`) object** to `s3://media-us-west-2` with a guaranteed **15-minute replication SLA (`99.99%` of objects within 15 min)** plus CloudWatch replication-lag metrics! What must be configured?',
    'S3 Cross-Region Replication (`CRR`) with Versioning + S3 Replication Time Control (`RTC`)',
    [
      'Standard S3 CRR alone without S3 RTC (best-effort async with no contractual 15-minute SLA)',
      'S3 Cross-Region Replication with S3 Versioning disabled on the destination bucket',
      'S3 Transfer Acceleration enabled without configuring a replication rule',
    ],
    'Standard S3 CRR is best-effort; turning on **S3 Replication Time Control (`S3 RTC`)** adds a contractual SLA replicating `99.99%` of new objects within **15 minutes** plus real-time `OperationsPending` / `ReplicationLatency` CloudWatch metrics (and both source & destination buckets MUST have **S3 Versioning** enabled!).',
    [
      'standard CRR lacks a backed 15-minute SLA or RTC replication-latency metrics.',
      'both S3 CRR and SRR strictly require S3 Versioning enabled on *both* source and destination buckets.',
      'Transfer Acceleration speeds client-to-S3 edge uploads rather than replicating between two S3 buckets.',
    ],
    () => 15 <= 15),

  mk(2, 'SAA2.5', 'SAA4', 'moderate',
    'After enabling **S3 Cross-Region Replication (`CRR`)** today on an existing bucket already holding `80 million` historical objects (`120 TB`), an engineer notices that **new** uploads replicate to `us-west-2`, but the **`80 million` pre-existing objects did NOT replicate**! What native S3 feature replicates existing historical objects in bulk?',
    'Run an **S3 Batch Replication** (`S3 Batch Operations`) job for existing objects',
    [
      'Toggle S3 Versioning off and back on so old objects look newly uploaded',
      'Download all 120 TB to an EC2 instance and re-upload over public internet',
      'Enable S3 Requester Pays on the destination bucket in `us-west-2`',
    ],
    'Live S3 CRR/SRR rules replicate **newly uploaded/modified objects going forward only**; **S3 Batch Replication** (using an auto-generated manifest in S3 Batch Operations) replicates pre-existing historical objects or previously failed objects cleanly at scale.',
    [
      'suspending S3 Versioning stops CRR completely rather than triggering historical sync.',
      'downloading and re-uploading `120 TB` through EC2 wastes huge bandwidth, time, and compute.',
      'Requester Pays alters billing and never triggers historical object replication.',
    ]),

  mk(2, 'SAA2.5', 'SAA4', 'challenging',
    'A microservices team wants **automated chaos-engineering / fault-injection experiments** in staging (controlled AZ power-cut simulations, RDS Multi-AZ failover triggers, EC2 CPU/network latency injection, and Spot interruption signals) wired to **CloudWatch Stop Conditions** that abort immediately if real SLO alarms trip! Which AWS service provides this safely?',
    'AWS Fault Injection Service (`AWS FIS`) with CloudWatch Alarm stop conditions',
    [
      'Randomly deleting production VPC route tables by hand during business hours',
      'AWS Trusted Advisor Resilience check summary reports',
      'AWS Compute Optimizer EC2 CPU rightsizing recommendations',
    ],
    '**AWS Fault Injection Service (`AWS FIS`)** runs controlled, repeatable chaos experiments across EC2, ECS, EKS, RDS, Aurora, and VPC AZs (`AZ Availability: Power Interruption`) with mandatory IAM guardrails and **CloudWatch Alarm Stop Conditions** for automatic rollback!',
    [
      'uncontrolled manual deletion in production lacks blast-radius limits or automated stop/rollback safeguards.',
      'Trusted Advisor inspects static settings rather than injecting live latency/failover faults.',
      'Compute Optimizer analyzes historical utilization for sizing rather than running chaos drills.',
    ]),

  mk(2, 'SAA2.5', 'SAA4', 'moderate',
    'A company builds a multi-Region Active-Passive web application (`us-east-1` Primary, `us-west-2` Warm Standby) and wants a **highly available, data-plane-backed regional switch (`99.999%` SLA)** rather than relying on Route 53 **control-plane** API edits (`ChangeResourceRecordSets`) during a major regional control-plane event! Which Route 53 feature is specifically engineered for reliable failover switching?',
    'Route 53 Application Recovery Controller (`ARC`) Routing Control across 5 data-plane clusters',
    [
      'Updating Route 53 hosted-zone `SOA` records manually through the web console during an outage',
      'Filing an emergency domain-registrar NS transfer ticket during failover',
      'Lowering DNS TTL to 0 seconds and editing `CNAME` records via Terraform control-plane APIs',
    ],
    'AWS Well-Architected warns **"never rely on control-plane APIs during recovery"**—Route 53 **ARC Routing Control** runs on 5 redundant global **data-plane** clusters (`99.999%` SLA) with safety rules (`e.g., prevent turning OFF both Regions simultaneously!`) to flip health checks reliably during crises.',
    [
      'control-plane console/API updates carry lower availability SLAs than Route 53 data-plane ARC clusters.',
      'registrar NS transfers propagate over 24–48 hours, making minute-level DR impossible.',
      'Terraform `ChangeResourceRecordSets` still calls the single centralized Route 53 control plane.',
    ]),

  mk(2, 'SAA2.5', 'SAA4', 'foundational',
    'A stateful legacy ERP runs on a **single EC2 instance** (`cannot be horizontally scaled or clustered`) backed by an EBS `gp3` volume in `us-east-1a`. If the underlying physical EC2 host hardware fails (without a full AZ outage), how can AWS automatically restart that **exact same instance ID, private IP, Elastic IP, and EBS volume** on healthy hardware?',
    'CloudWatch Alarm on `StatusCheckFailed_System` triggering EC2 Auto-Recovery',
    [
      'Create an Alarm on `StatusCheckFailed_Instance` calling `TerminateInstances`',
      'Store all ERP database files on EC2 ephemeral Instance Store NVMe',
      'Enable ALB Sticky Sessions in front of the single instance',
    ],
    'Triggering the **EC2 Recover action** on `StatusCheckFailed_System` migrates the EBS-backed instance onto a healthy physical host in the same AZ while **preserving its Instance ID, Private IP, Elastic IP, ENI MAC, and all attached EBS data** (note: this protects against *host* failure, not full *AZ* failure!).',
    [
      'terminating a singleton stateful server destroys the instance and changes IPs unless rebuilt.',
      'Instance Store volumes are physically tied to the dead host and **prevent** EC2 Auto-Recovery!',
      'sticky sessions do nothing when the sole backend host experiences hardware failure.',
    ]),

  mk(2, 'SAA2.5', 'SAA4', 'moderate',
    'A team wants a continuous automated **resilience assessment** of its CloudFormation/EKS workloads that flags single points of failure, estimates whether the current architecture will **actually meet its declared `RTO = 15m` and `RPO = 5m` policy** under AZ/region/hardware disruptions, and recommends operational alarms + SOPs! Which service performs this?',
    'AWS Resilience Hub with continuous RTO/RPO posture validation',
    [
      'AWS Pricing Calculator monthly infrastructure estimate export',
      'Amazon Macie S3 personally identifiable information scanner',
      'AWS Certificate Manager public domain ownership validation',
    ],
    '**AWS Resilience Hub** lets you define target **RTO and RPO** resiliency policies, analyzes your deployed AWS application resources (`CloudFormation, Terraform, EKS, AppRegistry`), uncovers single-AZ/backup gaps before outages occur, and generates recovery SOPs + FIS tests.',
    [
      'Pricing Calculator estimates dollar costs without evaluating RTO/RPO fault-tolerance gaps.',
      'Macie scans S3 objects for PII rather than assessing application RTO/RPO resilience.',
      'ACM validates TLS certificates rather than modeling recovery time objectives.',
    ]),

  mk(2, 'SAA2.5', 'SAA4', 'moderate',
    'An enterprise stores critical **Amazon EFS** shared Linux application files in `us-east-1` (`Standard Multi-AZ storage class`) and must satisfy a **cross-Region DR requirement (`RPO ~ 15 minutes`)** into `us-west-2` with zero custom EC2 `rsync` servers to manage. Which native EFS capability meets this?',
    'Enable Amazon EFS Replication to `us-west-2` and promote the replica on regional failover',
    [
      'Switch the `us-east-1` file system to `EFS One Zone` with backups disabled',
      'Attach the `us-east-1` EFS mount target directly over the public internet from `us-west-2`',
      'Convert EFS into ephemeral EC2 Instance Store volumes every midnight',
    ],
    '**Amazon EFS Replication** natively replicates file-system changes asynchronously across Regions (or within a Region) designed to achieve an **`RPO` of minutes (`~15 min`)** with zero EC2 sync infrastructure—and deleting/failing over promotes the `us-west-2` EFS file system to full read/write.',
    [
      '`EFS One Zone` *reduces* resilience to a single AZ inside `us-east-1` and provides zero regional DR.',
      'cross-Region NFS mounting over high RTT degrades app latency and still fails if `us-east-1` goes dark!',
      'ephemeral Instance Store cannot serve shared Multi-AZ NFS mounts.',
    ]),

  mk(2, 'SAA2.5', 'SAA4', 'challenging',
    'To defend against **ransomware where an attacker compromises production AWS admin credentials** and tries to wipe both live databases AND all backup snapshots inside the production account, what **air-gapped AWS Backup architecture** follows AWS Well-Architected best practices?',
    'Cross-account AWS Backup copy into an isolated Recovery Account with Backup Vault Lock (Compliance) + SCPs',
    [
      'Store all backups solely in the Default Backup Vault inside the same production account with no Vault Lock',
      'Keep manual RDS snapshots inside the production account tagged `DoNotDelete = true`',
      'Export backups onto unencrypted public S3 buckets in a developer sandbox account',
    ],
    'Copying backups automatically into a **separate hardened AWS Account (`Cross-Account Backup`)** inside a vault locked with **AWS Backup Vault Lock in Compliance Mode** (after the cooling-off grace window locks!) guarantees that **even compromised production `AdministratorAccess` or root credentials cannot delete or encrypt the immutable recovery copies**!',
    [
      'unlocked backups inside the compromised production account can be deleted in seconds by stolen admin keys.',
      'resource tags are informational unless backed by cross-account isolation and immutable Vault Lock.',
      'public unencrypted sandbox buckets leak sensitive production data and lack WORM immutability.',
    ]),
];

module.exports = { SAA_ITEMS_D2 };
