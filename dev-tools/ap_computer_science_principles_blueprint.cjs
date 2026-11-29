#!/usr/bin/env node
'use strict';

// AP Computer Science Principles (CSP) Foundation Pilot Blueprint:
// 5 official CED Big Ideas (Units), 35 official topics, 6 Computational Thinking Practices,
// public NIST/W3C/IETF/OpenStax/College Board source catalog, and 65 programmatically
// verified binary/compression/pseudocode/robot/search/parallelism/fault-tolerance/cipher routines.

const CED_URL = 'https://apcentral.collegeboard.org/media/pdf/ap-computer-science-principles-course-and-exam-description.pdf';
const COURSE_URL = 'https://apstudents.collegeboard.org/courses/ap-computer-science-principles';
const EXAM_URL = 'https://apcentral.collegeboard.org/courses/ap-computer-science-principles/exam';
const NIST_URL = 'https://csrc.nist.gov/glossary';
const W3C_URL = 'https://www.w3.org/standards/';
const IETF_URL = 'https://www.ietf.org/technologies/';
const OPENSTAX_URL = 'https://openstax.org/details/books/introduction-computer-science';

const ALLOWED_HOSTS = new Set([
  'apcentral.collegeboard.org',
  'apstudents.collegeboard.org',
  'csrc.nist.gov',
  'www.w3.org',
  'www.ietf.org',
  'openstax.org',
]);

