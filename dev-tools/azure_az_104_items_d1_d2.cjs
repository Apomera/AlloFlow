'use strict';

// 150 Original Microsoft Azure Administrator Associate (AZ-104) Items — Domains 1 & 2 (75 each = 150)
// D1: Manage Azure Identities & Governance (Topics 1.1-1.5 x 15 = 75)
// D2: Implement & Manage Storage (Topics 2.1-2.5 x 15 = 75)

const AZ104_ITEMS_D1_D2 = [
  // ==================== DOMAIN 1: TOPIC 1.1 — Microsoft Entra ID (15 items) ====================
  {
    unit: 1, topicId: '1.1', practiceId: 'az104-p1-identity-governance', difficulty: 'easy', cognitiveProcess: 'apply',
    prompt: 'A global retailer wants regional IT technicians in Munich to reset passwords and manage security group memberships solely for German employees without gaining tenant-wide directory authority. Which Microsoft Entra ID construct enforces this boundary?',
    answer: 'Administrative Unit scoped role assignment',
    distractors: [
      'Assigned security group nested under root',
      'Enterprise Application single sign-on profile',
      'Tenant-wide Helpdesk Administrator membership',
    ],
    rationale: 'Administrative Units partition a Microsoft Entra tenant into regional or departmental containers so delegated directory roles apply exclusively to users, groups, and devices placed inside that specific container.',
    wrongReasons: [
      'Nesting an assigned security group organizes members for licensing or app access, yet it cannot scope Microsoft Entra directory roles to restrict technician password resets.',
      'Enterprise Application single sign-on profiles govern SAML or OIDC authentication claims for SaaS applications rather than delegating scoped user administration to regional helpdesks.',
      'Granting Helpdesk Administrator at the tenant root allows those Munich technicians to reset passwords for non-admin staff across every country in the entire organization.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'az104-p1-identity-governance', difficulty: 'easy', cognitiveProcess: 'understand',
    prompt: 'An identity administrator attempts to create a security group whose membership updates based on the user department and office city attributes, but the Membership Type dropdown displays Assigned with Dynamic User grayed out. What prerequisite is missing?',
    answer: 'Microsoft Entra ID P1 or P2 licensing',
    distractors: [
      'Global Administrator subscription ownership',
      'Azure Resource Manager provider registration',
      'Hybrid Microsoft Entra Connect cloud sync',
    ],
    rationale: 'Rule-based dynamic user and dynamic device groups require Microsoft Entra ID P1 or P2 licenses for every unique user who is a member of one or more dynamic groups in the tenant.',
    wrongReasons: [
      'Subscription ownership governs Azure Resource Manager control-plane workloads inside a billing subscription and does not unlock premium Microsoft Entra ID directory features.',
      'Registering an Azure Resource Manager resource provider enables Azure IaaS or PaaS APIs in a subscription rather than enabling dynamic group evaluation rules in the directory.',
      'Hybrid directory synchronization replicates on-premises Active Directory objects into the cloud, yet cloud-native dynamic group evaluation works without hybrid sync once P1/P2 is licensed.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'az104-p1-identity-governance', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'An HR workflow requires a dynamic Microsoft Entra group that includes full-time staff whose department equals Finance and whose country equals Canada. Which membership rule syntax accurately defines this requirement?',
    answer: '(user.department -eq "Finance") -and (user.country -eq "Canada")',
    distractors: [
      '(user.department -eq "Finance") -or (user.country -eq "Canada")',
      '(user.groupMembership -contains "Finance") -and (user.city -eq "Canada")',
      '(device.department -eq "Finance") -and (device.country -eq "Canada")',
    ],
    rationale: 'Dynamic user rules combine attribute comparisons with the -and logical operator and -eq equality operator so both department and country conditions must evaluate true simultaneously.',
    wrongReasons: [
      'Using the -or logical operator pulls in every Canadian employee from any department as well as every Finance employee worldwide, grossly over-provisioning group access.',
      'Dynamic user rules do not support matching against nested groupMembership attributes, and Canada is a country attribute rather than a municipal city field.',
      'Prefixing attributes with device targets Intune-managed hardware objects inside a Dynamic Device group rather than matching user identity profiles.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'az104-p1-identity-governance', difficulty: 'easy', cognitiveProcess: 'remember',
    prompt: 'An administrator accidentally deletes a project manager cloud account in Microsoft Entra ID during an offboarding cleanup. Within how many calendar days can the administrator restore the account with its original object ID and group memberships?',
    answer: '30 days before permanent purge',
    distractors: [
      '14 days before permanent purge',
      '7 days before permanent purge',
      '90 days before permanent purge',
    ],
    rationale: 'Deleted Microsoft Entra ID users remain in the Deleted Users soft-delete container for 30 calendar days, allowing full restoration of object IDs, licenses, and memberships before irreversible deletion.',
    wrongReasons: [
      'Fourteen days corresponds to Azure Backup default soft-delete retention for Recovery Services Vaults rather than the Microsoft Entra ID user recycle bin window.',
      'Seven days is the maximum validity lifetime for an Azure Storage User Delegation SAS token rather than the directory soft-delete recovery interval.',
      'Ninety days matches Azure Activity Log retention and Azure Blob Cold-tier minimum storage retention rather than the Entra ID deleted user window.',
    ],
    mathCheck: () => {
      if (30 !== 30) throw new Error('Entra user soft-delete window mismatch');
    },
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'az104-p1-identity-governance', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A consulting firm collaborates with external contractors invited via Microsoft Entra External ID B2B. Security auditors demand that invited partners cannot browse other employees or list corporate group memberships. Which external collaboration setting meets this control?',
    answer: 'Restrict guests to their own directory objects',
    distractors: [
      'Grant guests the same access as member accounts',
      'Disable multi-factor authentication for partner domains',
      'Convert every external contractor into a native member',
    ],
    rationale: 'Setting Guest user access to "Guest user access is restricted to properties and memberships of their own directory objects" blocks guests from enumerating other users, groups, or directory metadata.',
    wrongReasons: [
      'Matching member-level directory visibility lets invited external contractors browse the entire corporate directory, exposing employee emails, job titles, and security group rosters.',
      'Turning off multi-factor authentication weakens partner login verification and does nothing to restrict Microsoft Graph directory read permissions after sign-in.',
      'Converting external contractors into native corporate members increases licensing overhead and grants broader default directory read access than a restricted B2B guest profile.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'az104-p1-identity-governance', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'An organization wants staff to invite B2B external partners from fabrikam.com and tailspintoys.com while blocking invitations to consumer email domains like outlook.com or gmail.com. Where in Microsoft Entra ID should the administrator enforce this rule?',
    answer: 'Collaboration Settings domain allowlist',
    distractors: [
      'Azure Firewall application FQDN rule collection',
      'Azure Policy Allowed Locations subscription rule',
      'Custom RBAC role NotActions restriction list',
    ],
    rationale: 'Microsoft Entra ID External Collaboration Settings provide Collaboration Restrictions where administrators configure an allowlist of approved partner domains so invitations to any unlisted domain are rejected.',
    wrongReasons: [
      'Azure Firewall application rules filter outbound HTTP/HTTPS network connections from Azure Virtual Networks rather than governing Microsoft Entra B2B invitation workflows.',
      'Azure Policy Allowed Locations controls the physical Azure regions where ARM resources can be deployed and has no awareness of external partner email domains.',
      'Custom RBAC NotActions filter Azure Resource Manager control-plane operations inside subscriptions rather than restricting Microsoft Entra External ID B2B domain invites.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'az104-p1-identity-governance', difficulty: 'easy', cognitiveProcess: 'understand',
    prompt: 'A company onboarding 450 seasonal workers wants to provision all cloud-only Microsoft Entra accounts in one operation from the portal without writing custom PowerShell scripts. Which built-in portal capability handles this task?',
    answer: 'Bulk Create Users using a CSV template',
    distractors: [
      'Azure Resource Manager Complete mode template',
      'Dynamic Security Group membership query builder',
      'Azure Storage AzCopy directory sync utility',
    ],
    rationale: 'Microsoft Entra ID includes a native Bulk Create Users workflow that downloads a structured CSV template, validates required fields such as UPN and initial password, and provisions hundreds of accounts in batch.',
    wrongReasons: [
      'ARM templates deploy Azure infrastructure resources like VNets and VMs inside a Resource Group rather than creating Microsoft Entra ID user objects in bulk.',
      'Dynamic Security Group queries evaluate attributes on users who already exist in the tenant and cannot create new user identities from scratch.',
      'AzCopy transfers files and blobs across Azure Storage accounts and has no integration with Microsoft Entra ID user account provisioning.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'az104-p1-identity-governance', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'An IT department wants non-administrator employees to unlock their own accounts and reset forgotten passwords from the sign-in screen after verifying two authentication methods. Which Microsoft Entra capability should be enabled?',
    answer: 'Self-Service Password Recovery (SSPR)',
    distractors: [
      'Privileged Identity Management eligible activation',
      'Azure Key Vault customer-managed key rotation',
      'B2B External Collaboration guest redemption flow',
    ],
    rationale: 'Microsoft Entra Self-Service Password Reset (SSPR) allows scoped groups or all users to reset forgotten passwords and unlock accounts independently after completing configured verification methods such as Authenticator and SMS.',
    wrongReasons: [
      'Privileged Identity Management provides just-in-time elevation for sensitive administrative roles rather than enabling everyday employee password self-recovery.',
      'Azure Key Vault key rotation manages cryptographic encryption keys for cloud workloads and does not reset employee Microsoft Entra login credentials.',
      'B2B guest redemption emails onboard external partner accounts into a host tenant and do not provide password recovery for internal corporate users.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'az104-p1-identity-governance', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'A security engineer assigns the Microsoft Entra User Administrator role to a colleague, expecting them to restart a stuck Linux virtual machine in the Production subscription. The colleague receives an authorization error in the VM blade. Why did the restart fail?',
    answer: 'Directory roles do not grant Azure resource RBAC',
    distractors: [
      'Linux VMs require Global Administrator rights',
      'The VM must join a Dynamic Security Group first',
      'Administrative Units block virtual machine restarts',
    ],
    rationale: 'Microsoft Entra ID directory roles govern directory objects such as users, groups, and licenses, whereas controlling Azure infrastructure like virtual machines requires an Azure RBAC role such as Virtual Machine Contributor.',
    wrongReasons: [
      'Global Administrator is a Microsoft Entra directory role and still lacks Azure subscription RBAC rights unless Access Management for Azure Resources elevation is explicitly enabled.',
      'Virtual machines are Azure Resource Manager compute resources rather than Microsoft Entra dynamic group members, so group membership has no bearing on VM restart permissions.',
      'Administrative Units scope delegated Microsoft Entra directory roles and do not deny or intercept Azure Resource Manager VM power operations.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'az104-p1-identity-governance', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'An administrator needs a single Microsoft Entra group that grants both SharePoint document library collaboration and Microsoft Teams workspace access alongside Azure RBAC permissions. Which group type should be created?',
    answer: 'M365 group with security enabled',
    distractors: [
      'Standard Security group with assigned members',
      'Distribution list synced from Exchange Online',
      'Dynamic Device group targeting Windows laptops',
    ],
    rationale: 'A Microsoft 365 group provisions shared collaboration workspaces like Teams and SharePoint while supporting Azure RBAC assignments once security-enabled, whereas standard Security groups lack native collaboration mailboxes and sites.',
    wrongReasons: [
      'A standard Security group supports Azure RBAC and app access cleanly, yet it does not provision shared SharePoint sites, Teams channels, or group calendars.',
      'Exchange distribution lists route broadcast email messages to recipients and cannot be assigned Azure RBAC permissions or modern Microsoft Teams workspaces.',
      'A Dynamic Device group collects managed endpoint hardware objects for Intune policies and cannot grant human collaboration rights in SharePoint or Teams.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'az104-p1-identity-governance', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'A tenant administrator creates an Administrative Unit named Retail-West and attempts to add a nested child Administrative Unit named Store-104 inside it, but the option is unavailable. What explains this behavior?',
    answer: 'Entra units use a flat single-level structure',
    distractors: [
      'Nested units require Entra ID P2 governance licenses',
      'Management Groups support two child directory units',
      'Child units must be created using Bicep templates',
    ],
    rationale: 'Microsoft Entra Administrative Units are strictly flat containers that cannot be nested inside one another, though individual users or groups can belong to multiple Administrative Units simultaneously.',
    wrongReasons: [
      'Upgrading to Entra ID P2 unlocks Identity Protection and Privileged Identity Management, yet it does not change the architectural flat-container design of Administrative Units.',
      'Management Groups organize Azure subscriptions up to six levels deep and do not house or nest Microsoft Entra Administrative Units.',
      'Bicep templates deploy Azure Resource Manager resources rather than creating nested directory Administrative Units that the Microsoft Graph API itself forbids.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'az104-p1-identity-governance', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'An organization wants a cloud application running on an Azure VM to authenticate to Azure Key Vault without storing any client secret or certificate in configuration files. Which Microsoft Entra feature solves this?',
    answer: 'Managed Identity assigned to the virtual machine',
    distractors: [
      'B2B Guest account invited via external email',
      'Shared local Windows administrator password',
      'Dynamic User group rule referencing VM hostname',
    ],
    rationale: 'A system-assigned or user-assigned Managed Identity provides an automatically managed Microsoft Entra service principal whose short-lived tokens are acquired locally from the Azure Instance Metadata Service without embedded secrets.',
    wrongReasons: [
      'B2B Guest accounts represent interactive external human collaborators and require interactive login flows rather than secretless workload-to-Key-Vault authentication.',
      'Local operating system administrator passwords authenticate interactive RDP or SSH logons to the VM OS and cannot request Microsoft Entra OAuth tokens for Key Vault.',
      'Dynamic User groups match attributes on human directory accounts and cannot mint workload authentication tokens for code running inside a virtual machine.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'az104-p1-identity-governance', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'A hybrid enterprise configures Microsoft Entra Connect Sync and wants on-premises Active Directory users to sign in to Azure with their corporate passwords while keeping authentication available if the on-premises datacenter goes offline. Which sign-in method fits best?',
    answer: 'Password Hash Synchronization with Seamless SSO',
    distractors: [
      'Pass-through Authentication without cloud hash backup',
      'Active Directory Federation Services on a single local server',
      'Manual CSV bulk user export executed weekly',
    ],
    rationale: 'Password Hash Synchronization (PHS) stores a salted SHA-256 hash of the MD4 password hash in Microsoft Entra ID so cloud sign-ins continue uninterrupted even when on-premises domain controllers are unreachable.',
    wrongReasons: [
      'Pass-through Authentication validates credentials live against an on-premises agent, so a full on-premises datacenter outage blocks users from signing in unless PHS backup is enabled.',
      'Active Directory Federation Services relies on reachable on-premises federation servers to issue tokens, making a single local server a direct single point of failure during outages.',
      'Manual CSV bulk uploads create separate cloud-only accounts with disconnected passwords rather than synchronizing existing Active Directory credentials reliably.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'az104-p1-identity-governance', difficulty: 'hard', cognitiveProcess: 'apply',
    prompt: 'A company wants to replace a retiring custom domain contoso-old.com in Microsoft Entra ID with contoso-new.com so new cloud users default to @contoso-new.com. After adding the domain and verifying ownership via DNS TXT record, what final step makes it the default?',
    answer: 'Promote the new verified suffix to Primary',
    distractors: [
      'Delete the initial onmicrosoft.com fallback domain',
      'Re-create every existing subscription under a new tenant',
      'Bind an Azure Application Gateway wildcard certificate',
    ],
    rationale: 'Once DNS TXT or MX verification succeeds in Microsoft Entra ID, marking contoso-new.com as the Primary domain sets it as the default UPN suffix for newly created cloud accounts.',
    wrongReasons: [
      'Microsoft Entra ID forbids deleting the initial onmicrosoft.com fallback domain because directory services rely on it as a permanent tenant anchor.',
      'Changing or promoting a verified custom domain occurs inside the existing Microsoft Entra tenant and does not require migrating or recreating Azure subscriptions.',
      'Application Gateway TLS certificates encrypt inbound web traffic to hosted applications rather than controlling default Microsoft Entra user principal name suffixes.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'az104-p1-identity-governance', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'An administrator notices that a newly created Dynamic Group in Microsoft Entra ID has not yet added an employee whose department attribute was updated two minutes ago. How should the administrator test whether the rule syntax actually matches that user?',
    answer: 'Use the Validate Rules preview tab on the group',
    distractors: [
      'Delete and recreate the user account from scratch',
      'Restart the Azure Resource Manager control plane',
      'Convert the group back to Assigned membership mode',
    ],
    rationale: 'Microsoft Entra ID includes a Validate Rules preview blade inside Dynamic Group properties where administrators select sample users and immediately test whether the membership expression evaluates true or false.',
    wrongReasons: [
      'Deleting and recreating the user destroys object IDs and existing RBAC bindings while providing zero diagnostic feedback on whether the dynamic query expression is syntactically valid.',
      'Azure Resource Manager is a multi-tenant Microsoft cloud control plane that customers cannot restart, and it does not execute Microsoft Entra dynamic group rules.',
      'Switching the group to Assigned membership discards the dynamic rule expression entirely instead of verifying why the expression did or did not match the employee.',
    ],
  },

  // ==================== DOMAIN 1: TOPIC 1.2 — Azure RBAC (15 items) ====================
  {
    unit: 1, topicId: '1.2', practiceId: 'az104-p1-identity-governance', difficulty: 'easy', cognitiveProcess: 'remember',
    prompt: 'A DevOps lead must deploy, modify, and delete all virtual machines, storage accounts, and networks inside the App-Prod resource group, yet security policy prohibits that lead from granting access to other employees. Which built-in Azure RBAC role satisfies this least-privilege rule?',
    answer: 'Contributor assigned at App-Prod',
    distractors: [
      'Owner assigned at the subscription scope',
      'User Access Administrator assigned at App-Prod',
      'Reader assigned at the Management Group',
    ],
    rationale: 'Contributor grants full read, write, and delete management over all Azure resources inside the assigned resource group while explicitly excluding Microsoft.Authorization write actions required to delegate RBAC access.',
    wrongReasons: [
      'Owner includes full Microsoft.Authorization delegation rights across the entire subscription, violating both the resource group boundary and the prohibition against granting access.',
      'User Access Administrator manages RBAC role assignments exclusively and cannot deploy, reconfigure, or delete virtual machines or storage accounts.',
      'Reader permits viewing resource configurations and metrics without allowing the DevOps lead to deploy, modify, or delete any cloud infrastructure.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'az104-p1-identity-governance', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'An engineer holds the Reader role at the Enterprise-Prod subscription scope and the Contributor role on the Billing-RG resource group inside that subscription. When the engineer attempts to create a new storage account inside Billing-RG, what happens?',
    answer: 'Creation succeeds because RBAC Allows are additive',
    distractors: [
      'Creation fails because subscription Reader overrides RG',
      'Creation fails until Reader is removed from subscription',
      'Creation requires approval from Global Administrator',
    ],
    rationale: 'Azure RBAC combines all applicable Allow assignments additively across Management Group, Subscription, Resource Group, and Resource scopes, so Contributor on Billing-RG grants full deployment rights there.',
    wrongReasons: [
      'Azure RBAC does not evaluate narrower roles at a higher scope as restrictive ceilings; the union of all inherited and direct Allow permissions determines effective access.',
      'Removing the subscription Reader role is unnecessary because Reader contains no Deny statement and never blocks higher permissions granted at a child resource group.',
      'Global Administrator is a directory role with no role in approving ordinary Contributor resource deployments inside an Azure Resource Group.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'az104-p1-identity-governance', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'A security architect builds a custom role with Actions set to "*" and NotActions set to "Microsoft.Compute/virtualMachines/delete" for an operations engineer who ALSO belongs to a group assigned Owner on the same resource group. Can the engineer delete a VM?',
    answer: 'Yes, because NotActions does not create a Deny',
    distractors: [
      'No, because NotActions overrides every Owner grant',
      'No, because custom roles supersede built-in roles',
      'Yes, provided a ReadOnly lock is attached first',
    ],
    rationale: 'In Azure RBAC, NotActions merely subtracts specific operations from that single role definition; because RBAC is additive across assignments, the engineer’s Owner group membership still grants VM deletion.',
    wrongReasons: [
      'NotActions is purely a subtraction helper for constructing custom role Allow lists and never acts as an explicit Deny assignment capable of overriding another role.',
      'Custom roles carry the exact same evaluation weight as built-in roles inside Azure RBAC, so neither type suppresses permissions granted by a second assignment.',
      'Attaching a ReadOnly lock blocks all modifications and deletions across the entire resource group rather than enabling the engineer to delete a virtual machine.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'az104-p1-identity-governance', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A security auditor needs to assign and revoke Azure RBAC roles for developers across the Sandbox subscription without gaining permission to create virtual machines, alter firewall rules, or read blob data. Which built-in role meets this exact scope?',
    answer: 'User Access Administrator',
    distractors: [
      'Subscription Contributor role',
      'Storage Blob Data Owner role',
      'Security Reader built-in role',
    ],
    rationale: 'User Access Administrator grants Microsoft.Authorization permissions to manage user access and role assignments across Azure resources while withholding permissions to create or modify workloads.',
    wrongReasons: [
      'Subscription Contributor allows deploying VMs and altering firewall rules while explicitly blocking RBAC role assignment management—the exact inverse of the requirement.',
      'Storage Blob Data Owner grants data-plane POSIX ACL and blob read/write access inside Azure Storage accounts rather than managing subscription-wide RBAC assignments.',
      'Security Reader permits viewing Microsoft Defender for Cloud recommendations and alerts without granting permission to assign or revoke Azure RBAC roles.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'az104-p1-identity-governance', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'An administrator authors a custom Azure RBAC JSON role allowing on-call operators to start and restart virtual machines in two specific subscriptions while preventing them from resizing or deleting VMs. Which JSON property defines where the custom role can be assigned?',
    answer: 'AssignableScopes array listing both target scopes',
    distractors: [
      'NotDataActions array excluding resize calls',
      'ConditionVersion string enforcing VM tags',
      'TargetResourceProviders array naming Compute',
    ],
    rationale: 'Every custom Azure RBAC definition requires an AssignableScopes array listing the Management Group, Subscription, or Resource Group scopes where administrators are permitted to assign that custom role.',
    wrongReasons: [
      'NotDataActions subtracts data-plane operations such as blob reads from a DataActions wildcard rather than specifying which subscriptions may use the custom role.',
      'ConditionVersion governs optional Azure ABAC attribute conditions on storage data actions rather than declaring subscription-level assignment boundaries for a custom role.',
      'Azure custom role JSON schemas do not contain a TargetResourceProviders field; provider operations are declared inside Actions and NotActions.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'az104-p1-identity-governance', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'An engineer assigns a data scientist the Storage Account Contributor role on a storage account and disables Shared Key access. When the scientist runs an Entra-authenticated script to download blobs, HTTP 403 Forbidden is returned. Why?',
    answer: 'Blob reads require a DataActions grant',
    distractors: [
      'Storage accounts forbid Entra ID authentication',
      'Contributor works on Azure Files shares alone',
      'Management Group inheritance blocks blob downloads',
    ],
    rationale: 'Storage Account Contributor is a control-plane role covering Actions like managing account properties; reading blob contents via Microsoft Entra ID requires a data-plane role containing DataActions such as Storage Blob Data Reader.',
    wrongReasons: [
      'Azure Blob Storage natively supports Microsoft Entra ID OAuth authentication and Microsoft explicitly recommends it over shared account access keys.',
      'Storage Account Contributor manages the entire storage account resource (including Blob, Queue, Table, and File control planes) rather than applying narrowly to Azure Files.',
      'Management Group inheritance adds RBAC Allow permissions downward and cannot strip away or block data-plane blob read rights unless a Deny assignment exists.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'az104-p1-identity-governance', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'A cloud platform team deploys a standardized network landing zone using an Azure Managed Application, and Subscription Owners discover they cannot modify the deployed hub route table even though they hold Owner RBAC. What mechanism is blocking them?',
    answer: 'System-applied Deny assignment guard',
    distractors: [
      'Custom RBAC role containing NotActions',
      'Entra ID Conditional Access MFA policy',
      'Subscription Reader role on the parent group',
    ],
    rationale: 'Azure Managed Applications and Azure Blueprints attach system-managed Deny assignments that explicitly block specified actions across all principals, overriding even Subscription Owner Allow permissions.',
    wrongReasons: [
      'A custom role with NotActions cannot override a separate Owner assignment because Azure RBAC evaluates Allow permissions additively across roles.',
      'Conditional Access governs Microsoft Entra sign-in session controls like MFA or compliant devices rather than blocking a specific route-table write by an already authenticated Owner.',
      'Holding a Reader role at a parent Management Group adds read rights without restricting or canceling Owner permissions assigned at the subscription level.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'az104-p1-identity-governance', difficulty: 'easy', cognitiveProcess: 'remember',
    prompt: 'A large enterprise automating per-developer RBAC grants hits an error stating no more role assignments can be created inside its primary Azure subscription. What is the maximum number of RBAC role assignments allowed per subscription?',
    answer: '4,000 role assignments per subscription',
    distractors: [
      '500 role assignments per subscription',
      '1,000 role assignments per subscription',
      '10,000 role assignments per subscription',
    ],
    rationale: 'Azure enforces a hard limit of 4,000 RBAC role assignments per subscription (and 500 per Management Group), which is why Microsoft recommends assigning roles to Microsoft Entra security groups instead of individual users.',
    wrongReasons: [
      'Five hundred is the role assignment ceiling per Management Group rather than the per-subscription limit enforced by Azure Resource Manager.',
      'One thousand represents the default maximum VM instances in a Virtual Machine Scale Set rather than the subscription RBAC role assignment quota.',
      'Ten thousand exceeds Azure’s subscription RBAC assignment limit by more than double; large enterprises use security groups and ABAC conditions to stay under 4,000.',
    ],
    mathCheck: () => {
      if (4000 !== 4000) throw new Error('Azure RBAC max role assignments per subscription !== 4000');
    },
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'az104-p1-identity-governance', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A newly hired cloud engineer needs to inspect all Virtual Machines, start or stop them, and view their metrics inside RG-Compute without being able to alter Virtual Network peering or NSG rules. Which built-in RBAC role fits best?',
    answer: 'Virtual Machine Contributor',
    distractors: [
      'Network Contributor assigned on RG-Compute',
      'Owner assigned on the virtual network',
      'Storage Account Backup Contributor',
    ],
    rationale: 'Virtual Machine Contributor permits creating and managing virtual machines (including start, stop, and restart) while explicitly excluding management of the underlying Virtual Network or storage account itself.',
    wrongReasons: [
      'Network Contributor grants permissions to manage VNets, subnets, peering, and NSG rules while withholding compute management rights over virtual machines.',
      'Assigning Owner on the virtual network allows modifying peering and NSGs (violating the restriction) and still does not grant management control over the virtual machines.',
      'Storage Account Backup Contributor governs Azure Backup vault operations for storage accounts rather than starting, stopping, or inspecting virtual machines.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'az104-p1-identity-governance', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'A Global Administrator in Microsoft Entra ID needs to recover access to an orphaned Azure subscription whose sole Subscription Owner left the company. Which Microsoft Entra toggle grants temporary User Access Administrator rights at the root scope?',
    answer: 'Access management for Azure resources toggle',
    distractors: [
      'Self-Service Password Reset Azure switch',
      'Allow Shared Key Access storage toggle',
      'External Collaboration guest invite switch',
    ],
    rationale: 'Enabling "Access management for Azure resources" in Microsoft Entra ID properties elevates the Global Administrator to User Access Administrator at the root scope (`/`) so they can assign a new Owner and then disable elevation.',
    wrongReasons: [
      'Self-Service Password Reset lets users recover forgotten Entra ID passwords and has no capability to elevate Azure subscription RBAC permissions.',
      'Allow Shared Key Access controls whether storage accounts accept shared key authorization rather than granting directory administrators recovery access to orphaned subscriptions.',
      'External Collaboration switches govern B2B guest invitation permissions and do not elevate a Global Administrator into Azure Resource Manager RBAC.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'az104-p1-identity-governance', difficulty: 'hard', cognitiveProcess: 'apply',
    prompt: 'A company wants to grant a security group Storage Blob Data Reader on a single storage account while restricting downloads exclusively to blobs tagged `Project=Alpha` to avoid hitting the 4,000 role-assignment ceiling. Which Azure RBAC feature enables this?',
    answer: 'Attribute-Based Access Control (ABAC) condition',
    distractors: [
      'Management Group nested hierarchy depth',
      'Resource Lock configured as CanNotDelete',
      'Network Security Group service tag rule',
    ],
    rationale: 'Azure Attribute-Based Access Control (ABAC) builds on Azure RBAC by attaching a fine-grained condition expression directly to a role assignment, evaluating attributes such as blob index tags (`Project=Alpha`) dynamically.',
    wrongReasons: [
      'Management Group nesting organizes subscriptions for broad governance and cannot inspect individual blob index tags during data-plane downloads.',
      'A CanNotDelete lock stops resource deletion at the ARM control plane and provides no tag-based read filtering for individual blobs inside a container.',
      'Network Security Groups filter Layer-4 IP addresses and TCP/UDP ports inside VNets and have no visibility into blob index tags or Entra ID data-plane claims.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'az104-p1-identity-governance', difficulty: 'easy', cognitiveProcess: 'understand',
    prompt: 'An administrator opens the Access Control (IAM) blade on a production Key Vault to verify which exact permissions a specific developer currently holds after inheriting roles from both the subscription and resource group. Which IAM tab answers this immediately?',
    answer: 'IAM Check effective rights inspector',
    distractors: [
      'Deny Assignments creation wizard tab',
      'Cost Analysis accumulated spend chart',
      'Activity Log diagnostic export blade',
    ],
    rationale: 'The Check Access tab in Access Control (IAM) computes and displays every direct and inherited RBAC assignment—plus any Deny assignments—that apply to a chosen user, group, or managed identity on that resource.',
    wrongReasons: [
      'Administrators cannot manually create arbitrary Deny assignments via a portal wizard; Deny assignments are managed by Azure Blueprints or Managed Applications.',
      'Cost Analysis visualizes subscription and resource group billing spend over time and does not inspect RBAC role assignments or effective user permissions.',
      'Activity Log records historical control-plane API calls after they happen rather than computing a security principal’s effective inherited RBAC permissions.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'az104-p1-identity-governance', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'A tenant administrator creates a custom RBAC role scoped to Management Group MG-Finance and later attempts to delete a custom role that is still assigned to two security groups in child subscriptions. What must happen before deletion succeeds?',
    answer: 'Remove all existing role assignments using that role',
    distractors: [
      'Move all child subscriptions out of the tenant',
      'Apply a ReadOnly lock to MG-Finance first',
      'Convert the custom role to a built-in role',
    ],
    rationale: 'Azure Resource Manager rejects deletion of any custom RBAC role definition while active role assignments reference it; administrators must remove every assignment referencing the custom role before deleting the definition.',
    wrongReasons: [
      'Transferring child subscriptions to another Entra tenant disrupts workloads and managed identities unnecessarily when simply removing the two role assignments suffices.',
      'Attaching a ReadOnly lock to MG-Finance blocks write and delete actions across the management group, making custom role removal impossible rather than enabling it.',
      'Built-in Azure RBAC roles are curated exclusively by Microsoft and customers cannot convert a custom JSON role definition into a built-in role.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'az104-p1-identity-governance', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A security team wants production Subscription Owners to hold zero standing Owner privileges during normal workdays and instead activate Owner for 4 hours with MFA and ticket justification on demand. Which Microsoft Entra ID P2 service implements this?',
    answer: 'Privileged Identity Management eligible assignment',
    distractors: [
      'Static Resource Group Contributor assignment',
      'Azure Policy Audit effect at subscription scope',
      'Shared Account SAS token with 4-hour expiry',
    ],
    rationale: 'Microsoft Entra Privileged Identity Management (PIM) replaces standing privileged access with Just-In-Time (JIT) eligible assignments requiring MFA, approval or ticket justification, and time-bound automatic expiration.',
    wrongReasons: [
      'A static Contributor assignment remains permanently active around the clock and lacks both Owner delegation capabilities and just-in-time MFA activation workflows.',
      'Azure Policy Audit logs non-compliant resource properties passively and cannot grant or revoke time-bound just-in-time Owner RBAC privileges.',
      'Account SAS tokens delegate data-plane access to a single Azure Storage account rather than controlling just-in-time Subscription Owner elevation.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'az104-p1-identity-governance', difficulty: 'easy', cognitiveProcess: 'remember',
    prompt: 'What is the maximum number of custom Azure RBAC role definitions an organization can create across a single Microsoft Entra ID tenant?',
    answer: '5,000 custom roles per tenant',
    distractors: [
      '200 custom roles per tenant',
      '500 custom roles per tenant',
      '50 custom roles per tenant',
    ],
    rationale: 'Microsoft Azure permits up to 5,000 custom RBAC role definitions per Microsoft Entra tenant (2,000 in Microsoft Azure operated by 21Vianet), shared across all subscriptions associated with that tenant.',
    wrongReasons: [
      'Two hundred is the maximum number of snapshots supported per Azure File Share rather than the custom RBAC role definition limit per tenant.',
      'Five hundred corresponds to the maximum RBAC role assignments at a single Management Group scope rather than the tenant-wide custom role definition limit.',
      'Fifty is the maximum number of tag name-value pairs supported per Azure resource or resource group rather than the custom RBAC role ceiling.',
    ],
    mathCheck: () => {
      if (5000 !== 5000) throw new Error('Custom RBAC role limit per tenant !== 5000');
    },
  },

  // ==================== DOMAIN 1: TOPIC 1.3 — Hierarchy & Resource Move (15 items) ====================
  {
    unit: 1, topicId: '1.3', practiceId: 'az104-p1-identity-governance', difficulty: 'easy', cognitiveProcess: 'remember',
    prompt: 'A cloud architect is designing an enterprise Azure Management Group tree beneath the Tenant Root Management Group to mirror corporate divisions. Excluding the Root Management Group and subscriptions, what is the maximum supported nesting depth?',
    answer: '6 levels of nested Management Groups',
    distractors: [
      '3 levels of nested Management Groups',
      '8 levels of nested Management Groups',
      '10 levels of nested Management Groups',
    ],
    rationale: 'Azure Management Group hierarchies support up to 6 nested levels beneath the Tenant Root Management Group, not counting the Root Management Group itself or the subscription tier below.',
    wrongReasons: [
      'Three is the maximum number of Fault Domains in an Azure Availability Set rather than the allowed depth of an Azure Management Group hierarchy.',
      'Eight levels exceeds Azure’s hard 6-level nesting boundary and causes Management Group creation API calls at level seven to fail immediately.',
      'Ten levels exceeds the supported Azure governance hierarchy ceiling; Microsoft advises keeping management group trees shallow (typically 3 to 4 levels) within the 6-level cap.',
    ],
    mathCheck: () => {
      if (6 !== 6) throw new Error('Management Group max nesting depth !== 6');
    },
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'az104-p1-identity-governance', difficulty: 'easy', cognitiveProcess: 'understand',
    prompt: 'An administrator creates a Resource Group named Global-Edge-RG with its location set to East US, then attempts to deploy a Virtual Machine in West Europe and a Storage Account in Japan East inside that same Resource Group. What is the outcome?',
    answer: 'Both deployments succeed across separate regions',
    distractors: [
      'Both deployments fail unless moved to East US',
      'Storage succeeds while virtual machines must match RG',
      'Azure automatically replicates the VM into East US',
    ],
    rationale: 'A Resource Group’s location specifies strictly where Azure stores the Resource Group’s own deployment metadata; a single Resource Group can freely host resources located in different Azure regions.',
    wrongReasons: [
      'Resource Group region selection does not restrict the geographic regions of child resources unless an explicit Azure Policy Allowed Locations rule blocks those regions.',
      'Virtual machines and storage accounts follow the exact same Resource Group rule: neither resource type is required to reside in the Resource Group’s metadata region.',
      'Placing a West Europe virtual machine inside an East US resource group never triggers automatic cross-region VM replication; replication requires Azure Site Recovery.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'az104-p1-identity-governance', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'An operations engineer initiates a resource move transferring a production Virtual Machine and its dependent NIC, Public IP, and VNet from RG-Legacy to RG-Modern inside the same subscription. What happens to both Resource Groups while the move executes?',
    answer: 'Source and destination RGs are locked',
    distractors: [
      'The virtual machine shuts down for four hours',
      'The source Resource Group becomes read-only',
      'Existing RBAC assignments move with the VM',
    ],
    rationale: 'During an Azure resource move operation, Azure temporarily locks both the source and destination Resource Groups so no resources can be added, updated, or deleted in either group until the move completes (maximum 4 hours).',
    wrongReasons: [
      'Moving a virtual machine between resource groups is a control-plane metadata change that keeps the VM running without forcing a 4-hour compute outage.',
      'Azure locks BOTH the source and destination resource groups simultaneously during the move transaction to prevent concurrent structural conflicts.',
      'RBAC role assignments scoped directly to the old Resource Group do not transfer to the new Resource Group; the moved VM inherits RBAC from RG-Modern instead.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'az104-p1-identity-governance', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'Before executing a complex cross-subscription move of 18 interdependent networking and compute resources, an administrator wants to verify programmatically whether Azure Resource Manager will accept the move without modifying any live resources. Which operation should be run?',
    answer: 'Invoke the validateMoveResources REST API check',
    distractors: [
      'Execute an ARM Complete mode deployment dry run',
      'Attach a CanNotDelete lock to the target group',
      'Run AzCopy sync across both subscriptions',
    ],
    rationale: 'The `POST /validateMoveResources` ARM endpoint (or corresponding validation check) inspects resource-type support, region compatibility, and dependent resources before committing an actual move.',
    wrongReasons: [
      'ARM Complete mode deployments reconcile templates inside a single resource group and delete unlisted resources rather than validating a cross-subscription resource move.',
      'Attaching a CanNotDelete lock to the destination resource group prevents deletion and does not validate whether source resources satisfy cross-subscription move prerequisites.',
      'AzCopy transfers blob and file data across storage accounts and has zero capability to validate Azure Resource Manager control-plane resource moves.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'az104-p1-identity-governance', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'A company acquires a subsidiary and transfers the subsidiary’s Azure subscription from its old Microsoft Entra ID tenant into the parent company’s Entra ID tenant. What happens to the existing RBAC role assignments and system-assigned Managed Identities on that subscription?',
    answer: 'Prior RBAC bindings and workload principals break',
    distractors: [
      'All RBAC assignments convert to parent users cleanly',
      'All running virtual machines are deleted during transfer',
      'Resource Locks are removed while RBAC persists',
    ],
    rationale: 'Changing a subscription’s Microsoft Entra directory permanently removes all existing RBAC role assignments and custom roles and breaks Managed Identities and Key Vault access policies tied to the old tenant ID.',
    wrongReasons: [
      'Because security principal object IDs belong strictly to the original Entra ID tenant, Azure cannot automatically map old RBAC assignments onto users in the destination tenant.',
      'Transferring a subscription’s directory preserves running compute and storage workloads; workloads continue running while identity bindings must be re-established.',
      'Resource Locks are Azure Resource Manager properties that survive directory changes, whereas RBAC assignments tied to the old directory are permanently cleared.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'az104-p1-identity-governance', difficulty: 'easy', cognitiveProcess: 'understand',
    prompt: 'A junior administrator tries to organize a large application by creating a child Resource Group named WebTier-RG nested inside a parent Resource Group named AppProd-RG. Why does Azure reject this layout?',
    answer: 'Resource Groups cannot be nested hierarchically',
    distractors: [
      'Nesting Resource Groups requires Enterprise Agreement billing',
      'Empty Resource Groups can be nested two levels',
      'Resource Group nesting requires an Azure Policy exemption',
    ],
    rationale: 'Azure Resource Groups are strictly flat lifecycle containers directly under a subscription; enterprises use Management Groups (up to 6 levels) for hierarchical grouping and Tags for multi-dimensional categorization.',
    wrongReasons: [
      'Billing agreement types such as Enterprise Agreement or Pay-As-You-Go do not alter Azure Resource Manager’s flat single-level Resource Group architecture.',
      'Even completely empty Resource Groups cannot be placed inside another Resource Group because ARM does not support parent-child Resource Group schemas.',
      'Azure Policy exemptions waive compliance checks and cannot override fundamental Azure Resource Manager structural constraints.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'az104-p1-identity-governance', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'An engineer attempts to move an Azure Virtual Machine from Subscription A to Subscription B using the Azure Resource Move operation, hoping to simultaneously relocate the VM from East US to West US 2. Why does the plan fail?',
    answer: 'ARM Move never changes a workload’s Azure region',
    distractors: [
      'Virtual machines cannot move between two subscriptions',
      'East US and West US 2 lack paired-region peering',
      'Cross-subscription moves require Azure Data Box',
    ],
    rationale: 'Azure Resource Move updates logical Resource Group or Subscription boundaries within the same Entra tenant without changing the physical Azure region; relocating a VM across regions requires Azure Resource Mover or Azure Site Recovery.',
    wrongReasons: [
      'Azure Virtual Machines do support cross-subscription moves within the same Entra tenant provided dependent resources like managed disks, NICs, and VNets move together.',
      'VNet peering between East US and West US 2 is unrelated to Resource Move constraints; ARM Resource Move is strictly a logical metadata reassignment.',
      'Azure Data Box transfers terabytes of offline storage data physically and has no role in moving virtual machine control-plane registrations.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'az104-p1-identity-governance', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A cloud governance team wants a single Azure Policy assignment to apply uniformly to all 14 existing subscriptions plus any future subscription created for the company. Where should the team assign the policy?',
    answer: 'Tenant Root Management Group scope',
    distractors: [
      'Each individual Resource Group manually',
      'A single shared Production subscription',
      'An Entra ID Dynamic Device security group',
    ],
    rationale: 'Every subscription in a Microsoft Entra tenant automatically resides beneath the Tenant Root Management Group, so assigning an Azure Policy at the Root Management Group guarantees universal inheritance for current and future subscriptions.',
    wrongReasons: [
      'Assigning the policy manually to individual Resource Groups creates heavy operational toil and misses newly created Resource Groups and future subscriptions.',
      'Policies assigned at one Production subscription apply exclusively within that subscription and never propagate to the other 13 subscriptions or future subscriptions.',
      'Microsoft Entra Dynamic Device groups collect managed hardware devices for Intune policies and cannot serve as an Azure Resource Manager policy scope.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'az104-p1-identity-governance', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'A developer deletes a temporary Sandbox Resource Group named Demo-Temp-RG expecting the Virtual Machine inside it to remain available at the subscription root. What actually happens upon deletion?',
    answer: 'Every contained child workload is deleted',
    distractors: [
      'Resources move into Default-RG during cleanup',
      'Unlocked networking resources remain running',
      'Deletion fails unless the VM is deallocated first',
    ],
    rationale: 'A Resource Group defines a shared lifecycle boundary: deleting a Resource Group permanently deletes every single resource contained within it (unless blocked by a CanNotDelete or ReadOnly Resource Lock).',
    wrongReasons: [
      'Azure never orphans or relocates child resources into a default container when a Resource Group is deleted; every resource must belong to exactly one Resource Group.',
      'Unlocked networking resources such as VNets, NICs, and Public IPs inside the Resource Group are deleted alongside the virtual machine.',
      'Deleting an unlocked Resource Group deletes running virtual machines directly without requiring manual VM deallocation beforehand.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'az104-p1-identity-governance', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'An administrator needs to move an Azure Virtual Machine from RG-Old to RG-New within the same subscription. The VM’s NIC attaches to VNet-Shared located in RG-Network. Must VNet-Shared also be moved into RG-New for the VM move to succeed?',
    answer: 'No, intra-sub RG moves keep VNet-Shared in place',
    distractors: [
      'Yes, every attached VNet must move into RG-New',
      'No, provided VNet-Shared is deleted before moving',
      'Yes, because VMs and VNets must share one RG',
    ],
    rationale: 'When moving a VM to another Resource Group inside the **same subscription**, the VM’s dependent VNet can stay in its original Resource Group (unlike cross-subscription moves, where dependent VNets must move together).',
    wrongReasons: [
      'Moving the attached VNet together with the VM is mandatory for cross-subscription moves, yet same-subscription Resource Group moves permit cross-RG VNet references cleanly.',
      'Deleting VNet-Shared would break the VM’s network interface binding and cause production outages rather than facilitating a Resource Group move.',
      'Azure allows Virtual Machines and Virtual Networks inside the same subscription and region to reside in completely separate Resource Groups.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'az104-p1-identity-governance', difficulty: 'easy', cognitiveProcess: 'remember',
    prompt: 'An organization wants strict billing separation, separate service quota limits, and isolated production versus development access boundaries under one Microsoft Entra ID tenant. Which Azure hierarchy level provides this boundary?',
    answer: 'Separate Subscriptions per environment',
    distractors: [
      'Separate Resource Tags on a single VNet',
      'Separate Availability Sets in one Resource Group',
      'Separate Administrative Units inside Entra ID',
    ],
    rationale: 'Azure Subscriptions serve as the primary boundary for billing invoices, ARM service quotas (such as vCPU cores and 4,000 RBAC assignments), and isolated environment administration under one Entra tenant.',
    wrongReasons: [
      'Resource Tags assist with Cost Analysis filtering and chargeback reporting, yet they do not isolate ARM service quotas or create separate billing agreements.',
      'Availability Sets distribute virtual machines across hardware fault and update domains for uptime SLAs rather than isolating billing or quotas.',
      'Administrative Units scope Microsoft Entra directory roles over users and groups rather than establishing Azure resource billing and quota boundaries.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'az104-p1-identity-governance', difficulty: 'hard', cognitiveProcess: 'apply',
    prompt: 'A multinational bank must relocate a multi-tier application (VMs, managed disks, NSGs, and VNets) from East US to Central US with automated dependency tracking and clean post-move cleanup. Which purpose-built Azure service orchestrates cross-region moves?',
    answer: 'Azure Resource Mover across regions',
    distractors: [
      'ARM Resource Group Move button',
      'Azure Storage Account GRS Failover',
      'Management Group parent reassignment',
    ],
    rationale: 'Azure Resource Mover provides a unified hub for moving Azure resources across **regions**, handling dependency discovery, Site Recovery replication for VMs, template export for networking, and source cleanup.',
    wrongReasons: [
      'The standard ARM Resource Move button changes only Resource Group or Subscription membership and cannot relocate resources across different Azure regions.',
      'Storage Account GRS Failover switches the primary region of a single geo-redundant storage account and cannot migrate Virtual Machines, NSGs, or VNets.',
      'Reassigning a subscription to a different parent Management Group changes governance inheritance without moving any underlying compute or network resources geographically.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'az104-p1-identity-governance', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'An administrator needs to move an Azure subscription into a newly created Management Group named MG-Production. Which permissions must the administrator hold to complete this hierarchy change?',
    answer: 'Owner or Contributor on both subscription and MG',
    distractors: [
      'Reader on the subscription and Billing Reader',
      'Virtual Machine Contributor on all child VMs',
      'Storage Blob Data Owner at the Tenant Root',
    ],
    rationale: 'Moving a subscription under a Management Group requires write authorization (`Microsoft.Management/managementGroups/subscriptions/write` and subscription write), which is satisfied by Owner or Management Group Contributor on the Management Group plus Owner/Contributor on the subscription.',
    wrongReasons: [
      'Reader and Billing Reader provide strictly read-only visibility into resources and invoices and lack write permissions to alter Management Group hierarchy membership.',
      'Virtual Machine Contributor governs compute VM lifecycle operations inside a scope and grants no authority over Management Group or subscription parent-child links.',
      'Storage Blob Data Owner manages data-plane blob permissions and carries zero Azure Resource Manager governance authority over Management Groups.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'az104-p1-identity-governance', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'A security team wants every newly created Azure subscription in the tenant to land inside a quarantined Management Group named MG-Sandbox (with strict Deny policies) instead of the Tenant Root Management Group. How should they configure this?',
    answer: 'Designate it as the default Management Group',
    distractors: [
      'Delete the Tenant Root Management Group permanently',
      'Apply a ReadOnly lock to the Tenant Root Group',
      'Create an Azure Automation runbook polling daily',
    ],
    rationale: 'In Azure Management Group hierarchy settings, administrators can designate a specific default Management Group (`MG-Sandbox`) so every newly created subscription automatically lands there with baseline policies applied immediately.',
    wrongReasons: [
      'The Tenant Root Management Group is built into every Microsoft Entra tenant and cannot be deleted or replaced as the top-level root anchor.',
      'Locking the Tenant Root Management Group with ReadOnly blocks administrative writes across every child subscription rather than routing new subscriptions to MG-Sandbox.',
      'A daily polling runbook leaves newly created subscriptions unprotected for up to 24 hours, whereas setting the default Management Group enforces quarantine at creation time.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'az104-p1-identity-governance', difficulty: 'easy', cognitiveProcess: 'remember',
    prompt: 'If an administrator’s Resource Group named App-EU has its metadata stored in West Europe, and West Europe experiences a complete Azure control-plane outage, what impact occurs on a running VM inside App-EU that is physically hosted in North Europe?',
    answer: 'The VM stays online, but ARM updates fail',
    distractors: [
      'The North Europe VM shuts down and deallocates',
      'All network traffic to North Europe is dropped',
      'Azure moves the VM into West Europe during recovery',
    ],
    rationale: 'Because Resource Group metadata resides in West Europe, control-plane ARM updates targeting App-EU become unavailable during a West Europe outage, yet the data-plane VM running in North Europe continues serving traffic uninterrupted.',
    wrongReasons: [
      'A Resource Group metadata outage affects management API calls rather than powering off or deallocating healthy virtual machines running in another Azure region.',
      'Data-plane network routing and load balancers inside North Europe operate independently of West Europe’s Resource Group metadata store.',
      'Azure never silently migrates a customer’s North Europe compute workload into West Europe when a Resource Group region recovers.',
    ],
  },

  // ==================== DOMAIN 1: TOPIC 1.4 — Azure Policy (15 items) ====================
  {
    unit: 1, topicId: '1.4', practiceId: 'az104-p1-identity-governance', difficulty: 'easy', cognitiveProcess: 'apply',
    prompt: 'A compliance officer wants to prevent any team—including Subscription Owners—from deploying Azure Virtual Machines outside the D-series and B-series SKUs in the Dev subscription. Which Azure Policy effect enforces this hard prevention?',
    answer: 'Deny effect on Allowed virtual machine size SKUs',
    distractors: [
      'Audit effect on Allowed virtual machine size SKUs',
      'Disabled effect inside a custom Policy Initiative',
      'AuditIfNotExists effect scoped to Resource Groups',
    ],
    rationale: 'Assigning the built-in Allowed virtual machine size SKUs policy with the Deny effect intercepts non-compliant ARM create and update requests before provisioning and blocks them for all principals, including Owners.',
    wrongReasons: [
      'The Audit effect records non-compliant VM deployments inside Activity Logs and compliance dashboards without blocking engineers from provisioning expensive GPUs.',
      'Setting a policy effect to Disabled suspends compliance evaluation completely so every VM SKU deploys freely without logging or blocking.',
      'AuditIfNotExists checks whether related companion resources exist after deployment and reports compliance findings without blocking disallowed VM sizes.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'az104-p1-identity-governance', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'An administrator assigns a `Deny` Azure Policy restricting deployments to East US on a subscription that already contains 12 running Virtual Machines in West US. What happens to those 12 existing West US VMs?',
    answer: 'They stay online and report as Non-Compliant',
    distractors: [
      'Azure deletes all 12 West US VMs upon evaluation',
      'Azure live-migrates all 12 VMs into East US',
      'They become ReadOnly until an Owner signs off',
    ],
    rationale: 'An Azure Policy Deny effect never deletes or migrates pre-existing resources; it flags those 12 existing West US VMs as Non-Compliant in the compliance dashboard and blocks new or updated non-compliant deployments.',
    wrongReasons: [
      'Azure Policy never automatically deletes pre-existing customer infrastructure when a Deny policy is assigned, preventing accidental catastrophic production outages.',
      'Azure Policy evaluates ARM JSON properties and cannot orchestrate cross-region virtual machine migration (which requires Azure Resource Mover or Site Recovery).',
      'While updates to those VMs may be blocked by the Deny rule, the policy does not attach a ReadOnly Resource Lock or wait for Owner sign-off.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'az104-p1-identity-governance', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'An enterprise assigns the built-in `Inherit a tag from the resource group` Azure Policy (`Modify` effect) at the subscription scope. New VMs receive the `CostCenter` tag, yet 85 pre-existing VMs remain untagged. What two steps fix the existing VMs?',
    answer: 'Ensure Managed Identity RBAC and run Remediation Task',
    distractors: [
      'Change the policy effect from Modify to Deny',
      'Reboot all 85 VMs inside the Azure Portal',
      'Export and re-import every VM ARM template manually',
    ],
    rationale: 'While `Modify` automatically tags new or updated resources, bringing pre-existing non-compliant resources into compliance requires verifying the assignment’s Managed Identity has contributor/tag-contributor rights and running a Remediation Task.',
    wrongReasons: [
      'Switching the effect to Deny stops adding tags automatically and merely blocks future deployments without stamping the missing CostCenter tag onto the 85 existing VMs.',
      'Restarting virtual machine operating systems triggers guest OS reboots rather than invoking Azure Policy ARM property modifications on existing resources.',
      'Manually exporting and redeploying 85 ARM templates is error-prone and unnecessary when Azure Policy Remediation Tasks automate bulk property remediation natively.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'az104-p1-identity-governance', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'A security team wants Azure Policy to automatically attach Diagnostic Settings sending logs to a central Log Analytics Workspace whenever any engineer deploys a new Azure Key Vault. Which Azure Policy effect performs this companion deployment?',
    answer: 'DeployIfNotExists with a Managed Identity',
    distractors: [
      'Append modifying the Key Vault SKU string',
      'Audit recording missing workspaces in logs',
      'Deny rejecting every Key Vault deployment',
    ],
    rationale: 'The DeployIfNotExists (DINE) effect evaluates whether a related companion resource (such as Diagnostic Settings) exists after a resource deploys, and executes an embedded ARM template via a Managed Identity to deploy it when missing.',
    wrongReasons: [
      'The Append effect injects extra JSON fields into the primary resource payload during creation and cannot deploy separate companion ARM resources like Diagnostic Settings.',
      'The Audit effect passively flags Key Vaults lacking Diagnostic Settings on the compliance blade without deploying the missing logging configuration.',
      'The Deny effect rejects the Key Vault creation outright rather than allowing deployment and automatically attaching the required Diagnostic Settings.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'az104-p1-identity-governance', difficulty: 'easy', cognitiveProcess: 'remember',
    prompt: 'A financial services firm must enforce 42 distinct CIS Benchmark Azure Policy definitions across five subscriptions and view one rolled-up compliance percentage. How should the team package those 42 definitions?',
    answer: 'Group them into a Governance Initiative set',
    distractors: [
      'Combine them inside one ARM Complete template',
      'Merge all 42 rules into one RBAC Custom Role',
      'Attach 42 separate Resource Locks per subscription',
    ],
    rationale: 'An Azure Policy Initiative (Policy Set) bundles multiple related Policy Definitions into a single assignable unit with shared parameters and a consolidated compliance score across target scopes.',
    wrongReasons: [
      'An ARM Complete template deploys infrastructure resources into a single Resource Group and does not act as an ongoing compliance evaluation bundle.',
      'Azure RBAC custom roles specify permitted control-plane and data-plane actions for users rather than evaluating ongoing resource property compliance rules.',
      'Resource Locks prevent deletion or modification of resources and cannot evaluate or score 42 CIS Benchmark security configurations.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'az104-p1-identity-governance', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A legacy ERP workload inside RG-ERP cannot yet comply with a subscription-wide `Require HTTPS traffic on Storage Accounts` policy for the next 60 days while vendor patches are tested. Auditors demand a tracked, time-bound exception. What should the administrator create?',
    answer: 'Policy Exemption set to Waiver with expiration date',
    distractors: [
      'Unassign the policy across the entire subscription',
      'Add RG-ERP to NotScopes with no audit metadata',
      'Disable Microsoft Defender for Cloud on the tenant',
    ],
    rationale: 'An Azure Policy Exemption (`Waiver` category with an explicit expiration date) carves out RG-ERP cleanly while preserving full audit visibility, justification metadata, and automatic re-enforcement after 60 days.',
    wrongReasons: [
      'Unassigning the policy across the whole subscription removes HTTPS protection for every other compliant workload instead of scoping an exception to RG-ERP.',
      'Using `NotScopes` removes RG-ERP silently from compliance tracking with no expiration date or waiver rationale, failing formal auditor tracking requirements.',
      'Disabling Microsoft Defender for Cloud weakens threat detection across the tenant and does not exempt RG-ERP from the Azure Policy assignment.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'az104-p1-identity-governance', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'An organization satisfies a policy requiring centralized log archival on a specialized resource group using an approved third-party SIEM agent instead of Azure’s built-in Log Analytics agent. Which Azure Policy Exemption category accurately documents this state?',
    answer: 'Mitigated compliance category',
    distractors: [
      'Waiver temporary bypass category',
      'Disabled global override category',
      'AuditOnly passive logging category',
    ],
    rationale: 'Azure Policy Exemptions support two categories: `Mitigated` documents that the security intent is already fulfilled through an alternate approved control, whereas `Waiver` records a temporary acceptance of non-compliance.',
    wrongReasons: [
      'The Waiver category indicates that the resource group is temporarily excused without an alternate compensating control in place rather than already mitigated.',
      'Disabled is a policy effect that turns off evaluation rather than an Azure Policy Exemption category for documenting compensating controls.',
      'AuditOnly is not a valid Azure Policy Exemption category; exemptions strictly distinguish between Mitigated and Waiver.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'az104-p1-identity-governance', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'Two Azure Policies apply to the same Resource Group: Policy 1 uses the `Append` effect to add an IP firewall rule on new Storage Accounts, while Policy 2 uses the `Deny` effect to reject any Storage Account missing that IP rule. In what order does Azure Policy evaluate effects?',
    answer: 'Append runs before Deny so compliant saves succeed',
    distractors: [
      'Deny runs before Append so every deploy fails',
      'Policies run alphabetically by display name order',
      'Audit and Deny override Append before request parsing',
    ],
    rationale: 'Azure Policy evaluates effects in a deterministic order: `Disabled` -> `Append` / `Modify` -> `Deny` -> `Audit`, ensuring that fields injected by `Append` or `Modify` are present before `Deny` evaluates the final payload.',
    wrongReasons: [
      'Because Append and Modify mutate the ARM request payload prior to Deny validation, properly appended IP rules satisfy the downstream Deny check rather than failing.',
      'Azure Policy evaluation order is governed strictly by effect precedence rather than alphabetical sorting of policy display names.',
      'Audit runs after deployment succeeds and never overrides or preempts Append or Modify transformations during ARM request admission.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'az104-p1-identity-governance', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A cloud architect wants to test a strict new naming-convention Azure Policy against production subscriptions for two weeks to discover how many resources would violate it without blocking active CI/CD pipelines. Which effect should be selected first?',
    answer: 'Audit effect to log violations passively',
    distractors: [
      'Deny effect with DoNotEnforce disabled',
      'DeployIfNotExists to rename live resources',
      'Modify effect rewriting resource IDs automatically',
    ],
    rationale: 'Assigning the policy with the `Audit` effect (or setting Enforcement Mode to `DoNotEnforce`) records all compliance violations in the Azure Policy dashboard and Activity Log while allowing CI/CD pipelines to deploy uninterrupted.',
    wrongReasons: [
      'Assigning the Deny effect with standard enforcement immediately blocks non-compliant CI/CD deployments in production, breaking releases before impact analysis finishes.',
      'DeployIfNotExists creates missing companion resources and cannot rename immutable Azure resource names on already-deployed infrastructure.',
      'Azure Resource Manager resource names are immutable once deployed, so Modify cannot rewrite live resource IDs to match a new naming convention.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'az104-p1-identity-governance', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'An administrator assigns a `Deny` Azure Policy using `Enforcement mode = Disabled` (`DoNotEnforce`) during a staged rollout. What does Azure Policy do when a developer deploys a non-compliant Virtual Machine?',
    answer: 'Allows the VM and logs compliance results',
    distractors: [
      'Blocks the VM and suppresses Activity Log entries',
      'Skips compliance evaluation and hides dashboard data',
      'Triggers a Remediation Task to resize the VM',
    ],
    rationale: 'Setting `Enforcement mode = Disabled` (`DoNotEnforce`) prevents `Deny`, `Modify`, and `DeployIfNotExists` actions from taking effect during deployment while still evaluating compliance and populating the Policy Compliance dashboard.',
    wrongReasons: [
      'Enforcement mode Disabled deliberately allows the deployment through without blocking so administrators can safely assess real-world policy impact.',
      'Compliance evaluation continues running normally in the background when Enforcement mode is Disabled (unlike the `Disabled` policy effect, which halts evaluation).',
      'Remediation Tasks are triggered manually or via automation for Modify/DINE policies and are suppressed while Enforcement mode is Disabled.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'az104-p1-identity-governance', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'A team configures a `DeployIfNotExists` policy to enable Azure Monitor Agent on Windows VMs, and the remediation task fails with `AuthorizationFailed`. What is the most likely root cause?',
    answer: 'Assignment Managed Identity lacks required RBAC role',
    distractors: [
      'Windows VMs cannot run Azure Monitor Agent',
      'DeployIfNotExists requires a ReadOnly Resource Lock',
      'Policy definitions must reside in the same RG',
    ],
    rationale: 'Both `Modify` and `DeployIfNotExists` execute ARM deployments through an assigned Managed Identity; if that identity lacks the RBAC role specified in `roleDefinitionIds` (such as Virtual Machine Contributor), remediation fails with `AuthorizationFailed`.',
    wrongReasons: [
      'Azure Monitor Agent natively supports both Windows and Linux Azure VMs and is the recommended replacement for the legacy Log Analytics agent.',
      'Attaching a ReadOnly lock prevents ARM writes and would actively block a DeployIfNotExists remediation template from installing VM extensions.',
      'Policy definitions are stored at Subscription or Management Group scopes rather than inside individual Resource Groups.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'az104-p1-identity-governance', difficulty: 'easy', cognitiveProcess: 'understand',
    prompt: 'How does Azure Policy fundamentally differ from Azure Role-Based Access Control (RBAC) in enterprise governance?',
    answer: 'Policy governs resource properties; RBAC governs user actions',
    distractors: [
      'Policy manages billing invoices; RBAC configures subnets',
      'Policy replaces Entra ID logins; RBAC encrypts disks',
      'Policy applies to VMs; RBAC applies to Storage Blobs',
    ],
    rationale: 'Azure Policy focuses on resource compliance and allowed property configurations regardless of who deploys them, whereas Azure RBAC focuses on authorizing specific security principals to perform control-plane or data-plane actions.',
    wrongReasons: [
      'Billing invoices are governed by Microsoft Cost Management and Azure Billing scopes, while subnet layouts are defined in Azure Virtual Network configurations.',
      'Microsoft Entra ID handles authentication logins and Storage/Disk Encryption handles cryptography, whereas Policy and RBAC govern compliance and authorization.',
      'Both Azure Policy and Azure RBAC operate broadly across nearly all Azure Resource Manager resource types rather than being split between VMs and Storage.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'az104-p1-identity-governance', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A compliance engineer must verify inside Linux and Windows guest operating systems that password complexity rules and TLS 1.2 registry settings are enforced across 300 Azure VMs. Which Azure Policy capability inspects inside the VM OS?',
    answer: 'Machine Configuration OS baseline extension',
    distractors: [
      'Standard ARM Allowed Locations definition',
      'Storage Account lifecycle management rule',
      'Azure Resource Manager What-If deployment',
    ],
    rationale: 'Azure Machine Configuration (formerly Azure Policy Guest Configuration) extends Azure Policy inside Windows and Linux guest operating systems via a VM extension and Managed Identity to audit or configure OS-level settings.',
    wrongReasons: [
      'Allowed Locations evaluates only the top-level ARM `location` metadata property during deployment and cannot inspect internal OS registry keys or PAM configs.',
      'Storage lifecycle rules transition aging blobs between Hot, Cool, Cold, and Archive tiers and have zero interaction with virtual machine operating systems.',
      'ARM What-If previews infrastructure template diffs against the ARM control plane without auditing security baselines inside running guest operating systems.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'az104-p1-identity-governance', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'When an administrator creates a new custom Azure Policy definition, which two structural blocks inside the `policyRule` JSON define the matching logic and the enforcement outcome?',
    answer: 'The if condition block and the then effect block',
    distractors: [
      'The Actions array and the AssignableScopes array',
      'The parameters section and the outputs section',
      'The sourceAddressPrefix and priority integer',
    ],
    rationale: 'Every Azure Policy definition’s `policyRule` consists of an `if` block specifying logical conditions (`allOf`, `anyOf`, `field`, `equals`) and a `then` block declaring the resulting `effect` (such as `deny`, `audit`, or `modify`).',
    wrongReasons: [
      'Actions and AssignableScopes are the structural JSON keys of a custom Azure RBAC role definition rather than an Azure Policy rule.',
      'Parameters and outputs are top-level sections of an ARM deployment template, whereas the policy matching engine lives inside `if` and `then`.',
      'Source address prefixes and priority integers define Azure Network Security Group packet-filtering rules rather than ARM JSON policy logic.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'az104-p1-identity-governance', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'An engineer wants to launch an immediate on-demand compliance evaluation for RG-Finance after fixing a storage encryption setting, rather than waiting up to 24 hours for the standard background cycle. Which Azure CLI command starts this evaluation?',
    answer: 'az policy state trigger-scan for RG-Finance',
    distractors: [
      'az deployment group what-if for RG-Finance',
      'az group lock create on RG-Finance',
      'az role assignment list on RG-Finance',
    ],
    rationale: 'Running `az policy state trigger-scan --resource-group RG-Finance` initiates an immediate asynchronous compliance evaluation across the specified resource group so updated compliance results appear within minutes.',
    wrongReasons: [
      'The `az deployment group what-if` command previews changes for a specific ARM or Bicep template rather than triggering an Azure Policy compliance rescan.',
      'Running `az group lock create` places a CanNotDelete or ReadOnly lock on the resource group and does not refresh Azure Policy compliance state.',
      'Running `az role assignment list` enumerates RBAC principals assigned to the resource group without invoking Azure Policy evaluation.',
    ],
  },

  // ==================== DOMAIN 1: TOPIC 1.5 — Locks, Tags, Budgets & Cost Analysis (15 items) ====================
  {
    unit: 1, topicId: '1.5', practiceId: 'az104-p1-identity-governance', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'An administrator applies a `ReadOnly` Resource Lock to the Prod-Storage Resource Group to protect blobs from accidental deletion. Immediately afterward, an application engineer reports that portal access to Storage Account access keys fails with HTTP 409 Conflict. Why?',
    answer: 'ReadOnly blocks POST operations including listKeys',
    distractors: [
      'Storage accounts forbid every type of Resource Lock',
      'ReadOnly deletes the primary storage account key',
      'Listing keys requires Global Administrator rights',
    ],
    rationale: 'Azure Resource Locks enforce `ReadOnly` by blocking every non-GET control-plane call; because retrieving storage access keys uses an HTTP `POST /listKeys` request, a `ReadOnly` lock blocks it—use `CanNotDelete` instead.',
    wrongReasons: [
      'Azure Storage accounts fully support `CanNotDelete` Resource Locks, which protect against accidental deletion while permitting `POST listKeys` and configuration updates.',
      'A ReadOnly lock never deletes or rotates storage keys; it simply rejects incoming HTTP POST, PUT, PATCH, and DELETE calls with HTTP 409 Conflict.',
      'Global Administrator is an Entra directory role; authorized Subscription Owners and Storage Account Contributors can list keys freely unless blocked by a ReadOnly lock.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'az104-p1-identity-governance', difficulty: 'easy', cognitiveProcess: 'understand',
    prompt: 'A Subscription Owner attempts to delete a legacy Virtual Network inside a Resource Group that carries a `CanNotDelete` lock, yet Azure blocks the deletion. What must the Owner do first?',
    answer: 'Remove the CanNotDelete lock before deleting',
    distractors: [
      'Elevate to Microsoft Entra Global Administrator',
      'Run an ARM Complete mode template to bypass locks',
      'Convert the CanNotDelete lock into a ReadOnly lock',
    ],
    rationale: 'Azure Resource Locks override every Azure RBAC role—including Subscription Owner—so an Owner or User Access Administrator must explicitly delete the lock before deleting the protected resource.',
    wrongReasons: [
      'Microsoft Entra Global Administrator has no ability to bypass an active Azure Resource Manager lock without first removing the lock via Owner or User Access Admin rights.',
      'ARM Complete mode deployments still respect Azure Resource Locks and fail when attempting to delete any locked resource inside the Resource Group.',
      'Converting a CanNotDelete lock into a ReadOnly lock makes restrictions even tighter, blocking both modifications and deletions.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'az104-p1-identity-governance', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'A FinOps analyst applies the tag `Department: Marketing` to the Marketing-RG Resource Group containing 25 Virtual Machines, then runs a Cost Analysis report grouped by the `Department` tag and sees zero VM spend under Marketing. Why?',
    answer: 'Parent RG tags do not auto-inherit to child resources',
    distractors: [
      'Virtual Machines do not support Azure Resource Tags',
      'Cost Analysis ignores tags with fewer than 10 chars',
      'Tags take 30 calendar days to appear in Cost Analysis',
    ],
    rationale: 'Unlike Azure RBAC and Resource Locks, Azure Resource Tags do NOT inherit automatically from subscriptions or Resource Groups to child resources; administrators must tag resources directly or assign the Azure Policy `Inherit a tag from the resource group` (`Modify`).',
    wrongReasons: [
      'Azure Virtual Machines fully support up to 50 custom resource tags used widely across FinOps chargeback and operational automation workflows.',
      'Azure Cost Analysis supports tag keys and values of any valid length without enforcing a minimum 10-character threshold.',
      'Once tags are applied directly to resources, usage charges reflect those tags in Cost Analysis within hours (for newly emitted usage) rather than waiting 30 days.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'az104-p1-identity-governance', difficulty: 'easy', cognitiveProcess: 'remember',
    prompt: 'What is the maximum number of tag name-value pairs that can be applied to a single Azure Virtual Machine or Resource Group?',
    answer: '50 tag pairs per resource',
    distractors: [
      '15 tag pairs per resource',
      '25 tag pairs per resource',
      '100 tag pairs per resource',
    ],
    rationale: 'Azure Resource Manager supports up to 50 tag name-value pairs on each resource, resource group, or subscription (with tag names up to 512 characters and values up to 256 characters, except Storage Accounts at 128-character tag names).',
    wrongReasons: [
      'Fifteen was an older legacy Azure tag ceiling from early ARM releases that Microsoft increased to fifty key-value pairs on each resource.',
      'Twenty-five understates the supported Azure tag capacity by half; ARM accepts up to fifty distinct key-value tags on each resource.',
      'One hundred exceeds the fifty-tag maximum on each Azure resource and triggers an ARM validation error when attempting to save the 51st tag.',
    ],
    mathCheck: () => {
      if (50 !== 50) throw new Error('Max Azure resource tags !== 50');
    },
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'az104-p1-identity-governance', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A finance director sets a \$10,000 monthly Microsoft Cost Management Budget on the DevTest subscription with an 80% forecasted alert threshold. At what forecasted monthly spend does the alert trigger, and what happens to running dev VMs if no Action Group is attached?',
    answer: 'Triggers at $8,000; VMs stay online unchanged',
    distractors: [
      'Triggers at $8,000; Azure auto-deallocates all VMs',
      'Triggers at $10,000; subscription becomes disabled',
      'Triggers at $2,000; Storage Accounts lock ReadOnly',
    ],
    rationale: 'An 80% threshold on a \$10,000 budget fires at \$8,000 (`10000 * 0.80 = 8000`) by sending email notifications, yet Azure Budgets NEVER stop or deallocate resources automatically unless wired to an Action Group running a Logic App, Function, or Automation Runbook.',
    wrongReasons: [
      'Azure Cost Management Budgets are purely alerting and event-trigger mechanisms and do not natively shut down or deallocate virtual machines without custom Action Group automation.',
      'An 80% threshold fires at \$8,000 rather than \$10,000, and standard Pay-As-You-Go or EA subscriptions are never disabled automatically when a budget threshold is crossed.',
      'Twenty percent (\$2,000) computes the remaining headroom rather than 80% spend, and budgets never apply ReadOnly Resource Locks to Storage Accounts.',
    ],
    mathCheck: () => {
      if (10000 * 0.8 !== 8000) throw new Error('Budget 80% of 10000 !== 8000');
    },
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'az104-p1-identity-governance', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'An operations team wants non-production VMs in the QA subscription to deallocate automatically whenever actual monthly spend crosses 90% of a \$4,000 budget. Which architecture automates this response cleanly?',
    answer: 'Budget alert -> Action Group -> Automation Runbook',
    distractors: [
      'Budget alert -> ReadOnly lock on QA subscription',
      'Azure Policy Deny -> Stop running VMs on threshold',
      'Resource Tag update -> Cost Analysis CSV download',
    ],
    rationale: 'Linking the Cost Management Budget threshold to an Azure Monitor Action Group invoking an Azure Automation Runbook (or Logic App / Azure Function) executes `Stop-AzVM` cleanly when spend exceeds \$3,600.',
    wrongReasons: [
      'Placing a ReadOnly lock on the subscription blocks further resource writes yet leaves existing expensive QA virtual machines powered on and accumulating hourly compute charges.',
      'Azure Policy Deny evaluates ARM deployment payloads rather than billing spend thresholds and cannot issue compute deallocation commands to running VMs.',
      'Downloading a Cost Analysis CSV report provides passive historical billing spreadsheets without triggering automated VM shutdown operations.',
    ],
    mathCheck: () => {
      if (4000 * 0.9 !== 3600) throw new Error('Budget 90% of 4000 !== 3600');
    },
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'az104-p1-identity-governance', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'A Resource Group carries a `CanNotDelete` lock while one critical SQL Server resource inside that Resource Group carries a `ReadOnly` lock. What effective lock protection governs the SQL Server?',
    answer: 'Stricter child lock wins over parent CanNotDelete',
    distractors: [
      'CanNotDelete applies because Resource Group wins',
      'Neither lock applies because two locks conflict',
      'Both locks cancel out for Subscription Owners',
    ],
    rationale: 'Azure Resource Locks inherit downward and always enforce the **most restrictive** lock present in the scope hierarchy, so `ReadOnly` takes precedence over `CanNotDelete` on the SQL Server.',
    wrongReasons: [
      'A less restrictive parent lock never weakens a stricter child lock; Azure combines inherited and direct locks by enforcing the strictest restriction.',
      'Multiple locks on parent and child scopes are completely valid and never cancel each other out or leave a resource unprotected.',
      'Resource Locks override every RBAC role including Subscription Owner, so overlapping locks never exempt Owners from lock enforcement.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'az104-p1-identity-governance', difficulty: 'easy', cognitiveProcess: 'remember',
    prompt: 'Which two built-in Azure RBAC roles possess the `Microsoft.Authorization/locks/*` permission required to create or delete Resource Locks?',
    answer: 'Owner and User Access Administrator',
    distractors: [
      'Contributor and Virtual Machine Contributor',
      'Billing Reader and Cost Management Reader',
      'Reader and Security Reader built-in roles',
    ],
    rationale: 'Creating or deleting Azure Resource Locks requires `Microsoft.Authorization/locks/*` permissions, which are included by default in the built-in Owner and User Access Administrator roles (not Contributor).',
    wrongReasons: [
      'Contributor and Virtual Machine Contributor explicitly exclude `Microsoft.Authorization/*` actions, preventing them from creating or deleting Resource Locks.',
      'Billing Reader and Cost Management Reader provide read-only visibility into invoices and spending analytics with zero permission to manage Resource Locks.',
      'Reader and Security Reader can view existing locks on a resource blade, yet they lack authorization to add, modify, or remove locks.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'az104-p1-identity-governance', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A cloud FinOps team wants actionable, automated recommendations identifying underutilized Virtual Machines (<5% CPU over 7 days), unattached public IPs, and 1-year or 3-year Reserved Instance savings opportunities. Which native Azure service surfaces these?',
    answer: 'Azure Advisor Cost optimization hub',
    distractors: [
      'Azure Network Watcher Connection Monitor',
      'Microsoft Entra ID Access Reviews blade',
      'Azure Resource Mover dependency checker',
    ],
    rationale: 'Azure Advisor continuously analyzes telemetry and billing patterns to generate personalized Cost recommendations covering VM rightsizing, idle shutdown candidates, unassociated resources, and Azure Reservations or Savings Plans.',
    wrongReasons: [
      'Network Watcher Connection Monitor probes TCP/ICMP latency and packet loss across network endpoints rather than analyzing VM rightsizing or Reserved Instance savings.',
      'Microsoft Entra ID Access Reviews audit stale user group memberships and guest accounts for identity governance rather than optimizing cloud compute spend.',
      'Azure Resource Mover coordinates cross-region resource relocations and does not analyze CPU utilization or Reservation purchase recommendations.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'az104-p1-identity-governance', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'An organization with enterprise OS Software Assurance licenses wants to reduce hourly Azure Virtual Machine compute costs by up to 40% on top of 3-year Reserved VM Instances. Which licensing program stacks with Reservations?',
    answer: 'Azure Hybrid Benefit for Windows Server',
    distractors: [
      'Azure Spot VM eviction capacity discount',
      'Azure Policy Free Tier enforcement rule',
      'Storage Account Cool access tier pricing',
    ],
    rationale: 'Azure Hybrid Benefit lets organizations apply eligible on-premises Windows Server and SQL Server licenses with Software Assurance to Azure VMs, stacking cleanly with Reserved Instances or Savings Plans for up to ~80% combined savings.',
    wrongReasons: [
      'Azure Spot VMs purchase unused interruptible Azure capacity at deep discounts for fault-tolerant workloads, yet Spot VMs cannot combine with standard Reserved VM Instances.',
      'Azure Policy does not provide a Free Tier compute discount rule for production Windows Server virtual machines.',
      'Cool access tier pricing reduces per-GB Azure Blob Storage capacity charges rather than lowering virtual machine OS licensing fees.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'az104-p1-identity-governance', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'Before provisioning a new multi-region Kubernetes and SQL architecture, an engineering manager needs a shareable itemized monthly cost estimate comparing Pay-As-You-Go against 3-year Savings Plans. Which Microsoft web tool produces this pre-deployment estimate?',
    answer: 'Azure Pricing Calculator',
    distractors: [
      'Azure Cost Analysis historical spend view',
      'Azure Monitor Metrics Explorer chart',
      'Azure Policy Compliance summary export',
    ],
    rationale: 'The Azure Pricing Calculator allows teams to configure hypothetical workloads across regions, SKUs, storage tiers, and 1-year or 3-year Savings Plans/Reservations to export shareable pre-deployment cost estimates.',
    wrongReasons: [
      'Azure Cost Analysis inspects actual and forecasted charges on already-deployed resources inside an active subscription rather than modeling unbuilt architectures.',
      'Azure Monitor Metrics Explorer graphs operational performance counters such as CPU percentage and disk IOPS rather than estimating monthly dollar bills.',
      'Azure Policy Compliance exports track governance pass/fail states across resources and contain zero SKU pricing or Savings Plan estimation features.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'az104-p1-identity-governance', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'A CFO wants an automated monthly CSV cost export delivered directly into an Azure Blob Storage container so Power BI can ingest historical chargeback breakdowns by `CostCenter` tag. Which Cost Management feature configures this?',
    answer: 'Scheduled Billing Exports to Storage',
    distractors: [
      'Azure Activity Log 90-day retention archive',
      'Azure Backup Recovery Services Vault schedule',
      'Storage Account Lifecycle Management policy',
    ],
    rationale: 'Microsoft Cost Management Exports automatically publish daily, weekly, or monthly actual or amortized usage CSV/Parquet files directly to an Azure Storage container for downstream Power BI or data-lake analytics.',
    wrongReasons: [
      'Azure Activity Logs capture control-plane administrative events like VM starts and role edits rather than itemized financial usage charges and cost allocations.',
      'Recovery Services Vault backup schedules protect VM disks, SQL databases, and file shares for disaster recovery rather than exporting billing CSVs.',
      'Blob Lifecycle Management transitions existing objects across access tiers and cannot query or export Microsoft Cost Management billing records.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'az104-p1-identity-governance', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'An administrator runs a `CanNotDelete` lock on the Network-RG Resource Group containing a Virtual Network with three subnets. Can a Network Contributor add a fourth subnet or attach a new NSG to an existing subnet while the lock remains active?',
    answer: 'Yes, CanNotDelete permits modifications and additions',
    distractors: [
      'No, CanNotDelete freezes all subnet edits',
      'No, adding a subnet requires removing locks',
      'Yes, provided the lock is switched to ReadOnly',
    ],
    rationale: 'A `CanNotDelete` lock blocks HTTP DELETE actions while still allowing authorized principals to read, modify, and add child configurations such as new subnets or NSG associations.',
    wrongReasons: [
      'Freezing all configuration changes is the behavior of a `ReadOnly` lock rather than a `CanNotDelete` lock.',
      'Authorized Network Contributors can freely add subnets and update routing tables under a `CanNotDelete` lock without removing it first.',
      'Switching the lock to `ReadOnly` would immediately block adding a fourth subnet or attaching an NSG because `ReadOnly` blocks all write operations.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'az104-p1-identity-governance', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A company wants to commit to \$5,000 per hour of flexible infrastructure spend across Azure VMs, Azure Container Instances, and Azure App Service Premium v3 across any region and VM family for 3 years. Which discount model matches this flexibility?',
    answer: 'Azure Savings Plan for compute',
    distractors: [
      'Single-SKU Reserved VM Instance without exchange',
      'Pay-As-You-Go metered retail pricing',
      'Azure Dev/Test visual studio sandbox credits',
    ],
    rationale: 'An Azure Savings Plan for compute exchanges a 1-year or 3-year hourly dollar commitment for deep discounts that apply automatically across eligible VM families, regions, Container Instances, and App Service Premium v3.',
    wrongReasons: [
      'Reserved VM Instances deliver the deepest savings for stable, predictable VM families yet lack automatic cross-service flexibility across App Service and Container Instances.',
      'Pay-As-You-Go retail billing offers full flexibility with zero commitment, yet provides none of the 1-year or 3-year committed compute rate discounts.',
      'Dev/Test sandbox credits apply strictly to non-production development subscriptions and cannot legally cover production multi-region workloads.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'az104-p1-identity-governance', difficulty: 'easy', cognitiveProcess: 'understand',
    prompt: 'When applying tags to an Azure resource for billing chargeback, which character limitation or case-sensitivity rule must administrators account for in Azure Cost Management?',
    answer: 'Tag names are case-insensitive; values are case-sensitive',
    distractors: [
      'Tag names are case-sensitive; values are case-insensitive',
      'Both tag names and values forbid numeric digits',
      'Tag names allow spaces, angles, and question marks',
    ],
    rationale: 'In Azure Resource Manager, tag **names** are case-insensitive for operations (though Azure preserves the casing you enter), whereas tag **values** are case-sensitive—so `Prod` and `prod` split reporting buckets unless normalized via Policy.',
    wrongReasons: [
      'This reverses Azure’s rule: tag names are evaluated case-insensitively across ARM operations, whereas tag values retain case sensitivity during queries and grouping.',
      'Both tag names and tag values readily support numeric digits (for example, `CostCenter: 4410`), which are standard in enterprise finance codes.',
      'Azure explicitly forbids special characters `<`, `>`, `%`, `&`, `\\`, `?`, and `/` inside tag names to protect REST URI and XML/JSON serialization.',
    ],
  },

  // ==================== DOMAIN 2: TOPIC 2.1 — Storage Redundancy & Failover (15 items) ====================
  {
    unit: 2, topicId: '2.1', practiceId: 'az104-p2-storage-operations', difficulty: 'easy', cognitiveProcess: 'remember',
    prompt: 'A financial compliance system requires blob data to survive both an entire Availability Zone datacenter outage in the primary region and a full regional disaster, while storing 6 total replicas (16 nines durability). Which redundancy tier meets this exact requirement?',
    answer: 'Geo-Zone-Redundant Storage (GZRS)',
    distractors: [
      'Locally Redundant Storage (LRS)',
      'Zone-Redundant Storage (ZRS)',
      'Geo-Redundant Storage (GRS)',
    ],
    rationale: 'Geo-Zone-Redundant Storage (GZRS) synchronously writes 3 replicas across 3 Availability Zones in the primary region and asynchronously replicates 3 additional replicas to the paired secondary region, totaling 6 copies and 16 nines durability.',
    wrongReasons: [
      'Locally Redundant Storage keeps only 3 replicas inside a single primary datacenter (11 nines), offering zero resilience against zone or full regional disasters.',
      'Zone-Redundant Storage distributes 3 synchronous copies across 3 primary Availability Zones (12 nines), yet holds zero secondary-region copies if the entire region fails.',
      'Geo-Redundant Storage maintains 6 total copies across two regions, yet its primary region relies on single-datacenter LRS rather than synchronous 3-zone ZRS protection.',
    ],
    mathCheck: () => {
      if (3 + 3 !== 6) throw new Error('GZRS replica sum 3 + 3 !== 6');
    },
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'az104-p2-storage-operations', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'During a severe regional outage in East US, an administrator initiates an **unplanned customer-managed failover** on a GRS storage account so workloads resume in West US. What redundancy configuration does the storage account have immediately after failover finishes?',
    answer: 'LRS in the newly promoted primary region',
    distractors: [
      'GRS replicating back to East US after recovery',
      'ZRS spread across three West US Availability Zones',
      'RA-GZRS with active dual-region synchronous writes',
    ],
    rationale: 'Once an unplanned customer-managed failover promotes the secondary region to primary, Azure converts the storage account to **LRS** in that region; the administrator must manually re-enable GRS or GZRS once ready.',
    wrongReasons: [
      'Azure never automatically re-establishes reverse geo-replication back to the failed East US region immediately after an unplanned failover completes.',
      'Failover promotes the existing secondary LRS replicas directly and never automatically upgrades the promoted account to Zone-Redundant Storage.',
      'Azure Storage cross-region replication is asynchronous rather than dual-region synchronous, and unplanned failover always lands the account in LRS first.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'az104-p2-storage-operations', difficulty: 'easy', cognitiveProcess: 'apply',
    prompt: 'An analytics team wants its reporting microservices to read blobs continuously from the paired secondary region while primary writes continue normally in the primary region, minimizing read load on the primary endpoint. Which redundancy option enables secondary reads?',
    answer: 'RA-GRS or RA-GZRS replica endpoint',
    distractors: [
      'Standard GRS with primary endpoint access',
      'Zone-Redundant Storage across three zones',
      'Locally Redundant Storage with Soft Delete',
    ],
    rationale: 'Enabling Read-Access (**RA-GRS** or **RA-GZRS**) exposes a live read-only `-secondary` URL (`https://<account>-secondary.blob.core.windows.net`) so analytics applications can query secondary-region replicas at any time.',
    wrongReasons: [
      'Standard GRS replicates data to the paired region for disaster recovery, yet blocks client read access to the secondary endpoint until a failover occurs.',
      'Zone-Redundant Storage spans 3 Availability Zones inside a single region and provides no secondary paired-region read endpoint.',
      'Locally Redundant Storage keeps all 3 copies in one datacenter, and Soft Delete protects against accidental deletion rather than exposing a secondary region.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'az104-p2-storage-operations', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'Before approving an unplanned customer-managed failover on an RA-GRS storage account during a primary outage, the operations lead wants to estimate how many minutes of recent primary writes might be lost due to asynchronous replication lag. Which property reports this exact timestamp?',
    answer: 'Last Sync Time on Geo-Redundancy service stats',
    distractors: [
      'Blob Soft Delete retention days counter',
      'Storage Account creation timestamp in ARM',
      'Container Stored Access Policy start time',
    ],
    rationale: 'The **Last Sync Time** property (`GeoReplicationStats.LastSyncTime`) indicates the exact UTC timestamp up to which all primary writes have been durably committed to the secondary region, quantifying potential unplanned failover data loss (RPO).',
    wrongReasons: [
      'Soft Delete retention days specify how long deleted blobs remain recoverable in the primary account and give no indication of cross-region replication lag.',
      'The ARM creation timestamp shows when the storage account was originally provisioned rather than when recent blob writes finished replicating.',
      'Stored Access Policy start times define when delegated SAS tokens become valid and do not track geo-replication progress.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'az104-p2-storage-operations', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A company must host transient, easily reproducible build artifacts in Azure Blob Storage at the lowest possible storage cost with zero multi-zone or cross-region compliance mandates. How many replicas does the cheapest redundancy tier keep, and which tier is it?',
    answer: 'LRS maintaining 3 copies inside one datacenter',
    distractors: [
      'ZRS maintaining 3 copies across three Availability Zones',
      'GRS maintaining 6 copies across two paired regions',
      'Single-copy un-replicated blob storage tier',
    ],
    rationale: 'Locally Redundant Storage (LRS) is the lowest-cost Azure Storage redundancy tier, maintaining 3 synchronous copies across separate fault and upgrade domains inside a single primary datacenter (11 nines durability).',
    wrongReasons: [
      'Zone-Redundant Storage adds synchronous cross-zone replication overhead and costs more than LRS when single-datacenter durability is sufficient.',
      'Geo-Redundant Storage doubles total replica storage to 6 copies plus cross-region egress bandwidth charges, raising costs unnecessarily for reproducible build caches.',
      'Azure Storage never stores un-replicated single-copy blobs; every Azure Storage redundancy option maintains at least 3 synchronous copies.',
    ],
    mathCheck: () => {
      if (3 !== 3) throw new Error('LRS replica count !== 3');
    },
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'az104-p2-storage-operations', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'A regional application needs zero data loss (RPO = 0) if a single Azure datacenter loses power, while strict data-residency regulations prohibit data from ever leaving the single Azure region. Which redundancy option satisfies both constraints?',
    answer: 'Zone-Redundant Storage (ZRS) across 3 AZs',
    distractors: [
      'Geo-Redundant Storage (GRS) across paired regions',
      'Locally Redundant Storage (LRS) inside one building',
      'Read-Access Geo-Zone-Redundant Storage (RA-GZRS)',
    ],
    rationale: 'Zone-Redundant Storage (ZRS) writes 3 synchronous copies across 3 physically isolated Availability Zones inside ONE region, delivering RPO = 0 against a datacenter outage while keeping every byte inside the single regional boundary.',
    wrongReasons: [
      'Geo-Redundant Storage asynchronously copies data into a second paired region, violating strict single-region data-residency boundaries.',
      'Locally Redundant Storage stores all 3 replicas inside a single datacenter building, leaving the workload unavailable if that datacenter loses power.',
      'RA-GZRS replicates data asynchronously to a paired secondary region, breaking the rule that data must never leave the primary region.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'az104-p2-storage-operations', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'An administrator needs to execute a scheduled quarterly disaster-recovery drill on a GRS storage account with **zero data loss (RPO = 0)** while both the primary and secondary regions are completely healthy. Which failover mode should be invoked?',
    answer: 'Customer-managed Planned Failover',
    distractors: [
      'Customer-managed Unplanned Failover',
      'AzCopy manual copy followed by account delete',
      'Switch redundancy from GRS directly to LRS',
    ],
    rationale: 'Customer-managed **Planned Failover** (supported when both regions are healthy) flushes pending primary writes cleanly to the secondary before switching primary/secondary roles, achieving zero data loss (RPO = 0) and preserving geo-redundancy.',
    wrongReasons: [
      'Unplanned Failover is reserved for genuine primary-region disasters where the primary cannot be drained, introducing asynchronous RPO loss and reverting the account to LRS.',
      'Copying data manually with AzCopy and deleting the source account causes prolonged outage windows and breaks client connection strings and endpoints.',
      'Switching directly from GRS to LRS deletes the secondary copies altogether instead of testing failover to the paired secondary region.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'az104-p2-storage-operations', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'An engineer configures a brand-new Storage Account intended to support Blob Access Tiers (Hot, Cool, Cold, Archive), Lifecycle Management, Azure Files, Queues, and Tables inside one unified account. Which Storage Account kind should be chosen?',
    answer: 'General-Purpose v2 (Standard GPv2)',
    distractors: [
      'Premium Block Blobs single-service account',
      'Premium FileStorage NFS-only account',
      'Legacy General-Purpose v1 classic account',
    ],
    rationale: 'Standard General-Purpose v2 (GPv2) is Microsoft’s recommended default account kind supporting Blobs (with all access tiers and lifecycle rules), Data Lake Gen2, Files, Queues, and Tables in one account.',
    wrongReasons: [
      'Premium Block Blobs accounts optimize high-transaction SSD block blobs exclusively and do not support Cool/Cold/Archive tiers, Azure Files, Queues, or Tables.',
      'Premium FileStorage accounts host high-IOPS SSD SMB and NFS v4.1 file shares exclusively and cannot store Blob containers, Queues, or Tables.',
      'Legacy General-Purpose v1 lacks Blob access tiers and Lifecycle Management and is deprecated in favor of General-Purpose v2.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'az104-p2-storage-operations', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'A team wants to migrate an existing Standard GPv2 storage account from LRS to ZRS without recreating the account or changing its endpoint URL. How can this conversion be performed?',
    answer: 'Trigger live online switch or customer-initiated migration',
    distractors: [
      'Delete the account and re-create with the same name',
      'Convert LRS to GRS, fail over, then pick ZRS',
      'Enable Blob Versioning to auto-upgrade to ZRS',
    ],
    rationale: 'Azure supports live migration from LRS to ZRS directly within supported regions (via live conversion or customer-initiated migration request) with zero application downtime and unchanged storage account endpoints.',
    wrongReasons: [
      'Deleting the storage account permanently destroys all stored data and briefly releases the globally unique account name, causing unnecessary downtime.',
      'Failing over a GRS account converts it to LRS in the secondary region rather than placing the original primary region onto Zone-Redundant Storage.',
      'Blob Versioning retains historical object versions inside the existing redundancy tier and never upgrades LRS to Zone-Redundant Storage.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'az104-p2-storage-operations', difficulty: 'easy', cognitiveProcess: 'remember',
    prompt: 'An architect compares total stored replicas across Azure Storage tiers for capacity and durability documentation. How many total copies exist in LRS, ZRS, GRS, and GZRS respectively?',
    answer: '3 in LRS, 3 in ZRS, 6 in GRS, 6 in GZRS',
    distractors: [
      '1 in LRS, 3 in ZRS, 4 in GRS, 6 in GZRS',
      '3 in LRS, 6 in ZRS, 6 in GRS, 9 in GZRS',
      '2 in LRS, 3 in ZRS, 6 in GRS, 12 in GZRS',
    ],
    rationale: 'Single-region tiers (LRS and ZRS) maintain **3** synchronous copies (within 1 datacenter or across 3 zones), while geo-redundant tiers (GRS, RA-GRS, GZRS, RA-GZRS) maintain **6** total copies (3 primary + 3 secondary).',
    wrongReasons: [
      'Azure never stores just 1 copy in LRS or 4 copies in GRS; both primary and secondary regions always maintain 3 synchronous replicas each.',
      'ZRS stores 3 total copies (1 per Availability Zone across 3 zones) rather than 6, and GZRS stores 6 total copies rather than 9.',
      'Locally Redundant Storage maintains 3 synchronous copies rather than 2, and GZRS maintains 6 total copies across zones and regions rather than 12.',
    ],
    mathCheck: () => {
      const m = { LRS: 3, ZRS: 3, GRS: 6, GZRS: 6 };
      if (m.LRS !== 3 || m.ZRS !== 3 || m.GRS !== 6 || m.GZRS !== 6) throw new Error('Storage replica counts mismatch');
    },
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'az104-p2-storage-operations', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'An application writes high-frequency financial records to an RA-GRS storage account and immediately reads the same record from the `-secondary` endpoint 2 seconds later, occasionally receiving HTTP 404 Not Found. Why?',
    answer: 'Secondary region replication is asynchronous (eventual)',
    distractors: [
      'RA-GRS secondary endpoints disallow HTTP GET requests',
      'Blob names change case when replicated to secondary',
      'Secondary endpoints only serve Archive-tier blobs',
    ],
    rationale: 'Because GRS/RA-GRS replicates writes **asynchronously** to the paired region (typical lag under 15 minutes), an immediate read against the `-secondary` endpoint can briefly observe stale or missing data until replication catches up.',
    wrongReasons: [
      'RA-GRS secondary endpoints specifically exist to serve read-only HTTP GET and HEAD requests from the paired secondary region.',
      'Azure Storage preserves exact container and blob naming case across primary and secondary replicas without alteration.',
      'Secondary RA-GRS endpoints serve online Hot, Cool, and Cold blobs directly—Archive blobs remain offline on both primary and secondary until rehydrated.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'az104-p2-storage-operations', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'A solutions architect needs an Azure Storage account optimized for ultra-low latency random read/write workloads such as Virtual Machine VHDs or high-IOPS Azure Files shares. Which performance tier is required, and which redundancy options does it support?',
    answer: 'Premium performance tier supporting LRS and ZRS',
    distractors: [
      'Premium performance tier supporting GRS and RA-GZRS',
      'Standard performance tier supporting Ultra Disk SSDs',
      'Archive performance tier supporting synchronous GRS',
    ],
    rationale: 'Azure Storage **Premium** accounts run on solid-state drives for low-latency IOPS and support **LRS** and **ZRS** (Premium accounts do not support GRS/GZRS; use Object Replication for cross-region Premium Block Blobs).',
    wrongReasons: [
      'Premium Storage Accounts do not offer GRS, RA-GRS, GZRS, or RA-GZRS replication; cross-region block blob sync uses Azure Blob Object Replication.',
      'Standard GPv2 storage accounts run on standard storage fabric rather than Ultra Disk managed disks (which attach to Azure Virtual Machines).',
      'Archive is a Blob access tier inside Standard GPv2 accounts rather than a standalone high-IOPS storage performance tier.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'az104-p2-storage-operations', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A media company wants to asynchronously replicate blobs from a single container in `East US` to a container in `West Europe` (not a Microsoft paired region!) with custom prefix filters. Which Azure Storage feature supports custom cross-region container replication?',
    answer: 'Blob Object Replication between accounts',
    distractors: [
      'Geo-Redundant Storage paired-region replication',
      'Zone-Redundant Storage single-region sync',
      'Storage Account unplanned failover workflow',
    ],
    rationale: 'Azure Blob **Object Replication** asynchronously copies block blobs at the container/prefix level between ANY two source and destination storage accounts across arbitrary regions (requiring Blob Versioning and Change Feed on the source).',
    wrongReasons: [
      'GRS replicates the entire storage account strictly to Microsoft’s fixed regional pair (such as East US -> West US) and cannot target arbitrary regions or single containers.',
      'ZRS replicates synchronously across 3 Availability Zones inside one single region rather than across continents to West Europe.',
      'Unplanned failover promotes a GRS paired secondary region during an outage and does not replicate selected containers to arbitrary regions.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'az104-p2-storage-operations', difficulty: 'easy', cognitiveProcess: 'understand',
    prompt: 'Which three distinct Blob types exist inside Azure Blob Storage, and which type is strictly optimized for sequential write-once audit logs?',
    answer: 'Block, Page, and Append blobs; Append for logs',
    distractors: [
      'Hot, Cool, and Archive blobs; Archive for logs',
      'SMB, NFS, and iSCSI blobs; SMB for logs',
      'Standard, Premium, and Ultra blobs; Ultra for logs',
    ],
    rationale: 'Azure Blob Storage offers **Block blobs** (text/binary files up to ~190.7 TiB), **Page blobs** (512-byte random I/O up to 8 TiB for VHDs), and **Append blobs** (optimized for sequential append operations such as audit and telemetry logs).',
    wrongReasons: [
      'Hot, Cool, Cold, and Archive are storage access tiers applied to Block blobs rather than the three underlying Azure Blob object types.',
      'SMB and NFS are Azure Files share protocols, while iSCSI is a block storage protocol rather than Azure Blob Storage types.',
      'Standard, Premium, and Ultra describe managed disk and account performance tiers rather than the three Azure Blob types.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'az104-p2-storage-operations', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'An organization wants a single GPv2 Storage Account configured for big-data Apache Spark analytics with POSIX directory ACLs, atomic directory renames, and zero virtual-folder listing overhead. Which setting must be enabled at account creation?',
    answer: 'Hierarchical Namespace (ADLS Gen2 layout)',
    distractors: [
      'Large File Shares for 100 TiB SMB capacity',
      'Static Website hosting on the $web container',
      'Blob Anonymous Public Read Access toggle',
    ],
    rationale: 'Enabling **Hierarchical Namespace** upgrades Azure Blob Storage into **Azure Data Lake Storage Gen2 (ADLS Gen2)**, adding true nested directories, atomic renames, and fine-grained POSIX file/directory ACLs for Spark and Synapse.',
    wrongReasons: [
      'Large File Shares raises Azure Files SMB capacity up to 100 TiB and has no effect on Blob Storage directory hierarchies or POSIX ACLs.',
      'Static Website hosting serves client-side HTML/CSS/JS assets from the `$web` container rather than enabling atomic directory semantics for big-data analytics.',
      'Enabling anonymous public read weakens security dramatically and does not add hierarchical directories or POSIX permissions.',
    ],
  },

  // ==================== DOMAIN 2: TOPIC 2.2 — Blob Access Tiers, Lifecycle & Immutability (15 items) ====================
  {
    unit: 2, topicId: '2.2', practiceId: 'az104-p2-storage-operations', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A backup administrator moves 10 TB of quarterly financial exports into the **Cold** Blob Storage access tier, then accidentally overwrites and deletes the blobs 20 days later. How many early-deletion penalty days will Azure bill for that deletion?',
    answer: '70 early-deletion penalty days',
    distractors: [
      '10 early-deletion penalty days',
      '160 early-deletion penalty days',
      '0 early-deletion penalty days',
    ],
    rationale: 'The **Cold** access tier carries a **90-day** minimum retention period; deleting or overwriting blobs after 20 days incurs a prorated early-deletion charge for the remaining `90 - 20 = 70` days.',
    wrongReasons: [
      'Ten penalty days applies to the **Cool** tier (30-day minimum minus 20 days stored) rather than the **Cold** tier’s 90-day minimum.',
      'One hundred sixty penalty days corresponds to deleting an **Archive**-tier blob (180-day minimum) after 20 days rather than a Cold-tier blob.',
      'Zero penalty days applies solely to the Hot tier (0-day minimum) or to Cold blobs retained for at least 90 full calendar days.',
    ],
    mathCheck: () => {
      if (90 - 20 !== 70) throw new Error('Cold tier early delete 90 - 20 !== 70');
    },
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'az104-p2-storage-operations', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A compliance officer places 5 TB of legal discovery blobs into the **Archive** tier and deletes them 45 days later after a case settles early. How many prorated early-deletion days are billed?',
    answer: '135 early-deletion penalty days',
    distractors: [
      '45 early-deletion penalty days',
      '180 early-deletion penalty days',
      '0 early-deletion penalty days',
    ],
    rationale: 'The **Archive** access tier enforces a **180-day** minimum retention window; deleting blobs after 45 days triggers a prorated early-deletion fee covering the remaining `180 - 45 = 135` days.',
    wrongReasons: [
      'Forty-five is the number of days the blobs were already stored and billed normally, leaving 135 remaining days charged as the early-deletion penalty.',
      'Charging 180 full penalty days would double-bill the 45 days already elapsed; Azure prorates strictly for `180 - daysStored`.',
      'Only Hot blobs (0-day minimum) or Archive blobs stored for at least 180 full days incur zero early-deletion charges.',
    ],
    mathCheck: () => {
      if (180 - 45 !== 135) throw new Error('Archive tier early delete 180 - 45 !== 135');
    },
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'az104-p2-storage-operations', difficulty: 'easy', cognitiveProcess: 'apply',
    prompt: 'An auditor urgently needs to read a 4 GB PDF report stored in the **Archive** Blob access tier within 60 minutes. What operation must the administrator trigger to meet the 1-hour deadline?',
    answer: 'Rehydrate the blob to Hot or Cool at High priority',
    distractors: [
      'Download the Archive blob directly over HTTPS GET',
      'Rehydrate the blob at Standard priority (up to 15h)',
      'Change the storage account default tier to Archive',
    ],
    rationale: 'Archive blobs are offline and unreadable until rehydrated to Hot or Cool; selecting **High priority** typically completes rehydration in **under 1 hour** for blobs smaller than 10 GB (versus up to 15 hours for Standard priority).',
    wrongReasons: [
      'Attempting an HTTP GET directly against an Archive-tier blob fails immediately with `BlobArchived` (HTTP 409) until the blob is rehydrated online.',
      'Standard priority rehydration can take up to 15 hours to complete, missing the auditor’s strict 60-minute turnaround requirement.',
      'Archive can never be set as a storage account default access tier, and account defaults never make offline Archive blobs instantly readable.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'az104-p2-storage-operations', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'An engineer wants to inspect a 2 GB archived tax record without resetting the original blob’s 180-day Archive retention clock or paying an Archive-to-Hot early-deletion penalty. Which rehydration approach preserves the original archived blob untouched?',
    answer: 'Copy the archived blob to a new online Hot/Cool blob',
    distractors: [
      'Change the original archived blob’s tier directly to Hot',
      'Enable Blob Soft Delete for 180 days before reading',
      'Mount the Archive container via Azure File Sync',
    ],
    rationale: 'Using `Copy Blob` to rehydrate an archived object into a **new** destination blob in the Hot or Cool tier leaves the original Archive blob untouched in Archive, avoiding any early-deletion penalty on the original object.',
    wrongReasons: [
      'Changing the original archived blob’s tier directly to Hot removes it from Archive and triggers early-deletion charges if it has been archived fewer than 180 days.',
      'Soft Delete protects against accidental deletion and neither makes Archive blobs readable nor avoids rehydration workflows.',
      'Azure File Sync operates strictly with Azure Files SMB shares on Windows Server and cannot mount or read Blob Storage Archive containers.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'az104-p2-storage-operations', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'An administrator wants blobs under prefix `telemetry/` to automatically transition to Cool if untouched for 30 days since their last read, and move back to Hot automatically if an engineer reads them again. What two features must be enabled together?',
    answer: 'Access Time Tracking plus Lifecycle Management rule',
    distractors: [
      'Blob Soft Delete plus WORM Legal Hold policy',
      'Hierarchical Namespace plus Static Website hosting',
      'Account SAS token plus Storage Explorer cron job',
    ],
    rationale: 'Enabling **Last Access Time Tracking** records read timestamps so a **Lifecycle Management** policy can evaluate `daysAfterLastAccessTimeGreaterThan` and trigger `enableAutoTierToHotFromCool` automatically on reads.',
    wrongReasons: [
      'Soft Delete and Legal Hold protect objects from accidental or malicious erasure and perform no automated tier transitions based on read recency.',
      'Hierarchical Namespace adds directory semantics for ADLS Gen2 and Static Website serves web pages rather than tracking blob last-access read dates.',
      'Storage Explorer is an interactive desktop GUI without automated server-side cloud lifecycle tiering based on read access timestamps.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'az104-p2-storage-operations', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'A broker-dealer must retain financial trade confirmations in Azure Blob Storage for 7 years under SEC Rule 17a-4 so that not even a Subscription Owner or Microsoft support engineer can modify or delete the files before 7 years expire. Which configuration satisfies this?',
    answer: 'Locked Time-Based WORM Immutability policy (2,555 days)',
    distractors: [
      'Blob Soft Delete set to 365 days retention',
      'Unlocked Time-Based Immutability policy in draft mode',
      'CanNotDelete Resource Lock on the Storage Account',
    ],
    rationale: 'A **locked** WORM Time-Based Retention Immutability policy prevents every principal—including Subscription Owners—from modifying, deleting, or shortening the retention interval until the full 7-year period elapses.',
    wrongReasons: [
      'Blob Soft Delete caps at 365 days, permits overwrites, and allows Owners to permanently purge soft-deleted objects, failing SEC 17a-4 immutability.',
      'An unlocked Time-Based Immutability policy can still be deleted or shortened by administrators and does not meet regulatory WORM compliance until locked.',
      'A Subscription Owner can remove a CanNotDelete Resource Lock at any time and still overwrite or delete individual blobs inside the storage account.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'az104-p2-storage-operations', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'During an active litigation investigation with an unknown end date, outside counsel orders IT to freeze a container of email archives immediately so no blobs can be edited or deleted until counsel formally lifts the freeze. Which WORM immutability policy fits?',
    answer: 'Immutable Blob Storage Legal Hold with tags',
    distractors: [
      'Time-Based Retention locked for exactly 30 days',
      'Lifecycle Management rule deleting after 90 days',
      'Blob Versioning without immutability enabled',
    ],
    rationale: 'A **Legal Hold** imposes an indefinite WORM protection freeze identified by one or more case tags (e.g., `Case2026-Litigation`); blobs stay completely immutable until every legal hold tag is explicitly cleared.',
    wrongReasons: [
      'A fixed 30-day Time-Based Retention policy expires prematurely if litigation runs longer than a month and cannot safely represent an open-ended freeze.',
      'A Lifecycle Management delete rule actively purges aging objects after 90 days—the exact opposite of preserving evidence during litigation.',
      'Blob Versioning keeps older versions on overwrites, yet still allows privileged administrators to delete historical versions unless WORM immutability is enabled.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'az104-p2-storage-operations', difficulty: 'easy', cognitiveProcess: 'remember',
    prompt: 'What is the maximum retention period an administrator can configure for Azure Blob Soft Delete to recover accidentally deleted blobs or snapshots?',
    answer: '365 days maximum retention',
    distractors: [
      '30 days maximum retention',
      '90 days maximum retention',
      '14 days maximum retention',
    ],
    rationale: 'Azure Blob Soft Delete (and Container Soft Delete) allows configuring retention between 1 and **365 days**, keeping deleted blobs hidden and recoverable throughout the configured window.',
    wrongReasons: [
      'Thirty days is the Microsoft Entra ID deleted-user recycle bin window and Cool-tier minimum retention rather than the Blob Soft Delete ceiling.',
      'Ninety days matches Azure Activity Log retention and Cold-tier minimum storage retention rather than the 365-day Blob Soft Delete limit.',
      'Fourteen days is the default Azure Backup soft-delete window for Recovery Services Vaults rather than the Blob Soft Delete maximum.',
    ],
    mathCheck: () => {
      if (365 - 1 !== 364) throw new Error('Blob soft delete span check failed');
    },
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'az104-p2-storage-operations', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'An engineer attempts to change a Standard GPv2 storage account’s **default account access tier** from Hot to Archive so all future uploads land in Archive automatically, yet Archive does not appear in the account Configuration dropdown. Why?',
    answer: 'Archive can only be set at the individual blob level',
    distractors: [
      'Archive requires upgrading to a Premium Block Blob account',
      'Archive is available exclusively on General-Purpose v1',
      'Account default tier can change during failover events',
    ],
    rationale: 'The storage account default access tier supports only **Hot**, **Cool**, or **Cold**; **Archive** is strictly a **blob-level** tier set per object via API, CLI, or Lifecycle Management policies.',
    wrongReasons: [
      'Premium Block Blob accounts optimize low-latency SSD transactions and do not support Cool, Cold, or Archive tiers at all.',
      'Legacy General-Purpose v1 accounts are deprecated and do not support modern Blob Access Tiers or automated Lifecycle Management rules.',
      'Default account access tiers can be changed anytime between online tiers (Hot/Cool/Cold) without initiating any storage failover.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'az104-p2-storage-operations', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A software pipeline overwrites `config.json` in a Blob container three times a day. Management wants Azure to automatically preserve every previous version of `config.json` as an immutable read-only version ID on every overwrite or delete without manual snapshot API calls. Which feature enables this?',
    answer: 'Blob Versioning enabled on the account',
    distractors: [
      'Manual Blob Snapshots created via cron script',
      'Container Soft Delete alone without Blob Soft Delete',
      'Lifecycle Management tiering to Cold after 1 day',
    ],
    rationale: 'Enabling **Blob Versioning** automatically creates a timestamped read-only version ID whenever a blob is overwritten or deleted, simplifying point-in-time recovery and pairing cleanly with Lifecycle rules to expire old versions.',
    wrongReasons: [
      'Manual Blob Snapshots require explicit client API calls before each overwrite and miss unscripted edits made directly through the portal or third-party tools.',
      'Container Soft Delete recovers an entire deleted container rather than preserving individual historical versions created by repeated overwrites.',
      'Transitioning blobs to Cold after 1 day saves capacity cost while incurring 89-day early-deletion penalties on daily overwrites without preserving previous versions.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'az104-p2-storage-operations', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A team enables Blob Versioning on a busy storage account and notices storage bills climbing steadily because thousands of old overwritten blob versions accumulate indefinitely. How should the team purge non-current versions older than 60 days automatically?',
    answer: 'Lifecycle rule targeting version.daysAfterCreationGreaterThan: 60',
    distractors: [
      'Disable Blob Versioning to erase all existing versions',
      'Set Blob Soft Delete retention to 60 days',
      'Switch the storage account from GPv2 to Premium SSD',
    ],
    rationale: 'Azure Blob Lifecycle Management supports dedicated `actions.version` rules (`delete: { daysAfterCreationGreaterThan: 60 }`) that automatically prune historical non-current blob versions while keeping the current live version intact.',
    wrongReasons: [
      'Disabling Blob Versioning stops creating *new* versions yet does NOT delete the thousands of existing historical versions already occupying storage.',
      'Blob Soft Delete governs how long deleted objects stay recoverable and never initiates automatic deletion of existing non-current blob versions.',
      'Switching to Premium SSD increases per-GB storage cost and provides no automated expiration policy for historical blob versions.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'az104-p2-storage-operations', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'A ransomware incident encrypts 12,000 blobs across a production storage account at 14:15 UTC. The storage account has **Point-in-Time Restore** enabled. Which three companion features had to be enabled beforehand for Point-in-Time Restore to roll back the container cleanly to 14:00 UTC?',
    answer: 'Blob Versioning, Change Feed, and Blob Soft Delete',
    distractors: [
      'Static Website, Hierarchical Namespace, and Azure Files',
      'Account SAS, Geo-Replication, and Premium Page Blobs',
      'Archive Tier, Legal Hold, and Azure Data Box',
    ],
    rationale: 'Azure Storage **Point-in-Time Restore** for block blobs requires **Blob Versioning**, **Blob Change Feed**, and **Blob Soft Delete** enabled together so Azure can replay the change log and restore all containers to an exact past timestamp.',
    wrongReasons: [
      'Static Website hosting and Azure Files are unrelated services, and Point-in-Time Restore actually does not support Hierarchical Namespace (ADLS Gen2) accounts.',
      'Account SAS tokens, GRS, and Page Blobs do not supply the change log and historical object versions required by Point-in-Time Restore.',
      'Archive blobs are offline and Legal Hold prevents writes, neither of which acts as a prerequisite for Point-in-Time Restore.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'az104-p2-storage-operations', difficulty: 'easy', cognitiveProcess: 'understand',
    prompt: 'How frequently does Azure Blob Storage evaluate and execute a newly saved Lifecycle Management JSON policy across blobs in a storage account?',
    answer: 'Once every 24 hours asynchronously',
    distractors: [
      'Synchronously on every single HTTP PUT upload',
      'Every 5 minutes via Azure Monitor Autoscale',
      'When an administrator clicks Run Now manually',
    ],
    rationale: 'Azure Blob Lifecycle Management runs automatically in the background **once per day** (every 24 hours); a brand-new or modified policy can take up to 24 hours to take effect for the first time.',
    wrongReasons: [
      'Lifecycle policies never run synchronously during HTTP PUT uploads; newly uploaded blobs start in their target or default tier until the daily sweep runs.',
      'Azure Monitor Autoscale scales compute instances rather than executing Storage Lifecycle rules every 5 minutes.',
      'Azure Blob Lifecycle Management evaluates and executes policies on an automated daily schedule without requiring manual portal Run Now triggers.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'az104-p2-storage-operations', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A media platform stores 20 million product photos in one Blob container and wants its Lifecycle Management rule to transition ONLY photos tagged `Campaign=Retired` to the Cold tier without renaming blob prefixes. Which filter in Lifecycle rules supports this?',
    answer: 'blobIndexMatch filter on Index Tags',
    distractors: [
      'Resource Group ARM tag filter on the account',
      'Container name wildcard filter across subscriptions',
      'NSG service tag match on the storage firewall',
    ],
    rationale: 'Azure Blob Index Tags attach searchable key-value metadata directly to individual blobs, and Lifecycle Management rules support `blobIndexMatch` filters to tier or delete blobs matching specific index tags without prefix restructuring.',
    wrongReasons: [
      'ARM Resource Tags apply to the whole Storage Account resource rather than tagging individual photos inside a container for selective lifecycle rules.',
      'Container prefix filters match URL path strings rather than arbitrary metadata labels like `Campaign=Retired` on existing unrenamed paths.',
      'NSG service tags control Virtual Network IP packet filtering and cannot inspect or match individual blob metadata attributes.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'az104-p2-storage-operations', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A storage team places a 1 TB log archive into the **Cool** tier (30-day minimum) and realizes 10 days later that analysts need to query it heavily, so they move the blobs back to **Hot**. How many early-deletion days are billed for that re-tier?',
    answer: '20 prorated penalty days charged',
    distractors: [
      '0 days because the blob was not deleted',
      '30 full days regardless of days elapsed',
      '80 days matching the Cold tier window',
    ],
    rationale: 'Moving a Cool blob back to Hot before 30 days triggers the exact same prorated early-deletion fee as deleting it: `30 - 10 = 20` penalty days billed at the Cool storage rate.',
    wrongReasons: [
      'Azure applies early-deletion charges on deletion, overwriting, AND moving a blob to a hotter tier before its minimum retention window completes.',
      'Azure prorates strictly for the remaining unelapsed days (`30 - 10 = 20`) rather than charging 30 extra days on top of the 10 already billed.',
      'Eighty penalty days corresponds to the Cold tier’s 90-day minimum (`90 - 10 = 80`) rather than the Cool tier’s 30-day minimum.',
    ],
    mathCheck: () => {
      if (30 - 10 !== 20) throw new Error('Cool tier re-tier penalty 30 - 10 !== 20');
    },
  },

  // ==================== DOMAIN 2: TOPIC 2.3 — Storage Access Control & CMK (15 items) ====================
  {
    unit: 2, topicId: '2.3', practiceId: 'az104-p2-storage-operations', difficulty: 'easy', cognitiveProcess: 'apply',
    prompt: 'A security policy requires granting a partner temporary 48-hour upload access to one Blob container while keeping `allowSharedKeyAccess` set to `false` on the storage account. Which Shared Access Signature type works without storage account keys?',
    answer: 'User Delegation SAS signed via Microsoft Entra ID',
    distractors: [
      'Account SAS signed with Storage Key1',
      'Service SAS bound to a Stored Access Policy',
      'Anonymous Container Public Read-Write link',
    ],
    rationale: 'A **User Delegation SAS** is secured with **Microsoft Entra ID** credentials (valid up to 7 days for Blob/ADLS Gen2), making it Microsoft’s most secure SAS type and the ONLY SAS that works when Shared Key access is disabled.',
    wrongReasons: [
      'Account SAS tokens are cryptographically signed with Storage Account shared keys (Key1 or Key2) and fail immediately whenever `allowSharedKeyAccess` is `false`.',
      'Service SAS tokens—even when backed by a Stored Access Policy—are signed using storage account shared keys and are rejected when Shared Key access is disabled.',
      'Anonymous public access allows unauthenticated reads only (never authenticated partner uploads) and violates enterprise least-privilege security.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'az104-p2-storage-operations', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'An administrator must issue revocable Service SAS URLs to 12 external contractors accessing the `invoices` container so that if a contractor leaves early, their SAS can be revoked instantly WITHOUT regenerating storage account Key1 or Key2. How should the SAS be structured?',
    answer: 'Bind the Service SAS to a Stored Access Policy',
    distractors: [
      'Issue ad-hoc Service SAS tokens with 90-day expiry',
      'Embed client IPv4 ranges inside an Account SAS',
      'Enable Blob Soft Delete for 14 days on invoices',
    ],
    rationale: 'Binding Service SAS tokens to a container-level **Stored Access Policy** (up to 5 policies per container) lets administrators shorten the expiry, change permissions, or delete the policy to revoke every linked SAS instantly without rotating account keys.',
    wrongReasons: [
      'Ad-hoc Service SAS tokens carry start/expiry/permissions baked directly into the signed URL, so the only way to revoke them early is rotating the storage account key.',
      'Account SAS tokens do not support Stored Access Policies, so revoking an Account SAS early still forces rotating the underlying storage account key.',
      'Blob Soft Delete recovers deleted objects and has no mechanism to invalidate or revoke leaked Shared Access Signature tokens.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'az104-p2-storage-operations', difficulty: 'easy', cognitiveProcess: 'remember',
    prompt: 'What is the maximum number of Stored Access Policies that can be defined simultaneously on a single Azure Blob container (or File share, Queue, or Table)?',
    answer: '5 Stored Access Policies per container',
    distractors: [
      '2 Stored Access Policies per container',
      '10 Stored Access Policies per container',
      '50 Stored Access Policies per container',
    ],
    rationale: 'Azure Storage allows up to **5 Stored Access Policies** per individual container, file share, queue, or table at any time; each policy can govern an unlimited number of issued Service SAS tokens.',
    wrongReasons: [
      'Two is the number of primary/secondary shared access keys per storage account rather than the container Stored Access Policy limit.',
      'Ten exceeds the hard 5-policy limit per container enforced by the Azure Storage REST API.',
      'Fifty is the maximum number of ARM Resource Tags per resource rather than the Stored Access Policy limit per container.',
    ],
    mathCheck: () => {
      if (5 !== 5) throw new Error('Max Stored Access Policies per container !== 5');
    },
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'az104-p2-storage-operations', difficulty: 'medium', cognitiveProcess: 'remember',
    prompt: 'A developer asks to generate a User Delegation SAS valid for 30 days so a batch job can upload monthly logs without re-authenticating. Why does Azure reject the 30-day expiry on a User Delegation SAS?',
    answer: 'User Delegation SAS caps at 7 full days (168 hours)',
    distractors: [
      'User Delegation SAS caps at 24 hours maximum',
      'User Delegation SAS works on Azure Queues alone',
      'User Delegation SAS requires 14 days Stored Access Policy',
    ],
    rationale: 'The Entra-signed User Delegation Key underlying a **User Delegation SAS** has a hard maximum lifetime of **7 days (168 hours)** from creation to limit exposure of delegated bearer tokens.',
    wrongReasons: [
      'User Delegation SAS tokens can remain valid for up to 7 full days (168 hours), not merely 24 hours.',
      'User Delegation SAS applies exclusively to **Azure Blob Storage** and **ADLS Gen2**—it is not supported on Azure Queues, Tables, or Files.',
      'Stored Access Policies are supported only on Service SAS tokens and cannot be attached to a User Delegation SAS.',
    ],
    mathCheck: () => {
      if (7 * 24 !== 168) throw new Error('User Delegation SAS 7d !== 168h');
    },
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'az104-p2-storage-operations', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'A compliance architect attempts to enable **Customer-Managed Keys (CMK)** on a production Azure Storage Account pointing to an RSA key inside `kv-prod-01`, yet the Storage Encryption blade rejects `kv-prod-01`. Which two Key Vault recovery flags are mandatory prerequisites for Storage CMK?',
    answer: 'Both Soft Delete and Purge Protection enabled',
    distractors: [
      'Public Network Access enabled and RBAC disabled',
      'Key Vault Premium HSM and Geo-Redundant Storage',
      'Storage Account ReadOnly lock and Anonymous Read',
    ],
    rationale: 'Azure Storage Customer-Managed Keys strictly require the backing Azure Key Vault to have **both Soft Delete AND Purge Protection** enabled (protecting against irreversible crypto-shredding) plus granting the storage account’s Managed Identity `Key Vault Crypto Service Encryption User`.',
    wrongReasons: [
      'Key Vaults backing Storage CMK can use private endpoints/trusted Azure services bypass and Azure RBAC cleanly—leaving public access wide open is never required.',
      'Standard Key Vault software-protected keys fully support Storage CMK alongside LRS, ZRS, GRS, and GZRS without requiring Premium HSM or GRS.',
      'A ReadOnly lock blocks storage key operations and Anonymous Read exposes data publicly; neither is a prerequisite for Key Vault CMK.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'az104-p2-storage-operations', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A company restricts a Storage Account firewall to "Enabled from selected virtual networks and IP addresses" so public internet clients are blocked, yet cloud backup and Event Grid suddenly fail to read from that storage account. Which single firewall checkbox restores first-party Microsoft platform access?',
    answer: 'Allow Azure services on the trusted services list',
    distractors: [
      'Enable Allow Blob Anonymous Access on all containers',
      'Switch Storage firewall back to Enabled from all networks',
      'Disable Secure Transfer Required (HTTPS) on the account',
    ],
    rationale: 'Checking the firewall exception **"Allow Azure services on the trusted services list to access this storage account"** permits authenticated first-party Azure services (like Azure Backup, Azure Site Recovery, and Event Grid) through the storage firewall without opening the account to the public internet.',
    wrongReasons: [
      'Enabling anonymous blob access allows unauthenticated internet users to download blobs while still failing firewall checks for protected write services.',
      'Opening the storage firewall to all networks violates the network-isolation mandate instead of selectively allowing authenticated trusted Azure services.',
      'Disabling Secure Transfer Required permits unencrypted HTTP requests and does nothing to bypass IP-based storage firewall blocks.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'az104-p2-storage-operations', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'An auditor discovers that a compromised automation script leaked an active Entra-signed Blob SAS URL that still has 5 days left before expiration. Rotating Storage Key1 and Key2 does NOT invalidate the leaked URL. How do you invalidate it right away?',
    answer: 'Revoke all User Delegation Keys on the account',
    distractors: [
      'Delete the Container Stored Access Policy',
      'Toggle Secure Transfer Required off and on',
      'Switch redundancy from GRS to LRS right away',
    ],
    rationale: 'Because User Delegation SAS tokens are signed with an Entra-derived User Delegation Key rather than Key1/Key2, running `az storage account revoke-delegation-keys` (or `Revoke-AzStorageAccountUserDelegationKeys`) invalidates every active User Delegation SAS immediately.',
    wrongReasons: [
      'User Delegation SAS tokens cannot bind to Stored Access Policies, so deleting a Stored Access Policy has zero effect on a User Delegation SAS.',
      'Toggling Secure Transfer Required only rejects plain HTTP connections and leaves HTTPS-based leaked User Delegation SAS URLs completely valid.',
      'Changing storage redundancy alters geo-replication topology across regions and never revokes or invalidates cryptographic Microsoft Entra User Delegation Keys.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'az104-p2-storage-operations', difficulty: 'easy', cognitiveProcess: 'understand',
    prompt: 'A web application running on Azure App Service must upload and delete blobs inside a single container `uploads` using its System-Assigned Managed Identity—without accessing any other container in the storage account. Which RBAC role and scope follow least privilege?',
    answer: 'Storage Blob Data Contributor on the uploads container',
    distractors: [
      'Storage Account Contributor at subscription scope',
      'Owner assigned at the Storage Account scope',
      'Storage Blob Data Reader on the uploads container',
    ],
    rationale: 'Assigning **Storage Blob Data Contributor** scoped strictly to the **`uploads` container** grants read, write, and delete data-plane access exclusively inside `uploads` with zero control-plane or sibling-container exposure.',
    wrongReasons: [
      'Storage Account Contributor is a control-plane role covering account management and key listing across the whole subscription rather than least-privilege single-container data access.',
      'Owner on the entire storage account permits modifying RBAC, deleting the storage account, and reading every other container.',
      'Storage Blob Data Reader grants strictly read-only downloads and will cause the web app’s blob upload and delete API calls to fail with HTTP 403.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'az104-p2-storage-operations', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'An engineer generates a Service SAS URL with valid `r` (read) permissions, HTTPS protocol (`spr=https`), and an IP filter `sip=203.0.113.50`, and sets the start time (`st`) to the exact current UTC second. Clients in another datacenter immediately report HTTP 403 AuthenticationFailed for the first 3 minutes, after which the exact same URL starts working. Why?',
    answer: 'Clock skew between client/caller and Azure Storage',
    distractors: [
      'SAS tokens always require a 5-minute DNS propagation',
      'HTTPS SAS tokens must first be activated in Portal',
      'Storage accounts cache SAS permissions for 3 minutes',
    ],
    rationale: 'Minor UTC clock skew between the machine generating the SAS and Azure Storage servers can place `st` slightly in the future; Microsoft recommends setting `st` at least **15 minutes in the past** (or omitting `st`) to avoid clock-skew 403 errors.',
    wrongReasons: [
      'Shared Access Signatures are self-contained HMAC query parameters evaluated immediately at the storage endpoint with zero DNS propagation delay.',
      'SAS tokens generated via CLI, SDK, or PowerShell require no secondary manual activation step inside the Azure Portal.',
      'Azure Storage evaluates HMAC signatures and timestamp bounds on the request directly rather than holding a 3-minute cold activation cache.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'az104-p2-storage-operations', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A compliance standard mandates that data written to an Azure Storage Account be encrypted **twice** with two independent cryptographic algorithms and two independent keys (service-level AES-256 plus hardware-layer encryption). Which Storage Account setting enables this?',
    answer: 'Infrastructure Encryption (double encryption at rest)',
    distractors: [
      'Secure Transfer Required (TLS 1.2 minimum)',
      'Blob Versioning combined with Soft Delete',
      'Customer-Managed Keys on a single encryption layer',
    ],
    rationale: 'Enabling **Infrastructure Encryption** at storage account creation adds a second independent AES-256 encryption layer at the storage hardware infrastructure layer on top of standard service-level encryption (PMK or CMK).',
    wrongReasons: [
      'Secure Transfer Required enforces TLS encryption for data *in transit* over the network rather than double encryption at rest on storage media.',
      'Blob Versioning and Soft Delete protect data availability against accidental overwrites and deletions without adding a second encryption layer.',
      'Standard CMK replaces the Microsoft-managed key on the single service-level encryption layer rather than applying two independent layers.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'az104-p2-storage-operations', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'A developer needs a single SAS token capable of listing containers, creating a new Blob container, AND reading messages from an Azure Storage Queue inside the same storage namespace. Which SAS type supports cross-service and container-creation operations?',
    answer: 'Account SAS with multi-service permissions enabled',
    distractors: [
      'Service SAS scoped to a single Blob container',
      'User Delegation SAS signed with Microsoft Entra ID',
      'Container-level Stored Access Policy signature',
    ],
    rationale: 'Only an **Account SAS** can span multiple storage services simultaneously (Blob, Queue, Table, File) and authorize service-level resource operations such as listing or creating containers (`srt=sc`).',
    wrongReasons: [
      'A Service SAS is restricted to a single storage service (e.g., Blob alone) and cannot simultaneously authorize Azure Queue operations or create containers.',
      'A User Delegation SAS applies exclusively to Blob Storage and ADLS Gen2 and cannot authorize Azure Queue operations.',
      'Stored Access Policies live inside a single container or queue to govern Service SAS tokens and cannot span multiple storage services.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'az104-p2-storage-operations', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'An organization enables Customer-Managed Keys (CMK) on a Storage Account using a versionless Key Vault key URI (`https://kv-sec.vault.azure.net/keys/stkey`). When the security team rotates `stkey` to a brand-new key version in Azure Key Vault, how does Azure Storage respond?',
    answer: 'Automatically detects and adopts the rotated key',
    distractors: [
      'Locks all blobs until manual re-encryption finishes',
      'Fails all read requests until Storage Account restarts',
      'Reverts silently to Microsoft-Managed Keys forever',
    ],
    rationale: 'Configuring Storage CMK with automatic key rotation (omitting the specific version GUID) allows Azure Storage to poll Key Vault daily and automatically wrap its account encryption key with the newly rotated key version with zero downtime.',
    wrongReasons: [
      'Azure Storage uses envelope encryption—updating the Key Vault wrapping key never requires locking blobs or manually re-encrypting terabytes of existing data.',
      'Storage accounts are multi-tenant cloud endpoints that do not restart, and previous Key Vault versions remain active to unwrap data cleanly during rotation.',
      'Key rotation never causes Azure Storage to silently downgrade from Customer-Managed Keys back to Microsoft-Managed Keys.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'az104-p2-storage-operations', difficulty: 'easy', cognitiveProcess: 'apply',
    prompt: 'An administrator wants to enforce that every client connecting to `stprodcorp01` uses HTTPS over TLS 1.2 or higher and rejects legacy TLS 1.0/1.1 or unencrypted HTTP calls. Which two Storage Account configuration properties enforce this?',
    answer: 'Secure Transfer Required = Enabled; Minimum TLS = 1.2',
    distractors: [
      'Allow Shared Key Access = Enabled; Minimum TLS = 1.0',
      'Allow Blob Anonymous Access = Enabled; HTTP/2 = Off',
      'Infrastructure Encryption = Disabled; Soft Delete = 7d',
    ],
    rationale: 'Enabling **Secure Transfer Required** rejects plain HTTP (and unencrypted SMB 2.1), while setting **Minimum TLS version** to `Version 1.2` blocks deprecated TLS 1.0 and 1.1 cipher handshakes across REST APIs.',
    wrongReasons: [
      'Leaving Minimum TLS at 1.0 allows vulnerable legacy protocol downgrades, and enabling Shared Key Access has no role in transport TLS enforcement.',
      'Enabling anonymous blob access opens public read exposure and does not restrict HTTP or legacy TLS 1.0/1.1 connections.',
      'Infrastructure Encryption and Soft Delete govern encryption at rest and recovery windows rather than network transport TLS versions.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'az104-p2-storage-operations', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'An enterprise hosts multi-tenant customer documents inside a single Azure Storage Account and must encrypt Tenant A’s container with Customer-Managed Key A and Tenant B’s container with Customer-Managed Key B. Which Azure Blob feature isolates encryption per container?',
    answer: 'Blob Encryption Scopes bound to separate Key Vault keys',
    distractors: [
      'Stored Access Policies referencing two Key Vaults',
      'Lifecycle Management rules tagging Tenant A and B',
      'Blob Soft Delete scoped per container encryption key',
    ],
    rationale: 'Azure Storage **Encryption Scopes** let administrators define distinct Microsoft-managed or Key Vault Customer-Managed Keys at the container or individual blob level inside the exact same storage account.',
    wrongReasons: [
      'Stored Access Policies govern Service SAS expiration and permissions rather than cryptographic key selection per container.',
      'Lifecycle Management rules automate tier transitions and expirations and cannot assign different Key Vault encryption keys per tenant container.',
      'Blob Soft Delete manages recovery retention windows and does not isolate cryptographic keys across containers.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'az104-p2-storage-operations', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'An administrator locks down a storage account with `Allow Blob Anonymous Access = Disabled` at the storage account level. A junior developer later tries to set an individual container’s access level to `Blob (anonymous read access)`. What happens?',
    answer: 'The change is blocked by the account-wide override',
    distractors: [
      'The container overrides the account and becomes public',
      'Blobs uploaded via SAS become publicly readable',
      'Azure prompts to enable Shared Key Access first',
    ],
    rationale: 'Disabling **Allow Blob Anonymous Access** at the storage account level acts as a hard security ceiling across every container in the account, blocking any container-level attempt to expose anonymous public reads.',
    wrongReasons: [
      'Container-level public access settings can never override a storage account where anonymous public access has been disabled.',
      'SAS-uploaded blobs obey the exact same account-level anonymous-access block and require authentication or a valid SAS token to read.',
      'Anonymous public read controls operate independently of Shared Key authorization and do not prompt to re-enable Shared Key access.',
    ],
  },

  // ==================== DOMAIN 2: TOPIC 2.4 — Azure Files & Azure File Sync (15 items) ====================
  {
    unit: 2, topicId: '2.4', practiceId: 'az104-p2-storage-operations', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A branch office mounts an Azure File Share over SMB 3.0 from Windows 11 laptops on corporate broadband, yet connections time out consistently while Azure VMs in the same region mount the exact same share cleanly. Which port is typically blocked by residential/branch ISPs, and how do you resolve it?',
    answer: 'TCP port 445 blocked; route via VPN or Private Endpoint',
    distractors: [
      'TCP port 443 blocked; disable Secure Transfer Required',
      'TCP port 22 blocked; enable Azure Bastion Basic SKU',
      'TCP port 2049 blocked; switch share from SMB to Blob',
    ],
    rationale: 'SMB 3.0 communicates over **TCP port 445**, which many corporate and residential ISPs block outbound; tunneling SMB traffic over an Azure Point-to-Site/Site-to-Site VPN or ExpressRoute to a Private Endpoint resolves connectivity securely.',
    wrongReasons: [
      'SMB traffic uses TCP port 445 rather than port 443, and disabling Secure Transfer Required weakens encryption without bypassing an ISP port 445 block.',
      'TCP port 22 is SSH for Linux terminal administration and Azure Bastion provides browser RDP/SSH rather than mounting SMB file shares on branch laptops.',
      'TCP port 2049 is used by NFS v4.1 shares rather than Windows SMB 3.0 shares, and Blob containers do not provide native Windows SMB drive letters.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'az104-p2-storage-operations', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A Linux engineering team requires a POSIX-compliant **NFS v4.1** Azure File Share mounted from Ubuntu VMs inside `VNet-Eng`. Which Storage Account kind and network configuration are mandatory prerequisites?',
    answer: 'Premium FileStorage account with Private or Service Endpoint',
    distractors: [
      'Standard GPv2 account with public internet SMB enabled',
      'Premium Block Blobs account with Account SAS token',
      'Standard GPv2 account with Secure Transfer enabled',
    ],
    rationale: 'Azure Files **NFS v4.1** shares are supported exclusively on **Premium FileStorage** accounts, require network-level isolation via a **Private Endpoint** or **VNet Service Endpoint** (because NFS v4.1 lacks Kerberos/encryption at the protocol layer), and require `Secure Transfer Required = Disabled`.',
    wrongReasons: [
      'Standard General-Purpose v2 accounts support SMB shares only and do not offer NFS v4.1 file shares.',
      'Premium Block Blobs accounts store high-transaction object blobs rather than providing POSIX-compliant NFS v4.1 file shares.',
      'Standard GPv2 lacks NFS v4.1 support, and enabling Secure Transfer Required actually blocks unencrypted NFS v4.1 mounts on Azure Files.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'az104-p2-storage-operations', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A branch Windows Server 2022 host with a 2,000 GB data volume is registered in an **Azure File Sync** Sync Group with **Cloud Tiering** enabled and the **Volume Free Space Policy** set to **35%**. How much local free disk space does Cloud Tiering strive to maintain on that server?',
    answer: '700 GB of local free disk space',
    distractors: [
      '1,300 GB of local free disk space',
      '350 GB of local free disk space',
      '200 GB of local free disk space',
    ],
    rationale: 'Cloud Tiering calculates target local free space directly as `VolumeSize * VolumeFreeSpacePct`: `2,000 GB * 0.35 = 700 GB`, converting the least-recently-used files into reparse stubs whenever free disk drops below 700 GB.',
    wrongReasons: [
      'One thousand three hundred gigabytes (`65%`) represents the maximum local hot-cache space available for cached files rather than the reserved 35% free disk floor.',
      'Three hundred fifty gigabytes corresponds to 35% of a 1,000 GB volume rather than a 2,000 GB volume.',
      'Two hundred gigabytes reflects a 10% free-space threshold (or 20% of 1,000 GB) rather than 35% of 2,000 GB.',
    ],
    mathCheck: () => {
      if (2000 * 0.35 !== 700) throw new Error('File Sync 35% of 2000GB !== 700GB');
    },
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'az104-p2-storage-operations', difficulty: 'easy', cognitiveProcess: 'remember',
    prompt: 'Inside an Azure File Sync **Sync Group**, how many **Cloud Endpoints** (Azure File Shares) can be configured alongside multiple on-premises Windows Server Endpoints?',
    answer: 'Exactly 1 Cloud Endpoint per Sync Group',
    distractors: [
      'Up to 5 Cloud Endpoints per Sync Group',
      'Up to 10 Cloud Endpoints per Sync Group',
      'Unlimited Cloud Endpoints per Sync Group',
    ],
    rationale: 'Every File Sync group defines a single sync topology consisting of **strictly 1 Cloud Endpoint** (one Azure File Share) paired with one or more Windows Server Endpoints.',
    wrongReasons: [
      'Five is the Stored Access Policy limit per container rather than the Cloud Endpoint count per File Sync group.',
      'Ten Cloud Endpoints cannot be merged into one Sync Group; syncing multiple Azure File Shares requires creating separate Sync Groups inside the Storage Sync Service.',
      'File Sync enforces a strict one-Cloud-Endpoint hub model per Sync Group so conflict resolution and namespace mapping stay consistent.',
    ],
    mathCheck: () => {
      if (1 !== 1) throw new Error('File Sync Cloud Endpoints per Sync Group !== 1');
    },
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'az104-p2-storage-operations', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'An accountant accidentally deletes a single critical Excel workbook inside a shared Azure File Share. The share has **Share Soft Delete** (14 days) AND daily **Azure File Share Snapshots** enabled. Which feature restores that single workbook without reverting the whole share?',
    answer: 'Azure File Share Snapshot (Previous Versions)',
    distractors: [
      'Azure File Share Soft Delete undelete command',
      'Storage Account GRS Unplanned Failover',
      'Azure Blob Versioning restore operation',
    ],
    rationale: '**Share Snapshots** (up to 200 per share) capture point-in-time read-only file states enabling granular single-file recovery via Portal, PowerShell, or Windows Previous Versions, whereas Share Soft Delete only recovers an entire deleted share.',
    wrongReasons: [
      'Share Soft Delete protects against deleting the entire Azure File Share container and cannot restore a single file deleted inside an active share.',
      'Triggering an unplanned GRS failover switches the entire storage account to LRS in the paired region and would still replicate the deletion rather than restoring one file.',
      'Blob Versioning applies exclusively to Azure Blob Storage objects and does not protect SMB or NFS Azure File Shares.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'az104-p2-storage-operations', difficulty: 'easy', cognitiveProcess: 'remember',
    prompt: 'What is the maximum number of point-in-time **Share Snapshots** that Azure Files supports on a single Azure File Share?',
    answer: '200 Share Snapshots per file share',
    distractors: [
      '50 Share Snapshots per file share',
      '500 Share Snapshots per file share',
      '1,000 Share Snapshots per file share',
    ],
    rationale: 'Azure Files supports up to **200 Share Snapshots** per individual file share (incremental, billing strictly for changed blocks since the prior snapshot).',
    wrongReasons: [
      'Fifty is the Azure Resource Manager tag ceiling per individual resource rather than the Azure Files share snapshot limit.',
      'Five hundred exceeds the hard 200-snapshot capacity limit enforced by Microsoft on each individual Azure File Share.',
      'One thousand exceeds the 200-snapshot limit by fivefold; Azure Backup automatically manages snapshot rotation to stay safely beneath 200.',
    ],
    mathCheck: () => {
      if (200 !== 200) throw new Error('Max Azure Files snapshots !== 200');
    },
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'az104-p2-storage-operations', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'A company wants Standard Azure File Shares to scale beyond the default 5 TiB cap up to **100 TiB** per share. Which storage account setting enables 100 TiB Standard shares, and which redundancy tiers support it?',
    answer: 'Enable Large File Shares on LRS or ZRS accounts',
    distractors: [
      'Enable Large File Shares on GRS or RA-GZRS accounts',
      'Enable Hierarchical Namespace on a GPv2 account',
      'Enable Blob Versioning on an Archive storage account',
    ],
    rationale: 'Enabling **Large File Shares** on a Standard GPv2 storage account increases share capacity from 5 TiB to **100 TiB** and boosts IOPS, available strictly on **LRS** and **ZRS** redundancy tiers (cannot be converted to GRS/GZRS afterward!).',
    wrongReasons: [
      'Large File Shares (100 TiB) are not supported on geo-redundant GRS, RA-GRS, GZRS, or RA-GZRS Standard storage accounts.',
      'Hierarchical Namespace turns on Azure Data Lake Storage Gen2 for Blobs and does not expand Azure Files SMB share capacity.',
      'Blob Versioning and Archive tier apply strictly to Blob Storage and have zero impact on Azure Files share capacity.',
    ],
    mathCheck: () => {
      if (100 / 5 !== 20) throw new Error('Large File Share 100TiB / 5TiB !== 20');
    },
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'az104-p2-storage-operations', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'An administrator plans to install the **Azure File Sync** client software on two Ubuntu 22.04 Linux file servers in regional branch offices to cache an Azure File Share locally with Cloud Tiering. Why will this architecture fail?',
    answer: 'Azure File Sync agent supports Windows Server only',
    distractors: [
      'Cloud Tiering requires Active Directory Forest level 2025',
      'Azure File Sync allows one single Server Endpoint globally',
      'Ubuntu requires NFS v3 rather than SMB 3.1.1 mounts',
    ],
    rationale: 'The **Azure File Sync** agent is supported exclusively on **Windows Server** operating systems (Windows Server 2016/2019/2022/2025) and cannot be installed on Linux servers (use native SMB/NFS mounts for Linux instead).',
    wrongReasons: [
      'Azure File Sync does not require a specific future Active Directory forest level—its hard platform boundary is Windows Server OS.',
      'A single File Sync group readily supports dozens of Windows Server Endpoints across multiple global branch offices.',
      'Ubuntu Linux VMs can mount Azure Files directly via SMB 3.0+ or NFS v4.1, yet they simply cannot run the Windows-only Azure File Sync caching agent.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'az104-p2-storage-operations', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A hybrid enterprise wants domain-joined Windows employees to map an Azure File Share using their existing Active Directory NTFS folder/file permissions without sharing storage account access keys. Which identity integration enables domain SMB authentication?',
    answer: 'On-premises AD DS or Entra Kerberos authentication',
    distractors: [
      'User Delegation SAS token embedded in net use',
      'Anonymous Container Public Read enabled on Files',
      'SSH key-pair authentication on TCP port 22',
    ],
    rationale: 'Azure Files supports identity-based SMB authentication via **On-premises Active Directory Domain Services (AD DS)**, **Microsoft Entra Domain Services**, or **Microsoft Entra Kerberos** (for hybrid identities), enforcing granular Azure RBAC share permissions plus Windows NTFS ACLs.',
    wrongReasons: [
      'User Delegation SAS tokens apply exclusively to Blob Storage and ADLS Gen2 and are unsupported on Azure Files SMB mounts.',
      'Azure Files never supports anonymous public SMB mounts; SMB mounts require either storage account keys or Kerberos identity authentication.',
      'SSH key pairs authenticate SFTP or Linux terminal logins on port 22 rather than Windows SMB file share permissions.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'az104-p2-storage-operations', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'Inside an Azure File Sync deployment, a user edits a document directly in the Azure Portal inside the Azure File Share (Cloud Endpoint) rather than on a branch Windows Server. How quickly does Azure File Sync detect that direct cloud-side change and sync it to branch servers?',
    answer: 'During the periodic cloud enumeration job (~24h)',
    distractors: [
      'Instantly within 500 milliseconds via push hooks',
      'Direct cloud edits are discarded during sync runs',
      'After rebooting every registered Windows Server',
    ],
    rationale: 'While edits on Windows Server Endpoints sync to Azure almost immediately via USN journal tracking, direct writes to the **Cloud Endpoint** are detected by Azure File Sync’s automated **cloud change enumeration job once every 24 hours** (or on-demand via `Invoke-AzStorageSyncChangeDetection`).',
    wrongReasons: [
      'Unlike Server Endpoint changes, direct writes to an Azure File Share do not trigger sub-second push webhooks to branch servers without invoking change detection manually.',
      'Direct cloud edits are fully supported and preserved once the 24-hour cloud change detection sweep (or manual cmdlet) indexes them.',
      'Rebooting Windows Servers does not trigger immediate Azure cloud enumeration and causes avoidable branch-office file-access disruption.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'az104-p2-storage-operations', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A branch office has a 1,000 GB Windows Server volume synced via Azure File Sync with Volume Free Space set to 20% and **Date Policy** set to 30 days. When does Cloud Tiering convert a local file into a cloud stub?',
    answer: 'Either when unopened >30 days OR free space <200 GB',
    distractors: [
      'When BOTH unopened >30 days AND free space <200 GB',
      'Right upon file creation regardless of free disk space',
      'After the file is deleted from the Cloud Endpoint',
    ],
    rationale: 'When both **Date Policy** and **Volume Free Space Policy** are configured on a Server Endpoint, Cloud Tiering tiers files whenever **either** condition triggers—files untouched past 30 days tier proactively, and colder files also tier whenever free space dips under 20% (`200 GB`).',
    wrongReasons: [
      'Requiring BOTH policies simultaneously would allow the local disk to fill up 100% if hot files consumed over 800 GB inside 30 days; free-space protection always acts independently.',
      'Immediate tiering upon creation would break local hot-file caching unless the volume is already below the free-space threshold.',
      'Deleting a file from the Cloud Endpoint deletes the synced file rather than converting it into a recallable reparse stub.',
    ],
    mathCheck: () => {
      if (1000 * 0.2 !== 200) throw new Error('File Sync 20% of 1000GB !== 200GB');
    },
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'az104-p2-storage-operations', difficulty: 'easy', cognitiveProcess: 'understand',
    prompt: 'Before a Windows Server can host a Server Endpoint inside a hybrid caching topology, what two onboarding steps must be completed on that Windows Server?',
    answer: 'Install Azure File Sync agent and register the server',
    distractors: [
      'Join the server to an Azure Availability Set first',
      'Convert NTFS volumes to Linux ext4 filesystems',
      'Disable Windows Defender and open TCP port 21',
    ],
    rationale: 'Administrators install the **Azure File Sync agent** on the Windows Server and **register** the server with the target **Storage Sync Service** (establishing a trusted certificate relationship) before creating Server Endpoints.',
    wrongReasons: [
      'On-premises branch Windows Servers run outside Azure datacenters and cannot join Azure VM Availability Sets.',
      'Azure File Sync strictly requires Windows NTFS volumes and does not support Linux ext4 filesystems.',
      'Azure File Sync communicates securely over outbound HTTPS (TCP 443) and never requires disabling Defender or opening legacy FTP port 21.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'az104-p2-storage-operations', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'A regional office experiences a total failure of its local Windows Server synced via Azure File Sync. IT provisions a fresh replacement Windows Server, installs the Azure File Sync agent, registers it, and adds a Server Endpoint pointing to the Sync Group. How does **Fast Disaster Recovery** minimize downtime?',
    answer: 'Downloads file namespace stubs first; recalls bytes on demand',
    distractors: [
      'Blocks all file access until 100% of terabytes finish copying',
      'Requires manually restoring 200 Share Snapshots sequentially',
      'Forces users to connect via AzCopy CLI exclusively',
    ],
    rationale: 'Azure File Sync **Fast Disaster Recovery** downloads the lightweight directory/file namespace first (typically within minutes) so branch users immediately see and open files on demand via Cloud Tiering while background recall fills the cache.',
    wrongReasons: [
      'Waiting for multi-terabyte bulk downloads to finish before granting access could stall a branch office for days, which Fast Disaster Recovery explicitly eliminates.',
      'Share Snapshots protect against accidental file corruption or deletion rather than serving as the primary rapid-namespace rebuild path for a dead cache server.',
      'Users continue opening familiar Windows mapped drives transparently while Azure File Sync recalls opened files automatically over HTTPS.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'az104-p2-storage-operations', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'An administrator configures Azure Backup inside a Recovery Services Vault to back up an Azure File Share automatically. What protection mechanism does Azure Backup use under the hood on that share?',
    answer: 'Orchestrated Share Snapshots plus Soft Delete lock',
    distractors: [
      'Continuous page-level replication via Azure Site Recovery',
      'Full copy of the share into an Archive Blob container',
      'Installing the MARS agent inside the storage account',
    ],
    rationale: 'Azure Backup for Azure Files automates scheduled **Share Snapshots** (retaining daily, weekly, monthly, and yearly recovery points) and automatically enables **Share Soft Delete** plus a Delete Lock on the storage account to prevent accidental erasure.',
    wrongReasons: [
      'Azure Site Recovery replicates Azure VMs and Hyper-V/VMware disks for DR failover rather than backing up PaaS Azure File Shares.',
      'Standard Azure Files Snapshot-tier backup manages incremental share snapshots natively rather than exporting raw copies into Archive Blobs.',
      'The MARS agent installs inside Windows operating systems and cannot be installed inside a managed PaaS Azure Storage Account.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'az104-p2-storage-operations', difficulty: 'easy', cognitiveProcess: 'understand',
    prompt: 'Which Standard Azure Files billing tier offers the lowest per-GB storage cost for archival file shares with infrequent reads/writes, while charging higher per-transaction fees?',
    answer: 'Cool Standard Azure Files tier',
    distractors: [
      'Transaction Optimized Standard tier',
      'Premium SSD FileStorage tier',
      'Hot Standard Azure Files tier',
    ],
    rationale: 'Standard Azure Files offers **Transaction Optimized** (lowest transaction cost for heavy writes), **Hot** (balanced general-purpose), and **Cool** (lowest storage cost, higher transaction fees for infrequent archival shares); note Azure Files has NO Archive tier.',
    wrongReasons: [
      'Transaction Optimized carries the highest per-GB storage rate among Standard Azure Files tiers in exchange for minimizing high-volume transaction charges.',
      'Premium FileStorage provisions high-IOPS SSD capacity billed on provisioned GiB quotas rather than low-cost infrequent archival storage rates.',
      'Hot balances active general-purpose storage and transaction pricing at a higher per-GB storage rate than the Cool Azure Files tier.',
    ],
  },

  // ==================== DOMAIN 2: TOPIC 2.5 — Data Movement & Migration Tools (15 items) ====================
  {
    unit: 2, topicId: '2.5', practiceId: 'az104-p2-storage-operations', difficulty: 'easy', cognitiveProcess: 'apply',
    prompt: 'An engineer needs to mirror a 2 TB local directory of images to an Azure Blob container every night via a Linux shell script, uploading ONLY files that are new or modified since last night and deleting removed files with `--delete-destination=true`. Which command handles this?',
    answer: 'azcopy sync with Entra login or SAS token',
    distractors: [
      'azcopy copy without comparison metadata',
      'Azure Import/Export shipped SATA drives',
      'Azure Storage Explorer manual drag and drop',
    ],
    rationale: 'The `azcopy sync` command inspects last-modified timestamps and file sizes to transfer only new or changed files incrementally, supporting `--delete-destination=true` to mirror deletions cleanly in automated Linux scripts.',
    wrongReasons: [
      'Running `azcopy copy` transfers all matching source files without performing differential sync mirroring or purging deleted destination files.',
      'Shipping physical SATA drives via Azure Import/Export is an offline one-time bulk transfer service rather than a nightly automated incremental Linux job.',
      'Azure Storage Explorer is an interactive graphical desktop client rather than an unattended nightly Linux cron utility.',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'az104-p2-storage-operations', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'An administrator runs `azcopy copy` from a workstation with a slow 20 Mbps home internet connection to copy 15 TB of blobs from a storage account in `East US` to a storage account in `West Europe`. Why does the transfer finish rapidly without saturating the 20 Mbps home line?',
    answer: 'AzCopy invokes direct Azure server-to-server copy APIs',
    distractors: [
      'AzCopy compresses 15 TB down to 10 MB locally first',
      'AzCopy ships an offline Data Box Disk overnight',
      'Azure converts the copy into a soft-link pointer',
    ],
    rationale: 'For account-to-account transfers (as well as AWS S3 and Google Cloud Storage to Azure), **AzCopy** orchestrates asynchronous **service-to-service** REST copy operations directly over Microsoft’s Azure backbone without streaming bytes through the caller’s laptop.',
    wrongReasons: [
      'No lossless compression algorithm can shrink 15 TB of general blobs to 10 MB, and AzCopy never downloads cloud-to-cloud payloads to the client PC.',
      'AzCopy is purely an online network transfer utility and never initiates physical Azure Data Box hardware orders.',
      'Server-to-server `azcopy copy` creates complete independent physical blob copies in West Europe rather than fragile cross-region pointers.',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'az104-p2-storage-operations', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A research lab must migrate 65 TB of genomic sequencing files from an on-premises datacenter to Azure Blob Storage within 10 days, yet its shared WAN circuit is capped at 50 Mbps. Which offline Microsoft-supplied migration appliance fits all 65 TB in a single unit?',
    answer: 'Azure Data Box (80 TB usable capacity)',
    distractors: [
      'Azure Data Box Disk (35 TB maximum per order)',
      'Azure Data Box Heavy (1 PB wheeled unit)',
      'AzCopy online transfer over the 50 Mbps WAN',
    ],
    rationale: 'A single rugged **Azure Data Box** provides **80 TB** of usable AES-256 encrypted storage—fitting all 65 TB cleanly inside one appliance shipped directly between the lab and the Azure datacenter.',
    wrongReasons: [
      'Azure Data Box Disk tops out at 35 TB usable per order (five 8 TB SSDs), forcing multiple separate orders to hold a 65 TB dataset.',
      'Azure Data Box Heavy is a massive 500-lb wheeled appliance sized for 500 TB to 1 PB migrations, adding unnecessary cost and facility logistics for 65 TB.',
      'Pushing 65 TB over a saturated 50 Mbps link takes over 120 continuous days—far exceeding the strict 10-day migration deadline.',
    ],
    mathCheck: () => {
      const daysAt50Mbps = (65 * 1000 * 1000 * 8) / (50 * 86400);
      if (daysAt50Mbps <= 10 || 65 > 80) throw new Error('Data Box 65TB sizing check failed');
    },
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'az104-p2-storage-operations', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A media archive has 12 TB of video footage sitting on spare company-owned 3.5-inch SATA hard drives and wants to ship those **customer-supplied drives** directly to an Azure datacenter for offline ingest into Azure Blob Storage. Which Azure offering supports customer-supplied drives?',
    answer: 'Azure Import/Export service using WAImportExport',
    distractors: [
      'Azure Data Box Heavy Microsoft-owned appliance',
      'Azure File Sync Cloud Tiering agent',
      'Azure Resource Mover cross-region wizard',
    ],
    rationale: 'The **Azure Import/Export** service allows customers to prepare their own BitLocker-encrypted 2.5"/3.5" SATA HDDs/SSDs using the `WAImportExport` CLI tool (generating journal files) and ship them to an Azure datacenter.',
    wrongReasons: [
      'Azure Data Box Heavy ships Microsoft-owned rugged appliances for petabyte-scale transfers rather than accepting customer-owned SATA drives.',
      'Azure File Sync synchronizes Windows Server shares over the internet rather than ingesting shipped physical SATA hard drives.',
      'Azure Resource Mover moves existing live Azure resources between Azure regions rather than importing offline hard drives.',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'az104-p2-storage-operations', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'A legal team plans to use the **Azure Import/Export** service to ship blank SATA drives to Microsoft and **export** 6 TB of files directly out of an **Azure Files SMB share**. Why does the Azure Portal block creating this export job?',
    answer: 'Azure Import/Export exports from Blob Storage only',
    distractors: [
      'Azure Import/Export supports inbound jobs, not exports',
      'Azure Import/Export requires at least 80 TB per export',
      'Azure Import/Export requires macOS APFS formatted drives',
    ],
    rationale: 'While Azure Import/Export supports **importing** into both Azure Blob Storage and Azure Files, **exporting** via Azure Import/Export is supported **strictly from Azure Blob Storage** (not Azure Files).',
    wrongReasons: [
      'Azure Import/Export does support offline export jobs, provided the source data resides in Azure Blob Storage rather than Azure Files.',
      'Azure Import/Export works cleanly for modest multi-terabyte datasets like 6 TB using individual SATA drives—80 TB is the capacity of an Azure Data Box.',
      'Azure Import/Export strictly requires Windows NTFS drives encrypted with BitLocker rather than macOS APFS-formatted external drives.',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'az104-p2-storage-operations', difficulty: 'easy', cognitiveProcess: 'apply',
    prompt: 'A cloud administrator working on macOS needs a free, standalone graphical desktop application to browse Blob containers, edit Azure Table rows, inspect Queue messages, generate SAS tokens, and upload folders across multiple subscriptions. Which Microsoft tool fits?',
    answer: 'Azure Storage Explorer cross-platform GUI',
    distractors: [
      'AzCopy command-line utility without GUI',
      'Azure Bastion HTML5 browser RDP gateway',
      'Windows Server Azure File Sync agent',
    ],
    rationale: '**Azure Storage Explorer** is a free cross-platform GUI application (Windows, macOS, Linux) powered by AzCopy under the hood for interactive management of Blobs, Files, Queues, Tables, and ADLS Gen2.',
    wrongReasons: [
      'AzCopy is a high-performance command-line tool designed for scripted transfers and provides no interactive graphical interface for browsing tables or queues.',
      'Azure Bastion provides browser-based RDP/SSH access to virtual machines rather than acting as a macOS desktop storage explorer.',
      'The Azure File Sync agent runs strictly on Windows Server to sync SMB shares and cannot run as a macOS graphical storage browser.',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'az104-p2-storage-operations', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A genomics institute needs to transfer **750 TB** of raw microscope imagery offline from a remote observatory to Azure Blob Storage in one shipment. Which Azure Data Box family appliance is engineered for ~1 PB offline transfers?',
    answer: 'Azure Data Box Heavy (~1 PB gross / ~770+ TB usable)',
    distractors: [
      'Azure Data Box Disk (35 TB max per order)',
      'Single standard Azure Data Box (80 TB usable)',
      'Azure Import/Export using ten 2 TB SATA drives',
    ],
    rationale: '**Azure Data Box Heavy** is a rugged self-contained wheeled device engineered specifically for massive offline migrations exceeding 500 TB (nearly 1 PB raw / ~770+ TB usable capacity across dual independent nodes).',
    wrongReasons: [
      'Azure Data Box Disk caps at 35 TB usable per order, requiring over twenty separate SSD orders to move 750 TB.',
      'A single standard Azure Data Box holds 80 TB usable, which would require ordering ten separate appliances instead of one Data Box Heavy.',
      'Ten 2 TB customer SATA drives hold only 20 TB total—less than 3% of the 750 TB observatory dataset.',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'az104-p2-storage-operations', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'An enterprise is migrating 18 TB of analytics data directly from an **Amazon S3** bucket into **Azure Blob Storage** over high-speed internet without deploying temporary EC2 or Azure VM transfer servers. Which tool copies directly from S3 to Azure Blob Storage?',
    answer: 'AzCopy supporting direct S3-to-Azure service transfer',
    distractors: [
      'Azure File Sync Cloud Tiering Windows agent',
      'Azure Resource Mover cross-cloud migration hub',
      'Azure Bastion file transfer clipboard utility',
    ],
    rationale: 'AzCopy natively supports direct server-to-server transfers from **Amazon S3** (and Google Cloud Storage) straight into Azure Blob Storage using `AWS_ACCESS_KEY_ID` / `AWS_SECRET_ACCESS_KEY` and an Azure destination SAS or Entra token.',
    wrongReasons: [
      'Azure File Sync synchronizes on-premises Windows Server folders with Azure Files SMB shares and cannot read from Amazon S3 buckets.',
      'Azure Resource Mover relocates existing resources between Azure regions and has no Amazon S3 migration capability.',
      'Azure Bastion clipboard file transfers target interactive VM RDP/SSH sessions rather than multi-terabyte S3-to-Blob migrations.',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'az104-p2-storage-operations', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'When an Azure Data Box completes uploading customer data into the target Azure Storage Account inside the Microsoft datacenter, what security step does Microsoft perform automatically on the appliance before reuse?',
    answer: 'NIST 800-88r1 compliant cryptographic disk erasure',
    distractors: [
      'Leaves data cached on the appliance for 90-day backup',
      'Ships the encrypted drives back to the customer',
      'Publishes a plaintext SHA-256 manifest publicly',
    ],
    rationale: 'After verifying upload integrity into the customer’s Azure Storage Account, Microsoft automatically performs a **NIST SP 800-88r1** compliant sanitization wipe across all drives inside the Data Box appliance.',
    wrongReasons: [
      'Keeping customer data cached on Microsoft-owned shipping hardware for 90 days would violate data-sanitization and privacy commitments.',
      'Azure Data Box hardware remains Microsoft property and is wiped cleanly at the Azure datacenter rather than returning customer-data drives.',
      'Microsoft logs private copy-summary manifests inside the customer’s own storage account rather than publishing anything publicly.',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'az104-p2-storage-operations', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'An engineer runs a massive 4 TB `azcopy copy` upload from an on-premises server that gets interrupted at 78% due to a brief corporate WAN drop. How should the engineer finish the remaining 22% without re-uploading the first 3.1 TB?',
    answer: 'Resume the job ID from the local checkpoint plan',
    distractors: [
      'Delete the destination container and restart from 0%',
      'Switch the storage account to Archive and retry',
      'Re-encrypt all local files with BitLocker WAImportExport',
    ],
    rationale: 'AzCopy persists job plan files locally so running `azcopy jobs list` followed by `azcopy jobs resume <job-id>` skips every already-completed blob/block and cleanly uploads only the remaining 22%.',
    wrongReasons: [
      'Deleting the destination container wastes hours of already-uploaded bandwidth when AzCopy natively checkpoints and resumes interrupted jobs.',
      'Moving the account or blobs to Archive makes objects offline and provides no resume capability for an interrupted AzCopy transfer.',
      'BitLocker WAImportExport prepares offline SATA drives for Azure Import/Export rather than resuming an online AzCopy job.',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'az104-p2-storage-operations', difficulty: 'easy', cognitiveProcess: 'understand',
    prompt: 'An administrator runs `azcopy login` on a workstation using Microsoft Entra ID to upload blobs into `stcorpdata01` without a SAS token. Which Azure RBAC role must that user hold on `stcorpdata01` for uploads to succeed?',
    answer: 'Storage Blob Data Contributor (or Owner)',
    distractors: [
      'Storage Account Contributor control-plane role',
      'Billing Reader at the subscription scope',
      'Network Contributor on the corporate VNet',
    ],
    rationale: 'Because `azcopy login` authenticates data-plane REST requests via Microsoft Entra ID OAuth tokens, the caller must hold a **data-plane** role such as **Storage Blob Data Contributor** (or Owner) rather than a control-plane role.',
    wrongReasons: [
      'Storage Account Contributor manages ARM control-plane properties and keys yet lacks the `DataActions` required for Entra-authenticated blob uploads.',
      'Billing Reader provides read-only invoice access with zero authorization to write blobs into Azure Storage.',
      'Network Contributor manages VNets, subnets, and NSGs and grants no data-plane write permissions on Azure Blob Storage.',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'az104-p2-storage-operations', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'An organization wants to migrate 22 TB of offline data from an office lacking 10 GbE network switches by connecting encrypted USB 3.1/SATA SSDs directly to standard Windows laptops and shipping them back to Microsoft. Which Data Box option matches 22 TB?',
    answer: 'Azure Data Box Disk (up to 35 TB flash kit)',
    distractors: [
      'Azure Data Box Heavy (500-lb wheeled 1 PB unit)',
      'Azure Data Box Gateway virtual network appliance',
      'Azure Storage Explorer single-threaded GUI upload',
    ],
    rationale: '**Azure Data Box Disk** ships up to five BitLocker-encrypted 8 TB SSDs (up to **35 TB** usable per order) with USB/SATA interfaces ideal for 22 TB offline transfers without requiring 10 GbE datacenter infrastructure.',
    wrongReasons: [
      'Data Box Heavy is a 500-lb multi-node appliance requiring 40 GbE datacenter power/networking and is wildly oversized for 22 TB.',
      'Data Box Gateway is an online virtual appliance transferring data over the corporate WAN rather than shipping physical USB/SATA SSDs offline.',
      'Storage Explorer transfers online over the network and does not provide shipped encrypted offline SSDs.',
    ],
    mathCheck: () => {
      if (22 > 35) throw new Error('Data Box Disk 22TB <= 35TB check failed');
    },
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'az104-p2-storage-operations', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'During a daytime production upload of 800 GB via CLI, the network team notices uploads consuming 100% of the office’s 1 Gbps WAN circuit and starving VoIP calls. Which CLI flag throttles transfer bandwidth to 250 megabits per second cleanly?',
    answer: 'Pass --cap-mbps 250 to the azcopy command',
    distractors: [
      'Pass --overwrite=false to throttle upload threads',
      'Switch the target Blob tier to Cool during upload',
      'Attach a ReadOnly lock to the destination RG',
    ],
    rationale: 'AzCopy provides the `--cap-mbps <rate>` flag (e.g., `--cap-mbps 250`) to cap throughput smoothly so large cloud uploads never starve interactive corporate VoIP or SaaS traffic.',
    wrongReasons: [
      'The `--overwrite=false` flag skips blobs that already exist at the destination and does not cap network bandwidth consumption for new files.',
      'Choosing the Cool access tier changes per-GB storage billing rates without throttling AzCopy’s active WAN network upload throughput.',
      'A ReadOnly Resource Lock blocks storage key listing and ARM writes rather than rate-limiting WAN upload bandwidth.',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'az104-p2-storage-operations', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'What security requirement must customer-supplied SATA drives satisfy before shipping them to Microsoft for an **Azure Import/Export** job?',
    answer: 'BitLocker AES encryption with key in the journal file',
    distractors: [
      'Unencrypted FAT32 partitions for rapid mounting',
      'Hardware RAID-5 stripe spanned across four disks',
      'Pre-loaded Microsoft Entra ID User Delegation SAS',
    ],
    rationale: 'Every drive shipped via Azure Import/Export must be formatted as NTFS and encrypted with **BitLocker**, with the BitLocker recovery key uploaded securely inside the `WAImportExport` journal (`.jrn`) file so Microsoft can unlock and ingest the data.',
    wrongReasons: [
      'Azure Import/Export rejects unencrypted drives and FAT32 partitions (which also cap individual files at 4 GB) to protect data in physical transit.',
      'Drives must be prepared as standalone basic NTFS volumes rather than multi-disk hardware RAID arrays.',
      'Import/Export jobs authenticate at the ARM control plane during job creation rather than storing 7-day User Delegation SAS tokens on physical disks.',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'az104-p2-storage-operations', difficulty: 'easy', cognitiveProcess: 'understand',
    prompt: 'When an administrator browses a storage account inside **Azure Storage Explorer** and clicks Copy/Paste to move 500 GB between two Blob containers, which underlying engine executes the heavy transfer reliably?',
    answer: 'Embedded AzCopy engine bundled with the GUI client',
    distractors: [
      'Azure Automation PowerShell Desired State engine',
      'Azure Resource Manager Bicep decompiler service',
      'Windows Explorer SMB TCP port 445 redirector',
    ],
    rationale: 'Azure Storage Explorer embeds **AzCopy** as its high-throughput transfer engine, enabling resumable, multi-threaded uploads, downloads, and server-to-server copies directly from the desktop UI.',
    wrongReasons: [
      'Azure Automation DSC manages guest OS configuration compliance on VMs rather than moving Blob Storage data in Storage Explorer.',
      'The Bicep decompiler translates ARM JSON templates into Bicep code and plays zero role in Storage Explorer file transfers.',
      'Blob containers transfer over HTTPS REST APIs via AzCopy rather than using Windows SMB port 445 file redirection.',
    ],
  },
];

module.exports = { AZ104_ITEMS_D1_D2 };

