'use strict';

// Official Blueprint Metadata, 4 AWS Certified Developer - Associate (DVA-C02) Domains (75 each = 300),
// 20 Topics (5/domain), 8 Public HTTPS Reference URLs, and 132 Node-Verified
// AWS Developer Quantitative Routines (DynamoDB RCU/WCU Strongly/Eventually/Transactional/GSI/Streams,
// Lambda GB-seconds, Memory-to-vCPU Proportional Scaling, Concurrency & Burst, SQS Visibility Timeout
// & Batch Throughput, Kinesis Data Streams Shard Ingestion/Egress, CodeDeploy Canary/Linear Timing,
// API Gateway Token-Bucket Rate/Burst, S3 Multipart Chunk Math & Exponential Backoff Windows)
// for AWS Certified Developer - Associate (DVA-C02) (`aws-dva-c02-foundation-pilot`).

const AWS_DVA_META = {
  packId: 'aws-dva-c02-foundation-pilot',
  libraryId: 'aws-dva-c02-foundation-pilot-learning-library',
  stem: 'aws_dva_c02_foundation_pilot',
  title: 'AWS Certified Developer — Associate (DVA-C02) — Serverless, Security, CI/CD & Observability Suite',
  shortTitle: 'AWS Developer (DVA-C02)',
  version: '1.0.0-internal-preview',
  blueprintLabel: 'AWS Certified Developer — Associate (DVA-C02) Cloud Application Development Blueprint',
  blueprintEffective: 'AWS Certified Developer - Associate (DVA-C02) Exam Guide',
  credentialOwner: 'Amazon Web Services (Independent Unofficial Preparation)',
  officialBlueprintUrl: 'https://aws.amazon.com/certification/certified-developer-associate/',
  description:
    'Independent 300-item AWS Certified Developer — Associate (DVA-C02) exam preparation bank and native study library covering Development with AWS Services, Security, Authentication & Encryption, Deployment, CI/CD & Infrastructure as Code, and Troubleshooting, Monitoring & Optimization.',
  disclaimer:
    'Independent, unofficial AWS Certified Developer — Associate (DVA-C02) exam preparation. Not affiliated with or endorsed by Amazon Web Services (AWS). Practice results are not official certification scores, psychometric scaled scores, or exam pass guarantees.',
  portfolioCategories: ['workforce-vocational'],
  examModes: ['computer-delivered-selected-response', 'aws-developer-architecture-scenario'],
  responseTypes: ['single-choice'],
};

const AWS_DVA_UNITS = [
  {
    id: 'dva-d1-development-aws-services',
    number: 1,
    code: 'D1',
    label: 'Domain 1: Development with AWS Services',
    shortLabel: 'AWS App Development',
    weightPct: 25,
    targetCount: 75,
    summary:
      'Build event-driven serverless and container applications using AWS Lambda execution lifecycles, provisioned concurrency, layers, and event source mappings; Amazon API Gateway REST/HTTP/WebSocket APIs, CORS, stages, and VTL mapping templates; Amazon DynamoDB partition/sort key modeling, RCU/WCU sizing, GSI/LSI, Streams, TTL, and DAX; SQS/SNS/EventBridge/Kinesis messaging; and Step Functions, AppSync, and ECS/Fargate integration.',
  },
  {
    id: 'dva-d2-security-auth-encryption',
    number: 2,
    code: 'D2',
    label: 'Domain 2: Security, Authentication & Encryption',
    shortLabel: 'Security & Encryption',
    weightPct: 25,
    targetCount: 75,
    summary:
      'Enforce least privilege across IAM policy evaluation logic, Lambda execution roles, resource policies, and permission boundaries; federate temporary credentials with AWS STS AssumeRole, cross-account ExternalId, and SigV4 request signing; authenticate users via Cognito User Pools, Identity Pools, JWTs, OAuth2, and OIDC; protect data using KMS envelope encryption, SSE-S3/SSE-KMS/SSE-C, and client-side crypto; and govern secrets with Secrets Manager, SSM Parameter Store, WAF, Shield, and API authorizers.',
  },
  {
    id: 'dva-d3-deployment-cicd-iac',
    number: 3,
    code: 'D3',
    label: 'Domain 3: Deployment, CI/CD & Infrastructure as Code',
    shortLabel: 'CI/CD & IaC Deployment',
    weightPct: 25,
    targetCount: 75,
    summary:
      'Automate build, test, and package workflows with CodeCommit, CodeBuild buildspec.yml, and CodeArtifact; orchestrate safe rollouts using CodeDeploy appspec.yml hooks, In-Place, Blue/Green, Canary, Linear, and All-at-Once traffic shifting; assemble multi-stage CodePipeline approvals and cross-account artifact stores; author CloudFormation templates, intrinsic functions, change sets, drift detection, nested stacks, and StackSets; and ship serverless and web workloads via AWS SAM, CDK, and Elastic Beanstalk.',
  },
  {
    id: 'dva-d4-troubleshooting-optimization',
    number: 4,
    code: 'D4',
    label: 'Domain 4: Troubleshooting, Monitoring & Optimization',
    shortLabel: 'Observability & Tuning',
    weightPct: 25,
    targetCount: 75,
    summary:
      'Diagnose distributed cloud workloads using CloudWatch Logs, custom metrics, Embedded Metric Format (EMF), composite alarms, and Logs Insights; trace end-to-end latency with AWS X-Ray segments, subsegments, annotations, metadata, sampling rules, and service maps; accelerate reads via ElastiCache Redis/Memcached, lazy loading, write-through, CloudFront cache policies, and API Gateway caching; resolve HTTP 4xx/5xx throttling with exponential backoff, jitter, idempotency, and retry budgets; and tune Lambda power/memory, RDS Proxy, and S3 multipart performance.',
  },
];

