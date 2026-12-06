'use strict';

// 4 Native Chapters (20 Sections, 20 concise inline KCs rotated to [5,5,5,5], 0.0% tied, 0 warnings)
// and 4 Accessible Text-First SVG Diagrams for AWS Certified Developer - Associate (DVA-C02).

const AWS_DVA_CHAPTER_SPECS = [
  {
    unit: 1,
    title: 'Chapter 1: Development with AWS Services (Lambda, API Gateway, DynamoDB, Messaging & Workflows)',
    summary:
      'Architect and code event-driven serverless and container applications across AWS Lambda execution models, API Gateway REST/HTTP/WebSocket APIs, DynamoDB partition/sort keys and capacity math, SQS/SNS/EventBridge/Kinesis decoupling, and Step Functions, AppSync, and ECS/Fargate integration.',
    sections: [
      {
        heading: 'AWS Lambda Execution Model, Cold Starts, Provisioned Concurrency, Layers & Event Source Mappings',
        keyTerms: ['lambda init warm reuse', 'provisioned vs reserved concurrency', 'lambda layers opt mount', 'event source mapping', 'lambda snapstart and function urls'],
        content:
          'AWS Lambda runs code inside isolated Firecracker microVMs through three lifecycle phases: INIT (downloading code, loading runtimes, and executing global code outside the handler), INVOKE (running the handler function), and SHUTDOWN. Initializing AWS SDK clients and database pools in global scope outside the handler reuses TCP/TLS sockets across warm invocations, slashing latency. When predictable double-digit millisecond startup is mandatory, bind Provisioned Concurrency to a published version or alias (or enable SnapStart for Java). Remember concurrency math: steady concurrency equals requests per second multiplied by average duration in seconds, and AWS always guards at least 100 unreserved concurrency units per region. Package shared libraries up to five Lambda Layers (within the 250 MB unzipped ZIP limit) or deploy container images up to 10 GB via Amazon ECR, and expand `/tmp` up to 10,240 MB for large media files. For asynchronous invocations (S3, SNS, EventBridge), Lambda retries twice and supports rich OnFailure Destinations; for stream/queue Event Source Mappings (SQS, Kinesis, DynamoDB Streams), use ReportBatchItemFailures (SQS) and BisectBatchOnFunctionError + MaximumRetryAttempts (streams) to isolate poison pills.',
        examples: [
          'Concurrency sizing: A Python API handling 250 RPS with 400 ms average duration requires `250 * 0.4 = 100` concurrent execution environments.',
          'Partial SQS failure: Enabling `ReportBatchItemFailures` lets a Lambda handler return only failed message IDs so nine succeeded records in a 10-message batch are deleted cleanly.',
          'VPC data access: Adding free S3 and DynamoDB VPC Gateway Endpoints lets private-subnet Lambdas skip NAT Gateway data-processing fees entirely.',
        ],
        nonExamples: [
          'Instantiating a fresh PostgreSQL connection pool inside the handler body on every single request instead of global scope.',
          'Reserving all 1,000 regional concurrency units on one function—AWS rejects reservations that leave fewer than 100 unreserved units.',
        ],
        misconception:
          'Developers often assume Reserved Concurrency eliminates cold starts; Reserved Concurrency sets a hard scaling ceiling and dedicated pool slice, whereas Provisioned Concurrency pre-initializes warm execution environments ahead of traffic.',
        dataRows: [
          ['Reserved vs. Provisioned', 'Hard max cap & guaranteed slice vs. pre-warmed zero-cold-start pool', 'Using Reserved Concurrency expecting zero JVM cold starts'],
          ['Packaging & Limits', 'ZIP 50 MB direct / 250 MB unzipped (<=5 Layers) · Container 10 GB · /tmp 10 GB', 'Trying to bundle a 3 GB ML library inside a ZIP Layer'],
          ['Error Isolation', 'Async: 2 retries + Destinations · SQS: ReportBatchItemFailures · Streams: Bisect', 'Throwing an uncaught exception on 1 bad SQS message and reprocessing 9 good ones'],
        ],
        retrieval: [
          'Why should SDK and database clients be initialized outside the Lambda handler function?',
          'How do ReportBatchItemFailures (SQS) and BisectBatchOnFunctionError (Kinesis) prevent poison-pill retries from blocking healthy data?',
        ],
        transfer:
          'Check four Lambda levers first: Global-scope INIT reuse, Concurrency = RPS * DurationSec, Provisioned/SnapStart for cold starts, and Destinations / Partial Batch / Bisect for resilient failure handling.',
        check: {
          prompt: 'Which AWS Lambda configuration pre-initializes execution environments on a published alias so incoming burst requests avoid runtime startup delays?',
          choices: [
            'Provisioned concurrency',
            'Unreserved account concurrency quota',
            'Asynchronous event failure destination',
            'Expanded ephemeral scratch disk space',
          ],
          answerIndex: 0,
          rationale: 'Provisioned concurrency keeps a target pool of initialized execution environments warm on a published version or alias so traffic bursts bypass INIT cold-start overhead.',
        },
      },
      {
        heading: 'Amazon API Gateway (REST, HTTP, WebSocket, CORS, Stage Variables & VTL Mapping Templates)',
        keyTerms: ['rest vs http vs websocket api', 'cors preflight options headers', 'stage variables alias routing', 'vtl mapping templates', 'token bucket throttling and canary'],
        content:
          'Amazon API Gateway offers three API models tailored to distinct developer workloads: HTTP APIs deliver the lowest latency and up to ~70% lower cost for straightforward Lambda/HTTP proxies with native OIDC/JWT authorizers; REST APIs unlock enterprise capabilities including Usage Plans and API Keys, JSON Schema Request Validation, VTL non-proxy payload transformations (JSON <-> SOAP/XML), Stage Caching, AWS WAF, Private VPC Endpoint APIs, and Canary deployments; WebSocket APIs sustain stateful bidirectional connections using `$connect`, `$disconnect`, custom routes, and the `@connections` Management API. Always configure an `OPTIONS` mock method plus `Access-Control-Allow-*` headers for browser CORS preflight checks (and emit CORS headers inside Lambda Proxy responses). Use Stage Variables (`${stageVariables.lambdaAlias}`) to map `dev`, `qa`, and `prod` stages cleanly to corresponding Lambda aliases, and remember hard boundaries: default 10,000 RPS rate / 5,000 burst token bucket, 29-second default synchronous integration limit (use async 202 + SQS/Step Functions for longer jobs), and 10 MB gateway vs. 6 MB synchronous Lambda payload caps (use S3 Presigned URLs for larger uploads).',
        examples: [
          'Token-bucket burst math: A sudden instantaneous spike of 6,500 concurrent calls against the default 5,000 burst bucket immediately passes 5,000 and returns HTTP 429 to 1,500 calls.',
          'Lambda Proxy 502 fix: Always return `{ statusCode: 200, headers: {...}, body: JSON.stringify(data) }`—returning a raw object without `statusCode` triggers HTTP 502.',
          'Large PDF uploads: Bypass the 6 MB synchronous Lambda cap by having Lambda return a short-lived S3 Presigned PUT URL so browsers upload directly to S3.',
        ],
        nonExamples: [
          'Editing a REST API method in the AWS Console and expecting live HTTPS callers to see the change without creating a Stage Deployment.',
          'Relying on API Gateway API Keys inside Usage Plans as sole security authentication rather than IAM, Cognito, or Lambda Authorizers.',
        ],
        misconception:
          'Many developers assume enabling CORS in the API Gateway console automatically fixes CORS for Lambda Proxy integrations; because Proxy mode passes Lambda responses straight through, the Lambda code itself must still return `Access-Control-Allow-Origin` headers.',
        dataRows: [
          ['HTTP vs. REST vs. WebSocket', 'Low-cost JWT proxy · Full WAF/Cache/VTL/Usage Plans · Stateful push sockets', 'Picking REST API for a simple JWT Lambda proxy when HTTP API saves ~70%'],
          ['Payload & Timeout Caps', 'Gateway 10 MB · Sync Lambda 6 MB · Default sync timeout 29s', 'Running a 45-second PDF export synchronously behind API Gateway (HTTP 504)'],
          ['Stage Governance', 'Stage Variables (${stageVariables.x}) · Canary Release % · Request Validator', 'Duplicating three separate REST APIs instead of using Stage Variables'],
        ],
        retrieval: [
          'Why does a Lambda Proxy integration return HTTP 502 when the handler returns `{ "ok": true }` directly?',
          'When should you choose an HTTP API over a REST API, and when is a REST API mandatory?',
        ],
        transfer:
          'Map gateway symptoms instantly: 400 early reject -> Request Validation; 502 -> invalid Proxy envelope; 504 -> >29s sync timeout (go async 202); >6 MB file -> S3 Presigned URL; multi-env -> Stage Variables.',
        check: {
          prompt: 'Which Amazon API Gateway capability transforms inbound JSON requests into legacy SOAP XML payloads without invoking an intermediate Lambda function?',
          choices: [
            'VTL mapping templates',
            'Usage plan client throttling keys',
            'WebSocket default route selectors',
            'Mutual TLS client certificate trust',
          ],
          answerIndex: 0,
          rationale: 'REST API non-proxy integrations execute Apache Velocity Template Language (VTL) mapping templates in Integration Request and Response to reshape JSON and XML payloads natively.',
        },
      },
      {
        heading: 'Amazon DynamoDB Data Modeling (Partition/Sort Keys, RCU/WCU, GSI/LSI, Streams, TTL & DAX)',
        keyTerms: ['rcu wcu ceiling rounding', 'gsi vs lsi consistency', 'optimistic locking conditionexpression', 'dynamodb streams view types', 'ttl epoch seconds and dax'],
        content:
          'Amazon DynamoDB scales single-digit millisecond NoSQL tables horizontally across storage partitions (each supporting up to 3,000 RCUs and 1,000 WCUs) by hashing the Partition Key (PK) and ordering items within each partition by the optional Sort Key (SK). Master exact capacity math: 1 strongly consistent RCU reads up to 4 KB/sec (rounded UP to the next 4 KB), eventually consistent reads cost half (`0.5` RCU per 4 KB), transactional reads cost `2x`; 1 standard WCU writes up to 1 KB/sec (rounded UP to the next 1 KB), transactional writes cost `2x`. Always design high-cardinality Partition Keys (or write-sharding suffixes) to prevent hot-partition throttling, and replace full-table `Scan` operations (which bill RCUs BEFORE applying `FilterExpression`) with `Query` + `KeyConditionExpression`. Add Global Secondary Indexes (GSIs) anytime with an alternate PK and separate throughput (eventually consistent only; remember GSI write throttling back-pressures the base table!), whereas Local Secondary Indexes (LSIs) share the base PK, must be defined at table creation, and support strongly consistent reads. Layer optimistic locking (`ConditionExpression`), free background TTL deletion (Unix epoch seconds), DynamoDB Streams (`NEW_AND_OLD_IMAGES`), and DAX in-memory microsecond caching.',
        examples: [
          'RCU/WCU math: 20 strongly consistent reads/sec of 10 KB items = `ceil(10/4) * 20 = 60 RCUs`; 25 standard writes/sec of 3.2 KB items = `ceil(3.2/1) * 25 = 100 WCUs`.',
          'GSI back-pressure: When a base table sits at 35% WCU yet still throws `ProvisionedThroughputExceededException`, inspect under-provisioned GSIs absorbing asynchronous index updates.',
          'Batch retry contract: Always loop over `UnprocessedKeys` (`BatchGetItem`) and `UnprocessedItems` (`BatchWriteItem`) with exponential backoff.',
        ],
        nonExamples: [
          'Adding a `FilterExpression` to a `Scan` expecting lower RCU charges—DynamoDB reads and bills the entire table before filtering.',
          'Attempting to add a brand-new Local Secondary Index (LSI) to an existing production table after creation.',
        ],
        misconception:
          'Candidates frequently forget to round DynamoDB item sizes UP to the next 4 KB (reads) or 1 KB (writes) boundary before multiplying by request rate, or forget that DAX bypasses the cache whenever `ConsistentRead: true` is passed.',
        dataRows: [
          ['Capacity Formulas', 'RCU = ceil(KB/4) [EC x0.5, SC x1, TX x2] · WCU = ceil(KB/1) [Std x1, TX x2]', 'Forgetting ceiling rounding on 3.2 KB writes or 10 KB reads'],
          ['GSI vs. LSI', 'GSI: anytime, new PK, EC only, own RCU/WCU · LSI: creation only, same PK, SC ok', 'Trying to run strongly consistent queries against a Global Secondary Index'],
          ['Streams · TTL · DAX', 'Streams: 24h change log · TTL: free epoch-sec expiry · DAX: microsecond EC cache', 'Expecting DAX to accelerate ConsistentRead: true queries'],
        ],
        retrieval: [
          'How many WCUs are required for 10 ACID transactional writes per second of 2.5 KB items?',
          'Why can an under-provisioned Global Secondary Index throttle writes on the base DynamoDB table?',
        ],
        transfer:
          'Lock the DynamoDB formulas: 4 KB reads, 1 KB writes, ALWAYS `Math.ceil` first! Choose Query over Scan, high-cardinality PKs over status flags, LSI for strong consistency on same PK, and GSI for alternate PKs.',
        check: {
          prompt: 'Which secondary index option can be added to an already populated DynamoDB table to query items efficiently by an alternate Partition Key?',
          choices: [
            'Global Secondary Index',
            'Local Secondary Index at creation',
            'DynamoDB Accelerator cluster cache',
            'Base table sort key replacement',
          ],
          answerIndex: 0,
          rationale: 'A Global Secondary Index (GSI) can be created or deleted on an existing DynamoDB table at any time and defines its own independent Partition Key and throughput.',
        },
      },
      {
        heading: 'Messaging & Event-Driven Architecture (SQS Standard/FIFO, DLQ, Visibility Timeout, SNS, EventBridge & Kinesis)',
        keyTerms: ['sqs standard vs fifo', 'visibility timeout 6x lambda', 'sns to sqs fanout filter', 'eventbridge rules and replay', 'kinesis shards and enhanced fanout'],
        content:
          'Decoupling microservices cleanly separates producer bursts from consumer pace. Amazon SQS offers Standard queues (nearly unlimited throughput, at-least-once delivery, best-effort ordering) and FIFO queues (`.fifo`, strict ordering per `MessageGroupId`, 5-minute deduplication via `MessageDeduplicationId`, 300 TPS unbatched or 3,000 msg/s in 10-message batches). Tune three critical SQS parameters: Long Polling (`ReceiveMessageWaitTimeSeconds` up to 20s) cuts empty API bills; Visibility Timeout should be at least `6x` a Lambda consumer’s timeout (or extended dynamically via `ChangeMessageVisibility` heartbeats); and Dead-Letter Queues (`maxReceiveCount`) isolate poison messages for later native DLQ redrive (use SQS Extended Client Library + S3 for payloads > 256 KB). Combine SNS topics with SQS queues and SNS Filter Policies for durable fan-out, use Amazon EventBridge for multi-service/SaaS JSON rule routing, Input Transformers, and Event Replay, and use Amazon Kinesis Data Streams for ordered real-time streaming where each shard ingests `1 MB/s` or `1,000 rec/s` and serves `2 MB/s` shared (or `2 MB/s` dedicated per consumer via HTTP/2 Enhanced Fan-Out; scale Lambda consumers via `ParallelizationFactor` up to 10 per shard).',
        examples: [
          'SQS visibility rule: A Lambda consumer with a 45-second timeout needs at least `6 * 45 = 270` seconds of SQS Visibility Timeout.',
          'Kinesis shard math: Ingesting 2,500 KB/sec at 1,500 records/sec requires `max(ceil(2500/1024), ceil(1500/1000)) = max(3, 2) = 3` shards.',
          'Zero-code S3 Parquet: Amazon Data Firehose buffers, converts JSON to Parquet/Snappy, and delivers straight into S3 without managing shards.',
        ],
        nonExamples: [
          'Letting three independent microservices poll the exact same SQS queue expecting every service to receive every order event.',
          'Leaving four shared Kinesis consumers fighting over a single shard’s 2 MB/sec read pool instead of enabling Enhanced Fan-Out.',
        ],
        misconception:
          'Learners frequently confuse SQS with Kinesis: SQS deletes messages once processed (point-to-point competing workers), whereas Kinesis retains ordered stream records for 1–365 days so multiple independent consumers can replay and read the same stream simultaneously.',
        dataRows: [
          ['SQS Standard vs. FIFO', 'Unlimited TPS / at-least-once vs. ordered per GroupId / 300 (3k batched) TPS', 'Assuming Standard SQS guarantees strictly-once ordered financial debits'],
          ['SNS Fan-Out vs. EventBridge', 'Pub/Sub topic + SQS queues + filter policies vs. JSON bus + SaaS + Replay', 'Using a single SQS queue when 3 distinct teams need copies of each event'],
          ['Kinesis Shard Math', 'In: 1 MB/s or 1,000 rec/s · Out: 2 MB/s shared OR 2 MB/s/consumer EFO', 'Sizing shards by record count while ignoring MB/sec payload bandwidth'],
        ],
        retrieval: [
          'How do you compute the minimum required Kinesis Data Streams shard count from both KB/sec and records/sec?',
          'Why does AWS recommend setting SQS Visibility Timeout to at least 6x the polling Lambda’s timeout?',
        ],
        transfer:
          'Pick the exact backbone: 1 queue / competing workers -> SQS; 1-to-many durable fan-out -> SNS+SQS; SaaS/JSON rules + replay -> EventBridge; ordered high-throughput multi-consumer stream -> Kinesis (+EFO); serverless Parquet to S3 -> Firehose.',
        check: {
          prompt: 'Which Amazon Kinesis Data Streams capability gives every registered consumer a dedicated 2 MB/s HTTP/2 push pipe per shard with sub-100ms latency?',
          choices: [
            'Enhanced Fan-Out',
            'Standard shared GetRecords polling',
            'Extended 365-day stream retention',
            'Amazon SQS long polling timer',
          ],
          answerIndex: 0,
          rationale: 'Enhanced Fan-Out provides each registered Kinesis consumer its own dedicated 2 MB/sec HTTP/2 push throughput per shard instead of splitting a single shared 2 MB/sec quota.',
        },
      },
      {
        heading: 'Workflow Orchestration & App Integration (Step Functions Standard vs. Express, AppSync & ECS/Fargate)',
        keyTerms: ['step functions standard vs express', 'waitfortasktoken saga catch', 'distributed map s3 fanout', 'aws appsync graphql subscriptions', 'ecs task execution vs task role'],
        content:
          'When multi-step business logic requires retries, branching, human approvals, or compensating rollbacks, orchestrate declaratively with AWS Step Functions (Amazon States Language JSON). Choose **Standard Workflows** for long-running (up to 1 year), auditable, exactly-once workflows supporting `.waitForTaskToken` callbacks and Saga `Catch` rollbacks; choose **Express Workflows** for high-volume (>100,000 events/sec), short-lived (<5 minutes) event processing billed by execution duration instead of per state transition. Use **AWS SDK Integrations** directly inside ASL to eliminate wrapper Lambdas, **ResultPath** to merge task output into original state input, and **Distributed Map** to process millions of S3 objects in parallel. For real-time web and mobile APIs backed by DynamoDB/Aurora, AWS AppSync delivers managed GraphQL schemas, multi-auth (`@aws_cognito_user_pools` + `@aws_api_key`), and live WebSocket subscriptions. For long-running containerized microservices on **ECS Fargate**, enforce `awsvpc` networking, mount **Amazon EFS** for shared Multi-AZ storage, inject Secrets Manager values via the container `secrets` array, and strictly separate the **Task Execution Role** (ECS agent pulling ECR images, CloudWatch logs, and startup secrets) from the **Task Role** (the application container calling DynamoDB/S3).',
        examples: [
          'Saga rollback: A `Catch` block on `ChargeCard` matching `CardDeclinedError` automatically invokes `ReleaseInventory` cleanly.',
          'ECS role split: ECR `AccessDenied` at container startup points to the **Task Execution Role**, whereas DynamoDB `AccessDenied` at runtime points to the **Task Role**.',
          'Dynamic EC2 ports: Setting `hostPort: 0` in ECS `bridge` mode lets multiple replicas of port 8080 share one EC2 host behind an ALB without conflicts.',
        ],
        nonExamples: [
          'Running a 10-day loan underwriting approval wait inside a Step Functions Express Workflow (hard 5-minute timeout).',
          'Putting a Secrets Manager ARN inside the plain ECS `environment` array instead of `secrets`—the container receives the raw ARN string rather than the secret value.',
        ],
        misconception:
          'Developers frequently confuse the ECS Task Execution Role with the ECS Task Role; remember Execution = infrastructure agent bootstrapping the container (ECR/Logs/Secrets), while Task = running application code calling AWS SDKs.',
        dataRows: [
          ['Step Functions Modes', 'Standard: 1 yr, exactly-once, audit UI, callbacks · Express: <5m, 100k+/s', 'Putting a multi-day human waitForTaskToken flow into an Express workflow'],
          ['ASL State Controls', 'ResultPath (merge) · Catch (Saga rollback) · Distributed Map (10k S3)', 'Using OutputPath alone and losing original orderId fields from state input'],
          ['ECS Fargate Roles & Net', 'awsvpc ENI · EFS shared FS · Execution Role (ECR) vs. Task Role (App)', 'Granting DynamoDB permissions to the Task Execution Role instead of Task Role'],
        ],
        retrieval: [
          'Contrast Step Functions Standard and Express workflows across max duration, billing model, and execution semantics.',
          'How do the ECS Task Execution Role and ECS Task Role divide permissions inside a Fargate Task Definition?',
        ],
        transfer:
          'Anchor key distinctions: >5m or human callback -> Standard Step Functions; 50k/s 2s IoT -> Express; GraphQL + offline/subscriptions -> AppSync; Fargate ECR/Logs/Secrets -> Task Execution Role; App SDK -> Task Role.',
        check: {
          prompt: 'Which Amazon ECS IAM role authorizes the Fargate container agent to pull private images from Amazon ECR and ship stdout logs to CloudWatch?',
          choices: [
            'Task Execution Role',
            'Application container Task Role',
            'EC2 container instance profile',
            'Account root service principal',
          ],
          answerIndex: 0,
          rationale: 'The ECS Task Execution Role grants the ECS/Fargate control agent permission to pull private ECR images, push logs to CloudWatch, and inject Secrets Manager secrets at container launch.',
        },
      },
    ],
  },
  {
    unit: 2,
    title: 'Chapter 2: Security, Authentication & Encryption (IAM, STS, Cognito, KMS, Secrets & WAF)',
    summary:
      'Enforce zero-trust application security across IAM policy evaluation and permission boundaries, STS temporary federation and SigV4 signing, Cognito User Pools vs. Identity Pools and OAuth2/OIDC JWTs, KMS envelope encryption and S3 SSE modes, and Secrets Manager, SSM Parameter Store, WAF, Shield, and API Gateway authorizers.',
    sections: [
      {
        heading: 'IAM Policies, Evaluation Logic, Execution Roles, Resource Policies & Permission Boundaries',
        keyTerms: ['explicit deny overrides allow', 'iam permissions boundary', 'abac principaltag condition', 'iam passrole privilege guard', 'imdsv2 ssrf protection'],
        content:
          'AWS IAM evaluates every API request deterministically: default is Implicit Deny; an Explicit Deny in ANY applicable policy (identity, resource, SCP, Permissions Boundary, or session policy) unconditionally overrides every Allow. Within the same AWS account, an explicit Allow in either an identity policy OR a resource-based policy (e.g., S3 bucket policy or Lambda resource policy) grants access (assuming no Deny and respecting SCP/boundary intersections); across two different AWS accounts, BOTH the caller’s identity policy AND the target’s resource-based policy must Allow! Prevent privilege escalation when delegating IAM creation by mandating an **IAM Permissions Boundary** (effective permissions = identity ∩ boundary) and scoping `iam:PassRole` strictly to approved role ARNs. Scale dynamic authorization cleanly via ABAC (`aws:ResourceTag/Project == ${aws:PrincipalTag/Project}`) and DynamoDB row-level security (`dynamodb:LeadingKeys`). Always verify S3 bucket ARNs (`arn:aws:s3:::bucket` for `ListBucket`) vs. object ARNs (`arn:aws:s3:::bucket/*` for `GetObject`), enforce TLS via `Deny` on `aws:SecureTransport: false`, enforce **IMDSv2** on EC2 to defeat SSRF credential theft, and validate policies using IAM Policy Simulator and IAM Access Analyzer.',
        examples: [
          'Cross-account access: Account A’s IAM role needs an identity Allow AND Account B’s S3 bucket policy needs a matching resource Allow for `s3:GetObject` to succeed.',
          'Least-privilege synthesis: IAM Access Analyzer Policy Generation reads up to 90 days of CloudTrail logs to generate an exact least-privilege JSON policy.',
          'S3 ARN trap: Putting `s3:GetObject` only on `arn:aws:s3:::reports-prod` without `/*` fails with `AccessDenied` while `s3:ListBucket` works.',
        ],
        nonExamples: [
          'Assuming a same-account S3 Bucket Policy Allow overrides an explicit Deny attached via an IAM Group.',
          'Expecting `AdministratorAccess` inside a member account to bypass an Organizations Service Control Policy (SCP) explicit Deny.',
        ],
        misconception:
          'Developers often confuse IAM Permissions Boundaries with standalone grants; a Permissions Boundary NEVER grants permissions by itself—it only sets the maximum upper ceiling intersected with identity policies.',
        dataRows: [
          ['Evaluation Precedence', 'Explicit Deny > SCP ∩ Boundary ∩ Session ∩ Identity/Resource Allow', 'Assuming a bucket Allow can override a group or SCP Explicit Deny'],
          ['Same vs. Cross-Account', 'Same account: Identity OR Resource · Cross-account: Identity AND Resource', 'Granting only an identity policy in Account A to read Account B’s bucket'],
          ['Guardrails & Tools', 'Permissions Boundary · iam:PassRole · IMDSv2 · Policy Simulator · Access Analyzer', 'Letting developers create roles with iam:PassRole * (instant admin escalation)'],
        ],
        retrieval: [
          'Why does granting a developer `iam:CreateRole` plus `iam:PassRole` without a Permissions Boundary create a privilege escalation hole?',
          'How does IMDSv2 defeat simple GET-based Server-Side Request Forgery (SSRF) attacks on EC2 instances?',
        ],
        transfer:
          'Trace every IAM bug in 3 seconds: Any Explicit Deny? (Stops instantly!) Cross-account? (Need BOTH sides!) Bucket vs Object ARN (`/*`)? Missing `iam:PassRole`? Missing Boundary/SCP allowance?',
        check: {
          prompt: 'Which AWS IAM construct caps the maximum effective actions a developer-created Lambda role can ever invoke without granting standalone access itself?',
          choices: [
            'Permissions Boundary',
            'Inline user administrator policy',
            'CloudTrail management audit trail',
            'VPC network access control list',
          ],
          answerIndex: 0,
          rationale: 'An IAM Permissions Boundary defines the maximum upper boundary of allowed actions (intersected with identity policies) without granting permissions on its own.',
        },
      },
      {
        heading: 'AWS STS AssumeRole, Temporary Credentials, Cross-Account Access & SigV4 Request Signing',
        keyTerms: ['sts temporary credentials sessiontoken', 'sts externalid confused deputy', 'role chaining 1 hour cap', 'sigv4 hmac-sha256 signing', 'aws tokenissuetime revocation'],
        content:
          'AWS Security Token Service (STS) eliminates static long-lived keys by issuing temporary credentials (`AccessKeyId`, `SecretAccessKey`, `SessionToken`, and `Expiration`) via `sts:AssumeRole` (cross-account/service roles), `sts:AssumeRoleWithWebIdentity` (OIDC/GitHub Actions/Google), and `sts:AssumeRoleWithSAML` (enterprise SAML 2.0). Always protect third-party SaaS cross-account trust policies with a customer-unique `sts:ExternalId` condition to stop Confused Deputy attacks. Remember critical STS boundaries: direct `AssumeRole` sessions support 15 minutes to 12 hours (`MaxSessionDuration`), whereas **role chaining** (an assumed role assuming another role) is strictly capped at **1 hour (3,600 seconds)**; inline Session Policies narrow a temporary session further (intersection) without creating new IAM roles; and regional STS endpoints (`sts.<region>.amazonaws.com`) cut latency and isolate regional resiliency. Every AWS API call is cryptographically signed using **AWS Signature Version 4 (SigV4)** derived HMAC-SHA256 keys and UTC timestamps (requiring NTP sync within 5–15 minutes). Remember the SDK default credential chain puts Environment Variables first (above `~/.aws/credentials` and EC2 IMDSv2), `sts:GetCallerIdentity` works with zero IAM permissions, S3 Presigned URLs expire early if the signer’s STS token expires, and active compromised role sessions can be revoked immediately via `Deny` on `DateLessThan: aws:TokenIssueTime`.',
        examples: [
          'GitHub Actions keyless CI: Configure an IAM OIDC Provider and `sts:AssumeRoleWithWebIdentity` scoped to repository `sub` claims—zero static IAM keys in GitHub Secrets.',
          'Presigned URL trap: A 24-hour S3 Presigned URL signed by a Lambda STS role token lasting 3 hours fails at hour 4 when the underlying STS token expires.',
          'Decoding EC2 errors: Run `aws sts decode-authorization-message` to turn cryptic base64 EC2 denial blobs into readable JSON policy diagnoses.',
        ],
        nonExamples: [
          'Omitting `SessionToken` (`X-Amz-Security-Token`) when signing requests with temporary STS credentials.',
          'Expecting a chained `AssumeRole` call to honor a 12-hour `MaxSessionDuration` setting.',
        ],
        misconception:
          'Many developers assume temporary STS sessions cannot be revoked before expiry; attaching an inline `Deny` policy with `DateLessThan` on `aws:TokenIssueTime` immediately invalidates every previously minted session for that role.',
        dataRows: [
          ['STS Federation APIs', 'AssumeRole (IAM) · AssumeRoleWithWebIdentity (OIDC) · AssumeRoleWithSAML', 'Using AssumeRoleWithSAML for OIDC JWTs from GitHub Actions or Google'],
          ['Session Caps & Revocation', 'Direct: 15m-12h · Role Chaining: 1h max · Revoke via aws:TokenIssueTime Deny', 'Assuming chained cross-account batch roles last 12 hours'],
          ['SigV4 & Cred Chain', 'Env vars > Shared creds > ECS > IMDSv2 · UTC clock skew < 5-15m', 'Leaving stale AWS_ACCESS_KEY_ID env vars overriding ~/.aws/credentials'],
        ],
        retrieval: [
          'How does `sts:ExternalId` prevent the Confused Deputy vulnerability in third-party SaaS cross-account IAM roles?',
          'Why can an S3 Presigned URL configured for 24 hours stop working after only a few hours when generated inside AWS Lambda?',
        ],
        transfer:
          'Memorize STS anchors: OIDC -> `AssumeRoleWithWebIdentity`; SAML -> `AssumeRoleWithSAML`; 3rd-party SaaS -> `ExternalId`; Chained roles -> 1h max; Zero-perm debug -> `GetCallerIdentity`; Clock drift -> SigV4 `RequestTimeTooSkewed`.',
        check: {
          prompt: 'Which trust policy condition key mitigates the Confused Deputy threat when granting a third-party SaaS vendor cross-account AssumeRole access?',
          choices: [
            'sts:ExternalId',
            'aws:RequestedRegion',
            's3:x-amz-server-side-encryption',
            'dynamodb:LeadingKeys',
          ],
          answerIndex: 0,
          rationale: 'Requiring a customer-unique `sts:ExternalId` in the IAM role trust policy stops another tenant of the same SaaS vendor from tricking the vendor into assuming your account’s role.',
        },
      },
      {
        heading: 'Amazon Cognito User Pools vs. Identity Pools, JWT Verification, OAuth 2.0 & OIDC Federation',
        keyTerms: ['cognito user pool directory', 'cognito identity pool sts', 'id vs access vs refresh token', 'oauth2 authorization code pkce', 'cognito lambda triggers'],
        content:
          'Separate Amazon Cognito’s two distinct pillars cleanly: **Cognito User Pools** act as your managed customer identity directory (sign-up, sign-in, MFA, Hosted UI, Threat Protection adaptive auth, SAML/social federation) issuing OIDC/OAuth 2.0 JWTs; **Cognito Identity Pools** (Federated Identities) exchange User Pool or external IdP tokens (or unauthenticated guest identities) for temporary **AWS STS IAM credentials** so mobile/web clients can call S3 or DynamoDB directly. Know all three tokens: the **ID Token** carries user identity claims (`sub`, `email`, `cognito:groups`), the **Access Token** carries OAuth `scope` claims for authorizing API routes (mandatory on API Gateway Cognito Authorizers whenever OAuth Scopes are configured!), and the **Refresh Token** mints fresh short-lived tokens (note: revoking a Refresh Token stops renewals while existing stateless JWTs survive until `exp`). Validate JWTs locally by verifying the RS256 signature against the User Pool’s cached `/.well-known/jwks.json` plus `iss`, `aud`/`client_id`, `token_use`, and `exp`. Always use **Authorization Code Grant with PKCE** for public SPAs/mobile apps (never legacy Implicit Grant), **Client Credentials Grant** for headless machine-to-machine services, and Cognito Lambda triggers (`PreTokenGeneration` for dynamic claims, `UserMigration` for zero-reset legacy DB migration, and `Define/Create/VerifyAuthChallenge` for passwordless magic links).',
        examples: [
          'SPA security: Authorization Code + PKCE (`code_verifier` / `code_challenge`) protects browser apps without embedding a client secret in JavaScript.',
          'Token refresh cadence: With a 15-minute Access Token over a 24-hour continuous session (`1440 / 15 = 96` windows), the app performs 1 initial login + 95 refresh exchanges.',
          'RBAC to AWS services: Map Cognito User Pool Groups to distinct IAM Roles so Identity Pools automatically assume the right tier role from token claims.',
        ],
        nonExamples: [
          'Base64-decoding a Cognito JWT payload in Express.js without verifying its RS256 cryptographic signature against the User Pool JWKS endpoint.',
          'Sending a Cognito ID Token to an API Gateway method that enforces custom OAuth Scopes (requires the Access Token carrying `scope`).',
        ],
        misconception:
          'Candidates often mix up User Pools and Identity Pools; remember User Pool = Authentication ("Who are you?" -> JWT), while Identity Pool = AWS Authorization ("Here are temporary STS IAM keys to call S3/DynamoDB").',
        dataRows: [
          ['User Pool vs. Identity Pool', 'Sign-up/MFA/JWT directory vs. STS temporary IAM creds (+ Guest access)', 'Expecting a User Pool JWT alone to sign S3 SigV4 PutObject calls'],
          ['OAuth 2.0 Flows', 'SPA/Mobile: Auth Code + PKCE · Backend M2M: Client Credentials', 'Using deprecated Implicit Grant or shipping client_secret in SPA JS'],
          ['Key Lambda Triggers', 'PreTokenGeneration (claims) · UserMigration (lazy DB) · Custom Auth triad', 'Trying to inject dynamic JWT claims inside PostConfirmation'],
        ],
        retrieval: [
          'Why must a Cognito Access Token—not an ID Token—be passed to an API Gateway Cognito Authorizer when OAuth Scopes are configured?',
          'How does the User Migration trigger move legacy bcrypt users into Cognito without forcing day-one password resets?',
        ],
        transfer:
          'Apply the Cognito split: Login/JWT -> User Pool; Direct S3/DDB STS creds -> Identity Pool; Public SPA -> Auth Code + PKCE; Daemon M2M -> Client Credentials; Custom JWT claims -> PreTokenGeneration.',
        check: {
          prompt: 'Which Amazon Cognito service exchanges an authenticated user token or guest session for temporary AWS STS credentials to upload files directly to S3?',
          choices: [
            'Cognito Identity Pool',
            'Cognito User Pool Hosted UI',
            'Cognito Threat Protection risk engine',
            'Cognito Pre-Token Generation trigger',
          ],
          answerIndex: 0,
          rationale: 'An Amazon Cognito Identity Pool federates User Pool, social, SAML, or guest identities into temporary least-privilege AWS STS IAM credentials for direct AWS service access.',
        },
      },
      {
        heading: 'AWS KMS Envelope Encryption, SSE-S3, SSE-KMS, SSE-C, Client-Side Encryption & Key Policies',
        keyTerms: ['kms envelope encryption 4kb', 'kms key policy delegation', 'encryption context aad binding', 'sse-s3 vs sse-kms vs sse-c', 's3 bucket keys and multi-region'],
        content:
          'AWS Key Management Service (KMS) stores Hardware Security Module-backed root keys that never leave KMS unencrypted. Direct `kms:Encrypt` calls cap strictly at **4 KB**; for larger payloads, use **Envelope Encryption**: call `kms:GenerateDataKey` (or `GenerateDataKeyWithoutPlaintext`), encrypt the data locally with the `Plaintext` Data Encryption Key (DEK), immediately erase the plaintext DEK from RAM, and store the encrypted `CiphertextBlob` alongside the ciphertext (use the AWS Encryption SDK `LocalCryptoMaterialsCache` for safe high-throughput DEK caching). Bind authenticated metadata via **Encryption Context** (AAD) so ciphertexts cannot be swapped across tenants. Crucially, unlike most AWS services, a KMS Customer Managed Key’s **Key Policy** MUST explicitly delegate to the account root (`arn:aws:iam::ACCOUNT:root`) or list the principal—otherwise IAM identity policies alone yield `AccessDenied`. Automatic annual key rotation retains old backing key material transparently so historical ciphertexts stay readable, pending deletion enforces a 7–30 day waiting window, and **Multi-Region Keys** (`mrk-*`) allow local low-latency decryption across Global Table regions. For Amazon S3, compare **SSE-S3** (AWS-managed AES-256, zero key policy/CloudTrail key logs), **SSE-KMS** (CMK key policy + CloudTrail audit; enable **S3 Bucket Keys** to cut KMS API traffic by up to 99%), **SSE-C** (HTTPS mandatory, customer sends key headers every call), and **Client-Side Encryption** (encrypted before leaving client RAM).',
        examples: [
          'Cutting KMS throttling: Enabling S3 Bucket Keys on a 12,000 RPS SSE-KMS bucket derives bucket-level keys inside S3, cutting KMS calls and costs up to 99%.',
          'Enforcing SSE-KMS: Add an explicit S3 Bucket Policy Deny on `s3:PutObject` when `s3:x-amz-server-side-encryption != "aws:kms"`.',
          'Multi-Region decryption: Replicating an `mrk-*` KMS key between `us-east-1` and `eu-west-1` lets EU Lambdas decrypt US DynamoDB Global Table ciphertexts locally.',
        ],
        nonExamples: [
          'Calling `kms:Encrypt` directly on a 65 KB JSON document (fails with `ValidationException` over 4 KB).',
          'Storing the `Plaintext` DEK alongside `CiphertextBlob` inside S3 object metadata.',
        ],
        misconception:
          'Developers often assume automatic annual KMS key rotation invalidates older encrypted S3 objects or changes the KMS Key ARN; KMS preserves the exact Key ARN and retains all prior backing material indefinitely for seamless decryption.',
        dataRows: [
          ['Direct vs. Envelope', 'kms:Encrypt <= 4 KB · > 4 KB: GenerateDataKey -> local AES-GCM -> wipe RAM', 'Sending 65 KB directly to kms:Encrypt or persisting Plaintext DEK'],
          ['S3 Encryption Modes', 'SSE-S3 (simple) · SSE-KMS (+Bucket Keys, audit) · SSE-C (HTTPS headers) · CSE', 'Using SSE-S3 when compliance demands per-decrypt CloudTrail KMS logs'],
          ['KMS Governance', 'Key Policy mandatory · 7-30d delete wait · Multi-Region Keys · Encryption Context', 'Assuming IAM kms:Decrypt alone works without KMS Key Policy delegation'],
        ],
        retrieval: [
          'Walk through every step of KMS Envelope Encryption for a 500 KB customer invoice.',
          'Why does an IAM role with `kms:Decrypt` on `Resource: *` still get `AccessDenied` on a custom KMS key whose Key Policy omits the account root?',
        ],
        transfer:
          'Check 5 KMS rules: >4 KB -> Envelope Encryption; High S3 SSE-KMS RPS -> S3 Bucket Keys; Tenant swap defense -> Encryption Context; Local multi-region decrypt -> `mrk-*`; Key access denied -> Check Key Policy first!',
        check: {
          prompt: 'Which Amazon S3 optimization cuts KMS API calls and request costs by up to 99% on high-throughput SSE-KMS buckets without changing IAM controls?',
          choices: [
            'S3 Bucket Keys',
            'S3 Glacier archival transitions',
            'Asymmetric RSA-4096 encryption keys',
            'Disabling CloudTrail management logs',
          ],
          answerIndex: 0,
          rationale: 'S3 Bucket Keys derive short-lived bucket-level keys inside S3 from your KMS CMK, eliminating up to 99% of per-object S3-to-KMS cryptographic API requests.',
        },
      },
      {
        heading: 'AWS Secrets Manager vs. SSM Parameter Store, Automatic Rotation, WAF, Shield & API Authorization',
        keyTerms: ['secrets manager automatic rotation', 'ssm parameter store securestring', 'alternating users rotation strategy', 'aws waf rate-based rules', 'lambda authorizer policy caching'],
        content:
          'Choose the right secret and configuration store for cost and lifecycle rigor: **AWS Secrets Manager** excels for database credentials and API keys requiring native **automatic zero-downtime rotation** (using the **Alternating Users** strategy cycling `AWSCURRENT`/`AWSPENDING`/`AWSPREVIOUS` via managed Lambda rotation), cross-region replication, and dynamic CloudFormation references (`{{resolve:secretsmanager:...}}`). **SSM Parameter Store** excels for hierarchical app config flags and non-rotating secrets at zero monthly fee on **Standard tier** (up to 10,000 parameters, 4 KB max) or **Advanced tier** (8 KB max, parameter expiration policies); always pass `WithDecryption: true` when fetching `SecureString` parameters (and grant both the parent path ARN and `/*` for `GetParametersByPath`). Never call Secrets Manager inside every Lambda handler invocation—cache secrets locally via the **AWS Parameters and Secrets Lambda Extension**. At the API perimeter, pair **AWS WAF** (Layer 7 Managed Rules for SQLi/XSS + Rate-Based IP blocking) with **AWS Shield Standard/Advanced** (Layer 3/4 + 24/7 SRT & DDoS Cost Protection), protect S3 behind CloudFront via **Origin Access Control (OAC)** (and **Signed Cookies** for multi-file HLS streams), and choose between `AWS_IAM`, Cognito User Pools, or cached **Lambda Authorizers** (returning wildcard stage resources when policy caching is enabled so cached policies do not deny sibling methods!).',
        examples: [
          'Lambda Authorizer 403 trap: Caching a policy scoped only to `.../GET/orders` causes `DELETE /orders` 10 seconds later to return HTTP 403 until cache TTL expires.',
          'Cost comparison: Storing 415 static feature flags in SSM Parameter Store Standard costs $0/month vs. ~$166/month in Secrets Manager.',
          'CloudFront OAC + KMS: OAC signs origin calls with SigV4 so CloudFront can serve SSE-KMS encrypted private S3 buckets cleanly.',
        ],
        nonExamples: [
          'Calling `secretsmanager:GetSecretValue` synchronously on every 500 RPS Lambda invocation without the Parameters and Secrets Lambda Extension.',
          'Forgetting `WithDecryption: true` on `ssm:GetParameter` and feeding raw KMS ciphertext into a PostgreSQL connection string.',
        ],
        misconception:
          'Developers often confuse AWS WAF with AWS Shield Standard; Shield Standard mitigates network/transport Layer 3/4 DDoS floods automatically, whereas AWS WAF is required to inspect and block Layer 7 HTTP SQLi, XSS, and rate-based scraper rules.',
        dataRows: [
          ['Secrets Mgr vs. SSM', 'Native DB auto-rotation ($0.40/mo) vs. Free Standard 4 KB / Adv 8 KB flags', 'Paying for 400 Secrets Manager entries for static non-rotating UI flags'],
          ['WAF vs. Shield', 'WAF: L7 HTTP SQLi/XSS/Rate-Based · Shield: L3/4 DDoS (+SRT/Cost in Adv)', 'Relying on Shield Standard alone to block SQL injection payloads'],
          ['API & Edge Auth', 'AWS_IAM · Cognito · Lambda Auth (cache wildcard!) · CloudFront OAC/Cookies', 'Returning narrow single-method ARN in a cached Lambda Authorizer'],
        ],
        retrieval: [
          'How does the Secrets Manager Alternating Users rotation strategy prevent in-flight RDS connections from dropping during password rotation?',
          'Why can enabling Lambda Authorizer caching cause unexpected HTTP 403 errors on sibling API endpoints?',
        ],
        transfer:
          'Select fast: Auto-rotate RDS -> Secrets Manager (+Lambda Extension cache); Free config flags -> SSM Parameter Store (`WithDecryption: true`); L7 SQLi/rate limit -> WAF; Private S3 via CDN -> CloudFront OAC; HLS playlist -> Signed Cookies.',
        check: {
          prompt: 'Which AWS service provides native scheduled zero-downtime RDS password rotation using managed Lambda functions and staging labels?',
          choices: [
            'AWS Secrets Manager',
            'SSM Parameter Store Standard tier',
            'Amazon S3 bucket lifecycle policies',
            'AWS Shield Standard DDoS protection',
          ],
          answerIndex: 0,
          rationale: 'AWS Secrets Manager includes native managed rotation workflows for RDS, Aurora, Redshift, and DocumentDB using `AWSCURRENT` and `AWSPENDING` staging labels.',
        },
      },
    ],
  },
  {
    unit: 3,
    title: 'Chapter 3: Deployment, CI/CD & Infrastructure as Code (CodeBuild, CodeDeploy, CodePipeline, CFN, SAM & CDK)',
    summary:
      'Build reliable continuous delivery pipelines with CodeCommit, CodeBuild buildspec.yml, and CodeArtifact; execute safe CodeDeploy traffic shifts and hooks; coordinate multi-stage cross-account CodePipeline releases; govern CloudFormation stacks, Change Sets, Drift, and StackSets; and accelerate delivery via SAM, CDK, and Elastic Beanstalk.',
    sections: [
      {
        heading: 'Source, Build & Artifact Automation (CodeCommit, CodeBuild buildspec.yml & CodeArtifact)',
        keyTerms: ['codebuild buildspec phases', 'privilegedmode docker builds', 'codebuild caching and reports', 'codeartifact upstream caching', 'codebuild batch matrix and vpc'],
        content:
          'Modern AWS continuous integration starts with Git repositories protected by branch governance (denying direct `codecommit:GitPush` to `refs/heads/main` so every change enters through Pull Request approvals) and automated compilation in **AWS CodeBuild**. CodeBuild executes commands declared in `buildspec.yml` in strict phase order: `install` -> `pre_build` -> `build` -> `post_build` (with optional `finally` blocks running unconditionally on pass or fail). Inject build credentials safely via `env.secrets-manager` and `env.parameter-store` rather than plaintext `env.variables`, enable **PrivilegedMode** whenever running `docker build`, accelerate builds via Local Docker layer caching and S3 dependency caches, publish JUnit/JaCoCo results in `reports`, produce multiple outputs via `secondary-artifacts`, attach CodeBuild to private VPC subnets for integration tests against private RDS databases, run parallel runtime test matrices via **Batch Builds**, and debug buildspecs offline with the **CodeBuild Local Agent**. Store internal npm, PyPI, Maven, and NuGet packages inside **AWS CodeArtifact** domains (which deduplicate assets across repos and cache public upstream registries safely, issuing temporary STS tokens valid up to 12 hours).',
        examples: [
          'Docker build fix: Enabling `PrivilegedMode: true` on the Linux CodeBuild environment resolves `Cannot connect to the Docker daemon` errors.',
          'CodeArtifact token refresh: Temporary tokens generated via `aws codeartifact get-authorization-token` expire at most after 12 hours (43,200s), so refresh in `pre_build`.',
          'Multi-target build: Use `artifacts.secondary-artifacts` to output separate `frontend-dist` and `lambda-zip` bundles from one CodeBuild run.',
        ],
        nonExamples: [
          'Storing private npm auth tokens inside `env.variables` in `buildspec.yml` committed to Git.',
          'Attempting to SSH directly into ephemeral CodeBuild containers instead of using the CodeBuild Local Agent or SSM debug sessions.',
        ],
        misconception:
          'Developers often confuse `buildspec.yml` (CodeBuild compilation and testing) with `appspec.yml` (CodeDeploy runtime deployment hooks and traffic shifting); they belong to two distinct stages of the CI/CD pipeline.',
        dataRows: [
          ['buildspec.yml Order', 'install -> pre_build -> build -> post_build (+ unconditional finally)', 'Expecting pre_build to execute before install configures runtimes'],
          ['Secrets & Docker', 'env.secrets-manager / env.parameter-store · PrivilegedMode for Docker', 'Placing raw API tokens in env.variables or forgetting PrivilegedMode'],
          ['CodeArtifact Domain', 'npm/PyPI/Maven/NuGet · Upstream public cache · 12h max STS token', 'Assuming CodeArtifact auth tokens stay valid forever without refresh'],
        ],
        retrieval: [
          'List the four CodeBuild `buildspec.yml` phases in chronological order and explain when a `finally` block executes.',
          'What two CodeBuild configurations enable (a) building Docker images and (b) running integration tests against a private-subnet RDS cluster?',
        ],
        transfer:
          'Diagnose CI build blockers fast: Docker daemon fail -> PrivilegedMode; Slow Maven/npm -> Local/S3 Cache; Private RDS test -> CodeBuild VPC config; Secret leak -> `env.secrets-manager`; 12h npm 401 -> refresh CodeArtifact token.',
        check: {
          prompt: 'Which AWS CodeBuild environment flag must be turned on so commands inside buildspec.yml can run docker build and push images to ECR?',
          choices: [
            'PrivilegedMode',
            'Secondary artifact path flattening',
            'JUnit XML report group export',
            'Amazon S3 website redirect mode',
          ],
          answerIndex: 0,
          rationale: 'Enabling `PrivilegedMode` on an AWS CodeBuild Linux environment allows the build sandbox to run the Docker daemon for building and pushing container images.',
        },
      },
      {
        heading: 'AWS CodeDeploy (appspec.yml, In-Place, Blue/Green, Canary, Linear, All-at-Once & Lifecycle Hooks)',
        keyTerms: ['codedeploy appspec hooks order', 'canary vs linear rollout timing', 'beforeallowtraffic putlifecycle', 'minimumhealthyhosts fleet math', 'ecs blue green alb listeners'],
        content:
          'AWS CodeDeploy automates safe application rollouts onto EC2/on-premises (requiring the **CodeDeploy Agent**), AWS Lambda, and Amazon ECS using `appspec.yml` (or JSON). For **EC2 In-Place** deployments, master the exact hook order: `ApplicationStop` (runs the *previous* revision’s stop script before downloading!) -> `DownloadBundle` -> `BeforeInstall` -> `Install` (`file_exists_behavior: OVERWRITE` handles pre-existing files) -> `AfterInstall` -> `ApplicationStart` -> `ValidateService`. Protect fleet availability with `MinimumHealthyHosts` (e.g., 75% on 8 hosts keeps at least 6 healthy, updating at most 2 concurrently), or use **EC2/ECS Blue/Green** for instant ALB rollback by keeping the original fleet warm. For **AWS Lambda** and **ECS**, control blast radius with **Canary** (`LambdaCanary10Percent5Minutes`: 10% now, remaining 90% after 5 min), **Linear** (`LambdaLinear10PercentEvery2Minutes`: `(10-1) * 2 = 18` min total), or **AllAtOnce**, paired with CloudWatch Alarm auto-rollbacks. Crucially, Lambda/ECS validation hooks (`BeforeAllowTraffic`, `AfterAllowTraffic`, and ECS `AfterAllowTestTraffic`) MUST call `codedeploy:PutLifecycleEventHookExecutionStatus`—simply returning HTTP 200 causes the deployment to hang and fail!',
        examples: [
          'Linear timing math: `LambdaLinear10PercentEvery2Minutes` shifts 10% at t=0 and adds 10% every 2 minutes across 9 steps (`9 * 2 = 18` minutes total).',
          'Fleet capacity math: 75% `MinimumHealthyHosts` on an 8-instance EC2 fleet keeps `ceil(8 * 0.75) = 6` healthy, so at most `8 - 6 = 2` update concurrently.',
          'Broken stop script recovery: Because `ApplicationStop` executes the old revision’s script before `DownloadBundle`, pass `--ignore-application-stop-failures` once to break out.',
        ],
        nonExamples: [
          'Returning `{ "ok": true }` from a Lambda `BeforeAllowTraffic` hook without calling `codedeploy:PutLifecycleEventHookExecutionStatus`.',
          'Trying to configure an In-Place CodeDeploy agent update on serverless ECS Fargate tasks (ECS strictly uses Blue/Green).',
        ],
        misconception:
          'Many developers compute Linear rollout time as `10 * 2 = 20` minutes for `10PercentEvery2Minutes`; because the first 10% shifts immediately at minute 0, only 9 intervals elapse (`9 * 2 = 18` minutes).',
        dataRows: [
          ['EC2 In-Place Order', 'ApplicationStop -> DownloadBundle -> Before/Install/After -> Start -> Validate', 'Editing ApplicationStop and expecting the NEW script to run first'],
          ['Canary vs. Linear', 'Canary: 2 steps (X% now, rest after T) · Linear: (ceil(100/X)-1)*T mins', 'Computing 10 intervals instead of 9 for 10% Linear rollouts'],
          ['Lambda & ECS Hooks', 'BeforeAllowTraffic · AfterAllowTraffic · ECS AfterAllowTestTraffic', 'Forgetting codedeploy:PutLifecycleEventHookExecutionStatus callback'],
        ],
        retrieval: [
          'How many minutes does `LambdaLinear10PercentEvery3Minutes` take from initial 10% traffic shift to 100% completion?',
          'Why does a Lambda `BeforeAllowTraffic` validation hook hang and fail even after returning `{ "status": "ok" }`?',
        ],
        transfer:
          'Check CodeDeploy traps: Linear time = `(100/step - 1) * interval`; EC2 stop bug -> old revision ran first; Lambda/ECS hook stall -> missing `PutLifecycleEventHookExecutionStatus`; ECS mode -> Blue/Green only.',
        check: {
          prompt: 'Which CodeDeploy API call must a Lambda BeforeAllowTraffic validation function execute to signal that smoke tests passed and traffic shifting may proceed?',
          choices: [
            'PutLifecycleEventHookExecutionStatus',
            'PutJobSuccessResult on AWS CodePipeline',
            'UpdateAlias traffic weight directly',
            'PutMetricData error count zero',
          ],
          answerIndex: 0,
          rationale: 'CodeDeploy waits for Lambda and ECS lifecycle validation hooks to explicitly call `codedeploy:PutLifecycleEventHookExecutionStatus` with `Succeeded` or `Failed`.',
        },
      },
      {
        heading: 'AWS CodePipeline (Multi-Stage Orchestration, Manual Approvals, Triggers & Cross-Account Artifacts)',
        keyTerms: ['codepipeline s3 artifact store', 'cross-account kms cmk requirement', 'runorder parallel vs sequential', 'codepipeline putjobsuccessresult', 'change_set_replace and imagedefinitions'],
        content:
          'AWS CodePipeline orchestrates end-to-end software release stages (Source -> Build -> Test -> Approval -> Deploy), passing zipped `OutputArtifacts` and `InputArtifacts` between stages through an encrypted **Amazon S3 Artifact Store**. For **cross-account deployments** (Tools Account -> Production Account), you MUST encrypt that S3 Artifact Store using a **KMS Customer Managed Key (CMK)**—never the default AWS-managed `aws/s3` key, whose policy cannot be edited to allow external accounts. Connect GitHub/Bitbucket/GitLab via **AWS CodeConnections** (GitHub App webhooks) and use CodePipeline V2 **Git Trigger Filters** (`filePaths`, `tags`) plus execution modes (`SUPERSEDED` cancels stale queued builds, `QUEUED` runs every commit FIFO, `PARALLEL` runs concurrently). Inside any stage, actions with the same `runOrder` run in parallel before advancing to the next `runOrder`. Pass dynamic strings across stages with CodeBuild `exported-variables` (`#{Namespace.Var}`), gate production releases with **Manual Approval** (SNS notifications) or disabled Stage Transitions during freeze windows, preview infrastructure diffs via CloudFormation `CHANGE_SET_REPLACE` -> Approval -> `CHANGE_SET_EXECUTE`, deploy standard ECS rolling updates using `imagedefinitions.json`, extract static S3 bundles (`Extract: true`), monitor states via EventBridge rules, and signal custom Lambda actions via `codepipeline:PutJobSuccessResult`.',
        examples: [
          'Parallel test stage: Give Unit Tests, SAST, and License Checks `runOrder: 1` so all three execute simultaneously, and Integration Tests `runOrder: 2`.',
          'Freeze window: Disable only the Transition arrow between Staging and Production during Black Friday so Dev/Staging CI keeps testing commits uninterrupted.',
          'Fast recovery: Click **Retry Stage** on a transiently failed Deploy stage instead of pushing an empty commit that wastes 10 minutes rebuilding.',
        ],
        nonExamples: [
          'Using the default AWS-managed `aws/s3` KMS key on the CodePipeline Artifact Store when deploying into a separate Production AWS Account.',
          'Forgetting to check `Extract file before deploy` on an S3 Deploy action, uploading a single raw `.zip` file to a React website bucket.',
        ],
        misconception:
          'Developers often confuse the callback APIs of CodePipeline and CodeDeploy: direct CodePipeline Lambda Invoke actions call `codepipeline:PutJobSuccessResult`, whereas CodeDeploy lifecycle hooks call `codedeploy:PutLifecycleEventHookExecutionStatus`.',
        dataRows: [
          ['Cross-Account & Modes', 'S3 Artifact Store + KMS CMK · SUPERSEDED vs. QUEUED vs. PARALLEL', 'Leaving default aws/s3 key on cross-account CodePipeline artifact bucket'],
          ['Stage Controls', 'Same runOrder = parallel · Manual Approval · Disable Transition · Retry Stage', 'Assigning runOrder 1, 2, 3 when parallel test execution was intended'],
          ['Deploy Integrations', 'CFN CHANGE_SET_REPLACE/EXECUTE · ECS imagedefinitions.json · S3 Extract', 'Using CREATE_UPDATE before Manual Approval instead of Change Sets'],
        ],
        retrieval: [
          'Why must a cross-account CodePipeline encrypt its S3 Artifact Store with a KMS Customer Managed Key instead of the default `aws/s3` key?',
          'How do `runOrder` integers control parallel vs. sequential execution inside a single CodePipeline stage?',
        ],
        transfer:
          'Spot CodePipeline patterns immediately: Cross-account fail -> KMS CMK on artifact bucket; Parallel tests -> equal `runOrder`; CFN preview -> `CHANGE_SET_REPLACE` + Approval + `EXECUTE`; Lambda action -> `PutJobSuccessResult`.',
        check: {
          prompt: 'Which artifact file must a CodeBuild stage emit so a standard Amazon ECS CodePipeline deploy action updates the service with the new ECR image URI?',
          choices: [
            'imagedefinitions.json',
            'buildspec-deploy.yaml',
            'ecs-cluster-manifest.csv',
            'cloudformation-exports.txt',
          ],
          answerIndex: 0,
          rationale: 'The standard Amazon ECS deploy action in AWS CodePipeline reads `imagedefinitions.json` mapping each container name to its newly built ECR image URI.',
        },
      },
      {
        heading: 'AWS CloudFormation (Templates, Intrinsic Functions, Change Sets, Drift, Nested Stacks & StackSets)',
        keyTerms: ['ref getatt sub importvalue', 'deletionpolicy retain snapshot', 'cloudformation drift detection', 'nested stacks vs stacksets', 'stack policy and creationpolicy'],
        content:
          'AWS CloudFormation declares AWS infrastructure reproducibly in YAML or JSON templates. Master core intrinsic functions: `!Ref` (parameter value or resource physical ID), `!GetAtt` (secondary attributes like `Arn` or `Endpoint.Address`), `!Sub` (interpolating variables and Pseudo Parameters `AWS::Region` / `AWS::AccountId`), `!FindInMap` (static `Mappings` tables), `!Equals`/`!If` (`Conditions` for environment-specific resources like prod-only read replicas), and cross-stack `Outputs` + `Export` paired with `Fn::ImportValue` (same account and region). Protect stateful production data using three distinct safeguards: **DeletionPolicy** (`Retain` or `Snapshot` on stack deletion), **Termination Protection** (blocks `DeleteStack`), and **Stack Policies** (blocks accidental `Update:Replace`/`Update:Delete` on protected resources during `UpdateStack`!). Preview updates with **Change Sets**, audit out-of-band console edits with **Drift Detection**, wait for EC2 `cfn-signal` health via **CreationPolicy**, extend provisioning via **Lambda Custom Resources**, pass `--capabilities CAPABILITY_NAMED_IAM` for custom-named IAM roles, decompose large templates (500-resource stack limit) with **Nested Stacks** (`AWS::CloudFormation::Stack`), and roll out across multiple accounts and regions with **StackSets** (`MaxConcurrentPercentage` / `FailureTolerancePercentage`).',
        examples: [
          'StackSets concurrency math: Across 20 target accounts, `MaxConcurrentPercentage: 25` runs `floor(20 * 0.25) = 5` concurrently, and `FailureTolerancePercentage: 10` halts after exceeding 2 failures.',
          'Dynamic secrets: Inject RDS passwords securely via `{{resolve:secretsmanager:my-secret:SecretString:password}}` instead of plaintext parameters.',
          'Stuck DELETE_FAILED S3 bucket: Either empty the S3 bucket first or pass `--retain-resources <BucketLogicalId>` on `delete-stack`.',
        ],
        nonExamples: [
          'Relying on Stack Termination Protection to stop a bad `UpdateStack` from replacing a production RDS instance (requires a Stack Policy!).',
          'Using Nested Stacks expecting to deploy across 30 separate AWS accounts and 4 regions (requires StackSets!).',
        ],
        misconception:
          'Candidates often think CloudFormation Change Sets detect manual AWS Console edits; Change Sets diff only the *new* template against the *prior* template—use **Drift Detection** to inspect live AWS state for manual console drift.',
        dataRows: [
          ['Protection Triad', 'DeletionPolicy (on delete) · Termination Protection (blocks delete) · Stack Policy (blocks update)', 'Assuming Termination Protection blocks UpdateStack resource replacements'],
          ['Reuse & Multi-Account', 'Cross-Stack Export (same acct/reg) · Nested Stacks (modularity) · StackSets (multi-acct/reg)', 'Trying to use Fn::ImportValue across two different AWS Regions'],
          ['Validation & Signals', 'AllowedValues · CreationPolicy + cfn-signal · Drift Detection · CAPABILITY_NAMED_IAM', 'Passing CAPABILITY_IAM alone when template defines explicit RoleName'],
        ],
        retrieval: [
          'Differentiate Termination Protection, `DeletionPolicy: Retain`, and a CloudFormation Stack Policy.',
          'When should you choose Nested Stacks vs. Cross-Stack Exports vs. StackSets?',
        ],
        transfer:
          'Decode CloudFormation fast: Manual console edit -> Drift Detection; Protect DB on update -> Stack Policy; Wait for EC2 boot -> CreationPolicy + `cfn-signal`; Multi-account/region -> StackSets; Custom IAM name -> `CAPABILITY_NAMED_IAM`.',
        check: {
          prompt: 'Which CloudFormation capability identifies when an engineer manually modified an EC2 Security Group rule in the AWS Console outside the stack template?',
          choices: [
            'Drift Detection',
            'CloudFormation Change Set preview',
            'Stack Termination Protection lock',
            'Cross-stack Export value import',
          ],
          answerIndex: 0,
          rationale: 'CloudFormation Drift Detection inspects actual live AWS resource configurations against the expected stack template properties to report out-of-band console drift.',
        },
      },
      {
        heading: 'AWS SAM (sam build/sam deploy), AWS CDK & Elastic Beanstalk Deployment Policies',
        keyTerms: ['sam serverless transform macro', 'sam local invoke and sync', 'aws cdk l1 l2 l3 constructs', 'cdk bootstrap synth diff', 'elastic beanstalk deployment policies'],
        content:
          'Higher-level IaC and PaaS frameworks accelerate developer iteration while synthesizing standard CloudFormation under the hood. **AWS SAM** extends CloudFormation via `Transform: AWS::Serverless-2016-10-31`, shrinking serverless templates dramatically and automating CodeDeploy canary/linear rollouts declaratively via `AutoPublishAlias` + `DeploymentPreference`. Use `sam build --use-container` to compile native Linux binary dependencies cleanly on macOS/Windows laptops, `sam local invoke` / `sam local start-api` for local Docker testing, `sam deploy --guided` (persisted in `samconfig.toml`), and `sam sync --watch --code` for fast dev-only code hot-syncs. **AWS CDK** models cloud infrastructure in TypeScript, Python, Java, C#, or Go across **L1** (`Cfn*` 1:1 CloudFormation), **L2** (smart defaults + `.grantRead()`), and **L3** (multi-service architectural patterns)—always run `cdk bootstrap` once per account/region, then `cdk synth`, `cdk diff`, and `cdk deploy`. For managed web apps on **Elastic Beanstalk**, customize resources via `.ebextensions/*.config` (and `.platform/` hooks on AL2/AL2023), ALWAYS provision production RDS databases **externally** outside Beanstalk so terminating an environment never deletes live data, and select the exact deployment policy: `All at once` (downtime), `Rolling` (reduced capacity), `Rolling with additional batch` (zero capacity loss, low extra cost), `Immutable` (parallel temporary ASG, instant rollback), `Traffic Splitting` (immutable + ALB canary %), or **Blue/Green** (`Swap Environment URLs`).',
        examples: [
          'Beanstalk batch math: A 10-instance fleet using `Rolling with additional batch` (batch size 2) peaks at `10 + 2 = 12` instances with zero capacity drop (vs. 20 peak for `Immutable`).',
          'macOS Python wheels: Running `sam build --use-container` compiles `psycopg2` inside an Amazon Linux Lambda Docker image so binary `.so` libraries work on AWS.',
          'Safe CDK prod preview: Run `cdk synth` and `cdk diff` before `cdk deploy` to inspect every IAM policy change and destructive replacement.',
        ],
        nonExamples: [
          'Creating a production RDS PostgreSQL database *inside* an Elastic Beanstalk environment configuration where terminating the environment destroys the database.',
          'Using `sam sync --watch` to push unreviewed direct API overrides into a production AWS account.',
        ],
        misconception:
          'Learners frequently confuse Elastic Beanstalk `Immutable` with `Blue/Green`; Immutable runs inside a *single* environment using a temporary parallel ASG, whereas Blue/Green creates a completely separate second environment and swaps DNS via `Swap Environment URLs`.',
        dataRows: [
          ['AWS SAM CLI', 'sam build --use-container · sam local invoke/start-api · sam sync (dev only)', 'Deploying macOS-compiled C extensions to x86_64 Lambda without --use-container'],
          ['AWS CDK Layers', 'L1 (Cfn*) · L2 (defaults/grant*) · L3 (patterns) · bootstrap -> synth -> diff', 'Skipping cdk bootstrap in a new account/region before deploying assets'],
          ['Beanstalk Policies', 'AllAtOnce · Rolling · Rolling+Batch · Immutable · TrafficSplit · Blue/Green CNAME', 'Embedding production RDS inside Beanstalk (deleted when environment terminates)'],
        ],
        retrieval: [
          'Compare Elastic Beanstalk `Rolling`, `Rolling with additional batch`, `Immutable`, and `Traffic Splitting` on peak capacity and rollback speed.',
          'What is the difference between CDK L1, L2, and L3 constructs, and what does `cdk bootstrap` provision?',
        ],
        transfer:
          'Match tool & policy cleanly: SAM header -> `AWS::Serverless-2016-10-31`; Native Linux deps -> `sam build --use-container`; CDK preview -> `cdk diff`; Zero Beanstalk downtime + low extra cost -> `Rolling with additional batch`; Instant single-env rollback -> `Immutable`.',
        check: {
          prompt: 'Which AWS Elastic Beanstalk deployment policy preserves 100% live fleet capacity using only a small extra temporary batch of EC2 instances instead of doubling the whole fleet?',
          choices: [
            'Rolling with additional batch',
            'All at once in-place fleet overwrite',
            'Immutable full-capacity parallel group',
            'Standard rolling capacity-reducing batch',
          ],
          answerIndex: 0,
          rationale: '`Rolling with additional batch` launches one extra temporary batch first so live capacity never dips below 100%, avoiding the 2x peak instance cost of a full Immutable deployment.',
        },
      },
    ],
  },
  {
    unit: 4,
    title: 'Chapter 4: Troubleshooting, Monitoring & Optimization (CloudWatch, X-Ray, Caching, Retries & Tuning)',
    summary:
      'Diagnose and accelerate production cloud applications using CloudWatch EMF, Logs Insights, Composite Alarms, and Data Protection; AWS X-Ray segments, subsegments, annotations, and sampling rules; ElastiCache, CloudFront, and API Gateway caching; HTTP 4xx/5xx triage, exponential backoff with jitter, idempotency, and retry budgets; and Lambda power tuning, RDS Proxy, and S3 multipart optimization.',
    sections: [
      {
        heading: 'Amazon CloudWatch (Logs, Metrics, Embedded Metric Format, Alarms, Dashboards & Logs Insights)',
        keyTerms: ['cloudwatch embedded metric format', 'unified cloudwatch agent os metrics', 'cloudwatch logs insights queries', 'composite alarms and metric math', 'synthetics canaries and data protection'],
        content:
          'Amazon CloudWatch unifies metrics, structured logs, alarms, and proactive synthetic monitoring across AWS applications. Remember EC2 hypervisor boundaries: CPU, disk I/O, and network appear automatically, whereas OS-level **RAM memory and filesystem disk space** require installing the **Unified CloudWatch Agent**. In high-throughput Lambda functions, avoid synchronous `PutMetricData` calls—emit structured **Embedded Metric Format (EMF)** JSON to stdout so CloudWatch extracts up to 100 custom metrics per log event asynchronously with zero handler latency! Use **High-Resolution Custom Metrics** (`StorageResolution: 1`) for 1-second granularity and 10-second alarms, **Metric Math** for percentage error-rate alarms (`Errors / Invocations * 100`), **Composite Alarms** to suppress alert storms across correlated alarms, `TreatMissingData: notBreaching` on sparse workloads, and explicit **Log Group Retention Policies** (default is Never Expire!). Run interactive SQL-like pipe queries via **CloudWatch Logs Insights**, stream live matching logs to OpenSearch/Kinesis via **Subscription Filters**, redact PII automatically with **Data Protection Policies**, surface DynamoDB hot keys with **Contributor Insights**, probe critical user flows 24/7 via **Synthetics Canaries**, unify multi-account views via **Cross-Account Observability**, and tune Lambda log verbosity dynamically via **Advanced Logging Controls** without redeploying code.',
        examples: [
          'EMF zero-latency metrics: Printing a single EMF JSON block to stdout logs high-cardinality request metadata AND publishes custom `CheckoutLatencyMs` metrics asynchronously.',
          'M-of-N alarm rule: Setting `EvaluationPeriods: 5, DatapointsToAlarm: 3` triggers `ALARM` when any 3 of the last 5 1-minute periods breach, cutting false flaps.',
          'Sparse Lambda alarm: Setting `TreatMissingData: notBreaching` prevents an hourly export Lambda’s `Errors` alarm from flipping to `INSUFFICIENT_DATA` every quiet period.',
        ],
        nonExamples: [
          'Enabling EC2 Detailed Monitoring (1-minute hypervisor metrics) expecting guest OS RAM utilization to appear automatically.',
          'Creating a CloudWatch Metric Filter expecting it to retroactively query the past 6 hours of historical JSON logs (use Logs Insights!).',
        ],
        misconception:
          'Candidates often confuse CloudWatch Logs Metric Filters with Logs Insights; Metric Filters continuously extract numeric metrics from *new* incoming logs going forward, whereas Logs Insights executes interactive ad-hoc aggregations over *historical* stored logs.',
        dataRows: [
          ['Metrics & EMF', 'Unified Agent (OS RAM/Disk) · EMF (stdout -> 100 metrics) · StorageResolution: 1', 'Calling synchronous PutMetricData inside a 4,000 RPS Lambda handler'],
          ['Alarms & Noise Control', 'Metric Math (%) · Composite Alarm · M-of-N · TreatMissingData: notBreaching', 'Alerting on raw error counts across 20x diurnal traffic swings'],
          ['Logs & Proactive Ops', 'Logs Insights · Subscription Filter (live) · Data Protection (PII) · Synthetics', 'Using S3 CreateExportTask when real-time OpenSearch streaming is required'],
        ],
        retrieval: [
          'Why is CloudWatch Embedded Metric Format (EMF) preferred over synchronous `cloudwatch:PutMetricData` inside high-throughput Lambda handlers?',
          'How do CloudWatch Logs Subscription Filters, Metric Filters, and Logs Insights serve three different operational jobs?',
        ],
        transfer:
          'Map CloudWatch needs fast: EC2 RAM/disk -> Unified Agent; Fast Lambda custom metrics -> EMF; Historical JSON p95 -> Logs Insights; Live log stream -> Subscription Filter; Mask SSN/cards -> Data Protection Policy; 3 AM checkout check -> Synthetics Canary.',
        check: {
          prompt: 'Which Amazon CloudWatch feature lets high-volume Lambda functions publish custom business metrics asynchronously through structured stdout logs with zero API round-trip overhead?',
          choices: [
            'Embedded Metric Format',
            'Synchronous PutMetricData loop',
            'CloudWatch Synthetics Canary probe',
            'Amazon S3 hourly log export task',
          ],
          answerIndex: 0,
          rationale: 'CloudWatch Embedded Metric Format (EMF) automatically extracts custom CloudWatch metrics asynchronously from structured JSON written to Lambda stdout.',
        },
      },
      {
        heading: 'AWS X-Ray Distributed Tracing (Segments, Subsegments, Annotations vs. Metadata, Sampling & Service Map)',
        keyTerms: ['x-amzn-trace-id header propagation', 'xray annotations vs metadata', 'xray reservoir and fixed rate', 'xray daemon udp 2000 sidecar', 'adot opentelemetry distribution'],
        content:
          'AWS X-Ray stitches distributed requests across API Gateway, ALB, Lambda, ECS, EC2, SQS, SNS, and DynamoDB into visual Service Maps and per-request timelines using the `X-Amzn-Trace-Id` header (retaining traces for 30 days with optional KMS CMK encryption). Understand the trace anatomy: **Segments** represent compute services handling a request; **Subsegments** break down granular downstream SDK/HTTP calls or custom helper functions (requiring X-Ray SDK `patch_all()` or **AWS Distro for OpenTelemetry [ADOT]**—enabling Lambda Active Tracing alone emits only the outer `Initialization`/`Invocation` segment!). Remember the classic DVA-C02 contrast: **Annotations** are indexed key-value pairs (max 50/trace) searchable in filter expressions and **X-Ray Groups**, whereas **Metadata** stores arbitrary non-indexed JSON objects for post-lookup debugging. On EC2 and ECS Fargate, run the **X-Ray Daemon** (or ADOT sidecar) listening on **UDP port 2000** with `xray:PutTraceSegments` and `xray:PutTelemetryRecords` permissions. Control ingestion costs via centralized **Sampling Rules** (default: Reservoir = 1 req/sec + Fixed Rate = 5% of remaining traffic, e.g., `1 + 0.05 * 200 = 11` out of 201 RPS) and decode status badges immediately: **Error = 4xx**, **Fault = 5xx**, **Throttle = 429**.',
        examples: [
          'Sampling math: At 201 RPS under default X-Ray sampling (Reservoir 1 + 5% fixed rate), X-Ray traces `1 + 0.05 * (201 - 1) = 11` requests/second.',
          'Cold-start confirmation: Seeing an `Initialization` subsegment bar before `Invocation` inside a Lambda X-Ray trace confirms that invocation hit a cold start.',
          'Cost hygiene: Add a high-priority X-Ray Sampling Rule setting `FixedRate: 0, ReservoirSize: 0` for `GET /health` probes and `100%` for `POST /checkout`.',
        ],
        nonExamples: [
          'Putting `customerTier` inside X-Ray **Metadata** and expecting `annotation.customerTier = "vip"` filter queries to match.',
          'Enabling Active Tracing on Lambda without patching `boto3`/AWS SDK and wondering why individual DynamoDB subsegments are missing.',
        ],
        misconception:
          'Developers often assume X-Ray traces 100% of production traffic once enabled or confuse Fault vs. Error; X-Ray defaults to 1 RPS + 5% sampling, and strictly maps Error = 4xx client, Fault = 5xx server, and Throttle = 429.',
        dataRows: [
          ['Annotations vs. Metadata', 'Annotations: indexed, searchable, max 50 · Metadata: non-indexed JSON blobs', 'Storing searchable VIP filter keys inside non-indexed Metadata'],
          ['Compute Instrumentation', 'Lambda: managed daemon + SDK patch · ECS/EC2: Daemon/ADOT sidecar UDP 2000', 'Forgetting the UDP 2000 X-Ray/ADOT sidecar in ECS Fargate tasks'],
          ['Status & Sampling', 'Error=4xx · Fault=5xx · Throttle=429 · Default: 1/s reservoir + 5% rate', 'Assuming X-Ray Error means 5xx server crash instead of 4xx client error'],
        ],
        retrieval: [
          'Under the default X-Ray sampling rule (1 RPS reservoir + 5% rate), how many requests are traced in a second with 101 incoming requests?',
          'Contrast X-Ray Segments, Subsegments, Annotations, and Metadata.',
        ],
        transfer:
          'Recall X-Ray anchors fast: Searchable -> Annotations; Non-indexed JSON -> Metadata; Missing boto3 bars -> patch SDK/ADOT; ECS missing traces -> UDP 2000 sidecar + `PutTraceSegments`; 4xx=Error, 5xx=Fault, 429=Throttle.',
        check: {
          prompt: 'Which AWS X-Ray data field is indexed for console filter expressions and X-Ray Group metrics (up to 50 key-value pairs per trace)?',
          choices: [
            'Annotations',
            'Unindexed trace Metadata blobs',
            'HTTP X-Forwarded-For client header',
            'Lambda Initialization overhead bar',
          ],
          answerIndex: 0,
          rationale: 'X-Ray **Annotations** are indexed key-value pairs (strings, numbers, booleans) specifically designed for search filter expressions and X-Ray Groups, unlike non-indexed Metadata.',
        },
      },
      {
        heading: 'Caching Strategies (ElastiCache Redis vs. Memcached, Lazy Loading, Write-Through, CloudFront & API Gateway)',
        keyTerms: ['redis valkey vs memcached', 'lazy loading vs write-through', 'cache stampede ttl jitter', 'cloudfront cache vs origin request policy', 'api gateway cache key and invalidation'],
        content:
          'Caching collapses origin load and slashes latency from tens of milliseconds to sub-millisecond reads—yet poor cache design causes stale reads, OOM failures, or catastrophic stampedes. At the database layer, choose **ElastiCache for Redis OSS / Valkey** for rich data structures (Sorted Sets for leaderboards), Multi-AZ automatic failover, snapshots, and TLS/AUTH; choose **ElastiCache for Memcached** for pure multi-threaded ephemeral key-value caching with zero persistence. Compare **Lazy Loading (Cache-Aside)** (caches only requested keys, survives node failure, suffers cold-miss latency and stale window until TTL) against **Write-Through** (updates cache on every DB write for high freshness, pair with TTL + `allkeys-lru` eviction so never-read writes never trigger `OOM` under `volatile-lru`!). Protect RDS from **cache stampedes** (when hit ratio drops from 95% to 50%, origin RPS spikes **10x**!) using TTL jitter or request coalescing. Remember **DAX** bypasses cache on `ConsistentRead: true` and misses out-of-band direct DynamoDB writes until TTL. At the edge and API tiers, keep **CloudFront Cache Policies** minimal (put non-varying origin headers into **Origin Request Policies**!), collapse global origin misses with **Origin Shield**, run sub-millisecond URL rewrites in **CloudFront Functions**, invalidate `/index.html` alongside hashed JS filenames, and register query params as API Gateway **Cache Keys** (invalidate per-key via `Cache-Control: max-age=0` + `execute-api:InvalidateCache`).',
        examples: [
          'Hit-ratio surge math: At 20,000 RPS, 95% cache hits send only `1,000` RPS to RDS; a cache flush dropping hit ratio to 50% slams RDS with `10,000` RPS—a 10x surge.',
          'CloudFront policy split: Exclude `Referer` and `CloudFront-Viewer-Country` from the Cache Policy and pass them in an Origin Request Policy so edge hit ratio stays high.',
          'Redis OOM fix: Keys written without TTLs under `volatile-lru` can never be evicted; assign TTLs or switch `maxmemory-policy` to `allkeys-lru`.',
        ],
        nonExamples: [
          'Forwarding all cookies, query strings, and `User-Agent` inside a CloudFront Cache Policy, collapsing cache hit ratio below 5%.',
          'Enabling API Gateway Stage Caching on `GET /items` with query parameter `region=eu` without marking `region` as a Caching Key Parameter.',
        ],
        misconception:
          'Developers often assume `volatile-lru` evicts old keys safely when Redis fills up; `volatile-lru` ONLY evicts keys with an explicit TTL (`EXPIRE`)—keys lacking a TTL cause immediate `OOM command not allowed` write failures.',
        dataRows: [
          ['Redis vs. Memcached', 'Redis/Valkey: Sorted Sets, Multi-AZ failover, RDB/AOF · Memcached: multithreaded KV', 'Choosing Memcached when Multi-AZ failover and Sorted Set leaderboards are needed'],
          ['Lazy vs. Write-Through', 'Lazy: load on miss (stale risk) · Write-Through: update on write (churn risk + TTL)', 'Using Write-Through without TTL/LRU and exhausting cache RAM on cold writes'],
          ['Edge & API Caching', 'CF Cache vs. Origin Request Policy · Origin Shield · CF Functions · APIGW Cache Keys', 'Putting analytics-only headers inside CloudFront Cache Key instead of Origin Policy'],
        ],
        retrieval: [
          'By what factor does origin RDS traffic increase when an ElastiCache cluster’s hit ratio drops from 95% to 50%?',
          'How do CloudFront Cache Policies and Origin Request Policies work together to keep edge Cache Hit Ratio high?',
        ],
        transfer:
          'Diagnose cache issues immediately: Leaderboards/Failover -> Redis/Valkey; 10x DB spike on expiry -> Cache stampede + TTL jitter; Low CF hit ratio -> Trim Cache Policy, move to Origin Request Policy; Redis OOM -> TTLs + `allkeys-lru`.',
        check: {
          prompt: 'Which Amazon CloudFront policy forwards viewer headers like Referer to the backend origin on cache misses without splitting the edge Cache Key?',
          choices: [
            'Origin Request Policy',
            'Response Headers Security Policy',
            'CloudFront Field-Level Encryption',
            'Origin Access Control bucket policy',
          ],
          answerIndex: 0,
          rationale: 'An Origin Request Policy forwards extra headers, cookies, and query parameters to the origin on cache misses while keeping them completely excluded from the CloudFront Cache Key.',
        },
      },
      {
        heading: 'Debugging HTTP 4xx/5xx, Throttling, Exponential Backoff with Jitter, Idempotency & Retry Budgets',
        keyTerms: ['exponential backoff full jitter', 'idempotency key conditional put', 'adaptive retry budget', 'alb 502 keepalive mismatch', 'dynamodb batch unprocesseditems'],
        content:
          'Resilient AWS applications classify HTTP errors rigorously before retrying: **400/401/403/404** are deterministic client mistakes that fail every time and must NOT be blindly retried, whereas **429 (Throttling)** and **5xx (500/502/503/504)** are transient faults suited for **Exponential Backoff with Randomized Jitter** (`min(cap, base * 2^attempt)` with Full Jitter picking `[0, maxDelay]`) so competing clients never create synchronized thundering herds. Bound fleet-wide retry amplification during partial brownouts using **Retry Budgets** (AWS SDK `adaptive` retry mode capping retries to ~10% of healthy traffic) and **Circuit Breakers** (failing fast when external vendors hang). Because retries and at-least-once queues inevitably deliver duplicate requests, protect mutating endpoints (`POST /charges`) with client-supplied **Idempotency Keys** enforced atomically via DynamoDB conditional `PutItem` (`attribute_not_exists(idempotencyKey)`). Master signature AWS failure modes: API Gateway `403 Missing Authentication Token` = unmapped path/method or undeployed stage; API Gateway `500` with zero Lambda logs = missing Lambda resource-policy invoke permission; VPC Lambda 30s timeout to Stripe = missing NAT Gateway route in private subnet; Node.js Lambda timeout after work finishes = open keep-alive socket on event loop; ALB intermittent `502` = backend `keepAliveTimeout` shorter than ALB’s 60s idle timeout (set backend > 60s!); DynamoDB `BatchWriteItem` `200 OK` missing rows = unretried `UnprocessedItems`; S3 `403` on `GetObject` = missing `kms:Decrypt` or missing `s3:ListBucket` on non-existent key.',
        examples: [
          'Backoff math: With `base = 200 ms, cap = 5,000 ms`, attempt 4 reaches `200 * 2^4 = 3,200 ms`, while attempt 6 (`12,800 ms`) caps cleanly at `5,000 ms`.',
          'ALB 502 fix: Raising Node.js Express `server.keepAliveTimeout` from 5 seconds to 65 seconds (above ALB’s 60s idle timeout) eliminates intermittent 502 socket-closure races.',
          'SDK troubleshooting: Enable AWS SDK wire/debug logging (or `aws ... --debug`) locally to capture exact SigV4 headers, `x-amzn-requestid`, and retry backoff traces.',
        ],
        nonExamples: [
          'Treating HTTP 200 OK from DynamoDB `BatchWriteItem` as proof all 25 items succeeded without checking `UnprocessedItems`.',
          'Retrying HTTP 400 `ValidationException` in a tight loop without backoff or idempotency protection.',
        ],
        misconception:
          'Developers often assume HTTP 429 should not be retried because it starts with `4xx`, or that DynamoDB `BatchWriteItem` throws HTTP 400/429 when individual items throttle; HTTP 429 *must* be retried with jittered backoff, and `BatchWriteItem` returns `200 OK` with `UnprocessedItems`!',
        dataRows: [
          ['Retry Discipline', 'Retry 429/5xx only · Exp Backoff + Jitter · Retry Budget (~10%) · Circuit Breaker', 'Blindly retrying 400 errors or retrying without jitter during outages'],
          ['Duplicate Safety', 'Client Idempotency-Key + DynamoDB attribute_not_exists() conditional write', 'Storing processed charge IDs in local Lambda /tmp memory'],
          ['Classic AWS Error Traps', 'APIGW 403 Missing Auth Token · ALB 502 keepAlive < 60s · BatchWrite UnprocessedItems', 'Raising ALB idle timeout while leaving Node.js keepAliveTimeout at 5s'],
        ],
        retrieval: [
          'Why does an ECS Node.js service behind an ALB produce intermittent HTTP 502 Bad Gateway errors when `keepAliveTimeout` is 5 seconds and ALB idle timeout is 60 seconds?',
          'How do Exponential Backoff with Jitter, Retry Budgets, and Idempotency Keys work together to stabilize a payment API?',
        ],
        transfer:
          'Triage AWS errors in seconds: 403 Missing Auth Token -> bad path/stage; APIGW 500 + 0 Lambda logs -> missing invoke resource policy; VPC Lambda timeout -> NAT Gateway; ALB 502 -> backend `keepAliveTimeout > 60s`; Missing BatchWrite rows -> `UnprocessedItems`.',
        check: {
          prompt: 'Which DynamoDB BatchWriteItem response field must application code inspect and retry with exponential backoff even when the API returns HTTP 200 OK?',
          choices: [
            'UnprocessedItems',
            'LastEvaluatedKey pointer',
            'ConsumedCapacity total count',
            'ItemCollectionMetrics size',
          ],
          answerIndex: 0,
          rationale: 'DynamoDB `BatchWriteItem` returns HTTP 200 OK on partial batch failures and lists any throttled write requests inside `UnprocessedItems` for client backoff retries.',
        },
      },
      {
        heading: 'Performance Tuning (Lambda Power/Memory Scaling, RDS Proxy, S3 Multipart/Prefix Scaling & Cost Optimization)',
        keyTerms: ['lambda 1769mb vcpu power tuning', 'arm64 graviton2 price performance', 'amazon rds proxy pooling', 's3 multipart parallel byte-range', 's3 prefix 3500 put 5500 get'],
        content:
          'True AWS optimization pairs architectural telemetry with exact cloud cost-performance math. In **AWS Lambda**, CPU scales linearly with configured memory at **1 full vCPU per 1,769 MB** (up to 6 vCPUs at 10,240 MB): for CPU-bound tasks, increasing RAM from 512 MB to 2,048 MB can cut runtime so sharply that total GB-seconds—and monthly cost—actually *drop*! Benchmark every critical function with **AWS Lambda Power Tuning**, migrate interpreted/multi-arch code to **arm64 (AWS Graviton2)** for up to 34% better price-performance, shrink Node.js cold starts via tree-shaken modular **AWS SDK v3** (`@aws-sdk/client-dynamodb`), and eliminate NAT Gateway per-GB charges via free **S3/DynamoDB VPC Gateway Endpoints**. Protect relational databases from serverless connection storms using **Amazon RDS Proxy** (multiplexing connections and cutting failover disruption up to 66%). Optimize **Amazon S3** with **Multipart Upload** (recommended > 100 MB, mandatory > 5 GB; 5 MB–5 GB parts, up to 10,000 parts—always add an `AbortIncompleteMultipartUpload` Lifecycle rule!), **Byte-Range Fetches** for partial/parallel reads, **S3 Transfer Acceleration** for long-distance uploads, and multi-prefix key layouts (**3,500 PUT/s** and **5,500 GET/s** per prefix). Finally, cut steady compute/data spend with DynamoDB **Provisioned + Auto Scaling**, **DynamoDB Standard-IA** (for storage-dominant tables > 50% storage cost), **FARGATE_SPOT** (up to 70% off fault-tolerant batch containers), and **AWS Compute Optimizer** rightsizing.',
        examples: [
          'Lambda Power Tuning win: Running 1M calls at 512 MB/800 ms uses `400,000 GB-s`, whereas 2,048 MB/180 ms uses `360,000 GB-s`—4.4x faster AND 10% cheaper.',
          'S3 Multipart & Prefix math: Uploading 2,048 MB at 64 MB/part creates `32` parallel resumable parts; sustaining 20,000 GETs/sec needs at least `ceil(20000 / 5500) = 4` prefixes.',
          'RDS connection storm fix: Placing **Amazon RDS Proxy** between 800 concurrent Lambda sandboxes and Aurora PostgreSQL stops `too many connections` failures immediately.',
        ],
        nonExamples: [
          'Assuming 128 MB RAM is always the cheapest Lambda configuration for CPU-bound image or JSON processing.',
          'Leaving incomplete S3 Multipart Uploads uncleaned without an `AbortIncompleteMultipartUpload` Lifecycle rule.',
        ],
        misconception:
          'Engineers often assume lowering Lambda memory always saves money; because Lambda bills `Memory * Duration` (GB-seconds) and vCPU scales proportionally up to 1,769 MB/vCPU, under-provisioning RAM stretches CPU-bound duration and can cost MORE than running at higher memory!',
        dataRows: [
          ['Lambda Tuning', '1,769 MB = 1 vCPU · Power Tuning · arm64 Graviton2 · Modular SDK v3', 'Running CPU-heavy compression at 128 MB assuming lowest RAM = lowest bill'],
          ['S3 Throughput Math', 'Multipart (>100 MB, >=5 MB/part) · 3,500 PUT / 5,500 GET per prefix · Byte-Range', 'Ignoring orphaned multipart chunks (add AbortIncompleteMultipartUpload!)'],
          ['DB & FinOps Levers', 'RDS Proxy · DDB Auto Scaling & Standard-IA · FARGATE_SPOT · Compute Optimizer', 'Paying $900/mo NAT Gateway fees for Lambda-to-S3 traffic instead of Gateway Endpoint'],
        ],
        retrieval: [
          'Show mathematically how raising a CPU-bound Lambda from 512 MB (800 ms) to 2,048 MB (180 ms) lowers BOTH latency and GB-second cost.',
          'How many distinct S3 prefixes are required at minimum to sustain 20,000 GET/HEAD requests per second?',
        ],
        transfer:
          'Apply the 5 tuning multipliers: CPU-bound Lambda -> Power Tuning + `arm64`; Lambda -> Aurora storms -> RDS Proxy; Large S3 files -> Multipart + Byte-Range + Transfer Accel; >5,500 S3 GET/s -> Spread prefixes; Interruptible Fargate -> `FARGATE_SPOT`.',
        check: {
          prompt: 'Which managed AWS service pools and multiplexes database connections between hundreds of concurrent Lambda execution environments and Amazon Aurora PostgreSQL?',
          choices: [
            'RDS Proxy',
            'DynamoDB Accelerator cluster',
            'API Gateway stage edge cache',
            'S3 Transfer Acceleration endpoint',
          ],
          answerIndex: 0,
          rationale: 'Amazon RDS Proxy sits between serverless Lambda fleets and RDS/Aurora databases to pool connections, prevent `too many connections` exhaustion, and cut failover time.',
        },
      },
    ],
  },
];

