#!/usr/bin/env node
'use strict';

// Native AP Computer Science A (Fall 2025/2026 4-Unit Java CED) Chapters:
// 4 chapters x 4 rich contentBlocks sections = 16 sections,
// 16 zero-leakage inline knowledge checks, and 4 accessible 4-node diagrams + 4 placements.

const { CSA_UNITS, unitReferences } = require('./ap_computer_science_a_blueprint.cjs');

const CSA_CHAPTER_SPECS = [
  // ===================== UNIT 1: USING OBJECTS AND METHODS =====================
  {
    unit: 1,
    summary: 'Master Java primitive types, integer division, casting, overflow, static Math calls, object instantiation, reference variables, and immutable String manipulation.',
    objective: 'Trace and construct Java expressions, method calls, object instantiations, and String transformations with exact type awareness.',
    sections: [
      {
        heading: 'Primitives, Expressions, Integer Division, Casting, and Compound Assignment',
        keyTerms: ['int', 'double', 'boolean', 'Integer Division', 'Type Casting', 'Integer Overflow', 'Compound Assignment'],
        content: 'Java is statically typed: every variable declares its type (`int`, `double`, `boolean`, or a class reference) before use. When BOTH operands of `/` are `int`, Java performs truncating integer division (`17 / 5 == 3`, `-7 / 2 == -3`) and drops the fractional remainder rather than rounding. Mixing an `int` and a `double` widens the result to `double` (`(double) 7 / 2 == 3.5`), whereas casting AFTER integer division (`(double)(7 / 2)`) evaluates to `3.0` because `7 / 2` already truncated to `3`. Positive real values round to the nearest integer via `(int)(x + 0.5)`, while negative values require `(int)(x - 0.5)`. Standard 32-bit `int` values range from `Integer.MIN_VALUE` (`-2,147,483,648`) to `Integer.MAX_VALUE` (`2,147,483,647`); adding 1 to `Integer.MAX_VALUE` wraps around to `Integer.MIN_VALUE` (integer overflow). Compound operators (`+=`, `-=`, `*=`, `/=`, `%=`, `++`, `--`) update a variable concisely in place.',
        examples: [
          'Evaluate `3 + 4 * 5 - 11 / 2`: multiplication and integer division execute first (`4 * 5 = 20`, `11 / 2 = 5`), producing `3 + 20 - 5 = 18`.',
          'Rounding `-4.6` to the nearest integer uses `(int)(-4.6 - 0.5) = (int)(-5.1) = -5`, whereas `(int)(-4.6 + 0.5)` wrongly yields `-4`.',
        ],
        nonExamples: [
          'Assuming `7 / 2` equals `3.5` simply because the result is assigned to a `double` variable (`double d = 7 / 2;` stores `3.0`).',
          'Expecting `Integer.MAX_VALUE + 1` to throw a run-time exception in Java; it silently overflows to `Integer.MIN_VALUE`.',
        ],
        misconception: 'Students frequently place `(double)` outside parentheses as `(double)(a / b)` expecting decimal division; because parentheses evaluate first, integer truncation has already destroyed the fractional digits before the cast runs.',
        dataRows: [
          ['`double r = (double) 7 / 2;`', 'Casts 7 to 7.0 first, giving 3.5', 'Does not truncate before dividing'],
          ['`double r = (double) (7 / 2);`', 'Truncates 7/2 to 3, then casts to 3.0', 'Does not preserve the .5 fraction'],
          ['`int n = Integer.MAX_VALUE + 1;`', 'Wraps silently to Integer.MIN_VALUE', 'Does not throw an arithmetic crash'],
        ],
        retrieval: [
          'Trace `int x = 10; x += 4; x *= 2; x %= 9;` step by step without a calculator.',
          'Explain why `(int)(-4.6 + 0.5)` gives the wrong rounded integer and write the exact fix.',
        ],
        transfer: 'Whenever you see `/` in Java, check the types of BOTH immediate operands before doing any arithmetic.',
        check: {
          prompt: 'Which expression stores `3.5` in `double q` when `int a = 7;` and `int b = 2;`?',
          choices: [
            'double q = (double) a / b; (cast operand first)',
            'double q = (double) (a / b); (cast after dividing)',
            'double q = a / b; (plain integer division only)',
            'double q = (int) a / b; (explicit int operand cast)',
          ],
          answerIndex: 0,
          rationale: 'Because unary casting has higher precedence than division, `(double) a / b` converts `7` to `7.0` before dividing by `2`, yielding `3.5` instead of truncating `7 / 2` to `3`.',
        },
      },
      {
        heading: 'APIs, Javadoc Comments, Method Signatures, Static Calls, and Math Class',
        keyTerms: ['API', 'Javadoc', 'Method Signature', 'Overloading', 'Static Method', 'Math.random', 'Math.pow'],
        content: 'An Application Programming Interface (API) documents class constructors, method signatures (method name plus ordered parameter types), preconditions, and return types so developers can call library code reliably without reading its internal source. Comments (`//`, `/* ... */`, `/** Javadoc */`) clarify preconditions and postconditions without affecting execution speed. Class (`static`) methods—such as `Math.abs`, `Math.pow`, `Math.sqrt`, and `Math.random`—are invoked via the class name (`ClassName.method(...)`) with no object instance required. Two methods in the same class are overloaded when they share the same name yet have distinct parameter lists (count or types). Because `Math.random()` returns a `double` in `[0.0, 1.0)` (0.0 inclusive, 1.0 exclusive), generating a uniform integer in `[min, max]` inclusive uses `(int)(Math.random() * (max - min + 1)) + min`—for example, `(int)(Math.random() * 8) + 5` covers `5` through `12`.',
        examples: [
          'Call `Math.sqrt(Math.pow(3, 2) + Math.pow(4, 2))` -> `Math.sqrt(9.0 + 16.0)` -> `5.0` (both `Math.pow` and `Math.sqrt` return `double`).',
          'To generate an integer from `1` to `6` inclusive, compute `(int)(Math.random() * 6) + 1`, scaling `[0.0, 6.0)` to `{ to }` before shifting by `+1`.',
        ],
        nonExamples: [
          'Writing `(int) Math.random() * 6 + 1`: casting binds tighter than `*`, truncating `Math.random()` to `0` first so the expression ALWAYS returns `1`.',
          'Attempting `new Math()` to call `Math.abs(-9)`: all `Math` methods are `static` and the `Math` class cannot be instantiated.',
        ],
        misconception: 'Forgetting parentheses around `(Math.random() * range)` before `(int)` is the single most common AP CSA random-integer trap, collapsing every output to the constant offset.',
        dataRows: [
          ['`(int)(Math.random() * 8) + 5`', 'Uniform integers 5 through 12 inclusive', 'Never produces 13 because 1.0 is excluded'],
          ['`(int) Math.random() * 8 + 5`', 'Always evaluates to 5 (0 * 8 + 5)', 'Does not generate random spread'],
          ['`Math.pow(3, 2)`', 'Returns double 9.0 (not int 9)', 'Cannot assign directly to int without cast'],
        ],
        retrieval: [
          'Write the exact Java expression using `Math.random()` to produce integers from `10` through `25` inclusive.',
          'What distinguishes valid method overloading from an illegal duplicate signature?',
        ],
        transfer: 'Verify `(int)(Math.random() * count) + start` by plugging in `0.0` (gives `start`) and `0.9999` (gives `start + count - 1`).',
        check: {
          prompt: 'Which set of integers can `(int)(Math.random() * 8) + 5` produce during execution?',
          choices: [
            'All whole numbers from 5 through 12 inclusive',
            'All whole numbers from 5 through 13 inclusive',
            'All whole numbers from 0 through 7 inclusive',
            'Only the constant value 5 every single time',
          ],
          answerIndex: 0,
          rationale: '`Math.random() * 8` spans `[0.0, 8.0)`, casting to `int` truncates to `{0, 1, 2, 3, 4, 5, 6, 7}`, and adding `5` shifts the range to `5` through `12` inclusive.',
        },
      },
      {
        heading: 'Objects, Reference Variables, Constructors, null, and Instance Methods',
        keyTerms: ['Class', 'Object', 'Constructor', 'new', 'Reference Variable', 'null', 'NullPointerException'],
        content: 'A class is a blueprint defining attributes (instance variables) and behaviors (methods); an object is a concrete runtime instance created in heap memory via `new ClassName(args)`. Unlike primitive variables that hold raw numeric or Boolean values directly, an object variable holds a REFERENCE (memory address) pointing to the object. Assigning `Box b2 = b1;` copies the reference rather than cloning the object, creating two aliases pointing to the exact same instance. When a reference variable holds `null`, it points to no object; calling any instance method on a `null` reference (such as `word.length()`) throws a `NullPointerException` at run time. Calling a `void` instance method performs an action or mutates state without returning a value, whereas a non-void method returns a value that callers can store, print, or pass into another call.',
        examples: [
          '`Student s1 = new Student("Maya", 11);` allocates a new `Student` object and stores its reference in `s1`.',
          'If `String title = null;`, invoking `title.substring(0, 1)` compiles cleanly yet throws `NullPointerException` at run time.',
        ],
        nonExamples: [
          'Assuming `void` methods can appear inside `System.out.println(obj.reset())`; printing a `void` call fails to compile.',
          'Assuming `Student s2 = s1;` creates two independent copies in memory; mutating `s2` mutates `s1` too.',
        ],
        misconception: 'Many beginners confuse declaring a reference variable (`Dog d;`) with instantiating an object (`d = new Dog("Rex");`); until `new` executes, no object exists.',
        dataRows: [
          ['`String s = null; s.length();`', 'Throws NullPointerException at run time', 'Does not return 0 or empty string'],
          ['`String s = ""; s.length();`', 'Returns 0 on a valid empty String object', 'Does not throw NullPointerException'],
          ['`Counter c2 = c1; c2.inc();`', 'Updates shared object seen by both c1 and c2', 'Does not clone c1 into separate memory'],
        ],
        retrieval: [
          'Contrast `String s = null;` with `String s = "";` when calling `s.length()`.',
          'Explain what happens in memory when `a = b;` executes for two object references versus two `int` variables.',
        ],
        transfer: 'Draw box-and-arrow diagrams for every object assignment: primitives go inside the box, objects live outside at the tip of the arrow.',
        check: {
          prompt: 'What happens at run time when a program executes `String tag = null; int n = tag.length();`?',
          choices: [
            'It throws a NullPointerException because no instance exists.',
            'It assigns 0 to n because empty text has zero characters.',
            'It assigns -1 to n to signal a missing reference safely.',
            'It fails to compile because null cannot initialize references.',
          ],
          answerIndex: 0,
          rationale: 'Initializing a reference variable to `null` is valid syntax, so compilation succeeds; however, invoking an instance method on `null` throws a `NullPointerException` at run time.',
        },
      },
      {
        heading: 'Immutable String Methods: length, substring, indexOf, equals, and compareTo',
        keyTerms: ['Immutable', 'length()', 'substring(from, to)', 'indexOf', 'equals', 'compareTo', 'Escape Sequence'],
        content: 'Java `String` objects are IMMUTABLE: calling `s.substring(1)` or `s.toUpperCase()` never modifies `s` in place—it returns a brand-new `String` that must be reassigned (`s = s.substring(1)`) to persist. Characters are 0-indexed from `0` to `s.length() - 1`. Two-argument `s.substring(from, to)` starts at index `from` (inclusive) and stops at `to - 1` (so its length is `to - from`), while one-argument `s.substring(from)` runs from `from` through the end; passing `from == s.length()` returns `""`, whereas out-of-range indices throw `StringIndexOutOfBoundsException`. `s.indexOf(sub)` returns the first starting index of `sub` or `-1` if absent. Always compare `String` contents with `.equals(...)` rather than `==` (which checks reference identity). `a.compareTo(b)` returns negative if `a` comes alphabetically before `b`, `0` if equal, and positive if after. Note `+` evaluates left to right: `3 + 4 + "AP" + 3 + 4` produces `"7AP34"`.',
        examples: [
          '`"COMPUTER".substring(2, 6)` returns `"MPUT"` (indices 2, 3, 4, 5) and `"COMPUTER".substring(5)` returns `"TER"`.',
          '`"banana".indexOf("na")` returns `2` (the FIRST match), whereas `"banana".indexOf("z")` returns `-1`.',
        ],
        nonExamples: [
          'Expecting `"COMPUTER".substring(2, 6)` to include index 6 (`"MPUTE"`); the second argument is strictly EXCLUSIVE.',
          'Using `s1 == s2` to compare user-entered strings; two distinct `new String("hi")` objects have equal text yet `==` returns `false`.',
        ],
        misconception: 'Forgetting that `String` methods return a new value instead of mutating the receiver—writing `word.substring(1);` without `word = ...`—leaves `word` completely unchanged.',
        dataRows: [
          ['`"COMPUTER".substring(2, 6)`', 'Returns `"MPUT"` (4 chars: indices  to )', 'Does not include index 6 (`E`)'],
          ['`3 + 4 + "AP" + 3 + 4`', 'Evaluates left-to-right to `"7AP34"`', 'Does not produce `"7AP7"` or `"34AP34"`'],
          ['`s1.equals(s2)` vs `s1 == s2`', '`.equals` tests characters; `==` tests addresses', 'Does not guarantee `==` matches text'],
        ],
        retrieval: [
          'What does `"APCSA".substring(5)` return, and why does `"APCSA".substring(6)` crash?',
          'Explain why `1 + 2 + "3" + 4 + 5` yields `"3345"` instead of `"339"`.',
        ],
        transfer: 'Count `substring(a, b)` length instantly as `b - a`; index `b` is never included.',
        check: {
          prompt: 'What text value is produced by evaluating `"COMPUTER".substring(2, 6)`?',
          choices: [
            '"MPUT"',
            '"MPUTE"',
            '"OMPU"',
            '"PUTE"',
          ],
          answerIndex: 0,
          rationale: 'With 0-based indexing (`0:C, 1:O, 2:M, 3:P, 4:U, 5:T, 6:E, 7:R`), `substring(2, 6)` takes indices 2, 3, 4, and 5 (stopping before 6), yielding `"MPUT"`.',
        },
      },
    ],
  },

  // ===================== UNIT 2: SELECTION AND ITERATION =====================
  {
    unit: 2,
    summary: 'Design and trace Java Boolean logic, short-circuit evaluation, De Morgan laws, while/for loops, String algorithms, nested iteration, and informal runtime counts.',
    objective: 'Implement and trace branching, iterative, string-processing, and nested-loop Java algorithms while counting exact statement executions.',
    sections: [
      {
        heading: 'Relational Operators, if/else-if/else Branching, and Nested Conditionals',
        keyTerms: ['Relational Operator', 'if / else if / else', 'Nested Conditional', 'Dangling else', 'Mutually Exclusive'],
        content: 'Selection statements steer Java execution based on `boolean` expressions built from relational operators (`==`, `!=`, `<`, `<=`, `>`, `>=`). An `if / else if / else` chain evaluates conditions top to bottom and executes AT MOST ONE branch—the very first condition that evaluates to `true`—making threshold ordering critical (testing `>= 90` before `>= 80` before `>= 70`). Separate sequential `if` statements evaluate independently, so mutating a variable in the first `if` can cause a later `if` to trigger as well. In nested `if` statements without curly braces, Java binds an `else` clause to the nearest preceding unmatched `if` (the dangling-`else` rule); always use `{ ... }` braces to make nesting unambiguous.',
        examples: [
          'Two independent `if` blocks—`if (x > 10) x -= 5;` then `if (x <= 10) x += 2;`—turn `x = 12` into `7` and then into `9`.',
          'Checking `score >= 90` before `score >= 75` ensures `94` maps to `"A"` rather than being trapped by a lower cutoff.',
        ],
        nonExamples: [
          'Using single `=` inside `if (x = 5)` in Java; unlike C/C++, Java rejects non-boolean `int` assignments inside `if` at compile time.',
          'Assuming indentation alone controls which `if` an `else` matches when braces are omitted.',
        ],
        misconception: 'Students often overlook the difference between `if / else if` (mutually exclusive) and back-to-back `if / if` statements, missing second-branch updates when a variable changes inside the first block.',
        dataRows: [
          ['`if (c1) ... else if (c2) ...`', 'At most one branch executes per run', 'Does not test c2 when c1 is true'],
          ['`if (c1) ...` then `if (c2) ...`', 'Both branches can execute sequentially', 'Does not skip c2 after c1 mutates state'],
          ['Dangling `else` without braces', 'Attaches to nearest unmatched inner `if`', 'Does not follow visual indentation'],
        ],
        retrieval: [
          'Trace `int x = 12; if (x > 10) x -= 5; if (x <= 10) x += 2;` and contrast it with using `else if`.',
          'Why do curly braces prevent dangling-`else` defects in nested conditionals?',
        ],
        transfer: 'Verify every multi-tier `if / else if` chain with exact boundary values (`69, 70, 79, 80, 89, 90`) in descending order.',
        check: {
          prompt: 'When `int k = 12;` runs through `if (k > 10) { k -= 5; } if (k <= 10) { k += 2; }`, what value does `k` hold afterward?',
          choices: [
            '9',
            '7',
            '14',
            '12',
          ],
          answerIndex: 0,
          rationale: 'Because the second check is a standalone `if` (not `else if`), `12 > 10` reduces `k` to `7`, and then `7 <= 10` is also true, adding `2` to yield `9`.',
        },
      },
      {
        heading: 'Compound Booleans, Short-Circuit Evaluation, and De Morgan Laws',
        keyTerms: ['&& (AND)', '|| (OR)', '! (NOT)', 'Short-Circuit Evaluation', 'De Morgan Laws', 'Truth Table'],
        content: 'Java combines Boolean expressions using `!` (highest precedence), `&&`, and `||` (lowest precedence). Both `&&` and `||` use SHORT-CIRCUIT EVALUATION: in `A && B`, if `A` is `false`, Java skips evaluating `B` completely; in `A || B`, if `A` is `true`, Java skips `B`. Programmers exploit short-circuiting defensively to prevent crashes—writing `if (x != 0 && 10 / x > 2)` or `if (s != null && s.length() > 0)` so the guard runs first. De Morgan laws govern negations: `!(A && B)` equals `!A || !B`, and `!(A || B)` equals `!A && !B`. When distributing `!` into relational comparisons, flip the inequality strictly: `!(a < 10)` becomes `a >= 10` (note `<` flips to `>=`, NOT `>`), and `!(b >= 12)` becomes `b < 12`.',
        examples: [
          'When `x = 0`, `(x != 0) && (10 / x > 2)` evaluates safely to `false` without throwing `ArithmeticException` because `x != 0` short-circuits.',
          'Applying De Morgan to `!((a < 10) && (b >= 12))` yields `(a >= 10) || (b < 12)`.',
        ],
        nonExamples: [
          'Writing `(10 / x > 2) && (x != 0)`: putting the division on the LEFT crashes before the zero guard is ever checked.',
          'Simplifying `!(a < 10)` into `a > 10`: dropping the `=` sign mishandles the exact boundary case `a == 10`.',
        ],
        misconception: 'Dropping the equality sign when negating `<` or `>` (turning `!(x < 5)` into `x > 5` instead of `x >= 5`) causes subtle boundary failures.',
        dataRows: [
          ['`!(a < 10 && b >= 12)`', 'Equivalent to `a >= 10 || b < 12`', 'Does not equal `a > 10 || b <= 12`'],
          ['`s != null && s.length() > 0`', 'Safely returns false when s is null', 'Does not throw NullPointerException'],
          ['`s.length() > 0 && s != null`', 'Throws NullPointerException when s is null', 'Does not short-circuit safely'],
        ],
        retrieval: [
          'Apply De Morgan laws to rewrite `!(x <= 4 || y == 9)` without using `!`.',
          'Why must a `null` check appear on the LEFT side of `&&`?',
        ],
        transfer: 'Check any candidate De Morgan rewrite on boundary inputs (such as `a == 10`) using a quick 4-row truth table.',
        check: {
          prompt: 'Which expression matches `!((a < 10) && (b >= 12))` across all integer inputs `a` and `b`?',
          choices: [
            '(a >= 10) || (b < 12) (inclusive a, strict b, OR)',
            '(a > 10) || (b <= 12) (strict a, inclusive b, OR)',
            '(a >= 10) && (b < 12) (inclusive a, strict b, AND)',
            '(a < 10) || (b >= 12) (original signs joined by OR)',
          ],
          answerIndex: 0,
          rationale: 'Distributing `!` across `&&` flips `&&` to `||`, negates `a < 10` to `a >= 10`, and negates `b >= 12` to `b < 12`, producing `(a >= 10) || (b < 12)`.',
        },
      },
      {
        heading: 'while and for Loops, Accumulator/Digit Algorithms, and String Traversal',
        keyTerms: ['while Loop', 'for Loop', 'Loop Variable', 'Digit Extraction', 'Sentinel', 'Off-by-One', 'String Traversal'],
        content: 'A `while (cond)` loop tests `cond` BEFORE each iteration and repeats as long as `cond` stays `true` (ideal for indefinite repetition like extracting digits via `n % 10` and `n /= 10`, or Euclidean GCD). A `for (init; cond; update)` loop packages initialization, continuation test, and step update in one header—ideal for counted traversal over index ranges. Standard AP CSA Unit 2 algorithms include digit-sum extraction (`4729 -> 4+7+2+9 = 22`), finding min/max initialized to the first value (crucial when all inputs are negative), checking divisibility/factors, reversing a `String`, counting occurrences of a multi-character substring (`i <= s.length() - sub.length()`), and filtering characters out of a `String`. Always verify loop bounds (`<` vs `<=`) to prevent off-by-one `StringIndexOutOfBoundsException` errors.',
        examples: [
          'Digit extraction on `n = 4729`: `while (n > 0) { sum += n % 10; n /= 10; }` sums `9 + 2 + 7 + 4 = 22`.',
          'Counting 2-letter `"ab"` matches in `"abxabab"` loops `for (int i = 0; i <= s.length() - 2; i++)` so `s.substring(i, i + 2)` never steps past the end, finding `3` matches.',
        ],
        nonExamples: [
          'Looping `i < s.length()` while calling `s.substring(i, i + 2)`: on the last character `i + 2` exceeds `s.length()` and throws `StringIndexOutOfBoundsException`.',
          'Forgetting to update the loop control variable inside a `while` loop, creating an infinite loop.',
        ],
        misconception: 'Using `i < s.length()` instead of `i <= s.length() - k` when slicing length-`k` substrings causes an immediate out-of-bounds crash on the final iterations.',
        dataRows: [
          ['`for (int i = 2; i <= 20; i += 3)`', 'Visits 2,5,8,11,14,17,20 (7 runs, sum 77)', 'Does not stop at 17 because of <= 20'],
          ['`s.substring(i, i + 2)` loop bound', 'Requires `i <= s.length() - 2` safely', 'Crashes if bound is `i < s.length()`'],
          ['`while (n > 0) { sum += n % 10; n /= 10; }`', 'Processes every base-10 digit cleanly', 'Terminates when `n / 10` hits 0'],
        ],
        retrieval: [
          'Trace `int x = 1; while (x < 50) { x *= 2; }` and state both the final value of `x` and iteration count.',
          'Why does reversing `"JAVA"` with `for (int i = w.length() - 1; i >= 0; i--)` avoid out-of-bounds errors?',
        ],
        transfer: 'Make a 3-column trace table (`iteration`, `loop var`, `accumulator`) on paper for every unfamiliar loop header.',
        check: {
          prompt: 'What final value is printed after `int n = 4729; int s = 0; while (n > 0) { s += n % 10; n /= 10; }` completes?',
          choices: [
            '22',
            '13',
            '4729',
            '4',
          ],
          answerIndex: 0,
          rationale: 'Each pass extracts the rightmost digit via `n % 10` and strips it via integer division `n /= 10`, summing `9 + 2 + 7 + 4 = 22` before `n` reaches `0`.',
        },
      },
      {
        heading: 'Nested Loops, Triangular Bounds, and Informal Statement-Count Analysis',
        keyTerms: ['Nested Loop', 'Outer Loop', 'Inner Loop', 'Triangular Pattern', 'Statement Execution Count', 'Trace Table'],
        content: 'When one loop sits inside another, the ENTIRE inner loop executes from start to finish for EVERY single iteration of the outer loop. If outer bounds (`M` runs) and inner bounds (`N` runs) are independent, an innermost statement executes `M * N` times (rectangular count: `4 * 6 = 24`). When the inner loop start or end depends on the outer index `i`, count each outer pass individually and sum them: `for (int i = 0; i < 5; i++) for (int j = i; j < 5; j++)` runs `5 + 4 + 3 + 2 + 1 = 15` times, while `for (int i = 1; i <= 4; i++) for (int j = 1; j <= i; j++)` runs `1 + 2 + 3 + 4 = 10` times. Informal run-time analysis compares algorithm efficiency by counting key statement executions as input size `n` grows.',
        examples: [
          'Rectangular nested loop `r =  to ` (4 values) and `c =  to ` (6 values) executes the inner body `4 * 6 = 24` times.',
          'Triangular pair-comparison loop `i =  to , j =  to ` executes `5 + 4 + 3 + 2 + 1 = 15` times.',
        ],
        nonExamples: [
          'Adding `4 + 6 = 10` instead of multiplying `4 * 6 = 24` for nested independent loops.',
          'Assuming `j = i` means the inner loop always runs `i` times; when `j` goes from `i` up to `4`, the count shrinks (`5, 4, 3, 2, 1`).',
        ],
        misconception: 'Students frequently confuse sequential loops (execution counts ADD) with nested loops (execution counts MULTIPLY or sum across outer values).',
        dataRows: [
          ['Outer 4 runs, independent inner 6 runs', 'Inner body executes 4 * 6 = 24 times', 'Does not execute 4 + 6 = 10 times'],
          ['`i =  to `, `j =  to `', 'Inner body executes 5+4+3+2+1 = 15 times', 'Does not execute 5 * 5 = 25 times'],
          ['`i =  to `, `j =  to `', 'Inner body executes 1+2+3+4 = 10 times', 'Starts at 1 inner run, not 4'],
        ],
        retrieval: [
          'Compute the exact number of inner executions for `for (int i = 0; i < 6; i++) for (int j = i + 1; j < 6; j++)`.',
          'How does changing an inner loop from `j < n` to `j < i` change total statement executions roughly?',
        ],
        transfer: 'Whenever an inner bound mentions the outer variable `i`, write the tiny sum row by row (`i=0: __, i=1: __, ...`) rather than guessing.',
        check: {
          prompt: 'How many times does `count++` execute in `for (int i = 0; i < 5; i++) { for (int j = i; j < 5; j++) { count++; } }`?',
          choices: [
            '15 times',
            '25 times',
            '10 times',
            '20 times',
          ],
          answerIndex: 0,
          rationale: 'Summing inner iterations per outer index `i = 0, 1, 2, 3, 4` gives `5 + 4 + 3 + 2 + 1 = 15` executions of `count++`.',
        },
      },
    ],
  },

  // ===================== UNIT 3: CLASS CREATION =====================
  {
    unit: 3,
    summary: 'Design encapsulated Java classes with private instance fields, overloaded constructors, accessor/mutator methods, reference passing, static members, and clean scope.',
    objective: 'Author well-encapsulated Java classes and trace primitive versus reference parameter passing, static state, and variable scope accurately.',
    sections: [
      {
        heading: 'Class Anatomy, Encapsulation, Instance Fields, and Overloaded Constructors',
        keyTerms: ['Encapsulation', 'private', 'public', 'Instance Variable', 'Constructor', 'Default Constructor', 'Invariant'],
        content: 'Encapsulation hides an object internal representation by declaring instance variables `private` and exposing controlled `public` constructors and methods. Hiding fields prevents external callers from corrupting class invariants (such as setting a bank balance negative directly) and lets class authors change internal representation later without breaking client code. Constructors share the EXACT name of the class, declare NO return type (not even `void`), and initialize every instance variable (`int` defaults to `0`, `double` to `0.0`, `boolean` to `false`, object references to `null` if omitted). A class may provide multiple overloaded constructors with distinct parameter lists; if a class writes ANY explicit constructor, Java stops generating the automatic zero-argument default constructor.',
        examples: [
          'A `BankAccount` class keeps `private double balance;` and enforces `if (amt > 0) balance += amt;` inside `public void deposit(double amt)`.',
          'Defining `public Book(String t)` removes the automatic `new Book()` default constructor unless you also explicitly define `public Book()`.',
        ],
        nonExamples: [
          'Writing `public void Student(String n)` as a constructor: adding `void` turns it into an ordinary method rather than a constructor.',
          'Declaring instance variables `public` so outside code modifies internal state without validation.',
        ],
        misconception: 'Adding `void` to a constructor header is a classic Java mistake; constructors NEVER specify a return type.',
        dataRows: [
          ['`private int count;` + `public int getCount()`', 'Enforces encapsulation and invariants', 'Blocks external direct field corruption'],
          ['Class defines `public Item(int id)` only', 'No automatic `new Item()` exists', 'Does not keep implicit no-arg constructor'],
          ['`public void Item(int id)`', 'Compiles as a normal void method', 'Does not act as a class constructor'],
        ],
        retrieval: [
          'Why does writing one parameterized constructor cause `new MyClass()` to fail compiling?',
          'List the default values Java assigns to uninitialized `int`, `double`, `boolean`, and `String` instance variables.',
        ],
        transfer: 'In Java Class Design FRQs (FRQ 2), always start by declaring ALL instance variables `private` and checking every constructor omits a return type.',
        check: {
          prompt: 'Which visibility modifier should instance variables use in an AP CSA class to enforce proper encapsulation?',
          choices: [
            'private, restricting direct field edits to internal methods only',
            'public, letting external callers overwrite fields without validation',
            'static, causing every instance to share one single value globally',
            'void, preventing fields from returning data to outside callers',
          ],
          answerIndex: 0,
          rationale: 'Declaring instance variables `private` restricts direct field access to the defining class itself, enforcing invariants through controlled `public` accessors and mutators.',
        },
      },
      {
        heading: 'Writing Accessors/Mutators and Passing or Returning Object References',
        keyTerms: ['Accessor (Getter)', 'Mutator (Setter)', 'Pass-by-Value', 'Object Reference', 'Aliasing', 'toString', 'equals'],
        content: 'Accessor methods return internal state without changing it (`public int getScore()`), while mutator methods update object state (`public void addPoints(int p)`). Java passes ALL arguments BY VALUE: for a primitive (`int`, `double`, `boolean`), the method receives a copy of the value, so modifying the parameter NEVER affects the caller variable. For an object reference, Java passes a copy of the REFERENCE (address) pointing to the same heap object: calling a mutator method through that parameter (`box.setVal(60)`) DOES mutate the caller object, whereas reassigning the parameter variable itself (`box = new Box(999)`) merely points the local parameter at a new object and leaves the caller reference untouched. Returning an object reference or overriding `toString()` provides formatted text automatically whenever an object is printed or concatenated with a `String`.',
        examples: [
          'Passing `int n = 10` and `Box b = new Box(10)` into `update(n, b)` where `num += 50; box.add(50);` leaves caller `n == 10` while updating `b.getVal() == 60`.',
          'Reassigning `obj = new Score(999);` inside a method does NOT change which `Score` object the caller variable refers to.',
        ],
        nonExamples: [
          'Expecting `void swap(int a, int b)` to swap two `int` variables in `main`; Java copies primitive values so the caller variables never swap.',
          'Assuming passing an object reference makes the object immutable; mutating fields through the reference changes the original object.',
        ],
        misconception: 'Students mix up mutating an object THROUGH a parameter (`param.setX(5)` — visible to caller) with REBINDING the parameter (`param = new Obj()` — invisible to caller).',
        dataRows: [
          ['`num += 50;` on `int` parameter', 'Changes local parameter copy only', 'Does not modify caller primitive variable'],
          ['`box.setVal(60);` on object parameter', 'Mutates shared heap object state', 'Caller sees updated value 60'],
          ['`box = new Box(999);` inside method', 'Rebinds local parameter arrow only', 'Caller still points to original Box'],
        ],
        retrieval: [
          'Trace what happens to caller `n` and `b` when `update(int num, Box box)` executes `num += 50; box.add(50); box = new Box(0);`.',
          'Why is `toString()` declared `public String toString()` with zero parameters?',
        ],
        transfer: 'Ask two questions on every parameter mutation: (1) Primitive or reference? (2) Mutating the target object via a dot `.` call or reassigning the parameter arrow with `=`?',
        check: {
          prompt: 'A method receives `(int num, Box box)`, runs `num += 50;` and `box.add(50);`. If caller passed `n = 10` and `b` holding `10`, what are `n` and `b.getVal()` after the call?',
          choices: [
            'n is 10 and b.getVal() is 60',
            'n is 60 and b.getVal() is 60',
            'n is 10 and b.getVal() is 10',
            'n is 60 and b.getVal() is 10',
          ],
          answerIndex: 0,
          rationale: 'Primitive `n` is passed as a copied value so `num += 50` leaves `n` at `10`, while `box` holds a copied reference to the same heap `Box`, so `box.add(50)` updates `b` to `60`.',
        },
      },
      {
        heading: 'static Class Members, Variable Scope, Shadowing, and the this Reference',
        keyTerms: ['static Variable', 'static Method', 'Local Variable', 'Block Scope', 'Shadowing', 'this Keyword'],
        content: 'A `static` variable belongs to the CLASS as a whole rather than any individual object—every instance shares that single copy (ideal for unique serial-number counters like `Ticket.nextId`). A `static` method also belongs to the class and executes with NO `this` object, so a `static` method can access `static` variables/methods directly but CANNOT access non-static instance variables or instance methods without an explicit object reference. Variable scope defines where an identifier is visible: instance variables live throughout the class, parameters live across their method/constructor body, and local variables declared inside a `{ ... }` block or `for` header exist only inside that block. When a parameter has the same name as an instance variable (`size`), the parameter SHADOWS the field: `size = size;` assigns the parameter to itself leaving `this.size` at `0`, whereas `this.size = size;` explicitly writes the instance variable.',
        examples: [
          'Creating three `Ticket` objects with `private static int nextId = 100;` and `id = nextId++;` assigns IDs `100`, `101`, `102` and leaves `nextId == 103`.',
          'Writing `this.size = size;` inside `public Box(int size)` disambiguates the instance field from the identically named parameter.',
        ],
        nonExamples: [
          'Accessing `private int balance;` directly inside `public static void printBalance()`: fails to compile because no object instance exists.',
          'Reading a `for (int i = 0; i < 5; i++)` counter `i` AFTER the closing brace of the loop: out of scope (compile error).',
        ],
        misconception: 'Writing `x = x;` in a constructor when parameter `x` matches field `x` silently compiles yet leaves the instance variable uninitialized at `0`.',
        dataRows: [
          ['`private static int nextId = 100;`', 'One shared counter across all instances', 'Does not reset to 100 per new object'],
          ['`static` method accessing instance field', 'Compile-time error (no `this` object)', 'Must receive an explicit object reference'],
          ['`size = size;` vs `this.size = size;`', 'First is a no-op; second sets the field', 'Shadowed parameter hides instance field'],
        ],
        retrieval: [
          'Why can an instance method freely read a `static` field while a `static` method cannot read an instance field directly?',
          'What bug occurs in `public Box(int size) { size = size; }` and how do you fix it?',
        ],
        transfer: 'Whenever a constructor parameter shares a field name, inspect whether `this.` appears on the left-hand side of `=`.',
        check: {
          prompt: 'In `class Box { private int size; public Box(int size) { size = size; } }`, what value does `new Box(25).getSize()` return?',
          choices: [
            '0, because the parameter shadows the field',
            '25, because Java matches names automatically',
            'null, because int fields default to null',
            'A run-time crash from recursive assignment',
          ],
          answerIndex: 0,
          rationale: 'The parameter `size` shadows instance variable `this.size`, so `size = size;` assigns the parameter back to itself while instance field `this.size` remains at its default `0`.',
        },
      },
      {
        heading: 'Program Design Impact, Preconditions, Privacy, and Responsible Engineering',
        keyTerms: ['Precondition', 'Postcondition', 'Abstraction', 'Modularity', 'Data Privacy', 'Ethical Design', 'Intellectual Property'],
        content: 'Thoughtful class decomposition breaks large problems into cohesive classes with clear responsibilities, documented preconditions (what callers must guarantee before calling a method) and postconditions (what the method guarantees afterward). Beyond clean syntax, AP CSA Unit 3 (Topics 3.2 and 3.9) emphasizes the real-world impact of software design: poorly specified edge cases, unvalidated inputs, opaque automated decisions, and excessive personal-data retention can harm users at scale. Responsible software engineers minimize unnecessary personally identifiable data inside class fields, respect open-source licenses and authorship credit, test across diverse user cases, and weigh reliability, accessibility, and privacy trade-offs before shipping production code.',
        examples: [
          'Documenting `// Precondition: divisor != 0` clarifies caller obligations while defensive validation prevents unexpected crashes on untrusted input.',
          'Separating `StudentRecord` (sensitive PII) from `CourseRoster` (anonymized enrollment metrics) limits unnecessary exposure of personal data.',
        ],
        nonExamples: [
          'Logging plaintext user passwords inside a class `toString()` method, which leaks credentials into debug files and console output.',
          'Assuming documented preconditions magically enforce themselves at run time without validation on external user input.',
        ],
        misconception: 'Students sometimes believe Java enforces `@precondition` comments automatically; comments are documentation contracts for humans and never insert runtime checks by themselves.',
        dataRows: [
          ['Javadoc precondition comment', 'Documents caller assumption for developers', 'Does not insert runtime checks automatically'],
          ['Omitting passwords from `toString()`', 'Protects sensitive PII from log leakage', 'Does not break normal class encapsulation'],
          ['Cohesive small helper methods', 'Improves testing, readability, and reuse', 'Does not hurt runtime correctness'],
        ],
        retrieval: [
          'Distinguish a method precondition from a postcondition in a class design specification.',
          'Why is exposing sensitive PII inside `toString()` a risky design choice?',
        ],
        transfer: 'Before finalizing any class, ask: "What invariant must always hold, what edge input could break it, and what sensitive data should stay private?"',
        check: {
          prompt: 'Which practice best prevents accidental exposure of sensitive user credentials when debugging a `UserAccount` class?',
          choices: [
            'Keep password fields private and omit them from `toString()` output.',
            'Declare password fields public so debuggers inspect them easily.',
            'Make password fields static so every account shares one credential.',
            'Write a precondition comment telling logs not to record strings.',
          ],
          answerIndex: 0,
          rationale: 'Encapsulating sensitive fields as `private` and excluding secrets from `toString()` prevents accidental credential leakage into console output, stack traces, and log files.',
        },
      },
    ],
  },

  // ===================== UNIT 4: DATA COLLECTIONS =====================
  {
    unit: 4,
    summary: 'Master 1D arrays, text-file dataset processing, ArrayList index-shifting, 2D row/column traversals, linear/binary search, selection/insertion/merge sort, and recursion.',
    objective: 'Implement, trace, and analyze Java algorithms over 1D arrays, text files, ArrayLists, 2D grids, search/sort routines, and recursive methods.',
    sections: [
      {
        heading: '1D Arrays, Enhanced for-each, Array Algorithms, Text Files, and Data Ethics',
        keyTerms: ['1D Array', 'arr.length', 'ArrayIndexOutOfBoundsException', 'Enhanced for-each', 'Scanner', 'File', 'Data Ethics'],
        content: 'A Java 1D array is a fixed-size indexed container (`int[] a = new int[5];` or `{10, 20, 30}`) with indices `0` through `a.length - 1` (note `length` is a final FIELD with NO parentheses, unlike `String.length()`). Accessing an invalid index throws `ArrayIndexOutOfBoundsException`. Enhanced `for (int v : arr)` visits every element cleanly in order, yet assigning `v = 0;` modifies only the local loop copy—never the array element itself—so indexed `for` loops are required for element replacement, shifting, or reverse traversal. Under the revised Fall 2025/2026 AP CSA CED (Topics 4.1, 4.2, 4.6), programs also read external text files (`Scanner` + `File`, `hasNextLine()`, `nextLine()`, `split(",")`) to analyze real datasets while upholding ethical data-collection standards (consent, bias awareness, and privacy protection).',
        examples: [
          'Right-rotating `[10, 20, 30, 40]` by 1 saves `last = 40`, shifts backwards `for (int i = arr.length - 1; i > 0; i--) arr[i] = arr[i - 1];`, and sets `arr[0] = last`, yielding `[40, 10, 20, 30]`.',
          'Processing CSV lines `while (scan.hasNextLine())` parses fields with `split(",")` and `Integer.parseInt(...)` to aggregate dataset rows.',
        ],
        nonExamples: [
          'Calling `arr.length()` with parentheses on an array (compile error: arrays use `arr.length`).',
          'Trying to double every number in `int[] nums` with `for (int x : nums) { x *= 2; }`: leaves `nums` completely unchanged.',
        ],
        misconception: 'Attempting to modify array elements or track indices inside an enhanced `for-each` loop is a frequent AP CSA trap; `for-each` only yields read-only copies of primitives/references.',
        dataRows: [
          ['`arr.length` vs `str.length()` vs `list.size()`', 'Field on array, methods on String/ArrayList', 'Parentheses mismatch fails to compile'],
          ['`for (int v : arr) v *= 10;`', 'Leaves primitive array `[2, 4, 6]` unchanged', 'Does not write back into array slots'],
          ['`while (scan.hasNextLine())`', 'Reads external text-file rows until EOF', 'Prevents NoSuchElementException past EOF'],
        ],
        retrieval: [
          'Why must an in-place array reversal loop stop at `i < arr.length / 2` rather than `i < arr.length`?',
          'Explain why shifting elements RIGHT requires iterating from the end downward (`i--`) rather than upward (`i++`).',
        ],
        transfer: 'Remember the three length spellings cold: `arr.length` (no parens), `str.length()` (parens), `list.size()` (parens).',
        check: {
          prompt: 'After `int[] nums = {2, 4, 6}; for (int v : nums) { v *= 10; }`, what values are stored in `nums`?',
          choices: [
            '{2, 4, 6}',
            '{20, 40, 60}',
            '{0, 0, 0}',
            '{20, 4, 6}',
          ],
          answerIndex: 0,
          rationale: 'In an enhanced `for-each` loop, `v` holds a copy of each primitive element; multiplying `v` by 10 modifies only the local variable and leaves `nums` at `{2, 4, 6}`.',
        },
      },
      {
        heading: 'Wrapper Classes, ArrayList API, remove Index-Shifting, and List Algorithms',
        keyTerms: ['Integer / Double', 'Autoboxing', 'ArrayList<E>', 'add / set / remove', 'Index Shifting', 'Backward Traversal'],
        content: 'Because Java generics like `ArrayList<E>` store ONLY object references (never primitives), Java provides wrapper classes `Integer` and `Double` with automatic autoboxing (`int -> Integer`) and unboxing (`Integer -> int`). Core `ArrayList` methods include `size()`, `add(obj)` (appends, returns `true`), `add(idx, obj)` (inserts and shifts elements right), `get(idx)`, `set(idx, obj)` (replaces AND returns the old element), and `remove(idx)` (deletes, shifts subsequent elements left, AND returns the removed element). When removing matching elements inside a loop, iterating FORWARD with unconditional `i++` SKIPS the element that shifts left into index `i` (so removing evens from `[2, 4, 6, 7]` wrongly leaves `[4, 7]`). Fix this cleanly by iterating BACKWARD (`for (int i = list.size() - 1; i >= 0; i--)`) or decrementing `i--` / skipping `i++` whenever an item is removed.',
        examples: [
          'Starting from `["A","B","C"]`: `add(1, "X")` -> `["A","X","B","C"]`; `set(2, "Y")` returns `"B"` -> `["A","X","Y","C"]`; `remove(0)` returns `"A"` -> `["X","Y","C"]`.',
          'Removing all even values from `[2, 4, 6, 7]` backward checks index 3 (`7`), 2 (`6` removed), 1 (`4` removed), 0 (`2` removed), leaving exact `[7]`.',
        ],
        nonExamples: [
          'Declaring `ArrayList<int> nums = new ArrayList<int>();`: fails to compile because primitives are illegal type arguments (`ArrayList<Integer>` is required).',
          'Removing elements inside an enhanced `for-each` loop over an `ArrayList`: throws `ConcurrentModificationException` at run time.',
        ],
        misconception: 'Unconditional forward removal (`for (int i = 0; i < list.size(); i++) if (...) list.remove(i);`) is the single most famous AP CSA Unit 4 bug—consecutive matches always skip the second match.',
        dataRows: [
          ['Forward `remove(i)` + `i++` on `[2, 4, 6, 7]`', 'Skips `4` after deleting `2`, leaving `[4, 7]`', 'Does not remove consecutive matches'],
          ['Backward `i = size()- to ` `remove(i)`', 'Shifts only already-visited tail, leaving `[7]`', 'Never skips unvisited elements'],
          ['`list.set(2, "Y")`', 'Replaces index 2 and returns old element `"B"`', 'Does not increase `list.size()`'],
        ],
        retrieval: [
          'Trace forward `remove(i)` with `i++` on `[2, 4, 6, 7]` step by step to show exactly why `4` survives.',
          'What value does `list.set(idx, newVal)` return, and how does it differ from `list.add(idx, newVal)`?',
        ],
        transfer: 'Whenever an FRQ or MCQ deletes items from an `ArrayList`, default immediately to iterating backward from `list.size() - 1` down to `0`.',
        check: {
          prompt: 'A loop runs `for (int i = 0; i < list.size(); i++) { if (list.get(i) % 2 == 0) list.remove(i); }` on `[2, 4, 6, 7]`. What remains in `list` afterward?',
          choices: [
            '[4, 7]',
            '[7]',
            '[2, 6, 7]',
            '[4, 6, 7]',
          ],
          answerIndex: 0,
          rationale: 'At `i=0`, removing `2` shifts `4` into index `0` (`[4, 6, 7]`), then `i++` advances to `1` (`6`), removing `6` (`[4, 7]`), and `i=2` exits the loop—leaving `[4, 7]`.',
        },
      },
      {
        heading: '2D Arrays: Row-Major vs. Column-Major Traversals and Grid Algorithms',
        keyTerms: ['2D Array', 'grid.length', 'grid[0].length', 'Row-Major Order', 'Column-Major Order', 'Diagonal Traversal'],
        content: 'In Java, a 2D array `int[][] grid = new int[3][4];` is an ARRAY OF ROW ARRAYS: `grid.length` gives the number of ROWS (`3`), `grid[0].length` (or `grid[r].length`) gives the number of COLUMNS (`4`), and `grid[r][c]` accesses row `r`, column `c`. Row-major traversal places rows in the outer loop (`for (int r = 0; r < grid.length; r++)`) and columns in the inner loop (`for (int c = 0; c < grid[0].length; c++)`), visiting each row left to right. Column-major traversal puts columns in the outer loop (`c`) and rows in the inner loop (`r`), walking top to bottom down column 0, then column 1, and so on—still indexing `grid[r][c]` (NEVER swapping to `grid[c][r]` on rectangular grids!). Enhanced `for (int[] row : grid)` iterates over each 1D row array cleanly.',
        examples: [
          'On `[["a","b","c"], ["d","e","f"]]` (2 rows x 3 cols), column-major order visits `"adbecf"`, whereas row-major order visits `"abcdef"`.',
          'Summing column 2 of `[[1,2,3,4],[5,6,7,8],[9,10,11,12]]` loops `r =  to ` adding `grid[r][2]` -> `3 + 7 + 11 = 21`.',
        ],
        nonExamples: [
          'Writing `grid[c][r]` inside a column-major loop on a 2x3 matrix: throws `ArrayIndexOutOfBoundsException` when `c == 2`.',
          'Assuming `grid.length` returns the total number of cells (`12`); it returns only the row count (`3`).',
        ],
        misconception: 'Swapping indices to `grid[c][r]` when writing a column-major traversal breaks on every non-square 2D array; only the LOOP ORDER swaps, while indexing stays `grid[r][c]`.',
        dataRows: [
          ['`grid.length` / `grid[0].length` on `new int[3][4]`', 'Rows = 3, Columns = 4 (12 total cells)', 'Does not return 12 from `grid.length`'],
          ['Column-major loop on `[["a","b","c"],["d","e","f"]]`', 'Outer `c`, inner `r`, reads `grid[r][c]` -> `"adbecf"`', 'Does not swap indices to `grid[c][r]`'],
          ['Main diagonal of 3x3 square `sq`', 'Single loop `sq[i][i]` sums `4 + 5 + 9 = 18`', 'Needs only O(n) single loop, not nested'],
        ],
        retrieval: [
          'For `int[][] m = new int[5][8];`, what are `m.length`, `m[0].length`, and the last valid element coordinates?',
          'Trace column-major order versus row-major order on a 2x3 grid of letters.',
        ],
        transfer: 'Always read `grid[r][c]` aloud as "ROW first, COLUMN second" and check `r < grid.length` and `c < grid[0].length`.',
        check: {
          prompt: 'Which output is produced by a column-major traversal of `String[][] m = {{"a", "b", "c"}, {"d", "e", "f"}};`?',
          choices: [
            '"adbecf"',
            '"abcdef"',
            '"fedcba"',
            '"abdecf"',
          ],
          answerIndex: 0,
          rationale: 'Column-major order loops outer column `c = 0, 1, 2` and inner row `r = 0, 1` accessing `m[r][c]`, visiting `(0,0)"a", (1,0)"d", (0,1)"b", (1,1)"e", (0,2)"c", (1,2)"f"` -> `"adbecf"`.',
        },
      },
      {
        heading: 'Linear/Binary Search, Selection/Insertion/Merge Sort, and Recursion Tracing',
        keyTerms: ['Linear Search', 'Binary Search', 'Selection Sort', 'Insertion Sort', 'Merge Sort', 'Base Case', 'Call Stack'],
        content: 'Linear (sequential) search scans unsorted or sorted arrays in up to `n` checks, while binary search requires a SORTED array and halves the interval each step using `mid = (low + high) / 2` (at most `floor(log2 n) + 1` probes—10 probes for 512 elements). Three classic AP CSA sorts differ sharply in intermediate passes: Selection Sort finds the minimum remaining element on pass `i` and swaps it into index `i` (always `~n^2 / 2` comparisons even if sorted); Insertion Sort inserts `a[i]` into the sorted left prefix ` to -1` by shifting larger items right (best case `n - 1` comparisons when already sorted, worst case `~n^2 / 2` when reversed); Merge Sort recursively splits the array in half and merges sorted halves in `O(n log n)` time using extra space. Every valid recursive method requires at least one BASE CASE that stops recursion and a recursive step moving strictly toward that base case—otherwise infinite recursion throws `StackOverflowError`.',
        examples: [
          'Selection sort on `[29, 10, 14, 37, 13]` after 2 passes places `10` at index 0 and `13` at index 1 -> `[10, 13, 14, 37, 29]`.',
          'Recursive `mystery(n) = (n <= 1) ? 1 : n + mystery(n - 2)` computes `mystery(7) = 7 + 5 + 3 + 1 = 16`.',
        ],
        nonExamples: [
          'Assuming Selection Sort runs in linear time on an already sorted array; it still scans the entire unsorted suffix every pass.',
          'Writing a recursive method that calls `f(n - 1)` when `n` starts negative with base case `n == 0`: skips the base case and throws `StackOverflowError`.',
        ],
        misconception: 'Students often confuse Selection Sort (locks the global minimum into index `i` each pass) with Insertion Sort (sorts only the first `i + 1` elements relative to one another without inspecting later items).',
        dataRows: [
          ['Selection Sort on `[29, 10, 14, 37, 13]` (2 passes)', 'Result `[10, 13, 14, 37, 29]` (always O(n^2))', 'Does not speed up on sorted inputs'],
          ['Insertion Sort on sorted `n = 6` array', 'Only 5 comparisons (best-case O(n))', 'Does not execute nested shifts'],
          ['`rev(s)` returns `rev(s.substring(1)) + s.substring(0,1)`', 'Reverses `"ABCD"` to `"DCBA"` on unwind', 'Stops at base case `s.length() <= 1`'],
        ],
        retrieval: [
          'Trace the values inspected by binary search looking for `40` in `{5, 12, 19, 24, 31, 40, 55}`.',
          'Compare Insertion Sort and Selection Sort after 2 passes on `{8, 3, 5, 2, 9}`.',
        ],
        transfer: 'To distinguish Selection Sort from Insertion Sort on a trace table, check whether the GLOBAL minimum jumped to index 0 on pass 1 (Selection) or only indices  to  were ordered (Insertion).',
        check: {
          prompt: 'If `int mystery(int n)` returns `1` when `n <= 1` and otherwise returns `n + mystery(n - 2)`, what does `mystery(7)` return?',
          choices: [
            '16',
            '15',
            '28',
            '7',
          ],
          answerIndex: 0,
          rationale: 'Unwinding the call stack yields `mystery(7) = 7 + mystery(5) = 7 + 5 + mystery(3) = 7 + 5 + 3 + mystery(1) = 7 + 5 + 3 + 1 = 16`.',
        },
      },
    ],
  },
];

