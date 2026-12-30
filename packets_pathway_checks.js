// Two-choice checks after Guided Reading mini-lessons.
// The first alternative in each authoring row is the key. The bank balances
// display positions deterministically, so a replay or redraw keeps the key.
(function (root) {
  'use strict';

  // Apply a word in a new situation instead of repeating its definition.
  var WORD_CONTEXTS = {
    nap: ['Which child took a nap?', 'I fell asleep for ten minutes.', 'I stayed awake and sang.'],
    damp: ['Which towel feels damp?', 'It is a little wet.', 'It is warm and dry.'],
    grin: ['Who has a grin?', 'Jo smiles at the puppy.', 'Sam frowns at the rain.'],
    tug: ['How could you tug a rope?', 'Pull it toward you in one quick move.', 'Lay it gently on the floor.'],
    dim: ['Which room is dim?', 'A small lamp barely lights one corner.', 'Sunlight fills the room.'],
    hut: ['Which place is a hut?', 'A small shelter made of wood and grass', 'A tall office building'],
    pal: ['Which person would you call a pal?', 'A friend I play with', 'A stranger passing by'],
    sob: ['Which sound might you hear if someone began to sob?', 'Loud crying', 'Soft humming'],
    jog: ['How would you jog around the yard?', 'Run at an easy pace.', 'Race as fast as possible.'],
    lid: ['A jar needs a lid. What do you find?', 'A top that twists on', 'A spoon to stir with'],
    snug: ['Which place feels snug?', 'A warm bed under a soft quilt', 'A cold bench in the wind'],
    dash: ['Who made a dash for the door?', 'Rae ran there in a flash.', 'Lee took slow steps.'],
    glum: ['Which face looks glum?', 'Downturned lips and a sad look', 'A wide smile and bright eyes'],
    mend: ['How could you mend a torn pocket?', 'Sew the hole shut.', 'Cut the hole wider.'],
    brisk: ['A brisk breeze blows. How does it feel?', 'Cool and fresh', 'Hot and sticky'],
    gulp: ['What does one gulp of water look like?', 'A quick, big swallow', 'Several tiny sips'],
    plump: ['Which berry looks plump?', 'Round and full of juice', 'Flat and dried up'],
    tilt: ['What happens when you tilt a full cup?', 'Water may spill over one side.', 'The rim stays level.'],
    yelp: ['Which sound is a yelp?', 'One sharp cry from a pup', 'A long, low rumble'],
    drift: ['Which leaf is drifting?', 'One floats slowly down the stream.', 'One is stuck under a stone.'],
    chomp: ['Who might chomp a carrot?', 'A rabbit taking loud bites', 'A child stirring carrot soup'],
    stash: ['Where could you stash a surprise?', 'Inside a secret drawer for later', 'On a sign for all to see'],
    brag: ['Which speaker is bragging?', '“Nobody can run as fast as I can!”', '“Who wants to run with me?”'],
    clash: ['What could make a loud clash?', 'Two metal lids hitting each other', 'Two socks falling onto a rug'],
    drench: ['Which event could drench a coat?', 'A bucket of water spills over it.', 'A drop of dew lands on it.'],
    flock: ['What might a flock do?', 'Fly south together in a V', 'Grow deep roots in the ground'],
    glint: ['What might make a glint?', 'A flash of sun on a silver ring', 'A shadow under a tree'],
    prank: ['Which action is a harmless prank?', 'Leaving a toy bug in a friend’s shoe', 'Tying your own shoes before a walk'],
    shrub: ['Which plant is a shrub?', 'A low bush with many woody stems', 'A tall tree with one trunk'],
    thrift: ['Which choice shows thrift?', 'Repairing a bag to save money', 'Replacing a good bag every week'],
    glaze: ['A pot has a new glaze. What do you notice?', 'A smooth, shiny surface', 'A rough, dusty surface'],
    stride: ['Which movement is a stride?', 'One long step forward', 'A tiny shuffle in place'],
    brave: ['Who acts bravely?', 'A nervous singer steps on stage to sing.', 'A relaxed singer takes a nap.'],
    crave: ['Who craves soup?', '“I can hardly wait for a bowl!”', '“I would rather eat anything else.”'],
    doze: ['What might a dozing cat do?', 'Sleep lightly and wake at a soft sound', 'Leap about chasing a ribbon'],
    fume: ['Which person is fuming?', 'A rider shakes with anger at the delay.', 'A rider smiles and calmly reads a book.'],
    glide: ['What can glide through the air?', 'A hawk moving smoothly on spread wings', 'A stone resting at the bottom of a lake'],
    probe: ['How could a team probe a mystery?', 'Examine each clue closely.', 'Ignore the clues and leave.'],
    scale: ['What can a baker find with a scale?', 'How much the flour weighs', 'How hot the oven is'],
    trace: ['Which action traces a shape?', 'Follow its outline with a pencil.', 'Fold the paper in half.'],
    gleam: ['Which surface is likely to gleam?', 'A polished spoon in the sun', 'A dusty rug in a dark room'],
    boast: ['Which line is a boast?', '“My team is the greatest of all time!”', '“When does our team play?”'],
    faint: ['Which sound is faint?', 'A whisper you can barely hear', 'A drumbeat that shakes the floor'],
    hoist: ['How might a crew hoist a flag?', 'Pull the rope to lift it.', 'Fold it and store it away.'],
    loom: ['Which object seems to loom?', 'A cliff towers over a narrow trail.', 'A small hill fades into the distance.'],
    roam: ['Which animal roams?', 'A fox wanders through several fields.', 'A fox rests in one den.'],
    scout: ['Who scouts a hiking route?', 'A guide goes ahead to check the trail.', 'A guide stays in camp to cook.'],
    strain: ['Which action could strain a muscle?', 'Lifting a box that is too heavy', 'Resting a hand on a table'],
    treaty: ['Which event involves a treaty?', 'Two nations sign a peace agreement.', 'Two neighbors wave across a fence.'],
    yield: ['The orchard yields pears. What happens?', 'The trees produce fruit.', 'The workers remove the trees.'],
    scarce: ['Which scene shows that clean water is scarce?', 'One well serves the entire valley.', 'Fresh springs flow beside every home.'],
    sturdy: ['Which shelf is sturdy?', 'It supports heavy books without bending.', 'It bends under a single notebook.'],
    swerve: ['Why might a cyclist swerve?', 'To turn quickly around a fallen branch', 'To ride straight along an empty path'],
    urgent: ['Which message sounds urgent?', '“Water is spilling. Turn off the tap now!”', '“Choose a paint color by next month.”'],
    verge: ['A glass is on the verge of falling. Where is it?', 'Tipping over the edge of a table', 'Flat in the middle of a tray'],
    orbit: ['Which movement is an orbit?', 'A satellite repeatedly circles Earth.', 'A stone falls straight to the ground.'],
    harbor: ['Why would boats enter a harbor in a storm?', 'It offers shelter from large waves.', 'It takes them farther into open water.'],
    marsh: ['What would you expect in a marsh?', 'Wet soil and tall grasses', 'Dry sand and bare rocks'],
    perch: ['Which spot could be a perch for a bird?', 'A branch where it can rest', 'The moving air between trees'],
    spurt: ['Which runner puts on a spurt?', 'One suddenly speeds up near the finish.', 'One keeps the same pace throughout.'],
    cautious: ['Which action is cautious?', 'Checking both ways before crossing', 'Running across without looking'],
    loyal: ['Which action shows loyalty?', 'Standing by a friend during a hard week', 'Leaving a friend as soon as trouble starts'],
    moist: ['The gardener asks for moist soil. What should it feel like?', 'Slightly damp to the touch', 'Dry enough to blow away'],
    brawl: ['Which event would be a brawl?', 'A loud fight involving pushing and shouting', 'A quiet debate with speakers taking turns'],
    flaw: ['What might a glassmaker identify as a flaw?', 'An unwanted crack in the rim', 'The smooth finish the artist intended'],
    drought: ['Which observation suggests drought?', 'Little rain has fallen for months.', 'Rain has flooded the fields every week.'],
    shroud: ['Fog shrouds the island. What changes?', 'The island becomes hard to see.', 'The island comes clearly into view.'],
    poise: ['Which speaker shows poise?', 'One pauses calmly after losing a place.', 'One panics and abandons the talk.'],
    launch: ['What happens when a crew launches a rocket?', 'The rocket lifts off.', 'The rocket remains in storage.'],
    boundless: ['Which phrase suggests boundless curiosity?', 'An endless supply of questions', 'A strict limit of two questions'],
    gentle: ['Which action is gentle?', 'Lowering a chick carefully into a nest', 'Dropping a heavy bag onto a table'],
    civic: ['Which activity is civic?', 'Speaking at a town meeting about a park', 'Choosing a new wallpaper for your phone'],
    pledge: ['Which statement is a pledge?', '“I promise to care for this garden all summer.”', '“I wonder how tall the plants will grow.”'],
    sketch: ['Which task calls for a sketch?', 'Draw a quick outline of the proposed bridge.', 'Write the exact budget for the bridge.'],
    gnaw: ['What might a beaver gnaw?', 'A branch it chews through bit by bit', 'A pond it swims across'],
    knack: ['Who has a knack for puzzles?', 'A person who quickly spots hidden patterns', 'A person who never notices patterns'],
    wrestle: ['What does it mean to wrestle with a difficult decision?', 'Work hard to weigh several choices', 'Choose instantly without thinking'],
    fragile: ['Which item is fragile?', 'A thin glass ornament needing padding', 'A solid rubber ball made to bounce'],
    century: ['Which span lasts a century?', 'From 1905 to 2005', 'From 1905 to 1955'],
    dodge: ['How could a player dodge a ball?', 'Step quickly to one side as it approaches.', 'Stand still and catch it with both hands.'],
    abundant: ['Which observation suggests abundant berries?', 'The team filled ten baskets in an hour.', 'The team found one berry in an hour.'],
    adapt: ['How could a town adapt to more frequent flooding?', 'Raise walkways above the new water level.', 'Rebuild every path at its old height.'],
    clarify: ['How could the author clarify a confusing paragraph?', 'Add an example that explains the main term.', 'Replace familiar terms with unexplained abbreviations.'],
    collaborate: ['Which pair collaborates?', 'Two writers plan and edit one article together.', 'Two writers work separately on unrelated topics.'],
    conserve: ['Which plan conserves water?', 'Repair leaking pipes and reuse collected rain.', 'Leave a hose running between tasks.'],
    diligent: ['Which habit shows a diligent researcher?', 'Checking each measurement and logging it daily', 'Copying occasional guesses into a notebook'],
    erode: ['Which change shows a coast eroding?', 'Waves gradually wear away a cliff.', 'New sand builds a wider beach.'],
    habitat: ['Which information describes an otter’s habitat?', 'The streams and sheltered banks where it lives', 'The speed at which it swims'],
    observe: ['Which action would help a scientist observe pollinators?', 'Watch which insects visit each flower.', 'Predict insect numbers without looking.'],
    reliable: ['Which bus service seems reliable?', 'It arrives on time almost every day.', 'It often fails to arrive at all.'],
    audible: ['Which report says a signal was audible?', '“We heard the tone clearly from outside.”', '“We saw a light but heard nothing.”'],
    chronicle: ['Which organization best suits a chronicle?', 'Events arranged from earliest to latest', 'Terms sorted in alphabetical order'],
    contradict: ['Which observation contradicts “Every seed sprouted”?', 'One seed remained unchanged.', 'All twelve seedlings emerged.'],
    extract: ['How could a technician extract salt from seawater?', 'Evaporate the water and collect the crystals.', 'Mix more salt into the water.'],
    inscribe: ['Which action would inscribe a name on a medal?', 'Engrave the letters into the metal.', 'Set a removable name card beside it.'],
    portable: ['Which instrument is more portable?', 'A folding keyboard that fits inside a bag', 'A piano permanently fixed to a stage'],
    predictable: ['Which pattern makes the next event predictable?', 'A signal repeats at exact five-minute intervals.', 'A signal occurs without any regular interval.'],
    revise: ['Which action revises a draft?', 'Reorganize the argument and improve the examples.', 'Save an identical copy under another name.'],
    telegraph: ['Which task could an early telegraph accomplish?', 'Transmit a coded message along a wire', 'Print a photograph of a distant scene'],
    unanimous: ['Which decision is unanimous?', 'All nine members voted in favor.', 'Eight members voted in favor and one opposed.'],
  };

  // Each row supplies a short new source and two plausible readings. These
  // texts are separate from the scored passages and the teacher exit tasks.
  var TEXT_CHECKS = {
    comp_main_idea: [
      ['What idea connects both actions?', 'The club planted bushes where birds could hide. It also put out shallow dishes of water.', 'The club made a place that helps birds.', 'The club measured how much water birds drink.'],
      ['Which sentence sums up the whole text?', 'Library cards let residents borrow tools. A workshop shows them how to make repairs. Volunteers answer questions each weekend.', 'The library helps residents learn and make repairs.', 'Volunteers answer questions on weekends.'],
      ['Which summary covers the full study?', 'Researchers tagged fish in spring. In summer they tracked how far each fish traveled. They compared the routes in fall.', 'The team followed fish movements across seasons.', 'The team attached tags during the spring.'],
      ['What is the main claim?', 'Tree shade can lower pavement temperatures. Roots also slow runoff. For these reasons, the council should protect mature street trees.', 'Mature trees deserve protection because they provide several benefits.', 'Runoff is the only issue the council should address.']
    ],
    comp_inference: [
      ['What can you infer?', 'Nia put a bowl under a dark spot on the ceiling. Drops tapped the bowl all night.', 'Water was leaking through the ceiling.', 'Nia was cleaning the ceiling.'],
      ['Which conclusion has the most support?', 'The field was empty. The players stood under the shelter while lightning flashed beyond the fence.', 'The players likely stopped because of the weather.', 'The players had finished a complete game.'],
      ['Which inference fits both clues?', 'A fresh line of mud crossed the classroom wall. Desks stood on blocks and fans hummed in every corner.', 'The room had recently flooded.', 'Students had finished painting a mural.'],
      ['What is the most likely explanation?', 'An archive’s letters were packed in acid-free sleeves. Visitors received scans and handled originals only by appointment.', 'The archive wants to reduce damage from handling.', 'The archive wants to prevent readers from seeing the letters.']
    ],
    comp_vocab_context: [
      ['What does “faded” mean here?', 'The red flag faded in the sun. By fall it looked pale pink.', 'Lost some color', 'Grew longer'],
      ['What does “sparse” suggest?', 'The tree cover was sparse. We walked a mile before finding another patch of shade.', 'Trees were few and far apart.', 'Branches were thick with leaves.'],
      ['Which word can replace “brief” here?', 'The briefing was brief. We met at noon and left five minutes later.', 'Short', 'Detailed'],
      ['Which meaning of “channel” fits?', 'The engineer cut a channel in the soil so rain could flow into the basin.', 'A passage for water', 'A station for broadcasting']
    ],
    comp_author_craft: [
      ['What does the word “crept” suggest?', 'Morning light crept under the door and across the floor.', 'Light appeared slowly.', 'Light flashed suddenly.'],
      ['What is the effect of this comparison?', 'From the hill, the river was a silver ribbon winding through the fields.', 'It helps readers picture the narrow, shining river.', 'It tells readers exactly how deep the river is.'],
      ['Why might the writer repeat “still”?', 'Still the wind rose. Still the boat rocked. Still the crew rowed.', 'To emphasize that the crew kept going despite trouble', 'To show that the wind and boat were motionless'],
      ['Why does the writer move from one person to the town?', 'One rider waits forty minutes for a bus. Across town, hundreds of riders face the same delay.', 'To show that one person’s experience is widespread', 'To suggest that the rider is an unusual exception']
    ],
    comp_argument: [
      ['Which fact best supports the claim?', 'The club says its repair day kept bikes in use.', 'Twenty repaired bikes were ridden home.', 'Thirty people stopped to see the tools.'],
      ['Which detail weakens this conclusion?', 'A class claims that every student prefers math in the morning.', 'Only students in a morning math group answered the survey.', 'Students submitted their answers on paper.'],
      ['What information would make the comparison stronger?', 'A team argues that two new bins reduced litter because less trash was found on Friday than on Monday.', 'The number of visitors and cleanup times on both days', 'The color of the signs above each bin'],
      ['Which claim stays within the evidence?', 'After a garden opened, one neighborhood reported more outdoor visits. No comparison area was studied.', 'Visits rose after the garden opened, but the cause is uncertain.', 'The study establishes that gardens increase visits everywhere.']
    ],
    comp_synthesis: [
      ['What can you learn by combining the two texts?', 'Text A says the pool opens at noon. Text B says lessons fill all lanes until two.', 'Open swimming may need to wait until two.', 'All lanes are free at noon.'],
      ['What do both accounts suggest?', 'Text A reports that a storm closed a footbridge. Text B describes walking a longer route to school the next morning.', 'A damaged crossing may have lengthened a school trip.', 'The school moved farther from the bridge.'],
      ['Which conclusion uses both sources?', 'Text A reports a higher harvest after new irrigation. Text B reports higher electricity costs for the pump.', 'The new system may have increased both yield and operating costs.', 'The new system produced more food at a lower cost.'],
      ['How can both accounts be accurate?', 'A regional report shows average rainfall rose. A farm log shows rainfall fell in one valley during the same year.', 'A regional average can mask local variation.', 'An increase in the average requires an increase at every site.']
    ]
  };

  // The scored bank contains several different tasks within a grammar unit.
  // Keep the same unit for a supported check, using a new sentence or passage.
  var GRAMMAR_CHECKS = {
    gram_z1_pos: [
      ['Which word describes the noun “signal”?', 'The pilot sent a ___ signal.', 'clear', 'clearly'],
      ['Which word tells how the gate moved?', 'The gate swung ___ in the wind.', 'wildly', 'wild'],
      ['Choose a noun for the thing the class will celebrate.', 'We will celebrate our ___.', 'success', 'successful']
    ],
    gram_z1_complete: [
      ['Which group of words can stand alone?', 'Read each line as a complete thought.', 'The last train has left.', 'After the last train left.'],
      ['Which sentence joins two whole thoughts correctly?', 'The gate opened. We ran in.', 'The gate opened, and we ran in.', 'The gate opened, we ran in.'],
      ['Finish the sentence with a complete thought.', 'When the bell rang, ___', 'everyone found a seat.', 'all the empty seats.']
    ],
    gram_z1_sva: [
      ['Which verb agrees with the subject?', 'A tray of peaches ___ on the counter.', 'sits', 'sit'],
      ['Find the subject after the blank. Which verb fits?', 'Beside the boat ___ two red oars.', 'lie', 'lies'],
      ['Which verb belongs with “players”?', 'The players on this team ___ before practice.', 'stretch', 'stretches']
    ],
    gram_z1_tense: [
      ['Keep both actions in the past.', 'Last night we washed the dishes and ___ the floor.', 'swept', 'sweep'],
      ['Show a change from the past to now.', 'I used to walk to school. Now I ___ a bike.', 'ride', 'rode'],
      ['Which verb tells about a plan for tomorrow?', 'Tomorrow the crew ___ the roof.', 'will repair', 'repaired']
    ],
    gram_s2_z1_irreg_questions: [
      ['Choose the helper for the subject “trains.”', 'How often ___ the trains stop here?', 'do', 'does'],
      ['Which form tells what happened yesterday?', 'Yesterday the river ___ its banks.', 'rose above', 'rised above'],
      ['Which verb follows “did” in the question?', 'Did you ___ the blue bag?', 'bring', 'brought']
    ],
    gram_s2_z1_pronoun_case: [
      ['Choose the pronoun that belongs with “to.”', 'The coach handed the map to Nina and ___.', 'me', 'I'],
      ['Choose the pronoun that can do the action.', '___ and Max built the ramp.', 'She', 'Her'],
      ['Which pronoun takes the place of “the runners”?', 'The runners arrived early. We greeted ___ at the gate.', 'them', 'they']
    ],
    gram_s2_z1_apostrophe_hyphen: [
      ['The bike belongs to one girl. Which form shows that?', 'The ___ bike was painted red.', 'girl’s', 'girls’'],
      ['Which phrase joins two words to describe the trip?', 'We took a ___ trip.', 'two-day', 'two day'],
      ['The room belongs to several teachers. Choose the right form.', 'Meet us in the ___ room.', 'teachers’', 'teacher’s']
    ],
    gram_s2_z1_clause_foundations: [
      ['Which words give the subject and a working verb?', 'Look for who or what did something.', 'The tiny kite lifted.', 'The tiny kite in the air.'],
      ['Which clause still needs another thought?', 'Read each part by itself.', 'Because the ice melted', 'The ice melted'],
      ['Which words tell what the subject did?', 'Two foxes crossed the field.', 'crossed the field', 'Two foxes']
    ],

    gram_z2_bbs: [
      ['Which word introduces a reason?', 'We moved inside ___ lightning flashed.', 'because', 'so'],
      ['Which word introduces a result?', 'The tank was empty, ___ we filled it.', 'so', 'but'],
      ['Show the contrast between the forecast and the day.', 'The forecast promised rain, ___ the sky stayed clear.', 'but', 'so']
    ],
    gram_z2_subord: [
      ['Which opening shows that the rain came first?', '___ the rain stopped, the race began.', 'After', 'Before'],
      ['Which joining word introduces a condition?', 'The printer will work ___ you plug it in.', 'if', 'although'],
      ['Choose the punctuation after the opening clause.', 'While we waited ___ we played cards.', 'A comma', 'A period']
    ],
    gram_z2_pronouns: [
      ['Which pronoun points back to both brothers?', 'The brothers realized ___ had missed the bus.', 'they', 'he'],
      ['Make it clear that Joel won.', 'Kai told Joel that he had won.', 'Kai congratulated Joel on winning.', 'He told him he had won.'],
      ['Which relative pronoun refers to a person?', 'We thanked the ranger ___ found the trail.', 'who', 'which']
    ],
    gram_z2_commas: [
      ['Which sentence sets off the extra information?', 'Mira has one brother. His name is Ben.', 'Her brother, Ben, called.', 'Her brother, Ben called.'],
      ['Which phrase uses a comma between two equal descriptions?', 'The road was long and winding.', 'a long, winding road', 'a long winding, road'],
      ['Where does the comma go between these complete thoughts?', 'The path was steep. The view was worth it.', 'The path was steep, but the view was worth it.', 'The path was steep but, the view was worth it.']
    ],
    gram_s2_z2_compound_complex: [
      ['Which ending adds a second complete thought?', 'Although the sky was gray, the wind was calm, and ___', 'the ferry sailed.', 'the departing ferry.'],
      ['Choose the sentence with one dependent clause and two independent clauses.', 'Look for two thoughts that could each stand alone.', 'When I woke, it was light, but everyone was asleep.', 'When I woke, everyone was asleep.'],
      ['Which revision joins the last two thoughts without a comma splice?', 'If it snows, I will shovel. Jo will salt the steps.', 'If it snows, I will shovel, and Jo will salt the steps.', 'If it snows, I will shovel, Jo will salt the steps.']
    ],
    gram_s2_z2_colon_dash: [
      ['Choose a complete lead-in for the list.', '___: a pen, a ruler, and a map.', 'I packed three tools', 'I packed'],
      ['Set off the interruption on both sides.', 'The van was late. It was our only ride.', 'The van—our only ride—was late.', 'The van—our only ride was late.'],
      ['Which mark introduces an emphatic final reveal?', 'Only one animal escaped the flood ___ a tiny mouse.', 'An em dash', 'A semicolon']
    ],
    gram_s2_z2_participial: [
      ['Put the person doing the action first after the comma.', 'Carrying two crates, ___', 'I opened the gate with my foot.', 'the gate swung open.'],
      ['Which subject can the first words describe?', 'Built from recycled wood, ___', 'the bench seats three.', 'the students like the bench.'],
      ['Which phrase renames the guide?', 'Our guide, a local biologist, spotted an otter.', 'a local biologist', 'spotted an otter']
    ],
    gram_s2_z2_active_concise: [
      ['Make the actor the subject.', 'The final route was chosen by the crew.', 'The crew chose the final route.', 'The final route was picked by the crew.'],
      ['Choose one direct verb without changing the action.', 'The board made a decision to wait.', 'The board decided to wait.', 'The board made a plan to wait.'],
      ['Keep the meaning in fewer words.', 'Due to the fact that the road was icy, the bus stopped.', 'Because the road was icy, the bus stopped.', 'Before the road was icy, the bus stopped.']
    ],

    gram_z3_combining: [
      ['Combine the facts without implying a cause.', 'Tidepool is a marine lab. It opens in June.', 'Tidepool, a marine lab, opens in June.', 'Tidepool opens in June because it is a marine lab.'],
      ['Express the purpose in the fewest words.', 'The team tested a second sample ___ confirm the finding.', 'to', 'in order to'],
      ['Combine the facts and preserve who won.', 'Ana designed the pump. The pump won an award.', 'The pump Ana designed won an award.', 'Ana won an award and designed the pump.']
    ],
    gram_z3_modifiers: [
      ['Which subject belongs next to the opening phrase?', 'Reviewing the survey results, ___', 'the team found two errors.', 'two errors appeared.'],
      ['Make it clear that the count was close to ten.', 'The team nearly collected ten samples.', 'The team collected nearly ten samples.', 'The team nearly began to collect ten samples.'],
      ['Show that the student used the telescope.', 'The student saw a comet with a telescope.', 'Using a telescope, the student saw a comet.', 'The student saw a comet that carried a telescope.']
    ],
    gram_z3_parallel: [
      ['Balance the three items in the list.', 'The role involves planning, testing, and ___.', 'reporting results', 'to report results'],
      ['Keep both parts of “either … or” in the same form.', 'The team will either revise the model or ___.', 'repeat the trial', 'a repeat of the trial'],
      ['Match the first activity with another activity.', 'Cycling uphill takes more effort than ___.', 'coasting downhill', 'a downhill road']
    ],
    gram_z3_punct_voice: [
      ['Which mark joins two closely related complete thoughts here?', 'Demand rose ___ however, supply fell.', 'A semicolon', 'A comma'],
      ['Choose the sentence that names the actor and uses active voice.', 'A panel reviewed six proposals.', 'The panel evaluated six proposals.', 'Six proposals were evaluated.'],
      ['Which mark introduces the promised explanation?', 'The test exposed one weakness ___ the seal leaked.', 'A colon', 'An apostrophe']
    ],
    gram_s2_z3_elliptical: [
      ['Compare one rate with another rate.', 'The island’s growth rate exceeded ___.', 'that of the mainland', 'the mainland'],
      ['Supply the words left out of the comparison.', 'Ren measured more samples than Kai did.', 'than Kai measured', 'than Ren measured Kai'],
      ['Keep the comparison between two sets of records.', 'The old records are less complete than ___ in this archive.', 'those', 'that']
    ],
    gram_s2_z3_register_tone: [
      ['Which finding does the sample support?', 'In a survey of 20 riders, 12 preferred the new route.', 'Most riders in this sample preferred the new route.', 'The new route is a hit with everyone.'],
      ['Choose the precise wording for a field report.', 'The water level rose from 2 meters to 3 meters.', 'The water level rose by 1 meter.', 'The water level went way up.'],
      ['Report an association without claiming a cause.', 'Students who used the library more often also read more books.', 'Library use was associated with more reading.', 'More library visits caused every student to read more.']
    ],
    gram_s2_z3_coherence: [
      ['Which transition connects the unexpected result?', 'Fewer people attended. ___, donations increased.', 'Nevertheless', 'For that reason'],
      ['Which phrase names the previous change precisely?', 'The council delayed the vote by a month. ___ gave residents time to comment.', 'This delay', 'This comment'],
      ['Which sentence bridges the observation and the solution?', 'Puddles formed by the door. ___ The crew installed a wider drain.', 'The narrow drain could not carry the runoff.', 'The door was painted green last year.']
    ],
    gram_s2_z3_rhetorical_editing: [
      ['Choose the ending that concedes the objection and keeps the claim.', 'The new route costs more. It reaches twice as many homes.', 'Although it costs more, the route doubles our reach.', 'Because the route costs more, it reaches twice as many homes.'],
      ['Build a parallel conclusion from both findings.', 'The new filter not only reduced waste but also ___.', 'lowered costs', 'a drop in costs'],
      ['Connect the evidence to the recommendation.', 'Most injuries occurred after dark on unlit sections. ___', 'We recommend lighting those sections first.', 'We recommend repainting the picnic tables first.']
    ],

    gram_elem_complete: [
      ['Which group of words is a complete sentence?', 'Check for both a naming part and a telling part.', 'The brown puppy chased the red ball.', 'Chased the red ball across the yard.'],
      ['Which line tells a complete thought?', 'Read each choice aloud to hear if anything is missing.', 'Maya watered the bean sprouts.', 'Near the sunny classroom window.'],
      ['Choose the ending that makes a complete sentence.', 'The yellow school bus ___', 'stopped beside the crosswalk.', 'along the quiet maple street.']
    ],
    gram_elem_parts_action: [
      ['Which word describes the noun “blanket”?', 'Sam folded the ___ blanket.', 'soft', 'softly'],
      ['Which word tells HOW the turtle walked?', 'The box turtle walked ___ across the trail.', 'slowly', 'slow'],
      ['Which word names the action in this sentence?', 'Two robins built a small nest.', 'built', 'small']
    ],
    gram_elem_compound: [
      ['Which joining word connects two matching ideas?', 'Leo packed a notebook, ___ Ava brought colored pencils.', 'and', 'but'],
      ['Which joining word shows a contrast between the two thoughts?', 'The trail looked muddy, ___ our boots stayed dry.', 'but', 'so'],
      ['Which joining word introduces a result?', 'The water pitcher was empty, ___ Noah refilled it.', 'so', 'or']
    ],
    gram_elem_subord: [
      ['Which word tells WHY the class went indoors?', 'We went inside ___ thunder rumbled overhead.', 'because', 'if'],
      ['Which opening word tells WHEN the seeds sprouted?', '___ warm rain fell, green shoots pushed through the soil.', 'After', 'Unless'],
      ['Which sentence puts a comma after the opening clause?', 'When the whistle blew. Everyone lined up.', 'When the whistle blew, everyone lined up.', 'When the whistle blew everyone, lined up.']
    ],
    gram_elem_dialogue: [
      ['Which sentence puts quotation marks around the spoken words?', 'Rosa asked where the compass was.', 'Rosa asked, “Where is the compass?”', '“Rosa asked,” Where is the compass?'],
      ['The backpack belongs to one student, Eli. Which form shows ownership?', 'We found ___ blue backpack by the bench.', 'Eli’s', 'Elis'],
      ['Which contraction joins “do” and “not” with an apostrophe in the right spot?', 'Please ___ step on the new seedlings.', 'don’t', 'do’nt']
    ],
    gram_elem_tense_agree: [
      ['Which verb agrees with the singular subject “squirrel”?', 'The gray squirrel ___ acorns under the oak.', 'hides', 'hide'],
      ['Keep both actions in the past.', 'Yesterday we raked the path and ___ the garden bed.', 'weeded', 'weed'],
      ['Which verb agrees with the plural subject “lanterns”?', 'Bright paper lanterns ___ along the porch rail.', 'glow', 'glows']
    ],
    gram_elem_editing_polish: [
      ['Which sentence fixes the run-on cleanly?', 'The bell rang we stacked our books.', 'The bell rang, and we stacked our books.', 'The bell rang, we stacked our books.'],
      ['Which sentence uses capital letters and end punctuation correctly?', 'Check the start, proper noun, and ending mark.', 'On Friday, Omar visited the harbor.', 'on friday, omar visited the harbor'],
      ['Which revision removes the repeated word cleanly?', 'The little creek ran down the hill slowly and slowly.', 'The little creek ran slowly down the hill.', 'The little creek ran down and down slowly.']
    ]
  };

  // Each prompt below can also be read by a partner. The initial/final
  // letter needed to complete a word is never printed in the blank.
  var LETTER_EXAMPLES = {
    a: ['ant', 'An _nt can carry a leaf.', 'e'],
    b: ['bed', 'I sleep in my _ed.', 'r'],
    c: ['cup', 'I sip from a _up.', 'p'],
    d: ['dig', 'Use a shovel to _ig.', 'p'],
    e: ['elf', 'The _lf has pointy ears.', 'i'],
    f: ['fin', 'A fish has a _in.', 'p'],
    g: ['gum', 'I chew a stick of _um.', 's'],
    h: ['hop', 'A frog can _op.', 'm'],
    i: ['ink', 'The pen is out of _nk.', 'a'],
    j: ['jet', 'A _et flies high.', 'p'],
    k: ['kid', 'A baby goat is a _id.', 'l'],
    l: ['lip', 'I bit my _ip.', 's'],
    m: ['mat', 'Wipe your feet on the _at.', 'r'],
    n: ['nut', 'A squirrel ate a _ut.', 'h'],
    o: ['ox', 'An _x can pull a cart.', 'i'],
    p: ['pig', 'A _ig rolls in mud.', 'd'],
    q: ['queen', 'The _ueen wore a crown.', 'w'],
    r: ['run', 'My legs move fast when I _un.', 's'],
    s: ['sit', 'I _it on a chair.', 'h'],
    t: ['ten', 'I have _en fingers.', 'h'],
    u: ['up', 'A balloon floats _p.', 'o'],
    v: ['vet', 'A _et can help a sick dog.', 'p'],
    w: ['wet', 'Rain makes my coat _et.', 's'],
    x: ['fox', 'A red fo_ has a bushy tail.', 'g'],
    y: ['yes', 'Nod your head to say _es.', 'j'],
    z: ['zoo', 'We saw lions at the _oo.', 'm']
  };

  var SOUND_CHECKS = {
    pa_rhyme_cat: ['Which word rhymes with SUN?', 'sun', 'run', 'sit'],
    pa_rhyme_bug: ['Which word rhymes with MAP?', 'map', 'cap', 'mat'],
    pa_rhyme_hop: ['Which word rhymes with PIG?', 'pig', 'dig', 'pin'],
    pa_rhyme_pen: ['Which word rhymes with FOX?', 'fox', 'box', 'fin'],
    pa_rhyme_fin: ['Which word rhymes with HUG?', 'hug', 'rug', 'hip'],
    pa_rhyme_log: ['Which word rhymes with BED?', 'bed', 'red', 'bag'],
    pa_init_sun: ['Which word starts like SAND?', 'sand', 'seal', 'hand'],
    pa_init_map: ['Which word starts like MOP?', 'mop', 'moon', 'top'],
    pa_init_fish: ['Which word starts like FAN?', 'fan', 'feet', 'pan'],
    pa_init_dog: ['Which word starts like DOOR?', 'door', 'dish', 'floor'],
    pa_init_bat: ['Which word starts like BALL?', 'ball', 'bus', 'tall'],
    pa_init_top: ['Which word starts like TIP?', 'tip', 'tent', 'lip'],
    pa_syl_apple: ['Clap the beats in BOOK.', 'book', '1 beat', '2 beats'],
    pa_syl_sun: ['Clap the beats in PUPPY.', 'puppy', '2 beats', '1 beat'],
    pa_syl_banana: ['Clap the beats in RAINBOW.', 'rainbow', '2 beats', '3 beats'],
    pa_syl_rabbit: ['Clap the beats in BUTTERFLY.', 'butterfly', '3 beats', '2 beats'],
    pa_blend_sat: ['Blend the two parts.', '/h/ + /ot/', 'hot', 'hat'],
    pa_blend_pig: ['Blend the two parts.', '/b/ + /ag/', 'bag', 'big'],
    s2_blend_map: ['Blend these three sounds.', '/l/ + /i/ + /p/', 'lip', 'lap'],
    s2_blend_sit: ['Blend these three sounds.', '/t/ + /a/ + /p/', 'tap', 'tip'],
    s2_blend_dog: ['Blend these three sounds.', '/h/ + /u/ + /g/', 'hug', 'hog'],
    s2_blend_sun: ['Blend these three sounds.', '/r/ + /e/ + /d/', 'red', 'rid'],
    s2_blend_bed: ['Blend these three sounds.', '/m/ + /u/ + /d/', 'mud', 'mad'],
    s2_blend_fin: ['Blend these three sounds.', '/p/ + /a/ + /n/', 'pan', 'pin'],
    s2_blend_cup: ['Blend these three sounds.', '/t/ + /o/ + /p/', 'top', 'tap'],
    s2_blend_net: ['Blend these three sounds.', '/l/ + /o/ + /g/', 'log', 'lag'],
    s2_end_bus: ['What is the last sound in HAT?', 'hat', '/t/', '/h/'],
    s2_end_ham: ['What is the last sound in DOG?', 'dog', '/g/', '/d/'],
    s2_end_lid: ['What is the last sound in FIN?', 'fin', '/n/', '/f/'],
    s2_end_rug: ['What is the last sound in JAM?', 'jam', '/m/', '/j/'],
    s2_mid_cat: ['What vowel sound is in the middle of SUN?', 'sun', 'short /u/', 'short /a/'],
    s2_mid_pig: ['What vowel sound is in the middle of BED?', 'bed', 'short /e/', 'short /i/'],
    s2_mid_pot: ['What vowel sound is in the middle of MAT?', 'mat', 'short /a/', 'short /o/'],
    s2_mid_tub: ['What vowel sound is in the middle of SIT?', 'sit', 'short /i/', 'short /u/']
  };

  // A new word with the same pattern, a short sentence and a plausible error.
  var SPELLING_CHECKS = {
    sun: ['rug', 'Wipe your feet on the ___.', 'rag'],
    map: ['fan', 'A ___ blows cool air.', 'fin'],
    pig: ['lip', 'I bit my ___.', 'lap'],
    bed: ['hen', 'A ___ laid an egg.', 'hin'],
    hop: ['pot', 'Soup is in the ___.', 'put'],
    cup: ['mud', 'The pig rolled in the ___.', 'mad'],
    ship: ['shop', 'We buy milk at the ___.', 'sop'],
    chat: ['chin', 'My ___ is below my mouth.', 'shin'],
    thin: ['thick', 'The soup was ___ and creamy.', 'tick'],
    duck: ['rock', 'I found a smooth ___ by the lake.', 'rok'],
    frog: ['fret', 'Do not ___ or worry about the test.', 'fet'],
    clap: ['club', 'We joined a book ___.', 'cub'],
    spin: ['spot', 'The dog has a brown ___.', 'pot'],
    stop: ['stem', 'The leaf grows on a ___.', 'sem'],
    cake: ['gate', 'Please close the ___.', 'gat'],
    kite: ['like', 'I ___ to sing.', 'lik'],
    home: ['rope', 'We pulled on the ___.', 'rop'],
    flute: ['plume', 'A long ___ waved on the bird’s head.', 'plum'],
    rain: ['tail', 'The dog wagged its ___.', 'tayl'],
    play: ['stay', 'Please ___ with us.', 'stai'],
    boat: ['coat', 'Zip your ___.', 'cot'],
    seed: ['feet', 'My shoes fit my ___.', 'fet'],
    star: ['park', 'We ran to the ___.', 'pak'],
    fork: ['corn', 'We ate ___ on the cob.', 'con'],
    coin: ['soil', 'Seeds grow in the ___.', 'soyl'],
    sunset: ['backpack', 'My books are in my ___.', 'backpak'],
    basket: ['picnic', 'We packed a ___ lunch.', 'picik'],
    table: ['cable', 'A long ___ connects the speakers.', 'cabl'],
    replay: ['reopen', 'They will ___ the store after lunch.', 'reopin'],
    helpful: ['careful', 'Be ___ on the wet steps.', 'carefull'],
    // Expanded Steps 7-16 dictation fresh transfer checks
    steam: ['leaf', 'A maple ___ floated on the pond.', 'leef'],
    coast: ['roast', 'We smelled the ___ cooking in the oven.', 'rowst'],
    tray: ['gray', 'A ___ fog settled over the harbor.', 'grai'],
    storm: ['torch', 'The guide held up a bright ___.', 'tarch'],
    chart: ['spark', 'One small ___ lit the camp stove.', 'spork'],
    cloud: ['shout', 'We heard a cheerful ___ from shore.', 'showt'],
    fern: ['herd', 'A ___ of deer crossed the meadow.', 'hard'],
    lantern: ['pattern', 'Notice the repeating tile ___.', 'patten'],
    garden: ['market', 'Fresh apples filled the farm ___.', 'markit'],
    maple: ['staple', 'Use a metal ___ to bind the pages.', 'stapel'],
    harbor: ['parlor', 'Guests waited in the quiet ___.', 'parler'],
    preview: ['preheat', 'Remember to ___ the oven first.', 'proheat'],
    unfair: ['unkind', 'She apologized for the ___ remark.', 'inkind'],
    careless: ['hopeless', 'The puzzle looked ___ until we sketched it.', 'hopless'],
    rebuild: ['recheck', 'Please ___ the totals before sending.', 'uncheck'],
    thankful: ['graceful', 'A ___ heron glided above the marsh.', 'gracefull'],
    reconstruct: ['rediscover', 'Divers helped ___ the sunken hull.', 'rediskover'],
    disrupt: ['erupt', 'Ash rose before the volcano could ___.', 'erapt'],
    transport: ['export', 'Local farms ___ blueberries each fall.', 'expart'],
    predict: ['verdict', 'The jury announced a unanimous ___.', 'verdit'],
    extract: ['attract', 'Bright blossoms ___ native bees.', 'atract'],
    illegible: ['illogical', 'That rushed argument seemed ___.', 'inlogical'],
    inscribe: ['describe', 'Can you ___ the cliff layers clearly?', 'describ'],
    transmit: ['submit', 'Remember to ___ your lab log by Friday.', 'submitt'],
    biography: ['autobiography', 'He wrote an ___ about growing up at sea.', 'autobiografy'],
    geology: ['biology', 'Her favorite lab course was marine ___.', 'biologey'],
    chronicle: ['chronology', 'Check the ___ of events on the timeline.', 'cronology'],
    thermometer: ['barometer', 'The wall ___ fell ahead of the storm.', 'barameter'],
    hydrology: ['hydrant', 'Keep snow cleared around the corner ___.', 'hidrant'],
    autograph: ['paragraph', 'Revise the opening ___ for clarity.', 'paragraf'],
    democracy: ['diplomacy', 'Quiet ___ resolved the boundary dispute.', 'diplomasy'],
    telescope: ['periscope', 'The submarine crew raised its ___.', 'perascope'],
    contradict: ['dictate', 'Clear notes help ___ an accurate summary.', 'diktate'],
    microscope: ['stethoscope', 'The nurse listened through a ___.', 'stethascope'],
    collaborate: ['collect', 'Volunteers ___ water samples at dawn.', 'colect'],
    synthesis: ['hypothesis', 'Every trial tests a clear ___.', 'hypothessis'],
    implication: ['application', 'Submit the scholarship ___ before May.', 'aplication'],
    corroborate: ['correspond', 'These dates ___ to the town ledger.', 'corespond']
  };

  var CLOZE_CHECKS = {
    pan: ['We sat on a soft ___.', 'mat', 'met'],
    shell: ['The dog can ___ its paw.', 'shake', 'shade'],
    plant: ['This rose is about to ___.', 'bloom', 'broom'],
    glide: ['We can ___ down the hill.', 'slide', 'slice'],
    coast: ['The sailboat stayed near the ___.', 'shore', 'share'],
    bridge: ['We stopped at the ___ of the cliff.', 'edge', 'age'],
    predict: ['This clip gives a first look at a movie that has yet to open. It is a ___.', 'preview', 'review'],
    rebuild: ['The lid came loose, so I had to ___ it.', 'reattach', 'detach'],
    evidence: ['Use a fact from the article to ___ the claim.', 'support', 'supply'],
    contrast: ['To show how two cities are alike, describe their ___.', 'similarities', 'differences']
  };

  // Each slash marks a natural group of words. A second version splits a
  // phrase in the middle, keeping the letters and word order identical.
  var PHRASE_CHECKS = [
    ['My dog / can run.', 'My / dog can run.'],
    ['The red hen / sat down.', 'The red / hen sat down.'],
    ['A big fish / swam past.', 'A big / fish swam past.'],
    ['The thin shell / fell off.', 'The thin / shell fell off.'],
    ['The green frog / jumped in.', 'The green / frog jumped in.'],
    ['At the pond, / I saw a duck.', 'At the / pond, I saw a duck.'],
    ['Before the game, / we ate a snack.', 'Before the / game, we ate a snack.'],
    ['Five white kites / rose up high.', 'Five white / kites rose up high.'],
    ['After the rain, / the sun came out.', 'After the / rain, the sun came out.'],
    ['Two small boats / crossed the lake.', 'Two small / boats crossed the lake.'],
    ['While the storm raged, / we stayed indoors.', 'While the / storm raged, we stayed indoors.'],
    ['Our noisy crowd / cheered for the team.', 'Our noisy / crowd cheered for the team.'],
    ['At the end of the picnic, / we packed up.', 'At the end of the / picnic, we packed up.'],
    ['The wooden basket / held three apples.', 'The wooden / basket held three apples.'],
    ['When the river flooded, / the town closed the bridge.', 'When the / river flooded, the town closed the bridge.'],
    ['The weather station / recorded the temperature.', 'The weather / station recorded the temperature.']
  ];

  var CLAUSE_CHECKS = {
    cl11_1: ['Show contrast with a dependent opening.', 'The sun was bright. The air was cold.', 'Although the sun was bright, the air was cold.', 'Because the sun was bright, the air was cold.'],
    cl11_2: ['Choose a reason that supports the result.', 'The dark wall felt warm ___', 'because it absorbed sunlight.', 'because its bricks came in boxes.'],
    cl11_3: ['Use a prefix to say the team will do the work again.', 'The first count was wrong, so the team will ___ the votes.', 'recount', 'discount'],
    cl12_1: ['Keep the verb in agreement with the subject.', 'The color of the leaves ___ each fall.', 'changes', 'change'],
    cl12_2: ['Which punctuation joins these sentences with a transition?', 'The hill was steep. The climb was brief.', 'The hill was steep; however, the climb was brief.', 'The hill was steep, however, the climb was brief.'],
    cl12_3: ['Choose the claim the measurement supports.', 'An insulated box kept ice solid for two hours longer than a plain box.', 'The insulation delayed melting in this test.', 'Ice never melts in insulated boxes.'],
    cl13_1: ['Name the person who performed the action.', 'Examining the tracks, ___', 'the guide identified a fox.', 'the fox tracks became clear.'],
    cl13_2: ['Use the root “chron” to describe the order.', 'The photos are in chronological order.', 'They are arranged from earliest to latest.', 'They are arranged by their subjects’ names.'],
    cl13_3: ['Which version emphasizes the difference?', 'Copper conducts electricity. Rubber insulates.', 'Copper conducts electricity, whereas rubber insulates.', 'Copper conducts electricity because rubber insulates.'],
    cl14_1: ['Keep the list parallel.', 'The lab requires students to measure, record, and ___ the data.', 'analyze', 'an analysis of'],
    cl14_2: ['Show that the outcome was unexpected.', 'The lab had fewer volunteers. ___, it finished ahead of schedule.', 'Even so', 'For that reason'],
    cl14_3: ['Choose a clause that explains the observation.', 'The sound faded faster in the carpeted room ___', 'because the carpet absorbed sound.', 'although the walls were white.'],
    cl15_1: ['Connect both observations without reversing cause and effect.', 'A leak reduced the pressure. The flow slowed.', 'The drop in pressure slowed the flow.', 'The slow flow caused the original leak.'],
    cl15_2: ['Which observation corroborates the first reading?', 'A sensor recorded a sudden temperature drop.', 'A separate thermometer showed the same drop.', 'A second sensor stopped reporting that day.'],
    cl15_3: ['Which revision preserves the trade-off?', 'The panel lasts longer. It also costs more.', 'The longer service life comes at a higher price.', 'The panel will always be cheaper overall.'],
    cl16_1: ['Which opening can introduce the list with a colon?', '___: cost, reliability, and access.', 'The team examined three factors', 'The three factors included'],
    cl16_2: ['Use both sources without overstating them.', 'Traffic counts fell downtown. Surveys showed a rise in cycling.', 'Downtown traffic fell as reported cycling increased.', 'Cycling caused all drivers to leave downtown.'],
    cl16_3: ['Choose a conclusion with an appropriate limit.', 'One class tried the app for a week and scored higher on Friday.', 'Scores rose during this short trial in one class.', 'The app guarantees long-term gains in every class.'],
    // Expanded Steps 11-16 clause assembly fresh transfer checks
    cl11_4: ['Punctuate an opening cause clause accurately.', 'Because frost coated the bridge ___', ', drivers slowed down early.', 'drivers, slowed down early.'],
    cl11_5: ['Punctuate an introductory time clause accurately.', 'Before dawn broke over the bay ___', ', crews checked every buoy line.', 'crews, checked every buoy line.'],
    cl11_6: ['Keep a compound predicate clean without an extra comma.', 'The ferry crosses the channel and ___', 'docks before noon.', ', docks before noon.'],
    cl11_7: ['Frame an opening contrast with While.', 'While wool traps warmth ___', ', linen lets summer breezes pass.', 'linen, lets summer breezes pass.'],
    cl12_4: ['Match the verb to the singular indefinite subject.', 'Each of the river gauges ___ hourly.', 'reports', 'report'],
    cl12_5: ['Join two independent clauses with a causal semicolon transition.', 'The battery charged overnight ___', '; therefore, the sensor ran all day.', ', therefore, the sensor ran all day.'],
    cl12_6: ['Order the ecological mechanism before its result.', 'Deep prairie roots hold loose topsoil ___', 'and limit dust during dry spells.', 'because dust creates deeper roots.'],
    cl12_7: ['Contrast two engineering systems cleanly with Whereas.', 'Whereas gas stoves vent heat indoors ___', ', induction coils warm the pan directly.', 'because induction coils warm the pan directly.'],
    cl13_4: ['Enclose a nonessential appositive with paired commas.', 'Ms. Chen ___ led the water audit.', ', a civil engineer,', ', a civil engineer'],
    cl13_5: ['Place the true actor right after the opening participial phrase.', 'Reviewing the old ferry logs, ___', 'the historian spotted a missing month.', 'a missing month appeared on the page.'],
    cl13_6: ['Punctuate a nonessential which clause with paired commas.', 'The stone pier ___ shelters calm kayaks.', ', which dates to 1898,', 'which dates to 1898,'],
    cl13_7: ['Attach a policy condition with provided that.', 'Students may borrow lab cameras ___', 'provided that they sign the checkout sheet.', 'provided that, signing the checkout sheet.'],
    cl14_4: ['Concede a concern before answering it with evidence.', 'Although compost bins take space, ___', 'weekly weigh-ins cut school trash by a third.', 'school trash never existed before bins arrived.'],
    cl14_5: ['Keep every verb in a parallel checklist in the same form.', 'Good editors check dates, verify names, and ___', 'confirm direct quotes.', 'confirming direct quotes.'],
    cl14_6: ['Use a semicolon and conversely to pivot between views.', 'Express routes skip small stops ___', '; conversely, local buses serve every block.', ', conversely local buses serve every block.'],
    cl14_7: ['Follow an attribution opener directly with the finding.', 'According to the 2024 Trail Count, ___', 'weekend foot traffic rose twelve percent.', 'it says weekend foot traffic rose twelve percent.'],
    cl15_4: ['Choose an active analytical verb showing contrast.', 'The essay ___ bustling market scenes with quiet winter letters.', 'juxtaposes', 'is having'],
    cl15_5: ['Close an em-dash interruption with a matching em-dash.', 'One brass bell — ___ — signaled the noon shift.', 'rung from the cedar tower', 'rung from the cedar tower,'],
    cl15_6: ['Build a second reinforcing layer with moreover.', 'The speaker cites parish ledgers ___', '; moreover, she compares them with ship manifests.', ', moreover she compares them with ship manifests.'],
    cl15_7: ['Explain a connotation shift clearly.', 'Calling the plan bold rather than reckless ___', 'highlights courage instead of carelessness.', 'proves both words share identical attitudes.'],
    cl16_4: ['Show how a second source qualifies a broad trend.', 'Study A shows rising library e-book loans; ___', 'however, Study B notes rural broadband gaps.', 'therefore, printed books disappeared everywhere.'],
    cl16_5: ['Integrate a short-term step with a long-term strategy.', 'Taken together, both reports suggest ___', 'patching leaks now while replacing old mains over five years.', 'ignoring leaks because mains are already underground.'],
    cl16_6: ['Complete an independent clause before a synthesis colon.', '___: simple signs work best when paired with spoken cues.', 'Both transit studies share one principle', 'Both transit studies share'],
    cl16_7: ['Mirror scope across both halves of a Whereas contrast.', 'Whereas Survey 1 polled commuters in July, ___', 'Survey 2 tracked winter riders in January.', 'winter riders in January were also outside.']
  };

  function variant(rows, it) {
    if (!Array.isArray(rows) || !rows.length) return null;
    var seed = String(it.id);
    var hash = Number(it.step) || 0;
    for (var i = 0; i < seed.length; i++) hash = (Math.imul(31, hash) + seed.charCodeAt(i)) >>> 0;
    var original = it.choices && it.choices[it.answer];
    for (var n = 0; n < rows.length; n++) {
      var row = rows[(hash + n) % rows.length];
      if (row[2] !== original && row[1] !== it.stimulus) return row;
    }
    return rows[hash % rows.length];
  }

  function prepare(it) {
    if (!it || !it.microLesson || it.microLesson.fresh) return it;
    var row;
    var audioWord = '';
    var word = String(it.targetWord || '').toLowerCase();
    var entry;
    switch (it.source) {
      case 'deep_vocab':
        entry = WORD_CONTEXTS[word];
        if (Array.isArray(entry)) row = [entry[0], 'Use the meaning of “' + word + '.”', entry[1], entry[2]];
        break;
      case 'grammar_bank':
        row = variant(GRAMMAR_CHECKS[String(it.skillCode).replace(/^syntax_(?:edit_)?/, '')], it);
        break;
      case 'comp_passages':
        row = variant(TEXT_CHECKS[it.skillCode], it);
        break;
      case 'deep_audio_first':
        entry = LETTER_EXAMPLES[it.letterKey];
        if (Array.isArray(entry)) {
          row = ['Hear the new word. Which letter is missing?', entry[1], it.letterKey, entry[2]];
          audioWord = entry[0];
        } else {
          row = SOUND_CHECKS[it.id];
          if (row && /^[a-z]+$/.test(row[1])) audioWord = row[1];
        }
        break;
      case 'dictation_orthographic':
        entry = SPELLING_CHECKS[word];
        if (Array.isArray(entry)) {
          row = ['Listen to the new word. Which spelling fits?', entry[1], entry[0], entry[2]];
          audioWord = entry[0];
        }
        break;
      case 'deep_tactile':
        if (it.id === 'tac_s1_box_at') row = ['Which two sounds spell IN?', 'Say “in” slowly.', '[i] [n]', '[n] [i]'];
        entry = CLOZE_CHECKS[word];
        if (it.itemType === 'sentence_cloze' && Array.isArray(entry)) row = ['Which word fits the new sentence?', entry[0], entry[1], entry[2]];
        break;
      case 'expanded_phrase_fluency':
        entry = PHRASE_CHECKS[(it.step - 3) * 2 + (/_2$/.test(it.id) ? 1 : 0)];
        if (entry) row = ['Where would you pause to keep the words in groups?', entry[0].replace(' / ', ' '), entry[0], entry[1]];
        break;
      case 'powerup_clause_assemble':
        row = CLAUSE_CHECKS[it.id];
        break;
    }
    if (!Array.isArray(row)) return it;
    return Object.assign({}, it, { microLesson: Object.assign({}, it.microLesson, {
      checkPrompt: row[0], checkStimulus: row[1], checkAudioWord: audioWord,
      checkChoices: [row[2], row[3]], checkAnswer: 0, fresh: true
    }) });
  }

  var api = { prepare: prepare };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root) root.AlloPathwayChecks = api;
})(typeof window !== 'undefined' ? window : null);
