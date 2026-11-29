#!/usr/bin/env node
'use strict';

// Full AP Computer Science Principles study layers:
// - 5 Quick Reference Cards (1 per Big Idea)
// - 25 Glossary Terms (5 per Big Idea)
// - 6 Misconception Families & 4-stage Remediation Playbooks
// - 5 Unscored Create Performance Task / Written-Response Workshops (1 per Big Idea)
// - 15 Flashcards, 5 Memory Aids, 15 topicDiagnosticRoutes, 8 studySessionPlans,
//   5 spacedReviewPlans, 5 unitReviewRoutes, 3 reviewLadders, 3 practiceForms.

const { CSP_UNITS, unitReferences } = require('./ap_computer_science_principles_blueprint.cjs');

const WORKSHOP_REVIEW_NOTE = 'Original unscored AP Computer Science Principles Create Performance Task and Written-Response planning workshop with a synthetic scenario. AlloFlow does not score written responses or code submissions. Not an official College Board prompt, rubric, or score; independent subject-expert, accessibility, and rights review remain pending.';

function buildQuickReferenceCards() {
  const specs = [
    {
      unit: 1,
      title: 'Collaboration, Iterative Design & Four-Type Error Diagnosis',
      purpose: 'Anchors computing innovation definitions, driver/navigator pair programming, event-driven documentation, and syntax/logic/run-time/overflow debugging.',
      checklist: [
        'Verify whether a program defect fails parsing (syntax), crashes mid-run (run-time), exceeds bit width (overflow), or finishes with wrong output (logic).',
        'Separate high-level program PURPOSE (what user need it solves) from step-by-step program FUNCTION (how inputs transform into outputs).',
        'Design boundary test cases covering minimum, maximum, empty-list, and zero-divisor edge values.',
      ],
      formulas: [
        'Computing Innovation = Program is an integral part of its function (physical, nonphysical software, or computing concept).',
        'Pair Programming = Driver (writes code) + Navigator (reviews logic, edge cases, and design in real time).',
        'Four Error Classes: Syntax (grammar) | Logic (wrong output, no crash) | Run-Time (crash e.g. /0) | Overflow (exceeds n-bit max).',
        'Comments & Documentation: Zero effect on runtime speed; vital for readability, maintenance, and library acknowledgment.',
      ],
      decisionRules: [
        'When code finishes cleanly yet displays an off-by-one answer -> classify as a Logic Error.',
        'When code crashes dividing by LENGTH(emptyList) -> classify as a Run-Time Error.',
        'When diverse collaborators test a prototype -> uncover hidden accessibility and bias edge cases before release.',
      ],
      cautions: [
        'Passing three typical test cases never proves a program is bug-free for all inputs.',
        'Comments never fix bugs or slow program execution during run time.',
        'A mechanical tool with zero embedded software is not a computing innovation.',
      ],
    },
    {
      unit: 2,
      title: 'Binary/Hex Conversions, Bit Capacity, Compression & Data Analysis',
      purpose: 'Secures 2^n capacity math, overflow vs. round-off errors, lossless vs. lossy compression trade-offs, metadata, and correlation vs. causation.',
      checklist: [
        'Verify bit-width capacity: n bits hold 2^n distinct values (0 through 2^n - 1); each added bit DOUBLES capacity.',
        'Ask whether exact bit-for-bit restoration is mandatory (lossless) or streaming bandwidth dominates (lossy).',
        'Check whether a dataset conclusion leaps from observational correlation to causation or ignores selection bias.',
      ],
      formulas: [
        'n-Bit Unsigned Capacity = 2^n values (max unsigned integer = 2^n - 1); adding k bits multiplies capacity by 2^k.',
        'Hexadecimal Shorthand: 1 hex digit = exactly 4 binary bits (0-9, A=10, B=11, C=12, D=13, E=14, F=15).',
        'Compression Reduction (%) = [(Original Size - Compressed Size) / Original Size] x 100.',
        'Minimum Bits for M Distinct Items = smallest integer n such that 2^n >= M.',
      ],
      decisionRules: [
        'When storing source code, medical records, or financial tables -> select Lossless compression.',
        'When streaming live video or audio over cellular links -> select Lossy compression.',
        'When two variables rise together in open data -> report correlation only; search for confounding variables.',
      ],
      cautions: [
        'Adding 2 bits multiplies capacity by 4 (2^2), NOT by adding 2 more values.',
        'Re-saving a lossy JPEG as lossless PNG cannot recover discarded pixel detail.',
        'Collecting 100,000 more biased responses never fixes a biased sampling method.',
      ],
    },
    {
      unit: 3,
      title: 'AP CSP Pseudocode, 1-Based Lists, Robot Grids, Search & Complexity',
      purpose: 'Masters AP CSP Exam Reference Sheet conventions (<-, MOD, REPEAT UNTIL, 1-based lists, robot movement), binary search bounds, heuristics, and undecidability.',
      checklist: [
        'Number AP CSP list elements starting at 1 (list[1] = first item, list[LENGTH(list)] = last item) before tracing INSERT/REMOVE.',
        'Read REPEAT UNTIL (cond) as "loop while cond is FALSE; STOP the instant cond turns TRUE."',
        'Verify the list is SORTED before applying Binary Search (max floor(log2 n) + 1 checks).',
      ],
      formulas: [
        'De Morgan Laws: NOT(A AND B) = (NOT A) OR (NOT B) ; NOT(A OR B) = (NOT A) AND (NOT B).',
        'Binary Search Worst-Case Probes = floor(log2(n)) + 1 (n=100 -> 7 checks; n=1024 -> 11 checks); Linear Search = n checks.',
        'Complexity Ladder: Constant/Log/Linear/Polynomial (Reasonable) < Exponential 2^n / Factorial n! (Unreasonable -> Heuristics).',
        'RANDOM(a, b) = uniform integer from a to b INCLUSIVE (count of outcomes = b - a + 1).',
      ],
      decisionRules: [
        'When a procedure hits RETURN expr -> immediately exit the procedure and send expr back to caller.',
        'When an exact algorithm takes 2^n or n! steps -> use a Heuristic for a fast approximate solution.',
        'When a question asks about checking whether ANY arbitrary program halts -> classify as Undecidable.',
      ],
      cautions: [
        'Never use 0-based indexing on AP CSP Exam Reference Sheet list questions.',
        'Never confuse an Unreasonable-Time problem (solvable slowly) with an Undecidable problem (no universal algorithm exists).',
        'Binary search fails unpredictably on unsorted lists.',
      ],
    },
    {
      unit: 4,
      title: 'Internet Protocols, Packet Routing, Fault Tolerance & Parallel Speedup',
      purpose: 'Connects IP/TCP/UDP/DNS/HTTP layers, redundant graph min-cuts, and parallel/distributed computing speedup ceilings.',
      checklist: [
        'Match each protocol to its job: IP (address/route), TCP (reliable ordered), UDP (fast real-time), DNS (name->IP), HTTP (Web).',
        'Scan network diagrams for degree-1 nodes or single bridge links (single point of failure) to test fault tolerance.',
        'Check BOTH lower bounds on parallel time: (Sum / Processors) AND (Longest Indivisible Task + Sequential Overhead).',
      ],
      formulas: [
        'Parallel Speedup = Sequential Execution Time / Parallel Execution Time.',
        'Parallel Execution Time = Sequential Overhead + max(Processor_1 Load, Processor_2 Load, ..., Processor_k Load).',
        'IPv4 Address Space = 2^32 (~4.3 billion) vs. IPv6 Address Space = 2^128 (massive scalability).',
        'Fault Tolerance Margin = (Minimum cuts to disconnect network) - 1 simultaneous failures survived.',
      ],
      decisionRules: [
        'When live gaming or voice chat needs ultra-low latency -> choose UDP over TCP.',
        'When file downloads require exact ordered delivery -> choose TCP over UDP.',
        'When every node in a ring has 2 independent routes -> network survives any single link cut (2 cuts needed to disconnect).',
      ],
      cautions: [
        'The World Wide Web runs ON TOP of the Internet; it is not the entire Internet.',
        'Parallel speedup can never bypass the longest single indivisible task or dependent sequential chain.',
        'More total cables do not prevent disconnection if a single hub or bridge connects two clusters.',
      ],
    },
    {
      unit: 5,
      title: 'Digital Equity, Bias Audits, Creative Commons & Layered Cybersecurity',
      purpose: 'Unifies unintended impacts, digital divide and training-data bias, crowdsourcing, CC licensing, PII, MFA, and public-key cryptography.',
      checklist: [
        'Verify MFA uses at least two DIFFERENT factor categories: Know (password), Have (token/phone), Are (biometric).',
        'Lock in public-key confidentiality: Encrypt with RECIPIENT PUBLIC key; Decrypt with RECIPIENT PRIVATE key.',
        'Check whether web media carries explicit Creative Commons terms (BY, NC, SA) rather than assuming public visibility means public domain.',
      ],
      formulas: [
        'MFA Requirement = >= 2 independent categories among {Something You Know, Something You Have, Something You Are}.',
        'Symmetric Encryption = 1 shared secret key (fast, key-distribution risk) vs. Public-Key = Public encrypt + Private decrypt.',
        'HTTPS Trust Chain = Trusted Certificate Authority (CA) signs Website Digital Certificate -> verifies identity + TLS encryption.',
        'Creative Commons Modifiers: BY (credit author), NC (non-commercial only), SA (share derivatives under same license), ND (no derivatives).',
      ],
      decisionRules: [
        'When a voice or vision model underperforms on one group -> diagnose skewed/unrepresentative training data (computing bias).',
        'When volunteers submit scientific observations via mobile apps -> classify as Citizen Science crowdsourcing.',
        'When an email pressures urgent login clicks -> diagnose social-engineering Phishing (encryption alone cannot stop it).',
      ],
      cautions: [
        'Password + security question is NOT true MFA because both belong to "something you know."',
        'Never claim a recipient encrypts with their own private key for confidentiality (encrypt with recipient PUBLIC key).',
        'Freely viewing an image online never puts it in the public domain automatically.',
      ],
    },
  ];

  return specs.map((spec) => {
    const unit = CSP_UNITS[spec.unit - 1];
    return {
      id: `ap-csp-reference-${String(spec.unit).padStart(2, '0')}`,
      domainId: unit.id,
      domainLabel: unit.shortLabel,
      title: spec.title,
      purpose: spec.purpose,
      checklistLabel: 'Before answering',
      formulasLabel: 'Core rules & calculations',
      checklist: spec.checklist,
      formulas: spec.formulas,
      decisionRules: spec.decisionRules,
      cautions: spec.cautions,
      originalStudyAid: true,
      officialExamReference: false,
      releaseEligible: false,
    };
  });
}