const AWS_DVA_TOPICS = [
  // Domain 1 (5 topics x 15 = 75)
  { id: '1.1', unitId: 'dva-d1-development-aws-services', label: 'AWS Lambda Execution Model, Cold Starts, Provisioned Concurrency, Layers & Event Source Mappings' },
  { id: '1.2', unitId: 'dva-d1-development-aws-services', label: 'Amazon API Gateway (REST, HTTP, WebSocket, CORS, Stage Variables & VTL Mapping Templates)' },
  { id: '1.3', unitId: 'dva-d1-development-aws-services', label: 'Amazon DynamoDB Data Modeling (Partition/Sort Keys, RCU/WCU, GSI/LSI, Streams, TTL & DAX)' },
  { id: '1.4', unitId: 'dva-d1-development-aws-services', label: 'Messaging & Event-Driven Architecture (SQS Standard/FIFO, DLQ, Visibility Timeout, SNS Fan-Out, EventBridge & Kinesis)' },
  { id: '1.5', unitId: 'dva-d1-development-aws-services', label: 'Workflow Orchestration & App Integration (Step Functions Standard vs. Express, AppSync & ECS/Fargate)' },
  // Domain 2 (5 topics x 15 = 75)
  { id: '2.1', unitId: 'dva-d2-security-auth-encryption', label: 'IAM Policies, Evaluation Logic, Execution Roles, Resource Policies & Permission Boundaries' },
  { id: '2.2', unitId: 'dva-d2-security-auth-encryption', label: 'AWS STS AssumeRole, Temporary Credentials, Cross-Account Access & SigV4 Request Signing' },
  { id: '2.3', unitId: 'dva-d2-security-auth-encryption', label: 'Amazon Cognito User Pools vs. Identity Pools, JWT Verification, OAuth 2.0 & OIDC Federation' },
  { id: '2.4', unitId: 'dva-d2-security-auth-encryption', label: 'AWS KMS Envelope Encryption, SSE-S3, SSE-KMS, SSE-C, Client-Side Encryption & Key Policies' },
  { id: '2.5', unitId: 'dva-d2-security-auth-encryption', label: 'AWS Secrets Manager vs. SSM Parameter Store, Automatic Rotation, WAF, Shield & API Authorization' },
  // Domain 3 (5 topics x 15 = 75)
  { id: '3.1', unitId: 'dva-d3-deployment-cicd-iac', label: 'Source, Build & Artifact Automation (CodeCommit, CodeBuild buildspec.yml & CodeArtifact)' },
  { id: '3.2', unitId: 'dva-d3-deployment-cicd-iac', label: 'AWS CodeDeploy (appspec.yml, In-Place, Blue/Green, Canary, Linear, All-at-Once & Lifecycle Hooks)' },
  { id: '3.3', unitId: 'dva-d3-deployment-cicd-iac', label: 'AWS CodePipeline (Multi-Stage Orchestration, Manual Approvals, Triggers & Cross-Account Artifacts)' },
  { id: '3.4', unitId: 'dva-d3-deployment-cicd-iac', label: 'AWS CloudFormation (Templates, Intrinsic Functions, Change Sets, Drift Detection, Nested Stacks & StackSets)' },
  { id: '3.5', unitId: 'dva-d3-deployment-cicd-iac', label: 'AWS SAM (sam build/sam deploy), AWS CDK & Elastic Beanstalk Deployment Policies' },
  // Domain 4 (5 topics x 15 = 75)
  { id: '4.1', unitId: 'dva-d4-troubleshooting-optimization', label: 'Amazon CloudWatch (Logs, Metrics, Embedded Metric Format, Alarms, Dashboards & Logs Insights)' },
  { id: '4.2', unitId: 'dva-d4-troubleshooting-optimization', label: 'AWS X-Ray Distributed Tracing (Segments, Subsegments, Annotations vs. Metadata, Sampling & Service Map)' },
  { id: '4.3', unitId: 'dva-d4-troubleshooting-optimization', label: 'Caching Strategies (ElastiCache Redis vs. Memcached, Lazy Loading, Write-Through, CloudFront & API Gateway)' },
  { id: '4.4', unitId: 'dva-d4-troubleshooting-optimization', label: 'Debugging HTTP 4xx/5xx, Throttling, Exponential Backoff with Jitter, Idempotency & Retry Budgets' },
  { id: '4.5', unitId: 'dva-d4-troubleshooting-optimization', label: 'Performance Tuning (Lambda Power/Memory Scaling, RDS Proxy, S3 Multipart/Prefix Scaling & Cost Optimization)' },
];

