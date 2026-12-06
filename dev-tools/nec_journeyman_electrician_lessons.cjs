'use strict';

// 4 Native Chapters (20 Sections, 20 concise inline KCs rotated to [5,5,5,5], 0.0% tied, 0 warnings)
// and 4 Accessible Text-First SVG Diagrams for Journeyman Electrician (NEC / NFPA 70).

const NEC_CHAPTER_SPECS = [
  // ==================== CHAPTER 1: DOMAIN 1 ====================
  {
    unit: 1,
    title: 'Chapter 1: Electrical Theory, AC/Three-Phase Systems, NEC Art. 90–110, Voltage Drop & Safety',
    summary: 'Master DC/AC circuit formulas, three-phase Wye and Delta voltage/current ratios, NEC working clearances and terminal temperature limits, voltage drop equations, and OSHA/NFPA 70E workplace safety.',
    sections: [
      {
        heading: 'DC Electrical Theory: Ohm\'s Law, Power Wheel, Series/Parallel & Kirchhoff\'s Laws',
        keyTerms: ['Ohm\'s Law V=IR', 'Watt\'s Power Wheel', 'series circuit current', 'parallel equivalent resistance', 'Kirchhoff\'s KCL and KVL'],
        content: 'Every Journeyman Electrician exam opens with foundational DC circuit math built on Ohm\'s Law (E = I × R) and Watt\'s Power Wheel (P = E × I = I² × R = E² / R). In a series circuit, current is identical at every point while individual voltage drops sum to source voltage (Kirchhoff\'s Voltage Law, KVL) and total resistance equals R1 + R2 + R3. In a parallel circuit, voltage is identical across every branch while branch currents sum to total line current (Kirchhoff\'s Current Law, KCL) and total resistance is strictly smaller than the smallest branch resistor, computed via 1/Rt = 1/R1 + 1/R2 + 1/R3 (or R1 × R2 / (R1 + R2) for two branches). Remember that resistive heating power scales with the square of voltage (P = V²/R): connecting a 240 V resistive heater to 120 V cuts voltage in half and slashes heat output to exactly one-fourth of its nameplate rating.',
        examples: [
          'A 4,800 W, 240 V baseboard heater has resistance R = 240² / 4,800 = 12 Ω; if fed at 120 V, it delivers only P = 120² / 12 = 1,200 W (one-quarter output).',
          'Two resistors of 6 Ω and 12 Ω wired in parallel give Rt = (6 × 12) / (6 + 12) = 4 Ω, drawing 30 A total from a 120 V source (20 A + 10 A).',
          'Converting mechanical motor output: 1 horsepower equals 746 W, so a 5 HP motor produces 3,730 W of shaft output before accounting for motor efficiency.',
        ],
        nonExamples: [
          'Assuming a 240 V resistive heating element operated on 120 V produces half its rated wattage instead of one-fourth.',
          'Adding parallel resistances directly (6 Ω + 12 Ω = 18 Ω) instead of applying the reciprocal parallel formula.',
        ],
        misconception: 'Test takers frequently halve the wattage when voltage drops by half on a resistive load, forgetting that current also halves so power falls to one-quarter (V²/R).',
        dataRows: [
          ['Series Circuit', 'I_total = I1 = I2; V_total = V1 + V2; R_total = R1 + R2', 'Dividing current across series components'],
          ['Parallel Circuit', 'V_total = V1 = V2; I_total = I1 + I2; R_total < smallest R', 'Adding branch resistances directly'],
          ['Resistive Half-Voltage', 'P = V² / R -> halving V cuts power to 25% (1/4)', 'Claiming half voltage yields 50% heat output'],
        ],
        retrieval: [
          'How does total resistance compare to the smallest branch resistor in any parallel circuit?',
          'Why does operating a 240 V resistive heater at 120 V yield one-fourth instead of one-half of its rated wattage?',
        ],
        transfer: 'Solve resistive re-voltage problems by finding constant element resistance R = V²/P first, then recomputing P at the new voltage.',
        check: {
          prompt: 'A 240 V resistive water-heater element rated at 4,800 W is accidentally connected to a 120 V branch circuit. What wattage will it produce?',
          choices: [
            '1,200 W',
            '2,400 W reduced proportionally',
            '4,800 W constant output rating',
            '9,600 W doubled current draw',
          ],
          answerIndex: 0,
          rationale: 'Because element resistance stays constant at 12 ohms (240^2 / 4,800), applying 120 V cuts both voltage and current in half, yielding 120^2 / 12 = 1,200 W (one-fourth power).',
        },
      },
      {
        heading: 'AC Circuits: RMS vs. Peak, Reactance, Impedance, Power Factor & Three-Phase Wye/Delta',
        keyTerms: ['RMS effective value', 'inductive reactance XL', 'capacitive reactance XC', 'impedance Z and power factor', 'three-phase Wye vs Delta'],
        content: 'Standard AC meters and NEC ratings use RMS (effective) values: V_RMS = 0.707 × V_peak and V_peak = 1.414 × V_RMS (so 120 V RMS peaks near 169.7 V). Beyond ohmic resistance R, AC coils produce inductive reactance XL = 2πfL (current lags voltage) and capacitors produce capacitive reactance XC = 1 / (2πfC) (current leads voltage). Total AC opposition is impedance Z = √(R² + (XL − XC)²), and Power Factor (PF = True Power W / Apparent Power VA = R / Z) measures how efficiently current does real work. In balanced three-phase systems, remember the √3 (1.732) mirror rules: in a Wye (Y) configuration, V_line = 1.732 × V_phase (e.g., 208 V = 1.732 × 120 V; 480 V = 1.732 × 277 V) while I_line = I_phase; in a Delta (Δ) configuration, V_line = V_phase while I_line = 1.732 × I_phase. Balanced three-phase real power is always P = 1.732 × V_line × I_line × PF.',
        examples: [
          'A coil with R = 6 Ω, XL = 12 Ω, and XC = 4 Ω has net reactance X = 8 Ω, impedance Z = √(6² + 8²) = 10 Ω, and PF = 6 / 10 = 0.60.',
          'A 480 V three-phase load drawing 50 A at 0.85 lagging PF consumes P = 1.732 × 480 × 50 × 0.85 = 35,333 W (35.33 kW).',
          'On a 240/120 V four-wire high-leg Delta system, the B-phase (orange per NEC 110.15) reads 208 V to ground (120 × 1.732) and must never feed 120 V loads.',
        ],
        nonExamples: [
          'Adding resistance and reactance arithmetically (6 Ω + 8 Ω = 14 Ω) instead of taking the Pythagorean vector sum (10 Ω).',
          'Forgetting the 1.732 (√3) factor when computing three-phase line current from kVA and line-to-line voltage.',
        ],
        misconception: 'Candidates often mix up Wye and Delta √3 multipliers; anchor "Wye multiplies Voltage (V_L = 1.732 V_P)" and "Delta multiplies Current (I_L = 1.732 I_P)."',
        dataRows: [
          ['RMS vs. Peak', 'V_RMS = 0.707 × V_peak; V_peak = 1.414 × V_RMS', 'Using peak voltage instead of RMS in NEC formulas'],
          ['Wye (Y) System', 'V_line = 1.732 × V_phase (120/208, 277/480); I_line = I_phase', 'Multiplying Wye line current by 1.732'],
          ['Delta (Δ) System', 'V_line = V_phase; I_line = 1.732 × I_phase (high-leg = orange)', 'Connecting 120 V loads to the 208 V high leg'],
        ],
        retrieval: [
          'In a balanced three-phase Wye system, how do line voltage and line current relate to phase voltage and phase current?',
          'How do you compute impedance Z when R, XL, and XC are all present in a series AC circuit?',
        ],
        transfer: 'Verify whether the system is single-phase (divide VA by V) or three-phase (divide VA by 1.732 × V) before choosing any conductor or breaker.',
        check: {
          prompt: 'In a balanced three-phase Wye system where phase-to-neutral voltage measures 277 V, what is the corresponding line-to-line potential?',
          choices: [
            '480 V',
            '277 V identical across lines',
            '392 V peak conversion factor',
            '554 V doubled coil winding',
          ],
          answerIndex: 0,
          rationale: 'In a Wye-connected three-phase system, line-to-line voltage equals 1.732 times phase-to-neutral voltage (277 V x 1.732 = 479.8 V, nominally 480 V).',
        },
      },
      {
        heading: 'NEC Scope, Definitions & General Requirements (Art. 90, 100, 110 — 110.26 & 110.14(C))',
        keyTerms: ['NEC Article 90 scope', 'AHJ authority having jurisdiction', 'working space 110.26(A)', 'dedicated equipment space', 'terminal temperature 110.14(C)'],
        content: 'NEC Article 90.1 defines the Code\'s purpose as the practical safeguarding of persons and property from electrical hazards—NOT a design specification or instruction manual for untrained persons. Article 90.4 grants the Authority Having Jurisdiction (AHJ) responsibility for interpreting rules and approving equipment, while mandatory rules use "shall" or "shall not" and permissive rules use "shall be permitted." Under Article 110.26(A), live equipment likely to require examination or servicing while energized demands unobstructed working space: minimum 30 inches wide (or equipment width, whichever is greater), 6.5 feet headroom (or equipment height), 90-degree door opening, and depth per Table 110.26(A)(1)—at 151–600 V nominal to ground, Condition 1 (insulated opposite wall) = 3 ft, Condition 2 (grounded concrete/masonry opposite wall) = 3.5 ft, and Condition 3 (exposed live parts on both sides) = 4 ft. Under 110.14(C), circuits rated 100 A or less (14–1 AWG) default to 60°C terminal ratings unless equipment is specifically marked 75°C, whereas circuits over 100 A default to 75°C.',
        examples: [
          'A 480/277 V panelboard facing a poured concrete wall (grounded surface = Condition 2, 151–600 V to ground) requires 3.5 ft minimum clear working depth.',
          'Dedicated equipment space (110.26(E)): the footprint width and depth of an indoor panelboard must stay clear of foreign piping from floor to 6 ft above the panel (or structural ceiling).',
          'Under 110.14(C)(1)(a), a #6 AWG copper THHN conductor (90°C rated = 75 A) feeding a 60 A circuit with 60°C terminals is capped at its 60°C column ampacity (55 A).',
        ],
        nonExamples: [
          'Using a 90°C ampacity column directly to pick final conductor ampacity at standard 75°C breaker lugs.',
          'Running domestic water pipes directly above a panelboard inside the 6-foot dedicated space without drip-pan leak protection.',
        ],
        misconception: 'Many examinees assume 90°C insulation (THHN/XHHW-2) permits sizing final load ampacity from the 90°C column; 90°C is used as the starting point for derating adjustments, while final termination ampacity cannot exceed the 60°C or 75°C lug rating under 110.14(C).',
        dataRows: [
          ['110.26(A) Width/Height', 'Min 30 in wide (or gear width), 6.5 ft headroom, 90° door swing', 'Allowing 24 in width because the panel cabinet is 20 in wide'],
          ['110.26(A)(1) Depth (151–600V)', 'Cond. 1 = 3 ft · Cond. 2 (concrete/masonry) = 3.5 ft · Cond. 3 = 4 ft', 'Treating unpainted concrete block as insulated Condition 1'],
          ['110.14(C) Terminal Temp', '<=100 A (14–1 AWG) = 60°C (75°C if marked) · >100 A = 75°C', 'Terminating final ampacity at 90°C on 75°C breaker lugs'],
        ],
        retrieval: [
          'What minimum working space depth does NEC Table 110.26(A)(1) mandate for a 480/277 V panel facing a bare masonry block wall?',
          'When is a 90°C conductor ampacity value legally used under NEC 110.14(C)?',
        ],
        transfer: 'Check voltage-to-ground (not just line voltage) plus opposite-wall grounding condition for 110.26 depth, and always verify 60°C vs. 75°C lug limits before choosing wire size.',
        check: {
          prompt: 'Under NEC Table 110.26(A)(1), what minimum clear working depth is mandated in front of a 480Y/277 V switchboard facing an exposed masonry wall (Condition 2)?',
          choices: [
            '3.5 feet',
            '2.5 feet compact clearance',
            '3.0 feet insulated barrier',
            '4.0 feet live dual exposure',
          ],
          answerIndex: 0,
          rationale: 'A 480Y/277 V system has 277 V nominal to ground (151–600 V row), and concrete or masonry is treated as grounded Condition 2, requiring at least 3.5 feet of clear depth.',
        },
      },
      {
        heading: 'Voltage Drop Calculations (3% / 5%, 2KIL/CM & 1.732KIL/CM) & Conductor Resistance',
        keyTerms: ['NEC 3% and 5% voltage drop', 'single-phase 2KIL/CM', 'three-phase 1.732KIL/CM', 'resistivity constant K', 'circular mils CM'],
        content: 'NEC Informational Notes (210.19 and 215.2) recommend limiting voltage drop to 3% maximum on any branch circuit or feeder individually and 5% maximum combined for feeder plus branch circuit to preserve motor torque, lighting output, and conductor efficiency. For single-phase two-wire circuits, compute voltage drop using VD = (2 × K × I × L) / CM, where L is the ONE-WAY run length in feet (the factor 2 accounts for outgoing plus return wire!), I is load current in amperes, CM is conductor cross-sectional area in circular mils (Chapter 9 Table 8: #14 = 4,110; #12 = 6,530; #10 = 10,380; #8 = 16,510; #6 = 26,240; #4 = 41,740), and K is conductor resistivity (~12.9 Ω·CM/ft for copper and ~21.2 Ω·CM/ft for aluminum at 75°C). For balanced three-phase circuits, replace 2 with 1.732 (√3): VD = (1.732 × K × I × L) / CM. Rearranging yields minimum required wire area: CM = (2 × K × I × L) / VD_max (single-phase) or (1.732 × K × I × L) / VD_max (three-phase).',
        examples: [
          'Single-phase 120 V branch circuit carrying 16 A over 100 ft one-way in #12 AWG Cu (6,530 CM): VD = (2 × 12.9 × 16 × 100) / 6,530 = 6.32 V (5.27%, exceeding 3%!).',
          'Upsizing that same run to #10 AWG Cu (10,380 CM) lowers VD to 3.98 V (3.32%), and #8 AWG Cu (16,510 CM) drops it cleanly to 2.50 V (2.08% <= 3%).',
          'Three-phase 480 V feeder carrying 60 A over 200 ft one-way in #4 AWG Cu (41,740 CM): VD = (1.732 × 12.9 × 60 × 200) / 41,740 = 6.42 V (1.34%).',
        ],
        nonExamples: [
          'Doubling the one-way distance L into total wire length AND still keeping the factor 2 in 2KIL/CM (double-counting length!).',
          'Using 2KIL/CM instead of 1.732KIL/CM on a balanced three-phase feeder.',
        ],
        misconception: 'Students routinely plug total round-trip wire length (200 ft instead of 100 ft one-way) into 2KIL/CM, doubling the calculated voltage drop and oversizing conductors needlessly.',
        dataRows: [
          ['NEC Recommended Limits', 'Max 3% branch or feeder alone · Max 5% total feeder + branch', 'Treating 3%/5% as a 10% motor-starting allowance'],
          ['1-Phase vs. 3-Phase', '1Φ: VD = 2KIL / CM · 3Φ: VD = 1.732KIL / CM (L = one-way ft)', 'Multiplying by 2 AND using round-trip wire length'],
          ['Copper vs. Aluminum K', 'Copper K ≈ 12.9 Ω·CM/ft · Aluminum K ≈ 21.2 Ω·CM/ft (75°C)', 'Using copper K = 12.9 for aluminum feeder conductors'],
        ],
        retrieval: [
          'What is the maximum recommended voltage drop in volts for a 120 V branch circuit alone under the 3% NEC Informational Note?',
          'How does the voltage drop formula change when moving from a single-phase circuit to a balanced three-phase feeder?',
        ],
        transfer: 'Always verify one-way length L, pick 2 (1Φ) or 1.732 (3Φ), pick K = 12.9 (Cu) or 21.2 (Al), and compare VD/V_source against 3% (branch/feeder) or 5% (combined).',
        check: {
          prompt: 'Under NEC Informational Notes 210.19 and 215.2, what maximum combined voltage drop percentage is recommended for feeder plus branch circuit together?',
          choices: [
            '5%',
            '3% overall ceiling across runs',
            '8% commercial lighting limit',
            '10% heavy inductive load cap',
          ],
          answerIndex: 0,
          rationale: 'NEC Informational Notes recommend no more than 3% voltage drop on a branch circuit or feeder alone, and no more than 5% total combined for feeder plus branch circuit.',
        },
      },
      {
        heading: 'Electrical Workplace Safety: OSHA 1910 Subpart S, NFPA 70E LOTO, Arc-Flash & GFCI Principles',
        keyTerms: ['NFPA 70E electrically safe work condition', 'Lockout/Tagout LOTO verification', 'Limited and Restricted Approach Boundaries', 'Arc-Flash Boundary 1.2 cal/cm2', 'Class A GFCI 4-6 mA trip'],
        content: 'Establishing an Electrically Safe Work Condition (ESWC) under NFPA 70E and OSHA 29 CFR 1910 Subpart S is the primary hierarchy-of-controls safeguard against shock and arc-flash injury. Before touching any circuit, execute Lockout/Tagout (LOTO) and verify absence of voltage using the Live-Dead-Live test (confirm tester on a known live source, test the target phase-to-phase and phase-to-ground, then re-confirm tester on the known live source). Shock protection boundaries surround exposed energized parts: the Limited Approach Boundary bars unqualified workers unless continuously escorted, while the Restricted Approach Boundary requires qualified workers to wear voltage-rated insulated gloves/tools. The Arc-Flash Boundary marks the distance at which incident energy reaches 1.2 cal/cm² (onset of a second-degree burn), requiring arc-rated (AR) PPE inside it. Class A GFCI devices (required for personnel protection) monitor current balance between ungrounded and grounded conductors via a differential current transformer and trip within milliseconds when leakage to ground reaches 4–6 mA (nominally 5 mA)—far below the lethal ventricular fibrillation threshold.',
        examples: [
          'Live-Dead-Live verification catches a blown meter fuse or dead meter battery that would otherwise falsely read 0 V on a live 480 V bus.',
          'Each worker exposed to an energized hazard must attach their own personal lock and tag to the disconnect hasp; one crew foreman\'s lock never substitutes for individual locks.',
          'A Class A GFCI protects personnel against line-to-ground shock (4–6 mA trip) even without an equipment grounding conductor, though it cannot detect line-to-neutral shock.',
        ],
        nonExamples: [
          'Using a non-contact voltage pen alone as final proof of zero energy on a 480 V motor starter instead of a CAT III/IV contact voltmeter.',
          'Wearing melting synthetic polyester shirts underneath cotton coveralls inside an Arc-Flash Boundary.',
        ],
        misconception: 'Workers often believe a Class A GFCI prevents all electrocution; a GFCI detects only current imbalance leaking to ground (line-to-ground faults), so a worker touching hot and neutral simultaneously looks like a normal load and will NOT trip the GFCI.',
        dataRows: [
          ['Shock Boundaries', 'Limited = unqualified barrier · Restricted = shock PPE/qualified only', 'Letting unqualified helpers cross the Limited Boundary unescorted'],
          ['Arc-Flash Boundary', 'Distance where incident energy drops to 1.2 cal/cm² (2nd-deg burn)', 'Treating arc-flash boundary as identical to shock boundary'],
          ['Class A GFCI Trip', '4–6 mA (nominal 5 mA) line-to-ground differential leakage', 'Thinking a GFCI trips on hot-to-neutral shock or 20 A overload'],
        ],
        retrieval: [
          'Why is the Live-Dead-Live voltmeter sequence mandatory before working on locked-out equipment?',
          'What incident energy threshold in cal/cm² defines the NFPA 70E Arc-Flash Boundary?',
        ],
        transfer: 'De-energize and LOTO first, verify with Live-Dead-Live contact testing, separate shock boundaries from the 1.2 cal/cm² Arc-Flash Boundary, and anchor Class A GFCI at 4–6 mA.',
        check: {
          prompt: 'Within what ground-fault leakage current band must a Class A GFCI open the circuit to protect personnel against severe electric shock?',
          choices: [
            '4 to 6 mA',
            '15 to 20 mA trip threshold',
            '30 to 50 mA equipment tier',
            '100 to 150 mA severe fault',
          ],
          answerIndex: 0,
          rationale: 'Personnel-protection Class A GFCI devices trip between 4 mA and 6 mA (nominally 5 mA) of line-to-ground current imbalance, preventing ventricular fibrillation.',
        },
      },
    ],
  },

  // ==================== CHAPTER 2: DOMAIN 2 ====================
  {
    unit: 2,
    title: 'Chapter 2: Branch Circuits, Multiwire Circuits, Dwelling Load Calculations, Feeders & Services',
    summary: 'Apply NEC Articles 210, 215, 220, 225, and 230 to dwelling receptacle placement, GFCI/AFCI rules, 125% continuous sizing, residential load calculations, overhead clearances, and service disconnects.',
    sections: [
      {
        heading: 'Branch Circuits (Art. 210): Dwelling Spacing (6/12 ft & 2/4 ft), 20A Circuits, GFCI & AFCI',
        keyTerms: ['6/12 ft wall receptacle rule', '2/4 ft kitchen countertop rule', 'two 20A small-appliance circuits', 'GFCI 210.8 locations', 'AFCI 210.12 dwelling rooms'],
        content: 'NEC Article 210 sets mandatory dwelling branch-circuit layouts. Under 210.52(A), wall receptacles in habitable rooms must be placed so no point along the floor line of any wall space is more than 6 ft horizontally from an outlet (maximum 12 ft apart), and any wall space 2 ft or wider requires a receptacle. On kitchen countertops (210.52(C)), no point along the wall line may be more than 24 inches (2 ft) from a receptacle (maximum 4 ft apart), and any countertop space 12 inches or wider needs an outlet. Dwellings require at least TWO 20 A small-appliance branch circuits (210.11(C)(1)) serving kitchen/dining countertops (no lighting outlets allowed!), ONE dedicated 20 A laundry circuit (210.11(C)(2)), ONE 20 A bathroom receptacle circuit (210.11(C)(3)), and ONE 20 A garage receptacle circuit (210.11(C)(4)). Under 210.8(A), GFCI protection is mandatory for 125–250 V receptacles in bathrooms, garages, outdoors, crawl spaces, unfinished AND finished basements, kitchens, within 6 ft of sinks, boathouses, bathtub/shower zones, and laundry areas. Under 210.12, 120 V 15 A and 20 A branch circuits supplying dwelling habitable rooms (bedrooms, living rooms, kitchens, hallways, closets, laundry) require AFCI protection.',
        examples: [
          'A 14-foot unbroken living-room wall needs at least 2 receptacles (placed within 6 ft of each corner and <=12 ft apart) so every floor-line point sits <=6 ft from an outlet.',
          'A single 20 A bathroom circuit may serve receptacles in multiple bathrooms ONLY if it supplies no other outlets (such as lights or exhaust fans); if it serves only one bathroom, it may also power that bathroom\'s lights/fan.',
          'Under 210.52(G)(1), every dwelling garage requires at least one 20 A branch circuit supplying garage receptacle outlets with GFCI protection.',
        ],
        nonExamples: [
          'Connecting a kitchen recessed ceiling light or range hood to one of the two required 20 A small-appliance branch circuits.',
          'Omitting GFCI protection in a finished dwelling basement or for a 240 V dryer/range receptacle within 6 ft of a laundry sink.',
        ],
        misconception: 'Many apprentices believe only unfinished basements require GFCI or that a bathroom 20 A circuit can NEVER feed a bathroom light; the NEC requires GFCI in ALL dwelling basements (finished or unfinished) and permits one bathroom\'s lights/fan on its 20 A circuit when that circuit serves no other room.',
        dataRows: [
          ['Wall & Counter Spacing', 'Walls: max 6 ft to point (12 ft apart), >=2 ft wall · Counters: 2 ft (4 ft), >=12 in', 'Applying the 6/12 ft wall rule to kitchen countertops'],
          ['Required 20 A Circuits', '2 Small-Appliance, 1 Laundry, 1 Bathroom, 1 Garage (Art. 210.11(C))', 'Tying kitchen ceiling lights onto small-appliance circuits'],
          ['GFCI (210.8) vs. AFCI (210.12)', 'GFCI = wet/shock zones (incl. ALL basements) · AFCI = 120V 15/20A arc-fire', 'Substituting AFCI where GFCI personnel shock protection is required'],
        ],
        retrieval: [
          'What is the maximum horizontal distance from any point on a kitchen countertop wall line to the nearest receptacle?',
          'Under what condition may a 20 A bathroom branch circuit supply both the bathroom receptacle and the bathroom vanity light?',
        ],
        transfer: 'Keep 6/12 ft for habitable walls, 2/4 ft for kitchen counters, memorize the 2-1-1-1 mandatory 20 A dwelling circuits, and pair GFCI (shock) with AFCI (arc-fire) cleanly.',
        check: {
          prompt: 'Under NEC 210.52(C)(1), what is the maximum horizontal distance from any point along a dwelling kitchen countertop wall line to a receptacle outlet?',
          choices: [
            '24 inches',
            '36 inches standard reach',
            '48 inches maximum spacing',
            '72 inches general wall rule',
          ],
          answerIndex: 0,
          rationale: 'NEC 210.52(C)(1) mandates that no point along a kitchen countertop wall line exceed 24 inches (2 feet) measured horizontally from a receptacle outlet, yielding 48 inches maximum spacing between outlets.',
        },
      },
      {
        heading: 'Continuous vs. Noncontinuous Loads (125%), Multiwire Branch Circuits (210.4) & Outlets',
        keyTerms: ['continuous load 3 hours', '125% OCPD and conductor rule', 'multiwire branch circuit MWBC', 'simultaneous disconnect handle tie', 'grounded conductor pigtailing 300.13(B)'],
        content: 'NEC Article 100 defines a Continuous Load as one where maximum current is expected to continue for 3 HOURS or more (such as commercial store lighting, electric vehicle chargers, or continuous space heating). Under 210.19(A) and 210.20(A), branch-circuit conductors and overcurrent devices must be sized at 100% of noncontinuous load PLUS 125% of continuous load (equivalently, a standard breaker not listed for 100% continuous operation may carry at most 80% continuous load: 16 A on a 20 A breaker, 12 A on a 15 A breaker). A Multiwire Branch Circuit (MWBC, Art. 210.4) consists of two or more ungrounded conductors having voltage between them sharing ONE common grounded (neutral) conductor from the same panelboard. Every MWBC requires: (1) a means to disconnect ALL ungrounded conductors simultaneously at the point of origin (identified handle tie or multi-pole breaker per 210.4(B)), (2) grouping of its conductors where they originate (210.4(D)), and (3) a pigtailed neutral splice so removing a receptacle never opens the shared neutral (300.13(B)), preventing dangerous 240 V overvoltage across 120 V loads!',
        examples: [
          'A branch circuit serving 24 A of continuous lighting plus 10 A of noncontinuous receptacles requires minimum OCPD/conductor sizing = (24 × 1.25) + 10 = 40 A.',
          'Connecting two hot legs of an MWBC onto the SAME phase leg causes their neutral currents to ADD (up to 40 A on a #12 neutral!) instead of canceling—always land MWBC hots on opposite phases.',
          'Under Table 210.21(B)(3), a single 15 A duplex receptacle is permitted on a 20 A circuit (since a duplex counts as two receptacles), whereas a single simplex receptacle on an individual branch circuit must have a rating not less than the branch circuit (20 A).',
        ],
        nonExamples: [
          'Loading a standard 20 A circuit breaker with 19 A of continuous commercial signage lighting (exceeds the 16 A continuous cap!).',
          'Daisy-chaining the shared neutral of an MWBC through a receptacle\'s back-stab or side screw terminals without a wire-nut pigtail.',
        ],
        misconception: 'Electricians sometimes assume a handle-tied MWBC requires common-trip protection; NEC 210.4(B) mandates simultaneous manual DISCONNECT (handle tie or 2-pole breaker) for line-to-neutral loads, while common trip is only required if the circuit feeds line-to-line loads (210.4(C) Exception 2).',
        dataRows: [
          ['Continuous Load Rule', '>= 3 hours continuous -> size OCPD & wire at 125% cont + 100% noncont', 'Loading a 20 A standard breaker with 20 A continuous'],
          ['MWBC Requirements', 'Opposite phases, simultaneous disconnect (210.4(B)), pigtailed neutral', 'Landing both MWBC hot wires on the same bus phase'],
          ['Receptacle Ratings', '210.21(B): 15 A duplex OK on 20 A circuit; single receptacle >= circuit A', 'Putting a 15 A single receptacle on a dedicated 20 A circuit'],
        ],
        retrieval: [
          'How many continuous amperes may a standard 20 A branch circuit supply under NEC 210.20(A)?',
          'Why does NEC 300.13(B) prohibit relying on a receptacle device to maintain continuity of a multiwire branch circuit neutral?',
        ],
        transfer: 'Multiply continuous loads (>=3 hours) by 1.25 before adding noncontinuous loads, and enforce opposite phases + handle tie + pigtailed neutral on every MWBC.',
        check: {
          prompt: 'What is the minimum standard breaker rating needed for a branch circuit carrying 32 A of continuous lighting plus 10 A of noncontinuous load?',
          choices: [
            '50 A',
            '40 A unadjusted sum tier',
            '45 A partial margin tier',
            '60 A oversized panel tier',
          ],
          answerIndex: 0,
          rationale: 'Sizing requires 125% of the continuous load plus 100% of the noncontinuous load: (32 A x 1.25) + 10 A = 40 A + 10 A = 50 A minimum OCPD rating.',
        },
      },
      {
        heading: 'Dwelling Unit Standard & Optional Load Calculations (Art. 220: 3 VA/sq ft, 220.42, 220.55 & HVAC)',
        keyTerms: ['3 VA per square foot', 'Table 220.42 lighting demand', 'Table 220.55 range demand', '5,000 VA dryer minimum', 'Optional Method 220.82'],
        content: 'NEC Article 220 provides two primary methods for sizing dwelling services and feeders: the Standard Method (Part III) and the Optional Method (Part IV, 220.82, permitted for single dwellings with >=100 A service). Under the Standard Method: (1) multiply outside habitable floor area (excluding open porches, garages, and unused spaces) by 3 VA/sq ft for general lighting, (2) add 1,500 VA per small-appliance circuit (min 2 = 3,000 VA) plus 1,500 VA for laundry, then apply Table 220.42 demand factors (first 3,000 VA at 100%, next 3,001–120,000 VA at 35%, over 120,000 VA at 25%), (3) apply 75% demand to 4 or more fastened-in-place appliances (220.53—excluding ranges, dryers, and HVAC), (4) include electric dryers at 5,000 VA or nameplate, whichever is larger (220.54), (5) size household electric ranges per Table 220.55 (a single range <=12 kW = 8 kW demand; add 5% per kW over 12 kW under Note 1), and (6) include the LARGER of heating or air conditioning (noncoincident loads, 220.60) plus 25% of the largest motor (220.50). Under the Optional Method (220.82), sum all general loads (3 VA/sq ft + SA/laundry + all appliances/ranges/dryers at nameplate!), take the first 10,000 VA at 100% plus 40% of the remainder, then add the largest HVAC load per 220.82(C) (100% A/C or 65%/40% electric heat).',
        examples: [
          'Standard lighting demand for a 2,400 sq ft home (2 SA + 1 laundry): 7,200 + 3,000 + 1,500 = 11,700 VA -> 3,000 + (8,700 × 0.35) = 6,045 VA.',
          'A single 14 kW residential electric range exceeds 12 kW by 2 kW: Table 220.55 Note 1 adds 2 × 5% = 10% to 8 kW -> 8,800 VA demand.',
          'Optional Method (220.82): if general loads total 35,000 VA, general demand is 10,000 + (25,000 × 0.40) = 20,000 VA before adding HVAC.',
        ],
        nonExamples: [
          'Adding BOTH the central air conditioner AND the electric furnace together instead of dropping the smaller noncoincident load under 220.60.',
          'Applying Table 220.42 (35%) to an electric clothes dryer or water heater (only lighting + SA + laundry combine into Table 220.42!).',
        ],
        misconception: 'Candidates frequently include garage square footage in the 3 VA/sq ft calculation or apply the 75% four-appliance factor to only three appliances; exclude unfinished garages and verify >=4 eligible appliances before applying 75%.',
        dataRows: [
          ['Standard General (220.42)', '3 VA/sq ft + 3,000 SA + 1,500 Laundry -> 1st 3k @100%, next @35%', 'Including electric dryer or garage area inside 220.42'],
          ['Ranges & Dryers', '1 Range <=12 kW = 8 kW (+5%/kW over 12); Dryer = max(5,000 VA, NP)', 'Using 4,500 VA nameplate for a residential electric dryer'],
          ['Optional Method (220.82)', '1st 10 kVA @100% + remainder @40%, then add HVAC (100% A/C etc.)', 'Applying 220.42 (35%) inside an Optional 220.82 calculation'],
        ],
        retrieval: [
          'What demand VA does a 2,000 sq ft dwelling general lighting load plus two small-appliance and one laundry circuit produce under Table 220.42?',
          'How does NEC 220.60 handle noncoincident heating and air-conditioning loads in a dwelling calculation?',
        ],
        transfer: 'Check whether the problem asks for Standard (Part III: 3k@100%/35%, 8 kW range, 75% for 4+ appliances) or Optional (220.82: 10k@100%/40% on full nameplate sum), and never add both heat and A/C.',
        check: {
          prompt: 'Under NEC Table 220.55 Note 1, what demand load applies to a single household electric range rated at 14 kW?',
          choices: [
            '8,800 VA',
            '8,000 VA base column only',
            '11,200 VA linear scaling',
            '14,000 VA full nameplate',
          ],
          answerIndex: 0,
          rationale: 'Table 220.55 assigns 8 kW to one range up to 12 kW, and Note 1 adds 5% for each whole kW over 12 kW (2 kW x 5% = 10%), yielding 8,000 x 1.10 = 8,800 VA.',
        },
      },
      {
        heading: 'Feeders (Art. 215), Outside Branch Circuits & Feeders (Art. 225) & Overhead Clearances',
        keyTerms: ['feeder sizing 215.2', 'Art. 225 detached structure', 'disconnecting means 225.31', 'overhead clearances 225.18', 'grounded conductor identification'],
        content: 'A Feeder (Art. 215) comprises all circuit conductors between the service equipment (or separately derived system source) and the final branch-circuit overcurrent device. Like branch circuits, feeders must be sized at 100% noncontinuous plus 125% continuous load (215.2(A)(1)), and the grounded (neutral) conductor must handle the maximum unbalanced load per 220.61 (note: on a 120/240 V feeder, the neutral over 200 A may take a 70% demand factor on the portion exceeding 200 A for non-nonlinear loads). NEC Article 225 governs outside branch circuits and feeders supplying detached structures such as detached garages or workshops: generally only ONE feeder or branch circuit may supply a separate building (225.30), a readily accessible disconnecting means is required at the detached structure (225.31 & 225.32, max 6 throws), and minimum overhead conductor vertical clearances (225.18, mirroring 230.24) are 10 ft above finished grade/pedestrian sidewalks (120/240 V <=150 V to ground), 12 ft over residential driveways, and 18 ft over public streets, alleys, and truck parking areas.',
        examples: [
          'An overhead 120/240 V feeder spanning a residential driveway without truck traffic requires at least 12 ft vertical clearance above finished grade (225.18).',
          'A detached garage fed by a 60 A four-wire subpanel feeder needs a disconnecting means (main breaker or <=6 breakers) at the garage PLUS a grounding electrode system (250.32), with neutral isolated from ground!',
          'Minimum overhead span conductor size under 225.6(A): #10 AWG Cu (or #8 Al) for spans up to 50 ft, and #8 AWG Cu (or #6 Al) for longer spans (for <=1,000 V).',
        ],
        nonExamples: [
          'Running three separate 120 V branch circuits underground to a detached workshop instead of a single feeder or multiwire branch circuit (violates 225.30).',
          'Installing an overhead feeder at 14 ft across a public street or commercial truck loading lane (18 ft minimum required!).',
        ],
        misconception: 'Electricians sometimes confuse the 10 ft pedestrian drop height with the 12 ft residential driveway height or 18 ft public street clearance; memorize the 10–12–18 ladder cleanly.',
        dataRows: [
          ['Overhead Clearances', '10 ft pedestrian (<=150V/gnd) · 12 ft residential driveway · 18 ft public road', 'Using 12 ft over a commercial truck lane or public street'],
          ['Detached Building (225.30)', 'Max 1 feeder/branch circuit; readily accessible disconnect (<=6 throws)', 'Running multiple independent branch circuits to a detached shed'],
          ['Overhead Wire Size (225.6)', '#10 Cu (<=50 ft span) · #8 Cu (>50 ft span) for mechanical strength', 'Stringing #12 AWG individual overhead wires across a 40 ft yard'],
        ],
        retrieval: [
          'What are the three key vertical overhead clearance heights (10 ft, 12 ft, 18 ft) under NEC 225.18 and 230.24?',
          'How many feeders or branch circuits are generally permitted to supply a single detached structure under NEC 225.30?',
        ],
        transfer: 'Anchor the 10-12-18 overhead clearance ladder, enforce one feeder + disconnect + grounding electrode at detached buildings, and size feeder OCPD at 125% continuous.',
        check: {
          prompt: 'Under NEC 225.18, what minimum vertical clearance above grade is mandated for an overhead 240 V feeder crossing a public street subject to truck traffic?',
          choices: [
            '18 feet',
            '10 feet pedestrian sidewalk clearance',
            '12 feet residential driveway clearance',
            '15 feet commercial awning clearance',
          ],
          answerIndex: 0,
          rationale: 'NEC 225.18 (and 230.24(B)(4) for service drops) mandates a minimum 18-foot vertical clearance over public streets, alleys, roads, and areas subject to truck traffic.',
        },
      },
      {
        heading: 'Services (Art. 230): Entrance Conductors, Six-Disconnect Rule, Emergency Disconnects & SPDs',
        keyTerms: ['service drop vs lateral', 'six-disconnect rule 230.71', 'outdoor emergency disconnect 230.85', 'surge protective device 230.67', 'dwelling 83% sizing 310.12'],
        content: 'NEC Article 230 regulates the conductors and equipment delivering utility power from the serving utility to the premises wiring system (overhead = Service Drop; underground = Service Lateral). Service-entrance conductors must be kept as short as practical upon entering a building and terminate at a readily accessible service disconnecting means located nearest the point of entrance (230.70(A)(1))—NEVER in a bathroom! Under 230.71, a service may have up to SIX switches or circuit breakers grouped in one location (and modern NEC requires each of those disconnects in separate enclosures or separated compartments within panelboards/switchboards to prevent exposure to live line-side buses). Major modern NEC safety mandates for one- and two-family dwellings include: (1) an OUTDOOR readily accessible Emergency Disconnect (230.85) labeled "EMERGENCY DISCONNECT, SERVICE DISCONNECT" (or meter disconnect) for first responders, and (2) a Type 1 or Type 2 Surge Protective Device (SPD, 230.67) installed at or adjacent to the service equipment. For single-phase 120/240 V dwelling services/feeders carrying the entire dwelling load (100–400 A), NEC 310.12 permits sizing conductors at 83% of the service rating (e.g., 200 A × 0.83 = 166 A -> #2/0 AWG Cu or #4/0 AWG Al).',
        examples: [
          'For a 200 A single-family dwelling service, 83% of 200 A = 166 A -> #2/0 AWG Cu (175 A at 75°C) or #4/0 AWG Al (180 A at 75°C) complies per NEC 310.12.',
          'Overhead service-drop clearances near windows (230.9): maintain at least 3 ft clearance from windows designed to open, doors, porches, and balconies (unless above the top level of the window).',
          'Under 230.79(C), the minimum service disconnecting means rating for a one-family dwelling is 100 amperes (3-wire).',
        ],
        nonExamples: [
          'Applying the 83% dwelling service conductor reduction (310.12) to a commercial retail store or a partial subpanel feeding only half a house.',
          'Installing a residential service disconnect inside a master bathroom closet or behind a locked utility cage.',
        ],
        misconception: 'Many apprentices apply the 83% conductor sizing discount (#2/0 Cu for 200 A) to commercial feeders or subpanels; NEC 310.12 applies ONLY to 120/240 V single-phase dwelling services and feeders carrying the ENTIRE load of an individual dwelling unit.',
        dataRows: [
          ['Dwelling 83% Rule (310.12)', '100 A -> #4 Cu/#2 Al · 200 A -> #2/0 Cu/#4/0 Al (entire dwelling only)', 'Using #2/0 Cu on a 200 A commercial panelboard feeder'],
          ['Emergency Disconnect & SPD', '230.85 outdoor emergency disconnect · 230.67 Type 1/2 SPD on dwellings', 'Omitting exterior disconnect or SPD on new 1-family service'],
          ['Window & Roof Clearances', '3 ft from openable windows (230.9) · 8 ft above flat roof (3 ft steep)', 'Placing open service drop 18 in beside an operable bedroom window'],
        ],
        retrieval: [
          'What copper and aluminum conductor sizes satisfy a 200 A single-family dwelling service under the NEC 310.12 83% rule?',
          'Where must the NEC 230.85 emergency disconnect be installed for a one- or two-family dwelling?',
        ],
        transfer: 'Verify dwelling-only 83% service sizing (200 A = 2/0 Cu or 4/0 Al), outdoor emergency disconnect (230.85), Type 1/2 SPD (230.67), and <=6 grouped disconnects.',
        check: {
          prompt: 'Under NEC 310.12, what minimum copper conductor size is permitted for a 200 A 120/240 V service carrying the entire load of a one-family dwelling?',
          choices: [
            '2/0 AWG',
            '1/0 AWG compact rating',
            '3/0 AWG standard commercial',
            '4/0 AWG aluminum equivalent',
          ],
          answerIndex: 0,
          rationale: 'Under NEC 310.12, a 200 A dwelling service conductor needs 83% of 200 A = 166 A; #2/0 AWG copper (175 A at 75°C) meets this threshold (whereas commercial 200 A needs #3/0 Cu).',
        },
      },
    ],
  },

  // ==================== CHAPTER 3: DOMAIN 3 ====================
  {
    unit: 3,
    title: 'Chapter 3: Overcurrent Protection (Art. 240), Grounding & Bonding (Art. 250) & Pools (Art. 680)',
    summary: 'Apply standard OCPD ratings, small-conductor limits, tap rules, effective fault paths, grounding electrode sizing (250.66), equipment grounding conductors (250.122), subpanel isolation, and pool equipotential bonding.',
    sections: [
      {
        heading: 'Overcurrent Protection (Art. 240): 240.6(A), Next-Size-Up 240.4(B), Small Conductors & Tap Rules',
        keyTerms: ['standard ampere ratings 240.6(A)', 'next size up rule 240.4(B)', 'small conductor rule 240.4(D)', '10-foot and 25-foot tap rules', 'maximum breaker handle height 6 ft 7 in'],
        content: 'NEC Article 240 protects conductors and equipment from overloads and short circuits/ground faults. Memorize standard OCPD ampere ratings in 240.6(A): 15, 20, 25, 30, 35, 40, 45, 50, 60, 70, 80, 90, 100, 110, 125, 150, 175, 200, 225, 250, 300, 350, 400, 450, 500, 600, 700, 800 A (note: there is NO 55 A, 65 A, or 75 A standard breaker!). Under the Next-Size-Up Rule (240.4(B)), when a conductor\'s ampacity does not match a standard rating, you may round UP to the next standard OCPD ONLY if the circuit is 800 A or less, does NOT supply multi-outlet receptacle branch circuits for cord-and-plug portable loads, and the conductor is not part of a tap. Under the Small Conductor Rule (240.4(D)), unless exempted (such as motors/welders), maximum OCPD is strictly 15 A for #14 Cu, 20 A for #12 Cu, and 30 A for #10 Cu—even though 90°C THHN ampacity is higher! Under 240.21(B) Feeder Tap Rules: a 10-foot tap must have ampacity >= computed load AND >= 10% of the feeder OCPD rating (enclosed in raceway), while a 25-foot tap must have ampacity >= one-third (1/3) of the feeder OCPD and terminate in a single OCPD. Finally, under 240.24(A), the center of a breaker handle at its highest position must NOT exceed 6 ft 7 in (2.0 m) above the floor.',
        examples: [
          'A #6 AWG Cu THWN (65 A at 75°C) feeding a single 60 A fixed HVAC unit may be protected by a 70 A breaker under 240.4(B) because 65 A is non-standard and <=800 A.',
          'For a 400 A feeder, a 10-foot enclosed feeder tap must be rated at least 40 A (10% of 400 A) and not less than the calculated load.',
          'For a 300 A feeder, a 25-foot feeder tap must have ampacity at least 100 A (1/3 of 300 A) and terminate in a single breaker or set of fuses <= tap ampacity.',
        ],
        nonExamples: [
          'Rounding up an 850 A conductor to a 1,000 A breaker under 240.4(B) (over 800 A, you MUST round DOWN to 800 A!).',
          'Protecting #12 AWG THHN copper feeding general receptacles with a 25 A breaker because its 75°C rating is 25 A (violates 240.4(D)!).',
        ],
        misconception: 'Candidates frequently apply the Next-Size-Up Rule (240.4(B)) to circuits above 800 A or to multi-outlet receptacle circuits; above 800 A the breaker rating can NEVER exceed conductor ampacity, and multi-outlet receptacle circuits cannot round up.',
        dataRows: [
          ['Small Conductors 240.4(D)', '#14 Cu = 15 A max · #12 Cu = 20 A max · #10 Cu = 30 A max', 'Putting #12 THHN general lighting on a 25 A breaker'],
          ['Next-Size-Up 240.4(B)', 'Permitted <= 800 A (not multi-outlet receptacles); > 800 A round DOWN', 'Rounding up a 900 A feeder to a 1,000 A main breaker'],
          ['Feeder Taps 240.21(B)', '10 ft tap: >= load & >=10% OCPD · 25 ft tap: >=1/3 OCPD + single OCPD', 'Using 10% rule on a 20-foot unprotected feeder tap'],
        ],
        retrieval: [
          'Above what ampere threshold does NEC 240.4(B) prohibit rounding up to the next standard overcurrent device?',
          'What minimum conductor ampacity does a 25-foot feeder tap require when tapped off a 300 A feeder?',
        ],
        transfer: 'Check 240.4(D) for 14/12/10 AWG first, verify <=800 A and non-receptacle eligibility for 240.4(B), and anchor 10 ft = 10% vs. 25 ft = 1/3 for feeder taps.',
        check: {
          prompt: 'Under NEC 240.24(A), what is the maximum permitted height above the floor for the center of a circuit breaker operating grip in its highest position?',
          choices: [
            '6 ft 7 in',
            '6 ft 0 in doorway threshold',
            '7 ft 0 in ceiling clearance',
            '5 ft 6 in reach guideline',
          ],
          answerIndex: 0,
          rationale: 'NEC 240.24(A) (and 404.8(A) for switches) caps the center of the grip of an operating handle at 6 ft 7 in (2.0 m) above the floor or working platform.',
        },
      },
      {
        heading: 'Grounding vs. Bonding Fundamentals (Art. 250): Effective Ground-Fault Path, MBJ & SBJ',
        keyTerms: ['effective ground-fault current path', 'earth is NOT a fault path', 'system grounding 250.4(A)(1)', 'Main Bonding Jumper MBJ', 'System Bonding Jumper SBJ'],
        content: 'NEC 250.4 draws a razor-sharp engineering line between Grounding (connecting to earth) and Bonding (connecting conductive metal parts together). Why do we ground a system to earth (250.4(A)(1))? To limit overvoltages from lightning, line surges, or unintentional contact with higher-voltage lines, and to stabilize voltage to earth during normal operation. Why do we BOND non-current-carrying metal enclosures back to the grounded service conductor via an Effective Ground-Fault Current Path (250.4(A)(5))? To create a PERMANENT, LOW-IMPEDANCE metallic return path capable of carrying massive fault current so the breaker or fuse trips instantaneously! Crucially, NEC 250.4(A)(5) states explicitly: THE EARTH SHALL NOT BE CONSIDERED AS AN EFFECTIVE GROUND-FAULT CURRENT PATH—even a 25-ohm ground rod at 120 V passes only 4.8 A, which will NEVER trip a 20 A breaker! At the service disconnecting means, the Main Bonding Jumper (MBJ) bonds the equipment grounding bus and enclosure to the grounded (neutral) service conductor at ONE point only; in a separately derived system (like a transformer), the System Bonding Jumper (SBJ) performs that identical role.',
        examples: [
          'If a 120 V hot wire faults to an unbonded metal panel linked only to a 25 Ω ground rod, fault current is I = 120 / 25 = 4.8 A—the 20 A breaker stays closed and the cabinet sits live at 120 V!',
          'With a proper EGC and Main Bonding Jumper (total metallic loop impedance ~0.2 Ω), the same 120 V fault produces 600 A, tripping the 20 A breaker magnetically in under 1 cycle.',
          'When sizing an MBJ or SBJ for a single service/transformer, use Table 250.102(C)(1) based on the largest ungrounded service-entrance or derived phase conductor.',
        ],
        nonExamples: [
          'Driving an isolated ground rod at an outdoor light pole and omitting the Equipment Grounding Conductor back to the panelboard.',
          'Installing a second neutral-to-ground bonding screw inside a downstream subpanel (creating parallel objectionable neutral current on metal raceways!).',
        ],
        misconception: 'Many people believe ground rods trip circuit breakers during a short circuit; ground rods stabilize voltage and drain lightning surges, whereas low-impedance metallic BONDING (EGC + MBJ) is what clears ground faults and trips breakers.',
        dataRows: [
          ['Grounding (To Earth)', 'Limits lightning/surge voltages & stabilizes normal voltage to earth', 'Claiming ground rods clear 120 V short-circuit faults'],
          ['Bonding (Metal-to-Metal)', 'Low-impedance fault path back to source to trip OCPD instantly', 'Relying on earth (250.4(A)(5)) as a fault return path'],
          ['MBJ vs. SBJ', 'MBJ = Service disconnect · SBJ = Separately derived system (xfmr)', 'Bonding neutral to ground again inside a downstream subpanel'],
        ],
        retrieval: [
          'Why does NEC 250.4(A)(5) prohibit using the earth as an effective ground-fault current path?',
          'What is the difference in location between a Main Bonding Jumper (MBJ) and a System Bonding Jumper (SBJ)?',
        ],
        transfer: 'Link Earth/Grounding to lightning/voltage stabilization, link Bonding/EGC/MBJ to low-impedance breaker-tripping fault return, and bond neutral-to-ground at the source ONCE.',
        check: {
          prompt: 'If a 120 V ungrounded conductor contacts a metal enclosure grounded solely to a 24-ohm earth rod without an EGC, how much fault current flows?',
          choices: [
            '5 A',
            '20 A breaker threshold current',
            '120 A magnetic trip surge',
            '240 A line-to-line fault',
          ],
          answerIndex: 0,
          rationale: 'By Ohm\'s Law, I = 120 V / 24 ohms = 5 A—far too small to trip even a 15 A or 20 A circuit breaker, proving why earth can never serve as an effective fault path.',
        },
      },
      {
        heading: 'Grounding Electrode System (Art. 250 Part III): Water Pipe 5 ft, Rods 8 ft/25 Ohm, Ufer & Table 250.66',
        keyTerms: ['metal water pipe 10 ft / 5 ft rule', 'ground rod 8 ft and 25 ohms', 'concrete-encased Ufer electrode', 'GEC sizing Table 250.66', '6 AWG sole connection cap'],
        content: 'NEC 250.50 mandates bonding ALL grounding electrodes present at a building into a single Grounding Electrode System: (1) Metal underground water pipe in direct earth contact for >=10 ft (250.52(A)(1))—connection must occur within 5 ft of building entry (250.68(C)(1)) and MUST be supplemented by an additional electrode (250.53(D)(2)); (2) Metal in-ground support structure; (3) Concrete-encased electrode ("Ufer", 250.52(A)(3)): >=20 ft of bare #4 AWG Cu wire OR >=1/2-inch rebar encased in >=2 inches of concrete near the footing bottom; (4) Ground ring (>=20 ft of bare #2 AWG Cu buried >=30 in); and (5) Rod/pipe electrodes (250.52(A)(5)): rods >=8 ft long (>=5/8 in steel or 1/2 in listed) driven fully in soil. Under 250.53(A)(2), a single rod must measure <=25 ohms to earth OR be supplemented by a second rod spaced >=6 ft apart (once two rods are installed, no further testing is needed!). Size the Grounding Electrode Conductor (GEC) from Table 250.66 based on the LARGEST ungrounded service conductor (e.g., #2/0 Cu service -> #4 AWG Cu GEC; #3/0 or #4/0 Cu -> #2 Cu GEC). Crucial Table 250.66 caps (250.66(A)/(B)): a GEC whose SOLE connection is to rod/pipe/plate electrodes never needs to exceed #6 AWG Cu, and a sole connection to a concrete-encased Ufer never needs to exceed #4 AWG Cu!',
        examples: [
          'A 200 A dwelling service using #2/0 AWG Cu requires a #4 AWG Cu GEC to a metal water pipe (Table 250.66), while the supplemental GEC running solely to two 8-ft ground rods may be #6 AWG Cu (250.66(A)).',
          'Because a plastic water meter or PEX replacement can interrupt water-pipe grounding, NEC 250.53(D)(2) always requires a supplemental electrode (like ground rods or Ufer) alongside a metal water pipe.',
          'Under 250.52(B)(1), metal underground GAS piping is strictly PROHIBITED from serving as a grounding electrode.',
        ],
        nonExamples: [
          'Attaching the GEC to an interior cold-water copper pipe 25 feet downstream of where it enters the basement (violates the 5-foot rule of 250.68(C)(1)!).',
          'Driving two 8-foot ground rods only 3 feet apart instead of maintaining the 6-foot minimum spacing (250.53(A)(3)).',
        ],
        misconception: 'Apprentices often confuse Table 250.66 (GEC, sized by service CONDUCTOR size) with Table 250.122 (EGC, sized by OCPD breaker AMPERE rating) and forget the #6 Cu cap for sole-connection ground rods.',
        dataRows: [
          ['Water Pipe & Ufer', 'Water pipe: >=10 ft earth, bond <=5 ft entry + suppl. · Ufer: 20 ft, #4 Cu or 1/2" rebar', 'Using underground metal gas pipe as an electrode (prohibited!)'],
          ['Ground Rods (250.53)', '>=8 ft length; <=25 Ω single rod OR add 2nd rod >=6 ft apart', 'Spacing supplemental ground rods 2 ft apart'],
          ['GEC Table 250.66 Caps', 'Sized by service wire; sole-rod cap = #6 Cu · sole-Ufer cap = #4 Cu', 'Sizing a GEC from Table 250.122 breaker rating'],
        ],
        retrieval: [
          'Within how many feet of building entrance must a GEC connect to an interior metal water pipe under NEC 250.68(C)(1)?',
          'What is the maximum copper GEC size required when connected solely to driven ground rods under NEC 250.66(A)?',
        ],
        transfer: 'Use Table 250.66 (service wire size) for GECs, cap sole-rod at #6 Cu and sole-Ufer at #4 Cu, ban gas pipes as electrodes, and verify 5 ft water entry + 8 ft / 6 ft / 25 Ω rod rules.',
        check: {
          prompt: 'Under NEC 250.66(A), when a copper grounding electrode conductor runs solely to driven ground rods on a 400 A service, what is the largest required wire size?',
          choices: [
            '6 AWG',
            '4 AWG concrete-encased limit',
            '2 AWG standard water pipe',
            '1/0 AWG heavy service tie',
          ],
          answerIndex: 0,
          rationale: 'NEC 250.66(A) stipulates that the portion of a GEC serving as the sole connection to rod, pipe, or plate electrodes is never required to be larger than #6 AWG copper.',
        },
      },
      {
        heading: 'Equipment Grounding Conductors (Table 250.122), Subpanel Isolation & Separately Derived Systems',
        keyTerms: ['EGC sizing Table 250.122', 'proportional EGC upsizing 250.122(B)', 'four-wire subpanel feeder', 'neutral-ground isolation', 'separately derived system 250.30'],
        content: 'Equipment Grounding Conductors (EGCs) connect metal raceways, boxes, and equipment frames back to the source bonding point to clear ground faults. Size wire-type EGCs from Table 250.122 based strictly on the RATING OF THE OVERCURRENT DEVICE protecting the circuit: 15 A -> #14 Cu, 20 A -> #12 Cu, 30–60 A -> #10 Cu, 100 A -> #8 Cu, 200 A -> #6 Cu, 300–400 A -> #4 Cu/#3 Cu (300 A = #4 Cu, 400 A = #3 Cu). Watch the high-frequency NEC 250.122(B) trap: whenever ungrounded conductors are increased in size (for example, to limit voltage drop!), the wire-type EGC MUST be increased proportionally in circular mil area! Inside any subpanel fed by a feeder (250.24(A)(5) & 250.142(B)), install a 4-wire feeder (2 hots, insulated neutral, separate EGC), keep the neutral bar ISOLATED (floating) from the panel enclosure, remove the green bonding screw, and bond the separate equipment grounding bar to the metal can. For a Separately Derived System (Art. 250.30)—such as a 480 V to 208Y/120 V transformer or a generator with a 4-pole switched-neutral transfer switch—establish a fresh System Bonding Jumper and GEC to the nearest building grounding electrode.',
        examples: [
          'A 100 A subpanel feeder uses Table 250.122 -> minimum #8 AWG Cu EGC; a 200 A feeder uses #6 AWG Cu EGC.',
          'Voltage-drop upsize (250.122(B)): if a 20 A circuit upsizes #12 Cu (6,530 CM) to #10 Cu (10,380 CM) for voltage drop (ratio 1.59×), the #12 EGC must also upsize to #10 Cu!',
          'A standby generator with a 3-pole transfer switch (solidly connected neutral) is NOT a separately derived system, so its neutral-to-ground bond MUST be lifted at the generator!',
        ],
        nonExamples: [
          'Leaving the factory green bonding screw tightened in a 100 A garage subpanel (causes load neutral current to flow over EMT conduit and metal water pipes!).',
          'Upsizing a 100 A feeder from #3 Cu to #1 Cu for voltage drop while leaving the EGC at #8 Cu (violates 250.122(B)!).',
        ],
        misconception: 'Many electricians think ALL backup generators are separately derived systems; a generator is separately derived ONLY when its transfer switch switches the grounded (neutral) conductor (4-pole for 3-phase, 3-pole for single-phase 120/240 V).',
        dataRows: [
          ['Table 250.122 Cu EGCs', '15A=#14 · 20A=#12 · 30–60A=#10 · 100A=#8 · 200A=#6 · 300A=#4', 'Using Table 250.66 instead of 250.122 for branch/feeder EGCs'],
          ['Upsize Rule 250.122(B)', 'Upsizing hots for voltage drop -> upsize wire EGC in proportion (CM)', 'Leaving EGC at base table size after upsizing hots for VD'],
          ['Subpanels & Generators', 'Subpanel = 4-wire, floating neutral · Generator = SDS only if neutral switched', 'Bonding neutral to ground inside a subpanel or non-SDS generator'],
        ],
        retrieval: [
          'What copper EGC size does Table 250.122 require for a 60 A feeder, a 100 A feeder, and a 200 A feeder?',
          'When is a standby generator legally classified as a Separately Derived System under NEC 250.30?',
        ],
        transfer: 'Size EGCs by breaker rating in Table 250.122, upsize proportionally for voltage drop (250.122(B)), isolate subpanel neutrals, and check whether the transfer switch switches the neutral.',
        check: {
          prompt: 'Under NEC Table 250.122, what minimum copper equipment grounding conductor size is required for a feeder protected by a 100 A circuit breaker without voltage-drop upsizing?',
          choices: [
            '8 AWG',
            '10 AWG standard sixty-amp',
            '6 AWG two-hundred-amp tier',
            '4 AWG heavy feeder ground',
          ],
          answerIndex: 0,
          rationale: 'NEC Table 250.122 specifies #8 AWG copper (or #6 AWG aluminum) as the minimum wire-type equipment grounding conductor for a circuit protected by a 100 A overcurrent device.',
        },
      },
      {
        heading: 'Piping Bonding (250.104), Intersystem Bonding Termination (250.94) & Pool Bonding (Art. 680)',
        keyTerms: ['interior metal water piping 250.104(A)', 'CSST gas piping bonding', 'Intersystem Bonding Termination 250.94', 'pool equipotential bonding 680.26', '8 AWG solid copper pool grid'],
        content: 'NEC 250.104 protects building occupants from energized interior piping systems. Interior metal water piping systems must be bonded to the service equipment, grounded conductor, or grounding electrode using a jumper sized from Table 250.66 (250.104(A)(1)). Other metal piping (such as gas piping or CSST likely to become energized) must be bonded per 250.104(B)—sized from Table 250.122 based on the circuit likely to energize it (often the furnace/water-heater EGC suffices for black-iron pipe, while manufacturer/code rules for corrugated stainless steel tubing CSST typically require #6 Cu). Under NEC 250.94, every service requires an accessible external Intersystem Bonding Termination (IBT) bar with capacity for at least THREE connections so cable, telecom, and satellite technicians bond cleanly to the building grounding system. Finally, NEC Article 680.26 mandates Equipotential Bonding for permanently installed swimming pools to eliminate voltage gradients (stray shock) around wet decks: connect the conductive pool shell, perimeter surface (3 ft around pool), metallic ladders/rails/lights, underwater metal fittings, and pool pump motors together using a SOLID #8 AWG (or larger) copper conductor—remembering that equipotential bonding does NOT need to run back to the electrical panelboard!',
        examples: [
          'All metallic pool ladders, diving-board mounts, rebar grids, and non-double-insulated pump motors within 5 ft horizontally (or 12 ft vertically) of the water\'s inside wall tie into the #8 AWG solid copper equipotential grid.',
          'Under 680.22(A), every permanently installed dwelling pool requires at least one 125 V 15 A or 20 A GFCI-protected receptacle located between 6 ft and 20 ft from the inside pool wall (never closer than 6 ft!).',
          'Under 680.21(C), ALL pool pump motors (single-phase 120 V or 240 V up to 60 A, cord-connected or hardwired) require Class A GFCI protection.',
        ],
        nonExamples: [
          'Using stranded #12 AWG THHN wire for a swimming pool equipotential bonding loop instead of #8 AWG solid copper (violates 680.26(B)!).',
          'Placing a convenience receptacle 4 feet from a swimming pool edge (must be at least 6 ft away and <=20 ft!).',
        ],
        misconception: 'Many candidates assume the #8 AWG solid copper pool equipotential bonding wire must extend back to the main service panelboard; 680.26 explicitly clarifies it is NOT required to be extended back to any remote panelboard or grounding electrode because its purpose is local equal-potential bonding around the water.',
        dataRows: [
          ['250.104 Piping & 250.94 IBT', 'Water pipe = Table 250.66 · Gas/other = 250.122 · IBT = min 3 terminals', 'Omitting the exterior IBT bar on a new residential service'],
          ['Pool Bonding (680.26)', 'Solid #8 AWG Cu bonding grid + 3 ft perimeter; no return to panel needed', 'Using stranded #10 wire or thinking it must terminate at panel'],
          ['Pool Receptacles & Pumps', 'Convenience GFCI: 6 ft to 20 ft from pool wall · All pool pumps = GFCI', 'Installing a GFCI outlet 5 feet from the pool water edge'],
        ],
        retrieval: [
          'What minimum conductor gauge and stranding does NEC 680.26 mandate for a swimming pool equipotential bonding loop?',
          'How many communication-system bonding terminals must an Intersystem Bonding Termination (IBT) provide under NEC 250.94?',
        ],
        transfer: 'Distinguish 250.104(A) water pipe (Table 250.66) from 250.104(B) other piping (Table 250.122), include a 3-terminal exterior IBT, and lock in #8 solid Cu + 6–20 ft GFCI for pools.',
        check: {
          prompt: 'Under NEC 680.26(B), what minimum copper wire gauge and construction is required for the equipotential bonding loop around a permanently installed swimming pool?',
          choices: [
            '8 AWG solid',
            '10 AWG stranded insulated',
            '12 AWG solid equipment wire',
            '6 AWG flexible braided strap',
          ],
          answerIndex: 0,
          rationale: 'NEC 680.26(B) mandates a solid copper bonding conductor not smaller than #8 AWG (insulated, covered, or bare) to interconnect all required swimming pool metallic parts and perimeter surfaces.',
        },
      },
    ],
  },

  // ==================== CHAPTER 4: DOMAIN 4 ====================
  {
    unit: 4,
    title: 'Chapter 4: Wiring Methods, Ampacity Derating, Box/Conduit Fill, Motors, Transformers & Special Systems',
    summary: 'Master Table 310.16 derating, burial depths, Article 314 box and pull-box sizing, Chapter 9 conduit fill, Article 430 motor circuits, Article 450 transformers, and Hazardous/EV/PV/Emergency rules.',
    sections: [
      {
        heading: 'Wiring Methods & Ampacity (Art. 300–310): Table 310.16, Derating 310.15, Burial 300.5 & Cables',
        keyTerms: ['Table 310.16 ampacity', 'ambient correction 310.15(B)', 'bundling adjustment 310.15(C)', 'burial depths Table 300.5', 'NM-B 60C ampacity limit'],
        content: 'NEC Table 310.16 lists base conductor ampacities for not more than THREE current-carrying conductors in a raceway or cable at 30°C (86°F) ambient. Whenever ambient temperature exceeds 30°C (Table 310.15(B)(1)) OR more than three current-carrying conductors share a raceway/bundle longer than 24 inches (Table 310.15(C)(1): 4–6 wires = 80%, 7–9 = 70%, 10–20 = 50%), multiply the conductor\'s INSULATION temperature rating ampacity (e.g., 90°C column for THHN/XHHW-2!) by BOTH factors—then verify the final derated value does not exceed the 60°C or 75°C terminal limit (110.14(C)). Note that NM-B (Romex, Art. 334) has 90°C internal conductors for derating, yet its final ampacity is strictly capped at the 60°C column (334.80), must be secured within 12 in of boxes and every 4.5 ft, and is prohibited in wet/damp locations! Under Table 300.5, minimum direct-burial cover depths in normal soil (non-driveway) are: Rigid Metal Conduit (RMC/IMC) = 6 in, PVC/nonmetallic raceway = 18 in, Direct-Burial UF cable = 24 in, and a residential 120 V <=20 A GFCI-protected branch circuit = 12 in. Also know NEC 300.4(A): cables passing through wood studs must keep >=1.25 inches from the nearest stud edge or be guarded by a 1/16-inch steel nail plate.',
        examples: [
          'Six current-carrying #12 AWG THHN copper wires (90°C = 30 A) bundled in one EMT conduit at 30°C: 30 A × 0.80 = 24 A, which still satisfies a 20 A circuit (capped at 20 A by 240.4(D))!',
          'Eight current-carrying #10 AWG THHN copper wires (90°C = 40 A) at 40°C ambient (90°C factor = 0.91) and 7–9 bundling (0.70): 40 × 0.91 × 0.70 = 25.48 A (use 25 A max or upsize to #8!).',
          'Under Table 300.5, running a 20 A 120 V GFCI-protected PVC or UF branch circuit to a residential yard post requires only 12 inches of earth cover instead of 18/24 inches.',
        ],
        nonExamples: [
          'Applying 80% bundling derating to the 75°C column of THHN instead of starting from its 90°C insulation rating.',
          'Installing NM-B cable inside underground PVC conduit (the interior of underground raceways is legally a WET location per 300.5(B)!).',
        ],
        misconception: 'Electricians often forget that Equipment Grounding Conductors NEVER count as current-carrying conductors for 310.15(C) bundling, and neutral wires carrying only unbalanced current on 120/240 V or balanced 3-phase linear circuits also do NOT count!',
        dataRows: [
          ['Bundling Table 310.15(C)', '4–6 wires = 80% · 7–9 wires = 70% · 10–20 wires = 50% (start at 90°C!)', 'Counting EGCs or unbalanced 120/240 V neutrals in bundling'],
          ['Burial Table 300.5 (Soil)', 'RMC/IMC = 6 in · 120V/20A GFCI = 12 in · PVC = 18 in · UF = 24 in', 'Pulling NM-B inside underground PVC conduit (wet location!)'],
          ['NM-B & Framing (300.4/334)', 'NM-B final ampacity = 60°C max; staple 12 in box / 4.5 ft; 1.25 in stud', 'Using 75°C ampacity for NM-B cable on final load sizing'],
        ],
        retrieval: [
          'What bundling adjustment factor applies when 8 current-carrying THHN conductors share a 40-foot EMT conduit?',
          'Compare minimum earth burial depths for RMC, PVC, UF cable, and a residential 120 V 20 A GFCI branch circuit under Table 300.5.',
        ],
        transfer: 'Start derating from the 90°C insulation rating (for THHN/XHHW-2/NM-B), exclude EGCs from bundling counts, cap NM-B at 60°C, and anchor the 6-12-18-24 burial ladder.',
        check: {
          prompt: 'Under NEC Table 300.5, what minimum cover depth is required for direct-buried UF cable in normal residential yard soil when NOT protected by a 120 V 20 A GFCI circuit?',
          choices: [
            '24 inches',
            '6 inches rigid metal depth',
            '12 inches protected branch',
            '18 inches nonmetallic pipe',
          ],
          answerIndex: 0,
          rationale: 'NEC Table 300.5 mandates 24 inches minimum earth cover for direct-burial cables (such as UF) in standard soil without the Column 4 residential 120 V / <=20 A GFCI reduction.',
        },
      },
      {
        heading: 'Box Fill Calculations (Art. 314.16) & Pull/Junction Box Sizing (6x / 8x Rules 314.28)',
        keyTerms: ['Table 314.16(B) volumes', 'device yoke double allowance', 'internal clamps and EGCs', '314.28(A)(1) straight pull 8x', '314.28(A)(2) angle/U pull 6x'],
        content: 'NEC 314.16 prevents overstuffing junction and device boxes where heat and damaged insulation cause fires. Memorize Table 314.16(B) volume allowances per conductor unit: #14 AWG = 2.00 in³, #12 AWG = 2.25 in³, #10 AWG = 2.50 in³, #8 AWG = 3.00 in³, #6 AWG = 5.00 in³. Count volume units precisely under 314.16(B)(1)–(5): (1) Each insulated wire entering and spliced/terminated = 1 unit (unbroken pass-through = 1 unit; pigtails originating and staying inside the box = 0 units!), (2) ALL internal cable clamps together = 1 unit total (based on LARGEST wire in box), (3) Each mounting yoke/strap (switch or receptacle) = 2 units (based on largest wire connected to THAT device), (4) Support fittings (fixture studs/hickeys) = 1 unit per type, and (5) Equipment Grounding Conductors: up to 4 EGCs count as 1 unit total (largest EGC), plus 0.25 unit for each EGC beyond four! For Pull and Junction Boxes containing conductors #4 AWG or larger (Art. 314.28): Straight Pulls require length >= 8 × largest trade-size raceway; Angle or U-Pulls require distance from entry wall to opposite wall >= 6 × largest raceway in the row PLUS the sum of all other raceways in that same row, and >= 6 × largest raceway between entries enclosing the SAME conductor.',
        examples: [
          'A box containing two 12/2 NM-B cables (4 insulated #12s), internal clamps (1), one duplex receptacle (2), and two bare #12 EGCs (1) totals 4 + 1 + 2 + 1 = 8 units × 2.25 in³ = 18.0 in³ minimum box volume.',
          'Straight pull box with a single 3-inch conduit entering one side and exiting directly opposite: minimum length = 8 × 3 in = 24 inches (314.28(A)(1)).',
          'Angle pull box with one 3-inch conduit and two 2-inch conduits entering the same wall on one row: minimum distance to opposite wall = (6 × 3) + 2 + 2 = 22 inches (314.28(A)(2)).',
        ],
        nonExamples: [
          'Counting wire pigtails made wholly inside the outlet box as extra 2.25 in³ box-fill conductors (pigtails count as ZERO!).',
          'Multiplying every internal cable clamp separately (4 clamps = 4 units) instead of counting ALL internal clamps together as 1 single volume allowance.',
        ],
        misconception: 'Test takers constantly confuse Straight Pulls (8×) with Angle/U-Pulls (6× + other raceways) or count pigtails in box fill; remember Straight = 8×, Angle/U = 6× + sum, and internal pigtails = 0.',
        dataRows: [
          ['314.16(B) Volumes', '#14 = 2.00 · #12 = 2.25 · #10 = 2.50 · #8 = 3.00 · #6 = 5.00 in³', 'Using 2.00 in³ for #12 AWG conductors'],
          ['314.16 Unit Counts', 'Wires = 1 ea · Pigtails = 0 · All clamps = 1 · Device yoke = 2 · 1–4 EGCs = 1', 'Counting each clamp or each pigtail as 1 full unit'],
          ['314.28 Pull Boxes (#4+)', 'Straight = 8 × largest · Angle/U = (6 × largest) + sum of other conduits in row', 'Swapping 6× and 8× between straight and angle pulls'],
        ],
        retrieval: [
          'How many cubic inches are required for a single-gang box containing 8 #12 AWG box-fill volume allowances?',
          'Calculate the minimum angle-pull box dimension when one 2-inch conduit and one 1-inch conduit enter the same wall on one row.',
        ],
        transfer: 'Tally Wires (1) + Pigtails (0) + Clamps (1 total) + Devices (2/yoke) + EGCs (1 for <=4, +0.25 each extra), multiply by Table 314.16(B), and anchor 8× Straight / 6×+sum Angle.',
        check: {
          prompt: 'Under NEC 314.28(A)(2), what minimum distance is required from the entry wall to the opposite wall of an angle pull box with one 3-inch conduit and one 2-inch conduit on the same row?',
          choices: [
            '20 inches',
            '18 inches single pipe factor',
            '24 inches straight pull rule',
            '26 inches doubled row sum',
          ],
          answerIndex: 0,
          rationale: 'NEC 314.28(A)(2) requires 6 times the largest raceway in the row plus the sum of all other raceways in that row: (6 x 3 in) + 2 in = 18 + 2 = 20 inches.',
        },
      },
      {
        heading: 'Conduit & Raceway Fill (Ch. 9 Tables 1/4/5: 53%/31%/40%, Nipple 60%), Supports & Bending',
        keyTerms: ['Chapter 9 Table 1 53/31/40%', 'conduit nipple 60% rule', 'Chapter 9 Tables 4 and 5', 'EMT support 3 ft and 10 ft', '360-degree bend limit'],
        content: 'NEC Chapter 9 Table 1 limits conductor cross-sectional fill inside conduits and tubing to prevent pulling damage and overheating: 1 conductor = 53% max fill, 2 conductors = 31% max fill (lowest percentage to prevent two-wire jamming!), and 3 or more conductors = 40% max fill. Under Chapter 9 Note 4, a Conduit Nipple not exceeding 24 inches in length between enclosures may be filled up to 60% of its internal cross-sectional area (and bundling derating under 310.15(C) does NOT apply!). For mixed conductor sizes, sum each wire\'s area from Chapter 9 Table 5 (e.g., #12 THHN = 0.0133 in², #10 THHN = 0.0211 in², #8 THHN = 0.0366 in²) and select a raceway whose 40% column in Table 4 meets or exceeds that sum (e.g., 1/2" EMT 40% = 0.122 in², 3/4" EMT 40% = 0.213 in², 1" EMT 40% = 0.346 in²). Know key raceway mechanical rules: maximum total bends between pull points is 360 degrees (four 90° bends), EMT (Art. 358) must be securely fastened within 3 ft of every box and at least every 10 ft thereafter, PVC Schedule 40/80 (Art. 352) requires expansion fittings for thermal movement and closer support (3 ft for 1/2"–1"), and RMC/IMC (Art. 344/342) requires support within 3 ft of boxes and every 10 ft.',
        examples: [
          'How many #12 THHN copper wires (0.0133 in² each) fit in 3/4" EMT (40% area = 0.213 in²)? 0.213 / 0.0133 = 16.01 -> 16 conductors maximum!',
          'Inside a 18-inch 1/2" EMT nipple (60% area = 0.182 in²), you may fit floor(0.182 / 0.0133) = 13 #12 THHN wires without 310.15(C) bundling derating.',
          'A run with three 90° elbows plus one 45° offset plus one 60° kick totals 375°—violating the 360° limit unless a pull box or conduit body is added!',
        ],
        nonExamples: [
          'Rounding UP a conduit fill calculation of 9.85 conductors to 10 wires (Chapter 9 Note 7 allows rounding up ONLY when the decimal is 0.8 or higher for SAME-size calculations? Wait: Note 7 specifically permits rounding UP at >=0.8 for Annex C / same-size counts, yet when sizing raceway area for mixed wires, total wire area must NEVER exceed Table 4\'s 40% area!).',
          'Supporting EMT only every 15 feet or omitting straps within 3 feet of a junction box.',
        ],
        misconception: 'Examinees often guess that 2 conductors allow MORE fill than 3 conductors; actually 2 conductors carry the TIGHTEST fill cap (31%) to prevent side-by-side wire wedging around bends.',
        dataRows: [
          ['Ch. 9 Table 1 Fill Caps', '1 wire = 53% · 2 wires = 31% · 3+ wires = 40% · <=24 in Nipple = 60%', 'Assuming 2 wires allow 40% or 50% fill'],
          ['EMT/RMC/PVC Supports', 'EMT/RMC: <=3 ft of box, every 10 ft · PVC 1/2"–1": <=3 ft box, every 3 ft', 'Spacing 3/4" PVC straps every 10 feet like steel EMT'],
          ['Max Bends (358.26 etc.)', 'Maximum 360° total bends (including offsets) between pull points', 'Installing five 90° bends (450°) before adding a pull box'],
        ],
        retrieval: [
          'Why is the conduit fill percentage for 2 conductors (31%) lower than for 3 or more conductors (40%)?',
          'What maximum length qualifies a short raceway section for the 60% conduit-nipple fill rule under Chapter 9 Note 4?',
        ],
        transfer: 'Anchor 53/31/40% fill + 60% nipple (<=24 in), sum Table 5 wire areas against Table 4 40% area, enforce 360° max bends, and verify 3 ft / 10 ft EMT strapping.',
        check: {
          prompt: 'Under NEC Chapter 9 Table 1 and Note 4, what maximum cross-sectional fill percentage is permitted inside a 20-inch conduit nipple containing six conductors?',
          choices: [
            '60%',
            '31% two-conductor jam cap',
            '40% standard raceway limit',
            '53% single-wire allowance',
          ],
          answerIndex: 0,
          rationale: 'Chapter 9 Note 4 permits conduit or tubing nipples not exceeding 24 inches in length to be filled to 60% of their total cross-sectional area without applying 310.15(C) derating.',
        },
      },
      {
        heading: 'Motors, Motor Controllers & Transformers (Art. 430 & 450: FLC, 125%, 430.52 & 450.3(B))',
        keyTerms: ['Table FLC vs Nameplate FLA', 'motor conductor 125% FLC', 'overload 115% / 125% FLA', 'Table 430.52 SCGF 250%/175%', 'transformer OCPD Table 450.3(B)'],
        content: 'NEC Article 430 governs electric motor circuits using a strict two-source current rule (430.6(A)): ALWAYS use the NEC FLC Tables (430.248 for 1Φ, 430.250 for 3Φ) to size conductors, disconnects, and short-circuit/ground-fault (SCGF) breakers—and use the MOTOR NAMEPLATE FLA exclusively to size thermal OVERLOAD relays (430.32)! Step-by-step motor sizing: (1) Branch-circuit conductors >= 125% of Table FLC (430.22); feeder conductors >= 125% of largest motor FLC + 100% of all other motors (430.24); (2) Overload protection (430.32) <= 125% of Nameplate FLA for motors with Service Factor >= 1.15 or temp rise <= 40°C, and <= 115% of Nameplate FLA for all other motors; (3) Branch-Circuit SCGF OCPD (Table 430.52) for AC squirrel-cage induction motors: Inverse-Time Circuit Breaker <= 250% FLC, Dual-Element Time-Delay Fuse <= 175% FLC, Non-Time-Delay Fuse <= 300% FLC (rounding up to next standard size per 430.52(C)(1) Exc. 1 is allowed!); (4) Motor feeder OCPD <= largest branch SCGF OCPD + sum of other motor FLCs (430.62—round DOWN!). For dry-type Transformers <= 1,000 V (Art. 450, Table 450.3(B)), compute FLA = (kVA × 1,000) / V (1Φ) or (kVA × 1,000) / (1.732 × V) (3Φ); primary-only protection for primary current >= 9 A is max 125% of primary FLA (next standard size UP allowed!).',
        examples: [
          'A 10 HP, 230 V, 3Φ induction motor has Table 430.250 FLC = 28 A and nameplate FLA = 26 A (SF 1.15): Wire >= 28 × 1.25 = 35 A (#8 Cu); Overload <= 26 × 1.25 = 32.5 A; Inverse-Time Breaker <= 28 × 2.50 = 70 A.',
          'Feeder for three 3Φ motors (FLCs 28 A, 14 A, 10 A): Wire >= (28 × 1.25) + 14 + 10 = 59 A; Feeder OCPD <= 70 A (largest branch ITB) + 14 + 10 = 94 A -> round DOWN to 90 A!',
          'A 45 kVA, 480 V to 208Y/120 V 3Φ transformer has primary FLA = 45,000 / (1.732 × 480) = 54.1 A; 125% = 67.7 A -> 70 A max primary-only OCPD (Table 450.3(B)).',
        ],
        nonExamples: [
          'Using the motor nameplate FLA instead of NEC Table 430.250 FLC to size branch-circuit wire and breakers.',
          'Rounding UP a motor feeder OCPD under 430.62 (branch SCGF rounds UP; feeder OCPD must round DOWN!).',
        ],
        misconception: 'Examinees regularly swap Table FLC and Nameplate FLA; remember the one-line rule: "Nameplate ONLY for Overloads (430.32)—Tables for EVERYTHING else (wire, breaker, disconnect)."',
        dataRows: [
          ['Motor Wire & Overload', 'Wire = 125% Table FLC · Overload = 125% (SF>=1.15) or 115% Nameplate FLA', 'Sizing motor wire from nameplate FLA instead of Table FLC'],
          ['Motor SCGF (430.52)', 'ITB = 250% · Dual-Elem Fuse = 175% · Non-TD Fuse = 300% (round UP)', 'Rounding UP motor feeder OCPD (430.62 rounds DOWN!)'],
          ['Transformers (450.3(B))', 'FLA = kVA×1000/(1.732×V) 3Φ; Primary-only >=9 A = 125% (next std UP)', 'Omitting 1.732 when finding three-phase transformer FLA'],
        ],
        retrieval: [
          'Which single motor circuit component is sized from motor nameplate FLA rather than NEC FLC tables?',
          'What maximum percentage of FLC does Table 430.52 assign to an inverse-time circuit breaker vs. a dual-element time-delay fuse?',
        ],
        transfer: 'Split FLC (wire/breaker/disconnect) from Nameplate FLA (overload), anchor 125% wire / 250% ITB / 175% dual-element fuse, and divide 3Φ transformer VA by 1.732 × V.',
        check: {
          prompt: 'Under NEC Table 430.52, what maximum standard inverse-time circuit breaker percentage of Table FLC applies to an AC squirrel-cage induction motor?',
          choices: [
            '250%',
            '125% conductor sizing factor',
            '175% dual-element time-delay',
            '300% non-time-delay fuse tier',
          ],
          answerIndex: 0,
          rationale: 'NEC Table 430.52 sets the maximum rating for an inverse-time circuit breaker protecting an AC induction motor at 250% of Table FLC (with next standard size up permitted).',
        },
      },
      {
        heading: 'Special Occupancies & Equipment (Art. 500–517, 625 EV 125%, 690 Solar PV & 700–702 Emergency)',
        keyTerms: ['Class I II III hazardous locations', 'Division 1 vs Division 2', 'EV charging 125% continuous Art. 625', 'Solar PV 125% x 125% Art. 690', 'Emergency Art. 700 10-second transfer'],
        content: 'Journeyman exams round out code mastery with NEC Chapters 5–7 special systems. Hazardous (Classified) Locations (Art. 500–503) are sorted by hazard material into Class I (flammable gases/vapors—gasoline, propane, Art. 501), Class II (combustible dusts—grain, flour, coal, Art. 502), and Class III (ignitable fibers/flyings—textile mills, sawdust, Art. 503), and by likelihood into Division 1 (hazard present under NORMAL operating conditions) vs. Division 2 (hazard present ONLY under abnormal leaks/ruptures). Class I Div 1 requires threaded RMC/IMC and explosionproof sealing fittings within 18 inches of arcing enclosures! In Healthcare Facilities (Art. 517), patient care spaces require hospital-grade receptacles and redundant grounding (metallic raceway/cable armor PLUS an insulated copper EGC). Electric Vehicle Power Transfer Systems (Art. 625.41/625.42) treat EV chargers strictly as CONTINUOUS loads—size OCPD and conductors at 125% (e.g., 48 A EVSE -> 60 A circuit; 32 A EVSE -> 40 A circuit) with GFCI for receptacle-fed EVSE. Solar PV systems (Art. 690.8) size DC source conductors at 125% of Isc (irradiance) × 125% continuous = 156% Isc, require Rapid Shutdown on buildings (690.12), and allow the 120% Busbar Rule (705.12(B)) when the PV breaker sits at the opposite end from the main breaker. Finally, distinguish Art. 700 Emergency Systems (legally required life safety—transfer within 10 seconds, separate wiring from normal circuits!), Art. 701 Legally Required Standby (<=60 seconds), and Art. 702 Optional Standby (convenience/home backup).',
        examples: [
          'A 48 A Level 2 hardwired EV charger is a continuous load (625.41): 48 A × 1.25 = 60 A minimum circuit breaker and 60 A conductors (#6 Cu THHN or #4 Cu NM-B).',
          'Under the 120% Busbar Rule (705.12(B)(3)(2)), a 200 A main panelboard with a 200 A main breaker permits a maximum backfed solar PV breaker of (200 × 1.20) − 200 = 40 A at the opposite end of the bus!',
          'Gasoline dispenser islands (Art. 514) classify the area within 18 inches above grade around the dispenser as Class I, Division 1/2 requiring boundary seals before leaving the classified zone.',
        ],
        nonExamples: [
          'Connecting a 40 A continuous EV charger to a 40 A circuit breaker (40 A × 1.25 = 50 A minimum required!).',
          'Pulling Art. 700 Emergency exit-lighting conductors inside the same EMT raceway as general commercial branch circuits (violates 700.10(B) wiring separation!).',
        ],
        misconception: 'Candidates frequently confuse Class II (combustible dust like grain elevators) with Class III (ignitable fibers like woodworking/textiles) or mix up the 10-second Emergency transfer (Art. 700) with 60-second Legally Required Standby (Art. 701).',
        dataRows: [
          ['Hazardous (Art. 500)', 'Class I=Gas · Class II=Dust · Class III=Fibers | Div 1=Normal · Div 2=Abnormal', 'Putting grain-elevator dust into Class I instead of Class II'],
          ['EV (625) & Solar PV (690)', 'EVSE = 125% cont (48A->60A) · PV = 156% Isc · 120% Busbar Rule (705.12)', 'Sizing a 48 A EV charger on a 50 A breaker'],
          ['Emergency / Standby', 'Art. 700 Emergency (<=10s, separate raceway) · 701 (<=60s) · 702 Optional', 'Mixing Art. 700 emergency wires with normal branch circuits'],
        ],
        retrieval: [
          'What minimum circuit breaker rating is required for a 48 A continuous Level 2 EV charger under NEC Article 625?',
          'Contrast Class I, Class II, and Class III hazardous locations and Division 1 vs. Division 2.',
        ],
        transfer: 'Map Gas/Dust/Fibers to Classes I/II/III, size EVSE at 125% and PV busbars by 120% opposite-end rule, and keep Art. 700 Emergency <=10s in isolated raceways.',
        check: {
          prompt: 'Under NEC 700.12, within what maximum time must an Article 700 emergency power source restore illumination or life-safety power upon loss of normal supply?',
          choices: [
            '10 seconds',
            '30 seconds commercial delay',
            '60 seconds standby threshold',
            '120 seconds generator warmup',
          ],
          answerIndex: 0,
          rationale: 'NEC 700.12 requires Article 700 Emergency Systems (life-safety egress and fire protection) to supply power within 10 seconds, whereas Article 701 Legally Required Standby allows 60 seconds.',
        },
      },
    ],
  },
];