function buildGlossary(chapters) {
  const rawTerms = [
    // Big Idea 1 (5)
    { unit: 1, sec: 1, term: 'Computing innovation', aliases: ['program-driven innovation'], definition: 'Any physical device, nonphysical software application, or computing concept that includes a computer program as an integral part of its function.' },
    { unit: 1, sec: 1, term: 'Pair programming', aliases: ['driver-navigator collaboration'], definition: 'Collaborative software technique in which a driver writes code while a navigator continuously reviews logic, catches edge cases, and guides structure.' },
    { unit: 1, sec: 2, term: 'Event-driven programming', aliases: ['asynchronous event handling'], definition: 'Programming paradigm where execution flow is triggered dynamically by user actions, timers, messages, or sensor events rather than running strictly linearly.' },
    { unit: 1, sec: 3, term: 'Logic error', aliases: ['semantic bug'], definition: 'Defect in algorithm design where a syntactically valid program runs to completion without crashing yet produces an unintended or incorrect output.' },
    { unit: 1, sec: 3, term: 'Run-time error', aliases: ['execution exception'], definition: 'Error that halts program execution dynamically when an illegal operation occurs, such as dividing by zero or indexing outside list bounds.' },
    // Big Idea 2 (5)
    { unit: 2, sec: 1, term: 'Overflow error', aliases: ['fixed-width integer overflow'], definition: 'Numerical error arising when an integer calculation produces a value larger than the maximum representable within a fixed binary bit width.' },
    { unit: 2, sec: 1, term: 'Round-off error', aliases: ['floating-point imprecision'], definition: 'Small representation discrepancy occurring because real numbers like 1/3 or 0.1 cannot be encoded exactly in finite binary floating-point bits.' },
    { unit: 2, sec: 2, term: 'Lossless compression', aliases: ['reversible compression'], definition: 'Data compression algorithm reducing file size by encoding redundancy while enabling exact 100% bit-for-bit reconstruction of the original data.' },
    { unit: 2, sec: 2, term: 'Lossy compression', aliases: ['irreversible media compression'], definition: 'Compression method achieving high size reduction by permanently discarding less perceptible audio or visual details, ideal for media streaming.' },
    { unit: 2, sec: 3, term: 'Metadata', aliases: ['data about data'], definition: 'Structured descriptive attributes attached to a file—such as timestamp, author, resolution, or GPS coordinates—that accelerate searching and organizing.' },
    // Big Idea 3 (5)
    { unit: 3, sec: 1, term: 'MOD operator', aliases: ['modulo remainder'], definition: 'Arithmetic operator returning the integer remainder after dividing one integer by another (e.g., 29 MOD 6 = 5), widely used for divisibility checks.' },
    { unit: 3, sec: 2, term: 'Procedural abstraction', aliases: ['modular procedure design'], definition: 'Packaging a reusable sequence of steps into a named parameterized procedure so callers invoke its behavior without needing internal implementation details.' },
    { unit: 3, sec: 3, term: 'Binary search', aliases: ['logarithmic sorted search'], definition: 'Divide-and-conquer search requiring a SORTED list that halves remaining candidates each probe, completing in at most floor(log2(n)) + 1 comparisons.' },
    { unit: 3, sec: 3, term: 'Heuristic', aliases: ['approximate algorithm'], definition: 'Practical problem-solving approach producing a fast, sufficiently good approximate solution when finding an exact optimal answer takes unreasonable time.' },
    { unit: 3, sec: 3, term: 'Undecidable problem', aliases: ['unsolvable decision problem'], definition: 'Decision problem (such as the Halting Problem) proven mathematically impossible for any single algorithm to answer correctly across all possible inputs.' },
    // Big Idea 4 (5)
    { unit: 4, sec: 1, term: 'Packet switching', aliases: ['dynamic packet routing'], definition: 'Internet communication design splitting data into numbered packets routed independently across routers and reassembled at the destination.' },
    { unit: 4, sec: 1, term: 'TCP vs. UDP', aliases: ['transport layer protocols'], definition: 'Core transport protocols: TCP guarantees reliable ordered delivery via retransmissions, whereas UDP trades reliability for fast low-latency streaming.' },
    { unit: 4, sec: 1, term: 'Domain Name System (DNS)', aliases: ['hierarchical name resolution'], definition: 'Distributed hierarchical directory translating human-readable domain names into numeric IPv4 or IPv6 addresses.' },
    { unit: 4, sec: 2, term: 'Fault tolerance', aliases: ['redundant resilience'], definition: 'Ability of a network or system to continue functioning smoothly despite component failures, achieved through redundant alternate pathways.' },
    { unit: 4, sec: 3, term: 'Parallel speedup', aliases: ['sequential-to-parallel ratio'], definition: 'Ratio of sequential single-processor runtime to multi-processor parallel runtime, bounded by sequential dependencies and longest indivisible tasks.' },
    // Big Idea 5 (5)
    { unit: 5, sec: 1, term: 'Digital divide', aliases: ['technology access gap'], definition: 'Inequitable access to computing hardware, high-speed internet, and digital skills shaped by socioeconomic, geographic, and demographic disparities.' },
    { unit: 5, sec: 1, term: 'Computing bias', aliases: ['algorithmic bias'], definition: 'Systematic unfairness in software outputs resulting from human assumptions, skewed historical training datasets, or unrepresentative testing.' },
    { unit: 5, sec: 2, term: 'Creative Commons', aliases: ['open content licensing'], definition: 'Standardized public copyright licenses enabling creators to grant explicit reuse permissions (attribution, non-commercial, share-alike) while keeping copyright.' },
    { unit: 5, sec: 3, term: 'Multifactor authentication (MFA)', aliases: ['multi-category identity verification'], definition: 'Security protocol requiring at least two independent authentication categories—something you know, something you have, or something you are.' },
    { unit: 5, sec: 3, term: 'Public-key encryption', aliases: ['asymmetric cryptography'], definition: 'Cryptographic scheme using a publicly shared key to encrypt confidential messages and a mathematically linked secret private key to decrypt them.' },
  ];

  return rawTerms.map((entry, idx) => {
    const chapter = chapters[entry.unit - 1];
    const section = chapter.sections[entry.sec - 1];
    return {
      id: `ap-csp-gloss-${String(idx + 1).padStart(2, '0')}`,
      term: entry.term,
      definition: entry.definition,
      aliases: entry.aliases,
      chapterIds: [chapter.id],
      domainIds: [chapter.domainId],
      linkage: {
        occurrences: [
          {
            chapterId: chapter.id,
            chapterTitle: chapter.title,
            domainId: chapter.domainId,
            domain: chapter.title,
            sectionId: section.id,
            sectionHeading: section.heading,
            occurrences: 1,
          },
        ],
      },
      reviewStatus: 'source-reviewed-editorial-pass',
      references: unitReferences(entry.unit),
    };
  });
}

