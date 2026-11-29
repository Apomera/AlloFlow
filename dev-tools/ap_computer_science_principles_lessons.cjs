#!/usr/bin/env node
'use strict';

// Native AP Computer Science Principles chapters (5 Big Ideas x 3 navigable sections = 15 sections),
// 15 zero-leakage inline knowledge checks (rationale >= 90c, key < 1.25x longest distractor),
// and 5 accessible 4-node concept-flow diagrams.

const CSP_CHAPTER_SPECS = [
  {
    unit: 1,
    summary: 'Creative software development relies on diverse team collaboration, clear program purpose and input-output behavior, iterative incremental refinement with documentation, and systematic diagnosis of syntax, logic, run-time, and overflow errors.',
    objective: 'Evaluate collaborative development practices, trace event-driven program behavior, and classify syntax, logic, run-time, and overflow errors during iterative testing.',
    sections: [
      {
        heading: 'Collaboration, Pair Programming, and Computing Innovations',
        content: 'A computing innovation integrates a program as an essential part of its function—spanning physical devices (autonomous insulin pumps), nonphysical software (route navigation apps), and computing concepts (e-commerce). Effective collaboration across varied backgrounds reduces hidden assumptions and computing bias before software ships. Structured practices such as pair programming (one driver writing code while one navigator reviews logic and edge cases), version-control repositories, and user feedback interviews improve code reliability and accessibility.',
        keyTerms: ['computing innovation', 'pair programming', 'diverse perspectives', 'version control', 'inclusive design'],
        examples: [
          'Two students alternate driver and navigator roles every 20 minutes while building a mobile transit accessibility app.',
          'Inviting screen-reader users into early prototype testing catches unlabeled audio controls before final release.',
          'Online repositories track commit history so teammates merge independent modules without overwriting one another.',
        ],
        nonExamples: [
          'A mechanical hand-crank pencil sharpener with zero embedded software is NOT a computing innovation.',
          'Splitting code silently so teammates never review each other logic is parallel isolation, NOT pair programming.',
          'Collaboration does NOT guarantee zero bugs—systematic testing remains mandatory.',
        ],
        misconception: 'Students often assume pair programming slows output by halving keyboards; in practice, real-time navigator review catches logic flaws early and lowers total debugging time.',
        dataRows: [
          ['Team includes only college commuters when building a senior transit app.', 'Narrow team perspectives risk missing accessibility needs of older riders.', 'That the app code will fail to compile syntactically.'],
          ['Navigator spots an off-by-one loop boundary while the driver types.', 'Pair programming prevents a logic defect before it enters production.', 'That pair programming eliminates the need for boundary test cases.'],
          ['Smart thermostat runs embedded temperature-learning software.', 'Because software is integral to its function, it qualifies as a computing innovation.', 'That any electric appliance without software qualifies too.'],
        ],
        retrieval: [
          'Define a computing innovation and give one physical and one nonphysical example.',
          'Explain the distinct roles of driver and navigator in pair programming.',
          'Explain how diverse development teams reduce blind spots and software bias.',
          'Name two online tools that facilitate distributed team collaboration.',
        ],
        transfer: 'Whenever a collaboration prompt asks why diverse input matters, connect varied viewpoints directly to uncovering edge cases, accessibility gaps, and hidden assumptions early.',
        check: {
          prompt: 'During a classroom software sprint, one teammate actively types instructions while a second teammate watches for boundary flaws and suggests cleaner decomposition. Which practice are they applying?',
          choices: [
            'Lossy media compression across shared servers',
            'Structured pair programming with driver and navigator roles',
            'Asymmetric public-key certificate validation',
            'Automated syntax compilation without human inspection',
          ],
          answerIndex: 1,
          rationale: 'Pair programming pairs a driver (writing code) with a navigator (reviewing logic and design in real time) to improve software quality and catch defects early.',
        },
      },
      {
        heading: 'Program Purpose, Inputs/Outputs, Iterative Design, and Documentation',
        content: 'Every program serves a clear purpose—solving a problem, expressing creativity, or modeling data—by transforming inputs (tactile taps, audio, text, sensor readings, or files) into observable outputs (visual displays, sounds, actuator movement, or saved records). Event-driven programs execute handler code asynchronously whenever specific user or sensor events occur. Rather than trying to finish everything in one pass, developers follow an iterative and incremental development process: investigate, prototype, test, reflect, and refine while writing clear comments and documentation explaining why each procedure exists and acknowledging reused third-party libraries.',
        keyTerms: ['program purpose', 'event-driven programming', 'iterative development', 'incremental testing', 'program documentation'],
        examples: [
          'A weather alert app triggers an event handler whenever a barometer sensor reading drops below a threshold.',
          'Writing concise comments above a procedure documents its expected parameters, return value, and authorship credit.',
          'Adding one feature at a time and testing after each step isolates defects quickly via incremental development.',
        ],
        nonExamples: [
          'Program comments do NOT change how fast or differently the computer executes the code—interpreters ignore comments at run time.',
          'Describing every line of syntax is NOT the same as stating the high-level purpose of a program.',
          'Skipping documentation until after shipping often loses crucial design rationale and library citations.',
        ],
        misconception: 'Learners sometimes think adding detailed comments slows down program execution or changes variable values; comments are stripped out during execution and exist strictly for human readability and maintenance.',
        dataRows: [
          ['Developer adds clear comments explaining input assumptions on a shared procedure.', 'Future maintainers understand and safely reuse the procedure without altering runtime speed.', 'That comments automatically fix run-time division errors.'],
          ['Clicking a Submit button runs validateForm() independently of other screen widgets.', 'The interface uses event-driven execution triggered by user interaction.', 'That the program executes strictly top-to-bottom once without waiting.'],
          ['Team builds core search first, tests it, then adds filters and tests again.', 'Incremental and iterative development isolates new bugs cleanly.', 'That requirements can never change once coding begins.'],
        ],
        retrieval: [
          'Distinguish a program purpose from its step-by-step code behavior.',
          'Give three distinct input modalities used by modern computing innovations.',
          'Explain two reasons why program comments and acknowledgments matter in team projects.',
          'Contrast iterative/incremental development with coding an entire application before testing.',
        ],
        transfer: 'Separate WHAT a program achieves for users (purpose) from HOW code transforms inputs into outputs (function/behavior) in every design question.',
        check: {
          prompt: 'How does inserting explanatory notes inside a source file affect the compiled program when end users run it on their devices?',
          choices: [
            'Notes double memory usage and cut execution speed by half',
            'Notes help human readers maintain code without altering runtime behavior',
            'Notes automatically encrypt user inputs before network transmission',
            'Notes convert syntax mistakes into valid executable statements',
          ],
          answerIndex: 1,
          rationale: 'Comments and documentation are ignored by compilers and interpreters during execution; they improve human readability, maintenance, and attribution without altering runtime behavior.',
        },
      },
      {
        heading: 'Syntax, Logic, Run-Time, and Overflow Errors plus Testing Strategies',
        content: 'AP CSP classifies software defects into four exact categories: (1) Syntax errors violate language grammar rules (missing parentheses or misspelled keywords) and prevent execution; (2) Logic errors run cleanly without crashing yet produce wrong answers due to flawed formulas or loop bounds; (3) Run-time errors crash during execution when an invalid operation occurs (such as dividing by zero or accessing an out-of-bounds list index); and (4) Overflow errors occur when a calculation exceeds the fixed bit width allocated to store an integer. Developers locate bugs using boundary test cases (minimum, maximum, empty list), hand-tracing variable tables, and extra print/display statements.',
        keyTerms: ['syntax error', 'logic error', 'run-time error', 'overflow error', 'boundary test cases'],
        examples: [
          'Using < instead of <= in a grading threshold causes a 90 score to print B instead of A—a classic logic error.',
          'Evaluating total / count when count is 0 triggers a run-time error during execution.',
          'Adding 11 + 7 = 18 inside an unsigned 4-bit integer (max 15) produces an overflow error.',
        ],
        nonExamples: [
          'A program that runs to completion and prints the wrong average has a LOGIC error, NOT a syntax or run-time error.',
          'Testing only typical middle inputs (like 50 on a 0–100 scale) misses off-by-one boundary defects at 0 and 100.',
          'Passing three sample test cases does NOT mathematically prove a program is bug-free for all inputs.',
        ],
        misconception: 'Students often confuse logic errors (runs cleanly, wrong output) with run-time errors (crashes mid-execution, such as division by zero or invalid list index).',
        dataRows: [
          ['Program runs without crashing and outputs average 45 instead of 50 due to dividing by n + 1.', 'Flawed algorithm produces wrong output without crashing -> Logic error.', 'That the error is a syntax error blocking execution.'],
          ['Code reaches average <- sum / LENGTH(scores) when scores is an empty list.', 'Dividing by zero during execution crashes the program -> Run-time error.', 'That empty-list division is merely a minor logic glitch.'],
          ['Unsigned 4-bit counter holds 15 (1111) and increments by 1, wrapping to 0.', 'Result 16 exceeds the 4-bit limit (0–15) -> Overflow error.', 'That the counter encountered a syntax error.'],
        ],
        retrieval: [
          'Give one concrete example each of syntax, logic, run-time, and overflow errors.',
          'Identify three critical boundary test cases for a function grading scores from 0 to 100.',
          'Explain why passing a small set of test cases does not prove total correctness.',
          'Describe how hand-tracing a variable table exposes loop off-by-one defects.',
        ],
        transfer: 'Classify any bug with three quick tests: Fails to parse -> Syntax; Crashes mid-run -> Run-time; Exceeds bit range -> Overflow; Finishes with wrong result -> Logic.',
        check: {
          prompt: 'A temperature converter executes smoothly from start to finish without halting, yet prints 122 degrees instead of 68 degrees because the formula multiplied by 9/5 after adding 32. What defect occurred?',
          choices: [
            'A syntax mistake violating programming grammar rules',
            'A logic flaw producing an incorrect numerical result',
            'A run-time crash caused by dividing by zero',
            'An overflow failure exceeding fixed binary bit width',
          ],
          answerIndex: 1,
          rationale: 'Because the program is syntactically valid and executes without crashing yet computes the wrong answer due to operator order, it is a classic logic error.',
        },
      },
    ],
  },
  {
    unit: 2,
    summary: 'Digital systems encode all text, media, and numbers in binary bits subject to finite bit-width limits, shrink storage through lossless or lossy compression, and clean and analyze datasets carefully without confusing correlation for causation.',
    objective: 'Convert between binary, decimal, and hexadecimal, calculate bit-width capacities and compression ratios, and evaluate metadata, data cleaning, and correlation limits.',
    sections: [
      {
        heading: 'Binary Numbers, Hexadecimal, Bit Width, Overflow, and Round-Off',
        content: 'At the lowest level of abstraction, every digital value is stored as bits (0 or 1); 8 bits form 1 byte. With n bits, an unsigned binary integer represents exactly 2^n distinct values ranging from 0 to (2^n - 1). Adding 1 extra bit DOUBLES the number of representable values, and adding k extra bits multiplies capacity by 2^k. Hexadecimal (base 16: 0–9, A–F) condenses 4 binary bits per hex digit for compact human readability (such as 24-bit RGB color #FF8000). Finite bit representations cause two distinct numerical limits: OVERFLOW errors when an integer exceeds maximum bit width, and ROUND-OFF errors when real decimals like 1/3 or 0.1 cannot be stored exactly in binary floating point.',
        keyTerms: ['bit and byte', 'binary and hexadecimal', '2^n capacity rule', 'overflow vs. round-off error', 'analog sampling'],
        examples: [
          'Binary 101101 equals 32 + 8 + 4 + 1 = 45 in decimal; decimal 75 equals 64 + 8 + 2 + 1 = 1001011 in binary.',
          'Representing 200 distinct museum items requires at least 8 bits because 2^7 = 128 < 200 <= 256 = 2^8.',
          'Hexadecimal A9 expands to 1010 (A = 10) followed by 1001 (9), giving 10101001 = 169 in decimal.',
        ],
        nonExamples: [
          'Adding 2 bits does NOT add 2 more representable values—it multiplies capacity by 2^2 = 4 times!',
          'A 6-bit unsigned integer has max value 63 (0 through 63 = 64 values), NOT 64.',
          'Converting an analog audio wave via digital sampling captures periodic snapshots—higher sampling rate improves fidelity at larger file size.',
        ],
        misconception: 'The top Unit 2 error is confusing n bits capacity (2^n values, max 2^n - 1) or thinking adding 3 bits triples capacity instead of multiplying it by 2^3 = 8.',
        dataRows: [
          ['System upgrades item IDs from 8 bits (256 IDs) to 10 bits (1,024 IDs).', 'Adding 2 bits multiplies maximum unique IDs by 2^2 = 4 times.', 'That adding 2 bits allows only 2 or 20 more IDs.'],
          ['Floating-point loop adds 0.1 ten times and displays 0.9999999999999999.', 'Binary floating-point precision limit creates a round-off error.', 'That the computer suffered an integer overflow error.'],
          ['Same 8-bit sequence 01000001 renders as letter A in ASCII or integer 65.', 'Interpretation of identical bits depends entirely on the data-type abstraction.', 'That bits inherently store whether they represent text or numbers.'],
        ],
        retrieval: [
          'Convert binary 11001010 to decimal and hexadecimal.',
          'Find the minimum bit width needed to assign unique IDs to 200 students.',
          'Explain how adding 3 bits alters total representable values.',
          'Distinguish integer overflow error from floating-point round-off error.',
        ],
        transfer: 'Keep powers of 2 handy (1, 2, 4, 8, 16, 32, 64, 128, 256) and remember: max unsigned n-bit value is ALWAYS (2^n) - 1 because counting starts at 0.',
        check: {
          prompt: 'A library database currently uses 8-bit unsigned codes for book categories and expands the field to 10 bits. How does the maximum count of distinct category codes change?',
          choices: [
            'It increases by exactly two extra category codes',
            'It becomes four times as large as before',
            'It doubles to twice the earlier maximum count',
            'It increases by exactly one hundred extra codes',
          ],
          answerIndex: 1,
          rationale: 'Each added bit doubles binary capacity; expanding from 8 bits (256 codes) to 10 bits (1,024 codes) multiplies representable values by 2^2 = 4.',
        },
      },
      {
        heading: 'Lossless vs. Lossy Data Compression and Trade-Offs',
        content: 'Data compression reduces the number of bits required to store or transmit files, depending on both the algorithm and the redundancy present in the original data. LOSSLESS compression (such as PNG, ZIP, or run-length encoding) shrinks size by exploiting repeated patterns so the original file can be reconstructed bit-for-bit identically—essential for source code, legal text, spreadsheets, and medical records. LOSSY compression (such as JPEG, MP3, or MP4) permanently discards less perceptible visual or audio detail to achieve dramatically smaller file sizes—ideal for streaming photos, music, and video where speed and bandwidth outweigh exact restoration.',
        keyTerms: ['lossless compression', 'lossy compression', 'compression ratio', 'run-length encoding', 'redundancy'],
        examples: [
          'Compressing an 800 KB file down to 200 KB saves 600 KB, a 75% size reduction (4:1 compression ratio).',
          'Run-length encoding shrinks AAAAABBBCCCCCC (14 chars) to 5A3B6C (6 chars), reconstructing the original string exactly.',
          'A podcast app uses lossy MP3 compression so commuters stream episodes smoothly over limited cellular bandwidth.',
        ],
        nonExamples: [
          'Once a photograph is saved with lossy JPEG compression, re-saving it as PNG CANNOT restore the discarded pixels.',
          'Lossless compression CANNOT shrink completely random, non-redundant data significantly.',
          'Do NOT use lossy compression on executable code, medical records, or financial ledgers where a single altered bit corrupts accuracy.',
        ],
        misconception: 'Students sometimes think applying lossless compression after lossy compression recovers lost quality, or assume lossy compression is always inferior when streaming bandwidth makes lossy the superior engineering trade-off.',
        dataRows: [
          ['Hospital archives patient genomic sequences and MRI diagnostic records.', 'Requires exact bit-for-bit restoration -> choose lossless compression.', 'That lossy compression safely preserves clinical exactness.'],
          ['Social platform streams live 4K concert video to millions of phones.', 'High compression and fast delivery matter most -> choose lossy compression.', 'That lossless compression achieves smaller video sizes than lossy.'],
          ['File shrinks from 800 KB to 200 KB after lossless ZIP archiving.', 'File size dropped by (800 - 200) / 800 = 75% while remaining 100% recoverable.', 'That 75% of the original information was permanently erased.'],
        ],
        retrieval: [
          'Contrast lossless and lossy compression on recoverability and typical size reduction.',
          'Identify two use cases requiring lossless compression and two favoring lossy compression.',
          'Calculate percentage reduction when a 800 MB archive compresses to 200 MB.',
          'Explain why already-random or already-compressed data resists further lossless shrinking.',
        ],
        transfer: 'Ask one diagnostic question on every compression item: Must every original bit be restored identically (lossless), or is discarding imperceptible detail for speed acceptable (lossy)?',
        check: {
          prompt: 'A software studio must archive legal contracts and financial spreadsheets so they occupy less disk space yet reopen later with every single character and digit restored identically. Which approach fits best?',
          choices: [
            'Lossy compression discarding subtle repeating characters permanently',
            'Lossless compression encoding repeated patterns for exact reconstruction',
            'Analog sampling converting text files into continuous audio waves',
            'Fixed 4-bit truncation dropping digits above fifteen automatically',
          ],
          answerIndex: 1,
          rationale: 'Lossless compression reduces file size by encoding redundancy while guaranteeing 100% bit-for-bit recovery of the original text and numerical records.',
        },
      },
      {
        heading: 'Metadata, Data Cleaning, Filtering, Correlation vs. Causation',
        content: 'Raw data collected from sensors, surveys, and apps becomes actionable information only after cleaning, filtering, combining, and visualizing. Metadata is data ABOUT data (such as a photo timestamp, GPS coordinates, author, or file size) that enables fast searching and grouping without changing the primary payload—though editing or stripping metadata does not alter the image pixels. Real-world datasets often contain missing values, inconsistent spellings (NY vs. New York), and sampling bias; cleaning standardizes entries before aggregation. Crucially, finding a strong statistical correlation between two variables in a large dataset does NOT prove one causes the other—and simply collecting a larger sample does NOT fix biased data collection.',
        keyTerms: ['metadata', 'data cleaning', 'filtering and aggregation', 'correlation vs. causation', 'sampling bias'],
        examples: [
          'Sorting 10,000 wildlife photos by date and camera GPS location uses image EXIF metadata rather than scanning pixels.',
          'Standardizing "CA", "Calif.", and "California" into one code prevents fragmented state totals during filtering.',
          'Ice cream sales and sunburn hospital visits correlate strongly because summer heat—a confounding variable—drives both.',
        ],
        nonExamples: [
          'Increasing survey responses from 1,000 to 100,000 strictly among smartphone owners does NOT fix bias against non-smartphone households.',
          'Deleting a photo GPS metadata tag does NOT blur or shrink the visual image itself.',
          'Strong correlation in a big-data dashboard never proves causation without controlled experimental evidence.',
        ],
        misconception: 'Many students believe a massive dataset automatically eliminates bias or proves cause-and-effect; larger biased samples remain biased, and observational correlation never proves causation.',
        dataRows: [
          ['City surveys park demand solely via an online app form, getting 80,000 replies.', 'Large sample still suffers selection bias by excluding residents lacking internet access.', 'That 80,000 responses guarantee an unbiased citywide representative sample.'],
          ['CSV table lists dates as "03/05/2026", "Mar 5", and "2026-03-05".', 'Inconsistent formatting requires data cleaning before sorting or grouping.', 'That metadata automatically fixes inconsistent text entries.'],
          ['Scatterplot shows towns with more firefighters have more fire damage.', 'Correlation reflects a confounding variable (larger town size), not firefighters causing fires.', 'That hiring fewer firefighters will shrink fire damage.'],
        ],
        retrieval: [
          'Define metadata and give three examples attached to a digital photograph or audio file.',
          'Explain why data cleaning is essential before combining multiple open-data tables.',
          'Explain why increasing sample size does not eliminate selection bias.',
          'Contrast correlation with causation using a realistic confounding variable.',
        ],
        transfer: 'Check three data-analysis guardrails: (1) Is metadata sufficient for the query? (2) Are entries cleaned/standardized? (3) Does the claim wrongly leap from correlation to causation?',
        check: {
          prompt: 'A municipal agency wants to locate every streetlamp repair photo taken inside District 4 during November without running slow pixel-recognition scans. Which record feature makes that search fast?',
          choices: [
            'Lossy JPEG quantization tables inside each color channel',
            'Attached metadata storing capture date and geographic coordinates',
            'Integer overflow flags recorded during raw sensor calibration',
            'Randomly shuffled pixel arrays across every archived photograph',
          ],
          answerIndex: 1,
          rationale: 'Metadata records descriptive attributes about a file—such as date taken and GPS coordinates—allowing rapid filtering and grouping without inspecting image pixels.',
        },
      },
    ],
  },
  {
    unit: 3,
    summary: 'Algorithms combine sequencing, selection, and iteration with 1-based list abstraction, modular parameterized procedures, random simulations, and efficiency analysis distinguishing tractable polynomial algorithms from intractable and undecidable problems.',
    objective: 'Trace AP CSP pseudocode (variables, MOD, conditionals, REPEAT UNTIL, 1-based lists, robot grids, procedures), compare linear vs. binary search, and classify algorithmic efficiency and undecidability.',
    sections: [
      {
        heading: 'Variables, Expressions, Strings, Booleans, Conditionals, and Iteration',
        content: 'AP CSP pseudocode uses <- for assignment (evaluating the right side completely before storing in the left variable), MOD for remainder after integer division (29 MOD 6 = 5), and relational/logical operators (=, !=, >, <, >=, <=, NOT, AND, OR). Sequencing executes statements in order; selection (IF / ELSE) branches based on Boolean conditions; iteration repeats blocks via REPEAT n TIMES or REPEAT UNTIL (condition). Watch the signature AP CSP loop trap: REPEAT UNTIL (condition) STOPS when the condition becomes TRUE—the exact opposite of a while loop that runs while true!',
        keyTerms: ['assignment operator (<-)', 'MOD remainder', 'Boolean logic and De Morgan', 'nested conditionals', 'REPEAT UNTIL loop'],
        examples: [
          'If a <- 12, b <- 5, c <- a, a <- b + 3, b <- c - a, then a becomes 8 and b becomes 12 - 8 = 4.',
          'Checking (n MOD 2 = 0) tests whether integer n is even; checking (n MOD 5 = 0) tests divisibility by 5.',
          'Starting at val <- 1, REPEAT UNTIL (val >= 20) { val <- val * 2 } doubles 1->2->4->8->16->32 and exits after 5 iterations.',
        ],
        nonExamples: [
          'In AP CSP, a <- b does NOT link a and b permanently; changing b later leaves a at the value copied earlier.',
          'REPEAT UNTIL (x > 10) executes while x <= 10 and TERMINATES once x > 10 becomes true.',
          'NOT (A OR B) equals (NOT A) AND (NOT B)—NOT (NOT A) OR (NOT B) (De Morgan law).',
        ],
        misconception: 'The single biggest AP CSP pseudocode trap is reading REPEAT UNTIL (cond) as "repeat while cond is true"; REPEAT UNTIL runs as long as cond is FALSE and exits the moment cond becomes TRUE.',
        dataRows: [
          ['val <- 1; REPEAT UNTIL (val >= 20) { val <- val * 2 }', 'Loop exits once val >= 20 turns TRUE, ending at val = 32 after 5 iterations.', 'That the loop skips completely because 1 < 20 is false initially.'],
          ['a <- 10; b <- a; a <- 25; DISPLAY(b)', 'Displays 10 because b copied the value 10 before a was reassigned.', 'That b updates automatically to 25 when a changes.'],
          ['NOT (x > 10 OR y < 20) with x = 8, y = 15', 'Inner OR is TRUE (15 < 20), so NOT(TRUE) evaluates to FALSE.', 'That NOT applies only to x > 10 while leaving y < 20 unchanged.'],
        ],
        retrieval: [
          'Trace a three-variable reassignment sequence using a step-by-step state table.',
          'Compute 29 MOD 6 and explain how MOD tests divisibility.',
          'State De Morgan equivalents for NOT (A AND B) and NOT (A OR B).',
          'Trace REPEAT UNTIL (val >= 20) starting from val <- 1 and doubling each pass.',
        ],
        transfer: 'On every AP CSP code trace, draw a column per variable and rewrite REPEAT UNTIL (cond) mentally as "keep looping while NOT(cond)."',
        check: {
          prompt: 'A counter starts at val <- 1 and runs REPEAT UNTIL (val >= 20), doubling val on each pass. What value does val hold immediately after the loop stops?',
          choices: [
            '16 because doubling halts just before reaching twenty',
            '32 once five successive multiplications exceed nineteen',
            '20 because the stopping rule clamps numbers at twenty',
            '1 because the starting number already satisfies the exit test',
          ],
          answerIndex: 1,
          rationale: 'REPEAT UNTIL exits when val >= 20 becomes true: val traces 1 -> 2 -> 4 -> 8 -> 16 -> 32, stopping at 32 because 16 < 20 triggers one final doubling.',
        },
      },
      {
        heading: 'Lists (1-Based Indexing), Procedures, Parameters, Libraries, and Random/Simulations',
        content: 'AP CSP lists use 1-BASED INDEXING: the first element is list[1] and the last is list[LENGTH(list)]—NEVER index 0! INSERT(list, i, value) shifts items from index i rightward; REMOVE(list, i) deletes item i and shifts later items leftward; APPEND(list, value) adds to the end; FOR EACH item IN list visits every element cleanly. Procedural abstraction packages reusable code into named procedures with parameters (generalizing behavior across inputs) and RETURN statements (which exit immediately and hand back a value). Software libraries supply tested procedures accessed through documented APIs without needing internal source details. RANDOM(a, b) returns a uniformly random integer from a to b INCLUSIVE, enabling simulations that abstract complex real-world systems safely and cheaply.',
        keyTerms: ['1-based list indexing', 'INSERT / APPEND / REMOVE', 'procedural abstraction and parameters', 'API and libraries', 'RANDOM(a, b) and simulations'],
        examples: [
          'On ["ant", "bee", "cat"], INSERT(list, 2, "dog") -> ["ant", "dog", "bee", "cat"], APPEND("elk"), REMOVE(3) -> ["ant", "dog", "cat", "elk"].',
          'Replacing three nearly identical drawSquare(10), drawSquare(20), drawSquare(30) blocks with one drawSquare(side) procedure reduces duplicate code.',
          'Simulating hurricane evacuations tests bridge bottlenecks safely before storms arrive, though simplifying assumptions can omit real driver behavior.',
        ],
        nonExamples: [
          'In AP CSP pseudocode, list[1] is the FIRST element—using 0-based indexing shifts every traced answer off by one!',
          'Statements written AFTER an executed RETURN inside a procedure never run.',
          'Simulations simplify reality via abstraction and therefore cannot replace real-world validation completely.',
        ],
        misconception: 'Students coming from Python or Java frequently use 0-based indexing on AP CSP Exam Reference Sheet list questions, reading list[2] as the 3rd item instead of the 2nd item.',
        dataRows: [
          ['list <- ["ant", "bee", "cat"]; INSERT(list, 2, "dog"); REMOVE(list, 3)', '1-based indexing inserts "dog" at position 2 and removes "bee" at position 3 -> ["ant", "dog", "cat"].', 'That "bee" is at index 1 and "cat" is removed instead.'],
          ['calc(p, q) returns 2 * p + q; call calc(calc(3, 1), 4)', 'Inner call returns 7; outer call calc(7, 4) returns 18.', 'That procedures execute outer-to-inner before evaluating arguments.'],
          ['Simulation omits wind gusts to run faster on classroom laptops.', 'Simplifying assumptions improve speed while potentially reducing real-world accuracy.', 'That faster simulations are always more accurate than detailed models.'],
        ],
        retrieval: [
          'Trace INSERT, APPEND, and REMOVE on a 4-item 1-based AP CSP list.',
          'Explain two software-engineering benefits of parameterized procedures and libraries.',
          'Trace a 5x5 robot grid movement sequence with MOVE_FORWARD and ROTATE_RIGHT.',
          'State both an advantage and a limitation of using computer simulations.',
        ],
        transfer: 'Number AP CSP list slots 1, 2, 3, 4 explicitly above every element before tracing INSERT, REMOVE, or swap operations.',
        check: {
          prompt: 'Starting with pets <- ["ant", "bee", "cat"], a program runs INSERT(pets, 2, "dog"), then APPEND(pets, "elk"), then REMOVE(pets, 3) under Exam Reference Sheet rules. Which item sits at pets[3]?',
          choices: [
            '"bee" shifted forward into the third position',
            '"cat" shifted left after deleting the third slot',
            '"dog" inserted directly into the third slot',
            '"elk" placed at the front by appending',
          ],
          answerIndex: 1,
          rationale: 'Under 1-based AP CSP indexing: INSERT at 2 gives ["ant","dog","bee","cat"]; APPEND gives ["ant","dog","bee","cat","elk"]; REMOVE at 3 deletes "bee", leaving ["ant","dog","cat","elk"] so pets[3] is "cat".',
        },
      },
      {
        heading: 'Linear vs. Binary Search, Polynomial/Exponential Efficiency, Heuristics, and Undecidability',
        content: 'Algorithmic efficiency measures how runtime scales as input size n grows. Linear search checks elements sequentially in any list (up to n checks in the worst case), whereas BINARY SEARCH requires a SORTED list and halves the remaining search space every step—needing at most floor(log2(n)) + 1 comparisons (just 11 checks for 1,024 sorted items!). Algorithms running in constant, logarithmic, linear, or polynomial time (like n^2) run in REASONABLE TIME, whereas exponential (2^n) or factorial (n!) algorithms run in UNREASONABLE TIME for large inputs. For intractable optimization problems (like Traveling Salesperson), programmers use HEURISTICS to find fast "good enough" approximate solutions. Finally, some problems—most famously the Halting Problem—are UNDECIDABLE: NO algorithm can ever exist that correctly solves every possible instance.',
        keyTerms: ['binary search prerequisite (sorted)', 'reasonable (polynomial) time', 'unreasonable (exponential) time', 'heuristic solution', 'undecidable problem'],
        examples: [
          'Searching 1,024 sorted IDs takes at most 11 checks via binary search versus 1,024 checks via linear search.',
          'Comparing n^2 (100 steps at n=10) versus 2^n (1,024 steps at n=10) illustrates why polynomial time remains tractable while exponential explodes.',
          'A GPS app applies a heuristic to pick a near-optimal delivery route across 60 stops in milliseconds instead of checking 60! permutations.',
        ],
        nonExamples: [
          'Binary search CANNOT be used reliably on an UNSORTED list—halving an unsorted list can discard the target!',
          'An UNDECIDABLE problem is NOT merely slow or unsolved yet—it is mathematically proven impossible for ANY algorithm to decide all inputs.',
          'A heuristic does NOT guarantee the absolute mathematically optimal answer; it trades guaranteed optimality for practical speed.',
        ],
        misconception: 'Students often confuse an UNREASONABLE-TIME problem (solvable in principle via slow exponential search, approximated by heuristics) with an UNDECIDABLE problem (mathematically impossible for ANY algorithm to solve across all inputs).',
        dataRows: [
          ['List of 100 unsorted student scores needs to locate score 88.', 'Binary search fails on unsorted lists -> use linear search (up to 100 checks) or sort first.', 'That binary search always finds 88 in 7 steps on unsorted data.'],
          ['Algorithm takes 2^n steps; increasing n from 20 to 22 quadruples runtime.', 'Exponential runtime runs in unreasonable time -> consider a fast heuristic.', 'That the problem is mathematically undecidable.'],
          ['Can a single checker decide for EVERY possible program and input whether it loops forever?', 'This is the Halting Problem—proven undecidable for all inputs.', 'That faster quantum or supercomputer hardware will solve it universally.'],
        ],
        retrieval: [
          'State the mandatory precondition for binary search and compute max checks for n = 100 and n = 1,024.',
          'Distinguish reasonable-time (polynomial) from unreasonable-time (exponential/factorial) growth.',
          'Explain when a programmer chooses a heuristic and what trade-off it introduces.',
          'Contrast an intractable unreasonable-time problem with an undecidable problem.',
        ],
        transfer: 'Verify the 3-tier complexity ladder: Polynomial (reasonable, exact) -> Exponential/Factorial (unreasonable, use heuristics) -> Undecidable (no universal algorithm can exist).',
        check: {
          prompt: 'When an exact optimization algorithm requires factorial time (n!) across sixty delivery addresses, why do routing platforms deploy an approximate shortcut instead?',
          choices: [
            'Exact algorithms fail to work whenever list indices begin at one',
            'Heuristics deliver practical fast routes when exhaustive search is intractable',
            'Factorial problems are proven undecidable for every possible input size',
            'Shortcuts guarantee mathematically shorter paths than checking all permutations',
          ],
          answerIndex: 1,
          rationale: 'When exact exhaustive algorithms run in unreasonable time (exponential or factorial), heuristics provide fast, reasonably good approximate solutions in practical time.',
        },
      },
    ],
  },
  {
    unit: 4,
    summary: 'The Internet operates as a decentralized packet-switched network of networks built on open layered protocols (IP, TCP/UDP, DNS, HTTP), engineered for redundancy and fault tolerance while parallel and distributed systems accelerate computation within sequential bottlenecks.',
    objective: 'Trace packet routing and protocol layers (IP, TCP/UDP, DNS, HTTP), evaluate fault tolerance in network graphs, and calculate parallel computing speedup.',
    sections: [
      {
        heading: 'Internet Architecture: Packets, Routing, IP, TCP/UDP, DNS, and HTTP',
        content: 'The Internet is a global network of networks governed by open, non-proprietary protocols (allowing hardware from any vendor to interoperate seamlessly). Large messages are split into small PACKETS carrying headers (source/destination IP addresses, packet sequence number) and payload; routers forward packets dynamically along independent paths, and packets may arrive out of order. IP (IPv4 32-bit vs. IPv6 128-bit addressing) handles addressing and routing; TCP guarantees reliable, ordered delivery via acknowledgments and retransmissions, whereas UDP sacrifices guaranteed order for ultra-low latency (live video/gaming); DNS translates human domain names into IP addresses hierarchically; and HTTP/HTTPS governs World Wide Web requests (note: the Web is an application running ON TOP of the Internet, not the Internet itself).',
        keyTerms: ['packet switching', 'IPv4 vs. IPv6', 'TCP vs. UDP', 'DNS hierarchy', 'open protocols and HTTP'],
        examples: [
          'A 5 MB image splits into numbered packets that take separate routes across congested routers and reassemble accurately via TCP.',
          'Typing example.org queries a DNS resolver to look up the server numeric IP address before opening a connection.',
          'Live multiplayer voice chat uses UDP so one dropped audio packet does not stall the entire real-time stream waiting for retransmission.',
        ],
        nonExamples: [
          'The World Wide Web (HTTP/HTML webpages) is NOT the entire Internet—email, gaming, and file transfer also run over the Internet.',
          'Packets from one single webpage do NOT all travel along a single locked circuit—routing is dynamic.',
          'IPv4 ran low on 32-bit addresses (~4.3 billion), motivating 128-bit IPv6—NOT because IPv4 lacked encryption.',
        ],
        misconception: 'Students frequently conflate the World Wide Web with the Internet or assume TCP/IP sends an entire file unbroken along one dedicated wire; the Internet is the underlying packet-switched infrastructure, and packets route dynamically.',
        dataRows: [
          ['Packet 3 arrives before Packet 2 at the receiving laptop during file download.', 'TCP inspects sequence numbers, reorders packets, and requests missing ones.', 'That the Internet failed because packets must arrive in strict send order.'],
          ['IoT devices exhaust 32-bit IPv4 addresses across global networks.', '128-bit IPv6 vastly expands unique IP address space for scalability.', 'That IPv6 replaces DNS so humans must memorize numeric addresses.'],
          ['Browser displays a webpage using HTTPS over TCP/IP.', 'Layered abstraction lets HTTP rely on TCP/IP without knowing physical fiber cables.', 'That the World Wide Web and the physical Internet are identical layers.'],
        ],
        retrieval: [
          'Explain the role of IP, TCP, UDP, DNS, and HTTP across the Internet protocol stack.',
          'Contrast TCP reliability with UDP low-latency trade-offs.',
          'Explain why transitioning from 32-bit IPv4 to 128-bit IPv6 supports Internet scalability.',
          'Distinguish the World Wide Web from the underlying Internet.',
        ],
        transfer: 'Match every protocol question to its exact layer job: Address/Route = IP; Reliable order = TCP; Fast real-time = UDP; Name-to-IP = DNS; Web pages = HTTP.',
        check: {
          prompt: 'During a live online multiplayer match, engineers prioritize instant position updates over pausing gameplay to retransmit a single dropped frame. Which transport protocol matches that goal?',
          choices: [
            'DNS because it converts server hostnames into numeric addresses',
            'UDP because it delivers fast low-latency packets without retransmission waits',
            'HTTP because it formats browser hyperlinks and webpage stylesheets',
            'IPv6 because it guarantees ordered reassembly of every lost frame',
          ],
          answerIndex: 1,
          rationale: 'UDP sends packets rapidly without acknowledgments or retransmission delays, making it ideal for real-time gaming and live streaming where low latency outweighs recovering a dropped packet.',
        },
      },
      {
        heading: 'Redundancy, Scalability, and Fault-Tolerant Network Topologies',
        content: 'Fault tolerance is a network ability to continue operating smoothly even when individual routers or physical cables fail. The Internet achieves fault tolerance through REDUNDANCY—building multiple independent paths between communicating devices. On a network topology graph, test fault tolerance by counting the MINIMUM number of link or node failures needed to disconnect any two devices: a single-line bus or star topology has a single point of failure (NOT fault-tolerant), whereas a ring or mesh where every node has at least two independent paths survives any single link failure. Redundancy increases resilience at the trade-off of higher hardware, cabling, and maintenance costs.',
        keyTerms: ['fault tolerance', 'redundancy', 'single point of failure', 'mesh vs. star topology', 'scalability'],
        examples: [
          'In a 5-node ring network where every node connects to two neighbors, breaking any 1 link still leaves a working path around the ring, so disconnecting requires at least 2 link failures.',
          'Adding a redundant backup bridge link between two cluster hubs eliminates a single point of failure.',
          'Open standards and hierarchical DNS/IP addressing give the Internet scalability to onboard billions of new devices without redesigning core protocols.',
        ],
        nonExamples: [
          'Having many total cables does NOT guarantee fault tolerance if one critical bridge router connects two halves of the network (a single point of failure).',
          'Redundancy does NOT automatically speed up every single message—its chief purpose is reliability when components fail.',
          'Removing a leaf node with degree 1 does not disconnect the remaining core, whereas cutting its sole cable isolates that leaf immediately.',
        ],
        misconception: 'Students often count total edges in a graph to judge fault tolerance instead of hunting for the weakest bottleneck—one single bridge link or degree-1 node creates a single point of failure!',
        dataRows: [
          ['Hub A connects to 4 clients in a star topology with no direct links among clients.', 'Failure of Hub A disconnects all 4 clients -> single point of failure (not fault-tolerant).', 'That 4 cables make the star topology fault-tolerant against hub failure.'],
          ['5-router ring links R1-R2-R3-R4-R5-R1 with no cross-links.', 'Any single cable cut still leaves an alternate path; at least 2 cuts are required to split the ring.', 'That cutting 1 cable disconnects R1 from R2 permanently.'],
          ['Two 4-node meshes connect to each other through only one undersea cable.', 'That single cable is a bottleneck; cutting it partitions the two meshes immediately.', 'That high density inside each half protects the cross-ocean connection.'],
        ],
        retrieval: [
          'Define fault tolerance and explain how redundancy creates it.',
          'Find the minimum number of link removals needed to disconnect a ring versus a star topology.',
          'Explain the engineering cost trade-off of adding redundant paths.',
          'Explain what makes the Internet scalable as billions of devices join.',
        ],
        transfer: 'To test fault tolerance on ANY network diagram, hunt immediately for degree-1 nodes and single bridge edges; if one failure splits the graph, it is NOT fault-tolerant.',
        check: {
          prompt: 'Five regional data centers are wired in a closed loop (A-B-C-D-E-A) with no diagonal links. What is the minimum number of simultaneous cable breaks needed to isolate at least one center from the others?',
          choices: [
            'One cable break because loops contain no alternate pathways',
            'Two cable breaks because any single cut leaves a continuous alternate path',
            'Four cable breaks because every center touches four separate cables',
            'Five cable breaks because all links must fail to halt communication',
          ],
          answerIndex: 1,
          rationale: 'In a closed ring where every node has degree 2, breaking any single link leaves traffic routing cleanly the other way around the loop, so at least 2 simultaneous breaks are required to disconnect the graph.',
        },
      },
      {
        heading: 'Sequential, Parallel, and Distributed Computing Speedup Models',
        content: 'In SEQUENTIAL computing, tasks execute one after another on a single processor (total time = sum of all task durations). In PARALLEL computing, independent tasks run simultaneously across multiple processors on one machine—total execution time equals the MAXIMUM completion time among all processors (plus any non-parallelizable sequential overhead). Speedup equals Sequential Time divided by Parallel Time. Because some steps depend on earlier results (sequential portion), adding infinite processors hits a speedup ceiling dictated by the longest dependent chain or largest indivisible task. DISTRIBUTED computing extends parallelism across multiple networked computers (such as cloud clusters or citizen-science folding projects) to tackle massive workloads exceeding any single machine memory or CPU.',
        keyTerms: ['sequential computing', 'parallel computing', 'speedup ratio', 'sequential bottleneck', 'distributed computing'],
        examples: [
          'Four independent tasks taking 30s, 25s, 20s, and 15s take 90s sequentially; on 2 processors ({30,15}=45s and {25,20}=45s), parallel time is 45s and speedup is 90/45 = 2.0.',
          'With tasks 60s, 30s, 20s, and 10s (sequential 120s), even with 3 or 10 processors, the single 60s indivisible task caps minimum parallel time at 60s (max speedup = 120/60 = 2.0).',
          'Distributed cloud clusters process petabytes of climate-model data by dividing regions across thousands of networked servers.',
        ],
        nonExamples: [
          'Doubling from 2 processors to 4 processors does NOT always double speedup if a long sequential task dominates total time.',
          'Parallel execution time is the MAXIMUM processor finish time, NOT the average or sum across processors.',
          'Two steps where Step B requires the output of Step A CANNOT run in parallel—they must run sequentially.',
        ],
        misconception: 'Students frequently divide sequential time blindly by processor count (e.g., 120s / 4 = 30s) even when a single 60-second indivisible task prevents parallel completion in less than 60 seconds!',
        dataRows: [
          ['Independent tasks: 30s, 25s, 20s, 15s assigned to 2 processors.', 'Sequential = 90s; optimal 2-processor split = 45s and 45s -> speedup = 90 / 45 = 2.0.', 'That 2-processor time equals 30 + 25 = 55s regardless of scheduling.'],
          ['Independent tasks: 60s, 30s, 20s, 10s run on 4 processors.', 'Single 60s task bounds completion at 60s -> speedup = 120 / 60 = 2.0 (not 4.0).', 'That 4 processors always yield a 4x speedup (30s).'],
          ['Step 2 requires sorted results produced by Step 1 before starting.', 'Data dependency forces sequential execution of Step 1 before Step 2.', 'That parallel hardware removes logical data dependencies automatically.'],
        ],
        retrieval: [
          'Compute sequential time, optimal 2-processor parallel time, and speedup for tasks [30, 25, 20, 15].',
          'Explain why adding extra processors eventually stops improving speedup.',
          'Distinguish parallel computing (multiple cores on one system) from distributed computing (multiple networked computers).',
          'Identify when two program tasks can run in parallel versus when they must stay sequential.',
        ],
        transfer: 'On every parallel-speedup item, check two lower bounds: (1) Total Time / Processors AND (2) Longest Single Task (plus any sequential step); parallel time can NEVER beat the larger of those two!',
        check: {
          prompt: 'Four independent jobs require 60s, 30s, 20s, and 10s sequentially (120s total) and cannot be split internally. What is the maximum speedup achievable when running them across three processors?',
          choices: [
            '3.0 because three processors finish the workload in forty seconds',
            '2.0 because the 60-second job caps completion at sixty seconds',
            '4.0 because four separate jobs divide cleanly across machines',
            '1.0 because independent jobs execute sequentially one by one',
          ],
          answerIndex: 1,
          rationale: 'Sequential time is 120s; placing the 60s job on Processor 1, 30s+20s (50s) on Processor 2, and 10s on Processor 3 finishes in max(60, 50, 10) = 60s, giving max speedup 120 / 60 = 2.0.',
        },
      },
    ],
  },
  {
    unit: 5,
    summary: 'Computing innovations create both transformative benefits and unintended harms across equity, algorithmic bias, crowdsourcing, intellectual property, privacy, and cybersecurity—demanding ethical design, MFA, and strong encryption.',
    objective: 'Evaluate beneficial vs. harmful effects, digital divide and bias drivers, Creative Commons licensing, PII risks, and symmetric vs. public-key encryption and phishing defenses.',
    sections: [
      {
        heading: 'Beneficial and Unintended Effects, Digital Divide, and Algorithmic Bias',
        content: 'Every major computing innovation can generate unintended consequences alongside intended benefits—social messaging connects families globally yet also enables rapid misinformation; facial recognition speeds airport boarding yet raises surveillance and accuracy concerns. The DIGITAL DIVIDE refers to unequal access to computing devices, broadband internet, and digital literacy driven by socioeconomic, geographic (rural vs. urban), and demographic factors. COMPUTING BIAS occurs when human prejudices, skewed training datasets, or unrepresentative testing populations get encoded directly into software or machine-learning models—for instance, voice assistants trained predominantly on one dialect failing other speakers.',
        keyTerms: ['unintended consequences', 'digital divide', 'computing bias', 'training-data representation', 'accessibility equity'],
        examples: [
          'A hiring screener trained on decades of historically skewed resumes reproduces past gender bias automatically.',
          'Providing public library Wi-Fi hotspots and subsidized rural fiber directly narrows the geographic digital divide.',
          'Testing medical pulse-oximeter software across diverse skin tones detects accuracy disparities before clinical deployment.',
        ],
        nonExamples: [
          'An algorithm written in objective math is NOT automatically free of bias—biased training data produces biased outputs.',
          'The digital divide is NOT limited to developing countries—rural and low-income urban households inside wealthy nations also face broadband gaps.',
          'Blocking every new technology is not the only ethical response; inclusive datasets, audits, and policy guardrails mitigate harm.',
        ],
        misconception: 'Students often assume computers are mathematically neutral and cannot exhibit bias; in reality, algorithms inherit and amplify biases present in historical training data and developer assumptions.',
        dataRows: [
          ['Voice-recognition model trained 95% on one regional accent struggles on others.', 'Unrepresentative training data creates computing bias across speaker groups.', 'That the microphone hardware suffers a binary overflow error.'],
          ['School shifts all homework online without providing home laptops or Wi-Fi.', 'Policy widens the socioeconomic digital divide for unconnected households.', 'That digital divide issues exist only outside industrialized nations.'],
          ['Fitness tracker app improves exercise habits yet inadvertently leaks jogging paths.', 'Single innovation creates both beneficial health effects and unintended privacy harm.', 'That an innovation must be classified strictly as 100% beneficial or 100% harmful.'],
        ],
        retrieval: [
          'Explain how one single computing innovation can generate both beneficial and harmful effects.',
          'Identify three root factors driving the digital divide and two concrete interventions to narrow it.',
          'Explain how biased training data creates algorithmic bias even without malicious programmer intent.',
          'Explain why diverse testing groups help reduce computing bias.',
        ],
        transfer: 'Whenever an ethics item mentions an AI or automated scoring tool performing poorly on one demographic group, look first for unrepresentative training data or missing developer testing.',
        check: {
          prompt: 'A speech-to-text dictation tool achieves 97% accuracy on speakers from one metropolitan region yet drops to 74% accuracy on speakers with other regional accents. What root cause best explains this gap?',
          choices: [
            'Insufficient 128-bit IPv6 addresses across rural voice servers',
            'Skewed training samples that underrepresented diverse vocal dialects',
            'Strict Creative Commons attribution clauses blocking microphone access',
            'Lossless ZIP compression scrambling spoken syllables randomly',
          ],
          answerIndex: 1,
          rationale: 'Computing bias commonly stems from training datasets that overrepresent one demographic or linguistic group while underrepresenting others, producing uneven real-world accuracy.',
        },
      },
      {
        heading: 'Crowdsourcing, Citizen Science, Open Access, Copyright, and Creative Commons',
        content: 'CROWDSOURCING leverages large groups of internet participants to gather data, fund ventures, or solve problems at a scale impossible for one small team—including CITIZEN SCIENCE projects where volunteers classify galaxies or log local bird migrations. Legally and ethically, digital material is protected by COPYRIGHT automatically upon creation, forbidding unauthorized copying or redistribution. CREATIVE COMMONS (CC) licenses let creators grant explicit public permissions (such as attribution BY, non-commercial NC, share-alike SA) while retaining copyright; OPEN-SOURCE software shares source code publicly for collaborative auditing and improvement; and OPEN ACCESS shares scholarly research freely without paywalls.',
        keyTerms: ['crowdsourcing', 'citizen science', 'copyright', 'Creative Commons', 'open-source software'],
        examples: [
          'Drivers running a navigation app automatically crowdsource real-time highway traffic speeds and hazard alerts.',
          'A photographer releases field images under CC-BY so students may reuse them freely in school projects simply by crediting the author.',
          'Open-source security libraries allow independent engineers worldwide to inspect code and patch vulnerabilities quickly.',
        ],
        nonExamples: [
          'Finding an image freely viewable on a public website does NOT mean it is copyright-free or legal to copy without permission.',
          'Creative Commons does NOT abolish copyright—it uses copyright law to specify clear sharing permissions.',
          'Using open-source code still requires honoring its license terms (such as attribution or share-alike clauses).',
        ],
        misconception: 'A common student misconception is assuming any freely accessible image or code snippet on the public web is in the public domain; copyright applies automatically unless explicitly licensed (e.g., Creative Commons) or public domain.',
        dataRows: [
          ['50,000 volunteers tag migratory monarch butterfly sightings via a phone app.', 'Citizen science crowdsourcing gathers continent-wide data far beyond one lab capacity.', 'That volunteers must hold computer science degrees to contribute data.'],
          ['Developer copies a Creative Commons CC-BY-NC icon pack into a paid commercial app.', 'Violates the NC (Non-Commercial) license condition despite giving author credit.', 'That Creative Commons permits unrestricted commercial use on every license.'],
          ['Student copies a photographer uncredited blog photo into a published game.', 'Public web visibility does not remove copyright protection -> copyright infringement.', 'That downloading any image from a browser makes it public domain.'],
        ],
        retrieval: [
          'Give two examples of crowdsourcing and one example of citizen science.',
          'Explain how Creative Commons licenses work alongside copyright rather than replacing it.',
          'Contrast open-source software with proprietary closed-source software.',
          'Explain why copying uncredited web media violates legal and ethical standards.',
        ],
        transfer: 'Check the exact permission boundary on every IP item: Copyright default = all rights reserved; Creative Commons = creator-specified permissions (respect BY/NC/SA); Open Source = inspectable/reusable under license.',
        check: {
          prompt: 'An ecologist launches a free phone app inviting thousands of backyard volunteers across North America to photograph and log local firefly populations each summer. Which collaborative model is this?',
          choices: [
            'Asymmetric public-key certificate validation',
            'Citizen science utilizing internet crowdsourcing',
            'Proprietary closed-source digital rights management',
            'Sequential single-processor task scheduling',
          ],
          answerIndex: 1,
          rationale: 'Inviting distributed volunteers to contribute scientific observations via internet-connected devices exemplifies citizen science—a prominent application of crowdsourcing.',
        },
      },
      {
        heading: 'PII Privacy, MFA, Symmetric vs. Public-Key Encryption, Certificates, and Phishing',
        content: 'Personally Identifiable Information (PII)—such as full name, Social Security number, home address, biometrics, or medical records—can identify an individual directly or when combined with search history, cookies, and location trails. Strong security relies on layered defenses: MULTIFACTOR AUTHENTICATION (MFA) combines at least two independent factors (something you know like a password, something you have like a phone token, or something you are like a fingerprint). ENCRYPTION scrambles plaintext into ciphertext: SYMMETRIC encryption uses ONE shared secret key to encrypt and decrypt (fast, yet risky to share the key), whereas PUBLIC-KEY (asymmetric) encryption uses a mathematically linked pair—a PUBLIC key shared openly to encrypt and a PRIVATE key kept strictly secret to decrypt! Digital Certificates issued by trusted Certificate Authorities (CAs) verify website identities over HTTPS. Even strong encryption cannot stop social engineering like PHISHING (deceptive emails tricking users into surrendering credentials), keylogging malware, or rogue Wi-Fi access points.',
        keyTerms: ['personally identifiable information (PII)', 'multifactor authentication (MFA)', 'symmetric vs. public-key encryption', 'Certificate Authority (CA)', 'phishing and malware'],
        examples: [
          'To send Alice a secret message using public-key encryption, Bob encrypts with Alice PUBLIC key, and ONLY Alice can decrypt it with Alice PRIVATE key.',
          'Logging in with both a strong passphrase (know) and a hardware security key tap (have) implements MFA.',
          'A fake bank email warning "Click here within 1 hour to prevent account lock" is a phishing attack targeting human trust rather than breaking encryption.',
        ],
        nonExamples: [
          'Asking a user for BOTH a password AND a security question ("pet name") is NOT true MFA—both are "something you know"!',
          'Public-key encryption does NOT mean the private key is shared publicly—ONLY the public key is shared.',
          'Strong HTTPS encryption protects data in transit over public Wi-Fi, yet does NOT protect you if you type your password into a fake phishing site.',
        ],
        misconception: 'Two huge AP CSP security traps: (1) thinking password + PIN is MFA (both are knowledge factors—true MFA requires two DIFFERENT categories), and (2) reversing public-key encryption (encrypt with recipient PUBLIC key, decrypt with recipient PRIVATE key!).',
        dataRows: [
          ['Bob encrypts a private contract using Alice PUBLIC key before emailing it.', 'Only Alice matching PRIVATE key can decrypt it, eliminating secret-key handoff risk.', 'That anyone possessing Alice public key can decrypt Bob ciphertext.'],
          ['Website requires a password plus a secret PIN chosen by the user.', 'Both are "something you know" -> single-factor authentication, NOT true MFA.', 'That two knowledge prompts qualify as multifactor authentication.'],
          ['Browser displays valid HTTPS lock verified by a trusted Certificate Authority.', 'Confirms the server identity and encrypts traffic in transit between browser and site.', 'That HTTPS prevents a user from installing malware downloaded willingly.'],
        ],
        retrieval: [
          'List four examples of PII and explain how non-PII data can be combined to re-identify someone.',
          'Name the three authentication factor categories and identify valid versus invalid MFA pairs.',
          'Contrast symmetric encryption with public-key encryption (stating which key encrypts and which decrypts).',
          'Explain the role of Certificate Authorities and how phishing bypasses technical encryption.',
        ],
        transfer: 'Lock in the two ironclad security rules: MFA = two DIFFERENT factor types (know/have/are); Public-Key Confidentiality = encrypt with RECIPIENT PUBLIC key, decrypt with RECIPIENT PRIVATE key.',
        check: {
          prompt: 'Priya wants to email a confidential tax spreadsheet to Marcus over an untrusted public network using asymmetric cryptography so only Marcus can read it. Which key pairing achieves that goal?',
          choices: [
            'Priya encrypts with Marcus private key; Marcus decrypts with Priya public key',
            'Priya encrypts with Marcus public key; Marcus decrypts with his own private key',
            'Priya encrypts with a shared open key; anyone holding that key decrypts it',
            'Priya encrypts with her own public key; Marcus decrypts with his public key',
          ],
          answerIndex: 1,
          rationale: 'In public-key (asymmetric) encryption, anyone can use the recipient published public key to lock a message, while ONLY the recipient secret private key can unlock and read it.',
        },
      },
    ],
  },
];