function buildNecDiagrams() {
  return [
    {
      id: 'nec-diag-01-theory-clearances-safety',
      title: 'Ohm\'s Law, Three-Phase Wye/Delta, Working Clearances (110.26) & NFPA 70E Boundaries',
      chapterId: 'nec-ch-01',
      unitId: 'nec-d1-theory-general',
      caption: 'Visual reference linking DC/AC electrical theory, Wye/Delta √3 ratios, voltage drop formulas, NEC Table 110.26(A)(1) working depths, and NFPA 70E shock/arc-flash safety boundaries.',
      altText: 'Diagram presenting Ohm\'s Law and Watt\'s Power Wheel, Wye and Delta square-root-of-3 formulas, single-phase and three-phase voltage drop equations, NEC 110.26 working space depths (3, 3.5, and 4 feet), and NFPA 70E arc-flash 1.2 cal/cm2 and Class A GFCI 4 to 6 mA rules.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 260" role="img" aria-label="Electrical Theory, Three-Phase Formulas, 110.26 Clearances and NFPA 70E Safety"><rect width="720" height="260" fill="#f8fafc" rx="12"/><text x="360" y="28" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="bold" fill="#0f172a">Electrical Theory, Three-Phase, NEC 110.26 &amp; Workplace Safety</text><rect x="24" y="48" width="326" height="190" rx="10" fill="#eff6ff" stroke="#1d4ed8" stroke-width="2"/><text x="187" y="74" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#1e3a8a">DC/AC Theory &amp; Voltage Drop</text><text x="187" y="100" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#1d4ed8">V = I × R · P = V × I = I²R = V²/R</text><text x="187" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Wye: V_L = 1.732 × V_P · Delta: I_L = 1.732 × I_P</text><text x="187" y="148" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Z = √(R² + (XL − XC)²) · PF = W / VA</text><text x="187" y="174" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#1e3a8a">1Φ VD = 2KIL/CM · 3Φ VD = 1.732KIL/CM</text><text x="187" y="204" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#1e3a8a">Max 3% Branch/Feeder · Max 5% Total (Cu K=12.9, Al K=21.2)</text><rect x="370" y="48" width="326" height="190" rx="10" fill="#fef2f2" stroke="#dc2626" stroke-width="2"/><text x="533" y="74" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#991b1b">NEC 110.26 Clearances &amp; NFPA 70E</text><text x="533" y="100" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Width: &gt;=30 in · Headroom: &gt;=6.5 ft · 90° Door</text><text x="533" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#b91c1c">151–600V Depth: C1=3ft · C2=3.5ft · C3=4ft</text><text x="533" y="148" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">110.14(C): &lt;=100A = 60°C (75°C marked) · &gt;100A = 75°C</text><text x="533" y="174" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Arc-Flash Boundary: 1.2 cal/cm² · Live-Dead-Live</text><text x="533" y="204" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#7f1d1d">Class A GFCI Personnel Trip: 4–6 mA (Line-to-Ground)</text></svg>',
    },
    {
      id: 'nec-diag-02-circuits-loads-services',
      title: 'Dwelling Branch Circuits (Art. 210), Load Calculations (Art. 220) & Services (Art. 230)',
      chapterId: 'nec-ch-02',
      unitId: 'nec-d2-circuits-services-loads',
      caption: 'Visual decision guide summarizing dwelling 6/12 ft & 2/4 ft receptacle spacing, 125% continuous load sizing, Standard vs. Optional Article 220 demand factors, and 10/12/18 ft overhead clearances.',
      altText: 'Diagram displaying dwelling branch circuit spacing (6/12 ft walls, 2/4 ft kitchen counters), two 20A small-appliance and laundry/bath/garage circuits, 125% continuous load rule, Article 220 Standard (3 VA/sq ft, 35% demand, 8 kW range) vs Optional (10k at 100%, 40% remainder), 10/12/18 ft clearances, and 83% dwelling service sizing.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 260" role="img" aria-label="Dwelling Branch Circuits, Load Calculations and Service Rules"><rect width="720" height="260" fill="#f8fafc" rx="12"/><text x="360" y="28" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="bold" fill="#0f172a">Branch Circuits (210), Dwelling Loads (220) &amp; Services (230)</text><rect x="24" y="48" width="326" height="190" rx="10" fill="#ecfdf5" stroke="#047857" stroke-width="2"/><text x="187" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#064e3b">Art. 210 Branch Circuits &amp; MWBC</text><text x="187" y="100" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#047857">Walls: 6/12 ft (&gt;=2 ft) · Counters: 2/4 ft (&gt;=12 in)</text><text x="187" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">20A Circuits: 2 Small-Appl · 1 Laundry · 1 Bath · 1 Garage</text><text x="187" y="148" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Continuous (&gt;=3h): Size OCPD &amp; Wire at 125%</text><text x="187" y="172" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">MWBC (210.4): Handle Tie + Pigtailed Neutral</text><text x="187" y="202" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#064e3b">GFCI (210.8): All Basements/Wet · AFCI (210.12): Habitable</text><rect x="370" y="48" width="326" height="190" rx="10" fill="#fefce8" stroke="#a16207" stroke-width="2"/><text x="533" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#713f12">Art. 220 Loads &amp; Art. 225/230 Services</text><text x="533" y="100" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Std Lighting: 3 VA/sqft + SA/Ldry -&gt; 3k@100%, 35%</text><text x="533" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Range: 8kW (&lt;=12kW) · Dryer: 5kVA · 4+ Appl: 75%</text><text x="533" y="148" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#854d0e">Optional (220.82): 10kVA @ 100% + Remainder @ 40%</text><text x="533" y="172" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Overhead Clearances: 10 ft Ped · 12 ft Drive · 18 ft Road</text><text x="533" y="202" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#713f12">Dwelling 200A (83%): 2/0 Cu · Outdoor 230.85 + 230.67 SPD</text></svg>',
    },
    {
      id: 'nec-diag-03-ocpd-grounding-bonding',
      title: 'Overcurrent Protection (Art. 240), Grounding/Bonding (Art. 250) & Pool Grid (Art. 680)',
      chapterId: 'nec-ch-03',
      unitId: 'nec-d3-ocpd-grounding-bonding',
      caption: 'Visual architecture distinguishing Grounding (to earth) from Bonding (low-impedance fault path), Table 250.66 GEC vs. Table 250.122 EGC sizing, small-conductor limits, and #8 solid pool bonding.',
      altText: 'Diagram detailing Article 240 small conductor limits (14 AWG 15A, 12 AWG 20A, 10 AWG 30A), 10-foot 10% and 25-foot one-third tap rules, Grounding vs Bonding architecture, Table 250.66 GEC with #6 Cu sole-rod cap, Table 250.122 EGC sizing, subpanel floating neutral, and #8 solid Cu pool bonding.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 260" role="img" aria-label="Overcurrent Protection, Grounding, Bonding and Swimming Pool Grid"><rect width="720" height="260" fill="#f8fafc" rx="12"/><text x="360" y="28" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="bold" fill="#0f172a">OCPD (Art. 240), Grounding &amp; Bonding (Art. 250) &amp; Pools (680)</text><rect x="24" y="48" width="326" height="190" rx="10" fill="#fff7ed" stroke="#c2410c" stroke-width="2"/><text x="187" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#7c2d12">Art. 240 Overcurrent &amp; Taps</text><text x="187" y="100" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#9a3412">240.4(D): #14=15A · #12=20A · #10=30A Max</text><text x="187" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">240.4(B) Next-Size-Up: &lt;=800A Only (&gt;800A Down)</text><text x="187" y="148" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">10 ft Tap: &gt;=10% OCPD · 25 ft Tap: &gt;=1/3 OCPD</text><text x="187" y="172" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Max Breaker Handle Height: 6 ft 7 in (240.24)</text><text x="187" y="202" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#7c2d12">Earth is NEVER an Effective Ground-Fault Current Path!</text><rect x="370" y="48" width="326" height="190" rx="10" fill="#eef2ff" stroke="#4338ca" stroke-width="2"/><text x="533" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#312e81">Art. 250 Grounding/Bonding &amp; Art. 680</text><text x="533" y="100" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#4338ca">GEC (250.66): By Service Wire · Sole Rod Max #6 Cu</text><text x="533" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Rods: 8 ft · &lt;=25 Ω or 2 Rods &gt;=6 ft · Water &lt;=5 ft</text><text x="533" y="148" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#4338ca">EGC (250.122): By OCPD (60A=#10, 100A=#8, 200A=#6)</text><text x="533" y="172" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Subpanel: 4-Wire + Floating Neutral · 250.94 IBT (3+)</text><text x="533" y="202" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#312e81">Pool Bonding (680.26): #8 Solid Cu · GFCI 6–20 ft</text></svg>',
    },
    {
      id: 'nec-diag-04-wiring-fill-motors',
      title: 'Ampacity Derating, Box/Conduit Fill, Motors (Art. 430), Transformers (450) & Special Systems',
      chapterId: 'nec-ch-04',
      unitId: 'nec-d4-wiring-motors-special',
      caption: 'Visual operations matrix pairing 310.15 bundling/burial depths, 314.16 box fill & 314.28 pull boxes, Ch. 9 conduit fill, Art. 430 motor sizing, and EV/PV/Hazardous rules.',
      altText: 'Diagram listing 310.15 bundling factors (80%, 70%, 50%), Table 300.5 burial depths (6, 12, 18, 24 inches), 314.16 box fill volumes and 8x straight / 6x angle pull boxes, Chapter 9 53/31/40% and 60% nipple conduit fill, Article 430 motor 125% wire and 250% breaker rules, and EV 125% / PV 120% / Art. 700 10-second rules.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 260" role="img" aria-label="Wiring Methods, Box and Conduit Fill, Motors, Transformers and Special Systems"><rect width="720" height="260" fill="#f8fafc" rx="12"/><text x="360" y="28" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="bold" fill="#0f172a">Wiring, Box &amp; Conduit Fill, Motors (430) &amp; Special Systems</text><rect x="24" y="48" width="326" height="190" rx="10" fill="#ecfdf5" stroke="#047857" stroke-width="2"/><text x="187" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#064e3b">Derating, Burial, Box &amp; Conduit Fill</text><text x="187" y="100" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Bundling: 4–6=80% · 7–9=70% · 10–20=50% (90°C start)</text><text x="187" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Burial (300.5): RMC 6" · GFCI 12" · PVC 18" · UF 24"</text><text x="187" y="148" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#047857">Box Fill: #14=2.0 · #12=2.25 · #10=2.5 in³ (Dev=2)</text><text x="187" y="172" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Pull Box (314.28): Straight=8× · Angle/U=6× + Others</text><text x="187" y="202" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#064e3b">Conduit Fill: 1=53% · 2=31% · 3+=40% · Nipple(&lt;=24")=60%</text><rect x="370" y="48" width="326" height="190" rx="10" fill="#f5f3ff" stroke="#6d28d9" stroke-width="2"/><text x="533" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#4c1d95">Motors, Transformers &amp; Special (500–702)</text><text x="533" y="100" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#5b21b6">Motor Wire: 125% Table FLC · Overload: 115/125% NP</text><text x="533" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Motor SCGF: ITB 250% · Dual-Elem 175% · Non-TD 300%</text><text x="533" y="148" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Xfmr 3Φ FLA: (kVA×1000)/(1.732×V) · Pri Only: 125%</text><text x="533" y="172" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Class I=Gas · II=Dust · III=Fibers | EV=125% · PV=156%</text><text x="533" y="202" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#4c1d95">Art. 700 Emergency: &lt;=10s Transfer &amp; Separate Wiring</text></svg>',
    },
  ];
}

module.exports = { NEC_CHAPTER_SPECS, buildNecDiagrams };