function buildMisconceptions(items) {
  const byUnit = (unitNums) => items.filter((item) => unitNums.includes(Number(item.id.match(/-u(\d+)-/)[1]))).slice(0, 12).map((item) => item.id);

  const specs = [
    {
      slug: 'bit-width-and-compression',
      label: 'Linear Bit-Capacity Scaling & Lossy-to-Lossless Recovery',
      description: 'Learners think adding 2 bits adds only 2 more values instead of multiplying capacity by 4 (2^2), or assume saving a lossy JPEG as lossless PNG restores lost pixel quality.',
      remediationMove: 'Write 2^n immediately (each added bit DOUBLES capacity; max unsigned = 2^n - 1) and remember lossy discards detail permanently.',
      title: 'Securing Exponential Binary Capacity and Compression Boundaries',
      recognitionCue: 'You thought upgrading 8 bits to 10 bits adds 2 codes instead of 4x codes, or claimed lossless compression recovers lost JPEG detail.',
      repairQuestion: 'By what power of 2 did bit width increase, and was original detail already discarded irreversibly?',
      units: [2],
    },
    {
      slug: 'one-based-lists-and-repeat-until',
      label: '0-Based List Indexing & Inverting REPEAT UNTIL Stop Logic',
      description: 'Learners apply 0-based indexing on AP CSP Exam Reference Sheet lists (which are strictly 1-based) or read REPEAT UNTIL (cond) as looping while true instead of stopping when true.',
      remediationMove: 'Write 1, 2, 3, 4 above every AP CSP list element and translate REPEAT UNTIL (cond) into "keep running while cond is FALSE; stop once TRUE."',
      title: 'Eliminating AP CSP Pseudocode Indexing and Loop-Exit Traps',
      recognitionCue: 'You read list[2] as the third item instead of the second, or exited REPEAT UNTIL on the very first check because the condition started false.',
      repairQuestion: 'Did I number list positions starting at 1, and does REPEAT UNTIL stop when its condition turns TRUE?',
      units: [3],
    },
    {
      slug: 'binary-search-and-undecidability',
      label: 'Unsorted Binary Search & Confusing Intractable vs. Undecidable',
      description: 'Learners apply binary search to unsorted lists, or conflate unreasonable exponential-time problems (approximated by heuristics) with mathematically undecidable problems.',
      remediationMove: 'Verify SORTED order before binary search; keep three separate tiers: Polynomial (reasonable), Exponential/Factorial (unreasonable -> heuristics), Undecidable (no universal algorithm).',
      title: 'Distinguishing Search Preconditions, Heuristics, and Undecidability',
      recognitionCue: 'You used binary search on unsorted data, or called an exponential Traveling Salesperson problem mathematically undecidable.',
      repairQuestion: 'Is the input sorted, and is the problem merely slow for large n (unreasonable) or proven impossible for all inputs (undecidable)?',
      units: [3],
    },
    {
      slug: 'error-types-and-comments',
      label: 'Mixing Logic vs. Run-Time Errors & Comment Execution Myths',
      description: 'Learners mislabel wrong-formula outputs as run-time or syntax errors, or think adding documentation comments slows program execution.',
      remediationMove: 'Sort bugs cleanly: Grammar block -> Syntax; Mid-run crash (/0, out-of-bounds) -> Run-Time; Bit ceiling -> Overflow; Runs cleanly, wrong value -> Logic.',
      title: 'Classifying Program Errors and Testing Boundaries Accurately',
      recognitionCue: 'You called an off-by-one loop output a run-time crash, or thought removing comments accelerates program runtime.',
      repairQuestion: 'Did execution crash mid-run, fail to parse, exceed bit range, or finish smoothly with the wrong answer?',
      units: [1],
    },
    {
      slug: 'fault-tolerance-and-parallel-ceiling',
      label: 'Counting Total Edges vs. Single Points of Failure & Parallel Speedup Limits',
      description: 'Learners assume many total cables ensure fault tolerance despite a single bridge link, or divide total time by processor count without checking the longest indivisible task.',
      remediationMove: 'Hunt for single-cut bottlenecks on every topology graph; check parallel time >= max(Total/Processors, Longest Single Task + Sequential Overhead).',
      title: 'Mastering Network Redundancy Min-Cuts and Parallel Bottlenecks',
      recognitionCue: 'You ignored a single hub connecting two dense clusters, or predicted 3x speedup when one task alone took half the sequential time.',
      repairQuestion: 'Can removing ONE link or router split the network, and does one indivisible task cap minimum parallel completion time?',
      units: [4],
    },
    {
      slug: 'mfa-and-public-key-reversal',
      label: 'Two-Password "MFA" & Reversing Public-Key Encrypt/Decrypt Keys',
      description: 'Learners treat password + security question as valid MFA (both are knowledge factors) or reverse public-key cryptography by claiming senders encrypt with private keys for confidentiality.',
      remediationMove: 'Require 2+ DIFFERENT categories for MFA (Know + Have/Are); for confidential delivery, encrypt with RECIPIENT PUBLIC key and decrypt with RECIPIENT PRIVATE key.',
      title: 'Securing Multifactor Authentication and Public-Key Cryptography Rules',
      recognitionCue: 'You approved password + PIN as MFA, or had Bob encrypt a secret message to Alice using Alice private key.',
      repairQuestion: 'Do the authentication factors span two distinct categories, and which key is public (locks) vs. private (unlocks)?',
      units: [5],
    },
  ];

  const misconceptionFamilies = specs.map((spec) => ({
    id: `ap-csp-mf-${spec.slug}`,
    label: spec.label,
    description: spec.description,
    remediationMove: spec.remediationMove,
    remediationPlaybookId: `ap-csp-pb-${spec.slug}`,
    itemIds: byUnit(spec.units),
  }));

  const misconceptionRemediationPlaybooks = specs.map((spec) => ({
    id: `ap-csp-pb-${spec.slug}`,
    familyId: `ap-csp-mf-${spec.slug}`,
    familyLabel: spec.label,
    title: spec.title,
    recognitionCue: spec.recognitionCue,
    repairQuestion: spec.repairQuestion,
    stages: [
      {
        order: 1,
        id: 'recognize',
        label: 'Recognize',
        instruction: `Inspect the missed prompt and flag the exact wording or trace trap behind "${spec.label}" before rereading the options.`,
        requiredOutput: 'A two-line note identifying the tempting distractor clue and the CSP concept or pseudocode rule it violated.',
      },
      {
        order: 2,
        id: 'repair',
        label: 'Repair',
        instruction: spec.remediationMove,
        requiredOutput: 'A written step-by-step trace table, bit calculation, topology check, or security key diagram.',
      },
      {
        order: 3,
        id: 'practice',
        label: 'Targeted practice',
        instruction: 'Work two contrasting AP CSP scenarios side by side (a standard case and an edge-case variant) and justify why every distractor fails.',
        requiredOutput: 'Two annotated solutions verifying exact outputs and disqualifying all three distractors.',
      },
      {
        order: 4,
        id: 'retry',
        label: 'Retry & transfer',
        instruction: 'Re-attempt the missed item and solve an unfamiliar item from the same misconception family without notes.',
        requiredOutput: 'Accurate answers on both items paired with a one-sentence verification rule.',
      },
    ],
    status: 'internal-remediation-playbook',
    reviewStatus: 'source-reviewed-editorial-pass',
    releaseEligible: false,
  }));

  return { misconceptionFamilies, misconceptionRemediationPlaybooks };
}

