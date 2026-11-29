#!/usr/bin/env node
'use strict';

// Full AP Computer Science A (Fall 2025/2026 4-Unit Java CED) study layers:
// - 4 Quick Reference Cards (1 per Unit)
// - 24 Glossary Terms (6 per Unit)
// - 6 Misconception Families & 4-stage Remediation Playbooks
// - 4 Unscored Java FRQ Workshops matching the 4 AP CSA FRQ types:
//   FRQ 1: Methods and Control Structures
//   FRQ 2: Class Design
//   FRQ 3: Data Analysis with ArrayList
//   FRQ 4: 2D Array
// - 16 Flashcards (4 per Unit), 4 Memory Aids, 16 topicDiagnosticRoutes,
//   8 studySessionPlans (4 unit + 4 mixed), 4 spacedReviewPlans, 4 unitReviewRoutes,
//   3 reviewLadders, 3 practiceForms.

const { CSA_UNITS, unitReferences } = require('./ap_computer_science_a_blueprint.cjs');

const WORKSHOP_REVIEW_NOTE = 'Original unscored AP Computer Science A Java Free-Response planning workshop with a synthetic prompt. AlloFlow does not grade Java FRQ code submissions. Not an official College Board prompt, scoring guideline, or score; independent subject-expert, accessibility, and rights review remain pending.';

function buildQuickReferenceCards() {
  const specs = [
    {
      unit: 1,
      title: 'Java Primitives, Casting, Math.random, References & Immutable Strings',
      purpose: 'Anchors integer truncation, type casting, 32-bit overflow, static Math expressions, null safety, and String API calls.',
      checklist: [
        'Inspect operand types on BOTH sides of `/` before calculating: `int / int` ALWAYS truncates toward zero.',
        'Check parentheses on random ranges: `(int)(Math.random() * count) + min` casts AFTER multiplying.',
        'Assign the return value of `String` methods (`s = s.substring(...)`) because `String` objects are immutable.',
      ],
      formulas: [
        'Integer Rounding: positive `(int)(x + 0.5)` ; negative `(int)(x - 0.5)`.',
        'Uniform Random Integer in [min, max]: `(int)(Math.random() * (max - min + 1)) + min`.',
        'Substring Slice: `s.substring(a, b)` extracts indices `a` through `b - 1` (length `b - a`).',
        '32-bit int Bounds: `Integer.MIN_VALUE` (-2,147,483,648) to `Integer.MAX_VALUE` (2,147,483,647).',
      ],
      decisionRules: [
        'When comparing two `String` objects for equal text -> ALWAYS use `s1.equals(s2)`, NEVER `s1 == s2`.',
        'When calling an instance method on a reference that may be `null` -> guard `ref != null` first.',
        'When `s.indexOf(sub)` finds no match -> expect `-1` (not `false` or an exception).',
      ],
      cautions: [
        '`(double)(7 / 2)` yields `3.0`, NOT `3.5`; cast one operand before dividing (`(double) 7 / 2`).',
        '`(int) Math.random() * 6 + 1` ALWAYS returns `1` because `(int)` truncates `Math.random()` to `0` first.',
        'Calling any method on `null` throws `NullPointerException` at run time.',
      ],
    },
    {
      unit: 2,
      title: 'Boolean Logic, Short-Circuit Guards, Loops, String Algos & Nested Counts',
      purpose: 'Secures De Morgan rewrites, short-circuit safety, digit/string loop patterns, and rectangular vs. triangular nested-loop execution counts.',
      checklist: [
        'Verify whether branches are mutually exclusive (`if / else if`) or independent (`if` followed by `if`).',
        'Place `null` and `!= 0` guards on the LEFT of `&&` so short-circuit evaluation prevents crashes.',
        'Verify substring loop upper bounds (`i <= s.length() - k`) whenever slicing length-`k` chunks.',
      ],
      formulas: [
        'De Morgan Laws: `!(A && B) == !A || !B` ; `!(A || B) == !A && !B`.',
        'Inequality Negation: `!(a < b) == (a >= b)` ; `!(a <= b) == (a > b)`.',
        'Digit Extraction Loop: `while (n > 0) { int d = n % 10; ...; n /= 10; }`.',
        'Nested Counts: Independent `M x N` = `M * N`; Triangular `i =  to -1, j =  to -1` = `n(n+1)/2`.',
      ],
      decisionRules: [
        'When initializing max/min over inputs that may all be negative -> initialize to the first value or `Integer.MIN_VALUE`, NOT `0`.',
        'When an inner loop bound depends on outer index `i` -> write out the count per outer row and sum them.',
        'When braces are omitted on nested `if / else` -> pair `else` with the closest unmatched `if`.',
      ],
      cautions: [
        'Forgetting `=` when negating `<` (`!(a < 10)` -> `a >= 10`, NOT `a > 10`) breaks boundary cases.',
        'Using `i < s.length()` with `s.substring(i, i + 2)` throws `StringIndexOutOfBoundsException`.',
        'Nested loop iterations MULTIPLY (or sum triangularly); only sequential loops ADD.',
      ],
    },
    {
      unit: 3,
      title: 'Encapsulation, Constructors, Reference Passing, static & Scope',
      purpose: 'Guides clean Java class construction, parameter passing semantics, static vs. instance separation, and shadowing prevention.',
      checklist: [
        'Declare ALL instance variables `private` and verify every constructor has NO return type (not even `void`).',
        'Distinguish mutating an object through a parameter (`obj.set(5)` — persists) from rebinding the parameter (`obj = new Obj()` — local only).',
        'Confirm `static` methods never access non-static instance variables without an explicit object reference.',
      ],
      formulas: [
        'Constructor Header: `public ClassName(Type param)` — exact class name, ZERO return type.',
        'Shadowing Fix: `this.field = field;` disambiguates instance field from identically named parameter.',
        'Static Counter Pattern: `private static int nextId = 100;` shared by every instance of the class.',
        'Three Scopes: Instance fields (whole class) | Parameters (method body) | Local vars (enclosing `{}`).',
      ],
      decisionRules: [
        'When a class defines any explicit constructor -> remember Java no longer creates a default no-arg constructor.',
        'When writing `toString()` -> keep signature `public String toString()` and omit sensitive PII/passwords.',
        'When passing a primitive to a method -> remember the caller variable can NEVER be modified by the callee.',
      ],
      cautions: [
        'Writing `public void Foo()` creates a regular method, NOT a constructor.',
        'Writing `size = size;` when parameter shadows field leaves `this.size` at default `0`.',
        'Using `==` on two `new` objects compares memory addresses rather than field equality.',
      ],
    },
    {
      unit: 4,
      title: '1D Arrays, Text Files, ArrayLists, 2D Grids, Search/Sort & Recursion',
      purpose: 'Consolidates Fall 2025/2026 Unit 4 collections: array/file traversal, ArrayList remove shifting, 2D row/col order, O(log n) search, sorts, and recursive call stacks.',
      checklist: [
        'Spell sizes cleanly: `arr.length` (array field), `str.length()` (String method), `list.size()` (ArrayList method).',
        'Iterate BACKWARD (`i = list.size() - 1; i >= 0; i--`) when calling `list.remove(i)` inside a loop.',
        'Verify base case reachability in every recursive method before tracing stack unwinding.',
      ],
      formulas: [
        '2D Dimensions: `grid.length` = rows ; `grid[0].length` = columns ; element = `grid[r][c]`.',
        'Binary Search Midpoint: `mid = (low + high) / 2` (max `floor(log2 n) + 1` checks on SORTED data).',
        'Sorting Passes: Selection swaps global min to `i`; Insertion places `a[i]` into sorted left ` to `; Merge splits & merges in `O(n log n)`.',
        'Text File Read Loop: `Scanner sc = new Scanner(new File("data.txt")); while (sc.hasNextLine()) { ... }`.',
      ],
      decisionRules: [
        'When overwriting primitive array slots or shifting elements -> use an indexed `for` loop, NEVER enhanced `for-each`.',
        'When writing column-major 2D traversal -> put `c` outer and `r` inner, while keeping `grid[r][c]`.',
        'When an input array is already sorted -> Insertion Sort takes only `n - 1` comparisons; Selection Sort still takes `n(n-1)/2`.',
      ],
      cautions: [
        'Forward `ArrayList.remove(i)` with unconditional `i++` skips consecutive matching elements.',
        'Swapping to `grid[c][r]` in column-major loops crashes on non-square 2D arrays.',
        'Calling `remove` inside an enhanced `for-each` loop throws `ConcurrentModificationException`.',
      ],
    },
  ];

  return specs.map((spec) => {
    const unit = CSA_UNITS[spec.unit - 1];
    return {
      id: `ap-csa-qr-u${spec.unit}`,
      domainId: unit.id,
      chapterId: `ap-csa-ch-${String(spec.unit).padStart(2, '0')}`,
      title: spec.title,
      purpose: spec.purpose,
      checklist: spec.checklist,
      formulas: spec.formulas,
      decisionRules: spec.decisionRules,
      cautions: spec.cautions,
      references: unitReferences(spec.unit),
      reviewStatus: 'source-reviewed-editorial-pass',
      reviewNote: 'Original AP Computer Science A quick-reference sheet; independent subject-expert review remains pending.',
    };
  });
}

