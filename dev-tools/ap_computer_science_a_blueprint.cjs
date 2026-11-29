#!/usr/bin/env node
'use strict';

// AP Computer Science A (CSA) Foundation Pilot Blueprint — Current Fall 2025/2026 4-Unit Java CED:
// Unit 1: Using Objects and Methods (15-25%, 15 topics)
// Unit 2: Selection and Iteration (25-35%, 12 topics)
// Unit 3: Class Creation (10-18%, 9 topics)
// Unit 4: Data Collections (30-40%, 17 topics — includes Text Files & Data Sets; Inheritance removed in Fall 2025!)
// 53 official topics, 5 Computational Thinking Practices, Oracle Java SE 21 / NIST / OpenStax / College Board
// public sources, and 88 programmatically verified Java-equivalent code-tracing routines.

const CED_URL = 'https://apcentral.collegeboard.org/media/pdf/ap-computer-science-a-course-and-exam-description.pdf';
const COURSE_URL = 'https://apstudents.collegeboard.org/courses/ap-computer-science-a';
const EXAM_URL = 'https://apcentral.collegeboard.org/courses/ap-computer-science-a/exam';
const JAVA_API_URL = 'https://docs.oracle.com/en/java/javase/21/docs/api/';
const NIST_URL = 'https://csrc.nist.gov/glossary';
const OPENSTAX_URL = 'https://openstax.org/details/books/introduction-computer-science';

const ALLOWED_HOSTS = new Set([
  'apcentral.collegeboard.org',
  'apstudents.collegeboard.org',
  'docs.oracle.com',
  'csrc.nist.gov',
  'openstax.org',
]);

const CSA_UNITS = [
  {
    id: 'using-objects-and-methods',
    number: 1,
    label: 'Unit 1: Using Objects and Methods',
    shortLabel: 'Objects & Methods',
    weight: 0.25,
    officialWeightMin: 0.15,
    officialWeightMax: 0.25,
    topics: [
      '1.1 Introduction to Algorithms, Programming, and Compilers',
      '1.2 Variables and Data Types',
      '1.3 Expressions and Output',
      '1.4 Assignment Statements and Input',
      '1.5 Casting and Range of Variables',
      '1.6 Compound Assignment Operators',
      '1.7 Application Program Interface (API) and Libraries',
      '1.8 Documentation with Comments',
      '1.9 Method Signatures',
      '1.10 Calling Class Methods',
      '1.11 Math Class',
      '1.12 Objects: Instances of Classes',
      '1.13 Object Creation and Storage (Instantiation)',
      '1.14 Calling Instance Methods',
      '1.15 String Manipulation',
    ],
    sectionGroups: [
      { index: 1, heading: 'Primitives, Expressions, Integer Division, Casting, and Compound Assignment', topics: ['1.1', '1.2', '1.3', '1.4', '1.5', '1.6'] },
      { index: 2, heading: 'APIs, Javadoc Comments, Method Signatures, Static Calls, and Math Class', topics: ['1.7', '1.8', '1.9', '1.10', '1.11'] },
      { index: 3, heading: 'Objects, Reference Variables, Constructors, null, and Instance Methods', topics: ['1.12', '1.13', '1.14'] },
      { index: 4, heading: 'Immutable String Methods: length, substring, indexOf, equals, and compareTo', topics: ['1.15'] },
    ],
    referenceUrl: JAVA_API_URL,
    referenceOrg: 'Oracle Java SE Documentation',
  },
  {
    id: 'selection-and-iteration',
    number: 2,
    label: 'Unit 2: Selection and Iteration',
    shortLabel: 'Selection & Iteration',
    weight: 0.25,
    officialWeightMin: 0.25,
    officialWeightMax: 0.35,
    topics: [
      '2.1 Algorithms with Selection and Repetition',
      '2.2 Boolean Expressions',
      '2.3 if Statements',
      '2.4 Nested if Statements',
      '2.5 Compound Boolean Expressions',
      '2.6 Comparing Boolean Expressions',
      '2.7 while Loops',
      '2.8 for Loops',
      '2.9 Implementing Selection and Iteration Algorithms',
      '2.10 Implementing String Algorithms',
      '2.11 Nested Iteration',
      '2.12 Informal Run-Time Analysis',
    ],
    sectionGroups: [
      { index: 1, heading: 'Relational Operators, if/else-if/else Branching, and Nested Conditionals', topics: ['2.1', '2.2', '2.3', '2.4'] },
      { index: 2, heading: 'Compound Booleans, Short-Circuit Evaluation, and De Morgan Laws', topics: ['2.5', '2.6'] },
      { index: 3, heading: 'while and for Loops, Accumulator/Digit Algorithms, and String Traversal', topics: ['2.7', '2.8', '2.9', '2.10'] },
      { index: 4, heading: 'Nested Loops, Triangular Bounds, and Informal Statement-Count Analysis', topics: ['2.11', '2.12'] },
    ],
    referenceUrl: OPENSTAX_URL,
    referenceOrg: 'OpenStax, Rice University',
  },
  {
    id: 'class-creation',
    number: 3,
    label: 'Unit 3: Class Creation',
    shortLabel: 'Class Creation',
    weight: 0.17,
    officialWeightMin: 0.10,
    officialWeightMax: 0.18,
    topics: [
      '3.1 Abstraction and Program Design',
      '3.2 Impact of Program Design',
      '3.3 Anatomy of a Class',
      '3.4 Constructors',
      '3.5 Methods: How to Write Them',
      '3.6 Methods: Passing and Returning References of an Object',
      '3.7 Class Variables and Methods',
      '3.8 Scope and Access',
      '3.9 Ethical and Social Implications of Computing Systems',
    ],
    sectionGroups: [
      { index: 1, heading: 'Class Anatomy, Encapsulation, Instance Fields, and Overloaded Constructors', topics: ['3.1', '3.3', '3.4'] },
      { index: 2, heading: 'Writing Accessors/Mutators and Passing or Returning Object References', topics: ['3.5', '3.6'] },
      { index: 3, heading: 'static Class Members, Variable Scope, Shadowing, and the this Reference', topics: ['3.7', '3.8'] },
      { index: 4, heading: 'Program Design Impact, Preconditions, Privacy, and Responsible Engineering', topics: ['3.2', '3.9'] },
    ],
    referenceUrl: JAVA_API_URL,
    referenceOrg: 'Oracle Java SE Documentation',
  },
  {
    id: 'data-collections',
    number: 4,
    label: 'Unit 4: Data Collections',
    shortLabel: 'Data Collections',
    weight: 0.33,
    officialWeightMin: 0.30,
    officialWeightMax: 0.40,
    topics: [
      '4.1 Ethical and Social Issues Around Data Collection',
      '4.2 Introduction to Using Data Sets',
      '4.3 Array Creation and Access',
      '4.4 Array Traversals',
      '4.5 Implementing Array Algorithms',
      '4.6 Using Text Files',
      '4.7 Wrapper Classes',
      '4.8 ArrayList Methods',
      '4.9 ArrayList Traversals',
      '4.10 Implementing ArrayList Algorithms',
      '4.11 2D Array Creation and Access',
      '4.12 2D Array Traversals',
      '4.13 Implementing 2D Array Algorithms',
      '4.14 Searching Algorithms',
      '4.15 Sorting Algorithms',
      '4.16 Recursion',
      '4.17 Recursive Searching and Sorting',
    ],
    sectionGroups: [
      { index: 1, heading: '1D Arrays, Enhanced for-each, Array Algorithms, Text Files, and Data Ethics', topics: ['4.1', '4.2', '4.3', '4.4', '4.5', '4.6'] },
      { index: 2, heading: 'Wrapper Classes, ArrayList API, remove Index-Shifting, and List Algorithms', topics: ['4.7', '4.8', '4.9', '4.10'] },
      { index: 3, heading: '2D Arrays: Row-Major vs. Column-Major Traversals and Grid Algorithms', topics: ['4.11', '4.12', '4.13'] },
      { index: 4, heading: 'Linear/Binary Search, Selection/Insertion/Merge Sort, and Recursion Tracing', topics: ['4.14', '4.15', '4.16', '4.17'] },
    ],
    referenceUrl: JAVA_API_URL,
    referenceOrg: 'Oracle Java SE Documentation',
  },
];