function buildCspWorkshops() {
  const specs = [
    {
      unit: 1, topicIds: ['1.2', '1.3', '1.4'], taskType: 'Create PT Written Response 1: Program Design, Function & Purpose',
      title: 'Articulate program purpose, user input/output flow, and boundary test cases',
      prompt: 'Plan a Create Performance Task written-response outline describing a community bus-tracker app purpose, its input-to-output transformation, and two boundary test cases targeting distinct code paths. Planning exercise only; not an official AP prompt or scored rubric.',
      stimulus: 'Original synthetic scenario: Two students build TrailSafe, a hiking-trail check-in app that takes a hiker trail selection (dropdown input) and battery percentage (numeric input), stores active trail logs in a list `activeHikers`, and alerts rangers when battery drops below 15% or an empty trail list is queried. During testing, querying average battery on an empty list crashed the program.',
      taskParts: [
        'Explain the overall PURPOSE of TrailSafe for hikers and rangers (distinct from step-by-step code mechanics) and describe one specific input and resulting output.',
        'Classify the empty-list average crash among the four AP CSP error categories and explain a concrete code modification using selection to prevent it.',
        'Specify two distinct test calls (different parameter inputs) that execute two different conditional branches inside the alert procedure and state each expected result.',
      ],
      planningFrame: [
        { label: 'Purpose vs. Function', guidance: 'Purpose = improve hiker safety and rapid rescue response; Function = converts trail dropdown + battery number into list logs and ranger warnings.' },
        { label: 'Error Diagnosis', guidance: 'Empty-list division by LENGTH(activeHikers) = 0 is a RUN-TIME error; guard it with IF (LENGTH(activeHikers) = 0) before dividing.' },
        { label: 'Two Test Calls', guidance: 'Call 1: checkAlert(10) triggers battery < 15 branch -> outputs "Low Battery Ranger Alert"; Call 2: checkAlert(65) triggers ELSE branch -> outputs "Battery OK".' },
        { label: 'Collaboration Note', guidance: 'Describe how pair-programming navigator review or hiker feedback uncovered the empty-list and low-battery edge cases.' },
      ],
      successCriteria: [
        'Cleanly separates high-level user PURPOSE from technical input/output behavior without merely reading code line by line.',
        'Correctly identifies division by zero on an empty list as a run-time error and writes a clear IF guard before dividing.',
        'Provides two specific test inputs causing genuinely different code segments to execute with exact expected outputs.',
        'Connects iterative testing or collaboration feedback directly to improving program reliability.',
      ],
      commonPitfalls: [
        'Confusing program purpose ("uses an IF statement and a list") with user-facing problem solved.',
        'Calling an empty-list division crash a syntax error instead of a run-time error.',
        'Picking two test inputs (such as 10% and 12%) that execute the exact same conditional branch.',
        'Omitting the exact expected output or condition tested by each call.',
      ],
      sampleOutline: [
        'Purpose & I/O: TrailSafe improves backcountry safety by tracking hiker check-ins; hikers input trail name and phone battery %, producing live ranger alert displays.',
        'Bug fix: Computing average battery on an empty list divides by 0 (run-time error); adding IF (LENGTH(list) > 0) guards the division safely.',
        'Two calls: Call 1 checkAlert(10) satisfies battery < 15 and triggers the low-battery warning; Call 2 checkAlert(65) runs the ELSE branch and logs normal status.',
      ],
    },
    {
      unit: 2, topicIds: ['2.1', '2.2', '2.3'], taskType: 'Create PT Written Response 2A: Data Abstraction & Compression Trade-Offs',
      title: 'Justify list data abstraction, bit-width expansion, and lossless vs. lossy file storage',
      prompt: 'Plan an analytical CSP written response explaining how a list manages complexity in an audio-bird-survey app, calculating bit-width needs for 200 species, and justifying compression choices. Planning exercise only; not an official AP prompt or scored rubric.',
      stimulus: 'Original synthetic scenario: An ornithology app records calls from 200 regional bird species alongside text metadata (species ID, date, GPS coordinates) stored in parallel or structured lists `speciesLog`. Developers debate storing raw audio clips with lossy MP3 versus lossless FLAC while upgrading species ID codes from 7 bits to 8 bits.',
      taskParts: [
        'Explain specifically how storing entries in `speciesLog` manages program complexity compared with declaring 200 separate numbered variables.',
        'Calculate why 7 bits cannot uniquely encode all 200 bird species, prove why 8 bits suffices, and state how many extra codes upgrading to 10 bits would create.',
        'Recommend separate compression strategies for the text metadata CSV versus field-streamed audio previews and justify each choice on recoverability vs. file size.',
      ],
      planningFrame: [
        { label: 'List Abstraction', guidance: 'Explain that `speciesLog` lets one loop process ANY number of sightings without rewriting variable names when species counts grow.' },
        { label: 'Bit Math', guidance: 'Show 2^7 = 128 < 200 (too small -> overflow/collision); 2^8 = 256 >= 200 (sufficient); 10 bits gives 2^10 = 1,024 (4x as many as 8 bits).' },
        { label: 'Compression Split', guidance: 'CSV metadata/IDs -> LOSSLESS (exact digits and GPS required); mobile audio previews -> LOSSY (small bandwidth, slight imperceptible loss OK).' },
        { label: 'Data Caveat', guidance: 'Note that more volunteers logging backyard birds still cannot prove causation without addressing geographic sampling bias.' },
      ],
      successCriteria: [
        'Explains concretely how list abstraction simplifies scalability and iteration rather than giving vague "makes code shorter" claims.',
        'Verifies 2^7 = 128 < 200 <= 2^8 = 256 and 2^10 = 1,024 accurately.',
        'Assigns lossless compression to text/numeric metadata and lossy compression to bandwidth-constrained audio with clear trade-off reasoning.',
        'Notes data-cleaning or sampling-bias safeguards when interpreting crowdsourced bird totals.',
      ],
      commonPitfalls: [
        'Stating merely that lists "make code easier to read" without explaining how algorithms break or require rewriting without the list.',
        'Claiming 8 bits can represent 16 or 200 exact values instead of 2^8 = 256 (0 through 255).',
        'Recommending lossy compression for text CSV spreadsheets containing numeric IDs and GPS coordinates.',
        'Claiming re-saving a lossy MP3 as lossless WAV restores discarded high-frequency bird harmonics.',
      ],
      sampleOutline: [
        'Data abstraction: Storing sightings in `speciesLog` enables a single FOR EACH traversal to filter any dataset size; without it, every new entry would require hard-coded variables and repeated IF blocks.',
        'Binary capacity: 7 bits hold only 2^7 = 128 codes (< 200), whereas 8 bits hold 2^8 = 256 codes (sufficient); expanding to 10 bits quadruples capacity to 1,024 codes.',
        'Compression: Use lossless ZIP for CSV metadata so every GPS coordinate restores identically, and lossy MP3 for streamed audio previews to shrink cellular bandwidth.',
      ],
    },
    {
      unit: 3, topicIds: ['3.9', '3.10', '3.13'], taskType: 'Create PT Written Response 2B/2C: Procedural Abstraction & Algorithm Tracing',
      title: 'Design a parameterized list-filtering procedure and trace 1-based execution',
      prompt: 'Plan a Create Performance Task response detailing a student-developed parameterized procedure incorporating sequencing, selection, and iteration over a 1-based list, plus comparing linear vs. binary search. Planning exercise only; not an official AP prompt or scored rubric.',
      stimulus: 'Original synthetic scenario: A student writes `PROCEDURE countMatching(scores, minVal)` which initializes `total <- 0`, loops `FOR EACH item IN scores`, increments `total` when `item >= minVal AND (item MOD 2 = 0)`, and returns `total`. The student tests it on `scores <- [14, 7, 22, 9, 30, 5]` with `minVal <- 10`, and also evaluates whether binary search can locate `22` directly in `scores`.',
      taskParts: [
        'Trace `countMatching([14, 7, 22, 9, 30, 5], 10)` element by element and identify exact lines implementing sequencing, selection, and iteration.',
        'Explain how the parameters `scores` and `minVal` make `countMatching` more general and reusable than hard-coding the list and threshold 10 inside the procedure.',
        'Explain why binary search CANNOT safely locate `22` in the unsorted list `scores` and compare worst-case comparisons for linear vs. binary search on 1,024 sorted items.',
      ],
      planningFrame: [
        { label: 'Code Trace', guidance: 'Check 14 (>=10 & even -> 1), 7 (no), 22 (>=10 & even -> 2), 9 (no), 30 (>=10 & even -> 3), 5 (no) -> returns 3.' },
        { label: 'Control Flow', guidance: 'Sequencing: init `total <- 0` before loop & return after; Iteration: `FOR EACH item IN scores`; Selection: `IF (item >= minVal AND item MOD 2 = 0)`.' },
        { label: 'Parameter Value', guidance: 'Parameters let callers pass any list and any minimum cutoff (e.g., 50 or 80) without duplicating procedure code.' },
        { label: 'Search Limits', guidance: 'Binary search requires SORTED order (`scores` is unsorted); on 1,024 sorted items, binary takes <= 11 probes vs. 1,024 linear.' },
      ],
      successCriteria: [
        'Traces every single element of `[14, 7, 22, 9, 30, 5]` cleanly to the exact return value `3`.',
        'Correctly identifies sequencing, selection, and iteration inside the student procedure.',
        'Explains concretely how parameters generalize behavior across multiple calls without rewriting code.',
        'States the sorted-list prerequisite for binary search and computes exact worst-case comparison counts (11 vs. 1,024).',
      ],
      commonPitfalls: [
        'Forgetting the `MOD 2 = 0` even check or including `9` despite `9 < 10`.',
        'Describing parameters without explaining how passing different arguments changes output.',
        'Claiming binary search works on `[14, 7, 22, 9, 30, 5]` without sorting first.',
        'Reporting binary search worst-case comparisons on 1,024 items as 512 instead of 11.',
      ],
      sampleOutline: [
        'Trace & structures: Sequencing initializes total <- 0 before iterating FOR EACH item and selecting item >= 10 AND even; matching 14, 22, and 30 returns 3.',
        'Procedural abstraction: Parameters scores and minVal generalize the filter so any dataset or threshold reuses one tested block instead of cloning logic.',
        'Search efficiency: Binary search fails on unsorted scores because halving can discard 22; on 1,024 sorted records, binary needs at most 11 checks vs. 1,024 linear.',
      ],
    },
    {
      unit: 4, topicIds: ['4.1', '4.2', '4.3'], taskType: 'Written Analysis: Packet Routing, Fault Tolerance & Parallel Speedup',
      title: 'Evaluate network redundancy bottlenecks and compute multi-processor speedup bounds',
      prompt: 'Plan an engineering analysis evaluating fault tolerance in a regional school-district network and computing exact parallel speedup across multi-core servers. Planning exercise only; not an official AP prompt or scored rubric.',
      stimulus: 'Original synthetic scenario: A district links 5 schools in a closed ring (S1-S2-S3-S4-S5-S1) while connecting the ring to the central cloud router C through a SINGLE fiber line from S1 to C. Meanwhile, nightly grading runs four independent batch jobs taking 30s, 25s, 20s, and 15s (plus a separate scenario with 60s, 30s, 20s, and 10s).',
      taskParts: [
        'Evaluate whether the 5-school ring itself is fault-tolerant against 1 link failure versus whether the S1-to-C cloud connection is fault-tolerant, and propose one concrete cable addition to fix the bottleneck.',
        'Explain how TCP/IP packet switching delivers a multi-megabyte gradebook file cleanly even if packets travel along opposite directions around the ring and arrive out of order.',
        'Calculate sequential runtime, optimal 2-processor parallel runtime, and speedup for [30, 25, 20, 15], then explain why adding a 4th processor cannot push [60, 30, 20, 10] below 60 seconds.',
      ],
      planningFrame: [
        { label: 'Topology Audit', guidance: 'Ring survives any 1 internal break (min 2 cuts to split ring), YET S1-C is a single point of failure -> add a backup fiber from S3 or S4 to C.' },
        { label: 'TCP/IP Packets', guidance: 'IP routes numbered packets dynamically around failures; TCP uses sequence numbers to reorder out-of-order packets and resend any lost packet.' },
        { label: 'Parallel Math 1', guidance: 'Sequential = 30+25+20+15 = 90s; 2 processors optimal split {30,15}=45s and {25,20}=45s -> parallel = 45s -> speedup = 90/45 = 2.0.' },
        { label: 'Bottleneck Cap', guidance: 'For [60, 30, 20, 10] (seq 120s), the indivisible 60s job caps minimum parallel time at 60s regardless of processor count -> max speedup = 120/60 = 2.0.' },
      ],
      successCriteria: [
        'Distinguishes the fault-tolerant ring (survives 1 cut) from the single-point-of-failure bridge S1-C and adds a redundant path from another ring node to C.',
        'Accurately assigns dynamic routing to IP and ordered reliable reassembly to TCP.',
        'Computes exact 45s parallel time and 2.0 speedup for [30, 25, 20, 15] on 2 processors.',
        'Explains why the 60s indivisible task caps [60, 30, 20, 10] at 60s (speedup 2.0) even on 4 or 10 processors.',
      ],
      commonPitfalls: [
        'Claiming the entire district network is fault-tolerant simply because the 5 schools form a ring, missing the single S1-C bridge.',
        'Stating that packets arriving out of order corrupt the gradebook under TCP.',
        'Dividing 120s by 4 processors to report 30s (speedup 4.0) while ignoring the 60s indivisible task.',
        'Confusing UDP (unreliable low-latency) with TCP (reliable ordered reassembly) for file transfers.',
      ],
      sampleOutline: [
        'Fault tolerance: The 5-school ring survives any single link failure (requires 2 cuts), yet S1-C is a single point of failure; adding a redundant fiber from S3 to C eliminates that bottleneck.',
        'Packet switching: IP routes packets dynamically along live ring paths while TCP reorders numbered packets and retransmits missing ones.',
        'Parallel speedup: [30,25,20,15] runs in 90s sequentially and 45s across 2 balanced cores (speedup 2.0); [60,30,20,10] (120s) is capped at 60s (speedup 2.0) by its indivisible 60s job.',
      ],
    },
    {
      unit: 5, topicIds: ['5.2', '5.3', '5.5', '5.6'], taskType: 'Written Analysis: Computing Impacts, Bias Mitigation & Cybersecurity',
      title: 'Audit an educational innovation for digital divide, bias, licensing, and MFA/PKI security',
      prompt: 'Plan a responsible-computing brief evaluating a student-scholarship mobile platform for digital-divide equity, algorithmic bias, Creative Commons attribution, MFA, and public-key encryption. Planning exercise only; not an official AP prompt or scored rubric.',
      stimulus: 'Original synthetic scenario: A nonprofit launches GrantMatch, a smartphone app that scores student scholarship essays using a model trained only on past winners from affluent urban prep schools, collects student SSNs and home addresses (PII), uses password + security-question login, and embeds CC-BY-NC photos inside a paid partner tier.',
      taskParts: [
        'Identify both the digital-divide risk and the algorithmic-bias risk built into GrantMatch, and propose one concrete technical or policy mitigation for each.',
        'Diagnose why password + security-question login fails true Multifactor Authentication (MFA) and explain how public-key encryption plus a Certificate Authority protect student PII over HTTPS.',
        'Identify the exact intellectual-property violation in embedding CC-BY-NC photos inside a paid commercial tier and specify a lawful remedy.',
      ],
      planningFrame: [
        { label: 'Equity & Bias', guidance: 'Smartphone-only access widens the socioeconomic/rural digital divide (add web/library kiosk/offline option); affluent prep-school training set encodes computing bias (retrain on diverse audited essays).' },
        { label: 'True MFA', guidance: 'Password + security question are BOTH "something you know" (single-factor); replace security question with a hardware key or SMS/authenticator app token ("something you have").' },
        { label: 'PKI & HTTPS', guidance: 'Trusted CA validates GrantMatch digital certificate; client encrypts session setup using server PUBLIC key so only server PRIVATE key decrypts student PII.' },
        { label: 'CC-BY-NC Rule', guidance: 'NC prohibits commercial use -> remove photos from paid tier, obtain commercial license, or switch to CC-BY / public-domain images with proper credit.' },
      ],
      successCriteria: [
        'Separates digital-divide access barriers from training-data algorithmic bias with concrete, actionable remedies for both.',
        'Explicitly explains why password + security question fails MFA (same factor category) and specifies a valid second category.',
        'States correct public-key direction (encrypt with recipient/server public key, decrypt with private key) and CA identity verification.',
        'Correctly interprets CC-BY-NC (Attribution + Non-Commercial) and proposes a compliant fix.',
      ],
      commonPitfalls: [
        'Treating password + security question as valid two-factor authentication.',
        'Reversing public-key encryption (claiming clients encrypt secrets with the server private key).',
        'Claiming Creative Commons automatically allows commercial resale as long as the photographer is credited.',
        'Assuming an automated essay algorithm is automatically neutral simply because it runs on a computer.',
      ],
      sampleOutline: [
        'Equity & bias: Smartphone-only entry widens the digital divide (provide library/web access); training strictly on affluent prep essays creates computing bias (audit and diversify training data).',
        'Security: Password + security question are both knowledge factors (not MFA)—add a phone authenticator token; HTTPS verifies identity via CA certificates and encrypts with the server public key.',
        'Licensing: Paid-tier use violates CC-BY-NC (Non-Commercial); switch to CC-BY assets with attribution or purchase commercial rights.',
      ],
    },
  ];

  return specs.map((spec) => {
    const chapterId = `ap-csp-ch-${String(spec.unit).padStart(2, '0')}`;
    return {
      id: `ap-csp-workshop-${String(spec.unit).padStart(2, '0')}`,
      taskType: spec.taskType,
      title: spec.title,
      prompt: spec.prompt,
      stimulus: spec.stimulus,
      taskParts: spec.taskParts.slice(),
      planningFrame: spec.planningFrame.map((step) => ({ label: step.label, guidance: step.guidance })),
      successCriteria: spec.successCriteria.slice(),
      commonPitfalls: spec.commonPitfalls.slice(),
      sampleOutline: spec.sampleOutline.slice(),
      unitIds: [spec.unit],
      chapterId,
      topicIds: spec.topicIds.slice(),
      references: unitReferences(spec.unit),
      unscored: true,
      automatedScoring: false,
      scorePrediction: false,
      officialItem: false,
      syntheticStimulus: true,
      expertReviewStatus: 'pending',
      releaseEligible: false,
      rights: {
        secureCollegeBoardContentUsed: false,
        copiedOrRephrasedOfficialPrompt: false,
        copiedOfficialRubric: false,
        originalStimulus: true,
        status: 'pending-independent-rights-review',
      },
      accessibility: {
        textFirst: true,
        linearReadingOrder: true,
        promptPartsIndependentlyNavigable: true,
        visualDependence: false,
        handsFreeContentCompatible: true,
      },
      reviewStatus: 'source-reviewed-editorial-pass',
      reviewNote: WORKSHOP_REVIEW_NOTE,
    };
  });
}