function buildGlossary(chapters) {
  const entries = [
    // Unit 1 (6)
    { unit: 1, term: 'Integer Division', definition: 'Division between two `int` operands in Java that truncates any fractional remainder toward zero (`17 / 5 == 3`, `-7 / 2 == -3`).', contrast: 'Differs from floating-point division when at least one operand is `double` (`(double) 7 / 2 == 3.5`).' },
    { unit: 1, term: 'Type Casting', definition: 'Explicit conversion between compatible Java types using `(double)` or `(int)` to control widening or truncation.', contrast: 'Differs from implicit widening because narrowing `(int)` drops decimal digits intentionally.' },
    { unit: 1, term: 'Integer Overflow', definition: 'Wrap-around that occurs when an `int` calculation exceeds `Integer.MAX_VALUE` (2,147,483,647) or drops below `Integer.MIN_VALUE`, rolling silently to the opposite extreme.', contrast: 'Differs from `ArithmeticException` because Java integer overflow does not throw a runtime exception.' },
    { unit: 1, term: 'Reference Variable', definition: 'A variable whose value is the memory address of an object instance on the heap (or `null` when referencing no object).', contrast: 'Differs from primitive variables (`int`, `double`, `boolean`), which store raw values directly.' },
    { unit: 1, term: 'NullPointerException', definition: 'A run-time exception thrown when Java code attempts to invoke an instance method or access a field through a `null` reference.', contrast: 'Differs from compile-time syntax errors because assigning `null` compiles cleanly.' },
    { unit: 1, term: 'Immutable String', definition: 'The Java guarantee that a `String` object character sequence can never be modified after creation; methods like `substring` return brand-new `String` instances.', contrast: 'Differs from mutable objects like `ArrayList`, whose methods modify contents in place.' },
    // Unit 2 (6)
    { unit: 2, term: 'Short-Circuit Evaluation', definition: 'Java rule skipping evaluation of the right operand of `&&` when the left operand is `false`, and skipping the right operand of `||` when the left operand is `true`.', contrast: 'Differs from eager evaluation and enables defensive guards like `x != 0 && 10 / x > 2`.' },
    { unit: 2, term: 'De Morgan Laws', definition: 'Boolean equivalences stating `!(A && B)` equals `!A || !B` and `!(A || B)` equals `!A && !B`, flipping relational signs cleanly (`<` to `>=`).', contrast: 'Differs from distributing `!` without flipping `&&`/`||` or keeping strict inequalities.' },
    { unit: 2, term: 'Dangling else', definition: 'Ambiguity in brace-less nested `if` statements resolved in Java by binding every `else` to the nearest preceding unmatched `if`.', contrast: 'Differs from visual indentation, which Java compilers ignore completely.' },
    { unit: 2, term: 'Off-by-One Error', definition: 'A loop or substring boundary mistake executing one iteration too few or too many—often causing missed final characters or `IndexOutOfBoundsException`.', contrast: 'Differs from infinite loops because off-by-one loops still terminate (or crash cleanly at the boundary).' },
    { unit: 2, term: 'Triangular Nested Loop', definition: 'A nested loop whose inner starting or ending bound depends on the outer index `i`, yielding statement counts that sum like `1 + 2 + ... + n` instead of `n * n`.', contrast: 'Differs from independent rectangular nested loops whose count equals `outer * inner`.' },
    { unit: 2, term: 'Informal Run-Time Analysis', definition: 'Counting how many times key statements execute inside loops as a function of input size to compare algorithm efficiency independently of hardware.', contrast: 'Differs from stopwatch timing, which varies across machines and background tasks.' },
    // Unit 3 (6)
    { unit: 3, term: 'Encapsulation', definition: 'Bundling `private` instance variables with controlled `public` methods inside a class to protect invariants and hide implementation details.', contrast: 'Differs from exposing `public` fields directly, which lets external callers bypass validation.' },
    { unit: 3, term: 'Constructor Overloading', definition: 'Defining multiple constructors in one class sharing the class name with distinct parameter counts or types to support flexible initialization.', contrast: 'Differs from regular methods because constructors specify no return type—not even `void`.' },
    { unit: 3, term: 'Reference Aliasing', definition: 'Two or more reference variables pointing to the exact same object instance in memory (`a = b`), so mutating through one reference is immediately visible through the other.', contrast: 'Differs from creating an independent copy via `new`.' },
    { unit: 3, term: 'static Member', definition: 'A class-level variable or method shared across all instances of a class and accessible via `ClassName.member` without creating an object.', contrast: 'Differs from instance variables/methods, which belong separately to each individual object.' },
    { unit: 3, term: 'Variable Shadowing', definition: 'Declaring a method parameter or local variable with the same name as an instance variable, hiding the field unless qualified with `this.`.', contrast: 'Differs from valid assignment `this.x = x;` because bare `x = x;` leaves the instance field untouched.' },
    { unit: 3, term: 'Precondition and Postcondition', definition: 'Documentation contracts specifying what must be true before a method call begins (precondition) and what the method guarantees upon completion (postcondition).', contrast: 'Differs from runtime `if` checks because comments alone do not enforce validation automatically.' },
    // Unit 4 (6)
    { unit: 4, term: 'Enhanced for-each Loop', definition: 'A concise traversal `for (Type item : collection)` visiting every element in order using a local copy of each element.', contrast: 'Differs from indexed `for` loops because it cannot overwrite primitive array slots or safely remove `ArrayList` items.' },
    { unit: 4, term: 'Wrapper Class & Autoboxing', definition: 'Object classes (`Integer`, `Double`) wrapping primitive values so they can live inside generic collections like `ArrayList<Integer>`, with automatic boxing/unboxing conversions.', contrast: 'Differs from raw primitives (`int`, `double`), which cannot serve as generic type parameters.' },
    { unit: 4, term: 'ArrayList Index Shifting', definition: 'Automatic leftward shift of elements after `remove(i)` and rightward shift after `add(i, x)`, which causes forward removal loops to skip adjacent matches unless adjusted.', contrast: 'Differs from fixed-length arrays, where assigning a slot never changes length or shifts neighbors.' },
    { unit: 4, term: 'Row-Major vs. Column-Major', definition: '2D traversal orders walking row-by-row (`r` outer, `c` inner) versus column-by-column (`c` outer, `r` inner), both indexing elements as `grid[r][c]`.', contrast: 'Differs from transposing indices `grid[c][r]`, which crashes on non-square grids.' },
    { unit: 4, term: 'Selection, Insertion, and Merge Sort', definition: 'Three classic AP CSA sorts: Selection swaps global minimums (`O(n^2)`), Insertion shifts elements into a sorted prefix (`O(n)` best / `O(n^2)` worst), and Merge recursively divides and merges (`O(n log n)`).', contrast: 'Differs in intermediate array states and best-case work on nearly sorted data.' },
    { unit: 4, term: 'Recursive Base Case', definition: 'The non-recursive stopping condition inside a recursive method that returns directly without making another self-call, preventing `StackOverflowError`.', contrast: 'Differs from the recursive case, which reduces the problem strictly toward the base case.' },
  ];

  return entries.map((entry, idx) => {
    const unit = CSA_UNITS[entry.unit - 1];
    const chapter = chapters[entry.unit - 1];
    return {
      id: `ap-csa-gloss-${String(idx + 1).padStart(2, '0')}`,
      term: entry.term,
      domainId: unit.id,
      chapterId: chapter.id,
      sectionId: chapter.sections[Math.min(idx % 4, chapter.sections.length - 1)].id,
      definition: entry.definition,
      contrast: entry.contrast,
      references: unitReferences(entry.unit),
      reviewStatus: 'source-reviewed-editorial-pass',
    };
  });
}