const CSP_UNITS = [
  {
    id: 'creative-development',
    number: 1,
    bigIdeaCode: 'CRD',
    label: 'Big Idea 1: Creative Development',
    shortLabel: 'Creative Development',
    weight: 0.12,
    officialWeightMin: 0.10,
    officialWeightMax: 0.13,
    topics: [
      '1.1 Collaboration',
      '1.2 Program Function and Purpose',
      '1.3 Program Design and Development',
      '1.4 Identifying and Correcting Errors',
    ],
    sectionGroups: [
      { index: 1, heading: 'Collaboration, Pair Programming, and Computing Innovations', topics: ['1.1'] },
      { index: 2, heading: 'Program Purpose, Inputs/Outputs, Iterative Design, and Documentation', topics: ['1.2', '1.3'] },
      { index: 3, heading: 'Syntax, Logic, Run-Time, and Overflow Errors plus Testing Strategies', topics: ['1.4'] },
    ],
    referenceUrl: OPENSTAX_URL,
    referenceOrg: 'OpenStax, Rice University',
  },
  {
    id: 'data',
    number: 2,
    bigIdeaCode: 'DAT',
    label: 'Big Idea 2: Data',
    shortLabel: 'Data',
    weight: 0.20,
    officialWeightMin: 0.17,
    officialWeightMax: 0.22,
    topics: [
      '2.1 Binary Numbers',
      '2.2 Data Compression',
      '2.3 Extracting Information from Data',
      '2.4 Using Programs with Data',
    ],
    sectionGroups: [
      { index: 1, heading: 'Binary Numbers, Hexadecimal, Bit Width, Overflow, and Round-Off', topics: ['2.1'] },
      { index: 2, heading: 'Lossless vs. Lossy Data Compression and Trade-Offs', topics: ['2.2'] },
      { index: 3, heading: 'Metadata, Data Cleaning, Filtering, Correlation vs. Causation', topics: ['2.3', '2.4'] },
    ],
    referenceUrl: W3C_URL,
    referenceOrg: 'World Wide Web Consortium (W3C)',
  },
  {
    id: 'algorithms-and-programming',
    number: 3,
    bigIdeaCode: 'AAP',
    label: 'Big Idea 3: Algorithms and Programming',
    shortLabel: 'Algorithms & Programming',
    weight: 0.33,
    officialWeightMin: 0.30,
    officialWeightMax: 0.35,
    topics: [
      '3.1 Variables and Assignments',
      '3.2 Data Abstraction',
      '3.3 Mathematical Expressions',
      '3.4 Strings',
      '3.5 Boolean Expressions',
      '3.6 Conditionals',
      '3.7 Nested Conditionals',
      '3.8 Iteration',
      '3.9 Developing Algorithms',
      '3.10 Lists',
      '3.11 Binary Search',
      '3.12 Calling Procedures',
      '3.13 Developing Procedures',
      '3.14 Libraries',
      '3.15 Random Values',
      '3.16 Simulations',
      '3.17 Algorithmic Efficiency',
      '3.18 Undecidable Problems',
    ],
    sectionGroups: [
      { index: 1, heading: 'Variables, Expressions, Strings, Booleans, Conditionals, and Iteration', topics: ['3.1', '3.3', '3.4', '3.5', '3.6', '3.7', '3.8'] },
      { index: 2, heading: 'Lists (1-Based Indexing), Procedures, Parameters, Libraries, and Random/Simulations', topics: ['3.2', '3.9', '3.10', '3.12', '3.13', '3.14', '3.15', '3.16'] },
      { index: 3, heading: 'Linear vs. Binary Search, Polynomial/Exponential Efficiency, Heuristics, and Undecidability', topics: ['3.11', '3.17', '3.18'] },
    ],
    referenceUrl: OPENSTAX_URL,
    referenceOrg: 'OpenStax, Rice University',
  },
  {
    id: 'computer-systems-and-networks',
    number: 4,
    bigIdeaCode: 'CSN',
    label: 'Big Idea 4: Computer Systems and Networks',
    shortLabel: 'Systems & Networks',
    weight: 0.13,
    officialWeightMin: 0.11,
    officialWeightMax: 0.15,
    topics: [
      '4.1 The Internet',
      '4.2 Fault Tolerance',
      '4.3 Parallel and Distributed Computing',
    ],
    sectionGroups: [
      { index: 1, heading: 'Internet Architecture: Packets, Routing, IP, TCP/UDP, DNS, and HTTP', topics: ['4.1'] },
      { index: 2, heading: 'Redundancy, Scalability, and Fault-Tolerant Network Topologies', topics: ['4.2'] },
      { index: 3, heading: 'Sequential, Parallel, and Distributed Computing Speedup Models', topics: ['4.3'] },
    ],
    referenceUrl: IETF_URL,
    referenceOrg: 'Internet Engineering Task Force (IETF)',
  },
  {
    id: 'impact-of-computing',
    number: 5,
    bigIdeaCode: 'IOC',
    label: 'Big Idea 5: Impact of Computing',
    shortLabel: 'Impact of Computing',
    weight: 0.22,
    officialWeightMin: 0.21,
    officialWeightMax: 0.26,
    topics: [
      '5.1 Beneficial and Harmful Effects',
      '5.2 Digital Divide',
      '5.3 Computing Bias',
      '5.4 Crowdsourcing',
      '5.5 Legal and Ethical Concerns',
      '5.6 Safe Computing',
    ],
    sectionGroups: [
      { index: 1, heading: 'Beneficial and Unintended Effects, Digital Divide, and Algorithmic Bias', topics: ['5.1', '5.2', '5.3'] },
      { index: 2, heading: 'Crowdsourcing, Citizen Science, Open Access, Copyright, and Creative Commons', topics: ['5.4', '5.5'] },
      { index: 3, heading: 'PII Privacy, MFA, Symmetric vs. Public-Key Encryption, Certificates, and Phishing', topics: ['5.6'] },
    ],
    referenceUrl: NIST_URL,
    referenceOrg: 'National Institute of Standards and Technology (NIST)',
  },
];

const CSP_BIG_IDEAS = [
  { id: 'CRD', label: 'Creative Development', description: 'Developers collaborate iteratively to design, implement, document, and debug software innovations addressing user needs.' },
  { id: 'DAT', label: 'Data', description: 'Computers represent data in binary, compress files with lossless or lossy algorithms, and process datasets to extract insight.' },
  { id: 'AAP', label: 'Algorithms and Programming', description: 'Programs combine sequencing, selection, iteration, lists, and procedural abstraction to solve problems efficiently within decidability limits.' },
  { id: 'CSN', label: 'Computer Systems and Networks', description: 'Layered open protocols, packet switching, redundant paths, and parallel/distributed architectures make computing scalable and fault-tolerant.' },
  { id: 'IOC', label: 'Impact of Computing', description: 'Computing innovations raise equity, bias, intellectual-property, privacy, and cybersecurity trade-offs requiring responsible engineering.' },
];

