// STEM Lab — Gizmos-Style NGSS/CCSS Student Exploration Sheets (56 Labs, Grades 3–12)
// & Maine/NGSS STEM Investigation Cases (6 Role-Play Cases).
// Zero AI, zero accounts, zero network (connect-src 'none').
// Every sheet and case maps to a real AlloFlow STEM Lab simulation and exports:
//   1. Zero-script Printable Paper Packet + Detached Teacher Answer Key / Rubric (.html, script-src 'none')
//   2. Self-contained Offline-Fillable Interactive HTML (.html, SHA-256 CSP, connect-src 'none',
//      5-question auto-graded Assessment Check exporting 24-column alloflow-packet-result/1 CSV
//      with std:NGSS.<CODE> or std:CCSS.<CODE> tags for Add up results).
(function (root) {
  'use strict';

  var VERSION = 2;

  function escHtml(v) {
    return String(v == null ? '' : v)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function safeJsonForScript(obj) {
    return JSON.stringify(obj)
      .replace(/</g, '\\u003c')
      .replace(/>/g, '\\u003e')
      .replace(/&/g, '\\u0026')
      .replace(/\u2028/g, '\\u2028')
      .replace(/\u2029/g, '\\u2029');
  }

  function utf8Bytes(str) {
    if (typeof TextEncoder === 'function') return new TextEncoder().encode(String(str || ''));
    var s = unescape(encodeURIComponent(String(str || '')));
    var out = new Uint8Array(s.length);
    for (var i = 0; i < s.length; i++) out[i] = s.charCodeAt(i);
    return out;
  }

  function slugify(text) {
    return String(text || 'exploration-sheet').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 48) || 'exploration-sheet';
  }

  function makeSheet(def) {
    var system = def.ccss ? 'CCSS' : (def.iste ? 'ISTE' : 'NGSS');
    var code = def.ccss || def.iste || def.ngss || '';
    var vocabDefs = Array.isArray(def.vocabDefinitions) ? def.vocabDefinitions : [];
    var vocabTerms = Array.isArray(def.vocabulary) && def.vocabulary.length
      ? def.vocabulary
      : vocabDefs.map(function (v) { return v.term; });
    return {
      id: def.id,
      title: def.title,
      gradeBand: def.gradeBand, // '3-5' | '6-8' | '9-12'
      domain: def.domain,       // 'Physical Science' | 'Life Science' | 'Earth & Space Science' | 'Engineering Design' | 'Mathematics' | 'AI & Media Literacy'
      standardSystem: system,
      standardCode: code,
      standardTag: system + '.' + code,
      standardLabel: system + ' ' + code,
      standardTitle: def.standardTitle || def.ngssTitle || '',
      ngss: def.ngss || '',
      ccss: def.ccss || '',
      iste: def.iste || '',
      ngssTitle: def.ngssTitle || def.standardTitle || '',
      simKey: def.simKey,
      simFile: def.simFile || ('stem_lab/' + 'stem_tool_' + def.simKey + '.j' + 's'),
      simName: def.simName,
      vocabulary: vocabTerms,
      vocabDefinitions: vocabDefs,
      priorKnowledge: def.priorKnowledge,
      warmUp: def.warmUp,
      activityA: def.activityA,
      activityB: def.activityB,
      cerPrompt: def.cerPrompt,
      teacherNotes: def.teacherNotes,
      assessment: def.assessment
    };
  }

  function makeCase(def) {
    var code = def.ngss || '';
    var vocabDefs = Array.isArray(def.vocabDefinitions) ? def.vocabDefinitions : [];
    var vocabTerms = vocabDefs.map(function (v) { return v.term; });
    return {
      id: def.id,
      title: def.title,
      role: def.role,
      location: def.location,
      gradeBand: def.gradeBand,
      domain: def.domain,
      standardSystem: 'NGSS',
      ngss: code,
      standardCode: code,
      standardTag: 'NGSS.' + code,
      standardLabel: 'NGSS ' + code,
      ngssTitle: def.ngssTitle || '',
      simKey: def.simKey,
      simFile: def.simFile || ('stem_lab/' + 'stem_tool_' + def.simKey + '.j' + 's'),
      simName: def.simName,
      briefing: def.briefing,
      vocabulary: vocabTerms,
      vocabDefinitions: vocabDefs,
      evidenceLog: def.evidenceLog,
      hypotheses: def.hypotheses,
      cerReport: def.cerReport,
      teacherNotes: def.teacherNotes,
      assessment: def.assessment
    };
  }

  var SHEETS = [
    // =========================================================================
    // GRADES 3–5 ELEMENTARY (16 SHEETS: 4 Phys, 4 Life, 4 Earth/Space, 4 Math)
    // =========================================================================
    makeSheet({
      id: 'ngss-circuit-series-parallel',
      title: 'Series & Parallel Circuits: Energy Transfer',
      gradeBand: '3-5',
      domain: 'Physical Science',
      ngss: '4-PS3-2',
      ngssTitle: 'Energy Transfer by Electric Currents',
      simKey: 'circuit',
      simName: 'Circuit Lab',
      vocabDefinitions: [
        { term: 'closed circuit', def: 'A complete, unbroken loop of conductive wire allowing electric current to flow.' },
        { term: 'open switch', def: 'A break or air gap in a circuit that stops electric current from moving.' },
        { term: 'series loop', def: 'A circuit arranged in a single path so all current passes through every component in turn.' },
        { term: 'parallel branch', def: 'A circuit with two or more separate loops so each bulb connects independently to the battery.' },
        { term: 'electric current', def: 'The steady flow of electric charge through wires, measured in amperes (A).' }
      ],
      priorKnowledge: [
        'What happens to a flashlight bulb when the switch is turned off? Why?',
        'If two string-light bulbs are wired in one single loop and one bulb is unscrewed, predict what happens to the second bulb.'
      ],
      warmUp: {
        title: 'Simulation Warm-Up: Lighting One Bulb',
        setup: 'Open Circuit Lab and connect a 6 V battery, Switch A, and Bulb 1 (3 Ω) in a single loop.',
        prompts: [
          'Toggle Switch A closed. What visual and numeric readouts change when the circuit closes?',
          'Slide the battery voltage from 3 V to 9 V. How does bulb brightness respond?'
        ]
      },
      activityA: {
        title: 'Activity A: Testing a Series Loop',
        setup: 'Connect a 6 V battery in series with Switch A, Bulb 1 (3 Ω), and Bulb 2 (3 Ω).',
        tableHeaders: ['Trial', 'Switch A State', 'Bulbs Lit', 'Total Current (A)'],
        tableRows: ['1 (Switch Open)', '2 (Switch Closed, 2 Bulbs)', '3 (Remove Bulb 2 / Break Loop)'],
        analysis: [
          'What must be true about the wire path for electrical energy to transfer to the bulbs?',
          'How does current change when you add a second bulb in the same series loop?'
        ]
      },
      activityB: {
        title: 'Activity B: Comparing Parallel Branches',
        setup: 'Switch to a Parallel layout with a 6 V battery, a Main Switch, and two independent bulb branches (Branch 1 and Branch 2).',
        tableHeaders: ['Trial', 'Branch 1 Switch', 'Branch 2 Switch', 'Bulbs Lit & Brightness'],
        tableRows: ['1 (Main + Branch 1 Closed)', '2 (Main + Both Closed)', '3 (Main Closed, Open Branch 1)'],
        analysis: [
          'Why did Bulb 2 stay lit when Branch 1 was opened?',
          'Why are classroom ceiling lights wired in parallel rather than series?'
        ]
      },
      cerPrompt: 'Write a Claim-Evidence-Reasoning (CER) statement explaining how circuit layout affects electrical energy transfer when one bulb stops working.',
      teacherNotes: 'Expected trend: Series current drops when more bulbs share one path and breaks completely if opened; parallel branches receive full battery voltage independently.',
      assessment: [
        { q: 'What is required for an electric current to light a bulb in a simple circuit?', choices: ['A complete closed conducting loop from battery through bulb and back', 'Only one wire touching the positive end of the battery', 'Plastic tape connecting the switch to the glass bulb', 'An open switch that leaves a wide air gap in the wire'], a: 0, exp: 'Electric current only flows continuously when charges have a complete closed conducting path.' },
        { q: 'In a series circuit with two bulbs, one bulb burns out and opens its filament. What happens to the other bulb?', choices: ['It glows twice as bright right away', 'It goes out because the single path is broken', 'It stays at the exact same brightness', 'It flashes on and off every second'], a: 1, exp: 'A series circuit has only one loop, so a break anywhere stops current throughout the loop.' },
        { q: 'In a parallel circuit with two branches, opening Branch 1 switch causes Branch 2 bulb to:', choices: ['Turn off immediately with zero flow', 'Burn out from excessive resistance', 'Stay lit because Branch 2 still forms a closed loop with the battery', 'Reverse the direction of light output'], a: 2, exp: 'Each parallel branch provides its own independent conducting path back to the power source.' },
        { q: 'Which energy transformation occurs inside a glowing light bulb connected to a battery?', choices: ['Sound energy transforms into battery mass', 'Thermal energy disappears from the wires', 'Gravity transforms into magnetic poles', 'Electrical energy transforms into light and thermal energy'], a: 3, exp: 'Electric current transfers energy that the bulb converts into visible light and heat.' },
        { q: 'Why do homes wire wall outlets in parallel instead of one single series loop?', choices: ['So unplugging one lamp does not turn off every other appliance in the room', 'Because parallel wiring uses zero copper wire', 'So every appliance shares only half the wall voltage', 'To prevent wall switches from controlling lights'], a: 0, exp: 'Parallel wiring keeps every outlet independently powered even when other devices are switched off.' }
      ]
    }),
    makeSheet({
      id: 'ngss-water-cycle-phase',
      title: 'Solar Energy & the Water Cycle',
      gradeBand: '3-5',
      domain: 'Earth & Space Science',
      ngss: '5-ESS2-1',
      ngssTitle: 'Earth Systems Interactions (Hydrosphere & Atmosphere)',
      simKey: 'watercycle',
      simName: 'Water Cycle Lab',
      vocabDefinitions: [
        { term: 'evaporation', def: 'The phase change in which liquid surface water absorbs heat and becomes water vapor gas.' },
        { term: 'condensation', def: 'The cooling process in which water vapor turns back into tiny liquid cloud droplets.' },
        { term: 'precipitation', def: 'Liquid rain or frozen snow falling from clouds to Earth under the pull of gravity.' },
        { term: 'runoff', def: 'Surface water flowing downhill over land toward streams, rivers, and the ocean.' },
        { term: 'infiltration', def: 'Water soaking downward through soil and porous rock into underground aquifers.' }
      ],
      priorKnowledge: [
        'Where does the water in a sidewalk puddle go on a sunny afternoon?',
        'Why do water droplets form on the outside of a cold glass of ice water?'
      ],
      warmUp: {
        title: 'Simulation Warm-Up: Following a Water Droplet',
        setup: 'Open Water Cycle Lab and watch the animated path of water moving from ocean to cloud to mountain slope.',
        prompts: [
          'Name two arrows in the scene where water moves upward and two arrows where water moves downward.',
          'Which control in the lab changes how fast liquid water enters the air?'
        ]
      },
      activityA: {
        title: 'Activity A: Solar Heating & Evaporation Rate',
        setup: 'Test low, medium, and high solar intensity over ocean and lake surfaces.',
        tableHeaders: ['Solar Intensity', 'Surface Temp (°C)', 'Evaporation Rate', 'Cloud Cover (%)'],
        tableRows: ['1 (Low / Overcast)', '2 (Moderate Sun)', '3 (High Summer Sun)'],
        analysis: [
          'How does increasing solar energy change the rate of evaporation from surface water?',
          'What happens to water vapor as warm moist air rises into cooler upper altitudes?'
        ]
      },
      activityB: {
        title: 'Activity B: Mountain Elevation, Precipitation & Runoff',
        setup: 'Adjust wind direction toward the coastal mountain slope and observe condensation, precipitation, and groundwater infiltration.',
        tableHeaders: ['Trial Setting', 'Precipitation Type', 'Surface Runoff', 'Groundwater Storage'],
        tableRows: ['1 (Warm Air, Gentle Slope)', '2 (Cold Peak, High Humidity)', '3 (Paved Urban vs Forest Soil)'],
        analysis: [
          'How does gravity drive water back from clouds and mountain slopes to oceans?',
          'Compare infiltration in forested soil versus paved city surfaces.'
        ]
      },
      cerPrompt: 'Use Claim-Evidence-Reasoning to explain the two main drivers (solar energy and gravity) that keep water cycling between the hydrosphere and atmosphere.',
      teacherNotes: 'Key takeaway: Solar thermal energy drives upward evaporation/transpiration; cooling causes condensation; gravity pulls precipitation, runoff, and infiltration downward.',
      assessment: [
        { q: 'Which energy source primarily drives evaporation of ocean water into the atmosphere?', choices: ['Earthquakes shaking the deep seafloor', 'Solar energy from the Sun warming surface water', 'Moonlight reflecting off high cirrus clouds', 'Windmill blades spinning in mountain valleys'], a: 1, exp: 'Thermal energy from sunlight warms surface water molecules enough to escape as water vapor.' },
        { q: 'When rising water vapor cools high in the atmosphere and forms tiny liquid droplets, this process is called:', choices: ['Condensation', 'Erosion', 'Melting', 'Infiltration'], a: 0, exp: 'Cooling water vapor loses thermal energy and condenses into liquid droplets that form clouds.' },
        { q: 'Which force pulls rain, snow, and downhill river runoff back toward sea level?', choices: ['Static friction', 'Magnetism', 'Gravity', 'Solar wind'], a: 2, exp: 'Gravity pulls condensed droplets downward as precipitation and moves water downhill as runoff.' },
        { q: 'Compared with a paved parking lot, a forest floor with porous soil causes:', choices: ['Zero water absorption and rapid street flooding', 'Higher ocean salinity near the mountain peak', 'No condensation inside passing storm clouds', 'More groundwater infiltration and slower surface runoff'], a: 3, exp: 'Roots and porous soil slow flowing water so more soaks into underground aquifers.' },
        { q: 'Which Earth spheres interact directly when warm ocean water evaporates into moist air?', choices: ['Hydrosphere and atmosphere', 'Lithosphere and solid inner core', 'Exosphere and deep mantle only', 'Magnetosphere and granite bedrock'], a: 0, exp: 'Liquid ocean water (hydrosphere) moves into gaseous air (atmosphere) during evaporation.' }
      ]
    }),
    makeSheet({
      id: 'ngss-food-web-ecosystem',
      title: 'Matter Cycling & Energy Flow in Food Webs',
      gradeBand: '3-5',
      domain: 'Life Science',
      ngss: '5-LS2-1',
      ngssTitle: 'Movement of Matter Among Plants, Animals, and Decomposers',
      simKey: 'ecosystem',
      simName: 'Ecosystem Lab',
      vocabDefinitions: [
        { term: 'producer', def: 'A plant or alga that captures sunlight to build its own food molecules.' },
        { term: 'consumer', def: 'An animal that obtains matter and energy by eating producers or other animals.' },
        { term: 'decomposer', def: 'A fungus or bacterium that breaks down dead organisms and returns nutrients to soil.' },
        { term: 'carrying capacity', def: 'The largest population an ecosystem can support given available food, water, and shelter.' }
      ],
      priorKnowledge: [
        'Where do plants get most of the material they need to grow heavier stems and leaves?',
        'What might happen to rabbit populations if all predators disappeared from a meadow?'
      ],
      warmUp: {
        title: 'Simulation Warm-Up: Reading Population Curves',
        setup: 'Open Ecosystem Lab and press Play for 3 simulated months with default meadow settings.',
        prompts: [
          'Which species starts with the largest population count on the graph, and why?',
          'Pause the simulation and hover over one arrow in the food web. What does the arrow direction show?'
        ]
      },
      activityA: {
        title: 'Activity A: Balanced Meadow Food Web',
        setup: 'Run a 12-month baseline simulation with grasses (producers), rabbits (primary consumers), foxes (secondary consumers), and fungi/bacteria (decomposers).',
        tableHeaders: ['Season / Month', 'Producers', 'Primary Consumers', 'Secondary Consumers'],
        tableRows: ['Month 1 (Start)', 'Month 6 (Mid-Year)', 'Month 12 (End)'],
        analysis: [
          'Why is the producer population always larger than the predator population in a stable web?',
          'How do decomposers return nutrients from dead organisms back to soil producers?'
        ]
      },
      activityB: {
        title: 'Activity B: Ecosystem Disturbance Test',
        setup: 'Remove half the predators OR trigger a drought that halves sunlight/water for producers, then record population shifts.',
        tableHeaders: ['Disturbance Scenario', 'Immediate Effect (Mo 3)', 'Ripple Effect (Mo 9)', 'Recovery Needed'],
        tableRows: ['1 (Predators Removed)', '2 (Drought Reduces Plants)', '3 (Decomposers Reduced)'],
        analysis: [
          'Why did removing predators eventually cause plant populations to drop?',
          'What evidence shows that every organism in the web depends indirectly on sunlight?'
        ]
      },
      cerPrompt: 'Write a CER argument explaining how a change in one population (producers, consumers, or decomposers) ripples through the entire food web.',
      teacherNotes: 'Students should observe trophic cascades: removing predators leads to herbivore overgrazing and plant crash; removing decomposers stalls soil nutrient recycling.',
      assessment: [
        { q: 'Which group converts sunlight, air, and water into food energy that enters a food web?', choices: ['Top carnivores such as hawks and foxes', 'Rocks and mineral sand grains', 'Producers such as plants and algae', 'Fungi growing in complete darkness'], a: 2, exp: 'Producers use photosynthesis to capture solar energy and store it in food molecules.' },
        { q: 'What essential role do decomposers (fungi and bacteria) play in an ecosystem?', choices: ['Breaking down dead matter and returning nutrients to the soil for plants', 'Hunting live predators for daytime energy', 'Creating direct sunlight underground for roots', 'Stopping all water evaporation from meadows'], a: 0, exp: 'Decomposers recycle matter from dead organisms back into mineral nutrients usable by producers.' },
        { q: 'If all foxes are removed from a meadow, what is the most likely sequence of events?', choices: ['Grass immediately turns into predator burrows', 'Rabbits increase rapidly, overeat grass, and later decline from food shortage', 'Rabbits disappear the very next morning', 'Sunlight stops reaching the meadow leaves'], a: 1, exp: 'Without predation, primary consumers surge until they deplete the producers supporting them.' },
        { q: 'In a food web diagram, an arrow pointing from Grass to Rabbit means:', choices: ['The grass catches and eats the rabbit', 'The rabbit delivers sunlight to the grass', 'Both organisms live in separate food webs', 'Matter and energy flow from the grass into the rabbit when eaten'], a: 3, exp: 'Food web arrows always point in the direction that matter and energy move.' },
        { q: 'Why do ecosystems support far fewer top predators than producers?', choices: ['Predators refuse to eat available prey', 'Most energy at each level is used for life processes and lost as heat', 'Plants weigh less than predators in total biomass', 'Decomposers block energy from reaching plants'], a: 1, exp: 'Only a small fraction of energy transfers from one trophic level to the next.' }
      ]
    }),
    makeSheet({
      id: 'ngss-magnetism-poles',
      title: 'Magnetic Fields, Poles & Distance',
      gradeBand: '3-5',
      domain: 'Physical Science',
      ngss: '3-PS2-3',
      ngssTitle: 'Cause and Effect of Magnetic Interactions',
      simKey: 'magnetism',
      simName: 'Magnetism Lab',
      vocabDefinitions: [
        { term: 'magnetic pole', def: 'One of the two ends (North or South) of a magnet where magnetic force is strongest.' },
        { term: 'attract', def: 'To pull two objects closer together, as opposite magnetic poles (N and S) do.' },
        { term: 'repel', def: 'To push two objects apart, as like magnetic poles (N–N or S–S) do.' },
        { term: 'magnetic field', def: 'The invisible region around a magnet where magnetic forces act on other magnets or iron.' }
      ],
      priorKnowledge: [
        'Can two magnets push or pull each other without touching? Give an example.',
        'What happens when you try to push the north ends of two bar magnets together?'
      ],
      warmUp: {
        title: 'Simulation Warm-Up: Mapping Field Lines',
        setup: 'Open Magnetism Lab and place a single bar magnet in the center with field compasses switched on.',
        prompts: [
          'Where around the bar magnet are the compass arrows pointing most strongly?',
          'Flip the magnet 180 degrees. How do the surrounding compass needles respond?'
        ]
      },
      activityA: {
        title: 'Activity A: Pole Orientation & Non-Contact Force',
        setup: 'Place two bar magnets along a line with compass needles visible around them.',
        tableHeaders: ['Facing Poles', 'Force Direction (Attract/Repel)', 'Compass Alignment', 'Touch Required?'],
        tableRows: ['1 (North facing South)', '2 (North facing North)', '3 (South facing South)'],
        analysis: [
          'What rule predicts whether two magnet ends will attract or repel?',
          'How do compass needles reveal an invisible magnetic field around a magnet?'
        ]
      },
      activityB: {
        title: 'Activity B: Distance vs. Magnetic Force Strength',
        setup: 'Measure the force sensor readout as you move two attracting magnets apart at 2 cm, 4 cm, and 8 cm.',
        tableHeaders: ['Separation Distance', 'Measured Force', 'Change from Previous Trial', 'Object Tested'],
        tableRows: ['1 (2 cm — Close)', '2 (4 cm — Medium)', '3 (8 cm — Far)'],
        analysis: [
          'How does increasing the distance between two magnets affect the strength of the pull?',
          'Test iron, aluminum, and wood: which materials interact strongly with a magnet?'
        ]
      },
      cerPrompt: 'Write a CER explanation describing how both pole orientation and distance determine the magnetic force between two objects.',
      teacherNotes: 'Students should observe opposite poles attract, like poles repel, magnetic force acts at a distance through air/paper, and strength drops steeply as distance increases.',
      assessment: [
        { q: 'What happens when the South pole of one magnet is brought close to the South pole of another magnet?', choices: ['They attract and snap tightly together', 'They cancel gravity near the table', 'They repel (push away from) each other', 'They turn into non-magnetic plastic'], a: 2, exp: 'Like magnetic poles (N–N or S–S) always exert a repulsive force on each other.' },
        { q: 'As two magnets are moved farther apart, the magnetic force between them:', choices: ['Gets weaker as distance increases', 'Gets stronger with extra air space', 'Stays identical at every distance', 'Reverses from a pull into a push'], a: 0, exp: 'Magnetic field strength decreases rapidly as distance from the magnet increases.' },
        { q: 'Which object will be strongly attracted to a bar magnet?', choices: ['A wooden classroom pencil', 'A steel paperclip containing iron', 'A soft rubber eraser', 'A clear glass marble'], a: 1, exp: 'Ferromagnetic materials like iron, nickel, and steel respond strongly to magnetic fields.' },
        { q: 'Why does a magnet move a paperclip across a thin cardboard sheet without touching it?', choices: ['Cardboard generates static electricity', 'Air pushes the paperclip randomly sideways', 'Paperclips always slide downhill on paper', 'Magnetic forces act at a distance through a magnetic field'], a: 3, exp: 'Magnetic fields pass through non-magnetic materials like air and cardboard.' },
        { q: 'How can a student engineer a magnetic latch that holds a cabinet door tightly shut?', choices: ['Mount like poles far apart on the hinges', 'Mount opposite poles (N and S) close together so they attract strongly', 'Use two wooden blocks without any magnets', 'Place the magnets 50 cm apart across the shelf'], a: 1, exp: 'Opposite poles placed at close range maximize attractive magnetic force.' }
      ]
    }),
    makeSheet({
      id: 'ngss-simple-machines-lever',
      title: 'Balanced Forces, Levers & Ramps',
      gradeBand: '3-5',
      domain: 'Physical Science',
      ngss: '3-PS2-1',
      ngssTitle: 'Balanced and Unbalanced Forces on Motion',
      simKey: 'machinelab',
      simName: 'Simple Machines Lab',
      vocabDefinitions: [
        { term: 'balanced forces', def: 'Equal and opposite pushes or pulls that cancel out, keeping an object at rest or steady motion.' },
        { term: 'fulcrum', def: 'The fixed pivot point on which a lever bar rests and tilts.' },
        { term: 'effort force', def: 'The push or pull applied to a simple machine to move a load.' },
        { term: 'inclined plane', def: 'A flat sloped ramp that trades longer pushing distance for smaller lifting force.' }
      ],
      priorKnowledge: [
        'Where should a lighter child sit on a seesaw to balance a heavier child?',
        'Why is it easier to roll a heavy cart up a long ramp than to lift it straight up?'
      ],
      warmUp: {
        title: 'Simulation Warm-Up: Tipping and Leveling the Seesaw',
        setup: 'Open Simple Machines Lab (Lever view) and drop a 4 kg block on Left Notch 2.',
        prompts: [
          'Which way does the beam tilt before you add a right-side weight, and why?',
          'Place a 4 kg block on Right Notch 2. What happens to the net turning force?'
        ]
      },
      activityA: {
        title: 'Activity A: Balancing a Lever Seesaw',
        setup: 'Place a 6 kg load at Notch 2 on the left side, then test weights at different notches on the right.',
        tableHeaders: ['Left Load × Dist', 'Right Mass (kg)', 'Right Notch Dist', 'Result (Balanced / Tilts)'],
        tableRows: ['1 (6 kg × 2 = 12)', '2 (Test 4 kg on Right)', '3 (Test 3 kg on Right)'],
        analysis: [
          'What mathematical pattern holds whenever the seesaw stays perfectly level?',
          'What happens to motion when forces on the two sides are unbalanced?'
        ]
      },
      activityB: {
        title: 'Activity B: Ramp Length & Effort Force',
        setup: 'Switch to the Inclined Plane view with a 24 N box raised to a height of 2 m. Compare ramp lengths of 2 m, 4 m, and 6 m.',
        tableHeaders: ['Ramp Length (m)', 'Ramp Height (m)', 'Mechanical Advantage (L/H)', 'Effort Force (N)'],
        tableRows: ['1 (Length 2 m)', '2 (Length 4 m)', '3 (Length 6 m)'],
        analysis: [
          'How does making a ramp longer (gentler slope) change the push force needed?',
          'What trade-off do you accept when you reduce the force by using a longer ramp?'
        ]
      },
      cerPrompt: 'Write a CER explanation comparing how levers and ramps change the force and distance needed to move a heavy object.',
      teacherNotes: 'Balanced lever satisfies Force_L × Dist_L = Force_R × Dist_R; ramp IMA = Length / Height, reducing ideal effort force proportionally while increasing push distance.',
      assessment: [
        { q: 'A 6 kg block sits 2 notches left of a seesaw fulcrum. Where should a 3 kg block be placed on the right to balance it?', choices: ['1 notch right of the fulcrum', '2 notches right of the fulcrum', '4 notches right of the fulcrum', '6 notches left of the fulcrum'], a: 2, exp: '6 × 2 = 12 on the left, so 3 × 4 = 12 on the right produces balanced torque.' },
        { q: 'When all forces acting on a stationary wagon are balanced, the wagon:', choices: ['Remains at rest without changing motion', 'Accelerates rapidly forward down the lane', 'Starts spinning steadily in tight circles', 'Jumps upward off the sidewalk'], a: 0, exp: 'Balanced forces produce zero net force, so an object at rest stays at rest.' },
        { q: 'A 24 N crate is pushed up a smooth 6 m ramp to reach a 2 m platform. What is the ideal effort force?', choices: ['48 N (half the ramp length)', '8 N (mechanical advantage of 3)', '24 N (equal to the load)', '2 N (equal to the height)'], a: 1, exp: 'Ideal mechanical advantage is Length/Height = 6/2 = 3, so effort is 24 / 3 = 8 N.' },
        { q: 'Making a wheelchair ramp longer for the same doorway height:', choices: ['Increases the steepness and effort needed', 'Eliminates gravity along the ramp floor', 'Makes the doorway step taller', 'Decreases the pushing force required over a longer distance'], a: 3, exp: 'A longer, gentler slope spreads the vertical lift over a greater distance, lowering required force.' },
        { q: 'Which action causes a balanced seesaw to start tipping downward on the right?', choices: ['Removing weight from the right side', 'Moving the right weight closer to the center', 'Moving the right weight farther away from the fulcrum', 'Leaving both sides unchanged'], a: 2, exp: 'Increasing distance from the fulcrum increases turning torque on the right, creating unbalanced forces.' }
      ]
    }),
    makeSheet({
      id: 'ngss-butterfly-life-cycle',
      title: 'Insect Life Cycles & Metamorphosis',
      gradeBand: '3-5',
      domain: 'Life Science',
      ngss: '3-LS1-1',
      ngssTitle: 'Diverse Organism Life Cycles (Birth, Growth, Reproduction, Death)',
      simKey: 'butterfly',
      simName: 'Butterfly Life Cycle Lab',
      vocabDefinitions: [
        { term: 'metamorphosis', def: 'A dramatic series of body changes an insect goes through from egg to adult.' },
        { term: 'larva', def: 'The active feeding and growing caterpillar stage that hatches from an insect egg.' },
        { term: 'pupa (chrysalis)', def: 'The protective resting stage in which larval tissues reorganize into adult wings and legs.' },
        { term: 'host plant', def: 'The specific plant species (such as milkweed for monarchs) that larvae eat to grow.' }
      ],
      priorKnowledge: [
        'How is a caterpillar’s body and food different from an adult butterfly’s?',
        'Why do all living organisms need reproduction to keep their species going?'
      ],
      warmUp: {
        title: 'Simulation Warm-Up: Observing the Chrysalis',
        setup: 'Open Butterfly Life Cycle Lab and click through the four stage tabs once at room temperature (22 °C).',
        prompts: [
          'Which stage spends almost all of its time chewing leaves?',
          'Which stage lays new eggs to start the next generation?'
        ]
      },
      activityA: {
        title: 'Activity A: Tracking the Four Stages',
        setup: 'Step through Egg, Larva (Caterpillar), Pupa (Chrysalis), and Adult stages at 22 °C.',
        tableHeaders: ['Life Stage', 'Days in Stage', 'Main Activity / Food', 'Key Body Change'],
        tableRows: ['1 (Egg → Larva)', '2 (Larva → Pupa)', '3 (Pupa → Adult)'],
        analysis: [
          'During which stage does the organism grow most rapidly in body mass?',
          'Why is the host plant (such as milkweed for monarchs) essential right after hatching?'
        ]
      },
      activityB: {
        title: 'Activity B: Environmental Factors & Survival',
        setup: 'Compare development time and survival rate under cool (15 °C), optimal (24 °C), and scarce host-plant conditions.',
        tableHeaders: ['Condition', 'Total Days Egg→Adult', 'Survival Outcome', 'Limiting Factor'],
        tableRows: ['1 (Cool 15 °C)', '2 (Optimal 24 °C)', '3 (Low Host Plant Availability)'],
        analysis: [
          'How did temperature affect the pace of metamorphosis?',
          'Compare the four butterfly stages to the life cycle of a flowering plant or frog.'
        ]
      },
      cerPrompt: 'Write a CER summary explaining why every stage of metamorphosis is necessary for the butterfly population to continue across generations.',
      teacherNotes: 'Students connect the 4 universal life-cycle milestones (birth, growth, reproduction, death) across plants and animals while noting metamorphosis specializations.',
      assessment: [
        { q: 'What is the correct sequence of stages in complete butterfly metamorphosis?', choices: ['Adult → Egg → Pupa → Larva', 'Egg → Larva (caterpillar) → Pupa (chrysalis) → Adult', 'Larva → Egg → Adult → Pupa', 'Pupa → Larva → Egg → Adult'], a: 1, exp: 'Butterflies hatch from eggs into feeding larvae, transform inside a pupa, and emerge as reproductive adults.' },
        { q: 'What is the primary biological job of the caterpillar (larva) stage?', choices: ['Laying eggs on distant meadow flowers', 'Pollinating tall trees by gliding', 'Eating host leaves and storing energy for rapid growth', 'Hibernating without ever eating food'], a: 2, exp: 'Caterpillars feed heavily on host plants to build the mass and energy needed for metamorphosis.' },
        { q: 'What happens inside the chrysalis (pupa) stage?', choices: ['Body tissues reorganize into adult wings, legs, and proboscis', 'The insect lays hundreds of fresh eggs', 'The larva chews milkweed stems daily', 'The butterfly migrates southward'], a: 0, exp: 'During the pupal stage, larval structures break down and adult structures form.' },
        { q: 'How are the life cycles of butterflies, frogs, and oak trees alike?', choices: ['All spin silk chrysalis shells', 'All fly long distances as adults', 'All grow woody roots in soil', 'All include birth/germination, growth, reproduction, and eventual death'], a: 3, exp: 'Despite diverse forms, all organisms share the common pattern of birth, growth, reproduction, and death.' },
        { q: 'If all host plants in a meadow are mowed down before eggs hatch, what will happen?', choices: ['Hatching caterpillars will lack food and few will reach adulthood', 'Caterpillars will immediately grow adult wings', 'Eggs will turn into dormant gravel', 'Adult butterflies will live indefinitely'], a: 0, exp: 'Larvae depend on specific host plants for nutrition during growth.' }
      ]
    }),
    makeSheet({
      id: 'ngss-weather-fronts',
      title: 'Weather Patterns, Air Masses & Fronts',
      gradeBand: '3-5',
      domain: 'Earth & Space Science',
      ngss: '3-ESS2-1',
      ngssTitle: 'Representing Data to Describe Typical Weather Conditions',
      simKey: 'weathersystems',
      simName: 'Weather Systems Lab',
      vocabDefinitions: [
        { term: 'air pressure', def: 'The weight of the atmosphere pressing down on Earth’s surface, measured in hectopascals (hPa).' },
        { term: 'cold front', def: 'The leading edge of a cooler, denser air mass wedging rapidly underneath warmer air.' },
        { term: 'warm front', def: 'The boundary where a warm moist air mass glides gradually over cooler air.' },
        { term: 'humidity', def: 'The amount of invisible water vapor held in the air.' }
      ],
      priorKnowledge: [
        'What weather clues tell you a rainstorm or snowstorm is approaching Maine?',
        'How is today’s weather different from a region’s long-term climate?'
      ],
      warmUp: {
        title: 'Simulation Warm-Up: Reading the Weather Station',
        setup: 'Open Weather Systems Lab and locate the barometer (hPa), thermometer (°C), and wind arrow readouts.',
        prompts: [
          'Record the starting pressure and cloud cover at the coastal weather station.',
          'Drag the pressure slider lower. How do the clouds above the station react?'
        ]
      },
      activityA: {
        title: 'Activity A: High vs. Low Air Pressure Systems',
        setup: 'Observe sky cover, wind speed, and precipitation under High (1026 hPa) and Low (994 hPa) pressure.',
        tableHeaders: ['Pressure Setting', 'Pressure (hPa)', 'Cloud & Sky Condition', 'Precipitation Chance'],
        tableRows: ['1 (High Pressure)', '2 (Steady Mid Pressure)', '3 (Low Pressure)'],
        analysis: [
          'What kind of weather is usually associated with a rising barometer (High pressure)?',
          'Why does falling air pressure often signal clouds and precipitation?'
        ]
      },
      activityB: {
        title: 'Activity B: Cold Front vs. Warm Front Arrival',
        setup: 'Advance a Cold Front and then a Warm Front across a coastal station and log temperature and storm intensity.',
        tableHeaders: ['Front Type', 'Temp Before → After', 'Cloud Type / Rain Pattern', 'Wind Shift'],
        tableRows: ['1 (Cold Front)', '2 (Warm Front)', '3 (Stationary Front)'],
        analysis: [
          'Why do cold fronts often trigger brief heavy showers followed by cooler clear skies?',
          'How can meteorologists use pressure and temperature tables to forecast tomorrow’s weather?'
        ]
      },
      cerPrompt: 'Write a CER forecast explaining how air pressure and approaching fronts predict weather changes over 24 hours.',
      teacherNotes: 'High pressure = sinking air, clear skies; Low pressure = rising moist air, condensation, clouds/rain; cold fronts wedge rapidly under warm air causing sharp temp drops.',
      assessment: [
        { q: 'When a barometer shows air pressure dropping rapidly, what weather is most likely arriving?', choices: ['Clear sunny skies for a whole week', 'Instant winter drought across the coast', 'Clouds, stronger winds, and precipitation', 'Zero wind everywhere in the valley'], a: 2, exp: 'Falling pressure indicates rising air that cools and condenses into clouds and precipitation.' },
        { q: 'What typically happens right after a fast-moving cold front passes through a town?', choices: ['Temperatures drop and skies clear behind brief heavy rain', 'Temperatures soar 20 degrees warmer right away', 'Humidity stays locked at 100% all week', 'Air pressure drops to zero hPa'], a: 0, exp: 'Cold air replaces warm air behind a cold front, bringing cooler, drier, clearer conditions.' },
        { q: 'What is the difference between weather and climate?', choices: ['Weather only occurs in winter while climate occurs in summer', 'Weather is short-term daily conditions; climate is the long-term 30-year average pattern', 'Climate changes sharply every afternoon', 'Both words mean the exact same daily forecast'], a: 1, exp: 'Weather describes current atmospheric conditions, whereas climate summarizes multi-decade patterns.' },
        { q: 'Which weather instrument measures air temperature?', choices: ['Anemometer', 'Rain gauge', 'Wind vane', 'Thermometer'], a: 3, exp: 'A thermometer measures temperature; anemometers measure wind speed and rain gauges measure precipitation.' },
        { q: 'Why do meteorologists record wind direction, temperature, and air pressure together?', choices: ['Only air temperature ever changes over time', 'Wind vanes measure deep snowfall accumulation', 'Combining measurements reveals moving air masses and approaching fronts', 'Air pressure stays identical across the entire globe'], a: 2, exp: 'Tracking multiple atmospheric variables together improves short-term weather forecasts.' }
      ]
    }),
    makeSheet({
      id: 'ngss-solar-system-orbits',
      title: 'Earth’s Rotation, Orbit & Daylight Patterns',
      gradeBand: '3-5',
      domain: 'Earth & Space Science',
      ngss: '5-ESS1-2',
      ngssTitle: 'Daily Shadows, Day/Night, and Seasonal Star Patterns',
      simKey: 'solarsystem',
      simName: 'Solar System Explorer',
      vocabDefinitions: [
        { term: 'rotation', def: 'Earth spinning once around its own imaginary axis every 24 hours, causing day and night.' },
        { term: 'revolution (orbit)', def: 'Earth’s 365-day curved path all the way around the Sun.' },
        { term: 'axis tilt', def: 'The 23.5° lean of Earth’s spin axis that creates changing seasons and daylight lengths.' },
        { term: 'shadow length', def: 'How far an object’s shadow stretches, shortest when the Sun is high at solar noon.' }
      ],
      priorKnowledge: [
        'Why does the Sun appear to move across the sky from east to west each day?',
        'In Portland, Maine, why is daylight much longer in June than in December?'
      ],
      warmUp: {
        title: 'Simulation Warm-Up: Day Side vs. Night Side',
        setup: 'Open Solar System Explorer and focus the camera on Earth with sunlight shading visible.',
        prompts: [
          'Observe which half of Earth is lit at any moment. How much of Earth has daytime at once?',
          'Advance time by 12 hours. Where did the starting city move?'
        ]
      },
      activityA: {
        title: 'Activity A: Earth’s 24-Hour Rotation & Shadows',
        setup: 'Step Earth’s rotation from 8:00 AM, to 12:00 Noon, to 4:00 PM.',
        tableHeaders: ['Time of Day', 'Sun Height in Sky', 'Shadow Length', 'Shadow Direction'],
        tableRows: ['1 (8:00 AM)', '2 (12:00 Noon)', '3 (4:00 PM)'],
        analysis: [
          'When is a flagpole’s shadow shortest, and why?',
          'How does Earth’s rotation explain day and night without the Sun orbiting Earth?'
        ]
      },
      activityB: {
        title: 'Activity B: Yearly Orbit & Seasonal Night Sky',
        setup: 'Advance Earth along its 365-day orbit to March, June, September, and December, noting tilt toward/away from the Sun and visible constellations.',
        tableHeaders: ['Month', 'Northern Tilt', 'Daylight Hours (43°N)', 'Visible Midnight Constellation'],
        tableRows: ['1 (June Solstice)', '2 (September Equinox)', '3 (December Solstice)'],
        analysis: [
          'Why can we see Orion clearly on winter nights in Maine but not in July?',
          'How does Earth’s 23.5° axial tilt create longer, warmer summer days in the Northern Hemisphere?'
        ]
      },
      cerPrompt: 'Write a CER explanation distinguishing how Earth’s 24-hour rotation causes daily shadow changes while its 365-day orbit causes seasonal daylight and star changes.',
      teacherNotes: 'Address common misconception: seasons are caused by Earth’s 23.5° axial tilt changing Sun angle and daylight hours—NOT by Earth being closer to the Sun in June.',
      assessment: [
        { q: 'What causes the Sun to appear to rise in the east and set in the west each day?', choices: ['The Sun orbiting Earth once every afternoon', 'The Moon pushing the Sun across the sky', 'Earth rotating once every 24 hours on its axis', 'Earth changing orbital distance by half each day'], a: 2, exp: 'Earth spins counterclockwise (west to east), making the Sun appear to move east to west.' },
        { q: 'At solar noon, a vertical stick casts its:', choices: ['Shortest shadow of the day', 'Longest shadow of the day', 'Zero shadow everywhere on Earth', 'Shadow pointing directly west'], a: 0, exp: 'At solar noon the Sun reaches its highest daily angle in the sky, producing the shortest shadow.' },
        { q: 'Why are different constellations visible at midnight in January compared to July?', choices: ['Constellations vanish for six months at a time', 'As Earth orbits the Sun, Earth’s night side faces different regions of space', 'Earth stops rotating completely in winter', 'Background stars orbit Earth every month'], a: 1, exp: 'Over a year, Earth’s orbital position places different background stars opposite the Sun.' },
        { q: 'Why does Maine experience longer daylight hours in June than in December?', choices: ['Earth moves twice as slowly in June', 'The Sun physically expands in summer', 'Cloud cover traps extra morning daylight', 'Earth’s Northern Hemisphere tilts toward the Sun in June'], a: 3, exp: 'Axial tilt aims the Northern Hemisphere toward the Sun in June, creating higher Sun angles and longer days.' },
        { q: 'One complete revolution of Earth around the Sun takes approximately:', choices: ['365 days (1 year)', '24 hours (1 day)', '29.5 days (1 lunar month)', '7 days (1 calendar week)'], a: 0, exp: 'Earth completes one orbital revolution around the Sun every ~365.25 days.' }
      ]
    }),
    makeSheet({
      id: 'ngss-pollination-beehive',
      title: 'Beehive Colonies, Group Behavior & Pollination',
      gradeBand: '3-5',
      domain: 'Life Science',
      ngss: '3-LS2-1',
      ngssTitle: 'Constructing Arguments That Animals Form Groups to Survive',
      simKey: 'beehive',
      simName: 'Beehive Colony Lab',
      vocabDefinitions: [
        { term: 'pollination', def: 'The transfer of pollen grains from one flower to another so plants can make seeds and fruit.' },
        { term: 'forager bee', def: 'A worker bee that flies out from the hive to gather flower nectar and pollen.' },
        { term: 'waggle dance', def: 'A figure-eight movement inside the hive that tells nestmates the direction and distance to blooms.' },
        { term: 'colony', def: 'A large organized group of social insects working together to feed, warm, and protect young.' }
      ],
      priorKnowledge: [
        'Why do Maine wild blueberry farmers bring honeybee hives into their fields every spring?',
        'How does living in a colony help bees survive cold nights better than living alone?'
      ],
      warmUp: {
        title: 'Simulation Warm-Up: Inside the Hive',
        setup: 'Open Beehive Colony Lab and observe the roles of nurse bees, foragers, and the queen over one sunny day.',
        prompts: [
          'Watch a returning forager bee. What resource does it store in the wax comb cells?',
          'How does hive temperature change when bees cluster tightly together?'
        ]
      },
      activityA: {
        title: 'Activity A: Colony Size vs. Flower Pollination Rate',
        setup: 'Run three spring foraging trials with a small colony (100 bees), medium colony (400 bees), and strong colony (800 bees).',
        tableHeaders: ['Colony Size', 'Flowers Pollinated / Day', 'Honey Stored (g)', 'Brood Survival (%)'],
        tableRows: ['1 (Small — 100 Bees)', '2 (Medium — 400 Bees)', '3 (Strong — 800 Bees)'],
        analysis: [
          'How did larger group size affect both honey reserves and pollination across the field?',
          'Why can a small colony struggle to keep brood warm during a chilly Maine spring night?'
        ]
      },
      activityB: {
        title: 'Activity B: Flower Diversity & Habitat Disturbance',
        setup: 'Compare colony health in a diverse wildflower meadow versus a single-crop field after blooms end.',
        tableHeaders: ['Habitat Setting', 'Pollen Variety', 'Late-Summer Honey Store', 'Winter Survival Outlook'],
        tableRows: ['1 (Diverse Native Blooms)', '2 (Short Single-Crop Bloom)', '3 (Pesticide Drift Exposure)'],
        analysis: [
          'Why do continuous blooming plants from April to September help a colony survive winter?',
          'How do plants and pollinators both benefit from their partnership?'
        ]
      },
      cerPrompt: 'Write a CER argument explaining how cooperative group behavior inside a beehive helps bees survive and supports flowering plant reproduction.',
      teacherNotes: 'Links 3-LS2-1 social-group survival advantages (thermoregulation, shared foraging information, hive defense) to Maine’s agricultural pollination ecology.',
      assessment: [
        { q: 'How does the honeybee waggle dance help the whole colony survive?', choices: ['It scares away passing rainstorms', 'It directs other foragers to rich nectar and pollen patches efficiently', 'It turns tree bark into wax comb', 'It stops flowers from making seeds'], a: 1, exp: 'Sharing exact flower direction and distance saves energy and increases colony food stores.' },
        { q: 'What happens to wild blueberry yields when insect pollinators visit blossoms?', choices: ['Pollen transfers between flowers, enabling seeds and berries to develop', 'Flowers immediately lose all leaves', 'Bees eat the entire blueberry bush', 'Sunlight stops reaching the field'], a: 0, exp: 'Cross-pollination fertilizes flower ovules so fruit and seeds can form.' },
        { q: 'Why do honeybees cluster closely together inside the hive during cold weather?', choices: ['To block sunlight from entering the wax', 'To reduce the number of eggs laid forever', 'To share body heat and keep the colony warm enough to survive', 'To stop nectar from turning into honey'], a: 2, exp: 'Social thermoregulation keeps the hive core warm when a single solitary bee would freeze.' },
        { q: 'Which habitat supports the strongest pollinator colony from spring through autumn?', choices: ['A paved lot with zero flowering plants', 'A single flower species that blooms for only five days', 'A lawn sprayed weekly with broad insecticides', 'A diverse meadow with native flowers blooming across all warm seasons'], a: 3, exp: 'Continuous diverse nectar and pollen sources sustain brood growth and winter honey reserves.' },
        { q: 'What is a shared advantage of animals living in cooperative groups like beehives or wolf packs?', choices: ['Group members divide tasks like finding food, raising young, and defending shelter', 'Group animals never need water or food', 'Solitary animals cannot reproduce', 'Groups eliminate all predators worldwide'], a: 0, exp: 'Cooperative group behaviors increase survival and reproductive success in challenging habitats.' }
      ]
    }),
    makeSheet({
      id: 'ngss-decomposers-compost',
      title: 'Decomposers, Composting & Soil Nutrient Cycling',
      gradeBand: '3-5',
      domain: 'Life Science',
      ngss: '5-LS2-1',
      ngssTitle: 'Matter Cycling Between Dead Organic Matter, Decomposers, and Soil',
      simKey: 'decomposer',
      simName: 'Decomposer & Compost Lab',
      vocabDefinitions: [
        { term: 'organic matter', def: 'Material that comes from living things, such as fallen leaves, apple cores, and twigs.' },
        { term: 'humus', def: 'Dark, nutrient-rich soil formed when decomposers finish breaking down plant remains.' },
        { term: 'microbe', def: 'A tiny living organism such as a bacterium or yeast visible only under a microscope.' },
        { term: 'nutrient cycling', def: 'The continuous reuse of minerals and carbon as matter moves from soil to plants and back.' }
      ],
      priorKnowledge: [
        'Every autumn, Maine forests drop tons of dead leaves. Why are forests not buried 50 feet deep in old leaves?',
        'What conditions help a school compost bin break down apple peels faster?'
      ],
      warmUp: {
        title: 'Simulation Warm-Up: Meeting the Soil Crew',
        setup: 'Open Decomposer Lab and add fallen leaves and food scraps to the soil bed with earthworms, fungi, and bacteria active.',
        prompts: [
          'Zoom into the soil layer. Which three types of decomposers appear in the bed?',
          'Check the soil nitrogen readout on Day 1 versus Day 10.'
        ]
      },
      activityA: {
        title: 'Activity A: Moisture & Temperature Effects on Decay',
        setup: 'Test three compost bins with identical leaf litter: Dry/Cold, Moist/Warm (25 °C), and Waterlogged/No Air.',
        tableHeaders: ['Bin Condition', 'Mass Broken Down (%)', 'Soil Nutrient Level', 'Decomposer Activity'],
        tableRows: ['1 (Dry & Cold 5 °C)', '2 (Moist & Warm 25 °C)', '3 (Soggy & Zero Oxygen)'],
        analysis: [
          'Which combination of moisture, warmth, and airflow broke down organic matter fastest?',
          'Why did decomposition nearly stall in the dry, cold bin?'
        ]
      },
      activityB: {
        title: 'Activity B: Soil Nutrients & Seedling Growth',
        setup: 'Plant identical bean seedlings in sterile sand, uncomposted leaves, and finished humus-rich compost.',
        tableHeaders: ['Soil Bed', 'Available Soil Minerals', 'Seedling Height Day 21', 'Leaf Color / Health'],
        tableRows: ['1 (Plain Sand)', '2 (Raw Unbroken Leaves)', '3 (Finished Compost Humus)'],
        analysis: [
          'Why did seedlings grow tallest in finished compost even though raw leaves contain the same atoms?',
          'Trace one carbon or nitrogen atom from a fallen leaf through a fungus back into a new plant.'
        ]
      },
      cerPrompt: 'Write a CER explanation proving that decomposers do not make matter disappear—they recycle locked nutrients into forms new plants can absorb.',
      teacherNotes: 'Reinforce conservation of matter (5-PS1-2 / 5-LS2-1): mass is conserved as decomposers convert solid litter into soil minerals, biomass, water, and CO₂.',
      assessment: [
        { q: 'Why do fallen autumn leaves gradually turn into dark forest soil over the spring and summer?', choices: ['Sunlight melts leaves into pure iron', 'Bacteria, fungi, and soil invertebrates digest dead leaves into mineral-rich humus', 'Rain washes every leaf into outer space', 'Tree roots chew whole dry leaves directly'], a: 1, exp: 'Decomposers break complex plant tissues into simpler nutrients plants can take up.' },
        { q: 'Which compost bin condition speeds up aerobic decomposition the most?', choices: ['Moist, warm, and regularly turned for oxygen', 'Frozen solid at −10 °C', 'Bone-dry inside a sealed metal jar', 'Filled entirely with plastic wrappers'], a: 0, exp: 'Aerobic microbes and earthworms thrive with moderate warmth, moisture, and oxygen.' },
        { q: 'If all decomposers suddenly vanished from a forest, what would happen to tree growth over time?', choices: ['Trees would double in height every month', 'Fallen leaves would pile up and essential soil nutrients would become depleted', 'Soil minerals would increase infinitely', 'Sunlight would stop reaching branches'], a: 1, exp: 'Without decomposers, nutrients remain locked inside dead litter instead of cycling back to roots.' },
        { q: 'Which item belongs in a biological compost bin because decomposers can break it down?', choices: ['Aluminum soda can', 'Glass jar lid', 'Foam packing peanut', 'Banana peel and dry oak leaves'], a: 3, exp: 'Decomposers digest biodegradable organic plant matter, not metals, glass, or synthetic plastics.' },
        { q: 'When a 200 g pile of damp leaves shrinks to 80 g of rich compost in an open bin, where did the remaining 120 g of matter go?', choices: ['It was destroyed out of existence', 'It turned into sunlight photons', 'It escaped as water vapor and carbon dioxide gas from microbe respiration', 'It sank into Earth’s molten core'], a: 2, exp: 'Matter is conserved: water evaporates and cellular respiration releases CO₂ gas into the air.' }
      ]
    }),
    makeSheet({
      id: 'ngss-moon-phases-tides',
      title: 'Moon Phases, Orbit & Lunar Surface Features',
      gradeBand: '3-5',
      domain: 'Earth & Space Science',
      ngss: '5-ESS1-2',
      ngssTitle: 'Patterns of Lunar Phases Caused by Moon’s Orbit Around Earth',
      simKey: 'moonmission',
      simName: 'Moon Mission Lab',
      vocabDefinitions: [
        { term: 'lunar phase', def: 'The changing lit shape of the Moon visible from Earth as the Moon orbits.' },
        { term: 'waxing', def: 'Phases when the visible sunlit portion of the Moon grows larger from New to Full.' },
        { term: 'waning', def: 'Phases when the visible sunlit portion of the Moon shrinks from Full back to New.' },
        { term: 'impact crater', def: 'A bowl-shaped depression on the lunar surface formed by an asteroid or meteoroid strike.' }
      ],
      priorKnowledge: [
        'Does the Moon produce its own light like the Sun, or reflect sunlight? How can you tell?',
        'Roughly how many weeks pass between one Full Moon and the next Full Moon?'
      ],
      warmUp: {
        title: 'Simulation Warm-Up: Viewing Earth-Sun-Moon Geometry',
        setup: 'Open Moon Mission Lab and align the Sun on the left while dragging the Moon around Earth.',
        prompts: [
          'How much of the Moon’s sphere is always lit by the Sun in space?',
          'Compare the space view with the Earth-observer inset box as you move the Moon one quarter orbit.'
        ]
      },
      activityA: {
        title: 'Activity A: Mapping the 29.5-Day Lunar Cycle',
        setup: 'Position the Moon at Days 0, 7, 14, and 22 of its orbit and record what an observer in Maine sees.',
        tableHeaders: ['Orbit Day', 'Moon Position vs Sun', 'Phase Name', 'Lit Fraction Seen from Earth'],
        tableRows: ['1 (Day 0 — Between Earth & Sun)', '2 (Day 7 — Quarter Orbit)', '3 (Day 14 — Opposite the Sun)'],
        analysis: [
          'Why can we NOT see the lit side of the Moon during the New Moon phase?',
          'At Full Moon, why is Earth’s shadow NOT normally covering the Moon every single month?'
        ]
      },
      activityB: {
        title: 'Activity B: Lunar Craters & Lack of Weathering',
        setup: 'Inspect lunar maria (dark plains) and bright highland craters in the surface explorer view.',
        tableHeaders: ['Surface Region', 'Crater Density', 'Presence of Atmosphere/Rain?', 'Preservation Over Time'],
        tableRows: ['1 (Lunar Highlands)', '2 (Dark Basalt Maria)', '3 (Compare to Earth Continents)'],
        analysis: [
          'Why do ancient impact craters and astronaut footprints stay preserved on the Moon far longer than on Earth?',
          'Predict what phase will appear 7 days after a First Quarter Moon.'
        ]
      },
      cerPrompt: 'Write a CER explanation proving that Moon phases result from our changing viewing angle of the Moon’s sunlit half—not from Earth’s shadow.',
      teacherNotes: 'Directly targets the #1 elementary astronomy misconception (Earth’s shadow causes phases). Earth’s shadow causes lunar eclipses only when alignment crosses the orbital node.',
      assessment: [
        { q: 'Why does the Moon appear to change shape from crescent to full over a month?', choices: ['Earth’s shadow covers different fractions each night', 'The Moon physically shrinks and grows every week', 'As the Moon orbits Earth, we see changing fractions of its sunlit half', 'Ocean clouds block parts of the Moon'], a: 2, exp: 'Half the Moon is always lit by the Sun; its orbital angle changes how much of that lit half faces Earth.' },
        { q: 'Approximately how long does one complete cycle of Moon phases (New Moon to next New Moon) take?', choices: ['About 29.5 days (roughly one month)', 'Exactly 24 hours', '365 days', '7 days'], a: 0, exp: 'The synodic lunar cycle repeats every ~29.5 Earth days.' },
        { q: 'Which phase occurs when the Moon is on the opposite side of Earth from the Sun, showing its full sunlit face?', choices: ['New Moon', 'Full Moon', 'First Quarter', 'Waxing Crescent'], a: 1, exp: 'When Earth sits between the Sun and Moon (outside the shadow plane), the entire Earth-facing side is lit.' },
        { q: 'Why are millions of ancient impact craters still sharply visible on the Moon compared to Earth?', choices: ['Asteroids never strike Earth', 'The Moon is made of soft rubber', 'Earth’s gravity repels space rocks', 'The Moon has no liquid water, wind, or plate tectonics to erode craters away'], a: 3, exp: 'Without atmosphere, weather, or active crustal recycling, lunar craters remain intact for billions of years.' },
        { q: 'If tonight shows a First Quarter Moon, which phase will appear about one week later?', choices: ['Full Moon', 'New Moon', 'Third Quarter', 'Waning Crescent'], a: 0, exp: 'First Quarter (~Day 7) advances to Full Moon (~Day 14) roughly one week later.' }
      ]
    }),
    makeSheet({
      id: 'ngss-sound-echolocation',
      title: 'Sound Waves, Echoes & Animal Echolocation',
      gradeBand: '3-5',
      domain: 'Physical Science',
      ngss: '4-PS4-1',
      ngssTitle: 'Wave Patterns of Amplitude and Wavelength in Sound & Echoes',
      simKey: 'echolocation',
      simName: 'Echolocation Sound Lab',
      vocabDefinitions: [
        { term: 'vibration', def: 'A rapid back-and-forth movement of an object or air particles that creates sound.' },
        { term: 'echo', def: 'A sound wave that bounces off a solid surface and returns to the listener.' },
        { term: 'echolocation', def: 'Using the travel time and direction of returning sound echoes to locate objects in the dark.' },
        { term: 'pitch', def: 'How high or low a sound seems, determined by how fast the sound source vibrates.' }
      ],
      priorKnowledge: [
        'Why do you hear your voice repeat a moment later when you shout toward a rocky cliff or empty gym wall?',
        'How do bats and dolphins locate tiny prey in pitch-black caves or murky ocean water?'
      ],
      warmUp: {
        title: 'Simulation Warm-Up: Sending a Sound Pulse',
        setup: 'Open Echolocation Sound Lab and emit a single click pulse toward a nearby target.',
        prompts: [
          'Watch the circular wavefront expand and bounce off the target. Which way does the reflected wave travel?',
          'Compare the echo return timer when the target is close versus far away.'
        ]
      },
      activityA: {
        title: 'Activity A: Target Distance vs. Echo Return Time',
        setup: 'Place the target insect at 10 m, 20 m, and 40 m and measure round-trip echo time.',
        tableHeaders: ['Target Distance (m)', 'Round-Trip Path (m)', 'Echo Return Time (ms)', 'Echo Loudness'],
        tableRows: ['1 (10 m — Near)', '2 (20 m — Mid)', '3 (40 m — Far)'],
        analysis: [
          'When you doubled the distance from 10 m to 20 m, how did the echo return time change?',
          'Why does a sound wave have to travel twice the target distance before the bat hears the echo?'
        ]
      },
      activityB: {
        title: 'Activity B: Surface Material & Pitch Frequency',
        setup: 'Compare echoes reflected off a hard stone wall, a soft mossy curtain, and high- vs. low-pitch clicks.',
        tableHeaders: ['Surface / Click Setting', 'Echo Strength', 'Target Detail Clarity', 'Absorption vs Reflection'],
        tableRows: ['1 (Hard Rock Surface)', '2 (Soft Absorbing Surface)', '3 (High-Pitch Short Waves)'],
        analysis: [
          'Which surface absorbed more sound energy and returned a weaker echo?',
          'Why do bats use high-pitched short-wavelength clicks to pinpoint tiny insects?'
        ]
      },
      cerPrompt: 'Write a CER explanation showing how echo return time and wave reflection let animals and sonar systems measure distance without light.',
      teacherNotes: 'Sound speed in air ≈ 340 m/s; round-trip distance = 2d so doubling target distance doubles echo delay. Hard smooth surfaces reflect strongly; soft porous surfaces absorb.',
      assessment: [
        { q: 'If a bat moves twice as far away from a cave wall, how does the echo return time change?', choices: ['It cuts in half', 'It doubles because the sound travels twice the round-trip distance', 'It drops to zero immediately', 'It stays exactly the same'], a: 1, exp: 'At constant sound speed, doubling distance doubles travel time (t = 2d / v).' },
        { q: 'What causes every sound wave to begin?', choices: ['Vibrating matter pushing neighboring particles back and forth', 'Static color changing on a wall', 'Gravity pulling light rays sideways', 'Frozen objects remaining motionless'], a: 0, exp: 'All sound originates from mechanical vibrations transferring energy through a medium.' },
        { q: 'Which surface produces the clearest, loudest echo?', choices: ['A thick foam mattress', 'A heavy wool curtain', 'A flat, hard granite cliff wall', 'A pile of loose snow'], a: 2, exp: 'Hard, dense surfaces reflect sound waves efficiently instead of absorbing their energy.' },
        { q: 'Why does a louder sound click travel farther before fading than a quiet whisper?', choices: ['Louder clicks have shorter wavelengths only', 'Louder clicks move ten times faster than normal sound', 'Louder clicks ignore air particles', 'Louder clicks have greater wave amplitude and carry more energy'], a: 3, exp: 'Higher amplitude means more wave energy, allowing detectable echoes from farther targets.' },
        { q: 'Can sound echoes travel through the vacuum of outer space between two astronauts?', choices: ['No—sound requires a material medium (air, water, or solid) to vibrate', 'Yes—sound travels fastest in empty space', 'Yes—only high-pitched clicks travel in vacuum', 'Only during a Full Moon'], a: 0, exp: 'Mechanical sound waves need particles to transmit vibrations and cannot propagate in vacuum.' }
      ]
    }),
    makeSheet({
      id: 'ccss-fractions-equivalence',
      title: 'Equivalent Fractions & Number Line Benchmarks',
      gradeBand: '3-5',
      domain: 'Mathematics',
      ccss: '4.NF.A.1',
      standardTitle: 'Explaining Fraction Equivalence Using Visual Models and Multiplication',
      simKey: 'fractions',
      simName: 'Fraction Bar & Number Line Lab',
      vocabDefinitions: [
        { term: 'numerator', def: 'The top number of a fraction showing how many equal parts are shaded or counted.' },
        { term: 'denominator', def: 'The bottom number showing how many equal parts make one whole.' },
        { term: 'equivalent fractions', def: 'Different fraction names (such as 1/2 and 4/8) that represent the exact same value on a number line.' },
        { term: 'benchmark fraction', def: 'A familiar reference point such as 0, 1/2, or 1 used to compare other fractions.' }
      ],
      priorKnowledge: [
        'Would you rather have 1/2 of a pizza or 4/8 of the exact same size pizza? Explain your thinking.',
        'When a candy bar is cut into more equal pieces, does each single piece get bigger or smaller?'
      ],
      warmUp: {
        title: 'Simulation Warm-Up: Partitioning One Whole',
        setup: 'Open Fraction Lab and display two aligned fraction bars of equal length.',
        prompts: [
          'Set the top bar to 1/2 and the bottom bar to fourths. How many fourths match 1/2 exactly?',
          'Toggle the number line view on. Confirm both fractions land on the exact same tick point.'
        ]
      },
      activityA: {
        title: 'Activity A: Generating Equivalent Fractions',
        setup: 'Build equivalent bars for 1/2, 2/3, and 3/4 by splitting each part into 2, 3, or 4 smaller equal pieces.',
        tableHeaders: ['Starting Fraction', 'Multiplier (×n/n)', 'New Equivalent Fraction', 'Same Point on Number Line?'],
        tableRows: ['1 (1/2 × 3/3)', '2 (2/3 × 2/2)', '3 (3/4 × 3/3)'],
        analysis: [
          'What rule lets you create an equivalent fraction without changing its value?',
          'Why does multiplying both numerator and denominator by 3 keep the shaded length identical?'
        ]
      },
      activityB: {
        title: 'Activity B: Comparing Fractions with the 1/2 Benchmark',
        setup: 'Plot 3/8, 5/8, 4/6, and 5/12 on the fraction number line and compare each to 1/2.',
        tableHeaders: ['Fraction', 'Less Than, Equal, or Greater Than 1/2?', 'Distance from 1/2', 'Order Smallest → Largest'],
        tableRows: ['1 (3/8 vs 5/12)', '2 (5/8 vs 4/6)', '3 (2/5 vs 4/10)'],
        analysis: [
          'How can you tell instantly without drawing whether 5/12 is less than or greater than 1/2?',
          'Explain why 3/4 > 3/8 even though 8 is a larger whole number than 4.'
        ]
      },
      cerPrompt: 'Write a CER mathematical explanation proving why 2/3 = 8/12 using both an area bar model and multiplication by n/n.',
      teacherNotes: 'Emphasize that multiplying by n/n multiplies by 1, partitioning each unit into n smaller pieces while scaling the counted pieces by n as well.',
      assessment: [
        { q: 'Which fraction is equivalent to 2/3?', choices: ['4/5', '6/9', '3/6', '2/6'], a: 1, exp: 'Multiplying numerator and denominator of 2/3 by 3 gives (2×3)/(3×3) = 6/9.' },
        { q: 'On a number line from 0 to 1, where does 5/10 sit compared to 1/2?', choices: ['At the exact same point as 1/2', 'Far to the right of 1', 'Closer to 0 than 1/4', 'Halfway between 1/2 and 1'], a: 0, exp: '5 is half of 10, so 5/10 and 1/2 are equivalent fractions at the same location.' },
        { q: 'Which comparison is true?', choices: ['3/8 > 1/2', '2/6 > 2/3', '5/6 > 3/8', '1/4 = 2/6'], a: 2, exp: '5/6 is greater than 1/2 while 3/8 is less than 1/2, so 5/6 > 3/8.' },
        { q: 'Maya cuts a ribbon into 4 equal pieces and uses 3. Leo cuts an identical ribbon into 12 equal pieces. How many pieces must Leo use to match Maya’s length?', choices: ['3 pieces', '6 pieces', '8 pieces', '9 pieces'], a: 3, exp: '3/4 = (3×3)/(4×3) = 9/12, so 9 twelfths equals 3 fourths.' },
        { q: 'Why is 1/5 greater than 1/8 when both come from identical wholes?', choices: ['Sharing one whole among 5 equal parts makes each piece larger than sharing among 8 parts', 'Because 5 is always greater than 8', 'Because 1/8 is negative', 'Fractions with larger denominators are always bigger'], a: 0, exp: 'Fewer equal partitions of the same whole result in larger unit fractions.' }
      ]
    }),
    makeSheet({
      id: 'ccss-area-perimeter-design',
      title: 'Area, Perimeter & Same-Area Rectangle Exploration',
      gradeBand: '3-5',
      domain: 'Mathematics',
      ccss: '4.MD.A.3',
      standardTitle: 'Applying Area and Perimeter Formulas for Rectangles in Real-World Problems',
      simKey: 'areaperimeter',
      simName: 'Area & Perimeter Tile Lab',
      vocabDefinitions: [
        { term: 'area', def: 'The number of non-overlapping unit squares needed to cover the inside of a flat shape.' },
        { term: 'perimeter', def: 'The total linear distance around the outside boundary of a polygon.' },
        { term: 'square unit', def: 'A 1 × 1 square used to measure area, such as 1 sq ft or 1 sq m.' },
        { term: 'composite figure', def: 'A shape built by joining two or more rectangles without gaps or overlaps.' }
      ],
      priorKnowledge: [
        'Do two rectangular gardens with the exact same area (24 sq ft) always need the same amount of fencing?',
        'How is measuring carpet for a classroom floor different from measuring a trim border around the walls?'
      ],
      warmUp: {
        title: 'Simulation Warm-Up: Tile Count vs. Outer Edges',
        setup: 'Open Area & Perimeter Tile Lab and stamp a 3 × 4 rectangle onto the unit grid.',
        prompts: [
          'Count the unit squares inside (Area) and the outer unit segments (Perimeter).',
          'Move one corner tile to attach along the side. Did Area change? Did Perimeter change?'
        ]
      },
      activityA: {
        title: 'Activity A: Fixed Area of 24 Square Units',
        setup: 'Build every possible whole-number rectangle that has an exact area of 24 square units.',
        tableHeaders: ['Dimensions (L × W)', 'Area (sq units)', 'Perimeter (units)', 'Shape Description'],
        tableRows: ['1 (1 × 24 or 2 × 12)', '2 (3 × 8)', '3 (4 × 6)'],
        analysis: [
          'Which 24-square-unit rectangle needed the LEAST fencing (smallest perimeter)?',
          'Which 24-square-unit rectangle needed the MOST fencing (largest perimeter)?'
        ]
      },
      activityB: {
        title: 'Activity B: Fixed Perimeter of 20 Units',
        setup: 'Build rectangles whose perimeter is exactly 20 units (so L + W = 10) and compare their areas.',
        tableHeaders: ['Dimensions (L × W)', 'Perimeter (units)', 'Area (sq units)', 'Best for a Garden?'],
        tableRows: ['1 (1 × 9)', '2 (3 × 7)', '3 (5 × 5 Square)'],
        analysis: [
          'What shape maximized the inside area for a fixed 20-unit fence?',
          'Explain why a 1 × 9 pen and a 5 × 5 pen use equal fencing yet hold very different areas.'
        ]
      },
      cerPrompt: 'Write a CER design recommendation for a school garden committee explaining how to choose rectangle dimensions to maximize planting area with 20 meters of border.',
      teacherNotes: 'Core geometric insight: among rectangles of fixed perimeter, the square maximizes area; among rectangles of fixed area, the shape closest to a square minimizes perimeter.',
      assessment: [
        { q: 'A rectangular rug is 7 ft long and 4 ft wide. What are its area and perimeter?', choices: ['Area = 11 sq ft, Perimeter = 28 ft', 'Area = 28 sq ft, Perimeter = 22 ft', 'Area = 22 sq ft, Perimeter = 28 ft', 'Area = 28 sq ft, Perimeter = 11 ft'], a: 1, exp: 'Area = 7 × 4 = 28 sq ft; Perimeter = 2 × (7 + 4) = 22 ft.' },
        { q: 'Two rectangles each have an area of 16 sq m: Rectangle A is 4 m × 4 m and Rectangle B is 2 m × 8 m. Which needs more fencing?', choices: ['Rectangle B (perimeter 20 m vs. 16 m)', 'Rectangle A (perimeter 20 m vs. 16 m)', 'Both need the exact same 16 m fence', 'Neither rectangle has a perimeter'], a: 0, exp: '2×(2+8) = 20 m is greater than 2×(4+4) = 16 m even though both areas equal 16 sq m.' },
        { q: 'A rectangular playground has a perimeter of 30 m and a length of 9 m. What is its width?', choices: ['21 m', '12 m', '6 m', '3 m'], a: 2, exp: 'Half the perimeter is L + W = 15 m, so W = 15 − 9 = 6 m.' },
        { q: 'Which rectangle made with 24 m of fencing encloses the LARGEST area?', choices: ['1 m × 11 m (11 sq m)', '2 m × 10 m (20 sq m)', '4 m × 8 m (32 sq m)', '6 m × 6 m (36 sq m)'], a: 3, exp: 'Closer-to-square rectangles enclose greater area for the same perimeter; 6 × 6 = 36 sq m is maximum.' },
        { q: 'An L-shaped patio is made by joining a 5 m × 4 m rectangle and a 3 m × 2 m rectangle without overlap. What is its total area?', choices: ['26 sq m', '14 sq m', '60 sq m', '20 sq m'], a: 0, exp: 'Areas of non-overlapping parts add: (5×4) + (3×2) = 20 + 6 = 26 sq m.' }
      ]
    }),
    makeSheet({
      id: 'ccss-multiplication-area-model',
      title: 'Multi-Digit Multiplication & Distributive Area Models',
      gradeBand: '3-5',
      domain: 'Mathematics',
      ccss: '4.NBT.B.5',
      standardTitle: 'Multiplying Multi-Digit Whole Numbers Using Place-Value Area Models',
      simKey: 'areamodel',
      simName: 'Multiplication Area Model Lab',
      vocabDefinitions: [
        { term: 'partial product', def: 'The result of multiplying one place-value part of a factor by one place-value part of another.' },
        { term: 'distributive property', def: 'Breaking a factor into a sum of easier parts, multiplying each part, and adding the products.' },
        { term: 'expanded form', def: 'Writing a number as the sum of its place values, such as 36 = 30 + 6.' },
        { term: 'factor', def: 'A number multiplied by another number to find a product.' }
      ],
      priorKnowledge: [
        'How can you multiply 4 × 27 in your head by breaking 27 into 20 + 7?',
        'Why does a 2-digit × 2-digit area box split into FOUR smaller rectangles?'
      ],
      warmUp: {
        title: 'Simulation Warm-Up: Splitting a Rectangle by Place Value',
        setup: 'Open Multiplication Area Model Lab and enter 6 × 24.',
        prompts: [
          'Read the two partial product boxes (6 × 20 and 6 × 4). What is their sum?',
          'Check whether splitting 24 into 10 + 10 + 4 gives the same total area.'
        ]
      },
      activityA: {
        title: 'Activity A: 1-Digit × 2-Digit & 3-Digit Partial Products',
        setup: 'Model 7 × 38, 6 × 54, and 4 × 125 using place-value partitions in the simulation.',
        tableHeaders: ['Problem', 'Expanded Form', 'Partial Products', 'Total Product'],
        tableRows: ['1 (7 × 38)', '2 (6 × 54)', '3 (4 × 125)'],
        analysis: [
          'Why is multiplying by multiples of 10 (like 7 × 30) faster than counting one by one?',
          'How does each box in the area model match a step in the standard algorithm?'
        ]
      },
      activityB: {
        title: 'Activity B: 2-Digit × 2-Digit Four-Box Grid',
        setup: 'Build area models for 23 × 14, 34 × 26, and 45 × 32, recording all four partial products.',
        tableHeaders: ['Problem', 'Tens × Tens Box', 'Remaining 3 Boxes', 'Sum (Final Product)'],
        tableRows: ['1 (23 × 14)', '2 (34 × 26)', '3 (45 × 32)'],
        analysis: [
          'A student claimed 23 × 14 = (20 × 10) + (3 × 4) = 212. Which two boxes did they forget?',
          'Explain how estimating 30 × 30 = 900 helps check whether your answer to 34 × 26 is reasonable.'
        ]
      },
      cerPrompt: 'Write a CER explanation demonstrating why 23 × 14 requires four partial products instead of two, supported by an area-model diagram.',
      teacherNotes: 'Targets the classic 2-digit multiplication error (multiplying only tens×tens and ones×ones). The 4-box area grid makes the two cross terms (tens×ones) visually unmistakable.',
      assessment: [
        { q: 'Which sum of partial products correctly equals 6 × 47?', choices: ['(6 × 4) + (6 × 7) = 66', '(6 × 40) + (6 × 7) = 282', '(6 × 40) + 7 = 247', '(60 × 4) + (60 × 7) = 660'], a: 1, exp: '47 splits into 40 + 7, so 6 × 47 = 240 + 42 = 282.' },
        { q: 'In a 2-digit area model for 24 × 13, what are the four partial products?', choices: ['200, 60, 40, and 12 (sum = 312)', '200 and 12 only (sum = 212)', '20, 4, 10, and 3 (sum = 37)', '240 and 130 (sum = 370)'], a: 0, exp: '(20+4)(10+3) = 20×10 + 20×3 + 4×10 + 4×3 = 200 + 60 + 40 + 12 = 312.' },
        { q: 'Which expression uses the distributive property to simplify 8 × 99 mentally?', choices: ['(8 × 90) + 9', '(8 × 100) + (8 × 1)', '(8 × 100) − (8 × 1) = 792', '(8 × 9) × 9'], a: 2, exp: '99 = 100 − 1, so 8 × 99 = 800 − 8 = 792.' },
        { q: 'A school auditorium has 32 rows with 25 seats in each row. How many seats are there in total?', choices: ['57 seats', '610 seats', '750 seats', '800 seats'], a: 3, exp: '32 × 25 = (30×25) + (2×25) = 750 + 50 = 800 seats.' },
        { q: 'Which estimation best checks the reasonableness of 48 × 21?', choices: ['50 × 20 = 1,000', '40 × 10 = 400', '50 + 20 = 70', '100 × 20 = 2,000'], a: 0, exp: 'Rounding 48 → 50 and 21 → 20 gives 50 × 20 = 1,000, very close to exact 1,008.' }
      ]
    }),
    makeSheet({
      id: 'ccss-coordinate-plane-map',
      title: 'Coordinate Plane Mapping, Ordered Pairs & Distance',
      gradeBand: '3-5',
      domain: 'Mathematics',
      ccss: '5.G.A.1',
      standardTitle: 'Graphing Points in the First Quadrant and Interpreting Coordinate Values',
      simKey: 'coordgrid',
      simName: 'Coordinate Grid Lab',
      vocabDefinitions: [
        { term: 'origin', def: 'The starting point (0, 0) where the horizontal x-axis and vertical y-axis intersect.' },
        { term: 'ordered pair', def: 'A pair of numbers (x, y) giving exact horizontal distance first and vertical distance second.' },
        { term: 'x-axis', def: 'The horizontal number line running left-to-right across the coordinate plane.' },
        { term: 'y-axis', def: 'The vertical number line running bottom-to-top on the coordinate plane.' }
      ],
      priorKnowledge: [
        'Does the ordered pair (2, 5) name the exact same location on a grid as (5, 2)? Explain why or why not.',
        'How do city street maps and GPS grids use two coordinates to locate a park or library?'
      ],
      warmUp: {
        title: 'Simulation Warm-Up: Walking Over, Then Up',
        setup: 'Open Coordinate Grid Lab in Quadrant I and place Point A at (3, 4).',
        prompts: [
          'From the origin (0, 0), how many units right and how many units up did you move to reach (3, 4)?',
          'Now plot Point B at (4, 3). Describe how Point A and Point B differ visually.'
        ]
      },
      activityA: {
        title: 'Activity A: Mapping Shapes & Horizontal/Vertical Distances',
        setup: 'Plot vertices A(2, 2), B(8, 2), C(8, 6), and D(2, 6) and connect them in order.',
        tableHeaders: ['Segment', 'Endpoint Coordinates', 'Shared Coordinate (x or y)', 'Segment Length (units)'],
        tableRows: ['1 (Segment AB)', '2 (Segment BC)', '3 (Perimeter & Area of ABCD)'],
        analysis: [
          'How can you calculate the distance from (2, 2) to (8, 2) using subtraction without counting squares?',
          'What stays constant along any vertical grid line?'
        ]
      },
      activityB: {
        title: 'Activity B: Graphing a Real-World Pattern',
        setup: 'A Maine lighthouse ferry earns $4 per ticket. Plot pairs (x = tickets, y = dollars) for x = 1, 2, 3, and 4.',
        tableHeaders: ['Tickets Sold (x)', 'Total Dollars (y)', 'Ordered Pair (x, y)', 'Pattern Observed'],
        tableRows: ['1 (x = 1)', '2 (x = 2)', '3 (x = 4)'],
        analysis: [
          'Describe the visual pattern formed by all four plotted points.',
          'Use your graph to predict the ordered pair when x = 6 tickets are sold.'
        ]
      },
      cerPrompt: 'Write a CER explanation describing why coordinate order matters in (x, y) pairs and how coordinates let us calculate exact horizontal and vertical distances.',
      teacherNotes: 'Reinforce "x first (horizontal), y second (vertical)" and show that points sharing the same y-value lie on a horizontal line whose length is |x₂ − x₁|.',
      assessment: [
        { q: 'Starting at the origin (0, 0), how do you plot the ordered pair (6, 2)?', choices: ['Move 2 units right, then 6 units up', 'Move 6 units right along the x-axis, then 2 units up along the y-axis', 'Move 6 units up, then 2 units left', 'Stay at (0, 0) and draw a circle of radius 8'], a: 1, exp: 'The first coordinate (x = 6) moves right; the second coordinate (y = 2) moves up.' },
        { q: 'What is the grid distance between Point P(3, 7) and Point Q(9, 7)?', choices: ['6 units horizontally', '12 units vertically', '14 units diagonally', '3 units horizontally'], a: 0, exp: 'Both points share y = 7, so horizontal distance is 9 − 3 = 6 units.' },
        { q: 'Three corners of a rectangle are at (1, 2), (7, 2), and (7, 5). Where must the fourth corner be?', choices: ['(5, 1)', '(7, 7)', '(1, 5)', '(2, 7)'], a: 2, exp: 'The missing top-left corner shares x = 1 with (1, 2) and y = 5 with (7, 5), giving (1, 5).' },
        { q: 'Where does the point (0, 8) lie on the coordinate plane?', choices: ['On the x-axis, 8 units right of origin', '8 units right and 8 units up', 'Inside the center at (4, 4)', 'On the y-axis, 8 units directly above the origin'], a: 3, exp: 'When x = 0, there is zero horizontal move, placing the point directly on the vertical y-axis.' },
        { q: 'If every step right adds 1 hour and every step up adds 5 miles walked, what does the point (3, 15) represent?', choices: ['15 miles walked in 3 hours', '3 miles walked in 15 hours', '18 miles walked in 1 hour', '5 miles walked in 3 hours'], a: 0, exp: 'x = 3 hours and y = 15 miles gives 15 miles walked in 3 hours.' }
      ]
    }),

    // =========================================================================
    // GRADES 6–8 MIDDLE SCHOOL (20 SHEETS: 6 Phys, 5 Life, 3 Earth, 2 Eng, 4 Math)
    // =========================================================================
    makeSheet({
      id: 'ngss-cell-organelles',
      title: 'Cell Structure & Organelle Functions',
      gradeBand: '6-8',
      domain: 'Life Science',
      ngss: 'MS-LS1-2',
      ngssTitle: 'Modeling Cell Function and Organelle Subsystems',
      simKey: 'cell',
      simName: 'Cell Explorer Lab',
      vocabDefinitions: [
        { term: 'mitochondria', def: 'Organelles that perform cellular respiration to release usable ATP energy from sugars.' },
        { term: 'chloroplast', def: 'Plant cell organelle containing chlorophyll that converts sunlight into chemical energy.' },
        { term: 'cell membrane', def: 'A selectively permeable boundary regulating which substances enter and leave every cell.' },
        { term: 'nucleus', def: 'The control center housing chromosomal DNA instructions inside eukaryotic cells.' },
        { term: 'cell wall', def: 'A rigid cellulose outer layer surrounding plant cells to provide structural support.' }
      ],
      priorKnowledge: [
        'How is a single living cell similar to a city or factory with specialized departments?',
        'Name two structures found in a plant leaf cell that an animal muscle cell does not have.'
      ],
      warmUp: {
        title: 'Simulation Warm-Up: Touring Animal vs. Plant Views',
        setup: 'Open Cell Explorer Lab and switch between the Animal Cell and Plant Cell models.',
        prompts: [
          'Click on the nucleus and cell membrane in both cells. What functions stay identical across both?',
          'Spot two green or outer structures that appear only when you select the Plant Cell.'
        ]
      },
      activityA: {
        title: 'Activity A: Animal vs. Plant Cell Subsystem Audit',
        setup: 'Inspect both Animal Cell and Plant Cell models, toggling each organelle to inspect its role.',
        tableHeaders: ['Organelle', 'Present in Animal?', 'Present in Plant?', 'Primary Function'],
        tableRows: ['1 (Nucleus & Cell Membrane)', '2 (Mitochondria)', '3 (Chloroplast & Cell Wall)'],
        analysis: [
          'Why do plant cells require BOTH chloroplasts AND mitochondria?',
          'How does the selectively permeable cell membrane help maintain internal balance?'
        ]
      },
      activityB: {
        title: 'Activity B: Organelle Disruption Thought Experiment',
        setup: 'Disable mitochondria output or block membrane transport and track cell ATP and survival.',
        tableHeaders: ['Disrupted Organelle', 'Immediate Cell Effect', 'System Analogy', 'Recovery Possible?'],
        tableRows: ['1 (Mitochondria Blocked)', '2 (Chloroplasts in Dark)', '3 (Cell Membrane Damaged)'],
        analysis: [
          'Why do active muscle cells contain far more mitochondria than fat storage cells?',
          'Explain how cell wall rigidity helps tall plants stand upright without bones.'
        ]
      },
      cerPrompt: 'Construct a CER model explaining how the cell membrane, nucleus, mitochondria, and chloroplasts work together as interacting subsystems.',
      teacherNotes: 'Highlight a classic MS misconception: plants DO have mitochondria and perform cellular respiration continuously—chloroplasts make glucose, mitochondria release usable ATP.',
      assessment: [
        { q: 'Which organelle regulates what enters and exits both plant and animal cells?', choices: ['Cell wall', 'Cell membrane', 'Chloroplast', 'Large central vacuole'], a: 1, exp: 'All cells have a selectively permeable cell membrane controlling molecular transport.' },
        { q: 'Which two structures are present in plant cells but absent in animal cells?', choices: ['Cell wall and chloroplasts', 'Nucleus and ribosomes', 'Cell membrane and cytoplasm', 'Mitochondria and DNA'], a: 0, exp: 'Plant cells contain rigid cellulose cell walls and photosynthetic chloroplasts.' },
        { q: 'What is the primary role of mitochondria inside eukaryotic cells?', choices: ['Capturing direct sunlight to form starch', 'Providing a rigid outer woody shell', 'Releasing usable energy (ATP) from food molecules through cellular respiration', 'Storing the entire chromosomal blueprint'], a: 2, exp: 'Mitochondria carry out cellular respiration to supply ATP energy for cell processes.' },
        { q: 'Why do heart muscle cells contain thousands of mitochondria per cell?', choices: ['Muscle cells perform daytime photosynthesis', 'Mitochondria store dense bone calcium', 'Heart cells lack a cell membrane', 'Continuous muscle contraction demands high amounts of ATP energy'], a: 3, exp: 'Energy-intensive tissues pack more mitochondria to sustain high ATP output.' },
        { q: 'If chloroplasts in a leaf cell stop receiving light, why does the cell remain alive overnight?', choices: ['Mitochondria release energy from stored sugars made earlier during daylight', 'The cell wall turns directly into glucose', 'The nucleus manufactures bright sunlight', 'Animal cells pump sugar into leaves'], a: 0, exp: 'Plants store glucose/starch made in daylight and break it down via mitochondria at night.' }
      ]
    }),
    makeSheet({
      id: 'ngss-punnett-heredity',
      title: 'Punnett Squares, Alleles & Genetic Variation',
      gradeBand: '6-8',
      domain: 'Life Science',
      ngss: 'MS-LS3-2',
      ngssTitle: 'Sexual vs. Asexual Reproduction and Trait Probability',
      simKey: 'punnett',
      simName: 'Punnett Genetics Lab',
      vocabDefinitions: [
        { term: 'allele', def: 'One of two or more alternative versions of a gene inherited from parents (e.g., G or g).' },
        { term: 'genotype', def: 'The two-allele genetic combination an organism carries for a trait (such as GG, Gg, or gg).' },
        { term: 'phenotype', def: 'The observable physical characteristic expressed by an organism (such as green or yellow pods).' },
        { term: 'heterozygous', def: 'Carrying two different alleles for a gene (such as Gg), where the dominant trait is expressed.' }
      ],
      priorKnowledge: [
        'Why can two brown-eyed parents sometimes have a blue-eyed child?',
        'How does offspring genetic variety differ between cloning (asexual) and sexual reproduction?'
      ],
      warmUp: {
        title: 'Simulation Warm-Up: Setting Parent Alleles',
        setup: 'Open Punnett Genetics Lab and assign Parent 1 = Gg and Parent 2 = gg.',
        prompts: [
          'Fill the four interior Punnett boxes. How many boxes show Gg and how many show gg?',
          'Convert those box counts into predicted percentages for green versus yellow pods.'
        ]
      },
      activityA: {
        title: 'Activity A: Monohybrid Cross Predictions',
        setup: 'Run three crosses for pea pod color (G = green dominant, g = yellow recessive).',
        tableHeaders: ['Parental Cross', 'Predicted Genotypes', 'Green : Yellow Ratio', '% Yellow (gg)'],
        tableRows: ['1 (GG × gg)', '2 (Gg × Gg)', '3 (Gg × gg)'],
        analysis: [
          'In the Gg × Gg cross, how can a recessive yellow phenotype appear even though both parents are green?',
          'Explain the difference between an organism’s genotype and phenotype using Gg.'
        ]
      },
      activityB: {
        title: 'Activity B: Sample Size vs. Theoretical Probability',
        setup: 'Simulate 4 offspring vs. 400 offspring for a Gg × Gg cross and compare observed ratios to the theoretical 3:1 prediction.',
        tableHeaders: ['Offspring Simulated', 'Observed Green (%)', 'Observed Yellow (%)', 'Distance from 75% / 25%'],
        tableRows: ['1 (4 Offspring)', '2 (40 Offspring)', '3 (400 Offspring)'],
        analysis: [
          'Why can a family of 4 offspring deviate from 75% green / 25% yellow while 400 offspring land close to 3:1?',
          'How does independent assortment of parental alleles increase genetic variation?'
        ]
      },
      cerPrompt: 'Write a CER argument explaining how Punnett squares model probability in sexual reproduction and why large sample sizes match predictions more closely.',
      teacherNotes: 'Emphasize that each fertilization is an independent event: 25% gg means a 1-in-4 chance per offspring, not a fixed outcome of exactly 1 yellow in every 4 seeds.',
      assessment: [
        { q: 'In a cross between two heterozygous green-pod pea plants (Gg × Gg), what percentage of offspring are predicted to have yellow pods (gg)?', choices: ['0%', '50%', '25%', '75%'], a: 2, exp: 'The 4 squares give GG, Gg, Gg, gg — 1 of 4 (25%) is homozygous recessive (gg).' },
        { q: 'Which term describes the observable physical trait of an organism (such as purple flowers)?', choices: ['Phenotype', 'Genotype', 'Chromosome', 'Mitosis'], a: 0, exp: 'Phenotype is the expressed physical characteristic; genotype is the allele pair.' },
        { q: 'If a homozygous dominant plant (TT) is crossed with a homozygous recessive plant (tt), every offspring will have genotype:', choices: ['TT only (homozygous tall)', 'Tt (100% tall phenotype)', 'tt only (homozygous short)', '50% TT and 50% tt'], a: 1, exp: 'Each offspring inherits one T from TT and one t from tt, making all offspring heterozygous Tt.' },
        { q: 'How does asexual reproduction differ from sexual reproduction in offspring genetics?', choices: ['Asexual reproduction requires two unrelated species', 'Sexual reproduction creates exact clones only', 'Neither process passes DNA to offspring', 'Asexual reproduction yields genetically identical offspring; sexual reproduction creates genetic variation'], a: 3, exp: 'Asexual reproduction copies one parent’s genome, whereas sexual reproduction recombines alleles from two parents.' },
        { q: 'A Gg × gg cross yields 4 offspring and 3 happen to be yellow (gg) instead of the predicted 2. Why?', choices: ['Each offspring is an independent 50% chance, so small samples naturally vary', 'The dominant allele vanished permanently', 'Punnett squares apply only to mammals', 'The 50% ratio calculation must be wrong'], a: 0, exp: 'Probability predicts long-run ratios; small trials show random sampling variation.' }
      ]
    }),
    makeSheet({
      id: 'ngss-plate-tectonics',
      title: 'Plate Boundaries, Earthquakes & Crustal Motion',
      gradeBand: '6-8',
      domain: 'Earth & Space Science',
      ngss: 'MS-ESS2-3',
      ngssTitle: 'Evidence of Past Plate Motions & Tectonic Boundaries',
      simKey: 'platetectonics',
      simName: 'Plate Tectonics Lab',
      vocabDefinitions: [
        { term: 'convergent boundary', def: 'A plate margin where two lithospheric plates collide, producing trenches, arcs, or mountains.' },
        { term: 'divergent boundary', def: 'A zone where plates pull apart and rising magma solidifies into new oceanic crust.' },
        { term: 'transform fault', def: 'A boundary where two plates grind horizontally past each other, causing shallow earthquakes.' },
        { term: 'subduction', def: 'The sinking of denser oceanic crust beneath less dense crust back into the mantle.' }
      ],
      priorKnowledge: [
        'Why do the coastlines of South America and Africa fit together like puzzle pieces?',
        'Why do most volcanoes and major earthquakes cluster in narrow belts like the Pacific Ring of Fire?'
      ],
      warmUp: {
        title: 'Simulation Warm-Up: Driving Mantle Convection',
        setup: 'Open Plate Tectonics Lab and enable cross-section view with earthquake markers visible.',
        prompts: [
          'Compare the thickness and density labels on oceanic crust versus continental crust.',
          'Run the simulator for 5 million years at a divergent ridge. Where does fresh basalt appear?'
        ]
      },
      activityA: {
        title: 'Activity A: Comparing the Three Plate Boundaries',
        setup: 'Simulate Divergent, Convergent (oceanic-continental), and Transform boundaries over millions of years.',
        tableHeaders: ['Boundary Type', 'Plate Motion', 'Landform Created', 'Earthquake / Volcano Activity'],
        tableRows: ['1 (Divergent Ridge)', '2 (Convergent Subduction)', '3 (Transform Fault)'],
        analysis: [
          'Where is new oceanic crust formed, and where is older dense oceanic crust recycled into the mantle?',
          'Why do transform boundaries generate strong shallow earthquakes but few volcanoes?'
        ]
      },
      activityB: {
        title: 'Activity B: Seafloor Age & Fossil Evidence',
        setup: 'Inspect seafloor age stripes moving outward from a mid-ocean ridge and compare matching fossil zones across separated continents.',
        tableHeaders: ['Distance from Ridge', 'Rock Age Pattern', 'Matching Evidence Type', 'Inference About Motion'],
        tableRows: ['1 (At Ridge Crest)', '2 (500 km East & West)', '3 (1,500 km East & West)'],
        analysis: [
          'How does symmetric seafloor aging prove that ocean basins spread apart over time?',
          'How do ancient Glossopteris plant fossils found on separate southern continents support continental drift?'
        ]
      },
      cerPrompt: 'Write a CER explanation using fossil distributions, coastline shapes, and seafloor rock ages to argue that Earth’s tectonic plates have moved over geologic time.',
      teacherNotes: 'Key insight: oceanic crust is denser than continental crust so it subducts; seafloor rock gets symmetrically older moving away from mid-ocean ridges.',
      assessment: [
        { q: 'At a divergent boundary beneath an ocean, two tectonic plates move apart and:', choices: ['Ocean crust melts into solid iron plates', 'Rising magma cools to form new oceanic crust at a mid-ocean ridge', 'Mountains collide and shrink rapidly', 'All earthquake activity ceases permanently'], a: 1, exp: 'Seafloor spreading builds new basaltic crust symmetrically on both sides of the ridge.' },
        { q: 'What happens when dense oceanic crust collides with less dense continental crust at a convergent boundary?', choices: ['The oceanic plate subducts beneath the continental plate, forming a trench and volcanic arc', 'Both plates freeze motionless forever', 'The continental plate sinks below oceanic basalt', 'A flat sandy beach forms with zero earthquakes'], a: 0, exp: 'Denser oceanic lithosphere sinks into the mantle (subduction), triggering partial melting and volcanism.' },
        { q: 'Which feature is most characteristic of a transform boundary like the San Andreas Fault?', choices: ['A deep subduction trench and island arc', 'New seafloor basalt erupting down the center', 'Plates sliding horizontally past one another, causing frequent earthquakes', 'Glacial valley carving by ice sheets'], a: 2, exp: 'Lateral grinding along transform faults stores elastic stress released as earthquakes.' },
        { q: 'How does seafloor rock age change as you travel away from a mid-ocean ridge?', choices: ['Rock gets younger farther from the ridge', 'All ocean crust has the exact same age', 'Age varies randomly with zero pattern', 'Rock gets progressively older symmetrically on both sides of the ridge'], a: 3, exp: 'Youngest crust forms at the ridge crest and is pushed outward as older bands over millions of years.' },
        { q: 'Why do identical freshwater reptile fossils (Mesosaurus) appear in both South America and Africa?', choices: ['Those landmasses were once joined together before drifting apart', 'Freshwater reptiles swam 5,000 km across salty ocean', 'Migrating birds carried fossil rocks across the Atlantic', 'Ocean tides carved identical skeleton shapes'], a: 0, exp: 'Matching fossils of non-oceanic species across oceans provide strong evidence of past continental connection.' }
      ]
    }),
    makeSheet({
      id: 'ngss-heat-transfer-thermal',
      title: 'Thermal Energy, Conduction & Insulation Design',
      gradeBand: '6-8',
      domain: 'Physical Science',
      ngss: 'MS-PS3-3',
      ngssTitle: 'Designing a Device to Minimize or Maximize Thermal Energy Transfer',
      simKey: 'heatlab',
      simName: 'Heat & Thermal Lab',
      vocabDefinitions: [
        { term: 'conduction', def: 'Direct transfer of thermal energy through collisions between touching particles.' },
        { term: 'convection', def: 'Heat transfer by bulk movement of warmer, less dense fluid rising and cooler fluid sinking.' },
        { term: 'radiation', def: 'Transfer of energy by electromagnetic waves that can travel across empty space.' },
        { term: 'thermal equilibrium', def: 'The state reached when two contacting objects arrive at the same temperature with zero net heat flow.' }
      ],
      priorKnowledge: [
        'Why does a metal spoon left in hot soup feel hot much faster than a wooden spoon?',
        'In which direction does thermal energy always flow between a warm mug and a cold room?'
      ],
      warmUp: {
        title: 'Simulation Warm-Up: Watching Particle Speed',
        setup: 'Open Heat & Thermal Lab and place a hot block (80 °C) in contact with a cool block (20 °C).',
        prompts: [
          'Compare particle vibration speed in the hot block versus the cool block at 0 seconds.',
          'Run for 60 seconds. What temperature do both blocks approach?'
        ]
      },
      activityA: {
        title: 'Activity A: Material Conductivity Trials',
        setup: 'Heat an 80 °C water container wrapped in aluminum, glass, or foam insulation inside a 20 °C room for 10 minutes.',
        tableHeaders: ['Material Tested', 'Start Temp (°C)', 'Temp After 10 min (°C)', 'Temp Drop (ΔT)'],
        tableRows: ['1 (Aluminum — Conductor)', '2 (Glass — Moderate)', '3 (Foam / Air Gap — Insulator)'],
        analysis: [
          'Which material minimized thermal energy transfer most effectively, and why?',
          'At what temperature will all three containers eventually stop cooling?'
        ]
      },
      activityB: {
        title: 'Activity B: Mass & Specific Heat Comparison',
        setup: 'Apply identical thermal energy input to 100 g of water, 200 g of water, and 100 g of iron.',
        tableHeaders: ['Sample & Mass', 'Initial Temp (°C)', 'Final Temp (°C)', 'Temperature Gain (ΔT)'],
        tableRows: ['1 (100 g Water)', '2 (200 g Water)', '3 (100 g Iron)'],
        analysis: [
          'Why did 200 g of water rise half as much in temperature as 100 g of water with the same heat input?',
          'How does water’s high specific heat moderate coastal temperatures in Portland, Maine?'
        ]
      },
      cerPrompt: 'Write a CER engineering recommendation for designing an insulated lunch thermos that keeps soup warm for 4 hours using evidence from your trials.',
      teacherNotes: 'Reinforce particle motion: heat flows from higher-kinetic-energy (warmer) regions to lower-kinetic-energy (cooler) regions until thermal equilibrium; doubling mass halves ΔT for equal Q.',
      assessment: [
        { q: 'Thermal energy spontaneously transfers between two touching objects in which direction?', choices: ['From the cooler object to the warmer object', 'Only upward regardless of temperature', 'From the warmer object to the cooler object until temperatures equalize', 'Never between solid metal materials'], a: 2, exp: 'Energy flows down the temperature gradient from higher to lower average particle kinetic energy.' },
        { q: 'Why does trapped air inside foam or double-walled vacuum flasks make an effective insulator?', choices: ['Air particles are far apart and resist conduction, and trapping air suppresses convection', 'Trapped air generates new thermal energy', 'Foam reflects downward gravitational force', 'Still air conducts heat faster than copper'], a: 0, exp: 'Reducing particle collisions slows conduction while compartmentalizing air stops convection currents.' },
        { q: 'Equal amounts of heat are added to 100 g of water and 200 g of water starting at 20 °C. Which warms more?', choices: ['The 200 g sample warms twice as many degrees', 'The 100 g sample warms twice as many degrees because fewer particles share the same energy', 'Both reach the exact same final temperature', 'Neither water sample changes temperature'], a: 1, exp: 'ΔT = Q / (m·c); doubling mass cuts temperature rise in half for equal energy input.' },
        { q: 'Warm air rising above a radiator while cooler air sinks to replace it is an example of:', choices: ['Conduction', 'Electromagnetic radiation', 'Nuclear fission', 'Convection'], a: 3, exp: 'Convection transfers thermal energy via bulk circulation of warmer (less dense) and cooler (denser) fluids.' },
        { q: 'How does thermal energy from the Sun cross empty space to warm Earth?', choices: ['Radiation (electromagnetic waves)', 'Conduction through vacuum molecules', 'Convection currents in empty space', 'Longitudinal sound waves'], a: 0, exp: 'Radiation requires no material medium and travels as electromagnetic waves through vacuum.' }
      ]
    }),
    makeSheet({
      id: 'ngss-waves-amplitude-freq',
      title: 'Wave Amplitude, Wavelength, Frequency & Energy',
      gradeBand: '6-8',
      domain: 'Physical Science',
      ngss: 'MS-PS4-1',
      ngssTitle: 'Mathematical Relationships Between Wave Amplitude and Energy',
      simKey: 'wave',
      simName: 'Wave Lab',
      vocabDefinitions: [
        { term: 'amplitude', def: 'The maximum height of a wave crest (or depth of a trough) measured from its resting midline.' },
        { term: 'wavelength', def: 'The spatial distance between two consecutive identical points, such as crest to crest (λ).' },
        { term: 'frequency', def: 'The number of complete wave cycles passing a point every second, measured in hertz (Hz).' },
        { term: 'wave speed', def: 'How fast a wave pattern travels through a medium, equal to frequency × wavelength (v = f·λ).' }
      ],
      priorKnowledge: [
        'What is the difference between turning up the volume (loudness) of a speaker versus playing a higher musical pitch?',
        'When a water wave passes a floating cork, does the cork travel across the pond or bob mostly up and down?'
      ],
      warmUp: {
        title: 'Simulation Warm-Up: Measuring a Single Crest',
        setup: 'Open Wave Lab and pause an oscillating transverse wave with grid rulers enabled.',
        prompts: [
          'Measure the vertical distance from midline to crest (amplitude) and horizontal crest-to-crest distance (wavelength).',
          'Watch one highlighted bead on the string as the wave passes. Does the bead move horizontally across the screen?'
        ]
      },
      activityA: {
        title: 'Activity A: Frequency & Wavelength at Constant Speed',
        setup: 'With wave speed fixed (e.g., 12 m/s), measure wavelength at frequencies of 1 Hz, 2 Hz, and 4 Hz.',
        tableHeaders: ['Frequency f (Hz)', 'Wavelength λ (m)', 'Product f × λ (m/s)', 'Pitch / Crest Spacing'],
        tableRows: ['1 (1 Hz)', '2 (2 Hz)', '3 (4 Hz)'],
        analysis: [
          'When frequency doubles at constant wave speed, what happens to wavelength?',
          'Verify whether v = f × λ held across all three trials.'
        ]
      },
      activityB: {
        title: 'Activity B: Amplitude vs. Relative Wave Energy',
        setup: 'Keep frequency constant at 2 Hz and test Amplitudes of 1 unit, 2 units, and 3 units while recording relative energy transmitted.',
        tableHeaders: ['Amplitude A', 'Frequency (Hz)', 'Relative Wave Energy', 'Ratio vs Trial 1'],
        tableRows: ['1 (A = 1)', '2 (A = 2)', '3 (A = 3)'],
        analysis: [
          'When amplitude doubled from 1 to 2, by what factor did wave energy increase (2× or 4×)?',
          'How does this proportional relationship (E ∝ A²) explain why high-amplitude ocean swells erode coastlines so forcefully?'
        ]
      },
      cerPrompt: 'Write a CER explanation using your data table to describe how frequency relates to wavelength and how amplitude relates to wave energy.',
      teacherNotes: 'Core MS-PS4-1 quantitative discovery: at fixed speed, λ = v/f (inverse); wave energy scales with amplitude squared (2× amplitude → 4× energy, 3× amplitude → 9× energy).',
      assessment: [
        { q: 'If a wave travels at constant speed and its frequency doubles, its wavelength:', choices: ['Doubles as well', 'Is cut in half', 'Quadruples immediately', 'Stays completely unchanged'], a: 1, exp: 'Since v = f × λ is constant, doubling f requires λ to halve.' },
        { q: 'A wave has a frequency of 3 Hz and a wavelength of 4 m. What is its wave speed?', choices: ['12 m/s', '0.75 m/s', '7 m/s', '1.33 m/s'], a: 0, exp: 'Wave speed v = f × λ = 3 Hz × 4 m = 12 m/s.' },
        { q: 'If the amplitude of a mechanical wave doubles while frequency stays the same, the energy it carries increases by a factor of:', choices: ['2', '1 (no change)', '4 (amplitude squared)', '0.5'], a: 2, exp: 'Mechanical wave energy is proportional to the square of amplitude (2² = 4).' },
        { q: 'Which wave property determines the perceived loudness of a sound wave?', choices: ['Medium color', 'Wavelength only', 'Direction of gravity', 'Amplitude'], a: 3, exp: 'Larger sound-wave amplitudes carry more energy and sound louder; frequency controls pitch.' },
        { q: 'What does a wave transport from one place to another?', choices: ['Energy without permanently transporting the medium itself', 'Only solid matter pushed to the far shore', 'Zero energy and zero particle motion', 'New mass created along the string'], a: 0, exp: 'Particles oscillate locally around equilibrium while transferring energy across the medium.' }
      ]
    }),
    makeSheet({
      id: 'ngss-bridge-truss-forces',
      title: 'Engineering Truss Bridges: Tension, Compression & Constraints',
      gradeBand: '6-8',
      domain: 'Engineering Design',
      ngss: 'MS-ETS1-2',
      ngssTitle: 'Evaluating Competing Design Solutions Using Criteria & Constraints',
      simKey: 'bridgelab',
      simName: 'Bridge Engineering Lab',
      vocabDefinitions: [
        { term: 'compression', def: 'A pushing or squeezing internal force that tries to shorten a structural beam.' },
        { term: 'tension', def: 'A pulling or stretching internal force that tries to lengthen a cable or lower chord.' },
        { term: 'truss triangle', def: 'A three-member rigid geometric frame that distributes loads without racking sideways.' },
        { term: 'constraint', def: 'A real engineering limit such as maximum budget, span width, or available materials.' }
      ],
      priorKnowledge: [
        'Why do steel bridges use triangles instead of open squares in their side frames?',
        'When a truck drives across the middle of a bridge, does the bottom beam get squished or stretched?'
      ],
      warmUp: {
        title: 'Simulation Warm-Up: Reading Stress Color Maps',
        setup: 'Open Bridge Engineering Lab and run a test vehicle across the starter beam bridge.',
        prompts: [
          'Notice which members tint blue (tension) versus red (compression) as the load reaches mid-span.',
          'Add one triangular brace above the center joint and re-test. How does peak member stress change?'
        ]
      },
      activityA: {
        title: 'Activity A: Beam vs. Triangular Truss Load Test',
        setup: 'Test a flat beam, a square-frame bridge, and a triangular Warren truss across the same span.',
        tableHeaders: ['Bridge Design', 'Material Cost', 'Max Load Held', 'First Member to Fail'],
        tableRows: ['1 (Simple Flat Beam)', '2 (Open Square Frame)', '3 (Triangular Truss)'],
        analysis: [
          'Which geometric shape prevented the bridge from racking sideways under load?',
          'Identify which members experienced compression (pushing) versus tension (pulling).'
        ]
      },
      activityB: {
        title: 'Activity B: Iterative Optimization Under Budget Constraint',
        setup: 'Redesign your truss to hold the target truck load while reducing total material cost by at least 15%.',
        tableHeaders: ['Iteration', 'Change Made', 'New Cost', 'Pass Load Test? (Y/N)'],
        tableRows: ['1 (Baseline Truss)', '2 (Remove Overbuilt Member)', '3 (Reinforce Peak Stress Joint)'],
        analysis: [
          'Which data readout guided where to strengthen versus where to trim cost?',
          'How do real engineers balance structural margin against budget constraints?'
        ]
      },
      cerPrompt: 'Write a CER engineering memo recommending your final bridge design based on load capacity, failure data, and cost constraints.',
      teacherNotes: 'Triangles are geometrically rigid (side lengths uniquely fix angles); bottom chords typically experience tension while top chords experience compression under mid-span load.',
      assessment: [
        { q: 'Why are triangles used extensively in bridge trusses?', choices: ['Triangles require zero steel joints', 'A triangle cannot change shape without changing the length of a side, distributing load rigidly', 'Squares cannot support any vertical weight', 'Triangles eliminate downward gravity'], a: 1, exp: 'Triangular framing converts bending loads into axial tension and compression along members.' },
        { q: 'When a heavy truck crosses the center of a simple span bridge, the bottom deck chord experiences mostly:', choices: ['Tension (stretching force)', 'Zero internal force', 'Upward buoyancy', 'Magnetic repulsion'], a: 0, exp: 'Downward bending compresses the top chord and stretches the bottom chord in tension.' },
        { q: 'In engineering design, what is a constraint?', choices: ['The ideal target you hope to maximize', 'A random guess with no prototype testing', 'A real-world limit such as maximum budget, span length, or available materials', 'A failure that can never be improved'], a: 2, exp: 'Constraints define the boundaries a solution must respect; criteria measure how well it performs.' },
        { q: 'Why do engineers test prototypes iteratively rather than stopping after the first model that holds the truck?', choices: ['The first test never collects useful numbers', 'Testing twice is required by weather rules', 'Bridges only fail on their opening day', 'Iteration identifies overbuilt costly parts and weak joints to improve efficiency and margin'], a: 3, exp: 'Systematic test-and-revise cycles optimize performance across multiple competing criteria.' },
        { q: 'If one single diagonal brace turns high-stress red while outer braces stay low-stress green, the smartest next revision is:', choices: ['Reinforce the high-stress brace or redistribute load path while trimming unnecessary outer mass', 'Delete the red brace completely', 'Double only the green outer braces', 'Replace all triangles with loose squares'], a: 0, exp: 'Targeted reinforcement of peak-stress members solves failure efficiently without wasting budget.' }
      ]
    }),
    makeSheet({
      id: 'ngss-coaster-ke-pe',
      title: 'Roller Coasters: Kinetic, Potential & Conservation of Energy',
      gradeBand: '6-8',
      domain: 'Physical Science',
      ngss: 'MS-PS3-2',
      ngssTitle: 'Potential Energy & Energy Conservation in Systems',
      simKey: 'coasterlab',
      simName: 'Roller Coaster Lab',
      vocabDefinitions: [
        { term: 'gravitational potential energy', def: 'Stored energy due to an object’s height above a reference level (PE = m·g·h).' },
        { term: 'kinetic energy', def: 'Energy of motion determined by an object’s mass and speed squared (KE = ½·m·v²).' },
        { term: 'conservation of energy', def: 'The law stating that total energy in a closed system cannot be created or destroyed, only transformed.' },
        { term: 'friction', def: 'A contact force opposing motion that transforms mechanical energy into thermal energy (heat).' }
      ],
      priorKnowledge: [
        'Why is the very first lift hill of a roller coaster always taller than every hill that follows?',
        'Where along a roller coaster track is the car moving fastest?'
      ],
      warmUp: {
        title: 'Simulation Warm-Up: Reading the Live Energy Bars',
        setup: 'Open Roller Coaster Lab with Friction OFF and launch the car from a 25 m starting hill.',
        prompts: [
          'Watch the PE, KE, and Total Energy bars as the car drops into the valley. Which bar stays flat?',
          'Pause at the bottom of the valley. Which energy bar is tallest there?'
        ]
      },
      activityA: {
        title: 'Activity A: Energy Bar Tracking (Friction Off)',
        setup: 'Set Friction to 0. Set Hill 1 to 30 m, Valley to 0 m, and Hill 2 to 20 m.',
        tableHeaders: ['Track Position', 'Height (m)', 'Potential Energy (PE)', 'Kinetic Energy (KE)', 'Total Energy (PE+KE)'],
        tableRows: ['1 (Top of Hill 1 — 30 m)', '2 (Bottom of Valley — 0 m)', '3 (Top of Hill 2 — 20 m)'],
        analysis: [
          'What happened to Total Energy (PE + KE) across all three points when friction was zero?',
          'Explain why kinetic energy peaked at the lowest point of the track.'
        ]
      },
      activityB: {
        title: 'Activity B: Adding Friction & Thermal Dissipation',
        setup: 'Turn friction ON and test Hill 2 heights of 20 m, 26 m, and 30 m starting from a 30 m Hill 1.',
        tableHeaders: ['Hill 2 Height (m)', 'Clears Hill 2? (Y/N)', 'Thermal Energy Lost', 'Remaining KE at Crest'],
        tableRows: ['1 (20 m)', '2 (26 m)', '3 (30 m — Same as Hill 1)'],
        analysis: [
          'With friction on, why could the coaster NOT reach a second hill equal in height to Hill 1?',
          'Where did the "missing" mechanical energy go?'
        ]
      },
      cerPrompt: 'Use Claim-Evidence-Reasoning to explain why mechanical energy transforms between PE, KE, and thermal energy while total energy remains conserved.',
      teacherNotes: 'Connect to PE = mgh and KE = ½mv²; friction transforms mechanical energy into thermal energy (heat/sound), never destroying energy.',
      assessment: [
        { q: 'At the very bottom of the lowest valley of a roller coaster, the car has maximum:', choices: ['Gravitational potential energy', 'Height above ground', 'Kinetic energy', 'Zero forward speed'], a: 2, exp: 'Stored gravitational PE converts into motion (kinetic energy), peaking at the lowest elevation.' },
        { q: 'Why must the first hill of an unpowered roller coaster be taller than every later hill?', choices: ['Friction converts some mechanical energy into thermal energy along the track', 'Gravity gets stronger on later hills', 'Energy is destroyed at every sharp curve', 'Car mass vanishes during the ride'], a: 0, exp: 'Because friction dissipates mechanical energy as heat, the car can never climb back to its initial height without another lift.' },
        { q: 'Doubling the height of a roller coaster starting hill (with the same car mass) changes initial gravitational PE by:', choices: ['Cutting it in half', 'Doubling (2×)', 'Leaving it unchanged', 'Multiplying it by 10'], a: 1, exp: 'Gravitational potential energy PE = mgh is directly proportional to height h.' },
        { q: 'When a roller coaster brakes to a stop at the station, its kinetic energy is primarily transformed into:', choices: ['Nothing—the energy vanishes completely', 'Nuclear binding energy', 'Extra gravitational height', 'Thermal energy (heat) in the brakes and track'], a: 3, exp: 'Law of Conservation of Energy: braking friction converts kinetic energy into thermal energy.' },
        { q: 'If a frictionless coaster has 10,000 J of PE and 0 J of KE at the top of Hill 1, what is its KE halfway down?', choices: ['5,000 J (and 5,000 J PE)', '10,000 J', '0 J', '2,500 J'], a: 0, exp: 'Half the height means half the PE (5,000 J), so the remaining 5,000 J is kinetic energy.' }
      ]
    }),
    makeSheet({
      id: 'ngss-rock-cycle-geology',
      title: 'The Rock Cycle: Weathering, Melting & Metamorphism',
      gradeBand: '6-8',
      domain: 'Earth & Space Science',
      ngss: 'MS-ESS2-1',
      ngssTitle: 'Cycling of Earth’s Materials and Flow of Energy',
      simKey: 'rocks',
      simName: 'Rock Cycle Lab',
      vocabDefinitions: [
        { term: 'igneous rock', def: 'Rock formed when molten magma or surface lava cools and crystallizes into solid minerals.' },
        { term: 'sedimentary rock', def: 'Rock built from compacted and cemented layers of sand, silt, mud, or shell fragments.' },
        { term: 'metamorphic rock', def: 'Existing rock transformed in the solid state by intense underground heat and pressure.' },
        { term: 'weathering & erosion', def: 'The surface breakdown of rock into sediment and its transport by water, wind, or ice.' }
      ],
      priorKnowledge: [
        'How can a mountain made of solid granite eventually become beach sand and sandstone?',
        'Why are fossils commonly found in sedimentary rocks like shale and limestone but rarely in granite?'
      ],
      warmUp: {
        title: 'Simulation Warm-Up: Following One Rock Sample',
        setup: 'Open Rock Cycle Lab and start with magma cooling underground.',
        prompts: [
          'Apply Uplift + Weathering to the granite sample. What intermediate material forms before sedimentary rock?',
          'Can sedimentary rock skip melting and become metamorphic rock directly?'
        ]
      },
      activityA: {
        title: 'Activity A: Tracing Three Rock Pathways',
        setup: 'Apply cooling, weathering/compaction, and heat/pressure to track transformations.',
        tableHeaders: ['Starting Material', 'Process Applied', 'Resulting Rock Type', 'Energy Source (Sun vs Interior)'],
        tableRows: ['1 (Magma → Slow Cooling)', '2 (Granite → Weathering + Compaction)', '3 (Sandstone → Deep Heat & Pressure)'],
        analysis: [
          'How does cooling rate (underground magma vs. surface lava) affect crystal size in igneous rocks?',
          'Can a metamorphic rock weather directly into sediments without melting first?'
        ]
      },
      activityB: {
        title: 'Activity B: Matching Earth’s Energy Drivers',
        setup: 'Sort surface processes (wind, rivers, glaciers) versus interior processes (mantle heat, tectonic burial) in the simulation.',
        tableHeaders: ['Geologic Process', 'Surface or Interior?', 'Rock Change Produced', 'Time Scale'],
        tableRows: ['1 (River Erosion & Deposition)', '2 (Subduction Melting)', '3 (Mountain-Building Compression)'],
        analysis: [
          'Explain why the rock cycle is a branching web rather than a single one-way circle.',
          'Which two energy sources keep Earth’s rock materials cycling indefinitely?'
        ]
      },
      cerPrompt: 'Write a CER explanation describing how solar energy at Earth’s surface and thermal energy inside Earth drive the rock cycle.',
      teacherNotes: 'Solar energy drives water/wind weathering and deposition; Earth’s internal thermal energy drives melting, metamorphism, and tectonic uplift.',
      assessment: [
        { q: 'Which process forms sedimentary rock from loose sand and mud layers?', choices: ['Complete melting into hot magma', 'Compaction and cementation over time', 'Instant freezing in outer space', 'Direct lightning strikes on beaches'], a: 1, exp: 'Deposited sediments are pressed together by overlying layers and glued by dissolved minerals.' },
        { q: 'How does metamorphic rock form without melting completely into liquid magma?', choices: ['Intense heat and pressure deep underground recrystallize existing rock', 'Rain dissolves granite into ocean salt', 'Lava cools instantly in cold river water', 'Wind polishes loose sandstone grains'], a: 0, exp: 'Metamorphism alters mineral texture and alignment in the solid state under high heat and pressure.' },
        { q: 'Why does granite (cooled slowly underground) have larger visible crystals than basalt (cooled rapidly at the surface)?', choices: ['Underground rock receives extra sunlight', 'Surface lava contains zero mineral atoms', 'Slow cooling gives atoms more time to organize into large mineral crystals', 'Wind breaks crystals before lava hardens'], a: 2, exp: 'Crystal size in igneous rocks directly reflects cooling rate.' },
        { q: 'Which energy source primarily drives surface weathering, river erosion, and sediment transport?', choices: ['Radioactive decay inside the solid inner core only', 'Reflected moonlight during tides', 'Earth’s magnetic poles', 'Solar energy powering the water cycle and wind (plus gravity)'], a: 3, exp: 'Sunlight powers weather and the water cycle that break down and transport surface rocks.' },
        { q: 'Why are fossils preserved almost exclusively in sedimentary rocks rather than igneous rocks?', choices: ['Hot magma destroys organic remains, whereas gentle sediment burial preserves them', 'Living organisms only inhabit active volcanoes', 'Metamorphic pressure builds fossils from quartz', 'Igneous rock never reaches Earth’s surface'], a: 0, exp: 'Low-temperature sediment deposition buries shells and bones without melting them.' }
      ]
    }),
    makeSheet({
      id: 'ngss-coral-reef-biodiversity',
      title: 'Coral Reef Ecosystems, Warming & Biodiversity Resilience',
      gradeBand: '6-8',
      domain: 'Life Science',
      ngss: 'MS-LS2-4',
      ngssTitle: 'Empirical Evidence for How Ecosystem Changes Affect Populations',
      simKey: 'coralreef',
      simName: 'Coral Reef Lab',
      vocabDefinitions: [
        { term: 'symbiosis', def: 'A close ecological partnership between two species, such as corals and photosynthetic algae.' },
        { term: 'coral bleaching', def: 'Heat-stress expulsion of symbiotic algae from coral tissue, turning skeletons white.' },
        { term: 'ocean acidification', def: 'Declining seawater pH caused by dissolved atmospheric CO₂ forming carbonic acid.' },
        { term: 'biodiversity', def: 'The variety of species and ecological roles present in an ecosystem, strengthening resilience.' }
      ],
      priorKnowledge: [
        'Why do coral reefs support a huge share of ocean fish species despite covering less than 1% of the seafloor?',
        'What happens to a coral polyp when ocean water stays unusually warm for weeks?'
      ],
      warmUp: {
        title: 'Simulation Warm-Up: Baseline Reef Health',
        setup: 'Open Coral Reef Lab at 26 °C baseline with clean water and balanced herbivore fish.',
        prompts: [
          'Record starting Live Coral Cover (%) and Algae Cover (%) at Year 0.',
          'Raise ocean temperature by +2 °C for 6 months and watch coral color change.'
        ]
      },
      activityA: {
        title: 'Activity A: Temperature Stress & Symbiotic Algae',
        setup: 'Run 5-year trials at baseline (26 °C), +1.5 °C warming, and +3.0 °C heatwave.',
        tableHeaders: ['Ocean Temp (°C)', 'Live Coral Cover (%)', 'Reef Fish Biomass', 'Algae Overgrowth (%)'],
        tableRows: ['1 (26.0 °C Baseline)', '2 (27.5 °C Moderate Heat)', '3 (29.0 °C Severe Heatwave)'],
        analysis: [
          'Why does losing symbiotic zooxanthellae algae starve coral reefs during bleaching events?',
          'How did declining coral structure affect reef fish populations?'
        ]
      },
      activityB: {
        title: 'Activity B: Conservation Interventions (Herbivores & Runoff)',
        setup: 'Under +1.5 °C warming, test protecting herbivorous parrotfish and reducing nutrient runoff from land.',
        tableHeaders: ['Management Action', 'Coral Cover Yr 5 (%)', 'Seaweed Cover (%)', 'Recovery Trend'],
        tableRows: ['1 (No Protection + High Runoff)', '2 (Protect Herbivore Fish)', '3 (Protect Herbivores + Clean Runoff)'],
        analysis: [
          'How do grazing parrotfish help baby corals resettle after a mild bleaching event?',
          'Why did combining clean water with herbivore protection outperform either action alone?'
        ]
      },
      cerPrompt: 'Construct a CER argument supported by simulation data showing how physical and biological changes alter coral reef populations and what helps reefs recover.',
      teacherNotes: 'Connects directly to Gulf of Maine & global marine warming literacy: abiotic stressors (temperature, pH, runoff) interact with biotic controls (herbivores).',
      assessment: [
        { q: 'What causes coral bleaching during prolonged marine heatwaves?', choices: ['Rain clouds drop liquid bleach over reefs', 'Fish scrape white algae onto coral tips', 'Stressed corals expel the photosynthetic algae living in their tissues, turning white', 'Tropical ocean water freezes solid'], a: 2, exp: 'Warm water disrupts coral-algae symbiosis, stripping corals of their main food source and color.' },
        { q: 'Why does protecting grazing parrotfish improve coral reef resilience?', choices: ['Parrotfish eat fast-growing seaweeds that would otherwise smother young corals', 'Parrotfish cool ocean water by 5 °C', 'Parrotfish build concrete reef walls', 'Parrotfish consume all coral polyps'], a: 0, exp: 'Herbivores keep macroalgae cropped down so coral larvae can attach and regrow.' },
        { q: 'How does excess fertilizer runoff from coastal land harm nearby reefs?', choices: ['Fertilizer converts seawater into fresh water immediately', 'Excess nutrients trigger algal blooms that block light and outcompete corals', 'Nutrients cool the coastal ocean rapidly', 'Runoff thickens coral calcium skeletons'], a: 1, exp: 'Eutrophication fuels rapid algae growth that smothers benthic corals and lowers oxygen.' },
        { q: 'Why does higher species biodiversity generally make an ecosystem more resilient to disturbance?', choices: ['Biodiverse reefs never experience warm weather', 'Extra species remove the need for producers', 'Biodiversity stops ocean water from warming', 'Multiple species perform overlapping ecological roles so functions persist if one declines'], a: 3, exp: 'Functional redundancy buffers ecosystems against single-species losses.' },
        { q: 'How does increased atmospheric CO₂ affect reef-building organisms via ocean acidification?', choices: ['Lower ocean pH reduces carbonate ions needed to build calcium carbonate skeletons', 'Higher CO₂ pushes ocean pH strongly basic', 'CO₂ turns coral skeletons into solid steel', 'Ocean water cannot absorb atmospheric CO₂'], a: 0, exp: 'Dissolved CO₂ forms carbonic acid, lowering pH and carbonate availability for calcifiers.' }
      ]
    }),
    makeSheet({
      id: 'ngss-optics-lenses-refraction',
      title: 'Light Reflection, Refraction & Lenses',
      gradeBand: '6-8',
      domain: 'Physical Science',
      ngss: 'MS-PS4-2',
      ngssTitle: 'Modeling Reflection, Absorption, and Transmission of Light Waves',
      simKey: 'optics',
      simName: 'Optics & Lenses Lab',
      vocabDefinitions: [
        { term: 'reflection', def: 'The bouncing of a light wave off a surface so angle of reflection equals angle of incidence.' },
        { term: 'refraction', def: 'The bending of light rays as they change speed entering a medium of different optical density.' },
        { term: 'convex lens', def: 'A lens thicker in the middle that bends parallel incoming rays inward to meet at a focal point.' },
        { term: 'focal point', def: 'The point where parallel light rays converge after passing through a convex lens.' }
      ],
      priorKnowledge: [
        'Why does a drinking straw appear bent or broken right at the surface of a glass of water?',
        'How does a magnifying glass focus sunlight onto a single bright dot?'
      ],
      warmUp: {
        title: 'Simulation Warm-Up: Aiming a Single Ray',
        setup: 'Open Optics & Lenses Lab and aim a laser beam at a flat mirror at a 40° angle to the normal line.',
        prompts: [
          'Read the reflected angle readout. Change incidence to 20° and 55°—what pattern repeats every time?',
          'Swap the mirror for a glass block. Does the transmitted ray bend toward or away from the normal?'
        ]
      },
      activityA: {
        title: 'Activity A: Law of Reflection & Refraction Across Media',
        setup: 'Shine a light ray from air into glass (n = 1.5) and water (n = 1.33) at 30° and 60°.',
        tableHeaders: ['Boundary & Angle In', 'Reflected Angle', 'Refracted Angle', 'Bends Toward/Away from Normal?'],
        tableRows: ['1 (Air → Water at 30°)', '2 (Air → Glass at 30°)', '3 (Air → Glass at 60°)'],
        analysis: [
          'Compare the angle of incidence and angle of reflection on every trial.',
          'Why does light bend toward the normal line when entering glass from air?'
        ]
      },
      activityB: {
        title: 'Activity B: Convex vs. Concave Lenses',
        setup: 'Place parallel rays through a convex (converging) lens and then a concave (diverging) lens.',
        tableHeaders: ['Lens Shape', 'Ray Behavior After Lens', 'Focal Point Location', 'Real-World Use'],
        tableRows: ['1 (Thin Convex Lens)', '2 (Thick Convex Lens)', '3 (Concave Lens)'],
        analysis: [
          'How does making a convex lens more curved change its focal length?',
          'Explain why eyeglasses for nearsightedness versus farsightedness use different lens shapes.'
        ]
      },
      cerPrompt: 'Write a CER explanation describing how changing medium density or lens shape redirects light paths through reflection and refraction.',
      teacherNotes: 'Light slows down when entering optically denser materials (air → water/glass), bending toward the normal; angle of reflection always equals angle of incidence.',
      assessment: [
        { q: 'A light ray strikes a flat mirror at an angle of 35° to the normal line. What is its angle of reflection?', choices: ['70°', '35°', '55°', '90°'], a: 1, exp: 'By the Law of Reflection, the angle of reflection always equals the angle of incidence.' },
        { q: 'Why does light bend (refract) when it enters water from air at an angle?', choices: ['Light changes speed as it enters a medium with a different optical density', 'Water absorbs 100% of all light immediately', 'Air pushes photons sideways randomly', 'Gravity pulls light downward inside cups'], a: 0, exp: 'Because light travels slower in water than in air, oblique wavefronts pivot toward the normal.' },
        { q: 'What does a convex (converging) lens do to parallel incoming rays of light?', choices: ['Spreads them outward away from each other', 'Blocks all light like a solid brick wall', 'Bends them inward so they meet at a focal point', 'Turns red light into radio waves'], a: 2, exp: 'A thicker-in-the-middle convex lens refracts parallel rays inward to converge at the focus.' },
        { q: 'Why does a green leaf look green in white sunlight?', choices: ['The leaf absorbs green light and emits blue', 'Sunlight contains only green photons', 'Green objects block all reflection', 'The leaf reflects green wavelengths while absorbing most red and blue wavelengths'], a: 3, exp: 'Perceived color comes from the wavelengths reflected or transmitted to our eyes.' },
        { q: 'Compared to a thin gently curved convex lens, a thicker strongly curved convex lens of the same glass has:', choices: ['A shorter focal length because it bends rays more sharply', 'A much longer focal length', 'No focal point at all', 'Only reflection and zero transmission'], a: 0, exp: 'Greater surface curvature increases refraction angle, bringing rays together closer to the lens.' }
      ]
    }),
    makeSheet({
      id: 'ngss-body-systems-anatomy',
      title: 'Interacting Human Body Systems & Homeostasis',
      gradeBand: '6-8',
      domain: 'Life Science',
      ngss: 'MS-LS1-3',
      ngssTitle: 'Argument Supported by Evidence for How the Body Is a System of Interacting Subsystems',
      simKey: 'anatomy',
      simName: 'Human Anatomy Lab',
      vocabDefinitions: [
        { term: 'organ system', def: 'A group of organs working together to perform a major life function, such as circulation or respiration.' },
        { term: 'homeostasis', def: 'The steady internal balance of temperature, oxygen, and blood sugar maintained by interacting body systems.' },
        { term: 'alveoli', def: 'Tiny air sacs in the lungs where inhaled oxygen diffuses into blood capillaries and CO₂ exits.' },
        { term: 'capillary', def: 'A microscopic thin-walled blood vessel where oxygen and nutrients exchange directly with body cells.' }
      ],
      priorKnowledge: [
        'When you sprint up a flight of stairs, why do BOTH your breathing rate and your heart rate speed up together?',
        'How do the digestive and circulatory systems cooperate to feed a muscle cell in your leg?'
      ],
      warmUp: {
        title: 'Simulation Warm-Up: Layering Systems Together',
        setup: 'Open Human Anatomy Lab and toggle on the Respiratory and Circulatory layers simultaneously.',
        prompts: [
          'Trace where blood travels immediately after leaving the right side of the heart.',
          'Click on the lungs and small intestine. What molecule does each organ deliver into the bloodstream?'
        ]
      },
      activityA: {
        title: 'Activity A: Rest vs. Sprint Exercise Response',
        setup: 'Record heart rate (bpm), breathing rate (breaths/min), and muscle oxygen demand at Rest, Brisk Walk, and Sprint.',
        tableHeaders: ['Activity Level', 'Heart Rate (bpm)', 'Breathing Rate (/min)', 'Muscle Oxygen Demand'],
        tableRows: ['1 (Seated Rest)', '2 (Brisk Walk)', '3 (Full Sprint)'],
        analysis: [
          'Why would speeding up breathing ALONE (without increasing heart rate) fail to supply sprinting muscles?',
          'Which system detects rising blood CO₂ and sends nerve signals to the diaphragm and heart?'
        ]
      },
      activityB: {
        title: 'Activity B: Tracing Matter from Food to Muscle ATP',
        setup: 'Follow the multi-system path of glucose and oxygen from ingestion/inhalation to cellular respiration and waste removal.',
        tableHeaders: ['System Pair', 'Material Transferred', 'Organ Exchange Site', 'Result for Body Cells'],
        tableRows: ['1 (Digestive → Circulatory)', '2 (Respiratory → Circulatory)', '3 (Circulatory → Muscular / Excretory)'],
        analysis: [
          'Explain how the body is organized hierarchically: cells → tissues → organs → organ systems.',
          'What happens to blood waste removal if kidneys or lungs lose function?'
        ]
      },
      cerPrompt: 'Write a CER argument proving that human movement during exercise depends on coordinated teamwork among at least three interacting organ systems.',
      teacherNotes: 'Connects MS-LS1-3 subsystem hierarchy directly to cellular respiration: digestive supplies glucose, respiratory supplies O₂ and removes CO₂, circulatory transports both, nervous coordinates rates.',
      assessment: [
        { q: 'Which two organ systems cooperate directly at lung alveoli to load oxygen into blood and remove carbon dioxide?', choices: ['Skeletal and digestive systems', 'Respiratory and circulatory systems', 'Integumentary and skeletal systems', 'Digestive and urinary systems'], a: 1, exp: 'Lungs bring air into alveoli while pulmonary capillaries absorb O₂ and release CO₂.' },
        { q: 'What is the correct biological hierarchy from smallest living unit to largest subsystem?', choices: ['Cell → Tissue → Organ → Organ System', 'Organ → Cell → Tissue → Organ System', 'Organ System → Organ → Cell → Tissue', 'Tissue → Cell → Organ System → Organ'], a: 0, exp: 'Specialized cells group into tissues, tissues form organs, and organs collaborate as systems.' },
        { q: 'Why do heart rate and breathing rate both rise sharply during a 400-meter race?', choices: ['Muscles need less glucose during movement', 'The skeleton stops supporting body weight', 'Active muscle cells burn more ATP, requiring faster O₂ delivery and CO₂ removal', 'Lungs temporarily turn into stomach tissue'], a: 2, exp: 'Higher cellular respiration in muscle fibers increases oxygen uptake and carbon dioxide output.' },
        { q: 'How do digested nutrients like glucose travel from the small intestine to brain and leg cells?', choices: ['Through hollow leg bones directly', 'By evaporating through skin pores', 'By nerve impulses alone', 'Absorbed across intestinal villi into bloodstream capillaries pumped by the heart'], a: 3, exp: 'The circulatory system distributes absorbed nutrients throughout the body.' },
        { q: 'Sweating when body temperature climbs on a hot July run in Maine is an example of:', choices: ['Homeostasis (maintaining steady internal conditions)', 'Complete organ failure', 'Photosynthesis in skin cells', 'Digestive enzyme breakdown'], a: 0, exp: 'Evaporative cooling helps return core body temperature back to its stable ~37 °C set point.' }
      ]
    }),
    makeSheet({
      id: 'ngss-bird-adaptation-beaks',
      title: 'Bird Beak Adaptations & Natural Selection',
      gradeBand: '6-8',
      domain: 'Life Science',
      ngss: 'MS-LS4-4',
      ngssTitle: 'Constructing Explanations for How Trait Variations Affect Survival Probability',
      simKey: 'birdlab',
      simName: 'Bird Adaptation Lab',
      vocabDefinitions: [
        { term: 'adaptation', def: 'An inherited structural or behavioral trait that improves survival and reproduction in a habitat.' },
        { term: 'trait variation', def: 'Natural genetic differences among individuals of the same species, such as beak depth or wing span.' },
        { term: 'foraging efficiency', def: 'The amount of food energy a bird gathers per unit of time and effort spent searching.' },
        { term: 'selective pressure', def: 'An environmental factor—such as drought or seed hardness—that favors certain traits over others.' }
      ],
      priorKnowledge: [
        'Compare a Maine osprey’s hooked beak to a chickadee’s short pointed beak. How does each shape match its diet?',
        'During a severe island drought when only large hard seeds survive, which finches are most likely to raise chicks?'
      ],
      warmUp: {
        title: 'Simulation Warm-Up: Testing Three Beak Morphs',
        setup: 'Open Bird Adaptation Lab and compare Slender Needle, Medium Generalist, and Deep Crusher beaks on mixed food.',
        prompts: [
          'Run one foraging round with abundant soft insects and seeds. Which beak types survive?',
          'Notice the starting average beak depth histogram before any environmental shift.'
        ]
      },
      activityA: {
        title: 'Activity A: Food Supply Shift & Foraging Data',
        setup: 'Test three environments: Soft Insects Only, Mixed Meadow, and Hard Large Seeds (Drought).',
        tableHeaders: ['Environment', 'Slender Beak Survival (%)', 'Medium Beak Survival (%)', 'Deep Crusher Survival (%)'],
        tableRows: ['1 (Soft Insects)', '2 (Mixed Habitat)', '3 (Hard Drought Seeds)'],
        analysis: [
          'Was any single beak shape "the best" in EVERY environment? Explain using your table.',
          'How did the drought change which trait had the highest survival probability?'
        ]
      },
      activityB: {
        title: 'Activity B: Multi-Generation Population Shift',
        setup: 'Run 8 consecutive generations under Hard Drought Seeds and record average population beak depth.',
        tableHeaders: ['Generation', 'Mean Beak Depth (mm)', '% Deep-Beak Birds', 'Cause of Shift'],
        tableRows: ['Generation 1', 'Generation 4', 'Generation 8'],
        analysis: [
          'Did individual birds stretch their beaks during their lives, or did surviving deep-beak parents pass alleles to chicks?',
          'Predict what would happen if wet years returned and tiny soft seeds became abundant again.'
        ]
      },
      cerPrompt: 'Write a CER explanation using your multi-generation foraging data to show how environmental changes shift trait frequencies across a bird population.',
      teacherNotes: 'Directly models Grant & Grant Galápagos finch data: traits are neither universally "good" nor "bad"—fitness is strictly context-dependent on local resources.',
      assessment: [
        { q: 'During a drought that leaves mostly large, tough seeds, why does average beak depth increase over several generations?', choices: ['Birds stretch their beaks by hammering rocks and pass stretched beaks down', 'Birds with inherited deeper beaks crack hard seeds better, survive, and produce more offspring', 'All small-beak birds migrate to the Moon', 'Seeds chemically rewrite adult bird DNA'], a: 1, exp: 'Differential survival and reproduction of already-deep-beaked individuals shifts population averages.' },
        { q: 'Is a thick, heavy crushing beak always better than a thin, pointed beak?', choices: ['No—trait advantage depends on available food; thin beaks outperform thick beaks when probing narrow crevices for insects', 'Yes—bigger structures always win in every habitat', 'Yes—thin beaks cannot eat any food', 'No—beak shape has zero link to diet'], a: 0, exp: 'Adaptations are environment-specific; changing food resources can reverse which trait is favored.' },
        { q: 'What must be true about beak depth for natural selection to shift a population over generations?', choices: ['Every single bird must start with the exact same beak', 'Birds must choose their preferred beak size at age two', 'Beak depth must vary among individuals and be genetically heritable', 'Food supply must stay infinite forever'], a: 2, exp: 'Natural selection requires heritable variation combined with differential reproductive success.' },
        { q: 'If wet seasons return after a drought and small soft seeds again outnumber hard seeds, what will likely happen to beak depth?', choices: ['Beak depth will stay permanently frozen forever', 'Birds will stop eating seeds altogether', 'Beaks will grow twice as large every year', 'Average beak depth will gradually shift back toward smaller, faster-handling beaks'], a: 3, exp: 'Selection tracks current environmental pressures and can shift traits in either direction.' },
        { q: 'Which observation best illustrates structural adaptation?', choices: ['A hummingbird’s long slender bill matching deep tubular flower nectar', 'A bird resting after a rain shower', 'Two rocks lying on a forest trail', 'A wind gust bending pine branches'], a: 0, exp: 'A specialized anatomical form matched to an ecological niche is a structural adaptation.' }
      ]
    }),
    makeSheet({
      id: 'ngss-particle-states-matter',
      title: 'Particle Motion, Thermal Energy & Phase Changes',
      gradeBand: '6-8',
      domain: 'Physical Science',
      ngss: 'MS-PS1-4',
      ngssTitle: 'Modeling Particle Motion, Temperature, and State Changes When Thermal Energy Changes',
      simKey: 'particlelab3d',
      simName: '3D Particle & Phase Lab',
      vocabDefinitions: [
        { term: 'kinetic molecular theory', def: 'The model explaining that all matter consists of constantly moving particles whose speed rises with temperature.' },
        { term: 'phase change', def: 'A physical transition between solid, liquid, and gas driven by adding or removing thermal energy.' },
        { term: 'melting point', def: 'The temperature at which solid particles gain enough energy to break rigid order and slide as a liquid.' },
        { term: 'thermal expansion', def: 'The slight increase in volume as warmed particles move faster and push farther apart.' }
      ],
      priorKnowledge: [
        'How is the motion of water molecules in an ice cube different from water molecules in boiling steam?',
        'Why do metal railroad tracks and bridge joints include small expansion gaps for hot summer days?'
      ],
      warmUp: {
        title: 'Simulation Warm-Up: Viewing Solid, Liquid & Gas Particles',
        setup: 'Open 3D Particle Lab and toggle between Solid, Liquid, and Gas presets for water.',
        prompts: [
          'Compare spacing and motion in Solid (vibrating in place) versus Gas (rapid random collisions).',
          'Did the size or mass of each individual particle change when state changed?'
        ]
      },
      activityA: {
        title: 'Activity A: Heating Curve & Particle Speed',
        setup: 'Heat a solid sample steadily from −20 °C through melting (0 °C) and boiling (100 °C) to 120 °C.',
        tableHeaders: ['Temperature Zone', 'State of Matter', 'Particle Spacing & Motion', 'Container Pressure'],
        tableRows: ['1 (−10 °C — Solid)', '2 (25 °C — Liquid)', '3 (110 °C — Gas)'],
        analysis: [
          'Why does temperature pause flat at 0 °C during melting even though heat is still entering?',
          'How did gas pressure against container walls respond as temperature rose?'
        ]
      },
      activityB: {
        title: 'Activity B: Gas Compression & Cooling Condensation',
        setup: 'Keep particle count fixed, cool the gas below boiling point, and test halving container volume.',
        tableHeaders: ['Trial Manipulation', 'Particle Speed Change', 'Collision Rate / Pressure', 'Observed State'],
        tableRows: ['1 (Cool Gas Below Boiling)', '2 (Halve Volume at Same Temp)', '3 (Double Temperature at Fixed Volume)'],
        analysis: [
          'Explain why squeezing a sealed syringe into half its volume doubles wall collisions and pressure.',
          'Verify that total mass stays identical during freezing, melting, and boiling.'
        ]
      },
      cerPrompt: 'Write a CER particle-level model explaining how adding thermal energy transforms a rigid solid into a flowing liquid and then an expanding gas.',
      teacherNotes: 'Address key misconception: particles themselves do NOT expand, melt, or get softer—their kinetic energy and spacing change while individual molecules remain intact.',
      assessment: [
        { q: 'What happens to the particles of a liquid when thermal energy is removed until it freezes into a solid?', choices: ['Each particle shrinks to half its mass', 'Particles slow down and lock into fixed vibrating positions held by attractions', 'Particles stop moving completely forever', 'Particles break into separate electrons'], a: 1, exp: 'Lower kinetic energy allows attractive forces to organize particles into a fixed solid lattice.' },
        { q: 'Why does a thermometer’s reading stay flat at 0 °C while an ice-water mixture is actively melting?', choices: ['Added thermal energy is used to overcome attractions between solid particles rather than raise average speed', 'The burner stopped adding heat', 'Ice cannot absorb thermal energy', 'Temperature never rises above zero'], a: 0, exp: 'Latent heat of fusion breaks rigid solid bonds before liquid temperature climbs.' },
        { q: 'Which state of matter has particles moving fastest, farthest apart, and filling the entire shape and volume of its container?', choices: ['Solid', 'Liquid', 'Gas', 'Frozen crystal'], a: 2, exp: 'Gas particles overcome intermolecular attractions to travel freely throughout the container.' },
        { q: 'If you heat a sealed rigid metal canister filled with air, why does internal pressure increase?', choices: ['More air atoms appear from nowhere', 'The canister walls turn into gas', 'Gravity doubles inside warm air', 'Air particles move faster and strike the walls more frequently and forcefully'], a: 3, exp: 'Higher temperature increases particle kinetic energy, increasing collision force and rate.' },
        { q: 'When 50 g of ice melts completely in a sealed cup, what is the mass of the resulting liquid water?', choices: ['50 g (mass is strictly conserved)', '25 g', '100 g', '0 g'], a: 0, exp: 'Phase changes rearrange particle spacing and motion without adding or removing atoms.' }
      ]
    }),
    makeSheet({
      id: 'ngss-chemical-change-baking',
      title: 'Chemical Reactions, Gas Production & Conservation in Baking',
      gradeBand: '6-8',
      domain: 'Physical Science',
      ngss: 'MS-PS1-2',
      ngssTitle: 'Analyzing Substance Properties Before and After Interactions for Chemical Reactions',
      simKey: 'bakingscience',
      simName: 'Baking Science Chemistry Lab',
      vocabDefinitions: [
        { term: 'chemical reaction', def: 'A process in which atoms of starting reactants rearrange to form new substances with different properties.' },
        { term: 'physical change', def: 'A change in form or state (such as melting butter) that does not create a new chemical substance.' },
        { term: 'leavening agent', def: 'An ingredient like baking soda + acid that reacts to produce CO₂ gas bubbles that lift dough.' },
        { term: 'precipitate / gas indicator', def: 'Observable evidence such as unexpected gas bubbles, color shift, or odor signaling a chemical reaction.' }
      ],
      priorKnowledge: [
        'What makes cake batter rise into fluffy air pockets inside an oven?',
        'How can you tell whether mixing two kitchen ingredients caused a chemical reaction versus a simple physical mixture?'
      ],
      warmUp: {
        title: 'Simulation Warm-Up: Comparing Physical vs. Chemical Tests',
        setup: 'Open Baking Science Lab and compare melting butter with mixing baking soda (NaHCO₃) and vinegar (CH₃COOH).',
        prompts: [
          'Which test produced gas bubbles and a brand-new substance?',
          'Which test can be reversed simply by cooling the container back down?'
        ]
      },
      activityA: {
        title: 'Activity A: Testing Leavening Reactions',
        setup: 'Run three dough trials: No Leavener, Baking Soda Only, and Baking Soda + Acid (buttermilk/vinegar).',
        tableHeaders: ['Trial Mixture', 'CO₂ Gas Volume (mL)', 'Baked Height (cm)', 'Evidence of Chemical Reaction'],
        tableRows: ['1 (Flour + Water Control)', '2 (Baking Soda Only)', '3 (Baking Soda + Acid)'],
        analysis: [
          'Why did baking soda need an acidic ingredient (or heat) to generate full CO₂ rise?',
          'List two observable property changes that distinguish baked bread from raw flour-and-water paste.'
        ]
      },
      activityB: {
        title: 'Activity B: Open Bowl vs. Closed Bag Mass Check',
        setup: 'Weigh baking soda + vinegar before and after reacting inside (a) an open cup and (b) a sealed zip bag.',
        tableHeaders: ['Container Setup', 'Start Mass (g)', 'End Mass (g)', 'Difference Explained'],
        tableRows: ['1 (Open Cup)', '2 (Sealed Bag)', '3 (Double Reactants in Sealed Bag)'],
        analysis: [
          'Why did the open cup appear to lose mass while the sealed bag stayed identical to the tenth of a gram?',
          'How do atom-rearrangement models explain why mass is conserved during baking?'
        ]
      },
      cerPrompt: 'Write a CER lab conclusion identifying which kitchen tests were chemical reactions and proving that total mass remained conserved during gas production.',
      teacherNotes: 'Directly builds MS-PS1-2 (property evidence of chemical change) and MS-PS1-5 (conservation of atoms/mass in closed vs. open systems).',
      assessment: [
        { q: 'Which observation provides strong evidence that a chemical reaction occurred when mixing baking soda and buttermilk?', choices: ['The liquid poured from a glass into a bowl', 'Rapid fizzing of carbon dioxide gas bubbles and a pH shift showing new products formed', 'The spoon stayed silver', 'Water warmed from 20 °C to 22 °C on a counter'], a: 1, exp: 'Unexpected gas production from reacting acid and bicarbonate indicates new substances formed.' },
        { q: 'Which kitchen process is a PHYSICAL change rather than a chemical reaction?', choices: ['Melting solid butter into liquid butter in a warm pan', 'Baking batter into browned bread crust', 'Mixing vinegar and baking soda to inflate a balloon', 'Burning toast into black charcoal'], a: 0, exp: 'Melting changes physical state without altering molecular identity.' },
        { q: 'When 10 g of baking soda reacts with 50 g of vinegar inside a sealed airtight bag, what is the final mass of the sealed bag and contents?', choices: ['45 g because bubbles are weightless', '75 g because gas creates new atoms', '60 g because all reactant atoms remain inside the sealed bag', '0 g because both dissolved'], a: 2, exp: 'Conservation of mass: 10 g + 50 g = 60 g total remains in a closed system.' },
        { q: 'Why did the same baking soda + vinegar reaction show a lower scale reading in an OPEN beaker?', choices: ['Atoms were permanently destroyed', 'Gravity weakens on bubbling liquids', 'The beaker glass evaporated', 'Carbon dioxide gas escaped into the room air'], a: 3, exp: 'Gas products leave an open vessel, carrying their mass out of the weighed container.' },
        { q: 'During the Maillard browning reaction on a baking pretzel crust, what happens at the atomic level?', choices: ['Existing sugar and amino-acid atoms rearrange into new flavor and brown pigment molecules', 'Brand-new elements are created by the oven', 'Atoms disappear completely', 'Water molecules turn into pure iron'], a: 0, exp: 'Chemical reactions break old bonds and form new bonds using the exact same starting atoms.' }
      ]
    }),
    makeSheet({
      id: 'ngss-erosion-geology-landforms',
      title: 'Weathering, River Erosion & Shaping Maine Landforms',
      gradeBand: '6-8',
      domain: 'Earth & Space Science',
      ngss: 'MS-ESS2-2',
      ngssTitle: 'Explaining How Geoscience Processes Change Earth’s Surface Across Scales',
      simKey: 'geologyexplorer',
      simName: 'Geology & Landforms Explorer',
      vocabDefinitions: [
        { term: 'mechanical weathering', def: 'Physical breakdown of rock into smaller pieces without changing mineral composition, such as frost wedging.' },
        { term: 'deposition', def: 'The settling and laying down of eroded sand, silt, and gravel when moving water or wind slows.' },
        { term: 'watershed', def: 'The entire land area whose rainfall and snowmelt drain downhill into a shared river or bay.' },
        { term: 'meander', def: 'A sweeping curve in a mature river where outer banks erode faster and inner banks deposit sandbars.' }
      ],
      priorKnowledge: [
        'Why do Maine roads develop cracks and potholes every spring after repeated winter freeze-thaw cycles?',
        'Why are coastal river deltas made of fine mud and sand rather than giant boulders?'
      ],
      warmUp: {
        title: 'Simulation Warm-Up: Running the Stream Table',
        setup: 'Open Geology & Landforms Explorer and send a steady stream down a gently sloped sandy valley.',
        prompts: [
          'Locate where sediment is being picked up (erosion) versus dropped (deposition at the mouth).',
          'Increase stream slope slightly. How does water velocity change the width and depth of the channel?'
        ]
      },
      activityA: {
        title: 'Activity A: Slope Steepness & Rainfall Intensity',
        setup: 'Compare sediment moved (kg) across Gentle Slope, Steep Slope, and Heavy Storm Discharge.',
        tableHeaders: ['Stream Setting', 'Water Speed', 'Sediment Eroded', 'Landform Formed at Base'],
        tableRows: ['1 (Gentle Slope, Normal Flow)', '2 (Steep Slope, Normal Flow)', '3 (Steep Slope, Heavy Storm)'],
        analysis: [
          'How does faster-flowing water change the largest particle size a river can carry?',
          'Why does a fan-shaped delta form right where a fast river enters a calm bay?'
        ]
      },
      activityB: {
        title: 'Activity B: Vegetation Roots & Bank Stabilization',
        setup: 'Test bare plowed hillside soil against riparian buffer trees and shrubs during the same heavy rainstorm.',
        tableHeaders: ['Hillside Cover', 'Runoff Turbidity (Mud)', 'Bank Soil Lost', 'Downstream Water Clarity'],
        tableRows: ['1 (Bare Unprotected Soil)', '2 (Grass Cover)', '3 (Deep-Rooted Riparian Forest)'],
        analysis: [
          'How do plant roots and leaf canopy reduce both splash erosion and gullying?',
          'Compare the timescale of a single flash flood versus glacial carving of Maine’s Acadia valleys.'
        ]
      },
      cerPrompt: 'Write a CER explanation comparing how rapid storm events and slow weathering/glacial processes reshape landscapes across spatial and time scales.',
      teacherNotes: 'Connects frost wedging (water expands ~9% freezing), fluvial erosion/deposition velocity thresholds, and real Maine coastal watershed protection.',
      assessment: [
        { q: 'How does frost wedging break apart solid granite boulders during Maine winters?', choices: ['Ice dissolves granite into salt water', 'Liquid water seeps into cracks, freezes, expands, and wedges the rock open repeatedly', 'Snow heats the rock until it melts', 'Winter wind removes gravity from boulders'], a: 1, exp: 'Water expands upon freezing, exerting immense mechanical pressure inside rock fractures.' },
        { q: 'Where does a fast mountain river deposit its load of sand and silt to build a delta?', choices: ['Where the river enters a slower body of water like a lake or bay and loses speed', 'At the steepest waterfall near the mountain peak', 'Only during complete droughts with no water', 'Inside solid bedrock underground'], a: 0, exp: 'When water velocity drops, the stream can no longer keep sediments suspended, causing deposition.' },
        { q: 'Along a curving river meander, where do erosion and deposition occur?', choices: ['Erosion on the inner bank; deposition on the outer bank', 'Neither occurs in curved rivers', 'Faster outer-bend water erodes the cut bank while slower inner-bend water deposits a point bar', 'Both banks freeze solid year-round'], a: 2, exp: 'Water travels faster around the outer curve (eroding) and slower on the inner curve (depositing).' },
        { q: 'Why do Maine towns plant native trees and shrubs along stream banks?', choices: ['Roots push extra mud into the river', 'Trees stop all rain from ever falling', 'Shrubs increase slope steepness rapidly', 'Roots anchor soil and foliage slows raindrops, greatly reducing bank erosion and muddy runoff'], a: 3, exp: 'Riparian buffers stabilize banks and filter sediment before it reaches estuaries.' },
        { q: 'Which pair correctly matches a rapid versus a slow Earth-shaping process?', choices: ['Rapid: coastal storm landslide; Slow: tectonic uplift and glacial valley carving over millennia', 'Rapid: continental drift; Slow: flash flood', 'Rapid: granite cooling over a million years; Slow: mudslide', 'All geologic processes take exactly one day'], a: 0, exp: 'Earth’s surface is shaped by both sudden localized events and vast slow geologic processes.' }
      ]
    }),
    makeSheet({
      id: 'ngss-urban-heat-engineering',
      title: 'Urban Heat Islands, Stormwater & Sustainable City Design',
      gradeBand: '6-8',
      domain: 'Engineering Design',
      ngss: 'MS-ETS1-3',
      ngssTitle: 'Analyzing Test Data to Combine the Best Characteristics into an Optimal Design',
      simKey: 'citylab',
      simName: 'Sustainable City Engineering Lab',
      vocabDefinitions: [
        { term: 'urban heat island', def: 'The effect where dark pavement and dense roofs absorb sunlight, making cities warmer than nearby woods.' },
        { term: 'albedo', def: 'The fraction of incoming sunlight a surface reflects back into space (high for white roofs, low for black asphalt).' },
        { term: 'permeable pavement', def: 'Porous paving material that allows stormwater to soak through into gravel and soil instead of flooding streets.' },
        { term: 'trade-off', def: 'Balancing competing design criteria—such as cooling performance, stormwater reduction, and municipal cost.' }
      ],
      priorKnowledge: [
        'Why does walking barefoot across a black asphalt parking lot on a July afternoon feel much hotter than walking on shaded grass?',
        'How can a city redesign one dense neighborhood block to stay cooler and flood less during heavy summer storms?'
      ],
      warmUp: {
        title: 'Simulation Warm-Up: Auditing a Baseline City Block',
        setup: 'Open Sustainable City Lab and inspect the baseline all-asphalt downtown block in summer heat + rainstorm mode.',
        prompts: [
          'Record the starting street surface temperature (°C) and storm runoff volume (%).',
          'Add one pocket park of shade trees and observe which two metrics improve.'
        ]
      },
      activityA: {
        title: 'Activity A: Single-Intervention Performance Tests',
        setup: 'Test three individual upgrades on the same budget: Cool Reflective Roofs, Street Tree Canopy, and Permeable Sidewalks.',
        tableHeaders: ['Single Intervention', 'Peak Surface Temp (°C)', 'Storm Runoff (%)', 'Project Cost'],
        tableRows: ['1 (Reflective Cool Roofs)', '2 (Urban Tree Canopy)', '3 (Permeable Pavement)'],
        analysis: [
          'Which single upgrade reduced surface heat the most, and which reduced stormwater runoff the most?',
          'Why did no single intervention solve BOTH heat and flooding completely on its own?'
        ]
      },
      activityB: {
        title: 'Activity B: Combined Hybrid Neighborhood Optimization',
        setup: 'Combine the highest-performing features within the city budget cap to lower surface temp ≥ 4 °C AND cut runoff ≥ 40%.',
        tableHeaders: ['Hybrid Iteration', 'Features Combined', 'Temp Drop & Runoff Cut', 'Meets All Constraints?'],
        tableRows: ['1 (Trees + Cool Roofs)', '2 (Trees + Permeable Streets)', '3 (Balanced 3-Part Hybrid)'],
        analysis: [
          'How did combining test data from Activity A produce a stronger solution than any single upgrade?',
          'Identify one trade-off your city council would need to discuss when selecting your final plan.'
        ]
      },
      cerPrompt: 'Write a CER engineering proposal for Portland’s city planners recommending your optimized block design supported by temperature, runoff, and budget data.',
      teacherNotes: 'Pure MS-ETS1-3 synthesis: analyze comparative test data across competing designs and combine complementary strengths under real municipal constraints.',
      assessment: [
        { q: 'Why do dark asphalt roofs and parking lots create urban heat islands on sunny days?', choices: ['Asphalt generates nuclear heat underground', 'Dark low-albedo surfaces absorb more solar radiation and re-emit thermal energy into city air', 'Trees emit extra heat during the day', 'White paint traps more heat than black tar'], a: 1, exp: 'Low-albedo dark surfaces absorb a high percentage of incoming sunlight, heating urban air.' },
        { q: 'How do street trees cool neighborhoods through two distinct mechanisms?', choices: ['Shading pavement from direct sunlight AND releasing cooling water vapor via transpiration', 'Blocking all wind permanently', 'Turning concrete into ice cubes', 'Increasing dark asphalt area'], a: 0, exp: 'Tree canopies intercept solar radiation and cool surrounding air via evapotranspiration.' },
        { q: 'What is the main advantage of installing permeable pavement and rain gardens along city streets?', choices: ['They make roads completely waterproof', 'They raise summer road temperatures', 'They allow rainwater to infiltrate into soil, reducing flash-flood runoff and storm-drain overflow', 'They stop rain clouds from forming'], a: 2, exp: 'Porous surfaces slow and absorb rainfall, easing pressure on combined storm sewers.' },
        { q: 'In engineering design (MS-ETS1-3), why test multiple distinct single solutions before building a final hybrid?', choices: ['To waste extra municipal funding', 'Because every single upgrade solves every problem', 'To prove engineering constraints do not matter', 'Test data reveals each feature’s strengths so engineers can combine the best traits into one optimal design'], a: 3, exp: 'Iterative data comparison highlights complementary benefits and cost-effective combinations.' },
        { q: 'Which roof material has the HIGHEST solar albedo and reflects the most summer heat?', choices: ['Bright white reflective coating', 'Matte black tar gravel', 'Dark charcoal shingles', 'Unpainted dark slate'], a: 0, exp: 'Light-colored reflective surfaces have high albedo and absorb minimal solar energy.' }
      ]
    }),
    makeSheet({
      id: 'ccss-ratios-proportional',
      title: 'Equivalent Ratios, Unit Rates & Proportional Tables',
      gradeBand: '6-8',
      domain: 'Mathematics',
      ccss: '6.RP.A.3',
      standardTitle: 'Using Ratio Tables, Double Number Lines, and Unit Rates to Solve Real-World Problems',
      simKey: 'ratios',
      simName: 'Ratios & Double Number Line Lab',
      vocabDefinitions: [
        { term: 'ratio', def: 'A multiplicative comparison between two quantities, written as a:b or a/b.' },
        { term: 'equivalent ratios', def: 'Ratios that express the same relationship because both quantities are multiplied or divided by the same nonzero factor.' },
        { term: 'unit rate', def: 'A rate expressed for exactly 1 unit of the second quantity, such as miles per 1 hour or dollars per 1 pound.' },
        { term: 'double number line', def: 'Two aligned parallel scales showing how pairs of proportional quantities scale together from 0.' }
      ],
      priorKnowledge: [
        'Mix A uses 2 scoops of cocoa for 3 cups of milk. Mix B uses 4 scoops of cocoa for 6 cups of milk. Do they taste the same?',
        'Why does adding +2 to both numbers of a 2:3 ratio (making 4:5) NOT create an equivalent ratio?'
      ],
      warmUp: {
        title: 'Simulation Warm-Up: Scaling Tape Diagrams & Number Lines',
        setup: 'Open Ratios Lab and enter the base ratio 3 blue paint : 2 yellow paint.',
        prompts: [
          'Double and triple the batch on the double number line. Does the green color shade change?',
          'Find how much blue paint matches 1 cup of yellow paint (the unit rate).'
        ]
      },
      activityA: {
        title: 'Activity A: Unit Rate Shopping Comparison',
        setup: 'Model three Maine maple syrup bottles on double number lines: 8 oz for $6, 12 oz for $8.40, and 16 oz for $12.80.',
        tableHeaders: ['Bottle Size & Price', 'Unit Rate ($ per 1 oz)', 'Cost for 24 oz', 'Best Value Rank'],
        tableRows: ['1 (8 oz for $6.00)', '2 (12 oz for $8.40)', '3 (16 oz for $12.80)'],
        analysis: [
          'Why is comparing unit rates ($ per 1 oz) fairer than comparing total bottle price alone?',
          'How can you scale the 12 oz bottle directly to 24 oz without even dividing first?'
        ]
      },
      activityB: {
        title: 'Activity B: Constant Speed & Proportional Scaling',
        setup: 'A Portland ferry travels 18 miles in 1.5 hours at constant speed. Complete the ratio table for 0.5 h, 1 h, and 4 h.',
        tableHeaders: ['Time (hours)', 'Distance (miles)', 'Ratio (miles / hour)', 'Proportional? (Y/N)'],
        tableRows: ['1 (0.5 hours)', '2 (1.0 hour — Unit Rate)', '3 (4.0 hours)'],
        analysis: [
          'Verify whether Distance ÷ Time stayed constant in every row.',
          'What ordered pair on a graph always represents the unit rate (1, r)?'
        ]
      },
      cerPrompt: 'Write a CER mathematical justification explaining which syrup bottle is the best buy and why ratios scale multiplicatively rather than additively.',
      teacherNotes: 'Targets the most persistent 6th-grade misconception (additive scaling: thinking 2:3 = 4:5). Visual double number lines make constant multiplicative scaling concrete.',
      assessment: [
        { q: 'A recipe mixes 3 cups of oats with 5 cups of water. How many cups of water are needed for 12 cups of oats?', choices: ['14 cups', '20 cups', '15 cups', '9 cups'], a: 1, exp: 'Oats scaled by ×4 (3 × 4 = 12), so water scales by ×4 (5 × 4 = 20).' },
        { q: 'A cyclist rides 27 miles in 1.5 hours at a steady pace. What is the cyclist’s unit rate in miles per hour?', choices: ['18 miles per hour', '13.5 miles per hour', '40.5 miles per hour', '25.5 miles per hour'], a: 0, exp: '27 ÷ 1.5 = 18 miles per 1 hour.' },
        { q: 'Which pack of notebooks has the LOWEST cost per notebook?', choices: ['3 notebooks for $4.50', '5 notebooks for $7.00', '4 notebooks for $5.00', '2 notebooks for $3.20'], a: 2, exp: '$5.00 ÷ 4 = $1.25/notebook, cheaper than $1.50, $1.40, and $1.60.' },
        { q: 'Why is the ratio 5:7 NOT equivalent to 3:5?', choices: ['Because 5 and 7 are odd numbers', 'Because both numbers are less than 10', 'Because ratios can never use 7', 'Adding 2 to each term changes the multiplicative quotient (5/7 ≈ 0.71 vs. 3/5 = 0.60)'], a: 3, exp: 'Equivalent ratios preserve the multiplicative quotient a/b; adding a constant alters that quotient.' },
        { q: 'If 4 bags of mulch cover 24 square feet, how many square feet will 7 bags cover at the same rate?', choices: ['42 square feet', '27 square feet', '28 square feet', '168 square feet'], a: 0, exp: 'Unit rate = 24 ÷ 4 = 6 sq ft per bag; 7 × 6 = 42 sq ft.' }
      ]
    }),
    makeSheet({
      id: 'ccss-probability-compound',
      title: 'Experimental vs. Theoretical Probability & Sample Spaces',
      gradeBand: '6-8',
      domain: 'Mathematics',
      ccss: '7.SP.C.7',
      standardTitle: 'Developing Probability Models and Comparing Observed Frequencies to Theoretical Predictions',
      simKey: 'probability',
      simName: 'Probability & Simulation Lab',
      vocabDefinitions: [
        { term: 'sample space', def: 'The complete organized list of all equally likely possible outcomes of an experiment.' },
        { term: 'theoretical probability', def: 'The mathematical likelihood of an event: (favorable outcomes) ÷ (total equally likely outcomes).' },
        { term: 'experimental probability', def: 'The relative frequency observed from actual trials: (event count) ÷ (total trials run).' },
        { term: 'law of large numbers', def: 'The principle that experimental frequency approaches theoretical probability as trial count grows large.' }
      ],
      priorKnowledge: [
        'If you flip a fair coin 10 times and get 7 heads, is the coin guaranteed to be unfair? Why or why not?',
        'When rolling two standard 6-sided number cubes, why does a sum of 7 happen much more often than a sum of 2?'
      ],
      warmUp: {
        title: 'Simulation Warm-Up: Spinner Trials',
        setup: 'Open Probability Lab with a fair 4-color spinner (25% each) and run 10 spins, then 200 spins.',
        prompts: [
          'How far was your 10-spin red percentage from 25%?',
          'How close did your 200-spin red percentage get to 25%?'
        ]
      },
      activityA: {
        title: 'Activity A: Two-Dice Sum Sample Space (36 Outcomes)',
        setup: 'Simulate rolling two 6-sided dice for 20 rolls, 100 rolls, and 500 rolls, tracking sums 2, 7, and 12.',
        tableHeaders: ['Trial Count', 'Observed P(Sum = 7)', 'Observed P(Sum = 2)', 'Compare to Theory (6/36 & 1/36)'],
        tableRows: ['1 (20 Rolls)', '2 (100 Rolls)', '3 (500 Rolls)'],
        analysis: [
          'List all 6 pairs (Die 1, Die 2) that produce a sum of 7.',
          'Explain why sum 7 is six times more likely than sum 2 (6/36 vs. 1/36).'
        ]
      },
      activityB: {
        title: 'Activity B: Compound Independent Events (Coin + Spinner)',
        setup: 'Build a tree diagram or area table for flipping a coin (H/T) AND spinning a 3-section spinner (A/B/C).',
        tableHeaders: ['Compound Event', 'Favorable Outcomes', 'Theoretical Probability', 'Observed in 300 Trials'],
        tableRows: ['1 (Heads AND A)', '2 (Tails AND A or B)', '3 (Not Heads-C)'],
        analysis: [
          'How does multiplying P(Event 1) × P(Event 2) match counting squares in your sample-space table?',
          'How could you tell if a mystery loaded die in the simulation does NOT match a uniform 1/6 model?'
        ]
      },
      cerPrompt: 'Write a CER statistical report explaining why small samples show random variability while 500-trial simulations converge closely to theoretical sample-space probabilities.',
      teacherNotes: 'Reinforce 36 ordered pairs for two dice (distinguishing (3,4) from (4,3)) and distinguish independent compound probability P(A and B) = P(A)·P(B).',
      assessment: [
        { q: 'When rolling two fair 6-sided dice, what is the theoretical probability of rolling a sum of 7?', choices: ['1/12', '1/6 (6 out of 36 outcomes)', '1/36', '7/36'], a: 1, exp: 'Six ordered pairs—(1,6),(2,5),(3,4),(4,3),(5,2),(6,1)—out of 36 sum to 7, so 6/36 = 1/6.' },
        { q: 'A bag holds 3 red, 5 blue, and 2 green marbles. One marble is drawn at random. What is P(not red)?', choices: ['7/10 (70%)', '3/10 (30%)', '5/10 (50%)', '2/10 (20%)'], a: 0, exp: '7 of the 10 marbles are blue or green (not red), giving 7/10.' },
        { q: 'You flip a fair coin AND roll a fair 6-sided die. What is the probability of getting Heads AND an even number?', choices: ['1/12', '5/6', '1/4 (3 out of 12 outcomes)', '1/2'], a: 2, exp: 'P(Heads) = 1/2 and P(even) = 3/6 = 1/2; independent product = 1/2 × 1/2 = 1/4.' },
        { q: 'A student spins a fair 4-section spinner 12 times and lands on Green 5 times. What does the Law of Large Numbers predict over 1,000 spins?', choices: ['Green will remain locked at 5/12 forever', 'Green will never occur again', 'Every spin will alternate colors strictly', 'Green’s relative frequency will move close to the theoretical 25% (1/4)'], a: 3, exp: 'Large trial counts smooth out short-run random fluctuations toward the theoretical probability.' },
        { q: 'How many total outcomes are in the sample space of flipping three fair coins in a row?', choices: ['8 outcomes (2 × 2 × 2)', '6 outcomes (2 + 2 + 2)', '3 outcomes', '9 outcomes'], a: 0, exp: 'Each of the 3 coins has 2 outcomes, giving 2³ = 8 ordered sequences.' }
      ]
    }),
    makeSheet({
      id: 'ccss-volume-3d-prisms',
      title: 'Volume & Surface Area of 3D Prisms and Cylinders',
      gradeBand: '6-8',
      domain: 'Mathematics',
      ccss: '7.G.B.6',
      standardTitle: 'Solving Real-World Problems Involving Area, Volume, and Surface Area of 3D Objects',
      simKey: 'volume',
      simName: '3D Volume & Packaging Lab',
      vocabDefinitions: [
        { term: 'volume', def: 'The amount of 3D space inside a solid measured in cubic units (V = Base Area × height for prisms).' },
        { term: 'surface area', def: 'The total 2D area covering all outer faces of a 3D figure, measured in square units.' },
        { term: 'net', def: 'A flat 2D pattern of polygons that folds along edges to form a 3D solid.' },
        { term: 'cross-section', def: 'The 2D flat shape revealed when a plane slices straight through a 3D solid.' }
      ],
      priorKnowledge: [
        'Why is volume measured in cubic centimeters (cm³) while cardboard needed to build a box is measured in square centimeters (cm²)?',
        'If you double the length, width, AND height of a cube, does its volume double or increase by 8×?'
      ],
      warmUp: {
        title: 'Simulation Warm-Up: Packing Unit Cubes & Unfolding Nets',
        setup: 'Open 3D Volume Lab and inspect a 4 × 3 × 2 rectangular prism in both solid and unfolded-net views.',
        prompts: [
          'How many unit cubes fit in one bottom layer (Base Area B), and how many layers tall is the prism?',
          'Unfold the net and add the areas of all 6 faces to verify surface area.'
        ]
      },
      activityA: {
        title: 'Activity A: Packaging Optimization (Fixed Volume = 24 cm³)',
        setup: 'Compare three rectangular shipping boxes holding exactly 24 cubic units: 1×1×24, 2×2×6, and 2×3×4.',
        tableHeaders: ['Box Dimensions (L×W×H)', 'Volume (cm³)', 'Surface Area (cm²)', 'Cardboard Efficiency'],
        tableRows: ['1 (1 × 1 × 24)', '2 (2 × 2 × 6)', '3 (2 × 3 × 4)'],
        analysis: [
          'Which 24 cm³ box required the LEAST cardboard (minimum surface area)?',
          'Why do shipping companies avoid long skinny boxes like 1 × 1 × 24?'
        ]
      },
      activityB: {
        title: 'Activity B: Triangular Prisms & Scaling Effects',
        setup: 'Measure a triangular prism (base b = 6, triangle height = 4, prism length = 10) and compare doubling all edges of a 2×2×2 cube.',
        tableHeaders: ['3D Solid', 'Base Area B', 'Volume (B × h)', 'Surface Area'],
        tableRows: ['1 (Triangular Prism: b=6, h_t=4, L=10)', '2 (2×2×2 Cube)', '3 (4×4×4 Doubled Cube)'],
        analysis: [
          'Why does a triangular prism have half the volume of a matching rectangular box with the same base, height, and length?',
          'When cube edges doubled (×2), by what factor did surface area (×4) and volume (×8) scale?'
        ]
      },
      cerPrompt: 'Write a CER packaging recommendation for a Maine seafood shipper explaining how to minimize cardboard surface area while holding a fixed volume.',
      teacherNotes: 'Connects V = B·h universally across rectangular prisms, triangular prisms, and cylinders, and demonstrates square-cube scaling (2× edge → 4× SA, 8× Volume).',
      assessment: [
        { q: 'A rectangular aquarium is 10 in long, 4 in wide, and 5 in tall. What is its volume?', choices: ['19 in³', '200 in³', '220 in³', '90 in³'], a: 1, exp: 'Volume V = L × W × H = 10 × 4 × 5 = 200 cubic inches.' },
        { q: 'What is the total surface area of a closed cube whose edge length is 3 cm?', choices: ['54 cm² (6 faces × 9 cm²)', '27 cm²', '18 cm²', '36 cm²'], a: 0, exp: 'Each of the 6 square faces has area 3 × 3 = 9 cm², so 6 × 9 = 54 cm².' },
        { q: 'A triangular prism has a right-triangle base (legs 6 cm and 4 cm) and prism length 10 cm. What is its volume?', choices: ['240 cm³', '60 cm³', '120 cm³', '20 cm³'], a: 2, exp: 'Base area B = ½ × 6 × 4 = 12 cm²; V = B × L = 12 × 10 = 120 cm³.' },
        { q: 'If every edge of a box is doubled (×2), how does its internal volume change?', choices: ['It doubles (×2)', 'It increases by 4×', 'It increases by 6×', 'It increases by 8× (2³)'], a: 3, exp: 'Scaling length, width, and height each by 2 multiplies volume by 2 × 2 × 2 = 8.' },
        { q: 'Among rectangular boxes that all hold 64 cm³, which shape uses the LEAST cardboard (smallest surface area)?', choices: ['A 4 × 4 × 4 cube (96 cm²)', 'A 1 × 1 × 64 tube (258 cm²)', 'A 1 × 2 × 32 bar (196 cm²)', 'All boxes with volume 64 cm³ have identical surface area'], a: 0, exp: 'Compact cube-like dimensions minimize surface area for any given volume.' }
      ]
    }),
    makeSheet({
      id: 'ccss-angles-triangles-proof',
      title: 'Angle Relationships, Transversals & Triangle Sum',
      gradeBand: '6-8',
      domain: 'Mathematics',
      ccss: '7.G.B.5',
      standardTitle: 'Using Supplementary, Complementary, Vertical, and Adjacent Angle Facts to Solve Unknowns',
      simKey: 'angles',
      simName: 'Angles & Polygons Lab',
      vocabDefinitions: [
        { term: 'complementary angles', def: 'Two angles whose measures add up to exactly 90° (a right angle).' },
        { term: 'supplementary angles', def: 'Two angles whose measures add up to exactly 180° (a straight line).' },
        { term: 'vertical angles', def: 'Opposite angles formed by two intersecting lines; vertical angles always have equal measure.' },
        { term: 'triangle angle sum', def: 'The geometric theorem that the three interior angles of any flat triangle always sum to 180°.' }
      ],
      priorKnowledge: [
        'If two straight roads cross at a 65° angle, what is the angle directly across the intersection?',
        'Can a flat triangle ever have two obtuse angles (both greater than 90°)? Explain why or why not.'
      ],
      warmUp: {
        title: 'Simulation Warm-Up: Rotating Intersecting Lines',
        setup: 'Open Angles Lab and drag one ray of two intersecting lines while watching all four angle readouts.',
        prompts: [
          'Add any two neighboring angles along a straight line. What sum holds at every position?',
          'Compare the two opposite (vertical) angles as you rotate the line.'
        ]
      },
      activityA: {
        title: 'Activity A: Solving Unknown Angles with Equations',
        setup: 'Build three interactive angle setups: Complementary (x + 32° = 90°), Supplementary (2x + 40° = 180°), and Vertical (3x = 114°).',
        tableHeaders: ['Angle Pair Type', 'Equation Written', 'Solved Value of x', 'Verified Angle Measures'],
        tableRows: ['1 (Complementary: x and 32°)', '2 (Supplementary: 2x and 40°)', '3 (Vertical: 3x and 114°)'],
        analysis: [
          'How can you verify your algebraic solution for x right on the visual protractor?',
          'Why do four angles meeting around a single full point always total 360°?'
        ]
      },
      activityB: {
        title: 'Activity B: Triangle Interior & Exterior Angle Discovery',
        setup: 'Drag triangle vertices into acute, right, and obtuse shapes and sum the three interior angles.',
        tableHeaders: ['Triangle Type', 'Angle A + B + C', 'Exterior Angle at C', 'Compare Exterior to A + B'],
        tableRows: ['1 (Acute Triangle)', '2 (Right Triangle)', '3 (Obtuse Triangle)'],
        analysis: [
          'Confirm whether A + B + C stayed equal to 180° regardless of how stretched the triangle became.',
          'What relationship did you discover between an exterior angle and the two remote interior angles?'
        ]
      },
      cerPrompt: 'Write a CER geometric proof explaining why two angles forming a straight line are supplementary and why a triangle cannot contain two right angles.',
      teacherNotes: 'Bridges visual angle manipulation to 7th-grade multi-step linear equations (7.G.B.5) and previews 8th-grade parallel-line transversal proofs.',
      assessment: [
        { q: 'Two angles are supplementary. One angle measures 118°. What is the measure of the other angle?', choices: ['28°', '62°', '118°', '242°'], a: 1, exp: 'Supplementary angles sum to 180°, so 180° − 118° = 62°.' },
        { q: 'Two intersecting lines form a pair of vertical angles measuring (4x)° and 100°. What is x?', choices: ['25', '20', '45', '80'], a: 0, exp: 'Vertical angles are congruent: 4x = 100 → x = 25.' },
        { q: 'A triangle has interior angles measuring 47° and 83°. What is the measure of the third angle?', choices: ['130°', '60°', '50°', '40°'], a: 2, exp: 'Interior angles of a triangle sum to 180°: 180° − (47° + 83°) = 50°.' },
        { q: 'Angle P and Angle Q are complementary. If Angle P = 34°, what is Angle Q?', choices: ['146°', '66°', '34°', '56°'], a: 3, exp: 'Complementary angles sum to 90°: 90° − 34° = 56°.' },
        { q: 'Why is it impossible for a flat Euclidean triangle to have two 95° angles?', choices: ['95° + 95° = 190°, which already exceeds the 180° total angle sum of any triangle', 'Obtuse angles cannot exist in polygons', 'Triangles must always have three equal 60° angles', '95° is larger than a straight line'], a: 0, exp: 'Three positive angles cannot sum to 180° if just two of them already sum to 190°.' }
      ]
    }),

    // =========================================================================
    // GRADES 9–12 HIGH SCHOOL (20 SHEETS: 7 Phys, 5 Life, 2 Earth, 2 Eng, 4 Math)
    // =========================================================================
    makeSheet({
      id: 'ngss-chem-balancing-stoich',
      title: 'Balancing Chemical Equations & Conservation of Mass',
      gradeBand: '9-12',
      domain: 'Physical Science',
      ngss: 'HS-PS1-7',
      ngssTitle: 'Mathematical Representations of Atom Conservation in Chemical Reactions',
      simKey: 'chembalance',
      simName: 'Chemical Equation Balancer',
      vocabDefinitions: [
        { term: 'coefficient', def: 'A whole-number multiplier placed in front of a chemical formula indicating moles or molecules reacting.' },
        { term: 'subscript', def: 'A small number inside a formula showing fixed atom ratios within one molecule (never altered when balancing).' },
        { term: 'stoichiometry', def: 'Quantitative mole-to-mole and mass calculations based on balanced chemical equations.' },
        { term: 'limiting reactant', def: 'The starting reactant completely consumed first, capping the maximum product yield.' }
      ],
      priorKnowledge: [
        'Why is it valid to place a coefficient 2 in front of H₂O (2 H₂O) but invalid to change the formula to H₂O₂?',
        'If 4 g of hydrogen react completely with 32 g of oxygen in a sealed vessel, what total mass of water forms?'
      ],
      warmUp: {
        title: 'Simulation Warm-Up: Atom Scale Balance',
        setup: 'Open Chemical Equation Balancer and load H₂ + O₂ → H₂O with visual atom tallies turned on.',
        prompts: [
          'Before adjusting any coefficients, which element is unbalanced between reactants and products?',
          'Adjust coefficients until the mass balance scale levels out and verify both H and O counts.'
        ]
      },
      activityA: {
        title: 'Activity A: Balancing Synthesis & Combustion Reactions',
        setup: 'Balance three reactions using particle tallies on reactant and product sides.',
        tableHeaders: ['Reaction Skeleton', 'Balanced Equation', 'Reactant Atom Tally', 'Product Atom Tally'],
        tableRows: ['1 (H₂ + O₂ → H₂O)', '2 (N₂ + H₂ → NH₃)', '3 (CH₄ + O₂ → CO₂ + H₂O)'],
        analysis: [
          'Verify that every element has identical atom counts on both sides once balanced.',
          'Why does balancing atoms confirm conservation of total mass?'
        ]
      },
      activityB: {
        title: 'Activity B: Mole Ratios & Limiting Reactant Analysis',
        setup: 'In the reaction 2 H₂ + O₂ → 2 H₂O, test starting with (a) 4 mol H₂ + 2 mol O₂, (b) 4 mol H₂ + 5 mol O₂, and (c) 6 mol H₂ + 2 mol O₂.',
        tableHeaders: ['Starting Moles (H₂, O₂)', 'Limiting Reactant', 'Moles H₂O Produced', 'Leftover Excess Moles'],
        tableRows: ['1 (4 mol H₂, 2 mol O₂)', '2 (4 mol H₂, 5 mol O₂)', '3 (6 mol H₂, 2 mol O₂)'],
        analysis: [
          'How do balanced coefficients act as exact mole-to-mole conversion factors?',
          'Explain why adding extra oxygen in Trial 2 produced zero additional water.'
        ]
      },
      cerPrompt: 'Write a CER explanation proving mathematically how balanced chemical equations represent conservation of atoms and govern limiting-reactant yields.',
      teacherNotes: 'Students must distinguish coefficients (number of molecules/moles) from subscripts (chemical identity). All stoichiometric tallies conserve atoms and molar mass.',
      assessment: [
        { q: 'What is the balanced equation for the synthesis of ammonia from nitrogen and hydrogen?', choices: ['N₂ + H₂ → NH₃', 'N₂ + 3 H₂ → 2 NH₃', '2 N₂ + 3 H₂ → 2 NH₃', 'N₂ + 2 H₂ → 2 NH₃'], a: 1, exp: 'Both sides contain exactly 2 N atoms and 6 H atoms.' },
        { q: 'Why may you NEVER alter chemical subscripts when balancing an equation?', choices: ['Changing subscripts alters the actual chemical substance rather than its quantity', 'Subscripts apply only to liquid solutions', 'Coefficients cannot be whole integers', 'Subscripts measure laboratory temperature'], a: 0, exp: 'H₂O (water) and H₂O₂ (hydrogen peroxide) are completely different compounds.' },
        { q: 'In 2 H₂ + O₂ → 2 H₂O, if 6 moles of H₂ react with 2 moles of O₂, how many moles of H₂O can form?', choices: ['6 moles H₂O', '8 moles H₂O', '4 moles H₂O (O₂ is limiting, 2 mol H₂ left over)', '2 moles H₂O'], a: 2, exp: '2 mol O₂ consumes 4 mol H₂ to yield 4 mol H₂O, leaving 2 mol H₂ in excess.' },
        { q: 'When iron rusts in an open dish, the rusted iron weighs more than the bare iron did originally. Does this violate conservation of mass?', choices: ['Yes—rust creates brand-new iron atoms', 'Yes—mass is not conserved in metals', 'No—gravity increased inside the dish', 'No—oxygen atoms from the air bonded chemically with the iron'], a: 3, exp: 'Including the mass of reacted atmospheric O₂ keeps total closed-system mass strictly constant.' },
        { q: 'When balancing CH₄ + O₂ → CO₂ + H₂O, what coefficient goes in front of O₂?', choices: ['2 (CH₄ + 2 O₂ → CO₂ + 2 H₂O)', '1', '3', '4'], a: 0, exp: 'Product side has 2 O in CO₂ + 2 O in 2 H₂O = 4 O atoms, requiring 2 O₂.' }
      ]
    }),
    makeSheet({
      id: 'ngss-acid-base-titration',
      title: 'Acid-Base Titration, pH Curves & Equivalence',
      gradeBand: '9-12',
      domain: 'Physical Science',
      ngss: 'HS-PS1-6',
      ngssTitle: 'Refining Chemical Systems at Equilibrium and Neutralization',
      simKey: 'titration',
      simName: 'Titration Lab',
      vocabDefinitions: [
        { term: 'equivalence point', def: 'The titration volume where moles of added titrant stoichiometrically neutralize all analyte moles.' },
        { term: 'molarity (M)', def: 'Solution concentration measured in moles of dissolved solute per liter of solution (mol/L).' },
        { term: 'indicator', def: 'A weak organic acid/base dye that shifts color over a narrow pH range near the endpoint.' },
        { term: 'buffer region', def: 'The flat zone on a weak-acid titration curve where conjugate acid/base pairs resist pH shifts.' }
      ],
      priorKnowledge: [
        'On the pH scale, how much more acidic (higher [H⁺]) is a pH 3 solution than a pH 5 solution?',
        'Why do chemists slow down to adding one drop at a time near a titration endpoint?'
      ],
      warmUp: {
        title: 'Simulation Warm-Up: Running the Burette Drop-by-Drop',
        setup: 'Open Titration Lab with 25.0 mL HCl and phenolphthalein indicator in the flask.',
        prompts: [
          'Add 5.0 mL of 0.10 M NaOH. How much did pH change far from equivalence?',
          'Watch the live pH curve plot as you approach equivalence. What shape appears?'
        ]
      },
      activityA: {
        title: 'Activity A: Strong Acid + Strong Base Titration Curve',
        setup: 'Titrate 25.0 mL of unknown HCl with 0.10 M NaOH. Record pH before, at, and past the steep jump.',
        tableHeaders: ['Volume NaOH Added (mL)', 'Measured pH', 'Indicator Color', 'Dominant Ion in Flask'],
        tableRows: ['1 (0.0 mL — Start)', '2 (Equivalence Volume)', '3 (+5.0 mL Past Equivalence)'],
        analysis: [
          'Use M₁V₁ = M₂V₂ at the equivalence point to calculate the unknown HCl molarity.',
          'Why is the equivalence point pH = 7.0 for a strong acid + strong base titration?'
        ]
      },
      activityB: {
        title: 'Activity B: Weak Acid Buffer Region Comparison',
        setup: 'Switch the analyte to a weak acid (acetic acid, CH₃COOH) titrated with 0.10 M NaOH.',
        tableHeaders: ['Point on Curve', 'Strong Acid pH', 'Weak Acid pH', 'Key Difference Observed'],
        tableRows: ['1 (Half-Equivalence Point)', '2 (Equivalence Point)', '3 (Slope Near Midpoint)'],
        analysis: [
          'Why does pH change very slowly in the buffer region around the half-equivalence point?',
          'Why is the equivalence point of a weak acid + strong base above pH 7?'
        ]
      },
      cerPrompt: 'Write a CER lab report determining your unknown acid concentration and explaining why strong-acid and weak-acid titration curves differ in shape and equivalence pH.',
      teacherNotes: 'Half-equivalence pH = pK_a for weak acids; conjugate base hydrolysis pushes weak-acid/strong-base equivalence above pH 7 (requiring phenolphthalein rather than methyl orange).',
      assessment: [
        { q: '25.0 mL of HCl reaches equivalence when 25.0 mL of 0.10 M NaOH is added. What is the concentration of HCl?', choices: ['0.20 M', '0.05 M', '0.10 M', '1.00 M'], a: 2, exp: '1:1 stoichiometry gives M_acid = (0.10 M × 25.0 mL) / 25.0 mL = 0.10 M.' },
        { q: 'How many times higher is the hydrogen ion concentration [H⁺] at pH 2 compared to pH 4?', choices: ['100 times higher', '2 times higher', '20 times higher', '10 times higher'], a: 0, exp: 'Each 1-unit drop on the logarithmic pH scale multiplies [H⁺] by 10, so 2 units = 10² = 100×.' },
        { q: 'Why does the pH jump steeply near the equivalence point of a strong acid–strong base titration?', choices: ['The lab thermometer overheats rapidly', 'Nearly all excess H⁺ is neutralized so a single drop of NaOH shifts [H⁺] by orders of magnitude', 'Pure water stops ionizing at pH 7', 'The indicator dissolves the glass burette'], a: 1, exp: 'Near neutrality, unbuffered additions of tiny OH⁻ amounts drastically change log[H⁺].' },
        { q: 'At the equivalence point of a weak acid titrated with a strong base, the solution pH is:', choices: ['Exactly 7.0 every time', 'Less than 3.0', 'Always equal to 0', 'Greater than 7 (slightly basic) due to conjugate base hydrolysis'], a: 3, exp: 'The conjugate base A⁻ reacts slightly with water to produce OH⁻ ions, raising pH above 7.' },
        { q: 'What does a buffer solution resist?', choices: ['Large changes in pH when small amounts of acid or base are added', 'Evaporation of liquid water', 'Conduction of electric current', 'Changes in total flask mass'], a: 0, exp: 'A conjugate acid-base pair neutralizes small additions of either H⁺ or OH⁻.' }
      ]
    }),
    makeSheet({
      id: 'ngss-dna-transcription',
      title: 'DNA Structure, Transcription & Protein Synthesis',
      gradeBand: '9-12',
      domain: 'Life Science',
      ngss: 'HS-LS1-1',
      ngssTitle: 'How DNA Structure Determines Protein Structure and Function',
      simKey: 'dna',
      simName: 'DNA & Genetics Lab',
      vocabDefinitions: [
        { term: 'transcription', def: 'The synthesis of a complementary single-stranded mRNA copy from a DNA template gene.' },
        { term: 'codon', def: 'A three-base mRNA triplet (such as AUG) specifying a particular amino acid or stop signal.' },
        { term: 'translation', def: 'The assembly of a polypeptide amino acid chain at a ribosome reading mRNA codons.' },
        { term: 'frameshift mutation', def: 'An insertion or deletion of bases (not a multiple of 3) that shifts every downstream codon reading frame.' }
      ],
      priorKnowledge: [
        'How can just four DNA nucleotides (A, T, C, G) encode instructions for thousands of distinct proteins?',
        'Why might changing a single DNA letter sometimes alter a protein dramatically and other times cause no change at all?'
      ],
      warmUp: {
        title: 'Simulation Warm-Up: Unzipping & Pairing Bases',
        setup: 'Open DNA & Genetics Lab and unzip a short 9-base double helix segment.',
        prompts: [
          'Verify base pairing across the DNA strands (A–T, C–G). Which base replaces Thymine (T) when RNA polymerase builds mRNA?',
          'Step the mRNA into the ribosome viewer and observe how many bases are read per amino acid.'
        ]
      },
      activityA: {
        title: 'Activity A: Template DNA → mRNA → Amino Acid Chain',
        setup: 'Transcribe the template strand 3′-TAC-GGA-CTT-ATT-5′ into mRNA and translate using the codon chart.',
        tableHeaders: ['DNA Triplet', 'Complementary mRNA Codon', 'Amino Acid Encoded', 'Role in Polypeptide'],
        tableRows: ['1 (TAC)', '2 (GGA / CTT)', '3 (ATT)'],
        analysis: [
          'Which RNA base pairs with DNA adenine (A) during transcription?',
          'How does amino acid sequence determine a protein’s 3D folding and biological function?'
        ]
      },
      activityB: {
        title: 'Activity B: Comparing Silent, Missense & Frameshift Mutations',
        setup: 'Introduce (1) a 3rd-base substitution, (2) a 1st-base substitution, and (3) a single-base deletion into the template sequence.',
        tableHeaders: ['Mutation Type', 'Altered mRNA Codons', 'Amino Acid Change', 'Predicted Functional Impact'],
        tableRows: ['1 (3rd-Base Substitution)', '2 (1st-Base Substitution)', '3 (1-Base Deletion / Frameshift)'],
        analysis: [
          'Why did a single-base deletion disrupt far more downstream amino acids than a single-base substitution?',
          'How does redundancy in the genetic code buffer some point mutations?'
        ]
      },
      cerPrompt: 'Write a CER explanation connecting DNA base sequence to protein folding and comparing why frameshift mutations are typically more severe than silent substitutions.',
      teacherNotes: '3′-TAC-GGA-CTT-ATT-5′ transcribes to 5′-AUG-CCU-GAA-UAA-3′ (Met-Pro-Glu-STOP). Emphasize that mutations alter protein shape by changing R-group interactions.',
      assessment: [
        { q: 'During transcription, a DNA template sequence 3′-TAC-GCA-5′ produces which mRNA sequence?', choices: ['5′-ATG-CGT-3′', '5′-AUG-CGU-3′', '5′-UAC-GCA-3′', '5′-GCA-TAC-3′'], a: 1, exp: 'In RNA, A pairs with U, T with A, C with G, and G with C.' },
        { q: 'Why can some single-base DNA substitutions be "silent" with no change to the resulting protein?', choices: ['Multiple mRNA codons can specify the exact same amino acid', 'Ribosomes skip every third nucleotide', 'Silent mutations delete the entire gene', 'Proteins do not depend on codons'], a: 0, exp: 'The genetic code is degenerate (redundant), especially at the third wobble base of a codon.' },
        { q: 'Why is a single-nucleotide insertion or deletion near the start of a gene usually more disruptive than a substitution?', choices: ['It stops DNA replication permanently', 'It only changes one hydrogen bond', 'It shifts the three-base reading frame for every downstream codon', 'It doubles total chromosome count'], a: 2, exp: 'Frameshift mutations scramble all subsequent triplets and often introduce premature stop codons.' },
        { q: 'Where in a eukaryotic cell does translation of mRNA into a polypeptide occur?', choices: ['Inside the cellulose cell wall', 'Inside chloroplast DNA loops only', 'Outside the cell plasma membrane', 'At ribosomes in the cytoplasm (or rough ER)'], a: 3, exp: 'mRNA leaves the nucleus and binds ribosomes where tRNA delivers matching amino acids.' },
        { q: 'How does changing a polar amino acid to a nonpolar amino acid inside an enzyme active site affect function?', choices: ['Altered R-group interactions can misfold the active site and reduce catalytic activity', 'All twenty amino acids have identical chemistry', 'Enzymes catalyze reactions without 3D shape', 'DNA directly refolds damaged proteins'], a: 0, exp: 'Protein shape and active-site binding depend directly on chemical interactions among amino acid side chains.' }
      ]
    }),
    makeSheet({
      id: 'ngss-evolution-natural-selection',
      title: 'Natural Selection, Fitness & Allele Frequency Shift',
      gradeBand: '9-12',
      domain: 'Life Science',
      ngss: 'HS-LS4-4',
      ngssTitle: 'Constructing Explanations Based on Evidence for Natural Selection',
      simKey: 'evolab',
      simName: 'Evolution & Adaptation Lab',
      vocabDefinitions: [
        { term: 'heritable variation', def: 'Genetic differences among individuals in a population that can be passed to offspring.' },
        { term: 'differential survival', def: 'Unequal survival and reproduction driven by how well traits fit current environmental pressures.' },
        { term: 'selection pressure', def: 'An external factor—such as predation, climate, or antibiotics—that favors specific phenotypes.' },
        { term: 'allele frequency', def: 'The proportion (percentage) of all gene copies in a population that are a particular allele.' }
      ],
      priorKnowledge: [
        'Does an individual organism evolve new genes during its lifetime, or do populations evolve across generations?',
        'How does antibiotic overuse cause bacteria populations to become drug-resistant?'
      ],
      warmUp: {
        title: 'Simulation Warm-Up: Setting Initial Phenotype Ratios',
        setup: 'Open Evolution Lab with a 50% light / 50% dark population and predators OFF for 3 generations.',
        prompts: [
          'Without predation or resource limits, do phenotype percentages shift systematically in one direction?',
          'Now turn visual predation ON over dark lava rock and step 2 generations.'
        ]
      },
      activityA: {
        title: 'Activity A: Predation Selection on Camouflage Traits',
        setup: 'Run an initial 50% light / 50% dark population on a dark volcanic habitat under visual predation.',
        tableHeaders: ['Generation', 'Light Morph (%)', 'Dark Morph (%)', 'Dominant Selection Pressure'],
        tableRows: ['Generation 0 (Start)', 'Generation 5', 'Generation 15'],
        analysis: [
          'Explain why dark-colored individuals increased in frequency even though dark alleles existed at Generation 0.',
          'What four conditions (variation, heritability, overproduction/competition, differential reproduction) operated in this trial?'
        ]
      },
      activityB: {
        title: 'Activity B: Environmental Reversal & Genetic Bottleneck',
        setup: 'Shift the environment back to light sand at Generation 15 and compare recovery in a genetically diverse population versus a uniform dark-only population.',
        tableHeaders: ['Population Type', 'Survives Reversal? (Y/N)', 'Trait Frequency Gen 25', 'Role of Variation'],
        tableRows: ['1 (Diverse: 10% Light Remaining)', '2 (Zero Variation: 100% Dark)', '3 (Mutation Re-introduced)'],
        analysis: [
          'Why did the genetically uniform population risk extinction when the environment changed?',
          'How does natural selection act on existing random variation rather than "planning" traits?'
        ]
      },
      cerPrompt: 'Write a CER argument using generation frequency data explaining how environmental selection pressures shift heritable traits in a population over time.',
      teacherNotes: 'Explicitly counter Lamarckian phrasing: mutations arise randomly, NOT "because organisms needed them"; selection filters survival and reproduction.',
      assessment: [
        { q: 'Which statement accurately describes how natural selection works?', choices: ['Individuals intentionally edit their DNA to evade predators', 'Every organism passes acquired scars to offspring', 'Individuals with heritable traits better suited to current conditions survive and reproduce more, shifting population frequencies', 'Evolution occurs inside one individual within a week'], a: 2, exp: 'Natural selection acts on existing heritable variation through differential reproductive success.' },
        { q: 'Why does a population with zero genetic variation face high extinction risk when climate or habitat shifts suddenly?', choices: ['No individuals possess alternative heritable traits suited to the new environment', 'Uniform populations cannot digest any food', 'Genetic clones live indefinitely', 'Mutations happen faster without DNA'], a: 0, exp: 'Standing genetic variation provides the raw material selection needs to adapt to change.' },
        { q: 'In a bacterial colony exposed to an antibiotic, resistant bacteria become common after several generations because:', choices: ['The antibiotic taught susceptible bacteria how to build resistance', 'Pre-existing resistant mutants survived treatment and reproduced while susceptible cells died', 'All bacteria merged into one giant cell', 'Antibiotics alter human DNA exclusively'], a: 1, exp: 'Antibiotics act as a strong selective filter favoring already-resistant variants.' },
        { q: 'In evolutionary biology, "fitness" is defined as:', choices: ['Physical muscle weight alone', 'Top running speed in every habitat', 'Total lifespan without producing offspring', 'Relative ability to survive and pass heritable genes to viable offspring'], a: 3, exp: 'Biological fitness measures reproductive contribution to future generations.' },
        { q: 'Which four elements drive evolution by natural selection?', choices: ['Potential for population growth, heritable variation, competition for limited resources, and differential reproduction', 'Random mutation with zero resource competition', 'Identical clones living with unlimited food', 'Weather changes without biological heredity'], a: 0, exp: 'Darwinian natural selection requires variation, heredity, competition, and differential reproductive success.' }
      ]
    }),
    makeSheet({
      id: 'ngss-epidemic-sir-modeling',
      title: 'Population Dynamics & SIR Epidemic Modeling',
      gradeBand: '9-12',
      domain: 'Life Science',
      ngss: 'HS-LS2-1',
      ngssTitle: 'Mathematical & Computational Models of Carrying Capacity and Population Curves',
      simKey: 'epidemic',
      simName: 'Epidemic & SIR Model Lab',
      vocabDefinitions: [
        { term: 'basic reproduction number (R₀)', def: 'The average number of secondary infections caused by one infected host in a fully susceptible population.' },
        { term: 'SIR compartments', def: 'Population groups tracked over time: Susceptible (S), Infected (I), and Recovered/Immune (R).' },
        { term: 'herd immunity threshold', def: 'The immune fraction p_c = 1 − 1/R₀ at which effective reproduction drops to 1 and outbreaks stop expanding.' },
        { term: 'exponential growth', def: 'Proportional growth in which daily increases accelerate as the active base grows larger.' }
      ],
      priorKnowledge: [
        'Why does an outbreak grow slowly for the first few days and then suddenly surge upward?',
        'What does "flattening the curve" mean mathematically for peak daily infections?'
      ],
      warmUp: {
        title: 'Simulation Warm-Up: Reading S, I, and R Curves',
        setup: 'Open Epidemic Lab with N = 1,000, R₀ = 2.5, and 1 initial case, then run to Day 60.',
        prompts: [
          'Verify that S(t) + I(t) + R(t) equals 1,000 at every point on the graph.',
          'At the exact day Infected (I) peaks, what happens to the slope of Susceptible (S)?'
        ]
      },
      activityA: {
        title: 'Activity A: Transmission Rate & Peak Infection Curve',
        setup: 'With N = 1,000 people, compare low (R₀ = 1.4), moderate (R₀ = 2.5), and high (R₀ = 4.0) transmission.',
        tableHeaders: ['R₀ Setting', 'Peak Day', 'Peak Active Infected', 'Total Ever Infected (%)'],
        tableRows: ['1 (R₀ = 1.4)', '2 (R₀ = 2.5)', '3 (R₀ = 4.0)'],
        analysis: [
          'Why does the infected curve eventually turn downward even without medication once enough people recover?',
          'How did raising R₀ change both the height and timing of the peak?'
        ]
      },
      activityB: {
        title: 'Activity B: Vaccination / Immunity Threshold Test',
        setup: 'Keep R₀ = 4.0 and test starting immunization levels of 0%, 50%, and 75% (comparing to theoretical threshold 1 − 1/R₀ = 75%).',
        tableHeaders: ['Initial Immune (%)', 'Effective R_e', 'Peak Active Cases', 'Outbreak Contained?'],
        tableRows: ['1 (0% Immune)', '2 (50% Immune)', '3 (75% Immune)'],
        analysis: [
          'Verify whether the outbreak failed to expand once initial immunity met or exceeded 1 − 1/R₀.',
          'How does reducing contact rate early lower hospital strain even when total cases are similar?'
        ]
      },
      cerPrompt: 'Write a CER public-health brief using your SIR simulation data to explain how R₀ and immunity thresholds control outbreak size and peak load.',
      teacherNotes: 'Pure quantitative modeling: herd immunity threshold p_c = 1 − 1/R₀ (so R₀ = 4 → 75%). Connects exponential growth, carrying capacity, and logistic saturation.',
      assessment: [
        { q: 'If a pathogen has R₀ = 4, what minimum fraction of the population must be immune to reach the theoretical herd-immunity threshold (1 − 1/R₀)?', choices: ['25% (0.25)', '75% (0.75)', '50% (0.50)', '10% (0.10)'], a: 1, exp: '1 − 1/4 = 3/4 = 75%, at which point effective R_e drops to 1.0.' },
        { q: 'In an SIR model, when does the number of currently active infections stop rising and begin to fall?', choices: ['When the effective reproduction number drops below 1 because fewer susceptible hosts remain', 'Only when 100% of people are sick on the exact same day', 'Automatically on Day 1 regardless of R₀', 'When recovered individuals become infinite'], a: 0, exp: 'Peak active cases occur right when new infections per day equal recoveries per day (R_e = 1).' },
        { q: 'Why does early exponential growth look slow at first and sudden later?', choices: ['The transmission equation changes randomly weekly', 'Biological populations grow strictly linearly', 'Multiplying a small base by a constant factor adds small numbers early and huge numbers once the base grows', 'Simulators accelerate their clock automatically'], a: 2, exp: 'Constant proportional growth produces accelerating absolute increases as I(t) rises.' },
        { q: 'What is the main public-health goal of lowering transmission rate ("flattening the curve")?', choices: ['Eliminating all mathematical modeling', 'Making the epidemic peak taller and narrower', 'Increasing R₀ above 10', 'Reducing peak simultaneous cases so healthcare capacity is not overwhelmed'], a: 3, exp: 'Lower transmission spreads cases over time, keeping peak demand below hospital limits.' },
        { q: 'In ecological population models, what plays a role similar to the depletion of susceptible hosts in an SIR outbreak?', choices: ['Resource depletion approaching carrying capacity (K) slowing logistic growth', 'Infinite food supply without limits', 'Zero birth rates starting on Day 0', 'Unbounded exponential growth forever'], a: 0, exp: 'Both epidemic saturation and ecological carrying capacity create negative feedback that halts exponential growth.' }
      ]
    }),
    makeSheet({
      id: 'ngss-climate-carbon-feedback',
      title: 'Greenhouse Effect, Carbon Budgets & Climate Feedbacks',
      gradeBand: '9-12',
      domain: 'Earth & Space Science',
      ngss: 'HS-ESS3-5',
      ngssTitle: 'Analyzing Geoscientific Data & Climate Model Projections',
      simKey: 'climateExplorer',
      simName: 'Climate & Carbon Explorer',
      vocabDefinitions: [
        { term: 'radiative forcing', def: 'An imbalance between incoming absorbed sunlight and outgoing infrared energy leaving Earth to space.' },
        { term: 'albedo feedback', def: 'A reinforcing loop in which melting bright ice exposes dark water/land that absorbs more solar heat.' },
        { term: 'carbon sink', def: 'A natural reservoir (such as oceans or forests) that absorbs more atmospheric CO₂ than it releases.' },
        { term: 'greenhouse gas', def: 'An atmospheric gas (CO₂, CH₄, H₂O) that transmits visible sunlight but absorbs and re-emits infrared heat.' }
      ],
      priorKnowledge: [
        'Why is Earth’s average surface temperature ~15 °C instead of −18 °C without an atmosphere?',
        'How does melting bright Arctic sea ice into dark open ocean amplify warming?'
      ],
      warmUp: {
        title: 'Simulation Warm-Up: Earth’s Radiative Budget',
        setup: 'Open Climate & Carbon Explorer at pre-industrial CO₂ (~280 ppm) and compare with 420 ppm.',
        prompts: [
          'Compare incoming shortwave solar flux versus outgoing longwave infrared flux right after raising CO₂.',
          'Observe how atmospheric temperature shifts until outgoing flux catches back up.'
        ]
      },
      activityA: {
        title: 'Activity A: Emissions Pathways & Atmospheric CO₂',
        setup: 'Compare three emissions trajectories (High Emissions, Stabilized, Rapid Net-Zero) from 2025 to 2100.',
        tableHeaders: ['Scenario', '2100 CO₂ (ppm)', '2100 Temp Anomaly (°C)', 'Sea-Level Trend'],
        tableRows: ['1 (High Emissions)', '2 (Moderate Stabilization)', '3 (Rapid Net-Zero)'],
        analysis: [
          'Why does global temperature remain elevated even after annual emissions drop to zero?',
          'Compare ocean and land carbon-sink uptake across scenarios.'
        ]
      },
      activityB: {
        title: 'Activity B: Ice-Albedo Positive Feedback Loop',
        setup: 'Toggle the Ice-Albedo Feedback setting OFF vs. ON under the Moderate Emissions scenario.',
        tableHeaders: ['Feedback Mode', 'Global Albedo', '2100 Temp Anomaly (°C)', 'Amplification Difference'],
        tableRows: ['1 (Albedo Fixed)', '2 (Ice-Albedo Feedback ON)', '3 (High Reforestation + Feedback ON)'],
        analysis: [
          'Explain step-by-step why snow/ice melt is a reinforcing (positive) feedback loop.',
          'What limits or slows Earth’s warming response over century timescales?'
        ]
      },
      cerPrompt: 'Write a CER scientific analysis using simulation projections to explain how greenhouse gas concentrations and albedo feedbacks influence 21st-century warming rates.',
      teacherNotes: 'Clarify "positive feedback" means self-reinforcing/amplifying (not "good"). Distinguish shortwave incoming solar radiation from outgoing longwave infrared absorbed by GHGs.',
      assessment: [
        { q: 'How do greenhouse gases (CO₂, CH₄, H₂O vapor) warm Earth’s lower atmosphere?', choices: ['They block 100% of visible sunlight from reaching Earth', 'They burn chemically across the upper sky', 'They transmit incoming visible sunlight but absorb and re-emit outgoing infrared radiation', 'They pull Earth closer to the Sun'], a: 2, exp: 'Greenhouse molecules absorb longwave thermal infrared emitted by Earth’s surface and re-radiate energy in all directions.' },
        { q: 'Why is Arctic sea-ice loss classified as a positive (reinforcing) climate feedback?', choices: ['Dark ocean water absorbs more sunlight than bright reflective ice, causing further warming and melt', 'Melting sea ice triggers global freezing immediately', 'Positive means beneficial for Arctic wildlife', 'Bright ice absorbs more sunlight than dark water'], a: 0, exp: 'Lower surface albedo increases absorbed solar energy, amplifying the initial warming.' },
        { q: 'What are Earth’s two major natural carbon sinks that absorb roughly half of annual human CO₂ emissions?', choices: ['The Moon and nearby asteroids', 'Oceans and terrestrial ecosystems (forests/soils)', 'Bare granite mountain peaks only', 'Reflective glass buildings'], a: 1, exp: 'Ocean dissolution and terrestrial photosynthesis absorb substantial CO₂, though sinks can weaken under stress.' },
        { q: 'Even if global CO₂ emissions drop sharply to net-zero, why does global temperature stabilize rather than immediately plunge back to 1850 levels?', choices: ['The Sun gets 10× hotter every year', 'Earth stops radiating infrared energy permanently', 'Carbon sinks vanish immediately', 'Long-lived atmospheric CO₂ and stored ocean heat dissipate slowly over centuries'], a: 3, exp: 'Cumulative atmospheric CO₂ persists for centuries, so net-zero halts further warming rather than instantly cooling.' },
        { q: 'Which energy budget condition produces global warming over time?', choices: ['Incoming absorbed solar energy exceeds outgoing infrared energy leaving Earth to space', 'Outgoing infrared exceeds incoming solar energy', 'Both radiative fluxes drop to zero', 'Earth’s solid core replaces sunlight'], a: 0, exp: 'A positive radiative imbalance adds net thermal energy to the ocean-atmosphere system.' }
      ]
    }),
    makeSheet({
      id: 'ngss-projectile-physics',
      title: 'Projectile Motion, Vectors & Newton’s Second Law',
      gradeBand: '9-12',
      domain: 'Physical Science',
      ngss: 'HS-PS2-1',
      ngssTitle: 'Analyzing Data to Support Newton’s Second Law (F = ma) & Kinematics',
      simKey: 'physics',
      simName: 'Physics Motion Lab',
      vocabDefinitions: [
        { term: 'horizontal velocity (v_x)', def: 'Sideways speed component of a projectile, which remains constant when air drag is negligible.' },
        { term: 'vertical acceleration (g)', def: 'Constant downward acceleration due to gravity (~9.8 m/s²) acting on every free-falling object.' },
        { term: 'vector decomposition', def: 'Splitting an angled launch velocity v₀ into independent horizontal (v₀ cos θ) and vertical (v₀ sin θ) parts.' },
        { term: 'range', def: 'Total horizontal distance traveled by a projectile before returning to launch elevation.' }
      ],
      priorKnowledge: [
        'If Ball A is dropped straight down from a table while Ball B is rolled horizontally off the same height at the same instant (ignoring air drag), which hits the floor first?',
        'Which launch angle maximizes horizontal range on flat ground when air resistance is negligible?'
      ],
      warmUp: {
        title: 'Simulation Warm-Up: Viewing Velocity Arrows',
        setup: 'Open Physics Motion Lab with velocity vector arrows ON, v₀ = 20 m/s, angle 45°, drag OFF.',
        prompts: [
          'Watch the horizontal arrow (v_x) versus the vertical arrow (v_y) during flight. Which arrow never changes length?',
          'Pause at the very top of the parabola. What is the length of v_y at the apex?'
        ]
      },
      activityA: {
        title: 'Activity A: Launch Angle vs. Range & Hang Time',
        setup: 'With initial speed v₀ = 20 m/s, g = 9.8 m/s², air drag OFF, fire at 30°, 45°, and 60°.',
        tableHeaders: ['Launch Angle (°)', 'Peak Height (m)', 'Time of Flight (s)', 'Horizontal Range (m)'],
        tableRows: ['1 (30°)', '2 (45°)', '3 (60°)'],
        analysis: [
          'Compare the horizontal ranges of complementary angles 30° and 60°.',
          'Explain why 60° stayed in the air longer yet landed at the same horizontal distance as 30°.'
        ]
      },
      activityB: {
        title: 'Activity B: Mass & Air Drag Test (F = ma)',
        setup: 'Test a 1 kg sphere versus a 5 kg sphere at 45° first with drag OFF, then with drag ON.',
        tableHeaders: ['Mass & Drag Mode', 'Time of Flight (s)', 'Range (m)', 'Effect of Mass'],
        tableRows: ['1 (1 kg vs 5 kg — Drag OFF)', '2 (1 kg — Drag ON)', '3 (5 kg — Drag ON)'],
        analysis: [
          'Why did mass have ZERO effect on trajectory when air drag was off (a = F_g/m = mg/m = g)?',
          'Why did the heavier sphere travel farther once air resistance was turned on?'
        ]
      },
      cerPrompt: 'Write a CER analysis using your range and hang-time data to show that horizontal and vertical motion are independent under constant gravitational acceleration.',
      teacherNotes: 'With v₀ = 20 m/s, g = 9.8 m/s²: R(45°) ≈ 40.8 m; R(30°) = R(60°) ≈ 35.3 m. With drag off, gravitational acceleration g is independent of mass.',
      assessment: [
        { q: 'Ignoring air resistance, which launch angle on level ground yields the maximum horizontal range for a given speed?', choices: ['15°', '45°', '75°', '90°'], a: 1, exp: 'R = v₀²·sin(2θ)/g reaches its maximum when sin(2θ) = 1, so θ = 45°.' },
        { q: 'At the very top (apex) of a projectile’s curved arc launched at 45°, what are its vertical velocity and vertical acceleration?', choices: ['v_y = 0 m/s, a_y = −9.8 m/s² downward', 'v_y = 0 m/s, a_y = 0 m/s²', 'v_y = max, a_y = 0 m/s²', 'Both velocity and acceleration reverse upward'], a: 0, exp: 'Vertical speed momentarily hits zero at the peak, while gravity continues accelerating the object downward at 9.8 m/s².' },
        { q: 'Ignoring air resistance, two projectiles launched at the same speed at 30° and 60° have:', choices: ['The exact same peak height', '60° landing twice as far as 30°', 'The exact same horizontal range, with 60° reaching higher and staying aloft longer', '30° staying aloft longer'], a: 2, exp: 'Complementary angles have equal sin(2θ), giving identical level-ground range.' },
        { q: 'According to Newton’s Second Law (a = F_net / m), doubling net force on a cart while keeping mass constant:', choices: ['Cuts acceleration in half', 'Leaves acceleration unchanged', 'Reverses cart mass', 'Doubles its acceleration'], a: 3, exp: 'Acceleration is directly proportional to net force for a fixed mass.' },
        { q: 'Why does a heavy bowling ball fall at the same acceleration as a golf ball in a vacuum?', choices: ['Gravitational force scales with mass (mg), so m cancels in a = mg/m = g', 'Gravity does not pull on small masses', 'Vacuums remove mass from spheres', 'Both objects have identical weight'], a: 0, exp: 'Greater gravitational pull on the heavier mass is exactly offset by its greater inertia.' }
      ]
    }),
    makeSheet({
      id: 'ngss-renewable-grid-energy',
      title: 'Renewable Power Grids, Storage & Efficiency Trade-Offs',
      gradeBand: '9-12',
      domain: 'Engineering Design',
      ngss: 'HS-PS3-3',
      ngssTitle: 'Designing Energy Conversion Devices & Evaluating Grid Constraints',
      simKey: 'renewables',
      simName: 'Renewable Energy Grid Lab',
      vocabDefinitions: [
        { term: 'capacity factor', def: 'The ratio of a power plant’s actual average output to its maximum nameplate capacity over time.' },
        { term: 'intermittency', def: 'Natural hour-to-hour variation in solar and wind output caused by daylight cycles and weather.' },
        { term: 'battery storage (MWh)', def: 'Grid-scale energy reservoirs that absorb midday surplus electricity and discharge during evening peaks.' },
        { term: 'round-trip efficiency', def: 'The fraction of stored electrical energy recovered upon discharge after unavoidable heat losses.' }
      ],
      priorKnowledge: [
        'Why can solar panels alone not meet an evening city peak load at 7:00 PM without storage or complementary generation?',
        'How does Maine’s coastal wind complement daytime solar output across seasons?'
      ],
      warmUp: {
        title: 'Simulation Warm-Up: Reading the 24-Hour Load Curve',
        setup: 'Open Renewable Energy Grid Lab and view a town’s 24-hour electricity demand curve.',
        prompts: [
          'At what two times of day does community electricity demand peak?',
          'Overlay a 100 MW solar curve. During which hours is there surplus power versus a deficit?'
        ]
      },
      activityA: {
        title: 'Activity A: Solar vs. Wind Daily Output Profiles',
        setup: 'Compare 24-hour generation curves for 100 MW Solar, 100 MW Offshore Wind, and a 50/50 Hybrid.',
        tableHeaders: ['Generation Mix', 'Midday Output (MW)', 'Evening 7 PM Output (MW)', 'Hours Demand Met (%)'],
        tableRows: ['1 (100% Solar)', '2 (100% Wind)', '3 (50% Solar + 50% Wind)'],
        analysis: [
          'Why did combining solar and wind meet more hours of evening demand than solar alone?',
          'Calculate the daily capacity factor (average MW ÷ nameplate capacity) for each source.'
        ]
      },
      activityB: {
        title: 'Activity B: Adding Battery Storage & Efficiency Reductions',
        setup: 'Add grid battery storage (MWh) and building weatherization (-15% peak load) to eliminate evening blackouts at lowest cost.',
        tableHeaders: ['Grid Portfolio', 'Blackout Hours', 'CO₂ Emissions', 'System Cost Rating'],
        tableRows: ['1 (Hybrid Only)', '2 (Hybrid + Battery Storage)', '3 (Hybrid + Storage + Efficiency)'],
        analysis: [
          'Why was reducing wasted demand via efficiency cheaper per MWh than overbuilding generation alone?',
          'Account for round-trip energy loss (~10–15% heat) when charging and discharging batteries.'
        ]
      },
      cerPrompt: 'Write a CER energy plan for a coastal New England town justifying your mix of generation, battery storage, and demand efficiency.',
      teacherNotes: 'Emphasizes real systems engineering: matching supply and demand across every hour, capacity factors, storage round-trip losses, and efficiency as the cleanest negawatt.',
      assessment: [
        { q: 'Why does pairing solar generation with wind and battery storage improve grid reliability?', choices: ['Batteries create infinite energy without charging', 'Wind only blows at solar noon', 'Diverse sources and storage cover evening and cloudy hours when solar output drops', 'Solar panels produce peak output at midnight'], a: 2, exp: 'Complementary resource timing plus stored surplus flattens intermittency gaps.' },
        { q: 'A 100 MW wind farm averages 40 MW of actual power output over a year. What is its capacity factor?', choices: ['40%', '100%', '25%', '60%'], a: 0, exp: 'Capacity factor = Average Output / Nameplate Capacity = 40 / 100 = 40%.' },
        { q: 'When a grid battery stores 100 MWh of electrical energy and returns 88 MWh later, what happened to the remaining 12 MWh?', choices: ['Destroyed completely out of existence', 'Converted into thermal energy (heat) during charging, conversion, and discharging', 'Turned into extra ocean wind', 'Vanished from the universe'], a: 1, exp: 'Second Law of Thermodynamics: real energy conversions always dissipate a fraction as heat.' },
        { q: 'Why do energy engineers often prioritize building insulation and LED retrofits before adding new power plants?', choices: ['LED bulbs generate new electricity', 'Insulation raises winter heating bills', 'Efficiency increases carbon emissions', 'Cutting peak demand lowers both generation capacity and storage needed at lower cost'], a: 3, exp: 'Reducing baseline demand shrinks the entire supply and storage infrastructure required.' },
        { q: 'What energy conversion occurs inside a wind turbine generator?', choices: ['Kinetic energy of moving air → mechanical rotation → electrical energy', 'Thermal energy → nuclear energy → visible light', 'Chemical bonds → gravitational height', 'Sound waves → magnetic mass'], a: 0, exp: 'Wind spins blades driving an electromagnetic generator that converts mechanical work into electricity.' }
      ]
    }),
    makeSheet({
      id: 'ngss-nuclear-half-life',
      title: 'Radioactive Decay, Half-Life & Radiometric Dating',
      gradeBand: '9-12',
      domain: 'Physical Science',
      ngss: 'HS-PS1-8',
      ngssTitle: 'Modeling Nuclear Processes (Fission, Fusion, Radioactive Decay)',
      simKey: 'nuclearlab',
      simName: 'Nuclear Physics Lab',
      vocabDefinitions: [
        { term: 'half-life', def: 'The fixed characteristic time required for half of the unstable parent nuclei in a sample to decay.' },
        { term: 'parent isotope', def: 'An unstable radioactive nucleus before undergoing nuclear decay.' },
        { term: 'daughter product', def: 'The resulting nucleus formed after a parent isotope emits alpha or beta radiation.' },
        { term: 'alpha / beta decay', def: 'Spontaneous nuclear emissions of a ⁴₂He nucleus (alpha) or an electron ⁰₋₁e from neutron conversion (beta).' }
      ],
      priorKnowledge: [
        'Can heating or squeezing a radioactive sample speed up its half-life? Predict and explain.',
        'If you start with 1,000 coins and remove every coin that lands heads each toss, roughly how many remain after 3 tosses?'
      ],
      warmUp: {
        title: 'Simulation Warm-Up: Stochastic Decay vs. Smooth Curve',
        setup: 'Open Nuclear Physics Lab with 20 nuclei, then repeat with 400 nuclei over 3 half-lives.',
        prompts: [
          'Can you predict which exact single nucleus will decay next?',
          'Compare how closely the 20-atom sample versus the 400-atom sample tracks the smooth ½ⁿ curve.'
        ]
      },
      activityA: {
        title: 'Activity A: Exponential Half-Life Decay Curve',
        setup: 'Start with 400 parent nuclei (Carbon-14, t₁/₂ = 5,730 years). Record parent and daughter counts after 1, 2, and 3 half-lives.',
        tableHeaders: ['Half-Lives Elapsed', 'Predicted Parent (400·½ⁿ)', 'Observed Parent', 'Observed Daughter'],
        tableRows: ['1 (1 Half-Life)', '2 (2 Half-Lives)', '3 (3 Half-Lives)'],
        analysis: [
          'Verify that Parent + Daughter total nuclei remained constant at 400.',
          'Explain why individual nucleus decay is random while large samples follow a precise exponential curve.'
        ]
      },
      activityB: {
        title: 'Activity B: Radiometric Dating & Alpha vs. Beta Equations',
        setup: 'Inspect an ancient artifact with 12.5% Carbon-14 remaining, then balance an Alpha (⁴₂He) and Beta (⁰₋₁e) nuclear decay.',
        tableHeaders: ['Nuclear Process', 'Mass Number Change (A)', 'Atomic Number Change (Z)', 'Conserved Quantity'],
        tableRows: ['1 (Alpha Decay)', '2 (Beta-Minus Decay)', '3 (Artifact with 12.5% C-14)'],
        analysis: [
          'Calculate the age of the artifact with 12.5% (1/8) of its original Carbon-14 remaining.',
          'Why is Uranium-238 (t₁/₂ = 4.5 billion yr) used for ancient rocks while Carbon-14 is used for archaeological wood?'
        ]
      },
      cerPrompt: 'Write a CER explanation demonstrating how conservation of nucleon number and constant half-life allow scientists to date rocks and organic fossils accurately.',
      teacherNotes: '12.5% = (1/2)³ = 3 half-lives → 3 × 5,730 = 17,190 years. Always check total mass number A and atomic number Z conservation across nuclear arrows.',
      assessment: [
        { q: 'A fossilized wood sample retains 25% of its original Carbon-14 (half-life = 5,730 years). How old is the sample?', choices: ['5,730 years (1 half-life)', '11,460 years (2 half-lives)', '17,190 years (3 half-lives)', '2,865 years (0.5 half-life)'], a: 1, exp: '100% → 50% (1) → 25% (2), so 2 × 5,730 = 11,460 years.' },
        { q: 'When a nucleus undergoes alpha decay (emitting ⁴₂He), how do its mass number (A) and atomic number (Z) change?', choices: ['Mass number decreases by 4; atomic number decreases by 2', 'Both increase by 2', 'Mass number stays constant; atomic number increases by 1', 'Both drop to zero'], a: 0, exp: 'An alpha particle removes 2 protons and 2 neutrons (total 4 nucleons).' },
        { q: 'In beta-minus decay, a neutron converts into a proton and emits an electron (⁰₋₁e). How does the nucleus change?', choices: ['Mass number decreases by 4', 'Atomic number decreases by 2', 'Mass number stays the same; atomic number increases by 1', 'The element stays identical'], a: 2, exp: 'Total nucleons remain constant while proton count Z increases by 1.' },
        { q: 'Why can Carbon-14 NOT be used to date a 200-million-year-old dinosaur fossil directly?', choices: ['Dinosaurs did not contain carbon', 'Half-life stops after 10,000 years', 'Carbon-14 only forms in metals', 'After ~50,000 years too little Carbon-14 remains to measure reliably'], a: 3, exp: 'Geologists date Mesozoic rock layers using long-half-life isotopes like Potassium-40 or Uranium-238.' },
        { q: 'What remains strictly conserved in every balanced nuclear reaction (fission, fusion, and decay)?', choices: ['Total nucleon (mass) number and total electric charge', 'Number of identical molecules', 'Chemical covalent bonds', 'Total liquid volume'], a: 0, exp: 'Sum of mass numbers A and sum of charges Z are identical on both sides of any nuclear equation.' }
      ]
    }),
    makeSheet({
      id: 'ngss-molecular-polarity-3d',
      title: 'Molecular Geometry, Polarity & Intermolecular Forces',
      gradeBand: '9-12',
      domain: 'Physical Science',
      ngss: 'HS-PS1-3',
      ngssTitle: 'Bulk Material Properties & Electrical Forces Between Particles',
      simKey: 'molecule',
      simName: '3D Molecule Lab',
      vocabDefinitions: [
        { term: 'electronegativity', def: 'An atom’s relative pull on shared bonding electrons inside a covalent bond.' },
        { term: 'polar covalent bond', def: 'A bond with unequal electron sharing creating partial positive (δ+) and partial negative (δ−) ends.' },
        { term: 'hydrogen bonding', def: 'An unusually strong dipole attraction when H bonded to N, O, or F attracts a neighboring lone pair.' },
        { term: 'intermolecular forces (IMFs)', def: 'Electrostatic attractions between neighboring intact molecules that govern boiling point and surface tension.' }
      ],
      priorKnowledge: [
        'Why do oil and water separate into layers instead of mixing evenly?',
        'Water (H₂O, molar mass 18 g/mol) is a liquid at room temperature, while heavier methane (CH₄, 16 g/mol) and CO₂ (44 g/mol) are gases. Why?'
      ],
      warmUp: {
        title: 'Simulation Warm-Up: Rotating 3D Electron Clouds',
        setup: 'Open 3D Molecule Lab and toggle bond dipole arrows ON for H₂O and CO₂.',
        prompts: [
          'Rotate CO₂ in 3D. In which two directions do its two C=O dipole arrows point?',
          'Rotate H₂O in 3D. Why do the two lone pairs on oxygen push the O–H bonds into a 104.5° bent angle?'
        ]
      },
      activityA: {
        title: 'Activity A: 3D Shape & Net Molecular Dipole',
        setup: 'Inspect H₂O (bent), CO₂ (linear), NH₃ (trigonal pyramidal), and CH₄ (tetrahedral).',
        tableHeaders: ['Molecule', '3D Geometry', 'Polar Bonds? (Y/N)', 'Net Molecular Polarity'],
        tableRows: ['1 (H₂O — Bent)', '2 (CO₂ — Linear)', '3 (CH₄ — Tetrahedral)'],
        analysis: [
          'Why is CO₂ a nonpolar molecule overall even though each C=O bond is polar?',
          'How do lone pairs on oxygen bend H₂O so its bond dipoles do NOT cancel?'
        ]
      },
      activityB: {
        title: 'Activity B: Intermolecular Forces & Boiling Points',
        setup: 'Compare boiling points and surface tension across CH₄ (dispersion only), H₂S (dipole-dipole), and H₂O (hydrogen bonding).',
        tableHeaders: ['Substance', 'Strongest IMF', 'Boiling Point (°C)', 'Energy Needed to Vaporize'],
        tableRows: ['1 (CH₄ — Nonpolar)', '2 (H₂S — Polar)', '3 (H₂O — H-Bonding)'],
        analysis: [
          'How does stronger attraction between neighboring molecules raise a liquid’s boiling point?',
          'Explain why water beads into droplets on a waxed surface ("like dissolves like").'
        ]
      },
      cerPrompt: 'Write a CER explanation connecting 3D molecular shape and electronegativity differences to intermolecular force strength and boiling point.',
      teacherNotes: 'Connect microscopic structure → macroscopic property: symmetry cancels dipoles in CO₂/CH₄; bent H₂O with O–H hydrogen bonding yields high boiling point and surface tension.',
      assessment: [
        { q: 'Why is carbon dioxide (O=C=O) a nonpolar molecule even though C=O bonds are polar?', choices: ['Oxygen and carbon have identical electronegativity', 'CO₂ contains ionic bonds only', 'Its linear symmetry causes the two equal opposite bond dipoles to cancel out', 'Linear molecules cannot hold valence electrons'], a: 2, exp: 'Equal bond vectors pointing 180° apart sum to zero net molecular dipole.' },
        { q: 'Which intermolecular force explains water’s unusually high boiling point (100 °C) for its small molar mass?', choices: ['Hydrogen bonding between O–H dipoles of neighboring water molecules', 'Weak London dispersion forces only', 'Metallic electron seas', 'Nuclear strong force'], a: 0, exp: 'Strong electrostatic attraction between δ+ H and δ− O lone pairs requires high thermal energy to break.' },
        { q: 'During boiling of liquid water into steam, which attractions are overcome?', choices: ['Covalent O–H bonds split into H₂ and O₂ gas', 'Intermolecular forces between neighboring H₂O molecules (covalent O–H bonds stay intact)', 'Atomic oxygen nuclei break apart', 'Electrons leave oxygen atoms permanently'], a: 1, exp: 'Phase changes separate intact molecules from one another without breaking intramolecular covalent bonds.' },
        { q: 'Why does nonpolar vegetable oil fail to dissolve in polar water?', choices: ['Oil is denser than solid iron', 'Water has zero dipole polarity', 'Oil evaporates instantly upon contact', 'Water molecules attract one another via hydrogen bonds far more strongly than they attract nonpolar oil'], a: 3, exp: 'Strong water-water attractions exclude nonpolar hydrocarbons ("like dissolves like").' },
        { q: 'In general, a molecular liquid with stronger intermolecular forces will have:', choices: ['A higher boiling point and higher surface tension', 'A lower boiling point and instant evaporation', 'Zero liquid viscosity', 'No possible liquid phase'], a: 0, exp: 'Stronger particle-particle attraction requires greater kinetic energy (higher temperature) for molecules to escape into gas.' }
      ]
    }),
    makeSheet({
      id: 'ngss-cellular-respiration-atp',
      title: 'Photosynthesis, Cellular Respiration & ATP Energy Cycling',
      gradeBand: '9-12',
      domain: 'Life Science',
      ngss: 'HS-LS1-7',
      ngssTitle: 'Modeling Cellular Respiration and Bond Energy Transfer into ATP',
      simKey: 'cellular',
      simName: 'Cellular Energy & ATP Lab',
      vocabDefinitions: [
        { term: 'ATP (adenosine triphosphate)', def: 'The universal cellular energy currency that releases energy when its terminal phosphate bond hydrolyzes.' },
        { term: 'cellular respiration', def: 'Multi-step biochemical oxidation of glucose and O₂ producing CO₂, H₂O, and ~30–32 ATP per glucose.' },
        { term: 'photosynthesis', def: 'Light-driven conversion of CO₂ and H₂O into energy-rich glucose and O₂ inside chloroplasts.' },
        { term: 'anaerobic fermentation', def: 'Low-ATP pathway (~2 ATP/glucose) allowing cells to regenerate NAD⁺ when oxygen is scarce.' }
      ],
      priorKnowledge: [
        'When a person loses body weight through aerobic exercise, where do most of the carbon atoms from burned fat actually leave the body?',
        'Why does sprinting hard cause muscles to fatigue much faster than jogging at an aerobic pace?'
      ],
      warmUp: {
        title: 'Simulation Warm-Up: Coupled Chloroplast & Mitochondrion Loop',
        setup: 'Open Cellular Energy Lab and observe the inputs/outputs between a chloroplast and mitochondrion in daylight.',
        prompts: [
          'Which two molecules exit the chloroplast and enter the mitochondrion?',
          'Switch Light Intensity to 0% (nighttime). Which organelle keeps running continuously?'
        ]
      },
      activityA: {
        title: 'Activity A: Aerobic Respiration vs. Anaerobic Fermentation',
        setup: 'Feed 10 molecules of glucose into cells under High O₂ (aerobic) versus Zero O₂ (fermentation).',
        tableHeaders: ['Oxygen Condition', 'Active Pathway', 'ATP Yield per Glucose', 'Byproducts Released'],
        tableRows: ['1 (High O₂ — Aerobic)', '2 (Low O₂ — Mixed)', '3 (Zero O₂ — Fermentation)'],
        analysis: [
          'Compare total ATP output per glucose between aerobic oxidation (~30–32 ATP) and fermentation (2 ATP).',
          'Explain why oxygen is indispensable as the final electron acceptor in the mitochondrial electron transport chain.'
        ]
      },
      activityB: {
        title: 'Activity B: Closed-Jar Plant & Snail Carbon Balance',
        setup: 'Model an aquatic Elodea plant + snail jar under Bright Light versus Total Darkness for 24 hours.',
        tableHeaders: ['Light Setting', 'Dissolved O₂ Trend', 'Dissolved CO₂ Trend', 'Net Process Dominant'],
        tableRows: ['1 (Bright Light — Plant Only)', '2 (Bright Light — Plant + Snail)', '3 (24 h Darkness — Plant + Snail)'],
        analysis: [
          'Why did dissolved CO₂ rise in the dark even in a jar containing ONLY plants?',
          'Verify that atoms of C, H, and O are strictly conserved across 6 CO₂ + 6 H₂O ⇌ C₆H₁₂O₆ + 6 O₂.'
        ]
      },
      cerPrompt: 'Write a CER biochemical explanation showing how photosynthesis stores solar energy in chemical bonds and cellular respiration transfers that energy into ATP while conserving matter.',
      teacherNotes: 'Directly counters the high-school misconception that plants only photosynthesize while animals only respire; emphasizes exhaled CO₂ as the primary mass exit of oxidized fuel.',
      assessment: [
        { q: 'Why does aerobic cellular respiration produce roughly 15 times more ATP per glucose than anaerobic fermentation?', choices: ['Fermentation destroys glucose atoms', 'Complete oxidation through the citric acid cycle and electron transport chain extracts far more bond energy', 'Anaerobic cells lack cytoplasm', 'Oxygen turns directly into ATP molecules'], a: 1, exp: 'Aerobic respiration fully oxidizes glucose to CO₂ and H₂O, driving chemiosmotic ATP synthesis (~30–32 ATP vs. 2 ATP).' },
        { q: 'What happens to dissolved CO₂ inside a sealed jar containing a green plant kept in complete darkness for 24 hours?', choices: ['CO₂ increases because the plant continues cellular respiration while photosynthesis pauses', 'CO₂ drops to zero immediately', 'O₂ doubles rapidly in the dark', 'The plant ceases all metabolism'], a: 0, exp: 'Plants respire continuously day and night, releasing CO₂ whenever photosynthesis is halted.' },
        { q: 'Which chemical equation summarizes aerobic cellular respiration?', choices: ['6 CO₂ + 6 H₂O → C₆H₁₂O₆ + 6 O₂', 'O₂ + ATP → CO₂ + glucose', 'C₆H₁₂O₆ + 6 O₂ → 6 CO₂ + 6 H₂O + ATP energy', 'C₆H₁₂O₆ → 6 C + 6 H₂O'], a: 2, exp: 'Glucose plus oxygen yields carbon dioxide, water, and usable chemical energy stored in ATP.' },
        { q: 'When marathon runners metabolize stored carbohydrates during a race, most of the carbon mass leaves their bodies as:', choices: ['Sweat droplets on their skin', 'Solid bone calcium', 'Heat photons alone', 'Exhaled carbon dioxide (CO₂) gas from the lungs'], a: 3, exp: 'Oxidized fuel carbon exits primarily as exhaled CO₂.' },
        { q: 'During cellular respiration, the energy released by breaking glucose bonds is:', choices: ['Partially captured in ATP bonds and partially dissipated as thermal energy (body heat)', '100% converted into mass', 'Destroyed once muscle fibers relax', 'Converted back into sunlight'], a: 0, exp: 'Energy transfers are never 100% efficient; ~40% is captured as ATP while the remainder warms the organism.' }
      ]
    }),
    makeSheet({
      id: 'ngss-neurobiology-brain-atlas',
      title: 'Neural Pathways, Brain Regions & Homeostatic Feedback Loops',
      gradeBand: '9-12',
      domain: 'Life Science',
      ngss: 'HS-LS1-2',
      ngssTitle: 'Modeling Hierarchical Organization & Negative Feedback in Nervous Control',
      simKey: 'brainatlas',
      simName: 'Brain & Neural Atlas Lab',
      vocabDefinitions: [
        { term: 'action potential', def: 'A rapid, all-or-none electrical impulse traveling down a neuron’s axon via ion-channel shifts.' },
        { term: 'synapse', def: 'The microscopic junction where neurotransmitters carry signals from one neuron to the next cell.' },
        { term: 'negative feedback loop', def: 'A regulatory circuit in which a response counteracts a stimulus to restore a stable internal set point.' },
        { term: 'cerebral cortex', def: 'The folded outer brain layer integrating sensory perception, language, planning, and voluntary movement.' }
      ],
      priorKnowledge: [
        'Why can your hand pull away from a hot stove slightly BEFORE your conscious brain even registers the pain?',
        'How does your brain coordinate shivering when you step outside into a Maine January wind?'
      ],
      warmUp: {
        title: 'Simulation Warm-Up: Exploring Functional Lobes',
        setup: 'Open Brain & Neural Atlas Lab and inspect the Frontal, Parietal, Occipital, Temporal lobes, Cerebellum, and Brainstem.',
        prompts: [
          'Click on the Occipital Lobe and Brainstem. Which handles vision versus automatic breathing and heart rate?',
          'Trace a sensory signal from fingertips to the somatosensory strip.'
        ]
      },
      activityA: {
        title: 'Activity A: Reflex Arc vs. Conscious Decision Latency',
        setup: 'Compare reaction time (ms) and pathway nodes for a spinal withdrawal reflex versus a visual color-choice task.',
        tableHeaders: ['Neural Task', 'Regions Activated', 'Pathway Length', 'Measured Latency (ms)'],
        tableRows: ['1 (Spinal Heat Reflex)', '2 (Simple Audio Cue Tap)', '3 (Visual Choice Reaction)'],
        analysis: [
          'Why did the spinal reflex arc finish significantly faster than the visual choice task?',
          'How do myelinated axons speed electrical conduction along long nerve fibers?'
        ]
      },
      activityB: {
        title: 'Activity B: Hypothalamus Thermoregulation Feedback Loop',
        setup: 'Expose the simulated body to 5 °C cold and 38 °C heat while tracking hypothalamic signals and effector responses.',
        tableHeaders: ['External Stimulus', 'Sensor Signal', 'Hypothalamus Command', 'Effector Outcome'],
        tableRows: ['1 (Cold Air 5 °C)', '2 (Neutral 22 °C)', '3 (Hot Air 38 °C)'],
        analysis: [
          'Explain why shivering and sweating are both examples of NEGATIVE feedback (restoring 37 °C).',
          'Predict what happens to homeostasis if neurotransmitter signaling across a key synapse is blocked.'
        ]
      },
      cerPrompt: 'Write a CER explanation describing how specialized brain regions and negative feedback loops maintain organism survival and rapid environmental responses.',
      teacherNotes: 'Connects HS-LS1-2 (hierarchical nervous systems) and HS-LS1-3 (feedback mechanisms maintaining homeostasis).',
      assessment: [
        { q: 'Why does a spinal withdrawal reflex pull your hand off a hot kettle faster than a conscious voluntary decision?', choices: ['Pain signals move faster than the speed of light', 'Sensory neurons synapse directly with spinal interneurons and motor neurons without waiting for cortical processing', 'Muscles contract without any nerve input', 'Heat pushes the arm backward physically'], a: 1, exp: 'Bypassing multi-step cortical deliberation shortens the reflex circuit and prevents tissue burns.' },
        { q: 'Which brain structure regulates automatic life-sustaining functions such as breathing rhythm and baseline heart rate?', choices: ['Brainstem (medulla and pons)', 'Occipital lobe only', 'Outer fingernails', 'Olfactory bulb exclusively'], a: 0, exp: 'The brainstem controls autonomic homeostatic rhythms.' },
        { q: 'How does a signal cross the microscopic synaptic cleft from one neuron to the next?', choices: ['Direct copper wire contact', 'Radio frequency broadcasts', 'Chemical neurotransmitters released into the cleft bind receptors on the receiving cell', 'Osmosis of solid bone'], a: 2, exp: 'An action potential triggers exocytosis of neurotransmitter vesicles across the synapse.' },
        { q: 'When core body temperature rises above 37 °C, the hypothalamus triggers vasodilation and sweating to cool the blood back toward 37 °C. This is:', choices: ['Positive amplification feedback', 'Complete nervous failure', 'Photosynthetic cooling', 'A negative feedback mechanism maintaining homeostasis'], a: 3, exp: 'Negative feedback opposes the deviation and returns the regulated variable to its set point.' },
        { q: 'Damage localized to the cerebellum most directly impairs which function?', choices: ['Smooth balance, posture, and fine motor coordination', 'Digesting starch in the stomach', 'Producing red blood cells in marrow', 'Filtering urine in nephrons'], a: 0, exp: 'The cerebellum integrates proprioceptive input to coordinate balance and precise movement.' }
      ]
    }),
    makeSheet({
      id: 'ngss-semiconductor-diodes',
      title: 'Semiconductors, Doping & p-n Junction Diodes',
      gradeBand: '9-12',
      domain: 'Physical Science',
      ngss: 'HS-PS2-6',
      ngssTitle: 'Communicating Why Molecular-Level Structure Determines Material Electrical Function',
      simKey: 'semiconductor',
      simName: 'Semiconductor & Diode Lab',
      vocabDefinitions: [
        { term: 'semiconductor', def: 'A crystalline material (such as silicon) whose electrical conductivity sits between conductors and insulators and can be tuned.' },
        { term: 'doping', def: 'Adding trace impurity atoms (e.g., phosphorus for n-type, boron for p-type) to supply free electrons or holes.' },
        { term: 'p-n junction diode', def: 'A semiconductor boundary that conducts current readily in forward bias while blocking reverse bias.' },
        { term: 'band gap', def: 'The minimum energy required to promote an electron from the valence band into the mobile conduction band.' }
      ],
      priorKnowledge: [
        'Why do modern smartphones, solar cells, and LED bulbs rely on silicon crystals rather than pure copper or plastic?',
        'What does a one-way check valve in a water pipe have in common with an electronic diode?'
      ],
      warmUp: {
        title: 'Simulation Warm-Up: Conductor vs. Insulator vs. Silicon',
        setup: 'Open Semiconductor Lab and compare electron mobility in Copper, Pure Silicon, and Glass.',
        prompts: [
          'Compare the band gap spacing of the three materials.',
          'Add phosphorus (n-type) doping to silicon. What happens to free electron count and current?'
        ]
      },
      activityA: {
        title: 'Activity A: Forward vs. Reverse Bias Across a p-n Diode',
        setup: 'Connect a silicon p-n junction diode to a variable voltage source from −3.0 V to +2.0 V.',
        tableHeaders: ['Applied Bias (V)', 'Depletion Zone Width', 'Measured Current (mA)', 'Conducting? (Y/N)'],
        tableRows: ['1 (−2.0 V Reverse Bias)', '2 (+0.3 V Below Threshold)', '3 (+1.0 V Forward Bias)'],
        analysis: [
          'At approximately what forward threshold voltage (~0.7 V for silicon) did current rise steeply?',
          'Explain why reversing the battery widened the depletion zone and blocked current.'
        ]
      },
      activityB: {
        title: 'Activity B: Band Gap Energy & LED Color Emission',
        setup: 'Test three LED semiconductor materials (Red ~1.8 eV, Green ~2.2 eV, Blue ~3.1 eV) in forward bias.',
        tableHeaders: ['LED Material', 'Band Gap (eV)', 'Turn-On Voltage (V)', 'Emitted Photon Wavelength'],
        tableRows: ['1 (Red LED)', '2 (Green LED)', '3 (Blue LED)'],
        analysis: [
          'How does wider semiconductor band gap relate to higher emitted photon energy and shorter light wavelength?',
          'Connect atomic crystal doping directly to why diodes and transistors make digital computing possible.'
        ]
      },
      cerPrompt: 'Write a CER materials-science explanation showing how atomic doping and band-gap engineering give semiconductors one-way current control and tailored LED light colors.',
      teacherNotes: 'Connects HS-PS2-6 (atomic structure → designed material properties) to real Maine electronics/solar engineering and E = hf photon emission.',
      assessment: [
        { q: 'Why does adding trace phosphorus atoms (5 valence electrons) to pure silicon (4 valence electrons) increase conductivity?', choices: ['Phosphorus turns silicon into liquid copper', 'Each phosphorus atom contributes an extra loosely bound free electron (n-type carrier)', 'Phosphorus removes all protons from silicon', 'Doping eliminates the crystal lattice'], a: 1, exp: 'Donor impurities introduce extra mobile conduction electrons into the silicon crystal.' },
        { q: 'What happens when a silicon p-n diode is connected in REVERSE bias?', choices: ['The depletion zone widens, preventing significant current from flowing', 'Current surges to infinity immediately', 'The diode glows bright ultraviolet', 'Electrons turn into protons'], a: 0, exp: 'Reverse voltage pulls majority carriers away from the junction, blocking conduction.' },
        { q: 'Why does a blue LED require a higher forward turn-on voltage (~3 V) than a red LED (~1.8 V)?', choices: ['Blue light has lower energy than red light', 'Blue LEDs use thick wooden wires', 'Blue photons carry more energy, requiring a wider semiconductor band gap', 'Red LEDs contain no electrons'], a: 2, exp: 'Photon energy E = hc/λ matches the band gap; shorter-wavelength blue light requires a larger band gap.' },
        { q: 'In a p-type semiconductor doped with boron (3 valence electrons), mobile positive charge carriers are called:', choices: ['Protons drifting freely', 'Neutrons', 'Insulators', 'Holes (missing electron states that shift through the lattice)'], a: 3, exp: 'Acceptor atoms leave electron vacancies ("holes") that behave as mobile positive carriers.' },
        { q: 'How does the molecular-level structure of a diode enable AC-to-DC phone chargers?', choices: ['By allowing electric current to flow in one direction while blocking reverse half-cycles', 'By storing mechanical spring force', 'By lowering wall frequency to zero Hz without semiconductors', 'By boiling water inside the adapter'], a: 0, exp: 'Rectifier diodes exploit asymmetric p-n junction conduction to convert alternating current into direct current.' }
      ]
    }),
    makeSheet({
      id: 'ngss-conservation-momentum-skate',
      title: 'Mechanical Energy, Momentum & Ramp Friction',
      gradeBand: '9-12',
      domain: 'Physical Science',
      ngss: 'HS-PS2-2',
      ngssTitle: 'Mathematical Representations Supporting Conservation of Momentum & Mechanical Energy',
      simKey: 'skatelab',
      simName: 'Skate Park Physics Lab',
      vocabDefinitions: [
        { term: 'momentum (p)', def: 'The vector product of an object’s mass and velocity (p = m·v), measured in kg·m/s.' },
        { term: 'impulse (J)', def: 'Net force multiplied by contact time (J = F·Δt), equal to the resulting change in momentum (Δp).' },
        { term: 'mechanical energy', def: 'The sum of kinetic and potential energy (E_mech = KE + PE) in a moving system.' },
        { term: 'work-energy theorem', def: 'The principle that net work done by external forces equals the change in kinetic energy (W = ΔKE).' }
      ],
      priorKnowledge: [
        'If a 50 kg skater and a 100 kg skater drop from the exact same frictionless 4 m half-pipe rim, which one reaches a faster speed at the bottom?',
        'Why do skateboarders bend their knees as they land from a jump instead of locking their legs stiff?'
      ],
      warmUp: {
        title: 'Simulation Warm-Up: Half-Pipe Speed & Mass Test',
        setup: 'Open Skate Park Physics Lab with Friction = 0 and release a 60 kg skater from h = 4.0 m.',
        prompts: [
          'Record bottom speed v (compare to √(2gh) ≈ 8.85 m/s) and total mechanical energy.',
          'Double skater mass to 120 kg and drop from 4.0 m again. Did bottom SPEED change, or did TOTAL ENERGY and MOMENTUM change?'
        ]
      },
      activityA: {
        title: 'Activity A: Drop Height vs. Bottom Speed & Momentum',
        setup: 'With Friction = 0 and mass = 60 kg, drop from h = 1.0 m, 4.0 m, and 9.0 m.',
        tableHeaders: ['Drop Height h (m)', 'Initial PE (J)', 'Bottom Speed v (m/s)', 'Bottom Momentum p = mv (kg·m/s)'],
        tableRows: ['1 (h = 1.0 m)', '2 (h = 4.0 m)', '3 (h = 9.0 m)'],
        analysis: [
          'When drop height quadrupled from 1 m to 4 m, by what factor did bottom speed increase (2× or 4×)?',
          'Derive v = √(2gh) by setting mgh = ½mv² and canceling mass m.'
        ]
      },
      activityB: {
        title: 'Activity B: Friction Work & Impulse Stopping Force',
        setup: 'Turn track friction ON and compare stopping distance and average braking force across short (0.2 s) vs. cushioned (0.8 s) landings.',
        tableHeaders: ['Trial Scenario', 'Initial Momentum (kg·m/s)', 'Stopping Time Δt (s)', 'Avg Stopping Force (F = Δp/Δt)'],
        tableRows: ['1 (Stiff Landing — 0.2 s)', '2 (Bent-Knee Landing — 0.8 s)', '3 (Rough Track Friction ON)'],
        analysis: [
          'Why did quadrupling landing time Δt reduce peak impact force on the skater’s knees by 4×?',
          'Explain how rough track friction converts mechanical energy into thermal energy while conserving total energy.'
        ]
      },
      cerPrompt: 'Write a CER physics analysis explaining why bottom ramp speed is independent of mass (without drag) while momentum, kinetic energy, and landing impact force depend strongly on mass and stopping time.',
      teacherNotes: 'Connects mgh = ½mv² (v scales as √h) directly to impulse-momentum F·Δt = Δp (cushioning increases Δt to cut peak force F).',
      assessment: [
        { q: 'On a frictionless skate ramp, releasing a skater from 4× the starting height multiplies their bottom speed by:', choices: ['4×', '2× (since speed scales with √h)', '8×', '1× (no change)'], a: 1, exp: 'From mgh = ½mv², v = √(2gh), so quadrupling h multiplies v by √4 = 2.' },
        { q: 'Why does bending your knees upon landing from a jump lower the peak force on your joints?', choices: ['Extending stopping time Δt lowers average force F = Δp / Δt for the same momentum change', 'Bending knees removes your mass in midair', 'Gravity turns off during knee flexion', 'Total momentum change becomes zero'], a: 0, exp: 'Impulse J = F·Δt = Δp is fixed by landing speed and mass, so increasing Δt reduces F.' },
        { q: 'A 60 kg skater travels at 5 m/s at the bottom of a ramp. What is the skater’s momentum magnitude?', choices: ['12 kg·m/s', '65 kg·m/s', '300 kg·m/s', '750 kg·m/s'], a: 2, exp: 'Momentum p = m × v = 60 kg × 5 m/s = 300 kg·m/s.' },
        { q: 'Ignoring air resistance and friction, a 40 kg skater and an 80 kg skater drop from the same 5 m ledge. At the bottom:', choices: ['The 80 kg skater moves twice as fast', 'The 40 kg skater moves twice as fast', 'Both have identical kinetic energy and momentum', 'Both reach the same speed, while the 80 kg skater has twice the kinetic energy and twice the momentum'], a: 3, exp: 'v = √(2gh) is mass-independent, while KE = ½mv² and p = mv scale linearly with mass.' },
        { q: 'In a closed, isolated collision between two ice skaters pushing apart from rest, total system momentum after the push equals:', choices: ['Zero (equal magnitudes in opposite directions cancel)', 'Infinity', 'Only the heavier skater’s momentum', 'Double the starting momentum'], a: 0, exp: 'Conservation of linear momentum: p_initial = 0 = m₁v₁ + m₂v₂.' }
      ]
    }),
    makeSheet({
      id: 'ngss-stellar-lifecycles-hr',
      title: 'Star Lifecycles, Nuclear Fusion & the H-R Diagram',
      gradeBand: '9-12',
      domain: 'Earth & Space Science',
      ngss: 'HS-ESS1-1',
      ngssTitle: 'Modeling the Sun’s Life Span and Nuclear Fusion Energy Release Across Stellar Evolution',
      simKey: 'astronomy',
      simName: 'Astronomy & Stellar Lab',
      vocabDefinitions: [
        { term: 'nuclear fusion', def: 'The core process combining light hydrogen nuclei into helium, converting tiny mass differences into radiant energy (E = mc²).' },
        { term: 'H-R diagram', def: 'A scatter plot of stellar luminosity versus surface temperature organizing stars into Main Sequence, Giants, and Dwarfs.' },
        { term: 'main sequence', def: 'The long stable phase of a star’s life during which core hydrogen fusion balances inward gravity.' },
        { term: 'supernova', def: 'The catastrophic explosion of a high-mass star (>8 solar masses) that forges and disperses heavy elements into space.' }
      ],
      priorKnowledge: [
        'Why do the hottest blue stars on the H-R diagram burn out in just millions of years while smaller red dwarfs shine for trillions?',
        'Where did the iron in human blood and the oxygen we breathe originally form?'
      ],
      warmUp: {
        title: 'Simulation Warm-Up: Reading the H-R Diagram Axes',
        setup: 'Open Astronomy Lab and locate our Sun (1 solar luminosity, ~5,800 K) on the H-R diagram.',
        prompts: [
          'Notice the horizontal temperature axis runs hot-left to cool-right. Which color corresponds to the hottest stars?',
          'Compare the luminosity of a red supergiant (Betelgeuse) with a hot white dwarf.'
        ]
      },
      activityA: {
        title: 'Activity A: Stellar Mass vs. Main-Sequence Lifespan',
        setup: 'Simulate three stars from birth to remnant: 0.5 M☉ (Red Dwarf), 1.0 M☉ (Sun-like), and 15 M☉ (Blue Supergiant).',
        tableHeaders: ['Initial Mass (M☉)', 'Surface Temp & Color', 'Main-Sequence Lifespan', 'Final Remnant'],
        tableRows: ['1 (0.5 M☉ Red Dwarf)', '2 (1.0 M☉ Sun-Like)', '3 (15 M☉ Massive Star)'],
        analysis: [
          'Why do 15 M☉ stars have far SHORTER lifespans even though they begin with 15× more hydrogen fuel?',
          'What happens to a Sun-like star’s outer layers once core hydrogen fusion runs out?'
        ]
      },
      activityB: {
        title: 'Activity B: Nucleosynthesis of Elements',
        setup: 'Inspect core fusion stages inside a 1 M☉ star versus a 15 M☉ star up to iron (Fe) and supernova detonation.',
        tableHeaders: ['Stellar Stage', 'Primary Fusion Fuel → Product', 'Core Temp Needed', 'Elements Dispersed to Space'],
        tableRows: ['1 (Main Sequence Core)', '2 (Red Giant Shell/Core)', '3 (Massive Star Supernova)'],
        analysis: [
          'Why does nuclear fusion stop releasing net energy once a massive star’s core turns to iron?',
          'Explain how supernovae seed future planetary systems with heavy elements like gold and uranium.'
        ]
      },
      cerPrompt: 'Write a CER astrophysical explanation demonstrating how a star’s initial mass controls its fusion rate, H-R trajectory, lifespan, and element production.',
      teacherNotes: 'Connects HS-ESS1-1 (Sun’s ~10-billion-year lifespan and fusion) and HS-ESS1-3 (stellar nucleosynthesis of elements heavier than helium).',
      assessment: [
        { q: 'What energy source powers our Sun and keeps it balanced against gravitational collapse during its ~10-billion-year Main Sequence phase?', choices: ['Burning chemical coal inside the photosphere', 'Nuclear fusion of hydrogen nuclei into helium in the core', 'Tidal friction from Jupiter', 'Radioactive fission of uranium crust'], a: 1, exp: 'Core hydrogen fusion releases immense outward radiation pressure matching inward gravity.' },
        { q: 'Why do high-mass blue stars live far shorter lives than low-mass red dwarfs?', choices: ['Immense core pressure drives nuclear fusion thousands of times faster, exhausting fuel rapidly', 'Blue stars contain zero hydrogen', 'Red dwarfs never perform fusion', 'Supergiants collide with planets immediately'], a: 0, exp: 'Luminosity scales steeply with mass (~M³·⁵), so massive stars burn through their fuel supply rapidly.' },
        { q: 'On an H-R diagram, where are cool, extremely luminous red supergiants located?', choices: ['Bottom left corner', 'Bottom right corner', 'Upper right corner (low temperature, huge radius and luminosity)', 'Dead center of the white dwarf track'], a: 2, exp: 'Red supergiants have cool red surfaces (~3,500 K) yet enormous surface area, giving high luminosity.' },
        { q: 'What ultimate remnant will our 1-solar-mass Sun leave behind after its Red Giant and planetary nebula phases?', choices: ['A black hole after a supernova', 'A neutron pulsar', 'A Jupiter-sized gas planet', 'A dense, slowly cooling Earth-sized white dwarf'], a: 3, exp: 'Low- and medium-mass stars (<8 M☉) shed outer shells and leave a carbon-oxygen white dwarf.' },
        { q: 'Where were elements heavier than iron (such as gold and uranium) primarily synthesized?', choices: ['Extreme high-energy events like core-collapse supernovae and neutron-star mergers', 'Inside Earth’s oceans via evaporation', 'Inside low-mass red dwarfs', 'During ordinary candle combustion'], a: 0, exp: 'Fusing beyond iron absorbs energy, so heaviest elements form via rapid neutron capture in cataclysmic stellar events.' }
      ]
    }),
    makeSheet({
      id: 'ngss-aerodynamics-flight-design',
      title: 'Aerodynamic Lift, Drag & Wing Design Optimization',
      gradeBand: '9-12',
      domain: 'Engineering Design',
      ngss: 'HS-ETS1-2',
      ngssTitle: 'Breaking Down Complex Engineering Problems & Optimizing Performance Trade-Offs',
      simKey: 'flightsim',
      simName: 'Flight & Aerodynamics Lab',
      vocabDefinitions: [
        { term: 'angle of attack', def: 'The tilt angle between a wing’s chord line and the oncoming airflow direction.' },
        { term: 'lift-to-drag ratio (L/D)', def: 'A dimensionless measure of aerodynamic efficiency comparing upward lift force to opposing drag force.' },
        { term: 'aerodynamic stall', def: 'A sudden drop in lift when angle of attack becomes too steep and airflow separates turbulently from the upper wing.' },
        { term: 'wing loading', def: 'Aircraft weight divided by total wing surface area, affecting takeoff speed and maneuverability.' }
      ],
      priorKnowledge: [
        'Why do long-range gliders have long, slender wings while agile stunt planes have shorter, stubbier wings?',
        'What happens if a pilot pitches an aircraft’s nose too steeply upward at low airspeed?'
      ],
      warmUp: {
        title: 'Simulation Warm-Up: Balancing the Four Forces of Flight',
        setup: 'Open Flight & Aerodynamics Lab and achieve level cruise flight at steady altitude.',
        prompts: [
          'In steady level flight, compare Lift vs. Weight and Thrust vs. Drag.',
          'Increase Angle of Attack from 2° to 8°. Watch both Lift and Drag gauges simultaneously.'
        ]
      },
      activityA: {
        title: 'Activity A: Angle of Attack vs. Lift, Drag & Stall Point',
        setup: 'At constant airspeed, test wing angles of attack of 4°, 10°, and 18° while logging L/D ratio and airflow separation.',
        tableHeaders: ['Angle of Attack (°)', 'Lift Force (kN)', 'Drag Force (kN)', 'L/D Ratio & Flow State'],
        tableRows: ['1 (4° — Cruise)', '2 (10° — High Lift)', '3 (18° — Past Stall)'],
        analysis: [
          'At which angle of attack did the wing achieve peak aerodynamic efficiency (highest L/D)?',
          'Explain why Lift collapsed abruptly at 18° even though angle increased.'
        ]
      },
      activityB: {
        title: 'Activity B: Designing a Regional Electric Commuter Wing',
        setup: 'Optimize wing aspect ratio and airspeed to carry a target payload across a 200 km Maine coastal route with minimum battery energy.',
        tableHeaders: ['Wing Prototype', 'Cruise L/D', 'Stall Speed (kt)', 'Mission Energy Used (kWh)'],
        tableRows: ['1 (Short Stubby Wing)', '2 (High-Aspect Glider Wing)', '3 (Balanced Commuter Wing)'],
        analysis: [
          'How did reducing induced drag with higher aspect ratio lower total mission energy?',
          'Identify one structural or runway-hangar constraint that prevents making wings infinitely long.'
        ]
      },
      cerPrompt: 'Write a CER design justification recommending your wing geometry and cruise angle of attack for an electric regional aircraft serving Maine islands.',
      teacherNotes: 'Connects HS-ETS1-2 systems decomposition (lift, drag, stall margin, battery energy, wingspan limits) to Newtonian airflow deflection and Bernoulli pressure differentials.',
      assessment: [
        { q: 'During steady, level flight at constant airspeed, which force balance holds?', choices: ['Lift > Weight and Thrust = 0', 'Lift equals Weight, and Thrust equals Drag', 'Drag is twice Thrust', 'Weight drops to zero above clouds'], a: 1, exp: 'Constant velocity requires zero net vertical force (L = W) and zero net horizontal force (T = D).' },
        { q: 'What causes an aerodynamic wing stall?', choices: ['Exceeding the critical angle of attack so smooth airflow separates from the upper wing surface', 'Turning off cabin interior lights', 'Flying at 0° angle at high speed', 'Using lightweight aluminum ribs'], a: 0, exp: 'Flow separation collapses upper-surface suction and sharply reduces lift while spiking drag.' },
        { q: 'How does aerodynamic drag force change if you double an aircraft’s airspeed (holding air density and shape constant)?', choices: ['Drag stays identical', 'Drag cuts in half', 'Drag increases by roughly 4× (proportional to v²)', 'Drag drops to zero'], a: 2, exp: 'Parasitic drag scales with the square of velocity (F_D = ½ρv²C_D A).' },
        { q: 'Why does a higher lift-to-drag ratio (L/D) improve range for an electric commuter airplane?', choices: ['It increases aircraft weight dramatically', 'It eliminates the need for wings', 'It forces higher fuel burn every mile', 'More lift is produced per unit of drag, lowering thrust power and battery energy needed per kilometer'], a: 3, exp: 'Higher L/D directly reduces the thrust needed to sustain level flight.' },
        { q: 'Why do aircraft designers trade off very long, narrow wings against structural weight and airport gate limits?', choices: ['Engineering solutions must satisfy multiple competing constraints simultaneously rather than optimizing one metric alone', 'Long wings create zero lift', 'Airplanes never park at terminals', 'Short wings always have infinite L/D'], a: 0, exp: 'Real-world engineering balances aerodynamic efficiency with structural bending loads and operational constraints.' }
      ]
    }),
    makeSheet({
      id: 'ccss-functions-transformations',
      title: 'Linear, Quadratic & Exponential Function Transformations',
      gradeBand: '9-12',
      domain: 'Mathematics',
      ccss: 'HSF-IF.C.7',
      standardTitle: 'Graphing Functions and Identifying Key Features (Intercepts, Vertex, Asymptotes, Growth Rates)',
      simKey: 'funcgrapher',
      simName: 'Function Grapher Lab',
      vocabDefinitions: [
        { term: 'vertex form', def: 'Quadratic equation f(x) = a(x − h)² + k revealing vertex (h, k) and vertical stretch/reflection a.' },
        { term: 'asymptote', def: 'A boundary line (such as y = 0 for f(x) = 2ˣ) that a graph approaches arbitrarily closely without crossing.' },
        { term: 'rate of change', def: 'How fast output y changes per unit change in input x: constant for linear, growing for exponential.' },
        { term: 'domain & range', def: 'The complete set of valid input x-values (domain) and resulting output y-values (range) of a function.' }
      ],
      priorKnowledge: [
        'Compare f(x) = 10x + 50 and g(x) = 2ˣ. Which function starts larger at x = 1, and which grows larger by x = 10?',
        'How does replacing x with (x − 3) inside f(x) = (x − 3)² shift the parabola on a coordinate plane?'
      ],
      warmUp: {
        title: 'Simulation Warm-Up: Shifting a Parent Parabola',
        setup: 'Open Function Grapher Lab and plot y = x², then overlay y = (x − 3)² + 2.',
        prompts: [
          'Read the vertex coordinates of both curves. Which direction did (x − 3) shift the graph?',
          'Change the leading coefficient to a = −1. What happened to the opening direction and maximum/minimum?'
        ]
      },
      activityA: {
        title: 'Activity A: Parameter Effects on Vertex & Intercepts',
        setup: 'Graph three transformations of f(x) = x²: (1) g(x) = 2(x − 1)² − 8, (2) h(x) = −(x + 2)² + 4, and (3) p(x) = 0.5x² + 3.',
        tableHeaders: ['Function', 'Vertex (h, k)', 'x-Intercepts (Zeros)', 'Range'],
        tableRows: ['1 (g(x) = 2(x−1)² − 8)', '2 (h(x) = −(x+2)² + 4)', '3 (p(x) = 0.5x² + 3)'],
        analysis: [
          'Why does p(x) = 0.5x² + 3 have ZERO real x-intercepts?',
          'How do the signs of a and k together tell you immediately whether a parabola crosses the x-axis?'
        ]
      },
      activityB: {
        title: 'Activity B: Linear vs. Quadratic vs. Exponential Long-Run Growth',
        setup: 'Plot y = 5x + 10, y = x², and y = 1.5ˣ over x ∈ [0, 15] and record outputs at x = 2, x = 8, and x = 14.',
        tableHeaders: ['Function Family', 'Value at x = 2', 'Value at x = 8', 'Value at x = 14'],
        tableRows: ['1 (Linear: 5x + 10)', '2 (Quadratic: x²)', '3 (Exponential: 1.5ˣ)'],
        analysis: [
          'Why does any exponential growth function bˣ (with b > 1) eventually overtake every linear and quadratic function?',
          'Identify the horizontal asymptote and y-intercept of y = 3·(0.5)ˣ + 2.'
        ]
      },
      cerPrompt: 'Write a CER mathematical comparison explaining how equation parameters (a, h, k, b) predict vertex, intercepts, asymptotes, and long-run dominance across function families.',
      teacherNotes: 'Connects HSF-IF.C.7, HSF-BF.B.3 (transformations), and HSF-LE.A.3 (exponential dominance over polynomials).',
      assessment: [
        { q: 'What are the vertex and opening direction of f(x) = −3(x − 4)² + 7?', choices: ['Vertex (−4, 7), opens upward', 'Vertex (4, 7), opens downward (maximum at y = 7)', 'Vertex (4, −7), opens downward', 'Vertex (−3, 7), opens upward'], a: 1, exp: 'In a(x − h)² + k, h = 4, k = 7, and a = −3 < 0 opens downward.' },
        { q: 'What is the horizontal asymptote of the exponential decay function g(x) = 5·(0.5)ˣ + 3?', choices: ['y = 3', 'y = 5', 'y = 0', 'x = 3'], a: 0, exp: 'As x → ∞, 5·(0.5)ˣ → 0, so g(x) approaches y = 3 from above.' },
        { q: 'How does the graph of y = f(x + 5) − 2 compare to the parent graph y = f(x)?', choices: ['Shifted 5 units right and 2 units up', 'Shifted 5 units right and 2 units down', 'Shifted 5 units left and 2 units down', 'Reflected across the y-axis'], a: 2, exp: 'Adding +5 inside shifts left 5; subtracting 2 outside shifts down 2.' },
        { q: 'For sufficiently large positive x, which function eventually produces the largest values?', choices: ['f(x) = 100x + 5,000', 'g(x) = 10x²', 'h(x) = 500x', 'm(x) = 1.2ˣ'], a: 3, exp: 'Any exponential growth with base b > 1 eventually surpasses every linear and quadratic function.' },
        { q: 'What are the x-intercepts (zeros) of y = (x − 3)(x + 5)?', choices: ['x = 3 and x = −5', 'x = −3 and x = 5', 'x = 0 and x = −15', 'x = 3 and x = 5'], a: 0, exp: 'Setting each factor to zero yields x − 3 = 0 (x = 3) and x + 5 = 0 (x = −5).' }
      ]
    }),
    makeSheet({
      id: 'ccss-algebra-systems-cas',
      title: 'Solving Systems of Linear Equations & Break-Even Analysis',
      gradeBand: '9-12',
      domain: 'Mathematics',
      ccss: 'HSA-REI.C.6',
      standardTitle: 'Solving Systems of Linear Equations Exactly (Algebraically) and Graphically',
      simKey: 'algebracas',
      simName: 'Algebra CAS & Systems Lab',
      vocabDefinitions: [
        { term: 'system of equations', def: 'Two or more equations sharing the same variables whose solution satisfies all equations simultaneously.' },
        { term: 'substitution / elimination', def: 'Exact algebraic methods that combine equations to isolate one variable without graphing round-off error.' },
        { term: 'break-even point', def: 'The intersection (x, y) where total revenue equals total cost, yielding zero net profit or loss.' },
        { term: 'inconsistent system', def: 'A system of parallel lines with equal slopes and different intercepts that has zero solutions.' }
      ],
      priorKnowledge: [
        'Geometrically, what does the exact intersection point of two lines on a coordinate plane represent?',
        'How can you tell from slope-intercept form alone whether two linear equations have 1 solution, 0 solutions, or infinitely many solutions?'
      ],
      warmUp: {
        title: 'Simulation Warm-Up: Checking a Solution Point',
        setup: 'Open Algebra CAS Lab and enter y = 2x + 1 and y = −x + 7.',
        prompts: [
          'Find the graphical intersection (x, y) and plug both numbers back into BOTH equations to verify.',
          'Change the second equation to y = 2x + 5. Why did the intersection disappear?'
        ]
      },
      activityA: {
        title: 'Activity A: Comparing Substitution, Elimination & Graph',
        setup: 'Solve three systems step-by-step in CAS Lab and classify each solution type.',
        tableHeaders: ['System of Equations', 'Method Used', 'Exact Solution (x, y)', 'Geometric Meaning'],
        tableRows: ['1 (y = 3x − 2; 2x + y = 13)', '2 (2x + 3y = 12; 4x − 3y = 6)', '3 (y = 2x + 1; 4x − 2y = 6)'],
        analysis: [
          'Why was elimination faster than substitution for System 2 (opposite +3y and −3y terms)?',
          'In System 3, what false algebraic statement (e.g., 0 = 8) signals parallel lines with no solution?'
        ]
      },
      activityB: {
        title: 'Activity B: Maine Screen-Printing Club Break-Even Model',
        setup: 'A student robotics club pays $180 setup + $6 per hoodie (C = 6x + 180) and sells hoodies for $18 each (R = 18x).',
        tableHeaders: ['Quantity (x hoodies)', 'Total Cost C(x)', 'Total Revenue R(x)', 'Net Profit (R − C)'],
        tableRows: ['1 (x = 10 Hoodies)', '2 (Break-Even Quantity)', '3 (x = 30 Hoodies)'],
        analysis: [
          'Solve 18x = 6x + 180 algebraically to verify the exact break-even point.',
          'How would raising the price to $21 per hoodie shift the break-even quantity?'
        ]
      },
      cerPrompt: 'Write a CER business & algebraic brief advising the robotics club on its break-even point and comparing graphical estimation with exact algebraic solving.',
      teacherNotes: 'Connects HSA-REI.C.6 exact algebraic solving to real break-even modeling and teaches classifying unique, none (parallel), and infinite (coincident) solution sets.',
      assessment: [
        { q: 'What is the exact solution (x, y) to the system: y = 3x − 2 and 2x + y = 13?', choices: ['(2, 4)', '(3, 7)', '(5, 3)', '(4, 10)'], a: 1, exp: 'Substituting 3x − 2 into 2x + (3x − 2) = 13 gives 5x = 15 → x = 3, y = 3(3) − 2 = 7.' },
        { q: 'How many solutions does the system y = 4x + 2 and y = 4x − 5 have?', choices: ['Zero solutions (parallel lines with equal slopes and different y-intercepts)', 'Exactly one solution at (4, 2)', 'Exactly two solutions', 'Infinitely many solutions'], a: 0, exp: 'Lines with identical slope m = 4 and distinct y-intercepts never intersect.' },
        { q: 'A club’s cost is C = 6x + 180 and revenue is R = 18x. How many items x must be sold to break even?', choices: ['10 items', '30 items', '15 items', '18 items'], a: 2, exp: '18x = 6x + 180 → 12x = 180 → x = 15 items.' },
        { q: 'When solving 2x + 3y = 12 and 4x − 3y = 6 by adding the two equations together, what single-variable equation results?', choices: ['6x + 6y = 18', '2x = 6', '6y = 18', '6x = 18 (giving x = 3, y = 2)'], a: 3, exp: 'Opposite coefficients +3y and −3y sum to 0, leaving 6x = 18 → x = 3, y = 2.' },
        { q: 'When does a system of two linear equations have infinitely many solutions?', choices: ['When both equations represent the exact same line (identical slope and y-intercept)', 'When the two lines are perpendicular', 'When both slopes equal zero at different heights', 'Whenever x and y are negative'], a: 0, exp: 'Coincident lines overlap at every single point along the line.' }
      ]
    }),
    makeSheet({
      id: 'ccss-statistics-distributions',
      title: 'Distributions, Standard Deviation & Outlier Robustness',
      gradeBand: '9-12',
      domain: 'Mathematics',
      ccss: 'HSS-ID.A.2',
      standardTitle: 'Using Statistics Appropriate to Shape to Compare Center (Median/Mean) and Spread (IQR/SD)',
      simKey: 'statslab',
      simName: 'Statistics & Distributions Lab',
      vocabDefinitions: [
        { term: 'standard deviation (SD)', def: 'A measure of spread quantifying typical distance of data points from the sample mean.' },
        { term: 'interquartile range (IQR)', def: 'The spread of the middle 50% of ordered data (Q₃ − Q₁), resistant to extreme outliers.' },
        { term: 'skewed distribution', def: 'An asymmetric dataset with a long tail pulling the mean away from the median.' },
        { term: 'resistant statistic', def: 'A summary measure (median, IQR) that changes very little when an extreme outlier is added.' }
      ],
      priorKnowledge: [
        'If nine houses on a Portland street cost around $400K and one oceanfront mansion costs $4 million, does the MEAN or MEDIAN better represent a typical home price?',
        'Can two datasets have the exact same mean of 80 yet look completely different on a dot plot?'
      ],
      warmUp: {
        title: 'Simulation Warm-Up: Pulling One Outlier Dot',
        setup: 'Open Statistics Lab with a symmetric dataset centered at 50 and drag just ONE point up to 150.',
        prompts: [
          'Watch the Mean, Median, Standard Deviation, and IQR readouts simultaneously as you drag that single point.',
          'Which two statistics barely moved, and which two jumped dramatically?'
        ]
      },
      activityA: {
        title: 'Activity A: Symmetric vs. Right-Skewed Data Comparison',
        setup: 'Compare Class A scores (symmetric: 72, 76, 78, 80, 80, 82, 84, 88) vs. Class B commute times (skewed: 5, 8, 10, 12, 14, 15, 18, 78 min).',
        tableHeaders: ['Dataset', 'Shape', 'Mean & SD', 'Median & IQR'],
        tableRows: ['1 (Class A — Symmetric)', '2 (Class B — Right-Skewed)', '3 (Class B with Outlier Removed)'],
        analysis: [
          'For right-skewed Class B, why was the mean notably larger than the median?',
          'Which pair of statistics (Mean/SD vs. Median/IQR) is most appropriate for Class A vs. Class B?'
        ]
      },
      activityB: {
        title: 'Activity B: Equal Mean, Different Consistency',
        setup: 'Compare two Maine weather buoys with identical mean summer water temp (16 °C) but SD = 0.8 °C vs. SD = 3.5 °C.',
        tableHeaders: ['Buoy Site', 'Mean Temp (°C)', 'Standard Deviation (°C)', 'Range Within ±1 SD'],
        tableRows: ['1 (Deep Offshore Buoy)', '2 (Shallow Harbor Buoy)', '3 (Combine Both Sites)'],
        analysis: [
          'What does a smaller standard deviation tell marine biologists about offshore thermal stability?',
          'Use the 1.5 × IQR rule to check whether 78 minutes in Class B qualifies as a statistical outlier.'
        ]
      },
      cerPrompt: 'Write a CER statistical report explaining how distribution shape dictates whether to report Mean + SD or Median + IQR when comparing two real-world groups.',
      teacherNotes: 'Core HSS-ID.A.2/A.3 mastery: symmetric bell-shaped → Mean & SD; skewed or outlier-heavy → Median & IQR (resistant).',
      assessment: [
        { q: 'Which pair of summary statistics is MOST resistant to a single extreme high outlier in a skewed dataset?', choices: ['Mean and standard deviation', 'Median and interquartile range (IQR)', 'Mean and total range', 'Sum and variance'], a: 1, exp: 'Median and IQR depend on positional ranks (middle 50%), not extreme tail magnitudes.' },
        { q: 'In a strongly right-skewed income distribution (long high-value tail), how do the mean and median compare?', choices: ['The mean is pulled higher than the median', 'The mean is always smaller than the median', 'Mean and median are always identical', 'Neither can be calculated'], a: 0, exp: 'High tail values inflate the arithmetic mean while leaving the middle-ranked median anchored.' },
        { q: 'Two basketball players both average 14 points per game. Player A has SD = 1.5 points; Player B has SD = 6.8 points. Which statement is supported?', choices: ['Player B scores more total points every season', 'Player A never scores above 14', 'Player A’s game-to-game scoring is much more consistent around 14 points', 'Player B has zero variability'], a: 2, exp: 'Lower standard deviation indicates data points cluster more tightly around the mean.' },
        { q: 'For the ordered dataset {4, 6, 8, 10, 12, 14, 16}, what happens to the MEDIAN if 16 is replaced by 160?', choices: ['The median jumps from 10 to 31', 'The median doubles to 20', 'The median drops to 8', 'The median stays exactly 10'], a: 3, exp: 'The 4th (middle) ordered value remains 10 regardless of how large the maximum value becomes.' },
        { q: 'When is Mean + Standard Deviation the best summary pair for a dataset?', choices: ['When the distribution is roughly symmetric with no severe outliers', 'Only when all numbers are negative', 'When two extreme outliers dominate one tail', 'Whenever sample size is 1'], a: 0, exp: 'Symmetric unimodal distributions are accurately described by mean (center) and SD (spread).' }
      ]
    }),
    makeSheet({
      id: 'ccss-calculus-rates-change',
      title: 'Average vs. Instantaneous Rates of Change & Tangent Slopes',
      gradeBand: '9-12',
      domain: 'Mathematics',
      ccss: 'HSF-IF.B.6',
      standardTitle: 'Calculating Average Rate of Change Over Intervals and Approaching Instantaneous Slope',
      simKey: 'calculus',
      simName: 'Calculus & Rates of Change Lab',
      vocabDefinitions: [
        { term: 'average rate of change', def: 'The slope of the secant line connecting two curve points: [f(b) − f(a)] / (b − a).' },
        { term: 'secant line', def: 'A straight line cutting across a curve through two distinct points (a, f(a)) and (b, f(b)).' },
        { term: 'tangent line', def: 'The limiting line touching a smooth curve at a single point whose slope equals the instantaneous rate of change.' },
        { term: 'derivative f′(x)', def: 'The function giving the exact instantaneous slope of f(x) at every point x.' }
      ],
      priorKnowledge: [
        'If a car drives 60 miles in 1 hour, its average speed is 60 mph—does that mean the speedometer read 60 mph at every single instant?',
        'What happens visually to a secant line connecting x = 2 and x = 2 + h as the gap h shrinks from 1 to 0.1 to 0.001?'
      ],
      warmUp: {
        title: 'Simulation Warm-Up: Shrinking the Secant Interval',
        setup: 'Open Calculus Lab with f(x) = x² anchored at Point P(2, 4) and movable Point Q(2 + h, (2 + h)²).',
        prompts: [
          'Drag h from 2 down to 0.1. Watch the secant line pivot toward the curve.',
          'What integer value does the secant slope approach as h nears 0?'
        ]
      },
      activityA: {
        title: 'Activity A: Numerical Limit of Secant Slopes on f(x) = x²',
        setup: 'Record secant slope [f(2+h) − f(2)] / h for h = 1.0, h = 0.1, and h = 0.01.',
        tableHeaders: ['Interval [2, 2 + h]', 'Δy = f(2+h) − 4', 'Δx = h', 'Secant Slope Δy / Δx'],
        tableRows: ['1 (h = 1.0 → [2, 3])', '2 (h = 0.1 → [2, 2.1])', '3 (h = 0.01 → [2, 2.01])'],
        analysis: [
          'Verify algebraically why [(2+h)² − 4] / h simplifies to 4 + h, which approaches 4 as h → 0.',
          'Why can you NOT simply plug h = 0 into Δy / Δx before simplifying?'
        ]
      },
      activityB: {
        title: 'Activity B: Position, Velocity & Turning Points',
        setup: 'Model a ball tossed upward: height s(t) = −5t² + 20t (meters). Inspect tangent slopes at t = 1 s, t = 2 s, and t = 3 s.',
        tableHeaders: ['Time t (s)', 'Height s(t) (m)', 'Tangent Slope s′(t) (m/s)', 'Motion Direction'],
        tableRows: ['1 (t = 1 s)', '2 (t = 2 s — Peak)', '3 (t = 3 s)'],
        analysis: [
          'What is the tangent slope at the exact maximum height t = 2 s, and why?',
          'How does the sign of the tangent slope (+, 0, −) tell you whether a function is rising, peaking, or falling?'
        ]
      },
      cerPrompt: 'Write a CER mathematical explanation connecting secant slope over shrinking intervals to instantaneous velocity and explaining why local extrema occur where tangent slope equals zero.',
      teacherNotes: 'Bridges HSF-IF.B.6 (average rate of change) seamlessly into AP Calculus/precalculus limits and derivatives without heavy prerequisite notation.',
      assessment: [
        { q: 'For f(x) = x², what is the average rate of change over the interval [1, 4]?', choices: ['3', '5', '15', '8'], a: 1, exp: '[f(4) − f(1)] / (4 − 1) = (16 − 1) / 3 = 15 / 3 = 5.' },
        { q: 'As the interval width h shrinks closer and closer to 0, the secant line through (a, f(a)) and (a+h, f(a+h)) approaches:', choices: ['The tangent line at x = a, whose slope is the instantaneous rate of change', 'A vertical line through the origin', 'The horizontal x-axis always', 'A circle of radius a'], a: 0, exp: 'The geometric limit of secant lines as h → 0 defines the tangent line.' },
        { q: 'For a ball’s height s(t) = −5t² + 20t, what is the instantaneous velocity (tangent slope) at its peak height t = 2 s?', choices: ['20 m/s upward', '−20 m/s downward', '0 m/s (horizontal tangent at maximum)', '10 m/s'], a: 2, exp: 'At a smooth maximum, velocity transitions from positive to negative, passing through 0 m/s.' },
        { q: 'If the derivative (tangent slope) of a function is NEGATIVE on the interval (3, 7), the function on that interval is:', choices: ['Increasing steeply', 'Constant and flat', 'Undefined everywhere', 'Decreasing as x increases'], a: 3, exp: 'A negative slope indicates output y drops as input x moves to the right.' },
        { q: 'A car travels 120 miles between 1:00 PM and 3:00 PM. Which statement is mathematically certain?', choices: ['Its average speed over the 2-hour trip was 60 mph', 'Its speedometer stayed fixed at 60 mph for every single second', 'Its top speed never exceeded 60 mph', 'It never stopped at a traffic light'], a: 0, exp: 'Average rate of change is total distance ÷ total time (120 / 2 = 60 mph); instantaneous speed can vary along the trip.' }
      ]
    }),
    // =========================================================================
    // WAVE 25 FLAGSHIP MAIN-STEAM-ALIGNED NGSS & AI EXPLORATION SHEETS (4)
    // =========================================================================
    makeSheet({
      id: 'ngss-protein-folding-alphafold',
      title: 'Protein Structure & Missense Mutations (AlphaFold Explorer)',
      gradeBand: '9-12',
      domain: 'Life Science',
      ngss: 'HS-LS1-1',
      ngssTitle: 'Constructing Explanations for How DNA Sequence Determines Protein Structure and Function',
      simKey: 'alphafold',
      simName: 'AlphaFold Explorer',
      vocabDefinitions: [
        { term: 'pLDDT confidence (confianza pLDDT)', def: 'A 0–100 per-residue structural confidence score predicting how accurately a local protein region folds (≥90 very high; <50 likely disordered).' },
        { term: 'missense mutation (mutación de cambio de sentido)', def: 'A single-nucleotide DNA change that swaps one amino acid for another in a polypeptide chain.' },
        { term: 'ΔpLDDT stability shift (cambio ΔpLDDT)', def: 'The difference in local pLDDT confidence between a mutant residue neighborhood and the wild-type protein fold.' },
        { term: 'active site (sitio activo)', def: 'The three-dimensional pocket on an enzyme or binding protein whose shape and charge enable specific molecular interactions.' },
        { term: 'disordered loop (bucle desordenado)', def: 'A flexible, low-pLDDT polypeptide segment that lacks one rigid fixed shape until binding a partner.' }
      ],
      priorKnowledge: [
        'Predict: How could swapping a single amino acid inside a folded enzyme change whether it still binds its substrate?',
        'Why might a mutation on an outer flexible surface loop have a smaller structural effect than one buried inside a protein core?'
      ],
      warmUp: {
        title: 'Simulation Warm-Up: Reading the pLDDT Confidence Ribbon',
        setup: 'Open AlphaFold Explorer, load a wild-type enzyme preset (such as hemoglobin or insulin), and inspect the four pLDDT confidence bands.',
        prompts: [
          'Which secondary structures (alpha helices, beta sheets, or terminal loops) show the highest pLDDT scores (≥90)?',
          'Click one low-pLDDT region (<70). How does the Predicted Aligned Error (PAE) view describe its relative position?'
        ]
      },
      activityA: {
        title: 'Activity A: Mapping Wild-Type Fold Confidence & Domains',
        setup: 'Inspect three regions of the wild-type structure in AlphaFold Explorer: a buried hydrophobic core helix, an active-site pocket, and a surface loop.',
        tableHeaders: ['Protein Region', 'Secondary Structure', 'Mean pLDDT (0–100)', 'Predicted Structural Role'],
        tableRows: ['1 (Buried Core Helix)', '2 (Active-Site Pocket)', '3 (Surface / Terminal Loop)'],
        analysis: [
          'What pattern connects well-packed hydrogen-bonded helices/sheets to high pLDDT scores?',
          'Why is a low pLDDT score (<50) often biologically meaningful rather than simply a bad model?'
        ]
      },
      activityB: {
        title: 'Activity B: Comparing Missense Substitutions & ΔpLDDT Shifts',
        setup: 'Compare a conservative surface substitution, a charge-reversing core substitution, and an active-site missense variant using local ΔpLDDT stability readouts.',
        tableHeaders: ['Missense Variant', 'Amino Acid Property Change', 'Local ΔpLDDT Shift', 'Predicted Functional Impact'],
        tableRows: ['1 (Conservative Surface Swap)', '2 (Polar/Charged Swap in Core)', '3 (Active-Site Residue Swap)'],
        analysis: [
          'Which missense substitution caused the largest negative ΔpLDDT drop, and why did its location matter?',
          'How does a missense change in DNA trace step by step to altered 3D folding and cell phenotype?'
        ]
      },
      cerPrompt: 'Prediction → Observation → CER Rubric: Write a Claim-Evidence-Reasoning explanation of how amino acid chemistry and 3D position determine whether a missense mutation disrupts protein folding (cite pLDDT and ΔpLDDT evidence; 3/3 = clear claim, ≥2 quantitative pLDDT/ΔpLDDT comparisons, and DNA → amino acid → 3D structure → function reasoning).',
      teacherNotes: 'Connects HS-LS1-1 directly to AlphaFold Explorer pLDDT bands (≥90 very high, 70–90 confident, 50–70 low, <50 disordered) and ΔpLDDT variant stability. Emphasize that pLDDT predicts local fold confidence, not clinical diagnosis.',
      assessment: [
        { q: 'What does a per-residue pLDDT score above 90 indicate in an AlphaFold structure model?', choices: ['Very high predicted local structural confidence in backbone and side-chain geometry', 'The amino acid has been deleted from the gene', 'The region is completely unfolded in water', 'The protein cannot bind any other molecules'], a: 0, exp: 'pLDDT ≥ 90 denotes very high local confidence typical of well-ordered alpha helices and beta sheets.' },
        { q: 'Why does replacing a small nonpolar amino acid in a protein’s hydrophobic core with a large charged residue often cause a steep negative ΔpLDDT shift?', choices: ['Charged residues always lengthen the DNA chromosome', 'Steric clash and unfavorable charge burial destabilize local core packing', 'Surface water immediately freezes inside the cell', 'Peptide bonds dissolve across every chromosome'], a: 1, exp: 'Hydrophobic cores rely on tight nonpolar packing; introducing a bulky charged side chain destabilizes local folding.' },
        { q: 'A conservative missense mutation swaps leucine for isoleucine on a solvent-exposed surface loop and yields ΔpLDDT ≈ 0. What is the most reasonable structural prediction?', choices: ['The entire protein unfolds immediately', 'The DNA stops replicating across the genome', 'The overall 3D fold and function are likely largely preserved', 'The protein transforms into a carbohydrate'], a: 2, exp: 'Chemically similar substitutions on exposed loops rarely disrupt core stability or active-site geometry.' },
        { q: 'What is the correct biological sequence linking a DNA missense variant to a trait change?', choices: ['Trait → ribosome → DNA base change → amino acid', 'Protein fold → RNA removal → chromosome loss → lipid', 'Cell wall → pLDDT score → codon → sunlight', 'DNA base substitution → altered mRNA codon → swapped amino acid → altered 3D protein structure and function'], a: 3, exp: 'Central dogma: DNA encodes mRNA codons that specify amino acids, whose interactions drive 3D protein folding and function.' },
        { q: 'How should students interpret a long terminal tail with pLDDT below 50 in AlphaFold Explorer?', choices: ['As an intrinsically disordered, flexible region rather than an automatically broken protein', 'As proof that the protein does not exist in nature', 'As a guarantee that the protein causes disease', 'As a solid metallic crystal inside the nucleus'], a: 0, exp: 'Many functional proteins contain intrinsically disordered tails (<50 pLDDT) that flex to regulate binding.' }
      ]
    }),
    makeSheet({
      id: 'ngss-evolutionary-timetree',
      title: 'Tree of Life & Species Divergence (Organism ID & Time Tree)',
      gradeBand: '6-8',
      domain: 'Life Science',
      ngss: 'MS-LS4-2',
      ngssTitle: 'Applying Anatomical & Phylogenetic Evidence to Infer Evolutionary Relationships',
      simKey: 'organismid',
      simName: 'Organism ID & Time Tree Explorer',
      vocabDefinitions: [
        { term: 'clade (clado)', def: 'A branch on the Tree of Life containing a common ancestor and all of its descendants.' },
        { term: 'common ancestor (ancestro común)', def: 'An earlier species from which two or more modern lineages diverged over evolutionary time.' },
        { term: 'divergence time (tiempo de divergencia)', def: 'The estimated millions of years ago (Ma) when two lineages split, calibrated from open-citation fossil and genomic studies.' },
        { term: 'convergent evolution (evolución convergente)', def: 'When unrelated lineages independently evolve lookalike traits (such as monarch and viceroy wings) under similar pressures.' },
        { term: 'taxonomy rank (rango taxonómico)', def: 'Human-assigned nested labels (domain, kingdom, phylum, class, order, family, genus) placed onto branching clades.' }
      ],
      priorKnowledge: [
        'Predict: Are fungi (mushrooms) more closely related on the Tree of Life to plants (oak trees) or to animals (foxes)? Explain your reasoning.',
        'Why can two organisms look very similar on the outside yet belong to completely different evolutionary branches?'
      ],
      warmUp: {
        title: 'Simulation Warm-Up: Tracing Shared Branches on the Tree of Life',
        setup: 'Open Organism ID & Time Tree Explorer and expand the Life tree from Domain down through Fungi, Animalia, and Plantae.',
        prompts: [
          'Locate the shared opisthokont ancestry note linking Fungi and Animalia. How did modern evidence redraw older classifications?',
          'Compare a lookalike pair in the explorer (such as Monarch vs. Viceroy, or true vs. false morels). What key trait separates them?'
        ]
      },
      activityA: {
        title: 'Activity A: Mapping Clades & Nearest Shared Ancestors',
        setup: 'Trace three organism pairs inside Organism ID & Time Tree Explorer and record their lowest shared clade, distinguishing traits, and open-citation fossil/molecular divergence evidence.',
        tableHeaders: ['Organism Pair', 'Lowest Shared Clade', 'Key Shared Derived Trait', 'Relative Divergence (Recent / Deep)'],
        tableRows: ['1 (Agaricus vs. Amanita fungi)', '2 (Monarch vs. Viceroy butterflies)', '3 (Fungi vs. Animalia lineages)'],
        analysis: [
          'Why do organisms sharing a more recent common ancestor share more nested clades than distantly diverged groups?',
          'Explain why taxonomic ranks (such as "family" or "order") are useful conventions rather than rigid laws of nature.'
        ]
      },
      activityB: {
        title: 'Activity B: Shared Ancestry vs. Convergent Lookalikes',
        setup: 'Compare anatomical, life-cycle, and genetic evidence in the Clade & Evidence views to separate true close kinship from convergent resemblance.',
        tableHeaders: ['Comparison Case', 'Surface Similarity', 'Diagnostic Difference', 'Kinship vs. Convergence'],
        tableRows: ['1 (Monarch & Viceroy Wings)', '2 (Button Mushroom & Death Cap)', '3 (Whale Flipper & Human Hand)'],
        analysis: [
          'How do open-citation fossil strata and DNA sequence comparisons work together to estimate when two lineages split?',
          'Why does the explorer emphasize that visual resemblance alone can never prove close kinship or edibility in the wild?'
        ]
      },
      cerPrompt: 'Prediction → Observation → CER Rubric: Write a Claim-Evidence-Reasoning explanation showing how branching clades, diagnostic traits, and open-citation fossil/molecular divergence evidence reveal evolutionary relationships better than surface appearance alone (3/3 = clear claim, ≥2 cladogram/trait comparisons, and common-ancestry vs. convergence reasoning).',
      teacherNotes: 'Aligns MS-LS4-2 (grades 6–12 adaptable) with Organism ID & Time Tree Explorer. Uses open-citation paleontological and molecular-clock evidence; keeps strict safety framing that photos/lookalikes never verify wild foraging edibility.',
      assessment: [
        { q: 'On a branching phylogenetic tree, two species are MOST closely related when they:', choices: ['Share the most recent common ancestor (branch point) on the tree', 'Have the same outer wing or fur color', 'Live in the exact same backyard pond today', 'Are listed next to each other alphabetically'], a: 0, exp: 'Evolutionary closeness is determined by recency of common ancestry, not surface color or alphabet order.' },
        { q: 'Why do monarch (Danaus) and viceroy (Limenitis) butterflies share nearly identical orange-and-black wing patterns despite belonging to different genera?', choices: ['They are the exact same species changing seasonally', 'Convergent evolution and mimicry selected for similar warning colors in both lineages', 'Butterflies inherit wing colors directly from milkweed soil', 'Fungi transferred wing genes to both insects'], a: 1, exp: 'Convergent mimicry produces striking surface resemblance between distinct evolutionary lineages.' },
        { q: 'Modern genetic and fossil evidence places Fungi closer to which kingdom on the Tree of Life?', choices: ['Bacteria', 'Plantae (green plants)', 'Animalia (animals, sharing the opisthokont clade)', 'Mineral crystals'], a: 2, exp: 'Both animals and fungi belong to the opisthokont clade and share a more recent common ancestor with each other than with plants.' },
        { q: 'What two independent lines of open-citation scientific evidence do biologists combine to estimate species divergence times?', choices: ['Alphabetical genus names and photo brightness', 'Weather forecasts and daily tide charts', 'Soil pH and leaf moisture alone', 'Dated fossil calibrations and molecular DNA/protein sequence differences'], a: 3, exp: 'Paleontological fossil dates calibrate molecular-clock divergence estimates across the Tree of Life.' },
        { q: 'What does a valid monophyletic clade always include?', choices: ['One common ancestor and ALL of its evolutionary descendants', 'Only species that live on land', 'Any two species that look alike in a field guide', 'Only extinct fossil organisms'], a: 0, exp: 'By definition, a clade encompasses a single ancestral node plus every descendant lineage.' }
      ]
    }),
    makeSheet({
      id: 'iste-ai-claim-verification',
      title: 'AI Claim & Citation Verification Lab (LLM Literacy)',
      gradeBand: '9-12',
      domain: 'Engineering Design',
      iste: '1.3.b',
      standardTitle: 'AI & Media Literacy — Evaluating Accuracy, Perspective, Credibility, and Relevance of Information and AI Outputs',
      simKey: 'llm_literacy',
      simName: 'AI & LLM Literacy Lab',
      vocabDefinitions: [
        { term: 'next-token prediction (predicción del siguiente token)', def: 'How a large language model generates text by estimating the most statistically probable next word piece, rather than consulting a verified fact database.' },
        { term: 'hallucination (alucinación de IA)', def: 'A fluent, confident-sounding AI claim or fabricated citation that is unsupported or contradicted by primary sources.' },
        { term: 'primary source (fuente primaria)', def: 'Original empirical data, peer-reviewed studies, official records, or direct documents used to verify a secondary summary.' },
        { term: 'temperature (temperatura del modelo)', def: 'A sampling control that widens randomness in token selection; higher values increase creative variety and factual drift.' },
        { term: 'source grounding (anclaje en fuentes)', def: 'Supplying verified reference passages to a prompt and checking every resulting claim line-by-line against those exact passages.' }
      ],
      priorKnowledge: [
        'Predict: If an AI chatbot writes a confident paragraph with an author name, year, and journal title, does that prove the study really exists? Why or why not?',
        'What three quick steps would you take to check a surprising science or history statistic before putting it in a school report?'
      ],
      warmUp: {
        title: 'Simulation Warm-Up: Watching Next-Token Probability & Temperature',
        setup: 'Open AI & LLM Literacy Lab and test the Tokenization and Next-Token Probability views at low (0.2) versus high (1.1) temperature.',
        prompts: [
          'Observe the probability bars for the next token. Does the model look up a truth table, or sample from weighted patterns?',
          'Raise the temperature slider and generate three completions. How do word choices and factual consistency change?'
        ]
      },
      activityA: {
        title: 'Activity A: Auditing AI Claims Against Primary Sources',
        setup: 'Inspect three sample AI-generated study passages in the AI & LLM Literacy Lab Claim Audit station and verify each sentence against the paired primary source excerpt.',
        tableHeaders: ['Claim Sample', 'Tone / Fluency', 'Primary Source Match?', 'Verdict (Verified / Distorted / Fabricated)'],
        tableRows: ['1 (Source-Grounded Summary)', '2 (Numeric/Date Drift Claim)', '3 (Fabricated Journal Citation)'],
        analysis: [
          'Why did the fabricated citation look indistinguishable in grammar and tone from the verified citation?',
          'Which concrete verification check caught the distorted statistic fastest?'
        ]
      },
      activityB: {
        title: 'Activity B: AI as a Learning Scaffold vs. Unchecked Substitute',
        setup: 'Compare two classroom workflows in the UDL AI Guidance panel: using AI to brainstorm study questions you check against class notes versus copying unverified AI summaries.',
        tableHeaders: ['Workflow Pattern', 'Student Cognitive Role', 'Verification Step Used', 'Reliability Risk (Low / Med / High)'],
        tableRows: ['1 (Copy-Paste Unchecked Summary)', '2 (Outline + Primary-Source Fact Audit)', '3 (Self-Quiz Check Against Lab Data)'],
        analysis: [
          'How does grounding prompts in verified class readings reduce—but never completely eliminate—hallucination risk?',
          'Draft a two-step classroom citation checklist any student can run in under two minutes.'
        ]
      },
      cerPrompt: 'Prediction → Observation → CER Rubric: Write a Claim-Evidence-Reasoning argument explaining why probabilistic next-token generation produces fluent hallucinations and how primary-source verification protects academic integrity (3/3 = clear claim, ≥2 audit/temperature observations, and mechanism linking token sampling to verification necessity).',
      teacherNotes: 'Aligns ISTE 1.3.b (Grades 6–12 adaptable) with AI & LLM Literacy Lab. Reinforces zero-PII habits (never paste real student names or private records into external AI tools) and human-in-the-loop primary-source auditing.',
      assessment: [
        { q: 'Why can a large language model invent a realistic-looking academic citation that does not actually exist?', choices: ['It predicts statistically plausible word patterns for citations rather than verifying a live bibliography database', 'Every academic library deletes old articles every morning', 'Computers cannot store four-digit publication years', 'Citations only appear when internet speed is slow'], a: 0, exp: 'LLMs generate probable token sequences matching citation formatting even when no matching publication exists.' },
        { q: 'What typically happens to factual consistency when sampling temperature is increased to a high value?', choices: ['Every answer becomes 100% deterministic and identical', 'Lower-probability tokens are chosen more often, increasing variety and the risk of factual drift', 'The model automatically links every sentence to a verified PDF', 'Tokenization stops working completely'], a: 1, exp: 'Higher temperature flattens the token probability distribution, raising both creativity and hallucination risk.' },
        { q: 'Which verification step provides the strongest evidence that an AI-stated science statistic is accurate?', choices: ['Asking the same chatbot "Are you sure?" once', 'Checking whether the sentence has zero spelling errors', 'Locating and reading the original primary dataset or peer-reviewed study cited', 'Counting how many bold words appear in the paragraph'], a: 2, exp: 'Only independent inspection of the original primary source verifies whether a statistic or quote is real and accurately represented.' },
        { q: 'When an AI prompt is grounded in a provided primary-source reading, what must a student STILL do before citing the output?', choices: ['Skip reading the source because grounding guarantees perfection', 'Raise the temperature to maximum to add extra facts', 'Remove all citations so the paragraph looks original', 'Check every claim and number line-by-line against the source to catch subtle distortions or omissions'], a: 3, exp: 'Source grounding substantially improves accuracy, yet models can still misquote numbers or overgeneralize.' },
        { q: 'Which classroom practice best uses AI as a UDL learning scaffold rather than a substitute for thinking?', choices: ['Generating practice check questions, solving them yourself, and verifying explanations against class lab evidence', 'Turning in an unverified AI essay without checking any sources', 'Pasting classmates’ private names and grades into a public chatbot', 'Treating fluent wording as automatic proof of factual truth'], a: 0, exp: 'Ethical, effective scaffolding keeps the student doing the reasoning and source verification while protecting privacy.' }
      ]
    }),
    makeSheet({
      id: 'ngss-microbiology-antibiotics',
      title: 'Microbiology & Colony Growth Lab (Microbiology)',
      gradeBand: '6-8',
      domain: 'Life Science',
      ngss: 'MS-LS4-4',
      ngssTitle: 'Constructing Explanations for How Genetic Variations Increase Survival Under Selection',
      simKey: 'microbiology',
      simName: 'Microbiology Lab',
      vocabDefinitions: [
        { term: 'zone of inhibition (zona de inhibición)', def: 'The clear, bacteria-free ring around an antibiotic disk on an agar plate where susceptible microbes cannot grow.' },
        { term: 'experimental control (control experimental)', def: 'A baseline trial (such as a blank sterile disk with no antibiotic) showing normal colony growth for fair comparison.' },
        { term: 'antibiotic resistance (resistencia a antibióticos)', def: 'An inherited trait that lets certain bacterial cells survive and reproduce despite antibiotic exposure.' },
        { term: 'colony-forming unit (unidad formadora de colonias)', def: 'A visible cluster of genetically related bacterial cells growing from a single surviving cell on nutrient agar.' },
        { term: 'selective pressure (presión selectiva)', def: 'An environmental stressor (such as an antibiotic dose) that favors survival of variants carrying helpful traits.' }
      ],
      priorKnowledge: [
        'Predict: On an agar Petri dish coated with bacteria, what would you expect to see around a blank paper disk versus a disk soaked in an effective antibiotic?',
        'If 95% of bacteria in a dish are sensitive to an antibiotic and 5% already carry a resistance gene, what happens to the population after three rounds of exposure?'
      ],
      warmUp: {
        title: 'Simulation Warm-Up: Inspecting Sensitive vs. Resistant Colonies',
        setup: 'Open Microbiology Lab to the Petri dish view with 0 antibiotic dose (Day 0 control) and observe the baseline mix of cyan (sensitive) and crimson (resistant) colonies.',
        prompts: [
          'Record the starting percentage of resistant colonies before any antibiotic is applied.',
          'Increase antibiotic exposure from 0 to 50 and advance one round. Which colony type clears inside the diffusion zone first?'
        ]
      },
      activityA: {
        title: 'Activity A: Zone of Inhibition & Experimental Controls',
        setup: 'Compare a blank negative-control disk (0 dose), a moderate antibiotic disk (50 dose), and a high-dose disk (90 dose) across identical starting bacterial lawns.',
        tableHeaders: ['Disk Condition', 'Antibiotic Dose', 'Clear Zone Diameter (mm)', 'Surviving Colonies Inside Zone'],
        tableRows: ['1 (Blank Control Disk — 0 Dose)', '2 (Moderate Antibiotic Disk)', '3 (High-Dose Antibiotic Disk)'],
        analysis: [
          'Why is the blank 0-dose control disk essential before claiming an antibiotic inhibited bacterial growth?',
          'How did zone-of-inhibition width change as antibiotic concentration increased?'
        ]
      },
      activityB: {
        title: 'Activity B: Multi-Round Selection & Resistance Shift',
        setup: 'Run 4 consecutive growth rounds at moderate (partial) antibiotic exposure versus a full completed treatment course, tracking total live cells and percent resistant.',
        tableHeaders: ['Treatment Schedule', 'Round 1 (% Resistant)', 'Round 4 (% Resistant)', 'Total Surviving Colonies'],
        tableRows: ['1 (No Antibiotic Control)', '2 (Partial / Stopped Early)', '3 (Full Completed Course)'],
        analysis: [
          'Did the antibiotic create the resistance mutation from scratch, or select for resistant cells already present in the population?',
          'Why did stopping treatment early leave a higher proportion of resistant colonies behind?'
        ]
      },
      cerPrompt: 'Prediction → Observation → CER Rubric: Write a Claim-Evidence-Reasoning explanation of how zone-of-inhibition controls and multi-round colony counts demonstrate natural selection for antibiotic resistance (3/3 = clear claim, ≥2 quantitative zone/percent-resistant data points, and pre-existing variation + differential survival reasoning).',
      teacherNotes: 'Aligns MS-LS4-4 (grades 6–12 adaptable) with Microbiology Lab’s 3D Petri dish diffusion zone and sensitive vs. resistant colony tracking. Highlight the key misconception fix: selection acts on pre-existing variation rather than bacteria "choosing" to become resistant.',
      assessment: [
        { q: 'On a bacterial agar plate, what does a wide, clear zone of inhibition around an antibiotic disk show?', choices: ['The surrounding bacteria are sensitive to that antibiotic and could not grow in the diffusion zone', 'The paper disk turned into living bacteria', 'Bacteria grew fastest directly on top of the antibiotic', 'The agar gel evaporated completely'], a: 0, exp: 'A wide clear ring indicates that diffusing antibiotic prevented susceptible bacteria from forming colonies.' },
        { q: 'Why do microbiologists always place a blank (0-antibiotic) control disk on the same Petri dish?', choices: ['To make the dish heavier on the lab scale', 'To confirm that the paper disk itself does not stop growth and establish a normal lawn baseline', 'To create resistant mutations intentionally', 'To prevent any colonies from growing anywhere on the plate'], a: 1, exp: 'A negative control verifies that clearing around treatment disks is caused by the antibiotic, not the disk paper or agar.' },
        { q: 'When a mixed bacterial population is exposed to an antibiotic across several generations, why does the percentage of resistant bacteria rise?', choices: ['Sensitive cells voluntarily rewrite their own DNA overnight', 'Antibiotics turn into nutrients that only feed sensitive cells', 'Pre-existing resistant variants survive the selective pressure and reproduce to form a larger share of the next generation', 'All bacteria become viruses after Day 2'], a: 2, exp: 'Natural selection favors pre-existing resistant variants that survive exposure and pass resistance traits to offspring.' },
        { q: 'If resistant colonies grow right up to the edge of Disk B (0 mm zone) while Disk A produces an 18 mm clear zone, which conclusion is best supported?', choices: ['Disk B is stronger than Disk A', 'Neither disk affected any bacteria', 'Both disks have identical effectiveness', 'This bacterial strain is resistant to Disk B but still sensitive to Disk A'], a: 3, exp: 'Zero clearing around Disk B shows resistance to B, while an 18 mm zone demonstrates sensitivity to A.' },
        { q: 'Why can stopping a prescribed antibiotic course early worsen antibiotic resistance?', choices: ['Partially resistant survivors remain alive and repopulate without competition from cleared sensitive bacteria', 'Stopping early removes all bacteria immediately', 'Antibiotics work best when taken only once a month', 'Resistant bacteria disappear whenever a dose is skipped'], a: 0, exp: 'Incomplete treatment eliminates only the most sensitive cells, leaving partially or fully resistant cells to rebound.' }
      ]
    })
  ];

  // ===========================================================================
  // 6 INTERACTIVE MAINE / NGSS "STEM INVESTIGATION CASES" (Gizmos STEM Cases Parity)
  // ===========================================================================
  var STEM_CASES = [
    makeCase({
      id: 'case-casco-bay-red-tide',
      title: 'Casco Bay Water Quality & Red Tide Investigator',
      role: 'Marine Environmental Scientist',
      location: 'Casco Bay & Fore River Estuary, Portland, Maine',
      gradeBand: '6-8',
      domain: 'Life Science',
      ngss: 'MS-LS2-4',
      ngssTitle: 'Empirical Evidence for How Physical & Biological Changes Affect Marine Populations',
      simKey: 'aquaculture',
      simName: 'Aquaculture & Estuarine Water Lab',
      briefing: {
        headline: 'Emergency Shellfish Closure Along Casco Bay Clam Flats',
        phenomenon: 'Following three days of heavy June rain and a sudden 3 °C surface warming spike, shellfish harvesters near Mackworth Island report reddish-brown water blooms and elevated biotoxin alerts.',
        scenario: 'You have been called in by Maine marine resource managers as the lead Marine Environmental Scientist. Local clammers and oyster farmers need an evidence-based diagnosis of what triggered the harmful algal bloom (red tide) and which watershed action will drop bloom risk fastest.',
        missionObjective: 'Use the Aquaculture & Estuarine Water Lab to test salinity, nitrogen runoff, and water temperature, evaluate three competing hypotheses, and submit a scientific CER advisory to the Casco Bay task force.',
        keyMetrics: ['Dissolved Nitrogen (mg/L)', 'Surface Water Temp (°C)', 'Algal Bloom Density (cells/mL)', 'Dissolved Oxygen (mg/L)']
      },
      vocabDefinitions: [
        { term: 'harmful algal bloom (red tide)', def: 'Rapid population explosion of microscopic dinoflagellates (such as Alexandrium) that can produce shellfish toxins.' },
        { term: 'eutrophication', def: 'Excess nutrient enrichment (nitrogen and phosphorus runoff) triggering dense algal growth and oxygen depletion.' },
        { term: 'hypoxia', def: 'Dangerously low dissolved oxygen (< 2 mg/L) in bottom waters caused by microbes decomposing dead algae.' },
        { term: 'filter feeder', def: 'Bivalve shellfish (clams, mussels, oysters) that pump seawater through gills, accumulating plankton and toxins.' },
        { term: 'estuary', def: 'A semi-enclosed coastal bay where freshwater rivers mix with salty ocean tides.' }
      ],
      evidenceLog: {
        title: 'Evidence Log: Casco Bay Estuarine Water Trials',
        setup: 'Open Aquaculture & Estuarine Water Lab. Run four 14-day trials varying nitrogen runoff and surface temperature while monitoring algal density and dissolved oxygen.',
        tableHeaders: ['Trial Condition', 'Surface Temp (°C)', 'Nitrogen Input', 'Peak Algal Density', 'Min Dissolved O₂ (mg/L)'],
        tableRows: [
          '1 (Baseline Cool + Low Nitrogen)',
          '2 (Warm +3 °C + Low Nitrogen)',
          '3 (Cool + High Storm Runoff Nitrogen)',
          '4 (Warm +3 °C + High Runoff Nitrogen)'
        ],
        guidingQuestions: [
          'Which single trial produced the highest algal density AND steepest drop in bottom dissolved oxygen?',
          'Why did dissolved oxygen drop sharply several days AFTER the algal bloom peaked?'
        ]
      },
      hypotheses: [
        {
          id: 'H1',
          label: 'Hypothesis A — Cold Deep Upwelling Alone',
          claim: 'The red tide bloom was driven solely by cold deep-ocean water cooling the bay, regardless of rain runoff.',
          expectedIfTrue: 'Algal blooms would peak during Trial 1 (cool, low nitrogen) and shrink whenever water warmed or runoff increased.',
          supported: false,
          rationale: 'Refuted by evidence: cool, low-nitrogen baseline water maintained healthy dissolved oxygen and minimal algal growth.'
        },
        {
          id: 'H2',
          label: 'Hypothesis B — Combined Warm Surface Water + Nitrogen Runoff Synergy',
          claim: 'Warm stratified bay water combined with storm-washed nitrogen nutrients fueled explosive algal reproduction and subsequent hypoxia.',
          expectedIfTrue: 'Trial 4 (Warm + High Nitrogen) produces the highest bloom spike and lowest dissolved oxygen, exceeding either factor alone.',
          supported: true,
          rationale: 'Supported by evidence: warm surface temperatures accelerate algal division while excess nitrogen removes the limiting nutrient bottleneck.'
        },
        {
          id: 'H3',
          label: 'Hypothesis C — Oyster Filtration Created the Algae',
          claim: 'Oyster farms in Casco Bay released harmful algae directly into the water column.',
          expectedIfTrue: 'Adding filter-feeding bivalves would increase suspended plankton and turbidity.',
          supported: false,
          rationale: 'Refuted by evidence: bivalves are filter feeders that actually remove phytoplankton and clarify estuarine water (though they accumulate toxins during blooms).'
        }
      ],
      cerReport: {
        prompt: 'Write your Marine Scientist CER Advisory to Casco Bay shellfish managers explaining the cause of the red tide event and recommending watershed nitrogen reductions.',
        claimStarter: 'Based on our estuarine water trials, the Casco Bay algal bloom and oxygen drop were primarily triggered by...',
        evidenceChecklist: [
          'Cite Trial 1 vs. Trial 4 algal density measurements',
          'Cite minimum dissolved oxygen (mg/L) after bloom die-off',
          'Contrast single-factor trials (Trials 2 & 3) with combined warm + runoff (Trial 4)'
        ],
        reasoningPrompt: 'Connect nutrient limitation, photosynthetic algal growth rates, and aerobic bacterial decomposition of dead blooms to hypoxia and shellfish closures.',
        rubricNotes: 'Full credit (3/3): Accurate claim identifying warm water + nitrogen synergy; quantitative data from ≥ 2 trials; biological mechanism linking nutrient load → bloom → decomposition → hypoxia.'
      },
      teacherNotes: 'Grounded in real Gulf of Maine / Casco Bay monitoring (Maine DMR shellfish biotoxin closures & nitrogen-driven eelgrass/water-quality tracking).',
      assessment: [
        { q: 'Why do marine scientists monitor BOTH water temperature and fertilizer/stormwater nitrogen runoff in Casco Bay?', choices: ['Only ocean tides affect plankton', 'Warm surface layers and excess nitrogen work together to accelerate harmful algal blooms', 'Nitrogen freezes coastal estuaries in June', 'Temperature eliminates all nutrients'], a: 1, exp: 'Warmth raises metabolic growth rates while nitrogen removes nutrient limitation, amplifying bloom intensity.' },
        { q: 'Why does dissolved oxygen plummet several days AFTER a massive algal bloom dies off?', choices: ['Aerobic decomposers consume large amounts of dissolved oxygen while breaking down sinking dead algae', 'Dead algae turn into pure nitrogen gas', 'Fish stop swimming during summer', 'Rainwater removes oxygen from the atmosphere'], a: 0, exp: 'Microbial respiration during bloom decay strips oxygen from bottom waters, causing hypoxia.' },
        { q: 'Why are soft-shell clams and blue mussels closed to harvesting during an Alexandrium red tide event?', choices: ['Clams leave the mudflats for deep ocean', 'Shells dissolve within ten minutes', 'Filter-feeding shellfish concentrate algal biotoxins inside their edible tissues', 'Algae turn clam shells into sand'], a: 2, exp: 'Bivalves pump liters of seawater per hour, bioaccumulating paralytic shellfish toxins.' },
        { q: 'Which watershed action best reduces future human-driven eutrophication in an urban Maine estuary?', choices: ['Replacing vegetated riverbanks with black asphalt', 'Doubling lawn fertilizer before rainstorms', 'Removing all filter-feeding oysters', 'Restoring coastal rain gardens, riparian buffers, and stormwater nitrogen filtration'], a: 3, exp: 'Vegetated buffers and stormwater controls intercept nitrogen before it washes into the bay.' },
        { q: 'In a controlled lab investigation comparing Trial 1 (cool/low N) against Trial 4 (warm/high N), why must scientists also run Trials 2 and 3 (changing one variable at a time)?', choices: ['To isolate each variable’s individual contribution and test whether combining them creates a stronger synergistic effect', 'Because changing two variables together always gives zero data', 'To avoid measuring dissolved oxygen', 'Because simulations only run four times'], a: 0, exp: 'Single-variable controls distinguish individual main effects from combined interactions.' }
      ]
    }),
    makeCase({
      id: 'case-maine-moose-ecosystem',
      title: 'Maine Moose & Ecosystem Balance Analyst',
      role: 'Wildlife Biologist',
      location: 'Northern Maine Woods & Baxter Region',
      gradeBand: '6-8',
      domain: 'Life Science',
      ngss: 'MS-LS2-1',
      ngssTitle: 'Analyzing Data for Effects of Resource Availability & Biotic Stressors on Populations',
      simKey: 'ecosystem',
      simName: 'Ecosystem Dynamics Lab',
      briefing: {
        headline: 'Declining Calf Survival in Northern Maine’s Moose Herd',
        phenomenon: 'Over the past decade, Maine wildlife surveys in high-density northern forestry zones recorded high winter calf mortality alongside heavy winter tick loads and shorter snow seasons.',
        scenario: 'As a Maine Department of Inland Fisheries & Wildlife Biologist, you must model how shorter autumns/early springs, moose population density, and young browse availability interact to drive winter tick outbreaks and forest understory balance.',
        missionObjective: 'Run multi-year population scenarios in Ecosystem Dynamics Lab, test three competing wildlife hypotheses, and write a CER management briefing for Maine forest & wildlife stewards.',
        keyMetrics: ['Snow-Free Autumn Days', 'Moose Density (/sq mi)', 'Winter Tick Parasite Load', 'Calf Survival Rate (%)']
      },
      vocabDefinitions: [
        { term: 'parasitism', def: 'A symbiotic relationship in which one organism (the winter tick) feeds on and harms a host (the moose).' },
        { term: 'density-dependent factor', def: 'A population limit—such as parasites or food competition—whose impact intensifies as host crowding rises.' },
        { term: 'trophic cascade', def: 'Indirect ecological ripples across food-web levels when one species’ population rises or falls sharply.' },
        { term: 'carrying capacity (K)', def: 'Maximum sustainable wildlife population a habitat’s browse and climate can support without degradation.' }
      ],
      evidenceLog: {
        title: 'Evidence Log: Moose, Browse & Winter Tick Simulations',
        setup: 'Open Ecosystem Dynamics Lab and run 10-year trials varying winter snow duration and initial moose density.',
        tableHeaders: ['Scenario', 'Autumn Snow Onset', 'Moose Density', 'Parasite Load Index', 'Calf Survival (%)'],
        tableRows: [
          '1 (Long Cold Winter + Moderate Density)',
          '2 (Short Mild Winter + Moderate Density)',
          '3 (Short Mild Winter + High Density)',
          '4 (Short Mild Winter + Managed Lower Density)'
        ],
        guidingQuestions: [
          'How did later autumn snowfall and earlier spring snowmelt affect winter tick survival?',
          'Compare Calf Survival in Trial 3 (High Density) versus Trial 4 (Managed Lower Density) under the exact same mild winter.'
        ]
      },
      hypotheses: [
        {
          id: 'H1',
          label: 'Hypothesis A — Mild Winters + High Host Density Amplify Parasite Outbreaks',
          claim: 'Shorter snow seasons let more winter ticks survive on bare ground, and high moose density makes it easy for ticks to find hosts, driving severe calf mortality.',
          expectedIfTrue: 'Trial 3 (Short Winter + High Density) shows peak parasite loads and lowest calf survival, while lowering host density (Trial 4) noticeably improves calf survival.',
          supported: true,
          rationale: 'Supported by evidence: both mild-winter tick survival and dense host encounters compound to push parasite loads past calf tolerance.'
        },
        {
          id: 'H2',
          label: 'Hypothesis B — Complete Disappearance of Spruce-Fir Forest',
          claim: 'Moose calves are starving purely because zero trees grow anywhere in northern Maine.',
          expectedIfTrue: 'Calf survival would stay near zero even in Trial 1 (Long Cold Winter) when ticks are scarce.',
          supported: false,
          rationale: 'Refuted by evidence: Trial 1 showed strong calf survival with the exact same forest browse when harsh winters suppressed winter ticks.'
        },
        {
          id: 'H3',
          label: 'Hypothesis C — Higher Moose Density Eliminates Ticks',
          claim: 'Packing more moose into each square mile reduces tick transmission by spreading parasites thin.',
          expectedIfTrue: 'Trial 3 (High Density) would show LOWER tick loads per calf than Trial 4 (Lower Density).',
          supported: false,
          rationale: 'Refuted by evidence: denser host populations increase tick encounter rates and drop far more engorged ticks into shared bedding grounds.'
        }
      ],
      cerReport: {
        prompt: 'Draft your Wildlife Biologist CER Briefing explaining how climate-driven winter length and moose population density interact to shape Maine moose calf survival.',
        claimStarter: 'Our 10-year ecosystem models indicate that declining northern Maine moose calf survival is driven by...',
        evidenceChecklist: [
          'Compare Calf Survival (%) in Long Cold Winter (Trial 1) vs. Short Mild Winter (Trial 3)',
          'Compare Parasite Load in High Density (Trial 3) vs. Managed Lower Density (Trial 4)',
          'Describe the effect on young forest browse regeneration'
        ],
        reasoningPrompt: 'Explain density-dependent parasitism and why lowering local overcrowding reduces tick amplification even during warmer winters.',
        rubricNotes: 'Full credit (3/3): Clear claim linking shorter snow seasons + high density to tick loads; exact comparison across ≥ 3 scenarios; biological reasoning using density-dependent parasitism.'
      },
      teacherNotes: 'Based on real Maine DIFW adaptive moose management research (Wildlife Management Districts in northern Maine studying winter tick epizootics).',
      assessment: [
        { q: 'Why do later autumn snowfall and earlier spring snowmelt increase Maine winter tick populations?', choices: ['Ticks feed exclusively on deep snowdrifts', 'Bare snow-free ground lets questing ticks attach longer in fall and drop-off females survive better in spring', 'Snow carries ticks north from the equator', 'Moose hibernate underground during short winters'], a: 1, exp: 'Deep early snow kills ticks on the ground; bare warm ground boosts both fall attachment and spring egg-laying survival.' },
        { q: 'Why is winter tick parasitism classified as a density-dependent limiting factor?', choices: ['Its impact intensifies when moose are crowded closely together, raising host-finding and parasite reproduction rates', 'It affects every ecosystem identically regardless of population size', 'It only happens when moose density equals zero', 'It increases forest sunlight directly'], a: 0, exp: 'Higher host density boosts transmission efficiency and local tick abundance.' },
        { q: 'How can excessive moose browsing in one localized forest patch affect the broader woodland food web?', choices: ['It increases winter snowfall depth', 'It eliminates all fungi immediately', 'Heavy browsing suppresses young balsam fir and hardwood saplings, altering songbird and snowshoe hare shelter', 'It turns deciduous trees into granite'], a: 2, exp: 'Overbrowsing by large herbivores shifts understory plant structure and dependent species.' },
        { q: 'In the simulation, why did lowering moose density during mild winters IMPROVE individual calf survival?', choices: ['Lower density stopped summer sunshine', 'Lower density turned ticks into herbivores', 'Lower density made winters 20 °C colder', 'Fewer hosts per square mile broke the severe tick-amplification cycle and left healthier forage per animal'], a: 3, exp: 'Reducing crowding lowers parasite recruitment and improves individual body condition.' },
        { q: 'Which biological relationship describes winter ticks feeding on moose blood while weakening the moose?', choices: ['Parasitism (+ / −)', 'Mutualism (+ / +)', 'Producer photosynthesis', 'Abiotic weathering'], a: 0, exp: 'The parasite gains nutrients (+) while the host suffers blood loss and energy stress (−).' }
      ]
    }),
    makeCase({
      id: 'case-hospital-antibiotic-resistance',
      title: 'Hospital Antibiotic Resistance Lab',
      role: 'Clinical Microbiologist',
      location: 'Maine Regional Medical Microbiology Unit',
      gradeBand: '9-12',
      domain: 'Life Science',
      ngss: 'HS-LS4-4',
      ngssTitle: 'Evidence-Based Explanations of Natural Selection Driving Antibiotic Resistance',
      simKey: 'microbiology',
      simName: 'Microbiology & Resistance Lab',
      briefing: {
        headline: 'Treatment-Resistant Wound Infection in a Regional Hospital Ward',
        phenomenon: 'A post-surgical patient initially improved on Antibiotic X, stopped taking the prescription early on Day 4, and returned on Day 11 with a rebound bacterial culture showing almost zero inhibition around Antibiotic X disks.',
        scenario: 'You are the on-call Clinical Microbiologist. The infectious disease team needs you to run disk-diffusion assays and multi-round selection experiments in the Microbiology Lab to explain how resistance emerged and recommend an evidence-based stewardship protocol.',
        missionObjective: 'Measure inhibition zone diameters and resistant-allele percentages across dosing rounds in Microbiology Lab, test three competing medical hypotheses, and file a CER Clinical Lab Report.',
        keyMetrics: ['Zone of Inhibition (mm)', 'Resistant Colony Share (%)', 'Bacterial Population (CFU/mL)', 'Mutation / Selection Round']
      },
      vocabDefinitions: [
        { term: 'zone of inhibition', def: 'The clear bacteria-free halo around an antibiotic paper disk on agar; larger halos indicate stronger susceptibility.' },
        { term: 'directional selection', def: 'Natural selection favoring one extreme phenotype (high drug tolerance), rapidly shifting population allele frequencies.' },
        { term: 'plasmid', def: 'A small circular DNA ring in bacteria that can carry resistance genes and transfer horizontally between cells.' },
        { term: 'antibiotic stewardship', def: 'Clinical practices—correct drug choice, full prescribed course, avoiding unnecessary prescriptions—that slow resistance.' }
      ],
      evidenceLog: {
        title: 'Evidence Log: Kirby-Bauer Disk Diffusion & Selection Rounds',
        setup: 'Open Microbiology & Resistance Lab. Culture a mixed bacterial colony (98% susceptible, 2% pre-existing resistant mutants) across no drug, partial low-dose interruption, and full therapeutic course.',
        tableHeaders: ['Treatment Protocol', 'Day 1 Zone (mm)', 'Day 5 Survivors (% Resistant)', 'Day 10 Culture Outcome'],
        tableRows: [
          '1 (No Antibiotic Control)',
          '2 (Partial / Stopped Early on Day 4)',
          '3 (Sub-Therapeutic Low Dose)',
          '4 (Full Prescribed Combination Course)'
        ],
        guidingQuestions: [
          'In Trial 2 (Stopped Early), why were nearly 100% of rebounding bacteria resistant by Day 10 even though resistant cells were only 2% on Day 1?',
          'Compare the Day 1 and Day 10 inhibition zones for Antibiotic X.'
        ]
      },
      hypotheses: [
        {
          id: 'H1',
          label: 'Hypothesis A — The Patient’s Own Human Body Became Immune to the Antibiotic',
          claim: 'Antibiotic resistance happens because human liver cells learn to reject the medicine after Day 4.',
          expectedIfTrue: 'Bacteria isolated onto a sterile petri dish away from the patient would still show a wide, sensitive inhibition zone.',
          supported: false,
          rationale: 'Refuted by evidence: isolated bacteria on agar STILL grew right up to the Antibiotic X disk—the bacteria evolved resistance, not the patient.'
        },
        {
          id: 'H2',
          label: 'Hypothesis B — Antibiotic Directly Mutated Susceptible Cells on Purpose',
          claim: 'Antibiotic X deliberately taught susceptible bacteria how to design new resistance DNA.',
          expectedIfTrue: 'A pure clonal colony with zero variation and zero mutation rate would still transform 100% of cells into resistant survivors instantaneously.',
          supported: false,
          rationale: 'Refuted by evidence: resistance alleles arise via random mutation or plasmid transfer BEFORE drug exposure; antibiotics select among existing variants.'
        },
        {
          id: 'H3',
          label: 'Hypothesis C — Selective Survival of Pre-Existing Resistant Variants After Incomplete Treatment',
          claim: 'Stopping Antibiotic X early wiped out susceptible competitors while leaving the rare 2% resistant subpopulation alive to multiply without competition.',
          expectedIfTrue: 'Trials 2 and 3 show resistant share jumping from 2% to >90% and inhibition zones shrinking drastically, whereas Trial 4 suppresses rebound.',
          supported: true,
          rationale: 'Supported by evidence: incomplete dosing acts as an intense directional selective filter, enriching pre-existing resistant bacteria.'
        }
      ],
      cerReport: {
        prompt: 'Write your Clinical Microbiologist CER Report explaining why Antibiotic X failed upon relapse and recommending a hospital stewardship policy.',
        claimStarter: 'Microbiology plate assays and multi-round selection data demonstrate that the rebound infection became resistant because...',
        evidenceChecklist: [
          'Cite Day 1 vs. Day 10 inhibition zone diameter (mm)',
          'Cite resistant population shift (2% → >90%) under incomplete dosing',
          'Compare Trial 2 (stopped early) against Trial 4 (full course)'
        ],
        reasoningPrompt: 'Use Darwinian natural selection (heritable variation, differential survival under antibiotic pressure, exponential reproduction) to explain why bacteria—not patients—become resistant.',
        rubricNotes: 'Full credit (3/3): Explicitly states resistance is a bacterial population evolution via selection on pre-existing variation (zero Lamarckian wording); cites quantitative zone/percentage data; proposes concrete stewardship action.'
      },
      teacherNotes: 'High-impact HS-LS4-4 clinical case addressing two pervasive misconceptions: (1) people become resistant (false—bacteria do), and (2) antibiotics cause directed mutations (false—they select pre-existing random variants).',
      assessment: [
        { q: 'On a Kirby-Bauer agar plate, a 0 mm clear halo (bacteria growing right up to the antibiotic disk) indicates that the bacterial strain is:', choices: ['Completely susceptible to that drug', 'Resistant to that antibiotic at tested concentration', 'Dead before plating', 'A plant cell rather than bacteria'], a: 1, exp: 'No zone of inhibition means the antibiotic failed to halt bacterial growth around the disk.' },
        { q: 'Why does stopping a prescribed antibiotic course early once symptoms feel better increase the risk of a drug-resistant relapse?', choices: ['Most susceptible bacteria are killed first, leaving tougher resistant variants free to rebound without competition', 'Stopping early makes human cells destroy the pill bottle', 'Bacteria only divide when patients are asleep', 'Antibiotics turn into sugar after Day 4'], a: 0, exp: 'Partial courses selectively clear sensitive cells while sparing moderately or highly resistant survivors.' },
        { q: 'In antibiotic resistance, which statement accurately describes the source of resistance traits?', choices: ['Bacteria intentionally invent mutations because they want to survive', 'Human immune cells hand resistance genes to bacteria', 'Random mutations or horizontal plasmid transfers exist in bacterial populations and are favored when antibiotics kill susceptible competitors', 'Resistance only comes from cold hospital rooms'], a: 2, exp: 'Random genetic variation precedes selection; antibiotics filter which variants survive and reproduce.' },
        { q: 'Why are antibiotics completely ineffective against viral infections like influenza or the common cold?', choices: ['Viruses are larger than human organs', 'Viruses hide inside tooth enamel', 'Antibiotics only work in freezing water', 'Antibiotics target bacterial structures (cell walls, 70S ribosomes) that viruses do not possess'], a: 3, exp: 'Prescribing antibiotics for viruses provides zero clinical benefit while still selecting resistant commensal bacteria.' },
        { q: 'Which hospital stewardship practice best slows the spread of multidrug-resistant bacteria?', choices: ['Culture-guided targeted prescriptions, completing appropriate courses, and strict hand/surface hygiene', 'Giving broad-spectrum antibiotics for every mild viral sneeze', 'Sharing leftover partial prescriptions between wards', 'Skipping lab susceptibility testing'], a: 0, exp: 'Targeted evidence-based therapy plus infection control reduces unnecessary selective pressure and transmission.' }
      ]
    }),
    makeCase({
      id: 'case-casco-bay-bridge-load',
      title: 'Casco Bay Bridge Load & Structural Failure Engineer',
      role: 'Civil/Structural Engineer',
      location: 'Casco Bay Crossing, Portland–South Portland, Maine',
      gradeBand: '9-12',
      domain: 'Engineering Design',
      ngss: 'HS-ETS1-2',
      ngssTitle: 'Decomposing Structural Failure Problems & Evaluating Engineering Retrofit Trade-Offs',
      simKey: 'bridgelab',
      simName: 'Bridge Structural Engineering Lab',
      briefing: {
        headline: 'Inspection Alert: Elevated Truss Member Stress Under Heavy Coastal Freight',
        phenomenon: 'Routine ultrasonic inspection of an aging coastal steel truss crossing revealed salt-air thinning on central diagonal gussets, with sensor spikes whenever tandem freight trucks cross during 45-knot harbor crosswinds.',
        scenario: 'You are the Lead Civil/Structural Engineer retained by the Maine coastal transit authority. You must isolate which truss members fail first under peak freight load, evaluate three failure hypotheses in Bridge Engineering Lab, and design a retrofit staying within a strict municipal capital cap.',
        missionObjective: 'Load-test baseline and retrofitted truss models in Bridge Structural Engineering Lab, pinpoint compression buckling vs. tension yield, and deliver a CER Engineering Retrofit Report.',
        keyMetrics: ['Peak Compression Stress (%)', 'Peak Tension Stress (%)', 'Max Safe Freight Load (tons)', 'Retrofit Budget Cost ($)']
      },
      vocabDefinitions: [
        { term: 'buckling', def: 'Sudden sideways bending failure of a slender structural member under excessive compressive force.' },
        { term: 'axial force', def: 'Internal tension (pulling) or compression (pushing) directed strictly along the length of a truss member.' },
        { term: 'safety factor', def: 'The ratio of a structure’s ultimate failure load to its maximum expected service load (typically ≥ 2.0).' },
        { term: 'gust / live load', def: 'Temporary moving or environmental loads (trucks, snow, coastal wind) added on top of the bridge’s own dead weight.' }
      ],
      evidenceLog: {
        title: 'Evidence Log: Coastal Truss Load & Retrofit Trials',
        setup: 'Open Bridge Structural Engineering Lab. Model the baseline coastal span under heavy tandem freight, then test targeted retrofits.',
        tableHeaders: ['Bridge Configuration', 'Failure Load (tons)', 'First Member to Reach 100% Stress', 'Mode (Tension/Compression)', 'Total Cost'],
        tableRows: [
          '1 (Baseline Aging Span)',
          '2 (Reinforce Top Compression Chord Only)',
          '3 (Reinforce Center Diagonal Gussets + Bottom Tie)',
          '4 (Optimized Full-Span Load-Path Retrofit)'
        ],
        guidingQuestions: [
          'Which specific member reached 100% capacity first in the Baseline span, and was it in tension or compression?',
          'Compare the load-per-dollar gain of Trial 3 versus overbuilding every beam uniformly.'
        ]
      },
      hypotheses: [
        {
          id: 'H1',
          label: 'Hypothesis A — Uniform Deck Repaving Solves Truss Stress',
          claim: 'Adding 4 inches of heavy new asphalt across the deck will strengthen the steel truss and prevent failure.',
          expectedIfTrue: 'Increasing dead weight on the roadway deck would lower stress in the supporting truss chords.',
          supported: false,
          rationale: 'Refuted by evidence: extra asphalt adds dead load without adding structural triangulation, increasing stress on already critical members.'
        },
        {
          id: 'H2',
          label: 'Hypothesis B — Mid-Span Diagonal & Chord Stress Concentration Under Live Freight',
          claim: 'Corrosion-thinned central diagonals and bottom tension chords hit yield/buckling limits first under mid-span bending; targeted reinforcement restores ≥ 2× load margin within budget.',
          expectedIfTrue: 'Stress sensors peak at center diagonals/chords in Trial 1, and reinforcing those exact load-path members raises failure load substantially at low cost.',
          supported: true,
          rationale: 'Supported by evidence: reinforcing the peak-stress load path raises capacity dramatically while respecting municipal budget limits.'
        },
        {
          id: 'H3',
          label: 'Hypothesis C — Removing Diagonal Braces Reduces Bridge Weight & Stress',
          claim: 'Removing internal diagonal truss triangles makes the bridge lighter and therefore stronger.',
          expectedIfTrue: 'Deleting diagonal members would raise maximum truck load capacity.',
          supported: false,
          rationale: 'Refuted by evidence: removing diagonals converts rigid triangles into collapsible rectangles, causing immediate structural collapse.'
        }
      ],
      cerReport: {
        prompt: 'Write your Civil Engineer CER Retrofit Report recommending which truss members to reinforce and proving your design meets both freight load capacity and budget constraints.',
        claimStarter: 'Structural load simulations show that the crossing’s primary vulnerability is...',
        evidenceChecklist: [
          'Identify the exact first-failing member and force mode (tension or compression) from Trial 1',
          'Cite failure load improvement (tons) from Trial 1 to your recommended retrofit',
          'Compare cost-efficiency (tons capacity per dollar) across configurations'
        ],
        reasoningPrompt: 'Explain how truss triangulation channels vertical truck weight into axial compression in top chords/diagonals and tension in bottom chords, and why dead weight must be balanced against strength.',
        rubricNotes: 'Full credit (3/3): Identifies mid-span axial stress path accurately; provides quantitative load + cost trade-off data from ≥ 2 trials; explains compression buckling / tension yield mechanics.'
      },
      teacherNotes: 'Connects HS-ETS1-2 (decomposing complex civil-engineering constraints) and HS-PS2-1 (static equilibrium ΣF = 0, Στ = 0 at every truss pin joint).',
      assessment: [
        { q: 'Why does adding a thick layer of extra asphalt on top of an aging steel truss bridge often WORSEN structural stress?', choices: ['Asphalt is lighter than air', 'It increases permanent dead load without increasing the steel truss’s load-bearing capacity', 'Asphalt turns steel into wood', 'It removes wind force from the harbor'], a: 1, exp: 'Added roadway weight increases baseline tension and compression across every supporting member.' },
        { q: 'At a pin joint inside a stationary bridge truss carrying a truck, what must be true about the vector sum of forces?', choices: ['Net horizontal force and net vertical force both equal zero (static equilibrium)', 'Net vertical force must point downward at 500 kN', 'Only tension forces exist at any joint', 'Forces disappear when trucks stop moving'], a: 0, exp: 'Any stationary structure remains in static equilibrium (ΣF_x = 0, ΣF_y = 0) unless a member fails.' },
        { q: 'A slender steel strut under heavy compressive load suddenly bows sideways and collapses before the steel material actually crushes. This failure mode is:', choices: ['Thermal expansion', 'Tensile stretching', 'Compressive buckling', 'Magnetic induction'], a: 2, exp: 'Long, thin members in compression can fail abruptly by elastic/inelastic buckling unless braced.' },
        { q: 'A bridge is designed to hold a maximum legal truck load of 40 tons, and structural tests show failure occurs at 100 tons. What is its design margin (factor of safety)?', choices: ['0.4', '60', '400', '2.5 (100 tons ÷ 40 tons)'], a: 3, exp: 'Design factor = Failure Load / Service Load = 100 / 40 = 2.5.' },
        { q: 'Why do structural engineers prioritize reinforcing high-stress gussets and chords rather than replacing low-stress outer rails first?', choices: ['Targeted reinforcement addresses the governing failure bottleneck while staying inside real public budget and dead-weight constraints', 'Outer rails never carry any paint', 'High-stress members cannot be measured', 'Budget limits never apply to bridges'], a: 0, exp: 'Systems optimization focuses resources on the limiting failure path to maximize load gain per dollar.' }
      ]
    }),
    makeCase({
      id: 'case-portland-harbor-acidification',
      title: 'Portland Harbor Tidal & Ocean Acidification Specialist',
      role: 'Ocean Chemist',
      location: 'Portland Harbor & Fore River Mudflats, Maine',
      gradeBand: '9-12',
      domain: 'Physical Science',
      ngss: 'HS-ESS2-6',
      ngssTitle: 'Quantitative Modeling of Carbon Cycling Across Atmosphere, Hydrosphere, and Marine Shell Chemistry',
      simKey: 'titration',
      simName: 'Acid-Base & Carbonate Chemistry Lab',
      briefing: {
        headline: 'Thinning Soft-Shell Clam Larvae in Portland Harbor Intertidal Flats',
        phenomenon: 'Juvenile soft-shell clams (Mya arenaria) sampled in Portland Harbor mudflats show brittle, pitted calcium carbonate shells alongside water samples dipping from pH 8.1 down to pH 7.6 during spring low tides.',
        scenario: 'You are an Ocean Chemist investigating coastal acidification for Maine shellfish hatcheries. You must use titration and pH buffering models to determine how dissolved CO₂ and acidic freshwater river runoff alter carbonate ion availability and propose a mudflat buffering intervention.',
        missionObjective: 'Analyze seawater pH buffering curves and crushed-shell carbonate neutralization in the Acid-Base Chemistry Lab, test three competing chemical hypotheses, and publish a CER Ocean Chemistry Brief.',
        keyMetrics: ['Seawater pH', 'Hydrogen Ion [H⁺] Shift', 'Carbonate Saturation (Ω)', 'Shell Buffer Alkalinity']
      },
      vocabDefinitions: [
        { term: 'carbonic acid (H₂CO₃)', def: 'Weak acid formed when atmospheric CO₂ dissolves in seawater (CO₂ + H₂O ⇌ H₂CO₃ ⇌ H⁺ + HCO₃⁻).' },
        { term: 'carbonate ion (CO₃²⁻)', def: 'Essential marine building block combined with Ca²⁺ by clams and oysters to build CaCO₃ shells.' },
        { term: 'alkalinity / buffering', def: 'Seawater’s chemical capacity to neutralize added H⁺ ions without drastic pH collapse.' },
        { term: 'aragonite saturation (Ω)', def: 'An index measuring whether seawater favors shell building (Ω > 1) or shell dissolution (Ω < 1).' }
      ],
      evidenceLog: {
        title: 'Evidence Log: Seawater pH, CO₂ Acidification & Shell Buffering Trials',
        setup: 'Open Acid-Base & Titration Lab. Measure pH shifts when adding carbonic acid (CO₂) to buffered seawater versus low-alkalinity brackish river water, and test adding crushed clam-shell CaCO₃ buffer.',
        tableHeaders: ['Water Sample', 'Initial pH', 'pH After CO₂ / Acid Addition', 'Change in [H⁺] Factor', 'Shell Buffer Effect'],
        tableRows: [
          '1 (Open Gulf Seawater — High Alkalinity)',
          '2 (Brackish Harbor Low-Tide Water)',
          '3 (Acidified Mudflat + Crushed Shell CaCO₃)',
          '4 (Unbuffered Freshwater Control)'
        ],
        guidingQuestions: [
          'Calculate how many times higher [H⁺] is at pH 7.6 compared to pH 8.1 (10^0.5 ≈ 3.16×!).',
          'Why did crushed clam shells (CaCO₃) raise mudflat porewater pH when added in Trial 3?'
        ]
      },
      hypotheses: [
        {
          id: 'H1',
          label: 'Hypothesis A — Rising CO₂ Makes Seawater More Basic (Higher pH)',
          claim: 'Dissolving extra carbon dioxide in Portland Harbor raises ocean pH above 9.0, causing clam shells to overgrow.',
          expectedIfTrue: 'Adding CO₂ in Trials 1 and 2 would raise pH upward from 8.1 toward 9.0.',
          supported: false,
          rationale: 'Refuted by evidence: dissolved CO₂ forms carbonic acid, releasing H⁺ ions and lowering seawater pH.'
        },
        {
          id: 'H2',
          label: 'Hypothesis B — Dissolved CO₂ + Low-Alkalinity River Runoff Deplete Carbonate Ions',
          claim: 'Atmospheric CO₂ plus acidic spring river runoff lower harbor pH, converting needed CO₃²⁻ into bicarbonate (HCO₃⁻) and stressing clam shells; crushed CaCO₃ shell buffering locally restores mudflat alkalinity.',
          expectedIfTrue: 'Brackish water (Trial 2) experiences steeper pH drops than open seawater (Trial 1), and adding CaCO₃ shell hash (Trial 3) neutralizes excess H⁺.',
          supported: true,
          rationale: 'Supported by evidence: lower-alkalinity estuary waters buffer poorly against acid inputs, while CaCO₃ reacts with excess H⁺ to restore porewater pH.'
        },
        {
          id: 'H3',
          label: 'Hypothesis C — A 0.3 Drop on the pH Scale Is Chemically Tiny (3%)',
          claim: 'Because pH 8.1 to pH 7.8 looks like a small number difference, hydrogen ion acidity changed by less than 4%.',
          expectedIfTrue: 'pH would be a linear scale where 0.3 units equals ~3% change.',
          supported: false,
          rationale: 'Refuted by evidence: pH is logarithmic (−log₁₀[H⁺]), so a 0.30 drop actually DOUBLES (10^0.30 ≈ 2.0×) hydrogen ion concentration!'
        }
      ],
      cerReport: {
        prompt: 'Write your Ocean Chemist CER Brief for Maine shellfish harvesters explaining the chemical mechanism linking CO₂ and river runoff to shell thinning and evaluating shell-hash buffering.',
        claimStarter: 'Our titration and buffering measurements confirm that Portland Harbor shell thinning is chemically driven by...',
        evidenceChecklist: [
          'Compare pH drop in Open Seawater (Trial 1) vs. Brackish Harbor Water (Trial 2)',
          'Quantify the logarithmic [H⁺] increase between pH 8.1 and pH 7.6',
          'Cite the neutralizing pH recovery observed with crushed CaCO₃ shell hash (Trial 3)'
        ],
        reasoningPrompt: 'Write out the carbonate equilibrium chain (CO₂ + H₂O ⇌ H₂CO₃ ⇌ H⁺ + HCO₃⁻; H⁺ + CO₃²⁻ → HCO₃⁻) showing why extra H⁺ steals carbonate ions away from juvenile clams.',
        rubricNotes: 'Full credit (3/3): Correctly explains CO₂ → H₂CO₃ → H⁺ consuming CO₃²⁻; accurately uses logarithmic pH math; cites buffering differences between brackish vs. oceanic water and CaCO₃ mitigation.'
      },
      teacherNotes: 'Directly grounded in real Maine coastal acidification science (Casco Bay Estuary Partnership & Downeast Institute shell-hash clam flat buffering trials).',
      assessment: [
        { q: 'When atmospheric CO₂ dissolves in seawater, why does ocean pH decrease?', choices: ['CO₂ removes all water molecules from bays', 'CO₂ reacts with water to form carbonic acid (H₂CO₃), which dissociates and releases hydrogen ions (H⁺)', 'CO₂ converts directly into sodium hydroxide base', 'Seawater freezes when CO₂ enters'], a: 1, exp: 'CO₂ + H₂O ⇌ H₂CO₃ ⇌ H⁺ + HCO₃⁻ raises [H⁺], lowering pH.' },
        { q: 'How do excess H⁺ ions in acidified harbor water harm juvenile clams trying to build calcium carbonate (CaCO₃) shells?', choices: ['Excess H⁺ binds with available carbonate ions (CO₃²⁻) to form bicarbonate (HCO₃⁻), starving clams of shell-building carbonate', 'H⁺ ions turn clam shells into pure titanium', 'H⁺ ions double available carbonate ions', 'Clams only build shells out of pure nitrogen'], a: 0, exp: 'H⁺ + CO₃²⁻ → HCO₃⁻ reduces carbonate saturation, forcing larvae to spend far more energy calcifying.' },
        { q: 'Because the pH scale is base-10 logarithmic, a drop in coastal water pH from 8.1 to 7.8 represents roughly what change in [H⁺] concentration?', choices: ['A 3% decrease', 'A 3% increase', 'A 100% increase (doubling of [H⁺], since 10^0.30 ≈ 2.0)', 'A 100-fold decrease'], a: 2, exp: 'ΔpH = −0.30 corresponds to 10^(0.30) ≈ 2.0× as many H⁺ ions.' },
        { q: 'Why are Maine’s brackish estuarine mudflats often MORE vulnerable to acidification spikes than the deep open Atlantic?', choices: ['Mudflats contain zero carbon atoms', 'Deep ocean water has zero alkalinity', 'Open ocean receives all spring snowmelt first', 'Freshwater river runoff has lower natural alkalinity/buffering and brings organic matter whose decay releases extra CO₂'], a: 3, exp: 'Freshwater dilution lowers carbonate buffering capacity, amplifying coastal pH swings.' },
        { q: 'How does spreading crushed waste clam shells (CaCO₃) onto acidic Maine mudflats help juvenile clams settle?', choices: ['Dissolving CaCO₃ buffers porewater by neutralizing excess H⁺ and raising local pH and carbonate saturation', 'Crushed shells block all tides from reaching the beach', 'Shells absorb sunlight to boil mud', 'Shells eliminate oxygen from the water'], a: 0, exp: 'Calcium carbonate reacts with porewater acid, locally buffering conditions for settling clam larvae.' }
      ]
    }),
    makeCase({
      id: 'case-acadia-storm-pressure',
      title: 'Acadia Storm & Atmospheric Pressure Forecaster',
      role: 'Meteorologist',
      location: 'Mount Desert Island & Acadia National Park, Maine',
      gradeBand: '6-8',
      domain: 'Earth & Space Science',
      ngss: 'MS-ESS2-5',
      ngssTitle: 'Collecting Data as Evidence for How Complex Air Mass Interactions Change Weather',
      simKey: 'weathersystems',
      simName: 'Weather Systems & Fronts Lab',
      briefing: {
        headline: 'Rapidly Deepening Coastal Nor’easter Approaching Mount Desert Island',
        phenomenon: 'Barometers at Bar Harbor dropped 26 hPa in 24 hours as frigid continental Arctic air collided with warm moist Gulf Stream air off the Maine coast, prompting ferry and Acadia park-road closure decisions.',
        scenario: 'You are the lead Meteorologist at the Downeast Maine Forecast Office. Harbor masters and emergency planners need an evidence-based forecast explaining why this storm intensified so rapidly and predicting wind direction shifts, heavy precipitation timing, and clearing.',
        missionObjective: 'Simulate pressure gradients, air-mass collisions, and frontal passage in Weather Systems Lab, evaluate three competing forecast hypotheses, and issue a CER Severe Weather Advisory.',
        keyMetrics: ['Central Barometric Pressure (hPa)', '24-Hour Pressure Drop (ΔP)', 'Peak Coastal Wind Gusts (kt)', 'Temp & Precip Transition']
      },
      vocabDefinitions: [
        { term: 'barometric pressure gradient', def: 'The rate at which air pressure changes across distance; steeper gradients drive much stronger winds.' },
        { term: 'nor’easter', def: 'A powerful mid-latitude coastal cyclone along New England whose counterclockwise circulation drives strong northeast winds onshore.' },
        { term: 'air mass collision', def: 'The clash of contrasting temperature/moisture air bodies (cold dry Arctic vs. warm moist maritime) fueling storm lift.' },
        { term: 'bombogenesis', def: 'Rapid cyclone intensification defined by a central pressure drop of ≥ 24 hPa within 24 hours.' }
      ],
      evidenceLog: {
        title: 'Evidence Log: Coastal Cyclone & Pressure Gradient Trials',
        setup: 'Open Weather Systems Lab. Test three coastal setups approaching Acadia: Weak Low (1008 hPa), Deepening Nor’easter (978 hPa with cold Arctic + warm ocean air), and Post-Storm High (1028 hPa).',
        tableHeaders: ['Atmospheric Setup', 'Central Pressure (hPa)', 'Wind Speed & Direction', 'Precipitation Rate', 'Temp Trend'],
        tableRows: [
          '1 (High Pressure Ridge — 1028 hPa)',
          '2 (Mild Low — 1008 hPa, Small Temp Contrast)',
          '3 (Deep Nor’easter — 978 hPa, Sharp Air-Mass Clash)',
          '4 (12 Hours After Cold Front Clears Coast)'
        ],
        guidingQuestions: [
          'How did steepening the pressure drop from 1008 hPa down to 978 hPa change peak coastal wind speeds?',
          'Why did winds at Acadia blow strongly from the NORTHEAST before the low passed, then swing to NORTHWEST afterward?'
        ]
      },
      hypotheses: [
        {
          id: 'H1',
          label: 'Hypothesis A — Rising High Pressure Causes Coastal Blizzards',
          claim: 'The severe Acadia storm was powered by high air pressure (1028 hPa) pushing dry air downward onto Mount Desert Island.',
          expectedIfTrue: 'Trial 1 (1028 hPa High Pressure) would produce the heaviest snow, strongest gusts, and thickest clouds.',
          supported: false,
          rationale: 'Refuted by evidence: high pressure drives sinking air that warms and suppresses cloud formation, creating clear calm skies.'
        },
        {
          id: 'H2',
          label: 'Hypothesis B — Warm Ocean Moisture Alone Without Cold Air Contrast',
          claim: 'Warm ocean water creates a 60-knot winter gale even when air temperature and pressure are uniform across the coast.',
          expectedIfTrue: 'Trial 2 (weak gradient, uniform temperature) would match Trial 3’s extreme wind and heavy precipitation.',
          supported: false,
          rationale: 'Refuted by evidence: strong mid-latitude winter cyclones draw kinetic energy from steep horizontal temperature and pressure contrasts between colliding air masses.'
        },
        {
          id: 'H3',
          label: 'Hypothesis C — Steep Low-Pressure Gradient & Colliding Air Masses Drive Nor’easter Intensity',
          claim: 'Rapid central pressure drop (bombogenesis) fueled by colliding cold continental and warm maritime air creates steep pressure gradients, intense onshore NE winds, and heavy coastal precipitation until the cold front clears.',
          expectedIfTrue: 'Trial 3 (978 hPa + sharp air-mass clash) yields peak winds and heaviest precipitation, followed by clearing, colder NW winds in Trial 4.',
          supported: true,
          rationale: 'Supported by evidence: steep pressure gradients accelerate air inward around the low, lifting moist ocean air to condense into heavy precipitation.'
        }
      ],
      cerReport: {
        prompt: 'Issue your Meteorologist CER Forecast Advisory for Acadia & Bar Harbor explaining the physical cause of the nor’easter’s extreme winds and timing of clearing.',
        claimStarter: 'Barometric and air-mass simulation data confirm that the Acadia nor’easter intensified because...',
        evidenceChecklist: [
          'Cite central pressure (hPa) and wind speed jump between Trial 2 and Trial 3',
          'Describe the colliding air masses (cold continental vs. warm moist maritime)',
          'Cite post-frontal pressure rise and clearing conditions in Trial 4'
        ],
        reasoningPrompt: 'Explain how air flows from high to low pressure (deflected counterclockwise in the Northern Hemisphere) and how forced lifting of warm moist air causes cooling, condensation, and heavy precipitation.',
        rubricNotes: 'Full credit (3/3): Links steep low-pressure gradient + air-mass temperature contrast to wind speed and uplift; cites quantitative pressure/wind trial data; accurately forecasts post-front NW wind shift and clearing.'
      },
      teacherNotes: 'Grounds MS-ESS2-5 in Maine’s iconic winter coastal weather phenomenon—connecting pressure gradients, Coriolis counterclockwise inflow, and air-mass advection.',
      assessment: [
        { q: 'Why does a rapidly deepening 978 hPa low-pressure center generate far stronger winds at Acadia than a mild 1008 hPa low?', choices: ['A steeper horizontal pressure gradient accelerates air much faster from high toward low pressure', 'Low pressure eliminates air molecules completely', 'Gravity pulls winds sideways at Acadia', '978 hPa indicates calm sunny weather'], a: 0, exp: 'Wind speed scales directly with the steepness of the pressure gradient force.' },
        { q: 'Why is a powerful coastal Maine winter cyclone nicknamed a "nor’easter"?', choices: ['It only forms inside northern Canada', 'Counterclockwise wind flow around a coastal low offshore drives strong, moist winds onshore from the northeast', 'It always moves straight east to west', 'It brings tropical 35 °C heatwaves'], a: 1, exp: 'In the Northern Hemisphere, air spirals counterclockwise into a low-pressure center sitting just southeast of Maine, producing NE onshore winds.' },
        { q: 'Which two contrasting air masses collide along the New England coast to fuel major winter nor’easters?', choices: ['Two identical dry desert air masses', 'Cold dry continental Arctic air colliding with warm moist maritime Atlantic air', 'Upper-space vacuum and ocean salt', 'Warm land air colliding with frozen lakes only'], a: 1, exp: 'Strong thermal contrast supplies potential energy and abundant moisture for explosive cyclone growth.' },
        { q: 'As the low-pressure storm moves northeast past Acadia into the Canadian Maritimes and barometric pressure climbs rapidly, what weather typically follows?', choices: ['Wind drops to zero permanently', 'Heavy freezing rain doubles for 48 hours', 'Temperatures surge 25 °C warmer', 'Winds shift to crisp northwest breezes, skies clear, and cold dry air moves in'], a: 3, exp: 'Behind the departing low and cold front, subsiding cool dry continental air brings clearing skies.' },
        { q: 'Why do meteorologists call a pressure drop of ≥ 24 hPa in 24 hours "bombogenesis"?', choices: ['It marks explosive storm intensification driven by strong upper-air divergence and air-mass contrast', 'It means the barometer battery died', 'It only happens under clear high-pressure domes', 'It lowers ocean water levels worldwide'], a: 0, exp: 'Rapid pressure fall signals vigorous vertical air uplift and sharply escalating storm winds.' }
      ]
    })
  ];

  // ===========================================================================
  // QUERY HELPERS
  // ===========================================================================
  function listSheets(filter) {
    var f = filter || {};
    return SHEETS.filter(function (s) {
      if (f.gradeBand && f.gradeBand !== 'all' && s.gradeBand !== f.gradeBand) return false;
      if (f.domain && f.domain !== 'all' && s.domain !== f.domain) return false;
      if (f.standardSystem && f.standardSystem !== 'all' && s.standardSystem !== f.standardSystem) return false;
      return true;
    }).map(function (s) { return s; });
  }

  function getSheetById(id) {
    var key = String(id || '').trim();
    for (var i = 0; i < SHEETS.length; i++) {
      if (SHEETS[i].id === key) return SHEETS[i];
    }
    return null;
  }

  function listCases(filter) {
    var f = filter || {};
    return STEM_CASES.filter(function (c) {
      if (f.gradeBand && f.gradeBand !== 'all' && c.gradeBand !== f.gradeBand) return false;
      if (f.domain && f.domain !== 'all' && c.domain !== f.domain) return false;
      return true;
    }).map(function (c) { return c; });
  }

  function getCaseById(id) {
    var key = String(id || '').trim();
    for (var i = 0; i < STEM_CASES.length; i++) {
      if (STEM_CASES[i].id === key) return STEM_CASES[i];
    }
    return null;
  }

  function resolveVerifyCore(opts) {
    var o = opts || {};
    var core = o.verifyCore || (root && root.AlloPacketVerify);
    if (!core && typeof require === 'function') {
      try { core = require('./packets_verify_core.js'); } catch (_) {}
    }
    if (!core || typeof core.sha256 !== 'function') {
      throw new Error('AlloPacketVerify (sha256) is required to build an interactive offline file.');
    }
    return core;
  }

  // ===========================================================================
  // EXPLORATION SHEET EXPORTERS (ZERO-SCRIPT PRINTABLE + SHA-256 INTERACTIVE)
  // ===========================================================================
  function buildPrintableExplorationSheetHtml(sheetId, opts) {
    var s = typeof sheetId === 'object' ? sheetId : getSheetById(sheetId);
    if (!s) throw new Error('Unknown NGSS Exploration Sheet: ' + sheetId);
    var o = opts || {};
    var includeKey = o.includeTeacherKey !== false && o.includeKey !== false;
    var pageSize = o.pageSize === 'a4' ? 'A4' : 'letter';
    var letters = 'ABCD';

    var makeTableHtml = function (act) {
      var ths = act.tableHeaders.map(function (h) { return '<th scope="col">' + escHtml(h) + '</th>'; }).join('');
      var rows = act.tableRows.map(function (r) {
        var tds = '<td><strong>' + escHtml(r) + '</strong></td>';
        for (var c = 1; c < act.tableHeaders.length; c++) tds += '<td class="fill">&nbsp;</td>';
        return '<tr>' + tds + '</tr>';
      }).join('\n');
      return '<table aria-label="' + escHtml(act.title || 'Exploration data table') + '"><thead><tr>' + ths + '</tr></thead><tbody>' + rows + '</tbody></table>';
    };

    var vocabRows = (s.vocabDefinitions || []).map(function (v) {
      return '<tr><td><strong>' + escHtml(v.term) + '</strong></td><td>' + escHtml(v.def) + '</td></tr>';
    }).join('\n');

    var priorHtml = s.priorKnowledge.map(function (q, i) {
      return '<li><p><strong>' + (i + 1) + '.</strong> ' + escHtml(q) + '</p><div class="line"></div><div class="line"></div></li>';
    }).join('\n');

    var warmUpHtml = s.warmUp
      ? ('<h2>Part 2: ' + escHtml(s.warmUp.title) + '</h2>\n' +
        '<p>' + escHtml(s.warmUp.setup) + '</p>\n<ol>' +
        s.warmUp.prompts.map(function (q) { return '<li>' + escHtml(q) + '<div class="line"></div></li>'; }).join('') +
        '</ol>\n')
      : '';

    var assessHtml = s.assessment.map(function (it, i) {
      var ch = it.choices.map(function (c, ci) {
        return '<li><span class="chk">&#9744;</span> <strong>' + letters.charAt(ci) + '.</strong> ' + escHtml(c) + '</li>';
      }).join('');
      return '<li class="q-item"><p><strong>' + (i + 1) + '.</strong> ' + escHtml(it.q) + '</p><ul class="opts">' + ch + '</ul></li>';
    }).join('\n');

    var keyHtml = !includeKey ? '' : (
      '<section class="key-page">\n' +
      '<h2>Teacher Guide &amp; Answer Key — ' + escHtml(s.title) + '</h2>\n' +
      '<p class="meta"><strong>Standard:</strong> ' + escHtml(s.standardLabel) + ' (' + escHtml(s.standardTitle) + ') · <strong>Simulation:</strong> ' + escHtml(s.simName) + ' (<code>' + escHtml(s.simFile) + '</code>)</p>\n' +
      '<div class="box"><strong>Expected Lab Trends &amp; Facilitation Note:</strong> ' + escHtml(s.teacherNotes) + '</div>\n' +
      '<h3>5-Question Assessment Check Key</h3>\n' +
      '<table aria-label="Assessment teacher answer key"><thead><tr><th scope="col">#</th><th scope="col">Correct Answer</th><th scope="col">Rationale</th></tr></thead><tbody>\n' +
      s.assessment.map(function (it, i) {
        return '<tr><td><strong>' + (i + 1) + '</strong></td><td><strong>' + letters.charAt(it.a) + '.</strong> ' + escHtml(it.choices[it.a]) + '</td><td>' + escHtml(it.exp) + '</td></tr>';
      }).join('\n') +
      '\n</tbody></table>\n</section>\n'
    );

    return '<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width,initial-scale=1">\n' +
      '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; img-src data:; script-src \'none\'; connect-src \'none\'; object-src \'none\'; base-uri \'none\'; form-action \'none\'">\n' +
      '<meta name="referrer" content="no-referrer">\n' +
      '<title>' + escHtml(s.title) + ' — Student Exploration Sheet</title>\n' +
      '<style>@page{size:' + pageSize + ';margin:14mm}*,*::before,*::after{box-sizing:border-box}body{font-family:system-ui,-apple-system,Segoe UI,sans-serif;color:#111;margin:16px auto;padding:0 12px;max-width:780px;line-height:1.45;font-size:13.5px;overflow-wrap:anywhere;word-break:break-word}' +
      'h1{font-size:1.35rem;margin:0 0 4px}h2{font-size:1.08rem;margin:16px 0 6px;border-bottom:1.5px solid #1e3a5f;padding-bottom:2px;color:#1e3a5f}h3{font-size:.98rem;margin:12px 0 6px}' +
      '.meta{font-size:.88rem;color:#333;margin:0 0 10px}.badge{display:inline-block;border:1px solid #1e3a5f;border-radius:4px;padding:1px 6px;font-weight:700;font-size:.8rem;margin-right:6px}' +
      '.box{border:1px solid #94a3b8;background:#f8fafc;border-radius:6px;padding:8px 10px;margin:8px 0}' +
      'ol{padding-left:18px;margin:6px 0}ul.opts{list-style:none;padding-left:14px;margin:4px 0 10px}ul.opts li{margin:2px 0}.chk{font-size:1.05em}code{overflow-wrap:anywhere;word-break:break-word}' +
      '.line{border-bottom:1px solid #555;height:22px;margin:4px 0}table{width:100%;max-width:100%;table-layout:fixed;border-collapse:collapse;margin:8px 0}th,td{border:1px solid #333;padding:6px 8px;text-align:left;vertical-align:top;font-size:.88rem;overflow-wrap:anywhere;word-break:break-word}th{background:#eef3f8}td.fill{min-height:26px;height:26px}' +
      '.q-item{break-inside:avoid}.key-page{page-break-before:always;margin-top:20px;padding-top:12px;border-top:2px dashed #666}:focus-visible{outline:3px solid #1e3a5f;outline-offset:2px}' +
      '@media (prefers-reduced-motion: reduce){*,*::before,*::after{animation-duration:0.01ms!important;animation-iteration-count:1!important;transition-duration:0.01ms!important;scroll-behavior:auto!important}}' +
      '@media (forced-colors: active){body,.box,table,th,td,.badge{background:Canvas;color:CanvasText;border-color:CanvasText}h2{color:CanvasText;border-bottom-color:CanvasText}.line{border-bottom-color:CanvasText}}' +
      '@media print{body{margin:0;padding:0}.key-page{border-top:none}}</style>\n' +
      '</head>\n<body>\n<main>\n' +
      '<p class="meta"><span class="badge">' + escHtml(s.standardLabel) + '</span><span class="badge">Grades ' + escHtml(s.gradeBand) + '</span><span class="badge">' + escHtml(s.domain) + '</span></p>\n' +
      '<h1>Student Exploration: ' + escHtml(s.title) + '</h1>\n' +
      '<p class="meta"><strong>Code Name:</strong> _______________________ &nbsp; <strong>Date:</strong> _____________ &nbsp; <strong>AlloFlow Lab:</strong> ' + escHtml(s.simName) + '</p>\n' +
      '<h2>Vocabulary Sheet</h2>\n' +
      '<table aria-label="Exploration vocabulary definitions"><thead><tr><th scope="col">Term</th><th scope="col">Student-Friendly Definition</th></tr></thead><tbody>\n' + vocabRows + '\n</tbody></table>\n' +
      '<h2>Part 1: Prior Knowledge Questions (Before Opening the Simulation)</h2>\n<ol>' + priorHtml + '</ol>\n' +
      warmUpHtml +
      '<h2>Part 3: ' + escHtml(s.activityA.title) + '</h2>\n<p>' + escHtml(s.activityA.setup) + '</p>\n' +
      makeTableHtml(s.activityA) + '\n<ol>' +
      s.activityA.analysis.map(function (q) { return '<li>' + escHtml(q) + '<div class="line"></div><div class="line"></div></li>'; }).join('') +
      '</ol>\n' +
      '<h2>Part 4: ' + escHtml(s.activityB.title) + '</h2>\n<p>' + escHtml(s.activityB.setup) + '</p>\n' +
      makeTableHtml(s.activityB) + '\n<ol>' +
      s.activityB.analysis.map(function (q) { return '<li>' + escHtml(q) + '<div class="line"></div><div class="line"></div></li>'; }).join('') +
      '</ol>\n' +
      '<div class="box"><strong>Claim–Evidence–Reasoning (CER) Synthesis:</strong> ' + escHtml(s.cerPrompt) + '<div class="line"></div><div class="line"></div><div class="line"></div></div>\n' +
      '<h2>Part 5: 5-Question Assessment Check</h2>\n<ol class="q-list">' + assessHtml + '</ol>\n' +
      keyHtml +
      '</main>\n</body>\n</html>\n';
  }

  function buildInteractiveExplorationSheetHtml(sheetId, opts) {
    var s = typeof sheetId === 'object' ? sheetId : getSheetById(sheetId);
    if (!s) throw new Error('Unknown NGSS Exploration Sheet: ' + sheetId);
    var core = resolveVerifyCore(opts);
    var packetId = 'stem-explore-' + slugify(s.id);
    var payload = {
      lessonId: packetId,
      revision: '2',
      title: 'Exploration: ' + s.title,
      mode: 'practice',
      form: 'ngss-exploration',
      sheet: {
        id: s.id,
        title: s.title,
        gradeBand: s.gradeBand,
        domain: s.domain,
        standardSystem: s.standardSystem,
        standardCode: s.standardCode,
        standardLabel: s.standardLabel,
        standardTitle: s.standardTitle,
        simName: s.simName,
        simKey: s.simKey,
        vocabulary: s.vocabulary,
        vocabDefinitions: s.vocabDefinitions,
        priorKnowledge: s.priorKnowledge,
        warmUp: s.warmUp,
        activityA: s.activityA,
        activityB: s.activityB,
        cerPrompt: s.cerPrompt
      },
      blocks: [{
        activity: 'exit_ticket',
        items: s.assessment.map(function (it, idx) {
          return {
            n: idx + 1,
            type: 'mc',
            standard: s.standardTag,
            prompt: it.q,
            choices: it.choices.slice(),
            answer: it.choices[it.a],
            rationale: it.exp
          };
        })
      }]
    };

    var scriptBody = [
      '(function(){',
      '"use strict";',
      'var lesson=' + safeJsonForScript(payload) + ';',
      'var labels={};',
      'var sh=lesson.sheet;',
      'var items=lesson.blocks[0].items;',
      'var startedAt=Date.now();',
      'var tries=0;',
      'var firstCorrect={};',
      'var lastResult=null;',
      'var app=document.getElementById("app");',
      'if(!app)return;',
      'function el(tag,cls,txt){var n=document.createElement(tag);if(cls)n.className=cls;if(txt!=null)n.textContent=txt;return n;}',
      'function pad2(n){return String(n).padStart(2,"0");}',
      'function isoLocal(ms){var d=new Date(ms);return d.getFullYear()+"-"+pad2(d.getMonth()+1)+"-"+pad2(d.getDate())+"T"+pad2(d.getHours())+":"+pad2(d.getMinutes())+":"+pad2(d.getSeconds());}',
      'function csvCell(v){var x=String(v==null?"":v);if(/^[ \\t\\r\\n]*[=+\\-@|]|^[\\t\\r]/.test(x))x="\'"+x;if(/[",\\r\\n]/.test(x))return "\\""+x.replace(/"/g,"\\"\\"")+"\\"";return x;}',
      'function cleanCode(t){return String(t||"").replace(/[^\\w ._-]+/g,"").replace(/\\s+/g," ").trim().slice(0,40)||"Student";}',
      'app.replaceChildren();',
      'var hdr=el("header","top");',
      'hdr.appendChild(el("p","badges",sh.standardLabel+" · Grades "+sh.gradeBand+" · "+sh.domain+" · "+sh.simName));',
      'hdr.appendChild(el("h1","","Student Exploration: "+sh.title));',
      'hdr.appendChild(el("p","meta","Offline fillable exploration sheet · Zero AI · Zero accounts · Zero network."));',
      'var topTools=el("div","tools");',
      'var szBtn=el("button","btn","Larger text (A+)");szBtn.type="button";szBtn.setAttribute("aria-pressed","false");',
      'szBtn.addEventListener("click",function(){var on=document.body.classList.toggle("lg");szBtn.setAttribute("aria-pressed",String(on));});',
      'var hcBtn=el("button","btn","High contrast");hcBtn.type="button";hcBtn.setAttribute("aria-pressed","false");',
      'hcBtn.addEventListener("click",function(){var on=document.body.classList.toggle("hc");hcBtn.setAttribute("aria-pressed",String(on));});',
      'var prBtn=el("button","btn","Print my completed sheet");prBtn.type="button";prBtn.addEventListener("click",function(){try{window.print();}catch(_){}});',
      'topTools.appendChild(szBtn);topTools.appendChild(hcBtn);topTools.appendChild(prBtn);hdr.appendChild(topTools);app.appendChild(hdr);',
      'var codeBox=el("div","card");',
      'var codeLbl=el("label","","Your code name (never type your real name)");codeLbl.setAttribute("for","ex-code");',
      'var codeIn=el("input","inp","");codeIn.id="ex-code";codeIn.type="text";codeIn.maxLength=40;codeIn.autocomplete="off";codeIn.placeholder="e.g., BlueOtter";',
      'codeBox.appendChild(codeLbl);codeBox.appendChild(codeIn);app.appendChild(codeBox);',
      'var vSec=el("section","card");vSec.appendChild(el("h2","","Vocabulary Sheet"));',
      'var vTbl=el("table","tbl");var vHead=el("thead");var vHr=el("tr");var vh1=el("th","","Term");vh1.scope="col";var vh2=el("th","","Definition");vh2.scope="col";vHr.appendChild(vh1);vHr.appendChild(vh2);vHead.appendChild(vHr);vTbl.appendChild(vHead);',
      'var vBody=el("tbody");(sh.vocabDefinitions||[]).forEach(function(v){var tr=el("tr");var th=el("th","",v.term);th.scope="row";tr.appendChild(th);tr.appendChild(el("td","",v.def));vBody.appendChild(tr);});vTbl.appendChild(vBody);vSec.appendChild(vTbl);app.appendChild(vSec);',
      'var p1=el("section","card");p1.appendChild(el("h2","","Part 1: Prior Knowledge Questions"));',
      'sh.priorKnowledge.forEach(function(q,i){var lb=el("label","q-lbl",(i+1)+". "+q);lb.setAttribute("for","pk-"+i);var ta=el("textarea","ta","");ta.id="pk-"+i;ta.rows=2;p1.appendChild(lb);p1.appendChild(ta);});',
      'app.appendChild(p1);',
      'if(sh.warmUp){var p2=el("section","card");p2.appendChild(el("h2","","Part 2: "+sh.warmUp.title));p2.appendChild(el("p","meta",sh.warmUp.setup));sh.warmUp.prompts.forEach(function(q,i){var lb=el("label","q-lbl",(i+1)+". "+q);lb.setAttribute("for","wu-"+i);var ta=el("textarea","ta","");ta.id="wu-"+i;ta.rows=2;p2.appendChild(lb);p2.appendChild(ta);});app.appendChild(p2);}',
      'function buildActivitySection(partNum,act,prefix){',
      '  var sec=el("section","card");sec.appendChild(el("h2","","Part "+partNum+": "+act.title));',
      '  sec.appendChild(el("p","meta",act.setup));',
      '  var tbl=el("table","tbl");var thead=el("thead");var htr=el("tr");',
      '  act.tableHeaders.forEach(function(h){var th=el("th","",h);th.scope="col";htr.appendChild(th);});',
      '  thead.appendChild(htr);tbl.appendChild(thead);var tb=el("tbody");',
      '  act.tableRows.forEach(function(r){var tr=el("tr");var rth=el("th","",r);rth.scope="row";tr.appendChild(rth);for(var ci=1;ci<act.tableHeaders.length;ci++){var td=el("td");var ti=el("input","cell-in","");ti.type="text";ti.setAttribute("aria-label",r+" "+act.tableHeaders[ci]);td.appendChild(ti);tr.appendChild(td);}tb.appendChild(tr);});',
      '  tbl.appendChild(tb);sec.appendChild(tbl);',
      '  act.analysis.forEach(function(aq,ai){var lb=el("label","q-lbl",(ai+1)+". "+aq);lb.setAttribute("for",prefix+"-a-"+ai);var ta=el("textarea","ta","");ta.id=prefix+"-a-"+ai;ta.rows=2;sec.appendChild(lb);sec.appendChild(ta);});',
      '  return sec;',
      '}',
      'app.appendChild(buildActivitySection(3,sh.activityA,"actA"));',
      'var p4=buildActivitySection(4,sh.activityB,"actB");',
      'var cerLbl=el("label","q-lbl","Claim–Evidence–Reasoning (CER): "+sh.cerPrompt);cerLbl.setAttribute("for","ex-cer");',
      'var cerTa=el("textarea","ta","");cerTa.id="ex-cer";cerTa.rows=3;p4.appendChild(cerLbl);p4.appendChild(cerTa);',
      'app.appendChild(p4);',
      'var p5=el("section","card");p5.appendChild(el("h2","","Part 5: 5-Question Assessment Check (Auto-Graded)"));',
      'var controls=[];var letters="ABCD";',
      'items.forEach(function(it,idx){',
      '  var blk=el("article","q-blk");blk.appendChild(el("p","q-lbl",(idx+1)+". "+it.prompt));',
      '  var grp=el("div","opts");grp.setAttribute("role","radiogroup");grp.setAttribute("aria-label","Question "+(idx+1));',
      '  it.choices.forEach(function(ch,ci){var lb=el("label","opt");var r=el("input","","");r.type="radio";r.name="q_"+idx;r.value=ch;lb.appendChild(r);lb.appendChild(document.createTextNode(" "+letters.charAt(ci)+". "+ch));grp.appendChild(lb);});',
      '  var fb=el("p","fb","");fb.hidden=true;blk.appendChild(grp);blk.appendChild(fb);p5.appendChild(blk);',
      '  controls.push({item:it,getValue:function(){var c=grp.querySelector("input:checked");return c?c.value:"";},fb:fb});',
      '});',
      'var actRow=el("div","tools");',
      'var chkBtn=el("button","btn btn-primary","Check 5-Question Assessment");chkBtn.type="button";chkBtn.id="ex-check";',
      'var saveBtn=el("button","btn","Save Results CSV (for Add up results)");saveBtn.type="button";saveBtn.id="ex-save";saveBtn.disabled=true;',
      'var statusEl=el("p","meta","");statusEl.id="ex-status";statusEl.setAttribute("role","status");statusEl.setAttribute("aria-live","polite");',
      'actRow.appendChild(chkBtn);actRow.appendChild(saveBtn);p5.appendChild(actRow);p5.appendChild(statusEl);app.appendChild(p5);',
      'chkBtn.addEventListener("click",function(){',
      '  tries+=1;var right=0;',
      '  controls.forEach(function(c,i){var v=c.getValue(),ok=v===c.item.answer;if(ok)right+=1;if(tries===1)firstCorrect[i]=ok;c.fb.hidden=false;c.fb.className="fb "+(ok?"ok":"miss");c.fb.textContent=ok?("Correct! "+c.item.rationale):(v?"Not quite — review your lab data and try again.":"Choose an answer above.");});',
      '  var now=Date.now(),durMs=Math.max(1000,now-startedAt),code=cleanCode(codeIn.value);',
      '  lastResult={code:code,sid:"stemex-"+now.toString(36),startedLocal:isoLocal(startedAt),finishedLocal:isoLocal(now),durS:Math.round(durMs/1000),rows:controls.map(function(c,i){var v=c.getValue(),ok=v===c.item.answer;return {n:i+1,itemId:"exit_ticket-"+pad2(i+1),word:c.item.prompt,target:c.item.answer,resp:v,ok:ok,ft:ok&&!!firstCorrect[i],std:c.item.standard,ms:Math.round(durMs/controls.length)};})};',
      '  statusEl.textContent="Score: "+right+" of "+controls.length+" correct ("+Math.round(right/controls.length*100)+"%). Press Save Results CSV to turn in to your teacher.";',
      '  saveBtn.disabled=false;',
      '});',
      'saveBtn.addEventListener("click",function(){',
      '  if(!lastResult)return;',
      '  var hdrCols=["format","session_id","packet_id","packet_version","form","mode","learner","started_local","finished_local","duration_s","item_n","item_id","activity","activity_title","scored","word","target","responses","correct","first_try","tries","time_ms","supports","flag"];',
      '  var lines=[hdrCols.join(",")];',
      '  lastResult.rows.forEach(function(r){var sup="offline_quiz;ngss_exploration;std:"+r.std+";csv_quote_v1";lines.push(["alloflow-packet-result/1",lastResult.sid,lesson.lessonId,"2",lesson.form,"practice",lastResult.code,lastResult.startedLocal,lastResult.finishedLocal,lastResult.durS,r.n,r.itemId,"exit_ticket","Quick Check","1",r.word,r.target,r.resp,r.ok?"1":"0",r.ft?"1":"0",tries,r.ms,sup,r.ok?"":"review"].map(csvCell).join(","));});',
      '  var csv="\\ufeff"+lines.join("\\r\\n")+"\\r\\n";',
      '  var blob=new Blob([csv],{type:"text/csv;charset=utf-8"});var url=URL.createObjectURL(blob);var a=document.createElement("a");a.href=url;a.download=lesson.lessonId+"-"+lastResult.code.replace(/[^A-Za-z0-9._-]+/g,"-")+".csv";document.body.appendChild(a);a.click();a.remove();setTimeout(function(){try{URL.revokeObjectURL(url);}catch(_){}},5000);',
      '  statusEl.textContent="Saved CSV results for "+lastResult.code+".";',
      '});',
      '})();'
    ].join('\n');

    var digest = core.sha256(utf8Bytes(scriptBody));
    var csp = "default-src 'none'; script-src 'sha256-" + digest.base64 + "'; style-src 'unsafe-inline'; img-src data:; connect-src 'none'; object-src 'none'; form-action 'none'; base-uri 'none'";
    var manifest = {
      kind: 'alloflow-packet-manifest',
      version: 1,
      packet: {
        id: packetId,
        version: '2',
        mode: 'practice',
        title: 'Exploration: ' + s.title
      },
      csp: csp,
      scriptSha256: digest.hex
    };

    return '<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width,initial-scale=1">\n' +
      '<meta http-equiv="Content-Security-Policy" content="' + csp + '">\n' +
      '<meta name="referrer" content="no-referrer">\n' +
      '<title>Exploration: ' + escHtml(s.title) + '</title>\n' +
      '<style>:root{color-scheme:light}body{font-family:system-ui,-apple-system,Segoe UI,sans-serif;background:#f8fafc;color:#0f172a;margin:0;padding:16px;line-height:1.5}body.lg{font-size:1.18rem}body.hc{background:#000;color:#fff}body.hc .card{background:#000;border-color:#ff0}body.hc .btn,body.hc input,body.hc textarea{background:#000;color:#ff0;border-color:#ff0}' +
      '#app{max-width:820px;margin:0 auto}.top{margin-bottom:14px}.badges{font-size:.82rem;font-weight:700;color:#1e40af;margin:0 0 4px}h1{font-size:1.5rem;margin:0 0 6px}h2{font-size:1.12rem;margin:0 0 8px;color:#1e3a8a}.meta{font-size:.9rem;color:#475569;margin:4px 0 8px}' +
      '.card{background:#fff;border:1px solid #cbd5e1;border-radius:12px;padding:14px 16px;margin-bottom:14px}.tools{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px}' +
      '.btn{min-height:44px;padding:8px 14px;border-radius:8px;border:1px solid #94a3b8;background:#fff;color:#0f172a;font-weight:700;cursor:pointer}.btn-primary{background:#1d4ed8;border-color:#1d4ed8;color:#fff}.btn:disabled{opacity:.5;cursor:not-allowed}' +
      '.q-lbl{display:block;font-weight:700;margin:10px 0 4px}.inp,.ta,.cell-in{width:100%;box-sizing:border-box;border:1px solid #94a3b8;border-radius:6px;padding:8px;font:inherit}.tbl{width:100%;max-width:100%;table-layout:fixed;border-collapse:collapse;margin:8px 0}.tbl th,.tbl td{border:1px solid #94a3b8;padding:6px;text-align:left;overflow-wrap:anywhere;word-break:break-word}.tbl th{background:#eef2ff}' +
      '.q-blk{border-top:1px solid #e2e8f0;padding-top:10px;margin-top:10px}.opts{display:grid;gap:6px;margin:6px 0}.opt{display:flex;align-items:flex-start;gap:8px;min-height:44px;padding:8px;border:1px solid #cbd5e1;border-radius:8px;cursor:pointer}.fb{font-weight:700;margin:6px 0}.fb.ok{color:#166534}.fb.miss{color:#991b1b}:focus-visible{outline:3px solid #1d4ed8;outline-offset:2px}@media (prefers-reduced-motion: reduce){*,*::before,*::after{animation-duration:0.01ms!important;animation-iteration-count:1!important;transition-duration:0.01ms!important;scroll-behavior:auto!important}}@media (forced-colors: active){body,.card,.btn,.opt,.inp,.ta,.cell-in,.tbl th,.tbl td{background:Canvas;color:CanvasText;border-color:CanvasText}.btn-primary{background:Highlight;color:HighlightText;border-color:Highlight}}@media print{.tools{display:none}}</style>\n' +
      '</head>\n<body>\n<main id="app"><p>Turn on JavaScript to complete this offline exploration sheet.</p></main>\n' +
      '<script type="application/json" id="packet-manifest">' + safeJsonForScript(manifest) + '</script>\n' +
      '<script>' + scriptBody + '</script>\n' +
      '</body>\n</html>\n';
  }

  // ===========================================================================
  // STEM INVESTIGATION CASE EXPORTERS (ZERO-SCRIPT PRINTABLE + SHA-256 INTERACTIVE)
  // ===========================================================================
  function buildPrintableStemCaseHtml(caseId, opts) {
    var c = typeof caseId === 'object' ? caseId : getCaseById(caseId);
    if (!c) throw new Error('Unknown STEM Investigation Case: ' + caseId);
    var o = opts || {};
    var includeKey = o.includeTeacherKey !== false && o.includeKey !== false;
    var pageSize = o.pageSize === 'a4' ? 'A4' : 'letter';
    var letters = 'ABCD';

    var vocabRows = c.vocabDefinitions.map(function (v) {
      return '<tr><td><strong>' + escHtml(v.term) + '</strong></td><td>' + escHtml(v.def) + '</td></tr>';
    }).join('\n');

    var evHeaders = c.evidenceLog.tableHeaders.map(function (h) { return '<th scope="col">' + escHtml(h) + '</th>'; }).join('');
    var evRows = c.evidenceLog.tableRows.map(function (r) {
      var tds = '<td><strong>' + escHtml(r) + '</strong></td>';
      for (var ci = 1; ci < c.evidenceLog.tableHeaders.length; ci++) tds += '<td class="fill">&nbsp;</td>';
      return '<tr>' + tds + '</tr>';
    }).join('\n');

    var hypRows = c.hypotheses.map(function (h) {
      return '<tr><td><strong>' + escHtml(h.label) + '</strong><br>' + escHtml(h.claim) + '</td>' +
        '<td>' + escHtml(h.expectedIfTrue) + '</td>' +
        '<td>&#9744; Supported<br>&#9744; Refuted</td></tr>';
    }).join('\n');

    var checklistHtml = c.cerReport.evidenceChecklist.map(function (item) {
      return '<li>&#9744; ' + escHtml(item) + '</li>';
    }).join('\n');

    var assessHtml = c.assessment.map(function (it, i) {
      var ch = it.choices.map(function (chText, ci) {
        return '<li><span class="chk">&#9744;</span> <strong>' + letters.charAt(ci) + '.</strong> ' + escHtml(chText) + '</li>';
      }).join('');
      return '<li class="q-item"><p><strong>' + (i + 1) + '.</strong> ' + escHtml(it.q) + '</p><ul class="opts">' + ch + '</ul></li>';
    }).join('\n');

    var keyHtml = !includeKey ? '' : (
      '<section class="key-page">\n' +
      '<h2>Teacher Rubric &amp; Answer Key — ' + escHtml(c.title) + '</h2>\n' +
      '<p class="meta"><strong>Role:</strong> ' + escHtml(c.role) + ' · <strong>Standard:</strong> ' + escHtml(c.standardLabel) + ' · <strong>Simulation:</strong> ' + escHtml(c.simName) + ' (<code>' + escHtml(c.simFile) + '</code>)</p>\n' +
      '<div class="box"><strong>Facilitation &amp; Maine Context:</strong> ' + escHtml(c.teacherNotes) + '</div>\n' +
      '<h3>Hypothesis Evaluation Key</h3>\n' +
      '<table aria-label="Case hypothesis evaluation key"><thead><tr><th scope="col">Hypothesis</th><th scope="col">Verdict</th><th scope="col">Scientific Rationale</th></tr></thead><tbody>\n' +
      c.hypotheses.map(function (h) {
        return '<tr><td><strong>' + escHtml(h.label) + '</strong></td><td><strong>' + (h.supported ? 'SUPPORTED' : 'REFUTED') + '</strong></td><td>' + escHtml(h.rationale) + '</td></tr>';
      }).join('\n') +
      '\n</tbody></table>\n' +
      '<div class="box"><strong>CER Report Scoring Rubric:</strong> ' + escHtml(c.cerReport.rubricNotes) + '</div>\n' +
      '<h3>5-Question Case Mastery Check Key</h3>\n' +
      '<table aria-label="Assessment teacher answer key"><thead><tr><th scope="col">#</th><th scope="col">Correct Answer</th><th scope="col">Rationale</th></tr></thead><tbody>\n' +
      c.assessment.map(function (it, i) {
        return '<tr><td><strong>' + (i + 1) + '</strong></td><td><strong>' + letters.charAt(it.a) + '.</strong> ' + escHtml(it.choices[it.a]) + '</td><td>' + escHtml(it.exp) + '</td></tr>';
      }).join('\n') +
      '\n</tbody></table>\n</section>\n'
    );

    return '<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n' +
      '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; img-src data:; script-src \'none\'; connect-src \'none\'; object-src \'none\'; base-uri \'none\'; form-action \'none\'">\n' +
      '<meta name="referrer" content="no-referrer">\n' +
      '<title>' + escHtml(c.title) + ' — Maine STEM Investigation Case</title>\n' +
      '<style>@page{size:' + pageSize + ';margin:14mm}body{font-family:system-ui,-apple-system,Segoe UI,sans-serif;color:#111;margin:16px auto;max-width:780px;line-height:1.45;font-size:13.5px}' +
      'h1{font-size:1.35rem;margin:0 0 4px}h2{font-size:1.08rem;margin:16px 0 6px;border-bottom:1.5px solid #0f5132;padding-bottom:2px;color:#0f5132}h3{font-size:.98rem;margin:12px 0 6px}' +
      '.meta{font-size:.88rem;color:#333;margin:0 0 10px}.badge{display:inline-block;border:1px solid #0f5132;border-radius:4px;padding:1px 6px;font-weight:700;font-size:.8rem;margin-right:6px}' +
      '.box{border:1px solid #94a3b8;background:#f8fafc;border-radius:6px;padding:8px 10px;margin:8px 0}' +
      'ol{padding-left:18px;margin:6px 0}ul.opts,ul.chk-list{list-style:none;padding-left:14px;margin:4px 0 10px}ul.opts li,ul.chk-list li{margin:2px 0}' +
      '.line{border-bottom:1px solid #555;height:22px;margin:4px 0}table{width:100%;border-collapse:collapse;margin:8px 0}th,td{border:1px solid #333;padding:6px 8px;text-align:left;vertical-align:top;font-size:.88rem}th{background:#ecfdf5}td.fill{min-height:26px;height:26px}' +
      '.q-item{break-inside:avoid}.key-page{page-break-before:always;margin-top:20px;padding-top:12px;border-top:2px dashed #666}:focus-visible{outline:3px solid #0f5132;outline-offset:2px}' +
      '@media (prefers-reduced-motion: reduce){*,*::before,*::after{animation-duration:0.01ms!important;animation-iteration-count:1!important;transition-duration:0.01ms!important;scroll-behavior:auto!important}}' +
      '@media (forced-colors: active){body,.box,table,th,td,.badge{background:Canvas;color:CanvasText;border-color:CanvasText}h2{color:CanvasText;border-bottom-color:CanvasText}.line{border-bottom-color:CanvasText}}' +
      '@media print{body{margin:0}.key-page{border-top:none}}</style>\n' +
      '</head>\n<body>\n<main>\n' +
      '<p class="meta"><span class="badge">STEM Case</span><span class="badge">Role: ' + escHtml(c.role) + '</span><span class="badge">' + escHtml(c.standardLabel) + '</span><span class="badge">Grades ' + escHtml(c.gradeBand) + '</span></p>\n' +
      '<h1>' + escHtml(c.title) + '</h1>\n' +
      '<p class="meta"><strong>Code Name:</strong> _______________________ &nbsp; <strong>Site:</strong> ' + escHtml(c.location) + ' &nbsp; <strong>Paired Lab:</strong> ' + escHtml(c.simName) + '</p>\n' +
      '<div class="box"><strong>Mission Briefing — ' + escHtml(c.briefing.headline) + '</strong><p>' + escHtml(c.briefing.phenomenon) + ' ' + escHtml(c.briefing.scenario) + '</p><p><strong>Mission Objective:</strong> ' + escHtml(c.briefing.missionObjective) + '</p><p><strong>Key Metrics Tracked:</strong> ' + escHtml(c.briefing.keyMetrics.join(' · ')) + '</p></div>\n' +
      '<h2>Case Vocabulary</h2>\n<table aria-label="Case vocabulary definitions"><thead><tr><th scope="col">Term</th><th scope="col">Definition</th></tr></thead><tbody>\n' + vocabRows + '\n</tbody></table>\n' +
      '<h2>Step 1: ' + escHtml(c.evidenceLog.title) + '</h2>\n<p>' + escHtml(c.evidenceLog.setup) + '</p>\n' +
      '<table aria-label="' + escHtml(c.evidenceLog.title || 'Evidence log') + '"><thead><tr>' + evHeaders + '</tr></thead><tbody>\n' + evRows + '\n</tbody></table>\n' +
      '<ol>' + c.evidenceLog.guidingQuestions.map(function (q) { return '<li>' + escHtml(q) + '<div class="line"></div><div class="line"></div></li>'; }).join('') + '</ol>\n' +
      '<h2>Step 2: Hypothesis Testing Matrix</h2>\n<p>Compare the three competing claims below against your recorded simulation evidence:</p>\n' +
      '<table aria-label="Hypothesis testing matrix"><thead><tr><th scope="col">Competing Claim</th><th scope="col">What Evidence Would Show If True</th><th scope="col">Verdict</th></tr></thead><tbody>\n' + hypRows + '\n</tbody></table>\n' +
      '<h2>Step 3: Guided CER Scientific Report</h2>\n' +
      '<div class="box"><p><strong>Report Prompt:</strong> ' + escHtml(c.cerReport.prompt) + '</p>' +
      '<p><strong>Claim Starter:</strong> <em>' + escHtml(c.cerReport.claimStarter) + '</em></p><div class="line"></div><div class="line"></div>' +
      '<p><strong>Evidence Checklist:</strong></p><ul class="chk-list">' + checklistHtml + '</ul><div class="line"></div><div class="line"></div>' +
      '<p><strong>Scientific Reasoning:</strong> ' + escHtml(c.cerReport.reasoningPrompt) + '</p><div class="line"></div><div class="line"></div><div class="line"></div></div>\n' +
      '<h2>Step 4: 5-Question Case Mastery Check</h2>\n<ol class="q-list">' + assessHtml + '</ol>\n' +
      keyHtml +
      '</main>\n</body>\n</html>\n';
  }

  function buildInteractiveStemCaseHtml(caseId, opts) {
    var c = typeof caseId === 'object' ? caseId : getCaseById(caseId);
    if (!c) throw new Error('Unknown STEM Investigation Case: ' + caseId);
    var core = resolveVerifyCore(opts);
    var packetId = 'stem-case-' + slugify(c.id);
    var payload = {
      lessonId: packetId,
      revision: '1',
      title: 'STEM Case: ' + c.title,
      mode: 'practice',
      form: 'stem-case',
      stemCase: {
        id: c.id,
        title: c.title,
        role: c.role,
        location: c.location,
        gradeBand: c.gradeBand,
        domain: c.domain,
        standardLabel: c.standardLabel,
        standardTag: c.standardTag,
        simName: c.simName,
        simKey: c.simKey,
        briefing: c.briefing,
        vocabDefinitions: c.vocabDefinitions,
        evidenceLog: c.evidenceLog,
        hypotheses: c.hypotheses,
        cerReport: c.cerReport
      },
      blocks: [{
        activity: 'exit_ticket',
        items: c.assessment.map(function (it, idx) {
          return {
            n: idx + 1,
            type: 'mc',
            standard: c.standardTag,
            prompt: it.q,
            choices: it.choices.slice(),
            answer: it.choices[it.a],
            rationale: it.exp
          };
        })
      }]
    };

    var scriptBody = [
      '(function(){',
      '"use strict";',
      'var lesson=' + safeJsonForScript(payload) + ';',
      'var labels={};',
      'var sc=lesson.stemCase;',
      'var items=lesson.blocks[0].items;',
      'var startedAt=Date.now();',
      'var tries=0;',
      'var firstCorrect={};',
      'var lastResult=null;',
      'var app=document.getElementById("app");',
      'if(!app)return;',
      'function el(tag,cls,txt){var n=document.createElement(tag);if(cls)n.className=cls;if(txt!=null)n.textContent=txt;return n;}',
      'function pad2(n){return String(n).padStart(2,"0");}',
      'function isoLocal(ms){var d=new Date(ms);return d.getFullYear()+"-"+pad2(d.getMonth()+1)+"-"+pad2(d.getDate())+"T"+pad2(d.getHours())+":"+pad2(d.getMinutes())+":"+pad2(d.getSeconds());}',
      'function csvCell(v){var x=String(v==null?"":v);if(/^[ \\t\\r\\n]*[=+\\-@|]|^[\\t\\r]/.test(x))x="\'"+x;if(/[",\\r\\n]/.test(x))return "\\""+x.replace(/"/g,"\\"\\"")+"\\"";return x;}',
      'function cleanCode(t){return String(t||"").replace(/[^\\w ._-]+/g,"").replace(/\\s+/g," ").trim().slice(0,40)||"Student";}',
      'app.replaceChildren();',
      'var hdr=el("header","top");',
      'hdr.appendChild(el("p","badges","STEM Case · Role: "+sc.role+" · "+sc.standardLabel+" · Grades "+sc.gradeBand));',
      'hdr.appendChild(el("h1","",sc.title));',
      'hdr.appendChild(el("p","meta","Site: "+sc.location+" · Paired AlloFlow Lab: "+sc.simName+" · Offline · Zero AI · Zero network."));',
      'var topTools=el("div","tools");',
      'var szBtn=el("button","btn","Larger text (A+)");szBtn.type="button";szBtn.setAttribute("aria-pressed","false");',
      'szBtn.addEventListener("click",function(){var on=document.body.classList.toggle("lg");szBtn.setAttribute("aria-pressed",String(on));});',
      'var hcBtn=el("button","btn","High contrast");hcBtn.type="button";hcBtn.setAttribute("aria-pressed","false");',
      'hcBtn.addEventListener("click",function(){var on=document.body.classList.toggle("hc");hcBtn.setAttribute("aria-pressed",String(on));});',
      'var prBtn=el("button","btn","Print my completed case");prBtn.type="button";prBtn.addEventListener("click",function(){try{window.print();}catch(_){}});',
      'topTools.appendChild(szBtn);topTools.appendChild(hcBtn);topTools.appendChild(prBtn);hdr.appendChild(topTools);app.appendChild(hdr);',
      'var idBox=el("div","card");',
      'var codeLbl=el("label","","Investigator code name (never type your real name)");codeLbl.setAttribute("for","case-code");',
      'var codeIn=el("input","inp","");codeIn.id="case-code";codeIn.type="text";codeIn.maxLength=40;codeIn.autocomplete="off";codeIn.placeholder="e.g., HarborSeal4";',
      'idBox.appendChild(codeLbl);idBox.appendChild(codeIn);app.appendChild(idBox);',
      'var brief=el("section","card");',
      'brief.appendChild(el("h2","","Mission Briefing: "+sc.briefing.headline));',
      'brief.appendChild(el("p","",sc.briefing.phenomenon));',
      'brief.appendChild(el("p","",sc.briefing.scenario));',
      'brief.appendChild(el("p","meta","Mission Objective: "+sc.briefing.missionObjective));',
      'brief.appendChild(el("p","vocab","Key Metrics: "+sc.briefing.keyMetrics.join(" · ")));',
      'app.appendChild(brief);',
      'var vSec=el("section","card");vSec.appendChild(el("h2","","Case Vocabulary"));',
      'var vTbl=el("table","tbl");var vHd=el("thead");var vHr=el("tr");var vh1=el("th","","Term");vh1.scope="col";var vh2=el("th","","Definition");vh2.scope="col";vHr.appendChild(vh1);vHr.appendChild(vh2);vHd.appendChild(vHr);vTbl.appendChild(vHd);',
      'var vBd=el("tbody");sc.vocabDefinitions.forEach(function(v){var tr=el("tr");var th=el("th","",v.term);th.scope="row";tr.appendChild(th);tr.appendChild(el("td","",v.def));vBd.appendChild(tr);});vTbl.appendChild(vBd);vSec.appendChild(vTbl);app.appendChild(vSec);',
      'var s1=el("section","card");s1.appendChild(el("h2","","Step 1: "+sc.evidenceLog.title));',
      's1.appendChild(el("p","meta",sc.evidenceLog.setup));',
      'var eTbl=el("table","tbl");var eHd=el("thead");var eHr=el("tr");',
      'sc.evidenceLog.tableHeaders.forEach(function(h){var th=el("th","",h);th.scope="col";eHr.appendChild(th);});',
      'eHd.appendChild(eHr);eTbl.appendChild(eHd);var eBd=el("tbody");',
      'sc.evidenceLog.tableRows.forEach(function(r){var tr=el("tr");var th=el("th","",r);th.scope="row";tr.appendChild(th);for(var ci=1;ci<sc.evidenceLog.tableHeaders.length;ci++){var td=el("td");var ti=el("input","cell-in","");ti.type="text";ti.setAttribute("aria-label",r+" "+sc.evidenceLog.tableHeaders[ci]);td.appendChild(ti);tr.appendChild(td);}eBd.appendChild(tr);});',
      'eTbl.appendChild(eBd);s1.appendChild(eTbl);',
      'sc.evidenceLog.guidingQuestions.forEach(function(gq,gi){var lb=el("label","q-lbl",(gi+1)+". "+gq);lb.setAttribute("for","ev-q-"+gi);var ta=el("textarea","ta","");ta.id="ev-q-"+gi;ta.rows=2;s1.appendChild(lb);s1.appendChild(ta);});',
      'app.appendChild(s1);',
      'var s2=el("section","card");s2.appendChild(el("h2","","Step 2: Hypothesis Testing"));',
      's2.appendChild(el("p","meta","Compare the competing claims below against your simulation evidence and choose the claim supported by data:"));',
      'var hGrp=el("div","opts");hGrp.setAttribute("role","radiogroup");hGrp.setAttribute("aria-label","Competing scientific hypotheses");',
      'sc.hypotheses.forEach(function(h){var lb=el("label","opt");var r=el("input","","");r.type="radio";r.name="case_hyp";r.value=h.id;var wrap=el("span","");wrap.appendChild(el("strong","",h.label+": "));wrap.appendChild(document.createTextNode(h.claim+" (If true: "+h.expectedIfTrue+")"));lb.appendChild(r);lb.appendChild(wrap);hGrp.appendChild(lb);});',
      'var hBtn=el("button","btn","Evaluate Selected Hypothesis");hBtn.type="button";hBtn.id="case-hyp-check";',
      'var hFb=el("p","fb","");hFb.id="case-hyp-fb";hFb.setAttribute("role","status");hFb.setAttribute("aria-live","polite");hFb.hidden=true;',
      'hBtn.addEventListener("click",function(){var sel=hGrp.querySelector("input:checked");if(!sel){hFb.hidden=false;hFb.className="fb miss";hFb.textContent="Select one hypothesis above first.";return;}var hit=null;for(var i=0;i<sc.hypotheses.length;i++){if(sc.hypotheses[i].id===sel.value)hit=sc.hypotheses[i];}if(!hit)return;hFb.hidden=false;hFb.className="fb "+(hit.supported?"ok":"miss");hFb.textContent=(hit.supported?"Evidence Match! ":"Not Supported — ")+hit.rationale;});',
      's2.appendChild(hGrp);s2.appendChild(hBtn);s2.appendChild(hFb);app.appendChild(s2);',
      'var s3=el("section","card");s3.appendChild(el("h2","","Step 3: Guided CER Scientific Report"));',
      's3.appendChild(el("p","meta",sc.cerReport.prompt));',
      'var clLbl=el("label","q-lbl","Claim (starter: "+sc.cerReport.claimStarter+")");clLbl.setAttribute("for","cer-claim");',
      'var clTa=el("textarea","ta","");clTa.id="cer-claim";clTa.rows=2;clTa.placeholder=sc.cerReport.claimStarter;',
      's3.appendChild(clLbl);s3.appendChild(clTa);',
      's3.appendChild(el("p","q-lbl","Evidence Checklist (check off each item as you include it):"));',
      'sc.cerReport.evidenceChecklist.forEach(function(item,ci){var lb=el("label","opt");var cb=el("input","","");cb.type="checkbox";cb.id="ev-chk-"+ci;lb.appendChild(cb);lb.appendChild(document.createTextNode(" "+item));s3.appendChild(lb);});',
      'var evLbl=el("label","q-lbl","Evidence (numbers and observations from your Evidence Log)");evLbl.setAttribute("for","cer-ev");',
      'var evTa=el("textarea","ta","");evTa.id="cer-ev";evTa.rows=3;s3.appendChild(evLbl);s3.appendChild(evTa);',
      'var reLbl=el("label","q-lbl","Reasoning ("+sc.cerReport.reasoningPrompt+")");reLbl.setAttribute("for","cer-re");',
      'var reTa=el("textarea","ta","");reTa.id="cer-re";reTa.rows=3;s3.appendChild(reLbl);s3.appendChild(reTa);',
      'app.appendChild(s3);',
      'var s4=el("section","card");s4.appendChild(el("h2","","Step 4: 5-Question Case Mastery Check (Auto-Graded)"));',
      'var controls=[];var letters="ABCD";',
      'items.forEach(function(it,idx){',
      '  var blk=el("article","q-blk");blk.appendChild(el("p","q-lbl",(idx+1)+". "+it.prompt));',
      '  var grp=el("div","opts");grp.setAttribute("role","radiogroup");grp.setAttribute("aria-label","Case Question "+(idx+1));',
      '  it.choices.forEach(function(ch,ci){var lb=el("label","opt");var r=el("input","","");r.type="radio";r.name="cq_"+idx;r.value=ch;lb.appendChild(r);lb.appendChild(document.createTextNode(" "+letters.charAt(ci)+". "+ch));grp.appendChild(lb);});',
      '  var fb=el("p","fb","");fb.hidden=true;blk.appendChild(grp);blk.appendChild(fb);s4.appendChild(blk);',
      '  controls.push({item:it,getValue:function(){var ch=grp.querySelector("input:checked");return ch?ch.value:"";},fb:fb});',
      '});',
      'var actRow=el("div","tools");',
      'var chkBtn=el("button","btn btn-primary","Check Case Mastery");chkBtn.type="button";chkBtn.id="case-check";',
      'var saveBtn=el("button","btn","Save Case Results CSV (for Add up results)");saveBtn.type="button";saveBtn.id="case-save";saveBtn.disabled=true;',
      'var statusEl=el("p","meta","");statusEl.id="case-status";statusEl.setAttribute("role","status");statusEl.setAttribute("aria-live","polite");',
      'actRow.appendChild(chkBtn);actRow.appendChild(saveBtn);s4.appendChild(actRow);s4.appendChild(statusEl);app.appendChild(s4);',
      'chkBtn.addEventListener("click",function(){',
      '  tries+=1;var right=0;',
      '  controls.forEach(function(c,i){var v=c.getValue(),ok=v===c.item.answer;if(ok)right+=1;if(tries===1)firstCorrect[i]=ok;c.fb.hidden=false;c.fb.className="fb "+(ok?"ok":"miss");c.fb.textContent=ok?("Correct! "+c.item.rationale):(v?"Not quite — recheck your evidence log and try again.":"Choose an answer above.");});',
      '  var now=Date.now(),durMs=Math.max(1000,now-startedAt),code=cleanCode(codeIn.value);',
      '  lastResult={code:code,sid:"stemcase-"+now.toString(36),startedLocal:isoLocal(startedAt),finishedLocal:isoLocal(now),durS:Math.round(durMs/1000),rows:controls.map(function(c,i){var v=c.getValue(),ok=v===c.item.answer;return {n:i+1,itemId:"exit_ticket-"+pad2(i+1),word:c.item.prompt,target:c.item.answer,resp:v,ok:ok,ft:ok&&!!firstCorrect[i],std:c.item.standard,ms:Math.round(durMs/controls.length)};})};',
      '  statusEl.textContent="Case Mastery Score: "+right+" of "+controls.length+" correct ("+Math.round(right/controls.length*100)+"%). Press Save Case Results CSV to turn in to your teacher.";',
      '  saveBtn.disabled=false;',
      '});',
      'saveBtn.addEventListener("click",function(){',
      '  if(!lastResult)return;',
      '  var hdrCols=["format","session_id","packet_id","packet_version","form","mode","learner","started_local","finished_local","duration_s","item_n","item_id","activity","activity_title","scored","word","target","responses","correct","first_try","tries","time_ms","supports","flag"];',
      '  var lines=[hdrCols.join(",")];',
      '  lastResult.rows.forEach(function(r){var sup="offline_quiz;stem_case;std:"+r.std+";csv_quote_v1";lines.push(["alloflow-packet-result/1",lastResult.sid,lesson.lessonId,"1",lesson.form,"practice",lastResult.code,lastResult.startedLocal,lastResult.finishedLocal,lastResult.durS,r.n,r.itemId,"exit_ticket","STEM Case Check","1",r.word,r.target,r.resp,r.ok?"1":"0",r.ft?"1":"0",tries,r.ms,sup,r.ok?"":"review"].map(csvCell).join(","));});',
      '  var csv="\\ufeff"+lines.join("\\r\\n")+"\\r\\n";',
      '  var blob=new Blob([csv],{type:"text/csv;charset=utf-8"});var url=URL.createObjectURL(blob);var a=document.createElement("a");a.href=url;a.download=lesson.lessonId+"-"+lastResult.code.replace(/[^A-Za-z0-9._-]+/g,"-")+".csv";document.body.appendChild(a);a.click();a.remove();setTimeout(function(){try{URL.revokeObjectURL(url);}catch(_){}},5000);',
      '  statusEl.textContent="Saved Case CSV results for "+lastResult.code+".";',
      '});',
      '})();'
    ].join('\n');

    var digest = core.sha256(utf8Bytes(scriptBody));
    var csp = "default-src 'none'; script-src 'sha256-" + digest.base64 + "'; style-src 'unsafe-inline'; img-src data:; connect-src 'none'; object-src 'none'; form-action 'none'; base-uri 'none'";
    var manifest = {
      kind: 'alloflow-packet-manifest',
      version: 1,
      packet: {
        id: packetId,
        version: '1',
        mode: 'practice',
        title: 'STEM Case: ' + c.title
      },
      csp: csp,
      scriptSha256: digest.hex
    };

    return '<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width,initial-scale=1">\n' +
      '<meta http-equiv="Content-Security-Policy" content="' + csp + '">\n' +
      '<meta name="referrer" content="no-referrer">\n' +
      '<title>STEM Case: ' + escHtml(c.title) + '</title>\n' +
      '<style>:root{color-scheme:light}body{font-family:system-ui,-apple-system,Segoe UI,sans-serif;background:#f8fafc;color:#0f172a;margin:0;padding:16px;line-height:1.5}body.lg{font-size:1.18rem}body.hc{background:#000;color:#fff}body.hc .card{background:#000;border-color:#ff0}body.hc .btn,body.hc input,body.hc textarea{background:#000;color:#ff0;border-color:#ff0}' +
      '#app{max-width:840px;margin:0 auto}.top{margin-bottom:14px}.badges{font-size:.82rem;font-weight:700;color:#0f5132;margin:0 0 4px}h1{font-size:1.5rem;margin:0 0 6px}h2{font-size:1.12rem;margin:0 0 8px;color:#0f5132}.meta{font-size:.9rem;color:#475569;margin:4px 0 8px}' +
      '.card{background:#fff;border:1px solid #cbd5e1;border-radius:12px;padding:14px 16px;margin-bottom:14px}.vocab{font-size:.9rem;font-weight:600;color:#0f766e;margin:8px 0 0}.tools{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px}' +
      '.btn{min-height:44px;padding:8px 14px;border-radius:8px;border:1px solid #94a3b8;background:#fff;color:#0f172a;font-weight:700;cursor:pointer}.btn-primary{background:#0f5132;border-color:#0f5132;color:#fff}.btn:disabled{opacity:.5;cursor:not-allowed}' +
      '.q-lbl{display:block;font-weight:700;margin:10px 0 4px}.inp,.ta,.cell-in{width:100%;box-sizing:border-box;border:1px solid #94a3b8;border-radius:6px;padding:8px;font:inherit}.tbl{width:100%;border-collapse:collapse;margin:8px 0}.tbl th,.tbl td{border:1px solid #94a3b8;padding:6px;text-align:left}.tbl th{background:#ecfdf5}' +
      '.q-blk{border-top:1px solid #e2e8f0;padding-top:10px;margin-top:10px}.opts{display:grid;gap:6px;margin:6px 0}.opt{display:flex;align-items:flex-start;gap:8px;min-height:44px;padding:8px;border:1px solid #cbd5e1;border-radius:8px;cursor:pointer}.fb{font-weight:700;margin:8px 0}.fb.ok{color:#166534}.fb.miss{color:#991b1b}:focus-visible{outline:3px solid #0f5132;outline-offset:2px}@media (prefers-reduced-motion: reduce){*,*::before,*::after{animation-duration:0.01ms!important;animation-iteration-count:1!important;transition-duration:0.01ms!important;scroll-behavior:auto!important}}@media (forced-colors: active){body,.card,.btn,.opt,.inp,.ta,.cell-in,.tbl th,.tbl td{background:Canvas;color:CanvasText;border-color:CanvasText}.btn-primary{background:Highlight;color:HighlightText;border-color:Highlight}}@media print{.tools{display:none}}</style>\n' +
      '</head>\n<body>\n<main id="app"><p>Turn on JavaScript to complete this offline STEM Investigation Case.</p></main>\n' +
      '<script type="application/json" id="packet-manifest">' + safeJsonForScript(manifest) + '</script>\n' +
      '<script>' + scriptBody + '</script>\n' +
      '</body>\n</html>\n';
  }

  var api = {
    VERSION: VERSION,
    SHEETS: SHEETS,
    STEM_CASES: STEM_CASES,
    listSheets: listSheets,
    getSheetById: getSheetById,
    listCases: listCases,
    getCaseById: getCaseById,
    buildPrintableExplorationSheetHtml: buildPrintableExplorationSheetHtml,
    buildInteractiveExplorationSheetHtml: buildInteractiveExplorationSheetHtml,
    buildPrintableStemCaseHtml: buildPrintableStemCaseHtml,
    buildInteractiveStemCaseHtml: buildInteractiveStemCaseHtml
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.AlloStemExplorationSheets = api;
})(typeof window !== 'undefined' ? window : globalThis);