function buildMisconceptions(items) {
  const specs = [
    {
      id: 'int-division-cast-trap',
      unit: 1,
      title: 'Casting After Integer Division & Misparenthesized Math.random',
      pattern: 'Writing `(double)(a / b)` expecting decimal division or `(int) Math.random() * n` expecting random spread.',
      diagnosis: 'Java evaluates parentheses before outer casts (`7 / 2 == 3 -> 3.0`) and binds unary `(int)` tighter than `*` (`(int) Math.random() == 0`).',
      fix: 'Cast one operand BEFORE dividing (`(double) a / b`) and wrap `(Math.random() * range)` in parentheses before `(int)`.',
      topics: ['1.3', '1.5', '1.11'],
    },
    {
      id: 'string-immutability-equality',
      unit: 1,
      title: 'Ignoring String Immutability, Exclusive End Index, or .equals()',
      pattern: 'Calling `s.substring(1)` without reassignment, including index `b` in `substring(a, b)`, or comparing text with `==`.',
      diagnosis: 'Strings never mutate in place, `substring(a, b)` stops at `b - 1`, and `==` compares memory addresses rather than characters.',
      fix: 'Reassign `s = s.substring(a, b)`, compute length as `b - a`, and always compare String contents with `.equals(...)`.',
      topics: ['1.13', '1.14', '1.15'],
    },
    {
      id: 'demorgan-short-circuit-bounds',
      unit: 2,
      title: 'Dropping Equality in De Morgan Negations & Reversed Short-Circuit Guards',
      pattern: 'Turning `!(a < 10)` into `a > 10` (missing `== 10`) or placing `10 / x > 2` to the left of `x != 0`.',
      diagnosis: 'Negating `<` yields `>=` (inclusive), and short-circuit `&&` only protects the RIGHT operand after testing the LEFT.',
      fix: 'Verify every negated inequality on the exact boundary value and keep `null` / `!= 0` checks strictly on the left of `&&`.',
      topics: ['2.4', '2.5', '2.6', '2.10'],
    },
    {
      id: 'pass-by-value-shadowing-static',
      unit: 3,
      title: 'Confusing Parameter Rebinding, Constructor Shadowing, and static Access',
      pattern: 'Writing `size = size;` without `this.`, assuming `obj = new Obj()` updates the caller, or reading instance fields in `static` methods.',
      diagnosis: 'Parameters shadow matching field names, Java passes references by value (rebind is local), and `static` methods have no `this`.',
      fix: 'Qualify fields with `this.`, distinguish `.mutate()` from `= new`, and keep `static` methods independent of instance fields.',
      topics: ['3.4', '3.6', '3.7', '3.8'],
    },
    {
      id: 'arraylist-remove-foreach-trap',
      unit: 4,
      title: 'ArrayList Forward-Remove Index Skipping & Enhanced for-each Mutation',
      pattern: 'Deleting matching elements in a forward `i++` loop (skipping consecutive matches) or writing `v *= 2` in a `for-each` loop.',
      diagnosis: '`remove(i)` shifts later elements left into `i` just as `i++` advances past them; `for-each` yields read-only copies of array elements.',
      fix: 'Traverse backward (`i = list.size() - 1; i >= 0; i--`) when removing, and use indexed `for` loops to mutate array slots.',
      topics: ['4.4', '4.8', '4.9', '4.10'],
    },
    {
      id: '2d-colmajor-sort-recursion',
      unit: 4,
      title: 'Swapping 2D Indices to grid[c][r], Confusing Sorts, & Missing Base Cases',
      pattern: 'Indexing `grid[c][r]` in column-major loops, mistaking Selection for Insertion sort passes, or omitting recursive base cases.',
      diagnosis: 'Column-major swaps only the loop headers (keeping `grid[r][c]`); Selection locks global mins while Insertion sorts prefixes; missing base cases overflow the stack.',
      fix: 'Keep `grid[r][c]` invariant, trace pass 1-2 states carefully, and trace recursive call stacks down to the base case and back up.',
      topics: ['4.12', '4.14', '4.15', '4.16', '4.17'],
    },
  ];

  const misconceptionFamilies = specs.map((s) => {
    const unit = CSA_UNITS[s.unit - 1];
    const linked = items.filter((it) => s.topics.includes(it.topicIds[0])).slice(0, 6).map((it) => it.id);
    return {
      id: s.id,
      title: s.title,
      domainId: unit.id,
      chapterId: `ap-csa-ch-${String(s.unit).padStart(2, '0')}`,
      errorPattern: s.pattern,
      whyItHappens: s.diagnosis,
      correctionRule: s.fix,
      linkedItemIds: linked,
      references: unitReferences(s.unit),
    };
  });

  const misconceptionRemediationPlaybooks = specs.map((s) => {
    const unit = CSA_UNITS[s.unit - 1];
    const chapterId = `ap-csa-ch-${String(s.unit).padStart(2, '0')}`;
    const linked = items.filter((it) => s.topics.includes(it.topicIds[0])).slice(0, 5).map((it) => it.id);
    return {
      id: `ap-csa-playbook-${s.id}`,
      misconceptionId: s.id,
      title: `Remediation Playbook: ${s.title}`,
      domainId: unit.id,
      chapterId,
      sectionId: `${chapterId}-section-01`,
      stages: [
        { stage: '1-diagnose', label: 'Diagnose the Java execution trap', action: s.diagnosis },
        { stage: '2-rule', label: 'Anchor the invariant rule', action: s.fix },
        { stage: '3-trace', label: 'Hand-trace a counterexample', action: 'Build a line-by-line memory and variable trace table on a minimal 3-element or boundary input before re-checking.' },
        { stage: '4-retest', label: 'Verify transfer on fresh items', action: `Complete the ${linked.length} linked remediation items and state the exact rule aloud.` },
      ],
      linkedItemIds: linked,
      references: unitReferences(s.unit),
      reviewStatus: 'source-reviewed-editorial-pass',
    };
  });

  return { misconceptionFamilies, misconceptionRemediationPlaybooks };
}