function buildFlashcards(chapters) {
  return chapters.flatMap((chapter, chIndex) =>
    chapter.sections.map((section, secIndex) => ({
      id: secIndex === 0
        ? `ap-csp-card-${String(chIndex + 1).padStart(2, '0')}`
        : `ap-csp-card-${String(chIndex + 1).padStart(2, '0')}-s${secIndex + 1}`,
      chapterId: chapter.id,
      sectionId: section.id,
      domainId: chapter.domainId,
      domain: chapter.domain,
      front: secIndex === 0
        ? chapter.objectives[0]
        : `What core AP CSP principle, trace rule, or trade-off governs ${section.heading}?`,
      back: `${(section.content || '').split('. ').slice(0, 2).join('. ').replace(/\.+$/, '')}.`,
      reviewStatus: 'source-reviewed-editorial-pass',
      references: chapter.references.slice(),
      reviewNote: 'Original AP Computer Science Principles foundation study card; independent subject-expert review remains pending.',
    }))
  );
}

function buildMemoryAids(chapters) {
  const cues = [
    'Syntax = grammar block; Run-Time = mid-run crash (/0, bounds); Overflow = exceeds n-bit ceiling; Logic = runs cleanly with wrong output.',
    'n bits = 2^n values (0 to 2^n - 1); +k bits = 2^k times capacity; Lossless = exact recovery (code/CSV), Lossy = smaller media; Correlation != Causation.',
    'AP CSP lists are 1-BASED (list[1] first); REPEAT UNTIL stops when TRUE; Binary Search needs SORTED list (floor(log2 n)+1 checks); Slow != Undecidable.',
    'IP routes packets, TCP reorders reliably, UDP is fast real-time, DNS maps names; Hunt single-cut bridges for fault tolerance; Parallel time >= Longest Task.',
    'MFA = 2+ DIFFERENT factor types (Know + Have/Are); Public-Key = Encrypt with Recipient PUBLIC, Decrypt with Recipient PRIVATE; Web visibility != Public Domain.',
  ];
  return chapters.map((chapter, index) => ({
    id: `ap-csp-memory-${String(index + 1).padStart(2, '0')}`,
    chapterId: chapter.id,
    type: 'reasoning cue',
    title: `${CSP_UNITS[index].shortLabel}: high-yield reasoning anchor`,
    content: cues[index],
    tags: chapter.sections[0].keyTerms.slice(0, 4),
    domain: chapter.domain,
    references: chapter.references.slice(),
    reviewStatus: 'source-reviewed-editorial-pass',
    reviewNote: 'Original AP Computer Science Principles retrieval cue; independent subject-expert and accessibility validation remain pending.',
  }));
}