function buildCsaDiagrams(chapters) {
  const diagramSpecs = [
    {
      unit: 1,
      id: 'ap-csa-diag-u1-types-refs',
      title: 'Java Expression Types, Object References, and Immutable Strings',
      caption: 'Traces how Java evaluates mixed arithmetic/casting, allocates heap objects via new, and returns fresh immutable String instances.',
      altText: 'Four-stage Java execution flow from static type checking and casting through heap reference allocation to immutable String method calls.',
      nodes: [
        { id: 'n1', label: '1. Static Types & Division', detail: 'int / int truncates (7 / 2 == 3); cast (double) 7 / 2 before dividing for 3.5.' },
        { id: 'n2', label: '2. Static Math API', detail: 'Call Math.pow, Math.sqrt, and (int)(Math.random() * count) + min directly on Math.' },
        { id: 'n3', label: '3. Heap Objects & Refs', detail: 'new allocates an object; variables store references; calling methods on null throws NullPointerException.' },
        { id: 'n4', label: '4. Immutable Strings', detail: 'substring(a, b) spans [a, b); indexOf returns -1 if absent; compare text with .equals().' },
      ],
      edges: [
        { from: 'n1', to: 'n2', label: 'numeric results feed API calls' },
        { from: 'n2', to: 'n3', label: 'values initialize new objects' },
        { from: 'n3', to: 'n4', label: 'references invoke String methods' },
      ],
    },
    {
      unit: 2,
      id: 'ap-csa-diag-u2-control-flow',
      title: 'Selection, Short-Circuit Booleans, and Nested Loop Tracing',
      caption: 'Maps how Boolean short-circuit guards, De Morgan equivalences, while/for headers, and nested loop bounds control statement execution counts.',
      altText: 'Four-node control-flow diagram connecting relational guards, De Morgan rewrites, iterative accumulators, and nested runtime counts.',
      nodes: [
        { id: 'n1', label: '1. Selection Chains', detail: 'if / else if executes at most one branch; independent if blocks re-evaluate sequentially.' },
        { id: 'n2', label: '2. Short-Circuit & De Morgan', detail: 'Guard left of && prevents /0 or null crashes; !(A && B) == !A || !B.' },
        { id: 'n3', label: '3. while / for Loops', detail: 'Extract digits (% 10, /= 10) and traverse substrings safely with i <= len - k.' },
        { id: 'n4', label: '4. Nested Counts', detail: 'Independent loops multiply (M * N); dependent bounds sum per outer pass (triangular).' },
      ],
      edges: [
        { from: 'n1', to: 'n2', label: 'compound guards refine branches' },
        { from: 'n2', to: 'n3', label: 'Boolean tests govern loop exit' },
        { from: 'n3', to: 'n4', label: 'nesting scales execution counts' },
      ],
    },
    {
      unit: 3,
      id: 'ap-csa-diag-u3-encapsulation',
      title: 'Java Class Encapsulation, Reference Passing, and Scope Rules',
      caption: 'Illustrates private instance state, constructor initialization via this, pass-by-value behavior for primitives vs references, and shared static class counters.',
      altText: 'Four-stage class architecture diagram moving from private fields and constructors to parameter passing and static class state.',
      nodes: [
        { id: 'n1', label: '1. Private Fields', detail: 'Encapsulate attributes as private; expose invariants through public methods only.' },
        { id: 'n2', label: '2. Constructors & this', detail: 'No return type (never void); use this.field = param to avoid parameter shadowing.' },
        { id: 'n3', label: '3. Pass-by-Value Rules', detail: 'Primitive edits stay local; mutating via object reference affects caller; rebinding parameter does not.' },
        { id: 'n4', label: '4. static Class Members', detail: 'One shared class variable across all instances; static methods cannot read instance fields directly.' },
      ],
      edges: [
        { from: 'n1', to: 'n2', label: 'constructors initialize private fields' },
        { from: 'n2', to: 'n3', label: 'methods pass primitives & references' },
        { from: 'n3', to: 'n4', label: 'instances share static class state' },
      ],
    },
    {
      unit: 4,
      id: 'ap-csa-diag-u4-collections',
      title: 'Data Collections Pipeline: Arrays, ArrayLists, 2D Grids, Search/Sort & Recursion',
      caption: 'Synthesizes Java data structures from 1D arrays and text files through dynamic ArrayLists and 2D matrices to search, sort, and recursive call stacks.',
      altText: 'Four-stage data collections diagram connecting 1D arrays and files, ArrayList shifting, 2D grids, and search/sort/recursion.',
      nodes: [
        { id: 'n1', label: '1. 1D Arrays & Text Files', detail: 'Fixed size arr.length; Scanner + File reads CSV lines; for-each cannot overwrite primitives.' },
        { id: 'n2', label: '2. ArrayList<E> Shifting', detail: 'Wrapper classes Integer/Double; traverse backward when calling remove(i) to avoid skipping.' },
        { id: 'n3', label: '3. 2D Grids [r][c]', detail: 'grid.length rows x grid[0].length cols; swap loop order for column-major while keeping grid[r][c].' },
        { id: 'n4', label: '4. Search, Sort & Recursion', detail: 'Binary search (sorted, log2 n); Selection vs Insertion vs Merge sort; base case stops stack overflow.' },
      ],
      edges: [
        { from: 'n1', to: 'n2', label: 'dynamic resizing via ArrayList' },
        { from: 'n2', to: 'n3', label: 'tabular structure via 2D grids' },
        { from: 'n3', to: 'n4', label: 'efficient search, sort & recursion' },
      ],
    },
  ];

  const diagrams = diagramSpecs.map((spec) => {
    const unit = CSA_UNITS[spec.unit - 1];
    const chapter = chapters[spec.unit - 1];
    return {
      id: spec.id,
      title: spec.title,
      domainId: unit.id,
      chapterId: chapter.id,
      kind: 'concept-flow',
      caption: spec.caption,
      altText: spec.altText,
      textEquivalent: spec.nodes.map((n) => `${n.label}: ${n.detail}`).join(' -> '),
      nodes: spec.nodes,
      edges: spec.edges,
      references: unitReferences(spec.unit),
      originalSpecification: true,
      essentialVisual: false,
      reviewStatus: 'source-reviewed-editorial-pass',
      reviewNote: 'Original text-first accessible AP CSA concept-flow specification; independent accessibility and CS subject-expert review remain pending.',
    };
  });

  const diagramPlacements = diagrams.map((diag, idx) => ({
    id: `${diag.id}-placement`,
    diagramId: diag.id,
    chapterId: chapters[idx].id,
    sectionId: chapters[idx].sections[0].id,
    position: 'after-section-intro',
    purpose: `Reinforces ${CSA_UNITS[idx].shortLabel} Java execution flow with a linear text-equivalent alternative.`,
  }));

  return { diagrams, diagramPlacements };
}

module.exports = { CSA_CHAPTER_SPECS, buildCsaDiagrams };