function buildCsaWorkshops() {
  const workshops = [
    {
      id: 'ap-csa-frq-01-methods-control',
      unit: 2,
      taskType: 'FRQ 1: Methods and Control Structures',
      title: 'FRQ 1 Workshop: Methods, Loops, and String/Conditionals (EnergyMonitor)',
      prompt: 'Synthetic practice workshop (unscored): You are designing two methods in a synthetic `EnergyMonitor` class that uses a helper method `getHourlyUsage(int hour)` returning kWh used during `hour` ( to 3). Part (a): Design `countPeakHours(int startHour, int endHour, double threshold)` returning how many hours in `[startHour, endHour]` inclusive strictly exceed `threshold`. Part (b): Design `longestQuietStreak(double limit)` returning the maximum number of consecutive hours across ` to 3` whose usage is at most `limit`. Outline loop bounds, helper calls, state variables, and boundary cases (0 peak hours, streak ending at hour 23).',
      checklist: [
        'Invoke the provided helper method `getHourlyUsage(h)` rather than fabricating an internal array.',
        'Include BOTH endpoints `startHour` and `endHour` (`h <= endHour`) without off-by-one drift.',
        'Update `bestStreak` properly even when the longest consecutive streak finishes on the final hour (23).',
        'Reset `currentStreak = 0` cleanly whenever an hour exceeds `limit`.',
      ],
      modelOutline: 'Part (a): initialize `int count = 0;`, loop `for (int h = startHour; h <= endHour; h++)`, increment `count` when `getHourlyUsage(h) > threshold`, and return `count`. Part (b): track `int cur = 0, best = 0;`, loop `for (int h = 0; h < 24; h++)`: if `getHourlyUsage(h) <= limit`, increment `cur` and update `if (cur > best) best = cur;`; else reset `cur = 0;`; return `best`. Updating `best` inside the `if` avoids forgetting a trailing streak at hour 23.',
      pitfalls: [
        'Forgetting to check `best` on the final streak at hour 23 when updating `best` only inside the `else` block.',
        'Using `h < endHour` instead of `h <= endHour`, dropping the final hour of the interval.',
      ],
    },
    {
      id: 'ap-csa-frq-02-class-design',
      unit: 3,
      taskType: 'FRQ 2: Class Design',
      title: 'FRQ 2 Workshop: Complete Encapsulated Class Design (TrailPass)',
      prompt: 'Synthetic practice workshop (unscored): Write a complete design plan for a standalone Java class `TrailPass` representing a park hiker pass initialized with `(String holderName, int maxHikes)` where `completedHikes` starts at `0`. Support `logHike(double miles)` (increments `completedHikes` and adds `miles` to `totalMiles` ONLY if `completedHikes < maxHikes` and `miles > 0`, returning `true` if recorded and `false` otherwise), `getRemainingHikes()`, and `getAverageMiles()` (returning `0.0` if zero hikes are completed). Specify visibility modifiers, instance variables, constructor, and every method signature.',
      checklist: [
        'Declare class `public class TrailPass` and declare ALL instance variables `private`.',
        'Write `public TrailPass(String holderName, int maxHikes)` with NO return type (never `void`).',
        'Guard against integer division and division-by-zero in `getAverageMiles()` when `completedHikes == 0`.',
        'Prevent state corruption by refusing negative miles or hikes beyond `maxHikes`.',
      ],
      modelOutline: 'Private fields: `private String holderName; private int maxHikes; private int completedHikes; private double totalMiles;`. Constructor initializes `this.holderName = holderName; this.maxHikes = maxHikes; completedHikes = 0; totalMiles = 0.0;`. `logHike(double miles)` checks `if (completedHikes < maxHikes && miles > 0)` then updates `completedHikes++` and `totalMiles += miles` and returns `true`, else returns `false`. `getAverageMiles()` returns `completedHikes == 0 ? 0.0 : totalMiles / completedHikes` (already floating-point since `totalMiles` is `double`).',
      pitfalls: [
        'Adding `void` to the constructor header (`public void TrailPass(...)`).',
        'Leaving `completedHikes == 0` unguarded, producing `NaN` from `0.0 / 0`.',
      ],
    },
    {
      id: 'ap-csa-frq-03-arraylist-data',
      unit: 4,
      taskType: 'FRQ 3: Data Analysis with ArrayList',
      title: 'FRQ 3 Workshop: Data Analysis & Safe Removal with ArrayList (SensorLog)',
      prompt: 'Synthetic practice workshop (unscored): A `SensorLog` class stores `private ArrayList<Reading> readings;` where each `Reading` has `getZone()` (`String`) and `getValue()` (`double`). Part (a): Design `pruneOutliers(double maxAllowed)` that removes all `Reading` entries strictly above `maxAllowed` from `readings` and returns how many entries were removed. Part (b): Design `getZoneReadings(String targetZone)` returning a NEW `ArrayList<Reading>` containing only entries matching `targetZone` in original order without modifying `readings`. Outline exact traversal directions and string comparison rules.',
      checklist: [
        'Traverse `readings` BACKWARD (`for (int i = readings.size() - 1; i >= 0; i--)`) or decrement `i` after `remove(i)` in Part (a).',
        'Compare `targetZone` with `.equals(...)` rather than `==` in Part (b).',
        'Construct and return a fresh `ArrayList<Reading>` in Part (b) so `readings` remains intact.',
        'Avoid `ConcurrentModificationException` by never calling `remove` inside an enhanced `for-each` loop.',
      ],
      modelOutline: 'Part (a): `int removed = 0; for (int i = readings.size() - 1; i >= 0; i--) { if (readings.get(i).getValue() > maxAllowed) { readings.remove(i); removed++; } } return removed;`. Part (b): `ArrayList<Reading> out = new ArrayList<Reading>(); for (Reading r : readings) { if (r.getZone().equals(targetZone)) { out.add(r); } } return out;`. Note enhanced `for-each` is completely safe in Part (b) because `readings` is only read, not mutated.',
      pitfalls: [
        'Iterating forward with `i++` while calling `readings.remove(i)`, skipping consecutive outliers.',
        'Using `r.getZone() == targetZone` instead of `.equals(...)`.',
      ],
    },
    {
      id: 'ap-csa-frq-04-2d-array',
      unit: 4,
      taskType: 'FRQ 4: 2D Array',
      title: 'FRQ 4 Workshop: 2D Grid Traversal, Neighbors & Column-Major Analysis (GardenGrid)',
      prompt: 'Synthetic practice workshop (unscored): A `GardenGrid` class manages `private int[][] plots;` storing moisture integers across rectangular rows and columns. Part (a): Design `countDryColumn(int col, int minMoisture)` returning how many cells in column `col` fall strictly below `minMoisture`. Part (b): Design `findWettestColumn()` returning the column index (` to lots[0].length - 1`) with the highest total moisture sum (breaking ties by smallest column index). Outline exact row/column loop nesting and safe bounds.',
      checklist: [
        'Use `plots.length` for rows and `plots[0].length` for columns, ALWAYS indexing as `plots[r][c]`.',
        'In Part (b), nest outer column loop `c =  to lots[0].length - 1` around inner row loop `r =  to lots.length - 1`.',
        'Initialize `bestSum` from column `0` (not `0`) in case a grid allows negative readings, and use strict `>` to preserve smallest-index tie-breaking.',
        'Reset `colSum = 0` at the start of every outer column iteration.',
      ],
      modelOutline: 'Part (a): `int dry = 0; for (int r = 0; r < plots.length; r++) { if (plots[r][col] < minMoisture) dry++; } return dry;`. Part (b): track `int bestCol = 0; int bestSum = Integer.MIN_VALUE;` (or compute column 0 first). Loop `for (int c = 0; c < plots[0].length; c++) { int sum = 0; for (int r = 0; r < plots.length; r++) { sum += plots[r][c]; } if (sum > bestSum) { bestSum = sum; bestCol = c; } } return bestCol;`. Strict `>` guarantees ties keep the earlier column index.',
      pitfalls: [
        'Accidentally indexing `plots[c][r]` during column-major traversal, crashing on rectangular grids.',
        'Using `>=` instead of `>` when comparing `sum` to `bestSum`, breaking ties toward the largest column index instead of the smallest.',
      ],
    },
  ];

  return workshops.map((w) => {
    const unit = CSA_UNITS[w.unit - 1];
    return {
      id: w.id,
      domainId: unit.id,
      chapterId: `ap-csa-ch-${String(w.unit).padStart(2, '0')}`,
      taskType: w.taskType,
      title: w.title,
      scored: false,
      automatedGrading: false,
      officialPrompt: false,
      prompt: w.prompt,
      planningChecklist: w.checklist,
      planningFrame: w.checklist.map((step, i) => ({ step: i + 1, label: `Step ${i + 1}`, guidance: step })),
      successCriteria: w.checklist.slice(),
      modelOutline: w.modelOutline,
      sampleOutline: [w.modelOutline],
      commonPitfalls: w.pitfalls,
      references: unitReferences(w.unit),
      reviewStatus: 'source-reviewed-editorial-pass',
      reviewNote: WORKSHOP_REVIEW_NOTE,
    };
  });
}

