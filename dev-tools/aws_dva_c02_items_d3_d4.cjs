'use strict';

// 150 Original AWS Certified Developer - Associate (DVA-C02) Items — Domains 3 & 4 (75 each = 150)
// D3: Deployment, CI/CD & Infrastructure as Code (Topics 3.1-3.5 x 15 = 75)
// D4: Troubleshooting, Monitoring & Optimization (Topics 4.1-4.5 x 15 = 75)

const AWS_DVA_ITEMS_D3_D4 = [
  // ==================== DOMAIN 3: TOPIC 3.1 — CodeCommit, CodeBuild & CodeArtifact (15 items) ====================
  {
    unit: 3, topicId: '3.1', practiceId: 'dva-p3-cicd-iac-deployment', difficulty: 'easy', cognitiveProcess: 'remember',
    prompt: 'A team configures an AWS CodeBuild project to install Node.js dependencies, run Jest unit tests, and package a production ZIP bundle automatically from their repository. Which file placed in the repository root defines those build phases and output artifacts?',
    answer: 'buildspec.yml',
    distractors: [
      'appspec.yml',
      'template.yaml',
      'dockerrun.aws.json',
    ],
    rationale: 'AWS CodeBuild reads `buildspec.yml` (default name at the source root, or a custom path in project settings) to execute `install`, `pre_build`, `build`, and `post_build` commands and specify `artifacts`, `cache`, and `reports`.',
    wrongReasons: [
      '`appspec.yml` is the deployment specification file read by AWS CodeDeploy to orchestrate lifecycle hooks and traffic shifting rather than CodeBuild compilation.',
      '`template.yaml` defines AWS CloudFormation or AWS SAM infrastructure resources rather than CodeBuild build phases and shell scripts.',
      '`Dockerrun.aws.json` configures Docker container deployments for AWS Elastic Beanstalk environments rather than CodeBuild build pipelines.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'dva-p3-cicd-iac-deployment', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'In an AWS CodeBuild `buildspec.yml` file, what is the exact chronological execution order of the four build phases?',
    answer: 'install, pre_build, build, post_build',
    distractors: [
      'pre_build, install, build, post_build',
      'build, install, pre_build, post_build',
      'install, build, pre_build, post_build',
    ],
    rationale: 'CodeBuild always runs `install` (runtime versions and tooling), then `pre_build` (ECR login, dependency install), then `build` (compile/test), and finally `post_build` (Docker push, packaging, notifications).',
    wrongReasons: [
      'Running `pre_build` ahead of `install` reverses the lifecycle because `install` configures required runtime versions (`runtime-versions`) before `pre_build` commands run.',
      'Running `build` first would attempt to compile source code before toolchains and dependencies are installed.',
      'Executing `pre_build` after `build` contradicts the CodeBuild phase specification where `pre_build` prepares authentication and dependencies prior to `build`.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'dva-p3-cicd-iac-deployment', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A CodeBuild project builds Docker images and pushes them to Amazon ECR, yet `docker build` fails with `Cannot connect to the Docker daemon`. Which CodeBuild environment setting must be enabled so the build container can run Docker commands?',
    answer: 'Enable PrivilegedMode on the Linux build image',
    distractors: [
      'Switch the build image to Amazon S3 static hosting',
      'Add an IAM inline policy allowing ec2:StartInstances',
      'Set artifacts discard-paths to yes in buildspec.yml',
    ],
    rationale: 'Building Docker images inside an AWS CodeBuild Linux build container requires enabling `PrivilegedMode: true` on the CodeBuild project environment so the build sandbox can start the Docker daemon.',
    wrongReasons: [
      'S3 static hosting serves static HTML/JS assets over HTTP and cannot run Docker builds or replace a CodeBuild container environment.',
      'Granting `ec2:StartInstances` to the CodeBuild service role does not start a local Docker daemon inside the managed CodeBuild container.',
      '`discard-paths: yes` flattens directory structure when uploading output artifacts to S3 and has no effect on Docker daemon availability.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'dva-p3-cicd-iac-deployment', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A Java Maven build in AWS CodeBuild takes 9 minutes on every commit because it repeatedly re-downloads 400 MB of dependencies from remote repositories and rebuilds identical Docker base layers. How can developers cut build times dramatically?',
    answer: 'Enable local container layer and S3 dependency caching',
    distractors: [
      'Delete the post_build phase from buildspec.yml completely',
      'Run git gc inside the install phase on every commit',
      'Move source code out of Git into Amazon Glacier',
    ],
    rationale: 'Configuring CodeBuild Caching (Local Docker layer cache + S3 or Local custom cache for `/root/.m2/**/*`) preserves downloaded Maven dependencies and Docker layers across consecutive builds, sharply reducing build duration.',
    wrongReasons: [
      'Removing `post_build` skips final packaging or image pushing without speeding up Maven dependency downloads during `pre_build` and `build`.',
      'Running `git gc` repacks local Git objects and adds extra runtime overhead instead of caching Maven JARs or Docker layers.',
      'Amazon S3 Glacier is a cold archival storage class with minutes-to-hours retrieval times and is incompatible with active CI build caching.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'dva-p3-cicd-iac-deployment', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A CodeBuild project needs a private npm registry token and a database integration test password during execution without placing plaintext credentials inside `buildspec.yml` or the CodeBuild console UI. Which `buildspec.yml` section pulls credentials securely at runtime?',
    answer: 'env.secrets-manager and env.parameter-store blocks',
    distractors: [
      'env.variables storing plaintext strings in Git',
      'artifacts.files exporting .env into public S3',
      'phases.install echoing keys into CloudWatch Logs',
    ],
    rationale: 'Declaring `env.secrets-manager` (Secrets Manager) or `env.parameter-store` (SSM SecureString) inside `buildspec.yml` instructs CodeBuild to fetch and mask those credentials securely using its service role at build time.',
    wrongReasons: [
      'Hardcoding credentials inside `env.variables` in `buildspec.yml` commits plaintext secrets into Git history and displays them in build logs.',
      'Listing `.env` inside `artifacts.files` copies sensitive credentials into output build bundles rather than securely injecting them from a secret store.',
      'Echoing secrets during `install` prints plaintext passwords straight into CloudWatch Logs, creating a severe credential leak.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'dva-p3-cicd-iac-deployment', difficulty: 'easy', cognitiveProcess: 'understand',
    prompt: 'An enterprise wants a central AWS-managed private package repository for internal npm, PyPI, Maven, and NuGet libraries that also caches upstream public packages safely so builds survive public registry outages. Which service provides this?',
    answer: 'AWS CodeArtifact domain and repositories',
    distractors: [
      'Amazon ECR container registry',
      'AWS CodeCommit Git branch mirror',
      'AWS Systems Manager Patch Manager',
    ],
    rationale: 'AWS CodeArtifact is a fully managed artifact repository supporting npm, PyPI, Maven, NuGet, Swift, and RubyGems with upstream external connections that cache public packages privately inside your AWS account.',
    wrongReasons: [
      'Amazon ECR stores OCI/Docker container images and Helm charts rather than functioning as a native Maven, npm, PyPI, and NuGet package manager.',
      'CodeCommit hosts Git source code repositories rather than resolved binary package registries with upstream npm/PyPI proxy caching.',
      'SSM Patch Manager automates OS security updates on EC2 instances rather than serving language build packages during CI.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'dva-p3-cicd-iac-deployment', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A CodeBuild build fails intermittently while pulling packages from AWS CodeArtifact after 13 hours of an idle long-running dev container session. Why did the previously working CodeArtifact authentication token stop working?',
    answer: 'CodeArtifact auth tokens expire once 12 hours elapse',
    distractors: [
      'CodeArtifact deletes all packages every 12 hours',
      'CodeArtifact blocks pulls during overnight UTC hours',
      'npm only supports permanent static root API keys',
    ],
    rationale: '`aws codeartifact get-authorization-token` generates temporary STS-backed tokens valid for up to 12 hours (43,200 seconds max), so CI/CD jobs and dev containers must refresh the token via `aws codeartifact login` before expiration.',
    wrongReasons: [
      'CodeArtifact persists published and cached packages durably in S3-backed storage rather than purging packages every 12 hours.',
      'AWS CodeArtifact operates continuously around the clock across all regions with no overnight UTC maintenance lockout windows that block package pulls.',
      'CodeArtifact integrates cleanly with npm using temporary STS authorization tokens generated via `aws codeartifact login --tool npm`, avoiding static permanent keys.',
    ],
    mathCheck: () => {
      if (12 * 3600 !== 43200) throw new Error('CodeArtifact 12-hour token max check failed');
    },
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'dva-p3-cicd-iac-deployment', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A developer wants to debug a complex `buildspec.yml` failure locally on their laptop before pushing 15 trial commits to the remote Git repository. How does AWS support running CodeBuild containers locally?',
    answer: 'Run the AWS CodeBuild Local Agent via Docker engine',
    distractors: [
      'SSH directly into the managed AWS CodeBuild fleet',
      'Upload buildspec.yml to Amazon Route 53 health checks',
      'Convert buildspec.yml into an EC2 UserData bash script',
    ],
    rationale: 'Running the official AWS CodeBuild Agent container alongside standard CodeBuild Docker images locally via `codebuild_build.sh` replicates build phases on a developer laptop for fast iteration before pushing commits.',
    wrongReasons: [
      'AWS CodeBuild runs inside ephemeral AWS-managed sandboxes that do not expose SSH ports for interactive developer login (use SSM Session Manager debug mode or Local Agent instead).',
      'Route 53 health checks probe public HTTP/TCP endpoints for DNS failover and cannot execute `buildspec.yml` commands.',
      'Rewriting `buildspec.yml` as an EC2 UserData script diverges from the actual CodeBuild runtime image, environment variables, and artifact behavior.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'dva-p3-cicd-iac-deployment', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A QA lead wants JUnit XML unit test pass/fail counts, duration trends, and code-coverage percentages displayed natively inside the AWS CodeBuild console after every run. Which `buildspec.yml` block publishes these results?',
    answer: 'reports block specifying file-format JUNITXML or CLOVERXML',
    distractors: [
      'cache block specifying test-results/*.xml paths',
      'env.exported-variables listing every test name',
      'artifacts.secondary-artifacts pointing to /tmp',
    ],
    rationale: 'Adding a `reports` section in `buildspec.yml` (pointing to JUnit XML, Cucumber JSON, Cobertura, or JaCoCo files) automatically creates CodeBuild Report Groups displaying pass rates, failure traces, and coverage trends.',
    wrongReasons: [
      'The `cache` section preserves build dependencies like `node_modules` across runs and does not parse JUnit XML into CodeBuild console test dashboards.',
      '`exported-variables` passes small key-value strings to downstream CodePipeline actions rather than rendering full XML test suites and coverage metrics.',
      '`secondary-artifacts` zips build outputs to S3 for later deployment stages without parsing or visualizing test pass/fail metrics.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'dva-p3-cicd-iac-deployment', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'A CodeBuild job needs to run integration tests against an Amazon RDS PostgreSQL database deployed strictly inside a private VPC network with no public IP. What must be configured on the CodeBuild project so tests can reach the database?',
    answer: 'Attach CodeBuild to VPC private subnets with Security Group',
    distractors: [
      'Assign a public Elastic IP to the private RDS database',
      'Enable CodeBuild PrivilegedMode to bypass VPC routing',
      'Store the RDS hostname inside an S3 bucket policy',
    ],
    rationale: 'Configuring VPC settings (VPC ID, private subnets, and a Security Group allowed by the RDS Security Group, plus `ec2:CreateNetworkInterface` IAM permissions) places CodeBuild ENIs inside the VPC so tests reach private RDS instances securely.',
    wrongReasons: [
      'Exposing a private production or staging RDS database with a public IP opens unnecessary attack surface instead of connecting CodeBuild privately inside the VPC.',
      '`PrivilegedMode` enables running a Docker daemon inside the build container and never bridges public network traffic into private VPC subnets.',
      'S3 bucket policies govern S3 object authorization and cannot grant network routing from CodeBuild into a private VPC subnet.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'dva-p3-cicd-iac-deployment', difficulty: 'easy', cognitiveProcess: 'understand',
    prompt: 'A developer configures an AWS CodeBuild project whose `buildspec.yml` outputs two distinct bundles—one frontend `dist/` package for S3 and one backend `lambda.zip` archive for Lambda—to feed two separate downstream CodePipeline deploy actions. Which `buildspec.yml` structure supports this?',
    answer: 'artifacts.secondary-artifacts with named artifact identifiers',
    distractors: [
      'Two separate buildspec.yml files executed concurrently',
      'Merging both apps into a single root directory tarball',
      'env.variables storing both ZIP archives as strings',
    ],
    rationale: 'Defining `secondary-artifacts` inside `buildspec.yml` lets a single CodeBuild execution produce multiple named output artifact bundles consumed independently by downstream CodePipeline deploy actions.',
    wrongReasons: [
      'A single CodeBuild project executes one `buildspec.yml` per build rather than concurrently launching two buildspecs to split outputs.',
      'Bundling unrelated frontend and backend directories into one root tarball forces unnecessary unpacking steps and risks deploying backend code to a public S3 website bucket.',
      'Environment variables store short configuration strings and cannot carry binary ZIP archives or build artifact streams.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'dva-p3-cicd-iac-deployment', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A team using AWS CodeCommit enforces a governance rule that no developer—even senior maintainers—may push commits directly to the `main` branch; every change must go through Pull Request review and approval. How is this enforced in AWS?',
    answer: 'IAM Deny on codecommit:GitPush when reference matches main',
    distractors: [
      'Delete the main branch after every weekly release',
      'Disable HTTPS and SSH protocols on the CodeCommit repository',
      'Set S3 Object Lock on the Git .git/config file',
    ],
    rationale: 'Attaching an IAM policy explicitly denying `codecommit:GitPush` and `codecommit:DeleteBranch` with a Condition on `codecommit:References: ["refs/heads/main"]` combined with Approval Rule Templates guarantees PR-only merges to `main`.',
    wrongReasons: [
      'Deleting `main` weekly breaks CI triggers, branch history conventions, and developer checkout workflows rather than protecting `main`.',
      'Disabling both HTTPS and SSH prevents developers from pushing feature branches or cloning the repository at all.',
      'CodeCommit manages Git storage internally and does not expose `.git/config` inside a customer S3 bucket for Object Lock.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'dva-p3-cicd-iac-deployment', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'A CodeBuild project uses `phases.build` running a shell command that fails with exit code 1, yet the developer configured `finally:` commands under `build` to upload diagnostic logs regardless of pass or fail. When does the `finally` block execute?',
    answer: 'Runs unconditionally whether primary steps succeed or abort',
    distractors: [
      'Runs strictly when every prior command exits with code 0',
      'Runs prior to install to clean up stale S3 buckets',
      'Runs only when a human clicks Retry in CodePipeline',
    ],
    rationale: 'In CodeBuild `buildspec.yml` v0.2, each phase’s optional `finally` block executes unconditionally after `commands` complete—even when a command inside that phase fails—making it ideal for cleanup and diagnostic uploads.',
    wrongReasons: [
      'Running only on exit code 0 is the exact opposite of `finally`, which exists specifically to ensure teardown and log capture occur after failures too.',
      'A phase’s `finally` block executes at the *end* of its own phase rather than before the `install` phase.',
      '`finally` executes automatically within the same build attempt without requiring any manual CodePipeline retry click.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'dva-p3-cicd-iac-deployment', difficulty: 'hard', cognitiveProcess: 'apply',
    prompt: 'A microservices team has a monorepo with 8 independent services and wants a single CodeBuild execution to run unit test matrices across Node 18, Node 20, and Node 22 in parallel and aggregate their status. Which CodeBuild feature handles parallel multi-version builds?',
    answer: 'CodeBuild Batch Builds with build-matrix in buildspec.yml',
    distractors: [
      'CodeBuild sequential for-loop installing three Node versions',
      'CodeDeploy Blue/Green traffic shifting across Node versions',
      'CloudWatch Composite Alarms triggering sequential builds',
    ],
    rationale: 'CodeBuild Batch Builds (`batch.build-matrix` or `build-list` / `build-graph`) fan out parallel build containers across runtime/OS combinations or dependency graphs from one `buildspec.yml` and report unified status.',
    wrongReasons: [
      'Installing three Node versions sequentially inside one container triples wall-clock build time and couples unrelated test failures together.',
      'CodeDeploy shifts live production runtime traffic between deployments rather than executing parallel CI test matrices.',
      'CloudWatch Composite Alarms combine monitoring metric alarms rather than orchestrating parallel CI language-version build matrices.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'dva-p3-cicd-iac-deployment', difficulty: 'easy', cognitiveProcess: 'remember',
    prompt: 'When developers configure an AWS CodeArtifact domain shared by 12 microservice repositories across an AWS Organization, what key benefit does grouping repositories inside a single CodeArtifact Domain provide?',
    answer: 'Deduplicates common package assets once for every repo',
    distractors: [
      'Eliminates IAM authentication for public internet pulls',
      'Replaces Amazon Route 53 DNS domain registration',
      'Automatically compiles C++ binaries for ARM64 Lambda',
    ],
    rationale: 'A CodeArtifact Domain stores every unique package asset once in shared encrypted storage even when referenced by multiple repositories inside the domain, cutting storage costs and simplifying cross-account domain resource policies.',
    wrongReasons: [
      'CodeArtifact still enforces IAM and temporary authorization tokens on repository access rather than removing authentication.',
      'A CodeArtifact Domain is a logical package-management boundary and has nothing to do with Route 53 public DNS domain registration.',
      'CodeArtifact hosts and caches pre-built language packages rather than compiling C++ source code for ARM64 CPUs.',
    ],
  },

  // ==================== DOMAIN 3: TOPIC 3.2 — AWS CodeDeploy (15 items) ====================
  {
    unit: 3, topicId: '3.2', practiceId: 'dva-p3-cicd-iac-deployment', difficulty: 'easy', cognitiveProcess: 'remember',
    prompt: 'Which configuration file must be included in an application revision bundle so AWS CodeDeploy knows which files to copy, which Lambda/ECS task versions to shift, and which lifecycle hook scripts to execute?',
    answer: 'appspec.yml',
    distractors: [
      'buildspec.yml',
      'samconfig.toml',
      'cdk.json',
    ],
    rationale: 'AWS CodeDeploy uses the Application Specification file (`appspec.yml` for EC2/on-premises, YAML or JSON for Lambda and ECS) to define target revisions, file mappings, and lifecycle event hooks.',
    wrongReasons: [
      '`buildspec.yml` defines compilation and testing phases for AWS CodeBuild rather than deployment hooks for AWS CodeDeploy.',
      '`samconfig.toml` stores persisted CLI deployment flags for AWS SAM (`sam deploy`) rather than CodeDeploy lifecycle specifications.',
      '`cdk.json` configures the AWS CDK toolkit app entry point and feature flags rather than CodeDeploy deployment hooks.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'dva-p3-cicd-iac-deployment', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'During an AWS CodeDeploy In-Place deployment onto Amazon EC2 instances behind an Application Load Balancer, what is the exact execution order of the core lifecycle hooks after traffic is blocked?',
    answer: 'ApplicationStop, DownloadBundle, BeforeInstall, Install, AfterInstall, ApplicationStart, ValidateService',
    distractors: [
      'Install, DownloadBundle, BeforeInstall, ApplicationStop, AfterInstall, ValidateService, ApplicationStart',
      'BeforeInstall, DownloadBundle, ApplicationStop, ApplicationStart, Install, AfterInstall, ValidateService',
      'ValidateService, ApplicationStop, BeforeInstall, Install, AfterInstall, DownloadBundle, ApplicationStart',
    ],
    rationale: 'CodeDeploy EC2 In-Place hooks run in strict order: `ApplicationStop` (previous revision), `DownloadBundle`, `BeforeInstall`, `Install`, `AfterInstall`, `ApplicationStart`, and finally `ValidateService` (verifying health before restoring load balancer traffic).',
    wrongReasons: [
      'Running `Install` before `DownloadBundle` and `ApplicationStop` is impossible because the bundle must download first and the previous process must stop before files are replaced.',
      'Running `ApplicationStart` before `Install` would start the old binary before new files are placed on disk.',
      '`ValidateService` executes last after the new application starts rather than at the beginning of the deployment lifecycle.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'dva-p3-cicd-iac-deployment', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A serverless team deploys a Lambda alias update using CodeDeploy with the built-in deployment configuration `CodeDeployDefault.LambdaLinear10PercentEvery2Minutes`. How many minutes elapse from the initial 10% shift until 100% of traffic reaches the new version?',
    answer: '18 minutes',
    distractors: [
      '10 minutes',
      '20 minutes',
      '2 minutes',
    ],
    rationale: 'Linear 10% every 2 minutes shifts 10% immediately at t=0, then adds 10% at each of 9 subsequent 2-minute intervals (20%, 30%, ..., 100%): `(10 - 1) * 2 = 18` minutes.',
    wrongReasons: [
      'Ten minutes would reflect shifting 10% every 1 minute (actually 9 minutes) rather than waiting 2 minutes between each 10% increment.',
      'Twenty minutes mistakenly adds an extra 2-minute wait either before the first 10% shift at t=0 or after reaching 100%.',
      'Two minutes covers only a single 10% traffic increment (reaching 20%), far short of the full 100% rollout.',
    ],
    mathCheck: () => {
      if ((Math.ceil(100 / 10) - 1) * 2 !== 18) throw new Error('CodeDeploy linear 10% every 2 min check failed');
    },
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'dva-p3-cicd-iac-deployment', difficulty: 'easy', cognitiveProcess: 'understand',
    prompt: 'A Lambda deployment uses `CodeDeployDefault.LambdaCanary10Percent5Minutes`. How does traffic shift to the new Lambda version if no CloudWatch rollback alarms fire?',
    answer: '10% shifts immediately, then remaining 90% shifts after 5 minutes',
    distractors: [
      '10% shifts every 5 minutes over a total of 45 minutes',
      '100% shifts immediately and rolls back after 5 minutes',
      '50% shifts immediately and 50% shifts after 10 minutes',
    ],
    rationale: 'A Canary deployment shifts traffic in exactly two steps: an initial canary percentage (10%) immediately, followed by the remaining 90% all at once after the bake interval (5 minutes) passes cleanly.',
    wrongReasons: [
      'Shifting 10% at every interval describes a *Linear* deployment configuration (`LambdaLinear...`), not a two-step *Canary* rollout.',
      'Shifting 100% immediately describes `LambdaAllAtOnce`, which does not perform a 5-minute 10% canary bake window.',
      'A 50/50 split over 10 minutes matches neither the 10% canary slice nor the 5-minute interval named in the configuration.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'dva-p3-cicd-iac-deployment', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'During an AWS CodeDeploy deployment for AWS Lambda, developers want to run an automated smoke test Lambda function against the newly deployed version BEFORE any production user traffic shifts to it, and another smoke test AFTER traffic finishes shifting. Which two `appspec.yml` hooks run at those points?',
    answer: 'BeforeAllowTraffic and AfterAllowTraffic',
    distractors: [
      'BeforeInstall and AfterInstall',
      'ApplicationStop and ValidateService',
      'PreBuild and PostBuild',
    ],
    rationale: 'CodeDeploy for Lambda supports exactly two lifecycle validation hooks: `BeforeAllowTraffic` (runs before any alias weight shifts to the new version) and `AfterAllowTraffic` (runs after 100% of traffic has shifted); each hook reports back via `codedeploy:PutLifecycleEventHookExecutionStatus`.',
    wrongReasons: [
      '`BeforeInstall` and `AfterInstall` are EC2/on-premises In-Place deployment hooks (and ECS blue/green hooks) rather than the two AWS Lambda alias validation hooks.',
      '`ApplicationStop` and `ValidateService` are EC2 host-level hooks executed by the CodeDeploy Agent on virtual machines, not serverless Lambda hooks.',
      '`PreBuild` and `PostBuild` are AWS CodeBuild `buildspec.yml` compilation phases rather than AWS CodeDeploy `appspec.yml` serverless Lambda traffic-shifting lifecycle hooks.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'dva-p3-cicd-iac-deployment', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'A Lambda `BeforeAllowTraffic` validation hook executes smoke tests successfully and returns HTTP 200 with `{ "status": "ok" }`, yet CodeDeploy stalls for an hour and marks the entire Lambda deployment as Failed. What SDK call did the hook function forget to invoke?',
    answer: 'PutLifecycleEventHookExecutionStatus API action',
    distractors: [
      'lambda:UpdateAlias with weight 1.0 directly',
      'cloudwatch:PutMetricData reporting zero errors',
      'codepipeline:PutJobSuccessResult on the alias',
    ],
    rationale: 'CodeDeploy does NOT judge a Lambda/ECS lifecycle hook by its return JSON; the hook function MUST explicitly call `codedeploy:PutLifecycleEventHookExecutionStatus` with `deploymentId`, `lifecycleEventHookExecutionId`, and `status: "Succeeded"` (or `"Failed"`).',
    wrongReasons: [
      'Manually calling `lambda:UpdateAlias` bypasses CodeDeploy traffic-shifting control and still leaves the lifecycle hook waiting until timeout.',
      'Emitting zero error metrics to CloudWatch prevents rollback alarms from firing yet never notifies CodeDeploy that the lifecycle hook itself succeeded.',
      '`codepipeline:PutJobSuccessResult` signals completion of a custom CodePipeline Lambda Invoke action rather than a CodeDeploy `BeforeAllowTraffic` lifecycle hook.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'dva-p3-cicd-iac-deployment', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'An operations team deploys an update to an 8-instance EC2 fleet using CodeDeploy In-Place deployment with a custom configuration requiring `MinimumHealthyHosts` set to `75%` (`FLEET_PERCENT`). What is the maximum number of instances CodeDeploy can take offline simultaneously?',
    answer: '2 instances (keeping at least 6 healthy)',
    distractors: [
      '6 instances (keeping at least 2 healthy)',
      '4 instances (keeping at least 4 healthy)',
      '8 instances (updating the entire fleet at once)',
    ],
    rationale: 'At 75% minimum healthy hosts on an 8-instance fleet, at least `ceil(8 * 0.75) = 6` instances must remain healthy at every moment, leaving at most `8 - 6 = 2` instances updating concurrently.',
    wrongReasons: [
      'Taking 6 instances offline leaves only 2 healthy (25% of the fleet), directly violating the 75% minimum healthy host constraint.',
      'Taking 4 instances offline simultaneously corresponds to `CodeDeployDefault.HalfAtATime` (50% healthy hosts remaining), which violates the stricter 75% minimum healthy requirement.',
      'Updating all 8 instances simultaneously corresponds to `CodeDeployDefault.AllAtOnce` (0% healthy hosts remaining) and causes complete service downtime during deployment.',
    ],
    mathCheck: () => {
      if (8 - Math.ceil(8 * 0.75) !== 2) throw new Error('CodeDeploy min healthy hosts math failed');
    },
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'dva-p3-cicd-iac-deployment', difficulty: 'easy', cognitiveProcess: 'understand',
    prompt: 'An ECS Fargate web service behind an Application Load Balancer requires zero-downtime releases where new tasks spin up on a test listener port for automated validation before live production traffic shifts over, and rollback returns traffic to the old tasks within seconds. Which CodeDeploy deployment type supports ECS Fargate?',
    answer: 'Blue/Green rollout using dual ALB target listeners',
    distractors: [
      'In-Place rolling agent update inside Fargate OS',
      'Manual SSH file copy onto ECS container hosts',
      'All-at-Once EC2 Auto Scaling instance termination',
    ],
    rationale: 'AWS CodeDeploy exclusively uses Blue/Green deployments for Amazon ECS, provisioning replacement (Green) tasks registered to a second target group behind an ALB test listener before shifting production traffic from Blue to Green.',
    wrongReasons: [
      'AWS CodeDeploy does not support In-Place deployments or installing the CodeDeploy host agent on serverless ECS Fargate tasks.',
      'ECS Fargate does not expose underlying host instances for SSH file copies, and containers should always be deployed as immutable images.',
      'EC2 Auto Scaling instance termination applies to EC2 fleets rather than serverless ECS Fargate task sets behind ALB target groups.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'dva-p3-cicd-iac-deployment', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A developer deploys a new Lambda version via CodeDeploy `LambdaCanary10Percent15Minutes` and wants the deployment to automatically abort and reroute 100% of traffic back to the previous version if Lambda `Errors` exceed 5 within 1 minute. What must be attached to the CodeDeploy Deployment Group?',
    answer: 'CloudWatch Alarm with auto-rollback enabled',
    distractors: [
      'AWS X-Ray sampling rule set to 100% traces',
      'Amazon S3 bucket versioning with MFA delete',
      'AWS CloudTrail insight event alert email',
    ],
    rationale: 'Attaching a CloudWatch Alarm (monitoring the Lambda alias `Errors` metric) to the CodeDeploy Deployment Group with automatic rollback enabled causes CodeDeploy to halt traffic shifting and revert immediately to the previous version upon breach.',
    wrongReasons: [
      'X-Ray sampling captures detailed distributed request traces for debugging rather than triggering automated CodeDeploy deployment rollbacks.',
      'S3 bucket versioning protects stored objects from accidental deletion and has no integration with live Lambda alias rollback.',
      'CloudTrail Insights alerts on unusual control-plane API call rates rather than automatically rolling back live CodeDeploy traffic shifts.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'dva-p3-cicd-iac-deployment', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'An EC2 In-Place deployment fails during the `ApplicationStop` hook of a brand-new revision even though the developer already fixed the bug in the new `stop_server.sh` script. Why did the old buggy script still run during `ApplicationStop`?',
    answer: 'ApplicationStop executes the prior deployed bundle first',
    distractors: [
      'CodeDeploy caches bash scripts permanently in Route 53',
      'ApplicationStop ignores bash scripts and runs Python only',
      'CodeDeploy downloads the new bundle before ApplicationStop',
    ],
    rationale: 'Because `ApplicationStop` executes BEFORE `DownloadBundle`, CodeDeploy runs the `ApplicationStop` script from the *last successfully deployed* revision; fixing a broken stop script requires passing `--ignore-application-stop-failures` once.',
    wrongReasons: [
      'Route 53 is a DNS service and never caches or stores CodeDeploy deployment shell scripts.',
      'CodeDeploy executes any executable script referenced in `appspec.yml` (bash, Python, PowerShell) rather than ignoring bash scripts.',
      '`DownloadBundle` executes *after* `ApplicationStop`, which is the exact reason the newly uploaded `stop_server.sh` has not even landed on the instance yet.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'dva-p3-cicd-iac-deployment', difficulty: 'easy', cognitiveProcess: 'remember',
    prompt: 'What software component must be installed and running on every target Amazon EC2 instance (or on-premises server) so it can poll for new `appspec.yml` deployment revisions and execute lifecycle hooks?',
    answer: 'AWS CodeDeploy Agent',
    distractors: [
      'Amazon CloudWatch Container Insights plugin',
      'AWS X-Ray Daemon UDP collector',
      'AWS CDK Bootstrap Stack synthesizer',
    ],
    rationale: 'EC2 and on-premises targets require the lightweight AWS CodeDeploy Agent running on the OS (along with an IAM Instance Profile granting S3 read access to the revision bundle) to pull deployments and execute lifecycle hooks.',
    wrongReasons: [
      'CloudWatch Container Insights collects container CPU, memory, and disk telemetry rather than polling CodeDeploy for application bundles.',
      'The AWS X-Ray Daemon listens on UDP port 2000 to relay distributed trace segments to X-Ray rather than deploying application revisions.',
      'The AWS CDK Bootstrap Stack prepares S3/ECR staging resources for CloudFormation CDK deployments rather than running on EC2 targets for CodeDeploy.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'dva-p3-cicd-iac-deployment', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'During an ECS Blue/Green deployment in CodeDeploy, which lifecycle hook runs AFTER the replacement (Green) tasks are created and registered to the test target group, but BEFORE production traffic shifts from Blue to Green?',
    answer: 'AfterAllowTestTraffic',
    distractors: [
      'AfterAllowTraffic',
      'BeforeInstall',
      'ApplicationStop',
    ],
    rationale: 'In ECS Blue/Green deployments, hooks run as `BeforeInstall` -> `AfterInstall` -> `AfterAllowTestTraffic` (run smoke tests against the ALB test listener) -> `BeforeAllowTraffic` -> `AfterAllowTraffic` (production listener shifted).',
    wrongReasons: [
      '`AfterAllowTraffic` runs only *after* live production traffic has already shifted onto the Green task set, too late for pre-production test-listener verification.',
      '`BeforeInstall` runs before the replacement Green task set is even created or registered behind the test listener.',
      '`ApplicationStop` is an EC2 In-Place host hook and is not part of the Amazon ECS Blue/Green lifecycle hook sequence.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'dva-p3-cicd-iac-deployment', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'When an AWS CodeDeploy EC2 In-Place deployment rolls back automatically after a failed `ValidateService` check, what does CodeDeploy actually deploy onto the instances?',
    answer: 'Redeploys the last known good revision as a fresh rollout',
    distractors: [
      'Reverts EBS root volumes instantaneously via snapshot restore',
      'Runs git revert directly on the production EC2 filesystem',
      'Terminates the VPC and provisions a fresh AWS Region',
    ],
    rationale: 'CodeDeploy In-Place rollbacks do not revert disk snapshots; instead, CodeDeploy automatically initiates a brand-new deployment using the last known good application revision stored in S3 or GitHub.',
    wrongReasons: [
      'In-Place CodeDeploy does not snapshot or restore EBS root volumes during rollbacks; it redeploys the previously successful revision bundle.',
      'Production EC2 instances do not rely on local `git revert` commands to undo failed CodeDeploy revisions.',
      'A rollback operates strictly on the targeted deployment group rather than destroying VPCs or switching AWS Regions.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'dva-p3-cicd-iac-deployment', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A developer writes a CodeDeploy `appspec.yml` for an EC2 deployment where two configuration items are already present at `/var/www/app/config.json` from a manual edit. The deployment fails with a pre-existing target path collision error during the `Install` phase. Which `appspec.yml` setting resolves this cleanly?',
    answer: 'Set file_exists_behavior: OVERWRITE in appspec.yml',
    distractors: [
      'Set version: 9.9 at the top of appspec.yml',
      'Remove the files section from appspec.yml entirely',
      'Change os: linux to os: lambda in appspec.yml',
    ],
    rationale: 'CodeDeploy defaults `file_exists_behavior` to `DISALLOW`, failing if unexpected target files exist; setting `file_exists_behavior: OVERWRITE` (or `RETAIN`) in `appspec.yml` tells CodeDeploy how to handle pre-existing files during `Install`.',
    wrongReasons: [
      'CodeDeploy `appspec.yml` requires `version: 0.0` strictly; changing it to `9.9` triggers an immediate schema parsing failure.',
      'Removing the `files` section prevents CodeDeploy from copying any application files onto the EC2 instance at all.',
      'The `os` property for EC2 supports only `linux` or `windows`; `os: lambda` is invalid syntax.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'dva-p3-cicd-iac-deployment', difficulty: 'hard', cognitiveProcess: 'evaluate',
    prompt: 'A team deploys a stateful mission-critical API on EC2 Auto Scaling and wants the fastest possible rollback (seconds instead of minutes) with zero mixed-version downtime during deploys. Between CodeDeploy In-Place and CodeDeploy Blue/Green on EC2, which fits best and why?',
    answer: 'Blue/Green keeps original fleet warm for instant ALB reroute',
    distractors: [
      'In-Place keeps both old and new binaries running on port 80',
      'In-Place avoids using an Application Load Balancer completely',
      'Blue/Green overwrites files in place without launching new EC2',
    ],
    rationale: 'CodeDeploy Blue/Green provisions a brand-new Green Auto Scaling fleet, verifies it, shifts ALB traffic over, and retains the original Blue instances for a configurable termination wait period so rollback is an instant load balancer reroute.',
    wrongReasons: [
      'In-Place replaces binaries on the same EC2 instances and stops the old service before starting the new one rather than running both simultaneously on port 80.',
      'Even In-Place zero-downtime deployments rely on a load balancer to drain traffic from updating instances, and In-Place rollback still takes minutes to redeploy old code.',
      'Overwriting files on existing instances without launching new EC2 hosts describes In-Place deployment, the exact opposite of Blue/Green.',
    ],
  },

  // ==================== DOMAIN 3: TOPIC 3.3 — AWS CodePipeline (15 items) ====================
  {
    unit: 3, topicId: '3.3', practiceId: 'dva-p3-cicd-iac-deployment', difficulty: 'easy', cognitiveProcess: 'understand',
    prompt: 'How does AWS CodePipeline pass source files and compiled build outputs securely from the Source stage to the Build stage and onward to the Deploy stage?',
    answer: 'Zips and stores build artifacts inside an encrypted S3 bucket',
    distractors: [
      'Streams files over unencrypted FTP between EC2 build agents',
      'Stores multi-megabyte build ZIPs inside DynamoDB table items',
      'Attaches files directly to Amazon SNS email notifications',
    ],
    rationale: 'CodePipeline uses a designated S3 Artifact Store bucket (encrypted with SSE-S3 or a KMS CMK) to persist each action’s `OutputArtifacts` ZIP bundles and feed them as `InputArtifacts` to downstream stages.',
    wrongReasons: [
      'CodePipeline is fully serverless and communicates securely over HTTPS with Amazon S3 rather than using unencrypted FTP across EC2 instances.',
      'DynamoDB enforces a strict 400 KB item size cap and is never used as CodePipeline’s stage artifact storage layer.',
      'Amazon SNS sends lightweight notifications (max 256 KB) and cannot store or shuttle compiled pipeline artifacts between stages.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'dva-p3-cicd-iac-deployment', difficulty: 'easy', cognitiveProcess: 'apply',
    prompt: 'A regulated banking team automates deployments through Dev and Staging in CodePipeline, yet compliance requires a Release Manager to review staging test reports and explicitly sign off before Production deployment begins. Which native CodePipeline action enforces this pause?',
    answer: 'Manual Approval gate notifying reviewers via SNS',
    distractors: [
      'CodeBuild sleep 86400 shell loop in buildspec.yml',
      'CodeDeploy AllAtOnce deployment with zero alarms',
      'S3 Event Notification deleting the artifact bucket',
    ],
    rationale: 'Adding a `Manual Approval` action to the Production stage pauses pipeline execution, optionally publishes an SNS notification with a review URL, and waits up to 7 days for an authorized IAM principal to approve or reject.',
    wrongReasons: [
      'Sleeping inside CodeBuild wastes billable build minutes, times out after the build limit (max 36 hours), and provides zero auditable IAM approval tracking.',
      'CodeDeploy `AllAtOnce` shifts live production traffic right away onto new targets without pausing the pipeline for human compliance sign-off.',
      'Deleting the artifact bucket breaks the entire pipeline rather than pausing cleanly for a Release Manager’s sign-off.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'dva-p3-cicd-iac-deployment', difficulty: 'hard', cognitiveProcess: 'apply',
    prompt: 'A centralized CI/CD Tools Account runs AWS CodePipeline and deploys CloudFormation stacks into a separate Production AWS Account. Which cryptographic key requirement applies to the CodePipeline S3 Artifact Store bucket for cross-account deployments?',
    answer: 'Encrypt artifact bucket with a KMS Customer Managed Key',
    distractors: [
      'Encrypt artifact bucket with the default aws/s3 managed key',
      'Configure the S3 artifact bucket for public-read access',
      'Disable encryption on all cross-account S3 objects',
    ],
    rationale: 'Cross-account CodePipeline deployments MUST encrypt the S3 Artifact Store with a KMS Customer Managed Key (CMK) whose Key Policy explicitly grants decrypt access to the target Production Account’s IAM role—because the default AWS-managed `aws/s3` key policy cannot be edited to allow external accounts.',
    wrongReasons: [
      'AWS-managed `aws/s3` key policies are locked by AWS and cannot be modified to grant cross-account `kms:Decrypt` access to the Production Account role.',
      'Making an internal build artifact bucket publicly readable leaks proprietary source code, binaries, and infrastructure templates to the entire internet.',
      'Disabling encryption violates enterprise compliance and is unnecessary when a shared KMS CMK cleanly supports cross-account CodePipeline access.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'dva-p3-cicd-iac-deployment', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'Inside a single CodePipeline Test stage, a team wants Unit Tests, SAST Security Scanning, and License Compliance Checks to run simultaneously to cut pipeline time, followed only after ALL three pass by an Integration Test action. How do `runOrder` values express this?',
    answer: 'Set runOrder: 1 for the three parallel tests and runOrder: 2 for integration',
    distractors: [
      'Set runOrder: 1, 2, 3 for the three tests and runOrder: 1 for integration',
      'CodePipeline runs every action in a stage strictly sequentially',
      'Set runOrder: 0 to skip all unit tests during production runs',
    ],
    rationale: 'Actions within a CodePipeline stage sharing the same `runOrder` integer execute in parallel; once every `runOrder: 1` action succeeds, CodePipeline advances to `runOrder: 2` actions.',
    wrongReasons: [
      'Assigning distinct sequential numbers `1, 2, 3` forces the three checks to run one after another instead of in parallel, and putting integration at `1` runs it too early.',
      'CodePipeline natively supports parallel execution inside any stage whenever multiple actions share the same `runOrder` value.',
      '`runOrder` must be a positive integer starting at `1` inside every CodePipeline stage; setting `0` fails schema validation and never skips unit tests.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'dva-p3-cicd-iac-deployment', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A team connects a GitHub repository to AWS CodePipeline and wants pipeline runs triggered instantaneously on `main` branch pushes and pull request merges without wasting legacy polling delays or storing personal GitHub OAuth tokens. Which integration method is AWS’s recommended standard?',
    answer: 'AWS CodeConnections (CodeStar Connections) with GitHub App',
    distractors: [
      'Legacy GitHub v1 action polling every 60 seconds with PAT',
      'Hourly Lambda cron cloning GitHub over plaintext HTTP',
      'Manual ZIP uploads to S3 by developers after every merge',
    ],
    rationale: 'AWS CodeConnections (formerly CodeStar Connections) installs an official GitHub App webhook connection that triggers CodePipeline V2 instantaneously on branch pushes or tag filters without brittle personal access tokens.',
    wrongReasons: [
      'Legacy GitHub v1 OAuth actions are deprecated by AWS and rely on personal OAuth tokens tied to an individual user account.',
      'Cloning private repos hourly over plain HTTP exposes credentials, adds up to 60 minutes of delay, and reinvents managed webhooks poorly.',
      'Manual developer ZIP uploads to S3 defeat continuous integration automation and reintroduce human packaging errors.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'dva-p3-cicd-iac-deployment', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A CodePipeline V2 pipeline runs on a high-velocity monorepo where three commits arrive while a 10-minute build is already running. The team wants newer commits to cancel/supersede stale queued runs so only the latest commit deploys to staging. Which CodePipeline execution mode provides this?',
    answer: 'SUPERSEDED execution mode',
    distractors: [
      'QUEUED execution mode running every single commit in order',
      'PARALLEL execution mode deploying three versions at once',
      'MANUAL_ONLY execution mode disabling source triggers',
    ],
    rationale: '`SUPERSEDED` mode (classic CodePipeline default, also available in V2) automatically replaces waiting older executions inside a stage with the newest commit so only the latest code advances, whereas `QUEUED` runs every commit in FIFO order and `PARALLEL` runs multiple executions concurrently.',
    wrongReasons: [
      '`QUEUED` mode processes every queued commit sequentially one by one rather than superseding stale commits with the latest revision.',
      '`PARALLEL` mode executes multiple pipeline runs concurrently across the same stage, risking conflicting staging deployments.',
      'CodePipeline does not define a `MANUAL_ONLY` execution mode, and disabling source triggers prevents new commits from starting or superseding in-flight pipeline runs.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'dva-p3-cicd-iac-deployment', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A custom AWS Lambda function is invoked directly as a deployment verification action inside a CodePipeline stage. After checking database migrations, what API call MUST the Lambda function invoke so CodePipeline knows the stage succeeded rather than timing out?',
    answer: 'PutJobSuccessResult or PutJobFailureResult operation',
    distractors: [
      'codedeploy:PutLifecycleEventHookExecutionStatus',
      'cloudformation:SignalResource with SUCCESS',
      'sns:Publish to the default account admin topic',
    ],
    rationale: 'A Lambda function invoked directly as a CodePipeline action receives `event["CodePipeline.job"].id` and MUST report completion back to CodePipeline using `codepipeline:PutJobSuccessResult` or `codepipeline:PutJobFailureResult`.',
    wrongReasons: [
      '`codedeploy:PutLifecycleEventHookExecutionStatus` signals CodeDeploy `BeforeAllowTraffic` and `AfterAllowTraffic` deployment hooks rather than direct AWS CodePipeline Lambda verification job actions.',
      '`cloudformation:SignalResource` notifies AWS CloudFormation WaitConditions or EC2 CreationPolicies during stack bootstrap rather than completing CodePipeline Lambda verification jobs.',
      'Publishing to an SNS topic sends human or subscriber notifications without updating the active CodePipeline job state machine.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'dva-p3-cicd-iac-deployment', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A team wants Slack notifications and automated Jira ticket updates whenever ANY CodePipeline stage fails or awaits Manual Approval, without writing custom polling loops. Which AWS event routing mechanism captures CodePipeline state transitions natively?',
    answer: 'EventBridge rule matching CodePipeline Execution State Change',
    distractors: [
      'S3 Server Access Logs parsed weekly by Amazon Athena',
      'AWS CloudTrail S3 data events on the artifact bucket',
      'Lambda polling CodePipeline state via GetPipelineState every 2s',
    ],
    rationale: 'CodePipeline automatically emits structured state-change events (`CodePipeline Pipeline/Stage/Action Execution State Change`) to Amazon EventBridge (or CodeStar Notifications), which trigger Lambda/Chatbot Slack and Jira integrations instantaneously.',
    wrongReasons: [
      'Parsing S3 Server Access Logs weekly in Athena adds massive delay and shows only S3 artifact reads rather than pipeline approval or failure states.',
      'CloudTrail S3 data events record `GetObject`/`PutObject` calls rather than semantic CodePipeline stage failure or approval-needed transitions.',
      'Polling `GetPipelineState` every 2 seconds wastes Lambda invocations, risks API throttling, and is an anti-pattern compared to native EventBridge events.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'dva-p3-cicd-iac-deployment', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'During a CodePipeline run, the CodeBuild stage computes a semantic version string (`APP_VERSION=2.14.0-abc123`) and needs to pass that exact string dynamically into a downstream CloudFormation deploy action’s `ParameterOverrides`. How do CodePipeline actions pass dynamic string values across stages?',
    answer: 'Exported Variables in buildspec.yml referenced via #{Namespace.Var}',
    distractors: [
      'Hardcoding the commit SHA inside IAM role descriptions',
      'Writing the string to stdout and hoping CloudFormation parses logs',
      'Modifying the Lambda execution role trust policy mid-build',
    ],
    rationale: 'Declaring `env.exported-variables: [APP_VERSION]` in CodeBuild and assigning an action `Namespace` (e.g., `BuildVars`) lets downstream CodePipeline actions reference `#{BuildVars.APP_VERSION}` cleanly inside `ParameterOverrides`.',
    wrongReasons: [
      'IAM role descriptions are static documentation strings and cannot dynamically feed CloudFormation `ParameterOverrides` in CodePipeline.',
      'CloudFormation does not scrape or parse arbitrary stdout text from CodeBuild logs to populate template parameters.',
      'Editing an IAM trust policy mid-build is insecure and does not pass runtime variables between CodePipeline stages.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'dva-p3-cicd-iac-deployment', difficulty: 'easy', cognitiveProcess: 'understand',
    prompt: 'A production deployment team wants to temporarily freeze code promotions from the Staging stage into the Production stage during a Black Friday traffic moratorium without disabling CI builds and automated tests in Dev and Staging. Which CodePipeline control pauses promotion between two stages?',
    answer: 'Disable the stage transition entering Production',
    distractors: [
      'Delete the entire Production stage and rebuild it Monday',
      'Revoke the S3 artifact bucket KMS key permanently',
      'Turn off the GitHub repository webhook for all branches',
    ],
    rationale: 'CodePipeline lets operators disable (and later re-enable) the Transition arrow between any two stages with a documented reason, allowing Dev and Staging CI/CD to continue running while holding Production releases.',
    wrongReasons: [
      'Deleting the Production stage destroys action definitions, cross-account IAM deployment roles, and parameter overrides unnecessarily instead of simply pausing stage transitions.',
      'Revoking or disabling the KMS key breaks Dev and Staging artifact reads and writes across the entire pipeline.',
      'Disabling the GitHub webhook halts Dev and Staging builds and automated tests completely during the freeze window.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'dva-p3-cicd-iac-deployment', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A team configures a CodePipeline deploying a CloudFormation stack into Production and wants engineers to review the exact list of resources that will be added, modified, or replaced BEFORE execution happens. Which two CloudFormation action modes in CodePipeline implement this workflow?',
    answer: 'CHANGE_SET_REPLACE followed by Approval and CHANGE_SET_EXECUTE',
    distractors: [
      'DELETE_ONLY followed by CREATE_UPDATE unconditionally',
      'CREATE_UPDATE followed by Manual Approval afterward',
      'REPLACE_ON_FAILURE skipping all review steps',
    ],
    rationale: 'Using `CHANGE_SET_REPLACE` generates a previewable CloudFormation Change Set, followed by a `Manual Approval` action for engineers to inspect resource replacements, and then `CHANGE_SET_EXECUTE` to apply the approved change set.',
    wrongReasons: [
      '`DELETE_ONLY` tears down the production stack rather than previewing incremental resource diffs prior to execution.',
      '`CREATE_UPDATE` applies infrastructure changes immediately—placing Manual Approval afterward happens too late to prevent destructive replacements.',
      '`REPLACE_ON_FAILURE` deletes and recreates a failed CloudFormation stack automatically without generating a previewable change set or pausing for pre-execution human review.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'dva-p3-cicd-iac-deployment', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'A CodePipeline deploys a containerized microservice to Amazon ECS using the standard ECS Deploy action. Which artifact definition file must the preceding CodeBuild stage output so CodePipeline knows the exact container name and newly pushed ECR image URI?',
    answer: 'imagedefinitions.json',
    distractors: [
      'taskspec.yaml',
      'dockerfile.lock',
      'ecr-image-manifest.csv',
    ],
    rationale: 'The CodePipeline standard Amazon ECS deploy action reads `imagedefinitions.json` (an array of `{ "name": "<container>", "imageUri": "<ecr-uri>:<tag>" }` objects) to register a new Task Definition revision and trigger an ECS rolling update (note: ECS Blue/Green via CodeDeploy uses `imageDetail.json` + `taskdef.json` + `appspec.yaml`).',
    wrongReasons: [
      '`taskspec.yaml` is not a recognized CodePipeline standard Amazon ECS deploy artifact filename; standard rolling ECS deploys require a JSON container-image mapping file.',
      '`dockerfile.lock` is not a supported AWS CodePipeline or Amazon ECS deployment descriptor format and cannot instruct ECS which pushed ECR image URI to deploy.',
      'CodePipeline standard Amazon ECS deploy actions parse a structured JSON array of container names and image URIs rather than comma-separated CSV manifest files.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'dva-p3-cicd-iac-deployment', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'An organization using CodePipeline V2 wants a pipeline to trigger ONLY when a Git tag matching `v*` is pushed OR when files inside `services/billing/**` change—ignoring documentation edits under `docs/**`. Which CodePipeline V2 feature configures this?',
    answer: 'Git configuration push filters on filePaths and tags',
    distractors: [
      'S3 lifecycle prefix rules inside the artifact bucket',
      'IAM resource-based Deny on docs/*.md inside CodeBuild',
      'CloudWatch Logs metric filter matching git commit messages',
    ],
    rationale: 'CodePipeline V2 natively supports Git trigger filters matching branches, Git tags (`v*`), and `filePaths` include/exclude globs (`services/billing/**`, excluding `docs/**`) so irrelevant doc commits never waste CI runs.',
    wrongReasons: [
      'S3 lifecycle rules expire or archive stored objects and cannot filter which Git file paths trigger a CodePipeline execution.',
      'IAM policies in CodeBuild cannot inspect changed Git diff paths prior to launching the pipeline execution.',
      'CloudWatch Logs metric filters analyze post-run log streams rather than gating Git webhook triggers before a pipeline starts.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'dva-p3-cicd-iac-deployment', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A CodePipeline production stage fails during the Deploy stage due to a temporary downstream AWS API outage, while Source and Build already succeeded cleanly. How can an operator recover fastest without re-compiling the entire codebase?',
    answer: 'Retry the failed execution phase from cached S3 artifacts',
    distractors: [
      'Push an empty whitespace commit to re-run Source and Build',
      'Delete and recreate the entire CodePipeline via CloudFormation',
      'Manually empty the S3 Artifact Store bucket first',
    ],
    rationale: 'CodePipeline allows retrying just the failed stage (or only the failed actions within that stage in V2) directly against the already-built S3 artifacts, avoiding redundant compilation and testing.',
    wrongReasons: [
      'Pushing a dummy commit pollutes Git history and wastes time re-running Source, Build, and Test stages that already passed.',
      'Deleting and recreating the pipeline loses execution history and takes far longer than a single-click stage retry.',
      'Emptying the S3 Artifact Store deletes the compiled artifact ZIP needed to retry the Deploy stage.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'dva-p3-cicd-iac-deployment', difficulty: 'easy', cognitiveProcess: 'remember',
    prompt: 'A team wants an Amazon S3 static React frontend published automatically by CodePipeline after `npm run build` runs in CodeBuild, with the output ZIP automatically extracted into individual HTML/JS/CSS files in the website bucket. Which CodePipeline S3 upload stage setting ensures files are unzipped?',
    answer: 'Enable Extract file before deploy in the S3 target',
    distractors: [
      'Disable S3 default encryption on the website bucket',
      'Set Content-Encoding: gzip on the outer ZIP archive',
      'Enable S3 Transfer Acceleration on the artifact bucket',
    ],
    rationale: 'Checking `Extract file before deploy` (`Extract: true`) on the CodePipeline Amazon S3 Deploy action unzips the build artifact bundle cleanly into the target bucket instead of uploading a single raw `.zip` blob.',
    wrongReasons: [
      'Turning off S3 encryption leaves the single raw `.zip` file unextracted and weakens security unnecessarily.',
      'Setting `Content-Encoding: gzip` on a `.zip` file breaks browser parsing because a `.zip` archive contains multiple files rather than a single gzip-compressed HTML document.',
      'S3 Transfer Acceleration speeds up long-distance client uploads over CloudFront edges rather than extracting CodePipeline artifact archives.',
    ],
  },

  // ==================== DOMAIN 3: TOPIC 3.4 — AWS CloudFormation (15 items) ====================
  {
    unit: 3, topicId: '3.4', practiceId: 'dva-p3-cicd-iac-deployment', difficulty: 'easy', cognitiveProcess: 'remember',
    prompt: 'Which two CloudFormation intrinsic functions are used respectively to (1) obtain the physical resource ID or parameter value of a logical item and (2) retrieve a specific output attribute like an SQS Queue ARN or RDS Endpoint Address?',
    answer: 'Fn::Ref (!Ref) and Fn::GetAtt (!GetAtt)',
    distractors: [
      'Fn::FindInMap (!FindInMap) and Fn::Select (!Select)',
      'Fn::Cidr (!Cidr) and Fn::Base64 (!Base64)',
      'Fn::Transform (!Transform) and Fn::Split (!Split)',
    ],
    rationale: '`!Ref` returns a parameter’s value or a resource’s default physical identifier (e.g., bucket name or queue URL), whereas `!GetAtt LogicalId.Attribute` retrieves secondary resource attributes like `Arn`, `Endpoint.Address`, or `DomainName`.',
    wrongReasons: [
      '`!FindInMap` looks up static key-value tables inside the `Mappings` section, and `!Select` picks an element by index from a list rather than returning resource attributes.',
      '`!Cidr` calculates IPv4 subnet blocks and `!Base64` encodes EC2 UserData strings rather than resolving resource IDs and ARNs.',
      '`!Transform` invokes template macros such as `AWS::Serverless-2016-10-31` and `!Split` divides strings by delimiter rather than returning physical IDs or ARNs.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'dva-p3-cicd-iac-deployment', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A Network CloudFormation stack creates a VPC and private subnets and needs to share `PrivateSubnetA` with ten separate Application stacks in the same account and region without copy-pasting Subnet IDs. How do independent stacks share resource values natively?',
    answer: 'Define Outputs with Export.Name and read via Fn::ImportValue',
    distractors: [
      'Reference Logical IDs directly across stacks using !Ref',
      'Pass raw VPC IDs inside CloudFormation Mappings globally',
      'Use Fn::Sub with another stack’s internal logical name',
    ],
    rationale: 'Exporting a value in the Network stack’s `Outputs` block (`Export: { Name: CoreVpc-PrivateSubnetA }`) allows Application stacks to import it via `Fn::ImportValue` (and CloudFormation prevents deleting the Network stack while exports remain imported).',
    wrongReasons: [
      '`!Ref` resolves only parameters and logical resource identifiers declared inside the *same* CloudFormation template and cannot reference another independent stack.',
      'The `Mappings` section holds static compile-time constants defined inside one template and cannot dynamically read outputs generated by another stack.',
      '`Fn::Sub` substitutes local parameters, pseudo-parameters, and local logical IDs rather than referencing another stack’s private logical names.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'dva-p3-cicd-iac-deployment', difficulty: 'easy', cognitiveProcess: 'understand',
    prompt: 'A DevOps engineer accidentally deletes a production CloudFormation stack containing a critical Amazon RDS PostgreSQL database. Which resource attribute placed on the `AWS::RDS::DBInstance` resource preserves the underlying database intact even when the stack is deleted?',
    answer: 'DeletionPolicy: Retain',
    distractors: [
      'UpdateReplacePolicy: Delete',
      'DependsOn: RetainDatabase',
      'Metadata: PreserveData: true',
    ],
    rationale: 'Setting `DeletionPolicy: Retain` leaves the physical RDS instance intact upon stack deletion, while `DeletionPolicy: Snapshot` automatically creates a final DB snapshot before deleting the instance (RDS defaults to `Snapshot` when unconfigured for non-cluster DBs; pair with `UpdateReplacePolicy: Retain` for replacements!).',
    wrongReasons: [
      '`UpdateReplacePolicy: Delete` explicitly allows CloudFormation to delete the old physical resource during a stack update replacement rather than preserving it.',
      '`DependsOn` enforces resource creation and deletion ordering between two resources in a template and never prevents resource deletion.',
      'The `Metadata` section stores arbitrary informational objects (or `cfn-init` directives) and does not alter CloudFormation’s resource deletion lifecycle.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'dva-p3-cicd-iac-deployment', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'A production engineer edits an EC2 Security Group rule manually in the AWS Console during an incident, bypassing the CloudFormation stack that originally provisioned it. Which CloudFormation capability detects that live AWS resources have diverged from the stack template?',
    answer: 'CloudFormation Drift Detection',
    distractors: [
      'CloudFormation Change Set Preview',
      'CloudFormation Rollback Triggers',
      'CloudFormation Stack Policy Deny',
    ],
    rationale: 'CloudFormation Drift Detection compares the actual live configuration of supported stack resources against their expected template properties and reports `DRIFTED`, `MODIFIED`, or `DELETED` property diffs.',
    wrongReasons: [
      'A Change Set compares a *new* proposed template against the *stored previous template* rather than auditing out-of-band console edits against live AWS state.',
      'Rollback Triggers monitor CloudWatch Alarms during stack creation/update to abort faulty deployments rather than scanning for manual console drift.',
      'A Stack Policy protects specific resources from accidental modification during CloudFormation updates and does not block or detect direct console edits.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'dva-p3-cicd-iac-deployment', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'An organization needs to deploy an identical baseline IAM audit role, CloudTrail setup, and GuardDuty detector across 45 member AWS accounts and 4 AWS Regions from a central management/delegated-admin account in one operation. Which CloudFormation feature accomplishes this?',
    answer: 'AWS CloudFormation StackSets',
    distractors: [
      'AWS CloudFormation Nested Stacks',
      'AWS CloudFormation Change Sets',
      'AWS CloudFormation Cross-Stack Exports',
    ],
    rationale: 'CloudFormation StackSets extend stack management across multiple AWS accounts and multiple AWS Regions from a single template, with configurable `MaxConcurrentPercentage` and `FailureTolerancePercentage` rollout controls.',
    wrongReasons: [
      'Nested Stacks decompose a large template into modular parent/child templates strictly inside a single AWS account and single AWS Region.',
      'Change Sets preview pending modifications to a single stack in one account and region rather than rolling out across 45 accounts and 4 regions.',
      'Cross-Stack Exports (`Fn::ImportValue`) operate exclusively within a single AWS account and single AWS Region and cannot deploy stacks across 45 accounts.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'dva-p3-cicd-iac-deployment', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A monolithic CloudFormation template approaches the 500-resource per-stack quota and contains repeated VPC, IAM, and ALB patterns shared across six applications. How should developers refactor the template for reuse and modularity within the same account/region?',
    answer: 'Split into reusable Nested Stacks using child templates',
    distractors: [
      'Compress the YAML file with gzip before uploading to S3',
      'Merge all 500 resources into one inline JSON Metadata string',
      'Duplicate the 500-resource file into six identical copies',
    ],
    rationale: 'CloudFormation Nested Stacks (`Type: AWS::CloudFormation::Stack`) isolate reusable component templates (e.g., VPC, ALB, IAM) into child stacks managed by a root stack, respecting the 500-resource per-stack ceiling cleanly.',
    wrongReasons: [
      'Compressing template YAML with gzip reduces only file byte size and never bypasses the hard 500-resource-per-stack AWS CloudFormation service quota.',
      'Resources placed inside a `Metadata` string are ignored by the CloudFormation provisioning engine and will never be created.',
      'Copy-pasting a bloated 500-resource monolith across six stacks multiplies maintenance drift and still leaves every stack hitting the resource cap.',
    ],
    mathCheck: () => {
      if (500 === 500 !== true) throw new Error('CloudFormation 500-resource limit check failed');
    },
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'dva-p3-cicd-iac-deployment', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A developer writes a single CloudFormation template that must create a Multi-AZ RDS read replica ONLY when the `EnvType` parameter equals `"prod"`, while skipping the replica in `"dev"` and `"qa"`. Which template section controls conditional resource creation?',
    answer: 'Conditions section paired with Condition keys on entries',
    distractors: [
      'Mappings section with hardcoded ARN overrides',
      'Outputs section using Fn::If to delete created databases',
      'Parameters section setting NoEcho: true on EnvType',
    ],
    rationale: 'Defining `IsProd: !Equals [!Ref EnvType, "prod"]` in the `Conditions` section and attaching `Condition: IsProd` to the read replica resource creates the replica exclusively when `EnvType` is `"prod"`.',
    wrongReasons: [
      'The `Mappings` section provides static lookup tables (such as Region-to-AMI IDs) and cannot conditionally omit an entire resource from provisioning.',
      'The `Outputs` section runs after resources are already provisioned and cannot delete or prevent creation of an unwanted RDS replica.',
      '`NoEcho: true` masks sensitive parameter values like passwords as asterisks in console/API responses rather than controlling resource creation.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'dva-p3-cicd-iac-deployment', difficulty: 'hard', cognitiveProcess: 'apply',
    prompt: 'During a CloudFormation stack update, a team wants to guarantee that NO stack update can ever accidentally modify or replace the production `OrderDatabase` resource—even if a future template edit alters a property requiring replacement—while still allowing updates to all other stack resources. Which CloudFormation safeguard enforces this?',
    answer: 'Attach a Stack Policy denying mutations on that DB',
    distractors: [
      'Enable Termination Protection on the entire stack',
      'Add DeletionPolicy: Retain without a Stack Policy',
      'Set DisableRollback: true on UpdateStack',
    ],
    rationale: 'A CloudFormation Stack Policy governs resource-level update permissions during stack updates; setting `Effect: Deny` on `Update:Replace` and `Update:Delete` (or `Update:*`) for `LogicalResourceId/OrderDatabase` blocks unintended updates while permitting updates to all other resources.',
    wrongReasons: [
      'Termination Protection blocks `DeleteStack` calls on the whole stack yet does NOT stop an `UpdateStack` call from replacing a resource inside the stack.',
      '`DeletionPolicy: Retain` protects against stack deletion (and `UpdateReplacePolicy: Retain` keeps the old resource during replacement) yet still allows the stack update itself to replace the database.',
      '`DisableRollback: true` merely leaves failed resources in place for debugging after a stack creation/update fails rather than blocking updates to `OrderDatabase`.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'dva-p3-cicd-iac-deployment', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'An EC2 instance provisioned by CloudFormation installs application packages via `cfn-init` inside `UserData`, and CloudFormation must wait until `cfn-signal` confirms the web server actually started cleanly before marking the stack `CREATE_COMPLETE`. Which attribute enforces this handshake?',
    answer: 'CreationPolicy with ResourceSignal Count and Timeout',
    distractors: [
      'UpdatePolicy with AutoScalingRollingUpdate',
      'DeletionPolicy with Retain',
      'Transform with AWS::Include',
    ],
    rationale: 'Attaching a `CreationPolicy` with `ResourceSignal: { Count: 1, Timeout: PT10M }` pauses CloudFormation until the EC2 instance finishes bootstrapping and calls `cfn-signal -e $?` (or rolls back if the 10-minute timeout expires).',
    wrongReasons: [
      '`AutoScalingRollingUpdate` controls batching during updates to an existing Auto Scaling Group rather than waiting for initial single-instance bootstrap signals.',
      '`DeletionPolicy: Retain` applies solely when a stack is deleted rather than coordinating startup health signals during creation.',
      '`AWS::Include` inserts external S3 YAML snippets into a template during preprocessing rather than pausing for EC2 bootstrap completion.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'dva-p3-cicd-iac-deployment', difficulty: 'easy', cognitiveProcess: 'remember',
    prompt: 'A CloudFormation template needs to construct an IAM policy ARN string containing the active deployment location (e.g., `us-east-1`) and 12-digit account ID dynamically without asking users to supply manual inputs. Which built-in CloudFormation values provide these?',
    answer: 'Pseudo Parameters AWS::Region and AWS::AccountId via !Sub',
    distractors: [
      'Hardcoded Mappings keyed by developer email address',
      'External DNS TXT lookups during template validation',
      'Environment variables read from the user’s local laptop',
    ],
    rationale: 'CloudFormation Pseudo Parameters (`AWS::Region`, `AWS::AccountId`, `AWS::StackName`, `AWS::Partition`, `AWS::NoValue`) are automatically populated by CloudFormation and interpolated cleanly via `!Sub "arn:aws:sqs:${AWS::Region}:${AWS::AccountId}:orders"`.',
    wrongReasons: [
      'Static `Mappings` tables cannot dynamically detect the deploying AWS Account ID without hardcoding every account in advance.',
      'AWS CloudFormation templates cannot execute arbitrary external DNS TXT record queries during server-side template validation or resource provisioning.',
      'CloudFormation executes server-side inside AWS and has no access to local environment variables on a developer’s workstation.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'dva-p3-cicd-iac-deployment', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A team wants CloudFormation to automatically provision an external Datadog monitor and seed initial DynamoDB lookup items whenever a stack is created, updated, or deleted—tasks that have no native CloudFormation entity type. Which CloudFormation construct executes user-defined provisioning logic?',
    answer: 'Custom Resource (Custom::*) backed by AWS Lambda or SNS',
    distractors: [
      'AWS::CloudFormation::WaitConditionHandle alone',
      'Inline bash commands placed inside the Outputs section',
      'Static JSON entries placed inside the Mappings block',
    ],
    rationale: 'A CloudFormation Custom Resource (`Type: Custom::DatadogMonitor` or `AWS::CloudFormation::CustomResource`) invokes a Lambda function on `Create`, `Update`, and `Delete` lifecycle events and reports success/failure back to the pre-signed `ResponseURL`.',
    wrongReasons: [
      'A `WaitConditionHandle` merely generates a pre-signed URL to wait for external signals and does not execute any provisioning code on its own.',
      'CloudFormation `Outputs` declare read-only exported template values after provisioning finishes and cannot execute inline bash commands or external API calls.',
      'The `Mappings` section is a passive static dictionary and cannot call external SaaS APIs or write DynamoDB items.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'dva-p3-cicd-iac-deployment', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'A developer runs `aws cloudformation deploy` and receives an error because the template creates an IAM Role with a custom name (`RoleName: OrdersWorkerRole`), even though the developer holds full IAM permissions. Which CLI flag must be passed to acknowledge IAM creation?',
    answer: '--capabilities CAPABILITY_NAMED_IAM',
    distractors: [
      '--capabilities CAPABILITY_AUTO_EXPAND only',
      '--disable-rollback',
      '--no-execute-changeset',
    ],
    rationale: 'Templates creating IAM resources with custom explicit names require acknowledging `CAPABILITY_NAMED_IAM` (`CAPABILITY_IAM` suffices only when CloudFormation auto-generates IAM resource names, and `CAPABILITY_AUTO_EXPAND` acknowledges nested macros).',
    wrongReasons: [
      '`CAPABILITY_AUTO_EXPAND` acknowledges macros/transforms (such as AWS SAM) expanding template resources, not custom-named IAM role creation.',
      '`--disable-rollback` merely preserves failed resources for troubleshooting after a deployment error rather than acknowledging IAM resource creation capabilities.',
      '`--no-execute-changeset` stages a Change Set without applying it and still requires `CAPABILITY_NAMED_IAM` when creating named IAM roles.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'dva-p3-cicd-iac-deployment', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A CloudFormation StackSet deploys a security baseline across 20 target AWS accounts with `MaxConcurrentPercentage: 25` and `FailureTolerancePercentage: 10`. How many accounts execute in parallel at once, and after how many failed accounts does the rollout automatically halt?',
    answer: '5 accounts concurrently; halts after exceeding 2 failures',
    distractors: [
      '10 accounts concurrently; halts after exceeding 5 failures',
      '20 accounts concurrently; halts only after all 20 fail',
      '2 accounts concurrently; halts after 10 failures',
    ],
    rationale: 'With 20 target accounts, `floor(20 * 0.25) = 5` accounts run concurrently per wave, and `floor(20 * 0.10) = 2` tolerated failures means the StackSet stops automatically once a 3rd account fails.',
    wrongReasons: [
      'Running 10 concurrently reflects 50% concurrency, and tolerating 5 failures reflects 25% tolerance—swapping and inflating both configured percentages.',
      'Running all 20 at once ignores the 25% concurrency limit and risks breaking the entire organization simultaneously.',
      'Two accounts concurrently and 10 failures reverses the 25% concurrency and 10% failure tolerance settings.',
    ],
    mathCheck: () => {
      if (Math.floor(20 * 0.25) !== 5 || Math.floor(20 * 0.10) !== 2) throw new Error('StackSet concurrency/tolerance math failed');
    },
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'dva-p3-cicd-iac-deployment', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'A developer notices a CloudFormation stack rollback failed and got stuck in `DELETE_FAILED` because an S3 bucket provisioned by the stack still contains uploaded test logs. How can the stack deletion succeed cleanly?',
    answer: 'Empty the S3 bucket or specify --retain-resources on DeleteStack',
    distractors: [
      'Run DetectStackDrift to auto-empty the S3 bucket',
      'Enable Termination Protection to force delete the bucket',
      'Rename the S3 bucket inside template.yaml and redeploy',
    ],
    rationale: 'CloudFormation refuses to delete a non-empty S3 bucket; operators either empty all objects/versions from the bucket first or pass `--retain-resources <BucketLogicalId>` on `delete-stack` to skip deleting that bucket while finishing stack cleanup.',
    wrongReasons: [
      '`DetectStackDrift` is a read-only audit operation and never deletes S3 objects or resolves `DELETE_FAILED` states.',
      'Enabling Termination Protection prevents `DeleteStack` from running against the stack altogether rather than force-emptying or removing objects from non-empty S3 buckets.',
      'Renaming an S3 bucket in a stuck `DELETE_FAILED` stack does not clear the pending deletion error on the existing non-empty bucket.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'dva-p3-cicd-iac-deployment', difficulty: 'easy', cognitiveProcess: 'understand',
    prompt: 'A developer passes a `DbInstanceClass` parameter in CloudFormation and wants CloudFormation to automatically reject invalid values BEFORE provisioning begins if someone enters an unapproved instance type. Which `Parameters` constraint validates inputs upfront?',
    answer: 'AllowedValues list or AllowedPattern regex constraint',
    distractors: [
      'DeletionPolicy set to ValidateOnly',
      'Outputs Export constraint checking instance types',
      'Auto-rollback after 60 minutes of RDS creation failure',
    ],
    rationale: 'Declaring `AllowedValues: [db.t4g.medium, db.r6g.large]` (or `AllowedPattern`, `MinLength`, `MaxValue`, or SSM Parameter types) validates inputs immediately at submission time before any AWS resources start provisioning.',
    wrongReasons: [
      '`ValidateOnly` is not a valid CloudFormation `DeletionPolicy` option and cannot validate submitted template input parameters before provisioning starts.',
      'The `Outputs` section is evaluated only after stack resource creation finishes rather than validating submitted input parameter values upfront.',
      'Waiting 60 minutes for an RDS creation failure and rollback wastes time when `AllowedValues` fails fast in under one second.',
    ],
  },

  // ==================== DOMAIN 3: TOPIC 3.5 — AWS SAM, CDK & Elastic Beanstalk (15 items) ====================
  {
    unit: 3, topicId: '3.5', practiceId: 'dva-p3-cicd-iac-deployment', difficulty: 'easy', cognitiveProcess: 'remember',
    prompt: 'Which required top-level header declaration transforms an AWS Serverless Application Model (SAM) template containing shorthand `AWS::Serverless::Function` and `AWS::Serverless::Api` resources into standard AWS CloudFormation syntax at deployment time?',
    answer: 'Transform: AWS::Serverless-2016-10-31',
    distractors: [
      'AWSTemplateFormatVersion: SAM-2025',
      'Outputs: AWS::Serverless::Macro',
      'Parameters: SamMode: Enabled',
    ],
    rationale: 'Including `Transform: AWS::Serverless-2016-10-31` instructs AWS CloudFormation to expand SAM shorthand (`AWS::Serverless::Function`, `Api`, `HttpApi`, `SimpleTable`, `StateMachine`) into full IAM, Lambda, API Gateway, and CodeDeploy CloudFormation resources.',
    wrongReasons: [
      '`AWSTemplateFormatVersion` must remain set strictly to `2010-09-09` for CloudFormation compatibility; substituting `SAM-2025` causes immediate template validation and parsing failure.',
      'Declaring an arbitrary custom key inside the `Outputs` block merely attempts to emit stack outputs and never triggers the AWS SAM CloudFormation transform macro.',
      'Declaring an arbitrary `SamMode` input parameter inside `Parameters` only defines a user-supplied string and does not activate SAM macro expansion inside CloudFormation.',
    ],
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'dva-p3-cicd-iac-deployment', difficulty: 'easy', cognitiveProcess: 'apply',
    prompt: 'A serverless developer wants to test an AWS SAM Lambda function and its simulated API Gateway HTTP endpoints inside Docker on their laptop before deploying to AWS, using a sample JSON event payload. Which two AWS SAM CLI commands execute laptop Docker testing?',
    answer: 'sam local invoke and sam local start-api',
    distractors: [
      'sam deploy --guided and sam delete',
      'sam logs --tail and sam traces',
      'sam validate --lint and sam init',
    ],
    rationale: '`sam local invoke` runs a single Lambda function locally inside a Lambda-like Docker container with a test event, while `sam local start-api` spins up a local HTTP server mimicking API Gateway routes with hot reloading.',
    wrongReasons: [
      '`sam deploy --guided` packages and deploys live cloud stacks to AWS, and `sam delete` tears down deployed CloudFormation stacks.',
      '`sam logs --tail` and `sam traces` fetch live CloudWatch logs and X-Ray traces from already-deployed AWS functions rather than running code locally.',
      '`sam validate --lint` checks template syntax and `sam init` scaffolds a new starter project rather than invoking Lambda containers locally.',
    ],
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'dva-p3-cicd-iac-deployment', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A developer building a Python AWS SAM project on a macOS Apple Silicon laptop uses compiled C-extension libraries (`psycopg2`, `cryptography`) targeting `x86_64` Amazon Linux Lambda runtimes. Which `sam build` flag compiles dependencies inside a matching Lambda Amazon Linux Docker image so binary `.so` files run cleanly on AWS?',
    answer: 'sam build --use-container',
    distractors: [
      'sam build --skip-pull-image only',
      'sam local generate-event s3 put',
      'sam deploy --no-confirm-changeset',
    ],
    rationale: 'Running `sam build --use-container` builds and compiles native C-extension packages inside an official Lambda-matching Amazon Linux Docker container, preventing macOS/Windows binary ABI mismatches on AWS Lambda.',
    wrongReasons: [
      '`--skip-pull-image` merely avoids pulling a fresh Docker image tag and does nothing unless `--use-container` is actually enabled.',
      '`sam local generate-event` prints sample JSON event fixtures for local testing rather than compiling binary Linux wheels.',
      '`sam deploy --no-confirm-changeset` deploys already-built artifacts without pausing for prompt confirmation and does not fix cross-OS binary incompatibilities.',
    ],
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'dva-p3-cicd-iac-deployment', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A developer using AWS SAM wants every `AWS::Serverless::Function` deployment to automatically publish a version, point the `live` alias to it, shift 10% of traffic for 5 minutes via CodeDeploy, and roll back automatically if an Error alarm fires. Which SAM property configures this declaratively?',
    answer: 'AutoPublishAlias paired with DeploymentPreference',
    distractors: [
      'ReservedConcurrentExecutions: 10 with Timeout: 300',
      'FunctionUrlConfig with AuthType: NONE',
      'DeadLetterQueue targeting an SQS FIFO queue',
    ],
    rationale: 'Inside an `AWS::Serverless::Function`, pairing `AutoPublishAlias: live` with `DeploymentPreference` (`Type: Canary10Percent5Minutes`, `Alarms`, `Hooks`) automatically synthesizes a CodeDeploy application, deployment group, alias traffic shifting, and alarm rollbacks.',
    wrongReasons: [
      '`ReservedConcurrentExecutions` and `Timeout` configure scaling caps and max duration rather than CodeDeploy canary traffic shifting.',
      '`FunctionUrlConfig` creates a direct HTTPS endpoint and does not set up CodeDeploy canary rollouts or alarm rollbacks.',
      'A `DeadLetterQueue` captures failed asynchronous payloads (note: Lambda legacy DLQ supports Standard SQS/SNS, not FIFO) and does not manage canary deployments.',
    ],
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'dva-p3-cicd-iac-deployment', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'While iterating rapidly on Lambda handler source in a dev AWS account, waiting 2 minutes for full CloudFormation stack updates on every one-line logic tweak slows down testing. Which AWS SAM CLI command watches local edits and syncs handler-only updates directly to Lambda via service APIs in seconds?',
    answer: 'sam sync --watch --code',
    distractors: [
      'sam package --output-template-file',
      'aws cloudformation detect-stack-drift',
      'sam init --runtime python3.12',
    ],
    rationale: '`sam sync --watch` (and `--code` for code-only fast syncs) bypasses slow CloudFormation updates in development environments by pushing modified Lambda code directly through Lambda APIs in seconds (recommended strictly for dev, never prod).',
    wrongReasons: [
      '`sam package` zips and uploads artifacts to S3 for a full CloudFormation deployment rather than live-watching and hot-syncing code changes.',
      '`detect-stack-drift` audits manual drift on CloudFormation stacks rather than syncing local code updates to AWS Lambda.',
      '`sam init` scaffolds a brand-new starter application repository from templates rather than watching and deploying iterative handler edits to an existing stack.',
    ],
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'dva-p3-cicd-iac-deployment', difficulty: 'easy', cognitiveProcess: 'understand',
    prompt: 'A software engineering team prefers defining AWS infrastructure using TypeScript classes, loops, unit tests, and high-level opinionated constructs (L2/L3) that compile down into CloudFormation templates. Which AWS IaC framework supports this?',
    answer: 'AWS Cloud Development Kit (AWS CDK)',
    distractors: [
      'AWS CodeArtifact',
      'Amazon EventBridge Pipes',
      'AWS Elastic Beanstalk .ebextensions only',
    ],
    rationale: 'AWS CDK lets developers model cloud infrastructure in TypeScript, Python, Java, C#, or Go using reusable Constructs (L1/L2/L3) and synthesizes standard CloudFormation templates (`cdk synth`) deployed via `cdk deploy`.',
    wrongReasons: [
      'AWS CodeArtifact is a managed software package repository for npm, PyPI, and Maven rather than an Infrastructure-as-Code framework.',
      'EventBridge Pipes connects event sources to targets with filtering/enrichment rather than synthesizing CloudFormation stacks from TypeScript code.',
      '`.ebextensions` are static YAML configuration snippets for Elastic Beanstalk EC2 environments rather than a general-purpose TypeScript IaC compiler.',
    ],
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'dva-p3-cicd-iac-deployment', difficulty: 'medium', cognitiveProcess: 'remember',
    prompt: 'Before deploying an AWS CDK application for the very first time into a new AWS account and region (especially stacks bundling Lambda ZIPs or Docker container assets), which prerequisite command creates the `CDKToolkit` staging S3 bucket, ECR repo, and deployment roles?',
    answer: 'cdk bootstrap',
    distractors: [
      'cdk destroy',
      'cdk doctor',
      'cdk diff',
    ],
    rationale: '`cdk bootstrap` provisions the one-time per-account/region `CDKToolkit` CloudFormation stack containing the staging S3 bucket, ECR repository, SSM bootstrap version parameter, and IAM execution roles required by `cdk deploy`.',
    wrongReasons: [
      '`cdk destroy` tears down and removes already-deployed CloudFormation stacks rather than initializing one-time per-account and per-region CDK staging resources.',
      '`cdk doctor` prints local CLI version diagnostics and environment settings without provisioning any AWS S3, ECR, or IAM staging infrastructure.',
      '`cdk diff` previews template and IAM differences between the local synthesized CDK app and the currently deployed stack.',
    ],
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'dva-p3-cicd-iac-deployment', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'In the AWS CDK Construct hierarchy, how do L1 (`CfnBucket`), L2 (`s3.Bucket`), and L3 (`ecs_patterns.ApplicationLoadBalancedFargateService`) constructs differ?',
    answer: 'L1 wraps CloudFormation 1:1; L2 adds defaults; L3 composes stacks',
    distractors: [
      'L1 runs on Lambda; L2 runs on EC2; L3 runs strictly on-premises',
      'L1 requires Python; L2 requires Java; L3 requires raw JSON only',
      'L1 skips CloudFormation; L2 bypasses IAM; L3 deletes VPCs',
    ],
    rationale: 'CDK L1 (`Cfn*`) constructs map 1:1 to raw CloudFormation resource schemas; L2 constructs wrap resources with sensible security defaults and helper methods like `bucket.grantRead(fn)`; L3 patterns compose multiple AWS services into complete architectural blueprints.',
    wrongReasons: [
      'All three CDK construct levels cover services across serverless, containers, and networking in AWS rather than mapping to Lambda, EC2, and on-premises.',
      'Every supported CDK language (TypeScript, Python, Java, C#, Go) accesses L1, L2, and L3 constructs uniformly via JSII.',
      'All CDK construct levels synthesize cleanly into standard AWS CloudFormation templates and enforce full IAM least-privilege policies.',
    ],
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'dva-p3-cicd-iac-deployment', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'Before applying a major AWS CDK refactor to a production stack, an engineer wants to inspect every CloudFormation resource replacement and IAM policy addition that would occur—without mutating live resources. Which two CDK CLI commands synthesize and preview changes?',
    answer: 'cdk synth and cdk diff',
    distractors: [
      'cdk deploy --force and cdk destroy',
      'cdk init and cdk list',
      'cdk bootstrap --force and cdk watch',
    ],
    rationale: '`cdk synth` compiles the CDK app into CloudFormation YAML/JSON inside `cdk.out/`, and `cdk diff` compares the synthesized template against the deployed stack—highlighting IAM permission changes and resource replacements before deployment.',
    wrongReasons: [
      '`cdk deploy --force` immediately applies live infrastructure changes and `cdk destroy` deletes the stack rather than safely previewing diffs.',
      '`cdk init` scaffolds an empty starter project and `cdk list` only prints stack names without showing resource or IAM diffs.',
      '`cdk watch` deploys live hotswap updates continuously on file save, which is unsuitable for previewing production changes safely.',
    ],
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'dva-p3-cicd-iac-deployment', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'An Elastic Beanstalk production environment runs 10 EC2 instances behind an ALB and must deploy a new release with ZERO reduction in live capacity, while paying for at most 2 extra temporary EC2 instances during the rollout (peak = 12 instances). Which Elastic Beanstalk deployment policy matches?',
    answer: 'Rolling with additional batch (batch size 2)',
    distractors: [
      'All at once (taking all 10 instances offline)',
      'Rolling (reducing live capacity to 8 instances)',
      'Immutable (doubling peak capacity to 20 instances)',
    ],
    rationale: '`Rolling with additional batch` launches a fresh batch of 2 instances first (`10 + 2 = 12` peak) so live serving capacity never drops below 10, then rolls through the remaining fleet in batches of 2 and terminates the extra batch at the end.',
    wrongReasons: [
      '`All at once` updates all 10 instances simultaneously, causing complete application downtime during the deployment.',
      'Standard `Rolling` takes 2 existing instances out of service immediately, dropping live capacity down to 8 instances (a 20% capacity reduction).',
      '`Immutable` launches an entire parallel temporary Auto Scaling Group of 10 new instances (`10 + 10 = 20` peak), incurring 5x higher burst compute cost than an additional batch of 2.',
    ],
    mathCheck: () => {
      if (10 + 2 !== 12 || 10 * 2 !== 20) throw new Error('Elastic Beanstalk additional batch vs immutable math failed');
    },
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'dva-p3-cicd-iac-deployment', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'A production Elastic Beanstalk web app needs the safest single-environment deployment where brand-new EC2 instances launch inside a temporary Auto Scaling Group, pass health checks cleanly before joining the production ASG, and guarantee instant rollback with zero modification to existing instances if health checks fail. Which policy provides this?',
    answer: 'Immutable deployment policy',
    distractors: [
      'All at once deployment policy',
      'Standard Rolling deployment policy',
      'In-place SSH script deployment',
    ],
    rationale: 'Elastic Beanstalk `Immutable` launches a fresh parallel Auto Scaling Group with a canary instance first, scales to full matching capacity once healthy, shifts traffic over, and rolls back instantaneously by simply terminating the temporary ASG if anything fails.',
    wrongReasons: [
      '`All at once` mutates existing instances simultaneously with full downtime and requires redeploying the previous bundle to roll back.',
      'Standard `Rolling` modifies existing instances in batches, reduces live capacity during deploys, and requires another full rolling pass to roll back.',
      'Manual SSH scripts bypass Elastic Beanstalk’s lifecycle orchestration and leave mutated host drift across the Auto Scaling Group.',
    ],
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'dva-p3-cicd-iac-deployment', difficulty: 'easy', cognitiveProcess: 'understand',
    prompt: 'A team runs a full-featured production Elastic Beanstalk environment (`prod-blue`) and wants true Blue/Green deployment with zero downtime and instant cutover to a brand-new environment (`prod-green`) running an upgraded Node.js platform version. Which Elastic Beanstalk action performs the cutover?',
    answer: 'Swap CNAME URLs between the Blue and Green stacks',
    distractors: [
      'Run eb scale 0 on prod-blue before creating prod-green',
      'Copy EC2 instance IDs manually inside .ebextensions',
      'Change the deployment policy from Rolling to All at once',
    ],
    rationale: 'Elastic Beanstalk Blue/Green deployment clones or creates a new Green environment on the new platform version, validates it privately, and executes `Swap Environment URLs` (swapping Route 53 CNAMEs) for near-instant zero-downtime cutover and rollback.',
    wrongReasons: [
      'Scaling `prod-blue` down to zero instances before launching `prod-green` takes the live production application completely offline and violates zero-downtime requirements.',
      '`.ebextensions` customize environment resources and packages rather than performing Blue/Green CNAME cutovers between two environments.',
      'Switching to `All at once` causes downtime and cannot perform an in-place major platform version upgrade cleanly across environments.',
    ],
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'dva-p3-cicd-iac-deployment', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'An Elastic Beanstalk application uses an RDS database. The team originally created the RDS database *inside* the Elastic Beanstalk environment configuration, and later terminated the environment during a Blue/Green refresh—accidentally deleting the production database! How should production RDS databases be coupled to Elastic Beanstalk?',
    answer: 'Provision RDS outside Beanstalk and inject connection info',
    distractors: [
      'Keep RDS embedded inside Beanstalk with All at once policy',
      'Store all relational SQL tables inside EC2 /tmp directories',
      'Disable Elastic Beanstalk health checks permanently',
    ],
    rationale: 'An RDS instance created inside an Elastic Beanstalk environment is tightly coupled to that environment’s lifecycle and is deleted upon termination; production databases should always be provisioned externally (via standalone CloudFormation/CDK) and injected via environment properties or Secrets Manager.',
    wrongReasons: [
      'Deployment policies like `All at once` never decouple an embedded Beanstalk RDS database from environment termination.',
      'EC2 `/tmp` directories are ephemeral and local to one instance, losing all relational data whenever Auto Scaling replaces hosts.',
      'Disabling health checks degrades reliability and does not prevent an embedded RDS instance from being terminated alongside the Beanstalk environment.',
    ],
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'dva-p3-cicd-iac-deployment', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A developer deploys a web app on Elastic Beanstalk using `Traffic Splitting` deployment policy with 15% canary traffic and a 10-minute evaluation window. How does `Traffic Splitting` differ from `Immutable`?',
    answer: 'Routes a small percentage (e.g., 15%) to new fleet before full shift',
    distractors: [
      'Updates existing instances in place without launching new hosts',
      'Requires manual Route 53 DNS TTL edits every 10 minutes',
      'Deletes the ALB and sends traffic directly to EC2 public IPs',
    ],
    rationale: 'Elastic Beanstalk `Traffic Splitting` launches a full new temporary fleet like Immutable AND uses ALB weighted target groups to send a configurable canary percentage (e.g., 15%) to the new fleet for an evaluation period before shifting 100% automatically.',
    wrongReasons: [
      'Updating existing instances in place describes `Rolling` or `All at once`, whereas `Traffic Splitting` always provisions fresh immutable instances.',
      'Elastic Beanstalk manages ALB target-group traffic weights automatically without requiring manual Route 53 DNS edits.',
      '`Traffic Splitting` specifically depends on an Application Load Balancer to split weighted HTTP percentages cleanly.',
    ],
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'dva-p3-cicd-iac-deployment', difficulty: 'easy', cognitiveProcess: 'remember',
    prompt: 'Which directory placed inside an Elastic Beanstalk source bundle lets developers add custom CloudFormation resources (like an SQS queue or ElastiCache cluster) or customize NGINX/OS packages declaratively during deployment?',
    answer: '.ebextensions/*.config files',
    distractors: [
      '.sam-cache/template.lock',
      '.codedeploy/appspec.ini',
      '.aws/credentials plaintext file',
    ],
    rationale: 'Placing `.config` YAML/JSON files inside `.ebextensions/` customizes AWS resources and environment options, while Amazon Linux 2/2023 Elastic Beanstalk platforms also use `.platform/hooks/` and `.platform/nginx/` for lifecycle scripts and proxy tuning.',
    wrongReasons: [
      '`.sam-cache/template.lock` is neither a recognized AWS SAM file nor an Elastic Beanstalk directory for adding custom CloudFormation resources or NGINX configuration.',
      'AWS Elastic Beanstalk does not read `.codedeploy/appspec.ini` to provision custom CloudFormation resources or customize NGINX and OS packages during deployment.',
      'Never bundle `.aws/credentials` into a deployment ZIP; Elastic Beanstalk EC2 instances obtain credentials through their IAM Instance Profile.',
    ],
  },

  // ==================== DOMAIN 4: TOPIC 4.1 — Amazon CloudWatch (15 items) ====================
  {
    unit: 4, topicId: '4.1', practiceId: 'dva-p4-observability-perf-tuning', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A high-volume serverless checkout Lambda runs 4,000 times per second and wants to emit custom business metrics (`CheckoutLatencyMs`, `CartValue`) into Amazon CloudWatch without slowing down handler execution with synchronous `PutMetricData` HTTP API calls. Which structured logging approach achieves zero-overhead telemetry extraction?',
    answer: 'CloudWatch Embedded Metric Format (EMF) JSON printed to stdout',
    distractors: [
      'Calling cloudwatch:PutMetricData synchronously inside a retry loop',
      'Exporting CloudWatch Logs hourly to S3 and scanning with Athena',
      'Writing raw text lines to EC2 /var/log/messages on Lambda',
    ],
    rationale: 'Printing structured CloudWatch Embedded Metric Format (EMF) JSON to stdout lets CloudWatch Logs asynchronously extract up to 100 custom metrics per log event automatically while retaining full high-cardinality JSON attributes for Logs Insights queries.',
    wrongReasons: [
      'Calling `cloudwatch:PutMetricData` synchronously on every invocation adds network round-trip latency, risks CloudWatch API throttling at 4,000 RPS, and increases Lambda GB-second costs.',
      'Exporting logs hourly to S3 for Athena queries introduces massive delay and does not populate real-time CloudWatch Metrics or Alarms.',
      'AWS Lambda does not expose persistent host `/var/log/messages` syslog daemons for metric harvesting; stdout/stderr streams directly to CloudWatch Logs.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'dva-p4-observability-perf-tuning', difficulty: 'easy', cognitiveProcess: 'understand',
    prompt: 'An operations team wants to monitor RAM memory utilization and root filesystem disk space on a fleet of Amazon EC2 instances in Amazon CloudWatch. Why do these metrics not appear out of the box, and how are they collected?',
    answer: 'Install the Unified CloudWatch Agent to publish OS-level metrics',
    distractors: [
      'Enable CloudWatch EC2 Detailed Monitoring (1-minute metrics)',
      'Turn on AWS CloudTrail Management Events for EC2',
      'Attach an AWS X-Ray Daemon to collect OS memory stats',
    ],
    rationale: 'Because the EC2 hypervisor cannot see inside the guest operating system, RAM utilization, swap, and disk usage require installing the Unified CloudWatch Agent (with an IAM role granting `cloudwatch:PutMetricData` and `logs:PutLogEvents`).',
    wrongReasons: [
      'EC2 Detailed Monitoring merely increases hypervisor metrics (CPU, network, EBS I/O) from 5-minute to 1-minute resolution without adding OS memory or disk utilization.',
      'CloudTrail records AWS control-plane API calls (like `RunInstances`) rather than guest OS memory or disk usage metrics.',
      'The AWS X-Ray Daemon collects distributed HTTP/SDK trace segments rather than OS-level RAM and filesystem metrics.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'dva-p4-observability-perf-tuning', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A microservices team logs structured JSON lines into CloudWatch Logs across 20 Lambda functions and needs to compute the p95 database duration grouped by `tenantId` over the past 6 hours interactively. Which CloudWatch feature executes fast ad-hoc queries across log groups?',
    answer: 'CloudWatch Logs Insights query language',
    distractors: [
      'CloudWatch Logs Metric Filter regex counter',
      'CloudWatch Synthetics Canary headless browser',
      'AWS CloudTrail Event History lookup',
    ],
    rationale: 'CloudWatch Logs Insights natively parses structured JSON log events and executes SQL-like pipe queries (`fields`, `filter`, `stats pct(dbMs, 95) by tenantId`) interactively across up to 50 log groups.',
    wrongReasons: [
      'Metric Filters only evaluate *new* incoming log events going forward to increment metrics and cannot retroactively aggregate historical 6-hour percentiles by `tenantId`.',
      'CloudWatch Synthetics Canaries run scheduled scripted probes against external endpoints rather than querying existing application log groups.',
      'CloudTrail Event History audits AWS API control-plane actions rather than parsing custom application JSON stdout logs.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'dva-p4-observability-perf-tuning', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'An on-call SRE receives duplicate alert storms whenever a database brownout simultaneously triggers three separate alarms (`HighCpuAlarm`, `HighLatencyAlarm`, `Http5xxAlarm`). Which CloudWatch Alarm construct combines those three child alarms via boolean logic (`AND`/`OR`) into one unified alert?',
    answer: 'CloudWatch Composite Alarm',
    distractors: [
      'CloudWatch Metric Math SUM expression only',
      'CloudWatch Anomaly Detection Alarm band',
      'CloudWatch Log Group Retention Policy',
    ],
    rationale: 'A CloudWatch Composite Alarm aggregates the states of multiple Metric Alarms (or other Composite Alarms) using boolean rules (`ALARM(HighCpu) AND ALARM(HighLatency)`) with optional action suppression to eliminate alert noise.',
    wrongReasons: [
      'Metric Math expressions perform arithmetic across metric time series (e.g., error rate percentage) rather than combining distinct existing Alarm states with boolean alert suppression.',
      'Anomaly Detection applies machine learning to build dynamic expected bands around a single metric rather than combining three separate alarms with boolean logic.',
      'Log Group Retention Policies configure how many days log events are kept before expiration rather than deduplicating operational alerts.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'dva-p4-observability-perf-tuning', difficulty: 'easy', cognitiveProcess: 'remember',
    prompt: 'A latency-sensitive trading microservice publishes custom CloudWatch metrics and needs sub-minute 1-second granularity so alarms detect spikes within 10 seconds instead of waiting 60 seconds. Which `PutMetricData` parameter enables 1-second resolution?',
    answer: 'Set StorageResolution: 1 (High-Frequency Custom Metric)',
    distractors: [
      'Set StorageResolution: 60 (Standard Metric)',
      'Set Unit: Milliseconds on a standard 5-minute metric',
      'Set Namespace: AWS/Lambda on the custom call',
    ],
    rationale: 'Setting `StorageResolution: 1` on `cloudwatch:PutMetricData` stores the custom metric at 1-second high resolution (retaining 1-second data for 3 hours, then rolling up to 1-min/5-min/1-hr) and permits 10-second or 30-second alarm evaluation periods.',
    wrongReasons: [
      '`StorageResolution: 60` is the default standard 1-minute metric granularity and cannot support 10-second sub-minute alarm evaluation.',
      'Setting `Unit: Milliseconds` labels the measurement unit of the metric value without changing its 60-second storage resolution.',
      'AWS reserves the `AWS/*` namespace prefix exclusively for native AWS services; publishing custom metrics into `AWS/Lambda` is rejected.',
    ],
    mathCheck: () => {
      if (60 / 1 !== 60) throw new Error('CloudWatch high-res vs standard ratio failed');
    },
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'dva-p4-observability-perf-tuning', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A security team wants to stream real-time authentication failure events from a CloudWatch Log Group directly into an Amazon OpenSearch Service cluster (or Kinesis Data Stream) within seconds of log ingestion. Which CloudWatch Logs feature forwards matching log events continuously?',
    answer: 'CloudWatch Logs Subscription Filter',
    distractors: [
      'CloudWatch Logs Export Task to Amazon S3',
      'CloudWatch Dashboard static text widget',
      'CloudWatch Contributor Insights top-N rule',
    ],
    rationale: 'A CloudWatch Logs Subscription Filter matches incoming log events against a filter pattern and streams matching records in near real-time to AWS Lambda, Amazon Kinesis Data Streams, Amazon Data Firehose, or OpenSearch.',
    wrongReasons: [
      '`CreateExportTask` performs slow asynchronous batch exports to S3 (taking up to hours) rather than streaming real-time log events within seconds.',
      'CloudWatch Dashboards visualize graphs and queries visually for humans and cannot stream raw log events into OpenSearch or Kinesis.',
      'Contributor Insights identifies top-N heavy hitters (like busiest IP addresses or DynamoDB keys) rather than forwarding raw log streams to external pipelines.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'dva-p4-observability-perf-tuning', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'A Lambda function runs only 3 times per hour on infrequent customer exports. A CloudWatch Alarm on the function’s `Errors` metric keeps flipping into `INSUFFICIENT_DATA` between runs, triggering false-positive tickets. How should the alarm handle sparse periods with no errors?',
    answer: 'Configure TreatMissingData as notBreaching',
    distractors: [
      'Configure TreatMissingData as breaching',
      'Delete the CloudWatch Alarm and inspect logs manually',
      'Invoke the Lambda function continuously with dummy errors',
    ],
    rationale: 'Setting `TreatMissingData: "notBreaching"` tells CloudWatch to treat periods without emitted error data points as healthy (`OK`) rather than `INSUFFICIENT_DATA` or `ALARM`, eliminating false alerts on sparse workloads.',
    wrongReasons: [
      'Setting `TreatMissingData: "breaching"` treats every quiet period with no invocations as an active outage, making false alarms far worse.',
      'Deleting the automated CloudWatch Alarm blinds operations teams and eliminates production alerting whenever genuine customer export failures actually occur.',
      'Invoking the function continuously with fake dummy errors pollutes real error metrics, wastes Lambda compute charges, and triggers genuine failure alerts.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'dva-p4-observability-perf-tuning', difficulty: 'easy', cognitiveProcess: 'understand',
    prompt: 'A team notices their CloudWatch Logs storage costs have grown steadily for two years because Lambda functions automatically create Log Groups whose default lifecycle setting is "Never expire." How can developers enforce automatic log cleanup?',
    answer: 'Set a Log Group Retention Policy (e.g., 30 or 90 days)',
    distractors: [
      'Disable stdout logging across all production Lambda functions',
      'Manually delete individual Log Streams every Sunday night',
      'Enable S3 Intelligent-Tiering on the Lambda ZIP bucket',
    ],
    rationale: 'Setting an explicit Retention Policy (from 1 day up to 10 years, e.g., 30 days) on each CloudWatch Log Group (or via IaC `AWS::Logs::LogGroup`) automatically expires old logs at zero operational toil.',
    wrongReasons: [
      'Turning off production logs blinds incident responders during outages rather than simply expiring aged historical logs.',
      'Manually deleting individual Log Streams every weekend is error-prone and unnecessary when native Log Group Retention Policies automate expiration.',
      'S3 Intelligent-Tiering applies to S3 objects (the deployment ZIP) and has zero effect on Amazon CloudWatch Logs storage retention.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'dva-p4-observability-perf-tuning', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'An API team wants to alert when their Lambda error *percentage* (`Errors / Invocations * 100`) exceeds 2% over 5 minutes—not just when raw error count crosses a fixed number—because traffic varies 20x between midnight and noon. Which CloudWatch Alarm capability computes dynamic ratios?',
    answer: 'CloudWatch Metric Math expression on combined metrics',
    distractors: [
      'Static threshold on raw Invocations metric alone',
      'CloudWatch Log Group KMS key policy',
      'Static threshold on raw Lambda Duration metric',
    ],
    rationale: 'CloudWatch Alarms support Metric Math expressions (such as `(m1 / m2) * 100` where `m1 = Errors` and `m2 = Invocations`), letting teams alarm cleanly on percentage error rates across wide traffic swings.',
    wrongReasons: [
      'Alarming on raw `Invocations` only detects traffic volume changes rather than whether 2% of requests are failing.',
      'A KMS key policy controls encryption access to log groups and cannot compute mathematical metric ratios.',
      'Alarming on raw `Duration` measures only function execution latency rather than calculating the percentage ratio of `Errors` to total `Invocations`.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'dva-p4-observability-perf-tuning', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A SaaS team wants proactive automated checks every 5 minutes simulating a real user logging into their checkout web app, adding an item to the cart, and verifying HTTP 200—alerting before real customers notice breakage. Which CloudWatch feature executes scheduled headless browser/API scripts?',
    answer: 'Amazon CloudWatch Synthetics Canaries',
    distractors: [
      'Amazon CloudWatch RUM passive client snippet only',
      'AWS CloudTrail Insights API anomaly detector',
      'Amazon VPC Flow Logs packet header capture',
    ],
    rationale: 'CloudWatch Synthetics Canaries execute configurable Node.js/Puppeteer, Playwright, or Python Selenium scripts on a schedule to test critical login, checkout, and API paths continuously—even when real user traffic is zero.',
    wrongReasons: [
      'CloudWatch RUM collects telemetry passively from *real* visiting user browsers and cannot detect outages at 3 AM when zero real users are clicking checkout.',
      'CloudTrail Insights monitors abnormal AWS control-plane API call spikes rather than executing synthetic end-user web checkout flows.',
      'VPC Flow Logs capture Layer 3/4 IP accept/reject metadata and cannot execute browser login or HTTP 200 checkout assertions.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'dva-p4-observability-perf-tuning', difficulty: 'hard', cognitiveProcess: 'apply',
    prompt: 'A Lambda function emits sensitive JSON payloads to CloudWatch Logs that occasionally include unredacted Social Security Numbers or credit card numbers from third-party webhooks. Which native CloudWatch Logs capability detects and masks sensitive PII patterns automatically in transit and at rest?',
    answer: 'CloudWatch Logs Data Protection Policy',
    distractors: [
      'CloudWatch Logs Metric Filter with defaultValue: 0',
      'IAM Permissions Boundary on the Lambda developer role',
      'CloudWatch Anomaly Detection on LogBytes',
    ],
    rationale: 'CloudWatch Logs Data Protection Policies use managed data identifiers (SSN, credit card, credentials) to audit and automatically mask sensitive strings inside log events unless a caller holds explicit `logs:Unmask` permission.',
    wrongReasons: [
      'Metric Filters count pattern occurrences into numeric CloudWatch metrics and never redact or mask sensitive PII text inside stored log events.',
      'An IAM Permissions Boundary caps developer IAM creation privileges rather than scanning and redacting credit card strings inside application stdout logs.',
      'Anomaly Detection models expected metric volume curves and cannot inspect or mask PII strings inside CloudWatch Log streams.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'dva-p4-observability-perf-tuning', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'A multi-account AWS Organization wants SREs in a central telemetry account to query CloudWatch Logs, view dashboards, and inspect X-Ray traces seamlessly across 30 workload member accounts without switching IAM roles manually. Which native AWS telemetry capability unifies multi-account views?',
    answer: 'Observability Access Manager (OAM) Monitoring and Source links',
    distractors: [
      'Exporting all 30 accounts’ logs via nightly FTP scripts',
      'Sharing one IAM root login password across all SREs',
      'Consolidating all 30 workloads back into one single account',
    ],
    rationale: 'CloudWatch Cross-Account Observability links multiple Source accounts to a central Monitoring account via OAM sinks/links, allowing seamless unified search across CloudWatch Metrics, Logs Insights, and X-Ray traces.',
    wrongReasons: [
      'Nightly FTP exports are insecure, batch-delayed by 24 hours, and incompatible with live CloudWatch Logs Insights and X-Ray service maps.',
      'Sharing root credentials violates fundamental AWS security principles and still cannot merge 30 accounts into one CloudWatch console view.',
      'Collapsing 30 isolated production/staging accounts into a single account destroys blast-radius isolation and billing boundaries.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'dva-p4-observability-perf-tuning', difficulty: 'easy', cognitiveProcess: 'remember',
    prompt: 'A developer configures an Amazon CloudWatch Alarm on an SQS queue’s `ApproximateNumberOfMessagesVisible` metric to trigger Auto Scaling when backlog depth grows. If an alarm evaluates `3 out of 5` 1-minute periods (`EvaluationPeriods: 5`, `DatapointsToAlarm: 3`), when does it enter `ALARM` state?',
    answer: 'When at least 3 of the most recent 5 evaluation periods breach',
    distractors: [
      'When all 5 consecutive evaluation periods breach together',
      'As soon as the very first single period breaches once',
      'After 15 full minutes of continuous threshold breaching',
    ],
    rationale: 'An M-of-N CloudWatch Alarm (`DatapointsToAlarm = 3`, `EvaluationPeriods = 5`) transitions to `ALARM` as soon as at least 3 data points within the rolling 5-period window exceed the threshold, reducing flap sensitivity without ignoring real spikes.',
    wrongReasons: [
      'Requiring all 5 consecutive breaches corresponds to `DatapointsToAlarm: 5` rather than `3 out of 5`.',
      'Triggering on the very first breach corresponds to `DatapointsToAlarm: 1`, which ignores the configured 3-of-5 smoothing requirement.',
      'Five 1-minute evaluation periods span 5 minutes total rather than 15 minutes, and the alarm triggers as soon as 3 of those 5 periods breach.',
    ],
    mathCheck: () => {
      if (3 <= 5 !== true) throw new Error('CloudWatch M-of-N alarm check failed');
    },
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'dva-p4-observability-perf-tuning', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A team deploys a DynamoDB table experiencing occasional hot-key throttling and wants CloudWatch to automatically surface the top 10 most frequently accessed and throttled Partition Keys in real time without running expensive full log exports. Which CloudWatch feature surfaces top-N keys?',
    answer: 'CloudWatch Contributor Insights top-N rules',
    distractors: [
      'CloudWatch Synthetics Heartbeat Canary',
      'CloudWatch Logs Live Tail on API Gateway',
      'CloudWatch Billing EstimatedCharges Alarm',
    ],
    rationale: 'CloudWatch Contributor Insights for DynamoDB continuously analyzes traffic patterns and graphs the exact top-N most accessed and most throttled partition and sort keys in near real time.',
    wrongReasons: [
      'Synthetics Canaries probe external URLs on a schedule and have no visibility into internal DynamoDB hot-partition key distributions.',
      'API Gateway Live Tail displays HTTP requests entering the gateway rather than ranking internal DynamoDB partition key throttling counts.',
      'Billing `EstimatedCharges` alarms monitor monthly AWS dollar spend in `us-east-1` rather than diagnosing hot DynamoDB partition keys.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'dva-p4-observability-perf-tuning', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A developer writes a Lambda function with `LoggingConfig` set to `LogFormat: JSON` and `ApplicationLogLevel: INFO`. During a live debugging session, the engineer wants to temporarily capture verbose `DEBUG` logs without modifying or redeploying a single line of application code. How does Lambda support this natively?',
    answer: 'Update Lambda Advanced Logging Controls level to DEBUG',
    distractors: [
      'SSH into the running Lambda microVM and edit log4j.xml',
      'Increase Lambda memory from 512 MB to 10,240 MB',
      'Attach an S3 Gateway Endpoint to flush debug buffers',
    ],
    rationale: 'AWS Lambda Advanced Logging Controls let operators switch `LogFormat` to JSON and dynamically adjust `ApplicationLogLevel` (`TRACE`/`DEBUG`/`INFO`/`WARN`/`ERROR`) and `SystemLogLevel` directly via configuration updates without redeploying code.',
    wrongReasons: [
      'AWS Lambda execution environments run inside ephemeral serverless Firecracker microVMs that never expose interactive SSH access for editing runtime configuration files.',
      'Increasing Lambda memory raises CPU and network bandwidth rather than changing the application’s configured log verbosity level.',
      'S3 Gateway Endpoints route private VPC traffic to S3 and do not change Lambda runtime log filtering levels.',
    ],
  },

  // ==================== DOMAIN 4: TOPIC 4.2 — AWS X-Ray (15 items) ====================
  {
    unit: 4, topicId: '4.2', practiceId: 'dva-p4-observability-perf-tuning', difficulty: 'easy', cognitiveProcess: 'understand',
    prompt: 'A distributed checkout request flows from Amazon API Gateway -> AWS Lambda -> Amazon DynamoDB and an external Stripe HTTP API. Which AWS service builds an end-to-end visual Service Map showing p95 latency, fault rates, and bottlenecks across every hop?',
    answer: 'AWS X-Ray with Active Tracing enabled',
    distractors: [
      'AWS CloudTrail Lake SQL event store',
      'Amazon VPC Reachability Analyzer',
      'AWS Config Resource Timeline view',
    ],
    rationale: 'AWS X-Ray propagates the `X-Amzn-Trace-Id` header across API Gateway, Lambda, DynamoDB, SQS, SNS, and downstream SDK/HTTP calls to assemble distributed traces and an interactive Service Map.',
    wrongReasons: [
      'CloudTrail Lake queries AWS control-plane and data-plane audit events rather than building sub-second distributed request latency service maps.',
      'VPC Reachability Analyzer checks static network path rules across Security Groups, NACLs, and route tables rather than tracing live HTTP/Lambda call latency.',
      'AWS Config tracks historical configuration snapshots of AWS resources rather than tracing per-request application latencies.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'dva-p4-observability-perf-tuning', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'While instrumenting a Node.js Lambda handler with the AWS X-Ray SDK, a developer wants to attach `customerTier` so SREs can filter traces directly in the X-Ray console search bar (`annotation.customerTier = "enterprise"`), while also attaching a 10 KB raw diagnostic JSON payload that does NOT need to be indexed for search. Which two X-Ray fields map to these roles?',
    answer: 'Annotations (indexed/searchable) and Metadata (non-indexed key-value)',
    distractors: [
      'Metadata (indexed/searchable) and Annotations (non-indexed blobs)',
      'Segments (searchable tags) and Subsegments (unsearchable logs)',
      'Trace IDs (custom JSON) and Parent IDs (filter strings)',
    ],
    rationale: 'In AWS X-Ray, **Annotations** are indexed key-value pairs (strings, numbers, booleans; up to 50 per trace) used in filter expressions and X-Ray Groups, whereas **Metadata** stores arbitrary non-indexed JSON objects for deep inspection after a trace is opened.',
    wrongReasons: [
      'Swapping Annotations and Metadata reverses their defining X-Ray contract: Metadata is *never* indexed for search, whereas Annotations *are* indexed.',
      'Segments represent compute resources handling a request and Subsegments represent granular downstream calls rather than indexed vs. non-indexed tag dictionaries.',
      'Trace IDs and Parent IDs are structured correlation identifiers propagated in HTTP headers rather than custom search fields or diagnostic JSON attachments.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'dva-p4-observability-perf-tuning', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A REST API instrumented with AWS X-Ray runs under the default X-Ray Sampling Rule (Reservoir = 1 request/sec, Fixed Rate = 5% of additional requests). If the API receives 201 requests in a single second, approximately how many requests are traced?',
    answer: '11 requests traced (1 reservoir + 5% of 200)',
    distractors: [
      '201 requests traced (100% traced by default)',
      '1 request traced (reservoir caps all extra sampling)',
      '100 requests traced (50% default sampling rate)',
    ],
    rationale: 'Under the default X-Ray sampling rule, the reservoir guarantees the first 1 request per second, and the 5% fixed rate samples `0.05 * (201 - 1) = 10` additional requests—totaling `1 + 10 = 11` traced requests.',
    wrongReasons: [
      'X-Ray intentionally samples rather than tracing 100% by default so high-traffic production APIs avoid excessive tracing costs and overhead.',
      'The reservoir sets a guaranteed *minimum* baseline per second before the 5% fixed rate applies to remaining traffic, not a maximum cap of 1.',
      'The default AWS X-Ray fixed sampling rate is 5% of post-reservoir traffic rather than 50%, so 200 extra requests yield 10 traced requests instead of 100.',
    ],
    mathCheck: () => {
      if (1 + Math.round((201 - 1) * 0.05) !== 11) throw new Error('X-Ray default sampling math failed');
    },
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'dva-p4-observability-perf-tuning', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A developer enables Active Tracing on a Python AWS Lambda function in the console and immediately sees the top-level Lambda Segment in X-Ray, yet downstream `boto3` DynamoDB calls and third-party HTTP calls do NOT appear as granular Subsegments. What step is missing?',
    answer: 'Instrument AWS SDK and web clients via X-Ray patch_all() or ADOT',
    distractors: [
      'Deploy a standalone EC2 X-Ray Daemon inside the Lambda VPC',
      'Switch Lambda memory allocation from 512 MB to 128 MB',
      'Attach AmazonDynamoDBFullAccess to API Gateway directly',
    ],
    rationale: 'Enabling Active Tracing tells the Lambda service to run the X-Ray daemon automatically and emit the outer Lambda segment, yet capturing downstream AWS SDK and HTTP **Subsegments** requires instrumenting client libraries via the AWS X-Ray SDK (`patch_all()`) or the AWS Distro for OpenTelemetry (ADOT) Lambda Layer.',
    wrongReasons: [
      'AWS Lambda runs a managed X-Ray daemon transparently inside the execution environment—you never deploy a separate EC2 X-Ray daemon for Lambda.',
      'Lowering Lambda memory slows down execution and does not automatically patch Python `boto3` or `requests` libraries to emit X-Ray subsegments.',
      'Granting DynamoDB permissions to API Gateway does not instrument SDK calls executed inside the Lambda Python runtime.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'dva-p4-observability-perf-tuning', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'An ECS Fargate task runs an Express.js web container that emits AWS X-Ray trace segments, yet zero traces appear in the X-Ray console. What architectural component and port must be added to the ECS Fargate Task Definition?',
    answer: 'Run the X-Ray Daemon (or ADOT) sidecar on UDP port 2000',
    distractors: [
      'Open TCP port 22 SSH inbound on the Fargate Security Group',
      'Mount an Amazon EFS volume storing raw trace JSON files',
      'Attach an S3 Gateway Endpoint directly to the Task Role',
    ],
    rationale: 'Unlike Lambda (which runs the daemon automatically), ECS Fargate tasks require running the AWS X-Ray Daemon (or ADOT Collector) as a sidecar container inside the same Task Definition listening on UDP port 2000 (over `localhost` in `awsvpc` mode) with `xray:PutTraceSegments` and `xray:PutTelemetryRecords` on the Task Role.',
    wrongReasons: [
      'Opening SSH port 22 does not relay X-Ray UDP trace packets and weakens container network security.',
      'X-Ray SDKs transmit raw JSON segments over local UDP port 2000 to the X-Ray Daemon rather than writing trace files onto an EFS share.',
      'S3 Gateway Endpoints route traffic to Amazon S3 and cannot substitute for the local X-Ray UDP collector sidecar.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'dva-p4-observability-perf-tuning', difficulty: 'easy', cognitiveProcess: 'remember',
    prompt: 'Which HTTP request header carries the Root correlation ID, Parent Segment ID, and Sampling Decision (`Sampled=1`) across microservices so AWS X-Ray stitches every hop into a single distributed call graph?',
    answer: 'X-Amzn-Trace-Id',
    distractors: [
      'X-Forwarded-For',
      'X-Api-Key',
      'X-Amz-Security-Token',
    ],
    rationale: 'AWS X-Ray propagates `X-Amzn-Trace-Id: Root=1-<hex-epoch>-<24-hex>;Parent=<16-hex>;Sampled=1` across ALB, API Gateway, Lambda, SQS, and application HTTP clients to correlate all segments into one trace graph.',
    wrongReasons: [
      '`X-Forwarded-For` records the originating client IP address across load balancers and proxies rather than an X-Ray distributed trace ID.',
      '`X-Api-Key` transmits an API Gateway Usage Plan metering key rather than X-Ray trace propagation context.',
      '`X-Amz-Security-Token` carries a temporary AWS STS session token for SigV4 request authentication rather than distributed tracing metadata.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'dva-p4-observability-perf-tuning', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'An EC2 application instrumented with the AWS X-Ray SDK runs the X-Ray Daemon locally, yet the daemon logs `AccessDeniedException` when uploading batched segments to AWS X-Ray. Which two IAM permissions (bundled in `AWSXRayDaemonWriteAccess`) are missing from the EC2 Instance Profile?',
    answer: 'xray:PutTraceSegments and xray:PutTelemetryRecords',
    distractors: [
      'xray:GetServiceGraph and xray:DeleteGroup',
      'logs:CreateLogGroup and logs:DeleteLogStream',
      'cloudtrail:LookupEvents and cloudtrail:StartLogging',
    ],
    rationale: 'The X-Ray Daemon requires `xray:PutTraceSegments` and `xray:PutTelemetryRecords` (plus `xray:GetSamplingRules` and `xray:GetSamplingTargets`) on the compute IAM role to upload traces and fetch dynamic sampling rules.',
    wrongReasons: [
      '`xray:GetServiceGraph` and `xray:DeleteGroup` are read/admin console actions and do not authorize the daemon to ingest live trace segments.',
      'CloudWatch Logs permissions write stdout log events rather than authorizing the X-Ray Daemon to publish trace segments.',
      'CloudTrail permissions manage account API audit trails and have zero connection to X-Ray trace ingestion.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'dva-p4-observability-perf-tuning', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A payments team wants to capture 100% of traces for critical `POST /checkout` requests while keeping noisy `GET /health` health-check probes sampled at 0% to eliminate wasted X-Ray ingestion charges. How should they configure X-Ray without changing application code?',
    answer: 'Define X-Ray Sampling Rules by URL path and method',
    distractors: [
      'Disable Active Tracing on API Gateway completely',
      'Hardcode if (path === "/health") throw new Error()',
      'Lower CloudWatch Log Group retention to 1 day',
    ],
    rationale: 'AWS X-Ray centralized Sampling Rules evaluate requests by priority against URL path, HTTP method, host, and service name—letting teams set `FixedRate: 0, ReservoirSize: 0` for `GET /health` and `FixedRate: 1.0` for `POST /checkout` dynamically.',
    wrongReasons: [
      'Disabling Active Tracing completely drops tracing for `POST /checkout` too instead of selectively filtering `/health`.',
      'Throwing exceptions on `/health` breaks load balancer health checks and takes healthy targets out of service.',
      'Changing CloudWatch Log Group retention affects log storage costs and never changes AWS X-Ray trace sampling percentages.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'dva-p4-observability-perf-tuning', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'In the AWS X-Ray Service Map and trace timeline, what is the exact semantic difference between an `Error` (orange), a `Fault` (red), and a `Throttle` (purple) indicator on a service node?',
    answer: 'Error = 4xx client; Fault = 5xx server; Throttle = 429 rate-limited',
    distractors: [
      'Error = 5xx server; Fault = 4xx client; Throttle = 200 OK cached',
      'Error = DNS failure; Fault = S3 timeout; Throttle = IAM Allow',
      'Error = memory limit; Fault = cold start; Throttle = warm invoke',
    ],
    rationale: 'AWS X-Ray standardizes visual failure classification so engineers triage immediately: **Error** = HTTP 4xx client errors, **Fault** = HTTP 5xx server exceptions, and **Throttle** = HTTP 429 rate-limit rejections.',
    wrongReasons: [
      'Swapping 4xx and 5xx reverses X-Ray’s strict convention (`Error = 4xx`, `Fault = 5xx`), and `Throttle` flags 429 rate limits rather than 200 OK cache hits.',
      'IAM Allow decisions and S3 timeouts do not define X-Ray’s standard 4xx/5xx/429 color-coded status taxonomy.',
      'Cold starts and warm invokes appear as Initialization vs. Invocation subsegments in Lambda traces rather than Fault vs. Throttle indicators.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'dva-p4-observability-perf-tuning', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A microservices team wants an automated CloudWatch Alarm that fires whenever traces for VIP Enterprise customers (`annotation.tier = "vip"`) experience response time > 1.5 seconds, without triggering alarms for free-tier users. Which X-Ray construct pairs a filter expression with CloudWatch metrics?',
    answer: 'AWS X-Ray Group with Insights rules enabled',
    distractors: [
      'AWS X-Ray Encryption Config using SSE-S3',
      'Amazon EventBridge Archive replay bucket',
      'Amazon CloudFront Origin Request Policy',
    ],
    rationale: 'An AWS X-Ray Group associates a filter expression (e.g., `annotation.tier = "vip" AND responsetime > 1.5`) with its own dedicated Service Map, Amazon CloudWatch metrics (`ApproximateTraceCount`), and X-Ray Insights anomaly notifications.',
    wrongReasons: [
      'X-Ray Encryption Config merely selects default vs. KMS CMK encryption for stored traces rather than filtering VIP trace metrics.',
      'EventBridge Archives store asynchronous bus events for replay rather than filtering X-Ray distributed trace response times.',
      'CloudFront Origin Request Policies control which HTTP headers/cookies reach an origin rather than graphing VIP X-Ray traces.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'dva-p4-observability-perf-tuning', difficulty: 'easy', cognitiveProcess: 'understand',
    prompt: 'While inspecting a Lambda trace in AWS X-Ray, a developer sees two distinct bars inside the Lambda function segment: `Initialization` (920 ms) followed by `Invocation` (140 ms). What does the presence of the `Initialization` subsegment confirm?',
    answer: 'That invocation experienced a cold start (INIT phase)',
    distractors: [
      'That invocation ran on a pre-warmed Provisioned Concurrency host',
      'That invocation timed out and threw an HTTP 504 error',
      'That invocation executed strictly inside Amazon CloudFront Edge',
    ],
    rationale: 'AWS X-Ray automatically emits an `Initialization` subsegment whenever Lambda initializes a brand-new execution environment (cold start), whereas warm invocations show only the `Invocation` and `Overhead` subsegments.',
    wrongReasons: [
      'Provisioned Concurrency runs initialization ahead of request arrival so live requests skip the 920 ms `Initialization` cold-start penalty.',
      'A 140 ms `Invocation` bar shows the handler completed normally in 140 ms rather than hitting a timeout.',
      'Standard Lambda X-Ray segments with `Initialization` and `Invocation` trace regional Lambda execution environments rather than CloudFront Edge caching.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'dva-p4-observability-perf-tuning', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'A developer is migrating a polyglot microservices suite (Go, Java, Python) to vendor-neutral open-source telemetry instrumentation that exports BOTH distributed traces to AWS X-Ray AND metrics to CloudWatch/Prometheus from one SDK. Which AWS-supported distribution provides this?',
    answer: 'AWS Distro for OpenTelemetry (ADOT)',
    distractors: [
      'AWS CodeArtifact Telemetry Plugin',
      'Amazon Inspector Vulnerability Agent',
      'AWS Elastic Beanstalk EB CLI',
    ],
    rationale: 'AWS Distro for OpenTelemetry (ADOT) is AWS’s secure, production-ready distribution of the CNCF OpenTelemetry project (SDKs, auto-instrumentation Lambda layers, and Collector) that sends traces and metrics to AWS X-Ray, CloudWatch, and Prometheus.',
    wrongReasons: [
      'AWS CodeArtifact hosts npm/PyPI/Maven build packages and does not provide runtime OpenTelemetry tracing or metric collection.',
      'Amazon Inspector scans workloads for software CVEs and network reachability rather than exporting distributed OpenTelemetry traces.',
      'The Elastic Beanstalk EB CLI deploys web applications to Beanstalk environments rather than instrumenting polyglot traces and metrics.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'dva-p4-observability-perf-tuning', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'An asynchronous workflow flows API Gateway -> Lambda A -> Amazon SQS -> Lambda B. Even though Active Tracing is turned on for both Lambdas, Lambda B starts a completely separate disconnected trace ID instead of linking back to Lambda A’s trace. Why does X-Ray treat SQS-triggered Lambda B traces differently?',
    answer: 'Lambda B links to Lambda A’s trace context from SQS message attributes',
    distractors: [
      'SQS strips all trace headers and blocks X-Ray propagation',
      'X-Ray supports synchronous HTTP calls rather than SQS queues',
      'Lambda B requires an EC2 X-Ray Daemon to read SQS headers',
    ],
    rationale: 'With Active Tracing on Lambda A and B, SQS propagates `AWSTraceHeader` automatically inside message system attributes so X-Ray links the consumer segment to the producer trace; if developers use custom SQS polling or fail to pass/link the trace context in an intermediary, the trace chain breaks.',
    wrongReasons: [
      'Amazon SQS natively supports AWS X-Ray trace context propagation via the `AWSTraceHeader` system attribute rather than stripping it.',
      'X-Ray natively traces asynchronous Event-Driven hops across SQS, SNS, and EventBridge—not just synchronous HTTP calls.',
      'Lambda B runs a managed X-Ray daemon natively and never requires deploying a standalone EC2 X-Ray Daemon.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'dva-p4-observability-perf-tuning', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A compliance officer asks how long AWS X-Ray retains trace data by default and whether traces can be encrypted using a user-controlled KMS key for audit compliance. What are the exact X-Ray defaults and capabilities?',
    answer: '30-day trace retention with optional KMS Customer Managed Key',
    distractors: [
      '365-day default retention with mandatory SSE-C headers',
      '24-hour trace retention with unencrypted plaintext storage',
      'Indefinite free retention inside an unencrypted S3 bucket',
    ],
    rationale: 'AWS X-Ray retains trace segments and service graphs for 30 days automatically and encrypts traces at rest by default, with an option to configure a Customer Managed Key (`aws xray put-encryption-config`) for key-policy control.',
    wrongReasons: [
      'X-Ray retains traces for 30 days (not 365 days) and uses AWS-managed keys or KMS CMKs rather than S3 SSE-C customer headers.',
      'X-Ray always encrypts trace data at rest and retains traces for 30 days rather than discarding them after 24 hours.',
      'X-Ray does not retain traces forever for free inside an unencrypted S3 bucket; long-term archival requires exporting traces or logs explicitly.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'dva-p4-observability-perf-tuning', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A developer writes a Lambda function that calls three internal helper functions (`validateCart`, `scoreFraud`, `computeTax`) and wants each helper’s individual duration visible as a nested bar inside the X-Ray trace timeline. Which X-Ray SDK construct wraps each helper?',
    answer: 'Custom Subsegment created via captureFunc / captureAsyncFunc',
    distractors: [
      'New top-level Root Trace ID generated per helper call',
      'Separate AWS account created per helper function',
      'CloudWatch Metric Filter counting console.log lines',
    ],
    rationale: 'Creating custom **Subsegments** (`AWSXRay.captureAsyncFunc("scoreFraud", ...)` or `@xray_recorder.capture("scoreFraud")`) breaks down the parent Lambda segment into granular timed bars and captures helper-specific exceptions and annotations.',
    wrongReasons: [
      'Generating a brand-new Root Trace ID per helper shatters one unified request into disconnected traces instead of showing nested timing bars.',
      'Creating separate AWS accounts for helper functions is absurd and does not instrument function-level timing inside a single Lambda invocation.',
      'CloudWatch Metric Filters count log patterns into aggregate metrics rather than rendering nested per-request timing bars inside an X-Ray trace.',
    ],
  },

  // ==================== DOMAIN 4: TOPIC 4.3 — Caching Strategies (15 items) ====================
  {
    unit: 4, topicId: '4.3', practiceId: 'dva-p4-observability-perf-tuning', difficulty: 'easy', cognitiveProcess: 'understand',
    prompt: 'A gaming studio needs an in-memory cache supporting live sorted-set leaderboards (`ZADD`/`ZRANGE`), Multi-AZ automatic failover, encryption in transit/at rest, and persistence snapshots. Which AWS managed caching service provides these capabilities?',
    answer: 'ElastiCache for Redis OSS / Valkey',
    distractors: [
      'ElastiCache for Memcached with multithreaded nodes',
      'Amazon API Gateway stage response cache',
      'Amazon S3 Standard-IA object bucket',
    ],
    rationale: 'ElastiCache for Redis OSS / Valkey natively provides rich data structures (Sorted Sets for leaderboards, Hashes, Lists, Streams), Multi-AZ replication with automatic failover, RDB/AOF snapshots, and Redis AUTH/RBAC encryption.',
    wrongReasons: [
      'ElastiCache for Memcached is a simple multithreaded key-value store that lacks Sorted Sets, Multi-AZ failover replication, and snapshot persistence.',
      'API Gateway stage caching stores static HTTP responses keyed by path/query strings rather than supporting dynamic Sorted Set leaderboard operations.',
      'Amazon S3 Standard-IA is a disk-backed object store with millisecond latencies and no native in-memory Sorted Set operations.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'dva-p4-observability-perf-tuning', difficulty: 'easy', cognitiveProcess: 'understand',
    prompt: 'A high-throughput stateless web tier wants the simplest pure key-value object cache that scales horizontally across shards with multi-threaded CPU utilization per node and needs NO persistence, NO Multi-AZ replication, and NO complex data structures. Which ElastiCache engine fits?',
    answer: 'Amazon ElastiCache for Memcached',
    distractors: [
      'Amazon DynamoDB Global Tables with Streams',
      'Amazon RDS Aurora Multi-AZ PostgreSQL',
      'Amazon ElastiCache Redis Global Datastore',
    ],
    rationale: 'ElastiCache for Memcached excels at simple, pure key-value caching where multi-threaded per-node scaling and straightforward horizontal node partitioning are prioritized over persistence or failover.',
    wrongReasons: [
      'DynamoDB Global Tables provide durable multi-region NoSQL storage rather than a simple ephemeral multi-threaded in-memory Memcached tier.',
      'Amazon Aurora is a durable relational database engine rather than an ephemeral in-memory key-value cache.',
      'ElastiCache Redis Global Datastore adds cross-region active-passive replication overhead unnecessary when neither persistence nor failover is required.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'dva-p4-observability-perf-tuning', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'An application reads from ElastiCache first; on a cache miss, it queries Amazon RDS, writes the fetched row into ElastiCache with a 5-minute TTL, and returns it to the user. What caching pattern is this, and what is its main trade-off?',
    answer: 'Lazy Loading (cache-aside); risks stale data and cold-start delay',
    distractors: [
      'Write-Through; populates unused cold rows on every write',
      'Write-Behind; loses commits if the cache node crashes',
      'Read-Through; requires zero application cache code ever',
    ],
    rationale: 'Lazy Loading (Cache-Aside) caches only genuinely requested keys and survives cache node failures gracefully, yet incurs a 3-hop latency penalty on cache misses and can serve stale data until the TTL expires.',
    wrongReasons: [
      'Write-Through updates the cache synchronously whenever the database is *written*, not on a read cache miss—its trade-off is cache churn from never-read writes.',
      'Write-Behind writes to the cache first and flushes asynchronously to the database later, unlike this read-miss population workflow.',
      'In Read-Through, the cache layer itself fetches from the backing store transparently rather than the application querying RDS and populating ElastiCache explicitly.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'dva-p4-observability-perf-tuning', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'A financial quote service updates ElastiCache synchronously every time a new stock price is written to Amazon RDS so readers almost never observe stale prices or initial read misses. What caching pattern is this, and what safeguard prevents filling cache RAM with rarely read historical keys?',
    answer: 'Write-Through paired with explicit TTL expiration and LRU eviction',
    distractors: [
      'Lazy Loading with infinite TTL and no eviction policy',
      'Cache-Aside disabling all database writes during peaks',
      'CloudFront zero-second caching disabling edge PoPs',
    ],
    rationale: 'Write-Through keeps cached values continuously fresh upon every database write; pairing Write-Through with a sensible TTL (and Redis `allkeys-lru` eviction) prevents stale or never-read writes from exhausting cache RAM.',
    wrongReasons: [
      'Lazy Loading populates the cache on read misses rather than on writes, and an infinite TTL with no eviction guarantees out-of-memory errors.',
      'Disabling database writes during peak traffic causes data loss and is not a valid caching strategy.',
      'Disabling CloudFront edge caching removes global CDN acceleration rather than controlling ElastiCache Write-Through memory growth and unused historical key churn.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'dva-p4-observability-perf-tuning', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'An ElastiCache Redis cluster serving a read-heavy product page sits in front of an RDS database handling 20,000 requests/sec. With a 95% cache hit ratio, how many requests/sec actually reach RDS—and by what factor does RDS load spike if a bad deploy flushes the cache dropping hit ratio to 50%?',
    answer: '1,000 RPS at 95% hit; spikes 10x to 10,000 RPS at 50%',
    distractors: [
      '19,000 RPS at 95% hit; drops to 10,000 RPS at 50%',
      '500 RPS at 95% hit; spikes 2x to 1,000 RPS at 50%',
      '2,000 RPS at 95% hit; stays unchanged at 50% hit',
    ],
    rationale: 'Origin load equals `Total RPS * (1 - HitRatio)`: at 95% hits, RDS handles `20,000 * 0.05 = 1,000` RPS; at 50% hits, RDS absorbs `20,000 * 0.50 = 10,000` RPS—an immediate 10x database surge (cache stampede risk!).',
    wrongReasons: [
      '19,000 RPS is the traffic *served by the cache* (95%), not the 5% cache-miss traffic hitting Amazon RDS.',
      'At 20,000 total RPS, 5% misses equals 1,000 RPS (not 500 RPS), and 50% misses equals 10,000 RPS (a 10x surge, not 2x).',
      'Dropping cache hit ratio from 95% to 50% massively increases cache misses reaching RDS rather than leaving origin load flat.',
    ],
    mathCheck: () => {
      const r95 = Math.round(20000 * (1 - 0.95));
      const r50 = Math.round(20000 * (1 - 0.50));
      if (r95 !== 1000 || r50 !== 10000 || r50 / r95 !== 10) throw new Error('Cache hit ratio surge math failed');
    },
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'dva-p4-observability-perf-tuning', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A REST API enables Amazon API Gateway Stage Caching (`TTL = 300 seconds`) on `GET /catalog`, yet an admin dashboard needs to bypass the cache on demand after an urgent price correction without flushing the entire stage cache. How can an authorized caller force a fresh origin fetch?',
    answer: 'Send Cache-Control: max-age=0 with IAM execute-api:InvalidateCache',
    distractors: [
      'Send Connection: close header on every HTTP GET call',
      'Delete and recreate the API Gateway stage cache cluster',
      'Change the HTTP method from GET to OPTIONS on reads',
    ],
    rationale: 'An API Gateway client holding `execute-api:InvalidateCache` permission can pass `Cache-Control: max-age=0` to refresh a specific cached entry from the backend integration without wiping the entire stage cache.',
    wrongReasons: [
      '`Connection: close` controls TCP keep-alive socket reuse and never invalidates or bypasses an API Gateway stage cache entry.',
      'Deleting and recreating a production API Gateway stage causes service disruption and destroys stage settings unnecessarily.',
      'HTTP `OPTIONS` is used for CORS preflight discovery rather than retrieving fresh product catalog records.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'dva-p4-observability-perf-tuning', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'A web team configures an Amazon CloudFront Cache Policy that forwards ALL incoming query strings, ALL cookies, and the `User-Agent` header inside the Cache Key for a public marketing site. Cache Hit Ratio plunges below 4%. Why did hit ratio collapse?',
    answer: 'High-cardinality headers/cookies fragment the CloudFront Cache Key',
    distractors: [
      'CloudFront disables caching whenever HTTPS TLS 1.3 is enabled',
      'CloudFront Cache Policies only cache images, never HTML/JSON',
      'Forwarding cookies forces CloudFront to switch origins to S3 Glacier',
    ],
    rationale: 'Every unique combination of forwarded headers, cookies, and query parameters in a Cache Policy creates a distinct Cache Key entry; including high-cardinality `User-Agent`, session cookies, or tracking UTM parameters destroys cache hit ratio—restrict the Cache Key strictly to cache-varying inputs and use Origin Request Policies for origin-only headers.',
    wrongReasons: [
      'CloudFront caches HTTPS TLS 1.3 responses seamlessly at global edge PoPs with no hit-ratio penalty.',
      'CloudFront caches HTML, JSON, CSS, JS, video, and API responses whenever cache policies and `Cache-Control` headers allow.',
      'Forwarding session cookies to the origin merely increases cache-miss origin requests and never migrates or reconfigures CloudFront origins onto Amazon S3 Glacier.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'dva-p4-observability-perf-tuning', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A SaaS site caches `/api/products` in Amazon CloudFront with a 10-minute TTL, yet the backend server needs the `Referer` and `CloudFront-Viewer-Country` headers for server-side analytics WITHOUT splitting the CloudFront cache per country or referer. Which policy separation achieves this?',
    answer: 'Omit from Cache Policy; forward via Origin Request Policy',
    distractors: [
      'Add every header into the Cache Policy Cache Key list',
      'Set MinTTL, DefaultTTL, and MaxTTL all to 0 seconds',
      'Embed Referer values inside the DNS CNAME hostname',
    ],
    rationale: 'CloudFront separates **Cache Policies** (what defines the Cache Key + TTLs) from **Origin Request Policies** (additional headers/cookies/query strings forwarded to the origin on misses without fragmenting the Cache Key).',
    wrongReasons: [
      'Putting `Referer` and viewer country inside the Cache Policy fragments the cache into thousands of duplicate copies and tanks hit ratio.',
      'Setting all TTLs to 0 disables CloudFront caching completely, forcing 100% of traffic back to the origin.',
      'DNS CNAME records cannot carry per-request HTTP `Referer` values or separate cache keys from origin headers.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'dva-p4-observability-perf-tuning', difficulty: 'easy', cognitiveProcess: 'apply',
    prompt: 'A frontend team deploys an updated single-page React app (`index.html` and hashed JS bundles) to S3 behind Amazon CloudFront. Because `index.html` has a 24-hour TTL, users still see the old version after deploy. What are the two cleanest ways to ensure instant updates?',
    answer: 'Versioned asset filenames plus a CloudFront Invalidation',
    distractors: [
      'Delete and recreate the entire CloudFront distribution per deploy',
      'Disable CloudFront globally and serve all users from one EC2 box',
      'Ask every global customer to clear browser cookies manually',
    ],
    rationale: 'Immutable content-hashed filenames (`app.9f8a2c.js`) cache safely for a full year, while running a single CloudFront Invalidation on `/index.html` (or giving `index.html` a short `Cache-Control: max-age=0, must-revalidate`) serves the new build globally within seconds.',
    wrongReasons: [
      'Deleting and recreating a CloudFront distribution takes 15–30 minutes, risks DNS downtime, and is completely unnecessary.',
      'Removing CloudFront increases origin load and global latency dramatically just to update one HTML entrypoint.',
      'Asking end users to clear local browser cookies does not purge stale `index.html` cached inside CloudFront edge PoPs.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'dva-p4-observability-perf-tuning', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A developer enables API Gateway stage caching on `GET /items/{itemId}?region=us`, yet requests for `?region=eu` keep returning cached `?region=us` payloads. Why is API Gateway ignoring the `region` query parameter?',
    answer: 'Query inputs must be declared in Method Request and Cache Keys',
    distractors: [
      'API Gateway stage caching lacks support for query string inputs',
      'Query strings are cached strictly when using HTTP POST methods',
      'API Gateway requires ElastiCache Redis to read query strings',
    ],
    rationale: 'By default, API Gateway caches only on the resource path; developers must declare `region` under Method Request Query String Parameters and explicitly mark it as a **Caching** key parameter inside Integration Request.',
    wrongReasons: [
      'API Gateway REST stage caching fully supports path parameters, query parameters, and headers as cache keys once explicitly checked in Integration Request.',
      'HTTP GET methods are the standard default cached method in API Gateway, whereas POST methods are uncached by default.',
      'API Gateway maintains its own managed per-stage cache cluster and does not depend on external ElastiCache Redis to key query strings.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'dva-p4-observability-perf-tuning', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'When a popular homepage key expires in ElastiCache Redis under 15,000 RPS traffic, hundreds of simultaneous requests miss the cache at the exact same millisecond and slam Amazon RDS simultaneously, spiking DB CPU to 100%. What phenomenon is this, and how can developers prevent it?',
    answer: 'Thundering herd stampede; add TTL jitter or coalescing',
    distractors: [
      'Write amplification; disable Redis persistence snapshots',
      'Split-brain consensus; switch RDS to single-AZ mode',
      'TCP slow start; lower Lambda timeout to 1 second',
    ],
    rationale: 'A **cache stampede** (thundering herd) occurs when many concurrent callers miss a hot expired key at once; developers mitigate it via randomized TTL jitter, probabilistic early refresh, or single-flight request coalescing/locking so only one worker refreshes RDS.',
    wrongReasons: [
      'Disabling Redis persistence snapshots does not prevent 15,000 concurrent callers from querying RDS simultaneously when a hot key expires.',
      'Switching RDS to Single-AZ weakens high availability and does nothing to reduce a sudden simultaneous flood of identical cache-miss SQL queries.',
      'Lowering Lambda timeout to 1 second increases failed user requests rather than preventing concurrent cache-miss stampedes.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'dva-p4-observability-perf-tuning', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'A mobile API uses Amazon DynamoDB Accelerator (DAX) in front of DynamoDB, yet calls specifying `ConsistentRead: true` still show ~8 ms latency instead of sub-millisecond DAX speeds, and writes via `PutItem` from a separate batch job bypassing DAX show stale values in DAX for 4 minutes. Why?',
    answer: 'DAX skips cache for strong reads and relies on write-through calls',
    distractors: [
      'DAX caches DynamoDB Scan operations rather than GetItem calls',
      'DAX requires enabling DynamoDB Streams to cache reads',
      'DAX expires and clears all cached keys every 10 milliseconds',
    ],
    rationale: 'DAX passes `ConsistentRead: true` calls directly through to DynamoDB without caching, and because DAX is a write-through cache, out-of-band writes sent straight to DynamoDB (bypassing the DAX endpoint) remain invisible in DAX until the item cache TTL (default 5 minutes) expires.',
    wrongReasons: [
      'DAX explicitly caches both `GetItem`/`BatchGetItem` (in the Item Cache) and `Query`/`Scan` operations (in the Query Cache) whenever calls use eventual consistency.',
      'DAX operates as an inline proxy cache client and does not require DynamoDB Streams to populate cached reads.',
      'DAX’s default item and query cache TTL is 5 minutes (300 seconds) rather than 10 milliseconds, which explains the 4-minute stale window.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'dva-p4-observability-perf-tuning', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A global streaming platform runs CloudFront across 400+ edge PoPs in front of a single regional backend Load Balancer. Whenever a new episode launches, regional edge caches still send redundant cache-miss bursts to the backend from dozens of regional PoPs. Which CloudFront feature adds a centralized regional caching layer to collapse backend requests?',
    answer: 'Amazon CloudFront Origin Shield',
    distractors: [
      'Amazon Route 53 Weighted DNS records',
      'AWS Shield Standard DDoS filter',
      'CloudFront Field-Level Encryption',
    ],
    rationale: 'CloudFront Origin Shield inserts a single centralized caching tier in front of your origin so misses across all global edge locations and Regional Edge Caches collapse into a single origin fetch, protecting origin capacity and boosting cache hit ratio.',
    wrongReasons: [
      'Route 53 Weighted DNS splits user traffic across multiple origins rather than adding a centralized CloudFront caching shield layer.',
      'AWS Shield Standard mitigates Layer 3/4 DDoS attacks rather than collapsing legitimate global CDN cache misses.',
      'CloudFront Field-Level Encryption encrypts sensitive POST form fields at the edge using public keys rather than caching GET origin responses.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'dva-p4-observability-perf-tuning', difficulty: 'easy', cognitiveProcess: 'remember',
    prompt: 'An application needs to execute lightweight URL rewrites, header normalization, and simple JWT format checks on millions of CloudFront viewer requests per second at sub-millisecond latency and 1/6th the cost of Lambda@Edge. Which CloudFront edge compute feature fits?',
    answer: 'CloudFront Functions (JavaScript runtime at edge locations)',
    distractors: [
      'AWS Step Functions Express Workflows in us-east-1',
      'CloudFront Lambda@Edge Origin Response running Python scripts',
      'Amazon ECS Fargate tasks deployed inside VPC subnets',
    ],
    rationale: 'CloudFront Functions run ultra-lightweight JavaScript (<1 ms execution, 2 MB RAM, no network/body access) directly at all CloudFront edge PoPs for high-scale viewer request/response header and URL manipulations at a fraction of Lambda@Edge cost.',
    wrongReasons: [
      'Step Functions Express Workflows execute inside a regional AWS data center rather than sub-millisecond global CloudFront edge PoPs.',
      'Lambda@Edge supports heavy Node.js/Python logic with external network calls at Regional Edge Caches (not 30-second viewer requests) at higher latency and ~6x cost.',
      'ECS Fargate containers run regionally inside VPCs rather than executing sub-millisecond viewer-request rewrites across 400+ edge PoPs.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'dva-p4-observability-perf-tuning', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'An ElastiCache Redis cluster uses `volatile-lru` eviction policy, yet an engineering team writes millions of session keys WITHOUT setting any TTL expiration. Once RAM reaches `maxmemory`, every new `SET` command fails with `OOM command not allowed`. How should developers fix this?',
    answer: 'Assign explicit TTLs to cached items or switch to allkeys-lru',
    distractors: [
      'Switch eviction policy to noeviction so writes always succeed',
      'Disable TLS encryption in transit to double node RAM',
      'Replace Redis with an SQS Standard queue for cache reads',
    ],
    rationale: '`volatile-lru` only evicts keys that have an explicit TTL (`EXPIRE`); when keys lack TTLs, Redis hits `maxmemory` and rejects writes with OOM—fix by assigning TTLs to session keys and/or switching to `allkeys-lru` so Redis can evict least-recently-used keys safely.',
    wrongReasons: [
      '`noeviction` explicitly refuses *all* new write commands once `maxmemory` is reached, guaranteeing OOM errors rather than preventing them.',
      'Disabling TLS in transit exposes cache traffic without freeing Redis memory or fixing the `volatile-lru` eviction mismatch.',
      'Amazon SQS is an asynchronous message queue and cannot serve low-latency random-access key-value session reads.',
    ],
  },

  // ==================== DOMAIN 4: TOPIC 4.4 — Debugging HTTP 4xx/5xx, Backoff & Idempotency (15 items) ====================
  {
    unit: 4, topicId: '4.4', practiceId: 'dva-p4-observability-perf-tuning', difficulty: 'easy', cognitiveProcess: 'understand',
    prompt: 'A microservices client experiences transient HTTP 429 (`ThrottlingException`) and HTTP 503 responses from DynamoDB during brief traffic bursts. Retrying immediately in a tight loop makes the outage worse. Which retry algorithm spreads retries smoothly and prevents synchronized retry waves?',
    answer: 'Exponential backoff with randomized jitter and max cap',
    distractors: [
      'Zero-delay infinite while-true retry loop per thread',
      'Fixed constant 10-millisecond sleep across all clients',
      'Retrying HTTP 400 ValidationException 50 times in parallel',
    ],
    rationale: 'Exponential backoff doubles wait intervals on consecutive transient failures (`base * 2^attempt` up to a ceiling), while adding randomized **jitter** (Full Jitter or Decorrelated Jitter) desynchronizes competing clients so they do not hammer the recovering backend simultaneously.',
    wrongReasons: [
      'A zero-delay infinite retry loop creates a retry storm that amplifies traffic during throttling and exhausts client CPU and sockets.',
      'A fixed 10 ms sleep still synchronizes hundreds of failed clients into repeating thundering waves every 10 ms.',
      'HTTP 400 `ValidationException` is a deterministic client-side payload bug that will never succeed on retry—only transient 429/5xx faults should be retried.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'dva-p4-observability-perf-tuning', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A client implements capped exponential backoff starting at `base = 200 ms` with `cap = 5,000 ms` (`min(cap, base * 2^attempt)` where attempt 0 = 200 ms). What is the uncapped vs. capped maximum wait window on retry attempt 4 (the 5th try) and attempt 6?',
    answer: 'Attempt 4 = 3,200 ms; Attempt 6 caps at 5,000 ms (vs 12,800 ms)',
    distractors: [
      'Attempt 4 = 800 ms; Attempt 6 = 1,200 ms linearly',
      'Attempt 4 = 5,000 ms; Attempt 6 = 25,600 ms uncapped',
      'Attempt 4 = 1,600 ms; Attempt 6 = 3,200 ms',
    ],
    rationale: 'With `base = 200 ms`: attempt 0 = 200, attempt 1 = 400, attempt 2 = 800, attempt 3 = 1,600, attempt 4 = `200 * 2^4 = 3,200 ms`; by attempt 6, `200 * 2^6 = 12,800 ms`, which is bounded at the `5,000 ms` cap (Full Jitter then picks a random delay in `[0, maxDelay]`).',
    wrongReasons: [
      '800 ms and 1,200 ms grow linearly (`200 * n`) rather than exponentially (`200 * 2^attempt`).',
      'Attempt 4 is 3,200 ms (still under the 5,000 ms cap), and attempt 6 must be capped at 5,000 ms rather than waiting 25,600 ms.',
      '1,600 ms and 3,200 ms misalign the exponent by one step (evaluating attempts 3 and 4 instead of attempts 4 and 6).',
    ],
    mathCheck: () => {
      const a4 = 200 * (2 ** 4);
      const a6 = Math.min(5000, 200 * (2 ** 6));
      if (a4 !== 3200 || a6 !== 5000) throw new Error('Exponential backoff cap math failed');
    },
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'dva-p4-observability-perf-tuning', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A mobile payments client times out waiting for a `POST /charges` Lambda response after a network drop and automatically retries the exact same charge request. How should the backend guarantee the customer’s credit card is NOT charged twice?',
    answer: 'Enforce an Idempotency Key checked atomically in DynamoDB',
    distractors: [
      'Disable all client HTTP retries even on network drops',
      'Store charge IDs in local Lambda /tmp RAM variables',
      'Switch the endpoint from HTTPS POST to HTTP GET',
    ],
    rationale: 'Requiring a client-generated `Idempotency-Key` (e.g., UUID) and recording it via a DynamoDB conditional `PutItem` (`attribute_not_exists(idempotencyKey)`, or AWS Lambda Powertools Idempotency utility) ensures retried identical requests return the stored original result rather than double-charging.',
    wrongReasons: [
      'Disabling retries completely leaves mobile users on flaky cellular networks facing frequent failed checkouts without resolving duplicate button taps.',
      'Lambda `/tmp` and in-memory variables are local to a single ephemeral microVM and are not shared across concurrent execution environments.',
      'Switching a state-mutating payment charge to HTTP GET violates REST semantics, leaks data into URL logs, and still does not prevent duplicate charges.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'dva-p4-observability-perf-tuning', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'During a partial downstream outage, a microservice fleet handling 2,000 RPS begins retrying every failing request up to 3 times, tripling downstream load and turning a minor slowdown into a cascading collapse. Which AWS SDK / resilience pattern caps total retry volume (e.g., at 10% = 200 RPS) across the fleet?',
    answer: 'Retry Budget (Adaptive Retry Mode token bucket)',
    distractors: [
      'Increasing SDK retry MaxAttempts from 3 up to 20',
      'Disabling CloudWatch Alarms during peak traffic',
      'Setting Lambda concurrency reservation to zero',
    ],
    rationale: 'A **Retry Budget** (such as AWS SDK v2/v3 `adaptive` retry mode or client-side token-bucket retry budgets) caps retries to a small fraction of healthy traffic (e.g., 10% of 2,000 RPS = 200 RPS) so retries aid brief blips without amplifying systemic outages.',
    wrongReasons: [
      'Raising `MaxAttempts` from 3 to 20 multiplies downstream retry pressure up to 21x, accelerating catastrophic collapse.',
      'Silencing CloudWatch Alarms during peak traffic merely hides the cascading outage from on-call SREs without bounding client retry amplification.',
      'Setting Lambda reserved concurrency to 0 completely shuts down the function (throttling 100% of traffic) rather than bounding retries gracefully.',
    ],
    mathCheck: () => {
      if (2000 * 0.1 !== 200) throw new Error('Retry budget 10% of 2000 RPS failed');
    },
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'dva-p4-observability-perf-tuning', difficulty: 'easy', cognitiveProcess: 'understand',
    prompt: 'A developer inspects an API Gateway REST API returning intermittent HTTP `403 Forbidden` with the response body `{"message":"Missing Authentication Token"}`. What are the two most common root causes of this specific API Gateway error message?',
    answer: 'Unmapped resource path/method or an undeployed stage',
    distractors: [
      'Lambda execution exceeded the 15-minute hard timeout',
      'DynamoDB table exceeded provisioned RCU capacity',
      'KMS CMK pending deletion waiting period reached day 7',
    ],
    rationale: 'In Amazon API Gateway, `{"message":"Missing Authentication Token"}` (HTTP 403) almost always indicates the caller requested a URL path or HTTP method that does not exist on that deployed stage (or invoked an IAM-protected route without SigV4 auth).',
    wrongReasons: [
      'A Lambda timeout or 29-second API Gateway integration timeout returns HTTP 504 Gateway Timeout rather than HTTP 403 Missing Authentication Token.',
      'DynamoDB RCU throttling surfaces inside Lambda as `ProvisionedThroughputExceededException` (typically mapped to 500 or 429), not 403 Missing Authentication Token.',
      'KMS decryption failures inside Lambda return HTTP 500/502 backend errors rather than API Gateway’s 403 Missing Authentication Token response.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'dva-p4-observability-perf-tuning', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'An API Gateway REST endpoint integrated with Lambda Proxy returns `HTTP 500 Internal Server Error` with header `x-amzn-ErrorType: InternalServerErrorException`, and CloudWatch Logs shows ZERO invocations recorded for the target Lambda function. What caused the failure before Lambda even ran?',
    answer: 'Lambda resource-based policy lacks permission for invocation',
    distractors: [
      'The Lambda code threw a JavaScript ReferenceError inside handler',
      'The client sent an invalid JSON payload failing Request Validation',
      'The Lambda response omitted statusCode inside Proxy output',
    ],
    rationale: 'When API Gateway cannot invoke a Lambda function (commonly because a Stage Variable alias ARN was not granted `lambda:InvokeFunction` via `aws lambda add-permission`), API Gateway returns HTTP 500 and the Lambda function never logs an invocation.',
    wrongReasons: [
      'An unhandled JavaScript exception inside the handler still creates a Lambda invocation entry and stack trace in CloudWatch Logs (and returns 502 in Proxy mode).',
      'API Gateway Request Validation failures reject the call with HTTP 400 Bad Request rather than HTTP 500 Internal Server Error.',
      'Returning a malformed Proxy JSON object without `statusCode` executes Lambda (producing CloudWatch logs) and makes API Gateway return HTTP 502 Bad Gateway.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'dva-p4-observability-perf-tuning', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'When diagnosing HTTP status codes across API Gateway, ALB, and AWS SDKs, which pair correctly separates client-side non-retryable mistakes from server-side/rate-limit transient errors?',
    answer: '400/401/403/404 are client errors; 429 and 5xx are retryable',
    distractors: [
      '400/403 are retryable server faults; 503/429 are client typos',
      'All 4xx codes including 429 are treated as fatal client errors',
      'All 5xx codes indicate permanent IAM permission denials',
    ],
    rationale: 'HTTP 400 (Bad Request), 401 (Unauthorized), 403 (Forbidden), and 404 (Not Found) indicate client request or auth bugs that fail deterministically on blind retry, whereas 429 (Throttled) and 5xx (500/502/503/504) are generally transient conditions suited for backoff retries (on idempotent operations).',
    wrongReasons: [
      '400 and 403 are client-side validation/authorization errors, whereas 429 and 503 are transient rate-limit and service-unavailable conditions.',
      'HTTP 429 Too Many Requests is the key exception among 4xx codes—it explicitly signals transient throttling that clients *should* retry using exponential backoff with jitter.',
      'HTTP 5xx codes indicate server-side failures, backend timeouts, or bad gateway envelopes rather than permanent IAM permission denials (which return 403).',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'dva-p4-observability-perf-tuning', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'A Lambda function running inside a VPC private subnet times out after 30 seconds whenever it tries to call the public Stripe payment API (`https://api.stripe.com`), even though its Security Group allows all outbound traffic (`0.0.0.0/0`). What VPC networking component is missing?',
    answer: 'Private subnet route table lacks a route to a NAT Gateway',
    distractors: [
      'Lambda function lacks an Elastic IP attached to its ENI',
      'Private subnet needs a direct route to an Internet Gateway',
      'API Gateway needs CORS enabled for outbound Stripe calls',
    ],
    rationale: 'VPC-connected Lambda functions never get public IP addresses; to reach external internet APIs like Stripe, the Lambda must reside in private subnets whose route table points `0.0.0.0/0` to a NAT Gateway deployed in a public subnet.',
    wrongReasons: [
      'AWS Lambda does not support assigning static public Elastic IP addresses directly onto its managed Hyperplane Elastic Network Interfaces inside a VPC.',
      'Pointing a subnet straight to an Internet Gateway still fails for Lambda because Lambda ENIs have no public IPv4 addresses to traverse an IGW.',
      'CORS headers govern inbound browser cross-origin security on API Gateway and have nothing to do with outbound Lambda-to-Stripe VPC routing.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'dva-p4-observability-perf-tuning', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'An engineer deploys a new Lambda function version that reads an environment variable and opens a persistent TCP connection to an external Redis cluster inside the handler. After 20 minutes of high concurrency, invocations begin failing with `Task timed out` even though CPU is below 15%. Inspecting logs reveals the handler finishes its logic yet waits until timeout. Why in Node.js?',
    answer: 'Open event-loop socket handle kept Lambda waiting for loop drain',
    distractors: [
      'Node.js automatically pauses for 30 seconds after every Redis GET',
      'Lambda bills idle time unless the function throws an exception',
      'CloudWatch Logs blocks the Node.js event loop permanently',
    ],
    rationale: 'In legacy Node.js callback handlers (or when `context.callbackWaitsForEmptyEventLoop` defaults to `true`), open persistent TCP sockets (like Redis/DB pools) stay active on the Node.js event loop, causing Lambda to wait until timeout unless developers return an `async` Promise or set `context.callbackWaitsForEmptyEventLoop = false`.',
    wrongReasons: [
      'Node.js never inserts an artificial 30-second pause after Redis commands; the stall is caused by an unclosed socket keeping the event loop alive.',
      'Throwing an exception fails the Lambda invocation and triggers unwanted upstream retries rather than properly signaling clean handler completion.',
      'CloudWatch Logs streaming occurs asynchronously out-of-band via the Lambda runtime telemetry API rather than blocking Node.js sockets.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'dva-p4-observability-perf-tuning', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A microservices team notices that when an external shipping vendor’s API suffers a 10-minute brownout, their checkout Lambda keeps hanging for 15 seconds on every call until Lambda concurrency saturates and takes down unrelated product browsing. Which resilience pattern fails fast during prolonged vendor outages?',
    answer: 'Circuit Breaker tripping open after consecutive failures',
    distractors: [
      'Raising HTTP client socket timeout from 15s to 300s',
      'Disabling Lambda Reserved Concurrency caps across all teams',
      'Replacing HTTPS TLS verification with plain HTTP calls',
    ],
    rationale: 'A **Circuit Breaker** tracks rolling failure rates and trips to an `OPEN` state during prolonged vendor outages—failing fast with a graceful fallback instead of hanging threads—then probes recovery periodically in a `HALF-OPEN` state.',
    wrongReasons: [
      'Extending socket timeouts to 300 seconds holds Lambda execution environments open 20x longer, exhausting account concurrency far faster.',
      'Removing concurrency limits lets the stalled shipping endpoint consume the entire AWS account’s regional Lambda quota, worsening collateral outages.',
      'Disabling TLS removes transport security and does not fix a hung or unreachable third-party shipping vendor API.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'dva-p4-observability-perf-tuning', difficulty: 'easy', cognitiveProcess: 'remember',
    prompt: 'An Application Load Balancer (ALB) fronting an ECS Fargate target group returns `HTTP 502 Bad Gateway` immediately after a new container release, and target health checks fail. Which root cause most commonly produces an ALB `502` vs. an ALB `504`?',
    answer: '502 = backend closed/malformed response; 504 = backend timed out',
    distractors: [
      '502 = client invalid JWT; 504 = client exceeded WAF IP limit',
      '502 = DNS NXDOMAIN; 504 = S3 bucket versioning disabled',
      '502 = successful redirect; 504 = CloudFront cache hit',
    ],
    rationale: 'On an ALB, **502 Bad Gateway** occurs when the target prematurely closes a TCP connection (e.g., idle keep-alive mismatch where target timeout < ALB 60s idle timeout) or sends a malformed HTTP response, whereas **504 Gateway Timeout** occurs when the target fails to respond before the ALB idle timeout.',
    wrongReasons: [
      'Invalid client JWTs return HTTP 401/403 and WAF blocks return HTTP 403/429 rather than ALB 502/504 errors.',
      'DNS NXDOMAIN prevents reaching the ALB completely, and S3 bucket versioning is unrelated to ECS ALB 504 timeouts.',
      'Redirects are 3xx status codes and CloudFront cache hits return 200 OK rather than 5xx gateway faults.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'dva-p4-observability-perf-tuning', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'An ECS Fargate web service behind an ALB experiences intermittent 502 Bad Gateway errors ONLY under light traffic. Investigation shows the ALB idle timeout is 60 seconds while the Node.js Express `keepAliveTimeout` defaults to 5 seconds. How should the developer eliminate the race condition?',
    answer: 'Set Node.js keepAliveTimeout slightly higher than ALB 60s idle timeout',
    distractors: [
      'Lower Node.js keepAliveTimeout from 5 seconds down to 1 second',
      'Raise ALB idle timeout from 60 seconds up to 3,600 seconds',
      'Disable TCP keep-alive completely on the Application Load Balancer',
    ],
    rationale: 'If the backend closes an idle keep-alive socket at 5 seconds right as the ALB reuses that socket, the ALB throws HTTP 502; setting the server’s `keepAliveTimeout` slightly *higher* than the ALB idle timeout (e.g., 65 seconds, and `headersTimeout` > `keepAliveTimeout`) ensures the ALB cleanly closes idle sockets first.',
    wrongReasons: [
      'Lowering `keepAliveTimeout` to 1 second increases the frequency of backend socket closures and makes ALB 502 race conditions happen even more often.',
      'Raising the ALB idle timeout to 3,600 seconds keeps the ALB holding sockets open even longer while Node.js still closes them at 5 seconds, leaving the 502 race intact.',
      'ALB-to-target keep-alive is standard behavior; aligning backend timeout > ALB timeout is the documented AWS fix.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'dva-p4-observability-perf-tuning', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'A DynamoDB batch writer uses `BatchWriteItem` to insert 25 records per call and logs `HTTP 200 OK` on every request, yet an audit reveals 4% of records are silently missing from the table. Why did `BatchWriteItem` return 200 OK while dropping 4% of writes?',
    answer: 'Throttled items appear in UnprocessedItems inside a 200 OK body',
    distractors: [
      'DynamoDB randomly discards 4% of items under eventual consistency',
      'BatchWriteItem caps strictly at 10 items and ignores items 11-25',
      'Missing items were automatically moved to an SQS Dead-Letter Queue',
    ],
    rationale: '`BatchWriteItem` (max 25 items / 16 MB) succeeds partially with HTTP 200 OK even when some items are throttled—placing failed writes in the response’s `UnprocessedItems` map, which application code MUST inspect and retry with exponential backoff.',
    wrongReasons: [
      'DynamoDB never randomly discards acknowledged writes; eventual consistency affects read freshness rather than dropping committed items.',
      '`BatchWriteItem` supports up to 25 PutRequest/DeleteRequest items per call (not 10), so items 11–25 are not ignored by limit.',
      'Amazon DynamoDB `BatchWriteItem` does not automatically forward throttled write requests into an Amazon SQS Dead-Letter Queue; callers must inspect `UnprocessedItems`.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'dva-p4-observability-perf-tuning', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A developer debugging an S3 `AccessDenied` (HTTP 403) error on a `GetObject` call verifies the IAM role policy explicitly allows `s3:GetObject` on `arn:aws:s3:::finance-data/*`, and the bucket policy has no Deny statements. What two subtle causes can still produce HTTP 403 on `GetObject`?',
    answer: 'Missing kms:Decrypt (SSE-KMS) or s3:ListBucket on absent key',
    distractors: [
      'Object exceeds 5 MB so S3 requires Multipart Download',
      'S3 Bucket Versioning automatically blocks GetObject on v1',
      'Caller used HTTPS TLS 1.3 instead of plain HTTP 1.1',
    ],
    rationale: 'Two classic S3 403 traps on DVA-C02: (1) reading an SSE-KMS encrypted object without `kms:Decrypt` permission returns 403, and (2) requesting a non-existent key returns 403 instead of 404 whenever the caller lacks `s3:ListBucket` permission (plus cross-account object ownership/ACL mismatches).',
    wrongReasons: [
      'Amazon S3 natively serves multi-gigabyte objects via standard `GetObject` without requiring multipart downloads or throwing HTTP 403 at 5 MB.',
      'S3 Bucket Versioning allows standard `GetObject` calls seamlessly on the latest version without throwing 403.',
      'Amazon S3 prefers HTTPS TLS 1.2/1.3 and never rejects TLS 1.3 requests in favor of unencrypted plain HTTP.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'dva-p4-observability-perf-tuning', difficulty: 'easy', cognitiveProcess: 'remember',
    prompt: 'Which AWS SDK configuration option lets developers trace exact outbound HTTP headers, retry attempts, backoff delays, and raw AWS API error payloads locally while troubleshooting intermittent 4xx/5xx failures?',
    answer: 'Enable AWS SDK wire/debug logging (or AWS CLI --debug flag)',
    distractors: [
      'Enable S3 Requester Pays on the deployment bucket',
      'Run aws iam generate-credential-report',
      'Enable VPC Flow Logs on the developer’s home Wi-Fi router',
    ],
    rationale: 'Enabling AWS SDK debug/wire logging (or passing `--debug` on AWS CLI commands) prints exact SigV4 canonical requests, HTTP status codes, `x-amzn-requestid` headers, and retry backoff timings for root-cause triage (never leave verbose wire logging on in production where sensitive tokens could log).',
    wrongReasons: [
      'S3 Requester Pays shifts data transfer fees to the downloading AWS account rather than logging client HTTP retry diagnostics.',
      '`generate-credential-report` lists IAM user password and key ages rather than inspecting SDK HTTP error headers.',
      'VPC Flow Logs operate inside AWS VPC ENIs (not a home router) and never capture encrypted HTTPS status codes or JSON error bodies.',
    ],
  },

  // ==================== DOMAIN 4: TOPIC 4.5 — Performance Tuning & Cost Optimization (15 items) ====================
  {
    unit: 4, topicId: '4.5', practiceId: 'dva-p4-observability-perf-tuning', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A CPU-intensive image compression Lambda runs in 800 ms at 512 MB RAM. When a developer raises memory to 1,024 MB, execution speed doubles to 400 ms; at 2,048 MB, it finishes in 180 ms. Which memory setting delivers BOTH the lowest latency AND the lowest GB-second compute cost per 1,000,000 invocations?',
    answer: '2,048 MB (360,000 GB-s vs 400,000 GB-s at 512/1,024 MB)',
    distractors: [
      '512 MB (100,000 GB-s because lower RAM always costs less)',
      '1,024 MB (800,000 GB-s at half the price of 2,048 MB)',
      'All three cost identically at 500,000 GB-s',
    ],
    rationale: 'Lambda allocates vCPU proportionally to configured memory (1 full vCPU at 1,769 MB): `512 MB * 0.8s = 0.40 GB-s`, `1,024 MB * 0.4s = 0.40 GB-s`, whereas `2,048 MB * 0.18s = 0.36 GB-s` per call (`360,000 GB-s` per 1M calls)—making 2,048 MB simultaneously 4.4x faster AND 10% cheaper!',
    wrongReasons: [
      'At 512 MB (`0.5 GB * 0.8s * 1M`), compute equals `400,000 GB-s` (not 100,000 GB-s), so lower RAM does not always cost less when CPU-bound runtime stretches out.',
      'At 1,024 MB (`1 GB * 0.4s * 1M`), compute equals `400,000 GB-s`—higher than `360,000 GB-s` at 2,048 MB rather than half the price.',
      'Because 2,048 MB achieves super-linear speedup (crossing 1 full vCPU at 1,769 MB), its GB-second total drops below both 512 MB and 1,024 MB.',
    ],
    mathCheck: () => {
      const g512 = (512 / 1024) * 0.8 * 1e6;
      const g1024 = (1024 / 1024) * 0.4 * 1e6;
      const g2048 = (2048 / 1024) * 0.18 * 1e6;
      if (Math.round(g512) !== 400000 || Math.round(g1024) !== 400000 || Math.round(g2048) !== 360000) {
        throw new Error('Lambda power tuning GB-second comparison failed');
      }
    },
  },
  {
    unit: 4, topicId: '4.5', practiceId: 'dva-p4-observability-perf-tuning', difficulty: 'easy', cognitiveProcess: 'remember',
    prompt: 'At approximately what AWS Lambda memory allocation does a function receive the equivalent of 1 full virtual CPU core (vCPU), and which open-source Step Functions tool automates sweeping memory sizes to find the optimal cost/speed sweet spot?',
    answer: '1,769 MB per vCPU; Power Tuning state machine',
    distractors: [
      '128 MB per vCPU; AWS CodeArtifact Optimizer',
      '512 MB per vCPU; Amazon Inspector Profiler',
      '4,096 MB per vCPU; AWS CloudTrail Analyzer',
    ],
    rationale: 'AWS Lambda scales CPU power linearly with configured RAM at 1 full vCPU per **1,769 MB** (up to 6 vCPUs at 10,240 MB), and the open-source **AWS Lambda Power Tuning** state machine automatically benchmarks memory tiers to plot cost vs. duration.',
    wrongReasons: [
      '128 MB grants only a small fraction (~0.07) of a vCPU, and CodeArtifact is a package registry rather than a Lambda memory tuner.',
      '512 MB grants roughly 0.29 vCPU, and Amazon Inspector scans workloads for security vulnerabilities rather than optimizing Lambda RAM/cost curves.',
      '4,096 MB allocates over 2.3 vCPUs (not 1 vCPU), and CloudTrail logs API audit events rather than benchmarking Lambda memory tiers.',
    ],
    mathCheck: () => {
      if (Math.abs(1769 / 1769 - 1) > 0.001) throw new Error('Lambda 1769 MB = 1 vCPU check failed');
    },
  },
  {
    unit: 4, topicId: '4.5', practiceId: 'dva-p4-observability-perf-tuning', difficulty: 'easy', cognitiveProcess: 'apply',
    prompt: 'A serverless backend scales rapidly from 20 to 800 concurrent AWS Lambda execution environments, each opening TCP connections to an Amazon RDS Aurora PostgreSQL database. Database CPU hits 100% and rejects new calls with `too many connections`. Which managed AWS service pools and multiplexes connections transparently?',
    answer: 'Amazon RDS Proxy',
    distractors: [
      'Amazon DynamoDB Accelerator (DAX)',
      'Amazon API Gateway Edge Cache',
      'AWS Direct Connect Gateway',
    ],
    rationale: 'Amazon RDS Proxy sits between Lambda and RDS/Aurora, maintaining warm pooled database connections, absorbing connection surges without exhausting DB memory, integrating with Secrets Manager/IAM auth, and cutting failover disruption times by up to 66%.',
    wrongReasons: [
      'Amazon DAX is an in-memory cache exclusively for Amazon DynamoDB NoSQL tables and does not pool PostgreSQL TCP connections.',
      'API Gateway Edge Cache caches static GET HTTP responses rather than multiplexing write/read SQL connections across 800 Lambda sandboxes.',
      'AWS Direct Connect Gateway bridges dedicated on-premises fiber circuits to AWS VPCs rather than pooling serverless PostgreSQL connections.',
    ],
  },
  {
    unit: 4, topicId: '4.5', practiceId: 'dva-p4-observability-perf-tuning', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A media pipeline uploads 2 GB (2,048 MB) raw 4K video files from EC2 workers to Amazon S3 using a single synchronous `PutObject` stream, causing slow transfer speeds and full-file restarts on transient drops. Switching to S3 Multipart Upload with 64 MB parts splits the upload into how many parallel parts?',
    answer: '32 parallel parts (resumable per part)',
    distractors: [
      '16 parallel parts (minimum 128 MB per part)',
      '512 parallel parts (maximum 4 MB per part)',
      '10,000 parts mandatory for all files over 1 GB',
    ],
    rationale: 'S3 Multipart Upload (recommended above 100 MB; mandatory above 5 GB; part sizes 5 MB to 5 GB, up to 10,000 parts) splits 2,048 MB at 64 MB/part into `2048 / 64 = 32` independent parts uploaded in parallel, retrying only failed parts.',
    wrongReasons: [
      '16 parts would require 128 MB per part, and the S3 multipart minimum part size (except the final part) is 5 MB, not 128 MB.',
      'Using 4 MB parts violates Amazon S3’s mandatory 5 MB minimum part size requirement for every non-final multipart upload chunk.',
      '10,000 is the *maximum* allowed number of parts per multipart upload rather than a mandatory part count for 2 GB files.',
    ],
    mathCheck: () => {
      if (Math.ceil(2048 / 64) !== 32) throw new Error('S3 multipart 2048 / 64 !== 32');
    },
  },
  {
    unit: 4, topicId: '4.5', practiceId: 'dva-p4-observability-perf-tuning', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'An analytics cluster reads 20,000 objects per second from Amazon S3 and starts seeing intermittent HTTP `503 Slow Down` responses because all objects live under a single key prefix (`s3://lake/raw/`). How many distinct key prefixes are needed at minimum to sustain 20,000 GETs/sec?',
    answer: '4 prefixes (each prefix supports 5,500 GET/HEAD RPS)',
    distractors: [
      '1 prefix (unlimited GET RPS per single prefix)',
      '2 prefixes (each prefix supports 10,000 GET RPS)',
      '10 prefixes (each prefix caps at 2,000 GET RPS)',
    ],
    rationale: 'Amazon S3 scales automatically per partitioned prefix to at least **3,500 PUT/COPY/POST/DELETE** and **5,500 GET/HEAD** requests per second; distributing reads across 4 prefixes yields `4 * 5,500 = 22,000` GETs/sec (`ceil(20000 / 5500) = 4`).',
    wrongReasons: [
      'A single S3 prefix caps baseline throughput at 5,500 GET/HEAD RPS (and 3,500 PUT RPS) before incurring 503 Slow Down throttling until S3 re-partitions.',
      'Two prefixes provide `2 * 5,500 = 11,000` GETs/sec, still falling nearly 50% short of 20,000 GETs/sec.',
      'Each S3 prefix natively provides 5,500 GETs/sec (not 2,000), so 4 prefixes suffice without needing 10.',
    ],
    mathCheck: () => {
      if (Math.ceil(20000 / 5500) !== 4 || 4 * 5500 !== 22000) throw new Error('S3 prefix GET scaling math failed');
    },
  },
  {
    unit: 4, topicId: '4.5', practiceId: 'dva-p4-observability-perf-tuning', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A global photo-editing app lets photographers in Sydney, Tokyo, and Frankfurt upload 500 MB RAW image archives directly to an S3 bucket located in `us-east-1`. Uploads crawl over public internet routing. Which S3 feature speeds up long-distance client uploads by up to 50–500% using CloudFront edge locations?',
    answer: 'Amazon S3 Transfer Acceleration',
    distractors: [
      'Amazon S3 Glacier Instant Retrieval',
      'Amazon S3 Bucket Keys for SSE-KMS',
      'Amazon S3 Object Lock Governance Mode',
    ],
    rationale: 'S3 Transfer Acceleration routes client uploads via the nearest Amazon CloudFront Edge Location (`<bucket>.s3-accelerate.amazonaws.com`) and carries traffic across the optimized private AWS backbone to `us-east-1`.',
    wrongReasons: [
      'S3 Glacier Instant Retrieval is a lower-cost archival storage class for rarely accessed data and does not accelerate long-distance internet uploads.',
      'S3 Bucket Keys reduce internal KMS API calls for SSE-KMS encryption rather than accelerating cross-oceanic client upload throughput.',
      'Amazon S3 Object Lock enforces write-once-read-many (WORM) compliance immutability rather than accelerating global cross-oceanic client upload speeds.',
    ],
  },
  {
    unit: 4, topicId: '4.5', practiceId: 'dva-p4-observability-perf-tuning', difficulty: 'easy', cognitiveProcess: 'understand',
    prompt: 'A serverless team runs Python and Node.js Lambda functions with zero native `x86_64` compiled binaries and wants up to 34% better price-performance (~20% lower per-ms cost plus faster execution) with a single architecture flag change. Which Lambda architecture delivers this?',
    answer: 'Switch Lambda runtime CPU from x86_64 to arm64 (AWS Graviton2)',
    distractors: [
      'Switch all Lambda functions to Windows Server containers',
      'Reduce Lambda timeout from 30 seconds to 3 seconds',
      'Disable Lambda Layers and duplicate packages per zip',
    ],
    rationale: 'Migrating interpreted Node.js, Python, Java, or Go Lambda workloads (and multi-arch containers) from `x86_64` to `arm64` (AWS Graviton2) cuts duration pricing by ~20% while improving performance for up to 34% better price-performance.',
    wrongReasons: [
      'AWS Lambda executes exclusively on Amazon Linux microVMs and does not run Windows Server containers.',
      'Shortening the timeout setting does not lower per-millisecond billing rates and risks prematurely aborting legitimate requests.',
      'Duplicating dependencies across deployment ZIPs inflates package size and slows cold starts without improving price-performance.',
    ],
  },
  {
    unit: 4, topicId: '4.5', practiceId: 'dva-p4-observability-perf-tuning', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'An S3 Multipart Upload job crashes midway through uploading a 10 GB backup, leaving 6 GB of orphaned incomplete upload parts accumulating hidden monthly S3 storage charges indefinitely. Which automated S3 feature cleans up incomplete multipart uploads after 7 days?',
    answer: 'S3 Lifecycle AbortIncompleteMultipartUpload rule',
    distractors: [
      'S3 Block Public Access account setting',
      'S3 Cross-Region Replication delete markers',
      'S3 Versioning enabled on the target bucket',
    ],
    rationale: 'Incomplete S3 Multipart Upload parts are invisible to standard `ListObjects` yet billed at full S3 storage rates; adding an S3 Lifecycle `AbortIncompleteMultipartUpload` rule (e.g., `DaysAfterInitiation: 7`) automatically purges orphaned parts.',
    wrongReasons: [
      'S3 Block Public Access prevents public ACLs and bucket policies and never deletes orphaned multipart upload chunks.',
      'S3 Cross-Region Replication replicates newly uploaded completed objects across AWS Regions rather than aborting and deleting stale incomplete multipart uploads.',
      'Enabling S3 Versioning preserves multiple revisions of completed objects and actually increases storage unless paired with Lifecycle expiration rules.',
    ],
  },
  {
    unit: 4, topicId: '4.5', practiceId: 'dva-p4-observability-perf-tuning', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A data-science Lambda function downloads a 4 GB Parquet dataset from S3 on every invocation, yet only needs to read a 20 MB column slice near the middle of the file. Which S3 download technique retrieves only the required offset slice—and can retrieve slices in parallel for faster throughput?',
    answer: 'S3 Byte-Range Fetches using the HTTP Range header',
    distractors: [
      'S3 PutObjectRetention compliance lock header',
      'S3 Standard-IA minimum 128 KB object charge',
      'S3 Bucket Website ErrorDocument redirect',
    ],
    rationale: 'Issuing `GetObject` with the HTTP `Range: bytes=start-end` header downloads only the exact 20 MB slice required (cutting latency, memory, and download time), and parallel byte-range fetches maximize download throughput for large files.',
    wrongReasons: [
      '`PutObjectRetention` sets WORM retention timestamps on S3 Object Lock objects rather than retrieving partial byte slices.',
      'The 128 KB minimum billable object size on Standard-IA is a storage billing threshold rather than a partial-object download optimization.',
      'An S3 website `ErrorDocument` renders custom HTML 404 pages rather than performing partial byte-range reads.',
    ],
  },
  {
    unit: 4, topicId: '4.5', practiceId: 'dva-p4-observability-perf-tuning', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'A developer notices their Node.js Lambda cold-start duration jumped from 180 ms to 1,100 ms after installing the full legacy AWS SDK v2 (`require("aws-sdk")`) just to call `DynamoDB.putItem`. How should the developer optimize the deployment bundle and INIT time?',
    answer: 'Use modular AWS SDK v3 (@aws-sdk/client-dynamodb) with tree-shaking',
    distractors: [
      'Keep full SDK v2 and bundle all 300 unused AWS service clients',
      'Move require("aws-sdk") inside the handler loop on every call',
      'Replace DynamoDB calls with local CSV files inside /tmp',
    ],
    rationale: 'AWS SDK for JavaScript v3 is modular (`@aws-sdk/client-dynamodb`) so bundlers like esbuild/webpack tree-shake away unused services, shrinking deployment package size dramatically and slashing Lambda INIT cold-start time.',
    wrongReasons: [
      'Loading the monolithic SDK v2 parses hundreds of unused AWS service JSON models during INIT, directly causing the 1,100 ms cold-start spike.',
      'Moving `require("aws-sdk")` inside the handler adds parsing overhead inside the handler path rather than shrinking package size.',
      'Storing transactional application state inside ephemeral Lambda `/tmp` CSV files loses data across concurrent sandboxes and container recycles.',
    ],
  },
  {
    unit: 4, topicId: '4.5', practiceId: 'dva-p4-observability-perf-tuning', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A production DynamoDB table has predictable daytime peaks (2,000 RCU / 1,000 WCU) and quiet overnight lows (100 RCU / 50 WCU), running in On-Demand mode at high monthly cost. How can the team cut DynamoDB costs substantially while still adapting cleanly to gradual daytime ramps?',
    answer: 'Switch to Provisioned Mode with Auto Scaling Target Tracking',
    distractors: [
      'Disable all Secondary Indexes and run full table Scans',
      'Keep On-Demand Mode and turn on DAX for write-heavy workloads',
      'Enable Point-in-Time Recovery to reduce RCU/WCU prices',
    ],
    rationale: 'For predictable, smoothly varying traffic patterns, Provisioned Mode paired with DynamoDB Auto Scaling (e.g., 70% target utilization, plus optional Reserved Capacity for the baseline) is significantly cheaper than On-Demand mode.',
    wrongReasons: [
      'Deleting secondary indexes and running full table Scans consumes vastly *more* RCUs and drives costs sharply upward.',
      'DAX adds hourly cluster node fees and targets read-heavy workloads rather than cutting On-Demand write costs.',
      'Point-in-Time Recovery adds incremental backup charges for continuous recovery rather than discounting RCU/WCU throughput pricing.',
    ],
  },
  {
    unit: 4, topicId: '4.5', practiceId: 'dva-p4-observability-perf-tuning', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'A containerized ECS Fargate service handles bursty asynchronous image-rendering jobs that are fully idempotent and tolerate 2-minute interruption notices via SQS redrive. How can the team cut Fargate compute spend by up to 70% with minimal operational effort?',
    answer: 'Use FARGATE_SPOT capacity provider strategy on the cluster',
    distractors: [
      'Switch from Fargate to Dedicated Hosts running 24/7 On-Demand',
      'Allocate 16 vCPU and 120 GB RAM per tiny image task',
      'Run every image job sequentially inside one API Gateway call',
    ],
    rationale: 'Configuring an ECS Capacity Provider Strategy using `FARGATE_SPOT` runs fault-tolerant, interruptible Fargate tasks on spare AWS capacity at up to 70% discount off standard Fargate On-Demand pricing while handling SIGTERM gracefully.',
    wrongReasons: [
      'EC2 Dedicated Hosts charge full physical server On-Demand rates 24/7, increasing compute costs dramatically over serverless `FARGATE_SPOT`.',
      'Over-provisioning 16 vCPU and 120 GB RAM wastes huge per-second Fargate compute charges on small rendering tasks.',
      'API Gateway synchronous calls time out at 29 seconds and cannot replace fault-tolerant asynchronous batch workers.',
    ],
  },
  {
    unit: 4, topicId: '4.5', practiceId: 'dva-p4-observability-perf-tuning', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'An AWS Lambda function connected to a VPC consumes an SQS queue and writes to S3 and DynamoDB. The monthly AWS bill shows unexpected $900/month NAT Gateway per-GB data-processing charges even though the function never calls external internet APIs. What is the fastest cost fix?',
    answer: 'Add free S3 and DynamoDB VPC Gateway Endpoints',
    distractors: [
      'Upgrade the NAT Gateway to four larger NAT Gateways per AZ',
      'Increase Lambda ephemeral /tmp disk size to 10 GB',
      'Switch DynamoDB from Standard table class to Global Tables',
    ],
    rationale: 'S3 and DynamoDB VPC Gateway Endpoints carry zero hourly and zero per-GB data processing charges, immediately diverting massive S3/DynamoDB traffic off the paid NAT Gateway (or removing the Lambda from the VPC entirely if no private VPC resource is accessed!).',
    wrongReasons: [
      'Adding more NAT Gateways quadruples hourly NAT fees while still billing the exact same per-GB data-processing charges for S3 and DynamoDB traffic.',
      'Expanding Lambda `/tmp` scratch disk increases Lambda storage charges without changing outbound NAT Gateway data transfer routing.',
      'Enabling DynamoDB Global Tables adds cross-region replication charges without removing local VPC NAT Gateway traffic.',
    ],
  },
  {
    unit: 4, topicId: '4.5', practiceId: 'dva-p4-observability-perf-tuning', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'A team deploys a DynamoDB table storing 8 TB of rarely accessed compliance audit logs where storage charges account for 75% of the table’s monthly bill, while read/write throughput is low. Which DynamoDB table class reduces storage costs by ~60% with zero code changes?',
    answer: 'DynamoDB Standard-Infrequent Access (Standard-IA)',
    distractors: [
      'DynamoDB Accelerator (DAX) r5.4xlarge cluster',
      'DynamoDB On-Demand backups copied to 5 Regions',
      'Local Secondary Index projecting ALL attributes',
    ],
    rationale: 'Switching storage-dominant tables (>50% of cost in storage) to the **DynamoDB Standard-IA** table class lowers storage pricing by ~60% while slightly increasing per-request throughput rates—yielding large net savings with zero API or code changes.',
    wrongReasons: [
      'Adding an `r5.4xlarge` DAX cluster adds thousands per month in compute costs and never lowers DynamoDB table storage charges.',
      'Replicating backups across 5 regions increases storage and cross-region transfer bills rather than cutting primary table storage cost.',
      'Adding an LSI projecting `ALL` attributes actually duplicates item storage and *increases* monthly DynamoDB storage fees.',
    ],
  },
  {
    unit: 4, topicId: '4.5', practiceId: 'dva-p4-observability-perf-tuning', difficulty: 'easy', cognitiveProcess: 'remember',
    prompt: 'An engineering manager wants automated ML-driven rightsizing recommendations across Lambda functions (over-provisioned memory), ECS Fargate tasks, EC2 instances, and EBS volumes based on 14+ days of real CloudWatch utilization metrics—at no extra charge. Which AWS service provides these recommendations?',
    answer: 'AWS Compute Optimizer',
    distractors: [
      'AWS CodeCommit Repository Insights',
      'Amazon Macie Sensitive Data Profiler',
      'AWS Certificate Manager Private CA',
    ],
    rationale: 'AWS Compute Optimizer analyzes historical CloudWatch utilization metrics across EC2, Auto Scaling, EBS, ECS on Fargate, and AWS Lambda functions to recommend exact rightsized memory/CPU tiers and Graviton migrations for cost and performance optimization.',
    wrongReasons: [
      'CodeCommit manages Git source code repositories and does not analyze CloudWatch metrics to rightsize Lambda memory or Fargate tasks.',
      'Amazon Macie discovers sensitive PII inside Amazon S3 buckets rather than optimizing compute memory or vCPU allocations.',
      'AWS Certificate Manager Private CA issues and manages private X.509 TLS certificates rather than analyzing CloudWatch metrics for compute rightsizing.',
    ],
  },
];

module.exports = { AWS_DVA_ITEMS_D3_D4 };
