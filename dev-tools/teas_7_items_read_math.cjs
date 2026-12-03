'use strict';

// 110 original, text-accessible ATI TEAS 7 items:
// - Unit 1 (teas7-d1-reading): 55 items (1.1=12, 1.2=11, 1.3=11, 1.4=11, 1.5=10)
// - Unit 2 (teas7-d2-mathematics): 55 items (2.1=12, 2.2=11, 2.3=11, 2.4=11, 2.5=10)
// Includes >= 22 embedded programmatic Node mathCheck routines.

const assert = (cond, msg) => { if (!cond) throw new Error(`TEAS 7 Read/Math check failed: ${msg}`); };
const approx = (a, b, eps = 1e-3) => Math.abs(a - b) <= eps;

const TEAS_ITEMS_READ_MATH = [
  // ===================== UNIT 1: READING (55 items) =====================
  // --- Topic 1.1: Key Ideas, Main Topics, Summaries & Supporting Details (12 items) ---
  {
    unit: 1, topicId: '1.1', practiceId: 'T1', difficulty: 'foundational', cognitiveProcess: 'comprehension',
    prompt: 'A community clinic handout describes scheduling flu vaccines in October, offering walk-in weekend hours, and deploying mobile vans to senior apartments to boost immunization rates. What is the main idea of this handout?',
    answer: 'Multiple outreach strategies raise flu vaccination rates',
    distractors: [
      'Mobile clinic vans cost less than permanent brick hospital buildings',
      'Senior apartment complexes mandate weekly resident blood-pressure checks',
      'October weather makes weekend travel difficult for rural clinic nurses',
    ],
    rationale: 'The handout links three specific outreach tactics (October scheduling, weekend walk-ins, and mobile vans) toward one overarching central claim: combining accessible strategies increases community flu vaccination rates.',
    wrongReasons: [
      'The passage never compares construction or operating costs of mobile vans versus brick hospital facilities.',
      'No mention of mandatory weekly blood-pressure screenings appears anywhere in the clinic handout.',
      'Seasonal weather disruptions and rural travel burdens are unsupported assumptions absent from the text.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'T1', difficulty: 'foundational', cognitiveProcess: 'comprehension',
    prompt: 'In an article titled "Hydration Across the Lifespan," one paragraph mentions that older adults experience a blunted thirst reflex, while another notes athletes lose electrolytes rapidly in humidity. Which phrase names the broad Topic rather than a Main Idea?',
    answer: 'Hydration across age and activity groups',
    distractors: [
      'Older adults must drink scheduled water because their thirst reflex dulls',
      'Endurance athletes require sodium replacement during humid summer training',
      'Tailored hydration habits prevent dehydration across distinct physiological groups',
    ],
    rationale: 'A Topic is a brief noun phrase naming the general subject without making a full arguable claim, whereas each distractor expresses a complete sentence asserting a specific main idea or supporting detail.',
    wrongReasons: [
      'This full sentence states a narrow supporting detail specific strictly to older adults rather than the broad topic.',
      'This complete claim summarizes only the athlete paragraph rather than naming the general subject phrase.',
      'This complete sentence expresses the overarching Main Idea claim rather than the brief Topic phrase.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'T1', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'A hospital newsletter reports that switching from handwritten prescription pads to barcode-scanned electronic prescribing cut dosage-entry errors by 62% over twelve months. Which choice is the most objective one-sentence summary?',
    answer: 'Barcode electronic prescribing reduced dosage errors by 62%',
    distractors: [
      'Handwritten doctors\' notes were obviously reckless and long overdue for replacement',
      'Barcode scanners completely eliminated every medication error across the entire hospital',
      'Software vendors profited enormously when hospitals abandoned traditional paper clipboards',
    ],
    rationale: 'An objective summary condenses the exact core finding ("62% drop in dosage-entry errors via barcode e-prescribing") in neutral language without exaggeration, value judgments, or outside speculation.',
    wrongReasons: [
      'Words like "obviously reckless" inject personal judgment and editorial bias prohibited in an objective summary.',
      'Claiming 100% elimination of every medication error exaggerates the stated 62% dosage-entry reduction.',
      'Vendor profits are external economic speculation never stated in the hospital newsletter.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'T1', difficulty: 'intermediate', cognitiveProcess: 'analyze',
    prompt: 'A passage explains that daytime napping longer than 60 minutes can trigger groggy sleep inertia and delay nighttime sleep onset, whereas a 20-minute afternoon nap boosts alertness without disrupting circadian rhythm. Which inference is directly supported?',
    answer: 'Brief 20-minute naps protect nighttime sleep better',
    distractors: [
      'Every adult who skips afternoon naps develops chronic clinical insomnia',
      'Drinking espresso at midnight reverses deep sleep inertia instantly',
      'Children under five years old should never sleep more than 20 minutes',
    ],
    rationale: 'Because 60+ minute naps delay nighttime sleep onset while 20-minute naps boost alertness without disrupting circadian rhythm, the text directly supports inferring that shorter 20-minute naps preserve nighttime sleep better.',
    wrongReasons: [
      'The passage never claims that avoiding naps altogether causes chronic insomnia in adults.',
      'Caffeine and midnight espresso are outside details completely absent from the passage.',
      'Pediatric sleep needs for young children fall outside the scope of the passage\'s evidence.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'T1', difficulty: 'foundational', cognitiveProcess: 'comprehension',
    prompt: 'When reading a four-paragraph allied-health essay, where can the overarching Main Idea appear?',
    answer: 'Beginning, middle, end, or implied across paragraphs',
    distractors: [
      'Strictly inside the very first sentence of the opening paragraph',
      'Exclusively inside a italicized footnote beneath a numerical table',
      'Strictly inside the concluding sentence of the final paragraph',
    ],
    rationale: 'While topic sentences often appear first, authors frequently introduce a clinical anecdote or question before stating the thesis mid-passage, at the conclusion, or implicitly through converging details.',
    wrongReasons: [
      'Assuming the first sentence is always the main idea misleads readers whenever passages open with hooks or anecdotes.',
      'Table footnotes clarify units or sources rather than serving as the sole location for an essay\'s thesis.',
      'Some passages state the thesis upfront and end with a call to action or minor example rather than the thesis.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'T1', difficulty: 'intermediate', cognitiveProcess: 'analyze',
    prompt: 'A clinic report notes that patient no-show rates fell from 24% to 11% after launching automated SMS appointment reminders two days before visits. Which sentence acts as a Supporting Detail rather than the Main Idea?',
    answer: 'No-show rates dropped from 24% to 11%',
    distractors: [
      'Proactive digital outreach significantly improves outpatient clinic attendance',
      'Modern clinics can streamline scheduling efficiency through automated communication',
      'Reducing missed visits helps clinics serve more community patients daily',
    ],
    rationale: 'The concrete numerical measurement ("dropped from 24% to 11%") is a specific Supporting Detail providing quantitative proof for the broader Main Idea about automated appointment reminders.',
    wrongReasons: [
      'This broad generalization captures an overarching Main Idea rather than one specific supporting statistic.',
      'This overarching claim summarizes the broader communication theme across a full passage.',
      'This high-level benefit statement expresses a broad takeaway rather than a specific numerical supporting detail.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'T1', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'A dental hygiene bulletin notes that fluoride toothpaste remineralizes early enamel lesions, flossing removes interdental plaque unreachable by bristles, and limiting sugary sodas lowers acid exposure. Which headline best fits all three points?',
    answer: 'Daily Multi-Step Habits That Protect Tooth Enamel',
    distractors: [
      'Why Soft-Drink Manufacturers Should Label Calorie Counts Clearly',
      'Choosing Electric Toothbrushes Over Manual Nylon Bristles',
      'Surgical Root-Canal Recovery Guidelines for Adult Patients',
    ],
    rationale: 'The three details (fluoride toothpaste, flossing, and limiting sugary sodas) unite cleanly under one comprehensive topic: daily multi-step habits that protect enamel and oral health.',
    wrongReasons: [
      'Soft-drink calorie labeling narrows onto a policy argument absent from the three preventive hygiene points.',
      'Electric versus manual brush comparisons never appear in the bulletin\'s three preventive steps.',
      'Surgical root-canal recovery addresses invasive treatment rather than daily preventive enamel care.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'T1', difficulty: 'intermediate', cognitiveProcess: 'analyze',
    prompt: 'A study reports that hospital wards with quiet-hour lighting after 10:00 PM recorded 30% fewer requests for nighttime sleep medications and higher patient satisfaction scores. What logical conclusion follows directly?',
    answer: 'Dimmer evening ward environments aided patient rest',
    distractors: [
      'Hospital pharmacies should stop stocking all prescription sedatives immediately',
      'Bright hallway lights cause permanent visual impairment in hospitalized seniors',
      'Nursing shift changes should be abolished between sunset and sunrise',
    ],
    rationale: 'Fewer nighttime sleep-aid requests paired with higher patient satisfaction directly supports concluding that quieter, dimmer evening ward conditions improved patient rest.',
    wrongReasons: [
      'A 30% drop in sleep-medication requests does not justify eliminating all sedatives from hospital formularies.',
      'Nothing in the passage links bright hallway lighting to permanent retinal or visual damage.',
      'Eliminating overnight nursing shift changes is an extreme leap unsupported by the quiet-hour study.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'T1', difficulty: 'foundational', cognitiveProcess: 'comprehension',
    prompt: 'When an ATI TEAS 7 question asks for a "logical inference," what boundary must the correct answer strictly obey?',
    answer: 'Directly grounded in explicit passage evidence',
    distractors: [
      'Relies on outside medical school facts not mentioned in the text',
      'Repeats an extreme generalization using words like always or never',
      'Expresses the test-taker\'s personal opinion about healthcare policy',
    ],
    rationale: 'A valid reading inference bridges directly from explicit facts stated in the passage without importing unstated outside knowledge, extreme leaps, or personal bias.',
    wrongReasons: [
      'TEAS Reading tests text comprehension, so outside clinical trivia absent from the passage often acts as a trap.',
      'Absolute extremes ("always," "never," "proves beyond doubt") typically overreach what short passages actually establish.',
      'Personal policy opinions have no evidentiary basis inside the provided reading text.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'T1', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'A physical therapy pamphlet notes: "Patients recovering from knee arthroscopy who begin guided range-of-motion exercises within 48 hours regain full flexion faster than patients who remain immobile for two weeks." Which summary avoids distortion?',
    answer: 'Early guided motion speeds post-arthroscopy knee flexion',
    distractors: [
      'All knee-surgery patients should run five miles within two days',
      'Two weeks of strict bed rest guarantees permanent knee stiffness forever',
      'Physical therapists replace orthopedic surgeons during post-operative discharge',
    ],
    rationale: 'The concise statement accurately preserves both key qualifiers—"early guided motion" (within 48 hours) and "faster return of knee flexion"—without exaggerating into running or permanent disability.',
    wrongReasons: [
      'Guided range-of-motion exercises are gentle rehabilitative movements, not high-impact five-mile runs.',
      'Slower recovery relative to early mobility does not mean permanent lifelong stiffness is guaranteed.',
      'Physical therapists collaborate alongside orthopedic surgeons rather than replacing them at discharge.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'T1', difficulty: 'advanced', cognitiveProcess: 'evaluate',
    prompt: 'A three-paragraph essay opens with a vivid story about a marathoner collapsing from hyponatremia after overdrinking plain water, then devotes paragraphs two and three to explaining electrolyte balance and smart race-day fluid plans. Why did the author include paragraph one?',
    answer: 'Illustrates the central warning with a concrete hook',
    distractors: [
      'Proves marathon running should be banned for amateur adult athletes',
      'Serves as the sole statistical dataset proving electrolyte formulas',
      'Distracts readers away from the essay\'s main topic of fluid balance',
    ],
    rationale: 'Opening with a concrete clinical anecdote engages readers and illustrates the real-world stakes of overhydration before paragraphs two and three unpack the physiological thesis.',
    wrongReasons: [
      'The essay explains safe race-day fluid balance rather than advocating a ban on amateur marathons.',
      'One individual runner\'s collapse is a qualitative anecdote rather than a formal statistical dataset.',
      'The opening story directly reinforces rather than distracts from the essay\'s hydration theme.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'T1', difficulty: 'intermediate', cognitiveProcess: 'comprehension',
    prompt: 'Which element should ALWAYS be excluded when crafting an objective summary of a multi-paragraph health article?',
    answer: 'Minor anecdotes and personal reader judgments',
    distractors: [
      'The overarching central claim connecting all body paragraphs',
      'Core factual findings supporting the author\'s main conclusion',
      'Accurate neutral phrasing reflecting the author\'s actual scope',
    ],
    rationale: 'An objective summary distills the central thesis and major supporting points in neutral language while trimming trivial anecdotes, verbatim tangents, and the reader\'s own value judgments.',
    wrongReasons: [
      'The overarching central claim is the essential anchor that every valid summary must preserve.',
      'Core factual findings give the summary substance and explain how the author backs the main claim.',
      'Neutral, accurate wording reflecting the passage\'s scope is the hallmark of an objective summary.',
    ],
  },

  // --- Topic 1.2: Procedural Sequences, Directions & Graphics (11 items) ---
  {
    unit: 1, topicId: '1.2', practiceId: 'T1', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'A medication label instructs: "Shake suspension vigorously for 15 seconds prior to measuring 5 mL with the oral syringe, and refrigerate the bottle immediately after closing the child-resistant cap." Which step occurs FIRST?',
    answer: 'Shake the suspension bottle for 15 seconds',
    distractors: [
      'Draw up 5 mL into the oral dosing syringe immediately',
      'Place the bottle inside the refrigerator before opening it',
      'Tighten the child-resistant cap before measuring any liquid',
    ],
    rationale: 'Because shaking occurs "prior to measuring," the exact chronological order is (1) shake 15 seconds, (2) measure 5 mL, (3) close cap, and (4) refrigerate.',
    wrongReasons: [
      'Measuring before shaking risks uneven drug concentration and violates the explicit "prior to" sequence.',
      'Refrigeration happens last—after closing the cap—not before preparing the dose.',
      'Closing the child-resistant cap happens after measuring the 5 mL dose, not first.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'T1', difficulty: 'foundational', cognitiveProcess: 'recall',
    prompt: 'While studying an 800-page Anatomy textbook, a pre-nursing student needs the exact page numbers mentioning the "sinoatrial node." Which book feature provides an alphabetical list of topics paired with exact page numbers?',
    answer: 'The Index at the back',
    distractors: [
      'The Glossary defining key medical terms without page citations',
      'The Table of Contents showing broad chapter titles up front',
      'The Preface describing the textbook author\'s teaching philosophy',
    ],
    rationale: 'An Index appears at the back of a textbook and maps specific terms alphabetically to every exact page where they appear, whereas a Glossary defines terms and the Table of Contents lists broad chapters.',
    wrongReasons: [
      'A Glossary gives alphabetical word definitions rather than pinpointing every page occurrence of a concept.',
      'The Table of Contents displays broad unit and chapter headings rather than fine-grained anatomical terms.',
      'A Preface introduces the book\'s purpose and acknowledgments without indexing anatomical structures.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'T1', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'A blood-pressure screening flyer states: "Rest seated quietly for 5 minutes before cuff inflation; avoid caffeine for 30 minutes prior to arrival, and keep feet flat on the floor during measurement." Which step occurs LAST?',
    answer: 'Keep feet flat on the floor during cuff inflation',
    distractors: [
      'Avoid drinking caffeinated coffee 30 minutes before arrival',
      'Sit quietly in the waiting chair for 5 minutes before cuffing',
      'Walk briskly to the clinic right before entering the exam room',
    ],
    rationale: 'Chronological order runs: (1) avoid caffeine 30 min prior to arrival, (2) rest seated 5 min before inflation, and (3) keep feet flat during cuff measurement—making posture during inflation last.',
    wrongReasons: [
      'Avoiding caffeine occurs 30 minutes prior to arriving at the clinic—the earliest step in the sequence.',
      'Sitting quietly for 5 minutes happens before cuff inflation rather than during the final measurement.',
      'Walking briskly right before blood pressure measurement is never instructed and would skew readings.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'T1', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'A bar chart titled "Regional Clinic Visits (in Hundreds)" shows North Clinic at bar height 14.5 and South Clinic at bar height 9.0. How many more visits did North Clinic record than South Clinic?',
    answer: '550 more clinic visits',
    distractors: [
      '5.5 more clinic visits',
      '55 more clinic visits',
      '2,350 more clinic visits',
    ],
    rationale: 'Reading the title unit "(in Hundreds)" is critical: 14.5 - 9.0 = 5.5 hundreds = 5.5 x 100 = 550 more visits at North Clinic.',
    wrongReasons: [
      '5.5 forgets to apply the chart title scale factor "(in Hundreds)" to the raw axis difference.',
      '55 multiplies by 10 instead of 100 when applying the "(in Hundreds)" chart unit.',
      '2,350 adds the two clinic totals together (1,450 + 900) instead of finding the difference.',
    ],
    mathCheck: () => {
      assert(approx((14.5 - 9.0) * 100, 550, 1e-4), 'teas-chart-hundreds-diff');
    },
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'T1', difficulty: 'intermediate', cognitiveProcess: 'analyze',
    prompt: 'A hospital quality poster displays a bar graph comparing two years of handwashing compliance (92% vs. 95%), but the vertical y-axis begins at 90% instead of 0%, making the 95% bar appear nearly three times taller than 92%. What visual issue does this create?',
    answer: 'Truncated axis exaggerates a modest 3% gain',
    distractors: [
      'Improves visual accuracy by doubling the true percentage difference',
      'Eliminates the need for any title, legend, or numerical labels',
      'Proves compliance tripled across hospital departments in one year',
    ],
    rationale: 'Starting a bar graph\'s y-axis at 90% instead of 0% (a truncated axis) visually distorts a modest 3-percentage-point improvement into looking like a dramatic 2.5x jump.',
    wrongReasons: [
      'Distorting bar proportions decreases visual honesty rather than improving accuracy.',
      'Clear titles, units, and zero-based baselines remain essential for honest bar-graph communication.',
      'Compliance rose from 92% to 95% (+3 percentage points), nowhere near tripling.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'T1', difficulty: 'foundational', cognitiveProcess: 'comprehension',
    prompt: 'In a multi-column clinic vaccination schedule table, an asterisk (*) appears beside "Live Attenuated Influenza Vaccine" with a matching footnote below the table. Why must a reader check that footnote?',
    answer: 'Reveals critical exceptions or eligibility limits',
    distractors: [
      'Marks the single most popular vaccine recommended for every age',
      'Indicates the entire row contains obsolete printing mistakes',
      'Replaces the need to read the column headers or dosage units',
    ],
    rationale: 'Table footnotes communicate essential clinical caveats—such as contraindications, age brackets, or unit scaling—that directly alter how a row must be interpreted.',
    wrongReasons: [
      'Asterisks flag special notes or restrictions rather than signaling universal popularity across all ages.',
      'Published clinical tables use footnotes for qualifications and exceptions, not to mark printing errors.',
      'Footnotes supplement column headers and units rather than replacing them.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'T1', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'A sterile-glove guide reads: "Perform hand hygiene before opening the outer wrapper; don the dominant-hand glove first by touching only the folded inner cuff, then slide gloved fingers beneath the second glove\'s outer cuff." Which surface may your bare hand touch on the first glove?',
    answer: 'Only the folded inner cuff',
    distractors: [
      'The sterile outer fingertips and palm of the first glove',
      'Both the inner and outer surfaces of the second sterile glove',
      'The non-sterile countertop immediately before pulling on gloves',
    ],
    rationale: 'The instructions explicitly restrict bare-hand contact to "only the folded inner cuff" so the exterior surface of the glove remains sterile.',
    wrongReasons: [
      'Touching the outer fingertips or palm with bare skin contaminates the sterile working surface.',
      'The second glove is donned using already-gloved fingers beneath its outer cuff, not bare hands.',
      'Touching a non-sterile countertop after hand hygiene breaks aseptic sequence prior to gloving.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'T1', difficulty: 'foundational', cognitiveProcess: 'comprehension',
    prompt: 'Which graphic format is BEST suited for illustrating how a single hospital budget (100%) is partitioned into fixed percentage slices across nursing staff, supplies, facilities, and technology?',
    answer: 'Pie chart (circle graph)',
    distractors: [
      'Scatterplot testing correlation between two continuous lab values',
      'Line graph tracking hourly patient body temperature over 24 hours',
      'Geographic choropleth map showing state-by-state pollen counts',
    ],
    rationale: 'A pie chart (circle graph) displays parts of a single 100% whole cleanly, making proportional budget shares immediately clear.',
    wrongReasons: [
      'Scatterplots display relationships between two continuous numeric variables rather than parts of one 100% whole.',
      'Line graphs track continuous change over time rather than static percentage shares of one budget.',
      'Choropleth maps represent geographic spatial distributions rather than departmental budget percentages.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'T1', difficulty: 'foundational', cognitiveProcess: 'comprehension',
    prompt: 'Which graph type is MOST appropriate for visualizing continuous changes in a patient\'s systolic blood pressure recorded every two hours across a 24-hour hospital stay?',
    answer: 'Line graph',
    distractors: [
      'Pie chart dividing 100% of total blood pressure readings into wedges',
      'Venn diagram overlapping shared anatomical heart structures',
      'Flowchart depicting emergency evacuation exits by floor',
    ],
    rationale: 'A line graph plots a continuous measurement against chronological time intervals, making upward/downward clinical trends and spikes immediately legible.',
    wrongReasons: [
      'Pie charts display proportions of a single whole and cannot meaningfully show sequential time-series trends.',
      'Venn diagrams compare overlapping set memberships rather than continuous 24-hour vital-sign trajectories.',
      'Flowcharts map decision or procedural paths rather than quantitative measurements over time.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'T1', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'A lab checklist states: "Unless the urine specimen is analyzed within 60 minutes of collection, refrigerate it at 4°C; do NOT freeze the tube." A sample collected at 9:15 AM cannot be tested until 11:00 AM. What must the technician do?',
    answer: 'Refrigerate the specimen at 4°C',
    distractors: [
      'Leave the sample at room temperature until 11:00 AM',
      'Place the tube immediately inside a -20°C freezer',
      'Discard the tube automatically after 30 minutes',
    ],
    rationale: 'Between 9:15 AM and 11:00 AM is 105 minutes—exceeding the 60-minute limit—so the conditional rule requires refrigerating at 4°C without freezing.',
    wrongReasons: [
      'Leaving the specimen at room temperature for 105 minutes violates the 60-minute stability rule.',
      'The protocol explicitly warns "do NOT freeze the tube," ruling out a -20°C freezer.',
      'No 30-minute discard rule appears in the checklist; refrigeration preserves the sample safely.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'T1', difficulty: 'foundational', cognitiveProcess: 'comprehension',
    prompt: 'How does a textbook **Glossary** differ from a **Bibliography** (or References list)?',
    answer: 'Glossary defines terms; Bibliography lists cited sources',
    distractors: [
      'Glossary lists chapter titles; Bibliography defines Latin prefixes',
      'Both sections provide identical alphabetical page-number locators',
      'Bibliography appears at the front while Glossary lists author biographies',
    ],
    rationale: 'A Glossary is a mini-dictionary defining specialized vocabulary used in the text, whereas a Bibliography/References section documents the published sources cited by the author.',
    wrongReasons: [
      'Table of Contents lists chapter titles, and a Glossary (not a Bibliography) defines specialized terms.',
      'Alphabetical page-number locators belong to an Index rather than a Glossary or Bibliography.',
      'Bibliographies and Glossaries typically appear as back matter rather than author biographies.',
    ],
  },

  // --- Topic 1.3: Craft, Text Structure, Point of View & Author's Purpose (11 items) ---
  {
    unit: 1, topicId: '1.3', practiceId: 'T1', difficulty: 'foundational', cognitiveProcess: 'comprehension',
    prompt: 'A newspaper op-ed argues: "State lawmakers must expand loan-repayment grants for rural nurse practitioners immediately if we hope to keep county clinics open." What is the author\'s primary purpose?',
    answer: 'To persuade readers to support rural grants',
    distractors: [
      'To entertain readers with a fictional hospital drama story',
      'To provide step-by-step instructions for drawing arterial blood',
      'To summarize neutral historical census figures without taking sides',
    ],
    rationale: 'Modal imperative language ("must expand ... immediately") advocating a specific legislative policy clearly signals a Persuasive purpose.',
    wrongReasons: [
      'The op-ed urges concrete public policy action rather than telling an entertaining fictional narrative.',
      'No clinical procedural directions appear in this legislative argument.',
      'Taking an explicit policy stance goes well beyond neutral, detached historical summary.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'T1', difficulty: 'foundational', cognitiveProcess: 'comprehension',
    prompt: 'A physiology textbook explains that elevated dietary sodium increases water retention, which expands plasma volume and consequently elevates systemic arterial blood pressure. Which text structure organizes this explanation?',
    answer: 'Cause-and-Effect',
    distractors: [
      'Compare-and-Contrast weighing two competing diet programs',
      'Chronological autobiography recounting a scientist\'s childhood',
      'Spatial layout describing hospital clinic room dimensions',
    ],
    rationale: 'Tracing a chain of physiological triggers ("increases ... which expands ... consequently elevates") exemplifies the Cause-and-Effect organizational structure.',
    wrongReasons: [
      'No two competing diet programs are contrasted side by side in this physiological chain.',
      'The excerpt explains a biological mechanism rather than a personal chronological life story.',
      'Spatial description maps physical locations rather than sequential physiological causation.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'T1', difficulty: 'foundational', cognitiveProcess: 'comprehension',
    prompt: 'An allied-health guide states: "Whereas Type 1 diabetes stems from autoimmune destruction of pancreatic beta cells, Type 2 diabetes primarily involves progressive cellular insulin resistance; however, both require careful blood-glucose monitoring." Which text structure is used?',
    answer: 'Compare-and-Contrast',
    distractors: [
      'Problem-and-Solution outlining hospital staffing budgets',
      'Spatial description mapping abdominal organ locations',
      'Step-by-step chronological recipe for preparing lab agar',
    ],
    rationale: 'Signal words "whereas," "however," and "both" explicitly highlight differences and shared similarities between Type 1 and Type 2 diabetes, marking Compare-and-Contrast.',
    wrongReasons: [
      'The sentence weighs two disease mechanisms rather than proposing an operational fix for staffing budgets.',
      'No anatomical left/right/superior spatial room or organ layout is being described.',
      'No numbered chronological lab preparation steps appear in the passage.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'T1', difficulty: 'intermediate', cognitiveProcess: 'analyze',
    prompt: 'Comparing two descriptions of a meticulous lab supervisor—one calls her "thorough and exacting," while another calls her "obsessive and nitpicking"—illustrates a contrast in which linguistic feature?',
    answer: 'Connotative meaning (emotional tone)',
    distractors: [
      'Literal alphabetical order inside a medical glossary',
      'Strict mathematical equivalence across metric units',
      'First-person versus second-person grammatical pronouns',
    ],
    rationale: 'Both phrases share a similar denotation (paying close attention to detail), yet "thorough/exacting" carries a positive connotation while "obsessive/nitpicking" carries a negative connotation.',
    wrongReasons: [
      'Alphabetical dictionary ordering does not explain why two near-synonyms convey opposite approval and criticism.',
      'Metric unit equivalence belongs to quantitative measurement rather than figurative or emotional word tone.',
      'Both phrases describe the supervisor in third-person adjectives rather than altering pronoun point of view.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'T1', difficulty: 'foundational', cognitiveProcess: 'comprehension',
    prompt: 'A clinical handbook written with direct commands—"Place the pulse oximeter securely on a warm fingertip and wait ten seconds for a steady waveform"—uses which grammatical point of view?',
    answer: 'Second-person imperative ("you" understood)',
    distractors: [
      'First-person personal narrative using "I" and "my"',
      'Third-person omniscient storytelling describing characters\' thoughts',
      'Passive historical past tense recounting nineteenth-century medicine',
    ],
    rationale: 'Instructional manuals rely on second-person imperative verbs ("Place," "wait") with an understood "you" to deliver clear, actionable steps directly to the reader.',
    wrongReasons: [
      'First-person narratives center on the speaker ("I placed") rather than issuing direct reader commands.',
      'Third-person omniscient point of view belongs to fiction rather than clinical procedure steps.',
      'The commands are written in active present-tense imperatives, not passive past-tense history.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'T1', difficulty: 'intermediate', cognitiveProcess: 'analyze',
    prompt: 'Why might a public health article on asthma open with a short narrative about an eight-year-old boy struggling to breathe on a high-ozone afternoon before presenting EPA air-quality statistics?',
    answer: 'Builds human empathy before introducing data',
    distractors: [
      'Replaces the need for any scientific air-quality statistics',
      'Proves ozone is the sole trigger of pediatric asthma worldwide',
      'Turns the article into a purely fictional children\'s bedtime story',
    ],
    rationale: 'Authors pair concrete human anecdotes with statistical evidence to foster reader engagement and illustrate how abstract air-quality numbers affect real patients.',
    wrongReasons: [
      'The narrative complements rather than replaces the quantitative EPA statistics that follow.',
      'One child\'s story illustrates an ozone trigger without claiming ozone is the only asthma cause globally.',
      'An illustrative vignette inside a public health report does not convert the essay into children\'s fiction.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'T1', difficulty: 'foundational', cognitiveProcess: 'comprehension',
    prompt: 'A medical memoir recounts a flight nurse\'s first night-shift helicopter rescue using vivid sensory imagery and personal reflection. What is the author\'s primary purpose?',
    answer: 'To entertain and share personal experience',
    distractors: [
      'To instruct mechanics on turbine engine oil-filter changes',
      'To persuade legislators to cut aviation fuel excise taxes',
      'To provide an exhaustive dictionary of orthopedic terminology',
    ],
    rationale: 'First-person memoirs rich in sensory detail and personal reflection are written primarily to entertain, engage, and illuminate lived human experience.',
    wrongReasons: [
      'A personal flight-nurse memoir does not function as an aircraft mechanic\'s technical maintenance manual.',
      'Sharing a dramatic shift reflection does not advocate a legislative tax cut.',
      'Memoirs tell chronological stories rather than compiling alphabetical orthopedic definitions.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'T1', difficulty: 'intermediate', cognitiveProcess: 'analyze',
    prompt: 'In the sentence "The immune system\'s white blood cells patrol the bloodstream like vigilant night watchmen guarding a fortress," what literary device does the author use to clarify biology?',
    answer: 'Simile (explicit comparison using "like")',
    distractors: [
      'Alliteration repeating identical opening consonant sounds across every word',
      'Onomatopoeia imitating physical acoustic sounds such as buzz or hiss',
      'Chronological flashback jumping backward fifty years in history',
    ],
    rationale: 'Explicitly comparing white blood cells to vigilant night watchmen using the word "like" is a textbook Simile that helps lay readers visualize immune surveillance.',
    wrongReasons: [
      'The comparison does not rely on repeating identical initial consonant sounds across words.',
      'Onomatopoeia uses sound-imitating words (buzz, clang), absent from this visual analogy.',
      'No jump backward in historical time occurs in this biological comparison.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'T1', difficulty: 'intermediate', cognitiveProcess: 'comprehension',
    prompt: 'A hospital policy memo states concisely: "Effective May 1, all visitor badges expire at 8:00 PM; overnight family caregivers must register at the main desk." Which word best describes the author\'s Tone?',
    answer: 'Formal and matter-of-fact',
    distractors: [
      'Sarcastic and mocking toward hospital visitors',
      'Nostalgic and sentimental about past hospital architecture',
      'Playful and humorous to amuse pediatric patients',
    ],
    rationale: 'Clear, direct, neutral institutional phrasing without emotional adjectives or irony establishes a Formal, matter-of-fact Tone appropriate for official hospital policy.',
    wrongReasons: [
      'Nothing in the straightforward policy wording mocks or belittles visiting family members.',
      'The memo addresses upcoming operational rules rather than reminiscing nostalgically about the past.',
      'No jokes, puns, or playful language appear in the policy notice.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'T1', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'Which set of transitional words most strongly signals a Chronological / Sequence text structure in a clinical case report?',
    answer: 'Initially, subsequently, meanwhile, finally',
    distractors: [
      'Similarly, likewise, whereas, on the other hand',
      'Therefore, consequently, because, as a result',
      'For example, specifically, such as, notably',
    ],
    rationale: 'Temporal transitions ("initially," "subsequently," "meanwhile," "finally") order clinical events cleanly across time in a Chronological/Sequence structure.',
    wrongReasons: [
      '"Similarly" and "whereas" signal Compare-and-Contrast relationships rather than time sequence.',
      '"Therefore" and "consequently" signal Cause-and-Effect logic rather than pure time order.',
      '"For example" and "such as" introduce illustrative examples rather than chronological steps.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'T1', difficulty: 'advanced', cognitiveProcess: 'evaluate',
    prompt: 'An article written for a cardiology journal uses dense terms like "myocardial ischemia" and "beta-adrenergic blockade," whereas a clinic discharge sheet explains "reduced blood flow to the heart muscle" and "medicine that slows heart rate." What craft principle explains this difference?',
    answer: 'Adapting vocabulary and register to target audience',
    distractors: [
      'Proving the discharge sheet contains scientifically inaccurate medicine',
      'Demonstrating the journal author forgot plain English vocabulary',
      'Shifting from a factual document into an emotional persuasive editorial',
    ],
    rationale: 'Skilled writers tailor technical register to audience literacy: peer cardiologists expect precise Latin/Greek terminology, while recovering patients require clear, plain-language explanations.',
    wrongReasons: [
      'Plain-language patient education preserves full medical accuracy without sacrificing scientific rigor.',
      'Using specialized nomenclature in a peer-reviewed journal reflects domain conventions, not forgotten vocabulary.',
      'Both texts remain informative rather than transforming into emotional persuasive editorials.',
    ],
  },

  // --- Topic 1.4: Facts, Opinions, Bias & Stereotypes (11 items) ---
  {
    unit: 1, topicId: '1.4', practiceId: 'T1', difficulty: 'foundational', cognitiveProcess: 'comprehension',
    prompt: 'Which statement from a hospital wellness brochure is a verifiable FACT rather than an opinion?',
    answer: 'Adults average 7 to 9 hours of recommended nightly sleep',
    distractors: [
      'Morning jogging is far more enjoyable than evening weight training',
      'Hospital cafeterias ought to ban every single dessert item permanently',
      'Nurses who work night shifts possess the most admirable work ethic',
    ],
    rationale: 'Published clinical sleep guidelines (7–9 hours for adults) can be verified objectively against public health records, whereas "more enjoyable," "ought to ban," and "most admirable" express value opinions.',
    wrongReasons: [
      '"More enjoyable" reflects subjective personal exercise preference rather than a measurable fact.',
      '"Ought to ban" advocates a subjective policy opinion rather than stating verifiable data.',
      '"Most admirable" makes a subjective moral value judgment impossible to measure empirically.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'T1', difficulty: 'foundational', cognitiveProcess: 'comprehension',
    prompt: 'Which statement expresses an OPINION rather than an objectively verifiable fact?',
    answer: 'Electronic charting is the best innovation in nursing history',
    distractors: [
      'The human adult skeleton normally contains 206 distinct bones',
      'Normal adult resting heart rate ranges from 60 to 100 beats per minute',
      'Our regional medical center opened its pediatric wing in March 2019',
    ],
    rationale: 'Calling electronic charting "the best innovation in nursing history" makes a superlative value judgment that cannot be empirically proven true or false.',
    wrongReasons: [
      'The count of 206 bones in a typical adult skeleton is an empirically verifiable anatomical fact.',
      'The standard adult resting heart-rate reference range (60–100 bpm) is a documented clinical fact.',
      'A hospital wing\'s opening date can be verified objectively in municipal and hospital records.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'T1', difficulty: 'intermediate', cognitiveProcess: 'analyze',
    prompt: 'A commentary complains: "Younger clinicians today are hopelessly addicted to phone screens and lack real bedside empathy." Which flaw undermines this statement?',
    answer: 'Generational stereotype lacking individual evidence',
    distractors: [
      'Objective longitudinal clinical trial across fifty hospitals',
      'Neutral statistical summary of electronic health record timestamps',
      'Balanced comparison evaluating strengths of every age cohort',
    ],
    rationale: 'Sweeping a loaded negative trait ("hopelessly addicted ... lack empathy") onto an entire age demographic without individual evidence is a textbook Stereotype.',
    wrongReasons: [
      'No longitudinal hospital trial or objective measurement supports this sweeping generalization.',
      'Emotionally loaded diction ("hopelessly addicted") contradicts neutral statistical reporting.',
      'The claim attacks one entire cohort one-sidedly rather than comparing cohorts fairly.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'T1', difficulty: 'intermediate', cognitiveProcess: 'analyze',
    prompt: 'A beverage company funds an article praising its sports drink while quoting only three hand-picked athletes and omitting independent lab tests showing excessive sugar content. Which form of bias is present?',
    answer: 'Selection bias and financial conflict of interest',
    distractors: [
      'Double-blind peer-reviewed neutrality across global clinics',
      'Strict adherence to scientific control-group methodology',
      'Unbiased meta-analysis synthesizing every published nutrition trial',
    ],
    rationale: 'Cherry-picking three favorable endorsements while hiding unfavorable lab findings under sponsor funding combines Selection Bias with commercial conflict of interest.',
    wrongReasons: [
      'Sponsor-funded cherry-picking is the exact opposite of double-blind peer-reviewed neutrality.',
      'Three promotional athlete quotes lack any randomized control group or experimental rigor.',
      'A genuine meta-analysis includes unfavorable as well as favorable peer-reviewed studies.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'T1', difficulty: 'intermediate', cognitiveProcess: 'comprehension',
    prompt: 'Why is the sentence "The 2024 hospital expansion added 40 beds and represents a stunning triumph of visionary leadership" classified as a MIXED fact-and-opinion statement?',
    answer: 'Pairs a verifiable bed count with subjective praise',
    distractors: [
      'Both clauses are purely verifiable architectural numbers',
      'Neither clause contains any measurable factual detail',
      'The year 2024 is an opinion rather than a calendar fact',
    ],
    rationale: '"Added 40 beds in 2024" is an objectively verifiable fact, while "stunning triumph of visionary leadership" injects subjective value praise—making the sentence a Fact-Opinion hybrid.',
    wrongReasons: [
      '"Stunning triumph" and "visionary" are subjective judgments rather than verifiable architectural numbers.',
      'The addition of 40 beds in 2024 is a concrete, checkable factual detail.',
      'Calendar dates such as 2024 are factual records rather than personal opinions.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'T1', difficulty: 'foundational', cognitiveProcess: 'comprehension',
    prompt: 'How does Tone differ from Mood when analyzing a healthcare narrative?',
    answer: 'Tone is the author\'s attitude; Mood is the reader\'s feeling',
    distractors: [
      'Tone applies only to poetry; Mood applies only to bar graphs',
      'Mood is the author\'s credentials; Tone is the font size used',
      'Both terms identically measure a passage\'s word count per page',
    ],
    rationale: 'Tone reflects the author\'s attitude toward the topic (conveyed through word choice and syntax), whereas Mood describes the emotional atmosphere evoked within the reader.',
    wrongReasons: [
      'Both Tone and Mood apply broadly across prose narratives, essays, and health communications—not only poetry.',
      'Author credentials establish ethos/credibility, and typography does not define literary Tone.',
      'Word count per page measures text length rather than authorial attitude or emotional atmosphere.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'T1', difficulty: 'intermediate', cognitiveProcess: 'analyze',
    prompt: 'Which pair of words best illustrates **loaded language** designed to sway reader emotion rather than report clinical events neutrally?',
    answer: '"Reckless scheme" instead of "proposed protocol"',
    distractors: [
      '"37 degrees Celsius" instead of "98.6 degrees Fahrenheit"',
      '"Oral suspension" instead of "liquid medication"',
      '"Twelve patients" instead of "a dozen study participants"',
    ],
    rationale: 'Replacing neutral "proposed protocol" with emotionally charged "reckless scheme" injects strong negative judgment designed to bias the reader before examining evidence.',
    wrongReasons: [
      '37°C and 98.6°F are mathematically identical neutral temperature scales with zero emotional spin.',
      'Oral suspension and liquid medication are neutral clinical synonyms without persuasive loading.',
      'Twelve patients and a dozen participants convey identical neutral quantities.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'T1', difficulty: 'intermediate', cognitiveProcess: 'comprehension',
    prompt: 'What is **confirmation bias** when a student researches a contested dietary supplement online?',
    answer: 'Seeking sources that agree while ignoring contrary data',
    distractors: [
      'Cross-checking medical claims across three peer-reviewed journals',
      'Recording exact p-values and sample sizes from clinical studies',
      'Asking a registered dietitian to critique conflicting study designs',
    ],
    rationale: 'Confirmation bias occurs when a reader actively searches for or favors evidence matching their preexisting belief while dismissing credible contradictory studies.',
    wrongReasons: [
      'Cross-checking peer-reviewed journals actively combats bias rather than exemplifying confirmation bias.',
      'Documenting sample sizes and p-values reflects rigorous objective evaluation.',
      'Inviting expert critique of conflicting evidence helps counteract personal preconceptions.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'T1', difficulty: 'foundational', cognitiveProcess: 'comprehension',
    prompt: 'Suppose a brochure falsely writes "Water freezes at 10°C at standard atmospheric pressure." Should this sentence be categorized as an incorrect FACTUAL CLAIM or an OPINION?',
    answer: 'An incorrect factual claim (empirically testable)',
    distractors: [
      'A personal opinion because the number happens to be wrong',
      'A persuasive metaphor illustrating cold winter weather',
      'A valid subjective preference varying from person to person',
    ],
    rationale: 'Facts and opinions are distinguished by testability, not truth value: freezing temperature is empirically measurable (0°C, not 10°C), making the sentence a false factual claim rather than an opinion.',
    wrongReasons: [
      'Being factually wrong does not convert a measurable scientific claim into a subjective personal opinion.',
      'The sentence states a literal physical measurement rather than a figurative metaphor.',
      'Water\'s freezing point at standard pressure does not vary according to personal preference.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'T1', difficulty: 'intermediate', cognitiveProcess: 'analyze',
    prompt: 'How can an author demonstrate **balanced, unbiased reporting** when writing about a new hospital shift-scheduling software?',
    answer: 'Presents documented benefits alongside reported staff drawbacks',
    distractors: [
      'Quotes solely the software sales director\'s promotional slide deck',
      'Uses exclamation points and insults to attack hesitant nurses',
      'Hides software outage incidents so the article stays upbeat',
    ],
    rationale: 'Balanced reporting weighs verified strengths (such as reduced overtime) alongside documented limitations (such as learning curve or outages) from multiple affected perspectives.',
    wrongReasons: [
      'Relying exclusively on a vendor sales pitch introduces severe commercial bias.',
      'Attacking hesitant nurses with loaded insults abandons objective journalism.',
      'Suppressing documented service outages intentionally commits serious bias by selective omission of unfavorable records.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'T1', difficulty: 'advanced', cognitiveProcess: 'evaluate',
    prompt: 'A local blog writes: "Ever since the city built two bike lanes, emergency visits for wrist sprains rose 8%—proving bike lanes are a public safety menace!" Which TWO critical-reading weaknesses appear here?',
    answer: 'Loaded language and correlation-equals-causation leap',
    distractors: [
      'Peer-reviewed double-blinding and excessive sample size',
      'Neutral clinical tone and controlled experimental randomization',
      'Objective secondary synthesis and transparent author disclosure',
    ],
    rationale: 'Labeling bike lanes a "public safety menace" uses loaded language, and blaming them solely from a concurrent 8% stat (ignoring population growth or icy winter weather) commits a correlation-to-causation fallacy.',
    wrongReasons: [
      'No peer-reviewed double-blind experiment or large controlled sample exists in the blog post.',
      'Calling infrastructure a "menace" is emotionally charged rather than neutral or randomized.',
      'The post leaps to a polemical accusation rather than offering transparent, balanced synthesis.',
    ],
  },

  // --- Topic 1.5: Integrating Evidence, Primary Sources & Medical Claims (10 items) ---
  {
    unit: 1, topicId: '1.5', practiceId: 'T1', difficulty: 'foundational', cognitiveProcess: 'comprehension',
    prompt: 'Which document is a **Primary Source** for a nursing student researching the 1918 influenza pandemic?',
    answer: 'A 1918 field nurse\'s handwritten hospital diary',
    distractors: [
      'A 2024 documentary summarizing 1918 mortality statistics',
      'A modern college history textbook chapter on early public health',
      'An online encyclopedia entry comparing three twentieth-century pandemics',
    ],
    rationale: 'A handwritten diary written firsthand during 1918 is a contemporaneous Primary Source, whereas later documentaries, textbooks, and encyclopedias are Secondary/Tertiary interpretations.',
    wrongReasons: [
      'A modern 2024 documentary interprets historical records from decades later, making it a Secondary Source.',
      'College history textbooks synthesize earlier research and are classic Secondary Sources.',
      'Encyclopedias compile overview summaries from secondary literature rather than offering firsthand primary testimony.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'T1', difficulty: 'foundational', cognitiveProcess: 'comprehension',
    prompt: 'Which resource offers the HIGHEST evidentiary credibility when evaluating whether a new blood-pressure medication reduces stroke risk?',
    answer: 'Recent peer-reviewed randomized controlled trial',
    distractors: [
      'Anonymous social-media review from one satisfied customer',
      'Undated wellness blog post selling affiliate herbal capsules',
      'Newspaper opinion column written by a retired sports broadcaster',
    ],
    rationale: 'A recent peer-reviewed randomized controlled trial published in a medical journal applies rigorous blinding, control groups, and independent expert vetting.',
    wrongReasons: [
      'A single anonymous testimonial lacks verification, sample size, and scientific control.',
      'An undated affiliate blog carries commercial bias and lacks peer-reviewed validation.',
      'An editorial by a non-medical commentator offers personal opinion rather than clinical evidence.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'T1', difficulty: 'intermediate', cognitiveProcess: 'analyze',
    prompt: 'Passage A argues that extending clinic hours to 8:00 PM improves medication adherence among hourly workers. Passage B notes evening shifts raise utility and staffing expenses by 14%. How do the two passages relate?',
    answer: 'Passage B adds an economic trade-off to Passage A',
    distractors: [
      'Passage B proves evening clinics fail to help hourly workers',
      'Passage A and Passage B make identical financial claims',
      'Passage B contradicts Passage A by claiming staffing costs zero',
    ],
    rationale: 'Synthesizing both texts shows Passage B does not deny Passage A\'s adherence benefit; instead, it introduces an operational cost trade-off leaders must weigh when deciding hours.',
    wrongReasons: [
      'Noting a 14% operating cost increase does not disprove improved patient medication adherence.',
      'Passage A focuses on patient adherence while Passage B focuses on clinic expenses—distinct dimensions.',
      'Passage B explicitly states costs rise by 14% rather than claiming zero staffing cost.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'T1', difficulty: 'intermediate', cognitiveProcess: 'analyze',
    prompt: 'A speaker rejects a cardiologist\'s cholesterol guidelines by saying, "Don\'t listen to Dr. Kim—she drives an old rusty sedan!" Which logical fallacy is the speaker committing?',
    answer: 'Ad Hominem (attacking the person, not evidence)',
    distractors: [
      'Controlled empirical replication across independent clinics',
      'Inductive statistical sampling from a representative cohort',
      'Deductive syllogism grounded in verified lipid biomarkers',
    ],
    rationale: 'Dismissing clinical evidence by mocking Dr. Kim\'s personal car attacks the speaker personally (Ad Hominem) instead of addressing the scientific data.',
    wrongReasons: [
      'Personal mockery has nothing in common with empirical scientific replication.',
      'No representative statistical sampling occurs in an insult about someone\'s car.',
      'A deductive clinical argument relies on verified medical premises rather than personal attacks.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'T1', difficulty: 'intermediate', cognitiveProcess: 'analyze',
    prompt: 'After interviewing two nursing graduates who disliked morning anatomy lectures, a student concludes, "Every nursing student nationwide hates morning classes." Which reasoning fallacy occurred?',
    answer: 'Hasty Generalization from an unrepresentative sample',
    distractors: [
      'Randomized double-blind experimental confirmation',
      'Meta-analytic consensus across national nursing schools',
      'Objective longitudinal tracking across ten thousand cohorts',
    ],
    rationale: 'Extrapolating a sweeping nationwide conclusion from a tiny convenience sample of just two acquaintances commits the Hasty Generalization fallacy.',
    wrongReasons: [
      'Two casual interviews involve zero randomization, blinding, or experimental controls.',
      'National meta-analyses aggregate large peer-reviewed studies rather than two casual anecdotes.',
      'No longitudinal ten-thousand-student tracking was performed in this two-person conversation.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'T1', difficulty: 'intermediate', cognitiveProcess: 'comprehension',
    prompt: 'Why is publication date ("currency") an especially crucial criterion when evaluating clinical pharmacology or infection-control articles?',
    answer: 'Clinical guidelines evolve rapidly with new trial data',
    distractors: [
      'Older medical articles automatically contain grammatical spelling errors',
      'Peer-reviewed journals delete every study once it turns five years old',
      'Human basic anatomy changes completely every two calendar years',
    ],
    rationale: 'Treatment protocols, antibiotic resistance patterns, and medication guidelines update continually as new trials emerge, so outdated 1995 pharmacology advice can be clinically unsafe.',
    wrongReasons: [
      'Historical articles are often well-edited grammatically; the risk is outdated clinical standards, not spelling.',
      'Journals preserve archived studies permanently for historical reference rather than deleting them.',
      'Core human anatomy stays stable while clinical treatment guidelines and drug protocols evolve rapidly.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'T1', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'An article claims: "Hospital A had twice as many surgical deaths as Clinic B last year, so Clinic B must have better surgeons." What critical missing context weakens this claim?',
    answer: 'Hospital A may treat far sicker high-risk trauma cases',
    distractors: [
      'Clinic B probably uses a brighter paint color in its lobby',
      'Hospital A likely employs fewer cafeteria food-service workers',
      'Clinic B must have opened earlier in the calendar year',
    ],
    rationale: 'Comparing raw mortality totals without adjusting for patient volume or case acuity (a major trauma center vs. a minor outpatient clinic) creates a misleading apples-to-oranges comparison.',
    wrongReasons: [
      'Lobby wall paint color has no clinical bearing on surgical mortality rates.',
      'Cafeteria staffing counts do not explain differences in surgical complication complexity.',
      'Opening earlier in the year would increase rather than lower raw cumulative surgical volume.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'T1', difficulty: 'foundational', cognitiveProcess: 'comprehension',
    prompt: 'Which website domain suffix generally indicates an official U.S. government public-health authority (such as the CDC or NIH MedlinePlus)?',
    answer: '.gov',
    distractors: [
      '.com commercial retail storefront domain',
      '.biz private marketing promotion domain',
      '.shop e-commerce supplement checkout domain',
    ],
    rationale: 'The .gov top-level domain is restricted strictly to verified U.S. government entities such as CDC, NIH, FDA, and MedlinePlus (while still evaluating each page\'s date and scope).',
    wrongReasons: [
      '.com domains can be registered by any commercial seller and require closer scrutiny for profit motives.',
      '.biz domains are open commercial registrations rather than verified government health agencies.',
      '.shop domains indicate online retail stores rather than official federal health authorities.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'T1', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'When synthesizing two peer-reviewed studies—Study 1 finding brisk walking lowers systolic blood pressure by 5 mmHg in older adults, and Study 2 finding swimming lowers systolic pressure by 6 mmHg—which unified conclusion is best supported?',
    answer: 'Regular aerobic exercise modestly lowers systolic pressure',
    distractors: [
      'Swimming cures hypertension completely without ever needing medication',
      'Brisk walking provides zero cardiovascular benefit compared to swimming',
      'Strength lifting raises blood pressure permanently in older adults',
    ],
    rationale: 'Both walking and swimming are aerobic activities producing similar 5–6 mmHg reductions, cleanly supporting the synthesized claim that regular aerobic exercise modestly reduces systolic blood pressure.',
    wrongReasons: [
      'A 6 mmHg drop is a helpful modest reduction, not a guaranteed cure eliminating prescribed antihypertensives.',
      'Study 1 specifically showed a 5 mmHg systolic benefit from brisk walking—almost identical to swimming.',
      'Neither study investigated strength lifting, making that claim unsupported external speculation.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'T1', difficulty: 'advanced', cognitiveProcess: 'evaluate',
    prompt: 'A politician declares: "Either we slash clinic preventive-screening budgets in half today, or the county hospital will go bankrupt next month!" Which logical fallacy restricts complex options into only two extremes?',
    answer: 'False Dilemma (either-or fallacy)',
    distractors: [
      'Circular Reasoning restating the premise inside its own proof',
      'Appeal to Tradition citing hundred-year-old hospital customs',
      'Controlled cost-benefit analysis weighing five funding options',
    ],
    rationale: 'Framing a multifaceted budget issue as strictly two extreme choices ("slash preventive screenings" OR "bankruptcy") ignores realistic alternatives like grants or administrative efficiencies—the False Dilemma fallacy.',
    wrongReasons: [
      'Circular reasoning repeats the same claim as its own evidence rather than forcing a binary choice.',
      'Appeal to tradition argues something is right merely because it is old, absent here.',
      'A balanced cost-benefit analysis explores multiple nuanced options rather than forcing two extremes.',
    ],
  },

  // ===================== UNIT 2: MATHEMATICS (55 items) =====================
  // --- Topic 2.1: Numbers, Fractions, Decimals, Percentages & PEMDAS (12 items) ---
  {
    unit: 2, topicId: '2.1', practiceId: 'T2', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Evaluate the expression 32 / 4 x 2 + (7 - 3)^2 following strict Order of Operations (PEMDAS).',
    answer: '32',
    distractors: [
      '20 computed by multiplying 4 times 2 before dividing 32',
      '56 computed by adding 2 plus 16 before multiplying by 8',
      '24 computed by squaring only the 3 inside the parentheses',
    ],
    rationale: 'Parentheses give (7 - 3) = 4, exponent gives 4^2 = 16, division/multiplication run left-to-right (32 / 4 = 8; 8 x 2 = 16), and 16 + 16 = 32.',
    wrongReasons: [
      '20 incorrectly executes 4 x 2 = 8 before left-placed division 32 / 4 (giving 32 / 8 + 16 = 20).',
      '56 violates PEMDAS order of operations by adding before completing left-to-right division and multiplication.',
      '24 miscalculates (7 - 3)^2 instead of squaring the full parenthetical result 4.',
    ],
    mathCheck: () => {
      assert((32 / 4) * 2 + Math.pow(7 - 3, 2) === 32, 'teas-pemdas-32');
    },
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'T2', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'A lab technician pours 3/4 liter of saline into a flask already holding 5/6 liter of saline. What is the exact total volume as a mixed number?',
    answer: '1 7/12 liters',
    distractors: [
      '8/10 liters (4/5 liter) adding tops and bottoms directly',
      '1 5/12 liters after miscalculating the common numerator',
      '1 1/4 liters using 8 as the least common denominator',
    ],
    rationale: 'Using Least Common Denominator 12 converts 3/4 = 9/12 and 5/6 = 10/12; adding numerators yields 19/12, which reduces to 1 7/12 liters total.',
    wrongReasons: [
      'Adding numerators (3+5) and denominators (4+6) directly to get 8/10 violates fraction addition rules.',
      '1 5/12 equals 17/12 instead of the correct sum 9/12 + 10/12 = 19/12.',
      '8 is not divisible by 6, so 8 cannot serve as a common denominator for 3/4 and 5/6.',
    ],
    mathCheck: () => {
      assert(approx(3 / 4 + 5 / 6, 1 + 7 / 12, 1e-6), 'teas-frac-add-19-12');
    },
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'T2', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'A pharmacist divides 3 3/4 grams of compounding powder into equal capsules holding 3/8 gram each. How many exact capsules can be filled?',
    answer: '10 capsules',
    distractors: [
      '8 capsules',
      '12 capsules',
      '15 capsules',
    ],
    rationale: 'Convert 3 3/4 to improper fraction 15/4, then divide by 3/8 by multiplying by its reciprocal: (15/4) x (8/3) = 120 / 12 = 10 capsules.',
    wrongReasons: [
      '8 capsules uses only 3 grams total (8 x 3/8 = 3 g), leaving 3/4 gram unused.',
      '12 capsules requires 12 x 3/8 = 4.5 grams, exceeding the available 3.75 grams.',
      '15 capsules incorrectly divides by 1/4 gram instead of 3/8 gram per capsule.',
    ],
    mathCheck: () => {
      assert(approx((15 / 4) / (3 / 8), 10, 1e-6), 'teas-frac-div-10');
    },
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'T2', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Rank these four rational numbers in exact ASCENDING order (from least to greatest): 0.62, 5/8, 60.5%, and 3/5.',
    answer: '3/5, 60.5%, 0.62, 5/8',
    distractors: [
      '60.5%, 3/5, 5/8, 0.62',
      '3/5, 0.62, 60.5%, 5/8',
      '5/8, 0.62, 60.5%, 3/5',
    ],
    rationale: 'Converting all four into decimals yields 3/5 = 0.600, 60.5% = 0.605, 0.62 = 0.620, and 5/8 = 0.625—ordering strictly 3/5 < 60.5% < 0.62 < 5/8.',
    wrongReasons: [
      '0.600 (3/5) is smaller than 0.605 (60.5%), and 0.625 (5/8) is larger than 0.620.',
      '0.620 is larger than 0.605 (60.5%), reversing the middle two values.',
      'This order runs descending from greatest (0.625) down to least (0.600) instead of ascending.',
    ],
    mathCheck: () => {
      const vals = [3 / 5, 0.605, 0.62, 5 / 8];
      assert(vals[0] < vals[1] && vals[1] < vals[2] && vals[2] < vals[3], 'teas-order-rationals');
    },
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'T2', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Express 0.085 as BOTH a percentage and a simplified fraction in lowest terms.',
    answer: '8.5% and 17/200',
    distractors: [
      '85% and 17/20',
      '0.85% and 17/2000',
      '8.5% and 85/100',
    ],
    rationale: 'Multiplying 0.085 by 100 yields 8.5%. Writing 0.085 as 85/1,000 and dividing numerator and denominator by 5 simplifies cleanly to 17/200.',
    wrongReasons: [
      '85% equals 0.85, which is ten times larger than 0.085.',
      '0.85% equals 0.0085, which is ten times smaller than 0.085.',
      '85/100 simplifies to 0.85 (85%) rather than 0.085, which equals 85/1,000 or 17/200.',
    ],
    mathCheck: () => {
      assert(approx(0.085 * 100, 8.5, 1e-6) && approx(17 / 200, 0.085, 1e-6), 'teas-dec-pct-frac-085');
    },
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'T2', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'A clinic purchases 4 boxes of nitrile gloves at $14.75 per box and 6 bottles of hand sanitizer at $6.50 per bottle. Applying a 10% institutional discount before tax, what is the discounted subtotal?',
    answer: '$88.20 discounted subtotal',
    distractors: [
      '$98.00 discounted subtotal',
      '$9.80 discounted subtotal',
      '$89.10 discounted subtotal',
    ],
    rationale: 'Pre-discount total = (4 x $14.75) + (6 x $6.50) = $59.00 + $39.00 = $98.00. Applying 10% off (multiplying by 0.90) gives $98.00 x 0.90 = $88.20.',
    wrongReasons: [
      '$98.00 is the pre-discount total before subtracting the 10% institutional discount.',
      '$9.80 is the 10% discount amount subtracted, not the remaining discounted subtotal.',
      '$89.10 reflects an arithmetic error in computing either $59 + $39 or 90% of $98.',
    ],
    mathCheck: () => {
      const pre = 4 * 14.75 + 6 * 6.50;
      assert(approx(pre, 98, 1e-4) && approx(pre * 0.9, 88.2, 1e-4), 'teas-clinic-order-8820');
    },
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'T2', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'What is 18% of 450 nursing-program applicants?',
    answer: '81 applicants',
    distractors: [
      '72 applicants',
      '90 applicants',
      '25 applicants',
    ],
    rationale: 'Convert 18% to decimal 0.18 and multiply: 0.18 x 450 = 81 applicants (check: 10% = 45, 8% = 36, 45 + 36 = 81).',
    wrongReasons: [
      '72 equals 16% of 450 rather than 18% of 450.',
      '90 equals 20% of 450, overshooting 18% by 9 applicants.',
      '25 divides 450 by 18 instead of multiplying 450 by 0.18.',
    ],
    mathCheck: () => {
      assert(approx(0.18 * 450, 81, 1e-6), 'teas-18pct-450');
    },
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'T2', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'In a nursing cohort, 54 students passed pharmacology on their first attempt, representing 75% of the total class. How many total students are enrolled in the class?',
    answer: '72 total students',
    distractors: [
      '40.5 total students',
      '68 total students',
      '84 total students',
    ],
    rationale: 'Setting up the percentage equation 0.75 x Total = 54 isolates Total = 54 / 0.75 = 54 x (4/3) = 72 total enrolled nursing students.',
    wrongReasons: [
      '40.5 multiplies 54 by 0.75 instead of dividing 54 by 0.75 to find the larger whole class.',
      '68 produces 75% = 51 passing students rather than 54.',
      '84 produces 75% = 63 passing students rather than 54.',
    ],
    mathCheck: () => {
      assert(approx(54 / 0.75, 72, 1e-6), 'teas-part-to-whole-72');
    },
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'T2', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'A lab scale displays 14.3768 grams of reagent. Rounding this reading to the nearest HUNDREDTH of a gram yields which value?',
    answer: '14.38 grams',
    distractors: [
      '14.37 grams ignoring the thousandths digit 6',
      '14.4 grams rounding instead to the nearest tenth',
      '14.377 grams rounding instead to the nearest thousandth',
    ],
    rationale: 'The hundredths digit is 7 and the digit immediately right (thousandths) is 6 (>= 5), so 7 rounds up to 8, giving 14.38 grams.',
    wrongReasons: [
      '14.37 truncates the number instead of rounding upward when the thousandths digit is 6.',
      '14.4 rounds to the nearest tenth (1 decimal place) rather than the nearest hundredth (2 decimal places).',
      '14.377 rounds to the nearest thousandth (3 decimal places) rather than the hundredth place.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'T2', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'Simplify the numeric expression: 5 - 3(2 - 6) + 18 / 3.',
    answer: '23',
    distractors: [
      '-1 after miscalculating negative three times negative four',
      '11 after dropping the division term at the end',
      '-13 after subtracting 5 - 3 before multiplying by parentheses',
    ],
    rationale: 'Inside parentheses: 2 - 6 = -4; multiply: -3(-4) = +12; divide: 18 / 3 = 6; sum left-to-right: 5 + 12 + 6 = 23.',
    wrongReasons: [
      '-1 treats -3(-4) as -12 instead of +12 (giving 5 - 12 + 6 = -1).',
      '11 forgets the +12 sign change or drops +6 from 18 / 3.',
      '-13 breaks PEMDAS by subtracting 5 - 3 = 2 before multiplying by (2 - 6).',
    ],
    mathCheck: () => {
      assert(5 - 3 * (2 - 6) + 18 / 3 === 23, 'teas-signed-pemdas-23');
    },
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'T2', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'A nurse starts a 12-hour shift with 2 1/2 liters of IV irrigation fluid, uses 7/8 liter in the morning and 3/4 liter in the afternoon. How much irrigation fluid remains?',
    answer: '7/8 liter remaining',
    distractors: [
      '1 1/8 liters remaining',
      '5/8 liter remaining',
      '1/2 liter remaining',
    ],
    rationale: 'Convert all values to eighths: 2 1/2 = 20/8; morning + afternoon = 7/8 + 6/8 = 13/8; remaining = 20/8 - 13/8 = 7/8 liter.',
    wrongReasons: [
      '1 1/8 liters (9/8) subtracts only 11/8 instead of 13/8 liters used.',
      '5/8 liter overstates fluid used as 15/8 instead of 13/8.',
      '1/2 liter (4/8 L) miscalculates the fraction subtraction 20/8 - 13/8, which leaves 7/8 liter.',
    ],
    mathCheck: () => {
      assert(approx(2.5 - 7 / 8 - 3 / 4, 7 / 8, 1e-6), 'teas-frac-sub-7-8');
    },
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'T2', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Convert the mixed number 4 3/5 into an equivalent decimal and percentage.',
    answer: '4.6 and 460%',
    distractors: [
      '4.35 and 435%',
      '4.6 and 46%',
      '4.15 and 415%',
    ],
    rationale: 'Converting the fraction gives 3/5 = 0.6, so 4 3/5 = 4.6; multiplying 4.6 by 100 shifts the decimal two places right to yield 460%.',
    wrongReasons: [
      '4.35 misreads the fraction 3/5 literally as decimal digits ".35" instead of dividing 3 by 5.',
      '46% equals 0.46, omitting a factor of 10 from 4.6.',
      '4.15 incorrectly calculates 3/5 as 0.15 instead of 0.60.',
    ],
    mathCheck: () => {
      assert(approx(4 + 3 / 5, 4.6, 1e-6) && approx(4.6 * 100, 460, 1e-6), 'teas-mixed-460pct');
    },
  },

  // --- Topic 2.2: Linear Equations, Word Problems & Inequalities (11 items) ---
  {
    unit: 2, topicId: '2.2', practiceId: 'T2', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Solve the linear equation 5x - 14 = 3x + 10 for x.',
    answer: 'x = 12',
    distractors: [
      'x = -2',
      'x = 3',
      'x = 24',
    ],
    rationale: 'Subtract 3x from both sides (2x - 14 = 10), add 14 to both sides (2x = 24), and divide by 2 to get x = 12 (check: 60 - 14 = 46 and 36 + 10 = 46).',
    wrongReasons: [
      'x = -2 subtracts 14 from 10 instead of adding 14 to both sides.',
      'x = 3 adds 5x + 3x = 8x instead of subtracting 3x across the equals sign.',
      'x = 24 stops at 2x = 24 without dividing both sides by 2.',
    ],
    mathCheck: () => {
      assert(5 * 12 - 14 === 3 * 12 + 10, 'teas-lin-x12');
    },
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'T2', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'Solve the algebraic inequality -5x + 12 > 37 for x.',
    answer: 'x < -5',
    distractors: [
      'x > -5',
      'x < 5',
      'x > -9.8',
    ],
    rationale: 'Subtract 12 to obtain -5x > 25; dividing both sides by -5 strictly FLIPS the inequality sign, yielding x < -5 (check x = -6: 30 + 12 = 42 > 37).',
    wrongReasons: [
      'x > -5 forgets to flip the ">" symbol when dividing by the negative number -5.',
      'x < 5 drops the negative sign when dividing 25 by -5.',
      'x > -9.8 adds 12 to 37 (49) instead of subtracting 12 from both sides.',
    ],
    mathCheck: () => {
      assert(-5 * (-6) + 12 > 37 && !(-5 * (-4) + 12 > 37), 'teas-ineq-lt-neg5');
    },
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'T2', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'Solve the multi-step equation 3(2x - 5) - 4 = 2x + 13 for x.',
    answer: 'x = 8',
    distractors: [
      'x = 5.5',
      'x = 4',
      'x = 2.25',
    ],
    rationale: 'Distribute 3(2x - 5) = 6x - 15; combine constants: 6x - 19 = 2x + 13; subtract 2x and add 19: 4x = 32 -> x = 8 (check: 3(11) - 4 = 29; 16 + 13 = 29).',
    wrongReasons: [
      'x = 5.5 forgets to distribute 3 onto -5 (writing 6x - 5 - 4 = 2x + 13).',
      'x = 4 miscalculates 13 + 19 as 16 instead of 32.',
      'x = 2.25 adds -15 + 4 instead of -15 - 4 = -19.',
    ],
    mathCheck: () => {
      assert(3 * (2 * 8 - 5) - 4 === 2 * 8 + 13, 'teas-multistep-x8');
    },
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'T2', difficulty: 'foundational', cognitiveProcess: 'comprehension',
    prompt: 'Which algebraic expression accurately translates the phrase "9 less than four times a patient\'s daily dose d"?',
    answer: '4d - 9',
    distractors: [
      '9 - 4d',
      '4(d - 9)',
      '9d - 4',
    ],
    rationale: 'In algebraic translation, "9 less than" subtracts 9 FROM the quantity that follows it ("four times d" = 4d), producing 4d - 9.',
    wrongReasons: [
      '9 - 4d reverses subtraction order ("four times d less than 9"), not "9 less than 4d."',
      '4(d - 9) equals 4d - 36, translating "four times the difference of d and 9."',
      '9d - 4 swaps the coefficients 4 and 9 inside the expression.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'T2', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'A medical-supply courier charges a flat $25 dispatch fee plus $1.75 per mile. If a clinic\'s delivery invoice totals $95.00, how many miles did the courier travel?',
    answer: '40 miles',
    distractors: [
      '54.3 miles',
      '68.6 miles',
      '35 miles',
    ],
    rationale: 'Set up the linear cost equation 1.75m + 25 = 95, subtract 25 to get 1.75m = 70, and divide by 1.75 to find m = 70 / 1.75 = 40 miles.',
    wrongReasons: [
      '54.3 divides the entire $95 by $1.75 without first subtracting the $25 flat dispatch fee.',
      '68.6 adds $25 to $95 ($120 / 1.75) instead of subtracting the dispatch fee.',
      '35 miles totals only $25 + 35($1.75) = $86.25, falling short of $95.00.',
    ],
    mathCheck: () => {
      assert(approx((95 - 25) / 1.75, 40, 1e-6), 'teas-courier-40mi');
    },
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'T2', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'A lab manager has a $600 monthly supply budget. Fixed calibration contracts cost $180/month, and test kits cost $15 each. What is the maximum whole number of test kits k the manager can buy?',
    answer: 'k <= 28 test kits',
    distractors: [
      'k <= 40 test kits',
      'k <= 52 test kits',
      'k <= 25 test kits',
    ],
    rationale: 'Model the clinic budget with 15k + 180 <= 600, subtract the $180 fixed fee to get 15k <= 420, and divide by 15 to obtain k <= 28 test kits maximum.',
    wrongReasons: [
      '40 test kits ignores the $180 monthly fixed calibration contract (600 / 15 = 40).',
      '52 test kits adds 180 + 600 instead of subtracting fixed costs from the budget.',
      '25 test kits uses only $555 of the $600 budget, leaving room for 3 more kits.',
    ],
    mathCheck: () => {
      assert((600 - 180) / 15 === 28, 'teas-budget-28kits');
    },
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'T2', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'Solve for y when (2/3)y + 6 = 18.',
    answer: 'y = 18',
    distractors: [
      'y = 8',
      'y = 36',
      'y = 12',
    ],
    rationale: 'First subtract 6 from both sides to isolate (2/3)y = 12, then multiply both sides by the reciprocal 3/2 to solve y = 12 x (3/2) = 18.',
    wrongReasons: [
      'y = 8 multiplies 12 by 2/3 instead of multiplying by the reciprocal 3/2.',
      'y = 36 adds 6 to 18 (24) before multiplying by 3/2.',
      'y = 12 stops after subtracting 6 without clearing the 2/3 coefficient.',
    ],
    mathCheck: () => {
      assert(approx((2 / 3) * 18 + 6, 18, 1e-6), 'teas-frac-lin-y18');
    },
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'T2', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'A clinic\'s pediatric exam rooms outnumber adult exam rooms by 4. Together, there are 26 exam rooms. How many pediatric exam rooms does the clinic have?',
    answer: '15 pediatric rooms',
    distractors: [
      '11 pediatric rooms',
      '13 pediatric rooms',
      '17 pediatric rooms',
    ],
    rationale: 'Let adult = a and pediatric = a + 4. Then a + (a + 4) = 26 -> 2a = 22 -> a = 11 adult rooms, so pediatric = 11 + 4 = 15 rooms.',
    wrongReasons: [
      '11 is the number of adult exam rooms, not the larger pediatric room count.',
      '13 divides 26 evenly in half and ignores the 4-room difference.',
      '17 plus 13 would total 30 rooms rather than 26.',
    ],
    mathCheck: () => {
      const adult = (26 - 4) / 2;
      assert(adult === 11 && adult + 4 === 15, 'teas-rooms-15ped');
    },
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'T2', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'An IV bag starts with 1,000 mL and infuses steadily at 125 mL per hour. Which linear equation models remaining volume V (in mL) after t hours, and when is the bag empty?',
    answer: 'V = 1,000 - 125t; empty at 8 hours',
    distractors: [
      'V = 1,000 + 125t; empty at 8 hours',
      'V = 125t - 1,000; empty at 6 hours',
      'V = 1,000 - 125t; empty at 10 hours',
    ],
    rationale: 'Because volume decreases by 125 mL each hour from 1,000 mL, V = 1,000 - 125t; setting V = 0 yields 125t = 1,000 -> t = 8 hours.',
    wrongReasons: [
      '1,000 + 125t models volume increasing over time rather than infusing out of the bag.',
      '125t - 1,000 starts at negative 1,000 mL at t = 0 and miscalculates empty time as 6 hours.',
      'At 10 hours, 125 x 10 = 1,250 mL exceeds the 1,000 mL bag capacity.',
    ],
    mathCheck: () => {
      assert(1000 - 125 * 8 === 0, 'teas-iv-linear-8h');
    },
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'T2', difficulty: 'advanced', cognitiveProcess: 'apply',
    prompt: 'Two ambulances depart the same dispatch hub heading in opposite directions along a straight highway—one averaging 55 mph and the other averaging 65 mph. After how many hours are they 300 miles apart?',
    answer: '2.5 hours',
    distractors: [
      '5.0 hours',
      '3.0 hours',
      '2.0 hours',
    ],
    rationale: 'Moving in opposite directions, their separation speeds add: (55 + 65)t = 300 -> 120t = 300 -> t = 300 / 120 = 2.5 hours.',
    wrongReasons: [
      '5.0 hours uses only one ambulance\'s speed (~60 mph) instead of combining both opposite-direction speeds.',
      'In 3.0 hours at 120 mph combined separation, they would be 360 miles apart.',
      'In 2.0 hours, they separate by only 240 miles rather than 300 miles.',
    ],
    mathCheck: () => {
      assert(approx(300 / (55 + 65), 2.5, 1e-6), 'teas-rate-opp-25h');
    },
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'T2', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'Solve the linear formula F = (9/5)C + 32 explicitly for C in terms of F.',
    answer: 'C = (5/9)(F - 32)',
    distractors: [
      'C = (5/9)F - 32',
      'C = (9/5)(F - 32)',
      'C = (5/9)(F + 32)',
    ],
    rationale: 'Subtract 32 from both sides first (F - 32 = (9/5)C), then multiply the entire quantity (F - 32) by the reciprocal 5/9 to isolate C = (5/9)(F - 32).',
    wrongReasons: [
      '(5/9)F - 32 fails to multiply the -32 term by 5/9.',
      '(9/5)(F - 32) multiplies by 9/5 instead of its reciprocal 5/9.',
      '(5/9)(F + 32) adds 32 instead of subtracting 32 from F.',
    ],
    mathCheck: () => {
      assert(approx((5 / 9) * (98.6 - 32), 37, 1e-4), 'teas-literal-c-solve');
    },
  },

  // --- Topic 2.3: Ratios, Proportions, Unit Rates & Percent Change (11 items) ---
  {
    unit: 2, topicId: '2.3', practiceId: 'T2', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'A liquid antibiotic suspension provides 250 mg per 5 mL. How many milliliters are required to deliver an exact 375 mg prescribed dose?',
    answer: '7.5 mL',
    distractors: [
      '6.0 mL',
      '10.0 mL',
      '3.3 mL',
    ],
    rationale: 'Set up the unit-matched dosage proportion 250 mg / 5 mL = 375 mg / x mL, cross-multiply to get 250x = 1,875, and divide to find x = 7.5 mL.',
    wrongReasons: [
      '6.0 mL delivers only 300 mg (6 x 50 mg/mL), underdosing the 375 mg order.',
      '10.0 mL delivers 500 mg, overdosing the 375 mg order by 125 mg.',
      '3.3 mL inverts the ratio by dividing 250 by 75 instead of solving 1,875 / 250.',
    ],
    mathCheck: () => {
      assert(approx((375 * 5) / 250, 7.5, 1e-6), 'teas-prop-75ml');
    },
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'T2', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'A hospital\'s monthly flu-clinic volume grew from 320 patients in September to 400 patients in October. What was the exact Percent Increase?',
    answer: '25% increase',
    distractors: [
      '20% increase dividing by the October total 400',
      '80% increase treating raw patient gain as a percentage',
      '125% increase reporting October as a percentage of September',
    ],
    rationale: 'Percent Increase divides the gain (400 - 320 = 80) by the ORIGINAL September baseline (320): (80 / 320) x 100% = 25%.',
    wrongReasons: [
      '20% incorrectly divides 80 by the new October value 400 instead of the original 320.',
      '80 is the raw headcount increase, not the relative percentage increase.',
      '125% represents 400 / 320 as a total ratio rather than the net +25% increase.',
    ],
    mathCheck: () => {
      assert(approx(((400 - 320) / 320) * 100, 25, 1e-6), 'teas-pct-inc-25');
    },
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'T2', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'A diagnostic lab cuts turnaround time on metabolic panels from 80 minutes down to 60 minutes. What is the exact Percent Decrease?',
    answer: '25% decrease',
    distractors: [
      '33.3% decrease dividing by the new 60-minute time',
      '20% decrease using raw minute reduction directly',
      '75% decrease measuring the remaining share of time',
    ],
    rationale: 'Compute Percent Decrease relative to the original 80-minute baseline: ((80 - 60) / 80) x 100% = (20 / 80) x 100% = 25% faster turnaround.',
    wrongReasons: [
      '33.3% divides 20 by the final 60 minutes instead of the original 80-minute baseline.',
      '20 minutes is the absolute time saved, not the relative percentage drop.',
      '75% is the proportion of original turnaround time still remaining (60 / 80).',
    ],
    mathCheck: () => {
      assert(approx(((80 - 60) / 80) * 100, 25, 1e-6), 'teas-pct-dec-25');
    },
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'T2', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'A stethoscope originally priced at $120 goes on sale for 25% off, and local sales tax of 8% is then charged on the discounted price. What is the exact final checkout cost?',
    answer: '$97.20 final cost',
    distractors: [
      '$99.60 computed by subtracting 25% - 8% = 17% off $120',
      '$90.00 omitting the 8% local sales tax',
      '$102.00 subtracting $30 and adding $12 tax on $150',
    ],
    rationale: 'Apply sequential percent factors: $120 x 0.75 = $90.00 discounted price; then apply 8% tax: $90.00 x 1.08 = $97.20.',
    wrongReasons: [
      '$99.60 incorrectly nets 25% - 8% = 17% off $120 instead of applying 8% tax strictly to the $90 sale price.',
      '$90.00 stops at the discounted pre-tax price without adding 8% sales tax.',
      '$102.00 miscalculates 8% of $90 as $12 instead of $7.20.',
    ],
    mathCheck: () => {
      assert(approx(120 * 0.75 * 1.08, 97.20, 1e-4), 'teas-seq-discount-tax-9720');
    },
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'T2', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'On a telemetry unit, the nurse-to-patient ratio is strictly 1 : 4. If 36 patients are admitted to the unit, how many nurses must be staffed?',
    answer: '9 nurses',
    distractors: [
      '12 nurses',
      '8 nurses',
      '144 nurses',
    ],
    rationale: 'Setting up the staffing ratio 1 nurse / 4 patients = n nurses / 36 patients and cross-multiplying yields 4n = 36, so n = 9 nurses are required.',
    wrongReasons: [
      '12 nurses corresponds to a stricter 1 : 3 ratio (36 / 3 = 12), not 1 : 4.',
      '8 nurses covers only 32 patients at a 1 : 4 ratio, leaving 4 patients understaffed.',
      '144 multiplies 36 by 4 instead of dividing 36 patients by 4 patients per nurse.',
    ],
    mathCheck: () => {
      assert(36 / 4 === 9, 'teas-ratio-9nurses');
    },
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'T2', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'A lab mixes disinfectant concentrate and water in a 2 : 7 ratio (concentrate to water). If a technician prepares 45 liters of total diluted solution, how many liters of concentrate are used?',
    answer: '10 liters of concentrate',
    distractors: [
      '12.9 liters of concentrate',
      '35 liters of concentrate',
      '9 liters of concentrate',
    ],
    rationale: 'The ratio 2 : 7 has 2 + 7 = 9 total parts; each part equals 45 / 9 = 5 liters, so 2 parts concentrate = 2 x 5 = 10 liters (and 7 parts water = 35 liters).',
    wrongReasons: [
      '12.9 liters divides 45 by 7 instead of by the sum of all 9 ratio parts.',
      '35 liters is the volume of water (7 parts), not the 2 parts of concentrate.',
      '9 liters is the count of ratio parts (2 + 7) rather than the concentrate volume in liters.',
    ],
    mathCheck: () => {
      assert((2 / (2 + 7)) * 45 === 10, 'teas-part-whole-ratio-10L');
    },
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'T2', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'Supplier A sells 250 sterile gauze pads for $17.50, while Supplier B sells 400 identical pads for $26.00. Which supplier has the lower unit price per pad, and by how much?',
    answer: 'Supplier B by $0.005 per pad',
    distractors: [
      'Supplier A by $0.005 per pad',
      'Supplier B by $0.05 per pad',
      'Both suppliers charge the exact same unit price',
    ],
    rationale: 'Supplier A costs $17.50 / 250 = $0.070 per pad; Supplier B costs $26.00 / 400 = $0.065 per pad—making Supplier B cheaper by $0.005 (half a cent) per pad.',
    wrongReasons: [
      'Supplier A costs $0.070/pad—higher, not lower, than Supplier B\'s $0.065/pad.',
      '$0.05 per pad misplaces the decimal point by tenfold ($0.070 - $0.065 = $0.005).',
      '$0.070 and $0.065 differ by half a cent per pad ($2.00 saved per 400 pads).',
    ],
    mathCheck: () => {
      const a = 17.50 / 250;
      const b = 26.00 / 400;
      assert(approx(a - b, 0.005, 1e-6), 'teas-unit-rate-gauze');
    },
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'T2', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'A medical map scale reads 1.5 cm = 24 miles. If two regional trauma hospitals sit 6.0 cm apart on the map, what is the actual straight-line flight distance between them?',
    answer: '96 miles',
    distractors: [
      '72 miles',
      '144 miles',
      '36 miles',
    ],
    rationale: 'Using the map proportion 1.5 cm / 24 miles = 6.0 cm / x miles gives 6.0 / 1.5 = 4 scale intervals, so actual distance equals 4 x 24 = 96 miles.',
    wrongReasons: [
      '72 miles multiplies 24 by 3 instead of 4 (6.0 / 1.5 = 4).',
      '144 miles multiplies 24 by 6 without dividing by the 1.5 cm scale denominator.',
      '36 miles multiplies 1.5 x 24 instead of scaling up to 6.0 cm.',
    ],
    mathCheck: () => {
      assert(approx((6.0 / 1.5) * 24, 96, 1e-6), 'teas-map-scale-96mi');
    },
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'T2', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'A clinic\'s supply price increases by 20% in January, then decreases by 20% in July. Compared to the original price before January, what is the net percentage change?',
    answer: '4% net decrease (96% of original)',
    distractors: [
      '0% net change returning to the exact original price',
      '4% net increase (104% of original)',
      '20% net decrease from the original price',
    ],
    rationale: 'Multiplying successive factors gives 1.20 x 0.80 = 0.96, meaning the July price is 96% of the original—a net 4% decrease because the 20% cut applies to the larger inflated base.',
    wrongReasons: [
      'Equal opposite percentages never cancel back to 100% because the second change acts on a different base.',
      '1.20 x 0.80 equals 0.96 (below 1.00), never 1.04.',
      'The January +20% markup offsets most of the July -20% drop, leaving -4% rather than -20%.',
    ],
    mathCheck: () => {
      assert(approx(1.20 * 0.80, 0.96, 1e-6), 'teas-successive-20pct-96');
    },
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'T2', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'An IV pump infuses 150 mL of medication over 45 minutes. At this constant rate, what is the pump rate in milliliters per hour (mL/hr)?',
    answer: '200 mL/hr',
    distractors: [
      '112.5 mL/hr',
      '180 mL/hr',
      '225 mL/hr',
    ],
    rationale: 'Convert 45 minutes to 0.75 hours; dividing 150 mL / 0.75 hr = 200 mL/hr (equivalently, 150 / 45 x 60 = 200 mL/hr).',
    wrongReasons: [
      '112.5 mL/hr multiplies 150 by 0.75 instead of dividing by 0.75 hours.',
      '180 mL/hr underestimates the hourly flow rate for 150 mL in three-quarters of an hour.',
      '225 mL/hr overstates 150 / 0.75 by 25 mL/hr.',
    ],
    mathCheck: () => {
      assert(approx((150 / 45) * 60, 200, 1e-6), 'teas-iv-rate-200mlhr');
    },
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'T2', difficulty: 'advanced', cognitiveProcess: 'apply',
    prompt: 'Three identical autoclaves sterilize 180 surgical packs in 4 hours. Working at the same individual rate, how many surgical packs can 5 autoclaves sterilize in 6 hours?',
    answer: '450 surgical packs',
    distractors: [
      '300 surgical packs',
      '360 surgical packs',
      '540 surgical packs',
    ],
    rationale: 'First find the single-machine hourly rate: 180 / (3 x 4) = 15 packs per machine-hour. Five machines over 6 hours sterilize 5 x 6 x 15 = 450 surgical packs.',
    wrongReasons: [
      '300 packs accounts for 5 machines over only 4 hours (forgetting the increase to 6 hours).',
      '360 packs scales time or machines inconsistently instead of multiplying 5 x 6 x 15.',
      '540 packs uses 18 packs per machine-hour instead of the actual 15 packs per machine-hour.',
    ],
    mathCheck: () => {
      const rate = 180 / (3 * 4);
      assert(rate * 5 * 6 === 450, 'teas-compound-work-450');
    },
  },

  // --- Topic 2.4: Measurement, Metric/Household & Temperature Conversions (11 items) ---
  {
    unit: 2, topicId: '2.4', practiceId: 'T2', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'A patient weighs 165 pounds at intake. Using 1 kg = 2.2 lb, what is the patient\'s weight in kilograms?',
    answer: '75 kg',
    distractors: [
      '363 kg multiplying pounds by 2.2 instead of dividing',
      '82.5 kg dividing pounds by 2.0 instead of 2.2',
      '65 kg rounding inaccurately downward',
    ],
    rationale: 'Dimensional analysis divides pounds by 2.2 lb/kg: 165 / 2.2 = 75 kg (sanity check: kg is always smaller than lb).',
    wrongReasons: [
      '363 kg multiplies 165 x 2.2—violating the sanity check that kilograms are always smaller than pounds.',
      '82.5 kg uses an inaccurate shortcut factor of 2.0 instead of the clinical standard 2.2 lb/kg.',
      '65 kg equals 143 lb, understating the patient\'s true weight by 22 lb.',
    ],
    mathCheck: () => {
      assert(approx(165 / 2.2, 75, 1e-4), 'teas-lb-to-kg-75');
    },
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'T2', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'A thermometer records an infant\'s temperature at 38.5°C. Using °F = (9/5)°C + 32, what is this temperature in degrees Fahrenheit?',
    answer: '101.3°F',
    distractors: [
      '99.5°F',
      '104.9°F',
      '69.3°F',
    ],
    rationale: 'Apply the Celsius-to-Fahrenheit formula °F = (9/5)°C + 32 = 1.8(38.5) + 32 = 69.3 + 32 = 101.3°F, multiplying before adding 32.',
    wrongReasons: [
      '99.5°F corresponds to 37.5°C, one full Celsius degree (1.8°F) too low.',
      '104.9°F corresponds to 40.5°C, two Celsius degrees too high.',
      '69.3°F multiplies 1.8 x 38.5 but forgets to add 32.',
    ],
    mathCheck: () => {
      assert(approx(1.8 * 38.5 + 32, 101.3, 1e-4), 'teas-c-to-f-1013');
    },
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'T2', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Convert a high fever reading of 104°F into degrees Celsius using °C = (5/9)(°F - 32).',
    answer: '40.0°C',
    distractors: [
      '38.0°C',
      '42.2°C',
      '25.8°C',
    ],
    rationale: 'Apply °C = (5/9)(°F - 32) by subtracting 32 first to get 104 - 32 = 72, then multiplying by 5/9: (72 / 9) x 5 = 8 x 5 = 40.0°C.',
    wrongReasons: [
      '38.0°C converts to 100.4°F (1.8 x 38 + 32), which is substantially lower than 104°F.',
      '42.2°C corresponds to approximately 108°F, overestimating the true Celsius equivalent of 104°F.',
      '25.8°C multiplies 104 by 5/9 first (57.8) and then subtracts 32—breaking parentheses order.',
    ],
    mathCheck: () => {
      assert(approx(((104 - 32) * 5) / 9, 40.0, 1e-4), 'teas-f-to-c-40');
    },
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'T2', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'How many total milliliters of oral liquid does a patient consume after taking 2 tablespoons of antacid and 3 teaspoons of cough syrup?',
    answer: '45 mL',
    distractors: [
      '25 mL treating tablespoons as 5 mL each',
      '75 mL treating teaspoons as 15 mL each',
      '35 mL miscalculating 2 tablespoons as 20 mL',
    ],
    rationale: 'Using standard clinical household conversions (1 tbsp = 15 mL and 1 tsp = 5 mL) yields (2 x 15 mL) + (3 x 5 mL) = 30 mL + 15 mL = 45 mL.',
    wrongReasons: [
      '25 mL assigns 5 mL to tablespoons instead of the true 15 mL per tablespoon.',
      '75 mL assigns 15 mL to teaspoons instead of 5 mL per teaspoon.',
      '35 mL treats 1 tablespoon as 10 mL instead of 15 mL.',
    ],
    mathCheck: () => {
      assert(2 * 15 + 3 * 5 === 45, 'teas-tbsp-tsp-45ml');
    },
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'T2', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'A medication vial contains 0.45 grams of active powder. Express this mass in BOTH milligrams (mg) and micrograms (mcg).',
    answer: '450 mg and 450,000 mcg',
    distractors: [
      '45 mg and 4,500 mcg',
      '4,500 mg and 4,500,000 mcg',
      '450 mg and 45,000 mcg',
    ],
    rationale: 'Applying metric factors (1 g = 1,000 mg and 1 mg = 1,000 mcg) converts 0.45 g x 1,000 = 450 mg, and 450 mg x 1,000 = 450,000 mcg.',
    wrongReasons: [
      '45 mg shifts the decimal only two places (x100) instead of three (x1,000).',
      '4,500 mg shifts four places right, corresponding to 4.5 grams rather than 0.45 grams.',
      '45,000 mcg multiplies 450 mg by 100 instead of 1,000 mcg/mg.',
    ],
    mathCheck: () => {
      assert(approx(0.45 * 1000, 450, 1e-6) && approx(450 * 1000, 450000, 1e-4), 'teas-g-mg-mcg-045');
    },
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'T2', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'A wound measures 3.5 inches long. Using 1 inch = 2.54 cm, what is the exact wound length in centimeters?',
    answer: '8.89 cm',
    distractors: [
      '1.38 cm dividing inches by 2.54',
      '7.62 cm multiplying only 3 inches by 2.54',
      '88.9 cm shifting the decimal one place right',
    ],
    rationale: 'Multiply inches by 2.54 cm/in: 3.5 x 2.54 = 8.89 cm (check: 3 x 2.54 = 7.62 plus 0.5 x 2.54 = 1.27 -> 8.89 cm).',
    wrongReasons: [
      '1.38 cm divides 3.5 by 2.54 instead of multiplying by 2.54 cm/inch.',
      '7.62 cm omits the extra 0.5 inch (1.27 cm) from the 3.5-inch measurement.',
      '88.9 is the wound length in millimeters (mm), not centimeters (cm).',
    ],
    mathCheck: () => {
      assert(approx(3.5 * 2.54, 8.89, 1e-4), 'teas-in-to-cm-889');
    },
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'T2', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'During an 8-hour shift, a patient drinks 2 cups of water, 4 fluid ounces of tea, and receives 0.75 liters of IV saline. What is the patient\'s total fluid intake in milliliters?',
    answer: '1,350 mL',
    distractors: [
      '1,110 mL',
      '1,230 mL',
      '675 mL',
    ],
    rationale: 'Convert each item to mL: 2 cups = 2 x 240 = 480 mL; 4 fl oz = 4 x 30 = 120 mL; 0.75 L = 750 mL. Total = 480 + 120 + 750 = 1,350 mL.',
    wrongReasons: [
      '1,110 mL counts only 1 cup of water (240 mL) instead of 2 cups (480 mL).',
      '1,230 mL forgets to add the 4 fluid ounces of tea (120 mL).',
      '675 mL cuts the true fluid total in half through conversion errors.',
    ],
    mathCheck: () => {
      assert(2 * 240 + 4 * 30 + 0.75 * 1000 === 1350, 'teas-intake-1350ml');
    },
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'T2', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'Convert 2.5 kilometers into meters and centimeters.',
    answer: '2,500 m and 250,000 cm',
    distractors: [
      '250 m and 25,000 cm',
      '2,500 m and 25,000 cm',
      '25,000 m and 2,500,000 cm',
    ],
    rationale: 'Applying metric length conversions (1 km = 1,000 m and 1 m = 100 cm) converts 2.5 km x 1,000 = 2,500 m, and 2,500 m x 100 = 250,000 cm.',
    wrongReasons: [
      '250 m multiplies by 100 instead of 1,000 meters per kilometer.',
      '25,000 cm multiplies 2,500 m by 10 instead of 100 centimeters per meter.',
      '25,000 m multiplies 2.5 km by 10,000 instead of 1,000.',
    ],
    mathCheck: () => {
      assert(2.5 * 1000 === 2500 && 2500 * 100 === 250000, 'teas-km-m-cm');
    },
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'T2', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'A lab order calls for 750 mcg of a vitamin supplement, and tablets are labeled 0.25 mg each. How many tablets should be administered?',
    answer: '3 tablets',
    distractors: [
      '0.3 tablets',
      '30 tablets',
      '2 tablets',
    ],
    rationale: 'First convert tablet strength to matching units (0.25 mg x 1,000 = 250 mcg per tablet); dividing 750 mcg / 250 mcg = 3 tablets.',
    wrongReasons: [
      '0.3 tablets misplaces a decimal by dividing 750 by 2,500 instead of 250 mcg.',
      '30 tablets misreads 0.25 mg as 25 mcg, causing a dangerous 10-fold overdose.',
      '2 tablets provide only 500 mcg, falling 250 mcg short of the 750 mcg order.',
    ],
    mathCheck: () => {
      assert(approx(750 / (0.25 * 1000), 3, 1e-6), 'teas-mcg-mg-3tabs');
    },
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'T2', difficulty: 'foundational', cognitiveProcess: 'comprehension',
    prompt: 'Which SI metric unit is MOST appropriate for recording the volume of a single intramuscular vaccine injection?',
    answer: 'Milliliters (mL)',
    distractors: [
      'Liters (L)',
      'Kilograms (kg)',
      'Centimeters (cm)',
    ],
    rationale: 'Intramuscular vaccine injections typically measure 0.5 to 1.0 mL, making milliliters the standard clinical volume unit.',
    wrongReasons: [
      'Liters are 1,000 times too large for a tiny single intramuscular syringe injection.',
      'Kilograms measure body mass rather than liquid injection volume.',
      'Centimeters measure one-dimensional linear length rather than three-dimensional fluid or medication volume.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'T2', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'A pediatric dosing guide recommends 15 mg/kg per dose for a child weighing 55 lb. How many milligrams should the child receive per dose?',
    answer: '375 mg per dose',
    distractors: [
      '825 mg per dose forgetting to convert pounds to kilograms',
      '250 mg per dose using 10 mg/kg instead of 15 mg/kg',
      '1,815 mg per dose multiplying 55 lb by 2.2',
    ],
    rationale: 'First convert body weight to kilograms (55 lb / 2.2 lb/kg = 25 kg), then multiply by the ordered 15 mg/kg rate: 25 x 15 = 375 mg per dose.',
    wrongReasons: [
      '825 mg multiplies 55 lb directly by 15 mg/kg without converting pounds to kilograms—overdosing by 2.2x.',
      '250 mg uses 10 mg/kg rather than the ordered 15 mg/kg.',
      '1,815 mg multiplies 55 lb x 2.2 = 121 kg instead of dividing pounds by 2.2.',
    ],
    mathCheck: () => {
      assert(approx((55 / 2.2) * 15, 375, 1e-4), 'teas-peds-weight-375mg');
    },
  },

  // --- Topic 2.5: Geometry & Descriptive Statistics (10 items) ---
  {
    unit: 2, topicId: '2.5', practiceId: 'T2', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'A circular examination-room stool top has a diameter of 14 inches. Using pi ~ 3.14, what is its exact approximate surface area?',
    answer: '153.86 square inches',
    distractors: [
      '615.44 square inches using diameter 14 as the radius',
      '43.96 square inches calculating circumference instead of area',
      '21.98 square inches computing only half the circumference',
    ],
    rationale: 'First halve the diameter to obtain radius r = 14 / 2 = 7 inches. Then Area = pi * r^2 = 3.14 x 49 = 153.86 square inches.',
    wrongReasons: [
      '615.44 square inches plugs diameter 14 directly into pi * r^2, inflating area by 4x.',
      '43.96 inches is the stool\'s circumference (pi * d = 3.14 x 14), not its surface area.',
      '21.98 inches computes pi * r rather than pi * r^2.',
    ],
    mathCheck: () => {
      assert(approx(3.14 * 7 * 7, 153.86, 1e-4), 'teas-circle-area-15386');
    },
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'T2', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'A cylindrical reagent bottle has an interior radius of 4 cm and liquid height of 10 cm. Using pi ~ 3.14, what volume of reagent (in cm^3 or mL) does it hold?',
    answer: '502.4 mL',
    distractors: [
      '125.6 mL omitting squaring the radius',
      '251.2 mL computing lateral surface area instead of volume',
      '2,009.6 mL using diameter 8 as the radius',
    ],
    rationale: 'Using Cylinder Volume = pi * r^2 * h gives 3.14 x 4^2 x 10 = 3.14 x 160 = 502.4 cm^3 (and since 1 cm^3 = 1 mL, that equals 502.4 mL).',
    wrongReasons: [
      '125.6 mL multiplies 3.14 x 4 x 10 without squaring the radius r = 4.',
      '251.2 cm^2 equals the curved side surface area (2 * pi * r * h), not the volume.',
      '2,009.6 mL squares diameter 8 instead of radius 4.',
    ],
    mathCheck: () => {
      assert(approx(3.14 * 4 * 4 * 10, 502.4, 1e-4), 'teas-cyl-vol-5024');
    },
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'T2', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'A rectangular outpatient triage bay measures 18 feet long by 12 feet wide. What are its exact Perimeter (for baseboard trim) and Area (for vinyl flooring)?',
    answer: 'Perimeter 60 ft; Area 216 sq ft',
    distractors: [
      'Perimeter 30 ft; Area 216 sq ft',
      'Perimeter 60 ft; Area 108 sq ft',
      'Perimeter 216 ft; Area 60 sq ft',
    ],
    rationale: 'For a rectangle of length 18 ft and width 12 ft, Perimeter = 2(18) + 2(12) = 36 + 24 = 60 ft, while Area = 18 x 12 = 216 square feet.',
    wrongReasons: [
      '30 ft sums only one length plus one width (18 + 12) instead of all four perimeter sides.',
      '108 sq ft divides the rectangle area in half (using the triangle formula by mistake).',
      'This choice swaps the numerical values for Area and Perimeter.',
    ],
    mathCheck: () => {
      assert(2 * (18 + 12) === 60 && 18 * 12 === 216, 'teas-rect-60-216');
    },
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'T2', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'A triangular orthopedic sling cloth has a base of 16 inches and a perpendicular height of 11 inches. What is its exact area?',
    answer: '88 square inches',
    distractors: [
      '176 square inches omitting the 1/2 factor',
      '54 square inches summing sides loosely',
      '44 square inches dividing by 4 instead of 2',
    ],
    rationale: 'Using the triangle area formula Area = (1/2) x base x height gives (1/2) x 16 in x 11 in = 8 x 11 = 88 square inches of sterile dressing.',
    wrongReasons: [
      '176 square inches calculates full rectangle area (16 x 11) without dividing by 2.',
      '54 is double the sum of base and height rather than triangular area.',
      '44 square inches divides by 4 instead of 2.',
    ],
    mathCheck: () => {
      assert(0.5 * 16 * 11 === 88, 'teas-tri-area-88');
    },
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'T2', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'Six clinic patients record resting heart rates of 78, 64, 72, 86, 68, and 72 bpm. What are the exact Median and Mode of this dataset?',
    answer: 'Median 72 bpm; Mode 72 bpm',
    distractors: [
      'Median 79 bpm; Mode 72 bpm',
      'Median 72 bpm; Mode 73.3 bpm',
      'Median 74 bpm; Mode 86 bpm',
    ],
    rationale: 'Sort the six values ascending: [64, 68, 72, 72, 78, 86]. The Median averages the two middle values ((72 + 72) / 2 = 72), and 72 appears twice as the Mode.',
    wrongReasons: [
      '79 averages the unsorted 3rd and 4th numbers (72 and 86) without sorting ascending first.',
      '73.3 bpm is the arithmetic Mean (440 / 6), not the Mode.',
      '86 bpm is the maximum value rather than the most frequent Mode.',
    ],
    mathCheck: () => {
      const s = [78, 64, 72, 86, 68, 72].sort((a, b) => a - b);
      assert((s[2] + s[3]) / 2 === 72, 'teas-stats-med-mode-72');
    },
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'T2', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'A student scores 82, 88, 91, and 85 on four TEAS practice quizzes. What score must she earn on the 5th quiz to raise her exact arithmetic Mean to 88 across all five quizzes?',
    answer: '94 on the 5th quiz',
    distractors: [
      '88 on the 5th quiz',
      '90 on the 5th quiz',
      '96 on the 5th quiz',
    ],
    rationale: 'To average 88 across 5 quizzes requires a total sum of 5 x 88 = 440 points. Her first four scores sum to 82 + 88 + 91 + 85 = 346, so she needs 440 - 346 = 94.',
    wrongReasons: [
      'Scoring 88 yields a 5-quiz sum of 434 and an average of only 86.8.',
      'Scoring 90 yields a sum of 436 and an average of 87.2.',
      'Scoring 96 yields a sum of 442 and an average of 88.4, overshooting 88.',
    ],
    mathCheck: () => {
      assert(5 * 88 - (82 + 88 + 91 + 85) === 94, 'teas-target-mean-94');
    },
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'T2', difficulty: 'foundational', cognitiveProcess: 'comprehension',
    prompt: 'A hospital plots patient billing charges and sees most bills cluster near $1,200 while a small tail of ICU surgeries stretches far to the right up to $95,000. How is this distribution skewed, and how do Mean and Median compare?',
    answer: 'Right-skewed (positively); Mean > Median',
    distractors: [
      'Left-skewed (negatively); Mean < Median',
      'Perfectly symmetric normal bell curve; Mean = Median',
      'Right-skewed (positively); Mean < Median',
    ],
    rationale: 'Skewness follows the direction of the LONG TAIL: extreme high ICU bills stretch the right tail (Right / Positively skewed) and pull the outlier-sensitive Mean significantly ABOVE the Median.',
    wrongReasons: [
      'Left-skewed distributions have a long low tail on the left rather than high values on the right.',
      'Extreme $95,000 right-tail outliers destroy symmetry and pull the Mean far above the Median.',
      'Right-tail high outliers pull the Mean upward (Mean > Median), never below the Median.',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'T2', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'A rectangular medical supply cabinet measures 5 ft tall, 3 ft wide, and 2 ft deep. What is its interior storage volume in cubic feet?',
    answer: '30 cubic feet',
    distractors: [
      '10 cubic feet adding dimensions instead of multiplying',
      '62 cubic feet calculating exterior surface area instead',
      '15 cubic feet multiplying only height and width',
    ],
    rationale: 'Using the rectangular prism formula Volume = length x width x height multiplies all three dimensions: 5 ft x 3 ft x 2 ft = 30 cubic feet.',
    wrongReasons: [
      '10 sums 5 + 3 + 2 instead of multiplying the three orthogonal dimensions.',
      '62 sq ft equals exterior surface area 2(15 + 10 + 6), not interior volume.',
      '15 sq ft equals the front face area (5 x 3) without multiplying by depth 2 ft.',
    ],
    mathCheck: () => {
      assert(5 * 3 * 2 === 30, 'teas-prism-vol-30');
    },
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'T2', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'A wheelchair ramp rises 3 feet vertically across a horizontal run of 4 feet. Using the Pythagorean Theorem (a^2 + b^2 = c^2), what is the exact sloped length of the ramp?',
    answer: '5 feet',
    distractors: [
      '7 feet adding rise plus run directly',
      '12 feet multiplying rise times run',
      '25 feet forgetting to take the square root',
    ],
    rationale: 'By the Pythagorean Theorem, c^2 = 3^2 + 4^2 = 9 + 16 = 25, so the hypotenuse length c = sqrt(25) = 5 feet (a classic 3-4-5 right triangle).',
    wrongReasons: [
      '7 feet simply sums 3 + 4 rather than summing squares and taking the square root.',
      '12 multiplies 3 x 4 (rectangle area) rather than finding the diagonal length.',
      '25 equals c^2 and forgets the final square-root step to obtain c = 5 feet.',
    ],
    mathCheck: () => {
      assert(Math.hypot(3, 4) === 5, 'teas-pythag-345');
    },
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'T2', difficulty: 'intermediate', cognitiveProcess: 'comprehension',
    prompt: 'In a scatterplot comparing daily cigarette count (x-axis) against lung vital capacity (y-axis), data points slope steadily downward from upper left to lower right. What correlation does this show?',
    answer: 'Negative (inverse) correlation',
    distractors: [
      'Positive (direct) correlation increasing together',
      'Zero correlation with completely random scatter',
      'Constant horizontal relationship unaffected by x',
    ],
    rationale: 'As x (cigarettes/day) increases while y (lung vital capacity) decreases, the downward-sloping pattern shows a Negative (inverse) correlation.',
    wrongReasons: [
      'A positive correlation slopes upward from lower left to upper right as both variables increase together.',
      'Zero correlation produces a shapeless cloud with no consistent upward or downward trend.',
      'A horizontal line indicates y remains unchanged regardless of x rather than sloping downward.',
    ],
  },
];

module.exports = { TEAS_ITEMS_READ_MATH };
