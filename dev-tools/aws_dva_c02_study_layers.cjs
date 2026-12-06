'use strict';

// Study Layers for AWS Certified Developer - Associate (DVA-C02) (`aws-dva-c02-foundation-pilot`):
// 4 quickReference, 30 glossary, 6 playbooks, 4 unique unscored AWS Developer workshops,
// 20 source-reviewed-editorial-pass flashcards (back >= 80c), 4 memoryAids,
// 20 topicDiagnosticRoutes, 10 studySessionPlans, 4 spacedReviewPlans,
// 4 unitReviewRoutes, 3 reviewLadders, 3 practiceForms.

const { AWS_DVA_UNITS, AWS_DVA_TOPICS } = require('./aws_dva_c02_blueprint.cjs');

function buildAwsDvaStudyLayers({ items, chapters }) {
  const byTopic = (tid) => items.filter((it) => it.topicId === tid).map((it) => it.id);

  const quickReference = [
    {
      id: 'dva-qr-01',
      unitId: AWS_DVA_UNITS[0].id,
      title: 'D1 Quick Reference: Lambda Concurrency, API Gateway Caps, DynamoDB RCU/WCU & SQS/Kinesis Math',
      formulas: [
        'Lambda Concurrency = RPS x Average Duration (sec) | Keep >= 100 unreserved regional units',
        'DynamoDB RCU = ceil(ItemSizeKB / 4) x Reads/s [EC x0.5 | SC x1 | TX x2]',
        'DynamoDB WCU = ceil(ItemSizeKB / 1) x Writes/s [Std x1 | TX x2] | Partition Max = 1,000 WCU / 3,000 RCU',
        'SQS Minimum Visibility Timeout = 6 x Lambda Function Timeout | FIFO = 300 TPS (3,000 w/ 10-msg batch)',
        'Kinesis Shards In = max(ceil(KBps / 1024), ceil(RecPerSec / 1000)) | Out = 2 MB/s shared (or 2 MB/s/consumer EFO)',
      ],
      decisionRules: [
        'API Gateway: HTTP API (cheap JWT proxy) · REST API (WAF/Cache/VTL/Usage Plans) · WebSocket (@connections push).',
        'DynamoDB Indexes: GSI (anytime, new PK, EC only, separate RCU/WCU) · LSI (at creation, same PK, SC supported).',
        'Workflows & Containers: Step Functions Standard (1 yr, callbacks) vs. Express (<5m, 100k/s) · ECS Execution Role (ECR) vs. Task Role (App).',
      ],
      cautions: [
        'Always round DynamoDB item sizes UP to the next 4 KB (reads) or 1 KB (writes) boundary before multiplying by RPS/WPS.',
        'API Gateway sync limit is 29s and sync Lambda payload cap is 6 MB—go async (202 + SQS) or use S3 Presigned URLs.',
      ],
    },
    {
      id: 'dva-qr-02',
      unitId: AWS_DVA_UNITS[1].id,
      title: 'D2 Quick Reference: IAM Precedence, STS Caps, Cognito OAuth2/JWT, KMS 4 KB Envelope & Secrets',
      formulas: [
        'IAM Evaluation: Explicit Deny > SCP ∩ Permissions Boundary ∩ Session Policy ∩ Identity/Resource Allow',
        'STS Limits: Direct AssumeRole = 15m-12h | Role Chaining = 1 hour (3,600s) hard cap | Revoke via aws:TokenIssueTime',
        'KMS Limits: Direct kms:Encrypt <= 4 KB | > 4 KB = Envelope Encryption (GenerateDataKey -> AES-GCM -> wipe Plaintext DEK)',
        'KMS Deletion Window = 7 to 30 days | S3 Bucket Keys cut SSE-KMS API calls & costs by up to 99%',
        'SSM Parameter Store: Standard = Free / 4 KB (10k max) | Advanced = Paid / 8 KB (100k max) | Always pass WithDecryption: true',
      ],
      decisionRules: [
        'Same account: Identity OR Resource Allow | Cross-account: BOTH Identity AND Resource Allow (+ sts:ExternalId for 3rd-party SaaS).',
        'Cognito: User Pool (Login/MFA/JWT; Auth Code + PKCE for SPAs) vs. Identity Pool (Temporary STS AWS credentials + Guest role).',
        'Secrets Mgr (native RDS auto-rotation via Alternating Users) vs. SSM Parameter Store (free hierarchical config flags).',
      ],
      cautions: [
        'When OAuth Scopes are configured on API Gateway Cognito Authorizer, you MUST pass the Access Token (not the ID Token).',
        'Cached Lambda Authorizers apply stage-wide—return a wildcard stage Resource ARN or sibling methods get HTTP 403!',
      ],
    },
    {
      id: 'dva-qr-03',
      unitId: AWS_DVA_UNITS[2].id,
      title: 'D3 Quick Reference: CodeBuild, CodeDeploy Rollout Timing, CodePipeline, CFN, SAM, CDK & Beanstalk',
      formulas: [
        'CodeBuild Phases: install -> pre_build -> build -> post_build (+ unconditional finally) | CodeArtifact token <= 12h',
        'CodeDeploy Linear Total Time = (ceil(100 / StepPct) - 1) x IntervalMinutes (e.g., 10% every 2m = 9 x 2 = 18m)',
        'CodeDeploy EC2 MinHealthyHosts: Max Offline = TotalHosts - ceil(TotalHosts x MinHealthyPct)',
        'CloudFormation StackSets: Concurrent = floor(Accounts x MaxConcurrentPct) | Halts when Failures > floor(Accounts x TolerancePct)',
        'Elastic Beanstalk Peak Hosts: Rolling+Batch = N + BatchSize | Immutable = 2N | Rolling = N (live dips to N - Batch)',
      ],
      decisionRules: [
        'Callback APIs: CodeDeploy Lambda/ECS hooks -> codedeploy:PutLifecycleEventHookExecutionStatus | CodePipeline Lambda -> codepipeline:PutJobSuccessResult.',
        'CloudFormation Protections: DeletionPolicy (on delete) · Termination Protection (blocks delete) · Stack Policy (blocks update replace).',
        'SAM (`AWS::Serverless-2016-10-31`) uses `sam build --use-container`; CDK (`L1/L2/L3`) runs `bootstrap -> synth -> diff -> deploy`.',
      ],
      cautions: [
        'Cross-account CodePipeline S3 Artifact Stores MUST use a KMS Customer Managed Key (never default aws/s3).',
        'Never embed a production RDS database inside an Elastic Beanstalk environment—provision RDS externally!',
      ],
    },
    {
      id: 'dva-qr-04',
      unitId: AWS_DVA_UNITS[3].id,
      title: 'D4 Quick Reference: CloudWatch EMF, X-Ray Sampling, Caching Ratios, Backoff & Lambda/S3 Tuning',
      formulas: [
        'X-Ray Default Sampling = 1 req/s Reservoir + 5% of remaining RPS (201 RPS -> 1 + 0.05 x 200 = 11 traced)',
        'Cache Origin Load = TotalRPS x (1 - HitRatio) | Drop from 95% to 50% hit ratio = 10x origin DB spike!',
        'Exponential Backoff = min(Cap, Base x 2^attempt) + Randomized Full Jitter | Retry Budget ~10% healthy RPS',
        'Lambda Compute: 1 full vCPU = 1,769 MB RAM | GB-Seconds = (MemMB / 1024) x (DurationMs / 1000) x Invocations',
        'S3 Scaling: Multipart Parts = ceil(TotalMB / PartMB) [min 5 MB/part] | Prefix = 3,500 PUT/s & 5,500 GET/s',
      ],
      decisionRules: [
        'CloudWatch: EC2 RAM/Disk -> Unified Agent | Zero-overhead Lambda custom metrics -> EMF | Ad-hoc p95 -> Logs Insights.',
        'X-Ray: Annotations (indexed, max 50) vs. Metadata (unindexed JSON) | Error=4xx, Fault=5xx, Throttle=429.',
        'Resilience: Retry 429/5xx only · Idempotency Key (DDB conditional Put) · ALB 502 -> set backend keepAliveTimeout > 60s.',
      ],
      cautions: [
        'DynamoDB BatchWriteItem returns HTTP 200 OK even when items throttle—ALWAYS loop and retry `UnprocessedItems`!',
        'Redis `volatile-lru` throws OOM if keys lack TTLs—assign TTLs or switch eviction policy to `allkeys-lru`.',
      ],
    },
  ];

  const glossary = [
    { term: 'Lambda Provisioned Concurrency', definition: 'Pre-initialized pool of warm Lambda execution environments bound to a published version or alias to eliminate INIT cold-start latency during traffic spikes.', unitId: AWS_DVA_UNITS[0].id },
    { term: 'Lambda Event Source Mapping', definition: 'AWS-managed poller reading batches from SQS, Kinesis, DynamoDB Streams, or MSK and synchronously invoking Lambda with partial-batch (`ReportBatchItemFailures`) and bisection controls.', unitId: AWS_DVA_UNITS[0].id },
    { term: 'API Gateway Stage Variables', definition: 'Key-value deployment parameters scoped to an API Gateway stage (`${stageVariables.lambdaAlias}`) enabling one API definition to target separate dev, qa, and prod backend aliases.', unitId: AWS_DVA_UNITS[0].id },
    { term: 'VTL Mapping Template', definition: 'Apache Velocity Template Language script inside API Gateway REST non-proxy integrations that reshapes headers, parameters, and JSON/XML bodies without invoking Lambda.', unitId: AWS_DVA_UNITS[0].id },
    { term: 'DynamoDB RCU & WCU', definition: 'Provisioned throughput units where 1 strongly consistent RCU reads 4 KB/sec (0.5 RCU eventual, 2x transactional) and 1 WCU writes 1 KB/sec (2x transactional), always rounding item sizes up.', unitId: AWS_DVA_UNITS[0].id },
    { term: 'Global vs. Local Secondary Index', definition: 'A GSI can be added anytime with a new Partition Key and separate capacity (eventual consistency only), whereas an LSI must be defined at creation sharing the base Partition Key with strong consistency support.', unitId: AWS_DVA_UNITS[0].id },
    { term: 'SQS Visibility Timeout', definition: 'Period during which a received SQS message stays hidden from competing consumers while being processed; AWS recommends setting it to at least 6x the polling Lambda’s timeout.', unitId: AWS_DVA_UNITS[0].id },
    { term: 'Kinesis Enhanced Fan-Out (EFO)', definition: 'Dedicated HTTP/2 push subscription giving each registered Kinesis Data Streams consumer its own 2 MB/sec read throughput per shard at ~70 ms delivery latency.', unitId: AWS_DVA_UNITS[0].id },
    { term: 'Step Functions waitForTaskToken', definition: 'Callback integration pattern pausing a Standard Workflow at zero compute cost until an external worker invokes `SendTaskSuccess` or `SendTaskFailure` with the passed token.', unitId: AWS_DVA_UNITS[0].id },
    { term: 'ECS Task Execution vs. Task Role', definition: 'The Task Execution Role authorizes the ECS agent to pull ECR images, push logs, and inject startup secrets; the Task Role authorizes running container code to call AWS APIs like DynamoDB.', unitId: AWS_DVA_UNITS[0].id },
    { term: 'IAM Permissions Boundary', definition: 'Managed policy attached to an IAM user or role capping its maximum effective permissions (intersection of identity policy and boundary) to block privilege escalation without granting standalone access.', unitId: AWS_DVA_UNITS[1].id },
    { term: 'AWS STS ExternalId', definition: 'Unique customer-specific trust policy condition (`sts:ExternalId`) protecting cross-account IAM roles assumed by third-party SaaS vendors against Confused Deputy attacks.', unitId: AWS_DVA_UNITS[1].id },
    { term: 'AWS Signature Version 4 (SigV4)', definition: 'Cryptographic HTTP request signing protocol deriving date/region/service-scoped HMAC-SHA256 signing keys with UTC timestamps (requiring NTP sync) without transmitting the secret key.', unitId: AWS_DVA_UNITS[1].id },
    { term: 'Cognito User Pool vs. Identity Pool', definition: 'User Pools handle customer sign-up, MFA, and OIDC/OAuth 2.0 JWT issuance; Identity Pools exchange tokens or guest sessions for temporary AWS STS IAM credentials.', unitId: AWS_DVA_UNITS[1].id },
    { term: 'OAuth 2.0 Authorization Code + PKCE', definition: 'Recommended browser/mobile OAuth flow binding a random per-login `code_verifier` and SHA-256 `code_challenge` to prevent authorization code interception without shipping a client secret.', unitId: AWS_DVA_UNITS[1].id },
    { term: 'KMS Envelope Encryption', definition: 'Two-tier cryptographic pattern using `kms:GenerateDataKey` to encrypt payloads larger than 4 KB locally with a plaintext DEK, erasing the plaintext DEK from RAM, and storing the encrypted DEK.', unitId: AWS_DVA_UNITS[1].id },
    { term: 'KMS Encryption Context', definition: 'Optional non-secret key-value Additional Authenticated Data (AAD) cryptographically bound to KMS ciphertext so decryption fails unless the exact same context is supplied.', unitId: AWS_DVA_UNITS[1].id },
    { term: 'S3 Bucket Keys', definition: 'S3 SSE-KMS optimization deriving short-lived bucket-level keys inside S3 from your KMS CMK to cut S3-to-KMS API traffic and billing by up to 99%.', unitId: AWS_DVA_UNITS[1].id },
    { term: 'CloudFront Origin Access Control (OAC)', definition: 'Modern SigV4 edge-to-S3 authentication mechanism restricting private S3 buckets (including SSE-KMS buckets) exclusively to authorized CloudFront distributions.', unitId: AWS_DVA_UNITS[1].id },
    { term: 'CodeBuild buildspec.yml', definition: 'YAML build specification defining `install`, `pre_build`, `build`, `post_build`, and `finally` commands alongside `env.secrets-manager`, `reports`, `cache`, and `artifacts`.', unitId: AWS_DVA_UNITS[2].id },
    { term: 'CodeDeploy appspec.yml', definition: 'Deployment specification controlling EC2 In-Place/Blue-Green file mappings and lifecycle hooks, or Lambda/ECS traffic-shifting hooks (`BeforeAllowTraffic` / `AfterAllowTraffic`).', unitId: AWS_DVA_UNITS[2].id },
    { term: 'CodePipeline KMS Artifact Store', definition: 'Encrypted S3 bucket shuttling zipped stage artifacts across CodePipeline actions; cross-account pipelines strictly require a KMS Customer Managed Key rather than default `aws/s3`.', unitId: AWS_DVA_UNITS[2].id },
    { term: 'CloudFormation Drift Detection', definition: 'Audit capability inspecting live AWS resource properties against expected CloudFormation stack template definitions to reveal manual out-of-band console edits.', unitId: AWS_DVA_UNITS[2].id },
    { term: 'CloudFormation Stack Policy', definition: 'JSON policy attached to a stack protecting critical stateful resources like RDS databases from accidental `Update:Replace` or `Update:Delete` actions during stack updates.', unitId: AWS_DVA_UNITS[2].id },
    { term: 'AWS SAM & AWS CDK', definition: 'SAM (`Transform: AWS::Serverless-2016-10-31`) streamlines serverless YAML/local Docker testing; CDK compiles TypeScript/Python L1/L2/L3 constructs into standard CloudFormation templates.', unitId: AWS_DVA_UNITS[2].id },
    { term: 'CloudWatch Embedded Metric Format (EMF)', definition: 'Structured JSON logging specification allowing high-throughput Lambda functions to emit up to 100 custom CloudWatch metrics asynchronously via stdout with zero API latency.', unitId: AWS_DVA_UNITS[3].id },
    { term: 'X-Ray Annotations vs. Metadata', definition: 'Annotations are indexed key-value pairs (max 50/trace) searchable in X-Ray filter expressions and Groups; Metadata holds arbitrary non-indexed JSON diagnostic objects.', unitId: AWS_DVA_UNITS[3].id },
    { term: 'Cache Stampede (Thundering Herd)', definition: 'Origin database overload occurring when hundreds of concurrent callers miss a hot expired cache key simultaneously; mitigated via TTL jitter, early refresh, or request coalescing.', unitId: AWS_DVA_UNITS[3].id },
    { term: 'Exponential Backoff with Full Jitter', definition: 'Transient-fault retry pattern doubling max wait per attempt (`min(cap, base * 2^n)`) and choosing a random delay in `[0, maxDelay]` to prevent synchronized retry storms.', unitId: AWS_DVA_UNITS[3].id },
    { term: 'Amazon RDS Proxy', definition: 'Fully managed database connection pooler sitting between serverless Lambda fleets and RDS/Aurora to absorb connection spikes and cut failover disruption times by up to 66%.', unitId: AWS_DVA_UNITS[3].id },
  ];

  const misconceptionRemediationPlaybooks = [
    {
      id: 'dva-pb-01',
      unitId: AWS_DVA_UNITS[0].id,
      title: 'Fixing DynamoDB Capacity Rounding, GSI Back-Pressure, and Lambda Concurrency Misconceptions',
      misconception: 'Forgetting ceiling rounding on DynamoDB RCU/WCU, assuming Scan FilterExpressions cut RCUs, or assuming Reserved Concurrency removes Lambda cold starts.',
      remediationSteps: [
        'Always apply `Math.ceil` FIRST: `RCU = ceil(KB/4)` (x0.5 EC, x1 SC, x2 TX) and `WCU = ceil(KB/1)` (x1 Std, x2 TX); switch `Scan + FilterExpression` to `Query + KeyConditionExpression`.',
        'Check GSI provisioned WCUs whenever a low-utilization DynamoDB base table throws `ProvisionedThroughputExceededException`—under-provisioned GSIs back-pressure base writes.',
        'Separate Lambda concurrency levers: **Reserved Concurrency** caps scaling (leaving >=100 unreserved in account); **Provisioned Concurrency** / Java **SnapStart** eliminates cold starts.',
      ],
      practiceItemIds: [...byTopic('1.1').slice(0, 2), ...byTopic('1.3').slice(0, 4)],
    },
    {
      id: 'dva-pb-02',
      unitId: AWS_DVA_UNITS[0].id,
      title: 'Eliminating SQS/Kinesis Sizing, API Gateway Proxy 502, and ECS Role Confusions',
      misconception: 'Setting SQS visibility timeout equal to Lambda timeout, splitting one SQS queue across 3 independent microservices, or putting ECR permissions on the ECS Task Role.',
      remediationSteps: [
        'Size SQS Visibility Timeout to `>= 6x` Lambda timeout and enable `ReportBatchItemFailures`; use SNS -> multiple SQS queues (with Filter Policies) for 1-to-many fan-out.',
        'Size Kinesis shards by `max(ceil(KBps/1024), ceil(Rec/1000))` and turn on **Enhanced Fan-Out** whenever multiple consumers outgrow the shared 2 MB/s per-shard read cap.',
        'Return `{ statusCode, body: JSON.stringify(...) }` (with CORS headers) from Lambda Proxy integrations, and split ECS permissions cleanly: **Task Execution Role** (ECR/Logs/Secrets) vs. **Task Role** (app SDK).',
      ],
      practiceItemIds: [...byTopic('1.2').slice(0, 2), ...byTopic('1.4').slice(0, 2), ...byTopic('1.5').slice(0, 2)],
    },
    {
      id: 'dva-pb-03',
      unitId: AWS_DVA_UNITS[1].id,
      title: 'Mastering IAM Precedence, STS Role-Chaining Caps, and Cognito Token Boundaries',
      misconception: 'Assuming IAM identity Allow works across accounts alone, expecting chained roles to last 12 hours, or sending Cognito ID Tokens to OAuth-scoped API Gateway methods.',
      remediationSteps: [
        'Verify IAM evaluation order: Explicit Deny ALWAYS wins; cross-account requires BOTH identity and resource Allow; Permissions Boundaries intersect without granting standalone access.',
        'Remember STS hard caps: Role Chaining caps at **1 hour (3,600s)**, S3 Presigned URLs die when their signer’s STS token expires, and third-party SaaS roles require `sts:ExternalId`.',
        'Distinguish Cognito pools & tokens: User Pool -> JWT (`Auth Code + PKCE` for SPAs; **Access Token** when OAuth Scopes are checked on API Gateway); Identity Pool -> temporary STS IAM credentials.',
      ],
      practiceItemIds: [...byTopic('2.1').slice(0, 2), ...byTopic('2.2').slice(0, 2), ...byTopic('2.3').slice(0, 2)],
    },
    {
      id: 'dva-pb-04',
      unitId: AWS_DVA_UNITS[1].id,
      title: 'Stopping KMS 4 KB Direct Errors, Missing Key Policies, and Cached Lambda Authorizer 403s',
      misconception: 'Calling `kms:Encrypt` on >4 KB files, assuming IAM `kms:Decrypt` works without a KMS Key Policy, or returning a single-method `methodArn` from a cached Lambda Authorizer.',
      remediationSteps: [
        'Use **Envelope Encryption** (`kms:GenerateDataKey`, local AES-GCM, wipe Plaintext DEK, store CiphertextBlob) for any payload > 4 KB, and enable **S3 Bucket Keys** on busy SSE-KMS buckets.',
        'Always verify the KMS **Key Policy** delegates to the account root or names the role, and include `WithDecryption: true` when fetching SSM `SecureString` parameters.',
        'When enabling policy caching on an API Gateway **Lambda Authorizer**, return a stage-wide wildcard Resource ARN so cached policies do not return 403 on sibling HTTP methods.',
      ],
      practiceItemIds: [...byTopic('2.4').slice(0, 3), ...byTopic('2.5').slice(0, 3)],
    },
    {
      id: 'dva-pb-05',
      unitId: AWS_DVA_UNITS[2].id,
      title: 'Preventing CodeDeploy Hook Stalls, Cross-Account KMS Pipeline Failures & CloudFormation Update Traps',
      misconception: 'Expecting CodeDeploy Lambda hooks to succeed on HTTP 200 alone, using default `aws/s3` encryption for cross-account CodePipeline, or relying on Termination Protection during `UpdateStack`.',
      remediationSteps: [
        'Remember exact callback APIs: CodeDeploy hooks MUST invoke `codedeploy:PutLifecycleEventHookExecutionStatus`; CodePipeline Lambda actions MUST invoke `codepipeline:PutJobSuccessResult`.',
        'Compute CodeDeploy Linear rollout time as `(ceil(100/step) - 1) * interval`, and always encrypt cross-account CodePipeline S3 Artifact Stores with a **KMS CMK**.',
        'Protect stateful CloudFormation resources cleanly: **Stack Policy** blocks `Update:Replace`, **DeletionPolicy** protects on `DeleteStack`, and **Drift Detection** catches manual console edits.',
      ],
      practiceItemIds: [...byTopic('3.2').slice(0, 2), ...byTopic('3.3').slice(0, 2), ...byTopic('3.4').slice(0, 2)],
    },
    {
      id: 'dva-pb-06',
      unitId: AWS_DVA_UNITS[3].id,
      title: 'Eliminating X-Ray Annotation/Metadata Swaps, Cache Stampedes, ALB 502 Races & Lambda Memory Myths',
      misconception: 'Searching X-Ray Metadata instead of Annotations, ignoring DynamoDB `BatchWriteItem` `UnprocessedItems`, setting Node `keepAliveTimeout < 60s`, or assuming lowest Lambda RAM is cheapest.',
      remediationSteps: [
        'Keep observability sharp: CloudWatch **EMF** for zero-latency Lambda metrics; X-Ray **Annotations** for searchable filters (vs. unindexed Metadata); **UDP 2000** sidecar in ECS Fargate.',
        'Prevent production failure cascades: retry ONLY 429/5xx with **Exponential Backoff + Jitter** and **Retry Budgets**, enforce **Idempotency Keys**, loop over DynamoDB `UnprocessedItems`, and keep backend `keepAliveTimeout > 60s` behind ALBs.',
        'Run **AWS Lambda Power Tuning** (`1,769 MB = 1 vCPU`) and switch to `arm64`, pool Aurora connections with **RDS Proxy**, and spread >5,500 GET/s S3 workloads across multiple prefixes.',
      ],
      practiceItemIds: [...byTopic('4.1').slice(0, 1), ...byTopic('4.2').slice(0, 2), ...byTopic('4.4').slice(0, 2), ...byTopic('4.5').slice(0, 1)],
    },
  ];

  const constructedResponseWorkshops = [
    {
      id: 'dva-ws-01-serverless-capacity-event-design',
      title: 'Workshop 1: Serverless Capacity Sizing (Lambda, DynamoDB RCU/WCU, SQS Visibility & Kinesis Shards)',
      chapterId: 'dva-ch-01',
      unitId: AWS_DVA_UNITS[0].id,
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 15,
      prompt: 'An e-commerce backend expects peak demand of 250 API requests/second handled by a Python Lambda averaging 400 ms duration, writing 25 standard 3.2 KB invoice records/sec and performing 20 strongly consistent 10 KB reads/sec on DynamoDB. Order confirmation events flow through SQS to a 45-second timeout Lambda worker, while clickstream telemetry ingests 2,500 KB/sec at 1,500 records/sec into Kinesis Data Streams read by 4 independent analytics apps. Draft an exact quantitative capacity and resilience blueprint.',
      stimulus: 'Lambda: 250 RPS @ 400ms | DynamoDB: 25 WPS @ 3.2 KB, 20 SC RPS @ 10 KB | SQS Worker timeout: 45s | Kinesis: 2,500 KB/s & 1,500 rec/s, 4 consumers.',
      taskParts: [
        'Calculate exact Lambda steady-state concurrency, DynamoDB Provisioned WCUs and strongly consistent RCUs, and recommend how to prevent hot-partition throttling.',
        'Specify the recommended minimum SQS Visibility Timeout for the 45-second Lambda consumer and the exact Event Source Mapping flag to avoid reprocessing succeeded records in a 10-message batch.',
        'Calculate the minimum Kinesis Data Streams shard count for ingestion and explain how to give all 4 independent analytics consumers dedicated 2 MB/s read throughput.',
      ],
      planningFrame: [
        { step: '1. Lambda & DynamoDB Math', guidance: 'Lambda concurrency = 250 * 0.4 = 100 environments (use global-scope SDK init + Provisioned Concurrency on alias if zero cold starts needed). DDB WCU = ceil(3.2/1) * 25 = 4 * 25 = 100 WCUs. DDB Strong RCU = ceil(10/4) * 20 = 3 * 20 = 60 RCUs. Use high-cardinality OrderId/CustomerId PK!' },
        { step: '2. SQS Resilience', guidance: 'Minimum SQS Visibility Timeout = 6 * 45s = 270 seconds. Enable FunctionResponseTypes: [ReportBatchItemFailures] so the handler returns only failed message IDs in batchItemFailures while SQS deletes succeeded items, plus configure a DLQ with maxReceiveCount.' },
        { step: '3. Kinesis Shards & EFO', guidance: 'Kinesis shards = max(ceil(2500 / 1024), ceil(1500 / 1000)) = max(3, 2) = 3 shards. Standard shared polling splits 2 MB/s per shard across 4 consumers (0.5 MB/s each)—register all 4 consumers with Enhanced Fan-Out (HTTP/2) for dedicated 2 MB/s per shard per consumer (24 MB/s aggregate).' },
      ],
      sampleOutline: [
        'Lambda & DynamoDB Capacity Sizing: Steady-state Lambda demand requires `250 * 0.4 = 100` concurrent execution environments (initialize DynamoDB/SDK clients in global scope outside the handler to reuse connections across warm invokes). DynamoDB requires `ceil(3.2 / 1) * 25 = 100 WCUs` for standard 3.2 KB writes and `ceil(10 / 4) * 20 = 60 RCUs` for 10 KB strongly consistent reads. Design a high-cardinality Partition Key (such as `OrderId` or `CustomerId`) rather than low-cardinality status flags to stay well below the 1,000 WCU / 3,000 RCU single-partition ceiling.',
        'SQS Event Source Mapping Tuning: Set the SQS queue Visibility Timeout to at least `6 * 45 = 270 seconds` so retries never collide with active workers. Enable `ReportBatchItemFailures` on the Lambda Event Source Mapping so the handler returns only individual failed `itemIdentifier` IDs rather than reprocessing all 9 succeeded messages in a 10-message batch, backed by a Dead-Letter Queue (`maxReceiveCount`) for poison-pill isolation and native DLQ redrive.',
        'Kinesis Shards & Enhanced Fan-Out: Compute ingestion shards as `max(ceil(2500 / 1024), ceil(1500 / 1000)) = max(3, 2) = 3 shards`. Because standard shared `GetRecords` polling divides each shard’s 2 MB/s read cap across all 4 consumers (`0.5 MB/s` per shard each), register all 4 analytics consumers with **Enhanced Fan-Out (EFO)** so each receives a dedicated 2 MB/s HTTP/2 push pipe per shard with ~70 ms latency.',
      ],
      commonPitfalls: [
        'Forgetting `Math.ceil` on 3.2 KB DynamoDB writes (`80 WCUs` instead of `100 WCUs`) or 10 KB reads (`50 RCUs` instead of `60 RCUs`).',
        'Sizing Kinesis shards by record rate alone (`2 shards`) while overlooking the `2,500 KB/s` bandwidth ceiling (`3 shards`).',
      ],
      successCriteria: [
        'Lambda concurrency (100), DynamoDB WCUs (100), and strong RCUs (60) with ceiling rounding are exact.',
        '270-second SQS Visibility Timeout (6x) and `ReportBatchItemFailures` + DLQ are specified.',
        '3 Kinesis shards and Enhanced Fan-Out dedicated 2 MB/s HTTP/2 consumer pipes are justified.',
      ],
    },
    {
      id: 'dva-ws-02-zero-trust-auth-crypto-design',
      title: 'Workshop 2: Zero-Trust Auth & Crypto Architecture (Cognito PKCE, STS Cross-Account, KMS Envelope & Secrets)',
      chapterId: 'dva-ch-02',
      unitId: AWS_DVA_UNITS[1].id,
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 15,
      prompt: 'A fintech team builds a browser SPA calling an API Gateway REST API (enforcing custom OAuth scope `ledger/write`) and uploading 500 KB encrypted customer statements directly to Amazon S3 from the browser, while a third-party SaaS compliance tool reads CloudWatch metrics via a cross-account IAM role. Backend Lambdas read an auto-rotating Aurora password at 500 RPS and encrypt 65 KB JSON records locally before saving to DynamoDB. Draft a zero-trust security architecture.',
      stimulus: 'Browser SPA (no client secret) -> API Gateway (OAuth scope) + direct S3 upload | 3rd-party SaaS cross-account role | 500 RPS Lambda RDS password + 65 KB KMS crypto.',
      taskParts: [
        'Design the Cognito authentication and authorization flow (User Pool vs. Identity Pool, OAuth 2.0 grant for the SPA, and which exact JWT token must be passed to the scoped API Gateway method).',
        'Protect the third-party SaaS cross-account IAM role against Confused Deputy attacks, and design the KMS encryption pattern for 65 KB JSON payloads plus S3 high-throughput SSE-KMS cost control.',
        'Select the right secret store and Lambda caching optimization for the 500 RPS rotating Aurora password, plus the IAM safeguards enforcing TLS in transit and preventing SSRF on EC2 workers.',
      ],
      planningFrame: [
        { step: '1. Cognito SPA & Scopes', guidance: 'Use Cognito User Pool with OAuth 2.0 Authorization Code Grant + PKCE (never Implicit Grant or embedded client secrets!). Pass the Cognito Access Token (which carries `scope: ledger/write`, NOT the ID Token) to the API Gateway Cognito Authorizer. Exchange tokens via a Cognito Identity Pool for temporary STS credentials scoped to `s3://uploads/${cognito-identity.amazonaws.com:sub}/*`.' },
        { step: '2. STS & KMS Envelope', guidance: 'Require a unique `sts:ExternalId` condition in the SaaS cross-account trust policy. Because 65 KB > 4 KB direct `kms:Encrypt` limit, use KMS Envelope Encryption (`GenerateDataKey` -> local AES-256-GCM with tenant `EncryptionContext` -> wipe Plaintext DEK -> save CiphertextBlob + ciphertext), verify KMS Key Policy delegation, and enable S3 Bucket Keys to cut S3 SSE-KMS calls by up to 99%.' },
        { step: '3. Secrets & Guardrails', guidance: 'Store the Aurora password in AWS Secrets Manager with automatic Alternating Users rotation (`AWSCURRENT`/`AWSPENDING`) and cache locally inside Lambda via the AWS Parameters and Secrets Lambda Extension. Deny `aws:SecureTransport: false` on S3 and enforce IMDSv2 on EC2.' },
      ],
      sampleOutline: [
        'Cognito Federation & OAuth 2.0 Discipline: Authenticate browser SPA users against an Amazon Cognito User Pool using **Authorization Code Grant with PKCE** (`code_verifier`/`code_challenge`) so no client secret ships in browser JavaScript. Because the API Gateway method enforces the custom `ledger/write` OAuth scope, clients must transmit the **Cognito Access Token** (not the ID Token). For direct browser-to-S3 statement uploads, exchange the User Pool token through a **Cognito Identity Pool** for short-lived STS credentials restricted to each user’s own `${cognito-identity.amazonaws.com:sub}` prefix.',
        'Cross-Account Trust & KMS Envelope Encryption: Protect the third-party SaaS cross-account IAM role against Confused Deputy attacks by requiring a customer-unique `sts:ExternalId` in the Trust Policy condition (and remember chained `AssumeRole` sessions cap at 1 hour). For 65 KB JSON records exceeding the 4 KB direct `kms:Encrypt` ceiling, apply **KMS Envelope Encryption** (`kms:GenerateDataKey` + `EncryptionContext` AAD -> local AES-256-GCM -> immediately erase `Plaintext` DEK from RAM -> store `CiphertextBlob` with ciphertext), ensure the KMS Key Policy delegates to IAM/the role, and enable **S3 Bucket Keys** to cut SSE-KMS requests up to 99%.',
        'Secrets Rotation, Caching & Transport Guardrails: Store the Aurora credential in **AWS Secrets Manager** with automated **Alternating Users** rotation for zero-downtime password rollover, and attach the **AWS Parameters and Secrets Lambda Extension** so 500 RPS Lambda calls read from a local TTL cache instead of hammering Secrets Manager per invocation. Enforce HTTPS transit via an explicit S3 Bucket Policy Deny when `aws:SecureTransport` is `false`, and mandate **IMDSv2** on any supporting EC2 instances.',
      ],
      commonPitfalls: [
        'Sending the Cognito ID Token instead of the Access Token to an API Gateway method with OAuth Scopes configured (triggers HTTP 401).',
        'Attempting direct `kms:Encrypt` on 65 KB JSON or forgetting to erase the `Plaintext` DEK from memory after local encryption.',
      ],
      successCriteria: [
        'Auth Code + PKCE, Access Token for OAuth Scopes, and Identity Pool STS scoping are exact.',
        '`sts:ExternalId`, 65 KB Envelope Encryption with `EncryptionContext` + Key Policy, and S3 Bucket Keys are specified.',
        'Secrets Manager Alternating Users rotation, Lambda Extension caching, `aws:SecureTransport` Deny, and IMDSv2 are complete.',
      ],
    },
    {
      id: 'dva-ws-03-cicd-iac-safe-rollout',
      title: 'Workshop 3: Cross-Account CI/CD Pipeline, CodeDeploy Rollout Timing & CloudFormation/SAM Governance',
      chapterId: 'dva-ch-03',
      unitId: AWS_DVA_UNITS[2].id,
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 15,
      prompt: 'A platform team builds a cross-account AWS CodePipeline (Tools Account -> Production Account) that compiles Docker and Python SAM artifacts in CodeBuild, runs Unit Tests + SAST + License checks concurrently before Integration Tests, previews CloudFormation changes for manual Release Manager review, and deploys a Lambda alias via `CodeDeployDefault.LambdaLinear10PercentEvery2Minutes` with a `BeforeAllowTraffic` smoke test. Meanwhile, a production 10-instance Elastic Beanstalk web tier must deploy with zero capacity loss and peak at most 12 instances. Draft a deployment and IaC governance design.',
      stimulus: 'Cross-acct CodePipeline -> CodeBuild (Docker + SAM C-ext) -> 3 parallel tests then Integration -> CFN preview -> LambdaLinear10PercentEvery2Minutes + hook | Beanstalk 10 -> max 12.',
      taskParts: [
        'Specify the mandatory S3 Artifact Store encryption key for cross-account CodePipeline, the CodeBuild flags for Docker + Python Linux binaries, and the exact `runOrder` layout for the Test stage.',
        'Calculate the exact CodeDeploy Linear rollout duration, name the exact SDK API the `BeforeAllowTraffic` Lambda hook MUST invoke, and specify the two CodePipeline CloudFormation action modes for preview + approval.',
        'Protect production CloudFormation RDS databases against accidental `UpdateStack` replacement and manual console drift, and select the exact Elastic Beanstalk deployment policy + RDS coupling rule.',
      ],
      planningFrame: [
        { step: '1. Cross-Acct CI & Parallel Tests', guidance: 'Encrypt the CodePipeline S3 Artifact Store with a KMS Customer Managed Key (never default `aws/s3`) granting the Production Account role `kms:Decrypt`. Enable `PrivilegedMode: true` in CodeBuild for Docker builds and use `sam build --use-container` for Linux binary wheels. Set `runOrder: 1` on Unit, SAST, and License checks (parallel), and `runOrder: 2` on Integration Tests.' },
        { step: '2. Rollout Math & Callbacks', guidance: '`LambdaLinear10PercentEvery2Minutes` shifts 10% at t=0 and adds 10% across 9 subsequent 2-minute intervals = `(10 - 1) * 2 = 18` minutes total. The `BeforeAllowTraffic` Lambda hook MUST call `codedeploy:PutLifecycleEventHookExecutionStatus` (with CloudWatch Error Alarm rollback). In CodePipeline, use `CHANGE_SET_REPLACE` -> Manual Approval -> `CHANGE_SET_EXECUTE`.' },
        { step: '3. CFN Guards & Beanstalk', guidance: 'Attach a CloudFormation **Stack Policy** denying `Update:Replace`/`Update:Delete` on RDS (plus `DeletionPolicy: Retain/Snapshot` + Termination Protection) and schedule **Drift Detection** to catch manual console edits. On Elastic Beanstalk, pick **Rolling with additional batch** (batch size 2 -> `10 + 2 = 12` peak, zero capacity loss) and provision production RDS **externally** outside Beanstalk!' },
      ],
      sampleOutline: [
        'Cross-Account Pipeline & Build Hardening: Encrypt the CodePipeline S3 Artifact Store with a **KMS Customer Managed Key (CMK)** whose Key Policy authorizes the Production Account deployment role (default `aws/s3` keys cannot be shared cross-account). In CodeBuild, enable `PrivilegedMode: true` for Docker daemon builds, pull build tokens via `env.secrets-manager`, and run `sam build --use-container` to compile native Python C-extensions for Amazon Linux. Inside the Test stage, assign `runOrder: 1` to Unit Tests, SAST, and License Checks so all three execute in parallel, followed by `runOrder: 2` for Integration Tests.',
        'CodeDeploy Timing, Hook Callback & Change Sets: `CodeDeployDefault.LambdaLinear10PercentEvery2Minutes` completes in exactly **18 minutes** (`(10 - 1) * 2 = 18`, since the first 10% shifts at `t = 0`). The `BeforeAllowTraffic` smoke-test Lambda must explicitly invoke `codedeploy:PutLifecycleEventHookExecutionStatus` (`Succeeded` or `Failed`)—otherwise the deployment stalls until timeout—while a CloudWatch Error Alarm triggers automatic rollback. For Infrastructure-as-Code gating in CodePipeline, sequence `CHANGE_SET_REPLACE` -> `Manual Approval` (SNS) -> `CHANGE_SET_EXECUTE`.',
        'CloudFormation Database Guards & Elastic Beanstalk Policy: Attach a CloudFormation **Stack Policy** explicitly denying `Update:Replace` and `Update:Delete` on the production RDS resource (paired with `DeletionPolicy: Retain` and Stack Termination Protection), and run **Drift Detection** to catch out-of-band AWS Console changes. For the 10-instance Elastic Beanstalk app, select **Rolling with additional batch** (batch size 2 -> peak `12` instances, 100% live capacity, far cheaper than 20-instance `Immutable`) and always provision production RDS **externally** outside the Beanstalk environment lifecycle.',
      ],
      commonPitfalls: [
        'Computing 20 minutes instead of 18 minutes for `LambdaLinear10PercentEvery2Minutes` or confusing `codepipeline:PutJobSuccessResult` with `codedeploy:PutLifecycleEventHookExecutionStatus`.',
        'Relying on Termination Protection alone to block an `UpdateStack` RDS replacement (requires a Stack Policy) or leaving default `aws/s3` on cross-account CodePipeline.',
      ],
      successCriteria: [
        'Cross-account KMS CMK, `PrivilegedMode`, `--use-container`, and `runOrder: 1` / `runOrder: 2` are exact.',
        '18-minute linear timing, `codedeploy:PutLifecycleEventHookExecutionStatus`, and `CHANGE_SET_REPLACE` -> Approval -> `CHANGE_SET_EXECUTE` are accurate.',
        'CloudFormation Stack Policy + Drift Detection and Elastic Beanstalk `Rolling with additional batch` (12 peak) + external RDS are complete.',
      ],
    },
    {
      id: 'dva-ws-04-observability-resilience-tuning',
      title: 'Workshop 4: Observability, Cache Stampede Recovery, Retry Discipline & Lambda/S3/RDS Performance Tuning',
      chapterId: 'dva-ch-04',
      unitId: AWS_DVA_UNITS[3].id,
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 15,
      prompt: 'During a high-traffic product launch, a serverless checkout platform faces five production issues: (1) A 4,000 RPS Lambda calls `cloudwatch:PutMetricData` synchronously, adding latency; (2) X-Ray traces omit downstream `boto3` bars and cannot filter by `tenantTier`; (3) An ElastiCache flush drops hit ratio from 95% to 50% on 20,000 RPS while an ALB fronting Node.js ECS throws intermittent HTTP 502s; (4) A CPU-bound image Lambda runs 800 ms at 512 MB vs. 180 ms at 2,048 MB while 800 concurrent Lambdas exhaust Aurora connections; and (5) An S3 job uploads 2,048 MB videos and reads 20,000 GET/s under one prefix, throwing `503 Slow Down`. Draft a unified diagnostic and tuning plan.',
      stimulus: '4k RPS Lambda metrics | Missing X-Ray subsegments/filters | 20k RPS cache 95%->50% + ALB 502 | Lambda 512MB/800ms vs 2048MB/180ms + 800 Aurora conns | S3 2GB upload & 20k GET/s.',
      taskParts: [
        'Eliminate synchronous CloudWatch API latency and fix X-Ray SDK instrumentation, searchable filter fields, and ECS sidecar tracing.',
        'Quantify the exact RDS origin traffic surge when cache hit ratio drops from 95% to 50%, mitigate cache stampedes and ALB 502 keep-alive races, and design idempotent retry discipline.',
        'Compute GB-second costs at 512 MB vs. 2,048 MB per 1M invocations, resolve Aurora connection exhaustion, and calculate S3 Multipart part count (64 MB parts) and minimum prefixes for 20,000 GETs/sec.',
      ],
      planningFrame: [
        { step: '1. EMF & X-Ray Fixes', guidance: 'Replace synchronous `PutMetricData` with CloudWatch **Embedded Metric Format (EMF)** JSON printed to stdout. Patch `boto3`/HTTP clients via X-Ray SDK `patch_all()` (or ADOT Layer) to capture subsegments, store searchable `tenantTier` in **Annotations** (not Metadata!), and run the X-Ray/ADOT sidecar on UDP 2000 inside ECS Fargate tasks.' },
        { step: '2. Cache, ALB 502 & Retries', guidance: 'At 20,000 RPS: 95% hit = `1,000` RPS to RDS; 50% hit = `10,000` RPS (**10x surge**!). Mitigate cache stampedes with TTL jitter + request coalescing, switch Redis to `allkeys-lru` with TTLs, and raise Node.js `keepAliveTimeout` > 60s (e.g., 65s) to beat the ALB 60s idle timeout. Retry only 429/5xx with Exponential Backoff + Full Jitter, Retry Budgets, and DynamoDB Idempotency Keys.' },
        { step: '3. Lambda, RDS & S3 Math', guidance: 'Per 1M calls: 512 MB @ 800 ms = `0.5 * 0.8 * 1M = 400,000 GB-s`; 2,048 MB @ 180 ms = `2.0 * 0.18 * 1M = 360,000 GB-s` (4.4x faster AND 10% cheaper; also move to `arm64` Graviton2!). Deploy **Amazon RDS Proxy** to pool 800 Lambda connections. S3 2,048 MB / 64 MB = **32 parallel multipart parts** (+ `AbortIncompleteMultipartUpload` lifecycle), and 20,000 GET/s needs `ceil(20000 / 5500) = 4 prefixes`!' },
      ],
      sampleOutline: [
        'Zero-Overhead Metrics & X-Ray Repair: Replace synchronous `cloudwatch:PutMetricData` calls with **CloudWatch Embedded Metric Format (EMF)** JSON written to stdout so CloudWatch extracts custom metrics asynchronously at zero handler latency. Capture missing `boto3`/HTTP subsegments by instrumenting with the X-Ray SDK (`patch_all()`) or **ADOT Lambda Layer**, attach `tenantTier` as an indexed **X-Ray Annotation** (never non-indexed Metadata), and deploy the X-Ray/ADOT sidecar container listening on **UDP port 2000** in ECS Fargate tasks.',
        'Cache Surge, ALB 502 & Retry Resilience: Dropping ElastiCache hit ratio from 95% (`1,000` RPS to RDS) to 50% (`10,000` RPS to RDS) multiplies origin database load by **10x**; curb thundering herds with randomized TTL jitter and single-flight request coalescing. Fix intermittent ECS Node.js ALB 502 Bad Gateway races by configuring Node.js `keepAliveTimeout` to `65 seconds` (strictly greater than the ALB’s 60-second idle timeout). Enforce **Exponential Backoff with Full Jitter** and **Retry Budgets** exclusively on transient 429/5xx errors, backed by DynamoDB conditional `Idempotency-Key` checks.',
        'Lambda Power Tuning, RDS Proxy & S3 Throughput Math: Compute GB-seconds per 1,000,000 calls: `512 MB * 0.8s = 400,000 GB-s` vs. `2,048 MB * 0.18s = 360,000 GB-s` (crossing 1 full vCPU at 1,769 MB makes 2,048 MB simultaneously 4.4x faster and 10% cheaper—and migrating to `arm64` adds up to 34% further price-performance). Insert **Amazon RDS Proxy** in front of Aurora PostgreSQL to multiplex connections across 800 Lambda sandboxes. Upload 2,048 MB videos via **S3 Multipart Upload** (`2048 / 64 = 32 parallel resumable parts`, paired with a 7-day `AbortIncompleteMultipartUpload` Lifecycle rule) and spread reads across at least `ceil(20000 / 5500) = 4 S3 prefixes` to eliminate `503 Slow Down` throttling.',
      ],
      commonPitfalls: [
        'Putting searchable `tenantTier` into X-Ray Metadata instead of Annotations, or lowering Node.js `keepAliveTimeout` instead of raising it above ALB’s 60-second idle timeout.',
        'Assuming 512 MB is cheaper than 2,048 MB on CPU-bound Lambda or forgetting to divide 20,000 GET/s by 5,500 GET/s per S3 prefix.',
      ],
      successCriteria: [
        'CloudWatch EMF, X-Ray SDK/ADOT patching, Annotations vs. Metadata, and ECS UDP 2000 sidecar are exact.',
        '10x RDS origin surge (1,000 -> 10,000 RPS), Node.js `keepAliveTimeout > 60s`, and Jittered Backoff + Idempotency Keys are verified.',
        'Lambda 360k vs. 400k GB-s + `arm64`, RDS Proxy, 32 S3 Multipart parts + abort lifecycle, and 4 S3 prefixes are exact.',
      ],
    },
  ];

  const flashcards = [
    { id: 'dva-fc-01', unitId: AWS_DVA_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Contrast Lambda Reserved Concurrency vs. Provisioned Concurrency and state the Concurrency formula.', back: 'Concurrency = RPS x AvgDurationSec. Reserved Concurrency sets a hard cap and guaranteed slice (leaving >=100 unreserved in account) without removing cold starts; Provisioned Concurrency pre-warms initialized environments on a version/alias.' },
    { id: 'dva-fc-02', unitId: AWS_DVA_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'How do Lambda Layers, Container Images, /tmp storage, and SnapStart differ across limits and use cases?', back: 'ZIP + up to 5 Layers cap at 250 MB unzipped (50 MB direct); Container Images in ECR support up to 10 GB; ephemeral /tmp scales from 512 MB to 10,240 MB; SnapStart snapshots initialized Java microVMs to cut cold starts.' },
    { id: 'dva-fc-03', unitId: AWS_DVA_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Compare API Gateway HTTP API, REST API, and WebSocket API plus core timeout and payload limits.', back: 'HTTP API is a low-cost, low-latency JWT proxy; REST API adds WAF, Usage Plans, VTL mapping templates, Request Validation, Stage Caching, and Canary releases; WebSocket manages stateful push sockets via @connections. Caps: 29s sync, 10 MB gateway / 6 MB sync Lambda.' },
    { id: 'dva-fc-04', unitId: AWS_DVA_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'State exact DynamoDB RCU and WCU formulas and contrast GSI vs. LSI consistency and creation rules.', back: 'RCU = ceil(KB/4) x RPS (EC x0.5, SC x1, TX x2); WCU = ceil(KB/1) x WPS (Std x1, TX x2). GSIs can be added anytime with a new PK and own throughput (EC only); LSIs share the base PK, require creation-time setup, and support SC.' },
    { id: 'dva-fc-05', unitId: AWS_DVA_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'State SQS Visibility Timeout / FIFO batch rules, Kinesis shard limits, and Step Functions Standard vs. Express.', back: 'SQS Visibility Timeout >= 6x Lambda timeout; FIFO = 300 TPS (3,000 batched by 10); Kinesis shard = 1 MB/s or 1,000 rec/s In, 2 MB/s Out (dedicated per consumer via EFO). Step Functions: Standard (1 yr, callbacks, exactly-once) vs. Express (<5m, 100k/s).' },
    { id: 'dva-fc-06', unitId: AWS_DVA_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Summarize IAM policy evaluation precedence, cross-account access rules, and Permissions Boundaries.', back: 'Default is Implicit Deny; Explicit Deny always overrides every Allow. Same-account allows via Identity OR Resource policy; cross-account requires BOTH. Permissions Boundaries cap maximum effective permissions (intersection) without granting access themselves.' },
    { id: 'dva-fc-07', unitId: AWS_DVA_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Contrast STS AssumeRole, AssumeRoleWithWebIdentity, ExternalId, Role Chaining limits, and SigV4.', back: 'AssumeRole handles IAM/cross-account roles (`sts:ExternalId` defeats Confused Deputy; Role Chaining caps at 1 hour); AssumeRoleWithWebIdentity federates OIDC/GitHub Actions; SigV4 signs requests with HMAC-SHA256 and UTC timestamps (needs NTP sync).' },
    { id: 'dva-fc-08', unitId: AWS_DVA_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Contrast Cognito User Pools vs. Identity Pools, ID vs. Access Tokens, and SPA OAuth 2.0 best practices.', back: 'User Pools manage sign-up/MFA and emit JWTs (ID Token = identity claims; Access Token = OAuth scopes required by scoped API Gateway routes); Identity Pools mint temporary STS AWS credentials. Public SPAs must use Authorization Code Grant with PKCE.' },
    { id: 'dva-fc-09', unitId: AWS_DVA_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Explain KMS 4 KB Envelope Encryption, Key Policy rules, Encryption Context, and S3 Bucket Keys.', back: 'Direct kms:Encrypt caps at 4 KB; larger payloads use GenerateDataKey, encrypt locally with AES-GCM (binding Encryption Context AAD), wipe Plaintext DEK, and store CiphertextBlob. KMS Key Policies must delegate to IAM/role; S3 Bucket Keys cut SSE-KMS API calls up to 99%.' },
    { id: 'dva-fc-10', unitId: AWS_DVA_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Compare Secrets Manager vs. SSM Parameter Store, WAF vs. Shield, and Lambda Authorizer caching.', back: 'Secrets Manager automates zero-downtime RDS rotation (cache via Lambda Extension); SSM Standard is free up to 4 KB (`WithDecryption: true` for SecureString). WAF blocks L7 SQLi/rate abuse; Shield covers L3/4 DDoS. Cached Lambda Authorizers should return wildcard stage ARNs.' },
    { id: 'dva-fc-11', unitId: AWS_DVA_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'List CodeBuild buildspec.yml phases in order, Docker/secret flags, and CodeArtifact token lifetime.', back: 'Phases execute in strict order: install -> pre_build -> build -> post_build (plus unconditional finally). Enable PrivilegedMode for Docker builds, pull secrets via env.secrets-manager/parameter-store, and refresh CodeArtifact STS tokens (max 12h).' },
    { id: 'dva-fc-12', unitId: AWS_DVA_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'State CodeDeploy EC2 hook order, Linear rollout time math, and the mandatory Lambda hook callback API.', back: 'EC2 order: ApplicationStop (old rev!) -> DownloadBundle -> Before/Install/After -> ApplicationStart -> ValidateService. Linear duration = (ceil(100/step)-1)*interval. Lambda/ECS hooks MUST call codedeploy:PutLifecycleEventHookExecutionStatus.' },
    { id: 'dva-fc-13', unitId: AWS_DVA_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Explain CodePipeline cross-account encryption, runOrder parallelism, CFN Change Sets, and Lambda callbacks.', back: 'Cross-account S3 Artifact Stores MUST use a KMS CMK (never default aws/s3). Equal runOrder integers run in parallel inside a stage; preview CFN via CHANGE_SET_REPLACE -> Approval -> CHANGE_SET_EXECUTE; direct Lambda actions call codepipeline:PutJobSuccessResult.' },
    { id: 'dva-fc-14', unitId: AWS_DVA_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Differentiate CloudFormation DeletionPolicy, Termination Protection, Stack Policy, Drift, Nested Stacks, and StackSets.', back: 'DeletionPolicy protects on stack delete; Termination Protection blocks DeleteStack; Stack Policy blocks Update:Replace on UpdateStack; Drift Detection flags manual console edits; Nested Stacks modularize 1 acct/region; StackSets deploy multi-account/multi-region.' },
    { id: 'dva-fc-15', unitId: AWS_DVA_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Compare AWS SAM, AWS CDK (L1/L2/L3), and Elastic Beanstalk deployment policies + RDS coupling.', back: 'SAM (`Transform: AWS::Serverless-2016-10-31`) runs `sam build --use-container` & `sam local`; CDK compiles L1/L2/L3 code (`bootstrap -> synth -> diff -> deploy`); Beanstalk offers Rolling+Batch (0% capacity drop, low extra cost), Immutable (2x), Traffic Splitting, and Blue/Green CNAME swap (keep RDS external!).' },
    { id: 'dva-fc-16', unitId: AWS_DVA_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Contrast CloudWatch Unified Agent, Embedded Metric Format (EMF), Logs Insights, Subscription Filters, and Composite Alarms.', back: 'Unified Agent collects EC2 OS RAM/disk; EMF emits up to 100 Lambda custom metrics via stdout with zero API latency; Logs Insights runs historical queries; Subscription Filters stream live logs to OpenSearch/Kinesis; Composite Alarms suppress alert storms.' },
    { id: 'dva-fc-17', unitId: AWS_DVA_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Explain X-Ray Segments/Subsegments, Annotations vs. Metadata, default Sampling, Daemon port, and Error/Fault/Throttle.', back: 'Subsegments need SDK patch_all() or ADOT; Annotations (max 50) are indexed/searchable while Metadata is unindexed JSON; default sampling = 1/s reservoir + 5%; ECS/EC2 sidecar uses UDP 2000; Error = 4xx, Fault = 5xx, Throttle = 429.' },
    { id: 'dva-fc-18', unitId: AWS_DVA_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Compare ElastiCache Redis vs. Memcached, Lazy vs. Write-Through, Cache Stampedes, and CloudFront Policy split.', back: 'Redis/Valkey adds Sorted Sets, Multi-AZ failover, and snapshots vs. Memcached multithreaded KV; Lazy loads on miss vs. Write-Through updates on write (use TTL + allkeys-lru). Mitigate stampedes with TTL jitter; separate CloudFront Cache Policy from Origin Request Policy.' },
    { id: 'dva-fc-19', unitId: AWS_DVA_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'List retryable HTTP codes, Backoff with Jitter, Idempotency Keys, ALB 502 fix, and DynamoDB BatchWriteItem trap.', back: 'Retry only 429 and 5xx using capped Exponential Backoff + Full Jitter + Retry Budgets; guard mutations with DynamoDB conditional Idempotency Keys; set Node/backend keepAliveTimeout > 60s behind ALBs; ALWAYS retry UnprocessedItems returned in BatchWriteItem 200 OK.' },
    { id: 'dva-fc-20', unitId: AWS_DVA_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'State Lambda memory-to-vCPU scaling, arm64 savings, RDS Proxy benefit, and S3 Multipart + Prefix throughput limits.', back: 'Lambda grants 1 full vCPU per 1,769 MB (Power Tuning often makes higher RAM faster AND cheaper) + arm64 Graviton2 (~34% better price-perf); RDS Proxy pools Lambda SQL connections; S3 Multipart uses >=5 MB parts (+ abort lifecycle) and prefixes scale at 3,500 PUT/s & 5,500 GET/s.' },
  ];

  const memoryAids = [
    {
      id: 'dva-aid-01',
      unitId: AWS_DVA_UNITS[0].id,
      title: 'D1 Memory Anchor: "Init Outside · RCU=ceil(KB/4) · WCU=ceil(KB/1) · SQS 6x · KDS 1MB/1k -> 2MB EFO"',
      content: 'Concurrency = RPS x DurSec (guard 100 unreserved). APIGW: 29s sync, 10 MB (6 MB sync Lambda), Stage Vars. DDB: 4 KB RCU (EC/2, SC, TXx2), 1 KB WCU (TXx2), GSI=EC anytime, LSI=SC create. SQS Vis >= 6x Lambda + ReportBatchItemFailures. ECS: Execution(ECR) vs Task(App).',
    },
    {
      id: 'dva-aid-02',
      unitId: AWS_DVA_UNITS[1].id,
      title: 'D2 Memory Anchor: "Deny Wins · Cross=BOTH · Chain<=1h · User=JWT/Id=STS · KMS<=4KB Envelope"',
      content: 'Explicit Deny overrides all; Boundary caps (intersection). STS: ExternalId stops Confused Deputy; Role Chain = 1h max; SigV4 needs NTP UTC. Cognito: SPA = Auth Code + PKCE; Scoped APIGW = Access Token. KMS > 4 KB = GenerateDataKey + wipe Plaintext DEK + Key Policy + S3 Bucket Keys.',
    },
    {
      id: 'dva-aid-03',
      unitId: AWS_DVA_UNITS[2].id,
      title: 'D3 Memory Anchor: "install-pre-build-post · Linear=(steps-1)xT · Cross-Acct KMS CMK · StackPolicy vs Drift"',
      content: 'CodeBuild: PrivilegedMode (Docker), env.secrets-manager. CodeDeploy: PutLifecycleEventHookExecutionStatus; EC2 ApplicationStop runs OLD script! CodePipeline: PutJobSuccessResult; equal runOrder = parallel. CFN: Stack Policy (update), DeletionPolicy (delete), Drift (console). SAM --use-container; Beanstalk external RDS!',
    },
    {
      id: 'dva-aid-04',
      unitId: AWS_DVA_UNITS[3].id,
      title: 'D4 Memory Anchor: "EMF stdout · X-Ray Ann=Search/Meta=Blob · 1/s+5% · KeepAlive>60s · 1769MB/vCPU · 3.5k/5.5k"',
      content: 'CW Unified Agent = RAM/Disk; EMF = zero-latency metrics. X-Ray: Error=4xx, Fault=5xx, Throttle=429, ECS UDP 2000. Cache: 95%->50% = 10x DB spike; Redis allkeys-lru; CF Cache vs Origin Request Policy. Retry 429/5xx + Full Jitter + Idempotency + Batch UnprocessedItems. RDS Proxy + S3 Multipart/Prefixes!',
    },
  ];

  const topicDiagnosticRoutes = AWS_DVA_TOPICS.map((t) => {
    const unit = AWS_DVA_UNITS.find((u) => u.id === t.unitId);
    return {
      topicId: t.id,
      topicLabel: t.label,
      unitId: t.unitId,
      chapterId: `dva-ch-0${unit.number}`,
      itemIds: byTopic(t.id),
      recommendedThreshold: 0.75,
    };
  });

  const studySessionPlans = Array.from({ length: 10 }, (_, idx) => {
    const uIdx = Math.floor(idx / 2.5);
    const ch = chapters[Math.min(uIdx, chapters.length - 1)];
    const startSec = (idx % 2) * 2;
    const secSlice = ch.sections.slice(startSec, startSec + 3);
    const topicIds = AWS_DVA_TOPICS.filter((t) => t.unitId === ch.unitId).slice(startSec, startSec + 3).map((t) => t.id);
    const targetItems = items.filter((it) => topicIds.includes(it.topicId)).slice(0, 15);
    return {
      id: `dva-session-${String(idx + 1).padStart(2, '0')}`,
      title: `Session ${idx + 1}: ${ch.title.replace(/^Chapter \d+: /, '')} — Block ${(idx % 2) + 1}`,
      unitId: ch.unitId,
      chapterId: ch.id,
      estimatedMinutes: 30,
      topicIds,
      practiceItemIds: targetItems.map((it) => it.id),
      goal: `Complete ${secSlice.map((s) => s.heading).join(' & ')} and score >= 75% on 15 targeted AWS DVA-C02 items.`,
    };
  });

  const spacedReviewPlans = AWS_DVA_UNITS.map((u, idx) => ({
    id: `dva-spaced-d${idx + 1}`,
    unitId: u.id,
    chapterId: chapters[idx].id,
    title: `Spaced Review — ${u.shortLabel}`,
    intervalsDays: [1, 3, 7, 14, 30],
    flashcardIds: flashcards.filter((f) => f.unitId === u.id).map((f) => f.id),
    checkpointItemIds: items.filter((it) => it.domainId === u.id).slice(0, 15).map((it) => it.id),
  }));

  const unitReviewRoutes = AWS_DVA_UNITS.map((u, idx) => ({
    id: `dva-unit-route-${idx + 1}`,
    unitId: u.id,
    chapterId: chapters[idx].id,
    title: `Domain ${idx + 1} Complete Review: ${u.shortLabel}`,
    quickReferenceId: quickReference[idx].id,
    memoryAidId: memoryAids[idx].id,
    diagramId: `dva-diag-0${idx + 1}-${['serverless-event-driven', 'security-auth-crypto', 'cicd-iac-deploy', 'observability-perf-tuning'][idx]}`,
    itemIds: items.filter((it) => it.domainId === u.id).map((it) => it.id),
  }));

  const reviewLadders = [
    {
      id: 'dva-ladder-foundation',
      title: 'Ladder 1: Serverless Primitives, IAM/KMS Basics, CI/CD Specs & CloudWatch Core (50 Items)',
      level: 'Foundation',
      itemIds: items.filter((it) => it.difficulty === 'easy').slice(0, 50).map((it) => it.id),
    },
    {
      id: 'dva-ladder-applied',
      title: 'Ladder 2: DynamoDB/Kinesis Sizing, STS/Cognito OAuth2, CodeDeploy & X-Ray Tracing (60 Items)',
      level: 'Applied',
      itemIds: items.filter((it) => it.difficulty === 'medium').slice(0, 60).map((it) => it.id),
    },
    {
      id: 'dva-ladder-mastery',
      title: 'Ladder 3: Edge-Case Security, Cross-Account Pipelines, Fault Debugging & Performance Tuning (45 Items)',
      level: 'Exam Readiness',
      itemIds: items.filter((it) => it.difficulty === 'hard' || it.difficulty === 'medium').slice(0, 45).map((it) => it.id),
    },
  ];

  const practiceForms = [0, 1, 2].map((fIdx) => {
    const formItems = [];
    const perDomain = [17, 16, 16, 16]; // 65 items per timed DVA-C02 form (130 min)
    AWS_DVA_UNITS.forEach((u, uIdx) => {
      const uItems = items.filter((it) => it.domainId === u.id);
      const take = perDomain[uIdx];
      const start = fIdx * 20;
      formItems.push(...uItems.slice(start, start + take));
    });
    return {
      id: `dva-form-${fIdx + 1}`,
      title: `AWS Certified Developer (DVA-C02) Timed Practice Form ${fIdx + 1} (65 Items · 130 Min)`,
      timeLimitMinutes: 130,
      itemCount: formItems.length,
      itemIds: formItems.map((it) => it.id),
    };
  });

  return {
    quickReference,
    glossary,
    misconceptionRemediationPlaybooks,
    constructedResponseWorkshops,
    flashcards,
    memoryAids,
    topicDiagnosticRoutes,
    studySessionPlans,
    spacedReviewPlans,
    unitReviewRoutes,
    reviewLadders,
    practiceForms,
  };
}

module.exports = { buildAwsDvaStudyLayers };
