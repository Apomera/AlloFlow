// STEM Lab — Gizmos-Style NGSS Student Exploration Sheets Library (28 Labs, Grades 3–12)
// Zero AI, zero accounts, zero network (connect-src 'none').
// Every sheet maps to a real AlloFlow STEM Lab simulation and exports:
//   1. Zero-script Printable Paper Exploration Sheet + Detached Teacher Answer Key (.html, script-src 'none')
//   2. Self-contained Offline-Fillable Interactive Exploration Sheet (.html, SHA-256 CSP, connect-src 'none',
//      5-question auto-graded Assessment Check exporting 24-column alloflow-packet-result/1 CSV with std:<NGSS>).
(function (root) {
  'use strict';

  var VERSION = 1;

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

  // Helper to construct each sheet with consistent 4-part Gizmos inquiry structure
  function makeSheet(def) {
    return {
      id: def.id,
      title: def.title,
      gradeBand: def.gradeBand, // '3-5' | '6-8' | '9-12'
      domain: def.domain,       // 'Physical Science' | 'Life Science' | 'Earth & Space Science' | 'Engineering Design'
      ngss: def.ngss,
      ngssTitle: def.ngssTitle,
      simKey: def.simKey,
      simFile: def.simFile || ('stem_lab/' + 'stem_tool_' + def.simKey + '.j' + 's'),
      simName: def.simName,
      vocabulary: def.vocabulary,
      priorKnowledge: def.priorKnowledge,
      activityA: def.activityA,
      activityB: def.activityB,
      cerPrompt: def.cerPrompt,
      teacherNotes: def.teacherNotes,
      assessment: def.assessment
    };
  }

  var SHEETS = [
    // ================= GRADES 3–5 (8 SHEETS) =================
    makeSheet({
      id: 'ngss-circuit-series-parallel',
      title: 'Series & Parallel Circuits: Energy Transfer',
      gradeBand: '3-5',
      domain: 'Physical Science',
      ngss: '4-PS3-2',
      ngssTitle: 'Energy Transfer by Electric Currents',
      simKey: 'circuit',
      simName: 'Circuit Lab',
      vocabulary: ['closed circuit', 'open switch', 'series loop', 'parallel branch'],
      priorKnowledge: [
        'What happens to a flashlight bulb when the switch is turned off? Why?',
        'If two string-light bulbs are wired in a single loop and one bulb is removed, predict what happens to the second bulb.'
      ],
      activityA: {
        title: 'Activity A: Testing a Series Loop',
        setup: 'Open Circuit Lab and build a 6 V battery connected in series with Switch A, Bulb 1 (3 Ω), and Bulb 2 (3 Ω).',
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
        { q: 'What is required for an electric current to light a bulb in a simple circuit?', choices: ['A complete closed conducting loop from battery through bulb and back', 'Only one wire touching the positive end of the battery', 'Plastic tape connecting the switch to the glass bulb', 'An open switch that leaves an air gap in the wire'], a: 0, exp: 'Electric current only flows continuously when charges have a complete closed conducting path.' },
        { q: 'In a series circuit with two bulbs, one bulb burns out and opens the filament. What happens to the other bulb?', choices: ['It glows twice as bright', 'It goes out because the single path is broken', 'It stays at the exact same brightness', 'It flashes on and off every second'], a: 1, exp: 'A series circuit has only one loop, so a break anywhere stops current throughout the loop.' },
        { q: 'In a parallel circuit with two branches, opening Branch 1 switch causes Branch 2 bulb to:', choices: ['Turn off immediately', 'Stay lit because Branch 2 still forms a closed loop with the battery', 'Burn out from zero voltage', 'Reverse direction of light'], a: 1, exp: 'Each parallel branch provides its own independent conducting path back to the power source.' },
        { q: 'Which energy transformation occurs inside a glowing light bulb connected to a battery?', choices: ['Electrical energy transforms into light and thermal energy', 'Sound energy transforms into battery mass', 'Thermal energy disappears completely', 'Gravity transforms into magnetic poles'], a: 0, exp: 'Electric current transfers energy that the bulb converts into visible light and heat.' },
        { q: 'Why do homes wire wall outlets in parallel instead of one single series loop?', choices: ['So unplugging one lamp does not turn off every other appliance in the room', 'Because parallel circuits require zero wires', 'So all appliances share only half the voltage', 'To prevent switches from working'], a: 0, exp: 'Parallel wiring keeps every outlet independently powered even when other devices are switched off.' }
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
      vocabulary: ['evaporation', 'condensation', 'precipitation', 'runoff'],
      priorKnowledge: [
        'Where does the water in a sidewalk puddle go on a sunny afternoon?',
        'Why do water droplets form on the outside of a cold glass of ice water?'
      ],
      activityA: {
        title: 'Activity A: Solar Heating & Evaporation Rate',
        setup: 'Open Water Cycle Lab and test low, medium, and high solar intensity over ocean and lake surfaces.',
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
        { q: 'Which energy source primarily drives evaporation of ocean water into the atmosphere?', choices: ['Solar energy from the Sun', 'Earthquakes under the seafloor', 'Moonlight reflecting off clouds', 'Windmill blades spinning in valleys'], a: 0, exp: 'Thermal energy from sunlight warms surface water molecules enough to escape as water vapor.' },
        { q: 'When rising water vapor cools high in the atmosphere and forms tiny liquid droplets, this process is called:', choices: ['Condensation', 'Erosion', 'Melting', 'Combustion'], a: 0, exp: 'Cooling water vapor loses thermal energy and condenses into liquid droplets that form clouds.' },
        { q: 'Which force pulls rain, snow, and downhill river runoff back toward sea level?', choices: ['Gravity', 'Magnetism', 'Static friction', 'Solar wind'], a: 0, exp: 'Gravity pulls condensed droplets downward as precipitation and moves water downhill as runoff.' },
        { q: 'Compared with a paved parking lot, a forest floor with porous soil causes:', choices: ['More groundwater infiltration and slower surface runoff', 'Zero water absorption and instant flooding', 'Higher ocean salinity', 'No condensation in clouds'], a: 0, exp: 'Roots and porous soil slow flowing water so more soaks into underground aquifers.' },
        { q: 'Which Earth spheres interact directly when warm ocean water evaporates into moist air?', choices: ['Hydrosphere and atmosphere', 'Lithosphere and inner core', 'Exosphere and mantle only', 'Magnetosphere and bedrock'], a: 0, exp: 'Liquid ocean water (hydrosphere) moves into gaseous air (atmosphere) during evaporation.' }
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
      vocabulary: ['producer', 'consumer', 'decomposer', 'carrying capacity'],
      priorKnowledge: [
        'Where do plants get most of the material they need to grow heavier stems and leaves?',
        'What might happen to rabbit populations if all predators disappeared from a meadow?'
      ],
      activityA: {
        title: 'Activity A: Balanced Meadow Food Web',
        setup: 'Open Ecosystem Lab and run a 12-month baseline simulation with grasses (producers), rabbits (primary consumers), foxes (secondary consumers), and fungi/bacteria (decomposers).',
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
        { q: 'Which group converts sunlight, air, and water into food energy that enters a food web?', choices: ['Producers such as plants and algae', 'Top carnivores such as hawks', 'Rocks and sand particles', 'Fungi growing in total darkness'], a: 0, exp: 'Producers use photosynthesis to capture solar energy and store it in food molecules.' },
        { q: 'What essential role do decomposers (fungi and bacteria) play in an ecosystem?', choices: ['Breaking down dead matter and returning nutrients to the soil for plants', 'Hunting live predators for energy', 'Creating sunlight underground', 'Stopping all water evaporation'], a: 0, exp: 'Decomposers recycle matter from dead organisms back into mineral nutrients usable by producers.' },
        { q: 'If all foxes are removed from a meadow, what is the most likely sequence of events?', choices: ['Rabbits increase rapidly, overeat grass, and later decline from food shortage', 'Grass immediately turns into foxes', 'Rabbits disappear the very next day', 'Sunlight stops reaching the meadow'], a: 0, exp: 'Without predation, primary consumers surge until they deplete the producers supporting them.' },
        { q: 'In a food web diagram, an arrow pointing from Grass to Rabbit means:', choices: ['Matter and energy flow from the grass into the rabbit when eaten', 'The grass eats the rabbit', 'The rabbit gives sunlight to the grass', 'Both live in separate ecosystems'], a: 0, exp: 'Food web arrows always point in the direction that matter and energy move.' },
        { q: 'Why do ecosystems support far fewer top predators than producers?', choices: ['Most energy at each level is used for life processes and lost as heat', 'Predators refuse to eat food', 'Plants weigh less than predators in total', 'Decomposers block energy from reaching plants'], a: 0, exp: 'Only a small fraction of energy transfers from one trophic level to the next.' }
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
      vocabulary: ['magnetic pole', 'attract', 'repel', 'magnetic field'],
      priorKnowledge: [
        'Can two magnets push or pull each other without touching? Give an example.',
        'What happens when you try to push the north ends of two bar magnets together?'
      ],
      activityA: {
        title: 'Activity A: Pole Orientation & Non-Contact Force',
        setup: 'Open Magnetism Lab and place two bar magnets along a line with compass needles visible around them.',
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
        { q: 'What happens when the South pole of one magnet is brought close to the South pole of another magnet?', choices: ['They repel (push away from) each other', 'They attract and snap together', 'They cancel gravity completely', 'They turn into plastic'], a: 0, exp: 'Like magnetic poles (N–N or S–S) always exert a repulsive force on each other.' },
        { q: 'As two magnets are moved farther apart, the magnetic force between them:', choices: ['Gets weaker', 'Gets stronger', 'Stays exactly the same at any distance', 'Reverses from pull to push'], a: 0, exp: 'Magnetic field strength decreases rapidly as distance from the magnet increases.' },
        { q: 'Which object will be strongly attracted to a bar magnet?', choices: ['A steel paperclip containing iron', 'A wooden pencil', 'A rubber eraser', 'A glass marble'], a: 0, exp: 'Ferromagnetic materials like iron, nickel, and steel respond strongly to magnetic fields.' },
        { q: 'Why does a magnet move a paperclip across a thin cardboard sheet without touching it?', choices: ['Magnetic forces act at a distance through a magnetic field', 'Cardboard generates electricity', 'Air pushes the paperclip randomly', 'Paperclips always slide uphill'], a: 0, exp: 'Magnetic fields pass through non-magnetic materials like air and cardboard.' },
        { q: 'How can a student engineer a magnetic latch that holds a cabinet door tightly shut?', choices: ['Mount opposite poles (N and S) close together so they attract strongly', 'Mount like poles far apart', 'Use two wooden blocks without magnets', 'Place magnets 50 cm apart'], a: 0, exp: 'Opposite poles placed at close range maximize attractive magnetic force.' }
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
      vocabulary: ['balanced forces', 'fulcrum', 'effort force', 'inclined plane'],
      priorKnowledge: [
        'Where should a lighter child sit on a seesaw to balance a heavier child?',
        'Why is it easier to roll a heavy cart up a long ramp than to lift it straight up?'
      ],
      activityA: {
        title: 'Activity A: Balancing a Lever Seesaw',
        setup: 'Open Simple Machines Lab (Lever view). Place a 6 kg load at Notch 2 on the left side, then test weights at different notches on the right.',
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
        { q: 'A 6 kg block sits 2 notches left of a seesaw fulcrum. Where should a 3 kg block be placed on the right to balance it?', choices: ['4 notches right of the fulcrum', '1 notch right of the fulcrum', '2 notches right of the fulcrum', '6 notches left of the fulcrum'], a: 0, exp: '6 × 2 = 12 on the left, so 3 × 4 = 12 on the right produces balanced torque.' },
        { q: 'When all forces acting on a stationary wagon are balanced, the wagon:', choices: ['Remains at rest without changing motion', 'Accelerates rapidly forward', 'Starts spinning in circles', 'Jumps into the air'], a: 0, exp: 'Balanced forces produce zero net force, so an object at rest stays at rest.' },
        { q: 'A 24 N crate is pushed up a smooth 6 m ramp to reach a 2 m platform. What is the ideal effort force?', choices: ['8 N (mechanical advantage of 3)', '48 N', '24 N', '2 N'], a: 0, exp: 'Ideal mechanical advantage is Length/Height = 6/2 = 3, so effort is 24 / 3 = 8 N.' },
        { q: 'Making a wheelchair ramp longer for the same doorway height:', choices: ['Decreases the pushing force required over a longer distance', 'Increases the steepness and effort required', 'Eliminates gravity', 'Makes the doorway higher'], a: 0, exp: 'A longer, gentler slope spreads the vertical lift over a greater distance, lowering required force.' },
        { q: 'Which action causes a balanced seesaw to start tipping downward on the right?', choices: ['Moving the right weight farther away from the fulcrum', 'Removing weight from the right side', 'Moving the right weight closer to the center', 'Leaving both sides unchanged'], a: 0, exp: 'Increasing distance from the fulcrum increases turning torque on the right, creating unbalanced forces.' }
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
      vocabulary: ['metamorphosis', 'larva', 'pupa (chrysalis)', 'host plant'],
      priorKnowledge: [
        'How is a caterpillar’s body and food different from an adult butterfly’s?',
        'Why do all living organisms need reproduction to keep their species going?'
      ],
      activityA: {
        title: 'Activity A: Tracking the Four Stages',
        setup: 'Open Butterfly Lab and step through Egg, Larva (Caterpillar), Pupa (Chrysalis), and Adult stages at 22 °C.',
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
        { q: 'What is the correct sequence of stages in complete butterfly metamorphosis?', choices: ['Egg → Larva (caterpillar) → Pupa (chrysalis) → Adult', 'Adult → Egg → Pupa → Larva', 'Larva → Egg → Adult → Pupa', 'Pupa → Larva → Egg → Adult'], a: 0, exp: 'Butterflies hatch from eggs into feeding larvae, transform inside a pupa, and emerge as reproductive adults.' },
        { q: 'What is the primary biological job of the caterpillar (larva) stage?', choices: ['Eating host leaves and storing energy for rapid growth', 'Laying eggs on distant flowers', 'Pollinating tall trees by flying', 'Hibernating without ever eating'], a: 0, exp: 'Caterpillars feed heavily on host plants to build the mass and energy needed for metamorphosis.' },
        { q: 'What happens inside the chrysalis (pupa) stage?', choices: ['Body tissues reorganize into adult wings, legs, and proboscis', 'The insect lays hundreds of eggs', 'The larva chews milkweed leaves', 'The butterfly migrates south'], a: 0, exp: 'During the pupal stage, larval structures break down and adult structures form.' },
        { q: 'How are the life cycles of butterflies, frogs, and oak trees alike?', choices: ['All include birth/germination, growth, reproduction, and eventual death', 'All spin silk cocoons', 'All fly long distances as adults', 'All grow roots in soil'], a: 0, exp: 'Despite diverse forms, all organisms share the common pattern of birth, growth, reproduction, and death.' },
        { q: 'If all host plants in a meadow are mowed down before eggs hatch, what will happen?', choices: ['Hatching caterpillars will lack food and few will reach adulthood', 'Caterpillars will immediately grow wings', 'Eggs will turn into rocks', 'Adult butterflies will live forever'], a: 0, exp: 'Larvae depend on specific host plants for nutrition during growth.' }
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
      vocabulary: ['air pressure', 'cold front', 'warm front', 'humidity'],
      priorKnowledge: [
        'What weather clues tell you a rainstorm or snowstorm is approaching Maine?',
        'How is today’s weather different from a region’s long-term climate?'
      ],
      activityA: {
        title: 'Activity A: High vs. Low Air Pressure Systems',
        setup: 'Open Weather Systems Lab and observe sky cover, wind speed, and precipitation under High (1026 hPa) and Low (994 hPa) pressure.',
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
        { q: 'When a barometer shows air pressure dropping rapidly, what weather is most likely arriving?', choices: ['Clouds, stronger winds, and precipitation', 'Clear sunny skies for a week', 'Instant drought', 'Zero wind everywhere'], a: 0, exp: 'Falling pressure indicates rising air that cools and condenses into clouds and precipitation.' },
        { q: 'What typically happens right after a fast-moving cold front passes through a town?', choices: ['Temperatures drop and skies clear behind brief heavy rain', 'Temperatures soar 20 degrees warmer', 'Humidity reaches 100% permanently', 'Pressure drops to zero'], a: 0, exp: 'Cold air replaces warm air behind a cold front, bringing cooler, drier, clearer conditions.' },
        { q: 'What is the difference between weather and climate?', choices: ['Weather is short-term daily conditions; climate is the long-term 30-year average pattern', 'Weather only happens in winter; climate happens in summer', 'Climate changes every hour', 'They mean the exact same thing'], a: 0, exp: 'Weather describes current atmospheric conditions, whereas climate summarizes multi-decade patterns.' },
        { q: 'Which instrument measures air temperature?', choices: ['Thermometer', 'Anemometer', 'Rain gauge', 'Wind vane'], a: 0, exp: 'A thermometer measures temperature; anemometers measure wind speed and rain gauges measure precipitation.' },
        { q: 'Why do meteorologists record wind direction, temperature, and air pressure together?', choices: ['Combining measurements reveals moving air masses and approaching fronts', 'Only temperature ever changes', 'Wind vanes measure snowfall depth', 'Pressure stays identical worldwide'], a: 0, exp: 'Tracking multiple atmospheric variables together improves short-term weather forecasts.' }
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
      vocabulary: ['rotation', 'revolution (orbit)', 'axis tilt', 'shadow length'],
      priorKnowledge: [
        'Why does the Sun appear to move across the sky from east to west each day?',
        'In Portland, Maine, why is daylight much longer in June than in December?'
      ],
      activityA: {
        title: 'Activity A: Earth’s 24-Hour Rotation & Shadows',
        setup: 'Open Solar System Explorer and step Earth’s rotation from 8:00 AM, to 12:00 Noon, to 4:00 PM.',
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
        { q: 'What causes the Sun to appear to rise in the east and set in the west each day?', choices: ['Earth rotating once every 24 hours on its axis', 'The Sun orbiting Earth once every day', 'The Moon blocking the Sun every afternoon', 'Earth changing distance by half each day'], a: 0, exp: 'Earth spins counterclockwise (west to east), making the Sun appear to move east to west.' },
        { q: 'At solar noon, a vertical stick casts its:', choices: ['Shortest shadow of the day', 'Longest shadow of the day', 'No shadow ever anywhere on Earth', 'Shadow pointing directly west'], a: 0, exp: 'At solar noon the Sun reaches its highest daily angle in the sky, producing the shortest shadow.' },
        { q: 'Why are different constellations visible at midnight in January compared to July?', choices: ['As Earth orbits the Sun, Earth’s night side faces different regions of space', 'Constellations vanish for six months', 'Earth stops spinning in winter', 'The stars orbit Earth monthly'], a: 0, exp: 'Over a year, Earth’s orbital position places different background stars opposite the Sun.' },
        { q: 'Why does Maine experience longer daylight hours in June than in December?', choices: ['Earth’s Northern Hemisphere tilts toward the Sun in June', 'Earth moves twice as slowly in June', 'The Sun expands in summer', 'Cloud cover creates daylight'], a: 0, exp: 'Axial tilt aims the Northern Hemisphere toward the Sun in June, creating higher Sun angles and longer days.' },
        { q: 'One complete revolution of Earth around the Sun takes approximately:', choices: ['365 days (1 year)', '24 hours (1 day)', '29.5 days (1 month)', '7 days (1 week)'], a: 0, exp: 'Earth completes one orbital revolution around the Sun every ~365.25 days.' }
      ]
    }),

    // ================= GRADES 6–8 MIDDLE SCHOOL (10 SHEETS) =================
    makeSheet({
      id: 'ngss-cell-organelles',
      title: 'Cell Structure & Organelle Functions',
      gradeBand: '6-8',
      domain: 'Life Science',
      ngss: 'MS-LS1-2',
      ngssTitle: 'Modeling Cell Function and Organelle Subsystems',
      simKey: 'cell',
      simName: 'Cell Explorer Lab',
      vocabulary: ['mitochondria', 'chloroplast', 'cell membrane', 'nucleus'],
      priorKnowledge: [
        'How is a single living cell similar to a city or factory with specialized departments?',
        'Name two structures found in a plant leaf cell that an animal muscle cell does not have.'
      ],
      activityA: {
        title: 'Activity A: Animal vs. Plant Cell Subsystem Audit',
        setup: 'Open Cell Explorer Lab and inspect both the Animal Cell and Plant Cell models, toggling each organelle.',
        tableHeaders: ['Organelle', 'Present in Animal?', 'Present in Plant?', 'Primary Function'],
        tableRows: ['1 (Nucleus & Cell Membrane)', '2 (Mitochondria)', '3 (Chloroplast & Cell Wall)'],
        analysis: [
          'Why do plant cells require BOTH chloroplasts AND mitochondria?',
          'How does the selectively permeable cell membrane help maintain internal balance?'
        ]
      },
      activityB: {
        title: 'Activity B: Organelle Disruption Thought Experiment',
        setup: 'In the simulation, disable mitochondria output or block membrane transport and track cell ATP and survival.',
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
        { q: 'Which organelle regulates what enters and exits both plant and animal cells?', choices: ['Cell membrane', 'Cell wall', 'Chloroplast', 'Large central vacuole'], a: 0, exp: 'All cells have a selectively permeable cell membrane controlling molecular transport.' },
        { q: 'Which two structures are present in plant cells but absent in animal cells?', choices: ['Cell wall and chloroplasts', 'Nucleus and ribosomes', 'Cell membrane and cytoplasm', 'Mitochondria and DNA'], a: 0, exp: 'Plant cells contain rigid cellulose cell walls and photosynthetic chloroplasts.' },
        { q: 'What is the primary role of mitochondria inside eukaryotic cells?', choices: ['Releasing usable energy (ATP) from food molecules through cellular respiration', 'Capturing sunlight to make starch', 'Providing a rigid outer shell', 'Storing the entire genetic blueprint'], a: 0, exp: 'Mitochondria carry out cellular respiration to supply ATP energy for cell processes.' },
        { q: 'Why do heart muscle cells contain thousands of mitochondria per cell?', choices: ['Continuous muscle contraction demands high amounts of ATP energy', 'Muscle cells perform photosynthesis', 'Mitochondria store bone calcium', 'Heart cells lack a cell membrane'], a: 0, exp: 'Energy-intensive tissues pack more mitochondria to sustain high ATP output.' },
        { q: 'If chloroplasts in a leaf cell stop receiving light, why does the cell remain alive overnight?', choices: ['Mitochondria release energy from stored sugars made earlier during daylight', 'The cell wall turns into glucose', 'The nucleus creates sunlight', 'Animal cells feed the leaf'], a: 0, exp: 'Plants store glucose/starch made in daylight and break it down via mitochondria at night.' }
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
      vocabulary: ['allele', 'genotype', 'phenotype', 'heterozygous'],
      priorKnowledge: [
        'Why can two brown-eyed parents sometimes have a blue-eyed child?',
        'How does offspring genetic variety differ between cloning (asexual) and sexual reproduction?'
      ],
      activityA: {
        title: 'Activity A: Monohybrid Cross Predictions',
        setup: 'Open Punnett Genetics Lab and run three crosses for pea pod color (G = green dominant, g = yellow recessive).',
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
        { q: 'In a cross between two heterozygous green-pod pea plants (Gg × Gg), what percentage of offspring are predicted to have yellow pods (gg)?', choices: ['25%', '0%', '50%', '75%'], a: 0, exp: 'The 4 squares give GG, Gg, Gg, gg — 1 of 4 (25%) is homozygous recessive (gg).' },
        { q: 'Which term describes the observable physical trait of an organism (such as purple flowers)?', choices: ['Phenotype', 'Genotype', 'Chromosome', 'Mitosis'], a: 0, exp: 'Phenotype is the expressed physical characteristic; genotype is the allele pair.' },
        { q: 'If a homozygous dominant plant (TT) is crossed with a homozygous recessive plant (tt), every offspring will have genotype:', choices: ['Tt (100% tall phenotype)', 'TT only', 'tt only', '50% TT and 50% tt'], a: 0, exp: 'Each offspring inherits one T from TT and one t from tt, making all offspring heterozygous Tt.' },
        { q: 'How does asexual reproduction differ from sexual reproduction in offspring genetics?', choices: ['Asexual reproduction yields genetically identical offspring; sexual reproduction creates genetic variation', 'Asexual reproduction requires two different species', 'Sexual reproduction produces exact clones', 'Neither transfers DNA'], a: 0, exp: 'Asexual reproduction copies one parent’s genome, whereas sexual reproduction recombines alleles from two parents.' },
        { q: 'A Gg × gg cross yields 4 offspring and 3 happen to be yellow (gg) instead of the predicted 2. Why?', choices: ['Each offspring is an independent 50% chance, so small samples naturally vary', 'The dominant allele disappeared permanently', 'Punnett squares only work for animals', 'The ratio must be wrong'], a: 0, exp: 'Probability predicts long-run ratios; small trials show random sampling variation.' }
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
      vocabulary: ['convergent boundary', 'divergent boundary', 'transform fault', 'subduction'],
      priorKnowledge: [
        'Why do the coastlines of South America and Africa fit together like puzzle pieces?',
        'Why do most volcanoes and major earthquakes cluster in narrow belts like the Pacific Ring of Fire?'
      ],
      activityA: {
        title: 'Activity A: Comparing the Three Plate Boundaries',
        setup: 'Open Plate Tectonics Lab and simulate Divergent, Convergent (oceanic-continental), and Transform boundaries over millions of years.',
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
        { q: 'At a divergent boundary beneath an ocean, two tectonic plates move apart and:', choices: ['Rising magma cools to form new oceanic crust at a mid-ocean ridge', 'Ocean crust melts into solid iron', 'Mountains collide and shrink', 'Earthquakes cease permanently'], a: 0, exp: 'Seafloor spreading builds new basaltic crust symmetrically on both sides of the ridge.' },
        { q: 'What happens when dense oceanic crust collides with less dense continental crust at a convergent boundary?', choices: ['The oceanic plate subducts beneath the continental plate, forming a trench and volcanic arc', 'Both plates stop moving forever', 'The continental plate sinks below the oceanic plate', 'A flat sandy beach forms with zero earthquakes'], a: 0, exp: 'Denser oceanic lithosphere sinks into the mantle (subduction), triggering partial melting and volcanism.' },
        { q: 'Which feature is most characteristic of a transform boundary like the San Andreas Fault?', choices: ['Plates sliding horizontally past one another, causing frequent earthquakes', 'A deep subduction trench and island arc', 'New seafloor basalt forming down the center', 'Glacial valley carving'], a: 0, exp: 'Lateral grinding along transform faults stores elastic stress released as earthquakes.' },
        { q: 'How does seafloor rock age change as you travel away from a mid-ocean ridge?', choices: ['Rock gets progressively older symmetrically on both sides of the ridge', 'Rock gets younger farther from the ridge', 'All ocean crust is the exact same age', 'Age varies randomly with zero pattern'], a: 0, exp: 'Youngest crust forms at the ridge crest and is pushed outward as older bands over millions of years.' },
        { q: 'Why do identical freshwater reptile fossils (Mesosaurus) appear in both South America and Africa?', choices: ['Those landmasses were once joined together before drifting apart', 'Freshwater reptiles swam 5,000 km across salty ocean', 'Birds carried fossil rocks across the Atlantic', 'Tides created identical fossils'], a: 0, exp: 'Matching fossils of non-oceanic species across oceans provide strong evidence of past continental connection.' }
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
      vocabulary: ['conduction', 'convection', 'radiation', 'thermal equilibrium'],
      priorKnowledge: [
        'Why does a metal spoon left in hot soup feel hot much faster than a wooden spoon?',
        'In which direction does thermal energy always flow between a warm mug and a cold room?'
      ],
      activityA: {
        title: 'Activity A: Material Conductivity Trials',
        setup: 'Open Heat Lab and heat an 80 °C water container wrapped in aluminum, glass, or foam insulation inside a 20 °C room for 10 minutes.',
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
        { q: 'Thermal energy spontaneously transfers between two touching objects in which direction?', choices: ['From the warmer object to the cooler object until temperatures equalize', 'From the cooler object to the warmer object', 'Only upward regardless of temperature', 'Never between solid materials'], a: 0, exp: 'Energy flows down the temperature gradient from higher to lower average particle kinetic energy.' },
        { q: 'Why does trapped air inside foam or double-walled vacuum flasks make an effective insulator?', choices: ['Air particles are far apart and resist conduction, and trapping air suppresses convection', 'Air creates new thermal energy', 'Foam reflects gravity', 'Air conducts heat faster than copper'], a: 0, exp: 'Reducing particle collisions slows conduction while compartmentalizing air stops convection currents.' },
        { q: 'Equal amounts of heat are added to 100 g of water and 200 g of water starting at 20 °C. Which warms more?', choices: ['The 100 g sample warms twice as many degrees because fewer particles share the same energy', 'The 200 g sample warms twice as much', 'Both reach the exact same temperature', 'Neither changes temperature'], a: 0, exp: 'ΔT = Q / (m·c); doubling mass cuts temperature rise in half for equal energy input.' },
        { q: 'Warm air rising above a radiator while cooler air sinks to replace it is an example of:', choices: ['Convection', 'Conduction', 'Electromagnetic radiation', 'Nuclear fission'], a: 0, exp: 'Convection transfers thermal energy via bulk circulation of warmer (less dense) and cooler (denser) fluids.' },
        { q: 'How does thermal energy from the Sun cross empty space to warm Earth?', choices: ['Radiation (electromagnetic waves)', 'Conduction through vacuum', 'Convection currents in empty space', 'Sound waves'], a: 0, exp: 'Radiation requires no material medium and travels as electromagnetic waves through vacuum.' }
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
      vocabulary: ['amplitude', 'wavelength', 'frequency', 'wave speed'],
      priorKnowledge: [
        'What is the difference between turning up the volume (loudness) of a speaker versus playing a higher musical pitch?',
        'When a water wave passes a floating cork, does the cork travel across the pond or bob mostly up and down?'
      ],
      activityA: {
        title: 'Activity A: Frequency & Wavelength at Constant Speed',
        setup: 'Open Wave Lab with wave speed fixed (e.g., 12 m/s). Measure wavelength at frequencies of 1 Hz, 2 Hz, and 4 Hz.',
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
        { q: 'If a wave travels at constant speed and its frequency doubles, its wavelength:', choices: ['Is cut in half', 'Doubles as well', 'Quadruples', 'Stays unchanged'], a: 0, exp: 'Since v = f × λ is constant, doubling f requires λ to halve.' },
        { q: 'A wave has a frequency of 3 Hz and a wavelength of 4 m. What is its wave speed?', choices: ['12 m/s', '0.75 m/s', '7 m/s', '1.33 m/s'], a: 0, exp: 'Wave speed v = f × λ = 3 Hz × 4 m = 12 m/s.' },
        { q: 'If the amplitude of a mechanical wave doubles while frequency stays the same, the energy it carries increases by a factor of:', choices: ['4 (amplitude squared)', '2', '1 (no change)', '0.5'], a: 0, exp: 'Mechanical wave energy is proportional to the square of amplitude (2² = 4).' },
        { q: 'Which wave property determines the perceived loudness of a sound wave?', choices: ['Amplitude', 'Medium color', 'Only wavelength', 'Direction of gravity'], a: 0, exp: 'Larger sound-wave amplitudes carry more energy and sound louder; frequency controls pitch.' },
        { q: 'What does a wave transport from one place to another?', choices: ['Energy without permanently transporting the medium itself', 'Only solid matter pushed to the destination', 'Zero energy and zero motion', 'Mass created from nothing'], a: 0, exp: 'Particles oscillate locally around equilibrium while transferring energy across the medium.' }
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
      vocabulary: ['compression', 'tension', 'truss triangle', 'load-to-cost ratio'],
      priorKnowledge: [
        'Why do steel bridges use triangles instead of open squares in their side frames?',
        'When a truck drives across the middle of a bridge, does the bottom beam get squished or stretched?'
      ],
      activityA: {
        title: 'Activity A: Beam vs. Triangular Truss Load Test',
        setup: 'Open Bridge Engineering Lab and test a flat beam, a square-frame bridge, and a triangular Warren truss across the same span.',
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
          'How do real engineers balance safety factor against budget constraints?'
        ]
      },
      cerPrompt: 'Write a CER engineering memo recommending your final bridge design based on load capacity, failure data, and cost constraints.',
      teacherNotes: 'Triangles are geometrically rigid (side lengths uniquely fix angles); bottom chords typically experience tension while top chords experience compression under mid-span load.',
      assessment: [
        { q: 'Why are triangles used extensively in bridge trusses?', choices: ['A triangle cannot change shape without changing the length of a side, distributing load rigidly', 'Triangles use zero steel', 'Squares cannot hold any weight at all', 'Triangles eliminate gravity'], a: 0, exp: 'Triangular framing converts bending loads into axial tension and compression along members.' },
        { q: 'When a heavy truck crosses the center of a simple span bridge, the bottom deck chord experiences mostly:', choices: ['Tension (stretching force)', 'Zero force', 'Upward buoyancy', 'Magnetic repulsion'], a: 0, exp: 'Downward bending compresses the top chord and stretches the bottom chord in tension.' },
        { q: 'In engineering design, what is a constraint?', choices: ['A real-world limit such as maximum budget, span length, or available materials', 'The desired goal you hope to maximize', 'A wild guess with no testing', 'A failure that cannot be fixed'], a: 0, exp: 'Constraints define the boundaries a solution must respect; criteria measure how well it performs.' },
        { q: 'Why do engineers test prototypes iteratively rather than stopping after the first model that holds the truck?', choices: ['Iteration identifies overbuilt costly parts and weak joints to improve efficiency and safety', 'The first test never collects data', 'Testing twice is illegal', 'Bridges only fail on the first day'], a: 0, exp: 'Systematic test-and-revise cycles optimize performance across multiple competing criteria.' },
        { q: 'If one single diagonal brace turns red (high stress) while outer braces stay green (low stress), the smartest next revision is:', choices: ['Reinforce the high-stress brace or redistribute load path while trimming unnecessary outer mass', 'Remove the red brace completely', 'Double every green brace only', 'Abandon triangles for circles'], a: 0, exp: 'Targeted reinforcement of peak-stress members solves failure efficiently without wasting budget.' }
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
      vocabulary: ['gravitational potential energy', 'kinetic energy', 'conservation of energy', 'friction'],
      priorKnowledge: [
        'Why is the very first lift hill of a roller coaster always taller than every hill that follows?',
        'Where along a roller coaster track is the car moving fastest?'
      ],
      activityA: {
        title: 'Activity A: Energy Bar Tracking (Friction Off)',
        setup: 'Open Roller Coaster Lab with friction set to 0. Set Hill 1 to 30 m, Valley to 0 m, and Hill 2 to 20 m.',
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
        { q: 'At the very bottom of the lowest valley of a roller coaster, the car has maximum:', choices: ['Kinetic energy', 'Gravitational potential energy', 'Height above ground', 'Zero speed'], a: 0, exp: 'Stored gravitational PE converts into motion (kinetic energy), peaking at the lowest elevation.' },
        { q: 'Why must the first hill of an unpowered roller coaster be taller than every later hill?', choices: ['Friction converts some mechanical energy into thermal energy along the track', 'Gravity gets stronger on later hills', 'Energy is destroyed at every curve', 'Mass disappears during the ride'], a: 0, exp: 'Because friction dissipates mechanical energy as heat, the car can never climb back to its initial height without another lift.' },
        { q: 'Doubling the height of a roller coaster starting hill (with the same car mass) changes initial gravitational PE by:', choices: ['Doubling (2×)', 'Cutting in half', 'No change', 'Multiplying by 10'], a: 0, exp: 'Gravitational potential energy PE = mgh is directly proportional to height h.' },
        { q: 'When a roller coaster brakes to a stop at the station, its kinetic energy is primarily transformed into:', choices: ['Thermal energy (heat) in the brakes and track', 'Nothing—the energy vanishes', 'Nuclear energy', 'Gravitational height'], a: 0, exp: 'Law of Conservation of Energy: braking friction converts kinetic energy into thermal energy.' },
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
      vocabulary: ['igneous', 'sedimentary', 'metamorphic', 'weathering & erosion'],
      priorKnowledge: [
        'How can a mountain made of solid granite eventually become beach sand and sandstone?',
        'Why are fossils commonly found in sedimentary rocks like shale and limestone but rarely in granite?'
      ],
      activityA: {
        title: 'Activity A: Tracing Three Rock Pathways',
        setup: 'Open Rock Cycle Lab and apply cooling, weathering/compaction, and heat/pressure to track transformations.',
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
        { q: 'Which process forms sedimentary rock from loose sand and mud layers?', choices: ['Compaction and cementation over time', 'Complete melting into magma', 'Instant freezing in space', 'Lightning strikes'], a: 0, exp: 'Deposited sediments are pressed together by overlying layers and glued by dissolved minerals.' },
        { q: 'How does metamorphic rock form without melting completely into liquid magma?', choices: ['Intense heat and pressure deep underground recrystallize existing rock', 'Rain dissolves it into ocean salt', 'Lava cools instantly in water', 'Wind polishes its surface'], a: 0, exp: 'Metamorphism alters mineral texture and alignment in the solid state under high heat and pressure.' },
        { q: 'Why does granite (cooled slowly underground) have larger visible crystals than obsidian or basalt (cooled rapidly at the surface)?', choices: ['Slow cooling gives atoms more time to organize into large mineral crystals', 'Underground rock has more sunlight', 'Surface lava has no minerals', 'Wind breaks crystals before cooling'], a: 0, exp: 'Crystal size in igneous rocks directly reflects cooling rate.' },
        { q: 'Which energy source primarily drives surface weathering, river erosion, and sediment transport?', choices: ['Solar energy powering the water cycle and wind (plus gravity)', 'Radioactive decay inside the core only', 'Moonlight', 'Magnetic poles'], a: 0, exp: 'Sunlight powers weather and the water cycle that break down and transport surface rocks.' },
        { q: 'Why are fossils preserved almost exclusively in sedimentary rocks rather than igneous rocks?', choices: ['Hot magma destroys organic remains, whereas gentle sediment burial preserves them', 'Living things only live on volcanoes', 'Metamorphic pressure creates fossils from quartz', 'Igneous rock never touches the surface'], a: 0, exp: 'Low-temperature sediment deposition buries shells and bones without melting them.' }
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
      vocabulary: ['symbiosis', 'coral bleaching', 'ocean acidification', 'biodiversity'],
      priorKnowledge: [
        'Why do coral reefs support a huge share of ocean fish species despite covering less than 1% of the seafloor?',
        'What happens to a coral polyp when ocean water stays unusually warm for weeks?'
      ],
      activityA: {
        title: 'Activity A: Temperature Stress & Symbiotic Algae',
        setup: 'Open Coral Reef Lab and run 5-year trials at baseline (26 °C), +1.5 °C warming, and +3.0 °C heatwave.',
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
        { q: 'What causes coral bleaching during prolonged marine heatwaves?', choices: ['Stressed corals expel the photosynthetic algae living in their tissues, turning white', 'Bleach falls from rain clouds', 'Fish paint the coral white', 'Ocean water freezes solid'], a: 0, exp: 'Warm water disrupts coral-algae symbiosis, stripping corals of their main food source and color.' },
        { q: 'Why does protecting grazing parrotfish improve coral reef resilience?', choices: ['Parrotfish eat fast-growing seaweeds that would otherwise smother young corals', 'Parrotfish freeze ocean water', 'Parrotfish build concrete reefs', 'Parrotfish eat all coral polyps'], a: 0, exp: 'Herbivores keep macroalgae cropped down so coral larvae can attach and regrow.' },
        { q: 'How does excess fertilizer runoff from coastal land harm nearby reefs?', choices: ['Excess nutrients trigger algal blooms that block light and outcompete corals', 'Fertilizer turns seawater into fresh water instantly', 'Nutrients cool the ocean by 10 °C', 'Runoff increases coral skeleton hardness'], a: 0, exp: 'Eutrophication fuels rapid algae growth that smothers benthic corals and lowers oxygen.' },
        { q: 'Why does higher species biodiversity generally make an ecosystem more resilient to disturbance?', choices: ['Multiple species perform overlapping ecological roles so functions persist if one declines', 'Biodiverse ecosystems never experience weather', 'Having more species eliminates the need for producers', 'Biodiversity stops water from warming'], a: 0, exp: 'Functional redundancy buffers ecosystems against single-species losses.' },
        { q: 'How does increased atmospheric CO₂ affect reef-building organisms via ocean acidification?', choices: ['Lower ocean pH reduces carbonate ions needed to build calcium carbonate skeletons', 'Higher CO₂ raises ocean pH to strongly basic', 'CO₂ turns skeletons into steel', 'Ocean water cannot absorb CO₂'], a: 0, exp: 'Dissolved CO₂ forms carbonic acid, lowering pH and carbonate availability for calcifiers.' }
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
      vocabulary: ['reflection', 'refraction', 'convex lens', 'focal point'],
      priorKnowledge: [
        'Why does a drinking straw appear bent or broken right at the surface of a glass of water?',
        'How does a magnifying glass focus sunlight onto a single bright dot?'
      ],
      activityA: {
        title: 'Activity A: Law of Reflection & Refraction Across Media',
        setup: 'Open Optics Lab and shine a light ray from air into glass (n = 1.5) and water (n = 1.33) at 30° and 60°.',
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
        { q: 'A light ray strikes a flat mirror at an angle of 35° to the normal line. What is its angle of reflection?', choices: ['35°', '70°', '55°', '90°'], a: 0, exp: 'By the Law of Reflection, the angle of reflection always equals the angle of incidence.' },
        { q: 'Why does light bend (refract) when it enters water from air at an angle?', choices: ['Light changes speed as it enters a medium with a different optical density', 'Water absorbs 100% of all light immediately', 'Air pushes photons sideways randomly', 'Gravity pulls light downward inside cups'], a: 0, exp: 'Because light travels slower in water than in air, oblique wavefronts pivot toward the normal.' },
        { q: 'What does a convex (converging) lens do to parallel incoming rays of light?', choices: ['Bends them inward so they meet at a focal point', 'Spreads them outward away from each other', 'Blocks all light like a brick wall', 'Turns red light into radio waves'], a: 0, exp: 'A thicker-in-the-middle convex lens refracts parallel rays inward to converge at the focus.' },
        { q: 'Why does a green leaf look green in white sunlight?', choices: ['The leaf reflects green wavelengths while absorbing most red and blue wavelengths', 'The leaf absorbs green light and emits blue', 'Sunlight contains only green photons', 'Green objects block reflection'], a: 0, exp: 'Perceived color comes from the wavelengths reflected or transmitted to our eyes.' },
        { q: 'Compared to a thin gently curved convex lens, a thicker strongly curved convex lens of the same glass has:', choices: ['A shorter focal length because it bends rays more sharply', 'A much longer focal length', 'No focal point at all', 'Only reflection and zero transmission'], a: 0, exp: 'Greater surface curvature increases refraction angle, bringing rays together closer to the lens.' }
      ]
    }),

    // ================= GRADES 9–12 HIGH SCHOOL (10 SHEETS) =================
    makeSheet({
      id: 'ngss-chem-balancing-stoich',
      title: 'Balancing Chemical Equations & Conservation of Mass',
      gradeBand: '9-12',
      domain: 'Physical Science',
      ngss: 'HS-PS1-7',
      ngssTitle: 'Mathematical Representations of Atom Conservation in Chemical Reactions',
      simKey: 'chembalance',
      simName: 'Chemical Equation Balancer',
      vocabulary: ['coefficient', 'subscript', 'stoichiometry', 'law of conservation of mass'],
      priorKnowledge: [
        'Why is it valid to place a coefficient 2 in front of H₂O (2 H₂O) but invalid to change the formula to H₂O₂?',
        'If 4 g of hydrogen react completely with 32 g of oxygen in a sealed vessel, what total mass of water forms?'
      ],
      activityA: {
        title: 'Activity A: Balancing Synthesis & Combustion Reactions',
        setup: 'Open Chemical Equation Balancer and balance three reactions using particle tallies on reactant and product sides.',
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
        { q: 'What is the balanced equation for the synthesis of ammonia from nitrogen and hydrogen?', choices: ['N₂ + 3 H₂ → 2 NH₃', 'N₂ + H₂ → NH₃', '2 N₂ + 3 H₂ → 2 NH₃', 'N₂ + 2 H₂ → 2 NH₃'], a: 0, exp: 'Both sides contain exactly 2 N atoms and 6 H atoms.' },
        { q: 'Why may you NEVER alter chemical subscripts when balancing an equation?', choices: ['Changing subscripts alters the actual chemical substance rather than its quantity', 'Subscripts only apply to liquids', 'Coefficients cannot be whole numbers', 'Subscripts measure temperature'], a: 0, exp: 'H₂O (water) and H₂O₂ (hydrogen peroxide) are completely different compounds.' },
        { q: 'In 2 H₂ + O₂ → 2 H₂O, if 6 moles of H₂ react with 2 moles of O₂, how many moles of H₂O can form?', choices: ['4 moles H₂O (O₂ is limiting, 2 mol H₂ left over)', '6 moles H₂O', '8 moles H₂O', '2 moles H₂O'], a: 0, exp: '2 mol O₂ consumes 4 mol H₂ to yield 4 mol H₂O, leaving 2 mol H₂ in excess.' },
        { q: 'When iron rusts in an open dish, the rusted iron weighs more than the bare iron did originally. Does this violate conservation of mass?', choices: ['No—oxygen atoms from the air bonded chemically with the iron', 'Yes—rust creates brand-new atoms', 'Yes—mass is not conserved in metals', 'No—gravity increased in the room'], a: 0, exp: 'Including the mass of reacted atmospheric O₂ keeps total closed-system mass strictly constant.' },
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
      vocabulary: ['equivalence point', 'molarity', 'indicator', 'buffer region'],
      priorKnowledge: [
        'On the pH scale, how much more acidic (higher [H⁺]) is a pH 3 solution than a pH 5 solution?',
        'Why do chemists slow down to adding one drop at a time near a titration endpoint?'
      ],
      activityA: {
        title: 'Activity A: Strong Acid + Strong Base Titration Curve',
        setup: 'Open Titration Lab with 25.0 mL of unknown HCl titrated by 0.10 M NaOH. Record pH before, at, and past the steep jump.',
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
        { q: '25.0 mL of HCl reaches equivalence when 25.0 mL of 0.10 M NaOH is added. What is the concentration of HCl?', choices: ['0.10 M', '0.20 M', '0.05 M', '1.00 M'], a: 0, exp: '1:1 stoichiometry gives M_acid = (0.10 M × 25.0 mL) / 25.0 mL = 0.10 M.' },
        { q: 'How many times higher is the hydrogen ion concentration [H⁺] at pH 2 compared to pH 4?', choices: ['100 times higher', '2 times higher', '20 times higher', '10 times higher'], a: 0, exp: 'Each 1-unit drop on the logarithmic pH scale multiplies [H⁺] by 10, so 2 units = 10² = 100×.' },
        { q: 'Why does the pH jump steeply near the equivalence point of a strong acid–strong base titration?', choices: ['Nearly all excess H⁺ is neutralized so a single drop of NaOH shifts [H⁺] by orders of magnitude', 'The thermometer overheats', 'Water stops ionizing', 'The indicator dissolves the burette'], a: 0, exp: 'Near neutrality, unbuffered additions of tiny OH⁻ amounts drastically change log[H⁺].' },
        { q: 'At the equivalence point of a weak acid titrated with a strong base, the solution pH is:', choices: ['Greater than 7 (slightly basic) due to conjugate base hydrolysis', 'Exactly 7.0', 'Less than 3', 'Always 0'], a: 0, exp: 'The conjugate base A⁻ reacts slightly with water to produce OH⁻ ions, raising pH above 7.' },
        { q: 'What does a buffer solution resist?', choices: ['Large changes in pH when small amounts of acid or base are added', 'Evaporation of water', 'Conduction of electricity', 'Changes in mass'], a: 0, exp: 'A conjugate acid-base pair neutralizes small additions of either H⁺ or OH⁻.' }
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
      vocabulary: ['transcription', 'codon', 'translation', 'point mutation'],
      priorKnowledge: [
        'How can just four DNA nucleotides (A, T, C, G) encode instructions for thousands of distinct proteins?',
        'Why might changing a single DNA letter sometimes alter a protein dramatically and other times cause no change at all?'
      ],
      activityA: {
        title: 'Activity A: Template DNA → mRNA → Amino Acid Chain',
        setup: 'Open DNA Lab and transcribe the template strand 3′-TAC-GGA-CTT-ATT-5′ into mRNA and translate using the codon chart.',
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
        { q: 'During transcription, a DNA template sequence 3′-TAC-GCA-5′ produces which mRNA sequence?', choices: ['5′-AUG-CGU-3′', '5′-ATG-CGT-3′', '5′-UAC-GCA-3′', '5′-GCA-TAC-3′'], a: 0, exp: 'In RNA, A pairs with U, T with A, C with G, and G with C.' },
        { q: 'Why can some single-base DNA substitutions be "silent" with no change to the resulting protein?', choices: ['Multiple mRNA codons can specify the exact same amino acid', 'Ribosomes ignore every third mutation', 'Silent mutations delete the entire gene', 'Proteins do not use codons'], a: 0, exp: 'The genetic code is degenerate (redundant), especially at the third wobble base of a codon.' },
        { q: 'Why is a single-nucleotide insertion or deletion near the start of a gene usually more disruptive than a substitution?', choices: ['It shifts the three-base reading frame for every downstream codon', 'It stops DNA replication permanently', 'It only changes one hydrogen bond', 'It doubles chromosome count'], a: 0, exp: 'Frameshift mutations scramble all subsequent triplets and often introduce premature stop codons.' },
        { q: 'Where in a eukaryotic cell does translation of mRNA into a polypeptide occur?', choices: ['At ribosomes in the cytoplasm (or rough ER)', 'Inside the cell wall', 'Inside the chloroplast DNA only', 'Outside the cell membrane'], a: 0, exp: 'mRNA leaves the nucleus and binds ribosomes where tRNA delivers matching amino acids.' },
        { q: 'How does changing a polar amino acid to a nonpolar amino acid inside an enzyme active site affect function?', choices: ['Altered R-group interactions can misfold the active site and reduce catalytic activity', 'All amino acids have identical chemistry', 'Enzymes work without 3D shape', 'DNA repairs the folded protein directly'], a: 0, exp: 'Protein shape and active-site binding depend directly on chemical interactions among amino acid side chains.' }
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
      vocabulary: ['heritable variation', 'differential survival', 'selection pressure', 'allele frequency'],
      priorKnowledge: [
        'Does an individual organism evolve new genes during its lifetime, or do populations evolve across generations?',
        'How does antibiotic overuse cause bacteria populations to become drug-resistant?'
      ],
      activityA: {
        title: 'Activity A: Predation Selection on Camouflage Traits',
        setup: 'Open Evolution Lab with an initial 50% light / 50% dark population on a dark volcanic habitat under visual predation.',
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
        { q: 'Which statement accurately describes how natural selection works?', choices: ['Individuals with heritable traits better suited to current conditions survive and reproduce more, shifting population frequencies', 'Individuals intentionally change their DNA to survive predators', 'Every organism passes acquired scars to offspring', 'Evolution happens only inside one individual in a week'], a: 0, exp: 'Natural selection acts on existing heritable variation through differential reproductive success.' },
        { q: 'Why does a population with zero genetic variation face high extinction risk when climate or habitat shifts suddenly?', choices: ['No individuals possess alternative heritable traits suited to the new environment', 'Uniform populations cannot eat food', 'Clones live forever', 'Mutations happen faster without DNA'], a: 0, exp: 'Standing genetic variation provides the raw material selection needs to adapt to change.' },
        { q: 'In a bacterial colony exposed to an antibiotic, resistant bacteria become common after several generations because:', choices: ['Pre-existing resistant mutants survived treatment and reproduced while susceptible cells died', 'The antibiotic taught bacteria how to build resistance', 'All bacteria merged into one cell', 'Antibiotics destroy human DNA only'], a: 0, exp: 'Antibiotics act as a strong selective filter favoring already-resistant variants.' },
        { q: 'In evolutionary biology, "fitness" is defined as:', choices: ['Relative ability to survive and pass heritable genes to viable offspring', 'Physical muscle weight alone', 'Running speed in all environments', 'Lifespan without reproduction'], a: 0, exp: 'Biological fitness measures reproductive contribution to future generations.' },
        { q: 'Which four elements drive evolution by natural selection?', choices: ['Potential for population growth, heritable variation, competition for limited resources, and differential reproduction', 'Only mutation with zero competition', 'Identical clones and unlimited food', 'Weather changes without heredity'], a: 0, exp: 'Darwinian natural selection requires variation, heredity, competition, and differential reproductive success.' }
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
      vocabulary: ['basic reproduction number (R₀)', 'susceptible / infected / recovered', 'herd immunity threshold', 'exponential growth'],
      priorKnowledge: [
        'Why does an outbreak grow slowly for the first few days and then suddenly surge upward?',
        'What does "flattening the curve" mean mathematically for peak daily infections?'
      ],
      activityA: {
        title: 'Activity A: Transmission Rate & Peak Infection Curve',
        setup: 'Open Epidemic Lab with N = 1,000 people and compare low (R₀ = 1.4), moderate (R₀ = 2.5), and high (R₀ = 4.0) transmission.',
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
        { q: 'If a pathogen has R₀ = 4, what minimum fraction of the population must be immune to reach the theoretical herd-immunity threshold (1 − 1/R₀)?', choices: ['75% (0.75)', '25% (0.25)', '50% (0.50)', '10% (0.10)'], a: 0, exp: '1 − 1/4 = 3/4 = 75%, at which point effective R_e drops to 1.0.' },
        { q: 'In an SIR model, when does the number of currently active infections stop rising and begin to fall?', choices: ['When the effective reproduction number drops below 1 because fewer susceptible hosts remain', 'Only when 100% of people are infected simultaneously', 'On Day 1 automatically', 'When recovered individuals become infinite'], a: 0, exp: 'Peak active cases occur right when new infections per day equal recoveries per day (R_e = 1).' },
        { q: 'Why does early exponential growth look slow at first and sudden later?', choices: ['Multiplying a small base by a constant factor adds small numbers early and huge numbers once the base grows', 'The transmission rule changes randomly every week', 'Populations grow linearly only', 'Computers speed up later'], a: 0, exp: 'Constant proportional growth produces accelerating absolute increases as I(t) rises.' },
        { q: 'What is the main public-health goal of lowering transmission rate ("flattening the curve")?', choices: ['Reducing peak simultaneous cases so healthcare capacity is not overwhelmed', 'Eliminating all mathematical models', 'Making the peak taller and sharper', 'Increasing R₀ above 10'], a: 0, exp: 'Lower transmission spreads cases over time, keeping peak demand below hospital limits.' },
        { q: 'In ecological population models, what plays a role similar to the depletion of susceptible hosts in an SIR outbreak?', choices: ['Resource depletion approaching carrying capacity (K) slowing logistic growth', 'Infinite food supply', 'Zero birth rates from Day 0', 'Constant exponential growth forever'], a: 0, exp: 'Both epidemic saturation and ecological carrying capacity create negative feedback that halts exponential growth.' }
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
      vocabulary: ['radiative forcing', 'albedo feedback', 'carbon sink', 'greenhouse gas'],
      priorKnowledge: [
        'Why is Earth’s average surface temperature ~15 °C instead of −18 °C without an atmosphere?',
        'How does melting bright Arctic sea ice into dark open ocean amplify warming?'
      ],
      activityA: {
        title: 'Activity A: Emissions Pathways & Atmospheric CO₂',
        setup: 'Open Climate Explorer and compare three emissions trajectories (High Emissions, Stabilized, Rapid Net-Zero) from 2025 to 2100.',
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
        { q: 'How do greenhouse gases (CO₂, CH₄, H₂O vapor) warm Earth’s lower atmosphere?', choices: ['They transmit incoming visible sunlight but absorb and re-emit outgoing infrared radiation', 'They block 100% of sunlight from reaching Earth', 'They burn chemically in the sky', 'They pull Earth closer to the Sun'], a: 0, exp: 'Greenhouse molecules absorb longwave thermal infrared emitted by Earth’s surface and re-radiate energy in all directions.' },
        { q: 'Why is Arctic sea-ice loss classified as a positive (reinforcing) climate feedback?', choices: ['Dark ocean water absorbs more sunlight than bright reflective ice, causing further warming and melt', 'Melting ice produces cold snowstorms worldwide', 'Positive means beneficial for polar bears', 'Ice absorbs more solar energy than dark water'], a: 0, exp: 'Lower surface albedo increases absorbed solar energy, amplifying the initial warming.' },
        { q: 'What are Earth’s two major natural carbon sinks that absorb roughly half of annual human CO₂ emissions?', choices: ['Oceans and terrestrial ecosystems (forests/soils)', 'The Moon and asteroids', 'Granite mountains only', 'Glass buildings'], a: 0, exp: 'Ocean dissolution and terrestrial photosynthesis absorb substantial CO₂, though sinks can weaken under stress.' },
        { q: 'Even if global CO₂ emissions drop sharply to net-zero, why does global temperature stabilize rather than immediately plunge back to 1850 levels?', choices: ['Long-lived atmospheric CO₂ and stored ocean heat dissipate slowly over centuries', 'The Sun keeps getting 10× hotter every year', 'Earth stops radiating infrared energy', 'Carbon sinks vanish immediately'], a: 0, exp: 'Cumulative atmospheric CO₂ persists for centuries, so net-zero halts further warming rather than instantly cooling.' },
        { q: 'Which energy budget condition produces global warming over time?', choices: ['Incoming absorbed solar energy exceeds outgoing infrared energy leaving Earth to space', 'Outgoing infrared exceeds incoming solar energy', 'Both fluxes equal zero', 'Earth’s core replaces sunlight'], a: 0, exp: 'A positive radiative imbalance adds net thermal energy to the ocean-atmosphere system.' }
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
      vocabulary: ['horizontal velocity (v_x)', 'vertical acceleration (g)', 'launch angle', 'range'],
      priorKnowledge: [
        'If Ball A is dropped straight down from a table while Ball B is rolled horizontally off the same height at the same instant (ignoring air drag), which hits the floor first?',
        'Which launch angle maximizes horizontal range on flat ground when air resistance is negligible?'
      ],
      activityA: {
        title: 'Activity A: Launch Angle vs. Range & Hang Time',
        setup: 'Open Physics Motion Lab with initial speed v₀ = 20 m/s, g = 9.8 m/s², air drag OFF. Fire at 30°, 45°, and 60°.',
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
        { q: 'Ignoring air resistance, which launch angle on level ground yields the maximum horizontal range for a given speed?', choices: ['45°', '15°', '75°', '90°'], a: 0, exp: 'R = v₀²·sin(2θ)/g reaches its maximum when sin(2θ) = 1, so θ = 45°.' },
        { q: 'At the very top (apex) of a projectile’s curved arc launched at 45°, what are its vertical velocity and vertical acceleration?', choices: ['v_y = 0 m/s, a_y = −9.8 m/s² downward', 'v_y = 0 m/s, a_y = 0 m/s²', 'v_y = max, a_y = 0 m/s²', 'Both velocity and acceleration reverse upward'], a: 0, exp: 'Vertical speed momentarily hits zero at the peak, while gravity continues accelerating the object downward at 9.8 m/s².' },
        { q: 'Ignoring air resistance, two projectiles launched at the same speed at 30° and 60° have:', choices: ['The exact same horizontal range, with 60° reaching higher and staying aloft longer', 'The exact same peak height', '60° landing twice as far as 30°', '30° staying aloft longer'], a: 0, exp: 'Complementary angles have equal sin(2θ), giving identical level-ground range.' },
        { q: 'According to Newton’s Second Law (a = F_net / m), doubling net force on a cart while keeping mass constant:', choices: ['Doubles its acceleration', 'Cuts acceleration in half', 'Leaves acceleration unchanged', 'Reverses mass'], a: 0, exp: 'Acceleration is directly proportional to net force for a fixed mass.' },
        { q: 'Why does a heavy bowling ball fall at the same acceleration as a golf ball in a vacuum?', choices: ['Gravitational force scales with mass (mg), so m cancels in a = mg/m = g', 'Gravity does not pull on small masses', 'Vacuums remove mass', 'Both weigh the same'], a: 0, exp: 'Greater gravitational pull on the heavier mass is exactly offset by its greater inertia.' }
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
      vocabulary: ['capacity factor', 'intermittency', 'battery storage (MWh)', 'energy efficiency'],
      priorKnowledge: [
        'Why can solar panels alone not meet an evening city peak load at 7:00 PM without storage or complementary generation?',
        'How does Maine’s coastal wind complement daytime solar output across seasons?'
      ],
      activityA: {
        title: 'Activity A: Solar vs. Wind Daily Output Profiles',
        setup: 'Open Renewable Energy Lab and compare 24-hour generation curves for 100 MW Solar, 100 MW Offshore Wind, and a 50/50 Hybrid.',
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
        { q: 'Why does pairing solar generation with wind and battery storage improve grid reliability?', choices: ['Diverse sources and storage cover evening and cloudy hours when solar output drops', 'Batteries generate infinite energy without charging', 'Wind only blows at noon', 'Solar panels produce maximum power at midnight'], a: 0, exp: 'Complementary resource timing plus stored surplus flattens intermittency gaps.' },
        { q: 'A 100 MW wind farm averages 40 MW of actual power output over a year. What is its capacity factor?', choices: ['40%', '100%', '25%', '60%'], a: 0, exp: 'Capacity factor = Average Output / Nameplate Capacity = 40 / 100 = 40%.' },
        { q: 'When a grid battery stores 100 MWh of electrical energy and returns 88 MWh later, what happened to the remaining 12 MWh?', choices: ['Converted into thermal energy (heat) during charging, conversion, and discharging', 'Destroyed completely', 'Turned into extra wind', 'Vanished from the universe'], a: 0, exp: 'Second Law of Thermodynamics: real energy conversions always dissipate a fraction as heat.' },
        { q: 'Why do energy engineers often prioritize building insulation and LED retrofits before adding new power plants?', choices: ['Cutting peak demand lowers both generation capacity and storage needed at lower cost', 'LEDs generate electricity', 'Insulation increases heating bills', 'Efficiency raises carbon emissions'], a: 0, exp: 'Reducing baseline demand shrinks the entire supply and storage infrastructure required.' },
        { q: 'What energy conversion occurs inside a wind turbine generator?', choices: ['Kinetic energy of moving air → mechanical rotation → electrical energy', 'Thermal energy → nuclear energy → light', 'Chemical bonds → gravitational potential', 'Sound waves → magnetic mass'], a: 0, exp: 'Wind spins blades driving an electromagnetic generator that converts mechanical work into electricity.' }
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
      vocabulary: ['half-life', 'parent isotope', 'daughter product', 'alpha / beta decay'],
      priorKnowledge: [
        'Can heating or squeezing a radioactive sample speed up its half-life? Predict and explain.',
        'If you start with 1,000 coins and remove every coin that lands heads each toss, roughly how many remain after 3 tosses?'
      ],
      activityA: {
        title: 'Activity A: Exponential Half-Life Decay Curve',
        setup: 'Open Nuclear Lab with 400 parent nuclei (e.g., Carbon-14, t₁/₂ = 5,730 years). Record parent and daughter counts after 1, 2, 3, and 4 half-lives.',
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
        { q: 'A fossilized wood sample retains 25% of its original Carbon-14 (half-life = 5,730 years). How old is the sample?', choices: ['11,460 years (2 half-lives)', '5,730 years (1 half-life)', '17,190 years (3 half-lives)', '2,865 years (0.5 half-life)'], a: 0, exp: '100% → 50% (1) → 25% (2), so 2 × 5,730 = 11,460 years.' },
        { q: 'When a nucleus undergoes alpha decay (emitting ⁴₂He), how do its mass number (A) and atomic number (Z) change?', choices: ['Mass number decreases by 4; atomic number decreases by 2', 'Both increase by 2', 'Mass number stays constant; atomic number increases by 1', 'Both drop to zero'], a: 0, exp: 'An alpha particle removes 2 protons and 2 neutrons (total 4 nucleons).' },
        { q: 'In beta-minus decay, a neutron converts into a proton and emits an electron (⁰₋₁e). How does the nucleus change?', choices: ['Mass number stays the same; atomic number increases by 1', 'Mass number decreases by 4', 'Atomic number decreases by 2', 'The element stays identical'], a: 0, exp: 'Total nucleons remain constant while proton count Z increases by 1.' },
        { q: 'Why can Carbon-14 NOT be used to date a 200-million-year-old dinosaur fossil directly?', choices: ['After ~50,000 years too little Carbon-14 remains to measure reliably', 'Dinosaurs did not contain carbon', 'Half-life stops after 10,000 years', 'Carbon-14 only forms in metals'], a: 0, exp: 'Geologists date Mesozoic rock layers using long-half-life isotopes like Potassium-40 or Uranium-238.' },
        { q: 'What remains strictly conserved in every balanced nuclear reaction (fission, fusion, and decay)?', choices: ['Total nucleon (mass) number and total electric charge', 'Number of identical molecules', 'Chemical bonds', 'Volume of water'], a: 0, exp: 'Sum of mass numbers A and sum of charges Z are identical on both sides of any nuclear equation.' }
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
      vocabulary: ['electronegativity', 'polar covalent bond', 'hydrogen bonding', 'boiling point'],
      priorKnowledge: [
        'Why do oil and water separate into layers instead of mixing evenly?',
        'Water (H₂O, molar mass 18 g/mol) is a liquid at room temperature, while heavier methane (CH₄, 16 g/mol) and CO₂ (44 g/mol) are gases. Why?'
      ],
      activityA: {
        title: 'Activity A: 3D Shape & Net Molecular Dipole',
        setup: 'Open 3D Molecule Lab and inspect H₂O (bent), CO₂ (linear), NH₃ (trigonal pyramidal), and CH₄ (tetrahedral).',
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
        { q: 'Why is carbon dioxide (O=C=O) a nonpolar molecule even though C=O bonds are polar?', choices: ['Its linear symmetry causes the two equal opposite bond dipoles to cancel out', 'Oxygen and carbon have identical electronegativity', 'CO₂ contains ionic bonds', 'Linear molecules cannot have electrons'], a: 0, exp: 'Equal bond vectors pointing 180° apart sum to zero net molecular dipole.' },
        { q: 'Which intermolecular force explains water’s unusually high boiling point (100 °C) for its small molar mass?', choices: ['Hydrogen bonding between O–H dipoles of neighboring water molecules', 'London dispersion forces only', 'Metallic electron seas', 'Nuclear strong force'], a: 0, exp: 'Strong electrostatic attraction between δ+ H and δ− O lone pairs requires high thermal energy to break.' },
        { q: 'During boiling of liquid water into steam, which attractions are overcome?', choices: ['Intermolecular forces between neighboring H₂O molecules (covalent O–H bonds stay intact)', 'Covalent O–H bonds split into H₂ and O₂ gas', 'Atomic nuclei break apart', 'Electrons leave oxygen permanently'], a: 0, exp: 'Phase changes separate intact molecules from one another without breaking intramolecular covalent bonds.' },
        { q: 'Why does nonpolar vegetable oil fail to dissolve in polar water?', choices: ['Water molecules attract one another via hydrogen bonds far more strongly than they attract nonpolar oil', 'Oil is heavier than solid iron', 'Water has zero polarity', 'Oil evaporates instantly'], a: 0, exp: 'Strong water-water attractions exclude nonpolar hydrocarbons ("like dissolves like").' },
        { q: 'In general, a molecular liquid with stronger intermolecular forces will have:', choices: ['A higher boiling point and higher surface tension', 'A lower boiling point and instant evaporation', 'Zero viscosity', 'No liquid phase'], a: 0, exp: 'Stronger particle-particle attraction requires greater kinetic energy (higher temperature) for molecules to escape into gas.' }
      ]
    })
  ];

  function listSheets(filter) {
    var f = filter || {};
    return SHEETS.filter(function (s) {
      if (f.gradeBand && f.gradeBand !== 'all' && s.gradeBand !== f.gradeBand) return false;
      if (f.domain && f.domain !== 'all' && s.domain !== f.domain) return false;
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

  function buildPrintableExplorationSheetHtml(sheetId, opts) {
    var s = typeof sheetId === 'object' ? sheetId : getSheetById(sheetId);
    if (!s) throw new Error('Unknown NGSS Exploration Sheet: ' + sheetId);
    var o = opts || {};
    var includeKey = o.includeTeacherKey !== false && o.includeKey !== false;
    var pageSize = o.pageSize === 'a4' ? 'A4' : 'letter';
    var letters = 'ABCD';
    var makeTableHtml = function (act) {
      var ths = act.tableHeaders.map(function (h) { return '<th>' + escHtml(h) + '</th>'; }).join('');
      var rows = act.tableRows.map(function (r) {
        var tds = '<td><strong>' + escHtml(r) + '</strong></td>';
        for (var c = 1; c < act.tableHeaders.length; c++) tds += '<td class="fill">&nbsp;</td>';
        return '<tr>' + tds + '</tr>';
      }).join('\n');
      return '<table><thead><tr>' + ths + '</tr></thead><tbody>' + rows + '</tbody></table>';
    };

    var priorHtml = s.priorKnowledge.map(function (q, i) {
      return '<li><p><strong>' + (i + 1) + '.</strong> ' + escHtml(q) + '</p><div class="line"></div><div class="line"></div></li>';
    }).join('\n');

    var assessHtml = s.assessment.map(function (it, i) {
      var ch = it.choices.map(function (c, ci) {
        return '<li><span class="chk">&#9744;</span> <strong>' + letters.charAt(ci) + '.</strong> ' + escHtml(c) + '</li>';
      }).join('');
      return '<li class="q-item"><p><strong>' + (i + 1) + '.</strong> ' + escHtml(it.q) + '</p><ul class="opts">' + ch + '</ul></li>';
    }).join('\n');

    var keyHtml = !includeKey ? '' : (
      '<section class="key-page">\n' +
      '<h2>Teacher Guide &amp; Answer Key — ' + escHtml(s.title) + '</h2>\n' +
      '<p class="meta"><strong>NGSS:</strong> ' + escHtml(s.ngss) + ' (' + escHtml(s.ngssTitle) + ') · <strong>Simulation:</strong> ' + escHtml(s.simName) + ' (<code>' + escHtml(s.simFile) + '</code>)</p>\n' +
      '<div class="box"><strong>Expected Lab Trends &amp; Facilitation Note:</strong> ' + escHtml(s.teacherNotes) + '</div>\n' +
      '<h3>5-Question Assessment Check Key</h3>\n' +
      '<table><thead><tr><th>#</th><th>Correct Answer</th><th>Rationale</th></tr></thead><tbody>\n' +
      s.assessment.map(function (it, i) {
        return '<tr><td><strong>' + (i + 1) + '</strong></td><td><strong>' + letters.charAt(it.a) + '.</strong> ' + escHtml(it.choices[it.a]) + '</td><td>' + escHtml(it.exp) + '</td></tr>';
      }).join('\n') +
      '\n</tbody></table>\n</section>\n'
    );

    return '<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n' +
      '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'none\'; style-src \'unsafe-inline\'; img-src \'none\'; connect-src \'none\'; form-action \'none\'; base-uri \'none\'; object-src \'none\'">\n' +
      '<meta name="referrer" content="no-referrer">\n' +
      '<title>' + escHtml(s.title) + ' — NGSS Student Exploration Sheet</title>\n' +
      '<style>@page{size:' + pageSize + ';margin:14mm}body{font-family:system-ui,-apple-system,Segoe UI,sans-serif;color:#111;margin:16px auto;max-width:780px;line-height:1.45;font-size:13.5px}' +
      'h1{font-size:1.35rem;margin:0 0 4px}h2{font-size:1.08rem;margin:16px 0 6px;border-bottom:1.5px solid #1e3a5f;padding-bottom:2px;color:#1e3a5f}h3{font-size:.98rem;margin:12px 0 6px}' +
      '.meta{font-size:.88rem;color:#333;margin:0 0 10px}.badge{display:inline-block;border:1px solid #1e3a5f;border-radius:4px;padding:1px 6px;font-weight:700;font-size:.8rem;margin-right:6px}' +
      '.box{border:1px solid #94a3b8;background:#f8fafc;border-radius:6px;padding:8px 10px;margin:8px 0}' +
      'ol{padding-left:18px;margin:6px 0}ul.opts{list-style:none;padding-left:14px;margin:4px 0 10px}ul.opts li{margin:2px 0}.chk{font-size:1.05em}' +
      '.line{border-bottom:1px solid #555;height:22px;margin:4px 0}table{width:100%;border-collapse:collapse;margin:8px 0}th,td{border:1px solid #333;padding:6px 8px;text-align:left;vertical-align:top;font-size:.88rem}th{background:#eef3f8}td.fill{min-height:26px;height:26px}' +
      '.q-item{break-inside:avoid}.key-page{page-break-before:always;margin-top:20px;padding-top:12px;border-top:2px dashed #666}@media print{body{margin:0}.key-page{border-top:none}}</style>\n' +
      '</head>\n<body>\n' +
      '<p class="meta"><span class="badge">NGSS ' + escHtml(s.ngss) + '</span><span class="badge">Grades ' + escHtml(s.gradeBand) + '</span><span class="badge">' + escHtml(s.domain) + '</span></p>\n' +
      '<h1>Student Exploration: ' + escHtml(s.title) + '</h1>\n' +
      '<p class="meta"><strong>Code Name:</strong> _______________________ &nbsp; <strong>Date:</strong> _____________ &nbsp; <strong>AlloFlow Lab:</strong> ' + escHtml(s.simName) + '</p>\n' +
      '<div class="box"><strong>Key Vocabulary:</strong> ' + escHtml(s.vocabulary.join(' · ')) + '</div>\n' +
      '<h2>Part 1: Prior Knowledge Questions (Before Opening the Simulation)</h2>\n<ol>' + priorHtml + '</ol>\n' +
      '<h2>Part 2: ' + escHtml(s.activityA.title) + '</h2>\n<p>' + escHtml(s.activityA.setup) + '</p>\n' +
      makeTableHtml(s.activityA) + '\n<ol>' +
      s.activityA.analysis.map(function (q) { return '<li>' + escHtml(q) + '<div class="line"></div><div class="line"></div></li>'; }).join('') +
      '</ol>\n' +
      '<h2>Part 3: ' + escHtml(s.activityB.title) + '</h2>\n<p>' + escHtml(s.activityB.setup) + '</p>\n' +
      makeTableHtml(s.activityB) + '\n<ol>' +
      s.activityB.analysis.map(function (q) { return '<li>' + escHtml(q) + '<div class="line"></div><div class="line"></div></li>'; }).join('') +
      '</ol>\n' +
      '<div class="box"><strong>Claim–Evidence–Reasoning (CER) Synthesis:</strong> ' + escHtml(s.cerPrompt) + '<div class="line"></div><div class="line"></div><div class="line"></div></div>\n' +
      '<h2>Part 4: 5-Question Assessment Check</h2>\n<ol class="q-list">' + assessHtml + '</ol>\n' +
      keyHtml +
      '</body>\n</html>\n';
  }

  function buildInteractiveExplorationSheetHtml(sheetId, opts) {
    var s = typeof sheetId === 'object' ? sheetId : getSheetById(sheetId);
    if (!s) throw new Error('Unknown NGSS Exploration Sheet: ' + sheetId);
    var o = opts || {};
    var core = o.verifyCore || (root && root.AlloPacketVerify);
    if (!core && typeof require === 'function') {
      try { core = require('./packets_verify_core.js'); } catch (_) {}
    }
    if (!core || typeof core.sha256 !== 'function') {
      throw new Error('AlloPacketVerify (sha256) is required to build an interactive exploration sheet.');
    }
    var packetId = 'stem-explore-' + slugify(s.id);
    var payload = {
      lessonId: packetId,
      revision: '1',
      title: 'Exploration: ' + s.title,
      mode: 'practice',
      form: 'ngss-exploration',
      sheet: {
        id: s.id,
        title: s.title,
        gradeBand: s.gradeBand,
        domain: s.domain,
        ngss: s.ngss,
        ngssTitle: s.ngssTitle,
        simName: s.simName,
        simKey: s.simKey,
        vocabulary: s.vocabulary,
        priorKnowledge: s.priorKnowledge,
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
            standard: 'NGSS.' + s.ngss,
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
      'hdr.appendChild(el("p","badges","NGSS "+sh.ngss+" · Grades "+sh.gradeBand+" · "+sh.domain+" · "+sh.simName));',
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
      'codeBox.appendChild(codeLbl);codeBox.appendChild(codeIn);',
      'codeBox.appendChild(el("p","vocab","Key Vocabulary: "+sh.vocabulary.join(" · ")));',
      'app.appendChild(codeBox);',
      'var p1=el("section","card");p1.appendChild(el("h2","","Part 1: Prior Knowledge Questions"));',
      'var pkInputs=[];',
      'sh.priorKnowledge.forEach(function(q,i){var lb=el("label","q-lbl",(i+1)+". "+q);lb.setAttribute("for","pk-"+i);var ta=el("textarea","ta","");ta.id="pk-"+i;ta.rows=2;p1.appendChild(lb);p1.appendChild(ta);pkInputs.push(ta);});',
      'app.appendChild(p1);',
      'function buildActivitySection(partNum,act,prefix){',
      '  var sec=el("section","card");sec.appendChild(el("h2","","Part "+partNum+": "+act.title));',
      '  sec.appendChild(el("p","meta",act.setup));',
      '  var tbl=el("table","tbl");var thead=el("thead");var htr=el("tr");',
      '  act.tableHeaders.forEach(function(h){var th=el("th","",h);th.scope="col";htr.appendChild(th);});',
      '  thead.appendChild(htr);tbl.appendChild(thead);var tb=el("tbody");',
      '  act.tableRows.forEach(function(r,ri){var tr=el("tr");var rth=el("th","",r);rth.scope="row";tr.appendChild(rth);for(var ci=1;ci<act.tableHeaders.length;ci++){var td=el("td");var ti=el("input","cell-in","");ti.type="text";ti.setAttribute("aria-label",r+" "+act.tableHeaders[ci]);td.appendChild(ti);tr.appendChild(td);}tb.appendChild(tr);});',
      '  tbl.appendChild(tb);sec.appendChild(tbl);',
      '  act.analysis.forEach(function(aq,ai){var lb=el("label","q-lbl",(ai+1)+". "+aq);lb.setAttribute("for",prefix+"-a-"+ai);var ta=el("textarea","ta","");ta.id=prefix+"-a-"+ai;ta.rows=2;sec.appendChild(lb);sec.appendChild(ta);});',
      '  return sec;',
      '}',
      'app.appendChild(buildActivitySection(2,sh.activityA,"actA"));',
      'var p3=buildActivitySection(3,sh.activityB,"actB");',
      'var cerLbl=el("label","q-lbl","Claim–Evidence–Reasoning (CER): "+sh.cerPrompt);cerLbl.setAttribute("for","ex-cer");',
      'var cerTa=el("textarea","ta","");cerTa.id="ex-cer";cerTa.rows=3;p3.appendChild(cerLbl);p3.appendChild(cerTa);',
      'app.appendChild(p3);',
      'var p4=el("section","card");p4.appendChild(el("h2","","Part 4: 5-Question Assessment Check (Auto-Graded)"));',
      'var controls=[];var letters="ABCD";',
      'items.forEach(function(it,idx){',
      '  var blk=el("article","q-blk");blk.appendChild(el("p","q-lbl",(idx+1)+". "+it.prompt));',
      '  var grp=el("div","opts");grp.setAttribute("role","radiogroup");grp.setAttribute("aria-label","Question "+(idx+1));',
      '  it.choices.forEach(function(ch,ci){var lb=el("label","opt");var r=el("input","","");r.type="radio";r.name="q_"+idx;r.value=ch;lb.appendChild(r);lb.appendChild(document.createTextNode(" "+letters.charAt(ci)+". "+ch));grp.appendChild(lb);});',
      '  var fb=el("p","fb","");fb.hidden=true;blk.appendChild(grp);blk.appendChild(fb);p4.appendChild(blk);',
      '  controls.push({item:it,getValue:function(){var c=grp.querySelector("input:checked");return c?c.value:"";},fb:fb});',
      '});',
      'var actRow=el("div","tools");',
      'var chkBtn=el("button","btn btn-primary","Check 5-Question Assessment");chkBtn.type="button";chkBtn.id="ex-check";',
      'var saveBtn=el("button","btn","Save Results CSV (for Add up results)");saveBtn.type="button";saveBtn.id="ex-save";saveBtn.disabled=true;',
      'var statusEl=el("p","meta","");statusEl.id="ex-status";statusEl.setAttribute("role","status");statusEl.setAttribute("aria-live","polite");',
      'actRow.appendChild(chkBtn);actRow.appendChild(saveBtn);p4.appendChild(actRow);p4.appendChild(statusEl);app.appendChild(p4);',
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
      '  lastResult.rows.forEach(function(r){var sup="offline_quiz;ngss_exploration;std:"+r.std+";csv_quote_v1";lines.push(["alloflow-packet-result/1",lastResult.sid,lesson.lessonId,"1",lesson.form,"practice",lastResult.code,lastResult.startedLocal,lastResult.finishedLocal,lastResult.durS,r.n,r.itemId,"exit_ticket","Quick Check","1",r.word,r.target,r.resp,r.ok?"1":"0",r.ft?"1":"0",tries,r.ms,sup,r.ok?"":"review"].map(csvCell).join(","));});',
      '  var csv="\\ufeff"+lines.join("\\r\\n")+"\\r\\n";',
      '  var blob=new Blob([csv],{type:"text/csv;charset=utf-8"});var url=URL.createObjectURL(blob);var a=document.createElement("a");a.href=url;a.download=lesson.lessonId+"-"+lastResult.code.replace(/[^A-Za-z0-9._-]+/g,"-")+".csv";document.body.appendChild(a);a.click();a.remove();setTimeout(function(){try{URL.revokeObjectURL(url);}catch(_){}},5000);',
      '  statusEl.textContent="Saved CSV results for "+lastResult.code+".";',
      '});',
      '})();'
    ].join('\n');

    var digest = core.sha256(utf8Bytes(scriptBody));
    var csp = "default-src 'none'; script-src 'sha256-" + digest.base64 + "'; style-src 'unsafe-inline'; img-src 'none'; connect-src 'none'; form-action 'none'; base-uri 'none'";
    var manifest = {
      kind: 'alloflow-packet-manifest',
      version: 1,
      packet: {
        id: packetId,
        version: '1',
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
      '.card{background:#fff;border:1px solid #cbd5e1;border-radius:12px;padding:14px 16px;margin-bottom:14px}.vocab{font-size:.9rem;font-weight:600;color:#0f766e;margin:10px 0 0}.tools{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px}' +
      '.btn{min-height:44px;padding:8px 14px;border-radius:8px;border:1px solid #94a3b8;background:#fff;color:#0f172a;font-weight:700;cursor:pointer}.btn-primary{background:#1d4ed8;border-color:#1d4ed8;color:#fff}.btn:disabled{opacity:.5;cursor:not-allowed}' +
      '.q-lbl{display:block;font-weight:700;margin:10px 0 4px}.inp,.ta,.cell-in{width:100%;box-sizing:border-box;border:1px solid #94a3b8;border-radius:6px;padding:8px;font:inherit}.tbl{width:100%;border-collapse:collapse;margin:8px 0}.tbl th,.tbl td{border:1px solid #94a3b8;padding:6px;text-align:left}.tbl th{background:#eef2ff}' +
      '.q-blk{border-top:1px solid #e2e8f0;padding-top:10px;margin-top:10px}.opts{display:grid;gap:6px;margin:6px 0}.opt{display:flex;align-items:flex-start;gap:8px;min-height:44px;padding:8px;border:1px solid #cbd5e1;border-radius:8px;cursor:pointer}.fb{font-weight:700;margin:6px 0}.fb.ok{color:#166534}.fb.miss{color:#991b1b}@media print{.tools{display:none}}</style>\n' +
      '</head>\n<body>\n<main id="app"><p>Turn on JavaScript to complete this offline exploration sheet.</p></main>\n' +
      '<script type="application/json" id="packet-manifest">' + safeJsonForScript(manifest) + '</script>\n' +
      '<script>' + scriptBody + '</script>\n' +
      '</body>\n</html>\n';
  }

  var api = {
    VERSION: VERSION,
    SHEETS: SHEETS,
    listSheets: listSheets,
    getSheetById: getSheetById,
    buildPrintableExplorationSheetHtml: buildPrintableExplorationSheetHtml,
    buildInteractiveExplorationSheetHtml: buildInteractiveExplorationSheetHtml
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.AlloStemExplorationSheets = api;
})(typeof window !== 'undefined' ? window : globalThis);