function buildRoutingAndStudyPlans(chapters, items, flashcards, memoryAids, quickReference, diagrams, playbooks) {
  const topicDiagnosticRoutes = [];
  chapters.forEach((chapter, chIdx) => {
    const unit = CSP_UNITS[chIdx];
    const memoryAidId = memoryAids[chIdx].id;
    chapter.sections.forEach((section, secIdx) => {
      const group = unit.sectionGroups[secIdx];
      const secItems = items.filter((item) => item.learningSectionId === section.id);
      const secItemIds = secItems.map((item) => item.id);
      const third = Math.max(1, Math.floor(secItemIds.length / 3));
      const fIds = secItemIds.slice(0, third);
      const dIds = secItemIds.slice(third, third * 2);
      const tIds = secItemIds.slice(third * 2);
      const card = flashcards.find((c) => c.sectionId === section.id);
      const check = chapter.knowledgeChecks[secIdx];
      const pb = playbooks[chIdx % playbooks.length];
      const routeId = `ap-csp-diagnostic-u${unit.number}-s${secIdx + 1}`;
      topicDiagnosticRoutes.push({
        id: routeId,
        unitId: unit.id,
        unitNumber: unit.number,
        chapterId: chapter.id,
        sectionIds: [section.id],
        flashcardIds: card ? [card.id] : [],
        memoryAidIds: [memoryAidId],
        knowledgeCheckIds: check ? [check.id] : [],
        topicRouteId: group.topics[0],
        topicLabel: section.heading,
        frameworkTopicIds: group.topics.slice(),
        learningObjectiveId: `ap-csp-lo-${group.topics[0].replace('.', '-')}`,
        itemIds: secItemIds,
        diagnosticSets: [
          {
            id: `${routeId}-foundation`,
            stage: 'foundation',
            label: 'Foundation concept check',
            purpose: 'Verify core definitions, abstractions, and baseline AP CSP mechanisms.',
            sectionId: section.id,
            itemIds: fIds,
            secureAction: 'Continue to the depth set.',
            needsRepairAction: `Open ${pb.id} at the recognize/repair stage, review ${section.heading}, and retry this set.`,
            evidenceUse: 'Learner reflection and deterministic formative routing only.',
            unscored: true,
            automatedScoring: false,
            officialScore: false,
            readinessInference: false,
            releaseEligible: false,
          },
          {
            id: `${routeId}-depth`,
            stage: 'depth',
            label: 'Depth and code/data tracing check',
            purpose: 'Verify binary/compression math, 1-based pseudocode tracing, network topology, and security rules.',
            sectionId: section.id,
            itemIds: dIds.length ? dIds : fIds,
            secureAction: 'Continue to the transfer set.',
            needsRepairAction: `Open ${pb.id} at the practice stage, rework the section data table, and retry this set.`,
            evidenceUse: 'Learner reflection and deterministic formative routing only.',
            unscored: true,
            automatedScoring: false,
            officialScore: false,
            readinessInference: false,
            releaseEligible: false,
          },
          {
            id: `${routeId}-transfer`,
            stage: 'transfer',
            label: 'Transfer and systems-trade-off check',
            purpose: 'Apply principles to unfamiliar algorithms, distributed trade-offs, and ethical scenarios.',
            sectionId: section.id,
            itemIds: tIds.length ? tIds : secItemIds.slice(-1),
            secureAction: 'Record a reflection and advance to the next section route.',
            needsRepairAction: `Open ${pb.id} at the retry stage and re-check the transfer move for ${section.heading}.`,
            evidenceUse: 'Learner reflection and deterministic formative routing only.',
            unscored: true,
            automatedScoring: false,
            officialScore: false,
            readinessInference: false,
            releaseEligible: false,
          },
        ],
        requiredSetOrder: [`${routeId}-foundation`, `${routeId}-depth`, `${routeId}-transfer`],
        misconceptionBoundary: section.commonMisconceptions[0],
        studyMove: section.transferMove,
        remediationPlaybookId: pb.id,
        routingRules: [
          { signal: 'foundation-needs-repair', action: 'Complete recognize and repair steps, then retry the foundation set.' },
          { signal: 'depth-needs-repair', action: 'Rework the section trace table and binary/complexity checks, then retry.' },
          { signal: 'transfer-needs-repair', action: 'Complete transfer reflection and trade-off check, then retry.' },
          { signal: 'set-secure', action: 'Advance to the next required set; after transfer, choose the next route.' },
        ],
        routingMode: 'learner-controlled-deterministic-formative',
        unscored: true,
        automatedScoring: false,
        officialScore: false,
        readinessInference: false,
        psychometricInference: false,
        reviewStatus: 'source-reviewed-editorial-pass',
        releaseEligible: false,
      });
    });
  });

  const studySessionPlans = chapters.map((chapter, idx) => {
    const unit = CSP_UNITS[idx];
    const unitItems = items.filter((item) => item.domainId === unit.id).slice(0, 12).map((item) => item.id);
    const refCard = quickReference[idx];
    const diagram = diagrams[idx];
    const pb = playbooks[idx % playbooks.length];
    return {
      id: `ap-computer-science-principles-foundation-pilot-session-ch-${String(unit.number).padStart(2, '0')}`,
      title: `${unit.label} guided study session`,
      sessionType: 'unit-launch',
      purpose: `Move through "${unit.label}" (${unit.shortLabel}) from high-yield quick-reference review and concept flow to worked trace tables, targeted practice, and misconception repair in 40 minutes.`,
      durationMinutes: 40,
      chapterId: chapter.id,
      itemIds: unitItems,
      steps: [
        { order: 1, id: 'orient', label: 'Orient', durationMinutes: 5, action: `Read chapter takeaways for "${unit.label}" and review the "${refCard.title}" quick-reference checklist.` },
        { order: 2, id: 'study-visual', label: 'Core study and diagram', durationMinutes: 10, action: `Study the three chapter sections and trace "${diagram.title}" step by step with its text equivalent.` },
        { order: 3, id: 'applied-retrieval', label: 'Applied retrieval', durationMinutes: 10, action: `Complete the worked tables and three inline knowledge checks across "${unit.shortLabel}" without peeking.` },
        { order: 4, id: 'targeted-drill', label: 'Targeted question drill', durationMinutes: 10, action: `Complete ${unitItems.length} linked practice items for "${unit.label}" and hand-trace every bit or loop.` },
        { order: 5, id: 'repair-reflect', label: 'Trap repair and reflection', durationMinutes: 5, action: `For any missed item, run "${pb.title}" and log one concrete check before your next set.` },
      ],
      status: 'internal-study-session',
      reviewStatus: 'source-reviewed-editorial-pass',
      releaseEligible: false,
    };
  });

  // Add 3 cumulative mixed-unit sessions (8 total)
  const bi1to2 = CSP_UNITS.slice(0, 2).flatMap((u) => items.filter((i) => i.domainId === u.id).slice(0, 7).map((i) => i.id));
  const bi3Focus = items.filter((i) => i.domainId === 'algorithms-and-programming').slice(0, 15).map((i) => i.id);
  const bi4to5 = CSP_UNITS.slice(3, 5).flatMap((u) => items.filter((i) => i.domainId === u.id).slice(0, 8).map((i) => i.id));
  studySessionPlans.push(
    {
      id: 'ap-computer-science-principles-foundation-pilot-session-mixed-01',
      title: 'Big Ideas 1-2 Collaboration, Debugging, Binary & Compression Synthesis',
      sessionType: 'cumulative-mixed',
      purpose: 'Interleave error classification, binary/hex conversions, bit-width capacity, lossless vs. lossy compression, and metadata/data bias in 45 minutes.',
      durationMinutes: 45,
      chapterId: chapters[1].id,
      itemIds: bi1to2,
      steps: [
        { order: 1, id: 'orient', label: 'Quick-reference sweep', durationMinutes: 5, action: 'Review Big Ideas 1-2 cards: four error types, 2^n capacity, hex nibbles, and compression ratios.' },
        { order: 2, id: 'mixed-drill', label: 'Interleaved practice', durationMinutes: 25, action: 'Complete the 14 interleaved items spanning Creative Development and Data.' },
        { order: 3, id: 'repair', label: 'Cross-unit review', durationMinutes: 15, action: 'Re-trace missed binary conversions and verify data-cleaning vs. correlation boundaries.' },
      ],
      status: 'internal-study-session',
      reviewStatus: 'source-reviewed-editorial-pass',
      releaseEligible: false,
    },
    {
      id: 'ap-computer-science-principles-foundation-pilot-session-mixed-02',
      title: 'Big Idea 3 Deep Dive: AP CSP Pseudocode, 1-Based Lists, Robots & Complexity',
      sessionType: 'cumulative-mixed',
      purpose: 'Practice intensive Exam Reference Sheet code tracing across variables, REPEAT UNTIL, 1-based lists, robot grids, binary search, and undecidability.',
      durationMinutes: 45,
      chapterId: chapters[2].id,
      itemIds: bi3Focus,
      steps: [
        { order: 1, id: 'orient', label: 'Reference-sheet rules', durationMinutes: 5, action: 'Lock in 1-based list numbering, REPEAT UNTIL stop-on-true, and sorted binary-search bounds.' },
        { order: 2, id: 'mixed-drill', label: 'Code-tracing drill', durationMinutes: 25, action: 'Hand-trace all 15 Big Idea 3 items using explicit variable state tables.' },
        { order: 3, id: 'repair', label: 'Create PT workshop', durationMinutes: 15, action: 'Outline the Big Idea 3 Create PT procedural-abstraction workshop.' },
      ],
      status: 'internal-study-session',
      reviewStatus: 'source-reviewed-editorial-pass',
      releaseEligible: false,
    },
    {
      id: 'ap-computer-science-principles-foundation-pilot-session-mixed-03',
      title: 'Big Ideas 4-5 Networks, Parallel Speedup, Ethics & Cybersecurity Capstone',
      sessionType: 'cumulative-mixed',
      purpose: 'Interleave TCP/UDP/DNS/IP layers, fault-tolerant graph min-cuts, parallel speedup bottlenecks, bias, Creative Commons, MFA, and public-key crypto.',
      durationMinutes: 45,
      chapterId: chapters[4].id,
      itemIds: bi4to5,
      steps: [
        { order: 1, id: 'orient', label: 'Protocol & security sweep', durationMinutes: 5, action: 'Review TCP vs. UDP, single-point-of-failure checks, MFA factor types, and public-key direction.' },
        { order: 2, id: 'mixed-drill', label: 'Interleaved practice', durationMinutes: 25, action: 'Complete all 16 interleaved items spanning Systems/Networks and Impact of Computing.' },
        { order: 3, id: 'repair', label: 'Capstone brief', durationMinutes: 15, action: 'Outline one Big Idea 4 or Big Idea 5 written-response workshop.' },
      ],
      status: 'internal-study-session',
      reviewStatus: 'source-reviewed-editorial-pass',
      releaseEligible: false,
    }
  );

  const spacedReviewPlans = chapters.map((chapter, idx) => {
    const unit = CSP_UNITS[idx];
    return {
      id: `ap-computer-science-principles-foundation-pilot-spaced-ch-${String(unit.number).padStart(2, '0')}`,
      topicId: chapter.id,
      topicLabel: `${unit.number}. ${unit.label}`,
      unitId: unit.id,
      chapterId: chapter.id,
      cadenceStages: [
        { order: 1, id: 'same-day-retry', label: 'Same-day retry', intervalHours: 0, action: 'Retry missed checks and trace the Big Idea concept flow from memory', completionEvidence: `Record one corrected trace or rationale for "${unit.label}".` },
        { order: 2, id: 'next-day-recall', label: 'Next-day recall', intervalHours: 24, action: 'Recall chapter takeaways, glossary terms, and flashcards without notes', completionEvidence: 'Retrieve binary rules, pseudocode conventions, and protocol/security roles from memory.' },
        { order: 3, id: 'three-day-transfer', label: 'Three-day transfer', intervalHours: 72, action: 'Rework a pseudocode trace, binary conversion, or parallel speedup with new numbers', completionEvidence: 'Confirm exact output under changed boundary inputs.' },
        { order: 4, id: 'seven-day-mixed', label: 'Seven-day mixed check', intervalHours: 168, action: 'Run a mixed Big-Idea practice set and verify misconception traps stay closed', completionEvidence: 'Confirm independent accuracy across all five AP CSP Big Ideas.' },
      ],
      intervalHours: [0, 24, 72, 168],
      status: 'internal-spaced-review-plan',
      reviewStatus: 'source-reviewed-editorial-pass',
      releaseEligible: false,
    };
  });

  const unitReviewRoutes = chapters.map((chapter, idx) => {
    const unit = CSP_UNITS[idx];
    const unitItemIds = items.filter((i) => i.domainId === unit.id).map((i) => i.id);
    return {
      id: `ap-computer-science-principles-foundation-pilot-unit-review-${String(unit.number).padStart(2, '0')}`,
      unitId: unit.id,
      unitNumber: unit.number,
      unitLabel: unit.label,
      chapterId: chapter.id,
      topicDiagnosticRouteIds: chapter.sections.map((s) => s.id),
      itemIds: unitItemIds,
      mixedPracticeItemIds: unitItemIds.slice(0, 12),
      purpose: `Consolidate "${unit.label}" (${unit.shortLabel}) across 3 lessons and ${unitItemIds.length} linked practice items.`,
      status: 'internal-unit-review-route',
      reviewStatus: 'source-reviewed-editorial-pass',
      releaseEligible: false,
    };
  });

  const foundationalIds = items.filter((i) => i.difficulty === 'foundational').slice(0, 40).map((i) => i.id);
  const moderateIds = items.filter((i) => i.difficulty === 'moderate').slice(0, 40).map((i) => i.id);
  const challengingIds = items.filter((i) => i.difficulty === 'challenging' || i.practiceId === 'CTP4' || i.practiceId === 'CTP2').slice(0, 40).map((i) => i.id);

  const reviewLadders = [
    {
      id: 'ap-computer-science-principles-foundation-pilot-ladder-01-foundation',
      order: 1,
      label: 'Foundation computing concepts, data, and protocols',
      studyMode: 'foundation',
      purpose: 'Build reliable recall across collaboration, error types, binary/compression fundamentals, protocols, and digital ethics.',
      focus: ['Creative Development', 'Data', 'Impact of Computing'],
      itemIds: foundationalIds,
      status: 'internal-review-ladder',
      reviewStatus: 'source-reviewed-editorial-pass',
      releaseEligible: false,
    },
    {
      id: 'ap-computer-science-principles-foundation-pilot-ladder-02-depth',
      order: 2,
      label: 'Applied pseudocode tracing, networks, and security',
      studyMode: 'depth',
      purpose: 'Strengthen tracing across conditionals, REPEAT UNTIL, 1-based lists, procedures, fault tolerance, and public-key crypto.',
      focus: ['Algorithms & Programming', 'Systems & Networks', 'Impact of Computing'],
      itemIds: moderateIds,
      status: 'internal-review-ladder',
      reviewStatus: 'source-reviewed-editorial-pass',
      releaseEligible: false,
    },
    {
      id: 'ap-computer-science-principles-foundation-pilot-ladder-03-transfer',
      order: 3,
      label: 'Quantitative tracing, robot grids, complexity, and speedup',
      studyMode: 'transfer',
      purpose: 'Master bit-width math, robot grid routines, binary search worst cases, heuristics/undecidability, and parallel speedup ceilings.',
      focus: ['Code Analysis', 'Algorithms & Programming', 'Systems & Networks'],
      itemIds: challengingIds,
      status: 'internal-review-ladder',
      reviewStatus: 'source-reviewed-editorial-pass',
      releaseEligible: false,
    },
  ];

  const practiceForms = ['A', 'B', 'C'].map((letter, formIdx) => {
    const formItems = [];
    for (let i = formIdx; i < items.length && formItems.length < 60; i += 3) {
      formItems.push(items[i].id);
    }
    return {
      id: `ap-computer-science-principles-foundation-pilot-form-internal-${letter.toLowerCase()}`,
      title: `Internal practice form ${letter} (AP Computer Science Principles Foundation Pilot)`,
      formType: 'internal-selected-response-form',
      itemIds: formItems,
      topicIds: chapters.map((c) => c.id),
      unitIds: CSP_UNITS.map((u) => u.id),
      status: 'internal-practice-form',
      reviewStatus: 'source-reviewed-editorial-pass',
      releaseEligible: false,
    };
  });

  return {
    topicDiagnosticRoutes,
    studySessionPlans,
    spacedReviewPlans,
    unitReviewRoutes,
    reviewLadders,
    practiceForms,
  };
}

module.exports = {
  buildQuickReferenceCards,
  buildGlossary,
  buildMisconceptions,
  buildCspWorkshops,
  buildFlashcards,
  buildMemoryAids,
  buildRoutingAndStudyPlans,
};