function buildAwsDvaDiagrams() {
  return [
    {
      id: 'dva-diag-01-serverless-event-driven',
      title: 'Serverless App Architecture: Lambda, API Gateway, DynamoDB Capacity Math & Messaging',
      chapterId: 'dva-ch-01',
      unitId: 'dva-d1-development-aws-services',
      caption: 'Visual developer map linking Lambda INIT/concurrency, API Gateway REST/HTTP/WebSocket caps, DynamoDB RCU/WCU ceiling formulas, and SQS/SNS/EventBridge/Kinesis/Step Functions decoupling.',
      altText: 'Diagram summarizing AWS Lambda concurrency and packaging limits, API Gateway token bucket and payload caps, DynamoDB RCU and WCU capacity formulas, SQS visibility timeout 6x rule, Kinesis shard throughput, and Step Functions versus ECS roles.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 260" role="img" aria-label="AWS Serverless App Architecture, DynamoDB Capacity and Messaging"><rect width="720" height="260" fill="#f8fafc" rx="12"/><text x="360" y="28" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="bold" fill="#0f172a">D1: Lambda, API Gateway, DynamoDB &amp; Event-Driven Messaging</text><rect x="24" y="48" width="326" height="190" rx="10" fill="#eff6ff" stroke="#1d4ed8" stroke-width="2"/><text x="187" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#1e3a8a">Compute &amp; API Tier</text><text x="187" y="98" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#1d4ed8">Lambda Concurrency = RPS x Duration (sec)</text><text x="187" y="122" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">INIT Global Reuse · Provisioned / SnapStart</text><text x="187" y="146" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">ZIP 250 MB (5 Layers) · Container 10 GB</text><text x="187" y="170" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">APIGW: 10k RPS / 5k Burst · 29s · 10 MB (6 MB sync)</text><text x="187" y="194" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Step Functions: Std (1 yr) vs. Express (&lt;5m)</text><text x="187" y="218" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#1e3a8a">ECS: Execution Role (ECR/Logs) vs. Task Role (App)</text><rect x="370" y="48" width="326" height="190" rx="10" fill="#ecfdf5" stroke="#047857" stroke-width="2"/><text x="533" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#064e3b">DynamoDB Math &amp; Messaging</text><text x="533" y="98" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#047857">RCU = ceil(KB/4) [EC/2, SC, TXx2]</text><text x="533" y="122" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#047857">WCU = ceil(KB/1) [Std, TXx2]</text><text x="533" y="146" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">GSI (anytime, EC) · LSI (create, SC) · TTL · DAX</text><text x="533" y="170" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">SQS: VisTimeout &gt;= 6x Lambda · FIFO 300/3k TPS</text><text x="533" y="194" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Kinesis Shard: 1 MB/s or 1k rec/s In · 2 MB/s Out</text><text x="533" y="218" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#064e3b">SNS+SQS Fan-Out · EventBridge Replay · Firehose</text></svg>',
    },
    {
      id: 'dva-diag-02-security-auth-crypto',
      title: 'AWS Security Evaluation: IAM, STS Federation, Cognito OAuth2/OIDC, KMS Envelope & Secrets',
      chapterId: 'dva-ch-02',
      unitId: 'dva-d2-security-auth-encryption',
      caption: 'Visual security reference uniting IAM explicit Deny precedence, STS role chaining and SigV4, Cognito User vs. Identity Pools, KMS 4 KB envelope encryption, and Secrets Manager vs. SSM.',
      altText: 'Diagram detailing IAM policy evaluation and Permissions Boundaries, STS AssumeRole ExternalId and 1-hour role chaining cap, Cognito User Pool versus Identity Pool tokens, KMS 4 KB envelope encryption with S3 Bucket Keys, and Secrets Manager versus SSM Parameter Store and WAF.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 260" role="img" aria-label="AWS IAM, STS, Cognito, KMS Envelope Encryption and Secrets"><rect width="720" height="260" fill="#f8fafc" rx="12"/><text x="360" y="28" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="bold" fill="#0f172a">D2: IAM Evaluation, STS/Cognito Federation &amp; KMS Crypto</text><rect x="24" y="48" width="326" height="190" rx="10" fill="#fef2f2" stroke="#dc2626" stroke-width="2"/><text x="187" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#991b1b">IAM, STS &amp; Cognito Identity</text><text x="187" y="98" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#b91c1c">Explicit Deny &gt; SCP ∩ Boundary ∩ Session ∩ Allow</text><text x="187" y="122" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Cross-Acct: BOTH Identity + Resource Policy</text><text x="187" y="146" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">STS: ExternalId · Chaining 1h Max · IMDSv2</text><text x="187" y="170" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">User Pool (JWT/PKCE) vs. Identity Pool (STS)</text><text x="187" y="194" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">ID Token (claims) · Access Token (OAuth scopes)</text><text x="187" y="218" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#7f1d1d">SigV4 UTC clock sync · Revoke: aws:TokenIssueTime</text><rect x="370" y="48" width="326" height="190" rx="10" fill="#f5f3ff" stroke="#6d28d9" stroke-width="2"/><text x="533" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#4c1d95">KMS Crypto, Secrets &amp; Perimeter</text><text x="533" y="98" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#5b21b6">KMS Direct &lt;= 4 KB · &gt;4 KB = Envelope (DEK)</text><text x="533" y="122" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Key Policy Required · Encryption Context (AAD)</text><text x="533" y="146" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">SSE-S3 · SSE-KMS (+Bucket Keys) · SSE-C · CSE</text><text x="533" y="170" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Secrets Mgr (Auto-Rotate) vs. SSM (Free 4 KB)</text><text x="533" y="194" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">WAF (L7 SQLi/Rate) · Shield (L3/4 + Adv SRT)</text><text x="533" y="218" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#4c1d95">CloudFront OAC + Signed Cookies · Lambda Auth Cache</text></svg>',
    },
    {
      id: 'dva-diag-03-cicd-iac-deploy',
      title: 'CI/CD Pipeline & Infrastructure as Code: CodeBuild, CodeDeploy, CodePipeline, CFN, SAM & CDK',
      chapterId: 'dva-ch-03',
      unitId: 'dva-d3-deployment-cicd-iac',
      caption: 'Visual release engineering diagram mapping CodeBuild buildspec phases, CodeDeploy Canary/Linear hooks, CodePipeline cross-account artifacts, CloudFormation safeguards, and SAM/CDK/Beanstalk policies.',
      altText: 'Diagram covering CodeBuild buildspec.yml phases and PrivilegedMode, CodeDeploy appspec.yml lifecycle hooks and Canary versus Linear rollout math, CodePipeline KMS CMK cross-account artifacts, CloudFormation DeletionPolicy, Stack Policy, Drift, and StackSets, and SAM, CDK, and Elastic Beanstalk deployment policies.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 260" role="img" aria-label="AWS CI/CD Pipelines, CodeDeploy, CloudFormation, SAM and CDK"><rect width="720" height="260" fill="#f8fafc" rx="12"/><text x="360" y="28" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="bold" fill="#0f172a">D3: CI/CD Delivery Pipelines &amp; Infrastructure as Code</text><rect x="24" y="48" width="326" height="190" rx="10" fill="#fff7ed" stroke="#c2410c" stroke-width="2"/><text x="187" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#7c2d12">CodeBuild · CodeDeploy · CodePipeline</text><text x="187" y="98" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">buildspec: install -&gt; pre_build -&gt; build -&gt; post</text><text x="187" y="122" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">PrivilegedMode (Docker) · CodeArtifact (12h)</text><text x="187" y="146" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#9a3412">Linear Time = (ceil(100/step) - 1) x Interval</text><text x="187" y="170" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Hooks: PutLifecycleEventHookExecutionStatus</text><text x="187" y="194" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Pipeline: Cross-Acct KMS CMK · runOrder Parallel</text><text x="187" y="218" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#7c2d12">ECS imagedefinitions.json · PutJobSuccessResult</text><rect x="370" y="48" width="326" height="190" rx="10" fill="#eef2ff" stroke="#4338ca" stroke-width="2"/><text x="533" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#312e81">CloudFormation · SAM · CDK · Beanstalk</text><text x="533" y="98" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">CFN: !Ref · !GetAtt · !Sub · ImportValue · Drift</text><text x="533" y="122" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Guards: DeletionPolicy · Stack Policy · ChangeSet</text><text x="533" y="146" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Nested Stacks (500 cap) · StackSets (Multi-Acct)</text><text x="533" y="170" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#4338ca">SAM: AWS::Serverless-2016-10-31 · --use-container</text><text x="533" y="194" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">CDK: L1/L2/L3 · bootstrap -&gt; synth -&gt; diff</text><text x="533" y="218" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#312e81">Beanstalk: Rolling+Batch · Immutable · CNAME Swap</text></svg>',
    },
    {
      id: 'dva-diag-04-observability-perf-tuning',
      title: 'Observability, Caching, Resilience & Performance Tuning: CloudWatch, X-Ray, Retries & S3/Lambda Math',
      chapterId: 'dva-ch-04',
      unitId: 'dva-d4-troubleshooting-optimization',
      caption: 'Visual troubleshooting and optimization guide uniting CloudWatch EMF/Insights, X-Ray Annotations and sampling, caching hit-ratio impact, backoff with jitter, and Lambda/S3/RDS Proxy scaling.',
      altText: 'Diagram detailing CloudWatch EMF, Unified Agent, and Logs Insights, X-Ray Annotations versus Metadata and 1 RPS plus 5 percent sampling, ElastiCache Redis versus Memcached and CloudFront policies, Exponential Backoff with Jitter and Idempotency Keys, and Lambda 1769 MB per vCPU, RDS Proxy, and S3 Multipart and Prefix scaling.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 260" role="img" aria-label="AWS CloudWatch, X-Ray, Caching, Backoff Retries and Performance Tuning"><rect width="720" height="260" fill="#f8fafc" rx="12"/><text x="360" y="28" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="bold" fill="#0f172a">D4: Observability, Caching, Resilience &amp; Performance Tuning</text><rect x="24" y="48" width="326" height="190" rx="10" fill="#ecfdf5" stroke="#047857" stroke-width="2"/><text x="187" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#064e3b">CloudWatch &amp; AWS X-Ray Tracing</text><text x="187" y="98" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">CW: Unified Agent (RAM) · EMF (stdout -&gt; Metrics)</text><text x="187" y="122" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Logs Insights · Composite Alarms · Data Protect</text><text x="187" y="146" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#047857">X-Ray: Annotations (Indexed) vs. Metadata (Blob)</text><text x="187" y="170" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Sampling: 1/s Reservoir + 5% · Daemon UDP 2000</text><text x="187" y="194" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Status: Error=4xx · Fault=5xx · Throttle=429</text><text x="187" y="218" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#064e3b">ADOT OpenTelemetry · X-Amzn-Trace-Id header</text><rect x="370" y="48" width="326" height="190" rx="10" fill="#fefce8" stroke="#a16207" stroke-width="2"/><text x="533" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#713f12">Caching, Resilience &amp; Tuning Math</text><text x="533" y="98" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Redis (Sorted Sets/Failover) vs. Memcached</text><text x="533" y="122" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">CF: Cache vs. Origin Request Policy · Shield</text><text x="533" y="146" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#854d0e">Backoff = min(cap, base x 2^n) + Full Jitter</text><text x="533" y="170" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Idempotency Key · Retry Budget · ALB keepAlive&gt;60s</text><text x="533" y="194" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Lambda: 1,769 MB/vCPU · arm64 · RDS Proxy</text><text x="533" y="218" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#713f12">S3: Multipart (&gt;=5 MB) · 3,500 PUT / 5,500 GET/prefix</text></svg>',
    },
  ];
}

module.exports = { AWS_DVA_CHAPTER_SPECS, buildAwsDvaDiagrams };
