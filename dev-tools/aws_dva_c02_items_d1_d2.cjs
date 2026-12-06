'use strict';

// 150 Original AWS Certified Developer - Associate (DVA-C02) Items — Domains 1 & 2 (75 each = 150)
// D1: Development with AWS Services (Topics 1.1-1.5 x 15 = 75)
// D2: Security, Authentication & Encryption (Topics 2.1-2.5 x 15 = 75)

const AWS_DVA_ITEMS_D1_D2 = [
  // ==================== DOMAIN 1: TOPIC 1.1 — AWS Lambda (15 items) ====================
  {
    unit: 1, topicId: '1.1', practiceId: 'dva-p1-serverless-app-dev', difficulty: 'easy', cognitiveProcess: 'understand',
    prompt: 'A Node.js microservice creates a new PostgreSQL client inside the Lambda handler function on every request, causing slow responses and connection spikes. Where should developers initialize the SDK and database client to reuse connections across warm invokes?',
    answer: 'Global scope outside the handler function',
    distractors: [
      'Inside the synchronous try block of the handler function',
      'Within the temporary event payload JSON header',
      'Inside a fresh child process spawned per call',
    ],
    rationale: 'Variables and clients initialized outside the handler execute during the INIT phase and stay cached in memory across warm execution environment invocations, cutting latency and socket churn.',
    wrongReasons: [
      'Placing initialization inside the handler try block runs on every single invocation, forcing repeated TCP and TLS handshakes and wasting billable execution duration.',
      'Event payloads are transient per-request inputs serialized as JSON rather than persistent runtime memory capable of holding open network connection pools.',
      'Spawning a brand-new child process on every request adds OS fork overhead and tears down sockets immediately when the process exits, worsening connection spikes.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'dva-p1-serverless-app-dev', difficulty: 'easy', cognitiveProcess: 'apply',
    prompt: 'A customer-facing checkout backend experiences unpredictable morning traffic spikes where first-request Java runtime initialization exceeds 1.8 seconds. Which Lambda capability keeps execution environments pre-initialized and ready to respond with double-digit millisecond latency?',
    answer: 'Provisioned concurrency on a published alias',
    distractors: [
      'Reserved concurrency capped on the latest draft',
      'Asynchronous destination queues on failure events',
      'Increased ephemeral scratch disk mounted at tmp',
    ],
    rationale: 'Provisioned concurrency pre-warms a specified pool of initialized execution environments bound to a published version or alias so cold-start INIT overhead is eliminated before traffic arrives.',
    wrongReasons: [
      'Reserved concurrency guarantees a maximum ceiling and dedicated share of the account pool, yet it does not pre-initialize runtime environments ahead of incoming requests.',
      'Asynchronous destinations route failed or completed async invocations to downstream targets like SQS or SNS and have no effect on runtime startup latency.',
      'Expanding ephemeral /tmp storage up to 10 GB gives functions more local scratch disk space for file processing rather than keeping JVM containers pre-warmed.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'dva-p1-serverless-app-dev', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A Python invoicing service runs at a steady peak of 250 requests per second with an average execution duration of 400 milliseconds. How many concurrent execution environments must the team budget for steady-state demand?',
    answer: '100 concurrent execution environments',
    distractors: [
      '25 concurrent execution environments',
      '250 concurrent execution environments',
      '400 concurrent execution environments',
    ],
    rationale: 'Lambda concurrency equals requests per second multiplied by average duration in seconds: 250 requests/second times 0.4 seconds equals exactly 100 concurrent execution environments.',
    wrongReasons: [
      'Budgeting 25 concurrent environments underestimates demand by a factor of four and triggers immediate HTTP 429 throttling whenever traffic approaches peak load.',
      'Assuming 250 environments treats each invocation as taking a full 1.0 second instead of 0.4 seconds, over-provisioning provisioned concurrency spend by 2.5x.',
      'Using 400 confuses the millisecond duration figure with the concurrent execution count rather than multiplying arrival rate by duration expressed in seconds.',
    ],
    mathCheck: () => {
      if (Math.ceil(250 * 0.4) !== 100) throw new Error('Lambda concurrency 250 * 0.4 !== 100');
    },
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'dva-p1-serverless-app-dev', difficulty: 'easy', cognitiveProcess: 'remember',
    prompt: 'Twelve serverless Python functions share a 40 MB proprietary PDF rendering library and common telemetry helpers. Which packaging mechanism lets developers maintain and version those shared dependencies independently from function code?',
    answer: 'AWS Lambda Layers mounted under opt',
    distractors: [
      'Lambda environment variable base64 strings',
      'Amazon S3 bucket lifecycle archive rules',
      'Inline CloudFormation user-data boot scripts',
    ],
    rationale: 'Lambda Layers package shared libraries, custom runtimes, or utilities into immutable versioned archives extracted into /opt at runtime, keeping individual deployment packages small and maintainable.',
    wrongReasons: [
      'Environment variables are limited to 4 KB total per function and are designed for lightweight configuration strings rather than 40 MB binary dependency bundles.',
      'S3 lifecycle archive rules transition stored objects to colder tiers like Glacier for cost savings rather than injecting runtime libraries into serverless execution sandboxes.',
      'CloudFormation UserData scripts bootstrap EC2 virtual machine instances at boot time and are not supported as a packaging mechanism for serverless Lambda functions.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'dva-p1-serverless-app-dev', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'An engineer sets reserved concurrency to 850 on an analytics function inside an account with the default regional quota of 1,000. Another team tries to reserve 100 units for a billing API and gets a limit error. Why did the API call fail?',
    answer: 'Account requires 100 unreserved concurrency units',
    distractors: [
      'Reserved concurrency cannot exceed 500 units per function',
      'Only one function per account region may hold reservations',
      'Billing functions must use provisioned concurrency',
    ],
    rationale: 'AWS enforces a minimum unreserved concurrency pool of 100 units per region so other functions can still execute; with 850 already reserved out of 1,000, only 50 more units remain reservable.',
    wrongReasons: [
      'Lambda allows reserving more than 500 units on a single function as long as the regional quota leaves at least 100 unreserved units for remaining workloads.',
      'Accounts can configure reserved concurrency across dozens of separate functions simultaneously provided their combined sum respects the regional unreserved minimum.',
      'Provisioned concurrency is optional for latency control and is not required for billing workloads; moreover, provisioned capacity draws from reserved or regional pools anyway.',
    ],
    mathCheck: () => {
      if (1000 - 850 - 100 < 100 !== true) throw new Error('Unreserved concurrency guard check failed');
    },
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'dva-p1-serverless-app-dev', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'An S3 bucket triggers an asynchronous Lambda thumbnail generator whenever a user uploads a JPEG image. The function throws an unhandled runtime exception due to a transient downstream timeout. How does Lambda behave by default?',
    answer: 'Retries twice with waits, then drops or routes',
    distractors: [
      'Returns HTTP 502 directly to the S3 uploader',
      'Retries continuously until the object is deleted',
      'Halts the bucket event notification pipeline',
    ],
    rationale: 'Asynchronous invocations are buffered in an internal Lambda queue and retried up to two times (with delays between attempts) before discarding the event or sending it to a configured DLQ or OnFailure destination.',
    wrongReasons: [
      'S3 event notifications invoke Lambda asynchronously rather than synchronously, so the uploader receives a 200 OK from S3 long before the function executes or fails.',
      'Lambda caps asynchronous retries at a maximum of two retry attempts (configurable between 0 and 2) rather than looping indefinitely until an object disappears.',
      'A failing invocation never disables an S3 bucket event notification configuration; subsequent object uploads continue generating independent asynchronous events.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'dva-p1-serverless-app-dev', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'A developer switches an asynchronous error sink from a legacy Lambda Dead-Letter Queue (DLQ) to a Lambda OnFailure Destination targeting Amazon EventBridge. What additional diagnostic benefit does the Destination provide over a legacy DLQ?',
    answer: 'Includes error stack trace and execution context',
    distractors: [
      'Eliminates execution role permissions for error sinks',
      'Extends synchronous execution timeout past 15 minutes',
      'Eliminates cold starts during asynchronous retry spikes',
    ],
    rationale: 'Lambda Destinations deliver rich JSON metadata containing request payloads, response status, exception messages, and stack traces to SQS, SNS, Lambda, or EventBridge, whereas legacy DLQs only forward the raw event payload.',
    wrongReasons: [
      'Both legacy DLQs and Destinations require the Lambda execution role to carry explicit IAM write permissions (such as events:PutEvents or sqs:SendMessage) for the target.',
      'The hard maximum execution timeout for any Lambda invocation remains 15 minutes (900 seconds) regardless of whether Destinations or DLQs are configured.',
      'Destinations operate after an invocation completes or fails and have no influence on container warm pools or cold-start initialization behavior.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'dva-p1-serverless-app-dev', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A data-ingestion function processes 10-message batches from an Amazon SQS queue via an Event Source Mapping. Message #7 fails validation while the other nine succeed. How can the developer avoid reprocessing the nine successful records?',
    answer: 'Enable ReportBatchItemFailures and return failed IDs',
    distractors: [
      'Switch the mapping to asynchronous S3 triggers',
      'Raise function memory allocation to 10,240 MB',
      'Set the SQS queue retention period to 60 seconds',
    ],
    rationale: 'Configuring FunctionResponseTypes with ReportBatchItemFailures allows the handler to return a batchItemFailures array listing only failed message IDs so SQS deletes the nine succeeded records and retries only message #7.',
    wrongReasons: [
      'S3 event triggers do not poll SQS queues and cannot preserve queue batching or message visibility semantics for decoupled message workers.',
      'Adding extra RAM speeds up CPU-bound computation inside the sandbox but still causes the entire 10-message SQS batch to become visible again when an unhandled error is thrown.',
      'Reducing queue retention to 60 seconds risks permanently expiring legitimate messages during transient outages rather than isolating a single failed record in a batch.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'dva-p1-serverless-app-dev', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'A Lambda function reads records from a 4-shard Amazon Kinesis Data Stream using an Event Source Mapping. One corrupted JSON event blocks shard processing because Lambda retries the same batch until record expiration. Which setting isolates the poison pill quickly?',
    answer: 'Configure BisectBatchOnFunctionError and max retries',
    distractors: [
      'Attach an Application Load Balancer to handle retries',
      'Disable CloudWatch Logs ingestion on the function',
      'Increase the stream retention window to 365 days',
    ],
    rationale: 'Enabling BisectBatchOnFunctionError splits failing stream batches in half recursively to isolate the bad record, while MaximumRetryAttempts and OnFailure Destinations discard the poison pill without stalling the shard.',
    wrongReasons: [
      'Application Load Balancers route synchronous HTTP requests to Lambda and have no mechanism to intercept or split records polled from a Kinesis Data Stream shard.',
      'Turning off CloudWatch Logs removes operational visibility into why the record failed and does nothing to stop the event source mapping from retrying the batch.',
      'Extending stream retention to 365 days actually prolongs how long a stuck poller retries an unprocessable record if MaximumRetryAttempts remains unlimited.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'dva-p1-serverless-app-dev', difficulty: 'easy', cognitiveProcess: 'remember',
    prompt: 'A machine-learning team needs to package a 3.2 GB custom inference framework and native C++ dependencies for Lambda execution. Why does standard ZIP archive upload fail, and which deployment format supports this artifact size?',
    answer: 'Container image up to 10 GB stored in ECR',
    distractors: [
      'Standard ZIP upload via S3 supporting 5 GB unzipped',
      'Ten stacked Lambda Layers of 500 MB each',
      'Inline CloudFormation ZipFile code block',
    ],
    rationale: 'ZIP deployment packages are capped at 250 MB unzipped (including layers), whereas Lambda container images hosted in Amazon ECR support image sizes up to 10 GB.',
    wrongReasons: [
      'Uploading a ZIP package through S3 still enforces the 250 MB unzipped deployment ceiling across function code and attached layers, far short of 3.2 GB.',
      'Lambda permits at most five layers per function and includes all attached layers inside the combined 250 MB unzipped limit, making ten 500 MB layers impossible.',
      'CloudFormation inline ZipFile templates only accept up to 4 KB of inline script source code for lightweight custom resources rather than gigabyte ML models.',
    ],
    mathCheck: () => {
      if (10 * 1024 !== 10240) throw new Error('Container image 10 GB check failed');
    },
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'dva-p1-serverless-app-dev', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A video-processing Lambda downloads 1.8 GB intermediate clips from S3, transcodes chunks locally, and uploads output clips back to S3. The function fails with ENOSPC errors using default settings. Which change resolves the disk error with minimal effort?',
    answer: 'Increase ephemeral tmp storage up to 10,240 MB',
    distractors: [
      'Mount an Amazon S3 bucket as a POSIX block volume',
      'Store raw binary video frames inside environment variables',
      'Attach a DynamoDB table as local swap memory',
    ],
    rationale: 'Lambda defaults /tmp ephemeral storage to 512 MB, which can be configured up to 10,240 MB (10 GB) per execution environment to accommodate multi-gigabyte temporary media files.',
    wrongReasons: [
      'Amazon S3 is an HTTP object store rather than a native POSIX block device that automatically expands the Lambda local /tmp filesystem without extra tooling.',
      'Environment variables are capped at 4 KB total for configuration key-value pairs and cannot hold megabytes or gigabytes of binary video clip data.',
      'DynamoDB enforces a 400 KB maximum item size and operates over network APIs, making it completely unsuitable as local OS swap or scratch disk storage.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'dva-p1-serverless-app-dev', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'A Lambda function attached to private VPC subnets needs to call the Amazon DynamoDB API and download files from S3 without traversing the public internet or incurring NAT Gateway data charges. What network configuration is optimal?',
    answer: 'Configure VPC Gateway Endpoints for S3 and DynamoDB',
    distractors: [
      'Assign an Elastic IP directly to the Lambda ENI for DynamoDB',
      'Move the function into a public subnet with an Internet Gateway',
      'Enable AWS Global Accelerator in front of the VPC',
    ],
    rationale: 'VPC Gateway Endpoints route private-subnet traffic directly to S3 and DynamoDB over the AWS backbone at zero hourly or per-GB data processing cost, avoiding NAT Gateway fees.',
    wrongReasons: [
      'Lambda-managed Hyperplane ENIs do not receive public Elastic IPs, so putting a function in a public subnet or trying to attach an EIP never grants direct internet access.',
      'Placing a Lambda function in a public subnet still lacks a public IPv4 address on its ENI, meaning outbound requests through an Internet Gateway time out completely.',
      'AWS Global Accelerator optimizes inbound user-to-endpoint network routing via Anycast IPs rather than providing private outbound connectivity from a VPC to S3 or DynamoDB.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'dva-p1-serverless-app-dev', difficulty: 'easy', cognitiveProcess: 'understand',
    prompt: 'A team publishes numbered version 7 of a payments Lambda function and updates the prod alias to point to version 7. Why should API Gateway invoke the prod alias ARN instead of the $LATEST qualifier?',
    answer: 'Aliases pin immutable versions and support weighted shifts',
    distractors: [
      'The latest qualifier charges double per GB-second',
      'API Gateway blocks invocation of unqualified functions',
      'Published aliases remove the 15-minute execution cap',
    ],
    rationale: 'An alias references an immutable published version (or splits traffic by weight between two versions for canary testing), shielding production callers from accidental edits to mutable $LATEST code.',
    wrongReasons: [
      'AWS Lambda bills identical duration and request rates for $LATEST, numbered versions, and aliases rather than imposing any surcharge on $LATEST.',
      'API Gateway can technically target $LATEST or unqualified ARNs, though doing so risks exposing untested code edits directly to production API consumers.',
      'Every Lambda invocation—whether invoked via $LATEST, a numbered version, or a named alias—remains strictly bound by the 15-minute maximum timeout.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'dva-p1-serverless-app-dev', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A lightweight webhook receiver needs a dedicated HTTPS endpoint without configuring API Gateway stages, usage plans, or request validation. Which native Lambda feature provides a built-in HTTPS invocation endpoint with optional IAM authorization?',
    answer: 'Lambda Function URL with AWS_IAM or NONE auth',
    distractors: [
      'Lambda Event Source Mapping polling HTTP sockets',
      'Amazon Route 53 private hosted zone alias record',
      'AWS Lambda Layer exporting a TLS reverse proxy',
    ],
    rationale: 'Lambda Function URLs assign a dedicated HTTPS endpoint directly to a function or alias with configurable CORS headers and either NONE (public) or AWS_IAM (SigV4) authentication at no extra gateway charge.',
    wrongReasons: [
      'Event Source Mappings poll queue and stream services such as SQS, Kinesis, DynamoDB Streams, and MSK rather than exposing an inbound public HTTPS webhook URL.',
      'Route 53 hosted zones resolve DNS records to network endpoints and cannot directly invoke a Lambda function without an underlying HTTP endpoint or load balancer.',
      'Lambda Layers package static libraries and runtimes extracted into /opt and do not provision managed TLS termination or publicly routable HTTPS endpoints.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'dva-p1-serverless-app-dev', difficulty: 'hard', cognitiveProcess: 'evaluate',
    prompt: 'A Java 21 Spring Boot Lambda function suffers 2.4-second cold starts during traffic bursts, and the team wants lower startup latency without paying hourly fees for idle Provisioned Concurrency. Which Java-specific feature captures an initialized memory snapshot at publish time?',
    answer: 'AWS Lambda SnapStart on published Java versions',
    distractors: [
      'Lambda Reserved Concurrency set to 500 Java units',
      'AWS CodeBuild local Docker layer caching',
      'Amazon CloudFront origin keep-alive pooling',
    ],
    rationale: 'Lambda SnapStart initializes a published Java function version once, takes an encrypted Firecracker microVM memory and disk snapshot, and resumes new execution environments from that cached snapshot to slash cold starts.',
    wrongReasons: [
      'Reserved concurrency restricts maximum parallel invocations and isolates account capacity without snapshotting JVM class loading or Spring context initialization.',
      'CodeBuild Docker layer caching speeds up CI container image compilation during deployment pipelines and does not accelerate runtime JVM initialization inside Lambda.',
      'CloudFront origin keep-alive reuses edge-to-origin TCP connections and cannot eliminate JVM classloading overhead inside freshly spawned Lambda sandboxes.',
    ],
  },

  // ==================== DOMAIN 1: TOPIC 1.2 — Amazon API Gateway (15 items) ====================
  {
    unit: 1, topicId: '1.2', practiceId: 'dva-p1-serverless-app-dev', difficulty: 'easy', cognitiveProcess: 'understand',
    prompt: 'A developer needs a low-latency, cost-optimized JSON proxy in front of Lambda functions using JWT authorizers from Cognito, and does not need API keys, usage plans, WAF, or response caching. Which API Gateway type fits best?',
    answer: 'HTTP API with native JWT authorizer',
    distractors: [
      'REST API with VTL request transformation templates',
      'WebSocket API with persistent connection state',
      'Private REST API bound to an Interface Endpoint',
    ],
    rationale: 'API Gateway HTTP APIs offer significantly lower latency and up to ~70% lower pricing than REST APIs while natively supporting OIDC/OAuth 2.0 JWT authorizers and Lambda proxy integrations.',
    wrongReasons: [
      'REST APIs add advanced features such as usage plans, VTL mapping templates, edge caching, and WAF integration at higher per-request cost and slightly higher latency.',
      'WebSocket APIs maintain stateful bidirectional TCP connections for real-time chat or live feeds rather than simple stateless HTTP JSON request-response proxying.',
      'Private REST APIs restrict access strictly to callers inside a VPC via Interface Endpoints and still carry REST API pricing and configuration overhead.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'dva-p1-serverless-app-dev', difficulty: 'easy', cognitiveProcess: 'apply',
    prompt: 'A single-page React app hosted at https://app.example.com calls a REST API at https://api.example.com using an Authorization header and JSON body. The browser blocks the POST call after preflight inspection. What must the developer configure on API Gateway?',
    answer: 'OPTIONS mock method and CORS response headers',
    distractors: [
      'Mutual TLS client certificates on the custom domain',
      'An Amazon S3 static website redirect rule',
      'A WebSocket $connect route selection expression',
    ],
    rationale: 'Cross-origin requests carrying custom headers trigger a browser CORS preflight OPTIONS call; API Gateway must respond to OPTIONS with Access-Control-Allow-Origin, Methods, and Headers, and proxy backends must also return CORS headers on responses.',
    wrongReasons: [
      'Mutual TLS validates client X.509 certificates during the TLS handshake and does not supply HTTP Access-Control-Allow-* headers required by browser CORS enforcement.',
      'S3 static website redirects issue HTTP 301/302 responses for hosted objects and cannot fix missing preflight headers on an external API Gateway REST endpoint.',
      'WebSocket $connect route expressions govern stateful WebSocket handshakes rather than cross-origin HTTP POST preflight checks on a REST API.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'dva-p1-serverless-app-dev', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'A team configures a REST API using Lambda Proxy Integration. The Lambda handler returns a plain JSON object `{ "orderId": 42 }` instead of a structured HTTP response envelope, and callers receive HTTP 502 Bad Gateway. Why did this happen?',
    answer: 'Proxy responses require statusCode and stringified body',
    distractors: [
      'Proxy mode only accepts XML payloads from Lambda',
      'API Gateway strips all JSON keys containing numbers',
      'Lambda execution role lacks apigateway:Invoke permission',
    ],
    rationale: 'Lambda Proxy Integration expects a structured JSON output object containing at least an integer `statusCode` and a stringified `body` (plus optional `headers`); returning a raw business object causes API Gateway to throw HTTP 502.',
    wrongReasons: [
      'Lambda Proxy Integration natively handles JSON, text, and base64-encoded binary payloads rather than restricting Lambda functions to XML serialization.',
      'API Gateway never strips numeric JSON keys from valid responses; the 502 occurs because the top-level proxy response envelope format is invalid.',
      'API Gateway uses a Lambda resource-based policy to invoke the function, not an IAM permission on the Lambda execution role, and auth failures return 500 rather than malformed response 502.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'dva-p1-serverless-app-dev', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A single API Gateway REST API serves dev, qa, and prod stages that must each invoke a matching Lambda alias (`dev`, `qa`, `prod`) without duplicating resource definitions. Which API Gateway feature parameterizes the backend alias per stage?',
    answer: 'Stage variables referenced in the integration URI',
    distractors: [
      'Usage plan API key throttling overrides per stage',
      'Hardcoded VTL response status regex mappings',
      'Separate AWS accounts per API resource path',
    ],
    rationale: 'Defining a stage variable such as `lambdaAlias` per stage and referencing `${stageVariables.lambdaAlias}` in the integration ARN lets one API definition route cleanly to stage-specific Lambda aliases.',
    wrongReasons: [
      'Usage plans and API keys enforce client rate limits and monthly quotas across stages rather than dynamically resolving backend Lambda alias ARNs.',
      'VTL response mappings match error strings from backend outputs to HTTP status codes and cannot dynamically route inbound requests to different Lambda aliases.',
      'Provisioning separate AWS accounts per resource path fragments the API architecture unnecessarily instead of leveraging lightweight built-in stage variables.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'dva-p1-serverless-app-dev', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'An enterprise team wants a REST API to expose a legacy SOAP/XML backend as clean JSON without deploying an intermediate Lambda function. Which API Gateway integration feature transforms inbound JSON to XML and outbound XML back to JSON?',
    answer: 'Non-proxy integration with VTL mapping templates',
    distractors: [
      'Lambda proxy integration with CORS headers enabled',
      'HTTP API auto-deploy stage with JWT validation',
      'WebSocket $default route with binary frames',
    ],
    rationale: 'REST API non-proxy (custom) integrations use Apache Velocity Template Language (VTL) mapping templates in Integration Request and Integration Response to reshape headers, paths, and JSON/XML payloads directly inside API Gateway.',
    wrongReasons: [
      'Lambda proxy integration forwards the raw HTTP request directly to a Lambda function without running API Gateway VTL transformation templates.',
      'HTTP APIs prioritize low-latency pass-through routing and do not support full REST API VTL payload mapping templates for SOAP/XML translation.',
      'WebSocket $default routes handle unmatched stateful socket messages rather than synchronous REST JSON-to-SOAP XML payload translation.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'dva-p1-serverless-app-dev', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'An API Gateway REST API receives a sudden flash spike of 6,500 concurrent requests within the same second under the default regional account limit of 10,000 RPS steady rate and 5,000 burst capacity. How many requests are immediately throttled with HTTP 429?',
    answer: '1,500 requests exceed the 5,000 burst bucket',
    distractors: [
      '0 requests because 6,500 stays under 10,000 RPS',
      '5,000 requests because burst caps steady traffic',
      '6,500 requests because default burst starts at zero',
    ],
    rationale: 'API Gateway uses a token bucket where maximum simultaneous burst capacity is 5,000 requests; when 6,500 arrive in a single instant, 5,000 pass through and the excess 1,500 receive HTTP 429 Too Many Requests.',
    wrongReasons: [
      'The 10,000 RPS steady rate refills tokens smoothly across the full second, yet an instantaneous spike cannot exceed the 5,000-token bucket depth without throttling.',
      'The first 5,000 concurrent requests consume available bucket tokens and succeed rather than being rejected as throttled traffic.',
      'A healthy token bucket starts full at its configured burst capacity (5,000 by default) rather than starting empty and rejecting every request.',
    ],
    mathCheck: () => {
      if (6500 - 5000 !== 1500) throw new Error('API Gateway burst math failed');
    },
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'dva-p1-serverless-app-dev', difficulty: 'easy', cognitiveProcess: 'understand',
    prompt: 'A SaaS provider sells Bronze (10,000 calls/day) and Gold (500,000 calls/day) API tiers to external partners and wants API Gateway to track and enforce per-partner quotas automatically. Which pair of REST API features implements this?',
    answer: 'Usage Plans paired with client API Keys',
    distractors: [
      'Resource Policies paired with VPC Endpoint IDs',
      'Stage Variables paired with Canary release weights',
      'CloudWatch Logs Insights paired with X-Ray groups',
    ],
    rationale: 'API Gateway Usage Plans define rate, burst, and daily/monthly quota limits and attach to individual partner API Keys sent via the `x-api-key` header (note: API keys meter usage rather than serving as standalone security authentication).',
    wrongReasons: [
      'Resource policies restrict caller AWS accounts, IP CIDRs, or VPC endpoints at the access-control layer rather than metering Bronze and Gold partner request quotas.',
      'Stage variables parameterize backend endpoints and canary weights split release traffic percentages rather than tracking per-partner monthly API quotas.',
      'CloudWatch Logs Insights and X-Ray provide post-hoc log analytics and distributed tracing rather than real-time HTTP 429 quota enforcement at the gateway.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'dva-p1-serverless-app-dev', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A real-time collaborative whiteboard requires the backend to push cursor updates to connected browser clients over persistent bidirectional channels. Which API Gateway construct tracks client connection IDs and sends server-initiated messages back?',
    answer: 'WebSocket API with @connections Management API',
    distractors: [
      'REST API with long-polling VTL cache headers',
      'HTTP API with 29-second synchronous timeout',
      'Edge-optimized REST API with CloudFront invalidations',
    ],
    rationale: 'API Gateway WebSocket APIs handle `$connect`, `$disconnect`, and custom routes, storing each client `connectionId` (typically in DynamoDB) and pushing server messages via POST requests to the `@connections` Management API.',
    wrongReasons: [
      'REST API caching stores static GET responses at the stage level and cannot maintain persistent stateful connections or push server-initiated events to browsers.',
      'HTTP APIs execute stateless request-response calls bounded by integration timeouts and lack server-to-client push callbacks over open sockets.',
      'CloudFront cache invalidations purge edge-cached HTTP objects rather than delivering sub-second bidirectional messages to live browser sessions.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'dva-p1-serverless-app-dev', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'A report-generation endpoint backed by Lambda runs for 42 seconds, and API Gateway consistently returns HTTP 504 Gateway Timeout even though the Lambda timeout is 120 seconds. How should the team redesign this endpoint?',
    answer: 'Return 202 Accepted asynchronously via SQS or Step Functions',
    distractors: [
      'Raise API Gateway default integration timeout to 120s',
      'Enable API Gateway stage caching with a 60-second TTL',
      'Switch from Regional to Edge-Optimized endpoint type',
    ],
    rationale: 'API Gateway enforces a 29-second default synchronous integration limit (soft limit historically hard-capped at 29s on standard setups); long-running jobs should accept the request quickly, enqueue work to SQS/Step Functions, return HTTP 202 Accepted, and let clients poll or receive a webhook.',
    wrongReasons: [
      'Standard synchronous API Gateway integrations time out at 29 seconds by default, and holding browser HTTP connections open for long batch jobs creates fragile user experiences.',
      'Stage caching only accelerates repeated identical GET requests after a successful response completes and cannot prevent an initial 42-second execution from timing out.',
      'Changing between Regional and Edge-Optimized endpoints alters TLS termination proximity via CloudFront rather than removing the API Gateway integration timeout.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'dva-p1-serverless-app-dev', difficulty: 'easy', cognitiveProcess: 'remember',
    prompt: 'A REST API serves internal microservices running exclusively inside a corporate VPC and must never be resolvable or reachable from the public internet. Which endpoint configuration and policy pair enforces private-only invocation?',
    answer: 'Private endpoint type with Interface VPC Endpoint policy',
    distractors: [
      'Edge-optimized endpoint with default CloudFront policy',
      'Regional endpoint with private Route 53 latency record',
      'HTTP API default execute-api endpoint with CORS off',
    ],
    rationale: 'A Private REST API is accessible exclusively via an AWS PrivateLink Interface VPC Endpoint (`execute-api`) combined with an API Gateway Resource Policy granting access only to specific VPC IDs or VPC Endpoint IDs.',
    wrongReasons: [
      'Edge-optimized endpoints route requests through the public Amazon CloudFront global edge network, making the API reachable from the public internet.',
      'Regional endpoints expose a public regional DNS hostname on the internet regardless of Route 53 routing policies.',
      'Disabling CORS only affects browser cross-origin checks and does not block non-browser scripts or external clients from invoking a public execute-api endpoint.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'dva-p1-serverless-app-dev', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A developer enables API Gateway Request Validation using a JSON Schema model on a `POST /orders` REST endpoint. What happens when a client submits a payload missing the required `currency` property?',
    answer: 'API Gateway rejects with HTTP 400 before Lambda runs',
    distractors: [
      'Lambda receives the payload with null currency defaults',
      'API Gateway retries the backend three times automatically',
      'The gateway converts the invalid body into query strings',
    ],
    rationale: 'Enabling Request Validation with JSON Schema models validates required fields, headers, and query parameters at the API Gateway layer and immediately returns HTTP 400 Bad Request, saving wasted Lambda invocations and cost.',
    wrongReasons: [
      'With Request Validation enabled, malformed payloads never reach the Lambda handler and API Gateway does not fabricate default values for missing required schema properties.',
      'Client schema violations are 4xx validation errors handled immediately at the gateway rather than backend faults triggering automated retries.',
      'API Gateway validates the body against the schema and fails fast rather than mutating JSON body attributes into URL query parameters.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'dva-p1-serverless-app-dev', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A team wants to validate a new REST API v2 deployment on 5% of live production traffic while routing the remaining 95% to v1, and promote v2 once error metrics stay clean. Which built-in API Gateway feature handles this split?',
    answer: 'API Gateway Canary Release Deployment on the prod stage',
    distractors: [
      'Lambda Layers with two overlapping deployment versions',
      'Multiple API Keys assigned inside the same Usage Plan',
      'API Gateway Client Certificates rotated on the backend',
    ],
    rationale: 'API Gateway Canary Release Deployments allocate a configurable percentage of live stage traffic (such as 5%) to a new deployment with separate CloudWatch metrics before promoting the canary to 100%.',
    wrongReasons: [
      'Lambda Layers attach shared libraries to a single function version and do not provide percentage-based HTTP traffic splitting across API Gateway deployments.',
      'Assigning multiple API keys inside a usage plan tracks separate partner quotas rather than randomly routing 5% of general production traffic to a canary build.',
      'API Gateway Client Certificates authenticate the gateway to backend HTTP servers over TLS rather than splitting live client requests between API versions.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'dva-p1-serverless-app-dev', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'An API Gateway REST endpoint sits in front of a backend that accepts up to 12 MB binary PDF uploads. Why do 8 MB uploads fail when integrated directly with synchronous Lambda, and what architectural pattern avoids the payload limit?',
    answer: 'Sync Lambda caps at 6 MB; issue S3 presigned upload URL',
    distractors: [
      'API Gateway caps at 2 MB; compress with gzip headers',
      'Sync Lambda caps at 256 KB; chunk through SQS queues',
      'API Gateway blocks binary MIME types; use WebSocket only',
    ],
    rationale: 'Although API Gateway REST APIs allow payloads up to 10 MB, synchronous Lambda invocations enforce a strict 6 MB payload ceiling; generating a short-lived S3 Presigned URL lets clients upload large files directly to S3.',
    wrongReasons: [
      'API Gateway supports up to 10 MB per request (not 2 MB), and even gzip compression cannot reliably keep arbitrary binary PDFs below the 6 MB synchronous Lambda cap.',
      'The 256 KB message limit belongs to SQS and asynchronous Lambda events, whereas synchronous Lambda supports 6 MB and SQS is still far too small for 12 MB binaries.',
      'API Gateway supports binary media types via base64 encoding configuration, so MIME type support is not the blocker—the 6 MB Lambda and 10 MB gateway payload ceilings are.',
    ],
    mathCheck: () => {
      if (10 - 6 !== 4) throw new Error('API Gateway vs Lambda payload delta check failed');
    },
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'dva-p1-serverless-app-dev', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'Clients access an API Gateway REST stage backed by an EC2 Fleet over HTTPS, and the security team requires the EC2 origin to cryptographically verify that incoming HTTP requests genuinely originated from API Gateway. Which API Gateway setting satisfies this?',
    answer: 'Generate an API Gateway client certificate for TLS verification',
    distractors: [
      'Attach an AWS WAF rate-based rule to the API Gateway stage',
      'Pass an unencrypted static query parameter secret=true',
      'Enable CloudWatch detailed execution logging on the stage',
    ],
    rationale: 'API Gateway can generate a client-side SSL/TLS certificate that it presents to backend HTTP integrations so the EC2 origin can verify the public key and confirm requests came strictly from API Gateway.',
    wrongReasons: [
      'AWS WAF inspects inbound client traffic arriving at API Gateway from the internet rather than authenticating API Gateway itself to a downstream EC2 backend.',
      'Static query parameters leak easily into web server access logs, browser histories, and proxies, providing weak assurance compared to cryptographic TLS client certificates.',
      'Detailed execution logging records request and response payloads in CloudWatch Logs for debugging rather than proving request provenance to the backend server.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'dva-p1-serverless-app-dev', difficulty: 'easy', cognitiveProcess: 'remember',
    prompt: 'A developer modifies a REST API resource method and integration in the AWS Console, tests it successfully in the console Test pane, yet external HTTPS callers still observe the previous behavior. What step was missed?',
    answer: 'Deploy the updated API configuration to the target stage',
    distractors: [
      'Restart the managed API Gateway virtual machines',
      'Invalidate the global AWS IAM policy evaluation cache',
      'Re-register the Route 53 top-level domain registrar',
    ],
    rationale: 'API Gateway REST API edits take effect for live callers only after creating a new Deployment and associating it with a target Stage (such as `prod`), whereas the console Test feature runs against the unpublished draft.',
    wrongReasons: [
      'API Gateway is a fully managed serverless service with no customer-accessible virtual machines to reboot or restart.',
      'IAM policy caching does not block API Gateway route or integration updates from appearing on live stages.',
      'Route 53 domain registration controls DNS ownership rather than publishing API Gateway draft modifications to an active stage.',
    ],
  },

  // ==================== DOMAIN 1: TOPIC 1.3 — Amazon DynamoDB (15 items) ====================
  {
    unit: 1, topicId: '1.3', practiceId: 'dva-p1-serverless-app-dev', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'An e-commerce microservice performs 20 strongly consistent reads per second of 10 KB product catalog items from a provisioned DynamoDB table. How many Read Capacity Units (RCUs) are required?',
    answer: '60 RCUs',
    distractors: [
      '20 RCUs',
      '30 RCUs',
      '50 RCUs',
    ],
    rationale: 'Each strongly consistent RCU reads up to 4 KB per second, rounded up to the next 4 KB boundary: `ceil(10 / 4) = 3` RCUs per item, times 20 reads/second = 60 RCUs.',
    wrongReasons: [
      'Provisioning 20 RCUs assumes each item fits inside a single 4 KB read block, which causes immediate throttling on 10 KB strongly consistent item reads.',
      'Provisioning 30 RCUs reflects eventually consistent math (half of strongly consistent capacity) and falls 50% short when strongly consistent reads are requested.',
      'Computing 50 RCUs divides 10 by 4 without rounding up (`2.5 * 20 = 50`), violating DynamoDB’s mandatory 4 KB ceiling-rounding rule per item.',
    ],
    mathCheck: () => {
      if (Math.ceil(10 / 4) * 20 !== 60) throw new Error('DynamoDB strong RCU math failed');
    },
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'dva-p1-serverless-app-dev', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A telemetry dashboard runs 50 eventually consistent reads per second on 8 KB sensor summary items in a provisioned DynamoDB table. How many RCUs must be provisioned?',
    answer: '50 RCUs',
    distractors: [
      '25 RCUs',
      '100 RCUs',
      '200 RCUs',
    ],
    rationale: 'An 8 KB item requires `ceil(8 / 4) = 2` strongly consistent RCUs, and eventually consistent reads consume half that rate (`0.5` RCU per 4 KB): `2 * 50 / 2 = 50` RCUs.',
    wrongReasons: [
      'Provisioning 25 RCUs treats the 8 KB item as a single 4 KB block under eventual consistency, providing only half the throughput needed for 8 KB reads.',
      'Provisioning 100 RCUs calculates strongly consistent read capacity (`2 * 50 = 100`), doubling provisioned read spend unnecessarily when eventual consistency is acceptable.',
      'Provisioning 200 RCUs reflects transactional read capacity (`2x` strongly consistent), which is four times higher than eventually consistent demand.',
    ],
    mathCheck: () => {
      if (Math.ceil((Math.ceil(8 / 4) * 50) / 2) !== 50) throw new Error('DynamoDB eventual RCU math failed');
    },
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'dva-p1-serverless-app-dev', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'An order ledger executes 25 standard PutItem writes per second on 3.2 KB invoice records in a provisioned DynamoDB table. How many Write Capacity Units (WCUs) are needed?',
    answer: '100 WCUs',
    distractors: [
      '25 WCUs',
      '80 WCUs',
      '200 WCUs',
    ],
    rationale: 'Each standard WCU writes up to 1 KB per second, rounded up to the next whole KB: `ceil(3.2 / 1) = 4` WCUs per item, multiplied by 25 writes/second = 100 WCUs.',
    wrongReasons: [
      'Provisioning 25 WCUs assumes every invoice fits within 1 KB, leaving the table severely under-provisioned for 3.2 KB items.',
      'Calculating 80 WCUs multiplies `3.2 * 25 = 80` without rounding each item up to the next integer KB boundary as DynamoDB requires.',
      'Provisioning 200 WCUs corresponds to ACID transactional writes (`TransactWriteItems`), which consume 2x standard write capacity rather than standard PutItem calls.',
    ],
    mathCheck: () => {
      if (Math.ceil(3.2 / 1) * 25 !== 100) throw new Error('DynamoDB WCU math failed');
    },
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'dva-p1-serverless-app-dev', difficulty: 'hard', cognitiveProcess: 'apply',
    prompt: 'A banking ledger uses `TransactWriteItems` to commit 10 ACID transfers per second, where each item is 2.5 KB. How many WCUs do these transactional writes consume per second?',
    answer: '60 WCUs',
    distractors: [
      '25 WCUs',
      '30 WCUs',
      '50 WCUs',
    ],
    rationale: 'Transactional writes consume 2 WCUs per 1 KB block (rounded up): `ceil(2.5 / 1) = 3` standard WCUs per item, times 2 for prepare/commit transaction phases = 6 WCUs per item, times 10 writes/sec = 60 WCUs.',
    wrongReasons: [
      'Estimating 25 WCUs neither rounds 2.5 KB up to 3 KB nor applies the 2x transactional write multiplier required by DynamoDB ACID transactions.',
      'Provisioning 30 WCUs covers only standard non-transactional writes (`3 * 10 = 30`) and throttles immediately when `TransactWriteItems` runs.',
      'Computing 50 WCUs multiplies `2.5 * 2 * 10 = 50` without applying DynamoDB’s mandatory 1 KB ceiling rounding per written item.',
    ],
    mathCheck: () => {
      if (Math.ceil(2.5 / 1) * 10 * 2 !== 60) throw new Error('DynamoDB transactional WCU math failed');
    },
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'dva-p1-serverless-app-dev', difficulty: 'easy', cognitiveProcess: 'understand',
    prompt: 'An existing production DynamoDB table keyed by `CustomerId` (PK) and `OrderDate` (SK) now needs fast lookups by `TrackingNumber` across all customers, and the table already contains millions of items. Which index type supports this requirement?',
    answer: 'Global Secondary Index (GSI)',
    distractors: [
      'Local Secondary Index (LSI)',
      'Base table sort key rename',
      'DynamoDB Accelerator cluster cache',
    ],
    rationale: 'A Global Secondary Index can be added to an existing table at any time and defines an entirely different Partition Key (`TrackingNumber`) with its own provisioned or on-demand throughput.',
    wrongReasons: [
      'A Local Secondary Index can only be created at initial table creation time and must share the exact same Partition Key (`CustomerId`) as the base table.',
      'DynamoDB does not allow renaming or modifying the primary key schema of an existing table in place; doing so requires creating a new table and migrating data.',
      'DynamoDB Accelerator (DAX) caches GetItem and Query results by existing keys in memory and cannot introduce a brand-new query access pattern by `TrackingNumber`.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'dva-p1-serverless-app-dev', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'A team notices that writes to a DynamoDB base table are suddenly throttled with `ProvisionedThroughputExceededException` even though base table WCU utilization is under 40%. Investigation shows a Global Secondary Index (GSI) with much lower provisioned WCUs. Why is the base table throttling?',
    answer: 'GSI write throttling exerts back-pressure on base table',
    distractors: [
      'GSIs share base table WCU pools without throttling',
      'Base tables lock globally whenever any GSI is queried',
      'DynamoDB Streams block PutItem calls when shard count is 1',
    ],
    rationale: 'Because DynamoDB asynchronously replicates projected base-table mutations into each GSI, if a GSI lacks enough WCUs to absorb updates, GSI throttling exerts back-pressure and throttles writes on the base table itself.',
    wrongReasons: [
      'Unlike LSIs, GSIs maintain completely separate provisioned RCU/WCU capacity settings rather than sharing the base table’s capacity pool.',
      'Read queries against a GSI never take global write locks on the base table; the root cause is insufficient GSI write throughput during asynchronous index updates.',
      'DynamoDB Streams capture table change events asynchronously without blocking base-table PutItem operations regardless of shard count.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'dva-p1-serverless-app-dev', difficulty: 'easy', cognitiveProcess: 'remember',
    prompt: 'A mobile gaming app needs strongly consistent queries on an alternate sort key (`HighScore`) for the same `PlayerId` partition key, and the table has not been created yet. Which index type supports strongly consistent reads?',
    answer: 'Local Secondary Index (LSI) defined at table creation',
    distractors: [
      'Global Secondary Index (GSI) added to the table post-launch',
      'DynamoDB Accelerator (DAX) write-through cache',
      'DynamoDB Streams with Lambda aggregation',
    ],
    rationale: 'Local Secondary Indexes share the base table’s Partition Key, must be defined at table creation time, and uniquely support both eventually consistent and strongly consistent reads (unlike GSIs, which only support eventual consistency).',
    wrongReasons: [
      'Global Secondary Indexes replicate asynchronously from the base table and strictly support eventually consistent reads, never strongly consistent queries.',
      'DAX is an in-memory cache that serves eventually consistent read hits and bypasses the cache whenever a caller explicitly requests a strongly consistent read.',
      'DynamoDB Streams emit asynchronous item-level change logs for downstream processing and do not serve synchronous strongly consistent queries.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'dva-p1-serverless-app-dev', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A developer writes a Lambda search endpoint that retrieves all orders for a single `CustomerId` placed in Q4, using `FilterExpression` inside a DynamoDB `Scan` operation. RCU bills skyrocket as the table grows. How should the developer fix this?',
    answer: 'Use Query on partition key with KeyConditionExpression',
    distractors: [
      'Add more attributes into the Scan FilterExpression',
      'Raise DynamoDB table timeout settings in SDK',
      'Switch from On-Demand mode to manual daily backups',
    ],
    rationale: '`Scan` reads every item across the entire table and consumes RCUs before applying `FilterExpression`; replacing `Scan` with `Query` and a `KeyConditionExpression` on `CustomerId` and `OrderDate` reads only matching items.',
    wrongReasons: [
      'A `FilterExpression` runs after DynamoDB has already read and billed RCUs for every scanned item, so adding more filter clauses never lowers RCU consumption.',
      'Adjusting client SDK timeout parameters allows slow table scans to run longer instead of eliminating wasteful full-table RCU reads.',
      'Daily backups protect data durability and recovery points and have zero impact on the RCU consumption of inefficient full-table scans.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'dva-p1-serverless-app-dev', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'A session store retains temporary user tokens in DynamoDB for 24 hours. The team wants expired sessions deleted automatically without consuming paid WCU capacity. Which DynamoDB feature accomplishes this, and how must the attribute be formatted?',
    answer: 'Time to Live (TTL) using Unix epoch seconds',
    distractors: [
      'Scheduled Lambda Scan deleting ISO-8601 date strings',
      'S3 Lifecycle expiration rule linked to table ARN',
      'DynamoDB Streams filter using millisecond strings',
    ],
    rationale: 'DynamoDB Time to Live (TTL) automatically removes expired items in the background at zero WCU cost based on a Number attribute storing a Unix epoch timestamp in seconds (usually deleted within 48 hours; filter expired items in queries if strict cutoff is needed).',
    wrongReasons: [
      'Running a scheduled Lambda Scan and DeleteItem loop consumes paid RCUs and WCUs on every sweep and adds unnecessary compute cost and code maintenance.',
      'Amazon S3 Lifecycle rules apply strictly to S3 object prefixes and storage classes rather than deleting rows inside an Amazon DynamoDB table.',
      'DynamoDB Streams react to mutations after they occur (including TTL deletes) rather than expiring items automatically, and TTL requires numeric epoch seconds rather than millisecond strings.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'dva-p1-serverless-app-dev', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A fraud-detection pipeline needs to inspect both the previous attribute values and the updated attribute values every time a user updates their shipping address in DynamoDB, triggering a Lambda alert within seconds. Which DynamoDB Stream view type is required?',
    answer: 'NEW_AND_OLD_IMAGES on DynamoDB Streams',
    distractors: [
      'KEYS_ONLY on DynamoDB Streams',
      'NEW_IMAGE on DynamoDB Streams',
      'Point-in-Time Recovery continuous snapshots',
    ],
    rationale: 'Configuring DynamoDB Streams with `NEW_AND_OLD_IMAGES` captures the complete item state both before and after every modification, enabling the Lambda consumer to diff the old and new shipping addresses.',
    wrongReasons: [
      'The `KEYS_ONLY` stream view type records only the primary key attributes of modified items, omitting both the previous and updated shipping address values.',
      'The `NEW_IMAGE` stream view type delivers only the item as it appears after modification, preventing the fraud function from comparing it against the previous address.',
      'Point-in-Time Recovery (PITR) restores an entire table to a past second for disaster recovery rather than streaming near-real-time attribute diffs to Lambda.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'dva-p1-serverless-app-dev', difficulty: 'easy', cognitiveProcess: 'understand',
    prompt: 'A read-heavy product catalog in DynamoDB experiences sub-millisecond read latency requirements during flash sales without changing application query semantics, and eventual consistency is acceptable. Which AWS-managed service provides an API-compatible write-through cache?',
    answer: 'Amazon DynamoDB Accelerator (DAX)',
    distractors: [
      'Amazon RDS Proxy connection pool',
      'Amazon CloudFront Lambda@Edge function',
      'Amazon DynamoDB Global Tables replication',
    ],
    rationale: 'DynamoDB Accelerator (DAX) is a fully managed, highly available, in-memory cache designed specifically for DynamoDB that cuts eventually consistent GetItem/Query latencies from milliseconds to microseconds using a drop-in DAX SDK client.',
    wrongReasons: [
      'Amazon RDS Proxy pools TCP connections for relational databases like Aurora, MySQL, and PostgreSQL rather than caching NoSQL DynamoDB items in memory.',
      'Lambda@Edge executes custom JavaScript or Python logic at CloudFront edge PoPs rather than serving as a native DynamoDB API-compatible in-memory cluster cache.',
      'DynamoDB Global Tables replicate items across multiple AWS Regions for low-latency regional access and DR rather than offering microsecond in-memory caching.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'dva-p1-serverless-app-dev', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'Two concurrent checkout workers read an inventory item (`stock = 5`, `version = 12`) and try to decrement it simultaneously. How can developers prevent a lost update in DynamoDB without holding distributed locks?',
    answer: 'Conditional write checking expected version equals 12',
    distractors: [
      'BatchWriteItem overwriting the version attribute blindly',
      'Eventually consistent GetItem followed by PutItem',
      'Enabling DynamoDB Streams with OLD_IMAGE mode',
    ],
    rationale: 'Optimistic locking uses a `ConditionExpression` (such as `version = :expectedVersion`) on `UpdateItem` or `PutItem`; the first writer increments `version` to 13, and the second receives `ConditionalCheckFailedException` and retries safely.',
    wrongReasons: [
      '`BatchWriteItem` does not support conditional expressions and blindly overwrites concurrent edits, guaranteeing lost-update race conditions.',
      'Performing an eventually consistent read followed by an unconditional `PutItem` risks reading stale stock counts and clobbering another worker’s decrement.',
      'DynamoDB Streams log item mutations asynchronously after they commit and cannot block conflicting concurrent writes before they overwrite inventory.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'dva-p1-serverless-app-dev', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'An IoT fleet writes 1,500 readings per second to DynamoDB using `DeviceStatus` (`"ACTIVE"` or `"IDLE"`) as the Partition Key. Even with 5,000 provisioned WCUs, the table suffers severe throttling. Why is this occurring, and how should the key be redesigned?',
    answer: 'Hot partition key; use high-cardinality DeviceId plus suffix',
    distractors: [
      'Table exceeded 10 GB cap; delete historical rows',
      'Partition key is uppercase; switch values to lowercase',
      'Adaptive capacity is off; enable On-Demand backups',
    ],
    rationale: 'A single DynamoDB partition maxes out at 1,000 WCUs (3,000 RCUs); using a low-cardinality Partition Key like `"ACTIVE"` funnels nearly all 1,500 writes/sec into one hot partition, so replacing it with high-cardinality `DeviceId` (or write sharding) spreads traffic evenly.',
    wrongReasons: [
      'Standard DynamoDB tables scale storage virtually without limit (only an LSI item collection shares a 10 GB limit), so total table size is not causing the 1,500 WPS hot-key throttle.',
      'DynamoDB hashes partition key values uniformly regardless of letter casing; changing `"ACTIVE"` to `"active"` still concentrates all writes onto a single partition.',
      'Adaptive capacity operates automatically on every DynamoDB table, and On-Demand backups are for recovery snapshots rather than resolving single-partition write hot-spotting.',
    ],
    mathCheck: () => {
      if (1500 > 1000 !== true) throw new Error('Hot partition > 1000 WCU check failed');
    },
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'dva-p1-serverless-app-dev', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A mobile backend must fetch 80 specific user profile items across two DynamoDB tables in a single network round-trip and handle any capacity-throttled keys cleanly. Which API operation and response field should the code use?',
    answer: 'BatchGetItem and retry keys listed in UnprocessedKeys',
    distractors: [
      'Scan with Parallel Segments and LastEvaluatedKey',
      'TransactGetItems fetching 200 records simultaneously',
      'GetItem invoked for all 80 keys inside a sequential loop',
    ],
    rationale: '`BatchGetItem` retrieves up to 100 items (up to 16 MB total) across one or more tables in parallel per call, and returns any throttled or size-exceeded keys in `UnprocessedKeys` for exponential-backoff retry.',
    wrongReasons: [
      '`Scan` reads entire tables sequentially or in segments rather than fetching 80 specific primary keys across two tables in one batch call.',
      '`TransactGetItems` supports up to 100 items (and 4 MB) at 2x RCU cost for all-or-nothing isolation, so requesting 200 items fails validation immediately.',
      'Calling `GetItem` sequentially 80 times multiplies network round-trip latency by 80x compared to a single parallel `BatchGetItem` request.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'dva-p1-serverless-app-dev', difficulty: 'easy', cognitiveProcess: 'understand',
    prompt: 'A newly launched marketing campaign has completely unpredictable traffic ranging from zero requests overnight to 50x bursts after live television ads, and the team wants zero capacity planning overhead. Which DynamoDB capacity mode fits best?',
    answer: 'On-Demand capacity mode paying per request unit',
    distractors: [
      'Provisioned mode with static 10 RCU and 10 WCU',
      'Reserved Capacity commitment locked for three years',
      'Local Secondary Index with KEYS_ONLY projection',
    ],
    rationale: 'DynamoDB On-Demand mode automatically scales read and write throughput instantaneously to handle spiky or unpredictable workloads while charging strictly per Read Request Unit (RRU) and Write Request Unit (WRU) consumed.',
    wrongReasons: [
      'Fixed 10 RCU/10 WCU provisioned capacity throttles immediately during sudden 50x television traffic bursts and requires manual capacity tuning.',
      'Three-year Reserved Capacity commitments optimize predictable, steady-state provisioned workloads rather than sporadic campaigns with unpredictable spikes.',
      'Local Secondary Index projections reduce storage and read size for alternate sort orders rather than eliminating throughput capacity planning.',
    ],
  },

  // ==================== DOMAIN 1: TOPIC 1.4 — Messaging & Event-Driven (15 items) ====================
  {
    unit: 1, topicId: '1.4', practiceId: 'dva-p1-serverless-app-dev', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'An AWS Lambda consumer polls an Amazon SQS queue via an Event Source Mapping and has a configured function timeout of 45 seconds. What minimum SQS queue Visibility Timeout does AWS recommend to prevent duplicate concurrent processing during retries?',
    answer: '270 seconds (6x the Lambda timeout)',
    distractors: [
      '45 seconds (1x the Lambda timeout)',
      '90 seconds (2x the Lambda timeout)',
      '60 seconds (fixed SQS minimum)',
    ],
    rationale: 'AWS recommends setting the SQS Visibility Timeout to at least 6 times the Lambda function timeout (`6 * 45 = 270` seconds) so a batch undergoing retry does not become visible to another concurrent poller prematurely.',
    wrongReasons: [
      'Matching the visibility timeout to 45 seconds leaves zero buffer for Lambda retry backoff or cold-start delays, risking immediate duplicate delivery while a worker finishes.',
      'Setting 90 seconds provides only a 2x margin, which is below AWS’s documented 6x guideline when Lambda scales retries and event source mapping polling.',
      'SQS accepts visibility timeouts down to 0 seconds (default 30 seconds), and 60 seconds is far too short for a 45-second Lambda function timeout.',
    ],
    mathCheck: () => {
      if (6 * 45 !== 270) throw new Error('SQS visibility timeout 6 * 45 !== 270');
    },
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'dva-p1-serverless-app-dev', difficulty: 'easy', cognitiveProcess: 'understand',
    prompt: 'A financial ledger processes bank account debit and credit instructions where strict ordering per account and exactly-once processing within a 5-minute window are mandatory. Which SQS queue type and attributes satisfy this?',
    answer: 'SQS FIFO queue with MessageGroupId and MessageDeduplicationId',
    distractors: [
      'SQS Standard queue with 20-second long polling enabled',
      'SQS Delay Queue with 15-minute delivery timer',
      'Amazon SNS Standard topic with raw delivery enabled',
    ],
    rationale: 'SQS FIFO queues (named ending in `.fifo`) guarantee strict first-in-first-out ordering per `MessageGroupId` and eliminate duplicates over a 5-minute window using `MessageDeduplicationId` or content-based deduplication.',
    wrongReasons: [
      'SQS Standard queues offer best-effort ordering and at-least-once delivery, meaning duplicate or out-of-order debits can still arrive even with long polling enabled.',
      'SQS Delay Queues postpone initial visibility for up to 15 minutes rather than enforcing strict per-account ordering or 5-minute deduplication.',
      'Amazon SNS Standard topics provide best-effort ordering and at-least-once push fan-out rather than strict ordered queuing with deduplication.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'dva-p1-serverless-app-dev', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'An EC2 worker fleet polls an SQS queue continuously and incurs high monthly ReceiveMessage API charges because 90% of responses return empty during off-peak hours. Which setting reduces empty responses and API costs immediately?',
    answer: 'Set ReceiveMessageWaitTimeSeconds up to 20s for long polling',
    distractors: [
      'Reduce VisibilityTimeout from 60 seconds down to 5 seconds',
      'Enable Server-Side Encryption with AWS KMS customer keys',
      'Decrease MessageRetentionPeriod from 4 days to 1 hour',
    ],
    rationale: 'Enabling SQS Long Polling (`ReceiveMessageWaitTimeSeconds` between 1 and 20 seconds) holds the connection open until a message arrives or the wait timer expires, sharply reducing empty polls and SQS request costs.',
    wrongReasons: [
      'Lowering `VisibilityTimeout` controls how long an in-flight message stays hidden from other consumers rather than preventing empty `ReceiveMessage` polls.',
      'Adding KMS encryption protects message confidentiality at rest and actually adds KMS API overhead rather than lowering SQS polling request volume.',
      'Shortening `MessageRetentionPeriod` causes unconsumed messages to expire sooner instead of curbing empty polling calls during quiet traffic windows.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'dva-p1-serverless-app-dev', difficulty: 'easy', cognitiveProcess: 'apply',
    prompt: 'When a customer places an order, three independent microservices—Inventory, Billing, and Loyalty Points—must each receive their own durable copy of the order event, with Billing receiving only events where `total > 0`. Which pattern implements this cleanly?',
    answer: 'SNS topic fan-out to three SQS queues with filter policies',
    distractors: [
      'Single SQS Standard queue polled by all three services',
      'Single Lambda invoking three synchronous HTTP endpoints',
      'Direct DynamoDB Scan polling every 500 milliseconds',
    ],
    rationale: 'The SNS-to-SQS fan-out pattern publishes once to an SNS topic and delivers independent durable copies to each service’s dedicated SQS queue, while an SNS subscription Filter Policy routes only `total > 0` messages to Billing.',
    wrongReasons: [
      'A single SQS queue implements competing consumers, meaning once Inventory deletes a message, Billing and Loyalty never receive that order event.',
      'Chaining three synchronous HTTP calls inside one Lambda tightly couples all three services so a Billing outage blocks Inventory and Loyalty updates.',
      'Polling DynamoDB with Scans every 500 milliseconds wastes substantial RCUs, adds latency, and breaks event-driven decoupling.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'dva-p1-serverless-app-dev', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'An SQS FIFO queue configured with standard throughput mode needs to process 2,400 order messages per second without enabling high-throughput FIFO mode. How can the producer stay within standard FIFO throughput quotas?',
    answer: 'Send batches of up to 10 messages via SendMessageBatch',
    distractors: [
      'Pad all outbound messages to 256 KB payloads',
      'Disable content-based deduplication across all producers',
      'Increase the Dead-Letter Queue maxReceiveCount to 10',
    ],
    rationale: 'Standard SQS FIFO queues allow 300 API transactions per second without batching, which scales up to 3,000 messages per second (`300 * 10`) when producers bundle 10 messages per `SendMessageBatch` call.',
    wrongReasons: [
      'Padding payloads to 256 KB consumes more 64 KB billing chunks and never increases the 300 API calls/second ceiling of a standard FIFO queue.',
      'Disabling content-based deduplication only shifts deduplication responsibility to explicit `MessageDeduplicationId` fields without changing TPS limits.',
      'Increasing `maxReceiveCount` only allows failing messages to retry more times before moving to a DLQ rather than raising producer ingress throughput.',
    ],
    mathCheck: () => {
      if (300 * 10 !== 3000 || 2400 > 3000) throw new Error('SQS FIFO batch throughput check failed');
    },
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'dva-p1-serverless-app-dev', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A telemetry ingestion pipeline sends 2,500 KB/sec of clickstream data at 1,500 records/sec into an Amazon Kinesis Data Stream running in Provisioned mode. What is the minimum number of shards required to prevent `ProvisionedThroughputExceededException` on write?',
    answer: '3 shards',
    distractors: [
      '2 shards',
      '4 shards',
      '5 shards',
    ],
    rationale: 'Each Kinesis shard ingests up to 1,024 KB/sec (1 MB/sec) OR 1,000 records/sec: `ceil(2500 / 1024) = 3` shards for bandwidth and `ceil(1500 / 1000) = 2` shards for record rate, so `max(3, 2) = 3` shards.',
    wrongReasons: [
      'Provisioning 2 shards satisfies the 1,500 records/sec rate (`2,000` capacity) yet provides only 2,048 KB/sec of write bandwidth, throttling a 2,500 KB/sec stream.',
      'Provisioning 4 shards over-provisions write capacity by one full shard when 3 shards already cover both 3,072 KB/sec and 3,000 records/sec.',
      'Provisioning 5 shards adds 67% unnecessary shard-hour cost beyond the exact 3-shard ingestion ceiling required by the workload.',
    ],
    mathCheck: () => {
      if (Math.max(Math.ceil(2500 / 1024), Math.ceil(1500 / 1000)) !== 3) throw new Error('Kinesis shard ingestion math failed');
    },
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'dva-p1-serverless-app-dev', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'Four independent analytics applications read simultaneously from a single-shard Kinesis Data Stream using standard shared `GetRecords` polling. Each consumer sees frequent read throttling and ~0.5 MB/s throughput. How can each consumer get dedicated 2 MB/s read throughput with sub-100ms latency?',
    answer: 'Register each consumer with Enhanced Fan-Out (HTTP/2)',
    distractors: [
      'Decrease shard retention from 7 days down to 24 hours',
      'Enable SQS Long Polling on the Kinesis consumer iterator',
      'Compress partition keys using SHA-256 hex digests',
    ],
    rationale: 'Standard Kinesis consumers share a single 2 MB/sec read quota per shard (`2 / 4 = 0.5 MB/s` each); Enhanced Fan-Out gives each registered consumer a dedicated 2 MB/sec HTTP/2 push pipe per shard with ~70ms delivery latency.',
    wrongReasons: [
      'Shortening data retention lowers extended storage fees without changing the shared 2 MB/sec per-shard read throughput ceiling.',
      'SQS Long Polling is an SQS queue mechanism and does not exist as a configuration option on Kinesis shard iterators.',
      'Hashing partition keys changes shard placement rather than increasing the 2 MB/sec read quota shared across four consumers on a single shard.',
    ],
    mathCheck: () => {
      if ((1 * 2) / 4 !== 0.5 || 1 * 2 * 4 !== 8) throw new Error('Kinesis EFO math failed');
    },
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'dva-p1-serverless-app-dev', difficulty: 'easy', cognitiveProcess: 'understand',
    prompt: 'A cloud engineering team needs to route real-time SaaS partner events (Zendesk, Datadog) and AWS service state changes to Step Functions and Lambda targets using JSON content rules, while also archiving events for future replay. Which service fits best?',
    answer: 'Amazon EventBridge with event buses and replay archives',
    distractors: [
      'Amazon SQS Standard queue with 14-day replay retention',
      'Amazon SNS mobile push platform endpoint',
      'Amazon ElastiCache Redis pub/sub channel',
    ],
    rationale: 'Amazon EventBridge natively integrates with AWS services and third-party SaaS partner event buses, matches nested JSON patterns via rules, enforces schemas via Schema Registry, and archives events for point-in-time replay.',
    wrongReasons: [
      'SQS queues hold messages temporarily until consumed and deleted, lacking native SaaS partner event buses, JSON rule routing, and historical event replay archives.',
      'Amazon SNS mobile push endpoints broadcast notifications to iOS and Android devices rather than routing and replaying SaaS partner events.',
      'ElastiCache Redis pub/sub delivers transient fire-and-forget messages without durability, SaaS integrations, or native EventBridge archive replay.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'dva-p1-serverless-app-dev', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'An SQS producer must enqueue 4 MB medical imaging metadata bundles without rewriting consumers to abandon SQS queue semantics. How should developers transfer payloads larger than the 256 KB SQS limit?',
    answer: 'Use Amazon SQS Extended Client Library backed by S3',
    distractors: [
      'Split the message manually across 20 SNS mobile topics',
      'Increase the SQS MaximumMessageSize attribute to 4 MB',
      'Base64-encode the payload into SQS MessageAttributes',
    ],
    rationale: 'The Amazon SQS Extended Client Library transparently stores payloads larger than 256 KB (up to 2 GB) in an S3 bucket and sends a lightweight S3 pointer reference through SQS for consumers to fetch automatically.',
    wrongReasons: [
      'SNS also enforces a 256 KB message payload cap, and scattering fragments across 20 topics destroys message atomicity and ordering.',
      'SQS enforces a hard 256 KB ceiling on `MaximumMessageSize`; API calls requesting 4 MB fail immediately with `InvalidAttributeValue`.',
      'SQS `MessageAttributes` count toward the same combined 256 KB payload ceiling, and base64 encoding expands payload size by roughly 33%.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'dva-p1-serverless-app-dev', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'A Kinesis Data Stream with 2 shards experiences write throttling during peak hours even though average stream traffic is 1.4 MB/sec. Monitoring shows shard #1 is at 100% capacity while shard #2 sits at 30%. What caused this imbalance?',
    answer: 'Skewed partition key concentrating writes on shard #1',
    distractors: [
      'Kinesis Data Firehose flushing S3 buffers too slowly',
      'Enhanced Fan-Out exceeding five registered consumers',
      'Lambda parallelization factor set above 1 per shard',
    ],
    rationale: 'Kinesis maps records to shards by MD5-hashing the `PartitionKey`; if one hot key generates >1 MB/sec or >1,000 rec/sec, it saturates a single shard while sibling shards sit idle—fix by adding high-cardinality keys or splitting the hot shard.',
    wrongReasons: [
      'Firehose S3 delivery buffering occurs downstream on the read/delivery side and does not cause uneven inbound write distribution across two input shards.',
      'Enhanced Fan-Out provides dedicated HTTP/2 consumer read throughput per shard rather than changing how producer `PutRecord` calls hash keys across shards.',
      'Lambda parallelization factor controls how many concurrent Lambda functions read from each shard and has no impact on producer write skew.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'dva-p1-serverless-app-dev', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A microservices team connects an SQS Standard queue to a Dead-Letter Queue (DLQ) with `maxReceiveCount = 3`. After deploying a buggy parser, 400 messages land in the DLQ. Once the parser bug is fixed, what native SQS feature moves those 400 messages back to the source queue?',
    answer: 'SQS Dead-Letter Queue redrive',
    distractors: [
      'SQS PurgeQueue API operation',
      'SNS topic subscription dead-letter queue redrive policy',
      'Kinesis GetShardIterator TRIM_HORIZON',
    ],
    rationale: 'SQS DLQ redrive natively streams failed messages from a dead-letter queue back to the original source queue (or a custom destination queue) at a configurable rate once the consumer defect is fixed.',
    wrongReasons: [
      '`PurgeQueue` permanently deletes every message inside the queue rather than moving failed messages back to the source queue for reprocessing.',
      'SNS subscription redrive policies send undeliverable SNS notifications into a DLQ rather than replaying accumulated SQS DLQ messages back to an SQS source queue.',
      'Kinesis `TRIM_HORIZON` resets a stream reader to the oldest available shard record and does not operate on Amazon SQS dead-letter queues.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'dva-p1-serverless-app-dev', difficulty: 'easy', cognitiveProcess: 'remember',
    prompt: 'A developer wants streaming JSON click events automatically converted to Apache Parquet, compressed with Snappy, and landed in Amazon S3 every 60 seconds with zero custom consumer code to manage. Which AWS service provides this serverless delivery pipeline?',
    answer: 'Amazon Data Firehose (Kinesis Data Firehose)',
    distractors: [
      'Amazon SQS FIFO with Lambda batch window',
      'Amazon EventBridge Schema Registry',
      'Amazon MQ managed ActiveMQ broker',
    ],
    rationale: 'Amazon Data Firehose automatically buffers, transforms (JSON to Parquet/ORC), compresses, and delivers streaming data near real-time directly into S3, Redshift, OpenSearch, or Splunk with zero shard management.',
    wrongReasons: [
      'SQS FIFO requires custom Lambda code to read, convert JSON to Parquet, batch files, and write objects to S3 rather than providing built-in format conversion.',
      'EventBridge Schema Registry discovers and stores OpenAPI/JSON schemas for code generation rather than converting high-volume streams into Parquet files in S3.',
      'Amazon MQ hosts managed ActiveMQ or RabbitMQ brokers for legacy JMS/AMQP protocols rather than serverless streaming Parquet delivery into S3.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'dva-p1-serverless-app-dev', difficulty: 'hard', cognitiveProcess: 'apply',
    prompt: 'A Lambda function processes records from a 4-shard Kinesis Data Stream. Processing takes 400 ms per batch and iterator age is rising because only 4 concurrent Lambda executions run at once. How can the team increase concurrency up to 40 while preserving per-partition-key ordering?',
    answer: 'Set Event Source Mapping ParallelizationFactor up to 10',
    distractors: [
      'Disable ordered processing by switching to SNS Standard',
      'Set MaximumBatchingWindowInSeconds to 300 seconds',
      'Lower Lambda Reserved Concurrency to 4 executions',
    ],
    rationale: 'Setting `ParallelizationFactor` (1 to 10) allows Lambda to run up to 10 concurrent batches per Kinesis shard simultaneously (`4 shards * 10 = 40` executions) while guaranteeing strict ordering for records sharing the same Partition Key.',
    wrongReasons: [
      'Replacing Kinesis with SNS Standard abandons ordered per-key stream processing and requires re-architecting producers and consumers.',
      'Raising `MaximumBatchingWindowInSeconds` to 300 seconds forces Lambda to wait up to five minutes collecting records, worsening iterator age latency.',
      'Setting Reserved Concurrency to 4 caps the function at its existing 4-execution bottleneck instead of expanding shard concurrency to 40.',
    ],
    mathCheck: () => {
      if (4 * 10 !== 40) throw new Error('Kinesis Lambda parallelization factor math failed');
    },
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'dva-p1-serverless-app-dev', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'A developer writes an SQS consumer whose processing occasionally exceeds the 30-second Visibility Timeout on complex invoices, causing duplicate processing. How can the consumer dynamically extend processing time for only those slow messages?',
    answer: 'Call ChangeMessageVisibility API as a heartbeat',
    distractors: [
      'Call SendMessage again with the same body string',
      'Raise queue DelaySeconds to 900 seconds globally',
      'Delete the message immediately upon receipt before work',
    ],
    rationale: 'Calling `ChangeMessageVisibility` with the message’s `ReceiptHandle` dynamically resets and extends its visibility timeout (up to 12 hours total) while the worker finishes processing complex jobs, without slowing down normal retries.',
    wrongReasons: [
      'Re-sending the message with `SendMessage` creates an extra duplicate copy in the queue rather than extending the visibility lease of the in-flight message.',
      '`DelaySeconds` postpones when newly enqueued messages first become visible and has zero effect on messages already checked out by an active consumer.',
      'Deleting a message before work completes risks permanent data loss if the worker crashes mid-invoice before committing changes.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'dva-p1-serverless-app-dev', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'An EventBridge rule forwards order JSON events to a legacy Lambda function that only expects `{ "id": "...", "amount": 99 }` instead of the full AWS EventBridge envelope. Which EventBridge target feature reshapes the payload with zero glue code?',
    answer: 'EventBridge Input Transformer on the target rule',
    distractors: [
      'EventBridge Dead-Letter Queue rule for the target',
      'SNS Raw Message Delivery toggle',
      'CloudWatch Metric Filter JSON pattern',
    ],
    rationale: 'EventBridge Input Transformer extracts JSONPath fields from the incoming event envelope and maps them into a custom JSON template before invoking the target Lambda function.',
    wrongReasons: [
      'Configuring an EventBridge Dead-Letter Queue rule captures undeliverable events in SQS rather than reshaping JSON payloads before target delivery.',
      'SNS Raw Message Delivery removes the SNS envelope on SNS-to-SQS/HTTP subscriptions and is not an EventBridge rule transformation feature.',
      'CloudWatch Metric Filters extract numeric metrics from log streams rather than rewriting EventBridge JSON payloads before Lambda invocation.',
    ],
  },

  // ==================== DOMAIN 1: TOPIC 1.5 — Step Functions, AppSync & ECS/Fargate (15 items) ====================
  {
    unit: 1, topicId: '1.5', practiceId: 'dva-p1-serverless-app-dev', difficulty: 'easy', cognitiveProcess: 'understand',
    prompt: 'A loan underwriting workflow waits up to 14 days for manual human approval before disbursing funds and requires an auditable visual execution history with exactly-once execution semantics. Which Step Functions workflow type is required?',
    answer: 'Step Functions Standard Workflow',
    distractors: [
      'Step Functions Express Workflow',
      'AWS Lambda recursive self-invocation loop',
      'Amazon API Gateway WebSocket route',
    ],
    rationale: 'Step Functions Standard Workflows run for up to 1 year, support exactly-once execution, persist full visual execution history, and natively support human-in-the-loop `.waitForTaskToken` callbacks.',
    wrongReasons: [
      'Step Functions Express Workflows have a hard 5-minute maximum duration and at-least-once (async) execution semantics, making them unsuitable for 14-day approval pauses.',
      'Recursive Lambda invocations time out at 15 minutes per run and cannot cleanly pause statefully for 14 days without incurring fragile polling complexity.',
      'API Gateway WebSocket connections time out after 2 hours (and 10 minutes idle) rather than orchestrating multi-week durable underwriting state machines.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'dva-p1-serverless-app-dev', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'An IoT ingestion pipeline executes 50,000 short-lived 2-second enrichment state transitions per second and wants to minimize Step Functions billing costs while streaming execution logs to CloudWatch. Which workflow type fits best?',
    answer: 'Step Functions Express Workflow',
    distractors: [
      'Step Functions Standard Workflow with full audit UI',
      'AWS Batch managed EC2 compute queue',
      'Amazon SWF manual decider polling fleet',
    ],
    rationale: 'Step Functions Express Workflows handle over 100,000 events/sec for short workflows under 5 minutes, bill by execution count and duration/memory instead of per-state-transition pricing, and emit execution history to CloudWatch Logs.',
    wrongReasons: [
      'Standard Workflows bill per state transition and cap execution start rates far below 50,000/sec, creating massive cost and throttling on high-volume 2-second IoT flows.',
      'AWS Batch schedules long-running containerized compute jobs rather than orchestrating 50,000 sub-two-second serverless state machines per second.',
      'Amazon SWF requires running custom decider workers and lacks the high-throughput serverless duration-based pricing model of Express state machines.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'dva-p1-serverless-app-dev', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A Step Functions Standard Workflow submits a credit-check job to an SQS queue and must pause without polling until an external compliance microservice finishes and reports the approval decision back. Which integration pattern implements this?',
    answer: 'Task callback using waitForTaskToken and SendTaskSuccess',
    distractors: [
      'Wait state sleeping for a fixed 3,600 seconds per check',
      'Pass state looping back into a Choice polling state',
      'Map state running 100 parallel HTTP GET status polls',
    ],
    rationale: 'Appending `.waitForTaskToken` to the task resource ARN pauses the state machine at zero compute cost while passing a unique `TaskToken` in the SQS message; the external service resumes execution by calling `SendTaskSuccess` or `SendTaskFailure`.',
    wrongReasons: [
      'A fixed 3,600-second Wait state wastes time when checks finish in 30 seconds and fails prematurely whenever manual compliance review takes longer than an hour.',
      'Looping through Pass and Choice states creates a busy-wait anti-pattern that burns billable state transitions rapidly and hits the 25,000-event execution history limit.',
      'Running 100 parallel HTTP polls wastes downstream capacity and bills unnecessary Lambda invocations instead of letting the worker push a single callback token.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'dva-p1-serverless-app-dev', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'An order-fulfillment state machine reserves inventory, charges a payment gateway, and ships items. If the payment charge throws `CardDeclinedError`, the workflow must automatically execute a compensating `ReleaseInventory` task. Which Amazon States Language (ASL) field handles this?',
    answer: 'Catch block routing CardDeclinedError to ReleaseInventory',
    distractors: [
      'Retry block handling CardDeclinedError with 100 attempts',
      'Next pointer unconditionally jumping to ReleaseInventory',
      'InputPath filtering out all error keys silently',
    ],
    rationale: 'In the Saga pattern with Step Functions, a `Catch` block matches specific error names such as `CardDeclinedError` and transitions execution to a compensating fallback state (`ReleaseInventory`) to roll back prior steps cleanly.',
    wrongReasons: [
      'Retrying a deterministic business failure like `CardDeclinedError` 100 times wastes payment gateway calls and still fails to release reserved inventory.',
      'Pointing `Next` directly to `ReleaseInventory` would undo inventory reservations even on successful card payments rather than only on declined charges.',
      '`InputPath` selects which subset of JSON input enters a state and cannot intercept runtime exceptions or trigger compensating rollback branches.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'dva-p1-serverless-app-dev', difficulty: 'easy', cognitiveProcess: 'remember',
    prompt: 'A Step Functions workflow must iterate dynamically over an array of 15,000 CSV rows stored in Amazon S3, transforming items concurrently with bounded concurrency up to 10,000 parallel child workflows. Which state type is designed for large-scale S3 dataset fan-out?',
    answer: 'Distributed Map state reading directly from S3',
    distractors: [
      'Parallel state with 15,000 hardcoded branches',
      'Wait state triggered once per CSV line',
      'Succeed state aggregating S3 bucket metadata',
    ],
    rationale: 'Step Functions Distributed Map natively streams millions of objects or CSV/JSON rows directly from S3 and executes up to 10,000 parallel child workflow runs without hitting the 256 KB state payload limit.',
    wrongReasons: [
      'A `Parallel` state runs a fixed, statically authored set of branches defined in the ASL template and cannot scale dynamically to 15,000 data rows.',
      'A `Wait` state merely pauses execution for a specified duration or timestamp and does not iterate over S3 datasets.',
      'A `Succeed` state terminates a state machine cleanly as a terminal node without processing any array or S3 object data.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'dva-p1-serverless-app-dev', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A Step Functions Task state receives `{ "orderId": "A1", "amount": 50 }` and invokes a tax-calculator Lambda that returns `{ "tax": 4.5 }`. How can the developer preserve the original input fields AND attach the Lambda output under a `"taxResult"` key?',
    answer: 'Set ResultPath to $.taxResult',
    distractors: [
      'Set OutputPath to $.taxResult only',
      'Set ResultPath to null to discard output',
      'Set InputPath to $.taxResult before invoking',
    ],
    rationale: 'Setting `ResultPath: "$.taxResult"` merges the task output into the original state input JSON at the `taxResult` key, preserving `orderId` and `amount` for downstream states.',
    wrongReasons: [
      'Setting `OutputPath` without `ResultPath` filters the replaced task result (which no longer contains `orderId` or `amount`) instead of merging input and output.',
      'Setting `ResultPath: null` completely discards the Lambda tax output and passes only the original input forward.',
      '`InputPath` filters what gets sent into the Lambda function before execution; since `$.taxResult` does not exist yet in the input, the state fails.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'dva-p1-serverless-app-dev', difficulty: 'easy', cognitiveProcess: 'understand',
    prompt: 'A mobile team builds a collaborative task app that needs clients to query exact fields from DynamoDB and Aurora in a single GraphQL request, receive real-time WebSocket subscriptions on mutations, and sync edits offline. Which managed AWS service provides this?',
    answer: 'AWS AppSync managed GraphQL API',
    distractors: [
      'Amazon API Gateway managed REST API with VTL only',
      'Amazon SQS FIFO queue with GraphQL WebSocket proxy',
      'Amazon CloudFront signed cookie distribution',
    ],
    rationale: 'AWS AppSync provides a serverless managed GraphQL API that connects directly to DynamoDB, Aurora, Lambda, and OpenSearch via resolvers while natively supporting real-time WebSocket subscriptions and Amplify offline conflict sync.',
    wrongReasons: [
      'API Gateway REST APIs expose resource-oriented HTTP endpoints rather than GraphQL schema resolvers with built-in GraphQL subscriptions and offline data sync.',
      'SQS FIFO queues buffer asynchronous backend messages and do not provide GraphQL query execution, field selection, or client offline synchronization.',
      'CloudFront signed cookies authorize access to cached static media files rather than serving dynamic GraphQL queries and real-time mutations.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'dva-p1-serverless-app-dev', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'An ECS Fargate task pulls its container image from a private Amazon ECR repository, writes container stdout to CloudWatch Logs, and fetches a database password from Secrets Manager at startup, while the app code inside writes items to DynamoDB. Which two IAM roles are needed?',
    answer: 'Task Execution Role for ECR/Logs/Secrets; Task Role for DynamoDB',
    distractors: [
      'EC2 Instance Profile for ECR, Logs, Secrets, and DynamoDB',
      'Single Task Role for ECR pulls; Service-Linked Role for DynamoDB',
      'Root account access keys baked inside the Dockerfile',
    ],
    rationale: 'In Amazon ECS, the Task Execution Role grants the ECS/Fargate agent permissions to pull ECR images, send logs to CloudWatch, and inject secrets at startup, whereas the Task Role grants the running application container permissions to call AWS APIs like DynamoDB.',
    wrongReasons: [
      'AWS Fargate is serverless and does not expose customer-managed EC2 container instances or EC2 Instance Profiles for running application permissions.',
      'The ECS agent uses the Task Execution Role (not the Task Role) to pull private ECR images, and Service-Linked Roles manage AWS cluster infrastructure rather than application DynamoDB calls.',
      'Embedding root AWS access keys inside a Dockerfile violates AWS security best practices and exposes full account compromise if the image is inspected.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'dva-p1-serverless-app-dev', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A containerized microservice running on Amazon ECS with the Fargate launch type needs shared POSIX file storage across 12 replicas so all tasks can read and update uploaded design templates concurrently. Which storage volume configuration supports this?',
    answer: 'Mount an Amazon EFS volume inside the ECS Task Definition',
    distractors: [
      'Attach a single Amazon EBS gp3 volume in ReadWriteMany mode',
      'Use container ephemeral bind mounts shared across AZs',
      'Mount an EC2 Instance Store NVMe disk on Fargate',
    ],
    rationale: 'Amazon EFS provides serverless, elastic, Multi-AZ NFSv4 file storage that mounts directly into ECS Fargate Task Definitions so all 12 running tasks share concurrent POSIX read/write access.',
    wrongReasons: [
      'Standard gp3 EBS volumes attach to a single task or EC2 instance in one Availability Zone and do not provide concurrent multi-task POSIX file sharing.',
      'Fargate ephemeral bind mounts exist strictly inside one task’s lifecycle for co-located sidecar containers and cannot be shared across separate tasks or AZs.',
      'Fargate tasks do not expose underlying host EC2 Instance Store NVMe volumes to container task definitions.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'dva-p1-serverless-app-dev', difficulty: 'easy', cognitiveProcess: 'remember',
    prompt: 'A developer defines an ECS Fargate service running an API container alongside an AWS Distro for OpenTelemetry collector container that must share localhost networking. Which ECS network mode is required for Fargate tasks?',
    answer: 'awsvpc network mode assigning an ENI per task',
    distractors: [
      'bridge network mode with dynamic host port mapping',
      'host network mode exposing underlying EC2 NICs',
      'none network mode isolating loopback interfaces',
    ],
    rationale: 'ECS Fargate exclusively requires `awsvpc` network mode, which attaches a dedicated Elastic Network Interface (ENI) and Security Group to each task while letting containers inside the same task communicate over `localhost`.',
    wrongReasons: [
      '`bridge` network mode relies on the Docker virtual bridge on customer-managed EC2 container instances and is unsupported on AWS Fargate.',
      '`host` network mode binds containers directly to an EC2 host network stack and is unavailable on serverless Fargate compute.',
      '`none` network mode disables external container networking completely, preventing the API from receiving traffic or exporting telemetry to AWS endpoints.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'dva-p1-serverless-app-dev', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'An ECS service on EC2 runs multiple replicas of a web API container listening on port 8080 on the same EC2 host behind an Application Load Balancer without port conflicts. Which Task Definition port mapping enables this?',
    answer: 'Set hostPort to 0 with containerPort 8080 in bridge mode',
    distractors: [
      'Set both hostPort and containerPort to 8080 in host mode',
      'Assign static hostPort 80 to every container replica',
      'Disable ALB target group health checks on port 8080',
    ],
    rationale: 'Specifying `hostPort: 0` (or omitting `hostPort`) in `bridge` mode activates ECS Dynamic Port Mapping, assigning each container a unique ephemeral host port and registering it automatically with the ALB target group.',
    wrongReasons: [
      'Pinning both `hostPort` and `containerPort` to 8080 allows only a single replica per EC2 instance before throwing port-binding conflicts.',
      'Assigning static `hostPort: 80` to every replica causes the second container scheduled onto the same EC2 instance to fail startup due to port collision.',
      'Disabling ALB health checks never resolves host TCP port collisions and leaves unhealthy containers receiving live production traffic.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'dva-p1-serverless-app-dev', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'An ECS Fargate task needs to pass a sensitive Stripe API key from AWS Secrets Manager into the application as an environment variable `STRIPE_KEY` without embedding Secrets Manager SDK calls in the app code. Which Task Definition property injects it at container launch?',
    answer: 'secrets array referencing the Secrets Manager ARN',
    distractors: [
      'environment array containing the raw Secrets Manager ARN',
      'dockerLabels array storing base64-encoded credentials',
      'command array echoing the key into stdout logs',
    ],
    rationale: 'Defining the secret ARN inside the container definition’s `secrets` field instructs the ECS agent (using the Task Execution Role) to fetch and inject the plaintext secret into `STRIPE_KEY` securely at container startup.',
    wrongReasons: [
      'Putting a Secrets Manager ARN inside the plain `environment` array passes the literal ARN string itself to the container instead of resolving and injecting the secret value.',
      'Docker labels store unencrypted container metadata visible in ECS DescribeTasks API calls and do not dynamically fetch values from Secrets Manager.',
      'Echoing credentials inside a startup command exposes sensitive keys inside CloudWatch Logs and Task Definition JSON history.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'dva-p1-serverless-app-dev', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'A Step Functions workflow needs to write an audit item directly into a DynamoDB table and send an SQS message without deploying two trivial wrapper Lambda functions. Which Step Functions capability enables direct calls to over 220 AWS services?',
    answer: 'AWS SDK Service Integrations invoked natively in ASL',
    distractors: [
      'Lambda Layers attached to the state machine ARN',
      'API Gateway VTL templates embedded in CloudTrail',
      'ECS Fargate sidecar proxies running inside ASL',
    ],
    rationale: 'Step Functions AWS SDK Integrations (`arn:aws:states:::aws-sdk:service:action`) invoke more than 220 AWS service APIs directly from Task states, eliminating boilerplate wrapper Lambda functions, cold starts, and extra maintenance.',
    wrongReasons: [
      'Lambda Layers apply exclusively to AWS Lambda execution environments and cannot be attached to a Step Functions state machine.',
      'CloudTrail records account API audit logs and cannot host API Gateway VTL templates or invoke DynamoDB and SQS actions.',
      'Step Functions state machines execute serverless JSON ASL definitions directly and do not run ECS Fargate sidecars to make native AWS SDK calls.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'dva-p1-serverless-app-dev', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A frontend team uses AWS AppSync with Amazon DynamoDB to serve product reviews and wants logged-in users to edit their own reviews via Cognito while allowing anonymous guests to read public reviews using an API key. How does AppSync support this?',
    answer: 'Configure multi-auth with Cognito User Pools and API Key',
    distractors: [
      'Deploy two separate DynamoDB tables for Cognito and guests',
      'Disable all GraphQL authentication and check headers in DNS',
      'Require anonymous guests to assume IAM Administrator roles',
    ],
    rationale: 'AWS AppSync supports multiple authorization modes on a single GraphQL API (such as Cognito User Pools alongside API Key or IAM) and annotates schema types/fields with directives like `@aws_cognito_user_pools` and `@aws_api_key`.',
    wrongReasons: [
      'Duplicating review data into two separate DynamoDB tables creates synchronization bugs and is unnecessary when AppSync natively supports field-level multi-auth.',
      'DNS resolvers like Route 53 cannot inspect HTTP authorization headers or enforce GraphQL mutation permissions for individual users.',
      'Granting IAM Administrator roles to unauthenticated public guests violates least privilege and exposes the entire AWS account to takeover.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'dva-p1-serverless-app-dev', difficulty: 'easy', cognitiveProcess: 'remember',
    prompt: 'A developer pushes a new Docker image tag `v2.4` to Amazon ECR and wants every newly pushed image checked for known OS and language CVEs automatically before ECS deployment. Which ECR feature provides built-in vulnerability scanning?',
    answer: 'ECR Image Scanning (Basic or Enhanced via Inspector)',
    distractors: [
      'ECR Lifecycle Policy expiring untagged image manifests',
      'Amazon S3 Macie PII discovery scanning job',
      'AWS CloudFormation drift detection check',
    ],
    rationale: 'Amazon ECR Image Scanning (using Basic scan-on-push or Amazon Inspector Enhanced continuous scanning) evaluates container OS and application packages against CVE advisories and emits findings to EventBridge.',
    wrongReasons: [
      'ECR Lifecycle Policies clean up old or untagged container images to save storage fees rather than scanning packages for software vulnerabilities.',
      'Amazon Macie discovers sensitive personal data (PII) inside Amazon S3 buckets rather than inspecting Docker container layers in ECR.',
      'CloudFormation Drift Detection compares live AWS resource configurations against stack templates rather than auditing container image CVEs.',
    ],
  },

  // ==================== DOMAIN 2: TOPIC 2.1 — IAM Policies & Evaluation (15 items) ====================
  {
    unit: 2, topicId: '2.1', practiceId: 'dva-p2-security-auth-crypto', difficulty: 'easy', cognitiveProcess: 'understand',
    prompt: 'A developer’s IAM user has an inline policy allowing `s3:*`, belongs to an IAM group with an explicit `Deny` on `s3:DeleteObject` for the audit bucket, and the audit bucket policy allows the user `s3:DeleteObject`. What happens when the user calls `s3:DeleteObject`?',
    answer: 'Request denied because an explicit Deny always overrides Allow',
    distractors: [
      'Request allowed because explicit bucket Allow overrides group Deny',
      'Request allowed because inline user policies outrank groups',
      'Request evaluated randomly depending on policy version dates',
    ],
    rationale: 'Under AWS IAM policy evaluation logic, an explicit Deny in any applicable policy (identity, resource, SCP, permission boundary, or session policy) unconditionally overrides every Allow.',
    wrongReasons: [
      'A resource-based bucket Allow can satisfy same-account access when no identity Allow exists, yet it can never override an explicit Deny attached via an IAM group.',
      'IAM evaluates all attached identity policies (inline and managed, user and group) as a logical union where inline policies never outrank an explicit Deny.',
      'IAM policy evaluation is completely deterministic rather than random or dependent on policy creation timestamps.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'dva-p2-security-auth-crypto', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A platform team lets application developers create new IAM roles for their own Lambda functions, yet must prevent developers from granting any newly created role permissions outside S3, DynamoDB, and CloudWatch Logs. Which IAM safeguard enforces this maximum ceiling?',
    answer: 'Require an IAM Permissions Boundary on created roles',
    distractors: [
      'Attach an S3 Bucket Policy denying permissions on created roles',
      'Assign AWS Shield Standard to the developer group',
      'Enable S3 Block Public Access at the account level',
    ],
    rationale: 'An IAM Permissions Boundary sets the maximum effective permissions an IAM entity can ever hold (the intersection of identity policy and boundary), stopping privilege escalation even when developers can create roles.',
    wrongReasons: [
      'S3 bucket policies govern object and bucket operations on Amazon S3 resources rather than restricting which IAM actions a newly created Lambda execution role may hold.',
      'AWS Shield Standard mitigates volumetric Layer 3/4 DDoS attacks on network endpoints and does not govern IAM role privilege ceilings.',
      'S3 Block Public Access prevents accidental public bucket exposure rather than bounding which AWS service actions developer-created IAM roles can execute.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'dva-p2-security-auth-crypto', difficulty: 'easy', cognitiveProcess: 'understand',
    prompt: 'An Amazon EventBridge rule in the same account needs permission to invoke a target Lambda function (`arn:aws:lambda:us-east-1:111122223333:function:billing`). Which policy grants EventBridge the right to call `lambda:InvokeFunction`?',
    answer: 'Lambda resource-based policy allowing events.amazonaws.com',
    distractors: [
      'Lambda execution role policy allowing events:PutEvents',
      'IAM user inline policy attached to the developer login',
      'VPC Security Group inbound rule on TCP port 443',
    ],
    rationale: 'Granting another AWS service or account permission to invoke a Lambda function requires a resource-based policy attached directly to the Lambda function (managed via `aws lambda add-permission`).',
    wrongReasons: [
      'The Lambda execution role controls what AWS APIs the function code can call outward rather than authorizing inbound callers like EventBridge to trigger the function.',
      'Attaching an inline policy to a human developer’s IAM user does not grant the AWS EventBridge service principal permission to invoke the Lambda function.',
      'VPC Security Groups filter network packets on ENIs and cannot authorize IAM control-plane `lambda:InvokeFunction` API calls from EventBridge.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'dva-p2-security-auth-crypto', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'A developer attaches `AmazonS3ReadOnlyAccess` to an IAM user in Account A, and an S3 bucket in Account B has a bucket policy allowing `s3:GetObject` only for Account C. What happens when the user in Account A calls `GetObject` on Account B’s bucket?',
    answer: 'Implicitly denied because cross-account needs both policies',
    distractors: [
      'Allowed because Account A identity policy permits s3:GetObject',
      'Allowed because S3 bucket policies are ignored for IAM users',
      'Allowed once the user enables MFA on their console login',
    ],
    rationale: 'For cross-account access, BOTH the caller’s identity policy in Account A AND the resource-based policy in Account B must explicitly allow the action; because Account B only allows Account C, the request is implicitly denied.',
    wrongReasons: [
      'An identity policy in Account A alone cannot grant access into another AWS account’s resources without a matching explicit grant from Account B’s resource policy.',
      'S3 bucket policies actively apply to both same-account and cross-account IAM principals rather than being bypassed for IAM users.',
      'Enabling console MFA protects sign-in sessions and satisfies MFA condition keys, yet it never overrides a missing cross-account Allow in Account B’s bucket policy.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'dva-p2-security-auth-crypto', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A SaaS company runs 40 development teams in one AWS account and wants every developer to start, stop, and tag ONLY EC2 instances whose `Project` tag matches the developer’s own IAM principal tag `Project` without editing policies as teams grow. Which IAM strategy achieves this?',
    answer: 'Attribute-Based Access Control using aws:PrincipalTag condition',
    distractors: [
      'Creating 40 separate hardcoded ARN inline policies daily',
      'Granting AdministratorAccess with CloudTrail email alerts',
      'Moving every single EC2 instance into its own VPC CIDR',
    ],
    rationale: 'Attribute-Based Access Control (ABAC) pairs `aws:ResourceTag/Project` with `${aws:PrincipalTag/Project}` inside a single reusable IAM policy, scaling dynamically as new projects and principals are tagged.',
    wrongReasons: [
      'Hardcoding individual instance ARNs across 40 inline policies creates high operational toil and breaks every time Auto Scaling replaces an EC2 instance.',
      'Granting AdministratorAccess with post-hoc CloudTrail alerts violates least privilege and allows accidental or malicious cross-team instance termination.',
      'Separating EC2 instances into different VPC CIDRs isolates network routing rather than preventing IAM control-plane `StopInstances` API calls.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'dva-p2-security-auth-crypto', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A DynamoDB table stores records for thousands of enterprise tenants keyed by `TenantId`. How can a single IAM role enforce row-level security so each authenticated tenant can read and write ONLY items matching their own `${cognito-identity.amazonaws.com:sub}` partition key?',
    answer: 'Condition using dynamodb:LeadingKeys policy variable',
    distractors: [
      'Condition using s3:prefix on the DynamoDB table ARN',
      'Separate IAM Group created per individual customer row',
      'Network ACL blocking TCP port 443 for non-matching keys',
    ],
    rationale: 'Using the `dynamodb:LeadingKeys` condition key with an IAM policy variable (such as `${cognito-identity.amazonaws.com:sub}`) restricts DynamoDB item operations strictly to partition keys matching the caller’s unique identity.',
    wrongReasons: [
      'The `s3:prefix` condition key only evaluates object key prefixes in Amazon S3 API requests and is ignored by Amazon DynamoDB.',
      'AWS IAM enforces strict quotas on IAM groups (300 per account by default), making it impossible to create one IAM group per customer across thousands of tenants.',
      'VPC Network ACLs filter IP addresses and TCP/UDP ports at Layer 3/4 and have zero visibility into encrypted HTTPS DynamoDB partition key payloads.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'dva-p2-security-auth-crypto', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'A developer writes a Lambda deployment script that assigns an existing IAM Execution Role (`AppLambdaRole`) to a newly created Lambda function, yet `CreateFunction` fails with `AccessDeniedException` on `iam:PassRole`. Why is `iam:PassRole` required?',
    answer: 'Prevents callers from attaching higher-privileged roles to compute',
    distractors: [
      'Lambda requires iam:PassRole to write CloudWatch Logs',
      'Every AWS SDK read operation checks iam:PassRole first',
      'iam:PassRole decrypts Lambda environment variables via KMS',
    ],
    rationale: '`iam:PassRole` controls which specific IAM roles a user or CI/CD pipeline is permitted to hand off to an AWS service (like Lambda, EC2, or ECS), stopping privilege escalation via attaching an admin role to compute.',
    wrongReasons: [
      'Lambda writes CloudWatch Logs using `logs:CreateLogStream` and `logs:PutLogEvents` on its own execution role, not via `iam:PassRole`.',
      'Ordinary AWS SDK read calls such as `s3:GetObject` or `dynamodb:Query` never check `iam:PassRole`, which applies strictly when assigning a role to a service.',
      'Lambda decrypts KMS-encrypted environment variables using the `kms:Decrypt` permission on its execution role rather than requiring `iam:PassRole`.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'dva-p2-security-auth-crypto', difficulty: 'easy', cognitiveProcess: 'remember',
    prompt: 'A security engineer wants to test whether an IAM role’s proposed policy changes would accidentally block `dynamodb:PutItem` or `sqs:SendMessage` before deploying them to production. Which built-in IAM tool evaluates policy logic without making real API calls?',
    answer: 'IAM Policy Simulator',
    distractors: [
      'AWS Trusted Advisor policy cost report',
      'Amazon GuardDuty runtime threat detector',
      'AWS X-Ray sampling rule console',
    ],
    rationale: 'The IAM Policy Simulator evaluates existing or draft identity-based policies, resource policies, permission boundaries, and condition keys against simulated API actions to identify exact Allow or Deny statements safely.',
    wrongReasons: [
      'AWS Trusted Advisor inspects live account best practices like idle resources and public security groups rather than dry-running draft IAM JSON policies.',
      'Amazon GuardDuty analyzes CloudTrail, VPC Flow Logs, and DNS logs for active security threats rather than simulating draft IAM action evaluations.',
      'AWS X-Ray traces live distributed request latencies and errors across services and cannot evaluate hypothetical IAM policy drafts.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'dva-p2-security-auth-crypto', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A compliance officer needs to identify which IAM roles, S3 buckets, KMS keys, and SQS queues in a production account are unintentionally shared with external AWS accounts or the public internet. Which free native IAM tool performs mathematical formal-reasoning analysis?',
    answer: 'IAM Access Analyzer external access findings',
    distractors: [
      'IAM Credential Report external CSV export',
      'Amazon CloudWatch Logs Insights query',
      'AWS CodeArtifact upstream package policy',
    ],
    rationale: 'IAM Access Analyzer applies automated mathematical reasoning to resource-based policies across S3, KMS, SQS, Lambda, Secrets Manager, and IAM roles to continuously flag unintended access outside your account or Organization zone of trust.',
    wrongReasons: [
      'The IAM Credential Report lists IAM users, password ages, MFA status, and access key rotation dates rather than auditing external resource-policy sharing.',
      'CloudWatch Logs Insights searches application and VPC log text retroactively rather than mathematically analyzing IAM and S3 resource-based policies.',
      'AWS CodeArtifact manages private npm, PyPI, and Maven software package repositories rather than inspecting cross-account AWS resource policies.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'dva-p2-security-auth-crypto', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'An organization attaches a Service Control Policy (SCP) to the Production OU allowing only `us-east-1` and `us-west-2` via an explicit `Deny` with `StringNotEquals` on `aws:RequestedRegion`. A developer with `AdministratorAccess` tries to launch a Lambda function in `eu-west-1`. What happens?',
    answer: 'Denied because SCP bounds even AdministratorAccess in member accounts',
    distractors: [
      'Allowed because AdministratorAccess bypasses organization SCPs',
      'Allowed because SCPs only restrict the management account',
      'Allowed if the developer attaches an inline Allow policy',
    ],
    rationale: 'Service Control Policies define maximum permission guardrails across member accounts in an AWS Organization; an SCP explicit Deny overrides `AdministratorAccess` and all inline policies in member accounts (while not restricting the management account).',
    wrongReasons: [
      'Even full `AdministratorAccess` or member-account root credentials are strictly bounded by Organization SCPs attached to the member account or its parent OU.',
      'SCPs apply strictly to member accounts and Organizational Units—never to the Organizations management account itself, which is the exact opposite of this claim.',
      'Adding more identity-based Allow policies inside a member account can never satisfy or override an SCP Deny at the Organization guardrail layer.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'dva-p2-security-auth-crypto', difficulty: 'easy', cognitiveProcess: 'understand',
    prompt: 'A developer writes a single IAM policy statement on an S3 bucket named `reports-prod` with `Resource: "arn:aws:s3:::reports-prod"` and `Action: ["s3:ListBucket", "s3:GetObject"]`. Why does `s3:ListBucket` work while `s3:GetObject` returns AccessDenied?',
    answer: 'Object actions require the wildcard suffix arn:aws:s3:::reports-prod/*',
    distractors: [
      's3:GetObject requires enabling S3 Bucket Versioning on reports-prod',
      's3:ListBucket and s3:GetObject cannot exist in one account',
      's3:GetObject is only valid inside KMS key policies',
    ],
    rationale: 'Bucket-level operations like `s3:ListBucket` target the bucket ARN (`arn:aws:s3:::reports-prod`), whereas object-level actions like `s3:GetObject` and `s3:PutObject` must specify the object path ARN (`arn:aws:s3:::reports-prod/*`).',
    wrongReasons: [
      'S3 Bucket Versioning preserves historical object revisions and has no prerequisite link to authorizing `s3:GetObject` calls.',
      'Combining bucket-level and object-level S3 permissions within the same IAM policy is standard practice once both ARN patterns are listed.',
      'KMS key policies authorize cryptographic `kms:*` operations rather than Amazon S3 object read permissions like `s3:GetObject`.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'dva-p2-security-auth-crypto', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'An application running on Amazon EC2 needs read access to an S3 bucket and write access to an SQS queue. Which credential management practice follows AWS least-privilege best practices without rotating static keys on disk?',
    answer: 'Attach an IAM Role via an EC2 Instance Profile',
    distractors: [
      'Store an IAM user access key inside /etc/environment',
      'Commit AWS credentials into a private Git branch',
      'Share root account credentials encrypted with base64',
    ],
    rationale: 'Attaching an IAM Role to an EC2 instance through an Instance Profile delivers automatically rotated, short-lived STS credentials via the Instance Metadata Service (IMDSv2), eliminating long-lived static keys on disk.',
    wrongReasons: [
      'Storing static IAM user keys in `/etc/environment` creates long-lived credential exposure risk on disk and requires manual rotation workflows.',
      'Committing static AWS keys into Git repositories—even private ones—frequently leads to accidental credential leaks across developer laptops and CI logs.',
      'Base64 is reversible encoding rather than encryption, and root account access keys should never be created or deployed to application servers.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'dva-p2-security-auth-crypto', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'An EC2 application suffers a Server-Side Request Forgery (SSRF) flaw where an attacker tricks the app into fetching `http://169.254.169.254/latest/meta-data/iam/security-credentials/`. Which EC2 metadata setting blocks simple GET-based SSRF credential theft?',
    answer: 'Enforce IMDSv2 requiring session-oriented PUT token headers',
    distractors: [
      'Disable the EC2 Instance Profile and hardcode keys',
      'Change the metadata endpoint IP address to 10.0.0.1',
      'Remove all outbound Security Group rules on port 80',
    ],
    rationale: 'Instance Metadata Service Version 2 (IMDSv2) requires an HTTP `PUT` request with an `X-aws-ec2-metadata-token-ttl-seconds` header to mint a short-lived session token before any metadata GET call succeeds, defeating simple SSRF GET exploits.',
    wrongReasons: [
      'Replacing IAM roles with hardcoded static access keys worsens overall credential hygiene rather than securing the EC2 metadata service.',
      'The link-local metadata address `169.254.169.254` is fixed by the AWS hypervisor and cannot be remapped to an arbitrary VPC RFC 1918 address.',
      'EC2 Security Groups do not filter local hypervisor link-local metadata calls to `169.254.169.254`, so editing port 80 outbound rules will not stop metadata SSRF.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'dva-p2-security-auth-crypto', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A security team wants to deny all S3 API requests that are sent over unencrypted plain HTTP rather than HTTPS/TLS. Which IAM / S3 bucket policy condition enforces TLS in transit?',
    answer: 'Explicit Deny when aws:SecureTransport is false',
    distractors: [
      'Explicit Allow when s3:x-amz-acl equals public-read',
      'Explicit Deny when aws:MultiFactorAuthPresent is true',
      'Explicit Allow when aws:SourceIp equals 0.0.0.0/0',
    ],
    rationale: 'Adding a bucket policy statement with `"Effect": "Deny"` and `"Condition": { "Bool": { "aws:SecureTransport": "false" } }` rejects every plain-HTTP request while allowing encrypted HTTPS/TLS calls.',
    wrongReasons: [
      'Allowing `public-read` ACLs exposes objects publicly to the internet and does nothing to enforce HTTPS encryption in transit.',
      'Denying requests when `aws:MultiFactorAuthPresent` is true would block MFA-authenticated users rather than blocking unencrypted HTTP traffic.',
      'Allowing `0.0.0.0/0` opens source IP access worldwide to any client without verifying whether incoming requests arrived over encrypted TLS.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'dva-p2-security-auth-crypto', difficulty: 'easy', cognitiveProcess: 'remember',
    prompt: 'After a Lambda function runs in staging for 30 days, an engineer wants to tighten its broad development execution role down to only the exact AWS services and actions actually invoked during testing. Which native AWS IAM feature synthesizes this tailored JSON draft automatically?',
    answer: 'IAM Access Analyzer policy generation via CloudTrail',
    distractors: [
      'AWS Config managed compliance rule syntax formatter',
      'Amazon Inspector package and network reachability graph',
      'AWS KMS automatic annual cryptographic key rotation',
    ],
    rationale: 'IAM Access Analyzer Policy Generation inspects up to 90 days of CloudTrail logs for a chosen IAM entity and generates a tailored least-privilege JSON policy listing only the services and actions actually used.',
    wrongReasons: [
      'AWS Config rules evaluate whether live infrastructure settings comply with governance standards rather than synthesizing least-privilege IAM policies from CloudTrail usage.',
      'Amazon Inspector scans EC2, ECR, and Lambda packages for CVEs and network exposure rather than authoring IAM JSON policies.',
      'AWS KMS automatic key rotation replaces cryptographic key material annually and does not analyze CloudTrail logs to trim IAM policies.',
    ],
  },

  // ==================== DOMAIN 2: TOPIC 2.2 — AWS STS, Cross-Account & SigV4 (15 items) ====================
  {
    unit: 2, topicId: '2.2', practiceId: 'dva-p2-security-auth-crypto', difficulty: 'easy', cognitiveProcess: 'remember',
    prompt: 'When an application calls `sts:AssumeRole` to access resources in a partner AWS account, which three security fields are returned inside the `Credentials` object alongside `Expiration`?',
    answer: 'AccessKeyId, SecretAccessKey, and SessionToken',
    distractors: [
      'Username, ConsolePassword, and MfaSerialNumber',
      'ClientId, RefreshToken, and SshPrivateKey',
      'KeyPairName, VpcEndpointId, and PolicyArn',
    ],
    rationale: 'Every AWS STS temporary credential response returns an `AccessKeyId`, a `SecretAccessKey`, a mandatory `SessionToken`, and an `Expiration` timestamp; omitting `SessionToken` causes SigV4 authentication failures.',
    wrongReasons: [
      'STS issues programmatic short-lived API credentials rather than permanent IAM console usernames, passwords, or MFA device serial numbers.',
      'OAuth refresh tokens and SSH private keys are not part of the AWS STS `AssumeRole` credentials structure.',
      'EC2 key pair names, VPC endpoint IDs, and IAM policy ARNs are infrastructure identifiers rather than temporary signing credentials.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'dva-p2-security-auth-crypto', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A third-party SaaS monitoring vendor asks customers to create a cross-account IAM role trusting the vendor’s AWS account so the vendor can read CloudWatch metrics. Which trust-policy condition mitigates the Confused Deputy attack where a malicious customer tricks the vendor into reading another tenant’s account?',
    answer: 'Require sts:ExternalId unique per customer in trust policy',
    distractors: [
      'Set MaxSessionDuration to 12 hours in the role trust policy',
      'Attach an S3 Bucket ACL granting customer metadata read',
      'Hardcode the vendor’s root password inside the trust JSON',
    ],
    rationale: 'Requiring a vendor-assigned, customer-unique `sts:ExternalId` inside the role’s Trust Policy condition prevents another tenant from guessing a victim’s Role ARN and tricking the SaaS vendor into assuming it.',
    wrongReasons: [
      'Extending `MaxSessionDuration` to 12 hours lengthens temporary credential lifetimes and does nothing to prevent a third-party Confused Deputy assumption.',
      'S3 Bucket ACLs control legacy object access on Amazon S3 and have zero effect on cross-account `sts:AssumeRole` trust evaluations.',
      'IAM trust policies specify trusted AWS principals and conditions in JSON and never contain root account passwords.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'dva-p2-security-auth-crypto', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'An enterprise batch job assumes an IAM role with `MaxSessionDuration` configured to 12 hours, and then that assumed role chains a second `sts:AssumeRole` call into a downstream analytics account. What is the maximum allowed session duration of the chained role session?',
    answer: '1 hour (3,600 seconds) hard cap on role chaining',
    distractors: [
      '12 hours matching the parent role MaxSessionDuration',
      '36 hours matching GetFederationToken maximum limit',
      '15 minutes minimum fixed for all cross-account calls',
    ],
    rationale: 'Whenever you perform role chaining (using credentials from one assumed role to call `AssumeRole` for another role), AWS strictly caps the resulting session duration at 1 hour (3,600 seconds), regardless of `MaxSessionDuration`.',
    wrongReasons: [
      'The 12-hour `MaxSessionDuration` applies only to direct role assumptions by an IAM user or federated identity, not to chained role-to-role assumptions.',
      'Thirty-six hours is the upper bound for `sts:GetSessionToken` or `sts:GetFederationToken` calls from an IAM user, never for chained `AssumeRole` sessions.',
      'Fifteen minutes (900 seconds) is the minimum configurable duration for `AssumeRole`, whereas chained role sessions allow up to 60 minutes (3,600 seconds).',
    ],
    mathCheck: () => {
      if (3600 / 60 !== 60 || 900 / 60 !== 15) throw new Error('STS role chaining duration check failed');
    },
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'dva-p2-security-auth-crypto', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'A single Lambda function calls `sts:AssumeRole` on a shared `DataReaderRole` that permits read access to 50 S3 prefixes, yet for one untrusted batch job the developer wants to scope down that specific temporary session to only `s3://lake/tenant-9/*` without creating a new IAM role. Which `AssumeRole` parameter achieves this?',
    answer: 'Pass an inline Policy (session policy) in AssumeRole',
    distractors: [
      'Pass a new TrustPolicy in AssumeRole to overwrite the role',
      'Disable STS signature validation on the S3 client call',
      'Set session DurationSeconds to 60 to restrict bucket prefixes',
    ],
    rationale: 'Passing an inline `Policy` (or `PolicyArns`) parameter to `sts:AssumeRole` creates a Session Policy whose effective permissions are strictly the intersection of the role’s identity policies and the session policy.',
    wrongReasons: [
      '`sts:AssumeRole` cannot rewrite or overwrite the underlying IAM role’s permanent trust policy during a token request.',
      'AWS APIs reject unsigned private S3 requests, and disabling signing never narrows an IAM role’s authorized bucket prefixes.',
      '`DurationSeconds` must be at least 900 seconds (15 minutes) and controls credential lifetime rather than narrowing S3 prefix permissions.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'dva-p2-security-auth-crypto', difficulty: 'easy', cognitiveProcess: 'remember',
    prompt: 'A mobile application authenticates end users through Google Sign-In (an OpenID Connect provider) and exchanges the OIDC ID token directly with AWS STS for short-lived AWS credentials. Which STS API action performs this exchange?',
    answer: 'sts:AssumeRoleWithWebIdentity',
    distractors: [
      'sts:AssumeRoleWithSAML',
      'sts:GetCallerIdentity',
      'sts:DecodeAuthorizationMessage',
    ],
    rationale: '`sts:AssumeRoleWithWebIdentity` validates a web identity / OIDC JWT (such as Google, Login with Amazon, or EKS Pod OIDC tokens) and returns temporary AWS credentials for a trusted IAM role.',
    wrongReasons: [
      '`sts:AssumeRoleWithSAML` exchanges enterprise SAML 2.0 XML assertions from corporate IdPs like Active Directory Federation Services rather than OIDC web identity tokens.',
      '`sts:GetCallerIdentity` merely returns the caller’s current AWS Account ID, UserId, and ARN for diagnostics without issuing new credentials.',
      '`sts:DecodeAuthorizationMessage` decrypts encoded IAM authorization failure messages returned by services like EC2 rather than federating web logins.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'dva-p2-security-auth-crypto', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'A corporate identity provider using SAML 2.0 authenticates employees on-premises and posts a signed SAML assertion to let developers access AWS CLI sessions. Which STS API exchanges that SAML 2.0 assertion for temporary AWS credentials?',
    answer: 'sts:AssumeRoleWithSAML',
    distractors: [
      'sts:AssumeRoleWithWebIdentity',
      'sts:GetSessionToken',
      'sts:TagSession',
    ],
    rationale: '`sts:AssumeRoleWithSAML` validates a base64-encoded SAML 2.0 assertion against a configured IAM SAML Identity Provider and mints temporary STS credentials for the mapped IAM role.',
    wrongReasons: [
      '`sts:AssumeRoleWithWebIdentity` validates OAuth 2.0 / OIDC JWT tokens from web identity providers rather than XML SAML 2.0 assertions.',
      '`sts:GetSessionToken` issues MFA-authenticated temporary credentials for an existing IAM user rather than federating external SAML 2.0 assertions.',
      '`sts:TagSession` is an IAM permission allowing session tags to be attached during an AssumeRole call rather than a standalone SAML exchange API.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'dva-p2-security-auth-crypto', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A Python microservice running in `ap-southeast-1` experiences 450 ms round-trip latency on every `sts:AssumeRole` call because the SDK hits the legacy global STS endpoint (`sts.amazonaws.com` in `us-east-1`). How can developers cut STS latency and improve regional resiliency?',
    answer: 'Configure the SDK to use the regional STS endpoint',
    distractors: [
      'Switch from HTTPS to unencrypted HTTP for regional STS',
      'Increase Lambda memory to 10,240 MB to bypass the endpoint',
      'Disable SigV4 signing headers on sts:AssumeRole calls',
    ],
    rationale: 'Pointing the AWS SDK (`AWS_STS_REGIONAL_ENDPOINTS=regional`) to the local regional endpoint (`sts.ap-southeast-1.amazonaws.com`) keeps STS traffic inside the same AWS Region, reducing latency and eliminating cross-region dependency on `us-east-1`.',
    wrongReasons: [
      'AWS STS strictly mandates HTTPS TLS encryption on both global and regional endpoints and immediately rejects any unencrypted HTTP connection attempts.',
      'Allocating more RAM to Lambda increases local vCPU power and cannot shorten physical network propagation distance from Singapore to Virginia.',
      'Every `sts:AssumeRole` API request must be cryptographically signed with AWS Signature Version 4; unsigned calls fail immediately.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'dva-p2-security-auth-crypto', difficulty: 'easy', cognitiveProcess: 'understand',
    prompt: 'A developer writes a custom HTTP client (without an AWS SDK) to invoke an IAM-protected Amazon API Gateway endpoint. Which cryptographic signing protocol must the client implement to populate the `Authorization` header with a derived signing key and HMAC-SHA256 signature?',
    answer: 'AWS Signature Version 4 (SigV4)',
    distractors: [
      'HTTP Basic Auth with plaintext base64 keys',
      'MD5 query checksum using raw SecretAccessKey',
      'Symmetric AES-256-CBC body encryption signature header',
    ],
    rationale: 'AWS Signature Version 4 (SigV4) canonicalizes the HTTP method, URI, query string, headers, and SHA-256 payload hash, then signs the string-to-sign with a date/region/service-scoped HMAC-SHA256 derived key without ever transmitting the secret key.',
    wrongReasons: [
      'HTTP Basic Auth transmits raw base64 credentials directly over the wire and is never accepted by AWS IAM-authenticated API endpoints.',
      'Transmitting or hashing raw secret keys with MD5 is deprecated and incompatible with AWS API authentication.',
      'Symmetric AES-256-CBC encrypts HTTP payload bodies for confidentiality rather than computing a derived HMAC-SHA256 SigV4 authentication signature in the Authorization header.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'dva-p2-security-auth-crypto', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'A custom IoT device signing AWS API requests with SigV4 suddenly starts failing with `SignatureDoesNotMatch` / `RequestTimeTooSkewed` errors after losing NTP sync overnight. Why did the AWS endpoint reject the otherwise valid key?',
    answer: 'SigV4 timestamps must stay within 5-15 minutes of AWS time',
    distractors: [
      'SigV4 keys expire permanently whenever NTP stops once',
      'SigV4 requires clients to pass their local timezone offset',
      'AWS rotates the device’s permanent IAM secret key nightly',
    ],
    rationale: 'To defend against replay attacks, SigV4 includes an `X-Amz-Date` UTC timestamp; AWS services reject requests whose clock drifts outside the permitted skew window (typically 5 to 15 minutes), which is resolved by restoring NTP clock sync.',
    wrongReasons: [
      'An NTP outage does not permanently revoke or destroy IAM keys; restoring accurate UTC time immediately allows valid SigV4 requests to succeed again.',
      'AWS Signature Version 4 always mandates UTC timestamps formatted as `YYYYMMDDTHHMMSSZ` rather than accepting arbitrary client local timezone offset headers.',
      'AWS never silently rotates an IAM user’s static secret access key overnight without explicit administrator or automation action.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'dva-p2-security-auth-crypto', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A CLI tool runs on a developer’s workstation where exported shell credentials, `~/.aws/credentials`, and an ECS container credential provider could all exist. In the standard AWS SDK Default Credential Provider Chain, which source takes highest precedence?',
    answer: 'Environment variables (AWS_ACCESS_KEY_ID / SECRET)',
    distractors: [
      'EC2 Instance Metadata Service (IMDSv2) role',
      'Shared credentials file ~/.aws/credentials default profile',
      'AWS Config file ~/.aws/config region setting',
    ],
    rationale: 'The AWS SDK default credential provider chain checks explicit environment variables first, ahead of shared credentials/config files, web identity token files, ECS container endpoints, and finally EC2 IMDS.',
    wrongReasons: [
      'EC2 Instance Metadata (IMDSv2) sits near the very bottom of the SDK default credential chain and is overridden whenever environment variables or local profile files exist.',
      'The shared `~/.aws/credentials` file is evaluated after environment variables, so stale shell environment variables frequently override local CLI profiles unexpectedly.',
      '`~/.aws/config` holds profile settings and regions (evaluated alongside shared credentials) and never outranks explicit shell environment variables.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'dva-p2-security-auth-crypto', difficulty: 'easy', cognitiveProcess: 'remember',
    prompt: 'A developer debugging a multi-profile CI/CD pipeline runs an AWS CLI command and wants to immediately verify which exact IAM role ARN and AWS account ID the current credentials resolve to—without needing any IAM permissions at all. Which command works universally?',
    answer: 'aws sts get-caller-identity',
    distractors: [
      'aws iam list-account-aliases',
      'aws organizations describe-organization',
      'aws sts assume-role --role-arn root',
    ],
    rationale: '`sts:GetCallerIdentity` requires zero IAM permissions (it cannot even be denied by an IAM policy) and immediately returns the active `Account`, `Arn`, and `UserId` of the calling principal.',
    wrongReasons: [
      '`iam:ListAccountAliases` requires explicit IAM read permissions and only returns friendly account alias strings rather than the active calling role ARN.',
      'Calling `organizations:DescribeOrganization` requires explicit AWS Organizations API permissions and fails inside standalone AWS accounts or least-privilege developer IAM roles.',
      'You cannot assume a fake `--role-arn root`, and calling `sts:AssumeRole` requires explicit STS permissions plus a valid trust relationship.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'dva-p2-security-auth-crypto', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'A developer generates an Amazon S3 Presigned URL valid for 24 hours from a Lambda function using the function’s temporary STS execution role credentials (which expire in 3 hours). What happens when a user clicks that URL at hour 5?',
    answer: 'Access fails because the STS role token expired at hour 3',
    distractors: [
      'Access succeeds past hour 5 because S3 caches signatures',
      'S3 automatically renews the Lambda execution role token',
      'Access succeeds indefinitely until the object is deleted',
    ],
    rationale: 'An S3 Presigned URL inherits the exact credential lifetime of the signer; even if you specify a 24-hour URL expiration, URLs signed with temporary STS credentials stop working as soon as the underlying STS session token expires.',
    wrongReasons: [
      'S3 validates the embedded SigV4 query signature and STS `X-Amz-Security-Token` live on every request rather than caching past expired temporary tokens.',
      'Amazon S3 never silently renews or extends a Lambda execution role’s expired STS session token on behalf of an anonymous downloader.',
      'Even IAM-user-signed SigV4 presigned URLs cap strictly at 7 days (604,800 seconds) and never grant indefinite access.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'dva-p2-security-auth-crypto', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A security team wants every CI/CD job running in GitHub Actions to deploy to AWS using temporary IAM role credentials without storing ANY long-lived IAM user access keys inside GitHub Secrets. Which federated authentication pattern eliminates static keys?',
    answer: 'IAM OIDC Identity Provider with sts:AssumeRoleWithWebIdentity',
    distractors: [
      'Create an IAM user with monthly manual CSV key downloads',
      'Disable IAM authentication on CloudFormation endpoints',
      'Use an S3 bucket policy storing plaintext secret keys',
    ],
    rationale: 'Registering GitHub’s OIDC issuer as an IAM OIDC Identity Provider lets GitHub Actions exchange short-lived signed OIDC JWTs via `sts:AssumeRoleWithWebIdentity` restricted to specific repository and branch `sub` claims.',
    wrongReasons: [
      'Downloading monthly IAM user CSV keys still stores long-lived static credentials inside GitHub Secrets and increases breach blast radius.',
      'AWS CloudFormation control-plane APIs always enforce authenticated SigV4 IAM signing on every deployment request and cannot have authentication disabled.',
      'Storing plaintext secret access keys inside an S3 bucket exposes credentials and still requires initial credentials to read the bucket.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'dva-p2-security-auth-crypto', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'A developer receives a cryptic Base64-encoded authorization error blob from an EC2 API failure while running under a restricted role. Which STS API converts that encoded message into a human-readable JSON breakdown of the exact failing policy?',
    answer: 'sts:DecodeAuthorizationMessage',
    distractors: [
      'sts:GetAccessKeyInfo',
      'sts:AssumeRoleWithWebIdentity',
      'kms:Decrypt',
    ],
    rationale: 'Calling `aws sts decode-authorization-message --encoded-message <blob>` (requires `sts:DecodeAuthorizationMessage` permission) translates encoded AWS authorization error strings into detailed JSON showing principal, action, resource, and explicit/implicit deny causes.',
    wrongReasons: [
      '`sts:GetAccessKeyInfo` returns the AWS Account ID owning a given access key ID rather than decoding an authorization failure payload.',
      '`sts:AssumeRoleWithWebIdentity` exchanges an external OIDC web identity JWT for temporary AWS credentials rather than decoding IAM error payloads.',
      '`kms:Decrypt` decrypts customer-managed or AWS-managed KMS data ciphertexts and cannot decode STS-encoded EC2 authorization failure blobs.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'dva-p2-security-auth-crypto', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A security audit flags an active compromised IAM role session whose temporary STS credentials still have 40 minutes remaining before expiration. How can administrators immediately invalidate ALL existing sessions issued for that IAM role?',
    answer: 'Attach an inline Deny policy with DateLessThan aws:TokenIssueTime',
    distractors: [
      'Wait for CloudTrail to flush logs every 5 minutes',
      'Rotate the AWS root account email address immediately',
      'Delete the CloudWatch Log Group associated with the role',
    ],
    rationale: 'Because STS tokens are stateless until expiry, attaching an inline `Deny` policy (`AWSRevokeOlderSessions`) with a `DateLessThan` condition on `aws:TokenIssueTime` immediately blocks every session issued before that timestamp.',
    wrongReasons: [
      'Waiting for CloudTrail log delivery records the attacker’s actions after the fact without revoking the still-valid 40-minute STS session token.',
      'Changing the root account email address has zero effect on already-minted temporary STS credentials for an IAM role.',
      'Deleting a CloudWatch Log Group destroys forensic audit evidence and does not invalidate active IAM role credentials.',
    ],
  },

  // ==================== DOMAIN 2: TOPIC 2.3 — Amazon Cognito, JWT, OAuth2 & OIDC (15 items) ====================
  {
    unit: 2, topicId: '2.3', practiceId: 'dva-p2-security-auth-crypto', difficulty: 'easy', cognitiveProcess: 'understand',
    prompt: 'A startup builds a consumer fitness mobile app needing user registration, email/SMS MFA, password reset flows, hosted login UI, and OIDC JWT issuance for calling an API Gateway backend. Which Amazon Cognito component provides this user directory?',
    answer: 'Amazon Cognito User Pool',
    distractors: [
      'Amazon Cognito Identity Pool (Federated User Identities)',
      'AWS IAM Identity Center workforce SSO directory',
      'AWS Secrets Manager customer password vault',
    ],
    rationale: 'An Amazon Cognito User Pool is a managed user directory supporting millions of sign-ups, sign-ins, MFA, social/SAML federation, Hosted UI, and OAuth 2.0 / OIDC JWT token issuance.',
    wrongReasons: [
      'A Cognito Identity Pool does not store user passwords or handle sign-up flows; instead, it exchanges external or User Pool tokens for temporary AWS STS IAM credentials.',
      'AWS IAM Identity Center manages internal workforce SSO access to AWS accounts and enterprise SaaS apps rather than consumer app sign-ups.',
      'AWS Secrets Manager stores and rotates backend infrastructure credentials such as database passwords rather than acting as a consumer identity provider.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'dva-p2-security-auth-crypto', difficulty: 'easy', cognitiveProcess: 'understand',
    prompt: 'After signing in through a Cognito User Pool (or Apple/Google login), a mobile app needs temporary, least-privilege AWS credentials to upload user photos directly into a private S3 bucket prefix `s3://photos/${cognito-identity.amazonaws.com:sub}/*`. Which Cognito component exchanges the login token for AWS STS credentials?',
    answer: 'Amazon Cognito Identity Pool',
    distractors: [
      'Amazon Cognito User Pool Hosted Identity UI',
      'Amazon Cognito Lambda Pre-Token Generation trigger',
      'Amazon API Gateway Usage Plan key',
    ],
    rationale: 'An Amazon Cognito Identity Pool exchanges authenticated tokens (from Cognito User Pools, Google, Facebook, Apple, or SAML) or guest identities for temporary AWS STS IAM role credentials scoped to AWS services like S3 or DynamoDB.',
    wrongReasons: [
      'A Cognito User Pool Hosted UI authenticates users and returns OIDC/OAuth 2.0 JWTs, which cannot directly sign Amazon S3 SigV4 API requests without an Identity Pool.',
      'The Pre-Token Generation trigger customizes claims inside User Pool JWTs rather than issuing temporary AWS STS IAM role credentials.',
      'API Gateway Usage Plan keys throttle HTTP gateway clients and never issue AWS IAM temporary credentials for direct S3 uploads.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'dva-p2-security-auth-crypto', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'After a successful OAuth 2.0 / OIDC sign-in to a Cognito User Pool, the app receives three tokens: ID Token, Access Token, and Refresh Token. Which token carries user profile identity claims (`email`, `given_name`, `cognito:groups`), and which token authorizes scoped API access (`scope`)?',
    answer: 'ID Token holds profile claims; Access Token authorizes API scopes',
    distractors: [
      'Refresh Token holds profile claims; ID Token authorizes S3 SigV4',
      'Access Token holds passwords; Refresh Token holds IAM JSON',
      'ID Token lasts 10 years; Access Token contains plaintext secrets',
    ],
    rationale: 'In OIDC/OAuth 2.0 with Cognito, the ID Token contains user identity attributes (`email`, `sub`, `cognito:groups`), the Access Token contains OAuth scopes (`aws.cognito.signin.user.admin` or custom resource-server scopes) to authorize API calls, and the Refresh Token obtains fresh ID/Access tokens.',
    wrongReasons: [
      'Refresh Tokens are opaque long-lived renewal tokens rather than profile claim JWTs, and ID Tokens cannot directly sign S3 SigV4 calls without an Identity Pool.',
      'Cognito JWTs never embed user passwords or raw IAM policy JSON documents inside Access or Refresh tokens.',
      'ID Tokens default to short 60-minute validity (not 10 years), and Access Tokens are base64url-encoded signed claims rather than encrypted plaintext secret vaults.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'dva-p2-security-auth-crypto', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A custom Express.js microservice receives a Cognito JWT in the `Authorization: Bearer <token>` header and must verify its authenticity locally without calling Cognito on every request. What cryptographic verification steps must the service execute?',
    answer: 'Verify RS256 signature via User Pool JWKS, iss, aud/client_id, and exp',
    distractors: [
      'Base64-decode the middle payload segment and trust email directly',
      'Verify an HS256 HMAC using the user’s plaintext password',
      'Forward the token over plain HTTP to the S3 bucket website',
    ],
    rationale: 'Local JWT verification fetches and caches the User Pool’s public JSON Web Key Set (`/.well-known/jwks.json`), verifies the RS256 signature using the matching `kid`, and asserts `iss`, `aud` (or `client_id`), `token_use`, and non-expired `exp`.',
    wrongReasons: [
      'Base64url decoding the JWT payload without cryptographic signature verification allows any attacker to forge arbitrary `sub`, `email`, and `cognito:groups` claims trivially.',
      'Cognito signs JWTs asymmetrically with RSA (`RS256`) key pairs published in JWKS rather than symmetric HMACs keyed by user passwords.',
      'Forwarding bearer tokens over unencrypted HTTP exposes credentials to interception and S3 static websites do not validate Cognito JWT signatures.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'dva-p2-security-auth-crypto', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A single-page web application (SPA) running entirely in the browser uses Cognito Hosted UI with OAuth 2.0 and cannot safely store a client secret. Which OAuth 2.0 grant flow provides maximum protection against authorization code interception?',
    answer: 'Authorization Code Grant with PKCE (code_verifier and code_challenge)',
    distractors: [
      'Legacy Implicit Grant returning authorization tokens in URL hash',
      'Client Credentials Grant embedding code secret inside bundle.js',
      'Resource Owner Password Grant storing credentials in cookies',
    ],
    rationale: 'OAuth 2.0 Authorization Code Grant with Proof Key for Code Exchange (PKCE) generates a per-login random `code_verifier` and SHA-256 `code_challenge`, preventing intercepted authorization codes from being exchanged without a client secret.',
    wrongReasons: [
      'The legacy Implicit Grant exposes raw access tokens in browser URL fragments, history, and referrer logs and is deprecated by modern OAuth 2.0 security best practices.',
      'Client Credentials Grant is strictly for confidential server-to-server machine clients; embedding a client secret inside browser `bundle.js` exposes it to every visitor.',
      'Sending raw user passwords directly in cookies bypasses Hosted UI MFA/federation and violates modern OAuth 2.0 SPA security recommendations.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'dva-p2-security-auth-crypto', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A SaaS app wants to enrich every Cognito ID Token with a dynamic `tenant_tier` claim fetched from DynamoDB immediately before the JWT is signed and returned to the user. Which Cognito User Pool Lambda Trigger runs at that exact step?',
    answer: 'Pre Token Generation Lambda trigger',
    distractors: [
      'Pre Sign-up token validation trigger',
      'Post Confirmation Lambda trigger',
      'Custom Message Lambda trigger',
    ],
    rationale: 'The Cognito Pre Token Generation Lambda trigger fires just prior to JWT issuance, allowing developers to add, modify, or suppress custom claims and group overrides inside the generated token.',
    wrongReasons: [
      'The Pre Sign-up trigger validates or auto-confirms new user registrations before account creation and does not execute on subsequent sign-in token minting.',
      'The Post Confirmation trigger runs once after a new user confirms their account (e.g., to send a welcome email or seed a database row) rather than injecting claims into every login JWT.',
      'The Custom Message trigger customizes verification email or SMS text templates rather than editing signed JWT claims.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'dva-p2-security-auth-crypto', difficulty: 'hard', cognitiveProcess: 'apply',
    prompt: 'A retail company has 800,000 existing customers in an on-premises PostgreSQL database with bcrypt-hashed passwords and wants to onboard them silently into an Amazon Cognito User Pool as they log in without forcing everyone to reset passwords on day one. Which trigger supports seamless lazy onboarding?',
    answer: 'User Migration Lambda trigger validating legacy credentials on login',
    distractors: [
      'Verify Auth Challenge Response trigger for CAPTCHA scoring',
      'Post Authentication trigger firing after Cognito verifies user password',
      'CloudFormation Custom Resource dumping plaintext passwords',
    ],
    rationale: 'When a user not yet in Cognito signs in, the User Migration Lambda trigger validates the password against legacy PostgreSQL, returns the user’s attributes, and transparently creates their confirmed Cognito account on the fly.',
    wrongReasons: [
      'The Verify Auth Challenge Response trigger handles custom passwordless or CAPTCHA challenge loops rather than migrating missing users from a legacy database.',
      'The Post Authentication trigger fires only after a user already exists and successfully authenticates inside Cognito, so missing legacy users fail before it runs.',
      'Legacy databases store one-way salted bcrypt hashes rather than plaintext passwords, so bulk CSV import cannot migrate passwords without forcing user resets.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'dva-p2-security-auth-crypto', difficulty: 'easy', cognitiveProcess: 'remember',
    prompt: 'An e-commerce app allows anonymous guest shoppers to browse personalized recommendations stored in S3 and DynamoDB before creating an account, then seamlessly upgrades them once they sign up. Which Cognito Identity Pool feature enables temporary AWS access for anonymous users?',
    answer: 'Unauthenticated Identities mapped to a restricted Guest IAM role',
    distractors: [
      'User Pool anonymous guest group with full write access',
      'Hardcoded IAM access keys bundled inside the iOS IPA file',
      'Cognito OAuth Client Credentials grant issued to browsers',
    ],
    rationale: 'Cognito Identity Pools support Unauthenticated Identities, issuing temporary STS credentials for a tightly scoped Guest IAM Role that grants only minimal public/anonymous actions prior to login.',
    wrongReasons: [
      'Cognito User Pools require authenticated user accounts and do not provide unauthenticated guest IAM STS sessions.',
      'Hardcoding static IAM keys inside mobile binaries allows attackers to decompile the IPA and abuse the keys across the entire account.',
      'The OAuth 2.0 Client Credentials flow requires a confidential client secret for backend machine-to-machine communication, not public anonymous browsers.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'dva-p2-security-auth-crypto', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'A backend service-to-service microservice (no human user present) needs an OAuth 2.0 Access Token from Amazon Cognito to call a protected internal API with the custom scope `inventory/write`. Which OAuth 2.0 flow should the service use?',
    answer: 'Client Credentials Grant using confidential app client secret',
    distractors: [
      'Authorization Code Grant with browser login redirect',
      'Implicit Grant returning an OIDC ID Token',
      'SMS MFA Challenge flow with OTP verification',
    ],
    rationale: 'The OAuth 2.0 Client Credentials Grant authenticates a confidential backend application using its `client_id` and `client_secret` directly at the Cognito `/oauth2/token` endpoint to obtain a scoped Access Token without human login.',
    wrongReasons: [
      'Authorization Code Grant requires interactive browser redirection and human user sign-in, which does not exist in headless server-to-server jobs.',
      'Implicit Grant is a deprecated browser-based user flow that cannot authenticate backend daemons with custom client-credential scopes.',
      'SMS MFA OTP flows verify interactive human identities rather than authorizing automated microservice-to-microservice API calls.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'dva-p2-security-auth-crypto', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'An API Gateway REST API uses a Cognito User Pool Authorizer. A user signs in, is added to the `Admins` Cognito group, and invokes an admin endpoint that only requires the `inventory/read` custom OAuth scope. Why does passing the ID Token fail with HTTP 401 when OAuth Scopes are configured on the API Gateway method?',
    answer: 'Scoped API routes validate the Cognito Access Token instead',
    distractors: [
      'Cognito ID token validity expires after 5 seconds by default',
      'API Gateway REST APIs reject all Cognito User Pool tokens',
      'Cognito User Pools emit SAML XML assertions instead of JWTs',
    ],
    rationale: 'When OAuth Scopes are defined on an API Gateway method’s Cognito Authorizer, API Gateway explicitly validates the `scope` claim present in the Cognito Access Token—sending an ID Token (which omits `scope`) causes HTTP 401.',
    wrongReasons: [
      'Cognito ID Tokens default to a 60-minute lifetime (configurable from 5 minutes to 24 hours), not 5 seconds.',
      'API Gateway REST APIs natively include a first-class Cognito User Pool Authorizer supporting both ID Tokens (no scopes configured) and Access Tokens (scopes configured).',
      'Cognito User Pools issue standard JSON Web Tokens (JWTs) compliant with OIDC and OAuth 2.0 rather than XML SAML tokens.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'dva-p2-security-auth-crypto', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A Cognito User Pool serves both Standard users and Premium users. The team wants Premium users to automatically receive a different IAM Role with higher S3 throughput permissions when obtaining temporary AWS credentials from the Cognito Identity Pool. How should they configure role assignment?',
    answer: 'Assign IAM roles to Cognito User Pool Groups with token rule',
    distractors: [
      'Require Premium users to share a Cognito Pool IAM password',
      'Create two completely separate AWS Regions for user tiers',
      'Encode IAM policy JSON inside the user’s display name',
    ],
    rationale: 'Cognito Identity Pools support Role-Based Access Control (`Choose role from token` or rule-based mapping), automatically assuming the IAM Role linked to the user’s `cognito:preferred_role` / Cognito User Pool Group claim.',
    wrongReasons: [
      'Sharing a single static IAM user password across all Premium customers eliminates individual auditability and violates least-privilege identity federation.',
      'Deploying separate AWS Regions merely to distinguish Standard and Premium user permissions adds immense multi-region cost and operational complexity.',
      'IAM never parses or grants AWS permissions from arbitrary text stored inside a user profile display name.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'dva-p2-security-auth-crypto', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'A developer revokes a compromised user’s Cognito Refresh Token using `AdminUserGlobalSignOut` and `RevokeToken`. Why can the attacker still invoke an API Gateway endpoint for up to 59 minutes if the API validates only the JWT signature?',
    answer: 'Access and ID JWTs remain valid locally until exp expires',
    distractors: [
      'RevokeToken deletes the user’s email address attribute',
      'API Gateway caches Refresh Tokens permanently for 30 days',
      'Cognito leaves Refresh Tokens valid after sign-out calls',
    ],
    rationale: 'Because signed JWT Access and ID tokens are stateless, revoking a Refresh Token prevents minting *new* tokens while existing JWTs stay valid until their `exp` timestamp—so security-sensitive apps set short Access Token TTLs (e.g., 5–15 minutes) or check revocation lists.',
    wrongReasons: [
      '`RevokeToken` invalidates the specified Refresh Token (and any access tokens generated from it when checked against Cognito) without modifying user profile attributes like email.',
      'API Gateway validates incoming Access or ID JWTs rather than receiving or caching long-lived OAuth Refresh Tokens.',
      'Cognito explicitly supports Refresh Token revocation via `RevokeToken` and `AdminUserGlobalSignOut`; only already-issued stateless JWTs survive until expiry.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'dva-p2-security-auth-crypto', difficulty: 'easy', cognitiveProcess: 'remember',
    prompt: 'A healthcare app built on Cognito User Pools wants automatic detection of compromised passwords, unusual sign-in velocity, and adaptive step-up MFA challenges when a login arrives from an unfamiliar device or impossible-travel IP. Which Cognito feature provides this?',
    answer: 'Cognito Threat Protection (Advanced Security)',
    distractors: [
      'Cognito Identity Pool Guest Unauthenticated Role',
      'Amazon Route 53 Geolocation DNS routing policy',
      'AWS Certificate Manager automated TLS renewal',
    ],
    rationale: 'Amazon Cognito Threat Protection (formerly Advanced Security Features) scores each sign-in risk using device fingerprints, IP reputation, and compromised-credential feeds to block attacks or trigger adaptive MFA step-up challenges.',
    wrongReasons: [
      'Unauthenticated Guest roles grant anonymous temporary STS credentials rather than scoring login risk or triggering adaptive MFA challenges.',
      'Route 53 Geolocation routing directs DNS queries to regional endpoints based on country and cannot inspect login velocity or compromised passwords.',
      'AWS Certificate Manager provisions and renews public/private SSL/TLS certificates for load balancers and CloudFront rather than protecting user sign-ins.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'dva-p2-security-auth-crypto', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'A developer sets a Cognito User Pool Access Token validity to 15 minutes and Refresh Token validity to 30 days. Over a 24-hour continuous desktop session, how many times will the client need to call Cognito’s token refresh flow to keep the session alive continuously?',
    answer: '95 refresh exchanges after the initial login token',
    distractors: [
      '1 refresh exchange because a Refresh Token lasts 30 days',
      '24 refresh exchanges because tokens always expire hourly',
      '0 refresh exchanges because OIDC tokens auto-extend in RAM',
    ],
    rationale: 'A 24-hour window contains `24 * 60 = 1,440` minutes; at 15 minutes per Access Token, the session spans `1440 / 15 = 96` token intervals—1 initial login token plus 95 refresh exchanges using the 30-day Refresh Token.',
    wrongReasons: [
      'The 30-day Refresh Token determines how long the client *can* request fresh Access Tokens, not how long a single 15-minute Access Token stays valid.',
      'Access Token validity is configurable between 5 minutes and 24 hours; here it is explicitly set to 15 minutes rather than 1 hour.',
      'JWT `exp` timestamps are cryptographically signed and immutable in memory, so clients must explicitly exchange the Refresh Token for a newly signed Access Token.',
    ],
    mathCheck: () => {
      if ((24 * 60) / 15 - 1 !== 95) throw new Error('Cognito refresh count math failed');
    },
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'dva-p2-security-auth-crypto', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A company using Cognito User Pools wants to require a custom passwordless email magic-link authentication flow instead of standard username-and-password sign-in. Which triad of Cognito Lambda triggers implements custom authentication challenges?',
    answer: 'DefineAuthChallenge, CreateAuthChallenge, and VerifyAuthChallengeResponse',
    distractors: [
      'PreSignUp, PostConfirmation, and PreTokenGeneration Lambda hooks',
      'CustomMessage, UserMigration, and PostAuthentication Lambda hooks',
      'PreAuthentication, PostConfirmation, and TokenRevoke Lambda hooks',
    ],
    rationale: 'Cognito Custom Authentication Flows orchestrate state transitions across `DefineAuthChallenge` (decides next step/issue tokens), `CreateAuthChallenge` (generates and emails the secret code), and `VerifyAuthChallengeResponse` (checks user input).',
    wrongReasons: [
      'PreSignUp, PostConfirmation, and PreTokenGeneration govern account registration lifecycle and JWT claim customization rather than multi-step custom challenge state machines.',
      'CustomMessage and UserMigration customize template text and migrate legacy passwords rather than driving a custom challenge-response authentication loop.',
      'PreAuthentication merely accepts or denies a standard login attempt, and `TokenRevoke` is not a Cognito custom authentication trigger.',
    ],
  },

  // ==================== DOMAIN 2: TOPIC 2.4 — AWS KMS & Encryption (15 items) ====================
  {
    unit: 2, topicId: '2.4', practiceId: 'dva-p2-security-auth-crypto', difficulty: 'easy', cognitiveProcess: 'understand',
    prompt: 'A Java microservice attempts to encrypt a 65 KB customer JSON document directly via a single `kms:Encrypt` API call and receives a `ValidationException`. Why did `kms:Encrypt` fail, and what pattern must developers use for payloads larger than 4 KB?',
    answer: 'Direct KMS encrypt caps at 4 KB; use Envelope Encryption',
    distractors: [
      'Direct KMS encrypt caps at 16 KB; use base64 gzip first',
      'KMS only encrypts S3 buckets; move JSON into DynamoDB',
      'Switch from symmetric AES keys to RSA-1024 direct calls',
    ],
    rationale: 'AWS KMS `Encrypt` accepts at most 4 KB (4,096 bytes) directly; for larger payloads, applications use Envelope Encryption—calling `kms:GenerateDataKey` to obtain a plaintext + encrypted Data Encryption Key (DEK), encrypting the 65 KB payload locally with AES-256-GCM, wiping the plaintext DEK from memory, and storing the encrypted DEK alongside the ciphertext.',
    wrongReasons: [
      'The AWS KMS direct `Encrypt` limit is strictly 4 KB (not 16 KB), and compressing an arbitrary 65 KB document cannot reliably guarantee staying under 4 KB.',
      'KMS supports encrypting arbitrary application data anywhere via Envelope Encryption and does not restrict cryptographic operations strictly to Amazon S3.',
      'Asymmetric RSA keys actually have an even *smaller* direct plaintext limit (a few hundred bytes depending on key length and padding) than symmetric 4 KB KMS calls.',
    ],
    mathCheck: () => {
      if (65 > 4 !== true) throw new Error('KMS 4 KB direct encrypt check failed');
    },
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'dva-p2-security-auth-crypto', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'During Envelope Encryption, a developer calls `kms:GenerateDataKey` and receives both `Plaintext` and `CiphertextBlob`. After encrypting the local file with `Plaintext`, what must the code do with those two values?',
    answer: 'Erase Plaintext DEK from RAM and store CiphertextBlob with data',
    distractors: [
      'Store both Plaintext and CiphertextBlob together in S3 metadata',
      'Discard CiphertextBlob and email Plaintext to security ops',
      'Upload Plaintext to SSM Parameter Store as a plain String',
    ],
    rationale: 'Envelope Encryption keeps data safe by immediately zeroing/discarding the `Plaintext` Data Encryption Key from memory after local encryption and storing only the KMS-encrypted `CiphertextBlob` alongside the encrypted payload for later `kms:Decrypt`.',
    wrongReasons: [
      'Storing the unencrypted `Plaintext` DEK inside S3 object metadata defeats encryption completely because anyone reading the object can immediately decrypt it without KMS permissions.',
      'Discarding `CiphertextBlob` breaks automated KMS decryption workflows, and emailing plaintext cryptographic keys violates basic key-handling security.',
      'Storing the plaintext DEK as an unencrypted SSM `String` exposes the raw encryption key to any caller with basic parameter read access.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'dva-p2-security-auth-crypto', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'A high-throughput analytics application needs to pre-generate an encrypted symmetric Data Encryption Key inside an isolated staging step without ever exposing the plaintext key material to that staging Lambda’s memory. Which KMS API returns only the encrypted DEK?',
    answer: 'kms:GenerateDataKeyWithoutPlaintext',
    distractors: [
      'kms:GenerateDataKeyPairWithoutPlaintext',
      'kms:ReEncrypt',
      'kms:DescribeKey',
    ],
    rationale: '`kms:GenerateDataKeyWithoutPlaintext` generates a unique symmetric data key and returns exclusively its KMS-encrypted `CiphertextBlob`, ensuring the calling staging component never handles the plaintext key in memory.',
    wrongReasons: [
      '`kms:GenerateDataKeyPairWithoutPlaintext` generates an asymmetric public/private data key pair rather than a symmetric AES Data Encryption Key for envelope encryption.',
      '`kms:ReEncrypt` re-encrypts an existing ciphertext from a source KMS key to a destination KMS key inside KMS without minting a brand-new data key.',
      '`kms:DescribeKey` returns metadata about a KMS key (ARN, creation date, rotation status) rather than generating cryptographic data keys.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'dva-p2-security-auth-crypto', difficulty: 'easy', cognitiveProcess: 'understand',
    prompt: 'A financial application writes sensitive tax PDFs to Amazon S3 and requires a full CloudTrail audit log of every decryption, annual automatic key rotation, and granular per-role access control over the encryption key itself. Which S3 encryption mode satisfies these requirements?',
    answer: 'SSE-KMS with a Customer Managed Key (CMK)',
    distractors: [
      'SSE-S3 using Amazon S3 managed AES-256 keys',
      'SSE-C passing customer keys in plain HTTP headers',
      'Unencrypted S3 Standard with Bucket Versioning on',
    ],
    rationale: 'SSE-KMS with a Customer Managed Key provides explicit KMS key policies, IAM separation of duties, CloudTrail logging for every `GenerateDataKey` / `Decrypt` call, and configurable automatic key rotation.',
    wrongReasons: [
      'SSE-S3 encrypts objects automatically with AWS-managed AES-256 keys yet provides no customer-controlled KMS Key Policy, no separate KMS permission boundary, and no KMS CloudTrail key-usage audit trail.',
      'SSE-C requires HTTPS (rejecting plain HTTP) and shifts full key storage, rotation, and audit responsibility onto the customer rather than using KMS CloudTrail auditing.',
      'S3 Bucket Versioning preserves multiple historical object revisions for accidental-delete recovery rather than providing KMS-audited cryptographic key governance.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'dva-p2-security-auth-crypto', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A high-volume media bucket uses SSE-KMS and receives 12,000 `PutObject` and `GetObject` calls per second, hitting KMS API throttling limits and spiking KMS request charges. Which single S3 bucket setting reduces KMS API calls by up to 99% while keeping SSE-KMS protection?',
    answer: 'Enable S3 Bucket Keys on the bucket or object',
    distractors: [
      'Disable CloudTrail data events on the KMS key',
      'Switch bucket uploads to single-part PUT under 5 MB',
      'Convert the KMS symmetric key into an RSA-4096 key',
    ],
    rationale: 'S3 Bucket Keys derive short-lived bucket-level cryptographic keys inside S3 from the KMS key, cutting S3-to-KMS request traffic and KMS API billing by up to 99% while preserving SSE-KMS encryption and IAM controls.',
    wrongReasons: [
      'Disabling CloudTrail logging reduces audit visibility and never reduces the underlying volume of KMS `GenerateDataKey` and `Decrypt` calls issued by S3.',
      'Splitting uploads into smaller objects actually *increases* the total number of S3 PUT requests and worsens KMS throttling without S3 Bucket Keys.',
      'SSE-KMS strictly requires symmetric KMS keys and does not support asymmetric RSA-4096 keys for S3 server-side encryption.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'dva-p2-security-auth-crypto', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'An IAM administrator grants a developer IAM role `kms:Decrypt` on `"Resource": "*"` inside the role’s identity policy, yet the role still receives `AccessDeniedException` when decrypting with a newly created KMS Customer Managed Key in the same account. Why?',
    answer: 'KMS Key Policy lacks root-account delegation or role grant',
    distractors: [
      'KMS requires every caller role to hold AdministratorAccess',
      'KMS Key Policy is ignored for same-account IAM callers',
      'Symmetric KMS keys only support kms:Encrypt, not Decrypt',
    ],
    rationale: 'Unlike most AWS services, a KMS Customer Managed Key strictly requires its Key Policy to either delegate permission management to the account root (`arn:aws:iam::ACCOUNT:root`) or explicitly name the IAM principal—otherwise identity-based IAM policies alone cannot authorize access.',
    wrongReasons: [
      'Least-privilege IAM roles routinely call `kms:Decrypt` without holding `AdministratorAccess` once the KMS Key Policy delegates to IAM or lists the role.',
      'KMS Key Policies are mandatory primary access-control documents evaluated on every same-account and cross-account KMS request.',
      'Symmetric AWS KMS keys natively support both `kms:Encrypt` and `kms:Decrypt` operations alongside `kms:GenerateDataKey` whenever policies permit access.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'dva-p2-security-auth-crypto', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'An application uses AWS KMS Envelope Encryption to protect per-tenant records in DynamoDB and wants cryptographic proof during decryption that a ciphertext written for `tenantId=42` cannot be swapped into `tenantId=99` by a rogue database operator. Which KMS feature binds authenticated metadata to the ciphertext?',
    answer: 'Encryption Context key-value pairs passed on Encrypt and Decrypt',
    distractors: [
      'KMS Key Alias renamed after every tenant encryption write',
      'S3 Object Lock Compliance Mode retention header',
      'Random Base64 padding appended after ciphertext bytes',
    ],
    rationale: 'Passing an Encryption Context (such as `{ "tenantId": "42" }`) to `GenerateDataKey`/`Encrypt` cryptographically binds that Additional Authenticated Data (AAD) to the ciphertext so `kms:Decrypt` fails unless the exact same key-value context is supplied.',
    wrongReasons: [
      'A KMS Key Alias is a mutable friendly pointer to a Key ID and is never cryptographically bound to individual tenant ciphertexts.',
      'S3 Object Lock prevents object deletion or overwriting in Amazon S3 rather than authenticating per-tenant DynamoDB record ciphertexts.',
      'Appending unauthenticated Base64 padding outside the AEAD tag can be stripped or altered freely by an attacker without causing decryption to fail.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'dva-p2-security-auth-crypto', difficulty: 'easy', cognitiveProcess: 'remember',
    prompt: 'A regulatory mandate requires an application to encrypt customer files strictly inside client memory BEFORE bytes ever cross the network to Amazon S3, with AWS never seeing plaintext bytes or plaintext keys. Which encryption strategy satisfies this?',
    answer: 'Client-Side Encryption (e.g., AWS Encryption SDK / S3 CSE)',
    distractors: [
      'SSE-S3 server-side default bucket encryption',
      'SSE-KMS with S3 Bucket Keys enabled',
      'TLS 1.3 client transport encryption without at-rest encryption',
    ],
    rationale: 'Client-Side Encryption (via the AWS Encryption SDK or S3 Encryption Client) encrypts plaintext locally on the client before transmitting ciphertext to S3, guaranteeing AWS never touches plaintext payloads.',
    wrongReasons: [
      'With SSE-S3, plaintext arrives over TLS at the S3 service boundary and is encrypted server-side by Amazon S3 rather than client-side.',
      'With SSE-KMS, Amazon S3 receives the TLS-decrypted payload at the server boundary before encrypting it at rest with KMS-backed data keys.',
      'TLS 1.3 only encrypts network transit between client and S3 endpoint and does not perform client-side encryption prior to S3 ingestion.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'dva-p2-security-auth-crypto', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'An organization enables automatic annual key rotation on a symmetric KMS Customer Managed Key. What happens to older S3 objects and DynamoDB items that were encrypted two years ago under earlier cryptographic key material?',
    answer: 'KMS retains prior key material transparently for decryption',
    distractors: [
      'All older key material becomes permanently unreadable after 365 days',
      'Developers must manually re-encrypt every historical S3 object',
      'KMS creates a brand-new Key ARN breaking existing IAM policies',
    ],
    rationale: 'Automatic KMS key rotation keeps the exact same Key ID and Key ARN, uses new backing material for new encryptions, and retains all previous backing material indefinitely so historical ciphertexts decrypt seamlessly.',
    wrongReasons: [
      'Automatic key rotation never discards previous key versions, so older encrypted backups and database rows remain fully readable.',
      'Because KMS stores metadata identifying which backing key version encrypted each ciphertext, manual full-bucket re-encryption is unnecessary.',
      'Automatic rotation preserves the existing KMS Key ID and ARN so IAM policies, aliases, and application configs continue working uninterrupted.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'dva-p2-security-auth-crypto', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A developer uploads an object to an S3 bucket requiring Server-Side Encryption with Customer-Provided Keys (SSE-C). Which HTTP requirement and headers must every `PutObject` and `GetObject` request satisfy?',
    answer: 'HTTPS only plus x-amz-server-side-encryption-customer-key headers',
    distractors: [
      'Plain HTTP allowed plus x-amz-server-side-encryption: AES256',
      'HTTPS plus a KMS Key ARN in x-amz-aws-kms-key-id headers',
      'S3 stores the customer key permanently inside bucket ACLs',
    ],
    rationale: 'SSE-C strictly mandates HTTPS and requires the client to supply the encryption algorithm (`AES256`), base64-encoded 256-bit key, and MD5 digest headers on every upload and download because S3 never persists the customer’s key.',
    wrongReasons: [
      'Amazon S3 immediately rejects any SSE-C request sent over plain HTTP, and `AES256` without customer-key headers invokes SSE-S3 instead of SSE-C.',
      'Passing a KMS Key ARN inside the `x-amz-aws-kms-key-id` header configures S3 SSE-KMS encryption rather than Customer-Provided Keys (SSE-C).',
      'Amazon S3 deletes the customer-provided SSE-C key from memory immediately after processing each request and never stores it in bucket ACLs.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'dva-p2-security-auth-crypto', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'A multi-region active-active serverless app writes KMS-encrypted payloads in `us-east-1` and replicates them via DynamoDB Global Tables to `eu-west-1`, where local Lambda functions must decrypt them without cross-region network calls back to `us-east-1`. Which KMS feature enables local decryption across regions?',
    answer: 'AWS KMS Multi-Region Keys with identical key material',
    distractors: [
      'AWS KMS Imported Key Material with no multi-region link',
      'Standard regional KMS CMK queried over public internet',
      'AWS CloudHSM single-AZ backup archive snapshot',
    ],
    rationale: 'AWS KMS Multi-Region Keys (`mrk-*`) share identical Key IDs and cryptographic key material across linked primary and replica keys in different Regions, letting `eu-west-1` Lambdas decrypt `us-east-1` ciphertexts locally at low latency.',
    wrongReasons: [
      'Standard imported keys without Multi-Region linkage have different regional Key IDs, meaning a ciphertext generated in `us-east-1` cannot be passed directly to a different regional Key ID in `eu-west-1`.',
      'Calling a single regional KMS endpoint in `us-east-1` from `eu-west-1` adds cross-Atlantic latency and breaks regional fault isolation during a `us-east-1` outage.',
      'CloudHSM backup snapshots are for disaster recovery restoration rather than live low-latency cross-region DynamoDB Global Table decryption.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'dva-p2-security-auth-crypto', difficulty: 'easy', cognitiveProcess: 'remember',
    prompt: 'An engineer accidentally schedules an active KMS Customer Managed Key for deletion after misreading a tag. How long is the mandatory waiting period window (minimum and maximum) during which deletion can be cancelled before permanent cryptographic destruction?',
    answer: 'Minimum 7 days to maximum 30 days',
    distractors: [
      'Minimum 1 hour to maximum 24 hours',
      'Immediate zero-day deletion upon API call',
      'Minimum 90 days to maximum 365 days',
    ],
    rationale: 'AWS KMS enforces a mandatory pending-deletion waiting period of 7 to 30 days (default 30 days) during which the key is disabled and administrators can test for breakage and run `CancelKeyDeletion` before irreversible destruction.',
    wrongReasons: [
      'KMS does not permit waiting periods shorter than 7 days, protecting organizations from catastrophic accidental loss of encrypted backups overnight.',
      'Immediate zero-day deletion is disallowed for KMS keys specifically because deleting a key permanently renders all ciphertexts encrypted under it unrecoverable.',
      'The maximum configurable waiting window for AWS KMS pending key deletion is 30 days rather than extending from 90 to 365 days.',
    ],
    mathCheck: () => {
      if (7 < 30 !== true) throw new Error('KMS deletion waiting window check failed');
    },
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'dva-p2-security-auth-crypto', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A security policy states that an S3 bucket `pii-vault` must reject any `PutObject` request that does not explicitly specify `SSE-KMS` encryption headers (`aws:kms`). Which S3 Bucket Policy condition enforces this?',
    answer: 'Deny PutObject when s3:x-amz-server-side-encryption != aws:kms',
    distractors: [
      'Allow PutObject with Glacier storage and default encryption',
      'Deny GetObject when aws:RequestedRegion == us-east-1',
      'Allow PutObject when aws:SecureTransport == false',
    ],
    rationale: 'Using an explicit `Deny` on `s3:PutObject` with `StringNotEquals` (or `Null`) checking `s3:x-amz-server-side-encryption: "aws:kms"` blocks unencrypted or SSE-S3 uploads that fail to enforce SSE-KMS.',
    wrongReasons: [
      'Allowing Glacier storage class controls archival tiering rather than rejecting uploads missing `aws:kms` encryption headers.',
      'Denying `GetObject` in `us-east-1` blocks reads in a region instead of validating encryption headers on incoming `PutObject` writes.',
      'Allowing `aws:SecureTransport: false` permits insecure plain HTTP uploads and says nothing about server-side KMS encryption.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'dva-p2-security-auth-crypto', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'An application runs high-throughput envelope encryption inside AWS Lambda and wants to reuse a single KMS Data Encryption Key across up to 500 messages or 5 minutes before calling `kms:GenerateDataKey` again, cutting KMS latency and cost. Which official AWS library implements safe Data Key Caching?',
    answer: 'AWS Encryption SDK with LocalCryptoMaterialsCache',
    distractors: [
      'Amazon DAX in-memory DynamoDB read cache cluster',
      'AWS IAM Policy Simulator dry-run evaluation cache',
      'Amazon CloudFront Origin Access Control encryption',
    ],
    rationale: 'The AWS Encryption SDK provides built-in Data Key Caching (`CachingCryptoMaterialsManager` + `LocalCryptoMaterialsCache`) with configurable max age, max messages, and max encrypted bytes per cached DEK.',
    wrongReasons: [
      'Amazon DAX caches DynamoDB GetItem and Query results rather than managing cryptographic DEK caching limits inside client applications.',
      'IAM Policy Simulator tests IAM authorization policies offline and does not perform client-side envelope encryption or DEK caching.',
      'CloudFront Origin Access Control authenticates edge-to-S3 origin requests rather than caching KMS data encryption keys inside Lambda.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'dva-p2-security-auth-crypto', difficulty: 'hard', cognitiveProcess: 'apply',
    prompt: 'A Lambda function encrypts sensitive database environment variables at rest using a Customer Managed Key and passes `EncryptionHelpers` at runtime. Why must the Lambda execution role hold `kms:Decrypt` permission when using a Customer Managed Key with encryption helpers?',
    answer: 'Function code calls kms:Decrypt at runtime to unwrap ciphertext',
    distractors: [
      'KMS decrypts function variables without any IAM checks',
      'Lambda environment variables are stored unencrypted in S3',
      'The AWS Lambda console UI can decrypt runtime CMK variables',
    ],
    rationale: 'When developers encrypt environment variables in transit via Encryption Helpers (beyond default service-side at-rest encryption), the function receives base64 ciphertext and must call `kms:Decrypt` at runtime using its execution role.',
    wrongReasons: [
      'AWS KMS enforces strict IAM and Key Policy checks on every `kms:Decrypt` call—neither Lambda nor application code bypasses authorization.',
      'Lambda environment variables are encrypted at rest inside the Lambda control plane rather than stored unencrypted inside public S3 buckets.',
      'The Lambda runtime and function execution role—not only the console UI—perform decryption when properly authorized via KMS.',
    ],
  },

  // ==================== DOMAIN 2: TOPIC 2.5 — Secrets Manager, SSM, WAF, Shield & API Auth (15 items) ====================
  {
    unit: 2, topicId: '2.5', practiceId: 'dva-p2-security-auth-crypto', difficulty: 'easy', cognitiveProcess: 'understand',
    prompt: 'A production RDS Aurora PostgreSQL cluster requires automatic zero-downtime password rotation every 30 days using a managed Lambda rotation workflow and cross-account secret replication. Which AWS service is purpose-built for this?',
    answer: 'AWS Secrets Manager with automatic rotation enabled',
    distractors: [
      'SSM Parameter Store Standard with automatic rotation',
      'Amazon S3 static configuration JSON bucket',
      'Lambda plaintext environment variables updated manually',
    ],
    rationale: 'AWS Secrets Manager natively integrates with Amazon RDS, Aurora, Redshift, and DocumentDB to automate scheduled zero-downtime password rotation via Lambda rotation templates, plus cross-region replication and versioning.',
    wrongReasons: [
      'SSM Parameter Store Standard parameters are free for config strings and SecureStrings, yet Parameter Store has no built-in native RDS automatic password rotation engine.',
      'Storing database passwords in S3 JSON files requires custom rotation scripts, custom locking, and manual client refresh coordination.',
      'Manually editing Lambda environment variables every 30 days creates operational toil and risks application downtime during cutovers.',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'dva-p2-security-auth-crypto', difficulty: 'easy', cognitiveProcess: 'understand',
    prompt: 'A developer needs to store 400 non-rotating hierarchical configuration flags (`/app/prod/feature/checkout`, `/app/prod/timeoutMs`) and 15 encrypted API tokens at zero monthly per-secret fee, using KMS encryption for the tokens. Which AWS service is the most cost-effective fit?',
    answer: 'AWS Systems Manager Parameter Store (Standard tier)',
    distractors: [
      'AWS Secrets Manager to store 415 individual secrets',
      'Amazon RDS Multi-AZ PostgreSQL key-value table',
      'AWS CloudHSM dedicated hardware cluster',
    ],
    rationale: 'SSM Parameter Store Standard tier stores up to 10,000 hierarchical parameters (up to 4 KB each) at zero monthly storage fee, supporting `String`, `StringList`, and KMS-encrypted `SecureString` types.',
    wrongReasons: [
      'AWS Secrets Manager charges ~$0.40 per secret per month (`415 * $0.40 = $166/month`), which is unnecessary for non-rotating feature flags and low-budget static tokens.',
      'Running a Multi-AZ RDS cluster purely to hold 415 configuration flags adds substantial hourly database cost and patching overhead.',
      'AWS CloudHSM provisions dedicated single-tenant FIPS 140-3 HSM appliances costing thousands per month—massive overkill for application feature flags.',
    ],
    mathCheck: () => {
      if (415 * 0.4 !== 166) throw new Error('Secrets Manager monthly cost check failed');
    },
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'dva-p2-security-auth-crypto', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A Lambda function fetches a database secret from AWS Secrets Manager inside the handler on every single invocation at 500 requests/second, causing high Secrets Manager API costs and extra 35 ms latency per call. What is the AWS-recommended optimization?',
    answer: 'Cache secrets via AWS Parameters and Secrets Lambda Extension',
    distractors: [
      'Print the Lambda database password into CloudWatch Logs',
      'Hardcode the database password directly inside index.js',
      'Disable KMS encryption on the Secrets Manager secret',
    ],
    rationale: 'Attaching the AWS Parameters and Secrets Lambda Extension (or caching with TTL in global memory via the Secrets Manager caching client) serves secrets from a local localhost HTTP cache across warm invocations, slashing latency and API calls while still honoring rotation TTLs.',
    wrongReasons: [
      'Logging plaintext passwords to CloudWatch Logs exposes credentials to anyone with log read access and never serves as a runtime secret cache.',
      'Hardcoding credentials inside source code breaks automatic 30-day rotation and leaks secrets into Git history and deployment artifacts.',
      'AWS Secrets Manager always encrypts secret values at rest with KMS; encryption cannot be disabled and does not cause the per-invoke HTTP round-trip cost.',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'dva-p2-security-auth-crypto', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A developer calls `ssm:GetParameter` with `Name: "/prod/db/password"` on a `SecureString` parameter, yet the response returns the encrypted KMS ciphertext instead of the plaintext password. Which SDK request flag was omitted?',
    answer: 'Set WithDecryption: true on GetParameter request',
    distractors: [
      'Set Overwrite: true on GetParameter request',
      'Set Tier: "Advanced" on GetParameter request',
      'Set Recursive: true on GetParameter request',
    ],
    rationale: 'By default, `ssm:GetParameter` and `ssm:GetParametersByPath` return `SecureString` values encrypted (`WithDecryption: false`); passing `WithDecryption: true` (along with `kms:Decrypt` IAM permission) returns the decrypted plaintext value.',
    wrongReasons: [
      '`Overwrite: true` is a `PutParameter` flag allowing updates to an existing parameter rather than a decryption option on `GetParameter`.',
      '`Tier: "Advanced"` expands parameter size up to 8 KB and enables parameter policies on `PutParameter` rather than decrypting ciphertext on read.',
      '`Recursive: true` traverses nested path hierarchies on `GetParametersByPath` and still returns encrypted values unless `WithDecryption: true` is also set.',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'dva-p2-security-auth-crypto', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'During automatic AWS Secrets Manager rotation of an RDS password, active application connections must NOT break while the new password is being provisioned and verified. Which Secrets Manager rotation strategy alternates between two database user accounts?',
    answer: 'Alternating Users rotation strategy (AWSCURRENT and AWSPENDING)',
    distractors: [
      'Drop and recreate the entire RDS database cluster daily',
      'Single-user rotation strategy pausing all queries for 15 minutes',
      'Static dual-plaintext password file synced via FTP',
    ],
    rationale: 'The Alternating Users rotation strategy creates a cloned master/app user and cycles `AWSCURRENT`, `AWSPENDING`, and `AWSPREVIOUS` staging labels across two database credentials so in-flight connections never fail during rotation.',
    wrongReasons: [
      'Dropping and recreating a production RDS database cluster destroys live data and triggers severe service downtime rather than zero-downtime secret rotation.',
      'Using a single-user rotation that pauses production database queries for 15 minutes violates zero-downtime availability requirements for live applications.',
      'Syncing plaintext password files over unencrypted FTP introduces severe security vulnerabilities and lacks Secrets Manager atomic staging labels.',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'dva-p2-security-auth-crypto', difficulty: 'easy', cognitiveProcess: 'understand',
    prompt: 'An e-commerce REST API exposed through Amazon API Gateway and CloudFront is targeted by SQL injection payloads, cross-site scripting (XSS) headers, and abusive IP scrapers sending 5,000 requests per 5 minutes. Which AWS security service inspects Layer 7 HTTP requests and blocks these attacks?',
    answer: 'AWS WAF with Managed Rule Groups and Rate-Based Rules',
    distractors: [
      'AWS Shield Standard Layer 3/4 DDoS protection alone',
      'VPC Security Group stateful port 443 allow rule',
      'Amazon Macie S3 sensitive data discovery job',
    ],
    rationale: 'AWS WAF operates at Layer 7 (HTTP/HTTPS) on CloudFront, ALB, API Gateway, and AppSync, applying AWS Managed Rules for SQLi/XSS and Rate-Based Rules to block abusive IP floods automatically.',
    wrongReasons: [
      'AWS Shield Standard protects against volumetric Layer 3/4 SYN floods and UDP reflection attacks, yet it does not inspect HTTP SQLi or XSS payloads.',
      'VPC Security Groups filter IP addresses and TCP/UDP ports at Layer 4 and have zero ability to inspect HTTP query strings or SQL injection bodies.',
      'Amazon Macie scans stored S3 bucket objects for PII and credentials rather than filtering live inbound HTTP API traffic.',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'dva-p2-security-auth-crypto', difficulty: 'easy', cognitiveProcess: 'remember',
    prompt: 'A financial enterprise requires 24/7 access to the AWS Shield Response Team (SRT), sophisticated Layer 7 DDoS mitigation, and financial DDoS cost protection credits if a volumetric attack scales up their CloudFront and ALB bills. Which tier provides these guarantees?',
    answer: 'AWS Shield Advanced',
    distractors: [
      'AWS Shield Standard (free default tier)',
      'AWS IAM Access Analyzer free external zone',
      'Amazon GuardDuty basic finding notification',
    ],
    rationale: 'AWS Shield Advanced adds 24/7 Shield Response Team (SRT) engagement, automatic application-layer WAF mitigation, real-time DDoS visibility, and DDoS Cost Protection credits for CloudFront, Route 53, ALB, and Global Accelerator.',
    wrongReasons: [
      'AWS Shield Standard is enabled automatically at zero cost for Layer 3/4 mitigation yet includes neither 24/7 SRT engineering support nor DDoS Cost Protection credits.',
      'IAM Access Analyzer audits external IAM and resource-policy sharing rather than mitigating volumetric DDoS attacks or offering scaling cost credits.',
      'Amazon GuardDuty detects suspicious account activity and compromises rather than providing managed DDoS mitigation or SRT billing credits.',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'dva-p2-security-auth-crypto', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'An API Gateway REST API must validate proprietary legacy HMAC tokens issued by an on-premises identity server (not Cognito and not AWS IAM) and return a cached IAM policy permitting or denying the requested API route. Which API Gateway authorization mechanism fits?',
    answer: 'Lambda Authorizer (TOKEN or REQUEST) with caching',
    distractors: [
      'Amazon Cognito User Pool JWT Authorizer on the stage',
      'API Gateway client API Key inside a Usage Plan',
      'AWS_IAM SigV4 authentication on the API method',
    ],
    rationale: 'A Lambda Authorizer executes custom validation code (verifying legacy HMAC tokens, custom headers, or third-party OAuth introspection) and returns an IAM policy document plus context fields cached by API Gateway for up to 3,600 seconds.',
    wrongReasons: [
      'A Cognito User Pool Authorizer strictly validates JWTs issued by an Amazon Cognito User Pool rather than proprietary on-premises HMAC tokens.',
      'API Gateway API Keys meter client throttling quotas inside Usage Plans and should never be used as a security authorization mechanism.',
      '`AWS_IAM` authorization requires callers to sign requests with AWS SigV4 using IAM/STS credentials rather than legacy on-premises HMAC tokens.',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'dva-p2-security-auth-crypto', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'A REST API uses a Lambda Authorizer with a 300-second cache TTL. A caller accesses `GET /orders` (allowed), and 10 seconds later calls `DELETE /orders` with the same bearer token and unexpectedly gets HTTP 403 Forbidden even though the authorizer logic should allow DELETE. What bug inside the authorizer policy caused this?',
    answer: 'Cached policy scoped Resource to exact GET ARN instead of wildcard',
    distractors: [
      'API Gateway forbids HTTP DELETE methods when caching is enabled',
      'Lambda Authorizer caches a Deny policy rather than an Allow policy',
      'The bearer token expired silently after exactly 10 seconds',
    ],
    rationale: 'When Lambda Authorizer caching is enabled, API Gateway caches the returned IAM policy across the entire stage keyed by the token; if the authorizer returned `Resource: methodArn` (`.../GET/orders`), the cached policy omits `.../DELETE/orders` and denies it until TTL expires—return a stage-wide resource pattern or disable caching.',
    wrongReasons: [
      'API Gateway fully supports HTTP DELETE methods alongside Lambda Authorizer policy caching when the returned IAM policy permits the DELETE resource ARN.',
      'Lambda Authorizers cache both Allow and Deny policies for the configured TTL rather than caching only Deny responses.',
      'A 10-second gap does not expire typical bearer tokens; the immediate 403 stems directly from caching a narrow single-method `methodArn` policy.',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'dva-p2-security-auth-crypto', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A team configures an Amazon CloudFront distribution in front of a private S3 static-assets bucket and wants to ensure users can ONLY fetch files through CloudFront (supporting SSE-KMS encrypted buckets as well) and NEVER via direct S3 URLs. Which feature enforces this?',
    answer: 'CloudFront Origin Access Control (OAC) with S3 bucket policy',
    distractors: [
      'Enable S3 Static Website Hosting with public-read bucket ACL',
      'Disable HTTPS on the CloudFront origin protocol policy',
      'Attach an API Gateway Usage Plan directly to the S3 bucket',
    ],
    rationale: 'CloudFront Origin Access Control (OAC) signs origin requests with SigV4 (supporting SSE-KMS buckets, PUT/POST methods, and short-lived credentials), paired with an S3 Bucket Policy allowing only `cloudfront.amazonaws.com` with `aws:SourceArn`.',
    wrongReasons: [
      'S3 Static Website Hosting with `public-read` ACLs opens the bucket directly to the public internet, allowing anyone to bypass CloudFront completely.',
      'Disabling HTTPS weakens transit security and does not prevent direct public access to the S3 bucket URL.',
      'API Gateway Usage Plans apply exclusively to API Gateway REST stages rather than Amazon S3 buckets.',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'dva-p2-security-auth-crypto', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A paid online learning platform streams premium HLS video playlists (dozens of `.ts` segment files under `/courses/pro/*`) through Amazon CloudFront and wants authenticated subscribers to access all segments seamlessly without rewriting every segment URL. Which CloudFront access control mechanism fits best?',
    answer: 'CloudFront Signed Cookies scoped to /courses/pro/*',
    distractors: [
      'CloudFront Signed URLs generated per /courses/pro/* chunk',
      'Public S3 bucket with obscurity-based folder names',
      'IAM user access keys stored in browser localStorage',
    ],
    rationale: 'CloudFront Signed Cookies authorize access to multiple restricted files matching a path wildcard (`/courses/pro/*`) without altering individual HLS segment URLs, whereas Signed URLs target a single file URL at a time.',
    wrongReasons: [
      'Generating and injecting separate Signed URLs for hundreds of individual HLS video segments complicates playlist manifests and breaks standard player caching.',
      'Security by obscurity on a public S3 bucket exposes paid media immediately as soon as one URL is shared or indexed.',
      'Storing IAM user access keys inside browser localStorage leaks AWS account credentials to every visitor.',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'dva-p2-security-auth-crypto', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'An application reads a dynamic JSON configuration document of 6.5 KB from AWS Systems Manager Parameter Store and receives a `ParameterLimitExceeded` / size validation error on `PutParameter`. Why did it fail, and which Parameter Store tier resolves this?',
    answer: 'Standard tier caps at 4 KB; upgrade parameter to Advanced tier (8 KB)',
    distractors: [
      'Standard tier caps at 1 KB; split into 10 IAM inline policies',
      'Parameter Store only accepts integers; switch to Route 53 TXT',
      'Enable KMS automatic rotation to compress strings to 4 KB',
    ],
    rationale: 'SSM Parameter Store Standard parameters have a 4 KB value limit; switching to the Advanced tier increases maximum parameter size to 8 KB, raises the account limit to 100,000 parameters, and unlocks parameter expiration policies.',
    wrongReasons: [
      'Standard tier supports up to 4 KB (not 1 KB), and IAM inline policies authorize permissions rather than storing application JSON configuration payloads.',
      'Parameter Store natively supports arbitrary UTF-8 strings up to 4 KB (Standard) or 8 KB (Advanced), whereas Route 53 DNS TXT records are public and poorly suited for app config.',
      'KMS encryption protects confidentiality without compressing a 6.5 KB string below the 4 KB Standard Parameter Store ceiling.',
    ],
    mathCheck: () => {
      if (6.5 > 4 && 6.5 <= 8 !== true) throw new Error('SSM Standard 4KB vs Advanced 8KB check failed');
    },
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'dva-p2-security-auth-crypto', difficulty: 'easy', cognitiveProcess: 'remember',
    prompt: 'A microservices team deploys an internal REST API on API Gateway invoked exclusively by other AWS services and Lambda functions inside the same organization. Which API Gateway authentication mechanism requires zero custom authorizer code and evaluates IAM policies natively via SigV4?',
    answer: 'AWS_IAM authorization on API Gateway methods',
    distractors: [
      'API Gateway Lambda Authorizer parsing XML cookies',
      'Static API Key passed in query string ?key=123',
      'Amazon Cognito Hosted UI password form',
    ],
    rationale: 'Enabling `AWS_IAM` authorization on API Gateway methods leverages native SigV4 request signing and IAM identity/resource policy evaluation (`execute-api:Invoke`) directly between AWS services and Lambda callers with zero extra authorizer latency.',
    wrongReasons: [
      'Writing a custom Lambda Authorizer adds unnecessary code maintenance, cold-start latency, and per-call Lambda charges when native IAM roles already exist.',
      'API Keys are designed strictly for usage-plan throttling and metering, and passing secrets in query strings leaks them into access logs.',
      'Cognito Hosted UI handles interactive human login screens rather than backend service-to-service IAM role authentication.',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'dva-p2-security-auth-crypto', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A developer embeds an AWS Secrets Manager secret reference inside an AWS CloudFormation template to set an RDS database master password without exposing the password in template source code or stack parameters. Which CloudFormation dynamic reference syntax resolves it safely?',
    answer: '{{resolve:secretsmanager:secret-id:SecretString:password}}',
    distractors: [
      '${SecretsManager.secret.Plaintext.MasterPassword}',
      'Fn::ImportValue: raw-rds-password-export',
      'Fn::Base64: !Ref MasterPasswordPlaintext',
    ],
    rationale: 'CloudFormation dynamic references (`{{resolve:secretsmanager:...}}` and `{{resolve:ssm-secure:...}}`) retrieve secrets securely at deployment time without storing plaintext credentials in the template or stack metadata.',
    wrongReasons: [
      '`${SecretsManager.secret.Plaintext.MasterPassword}` is invalid CloudFormation syntax and will be treated as a literal string rather than fetching from Secrets Manager.',
      '`Fn::ImportValue` reads shared cross-stack CloudFormation Outputs that remain visible in plaintext to any IAM principal holding `cloudformation:DescribeStacks` permissions.',
      '`Fn::Base64` merely encodes a plaintext parameter reversibly rather than resolving an encrypted secret dynamically from Secrets Manager.',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'dva-p2-security-auth-crypto', difficulty: 'hard', cognitiveProcess: 'evaluate',
    prompt: 'A developer uses `ssm:GetParametersByPath` with `Path: "/orders/prod/"`, `Recursive: true`, and `WithDecryption: true` inside a startup script. The IAM policy grants `ssm:GetParametersByPath` on `arn:aws:ssm:us-east-1:111122223333:parameter/orders/prod/*` and `kms:Decrypt` on the CMK. Why does `GetParametersByPath` fail with `AccessDeniedException` on the parent path?',
    answer: 'Resource ARN must allow /orders/prod in addition to the wildcard',
    distractors: [
      'GetParametersByPath omits KMS support under /orders/prod recursively',
      'SSM requires AdministratorAccess whenever Path has two slashes',
      'Parameter Store blocks calls from the us-east-1 region',
    ],
    rationale: 'For `ssm:GetParametersByPath`, AWS IAM evaluates authorization against the exact path prefix resource ARN (`arn:aws:ssm:region:acct:parameter/orders/prod` as well as `/orders/prod/*`); matching only `.../prod/*` misses the parent path ARN itself.',
    wrongReasons: [
      'The `ssm:GetParametersByPath` API natively supports combining `Recursive: true` with `WithDecryption: true` to decrypt hierarchical KMS-encrypted `SecureString` parameters.',
      'SSM Parameter Store supports fine-grained least-privilege path scoping with arbitrary slash depths without requiring `AdministratorAccess`.',
      'AWS Systems Manager Parameter Store operates natively across every commercial AWS Region including `us-east-1` and never blocks regional hierarchy reads.',
    ],
  },
];

module.exports = { AWS_DVA_ITEMS_D1_D2 };