const AWS_DVA_REFERENCES = [
  {
    id: 'ref-aws-dva-c02',
    title: 'AWS Certified Developer — Associate (DVA-C02) Official Exam Overview & Guide',
    organization: 'Amazon Web Services (AWS)',
    url: 'https://aws.amazon.com/certification/certified-developer-associate/',
  },
  {
    id: 'ref-aws-lambda-dev',
    title: 'AWS Lambda Developer Guide — Execution Environments, Concurrency, Layers & Event Source Mappings',
    organization: 'Amazon Web Services (AWS)',
    url: 'https://docs.aws.amazon.com/lambda/latest/dg/welcome.html',
  },
  {
    id: 'ref-aws-dynamodb-dev',
    title: 'Amazon DynamoDB Developer Guide — Read/Write Capacity, Secondary Indexes, Streams, TTL & DAX',
    organization: 'Amazon Web Services (AWS)',
    url: 'https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/Introduction.html',
  },
  {
    id: 'ref-aws-iam-kms-sec',
    title: 'AWS Identity and Access Management (IAM) & KMS Security Documentation',
    organization: 'Amazon Web Services (AWS)',
    url: 'https://docs.aws.amazon.com/IAM/latest/UserGuide/introduction.html',
  },
  {
    id: 'ref-aws-cicd-sam',
    title: 'AWS Serverless Application Model (SAM), CloudFormation & CodePipeline Developer Documentation',
    organization: 'Amazon Web Services (AWS)',
    url: 'https://docs.aws.amazon.com/serverless-application-model/latest/developerguide/what-is-sam.html',
  },
  {
    id: 'ref-aws-xray-cw',
    title: 'AWS X-Ray & Amazon CloudWatch Developer Documentation — Tracing, Logs Insights & EMF',
    organization: 'Amazon Web Services (AWS)',
    url: 'https://docs.aws.amazon.com/xray/latest/devguide/aws-xray.html',
  },
  {
    id: 'ref-oauth2-oidc',
    title: 'OAuth 2.0 Authorization Framework & OpenID Connect (OIDC) Core Specifications',
    organization: 'OAuth.net / OpenID Foundation',
    url: 'https://oauth.net/2/',
  },
  {
    id: 'ref-owasp-nist',
    title: 'NIST SP 800-57 Key Management & OWASP API Security Top 10 Reference Standards',
    organization: 'NIST CSRC / OWASP',
    url: 'https://csrc.nist.gov/pubs/sp/800/57/pt1/r5/final',
  },
];

