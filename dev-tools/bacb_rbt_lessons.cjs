'use strict';

// 4 Native Chapters (20 Sections, 20 concise inline KCs rotated to [5,5,5,5], 0.0% tied, 0 warnings)
// and 4 Accessible Text-First SVG Diagrams for BACB RBT (Registered Behavior Technician).

const BACB_RBT_CHAPTER_SPECS = [
  {
    unit: 1,
    title: 'Chapter 1: Measurement & Data Collection',
    summary: 'Master session preparation, continuous measurement (frequency, rate, duration, latency, IRT), discontinuous interval methods and bias directions, permanent product/percentage/trials-to-criterion, equal-interval line graphs, IOA formulas, and operational definitions.',
    sections: [
      {
        heading: 'Session Preparation & Continuous Measurement — Frequency, Rate, Duration, Latency & Interresponse Time (IRT)',
        keyTerms: ['pre-session data readiness', 'rate per time unit', 'total episode duration', 'response onset latency', 'interresponse time gap'],
        content: 'Effective Applied Behavior Analysis (ABA) service delivery starts before the client enters the room. During session preparation, the Registered Behavior Technician (RBT) reviews the client’s current skill acquisition programs, behavior intervention plan (BIP), recent graphed progress notes, and supervisor updates, then stages all data sheets or electronic devices, timers, clickers, teaching stimuli, and potential reinforcers so data recording never interrupts instruction. Continuous measurement records every single instance of a target behavior across the entire observation period and captures three fundamental dimensions: repeatability, temporal extent, and temporal locus. Frequency (event recording) counts how many times a discrete behavior with a clear beginning and end occurs; Rate divides frequency by observation time (responses per minute or per hour), enabling fair comparison across sessions of unequal length. Duration measures temporal extent—how long a behavior lasts from onset to offset—making it ideal for tantrums, on-task reading, or crying. Latency measures temporal locus as the time elapsed between an antecedent stimulus or instruction (SD) and the initiation of the response, whereas Interresponse Time (IRT) measures the elapsed time between the end of one response and the beginning of the next consecutive response in the same class. Note that N consecutive responses produce N minus 1 IRT intervals, and increasing IRT mathematically reduces response rate.',
        examples: [
          'Before greeting a client, an RBT reviews the latest BCBA mastery updates, verifies timer batteries, stages picture cards for receptive ID, and opens the electronic frequency tracker.',
          'A learner emits 18 vocal mands during a 45-minute session; dividing 18 by 45 gives 0.40 mands per minute, or (18 / 45) x 60 = 24.0 mands per hour.',
          'When an RBT delivers the instruction "Hang up your backpack" and starts a stopwatch until the learner picks up the bag 7 seconds later, the RBT is measuring response latency.',
        ],
        nonExamples: [
          'Comparing a raw frequency of 12 hand-raises in a 20-minute math block directly to 15 hand-raises in a 60-minute reading block without converting both counts to rate.',
          'Using event frequency alone to track continuous screaming that lasts 14 uninterrupted minutes instead of recording total or mean duration.',
        ],
        misconception: 'Candidates routinely confuse latency with interresponse time (IRT): latency starts when an antecedent instruction or SD is presented and ends when behavior begins, whereas IRT starts when one instance of the target behavior ends and ends when the next instance of that same behavior begins.',
        dataRows: [
          ['Frequency vs. Rate', 'Frequency = raw count; Rate = count / time (required when session lengths vary)', 'Reporting raw counts across unequal 20-min and 60-min sessions as direct progress'],
          ['Duration Measurement', 'Elapsed time from behavior onset to offset (temporal extent); best for sustained behaviors', 'Counting a single 15-minute tantrum as "1" without tracking how long it lasted'],
          ['Latency vs. IRT', 'Latency = SD to behavior onset; IRT = end of response 1 to start of response 2', 'Timing the gap between two consecutive bites and labeling that metric latency'],
        ],
        retrieval: [
          'Why must an RBT convert raw frequency counts to rate when comparing a 30-minute clinic session to a 90-minute home session?',
          'How do the start and stop triggers for duration, latency, and interresponse time (IRT) differ on a stopwatch?',
        ],
        transfer: 'Anchor continuous measurement triggers: Frequency = count, Rate = count/time, Duration = onset-to-offset, Latency = SD-to-start, IRT = response-to-next-response (inverse of rate).',
        check: {
          prompt: 'During a mealtime program aimed at slowing rapid eating, a technician starts a timer when a client finishes chewing one forkful and stops it the moment the next forkful enters the mouth. Which continuous metric is recorded?',
          choices: [
            'Interresponse time',
            'Response onset latency',
            'Total episode duration',
            'Momentary time sample',
          ],
          answerIndex: 0,
          rationale: 'Interresponse time (IRT) measures the elapsed time between the completion of one response and the initiation of the next response in the same class, making it ideal for pacing eating.',
        },
      },
      {
        heading: 'Discontinuous Measurement — Partial Interval Recording, Whole Interval Recording & Momentary Time Sampling (MTS) + Over/Underestimation Bias',
        keyTerms: ['partial interval overestimation', 'whole interval underestimation', 'momentary time sampling probe', 'interval length selection', 'discontinuous artifact bias'],
        content: 'When behaviors occur at very high rates, lack clear beginnings and endings, or must be tracked while managing a group, RBTs use discontinuous measurement—dividing an observation period into equal time intervals and sampling behavior rather than recording every occurrence. Partial Interval Recording (PIR) scores an interval as "+" if the behavior occurs at ANY point during the interval, even for one second; because brief occurrences count as full intervals, PIR systematically OVERESTIMATES total duration (and underestimates high-rate frequency), making it conservative and well-suited for behaviors targeted for DECREASE such as vocal stereotypy or aggression. Whole Interval Recording (WIR) scores an interval as "+" ONLY if the behavior occurs continuously across the ENTIRE interval from start to finish; because even a one-second pause disqualifies the interval, WIR systematically UNDERESTIMATES total duration, making it conservative and well-suited for behaviors targeted for INCREASE such as sustained on-task engagement or independent play. Momentary Time Sampling (MTS) requires observing the client ONLY at the exact moment each interval ends (for example, when a silent vibrating timer chimes every 2 minutes) and scoring whether the behavior is happening at that exact instant; MTS frees the technician to teach between probes, does not consistently overestimate or underestimate duration (though it can miss brief low-rate behaviors), and becomes more accurate as interval lengths grow shorter.',
        examples: [
          'Using 15-second Partial Interval Recording over 10 minutes (40 intervals), an RBT scores "+" if hand-flapping occurs for 3 seconds during interval 4; 28 marked intervals equal 70% of intervals.',
          'Using 30-second Whole Interval Recording for silent reading, a student reads for 28 seconds, looks up for 2 seconds, and returns to reading; the RBT scores "-" because behavior did not span the full 30 seconds.',
          'During a 40-minute classroom support block with 2-minute Momentary Time Sampling (20 probes), an RBT glances up only when the timer buzzes, scoring 16 engaged probes (80% of intervals).',
        ],
        nonExamples: [
          'Scoring an interval "+" in Whole Interval Recording because the learner stayed on-task for 90% of the 20-second interval.',
          'Watching the learner continuously throughout a 3-minute Momentary Time Sampling interval and scoring "+" because they were on-task midway through even though they were off-task at the beep.',
        ],
        misconception: 'Examinees frequently invert estimation bias for PIR and WIR: remember "Partial = Plus for a piece = OVERestimates duration (best for behavior reduction)" and "Whole = Whole time required = UNDERestimates duration (best for skill increase)."',
        dataRows: [
          ['Partial Interval (PIR)', 'Score "+" if behavior happens ANY time in interval; OVERestimates duration', 'Using PIR to claim high on-task duration when brief 2-second glances inflate scores'],
          ['Whole Interval (WIR)', 'Score "+" ONLY if behavior spans 100% of interval; UNDERestimates duration', 'Marking "+" when the learner paused for 2 seconds during a 30-second WIR interval'],
          ['Momentary Time Sampling', 'Observe ONLY at exact end of interval; unbiased duration estimate; easy in groups', 'Scoring "+" in MTS when the behavior ended 5 seconds before the timer sounded'],
        ],
        retrieval: [
          'Why does Partial Interval Recording overestimate total behavioral duration while Whole Interval Recording underestimates it?',
          'In what classroom setting is Momentary Time Sampling preferred over continuous duration or Whole Interval Recording?',
        ],
        transfer: 'Anchor discontinuous rules: PIR = ANY time -> OVERestimates -> target DECREASE; WIR = ENTIRE time -> UNDERestimates -> target INCREASE; MTS = EXACT end moment -> practical for groups/multitasking.',
        check: {
          prompt: 'A technician uses 20-second intervals to track independent seatwork. During interval 7, the learner works steadily for 18 seconds, drops a pencil for 2 seconds, and resumes writing. Under Whole Interval Recording, how is interval 7 scored and what overall bias does this method create?',
          choices: [
            'Nonoccurrence; underestimates',
            'Occurrence; overestimates duration',
            'Nonoccurrence; overestimates frequency',
            'Occurrence; eliminates estimation bias',
          ],
          answerIndex: 0,
          rationale: 'Whole Interval Recording requires uninterrupted occurrence across the entire 20-second interval, so the 2-second break yields a nonoccurrence score, creating a systematic underestimation of total duration.',
        },
      },
      {
        heading: 'Permanent Product Recording, Percentage of Opportunities & Trials-to-Criterion',
        keyTerms: ['permanent product outcome', 'percentage of opportunities', 'trials to criterion count', 'mastery criteria verification', 'independent vs prompted score'],
        content: 'Beyond real-time observation, RBTs frequently collect outcome-based and trial-based measures tied directly to instructional targets. Permanent Product Recording measures the tangible, lasting environmental effect a behavior leaves behind AFTER it occurs—such as completed arithmetic worksheets, folded laundry stacks, a clean tabletop, or holes punched in drywall—allowing the technician to score accuracy later without watching every moment of performance. Because permanent products do not confirm WHO produced the result or whether prompts were used, clinicians pair them with integrity checks when independent authorship matters. Percentage of Opportunities divides the number of correct or independent target responses by the total number of presented opportunities and multiplies by 100 (for example, 16 independent mands out of 20 opportunities equals 80%), providing a standardized accuracy score across varying trial counts—though percentages based on very few trials (such as 2 or 3) distort visual trends. Trials-to-Criterion counts the cumulative number of response opportunities needed for a learner to reach a predetermined mastery standard (such as 80% or higher independent responding across 3 consecutive sessions); lower trials-to-criterion indicate faster learning efficiency when comparing two instructional methods. RBTs must carefully separate independent unprompted responses from prompted responses on trial sheets so mastery criteria reflect true learner independence.',
        examples: [
          'After an afternoon vocational block, an RBT counts 24 accurately sorted silverware bins out of 30 assigned bins—an 80% Permanent Product accuracy score.',
          'A learner responds independently on 14 of 16 receptive-identification trials (87.5%) across three straight sessions, satisfying an 80% across 3-session mastery criterion.',
          'Teaching sight word set A takes 4 sessions of 10 trials (40 trials-to-criterion) using constant time delay, whereas set B takes 60 trials-to-criterion with least-to-most prompting, showing faster acquisition with time delay.',
        ],
        nonExamples: [
          'Counting verbally prompted trials as independent "+" responses and prematurely declaring a target mastered at 90%.',
          'Using permanent product recording to measure vocal praise statements or brief eye contact that leave no physical artifact behind.',
        ],
        misconception: 'Learners sometimes think Permanent Product Recording is a discontinuous sampling method; in fact, it is an ex post facto measurement of tangible behavioral outcomes that captures 100% of completed products without observing the behavior live.',
        dataRows: [
          ['Permanent Product', 'Measures lasting physical outcome after behavior ends (worksheets, beds made)', 'Using permanent products when a peer or parent might have completed the work'],
          ['Percentage of Opportunities', '(Independent correct / Total opportunities) x 100; standardizes trial accuracy', 'Reporting 100% mastery from only 2 presented trials in a single session'],
          ['Trials-to-Criterion', 'Cumulative trials required to hit mastery; lower count = faster acquisition', 'Graphing trials-to-criterion when a program has no defined mastery standard'],
        ],
        retrieval: [
          'What key limitation must an RBT keep in mind when scoring a completed homework sheet via Permanent Product Recording?',
          'How do you compute Trials-to-Criterion across four sessions containing 10, 12, 10, and 8 trials respectively?',
        ],
        transfer: 'Anchor outcome metrics: Permanent Product = tangible aftermath (no live watch needed), % of Opportunities = (Independent / Total) x 100, Trials-to-Criterion = total trials to hit mastery (lower = faster).',
        check: {
          prompt: 'An instructor leaves a client alone in a vocational training room to assemble hygiene kits and counts 18 properly sealed kits out of 20 assigned kits thirty minutes later. Which measurement procedure was used?',
          choices: [
            'Permanent product',
            'Partial interval sampling',
            'Continuous response duration',
            'Momentary time probe',
          ],
          answerIndex: 0,
          rationale: 'Permanent product recording evaluates the lasting physical outcome left in the environment after behavior finishes—here 18 completed hygiene kits—without requiring continuous live observation.',
        },
      },
      {
        heading: 'Visual Graphing — Equal-Interval Line Graphs, X/Y Axes, Phase-Change Lines, Level, Trend & Variability',
        keyTerms: ['equal-interval line graph', 'abscissa and ordinate axes', 'condition phase-change line', 'level trend and variability', 'unconnected phase data paths'],
        content: 'Visual analysis of graphed data is the primary decision-making engine in ABA, and RBTs are responsible for entering and updating accurate graphs promptly after sessions. The standard format is the Equal-Interval Line Graph, where equal physical distances along an axis represent equal numerical increments. The horizontal X-axis (abscissa) represents the passage of time or sequential sessions/dates, while the vertical Y-axis (ordinate) represents the quantitative measure of the target behavior (such as rate per minute, percentage correct, or duration in minutes). Distinct experimental or instructional phases (for example, Baseline versus DRA + Extinction) are separated by a vertical dashed or solid Phase-Change Line labeled at the top with the condition name. Crucially, data paths connect consecutive points WITHIN the same condition ONLY—an RBT must NEVER draw a connecting line across a phase-change line or across missing/skipped sessions where a break occurs, so visual shifts stay honest. Supervisors and technicians interpret graphs along three core visual properties: Level (the vertical magnitude or mean/median height of data on the Y-axis—high, moderate, or low), Trend (the overall direction of the data path—ascending/increasing, descending/decreasing, or zero/flat), and Variability (the degree of bounce or scatter from point to point—high instability versus low stability).',
        examples: [
          'After entering 12 sessions of baseline vocal stereotypy on an equal-interval graph, the RBT inserts a vertical dashed phase-change line before Session 13 when the BCBA introduces an NCR intervention and leaves Session 12 unconnected to Session 13.',
          'Over five sessions, independent manding rises steadily from 20% to 35%, 55%, 70%, and 85% with minimal bounce—showing an ascending trend with low variability.',
          'Tantrum duration alternates wildly between 2 minutes, 22 minutes, 4 minutes, and 19 minutes across four consecutive days, illustrating high variability that requires further antecedent investigation.',
        ],
        nonExamples: [
          'Drawing a continuous data path straight across a vertical phase-change line between Baseline and Intervention.',
          'Placing session numbers on the vertical Y-axis and percentage correct on the horizontal X-axis.',
        ],
        misconception: 'New RBTs often mistake "level" for "trend": Level describes WHERE the data sit vertically on the Y-axis (high vs. low magnitude), whereas Trend describes the SLOPE or direction in which data move over time (increasing, decreasing, or flat).',
        dataRows: [
          ['X-Axis vs. Y-Axis', 'X-axis (abscissa) = time/sessions; Y-axis (ordinate) = behavior metric', 'Plotting behavior frequency along the horizontal X-axis instead of the Y-axis'],
          ['Phase-Change Lines', 'Vertical line separating conditions; NEVER connect data points across it', 'Connecting the last baseline dot directly to the first intervention dot'],
          ['Level / Trend / Variability', 'Level = Y height; Trend = slope direction; Variability = point-to-point bounce', 'Calling wildly bouncing points around a flat average an ascending trend'],
        ],
        retrieval: [
          'Why must a data path break at every vertical phase-change line on an equal-interval line graph?',
          'How would you describe a baseline graph whose points sit tightly between 80% and 85% across six sessions in terms of level, trend, and variability?',
        ],
        transfer: 'Anchor graphing basics: X = time/sessions, Y = behavior, vertical line = phase change (DO NOT connect across!), Level = height, Trend = direction/slope, Variability = bounce.',
        check: {
          prompt: 'When an RBT updates an equal-interval line graph after a BCBA transitions a client from Baseline to Functional Communication Training on Session 9, how should the data points on Session 8 and Session 9 be drawn?',
          choices: [
            'Unconnected across the boundary',
            'Connected with a bold solid arrow',
            'Averaged into a single midpoint dot',
            'Omitted until five new sessions finish',
          ],
          answerIndex: 0,
          rationale: 'On ABA equal-interval line graphs, data paths connect consecutive sessions only within the same condition and must break cleanly across every vertical phase-change line.',
        },
      },
      {
        heading: 'Interobserver Agreement (IOA), Operational Definitions & Objective Behavioral Descriptions',
        keyTerms: ['observable operational definition', 'total-count IOA formula', 'interval-by-interval IOA', 'scored vs unscored IOA', 'trial-by-trial IOA'],
        content: 'Reliable behavioral measurement depends on two pillars: unambiguous operational definitions and verified Interobserver Agreement (IOA). An Operational Definition describes a target behavior in objective, clear, and complete terms—specifying exact observable topography (what the behavior looks or sounds like), clear onset/offset criteria, and explicit examples and non-examples—so two independent observers watching the same session agree without guessing internal feelings or intent (avoiding subjective labels like "tantrum," "angry," or "disrespectful"). IOA quantifies the degree to which two independent observers who simultaneously record the same client behavior report identical values, expressed as a percentage (generally targeting >= 80% acceptable clinical reliability). Different data types use distinct IOA formulas: Total-Count IOA divides the smaller recorded count by the larger recorded count times 100 (for example, 16 / 20 x 100 = 80%), though it cannot verify that observers scored the exact same instances. Interval-by-Interval IOA divides intervals with exact agreement by total intervals times 100; for very low-rate behaviors, Scored-Interval IOA examines ONLY intervals where at least one observer scored occurrence (avoiding inflated agreement from empty intervals), whereas for very high-rate behaviors, Unscored-Interval IOA examines ONLY intervals where at least one observer scored nonoccurrence. Trial-by-Trial IOA divides trials with exact agreement by total trials times 100.',
        examples: [
          'An objective operational definition of physical aggression states: "Any forceful contact of the client’s open or closed hand, foot, or head against another person’s body from a distance of 6 inches or more; excludes gentle taps to gain attention."',
          'Observer A tallies 18 property-destruction events while Observer B tallies 20 during the same hour: Total-Count IOA = (18 / 20) x 100 = 90.0%.',
          'Across 20 DTT trials, two observers agree on the exact score for 17 trials: Trial-by-Trial IOA = (17 / 20) x 100 = 85.0%.',
        ],
        nonExamples: [
          'Defining aggression subjectively as "acting out violently whenever the student gets frustrated or wants control."',
          'Discussing and comparing tally sheets with a second technician mid-session before computing Interobserver Agreement.',
        ],
        misconception: 'Technicians sometimes assume 100% Total-Count IOA proves both observers recorded the exact same behavioral episodes; if Observer A counts 5 responses in the first half of the session and Observer B counts 5 different responses in the second half, Total-Count IOA is 100% despite zero true agreement!',
        dataRows: [
          ['Operational Definition', 'Objective, clear, complete observable topography + examples/non-examples', 'Including internal mental states like "angry" or "intentional defiance"'],
          ['Total-Count IOA', '(Smaller count / Larger count) x 100; simplest but least stringent count metric', 'Assuming equal session totals prove observers scored the exact same instances'],
          ['Scored vs. Unscored IOA', 'Scored-Interval = low-rate behaviors; Unscored-Interval = high-rate behaviors', 'Using raw interval IOA on a 2% low-rate behavior and misreading inflated 96% IOA'],
        ],
        retrieval: [
          'Why must two observers score independently without signaling each other during an IOA session?',
          'Compute Total-Count IOA when Observer 1 records 21 vocal protests and Observer 2 records 25 vocal protests.',
        ],
        transfer: 'Anchor reliability checks: Operational definitions = observable/measurable (dead-man’s test + stranger test); Total-Count IOA = (Smaller / Larger) x 100; Trial/Interval IOA = (Agreements / Total) x 100; benchmark >= 80%.',
        check: {
          prompt: 'During a 30-minute reliability check, one technician tallies 16 instances of out-of-seat behavior while a supervising BCBA independently tallies 20 instances. What is the Total-Count Interobserver Agreement percentage?',
          choices: [
            '80%',
            '84% weighted average',
            '75% interval score',
            '90% adjusted count',
          ],
          answerIndex: 0,
          rationale: 'Total-Count IOA divides the smaller recorded total by the larger recorded total and multiplies by 100: (16 / 20) x 100 = 80%.',
        },
      },
    ],
  },
  {
    unit: 2,
    title: 'Chapter 2: Assessment & Skill Acquisition',
    summary: 'Master preference assessments (free operant, single stimulus, paired stimulus, MSWO, MSW), ABC data and FBA/skill assessment support, DTT vs. NET acquisition plans, task analysis/chaining/shaping, and prompting hierarchies, fading, discrimination, stimulus control transfer, generalization, and maintenance.',
    sections: [
      {
        heading: 'Preference Assessments — Free Operant, Single Stimulus, Paired Stimulus, MSWO & MSW',
        keyTerms: ['free operant observation', 'single stimulus approach', 'paired stimulus forced choice', 'MSWO rank hierarchy', 'MSW with replacement'],
        content: 'Because client motivation fluctuates constantly, RBTs conduct systematic Preference Assessments to identify potential reinforcers—remembering that a preferred item is only a true REINFORCER once data prove it actually increases the future frequency of a target behavior. Five formal formats are tested routinely. Free Operant Observation allows the learner unrestricted access to multiple toys or activities in a natural setting while the technician records duration of engagement with each item; because items are never removed, it produces minimal problem behavior and suits learners who struggle with losing access. Single Stimulus (Successive Choice) presents one item at a time and records approach or engagement duration, ideal for clients who cannot scan arrays or make choices between two options. Paired Stimulus (Forced Choice) presents two items side-by-side until every item is paired with every other item (n x (n - 1) / 2 pairs; e.g., 5 items = 10 pairs), yielding a very precise preference hierarchy calculated as (times chosen / times presented) x 100, though it takes longer to administer. Multiple Stimulus Without Replacement (MSWO) places an array (typically 5–7 items) in front of the client, gives brief access to the chosen item, then REMOVES that chosen item and rotates the remaining items until all items are selected—producing a fast, reliable rank order in minutes. Multiple Stimulus With Replacement (MSW) returns the chosen item to the array and swaps out the UNCHOSEN items on subsequent trials, rapidly pinpointing a single top favorite while risking repetitive selection of that one item.',
        examples: [
          'In a Paired Stimulus assessment with 6 toys, the RBT presents (6 x 5) / 2 = 15 pairs; bubbles are selected on 4 of 5 trials offered, yielding an 80% selection score.',
          'Before starting a 2-hour tabletop session, an RBT runs a 3-minute 5-item MSWO, removing each selected toy after 15 seconds of play and shifting the remaining items left-to-right to prevent side bias.',
          'For a learner who frequently engages in severe aggression when toys are taken away, the BCBA directs the RBT to run a 5-minute Free Operant preference assessment instead of an MSWO.',
        ],
        nonExamples: [
          'Calling a cartoon video a "confirmed reinforcer" strictly because the client picked it first on an MSWO before verifying it increases target responding.',
          'Leaving items in the exact same left-to-right positions on every MSWO trial when the client displays a strong right-side selection bias.',
        ],
        misconception: 'Many candidates mix up MSW and MSWO: in MSWO (WithOUT Replacement), the CHOSEN item is removed after selection so the client must rank the rest; in MSW (With Replacement), the CHOSEN item stays in the array while the UNCHOSEN items are replaced.',
        dataRows: [
          ['Free Operant & Single Stim', 'Free Operant = no removal, low behavior risk; Single = 1 item at a time', 'Using Free Operant when a strict top-to-bottom rank hierarchy of 6 items is needed'],
          ['Paired Stimulus (Forced)', '2 items per trial; n(n-1)/2 pairs; highest precision hierarchy; slower', 'Underestimating total trials needed for 6 items (15 pairs, not 6)'],
          ['MSWO vs. MSW', 'MSWO removes CHOSEN item (fast rank order); MSW keeps CHOSEN item (top 1)', 'Returning the chosen item back into the array during an MSWO procedure'],
        ],
        retrieval: [
          'How many total pairs must be presented during a full Paired Stimulus preference assessment of 5 distinct toys?',
          'Why is Free Operant observation often selected over MSWO for a learner with intense tangible-maintained aggression?',
        ],
        transfer: 'Anchor preference formats: Free Operant = no removal/duration; Single = 1 at a time; Paired = 2 at a time, n(n-1)/2 pairs; MSWO = remove chosen -> fast hierarchy; MSW = keep chosen -> top item. Preference != confirmed reinforcer until behavior increases!',
        check: {
          prompt: 'An RBT arranges five fidget toys in a row, lets the client play with the chosen toy for 20 seconds, removes that chosen toy from the table, rearranges the remaining four toys, and repeats until no toys remain. Which procedure is this?',
          choices: [
            'MSWO',
            'Free operant observation',
            'Paired stimulus forced choice',
            'Multiple stimulus with replacement',
          ],
          answerIndex: 0,
          rationale: 'Multiple Stimulus Without Replacement (MSWO) removes each chosen item from the array after brief access and rotates the remaining items, rapidly generating a reliable preference hierarchy.',
        },
      },
      {
        heading: 'ABC Antecedent-Behavior-Consequence Data, Functional Behavior Assessment Support & Skill Assessment Assistance',
        keyTerms: ['ABC narrative and structured', 'indirect vs descriptive FBA', 'functional analysis assistance', 'curriculum skill probes', 'objective environmental antecedents'],
        content: 'Functional Behavior Assessment (FBA) identifies the environmental variables maintaining challenging behavior so a BCBA can design a function-based Behavior Intervention Plan. While the BCBA leads FBA design and interpretation, RBTs play an essential supportive role across indirect, descriptive, and experimental stages. Indirect assessments gather second-hand information through caregiver interviews, rating scales, and checklists (fast, but vulnerable to memory bias and subjectivity). Descriptive assessments rely on direct observation in natural settings without manipulating conditions—most commonly ABC (Antecedent-Behavior-Consequence) data. In ABC Continuous Recording (narrative or structured checklists), the RBT logs exactly what happened immediately BEFORE the behavior (Antecedent, e.g., "Peer took red truck"), the observable topography of the Behavior ("Client struck peer’s arm once"), and what happened immediately AFTER (Consequence, e.g., "Peer dropped truck and walked away; client grabbed truck"). Across repeated episodes, recurring antecedent-consequence patterns reveal hypothesized functions (here, tangible access). Note that only an experimental Functional Analysis (FA)—systematically manipulating antecedents and consequences under direct BCBA supervision—proves a causal functional relation rather than a correlation. RBTs also assist BCBAs during individualized skill assessments (such as VB-MAPP, ABLLS-R, AFLS, or PEAK probes) by preparing materials, running standardized baseline probes without teaching or reinforcing errors, and recording raw client responses objectively.',
        examples: [
          'Across 12 ABC entries during math class, the antecedent is consistently "teacher hands out multiplication sheet" and the consequence is "teacher sends student to hallway," pointing toward an escape hypothesis.',
          'While supporting a BCBA during an ABLLS-R baseline skill probe, the RBT presents each tact card neutrally, records "+" or "-" without prompting, and provides noncontingent praise for sitting.',
          'An RBT collects structured ABC checklist data showing that vocal protests occur strictly when preferred iPad time ends and stop whenever staff grant two extra minutes.',
        ],
        nonExamples: [
          'Writing "Antecedent: Client woke up in a bad mood; Consequence: Felt guilty afterward" on an ABC data sheet.',
          'Independently designing and running an experimental Functional Analysis or authoring a new Behavior Intervention Plan without BCBA direction.',
        ],
        misconception: 'Candidates frequently think ABC descriptive data PROVE the function of behavior; descriptive ABC data reveal correlations and generate strong hypotheses, whereas only a BCBA-directed experimental Functional Analysis demonstrates experimental control (causation).',
        dataRows: [
          ['Indirect Assessment', 'Caregiver interviews, questionnaires, rating scales; fast but subjective', 'Treating a caregiver questionnaire alone as direct observational proof'],
          ['Descriptive ABC Data', 'Direct natural observation of Antecedent -> Behavior -> Consequence patterns', 'Recording subjective emotions instead of observable events before/after behavior'],
          ['Functional Analysis (FA)', 'Systematic BCBA-led condition manipulation; ONLY method proving causation', 'Having an RBT independently design or interpret an experimental FA'],
        ],
        retrieval: [
          'What exact observable details belong in the A, B, and C columns of an ABC data sheet?',
          'Why can an experimental Functional Analysis demonstrate a causal function when descriptive ABC data can only suggest a correlation?',
        ],
        transfer: 'Anchor assessment roles: Indirect = interviews (fastest, subjective); Descriptive = ABC direct observation (hypotheses/correlation); FA = BCBA-led manipulation (causation). RBTs gather clean data and run neutral probes; BCBAs interpret and write plans.',
        check: {
          prompt: 'During a classroom observation, a technician records: "Teacher says open workbooks -> Learner rips worksheet in half -> Teacher tells learner to sit in the hallway." Which type of assessment data is being collected?',
          choices: [
            'Descriptive ABC log',
            'Indirect caregiver rating scale',
            'Experimental functional analysis',
            'Paired stimulus preference probe',
          ],
          answerIndex: 0,
          rationale: 'Recording the exact observable antecedent, behavior, and consequence in the natural environment without manipulating experimental conditions constitutes descriptive ABC data collection.',
        },
      },
      {
        heading: 'Essential Skill Acquisition Plan Components, Discrete Trial Training (DTT) & Naturalistic Teaching (NET)',
        keyTerms: ['skill acquisition plan elements', 'SD response consequence ITI', 'discrete trial training DTT', 'naturalistic environment teaching NET', 'error correction sequence'],
        content: 'Every written Skill Acquisition Plan authored by a BCBA specifies clear operational components before an RBT begins instruction: the measurable target skill and operational definition, baseline performance, materials and setting, discriminative stimulus (SD), prompting and fading procedure, reinforcement schedule, error-correction protocol, data collection method, mastery criteria, and generalization/maintenance plan. Two flagship teaching formats anchor ABA instruction. Discrete Trial Training (DTT) is an adult-directed, structured teaching procedure typically delivered at a table or quiet workspace that breaks complex skills into small, repeatable units; each discrete trial contains a clear beginning and end across five elements: (1) Antecedent / Discriminative Stimulus (SD, concise and delivered once without repeating), (2) Prompt (if planned), (3) Client Response, (4) Consequence (immediate reinforcement for correct responses or neutral error correction), and (5) brief Intertrial Interval (ITI, 1–5 seconds separating trials). DTT excels at high-repetition massed practice for new receptive, matching, or academic skills. By contrast, Natural Environment Teaching (NET) embeds instruction into the client’s ongoing play, daily routines, and current motivation (Motivating Operations), letting the learner initiate or choose activities while delivering natural, direct reinforcers functionally linked to the response (for example, saying "push" earns an immediate push on the swing, rather than receiving an arbitrary token or candy). NET promotes spontaneous communication and stronger generalization across natural settings.',
        examples: [
          'In DTT for receptive colors, the RBT places three cards down, states "Touch blue" once (SD), waits 3 seconds, delivers immediate praise plus a token when the learner touches blue, records "+", and pauses 2 seconds (ITI) before presenting the next trial.',
          'During NET on the playground, a learner reaches toward a spinning top; the RBT holds it slightly out of reach to capture motivation, prompts "spin," and immediately spins the top as a natural functional reinforcer.',
          'Before introducing a new tact target, an RBT reviews the written skill acquisition plan to verify the exact SD wording, error-correction steps, and 80%-across-3-sessions mastery criterion.',
        ],
        nonExamples: [
          'Repeating the SD four times in rapid succession ("Touch blue, touch blue, blue, touch blue!") during a single DTT trial.',
          'Handing a child a generic pretzel when they spontaneously mand "Open bubbles" during an NET session instead of opening and blowing the bubbles.',
        ],
        misconception: 'Many trainees believe DTT and NET are mutually exclusive philosophies; skilled ABA programs combine DTT for rapid, high-repetition foundational skill acquisition with NET to build spontaneous mands, play skills, and real-world generalization.',
        dataRows: [
          ['DTT Structure', 'Adult-led, structured: SD -> (Prompt) -> Response -> Consequence -> brief ITI', 'Delivering multiple SDs without pausing or skipping the brief intertrial interval'],
          ['NET Structure', 'Learner-initiated/motivation-driven in natural routines; direct functional reinforcers', 'Using arbitrary unrelated edibles during NET when natural reinforcers are available'],
          ['Skill Plan Components', 'Target, SD, prompts/fading, reinforcement, error correction, data, mastery, gen', 'Improvising new SD wording or changing mastery criteria without BCBA approval'],
        ],
        retrieval: [
          'What is the purpose of the brief 1-to-5-second Intertrial Interval (ITI) at the end of every Discrete Trial Training cycle?',
          'How do reinforcer selection and initiation differ between DTT and Natural Environment Teaching (NET)?',
        ],
        transfer: 'Anchor teaching formats: DTT = structured, adult-led, SD -> R -> Sr+ -> ITI, high repetition; NET = learner-led, MO-driven, natural environments, direct functional reinforcer -> higher generalization.',
        check: {
          prompt: 'During a playroom session, a learner reaches eagerly for a locked bin of toy trains. The technician captures that moment, models "open," and immediately unlocks the train bin when the learner echoes "open." Which teaching approach is this?',
          choices: [
            'Naturalistic NET',
            'Massed discrete trial',
            'Backward task chaining',
            'Whole interval sampling',
          ],
          answerIndex: 0,
          rationale: 'Natural Environment Teaching (NET) follows the learner’s current motivation inside a natural play routine and delivers a direct, functional reinforcer (opening the trains) immediately contingent on the target mand.',
        },
      },
      {
        heading: 'Task Analysis, Forward/Backward/Total-Task Chaining & Shaping Differential Approximation',
        keyTerms: ['task analysis step breakdown', 'forward chaining sequence', 'backward chaining final step', 'total-task presentation', 'shaping successive approximations'],
        content: 'Complex multi-step routines (such as brushing teeth, washing hands, tying shoes, or making a sandwich) cannot be taught in a single discrete trial; instead, clinicians create a Task Analysis—breaking a complex skill into an ordered sequence of small, observable, teachable steps validated by watching competent performers or performing the task directly. Three Behavior Chaining methods teach those steps. Forward Chaining teaches the FIRST step to mastery while the RBT completes or fully prompts all remaining steps; once Step 1 is mastered, the learner performs Step 1 independently and learns Step 2, moving sequentially forward. Backward Chaining reverses the teaching order: the RBT completes Steps 1 through N minus 1 and prompts/teaches ONLY the FINAL step first so the learner contacts the natural terminal reinforcer (such as eating the finished snack or wearing the zipped jacket) immediately on every single trial; once the last step is mastered, teaching steps backward to Step N minus 1. Total-Task Presentation (Whole-Task Chaining) provides instruction and prompts across EVERY step of the entire chain during every session, delivering reinforcement upon completion—best suited when a learner already knows several steps or the chain is relatively short. Separately, Shaping builds a brand-new single topography (like vocalizing "water" or increasing sitting duration) by systematically reinforcing closer and closer Successive Approximations toward the terminal behavior while placing earlier, less accurate approximations on extinction.',
        examples: [
          'In Backward Chaining for handwashing, the RBT guides Steps 1–7 (wetting, lathering, rinsing) and teaches the client to dry hands and toss the paper towel independently first so completion earns immediate return to play.',
          'In Forward Chaining for tying shoelaces, the learner masters crossing the laces (Step 1) first while the RBT completes the remaining loops until Step 1 meets mastery.',
          'To shape vocalizing "ball," the RBT first reinforces "buh," then places "buh" on extinction while reinforcing "bah," and finally reinforces only clear "ball" approximations.',
        ],
        nonExamples: [
          'Confusing shaping with chaining by continuing to reinforce an early vocal approximation ("buh") indefinitely after the learner reliably produces "bah."',
          'Using Backward Chaining when the learner completes Step 1 independently and the RBT finishes Steps 2 through 8 (that describes Forward Chaining).',
        ],
        misconception: 'Candidates constantly confuse Shaping with Chaining: Chaining links MULTIPLE distinct steps in a task-analyzed sequence (handwashing, making toast), whereas Shaping refines ONE target behavior through differential reinforcement of closer successive approximations while extinguishing earlier approximations.',
        dataRows: [
          ['Forward Chaining', 'Teach Step 1 first; RBT finishes rest; advance 1 -> 2 -> 3 after mastery', 'Completing Step 1 for the client and teaching the last step first'],
          ['Backward Chaining', 'RBT finishes Steps 1 to N-1; learner does FINAL step for immediate natural payoff', 'Thinking backward chaining teaches the steps in reverse physical execution order'],
          ['Total-Task & Shaping', 'Total-Task = teach all steps each trial; Shaping = reinforce closer approximations', 'Reinforcing an old rough approximation after a better approximation emerges'],
        ],
        retrieval: [
          'Why does Backward Chaining produce immediate contact with the natural terminal reinforcer on Trial 1?',
          'What two simultaneous behavioral processes make Shaping work when refining a vocal response from "m" to "mama"?',
        ],
        transfer: 'Anchor chaining vs. shaping: Multi-step routine = Task Analysis + Chaining (Forward = 1st step, Backward = last step for immediate payoff, Total-Task = all steps every session); Single behavior gradually refined = Shaping (reinforce closer + extinguish earlier).',
        check: {
          prompt: 'To teach a client to make a peanut butter sandwich across eight task-analyzed steps, the technician completes Steps 1 through 7 and instructs the client to place the top bread slice on Step 8 so the client immediately eats the sandwich. Which chaining method is used?',
          choices: [
            'Backward chaining',
            'Forward task chaining',
            'Total-task presentation',
            'Response topography shaping',
          ],
          answerIndex: 0,
          rationale: 'Backward chaining has the technician perform every step except the final step so the learner masters the terminal step first and immediately contacts the natural terminal reinforcer.',
        },
      },
      {
        heading: 'Prompting Hierarchies (Most-to-Least/Least-to-Most/Time Delay), Prompt Fading, Discrimination Training, Stimulus Control Transfer, Generalization & Maintenance',
        keyTerms: ['most-to-least errorless fade', 'least-to-most intrusive ladder', 'constant and progressive delay', 'stimulus control transfer', 'generalization and maintenance'],
        content: 'Prompts are supplementary antecedent stimuli added to evoke a correct response when the natural SD does not yet control behavior. Response Prompts act directly on the learner’s behavior—ordered from most to least intrusive as Full Physical (hand-over-hand), Partial Physical, Model, Gestural, and Verbal (with Independent at the bottom)—whereas Stimulus Prompts modify the instructional material itself (highlighting, enlarging, or placing the target card closer). Prompt Fading systematically removes prompts to prevent Prompt Dependency and achieve Stimulus Control Transfer (shifting control from the prompt to the natural SD). Most-to-Least (MTL) Prompting starts with the most supportive prompt (promoting errorless learning for new or difficult skills) and fades down as performance stabilizes; Least-to-Most (LTM) Prompting always offers an independent opportunity first and steps up in intrusiveness only if needed; Time Delay holds prompt level constant while systematically inserting a wait interval (0 seconds initially, then 3–5 seconds in Constant Time Delay, or gradually increasing 0s -> 2s -> 4s -> 6s in Progressive Time Delay) so the learner beats the prompt. Discrimination Training builds Stimulus Control by reinforcing a response strictly in the presence of the SD while placing the same response on extinction in the presence of non-target stimuli (S-delta). Finally, programs are incomplete until skills show Maintenance (persisting over time after formal teaching ends, supported by thinning reinforcement schedules) and Generalization—both Stimulus Generalization (performing the skill across untrained people, settings, and materials, promoted by training loosely and using multiple exemplars) and Response Generalization (emitting untrained functionally equivalent variations, such as saying "Hi," "Hello," and "Hey" after learning "Hi").',
        examples: [
          'Using 3-second Constant Time Delay, the RBT delivers 0-second immediate model prompts on Day 1, then waits 3 full seconds after "What is it?" on Day 2 so the learner responds independently before the model.',
          'To prevent prompt dependency when a learner waits for a pointing gesture before touching a card, the RBT implements systematic stimulus control transfer via progressive time delay and provides greater reinforcement for unprompted responses.',
          'After mastering greeting one technician with "Hello" in the clinic, the learner spontaneously says "Hi" to a grocery clerk and a neighbor, demonstrating both stimulus generalization (new people/setting) and response generalization (untrained greeting form).',
        ],
        nonExamples: [
          'Providing an immediate full physical prompt on every session indefinitely without a fading plan, creating severe prompt dependency.',
          'Always practicing receptive identification with one identical plastic apple in one quiet cubicle, then expecting automatic generalization to real fruit at home.',
        ],
        misconception: 'Candidates frequently confuse Stimulus Generalization and Response Generalization: Stimulus Generalization = SAME behavior across DIFFERENT people, places, or materials; Response Generalization = DIFFERENT (untrained) related behaviors occurring under the SAME stimulus condition.',
        dataRows: [
          ['MTL vs. LTM vs. Time Delay', 'MTL = errorless fade down; LTM = independent first, step up; Delay = add wait', 'Using Least-to-Most on a brand-new motor skill when repeated errors trigger escape'],
          ['Stimulus vs. Response Prompt', 'Stimulus modifies materials (color/position); Response acts on learner (model/phys)', 'Classifying enlarging the target flashcard as a physical response prompt'],
          ['Stimulus vs. Response Gen', 'Stimulus Gen = new settings/people; Response Gen = new untrained response forms', 'Swapping stimulus and response generalization definitions on scenario questions'],
        ],
        retrieval: [
          'How does Differential Reinforcement of independent over prompted responses accelerate Stimulus Control Transfer?',
          'Distinguish Maintenance, Stimulus Generalization, and Response Generalization using a single everyday skill like requesting help.',
        ],
        transfer: 'Anchor prompts & generalization: Response prompts (Full Phys -> Partial Phys -> Model -> Gestural -> Verbal -> Indep); MTL = errorless; LTM = independent 1st; Time Delay = wait to beat prompt; Stimulus Gen = new settings/people; Response Gen = new equivalent forms; Maintenance = endures over time.',
        check: {
          prompt: 'During a dressing program, an instructor begins by allowing the client five seconds to pull up a zipper independently, then provides a gestural cue if needed, and escalates to partial physical guidance only when the gesture fails. Which hierarchy is being implemented?',
          choices: [
            'Least-to-most prompting',
            'Most-to-least errorless fading',
            'Stimulus position fading',
            'Zero-second constant delay',
          ],
          answerIndex: 0,
          rationale: 'Least-to-most (LTM) prompting always gives the learner an initial opportunity to respond independently and introduces progressively more intrusive prompts only as needed.',
        },
      },
    ],
  },
  {
    unit: 3,
    title: 'Chapter 3: Behavior Reduction & Reinforcement Systems',
    summary: 'Master the four functions of behavior, antecedent interventions (MO/EO/AO, NCR, high-p sequence, Premack), reinforcement schedules (CRF, FR, VR, FI, VI) and token economies, differential reinforcement (DRA, DRI, DRO, DRL, FCT), and extinction, punishment risks, and crisis protocols.',
    sections: [
      {
        heading: 'Four Functions of Behavior — Social Positive (Attention/Tangible), Social Negative (Escape) & Automatic Reinforcement',
        keyTerms: ['social positive attention', 'social positive tangible', 'social negative escape', 'automatic sensory reinforcement', 'function over topography'],
        content: 'A core axiom of Applied Behavior Analysis is that behavior is selected and maintained by its environmental consequences—meaning two behaviors that look completely different (different topography) can serve the same function, while two identical behaviors can serve totally different functions. Every operant behavior is maintained by one or more of Four Functions across two dimensions (Social vs. Automatic, Positive vs. Negative): (1) Social Positive Reinforcement — Attention: another person delivers social interaction (reprimands, eye contact, soothing, laughter, or redirection) immediately following behavior; crucially, even scolding ("Stop throwing toys!") frequently strengthens attention-maintained behavior; (2) Social Positive Reinforcement — Access to Tangibles/Activities: another person provides or restores a preferred item, food, screen, or activity after the behavior occurs; (3) Social Negative Reinforcement — Escape/Avoidance: another person removes, delays, or terminates an aversive demand, task, loud environment, or non-preferred instruction contingent on behavior (remembering that "negative" means REMOVAL of a stimulus, NOT punishment!); and (4) Automatic Reinforcement (Sensory): the behavior directly generates its own internal sensory consequence (automatic positive, such as visual stimulation from hand-flapping or soothing rhythmic humming, OR automatic negative, such as scratching an itch or covering ears to block painful noise) without mediation by another person—often persisting even when the individual is completely alone.',
        examples: [
          'A student shouts jokes during silent reading and laughs whenever the teacher walks over and lectures him for 60 seconds; reprimands function as Social Positive (Attention) reinforcement.',
          'Whenever an RBT presents a writing worksheet, a learner sweeps materials off the desk and is sent to the calm-down corner for 10 minutes—maintaining the behavior via Social Negative (Escape) reinforcement.',
          'A client rocks rhythmically and hums while alone in a quiet bedroom with no observers or demands present, pointing toward Automatic (Sensory) reinforcement.',
        ],
        nonExamples: [
          'Calling "escape from homework" a punishment procedure because the phrase "negative reinforcement" includes the word "negative."',
          'Assuming all head-banging serves an automatic sensory function without checking whether caregivers rush over to comfort the child (attention) or cancel difficult tasks (escape).',
        ],
        misconception: 'Beginners constantly equate "Negative Reinforcement" with "Punishment": Reinforcement ALWAYS INCREASES future behavior (Positive = ADD a stimulus; Negative = REMOVE an aversive stimulus like a demand), whereas Punishment ALWAYS DECREASES future behavior.',
        dataRows: [
          ['Social Positive (Attn / Tang)', 'Another person ADDS attention (even scolding!) or preferred item/activity', 'Assuming angry teacher reprimands cannot function as positive reinforcement'],
          ['Social Negative (Escape)', 'Another person REMOVES or delays a task, demand, or aversive stimulus', 'Confusing Negative Reinforcement (escape -> increases behavior) with Punishment'],
          ['Automatic (Sensory)', 'Behavior produces its own sensory effect with NO other person mediating', 'Ignoring alone-condition occurrences when evaluating sensory maintenance'],
        ],
        retrieval: [
          'Why can a stern verbal reprimand ("No hitting!") inadvertently strengthen a child’s aggressive behavior?',
          'How does the operational meaning of "Positive" vs. "Negative" differ from "good" vs. "bad" in behavioral terminology?',
        ],
        transfer: 'Anchor the 4 functions (SEAT: Sensory/Automatic, Escape, Attention, Tangible): Positive = ADD, Negative = REMOVE; Reinforcement = INCREASES future rate; Social = mediated by another person, Automatic = occurs even alone.',
        check: {
          prompt: 'Every time a therapist places a math workbook on the table, a client flips the chair and the therapist withdraws the workbook for fifteen minutes. Chair flipping steadily increases each week. Which behavioral function maintains chair flipping?',
          choices: [
            'Social negative escape',
            'Automatic sensory access',
            'Social positive attention',
            'Positive punishment suppression',
          ],
          answerIndex: 0,
          rationale: 'Because another person removes an aversive academic demand contingent on chair flipping and the behavior increases over time, it is maintained by social negative reinforcement (escape).',
        },
      },
      {
        heading: 'Antecedent Interventions — Motivating Operations (EO/AO), Noncontingent Reinforcement (NCR), High-Probability Request Sequence & Premack Principle',
        keyTerms: ['establishing vs abolishing operation', 'noncontingent reinforcement NCR', 'high-probability request sequence', 'Premack first-then principle', 'proactive antecedent modification'],
        content: 'Antecedent Interventions modify environmental events BEFORE challenging behavior happens to prevent its occurrence and reduce motivation to engage in it. Understanding Motivating Operations (MOs) is foundational: an Establishing Operation (EO) temporarily INCREASES the value of a reinforcer and evokes behavior that obtains it (for example, deprivation from a favorite tablet or sudden presentation of a difficult task), whereas an Abolishing Operation (AO) temporarily DECREASES the value of a reinforcer and abates behavior (such as satiation after plenty of tablet time or breaking a difficult worksheet into tiny steps). Noncontingent Reinforcement (NCR) acts as an antecedent abolishing operation by delivering the known functional reinforcer on a response-independent Fixed-Time (FT) or Variable-Time (VT) schedule (for example, providing 30 seconds of warm attention every 2 minutes regardless of behavior), reducing deprivation so challenging behavior is no longer needed. The High-Probability (High-p) Request Sequence (behavioral momentum) builds compliance by presenting 3 to 5 quick, easy instructions the learner almost always follows ("Give me five," "Touch your nose," "Clap hands") with rapid praise immediately before delivering a low-probability demand ("Start your math sheet"). The Premack Principle ("Grandma’s Rule" / First-Then contingency) arranges a high-probability preferred activity contingent on completing a low-probability non-preferred task ("First finish 5 spelling words, then play Lego for 3 minutes"). Other proactive antecedent strategies include offering structured choices, visual schedules, priming upcoming transitions, and modifying task difficulty.',
        examples: [
          'For a learner with attention-maintained shouting, the RBT implements NCR on an FT-2-minute schedule—delivering friendly conversation every two minutes regardless of shouting—which abates motivation to shout.',
          'Before asking a resistant client to put away puzzle pieces (low-p), the RBT rapidly delivers three high-p requests ("High five!", "Touch head!", "Spin chair!") with brief praise, building momentum into cleanup.',
          'An RBT places a visual First-Then board on the desk showing "First 4 math rows -> Then 5 minutes of trampoline," applying the Premack Principle.',
        ],
        nonExamples: [
          'Withholding scheduled NCR attention during an FT-2-minute interval until the learner sits quietly for 30 seconds (that turns response-independent NCR into contingent DRO).',
          'Confusing a Discriminative Stimulus (SD, signaling reinforcer AVAILABILITY) with a Motivating Operation (MO, altering reinforcer VALUE).',
        ],
        misconception: 'Examinees regularly confuse SDs with MOs: an MO changes how MUCH you WANT a reinforcer right now (value-altering: hunger makes food valuable), whereas an SD signals whether that reinforcer is AVAILABLE right now (an open restaurant sign signals food is available).',
        dataRows: [
          ['EO vs. AO (MOs)', 'EO increases reinforcer value & evokes behavior; AO decreases value & abates', 'Confusing an MO (changes value) with an SD (signals availability)'],
          ['Noncontingent Reinf (NCR)', 'Deliver reinforcer on fixed/variable TIME schedule regardless of behavior', 'Requiring a specific target behavior before delivering an FT-schedule NCR item'],
          ['High-p & Premack Principle', 'High-p = 3–5 easy requests before hard one; Premack = First low-p, Then high-p', 'Allowing the preferred activity BEFORE the low-probability task under Premack'],
        ],
        retrieval: [
          'Why does Noncontingent Reinforcement (NCR) reduce challenging behavior even though it never requires a specific replacement response?',
          'How do you distinguish an Establishing Operation (EO) from an Abolishing Operation (AO) using tablet access?',
        ],
        transfer: 'Anchor antecedent tools: EO = value UP / behavior UP; AO = value DOWN / behavior DOWN; NCR = time-based, response-INDEPENDENT (FT/VT); High-p = 3–5 easy requests -> 1 hard; Premack = First low-p, Then high-p.',
        check: {
          prompt: 'Before asking a hesitant learner to sit at the dental chair, an RBT rapidly asks the client to clap hands, point to their shoes, and tap their knees, praising each response before saying "Sit in the chair." Which antecedent strategy is applied?',
          choices: [
            'High-p request sequence',
            'Noncontingent time schedule',
            'Abolishing satiation probe',
            'Differential low-rate interval',
          ],
          answerIndex: 0,
          rationale: 'Presenting three quick, easy high-probability requests with brief reinforcement immediately prior to a difficult low-probability instruction exemplifies the high-probability (high-p) request sequence to build behavioral momentum.',
        },
      },
      {
        heading: 'Schedules of Reinforcement — Continuous (CRF), Fixed/Variable Ratio (FR/VR), Fixed/Variable Interval (FI/VI) & Token Economies',
        keyTerms: ['continuous reinforcement CRF', 'fixed vs variable ratio', 'fixed vs variable interval', 'post-reinforcement pause scallop', 'generalized conditioned token'],
        content: 'Schedules of Reinforcement govern which responses produce reinforcement and shape response rate, pattern, and resistance to extinction. Continuous Reinforcement (CRF / FR-1) reinforces EVERY single occurrence of the target response—ideal during initial skill acquisition to build rapid learning, though it extinguishes quickly once stopped. Intermittent Schedules maintain mastered behaviors and build strong resistance to extinction along two axes: Ratio (based on NUMBER of responses) versus Interval (based on TIME elapsed before the first response), crossed with Fixed (predictable constant requirement) versus Variable (unpredictable average requirement). Fixed Ratio (FR, e.g., FR-4 = reinforcer after every 4th response) produces high, steady rates followed by a brief Post-Reinforcement Pause ("break-and-run"). Variable Ratio (VR, e.g., VR-5 = reinforcer after an average of 5 responses, like a slot machine) produces the HIGHEST, steadiest response rates with almost no pause and the GREATEST resistance to extinction. Fixed Interval (FI, e.g., FI-3 min = first response AFTER 3 minutes elapses earns reinforcement) yields a classic "scallop" pattern—pausing after reinforcement and accelerating right before the interval expires. Variable Interval (VI, e.g., VI-4 min = first response after an average of 4 minutes) produces moderate, steady, consistent responding with minimal pauses. To bridge delays and support schedule thinning, RBTs frequently run Token Economies, in which tokens (stars, stickers, chips) act as Generalized Conditioned Reinforcers earned on a target schedule and later exchanged at a set ratio for preferred Backup Reinforcers; thin schedules gradually to avoid Ratio Strain (abrupt collapse in responding or emotional outbursts caused by increasing response requirements too fast).',
        examples: [
          'On an FR-5 math schedule, a student completes 35 problems during a session and earns exactly 35 / 5 = 7 tokens.',
          'An RBT reinforces independent reading on a VR-4 schedule (reinforcing after 2, 6, 3, and 5 pages—mean = 4.0), producing high, uninterrupted reading with zero post-reinforcement pause.',
          'A token board requires 5 stars earned on an FR-2 schedule (10 total responses) before exchanging the full board for a 3-minute Lego backup reinforcer.',
        ],
        nonExamples: [
          'Jumping abruptly from FR-1 to FR-20 in a single day and causing severe ratio strain and task refusal.',
          'Delivering reinforcement automatically when a 3-minute FI timer chimes even though the client has not emitted the target response yet (that is Fixed Time, not Fixed Interval!).',
        ],
        misconception: 'Trainees frequently confuse Fixed/Variable INTERVAL schedules with Fixed/Variable TIME schedules: an INTERVAL schedule (FI/VI) STILL requires a target response AFTER the time expires, whereas a TIME schedule (FT/VT, used in NCR) delivers reinforcement purely on time with NO response required!',
        dataRows: [
          ['CRF vs. Ratio (FR/VR)', 'CRF = acquisition (1:1); FR = high + pause; VR = highest rate, max extinction resistance', 'Using an intermittent VR-10 schedule on Day 1 of teaching a brand-new skill'],
          ['Interval (FI/VI) vs. Time', 'FI = scallop pattern (response needed after time); VI = steady moderate; FT = no response', 'Delivering an FI reinforcer at the bell without waiting for the target behavior'],
          ['Token Economy & Thinning', 'Tokens = conditioned reinforcers traded for backup reinforcers; thin slowly (no ratio strain)', 'Withholding earned tokens arbitrarily or jumping from FR-2 straight to FR-15'],
        ],
        retrieval: [
          'Which basic schedule produces the classic scalloped response pattern, and which schedule creates the highest resistance to extinction?',
          'How many total target responses are needed to fill an 8-token board when tokens are earned on an FR-3 schedule?',
        ],
        transfer: 'Anchor schedules: CRF = build new skills; Ratio = count (FR = break-and-run, VR = highest rate + hardest to extinguish); Interval = time + 1st response (FI = scallop, VI = steady moderate); Token = conditioned reinforcer -> backup reinforcer; thin slowly to avoid ratio strain.',
        check: {
          prompt: 'During maintenance of independent sight-word reading, a technician reinforces correct responses after 2 words, then 6 words, then 4 words, and then 4 words, producing fast, steady reading with virtually no pause. Which schedule is in effect?',
          choices: [
            'VR-4',
            'FI-4 fixed interval',
            'FR-4 fixed ratio',
            'VI-4 variable interval',
          ],
          answerIndex: 0,
          rationale: 'Reinforcing based on an unpredictable number of responses averaging (2 + 6 + 4 + 4) / 4 = 4 defines a Variable Ratio 4 (VR-4) schedule, characterized by high, steady responding without post-reinforcement pauses.',
        },
      },
      {
        heading: 'Differential Reinforcement Procedures — DRA, DRI, DRO, DRL & Functional Communication Training (FCT)',
        keyTerms: ['DRA alternative reinforcement', 'DRI incompatible response', 'DRO zero-occurrence interval', 'DRL lower-rate pacing', 'FCT functional communication'],
        content: 'Differential Reinforcement is the cornerstone positive behavior reduction strategy in ABA: it reinforces one specific response class (or absence of problem behavior) while simultaneously placing the target challenging behavior on extinction. Five core variations appear across RBT exams. Differential Reinforcement of Alternative Behavior (DRA) reinforces a functionally equivalent, socially appropriate replacement behavior while withholding reinforcement for the problem behavior (for example, reinforcing raising a hand to request attention while ignoring blurting out). Functional Communication Training (FCT) is a specialized, widely used form of DRA that teaches an explicit communicative response (vocal word, picture card exchange, sign, or AAC button like "Break please") that produces the EXACT same functional reinforcer previously maintaining problem behavior. Differential Reinforcement of Incompatible Behavior (DRI) is a stricter subtype of DRA in which the reinforced replacement behavior CANNOT physically occur at the exact same moment as the problem behavior (for example, keeping hands folded in pockets is physically incompatible with skin picking, or sitting in a chair is incompatible with running across the room). Differential Reinforcement of Other Behavior (DRO) delivers reinforcement contingent on the COMPLETE ABSENCE of the target problem behavior throughout a set interval (whole-interval DRO) or at the end of an interval (momentary DRO)—reinforcing "zero occurrences" without specifying one required alternative behavior (though clinicians watch closely to avoid inadvertently reinforcing a different unwanted behavior). Finally, Differential Reinforcement of Low Rates (DRL) does NOT seek to eliminate a behavior completely; instead, it reduces an appropriate behavior that happens too frequently (such as asking questions 20 times per class or eating too fast) by reinforcing only when total responses stay at or below a limit (full-session/interval DRL) or when enough time elapses between responses (spaced-responding DRL).',
        examples: [
          'A client who hits peers to get a toy is taught to tap a communication card saying "My turn" (FCT/DRA) while hitting no longer produces toy access.',
          'To decrease standing on classroom chairs, the RBT reinforces keeping both feet flat on the floor—a DRI procedure because standing on the chair and keeping feet on the floor are physically impossible simultaneously.',
          'A talkative student calls out useful comments 18 times in 20 minutes; the teacher uses full-session DRL, delivering a bonus break whenever the student limits comments to 4 or fewer per period.',
        ],
        nonExamples: [
          'Labeling "hand-raising to replace calling out" as DRI—a student can physically raise a hand and blurt out simultaneously, so it is DRA, not DRI.',
          'Using DRL for severe self-injurious head-banging, which must be eliminated to zero rather than merely paced to a lower frequency.',
        ],
        misconception: 'The #1 Differential Reinforcement trap is confusing DRA with DRI: ask "Can the learner physically do BOTH behaviors at the exact same second?" If YES -> DRA (alternative); if NO (physically impossible together) -> DRI (incompatible).',
        dataRows: [
          ['DRA & FCT', 'Reinforce appropriate alternative (FCT = communicative mand) + extinguish problem', 'Using FCT that delivers stickers instead of the true functional reinforcer (escape/break)'],
          ['DRI (Incompatible)', 'Reinforce behavior PHYSICALLY IMPOSSIBLE to perform alongside problem behavior', 'Calling hand-raising incompatible with talking out (both can happen together = DRA!)'],
          ['DRO vs. DRL', 'DRO = reinforce ZERO problem behavior in interval; DRL = reduce high-rate OK behavior', 'Using DRL on dangerous aggression or forgetting to reset the DRO interval after an occurrence'],
        ],
        retrieval: [
          'Apply the physical-impossibility test to classify "chewing sugar-free gum to replace biting fingernails" versus "requesting a break to replace throwing pencils."',
          'Why is Functional Communication Training (FCT) classified as a specialized subtype of DRA, and what makes it effective?',
        ],
        transfer: 'Anchor DR procedures: DRA = appropriate alternative (FCT = communicative DRA matching function); DRI = physically IMPOSSIBLE together; DRO = ZERO problem behavior for interval; DRL = keep OK behavior BELOW limit / spaced out.',
        check: {
          prompt: 'To reduce a student’s habit of flapping hands in front of peers’ faces during circle time, a plan reinforces holding a weighted fidget ball with both hands while placing flapping on extinction. Because both actions cannot occur simultaneously, which procedure is this?',
          choices: [
            'DRI',
            'Full-session DRL',
            'Momentary DRO interval',
            'Noncontingent time schedule',
          ],
          answerIndex: 0,
          rationale: 'Holding a fidget ball with both hands is physically incompatible with flapping hands simultaneously, defining Differential Reinforcement of Incompatible Behavior (DRI).',
        },
      },
      {
        heading: 'Extinction Procedures, Extinction Bursts, Spontaneous Recovery, Punishment Side Effects & Crisis/Emergency Safety Protocols',
        keyTerms: ['function-matched extinction', 'extinction burst surge', 'spontaneous recovery reappearance', 'punishment ethical risks', 'crisis de-escalation protocol'],
        content: 'Extinction discontinues the specific maintaining reinforcer for a previously reinforced behavior so that future occurrences gradually decrease—crucially, extinction MUST match the behavior’s function: Attention Extinction means planned ignoring of attention-maintained behavior (withholding eye contact, lectures, and facial reactions), Escape Extinction means keeping the demand in place without allowing withdrawal (never removing the task contingent on aggression/protest), and Tangible Extinction means withholding access to the requested item following challenging behavior. Extinction is NEVER merely "ignoring everything"—ignoring escape-maintained task refusal accidentally REINFORCES escape! When extinction starts cleanly, RBTs must prepare for two predictable temporary phenomena: an Extinction Burst (an immediate, temporary increase in frequency, duration, or intensity—often accompanied by novel topographies or emotional frustration—signaling the procedure is taking effect) and Spontaneous Recovery (a sudden, brief reappearance of the extinguished behavior days or weeks later after it had already dropped to zero). Giving in during an extinction burst catastrophically reinforces a higher-intensity behavior on an intermittent schedule! Punishment—adding an aversive stimulus (Positive Punishment, e.g., reprimand or overcorrection) or removing a reinforcing stimulus (Negative Punishment, e.g., Response Cost token loss or Time-Out from positive reinforcement)—decreases future behavior, yet carries serious side effects (emotional outbursts, escape/avoidance of the technician, modeling aggression, and rapid recovery once removed) and is strictly restricted to BCBA-authorized, least-restrictive plans paired with strong reinforcement. Above all, whenever behavior poses an imminent physical safety threat (severe self-injury, aggression, or elopement into traffic), RBTs NEVER apply extinction alone—they immediately execute the client’s written Crisis/Emergency Safety Protocol, prioritize physical safety, use only agency-trained de-escalation techniques, and notify their BCBA supervisor promptly.',
        examples: [
          'When an RBT stops providing eye contact and verbal lectures for attention-maintained yelling, yelling spikes from 4 to 14 times on Day 2 (extinction burst) before dropping to near zero by Day 6.',
          'Three weeks after escape-maintained desk-sweeping drops to zero, the client briefly sweeps a pencil off the desk on Monday morning (spontaneous recovery); maintaining calm escape extinction prevents relapse.',
          'Under a BCBA-written Response Cost plan, a learner loses 1 earned token from their board contingent on throwing scissors—an example of Negative Punishment (stimulus removal decreasing behavior).',
        ],
        nonExamples: [
          'Using "planned ignoring" for a student who throws worksheets to escape math (withdrawing attention and letting them sit idle actually delivers escape reinforcement!).',
          'Caving in and handing over an iPad after 10 minutes of escalating screaming during a tangible extinction burst, which trains the learner to scream harder next time.',
        ],
        misconception: 'The biggest extinction misconception on the RBT exam is equating "Extinction" with "Ignoring": Extinction strictly means withholding the SPECIFIC MAINTAINING REINFORCER—which is planned ignoring ONLY for attention-maintained behavior, never for escape- or tangible-maintained behavior or unsafe crises.',
        dataRows: [
          ['Function-Matched Extinction', 'Attention = ignore; Escape = keep demand; Tangible = block item access', 'Applying planned ignoring to escape-maintained behavior or dangerous self-injury'],
          ['Burst & Spontaneous Recovery', 'Burst = temporary spike at start; Spontaneous Recovery = brief return later', 'Giving in during an extinction burst and reinforcing escalated intensity'],
          ['Punishment & Crisis Safety', 'Pos Pun = add aversive; Neg Pun = remove reinforcer (Response Cost/Time-Out); Safety FIRST', 'Using unauthorized aversive punishers or skipping emergency crisis protocols'],
        ],
        retrieval: [
          'Why does giving in to a client mid-extinction burst make future behavior reduction far harder?',
          'Contrast Negative Reinforcement (escape) with Negative Punishment (response cost/time-out) by both operation and effect on future behavior.',
        ],
        transfer: 'Anchor reduction safety: Extinction = withhold FUNCTIONAL reinforcer (NOT always ignoring!); expect Burst (early spike) & Spontaneous Recovery (later blip)—stay consistent! Neg Pun = remove reinforcer -> behavior DOWN. Imminent danger = Safety/Crisis Protocol FIRST!',
        check: {
          prompt: 'Three days after a BCBA begins withholding eye contact and reprimands for a client’s loud table-banging, banging temporarily doubles in loudness and frequency before declining by week two. What expected behavioral phenomenon occurred on day three?',
          choices: [
            'Extinction burst',
            'Spontaneous recovery',
            'Response cost suppression',
            'Stimulus control transfer',
          ],
          answerIndex: 0,
          rationale: 'An extinction burst is the predictable, temporary surge in frequency, duration, or intensity—and sometimes novel emotional behaviors—that occurs shortly after maintaining reinforcement is withheld.',
        },
      },
    ],
  },
  {
    unit: 4,
    title: 'Chapter 4: Documentation, Reporting & Professional Conduct / RBT Ethics Code',
    summary: 'Master objective session notes vs. subjective mentalisms, BACB 5% monthly supervision and face-to-face contact rules, client dignity/assent/cultural responsiveness/LRE, HIPAA/FERPA confidentiality and mandatory reporting, and RBT Ethics Code rules on dual relationships, gifts, competence, and 30-day self-reporting.',
    sections: [
      {
        heading: 'Objective Session Notes vs. Subjective Mentalisms, Data Integrity & Timely Supervisor Reporting',
        keyTerms: ['objective behavioral session note', 'subjective mentalism exclusion', 'contemporaneous data integrity', 'prompt supervisor escalation', 'health and setting variable log'],
        content: 'Clinical session notes serve as legal, clinical, and billing records that document exactly what occurred during ABA services. Every RBT session note must be Objective, Complete, Concise, and Timely—describing strictly observable client behaviors, exact quantitative data summaries, interventions implemented, environmental/setting variables (such as poor sleep, new medication reported by a caregiver, illness, or schedule changes), and client progress toward written goals. RBTs MUST avoid Subjective Interpretations and Mentalisms—unobservable inferred internal states or character judgments such as "client was manipulative," "acted lazy," "felt angry," or "had a bad attitude." Instead of writing "Client was stubborn and refused work because he was mad," an objective note states: "When presented with the writing task, client pushed the workbook away 4 times, stated ‘no,’ and remained off-task for 6 minutes; RBT implemented the written 3-step prompt and DRA plan." Data Integrity is non-negotiable under the RBT Ethics Code: RBTs record data accurately in real time (never fabricating, guessing, altering, or back-dating missed trials) and immediately notify their supervising BCBA whenever data are lost, a behavior unexpectedly spikes, an illness or medication change emerges, a caregiver raises a clinical concern, or an incident/injury occurs. RBTs also remain strictly within their implementation role—never independently altering BIP procedures, changing mastery criteria, or giving caregivers independent clinical recommendations outside BCBA-approved instructions.',
        examples: [
          'Objective note: "Client independently emitted 14/16 vocal mands (87.5%) during NET play and engaged in 2 episodes of screaming lasting 45s and 60s following iPad removal; FCT prompt card was used per BIP."',
          'When a tablet app crashes mid-session and erases 15 minutes of frequency tallies, the RBT logs the technical outage honestly in the note and notifies the supervising BCBA immediately instead of estimating fake counts.',
          'A parent mentions at drop-off that the client started a new seizure medication and slept only 3 hours; the RBT documents the caregiver report objectively as a setting variable and alerts the BCBA right away.',
        ],
        nonExamples: [
          'Writing "Client was manipulative today and purposely sabotaged math trials to annoy staff."',
          'Filling in missed afternoon data points from memory three days later so the electronic chart looks complete before billing audit.',
        ],
        misconception: 'New technicians sometimes think adding emotional color ("he seemed frustrated and tired of math") makes session notes more thorough; in ABA documentation, inferred mentalisms weaken clinical validity and violate objective documentation standards—stick strictly to observable actions, exact numbers, and attributed caregiver quotes.',
        dataRows: [
          ['Objective vs. Subjective', 'Observable behaviors, exact counts/durations, attributed parent reports', 'Using mentalistic labels like "lazy," "manipulative," "defiant," or "angry"'],
          ['Data Integrity Standard', 'Real-time truthful recording; report technical loss/errors honestly to BCBA', 'Estimating or fabricating unrecorded trials to satisfy billing or session checklists'],
          ['Timely Supervisor Escalation', 'Report behavioral spikes, injuries, med/sleep changes, and parent questions fast', 'Independently modifying a BIP or advising parents on new goals without BCBA review'],
        ],
        retrieval: [
          'Rewrite this subjective note objectively: "Leo was angry and stubborn after lunch and refused to cooperate on purpose."',
          'What must an RBT do if an electronic data sheet loses twenty minutes of recorded frequency data during a home session?',
        ],
        transfer: 'Anchor documentation: Observable + Measurable + Timely + Truthful (ZERO mentalisms, ZERO fabricated data); log caregiver-reported sleep/meds as setting variables; escalate spikes, injuries, and parent clinical requests directly to the BCBA.',
        check: {
          prompt: 'Which session note entry meets BACB objective documentation standards without relying on subjective mentalisms?',
          choices: [
            'Pushed workbook away three times',
            'Acted stubborn and refused cooperation',
            'Felt angry during difficult math tasks',
            'Intentionally manipulated staff for breaks',
          ],
          answerIndex: 0,
          rationale: 'Recording that the client pushed the workbook away three times captures strictly observable, measurable behavior without inferring internal emotions or manipulative intent.',
        },
      },
      {
        heading: 'BACB Supervision Requirements — Ongoing 5% Monthly Hours, Minimum 2 Face-to-Face Contacts, Direct Client Observation & Competency Maintenance',
        keyTerms: ['5 percent monthly supervision', 'two face-to-face contacts', 'direct client observation', 'RBT requirements coordinator', 'competency maintenance renewal'],
        content: 'An RBT is a paraprofessional credential that CANNOT practice independently; every RBT must maintain active, ongoing supervision by a qualified BACB supervisor (such as a BCBA, BCBA-D, or BCaBA operating under a BCBA) listed on the BACB Registry whenever providing behavior-technician services. Under current BACB Ongoing Supervision Standards, an RBT MUST receive supervision for a minimum of 5% of total hours spent providing behavior-technician services each calendar month (for example, 80 monthly service hours x 0.05 = at least 4.0 supervision hours; 50 monthly service hours x 0.05 = at least 2.5 supervision hours). Every calendar month of active practice must include at least TWO (2) Face-to-Face, Synchronous contacts (in-person or real-time live two-way videoconference—asynchronous email or text chats do NOT count as face-to-face contacts). At least ONE (1) of those monthly contacts must be an individual (1-on-1) meeting rather than small-group supervision, and at least ONE (1) contact each month must include direct, real-time observation of the RBT delivering services with a client (in person or live video). RBTs must retain accurate, dated supervision documentation (logs showing monthly service hours, exact supervision minutes, format, client observation, and supervisor signatures) for at least 7 years in case of a BACB audit—tracking supervision compliance is a shared responsibility between the RBT and supervisor. If an RBT drops below 5% or misses the two monthly contacts, or loses their supervisor of record, they must address the gap promptly and comply with BACB reporting rules; additionally, RBTs maintain certification through ongoing competency/renewal requirements and professional development per BACB schedules.',
        examples: [
          'An RBT logs 60 hours of direct ABA therapy in October: 60 x 0.05 = 3.0 minimum supervision hours, fulfilled via a 2-hour live client-observation session (individual) plus a 1-hour synchronous small-group case review.',
          'An RBT who provides 90 hours of client services in March calculates 90 x 0.05 = 4.5 hours (270 minutes) of required supervision across at least 2 face-to-face synchronous contacts.',
          'During an employer transition where an RBT has no listed supervisor on the BACB Registry, the RBT pauses independent behavior-technician service delivery until a qualified supervisor is formally linked.',
        ],
        nonExamples: [
          'Delivering 80 hours of RBT services in a month with only one 4-hour supervision block (meets 5% hours, yet FAILS the mandatory minimum of TWO separate face-to-face contacts).',
          'Counting asynchronous Slack messages and emailed feedback as face-to-face synchronous supervision contacts.',
        ],
        misconception: 'Candidates frequently check ONLY the 5% hour calculation and forget the contact rules: an RBT must satisfy ALL THREE monthly conditions simultaneously—(1) >= 5% of total monthly service hours, (2) >= 2 synchronous face-to-face contacts, and (3) >= 1 individual contact AND >= 1 direct client observation!',
        dataRows: [
          ['5% Monthly Formula', 'Minimum supervision = Monthly Behavior-Tech Hours x 0.05 (e.g., 80h -> 4.0h)', 'Calculating 5% only on clinic hours while excluding in-home RBT service hours'],
          ['2 Face-to-Face Contacts', '>= 2 synchronous (in-person or live video) contacts/mo; >= 1 individual; >= 1 client obs', 'Satisfying 5% in a single monthly meeting or counting emails as face-to-face'],
          ['Audit Retention & Scope', 'Keep signed supervision logs >= 7 years; NEVER practice ABA independently', 'Assuming supervision tracking is solely the BCBA’s legal responsibility'],
        ],
        retrieval: [
          'If an RBT works 70 behavior-technician hours in November, how many minimum supervision hours and face-to-face contacts are required?',
          'Why does a single 5-hour live observation session fail BACB ongoing supervision rules for a 100-hour work month?',
        ],
        transfer: 'Anchor BACB supervision numbers: 5% of ALL monthly RBT service hours + >= 2 face-to-face synchronous contacts + >= 1 individual + >= 1 live client observation + keep logs >= 7 years + NEVER practice independently.',
        check: {
          prompt: 'During April, an RBT provides 70 hours of direct ABA services across home and clinic clients. What is the minimum total monthly supervision time required under BACB ongoing supervision standards?',
          choices: [
            '3.5 hours',
            '2.0 hours minimum',
            '7.0 hours flat rate',
            '1.5 hours baseline',
          ],
          answerIndex: 0,
          rationale: 'BACB ongoing supervision standards mandate supervision for at least 5% of total monthly behavior-technician service hours: 70 hours x 0.05 = 3.5 hours (across at least 2 face-to-face synchronous contacts).',
        },
      },
      {
        heading: 'Client Dignity, Assent/Consent, Cultural Responsiveness & Least Restrictive Environment',
        keyTerms: ['client dignity and autonomy', 'assent vs informed consent', 'cultural responsiveness humility', 'least restrictive environment LRE', 'compassionate trauma-informed care'],
        content: 'Section 2 of the RBT Ethics Code places the dignity, safety, rights, and best interests of the client at the center of every session. Upholding Client Dignity means speaking respectfully to and about clients at all times, using age-appropriate language and materials, honoring privacy during toileting or dressing routines, avoiding discussing a client’s challenging behaviors or diagnoses within earshot of peers or strangers, and never mocking, shaming, or talking about a client as if they are not present. RBTs must clearly distinguish Informed Consent (legally binding permission granted by a parent, legal guardian, or adult client after full disclosure of risks, benefits, and alternatives—obtained by the BCBA/agency) from Client Assent (the client’s ongoing, active willingness to participate, signaled vocally or nonverbally through smiling, approaching materials, or engaging willingly; assent withdrawal—such as pulling away, pushing materials, or crying—must be noticed, respected per the BCBA’s assent protocol, and reported promptly). Cultural Responsiveness and humility require honoring each family’s language, values, traditions, religious practices, and caregiving norms rather than imposing personal assumptions (for example, respecting family mealtime utensils, modesty norms, or holiday customs while collaborating with the BCBA). Finally, both federal IDEA law and ABA ethics uphold the Least Restrictive Environment (LRE) and least restrictive effective procedures—prioritizing reinforcement-based, antecedent, and skill-building supports in inclusive settings before considering restrictive interventions, and keeping physical guidance gentle, minimal, and strictly authorized.',
        examples: [
          'During community grocery training, an RBT lowers their voice and steps aside to offer a discreet visual prompt rather than announcing the client’s behavior plan loudly in the checkout aisle.',
          'When a client repeatedly pulls their hands back and turns away during a new toothbrushing trial (assent withdrawal), the RBT pauses, honors the BCBA’s compassionate assent protocol, documents the response, and informs the supervisor.',
          'Before implementing a lunchtime dining program, the RBT learns that the family eats using traditional utensils and avoids pork products, ensuring session materials respect those cultural values.',
        ],
        nonExamples: [
          'Talking casually with a parent in front of a 12-year-old client about how "terrible his meltdown was this morning" while the client sits two feet away.',
          'Forcing hand-over-hand physical compliance on a non-safety craft activity when the client clearly withdraws assent by pushing away and crying.',
        ],
        misconception: 'Trainees sometimes assume that because a parent signed Informed Consent at intake, the child’s vocal or behavioral Assent Withdrawal can be ignored; modern ABA practice treats parent Consent as legal authorization and ongoing Client Assent as an essential ethical indicator guiding compassionate care.',
        dataRows: [
          ['Consent vs. Assent', 'Consent = legal guardian/adult authorization; Assent = client’s ongoing active willingness', 'Equating signed parent intake consent with permission to ignore client distress'],
          ['Client Dignity', 'Privacy in self-care, age-appropriate materials, respectful person-centered speech', 'Discussing client tantrums loudly in front of peers, strangers, or the client'],
          ['Cultural Humility & LRE', 'Respect family norms/language; use least restrictive effective positive procedures first', 'Imposing personal household norms or jumping to intrusive prompts unnecessarily'],
        ],
        retrieval: [
          'How do legal Informed Consent and ongoing Client Assent differ during an ABA session with an 8-year-old learner?',
          'Give two concrete ways an RBT protects client dignity during community-based instruction or personal-care programs.',
        ],
        transfer: 'Anchor client-centered ethics: Dignity = privacy + respectful age-appropriate speech; Consent = legal guardian OK, Assent = client’s ongoing willingness; Cultural humility = honor family values; LRE = least restrictive effective positive support first.',
        check: {
          prompt: 'A parent signed legal authorization for a 9-year-old’s ABA services, yet during a non-essential drawing activity the child repeatedly pushes the crayons away, covers their ears, and turns from the table. What ethical concept is the child demonstrating?',
          choices: [
            'Assent withdrawal',
            'Informed consent revocation',
            'Spontaneous behavioral recovery',
            'Least restrictive placement',
          ],
          answerIndex: 0,
          rationale: 'Even when a legal guardian has provided informed consent, a client’s behavioral refusal or pulling away from a non-safety activity represents assent withdrawal that must be addressed compassionately per BCBA protocol.',
        },
      },
      {
        heading: 'Confidentiality, HIPAA/FERPA Records Protection, Mandatory Abuse/Neglect Reporting & Social Media Boundaries',
        keyTerms: ['HIPAA PHI safeguard', 'FERPA education record privacy', 'mandatory abuse reporting duty', 'social media client ban', 'electronic device security'],
        content: 'RBTs routinely handle highly sensitive clinical and educational information governed by the RBT Ethics Code, the federal Health Insurance Portability and Accountability Act (HIPAA, protecting health and clinical Protected Health Information, PHI), and the Family Educational Rights and Privacy Act (FERPA, protecting student education records in schools). Confidentiality requires safeguarding all written, electronic, and verbal client information: lock paper data binders in secure cabinets, use encrypted password-protected agency devices (never personal phones or unencrypted personal email/SMS) for client data, avoid saying client names in public hallways or restaurants, and share client information ONLY on a strict need-to-know basis with authorized team members or with written guardian release of information. On Social Media, RBTs must NEVER post client photos, videos, first names, session stories, or even "de-identified" anecdotes that could reasonably identify a client, and must NEVER accept friend/follow requests from current clients or caregivers on personal accounts. Crucially, confidentiality has one absolute legal and ethical exception: Mandatory Reporting of Suspected Child or Vulnerable-Adult Abuse and Neglect. RBTs are legally mandated reporters in most jurisdictions—if you observe unexplained bruises, severe neglect, unsafe living conditions, or a client disclosure of abuse, you MUST follow state law and agency protocol to report directly to Child Protective Services (CPS) or Adult Protective Services (APS) immediately AND notify your BCBA supervisor; you NEVER investigate the allegation yourself, confront the suspected perpetrator, or wait for permission to make a legally required report.',
        examples: [
          'An RBT refuses to discuss a client’s behavior plan with a curious neighbor during an in-home visit and stores printed data sheets inside a locked briefcase immediately after the session.',
          'Upon noticing linear belt-shaped bruises on a client’s back and hearing the child say "Uncle hit me," the RBT documents objective observations, files a mandatory CPS hotline report per state law, and notifies their BCBA supervisor right away.',
          'When a client’s mother sends an Instagram follow request to the RBT’s personal account, the RBT politely declines and explains that BACB ethics require keeping communication strictly on agency channels.',
        ],
        nonExamples: [
          'Posting a proud TikTok video filmed inside the clinic therapy room with a client’s whiteboard schedule visible in the background.',
          'Confronting a parent aggressively or questioning a child repeatedly like a detective instead of filing a timely mandatory CPS report.',
        ],
        misconception: 'Some RBTs mistakenly believe HIPAA confidentiality prevents reporting suspected child abuse without parent permission or that "my BCBA said they would think about reporting it" relieves the RBT of personal legal duty; mandatory abuse reporting legally overrides confidentiality, and the observer who suspects abuse holds a direct duty to ensure the report is filed promptly.',
        dataRows: [
          ['HIPAA & FERPA Privacy', 'HIPAA = clinical PHI; FERPA = school records; encrypted agency devices only', 'Texting client session updates or photos from a personal unencrypted phone'],
          ['Social Media Boundaries', 'ZERO client photos, videos, or recognizable stories; decline personal follows', 'Posting a "blurry" clinic selfie with a client’s name tag or schedule visible'],
          ['Mandatory Abuse Reporting', 'Report suspected abuse/neglect to CPS/APS promptly + notify BCBA; do NOT investigate', 'Waiting for conclusive proof or confronting caregivers before calling CPS'],
        ],
        retrieval: [
          'Why does a personal "de-identified" social media post describing an unusual client session still violate BACB confidentiality standards?',
          'What exact steps should an RBT take—and avoid taking—when observing suspected physical abuse during an in-home session?',
        ],
        transfer: 'Anchor privacy & safety: HIPAA (clinic) + FERPA (school) = agency devices, locked notes, zero public chatter; Social media = ZERO client posts or personal follows; Suspected abuse = MANDATORY report to CPS/APS + tell BCBA (never investigate or confront!).',
        check: {
          prompt: 'During an in-home ABA session, an RBT observes multiple suspicious bruises on a 6-year-old’s upper arms and the child discloses being struck with an extension cord. What is the RBT’s immediate ethical and legal responsibility?',
          choices: [
            'Report to CPS and BCBA',
            'Question the parents for proof',
            'Keep strict HIPAA confidentiality',
            'Document privately and wait one week',
          ],
          answerIndex: 0,
          rationale: 'Mandatory reporting laws supersede confidentiality: the RBT must promptly report suspected child abuse to Child Protective Services (CPS) per state law and notify their BCBA supervisor without conducting a personal investigation.',
        },
      },
      {
        heading: 'Dual/Multiple Relationships, Gift Restrictions, Scope of Competence & Self-Reporting to the BACB within 30 Days',
        keyTerms: ['multiple relationship avoidance', 'ten-dollar gift ceiling', 'scope of RBT competence', 'thirty-day BACB self-report', 'two-year post-service boundary'],
        content: 'Professional boundaries protect clients from exploitation, bias, and impaired clinical objectivity under the RBT Ethics Code (2.0). RBTs MUST avoid Dual/Multiple Relationships—mixing a professional therapeutic role with a personal, social, financial, or familial relationship with a client, caregiver, or supervisor (such as babysitting for a client’s family on weekends, hiring a client’s parent as a contractor, attending family birthday parties as a social guest, or exchanging personal favors). Romantic or sexual relationships with current clients, caregivers, or supervisors are strictly prohibited, and RBTs must wait at least TWO (2) YEARS after the termination of professional services before engaging in a romantic or sexual relationship with a former client or stakeholder. Regarding Gifts, RBTs do NOT solicit gifts and generally decline gifts or favors; however, under RBT Ethics Code (2.0) Standard 1.11, an RBT may accept or give a modest, occasional, unsolicited token gift strictly worth $10 USD or less (for example, a holiday thank-you card, a child’s handmade drawing, or a $5 coffee card during an infrequent customary occasion) provided it does not become a regular pattern or influence clinical judgment—any gift exceeding $10 (such as a $50 gift card or concert tickets) must be politely declined and documented/discussed with the supervisor. Scope of Competence requires RBTs to perform ONLY tasks for which they hold current training and BCBA supervision—never claiming to be a BCBA, writing independent BIPs, diagnosing disorders, or delivering untested procedures without training. Finally, RBTs carry a mandatory Self-Reporting Obligation to notify the BACB within 30 CALENDAR DAYS of critical events: legal charges/convictions involving physical/mental health risks, public health/safety violations, substance-related offenses, revocation/suspension of another professional credential, changes in legal name or contact address, or physical/mental health conditions that could impair safe practice.',
        examples: [
          'When a grateful caregiver offers an RBT a $40 restaurant gift card for the holidays, the RBT warmly thanks the parent, politely declines because it exceeds the BACB $10 nominal threshold, and informs the BCBA.',
          'A client’s parent asks the RBT to babysit their two children on Saturday evening for extra cash; the RBT declines immediately to prevent a prohibited multiple relationship.',
          'After receiving a DUI arrest or a formal name change, an RBT submits the mandatory self-report through the BACB portal within 30 calendar days.',
        ],
        nonExamples: [
          'Accepting a $10 coffee card every single Friday from a client’s family (frequent recurring gifts violate the "infrequent/customary" boundary even when each card is $10!).',
          'Telling a parent at an IEP meeting that you will "write a new behavior plan tonight" as an RBT without a BCBA.',
        ],
        misconception: 'Many examinees still cite the older "zero gifts ever" rule or misunderstand the $10 rule: under RBT Ethics Code (2.0), a modest, occasional, customary gift worth <= $10 USD (like a holiday card or $5 coffee) is permissible ONLY when it is NOT frequent or recurring and does not create a multiple relationship—anything > $10 must be declined!',
        dataRows: [
          ['Multiple Relationships', 'No babysitting, bartering, social hangouts, or business deals; 2-yr post-service romantic rule', 'Babysitting for a client family "off the clock" because it is outside work hours'],
          ['Gift Rule (Code 1.11)', 'No soliciting; decline > $10; occasional customary token <= $10 allowed if non-recurring', 'Accepting a $25 gift card or receiving $10 gifts every single week'],
          ['Scope & 30-Day Report', 'Practice strictly within RBT training + BCBA oversight; self-report critical events <= 30 days', 'Waiting until annual RBT renewal to report a criminal charge or legal name change'],
        ],
        retrieval: [
          'Why is babysitting a client’s sibling on Saturday night an ethical violation even when the RBT is off agency clock?',
          'List three specific events an RBT is required to self-report to the BACB within 30 calendar days.',
        ],
        transfer: 'Anchor RBT Ethics Code 2.0 numbers: Gifts <= $10 ONLY if occasional/customary (decline > $10 & recurring!); Multiple relationships = NO babysitting/bartering/personal favors; Romantic = >= 2 yrs post-service; BACB Self-Report = <= 30 calendar days!',
        check: {
          prompt: 'Following an off-duty misdemeanor conviction that could bear on client safety, within how many calendar days must an RBT submit a mandatory self-report to the Behavior Analyst Certification Board?',
          choices: [
            '30 days',
            '90 days maximum',
            '60 days grace window',
            '365 days at renewal',
          ],
          answerIndex: 0,
          rationale: 'Under the BACB RBT Ethics Code (2.0), RBTs must self-report qualifying legal charges, convictions, credential actions, or impairing conditions to the BACB within 30 calendar days.',
        },
      },
    ],
  },
];