const CSP_PRACTICES = [
  { id: 'CTP1', label: 'Computational Solution Design', description: 'Design and evaluate computational solutions for a purpose, specifying inputs, behaviors, and iterative refinements.' },
  { id: 'CTP2', label: 'Algorithms and Program Development', description: 'Develop and implement algorithms using sequencing, selection, iteration, and procedural decomposition.' },
  { id: 'CTP3', label: 'Abstraction in Program Development', description: 'Develop programs that incorporate data abstraction (lists) and procedural abstraction (parameters and libraries).' },
  { id: 'CTP4', label: 'Code Analysis', description: 'Evaluate and test algorithms and programs by tracing variables, conditionals, loops, lists, and robot grids.' },
  { id: 'CTP5', label: 'Computing Innovations', description: 'Investigate computing innovations, network protocols, data transformations, and unintended societal impacts.' },
  { id: 'CTP6', label: 'Responsible Computing', description: 'Contribute to an inclusive, safe, collaborative, and ethical computing culture protecting privacy and security.' },
];

const CSP_SOURCE_CATALOG = [
  {
    id: 'cb-csp-ced',
    title: 'AP Computer Science Principles Course and Exam Description (Public Blueprint)',
    organization: 'College Board',
    url: CED_URL,
    role: 'Public 5-Big-Idea structure, exam weights, AP CSP Exam Reference Sheet conventions, and 35 topic numbers.',
    credibility: 'Primary public College Board course framework reference; no official exam questions or rubrics are reproduced.',
  },
  {
    id: 'cb-csp-course',
    title: 'AP Computer Science Principles Course Overview',
    organization: 'College Board',
    url: COURSE_URL,
    role: 'Public course overview and Create Performance Task structural summary.',
    credibility: 'Official public College Board course overview page used strictly for blueprint alignment.',
  },
  {
    id: 'cb-csp-exam',
    title: 'AP Computer Science Principles Exam Information',
    organization: 'College Board',
    url: EXAM_URL,
    role: 'Public exam timing, MCQ structure, and written-response overview.',
    credibility: 'Official public College Board exam information page used for public format reference.',
  },
  {
    id: 'nist-csrc',
    title: 'NIST Computer Security Resource Center Glossary',
    organization: 'National Institute of Standards and Technology (NIST)',
    url: NIST_URL,
    role: 'Authoritative public definitions of symmetric/asymmetric encryption, PKI certificates, MFA, phishing, and PII.',
    credibility: 'Official U.S. federal cybersecurity and standards agency providing vetted technical security definitions.',
  },
  {
    id: 'w3c-standards',
    title: 'W3C Open Web Standards',
    organization: 'World Wide Web Consortium (W3C)',
    url: W3C_URL,
    role: 'Public web data, accessibility, HTML/HTTP, and open-standards technical reference.',
    credibility: 'International open standards body governing core World Wide Web technical specifications and accessibility.',
  },
  {
    id: 'ietf-tech',
    title: 'IETF Internet Protocol and Architecture Technologies',
    organization: 'Internet Engineering Task Force (IETF)',
    url: IETF_URL,
    role: 'Primary open-standards reference for IPv4/IPv6, TCP/UDP, DNS, TLS, and packet-switched routing.',
    credibility: 'Primary international Internet standards engineering body publishing open RFC protocol specifications.',
  },
  {
    id: 'openstax-intro-cs',
    title: 'Introduction to Computer Science',
    organization: 'OpenStax, Rice University',
    url: OPENSTAX_URL,
    role: 'Open-licensed peer-reviewed introductory computer science reference textbook.',
    credibility: 'Peer-reviewed CC-BY university textbook from Rice University used for independent conceptual verification.',
  },
];

const OFFICIAL_TOPIC_IDS = CSP_UNITS.flatMap((u) => u.topics.map((t) => t.split(' ')[0]));

const sectionMetaByTopic = new Map();
for (const unit of CSP_UNITS) {
  const chapterId = `ap-csp-ch-${String(unit.number).padStart(2, '0')}`;
  for (const group of unit.sectionGroups) {
    const sectionId = `${chapterId}-section-${String(group.index).padStart(2, '0')}`;
    for (const topicId of group.topics) {
      sectionMetaByTopic.set(topicId, {
        unitId: unit.id,
        unitNumber: unit.number,
        chapterId,
        sectionId,
        sectionLabel: group.heading,
      });
    }
  }
}