function buildFlashcards(chapters) {
  const cardSpecs = [
    // Unit 1 (4)
    { unit: 1, sec: 0, front: 'What does `double d = (double)(7 / 2);` store versus `double d = (double) 7 / 2;`?', back: '`(double)(7 / 2)` truncates `7 / 2` to `3` first and stores `3.0`; `(double) 7 / 2` casts `7` to `7.0` first and stores `3.5`.' },
    { unit: 1, sec: 1, front: 'Write the exact Java formula using `Math.random()` for a uniform integer in `[min, max]` inclusive.', back: '`(int)(Math.random() * (max - min + 1)) + min` (parentheses around the product are mandatory!).' },
    { unit: 1, sec: 2, front: 'What happens at run time when calling `s.length()` on `String s = null;` versus `String s = "";`?', back: '`null` throws `NullPointerException` because no object exists; `""` is a valid empty `String` and returns `0`.' },
    { unit: 1, sec: 3, front: 'How many characters does `s.substring(from, to)` return, and why must you avoid `==` for `String` content?', back: 'It returns `to - from` characters (indices `from` through `to - 1`); use `.equals()` because `==` compares reference addresses.' },
    // Unit 2 (4)
    { unit: 2, sec: 0, front: 'How does an `if / else if` chain differ from two independent `if` statements when the first block mutates a variable?', back: '`else if` is skipped once an earlier branch succeeds; an independent second `if` still tests the updated variable.' },
    { unit: 2, sec: 1, front: 'Apply De Morgan laws to `!(a < 10 && b >= 12)` and explain why `x != 0 && 10 / x > 2` never divides by zero.', back: 'Rewrite: `a >= 10 || b < 12` (flip `&&` to `||` and flip strictness). Short-circuit `&&` skips `10 / x` whenever `x == 0`.' },
    { unit: 2, sec: 2, front: 'What loop bound prevents `StringIndexOutOfBoundsException` when inspecting length-`k` slices `s.substring(i, i + k)`?', back: 'Use `i <= s.length() - k` (so the final slice ends at `s.length()` without stepping past the end).' },
    { unit: 2, sec: 3, front: 'How many times does the inner body run for `i =  to , j =  to ` versus independent `r =  to , c =  to `?', back: 'Triangular loop runs `5 + 4 + 3 + 2 + 1 = 15` times; rectangular loop runs `4 * 6 = 24` times.' },
    // Unit 3 (4)
    { unit: 3, sec: 0, front: 'What two syntax rules identify a valid Java constructor, and what happens to the default constructor when you write one?', back: 'Exact class name and NO return type (never `void`); writing any explicit constructor disables the automatic zero-arg default constructor.' },
    { unit: 3, sec: 1, front: 'Inside a method, how does `box.setVal(60)` differ from `box = new Box(999)` for the caller?', back: '`box.setVal(60)` mutates the shared object visible to the caller; `box = new Box(999)` only rebinds the local parameter.' },
    { unit: 3, sec: 2, front: 'Why does `public Box(int size) { size = size; }` leave `this.size` equal to `0`, and what can `static` methods access?', back: 'Parameter `size` shadows `this.size` (fix: `this.size = size;`). `static` methods access only `static` members unless given an object.' },
    { unit: 3, sec: 3, front: 'Why should sensitive credentials be declared `private` and excluded from `toString()`?', back: 'Encapsulation blocks direct modification, and omitting secrets from `toString()` prevents accidental leakage in logs and console output.' },
    // Unit 4 (4)
    { unit: 4, sec: 0, front: 'Compare size syntax across arrays, `String`, and `ArrayList`, and state why `for-each` cannot double primitive array values.', back: '`arr.length` (field), `str.length()` (method), `list.size()` (method). `for-each` modifies only a local element copy.' },
    { unit: 4, sec: 1, front: 'Why does forward `list.remove(i)` with `i++` miss consecutive matches, and what is the cleanest fix?', back: 'Deleting index `i` shifts index `i + 1` left into `i` just as `i++` skips it; iterate backward `i = size() -  to `.' },
    { unit: 4, sec: 2, front: 'In `int[][] g = new int[3][4];`, what are `g.length` and `g[0].length`, and how do you write column-major traversal safely?', back: '`g.length == 3` (rows), `g[0].length == 4` (cols). Put `c` in the outer loop, `r` in the inner loop, and ALWAYS index `g[r][c]`.' },
    { unit: 4, sec: 3, front: 'Contrast Selection Sort, Insertion Sort, and Merge Sort on already sorted data and state what prevents `StackOverflowError`.', back: 'Selection is always `O(n^2)`, Insertion hits `n - 1` (`O(n)`) best case, Merge is `O(n log n)`. A reachable base case prevents stack overflow.' },
  ];

  return cardSpecs.map((spec, idx) => {
    const unit = CSA_UNITS[spec.unit - 1];
    const chapter = chapters[spec.unit - 1];
    return {
      id: `ap-csa-fc-${String(idx + 1).padStart(2, '0')}`,
      domainId: unit.id,
      chapterId: chapter.id,
      sectionId: chapter.sections[spec.sec].id,
      front: spec.front,
      back: spec.back,
      references: unitReferences(spec.unit),
      reviewStatus: 'source-reviewed-editorial-pass',
      reviewNote: 'Original AP Computer Science A active-recall flashcard; independent subject-expert review remains pending.',
    };
  });
}

