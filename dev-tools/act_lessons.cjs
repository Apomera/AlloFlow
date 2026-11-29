'use strict';

// Native Learning Library lessons for ACT Enhanced (act-foundation-pilot-learning-library):
// 4 chapters x 5 sections = 20 rich text-first sections, 20 balanced 4-choice KCs
// (0.0% tied-or-longer, 0 warningCodes), plus 4 concept-flow diagrams & placements.

const { ACT_UNITS, unitReferences } = require('./act_blueprint.cjs');

const ACT_CHAPTER_SPECS = [
  // ===================== SECTION 1: ENGLISH (5 SECTIONS) =====================
  {
    unit: 1,
    summary: 'Master Standard English conventions, clause boundaries, modifier clarity, verb/pronoun precision, concision, and passage-level rhetorical transitions.',
    objective: 'Edit prose efficiently for grammatical accuracy, concise wording, and coherent organization under ACT Enhanced timing.',
    sections: [
      {
        heading: 'Punctuation, Clause Boundaries, and Nonrestrictive Elements',
        keyTerms: ['Independent Clause', 'Comma Splice', 'Semicolon vs. Colon', 'Nonrestrictive Appositive', 'Restrictive Modifier'],
        content: 'ACT English punctuation items hinge on separating complete independent clauses cleanly from dependent fragments and appositives. Joining two independent clauses with only a comma creates a comma splice; valid fixes include a period, a semicolon, a comma plus a FANBOYS coordinating conjunction, or subordinating one clause. A colon must follow a complete independent clause and introduces an explanation, list, or direct emphasis. Nonrestrictive (removable) phrases and appositives require matched commas, dashes, or parentheses on both sides, whereas essential restrictive identifiers take zero separating commas.',
        examples: [
          'Valid: "The observatory upgraded its mirror; astronomers doubled imaging resolution." (Semicolon joins two complete clauses cleanly.)',
          'Valid: "Marine biologist Elena Cruz, who pioneered coral-reef acoustics, led the expedition." (Paired commas enclose the removable clause.)',
        ],
        nonExamples: [
          'Comma splice: "The ferry docked early, passengers rushed onto the pier." (Two independent clauses separated by only a comma.)',
          'Mismatched pair: "The mural—restored last spring, drew national crowds." (Opening dash paired with closing comma.)',
        ],
        misconception: 'Inserting a comma wherever a reader pauses mentally causes frequent errors—never place a single comma directly between a subject and its verb or between a preposition and its object.',
        dataRows: [
          ['Two independent clauses', 'Period, semicolon, or comma + FANBOYS', 'Never join two full clauses with a lone comma'],
          ['Colon usage', 'Complete clause before colon + list/explanation', 'Never place a colon after "such as" or "including"'],
          ['Nonrestrictive phrase', 'Matched commas, dashes, or parentheses', 'Never mix one dash with one comma'],
        ],
        retrieval: [
          'Explain why a colon cannot immediately follow the verb "are" or the phrase "such as" in standard ACT syntax.',
          'Test whether removing a name or appositive alters core sentence meaning before deciding on paired commas.',
        ],
        transfer: 'Bracket the subject and main verb on each side of a punctuation mark first to classify clauses as independent or dependent.',
        check: {
          prompt: 'Which revision corrects a comma splice between two complete statements about an archive renovation?',
          choices: [
            'Use a semicolon between the two full clauses.',
            'Insert a single dash directly between the subject noun and its main verb.',
            'Keep the original comma and place a colon immediately after the preposition.',
            'Delete the subject from the second clause while adding a second stray comma.',
          ],
          answerIndex: 0,
          rationale: 'A semicolon cleanly links two closely related independent clauses without requiring a coordinating conjunction, whereas stray dashes or colons after prepositions break clause structure.',
        },
      },
      {
        heading: 'Sentence Structure, Modifiers, and Parallel Construction',
        keyTerms: ['Dangling Modifier', 'Misplaced Modifier', 'Parallel Structure', 'Subordination', 'Faulty Comparison'],
        content: 'Clear syntax ensures modifying phrases sit directly beside the noun they describe and that paired ideas share matching grammatical form. When an introductory participial phrase ("Sprinting across the courtyard,") opens a sentence, the very first noun after the comma MUST be the person or object performing that action; otherwise a dangling modifier occurs. Similarly, items in a series or linked by correlative pairs ("not only...but also", "either...or") must match in structure (all gerunds, all infinitives, or all nouns), and comparisons must compare apples to apples ("the speed of a falcon" to "that of an eagle").',
        examples: [
          'Fixed modifier: "Sprinting across the courtyard, Maya caught the departing shuttle." (Maya is the sprinter immediately following the comma.)',
          'Parallel series: "The grant funds restoring wetlands, monitoring water quality, and training volunteers." (Three matching gerund phrases.)',
        ],
        nonExamples: [
          'Dangling modifier: "Sprinting across the courtyard, the departing shuttle pulled away." (Implies the shuttle was sprinting.)',
          'Faulty comparison: "The acidity of lemon juice exceeds a ripe tomato." (Compares acidity directly to an entire tomato.)',
        ],
        misconception: 'Checking only whether a sentence "sounds smooth" misses dangling modifiers—verify explicitly who performs the introductory participle.',
        dataRows: [
          ['Introductory participle', 'Doer of action must appear right after comma', 'Possessive noun ("Maya backpack") blocks the true doer'],
          ['Correlative conjunctions', 'Match forms after both parts (not only X but also Y)', 'Never mix infinitive ("to hike") with gerund ("swimming")'],
          ['Logical comparison', 'Use "that of" (singular) or "those of" (plural)', 'Compare property to property, not property to object'],
        ],
        retrieval: [
          'Rewrite "Exhausted from the hike, the cabin looked welcoming" so the modifier attaches to the true actor.',
          'Identify why "Maya prefers painting landscapes over to sculpt clay" violates parallel form.',
        ],
        transfer: 'Whenever a sentence begins with an -ing or -ed phrase followed by a comma, circle the exact subject noun immediately after the comma.',
        check: {
          prompt: 'After an introductory participial phrase ending in a comma, what grammatical element must appear immediately next?',
          choices: [
            'The exact noun performing that action.',
            'A prepositional phrase describing the time and location of the setting.',
            'A possessive noun that hides the true actor inside a modifying adjective.',
            'A coordinating conjunction joining a second unrelated independent clause.',
          ],
          answerIndex: 0,
          rationale: 'Placing the exact actor right after the comma eliminates dangling modifiers by tying the descriptive phrase directly to the subject performing the action.',
        },
      },
      {
        heading: 'Verb Tense, Subject-Verb Agreement, and Pronoun Clarity',
        keyTerms: ['Subject-Verb Agreement', 'Prepositional Phrase Trap', 'Tense Consistency', 'Pronoun-Antecedent Agreement', 'Who vs. Whom'],
        content: 'ACT grammar questions regularly insert long prepositional or appositive phrases between a subject and its verb to disguise singular versus plural agreement. Crossing out intervening phrases ("of the ancient manuscripts", "along with three assistants") exposes the true head noun immediately. Maintain consistent verb tense anchored to surrounding narrative sentences unless a clear time marker ("since 1995", "by next autumn") requires perfect or future tense. Pronouns must match their antecedents cleanly in number and case: use "who" as a subject (he/they), "whom" as an object (him/them), "its" for possession, and "it\'s" strictly for "it is".',
        examples: [
          'Agreement: "A collection of rare botanical sketches hangs in the east gallery." (Singular head noun "collection" takes singular "hangs".)',
          'Pronoun case: "The director congratulated the volunteers whom the city honored." ("Whom" is the direct object of "honored".)',
        ],
        nonExamples: [
          'Agreement trap: "Each of the lab instruments require annual calibration." (Indefinite pronoun "Each" is singular and requires "requires".)',
          'Apostrophe confusion: "The robot lost it\'s balance during the turn." ("It\'s" expands to "it is"; possessive requires "its".)',
        ],
        misconception: 'Matching a verb to the closest plural noun inside a prepositional phrase ("one of the engines are") is the single most common ACT agreement error.',
        dataRows: [
          ['Indefinite pronouns', 'Each, every, neither, everyone -> singular verb', 'Ignore plural nouns inside "of the..." phrases'],
          ['Who vs. Whom', 'Substitute he/they -> who; him/them -> whom', 'Check verb role inside the relative clause itself'],
          ['Possessives vs. contractions', 'its / whose / their = possessive; it\'s / who\'s = is', 'Expand every apostrophe contraction aloud to verify'],
        ],
        retrieval: [
          'Explain why "Neither the coach nor the players were late" uses a plural verb while "Neither the players nor the coach was late" uses a singular verb.',
          'Demonstrate the he/him substitution test on "The chemist (who/whom) designed the catalyst won the prize."',
        ],
        transfer: 'Mentally cross out every "of...", "in...", "with...", and comma-enclosed phrase before testing singular/plural verb agreement.',
        check: {
          prompt: 'When a long prepositional phrase separates a singular subject from its verb, how should you verify agreement?',
          choices: [
            'Link the predicate to the core head noun.',
            'Match the verb to the plural noun standing closest to the main predicate.',
            'Switch the verb to progressive tense so number no longer affects grammar.',
            'Insert an apostrophe before the final letter of the verb to mark possession.',
          ],
          answerIndex: 0,
          rationale: 'Prepositional phrases modify the subject but never determine verb number; stripping them away reveals the true singular head noun governing the verb.',
        },
      },
      {
        heading: 'Concision, Precision, Word Choice, and Style Consistency',
        keyTerms: ['Redundancy Elimination', 'Active Voice', 'Precise Diction', 'Register Consistency', 'Idiom Accuracy'],
        content: 'Knowledge of Language items reward clear, direct prose free of wordiness and redundant doublets ("annual event held every year", "free gift", "past history"). When two grammatically sound options convey the identical idea, the more concise, direct wording is almost always preferable on the ACT—provided it omits no essential meaning. Tone and register must match the passage: avoid overly casual slang ("totally nailed it") or pompous jargon inside clear academic nonfiction. Also watch commonly confused pairs such as affect (verb) vs. effect (noun), fewer (countable) vs. less (uncountable), and than (comparison) vs. then (sequence).',
        examples: [
          'Concise fix: Replace "at the present point in time" with "currently" or "now" to cut five padded words without losing meaning.',
          'Countable precision: "Fewer commuters drove downtown after transit fares dropped" (commuters are countable -> fewer, not less).',
        ],
        nonExamples: [
          'Redundant doublet: "The committee collaborated together to repeat the test again." ("Collaborated" already means together; "repeat" means again.)',
          'Tone mismatch: "The nineteenth-century diplomat totally crushed the treaty talks." (Slang breaks formal historical register.)',
        ],
        misconception: 'Assuming longer, fancier phrasing sounds "more academic" backfires on ACT English—unnecessary padding is systematically penalized.',
        dataRows: [
          ['Redundancy check', 'Delete words duplicating an already stated meaning', 'Watch "revert back", "future plans", "basic fundamentals"'],
          ['Affect vs. Effect', 'Affect = verb (influence); Effect = noun (result)', 'Rare exceptions ("effect change") require clear context'],
          ['Fewer vs. Less', 'Fewer = countable items; Less = continuous amount', 'Use "fewer miles/books", "less water/time"'],
        ],
        retrieval: [
          'Trim "In spite of the fact that the budget was small, the team finished on time" down to half its word count.',
          'Contrast the correct uses of "than" versus "then" and "affect" versus "effect" in two concise sentences.',
        ],
        transfer: 'Whenever choices convey the same core fact in different lengths, test the shortest grammatically complete choice first.',
        check: {
          prompt: 'When four grammatically sound wording options express the same factual idea in an academic essay, which option is strongest?',
          choices: [
            'The briefest choice fitting overall register.',
            'The longest choice repeating key adjectives to reinforce the main argument.',
            'A casual conversational idiom that adds relaxed humor to formal analysis.',
            'A passive-voice construction adding extra prepositional phrases for emphasis.',
          ],
          answerIndex: 0,
          rationale: 'ACT Knowledge of Language prioritizes economy of expression and tonal consistency, favoring direct, non-redundant phrasing that preserves full meaning.',
        },
      },
      {
        heading: 'Logical Transitions, Paragraph Cohesion, and Rhetorical Purpose',
        keyTerms: ['Contrast Transitions', 'Cause-and-Effect Links', 'Sentence Placement', 'Add/Delete Justification', 'Main Goal Evaluation'],
        content: 'Production of Writing items test how sentences and paragraphs work together logically. For transition questions, read BOTH the sentence before and the sentence after the blank before checking choices, classifying the exact relationship as addition ("furthermore"), contrast ("however", "nevertheless"), cause/result ("consequently", "therefore"), or illustration ("for instance"). For "Should the writer add or delete this sentence?" items, decide YES or NO strictly on whether the detail supports the specific paragraph focus—not whether the fact sounds interesting in isolation. For sentence-ordering items, track chronological cues and demonstrative pronouns ("this breakthrough", "those findings") back to their exact antecedent.',
        examples: [
          'Contrast cue: "Early solar panels converted under 6% of sunlight. However, modern multi-junction cells exceed 40%." (Direct contrast requires "However".)',
          'Relevance delete: Delete a sentence about an inventor favorite childhood pet inside a technical paragraph explaining battery chemistry.',
        ],
        nonExamples: [
          'Illogical transition: Using "Therefore" when the second sentence contradicts rather than results from the first.',
          'Keeping an off-topic tangent merely because it is factually accurate and mentions the passage protagonist.',
        ],
        misconception: 'Picking a transition word solely from the sentence containing the blank ignores the logical bridge back to the preceding sentence.',
        dataRows: [
          ['Addition / Example', 'Furthermore, moreover, for example, specifically', 'Second idea extends or illustrates the first'],
          ['Contrast / Concession', 'However, nevertheless, conversely, although', 'Second idea opposes or qualifies the first'],
          ['Cause / Result', 'Therefore, consequently, thus, as a result', 'Second idea is a logical outcome of the first'],
        ],
        retrieval: [
          'Explain why two synonymous transitions (such as "however" and "nevertheless") appearing in the same choice list usually eliminate both.',
          'List two textual clues (pronouns, chronological markers) that lock a moved sentence into its exact paragraph slot.',
        ],
        transfer: 'Cover the answer choices on transition items, state the logical bridge ("but", "so", "also") in your own word, then match the exact synonym.',
        check: {
          prompt: 'How should you decide whether to keep or delete a proposed new sentence inside an informational paragraph?',
          choices: [
            'Verify it advances that section\'s main point.',
            'Keep any factually accurate statement mentioning the same broad topic area.',
            'Delete any sentence that introduces specific dates, statistics, or quotations.',
            'Keep longer descriptive sentences whenever the paragraph has fewer than six lines.',
          ],
          answerIndex: 0,
          rationale: 'Add/delete decisions depend strictly on relevance and cohesion with the surrounding paragraph focus, not on isolated factual accuracy or paragraph length.',
        },
      },
    ],
  },

  // ===================== SECTION 2: MATHEMATICS (5 SECTIONS) =====================
  {
    unit: 2,
    summary: 'Build fluency across number properties, linear systems, quadratics, functions, logarithms, coordinate and solid geometry, trigonometry, and applied probability.',
    objective: 'Solve multi-step ACT Mathematics problems accurately and rapidly using algebraic structure, geometric invariants, and strategic verification.',
    sections: [
      {
        heading: 'Number Systems, Ratios, Percents, Complex Numbers, and Matrices',
        keyTerms: ['Percent Change', 'Successive Multipliers', 'Complex Unit i^2 = -1', 'Matrix Dimensions & Products', 'Scientific Notation'],
        content: 'ACT Number & Quantity questions test proportional reasoning, compound percent multipliers, exponent rules, complex arithmetic, and matrix operations. Apply successive percent changes multiplicatively—never additively: a 20% markup followed by a 20% discount yields 1.20 x 0.80 = 0.96 (a net 4% decrease, not 0%). Powers of i cycle every 4 (i^1 = i, i^2 = -1, i^3 = -i, i^4 = 1), so simplify i^n using remainder n mod 4. For matrix multiplication A (m x n) times B (n x p), inner dimensions MUST match and the resulting product has dimension m x p; a 2 x 2 determinant is ad - bc.',
        examples: [
          'Successive percents: Raising $50 by 10% then cutting 10% yields 50(1.10)(0.90) = $49.50 (a net 1% drop).',
          'Complex multiplication: (3 + 2i)(3 - 2i) = 9 - 4i^2 = 9 + 4 = 13 (conjugate product is always real a^2 + b^2).',
        ],
        nonExamples: [
          'Adding successive discounts: Claiming 30% off plus an extra 20% off equals 50% off (actual multiplier is 0.70 x 0.80 = 0.56, or 44% off).',
          'Multiplying matrices element-by-element instead of taking row-by-column dot products.',
        ],
        misconception: 'Assuming an increase of p% followed by a decrease of p% restores the original value forgets that the second percent applies to the larger base.',
        dataRows: [
          ['Percent multiplier', 'Increase p%: x(1 + p/100); Decrease p%: x(1 - p/100)', 'Chain multipliers; never add raw percentages'],
          ['Complex arithmetic', 'i^2 = -1; (a + bi)(a - bi) = a^2 + b^2', 'Reduce i^n via n mod 4 immediately'],
          ['Matrix product AB', '(m x n)(n x p) -> (m x p); det([[a,b],[c,d]]) = ad - bc', 'AB != BA in general; check inner dimensions first'],
        ],
        retrieval: [
          'Compute the net percentage discount of 25% off followed by an extra 20% coupon.',
          'Evaluate i^35 and explain why multiplying a complex number by its conjugate eliminates the imaginary part.',
        ],
        transfer: 'Convert every percent increase or decrease into a decimal multiplier immediately to prevent base-shifting errors.',
        check: {
          prompt: 'A jacket price rises by 20 percent in autumn and is later discounted by 20 percent in winter. How does the final price compare to the original tag?',
          choices: [
            'It finishes 4 percent below the baseline.',
            'It returns to the exact starting price because the two changes cancel out.',
            'It is 4 percent higher because the initial percentage increase came first.',
            'It drops by 40 percent because both percentages combine into one total reduction.',
          ],
          answerIndex: 0,
          rationale: 'Multiplying by 1.20 then 0.80 produces 0.96 of the starting price, which is strictly 4 percent lower because the 20 percent reduction applies to the higher autumn price.',
        },
      },
      {
        heading: 'Linear Equations, Systems, Inequalities, and Absolute Value',
        keyTerms: ['Slope-Intercept Form', 'Perpendicular Slope', 'System Solutions', 'Inequality Sign Flip', 'Absolute Value Split'],
        content: 'Linear algebra accounts for a high share of ACT Math points. From y = mx + b, parallel lines share identical slope m while perpendicular lines have negative-reciprocal slopes m_1 m_2 = -1. A 2 x 2 linear system has zero solutions when slopes match with distinct intercepts (parallel) and infinitely many solutions when both equations represent the identical line. Multiplying or dividing an inequality by a negative number MUST flip the inequality sign. For absolute value equations |ax + b| = c (with c >= 0), split into two cases: ax + b = c and ax + b = -c; for |u| < c, write -c < u < c ("and"), while |u| > c splits into u < -c or u > c.',
        examples: [
          'Perpendicular line: A line perpendicular to 3x + 2y = 8 (slope -3/2) has slope +2/3.',
          'Absolute value inequality: |2x - 5| <= 7 gives -7 <= 2x - 5 <= 7 -> -2 <= 2x <= 12 -> -1 <= x <= 6.',
        ],
        nonExamples: [
          'Solving |x - 4| = -3 as x = 1 or x = 7 (an absolute value can never equal a negative number, so zero real solutions exist).',
          'Forgetting to reverse ">" to "<" when dividing -3x > 12 by -3.',
        ],
        misconception: 'Checking only the positive branch of |ax + b| = c misses the second valid solution when c > 0.',
        dataRows: [
          ['Parallel vs. Perpendicular', 'Parallel: m_1 = m_2; Perpendicular: m_1 * m_2 = -1', 'Rewrite Ax + By = C to y = (-A/B)x + C/B first'],
          ['System solution count', 'Distinct m -> 1; same m diff b -> 0; identical -> inf', 'Compare ratio a1/a2 vs. b1/b2 vs. c1/c2'],
          ['Absolute value', '|u| < c -> -c < u < c; |u| > c -> u < -c or u > c', 'If c < 0, |u| = c and |u| < c have NO solution'],
        ],
        retrieval: [
          'Determine the value of k that makes 2x + ky = 7 and 6x - 9y = 14 parallel with zero solutions.',
          'Explain geometrically why |x - 5| <= 3 represents all numbers within distance 3 of 5.',
        ],
        transfer: 'On ACT systems asking for a combination like 3x + 3y, check if adding or subtracting the two equations directly yields the target without solving for x and y separately.',
        check: {
          prompt: 'When does a system of two linear equations in two variables have zero real solutions?',
          choices: [
            'Equal slopes with distinct y-intercepts.',
            'Negative-reciprocal slopes that intersect at a single ninety-degree angle.',
            'Identical slopes and identical y-intercepts defining the exact same line.',
            'Opposite-sign slopes with both lines passing through the coordinate origin.',
          ],
          answerIndex: 0,
          rationale: 'Lines with identical slopes and different y-intercepts are strictly parallel and never intersect, yielding zero real solutions to the linear system.',
        },
      },
      {
        heading: 'Functions, Quadratics, Polynomials, Exponentials, and Logarithms',
        keyTerms: ['Quadratic Discriminant', 'Vertex Form', 'Vieta Sum & Product', 'Function Composition', 'Logarithm-Exponent Inverse'],
        content: 'ACT Higher Math tests algebraic manipulation of quadratics, polynomials, rational expressions, exponentials, and logarithms. For ax^2 + bx + c = 0, the discriminant D = b^2 - 4ac governs real roots (D > 0: two; D = 0: one; D < 0: none), vertex x-coordinate sits at x = -b / (2a), root sum equals -b / a, and root product equals c / a. Remember horizontal shifts act counterintuitively: f(x - h) shifts RIGHT by h, whereas f(x) + k shifts UP by k. Logarithms invert exponentials: log_b(x) = y iff b^y = x, obeying log(MN) = log M + log N, log(M/N) = log M - log N, and log(M^p) = p log M for positive arguments.',
        examples: [
          'Vieta shortcut: For 2x^2 - 10x + 9 = 0, the sum of roots is -(-10)/2 = 5 and product is 9/2 = 4.5 without solving for individual roots.',
          'Logarithm equation: log_3(2x - 1) = 3 rewrites directly to 2x - 1 = 3^3 = 27, giving x = 14.',
        ],
        nonExamples: [
          'Expanding (x + 5)^2 as x^2 + 25 while omitting the middle cross term +10x.',
          'Claiming log(A + B) equals log A + log B (log converts PRODUCTS into sums, never sums into sums).',
        ],
        misconception: 'Assuming f(x + 3) moves a graph 3 units right reverses the sign—replacing x with x + 3 shifts every graph point 3 units LEFT.',
        dataRows: [
          ['Quadratic invariants', 'Vertex x = -b/(2a); sum = -b/a; prod = c/a', 'Use D = b^2 - 4ac directly for root-count items'],
          ['Graph transformations', 'f(x - h) + k shifts RIGHT h and UP k', 'Inside-parenthesis changes act horizontally and inverted'],
          ['Logarithm identities', 'log_b(xy) = log_b x + log_b y; log_b(x^k) = k log_b x', 'Domain strictly requires argument > 0'],
        ],
        retrieval: [
          'Use the discriminant to find all values of k giving x^2 + kx + 9 = 0 exactly one real root.',
          'Explain why f(g(2)) evaluates g(2) first before feeding that output into function f.',
        ],
        transfer: 'Whenever an ACT quadratic item asks for the sum or product of solutions, apply -b/a and c/a directly instead of the full quadratic formula.',
        check: {
          prompt: 'How does replacing f(x) with f(x - 4) + 2 transform the graph of a function in the coordinate plane?',
          choices: [
            'Shifts 4 units right and 2 units up.',
            'Shifts 4 units left and 2 units up along the vertical coordinate axis.',
            'Shifts 4 units right and stretches vertically by a multiplicative factor of 2.',
            'Reflects across the horizontal axis and shifts 2 units downward overall.',
          ],
          answerIndex: 0,
          rationale: 'Subtracting 4 inside the input shifts the graph 4 units to the right, and adding 2 outside shifts every output value 2 units upward.',
        },
      },
      {
        heading: 'Plane, Coordinate, and Solid Geometry plus Trigonometry',
        keyTerms: ['Pythagorean Triples', 'Special Right Triangles', 'Circle Equation', 'Area/Volume Scaling', 'SOH-CAH-TOA & Law of Cosines'],
        content: 'Geometry and trigonometry questions reward knowing core invariants cold since the ACT provides NO reference formula sheet. Memorize Pythagorean triples (3-4-5, 5-12-13, 8-15-17) and special right triangles (45-45-90 -> 1 : 1 : sqrt(2); 30-60-90 -> 1 : sqrt(3) : 2). Polygon interior angles sum to 180(n - 2) degrees, while exterior angles always sum to 360 degrees. A circle centered at (h, k) with radius r has equation (x - h)^2 + (y - k)^2 = r^2. Scaling every linear dimension by factor k multiplies area by k^2 and volume by k^3. In trigonometry, master sin^2(x) + cos^2(x) = 1, radian conversion pi rad = 180 deg, amplitude/period (2 pi / |b|), and the Law of Sines and Law of Cosines (c^2 = a^2 + b^2 - 2ab cos C).',
        examples: [
          'Circle center/radius: (x + 3)^2 + (y - 5)^2 = 49 has center (-3, 5) and radius sqrt(49) = 7.',
          'Similarity scaling: Doubling the radius and height of a cylinder multiplies surface area by 2^2 = 4 and volume by 2^3 = 8.',
        ],
        nonExamples: [
          'Reading radius as 49 instead of sqrt(49) = 7 from (x - h)^2 + (y - k)^2 = 49.',
          'Claiming doubling a cube edge doubles its volume (volume scales as 2^3 = 8 times larger).',
        ],
        misconception: 'Forgetting to take the square root of the constant on the right side of the standard circle equation is a classic speed trap.',
        dataRows: [
          ['Right triangles', '3-4-5, 5-12-13, 8-15-17; 30-60-90 & 45-45-90', 'Check triples before computing squares manually'],
          ['Circle & Sector', 'Area = pi r^2; Arc = (theta/360)(2 pi r); eq: r^2', 'Read center signs inverted from (x - h)^2 + (y - k)^2'],
          ['Trig essentials', 'SOH-CAH-TOA; sin^2 + cos^2 = 1; T = 2 pi / |b|', 'Use Law of Cosines for SAS or SSS non-right triangles'],
        ],
        retrieval: [
          'Derive the interior angle of a regular octagon using 180(n - 2) / n.',
          'Find the period and amplitude of y = -4 sin(3x) + 1 without graphing.',
        ],
        transfer: 'Draw and label a quick triangle or coordinate sketch whenever geometry text omits a figure—visualizing perpendiculars and radii unlocks hidden triples.',
        check: {
          prompt: 'If every edge length of a rectangular prism is tripled, by what factor does its total volume increase?',
          choices: [
            'It becomes 27 times larger.',
            'It becomes 9 times larger, matching the squared surface-area scale factor.',
            'It becomes 3 times larger, matching the linear scale factor of each edge.',
            'It becomes 6 times larger by doubling the linear scale factor of three.',
          ],
          answerIndex: 0,
          rationale: 'Volume scales with the cube of the linear scale factor (k^3); tripling length, width, and height multiplies volume by 3 x 3 x 3 = 27.',
        },
      },
      {
        heading: 'Statistics, Probability, Combinatorics, and Applied Modeling',
        keyTerms: ['Weighted Mean', 'Median vs. Outliers', 'Fundamental Counting Principle', 'Permutations vs. Combinations', 'Expected Value'],
        content: 'ACT Statistics & Probability items emphasize mean-sum relationships, median positioning, counting principles, conditional probability, and expected value. Always convert average problems into TOTALS: Sum = Mean x Count; finding a missing test score simply subtracts current sum from target sum. Outliers pull the arithmetic mean strongly while leaving the median resistant. Use the Fundamental Counting Principle to multiply independent choices; distinguish ordered permutations nPr = n! / (n - r)! from unordered combinations nCr = n! / (r!(n - r)!). For compound probability, remember P(A or B) = P(A) + P(B) - P(A and B) and verify whether draws occur with or without replacement.',
        examples: [
          'Missing score: To average 88 across 5 tests (total 440) after scoring 85, 86, 90, and 84 (sum 345), the fifth score must be 440 - 345 = 95.',
          'Committee count: Choosing 3 unlabeled committee members from 8 volunteers gives C(8,3) = (8 x 7 x 6) / 6 = 56 combinations.',
        ],
        nonExamples: [
          'Averaging two subgroup means unweighted when the groups contain unequal numbers of students.',
          'Using permutations P(8,3) = 336 when the selected committee positions have identical roles and order does not matter.',
        ],
        misconception: 'Computing P(A or B) by simply adding P(A) + P(B) double-counts outcomes belonging to both events when A and B overlap.',
        dataRows: [
          ['Mean-to-Sum pivot', 'Total Sum = Mean x n; missing value = target - current', 'Weight subgroup means by group size n'],
          ['Counting methods', 'Order matters -> nPr; Order irrelevant -> nCr', 'Divide nPr by r! to remove duplicate orderings'],
          ['Compound probability', 'P(A or B) = P(A) + P(B) - P(A and B)', 'Reduce denominator by 1 on draws without replacement'],
        ],
        retrieval: [
          'Explain why adding one extreme outlier of 500 to {10, 12, 14, 16, 18} leaves the median near 15 while jumping the mean sharply.',
          'Compute the expected payout of a game paying $12 with probability 1/4 and $0 otherwise.',
        ],
        transfer: 'Convert every "average" word problem into a sum equation (Sum = Mean x Count) on line 1 of your scratch work.',
        check: {
          prompt: 'How do you calculate the score required on a fifth quiz to reach a specific five-quiz arithmetic average?',
          choices: [
            'Subtract the four-quiz sum from five times the target.',
            'Add the four current scores together and divide that sum directly by five.',
            'Average the highest and lowest existing quiz scores with the target mean.',
            'Multiply the current four-quiz mean by five and add the target average.',
          ],
          answerIndex: 0,
          rationale: 'Because Mean = Sum / 5, the required five-quiz total is 5 times the target mean; subtracting the existing four-quiz sum immediately yields the needed fifth score.',
        },
      },
    ],
  },

  // ===================== SECTION 3: READING (5 SECTIONS) =====================
  {
    unit: 3,
    summary: 'Develop rapid, evidence-grounded reading across literary narrative, social science, humanities, and natural science passages plus paired-text synthesis.',
    objective: 'Locate explicit textual evidence, draw disciplined inferences, interpret words in context, and compare competing authors without outside assumptions.',
    sections: [
      {
        heading: 'Central Claims, Main Ideas, and Objective Summarization',
        keyTerms: ['Controlling Thesis', 'Scope Trap', 'Passage Arc', 'Primary Focus', 'Objective Summary'],
        content: 'ACT Reading rewards faithful adherence to what the passage actually asserts across its entire arc rather than latching onto one vivid detail. For main-idea and central-claim items, synthesize the opening framing, major body shifts, and concluding takeaway into a single one-sentence summary before reading options. Classic wrong answers fall into three scope traps: too narrow (covering only one paragraph), too broad (sweeping universal claims like "all scientists agree"), or reversed (contradicting the author actual qualification). Strong ACT summaries match both the topic scope and the author measured degree of certainty.',
        examples: [
          'Balanced claim: An essay contrasting early telegraph lines with modern fiber optics argues that infrastructure speed reshaped journalism norms—not that telegraphs caused every modern media flaw.',
          'Mapping paragraph shifts ("Initially...", "Yet by 1920...", "Today...") prevents mistaking an early counterargument for the author thesis.',
        ],
        nonExamples: [
          'Choosing an option that accurately paraphrases paragraph 2 alone as the main purpose of an entire six-paragraph passage.',
          'Selecting an extreme statement ("completely discredited") when the passage uses cautious language ("called into question").',
        ],
        misconception: 'Selecting an answer simply because it repeats true facts from one paragraph fails when the question asks for the primary focus of the passage as a whole.',
        dataRows: [
          ['Too narrow trap', 'True of one paragraph, misses overall thesis', 'Verify the choice spans opening through conclusion'],
          ['Too extreme trap', 'Uses sweeping absolutes absent from text', 'Match qualifier strength (some/often vs. always/never)'],
          ['Counterargument trap', 'Quotes a rival view the author later refutes', 'Track attribution tags ("critics argue", "yet")'],
        ],
        retrieval: [
          'Name the three recurring scope traps that invalidate plausible-sounding main-idea distractors.',
          'Explain why checking the opening and closing paragraphs helps distinguish an author central claim from background context.',
        ],
        transfer: 'Jot a five-word margin map per paragraph ("intro myth", "new dig", "funding barrier") so main-idea and locator items take seconds.',
        check: {
          prompt: 'Which flaw most commonly invalidates a tempting distractor on a whole-passage main-idea question?',
          choices: [
            'It restates a narrow single-paragraph detail.',
            'It accurately synthesizes the opening framing together with the concluding claim.',
            'It mirrors the measured degree of certainty expressed by the passage author.',
            'It captures the central shift between an older assumption and newer findings.',
          ],
          answerIndex: 0,
          rationale: 'A common ACT Reading trap presents an accurate statement from one isolated paragraph that fails to represent the overarching argument of the entire passage.',
        },
      },
      {
        heading: 'Supporting Details, Logical Inferences, and Textual Evidence',
        keyTerms: ['Direct Paraphrase', 'Disciplined Inference', 'Line-Anchor Verification', 'Unsupported Extrapolation', 'Cause-vs-Correlation'],
        content: 'Roughly half of ACT Reading items test Key Ideas and Details—either direct retrieval of stated facts or tight inferences logically forced by the text. Correct answers rarely copy passage sentences verbatim; instead they express the identical meaning through clean paraphrase. Even on "most strongly suggests" or "can reasonably be inferred" questions, ACT inferences stay one small logical step from explicit sentences—never leaping into outside speculation or real-world trivia. Always locate the exact anchor lines in the passage and verify every half of a candidate choice; a single false adjective in the second half disqualifies the entire choice.',
        examples: [
          'Valid paraphrase: Passage states "frost cut orchard output in half" -> Choice states "freezing weather sharply reduced the fruit harvest."',
          'Half-right trap: "The expedition succeeded in mapping the ridge and discovered a new mineral" fails if no mineral was mentioned.',
        ],
        nonExamples: [
          'Importing outside biology knowledge not supported by the text to pick an unsupported inference.',
          'Accepting a choice whose first clause matches the text without verifying its second clause.',
        ],
        misconception: 'Treating "inference" as an invitation to brainstorm creative possibilities leads straight into unsupported-extrapolation distractors.',
        dataRows: [
          ['Explicit detail', 'Direct paraphrase of stated passage evidence', 'Return to exact anchor lines; do not rely on memory'],
          ['Valid inference', 'Must be true given stated premises (1-step logic)', 'Reject leaps requiring unstated outside assumptions'],
          ['Half-right choice', 'First half true, second half distorted or added', 'Audit every noun, modifier, and causal verb'],
        ],
        retrieval: [
          'Explain why a choice that is 90% accurate and 10% fabricated is 100% wrong on ACT Reading.',
          'Describe the difference between a disciplined text-based inference and an unsupported extrapolation.',
        ],
        transfer: 'Verify every detail and inference choice by pointing to the exact sentence in the passage that proves it.',
        check: {
          prompt: 'What makes a candidate inference valid on an ACT Reading question asking what the passage most strongly suggests?',
          choices: [
            'It follows directly from stated text clues.',
            'It introduces creative real-world background knowledge absent from the passage.',
            'It matches one opening clause accurately while adding an unverified extra claim.',
            'It predicts future historical outcomes beyond the closing paragraph scope.',
          ],
          answerIndex: 0,
          rationale: 'Valid ACT Reading inferences stay tightly anchored to explicit textual evidence rather than relying on outside knowledge or speculative leaps.',
        },
      },
      {
        heading: 'Vocabulary in Context, Figurative Language, and Tone',
        keyTerms: ['Secondary Word Meaning', 'Context Clues', 'Connotation & Register', 'Metaphor Function', 'Attitude Spectrum'],
        content: 'ACT vocabulary-in-context questions almost always test familiar everyday words used in an uncommon or secondary sense—such as "checked" meaning "restrained", "wanting" meaning "lacking", or "plastic" meaning "malleable". Never pick the dictionary primary definition blindly; blank out the target word, read the full surrounding sentence (and the sentence before/after), predict your own simple substitute, and select the choice that preserves exact logic and connotation. For tone and attitude questions, separate positive, neutral/analytical, and critical poles first—most academic nonfiction passages adopt measured tones like "cautiously optimistic", "skeptical yet respectful", or "objectively inquisitive" rather than melodramatic extremes.',
        examples: [
          'Secondary meaning: "High tariffs checked domestic demand" -> blank yields "curbed/restrained", NOT "inspected".',
          'Nuanced tone: An art critic praising technical mastery while noting emotional stiffness has a "qualified appreciative" tone, not "scathing".',
        ],
        nonExamples: [
          'Picking "verified" for "checked" because it is the most common everyday synonym, ignoring the context of slowing demand.',
          'Labeling an analytical scientific discussion "indifferent" or "hostile" simply because it uses objective neutral prose.',
        ],
        misconception: 'Neutral, dispassionate academic prose is "objective" or "analytical"—never "apathetic" or "bored".',
        dataRows: [
          ['Words in context', 'Predict own word from context BEFORE viewing choices', 'Plug choice back in to check syntax and nuance'],
          ['Figurative image', 'Ask what abstract idea the concrete image clarifies', 'Reject literal interpretations of metaphors'],
          ['Author tone', 'Match polarity (+ / 0 / -) and intensity level', 'Eliminate extreme drama ("furious", "ecstatic") unless clear'],
        ],
        retrieval: [
          'Give two distinct contextual meanings of the word "arrest" ("arrest a suspect" vs. "arrest the spread of erosion").',
          'Contrast "objective" with "apathetic" when describing a science writer tone.',
        ],
        transfer: 'Cover the four vocabulary options, read the sentence with a blank, supply your own plain synonym, and match it directly.',
        check: {
          prompt: 'When an ACT Reading item asks what a familiar word like "checked" most nearly means in line 18, what is the best first step?',
          choices: [
            'Predict a synonym from surrounding context.',
            'Select the most common dictionary definition immediately to save reading time.',
            'Choose the rarest academic word among the four options regardless of sentence flow.',
            'Pick any word matching the same part of speech without reading nearby clauses.',
          ],
          answerIndex: 0,
          rationale: 'ACT vocabulary-in-context items routinely test secondary meanings, so predicting a substitute from the surrounding sentence logic prevents primary-definition traps.',
        },
      },
      {
        heading: 'Text Structure, Narrative Perspective, and Authorial Purpose',
        keyTerms: ['Rhetorical Function', 'Narrative Point of View', 'Chronological vs. Thematic Shift', 'Flashback & Foreshadowing', 'Concession & Refutation'],
        content: 'Craft and Structure items ask WHY an author included an anecdote, quotation, shift in tense, or structural break—not merely WHAT the detail says. Translate every "mainly serves to" question into "What job does this paragraph perform for the author larger point?" In literary narratives, track the distance between an older reflective narrator and a younger experiencing self, noting how irony or nostalgia colors perception. In humanities and science passages, watch rhetorical pivot words ("conversely", "admittedly", "paradoxically") that signal a move from conventional wisdom to a revised thesis.',
        examples: [
          'Function of an opening anecdote: A vivid story about one flooded coastal road serves to illustrate concretely the broader urban-drainage problem analyzed later.',
          'Narrative shift: Moving from bustling city scenes to a quiet attic signals the protagonist inward turn toward memory and reconciliation.',
        ],
        nonExamples: [
          'Answering a "purpose of paragraph 4" question with a literal summary of paragraph 4 without explaining its rhetorical role.',
          'Confusing a character stated opinion inside dialogue with the narrator overarching viewpoint.',
        ],
        misconception: 'Confusing "what a quote says" with "why the author quoted it" misses structural function—authors often quote rivals in order to challenge them.',
        dataRows: [
          ['Function verbs', 'Illustrate, qualify, refute, contrast, foreshadow', 'Verify the action verb matches the author actual move'],
          ['Literary perspective', 'Track narrator bias, distance, and emotional arc', 'Separate character dialogue from narrator commentary'],
          ['Structural pivot', 'Notice shifts in time, scale, or viewpoint', 'Link each paragraph job back to the central claim'],
        ],
        retrieval: [
          'Explain how a first-person retrospective narrator can view a childhood event differently than the younger self experienced it.',
          'List three distinct rhetorical purposes an author might have for citing an opposing scholar.',
        ],
        transfer: 'On any "serves primarily to" item, evaluate the opening verb of each choice first ("illustrate", "challenge", "concede") against the paragraph role.',
        check: {
          prompt: 'When an informational passage opens with a scientist quoting a widely accepted older theory before presenting contrary lab measurements, what job does that opening quote perform?',
          choices: [
            'It frames a baseline claim for later challenge.',
            'It proves the author fully endorses the traditional theory throughout the essay.',
            'It supplies an unrelated biographical detail to lengthen the opening section.',
            'It demonstrates that experimental measurements cannot resolve older disputes.',
          ],
          answerIndex: 0,
          rationale: 'Opening with conventional wisdom before introducing contrary data establishes a clear baseline view that the subsequent evidence qualifies or overturns.',
        },
      },
      {
        heading: 'Paired-Passage Synthesis, Arguments, and Quantitative Text Integration',
        keyTerms: ['Points of Agreement', 'Direct Disagreement', 'Cross-Passage Response', 'Argument Evidence Strength', 'Data-Text Alignment'],
        content: 'Paired-passage sets (Passage A and Passage B) test your ability to map exactly where two authors agree, where they diverge, and how one author would respond to a claim in the other passage. Answer Passage A-only questions immediately after reading Passage A, then Passage B-only questions after Passage B, and tackle cross-passage comparison items last while both positions sit clearly side-by-side. Similarly, ACT Reading passages containing a table or data summary test whether you can verify if quantitative figures support, qualify, or contradict a verbal claim in the prose.',
        examples: [
          'Nuanced divergence: Both Passage A and B agree urban tree canopies cool streets, yet Passage A prioritizes rapid city funding while Passage B stresses long-term maintenance.',
          'Cross-response: If Passage B warns that automated transit raises upfront costs, Passage A proponent would counter with long-run operating savings cited in Passage A.',
        ],
        nonExamples: [
          'Picking a choice that accurately describes Passage A alone when asked what BOTH passages emphasize.',
          'Assuming two paired passages disagree on every single point when they often share a foundational premise.',
        ],
        misconception: 'Reading both paired passages back-to-back before answering A-only items causes details from Passage B to bleed into memories of Passage A.',
        dataRows: [
          ['Paired reading workflow', 'Read A -> Answer A; Read B -> Answer B; Answer Both', 'Prevents cross-passage memory contamination'],
          ['Both-passages items', 'Must be explicitly supported in A AND in B', 'Eliminate if absent from even one passage'],
          ['How would B respond to A', 'Anchor directly in B stated thesis and values', 'Avoid inventing arguments neither author mentioned'],
        ],
        retrieval: [
          'Why does answering Passage A questions before reading Passage B improve accuracy on paired sets?',
          'How do you verify a "both authors would agree" answer choice efficiently?',
        ],
        transfer: 'Write a 6-word thesis tag for A and a 6-word thesis tag for B before touching any comparison question.',
        check: {
          prompt: 'What sequence best prevents details from two paired passages from blending together during timed ACT comprehension?',
          choices: [
            'Finish Passage A items first, then tackle B.',
            'Read Passage B first, memorize every proper noun, and skip Passage A questions.',
            'Skim both passages simultaneously line by line before looking at any questions.',
            'Assume both authors hold opposite opinions on every claim mentioned in either text.',
          ],
          answerIndex: 0,
          rationale: 'Completing Passage A-only questions right after reading A keeps A claims crisp before reading B and synthesizing cross-passage comparisons.',
        },
      },
    ],
  },

  // ===================== SECTION 4: SCIENCE REASONING (5 SECTIONS) =====================
  {
    unit: 4,
    summary: 'Interpret text-accessible data tables, experimental protocols, variable controls, quantitative rates, and conflicting scientific viewpoints with speed and precision.',
    objective: 'Extract exact trends, compute linear rates and interpolations, audit experimental controls, and arbitrate competing scientific models from evidence.',
    sections: [
      {
        heading: 'Data Tables, Direct vs. Inverse Trends, and Linear Interpolation',
        keyTerms: ['Direct Relationship', 'Inverse Relationship', 'Controlled Parameter', 'Linear Interpolation', 'Row-Column Cross-Check'],
        content: 'Data Representation passages reward surgical lookup rather than memorizing scientific jargon. Before reading dense background text, inspect table headers, column units, and controlled constants (such as temperature held at 25 C or pressure at 1.0 atm). Identify whether a dependent variable rises monotonically (direct), falls monotonically (inverse), or peaks at an optimum as the independent variable increases. When a question asks for an unmeasured intermediate value between two rows, interpolate linearly between the flanking measurements—checking unit prefixes (mL vs. L, mg vs. g) before locking your answer.',
        examples: [
          'Interpolation: If solubility is 28 g/100 mL at 20 C and 40 g/100 mL at 40 C, the linear estimate at 30 C is halfway: 34 g/100 mL.',
          'Multi-table link: Use Table 1 to look up a soil pH from site name, then carry that pH into Table 2 to find expected crop yield.',
        ],
        nonExamples: [
          'Reading a value from the 40 C column when the prompt explicitly specifies the 20 C trial.',
          'Confusing an inverse trend (y drops as x rises) with no relationship.',
        ],
        misconception: 'Reading every word of dense technical apparatus prose before checking the question wastes time—most Data Representation answers live directly inside the table rows.',
        dataRows: [
          ['Direct / Inverse trend', 'Direct: x up -> y up; Inverse: x up -> y down', 'Check whether trend reverses past a peak'],
          ['Interpolation', 'Midpoint or proportional step between adjacent rows', 'Verify constant spacing of independent x-values'],
          ['Multi-table bridge', 'Find shared variable linking Table 1 to Table 2', 'Carry exact units across both tables cleanly'],
        ],
        retrieval: [
          'If reaction rate increases from 4.0 to 10.0 mmol/s as temperature rises from 15 C to 45 C, estimate the rate at 25 C by linear interpolation.',
          'Explain how checking column units prevents order-of-magnitude errors on science tables.',
        ],
        transfer: 'Scan the exact variable name and unit requested in the question stem first, then trace directly to that column and constant condition.',
        check: {
          prompt: 'If a gas sample volume falls linearly from 12.0 L at 2.0 atm to 6.0 L at 4.0 atm, what is the interpolated estimate at 3.0 atm?',
          choices: [
            '9.0 L halfway between the two rows.',
            '18.0 L found by adding both listed volumes together directly.',
            '3.0 L found by halving the smaller listed volume without interpolation.',
            '12.0 L because volume stays unchanged whenever pressure increases.',
          ],
          answerIndex: 0,
          rationale: 'Because 3.0 atm sits halfway between 2.0 atm and 4.0 atm, linear interpolation takes the midpoint of 12.0 L and 6.0 L, which equals 9.0 L.',
        },
      },
      {
        heading: 'Rate Calculations, Unit Scaling, Thresholds, and Extrapolation',
        keyTerms: ['Average Rate of Change', 'Proportional Scaling', 'Extrapolation Beyond Range', 'Saturation Plateau', 'Logarithmic pH Scale'],
        content: 'ACT Science frequently asks you to extend a pattern beyond the measured range (extrapolation), compute an average rate Delta y / Delta x, scale concentrations or dilutions (C_1 V_1 = C_2 V_2), or recognize physical limits such as saturation plateaus. Track sign and units carefully on rates: a cooling curve dropping from 80 C to 56 C over 6 minutes has rate -4.0 C/min. Recognize logarithmic scales like pH (each 1-unit drop multiplies H+ concentration by 10x) and half-life decay (each half-life cuts remaining mass by 1/2).',
        examples: [
          'Rate slope: Distance rising from 15 m at t = 2 s to 45 m at t = 7 s yields average speed (45 - 15) / (7 - 2) = 6.0 m/s.',
          'pH scale: Moving from pH 6 to pH 4 lowers pH by 2 units, multiplying [H+] concentration by 10^2 = 100 times.',
        ],
        nonExamples: [
          'Dividing final y by final x (45 / 7) instead of computing change (45 - 15) / (7 - 2) when y(0) != 0.',
          'Claiming pH 4 has twice as much H+ as pH 6 rather than 100 times as much.',
        ],
        misconception: 'Assuming a linear trend continues infinitely ignores saturation plateaus where enzyme speed or dissolving salt levels off at a physical ceiling.',
        dataRows: [
          ['Average rate', '(y_2 - y_1) / (x_2 - x_1) with exact y-per-x units', 'Never drop nonzero starting value y_1'],
          ['Dilution / Gas scaling', 'C_1 V_1 = C_2 V_2; P_1 V_1 / T_1 = P_2 V_2 / T_2', 'Convert Celsius to Kelvin (C + 273) for gas laws'],
          ['Log & Decay scales', '1 pH unit = 10x [H+]; k half-lives = (1/2)^k left', 'Never treat exponential decay as constant subtraction'],
        ],
        retrieval: [
          'Calculate the remaining mass of an 80 g radioisotope after 3 half-lives.',
          'Explain why gas-law ratio problems require Kelvin temperatures rather than degrees Celsius.',
        ],
        transfer: 'Verify whether a table column increases by equal differences (linear) or equal ratios (exponential) before extrapolating past the last row.',
        check: {
          prompt: 'How does the hydrogen ion concentration [H+] of a solution at pH 3 compare to that of a solution at pH 5?',
          choices: [
            'It is 100 times greater at pH 3.',
            'It is 2 times greater at pH 3 because five minus three equals two.',
            'It is 20 times greater because each pH step adds ten ions per liter.',
            'It is 100 times smaller because lower pH values indicate stronger bases.',
          ],
          answerIndex: 0,
          rationale: 'Because pH is a negative base-10 logarithm, decreasing pH by 2 units (from 5 to 3) increases [H+] concentration by a factor of 10^2 = 100.',
        },
      },
      {
        heading: 'Experimental Design, Variables, Controls, and Measurement Error',
        keyTerms: ['Independent Variable', 'Dependent Variable', 'Controlled Constant', 'Negative Control Group', 'Confounding Variable'],
        content: 'Research Summaries passages test whether you can dissect how an experiment isolates cause and effect. The independent variable is deliberately changed by the investigator across trials; the dependent variable is the measured response; and controlled variables are held fixed so they do not confound results. A control group (such as untreated water or zero catalyst) provides the baseline needed to verify that observed changes actually stem from the treatment rather than natural drift or equipment bias. Always compare TWO trials that differ in ONLY ONE variable to isolate that factor true effect.',
        examples: [
          'Valid pair: Compare Trial 2 (20 C, 1.0 M acid, 5 g zinc) with Trial 4 (40 C, 1.0 M acid, 5 g zinc) to isolate temperature alone.',
          'Control baseline: Running a blank cuvette filled with pure solvent calibrates absorbance to zero before measuring dyed samples.',
        ],
        nonExamples: [
          'Comparing Trial 1 (20 C, 1.0 M) with Trial 5 (40 C, 2.0 M) to isolate temperature—changing two factors simultaneously confounds the result.',
          'Claiming more trials eliminate systematic calibration bias (replicates reduce random noise, not fixed calibration offset).',
        ],
        misconception: 'Assuming the dependent variable is always listed in the leftmost table column fails when investigators organize rows by trial number or measured outcome.',
        dataRows: [
          ['Independent vs. Dependent', 'Independent = manipulated; Dependent = measured', 'Isolate one variable at a time across paired trials'],
          ['Control group', 'Baseline lacking active treatment', 'Proves effect is due to treatment, not background drift'],
          ['Systematic vs. Random error', 'Calibration offset = systematic; noise = random', 'Averaging repeats shrinks random noise, not bias'],
        ],
        retrieval: [
          'Explain why comparing two trials that vary both catalyst mass and temperature cannot establish which caused a faster reaction.',
          'State the purpose of a zero-fertilizer plot in an agricultural yield study.',
        ],
        transfer: 'On "Which two trials best test the effect of X?" items, pick the pair where X CHANGES and every other column stays IDENTICAL.',
        check: {
          prompt: 'To isolate the effect of light intensity on algal oxygen output across a multi-trial experiment, which two trials should you compare?',
          choices: [
            'Two trials differing solely in light intensity.',
            'Two trials varying light intensity, water temperature, and nutrient mass together.',
            'Two trials holding light intensity constant while changing tank salinity levels.',
            'The first and final trials regardless of which setup parameters changed.',
          ],
          answerIndex: 0,
          rationale: 'Holding all other factors fixed while varying only light intensity eliminates confounding variables and isolates light effect on oxygen production.',
        },
      },
      {
        heading: 'Evaluating Hypotheses, Models, and New Experimental Evidence',
        keyTerms: ['Falsification Test', 'Consistent vs. Contradictory Data', 'Hidden Assumption', 'Model Prediction', 'Modification of Setup'],
        content: 'Higher-order ACT Science questions ask whether a new observation supports, contradicts, or modifies an experimental hypothesis—or how changing an instrument or reagent alters predicted measurements. Never answer from intuition alone: plug the hypothesized rule directly into the data table to test if the predicted direction matches every relevant trial. Distinguish "supported by the data" (consistent with observed rows) from "proven beyond doubt" (rare in science), and recognize when an experiment cannot test a claim because the required variable was never varied.',
        examples: [
          'Testing a claim: Hypothesis says catalyst Y always beats catalyst X; finding one trial at 50 C where X yields higher rate falsifies "always".',
          'Setup modification: Replacing an open beaker with a sealed flask prevents evaporating solvent from artificially raising solute concentration.',
        ],
        nonExamples: [
          'Claiming data support a hypothesis about salinity when every experiment held salinity fixed at 0 percent.',
          'Ignoring a single counterexample row that directly contradicts a universal hypothesis.',
        ],
        misconception: 'Treating "Yes, because..." and "No, because..." questions as two separate guesses wastes effort—decide the factual direction from the table FIRST, immediately eliminating two choices.',
        dataRows: [
          ['Yes/No + Because items', 'Verify the "Yes/No" polarity from table data first', 'Then audit the "because" clause against exact numbers'],
          ['Untestable claim', 'Variable was held constant across all trials', 'Data neither confirm nor refute an unvaried factor'],
          ['Apparatus tweak', 'Trace physical cause-effect step by step', 'Check conservation of mass, heat, or concentration'],
        ],
        retrieval: [
          'Explain why one inconsistent trial refutes a universal ("for all temperatures") hypothesis.',
          'Describe how you evaluate a 2x2 Yes/No-because item efficiently under time pressure.',
        ],
        transfer: 'Check the numerical claim inside the "because" clause against the actual table—ACT frequently attaches a wrong number to the right Yes/No word.',
        check: {
          prompt: 'A student hypothesizes that adding salt raises boiling point at every tested pressure, yet Table 2 shows no change at 0.5 atm. What follows?',
          choices: [
            'Table 2 contradicts the universal claim.',
            'Table 2 proves the universal claim holds across all atmospheric pressures.',
            'Table 2 is irrelevant because boiling point depends solely on sample color.',
            'Table 2 confirms the claim as long as one higher-pressure trial showed a rise.',
          ],
          answerIndex: 0,
          rationale: 'A single documented exception directly refutes a universal claim asserting that an effect occurs under every tested condition.',
        },
      },
      {
        heading: 'Conflicting Viewpoints Comparison and Evidence-Based Arbitration',
        keyTerms: ['Core Mechanism', 'Shared Premise', 'Critical Test Evidence', 'Scientist-by-Scientist Mapping', 'Distinguishing Prediction'],
        content: 'Conflicting Viewpoints passages present two to four competing explanations (Scientist 1, Scientist 2, Student 3) for one natural phenomenon—such as asteroid cratering, glacier retreat, or bird migration. Resist trying to decide which scientist is "correct in real life"; treat every scientist explanation as an equally valid text model to compare objectively. Immediately list each scientist main cause in 4-6 words plus one shared premise they all accept. When asked "Which new finding would weaken Scientist 2 while supporting Scientist 1?", match the finding directly to the exact point where their predicted outcomes diverge.',
        examples: [
          'Divergence map: Scientist 1 = volcanic ash triggered cooling; Scientist 2 = asteroid dust triggered cooling -> finding global iridium layer supports Scientist 2.',
          'Shared premise: Both scientists agree global temperatures fell rapidly at the boundary, disagreeing only on the physical trigger.',
        ],
        nonExamples: [
          'Using outside textbook knowledge to reject Scientist 1 when the question asks what Scientist 1 WOULD predict.',
          'Attributing Scientist 2 mechanism to Scientist 1 by skimming without marking distinct causes.',
        ],
        misconception: 'Assuming competing scientists disagree about everything overlooks shared background observations often tested in "Which statement would BOTH scientists accept?" items.',
        dataRows: [
          ['Quick map', 'Tag each viewpoint with a 5-word causal summary', 'Underline the single key mechanism dividing viewpoints'],
          ['Agreement question', 'Look in intro paragraph and shared observations', 'Verify statement matches EVERY listed viewpoint'],
          ['Weaken / Strengthen', 'Find observation matching A prediction, opposing B', 'Ignore evidence both viewpoints predict identically'],
        ],
        retrieval: [
          'Explain why an observation predicted equally by both Scientist 1 and Scientist 2 cannot distinguish between their models.',
          'Describe the fastest way to track three competing student hypotheses during a 5-minute passage sprint.',
        ],
        transfer: 'Jot "S1: [cause] | S2: [cause] | S3: [cause]" in the margin before answering item 1 so every attribution check stays error-free.',
        check: {
          prompt: 'What type of new experimental observation best arbitrates between two competing scientific hypotheses in a Conflicting Viewpoints passage?',
          choices: [
            'Evidence matching one model while contradicting the other.',
            'Background measurements already accepted as true by both competing viewpoints.',
            'Unrelated historical data that neither hypothesis addresses in its mechanism.',
            'Repeating an earlier opinion statement without collecting any fresh measurements.',
          ],
          answerIndex: 0,
          rationale: 'A decisive scientific test produces an observation predicted by one model that directly contradicts the competing model, cleanly separating the two explanations.',
        },
      },
    ],
  },
];

