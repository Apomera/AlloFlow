#!/usr/bin/env node
'use strict';

// AWS SAA-C03 — Domain 4: Design Cost-Optimized Architectures
// (20% = 60 items: SAA4.1=12, SAA4.2=12, SAA4.3=12, SAA4.4=12, SAA4.5=12).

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

const SAA_ITEMS_D4 = [
  // =========================================================================
  // SAA4.1 Storage Lifecycle Optimization: S3 Tiers & EBS Archive (12)
  // =========================================================================
  mk(4, 'SAA4.1', 'SAA6', 'foundational',
    'A collaborative design SaaS stores `350 TB` of customer project files (`average object size = 8 MB`) in Amazon S3. Access patterns are **completely unpredictable**—some projects go untouched for months and then suddenly experience thousands of downloads over two days—and finance refuses to pay **per-GB retrieval fees**! Which S3 storage class optimizes cost automatically?',
    'Amazon S3 Intelligent-Tiering (auto-tiers across access tiers with `$0` retrieval fees)',
    [
      'Amazon S3 Standard-IA (`charges $0.01/GB retrieval fees whenever dormant projects spike!`)',
      'Amazon S3 One Zone-IA (`single-AZ risk AND charges per-GB retrieval fees`)',
      'Amazon S3 Glacier Flexible Retrieval (`3–5 hour async restore breaks live SaaS opens`)',
    ],
    '**S3 Intelligent-Tiering** charges a tiny monthly per-object monitoring fee (`for objects >= 128 KB`) to move objects automatically between Frequent (`0d`), Infrequent (`30d`, `-40%`), and Archive Instant (`90d`, `-68%` vs Standard-IA!) with **zero retrieval fees and zero minimum storage duration penalty**!',
    [
      'Standard-IA penalizes unpredictable download bursts with per-GB retrieval fees and a 30-day minimum duration.',
      'One Zone-IA sacrifices Multi-AZ resilience (irreplaceable customer projects!) and still charges retrieval fees.',
      'asynchronous multi-hour restores break interactive customer project opens.',
    ],
    () => 8 * 1024 >= 128),

  mk(4, 'SAA4.1', 'SAA6', 'foundational',
    'An image-sharing site keeps original master photos safely in **S3 Standard (`Multi-AZ`)** and generates `80 TB` of resized **thumbnails** (`rarely viewed after 30 days`, must load in **milliseconds** when clicked, and **easily regenerated from master photos by a Lambda script if lost**). Which storage class gives the lowest cost for those 30+ day thumbnails?',
    'Transition thumbnails after 30 days to Amazon S3 One Zone-IA (`20%` cheaper, ms access)',
    [
      'Keep all 80 TB of old thumbnails in S3 Standard forever at full price',
      'Transition thumbnails to S3 Glacier Deep Archive (`12-hour restore breaks live web img tags!`)',
      'Copy thumbnails onto Provisioned IOPS EBS `io2` disks',
    ],
    'Because the thumbnails are **recreatable from durable S3 Standard masters**, Infrequent (`> 30 days`), and need **millisecond** HTTP delivery, **S3 One Zone-IA** (`stored in 1 AZ at 20% lower cost than Standard-IA`) is the textbook SAA-C03 choice!',
    [
      'S3 Standard costs nearly `2.3x` more per GB-month than S3 One Zone-IA (`$0.023` vs `$0.01/GB`).',
      'Glacier Deep Archive cannot serve synchronous millisecond browser `<img>` requests without a 12-hour restore.',
      'EBS `io2` costs `10x+` more than S3 One Zone-IA and cannot serve web objects directly.',
    ],
    () => 0.01 < 0.0125 && Math.abs((0.0125 - 0.01) / 0.0125 - 0.2) < 1e-9),

  mk(4, 'SAA4.1', 'SAA6', 'moderate',
    'Compare monthly S3 cost for **`50,000 GB` (`50 TB`)** of pathology slide images accessed **strictly once per quarter** (`only 2% = 1,000 GB read per month`), requiring **millisecond synchronous access** when doctors click:\n• **S3 Standard-IA**: `$0.0125/GB-mo` storage + `$0.01/GB` retrieval\n• **S3 Glacier Instant Retrieval**: `$0.004/GB-mo` storage + `$0.03/GB` retrieval\nWhich class wins, and what is the exact monthly savings?',
    'S3 Glacier Instant Retrieval wins (`$230/mo` vs `$635/mo`), saving `$405/month`',
    [
      'S3 Standard-IA wins (`$635/mo` vs `$1,500/mo`) because Glacier retrieval is $0.03/GB',
      'S3 Standard (`$1,150/mo` at $0.023/GB) is cheaper than both archival classes',
      'Both classes cost identically `$500/month` at 2% monthly retrieval',
    ],
    'Compute TCO: **Standard-IA** `= (50,000 * $0.0125) + (1,000 * $0.01) = $625 + $10 = $635/mo`; **Glacier Instant Retrieval** `= (50,000 * $0.004) + (1,000 * $0.03) = $200 + $30 = $230/mo`! Saving **`$635 - $230 = $405/month`** while keeping millisecond medical image access!',
    [
      'even at `$0.03/GB` retrieval, reading `2%` (`1,000 GB`) adds only `$30`, dwarfed by the `$425/mo` storage savings!',
      'S3 Standard costs `50,000 * $0.023 = $1,150/mo`, five times costlier than Glacier Instant Retrieval.',
      '`$635` vs `$230` differs by `$405/month`.',
    ],
    () => {
      const ia = 50000 * 0.0125 + 1000 * 0.01;
      const gir = 50000 * 0.004 + 1000 * 0.03;
      return ia === 635 && gir === 230 && (ia - gir) === 405;
    }),

  mk(4, 'SAA4.1', 'SAA6', 'moderate',
    'CI/CD build runners upload `10 TB/day` of intermediate `.tar` artifacts to S3 and **always delete them after `7 days`**. A junior engineer adds a Day-0 Lifecycle transition into **S3 Glacier Flexible Retrieval (`90-day minimum storage duration`)** hoping to save money—and the monthly S3 bill **jumps `3x` higher**! Why?',
    'Deleting a `90-day-minimum` Glacier object on Day 7 incurs an 83-day early-deletion charge',
    [
      'S3 Lifecycle rules copy objects 10 times across every Region when transitioning on Day 0',
      'Glacier Flexible Retrieval bills `$1.00 per GB` for storage vs `$0.023/GB` in Standard',
      'Deleting objects in S3 always incurs a `$10.00` per-DELETE API penalty',
    ],
    'Short-lived objects (`< 30 days`) belong in **S3 Standard** with a simple **7-day Expiration rule**! Putting 7-day files into a `90-day` minimum class (`Glacier Instant/Flexible = 90d`, `Deep Archive = 180d`, `IA = 30d`) bills you **90 full days of storage (`12.8x` longer than 7 days!)** on every deleted artifact!',
    [
      'Lifecycle rules transition within the same bucket without multi-Region 10x duplication.',
      'Glacier storage per GB-month is *cheaper* (`~$0.0036/GB`), yet paying `90/7 = 12.85x` duration + transition request fees makes short-lived files costlier!',
      'standard S3 `DELETE` and Lifecycle Expiration requests cost **`$0.00`**, aside from early-deletion pro-rata storage minimums.',
    ],
    () => (90 * 0.0036) > (7 * (0.023 / 30))),

  mk(4, 'SAA4.1', 'SAA6', 'foundational',
    'An S3 Storage Lens audit discovers **`42 TB` of invisible billed S3 bytes** inside an upload bucket whose visible `aws s3 ls` objects total only **`6 TB`**! Versioning is disabled. Mobile clients frequently lose cellular signal mid-way through `500 MB` **Multipart Uploads**. What zero-code S3 rule reclaims those `42 TB` and prevents future buildup?',
    'Add an S3 Lifecycle rule to Abort Incomplete Multipart Uploads (`7d`)',
    [
      'Enable S3 Versioning so incomplete upload parts compress automatically',
      'Move visible `6 TB` objects into S3 One Zone-IA',
      'Turn off S3 Block Public Access so browsers finish broken TCP sockets',
    ],
    'Unfinished **Multipart Upload** parts sit invisibly in S3 (excluded from standard `ListObjectsV2`!) and bill at standard per-GB storage rates forever until `CompleteMultipartUpload` or `AbortMultipartUpload` runs—an S3 Lifecycle **`AbortIncompleteMultipartUpload` (`e.g., 7 days`)** cleans them up automatically!',
    [
      'enabling Versioning does not clean up abandoned multipart upload parts (and without a noncurrent expiration rule,Versioning *retains* deleted versions!).',
      'tiering the `6 TB` of completed files leaves all `42 TB` of orphaned parts untouched.',
      'Block Public Access is unrelated to cellular client upload drops.',
    ],
    () => 42 > 6),

  mk(4, 'SAA4.1', 'SAA6', 'moderate',
    'A versioned S3 bucket (`S3 Versioning = ON`) stores `20 TB` of daily overwritten database exports, yet its monthly bill has ballooned to **`600 TB`** (`30x`!) because every overwrite creates a retained **noncurrent version** AND every delete leaves a **Delete Marker** + hidden noncurrent versions! What two S3 Lifecycle actions cap historical bloat cleanly at `30 days`?',
    '**Permanently delete noncurrent versions** after `30 days` (`optionally keeping N newest`) AND **Delete expired object delete markers**',
    [
      'Suspend S3 Versioning (`leaves all 580 TB of existing noncurrent versions billing forever!`)',
      'Configure Current Version Expiration at 30 days (`deletes live production exports while keeping noncurrent versions!`)',
      'Enable S3 Object Lock Compliance Mode for 10 years on every noncurrent version',
    ],
    'In a versioned bucket, **Current Version Expiration** only inserts a Delete Marker while keeping old versions! You must configure **`NoncurrentVersionExpiration`** (`e.g., 30 days`) to purge old overwritten versions AND **`ExpiredObjectDeleteMarker = true`** to clean up orphaned zero-byte delete markers!',
    [
      'suspending Versioning stops *new* version IDs, **never** deleting the `580 TB` of historical versions already stored!',
      'expiring *current* versions hides live files under delete markers while continuing to pay for noncurrent versions!',
      '10-year Compliance Lock *forbids* deleting any of the `600 TB` bloat.',
    ],
    () => 600 - 20 === 580),

  mk(4, 'SAA4.1', 'SAA6', 'moderate',
    'An organization operates **Amazon EFS** storing `120 TB` of shared Linux project directories where **`85%` of files (`102 TB`) have not been read or written in over 30 days**, yet engineers still expect transparent POSIX filesystem paths if someone opens an old file! What native EFS feature cuts storage cost by up to **`92%`** automatically?',
    'Enable EFS Lifecycle Management tiering untouched files to EFS IA and Archive',
    [
      'Migrate Linux POSIX mounts onto unmounted S3 Glacier Deep Archive tapes',
      'Delete untouched files older than 30 days via a root `find -delete` cron job',
      'Provision 120 TB of EBS `io2` volumes instead of EFS',
    ],
    '**EFS Lifecycle Management** transparently moves files untouched for `7–90 days` from EFS Standard (`~$0.30/GB-mo`) into **EFS Standard-IA (`~$0.016/GB-mo`)** and **EFS Archive (`~$0.008/GB-mo`, up to ~92–97% cheaper!)** while keeping every file visible inside the exact same mounted POSIX namespace!',
    [
      'Glacier Deep Archive breaks live transparent POSIX directory browsing and `open()` calls.',
      'deleting project files violates retention requirements.',
      '`120 TB` of `io2` costs tens of thousands per month and lacks Multi-AZ NFS sharing.',
    ],
    () => (102 * 0.30) > (102 * 0.016) * 10),

  mk(4, 'SAA4.1', 'SAA6', 'moderate',
    'Compliance mandates keeping **monthly full Amazon EBS Snapshots** for **`3 years` (`36 months`)**, rarely or never restoring them unless an audit occurs (`a 24–72 hour snapshot restore window is acceptable`). Standard EBS Snapshot storage bills `$0.05/GB-mo`. What native EBS Snapshot tier cuts storage cost by **up to `75%` (`$0.0125/GB-mo`)**?',
    'Move snapshots kept `>= 90 days` into Amazon EBS Snapshots Archive (`up to 75%` cheaper, `24–72h` restore)',
    [
      'Enable EBS Fast Snapshot Restore (`FSR`) 24/7 on all 36 monthly snapshots (`massive hourly DSU charges!`)',
      'Keep all 36 snapshots as live unattached `gp3` EBS volumes (`$0.08/GB-mo`, costlier than snapshots!)',
      'Archive 10-day temporary dev snapshots into EBS Snapshots Archive (`penalized by 90-day minimum!`)',
    ],
    '**EBS Snapshots Archive** stores full point-in-time snapshots at **`$0.0125/GB-mo` (`75%` savings vs `$0.05/GB-mo`)** when retained **`>= 90 days`** and accessed rarely (`restoring from Archive back to Standard takes 24–72 hours`).',
    [
      'FSR is a *performance* accelerator costing hourly fees per AZ—opposite of archival cost savings!',
      'live `gp3` volumes (`$0.08/GB-mo`) cost `6.4x` more than EBS Snapshots Archive (`$0.0125/GB-mo`).',
      'EBS Snapshots Archive enforces a **90-day minimum billing duration**, so 10-day snapshots lose money.',
    ],
    () => Math.abs((0.05 - 0.0125) / 0.05 - 0.75) < 1e-9),

  mk(4, 'SAA4.1', 'SAA6', 'challenging',
    'A company has **`800 million` tiny IoT status JSON files (`40 KB` each = `32 TB` total)** in S3 Standard that will not be read for 2 years. Why does transitioning **`800 million` `40 KB` objects** directly to **S3 Intelligent-Tiering** or **S3 Glacier** fail or shock finance with massive `Lifecycle Transition` request charges—and what architecture fixes it?',
    'Objects `< 128 KB` skip Intelligent-Tiering & `800M` Glacier PUTs cost `$24k`; compact files before tiering',
    [
      'S3 Intelligent-Tiering tiers `1 KB` files into Archive Instant for free with zero object size threshold',
      'Glacier Deep Archive waives all per-1,000 Lifecycle transition request charges regardless of object count',
      'Compress each `40 KB` file individually into `20 KB` (`still 800 million transition requests!`)',
    ],
    'SAA-C03 cost trap with two parts. (1) S3 Intelligent-Tiering does not monitor or auto-tier objects smaller than `128 KB`, and since September 2024 S3 Lifecycle by default does not transition objects smaller than `128 KB` at all, so tiny files simply stay in S3 Standard. (2) If you override that size filter, Lifecycle transition requests are billed per 1,000 objects: `800,000,000 / 1,000 * $0.03 = $24,000` at the transition price used here (prices vary by Region and storage class). Compacting the files into `100 MB` Parquet or TAR objects (`320,000` objects) cuts the transition charge to about `$9.60` and makes the data eligible for tiering.',
    [
      'S3 Intelligent-Tiering explicitly skips tiering any object smaller than `128 KB`.',
      'Glacier and Deep Archive charge per-1,000 Lifecycle transition requests, making hundreds of millions of tiny objects prohibitively expensive to transition uncompacted.',
      'shrinking `40 KB -> 20 KB` keeps all `800,000,000` object transitions (`still $24,000`!).',
    ],
    () => (800000000 / 1000) * 0.03 === 24000 && (320000 / 1000) * 0.03 < 10),

  mk(4, 'SAA4.1', 'SAA6', 'foundational',
    'Across `150` AWS accounts and `2,400` S3 buckets, a FinOps lead wants **one built-in Organization-wide S3 analytics dashboard** (`with free default metrics!`) highlighting **cold untouched buckets, incomplete multipart upload byte percentages, noncurrent version bloat, and unencrypted buckets** without deploying custom bucket-listing Lambdas. Which native S3 feature provides this?',
    '**Amazon S3 Storage Lens** (Organization-wide multi-account dashboard)',
    [
      'S3 Server Access Logging (`per-bucket raw text access logs, no org-wide storage efficiency rollups`)',
      'AWS X-Ray trace maps',
      'Amazon Inspector ECR container vulnerability reports',
    ],
    '**Amazon S3 Storage Lens** aggregates daily storage-usage and activity metrics across **every account and Region in AWS Organizations** into an interactive S3 console dashboard (`free tier includes 28+ usage metrics with 14-day lookback`; Advanced tier adds `15 months` + prefix-level & CloudWatch publishing!).',
    [
      'Server Access Logging writes raw per-request logs rather than multi-account storage cost-optimization analytics.',
      'X-Ray traces distributed microservice calls rather than S3 storage efficiency.',
      'Inspector scans compute/containers for CVEs, not S3 bucket cost metrics.',
    ]),

  mk(4, 'SAA4.1', 'SAA6', 'moderate',
    'An open-source genomics institute hosts a **`2 PB` public research dataset** in Amazon S3 that universities around the world download heavily (`500 TB/month` egress = `$40,000+/mo`). The institute wants to cover **only the S3 storage bill** while having **each authenticated downloading university AWS account pay for its own data-transfer and `GET` request costs**! Which S3 feature implements this?',
    'Enable **Amazon S3 Requester Pays** on the bucket (callers authenticate with AWS IAM and pass `x-amz-request-payer: requester`)',
    [
      'Make the bucket anonymous public-read (`anonymous HTTP cannot bill requester accounts!`)',
      'Enable S3 Transfer Acceleration (`charges higher acceleration transfer rates to the bucket owner` unless Requester Pays is set)',
      'Move the 2 PB dataset into S3 Glacier Deep Archive (`universities cannot download directly`)',
    ],
    'With **S3 Requester Pays**, the **requester AWS account** pays all data-transfer and request fees while the **bucket owner** pays strictly for monthly GB storage (`note: anonymous unauthenticated access is automatically disabled because AWS must identify which AWS account to bill`!).',
    [
      'Requester Pays requires authenticated AWS requests so AWS Billing knows which account incurred the egress.',
      'Transfer Acceleration alone still bills the bucket owner unless paired with Requester Pays.',
      'Deep Archive blocks immediate academic downloads behind 12–48 hour restores.',
    ]),

  mk(4, 'SAA4.1', 'SAA6', 'moderate',
    'An archival team needs to restore **`100 TB`** of historical logs from **S3 Glacier Flexible Retrieval** over the weekend for a Monday morning machine-learning audit (`a 10-hour wait is completely fine`) and wants the **lowest possible Glacier retrieval fee**. Between **Expedited (`1–5 min`)**, **Standard (`3–5 hr`)**, and **Bulk (`5–12 hr`)** retrievals on Glacier Flexible Retrieval, which option costs the least (`$0.00/GB` data retrieval!)?',
    'Bulk retrieval (`5–12 hours`) — `$0.00/GB` data retrieval fee on S3 Glacier Flexible',
    [
      'Expedited retrieval (`1–5 minutes`, highest `$0.03/GB` cost = `$3,000+` unnecessary rush fee!)',
      'Standard retrieval (`3–5 hours`, `$0.01/GB` = `$1,000` data fee)',
      'Deleting the archive and regenerating 7-year historical logs from memory',
    ],
    'On **S3 Glacier Flexible Retrieval**, **Bulk retrievals (`5–12 hours`)** have **`$0.00 per GB`** data-retrieval charges (charging only per-1,000 `RestoreObject` requests + temporary Standard copy days), saving `$1,000` vs Standard and `$3,000` vs Expedited on `100 TB` whenever `5–12 hours` meets the SLA!',
    [
      'Expedited (`$0.03/GB`) wastes `$3,000` on `100,000 GB` when a weekend `5–12h` window is acceptable.',
      'Standard (`$0.01/GB`) costs `$1,000` in data fees avoidable via Bulk.',
      'historical production logs cannot be regenerated once deleted.',
    ],
    () => 100000 * 0.03 === 3000 && 100000 * 0.00 === 0),

  // =========================================================================
  // SAA4.2 Compute Purchasing & Rightsizing: SPs, RIs, Spot & Optimizer (12)
  // =========================================================================
  mk(4, 'SAA4.2', 'SAA6', 'foundational',
    'A FinOps architect reviews 4 distinct compute workloads:\n(1) `20` steady 24/7 production microservices migrating next quarter from EC2 `m6i` in `us-east-1` to **AWS Fargate** and **Lambda** in `eu-west-1`\n(2) Fault-tolerant containerized night genomics simulations that checkpoint to S3 every 2 minutes\n(3) An unpredictable 3-week marketing campaign microservice\n(4) Windows Server Datacenter **BYOL** licensed strictly per physical CPU socket\nMatch `(1)–(4)` to the optimal purchasing model:',
    '`(1)` **Compute Savings Plan**, `(2)` **EC2 Spot / Fargate Spot**, `(3)` **On-Demand**, `(4)` **EC2 Dedicated Hosts**',
    [
      '`(1)` EC2 Instance Savings Plan, `(2)` 3-Year All-Upfront RI, `(3)` Dedicated Host, `(4)` Spot Instances',
      '`(1)` Spot Instances, `(2)` Dedicated Hosts, `(3)` 3-Year Standard RI, `(4)` On-Demand',
      '`(1)` Zonal Standard RI, `(2)` On-Demand, `(3)` 1-Year Savings Plan, `(4)` Dedicated Instances',
    ],
    '(1) **Compute Savings Plans** follow workloads seamlessly across EC2 families, Regions, **Fargate, and Lambda**; (2) checkpointed batch thrives on **Spot (`up to 90% off`)**; (3) short 3-week spiky tests fit **On-Demand (`$0` lock-in)**; (4) socket/core **BYOL** requires **Dedicated Hosts** (`Dedicated Instances hide physical sockets`!).',
    [
      'EC2 Instance Savings Plans do not cover Fargate, Lambda, or cross-Region moves, and Spot cannot satisfy server-bound BYOL.',
      'Spot interrupts stateful 24/7 services, and buying a 3-year RI for a 3-week campaign wastes 35 months of commitment!',
      'Dedicated *Instances* do not expose underlying physical sockets/cores required for server-bound BYOL compliance.',
    ]),

  mk(4, 'SAA4.2', 'SAA6', 'moderate',
    'An Auto Scaling Group runs `40` stateless worker containers using **EC2 Spot Instances** to capture up to 90% savings. Initially, the Launch Template specified **only one single instance type (`c6i.2xlarge`) in one AZ** with `lowest-price`, causing frequent simultaneous Spot interruptions when that single pool tightened! What AWS-recommended Spot configuration maximizes **both stability AND deep savings**?',
    'ASG Mixed Instances across 10+ pools with `price-capacity-optimized` + Rebalancing',
    [
      'Pin to 1 older-generation Spot type in 1 AZ and poll `DescribeInstances` every hour',
      'Disable Spot completely and buy 3-Year All-Upfront RIs for 2-hour nightly batch jobs',
      'Use `lowest-price` across 1 pool without Capacity Rebalancing',
    ],
    '**`price-capacity-optimized`** analyzes real-time spare capacity depth *and* price across your diversified instance/AZ list to pick deep, low-interruption pools at near-lowest cost—and **ASG Capacity Rebalancing** proactively launches a replacement Spot instance on the early **`EC2 Instance Rebalance Recommendation`** signal *before* the 2-minute interruption clock even starts!',
    [
      'single-type single-AZ Spot concentration maximizes simultaneous fleet interruption risk.',
      'paying 24/7 3-year RI commitments for 2-hour/night (`8%` duty cycle!) batch jobs loses money vs Spot or On-Demand!',
      '`lowest-price` on 1 narrow pool frequently lands in shallow pools about to be reclaimed.',
    ],
    () => 2 / 24 < 0.10),

  mk(4, 'SAA4.2', 'SAA6', 'foundational',
    'Before signing a `$500,000` 3-year Compute Savings Plan, leadership notices half of its `300` EC2 instances run at **`< 8%` peak CPU and `< 15%` RAM**! Which free ML-powered AWS service analyzes `14–93 days` of CloudWatch metrics (plus memory via CloudWatch Agent) to recommend **exact rightsized EC2 types, EBS `gp3` settings, ECS Fargate sizes, and Lambda memory**?',
    'AWS Compute Optimizer ML rightsizing engine',
    [
      'AWS Artifact compliance PDF portal',
      'AWS Budgets static monthly email alerts',
      'Amazon Route 53 Traffic Flow visual policy editor',
    ],
    '**AWS Compute Optimizer** evaluates historical CPU, network, EBS I/O, and memory (`when CloudWatch Agent is installed!`) to flag over-provisioned (save cost) and under-provisioned (fix bottlenecks) resources—always **rightsize FIRST**, then purchase Savings Plans for the leaner baseline!',
    [
      'AWS Artifact provides audit PDFs rather than CloudWatch utilization rightsizing.',
      'AWS Budgets tracks dollar spend totals without recommending specific EC2/EBS size downgrades.',
      'Route 53 Traffic Flow manages DNS routing, not compute sizing.',
    ]),

  mk(4, 'SAA4.2', 'SAA6', 'moderate',
    'A regulated disaster-recovery agreement requires **guaranteed physical EC2 launch capacity** reserved inside **`us-west-2a` for `25` `r6i.4xlarge` instances** during regional crises—even if we keep `0` instances running today! Does a **Compute Savings Plan** or **Regional RI** reserve zonal capacity, and what AWS feature guarantees that `25`-instance slot?',
    'Savings Plans are billing-only; create a zonal On-Demand Capacity Reservation (`ODCR`)',
    [
      'Compute Savings Plans automatically lock physical hypervisor capacity in every AZ worldwide',
      'EC2 Spot Fleet guarantees 100% un-interruptible capacity during regional shortages',
      'Creating a Launch Template reserves physical hardware at `$0` until launched',
    ],
    'Crucial SAA-C03 distinction: **Savings Plans** (`Compute` & `EC2 Instance`) and **Regional RIs** provide **price discounts only**—they NEVER reserve EC2 capacity! **On-Demand Capacity Reservations (`ODCRs`)** lock exact instance type/platform/AZ capacity (`for as short or long as needed, with zero 1-yr commitment—and Savings Plans/Regional RIs automatically discount the ODCR bill`!).',
    [
      'Compute Savings Plans cannot pin an AZ because they float across all families and Regions.',
      'Spot relies on *unused* spare capacity and is the first capacity reclaimed during regional crunches.',
      'Launch Templates are configuration blueprints with zero physical capacity reservation.',
    ]),

  mk(4, 'SAA4.2', 'SAA6', 'moderate',
    'Compare a **1-Year No-Upfront Compute Savings Plan (`32%` discount)** vs **On-Demand (`$1.00/hr` baseline)** for a steady `10`-instance microservice (`$10.00/hr` On-Demand over an `8,760-hour` year). How much does the company save over 1 year by committing to the `$6.80/hr` Compute Savings Plan?',
    '**`$28,032` saved per year**',
    [
      '`$3,200` saved per year',
      '`$59,568` saved per year',
      '`$0` saved because No-Upfront Savings Plans offer 0% discount over On-Demand',
    ],
    'Annual On-Demand spend `= $10.00/hr * 8,760 hr = $87,600`; at a `32%` discount (`$6.80/hr` commitment), annual spend drops to `$59,568`, yielding **`$87,600 * 0.32 = $28,032` net annual savings** with `$0` upfront cash!',
    [
      'a standard 365-day year contains `365 * 24 = 8,760 hours`, not `1,000`.',
      '`$59,568` (`68%`) is the new reduced bill paid to AWS, while `$28,032` (`32%`) is the dollar savings.',
      'even **No-Upfront** 1-year and 3-year Savings Plans deliver substantial discounts (`All-Upfront` adds a few extra % points).',
    ],
    () => (10 * 8760) - (6.80 * 8760) === 28032),

  mk(4, 'SAA4.2', 'SAA6', 'moderate',
    'A company holds **20 three-year RDS for PostgreSQL Reserved DB Instances**? Wait: **Savings Plans cover EC2, Fargate, and Lambda (and SageMaker)—they do NOT cover Amazon RDS, ElastiCache, Redshift, OpenSearch, or DynamoDB!** How does a company capture `40–65%` 1- or 3-year commitment discounts on **steady 24/7 Amazon RDS, ElastiCache, OpenSearch, and Redshift** clusters?',
    'Buy service-specific Reserved Instances / Nodes (`RDS`, `ElastiCache`, `Redshift`, `OpenSearch`)',
    [
      'Buy a larger **EC2 Compute Savings Plan**, which automatically discounts RDS and ElastiCache bills',
      'Launch RDS Multi-AZ production databases on **Spot Instances** (`RDS has no Spot mode!`)',
      'Keep steady 3-year production databases strictly on On-Demand pricing',
    ],
    'Classic exam trap: **Compute/EC2 Savings Plans do NOT apply to RDS, ElastiCache, Redshift, OpenSearch, or DynamoDB**! Each of those managed data services uses its own **Reserved Instances / Reserved Nodes / DynamoDB Reserved Capacity** (note: AWS Database Savings Plans / service RIs must match managed DB offerings—specifically RDS RIs offer size-flexibility within the same engine/family/Region for MySQL, MariaDB, PostgreSQL, and Aurora!).',
    [
      'Compute Savings Plans cover EC2, Fargate, and Lambda compute only—never RDS or ElastiCache.',
      'managed RDS/Aurora does not offer interruptible Spot instances.',
      'paying 3 years of On-Demand on steady 24/7 production databases forfeits `40–65%` reserved savings.',
    ]),

  mk(4, 'SAA4.2', 'SAA6', 'challenging',
    'An enterprise brings `$2,000,000` of existing **Microsoft SQL Server & Oracle per-physical-core enterprise licenses (`BYOL`)** onto **EC2 Dedicated Hosts** across 12 AWS accounts and must **automatically enforce hard core caps** (`blocking any launch that would exceed 128 licensed physical cores!`) and generate vendor license-compliance audit reports. Which free AWS service integrates with Dedicated Hosts, Organizations, and Systems Manager to enforce this?',
    'AWS License Manager enforcing socket/core rules across accounts',
    [
      'AWS Certificate Manager (`manages TLS/SSL certs, not software core licenses`)',
      'AWS Secrets Manager (`rotates passwords, does not count physical CPU sockets`)',
      'Manual monthly Excel pivot tables exported from EC2 `DescribeHosts`',
    ],
    '**AWS License Manager** lets admins codify vendor licensing terms (`cores, sockets, vCPUs, host affinity cooldowns`), share Dedicated Hosts across accounts via **AWS RAM**, **hard-block** launches that would breach license caps, and track hybrid on-prem + cloud usage via SSM inventory!',
    [
      'ACM manages cryptographic X.509 certificates rather than commercial software licenses.',
      'Secrets Manager stores secret strings rather than tracking physical core allocations.',
      'manual monthly spreadsheets are detective and fail to prevent mid-month license over-deployment.',
    ]),

  mk(4, 'SAA4.2', 'SAA6', 'foundational',
    'Ten developers use GPU-backed `g5.2xlarge` Linux workstations on EC2 **strictly Monday–Friday `09:00–18:00` (`45 hours/week` out of `168 hours/week`)**, keeping large in-memory IDE/Docker states open so they want **instant resume on Monday morning where RAM left off** without paying `123` idle hours/week of EC2 compute! What should be enabled?',
    'Use **EC2 Hibernate** triggered on schedule (`saves RAM to encrypted root EBS, $0 EC2 compute while hibernated, resumes RAM state fast`)',
    [
      'Leave all ten `g5.2xlarge` instances running On-Demand 168 hours/week (`wastes 73% compute!`)',
      'Terminate the workstations every Friday evening (`wipes unpushed local state & RAM`)',
      'Purchase 3-Year All-Upfront RIs (`paying 168h/wk beats On-Demand 168h, but stopping/hibernating 73% of hours saves far more on On-Demand!`)',
    ],
    'At `45 / 168 = 26.8%` weekly duty cycle, **stopping / hibernating On-Demand instances cuts EC2 compute spend by `73.2%`** (`paying only cheap EBS storage for the encrypted root volume + saved RAM image during idle hours`), and **EC2 Hibernate** restores exact in-memory processes at boot! (`Requires encrypted root EBS large enough to hold RAM`.)',
    [
      'leaving GPU workstations running nights and weekends wastes `123` of `168` hours (`73.2%`).',
      'terminating destroys developer state every evening.',
      'even a 1-year RI (~40% off 168h = paying 100h equiv) costs more than paying On-Demand for only `45` active hours!',
    ],
    () => Math.round(((168 - 45) / 168) * 1000) / 10 === 73.2),

  mk(4, 'SAA4.2', 'SAA6', 'moderate',
    'An engineer stops (`StopInstances`) an On-Demand `c6i.4xlarge` instance that has an **unassociated / associated Public IPv4 / Elastic IP** and **`2 TiB` EBS `gp3`** disk for a 2-month project pause. Which charges **STOP** while the instance is in the `stopped` state, and which charges **CONTINUE**?',
    'EC2 vCPU/RAM compute stops (`$0`), while EBS `2 TiB` and Elastic IP charges continue',
    [
      'Both EC2 compute AND EBS `2 TiB` storage drop to `$0.00` while stopped',
      'EC2 `c6i.4xlarge` vCPU/RAM hourly compute continues billing at 100% while stopped',
      'EBS snapshots and Elastic IPs become permanently free whenever an instance stops',
    ],
    'Stopping an EBS-backed On-Demand EC2 instance halts **per-second EC2 compute billing**, while **attached EBS volumes** (`$0.08/GB-mo` on `gp3`) and **Elastic IP / Public IPv4 addresses** continue accruing hourly/monthly charges (to cut storage further over a 2-month pause, **snapshot EBS + delete the `2 TiB` volume + release the Elastic IP**!).',
    [
      'provisioned EBS storage stays allocated on AWS SSDs and continues billing while the VM is stopped.',
      'stopped On-Demand EC2 instances incur zero vCPU/RAM compute charges (`note: Dedicated Hosts still bill per host`).',
      'Elastic IPs (especially attached to stopped instances or unattached) incur hourly IPv4 fees.',
    ]),

  mk(4, 'SAA4.2', 'SAA6', 'moderate',
    'A company holds `30` **1-Year Convertible Reserved Instances** for `m5.2xlarge` in `us-east-1`, and six months in, engineers refactor the service to need memory-heavy **`r6g.xlarge` (Graviton)** instances in `us-east-1` instead. Can **Convertible RIs** exchange across instance families/OS (`unlike Standard RIs`), and what rule governs the exchange?',
    'Yes—Convertible RIs exchange across families/OS in-Region for equal or greater contract value',
    [
      'No—only Standard RIs can change instance families (`m5 -> r6g`); Convertible RIs are locked',
      'Yes, and AWS refunds cash to your bank account if you exchange down to half the hourly value',
      'Convertible RIs automatically convert into S3 Glacier storage reservations',
    ],
    'That is the exact difference between **Standard RIs** (`deeper ~72% max discount, locked to 1 instance family—can sell unused Standard RIs on RI Marketplace`) and **Convertible RIs** (`~54–66% max discount, exchangeable to different EC2 families, OS, or tenancies of equal-or-greater value`)!',
    [
      'this reverses Standard RIs (`locked family`) and Convertible RIs (`exchangeable family`).',
      'Convertible RI exchanges require equal-or-greater total value (potential small true-up, never cash refunds).',
      'EC2 RIs never convert into S3 storage commitments.',
    ]),

  mk(4, 'SAA4.2', 'SAA6', 'moderate',
    'A containerized CI/CD runner cluster runs on **Amazon ECS with AWS Fargate**. Build containers are completely stateless, finish in `4 minutes`, and can retry automatically if interrupted (`receiving a 2-minute SIGTERM warning`). What single capacity-provider change slashes **Fargate compute cost by up to `70%`** with zero EC2 nodes to manage?',
    'Use the `FARGATE_SPOT` capacity provider (optionally with a small `FARGATE` base)',
    [
      'Switch from AWS Fargate to EC2 Dedicated Hosts running one build container per host',
      'Double Fargate task vCPU and memory allocations to finish in 3.5 minutes',
      'Move stateless 4-minute Docker builds onto AWS Snowball Edge devices',
    ],
    '**AWS Fargate Spot (`FARGATE_SPOT`)** runs interrupt-tolerant serverless ECS tasks on spare AWS capacity at **up to `70%` discount off regular Fargate prices**, sending a `2-minute` `SIGTERM` / EventBridge task-stop notice so CI orchestrators retry cleanly!',
    [
      'Dedicated Hosts carry high fixed hourly server costs and manual OS patching.',
      'doubling resources without saturating them increases cost rather than cutting 70%.',
      'Snowball Edge is offline physical hardware, not a cloud CI runner.',
    ],
    () => 1 - 0.70 <= 0.31),

  mk(4, 'SAA4.2', 'SAA6', 'challenging',
    'A rendering studio runs `500` **EC2 Spot** workers pulling frame tasks from **Amazon SQS**. When EC2 emits a **2-minute Spot Instance Interruption Notice** (`via EventBridge AND IMDS http://169.254.169.254/latest/meta-data/spot/instance-action`), a worker is `60%` done rendering Frame `#8842` (`which has 90s left on its SQS visibility timeout`). What graceful shutdown handler ensures zero wasted work or lost frames?',
    'Catch the 2-min notice, stop polling, and flush checkpoint to S3 (or set SQS `VisibilityTimeout = 0` for unfinished work)',
    [
      'Call `DeleteMessage` on SQS immediately upon interruption even though Frame `#8842` never finished (`permanently drops Frame #8842!`)',
      'Ignore the 2-minute notice and start pulling 10 brand-new 15-minute frames from SQS',
      'Write the unfinished frame strictly to local ephemeral Instance Store NVMe (`wiped on Spot termination!`)',
    ],
    'On a 2-minute Spot notice: (1) **stop polling new SQS messages**, (2) flush checkpoints to durable **S3/EFS** if `< 2 min` finishes it, or call **`sqs:ChangeMessageVisibility` (`VisibilityTimeout = 0`)** to return unfinished work to the queue *immediately* for healthy workers without waiting out the visibility timer!',
    [
      'calling `DeleteMessage` before saving output permanently loses that customer video frame!',
      'starting new 15-minute jobs with 120 seconds left guarantees partial failures.',
      'Spot termination wipes local Instance Store completely.',
    ]),

  // =========================================================================
  // SAA4.3 Database & Serverless Cost Sizing (12)
  // =========================================================================
  mk(4, 'SAA4.3', 'SAA6', 'foundational',
    'A university course-registration app on **Amazon DynamoDB** sits **99.5% idle (`< 2 RPS`) for 361 days of the year**, then explodes to **`45,000 reads/sec` and `12,000 writes/sec` for 20 minutes** on 4 semester-registration mornings at unpredictable exact minutes! Which DynamoDB capacity mode minimizes annual cost WITHOUT risking throttling at registration open?',
    'DynamoDB **On-Demand Capacity Mode** (`pay-per-request`, `$0` idle throughput charge, instant scaling to previous peaks/2x+)',
    [
      'DynamoDB Provisioned Mode locked at `45,000 RCU / 12,000 WCU` 24/7 all year (`wastes 99.5% capacity!`)',
      'DynamoDB Provisioned Mode set to `5 RCU / 5 WCU` relying on reactive CloudWatch Auto Scaling (`takes minutes to react -> massive initial 429 throttling!`)',
      'Replacing DynamoDB with 20 `db.r6i.16xlarge` RDS Oracle instances running 365 days/year',
    ],
    'Reactive Auto Scaling needs several minutes of sustained CloudWatch breaches to raise Provisioned capacity (`dropping thousands of students in the first 3 minutes!`), while over-provisioning 24/7 wastes 361 days of money—**DynamoDB On-Demand** charges **$0/hour for idle capacity** and absorbs spiky bursts per-request!',
    [
      'paying 8,760 hours/year for a peak that lasts `80 minutes/year` (`0.015%` of the year!) wastes massive budget.',
      'CloudWatch-driven Provisioned Auto Scaling lags sudden `2 -> 45,000 RPS` vertical cliffs during the opening minutes.',
      '20 enterprise Oracle instances cost orders of magnitude more year-round.',
    ],
    () => (4 * 20) / (365 * 24 * 60) < 0.001),

  mk(4, 'SAA4.3', 'SAA6', 'moderate',
    'An **Amazon Aurora MySQL** cluster monthly bill totals **`$10,000`**: Compute = `$4,500`, Storage = `$1,500`, and Read/Write **I/O operations = `$4,000` (`40%` of total Aurora spend)**. Switching to **Aurora I/O-Optimized** eliminates 100% of I/O charges (`$0`) while increasing compute by `+30%` and storage by `+125%`. Calculate the new monthly bill and verify whether switching saves money:',
    'New bill = `$9,225/mo` (`$5,850` compute + `$3,375` storage + `$0` I/O), saving `$775/mo`',
    [
      'New bill = `$13,225/month` because I/O charges remain `$4,000` under Aurora I/O-Optimized',
      'New bill = `$6,000/month` assuming compute and storage unit prices stay unchanged',
      'Aurora Standard stays cheaper whenever I/O is below `90%` of the monthly bill',
    ],
    'Check the math: Compute `$4,500 * 1.30 = $5,850`; Storage `$1,500 * 2.25 = $3,375`; I/O `= $0` -> **`$5,850 + $3,375 = $9,225/mo`**, saving **`$775/mo` (`$9,300/yr`)** with 100% predictable zero-I/O-spike billing (confirming AWS rule of thumb: **Aurora I/O-Optimized wins once I/O exceeds ~25% of total Aurora spend**!).',
    [
      'Aurora I/O-Optimized sets read/write I/O operation charges strictly to **`$0.00`**.',
      'Aurora I/O-Optimized carries slightly higher compute/storage rates in exchange for `$0` I/O.',
      'the break-even threshold is **~25%** of total Aurora spend, not 90%.',
    ],
    () => {
      const next = 4500 * 1.30 + 1500 * 2.25;
      return next === 9225 && (10000 - next) === 775;
    }),

  mk(4, 'SAA4.3', 'SAA6', 'moderate',
    'A compliance audit table in **Amazon DynamoDB** holds **`60 TB` of 7-year customer receipts** (`$15,000/mo` storage in `DynamoDB Standard` at `$0.25/GB-mo`) while read/write throughput costs only **`$1,200/mo`**. The app still requires the exact same sub-10-ms DynamoDB API, GSIs, Streams, and Multi-AZ durability! Which zero-code table change saves **`$7,800/month` (`> 50%` total bill)**?',
    'Switch to DynamoDB Standard-IA (`$6,000` storage + `$1,500` throughput = `$7,500/mo`, saving `$8,700/mo`)',
    [
      'Enable DynamoDB Accelerator (`DAX`, adds cluster hourly costs without lowering the $15,000 storage bill)',
      'Delete 90% of the 7-year compliance records via DynamoDB TTL (`violates 7-year retention`)',
      'Switch from Provisioned to On-Demand without changing table class (`leaves $15,000 storage unchanged`)',
    ],
    'Whenever **storage exceeds ~50% of throughput spend** (here `$15,000 >> $1,200`!), switching to **DynamoDB Standard-IA** cuts per-GB storage by **`60%`** (`$0.25 -> $0.10/GB`: `$15,000 -> $6,000/mo`) in exchange for `+25%` throughput (`$1,200 -> $1,500/mo`)—dropping total spend from **`$16,200/mo` to `$7,500/mo` (`-$8,700/mo` saved!)** with zero code changes!',
    [
      'DAX adds RAM cache nodes and leaves underlying `60 TB` DynamoDB storage pricing untouched.',
      'deleting required 7-year audit records fails regulatory compliance.',
      'capacity mode (`On-Demand` vs `Provisioned`) changes RCU/WCU billing only, not the `$0.25/GB` Standard storage tier.',
    ],
    () => {
      const before = 15000 + 1200;
      const after = (15000 * 0.40) + (1200 * 1.25);
      return before === 16200 && after === 7500 && (before - after) === 8700;
    }),

  mk(4, 'SAA4.3', 'SAA6', 'foundational',
    'Developers manually **Stopped** `15` non-production **Amazon RDS** databases before a 3-week holiday freeze to save compute money—yet finance noticed all `15` RDS instances **started back up by themselves 7 days later** and billed for the remaining 2 weeks! Why did that happen, and how do you keep non-prod RDS stopped cleanly?',
    'Stopped RDS instances **automatically restart after `7 days`** (for required maintenance); automate a weekly **EventBridge Scheduler -> Systems Manager / Lambda** job to re-stop tagged dev DBs',
    [
      'RDS instances restart every 4 hours whenever CloudTrail logs a `DescribeDBInstances` call',
      'Stopping an RDS instance never pauses compute charges at all',
      'Enabling Multi-AZ allows stopping an RDS instance indefinitely for 365 days (`Multi-AZ RDS instances previously couldn\'t stop or still share the 7-day auto-start cap!`)',
    ],
    'Amazon RDS lets you stop instances (including supported Single-AZ and Multi-AZ instances) to pause DB instance-hour charges (paying only storage + backups), **up to `7 consecutive days`**, after which AWS automatically starts them so maintenance windows aren\'t skipped indefinitely—use **AWS Instance Scheduler / EventBridge Scheduler** to re-stop dev DBs automatically!',
    [
      'read-only `DescribeDBInstances` calls never start stopped databases.',
      'stopping RDS *does* pause compute instance-hour charges for up to 7 days at a time.',
      'the 7-day maximum stop window applies regardless of Multi-AZ; longer pauses use final snapshot + delete (or Aurora Serverless v2 `0 ACU` auto-pause!).',
    ],
    () => 21 > 7),

  mk(4, 'SAA4.3', 'SAA6', 'moderate',
    'An IoT fleet writes `20,000` telemetry rows/sec into **Amazon DynamoDB** (`1.728 billion` rows/day) that only need to stay online for **`48 hours`**. Currently, an hourly Spark job runs `Scan` + `BatchWriteItem(DeleteRequest)` to delete 48-hour-old rows, costing **`$14,000/month`** in extra `RCUs` and `WCUs`! What native zero-cost DynamoDB feature eliminates `$14,000/month` immediately?',
    'Store an epoch-seconds expiration timestamp (`now + 172800`) on each item and enable **DynamoDB Time to Live (`TTL`)** (`$0.00` RCU/WCU cost!)',
    [
      'Drop and recreate the entire live table every 48 hours (`loses the newest 0–47 hours of live data!`)',
      'Or partition by date/time window OR enable TTL (`note: TTL deletes items in the background at ZERO WCU/RCU charge and emits `REMOVE` events to DynamoDB Streams for optional S3 archival!`) -> **DynamoDB TTL**',
      'Add a Global Secondary Index on timestamp so `BatchWriteItem` deletes cost 0 WCUs (`deletes STILL cost WCUs + GSI WCUs!`)',
      'Move DynamoDB behind an Application Load Balancer to compress delete calls',
    ].slice(0, 3),
    '**DynamoDB Time to Live (`TTL`)** inspects a designated numeric **Unix epoch-seconds** attribute in the background and automatically deletes expired items (typically within hours/48h) consuming **zero `RCUs` and zero `WCUs`**—and deleted TTL items even emit tagged `REMOVE` records to **DynamoDB Streams** (`ideal for archiving expired items to S3 via Lambda/Firehose for free`!)!',
    [
      'dropping the whole table wipes yesterday and today active telemetry.',
      'adding a GSI actually *doubles* write/delete WCU consumption (`base table WCU + GSI WCU`!).',
      'ALBs do not front DynamoDB SDK calls or reduce WCU delete billing.',
    ],
    () => 48 * 3600 === 172800),

  mk(4, 'SAA4.3', 'SAA6', 'moderate',
    'A public REST API on **Amazon API Gateway** serves `12,000 RPS` of product-catalog `GET /products/{id}` requests where product prices change at most once every 10 minutes. Right now, **every single `GET`** invokes AWS Lambda + DynamoDB (`1 billion invocations/day`)! Also, internal microservices use simple JWT + HTTP proxy without needing REST API keys/WAF/request-body velocity templates. Which two API Gateway optimizations slash cost?',
    'Enable API Gateway Stage Caching and use HTTP APIs (`up to 70% cheaper`) for proxies',
    [
      'Switch from HTTP APIs to WebSocket APIs for stateless `GET` catalog fetches',
      'Invoke a second Lambda Authorizer with `0-second` auth caching on every `GET` request',
      'Increase Lambda memory to `10,240 MB` on cached cache-hit responses',
    ],
    '(1) **API Gateway Caching** serves repeated `GET` hits directly from an encrypted edge/regional cache without invoking Lambda or DynamoDB; (2) **API Gateway HTTP APIs** deliver OIDC/JWT auth and Lambda/HTTP proxying at **up to ~70% lower per-million-request cost** than full-featured REST APIs (keep REST APIs when you specifically need API Keys/Usage Plans, WAF, Caching, or VTL transforms!).',
    [
      'stateful WebSockets add connection-minute charges unneeded for simple `GET` requests.',
      'setting Lambda Authorizer TTL to `0s` *doubles* Lambda invocations on every uncached call (`cache auth tokens for 300s`!).',
      'cache hits in API Gateway never invoke Lambda at all.',
    ]),

  mk(4, 'SAA4.3', 'SAA6', 'moderate',
    'An AWS Lambda function (`arm64` compatible Node.js JSON transformer) runs `3 billion` times/month (`100 ms` average at `512 MB` RAM on `x86_64`). Switching architecture in one line of IaC from **`x86_64` to `arm64` (`AWS Graviton2`)** cuts per-GB-second price by **`20%`** AND finishes in `85 ms` (`15%` faster)! What is the combined compute GB-second cost reduction?',
    '`32%` lower compute duration cost (`0.80 price * 0.85 duration = 0.68`, saving `32%`)',
    [
      '`5%` higher cost because ARM64 bills extra per-request surcharges',
      '`20%` lower cost only because duration has zero effect on Lambda millisecond billing',
      '`0%` difference because `x86_64` and `arm64` share identical GB-second rates',
    ],
    'Lambda bills **per `1 ms` of duration * Memory (`GB-s`)**: Graviton2 (`arm64`) is priced **`20%` lower per GB-s** than `x86_64`, and finishing `15%` faster (`85 ms` vs `100 ms`) compounds multiplicatively: `1 - (0.80 * 0.85) = 1 - 0.68 = 32%` compute duration savings!',
    [
      'per-million request fees match on `x86_64` and `arm64` with zero ARM surcharge.',
      'Lambda bills at **1-millisecond granularity**, so a `15%` faster runtime directly cuts billed GB-seconds by `15%` too!',
      'AWS prices Graviton2 `arm64` Lambda GB-seconds 20% below `x86_64`.',
    ],
    () => Math.abs(1 - (0.80 * 0.85) - 0.32) < 1e-9),

  mk(4, 'SAA4.3', 'SAA6', 'challenging',
    'An analytics team needs to export a **`15 TB` Amazon DynamoDB** table into **Amazon S3 (`Parquet` or `DynamoDB JSON`)** once a week for data-lake ML training. Previously, an EMR cluster ran full-table `Scan` across `15 TB`, consuming hundreds of millions of `RCUs` and throttling live customer checkout! What native DynamoDB feature exports all `15 TB` to S3 **consuming ZERO `RCUs` and ZERO production table load**?',
    'Use DynamoDB Export to S3 from PITR backups (`0 RCUs` consumed, full or incremental Parquet/JSON)',
    [
      'Provision `500,000` extra RCUs every Sunday morning for the EMR `Scan`',
      'Create a Global Secondary Index replicating all attributes and `Scan` the GSI (`still consumes GSI RCUs!`)',
      'Stream individual reads through API Gateway REST endpoints',
    ],
    'With **Point-in-Time Recovery (`PITR`)** enabled, native **DynamoDB Export to Amazon S3** (full or incremental!) reads directly from internal backup snapshots rather than live storage partitions—**consuming `0` `RCUs`, causing `0%` latency impact on live traffic**, and outputting clean **Apache Parquet** or JSON straight to S3 (even cross-account)!',
    [
      'bursting `500,000` RCUs costs far more and still competes against `3,000 RCU` per-partition ceilings.',
      'scanning a GSI still bills GSI RCUs and doubles ongoing write storage/WCU costs all week.',
      'API Gateway loops are slow and still burn full DynamoDB RCUs.',
    ]),

  mk(4, 'SAA4.3', 'SAA6', 'foundational',
    'CloudWatch Logs groups across 40 microservices retain verbose `DEBUG` logs **forever (`Never expire` — the default when log groups are auto-created!)**, accumulating `90 TB` at `$0.03/GB-mo` (`$2,700/mo`) even though operational debugging only looks back `14 days` (and 7-year compliance archives belong in S3 Glacier Deep Archive at `$0.001/GB-mo`)! What fixes this FinOps leak?',
    'Set CloudWatch Logs `14–30d` retention and archive older logs to S3 Glacier Deep Archive',
    [
      'Leave CloudWatch Logs set to `Never expire` because stored log GBs are free after 30 days',
      'Delete all CloudWatch Alarms to reduce stored log bytes',
      'Copy all 90 TB of logs into AWS Secrets Manager',
    ],
    'By default, newly created CloudWatch Log Groups default to **`Never expire`** (`$0.03/GB-mo` forever!)—setting explicit **Retention Policies** (`14–30 days` hot) + streaming compliance copies via **Data Firehose -> S3 -> Glacier Deep Archive** (`30x` cheaper!) + using **CloudWatch Logs Infrequent Access (`50%` cheaper ingestion)** for audit-only logs slashes log bills!',
    [
      'CloudWatch Logs charges `$0.03/GB-month` continuously for every retained gigabyte until expired.',
      'metric alarms do not store raw text log GBs.',
      'Secrets Manager caps at 64 KB per secret and costs `$0.40/secret`.',
    ],
    () => 0.03 / 0.001 === 30),

  mk(4, 'SAA4.3', 'SAA6', 'moderate',
    'A serverless SQS-triggered **AWS Lambda** processes lightweight IoT pings (`3 ms` per record). Currently `BatchSize = 1`, firing **`100,000,000` separate Lambda invocations/day** (`$20/day` request fees + `100M` separate init/SDK overhead rounds)! Increasing SQS event-source mapping **`BatchSize = 100` (`with BatchWindow = 5s` and `ReportBatchItemFailures`)** processes 100 pings in `25 ms` inside **1** invocation. How much do Lambda request-count fees drop?',
    'Invocations drop `100x` (`-99%` fees), with `ReportBatchItemFailures` retrying failed records',
    [
      'Invocations stay `100M/day` because Lambda bills per SQS message inside a batch',
      'Batching disables SQS Dead-Letter Queues completely',
      'If 1 message in a 100-item batch fails, Lambda can never avoid re-running the 99 successful items',
    ],
    'Lambda bills **one request per invocation**, regardless of whether the event batch carries `1` SQS message or `100` (up to `10,000` on Standard SQS with a batch window!)—cutting request charges **`99%`**; enabling **`FunctionResponseTypes = ["ReportBatchItemFailures"]`** ensures only individual failed `itemIdentifier`s return to SQS!',
    [
      'a single Lambda invocation receiving an array of `100` `Records` counts as **1** Lambda request, not 100!',
      'SQS DLQs continue working normally on per-message receive counts.',
      '`ReportBatchItemFailures` specifically solves partial batch failures so the 99 succeeded items are deleted cleanly.',
    ],
    () => (100 - 1) / 100 === 0.99),

  mk(4, 'SAA4.3', 'SAA6', 'moderate',
    'A dev/QA team runs `12` **Amazon Aurora Serverless v2** clusters that are actively tested `8 hours` per weekday and sit **100% idle (`0 queries`) nights and weekends (`128` idle hours/week)**. Setting minimum capacity to **`0 ACUs`** (`auto-pause after idle timeout`) vs leaving minimum at `2 ACUs` changes idle compute billing how?',
    'Scaling to `0 ACUs` pauses ACU billing (`$0/hr`) and auto-wakes on new SQL connections',
    [
      'Scaling to `0 ACUs` deletes all database tables and automated backups permanently',
      '`0 ACUs` bills double the `2 ACU` rate to reserve warm hypervisor memory',
      'Aurora Serverless v2 requires manual AWS CLI commands every morning to wake from `0 ACUs`',
    ],
    'Configuring **`MinCapacity = 0 ACU`** lets idle dev/test/infrequent Aurora Serverless v2 clusters automatically pause compute (`paying strictly for underlying Aurora storage while paused`) and **resume automatically on the next client TCP/SQL connection**!',
    [
      'Aurora decouples compute from 6-copy storage—pausing to `0 ACU` preserves 100% of tables and PITR backups.',
      '`0 ACU` pauses ACU compute charges completely rather than billing extra.',
      'incoming database connections wake a `0 ACU` cluster automatically without manual CLI starts.',
    ],
    () => 128 > 40),

  mk(4, 'SAA4.3', 'SAA6', 'challenging',
    'A steady, predictable global telemetry backend runs **`10,000 WCUs` and `20,000 RCUs` 24/7 (`> 85%` constant flat utilization)** on **Amazon DynamoDB** in `On-Demand` mode, spending `$48,000/month`. Unlike spiky apps, traffic never drops below `8,500 WCUs`! What two-step change cuts this steady DynamoDB bill by **`50–75%`**?',
    'Switch to Provisioned Mode + Auto Scaling and purchase 1/3-Year DynamoDB Reserved Capacity',
    [
      'Keep On-Demand mode and buy an EC2 Compute Savings Plan (`Savings Plans do NOT cover DynamoDB!`)',
      'Turn off DynamoDB 3-AZ replication so writes store on 1 disk only',
      'Split the table into 50 smaller On-Demand tables (`identical per-request On-Demand unit rates!`)',
    ],
    'On-Demand charges a convenience multiplier (~`2–3x+` over well-utilized Provisioned) for instant burst headroom; for **flat, predictable 24/7 high utilization**, switching to **Provisioned + Auto Scaling** and layering **DynamoDB Reserved Capacity** (`up to 53–77% off Provisioned`!) slashes TCO dramatically!',
    [
      'Compute Savings Plans cover EC2, Fargate, and Lambda—never DynamoDB.',
      'DynamoDB always replicates across 3 AZs within a Region (except S3 One Zone-IA; DynamoDB has no 1-AZ mode).',
      'splitting across 50 On-Demand tables bills the exact same per-million request price.',
    ]),

  // =========================================================================
  // SAA4.4 Network Data-Transfer Cost Optimization (12)
  // =========================================================================
  mk(4, 'SAA4.4', 'SAA6', 'foundational',
    'Private-subnet Spark workers in `us-east-1` read and write **`80,000 GB/month` (`80 TB`)** to an `us-east-1` **Amazon S3** bucket and **`20,000 GB/month` (`20 TB`)** to an `us-east-1` **Amazon DynamoDB** table, currently routed through three **NAT Gateways (`$0.045/GB` data processing)**. How much per-GB NAT processing spend is eliminated by adding **S3 and DynamoDB Gateway VPC Endpoints**?',
    '**`$4,500/month` saved** (`100,000 GB * $0.045/GB = $4,500`, and both Gateway Endpoints cost **`$0.00/hr` and `$0.00/GB`**!)',
    [
      '`$0/month` saved because Gateway Endpoints charge the exact same `$0.045/GB` as NAT Gateways',
      '`$3,500/month` saved because Gateway Endpoints charge `$0.01/GB` (`that is Interface PrivateLink, not Gateway!`)',
      '`$900/month` saved because only S3—not DynamoDB—supports a free Gateway VPC Endpoint',
    ],
    '**Both Amazon S3 AND Amazon DynamoDB** support route-table **Gateway VPC Endpoints** at **`$0.00/hour` and `$0.00/GB`**, eliminating `100%` of the `(80,000 + 20,000) * $0.045 = $4,500/month` NAT Gateway data-processing charge!',
    [
      'Gateway VPC Endpoints carry zero hourly and zero per-GB fees.',
      '`$0.01/GB` + `~$0.01/hr/AZ` applies to ENI-based *Interface* Endpoints (`PrivateLink`), whereas *Gateway* Endpoints for S3/DDB are completely free!',
      'DynamoDB *also* natively supports free Gateway VPC Endpoints alongside S3.',
    ],
    () => (80000 + 20000) * 0.045 === 4500),

  mk(4, 'SAA4.4', 'SAA6', 'moderate',
    'Private Kubernetes nodes across **`3` Availability Zones** push **`30,000 GB/month` (`30 TB`)** of container logs to **Amazon CloudWatch Logs** through NAT Gateways (`30,000 * $0.045/GB = $1,350/mo` NAT data processing). CloudWatch Logs uses an **Interface VPC Endpoint (`PrivateLink`)** costing **`$0.01/hr per AZ`** (`3 * $0.01 * 730h = $21.90/mo`) plus **`$0.01/GB`** (`30,000 * $0.01 = $300/mo`). Does adding the CloudWatch Logs Interface Endpoint save money?',
    'Yes—transfer spend drops from `$1,350.00` to `$321.90`, saving `$1,028.10/month` (`~76%`) privately',
    [
      'No—Interface Endpoints cost `$0.09/GB`, doubling the `$1,350` NAT Gateway bill',
      'Create a free Gateway VPC Endpoint for CloudWatch Logs (`Gateway Endpoints support S3 & DynamoDB ONLY!`)',
      'No—`3` ENIs across `3` AZs cost `$5,000/month` in fixed hourly fees',
    ],
    'Break-even check: `3` AZ Interface Endpoint ENIs cost only `~$21.90/month` fixed (`3 * $7.30`), while cutting per-GB processing by **`$0.035/GB`** (`$0.045 -> $0.01/GB`)! Above just **`~626 GB/month`**, an Interface Endpoint already beats NAT Gateway—and at `30,000 GB` it **saves `$1,028.10/month`**!',
    [
      'PrivateLink data processing starts at `$0.01/GB` (and tiers even lower at PB scale), `4.5x` cheaper than `$0.045/GB` NAT Gateway.',
      'CloudWatch Logs does not support route-table Gateway Endpoints (`strictly S3 and DynamoDB`).',
      '`$0.01/hr * 730h * 3 AZs` is `$21.90/month`, not `$5,000`.',
    ],
    () => {
      const nat = 30000 * 0.045;
      const vpce = 3 * 0.01 * 730 + 30000 * 0.01;
      return Math.abs((nat - vpce) - 1028.10) < 1e-9;
    }),

  mk(4, 'SAA4.4', 'SAA6', 'foundational',
    'Two chatty microservices (`Service A` and `Service B`) run on EC2 instances inside the **exact same Availability Zone (`us-east-1a`)** and exchange `50 TB/month` (`50,000 GB`). Yesterday a developer configured `Service A` to connect to `Service B` using **`Service B` Public IPv4 / Elastic IP** instead of its **Private IPv4 (`10.0.1.x`)**, adding **`$1,000/month`** (`$0.01/GB` out + `$0.01/GB` in) to the AWS bill! What fixes this to **`$0.00/month`**?',
    'Connect `Service A` to `Service B` over its Private IP / Route 53 Private Hosted Zone in the same AZ (`$0/GB`)',
    [
      'Keep using Public IPv4 addresses and purchase an EC2 Savings Plan (`Savings Plans never discount data transfer`)',
      'Move `Service B` to `us-east-1b` and connect over Private IP (`Cross-AZ still bills $0.02/GB round-trip!`)',
      'Route internal calls out through a NAT Gateway (`adds $0.045/GB on top!`)',
    ],
    'Within the **same Availability Zone**, EC2-to-EC2 traffic over **Private IPv4 or IPv6** inside the same VPC (or VPC Shared subnet) costs **`$0.00/GB`**, whereas hair-pinning out to a **Public/Elastic IP** leaves the private VPC boundary and incurs regional/internet data-transfer charges!',
    [
      'Compute Savings Plans discount compute hours only, never network data transfer.',
      'moving `Service B` to a *different* AZ (`us-east-1b`) triggers `$0.01/GB` each way (`$0.02/GB` = `$1,000/mo`) Cross-AZ transfer fees!',
      'routing through a NAT Gateway increases per-GB cost rather than eliminating it.',
    ],
    () => 50000 * 0.02 === 1000 && 50000 * 0 === 0),

  mk(4, 'SAA4.4', 'SAA6', 'moderate',
    'A software distributor serves `120 TB/month` of public installer downloads directly from an `us-east-1` **Amazon S3** bucket (`paying standard S3 internet Data Transfer Out` + `50 million` direct S3 `GET` fees). Why does placing **Amazon CloudFront** in front of the S3 bucket typically **lower total monthly AWS network + S3 spend** while speeding up global downloads?',
    'AWS origin-to-CloudFront transfer is `$0.00/GB`, `95%+` edge hits cut S3 GETs, and tiered DTO is lower',
    [
      'AWS charges double egress (`S3 -> CloudFront` at `$0.09/GB` PLUS `CloudFront -> Internet` at `$0.09/GB`)',
      'CloudFront eliminates S3 monthly GB-at-rest storage bills completely',
      'CloudFront works only if S3 objects are copied manually onto EC2 EBS disks first',
    ],
    'AWS waives **100% of origin Data Transfer Out (`$0.00/GB`)** from Amazon S3, ALB, and EC2 origins into **Amazon CloudFront**! Furthermore, users wanting a 1-year CloudFront spend commitment can buy the **CloudFront Security Savings Bundle** (`saves up to 30%` on CloudFront + includes **free AWS WAF credits up to 10%** of commitment)!',
    [
      'origin-to-CloudFront transfer is **`$0.00/GB`**, so you never pay double egress!',
      'S3 still bills standard per-GB storage at rest for master files.',
      'CloudFront pulls directly from private S3 via Origin Access Control (`OAC`).',
    ]),

  mk(4, 'SAA4.4', 'SAA6', 'moderate',
    'A VPC spans `AZ-a`, `AZ-b`, and `AZ-c`, yet an engineer deployed **only ONE NAT Gateway in `AZ-a`** to save `$65/month` (`2 * $32.85` hourly NAT fees). Meanwhile, private ETL nodes in `AZ-b` and `AZ-c` push **`25,000 GB/month`** through that `AZ-a` NAT Gateway—incurring **`$500/month` (`$0.02/GB` cross-AZ transfer)** ON TOP of single-AZ failure risk! What happens financially and architecturally when they add local NAT Gateways in `AZ-b` and `AZ-c`?',
    'Adding 2 zonal NAT Gateways (`+$65.70`) cuts `$500` Cross-AZ fees — net saving `~$434/month`',
    [
      'Total monthly cost rises by `$565.70` because local-AZ NAT traffic still pays Cross-AZ fees',
      'NAT Gateways charge `$0.00/hour` whenever deployed in three Availability Zones',
      'Cross-AZ data transfer is always `$0.00/GB` across all VPC subnets',
    ],
    'Sending `25,000 GB` from `AZ-b/c` across AZ boundaries to a NAT Gateway in `AZ-a` adds cross-AZ charges (`~$500/mo`), exceeding the `~$65.70/mo` (`2 * 730h * $0.045`) hourly cost of giving `AZ-b` and `AZ-c` their own local-AZ NAT Gateways (`where same-AZ EC2 -> same-AZ NAT Gateway transfer is $0.00/GB`)!',
    [
      'traffic from an EC2 instance in `AZ-b` to a NAT Gateway in `AZ-b` stays same-AZ (`$0/GB` cross-AZ fee, paying only standard NAT processing).',
      'each NAT Gateway still bills `$0.045/hour` (`~$32.85/mo`), which is tiny compared to `$500/mo` cross-AZ waste.',
      'AWS charges `~$0.01/GB` in each direction (`$0.02/GB` total) for Cross-AZ VPC traffic.',
    ],
    () => (25000 * 0.02) - (2 * 730 * 0.045) > 430),

  mk(4, 'SAA4.4', 'SAA6', 'moderate',
    'A distributed Apache Kafka / Cassandra cluster on EC2 replicates high-volume data across Availability Zones (`required for Multi-AZ fault tolerance`), while its **read consumers** (`running in all 3 AZs`) currently fetch partitions from **random broker AZs (`67%` of reads cross AZ boundaries at `$0.02/GB`!)**. Without giving up 3-AZ broker durability, how can architects slash Cross-AZ read transfer by `~67%`?',
    'Enable AZ-aware routing / rack-aware follower fetching so clients read from same-AZ replicas (`$0/GB`)',
    [
      'Collapse all Kafka brokers and consumers into a single Availability Zone (`destroys Multi-AZ resilience!`)',
      'Switch internal broker replication from Private IPs to Elastic IPs',
      'Route east-west Kafka broker reads through AWS Global Accelerator',
    ],
    'Configuring **AZ-aware / rack-aware locality** (`Kafka client.rack = use1-az1`, Cassandra `Ec2Snitch`, or service-mesh zone-aware routing) keeps normal-operation **reads** inside the **same AZ (`$0.00/GB`)** while preserving full 3-AZ write replication and automatic cross-AZ fallback if a local replica fails!',
    [
      'collapsing production into 1 AZ violates the Multi-AZ fault-tolerance requirement.',
      'Elastic IPs *increase* transfer costs rather than reducing cross-AZ charges.',
      'Global Accelerator optimizes public internet ingress, not internal VPC east-west broker reads.',
    ]),

  mk(4, 'SAA4.4', 'SAA6', 'foundational',
    'A hybrid backup pipeline pushes **`150 TB/month` INBOUND** from an on-premises corporate data center **INTO Amazon S3** (`us-east-1`), and sends **`100 TB/month` OUTBOUND** from AWS back to the corporate data center. Compare **Data Transfer IN** vs **Data Transfer OUT (`DTO`)** pricing over the public internet vs **AWS Direct Connect**:',
    'Data IN is `$0.00/GB` on both; Direct Connect Data OUT carries much lower per-GB egress rates',
    [
      'AWS charges `$0.09/GB` on Data Transfer INBOUND from the internet into S3',
      'AWS Direct Connect charges double per-GB Data Transfer OUT compared with public internet egress',
      'Both inbound and outbound internet data transfers from EC2/S3 are 100% free at 100 TB/month',
    ],
    'Standard AWS network FinOps rule: **Data IN from the internet/DX into S3/EC2 is `$0.00/GB`**, whereas sustained high-volume **Data OUT (`100 TB/mo`)** to on-premises saves ~`70%+` per GB on egress (`~$2,000/mo` vs `~$8,500/mo`, offsetting Direct Connect port fees!) over **AWS Direct Connect**!',
    [
      'standard inbound internet data transfer into Amazon S3 and EC2 is `$0.00/GB`.',
      'Direct Connect per-GB DTO rates are substantially *cheaper* than standard internet egress.',
      'outbound internet DTO beyond the 100 GB/month free tier is a major billed AWS line item.',
    ],
    () => (100000 * 0.085) - (100000 * 0.02) === 6500),

  mk(4, 'SAA4.4', 'SAA6', 'moderate',
    'An **Amazon S3** bucket in **`eu-central-1` (`Frankfurt`)** is heavily queried (`40 TB/month`) by an analytics EMR cluster running in **`us-east-1` (`N. Virginia`)**—incurring **`$800/month`** (`$0.02/GB` inter-Region data transfer) every single month as `20` analysts re-scan the same `2 TB` dataset `20` times! How do you cut inter-Region transfer by `95%`?',
    'Co-locate compute and storage in the same Region (`EMR in eu-central-1` or copy `2 TB` once for `$40` instead of `40 TB`)',
    [
      'Add an S3 Gateway VPC Endpoint in `us-east-1` to reach `eu-central-1` (`Gateway Endpoints are strictly SAME-Region!`)',
      'Enable S3 Transfer Acceleration between `eu-central-1` and `us-east-1` (`adds extra per-GB acceleration fees!`)',
      'Use VPC Peering between `us-east-1` and `eu-central-1` so inter-Region transfer becomes `$0.00/GB` (`inter-Region Peering STILL bills inter-Region DTO!`)',
    ],
    'Three critical SAA-C03 facts: (1) **S3 Gateway Endpoints work ONLY within the same Region**; (2) **Inter-Region VPC Peering still charges inter-Region data transfer**; (3) **move compute to the data (`run EMR in eu-central-1` = `$0` transfer)** or copy `2 TB` once (`$40`) rather than re-reading `40 TB` (`$800`) across the Atlantic!',
    [
      'S3 Gateway VPC Endpoints cannot route to buckets located in a different AWS Region.',
      'Transfer Acceleration adds `$0.04–$0.08/GB` on top of transfer rather than eliminating inter-Region fees.',
      'inter-Region VPC Peering and Transit Gateway Peering always bill inter-Region per-GB transfer.',
    ],
    () => (40000 * 0.02 === 800) && (2000 * 0.02 === 40)),

  mk(4, 'SAA4.4', 'SAA6', 'challenging',
    'In February 2024+, AWS introduced a `$0.005/hour` (`~$3.65/month` each) charge on **all public IPv4 addresses** (including in-use EC2 public IPv4s, NAT Gateways, and Elastic IPs!). An account runs **`600` worker EC2 instances in public subnets** (`auto-assigning 600 Public IPv4s = ~$2,190/month`!) purely so they can pull packages, plus dual-stack clients hitting ALB. How do you eliminate most of that `$2,190/month` Public IPv4 spend cleanly?',
    'Audit with VPC IPAM, move the 600 workers to private subnets, and use IPv6 Egress-Only IGW + Endpoints',
    [
      'Assign a second Elastic IP onto all 600 instances so AWS waives the first IP fee (`doubles cost to $4,380/mo!`)',
      'Keep 600 public IPv4s and disable CloudWatch metrics',
      'Stop using Auto Scaling Groups (`still bills $0.005/hr per public IPv4`)',
    ],
    '**VPC IPAM (`Public IP Insights`, free feature!)** inventories every public IPv4 across accounts: moving `600` backend workers out of public subnets eliminates `600 * $3.65 = $2,190/month` in per-instance IPv4 fees (and outbound **IPv6 via Egress-Only Internet Gateway** carries **$0 IPv6 address fee and $0/GB NAT processing fee**!).',
    [
      'every allocated public IPv4 address bills `$0.005/hr`—adding a second doubles the charge!',
      'CloudWatch settings have zero impact on public IPv4 hourly billing.',
      'public IPv4 billing applies equally to standalone EC2s and ASG instances.',
    ],
    () => Math.round(600 * 0.005 * 730) === 2190),

  mk(4, 'SAA4.4', 'SAA6', 'moderate',
    'A company connects `10` VPCs in `us-east-1` (`exchanging 100 TB/month` east-west between `VPC-Data` and `VPC-Analytics` specifically, while the other `8` VPCs exchange `< 50 GB/month`). Notice: **AWS Transit Gateway** bills `$0.02/GB` data processing on routed attachments (`100,000 GB * $0.02 = $2,000/mo` + cross-AZ), whereas **intra-Region same-AZ VPC Peering** has **`$0.00/GB` attachment processing fee** (`only $0.02/GB if crossing AZs; $0/GB same-AZ`? Wait: intra-Region VPC Peering is `$0.01/GB` each way even same-AZ, OR **VPC Sharing (`RAM`)** same-AZ is **`$0.00/GB`**—and vs TGW `$0.02/GB` TGW processing *on top* of transfer!). Compare **VPC Sharing (same AZ = `$0/GB`)** / **Direct VPC Peering (skips `$0.02/GB` TGW processing)** vs **Transit Gateway** for that `100 TB` pair:',
    'Keep TGW for general spokes and bypass TGW (`save $2,000/mo`) via direct VPC Peering',
    [
      'Route the 100 TB elephant flow out through two public NAT Gateways (`$0.09/GB+` combined!)',
      'Send the 100 TB flow from `us-east-1` to `eu-west-1` and back to avoid TGW fees',
      'Transit Gateway processes unlimited petabytes at `$0.00/GB` data processing',
    ],
    'Hybrid best practice: keep **Transit Gateway** for clean `O(N)` management across the 10 VPCs, while adding a **specific `/16` direct VPC Peering route** (`skips TGW $0.02/GB = saves $2,000/mo`!)—or consolidating tightly coupled tiers in **RAM Shared VPC Subnets (`$0.00/GB` same-AZ!)**—for the single `100 TB/month` elephant pair!',
    [
      'hair-pinning through two NAT Gateways (`2 * $0.045/GB + internet DTO`) is `4–9x` costlier!',
      'inter-Region hair-pinning adds `$0.04/GB` transoceanic transfer fees plus latency.',
      'Transit Gateway charges `$0.02/GB` per GB processed through a VPC attachment.',
    ],
    () => 100000 * 0.02 === 2000),

  mk(4, 'SAA4.4', 'SAA6', 'foundational',
    'A media website serves `50 TB/month` of uncompressed `2.5 MB` JSON API payloads and SVG/JS bundles through **Amazon CloudFront** and **Application Load Balancers**. Turning on one zero-code edge setting shrinks text/JSON/SVG/JS wire size by **`70–80%`** (`50 TB -> ~12 TB`), cutting **CloudFront Data Transfer Out bills by ~75%** AND speeding page loads! What is that setting?',
    'Enable CloudFront Edge Compression (`Brotli` and `Gzip`) in the Cache Policy',
    [
      'Encrypt JSON responses twice with KMS (`increases size, never compresses`)',
      'Base64-encode every JSON response (`inflates wire size by +33%!`)',
      'Disable HTTP/2 and HTTP/3 (`QUIC`) on the CloudFront distribution',
    ],
    'Enabling **CloudFront automatic compression (`Brotli` + `Gzip`)** compresses compressible text MIME types (`application/json, text/html, text/css, application/javascript, image/svg+xml`) at the edge when clients send `Accept-Encoding: br, gzip`, slashing billed egress GBs by `70–80%` at `$0` feature charge!',
    [
      'encryption preserves or slightly pads byte length rather than compressing.',
      'Base64 encoding expands binary/text size by `4/3` (`+33%` higher egress bill!).',
      'HTTP/2 and HTTP/3 header compression & multiplexing *improve* efficiency; disabling them hurts performance.',
    ],
    () => 50 * 0.25 === 12.5),

  mk(4, 'SAA4.4', 'SAA6', 'moderate',
    'A steady production workload already spends **`$8,000/month`** every month on **Amazon CloudFront** CDN egress + **`$800/month`** on **AWS WAF** rules protecting that distribution (`$8,800/mo` total). The CFO approves a 1-year spend commitment specifically to discount CloudFront + WAF without changing architecture. Which AWS commitment plan targets this exact pair?',
    'Amazon CloudFront Security Savings Bundle (`up to 30%` off + `10%` free WAF credits)',
    [
      'EC2 Instance Savings Plan (`discounts EC2 compute only, $0 off CloudFront or WAF`)',
      'Amazon RDS Reserved Instances (`discounts database hours only`)',
      'AWS Shield Standard (`free L3/L4 DDoS, provides 0% discount on CloudFront DTO`)',
    ],
    'The **CloudFront Security Savings Bundle** is a self-service 1-year monthly spend commitment that delivers **up to `30%` savings on CloudFront charges** (`e.g., committing $5,600/mo covers ~$8,000 of CloudFront usage!`) PLUS **up to `10%` (`$560/mo`) in included AWS WAF credits**!',
    [
      'EC2 Savings Plans never apply to CloudFront CDN bandwidth or AWS WAF.',
      'RDS RIs apply solely to relational database instances.',
      'Shield Standard does not discount CloudFront per-GB egress.',
    ],
    () => 8000 * 0.70 === 5600),

  // =========================================================================
  // SAA4.5 FinOps Governance: Cost Explorer, Budgets, Anomaly, Tags & CUR (12)
  // =========================================================================
  mk(4, 'SAA4.5', 'SAA6', 'foundational',
    'An AWS Organization unites `25` member accounts under **Consolidated Billing**. This month:\n• Account 1 used `30 TB` of S3 Standard; Accounts 2–25 combined used `500 TB` of S3 Standard (`crossing the 50 TB and 500 TB lower per-GB volume pricing tiers!`)\n• Account 5 bought ten `c6i.2xlarge` Reserved Instances (`or Savings Plans`), used `6` of them, while Account 12 ran `4` `c6i.2xlarge` On-Demand instances in the same AZ/Region (with RI/SP sharing left at default `ON`).\nHow does Consolidated Billing bill both?',
    'All 25 accounts pool into the `530 TB` S3 tier AND share unused `c6i.2xlarge` RI/SP hours',
    [
      'Each member account pays isolated Tier-1 (`first 50 TB`) S3 prices and unused RIs expire wasted',
      'Consolidated Billing adds a `5%` multi-account management surcharge onto every member bill',
      'RI/Savings Plan sharing works only across accounts in *different* unrelated AWS Organizations',
    ],
    '**AWS Organizations Consolidated Billing** (`$0` cost!) aggregates usage across all member accounts to unlock **lower tiered volume pricing** (`S3, Data Transfer`) AND **shares unused RI and Savings Plan hourly commitments** across accounts in the Organization automatically (first applying to the owning account, then to peers)!',
    [
      'isolated billing occurs only on standalone accounts outside AWS Organizations (or if RI/SP sharing is manually turned off).',
      'AWS Organizations and Consolidated Billing carry zero surcharge.',
      'RI/Savings Plan sharing operates *within* the same AWS Organization family, never across unrelated companies.',
    ],
    () => 30 + 500 === 530 && 6 + 4 === 10),

  mk(4, 'SAA4.5', 'SAA6', 'foundational',
    'Last Saturday at 02:00, a buggy recursive Lambda loop in one microservice began writing terabytes into S3 + Kinesis, burning **`$400/hour` (`$9,600/day`)**—yet the company overall `$250,000` monthly account AWS Budget hadn\'t crossed its `80%` threshold yet on Day 4 of the month! Which free ML-based AWS FinOps tool catches **abnormal service/account/cost-category spend surges within hours** and pinpoints the root-cause service + account via SNS/Slack (`AWS Chatbot`)?',
    '**AWS Cost Anomaly Detection** (machine-learning spend monitors with root-cause attribution)',
    [
      'Checking the monthly PDF invoice on the 3rd of next month (`after $250k+ damage!`)',
      'AWS Pricing Calculator (`pre-deployment estimator, zero live spend monitoring`)',
      'AWS Artifact (`compliance reports`)',
    ],
    '**AWS Cost Anomaly Detection** uses multi-layered machine learning (adapting to organic weekly/seasonal patterns!) to spot abnormal spend velocity per AWS service, member account, or cost-allocation tag—sending root-cause alerts long before end-of-month static budgets trip!',
    [
      'waiting for next month invoice lets a `$9,600/day` runaway loop burn `$250,000+` unchecked.',
      'Pricing Calculator models hypothetical architecture costs and never monitors live accounts.',
      'Artifact hosts audit PDFs rather than monitoring spend.',
    ],
    () => 400 * 24 === 9600),

  mk(4, 'SAA4.5', 'SAA6', 'moderate',
    'Finance defines a mandatory tag key `CostCenter` whose allowed values are strictly `ENG`, `MKT`, `FIN`, or `OPS` (exact uppercase). Right now, engineers type `costcenter=eng`, `CostCenter=Engineering`, or omit `CostCenter` completely! How do **Organizations Tag Policies** and **Service Control Policies (`SCPs`)** partner to enforce **both** exact tag spelling/values AND mandatory presence at launch?',
    'Enforce allowed `CostCenter` values with an Organizations Tag Policy paired with an SCP denying missing `aws:RequestTag`',
    [
      'Use a Tag Policy alone (`Tag Policies validate values ONLY when the tag key is supplied—they do NOT block completely untagged launches by themselves!`)',
      'Rename IAM users to `ENG-alice` and hope Cost Explorer parses usernames',
      'Enable S3 Requester Pays across all member accounts',
    ],
    'Textbook SAA-C03 pairing: **AWS Organizations Tag Policies** enforce case sensitivity (`CostCenter`) and allowed value lists (`ENG, MKT, FIN, OPS`) when a tag is applied, while an **SCP (`Null` check on `aws:RequestTag/CostCenter`)** blocks launching resources that omit the tag entirely! (Remember to **activate `CostCenter` in Billing Cost Allocation Tags** too!)',
    [
      'without an SCP/IAM `aws:RequestTag` condition, resources launched with *zero* tags bypass Tag Policy value checks!',
      'IAM usernames do not tag long-lived RDS, S3, or EC2 resources for Cost Explorer chargeback.',
      'S3 Requester Pays is unrelated to multi-account tag governance.',
    ]),

  mk(4, 'SAA4.5', 'SAA6', 'moderate',
    'On November 15, engineering tagged `500` existing EC2 and RDS resources with `Department = AI-Lab`, then **activated `Department` as a User-Defined Cost Allocation Tag** in the AWS Billing console on **November 20**. On December 2, the CFO opens Cost Explorer expecting to see `Department = AI-Lab` spend backfilled for **September, October, and November 1–19**—and sees `Untagged` (`No tag key: Department`) for all dates prior to November 20! Why?',
    'Cost Allocation Tags apply forward only from activation date and never backfill prior months',
    [
      'Cost Allocation Tags require rebooting every tagged EC2 and RDS instance before Billing sees them',
      'AWS Cost Explorer deletes user-defined tags unless S3 Versioning is enabled',
      'Only `aws:createdBy` system tags work in Cost Explorer; custom keys are ignored',
    ],
    'User-Defined Cost Allocation Tags **must be activated in the Billing / Management Account console** (takes up to `24 hours`), and AWS Billing stamps tag metadata onto hourly line items **strictly going forward after activation**—never retroactively onto past months! (Note: **AWS Cost Categories** *can* group accounts/services/tags with lookback rules up to 12 months!)',
    [
      'rebooting instances is never required for AWS Billing tag tracking.',
      'S3 Versioning has zero connection to Cost Explorer billing metadata.',
      'both AWS-Generated (`aws:createdBy`) and activated User-Defined tags appear in Cost Explorer and CUR.',
    ]),

  mk(4, 'SAA4.5', 'SAA6', 'moderate',
    'A central FinOps data engineering team wants the **most granular hourly/resource-level AWS billing dataset available** (including individual Resource IDs/ARNs, hourly Savings Plan/RI amortization line items, Spot discounts, and every active Cost Allocation Tag column) delivered automatically in **Apache Parquet** into S3 so **Amazon Athena** and **Amazon QuickSight** can power custom enterprise showback/chargeback dashboards! Which AWS billing export provides this?',
    'AWS Data Exports Cost and Usage Report (`CUR 2.0`) with Resource IDs and Parquet output to Amazon S3',
    [
      'AWS Cost Explorer UI CSV export (`capped row/dimension limits, lacks full line-item ARN amortization depth`)',
      'AWS Trusted Advisor weekly summary email',
      'AWS CloudTrail management event logs (`contains zero dollar pricing or RI amortization columns!`)',
    ],
    'The **AWS Cost and Usage Report (`CUR` / `Data Exports`)** is the definitive, finest-grained line-item billing source in AWS—delivering partitioned **Parquet** files straight to S3 with native **CloudFormation Glue + Athena + QuickSight (`CUDOS`)** integration!',
    [
      'Cost Explorer exports aggregate high-level summaries rather than full resource-ARN line-item Parquet tables.',
      'Trusted Advisor flags idle resources rather than exporting hourly line-item billing Parquet tables.',
      'CloudTrail logs API calls without pricing, discounts, or amortized commitment math.',
    ]),

  mk(4, 'SAA4.5', 'SAA6', 'foundational',
    'An engineering VP wants proactive **email + Slack (`SNS`) alerts** sent automatically when: (1) monthly **forecasted** EC2 spend is projected to exceed `100%` of `$40,000`, AND (2) **Savings Plans Utilization drops below `85%`** (`indicating unused paid commitment!`). Which AWS service supports **both** forecasted cost budgets AND RI/Savings Plans utilization/coverage budgets?',
    'AWS Budgets (`Actual/Forecasted Cost Budgets` + `Savings Plans / RI Utilization Budgets`)',
    [
      'AWS Pricing Calculator (`static pre-build calculator, zero alerts`)',
      'AWS Compute Optimizer (`rightsizing advisor, zero forecasted dollar or SP utilization alerts`)',
      'Amazon Macie (`S3 sensitive data discovery`)',
    ],
    '**AWS Budgets** supports four budget types: **Cost Budgets** (`Actual` or ML `Forecasted` thresholds!), **Usage Budgets** (GB/hours), **RI Utilization/Coverage Budgets**, and **Savings Plans Utilization/Coverage Budgets**—routing alerts to email, **SNS**, and **AWS Chatbot** (plus optional **Budgets Actions**!).',
    [
      'Pricing Calculator never monitors live accounts or sends SNS alerts.',
      'Compute Optimizer analyzes CPU/RAM utilization, not monthly dollar forecasts or Savings Plan coverage alerts.',
      'Macie scans S3 PII rather than financial budgets.',
    ]),

  mk(4, 'SAA4.5', 'SAA6', 'moderate',
    'A company holds **AWS Business / Enterprise Support** and wants an automated cross-category check that flags **unattached (`available`) EBS volumes, idle Load Balancers (`0` healthy targets / tiny request counts), unassociated Elastic IPs, underutilized RDS instances, and expiring RIs**. Which built-in AWS console service surfaces all of these under its **Cost Optimization** pillar?',
    'AWS Trusted Advisor Cost Optimization checks',
    [
      'Amazon Inspector (`software CVE vulnerability scanner`)',
      'AWS Shield Advanced (`DDoS protection`)',
      'AWS Secrets Manager (`credential store`)',
    ],
    '**AWS Trusted Advisor** evaluates accounts across 5 pillars (**Cost Optimization, Performance, Security, Fault Tolerance, and Service Quotas**)—flagging idle ELBs, unattached EBS disks, idle RDS DBs, and unassociated Elastic IPs so teams reclaim pure waste immediately!',
    [
      'Inspector scans EC2/ECR/Lambda for security CVEs rather than idle EBS/ELB cost waste.',
      'Shield Advanced mitigates DDoS attacks rather than auditing unattached EBS volumes.',
      'Secrets Manager stores and rotates secrets.',
    ]),

  mk(4, 'SAA4.5', 'SAA6', 'moderate',
    'Before approving a 200-server data-center exit to AWS, the CIO wants an **automated, data-driven migration business case (`TCO comparison`)** that collects 2–4 weeks of real on-premises VMware/Hyper-V/physical CPU, RAM, disk, and SQL Server license utilization (agentless collector!) and models optimized AWS right-sized + BYOL vs license-included Savings Plan scenarios. Which free AWS service produces this executive TCO report?',
    '**AWS Migration Evaluator** (formerly TSO Logic — agentless on-premises discovery & data-backed TCO business case)',
    [
      'AWS Cost Anomaly Detection (`monitors existing AWS accounts, not un-migrated on-prem VMware`)',
      'Amazon GuardDuty (`cloud threat detection`)',
      'Guessing 1-to-1 peak physical core counts manually without utilization data (`over-provisions by 300–400%!`)',
    ],
    '**AWS Migration Evaluator** deploys a lightweight agentless collector on premises (or ingests RVTools/CMDB CSVs) to measure actual peak/average CPU/RAM utilization and Microsoft SQL/Windows licensing, generating an accurate right-sized AWS TCO business case (`avoiding 1:1 over-sized lift-and-shift waste`!).',
    [
      'Cost Anomaly Detection monitors live AWS bills rather than modeling un-migrated on-premises servers.',
      'GuardDuty is a security threat-detection service.',
      'blind 1-to-1 physical-core matching ignores on-prem over-provisioning and inflates cloud estimates massively.',
    ]),

  mk(4, 'SAA4.5', 'SAA6', 'challenging',
    'After reorganizing 60 AWS accounts across 4 new Business Units (`Retail, Payments, Logistics, Platform`), the CFO wants to map accounts, tags, and shared `Platform` infrastructure (`splitting shared Platform spend 40% Retail / 35% Payments / 25% Logistics`!) into clean **hierarchical financial rules** inside AWS Billing—**including retroactively categorizing the past 12 months** in Cost Explorer and CUR! Which AWS Billing feature supports **proportional split charges AND 12-month lookback rules**?',
    '**AWS Cost Categories** (rule-based account/tag/service grouping + **Split Charge Rules** + up to 12-month retroactive application!)',
    [
      'User-Defined Cost Allocation Tags alone (`cannot proportionally split one shared resource 40/35/25% and never backfill 12 months!`)',
      'Creating 60 separate standalone root payer accounts (`loses volume discounts & RI sharing`)',
      'AWS Systems Manager Parameter Store string lists',
    ],
    '**AWS Cost Categories** let Finance build rule-based dimensions over Accounts, Tags, Services, and Charge Types, define **Split Charge Rules** (proportional, fixed, or even allocation of shared platform/network costs across business units!), and backfill **up to 12 prior months**!',
    [
      'a single resource tag `CostCenter` holds only one string value (cannot split 40%/35%/25%) and never applies retroactively.',
      'breaking up AWS Organizations forfeits Consolidated Billing volume tiers and shared Savings Plans.',
      'Parameter Store has zero integration with Cost Explorer or CUR billing allocation.',
    ],
    () => 40 + 35 + 25 === 100),

  mk(4, 'SAA4.5', 'SAA6', 'foundational',
    'A startup architect is designing a brand-new greenfield architecture (`ALB + ECS Fargate + Aurora Serverless v2 + S3 + CloudFront`) that has **zero deployed AWS resources yet**, and the VP of Engineering asks for a shareable public URL showing itemized monthly AWS cost estimates across `us-east-1` vs `eu-west-1` before writing Terraform. Which free public tool builds this estimate?',
    '**AWS Pricing Calculator** (`calculator.aws` — models greenfield/proposed AWS services and shares itemized estimate links)',
    [
      'AWS Cost Explorer (`requires historical/active account billing data, cannot price unbuilt services from scratch`)',
      'AWS Billing Conductor (`customizes pro-forma multi-tenant MSP billing rates`)',
      'Amazon CloudWatch Billing Alarms (`triggers only after live charges accrue`)',
    ],
    '**AWS Pricing Calculator** is a free, web-based tool (`no AWS account login required!`) for modeling unbuilt workloads, comparing Regions and Savings Plan options, and exporting/sharing itemized architecture estimates.',
    [
      'Cost Explorer analyzes past usage and 12-month trends of *already running* workloads.',
      'Billing Conductor generates custom pro-forma pricing rates for MSP/chargeback partners rather than estimating greenfield specs.',
      'CloudWatch alarms fire only after real dollars are spent.',
    ]),

  mk(4, 'SAA4.5', 'SAA6', 'moderate',
    'A Managed Service Provider (`MSP`) manages 40 client member accounts inside one AWS Organization (`benefiting from enterprise volume discounts`), yet must present each client with a **custom pro-forma Cost Explorer / CUR view** reflecting **client-specific custom markup/discount rates and isolated RI/Savings Plan billing groups** without exposing the MSP private wholesale AWS discounts! Which service is built specifically for this?',
    '**AWS Billing Conductor** (creates isolated Billing Groups, Custom Pricing Plans, and pro-forma Cost Explorer/CUR views)',
    [
      'Giving all 40 clients IAM access to the Management Account Cost Explorer (`exposes MSP wholesale margins & other clients!`)',
      'AWS Artifact (`compliance PDFs`)',
      'Amazon Inspector (`CVE vulnerability scans`)',
    ],
    '**AWS Billing Conductor** lets MSPs and chargeback enterprises group member accounts into mutually exclusive **Billing Groups** (`isolating RI/SP sharing inside each group`), apply **Pricing Rules** (custom markups/discounts) and **Custom Line Items** (management fees/credits), and render accurate pro-forma Cost Explorer + CUR bills per tenant!',
    [
      'Management Account Cost Explorer exposes raw wholesale AWS rates and breaks multi-client confidentiality.',
      'Artifact provides SOC/ISO audit documents rather than custom pro-forma billing.',
      'Inspector scans software packages for vulnerabilities.',
    ]),

  mk(4, 'SAA4.5', 'SAA6', 'moderate',
    'An engineering team runs **Amazon EKS (`Kubernetes`)** where 15 internal product teams share the same multi-tenant EC2/Fargate Kubernetes clusters. Standard EC2 billing shows total node cost, making it hard to see **how much CPU and RAM dollar cost each Kubernetes `namespace`, `cluster`, and `pod` actually consumed** right inside **AWS Cost Explorer and CUR**! Which native AWS integration surfaces pod/namespace costs without third-party SaaS fees?',
    'Enable AWS Split Cost Allocation Data for Amazon EKS (pod CPU/RAM usage exported into CUR & Cost Explorer)',
    [
      'Deploy 15 completely separate EKS control planes (`15 * $73/mo = $1,095/mo` extra control-plane fees + idle node waste!)',
      'Tag the shared VPC Internet Gateway with all 15 team names',
      'Enable S3 Server Access Logging on the EKS node AMI bucket',
    ],
    '**AWS Split Cost Allocation Data** (`for Amazon EKS and Amazon ECS`) ingests container-level vCPU and memory requests/usage (via CloudWatch Container Insights / Kubecost-compatible metrics) and splits shared EC2 instance costs **down to individual Kubernetes namespaces, workloads, and labels** directly inside **CUR 2.0 and Cost Explorer** at `$0` extra billing-feature cost!',
    [
      'spinning up 15 isolated EKS clusters adds `$1,095+/mo` in control-plane charges plus fragmented unused node headroom.',
      'an Internet Gateway tag holds 1 value per key and has zero visibility into Kubernetes pod scheduling.',
      'S3 access logs cannot attribute shared EC2 CPU/RAM across Kubernetes namespaces.',
    ],
    () => 15 * 73 === 1095),
];

module.exports = { SAA_ITEMS_D4 };