const CSP_DIAGRAM_SPECS = [
  {
    unitNumber: 1,
    domainId: 'creative-development',
    title: 'Iterative collaborative design, event-driven execution, and four-type error diagnosis',
    nodes: [
      { id: 'collab', label: 'Diverse collaboration, pair programming & user input' },
      { id: 'design', label: 'Iterative incremental prototypes & clear documentation' },
      { id: 'events', label: 'Inputs & event handlers drive program outputs' },
      { id: 'debug', label: 'Boundary tests isolate syntax, logic, run-time, & overflow bugs' },
    ],
    textEquivalent: [
      'Diverse collaborators and pair programmers gather user requirements and uncover edge cases early in development.',
      'Teams build incrementally, documenting procedures and library attributions without affecting runtime speed.',
      'Event-driven programs respond dynamically to tactile, sensor, audio, or file inputs to produce outputs.',
      'Hand tracing and boundary testing distinguish syntax, logic, run-time, and fixed-bit overflow errors.',
    ],
  },
  {
    unitNumber: 2,
    domainId: 'data',
    title: 'Binary abstraction, lossless vs. lossy compression, metadata, and data insights',
    nodes: [
      { id: 'binary', label: 'Bits (2^n capacity), hex shorthand, overflow & round-off' },
      { id: 'compress', label: 'Lossless (exact recovery) vs. Lossy (smaller streaming)' },
      { id: 'clean', label: 'Metadata indexing, standardization, & bias audits' },
      { id: 'insight', label: 'Filtering & visualization (correlation != causation)' },
    ],
    textEquivalent: [
      'All digital artifacts map onto binary bits where n bits represent 2^n values (0 to 2^n - 1), subject to overflow and round-off limits.',
      'Lossless compression preserves bit-for-bit fidelity for text/code, whereas lossy compression sacrifices imperceptible media detail for speed.',
      'Metadata accelerates search while cleaning removes inconsistent entries; larger sample size alone never fixes biased collection.',
      'Programs filter, combine, and visualize cleaned datasets to uncover patterns without leaping from correlation to causation.',
    ],
  },
  {
    unitNumber: 3,
    domainId: 'algorithms-and-programming',
    title: 'AP CSP pseudocode execution, 1-based lists, procedural abstraction, and complexity tiers',
    nodes: [
      { id: 'control', label: 'Sequencing, Booleans, IF/ELSE, & REPEAT UNTIL' },
      { id: 'abstract', label: '1-based Lists (INSERT/REMOVE) & parameterized procedures' },
      { id: 'search', label: 'Linear (unsorted) vs. Binary Search (sorted log2 n)' },
      { id: 'limits', label: 'Polynomial (reasonable) -> Exponential (heuristics) -> Undecidable' },
    ],
    textEquivalent: [
      'Algorithms combine assignment (<-), MOD remainders, Boolean logic, conditionals, and REPEAT UNTIL loops exiting on true.',
      'Data abstraction via 1-based lists and procedural abstraction via parameters/libraries reduce complexity and code duplication.',
      'Linear search handles unsorted lists in O(n), whereas binary search requires sorted order to halve the space in O(log n).',
      'Polynomial algorithms run in reasonable time; exponential/factorial problems invite heuristics; undecidable problems have no universal algorithm.',
    ],
  },
  {
    unitNumber: 4,
    domainId: 'computer-systems-and-networks',
    title: 'Layered packet switching, redundant fault tolerance, and parallel computing speedup',
    nodes: [
      { id: 'packets', label: 'Packet switching over open IPv4/IPv6 dynamic routing' },
      { id: 'protocols', label: 'TCP (reliable order) vs. UDP (fast), DNS, & HTTP/Web' },
      { id: 'fault', label: 'Redundant multi-path topologies eliminate single points of failure' },
      { id: 'parallel', label: 'Parallel/distributed speedup bounded by sequential bottlenecks' },
    ],
    textEquivalent: [
      'Open protocols break messages into numbered packets routed dynamically across interconnected networks using IP addresses.',
      'TCP guarantees reliable ordered delivery, UDP prioritizes real-time low latency, DNS maps names to IPs, and HTTP serves the Web.',
      'Redundant alternate routes allow networks to survive component failures, eliminating single-point-of-failure bottlenecks.',
      'Parallel and distributed processors speed up independent workloads, bounded strictly by sequential dependencies and longest indivisible tasks.',
    ],
  },
  {
    unitNumber: 5,
    domainId: 'impact-of-computing',
    title: 'Digital equity, bias audits, Creative Commons IP, and layered cybersecurity defenses',
    nodes: [
      { id: 'equity', label: 'Intended vs. unintended impacts, digital divide, & data bias' },
      { id: 'sharing', label: 'Crowdsourcing, citizen science, copyright, & Creative Commons' },
      { id: 'crypto', label: 'PII privacy, MFA (2+ factor types), & Public-Key encryption' },
      { id: 'defense', label: 'CA digital certificates + phishing & malware vigilance' },
    ],
    textEquivalent: [
      'Innovations carry both benefits and risks; closing the digital divide and auditing skewed datasets prevent computing bias.',
      'Crowdsourcing and citizen science harness global volunteers while Creative Commons and open-source licenses clarify lawful reuse.',
      'Protecting PII requires true multifactor authentication across distinct factor types plus symmetric or public-key encryption.',
      'Trusted Certificate Authorities authenticate HTTPS servers, while user vigilance guards against social-engineering phishing attacks.',
    ],
  },
];