function buildActDiagrams(chapters) {
  const specs = [
    {
      unit: 1, sec: 0,
      id: 'act-diag-s1-english',
      title: 'ACT English Four-Pass Editing Workflow: Clauses, Agreement, Concision & Flow',
      caption: 'Guides rapid, systematic editing from sentence-boundary grammar checks through concise diction and paragraph transitions.',
      altText: 'Four-node ACT English workflow moving from clause boundary punctuation through modifier and verb agreement to concision and logical transitions.',
      nodes: [
        { id: 'n1', label: '1. Clause Boundaries', detail: 'Classify independent vs. dependent clauses; fix comma splices with periods, semicolons, or comma + FANBOYS.' },
        { id: 'n2', label: '2. Agreement & Modifiers', detail: 'Cross out prepositional phrases for verb agreement; anchor introductory participles to the immediate noun.' },
        { id: 'n3', label: '3. Concision & Register', detail: 'Cut redundant doublets; test the shortest grammatically complete option matching passage tone.' },
        { id: 'n4', label: '4. Rhetorical Transitions', detail: 'Bridge preceding and following sentences explicitly (addition, contrast, cause) and audit paragraph focus.' },
      ],
      edges: [
        { from: 'n1', to: 'n2', label: 'verify internal clause syntax' },
        { from: 'n2', to: 'n3', label: 'trim padding and match tone' },
        { from: 'n3', to: 'n4', label: 'align sentence with passage logic' },
      ],
    },
    {
      unit: 2, sec: 0,
      id: 'act-diag-s2-math',
      title: 'ACT Mathematics Problem-Solving Engine: Invariants, Shortcuts & Verification',
      caption: 'Connects percent/algebraic structure to function transformations, geometric triples, and data-sum pivots.',
      altText: 'Four-node ACT Mathematics workflow progressing from multiplier and linear setup through function and quadratic invariants to geometry triples and mean-sum checks.',
      nodes: [
        { id: 'n1', label: '1. Multipliers & Systems', detail: 'Chain percent multipliers (1 +/- p); check slopes for parallel/perpendicular and combine systems directly.' },
        { id: 'n2', label: '2. Quadratics & Logs', detail: 'Use vertex -b/(2a), Vieta sum/product, discriminant b^2 - 4ac, and inverse log_b(x) = y <-> b^y = x.' },
        { id: 'n3', label: '3. Geometry & Trig', detail: 'Spot 3-4-5, 5-12-13, 30-60-90, 45-45-90, circle r^2, k^2/k^3 scaling, and SOH-CAH-TOA / Law of Cosines.' },
        { id: 'n4', label: '4. Stats & Sanity Check', detail: 'Pivot averages to Sum = Mean x n; test units, sign, and back-solve choices when algebra stalls.' },
      ],
      edges: [
        { from: 'n1', to: 'n2', label: 'advance to nonlinear functions' },
        { from: 'n2', to: 'n3', label: 'link equations to spatial models' },
        { from: 'n3', to: 'n4', label: 'verify probability and final units' },
      ],
    },
    {
      unit: 3, sec: 0,
      id: 'act-diag-s3-reading',
      title: 'ACT Reading Evidence Protocol: Map, Anchor, Paraphrase & Synthesize',
      caption: 'Illustrates a disciplined evidence-first reading loop across single passages and paired-text comparisons.',
      altText: 'Four-node ACT Reading workflow from rapid paragraph mapping and line anchoring through context vocabulary to paired-passage comparison.',
      nodes: [
        { id: 'n1', label: '1. Paragraph Mapping', detail: 'Track opening thesis, structural pivots, and conclusion in 5-word margin tags to defeat scope traps.' },
        { id: 'n2', label: '2. Line-Anchor Proof', detail: 'Verify every clause of detail and inference choices against explicit text; reject half-right options.' },
        { id: 'n3', label: '3. Context & Purpose', detail: 'Predict vocabulary synonyms from context before viewing choices; audit opening verbs on function items.' },
        { id: 'n4', label: '4. Paired Synthesis', detail: 'Answer Passage A items before reading B, then map exact agreement vs. divergence across both texts.' },
      ],
      edges: [
        { from: 'n1', to: 'n2', label: 'locate exact textual support' },
        { from: 'n2', to: 'n3', label: 'evaluate word choice and job' },
        { from: 'n3', to: 'n4', label: 'compare claims across paired texts' },
      ],
    },
    {
      unit: 4, sec: 0,
      id: 'act-diag-s4-science',
      title: 'ACT Science Reasoning Protocol: Tables, Rates, Controls & Viewpoints',
      caption: 'Sequences rapid variable lookup, quantitative interpolation, controlled trial pairing, and viewpoint arbitration.',
      altText: 'Four-node ACT Science workflow moving from table headers and linear interpolation through rate calculations and single-variable controls to competing viewpoints.',
      nodes: [
        { id: 'n1', label: '1. Table & Trend Lookup', detail: 'Lock column headers, units, and constants first; classify direct/inverse trends and interpolate linearly.' },
        { id: 'n2', label: '2. Rates & Scaling', detail: 'Compute Delta y / Delta x, check linear vs. exponential/log steps (pH 10x, half-life 1/2), watch plateaus.' },
        { id: 'n3', label: '3. Controlled Comparison', detail: 'Isolate one independent variable across matching trials; verify negative controls and calibration error.' },
        { id: 'n4', label: '4. Viewpoint Arbitration', detail: 'Map each scientist core cause in 5 words; test new evidence where competing predictions diverge.' },
      ],
      edges: [
        { from: 'n1', to: 'n2', label: 'quantify slopes and extrapolations' },
        { from: 'n2', to: 'n3', label: 'audit experimental design validity' },
        { from: 'n3', to: 'n4', label: 'resolve competing scientific models' },
      ],
    },
  ];

  const diagrams = [];
  const diagramPlacements = [];
  for (const s of specs) {
    const idx = s.unit - 1;
    const ch = chapters[idx];
    const sec = ch.sections[s.sec];
    diagrams.push({
      id: s.id,
      domainId: ACT_UNITS[idx].id,
      chapterId: ch.id,
      sectionId: sec.id,
      type: 'concept-flow',
      title: s.title,
      caption: s.caption,
      altText: s.altText,
      textAlternative: `${s.title}: ${s.nodes.map((n) => `${n.label} — ${n.detail}`).join(' ')}`,
      nodes: s.nodes,
      edges: s.edges,
      essentialForComprehension: false,
      references: unitReferences(s.unit),
    });
    diagramPlacements.push({
      id: `${s.id}-placement`,
      diagramId: s.id,
      chapterId: ch.id,
      sectionId: sec.id,
      position: 'after-content',
    });
  }
  return { diagrams, diagramPlacements };
}

module.exports = { ACT_CHAPTER_SPECS, buildActDiagrams };