function buildMemoryAids(chapters) {
  const aids = [
    { unit: 1, title: 'CAST-FIRST & PARENS-RAND (Unit 1 Java Type Anchor)', cue: 'Cast Before Divide; Wrap Math.random Product; Strings Stay Immutable', explanation: 'Cast one operand before `/` (`(double) a / b`), wrap `(Math.random() * count)` before `(int)`, and always store `String` return values and compare with `.equals()`.' },
    { unit: 2, title: 'GUARD-LEFT & FLIP-EQUAL (Unit 2 Boolean & Loop Anchor)', cue: 'Guard on the Left of &&; Flip < to >= in De Morgan; Multiply Nested, Add Sequential', explanation: 'Put `null` and `!= 0` checks on the left of `&&`, flip strictness under `!`, bound length-`k` substring loops at `<= len - k`, and sum triangular inner loops row by row.' },
    { unit: 3, title: 'PRIVATE-THIS-NO-VOID (Unit 3 Class Creation Anchor)', cue: 'Private Fields; No void on Constructors; this.field Beats Shadowing; Static Has No this', explanation: 'Every AP CSA class hides fields as `private`, omits return types on constructors, uses `this.` when parameter names match fields, and keeps `static` methods free of bare instance fields.' },
    { unit: 4, title: 'BACKWARD-REMOVE & ROW-COL-INVARIANT (Unit 4 Collections Anchor)', cue: 'Remove Backward; Index grid[r][c] Always; Base Case Before Recurse', explanation: 'Iterate backward when calling `ArrayList.remove(i)`, never swap indices to `grid[c][r]` in column-major loops, check `arr.length` vs `list.size()`, and verify a reachable base case in every recursive call.' },
  ];

  return aids.map((aid) => {
    const unit = CSA_UNITS[aid.unit - 1];
    const chapter = chapters[aid.unit - 1];
    return {
      id: `ap-csa-aid-u${aid.unit}`,
      domainId: unit.id,
      chapterId: chapter.id,
      title: aid.title,
      cue: aid.cue,
      explanation: aid.explanation,
      references: unitReferences(aid.unit),
      reviewStatus: 'source-reviewed-editorial-pass',
      reviewNote: 'Original AP Computer Science A mnemonic aid; independent subject-expert review remains pending.',
    };
  });
}