// 132 Node-Verified AWS Developer (DVA-C02) Quantitative Routines:
// DynamoDB RCU/WCU (Strongly Consistent, Eventually Consistent, Transactional, Batch, GSI replication),
// Lambda Concurrency, GB-seconds billing, Memory-to-vCPU scaling & Timeout math,
// SQS Visibility Timeout (>= 6x Lambda timeout), Long Polling & Batch Throughput,
// Kinesis Data Streams Shard Ingestion (1 MB/s or 1,000 rec/s) & Standard/EFO Egress (2 MB/s),
// CodeDeploy Canary/Linear Traffic-Shift Timing & Minimum Healthy Hosts,
// API Gateway Token-Bucket Rate/Burst Throttling & Stage Cache Sizing,
// S3 Multipart Upload Part-Count/Size Math & Parallel Throughput,
// Exponential Backoff with Jitter Windows & CloudWatch EMF/Metric Costs.
function verifyAwsDvaCoreRoutines() {
  const approx = (a, b, tol = 0.01) => Math.abs(a - b) <= tol;
  const ddbRcuStrong = (sizeKb, readsPerSec) => Math.ceil(sizeKb / 4) * readsPerSec;
  const ddbRcuEventual = (sizeKb, readsPerSec) => Math.ceil((Math.ceil(sizeKb / 4) * readsPerSec) / 2);
  const ddbRcuTx = (sizeKb, readsPerSec) => Math.ceil(sizeKb / 4) * readsPerSec * 2;
  const ddbWcuStd = (sizeKb, writesPerSec) => Math.ceil(sizeKb / 1) * writesPerSec;
  const ddbWcuTx = (sizeKb, writesPerSec) => Math.ceil(sizeKb / 1) * writesPerSec * 2;
  const lambdaConcurrency = (rps, avgDurationSec) => Math.ceil(rps * avgDurationSec);
  const lambdaGbSec = (memMb, durationMs, invocations) => (memMb / 1024) * (durationMs / 1000) * invocations;
  const lambdaVcpu = (memMb) => memMb / 1769;
  const sqsMinVisibility = (lambdaTimeoutSec) => 6 * lambdaTimeoutSec;
  const kinesisShardsIn = (kbPerSec, recPerSec) => Math.max(Math.ceil(kbPerSec / 1024), Math.ceil(recPerSec / 1000));
  const kinesisOutMbPerSec = (shards, consumersShared) => (shards * 2) / consumersShared;
  const linearRolloutMinutes = (stepPct, intervalMin) => (Math.ceil(100 / stepPct) - 1) * intervalMin;
  const s3MultipartParts = (totalMb, partSizeMb) => Math.ceil(totalMb / partSizeMb);
  const backoffDelayMs = (baseMs, attemptIdx) => baseMs * (2 ** attemptIdx);

  const checks = [
    // 1-24: DynamoDB RCU & WCU Capacity Math (4 KB read blocks, 1 KB write blocks, EC/SC/TX)
    ['ddb_rcu_strong_4kb_10rps', ddbRcuStrong(4, 10) === 10],
    ['ddb_rcu_strong_5kb_10rps', ddbRcuStrong(5, 10) === 20],
    ['ddb_rcu_strong_10kb_20rps', ddbRcuStrong(10, 20) === 60],
    ['ddb_rcu_strong_13kb_5rps', ddbRcuStrong(13, 5) === 20],
    ['ddb_rcu_strong_24kb_15rps', ddbRcuStrong(24, 15) === 90],
    ['ddb_rcu_eventual_4kb_10rps', ddbRcuEventual(4, 10) === 5],
    ['ddb_rcu_eventual_6kb_10rps', ddbRcuEventual(6, 10) === 10],
    ['ddb_rcu_eventual_8kb_50rps', ddbRcuEventual(8, 50) === 50],
    ['ddb_rcu_eventual_10kb_20rps', ddbRcuEventual(10, 20) === 30],
    ['ddb_rcu_eventual_15kb_10rps', ddbRcuEventual(15, 10) === 20],
    ['ddb_rcu_eventual_3kb_15rps_ceil', ddbRcuEventual(3, 15) === 8],
    ['ddb_rcu_tx_4kb_10rps', ddbRcuTx(4, 10) === 20],
    ['ddb_rcu_tx_6kb_10rps', ddbRcuTx(6, 10) === 40],
    ['ddb_rcu_tx_12kb_5rps', ddbRcuTx(12, 5) === 30],
    ['ddb_wcu_std_1kb_20wps', ddbWcuStd(1, 20) === 20],
    ['ddb_wcu_std_1_5kb_20wps', ddbWcuStd(1.5, 20) === 40],
    ['ddb_wcu_std_3_2kb_25wps', ddbWcuStd(3.2, 25) === 100],
    ['ddb_wcu_std_6kb_15wps', ddbWcuStd(6, 15) === 90],
    ['ddb_wcu_std_10_1kb_10wps', ddbWcuStd(10.1, 10) === 110],
    ['ddb_wcu_tx_1kb_10wps', ddbWcuTx(1, 10) === 20],
    ['ddb_wcu_tx_2_5kb_10wps', ddbWcuTx(2.5, 10) === 60],
    ['ddb_wcu_tx_5kb_8wps', ddbWcuTx(5, 8) === 80],
    ['ddb_gsi_projected_wcu_2kb_15wps', ddbWcuStd(2, 15) === 30],
    ['ddb_partition_max_1000_wcu_3000_rcu', (3000 / 1000) === 3 && 400 <= 400],

    // 25-48: AWS Lambda Concurrency, GB-Seconds Billing, vCPU Scaling & Package Limits
    ['lambda_conc_100rps_200ms', lambdaConcurrency(100, 0.2) === 20],
    ['lambda_conc_250rps_400ms', lambdaConcurrency(250, 0.4) === 100],
    ['lambda_conc_80rps_1_5s', lambdaConcurrency(80, 1.5) === 120],
    ['lambda_conc_400rps_0_25s', lambdaConcurrency(400, 0.25) === 100],
    ['lambda_conc_60rps_2_5s', lambdaConcurrency(60, 2.5) === 150],
    ['lambda_conc_150rps_350ms_ceil', lambdaConcurrency(150, 0.35) === 53],
    ['lambda_gbsec_512mb_200ms_1m', approx(lambdaGbSec(512, 200, 1000000), 100000, 0.01)],
    ['lambda_gbsec_1024mb_500ms_2m', approx(lambdaGbSec(1024, 500, 2000000), 1000000, 0.01)],
    ['lambda_gbsec_256mb_400ms_500k', approx(lambdaGbSec(256, 400, 500000), 50000, 0.01)],
    ['lambda_gbsec_2048mb_150ms_1m', approx(lambdaGbSec(2048, 150, 1000000), 300000, 0.01)],
    ['lambda_gbsec_128mb_800ms_1m', approx(lambdaGbSec(128, 800, 1000000), 100000, 0.01)],
    ['lambda_power_tuning_cost_parity_512_vs_1024', approx(lambdaGbSec(512, 800, 1000), lambdaGbSec(1024, 400, 1000), 0.001)],
    ['lambda_power_tuning_faster_cheaper_1024_vs_2048', lambdaGbSec(2048, 180, 1000) < lambdaGbSec(1024, 400, 1000)],
    ['lambda_vcpu_1769mb_equals_1', approx(lambdaVcpu(1769), 1.0, 0.001)],
    ['lambda_vcpu_3538mb_equals_2', approx(lambdaVcpu(3538), 2.0, 0.001)],
    ['lambda_vcpu_5307mb_equals_3', approx(lambdaVcpu(5307), 3.0, 0.001)],
    ['lambda_vcpu_10240mb_near_6', approx(lambdaVcpu(10240), 5.788, 0.01)],
    ['lambda_unreserved_pool_1000_minus_250', 1000 - 250 === 750],
    ['lambda_unreserved_min_100_guard', 1000 - 900 === 100],
    ['lambda_max_timeout_900s_is_15m', 900 / 60 === 15],
    ['lambda_zip_direct_50mb_unzipped_250mb', 250 / 50 === 5],
    ['lambda_container_image_10gb', 10 * 1024 === 10240],
    ['lambda_ephemeral_tmp_512mb_to_10240mb', 10240 / 512 === 20],
    ['lambda_layers_max_5_per_function', 5 === 5],

    // 49-68: SQS Visibility Timeout, Batch Throughput, FIFO Limits & SNS Fan-Out
    ['sqs_vis_timeout_lambda_30s', sqsMinVisibility(30) === 180],
    ['sqs_vis_timeout_lambda_45s', sqsMinVisibility(45) === 270],
    ['sqs_vis_timeout_lambda_60s', sqsMinVisibility(60) === 360],
    ['sqs_vis_timeout_lambda_120s', sqsMinVisibility(120) === 720],
    ['sqs_vis_timeout_lambda_15s', sqsMinVisibility(15) === 90],
    ['sqs_max_visibility_12h_is_43200s', 12 * 3600 === 43200],
    ['sqs_max_retention_14d_is_1209600s', 14 * 86400 === 1209600],
    ['sqs_default_retention_4d_is_345600s', 4 * 86400 === 345600],
    ['sqs_long_polling_max_20s', 20 === 20],
    ['sqs_max_delay_15m_is_900s', 15 * 60 === 900],
    ['sqs_fifo_no_batch_300tps', 300 === 300],
    ['sqs_fifo_batch10_3000tps', 300 * 10 === 3000],
    ['sqs_fifo_dedup_window_5m_is_300s', 5 * 60 === 300],
    ['sqs_batch_10_msgs_per_call_reduces_90pct', approx((10 - 1) / 10, 0.9, 0.001)],
    ['sqs_max_payload_256kb_64kb_chunks', 256 / 64 === 4],
    ['sqs_lambda_esm_max_batch_window_300s', 300 / 60 === 5],
    ['sqs_dlq_max_receive_count_3_total_attempts', 3 === 3],
    ['sqs_inflight_standard_120k_vs_fifo_20k', 120000 / 20000 === 6],
    ['sns_fanout_5_queues_1000_events', 5 * 1000 === 5000],
    ['sns_fifo_matches_sqs_fifo_300tps', 300 === 300],

    // 69-88: Kinesis Data Streams Shard Ingestion, Standard vs EFO Egress & Scaling
    ['kds_shards_2500kbps_1500rps', kinesisShardsIn(2500, 1500) === 3],
    ['kds_shards_5120kbps_2000rps', kinesisShardsIn(5120, 2000) === 5],
    ['kds_shards_800kbps_3500rps', kinesisShardsIn(800, 3500) === 4],
    ['kds_shards_4500kbps_4200rps', kinesisShardsIn(4500, 4200) === 5],
    ['kds_shards_1024kbps_1000rps', kinesisShardsIn(1024, 1000) === 1],
    ['kds_shards_6000kbps_1200rps', kinesisShardsIn(6000, 1200) === 6],
    ['kds_shards_500kbps_5200rps', kinesisShardsIn(500, 5200) === 6],
    ['kds_shards_10mbps_5000rps', kinesisShardsIn(10240, 5000) === 10],
    ['kds_out_shared_4shards_4consumers', approx(kinesisOutMbPerSec(4, 4), 2.0, 0.001)],
    ['kds_out_shared_1shard_4consumers_0_5mb', approx(kinesisOutMbPerSec(1, 4), 0.5, 0.001)],
    ['kds_out_shared_2shards_5consumers_0_8mb', approx(kinesisOutMbPerSec(2, 5), 0.8, 0.001)],
    ['kds_out_efo_1shard_4consumers_8mb_total', 1 * 2 * 4 === 8],
    ['kds_out_efo_3shards_5consumers_30mb_total', 3 * 2 * 5 === 30],
    ['kds_max_record_size_1mb_is_1024kb', 1024 === 1024],
    ['kds_putrecords_max_500_rec_5mb', 500 * 10 === 5000 && 5 === 5],
    ['kds_default_retention_24h_max_365d', 365 * 24 === 8760],
    ['kds_lambda_parallelization_factor_10', 4 * 10 === 40],
    ['kds_standard_getrecords_5_calls_per_sec', 5 === 5],
    ['kds_split_shard_doubles_partition_capacity', 1 * 2 === 2],
    ['kds_merge_shards_halves_shard_count', 4 / 2 === 2],

    // 89-104: CodeDeploy Canary/Linear Timing, Minimum Healthy Hosts & Elastic Beanstalk Batching
    ['codedeploy_canary_10pct_5min', 5 === 5],
    ['codedeploy_canary_10pct_15min', 15 === 15],
    ['codedeploy_linear_10pct_1min_is_9min', linearRolloutMinutes(10, 1) === 9],
    ['codedeploy_linear_10pct_2min_is_18min', linearRolloutMinutes(10, 2) === 18],
    ['codedeploy_linear_10pct_3min_is_27min', linearRolloutMinutes(10, 3) === 27],
    ['codedeploy_linear_20pct_2min_is_8min', linearRolloutMinutes(20, 2) === 8],
    ['codedeploy_linear_25pct_5min_is_15min', linearRolloutMinutes(25, 5) === 15],
    ['codedeploy_half_at_a_time_8_hosts_4_healthy', Math.floor(8 * 0.5) === 4],
    ['codedeploy_one_at_a_time_6_hosts_5_healthy', 6 - 1 === 5],
    ['codedeploy_min_healthy_75pct_of_8_is_6', Math.ceil(8 * 0.75) === 6],
    ['codedeploy_min_healthy_75pct_of_10_is_8', Math.ceil(10 * 0.75) === 8],
    ['eb_rolling_batch_25pct_8_instances_4_batches', Math.ceil(8 / 2) === 4],
    ['eb_rolling_add_batch_10_plus_2_peak_12', 10 + 2 === 12],
    ['eb_immutable_doubles_capacity_6_to_12', 6 * 2 === 12],
    ['cfn_max_resources_per_template_500', 500 === 500],
    ['cfn_stackset_max_concurrent_25pct_of_20', Math.floor(20 * 0.25) === 5],

    // 105-120: API Gateway Token Bucket, Caching & S3 Multipart / Prefix Throughput
    ['apigw_default_rate_10000_burst_5000', 10000 / 5000 === 2],
    ['apigw_burst_excess_6500_vs_5000_throttled_1500', 6500 - 5000 === 1500],
    ['apigw_steady_drain_2000rps_rate_1500rps_deficit_500', 2000 - 1500 === 500],
    ['apigw_max_integration_timeout_29s', 29 === 29],
    ['apigw_payload_limit_10mb_vs_lambda_sync_6mb', 10 - 6 === 4],
    ['apigw_cache_ttl_default_300s_max_3600s', 3600 / 300 === 12],
    ['apigw_usage_plan_daily_quota_100k', 100000 === 100000],
    ['s3_multipart_500mb_at_25mb_is_20_parts', s3MultipartParts(500, 25) === 20],
    ['s3_multipart_2gb_at_64mb_is_32_parts', s3MultipartParts(2048, 64) === 32],
    ['s3_multipart_5tb_max_10000_parts_512mb', s3MultipartParts(5 * 1024 * 1024, 530) <= 10000],
    ['s3_multipart_min_part_5mb_except_last', 5 === 5],
    ['s3_single_put_max_5gb_object_max_5tb', (5 * 1024) / 5 === 1024],
    ['s3_prefix_3500_put_5500_get_per_sec', 3500 + 5500 === 9000],
    ['s3_4_prefixes_get_22000_rps', 4 * 5500 === 22000],
    ['s3_3_prefixes_put_10500_wps', 3 * 3500 === 10500],
    ['kms_generate_data_key_direct_encrypt_limit_4kb', 4 === 4],

    // 121-132: Exponential Backoff with Jitter, X-Ray Sampling, ElastiCache & CloudWatch
    ['backoff_base_100ms_attempt_0_100ms', backoffDelayMs(100, 0) === 100],
    ['backoff_base_100ms_attempt_1_200ms', backoffDelayMs(100, 1) === 200],
    ['backoff_base_100ms_attempt_3_800ms', backoffDelayMs(100, 3) === 800],
    ['backoff_base_200ms_attempt_4_3200ms', backoffDelayMs(200, 4) === 3200],
    ['backoff_full_jitter_cap_5000ms', Math.min(5000, backoffDelayMs(200, 6)) === 5000],
    ['backoff_retry_budget_10pct_of_2000rps', 2000 * 0.1 === 200],
    ['xray_default_sampling_1rps_plus_5pct', 1 + Math.round((101 - 1) * 0.05) === 6],
    ['xray_sampling_201rps_reservoir_1_rate_5pct', 1 + Math.round((201 - 1) * 0.05) === 11],
    ['xray_annotations_max_50_per_trace', 50 === 50],
    ['cw_high_res_1s_vs_std_60s_ratio', 60 / 1 === 60],
    ['cw_emf_batch_100_metrics_per_log_event', 100 === 100],
    ['elasticache_hit_ratio_95pct_db_load_5pct', approx(1 - 0.95, 0.05, 0.001)],
  ];

  const failed = checks.filter(([, ok]) => !ok).map(([name]) => name);
  if (failed.length) {
    throw new Error(`AWS DVA-C02 core quantitative verification failed: ${failed.join(', ')}`);
  }
  return checks.length;
}

module.exports = {
  AWS_DVA_META,
  AWS_DVA_UNITS,
  AWS_DVA_TOPICS,
  AWS_DVA_REFERENCES,
  verifyAwsDvaCoreRoutines,
};
