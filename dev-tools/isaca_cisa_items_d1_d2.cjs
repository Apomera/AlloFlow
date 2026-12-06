'use strict';

// 150 Original ISACA Certified Information Systems Auditor (CISA) Items — Domains 1 & 2 (75 each = 150)
// D1: Information Systems Auditing Process & IT Governance (Topics 1.1-1.5 x 15 = 75)
// D2: Information Systems Acquisition, Development & Implementation (Topics 2.1-2.5 x 15 = 75)

const {
  auditRisk,
  requiredDetectionRisk,
  musSampleSize,
  musSamplingInterval,
  musProjection,
  attributeExceptionRate,
  batchReconciliation,
  evmMetrics,
  sodRolePairs,
} = require('./isaca_cisa_blueprint.cjs');

const CISA_ITEMS_D1_D2 = [
  // ==================== DOMAIN 1: TOPIC 1.1 — ISACA ITAF, Charter, Independence, Objectivity & Materiality (15 items) ====================
  {
    unit: 1, topicId: '1.1', practiceId: 'cisa-p1-audit-process-governance', difficulty: 'easy', cognitiveProcess: 'remember',
    prompt: 'Under the ISACA IT Audit Framework (ITAF), which category of professional pronouncements establishes mandatory minimum requirements whose departure requires explicit report disclosure?',
    answer: 'ISACA Audit and Assurance Standards',
    distractors: [
      'ISACA Audit and Assurance Guidelines',
      'ISACA Practical Tools and Techniques',
      'ISACA Vendor Implementation Whitepapers',
    ],
    rationale: 'ISACA ITAF Standards define mandatory minimum professional performance and reporting obligations for IT auditors, and any inability to meet a standard must be disclosed formally in the audit report.',
    wrongReasons: [
      'Advisory guidelines explain how to apply the mandatory requirements in practice, allowing justified professional judgment departures rather than functioning as binding minimum rules.',
      'Practical checklists, templates, and reference programs illustrate fieldwork techniques and examples without establishing mandatory compliance thresholds for assurance engagements.',
      'Supplemental vendor whitepapers and industry briefings provide technical background reading rather than authoritative mandatory pronouncements within the ISACA assurance hierarchy.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'cisa-p1-audit-process-governance', difficulty: 'easy', cognitiveProcess: 'understand',
    prompt: 'A newly hired Chief Assurance Executive drafts an enterprise IT assurance charter defining authority, unrestricted access to production logs, and reporting lines. Which body should approve this charter?',
    answer: 'Board Audit Committee',
    distractors: [
      'Chief Information Officer',
      'Enterprise Change Advisory Board',
      'Information Technology Steering Group',
    ],
    rationale: 'Approval by the Board of Directors or Audit Committee grants internal IT audit structural independence, unrestricted system access, and freedom from operational IT management interference.',
    wrongReasons: [
      'Seeking formal authorization from the head of technology creates an organizational conflict of interest because operational IT leadership is the primary subject of audit testing.',
      'A change advisory committee coordinates scheduled production releases and emergency patching rather than establishing corporate governance authority for independent internal assurance.',
      'Steering groups prioritize strategic capital projects and business alignment across departments rather than exercising independent board-level oversight of the internal audit function.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'cisa-p1-audit-process-governance', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'Four months after transferring from network engineering into internal audit, a specialist is assigned to review firewall rulebases they personally authored prior to the transfer. What action preserves professional ethics?',
    answer: 'Disclose the earlier operational work and recuse from testing those firewalls',
    distractors: [
      'Execute the rulebase review privately and omit the transfer from workpapers',
      'Ask the former network manager to co-sign the testing spreadsheet for balance',
      'Limit fieldwork strictly to passive observation while writing the final opinion',
    ],
    rationale: 'Evaluating controls that an auditor recently designed or operated creates a severe self-review objectivity impairment; disclosing the conflict and stepping off the assignment protects assurance credibility.',
    wrongReasons: [
      'Concealing a recent operational role in the area under examination violates ISACA objectivity standards and undermines stakeholder trust in the resulting assurance conclusions.',
      'Having an auditee supervisor co-sign testing sheets compromises independence further rather than resolving the underlying mental objectivity conflict of auditing prior work.',
      'Restricting fieldwork procedures to casual observation still leaves the conflicted specialist forming an assurance opinion over configurations they personally constructed.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'cisa-p1-audit-process-governance', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'During a payroll review, a discrepancy of $95 falls well below the $25,000 quantitative threshold, yet stems from an administrator deliberately altering an executive bank routing field. How should the auditor classify this exception?',
    answer: 'Qualitatively material because intentional control override signals fraud risk',
    distractors: [
      'Immaterial because the dollar impact stays far beneath quantitative limits',
      'Informational because automated edit checks did not trigger an error log',
      'Deferred because financial materiality overrides behavioral control anomalies',
    ],
    rationale: 'Audit materiality encompasses both quantitative monetary thresholds and qualitative factors; deliberate unauthorized tampering or fraud indicators are material regardless of small dollar amounts.',
    wrongReasons: [
      'Evaluating an intentional manipulation strictly against a monetary cutoff overlooks qualitative significance and leaves severe insider fraud exposure unreported to oversight bodies.',
      'The failure of automated edit checks to catch unauthorized database tampering actually heightens control severity rather than reducing the matter to a minor observation.',
      'Professional audit standards treat fraud indicators and intentional management override as immediately significant rather than secondary to numeric account thresholds.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'cisa-p1-audit-process-governance', difficulty: 'easy', cognitiveProcess: 'understand',
    prompt: 'How does organizational independence differ from individual objectivity for an internal IT assurance practitioner?',
    answer: 'Structural freedom from management influence versus an unbiased mental attitude',
    distractors: [
      'External CPA licensing status versus internal corporate employment contracts',
      'Access to automated software tools versus reliance on manual interview scripts',
      'Board budget oversight versus daily project scheduling inside technology teams',
    ],
    rationale: 'Organizational independence is achieved through reporting structure (reporting functionally to the Audit Committee), whereas objectivity is a personal mental state free of bias or conflicts of interest.',
    wrongReasons: [
      'Both internal and external assurance professionals must maintain structural independence and mental objectivity regardless of public accounting licensing or employment arrangements.',
      'Choosing automated audit software versus interview questionnaires relates to fieldwork methodology and evidence gathering rather than ethical independence boundaries.',
      'Administrative budget allocations and project calendars reflect operational management mechanics rather than the distinction between structural freedom and unbiased judgment.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'cisa-p1-audit-process-governance', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'An IS auditor follows ISACA Guidelines during an ERP cloud review but encounters a unique legacy mainframe interface where departing from a guideline produces stronger evidence. What is required?',
    answer: 'Document the professional judgment rationale supporting the alternative approach',
    distractors: [
      'Halt the engagement and issue an adverse opinion over non-compliance',
      'Obtain written approval from the auditee system owner before continuing',
      'Omit the legacy mainframe interface completely from the final audit scope',
    ],
    rationale: 'Unlike mandatory Standards, ISACA Guidelines are advisory implementation guidance; an auditor may exercise professional judgment to depart from a guideline provided the rationale is documented clearly.',
    wrongReasons: [
      'Issuing an adverse opinion for departing from an advisory guideline misinterprets the ITAF hierarchy, because alternative procedures can still satisfy mandatory assurance standards.',
      'Allowing the auditee system owner to authorize audit methodology compromises auditor independence and delegates fieldwork decisions to management.',
      'Dropping a high-risk mainframe interface from scope creates an unjustified scope limitation rather than applying tailored professional audit procedures.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'cisa-p1-audit-process-governance', difficulty: 'hard', cognitiveProcess: 'evaluate',
    prompt: 'While reviewing privileged cloud accounts, the CIO instructs the internal audit team to exclude the newly deployed AI trading engine because engineers are preparing for a vendor demo. What is the auditor’s best next step?',
    answer: 'Escalate the scope restriction to the Audit Committee under the charter',
    distractors: [
      'Remove the trading engine from scope and note a clean assurance opinion',
      'Delay the entire corporate audit until engineers finish vendor demonstrations',
      'Ask the cloud vendor sales representative to certify the engine controls',
    ],
    rationale: 'Management cannot unilaterally restrict internal audit scope over high-risk systems; under the charter, the auditor must escalate scope limitations to the Audit Committee and disclose unresolved limits in the report.',
    wrongReasons: [
      'Issuing an unqualified clean report after silently dropping a high-risk trading system misleads stakeholders and breaches ISACA reporting integrity standards.',
      'Postponing enterprise assurance work indefinitely to accommodate operational sales demos subordinates independent risk oversight to auditee convenience.',
      'Relying on a vendor sales representative to attest to production controls introduces severe bias and fails to provide independent, competent audit evidence.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'cisa-p1-audit-process-governance', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'Which reporting relationship best balances administrative support with functional independence for a Chief Assurance Executive (CAE)?',
    answer: 'Functionally to the Audit Committee and administratively to the CEO',
    distractors: [
      'Functionally to the CIO and administratively to the Chief Information Security Officer',
      'Functionally to the Controller and administratively to the IT Operations Director',
      'Functionally to external regulators and administratively to the Help Desk Manager',
    ],
    rationale: 'Dual reporting—functionally to the Audit Committee for charter, scope, and hiring/firing decisions, and administratively to the CEO for day-to-day logistics—maximizes independence and executive stature.',
    wrongReasons: [
      'Placing functional reporting under the CIO directly compromises independence because technology leadership controls the very IT general controls under audit.',
      'Subordinating audit authority to the accounting controller and IT operations director creates direct self-review conflicts over financial and operational systems.',
      'Internal audit serves corporate governance through the Board rather than reporting functionally to external government agencies or entry-level support managers.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'cisa-p1-audit-process-governance', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'An external audit firm performs an IT general controls examination for a public retailer while simultaneously offering to run the retailer’s managed SOC and approve production firewall rules. Which threat arises?',
    answer: 'Impairment of independence via management participation and self-review',
    distractors: [
      'Excessive sampling precision causing inflated fieldwork hours and fees',
      'Unauthorized disclosure of confidential workpapers to rival retail chains',
      'Violation of software licensing clauses inside generalized audit tools',
    ],
    rationale: 'Assuming operational management duties such as approving production firewall changes while attesting to IT controls destroys independence through management participation and self-review threats.',
    wrongReasons: [
      'Sampling precision affects statistical confidence margins and testing cost rather than representing an ethical independence conflict from operating auditee controls.',
      'Confidentiality breaches involve leaking client data externally rather than the internal governance conflict created by auditing systems the firm actively manages.',
      'Software tool licensing compliance concerns vendor copyright agreements rather than the core ethical prohibition against performing management functions for an audit client.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'cisa-p1-audit-process-governance', difficulty: 'easy', cognitiveProcess: 'remember',
    prompt: 'Before starting an IT assurance engagement over a complex Kubernetes payment cluster, the assigned auditor realizes they lack container security expertise. Under the ISACA Code of Professional Ethics, what must the auditor do?',
    answer: 'Acquire qualified specialist support or decline the technical scope',
    distractors: [
      'Proceed using generic mainframe checklists to avoid delaying the schedule',
      'Ask the cluster administrators to draft the technical findings section',
      'Copy an unrelated cloud audit template from a public blog without edits',
    ],
    rationale: 'ISACA’s Code of Professional Ethics mandates due professional care and competence—auditors must undertake only tasks they can perform competently or engage qualified subject-matter specialists.',
    wrongReasons: [
      'Applying obsolete mainframe procedures to a modern container orchestrator fails due professional care and misses critical cluster-level misconfigurations.',
      'Delegating findings authorship to the system administrators being examined surrenders objectivity and lets management conceal security weaknesses.',
      'Reusing an unverified external blog template without technical comprehension produces superficial testing that cannot support reliable audit opinions.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'cisa-p1-audit-process-governance', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'Which element inside an IT Audit Charter specifically empowers auditors to inspect production databases, vendor contracts, and employee records without seeking ad-hoc department permission?',
    answer: 'Unrestricted access and authority clause',
    distractors: [
      'Detailed annual sampling interval schedule',
      'Specific vendor software product price table',
      'Individual auditor vacation rotation calendar',
    ],
    rationale: 'An effective Audit Charter explicitly grants unrestricted, timely access to all enterprise personnel, records, physical properties, and information systems relevant to audit engagements.',
    wrongReasons: [
      'Sampling intervals are determined dynamically during individual risk-based engagement planning rather than hardcoded as standing rules inside the overarching charter.',
      'Software procurement pricing tables belong to vendor management and purchasing departments rather than defining internal audit constitutional authority.',
      'Staff leave schedules are internal administrative tracking items that carry no governance weight when overcoming management resistance to evidence requests.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'cisa-p1-audit-process-governance', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'When an internal IS auditor participates in a system development project as a non-voting control advisor, what boundary must be respected to protect future audit objectivity?',
    answer: 'Recommend safeguard principles without signing design approvals or writing code',
    distractors: [
      'Assume project manager duties to enforce strict security milestone dates',
      'Approve vendor contracts personally so security clauses are not diluted',
      'Write the production authentication module to ensure zero coding defects',
    ],
    rationale: 'Providing advisory control recommendations during SDLC preserves objectivity so long as management retains all design decisions, code authorship, and operational sign-offs.',
    wrongReasons: [
      'Taking on formal project management authority places the auditor in an operational decision-making role that impairs independence during post-implementation reviews.',
      'Signing commercial vendor contracts transfers executive management responsibility to internal audit and creates a self-review conflict over procurement controls.',
      'Developing production application code makes the auditor the builder of the control environment, barring them from independently auditing that system later.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'cisa-p1-audit-process-governance', difficulty: 'hard', cognitiveProcess: 'evaluate',
    prompt: 'During an IT audit of a healthcare network, the team uncovers an unencrypted patient portal exposing 40 records, though zero billing errors occurred. Why must this issue be treated as material in the executive report?',
    answer: 'Statutory privacy breaches create severe legal and reputational consequences',
    distractors: [
      'Every unencrypted server automatically exceeds corporate financial thresholds',
      'Billing integrity cannot be verified whenever patient records are stored online',
      'Audit standards prohibit omitting any minor configuration warning from reports',
    ],
    rationale: 'Qualitative materiality recognizes that regulatory violations (such as HIPAA unauthorized ePHI exposure) carry severe fines, mandatory notifications, and reputational harm irrespective of billing dollar totals.',
    wrongReasons: [
      'Not every technical misconfiguration exceeds quantitative dollar limits; materiality here arises specifically from statutory healthcare privacy impact rather than automatic financial size.',
      'Patient billing balances can still be reconciled independently through financial ledgers even when a separate clinical portal suffers a confidentiality defect.',
      'Professional reporting distinguishes material findings requiring executive action from trivial housekeeping items rather than dumping every minor warning into board reports.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'cisa-p1-audit-process-governance', difficulty: 'easy', cognitiveProcess: 'understand',
    prompt: 'What is the primary purpose of establishing clear audit engagement objectives and scope in an Engagement Letter prior to beginning fieldwork?',
    answer: 'Align expectations on boundaries, deliverables, timelines, and responsibilities',
    distractors: [
      'Guarantee that zero control deficiencies will be escalated to the board',
      'Transfer legal accountability for IT security operations onto the audit team',
      'Replace the enterprise Audit Charter across all future corporate reviews',
    ],
    rationale: 'An Engagement Letter formalizes mutual understanding between auditors and management regarding the engagement’s specific objectives, in-scope systems, timeline, communication protocol, and deliverables.',
    wrongReasons: [
      'No ethical assurance agreement can promise a clean report in advance because findings must follow objective evidence discovered during fieldwork.',
      'Operational accountability for designing and maintaining effective IT controls stays permanently with management rather than transferring to auditors.',
      'An engagement letter covers one specific review and operates underneath—rather than replacing—the permanent Board-approved Audit Charter.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'cisa-p1-audit-process-governance', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'An IS auditor is offered a complimentary weekend resort trip by an ERP implementation vendor currently under review. Accepting this invitation would most directly violate which core assurance principle?',
    answer: 'Impairment of both independence in appearance and professional objectivity',
    distractors: [
      'Failure to document sampling intervals inside working paper schedules',
      'Breach of technical system uptime commitments in vendor SLAs',
      'Improper use of continuous auditing tools during active business hours',
    ],
    rationale: 'Accepting lavish vendor gifts creates an immediate conflict of interest that compromises both actual mental objectivity and independence in appearance in the eyes of reasonable stakeholders.',
    wrongReasons: [
      'Sampling interval documentation concerns statistical fieldwork workpapers rather than ethical gift-acceptance conflicts with an audited supplier.',
      'Vendor service-level uptime commitments govern technical availability contracts rather than auditor conflict-of-interest ethics under ISACA ITAF charter and professional ethics standards.',
      'Scheduling continuous audit scripts during peak hours poses operational performance considerations rather than ethical independence impairment.',
    ],
  },

  // ==================== DOMAIN 1: TOPIC 1.2 — Risk-Based Planning, Audit Risk Model & Compliance vs Substantive (15 items) ====================
  {
    unit: 1, topicId: '1.2', practiceId: 'cisa-p1-audit-process-governance', difficulty: 'easy', cognitiveProcess: 'understand',
    prompt: 'What is the primary advantage of adopting a risk-based audit planning approach instead of auditing every department on a fixed three-year calendar rotation?',
    answer: 'Concentrates finite audit resources on areas posing highest business impact',
    distractors: [
      'Eliminates the requirement to test high-volume financial transaction controls',
      'Reduces inherent risk inside legacy systems prior to fieldwork execution',
      'Allows internal auditors to skip documentation of audit scope boundaries',
    ],
    rationale: 'Risk-based planning prioritizes engagements by likelihood and business impact so limited audit hours target the highest-exposure systems and processes rather than low-risk areas.',
    wrongReasons: [
      'High-volume financial processes typically carry elevated materiality and risk, meaning risk-based planning increases—rather than eliminates—attention on those controls.',
      'Audit planning allocates assurance effort smartly but does not by itself alter the underlying inherent risk embedded in legacy technology platforms.',
      'Formal scope documentation remains mandatory under ISACA standards regardless of whether engagements are prioritized via risk assessments or cycles.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'cisa-p1-audit-process-governance', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'In planning a revenue ledger audit, target Audit Risk is capped at 5% (0.05), Inherent Risk is assessed at 100% (1.0), and Control Risk is evaluated at 50% (0.50). What is the maximum allowable Detection Risk?',
    answer: '10.0% (0.10)',
    distractors: [
      '2.5% (0.025)',
      '25.0% (0.25)',
      '50.0% (0.50)',
    ],
    rationale: 'Using DR = AR / (IR × CR), dividing 0.05 by (1.0 × 0.50 = 0.50) yields a maximum allowable Detection Risk of 0.10 (10.0%).',
    wrongReasons: [
      'Multiplying 0.05 by 0.50 produces 0.025, which reverses the algebraic division required when solving AR = IR × CR × DR for Detection Risk.',
      'Accepting 0.25 Detection Risk would push overall Audit Risk to 1.0 × 0.50 × 0.25 = 12.5%, exceeding the 5% target by more than double.',
      'Setting Detection Risk equal to Control Risk at 0.50 would raise overall Audit Risk to 25%, leaving an unacceptable chance of missing material misstatements.',
    ],
    mathCheck: () => {
      if (requiredDetectionRisk(0.05, 1.0, 0.5) !== 0.10) throw new Error('DR 0.05/(1.0*0.5) mismatch');
    },
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'cisa-p1-audit-process-governance', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'An engagement team evaluates Inherent Risk at 60% (0.60), Control Risk at 50% (0.50), and sets Detection Risk at 10% (0.10). What is the resulting overall Audit Risk?',
    answer: '3.0% (0.03)',
    distractors: [
      '6.0% (0.06)',
      '12.0% (0.12)',
      '30.0% (0.30)',
    ],
    rationale: 'Under the Audit Risk Model AR = IR × CR × DR, multiplying 0.60 × 0.50 × 0.10 equals 0.03, or a 3.0% overall Audit Risk.',
    wrongReasons: [
      'A figure of 0.06 ignores the 0.50 Control Risk reduction factor and incorrectly computes Inherent Risk multiplied directly by Detection Risk.',
      'A 12.0% result misapplies division rather than multiplying the three independent probability components of the audit risk equation.',
      'Computing 0.30 captures only the product of Inherent Risk and Control Risk (0.60 × 0.50) while omitting the Detection Risk multiplier.',
    ],
    mathCheck: () => {
      if (auditRisk(0.6, 0.5, 0.1) !== 0.03) throw new Error('AR 0.6*0.5*0.1 mismatch');
    },
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'cisa-p1-audit-process-governance', difficulty: 'easy', cognitiveProcess: 'remember',
    prompt: 'Within the classic Audit Risk Model (AR = IR × CR × DR), which component can the IT auditor directly adjust through sample sizes, timing, and specialist staffing?',
    answer: 'Detection risk',
    distractors: [
      'Inherent process risk',
      'Management control risk',
      'Macroeconomic industry risk',
    ],
    rationale: 'Inherent Risk and Control Risk exist independently inside the client environment; Detection Risk is the sole component the auditor directly controls via audit procedure design and testing rigor.',
    wrongReasons: [
      'Inherent risk reflects natural complexity and susceptibility of the business process before controls, which the auditor assesses rather than alters.',
      'Control risk depends on how effectively management designs and operates internal safeguards, which exists independently of the auditor’s testing plan.',
      'Broad macroeconomic conditions influence business viability externally and cannot be lowered by modifying internal audit sampling schedules.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'cisa-p1-audit-process-governance', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'Midway through testing automated change controls, the auditor discovers that developers bypassed CAB approvals on 35% of production releases, forcing an upward revision of Control Risk. How must the audit plan respond?',
    answer: 'Lower acceptable detection risk and expand substantive testing scope',
    distractors: [
      'Raise acceptable detection risk and reduce substantive sample counts',
      'Conclude testing early because control failures prove balances are wrong',
      'Lower inherent risk estimates to keep total engagement hours unchanged',
    ],
    rationale: 'Because DR = AR / (IR × CR), higher Control Risk forces a lower Detection Risk—requiring expanded substantive testing, larger samples, and period-end verification to keep overall Audit Risk acceptable.',
    wrongReasons: [
      'Increasing Detection Risk when controls fail would amplify overall Audit Risk above tolerable thresholds, elevating the likelihood of issuing an incorrect opinion.',
      'Weak change controls increase the risk of error or fraud, yet do not by themselves quantify dollar misstatements without performing substantive verification.',
      'Artificially lowering Inherent Risk to preserve a fixed hours budget violates risk-based audit integrity and masks genuine engagement exposure.',
    ],
    mathCheck: () => {
      if (!(requiredDetectionRisk(0.05, 0.8, 0.8) < requiredDetectionRisk(0.05, 0.8, 0.4))) {
        throw new Error('Inverse CR-DR relationship mismatch');
      }
    },
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'cisa-p1-audit-process-governance', difficulty: 'easy', cognitiveProcess: 'understand',
    prompt: 'An IS auditor examines 50 sampled firewall modification tickets to verify whether each change bears documented security approval and rollback instructions. Which testing category is being executed?',
    answer: 'Compliance testing of control operation',
    distractors: [
      'Substantive testing of ledger balances',
      'Monetary unit misstatement projection',
      'Financial ratio analytical recomputation',
    ],
    rationale: 'Compliance testing (tests of controls) checks whether prescribed internal controls—such as documented change approvals and rollback plans—are operating consistently as designed.',
    wrongReasons: [
      'Substantive testing validates the monetary accuracy, valuation, and completeness of account balances and transactions rather than ticket approval signatures.',
      'Monetary unit projection quantifies projected dollar errors inside financial populations rather than evaluating binary control adherence on firewall tickets.',
      'Financial ratio recomputation analyzes revenue and expense trends in accounting statements rather than checking operational IT change-ticket compliance.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'cisa-p1-audit-process-governance', difficulty: 'easy', cognitiveProcess: 'understand',
    prompt: 'Rather than reviewing system access tickets, an IS auditor extracts the full year of automated mortgage interest calculations and independently recomputes every borrower’s balance. What type of audit test is this?',
    answer: 'Substantive testing',
    distractors: [
      'Compliance control walkthrough',
      'Attribute deviation sampling',
      'Organizational governance inquiry',
    ],
    rationale: 'Independently recalculating monetary balances to verify accuracy and completeness of financial data is a classic substantive test of details.',
    wrongReasons: [
      'Control walkthroughs trace how a single transaction moves through control gates to understand design rather than recalculating an entire loan population’s balances.',
      'Attribute sampling estimates binary control failure rates rather than substantiating exact monetary interest calculations across all borrower accounts.',
      'Governance inquiries interview leadership on committee charters and oversight structures rather than recomputing account-level transaction outputs.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'cisa-p1-audit-process-governance', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'While reviewing high-value treasury wire transfers, an auditor inspects a single sample to confirm two-manager authorization signatures while simultaneously matching each wire’s dollar total to external bank statements. What technique is used?',
    answer: 'Dual-purpose testing',
    distractors: [
      'Stop-or-go sequential sampling',
      'Discovery fraud testing',
      'Continuous audit hooking',
    ],
    rationale: 'Dual-purpose testing improves fieldwork efficiency by running both a compliance test (verifying authorization signatures) and a substantive test (reconciling dollar settlement totals) on the same sample.',
    wrongReasons: [
      'Stop-or-go sampling is a specialized attribute method that halts early when very few compliance deviations are expected, not a hybrid balance-plus-control test.',
      'Discovery sampling hunts for at least one critical fraud or compliance irregularity rather than combining routine control and dollar balance verification.',
      'Audit hooks are embedded software routines triggering real-time exception alerts inside production apps rather than a combined sample-testing strategy.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'cisa-p1-audit-process-governance', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'Which inherent risk factor makes an internet-facing cryptocurrency custody microservice substantially riskier than an offline internal cafeteria menu database before any controls are evaluated?',
    answer: 'High liquidity of assets combined with continuous external threat exposure',
    distractors: [
      'Presence of documented change management procedures inside the IT team',
      'Use of independent annual external penetration testing engagements',
      'Smaller audit sample sizes selected during prior year compliance reviews',
    ],
    rationale: 'Inherent risk reflects natural susceptibility to error, theft, or manipulation assuming zero controls—liquid digital assets exposed to global networks carry far greater inherent risk than static internal menus.',
    wrongReasons: [
      'Documented change procedures represent internal safeguards affecting Control Risk rather than characteristics of Inherent Risk before controls exist.',
      'Annual external penetration tests function as detective assurance measures rather than inherent vulnerability attributes of the underlying business process.',
      'Prior-year audit sample counts relate to Detection Risk choices made by auditors rather than the inherent risk profile of the custody platform.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'cisa-p1-audit-process-governance', difficulty: 'hard', cognitiveProcess: 'evaluate',
    prompt: 'An auditor plans to keep Audit Risk at 4% (0.04). Inherent Risk is assessed at 80% (0.80) and Control Risk at 50% (0.50). What Detection Risk ceiling must the team enforce?',
    answer: '10.0% (0.10)',
    distractors: [
      '5.0% (0.05)',
      '16.0% (0.16)',
      '20.0% (0.20)',
    ],
    rationale: 'Solving DR = AR / (IR × CR) gives 0.04 / (0.80 × 0.50) = 0.04 / 0.40 = 0.10, establishing a 10.0% maximum Detection Risk ceiling.',
    wrongReasons: [
      'Enforcing 0.05 would produce an unnecessarily tight 2% Audit Risk (`0.80 × 0.50 × 0.05`), over-auditing beyond the planned 4% target.',
      'Allowing 0.16 Detection Risk would elevate overall Audit Risk to `0.80 × 0.50 × 0.16 = 6.4%`, breaching the engagement’s 4% limit.',
      'Accepting 0.20 Detection Risk would double overall Audit Risk to 8.0%, failing to meet the required assurance confidence level.',
    ],
    mathCheck: () => {
      if (requiredDetectionRisk(0.04, 0.8, 0.5) !== 0.10) throw new Error('DR 0.04/(0.8*0.5) mismatch');
    },
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'cisa-p1-audit-process-governance', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'What is the very first operational step an IS auditor should execute when initiating a risk-based audit of an unfamiliar cloud supply-chain application?',
    answer: 'Gain thorough understanding of business objectives, processes, and technology architecture',
    distractors: [
      'Run aggressive exploit scripts against production load balancers immediately',
      'Draft final executive audit recommendations based on generic checklists',
      'Select a 100-item random transaction sample before reviewing control design',
    ],
    rationale: 'Effective risk-based planning begins by understanding the business mission, process flows, regulatory constraints, and system architecture so risks and key controls can be identified accurately.',
    wrongReasons: [
      'Launching active exploit tools before scoping risks, gaining authorization, and understanding architecture can cause severe production outages.',
      'Writing recommendations before gathering context or testing controls violates evidence-based auditing and yields irrelevant remediation advice.',
      'Pulling random samples prior to identifying key controls and risk areas wastes audit hours testing immaterial or unrepresentative populations.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'cisa-p1-audit-process-governance', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'During preliminary planning, an IS auditor confirms that an automated billing control is completely disabled for the fiscal year (Control Risk = 100%). Which testing strategy is most appropriate?',
    answer: 'Skip compliance checks on the disabled safeguard and expand substantive procedures',
    distractors: [
      'Draw a large attribute compliance sample to measure the exact failure percentage',
      'Rely on management’s oral promise that billing clerks checked totals manually',
      'Stop the audit engagement because disabled controls prevent substantive tests',
    ],
    rationale: 'When a control is absent or known to be ineffective (CR = 1.0), spending hours on compliance testing adds no assurance; the auditor proceeds directly to intensive substantive testing to verify billing accuracy.',
    wrongReasons: [
      'Running a large compliance sample on a control already known to be turned off wastes audit budget confirming a 100% failure rate.',
      'Oral assertions about informal manual checks rank lowest in audit evidence reliability and cannot substitute for substantive verification of billing outputs.',
      'Missing internal controls require shifting to substantive procedures rather than abandoning the engagement, provided underlying transaction records remain auditable.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'cisa-p1-audit-process-governance', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'How do preventive, detective, and corrective controls complement each other when an IS auditor maps internal safeguards during planning?',
    answer: 'Preventive blocks errors upfront, detective identifies occurrences, corrective restores state',
    distractors: [
      'Preventive repairs damage, detective blocks entry, corrective logs user alerts',
      'Preventive replaces backups, detective eliminates firewalls, corrective runs audits',
      'Preventive measures dollar balances, detective approves budgets, corrective trains users',
    ],
    rationale: 'Layered defense aligns preventive controls (access rules, input edits) to stop undesirable events, detective controls (SIEM alerts, reconciliations) to spot incidents, and corrective controls (backups, patches) to restore integrity.',
    wrongReasons: [
      'Reversing prevention and repair misclassifies core control families—preventive controls act before an incident occurs rather than restoring damaged systems afterward.',
      'Strong security architectures combine backups, firewalls, and audits across all three control categories rather than allowing one type to eliminate another.',
      'Dollar verification, capital budgeting, and awareness training describe separate governance tasks rather than the canonical preventive-detective-corrective control lifecycle.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'cisa-p1-audit-process-governance', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'An auditor performs a walkthrough of the automated purchase-order workflow by tracing one real invoice from requisition entry through general ledger posting. What is the primary goal of this walkthrough?',
    answer: 'Confirm control design understanding and verify controls are placed in operation',
    distractors: [
      'Prove statistically that controls operated effectively throughout the full year',
      'Calculate projected monetary misstatements across all annual supplier invoices',
      'Replace substantive testing on quarter-end accounts payable accruals',
    ],
    rationale: 'A walkthrough traces a single transaction end-to-end to validate the auditor’s understanding of process flow and confirm whether documented controls exist and are implemented in practice.',
    wrongReasons: [
      'Observing one transaction confirms design implementation at a point in time but cannot provide statistical proof of operating effectiveness across twelve months.',
      'Projecting monetary misstatements requires statistically representative substantive sampling across the population rather than a single-item trace.',
      'Walkthroughs inform planning and risk assessment rather than replacing substantive verification of material quarter-end financial liabilities.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'cisa-p1-audit-process-governance', difficulty: 'hard', cognitiveProcess: 'evaluate',
    prompt: 'A retail bank sets target Audit Risk at 5% (0.05) with Inherent Risk at 50% (0.50) and Control Risk at 40% (0.40). Which Detection Risk level satisfies the target?',
    answer: '25.0% (0.25)',
    distractors: [
      '10.0% (0.10)',
      '12.5% (0.125)',
      '40.0% (0.40)',
    ],
    rationale: 'Dividing target Audit Risk (0.05) by IR × CR (0.50 × 0.40 = 0.20) yields a maximum allowable Detection Risk of 0.25 (25.0%).',
    wrongReasons: [
      'Setting Detection Risk at 10.0% holds Audit Risk to 2.0%, which over-tests relative to the stated 5% target threshold.',
      'A 12.5% Detection Risk corresponds to a combined IR × CR product of 0.40 rather than the 0.20 product in this scenario.',
      'Accepting 40.0% Detection Risk pushes overall Audit Risk to 0.50 × 0.40 × 0.40 = 8.0%, violating the 5% risk ceiling.',
    ],
    mathCheck: () => {
      if (requiredDetectionRisk(0.05, 0.5, 0.4) !== 0.25) throw new Error('DR 0.05/(0.5*0.4) mismatch');
    },
  },

  // ==================== DOMAIN 1: TOPIC 1.3 — Audit Sampling (Statistical, Attribute, Stop-or-Go, Discovery, Variable/MUS) (15 items) ====================
  {
    unit: 1, topicId: '1.3', practiceId: 'cisa-p1-audit-process-governance', difficulty: 'easy', cognitiveProcess: 'understand',
    prompt: 'What key advantage does statistical audit sampling provide over non-statistical (judgmental) sampling during an IT general controls review?',
    answer: 'Mathematical quantification of sampling risk and defensible confidence levels',
    distractors: [
      'Complete elimination of non-sampling human judgment errors during fieldwork',
      'Smaller sample sizes across every audit engagement regardless of population',
      'Removal of the need for professional judgment when evaluating findings',
    ],
    rationale: 'Statistical sampling applies probability theory to select unbiased samples and objectively measure sampling risk and precision, making conclusions mathematically defensible.',
    wrongReasons: [
      'Non-sampling risks—such as misinterpreting an exception or selecting an inappropriate audit test—still depend on auditor competence and cannot be eliminated by statistics.',
      'Statistical formulas sometimes require larger samples than informal judgmental selections when high confidence and tight precision thresholds are mandated.',
      'Auditors still exercise extensive professional judgment to set tolerable error rates, choose confidence levels, and interpret root causes of deviations.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'cisa-p1-audit-process-governance', difficulty: 'easy', cognitiveProcess: 'remember',
    prompt: 'An IS auditor wants to estimate the percentage of user access provisioning requests that lacked manager approval during the year. Which sampling method matches this compliance objective?',
    answer: 'Attribute sampling',
    distractors: [
      'Monetary unit sampling',
      'Classical mean-per-unit sampling',
      'Stratified dollar difference sampling',
    ],
    rationale: 'Attribute sampling evaluates binary characteristics (pass/fail, approved/unapproved) to estimate the population deviation rate during compliance testing of internal controls.',
    wrongReasons: [
      'Monetary unit sampling weights selection by dollar amounts for substantive balance testing rather than estimating binary approval deviation percentages.',
      'Mean-per-unit estimation is a classical variable method built to estimate total monetary account balances rather than control compliance rates.',
      'Difference estimation projects net dollar adjustments across financial ledgers rather than measuring yes-or-no adherence to user provisioning policies.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'cisa-p1-audit-process-governance', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'Because automated firewall change workflows have operated reliably with near-zero exceptions for three years, an auditor wants a compliance sampling method that stops early if initial tests find zero deviations. Which method fits best?',
    answer: 'Stop-or-go sequential sampling',
    distractors: [
      'Fraud-oriented discovery sampling',
      'Dollar-weighted monetary unit sampling',
      'Unstratified classical variable sampling',
    ],
    rationale: 'Stop-or-go (sequential) sampling minimizes testing effort when very low error rates are expected by allowing the auditor to stop after an initial clean stage or expand if deviations appear.',
    wrongReasons: [
      'Discovery sampling is designed to uncover at least one critical fraud or severe irregularity rather than optimizing small sample efficiency on highly reliable controls.',
      'Monetary unit sampling targets substantive dollar overstatements inside financial accounts rather than minimizing binary compliance tests on firewall logs.',
      'Classical variable sampling estimates monetary account totals across variable dollar distributions rather than stopping early on low-error control checks.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'cisa-p1-audit-process-governance', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'An internal auditor suspects phantom vendor kickbacks inside a 50,000-invoice database and needs a sampling plan providing 95% confidence of uncovering at least one fraudulent entry if the irregularity exceeds 1%. Which technique applies?',
    answer: 'Discovery sampling',
    distractors: [
      'Stop-or-go sequential sampling',
      'Classical ratio estimation sampling',
      'Haphazard judgmental block sampling',
    ],
    rationale: 'Discovery sampling is a specialized form of attribute sampling tailored to detect rare, high-impact events such as fraud or regulatory breaches where locating even a single occurrence triggers escalation.',
    wrongReasons: [
      'Stop-or-go sampling focuses on reducing sample sizes when confirming strong routine controls rather than guaranteeing high probability of catching a single fraud instance.',
      'Ratio estimation projects total monetary misstatements across financial balances rather than targeting a binary zero-tolerance fraud trigger.',
      'Haphazard block sampling lacks statistical probability rigor and cannot deliver a mathematically valid 95% detection confidence level.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'cisa-p1-audit-process-governance', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'Using Monetary Unit Sampling on a $2,000,000 cloud software asset ledger with a Reliability Factor of 3.0 and Tolerable Misstatement of $50,000, what is the required sample size?',
    answer: '120 items',
    distractors: [
      '60 items',
      '100 items',
      '150 items',
    ],
    rationale: 'Under MUS, sample size n = (Book Value × Reliability Factor) / Tolerable Misstatement = ($2,000,000 × 3.0) / $50,000 = $6,000,000 / $50,000 = 120 items.',
    wrongReasons: [
      'Selecting 60 items reflects a $100,000 tolerable misstatement or half the required reliability factor, leaving insufficient statistical assurance.',
      'A sample of 100 items understates the required size by 20 selections and fails to satisfy the 3.0 reliability confidence parameter.',
      'Pulling 150 items corresponds to a tighter $40,000 tolerable misstatement threshold rather than the specified $50,000 figure.',
    ],
    mathCheck: () => {
      if (musSampleSize(2000000, 3.0, 50000) !== 120) throw new Error('MUS n=120 mismatch');
    },
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'cisa-p1-audit-process-governance', difficulty: 'hard', cognitiveProcess: 'apply',
    prompt: 'During an MUS audit with a $25,000 sampling interval, an auditor selects a vendor receivable recorded at $10,000 book value whose verified audit value is $8,000. What is the projected misstatement for this item?',
    answer: '$5,000 (20% tainting applied to the $25,000 interval)',
    distractors: [
      '$2,000 (actual sample difference without interval projection)',
      '$4,000 (20% tainting applied to a $20,000 base)',
      '$8,000 (verified audit balance carried across the interval)',
    ],
    rationale: 'Because the $10,000 book value is smaller than the $25,000 sampling interval, compute Tainting % = ($10,000 − $8,000) / $10,000 = 20%, then multiply 20% × $25,000 = $5,000 projected misstatement.',
    wrongReasons: [
      'Recording only the $2,000 raw difference ignores the statistical projection across the full $25,000 sampling interval, which applies only when book value equals or exceeds the interval.',
      'Multiplying the 20% tainting percentage by $20,000 uses an incorrect sampling interval instead of the stated $25,000 interval.',
      'Using the $8,000 verified audit amount mistakes the legitimate remaining balance for the overstated error portion.',
    ],
    mathCheck: () => {
      const r = musProjection(10000, 8000, 25000);
      if (r.taintingPct !== 20 || r.projectedMisstatement !== 5000) throw new Error('MUS proj 5000 mismatch');
    },
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'cisa-p1-audit-process-governance', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'In an MUS test with a $25,000 sampling interval, a selected server hardware invoice carries a $30,000 book value and a $27,000 audited value. What projected misstatement should the auditor record for this item?',
    answer: '$3,000 (actual error because book value exceeds the sampling interval)',
    distractors: [
      '$2,500 (10% tainting multiplied by the $25,000 sampling interval)',
      '$3,600 (12% extrapolated variance across neighboring accounts)',
      '$25,000 (full interval charge whenever book value exceeds interval)',
    ],
    rationale: 'When a sampled item’s book value ($30,000) equals or exceeds the sampling interval ($25,000), the item was guaranteed selection (100% examined), so its actual misstatement ($3,000) is NOT projected further.',
    wrongReasons: [
      'Applying tainting percentage multiplication to an item larger than the sampling interval improperly shrinks its actual $3,000 error down to $2,500.',
      'Extrapolating an extra percentage onto a 100%-selected top-stratum item double-counts misstatement that represents only that single invoice.',
      'Charging the entire $25,000 interval applies only to a 100%-tainted zero-value item smaller than the interval, not a $3,000 partial adjustment.',
    ],
    mathCheck: () => {
      if (musProjection(30000, 27000, 25000).projectedMisstatement !== 3000) throw new Error('MUS top stratum 3000 mismatch');
    },
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'cisa-p1-audit-process-governance', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'Why is Monetary Unit Sampling (MUS) poorly suited when an IS auditor’s primary goal is detecting understated liabilities or omitted zero-dollar vendor balances?',
    answer: 'Selection probability scales with recorded balance, missing unrecorded or tiny items',
    distractors: [
      'MUS software cannot process populations exceeding ten thousand invoice rows',
      'MUS requires exact knowledge of population standard deviation before selection',
      'MUS restricts auditors to testing qualitative compliance pass-fail attributes',
    ],
    rationale: 'Because MUS selects each recorded dollar with equal probability, zero-balance accounts have zero probability of selection and understated balances have artificially reduced odds of being picked.',
    wrongReasons: [
      'Modern generalized audit software executes MUS effortlessly across millions of ERP records without any ten-thousand-row population limit.',
      'Unlike classical variable sampling, a major convenience of MUS is that it does NOT require estimating population standard deviation upfront.',
      'Monetary unit sampling is a substantive dollar-estimation technique rather than a binary pass-fail compliance attribute method.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'cisa-p1-audit-process-governance', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'An auditor pulls a compliance sample of 120 privileged access approvals against a 5% tolerable deviation rate and discovers 6 unapproved accounts. What is the sample exception rate, and what follows when sampling risk allowance is added?',
    answer: '5.0% rate; adding statistical precision pushes the upper bound above tolerable',
    distractors: [
      '2.0% sample rate; control operates cleanly within acceptable limits',
      '5.0% sample rate; matching tolerable rate confirms full control reliance',
      '6.0% sample rate; auditor may lower substantive testing across the system',
    ],
    rationale: 'Six exceptions in 120 items equals a 5.0% sample deviation rate; once the statistical allowance for sampling risk is added, the Upper Deviation Rate exceeds 5%, so the auditor cannot rely on the control.',
    wrongReasons: [
      'Dividing 6 exceptions by 120 yields 5.0% rather than 2.0%, so concluding the control operates cleanly rests on an arithmetic miscalculation.',
      'Even when the point sample rate equals the 5% tolerable rate, adding sampling risk allowance pushes the upper confidence bound above 5%, precluding control reliance.',
      'Six out of 120 is 5.0% rather than 6.0%, and high deviation rates force expanded—rather than reduced—substantive testing.',
    ],
    mathCheck: () => {
      if (attributeExceptionRate(6, 120) !== 5) throw new Error('Attr 6/120=5% mismatch');
    },
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'cisa-p1-audit-process-governance', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'In audit sampling, what is the practical difference between the Risk of Assessing Control Risk Too Low (Beta Risk) and the Risk of Assessing Control Risk Too High (Alpha Risk)?',
    answer: 'Too low threatens audit effectiveness; too high reduces audit efficiency',
    distractors: [
      'Too low reduces audit efficiency; too high threatens audit effectiveness',
      'Too low increases fieldwork hours; too high produces false clean opinions',
      'Too low affects only substantive tests; too high affects only fraud reviews',
    ],
    rationale: 'Assessing control risk too low (Beta / Type II risk) leads to over-reliance on broken controls and an erroneous audit opinion (effectiveness failure), whereas assessing too high (Alpha / Type I risk) merely causes extra testing (efficiency loss).',
    wrongReasons: [
      'Reversing the two risks misidentifies the far more dangerous error: Beta risk impairs audit effectiveness, while Alpha risk causes avoidable extra work.',
      'Over-reliance from Beta risk cuts testing prematurely and risks false clean opinions, whereas Alpha risk—not Beta risk—drives unnecessary fieldwork hours.',
      'Both Alpha and Beta sampling risks apply directly to compliance testing of internal controls as well as analogous acceptance/rejection risks in substantive sampling.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'cisa-p1-audit-process-governance', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'When designing a statistical sample for compliance testing, what happens to required sample size if the auditor raises the desired Confidence Level from 90% to 95% while holding other factors constant?',
    answer: 'Required sample size increases',
    distractors: [
      'Required sample size decreases proportionally',
      'Required sample size stays unchanged across populations',
      'Required sample size drops to a fixed ten-item check',
    ],
    rationale: 'Confidence level and sample size move in the same direct relationship: demanding higher statistical certainty (95% instead of 90%) requires examining more records.',
    wrongReasons: [
      'Decreasing sample size reduces statistical certainty rather than providing the tighter assurance margin demanded by a 95% confidence level.',
      'Sample size responds directly to confidence level, tolerable error rate, and expected error rate rather than staying constant across parameter shifts.',
      'A fixed ten-item check is a non-statistical arbitrary rule that fails to scale mathematically with higher statistical confidence targets.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'cisa-p1-audit-process-governance', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'Conversely, what happens to required statistical sample size if an auditor increases the Tolerable Deviation Rate (accepting a wider error tolerance) while keeping confidence level and expected error constant?',
    answer: 'Required sample size decreases',
    distractors: [
      'Required sample size increases sharply',
      'Required sample size doubles automatically',
      'Required sample size equals population size',
    ],
    rationale: 'Tolerable Deviation Rate has an inverse relationship with sample size: allowing a wider tolerable error margin requires fewer sampled items to confirm whether the population stays beneath that ceiling.',
    wrongReasons: [
      'Tightening—not widening—the tolerable error margin forces larger sample sizes to achieve sharper estimation precision during defensible sample-size sizing and deviation evaluation.',
      'Doubling sample counts occurs when precision demands become stricter, the exact opposite of expanding tolerable deviation thresholds.',
      'Testing 100% of the population is reserved for extreme zero-tolerance or automated CAATs scenarios rather than relaxed deviation allowances.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'cisa-p1-audit-process-governance', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A $5,000,000 cloud licensing ledger is audited using Monetary Unit Sampling with a calculated sample size of 100 items. What is the exact MUS sampling interval?',
    answer: '$50,000',
    distractors: [
      '$25,000',
      '$100,000',
      '$500,000',
    ],
    rationale: 'The MUS sampling interval equals Population Book Value divided by Sample Size: $5,000,000 / 100 = $50,000, selecting every 50,000th cumulative dollar.',
    wrongReasons: [
      'A $25,000 sampling interval corresponds to a 200-item sample across the $5,000,000 ledger rather than the specified 100-item sample.',
      'A $100,000 sampling interval yields only 50 selections across a $5,000,000 population, cutting planned coverage in half.',
      'Using a $500,000 interval selects merely 10 items from the ledger, falling far short of the required 100-item sample.',
    ],
    mathCheck: () => {
      if (musSamplingInterval(5000000, 100) !== 50000) throw new Error('MUS interval 50k mismatch');
    },
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'cisa-p1-audit-process-governance', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'Before drawing a systematic sample (selecting every 50th invoice) from a payroll export sorted chronologically by pay-period, what risk must the auditor inspect to prevent biased selection?',
    answer: 'Hidden periodic pattern aligning with the fixed numeric interval',
    distractors: [
      'Inability to recalculate total population dollar sums with software',
      'Loss of read-only access to the original ERP production database',
      'Mandatory switch from statistical sampling to oral interviews',
    ],
    rationale: 'Systematic selection requires a random starting point and checking that the population does not exhibit a repeating cyclic pattern matching the interval (e.g., every 50th record always belonging to one branch).',
    wrongReasons: [
      'Systematic intervals do not affect the ability of spreadsheet or audit software to total population dollar balances accurately.',
      'Drawing a sample from an exported file operates offline and has no effect on live production database access permissions.',
      'Detecting cyclic bias simply calls for randomizing order or switching to true random number generation rather than abandoning statistical sampling.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'cisa-p1-audit-process-governance', difficulty: 'hard', cognitiveProcess: 'evaluate',
    prompt: 'When auditing a population of 12,000 cloud vendor invoices where 35 invoices account for 70% of total dollar spend and 11,965 small invoices account for 30%, which sampling enhancement maximizes efficiency and precision?',
    answer: 'Stratified sampling isolating high-value invoices for 100% testing',
    distractors: [
      'Unstratified haphazard selection drawn strictly from recent invoices',
      'Simple attribute sampling measuring invoice formatting errors only',
      'Discovery sampling stopping after inspecting the first five small bills',
    ],
    rationale: 'Stratification divides a heterogeneous population into homogeneous dollar tiers—allowing 100% verification of the 35 massive invoices while sampling the remaining low-value stratum efficiently with smaller variance.',
    wrongReasons: [
      'Haphazard selection from recent entries introduces severe recency bias and risks missing major high-dollar misstatements earlier in the year.',
      'Attribute sampling focuses on binary formatting compliance rather than validating monetary accuracy across heavily skewed invoice totals.',
      'Halting after five tiny invoices leaves 70% of total monetary exposure completely untested and cannot support substantive conclusions.',
    ],
  },

  // ==================== DOMAIN 1: TOPIC 1.4 — Audit Evidence, CAATs/GAS, Continuous Auditing, CSA & Reporting/Follow-Up (15 items) ====================
  {
    unit: 1, topicId: '1.4', practiceId: 'cisa-p1-audit-process-governance', difficulty: 'easy', cognitiveProcess: 'understand',
    prompt: 'An IS auditor gathers four pieces of evidence regarding whether quarterly database backup restores succeeded. Which artifact carries the highest inherent evidentiary reliability?',
    answer: 'Direct independent observation of a live restore to an isolated test server',
    distractors: [
      'Signed email from the database manager affirming tests ran smoothly',
      'Internal wiki page edited manually by junior backup operators',
      'Verbal confirmation collected during the opening entrance meeting',
    ],
    rationale: 'Direct personal observation and reperformance by the independent auditor rank at the top of the evidence reliability hierarchy because they eliminate intermediary manipulation or misreporting.',
    wrongReasons: [
      'Internal management emails represent client representations that can be inaccurate or biased unless corroborated by direct testing or immutable system evidence.',
      'Manually edited internal wiki logs lack tamper resistance and can be altered retroactively by operations personnel seeking a clean audit.',
      'Oral statements gathered during interviews rank lowest in evidentiary reliability and must be backed by objective documentary or observed proof.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'cisa-p1-audit-process-governance', difficulty: 'easy', cognitiveProcess: 'remember',
    prompt: 'Which Computer-Assisted Assurance Technique (CAAT) lets an examiner independently query 100% of an ERP vendor table for duplicate payments and Benford’s Law anomalies without relying on client programmers?',
    answer: 'Generalized Audit Software (GAS)',
    distractors: [
      'Integrated Test Facility (ITF)',
      'Control Self-Assessment (CSA)',
      'Enterprise Service Bus (ESB)',
    ],
    rationale: 'Generalized Audit Software (such as ACL or IDEA) empowers auditors to independently extract, join, filter, stratify, and test 100% of data files without depending on auditee developers to write queries.',
    wrongReasons: [
      'An Integrated Test Facility injects synthetic dummy transactions into a live production environment rather than performing offline full-population file analytics.',
      'Control Self-Assessment relies on facilitated business-owner workshops rather than automated full-population transaction extraction and fraud analytics.',
      'An Enterprise Service Bus is production integration middleware for routing application messages rather than an independent auditor data-analysis tool.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'cisa-p1-audit-process-governance', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'To audit a live high-volume insurance claims engine continuously without waiting for offline copies, an auditor establishes a fictitious policyholder entity inside production to process test claims alongside real ones. Which CAAT is this, and what key risk must be controlled?',
    answer: 'Integrated Test Facility (ITF); dummy entries must be purged from live reports',
    distractors: [
      'Generalized Audit Software (GAS); scripts must overwrite live database indexes',
      'Snapshot audit tagging; logs must replace nightly full storage backups',
      'Parallel simulation; test claims must be billed to real customer accounts',
    ],
    rationale: 'An Integrated Test Facility (ITF) tests live production logic continuously using a dummy entity, requiring strict controls to strip or reverse synthetic test entries so they never corrupt real financial statements or payouts.',
    wrongReasons: [
      'Generalized Audit Software analyzes read-only exported files offline rather than creating live fictitious entities inside active production databases.',
      'Snapshot techniques capture memory or data states at specific trigger points rather than running dummy entities, and never substitute for backup policies.',
      'Parallel simulation runs live transaction data through an independent auditor-written program offline rather than injecting dummy transactions into production.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'cisa-p1-audit-process-governance', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'How does Parallel Simulation verify the accuracy of a complex production payroll tax calculation engine?',
    answer: 'Processes real production input data through an independent auditor-built program',
    distractors: [
      'Injects synthetic test payroll records directly into live production bank runs',
      'Interviews payroll supervisors to verify tax tables were updated on time',
      'Copies production source code into a test folder without running transactions',
    ],
    rationale: 'Parallel simulation feeds actual production transaction inputs through an independently written auditor model and compares the resulting outputs against the live system’s outputs to detect logic flaws or unauthorized code changes.',
    wrongReasons: [
      'Feeding dummy transactions directly into live production processing describes an Integrated Test Facility (ITF) rather than offline Parallel Simulation.',
      'Interviewing payroll managers gathers weak oral evidence rather than independently recomputing production tax outputs through parallel software logic.',
      'Inspecting source code statically without executing real inputs constitutes code review rather than parallel output simulation.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'cisa-p1-audit-process-governance', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'An organization rolls out a structured Control Self-Assessment (CSA) workshop program across all twelve business units. What is the most important limitation the Chief Audit Executive must communicate to the Audit Committee?',
    answer: 'CSA increases risk ownership but cannot substitute for independent IT audits',
    distractors: [
      'CSA eliminates management responsibility for fixing discovered control gaps',
      'CSA prevents external regulators from requesting SOC 2 assurance reports',
      'CSA requires replacing all internal auditors with third-party consultants',
    ],
    rationale: 'Control Self-Assessment engages process owners to spot weaknesses early and strengthen control awareness, yet lacks true independence and therefore complements—never replaces—independent audit verification.',
    wrongReasons: [
      'Control Self-Assessment actively reinforces business-owner accountability for control health and remediation rather than removing management responsibility.',
      'Internal self-assessment workshops do not shield an enterprise from regulatory inquiries or external third-party assurance requirements.',
      'Internal auditors typically serve as objective workshop facilitators in CSA programs rather than being eliminated or outsourced.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'cisa-p1-audit-process-governance', difficulty: 'easy', cognitiveProcess: 'remember',
    prompt: 'What is the primary purpose of conducting a formal Exit (Closing) Conference with auditee management before issuing the final IT audit report?',
    answer: 'Confirm factual accuracy of findings and obtain realistic remediation dates',
    distractors: [
      'Allow IT management to delete high-risk findings from the final report',
      'Begin initial scoping interviews and request preliminary system inventories',
      'Conduct anonymous employee whistleblowing surveys across the help desk',
    ],
    rationale: 'The Exit Conference validates factual accuracy with management to prevent factual errors, discusses root causes and recommendations, and captures management’s formal action plans and target completion dates.',
    wrongReasons: [
      'Management may clarify factual misunderstandings, yet cannot suppress validated high-risk findings or dictate the auditor’s independent opinion.',
      'Gathering initial inventories and scoping interviews takes place during the opening entrance conference and planning stage rather than at audit closure.',
      'Confidential whistleblowing channels operate continuously across the enterprise rather than serving as the purpose of the management exit meeting.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'cisa-p1-audit-process-governance', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'Six months after an audit report flagged weak database encryption with an agreed 90-day remediation deadline, management emails stating the fix is done. What must the IS auditor do before closing the finding?',
    answer: 'Perform independent follow-up testing to verify actual corrective effectiveness',
    distractors: [
      'Close the finding immediately based on the signed management email response',
      'Wait until the next three-year audit cycle before checking the database',
      'Reclassify the finding as accepted risk without informing the Audit Committee',
    ],
    rationale: 'ISACA standards mandate formal Audit Follow-Up: auditors must gather independent objective evidence verifying that corrective actions were actually implemented and work effectively before closing high-risk findings.',
    wrongReasons: [
      'Management assertions alone constitute weak evidence and cannot prove that database encryption was properly enabled across all production instances.',
      'Delaying verification for three years leaves a known critical vulnerability unverified well beyond the agreed ninety-day remediation deadline.',
      'Only senior executive leadership or the Audit Committee—not the auditor—can formally accept unresolved risk when management declines to remediate.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'cisa-p1-audit-process-governance', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'Which continuous auditing technique embeds specialized audit modules directly inside production application software to write suspicious transactions exceeding predefined thresholds into an immutable audit log?',
    answer: 'System Control Audit Review File (SCARF)',
    distractors: [
      'Generalized Audit Software (GAS)',
      'Offline Data Warehouse ETL Staging',
      'Manual Control Self-Assessment Checklist',
    ],
    rationale: 'SCARF embeds audit software hooks directly inside host production applications to continuously capture anomalous transactions or exception events into a protected audit review file for ongoing analysis.',
    wrongReasons: [
      'Generalized Audit Software runs externally on extracted static snapshots rather than embedding continuous monitoring code inside active application modules.',
      'Data warehouse ETL pipelines aggregate historical business reporting data rather than serving as an embedded continuous transaction exception monitor.',
      'Manual self-assessment checklists rely on periodic human workshops rather than real-time embedded application monitoring files.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'cisa-p1-audit-process-governance', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'During an IT audit, management refuses to remediate a high-risk unpatched legacy billing gateway, arguing replacement cost exceeds expected loss. What is the auditor’s proper action?',
    answer: 'Document management’s formal exposure acceptance and escalate to the Audit Committee',
    distractors: [
      'Patch the legacy billing gateway directly overnight to protect the firm',
      'Delete the vulnerability finding from the audit report to respect management',
      'Shut down the legacy billing server immediately using emergency admin rights',
    ],
    rationale: 'Auditors advise and report rather than override business operations; when management declines to fix a high-risk finding, the auditor documents formal executive risk acceptance and escalates the exposure to the Audit Committee.',
    wrongReasons: [
      'Directly modifying production systems violates auditor independence, breaches change management, and shifts operational ownership onto internal audit.',
      'Removing a substantiated high-risk finding conceals critical risk from board oversight and breaches professional reporting integrity.',
      'Taking unilateral production downtime actions exceeds audit authority and could cause severe unapproved business disruption.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'cisa-p1-audit-process-governance', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'To verify whether terminated employees still hold active VPN access, which CAAT procedure using Generalized Audit Software provides the most complete and reliable result?',
    answer: 'Join 100% of HR termination records against enabled VPN accounts by employee ID',
    distractors: [
      'Ask the network administrator to email a list of five recently disabled users',
      'Inspect a random sample of ten new-hire onboarding forms from last month',
      'Review the corporate VPN user manual for documented password length rules',
    ],
    rationale: 'Performing a full-population GAS join between authoritative HR termination dates and active VPN user extracts tests 100% of records independently and flags every single orphaned account.',
    wrongReasons: [
      'Asking the auditee to hand-pick five disabled accounts introduces selection bias and leaves hundreds of potentially active former-employee logins unexamined.',
      'Checking recent new-hire onboarding forms tests account creation rather than verifying timely deprovisioning of separated personnel.',
      'Reading password documentation verifies policy existence on paper rather than confirming whether terminated staff still retain active remote access.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'cisa-p1-audit-process-governance', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'What distinguishes "sufficient" audit evidence from "appropriate" (competent) audit evidence under ISACA assurance standards?',
    answer: 'Sufficiency measures proof quantity; appropriateness measures relevance and reliability',
    distractors: [
      'Sufficiency measures vendor credibility; appropriateness measures report page length',
      'Sufficiency applies to financial audits; appropriateness applies to security scans',
      'Sufficiency requires oral interviews; appropriateness requires physical inspection',
    ],
    rationale: 'Audit conclusions require both sufficiency (adequate quantity/sample coverage to persuade an informed peer) and appropriateness (quality—relevance to the audit objective and reliability of source).',
    wrongReasons: [
      'Evidence quality does not correspond to report page count, and vendor reputation is merely one small aspect of reliability rather than evidence quantity.',
      'Both sufficiency and appropriateness apply universally across financial, operational, IT general control, and cybersecurity assurance engagements.',
      'Oral interviews are weak evidence rather than a requirement for sufficiency, and many forms of electronic evidence satisfy appropriateness without physical inspection.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'cisa-p1-audit-process-governance', difficulty: 'easy', cognitiveProcess: 'understand',
    prompt: 'Why must an IT auditor maintain organized, cross-referenced, and access-controlled audit workpapers throughout an engagement?',
    answer: 'Support report conclusions, enable independent peer review, and protect sensitive evidence',
    distractors: [
      'Provide public documentation posted openly on corporate marketing websites',
      'Allow auditee administrators to edit test results prior to board distribution',
      'Eliminate the requirement to conduct follow-up checks on open findings',
    ],
    rationale: 'Workpapers form the permanent evidentiary record linking fieldwork procedures to audit conclusions, enabling supervisory quality review while safeguarding confidential client data.',
    wrongReasons: [
      'Audit workpapers contain sensitive vulnerability details and confidential records that must be strictly protected rather than published publicly.',
      'Workpapers must be locked against auditee modification to preserve integrity and independence of the assurance record.',
      'Thorough workpapers track open findings for subsequent verification rather than removing the obligation to conduct remediation follow-up.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'cisa-p1-audit-process-governance', difficulty: 'hard', cognitiveProcess: 'apply',
    prompt: 'While analyzing 200,000 automated expense reimbursements in Generalized Audit Software, an auditor runs a Benford’s Law leading-digit test. What anomaly does this statistical test specifically flag?',
    answer: 'Unusual spikes in first digits indicating fabricated or split fraudulent claims',
    distractors: [
      'Missing SSL/TLS encryption certificates on the expense portal web server',
      'Outdated operating system patches on corporate mobile expense devices',
      'Lack of formal board approval on the annual internal audit charter',
    ],
    rationale: 'Benford’s Law predicts the natural logarithmic frequency of leading digits in organic numeric datasets (1 appears ~30.1%, 9 ~4.6%); sharp deviations highlight manual fabrication or invoice splitting just below approval limits.',
    wrongReasons: [
      'Cryptographic certificate expiration is checked via PKI and network configuration scans rather than digit-distribution analytics on payment amounts.',
      'Endpoint OS patch levels are evaluated through vulnerability scanners and MDM inventories rather than numeric reimbursement patterns.',
      'Audit charter approval is verified by inspecting Board Audit Committee meeting minutes rather than statistical transaction forensics.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'cisa-p1-audit-process-governance', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'What is the primary operational benefit of implementing Continuous Auditing paired with Continuous Monitoring in high-velocity payment platforms?',
    answer: 'Detects control failures and anomalous transactions near real time rather than annually',
    distractors: [
      'Removes the need for annual independent financial statement audits',
      'Replaces change management boards with automated developer root pushes',
      'Guarantees zero network latency across distributed cloud microservices',
    ],
    rationale: 'Continuous Auditing (by audit) and Continuous Monitoring (by management) automate exception detection so control breakdowns or fraudulent wires are caught within hours instead of months later.',
    wrongReasons: [
      'Continuous automated monitoring strengthens assurance timeliness but does not replace statutory external financial audits or independent professional judgment.',
      'Automated monitoring detects unauthorized changes rather than removing governance safeguards like change approval and developer separation.',
      'Embedded continuous audit sensors add minor telemetry overhead that must be tuned carefully rather than eliminating network latency.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'cisa-p1-audit-process-governance', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'When structuring an executive IT audit finding for the Audit Committee, which five standard components make the observation actionable and defensible?',
    answer: 'Criteria, condition, cause, effect, and prioritized recommendation',
    distractors: [
      'Vendor quote, server serial number, snack budget, staff roster, and slide theme',
      'Code snippet, IP address, employee home address, salary grade, and opinion',
      'Hypothesis, rumor, verbal assurance, open guess, and generic checklist',
    ],
    rationale: 'High-impact audit findings document Criteria (the standard expected), Condition (what was found), Cause (root reason), Effect (business risk/impact), and a practical Recommendation with management action plan.',
    wrongReasons: [
      'Procurement quotes, hardware serials, and presentation formatting fail to explain the control standard, root cause, or business risk exposure.',
      'Listing raw personal employee data and isolated technical artifacts without criteria or business impact fails executive governance reporting standards.',
      'Audit findings must rest on corroborated objective evidence rather than unverified rumors, guesses, or generic unsupported checklists.',
    ],
  },

  // ==================== DOMAIN 1: TOPIC 1.5 — IT Governance: COBIT, Steering Committee, EA, IT BSC, SoD & Third-Party (15 items) ====================
  {
    unit: 1, topicId: '1.5', practiceId: 'cisa-p1-audit-process-governance', difficulty: 'easy', cognitiveProcess: 'remember',
    prompt: 'In the COBIT 2019 governance framework, which domain is reserved specifically for Board-level oversight activities distinct from executive Management domains?',
    answer: 'EDM (Evaluate, Direct, and Monitor)',
    distractors: [
      'APO (Align, Plan, and Organize)',
      'BAI (Build, Acquire, and Implement)',
      'DSS (Deliver, Service, and Support)',
    ],
    rationale: 'COBIT explicitly separates Governance—executed by the Board through the EDM (Evaluate, Direct, and Monitor) domain—from Management executed across APO, BAI, DSS, and MEA.',
    wrongReasons: [
      'Align, Plan, and Organize (APO) sits within executive management domains covering strategy execution, architecture, and budget planning rather than board governance.',
      'Build, Acquire, and Implement (BAI) covers management delivery of IT solutions, change control, and project execution rather than board direction.',
      'Deliver, Service, and Support (DSS) governs day-to-day operational service delivery, incident handling, and continuity execution under management.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'cisa-p1-audit-process-governance', difficulty: 'easy', cognitiveProcess: 'understand',
    prompt: 'What is the primary governance mission of an executive IT Steering Committee?',
    answer: 'Align IT investments and project priorities with enterprise business strategy',
    distractors: [
      'Configure daily firewall access rules and troubleshoot help-desk tickets',
      'Perform independent internal audit testing of payroll database backups',
      'Write custom application source code for upcoming quarterly product sprints',
    ],
    rationale: 'Chaired by senior business executives alongside the CIO and business unit leaders, the IT Steering Committee oversees strategic alignment, major investment approvals, portfolio prioritization, and cross-unit risk.',
    wrongReasons: [
      'Configuring firewalls and resolving support tickets are operational IT service duties handled by network engineers and service desk staff.',
      'Executing independent assurance testing belongs to the Internal Audit function reporting to the Audit Committee rather than an executive steering group.',
      'Software coding and sprint delivery are performed by engineering teams rather than cross-functional corporate steering committees.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'cisa-p1-audit-process-governance', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'How does an IT Balanced Scorecard (IT BSC) strengthen enterprise governance compared to tracking IT performance purely through annual infrastructure cost reductions?',
    answer: 'Balances corporate contribution, user orientation, operational excellence, and future readiness',
    distractors: [
      'Eliminates financial budgeting metrics so IT teams can spend without limits',
      'Focuses exclusively on server CPU utilization and raw network packet counts',
      'Replaces regulatory compliance audits with quarterly employee popularity polls',
    ],
    rationale: 'The IT Balanced Scorecard evaluates four balanced dimensions—Corporate Contribution, User Orientation, Operational Excellence, and Future Orientation—ensuring long-term innovation and value are not sacrificed for short-term cost cuts.',
    wrongReasons: [
      'Financial value and cost discipline remain integral within the Corporate Contribution perspective rather than being discarded.',
      'Measuring solely low-level hardware metrics misses customer satisfaction, business alignment, and future workforce capability under COBIT IT governance, steering oversight, and Segregation of Duties.',
      'Balanced scorecards track strategic performance metrics and never replace independent statutory or regulatory compliance audits.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'cisa-p1-audit-process-governance', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'An IS auditor maps Segregation of Duties across 5 sensitive ERP functions (Vendor Setup, PO Approval, Goods Receipt, Invoice Entry, Payment Release). How many unique pairwise role combinations must be evaluated in the SoD matrix?',
    answer: '10 pairwise combinations',
    distractors: [
      '5 pairwise combinations',
      '15 pairwise combinations',
      '25 pairwise combinations',
    ],
    rationale: 'For n distinct functions, the number of unique pairwise combinations is n(n − 1) / 2 = 5 × 4 / 2 = 10 pairs to review for incompatible duty conflicts.',
    wrongReasons: [
      'Evaluating only 5 pairs checks each function once linearly and overlooks half of the cross-functional conflict pairs inside a 5-role matrix.',
      'Fifteen pairwise combinations corresponds to a 6-function matrix (6 × 5 / 2 = 15) rather than a 5-function matrix.',
      'Multiplying 5 × 5 = 25 double-counts symmetric pairs (A+B and B+A) and includes self-pairs (A+A) that are not distinct duty combinations.',
    ],
    mathCheck: () => {
      if (sodRolePairs(5) !== 10) throw new Error('SoD 5 roles = 10 pairs mismatch');
    },
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'cisa-p1-audit-process-governance', difficulty: 'easy', cognitiveProcess: 'apply',
    prompt: 'Which combination of IT job duties represents the most severe Segregation of Duties violation inside an enterprise software production environment?',
    answer: 'Application developer holding direct write access to live operational libraries',
    distractors: [
      'Help desk analyst resetting locked user passwords with documented tickets',
      'Business analyst authoring user stories and reviewing UAT test scripts',
      'Data librarian tracking offsite encrypted backup tape vault inventory',
    ],
    rationale: 'Allowing developers to push code directly into production without an independent change migrator lets a single programmer insert and conceal unauthorized backdoors or fraudulent financial logic.',
    wrongReasons: [
      'Resetting locked passwords under ticketed identity verification is a standard help-desk operational role separated from production code deployment.',
      'Business analysts defining functional requirements and assisting user acceptance verification do not hold privileged write rights over live production binaries.',
      'Managing offsite backup tape inventory is a physical media custody duty that does not permit modifying live application logic.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'cisa-p1-audit-process-governance', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'In a three-person community bank IT shop, full Segregation of Duties between systems programming and database administration is impossible due to staffing size. Which control should the auditor require?',
    answer: 'Independent supervisory review of immutable privileged activity logs and reconciliations',
    distractors: [
      'Immediate outsourcing of the entire banking ledger regardless of budget',
      'Waiving all audit trail logging to simplify operations for the small team',
      'Sharing one generic administrator login across all three staff members',
    ],
    rationale: 'When headcount prevents strict preventive SoD, detective compensating controls—specifically independent regular review of tamper-proof privileged logs, transaction reconciliations, and dual control—reduce override risk.',
    wrongReasons: [
      'Forcing total outsourcing ignores cost-benefit proportionality when well-designed detective compensating controls can mitigate risk effectively.',
      'Turning off audit trails eliminates visibility altogether and magnifies the exact insider fraud risk created by combined duties.',
      'Shared generic administrator logins destroy individual accountability and make independent activity log reviews meaningless when auditing enterprise alignment, third-party assurance, and compensating controls.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'cisa-p1-audit-process-governance', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'What is the primary strategic benefit of maintaining a formal Enterprise Architecture (EA) blueprint such as TOGAF or Zachman across global business divisions?',
    answer: 'Aligns strategy, data, app, and tech layers while curbing redundant silos',
    distractors: [
      'Mandates that every division purchase hardware from one single vendor',
      'Eliminates the need for disaster recovery testing in regional offices',
      'Transfers system security ownership from IT teams to legal counsel',
    ],
    rationale: 'Enterprise Architecture provides an integrated roadmap across business, information, application, and infrastructure layers to eliminate duplicated shadow systems, standardize interfaces, and support agile scaling.',
    wrongReasons: [
      'Enterprise Architecture promotes open interoperable standards and portfolio coherence rather than locking divisions into a single proprietary hardware vendor.',
      'Architectural blueprints improve system standardization and resilience planning but never substitute for live disaster recovery testing.',
      'Security accountability stays with business owners and technology custodians rather than shifting onto corporate legal departments.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'cisa-p1-audit-process-governance', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'An organization outsources payroll processing to an external SaaS provider. Which assurance artifact provides the strongest evidence that the vendor’s financial processing controls operated effectively throughout the past year?',
    answer: 'Independent SOC 1 Type II report covering the full audit period',
    distractors: [
      'Vendor sales brochure highlighting global cloud datacenter awards',
      'SOC 1 Type I report attesting to control design on a single date',
      'Internal email from the vendor account executive claiming zero outages',
    ],
    rationale: 'A SOC 1 Type II report provides independent third-party testing of both control design and sustained operating effectiveness over financial reporting controls (ICFR) across a multi-month period (typically 6–12 months).',
    wrongReasons: [
      'Marketing brochures provide promotional claims with zero independent testing evidence over payroll processing controls when auditing enterprise alignment, third-party assurance, and compensating controls.',
      'A Type I report evaluates control design solely at a single snapshot date and does not prove controls operated consistently over the year.',
      'Informal emails from sales account managers represent biased vendor assertions lacking independent audit verification under COBIT IT governance, steering oversight, and Segregation of Duties.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'cisa-p1-audit-process-governance', difficulty: 'hard', cognitiveProcess: 'evaluate',
    prompt: 'While reviewing a major outsourced cloud hosting contract, an IS auditor notices the vendor refuses to include a Right-to-Audit clause or provide independent SOC 2 Type II reports. What is the greatest governance risk?',
    answer: 'Management loses visibility to verify vendor controls while retaining regulatory accountability',
    distractors: [
      'Regulatory liability transfers fully to the cloud vendor by default',
      'Internal IT staff must physically rebuild the vendor’s datacenter',
      'Network bandwidth speeds will automatically fall beneath contractual minimums',
    ],
    rationale: 'Outsourcing operational execution never transfers regulatory accountability; without Right-to-Audit provisions or independent Type II assurance reports, management cannot fulfill its governance duty to verify third-party controls.',
    wrongReasons: [
      'Data protection and financial regulations hold the contracting enterprise accountable regardless of whether a vendor refuses audit transparency.',
      'Lacking audit rights signals a contractual governance gap requiring renegotiation or vendor replacement rather than physically constructing a datacenter.',
      'Right-to-Audit terms address assurance transparency and compliance oversight rather than physical network throughput performance when auditing enterprise alignment, third-party assurance, and compensating controls.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'cisa-p1-audit-process-governance', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'Within an IT governance documentation hierarchy, how do Policies, Standards, Guidelines, and Procedures differ in authority and specificity?',
    answer: 'Policies set high-level intent, standards set mandatory rules, guidelines advise, procedures detail steps',
    distractors: [
      'Policies give step-by-step clicks, standards are optional, guidelines are mandatory laws',
      'Procedures set board strategy, policies configure routers, standards train new interns',
      'Guidelines override board policies whenever operational teams face tight launch deadlines',
    ],
    rationale: 'Policies declare executive intent, Standards specify mandatory technical baselines, Guidelines offer recommended best practices, and Procedures provide step-by-step operational instructions.',
    wrongReasons: [
      'Swapping mandatory standards with optional guidelines or putting click-level steps into board policies breaks the governance documentation hierarchy.',
      'Step-by-step procedures execute operational tasks at the lowest tier rather than setting overarching corporate board strategy.',
      'Advisory guidelines operate underneath—and can never override—mandatory board-approved policies or technical standards during Board EDM governance versus operational IT management reviews.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'cisa-p1-audit-process-governance', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'An IS auditor expands an ERP Segregation of Duties matrix from 6 sensitive functions to 7 sensitive functions. How many total unique pairwise combinations exist in the 7-function matrix?',
    answer: '21 pairwise combinations',
    distractors: [
      '15 pairwise combinations',
      '28 pairwise combinations',
      '42 pairwise combinations',
    ],
    rationale: 'Applying n(n − 1) / 2 to 7 functions gives 7 × 6 / 2 = 21 unique pairwise role combinations (an increase of 6 new pairs over the 15 pairs in a 6-function matrix).',
    wrongReasons: [
      'Fifteen pairs represents the earlier 6-function matrix before adding the seventh sensitive ERP duty when auditing enterprise alignment, third-party assurance, and compensating controls.',
      'Twenty-eight pairs corresponds to an 8-function matrix (8 × 7 / 2 = 28) rather than 7 functions.',
      'Forty-two represents ordered permutations (7 × 6) that double-count every conflict pair in both directions.',
    ],
    mathCheck: () => {
      if (sodRolePairs(7) !== 21) throw new Error('SoD 7 roles = 21 pairs mismatch');
    },
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'cisa-p1-audit-process-governance', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'When evaluating a vendor’s SOC 1 Type II report, an IS auditor notes a list of "Complementary User Entity Controls (CUECs)" inside the report. Why must the auditor inspect these items?',
    answer: 'Vendor assurance depends on the client operating its own paired safeguards',
    distractors: [
      'CUECs represent optional marketing add-ons sold separately by the vendor',
      'CUECs prove the vendor takes sole responsibility for user account provisioning',
      'CUECs automatically exempt the client from internal IT general control audits',
    ],
    rationale: 'Complementary User Entity Controls (CUECs) are safeguards the customer organization itself must operate (such as timely user termination or batch reconciliation) for the service organization’s control objectives to be achieved.',
    wrongReasons: [
      'CUECs are mandatory shared-control dependencies identified by the service auditor rather than optional commercial software upsells.',
      'Far from placing sole burden on the vendor, CUECs explicitly highlight controls that remain the customer organization’s responsibility.',
      'Auditors must actively test whether the client operates its required CUECs effectively rather than exempting the client from testing.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'cisa-p1-audit-process-governance', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'Which governance practice best detects prolonged insider fraud or embezzlement when an employee refuses to take time off for several consecutive years?',
    answer: 'Mandatory continuous vacation paired with temporary job rotation',
    distractors: [
      'Allowing unrestricted remote VPN access during personal holidays',
      'Granting annual seniority bonuses for unused paid time off balances',
      'Removing supervisor review over long-tenured department veterans',
    ],
    rationale: 'Mandatory uninterrupted vacations (e.g., 1–2 weeks) combined with job rotation force a substitute to perform the employee’s tasks, exposing ongoing manual cover-ups or unauthorized schemes.',
    wrongReasons: [
      'Letting employees log in remotely during leave enables them to keep concealing fraudulent entries while ostensibly away from the office.',
      'Rewarding employees financially for never taking leave discourages restorative breaks and inadvertently shields long-running insider schemes.',
      'Relaxing oversight on senior staff ignores the well-documented audit reality that trusted long-tenured insiders often hold the widest override access.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'cisa-p1-audit-process-governance', difficulty: 'hard', cognitiveProcess: 'evaluate',
    prompt: 'During an IT governance review, the auditor finds that business units purchase 24 overlapping SaaS analytics tools directly on corporate credit cards without CIO or security visibility. What is the root governance control weakness?',
    answer: 'Absence of centralized IT portfolio oversight and shadow IT procurement gates',
    distractors: [
      'Excessively strict enterprise architecture standards blocking all innovation',
      'Over-investment in physical biometric mantraps at corporate headquarters',
      'Use of statistical attribute sampling inside internal audit workpapers',
    ],
    rationale: 'Uncontrolled Shadow IT arises when procurement and IT Steering Committee governance gates fail to channel technology purchases through standardized architecture, security, and value reviews.',
    wrongReasons: [
      'Here the breakdown stems from missing procurement and portfolio gates rather than rigid architectural rules preventing software acquisition.',
      'Headquarters physical entry devices protect datacenter premises and do not govern decentralized corporate credit-card SaaS subscriptions.',
      'Internal audit sampling techniques measure control adherence independently and do not cause decentralized shadow software purchasing.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'cisa-p1-audit-process-governance', difficulty: 'easy', cognitiveProcess: 'understand',
    prompt: 'In an enterprise adopting the Three Lines Model of governance, which line owns day-to-day execution of IT controls and which line delivers independent assurance?',
    answer: 'First line operates daily controls; third line delivers independent audit assurance',
    distractors: [
      'Third line operates daily controls; first line delivers independent audit assurance',
      'Second line operates daily controls; external vendors hold board governance',
      'First line approves the audit charter; second line writes production code',
    ],
    rationale: 'Under the Three Lines Model, First Line (operational business/IT management) owns and executes controls, Second Line (risk/compliance/security oversight) monitors and guides, and Third Line (Internal Audit) provides independent assurance.',
    wrongReasons: [
      'Reversing the first and third lines violates core independence because internal audit cannot execute daily operational controls while auditing them.',
      'Second-line risk and compliance functions provide oversight and standards rather than running daily IT operations, and boards never outsource governance to vendors.',
      'The Board Audit Committee—not operational first-line staff—approves the audit charter, and engineering teams—not second-line risk officers—write production code.',
    ],
  },

  // ==================== DOMAIN 2: TOPIC 2.1 — Business Case, Feasibility, Benefit Realization, Portfolio & Project Risk/EVM (15 items) ====================
  {
    unit: 2, topicId: '2.1', practiceId: 'cisa-p2-acquisition-development-impl', difficulty: 'easy', cognitiveProcess: 'understand',
    prompt: 'Before the IT Steering Committee approves $4 million in capital funding for a new claims system, which document must synthesize economic ROI, strategic alignment, risks, and total cost of ownership?',
    answer: 'Formal business case',
    distractors: [
      'Detailed database normalization schema',
      'Automated nightly batch job schedule',
      'Physical datacenter rack wiring blueprint',
    ],
    rationale: 'A formal Business Case translates feasibility analysis into an executive investment justification covering strategic fit, tangible and intangible benefits, TCO, ROI/NPV, and key delivery risks.',
    wrongReasons: [
      'Relational database schemas belong to technical system design phases executed well after executive capital funding has been authorized.',
      'Nightly batch schedules govern ongoing operational execution once a completed application has already been promoted into production.',
      'Physical rack wiring blueprints detail datacenter infrastructure installation rather than justifying enterprise capital investment under executive IT Steering Committee capital investment oversight.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'cisa-p2-acquisition-development-impl', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'Halfway through a $1,200,000 ERP rollout (BAC), an IT auditor verifies Earned Value of $600,000 and Actual Cost of $500,000. What are the Cost Performance Index (CPI) and projected Estimate at Completion (EAC)?',
    answer: 'CPI = 1.20 and EAC = $1,000,000 (favorable under-budget trend)',
    distractors: [
      'CPI = 0.83 and EAC = $1,440,000 (unfavorable over-budget trend)',
      'CPI = 1.20 and EAC = $1,440,000 (unfavorable over-budget trend)',
      'CPI = 0.50 and EAC = $2,400,000 (severe cost overrun projection)',
    ],
    rationale: 'Computing CPI = EV / AC = $600,000 / $500,000 = 1.20 (> 1.0, under budget) yields EAC = BAC / CPI = $1,200,000 / 1.20 = $1,000,000 forecasted total cost.',
    wrongReasons: [
      'Inverting the formula as AC / EV gives 0.83 and falsely reports an over-budget overrun when earned value actually exceeds actual expenditure.',
      'Multiplying BAC by CPI instead of dividing ($1,200,000 × 1.20 = $1,440,000) contradicts the favorable efficiency trend shown by CPI = 1.20.',
      'Dividing EV by BAC ($600k / $1.2M = 0.50) measures percent complete rather than cost efficiency relative to actual spend.',
    ],
    mathCheck: () => {
      const m = evmMetrics(600000, 500000, 600000, 1200000);
      if (m.cpi !== 1.2 || m.eac !== 1000000) throw new Error('EVM CPI 1.2 / EAC 1M mismatch');
    },
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'cisa-p2-acquisition-development-impl', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'On a $900,000 core banking migration (BAC), the auditor calculates EV = $300,000, AC = $400,000, and PV = $300,000. How should the auditor report cost and schedule health to the Steering Committee?',
    answer: 'On schedule (SPI = 1.00) but over budget (CPI = 0.75; EAC = $1,200,000)',
    distractors: [
      'Ahead of schedule (SPI = 1.33) and under budget (CPI = 1.33; EAC = $675,000)',
      'Behind schedule (SPI = 0.75) and on budget (CPI = 1.00; EAC = $900,000)',
      'On schedule (SPI = 1.00) and on budget because AC stays below $900,000 BAC',
    ],
    rationale: 'SPI = EV / PV = $300k / $300k = 1.00 (on schedule), while CPI = EV / AC = $300k / $400k = 0.75 (over budget), projecting EAC = $900k / 0.75 = $1,200,000.',
    wrongReasons: [
      'Dividing AC by EV yields 1.33 and erroneously treats a $100,000 cost overrun as favorable under-budget performance.',
      'Swapping schedule and cost indexes misreports the exact root cause: schedule progress matches plan while actual spending has run hot.',
      'Comparing mid-project actual spend directly against total BAC ignores how little work has been completed and conceals a projected $300,000 overrun.',
    ],
    mathCheck: () => {
      const m = evmMetrics(300000, 400000, 300000, 900000);
      if (m.cpi !== 0.75 || m.spi !== 1.0 || m.eac !== 1200000) throw new Error('EVM CPI 0.75 / EAC 1.2M mismatch');
    },
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'cisa-p2-acquisition-development-impl', difficulty: 'easy', cognitiveProcess: 'remember',
    prompt: 'When auditing an IT project schedule built with the Critical Path Method (CPM), what defines tasks lying directly on the critical path?',
    answer: 'Longest dependent sequence with zero float where any delay postpones launch completion',
    distractors: [
      'Lowest-cost administrative tasks carrying several weeks of schedule slack',
      'Optional cosmetic user interface features scheduled after final launch',
      'Shortest independent tasks that can be skipped without affecting scope',
    ],
    rationale: 'The Critical Path is the longest path of dependent activities through a project network; its tasks have zero slack/float, so any slip directly pushes back the final delivery date.',
    wrongReasons: [
      'Activities possessing several weeks of float sit off the critical path and can absorb moderate delays without shifting launch dates.',
      'Post-launch cosmetic enhancements lie outside the core go-live dependency chain and do not control the release milestone.',
      'Critical path tasks are mandatory core milestones rather than optional short activities that can be dropped cleanly.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'cisa-p2-acquisition-development-impl', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'A warehouse automation system launches on time and slightly under budget, yet six months later warehouse picking speed has not improved. Which governance discipline failed to verify business value?',
    answer: 'Benefit realization management',
    distractors: [
      'Software unit code coverage analysis',
      'Automated batch hash total checking',
      'Datacenter physical HVAC calibration',
    ],
    rationale: 'Delivering software on time and on budget does not guarantee business value; Benefit Realization tracks post-implementation operational and financial outcomes against original business-case projections.',
    wrongReasons: [
      'Unit code coverage verifies isolated developer logic tests during coding rather than post-launch business productivity outcomes.',
      'Batch hash totals verify completeness of data transfers rather than confirming whether strategic warehouse efficiency goals materialized.',
      'HVAC calibration protects datacenter hardware environments rather than measuring post-implementation business ROI during IT business-case feasibility, portfolio governance, and EVM tracking.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'cisa-p2-acquisition-development-impl', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'An IT capital proposal requires $450,000 upfront investment and is projected to generate $180,000 per year in verified net operating savings. What is the simple payback period?',
    answer: '2.5 years',
    distractors: [
      '1.5 years',
      '3.5 years',
      '4.0 years',
    ],
    rationale: 'Simple Payback Period equals Initial Investment divided by Annual Net Savings: $450,000 / $180,000 = 2.5 years to recover initial capital.',
    wrongReasons: [
      'A 1.5-year payback would require $300,000 in annual net savings rather than the stated $180,000 annual cash flow.',
      'A 3.5-year payback understates annual savings as roughly $128,571 rather than using the verified $180,000 annual benefit.',
      'A 4.0-year payback corresponds to an initial outlay of $720,000 at $180,000/yr rather than $450,000.',
    ],
    mathCheck: () => {
      if (450000 / 180000 !== 2.5) throw new Error('Payback 2.5y mismatch');
    },
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'cisa-p2-acquisition-development-impl', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'During a feasibility study for replacing a legacy billing engine, engineers verify the cloud platform can handle peak load, yet fail to confirm whether staff possess cloud skills or whether licensing beats net present value targets. Which feasibility dimensions were neglected?',
    answer: 'Operational and economic feasibility',
    distractors: [
      'Technical and hardware bandwidth feasibility',
      'Physical datacenter seismic feasibility',
      'Cryptographic key length feasibility',
    ],
    rationale: 'A comprehensive feasibility study evaluates technical, economic (ROI/NPV/TCO), operational (staff readiness and workflow fit), schedule, and legal dimensions; checking peak load covered technical feasibility while neglecting operational and economic viability.',
    wrongReasons: [
      'Validating peak processing capacity specifically addressed technical infrastructure performance rather than workforce readiness or financial NPV.',
      'Seismic site analysis is a physical facility location evaluation rather than a core software acquisition feasibility pillar.',
      'Cryptographic key length choices belong to detailed security architecture design rather than executive economic and operational feasibility.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'cisa-p2-acquisition-development-impl', difficulty: 'hard', cognitiveProcess: 'evaluate',
    prompt: 'An auditor reviews a troubled analytics project where department managers repeatedly email developers directly to add unbudgeted dashboard widgets, inflating effort by 40% with zero revised approvals. What root control failed?',
    answer: 'Formal scope change approval and baseline governance',
    distractors: [
      'Automated database concurrency row locking',
      'Periodic offsite backup tape restoration testing',
      'Physical mantrap entry enforcement at headquarters',
    ],
    rationale: 'Uncontrolled scope creep occurs when informal feature requests bypass formal Change Request impact analysis, cost/schedule re-baselining, and Steering Committee or Sponsor sign-off.',
    wrongReasons: [
      'Database concurrency locking prevents simultaneous write collisions at runtime rather than stopping informal project requirement additions.',
      'Backup restoration tests verify operational disaster recoverability rather than governing software project scope baselines under executive IT Steering Committee capital investment oversight.',
      'Physical mantrap gates restrict server room entry rather than preventing unauthorized project feature requests via email.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'cisa-p2-acquisition-development-impl', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'An IS auditor checks an ERP program reporting EV = $450,000, AC = $450,000, and PV = $500,000. What do the Schedule Performance Index (SPI) and Schedule Variance (SV) indicate?',
    answer: 'SPI = 0.90 and SV = -$50,000 (behind schedule while on budget)',
    distractors: [
      'SPI = 1.11 and SV = +$50,000 (ahead of schedule while on budget)',
      'SPI = 1.00 and SV = $0 (perfectly on schedule and on budget)',
      'SPI = 0.90 and CV = -$50,000 (both behind schedule and over budget)',
    ],
    rationale: 'SPI = EV / PV = $450k / $500k = 0.90 and SV = EV − PV = −$50,000 (behind schedule), while CPI = EV / AC = $450k / $450k = 1.00 (on budget).',
    wrongReasons: [
      'Inverting PV / EV produces 1.11 and misrepresents a $50,000 schedule lag as being ahead of plan.',
      'Confusing CPI = 1.00 with SPI = 1.00 misses the $50,000 gap between earned work and planned work.',
      'Cost Variance is EV − AC = $0 rather than −$50,000, so the project is experiencing schedule slippage rather than cost overrun.',
    ],
    mathCheck: () => {
      const m = evmMetrics(450000, 450000, 500000, 1000000);
      if (m.spi !== 0.9 || m.sv !== -50000 || m.cpi !== 1.0) throw new Error('EVM SPI 0.90 / SV -50k mismatch');
    },
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'cisa-p2-acquisition-development-impl', difficulty: 'easy', cognitiveProcess: 'understand',
    prompt: 'What distinguishes IT Portfolio Management from single-project management during an enterprise governance audit?',
    answer: 'Balances multiple IT investments collectively to maximize strategic value',
    distractors: [
      'Focuses exclusively on daily coding tasks inside one sprint backlog',
      'Replaces software testing phases with automated hardware procurement',
      'Assigns all project managers directly under the internal audit charter',
    ],
    rationale: 'Portfolio Management evaluates all proposed and active IT initiatives together against strategic goals, capital constraints, risk appetite, and resource capacity to fund the highest-value mix.',
    wrongReasons: [
      'Managing daily coding tasks inside a single sprint is tactical team execution rather than enterprise portfolio optimization.',
      'Portfolio oversight governs investment prioritization and never eliminates software quality assurance or testing phases when auditing project cost efficiency, schedule variance, and benefit realization.',
      'Project managers operate within business/IT delivery management lines rather than reporting under independent internal audit.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'cisa-p2-acquisition-development-impl', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A software automation investment costs $600,000 in total and produces $900,000 in verified total benefits over three years. What is the simple Return on Investment (ROI)?',
    answer: '50%',
    distractors: [
      '33%',
      '67%',
      '150%',
    ],
    rationale: 'Simple ROI = ((Total Benefits − Total Costs) / Total Costs) × 100% = (($900,000 − $600,000) / $600,000) × 100% = ($300,000 / $600,000) × 100% = 50%.',
    wrongReasons: [
      'Dividing net gain ($300,000) by total benefits ($900,000) gives 33%, which measures profit margin rather than return on initial cost.',
      'Dividing cost by benefit ($600,000 / $900,000 = 67%) reverses the financial relationship and does not compute ROI.',
      'Computing $900,000 / $600,000 = 150% forgets to subtract the $600,000 investment cost from gross benefits in the numerator.',
    ],
    mathCheck: () => {
      if (((900000 - 600000) / 600000) * 100 !== 50) throw new Error('ROI 50% mismatch');
    },
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'cisa-p2-acquisition-development-impl', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'Why should an IS auditor examine whether a formal Project Sponsor from the business side—rather than solely an IT manager—is assigned to a major ERP replacement?',
    answer: 'Secures business ownership, funding authority, adoption, and benefit tracking',
    distractors: [
      'Allows business executives to write low-level SQL database triggers',
      'Eliminates the need for technical architecture and security reviews',
      'Transfers IT operational server maintenance onto finance clerks',
    ],
    rationale: 'An active executive business Sponsor champions organizational change, secures budget, resolves cross-functional roadblocks, and remains accountable for realizing promised business benefits.',
    wrongReasons: [
      'Executive sponsors provide strategic authority and funding governance rather than writing technical database code under executive IT Steering Committee capital investment oversight.',
      'Business sponsorship complements—and never replaces—independent security architecture and technical quality reviews during IT business-case feasibility, portfolio governance, and EVM tracking.',
      'Infrastructure administration remains with IT operations custodians rather than transferring to finance business staff when auditing project cost efficiency, schedule variance, and benefit realization.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'cisa-p2-acquisition-development-impl', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'In an IT project tracking EVM, Estimate at Completion (EAC) is projected at $1,250,000 against a Budget at Completion (BAC) of $1,000,000, with Actual Cost spent to date of $500,000. What is the Estimate to Complete (ETC)?',
    answer: '$750,000 remaining spend needed to finish the work',
    distractors: [
      '$500,000 remaining spend based solely on original BAC minus AC',
      '$250,000 total projected variance at final completion',
      '$1,250,000 total cumulative budget including sunk costs',
    ],
    rationale: 'Estimate to Complete equals projected total cost minus money already spent: ETC = EAC − AC = $1,250,000 − $500,000 = $750,000 still required to reach completion.',
    wrongReasons: [
      'Subtracting AC from the original BAC ($1,000,000 − $500,000 = $500,000) ignores poor cost efficiency and understates the cash still needed.',
      'The $250,000 figure represents Variance at Completion (BAC − EAC = −$250,000), not the remaining funds required to finish.',
      'The $1,250,000 amount is cumulative Estimate at Completion (EAC), which includes the $500,000 already spent.',
    ],
    mathCheck: () => {
      if (1250000 - 500000 !== 750000) throw new Error('ETC 750k mismatch');
    },
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'cisa-p2-acquisition-development-impl', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'When auditing a software effort estimation method that quantifies functional complexity based on user inputs, outputs, inquiries, logical files, and external interfaces independently of programming language, which technique is management using?',
    answer: 'Function Point Analysis (FPA)',
    distractors: [
      'Raw Lines of Code (LOC) counting',
      'Monetary Unit Sampling (MUS)',
      'Biometric Crossover Error rating',
    ],
    rationale: 'Function Point Analysis estimates software size and development effort from business functional deliverables (inputs, outputs, inquiries, internal files, external interfaces), enabling objective comparison across languages.',
    wrongReasons: [
      'Lines of Code counts vary wildly across programming languages and developer coding styles, making LOC poorly suited for early business-level sizing.',
      'Monetary Unit Sampling is an audit substantive testing method for financial ledgers rather than a software project sizing model.',
      'Crossover Error Rate evaluates physical biometric scanner accuracy rather than software functional complexity during IT business-case feasibility, portfolio governance, and EVM tracking.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'cisa-p2-acquisition-development-impl', difficulty: 'hard', cognitiveProcess: 'evaluate',
    prompt: 'A project manager asks the IT Steering Committee to compress a critical-path deployment schedule by six weeks using "Fast Tracking." What primary risk should the IS auditor flag?',
    answer: 'Overlapping sequential phases raises rework, integration defects, and control gaps',
    distractors: [
      'Adding parallel shifts yields zero software defects during user acceptance testing',
      'Eliminating project budgets removes all schedule dependency conflicts',
      'Fast tracking directly converts iterative Agile sprints into rigid Waterfall gates',
    ],
    rationale: 'Fast Tracking overlaps phases normally executed sequentially (such as coding before design locks), increasing rework, missed security requirements, and integration defects—whereas Crashing adds cost/resources to critical tasks.',
    wrongReasons: [
      'Compressing timelines by overlapping unfinished design and build stages increases defect risk rather than ensuring bug-free releases.',
      'Schedule compression deals with activity sequencing and staffing trade-offs rather than removing budget governance during IT business-case feasibility, portfolio governance, and EVM tracking.',
      'Fast tracking is a schedule compression technique applicable across lifecycle models rather than converting Agile into Waterfall.',
    ],
  },

  // ==================== DOMAIN 2: TOPIC 2.2 — SDLC Methodologies (Waterfall, Agile, DevSecOps, Prototyping) & Vendor RFP/Escrow (15 items) ====================
  {
    unit: 2, topicId: '2.2', practiceId: 'cisa-p2-acquisition-development-impl', difficulty: 'easy', cognitiveProcess: 'understand',
    prompt: 'When auditing a software project built with Rapid Prototyping, what is the single highest-priority internal control risk an IS auditor should inspect?',
    answer: 'Deploying an unhardened prototype directly into production without full testing or controls',
    distractors: [
      'Spending excessive months drafting rigid upfront Waterfall specification binders',
      'Preventing business end users from viewing early user interface mockups',
      'Using automated CI/CD unit tests during initial design demonstrations',
    ],
    rationale: 'Prototyping clarifies ambiguous user requirements rapidly, yet invites management pressure to push the quick-and-dirty prototype straight into live production lacking security architecture, input edits, logging, and documentation.',
    wrongReasons: [
      'Excessive upfront specification binders are a hallmark drawback of rigid Waterfall lifecycles rather than Rapid Prototyping.',
      'Rapid Prototyping actively engages business end users early with visual mockups rather than hiding interfaces from stakeholders.',
      'Running automated unit tests improves code reliability and is not the classic governance hazard of rapid prototyping.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'cisa-p2-acquisition-development-impl', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'An organization signs a Software Source-Code Escrow Agreement with a neutral third-party agent when licensing core underwriting software from a 12-person startup. Which ongoing audit check ensures this control actually works?',
    answer: 'Verify periodic updated source deposits match production versions and compile cleanly',
    distractors: [
      'Confirm the signed paper contract sits locked inside corporate legal cabinets',
      'Ask the startup CEO annually whether the company expects positive revenue',
      'Allow the vendor to keep the sole source-code archive inside its own office',
    ],
    rationale: 'An escrow contract fails during vendor bankruptcy if the deposited code is three versions obsolete or missing build libraries; auditors must confirm regular synchronized deposits and periodic build/compilation verification.',
    wrongReasons: [
      'Verifying only a signed legal agreement on paper provides zero assurance that usable, current source code actually resides in the escrow vault.',
      'Informal verbal assurances about startup solvency neither protect against sudden insolvency nor confirm escrowed code integrity.',
      'Storing source code exclusively at the vendor’s office defeats the neutral third-party escrow purpose if the vendor ceases operations.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'cisa-p2-acquisition-development-impl', difficulty: 'easy', cognitiveProcess: 'understand',
    prompt: 'Which SDLC methodology fits best when regulatory requirements are completely stable, fully documented upfront, and require formal phase-gate sign-offs before advancing?',
    answer: 'Traditional Waterfall lifecycle',
    distractors: [
      'Unstructured ad-hoc prototyping',
      'Continuous unreviewed hotfix coding',
      'Informal end-user spreadsheet building',
    ],
    rationale: 'Waterfall enforces sequential, well-documented phase gates (Requirements -> Design -> Development -> Testing -> Deployment), excelling when specifications are stable and unlikely to shift mid-project.',
    wrongReasons: [
      'Ad-hoc prototyping suits unclear, rapidly changing user interfaces rather than stable, heavily documented regulatory specifications.',
      'Unreviewed hotfix coding bypasses formal architecture and change gates altogether, violating disciplined lifecycle governance across Waterfall, Agile, DevSecOps, and vendor procurement lifecycle audits.',
      'End-user spreadsheet development lacks formal lifecycle engineering, version control, and enterprise phase-gate assurance when verifying pre-weighted RFP scoring, code escrow, and SDLC controls.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'cisa-p2-acquisition-development-impl', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'While auditing an enterprise Agile/Scrum engineering organization, which control gap is most commonly discovered by IS auditors compared to traditional Waterfall teams?',
    answer: 'Sparse formal documentation and skipped security requirements across fast sprints',
    distractors: [
      'Complete inability to adapt requirements until after multi-year launch',
      'Zero interaction between product owners and software developers',
      'Mandatory two-year freeze on all customer feedback demonstrations',
    ],
    rationale: 'Agile accelerates iterative delivery and stakeholder feedback, but teams frequently under-document architectural decisions, defer security stories from the Definition of Done, and bypass formal change traceability.',
    wrongReasons: [
      'Inability to adjust requirements mid-flight is a well-known limitation of rigid Waterfall rather than iterative Agile sprints.',
      'Scrum embeds the Product Owner continuously with developers during sprint planning, reviews, and backlog refinement.',
      'Agile conducts frequent sprint reviews to capture stakeholder feedback every few weeks rather than freezing customer input.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'cisa-p2-acquisition-development-impl', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'In auditing a DevSecOps CI/CD pipeline, how can an enterprise preserve Segregation of Duties while still deploying microservices multiple times per day?',
    answer: 'Require peer pull-request reviews, automated CI/CD gates, and service accounts',
    distractors: [
      'Grant every developer direct SSH root credentials on production containers',
      'Require manual paper signatures delivered physically before each container push',
      'Disable automated vulnerability scanning so builds finish under ten seconds',
    ],
    rationale: 'DevSecOps preserves SoD at high velocity by blocking direct developer production access, requiring independent peer code review, enforcing automated SAST/SCA/policy gates, and delegating live deployment strictly to audited CI/CD service accounts.',
    wrongReasons: [
      'Giving developers live production SSH root access completely breaks Segregation of Duties and permits unlogged, unauthorized code changes.',
      'Manual physical paper sign-offs destroy DevSecOps velocity and encourage teams to invent shadow workarounds outside change control.',
      'Disabling automated security gates sacrifices vulnerability detection and lets high-severity flaws ship directly into production.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'cisa-p2-acquisition-development-impl', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'When auditing a competitive Request for Proposal (RFP) process for an enterprise HR platform, what key control ensures fair, objective vendor selection free from bias?',
    answer: 'Establish and lock weighted evaluation criteria prior to issuing the RFP or opening bids',
    distractors: [
      'Adjust scoring weights after reading bids so the preferred incumbent wins',
      'Allow the lowest-priced bidder to draft technical security requirements',
      'Skip independent reference checks whenever vendor demos appear polished',
    ],
    rationale: 'Defining and freezing objective weighted scoring criteria (functionality, security, TCO, vendor viability, SLA terms) before bids arrive prevents post-hoc bias and manipulation of procurement awards.',
    wrongReasons: [
      'Changing evaluation weights after reviewing vendor proposals compromises procurement integrity and creates severe vendor favoritism or bribery risk.',
      'Letting a bidder author technical requirements tailors specifications unfairly and creates an acute procurement conflict of interest.',
      'Polished sales demonstrations frequently mask operational weaknesses, making independent customer references and due diligence indispensable.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'cisa-p2-acquisition-development-impl', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'During which phase of the Software Development Lifecycle (SDLC) is correcting a missing authentication or encryption requirement least expensive and most effective?',
    answer: 'Requirements definition and architectural design stage',
    distractors: [
      'Post-implementation maintenance after production breach',
      'Final user acceptance testing right before go-live',
      'Production data conversion weekend cutover',
    ],
    rationale: 'Identifying and embedding security and audit controls during Requirements and Design costs a tiny fraction of re-architecting live production systems or remediating post-launch breaches.',
    wrongReasons: [
      'Fixing architectural security flaws after a production breach incurs massive rework, incident response, legal penalties, and reputational damage.',
      'Discovering missing core controls during final UAT forces expensive code rewrites and painful launch delays right before cutover.',
      'Weekend go-live cutover leaves zero room for foundational security re-engineering without aborting deployment during structured systems acquisition and change traceability reviews.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'cisa-p2-acquisition-development-impl', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'What is the primary goal of auditing a Requirements Traceability Matrix (RTM) during an ERP development engagement?',
    answer: 'Verify approved business and security specs map through design, build, and test',
    distractors: [
      'Track physical serial numbers of datacenter cooling fans and power cables',
      'Record daily employee attendance timestamps across regional retail branches',
      'Measure raw internet latency between public cloud availability zones',
    ],
    rationale: 'A Requirements Traceability Matrix links every approved functional, regulatory, and security requirement forward to design modules and test cases—proving nothing critical was dropped and no unauthorized features snuck in.',
    wrongReasons: [
      'Physical cooling and power hardware serials belong to a datacenter asset inventory or CMDB rather than a software requirements matrix.',
      'Employee branch attendance logs belong to HR timekeeping systems rather than software development traceability artifacts.',
      'Cloud inter-zone latency metrics belong to network performance telemetry rather than SDLC requirement-to-test mapping across Waterfall, Agile, DevSecOps, and vendor procurement lifecycle audits.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'cisa-p2-acquisition-development-impl', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'A business team chooses to purchase a Commercial Off-The-Shelf (COTS) payroll package and requests heavy custom modifications to its core source code. What major lifecycle risk should the IS auditor highlight?',
    answer: 'Custom software code breaks vendor upgrade paths and inflates long-term maintenance costs',
    distractors: [
      'Vendor software licenses automatically become free once source code is altered',
      'Custom modifications eliminate the requirement for user acceptance testing',
      'Altering vendor code removes all payroll tax regulatory obligations',
    ],
    rationale: 'Heavily customizing COTS core code voids standard support, complicates security patching, and forces costly re-testing or rework on every future vendor release—favoring configuration over customization.',
    wrongReasons: [
      'Modifying commercial source code typically increases licensing or professional services fees rather than making software free.',
      'Customizing core payroll calculations increases defect exposure and demands even more thorough regression and user acceptance testing.',
      'Statutory tax accuracy and regulatory compliance stay firmly with the employer regardless of code modifications.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'cisa-p2-acquisition-development-impl', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'In an Agile Scrum audit, which governance artifact ensures that security testing, peer review, and audit logging are completed before any user story is considered releasable?',
    answer: 'Formal Definition of Done (DoD) with embedded control gates',
    distractors: [
      'Informal daily stand-up verbal conversation notes',
      'Unprioritized wish-list ideas stored outside the backlog',
      'Post-project celebratory lunch budget schedule',
    ],
    rationale: 'Embedding mandatory code review, SAST/SCA scans, unit tests, and audit logging criteria directly into the Scrum Definition of Done ensures security controls are enforced consistently on every sprint increment.',
    wrongReasons: [
      'Daily stand-ups synchronize short-term blockers verbally and do not establish enforceable release quality gates across Waterfall, Agile, DevSecOps, and vendor procurement lifecycle audits.',
      'Unprioritized ideas outside the backlog have no binding governance impact on sprint completion or production readiness.',
      'Administrative team event budgets have zero relationship to engineering quality or security assurance standards during structured systems acquisition and change traceability reviews.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'cisa-p2-acquisition-development-impl', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'What is the primary control benefit of implementing a centralized Version Control and Software Configuration Management (SCM) repository during development?',
    answer: 'Blocks unauthorized overwrites, tracks code authors, and supports rollback',
    distractors: [
      'Automatically validates business case ROI metrics before funding approval',
      'Replaces network perimeter firewalls across production cloud subnets',
      'Eliminates the need for separate staging and production servers',
    ],
    rationale: 'Software Configuration Management maintains immutable commit history, author attribution, branch access controls, and tagged release baselines so unapproved code changes are detected and faulty builds can roll back safely.',
    wrongReasons: [
      'Business case ROI analysis belongs to executive portfolio feasibility rather than source-code version repositories when verifying pre-weighted RFP scoring, code escrow, and SDLC controls.',
      'Source repositories govern code integrity during development and never replace runtime network perimeter firewalls during structured systems acquisition and change traceability reviews.',
      'Maintaining distinct dev, test, and production environments remains essential even when code is stored in version control.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'cisa-p2-acquisition-development-impl', difficulty: 'hard', cognitiveProcess: 'evaluate',
    prompt: 'During an IT acquisition audit of a third-party SaaS contract, which contractual clause is most critical to protect the organization against vendor lock-out if the relationship terminates?',
    answer: 'Explicit exit assistance and structured data export format obligations',
    distractors: [
      'Automatic multi-year renewal clause without notice review',
      'Prohibition on customer penetration testing or assurance reviews',
      'Waiver holding the vendor harmless for all data corruption events',
    ],
    rationale: 'Exit-assistance clauses requiring transition cooperation and standardized, machine-readable data export formats prevent operational paralysis and vendor lock-out upon contract expiration or termination.',
    wrongReasons: [
      'Automatic multi-year renewals lock the buyer into unfavorable terms rather than ensuring smooth migration off the platform.',
      'Banning security assurance reviews blinds management to vendor control failures instead of facilitating safe transition.',
      'Broad liability waivers leave the buyer absorbing losses from vendor negligence rather than guaranteeing orderly data return.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'cisa-p2-acquisition-development-impl', difficulty: 'easy', cognitiveProcess: 'remember',
    prompt: 'Which SDLC model explicitly structures iterative development cycles around continuous risk analysis at the start of every loop—making it well suited for large, high-risk, novel engineering efforts?',
    answer: 'Spiral lifecycle',
    distractors: [
      'Linear single-pass Waterfall',
      'Direct plunge conversion',
      'Static batch processing',
    ],
    rationale: 'Barry Boehm’s Spiral model combines iterative prototyping with explicit, structured risk evaluation in every quadrant cycle so high-risk uncertainties are resolved before committing full build costs.',
    wrongReasons: [
      'Single-pass Waterfall defers validation until late stages and lacks iterative risk-assessment loops at each phase.',
      'Direct plunge conversion is a go-live changeover method rather than an iterative risk-driven development lifecycle.',
      'Batch processing describes operational transaction execution rather than a software engineering lifecycle model during structured systems acquisition and change traceability reviews.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'cisa-p2-acquisition-development-impl', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'When auditing "End-User Computing" (EUC) spreadsheets used by finance analysts to calculate quarterly revenue reserves, what primary risk should the IS auditor target?',
    answer: 'Missing version control, formula testing, access limits, and change logs',
    distractors: [
      'Excessive expenditure on enterprise mainframe cooling systems',
      'Overly strict separation between spreadsheet authors and reviewers',
      'Mandatory cryptographic hardware security module integration',
    ],
    rationale: 'Critical EUC spreadsheets routinely bypass SDLC controls—exposing financial reporting to silent broken formulas, untracked manual overwrites, missing backups, and zero peer validation.',
    wrongReasons: [
      'Mainframe cooling costs pertain to legacy datacenter facilities rather than decentralized desktop financial spreadsheets when verifying pre-weighted RFP scoring, code escrow, and SDLC controls.',
      'End-user spreadsheets typically suffer from too little—not excessive—segregation between author and independent reviewer during structured systems acquisition and change traceability reviews.',
      'Desktop spreadsheets rarely mandate HSM integration; their core audit weakness is informal change and formula integrity control.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'cisa-p2-acquisition-development-impl', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'Why must an IS auditor verify that a "Make vs. Buy" analysis includes hidden Total Cost of Ownership (TCO) elements beyond initial software purchase price?',
    answer: 'Setup, customization, training, hosting, and support often exceed license fees',
    distractors: [
      'Initial license fees represent 100% of five-year application lifecycle spend',
      'Custom in-house software requires zero ongoing security patching or staffing',
      'Regulatory privacy rules apply only to bought software and not custom builds',
    ],
    rationale: 'Accurate Make vs. Buy decisions evaluate full multi-year TCO—including integration, data conversion, staff training, cloud hosting, upgrades, and support—which routinely dwarf the sticker license price.',
    wrongReasons: [
      'Upfront licensing is frequently a minor fraction of total five-year ownership cost once operations, upgrades, and support are tallied.',
      'Custom in-house applications demand continuous developer staffing, security patching, and infrastructure upkeep throughout their life.',
      'Statutory privacy and audit rules apply equally to homegrown software and commercial vendor products when verifying pre-weighted RFP scoring, code escrow, and SDLC controls.',
    ],
  },

  // ==================== DOMAIN 2: TOPIC 2.3 — Application Controls: Input, Processing & Output (15 items) ====================
  {
    unit: 2, topicId: '2.3', practiceId: 'cisa-p2-acquisition-development-impl', difficulty: 'easy', cognitiveProcess: 'apply',
    prompt: 'A data-entry clerk accidentally swaps two adjacent numerals in a nine-character customer account number while keying a wire transfer. Which automated input edit check is specifically engineered to catch this transposition error?',
    answer: 'Check digit verification',
    distractors: [
      'Numeric field length check',
      'Upper limit threshold check',
      'Mandatory completeness check',
    ],
    rationale: 'A Check Digit (such as Mod-10/Luhn or Mod-11) appends a mathematically calculated digit to an identifier so single-digit typos and adjacent digit transpositions fail validation immediately.',
    wrongReasons: [
      'A field length check confirms only that nine characters were typed and will accept a transposed nine-digit number without warning.',
      'A limit check tests whether a value exceeds one single upper or lower boundary rather than verifying internal digit order.',
      'A completeness check ensures the account field is not blank, yet cannot tell whether valid digits were swapped during typing.',
    ],
    mathCheck: () => {
      if ((84 - 48) % 9 !== 0 || (10 - (18 % 10)) % 10 !== 2) throw new Error('Check digit / transposition math mismatch');
    },
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'cisa-p2-acquisition-development-impl', difficulty: 'easy', cognitiveProcess: 'understand',
    prompt: 'How does a Range Check differ from a Limit Check inside an automated application input validation module?',
    answer: 'Range tests both lower and upper bounds; limit tests only one single bound',
    distractors: [
      'Range checks alphabetic text only; limit checks cryptographic hashes only',
      'Range validates batch totals offline; limit validates live network packets',
      'Range catches swapped account digits; limit verifies master file existence',
    ],
    rationale: 'A Range Check confirms an entry falls between a specified minimum and maximum (e.g., month 1–12), whereas a Limit Check enforces a single upper or lower cutoff (e.g., discount <= 25%).',
    wrongReasons: [
      'Both range and limit checks primarily validate numeric or date values rather than dividing between text and cryptographic digests.',
      'Both operate directly as real-time field input edit checks rather than separating offline batch totals from network firewalls.',
      'Catching swapped digits belongs to check digits, and master file lookup belongs to table existence validation.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'cisa-p2-acquisition-development-impl', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'An overnight accounts-payable batch transmission specifies 500 expected invoices totaling $92,000.00, while the receiving ledger ingests 497 records totaling $91,250.00. What do the batch control totals reveal?',
    answer: 'Missing 3 rows and a $750.00 shortfall requiring file rejection and investigation',
    distractors: [
      'Duplicate posting of 3 extra invoices overstating payables by $750.00',
      'Balanced transmission because variance stays under 1% of total value',
      'Valid processing requiring manual adjustment of the expected control log',
    ],
    rationale: 'Comparing actual versus expected batch totals flags a −3 record count variance and a −$750.00 financial variance, proving incomplete transmission that must be halted and reconciled before posting.',
    wrongReasons: [
      'Receiving 497 instead of 500 records shows missing—not duplicate—entries and an understatement rather than overstatement.',
      'Automated batch control totals require exact zero-variance balancing rather than silently accepting dropped financial transactions under 1%.',
      'Altering the expected source control log to match an incomplete file hides lost transactions and destroys reconciliation integrity.',
    ],
    mathCheck: () => {
      const r = batchReconciliation(500, 497, 92000, 91250);
      if (r.countVariance !== -3 || r.amountVariance !== -750 || r.balanced !== false) throw new Error('Batch variance mismatch');
    },
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'cisa-p2-acquisition-development-impl', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'Before transmitting three supplier payout records with Vendor IDs 1045, 2030, and 3015, the sending system computes the sum 6090 and transmits it in the batch trailer. The receiving app sums Vendor IDs to 5990. What happened?',
    answer: 'Hash total mismatch of 100 flags an altered or corrupted supplier ID in transit',
    distractors: [
      'Financial control total shows a $100 overpayment in supplier cash payouts',
      'Record count variance confirms one full supplier row dropped during upload',
      'Check digit verification succeeded because 5990 is divisible by ten',
    ],
    rationale: 'Summing non-monetary numeric IDs (1045 + 2030 + 3015 = 6090) creates a Hash Total; receiving 5990 produces a 100-unit hash discrepancy flagging field tampering or corruption even when record count is unchanged.',
    wrongReasons: [
      'Vendor identification numbers are non-monetary keys rather than dollar payout amounts, so a hash delta does not equal a $100 cash error.',
      'A 100-unit difference in a sum of four-digit IDs indicates a modified digit inside a record rather than dropping an entire 1,000+ Vendor ID.',
      'Divisibility by ten has no bearing on reconciling an expected batch hash total of 6090 against an actual total of 5990.',
    ],
    mathCheck: () => {
      if ((1045 + 2030 + 3015) !== 6090 || (6090 - 5990) !== 100) throw new Error('Hash total 6090-5990=100 mismatch');
    },
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'cisa-p2-acquisition-development-impl', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'Which automated processing control confirms that no transactions were lost or duplicated as data passes sequentially from an order-entry batch job into an inventory-posting job and finally into the general ledger?',
    answer: 'Run-to-run balancing totals',
    distractors: [
      'Interactive screen completeness prompts',
      'Physical printer lockbox badges',
      'User password complexity rules',
    ],
    rationale: 'Run-to-run totals compare cumulative record counts, dollar amounts, and hash sums exiting one processing step directly against the input totals entering the next sequential job.',
    wrongReasons: [
      'Screen completeness prompts validate human data entry upfront rather than reconciling multi-stage automated backend batch interfaces.',
      'Physical printer access controls secure printed output distribution rather than tracking mid-stream job processing completeness.',
      'Password complexity strengthens logical user authentication rather than verifying zero lost records across sequential batch jobs.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'cisa-p2-acquisition-development-impl', difficulty: 'easy', cognitiveProcess: 'apply',
    prompt: 'A payroll clerk enters 420 regular work hours for a single salaried employee during a two-week pay cycle, triggering an immediate system warning because two weeks only contain 336 total hours. Which input edit check fired?',
    answer: 'Reasonableness check',
    distractors: [
      'Table existence lookup',
      'Mod-10 check digit routine',
      'File trailer sequence check',
    ],
    rationale: 'A Reasonableness Check compares an entered value against logical business norms or related field bounds (such as comparing billed hours against the physical hours in a pay period) to catch implausible entries.',
    wrongReasons: [
      'Existence lookup verifies whether a discrete code (like a department or vendor ID) matches an authorized master reference table.',
      'Check digits catch transcription or transposition mistakes in structured ID codes rather than implausible payroll work-hour totals.',
      'Sequence checks confirm ascending order of pre-numbered documents like checks or invoices rather than evaluating work-hour plausibility.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'cisa-p2-acquisition-development-impl', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'When an automated billing interface encounters 18 malformed customer invoices during nightly processing, it diverts them into an Error Suspense File and generates an Exception Report. What follow-up audit test is essential?',
    answer: 'Verify suspense items are independently investigated, corrected, and cleared promptly',
    distractors: [
      'Confirm nightly scripts automatically delete uncleared suspense rows after 24 hours',
      'Verify the original clerk who entered errors can override checks without logs',
      'Accept the presence of the exception report as proof of complete billing',
    ],
    rationale: 'Exception reports and suspense queues provide zero real control unless an independent reviewer tracks aging, resolves root causes, re-enters corrected records, and reconciles the suspense balance back to zero.',
    wrongReasons: [
      'Automatically purging unresolved suspense items silently drops legitimate customer revenue and destroys transaction completeness within automated application input, processing, and output control audits.',
      'Allowing clerks unlogged override privileges invites fraud and defeats the entire purpose of automated input edit validation.',
      'Merely generating a report that sits unread in a folder fails to prove rejected invoices were ever corrected and billed.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'cisa-p2-acquisition-development-impl', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'An e-commerce ERP receives an automated batch of 1,000 transactions expected to total $500,000.00. Record count matches at exactly 1,000 rows, yet the actual monetary total is $498,500.00. What does this pattern signal?',
    answer: 'Zero missing entries, yet one or more dollar fields were altered or truncated',
    distractors: [
      'Three entire customer orders disappeared during network file transfer',
      'Complete reconciliation success because record counts matched exactly',
      'Duplicate transmission of an extra batch requiring file deletion',
    ],
    rationale: 'Matching record counts (1,000 = 1,000) combined with a −$1,500.00 financial variance proves all rows arrived, isolating the error to altered, miskeyed, or truncated dollar fields inside one or more records.',
    wrongReasons: [
      'Missing rows would produce a negative record count variance rather than an exact 1,000-to-1,000 record match.',
      'Matching record counts alone cannot confirm financial accuracy when a $1,500.00 monetary discrepancy exists to preserve transaction completeness, accuracy, and authorization integrity.',
      'Duplicate batch transmission would inflate both record count and dollar totals rather than lowering the monetary sum.',
    ],
    mathCheck: () => {
      const r = batchReconciliation(1000, 1000, 500000, 498500);
      if (r.countVariance !== 0 || r.amountVariance !== -1500 || r.balanced !== false) throw new Error('Batch 1000/-1500 mismatch');
    },
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'cisa-p2-acquisition-development-impl', difficulty: 'easy', cognitiveProcess: 'remember',
    prompt: 'Which automated input control compares an entered supplier code against an approved master vendor directory before allowing an invoice to be created?',
    answer: 'Table existence lookup',
    distractors: [
      'Sequence gap check',
      'Numeric sign check',
      'Batch record count total',
    ],
    rationale: 'An Existence / Validity Table Lookup verifies that an entered identifier (vendor ID, GL account, product SKU) exists in an authorized reference master table, blocking fictitious or misspelled codes.',
    wrongReasons: [
      'Sequence checks verify ascending numbering on pre-numbered checks or invoices to detect missing or duplicate documents.',
      'Sign checks verify only whether a number is positive or negative (e.g., preventing negative inventory quantities).',
      'Batch record counts tally total rows in a file rather than validating an individual supplier code against an approved master table.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'cisa-p2-acquisition-development-impl', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'Why do auditors test whether automated financial applications enforce "Sequence Checks" on pre-numbered electronic check disbursements?',
    answer: 'Detects missing skipped check numbers or unauthorized duplicate check issuance',
    distractors: [
      'Verifies whether vendor mailing addresses contain valid postal ZIP codes',
      'Encrypts bank account routing fields during overnight ACH transmission',
      'Measures average CPU utilization during payroll check printing runs',
    ],
    rationale: 'Sequence checks verify consecutive numbering across pre-numbered documents, immediately flagging gaps (unrecorded/missing checks) or repeated numbers (duplicate payments or tampering).',
    wrongReasons: [
      'Postal ZIP validation is performed via format and table lookup checks rather than consecutive document sequence monitoring.',
      'Transport encryption protects data confidentiality in transit rather than checking consecutive payment document numbering when validating edit checks, check digits, and batch total reconciliation.',
      'CPU utilization belongs to infrastructure capacity monitoring rather than transaction completeness controls to preserve transaction completeness, accuracy, and authorization integrity.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'cisa-p2-acquisition-development-impl', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'An IS auditor verifies that IT General Controls (ITGCs)—specifically change management and privileged access—are severely broken across an ERP platform. How does this finding affect reliance on automated Application Controls inside that ERP?',
    answer: 'Embedded application controls cannot be relied upon because underlying logic can be altered',
    distractors: [
      'Application controls remain 100% reliable because edit checks run inside software',
      'Weak ITGCs reduce Control Risk so smaller substantive samples are sufficient',
      'Auditors can ignore ITGCs whenever batch control totals balance cleanly',
    ],
    rationale: 'IT General Controls form the foundation supporting automated Application Controls; if unauthorized users can alter code or bypass access controls (weak ITGCs), auditors cannot rely on automated edit checks operating unchanged throughout the year.',
    wrongReasons: [
      'Software edit checks are easily disabled or modified covertly when change management and privileged access controls over the platform fail.',
      'Broken ITGCs increase Control Risk, forcing lower Detection Risk and expanded substantive testing rather than smaller samples.',
      'Balanced batch totals on sampled days do not prove an administrator did not temporarily disable checks during other periods of the year.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'cisa-p2-acquisition-development-impl', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'Which output control directly mitigates the risk that confidential executive compensation spreadsheets printed on a shared network printer are viewed by unauthorized personnel?',
    answer: 'Badge-released secure printing and restricted report distribution logs',
    distractors: [
      'Automated input field format checks on employee hire dates',
      'Run-to-run batch hash totals inside general ledger interfaces',
      'Check-digit validation on corporate vendor tax numbers',
    ],
    rationale: 'Output distribution controls—such as badge-authenticated secure print release, report classification headers, distribution logs, and secure disposal—protect sensitive reports after processing completes.',
    wrongReasons: [
      'Input date format checks stop malformed entries at data capture rather than protecting printed compensation reports at shared printers.',
      'Run-to-run hash totals verify internal batch processing completeness rather than controlling physical output confidentiality within automated application input, processing, and output control audits.',
      'Check-digit validation prevents vendor ID entry errors rather than securing sensitive payroll output distribution when validating edit checks, check digits, and batch total reconciliation.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'cisa-p2-acquisition-development-impl', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'During batch processing of 120 payroll records expected to total $60,000.00, the payroll engine processes 122 records totaling $61,000.00. What immediate anomaly should the automated control flag?',
    answer: 'Excess of 2 records and $1,000.00 overstatement suggesting duplicate or injected entries',
    distractors: [
      'Shortfall of 2 records and $1,000.00 understatement from dropped packets',
      'Clean run because $1,000.00 variance falls inside payroll rounding tolerance',
      'Valid overtime adjustment requiring zero supervisor investigation',
    ],
    rationale: 'A +2 record count variance paired with a +$1,000.00 financial overstatement indicates duplicate submission or unauthorized injected payroll entries that must halt disbursement until reconciled.',
    wrongReasons: [
      'Actual counts and amounts exceed expected totals rather than falling short, pointing to extra entries rather than dropped packets.',
      'Two extra employee rows and $1,000.00 represent discrete batch exceptions—never harmless penny rounding tolerances when validating edit checks, check digits, and batch total reconciliation.',
      'Legitimate overtime would appear inside the authorized input control total rather than creating an unexplained variance against source totals.',
    ],
    mathCheck: () => {
      const r = batchReconciliation(120, 122, 60000, 61000);
      if (r.countVariance !== 2 || r.amountVariance !== 1000 || r.balanced !== false) throw new Error('Batch +2/+1000 mismatch');
    },
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'cisa-p2-acquisition-development-impl', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'In an online API transmitting real-time banking transactions, what processing control ensures that a retried network request after a brief timeout does not charge a customer’s credit card twice?',
    answer: 'Idempotency keys and duplicate transaction detection controls',
    distractors: [
      'Manual paper batch header forms filed weekly',
      'Physical server rack temperature monitoring sensors',
      'Annual employee security awareness quizzes',
    ],
    rationale: 'Enforcing unique idempotency keys and duplicate-detection checks guarantees that retried network packets carrying the same transaction ID are processed exactly once rather than double-posted.',
    wrongReasons: [
      'Weekly paper batch headers apply to offline legacy batch entry rather than sub-second real-time API timeout retries.',
      'Temperature sensors monitor datacenter physical environments rather than preventing duplicate application payment posting to preserve transaction completeness, accuracy, and authorization integrity.',
      'Security awareness training educates personnel on social engineering rather than enforcing API transaction idempotency within automated application input, processing, and output control audits.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'cisa-p2-acquisition-development-impl', difficulty: 'hard', cognitiveProcess: 'apply',
    prompt: 'An application verifies a four-digit base ID (digits 4, 7, 2, 5) using a simple Mod-10 check digit computed as (10 − (sum mod 10)) mod 10. What check digit must be appended to 4725?',
    answer: '2 (since 4 + 7 + 2 + 5 = 18, and 10 − 8 = 2)',
    distractors: [
      '8 (using the raw modulo remainder without subtracting from 10)',
      '0 (assuming any four-digit even sum yields a zero check digit)',
      '4 (averaging the four base digits rounded down)',
    ],
    rationale: 'Summing the base digits gives 4 + 7 + 2 + 5 = 18; 18 mod 10 = 8, and (10 − 8) mod 10 = 2, making 18 + 2 = 20 (a clean multiple of 10).',
    wrongReasons: [
      'Appending 8 produces a total sum of 26, which fails the Mod-10 divisibility test rather than completing the complement to 10.',
      'A zero check digit occurs only when the base sum is already divisible by 10 (e.g., 20), not when the sum is 18.',
      'Averaging digits does not produce a Mod-10 complement and cannot reliably detect single-digit entry errors.',
    ],
    mathCheck: () => {
      if ((10 - ((4 + 7 + 2 + 5) % 10)) % 10 !== 2) throw new Error('Mod-10 check digit 2 mismatch');
    },
  },

  // ==================== DOMAIN 2: TOPIC 2.4 — Testing & QA: Unit, Integration, System, Regression, Performance, UAT, Parallel/Sociability (15 items) ====================
  {
    unit: 2, topicId: '2.4', practiceId: 'cisa-p2-acquisition-development-impl', difficulty: 'easy', cognitiveProcess: 'remember',
    prompt: 'After developers deploy a minor calculation patch to an insurance rating engine, which QA test re-runs previously passed test suites to confirm that unchanged modules still work properly?',
    answer: 'Regression testing',
    distractors: [
      'Initial unit white-box coding',
      'Exploratory penetration testing',
      'Physical facility walkthrough testing',
    ],
    rationale: 'Regression testing re-executes existing test cases after code fixes, upgrades, or patches to ensure modifications did not inadvertently break previously functioning capabilities.',
    wrongReasons: [
      'Unit testing verifies individual newly written functions in isolation rather than re-validating existing application behavior after changes.',
      'Penetration testing simulates external adversaries exploiting security weaknesses rather than verifying unchanged business logic after patches.',
      'Facility walkthroughs inspect physical datacenter safeguards rather than software code stability before promoting verified application builds into segregated production tiers.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'cisa-p2-acquisition-development-impl', difficulty: 'easy', cognitiveProcess: 'understand',
    prompt: 'Who holds sole authority to execute and formally sign off on User Acceptance Testing (UAT) prior to promoting a new financial application into production?',
    answer: 'Business end users and process owners',
    distractors: [
      'Application programmers who wrote the code',
      'Internal IT auditors reviewing the project',
      'External hardware cabling contractors',
    ],
    rationale: 'User Acceptance Testing confirms the finished system meets real operational business requirements; therefore, business end users and process owners—never developers or auditors—must validate and sign off on UAT.',
    wrongReasons: [
      'Allowing programmers to approve UAT violates Segregation of Duties and creates self-review blind spots regarding real business usability.',
      'Internal auditors assess whether UAT was properly conducted and documented, yet cannot sign operational acceptance without impairing independence.',
      'Infrastructure cabling contractors handle physical wiring rather than business functional acceptance of financial software across pre-release quality assurance, UAT sign-off, and test-data protection.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'cisa-p2-acquisition-development-impl', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'Before deploying a new tax-reporting service onto a shared production server that already runs three legacy treasury daemons, engineers test whether the new service causes memory leaks or port contention for the other apps. Which test is this?',
    answer: 'Sociability testing',
    distractors: [
      'Isolated unit testing',
      'Static code linting',
      'User interface alpha testing',
    ],
    rationale: 'Sociability testing validates that a new or modified application coexists harmoniously with existing applications sharing the same operating platform without causing resource conflicts or crashes.',
    wrongReasons: [
      'Unit testing inspects individual code modules inside an isolated developer sandbox with zero interaction against neighboring production applications.',
      'Static code linting analyzes source syntax offline without executing alongside other live services on a shared host.',
      'Alpha testing verifies early feature behavior internally rather than specifically testing multi-application coexistence on shared infrastructure.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'cisa-p2-acquisition-development-impl', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'During a QA audit, the IS auditor discovers developers copied an unmasked snapshot of the live production customer database—containing 500,000 SSNs and credit cards—into an open test server. What is the primary audit finding?',
    answer: 'Severe confidentiality breach from exposing real personal PII in QA tiers',
    distractors: [
      'Positive efficiency gain because real production data speeds up debugging',
      'Minor housekeeping note because test servers never connect to networks',
      'Acceptable practice whenever developers promise to delete data next month',
    ],
    rationale: 'Non-production environments typically have weaker access controls and broad developer access; copying unmasked live PII/PCI data into test tiers violates data protection standards—requiring synthetic or statically masked test data.',
    wrongReasons: [
      'Debugging convenience never justifies exposing half a million sensitive customer records inside less-secured development environments.',
      'Test environments frequently share corporate networks, broader login pools, and weaker monitoring, making them prime breach targets.',
      'Informal verbal promises to purge data later fail privacy compliance and leave live customer identities exposed in the interim.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'cisa-p2-acquisition-development-impl', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'How do Load Testing and Stress Testing differ when evaluating a cloud e-commerce checkout platform before peak holiday sales?',
    answer: 'Load tests expected busy traffic; stress pushes past capacity to find breaking points',
    distractors: [
      'Load tests internal source code lines; stress tests physical door badges',
      'Load verifies database backups; stress validates user password expiration',
      'Load checks single-user login speed; stress checks employee phishing clicks',
    ],
    rationale: 'Load testing measures throughput and response times under anticipated normal and peak demand, whereas Stress testing deliberately overloads the platform past design limits to verify graceful degradation and safe failure recovery.',
    wrongReasons: [
      'Source code inspection and physical door badge checks measure code quality and physical security rather than runtime traffic scaling.',
      'Backup verification and password policies belong to operations and IAM rather than performance load and stress engineering.',
      'Phishing click rates assess human security awareness rather than application breaking-point behavior under extreme load.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'cisa-p2-acquisition-development-impl', difficulty: 'easy', cognitiveProcess: 'remember',
    prompt: 'Which testing stage specifically validates data interfaces, API schemas, and message handoffs between two separately developed software modules?',
    answer: 'Integration testing',
    distractors: [
      'Isolated module unit testing',
      'Post-implementation benefit review',
      'Desk-based continuity walkthrough',
    ],
    rationale: 'Integration (interface) testing combines individual unit-tested modules to verify that data formats, API contracts, error codes, and transactions flow accurately across module boundaries.',
    wrongReasons: [
      'Unit testing verifies logic strictly inside one standalone code module, often stubbing out external interfaces.',
      'Post-implementation reviews assess business ROI months after production launch rather than testing inter-module interfaces before release.',
      'Continuity walkthroughs evaluate disaster recovery procedures on paper rather than live software API integrations when auditing regression, sociability, parallel, and security testing controls.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'cisa-p2-acquisition-development-impl', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'What distinguishes White-Box testing from Black-Box testing during software quality assurance?',
    answer: 'White-box inspects internal code paths; black-box validates external inputs and outputs',
    distractors: [
      'White-box runs after go-live only; black-box runs during feasibility studies',
      'White-box tests physical hardware; black-box tests cloud legal contracts',
      'White-box ignores security flaws; black-box checks source code indentation',
    ],
    rationale: 'White-box (structural) testing examines internal source code branches, logic paths, and loops (typical in unit tests), while Black-box (functional) testing verifies external specifications from inputs and outputs without relying on internal code structure.',
    wrongReasons: [
      'Both white-box and black-box testing are executed during development and pre-release QA rather than split between feasibility and post-launch.',
      'Both methodologies evaluate software behavior and logic rather than separating physical hardware from legal contracts.',
      'White-box security testing actively uncovers deep code vulnerabilities, while black-box testing never inspects source indentation.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'cisa-p2-acquisition-development-impl', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'To verify that a newly rebuilt mortgage amortization module computes identical interest pennies across 10,000 historical loans compared to the retiring mainframe, which test approach provides the strongest assurance?',
    answer: 'Parallel testing comparing outputs of legacy and new engines on matching inputs',
    distractors: [
      'Informal visual review of the new user interface color palette',
      'Isolated unit testing of a single newly coded helper subroutine',
      'Unannounced direct cutover followed by waiting for customer complaints',
    ],
    rationale: 'Parallel testing feeds identical real historical or live transaction datasets through both legacy and replacement systems simultaneously and reconciles every output to prove exact calculation parity.',
    wrongReasons: [
      'Reviewing interface colors cannot detect subtle rounding or interest-compounding errors across ten thousand loan calculations.',
      'Unit testing one subroutine in isolation misses end-to-end compounding, date-boundary, and schema-mapping discrepancies before promoting verified application builds into segregated production tiers.',
      'Waiting for live borrowers to report calculation mistakes after direct cutover invites severe financial restatements and regulatory penalties.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'cisa-p2-acquisition-development-impl', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'How do Alpha Testing and Beta Testing differ before releasing a commercial customer-facing mobile banking application?',
    answer: 'Alpha runs internally with staff in controlled labs; beta uses select external customers',
    distractors: [
      'Alpha uses external customers first; beta runs strictly with internal coders',
      'Alpha tests network firewalls; beta tests physical backup power generators',
      'Alpha skips defect logging; beta replaces formal user acceptance sign-off',
    ],
    rationale: 'Alpha testing validates near-complete software internally using company employees in simulated conditions, whereas Beta testing releases a controlled pre-launch build to external real-world users to surface edge-case defects.',
    wrongReasons: [
      'Reversing internal staff and external users swaps the standard sequence—alpha always precedes external beta trials.',
      'Both alpha and beta testing evaluate software usability and functional defects rather than firewalls or power generators.',
      'Structured defect tracking is essential during alpha testing, and external beta feedback never substitutes for formal internal UAT sign-off.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'cisa-p2-acquisition-development-impl', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'When auditing a software testing program, an auditor finds that 95% of test cases cover "happy path" valid inputs while zero test cases attempt negative quantities, blank required fields, or boundary overflow values. What risk remains untested?',
    answer: 'Exception handling, input edit validation, and security injection defenses',
    distractors: [
      'Normal routine transaction posting speed during standard office hours',
      'Physical datacenter card-reader enrollment accuracy for new staff',
      'Board Audit Committee review of the annual internal audit charter',
    ],
    rationale: 'Negative testing and boundary-value analysis specifically verify how applications reject invalid, out-of-range, malformed, or hostile inputs—without them, input controls and error-handling routines remain unproven.',
    wrongReasons: [
      'Testing 95% happy-path scenarios already exercises standard routine transaction posting rather than abnormal error handling.',
      'Physical badge enrollment is a facility access control unrelated to software boundary-value QA suites when auditing regression, sociability, parallel, and security testing controls.',
      'Audit charter governance belongs to board oversight rather than application input exception testing before promoting verified application builds into segregated production tiers.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'cisa-p2-acquisition-development-impl', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'Which governance control prevents developers from silently modifying compiled code after QA testers have signed off and before the build reaches production?',
    answer: 'Cryptographic artifact hashing and segregated automated release promotion',
    distractors: [
      'Allowing developers to email compiled ZIP binaries directly to operators',
      'Granting QA testers and programmers shared write access to production folders',
      'Skipping version tagging to speed up Friday evening software pushes',
    ],
    rationale: 'Generating immutable build hashes from version-controlled source and promoting signed artifacts solely through automated, segregated release pipelines guarantees production runs the exact code QA approved.',
    wrongReasons: [
      'Emailing loose ZIP archives breaks chain of custody and enables accidental or deliberate binary substitution between QA and production.',
      'Shared write access to production directories destroys Segregation of Duties and removes tamper resistance after testing.',
      'Omitting version tags makes it impossible to prove which exact build passed testing or to roll back cleanly.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'cisa-p2-acquisition-development-impl', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'In auditing software quality assurance, what is the primary purpose of "Top-Down" versus "Bottom-Up" integration testing?',
    answer: 'Top-down tests upper modules first via stubs; bottom-up tests base modules via drivers',
    distractors: [
      'Top-down tests hardware servers first; bottom-up tests executive budgets first',
      'Top-down requires zero test scripts; bottom-up skips all unit testing',
      'Top-down runs strictly in production; bottom-up runs only after project closure',
    ],
    rationale: 'Top-down integration validates overarching interface architecture early using temporary stubs for unfinished sub-modules, while bottom-up integration verifies foundational processing utilities first using test drivers.',
    wrongReasons: [
      'Both strategies order software module integration rather than comparing physical servers against executive financial budgets.',
      'Both approaches rely on structured test plans and follow unit-level verification rather than eliminating test scripts.',
      'Both integration methods execute in pre-production test environments long before live launch or project closure.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'cisa-p2-acquisition-development-impl', difficulty: 'hard', cognitiveProcess: 'evaluate',
    prompt: 'A software project discovers two critical security defects during final System Testing two days before a heavily advertised marketing launch. Management proposes launching anyway and fixing them next month. What must the IS auditor verify?',
    answer: 'Formal risk-acceptance sign-off by senior business leadership plus compensating controls',
    distractors: [
      'Quietly editing QA defect logs so the release dashboard turns green',
      'Accepting the project manager’s verbal promise without notifying executives',
      'Unilaterally pulling network cables to prevent the launch team from deploying',
    ],
    rationale: 'When management elects to ship with known critical defects, governance requires documented executive risk acceptance, interim compensating safeguards, and a binding remediation deadline—never hidden defect records.',
    wrongReasons: [
      'Falsifying QA defect logs constitutes fraud and conceals known critical exposure from executive risk owners.',
      'Mid-level project managers lack authority to accept severe enterprise security risk informally without executive sign-off.',
      'Auditors report and escalate risk rather than physically sabotaging production infrastructure without operational authority before promoting verified application builds into segregated production tiers.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'cisa-p2-acquisition-development-impl', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'What is the main value of integrating Static Application Security Testing (SAST) and Software Composition Analysis (SCA) directly into automated pre-release QA?',
    answer: 'Detects first-party coding flaws and vulnerable third-party open-source libraries early',
    distractors: [
      'Replaces business User Acceptance Testing across all enterprise workflows',
      'Eliminates the need for runtime firewalls and database access encryption',
      'Verifies physical datacenter fire-suppression pressure gauges remotely',
    ],
    rationale: 'SAST inspects proprietary source code statically for flaws like SQL injection, while SCA inventories open-source dependencies against known CVE databases before builds ever reach production.',
    wrongReasons: [
      'Automated security scanners verify technical code hygiene and cannot judge whether business workflows satisfy user operational needs.',
      'Code-level scanning complements defense-in-depth rather than replacing runtime firewalls, TLS, or database encryption before promoting verified application builds into segregated production tiers.',
      'Physical fire suppression checks belong to datacenter facility audits rather than software build security scanners.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'cisa-p2-acquisition-development-impl', difficulty: 'easy', cognitiveProcess: 'understand',
    prompt: 'Why should an IS auditor confirm that distinct Development, Quality Assurance (Test), and Production environments exist on logically or physically separated infrastructure?',
    answer: 'Prevents untested code or developer experiments from corrupting live operational data',
    distractors: [
      'Allows developers to share identical root passwords across every server tier',
      'Doubles application response latency for external retail web shoppers',
      'Removes the need for automated version control repositories altogether',
    ],
    rationale: 'Environment segregation isolates active coding and testing from live customer operations, stopping accidental data corruption, unauthorized changes, and unverified software crashes in production.',
    wrongReasons: [
      'Separate environments require distinct credentials and strict access boundaries rather than sharing root passwords across tiers.',
      'Isolating dev and test workloads protects—and actually stabilizes—production performance rather than harming shopper latency across pre-release quality assurance, UAT sign-off, and test-data protection.',
      'Environment separation works alongside centralized version control rather than replacing source-code management when auditing regression, sociability, parallel, and security testing controls.',
    ],
  },

  // ==================== DOMAIN 2: TOPIC 2.5 — System Implementation: Cutover, Data Conversion & PIR (15 items) ====================
  {
    unit: 2, topicId: '2.5', practiceId: 'cisa-p2-acquisition-development-impl', difficulty: 'easy', cognitiveProcess: 'understand',
    prompt: 'A national bank replacing its core wire-settlement ledger prioritizes maximum rollback safety over temporary operating cost. Which implementation changeover strategy should the IS auditor recommend?',
    answer: 'Parallel operation running legacy and new systems concurrently',
    distractors: [
      'Direct abrupt cutover shutting down the legacy ledger overnight',
      'Informal ad-hoc rollout with zero fallback contingency script',
      'Unreconciled partial upload skipping balance validation checks',
    ],
    rationale: 'Parallel operation runs both legacy and new systems side-by-side on identical live data until outputs reconcile cleanly—delivering the lowest operational failure risk and immediate fallback despite higher cost.',
    wrongReasons: [
      'Direct cutover carries the highest catastrophic risk because shutting down the legacy platform leaves no live fallback if critical defects surface.',
      'Launching a core wire ledger without a tested fallback plan violates basic implementation risk governance.',
      'Skipping data balance reconciliation invites massive financial misstatements and regulatory reporting failures across controlled system implementation and legacy decommissioning audits.',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'cisa-p2-acquisition-development-impl', difficulty: 'easy', cognitiveProcess: 'remember',
    prompt: 'Which go-live changeover strategy incurs the lowest short-term operating cost but exposes the organization to the highest catastrophic business risk if major defects appear on day one?',
    answer: 'Direct cutover (abrupt plunge)',
    distractors: [
      'Parallel dual-run operation',
      'Single-branch pilot rollout',
      'Sequential modular phased rollout',
    ],
    rationale: 'Direct cutover turns off the old system and activates the new one immediately—eliminating dual-system operating costs at the price of maximum outage risk and difficult rollback.',
    wrongReasons: [
      'Parallel operation is the most expensive and safest strategy because both systems process transactions simultaneously.',
      'Pilot rollout limits blast radius to a single location or user group before scaling enterprise-wide.',
      'Phased rollout deploys one functional module at a time, containing disruption compared to an all-at-once plunge.',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'cisa-p2-acquisition-development-impl', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A retail chain with 180 stores deploys a completely new point-of-sale system inside three representative stores for 30 days to verify stability before rolling it out nationwide. Which implementation strategy is being used?',
    answer: 'Pilot branch rollout',
    distractors: [
      'Direct enterprise-wide plunge',
      'Module-by-module phased rollout',
      'Full corporate parallel operation',
    ],
    rationale: 'A Pilot implementation deploys the full new system to a bounded subset of sites or business units first, proving operational stability and capturing lessons while containing blast radius.',
    wrongReasons: [
      'Direct plunge switches all 180 stores simultaneously overnight rather than testing three stores first across controlled system implementation and legacy decommissioning audits.',
      'Phased implementation deploys individual functional modules sequentially across the enterprise rather than full functionality at select locations.',
      'Parallel operation runs legacy and new registers concurrently across the entire chain rather than piloting full replacement at three stores.',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'cisa-p2-acquisition-development-impl', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'An enterprise replaces its legacy ERP suite by deploying General Ledger in Q1, Accounts Payable in Q2, Inventory in Q3, and Payroll in Q4. Which changeover strategy is this?',
    answer: 'Phased implementation',
    distractors: [
      'Single-location pilot rollout',
      'Abrupt direct cutover plunge',
      'Simultaneous parallel operation',
    ],
    rationale: 'Phased implementation rolls out distinct system modules incrementally over scheduled intervals—reducing complexity and organizational shock while requiring temporary bridges between old and new modules.',
    wrongReasons: [
      'Pilot rollout deploys the entire system at one limited site rather than releasing individual modules sequentially enterprise-wide.',
      'Direct cutover transitions every module simultaneously on a single date rather than spreading modules across four quarters.',
      'Parallel operation runs complete legacy and new ERP suites side-by-side simultaneously rather than cutting over module by module.',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'cisa-p2-acquisition-development-impl', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'During weekend data migration from a legacy mainframe to a cloud ERP, what is the most decisive audit test to verify Data Conversion completeness and accuracy before opening Monday business?',
    answer: 'Reconcile 100% of record counts, dollar balances, and hash totals with owner sign-off',
    distractors: [
      'Manually spot-check five customer accounts on screen and assume the rest match',
      'Verify the ETL migration script completed without displaying a red popup dialog',
      'Decommission and wipe the legacy mainframe disks before reconciling totals',
    ],
    rationale: 'Automated 100% reconciliation of record counts, monetary control totals, and key hash totals between source extracts and loaded target tables—signed off formally by the business Data Owner—proves intact migration.',
    wrongReasons: [
      'Spot-checking five records out of millions provides negligible assurance against silent truncation, dropped rows, or decimal shifts.',
      'ETL scripts often suppress warnings or skip malformed rows silently without displaying fatal error dialogs.',
      'Destroying legacy disks before completing migration reconciliation eliminates the sole authoritative fallback and audit trail.',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'cisa-p2-acquisition-development-impl', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'When should an independent Post-Implementation Review (PIR) ideally be conducted following a major ERP deployment, and what is its core purpose?',
    answer: '3 to 6 months after stabilization to verify realized benefits, controls, and user needs',
    distractors: [
      'One week before go-live to finalize database server purchasing orders',
      'On launch morning before any live business transactions have processed',
      'Five years later solely when the hardware reaches end-of-life retirement',
    ],
    rationale: 'Scheduling the PIR roughly 3–6 months after stabilization provides enough real production history to measure actual Benefit Realization against the business case, confirm operational controls work, and capture lessons learned.',
    wrongReasons: [
      'Hardware procurement occurs early in acquisition and acquisition readiness reviews rather than in a post-implementation review.',
      'Running a PIR on launch morning produces zero real operational evidence regarding benefit realization or sustained control effectiveness.',
      'Waiting five years makes lessons learned obsolete and allows hidden control weaknesses or unrealized ROI to persist unchecked.',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'cisa-p2-acquisition-development-impl', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'How does Technical Certification differ from Formal Accreditation immediately prior to production go-live?',
    answer: 'Certification assesses security controls; accreditation is executive approval to operate',
    distractors: [
      'Certification is signed by business users; accreditation is run by automated scanners',
      'Certification approves marketing budgets; accreditation writes database SQL scripts',
      'Certification occurs post-retirement; accreditation occurs during feasibility scoping',
    ],
    rationale: 'Certification is the objective technical assessment confirming how well a system meets security and functional requirements, whereas Accreditation is senior management’s formal decision accepting residual risk and authorizing production launch.',
    wrongReasons: [
      'Automated security testing and engineering reviews support Certification, whereas executive leadership—not scanners—grants Accreditation during go-live changeover planning, data conversion balancing, and PIR reviews.',
      'Neither certification nor accreditation governs marketing budgets or low-level SQL coding tasks when validating cutover fallback readiness, accreditation, and realized value.',
      'Both certification and accreditation take place as mandatory readiness gates right before production deployment across controlled system implementation and legacy decommissioning audits.',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'cisa-p2-acquisition-development-impl', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'Before approving a high-risk weekend cutover of a hospital electronic health record system, what essential go-live contingency artifact must the IS auditor verify has been documented and rehearsed?',
    answer: 'Tested fallback and rollback plan with explicit go/no-go decision thresholds',
    distractors: [
      'Promotional press release announcing zero possible system downtime',
      'Immediate disposal order for legacy database backup tapes',
      'Waiver suspending all clinical user training until after launch',
    ],
    rationale: 'A rehearsed Fallback/Rollback Plan with objective Go/No-Go criteria and a clearly defined point-of-no-return ensures the hospital can revert cleanly to legacy operations if critical failures erupt during cutover.',
    wrongReasons: [
      'Marketing press releases provide zero operational resilience if cutover fails mid-weekend when validating cutover fallback readiness, accreditation, and realized value.',
      'Destroying legacy backups before stability is proven eliminates recovery options during a failed migration across controlled system implementation and legacy decommissioning audits.',
      'Deferring clinical training until after launch causes dangerous patient-care errors and operational gridlock on day one.',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'cisa-p2-acquisition-development-impl', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'During a Phased ERP rollout where Accounts Payable goes live six months ahead of General Ledger, what unique interim risk must the IS auditor verify management has controlled?',
    answer: 'Integrity and reconciliation of temporary bridges linking new and legacy modules',
    distractors: [
      'Duplicate costs of running every single ERP module concurrently in parallel',
      'Lack of any user training across the Accounts Payable department',
      'Instantaneous overnight retirement of every legacy mainframe database',
    ],
    rationale: 'Because Phased rollouts run new modules alongside older legacy modules during transition windows, temporary interface bridges must enforce automated run-to-run totals and reconciliation to prevent out-of-balance ledgers.',
    wrongReasons: [
      'Running all modules simultaneously describes full Parallel implementation rather than a staggered module-by-module Phased rollout.',
      'Phased transitions still require thorough training per deployed module; the distinctive technical risk is temporary cross-module bridging.',
      'Overnight retirement of all legacy databases characterizes Direct Cutover rather than a multi-quarter Phased implementation.',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'cisa-p2-acquisition-development-impl', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'During a Post-Implementation Review (PIR), who should lead the assessment to ensure objective evaluation of whether the delivered system met its original business case and cost targets?',
    answer: 'Independent team separate from the project manager and core developers',
    distractors: [
      'The external software sales team who closed the licensing deal',
      'The lead developer who authored the core application modules',
      'The project manager whose annual bonus depends on clean metrics',
    ],
    rationale: 'Assigning an independent reviewer—such as internal audit or an objective PMO analyst uninvolved in building the system—eliminates self-review bias when assessing cost overruns, control gaps, and missed benefits.',
    wrongReasons: [
      'Vendor sales representatives hold a clear commercial conflict of interest and cannot objectively audit client ROI.',
      'Lead developers face strong self-review bias regarding code defects and architectural compromises when validating cutover fallback readiness, accreditation, and realized value.',
      'A project manager tied financially to project success metrics cannot render an impartial post-implementation appraisal.',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'cisa-p2-acquisition-development-impl', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'Why should an IS auditor inspect Data Cleansing procedures *before* legacy customer records are converted into a new CRM platform?',
    answer: 'Prevents migrating duplicate, corrupt, or obsolete entries that poison new analytics',
    distractors: [
      'Eliminates the need for post-conversion record count reconciliation',
      'Guarantees zero network packet drops during weekend database loading',
      'Allows developers to skip automated input edit checks inside the new CRM',
    ],
    rationale: 'Data Cleansing scrubs duplicates, standardized formats, and invalid legacy entries prior to migration ("garbage in, garbage out"), ensuring the new system begins operations on accurate master data.',
    wrongReasons: [
      'Post-conversion count and hash reconciliation remains mandatory after cleansing to verify every cleaned record loaded accurately.',
      'Network packet integrity depends on transport protocols and checksums rather than upstream master-data deduplication across controlled system implementation and legacy decommissioning audits.',
      'Input edit checks inside the new CRM remain essential to keep future transactions clean after launch.',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'cisa-p2-acquisition-development-impl', difficulty: 'easy', cognitiveProcess: 'understand',
    prompt: 'Which implementation readiness factor is most frequently overlooked yet directly determines whether business staff actually use a newly launched system accurately without inventing insecure manual workarounds?',
    answer: 'Role-based end-user training and updated operational procedures',
    distractors: [
      'Selecting high-contrast desktop wallpaper themes on office monitors',
      'Replacing server rack cabinet paint color inside the datacenter',
      'Extending vendor sales dinners through the final launch week',
    ],
    rationale: 'Comprehensive role-based user training and clear operational SOPs before go-live equip staff to execute controls properly and prevent shadow spreadsheets or bypassed error queues.',
    wrongReasons: [
      'Cosmetic desktop aesthetics have no impact on whether staff can execute complex financial or clinical workflows accurately.',
      'Datacenter hardware cosmetics play zero role in end-user operational proficiency or control adherence during go-live changeover planning, data conversion balancing, and PIR reviews.',
      'Vendor hospitality events do not prepare employees to operate new software controls accurately when validating cutover fallback readiness, accreditation, and realized value.',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'cisa-p2-acquisition-development-impl', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'Three months after migrating a legacy billing mainframe to the cloud, an auditor discovers the old mainframe was never decommissioned and still holds live unencrypted customer PII accessible via stale accounts. Which SDLC phase failed?',
    answer: 'System disposal and decommissioning controls',
    distractors: [
      'Initial feasibility and ROI estimation',
      'Early prototype interface sketching',
      'Unit-level white-box code compilation',
    ],
    rationale: 'The final SDLC Disposal phase mandates structured decommissioning: archiving statutory records, revoking access, sanitizing/crypto-shredding media, updating the CMDB, and powering down retired platforms so zombie assets do not leak data.',
    wrongReasons: [
      'Feasibility and ROI analysis happen at project inception rather than governing secure retirement of replaced legacy hardware.',
      'Prototype sketching occurs during early requirements exploration rather than post-migration decommissioning when validating cutover fallback readiness, accreditation, and realized value.',
      'Unit code compilation tests new software builds rather than retiring legacy databases and revoking stale logins.',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'cisa-p2-acquisition-development-impl', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'During a go-live audit, the IS auditor checks whether temporary elevated "migration accounts" granted to contractors during weekend cutover were handled securely. What must the auditor verify?',
    answer: 'All temporary migration privileges were revoked promptly upon launch sign-off',
    distractors: [
      'Temporary contractor accounts remain permanently active for future convenience',
      'Shared migration passwords were posted inside the team chat channel',
      'Audit logging was disabled permanently on migration accounts to save storage',
    ],
    rationale: 'Elevated data-conversion and cutover accounts hold sweeping write rights; revoking or disabling them immediately after go-live sign-off—and auditing their activity logs—prevents lingering backdoor exposure.',
    wrongReasons: [
      'Leaving high-privilege migration accounts active indefinitely violates least privilege and invites unauthorized post-launch tampering when validating cutover fallback readiness, accreditation, and realized value.',
      'Sharing credentials inside chat channels destroys individual accountability and risks credential theft across controlled system implementation and legacy decommissioning audits.',
      'Disabling logging during high-risk cutover activities destroys the forensic trail needed to verify data conversion integrity.',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'cisa-p2-acquisition-development-impl', difficulty: 'hard', cognitiveProcess: 'evaluate',
    prompt: 'While conducting a Post-Implementation Review of an automated loan origination system, the auditor finds transaction throughput doubled as promised, yet default rates jumped because underwriters routinely click past credit-score warnings. What should the PIR recommend?',
    answer: 'Convert soft credit alerts into hard preventive limits with override logs',
    distractors: [
      'Declare the implementation an unqualified success based purely on speed',
      'Turn off all credit-score checks so loans process even faster',
      'Delete the original business case so default rates cannot be compared',
    ],
    rationale: 'A strong PIR looks beyond raw speed to evaluate control effectiveness and net business outcomes—recommending stronger preventive edit limits and logged supervisory overrides to curb excessive credit losses.',
    wrongReasons: [
      'Focusing solely on transaction throughput ignores surging financial default losses that directly erode net business value.',
      'Disabling credit checks completely would accelerate bad loans and create catastrophic balance-sheet losses during go-live changeover planning, data conversion balancing, and PIR reviews.',
      'Discarding the original business case destroys accountability and prevents executives from learning why value leaked.',
    ],
  },
];

module.exports = { CISA_ITEMS_D1_D2 };
