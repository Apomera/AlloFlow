#!/usr/bin/env node
'use strict';

// AWS SAA-C03 — Domain 1: Design Secure Architectures (30% = 90 items: SAA1.1-SAA1.5, 18 each).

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

const SAA_ITEMS_D1 = [
  // =========================================================================
  // SAA1.1 IAM Roles, STS, Permission Boundaries, Organizations & SCPs (18)
  // =========================================================================
  mk(1, 'SAA1.1', 'SAA1', 'foundational',
    'A Linux billing microservice running on Amazon EC2 currently reads invoices from Amazon S3 using a long-lived `AKIA` access key hardcoded inside an application config file. What is the most secure AWS-native replacement?',
    'Attach an IAM role via an EC2 instance profile and remove static keys',
    [
      'Encrypt the static AKIA access key string using Base64 inside `/etc/profile`',
      'Move the hardcoded IAM user secret key into a public Amazon S3 config object',
      'Share the AWS account root user access key across the billing Auto Scaling group',
    ],
    'Attaching an IAM role through an EC2 instance profile lets the AWS SDK fetch short-lived, automatically rotated STS credentials from IMDSv2 with zero long-lived secrets on disk.',
    [
      'Base64 is reversible encoding rather than security and leaves static credentials exposed on the host.',
      'placing IAM secret keys inside public S3 objects exposes account credentials to the internet.',
      'AWS security best practices strictly forbid creating or sharing root user access keys.',
    ]),

  mk(1, 'SAA1.1', 'SAA1', 'moderate',
    'In an AWS Organizations member account, a developer has `AdministratorAccess` attached directly to their IAM role, while the parent OU carries a Service Control Policy (SCP) allowing only `ec2:*`, `s3:*`, and `cloudwatch:*`. What happens when the developer calls `dynamodb:CreateTable`?',
    'The call is implicitly denied because dynamodb actions are outside the OU SCP',
    [
      'The call succeeds because AdministratorAccess overrides organizational SCP guardrails',
      'The call succeeds after AWS STS prompts the developer for a second MFA token',
      'The call deletes the SCP automatically because member admins outrank OU policies',
    ],
    'Effective permissions in a member account equal the intersection of active SCPs and identity policies; because `dynamodb:*` is not allowed by the OU SCP, it is implicitly denied.',
    [
      'identity policies inside a member account can never exceed the maximum ceiling set by an SCP.',
      'MFA authentication cannot bypass missing service permissions in an AWS Organizations SCP.',
      'principals inside a member account cannot detach or override management-account OU SCPs.',
    ],
    () => {
      const scp = new Set(['ec2', 's3', 'cloudwatch']);
      return !scp.has('dynamodb');
    }),

  mk(1, 'SAA1.1', 'SAA1', 'moderate',
    'Central security wants platform leads in Account B to create new IAM roles for microservices, while guaranteeing no newly created role can ever modify IAM policies or access billing—even if a lead attaches `PowerUserAccess` or `*:*`. Which mechanism enforces this?',
    'Require a mandatory IAM permission boundary on every delegated role created',
    [
      'Enable Amazon Inspector runtime scanning across every IAM user group',
      'Store a plaintext checklist inside Systems Manager Parameter Store Standard',
      'Turn on VPC Flow Logs across all private application subnets in Account B',
    ],
    'Requiring `iam:CreateRole` with a condition enforcing an `iam:PermissionsBoundary` caps the maximum effective permissions of every delegated role to the intersection with that boundary.',
    [
      'Amazon Inspector scans compute workloads for software CVEs rather than capping IAM role grants.',
      'documentation in Parameter Store does not programmatically block IAM privilege escalation.',
      'VPC Flow Logs capture IP packet metadata rather than governing IAM role creation ceilings.',
    ]),

  mk(1, 'SAA1.1', 'SAA1', 'foundational',
    'An enterprise operates 45 AWS accounts under AWS Organizations and wants workforce engineers to sign in using existing corporate SAML 2.0 / OIDC identity provider groups with role-based multi-account access and zero per-account IAM users. Which service fits best?',
    'AWS IAM Identity Center federated with the corporate identity provider',
    [
      'Amazon Cognito User Pools configured separately inside all 45 AWS accounts',
      'Forty-five standalone IAM users per engineer synced via nightly CSV scripts',
      'AWS Directory Service Simple AD deployed inside every public VPC subnet',
    ],
    'AWS IAM Identity Center centralizes workforce single sign-on across all AWS Organizations accounts using Permission Sets mapped directly to corporate IdP groups.',
    [
      'Amazon Cognito targets customer-facing mobile and web app sign-ins rather than multi-account workforce SSO.',
      'maintaining thousands of duplicate IAM users and static passwords creates severe credential-sprawl risk.',
      'deploying 45 separate Simple AD directories adds unnecessary cost without federating the existing corporate IdP.',
    ]),

  mk(1, 'SAA1.1', 'SAA1', 'challenging',
    'Security attaches an SCP `"Effect": "Deny", "Action": "ec2:RunInstances"` with condition `StringNotEquals: {"ec2:Region": ["us-east-1", "eu-central-1"]}` to the Production OU. If an administrator logged into the **AWS Organizations Management Account** launches an EC2 instance in `ap-southeast-1`, what occurs?',
    'The launch succeeds because SCPs never restrict principals in the management account',
    [
      'The launch fails with an explicit SCP deny across every account in the organization',
      'The launch pauses in AWS Step Functions awaiting manual root-account approval',
      'The instance launches in us-east-1 automatically by rewriting the API region endpoint',
    ],
    'Service Control Policies restrict only **member accounts** within AWS Organizations; principals inside the **Management Account** are never affected by SCPs (which is why workloads belong in member accounts!).',
    [
      'SCPs do not apply to IAM users or roles authenticated inside the Organizations Management Account.',
      'EC2 API calls do not pause inside Step Functions unless invoked through a custom workflow.',
      'SCP conditions never rewrite regional API endpoints to a different AWS Region.',
    ]),

  mk(1, 'SAA1.1', 'SAA1', 'moderate',
    'Legacy physical Linux servers running inside a hospital data center (outside AWS) need short-lived IAM role credentials to upload nightly encrypted backups to Amazon S3 without embedding static IAM user keys on disk. Corporate PKI already issues X.509 client certificates to each server. What should the architect configure?',
    'AWS IAM Roles Anywhere trusting the hospital certificate authority',
    [
      'EC2 Instance Metadata Service v2 (`169.254.169.254`) called over the public internet',
      'Long-lived root account access keys rotated manually every twelve months',
      'Amazon Cognito Identity Pools configured for unauthenticated guest access',
    ],
    'IAM Roles Anywhere allows non-AWS on-premises servers holding trusted X.509 certificates to exchange signed requests for short-lived STS role credentials.',
    [
      'the link-local `169.254.169.254` IMDSv2 endpoint exists strictly inside AWS EC2 hypervisors.',
      'root access keys carry unrestricted account risk and violate least-privilege credential hygiene.',
      'unauthenticated guest pools expose S3 write access broadly rather than authenticating hospital servers.',
    ]),

  mk(1, 'SAA1.1', 'SAA1', 'foundational',
    'To harden EC2 instances against Server-Side Request Forgery (SSRF) attacks stealing instance profile tokens from `http://169.254.169.254`, which EC2 metadata configuration should be enforced?',
    'Require IMDSv2 (`HttpTokens = required`) using session-oriented PUT tokens',
    [
      'Keep IMDSv1 enabled and change the metadata IP address to `10.0.0.1`',
      'Store temporary STS credentials inside world-readable `/tmp/aws_creds.json`',
      'Open inbound TCP port 80 on the EC2 security group to `169.254.169.254/32`',
    ],
    'IMDSv2 (`HttpTokens = required`) requires an initial `PUT` request with a custom TTL header to obtain a session token, defeating simple GET-based SSRF metadata credential theft.',
    [
      'the link-local metadata address `169.254.169.254` is fixed and IMDSv1 remains vulnerable to GET SSRF.',
      'writing credentials to world-readable `/tmp` files exposes tokens to every local process.',
      'IMDS traffic stays link-local on the host hypervisor rather than traversing security groups.',
    ]),

  mk(1, 'SAA1.1', 'SAA1', 'moderate',
    'An IAM user belongs to two IAM groups: `Group-Analytics` grants `"Allow": "s3:*"` on `arn:aws:s3:::corp-lake/*`, while `Group-Contractors` has `"Deny": "s3:DeleteObject"` on `arn:aws:s3:::corp-lake/*`. The bucket policy also has `"Allow": "s3:DeleteObject"` for the whole AWS account. Can this user delete an object in `corp-lake`?',
    'No, because an explicit Deny in any evaluated policy overrides every Allow',
    [
      'Yes, because resource-based S3 bucket policies always override IAM group denies',
      'Yes, because alphabetical group evaluation applies Group-Analytics before Contractors',
      'Yes, provided the user enables S3 Transfer Acceleration on the DELETE call',
    ],
    'Under AWS IAM policy evaluation logic, a single **Explicit Deny** anywhere across SCPs, resource policies, identity policies, or boundaries immediately blocks the request regardless of any Allows.',
    [
      'an explicit Allow in a same-account S3 bucket policy never overrides an explicit Deny on the IAM principal.',
      'AWS aggregates all applicable policies simultaneously without alphabetical precedence.',
      'S3 Transfer Acceleration optimizes network transport and never alters IAM authorization.',
    ],
    () => {
      const hasExplicitDeny = true;
      const hasExplicitAllow = true;
      return (hasExplicitAllow && !hasExplicitDeny) === false;
    }),

  mk(1, 'SAA1.1', 'SAA1', 'moderate',
    'A mobile fitness app needs 2,000,000 consumer users to sign in with Apple, Google, or email/password and then upload their own workout logs directly into an S3 prefix `s3://fit-logs/${cognito-identity.amazonaws.com:sub}/` without proxying files through backend EC2 servers. Which architecture scales cleanly?',
    'Amazon Cognito User Pools + Identity Pools issuing scoped STS credentials',
    [
      'Creating 2,000,000 individual IAM users inside the production AWS account',
      'AWS IAM Identity Center provisioning workforce permission sets per consumer',
      'Sharing one static S3 pre-signed PUT URL valid for five years across all phones',
    ],
    'Cognito User Pools handle consumer authentication/social login, while Cognito Identity Pools exchange that token for short-lived STS credentials scoped by `${cognito-identity.amazonaws.com:sub}` to each user own S3 prefix.',
    [
      'AWS accounts enforce strict IAM user quotas (5,000 default) and never use IAM users for millions of consumers.',
      'IAM Identity Center is designed for internal workforce employees, not millions of external mobile consumers.',
      'S3 pre-signed URLs cannot last five years (max 7 days with IAM user, shorter with STS) and would mix all user files.',
    ]),

  mk(1, 'SAA1.1', 'SAA1', 'challenging',
    'Security wants an AWS Organizations guardrail ensuring no principal in any member account can ever leave the organization OR disable Amazon GuardDuty, even if they hold full `AdministratorAccess` inside their member account. What should be implemented?',
    'Attach an SCP denying `organizations:LeaveOrganization` and GuardDuty deletion',
    [
      'Create an IAM user policy template emailed monthly to member account owners',
      'Enable AWS Trusted Advisor cost optimization checks inside each member VPC',
      'Configure an S3 bucket ACL blocking public read access on CloudWatch dashboards',
    ],
    'An AWS Organizations SCP with `"Effect": "Deny"` on `organizations:LeaveOrganization`, `guardduty:DeleteDetector`, and `guardduty:DisassociateFromMasterAccount` cannot be overridden by member-account administrators.',
    [
      'voluntary IAM templates can be modified or detached by a member-account administrator.',
      'Trusted Advisor provides advisory checks rather than preventive API authorization blocks.',
      'S3 bucket ACLs have zero control over Organizations or GuardDuty control-plane APIs.',
    ]),

  mk(1, 'SAA1.1', 'SAA1', 'moderate',
    'An AWS Lambda function in Account `111122223333` needs temporary read access to an Amazon DynamoDB table in Account `444455556666`. DynamoDB does not use S3-style public bucket ACLs. What is the standard cross-account pattern?',
    'Create an IAM role in Account 444455556666 trusting Account 111122223333 via `sts:AssumeRole`',
    [
      'Copy static root credentials from Account 444455556666 into Lambda environment variables',
      'Peer the two VPCs so IAM identity checks are bypassed automatically over private IPs',
      'Attach an S3 Origin Access Control policy onto the DynamoDB partition key',
    ],
    'Granting the Lambda execution role permission to call `sts:AssumeRole` on a least-privilege role in `444455556666` (whose trust policy allows `111122223333`) yields short-lived cross-account DynamoDB credentials.',
    [
      'embedding root credentials violates AWS security fundamentals and creates massive blast radius.',
      'VPC Peering routes network packets only and never bypasses AWS IAM authentication on DynamoDB.',
      'Origin Access Control is an Amazon CloudFront feature rather than a DynamoDB mechanism.',
    ]),

  mk(1, 'SAA1.1', 'SAA1', 'moderate',
    'A security team mandates Attribute-Based Access Control (ABAC) so engineers can start or stop EC2 instances **only** when the instance tag `Project` matches the engineer own IAM principal tag `Project`. Why is ABAC preferred over traditional RBAC as new projects launch weekly?',
    'One dynamic tag-matching IAM policy scales to new projects without policy edits',
    [
      'ABAC eliminates AWS CloudTrail logging overhead on tagged EC2 API calls',
      'ABAC bypasses AWS Organizations Service Control Policies automatically',
      'ABAC encrypts EBS volumes without needing AWS Key Management Service',
    ],
    'Using condition `"StringEquals": {"ec2:ResourceTag/Project": "${aws:PrincipalTag/Project}"}` lets new projects onboard simply by assigning tags, avoiding rewriting hundreds of static ARN lists.',
    [
      'every EC2 API call is still audited in AWS CloudTrail regardless of ABAC or RBAC.',
      'ABAC identity policies remain strictly bounded by AWS Organizations SCP ceilings.',
      'IAM tag conditions govern authorization and do not perform block-storage encryption.',
    ]),

  mk(1, 'SAA1.1', 'SAA1', 'foundational',
    'After 90 days in production, a compliance team wants to tighten overly broad IAM roles down to **strictly the actions and services each microservice actually invoked**. Which built-in IAM capability generates a least-privilege policy from real activity?',
    'IAM Access Analyzer policy generation based on CloudTrail activity logs',
    [
      'Amazon Route 53 health-check latency measurements across regions',
      'AWS Storage Gateway cached-volume read metrics in CloudWatch',
      'Amazon Elastic Transcoder preset inspection on media buckets',
    ],
    'IAM Access Analyzer inspects up to 90 days of AWS CloudTrail logs for a principal and generates a fine-grained, least-privilege IAM policy containing only observed actions.',
    [
      'Route 53 health checks monitor endpoint reachability rather than IAM API permissions.',
      'Storage Gateway metrics track iSCSI/NFS throughput, not IAM action usage.',
      'media transcoding presets have no relationship to IAM policy right-sizing.',
    ]),

  mk(1, 'SAA1.1', 'SAA1', 'challenging',
    'A third-party SaaS monitoring vendor asks you to create a cross-account IAM role in your AWS account trusting the vendor AWS account ID so they can read CloudWatch metrics. How do you prevent the **"confused deputy"** attack where another customer of that same vendor tricks the vendor into assuming *your* role?',
    'Require a unique secret `sts:ExternalId` condition in the IAM role trust policy',
    [
      'Set the IAM role maximum session duration to twelve hours instead of one hour',
      'Allow `"Principal": "*"` in the trust policy while hiding the role ARN in git',
      'Attach `ReadOnlyAccess` without any Condition block on the role trust policy',
    ],
    'Requiring `"StringEquals": {"sts:ExternalId": "<vendor-assigned-unique-id>"}` inside the `sts:AssumeRole` trust policy ensures the vendor can assume your role only when acting specifically on your tenant context.',
    [
      'extending STS session duration to 12 hours widens exposure rather than preventing confused-deputy abuse.',
      '`"Principal": "*"` lets any AWS account in the world assume the role if the ARN leaks.',
      'omitting `sts:ExternalId` leaves cross-account third-party SaaS roles vulnerable to confused-deputy attacks.',
    ]),

  mk(1, 'SAA1.1', 'SAA1', 'foundational',
    'Which credential practice is recommended immediately after creating a brand-new standalone or management AWS account?',
    'Enable MFA on root, delete any root access keys, and use admin IAM roles daily',
    [
      'Generate two root access keys and store one inside a private GitHub repository',
      'Share the root account email and password with lead DevOps engineers for speed',
      'Disable AWS CloudTrail in all Regions so root login events stay confidential',
    ],
    'Locking away the AWS account root user behind hardware/virtual MFA with zero active access keys—and performing everyday administration through short-lived IAM Identity Center / IAM roles—protects against full-account compromise.',
    [
      'root access keys grant unrestricted un-throttled control and should never be created or stored in git.',
      'sharing root credentials eliminates individual accountability and violates least privilege.',
      'disabling CloudTrail blinds security teams to unauthorized control-plane activity.',
    ]),

  mk(1, 'SAA1.1', 'SAA1', 'moderate',
    'An ECS cluster runs 12 different containerized microservices on shared EC2 container instances. Microservice A needs access to `Bucket-A` while Microservice B needs access to `Table-B`, and neither container may access the other resource. How should IAM permissions be assigned?',
    'Assign distinct ECS Task Roles (`iamRoleArn`) to each task definition',
    [
      'Attach both Bucket-A and Table-B full permissions to the shared EC2 Instance Profile',
      'Bake separate `.aws/credentials` files directly into each public Docker image',
      'Run all 12 microservices in privileged host-network mode sharing root tokens',
    ],
    'ECS **Task Roles** attach least-privilege IAM permissions to each individual container task via a task-local credential endpoint, isolating permissions cleanly even on shared EC2 hosts.',
    [
      'putting all permissions on the shared EC2 instance profile exposes both resources to every container on the host.',
      'baking credentials into Docker layers leaks static keys to anyone who pulls the image.',
      'privileged host mode breaks container isolation and violates least-privilege design.',
    ]),

  mk(1, 'SAA1.1', 'SAA1', 'moderate',
    'An organization wants to prevent any IAM principal in its workload OU from launching EC2 instances unless an `Owner` cost-allocation tag is supplied at launch time, while still allowing existing instances to run. Which control enforces this preventively before launch?',
    'An Organizations SCP denying `ec2:RunInstances` when `aws:RequestTag/Owner` is null',
    [
      'A monthly AWS Cost Explorer CSV report reviewed by finance on the fifth business day',
      'An Organizations Tag Policy alone without any accompanying SCP or IAM condition',
      'Enabling Amazon S3 Server Access Logging on the billing archive bucket',
    ],
    'A preventive SCP denying `ec2:RunInstances` on `arn:aws:ec2:*:*:instance/*` when condition `"Null": {"aws:RequestTag/Owner": "true"}` matches blocks untagged instance launches at the API gate.',
    [
      'monthly Cost Explorer reviews are detective after spend has already accrued, not preventive.',
      'Tag Policies standardize allowed tag capitalization/values when tags are present, but require an SCP/IAM rule to block untagged creation.',
      'S3 Server Access Logging audits bucket requests rather than EC2 launch tags.',
    ]),

  mk(1, 'SAA1.1', 'SAA1', 'challenging',
    'An AWS STS `AssumeRole` call passes an inline **Session Policy** allowing only `s3:GetObject`, while the target IAM Role identity policy allows `s3:GetObject`, `s3:PutObject`, and `s3:DeleteObject`. During that temporary STS session, which S3 actions succeed?',
    'Only `s3:GetObject` succeeds (`Session Policy ∩ Role Identity Policy`)',
    [
      'All three actions succeed because the target IAM Role identity policy takes priority',
      'Zero actions succeed because passing a Session Policy revokes role permissions',
      'Both `s3:GetObject` and `s3:PutObject` succeed while only DeleteObject is blocked',
    ],
    'Inline STS Session Policies narrow permissions for that specific temporary token: effective session permissions equal the **intersection** of the Role identity policy and the Session Policy (`s3:GetObject` only).',
    [
      'an STS Session Policy acts as a per-session ceiling and never expands or defers to broader role actions.',
      '`s3:GetObject` is allowed in both the Role policy and the Session Policy, so it succeeds.',
      '`s3:PutObject` is omitted from the Session Policy and is therefore implicitly denied.',
    ],
    () => {
      const role = ['GetObject', 'PutObject', 'DeleteObject'];
      const session = new Set(['GetObject']);
      return role.filter((a) => session.has(a)).length === 1;
    }),

  // =========================================================================
  // SAA1.2 VPC Security Groups, NACLs, WAF, Shield, Network Firewall & GuardDuty (18)
  // =========================================================================
  mk(1, 'SAA1.2', 'SAA2', 'foundational',
    'A three-tier web app places an Application Load Balancer in public subnets (`sg-alb`), EC2 app servers in private subnets (`sg-app`), and RDS PostgreSQL in isolated DB subnets (`sg-db`). How should `sg-db` inbound TCP `5432` be configured for least privilege?',
    'Allow TCP 5432 inbound solely from security group ID `sg-app`',
    [
      'Allow TCP 5432 inbound from `0.0.0.0/0` since the DB subnet has no Internet Gateway',
      'Allow TCP 5432 inbound from `sg-alb` so web clients query PostgreSQL directly',
      'Add an explicit Deny rule inside `sg-db` blocking `0.0.0.0/0` on all ports',
    ],
    'Referencing `sg-app` as the inbound source on `sg-db` dynamically authorizes only ENIs attached to the application tier—even as Auto Scaling launches and terminates app instances.',
    [
      'allowing `0.0.0.0/0` exposes the database to any compromised host or peered VPC inside private routing.',
      'only the application tier—not the public load balancer—should open SQL connections to RDS.',
      'VPC Security Groups support Allow rules only and cannot contain explicit Deny rules.',
    ]),

  mk(1, 'SAA1.2', 'SAA2', 'foundational',
    'Threat intelligence flags a botnet scanner at `203.0.113.77/32` hammering a TCP service behind a Network Load Balancer. Security wants to drop packets from that exact IP at the **subnet boundary** immediately. Which VPC control supports an explicit IP Deny?',
    'Add a low-numbered inbound Deny rule for `203.0.113.77/32` on the subnet Network ACL',
    [
      'Add an inbound Deny rule for `203.0.113.77/32` inside the instance Security Group',
      'Attach AWS WAF directly onto the Layer 4 Network Load Balancer listener',
      'Enable S3 Block Public Access across the VPC DHCP options set',
    ],
    'Subnet Network ACLs evaluate rules in ascending rule-number order and support explicit IP/CIDR **Deny** rules (placed at a lower rule number than the general Allow rule, e.g., Rule `50` before Rule `100`).',
    [
      'Security Groups are allow-only and cannot express explicit IP blacklist rules.',
      'AWS WAF integrates with CloudFront, ALB, API Gateway, and AppSync—never directly with NLB.',
      'DHCP options sets configure DNS/NTP servers rather than blocking inbound IP addresses.',
    ],
    () => 50 < 100),

  mk(1, 'SAA1.2', 'SAA2', 'moderate',
    'An engineer replaces a default VPC Network ACL with a custom NACL on a public ALB subnet, adding Inbound Rule `100: Allow TCP 443 from 0.0.0.0/0`, Outbound Rule `100: Allow TCP 8080 to 10.0.10.0/24` (app subnet), and leaving `* Deny All` elsewhere. HTTPS clients now time out! Why?',
    'Open NACL outbound ephemeral ports (`1024–65535`) to clients and inbound from app',
    [
      'Custom NACLs evaluate highest rule numbers first so `*` overrides Rule 100',
      'Security Groups automatically become stateless whenever a custom NACL is attached',
      'TCP port 443 traffic cannot traverse an Internet Gateway without BGP routing',
    ],
    'Because Network ACLs are **stateless**, allowing TCP `443` inbound does NOT permit return packets outbound to client ephemeral ports (`1024–65535`), nor return responses inbound from the `10.0.10.0/24` app tier!',
    [
      'NACLs evaluate lowest rule numbers first (`100` runs before `*`), so rule order is not the issue.',
      'Security Groups remain stateful regardless of subnet NACL settings.',
      'Internet Gateways route HTTPS `443` natively without BGP.',
    ],
    () => 65535 - 1024 + 1 === 64512),

  mk(1, 'SAA1.2', 'SAA2', 'moderate',
    'A company wants a managed, machine-learning threat-detection service turned on in two clicks across all member accounts to spot cryptocurrency mining, Tor command-and-control DNS queries, and stolen IAM role calls without installing agents or managing log storage. Which service fits?',
    'Amazon GuardDuty enabled organization-wide via delegated administrator',
    [
      'AWS Network Firewall deployed with custom Suricata rules in every subnet',
      'Amazon Macie scanning S3 buckets for credit-card regex patterns',
      'AWS Artifact downloading ISO 27001 audit PDFs on a weekly schedule',
    ],
    'Amazon GuardDuty continuously analyzes CloudTrail management/S3 data events, VPC Flow Logs, DNS query logs, and EKS/RDS/Runtime telemetry natively without log-pipeline setup.',
    [
      'Network Firewall requires VPC subnet routing inspection endpoints and rule management rather than zero-infra threat ML.',
      'Amazon Macie discovers sensitive PII inside S3 objects rather than analyzing VPC/DNS/CloudTrail behavioral threats.',
      'AWS Artifact is a self-service compliance document portal, not a live threat detector.',
    ]),

  mk(1, 'SAA1.2', 'SAA2', 'moderate',
    'Compliance requires private EC2 build agents in 12 VPCs to download OS packages **exclusively** from `*.amazonaws.com` and `*.ubuntu.com` over TLS while blocking outbound connections to all other internet domains (`FQDN` filtering + Suricata IPS signatures). Which AWS service meets this natively?',
    'AWS Network Firewall deployed centrally via Transit Gateway or VPC subnets',
    [
      'VPC Security Groups configured with wildcard domain-name outbound rules',
      'Subnet Network ACLs inspecting TLS Server Name Indication (SNI) hostnames',
      'AWS Shield Standard attached to private NAT Gateway Elastic IPs',
    ],
    'AWS Network Firewall provides stateful Layer 3–7 outbound **FQDN / TLS SNI domain filtering** and Suricata intrusion-prevention signatures across VPC egress paths.',
    [
      'VPC Security Groups match IP CIDRs and security-group IDs only—never wildcard DNS domain names.',
      'stateless Layer 3/4 Network ACLs inspect IP/port headers and cannot read TLS SNI domain names.',
      'AWS Shield Standard mitigates volumetric Layer 3/4 DDoS attacks rather than filtering outbound FQDNs.',
    ]),

  mk(1, 'SAA1.2', 'SAA2', 'foundational',
    'DevSecOps wants automated, continuous CVE software vulnerability scanning across running EC2 instances, container images pushed to Amazon ECR, and AWS Lambda deployment packages, routing critical CVE findings to EventBridge. Which service performs this?',
    'Amazon Inspector automated vulnerability management',
    [
      'Amazon Detective visual graph investigation of past security incidents',
      'AWS WAF Managed Rules blocking HTTP cross-site scripting headers',
      'AWS Secrets Manager rotating database credentials every thirty days',
    ],
    'Amazon Inspector automatically discovers and continuously scans EC2 workloads (via SSM Agent), ECR container images, and Lambda functions/layers for known software vulnerabilities (`CVEs`) and network exposure.',
    [
      'Amazon Detective helps investigate root causes of GuardDuty findings rather than scanning packages for CVEs.',
      'AWS WAF filters live HTTP requests at the edge rather than scanning ECR images or Lambda code.',
      'Secrets Manager rotates credentials without scanning software dependencies.',
    ]),

  mk(1, 'SAA1.2', 'SAA2', 'challenging',
    'A global e-commerce platform suffers sophisticated multi-vector Layer 3/4/7 DDoS attacks that force CloudFront, ALB, and EC2 Auto Scaling to scale out massively during attacks. Leadership wants **24/7 access to the AWS Shield Response Team (SRT)** AND **financial bill protection against DDoS-induced scaling spikes**. What should they enable?',
    'AWS Shield Advanced across CloudFront and Application Load Balancers',
    [
      'AWS Shield Standard alone, which already includes 24/7 SRT and cost protection',
      'VPC Flow Logs exported hourly to Amazon S3 Glacier Deep Archive',
      'Replacing CloudFront with a single t3.micro proxy in a public subnet',
    ],
    'While Shield Standard is free for basic L3/L4 mitigation, **AWS Shield Advanced** adds L7 visibility, 24/7 SRT engagement, included AWS WAF fees on protected resources, and **DDoS Cost Protection** credits for scaling surges.',
    [
      'free Shield Standard does NOT include 24/7 SRT access or DDoS scaling cost protection.',
      'archiving Flow Logs into Glacier provides delayed forensics with zero DDoS mitigation or cost protection.',
      'a single small proxy collapses immediately under volumetric DDoS traffic.',
    ]),

  mk(1, 'SAA1.2', 'SAA2', 'moderate',
    'Engineers need SSH/shell access to private Linux and Windows EC2 instances for troubleshooting, but corporate policy forbids **any inbound open ports (`22` or `3389`), bastion jump hosts, or SSH key pairs** while requiring every shell command to be logged to S3/CloudWatch. What satisfies all requirements?',
    'AWS Systems Manager Session Manager using an outbound HTTPS IAM agent channel',
    [
      'Deploying a public bastion EC2 host on TCP 2222 with shared PEM keys',
      'Assigning IPv6 Global Unicast addresses with inbound ICMP and SSH open',
      'Connecting AWS Site-to-Site VPN and opening TCP 22 from `0.0.0.0/0`',
    ],
    'SSM Session Manager establishes an outbound `TCP 443` session from the on-instance SSM Agent (via NAT or PrivateLink endpoints), requiring **zero inbound SG ports, zero bastion hosts, and zero SSH keys** while logging full session transcripts.',
    [
      'a public bastion on port 2222 violates the zero-bastion, zero-inbound-port, and zero-SSH-key mandates.',
      'opening inbound SSH over IPv6 exposes instances directly to external network scanning.',
      'opening TCP 22 from `0.0.0.0/0` violates inbound port restrictions even when a VPN exists.',
    ]),

  mk(1, 'SAA1.2', 'SAA2', 'moderate',
    'A security analyst receives a high-severity GuardDuty alert (`UnauthorizedAccess:IAMUser/InstanceCredentialExfiltration`) and needs an interactive visual graph correlating CloudTrail calls, VPC Flow traffic, IP geolocation, and timeline relationships around that exact finding. Which service provides this investigation workspace?',
    'Amazon Detective linked to GuardDuty and CloudTrail',
    [
      'Amazon Macie running a one-time S3 bucket regex job',
      'AWS Firewall Manager pushing WAF rules across accounts',
      'Amazon CloudFront real-time cache-hit ratio telemetry',
    ],
    'Amazon Detective automatically ingests trillions of events from CloudTrail, VPC Flow Logs, EKS, and GuardDuty into a graph model for rapid root-cause security investigation.',
    [
      'Macie inspects S3 objects for PII rather than building behavioral investigation graphs.',
      'Firewall Manager centrally deploys WAF/SG/Firewall policies rather than investigating incidents.',
      'CloudFront cache metrics track CDN efficiency, not IAM credential exfiltration timelines.',
    ]),

  mk(1, 'SAA1.2', 'SAA2', 'moderate',
    'Across 60 AWS Organizations accounts, developers keep deploying new ALBs and CloudFront distributions without attaching mandatory corporate AWS WAF rule groups or Shield Advanced protection. Which service **automatically enforces** WAF/Shield/Network Firewall rules on existing AND newly created resources organization-wide?',
    'AWS Firewall Manager integrated with AWS Organizations',
    [
      'Manual monthly Terraform imports run separately in each account',
      'Amazon Inspector agentless EBS snapshot CVE scanning',
      'AWS Certificate Manager domain validation email workflows',
    ],
    'AWS Firewall Manager centrally configures and continuously enforces AWS WAF, Shield Advanced, Security Group, Network Firewall, and Route 53 Resolver DNS Firewall policies across all accounts in an Organization.',
    [
      'manual monthly scripts leave newly created ALBs unprotected for weeks.',
      'Amazon Inspector scans OS/container packages for CVEs rather than attaching WAF ACLs.',
      'ACM manages TLS certificates and never attaches WAF or Shield protections.',
    ]),

  mk(1, 'SAA1.2', 'SAA2', 'challenging',
    'To stop malware on compromised private EC2 instances from resolving known ransomware command-and-control domains (`C2`) through the VPC DNS resolver (`169.254.169.253` / `.2`), which lightweight native control blocks malicious DNS queries before any IP connection starts?',
    'Amazon Route 53 Resolver DNS Firewall with managed threat domain lists',
    [
      'Inbound Security Group rules blocking UDP port 53 from the internet',
      'S3 Bucket Policies denying `s3:ListBucket` from anonymous principals',
      'Application Load Balancer host-header routing rules on port 443',
    ],
    'Route 53 Resolver DNS Firewall filters outbound DNS queries made against the VPC Resolver using AWS Managed Domain Lists (malware/botnet C2) or custom allow/block lists.',
    [
      'outbound VPC DNS queries go to the local `.2` VPC Resolver rather than arriving inbound on UDP 53.',
      'S3 bucket policies govern object access rather than outbound DNS resolution.',
      'ALB host rules inspect inbound HTTP requests, not outbound EC2 DNS lookups.',
    ]),

  mk(1, 'SAA1.2', 'SAA2', 'foundational',
    'During a network audit, engineers need visibility into **accepted AND rejected** IP packets (source/destination IP, port, protocol, byte counts) entering and leaving private database ENIs without installing packet-capture agents on RDS. What should they enable?',
    'VPC Flow Logs published to CloudWatch Logs or Amazon S3',
    [
      'AWS CloudTrail management event trails on the AWS account',
      'ALB Access Logs capturing HTTP User-Agent strings on port 443',
      'RDS Enhanced Monitoring OS process CPU and RAM percentages',
    ],
    'VPC Flow Logs capture IP-level network flow metadata (`ACCEPT` and `REJECT` records) directly from VPC/Subnet/ENI hypervisor interfaces—including managed ENIs like Amazon RDS!',
    [
      'CloudTrail logs AWS control/data API calls rather than rejected TCP/IP network packets.',
      'ALB Access Logs record Layer 7 HTTP requests at the load balancer, not private DB ENI rejections.',
      'RDS Enhanced Monitoring tracks guest OS CPU/memory metrics rather than IP flow records.',
    ]),

  mk(1, 'SAA1.2', 'SAA2', 'moderate',
    'A security team deploys clusters of third-party Next-Generation Virtual Firewall appliances inside a dedicated Inspection VPC and needs to route inbound and east-west traffic from 15 Spoke VPCs transparently through those appliances with automatic health scaling. Which load balancer enables this?',
    'AWS Gateway Load Balancer (GWLB) paired with GWLB Endpoints (`GWLBE`)',
    [
      'Application Load Balancer rewriting HTTP Host headers across VPCs',
      'Classic Load Balancer operating in Layer 4 TCP proxy mode',
      'Amazon API Gateway HTTP APIs using VPC Link private integrations',
    ],
    'Gateway Load Balancer uses Layer 3 GENEVE encapsulation (`UDP 6081`) plus GWLB Endpoints to insert scaled, transparent bump-in-the-wire inspection appliances into VPC route tables.',
    [
      'ALB terminates Layer 7 HTTP/HTTPS traffic and cannot inspect arbitrary non-HTTP Layer 3 packets transparently.',
      'Classic Load Balancer is legacy and lacks transparent Layer 3 GENEVE packet inspection.',
      'API Gateway proxies REST/HTTP API calls rather than transparent VPC packet routing.',
    ]),

  mk(1, 'SAA1.2', 'SAA2', 'moderate',
    'A public REST API hosted on **Amazon API Gateway (Regional endpoint)** suffers credential-stuffing bot traffic from three specific countries where the company is legally barred from operating. What is the simplest way to block those countries and bot signatures before Lambda runs?',
    'Associate an AWS WAF Web ACL (Geo-Match + Bot Control) with the API Gateway stage',
    [
      'Place the regional API Gateway endpoint inside a custom stateless subnet NACL',
      'Run geo-IP lookup code inside every Lambda invocation and return HTTP 403',
      'Attach an EC2 Security Group directly onto the public API Gateway domain',
    ],
    'AWS WAF attaches natively to Regional API Gateway stages to block disallowed countries (`Geo-Match`) and automated credential-stuffing bots at the edge before invoking or billing Lambda.',
    [
      'managed Regional API Gateway endpoints live outside customer subnets and are not governed by customer NACLs.',
      'filtering inside Lambda still incurs API Gateway and Lambda invocation costs on every blocked bot request.',
      'public Regional API Gateway endpoints do not accept inbound customer Security Groups.',
    ]),

  mk(1, 'SAA1.2', 'SAA2', 'challenging',
    'A deep-packet security scanner appliance needs an exact copy of raw network packets (payloads + headers, not just flow summaries) sent to and from a suspicious Nitro EC2 instance ENI in real time without installing agents on the suspect VM. Which VPC feature provides raw packet clones?',
    'VPC Traffic Mirroring cloning ENI packets over VXLAN to the scanner target',
    [
      'VPC Flow Logs configured with custom 1-minute aggregation intervals',
      'AWS CloudTrail Data Events enabled on all VPC route tables',
      'Amazon CloudFront real-time access logs streamed into Kinesis',
    ],
    'VPC Traffic Mirroring copies raw inbound/outbound network packets directly from Nitro EC2 Elastic Network Interfaces and encapsulates them (`VXLAN`) to a monitoring ENI, NLB, or GWLB.',
    [
      'VPC Flow Logs capture header metadata summaries (`src/dst/port/bytes`) and never include raw packet payloads.',
      'CloudTrail logs AWS API actions rather than network packet payloads.',
      'CloudFront logs HTTP CDN edge requests rather than internal EC2 ENI packet streams.',
    ]),

  mk(1, 'SAA1.2', 'SAA2', 'foundational',
    'Two EC2 instances sit inside the **exact same VPC subnet** and are both assigned to **the exact same `default` or custom Security Group `sg-workers`** (which has Outbound `Allow All` and Inbound `Allow TCP 443 from 0.0.0.0/0`, with **no** self-referencing inbound rule for `sg-workers`). Instance 1 tries to connect to Instance 2 on private TCP port `6379`. What happens?',
    'Connection is blocked because Security Groups deny unreferenced ports even in the same SG',
    [
      'Connection succeeds because instances sharing one Security Group trust all ports automatically',
      'Connection succeeds because intra-subnet traffic skips ENI Security Group evaluation',
      'Connection triggers a NACL block because NACLs inspect intra-subnet east-west packets',
    ],
    'Security Groups evaluate **every** ENI packet—even between two instances in the same subnet and same custom SG! Unless an inbound rule explicitly allows `TCP 6379` from `sg-workers` (or subnet CIDR), it is implicitly denied (note: NACLs *do* skip intra-subnet traffic, whereas SGs do *not*!).',
    [
      'custom Security Groups contain zero inbound rules by default and do not auto-trust peer members unless configured.',
      'ENI Security Groups inspect all instance traffic including east-west intra-subnet flows.',
      'subnet NACLs sit at the subnet perimeter and never inspect traffic staying within the same subnet.',
    ]),

  mk(1, 'SAA1.2', 'SAA2', 'moderate',
    'An internal corporate web dashboard behind an Application Load Balancer must authenticate employees via an existing OpenID Connect (`OIDC`) identity provider **before** requests ever reach backend target containers, with zero auth code inside the containers. Which native ALB capability handles this?',
    'Configure an ALB HTTPS listener `authenticate-oidc` action before forwarding',
    [
      'Switch to a Network Load Balancer and inspect OIDC JWTs inside TCP listeners',
      'Write custom OAuth token-exchange middleware inside a VPC Network ACL',
      'Enable S3 Requester Pays on the ALB access-log destination bucket',
    ],
    'Application Load Balancer HTTPS listeners natively support `authenticate-oidc` and `authenticate-cognito` actions, offloading user login and passing verified user claims headers to targets.',
    [
      'Layer 4 Network Load Balancers do not parse HTTP cookies or perform OIDC authentication flows.',
      'stateless Layer 3/4 Network ACLs cannot execute HTTP OIDC redirects.',
      'S3 Requester Pays shifts storage transfer billing and provides zero user authentication.',
    ]),

  mk(1, 'SAA1.2', 'SAA2', 'moderate',
    'A security team wants every new VPC across 20 regions to block accidental public internet ingress/egress—even if a local account engineer attaches an Internet Gateway and adds `0.0.0.0/0` routes—except on two approved DMZ VPCs. Which centralized VPC feature enforces this?',
    'Amazon VPC Block Public Access excluding only approved DMZ VPCs',
    [
      'Amazon S3 Block Public Access enabled in the AWS S3 console',
      'Disabling DNS hostnames inside every VPC configuration',
      'Changing private subnet CIDRs from `10.0.0.0/16` to `172.16.0.0/16`',
    ],
    'VPC Block Public Access (`VPC BPA`) is a declarative account/organization-level network control that blocks bidirectional or ingress internet traffic through IGWs and EIGWs regardless of local route tables.',
    [
      'S3 Block Public Access protects S3 buckets only and does not block VPC Internet Gateways.',
      'disabling DNS hostnames breaks name resolution without blocking direct IP routing over an IGW.',
      'all RFC 1918 private ranges (`10/8`, `172.16/12`, `192.168/16`) route identically if given public IPs + IGW.',
    ]),

  // =========================================================================
  // SAA1.3 KMS, Customer-Managed Keys, Secrets Manager, Parameter Store & ACM (18)
  // =========================================================================
  mk(1, 'SAA1.3', 'SAA2', 'foundational',
    'An application needs to encrypt a `250 MB` healthcare backup file locally before uploading it to cloud storage, using an AWS KMS Customer-Managed Key (`CMK`) so the master key never leaves AWS FIPS HSMs. Why can the app NOT simply pass the `250 MB` file to `kms:Encrypt`?',
    'Direct `kms:Encrypt` caps at 4 KB; use `GenerateDataKey` envelope encryption instead',
    [
      'AWS KMS supports asymmetric RSA signing only and cannot encrypt symmetric data',
      'Customer-managed KMS keys reject files larger than 64 bytes unless stored in RDS',
      'KMS requires exporting the plaintext master CMK onto the EC2 disk first',
    ],
    'The `kms:Encrypt` API accepts payloads up to **4 KB (`4,096 bytes`)**; for larger files, call `kms:GenerateDataKey`, encrypt the `250 MB` payload locally with the plaintext DEK, store the encrypted DEK alongside the ciphertext, and zero out the plaintext DEK.',
    [
      'AWS KMS natively emphasizes symmetric AES-256-GCM keys alongside asymmetric keys.',
      'the direct KMS payload limit is `4,096 bytes` (`4 KB`), and envelope encryption handles any file size.',
      'master KMS keys never leave AWS HSMs unencrypted.',
    ],
    () => 250 * 1024 > 4),

  mk(1, 'SAA1.3', 'SAA2', 'foundational',
    'Compliance requires Amazon RDS MySQL master/application database passwords to rotate **automatically every 30 days with zero application downtime** and zero custom rotation scripts written from scratch. Which service provides native turnkey rotation?',
    'AWS Secrets Manager with built-in RDS MySQL rotation enabled',
    [
      'AWS Systems Manager Parameter Store Standard tier (free plaintext/SecureString)',
      'AWS Key Management Service automatic annual symmetric key rotation',
      'AWS Certificate Manager automatic X.509 TLS certificate renewal',
    ],
    'AWS Secrets Manager natively integrates with Amazon RDS, Aurora, Redshift, and DocumentDB to rotate database credentials automatically on schedule without breaking active clients.',
    [
      'SSM Parameter Store lacks built-in turnkey RDS password rotation without custom EventBridge + Lambda code.',
      'KMS rotates cryptographic encryption keys, not database username/password credentials.',
      'ACM renews TLS/SSL certificates rather than rotating SQL database passwords.',
    ]),

  mk(1, 'SAA1.3', 'SAA2', 'moderate',
    'A DevOps team deploys a global **Amazon CloudFront** distribution serving `https://app.example.com`. They requested a free public TLS certificate in **AWS Certificate Manager (ACM)** inside `eu-west-1` (where their origin ALB runs), yet the certificate does NOT appear in the CloudFront console dropdown! Why?',
    'ACM certificates attached to CloudFront must always be requested in `us-east-1`',
    [
      'ACM public certificates cannot be used with CloudFront and require paid IAM uploads',
      'CloudFront requires importing a private key exported from the eu-west-1 ACM cert',
      'ACM certificates appear in CloudFront only after waiting thirty days post-issuance',
    ],
    'Because CloudFront is a global edge control plane anchored in Northern Virginia, any ACM TLS certificate associated with a CloudFront distribution **must reside in `us-east-1`**, regardless of origin Region.',
    [
      'ACM provides free auto-renewing public TLS certificates specifically designed for CloudFront and ELBs.',
      'public ACM certificates never allow exporting private keys.',
      'DNS-validated `us-east-1` ACM certificates appear in CloudFront within minutes, not 30 days.',
    ]),

  mk(1, 'SAA1.3', 'SAA2', 'moderate',
    'A company owns an **existing unencrypted 4 TB Amazon RDS PostgreSQL** production instance. New regulations mandate encryption at rest using a Customer-Managed KMS Key (`CMK`). How does the architect enable encryption on this RDS database?',
    'Take a DB snapshot, copy the snapshot with KMS encryption enabled, and restore it',
    [
      'Toggle `StorageEncrypted = true` directly in place via `ModifyDBInstance` with zero copy',
      'Attach an encrypted EBS `io2` volume directly onto the managed RDS host OS',
      'Enable S3 Server-Side Encryption on the VPC subnet where RDS resides',
    ],
    'RDS encryption at rest can only be enabled at creation or restore time; for an unencrypted DB, snapshot it, **copy/restore the snapshot with KMS encryption enabled**, and update the application endpoint (or use DMS for minimal downtime!).',
    [
      'AWS RDS does not allow toggling at-rest storage encryption directly in place on an unencrypted instance.',
      'RDS is a managed service that does not expose raw host EBS attachment APIs to customers.',
      'S3 bucket encryption does not encrypt RDS block storage.',
    ]),

  mk(1, 'SAA1.3', 'SAA2', 'challenging',
    'A defense contractor faces a strict mandate: cryptographic keys must live inside **dedicated single-tenant FIPS 140-3 Level 3 hardware security modules** where the **customer exclusively controls the HSM cluster, firmware users, and keys**, and AWS staff have zero cryptographic access. Which service meets this?',
    'AWS CloudHSM deployed in a Multi-AZ cluster inside the customer VPC',
    [
      'AWS KMS Default AWS-Managed Keys (`aws/s3`) with annual rotation',
      'AWS Secrets Manager storing AES-256 keys inside encrypted JSON fields',
      'Systems Manager Parameter Store Advanced tier with KMS SecureString',
    ],
    'AWS CloudHSM provisions dedicated single-tenant FIPS 140-3 Level 3 HSM appliances inside your VPC under exclusive customer cryptographic control (can also act as a KMS Custom Key Store).',
    [
      'standard AWS KMS is a multi-tenant managed service rather than a single-tenant customer-administered HSM.',
      'Secrets Manager relies on multi-tenant KMS behind the scenes rather than dedicated single-tenant HSM hardware.',
      'Parameter Store SecureString also delegates encryption to multi-tenant KMS.',
    ]),

  mk(1, 'SAA1.3', 'SAA2', 'moderate',
    'A platform team stores `8,000` non-secret configuration flags (`< 1 KB` each, such as feature toggles and service URLs) and `200` static API keys that do NOT require automatic RDS rotation, with strict cost minimization (`$0/month` storage fee). Which service fits best?',
    'SSM Parameter Store Standard tier (with SecureString for the 200 keys)',
    [
      'AWS Secrets Manager storing all 8,200 items at $0.40 per secret per month',
      'AWS CloudHSM cluster running two dedicated HSM appliances 24/7',
      'Provisioned DynamoDB table with DAX cluster caching 8,200 config strings',
    ],
    'SSM Parameter Store **Standard tier** supports up to `10,000` parameters (`<= 4 KB` each) at **`$0.00/month`** storage cost, encrypting sensitive values via KMS `SecureString` (`8,200 * $0.40 = $3,280/mo` in Secrets Manager!).',
    [
      '`8,200` secrets in Secrets Manager would cost `~$3,280/month` before API calls when `$0` Standard Parameter Store suffices.',
      'CloudHSM costs thousands of dollars per month and is unnecessary for app config flags.',
      'running a DAX cluster for 8,200 tiny config flags adds unnecessary hourly infrastructure cost.',
    ],
    () => 8200 <= 10000 && 8200 * 0.40 === 3280),

  mk(1, 'SAA1.3', 'SAA2', 'moderate',
    'An S3 data lake encrypted with SSE-KMS (Customer-Managed Key) processes `200,000,000` `PUT` and `GET` object operations per month. At `$0.03 per 10,000` KMS requests, KMS API charges hit `$600/month` and risk KMS request-rate throttling. What single S3 feature slashes both KMS cost and KMS RPS by up to **99%**?',
    'Enable Amazon S3 Bucket Keys on the SSE-KMS bucket configuration',
    [
      'Downgrade encryption from SSE-KMS to unencrypted plaintext HTTP uploads',
      'Create 200 separate Customer-Managed KMS Keys at $1 per key per month',
      'Replace S3 with 500 individual EBS gp2 volumes attached to one server',
    ],
    'S3 Bucket Keys generate a short-lived bucket-level key from KMS to mint object data keys locally inside S3, cutting KMS `GenerateDataKey`/`Decrypt` calls and fees by up to **99%** (`$600 -> ~$6/month`) while preserving CMK CloudTrail auditability.',
    [
      'removing encryption violates KMS compliance when S3 Bucket Keys preserve SSE-KMS intact.',
      'creating 200 CMKs adds `$200/mo` in fixed key fees without reducing total KMS API call volume.',
      'EBS volumes cannot replace a multi-consumer S3 object data lake.',
    ],
    () => (200000000 / 10000) * 0.03 === 600 && 600 * 0.01 === 6),

  mk(1, 'SAA1.3', 'SAA2', 'challenging',
    'Bank regulators require an organization to generate a 256-bit AES key inside its **on-premises HSM**, import that exact key material into AWS KMS (`Imported Key Material`), and retain the ability to **purge the key material in under 5 minutes** during a breach (faster than KMS minimum 7-day deletion wait). What caveat must the architect plan for?',
    'Imported KMS key material supports immediate deletion, not automatic KMS rotation',
    [
      'Imported KMS key material cannot be deleted for 365 days under any circumstances',
      'AWS KMS automatically backs up imported key material permanently even if deleted',
      'Imported key material works only with AWS Shield and cannot encrypt EBS or S3',
    ],
    'With KMS **Imported Key Material**, you can delete the key material **immediately on demand** (retaining the KMS Key ID shell for later re-import), **you** must keep a secure offline copy, and **automatic annual KMS rotation is not supported** (rotate manually via key aliases!).',
    [
      'deleting *imported key material* happens immediately; the 7–30 day waiting period applies to deleting the KMS key shell itself.',
      'once imported key material is deleted or expires, KMS cannot decrypt ciphertext until identical material is re-imported.',
      'imported-material CMKs encrypt S3, EBS, RDS, and DynamoDB normally.',
    ]),

  mk(1, 'SAA1.3', 'SAA2', 'foundational',
    'A Java application running directly on a standalone EC2 instance (with **no** Load Balancer, CloudFront, or API Gateway in front) needs a trusted TLS/SSL certificate installed into its local JVM keystore on disk. Why can the team NOT use a free **public ACM certificate** here?',
    'Public ACM private keys cannot be exported for installation onto EC2 guest OS disks',
    [
      'Public ACM certificates support RSA-512 only and fail modern TLS 1.2/1.3 handshakes',
      'EC2 instances block inbound TCP port 443 whenever ACM is enabled in the account',
      'ACM certificates expire every 24 hours and require manual CSR uploads daily',
    ],
    'AWS Certificate Manager manages private keys securely inside integrated services (ALB, NLB, CloudFront, API Gateway) and **prohibits exporting private keys of public ACM certificates**; terminate TLS on an ALB/NLB or obtain an external/Private CA certificate for on-instance keystores.',
    [
      'ACM issues modern 2048-bit RSA and ECDSA certificates fully compatible with TLS 1.2 and 1.3.',
      'ACM has zero effect on EC2 Security Group port 443 rules.',
      'public ACM certificates last 13 months (`395 days`) and auto-renew ~60 days before expiration.',
    ]),

  mk(1, 'SAA1.3', 'SAA2', 'moderate',
    'To prevent any developer across an entire AWS Region from ever creating **unencrypted Amazon EBS volumes** or launching EC2 instances with unencrypted boot disks—without adding conditions to hundreds of individual IAM policies—what single regional toggle solves this?',
    'Enable EBS Encryption by Default at the regional EC2 account settings level',
    [
      'Turn on S3 Block Public Access inside the regional billing dashboard',
      'Configure an Application Load Balancer HTTP-to-HTTPS 301 redirect rule',
      'Enable Amazon GuardDuty S3 Protection on existing archive buckets',
    ],
    'Enabling **EBS Encryption by Default** per AWS Region automatically encrypts every newly created EBS volume and snapshot copy in that Region using the default or specified Customer-Managed KMS Key—even if the API call omits `Encrypted=true`.',
    [
      'S3 Block Public Access applies to S3 object permissions rather than EBS block volumes.',
      'ALB HTTPS redirects protect data in transit at Layer 7, not EBS volumes at rest.',
      'GuardDuty S3 Protection detects suspicious S3 access rather than encrypting EBS disks.',
    ]),

  mk(1, 'SAA1.3', 'SAA2', 'moderate',
    'A company builds a multi-Region disaster recovery pipeline that replicates encrypted secrets (`RDS` and `API` credentials) from `us-east-1` to `us-west-2` so failover apps read local secrets even if `us-east-1` goes dark. Which feature provides native encrypted cross-Region secret sync?',
    'AWS Secrets Manager Multi-Region Replication with regional KMS keys',
    [
      'SSM Parameter Store Standard tier automatic active-active global sync',
      'Exporting plaintext secrets into public Route 53 TXT DNS records',
      'Storing secrets inside EC2 ephemeral Instance Store disks in `us-east-1`',
    ],
    'AWS Secrets Manager natively replicates primary secrets to read-only replica Regions (encrypted with each destination Region KMS key) and automatically keeps rotated credentials synchronized.',
    [
      'SSM Parameter Store is strictly regional and does not offer native automatic multi-Region replication.',
      'public DNS TXT records expose secrets in cleartext to anyone querying DNS.',
      'ephemeral Instance Store disks sit in one AZ of `us-east-1` and vanish on host stop/failure.',
    ]),

  mk(1, 'SAA1.3', 'SAA2', 'moderate',
    'An engineer creates a Customer-Managed KMS Key (`CMK`) in Account A and removes the default `Enable IAM User Permissions` (`root` principal) statement from the **KMS Key Policy**, leaving only their own user ARN as Key Admin. Now another IAM role in Account A carrying `kms:*` (`AdministratorAccess`) gets `AccessDenied` on `kms:Decrypt`! Why?',
    'KMS IAM identity policies work only when the KMS Key Policy trusts the account',
    [
      'KMS keys reject `AdministratorAccess` unless CloudFront OAC is attached first',
      'Customer-Managed KMS Keys allow decryption strictly from outside AWS via VPN',
      'KMS requires waiting 72 hours after key creation before IAM roles can decrypt',
    ],
    'KMS is unique in AWS: **the KMS Key Policy is the primary root of trust**—IAM identity policies in the same account have zero effect unless the Key Policy explicitly allows `arn:aws:iam::<AccountA>:root` (or names the specific IAM role directly).',
    [
      'CloudFront OAC is unrelated to general IAM KMS policy evaluation.',
      'KMS keys are designed primarily for in-AWS service and SDK encryption.',
      'KMS Key Policy permissions take effect within seconds without a 72-hour delay.',
    ]),

  mk(1, 'SAA1.3', 'SAA2', 'challenging',
    'A healthcare SaaS mandates **Client-Side Encryption** so patient JSON payloads are encrypted inside the customer VPC application memory *before* a single byte ever leaves the instance toward Amazon S3, while still rotating master keys in AWS KMS. Which implementation satisfies this?',
    'Use the AWS Encryption SDK / S3 Encryption Client with a KMS keyring prior to `PutObject`',
    [
      'Configure SSE-S3 (`AES-256`) default bucket encryption on the S3 bucket',
      'Configure SSE-KMS server-side encryption so S3 encrypts payloads after receipt',
      'Send plaintext payloads over HTTP port 80 into an S3 Transfer Acceleration endpoint',
    ],
    'SSE-S3 and SSE-KMS both perform **server-side** encryption *after* S3 receives plaintext over TLS; encrypting *before* transmission requires **Client-Side Encryption** via the AWS Encryption SDK / S3 Encryption Client backed by KMS data keys.',
    [
      'SSE-S3 encrypts objects on AWS S3 servers after upload rather than inside client RAM.',
      'SSE-KMS still transmits data over TLS in plaintext to S3 prior to server-side encryption.',
      'unencrypted HTTP exposes patient PHI in transit and fails client-side encryption rules.',
    ]),

  mk(1, 'SAA1.3', 'SAA2', 'foundational',
    'Internal microservices communicate over mutual TLS (`mTLS`) using private `*.corp.internal` hostnames that do not exist in public DNS, and security needs an AWS-managed private certificate hierarchy to issue and auto-renew short-lived X.509 internal certificates. Which service fits?',
    'AWS Private Certificate Authority (AWS Private CA) integrated with ACM',
    [
      'Free public ACM DNS-validated certificates for `*.corp.internal` non-public TLDs',
      'AWS IAM server-certificate store generating self-signed root CAs automatically',
      'Amazon Route 53 domain registrar issuing internal mTLS client certificates',
    ],
    'AWS Private CA provides a managed private root/subordinate CA hierarchy for internal domains (`*.corp.internal`), IoT devices, and mTLS—whereas public ACM certificates require publicly resolvable domains.',
    [
      'public Certificate Authorities cannot validate or issue certificates for private `.internal` TLDs.',
      'IAM server-certificate storage only holds uploaded certs and never acts as a Certificate Authority.',
      'Route 53 registers public DNS domains rather than operating an internal PKI CA.',
    ]),

  mk(1, 'SAA1.3', 'SAA2', 'moderate',
    'When automatic rotation is enabled on a symmetric AWS KMS Customer-Managed Key (`CMK`), an auditor asks whether existing `50 TB` of historical S3 backups encrypted 2 years ago must be downloaded and re-encrypted manually so `kms:Decrypt` keeps working. How does KMS handle old backing key versions?',
    'KMS retains all prior backing key versions indefinitely to decrypt older ciphertext transparently',
    [
      'KMS deletes the prior backing key after 24 hours, making old S3 objects unreadable',
      'KMS downloads and re-writes all 50 TB in S3 automatically on rotation night',
      'Callers must pass the exact historical rotation year integer on every `kms:Decrypt` call',
    ],
    'KMS automatic rotation generates new cryptographic backing material for **new `Encrypt` / `GenerateDataKey` calls** while preserving all older backing keys transparently—ciphertext metadata identifies which backing version `kms:Decrypt` needs with zero re-encryption!',
    [
      'KMS never deletes prior rotated backing material unless the entire KMS key is deleted.',
      'automatic KMS rotation does not re-encrypt existing stored S3 objects in bulk.',
      'ciphertext blobs embed key-version metadata automatically so callers need no extra parameters.',
    ]),

  mk(1, 'SAA1.3', 'SAA2', 'moderate',
    'An engineer accidentally clicks **Schedule key deletion** on a production KMS Customer-Managed Key (`CMK`). What minimum safety window does AWS KMS enforce, and how should security detect accidental deletion attempts before data becomes permanently unrecoverable?',
    'KMS enforces a 7–30 day `PendingDeletion` wait; alert via EventBridge/CloudWatch',
    [
      'KMS deletes keys instantaneously in under 100 milliseconds with zero undo window',
      'KMS moves deleted keys into S3 Glacier Deep Archive for 180 days automatically',
      'Root support tickets can regenerate random KMS backing material years after deletion',
    ],
    'AWS KMS mandates a configurable **7-to-30-day waiting period** (default `30 days`) during which the key sits in `PendingDeletion` disabled state; CloudTrail/EventBridge rules + KMS `KeyState` alarms let admins call `CancelKeyDeletion` before permanent loss!',
    [
      'KMS explicitly blocks instantaneous deletion of CMK shells to prevent catastrophic crypto-shredding mistakes.',
      'KMS never exports HSM key material into S3 Glacier.',
      'once the waiting period expires and a CMK is deleted, its ciphertext is permanently unrecoverable even by AWS Support.',
    ],
    () => 7 <= 30),

  mk(1, 'SAA1.3', 'SAA2', 'moderate',
    'A containerized app needs to enforce end-to-end **encryption in transit** to an **Amazon ElastiCache for Redis/Valkey** cluster AND require clients to authenticate before running cache commands. Which two features must be enabled on the cluster?',
    'In-Transit Encryption (`TLS`) plus Redis AUTH or `RBAC` access',
    [
      'At-Rest KMS Disk Encryption alone without enabling TLS or AUTH',
      'S3 Bucket Policies paired with CloudFront Origin Access Control',
      'EBS Multi-Attach enabled across the ElastiCache subnet route table',
    ],
    'ElastiCache for Redis/Valkey supports **In-Transit Encryption (TLS)** to encrypt wire traffic and **Redis AUTH tokens / IAM or RBAC users** to authenticate client connections.',
    [
      'at-rest disk/snapshot encryption protects storage media only and leaves network packets unencrypted.',
      'S3 Bucket Policies and CloudFront OAC apply to S3 object origins, not ElastiCache clusters.',
      'EBS Multi-Attach is an EC2 block-volume feature unrelated to ElastiCache wire encryption.',
    ]),

  mk(1, 'SAA1.3', 'SAA2', 'challenging',
    'An AWS Lambda function reads an encrypted database password from AWS Secrets Manager `4,000` times per second during traffic peaks, driving up Secrets Manager API charges (`$0.05 per 10,000 calls`) and latency. What AWS-recommended pattern cuts latency and API calls by >95% while respecting rotation?',
    'Cache secrets in memory using the AWS Parameters and Secrets Lambda Extension',
    [
      'Write the plaintext DB password permanently into public Git source code',
      'Disable automatic password rotation and store the password in Route 53 CNAMEs',
      'Provision an AWS Direct Connect connection between Lambda and Secrets Manager',
    ],
    'Adding the official **AWS Parameters and Secrets Lambda Extension** layer caches retrieved secrets locally inside the warm Lambda execution environment (`e.g., 300s TTL`), slashing external `GetSecretValue` calls and latency.',
    [
      'committing plaintext DB credentials into Git creates a critical secret-exposure vulnerability.',
      'DNS CNAME records are unencrypted, publicly queryable, and unsuitable for passwords.',
      'Direct Connect links on-premises networks to AWS rather than accelerating in-Region Lambda API calls.',
    ]),

  // =========================================================================
  // SAA1.4 S3 Block Public Access, Bucket Policies, Pre-Signed URLs, OAC & Endpoints (18)
  // =========================================================================
  mk(1, 'SAA1.4', 'SAA2', 'foundational',
    'A web portal lets logged-in patients upload a single `15 MB` PDF lab report directly from their browser into a private Amazon S3 bucket (`Block Public Access = ON`), valid for **strictly 10 minutes**, without exposing AWS credentials to the browser. What should the backend generate?',
    'An S3 Pre-Signed `PUT` URL with a 600-second expiration',
    [
      'A public S3 bucket policy allowing `s3:PutObject` for `"Principal": "*"`',
      'Temporary root account credentials returned inside an HTTP response header',
      'An Amazon CloudFront Origin Access Control policy shared with browser JavaScript',
    ],
    'An **S3 Pre-Signed URL** delegates the signing IAM role temporary `s3:PutObject` permission for one specific object key and time window (`600s`), allowing direct browser-to-S3 upload while keeping the bucket private.',
    [
      'allowing `"Principal": "*"` turns the bucket into an open anonymous upload dropbox.',
      'returning AWS credentials—especially root—to client browsers compromises the entire account.',
      'OAC authenticates CloudFront edge servers to S3, not direct browser SDK calls.',
    ],
    () => 10 * 60 === 600),

  mk(1, 'SAA1.4', 'SAA2', 'moderate',
    'An online learning platform serves paid video courses via **Amazon CloudFront** backed by a private S3 bucket. Each 1-hour lecture consists of **450 adaptive HLS `.ts` video chunks** plus manifest files, and rewriting 450 HTML/playlist URLs per student session is impractical. Which CloudFront feature authorizes paid viewers cleanly?',
    'CloudFront Signed Cookies scoped to the course path prefix (`courses/c101/*`)',
    [
      'Generating 450 separate S3 Pre-Signed URLs before each video starts playing',
      'Disabling S3 Block Public Access so HLS segments become world-readable',
      'Attaching an EC2 Security Group onto the viewer home router IP address',
    ],
    '**CloudFront Signed Cookies** grant time- and path-scoped access to **multiple restricted files** (such as hundreds of HLS streaming segments) without altering the underlying asset URLs.',
    [
      'generating and injecting 450 individual pre-signed URLs breaks standard relative HLS `.m3u8` manifests.',
      'making paid course videos world-readable lets unpaid users scrape the entire catalog.',
      'EC2 Security Groups cannot attach to CloudFront distributions or consumer routers.',
    ]),

  mk(1, 'SAA1.4', 'SAA2', 'moderate',
    'A developer runs an AWS Lambda function (whose execution role session expires in `15 minutes`) to generate an **S3 Pre-Signed GET URL** with `ExpiresIn = 86400` (`24 hours`) and emails it to a client. Two hours later, the client clicks the link and receives `403 AccessDenied`! What caused this?',
    'Pre-Signed URLs expire as soon as the signing STS temporary credentials expire',
    [
      'S3 Pre-Signed URLs only work inside VPC private subnets and fail on the internet',
      'S3 automatically invalidates all Pre-Signed URLs whenever a second file is uploaded',
      'Pre-Signed URLs require S3 Block Public Access to be turned OFF first',
    ],
    'An S3 Pre-Signed URL is never valid longer than the **remaining lifetime of the credentials that signed it**—because the Lambda STS execution token expired before 2 hours, the URL stopped working even though `86400s` was requested!',
    [
      'S3 Pre-Signed URLs work globally over HTTPS unless restricted by a VPC-endpoint bucket policy.',
      'uploading other objects to S3 never invalidates unrelated Pre-Signed URLs.',
      'Pre-Signed URLs work seamlessly with S3 Block Public Access enabled because requests are authenticated.',
    ],
    () => 15 * 60 < 2 * 3600),

  mk(1, 'SAA1.4', 'SAA2', 'foundational',
    'Private EC2 instances in `us-east-1` (`no Internet Gateway, no NAT Gateway`) must read and write objects in a `us-east-1` Amazon S3 bucket privately over the AWS network at **zero hourly or per-GB endpoint charge**. What should the architect create?',
    'A Gateway VPC Endpoint for Amazon S3 associated with the private route tables',
    [
      'An Interface VPC Endpoint (`AWS PrivateLink`) billed hourly per AZ plus per GB',
      'A public NAT Gateway paired with an Internet Gateway in a public subnet',
      'An AWS Site-to-Site VPN looping from the VPC out to public S3 endpoints',
    ],
    '**Gateway VPC Endpoints** support **Amazon S3 and DynamoDB**, inject a prefix list directly into VPC route tables, keep traffic 100% private on the AWS backbone, and cost **`$0.00/hour` and `$0.00/GB`**.',
    [
      'Interface Endpoints incur hourly ENI + per-GB charges (needed for S3 only when routing from on-prem DX/VPN or cross-Region peering).',
      'NAT Gateways require an Internet Gateway and charge `$0.045/hr + $0.045/GB`.',
      'a loopback VPN adds encryption/bandwidth cost and still requires internet egress.',
    ]),

  mk(1, 'SAA1.4', 'SAA2', 'challenging',
    'On-premises servers connected privately to AWS via **AWS Direct Connect** must access a private **Amazon S3** bucket over **private RFC 1918 IP addresses** inside the VPC without traversing public VIFs or deploying proxy EC2 fleets. Why does an S3 **Gateway** VPC Endpoint alone fail here, and what works?',
    'Gateway Endpoints fail over DX/VPN; deploy an S3 Interface Endpoint (`PrivateLink`)',
    [
      'Gateway Endpoints work only with DynamoDB and never support Amazon S3',
      'Direct Connect blocks HTTPS port 443 unless CloudFront is placed inside the VPC',
      'Make the S3 bucket public and route traffic over the public internet instead',
    ],
    'Route-table **Gateway VPC Endpoints** are reachable strictly from resources *inside that VPC*; **S3 Interface VPC Endpoints (PrivateLink)** allocate private ENI IPv4 addresses inside your subnets that on-premises servers reach directly over Direct Connect or Site-to-Site VPN!',
    [
      'Gateway Endpoints support both S3 and DynamoDB within the local VPC.',
      'Direct Connect carries TCP 443 normally; the limitation is route-table prefix-list scope on Gateway Endpoints.',
      'exposing private data publicly over the internet violates the private RFC 1918 mandate.',
    ]),

  mk(1, 'SAA1.4', 'SAA2', 'moderate',
    'Security wants to guarantee that an internal S3 bucket `s3://corp-hr-records` can **ONLY** be accessed by traffic originating through VPC Endpoint `vpce-0abc123`, blocking stolen IAM credentials used from laptops or outside VPCs. Which S3 Bucket Policy statement enforces this?',
    'Deny `s3:*` when `StringNotEquals: {"aws:SourceVpce": "vpce-0abc123"}` (plus admin exception)',
    [
      '`Allow` `s3:*` for `"Principal": "*"` with no Condition block attached',
      'Enable S3 Static Website Hosting and restrict access via `index.html` JavaScript',
      'Attach an inbound VPC Security Group directly onto the S3 bucket ARN',
    ],
    'Adding an explicit `Deny` in the S3 Bucket Policy whenever `aws:SourceVpce != vpce-0abc123` (or `aws:SourceVpc != vpc-xyz`) blocks every API call coming from outside that exact VPC Endpoint, even with valid IAM keys.',
    [
      'an unconditional `"Allow"` for `"*"` makes the HR bucket open to the entire world.',
      'client-side JavaScript cannot enforce server-side S3 API authorization.',
      'Security Groups attach to VPC ENIs rather than directly onto S3 bucket ARNs.',
    ]),

  mk(1, 'SAA1.4', 'SAA2', 'moderate',
    'Data security mandates that **every** object uploaded to `s3://hipaa-phi-vault` MUST use **TLS (`HTTPS`) in transit**—any unencrypted `http://` request must be rejected immediately. Which S3 Bucket Policy condition enforces HTTPS-only access?',
    '`Effect: "Deny"` on `s3:*` for `"*"` when `"Bool": {"aws:SecureTransport": "false"}`',
    [
      '`Effect: "Allow"` on `s3:*` when `"Bool": {"aws:SecureTransport": "false"}`',
      'Enabling S3 Transfer Acceleration without modifying the bucket policy',
      'Setting the bucket storage class to S3 One Zone-Infrequent Access',
    ],
    'Denying all S3 actions whenever `"aws:SecureTransport": "false"` ensures AWS S3 rejects every non-TLS HTTP request (`403 AccessDenied`) regardless of caller IAM permissions.',
    [
      'allowing `aws:SecureTransport: false` explicitly *permits* plaintext HTTP instead of blocking it!',
      'Transfer Acceleration still accepts HTTP unless denied by policy or endpoint rules.',
      'storage classes govern physical disk redundancy/cost, not transport-layer TLS enforcement.',
    ]),

  mk(1, 'SAA1.4', 'SAA2', 'moderate',
    'A huge shared data-lake S3 bucket (`20 PB`) serves 12 internal departments (Finance, Marketing, ML, Risk), causing the single S3 Bucket Policy to hit the **`20 KB` policy size limit** and become brittle to edit. Which S3 feature scales isolated per-team policies cleanly?',
    'Create dedicated Amazon S3 Access Points with scoped per-team policies',
    [
      'Duplicate all 20 PB of data into 12 separate S3 buckets (`240 PB` total)',
      'Disable IAM and enable legacy world-writable S3 object ACLs for all teams',
      'Split the bucket policy across twelve Route 53 private hosted zones',
    ],
    '**S3 Access Points** provide unique hostnames and independent, manageable resource policies (plus per-access-point VPC locks and Block Public Access) over a single shared S3 data-lake bucket—up to `10,000` access points per Region!',
    [
      'duplicating 20 PB twelve times (`240 PB`) multiplies storage cost 12x and creates data-sync chaos.',
      'disabling IAM and enabling open ACLs destroys data-lake governance.',
      'Route 53 DNS zones do not evaluate or extend S3 IAM bucket policies.',
    ]),

  mk(1, 'SAA1.4', 'SAA2', 'challenging',
    'One S3 bucket holds raw customer CSVs containing PII (`SSN`, `DOB`). The Marketing analytics app needs the CSVs with **PII columns dynamically masked/redacted on the fly during `GetObject`**, while the Fraud-Compliance app reads the **exact same S3 objects unredacted**, without storing duplicate S3 copies. Which feature accomplishes this?',
    'S3 Object Lambda Access Points redacting `GetObject` responses inline',
    [
      'S3 Cross-Region Replication copying unmasked CSVs to a second Region',
      'S3 Event Notifications triggering async deletion of SSNs after upload',
      'CloudFront Geo-Restriction blocking Marketing office IP addresses',
    ],
    '**S3 Object Lambda** sits in front of a standard S3 Access Point and invokes a Lambda function inline during `s3:GetObject` to redact PII, convert formats, or enrich rows dynamically for specific callers with zero duplicate storage.',
    [
      'Cross-Region Replication stores a second unmasked copy rather than redacting columns per caller.',
      'deleting SSNs permanently in place breaks the Fraud-Compliance requirement to read unredacted records.',
      'Geo-Restriction blocks countries at the CDN edge rather than masking CSV columns.',
    ]),

  mk(1, 'SAA1.4', 'SAA2', 'foundational',
    'Multiple AWS accounts used to upload logs into a central S3 bucket with `--acl bucket-owner-full-control`, and forgetting that ACL header left the central bucket owner unable to read cross-account objects! What modern S3 setting **disables ACLs completely** so the bucket owner automatically owns 100% of uploaded objects?',
    'Set S3 Object Ownership to `Bucket owner enforced` (ACLs disabled)',
    [
      'Set S3 Object Ownership to `Object writer` with public-read ACLs',
      'Enable S3 Requester Pays on the central logging bucket',
      'Turn off S3 Block Public Access across the logging account',
    ],
    '`Bucket owner enforced` disables all bucket and object ACLs, automatically assigning full ownership of every object in the bucket to the bucket-owning AWS account and simplifying access management strictly to IAM/Bucket policies.',
    [
      '`Object writer` preserves the legacy behavior where cross-account uploaders retain object ownership.',
      'Requester Pays shifts bandwidth/request billing to the caller without changing object ownership.',
      'disabling Block Public Access increases exposure without fixing cross-account object ownership.',
    ]),

  mk(1, 'SAA1.4', 'SAA2', 'moderate',
    'A provider team runs a proprietary fraud-scoring TCP/HTTPS microservice behind a **Network Load Balancer** in `VPC-Provider` and wants 50 enterprise customers in their own AWS accounts (even with **overlapping `10.0.0.0/16` CIDRs**!) to call the service privately without VPC Peering or internet exposure. What is the purpose-built AWS pattern?',
    'Publish an AWS PrivateLink VPC Endpoint Service backed by the provider NLB',
    [
      'Establish 50 VPC Peering connections across overlapping `10.0.0.0/16` networks',
      'Expose the NLB publicly and ask 50 customers to share one static password',
      'Create a Gateway VPC Endpoint routing customer traffic into the NLB',
    ],
    '**AWS PrivateLink** (VPC Endpoint Services backed by NLB or GWLB) provides unidirectional private connectivity (`Consumer Interface Endpoint ENI -> Provider NLB`) across accounts **even when VPC CIDRs overlap**, without exposing routes or opening VPC Peering!',
    [
      'VPC Peering fails completely whenever two VPCs have overlapping IPv4 CIDR blocks (`10.0.0.0/16`).',
      'public internet exposure violates the private-connectivity requirement.',
      'Gateway Endpoints exist strictly for AWS-owned S3 and DynamoDB services, never custom NLB services.',
    ]),

  mk(1, 'SAA1.4', 'SAA2', 'moderate',
    'Private ECS Fargate tasks running in isolated subnets (`no NAT Gateway, no Internet Gateway`) must pull container images from **Amazon ECR**, write logs to **CloudWatch Logs**, and fetch DB secrets from **Secrets Manager**. Which exact set of VPC Endpoints is required?',
    'Interface Endpoints for `ecr.api`, `ecr.dkr`, `logs`, `secretsmanager` + S3 Gateway EP',
    [
      'A single S3 Gateway Endpoint alone, which proxies ECR API, Logs, and Secrets Manager',
      'Gateway VPC Endpoints for CloudWatch Logs, Secrets Manager, and ECR API',
      'An Egress-Only Internet Gateway supporting IPv4 container pulls without NAT',
    ],
    'Private ECR pulls require **both** `com.amazonaws.<region>.ecr.api` + `ecr.dkr` Interface Endpoints **AND an S3 Gateway Endpoint** (because ECR stores underlying Docker image layers in S3!), alongside `logs` and `secretsmanager` Interface Endpoints.',
    [
      'an S3 Gateway Endpoint handles ECR layer blobs in S3, but cannot reach ECR auth/manifest APIs, CloudWatch Logs, or Secrets Manager.',
      'Gateway Endpoints exist **only** for S3 and DynamoDB—Logs, Secrets Manager, and ECR control planes require Interface Endpoints.',
      'Egress-Only Internet Gateways work strictly for **IPv6** traffic, never IPv4.',
    ]),

  mk(1, 'SAA1.4', 'SAA2', 'foundational',
    'A static React single-page application in private S3 bucket `s3://acme-portal` communicates with REST APIs at `https://api.acme.com`. Browser console logs throw a **Cross-Origin Resource Sharing (`CORS`)** error when `https://portal.acme.com` fetches from a separate S3 asset bucket `https://assets.acme.com`. Where must CORS headers be configured?',
    'Configure CORS on the target `assets` S3 bucket (and forward headers in CloudFront)',
    [
      'Configure CORS exclusively on the caller `acme-portal` bucket that hosts `index.html`',
      'Open TCP port 8888 inside the EC2 default Security Group',
      'Disable S3 Versioning on both the portal and assets buckets',
    ],
    'Browsers enforce CORS by checking `Access-Control-Allow-Origin` returned by the **target resource being requested** (`assets` bucket / distribution), authorizing origin `https://portal.acme.com`.',
    [
      'CORS must be enabled on the *target* bucket serving the cross-origin asset, not solely the origin page bucket.',
      'Security Groups operate at Layer 4 on VPC ENIs and have zero effect on browser S3 CORS headers.',
      'S3 Versioning tracks object history and is unrelated to HTTP CORS headers.',
    ]),

  mk(1, 'SAA1.4', 'SAA2', 'moderate',
    'To prevent accidental human error where an admin wipes `500 TB` of production S3 backups with a bulk `rm` script, security wants a control requiring **both valid root credentials AND a hardware MFA code** specifically for changing bucket versioning or **permanently deleting object versions**. Which S3 feature provides this?',
    'Enable S3 Versioning plus S3 MFA Delete via the AWS CLI/API',
    [
      'Enable S3 Transfer Acceleration on the backup bucket',
      'Switch the bucket storage class to S3 Standard-Infrequent Access',
      'Configure S3 Event Notifications sending SNS emails after deletion finishes',
    ],
    '**S3 MFA Delete** (configured by the bucket root owner on a versioned bucket) requires passing `x-amz-mfa` hardware/virtual MFA authentication to suspend S3 Versioning or permanently delete a specific `VersionId`.',
    [
      'Transfer Acceleration speeds edge uploads without adding deletion protection.',
      'Standard-IA lowers infrequent storage cost without requiring MFA on deletes.',
      'SNS notifications alert *after* data is already deleted rather than blocking unauthorized permanent deletion.',
    ]),

  mk(1, 'SAA1.4', 'SAA2', 'challenging',
    'A VPC in `us-east-1` contains dual-stack (`IPv4 + IPv6`) private subnets. IPv6-enabled Linux instances need outbound-only internet access to pull OS security patches over **IPv6**, while blocking any unsolicited inbound IPv6 connections from the internet (`note: IPv6 addresses are globally unique—no NAT needed!`). Which AWS VPC gateway is purpose-built for this?',
    'Attach an Egress-Only Internet Gateway (`EIGW`) and route `::/0` from private subnets to it',
    [
      'Deploy a standard IPv4 NAT Gateway and route `::/0` IPv6 traffic through it',
      'Attach a standard Internet Gateway directly to the private route table for `::/0`',
      'Create an S3 Gateway VPC Endpoint to proxy third-party Linux kernel mirrors',
    ],
    'An **Egress-Only Internet Gateway (`EIGW`)** is stateful, highly available, free of hourly/GB NAT charges, and operates **exclusively for IPv6 (`::/0`)**—allowing outbound IPv6 flows while dropping unsolicited inbound IPv6 internet traffic.',
    [
      'standard NAT Gateways translate IPv4 (`NAT64` requires DNS64 for IPv4 destinations), whereas native outbound IPv6 uses an `EIGW`.',
      'routing `::/0` straight to an Internet Gateway makes globally routable IPv6 instances publicly reachable inbound unless SG-blocked.',
      'S3 Gateway Endpoints reach Amazon S3 only, not external OS patch repositories.',
    ]),

  mk(1, 'SAA1.4', 'SAA2', 'moderate',
    'A company serves sensitive medical PDFs through **Amazon CloudFront** and requires **Field-Level Encryption** so patient credit-card/SSN POST form fields submitted by browsers are encrypted at the **CloudFront Edge** using a public RSA key—staying unreadable even to internal web/API tiers until decrypted by the isolated PCI vault service holding the private key! Which capability handles this?',
    'CloudFront Field-Level Encryption (asymmetric public key at edge, up to 10 fields)',
    [
      'Standard ALB TLS termination decrypting the entire HTTPS body for all web servers',
      'S3 Server-Side Encryption (`SSE-S3`) applied only after database processing',
      'VPC Flow Logs masking TCP port 443 packet headers inside CloudWatch',
    ],
    '**CloudFront Field-Level Encryption** encrypts up to `10` sensitive POST form fields right at the CloudFront edge PoP with your RSA public key so intermediate load balancers, web servers, and logs never see plaintext PII/PCI fields.',
    [
      'standard ALB TLS termination exposes the decrypted HTTP request body in plaintext to every web/app tier.',
      'encrypting at S3 storage happens *after* intermediate web and logging tiers have already handled plaintext.',
      'VPC Flow Logs do not encrypt or mask HTTP POST application fields.',
    ]),

  mk(1, 'SAA1.4', 'SAA2', 'foundational',
    'Security wants a single, overarching **account-wide fail-safe** ensuring no existing or future S3 bucket in Account `999988887777` can ever be made public via accidental ACLs or bucket policies. What is the simplest zero-cost setting?',
    'Turn ON all four S3 Block Public Access settings at the AWS Account level',
    [
      'Enable S3 Block Public Access manually on each bucket after developers create it',
      'Schedule a weekly Lambda job listing S3 buckets into DynamoDB',
      'Disable HTTPS across all S3 buckets in `us-east-1`',
    ],
    'Enabling **Account-Level S3 Block Public Access** (`BlockPublicAcls`, `IgnorePublicAcls`, `BlockPublicPolicy`, `RestrictPublicBuckets`) overrides public policies/ACLs across every current AND future bucket in all Regions of that account (and can be locked via SCP `s3:PutAccountPublicAccessBlock`!).',
    [
      'manual per-bucket configuration leaves newly created buckets exposed until someone remembers to toggle them.',
      'a weekly Lambda inventory is detective and leaves accidental public buckets exposed for up to 7 days.',
      'disabling HTTPS degrades transport security rather than blocking public access.',
    ]),

  mk(1, 'SAA1.4', 'SAA2', 'moderate',
    'An internal Lambda function deployed **inside private VPC subnets** (to query private RDS) suddenly loses connectivity to public AWS APIs like `SQS` and `SNS` (`Task timed out`). There is no NAT Gateway, and security wants traffic to stay strictly private on the AWS network. What fixes connectivity cleanly?',
    'Provision Interface VPC Endpoints (`PrivateLink`) for SQS and SNS with Private DNS enabled',
    [
      'Move the RDS database and Lambda function into a public subnet with Elastic IPs',
      'Create a Gateway VPC Endpoint for SQS and SNS in the private route table',
      'Attach an Internet Gateway directly to the Lambda execution role',
    ],
    'VPC-attached Lambda functions get ENIs in your private subnets with **no public IPs** (`even in a public subnet, Lambda ENIs cannot use an IGW directly!`); adding **Interface VPC Endpoints** (with Private DNS enabled) lets standard SDK calls reach SQS and SNS privately.',
    [
      'Lambda VPC ENIs never receive public IPs, so putting Lambda in a public subnet still fails to traverse an Internet Gateway!',
      'Gateway Endpoints exist *only* for S3 and DynamoDB—SQS and SNS require Interface VPC Endpoints.',
      'Internet Gateways attach to VPCs, never to IAM execution roles.',
    ]),

  // =========================================================================
  // SAA1.5 CloudTrail, Config, Security Hub, Macie & Governance (18)
  // =========================================================================
  mk(1, 'SAA1.5', 'SAA1', 'foundational',
    'At 03:12 UTC, someone terminated two production EC2 instances and modified a VPC Security Group. Leadership needs to identify **which exact IAM principal, source IP address, and user agent** issued those `TerminateInstances` and `AuthorizeSecurityGroupIngress` API calls. Which AWS service holds that record?',
    'AWS CloudTrail management event history / Organization Trail',
    [
      'AWS Config resource configuration timeline alone without API caller IP',
      'Amazon CloudWatch CPUUtilization metric graphs on the terminated hosts',
      'AWS Trusted Advisor service limit dashboard',
    ],
    '**AWS CloudTrail** records every control-plane management API call across AWS (`userIdentity`, `eventName`, `eventTime`, `sourceIPAddress`, `requestParameters`), answering *who did what and from where*.',
    [
      'AWS Config tracks *what* configuration state changed on a resource, whereas CloudTrail captures *who* called the API and *source IP*.',
      'CloudWatch CPU metrics show utilization drop-off without identifying the IAM user who called `TerminateInstances`.',
      'Trusted Advisor inspects best practices and quotas rather than logging API calls.',
    ]),

  mk(1, 'SAA1.5', 'SAA1', 'moderate',
    'External PCI-DSS auditors require cryptographic proof that archived **AWS CloudTrail** `.json.gz` log files stored in a central S3 security bucket have **not been modified, forged, or silently deleted** since CloudTrail delivered them. Which native CloudTrail feature provides this proof?',
    'Enable CloudTrail Log File Integrity Validation (SHA-256 + RSA digests)',
    [
      'Compress CloudTrail logs using GZIP before uploading to S3 Standard',
      'Enable S3 Static Website Hosting so auditors browse log folders over HTTP',
      'Tag the S3 bucket with `TamperProof = true` in AWS Cost Explorer',
    ],
    'CloudTrail **Log File Integrity Validation** writes hourly cryptographically signed **SHA-256 digest files** chained together (`aws cloudtrail validate-logs` verifies instantly if a single byte was altered or deleted after delivery).',
    [
      'standard GZIP compression saves space without providing cryptographic tamper detection.',
      'public HTTP website hosting exposes sensitive audit logs and provides zero integrity proof.',
      'billing tags are metadata labels with zero cryptographic tamper-evidence.',
    ]),

  mk(1, 'SAA1.5', 'SAA1', 'foundational',
    'Security wants a continuous compliance engine that checks whether every RDS instance has `MultiAZ = true` and `StorageEncrypted = true`, records a full configuration history timeline, and **automatically triggers an SSM Automation runbook** if an unencrypted resource or open SSH rule appears. Which service does this?',
    'AWS Config Rules paired with Systems Manager Automation remediation',
    [
      'Amazon Inspector scanning Docker container layers for Log4j CVEs',
      'AWS Artifact downloading HIPAA Business Associate Addendums',
      'Amazon Cognito Identity Pools issuing federated mobile tokens',
    ],
    '**AWS Config** continuously records resource configuration items (`CIs`), evaluates compliance against Managed or Custom Lambda/Guard rules, and triggers automated **SSM Automation** remediation actions.',
    [
      'Amazon Inspector scans OS/code packages for software CVEs rather than tracking RDS/SG configuration compliance.',
      'AWS Artifact provides static compliance PDFs rather than monitoring live AWS resource state.',
      'Cognito handles user authentication rather than infrastructure compliance.',
    ]),

  mk(1, 'SAA1.5', 'SAA1', 'moderate',
    'Broker-dealer compliance under SEC Rule 17a-4 mandates **7-year Write-Once-Read-Many (`WORM`)** retention on archived trade confirmations in Amazon S3, with an explicit requirement that **not even the AWS Account Root User or a rogue administrator** can shorten the retention window or delete any version early. Which configuration is required?',
    'S3 Versioning + S3 Object Lock in **Compliance Mode** with a 7-year retention period',
    [
      'S3 Versioning + S3 Object Lock in **Governance Mode** with `BypassGovernanceRetention`',
      'An S3 Lifecycle policy transitioning objects to Glacier after 30 days',
      'An IAM policy denying `s3:DeleteObject` attached to developer groups only',
    ],
    'In S3 Object Lock **Compliance Mode**, a protected object version **cannot be overwritten or deleted by any user—including the AWS account root user**—nor can its retention period be shortened until the retention timestamp expires.',
    [
      'Governance Mode intentionally allows users holding `s3:BypassGovernanceRetention` (and root) to bypass/delete locked objects.',
      'Glacier Lifecycle transitions reduce storage cost without preventing root/admin deletion.',
      'developer IAM policies do not stop an account administrator or root user from deleting objects.',
    ]),

  mk(1, 'SAA1.5', 'SAA1', 'moderate',
    'A CISO wants **one centralized security posture dashboard** across 80 AWS accounts that normalizes findings (`ASFF` format) from **GuardDuty, Inspector, Macie, Firewall Manager, and IAM Access Analyzer** while running automated **CIS AWS Foundations & PCI-DSS** control checks. Which service provides this?',
    'AWS Security Hub with cross-Region aggregation and delegated administrator',
    [
      'AWS Personal Health Dashboard showing regional hardware maintenance events',
      'Amazon QuickSight querying monthly Cost and Usage Reports (`CUR`)',
      'AWS X-Ray distributed tracing map for microservice HTTP latency',
    ],
    '**AWS Security Hub** aggregates findings in AWS Security Finding Format (`ASFF`) across AWS native security services and third-party tools, continuously scoring accounts against CIS, FSBP, NIST, and PCI-DSS standards.',
    [
      'AWS Health Dashboard tracks AWS service outages and scheduled maintenance, not CIS/PCI security posture.',
      'Cost and Usage Reports track financial spend rather than aggregating GuardDuty/Inspector/Macie alerts.',
      'AWS X-Ray traces application performance bottlenecks rather than cloud security compliance.',
    ]),

  mk(1, 'SAA1.5', 'SAA1', 'moderate',
    'During litigation discovery, legal counsel orders an immediate **indefinite freeze** on 4,000 specific contract PDFs in a versioned S3 Object Lock bucket—with **no fixed end date**—until counsel lifts the freeze months or years later. Which S3 Object Lock feature fits?',
    'Place an S3 Object Lock **Legal Hold** (`ON`) on those object versions',
    [
      'Apply a fixed 365-day Compliance Mode retention date guessing when court ends',
      'Copy the 4,000 PDFs onto an EC2 ephemeral Instance Store scratch disk',
      'Enable S3 Intelligent-Tiering Archive Access tier on the bucket',
    ],
    'An S3 Object Lock **Legal Hold** prevents an object version from being overwritten or deleted **indefinitely** (independent of any timed retention period) until a principal with `s3:PutObjectLegalHold` explicitly toggles the Legal Hold `OFF`.',
    [
      'Compliance Mode requires a fixed calendar date that cannot be shortened if court ends early (or could expire too soon if litigation runs longer!).',
      'ephemeral Instance Store disks are volatile and completely unsuitable for legal preservation.',
      'Intelligent-Tiering optimizes storage cost without preventing deletion.',
    ]),

  mk(1, 'SAA1.5', 'SAA1', 'foundational',
    'An auditor asks your team to produce AWS own **SOC 1, SOC 2, PCI-DSS Attestation of Compliance, and ISO 27001 certifications** covering AWS underlying data centers (`Security OF the Cloud`), plus sign an AWS **HIPAA Business Associate Addendum (`BAA`)**. Which AWS portal provides these?',
    'AWS Artifact self-service compliance reports and agreements',
    [
      'AWS Audit Manager scanning your customer EC2 configurations',
      'AWS Security Hub CIS Foundations benchmark findings feed',
      'Amazon Inspector software Bill of Materials (`SBOM`) export',
    ],
    '**AWS Artifact** gives on-demand access to AWS third-party compliance audit reports (`Artifact Reports`) and lets organizations review/accept legal compliance agreements like the **HIPAA BAA** (`Artifact Agreements`).',
    [
      'Audit Manager collects evidence about *your* ("in the cloud") usage rather than providing AWS own SOC 2 / ISO 27001 reports.',
      'Security Hub checks customer account configurations rather than hosting signed AWS BAA agreements.',
      'Inspector SBOM exports list application package dependencies, not AWS facility certifications.',
    ]),

  mk(1, 'SAA1.5', 'SAA1', 'moderate',
    'A security team notices unexpected **spike anomalies** in `kms:Decrypt` and `s3:GetObject` API call rates across an account (`possible data exfiltration`) without knowing exact numerical RPS thresholds ahead of time. Which native **CloudTrail** feature detects unusual API call volume or error-rate spikes automatically?',
    'AWS CloudTrail Insights enabled on the management event trail',
    [
      'CloudTrail Log File Integrity Validation SHA-256 digest files',
      'AWS Cost Explorer 12-month Reserved Instance utilization forecast',
      'Amazon Route 53 DNSSEC signing on public hosted zones',
    ],
    '**CloudTrail Insights** continuously baselines normal management/write API call rates and error rates per account and emits automated Insight events whenever API activity deviates abnormally.',
    [
      'Log File Integrity Validation proves archived logs were untouched after delivery, not whether live API call volume spiked.',
      'Cost Explorer tracks billing dollars rather than real-time API call rate anomalies.',
      'DNSSEC protects DNS responses from spoofing rather than detecting CloudTrail API spikes.',
    ]),

  mk(1, 'SAA1.5', 'SAA1', 'challenging',
    'Security wants to discover **unintended external access** right now across all 50 member accounts—specifically identifying any **S3 buckets, KMS keys, IAM roles, SQS queues, Secrets, or RDS snapshots** whose resource-based policies permit access from principals **outside the AWS Organization (`Zone of Trust`)**, using mathematical automated reasoning rather than waiting for an attack! Which tool does this?',
    'AWS IAM Access Analyzer configured with the AWS Organization as the Zone of Trust',
    [
      'Amazon GuardDuty analyzing VPC Flow Logs after an external attacker connects',
      'AWS Shield Standard monitoring border BGP traffic spikes',
      'Amazon CloudWatch Logs Insights grepping application stdout logs',
    ],
    '**IAM Access Analyzer** uses formal mathematical logic (`automated reasoning`) to continuously analyze resource-based policies against your Organization **Zone of Trust**, flagging external cross-account or public exposure *before* any external call ever happens!',
    [
      'GuardDuty detects active suspicious behavior in logs *after* calls occur, whereas Access Analyzer proves policy exposure proactively.',
      'Shield Standard defends against volumetric network DDoS rather than auditing IAM resource policies.',
      'application stdout logs do not evaluate KMS, SQS, or IAM role trust policies.',
    ]),

  mk(1, 'SAA1.5', 'SAA1', 'moderate',
    'By default, a standard AWS CloudTrail management trail logs control-plane operations (`CreateBucket`, `RunInstances`), yet it does **NOT** log high-volume **`s3:GetObject` / `s3:PutObject`** calls or **`lambda:InvokeFunction`** executions! What must be enabled on the trail to audit individual S3 object reads and Lambda invocations?',
    'Enable CloudTrail Data Events scoped to target S3 buckets and Lambdas',
    [
      'Enable AWS Config recording for EC2 Security Groups only',
      'Turn on CloudTrail Management Events for `Read-Only` control-plane actions',
      'Enable VPC DNS hostnames and DNS resolution inside the VPC',
    ],
    'High-volume resource-plane operations (`S3` object-level APIs, `Lambda` invocations, `DynamoDB` item-level APIs) are classified as **CloudTrail Data Events**, which are off by default for cost control and enabled explicitly on the trail.',
    [
      'AWS Config records infrastructure configuration changes rather than individual `s3:GetObject` calls.',
      'CloudTrail Management Events cover control-plane APIs (`CreateBucket`), never data-plane `GetObject` or `InvokeFunction` calls.',
      'VPC DNS settings have zero bearing on CloudTrail data-event logging.',
    ]),

  mk(1, 'SAA1.5', 'SAA1', 'moderate',
    'Instead of manually screenshotting console settings every quarter for GRC auditors, a regulated enterprise wants continuous, **automated evidence collection** mapping CloudTrail, Config, Security Hub, and API snapshots directly into prebuilt **PCI-DSS, HIPAA, and GDPR audit assessment reports**. Which service automates this?',
    'AWS Audit Manager with prebuilt compliance frameworks',
    [
      'AWS Artifact downloading static AWS data-center SOC 2 PDFs',
      'AWS Systems Manager Patch Manager installing Linux kernel updates',
      'Amazon ElastiCache for Memcached storing compliance spreadsheets',
    ],
    '**AWS Audit Manager** continuously gathers customer-side ("Security *in* the Cloud") configuration, usage, and change evidence from CloudTrail, Config, and Security Hub and organizes it into auditor-ready framework reports.',
    [
      'AWS Artifact provides AWS own ("Security *of* the Cloud") audit reports rather than collecting evidence from your workloads.',
      'SSM Patch Manager patches guest operating systems rather than compiling GRC audit evidence.',
      'Memcached is an ephemeral cache, not an audit-evidence engine.',
    ]),

  mk(1, 'SAA1.5', 'SAA1', 'foundational',
    'Under the **AWS Shared Responsibility Model**, when a customer migrates from self-managed PostgreSQL on **Amazon EC2** to managed **Amazon RDS for PostgreSQL**, which security responsibility shifts from the **Customer** to **AWS**?',
    'Guest operating system and PostgreSQL database engine minor/security patching',
    [
      'Classifying customer data sensitivity and managing application SQL user grants',
      'Configuring inbound database VPC Security Group source rules',
      'Enabling Customer-Managed KMS encryption and rotating app user passwords',
    ],
    'Moving from IaaS (`EC2`) to managed PaaS (`Amazon RDS`) shifts **guest OS management and DB engine patching/underlying Multi-AZ host maintenance** to AWS, while the **customer** still owns data classification, SG rules, KMS selection, and DB user grants!',
    [
      'customer data governance and in-database SQL schema/user permissions always remain the customer responsibility.',
      'customer VPC Security Group rules protecting RDS ENIs remain managed by the customer.',
      'choosing encryption keys and rotating application credentials remain customer responsibilities.',
    ]),

  mk(1, 'SAA1.5', 'SAA1', 'moderate',
    'Across 100 AWS Organizations accounts, central security wants an **immutable, centralized CloudTrail audit log** covering every Region and every current + future member account, stored in a dedicated `Log-Archive` account where member-account admins **cannot stop, modify, or delete** the trail. What is the cleanest design?',
    'Create a Multi-Region Organization Trail writing into the `Log-Archive` S3 bucket',
    [
      'Ask each of the 100 member-account admins to create a local trail in `us-east-1`',
      'Stream EC2 syslog files over UDP port 514 across public Internet Gateways',
      'Export AWS Cost and Usage Reports (`CUR`) nightly instead of CloudTrail',
    ],
    'An **AWS Organizations Multi-Region Trail** automatically applies to all current and newly joined member accounts across all Regions, delivering logs to a hardened `Log-Archive` bucket that member-account admins have zero permission to alter or stop.',
    [
      'local trails created inside member accounts can be paused or deleted by local `AdministratorAccess` principals.',
      'OS syslog over unencrypted UDP 514 misses AWS API calls and exposes logs in transit.',
      'Cost and Usage Reports track billing line items, not security API audit events.',
    ]),

  mk(1, 'SAA1.5', 'SAA1', 'challenging',
    'Incident responders want **serverless ANSI SQL querying directly across 7 years of immutable CloudTrail events** across all Organization accounts and Regions without maintaining an external ETL pipeline (`Glue + Athena + S3 partitioning`). Which native CloudTrail feature provides managed immutable SQL storage?',
    'AWS CloudTrail Lake (managed immutable event data store with built-in SQL)',
    [
      'Default 90-day CloudTrail Event History console viewer (capped at 90 days)',
      'VPC Reachability Analyzer static network path verification',
      'AWS Trusted Advisor weekly security check email digest',
    ],
    '**AWS CloudTrail Lake** aggregates, converts, and stores immutable activity events for up to **7 or 10 years** in a managed event data store queryable immediately via standard SQL with zero S3/Glue ETL maintenance.',
    [
      'the free built-in CloudTrail Event History viewer retains management events for **90 days only**, not 7 years.',
      'VPC Reachability Analyzer tests static network routing configs rather than querying historical API logs.',
      'Trusted Advisor checks current account settings rather than storing 7-year API SQL logs.',
    ],
    () => 7 * 365 > 90),

  mk(1, 'SAA1.5', 'SAA1', 'moderate',
    'An enterprise migrating rapidly wants a pre-configured, AWS-managed **multi-account landing zone** that automatically sets up AWS Organizations, dedicated `Log Archive` and `Audit` accounts, IAM Identity Center, and preventive/detective guardrails (`Controls`) out of the box. Which AWS service orchestrates this?',
    'AWS Control Tower provisioning a governed multi-account landing zone',
    [
      'AWS Elastic Beanstalk deploying single-account web application environments',
      'AWS Lightsail launching flat-rate virtual private servers',
      'Amazon WorkSpaces provisioning cloud virtual Windows desktops',
    ],
    '**AWS Control Tower** automates best-practice multi-account **Landing Zone** setup on top of AWS Organizations, IAM Identity Center, CloudTrail, and Config, including Account Factory and Preventive (`SCP`) + Detective (`Config`) Controls.',
    [
      'Elastic Beanstalk manages single-app PaaS web deployments rather than multi-account Organizations governance.',
      'Lightsail targets simple single-VPS projects rather than enterprise multi-account landing zones.',
      'WorkSpaces provides end-user virtual desktops rather than account-governance landing zones.',
    ]),

  mk(1, 'SAA1.5', 'SAA1', 'moderate',
    'Before deploying a complex Terraform VPC change, a network engineer wants to **prove statically (without sending live ping packets)** why EC2 Instance A cannot reach RDS Instance B on TCP `5432`, pinpointing the exact blocking Security Group, NACL, or Route Table entry. Which tool performs static configuration path analysis?',
    'Amazon VPC Reachability Analyzer (automated reasoning over network configs)',
    [
      'VPC Flow Logs waiting for live application traffic to fail in CloudWatch',
      'Amazon GuardDuty DNS threat intelligence feed',
      'AWS WAF Bot Control managed rule group metrics',
    ],
    '**VPC Reachability Analyzer** builds a formal mathematical model of your VPC route tables, Security Groups, NACLs, Transit Gateways, and peering links to pinpoint the exact blocking rule **without transmitting a single packet**.',
    [
      'VPC Flow Logs require live traffic and show `REJECT` without naming which specific NACL or SG rule caused it.',
      'GuardDuty detects malicious threats rather than debugging internal VPC routing/SG misconfigurations.',
      'AWS WAF inspects HTTP edge requests rather than private EC2-to-RDS TCP paths.',
    ]),

  mk(1, 'SAA1.5', 'SAA1', 'foundational',
    'A Linux fleet of 400 private EC2 instances across 3 Regions must automatically scan for missing OS security patches and install approved patches during a **Sunday 02:00–04:00 UTC Maintenance Window**, rebooting in controlled batches of `10%` at a time. Which service manages this natively?',
    'AWS Systems Manager Patch Manager paired with SSM Maintenance Windows',
    [
      'AWS Secrets Manager automatic 30-day secret rotation',
      'Amazon Inspector vulnerability reporting alone (Inspector detects, does not patch)',
      'Manually SSHing into 400 servers every Sunday morning via bastion hosts',
    ],
    '**SSM Patch Manager** uses Patch Baselines and **Maintenance Windows** (with concurrency/error-threshold controls like `10%` batching) to automate OS and application patching across EC2 and hybrid servers.',
    [
      'Secrets Manager rotates credentials and never installs OS packages.',
      'Amazon Inspector *detects* CVEs, whereas **SSM Patch Manager** actually remediates and installs patches!',
      'manual SSH across 400 private hosts is error-prone and violates zero-bastion automation.',
    ]),

  mk(1, 'SAA1.5', 'SAA1', 'challenging',
    'GuardDuty alerts that an EC2 instance in Account C is compromised and actively exfiltrating data. Incident responders want to **isolate the compromised EC2 instance immediately for memory/disk forensics** without losing volatile RAM or terminating the VM. Which immediate sequence preserves forensic evidence best?',
    'Apply a zero-traffic quarantine SG, enable termination protection, detach ASG & snapshot',
    [
      'Immediately call `ec2:TerminateInstances` so the hypervisor wipes disk and RAM',
      'Reboot the OS twice and open TCP port 22 from `0.0.0.0/0` for external login',
      'Delete the AWS CloudTrail trail so attacker API calls stop generating alerts',
    ],
    'Attaching an empty **quarantine Security Group** (`no inbound, no outbound`—remember stateful SG changes cut existing flows when paired with restrictive NACL or empty SG isolation!), detaching from Auto Scaling so health checks do not terminate it, enabling termination protection, and snapshotting EBS preserves both volatile RAM and disk evidence!',
    [
      'terminating the instance destroys volatile memory and deletes ephemeral/DeleteOnTermination forensic evidence.',
      'rebooting wipes volatile RAM forensics, and opening SSH to `0.0.0.0/0` invites further compromise.',
      'deleting CloudTrail destroys critical forensic audit evidence of the intrusion.',
    ]),
];

module.exports = { SAA_ITEMS_D1 };