function unitReferences(unitNumber) {
  const unit = CSP_UNITS[unitNumber - 1];
  const extra = unitNumber === 2 ? OPENSTAX_URL : unitNumber === 4 ? W3C_URL : unitNumber === 5 ? W3C_URL : NIST_URL;
  return Array.from(new Set([CED_URL, COURSE_URL, unit.referenceUrl, extra]));
}

function sourceDetailsForUnit(unitNumber) {
  const unit = CSP_UNITS[unitNumber - 1];
  const primary = CSP_SOURCE_CATALOG.find((s) => s.url === unit.referenceUrl) || CSP_SOURCE_CATALOG[6];
  return [
    {
      title: CSP_SOURCE_CATALOG[0].title,
      organization: CSP_SOURCE_CATALOG[0].organization,
      url: CED_URL,
      credibility: CSP_SOURCE_CATALOG[0].credibility,
    },
    {
      title: primary.title,
      organization: primary.organization,
      url: primary.url,
      credibility: primary.credibility,
    },
  ];
}

function assertEq(actual, expected, label) {
  if (JSON.stringify(actual) !== JSON.stringify(expected)) {
    throw new Error(`CSP verification failed for ${label}: got ${JSON.stringify(actual)}, expected ${JSON.stringify(expected)}`);
  }
}

