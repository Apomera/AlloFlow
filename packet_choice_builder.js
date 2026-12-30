// Builder, curated K-12 starter templates, and reopen reader for Sort, Sequence, Tiered Writing, and Choice Board packets.
// Plain UMD script for browser pages (window.AlloPacketChoice) and Node (module.exports).
// Zero network, zero storage, zero markup strings. Deterministic output: identical choices always produce the same file.
(function (root) {
  'use strict';

  var VERSION = 1;
  var CHOICE_ACTIVITIES = ['concept_sort', 'sequence_order', 'tiered_writing', 'choice_board'];
  var CHECK_CAPABLE = { concept_sort: true, sequence_order: true };

  // Static monochrome 24x24 SVG data URIs (pure geometric strokes, zero scripts, zero external links).
  var SVG_ICONS = {
    sun: 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjMWQyNDMzIiBzdHJva2Utd2lkdGg9IjIiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCI+PGNpcmNsZSBjeD0iMTIiIGN5PSIxMiIgcj0iNCIvPjxwYXRoIGQ9Ik0xMiAydjNNMTIgMTl2M000LjkgNC45bDIuMSAyLjFNMTcgMTdsMi4xIDIuMU0yIDEyaDNNMTkgMTJoM000LjkgMTkuMUw3IDE3TTE3IDdsMi4xLTIuMSIvPjwvc3ZnPg==',
    leaf: 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjMWQyNDMzIiBzdHJva2Utd2lkdGg9IjIiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCI+PHBhdGggZD0iTTUgMjFjMi04IDctMTQgMTUtMTYtMiA5LTYgMTQtMTUgMTZ6Ii8+PHBhdGggZD0iTTUgMjFsNy03Ii8+PC9zdmc+',
    drop: 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjMWQyNDMzIiBzdHJva2Utd2lkdGg9IjIiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCI+PHBhdGggZD0iTTEyIDNzNiA3IDYgMTFhNiA2IDAgMSAxLTEyIDBjMC00IDYtMTEgNi0xMXoiLz48L3N2Zz4=',
    cube: 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjMWQyNDMzIiBzdHJva2Utd2lkdGg9IjIiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCI+PHBhdGggZD0iTTEyIDNsOCA0LjV2OUwxMiAyMWwtOC00LjV2LTlMMTIgM3oiLz48cGF0aCBkPSJNMTIgMTJsOC00LjVNMTIgMTJ2OU0xMiAxMkw0IDcuNSIvPjwvc3ZnPg==',
    cloud: 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjMWQyNDMzIiBzdHJva2Utd2lkdGg9IjIiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCI+PHBhdGggZD0iTTYgMTloMTFhNCA0IDAgMCAwIC41LTcuOUE1LjUgNS41IDAgMCAwIDcgOS41IDMuNSAzLjUgMCAwIDAgNiAxOXoiLz48L3N2Zz4=',
    book: 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjMWQyNDMzIiBzdHJva2Utd2lkdGg9IjIiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCI+PHBhdGggZD0iTTQgNWg2YTMgMyAwIDAgMSAzIDN2MTJhMiAyIDAgMCAwLTItMkg0eiIvPjxwYXRoIGQ9Ik0yMCA1aC02YTMgMyAwIDAgMC0zIDN2MTJhMiAyIDAgMCAxIDItMmg3eiIvPjwvc3ZnPg==',
    scale: 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjMWQyNDMzIiBzdHJva2Utd2lkdGg9IjIiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCI+PHBhdGggZD0iTTEyIDN2MThNNSA3aDE0TTcgN2wtMyA3aDZ6TTE3IDdsLTMgN2g2ek04IDIxaDgiLz48L3N2Zz4=',
  };

  var STARTER_TEMPLATES = [
    {
      id: 'sci_ecosystems_choice',
      subject: 'Science',
      gradeBand: 'Grades 4-6',
      activity: 'choice_board',
      name: 'Ecosystems Energy Flow (Choice Board)',
      title: 'Ecosystems Energy Flow Choice Board',
      summary: 'One science goal with 3 pathways: Concept Sort, Food Chain Sequence, or Tiered Writing.',
      suggestedGlossary: {
        Ecosystem: { es: 'Ecosistema', ar: '\u0646\u0638\u0627\u0645 \u0628\u064a\u0626\u064a' },
        Producer: { es: 'Productor', ar: '\u0645\u0646\u062a\u062c' },
        Consumer: { es: 'Consumidor', ar: '\u0645\u0633\u062a\u0647\u0644\u0643' },
        Decomposer: { es: 'Descomponedor', ar: '\u0645\u062d\u0644\u0644' },
        Energy: { es: 'Energ\u00eda', ar: '\u0637\u0627\u0642\u0629' },
        Sunlight: { es: 'Luz solar', ar: '\u0636\u0648\u0621 \u0627\u0644\u0634\u0645\u0633' },
      },
      item: {
        id: 'cb-eco-1',
        word: 'Ecosystems Energy Flow',
        goal: 'Show how energy moves from the sun through producers, consumers, and decomposers.',
        prompt: 'Pick one pathway below to show how energy moves through an ecosystem. You can switch before finishing.',
        hint: 'Not sure which path fits best? Pick Sort to group organisms visually, Order to trace a 4-step food chain, or Explain to write with sentence frames or your own words.',
        pathways: [
          {
            id: 'path_sort',
            kind: 'concept_sort',
            title: 'Sort the Organisms',
            summary: 'Group living things into Producers, Consumers, and Decomposers.',
            data: {
              id: 'eco-sort',
              word: 'Ecosystem Roles',
              prompt: 'Place each organism into its ecosystem role.',
              hint: 'Producers make food from sunlight, consumers eat other living things, and decomposers break down dead material.',
              workedExample: 'Parallel example: Sunflower -> Producer (uses sunlight); deer -> Consumer (eats plants); mold on dead fruit -> Decomposer (breaks down remains).',
              categories: [
                { id: 'prod', label: 'Producers', description: 'Make food using sunlight', icon: SVG_ICONS.leaf },
                { id: 'cons', label: 'Consumers', description: 'Eat plants or animals', icon: SVG_ICONS.sun },
                { id: 'dec', label: 'Decomposers', description: 'Break down dead matter', icon: SVG_ICONS.drop },
              ],
              cards: [
                { id: 'c1', text: 'Oak tree', detail: 'Uses sunlight to make food', icon: SVG_ICONS.leaf, category: 'prod' },
                { id: 'c2', text: 'Meadow grass', detail: 'Green blades grow in sun', category: 'prod' },
                { id: 'c3', text: 'Red fox', detail: 'Hunts mice and eats berries', category: 'cons' },
                { id: 'c4', text: 'Field mouse', detail: 'Eats seeds and stems', category: 'cons' },
                { id: 'c5', text: 'Forest mushroom', detail: 'Grows on fallen logs', category: 'dec' },
                { id: 'c6', text: 'Earthworm', detail: 'Turns dead leaves into soil', category: 'dec' },
              ],
            },
          },
          {
            id: 'path_seq',
            kind: 'sequence_order',
            title: 'Order the Food Chain',
            summary: 'Put the four steps of energy transfer in order from first to last.',
            data: {
              id: 'eco-seq',
              word: 'Food Chain Order',
              prompt: 'Order how energy travels through a meadow food chain from start to finish.',
              hint: 'Begin with the energy source that powers every plant.',
              workedExample: 'Parallel pond chain: (1) Sun warms the pond -> (2) Algae make food -> (3) Minnows eat algae -> (4) Bacteria recycle dead matter into pond mud.',
              steps: [
                { id: 's1', label: 'Sunlight', text: 'Energy from the sun shines on the meadow.' },
                { id: 's2', label: 'Producer', text: 'Clover uses sunlight to grow and store energy.' },
                { id: 's3', label: 'Consumer', text: 'A rabbit eats clover, and a hawk hunts the rabbit.' },
                { id: 's4', label: 'Decomposer', text: 'Bacteria and fungi return nutrients from remains back to soil.' },
              ],
            },
          },
          {
            id: 'path_write',
            kind: 'tiered_writing',
            title: 'Explain Energy Flow',
            summary: 'Write a short explanation with frames, starters, or independent writing.',
            data: {
              id: 'eco-write',
              word: 'Explain Energy Flow',
              prompt: 'Explain how energy starts with the sun and moves through producers, consumers, and decomposers.',
              hint: 'Trace the path in order: sunlight -> producers (plants) -> consumers (animals) -> decomposers returning nutrients to soil.',
              workedExample: 'Model structure (pond example): "Sunlight powers pond algae (producers). Fish (consumers) gain energy by eating algae, and bacteria (decomposers) recycle nutrients when organisms die."',
              passageTitle: 'Reference Note: Meadow Energy',
              passage: 'In a meadow ecosystem, green plants capture sunlight to make food. Herbivores and predators gain energy when they eat plants or other animals. When organisms die, decomposers break down their remains and return nutrients to the soil.',
              minWords: 14,
              wordBank: ['sunlight', 'producers', 'consumers', 'decomposers', 'nutrients', 'soil'],
              frames: [
                'Energy in an ecosystem starts with ___, which ___ use to make food.',
                'Next, ___ get energy by eating plants or other animals.',
                'Finally, ___ break down dead matter and return ___ to the soil.',
              ],
              starters: [
                'Energy first enters an ecosystem when...',
                'Producers pass energy to consumers because...',
                'Decomposers complete the cycle by...',
              ],
              checklist: [
                'I named producers, consumers, and decomposers.',
                'I explained how energy starts with sunlight.',
                'I checked my sentences for clear meaning.',
              ],
            },
          },
        ],
      },
    },
    {
      id: 'ela_story_elements_choice',
      subject: 'ELA',
      gradeBand: 'Grades 3-5',
      activity: 'choice_board',
      name: 'Story Elements & Plot Arc (Choice Board)',
      title: 'Story Elements Choice Board',
      summary: 'ELA goal with 3 pathways: Concept Sort, Story Sequence, or Cloze Vocabulary Check.',
      suggestedGlossary: {
        Character: { es: 'Personaje', ar: '\u0634\u062e\u0635\u064a\u0629' },
        Setting: { es: 'Escenario', ar: '\u0627\u0644\u0632\u0645\u0627\u0646 \u0648\u0627\u0644\u0645\u0643\u0627\u0646' },
        Conflict: { es: 'Conflicto', ar: '\u0635\u0631\u0627\u0639' },
        Plot: { es: 'Trama', ar: '\u062d\u0628\u0643\u0629' },
        Climax: { es: 'Cl\u00edmax', ar: '\u0630\u0631\u0648\u0629' },
        Resolution: { es: 'Resoluci\u00f3n', ar: '\u062d\u0644' },
      },
      item: {
        id: 'cb-ela-1',
        word: 'Story Elements',
        goal: 'Identify characters, setting, and plot structure in a narrative story.',
        prompt: 'Choose how to show your understanding of story elements. You can switch before finishing.',
        hint: 'Pick Sort to classify story clues, Story Arc to sequence the 4 plot stages, or Complete Statements to match vocabulary terms with a word bank.',
        pathways: [
          {
            id: 'path_sort',
            kind: 'concept_sort',
            title: 'Sort Story Parts',
            summary: 'Sort story clues into Characters, Setting, and Plot Events.',
            data: {
              id: 'ela-sort',
              word: 'Story Elements Sort',
              prompt: 'Sort each story detail into Characters, Setting, or Plot Events.',
              hint: 'Ask yourself: Is this WHO is in the story, WHERE/WHEN it happens, or WHAT happens?',
              workedExample: 'Parallel example: "Captain Leo" -> Characters (WHO); "A stormy harbor at dawn" -> Setting (WHERE/WHEN); "The lighthouse lamp goes out" -> Plot Events (WHAT happens).',
              categories: [
                { id: 'char', label: 'Characters', description: 'People or animals in the story', icon: SVG_ICONS.book },
                { id: 'set', label: 'Setting', description: 'Where and when the story happens' },
                { id: 'plot', label: 'Plot Events', description: 'Key actions and turning points' },
              ],
              cards: [
                { id: 'c1', text: 'Maya, a curious inventor', category: 'char' },
                { id: 'c2', text: 'Barnaby the talking owl', category: 'char' },
                { id: 'c3', text: 'A snowy mountain village in winter', category: 'set' },
                { id: 'c4', text: 'Late evening inside the quiet library', category: 'set' },
                { id: 'c5', text: 'The bridge washes out before the festival', category: 'plot' },
                { id: 'c6', text: 'Friends build a rope pulley to save the supplies', category: 'plot' },
              ],
            },
          },
          {
            id: 'path_seq',
            kind: 'sequence_order',
            title: 'Build the Story Arc',
            summary: 'Order the four stages of a plot from beginning to resolution.',
            data: {
              id: 'ela-seq',
              word: 'Plot Structure Order',
              prompt: 'Put the parts of a story plot in order from start to finish.',
              hint: 'Readers meet the characters first and see the problem solved last.',
              workedExample: 'Story mountain order: Start at the base (meet who/where) -> climb up as tension builds -> reach the peak turning point -> come down as the problem closes.',
              steps: [
                { id: 's1', label: 'Exposition', text: 'Introduce the main characters and the setting.' },
                { id: 's2', label: 'Rising Action', text: 'A problem grows and characters face obstacles.' },
                { id: 's3', label: 'Climax', text: 'The most important turning point arrives.' },
                { id: 's4', label: 'Resolution', text: 'The conflict is solved and loose ends close.' },
              ],
            },
          },
          {
            id: 'path_cloze',
            kind: 'cloze_short',
            title: 'Complete Story Statements',
            summary: 'Fill in key story-structure terms using the word bank.',
            data: {
              prompt: 'Use the word bank or type the term that completes each sentence.',
              hint: 'Read each sentence aloud to check if the term fits.',
              workedExample: 'Strategy: Match the clue words in the sentence ("time and place", "main problem", "highest tension", "how it ends") to the exact word-bank term.',
              wordBank: ['setting', 'conflict', 'climax', 'resolution'],
              questions: [
                { id: 'q1', text: 'The time and place where a story happens is called the ___.', answers: ['setting'] },
                { id: 'q2', text: 'The main problem a character tries to solve is the ___.', answers: ['conflict'] },
                { id: 'q3', text: 'The turning point of highest tension in a story is the ___.', answers: ['climax'] },
                { id: 'q4', text: 'How the problem works out at the end is the ___.', answers: ['resolution'] },
              ],
            },
          },
        ],
      },
    },
    {
      id: 'ss_civic_branches_choice',
      subject: 'Social Studies',
      gradeBand: 'Grades 5-8',
      activity: 'choice_board',
      name: 'Three Branches of Government (Choice Board)',
      title: 'Three Branches Choice Board',
      summary: 'Civics goal with 3 pathways: Concept Sort, Cloze Checks & Balances, or Tiered Writing.',
      suggestedGlossary: {
        Legislative: { es: 'Legislativo', ar: '\u062a\u0634\u0631\u064a\u0639\u064a' },
        Executive: { es: 'Ejecutivo', ar: '\u062a\u0646\u0641\u064a\u0630\u064a' },
        Judicial: { es: 'Judicial', ar: '\u0642\u0636\u0627\u0626\u064a' },
        Constitution: { es: 'Constituci\u00f3n', ar: '\u062f\u0633\u062a\u0648\u0631' },
        Veto: { es: 'Veto', ar: '\u0646\u0642\u0636' },
        Court: { es: 'Tribunal', ar: '\u0645\u062d\u0643\u0645\u0629' },
      },
      item: {
        id: 'cb-ss-1',
        word: 'Three Branches of Government',
        goal: 'Explain how the legislative, executive, and judicial branches divide and balance power.',
        prompt: 'Pick one pathway to demonstrate how the three branches work together.',
        hint: 'Pick Sort to match duties to branches, Cloze to fill in checks-and-balances terms, or Write to explain why dividing power matters using 3 writing levels.',
        pathways: [
          {
            id: 'path_sort',
            kind: 'concept_sort',
            title: 'Sort Government Powers',
            summary: 'Match responsibilities to Legislative, Executive, or Judicial.',
            data: {
              id: 'ss-sort',
              word: 'Branches of Government',
              prompt: 'Sort each power into the branch that holds it.',
              hint: 'Legislative writes laws, Executive carries them out, and Judicial interprets them.',
              workedExample: 'Memory anchor: Legislative = Lawmakers (writes/votes on laws); Executive = Enforcer (carries out/signs laws); Judicial = Judges (reviews laws in court).',
              categories: [
                { id: 'leg', label: 'Legislative', description: 'Makes laws (Congress)', icon: SVG_ICONS.book },
                { id: 'exec', label: 'Executive', description: 'Carries out laws (President)' },
                { id: 'jud', label: 'Judicial', description: 'Interprets laws (Courts)', icon: SVG_ICONS.scale },
              ],
              cards: [
                { id: 'c1', text: 'Writes and debates bills', category: 'leg' },
                { id: 'c2', text: 'Approves the federal budget', category: 'leg' },
                { id: 'c3', text: 'Signs or vetoes bills', category: 'exec' },
                { id: 'c4', text: 'Leads federal agencies', category: 'exec' },
                { id: 'c5', text: 'Reviews whether laws follow the Constitution', category: 'jud' },
                { id: 'c6', text: 'Decides disputes in federal courts', category: 'jud' },
              ],
            },
          },
          {
            id: 'path_cloze',
            kind: 'cloze_short',
            title: 'Checks and Balances Cloze',
            summary: 'Fill in key civic terms about how branches check one another.',
            data: {
              prompt: 'Complete each sentence about checks and balances.',
              hint: 'Think about which branch can veto, override, or review laws.',
              workedExample: 'Strategy: Identify the actor or document in each sentence (lawmakers = Congress, presidential rejection = veto, top court = Supreme Court, supreme rulebook = Constitution).',
              wordBank: ['Congress', 'veto', 'Constitution', 'Supreme Court'],
              questions: [
                { id: 'q1', text: 'The legislative branch, called ___, drafts and votes on national laws.', answers: ['congress'] },
                { id: 'q2', text: 'The president can check the legislature by using a ___ on a bill.', answers: ['veto'] },
                { id: 'q3', text: 'The ___ decides whether laws match the ___.'.replace('the ___.', 'the rule of law.'), answers: ['supreme court'] },
                { id: 'q4', text: 'All three branches must follow the rules written in the ___.', answers: ['constitution'] },
              ],
            },
          },
          {
            id: 'path_write',
            kind: 'tiered_writing',
            title: 'Write a Civics Explanation',
            summary: 'Explain why dividing government power matters using 3 scaffold levels.',
            data: {
              id: 'ss-write',
              word: 'Separation of Powers',
              prompt: 'Why did the framers divide government power among three branches instead of one?',
              hint: 'Name all three branches (legislative, executive, judicial) and explain how checks prevent any one group from holding all power.',
              workedExample: 'Model pattern (school council example): "Dividing roles among officers, reps, and a review board prevents one person from controlling every decision, because each group checks the others."',
              passageTitle: 'Primary Idea: Checks and Balances',
              passage: 'The U.S. Constitution splits national power among Congress, the President, and the federal courts. Each branch has tools to limit the others so no single person or group holds all authority.',
              minWords: 15,
              wordBank: ['legislative', 'executive', 'judicial', 'balance', 'Constitution', 'authority'],
              frames: [
                'Power is divided among three branches: ___, ___, and ___.',
                'This system protects citizens because no single branch holds all ___.',
                'For example, one branch can check another to keep a fair ___.',
              ],
              starters: [
                'Dividing power among three branches matters because...',
                'One example of checks and balances is...',
                'Without shared power, a government might...',
              ],
              checklist: [
                'I explained the purpose of dividing power.',
                'I included at least one example of a check or balance.',
                'I reviewed my response for clarity.',
              ],
            },
          },
        ],
      },
    },
    {
      id: 'sci_states_matter_sort',
      subject: 'Science',
      gradeBand: 'Grades 2-5',
      activity: 'concept_sort',
      name: 'States of Matter (Concept Sort)',
      title: 'States of Matter Concept Sort',
      summary: 'Sort everyday examples into Solid, Liquid, and Gas with visual icons.',
      suggestedGlossary: {
        Matter: { es: 'Materia', ar: '\u0645\u0627\u062f\u0629' },
        Solid: { es: 'S\u00f3lido', ar: '\u0635\u0644\u0628' },
        Liquid: { es: 'L\u00edquido', ar: '\u0633\u0627\u0626\u0644' },
        Gas: { es: 'Gas', ar: '\u063a\u0627\u0632' },
        Shape: { es: 'Forma', ar: '\u0634\u0643\u0644' },
        Volume: { es: 'Volumen', ar: '\u062d\u062c\u0645' },
      },
      item: {
        id: 'cs-matter-1',
        word: 'States of Matter',
        prompt: 'Sort each example into Solid, Liquid, or Gas.',
        hint: 'Solids hold their shape, liquids pour to fit a container, and gases spread out into the air.',
        workedExample: 'Parallel test: A brick keeps its shape on a table -> Solid. Milk takes the shape of a bowl -> Liquid. Air spreads through a whole room -> Gas.',
        categories: [
          { id: 'solid', label: 'Solid', description: 'Keeps its own shape', icon: SVG_ICONS.cube },
          { id: 'liquid', label: 'Liquid', description: 'Flows to fit its container', icon: SVG_ICONS.drop },
          { id: 'gas', label: 'Gas', description: 'Spreads out to fill space', icon: SVG_ICONS.cloud },
        ],
        cards: [
          { id: 'c1', text: 'Ice cube', detail: 'Hard frozen water', icon: SVG_ICONS.cube, category: 'solid' },
          { id: 'c2', text: 'Wooden pencil', detail: 'Stays rigid on a desk', category: 'solid' },
          { id: 'c3', text: 'Orange juice', detail: 'Pours into a cup', icon: SVG_ICONS.drop, category: 'liquid' },
          { id: 'c4', text: 'Rainwater', detail: 'Flows down a sidewalk', category: 'liquid' },
          { id: 'c5', text: 'Steam from soup', detail: 'Rises into the kitchen air', icon: SVG_ICONS.cloud, category: 'gas' },
          { id: 'c6', text: 'Helium inside a balloon', detail: 'Fills the whole balloon', category: 'gas' },
        ],
      },
    },
    {
      id: 'sci_water_cycle_seq',
      subject: 'Science',
      gradeBand: 'Grades 3-6',
      activity: 'sequence_order',
      name: 'Water Cycle Stages (Sequence Order)',
      title: 'Water Cycle Sequence Order',
      summary: 'Order Evaporation, Condensation, Precipitation, and Collection from first to last.',
      suggestedGlossary: {
        Evaporation: { es: 'Evaporaci\u00f3n', ar: '\u062a\u0628\u062e\u0631' },
        Condensation: { es: 'Condensaci\u00f3n', ar: '\u062a\u0643\u0627\u062b\u0641' },
        Precipitation: { es: 'Precipitaci\u00f3n', ar: '\u0647\u0637\u0648\u0644' },
        Collection: { es: 'Recolecci\u00f3n', ar: '\u062a\u062c\u0645\u0639' },
        Vapor: { es: 'Vapor', ar: '\u0628\u062e\u0627\u0631' },
        Cloud: { es: 'Nube', ar: '\u0633\u062d\u0627\u0628\u0629' },
      },
      item: {
        id: 'sq-water-1',
        word: 'Water Cycle',
        prompt: 'Put the four stages of the water cycle in order starting with sunlight heating water.',
        hint: 'Follow a drop of water as it rises into the sky, forms clouds, falls back down, and gathers.',
        workedExample: 'Follow one puddle: (1) Sun warms puddle into rising vapor -> (2) Vapor cools into clouds -> (3) Clouds drop rain -> (4) Rain gathers in streams and lakes.',
        steps: [
          { id: 's1', label: 'Evaporation', text: 'Heat from the sun turns liquid water into water vapor.' },
          { id: 's2', label: 'Condensation', text: 'Rising vapor cools high in the sky to form tiny cloud droplets.' },
          { id: 's3', label: 'Precipitation', text: 'Heavy droplets fall back to Earth as rain, sleet, or snow.' },
          { id: 's4', label: 'Collection', text: 'Water gathers in rivers, lakes, groundwater, and oceans.' },
        ],
      },
    },
    {
      id: 'ss_bill_to_law_seq',
      subject: 'Social Studies',
      gradeBand: 'Grades 5-8',
      activity: 'sequence_order',
      name: 'How a Bill Becomes a Law (Timeline)',
      title: 'How a Bill Becomes a Law',
      summary: 'Arrange five legislative milestones from proposal to signed law.',
      suggestedGlossary: {
        Bill: { es: 'Proyecto de ley', ar: '\u0645\u0634\u0631\u0648\u0639 \u0642\u0627\u0646\u0648\u0646' },
        Committee: { es: 'Comit\u00e9', ar: '\u0644\u062c\u0646\u0629' },
        Vote: { es: 'Voto', ar: '\u062a\u0635\u0648\u064a\u062a' },
        Congress: { es: 'Congreso', ar: '\u0627\u0644\u0643\u0648\u0646\u063a\u0631\u0633' },
        President: { es: 'Presidente', ar: '\u0627\u0644\u0631\u0626\u064a\u0633' },
        Law: { es: 'Ley', ar: '\u0642\u0627\u0646\u0648\u0646' },
      },
      item: {
        id: 'sq-bill-1',
        word: 'How a Bill Becomes a Law',
        prompt: 'Arrange the steps showing how a federal bill becomes a law from first to last.',
        hint: 'A bill starts as an idea in committee before both chambers vote and the president decides.',
        workedExample: 'Trace the journey: Introduce idea -> Small committee reviews -> First chamber votes -> Second chamber agrees -> President signs into law.',
        steps: [
          { id: 's1', label: 'Proposal', text: 'A member of Congress introduces a bill.' },
          { id: 's2', label: 'Committee', text: 'A committee studies, debates, and revises the bill.' },
          { id: 's3', label: 'Floor Vote', text: 'Members debate and vote in the chamber where the bill began.' },
          { id: 's4', label: 'Other Chamber', text: 'The other chamber reviews and passes the same version.' },
          { id: 's5', label: 'Executive Action', text: 'The president signs the bill into law (or Congress overrides a veto).' },
        ],
      },
    },
    {
      id: 'ela_claim_evidence_write',
      subject: 'ELA',
      gradeBand: 'Grades 6-12',
      activity: 'tiered_writing',
      name: 'Claim & Evidence Response (Tiered Writing)',
      title: 'Claim and Evidence Writing',
      summary: 'Short source reading with 3 student-toggleable writing scaffold levels and self-check rubric.',
      suggestedGlossary: {
        Claim: { es: 'Afirmaci\u00f3n', ar: '\u0627\u062f\u0639\u0627\u0621' },
        Evidence: { es: 'Evidencia', ar: '\u062f\u0644\u064a\u0644' },
        Reasoning: { es: 'Razonamiento', ar: '\u062a\u0639\u0644\u064a\u0644' },
        Source: { es: 'Fuente', ar: '\u0645\u0635\u062f\u0631' },
        Shade: { es: 'Sombra', ar: '\u0638\u0644' },
        Temperature: { es: 'Temperatura', ar: '\u062f\u0631\u062c\u0629 \u0627\u0644\u062d\u0631\u0627\u0631\u0629' },
      },
      item: {
        id: 'tw-claim-1',
        word: 'School Gardens Argument',
        prompt: 'Should schools add outdoor gardens for science and lunch programs? State a clear claim and support it with evidence from the passage.',
        hint: 'Start with a clear claim, cite one concrete detail from the passage, and briefly address the summer watering challenge.',
        workedExample: 'Model CER pattern (library hours topic): Claim: "Schools should extend library hours." Evidence: "Students in the study finished 30% more reading." Counterpoint: "Even with staffing costs, student reading gains are worth it."',
        passageTitle: 'Source Note: Campus Gardens',
        passage: 'Several middle schools planted vegetable gardens beside their science classrooms. Students measured soil moisture, tracked plant growth in math graphs, and donated extra greens to the cafeteria. Teachers noted higher science engagement, though staff also had to schedule summer watering volunteers.',
        minWords: 18,
        wordBank: ['claim', 'evidence', 'engagement', 'cafeteria', 'volunteers', 'hands-on'],
        combineWarmup: [
          { a: 'Students measured soil moisture in the campus garden.', b: 'They donated extra greens to the school cafeteria.', cue: 'and / while', model: 'While students measured soil moisture in the campus garden, they donated extra greens to the school cafeteria.' },
        ],
        exemplar: {
          weak: 'Gardens are good for schools. Kids like plants and food. Summer is hard though.',
          weakNotes: ['Vague claim with no clear academic reason.', 'No specific evidence cited from the source passage.', 'Mentions summer without explaining how it connects to the claim.'],
          strong: 'Schools should add outdoor learning gardens beside science classrooms. According to the source, students measured soil moisture, tracked plant growth in math graphs, and donated greens to the cafeteria. Although staff must schedule summer watering volunteers, hands-on science engagement makes gardens worth the effort.',
          strongNotes: ['States a specific, debatable claim in sentence 1.', 'Cites exact activities from the source passage.', 'Addresses the summer watering counter-detail with a smooth transition ("Although").'],
          checks: [
            { label: 'Clear debatable claim', weakPass: false, strongPass: true },
            { label: 'Specific source evidence', weakPass: false, strongPass: true },
            { label: 'Transition + reasoning for trade-off', weakPass: false, strongPass: true },
          ],
        },
        transitionBank: ['For example,', 'In addition,', 'However,', 'Therefore,'],
        mentorText: [
          { text: 'Schools should add outdoor learning gardens beside science classrooms.', role: 'Claim' },
          { text: 'For example, students measured soil moisture, graphed growth, and donated greens to the cafeteria.', role: 'Evidence' },
          { text: 'Although summer watering takes volunteers, hands-on science engagement makes gardens worth the effort.', role: 'Reasoning' },
        ],
        plannerFields: [
          { id: 'claim', label: 'My Claim', placeholder: 'State your main position clearly...' },
          { id: 'evidence', label: 'Text Evidence', placeholder: 'Note one specific fact from the source...' },
          { id: 'counter', label: 'Challenge & Reasoning', placeholder: 'Explain why it still matters...' },
        ],
        frames: [
          'My ___ is that schools should add outdoor gardens.',
          'One piece of ___ from the passage is that students showed higher ___.',
          'Even though gardens need summer ___, the ___ learning benefits students.',
        ],
        starters: [
          'Based on the passage, schools should...',
          'The strongest evidence for this view is...',
          'Although maintaining a garden requires...',
        ],
        checklist: [
          'I stated a clear claim.',
          'I used specific evidence from the passage.',
          'I addressed a challenge or detail and checked my punctuation.',
        ],
      },
    },
    // =========================================================================
    // WAVE 4 (2026-12-26): 18 K-12 SRSD STRUCTURED WRITING TEMPLATES (Total: 25)
    // =========================================================================
    // --- Grades K-2 (4 templates) ---
    {
      id: 'write_k2_sentence_builder', subject: 'ELA', gradeBand: 'Grades K-2', activity: 'tiered_writing',
      name: 'Picture-to-Sentence Builder (Who + Did What + Where)', title: 'Picture-to-Sentence Builder',
      summary: 'Expand a tiny phrase into complete K-2 sentences using Who, Action, and Where frames.',
      item: {
        id: 'tw-k2-sent', word: 'Expanding Complete Sentences', minWords: 8,
        prompt: 'Write two complete sentences telling WHO did WHAT and WHERE at the school pond.',
        hint: 'Check that every sentence starts with a capital letter and ends with a period.',
        workedExample: 'Tiny green frogs sat on wide lily pads. Bright blue dragonflies flew over the water.',
        wordBank: ['frogs', 'turtles', 'pond', 'lily pads', 'water', 'log'],
        combineWarmup: [
          { a: 'Green frogs sat on lily pads.', b: 'Painted turtles climbed on a warm log.', cue: 'and', model: 'Green frogs sat on lily pads, and painted turtles climbed on a warm log.' },
        ],
        exemplar: {
          weak: 'frogs pond. turtles log',
          weakNotes: ['Missing action verbs ("sat", "climbed").', 'Missing capital letters and end periods.'],
          strong: 'Tiny green frogs sat quietly on wide lily pads. Next, painted turtles climbed onto a warm log near the edge.',
          strongNotes: ['Every sentence names WHO, DID WHAT, and WHERE.', 'Starts with capitals and ends with periods.'],
          checks: [
            { label: 'Who + action verb + where', weakPass: false, strongPass: true },
            { label: 'Capital start & end punctuation', weakPass: false, strongPass: true },
          ],
        },
        transitionBank: ['First,', 'Next,', 'Also,'],
        mentorText: [
          { text: 'Tiny green frogs sat quietly on wide lily pads.', role: 'Who & Action' },
          { text: 'Next, painted turtles climbed onto a warm log near the edge.', role: 'Detail & Where' },
        ],
        plannerFields: [
          { id: 'who', label: 'Who or What?', placeholder: 'A frog, turtle, or duck...' },
          { id: 'did', label: 'Did What?', placeholder: 'hopped, swam, climbed...' },
          { id: 'where', label: 'Where?', placeholder: 'on a wet log, by the pond...' },
        ],
        frames: ['The ___ sat ___ near the ___.', 'Next, a ___ moved ___ in the ___.'],
        starters: ['At the pond, I saw...', 'Next, a small animal...'],
        checklist: ['Every sentence starts with a capital letter.', 'Every sentence tells who and what happened.', 'Every sentence ends with . ! or ?'],
      },
    },
    {
      id: 'write_k2_narrative_bme', subject: 'ELA', gradeBand: 'Grades K-2', activity: 'tiered_writing',
      name: 'Beginning-Middle-End Story Retell', title: 'Beginning, Middle & End Story',
      summary: 'Retell or write a 3-part narrative using Beginning, Middle, and End transitions.',
      item: {
        id: 'tw-k2-bme', word: 'Story Beginning-Middle-End', minWords: 12,
        prompt: 'Write a short 3-sentence story about helping a friend or pet solve a small problem.',
        hint: 'Use First for the beginning, Next or But for the middle, and Finally for the ending.',
        workedExample: 'First, Leo built a blue paper kite. Next, it spun in circles, so he tied on a ribbon tail. Finally, the kite soared smoothly above the hill.',
        wordBank: ['friend', 'problem', 'helped', 'tried', 'happy', 'together'],
        combineWarmup: [
          { a: 'The paper kite spun in circles.', b: 'Leo tied on a bright ribbon tail.', cue: 'so', model: 'The paper kite spun in circles, so Leo tied on a bright ribbon tail.' },
        ],
        exemplar: {
          weak: 'Maya saw a dog. It went home.',
          weakNotes: ['Skips the middle problem and how the characters solved it.', 'No time-order transition words (First, Next, Finally).'],
          strong: 'First, Maya spotted a shy puppy hiding under a bush. Next, her brother sat calmly on the gravel and offered a crumb. Finally, the puppy walked safely back to its smiling owner.',
          strongNotes: ['Includes Beginning, Middle action, and clear Ending.', 'Uses First, Next, and Finally to guide the reader.'],
          checks: [
            { label: 'Beginning, Middle, and End', weakPass: false, strongPass: true },
            { label: 'Sequence transitions (First / Next / Finally)', weakPass: false, strongPass: true },
          ],
        },
        transitionBank: ['First,', 'Next,', 'Then,', 'Finally,'],
        mentorText: [
          { text: 'First, Maya spotted a shy puppy hiding under a bush.', role: 'Beginning' },
          { text: 'Next, her brother sat calmly on the gravel and offered a crumb.', role: 'Middle' },
          { text: 'Finally, the puppy walked safely back to its smiling owner.', role: 'End' },
        ],
        plannerFields: [
          { id: 'beg', label: 'Beginning (First)', placeholder: 'Who is in the story and what happened first?' },
          { id: 'mid', label: 'Middle (Next)', placeholder: 'What problem happened and what did they try?' },
          { id: 'end', label: 'End (Finally)', placeholder: 'How did the story end?' },
        ],
        frames: ['First, ___ wanted to ___.', 'Next, a problem happened, so ___ tried ___.', 'Finally, ___ felt ___ at the end.'],
        starters: ['First, at the start of the story...', 'Next, the problem was...', 'Finally, they solved it by...'],
        checklist: ['I included a Beginning, Middle, and End.', 'I used time words like First, Next, and Finally.', 'I checked capitals and periods.'],
      },
    },
    {
      id: 'write_k2_all_about_facts', subject: 'ELA', gradeBand: 'Grades K-2', activity: 'tiered_writing',
      name: 'All-About Informational Facts', title: 'All-About Animal or Plant Report',
      summary: 'Teach a reader a topic sentence plus two real facts and a wrap-up line.',
      item: {
        id: 'tw-k2-info', word: 'All-About Facts Paragraph', minWords: 12,
        prompt: 'Teach a reader about an animal, plant, or community helper using a topic sentence and two true facts.',
        hint: 'Name your topic in the first sentence so your reader knows what they will learn.',
        workedExample: 'Fuzzy bees are important garden helpers. First, pollen sticks to their legs while they drink sweet juice. Also, bees help apples and pumpkins grow seeds.',
        wordBank: ['helpers', 'habitat', 'grow', 'safe', 'nature', 'important'],
        combineWarmup: [
          { a: 'Snails carry a hard curled shell.', b: 'The shell protects their soft body.', cue: 'that', model: 'Snails carry a hard curled shell that protects their soft body.' },
        ],
        exemplar: {
          weak: 'Snails are cool. They have shells.',
          weakNotes: ['Only gives one short fact and an opinion ("cool").', 'Does not explain how the body part helps the animal survive.'],
          strong: 'Snails have special body parts that help them survive. First, a hard curled shell protects the snail\'s soft body. Also, a slimy trail helps its wide foot slide over rough rocks.',
          strongNotes: ['Opens with a clear topic sentence.', 'Adds two real facts connected with "First" and "Also".'],
          checks: [
            { label: 'Clear topic sentence', weakPass: false, strongPass: true },
            { label: 'Two true facts with linking words', weakPass: false, strongPass: true },
          ],
        },
        transitionBank: ['First,', 'Also,', 'In fact,', 'That is why'],
        mentorText: [
          { text: 'Snails have special body parts that help them survive.', role: 'Topic' },
          { text: 'First, a hard curled shell protects the snail\'s soft body.', role: 'Fact 1' },
          { text: 'Also, a slimy trail helps its wide foot slide over rough rocks.', role: 'Fact 2' },
        ],
        plannerFields: [
          { id: 'topic', label: 'My Topic', placeholder: 'What are you teaching about?' },
          { id: 'f1', label: 'Fact 1', placeholder: 'One true detail...' },
          { id: 'f2', label: 'Fact 2', placeholder: 'A second true detail...' },
        ],
        frames: ['___ are interesting because ___.', 'First, they ___.', 'Also, they ___.'],
        starters: ['Let me teach you about...', 'One true fact is...', 'Another cool fact is...'],
        checklist: ['I named my topic first.', 'I shared at least two true facts.', 'I ended with a complete sentence.'],
      },
    },
    {
      id: 'write_k2_opinion_frame', subject: 'ELA', gradeBand: 'Grades K-2', activity: 'tiered_writing',
      name: 'My Favorite Opinion Frame', title: 'My Opinion & Reason',
      summary: 'State a favorite choice clearly and support it with "because" and an example.',
      item: {
        id: 'tw-k2-op', word: 'Opinion & Reason Writing', minWords: 12,
        prompt: 'Share your opinion: would you rather have a classroom plant shelf or a classroom fish tank? Give a clear reason.',
        hint: 'Use "because" to connect your opinion to a real reason.',
        workedExample: 'In my opinion, a classroom plant shelf is the best choice because we can measure growing bean stems every morning.',
        wordBank: ['opinion', 'because', 'reason', 'class', 'observe', 'care'],
        combineWarmup: [
          { a: 'I choose a classroom plant shelf.', b: 'We can measure growing bean stems every morning.', cue: 'because', model: 'I choose a classroom plant shelf because we can measure growing bean stems every morning.' },
        ],
        exemplar: {
          weak: 'I like plants. Plants are nice.',
          weakNotes: ['Does not explain WHY with "because" or an example.', 'Repeats the same simple idea without a closing line.'],
          strong: 'In my opinion, a classroom plant shelf is the best choice because we can measure growing bean stems every morning. For example, students can sketch new leaves in their notebooks. That is why I choose plants.',
          strongNotes: ['States a clear opinion and connects a real reason with "because".', 'Adds a concrete classroom example and closing wrap-up.'],
          checks: [
            { label: 'Opinion + reason with "because"', weakPass: false, strongPass: true },
            { label: 'Concrete example + closing sentence', weakPass: false, strongPass: true },
          ],
        },
        transitionBank: ['In my opinion,', 'Because', 'For example,', 'That is why'],
        mentorText: [
          { text: 'In my opinion, a school library visit is the best part of the week.', role: 'Opinion' },
          { text: 'One reason is that students can choose both funny stories and animal fact books.', role: 'Reason' },
          { text: 'That is why I always look forward to library day.', role: 'Closing' },
        ],
        plannerFields: [
          { id: 'op', label: 'My Opinion', placeholder: 'I think / In my opinion...' },
          { id: 'why', label: 'My Reason (Because)', placeholder: 'Why do you choose this?' },
          { id: 'end', label: 'Wrap-Up', placeholder: 'Restate your opinion...' },
        ],
        frames: ['In my opinion, ___ is the best choice because ___.', 'For example, students can ___.', 'That is why I choose ___.'],
        starters: ['In my opinion...', 'My best reason is...', 'That is why I think...'],
        checklist: ['I stated my opinion clearly.', 'I gave a reason using "because."', 'I checked my punctuation.'],
      },
    },
    // --- Grades 3-5 (5 templates) ---
    {
      id: 'write_35_opinion_oreo', subject: 'ELA', gradeBand: 'Grades 3-5', activity: 'tiered_writing',
      name: 'Opinion OREO Paragraph (SRSD)', title: 'Opinion OREO Paragraph',
      summary: 'Plan and draft an Opinion-Reason-Example-Opinion paragraph with mentor labeling and Ear Test.',
      item: {
        id: 'tw-35-oreo', word: 'OREO Opinion Writing', minWords: 20,
        prompt: 'Should elementary schools include 15 minutes of daily outdoor nature observation? Write an OREO paragraph defending your opinion.',
        hint: 'Follow OREO: Opinion -> Reason -> Concrete Example -> Restated Opinion.',
        workedExample: 'In my opinion, daily nature walks strengthen science learning. One reason is that watching real plants and weather sparks curiosity. For example, students who measure bean sprouts remember life cycles clearly. For these reasons, outdoor science belongs in every school day.',
        wordBank: ['opinion', 'reason', 'example', 'observe', 'focus', 'curiosity'],
        combineWarmup: [
          { a: 'Students observe real plants outdoors.', b: 'They remember science ideas more clearly.', cue: 'when / because', model: 'When students observe real plants outdoors, they remember science ideas more clearly.' },
        ],
        exemplar: {
          weak: 'I think going outside is fun. Kids like walking. Outside is good.',
          weakNotes: ['Gives only feelings ("fun", "good") with no concrete science example.', 'Missing OREO transitions and restated opinion.'],
          strong: 'In my opinion, daily nature walks strengthen science learning. One strong reason is that watching real plants and weather sparks curiosity. For example, students who measure bean sprouts remember life cycles clearly. For these reasons, outdoor science belongs in every school day.',
          strongNotes: ['Follows all 4 OREO parts (Opinion -> Reason -> Example -> Opinion).', 'Uses explicit academic transitions and concrete science details.'],
          checks: [
            { label: 'Clear Opinion + Reason (O-R)', weakPass: false, strongPass: true },
            { label: 'Concrete Example (E)', weakPass: false, strongPass: true },
            { label: 'Closing Opinion + transitions (O)', weakPass: false, strongPass: true },
          ],
        },
        transitionBank: ['In my opinion,', 'One strong reason is', 'For example,', 'For these reasons,'],
        mentorText: [
          { text: 'In my opinion, students should have time to read both printed books and audiobooks.', role: 'Opinion' },
          { text: 'One strong reason is that each format builds a different reading skill.', role: 'Reason' },
          { text: 'For example, print highlights spelling while audiobooks model smooth, expressive phrasing.', role: 'Example' },
          { text: 'For these reasons, offering both formats helps every student grow.', role: 'Closing Opinion' },
        ],
        plannerFields: [
          { id: 'o1', label: 'O — Opinion', placeholder: 'State your opinion clearly...' },
          { id: 'r1', label: 'R — Reason', placeholder: 'Why do you believe this?' },
          { id: 'e1', label: 'E — Example', placeholder: 'Give one specific example...' },
          { id: 'o2', label: 'O — Restate Opinion', placeholder: 'Wrap up your opinion...' },
        ],
        frames: ['In my opinion, schools should ___ because ___.', 'For example, students could ___.', 'For these reasons, I believe ___.'],
        starters: ['In my opinion...', 'One important reason is...', 'For example...', 'For these reasons...'],
        checklist: ['I stated my Opinion clearly.', 'I gave a strong Reason and concrete Example.', 'I restated my Opinion at the end.'],
      },
    },
    {
      id: 'write_35_info_tide', subject: 'ELA', gradeBand: 'Grades 3-5', activity: 'tiered_writing',
      name: 'Informational TIDE Paragraph (SRSD)', title: 'Informational TIDE Paragraph',
      summary: 'Topic, Important Evidence, Detailed Examination, and Ending using SRSD TIDE scaffolds.',
      item: {
        id: 'tw-35-tide', word: 'TIDE Informational Writing', minWords: 22,
        prompt: 'Explain how an animal or natural system adapts to survive tough conditions using TIDE (Topic, Important Evidence, Detailed Explanation, Ending).',
        hint: 'Open with a clear Topic sentence, add two linked facts with explanations, and close with a strong Ending.',
        workedExample: 'Beavers are remarkable ecosystem engineers. First, iron-rich teeth let them chew sturdy branches for dams. This creates deep ponds that shelter wildlife and store water during dry spells. Overall, one beaver family transforms a whole forest stream.',
        wordBank: ['adaptation', 'habitat', 'survive', 'system', 'evidence', 'environment'],
        combineWarmup: [
          { a: 'Owls have comb-fringed wing edges.', b: 'Their wings quiet rushing air during flight.', cue: 'that / so', model: 'Owls have comb-fringed wing edges that quiet rushing air during flight.' },
        ],
        exemplar: {
          weak: 'Owls fly at night. They have ears and wings. They eat mice.',
          weakNotes: ['Choppy list of facts with no Topic sentence or Ending.', 'Does not explain HOW ears or wings help owls survive.'],
          strong: 'Owls have specialized bodies built for hunting in the dark. First, uneven hidden ears let them pinpoint mice moving under deep snow. In addition, comb-fringed wing edges quiet rushing air so prey cannot hear them swoop. Overall, these adaptations make owls expert nighttime predators.',
          strongNotes: ['Includes all 4 TIDE parts (Topic, Important Evidence, Detailed Explanation, Ending).', 'Explains cause-and-effect links with precise science words.'],
          checks: [
            { label: 'Clear Topic + Ending (T-E)', weakPass: false, strongPass: true },
            { label: 'Evidence explained in detail (I-D)', weakPass: false, strongPass: true },
            { label: 'Academic transitions & vocabulary', weakPass: false, strongPass: true },
          ],
        },
        transitionBank: ['First,', 'In addition,', 'As a result,', 'Overall,'],
        mentorText: [
          { text: 'Owls have specialized bodies built for hunting in the dark.', role: 'Topic' },
          { text: 'First, uneven hidden ears let them pinpoint mice moving under deep snow.', role: 'Important Evidence' },
          { text: 'In addition, comb-fringed wing edges quiet rushing air so prey cannot hear them swoop.', role: 'Detailed Explanation' },
          { text: 'Overall, these adaptations make owls expert nighttime predators.', role: 'Ending' },
        ],
        plannerFields: [
          { id: 't', label: 'T — Topic Sentence', placeholder: 'Name your main informational idea...' },
          { id: 'i', label: 'I — Important Evidence', placeholder: 'Key fact #1...' },
          { id: 'd', label: 'D — Detailed Explanation', placeholder: 'Explain how or why it works...' },
          { id: 'e', label: 'E — Ending Sentence', placeholder: 'Sum up the big takeaway...' },
        ],
        frames: ['___ has key features that help it ___.', 'First, ___ allows it to ___.', 'As a result, ___.', 'Overall, ___.'],
        starters: ['An important fact about ___ is...', 'First, evidence shows...', 'As a result...', 'Overall, this explains...'],
        checklist: ['I wrote a clear Topic sentence.', 'I included Important Evidence and Detailed Explanation.', 'I closed with an Ending sentence.'],
      },
    },
    {
      id: 'write_35_narrative_swbst', subject: 'ELA', gradeBand: 'Grades 3-5', activity: 'tiered_writing',
      name: 'Narrative Scene & Retell (SWBST)', title: 'Narrative Story Scene (SWBST)',
      summary: 'Craft a vivid story scene with character goal, obstacle, turning point, and dialogue.',
      item: {
        id: 'tw-35-swbst', word: 'SWBST Narrative Writing', minWords: 22,
        prompt: 'Write a short narrative scene where a character faces an unexpected obstacle during a project and discovers a creative solution.',
        hint: 'Show how the character reacts with one sensory detail or line of punctuated dialogue.',
        workedExample: 'Elena wanted her bridge to hold five dictionaries, but the flat sticks snapped at three. "Look where it broke," Sam pointed. So they added braced triangles, and the new bridge held seven books without a creak.',
        wordBank: ['wanted', 'obstacle', 'noticed', 'redesigned', 'solution', 'realized'],
        combineWarmup: [
          { a: 'Thick thorny vines blocked the straight path.', b: 'Jonas followed a mossy border of flat stones around the bend.', cue: 'however / so', model: 'Thick thorny vines blocked the straight path, so Jonas followed a mossy border of flat stones around the bend.' },
        ],
        exemplar: {
          weak: 'Elena built a bridge. It broke. Then she fixed it and it worked.',
          weakNotes: ['Tells without showing—no specific obstacle detail, verb craft, or dialogue.', 'Missing clear turning-point transition ("However", "So").'],
          strong: 'At first, Elena wanted her craft-stick bridge to hold five dictionaries, but the flat sticks snapped at three. "Look where it bent," Sam pointed. So they redesigned the frame with braced triangles, and in the end the bridge held seven books without a creak.',
          strongNotes: ['Follows SWBST cleanly with specific details and punctuated dialogue.', 'Uses strong verbs ("snapped", "redesigned") and consistent past tense.'],
          checks: [
            { label: 'Complete SWBST story arc', weakPass: false, strongPass: true },
            { label: 'Vivid detail or punctuated dialogue', weakPass: false, strongPass: true },
            { label: 'Narrative transitions & consistent tense', weakPass: false, strongPass: true },
          ],
        },
        transitionBank: ['At first,', 'Suddenly,', 'However,', 'Soon after,', 'In the end,'],
        mentorText: [
          { text: 'Jonas unfolded a faded 1954 map and wanted to find the forgotten Willow Footbridge.', role: 'Somebody & Wanted' },
          { text: 'However, thick thorny vines blocked the straight path into the meadow.', role: 'But (Obstacle)' },
          { text: 'So he followed a mossy border of flat river stones around the bend.', role: 'So (Action)' },
          { text: 'In the end, he discovered the old stone arch still channeling rainwater cleanly.', role: 'Then (Ending)' },
        ],
        plannerFields: [
          { id: 'sw', label: 'Somebody & Wanted', placeholder: 'Character + goal...' },
          { id: 'but', label: 'But (Obstacle)', placeholder: 'What went wrong?' },
          { id: 'so', label: 'So (Turning Point)', placeholder: 'What smart action did they try?' },
          { id: 'then', label: 'Then (Ending)', placeholder: 'How did it turn out?' },
        ],
        frames: ['At first, ___ wanted to ___.', 'However, a problem appeared when ___.', 'So ___ decided to ___.', 'In the end, ___ realized ___.'],
        starters: ['At first, the character hoped to...', 'Suddenly, an obstacle appeared when...', 'To solve the problem...', 'In the end...'],
        checklist: ['I included Somebody, Wanted, But, So, and Then.', 'I used vivid action verbs or dialogue.', 'I kept verb tense consistent.'],
      },
    },
    {
      id: 'write_35_text_evidence_race', subject: 'ELA', gradeBand: 'Grades 3-5', activity: 'tiered_writing',
      name: 'Text-Evidence RACE Response', title: 'RACE Text-Evidence Response',
      summary: 'Restate, Answer, Cite exact text evidence, and Explain from a short source passage.',
      item: {
        id: 'tw-35-race', word: 'RACE Constructed Response', minWords: 20,
        passageTitle: 'Source Note: How Weather Balloons Work',
        passage: 'Twice a day, weather stations worldwide release gas-filled balloons carrying lightweight sensor boxes. While satellites photograph clouds from above, balloons measure temperature, pressure, moisture, and wind at every altitude as they rise.',
        prompt: 'Why do meteorologists launch weather balloons even when they already have satellites? Respond using RACE.',
        hint: 'Restate the question, Answer it directly, Cite a detail from the source, and Explain why it matters.',
        workedExample: 'Meteorologists still launch weather balloons because they collect direct air data satellites cannot reach. According to the text, balloons measure temperature, pressure, moisture, and wind at every altitude. This shows how balloons improve storm warnings.',
        wordBank: ['meteorologists', 'altitude', 'satellites', 'measure', 'evidence', 'forecast'],
        combineWarmup: [
          { a: 'Satellites photograph clouds from above.', b: 'Weather balloons measure temperature, pressure, and wind at every altitude.', cue: 'while / whereas', model: 'While satellites photograph clouds from above, weather balloons measure temperature, pressure, and wind at every altitude.' },
        ],
        exemplar: {
          weak: 'Because they check the air and satellites are in space.',
          weakNotes: ['Opens with a fragment ("Because...") instead of restating the question.', 'Does not cite specific measurements from the text or explain why they help.'],
          strong: 'Meteorologists still launch weather balloons because they collect direct upper-air data satellites miss. According to the text, balloons measure temperature, pressure, moisture, and wind at every altitude. This shows that pairing balloon sensors with satellite photos makes forecasts more accurate.',
          strongNotes: ['Restates and Answers in a complete opening sentence.', 'Cites exact details ("According to the text...") and Explains their impact.'],
          checks: [
            { label: 'Restate & Answer in complete sentence (R-A)', weakPass: false, strongPass: true },
            { label: 'Explicit text citation (C)', weakPass: false, strongPass: true },
            { label: 'Explanation linking evidence to answer (E)', weakPass: false, strongPass: true },
          ],
        },
        transitionBank: ['According to the text,', 'Specifically,', 'This shows that', 'Therefore,'],
        mentorText: [
          { text: 'Meteorologists still launch weather balloons because balloons gather data satellites miss.', role: 'Restate & Answer' },
          { text: 'According to the text, balloons measure temperature, pressure, moisture, and wind at every altitude.', role: 'Cite Evidence' },
          { text: 'This shows that combining upper-air measurements with satellite photos makes forecasts more accurate.', role: 'Explain' },
        ],
        plannerFields: [
          { id: 'ra', label: 'R + A — Restate & Answer', placeholder: 'Answer the question directly...' },
          { id: 'c', label: 'C — Cite Text Evidence', placeholder: 'Quote or paraphrase a source fact...' },
          { id: 'e', label: 'E — Explain', placeholder: 'Explain how that fact proves your answer...' },
        ],
        frames: ['Meteorologists still launch weather balloons because ___.', 'According to the text, balloons ___.', 'This shows that ___.'],
        starters: ['Based on the source, meteorologists launch balloons because...', 'According to the text...', 'This evidence explains why...'],
        checklist: ['I Restated and Answered the question.', 'I Cited specific text evidence.', 'I Explained how the evidence supports my answer.'],
      },
    },
    {
      id: 'write_35_compare_contrast', subject: 'ELA', gradeBand: 'Grades 3-5', activity: 'tiered_writing',
      name: 'Compare & Contrast Two Topics', title: 'Compare & Contrast Paragraph',
      summary: 'Use similarity and contrast connectors (similarly, both, however, whereas) to compare two ideas.',
      item: {
        id: 'tw-35-cc', word: 'Compare & Contrast Writing', minWords: 22,
        passageTitle: 'Source Note: Solar & Wind Power',
        passage: 'Rooftop solar panels have zero moving parts and peak on sunny middays without clearing open land. Coastal wind turbines spin strongest at night and during winter storms while letting farmers still grow crops around the narrow towers.',
        prompt: 'Compare and contrast rooftop solar panels and coastal wind turbines using details from the source note.',
        hint: 'Share at least one way both are alike AND one way they differ.',
        workedExample: 'Both solar panels and wind turbines produce clean energy while sharing space wisely. However, solar peaks at sunny midday whereas wind often blows strongest at night and in winter storms.',
        wordBank: ['both', 'similarly', 'however', 'whereas', 'clean energy', 'balance'],
        combineWarmup: [
          { a: 'Rooftop solar panels peak on sunny middays.', b: 'Coastal wind turbines spin strongest at night and during winter storms.', cue: 'whereas / however', model: 'Rooftop solar panels peak on sunny middays, whereas coastal wind turbines spin strongest at night and during winter storms.' },
        ],
        exemplar: {
          weak: 'Solar uses the sun. Wind uses the wind. Both make power.',
          weakNotes: ['Too brief and misses key source details (land sharing, seasons, zero moving parts).', 'No contrast transitions ("however", "whereas").'],
          strong: 'Both rooftop solar panels and coastal wind turbines generate clean energy while using land efficiently. However, solar panels have zero moving parts and peak on sunny middays, whereas wind turbines spin strongest at night and in winter storms. Together, pairing both sources keeps power steadier across seasons.',
          strongNotes: ['Names both a clear similarity and a text-grounded contrast.', 'Uses precise comparison transitions ("Both", "However", "whereas", "Together").'],
          checks: [
            { label: 'Names at least one similarity', weakPass: false, strongPass: true },
            { label: 'Names a contrast with "however" or "whereas"', weakPass: false, strongPass: true },
            { label: 'Cites specific facts from the source', weakPass: false, strongPass: true },
          ],
        },
        transitionBank: ['Both', 'Similarly,', 'However,', 'Whereas', 'Together,'],
        mentorText: [
          { text: 'Both solar panels and wind turbines generate clean electricity without smoke.', role: 'Similarity' },
          { text: 'However, rooftop solar peaks during sunny middays, whereas wind turbines spin strongest at night and in winter storms.', role: 'Contrast' },
          { text: 'Together, pairing both sources keeps power steadier across seasons.', role: 'Conclusion' },
        ],
        plannerFields: [
          { id: 'same', label: 'How Both Are Alike', placeholder: 'One shared trait...' },
          { id: 'diff', label: 'How They Differ', placeholder: 'Solar vs. Wind difference...' },
          { id: 'sum', label: 'Takeaway', placeholder: 'Why does comparing them matter?' },
        ],
        frames: ['Both solar panels and wind turbines ___.', 'However, solar panels ___, whereas wind turbines ___.', 'Together, these two sources ___.'],
        starters: ['Solar panels and wind turbines are alike because...', 'On the other hand, they differ because...', 'Comparing both shows that...'],
        checklist: ['I explained at least one similarity.', 'I explained at least one difference using contrast words.', 'I cited facts from the source note.'],
      },
    },
    // --- Grades 6-8 (5 templates) ---
    {
      id: 'write_68_argument_cer', subject: 'ELA', gradeBand: 'Grades 6-8', activity: 'tiered_writing',
      name: 'Argumentative CER Paragraph', title: 'Argumentative CER Paragraph',
      summary: 'Draft a middle-school Claim-Evidence-Reasoning argument grounded in source data.',
      item: {
        id: 'tw-68-cer', word: 'Argumentative CER', minWords: 25,
        passageTitle: 'Source Data: Later Middle School Start Times',
        passage: 'A district study of four middle schools shifted first period from 7:30 a.m. to 8:25 a.m. Average weekday sleep rose by 34 minutes and tardy slips fell by 21%, though districts had to stagger afternoon sports buses.',
        prompt: 'Should middle schools adopt an 8:25 a.m. start time? Write a CER paragraph citing evidence from the study.',
        hint: 'Pair a decisive claim with exact numbers from the study and explain the cause-and-effect link.',
        combineWarmup: [
          { a: 'First period shifted to 8:25 a.m.', b: 'Weekday sleep increased by 34 minutes and tardiness dropped.', cue: 'after / because', model: 'After first period shifted to 8:25 a.m., weekday sleep increased by 34 minutes and tardiness dropped.' },
        ],
        exemplar: {
          weak: 'Later school is better because kids are tired in the morning and want more sleep.',
          weakNotes: ['Uses personal opinion without citing exact numbers from the four-school study.', 'Ignores the bus-schedule trade-off mentioned in the source.'],
          strong: 'Middle schools should adopt an 8:25 a.m. start time to improve student attendance and alertness. According to the study, students gained 34 minutes of weekday sleep and tardy slips fell 21%. This demonstrates that aligning schedules with adolescent sleep supports readiness, outweighing bus-route adjustments.',
          strongNotes: ['Opens with a clear, debatable Claim.', 'Cites exact quantitative data (34 minutes, 21%) and explains Reasoning + trade-off.'],
          checks: [
            { label: 'Clear debatable Claim (C)', weakPass: false, strongPass: true },
            { label: 'Exact study data cited (E)', weakPass: false, strongPass: true },
            { label: 'Cause-effect Reasoning + trade-off (R)', weakPass: false, strongPass: true },
          ],
        },
        workedExample: 'Middle schools should shift to an 8:25 a.m. start time to support attendance and health. In the district study, students gained 34 minutes of sleep and tardy slips dropped 21%. This demonstrates that aligning schedules with adolescent sleep improves readiness.',
        wordBank: ['claim', 'evidence', 'attendance', 'adolescent', 'schedule', 'demonstrates'],
        transitionBank: ['According to the study,', 'This demonstrates that', 'Although', 'Consequently,'],
        mentorText: [
          { text: 'Middle schools should adopt an 8:25 a.m. start time to improve student attendance and alertness.', role: 'Claim' },
          { text: 'According to the study, students gained 34 minutes of weekday sleep and tardy slips fell 21%.', role: 'Evidence' },
          { text: 'This demonstrates that extra rest directly supports punctual arrival, outweighing bus-route adjustments.', role: 'Reasoning' },
        ],
        plannerFields: [
          { id: 'c', label: 'Claim', placeholder: 'Clear debatable position...' },
          { id: 'e', label: 'Data / Evidence', placeholder: 'Exact numbers or facts from study...' },
          { id: 'r', label: 'Reasoning & Trade-Off', placeholder: 'Explain why the evidence proves the claim...' },
        ],
        frames: ['Middle schools should ___ because ___.', 'According to the study, ___.', 'This demonstrates that ___, even though ___.'],
        starters: ['A compelling argument for ___ is...', 'Data from the four-school study shows...', 'This evidence demonstrates that...'],
        checklist: ['I made a clear, debatable Claim.', 'I cited specific Evidence from the study.', 'I explained Reasoning linking evidence to claim.'],
      },
    },
    {
      id: 'write_68_literary_theme', subject: 'ELA', gradeBand: 'Grades 6-8', activity: 'tiered_writing',
      name: 'Literary Theme & Text Evidence', title: 'Literary Theme Analysis',
      summary: 'Analyze how a character\'s turning point develops a central theme with embedded quotes.',
      item: {
        id: 'tw-68-theme', word: 'Literary Theme Analysis', minWords: 25,
        passageTitle: 'Excerpt: The Stage Cue',
        passage: 'Before stepping onto the stage, Devon folded his note card until the corners softened. When the spotlight clicked on, he exhaled slowly, met his sister\'s steady nod in row three, and spoke clearly without glancing down once.',
        prompt: 'What theme about courage or preparation does this excerpt suggest? Support your analysis with one quoted detail.',
        hint: 'Connect Devon\'s physical actions ("folded his note card" -> "exhaled slowly") to the larger message.',
        workedExample: 'The excerpt suggests that courage means moving forward calmly even while feeling nervous. Although Devon "folded his note card," he "exhaled slowly" and spoke clearly, showing how steadying habits overcome stage fright.',
        wordBank: ['theme', 'turning point', 'symbolizes', 'courage', 'details', 'reveals'],
        combineWarmup: [
          { a: 'Devon nervously folded his note card backstage.', b: 'Under the spotlight, he exhaled slowly and spoke clearly.', cue: 'although / yet', model: 'Although Devon nervously folded his note card backstage, under the spotlight he exhaled slowly and spoke clearly.' },
        ],
        exemplar: {
          weak: 'Devon was nervous on stage and saw his sister and gave a speech.',
          weakNotes: ['Summarizes the plot without naming a universal theme.', 'Includes no direct quotation or analysis of what the detail reveals.'],
          strong: 'The excerpt develops the theme that steady composure helps people push past nervousness. At first, Devon nervously "folded his note card," yet under the spotlight he "exhaled slowly" and spoke clearly. This contrast reveals that courage is not the absence of fear, but choosing calm focus anyway.',
          strongNotes: ['States a universal theme beyond plot summary.', 'Embeds short exact quotations and analyzes the shift in behavior.'],
          checks: [
            { label: 'Universal theme (not just plot)', weakPass: false, strongPass: true },
            { label: 'Embedded quotation from excerpt', weakPass: false, strongPass: true },
            { label: 'Analysis explaining what detail reveals', weakPass: false, strongPass: true },
          ],
        },
        transitionBank: ['At first,', 'However,', 'This moment reveals that', 'Ultimately,'],
        mentorText: [
          { text: 'The excerpt develops the theme that steady composure helps people push past nervousness.', role: 'Theme Claim' },
          { text: 'At first, Devon nervously "folded his note card," yet under the spotlight he "exhaled slowly" and spoke clearly.', role: 'Quoted Evidence' },
          { text: 'This contrast reveals that bravery is not the absence of fear, but choosing calm focus anyway.', role: 'Analysis' },
        ],
        plannerFields: [
          { id: 'th', label: 'Central Theme', placeholder: 'Universal lesson or message...' },
          { id: 'qt', label: 'Quoted Detail', placeholder: 'Short phrase in quotation marks...' },
          { id: 'an', label: 'Analysis', placeholder: 'How does the quote show the theme?' },
        ],
        frames: ['This excerpt develops the theme that ___.', 'For example, the author writes that Devon "___."', 'This detail reveals that ___.'],
        starters: ['A central theme in this excerpt is...', 'The author highlights this shift when...', 'This moment reveals that...'],
        checklist: ['I stated a universal theme (not just a plot summary).', 'I embedded a short direct quote.', 'I explained how the detail supports the theme.'],
      },
    },
    {
      id: 'write_68_cause_effect', subject: 'Science', gradeBand: 'Grades 6-8', activity: 'tiered_writing',
      name: 'Informative Cause-and-Effect Summary', title: 'Cause & Effect Explanation',
      summary: 'Trace a multi-step scientific or historical cause-and-effect chain with academic transitions.',
      item: {
        id: 'tw-68-ce', word: 'Cause-and-Effect Summary', minWords: 24,
        passageTitle: 'Source Note: Urban Tree Canopies',
        passage: 'Dark asphalt streets absorb midday sunlight and radiate trapped heat well past sunset. When cities plant leafy shade trees along sidewalks, canopies block direct sun and release cool water vapor, lowering afternoon street temperatures by up to 7 degrees.',
        prompt: 'Explain the cause-and-effect chain connecting urban tree canopies to cooler neighborhood temperatures.',
        hint: 'Use clear causal verbs and connectors (causes, leads to, consequently, as a result).',
        workedExample: 'Dark asphalt traps heat in cities, causing hot evening streets. Planting tree canopies blocks direct sunlight and releases cooling vapor; consequently, shaded sidewalks stay up to 7 degrees cooler.',
        wordBank: ['asphalt', 'canopy', 'radiate', 'vapor', 'consequently', 'temperature'],
        combineWarmup: [
          { a: 'Leafy shade canopies block direct midday sun and release cool water vapor.', b: 'Shaded streets stay up to 7 degrees cooler in the afternoon.', cue: 'consequently / because', model: 'Because leafy shade canopies block direct midday sun and release cool water vapor, shaded streets stay up to 7 degrees cooler in the afternoon.' },
        ],
        exemplar: {
          weak: 'Trees make cities cooler because shade is nice and asphalt is hot.',
          weakNotes: ['Misses the two-part cooling mechanism (blocking sun AND releasing vapor).', 'Omits the measured 7-degree effect and causal academic transitions.'],
          strong: 'Dark city asphalt absorbs midday sunlight and radiates trapped heat past sunset. When cities plant leafy tree canopies along sidewalks, shade blocks direct sun while leaves release cool water vapor. Consequently, shaded blocks stay up to 7 degrees cooler during summer afternoons.',
          strongNotes: ['Traces the complete cause -> mechanism -> measurable effect chain.', 'Uses precise source vocabulary ("asphalt", "canopy", "vapor", "Consequently").'],
          checks: [
            { label: 'Cause -> mechanism -> effect chain', weakPass: false, strongPass: true },
            { label: 'Specific measured data from source', weakPass: false, strongPass: true },
            { label: 'Causal academic connectors', weakPass: false, strongPass: true },
          ],
        },
        transitionBank: ['Because', 'As a result,', 'Consequently,', 'Therefore,'],
        mentorText: [
          { text: 'Dark city asphalt absorbs solar energy, which causes urban streets to stay hot past sunset.', role: 'Initial Cause' },
          { text: 'When cities add leafy tree canopies, shade blocks direct sunlight and leaves release cool vapor.', role: 'Mechanism' },
          { text: 'Consequently, planted blocks stay up to 7 degrees cooler during summer afternoons.', role: 'Measured Effect' },
        ],
        plannerFields: [
          { id: 'c1', label: 'Root Cause', placeholder: 'What starts the chain?' },
          { id: 'm1', label: 'How It Works', placeholder: 'What mechanism changes it?' },
          { id: 'e1', label: 'Resulting Effect', placeholder: 'What measurable outcome follows?' },
        ],
        frames: ['Because dark asphalt ___, city streets ___.', 'When leafy canopies ___, they ___.', 'Consequently, neighborhood temperatures ___.'],
        starters: ['Urban heat islands develop because...', 'Planting shade canopies changes this process by...', 'Consequently, the measured effect is...'],
        checklist: ['I traced cause -> mechanism -> effect clearly.', 'I used causal connectors like because or consequently.', 'I included specific facts from the source.'],
      },
    },
    {
      id: 'write_68_counterclaim', subject: 'ELA', gradeBand: 'Grades 6-8', activity: 'tiered_writing',
      name: 'Counterclaim & Rebuttal Frame', title: 'Counterclaim & Rebuttal',
      summary: 'Acknowledge an opposing viewpoint fairly using "Although/Critics argue" and answer it with evidence.',
      item: {
        id: 'tw-68-cc', word: 'Counterclaim & Rebuttal', minWords: 25,
        passageTitle: 'Source Note: Phone-Free Classrooms',
        passage: 'Some teachers propose storing phones in classroom lockers during instruction to cut distraction. Critics worry families might not reach students quickly during emergencies, though school offices maintain instant intercom and front-desk lines.',
        prompt: 'Write a counterclaim-and-rebuttal paragraph addressing family safety concerns about phone-free classrooms.',
        hint: 'State the opposing view fairly ("Critics argue...") before pivoting ("However...") to your evidence-based rebuttal.',
        workedExample: 'Critics argue that classroom phone lockers could delay family contact during emergencies. However, school offices already keep direct intercoms and front-desk phone lines, allowing instant communication while protecting daily focus.',
        wordBank: ['counterclaim', 'rebuttal', 'critics', 'distraction', 'communication', 'however'],
        combineWarmup: [
          { a: 'Critics worry families might not reach students during emergencies.', b: 'School offices maintain instant intercom and front-desk phone lines.', cue: 'although / however', model: 'Although critics worry families might not reach students during emergencies, school offices maintain instant intercom and front-desk phone lines.' },
        ],
        exemplar: {
          weak: 'Some people want phones, which is wrong because phones distract students.',
          weakNotes: ['Dismisses the other side ("is wrong") instead of stating their real safety concern fairly.', 'Does not provide a factual rebuttal showing how emergency contact still works.'],
          strong: 'Critics argue that locking phones away could delay family contact during emergencies. However, school offices already maintain direct front-desk phone lines and instant classroom intercoms for urgent messages. Therefore, phone-free classrooms reduce daily distraction without sacrificing family communication.',
          strongNotes: ['States the opposing concern respectfully and accurately.', 'Pivots with "However" to evidence-based rebuttal and clear closing link.'],
          checks: [
            { label: 'Fair, accurate counterclaim', weakPass: false, strongPass: true },
            { label: 'Pivot transition (However / Although)', weakPass: false, strongPass: true },
            { label: 'Evidence-based rebuttal', weakPass: false, strongPass: true },
          ],
        },
        transitionBank: ['Critics argue that', 'Although', 'However,', 'Despite this concern,'],
        mentorText: [
          { text: 'Critics argue that locking phones away could make it harder for families to reach students quickly.', role: 'Counterclaim' },
          { text: 'However, school offices already run direct front-desk phones and classroom intercoms for urgent messages.', role: 'Rebuttal' },
          { text: 'Therefore, phone-free classrooms protect student focus without sacrificing safety.', role: 'Conclusion' },
        ],
        plannerFields: [
          { id: 'cc', label: 'Fair Counterclaim', placeholder: 'What does the other side worry about?' },
          { id: 'rb', label: 'Evidence-Based Rebuttal', placeholder: 'How does the source answer that worry?' },
          { id: 'cl', label: 'Closing Link', placeholder: 'Restate why your position holds...' },
        ],
        frames: ['Critics argue that ___.', 'However, evidence shows that ___.', 'Therefore, ___.'],
        starters: ['Some opponents worry that...', 'However, this concern overlooks...', 'Despite this objection...'],
        checklist: ['I stated the opposing view respectfully and accurately.', 'I used a pivot transition (However / Although).', 'I backed up my rebuttal with concrete evidence.'],
      },
    },
    {
      id: 'write_68_science_lab_cer', subject: 'Science', gradeBand: 'Grades 6-8', activity: 'tiered_writing',
      name: 'Science Lab CER Conclusion', title: 'Science Lab CER Conclusion',
      summary: 'Turn lab table trials into a structured Claim, Quantitative Evidence, and Scientific Reasoning conclusion.',
      item: {
        id: 'tw-68-lab', word: 'Science Lab CER', minWords: 25,
        passageTitle: 'Lab Trial Table: Bridge Truss Load',
        passage: 'Trial 1 (Flat Craft-Stick Beam): failed at 640 grams. Trial 2 (Double Flat Beam): failed at 890 grams. Trial 3 (Triangle-Braced Truss): held 2,150 grams with zero beam cracks.',
        prompt: 'Write a Science Lab CER explaining which bridge structure supported the greatest load and why.',
        hint: 'Cite exact gram measurements from the table and explain how triangles distribute force.',
        workedExample: 'The triangle-braced truss supported the greatest load. In Trial 3 it held 2,150 grams—more than double Trial 2 (890 g) and triple Trial 1 (640 g). Triangles distribute downward force across angled sides instead of bending the center.',
        wordBank: ['truss', 'grams', 'trial', 'force', 'distribute', 'supported'],
        combineWarmup: [
          { a: 'Trial 1 failed at 640 grams.', b: 'Trial 3 used a triangle-braced truss and held 2,150 grams with zero cracks.', cue: 'whereas / while', model: 'Whereas Trial 1 failed at 640 grams, Trial 3 used a triangle-braced truss and held 2,150 grams with zero cracks.' },
        ],
        exemplar: {
          weak: 'Trial 3 won because it was stronger and held more weight than the others.',
          weakNotes: ['Does not name the bridge structure or cite exact gram measurements.', 'Missing scientific reasoning explaining HOW triangles handle force.'],
          strong: 'The triangle-braced truss supported the greatest load in the experiment. Specifically, Trial 3 held 2,150 grams with zero cracks, compared with only 890 grams for Trial 2 and 640 grams for Trial 1. Scientifically, this occurs because triangles distribute downward force across angled sides rather than bending at mid-span.',
          strongNotes: ['Names the winning structure and cites exact gram measurements across trials.', 'Explains the physics principle (force distribution) clearly.'],
          checks: [
            { label: 'Clear lab Claim naming the design', weakPass: false, strongPass: true },
            { label: 'Exact numbers with units (grams)', weakPass: false, strongPass: true },
            { label: 'Scientific Reasoning (force distribution)', weakPass: false, strongPass: true },
          ],
        },
        transitionBank: ['The data show that', 'Specifically,', 'In contrast,', 'Scientifically, this occurs because'],
        mentorText: [
          { text: 'Adding triangle bracing dramatically increased the maximum load the model bridge could hold.', role: 'Claim' },
          { text: 'Specifically, the triangle truss held 2,150 grams compared with only 640 grams for a single flat beam.', role: 'Quantitative Evidence' },
          { text: 'Scientifically, this occurs because triangles distribute downward force outward rather than snapping at mid-span.', role: 'Scientific Reasoning' },
        ],
        plannerFields: [
          { id: 'cl', label: 'Lab Claim', placeholder: 'Which design performed best?' },
          { id: 'ev', label: 'Trial Numbers', placeholder: 'Compare Trial 3 against Trials 1 & 2...' },
          { id: 're', label: 'Science Principle', placeholder: 'Why did triangles hold more force?' },
        ],
        frames: ['The lab data show that ___ supported the greatest load.', 'Specifically, Trial 3 held ___ grams, whereas Trial 1 failed at ___ grams.', 'Scientifically, this occurs because ___.'],
        starters: ['Based on the three lab trials...', 'Quantitative evidence from the table shows...', 'Scientifically, this result happens because...'],
        checklist: ['I made a clear Claim answering the lab question.', 'I cited exact numbers with units (grams).', 'I explained the underlying science principle.'],
      },
    },
    // --- Grades 9-12 (4 templates) ---
    {
      id: 'write_912_two_text_synthesis', subject: 'ELA', gradeBand: 'Grades 9-12', activity: 'tiered_writing',
      name: 'Two-Text Synthesis Paragraph', title: 'Two-Text Synthesis Paragraph',
      summary: 'Synthesize agreements and tensions across Source A and Source B in one cohesive academic paragraph.',
      item: {
        id: 'tw-912-syn', word: 'Two-Text Synthesis', minWords: 30,
        passageTitle: 'Paired Excerpts: Coastal Water Supply',
        passage: 'Source A (Desalination): Reverse-osmosis plants deliver drought-proof drinking water from the sea, yet require high electricity and careful brine disposal. Source B (Conservation): Fixing leaking municipal pipes and rebates for low-flow fixtures cut demand immediately at a fraction of the cost, though cannot create new supply during multi-year megadroughts.',
        prompt: 'Synthesize Source A and Source B to recommend a resilient coastal water strategy.',
        hint: 'Do not summarize Source A then Source B separately—put both sources in conversation around one thesis.',
        workedExample: 'Resilient coastal cities should pair immediate conservation with targeted desalination. While Source B shows that pipe repairs cut waste cheaply right away, Source A demonstrates that desalination provides drought-proof backup when megadroughts outlast conservation alone.',
        wordBank: ['synthesize', 'drought-proof', 'conservation', 'infrastructure', 'trade-off', 'complementary'],
        combineWarmup: [
          { a: 'Source B shows that fixing leaks cuts water demand immediately at low cost.', b: 'Source A demonstrates that desalination supplies drought-proof backup during megadroughts.', cue: 'while / whereas', model: 'While Source B shows that fixing leaks cuts water demand immediately at low cost, Source A demonstrates that desalination supplies drought-proof backup during megadroughts.' },
        ],
        exemplar: {
          weak: 'Source A is about desalination from the ocean. Source B is about fixing pipes. Both are about water.',
          weakNotes: ['Summarizes each source separately instead of synthesizing them around one thesis.', 'Ignores the energy/cost trade-offs and how the two solutions interact.'],
          strong: 'Coastal cities achieve the strongest water resilience by pairing immediate conservation with targeted desalination. While Source B demonstrates that pipe repairs and low-flow rebates cut demand cheaply right away, Source A shows desalination delivers drought-proof backup when multi-year droughts outlast savings. Taken together, cutting waste first reduces the size—and electricity cost—of desalination infrastructure.',
          strongNotes: ['Puts Source A and Source B in direct conversation around a unified thesis.', 'Weighs trade-offs cleanly using cross-source synthesis transitions.'],
          checks: [
            { label: 'Unified synthesis thesis (not separate summaries)', weakPass: false, strongPass: true },
            { label: 'Explicit citations to BOTH Source A & Source B', weakPass: false, strongPass: true },
            { label: 'Explains how sources interact / trade-offs', weakPass: false, strongPass: true },
          ],
        },
        transitionBank: ['While Source A highlights', 'In contrast, Source B demonstrates', 'Taken together,', 'Consequently,'],
        mentorText: [
          { text: 'Coastal regions achieve the strongest water security by treating conservation and desalination as complementary tools.', role: 'Synthesis Thesis' },
          { text: 'While Source B shows that leak repair and low-flow fixtures lower demand cheaply, Source A notes that desalination supplies drought-proof backup.', role: 'Cross-Source Evidence' },
          { text: 'Taken together, reducing waste first shrinks the scale—and energy cost—of any desalination plant needed during megadroughts.', role: 'Synthesis Reasoning' },
        ],
        plannerFields: [
          { id: 'th', label: 'Synthesis Thesis', placeholder: 'How do both sources fit together?' },
          { id: 'sa', label: 'Source A Contribution', placeholder: 'Key strength or limit of desalination...' },
          { id: 'sb', label: 'Source B Contribution', placeholder: 'Key strength or limit of conservation...' },
          { id: 'sy', label: 'Combined Insight', placeholder: 'What emerges when both are combined?' },
        ],
        frames: ['Resilient water planning requires combining ___ and ___.', 'While Source A shows ___, Source B demonstrates ___.', 'Taken together, these sources suggest ___.'],
        starters: ['Synthesizing Source A and Source B reveals...', 'Whereas Source A emphasizes...', 'Putting both perspectives in dialogue suggests...'],
        checklist: ['I cited BOTH Source A and Source B explicitly.', 'I connected both texts around one unified thesis.', 'I weighed trade-offs with academic transitions.'],
      },
    },
    {
      id: 'write_912_rhetorical_analysis', subject: 'ELA', gradeBand: 'Grades 9-12', activity: 'tiered_writing',
      name: 'Rhetorical Analysis Frame', title: 'Rhetorical Analysis Paragraph',
      summary: 'Analyze how an author\'s word choice, appeal, or contrast persuades a specific audience.',
      item: {
        id: 'tw-912-rhet', word: 'Rhetorical Analysis', minWords: 30,
        passageTitle: 'Speech Excerpt: Public Libraries',
        passage: '"A library is not a quiet warehouse for yesterday\'s paper; it is the last indoor town square where a teenager, a job seeker, and a grandparent can enter without buying a single ticket."',
        prompt: 'Analyze how the speaker uses contrast and inclusive examples to persuade taxpayers to fund public libraries.',
        hint: 'Focus on HOW the language works on the audience (not just whether you agree with the speaker).',
        workedExample: 'By rejecting the image of a "warehouse for yesterday\'s paper" and reframing libraries as an "indoor town square," the speaker appeals to shared civic pride. Naming teenagers, job seekers, and grandparents proves every generation benefits.',
        wordBank: ['contrast', 'metaphor', 'audience', 'civic', 'appeals', 'persuades'],
        combineWarmup: [
          { a: 'The speaker rejects the image of a "warehouse for yesterday\'s paper."', b: 'She reframes libraries as an "indoor town square" open to every generation.', cue: 'by / and', model: 'By rejecting the image of a "warehouse for yesterday\'s paper," the speaker reframes libraries as an "indoor town square" open to every generation.' },
        ],
        exemplar: {
          weak: 'I agree with the speaker because public libraries are helpful and free for everyone.',
          weakNotes: ['Agrees with the topic instead of analyzing HOW the speaker\'s language works.', 'Omits exact quotations and fails to analyze the effect on taxpayers.'],
          strong: 'The speaker persuades taxpayers to fund libraries by replacing an outdated stereotype with an inclusive civic metaphor. By contrasting a "warehouse for yesterday\'s paper" with an "indoor town square" serving teenagers, job seekers, and grandparents without a ticket, the speaker widens the public stake. This rhetorical choice shifts voters from viewing libraries as an expense to seeing them as shared community infrastructure.',
          strongNotes: ['Analyzes rhetorical craft (contrast + metaphor + inclusive list) rather than agreeing.', 'Embeds exact quoted phrases and explains their persuasive effect on taxpayers.'],
          checks: [
            { label: 'Analyzes HOW language persuades (not personal agreement)', weakPass: false, strongPass: true },
            { label: 'Quotes specific craft phrases from speech', weakPass: false, strongPass: true },
            { label: 'Explains persuasive effect on audience', weakPass: false, strongPass: true },
          ],
        },
        transitionBank: ['By contrasting', 'Specifically,', 'This rhetorical choice', 'As a result,'],
        mentorText: [
          { text: 'The speaker persuades taxpayers by replacing an outdated stereotype with an inclusive civic metaphor.', role: 'Analytical Claim' },
          { text: 'By contrasting "yesterday\'s paper" with an "indoor town square," and naming teenagers, job seekers, and grandparents, the speaker broadens the stake.', role: 'Textual Craft Evidence' },
          { text: 'This rhetorical choice shifts the audience from seeing libraries as an expense to viewing them as vital shared infrastructure.', role: 'Effect on Audience' },
        ],
        plannerFields: [
          { id: 'dev', label: 'Rhetorical Choice', placeholder: 'Contrast, metaphor, or concrete list...' },
          { id: 'qt', label: 'Exact Phrase', placeholder: 'Quote key words from the speech...' },
          { id: 'eff', label: 'Effect on Audience', placeholder: 'How does this move taxpayers?' },
        ],
        frames: ['The speaker persuades the audience by using ___ to ___.', 'Specifically, the contrast between "___" and "___" highlights ___.', 'This rhetorical choice encourages taxpayers to ___.'],
        starters: ['To win support from taxpayers, the speaker...', 'By contrasting...', 'This rhetorical strategy moves the audience to...'],
        checklist: ['I analyzed HOW the author uses language (not just topic summary).', 'I quoted exact words from the excerpt.', 'I explained the effect on the intended audience.'],
      },
    },
    {
      id: 'write_912_historical_corroboration', subject: 'Social Studies', gradeBand: 'Grades 9-12', activity: 'tiered_writing',
      name: 'Historical Source Corroboration (DBQ)', title: 'Historical Corroboration (DBQ)',
      summary: 'Corroborate two historical perspectives while evaluating author purpose, context, and corroboration.',
      item: {
        id: 'tw-912-dbq', word: 'Historical Corroboration', minWords: 30,
        passageTitle: 'Primary Document Summaries: 19th-Century Textile Mills',
        passage: 'Document 1 (Mill Owner Brochure, 1845): Praised clean boardinghouses and steady cash wages that offered farm daughters financial independence. Document 2 (Mill Worker Letter, 1846): Described 13-hour shifts in lint-filled rooms and petitioned lawmakers for a ten-hour workday.',
        prompt: 'Corroborate Documents 1 and 2 to explain why historians must examine author perspective when studying early industrial labor.',
        hint: 'Explain BOTH what the documents agree on (women working in mills for wages) AND why their tone differs based on purpose.',
        workedExample: 'Both documents confirm that young women worked in 1840s textile mills for cash wages, yet their portrayals diverge sharply because of author purpose. Document 1 aimed to recruit workers, whereas Document 2 voiced lived fatigue to win labor reform.',
        wordBank: ['corroborate', 'perspective', 'purpose', 'primary source', 'industrial', 'bias'],
        combineWarmup: [
          { a: 'Document 1 was written by mill owners to recruit workers with cash wages.', b: 'Document 2 was written by a mill worker describing 13-hour shifts to petition for reform.', cue: 'whereas / while', model: 'While Document 1 was written by mill owners to recruit workers with cash wages, Document 2 was written by a mill worker describing 13-hour shifts to petition for reform.' },
        ],
        exemplar: {
          weak: 'Document 1 says mills were good and Document 2 says mills were bad, so Document 1 must be lying.',
          weakNotes: ['Oversimplifies into "good vs. bad" without examining historical purpose.', 'Fails to note what both documents corroborate (women earning cash wages in 1840s mills).'],
          strong: 'Corroborating Documents 1 and 2 shows why historians must weigh author purpose when studying early industrial labor. Both documents confirm that young women worked in 1840s textile mills for cash wages; however, Document 1\'s owner brochure advertised boardinghouses to recruit workers, whereas Document 2\'s worker letter documented 13-hour shifts in lint-filled rooms to win a ten-hour law. Therefore, reading both perspectives together reveals both economic opportunity and physical strain.',
          strongNotes: ['Identifies both corroboration (shared facts) AND divergence caused by author purpose.', 'Cites specific evidence from both Document 1 and Document 2.'],
          checks: [
            { label: 'Cites BOTH Document 1 and Document 2', weakPass: false, strongPass: true },
            { label: 'Evaluates author purpose / perspective', weakPass: false, strongPass: true },
            { label: 'Explains why corroboration strengthens history', weakPass: false, strongPass: true },
          ],
        },
        transitionBank: ['Both documents confirm', 'However, their accounts diverge because', 'Considering author purpose,', 'Therefore,'],
        mentorText: [
          { text: 'Comparing Documents 1 and 2 shows why author purpose shapes every historical source.', role: 'Historical Claim' },
          { text: 'While Document 1\'s recruiting brochure emphasized wages and boardinghouses, Document 2\'s worker letter exposed 13-hour shifts in lint-filled rooms.', role: 'Corroborated Evidence' },
          { text: 'Considering author purpose reveals that recruitment ads highlight opportunity while worker petitions capture physical conditions needed for a balanced history.', role: 'Sourcing Analysis' },
        ],
        plannerFields: [
          { id: 'cl', label: 'Sourcing Claim', placeholder: 'Why does perspective matter here?' },
          { id: 'd1', label: 'Doc 1 Perspective', placeholder: 'Owner brochure goal + detail...' },
          { id: 'd2', label: 'Doc 2 Perspective', placeholder: 'Worker letter goal + detail...' },
        ],
        frames: ['Comparing Documents 1 and 2 demonstrates that ___.', 'Document 1 emphasized ___ because its purpose was ___, whereas Document 2 reported ___.', 'Therefore, historians corroborate multiple perspectives to ___.'],
        starters: ['Both primary sources agree that..., yet...', 'Because Document 1 was written to...', 'Corroborating both accounts allows historians to...'],
        checklist: ['I cited both Document 1 and Document 2.', 'I evaluated author perspective or purpose.', 'I explained why corroboration strengthens historical claims.'],
      },
    },
    {
      id: 'write_912_research_abstract', subject: 'Science', gradeBand: 'Grades 9-12', activity: 'tiered_writing',
      name: 'Research Abstract & Implications', title: 'Research Abstract & Implications',
      summary: 'Draft a concise academic abstract covering Research Question, Method, Key Finding, and Real-World Implication.',
      item: {
        id: 'tw-912-abs', word: 'Research Abstract', minWords: 30,
        passageTitle: 'Study Summary: Cool-Roof Paint Pilot',
        passage: 'Question: Does reflective white roof coating reduce apartment heat waves? Method: Researchers monitored indoor sensors across 40 matched apartments (20 coated, 20 uncoated) for two summers. Finding: Coated units averaged 3.8 degrees F cooler at 4 p.m. and used 14% less cooling electricity.',
        prompt: 'Write a concise 4-sentence research abstract summarizing the question, method, key finding, and urban policy implication.',
        hint: 'Use precise, objective third-person phrasing (investigated, monitored, averaged, indicates).',
        workedExample: 'This study investigated whether reflective roof coatings reduce peak indoor heat. Researchers monitored 40 matched apartments over two summers. Coated buildings averaged 3.8 degrees F cooler at 4 p.m. and cut cooling electricity by 14%. These findings indicate low-cost cool roofs can protect urban renters during heat waves.',
        wordBank: ['investigated', 'monitored', 'averaged', 'findings', 'implications', 'resilience'],
        combineWarmup: [
          { a: 'Coated apartments averaged 3.8 degrees F cooler at 4 p.m.', b: 'They also used 14% less cooling electricity across two summers.', cue: 'while / and', model: 'Across two summers, coated apartments averaged 3.8 degrees F cooler at 4 p.m. while using 14% less cooling electricity.' },
        ],
        exemplar: {
          weak: 'White paint on roofs worked really well in the study and saved power so cities should buy it.',
          weakNotes: ['Informal phrasing ("really well") with no research question or sample method.', 'Omits exact numbers (40 apartments, 3.8°F, 14%).'],
          strong: 'This two-summer study investigated whether reflective white roof coatings lower peak indoor apartment heat. To test this, researchers monitored sensors across 20 coated and 20 uncoated matched apartments. Results showed that coated units averaged 3.8 degrees F cooler at 4 p.m. while cutting cooling electricity by 14%. These findings suggest that reflective coatings offer an affordable urban heat-wave resilience strategy.',
          strongNotes: ['Covers all 4 abstract moves: Question -> Method -> Quantitative Finding -> Implication.', 'Uses precise, objective third-person scientific phrasing.'],
          checks: [
            { label: 'Covers Question, Method, Finding, Implication', weakPass: false, strongPass: true },
            { label: 'Exact quantitative results (40 units, 3.8°F, 14%)', weakPass: false, strongPass: true },
            { label: 'Objective academic tone & transitions', weakPass: false, strongPass: true },
          ],
        },
        transitionBank: ['This study investigated', 'To test this,', 'Results showed that', 'These findings suggest that'],
        mentorText: [
          { text: 'This two-summer study investigated whether reflective roof coatings lower peak indoor apartment heat.', role: 'Question' },
          { text: 'To test this, researchers monitored sensors across 20 coated and 20 uncoated matched apartments.', role: 'Method' },
          { text: 'Results showed that coated units averaged 3.8 degrees F cooler at 4 p.m. while cutting cooling power 14%.', role: 'Key Finding' },
          { text: 'These findings suggest that reflective coatings offer an affordable urban heat-wave intervention.', role: 'Implication' },
        ],
        plannerFields: [
          { id: 'q', label: 'Research Question', placeholder: 'What was tested?' },
          { id: 'm', label: 'Method', placeholder: 'How many units / how long?' },
          { id: 'f', label: 'Key Finding', placeholder: 'Exact numbers observed...' },
          { id: 'im', label: 'Implication', placeholder: 'Why does this matter for cities?' },
        ],
        frames: ['This study investigated whether ___.', 'To test this, researchers monitored ___.', 'Results showed that ___.', 'These findings suggest that ___.'],
        starters: ['This study examined...', 'Across two summers, researchers monitored...', 'Quantitative results indicate...', 'For urban planners, these findings imply...'],
        checklist: ['I included Question, Method, Finding, and Implication.', 'I cited exact study measurements.', 'I used clear, objective academic language.'],
      },
    },
  ];

  function clone(v) {
    return JSON.parse(JSON.stringify(v), function (k, val) {
      return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : val;
    });
  }

  function str(v, max) {
    var s = String(v == null ? '' : v).replace(/\s+/g, ' ').trim();
    return max ? s.slice(0, max) : s;
  }

  function fnv1a(text) {
    var h = 2166136261 >>> 0;
    var s = String(text || '');
    for (var i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619) >>> 0;
    }
    return ('00000000' + h.toString(16)).slice(-8);
  }

  function slug(text, max) {
    var raw = String(text || '').trim();
    var lim = max || 48;
    var out = '';
    try {
      out = raw.normalize('NFC').toLowerCase().replace(/[^\p{L}\p{M}\p{N}]+/gu, '-').replace(/^-+|-+$/g, '');
    } catch (_) {
      out = raw.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
    }
    if (!out && raw) out = 'packet-' + fnv1a(raw);
    return (out || 'packet').slice(0, lim).replace(/-+$/, '') || 'packet';
  }

  function resolveAdapters(explicit) {
    if (explicit && explicit.ADAPTERS) return explicit;
    if (root.AlloPacketSortWriteAdapters && root.AlloPacketSortWriteAdapters.ADAPTERS) {
      return root.AlloPacketSortWriteAdapters;
    }
    throw new Error('AlloPacketSortWriteAdapters is required.');
  }

  function resolveLoader(explicit) {
    if (explicit && typeof explicit.buildHtml === 'function') return explicit;
    if (root.AlloWordSoundsTakeHome && typeof root.AlloWordSoundsTakeHome.buildHtml === 'function') {
      return root.AlloWordSoundsTakeHome;
    }
    throw new Error('AlloWordSoundsTakeHome loader is required.');
  }

  function templates() {
    return STARTER_TEMPLATES.map(clone);
  }

  function templateById(id) {
    for (var i = 0; i < STARTER_TEMPLATES.length; i++) {
      if (STARTER_TEMPLATES[i].id === id) return clone(STARTER_TEMPLATES[i]);
    }
    return null;
  }

  function codeName(value) {
    var t = typeof value === 'string' ? value : '';
    try {
      return t.normalize('NFC').replace(/[^\p{L}\p{M}\p{N} ._-]+/gu, '').replace(/\s+/g, ' ').trim().slice(0, 40).trim();
    } catch (_) {
      return t.replace(/[^A-Za-z0-9 ._-]+/g, '').trim().slice(0, 40);
    }
  }

  function withCodeName(html, name) {
    var clean = codeName(name);
    var openTag = '<script type="application/json" id="packet-manifest">';
    var at = typeof html === 'string' ? html.indexOf(openTag) : -1;
    if (at < 0) return html;
    var from = at + openTag.length;
    var to = html.indexOf('</script>', from);
    if (to < 0) return html;
    var manifest;
    try {
      manifest = JSON.parse(html.slice(from, to), function (k, v) {
        return k === '__proto__' || k === 'constructor' || k === 'prototype' ? undefined : v;
      });
    } catch (_) { return html; }
    if (!manifest || typeof manifest !== 'object' || Array.isArray(manifest)) return html;
    if (clean) manifest.learner = clean;
    else if (Object.prototype.hasOwnProperty.call(manifest, 'learner')) delete manifest.learner;
    else return html;
    var json = JSON.stringify(manifest).replace(/</g, '\\u003c').replace(/>/g, '\\u003e').replace(/&/g, '\\u0026').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
    return html.slice(0, from) + json + html.slice(to);
  }

  function normalizeExemplar(raw) {
    if (!raw || typeof raw !== 'object') return null;
    var weak = str(raw.weak, 600);
    var strong = str(raw.strong, 900);
    if (!weak || !strong) return null;
    var weakNotes = (Array.isArray(raw.weakNotes) ? raw.weakNotes : []).map(function (n) { return str(n, 160); }).filter(Boolean).slice(0, 4);
    var strongNotes = (Array.isArray(raw.strongNotes) ? raw.strongNotes : []).map(function (n) { return str(n, 160); }).filter(Boolean).slice(0, 4);
    var checks = (Array.isArray(raw.checks) ? raw.checks : []).slice(0, 5).map(function (c) {
      if (!c || typeof c !== 'object') return null;
      var lbl = str(c.label, 120);
      if (!lbl) return null;
      return { label: lbl, weakPass: !!c.weakPass, strongPass: c.strongPass !== false };
    }).filter(Boolean);
    return { weak: weak, weakNotes: weakNotes, strong: strong, strongNotes: strongNotes, checks: checks };
  }

  function choiceReadAloudWrapper(origRender, activityId) {
    return function (item, ctx) {
      var handle = origRender(item, ctx) || {};
      if (activityId === 'tiered_writing' && ctx && !ctx.check && ctx.root && item && item.exemplar && item.exemplar.weak && item.exemplar.strong) {
        try {
          var ex = item.exemplar;
          var exEl = ctx.el;
          var weakList = Array.isArray(ex.weakNotes) && ex.weakNotes.length
            ? exEl('ul', { class: 'tw-ex-notes' }, ex.weakNotes.map(function (n) { return exEl('li', { text: n }); }))
            : null;
          var strongList = Array.isArray(ex.strongNotes) && ex.strongNotes.length
            ? exEl('ul', { class: 'tw-ex-notes' }, ex.strongNotes.map(function (n) { return exEl('li', { text: n }); }))
            : null;
          var exGrid = exEl('div', { class: 'tw-ex-grid' }, [
            exEl('div', { class: 'tw-ex-card tw-ex-weak', 'data-tw-exemplar-weak': '1' }, [
              exEl('span', { class: 'tw-ex-badge tw-ex-badge-weak', text: '\u2717 NEEDS REVISION (Weak Draft)' }),
              exEl('p', { class: 'tw-ex-body', text: ex.weak }),
              weakList,
            ].filter(Boolean)),
            exEl('div', { class: 'tw-ex-card tw-ex-strong', 'data-tw-exemplar-strong': '1' }, [
              exEl('span', { class: 'tw-ex-badge tw-ex-badge-strong', text: '\u2713 STRONG MODEL (Exemplar)' }),
              exEl('p', { class: 'tw-ex-body', text: ex.strong }),
              strongList,
            ].filter(Boolean)),
          ]);
          var checkRows = (Array.isArray(ex.checks) && ex.checks.length ? ex.checks : [
            { label: 'Clear claim or topic opening', weakPass: false, strongPass: true },
            { label: 'Specific details or evidence', weakPass: false, strongPass: true },
            { label: 'Transitions & complete sentences', weakPass: false, strongPass: true },
          ]).map(function (ck) {
            return exEl('li', { class: 'tw-ex-check-row' }, [
              exEl('span', { class: 'tw-ex-ck-lbl', text: ck.label }),
              exEl('span', { class: 'tw-ex-ck-val', text: 'Weak: ' + (ck.weakPass ? '\u2713' : '\u2717') + '  \u00b7  Strong: ' + (ck.strongPass ? '\u2713' : '\u2717') }),
            ]);
          });
          var liveRow = exEl('div', { class: 'tw-ex-live-row', 'data-tw-exemplar-live': '1' });
          var exChecklist = exEl('div', { class: 'tw-ex-checklist', 'data-tw-exemplar-checklist': '1' }, [
            exEl('p', { class: 'tw-ex-ck-head', text: 'Deterministic Structural Checklist (Weak vs. Strong Model):' }),
            exEl('ul', { class: 'tw-ex-ck-list' }, checkRows),
            liveRow,
          ]);
          var exPanel = exEl('details', { class: 'tw-exemplar-panel', 'data-tw-exemplar': '1', open: true }, [
            exEl('summary', { class: 'tw-ex-summary', text: 'Compare Models: Weak vs. Strong Exemplar (Annotated)' }),
            exGrid,
            exChecklist,
          ]);
          var refreshLive = function () {
            var ed = ctx.root.querySelector('[data-tw-editor]');
            var val = ed ? String(ed.value || '').trim() : '';
            var words = val ? val.split(/\s+/).filter(Boolean) : [];
            var minW = Math.max(3, Number(item.minWords) || 12);
            var hasBounds = /^[A-Z"\u201c]/.test(val) && /[.!?]["'\u201d]?$/.test(val);
            var low = val.toLowerCase();
            var tBank = Array.isArray(item.transitionBank) ? item.transitionBank : [];
            var hasTrans = /\b(?:first|next|then|finally|because|however|although|therefore|for example|in addition|also|overall|consequently|whereas|specifically|according to)\b/i.test(val)
              || tBank.some(function (t) { return low.indexOf(String(t || '').toLowerCase().replace(/,$/, '')) >= 0; });
            var wb = Array.isArray(item.wordBank) ? item.wordBank : [];
            var wbHits = wb.filter(function (w) { return w && low.indexOf(String(w).toLowerCase()) >= 0; }).length;
            liveRow.textContent = '';
            var pills = [
              { ok: words.length >= minW, text: 'Word goal (' + words.length + '/' + minW + '+)' },
              { ok: hasBounds, text: 'Complete sentences' },
              { ok: hasTrans, text: 'Academic transition' },
            ];
            if (wb.length) pills.push({ ok: wbHits >= 2, text: 'Word bank (' + wbHits + '/2+)' });
            liveRow.appendChild(exEl('span', { class: 'tw-ex-live-lbl', text: 'Your draft now: ' }));
            pills.forEach(function (pl) {
              liveRow.appendChild(exEl('span', { class: 'tw-ex-pill' + (pl.ok ? ' is-ok' : ''), text: (pl.ok ? '\u2713 ' : '\u25CB ') + pl.text }));
            });
          };
          var anchorNode = ctx.root.querySelector('[data-tw-combine-warmup]') || ctx.root.querySelector('.tw-levels') || ctx.root.querySelector('[data-tw-editor]');
          if (anchorNode && anchorNode.parentNode) anchorNode.parentNode.insertBefore(exPanel, anchorNode);
          else ctx.root.appendChild(exPanel);
          var edNode = ctx.root.querySelector('[data-tw-editor]');
          if (edNode) edNode.addEventListener('input', refreshLive);
          refreshLive();
        } catch (_) {}
      }
      if (!ctx || typeof ctx.readAloud !== 'function') return handle;
      var root = ctx.root;
      var L = ctx.L || {};
      return ctx.readAloud({
        handle: handle,
        btnClass: 'sw-btn-sm',
        toolsRow: '.sw-tools-row',
        rowClass: 'row sw-tools-row',
        anchorSelectors: ['.sw-sub', '.sw-prompt', '.cb-goal'],
        stopSelectors: '[data-cb-switch],[data-cb-pick]',
        getText: function () {
          var parts = [];
          var add = function (s) {
            var t = String(s == null ? '' : s).replace(/\s+/g, ' ').trim();
            if (t && parts.indexOf(t) < 0) parts.push(t);
          };
          if (activityId === 'choice_board') {
            var picker = root && root.querySelector('[data-cb-picker]');
            var stage = root && root.querySelector('[data-cb-stage]');
            if (picker && picker.hidden && stage) {
              var pTitle = stage.querySelector('.tw-passage .sw-h3');
              var pBody = stage.querySelector('.tw-passage-body');
              var sPrompt = stage.querySelector('.sw-prompt');
              if (pTitle) add(pTitle.textContent);
              if (pBody) add(pBody.textContent);
              if (sPrompt) add(sPrompt.textContent);
            }
            if (!parts.length) {
              add(item && item.goal);
              add((item && item.prompt) || L.cb_directions);
            }
          } else if (activityId === 'tiered_writing') {
            add(item && item.passageTitle);
            add(item && item.passage);
            add(item && item.prompt);
            add(L.tw_directions);
          } else if (activityId === 'sequence_order') {
            add((item && item.prompt) || L.sq_directions);
            add(L.sq_directions);
          } else {
            add((item && item.prompt) || L.cs_directions);
            add(L.cs_directions);
          }
          return parts.map(function (p) { return /[.!?]$/.test(p) ? p : p + '.'; }).join(' ');
        },
        // 2026-11-29: the choices that show as text right now, read after the question, in the order on screen.
        // Choice board: the paths, and after a path is picked, what that path shows. Sort: the cards still to sort,
        // then the groups. Order: the steps as they stand. Fill in the blank: the word bank. Writing has none
        // (its word bank, starters and checklist are writing help, not answers).
        getChoices: function () {
          if (!root) return [];
          var txt = function (n) { return n ? String(n.textContent || '').replace(/\s+/g, ' ').trim() : ''; };
          var all = function (sel) {
            return Array.prototype.slice.call(root.querySelectorAll(sel)).filter(function (n) { return !(n.closest && n.closest('[hidden]')); });
          };
          var both = function (a, b) { return [txt(a), txt(b)].filter(Boolean).join('. '); };
          var noCount = function (s) { return s.replace(/\s*\(\d+\)$/, ''); };
          var out = [];
          var picks = all('[data-cb-picker] [data-cb-pick]');
          if (picks.length) {
            return picks.map(function (b) { return both(b.querySelector('.cb-card-title'), b.querySelector('.cb-card-summary')); });
          }
          var cards = all('[data-cs-tray] [data-cs-card]');
          if (cards.length) {
            out.push({
              title: noCount(txt(root.querySelector('.cs-tray .sw-h3'))),
              plain: true,
              items: cards.map(function (c) { return both(c.querySelector('.cs-card-text'), c.querySelector('.cs-card-detail')); }),
            });
          }
          all('[data-cs-bin]').forEach(function (bin) {
            out.push([noCount(txt(bin.querySelector('.cs-bin-titles .sw-h3'))), txt(bin.querySelector('.cs-bin-desc'))].filter(Boolean).join('. '));
          });
          all('[data-sq-step]').forEach(function (row) {
            out.push(both(row.querySelector('.sq-label'), row.querySelector('.sq-text')));
          });
          var bank = all('[data-cz-word]');
          if (bank.length) out.push({ title: txt(root.querySelector('[data-cz-bank] .sw-label')), plain: true, items: bank.map(txt) });
          return out;
        },
      });
    };
  }

  function wrapChoiceAdapters(rawAdapters) {
    var out = {};
    Object.keys(rawAdapters || {}).forEach(function (id) {
      var spec = rawAdapters[id];
      if (!spec || typeof spec.render !== 'function') { out[id] = spec; return; }
      var origRender = spec.render;
      var wrapped = function (item, ctx) {
        return choiceReadAloudWrapper(origRender, id)(item, ctx);
      };
      var src = '(' + choiceReadAloudWrapper.toString() + ')(' + origRender.toString() + ',' + JSON.stringify(id) + ')';
      wrapped.toString = function () { return src; };
      out[id] = Object.assign({}, spec, { render: wrapped });
    });
    return out;
  }

  var READ_ALOUD_CSS = '[data-read-aloud-btn][aria-pressed=true]{background:var(--accent);color:var(--accent-ink);border-color:var(--accent);font-weight:700;outline:none}[data-read-aloud-btn]:focus-visible{outline:3px solid var(--focus);outline-offset:2px}@media (forced-colors:active){[data-read-aloud-btn][aria-pressed=true]{forced-color-adjust:none;border:2px solid Highlight;background:Highlight;color:HighlightText}}@media print{[data-read-aloud-btn]{display:none!important}}';
  var WRITING_EXEMPLAR_CSS = '.tw-exemplar-panel{margin:10px 0;padding:10px 12px;border:1.5px solid var(--line);border-radius:12px;background:var(--soft)}.tw-ex-summary{font-weight:800;cursor:pointer}.tw-ex-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:10px;margin:10px 0}.tw-ex-card{padding:10px 12px;border-radius:10px;border:2px solid var(--line);background:var(--card)}.tw-ex-weak{border-color:#9a3412}.tw-ex-strong{border-color:#15803d}.tw-ex-badge{display:inline-block;padding:2px 8px;border-radius:999px;font-size:.78rem;font-weight:800;margin-bottom:6px}.tw-ex-badge-weak{background:#fff7ed;color:#9a3412;border:1px solid #9a3412}.tw-ex-badge-strong{background:#ecfdf5;color:#065f46;border:1px solid #15803d}.tw-ex-body{margin:0 0 6px;font-size:.96rem;line-height:1.45}.tw-ex-notes{margin:0;padding-left:1.1rem;font-size:.86rem;line-height:1.4}.tw-ex-checklist{padding:8px 10px;border-radius:10px;border:1px solid var(--line);background:var(--card)}.tw-ex-ck-head{margin:0 0 4px;font-size:.86rem;font-weight:700}.tw-ex-ck-list{list-style:none;margin:0 0 6px;padding:0;display:grid;gap:4px}.tw-ex-check-row{display:flex;flex-wrap:wrap;justify-content:space-between;gap:6px;font-size:.86rem;border-bottom:1px dashed var(--line);padding-bottom:3px}.tw-ex-ck-val{font-weight:700}.tw-ex-live-row{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin-top:6px}.tw-ex-live-lbl{font-size:.82rem;font-weight:700}.tw-ex-pill{display:inline-block;padding:2px 8px;border-radius:999px;border:1.5px solid var(--line);font-size:.8rem;font-weight:700}.tw-ex-pill.is-ok{border-color:#15803d;color:#065f46}';

  function fileName(title, mode, learner) {
    var base = slug(title || 'choice-packet', 48);
    var suffix = mode === 'probe' || mode === 'check' ? '-check' : '-practice';
    var who = codeName(learner);
    var whoPart = who ? '__' + slug(who, 28) : '';
    return base + suffix + whoPart + '.html';
  }

  function normalizeItemsForActivity(activity, rawItems, adaptersMod) {
    var list = Array.isArray(rawItems) ? rawItems : [rawItems];
    var out = [];
    list.forEach(function (raw, idx) {
      if (!raw || typeof raw !== 'object') return;
      var norm = null;
      if (activity === 'concept_sort') {
        norm = adaptersMod.normalizeConceptSortItem(raw, idx);
        if (norm.categories.length < 2 || norm.cards.length < 2) return;
      } else if (activity === 'sequence_order') {
        norm = adaptersMod.normalizeSequenceOrderItem(raw, idx);
        if (norm.steps.length < 3) return;
      } else if (activity === 'tiered_writing') {
        norm = adaptersMod.normalizeTieredWritingItem(raw, idx);
        var normEx = normalizeExemplar(raw.exemplar);
        if (norm && normEx) norm.exemplar = normEx;
      } else if (activity === 'choice_board') {
        norm = adaptersMod.normalizeChoiceBoardItem(raw, idx);
        if (norm.pathways.length < 2) return;
      }
      if (norm) out.push(norm);
    });
    return out;
  }

  function lessonFromChoice(input, explicitAdapters) {
    var cfg = input && typeof input === 'object' ? input : {};
    var adaptersMod = resolveAdapters(explicitAdapters || cfg.adapters);
    var activity = CHOICE_ACTIVITIES.indexOf(cfg.activity) >= 0 ? cfg.activity : 'choice_board';
    var rawMode = cfg.mode === 'probe' || cfg.mode === 'check' ? 'probe' : 'practice';
    var mode = rawMode === 'probe' && CHECK_CAPABLE[activity] ? 'probe' : 'practice';

    var rawItems = Array.isArray(cfg.items) && cfg.items.length ? cfg.items : (cfg.item ? [cfg.item] : [cfg]);
    var items = normalizeItemsForActivity(activity, rawItems, adaptersMod);
    // 2026-12-13 (P4b): Optional gradual scaffold fading for multi-prompt Tiered Writing practice packets.
    if (activity === 'tiered_writing' && mode !== 'probe' && cfg.fadeScaffold === true && items.length >= 2) {
      var fadeLevels = ['frames', 'starters', 'independent'];
      items = items.map(function (it, fi) {
        return Object.assign({}, it, {
          defaultLevel: fadeLevels[Math.min(fi, fadeLevels.length - 1)],
          fadeStep: fi + 1,
          fadeTotal: items.length,
        });
      });
    }
    if (!items.length) {
      if (activity === 'concept_sort') throw new Error('Concept Sort needs at least 2 categories and 2 cards.');
      if (activity === 'sequence_order') throw new Error('Sequence Order needs at least 3 steps.');
      if (activity === 'choice_board') throw new Error('Choice Board needs at least 2 complete pathways.');
      throw new Error('At least one complete item is required.');
    }

    var defaultTitles = {
      concept_sort: 'Concept Sort Practice',
      sequence_order: 'Sequence Order Practice',
      tiered_writing: 'Tiered Writing Practice',
      choice_board: 'UDL Choice Board',
    };
    var title = str(cfg.title || (items[0] && items[0].word) || defaultTitles[activity], 80);
    var homeLanguages = Array.isArray(cfg.homeLanguages)
      ? cfg.homeLanguages.map(function (c) { return String(c || '').trim().toLowerCase(); }).filter(Boolean).slice(0, 14)
      : [];
    var bilingualGlossary = {};
    var isProtoKey = function (k) { return k === '__proto__' || k === 'constructor' || k === 'prototype'; };
    var cleanTrans = function (map) {
      var out = {};
      if (!map || typeof map !== 'object' || Array.isArray(map)) return out;
      Object.keys(map).forEach(function (lc) {
        var code = String(lc || '').trim().toLowerCase().split(/[-_]/)[0];
        var val = typeof map[lc] === 'string' ? str(map[lc], 180) : '';
        if (code && !isProtoKey(code) && /^[a-z]{2,8}$/.test(code) && val) out[code] = val;
      });
      return out;
    };
    if (Array.isArray(cfg.bilingualGlossary)) {
      cfg.bilingualGlossary.slice(0, 60).forEach(function (entry) {
        if (!entry || typeof entry !== 'object') return;
        var w = str(entry.en || entry.word, 80);
        if (w && !isProtoKey(w) && entry.translations && typeof entry.translations === 'object') {
          var tr = cleanTrans(entry.translations);
          if (Object.keys(tr).length) bilingualGlossary[w] = tr;
        }
      });
    } else if (cfg.bilingualGlossary && typeof cfg.bilingualGlossary === 'object') {
      Object.keys(cfg.bilingualGlossary).slice(0, 60).forEach(function (k) {
        if (isProtoKey(k)) return;
        var w = str(k, 80);
        if (!w || isProtoKey(w)) return;
        var tr = cleanTrans(cfg.bilingualGlossary[k]);
        if (Object.keys(tr).length) bilingualGlossary[w] = tr;
      });
    }
    var hasGlossary = Object.keys(bilingualGlossary).length > 0;

    var basis = JSON.stringify({
      v: VERSION,
      activity: activity,
      mode: mode,
      title: title,
      items: items,
      homeLanguages: homeLanguages,
      bilingualGlossary: bilingualGlossary,
      stationMode: !!cfg.stationMode,
      form: mode === 'probe' ? str(cfg.form || 'Form A', 40) : '',
      timeLimitS: mode === 'probe' && Number(cfg.timeLimitS) > 0 ? Math.round(Number(cfg.timeLimitS)) : null,
    });
    var rev = 'c' + fnv1a(basis);
    var lessonId = slug(title, 36) + '-' + activity.replace(/_/g, '-') + '-' + rev.slice(0, 5);

    var lesson = {
      schema: 'alloflow-take-home-lesson/v2',
      player: 'alloflow-word-sounds-take-home/2',
      lessonId: lessonId,
      revision: rev,
      title: title,
      language: 'en',
      mode: mode,
      blocks: [{ activity: activity, items: items }],
      activityTitles: {},
      audio: {},
      images: {},
      feedback: { correct: [], retry: null },
    };
    lesson.activityTitles[activity] = adaptersMod.ADAPTERS[activity].title;
    if (mode === 'probe') {
      lesson.form = str(cfg.form || 'Form A', 40);
      lesson.timeLimitS = Number(cfg.timeLimitS) > 0 ? Math.round(Number(cfg.timeLimitS)) : null;
      lesson.check = {
        measure: activity,
        scoreUnit: 'items_correct',
        allowSkip: true,
        scoringVersion: 1,
        formVersion: 1,
      };
      if (cfg.allowReadAloudInCheck === true) {
        lesson.check.readAloudAccommodation = true;
        lesson.readAloud = true;
      } else if (cfg.allowReadAloudInCheck === false) {
        lesson.readAloud = false;
      }
    }
    if (homeLanguages.length) lesson.homeLanguages = homeLanguages;
    if (lesson.mode !== 'probe' && hasGlossary) lesson.bilingualGlossary = bilingualGlossary;
    if (cfg.stationMode === true) lesson.stationMode = true;
    return lesson;
  }

  function buildChoicePacket(options) {
    var opts = options && typeof options === 'object' ? options : {};
    var adaptersMod = resolveAdapters(opts.adapters);
    var loader = resolveLoader(opts.loader);
    var lesson = opts.lesson && Array.isArray(opts.lesson.blocks) ? clone(opts.lesson) : lessonFromChoice(opts, adaptersMod);

    var isProbe = lesson.mode === 'probe';
    if (isProbe) {
      if (opts.allowReadAloudInCheck === true) {
        lesson.check = Object.assign({}, lesson.check || {}, { readAloudAccommodation: true });
        lesson.readAloud = true;
      } else if (opts.allowReadAloudInCheck === false) {
        if (lesson.check) delete lesson.check.readAloudAccommodation;
        lesson.readAloud = false;
      }
    }
    var readAloudOn = !isProbe
      ? true
      : (opts.allowReadAloudInCheck === true || (opts.allowReadAloudInCheck !== false && !!(lesson.check && lesson.check.readAloudAccommodation === true)));
    if (isProbe && lesson.bilingualGlossary) delete lesson.bilingualGlossary;
    var rawLangs = opts.homeLanguages != null ? opts.homeLanguages : lesson.homeLanguages;
    var hasLangs = Array.isArray(rawLangs) ? rawLangs.length > 0 : !!(typeof rawLangs === 'string' && rawLangs.trim());
    var rawGloss = isProbe ? null : (opts.bilingualGlossary != null ? opts.bilingualGlossary : lesson.bilingualGlossary);
    var hasGloss = !isProbe && !!(rawGloss && typeof rawGloss === 'object' && Object.keys(rawGloss).length > 0);
    var wrappedAdapters = wrapChoiceAdapters(adaptersMod.ADAPTERS);
    var buildOpts = {
      extraAdapters: isProbe ? undefined : wrappedAdapters,
      adapters: isProbe ? wrappedAdapters : undefined,
      core: isProbe ? { soundAnswerMatches: function () { return false; } } : undefined,
      readAloud: readAloudOn,
      readAloudClips: opts.readAloudClips !== undefined ? (opts.readAloudClips || null) : ((root && root.AlloPacketReadAloudClips && root.AlloPacketReadAloudClips.choice) || null),
      extraCss: [adaptersMod.EXTRA_CSS, WRITING_EXEMPLAR_CSS, readAloudOn ? READ_ALOUD_CSS : ''].filter(Boolean).join('\n'),
      title: opts.title || lesson.title,
      labels: opts.labels,
      teacherCode: opts.teacherCode,
      qrPublicKey: opts.qrPublicKey,
      qrCrypto: opts.qrCrypto,
      stationMode: opts.stationMode === true || lesson.stationMode === true,
      homeLanguages: hasLangs ? rawLangs : undefined,
      bilingualGlossary: hasGloss ? rawGloss : undefined,
      stationBilingual: opts.stationBilingual || root.AlloPacketStationBilingual,
      builderMeta: {
        kind: 'choice-sort-write',
        version: VERSION,
        activity: lesson.blocks[0] ? lesson.blocks[0].activity : 'choice_board',
      },
    };

    var baseHtml = loader.buildHtml(lesson, buildOpts);
    var cleanLearner = codeName(opts.learner || '');
    var html = cleanLearner ? withCodeName(baseHtml, cleanLearner) : baseHtml;
    var plain = fileName(lesson.title, lesson.mode, '');
    var name = fileName(lesson.title, lesson.mode, cleanLearner);
    var bytes = typeof TextEncoder === 'function' ? new TextEncoder().encode(html).length : html.length;
    var activity = lesson.blocks[0] ? lesson.blocks[0].activity : 'choice_board';
    var itemCount = lesson.blocks.reduce(function (n, b) { return n + (Array.isArray(b.items) ? b.items.length : 0); }, 0);

    return {
      html: html,
      baseHtml: baseHtml,
      bytes: bytes,
      lesson: lesson,
      name: name,
      plain: plain,
      learner: cleanLearner,
      activity: activity,
      mode: lesson.mode === 'probe' ? 'probe' : 'practice',
      itemCount: itemCount,
      revision: lesson.revision,
    };
  }

  // Safely inspect an existing .html file created by this maker (reads JSON blocks only, executes nothing).
  function readChoicePacket(input, verifyCore) {
    var verify = verifyCore || root.AlloPacketVerify;
    var fail = function (kind, why, page) {
      return { ok: false, kind: kind, why: why, page: page || null, notes: [] };
    };
    if (!verify || typeof verify.readParts !== 'function') {
      return fail('other', 'This page could not load the file reader. Load the page again.');
    }
    var parts = verify.readParts(input);
    if (parts.refused === 'too_big') return fail('other', 'This file is larger than 60 MB.');
    if (parts.refused === 'empty') return fail('other', 'This file is empty.');
    if (parts.refused) return fail('other', 'This browser could not read the file.');
    if (parts.kind === 'results') {
      return fail('results', 'This is a results file, not a practice file. Add up results reads it.', { href: 'packets-results.html', name: 'Add up results' });
    }
    if (!parts.ok || !parts.lesson) {
      return fail('other', 'This is not a packet file made with this page. Choose the .html file you saved in step 3.');
    }
    var lesson = parts.lesson;
    var manifest = parts.manifest || {};
    var blocks = Array.isArray(lesson.blocks) ? lesson.blocks.filter(function (b) { return b && typeof b.activity === 'string' && Array.isArray(b.items); }) : [];
    if (!blocks.length || !blocks.every(function (b) { return CHOICE_ACTIVITIES.indexOf(b.activity) >= 0; })) {
      return fail('other', 'This packet uses another activity type. Open it in the maker page that built it.', { href: 'packets.html', name: 'Packets home' });
    }
    var activity = blocks[0].activity;
    var mode = lesson.mode === 'probe' || (manifest.packet && manifest.packet.mode === 'check') ? 'probe' : 'practice';
    var notes = [];
    var teacherCode = !!(lesson.check && lesson.check.lock);
    if (mode === 'probe') {
      notes.push('Check mode hides answers inside the file, so review the answer categories or order before saving again.');
    }
    if (teacherCode) {
      notes.push('A teacher code is not stored in plain text inside the file. Enter it again if needed.');
    }
    var homeLanguages = [];
    if (lesson.bilingual && Array.isArray(lesson.bilingual.codes)) {
      homeLanguages = lesson.bilingual.codes.map(function (c) { return String(c || '').toLowerCase(); }).filter(Boolean);
    } else if (Array.isArray(lesson.homeLanguages)) {
      homeLanguages = lesson.homeLanguages.slice();
    }
    var raCheck = mode === 'probe' && !!((lesson.check && lesson.check.readAloudAccommodation === true) || (manifest.check && manifest.check.readAloudAccommodation === true));
    return {
      ok: true,
      kind: 'choice',
      title: str(lesson.title || manifest.title, 80),
      activity: activity,
      mode: mode,
      form: str(lesson.form, 40),
      timeLimitS: lesson.timeLimitS || null,
      items: clone(blocks[0].items),
      homeLanguages: homeLanguages,
      bilingualGlossary: mode === 'probe' ? {} : (lesson.bilingual && lesson.bilingual.glossary && typeof lesson.bilingual.glossary === 'object' ? clone(lesson.bilingual.glossary) : {}),
      stationMode: lesson.stationMode === true || manifest.stationMode === true,
      qrPublicKey: (lesson.qr && typeof lesson.qr.k === 'string') ? lesson.qr.k : '',
      learner: codeName(manifest.learner || ''),
      readAloud: mode === 'probe' ? raCheck : (lesson.readAloud !== false),
      allowReadAloudInCheck: raCheck,
      teacherCode: teacherCode,
      notes: notes,
    };
  }

  var api = {
    VERSION: VERSION,
    CHOICE_ACTIVITIES: CHOICE_ACTIVITIES,
    CHECK_CAPABLE: CHECK_CAPABLE,
    SVG_ICONS: SVG_ICONS,
    templates: templates,
    templateById: templateById,
    codeName: codeName,
    withCodeName: withCodeName,
    fileName: fileName,
    lessonFromChoice: lessonFromChoice,
    buildChoicePacket: buildChoicePacket,
    readChoicePacket: readChoicePacket,
    wrapChoiceAdapters: wrapChoiceAdapters,
    normalizeExemplar: normalizeExemplar,
    READ_ALOUD_CSS: READ_ALOUD_CSS,
    WRITING_EXEMPLAR_CSS: WRITING_EXEMPLAR_CSS,
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.AlloPacketChoice = api;
})(typeof window !== 'undefined' ? window : globalThis);