const CSA_PRACTICES = [
  { id: 'CTP1', label: 'Design Code', description: 'Determine appropriate Java class designs, data structures, and control flows to solve a specification cleanly.' },
  { id: 'CTP2', label: 'Develop Code', description: 'Write syntactically and semantically accurate Java expressions, methods, classes, and collection algorithms.' },
  { id: 'CTP3', label: 'Analyze Code', description: 'Trace Java execution step by step to determine outputs, mutated object/array state, return values, and runtime counts.' },
  { id: 'CTP4', label: 'Document Code and Computing Systems', description: 'Interpret preconditions, postconditions, API specifications, and ethical/social implications of software systems.' },
  { id: 'CTP5', label: 'Use Computers Responsibly', description: 'Apply boundary testing, defensive null/bounds checks, and responsible data-collection stewardship.' },
];

const CSA_SOURCE_CATALOG = [
  {
    id: 'cb-csa-ced',
    title: 'AP Computer Science A Course and Exam Description (Fall 2025 4-Unit Public Blueprint)',
    organization: 'College Board',
    url: CED_URL,
    role: 'Public 4-unit revised Fall 2025/2026 structure, exam weights, Java Quick Reference subset, and 53 official topic numbers.',
    credibility: 'Primary public College Board course framework reference reflecting the Fall 2025 4-unit revision; no official questions are reproduced.',
  },
  {
    id: 'cb-csa-course',
    title: 'AP Computer Science A Course Overview',
    organization: 'College Board',
    url: COURSE_URL,
    role: 'Public AP CSA course scope, revised 4-unit summary, and Java language overview.',
    credibility: 'Official public College Board course overview page used strictly for blueprint alignment.',
  },
  {
    id: 'cb-csa-exam',
    title: 'AP Computer Science A Exam Information',
    organization: 'College Board',
    url: EXAM_URL,
    role: 'Public exam timing, MCQ/FRQ section format, and four FRQ task-type overview.',
    credibility: 'Official public College Board exam information page used strictly for public format alignment.',
  },
  {
    id: 'oracle-java-se',
    title: 'Oracle Java SE 21 API Specification',
    organization: 'Oracle Corporation',
    url: JAVA_API_URL,
    role: 'Authoritative specification for String, Math, Integer, Double, ArrayList, Scanner, and File classes.',
    credibility: 'Official Java Platform SE specification verifying exact method signatures, return types, and exception behavior.',
  },
  {
    id: 'nist-csrc',
    title: 'NIST Computer Security Resource Center Glossary',
    organization: 'National Institute of Standards and Technology (NIST)',
    url: NIST_URL,
    role: 'Authoritative public definitions for privacy, PII, data governance, and secure software practices.',
    credibility: 'Official U.S. federal technical standards agency providing vetted data privacy and computing terminology.',
  },
  {
    id: 'openstax-intro-cs',
    title: 'Introduction to Computer Science',
    organization: 'OpenStax, Rice University',
    url: OPENSTAX_URL,
    role: 'Open-licensed peer-reviewed university computer science reference covering algorithms, sorting, and recursion.',
    credibility: 'Peer-reviewed CC-BY university computer science textbook used for independent algorithmic verification.',
  },
];