function buildCspDiagrams(chapters) {
  const edgeLabels = ['drives', 'shapes', 'governs'];
  const diagrams = CSP_DIAGRAM_SPECS.map((spec, index) => {
    const chapter = chapters[index];
    const nodes = spec.nodes.map((node, nodeIndex) => ({
      id: node.id,
      label: node.label,
      detail: spec.textEquivalent[nodeIndex] || node.label,
    }));
    const edges = [0, 1, 2].map((edgeIndex) => ({
      id: `${nodes[edgeIndex].id}-to-${nodes[edgeIndex + 1].id}`,
      from: nodes[edgeIndex].id,
      to: nodes[edgeIndex + 1].id,
      label: edgeLabels[edgeIndex],
    }));
    return {
      id: `ap-csp-flow-${String(spec.unitNumber).padStart(2, '0')}`,
      chapterId: chapter.id,
      domainId: spec.domainId,
      title: spec.title,
      type: 'optional-concept-flow',
      diagramType: 'directed-concept-flow',
      learnerPurpose: `Trace the Big Idea ${spec.unitNumber} computing workflow from foundational abstractions through system behavior to engineering trade-offs.`,
      caption: `An original AP Computer Science Principles Big Idea ${spec.unitNumber} concept flow summarizing ${spec.title.toLowerCase()}.`,
      spec: {
        format: 'alloflow-diagram-v1',
        layout: 'left-to-right',
        nodes,
        edges,
        renderingHints: {
          connectorStyle: 'arrow',
          allowHorizontalScroll: true,
          minimumTextSize: 'user-scalable',
        },
      },
      accessibility: {
        essentialVisualContent: false,
        shortAlt: `Four-step AP CSP Big Idea ${spec.unitNumber} concept flow: ${nodes.map((n) => n.label).join(' -> ')}.`,
        longDescription: `Read from left to right. ${spec.textEquivalent.join(' ')}`,
        textEquivalent: spec.textEquivalent,
        readingOrder: nodes.map((n) => n.id),
        colorIndependent: true,
        shapeIndependentLabels: true,
        fallbackMode: 'ordered-text-equivalent',
        independentReviewStatus: 'pending',
      },
      unscored: true,
      officialItem: false,
      releaseEligible: false,
      reviewStatus: 'source-reviewed-editorial-pass',
      expertReviewStatus: 'pending',
      rights: {
        originalSpecification: true,
        officialFigureReproduced: false,
        sourceFigureReproduced: false,
        thirdPartyArtworkIncluded: false,
      },
    };
  });

  const diagramPlacements = CSP_DIAGRAM_SPECS.map((spec, index) => ({
    id: `ap-csp-placement-${String(spec.unitNumber).padStart(2, '0')}`,
    diagramId: diagrams[index].id,
    chapterId: chapters[index].id,
    sectionId: chapters[index].sections[0].id,
    position: 'after-section-content',
    learnerPurpose: diagrams[index].learnerPurpose,
    fallbackMode: 'diagram-text-equivalent',
    requiredForComprehension: false,
    unscored: true,
    reviewStatus: 'source-reviewed-editorial-pass',
    accessibilityReviewStatus: 'pending-independent-review',
    releaseEligible: false,
  }));

  return { diagrams, diagramPlacements };
}

module.exports = { CSP_CHAPTER_SPECS, CSP_DIAGRAM_SPECS, buildCspDiagrams };