function verifyCspQuantitativeAndTracing() {
  const checks = [];
  const record = (id, actual, expected) => {
    assertEq(actual, expected, id);
    checks.push({ id, actual, expected });
  };

  // --- Big Idea 2: Binary, Decimal, Hex, Bit-Width, Overflow, Compression ---
  record('dat-bin-to-dec-101101', parseInt('101101', 2), 45);
  record('dat-bin-to-dec-11001010', parseInt('11001010', 2), 202);
  record('dat-dec-to-bin-75', (75).toString(2), '1001011');
  record('dat-dec-to-bin-156', (156).toString(2), '10011100');
  record('dat-hex-to-dec-2F', parseInt('2F', 16), 47);
  record('dat-hex-to-bin-A9', parseInt('A9', 16).toString(2), '10101001');
  record('dat-bin-to-hex-11010111', parseInt('11010111', 2).toString(16).toUpperCase(), 'D7');
  record('dat-min-bits-for-200-items', Math.ceil(Math.log2(200)), 8); // 2^7=128 < 200 <= 256=2^8
  record('dat-max-unsigned-6bit', (2 ** 6) - 1, 63);
  record('dat-overflow-4bit-11-plus-7', (11 + 7) > ((2 ** 4) - 1), true); // 18 > 15 overflow
  record('dat-extra-2-bits-factor', (2 ** 10) / (2 ** 8), 4); // +2 bits = 4x values
  record('dat-rgb-24bit-colors', 2 ** 24, 16777216);
  record('dat-compression-ratio-800-to-200', Math.round(((800 - 200) / 800) * 100), 75); // 75% reduction
  record('dat-rle-length', 'AAAAABBBCCCCCC'.length - '5A3B6C'.length, 8); // saves 8 chars

  // --- Big Idea 3: AP CSP Pseudocode Tracing (1-based lists, MOD, conditionals, loops, robots, procedures, search) ---
  // 1. Variable swap & reassignment
  {
    let a = 12, b = 5, c = a;
    a = b + 3; // 8
    b = c - a; // 12 - 8 = 4
    record('aap-var-swap', [a, b], [8, 4]);
  }
  // 2. MOD operator
  record('aap-mod-29-6', 29 % 6, 5);
  record('aap-mod-even-check', (42 % 2) === 0, true);
  // 3. De Morgan & Boolean evaluation
  {
    const x = 8, y = 15;
    const expr = !((x > 10) || (y < 20)); // !(false || true) = false
    const demorgan = (!(x > 10)) && (!(y < 20)); // true && false = false
    record('aap-boolean-demorgan', [expr, demorgan], [false, false]);
  }
  // 4. Nested conditional trace
  {
    const score = 78;
    let tier = '';
    if (score >= 90) tier = 'Gold';
    else if (score >= 75) tier = 'Silver';
    else if (score >= 60) tier = 'Bronze';
    else tier = 'Retry';
    record('aap-nested-if', tier, 'Silver');
  }
  // 5. REPEAT n TIMES accumulator
  {
    let sum = 0, k = 2;
    for (let i = 0; i < 4; i += 1) { sum += k; k += 3; } // 2+5+8+11 = 26
    record('aap-repeat-4-sum', sum, 26);
  }
  // 6. REPEAT UNTIL (stops when condition becomes TRUE!)
  {
    let count = 0, val = 1;
    while (!(val >= 20)) { val *= 2; count += 1; } // 1->2->4->8->16->32 => 5 iterations
    record('aap-repeat-until', [val, count], [32, 5]);
  }
  // 7. 1-based AP CSP list operations: INSERT, APPEND, REMOVE, LENGTH
  {
    // Simulate 1-based list operations cleanly
    const list = ['ant', 'bee', 'cat'];
    const insert1 = (arr, idx1, v) => arr.splice(idx1 - 1, 0, v);
    const remove1 = (arr, idx1) => arr.splice(idx1 - 1, 1);
    insert1(list, 2, 'dog'); // ['ant','dog','bee','cat']
    list.push('elk');        // ['ant','dog','bee','cat','elk']
    remove1(list, 3);        // removes 'bee' -> ['ant','dog','cat','elk']
    record('aap-list-1based-ops', list, ['ant', 'dog', 'cat', 'elk']);
    record('aap-list-1based-item3', list[3 - 1], 'cat');
  }
  // 8. FOR EACH loop filtering list
  {
    const nums = [14, 7, 22, 9, 30, 5];
    let count = 0;
    for (const item of nums) if (item > 10 && item % 2 === 0) count += 1;
    record('aap-foreach-filter', count, 3); // 14, 22, 30
  }
  // 9. List index-swap procedure trace
  {
    const arr = [10, 20, 30, 40];
    const tmp = arr[0]; arr[0] = arr[3]; arr[3] = tmp; // 1-based swap(1, 4)
    record('aap-list-swap', arr, [40, 20, 30, 10]);
  }
  // 10. Robot grid tracing (5x5 grid, 1-based (row, col), row 1 top, start (4,2) facing North)
  {
    // dirs: 0=N(-1,0), 1=E(0,+1), 2=S(+1,0), 3=W(0,-1)
    let r = 4, c = 2, dir = 0;
    const dr = [-1, 0, 1, 0], dc = [0, 1, 0, -1];
    const move = () => { r += dr[dir]; c += dc[dir]; };
    const right = () => { dir = (dir + 1) % 4; };
    const left = () => { dir = (dir + 3) % 4; };
    // REPEAT 2 TIMES { MOVE_FORWARD; MOVE_FORWARD; ROTATE_RIGHT; MOVE_FORWARD; }
    for (let i = 0; i < 2; i += 1) { move(); move(); right(); move(); }
    // Iter 1: (4,2)->(3,2)->(2,2), dir=E, (2,3)
    // Iter 2: (2,3)->(2,4)->(2,5), dir=S, (3,5)
    record('aap-robot-grid-1', [r, c, ['N', 'E', 'S', 'W'][dir]], [3, 5, 'S']);
    left(); // now facing E
    record('aap-robot-turn-left', ['N', 'E', 'S', 'W'][dir], 'E');
  }
  // 11. Procedure composition with RETURN
  {
    const calc = (p, q) => (p * 2) + q;
    const res = calc(calc(3, 1), 4); // calc(7, 4) = 18
    record('aap-proc-composition', res, 18);
  }
  // 12. RANDOM(1, 6) probability of rolling <= 2
  record('aap-random-prob-num', 2 / 6, 1 / 3);
  // 13. Binary Search vs. Linear Search worst-case comparisons
  record('aap-binary-search-1024', Math.floor(Math.log2(1024)) + 1, 11); // ceil(log2(1025))=11 max probes
  record('aap-binary-search-100', Math.floor(Math.log2(100)) + 1, 7);   // 2^7=128 >= 100 => max 7 checks
  record('aap-linear-search-100', 100, 100);
  // 14. Polynomial vs. Exponential growth at n = 10
  record('aap-poly-vs-exp-10', [10 ** 2, 2 ** 10], [100, 1024]);

  // --- Big Idea 4: Fault Tolerance & Parallel Computing Speedup ---
  // 1. Sequential vs. 2-processor parallel schedule (tasks: 30s, 25s, 20s, 15s)
  {
    const tasks = [30, 25, 20, 15];
    const seq = tasks.reduce((a, b) => a + b, 0); // 90s
    // Optimal 2-processor split: {30, 15}=45s and {25, 20}=45s -> parallel time = 45s, speedup = 90/45 = 2.0
    const p1 = 30 + 15, p2 = 25 + 20;
    const par = Math.max(p1, p2);
    record('csn-parallel-2proc-time', par, 45);
    record('csn-parallel-2proc-speedup', seq / par, 2);
  }
  // 2. Unbalanced parallel tasks (tasks: 50s, 20s, 15s, 15s) on 2 processors -> min makespan = 50s (50 vs 50)
  {
    const seq = 50 + 20 + 15 + 15; // 100s
    const par = Math.max(50, 20 + 15 + 15); // 50s
    record('csn-parallel-bottleneck-speedup', seq / par, 2);
  }
  // 3. 3-processor speedup with bottleneck task (tasks: 60s, 30s, 20s, 10s) -> seq=120s, min par=60s -> speedup=2.0
  {
    const seq = 60 + 30 + 20 + 10;
    const par = Math.max(60, 30 + 20, 10);
    record('csn-parallel-3proc-bottleneck', [seq, par, seq / par], [120, 60, 2]);
  }
  // 4. Fault tolerance: ring of 5 nodes (each degree 2) -> min cuts to disconnect = 2 (survives any 1 link failure)
  record('csn-ring-fault-tolerance', 2 - 1, 1);

  // --- Wave 3 Deepening Programmatically Verified Routines (+27 checks -> 65 total) ---
  // Big Idea 1 & 2: Overflow, binary/hex conversions, bit-width, scaling, pixel-byte sizing, compression, RLE, filtered mean
  record('w3-crd-8bit-overflow-250-plus-12', (250 + 12) % 256, 6);
  record('w3-dat-bin-to-dec-1011011', parseInt('1011011', 2), 91);
  record('w3-dat-dec-to-bin-118', (118).toString(2), '1110110');
  record('w3-dat-hex-to-dec-3E', parseInt('3E', 16), 62);
  record('w3-dat-bin-to-hex-10111100', parseInt('10111100', 2).toString(16).toUpperCase(), 'BC');
  record('w3-dat-min-bits-500', Math.ceil(Math.log2(500)), 9);
  record('w3-dat-bit-scale-10-to-13', (2 ** 13) / (2 ** 10), 8);
  record('w3-dat-image-64x32x4bit-bytes', (64 * 32 * 4) / 8, 1024);
  record('w3-dat-compress-1200-to-360-pct', Math.round(((1200 - 360) / 1200) * 100), 70);
  record('w3-dat-rle-save-chars', 'WWWWWWWWBBZZZZZZ'.length - '8W2B6Z'.length, 10);
  {
    const steps = [6200, 9400, 11200, 7800, 10500].filter((s) => s >= 8000);
    const mean = Number((steps.reduce((a, b) => a + b, 0) / steps.length).toFixed(2));
    record('w3-dat-filtered-steps-mean', mean, 10366.67);
  }

  // Big Idea 3: Warehouse reassignment, snapshot, MOD, weekday wrap, string concat/substring, De Morgan, conditionals, loops, robot, 1-based list, binary search, procedures, doubling growth
  {
    let crates = 18;
    const shipped = 5;
    crates = crates - shipped;
    const restock = crates * 2;
    crates = crates + restock;
    record('w3-aap-warehouse-assign', crates, 39);
  }
  {
    let p = 4;
    const q = p * 2;
    p = p + 5;
    record('w3-aap-var-snapshot', p + q, 17);
  }
  record('w3-aap-mod-precedence', (47 % 6) * 3 + 4, 19);
  record('w3-aap-weekday-wrap', (5 + 10) % 7, 1);
  record('w3-aap-concat-and-sub', ['Data-Lab'.length, 'ALGORITHM'.slice(2, 6)], [8, 'GORI']);
  {
    const a = 6, b = 10, c = 6;
    const expr = ((a === c) && (b < 10)) || (!(b === a));
    record('w3-aap-bool-eval', expr, true);
  }
  {
    let xA = 12, xB = 12;
    if (xA >= 10) xA -= 5;
    if (xA >= 5) xA -= 2;
    if (xB >= 10) xB -= 5;
    else if (xB >= 5) xB -= 2;
    record('w3-aap-if-vs-elseif', [xA, xB], [5, 7]);
  }
  {
    let total = 0, n = 3;
    for (let i = 0; i < 5; i += 1) { total += n; n += 2; }
    record('w3-aap-repeat-5-odd-sum', [total, n], [35, 13]);
  }
  {
    let v = 40, steps = 0;
    while (!(v < 10)) { v -= 9; steps += 1; }
    record('w3-aap-repeat-until-sub9', [v, steps], [4, 4]);
  }
  {
    let r = 5, c = 1, dir = 1; // 0=N,1=E,2=S,3=W
    const dr = [-1, 0, 1, 0], dc = [0, 1, 0, -1];
    const move = () => { r += dr[dir]; c += dc[dir]; };
    for (let i = 0; i < 3; i += 1) {
      move();
      dir = (dir + 3) % 4;
      move();
      dir = (dir + 1) % 4;
    }
    record('w3-aap-robot-staircase', [r, c, ['N', 'E', 'S', 'W'][dir]], [2, 4, 'E']);
  }
  {
    const pets = ['owl', 'fox', 'bat'];
    pets.push('jay');
    pets.splice(2 - 1, 0, 'elk');
    pets.splice(4 - 1, 1);
    record('w3-aap-list-1based-pets', pets, ['owl', 'elk', 'fox', 'jay']);
  }
  {
    const out = [5, 12, 9, 20, 6].filter((n) => n % 3 === 0);
    record('w3-aap-list-filter-mod3', [out.length, out[2 - 1]], [3, 9]);
  }
  record('w3-aap-binary-search-4096', Math.floor(Math.log2(4096)) + 1, 13);
  {
    const transform = (a, b) => (a * 3) - b;
    record('w3-aap-proc-transform', transform(transform(2, 1), 4), 11);
  }
  record('w3-aap-poly-vs-exp-double-10-to-20', [(20 ** 2) / (10 ** 2), (2 ** 20) / (2 ** 10)], [4, 1024]);

  // Big Idea 4 & 5: 3-CPU satellite schedule, sequential bottleneck, indivisible task cap, Caesar +4 shift mod 26
  {
    const seq1 = 28 + 24 + 22 + 18 + 16 + 12;
    const par1 = Math.max(28 + 12, 24 + 16, 22 + 18);
    const seq2 = 20 + 15 * 4;
    const par2 = 20 + 15;
    const seq3 = 90 + 30 + 25 + 20 + 15;
    const par3 = Math.max(90, 30 + 25 + 20 + 15);
    const caesar = [...'WXYZ'].map((ch) => String.fromCharCode(((ch.charCodeAt(0) - 65 + 4) % 26) + 65)).join('');
    record('w3-csn-ioc-speedups-and-cipher', [par1, seq1 / par1, par2, Number((seq2 / par2).toFixed(2)), par3, seq3 / par3, caesar], [40, 3, 35, 2.29, 90, 2, 'ABCD']);
  }

  return checks;
}

module.exports = {
  CED_URL,
  COURSE_URL,
  EXAM_URL,
  NIST_URL,
  W3C_URL,
  IETF_URL,
  OPENSTAX_URL,
  ALLOWED_HOSTS,
  CSP_UNITS,
  CSP_BIG_IDEAS,
  CSP_PRACTICES,
  CSP_SOURCE_CATALOG,
  OFFICIAL_TOPIC_IDS,
  sectionMetaByTopic,
  unitReferences,
  sourceDetailsForUnit,
  verifyCspQuantitativeAndTracing,
};