function buildRoutingAndStudyPlans(chapters, items, flashcards, memoryAids, quickReference, diagrams, playbooks) {
  const topicDiagnosticRoutes = [];
  for (const unit of CSA_UNITS) {
    const chapter = chapters[unit.number - 1];
    unit.sectionGroups.forEach((group, secIdx) => {
      const section = chapter.sections[secIdx];
      const matchingItems = items.filter((it) => group.topics.includes(it.topicIds[0])).map((it) => it.id);
      const matchingCards = flashcards.filter((fc) => fc.sectionId === section.id).map((fc) => fc.id);
      topicDiagnosticRoutes.push({
        id: `ap-csa-route-u${unit.number}-s${secIdx + 1}`,
        domainId: unit.id,
        chapterId: chapter.id,
        sectionId: section.id,
        topicIds: group.topics.slice(),
        title: `Unit ${unit.number}.${secIdx + 1}: ${group.heading}`,
        recommendedItemIds: matchingItems.slice(0, 12),
        flashcardIds: matchingCards,
        quickReferenceId: quickReference[unit.number - 1].id,
        memoryAidId: memoryAids[unit.number - 1].id,
        diagramId: diagrams[unit.number - 1].id,
        remediationStep: `Read ${section.heading}, complete its inline Java trace check, and solve ${Math.min(12, matchingItems.length)} targeted items.`,
      });
    });
  }

  const studySessionPlans = [
    ...CSA_UNITS.map((unit) => {
      const unitItems = items.filter((it) => it.domainId === unit.id);
      return {
        id: `ap-csa-session-u${unit.number}`,
        title: `Unit ${unit.number} Focus: ${unit.shortLabel} Java Sprint`,
        mode: 'unit-focus',
        estimatedMinutes: 35,
        domainIds: [unit.id],
        chapterIds: [`ap-csa-ch-${String(unit.number).padStart(2, '0')}`],
        itemIds: unitItems.slice(0, 15).map((it) => it.id),
        flashcardIds: flashcards.filter((fc) => fc.domainId === unit.id).map((fc) => fc.id),
        playbookIds: playbooks.filter((pb) => pb.domainId === unit.id).map((pb) => pb.id),
        summary: `Focused Java tracing and code-design session for Unit ${unit.number} (${unit.shortLabel}).`,
      };
    }),
    {
      id: 'ap-csa-session-mixed-01',
      title: 'Java Foundations & Control Flow Drill (Units 1-2)',
      mode: 'mixed-review',
      estimatedMinutes: 40,
      domainIds: ['using-objects-and-methods', 'selection-and-iteration'],
      chapterIds: ['ap-csa-ch-01', 'ap-csa-ch-02'],
      itemIds: items.filter((it) => it.domainId === 'using-objects-and-methods' || it.domainId === 'selection-and-iteration').filter((_, i) => i % 4 === 0).slice(0, 20).map((it) => it.id),
      flashcardIds: flashcards.slice(0, 8).map((fc) => fc.id),
      playbookIds: playbooks.slice(0, 3).map((pb) => pb.id),
      summary: 'Interleaves casting, String slicing, De Morgan laws, loop tracing, and nested statement counts.',
    },
    {
      id: 'ap-csa-session-mixed-02',
      title: 'Class Design & Data Collections Mastery (Units 3-4)',
      mode: 'mixed-review',
      estimatedMinutes: 45,
      domainIds: ['class-creation', 'data-collections'],
      chapterIds: ['ap-csa-ch-03', 'ap-csa-ch-04'],
      itemIds: items.filter((it) => it.domainId === 'class-creation' || it.domainId === 'data-collections').filter((_, i) => i % 4 === 0).slice(0, 20).map((it) => it.id),
      flashcardIds: flashcards.slice(8, 16).map((fc) => fc.id),
      playbookIds: playbooks.slice(3, 6).map((pb) => pb.id),
      summary: 'Combines encapsulation, static/scope, 1D/2D arrays, ArrayList shifting, text files, sorting, and recursion.',
    },
    {
      id: 'ap-csa-session-mixed-03',
      title: 'AP CSA Code-Tracing & Algorithm Gauntlet (All 4 Units)',
      mode: 'quantitative-drill',
      estimatedMinutes: 45,
      domainIds: CSA_UNITS.map((u) => u.id),
      chapterIds: chapters.map((ch) => ch.id),
      itemIds: items.filter((it) => it.practiceId === 'CTP3').slice(0, 20).map((it) => it.id),
      flashcardIds: flashcards.filter((_, i) => i % 2 === 0).map((fc) => fc.id),
      playbookIds: playbooks.map((pb) => pb.id),
      summary: 'High-rigor Java tracing sprint spanning expressions, loops, references, ArrayList removal, 2D grids, sorts, and recursion.',
    },
    {
      id: 'ap-csa-session-mixed-04',
      title: 'Full 4-Unit AP CSA Synthesis Sampler',
      mode: 'comprehensive-sampler',
      estimatedMinutes: 50,
      domainIds: CSA_UNITS.map((u) => u.id),
      chapterIds: chapters.map((ch) => ch.id),
      itemIds: items.filter((_, i) => i % 8 === 0).slice(0, 25).map((it) => it.id),
      flashcardIds: flashcards.map((fc) => fc.id),
      playbookIds: playbooks.map((pb) => pb.id),
      summary: 'Weighted 25-item cross-unit sampler mirroring the Fall 2025/2026 4-unit AP CSA blueprint.',
    },
  ];

  const spacedReviewPlans = CSA_UNITS.map((unit) => ({
    id: `ap-csa-spaced-u${unit.number}`,
    domainId: unit.id,
    chapterId: `ap-csa-ch-${String(unit.number).padStart(2, '0')}`,
    title: `Spaced Java Recall Schedule: Unit ${unit.number} (${unit.shortLabel})`,
    intervalsDays: [1, 3, 7, 14, 28],
    flashcardIds: flashcards.filter((fc) => fc.domainId === unit.id).map((fc) => fc.id),
    checkpointItemIds: items.filter((it) => it.domainId === unit.id).slice(0, 6).map((it) => it.id),
  }));

  const unitReviewRoutes = CSA_UNITS.map((unit) => {
    const unitItems = items.filter((it) => it.domainId === unit.id);
    return {
      id: `ap-csa-unit-review-u${unit.number}`,
      domainId: unit.id,
      chapterId: `ap-csa-ch-${String(unit.number).padStart(2, '0')}`,
      title: `Unit ${unit.number} Review Route: ${unit.shortLabel}`,
      quickReferenceId: quickReference[unit.number - 1].id,
      memoryAidId: memoryAids[unit.number - 1].id,
      diagramId: diagrams[unit.number - 1].id,
      itemCount: unitItems.length,
      starterItemIds: unitItems.slice(0, 8).map((it) => it.id),
    };
  });

  const reviewLadders = [
    {
      id: 'ap-csa-ladder-foundations',
      title: 'Step 1: Foundational Java Syntax & Core APIs Ladder',
      level: 'foundational',
      itemIds: items.filter((it) => it.difficulty === 'foundational').slice(0, 25).map((it) => it.id),
      goal: 'Secure 85%+ accuracy on primitive expressions, String methods, Boolean logic, class anatomy, and array indexing.',
    },
    {
      id: 'ap-csa-ladder-application',
      title: 'Step 2: Applied Java Tracing & Collection Algorithms Ladder',
      level: 'moderate',
      itemIds: items.filter((it) => it.difficulty === 'moderate').slice(0, 25).map((it) => it.id),
      goal: 'Master loop tracing, De Morgan rewrites, reference passing, ArrayList removal, 2D grids, and search/sort passes.',
    },
    {
      id: 'ap-csa-ladder-mastery',
      title: 'Step 3: Challenging Edge Cases, Recursion & Synthesis Ladder',
      level: 'challenging',
      itemIds: items.filter((it) => it.difficulty === 'challenging').slice(0, 25).map((it) => it.id),
      goal: 'Conquer overflow, short-circuit traps, shadowing, recursive call stacks, merge sort, and multi-step algorithm edge cases.',
    },
  ];

  const practiceForms = [
    {
      id: 'ap-csa-form-a',
      title: 'Pilot Practice Form A (40-Item Balanced 4-Unit Set)',
      unscoredNotice: 'Unofficial internal pilot form; does not predict or report an official AP score.',
      itemIds: items.filter((_, i) => i % 5 === 0).map((it) => it.id),
    },
    {
      id: 'ap-csa-form-b',
      title: 'Pilot Practice Form B (40-Item Balanced 4-Unit Set)',
      unscoredNotice: 'Unofficial internal pilot form; does not predict or report an official AP score.',
      itemIds: items.filter((_, i) => i % 5 === 1).map((it) => it.id),
    },
    {
      id: 'ap-csa-form-c',
      title: 'Pilot Practice Form C (40-Item Balanced 4-Unit Set)',
      unscoredNotice: 'Unofficial internal pilot form; does not predict or report an official AP score.',
      itemIds: items.filter((_, i) => i % 5 === 2).map((it) => it.id),
    },
  ];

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
  buildCsaWorkshops,
  buildFlashcards,
  buildMemoryAids,
  buildRoutingAndStudyPlans,
};