function buildBacbRbtDiagrams() {
  return [
    {
      id: 'rbt-diag-01-measurement-graphing-ioa',
      title: 'Continuous & Discontinuous Measurement, Visual Graphing & IOA Decision Matrix',
      chapterId: 'rbt-ch-01',
      unitId: 'rbt-d1-measurement-data',
      caption: 'Visual ABA measurement blueprint contrasting continuous metrics (rate, duration, latency, IRT), discontinuous interval bias (PIR vs. WIR vs. MTS), equal-interval graphing rules, and IOA formulas.',
      altText: 'Diagram mapping continuous measurement including frequency, rate per minute or hour, duration, latency from SD to onset, and interresponse time; discontinuous sampling showing partial interval overestimating duration, whole interval underestimating duration, and momentary time sampling at exact interval end; equal-interval line graph axes and broken phase-change lines; and Total-Count and Interval IOA formulas targeting at least 80 percent.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 260" role="img" aria-label="Continuous Measurement, Interval Bias, Graphing and IOA Matrix"><rect width="720" height="260" fill="#f8fafc" rx="12"/><text x="360" y="28" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="bold" fill="#0f172a">ABA Measurement, Discontinuous Bias, Graphing &amp; IOA</text><rect x="24" y="48" width="326" height="190" rx="10" fill="#eff6ff" stroke="#1d4ed8" stroke-width="2"/><text x="187" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#1e3a8a">Continuous &amp; Discontinuous Metrics</text><text x="187" y="100" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#1d4ed8">Rate = Count/Time · Latency = SD-&gt;Start · IRT = R-&gt;R</text><text x="187" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">PIR (Any Time) -&gt; OVERestimates (Target Decrease)</text><text x="187" y="148" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">WIR (Full Interval) -&gt; UNDERestimates (Target Increase)</text><text x="187" y="172" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">MTS (Exact End Moment) -&gt; Practical for Groups</text><text x="187" y="202" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#1e3a8a">Permanent Product = Tangible Outcome · TTC = Total Trials</text><rect x="370" y="48" width="326" height="190" rx="10" fill="#ecfdf5" stroke="#047857" stroke-width="2"/><text x="533" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#064e3b">Visual Graphs &amp; IOA Formulas</text><text x="533" y="100" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#047857">X-Axis = Sessions/Time · Y-Axis = Behavior Metric</text><text x="533" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">NEVER Connect Data Paths Across Phase-Change Lines</text><text x="533" y="148" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Visual Properties: Level · Trend · Variability</text><text x="533" y="172" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Total-Count IOA = (Smaller / Larger) x 100 (&gt;=80%)</text><text x="533" y="202" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#064e3b">Scored-Interval (Low-Rate) · Unscored (High-Rate)</text></svg>',
    },
    {
      id: 'rbt-diag-02-assessment-skill-acquisition',
      title: 'Preference Assessments, ABC/FBA, DTT vs. NET, Chaining & Prompting Hierarchies',
      chapterId: 'rbt-ch-02',
      unitId: 'rbt-d2-assessment-skill-acquisition',
      caption: 'Visual skill-acquisition roadmap pairing formal preference assessments, ABC data, DTT/NET cycles, chaining vs. shaping, and prompt-fading generalization pathways.',
      altText: 'Diagram detailing Free Operant, Single Stimulus, Paired Stimulus n times n minus 1 over 2 pairs, MSWO without replacement, and MSW with replacement; descriptive ABC data versus BCBA-led functional analysis; DTT five-part cycle versus learner-led NET; Forward, Backward, and Total-Task chaining versus shaping; and Most-to-Least, Least-to-Most, Time Delay, stimulus generalization, response generalization, and maintenance.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 260" role="img" aria-label="Preference Assessments, ABC Data, DTT, NET, Chaining and Prompting"><rect width="720" height="260" fill="#f8fafc" rx="12"/><text x="360" y="28" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="bold" fill="#0f172a">Preference Assessments, ABC Support &amp; Skill Acquisition</text><rect x="24" y="48" width="326" height="190" rx="10" fill="#fefce8" stroke="#a16207" stroke-width="2"/><text x="187" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#713f12">Preference Assessments &amp; FBA Support</text><text x="187" y="100" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#854d0e">Free Operant (No Removal) · Single (1 at a Time)</text><text x="187" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Paired Stimulus: 2/Trial · n(n-1)/2 Pairs · Precision</text><text x="187" y="148" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">MSWO: Remove Chosen (Fast Rank) · MSW: Keep Chosen</text><text x="187" y="172" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">ABC Descriptive = Hypotheses · BCBA FA = Causation</text><text x="187" y="202" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#713f12">Preference != Confirmed Reinforcer Until Behavior Rises</text><rect x="370" y="48" width="326" height="190" rx="10" fill="#eef2ff" stroke="#4338ca" stroke-width="2"/><text x="533" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#312e81">DTT/NET, Chaining, Prompts &amp; Generalization</text><text x="533" y="100" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#4338ca">DTT: SD-&gt;Prompt-&gt;R-&gt;Sr+-&gt;ITI · NET: Learner MO</text><text x="533" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Chaining: Forward (1st) · Backward (Last) · Total-Task</text><text x="533" y="148" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Shaping: Reinforce Closer + Extinguish Earlier Steps</text><text x="533" y="172" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Prompt Fade: MTL (Errorless) · LTM · Time Delay</text><text x="533" y="202" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#312e81">Stimulus Gen (Settings/People) · Response Gen (Forms)</text></svg>',
    },
    {
      id: 'rbt-diag-03-behavior-reduction-reinforcement',
      title: 'Four Functions, Antecedent Tools, Reinforcement Schedules, Differential Reinforcement & Extinction',
      chapterId: 'rbt-ch-03',
      unitId: 'rbt-d3-behavior-reduction-reinforcement',
      caption: 'Visual behavior-reduction framework mapping SEAT functions, EO/AO antecedent tools, CRF/FR/VR/FI/VI schedules, DRA/DRI/DRO/DRL/FCT, and function-matched extinction safety.',
      altText: 'Diagram organizing the four behavioral functions Sensory, Escape, Attention, and Tangible; antecedent interventions including EO and AO motivating operations, response-independent NCR, high-p sequence, and Premack principle; schedules CRF, FR, VR, FI, VI, and token economies; differential reinforcement DRA, DRI, DRO, DRL, and FCT; and function-matched extinction, extinction bursts, spontaneous recovery, punishment risks, and emergency safety protocols.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 260" role="img" aria-label="Functions, Antecedent Interventions, Reinforcement Schedules, DR and Extinction"><rect width="720" height="260" fill="#f8fafc" rx="12"/><text x="360" y="28" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="bold" fill="#0f172a">Functions, Antecedents, Schedules, DR &amp; Extinction</text><rect x="24" y="48" width="326" height="190" rx="10" fill="#fff7ed" stroke="#c2410c" stroke-width="2"/><text x="187" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#7c2d12">Functions, Antecedents &amp; Schedules</text><text x="187" y="100" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#9a3412">SEAT: Sensory · Escape (-) · Attention (+) · Tangible (+)</text><text x="187" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">MO: EO = Value Up · AO = Value Down · NCR = FT/VT</text><text x="187" y="148" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">High-p = 3-5 Easy -&gt; 1 Hard · Premack = First/Then</text><text x="187" y="172" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">CRF (Acquire) · VR (Highest Rate) · FI (Scallop)</text><text x="187" y="202" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#7c2d12">Token Economy = Conditioned Tokens -&gt; Backup Reinforcer</text><rect x="370" y="48" width="326" height="190" rx="10" fill="#fef2f2" stroke="#dc2626" stroke-width="2"/><text x="533" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#991b1b">Differential Reinforcement, Extinction &amp; Safety</text><text x="533" y="100" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#b91c1c">DRA (Alt) · FCT (Comm) · DRI (Physically Impossible)</text><text x="533" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">DRO = Zero Occurrences · DRL = Lower Rate / Pacing</text><text x="533" y="148" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Extinction MUST Match Function (Not Always Ignore!)</text><text x="533" y="172" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Expect Early Extinction Burst &amp; Spontaneous Recovery</text><text x="533" y="202" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#7f1d1d">Imminent Safety Risk -&gt; Crisis Safety Protocol FIRST</text></svg>',
    },
    {
      id: 'rbt-diag-04-documentation-supervision-ethics',
      title: 'Objective Notes, BACB 5% Supervision Math, Confidentiality & RBT Ethics Code (2.0)',
      chapterId: 'rbt-ch-04',
      unitId: 'rbt-d4-documentation-ethics-supervision',
      caption: 'Visual professional-conduct summary detailing objective session notes, BACB 5% monthly supervision and 2-contact standards, client assent/dignity, HIPAA/FERPA/CPS reporting, and Ethics Code 2.0 thresholds.',
      altText: 'Diagram covering objective behavioral session notes without mentalisms, BACB ongoing 5 percent monthly supervision hours, minimum two face-to-face synchronous contacts with at least one individual and one live client observation, client dignity and assent withdrawal versus legal consent, HIPAA and FERPA confidentiality and zero social media posts, mandatory CPS or APS abuse reporting, multiple relationship bans, 10-dollar gift ceiling, and 30-day BACB self-reporting window.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 260" role="img" aria-label="Objective Notes, BACB Supervision, Confidentiality and RBT Ethics Code"><rect width="720" height="260" fill="#f8fafc" rx="12"/><text x="360" y="28" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="bold" fill="#0f172a">Documentation, BACB Supervision &amp; RBT Ethics Code (2.0)</text><rect x="24" y="48" width="326" height="190" rx="10" fill="#ecfdf5" stroke="#047857" stroke-width="2"/><text x="187" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#064e3b">Notes, Supervision &amp; Client Dignity</text><text x="187" y="100" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#047857">Notes: Observable + Measurable (ZERO Mentalisms)</text><text x="187" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">BACB Supervision: &gt;= 5% of ALL Monthly RBT Hours</text><text x="187" y="148" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">&gt;= 2 Face-to-Face Contacts (&gt;=1 Indiv + &gt;=1 Client Obs)</text><text x="187" y="172" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Keep Logs &gt;= 7 Yrs · Never Practice Independently</text><text x="187" y="202" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#064e3b">Legal Consent != Ongoing Client Assent · Honor LRE</text><rect x="370" y="48" width="326" height="190" rx="10" fill="#f5f3ff" stroke="#6d28d9" stroke-width="2"/><text x="533" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#4c1d95">Privacy, Boundaries &amp; 30-Day Self-Report</text><text x="533" y="100" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#5b21b6">HIPAA/FERPA: Encrypted Devices · Zero Social Posts</text><text x="533" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Suspected Abuse -&gt; Mandatory CPS/APS + Notify BCBA</text><text x="533" y="148" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Multiple Relationships: No Babysitting / 2-Yr Romantic</text><text x="533" y="172" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Gifts (Code 1.11): Decline &gt; $10 or Recurring Tokens</text><text x="533" y="202" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#4c1d95">BACB Self-Reporting Window: Within 30 Calendar Days</text></svg>',
    },
  ];
}

module.exports = { BACB_RBT_CHAPTER_SPECS, buildBacbRbtDiagrams };