const OFFICIAL_TOPIC_IDS = CSA_UNITS.flatMap((u) => u.topics.map((t) => t.split(' ')[0]));

const sectionMetaByTopic = new Map();
for (const unit of CSA_UNITS) {
  const chapterId = `ap-csa-ch-${String(unit.number).padStart(2, '0')}`;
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
  const unit = CSA_UNITS[unitNumber - 1];
  const extra = unitNumber === 3 || unitNumber === 4 ? NIST_URL : OPENSTAX_URL;
  return Array.from(new Set([CED_URL, COURSE_URL, JAVA_API_URL, unit.referenceUrl, extra]));
}

function sourceDetailsForUnit(unitNumber) {
  const primary = unitNumber === 2 ? CSA_SOURCE_CATALOG[5] : CSA_SOURCE_CATALOG[3];
  return [
    {
      title: CSA_SOURCE_CATALOG[0].title,
      organization: CSA_SOURCE_CATALOG[0].organization,
      url: CED_URL,
      credibility: CSA_SOURCE_CATALOG[0].credibility,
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
    throw new Error(`CSA Java verification failed for ${label}: got ${JSON.stringify(actual)}, expected ${JSON.stringify(expected)}`);
  }
}

// Java-equivalent 32-bit int arithmetic helpers
const jDiv = (a, b) => Math.trunc(a / b);
const jInt32 = (n) => n | 0;

function verifyCsaJavaTracing() {
  const checks = [];
  const record = (id, actual, expected) => {
    assertEq(actual, expected, id);
    checks.push({ id, actual, expected });
  };

  // === UNIT 1: Primitives, Casting, Math, Objects, Strings (16 checks) ===
  record('u1-int-div-17-5', jDiv(17, 5), 3);
  record('u1-int-div-neg-7-2', jDiv(-7, 2), -3);
  record('u1-mod-23-5', 23 % 5, 3);
  record('u1-precedence', 3 + 4 * 5 - jDiv(11, 2), 18); // 3 + 20 - 5 = 18
  record('u1-cast-double-div', 7 / 2, 3.5); // (double) 7 / 2 = 3.5
  record('u1-cast-after-int-div', jDiv(7, 2), 3); // (double)(7 / 2) = 3.0 -> numeric 3
  record('u1-rounding-positive', Math.trunc(4.6 + 0.5), 5); // (int)(4.6 + 0.5)
  record('u1-rounding-negative', Math.trunc(-4.6 - 0.5), -5); // (int)(-4.6 - 0.5)
  record('u1-int-max-overflow', jInt32(2147483647 + 1), -2147483648); // Integer.MAX_VALUE + 1
  {
    let x = 10;
    x += 4;
    x *= 2;
    x %= 9;
    record('u1-compound-assign', x, 1); // (10+4)*2 = 28; 28 % 9 = 1
  }
  record('u1-math-pow-sqrt', Math.sqrt(Math.pow(3, 2) + Math.pow(4, 2)), 5);
  record('u1-math-random-range-5-to-12', [Math.trunc(0 * 8) + 5, Math.trunc(0.999999 * 8) + 5], [5, 12]); // (int)(Math.random()*8)+5
  record('u1-string-substring-2arg', 'COMPUTER'.substring(2, 6), 'MPUT');
  record('u1-string-substring-1arg', 'COMPUTER'.substring(5), 'TER');
  record('u1-string-indexof', ['banana'.indexOf('na'), 'banana'.indexOf('z')], [2, -1]);
  record('u1-string-concat-order', `${3 + 4}AP${3}${4}`, '7AP34');

  // === UNIT 2: Booleans, Short-Circuit, De Morgan, Loops, String Algos, Nested Loops (14 checks) ===
  {
    const a = 5, b = 12;
    const orig = !((a < 10) && (b >= 12));
    const equiv = (a >= 10) || (b < 12);
    record('u2-demorgan-and', [orig, equiv], [false, false]);
  }
  {
    const x = 0;
    const safe = (x !== 0) && (jDiv(10, x) > 2);
    record('u2-short-circuit-and', safe, false);
  }
  {
    // Sum of digits of 4729 via while (n > 0)
    let n = 4729, sum = 0;
    while (n > 0) { sum += n % 10; n = jDiv(n, 10); }
    record('u2-while-digit-sum', sum, 22); // 4+7+2+9=22
  }
  {
    // Count iterations: for (int i = 2; i <= 20; i += 3) -> 2,5,8,11,14,17,20 => 7 iterations, sum = 77
    let cnt = 0, s = 0;
    for (let i = 2; i <= 20; i += 3) { cnt += 1; s += i; }
    record('u2-for-step-3', [cnt, s], [7, 77]);
  }
  {
    // Countdown loop: for (int k = 10; k > 0; k -= 4) -> 10, 6, 2 => 3 iterations
    const out = [];
    for (let k = 10; k > 0; k -= 4) out.push(k);
    record('u2-for-countdown', out, [10, 6, 2]);
  }
  {
    // Reverse string using substring
    const w = 'JAVA';
    let rev = '';
    for (let i = w.length - 1; i >= 0; i -= 1) rev += w.substring(i, i + 1);
    record('u2-string-reverse', rev, 'AVAJ');
  }
  {
    // Count non-overlapping "ab" in "abxabab"
    const s = 'abxabab';
    let count = 0;
    for (let i = 0; i <= s.length - 2; i += 1) {
      if (s.substring(i, i + 2) === 'ab') count += 1;
    }
    record('u2-substring-count-ab', count, 3);
  }
  {
    // Remove all 'e' from "developer"
    const s = 'developer';
    let res = '';
    for (let i = 0; i < s.length; i += 1) {
      if (s.substring(i, i + 1) !== 'e') res += s.substring(i, i + 1);
    }
    record('u2-string-remove-e', res, 'dvlopr');
  }
  {
    // Rectangular nested loop count: outer 4 x inner 6 = 24
    let ops = 0;
    for (let r = 0; r < 4; r += 1) for (let c = 0; c < 6; c += 1) ops += 1;
    record('u2-nested-rect-4x6', ops, 24);
  }
  {
    // Triangular nested loop count: outer i=0..4, inner j=i..4 -> 5+4+3+2+1 = 15
    let ops = 0;
    for (let i = 0; i < 5; i += 1) for (let j = i; j < 5; j += 1) ops += 1;
    record('u2-nested-tri-5', ops, 15);
  }
  {
    // Dependent inner loop: outer i=1..4, inner j=1..i -> 1+2+3+4 = 10
    let ops = 0;
    for (let i = 1; i <= 4; i += 1) for (let j = 1; j <= i; j += 1) ops += 1;
    record('u2-nested-lower-tri-4', ops, 10);
  }
  {
    // Euclidean GCD(48, 18) = 6
    let a = 48, b = 18;
    while (b !== 0) { const t = a % b; a = b; b = t; }
    record('u2-while-gcd-48-18', a, 6);
  }
  {
    // Doubling loop: int x = 1; while (x < 50) x *= 2; -> 64, 6 iterations
    let x = 1, iters = 0;
    while (x < 50) { x *= 2; iters += 1; }
    record('u2-while-doubling', [x, iters], [64, 6]);
  }
  {
    // Min/max tracking with negatives
    const vals = [-12, -3, -29, -7];
    let max = vals[0];
    for (let i = 1; i < vals.length; i += 1) if (vals[i] > max) max = vals[i];
    record('u2-max-all-negative', max, -3);
  }

  // === UNIT 3: Class Creation, Encapsulation, References, Static, Scope (8 checks) ===
  {
    // Pass-by-value primitive vs mutable object reference
    const mutate = (num, box) => { num += 50; box.val += 50; };
    const n = 10;
    const b = { val: 10 };
    mutate(n, b);
    record('u3-pass-prim-vs-ref', [n, b.val], [10, 60]);
  }
  {
    // Reference aliasing: a = b -> mutating b mutates a
    const p1 = { score: 20 };
    const p2 = p1;
    p2.score += 15;
    record('u3-reference-aliasing', [p1.score, p2.score], [35, 35]);
  }
  {
    // Reassigning parameter reference inside method does NOT rebind caller variable
    const rebind = (obj) => { obj = { score: 999 }; return obj.score; };
    const orig = { score: 42 };
    rebind(orig);
    record('u3-rebind-param-no-effect', orig.score, 42);
  }
  {
    // Static counter shared across instances
    class Ticket {
      static nextId = 100;
      constructor() { this.id = Ticket.nextId; Ticket.nextId += 1; }
    }
    const t1 = new Ticket();
    const t2 = new Ticket();
    const t3 = new Ticket();
    record('u3-static-counter', [t1.id, t2.id, t3.id, Ticket.nextId], [100, 101, 102, 103]);
  }
  {
    // Shadowing bug: omitting `this.` leaves field at default 0
    class BrokenBox {
      constructor(size) {
        this.size = 0;
        // simulates `size = size;` shadowing bug
        size = size;
      }
    }
    const bx = new BrokenBox(25);
    record('u3-shadowing-bug', bx.size, 0);
  }
  {
    // Proper `this.size = size`
    class GoodBox {
      constructor(size) { this.size = size; }
    }
    const gx = new GoodBox(25);
    record('u3-this-assignment', gx.size, 25);
  }
  {
    // Overloaded constructor default chaining
    class BankAcct {
      constructor(owner, bal = 100) { this.owner = owner; this.bal = bal; }
      deposit(amt) { if (amt > 0) this.bal += amt; }
    }
    const a1 = new BankAcct('Ada');
    a1.deposit(-50);
    a1.deposit(45);
    record('u3-encapsulated-deposit', a1.bal, 145);
  }
  {
    // Object equality: `==` compares references, `.equals()` compares state
    const c1 = { x: 3, y: 4 };
    const c2 = { x: 3, y: 4 };
    const sameRef = c1 === c2;
    const sameState = c1.x === c2.x && c1.y === c2.y;
    record('u3-ref-eq-vs-equals', [sameRef, sameState], [false, true]);
  }

  // === UNIT 4: 1D Arrays, Text Files, ArrayList, 2D Arrays, Search, Sort, Recursion (18 checks) ===
  {
    // 1D Array right-rotate by 1: [10, 20, 30, 40] -> [40, 10, 20, 30]
    const arr = [10, 20, 30, 40];
    const last = arr[arr.length - 1];
    for (let i = arr.length - 1; i > 0; i -= 1) arr[i] = arr[i - 1];
    arr[0] = last;
    record('u4-array-rotate-right', arr, [40, 10, 20, 30]);
  }
  {
    // 1D Array in-place reverse: [1, 2, 3, 4, 5] -> [5, 4, 3, 2, 1]
    const arr = [1, 2, 3, 4, 5];
    for (let i = 0; i < jDiv(arr.length, 2); i += 1) {
      const tmp = arr[i];
      arr[i] = arr[arr.length - 1 - i];
      arr[arr.length - 1 - i] = tmp;
    }
    record('u4-array-reverse-inplace', arr, [5, 4, 3, 2, 1]);
  }
  {
    // Enhanced for-each does NOT mutate primitive array elements
    const arr = [2, 4, 6];
    for (let v of arr) { v *= 10; }
    record('u4-foreach-no-mutate', arr, [2, 4, 6]);
  }
  {
    // Text-file CSV parsing simulation: sum valid scores >= 80 from lines
    const lines = ['Mia,88', 'Leo,74', 'Zoe,95', 'Sam,80'];
    let count = 0, total = 0;
    for (const line of lines) {
      const score = parseInt(line.split(',')[1], 10);
      if (score >= 80) { count += 1; total += score; }
    }
    record('u4-text-file-csv-filter', [count, total], [3, 263]);
  }
  {
    // ArrayList API sequence: add, add(idx, val), set, remove
    const list = ['A', 'B', 'C'];
    list.splice(1, 0, 'X');       // ['A','X','B','C']
    const old = list[2];
    list[2] = 'Y';                // old='B', list=['A','X','Y','C']
    const rem = list.splice(0, 1)[0]; // rem='A', list=['X','Y','C']
    record('u4-arraylist-api-seq', [old, rem, list], ['B', 'A', ['X', 'Y', 'C']]);
  }
  {
    // ArrayList classic forward-remove bug on consecutive evens [2, 4, 6, 7]
    const buggy = [2, 4, 6, 7];
    for (let i = 0; i < buggy.length; i += 1) {
      if (buggy[i] % 2 === 0) buggy.splice(i, 1); // skips 4!
    }
    record('u4-arraylist-remove-bug', buggy, [4, 7]);
  }
  {
    // ArrayList backward-remove fix on [2, 4, 6, 7] -> [7]
    const fixed = [2, 4, 6, 7];
    for (let i = fixed.length - 1; i >= 0; i -= 1) {
      if (fixed[i] % 2 === 0) fixed.splice(i, 1);
    }
    record('u4-arraylist-remove-fix', fixed, [7]);
  }
  {
    // 2D Array dimensions & row-major sum
    const grid = [[1, 2, 3, 4], [5, 6, 7, 8], [9, 10, 11, 12]];
    let col2Sum = 0;
    for (let r = 0; r < grid.length; r += 1) col2Sum += grid[r][2]; // 3 + 7 + 11 = 21
    record('u4-2d-dims-and-colsum', [grid.length, grid[0].length, col2Sum], [3, 4, 21]);
  }
  {
    // 2D Array column-major traversal order on 2x3 grid
    const m = [['a', 'b', 'c'], ['d', 'e', 'f']];
    let colMajor = '';
    for (let c = 0; c < m[0].length; c += 1) {
      for (let r = 0; r < m.length; r += 1) colMajor += m[r][c];
    }
    record('u4-2d-col-major-order', colMajor, 'adbecf');
  }
  {
    // 2D Array main diagonal sum on 3x3 matrix
    const sq = [[4, 1, 2], [3, 5, 6], [7, 8, 9]];
    let diag = 0;
    for (let i = 0; i < sq.length; i += 1) diag += sq[i][i]; // 4+5+9=18
    record('u4-2d-main-diag', diag, 18);
  }
  {
    // Binary search midpoints on sorted array [5, 12, 19, 24, 31, 40, 55] searching for 40
    const arr = [5, 12, 19, 24, 31, 40, 55];
    let lo = 0, hi = arr.length - 1;
    const visited = [];
    while (lo <= hi) {
      const mid = jDiv(lo + hi, 2);
      visited.push(arr[mid]);
      if (arr[mid] === 40) break;
      if (arr[mid] < 40) lo = mid + 1;
      else hi = mid - 1;
    }
    record('u4-binary-search-trace', visited, [24, 40]);
  }
  {
    // Binary search max iterations on 512 elements -> floor(log2(512))+1 = 10
    record('u4-binary-search-512', Math.floor(Math.log2(512)) + 1, 10);
  }
  {
    // Selection sort state after 2 outer passes on [29, 10, 14, 37, 13]
    const a = [29, 10, 14, 37, 13];
    for (let i = 0; i < 2; i += 1) {
      let minIdx = i;
      for (let j = i + 1; j < a.length; j += 1) if (a[j] < a[minIdx]) minIdx = j;
      const t = a[i]; a[i] = a[minIdx]; a[minIdx] = t;
    }
    record('u4-selection-sort-2passes', a, [10, 13, 14, 37, 29]);
  }
  {
    // Insertion sort state after inserting index 1, 2, 3 on [8, 3, 5, 2, 9]
    const a = [8, 3, 5, 2, 9];
    for (let i = 1; i <= 3; i += 1) {
      const key = a[i];
      let j = i - 1;
      while (j >= 0 && a[j] > key) { a[j + 1] = a[j]; j -= 1; }
      a[j + 1] = key;
    }
    record('u4-insertion-sort-3passes', a, [2, 3, 5, 8, 9]);
  }
  {
    // Insertion sort best case comparisons on already sorted n=6 array -> 5 comparisons
    const sorted = [1, 2, 3, 4, 5, 6];
    let comps = 0;
    for (let i = 1; i < sorted.length; i += 1) {
      const key = sorted[i];
      let j = i - 1;
      while (j >= 0) {
        comps += 1;
        if (sorted[j] > key) { sorted[j + 1] = sorted[j]; j -= 1; }
        else break;
      }
      sorted[j + 1] = key;
    }
    record('u4-insertion-best-case', comps, 5);
  }
  {
    // Recursion 1: mystery(n) = (n <= 1) ? 1 : n + mystery(n - 2) -> mystery(7) = 7+5+3+1 = 16
    const mystery = (n) => (n <= 1 ? 1 : n + mystery(n - 2));
    record('u4-recursion-mystery-7', mystery(7), 16);
  }
  {
    // Recursion 2: recursive string transformation recur("ABCD") -> prints reverse "DCBA"
    const revRec = (s) => (s.length <= 1 ? s : revRec(s.substring(1)) + s.substring(0, 1));
    record('u4-recursion-string-rev', revRec('ABCD'), 'DCBA');
  }
  {
    // Recursion 3: merge sort merge step of [2, 7, 11] and [3, 5, 12]
    const left = [2, 7, 11], right = [3, 5, 12], out = [];
    let i = 0, j = 0;
    while (i < left.length && j < right.length) {
      if (left[i] <= right[j]) { out.push(left[i]); i += 1; }
      else { out.push(right[j]); j += 1; }
    }
    while (i < left.length) { out.push(left[i]); i += 1; }
    while (j < right.length) { out.push(right[j]); j += 1; }
    record('u4-merge-sort-merge', out, [2, 3, 5, 7, 11, 12]);
  }

  // === WAVE 3 DEEPENING JAVA TRACE ROUTINES (+32 checks -> 88 total) ===
  // Unit 1 (+8 checks)
  record('w3-u1-int-div-and-mod-29-6', jDiv(29, 6) + (29 % 6), 9);
  record('w3-u1-concat-vs-parens', `Sum: ${8}${5} -> ${8 + 5}`, 'Sum: 85 -> 13');
  {
    let a = 9, b = 4;
    const c = a % b;
    a = b * 3;
    b = a - c;
    record('w3-u1-assign-trace', [a, b, c], [12, 11, 1]);
  }
  record('w3-u1-round-neg-6p7', Math.trunc(-6.7 - 0.5), -7);
  record('w3-u1-cast-before-vs-after', [5 / 20, jDiv(5, 20)], [0.25, 0]);
  {
    let score = 15;
    score -= 3;
    score = jDiv(score, 4);
    score += 1;
    let n = 6;
    n *= (2 + 3);
    record('w3-u1-compound-assign-w3', [score, n], [4, 30]);
  }
  record('w3-u1-math-abs-pow-sqrt', Math.abs(-14) + Math.trunc(Math.pow(2, 4)) - Math.trunc(Math.sqrt(81)), 21);
  {
    const w = 'PROGRAMMING';
    const sub = w.substring(3, 7) + w.substring(9);
    const s = 'level';
    const idxSum = s.indexOf('e') + s.indexOf('el') + s.indexOf('x');
    record('w3-u1-string-sub-and-indexof', [sub, idxSum, 'apricot'.localeCompare('apple') > 0], ['GRAMNG', 3, true]);
  }

  // Unit 2 (+9 checks)
  {
    let x = 14;
    if (x % 2 === 0) x = jDiv(x, 2);
    if (x % 2 === 1) x += 5;
    record('w3-u2-two-ifs', x, 12);
  }
  {
    const a = true, b = false, c = false;
    record('w3-u2-bool-prec', a || (b && c), true);
  }
  {
    let allMatch = true;
    for (const x of [9, 10, 11]) {
      for (const y of [4, 5, 6]) {
        if ((!(x >= 10 && y < 5)) !== (x < 10 || y >= 5)) allMatch = false;
      }
    }
    record('w3-u2-demorgan-verify', allMatch, true);
  }
  {
    let n = 729, steps = 0;
    while (n > 1) { n = jDiv(n, 3); steps += 1; }
    record('w3-u2-while-div3-729', steps, 6);
  }
  {
    let num = 50820, zeros = 0;
    while (num > 0) { if (num % 10 === 0) zeros += 1; num = jDiv(num, 10); }
    record('w3-u2-count-zeros-50820', zeros, 2);
  }
  {
    let cnt = 0;
    for (let i = 4; i < 25; i += 4) cnt += 1;
    let prod = 1;
    for (let k = 1; k <= 5; k += 1) if (k % 2 === 1) prod *= k;
    let divs = 0;
    for (let d = 1; d <= 24; d += 1) if (24 % d === 0) divs += 1;
    record('w3-u2-for-counts-prod-divs', [cnt, prod, divs], [6, 15, 8]);
  }
  {
    const s = 'Mississippi';
    let c = 0;
    for (let i = 0; i <= s.length - 2; i += 1) if (s.substring(i, i + 2) === 'ss') c += 1;
    const inp = 'CODE';
    let out = '';
    for (let i = 0; i < inp.length; i += 1) out = inp.substring(i, i + 1) + out;
    let t = 'banana', cntA = 0;
    while (t.indexOf('a') >= 0) { cntA += 1; t = t.substring(t.indexOf('a') + 1); }
    record('w3-u2-string-loops', [c, out, cntA, t], [2, 'EDOC', 3, '']);
  }
  {
    let stars = 0;
    for (let r = 1; r <= 5; r += 1) for (let c = r; c <= 5; c += 1) stars += 1;
    let sum = 0;
    for (let i = 1; i <= 3; i += 1) for (let j = 1; j <= 4; j += 2) sum += i * j;
    let brk = 0;
    for (let i = 0; i < 3; i += 1) for (let j = 0; j < 4; j += 1) { if (j === 2) break; brk += 1; }
    record('w3-u2-nested-loops', [stars, sum, brk], [15, 24, 6]);
  }
  {
    let ops = 0;
    for (let i = 0; i < 6; i += 1) for (let j = 0; j < 8; j += 2) ops += 1;
    let pairs = 0;
    for (let i = 0; i < 8; i += 1) for (let j = i + 1; j < 8; j += 1) pairs += 1;
    record('w3-u2-runtime-counts', [ops, pairs], [24, 28]);
  }

  // Unit 3 (+5 checks)
  {
    class Counter {
      constructor() { this.count = 0; }
      bump(step) { this.count += step; return this.count; }
    }
    const c = new Counter();
    record('w3-u3-counter-persist', [c.bump(4), c.bump(6)], [4, 10]);
  }
  {
    const boost = (w, bonus) => { w.cash += bonus; bonus = 0; };
    const myW = { cash: 25 };
    const b = 15;
    boost(myW, b);
    record('w3-u3-wallet-pass-by-value', [myW.cash, b], [40, 15]);
  }
  {
    class Order {
      static nextNum = 500;
      constructor() { this.orderId = Order.nextNum; Order.nextNum += 5; }
    }
    const o1 = new Order(), o2 = new Order(), o3 = new Order();
    record('w3-u3-static-order-ids', [o1.orderId, o2.orderId, o3.orderId, Order.nextNum], [500, 505, 510, 515]);
  }
  {
    class Item {
      constructor() { this.qty = 10; }
      test() { const qty = 4; return qty + this.qty; }
    }
    record('w3-u3-this-shadow-sum', new Item().test(), 14);
  }
  {
    let charge = 40;
    const addCharge = (pts) => { charge = Math.min(100, charge + pts); };
    addCharge(35);
    addCharge(40);
    record('w3-u3-battery-cap', charge, 100);
  }

  // Unit 4 (+10 checks)
  {
    const v = [4, 7, 2, 9, 5];
    let s = 0;
    for (let i = 1; i < v.length; i += 2) s += v[i];
    const d = [10, 20, 30, 40];
    const first = d[0];
    for (let i = 0; i < d.length - 1; i += 1) d[i] = d[i + 1];
    d[d.length - 1] = first;
    record('w3-u4-1d-odd-sum-and-left-shift', [s, d], [16, [20, 30, 40, 10]]);
  }
  {
    const a = [1, 2, 3, 4];
    for (let i = 0; i < a.length; i += 1) {
      const t = a[i]; a[i] = a[a.length - 1 - i]; a[a.length - 1 - i] = t;
    }
    record('w3-u4-double-swap-bug', a, [1, 2, 3, 4]);
  }
  {
    const rows = ['Ava,92', 'Ben,78', 'Cam,85', 'Gia,95'];
    const total = rows.reduce((acc, line) => acc + parseInt(line.split(',')[1], 10), 0);
    record('w3-u4-csv-avg-4', total / rows.length, 87.5);
  }
  {
    const list = ['P', 'Q', 'R'];
    list.splice(1, 0, 'Z');
    const a = list[2];
    list[2] = 'M';
    const b = list.splice(0, 1)[0];
    record('w3-u4-arraylist-ops-2', [a, b, list], ['Q', 'P', ['Z', 'M', 'R']]);
  }
  {
    const tags = ['ok', 'bad', 'bad', 'ok'];
    for (let i = 0; i < tags.length; i += 1) if (tags[i] === 'bad') tags.splice(i, 1);
    const s = [5, 10, 18, 25];
    let idx = 0;
    while (idx < s.length && s[idx] < 14) idx += 1;
    s.splice(idx, 0, 14);
    record('w3-u4-arraylist-trap-and-insert', [tags, s], [['ok', 'bad', 'ok'], [5, 10, 14, 18, 25]]);
  }
  {
    const grid = [['A', 'B', 'C'], ['D', 'E', 'F']];
    let colRev = '';
    for (let c = grid[0].length - 1; c >= 0; c -= 1) {
      for (let r = 0; r < grid.length; r += 1) colRev += grid[r][c];
    }
    const sq = [[3, 1, 8], [2, 5, 4], [7, 6, 9]];
    let antiDiag = 0;
    for (let i = 0; i < sq.length; i += 1) antiDiag += sq[i][sq.length - 1 - i];
    const g2 = [[4, 9, 1], [8, 2, 7], [5, 6, 3]];
    const rowSums = g2.map((row) => row.reduce((p, q) => p + q, 0));
    record('w3-u4-2d-colrev-antidiag-rowsum', [colRev, antiDiag, rowSums], ['CFBEAD', 20, [14, 17, 14]]);
  }
  {
    const a = [3, 8, 15, 22, 30, 41, 56];
    let lo = 0, hi = a.length - 1;
    const probed = [];
    while (lo <= hi) {
      const mid = jDiv(lo + hi, 2);
      probed.push(a[mid]);
      if (a[mid] === 25) break;
      if (a[mid] < 25) lo = mid + 1;
      else hi = mid - 1;
    }
    record('w3-u4-bsearch-absent-25', probed, [22, 41, 30]);
  }
  {
    const a = [18, 7, 24, 5, 12];
    for (let i = 0; i < 2; i += 1) {
      let minIdx = i;
      for (let j = i + 1; j < a.length; j += 1) if (a[j] < a[minIdx]) minIdx = j;
      const t = a[i]; a[i] = a[minIdx]; a[minIdx] = t;
    }
    const rev = [9, 7, 5, 3, 1];
    let shifts = 0;
    for (let i = 1; i < rev.length; i += 1) {
      const key = rev[i];
      let j = i - 1;
      while (j >= 0 && rev[j] > key) { rev[j + 1] = rev[j]; j -= 1; shifts += 1; }
      rev[j + 1] = key;
    }
    record('w3-u4-selsort-and-inssort-shifts', [a, shifts], [[5, 7, 24, 18, 12], 10]);
  }
  {
    const calc = (n) => (n <= 1 ? 2 : 3 + calc(n - 2));
    const printed = [];
    const show = (n) => { if (n > 0) { show(n - 2); printed.push(n); } };
    show(5);
    record('w3-u4-recursion-calc-and-show', [calc(6), printed], [11, [1, 3, 5]]);
  }
  {
    const left = [4, 9, 15], right = [2, 9, 11], merged = [];
    let i = 0, j = 0;
    while (i < left.length && j < right.length) {
      if (left[i] <= right[j]) { merged.push(left[i]); i += 1; }
      else { merged.push(right[j]); j += 1; }
    }
    while (i < left.length) { merged.push(left[i]); i += 1; }
    while (j < right.length) { merged.push(right[j]); j += 1; }
    record('w3-u4-merge-with-dups', merged, [2, 4, 9, 9, 11, 15]);
  }

  return checks;
}

module.exports = {
  CED_URL,
  COURSE_URL,
  EXAM_URL,
  JAVA_API_URL,
  NIST_URL,
  OPENSTAX_URL,
  ALLOWED_HOSTS,
  CSA_UNITS,
  CSA_PRACTICES,
  CSA_SOURCE_CATALOG,
  OFFICIAL_TOPIC_IDS,
  sectionMetaByTopic,
  unitReferences,
  sourceDetailsForUnit,
  verifyCsaJavaTracing,
};
