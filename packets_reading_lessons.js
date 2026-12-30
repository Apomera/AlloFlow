// Original short lessons. Keep scripts, model answers and later forms on the teacher's device.
// No learner data, mutable state, external dependencies or answer-key downloads.
(function (root, factory) {
  'use strict';
  var api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root) root.AlloReadingLessons = api;
})(typeof window !== 'undefined' ? window : globalThis, function () {
  'use strict';
  var VERSION = 'reading-cycle/3.1';
  var PREVIOUS = 'reading-cycle/3';
  var PRIOR = 'reading-cycle/2';
  var phases = ['entry', 'model', 'apply', 'later', 'spare'];
  var phaseNames = { entry: 'Starting sample', model: 'Learn together', apply: 'Your turn', later: 'New text next week', spare: 'Another sample' };
  var strands = ['word', 'sentence', 'meaning'];
  var labels = { word: 'Word reading and spelling', sentence: 'Sentences', meaning: 'Reading for meaning' };
  var levels = { sound: 'Sound and spelling', bridge: 'Bridge', builder: 'Builder', advanced: 'Stretch' };
  var topics = ['Fair tests', 'Neighborhood access', 'Heat and energy', 'Local history'];
  var skillNames = {
    word: { sound: 'Distinguish sh and ch', bridge: 'Divide and blend closed syllables', builder: 'Read a prefix and base', advanced: 'Read a base with -ion' },
    sentence: { bridge: 'Explain a cause with because', builder: 'Connect a contrast with although', advanced: 'Edit a contrast with however' },
    meaning: { bridge: 'Locate a specific detail', builder: 'Support an inference with two clues', advanced: 'Evaluate a claim across two accounts' }
  };
  // A passage is followed by a second source for stretch work, three question/key
  // pairs, and three clauses for the sentence task (finding, action, reason).
  function textSet(title, passage, other, detail, fact, inference, link, claim, critique, finding, action, reason) {
    return { title: title, passage: passage, other: other,
      questions: { bridge: detail, builder: inference, advanced: claim },
      keys: { bridge: fact, builder: link, advanced: critique }, finding: finding, action: action, reason: reason };
  }
  var boatSetup = 'Two teams raced paper boats across a tank. Both fans ran at the same speed. The fan behind the blue boat was a hand’s width away. The fan behind the red boat was across the room. ';
  var texts = [
    [
      textSet('The test track',
        'A toy car rolled farther on wood than on tile. Lee started the car halfway down the ramp on tile. On wood, Lee started it at the top. The team crossed out the results.',
        'A second group used one start line for all runs. Its car traveled the same distance on wood and tile.',
        'Where did Lee start the car on wood?', 'At the top of the ramp.',
        'Why might the team cross out the results?', 'A higher release on wood and a lower release on tile mean the surface was not the only change.',
        'Can the teams claim that wood makes cars roll farther?', 'The first team changed the starting point. The second held it steady and found no difference. Test again from one height.',
        'the car went farther on wood', 'the team rejected the results', 'the start lines differed'),
      textSet('Water after a storm',
        'After the storm, the garden club tested a strip of grass beside the parking lot. The first bucket of water ran across the blacktop in seconds. Water from a second bucket soaked into the grass. Although the grass slowed the water, the club decided to retest the strip. The first bucket had been nearly full. The second was only half full.',
        'The groundskeeper poured one liter onto each surface in dry weather. Water soaked into the grass first. The blacktop still held a puddle.',
        'Which bucket held less water?', 'The second bucket, poured on the grass, was only half full.',
        'What should the club change on its next test? Why?', 'Use equal volumes. The first bucket was nearly full and the second was half full, so amount and surface both differed.',
        'Does the second source settle what happens after a storm?', 'It uses equal volumes and supports the grass observation. Dry ground may absorb water differently after rain. Repeat on wet ground.',
        'the grass slowed the water', 'the club wanted another test', 'the buckets held different amounts'),
      textSet('Paper boats',
        boatSetup + 'Although the blue boat finished first, the teams agreed to rerun the race.',
        'The next team set both fans one meter away. The boats finished side by side in two races. The team used new paper for both boats.',
        'Where was the fan behind the red boat?', 'Across the room.',
        'Why is it hard to tell which boat was better?', 'The blue fan was very close and the red fan was across the room. Equal fan speeds do not ensure equal pushes.',
        'Is the blue design faster? Account for both races.', 'Fan distances differed at first. At equal distances neither design won. New paper is another change. Use the same boats and fan distances in repeated trials.',
        'the blue boat finished first', 'the teams chose to race again', 'one fan was much closer'),
      textSet('The ice trays',
        'An ice cube in a metal tray melted first. The plastic tray sat in the shade. The metal tray sat in the sun. Even after seeing the result, Kai put fresh cubes into both trays.',
        'In a second test, both trays sat in the shade. The cube on metal melted a little sooner. The team recorded just one trial.',
        'Which tray was in the sun?', 'The metal tray.',
        'What should Kai do differently with the fresh cubes?', 'Keep both trays in the same light. Sun on metal and shade on plastic could explain the difference.',
        'Do the two tests prove that metal always melts ice faster?', 'Light differs in the first test. The second compares equal light but only once. Repeat with equal cubes and controlled temperatures.',
        'the metal tray won the first test', 'Kai started over', 'only one tray was in the sun'),
      textSet('The paper towers',
        'One tower stood for a minute. The other fell in ten seconds. The standing tower had a card base. The second rested on a folded towel. Mina would not name a winning design.',
        'A team put both towers on card bases. The first still stood longer. That team kept both towers away from the open window.',
        'What was under the second tower at first?', 'A folded towel.',
        'Why did Mina wait to pick a winner?', 'Card and a folded towel provide different support. The base could affect how long each tower stood.',
        'How does the second test change confidence in the first design?', 'The first test used different supports. The second matched bases and still favored the first tower. Repeat with the same airflow before generalizing.',
        'one tower stood longer', 'Mina delayed the decision', 'the towers stood on different surfaces')
    ],
    [
      textSet('The late stop',
        'The bus schedule listed a stop at six. The last art class ended at six ten. Twelve students walked home in the dark. The driver asked to change the last trip.',
        'Transit staff counted riders for one afternoon before the art program opened. The last bus was nearly empty.',
        'When did art class end?', 'At six ten.',
        'Why did the driver ask to change the trip?', 'Class ended ten minutes after the bus. A dozen students then had to walk in the dark.',
        'Does the transit count show that a later trip is unnecessary?', 'The count predates the program. The current class misses the bus. Count after class ends on several days.',
        'there was a bus at six', 'the driver requested a change', 'class finished later'),
      textSet('A library door',
        'The public library stayed open until eight. The accessible side door still locked at five. After a visitor waited outside, the staff changed that lock’s timer.',
        'The evening desk recorded only two requests for help at the front steps last month. Staff could see the front door but could not see the side entrance.',
        'What time did the side door lock?', 'Five.',
        'How could the timer change help visitors?', 'The library was open until eight but its accessible door closed at five. The new timer can keep the entrance available for the same hours.',
        'Can staff use the desk log to estimate how many visitors were shut out?', 'The desk covered only the front. A visitor waited at a side door staff could not see. Ask visitors and observe both doors.',
        'the library stayed open late', 'some visitors could not enter', 'the accessible door locked at five'),
      textSet('The shaded stop',
        'The town added a bench at the bus stop. At noon it sat in full sun. Riders stood under a tree across the street until the bus arrived. The town moved the bench under a shelter.',
        'On a cool Saturday morning, eight people used the old bench. The town has no count from a hot weekday.',
        'Where did riders wait at noon?', 'Under a tree across the street.',
        'What problem was the move likely meant to solve?', 'The bench was in direct sun. Riders chose shade even across the street. Shelter puts a shaded seat beside the bus.',
        'Does Saturday use show the move was unnecessary?', 'A cool morning differs from a hot noon. The riders’ behavior suggests shade mattered. Compare use at similar temperatures and times.',
        'the town added a bench', 'riders waited across the street', 'the bench was in full sun'),
      textSet('A map at the fair',
        'Volunteers printed large maps of the fair. They posted them only inside the main gate. People entering at the east gate still asked how to find the exhibits. The volunteers made more copies.',
        'A survey at the main gate found that nine out of ten visitors could locate the exhibits. No one collected answers at the east gate.',
        'Where were the first maps posted?', 'Inside the main gate only.',
        'Where should the new copies go? Explain.', 'At the east gate. It had no maps and visitors there asked for directions.',
        'Can the survey describe all visitors?', 'Only main-gate visitors were surveyed and saw maps. East-gate visitors still asked for help. Sample both groups.',
        'the maps were large', 'visitors still needed directions', 'only one gate had maps'),
      textSet('A quiet hour',
        'The museum offered a quiet hour before opening. The lights were low and the music was off. The cleaning crew still ran loud machines in the hall. A guide asked the crew to start later.',
        'A visitor in a closed gallery reported hearing no machines. The hall connects the entrance to every gallery.',
        'What did the guide ask the cleaners to change?', 'The time when they started.',
        'Why change the cleaning schedule?', 'The museum promised a quiet hour and turned off music. Loud machines in the hall could defeat that purpose.',
        'Could the quiet gallery prove the whole visit was quiet?', 'The gallery was closed off. The machines were in a hall everyone used. Check the whole route during the quiet hour.',
        'the music was off', 'the guide requested a schedule change', 'the machines were loud')
    ],
    [
      textSet('The open window',
        'A classroom felt warmer every afternoon. The heater was off. A wide west window had no shade. At three, sunlight fell across the desks. The class tried closing a blind.',
        'A different room on the east side was warm in the morning. Its windows received direct sun before lunch.',
        'Which way did the classroom window face?', 'West.',
        'Why try a blind with the heater off?', 'The room warmed in the afternoon when sunlight hit the desks. A blind might block that heat.',
        'What shared pattern could the class test?', 'Both rooms warmed during direct sunlight at different times. Compare temperatures with blinds open and closed at the same time on similar days.',
        'the heater was off', 'the room grew warm', 'sunlight reached the desks'),
      textSet('The idle screen',
        'The school replaced the computer screens. Each new screen used less energy per hour. The new screens stayed on all night. The monthly energy bill rose. Staff set an automatic sleep time.',
        'The facilities log shows that a new kitchen also opened that month. The school has a single meter for the entire building.',
        'What did staff set for the screens?', 'An automatic sleep time.',
        'How could the screens use more energy in a day?', 'Each hour costs less energy, but the screens ran through the night. Extra hours could offset hourly savings.',
        'Can staff blame the entire bill increase on screens?', 'Longer screen use and a new kitchen both matter. The single meter cannot separate them. Measure the screens on their own.',
        'each screen used less energy per hour', 'the bill went up', 'the screens ran all night'),
      textSet('Two drink bottles',
        'Both bottles held cold water at noon. One had a foam sleeve. By two, the bottle with the sleeve was still cool. The bare bottle was warm. A classmate noticed that the bare bottle was also beside a heater.',
        'A club repeated the test on one shelf away from the heater. Both drinks warmed, but the drink inside the sleeve warmed more slowly.',
        'Which bottle was near the heater?', 'The bottle without a sleeve.',
        'Why might the first test exaggerate the effect of the sleeve?', 'The bare bottle had no sleeve and sat beside a heater. Extra heat might account for some of the difference.',
        'What can you reasonably conclude about sleeves?', 'The first test mixed location with insulation. On the same shelf the sleeve slowed warming but did not stop it. Limit the conclusion to these tests.',
        'the sleeve seemed to work', 'the class questioned the test', 'one bottle was near a heater'),
      textSet('Lights at lunch',
        'New switches turned the hall lights off after ten quiet minutes. At lunch, a delivery cart passed through every five minutes. The lights stayed on until after lunch. Staff changed the delivery route.',
        'The route change cut the time the hall lights stayed on. Lights in the new delivery hall now stayed on longer.',
        'How often did the cart pass at lunch?', 'Every five minutes.',
        'Why did the new switches leave the lights on?', 'The ten-minute wait began again every time the cart passed after only five minutes.',
        'Did the school save energy overall?', 'One hall used less light while another used more. Compare total energy for both halls before and after.',
        'new switches were installed', 'the lights stayed on', 'a cart kept passing the sensors'),
      textSet('A windy roof',
        'A team put a small turbine on a roof. Wind blew hard in the yard. On the roof a tall wall stood between the wind and the blades. The blades barely turned. The team moved the turbine.',
        'A second turbine on a clear roof turned quickly that day. Its blades were twice as long.',
        'What stood in front of the blades?', 'A tall wall.',
        'Why might moving the turbine help?', 'Wind was strong in the yard, but a wall blocked it on the roof. An open spot may let the wind reach the blades.',
        'Does the second turbine show that location alone caused the difference?', 'Both exposure to wind and blade length differed. Try the same turbine in both positions at similar wind speeds.',
        'wind blew hard in the yard', 'the blades barely turned', 'a wall blocked the wind')
    ],
    [
      textSet('The station clock',
        'A guide said the station clock arrived in 1920. A photograph labeled 1918 showed the same clock above the door. An archivist set the guidebook aside and opened the town records.',
        'A receipt dated 1920 lists repairs to the station clock, including new hands. It does not list a new clock.',
        'Which date is written on the photograph?', '1918.',
        'Why did the archivist look for another record?', 'The photo appears to show the clock two years before the guide said it arrived. The dates conflict.',
        'What might the date in the guide actually describe?', 'The photo suggests the clock was present by 1918. The 1920 receipt describes repairs. The guide may confuse repair with installation.',
        'the guide gave a date', 'the archivist searched for another record', 'an earlier photo showed the clock'),
      textSet('The market bell',
        'A newspaper called the market bell a gift from one merchant. A notebook listed coins from thirty stallholders beside a sketch of that bell. The museum paused work on its label.',
        'The foundry recorded one payment from a merchant. A note below the payment says he brought the stallholders’ collection.',
        'How many stallholders were listed?', 'Thirty.',
        'What made the label difficult to write?', 'A newspaper names one donor while the notebook lists many contributions. The museum must distinguish paying from collecting.',
        'Which wording would you use for a new label?', 'Say that stallholders contributed and a merchant delivered their collection. This fits the notebook and foundry account while explaining the single name.',
        'the newspaper named one donor', 'the museum delayed its label', 'a notebook listed many contributors'),
      textSet('A bridge opening',
        'The official program announced that the river bridge would open in May. A letter written in June says the writer still took a ferry because the bridge was closed. An editor left the opening date blank.',
        'A July notice invites residents to a delayed opening. It explains that a flood damaged the approach road in April.',
        'How did the writer cross in June?', 'By ferry.',
        'Why did the editor leave the date blank?', 'The program gives a planned date in May, but the letter reports a closed bridge in June. A plan is not proof of an opening.',
        'Can the editor now print a definite opening date?', 'The July notice supports a delay and explains the problem, but it is an invitation. Find a report written after the opening before stating a date.',
        'the program listed May', 'the editor left the date blank', 'the bridge was closed in June'),
      textSet('Tracks in the square',
        'A caption called the square a place for walkers only. A photograph showed rails crossing the square. A second picture showed a trolley beside the fountain. The class asked when the caption was written.',
        'A town order banned vehicles from the square in 1965. Both pictures were taken in 1940.',
        'What was beside the fountain?', 'A trolley.',
        'Why might the date of the caption matter?', 'The caption describes walkers only, but the rails and trolley suggest vehicles used the square. The facts might refer to different times.',
        'Can the caption and pictures both be accurate?', 'Yes. The 1940 pictures predate the 1965 ban. A caption about the later square could accurately describe a change.',
        'the caption sounded clear', 'the class questioned its date', 'the pictures showed a trolley'),
      textSet('A missing team',
        'The school yearbook claimed that only one team played in the district final. A ticket named two schools. A team photograph showed players wearing two different uniforms. The student editors interviewed a former coach.',
        'The coach remembered a second school lending players after an illness. The ticket was printed before any illness was reported.',
        'What was unusual about the uniforms?', 'The photograph showed two different uniforms.',
        'Why speak to the coach?', 'One team in the yearbook does not fully explain two schools on the ticket and two uniforms in a photo. The coach may explain what changed.',
        'Which explanation fits the sources, and what is still uncertain?', 'The game may have been planned for two teams and changed after illness. The photo and coach fit that story. A roster or match report could verify who played.',
        'the yearbook listed one team', 'the editors asked for more information', 'a ticket named two schools')
    ]
  ];

  // An independent sentence must not supply a detail or the inference
  // from the passage on the same page. The teaching model can be shared.
  // Each row gives a contrast, an outcome and a reason for that outcome.
  var sentenceSets = [
    {
      entry: ['the soup smelled good', 'we set it aside', 'it was too hot to taste'],
      apply: ['the band knew the song', 'the players practiced it again', 'a solo had changed'],
      later: ['the trail looked short', 'we packed extra food', 'the climb would take hours'],
      spare: ['the coat still fit', 'Sam gave it away', 'a neighbor needed it more']
    },
    {
      entry: ['the sky was clear', 'we took raincoats', 'a storm was on the way'],
      apply: ['the score was close', 'the crowd fell silent', 'a player was hurt'],
      later: ['the meal was ready', 'we waited to eat', 'one guest was still on the way'],
      spare: ['the park was nearby', 'the walk took an hour', 'we stopped to draw birds']
    },
    {
      entry: ['the seats were free', 'we missed the play', 'the doors were locked'],
      apply: ['the paint looked dry', 'we left the sign flat', 'the thick letters were still wet'],
      later: ['the recipe was simple', 'we read it twice', 'one amount seemed wrong'],
      spare: ['the bag looked empty', 'it felt heavy', 'a book lay under the lining']
    },
    {
      entry: ['the trail was steep', 'we reached the top early', 'we set out at dawn'],
      apply: ['the shoes were new', 'Rae sent them back', 'the left one had a hole'],
      later: ['the stage was small', 'the whole band fit', 'the players stood in two rows'],
      spare: ['the path looked safe', 'we turned back', 'a sign warned of falling rocks']
    }
  ];

  // Preserve the original keys with earlier returns. Each new contrast
  // has an expectation to discuss and each claim has evidence and a limit.
  var teacherExamples = {
    'The test track': {
      expected: 'A good smell can make us want to taste the soup right away.',
      comparison: 'The wood run had a higher start. The second group used one start line and found a tie. We cannot give wood the credit yet. Try more runs from one height.'
    },
    'Water after a storm': {
      expected: 'A clear result might seem to settle the question.',
      comparison: 'The club poured less water on grass. Equal amounts also favored grass, but that test used dry ground. We still need an equal test after rain.'
    },
    'Paper boats': {
      expected: 'Knowing a song might seem to make more practice unnecessary.',
      comparison: 'The blue boat had the closer fan. Both later races tied with equal fan distances. The paper also changed, so a design advantage is still uncertain.'
    },
    'The ice trays': {
      expected: 'A short trail might seem to require little food.',
      comparison: 'Only the metal tray was in the sun at first. Metal also led in the shade, but that happened just once. We need more trials before saying always.'
    },
    'The paper towers': {
      expected: 'People often keep clothes that fit.',
      comparison: 'The bases differed at first. The same design still led on equal bases, which adds support. The result might change in different airflow.'
    },
    'The late stop': {
      expected: 'A clear sky might suggest dry weather.',
      comparison: 'The last bus was scheduled before class ended. The low count came from one day before classes began. We still need counts after class on several days.'
    },
    'A library door': {
      expected: 'Late hours might suggest that everyone can get in.',
      comparison: 'A visitor waited at the side door. The desk could see only the front. We cannot tell how many visitors left without asking for help.'
    },
    'The shaded stop': {
      expected: 'A close score often draws loud cheers.',
      comparison: 'Riders chose shade at noon. Eight people used the bench on a cool morning. We need counts at similar times and temperatures to judge the move.'
    },
    'A map at the fair': {
      expected: 'People usually eat when the meal is ready.',
      comparison: 'Visitors at the east gate needed directions. Only visitors at the main gate were surveyed. We cannot tell how often other visitors found their way.'
    },
    'A quiet hour': {
      expected: 'A short distance usually takes little time.',
      comparison: 'The machines ran in a hall on every route. A visitor heard nothing in a closed gallery. That tells us little about noise during the walk to the gallery.'
    },
    'The open window': {
      expected: 'Available seats might seem to guarantee a chance to watch.',
      comparison: 'The west room warmed in afternoon sun and the east room in morning sun. Sunlight may matter. Test the same rooms with blinds open and closed.'
    },
    'The idle screen': {
      expected: 'Lower hourly energy use might lead us to expect a lower bill.',
      comparison: 'The screens ran all night. The new kitchen shared the meter. We cannot tell how much either added to the bill without separate readings.'
    },
    'Two drink bottles': {
      expected: 'Dry paint might seem safe to move.',
      comparison: 'The bare bottle was near a heater. On one shelf the sleeve still slowed warming, but both drinks warmed. Other sleeves and conditions may differ.'
    },
    'Lights at lunch': {
      expected: 'A simple recipe might need just one reading.',
      comparison: 'The lights went off sooner in one hall and stayed on longer in the other. We need total energy use for both halls before and after the change.'
    },
    'A windy roof': {
      expected: 'An empty bag should be light.',
      comparison: 'A wall sheltered the slow blades. The fast turbine had a clear roof and longer blades. Use the same turbine to isolate the effect of location.'
    },
    'The station clock': {
      expected: 'A steep climb might slow people down.',
      comparison: 'The photo places the clock there by 1918. The 1920 receipt lists repairs. The guide may have used the repair date. The arrival date is still unknown.'
    },
    'The market bell': {
      expected: 'A published account might seem to settle the label.',
      comparison: 'The notebook shows contributions from stallholders. The foundry says a merchant delivered them. Credit both roles. We cannot tell if he gave money too.'
    },
    'A bridge opening': {
      expected: 'New shoes should be ready to wear.',
      comparison: 'The bridge was still closed in June. July’s invitation supports a delay after the flood. An invitation cannot confirm when the bridge actually opened.'
    },
    'Tracks in the square': {
      expected: 'A small stage might seem too tight for all the players.',
      comparison: 'The photos show rails and a trolley in 1940. The town banned vehicles in 1965. Both accounts could fit if the caption came later. Its date is missing.'
    },
    'A missing team': {
      expected: 'A safe-looking path might make us want to continue.',
      comparison: 'The ticket named two schools. The mixed uniforms fit the coach’s memory of borrowed players. We need a match report to check who played.'
    }
  };

  // A practice line can help a reader work out a word in context. Keep
  // that context separate from the evidence the reader must find next.
  var separateLines = {
    sunset: 'At sunset we lit a lamp.',
    reset: 'We reset the lock.',
    direction: 'The birds flew in my direction.',
    picnic: 'The picnic is at noon.',
    retest: 'We will retest the brakes.',
    collection: 'Her collection includes rare coins.',
    rerun: 'We can rerun the video.',
    depiction: 'The mural is a depiction of winter.',
    recheck: 'We will recheck the total.',
    remake: 'Can you remake this scarf?',
    rabbit: 'A rabbit hid in the grass.',
    unsafe: 'The broken ladder was unsafe.',
    connection: 'I lost my phone connection.',
    public: 'The park is open to the public.',
    unlock: 'I can unlock my bike.',
    restriction: 'The ticket has an age restriction.',
    unroll: 'We unroll the rug.',
    objection: 'The jury heard an objection.',
    sunlit: 'A cat crossed the sunlit yard.',
    inspection: 'The plane passed inspection.',
    preview: 'We preview the play.',
    detection: 'Good hiding spots help insects avoid detection.',
    precool: 'We precool the van.',
    interaction: 'We watched an interaction between two foxes.',
    zigzag: 'The kite flew in a zigzag.',
    preset: 'I preset the radio stations.',
    windmill: 'The windmill stood by a pond.',
    refraction: 'Refraction can make a straw look bent.',
    attraction: 'The park has a new attraction.',
    blacksmith: 'The blacksmith made a hook.',
    misread: 'I misread the recipe.',
    correction: 'The writer made a correction.',
    witness: 'A witness saw the crash.',
    misplace: 'I often misplace my keys.',
    rejection: 'Her first story met with rejection.',
    shipment: 'A shipment of pens arrived.',
    extinction: 'Several frogs faced extinction.',
    mislabel: 'We could mislabel the jars.',
    recollection: 'I have a clear recollection of the trip.',
    mistrust: 'A lie can lead to mistrust.'
  };

  // Each row has its own reading word, dictation word, invented word,
  // and a short connected line. A dot marks the teacher's division only.
  var wordRows = {
    sound: [
      ['shut', 'chop', 'shib', 'I shut the lid.'],
      ['shop', 'chat', 'cham', 'I can shop at the hut.'],
      ['chin', 'ship', 'chig', 'A drop hit my chin.'],
      ['shed', 'chess', 'shom', 'The ice sat in a shed.'],
      ['chip', 'shell', 'chab', 'A chip fell off the cup.'],
      ['shack', 'chill', 'shup', 'We sat in a shack.'],
      ['chest', 'shift', 'chud', 'The chest had a lid.'],
      ['shade', 'chum', 'shess', 'We sat in the shade.'],
      ['check', 'sham', 'chep', 'I can check the map.'],
      ['shopper', 'chap', 'shap', 'A shopper went in.'],
      ['sharp', 'cheek', 'shagup', 'A sharp edge cut the cloth.'],
      ['chime', 'shook', 'chob', 'A chime rang out.'],
      ['chunk', 'shine', 'shimup', 'A chunk of ice melted.'],
      ['shadow', 'chug', 'chot', 'A shadow fell on the rug.'],
      ['chase', 'shock', 'shig', 'We chase a ball.'],
      ['sheet', 'chair', 'shep', 'A sheet fell off the bed.'],
      ['chalk', 'shake', 'chass', 'A chalk mark is on the path.'],
      ['shore', 'chain', 'shessop', 'We went to the shore.'],
      ['cheer', 'shape', 'chumet', 'A crowd began to cheer.'],
      ['shirt', 'chicken', 'shunet', 'The shirt had a rip.']
    ],
    bridge: [
      ['sun·set', 'napkin', 'lat·pem', 'The run ended at sunset.'],
      ['pic·nic', 'basket', 'vim·set', 'The picnic ended in a storm.'],
      ['con·test', 'insect', 'dax·lit', 'Both boats entered the contest.'],
      ['plas·tic', 'magnet', 'bem·sit', 'One tray was plastic.'],
      ['den·tist', 'helmet', 'zim·fat', 'The dentist built a model.'],
      ['rab·bit', 'mitten', 'nup·kin', 'A rabbit ran past the bus.'],
      ['pub·lic', 'cactus', 'vot·ten', 'The public can use the new door.'],
      ['traf·fic', 'pocket', 'sim·lat', 'The traffic slowed at the stop.'],
      ['tick·et', 'muffin', 'vab·ten', 'A map came with the ticket.'],
      ['vel·vet', 'kitten', 'sop·din', 'A velvet rope marked the path.'],
      ['sun·lit', 'fabric', 'nom·pet', 'The sunlit room felt warm.'],
      ['lap·top', 'tablet', 'zem·bot', 'I closed the laptop.'],
      ['cot·ton', 'sandpit', 'mip·set', 'The bottle was wrapped in cotton.'],
      ['zig·zag', 'catnip', 'nud·lit', 'The cart took a zigzag path.'],
      ['wind·mill', 'goblin', 'lun·fet', 'We built a small windmill.'],
      ['black·smith', 'happen', 'keb·lot', 'The blacksmith fixed the clock.'],
      ['wit·ness', 'summit', 'fim·tap', 'A witness saw the bell arrive.'],
      ['ship·ment', 'sandbag', 'lop·ven', 'A shipment arrived by boat.'],
      ['vis·it', 'puppet', 'nud·bet', 'A visit to the square gave us clues.'],
      ['sub·mit', 'handbag', 'des·mit', 'The teams submit their lists.']
    ],
    builder: [
      ['re·set', 'repack', 're·dax', 'We reset the ramp.'],
      ['re·test', 'refill', 're·vop', 'The club will retest the strip.'],
      ['re·run', 'replay', 're·fim', 'The team will rerun the race.'],
      ['re·check', 'rebuild', 're·teg', 'We will recheck the trays.'],
      ['re·make', 'recount', 're·lod', 'Can you remake the tower?'],
      ['un·safe', 'unfair', 'un·vem', 'The old route felt unsafe in the dark.'],
      ['un·lock', 'unpack', 'un·zep', 'We unlock both doors at once.'],
      ['un·cover', 'unfold', 'un·pim', 'We uncover the bench each morning.'],
      ['un·clear', 'unfit', 'un·lat', 'The route was unclear.'],
      ['un·kind', 'unwell', 'un·det', 'The reply sounded unkind.'],
      ['pre·heat', 'prepay', 'pre·fem', 'We preheat the oven.'],
      ['pre·view', 'pretest', 'pre·zan', 'We preview the new display.'],
      ['pre·cool', 'prewash', 'pre·sog', 'We precool the water.'],
      ['pre·set', 'precut', 'pre·kib', 'We preset the timer.'],
      ['pre·print', 'precook', 'pre·lom', 'We preprint the labels.'],
      ['mis·read', 'misprint', 'mis·tiv', 'Do not misread the date.'],
      ['mis·place', 'misspell', 'mis·dun', 'It is easy to misplace a tiny note.'],
      ['mis·match', 'miscount', 'mis·bem', 'A mismatch in dates worried the editor.'],
      ['mis·label', 'misjudge', 'mis·vek', 'We might mislabel the photo.'],
      ['mis·trust', 'misstep', 'mis·pog', 'Two accounts can lead to mistrust.']
    ],
    advanced: [
      ['direct·ion', 'reaction', 'vact·ion', 'The ramp pointed in one direction.'],
      ['collect·ion', 'subtraction', 'selt·ion', 'Our collection includes two buckets.'],
      ['select·ion', 'election', 'mect·ion', 'The selection of a fan mattered.'],
      ['reflect·ion', 'injection', 'bent·ion', 'Light caused a reflection.'],
      ['protect·ion', 'infection', 'dect·ion', 'The base provided protection.'],
      ['connect·ion', 'extraction', 'dapt·ion', 'We missed the bus connection.'],
      ['restrict·ion', 'distraction', 'lempt·ion', 'The new hours removed a restriction.'],
      ['construct·ion', 'interjection', 'nact·ion', 'Construction took one day.'],
      ['invent·ion', 'subjection', 'vipt·ion', 'The invention made maps easier to use.'],
      ['object·ion', 'adoption', 'nent·ion', 'The guide raised an objection.'],
      ['inspect·ion', 'friction', 'kect·ion', 'The room needed an inspection.'],
      ['detect·ion', 'obstruction', 'ract·ion', 'Motion detection turns the screen on.'],
      ['act·ion', 'destruction', 'bect·ion', 'We took action to keep the bottles cool.'],
      ['interrupt·ion', 'transaction', 'dempt·ion', 'Each cart caused an interruption.'],
      ['attract·ion', 'fiction', 'lact·ion', 'The roof was a new attraction.'],
      ['correct·ion', 'eruption', 'zect·ion', 'The guidebook needs a correction.'],
      ['reject·ion', 'projection', 'pact·ion', 'The museum explained its rejection of the first label.'],
      ['prevent·ion', 'disruption', 'mipt·ion', 'The bridge work included flood prevention.'],
      ['instruct·ion', 'contradiction', 'zapt·ion', 'The guide gave one instruction.'],
      ['predict·ion', 'contraction', 'sopt·ion', 'The headline made a prediction.']
    ]
  };

  // Sessions are short. A teacher can select any one strand for a five-minute group.
  var scripts = {
    sound: ['Can the reader hear the difference in shoe and chew? If needed, contrast the smooth airflow in sh with the brief stop in ch.',
      'Draw one box for the first sound. Place both letters in that box. I hear one sound at the start of shush even though I write two letters.',
      'Use two cards labeled sh and ch. Ask which begins shoe, then which begins chew. Remove the cards for the check.',
      'If the sounds switch, slow the onset, watch the mouth or use a tactile cue. Record the spelling of the first sound separately from the rest.'],
    bridge: ['Check short vowels and a final blend. Return to one syllable if either disappears.',
      'Write cat + fish. Each part ends in a consonant. Read each part, blend them and say the whole word at normal speed.',
      'Cover the second part of the model word. Read the first, uncover the rest, blend, then spell it without looking.',
      'If a vowel is skipped, tap the two vowel sounds first. If a consonant is lost, rebuild each syllable with tiles. Accept a reduced vowel in normal speech.'],
    builder: ['Read the base on its own. If the ending blend is hard, teach that before restoring the prefix.',
      'Find the base, add the prefix and say what changed. Compare the whole word with the base in a short sentence.',
      'Cover and uncover the prefix. Have the reader blend, explain and spell the model. Use another spoken example without showing the check.',
      'If the prefix is read but adds no meaning, act out the base and the changed word. If a base letter disappears, mark the join and rebuild it.'],
    advanced: ['Check the root or base and locate its final t. A root may not stand alone as a word.',
      'In react plus ion the letters t and ion work together in the last spoken syllable. Keep the t when you spell it. The meaningful parts and spoken beats can differ.',
      'Mark the base or root and ending of the model. Read it, say what the noun names, then write it and check the join.',
      'If a reader writes shun, restore the base or related word and attach ion. Accept a natural change of stress.'],
    because: ['Can the reader give a complete idea with a subject and verb?', 'Ask what happened and why. Put the event first, then use because to give the reason.',
      'Point to each subject and verb. Say both ideas, then join them without changing the cause.', 'If cause and result are reversed, ask why after the event. Read the answer with because.'],
    although: ['Check that the reader can identify two complete ideas.', 'Read the second idea alone. Add although before the first idea and pause at the comma. Explain what was unexpected.',
      'Bracket the although clause and underline the main message. Swap the order and discuss the punctuation.',
      'If the answer ends at the comma, ask what actually happened. If the student says because, compare a reason with a surprise.'],
    however: ['Find a complete sentence on each side of however.', 'Read the run-on sentence. End the first statement. Introduce the contrast with However and a comma. A semicolon before however also works.',
      'Edit the model together in two ways. Explain why however signals contrast and therefore would change the logic.',
      'If only a comma joins the complete thoughts, read each separately. Write the two-sentence version first.'],
    detail: ['Check who, what and where in one sentence.', 'Find a key word in the question. Read the surrounding sentence. Point to the shortest phrase that answers it.',
      'Read the model and cover one detail. Ask which words you would restore and why.', 'If the answer is a nearby detail, name what the question asks and compare the two phrases.'],
    infer: ['Locate a stated fact and distinguish it from a guess.', 'Say what you think, point to two clues, then explain how those clues support your idea.',
      'Underline each clue separately. Finish the sentence “Together these suggest … because …”.',
      'If the answer is plausible but unsupported, ask what would change if one clue were removed.'],
    evaluate: ['Summarize each source in one sentence and identify who made the observation.', 'Compare what each source actually observed. State a claim, its limit and the next evidence you would seek.',
      'Make a two-column chart. Put one detail from each account under its source, then qualify the claim.',
      'If a source is ignored, ask which detail challenges the claim. If the claim says always, look for an untested condition.']
  };
  var rtlLanguages = ['ar', 'fa', 'ps', 'ur'];
  function languageDir(code) {
    return rtlLanguages.indexOf(String(code || '').toLowerCase()) >= 0 ? 'rtl' : 'ltr';
  }
  var languages = {
    en: ['Use your class code. No names.', 'Read or point, type or tell an adult. Tell us who read the passage and what help you used.', 'Save the file and give it to your teacher. Wait for them to confirm it arrived.'],
    es: ['Usa tu código de clase. No escribas tu nombre.', 'Puedes leer, señalar, escribir o responder a una persona adulta. Indica quién leyó el texto y qué ayuda recibiste.', 'Guarda el archivo y entrégaselo a tu docente. Espera a que confirme que lo recibió.'],
    pt: ['Use seu código de turma. Não escreva seu nome.', 'Você pode ler, apontar, digitar ou responder a um adulto. Indique quem leu o texto e que ajuda recebeu.', 'Salve o arquivo e entregue ao professor. Aguarde a confirmação de que ele recebeu.'],
    fr: ['Utilise ton code de classe. N’écris pas ton nom.', 'Tu peux lire, montrer, écrire ou répondre à un adulte. Indique qui a lu le passage et quelle aide tu as reçue.', 'Enregistre le fichier et remets-le à ton enseignant. Attends la confirmation de sa réception.'],
    ar: ['استخدم رمز الصف الخاص بك. لا تكتب اسمك.', 'يمكنك القراءة أو الإشارة أو الكتابة أو الإجابة لشخص بالغ. أخبرنا من قرأ النص وما المساعدة التي استخدمتها.', 'احفظ الملف وسلّمه لمعلمك. انتظر حتى يؤكد وصوله.'],
    vi: ['Dùng mã lớp của em. Không ghi tên thật.', 'Em có thể đọc, chỉ, gõ hoặc trả lời người lớn. Cho biết ai đã đọc đoạn văn và em đã dùng hỗ trợ nào.', 'Lưu tệp và gửi cho giáo viên. Chờ giáo viên xác nhận đã nhận được.'],
    zh: ['请使用你的班级代号，不要写姓名。', '你可以阅读、指认、输入或口头回答给成年人听。请说明是谁读了短文以及你使用了哪些帮助。', '保存文件并交给老师，等待老师确认已收到。'],
    so: ['Isticmaal koodhka fasalkaaga. Ha qorin magacaaga.', 'Waad akhrin kartaa, farta ku fiiqi kartaa, qori kartaa, ama u sheegi kartaa qof weyn. Sheeg cidda akhrisay qoraalka iyo caawinta aad isticmaashay.', 'Kaydi faylka oo sii macallinkaaga. Sug inta ay xaqiijinayaan inuu gaaray.'],
    ht: ['Sèvi ak kòd klas ou a. Pa ekri non ou.', 'Ou ka li, montre, tape, oswa reponn yon granmoun. Di nou kiyès ki te li pasaj la ak ki èd ou te itilize.', 'Anrejistre fichye a epi remèt li bay pwofesè ou. Tann pou li konfime li resevwa li.'],
    sw: ['Tumia msimbo wako wa darasa. Usiandike jina lako.', 'Unaweza kusoma, kuonyesha, kuandika, au kumwambia mtu mzima. Tuambie nani alisoma kifungu na msaada gani ulitumia.', 'Hifadhi faili na umpe mwalimu wako. Subiri athibitishe kuwa limefika.'],
    fa: ['از کد صنفی/کلاسی خود استفاده کنید. نام خود را ننویسید.', 'می‌توانید بخوانید، اشاره کنید، تایپ کنید یا به یک بزرگسال بگویید. مشخص کنید چه کسی متن را خواند و از چه کمکی استفاده کردید.', 'فایل را ذخیره کنید و به معلم خود بدهید. منتظر تأیید دریافت آن بمانید.'],
    ln: ['Salelá kodi ya kelasi na yo. Kokoma nkombo na yo te.', 'Okoki kotánga, kolakisa, kokoma, to koyebisa mokóló. Yebisá biso nani atángaki lisolo mpe lisungi nini osalelaki.', 'Bomba fisyé mpe pesa yango na molakisi na yo. Zela andima ete ekomi.'],
    rw: ['Koresha kode y’ishuri yawe. Ntiwandike izina ryawe.', 'Ushobora gusoma, kwerekana, kwandika, cyangwa kubwira umuntu mukuru. Tubwire uwasomye umwandiko n’ubufasha wakoresheje.', 'Bika dosiye uyishyikirize umwarimu wawe. Tegereza yemeze ko yayibonye.'],
    rn: ['Koresha ikode y’ishure yawe. Ntiwandike izina ryawe.', 'Urashobora gusoma, kwerekana, kwandika, canke kubwira umuntu mukuru. Tubwire uwasomye igisomwa n’imfashanyo wakoresheje.', 'Bika idosiye uyishikirize umwigisha wawe. Rindira yemeze ko yayironse.'],
    ps: ['خپل د ټولګي کوډ وکاروئ. خپل نوم مه لیکئ.', 'تاسو کولی شئ ولولئ، اشاره وکړئ، ټایپ کړئ، یا یوه مشر ته ووایئ. موږ ته ووایئ چا متن ولوست او کومه مرسته مو وکاروله.', 'فایل خوندي کړئ او خپل ښوونکي ته یې ورکړئ. د رسیدو تر تایید پورې انتظار وکړئ.'],
    uk: ['Використовуй свій код класу. Не пиши ім’я.', 'Можеш читати, показувати, друкувати або відповідати дорослому. Повідом, хто читав уривок і якою допомогою ти скористався(лася).', 'Збережи файл і передай учителю. Дочекайся підтвердження отримання.'],
    ru: ['Используй свой код класса. Не пиши имя.', 'Можно читать, показывать, печатать или отвечать взрослому. Укажи, кто читал отрывок и какая помощь использовалась.', 'Сохрани файл и передай учителю. Дождись подтверждения, что он получен.'],
    hi: ['अपना कक्षा कोड इस्तेमाल करें। अपना नाम न लिखें।', 'आप पढ़ सकते हैं, इशारा कर सकते हैं, टाइप कर सकते हैं या किसी बड़े को बता सकते हैं। बताएँ कि गद्यांश किसने पढ़ा और आपने कौन-सी मदद ली।', 'फ़ाइल सहेजें और अपने शिक्षक को दें। उनके प्राप्त होने की पुष्टि का इंतज़ार करें।'],
    bn: ['তোমার শ্রেণির কোড ব্যবহার করো। নিজের নাম লিখো না।', 'তুমি পড়তে, দেখাতে, টাইপ করতে বা কোনো বড় মানুষকে বলতে পারো। অনুচ্ছেদটি কে পড়েছে এবং কী সাহায্য নিয়েছ তা জানাও।', 'ফাইলটি সংরক্ষণ করে শিক্ষককে দাও। তিনি পেয়েছেন বলে নিশ্চিত করা পর্যন্ত অপেক্ষা করো।'],
    ur: ['اپنا کلاس کوڈ استعمال کریں۔ اپنا نام نہ لکھیں۔', 'آپ پڑھ سکتے ہیں، اشارہ کر سکتے ہیں، ٹائپ کر سکتے ہیں یا کسی بڑے کو بتا سکتے ہیں۔ بتائیں کہ عبارت کس نے پڑھی اور آپ نے کون سی مدد لی۔', 'فائل محفوظ کریں اور اپنے استاد کو دیں۔ ان کی طرف سے موصول ہونے کی تصدیق کا انتظار کریں۔'],
    ne: ['आफ्नो कक्षा कोड प्रयोग गर्नुहोस्। आफ्नो नाम नलेख्नुहोस्।', 'तपाईं पढ्न, देखाउन, टाइप गर्न वा ठूला व्यक्तिलाई भन्न सक्नुहुन्छ। अनुच्छेद कसले पढ्यो र कस्तो सहयोग प्रयोग गरियो भनेर बताउनुहोस्।', 'फाइल सुरक्षित गरेर शिक्षकलाई दिनुहोस्। प्राप्त भएको पुष्टि नभएसम्म पर्खनुहोस्।'],
    ko: ['학급 코드를 사용하세요. 이름은 쓰지 마세요.', '읽기, 가리키기, 입력하기, 또는 어른에게 말하기로 답할 수 있습니다. 누가 지문을 읽었는지와 어떤 도움을 사용했는지 알려 주세요.', '파일을 저장해 선생님께 제출하고, 도착 확인을 기다려 주세요.'],
    tl: ['Gamitin ang iyong class code. Huwag isulat ang pangalan mo.', 'Maaari kang magbasa, magturo, mag-type, o sumagot sa isang nakatatanda. Sabihin kung sino ang nagbasa ng talata at anong tulong ang ginamit mo.', 'I-save ang file at ibigay sa iyong guro. Hintaying kumpirmahin nila na natanggap ito.']
  };
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function plain(s) { return s.replace(/·/g, ''); }
  // One next teaching move for each error the adult can actually observe.
  // Use it with the model, never as a hint during the new sample.
  var teachingMoves = {
    word: {
      onset: 'Say the model slowly. Ask the reader to show the first sound, then match it to the letters before blending the full word.',
      vowel: 'Underline the vowel in each spoken part. Hold the vowel sound, read the part and blend the whole word again.',
      part: 'Cover all but one part. Tap each part in order, uncover the word and check that none dropped out.',
      join: 'Move two cards together as you say the parts with a shorter pause each time. Read the whole word in the model sentence.',
      nonword: 'Explain that this is an invented word. Identify familiar letter patterns and blend without using a picture or guessing from meaning.'
    },
    spell: {
      sound: 'Move a counter for each sound in the dictated model. Point to the sound missing from the spelling and add its letters.',
      ending: 'Contrast the base and the whole model word. Say the ending separately. Write the complete word, then check its last letters.',
      base: 'Box the base in the model. Cover it and write the base alone. Add the other part and check what changed.',
      pattern: 'Compare the spelling with the model. Mark the letters for one sound, cover the word, write it and check the same spot.'
    },
    sentence: {
      fragment: 'Read the clauses separately. Ask which thought can stand alone and attach the unfinished idea to a complete one.',
      reversed: 'Put the reason on one card and the result on another. Point to the event that caused the other, then reconnect them.',
      contrast: 'Say what you expected. Point to the words showing what actually happened and choose a connector that shows the difference.',
      boundary: 'Mark the subject and verb on each side of the break. Model the punctuation for this connector, then read the whole sentence aloud.'
    },
    meaning: {
      locate: 'Circle the key words in the question. Find a matching word or idea, then read the sentence around it before answering.',
      evidence: 'Ask the reader to point to exact words in the text. Say how those words support the answer and discard a detail that does not.',
      inference: 'Put one clue on each of two cards. Finish the thought “Together these clues suggest …” and check both clues against the claim.',
      scope: 'List what the two sources actually establish. Cross out any part of the claim that goes further, then state one remaining question.'
    }
  };
  var spellingGoals = {
    sound: 'Spell words with sh and ch', bridge: 'Spell both closed syllables',
    builder: 'Keep the prefix and base in the spelling', advanced: 'Spell the base and -ion ending'
  };

  // Separate staff-administered material. None of these passages appear in
  // a weekly application, a Guided Reading book, or a scored return.
  var readingChecks = {
    '3A': {
      area: 'Step 3 · Short vowels', title: 'A Tin Can', exception: 'a, the',
      text: 'A tin can sat on a log. Sam hit the can. Tap, tap, tap! A cat ran up. It hit the can. Tap!',
      sound: 'Blend /m/ /ă/ /p/. Say each sound in lip. Change the first sound of map to /t/.',
      soundKey: 'map · /l/ /ĭ/ /p/ · tap',
      read: 'rim   fep', dictate: 'hen', patterns: 'Single consonants and short a, e, i, o and u. Check c for /k/ and the name Sam. For the word line, check r, f and p.',
      question: 'How did the cat copy Sam?', key: 'Both hit the can. A retell can show or say the repeated action.'
    },
    '3B': {
      area: 'Step 3 · Short vowels', title: 'A Big Bag', exception: 'a, the',
      text: 'Meg had a big bag. It had a rip. A red cap hit the mat. A pen hit the mat. Meg got a bin.',
      sound: 'Blend /s/ /ŭ/ /n/. Say each sound in log. Change the first sound of sun to /r/.',
      soundKey: 'sun · /l/ /ŏ/ /g/ · run',
      read: 'mud   zot', dictate: 'sit', patterns: 'Single consonants and short a, e and i in the text. Check short o and u in the sound and word work. Read the name Meg and check z for the word line.',
      question: 'Why might Meg want a bin?', key: 'The bag was torn. The bin could hold the cap and pen. Accept another reason that uses a detail.'
    },
    '4A': {
      area: 'Step 4 · Digraphs', title: 'At the Shop', exception: 'a, the',
      text: 'Beth got a dish at the shop. It fell on a rock. Beth got it back. The dish had a chip in it.',
      sound: 'Blend /sh/ /ŏ/ /p/. Say each sound in chat. Change the first sound of shop to /ch/.',
      soundKey: 'shop · /ch/ /ă/ /t/ · chop',
      read: 'shed   chib', dictate: 'chin', patterns: 'Review short vowels, sh, ch, th, ck and final ll. Compare the voiced th in “the” with the unvoiced th in Beth.',
      question: 'What probably caused the chip?', key: 'The dish fell on the rock.'
    },
    '4B': {
      area: 'Step 4 · Digraphs', title: 'A Bath', exception: 'a, the',
      text: 'A duck got in a tub. Josh got in with it. The duck had a bath. Josh had a bath. The mat got wet.',
      sound: 'Blend /ch/ /ĭ/ /p/. Say each sound in rush. Change the first sound of chip to /sh/.',
      soundKey: 'chip · /r/ /ŭ/ /sh/ · ship',
      read: 'chess   shup', dictate: 'fish', patterns: 'Check short vowels, sh, ch, th, ck, final ss and the name Josh. Accept the local pronunciation of bath and with.',
      question: 'Who shared the tub? How could the mat have got wet?', key: 'Josh and the duck shared it. Water from the tub might have splashed onto the mat.'
    },
    '5A': {
      area: 'Step 5 · Blends', title: 'A Tent at Camp', exception: 'a, the',
      text: 'Glen and Fran set up a tent at camp. A gust hit the tent. It bent and fell flat. Glen and Fran slept in the van.',
      sound: 'Blend /s/ /t/ /ĕ/ /p/. Say each sound in flat. Remove the first sound of slip.',
      soundKey: 'step · /f/ /l/ /ă/ /t/ · lip',
      read: 'clap   frim', dictate: 'stump', patterns: 'Review short vowels, gl, fr, fl, sl, st and final consonant blends. Check final ll and the names Glen and Fran.',
      question: 'Why did they sleep in the van?', key: 'A gust flattened the tent. Link the problem with the change in sleeping place.'
    },
    '5B': {
      area: 'Step 5 · Blends', title: 'On the Track', exception: 'a, the, his',
      text: 'Brent ran on the track. A strap on his pack split. His lunch slid on the grass. Brent held the pack in his hand and ran on.',
      sound: 'Blend /g/ /r/ /ĭ/ /n/. Say each sound in stop. Remove the first sound of spin.',
      soundKey: 'grin · /s/ /t/ /ŏ/ /p/ · pin',
      read: 'plug   stemp', dictate: 'crust', patterns: 'Check two and three initial consonants, short vowels, ck, ch after n, final blends and final ss. In “his”, s sounds like /z/. Read the name Brent.',
      question: 'What broke, and how did Brent carry the pack afterward?', key: 'A strap split. He held the pack in his hand.'
    },
    'T1A': {
      area: 'Fair tests', title: 'The last ice cube',
      text: 'The science club wanted to find out whether a dark lid made ice melt faster. Rina set a white cup with a black lid on the windowsill. She put a second white cup with a white lid on the same sill. Each cup held one ice cube. When the bell rang, only the cup with the white lid still held ice. Rina reached for her notebook. Her partner pointed to the empty tray. One row had held cubes twice as large as those in the other row. Which row had they used for each cup? Neither partner could remember.',
      question: 'Can the club tell which lid slowed the melting? What would be a useful next test?',
      key: 'The starting sizes may have differed. Repeat with the same size cubes, identical cups and equal exposure. Change only lid color.',
      term: 'variable', meaning: 'A feature that can change in a test. Lid color is one variable. Ice size is another.',
      apply: 'Describe one variable you would change in a test of how far a ball rolls and one you would keep the same.',
      edit: 'Both cups held ice, however the cubes may have differed in size. The partners want to repeat the test.',
      example: 'Both cups held ice. However, the cubes may have differed in size. The partners want to repeat the test.'
    },
    'T1B': {
      area: 'Fair tests', title: 'The paper gliders',
      text: 'A folded wing tip was supposed to help a paper glider travel farther. Four students built two gliders from the same kind of paper. One had folded tips and one had straight tips. They marked a line across the gym floor and measured every flight from that line. The glider with folded tips flew farther on all three flights. Then someone noticed a problem. Every time the team launched that glider, the tallest student threw it. The shortest student always launched the other one. The team had enough time left for six more flights.',
      question: 'Why might the result change if each student launched both gliders? Use two details.',
      key: 'The thrower always changed with the design. The throwers may differ in force or release height. Letting both launch each design helps separate the effects.',
      term: 'variable', apply: 'Use variable to explain what the class should change or keep the same in the next six flights.',
      edit: 'The team measured every flight, however two different people threw the gliders. They can test again.',
      example: 'The team measured every flight. However, two different people threw the gliders. They can test again.'
    },
    'T2A': {
      area: 'Neighborhood access', title: 'The new entrance',
      text: 'When the library moved its entrance to the courtyard, the staff put up a large sign beside the old door. It showed a short route down three steps. On the first morning, two families with strollers turned back. A student using a wheelchair called from the sidewalk to ask how to get inside. A paved path without steps already ran from the corner to the courtyard. A row of tall shrubs hid it from anyone standing at the old door. The staff asked visitors to walk or roll along the routes with them before they changed the signs.',
      question: 'What made an existing route hard to use? Suggest a change and explain where to make it.',
      key: 'The shrubs hid the path and the sign showed only steps. Mark the path at decision points such as the corner and the old door. Check the change with visitors.',
      term: 'barrier', meaning: 'Something that gets in the way of access. Missing information can be a barrier even where a usable path exists.',
      apply: 'Give another example of a barrier to using a public space and explain how to remove it.',
      edit: 'A path without steps was available, however the sign showed only the stairs. Some visitors turned back.',
      example: 'A path without steps was available. However, the sign showed only the stairs. Some visitors turned back.'
    },
    'T2B': {
      area: 'Neighborhood access', title: 'The evening bus',
      text: 'The town added an evening bus so teenagers could stay at the recreation center after school. The first week, the bus left almost empty each night. A driver asked the youth council to find out why. The council tried planning a trip using the printed timetable at the center. The last trip listed there left before the art club ended. The new trip appeared only in a phone app. Some club members left their phones at home. Others had no data left by the end of the month. The council put the new timetable by the exit and asked for feedback.',
      question: 'Why was low ridership weak evidence that nobody wanted the trip? What could the council check next?',
      key: 'The printed route information was outdated and some riders could not use the app. Count riders after posting the new times and ask whether other obstacles remain.',
      term: 'barrier', apply: 'Use barrier to explain one problem that kept riders from finding out about the bus.',
      edit: 'The bus ran after art club, however few people rode it. The old timetable was still on display.',
      example: 'The bus ran after art club. However, few people rode it. The old timetable was still on display.'
    },
    'T3A': {
      area: 'Heat and energy', title: 'Cold fingers',
      text: 'Every time the band rehearsed in the hall, the musicians near the windows complained of cold fingers. The caretaker checked the heating system. It was running normally. A strip of paper held near a closed window barely moved, so a strong draft seemed unlikely. The glass felt much colder than the inside wall. The band hung thick curtains over half the windows. On the next cold morning they measured the air beside each window at the same height. The air beside the curtains was warmer. The band decided to collect readings for the rest of the week.',
      question: 'Why try curtains when the heating system worked? Why collect more readings?',
      key: 'Heat can move through cold windows even without a strong draft. The warmer area suggests the curtains helped there. More readings can show whether the pattern continues.',
      term: 'insulate', meaning: 'To slow the transfer of heat. A layer of material can help insulate a room.',
      apply: 'Use insulate to describe how a layer of clothing can help on a cold day.',
      edit: 'The heating system worked, however one part of the hall felt cold. The band tried thick curtains.',
      example: 'The heating system worked. However, one part of the hall felt cold. The band tried thick curtains.'
    },
    'T3B': {
      area: 'Heat and energy', title: 'A cooler trip',
      text: 'The cycling team wanted cold water at the halfway point of a summer ride. Luis wrapped one bottle in a thick dry towel. He left a second bottle uncovered. Both bottles were the same size, held the same amount of water and started at the same temperature. They traveled beside each other in a shaded basket. At the first stop the water in both bottles was warmer than before. Still, the water in the wrapped bottle was three degrees cooler than the water in the other one. Luis packed an extra towel for the next ride.',
      question: 'Why bring an extra towel if both bottles got warmer? Explain what the results can and cannot show.',
      key: 'The wrapped bottle warmed less under these conditions. The towel appeared to slow heating. It did not stop it, and one trip cannot establish the effect on every ride.',
      term: 'insulate', apply: 'Use insulate to explain how a jacket in winter and the towel on this ride can serve a related purpose.',
      edit: 'Both bottles warmed up, however the wrapped bottle stayed cooler. Luis packed an extra towel.',
      example: 'Both bottles warmed up. However, the wrapped bottle stayed cooler. Luis packed an extra towel.'
    },
    'T4A': {
      area: 'Local history', title: 'A rink in the photograph',
      text: 'An undated photograph shows children skating behind the town hall. The museum label says the rink opened in the winter of 1962. A visitor remembers skating there two winters earlier. To check the date, a class looked through local records. A newspaper from December 1960 advertised free skating behind the hall. A town expense book from the same month listed a payment for flooding the ground there. The class also found a bill from 1962 for a new fence and lights. The students wrote a new label and left space for one date they could not yet confirm.',
      question: 'What can the class say about 1960? Which date still needs evidence?',
      key: 'The records and memory support skating there by 1960. They do not establish the first opening date. A photograph alone does not date the scene.',
      term: 'corroborate', meaning: 'To support a claim with further evidence. A separate record can corroborate a memory.',
      apply: 'Use corroborate to explain how a second source can support the visitor’s account.',
      edit: 'The photo shows a rink, however it has no date. The class looked for more records.',
      example: 'The photo shows a rink. However, it has no date. The class looked for more records.'
    },
    'T4B': {
      area: 'Local history', title: 'Music in the park',
      text: 'A student reporter heard that a brass band had played in the park every Friday for fifty years without missing a concert. She found a stack of posters promising a show every Friday. An old diary described a crowded concert on one July evening. A photograph dated that same Friday showed musicians playing beside the fountain. Then the reporter found a notice from a different summer. It said the concert would move to the school gym because the park was flooded. The reporter decided to change her headline before sending the story to the editor.',
      question: 'Which evidence supports one particular concert? Why change the headline about the whole series?',
      key: 'The dated photograph and diary agree about one evening. Posters describe plans. The flood notice challenges a claim of uninterrupted concerts in the park.',
      term: 'corroborate', apply: 'Use corroborate to connect two sources in the story. Explain what they still leave uncertain.',
      edit: 'The posters promised a concert, however the park flooded. The band planned to move indoors.',
      example: 'The posters promised a concert. However, the park flooded. The band planned to move indoors.'
    }
  };
  function transferCheck(id) {
    if (!Object.prototype.hasOwnProperty.call(readingChecks, id)) throw new Error('Choose a reading sample.');
    var sample = readingChecks[id];
    return Object.assign({ id: id, words: sample.text.split(/\s+/).length, version: 'reading-transfer/1',
      editPrompt: 'Correct the punctuation in this short paragraph. Explain how the word however changes the relationship between ideas.' }, sample);
  }

  // Revision 2 remains available only for matching a previously saved task.
  // In revision 3 the word lines and dictations for application, delayed
  // work and the spare are held out of all 72 weekly practice playlists.
  var reserved = {
    sound: {
      2: ['chimp', 'shred', 'A chimp can swing on a branch.'],
      3: ['shrub', 'chuck', 'A bird hid in the shrub.'],
      4: ['champ', 'sheep', 'The champ held up the cup.', 'chupem'],
      7: ['shiver', 'chum', 'The cold wind made me shiver.'],
      8: ['cherry', 'sham', 'I picked a ripe cherry.'],
      12: ['chipmunk', 'shark', 'A chipmunk ran up the path.'],
      14: ['chatter', 'shy', 'We heard the birds chatter.'],
      17: ['shawl', 'chant', 'The wool shawl kept me warm.'],
      18: ['chirp', 'shove', 'A bird began to chirp.'],
      19: ['shimmer', 'charm', 'The lights shimmer on the lake.']
    },
    bridge: {
      2: ['bob·cat', 'nutmeg', 'A bobcat ran past the pond.'],
      3: ['sun·fish', 'cobweb', 'A sunfish swam under the dock.'],
      4: ['den·tist', 'piglet', 'The dentist built a model.'],
      7: ['lunch·box', 'bathtub', 'My lunchbox fit in the bag.'],
      8: ['sand·box', 'dustpan', 'The ramp led to the sandbox.'],
      9: ['vel·vet', 'catnap', 'A velvet rope marked the path.'],
      12: ['pig·ment', 'sandpit', 'We used a dark pigment.'],
      14: ['wind·mill', 'trumpet', 'We built a small windmill.'],
      17: ['ship·ment', 'hubcap', 'A shipment arrived by boat.'],
      18: ['pump·kin', 'puppet', 'We weighed a pumpkin at the fair.'],
      19: ['chest·nut', 'handbag', 'The farm grew a chestnut tree.']
    },
    builder: {
      2: ['re·run', 'reprint', 'The team will rerun the race.'],
      3: ['re·check', 'rehang', 'We will recheck the trays.'],
      7: ['un·clip', 'unfold', 'We unclip the sign at night.'],
      8: ['un·roll', 'unfit', 'We unroll the map.'],
      14: ['pre·pack', 'precook', 'We prepack the meals for the trip.'],
      17: ['mis·quote', 'misfile', 'A reporter could misquote a speaker.']
    },
    advanced: {
      2: ['depict·ion', 'election', 'The drawing was a depiction of the race.'],
      3: ['distort·ion', 'injection', 'The bent mirror caused a distortion.'],
      4: ['deflect·ion', 'affection', 'The wind caused a deflection in the path of the ball.'],
      7: ['disconnect·ion', 'interjection', 'A loose cable caused a disconnection.'],
      8: ['exempt·ion', 'subjection', 'The new fee had an exemption for students.'],
      12: ['interact·ion', 'corruption', 'We studied the interaction between light and water.'],
      13: ['refract·ion', 'transaction', 'Light bends during refraction.'],
      17: ['extinct·ion', 'disruption', 'The last record came just before the species faced extinction.'],
      18: ['recollect·ion', 'ejection', 'The visitor shared a recollection of the town.'],
      19: ['convict·ion', 'perfection', 'She spoke with conviction about the new exhibit.']
    }
  };
  function revisedWords(plan, phase) {
    var index = (plan.set - 1) * 5 + phases.indexOf(phase);
    var original = wordRows[plan.levels.word][index];
    var fresh = reserved[plan.levels.word][index];
    return fresh ? [fresh[0], fresh[1], fresh[3] || original[2], fresh[2]] : original;
  }
  function retiredWord(plan, phase, key) {
    if (plan.version !== PRIOR || (key !== 'word' && key !== 'spell')) return false;
    var original = wordRows[plan.levels.word][(plan.set - 1) * 5 + phases.indexOf(phase)];
    var fresh = revisedWords(plan, phase);
    return key === 'spell' ? original[1] !== fresh[1] : original[0] !== fresh[0] || original[2] !== fresh[2];
  }

  function oldEdition(plan) {
    return plan.version === PRIOR || plan.version === PREVIOUS;
  }
  function retiredSample(plan, phase, key) {
    if (retiredWord(plan, phase, key)) return true;
    if (!oldEdition(plan) || phase === 'model') return false;
    // One passage supplied the target conjunction and nearly the full answer.
    if (key === 'sentence') return plan.set === 1 && phase === 'apply' && plan.levels.sentence === 'builder';
    if (key !== 'meaning') return false;
    // These older word lines suggested the cause, heat source or repair.
    if (phase === 'entry') {
      var level = plan.levels.word;
      if (plan.set === 2 && plan.levels.meaning === 'builder' && ['builder', 'advanced'].includes(level)) return true;
      if (plan.set === 3 && plan.levels.meaning !== 'bridge' && level === 'bridge') return true;
      if (plan.set === 4 && plan.levels.meaning === 'advanced' && level !== 'sound') return true;
    }
    var cause = plan.levels.sentence === 'bridge';
    // Earlier because exercises stated the inference. A few earlier sentence
    // prompts also told readers the detail requested in the first source.
    if (plan.levels.meaning === 'builder') return cause;
    if (plan.levels.meaning !== 'bridge') return false;
    return (plan.set === 2 && (phase === 'apply' || phase === 'spare')) ||
      (cause && ((plan.set === 3 && phase === 'spare') || (plan.set === 4 && phase === 'later')));
  }

  function lesson(plan, phase) {
    var n = phases.indexOf(phase), set = plan.set - 1, levels = plan.levels;
    if (n < 0 || !texts[set] || !levels || !strands.every(function (k) {
      return Object.prototype.hasOwnProperty.call(skillNames[k], levels[k]);
    })) throw new Error('Choose an available text set and three reading targets.');
    var words = plan.version === PRIOR ? wordRows[levels.word][set * 5 + n] : revisedWords(plan, phase);
    var story = texts[set][n];
    var earlier = oldEdition(plan);
    var scene = !earlier && sentenceSets[set][phase];
    var clauses = scene ? { finding: scene[0], action: scene[1], reason: scene[2] } : story;
    var boats = !earlier && plan.set === 1 && phase === 'apply';
    var passage = boats ? boatSetup + 'The blue boat reached the far wall first. Both teams asked for one more race.' : story.passage;
    var question = boats && levels.meaning === 'advanced' ?
      'Is the blue design faster? Compare the first race with the two later races.' : story.questions[levels.meaning];
    var rel = levels.sentence, advanced = levels.meaning === 'advanced';
    var sentence = rel === 'bridge' ? cap(clauses.action) + '. ' + cap(clauses.reason) + '.' :
      rel === 'builder' ? cap(clauses.finding) + '. ' + cap(clauses.action) + '.' :
      cap(clauses.finding) + ', however ' + clauses.action + '.';
    var instruction = rel === 'bridge' ? 'Join these thoughts with because. Explain which part tells why.' :
      rel === 'builder' ? 'Join these thoughts with although. Explain what is surprising.' :
      'Edit this sentence so both thoughts are complete. Explain what however tells us.';
    var sentenceKey = rel === 'bridge' ? cap(clauses.action) + ' because ' + clauses.reason + '.' :
      rel === 'builder' ? 'Although ' + clauses.finding + ', ' + clauses.action + '.' :
      cap(clauses.finding) + '. However, ' + clauses.action + '.';
    var meaningKey = story.keys[levels.meaning];
    if (!earlier) {
      var example = teacherExamples[story.title];
      sentenceKey += rel === 'bridge' ? ' The part after because explains why.' : ' ' + example.expected;
      if (advanced) meaningKey = example.comparison;
    }
    var wordSkill = skillNames.word[levels.word];
    var seq = { word: scripts[levels.word].slice(),
      sentence: scripts[{ bridge: 'because', builder: 'although', advanced: 'however' }[rel]],
      meaning: scripts[{ bridge: 'detail', builder: 'infer', advanced: 'evaluate' }[levels.meaning]] };
    if (levels.word === 'builder') {
      var prefix = ['re-', 'un-', 'pre-', 'mis-'][set];
      var sense = ['again', 'not or reverse an action', 'before', 'wrongly'][set];
      seq.word[1] += ' In this set, ' + prefix + ' can mean ' + sense + '.';
    }
    return {
      // The standalone file receives only this learner object, never the whole lesson.
      learner: {
        title: story.title, phase: phaseNames[phase], directions: languages[plan.language] || languages.en,
        language: plan.language, dir: languageDir(plan.language), word: plain(words[0]), invented: plain(words[2]),
        line: earlier ? words[3] : separateLines[plain(words[0])] || words[3],
        readPrompt: 'Read the word, then the invented word. Read the short line. Show how the first word works.',
        spellPrompt: 'An adult will say a different word. Spell it without looking at an example.',
        sentence: sentence, sentencePrompt: instruction,
        passage: passage, second: advanced ? story.other : '',
        question: question + (advanced ? ' Use both sources and say what remains uncertain.' :
          levels.meaning === 'builder' ? ' Use two details and explain the connection.' : ' Point to or copy the words that support your answer.')
      },
      skill: { word: wordSkill, sentence: skillNames.sentence[rel], meaning: skillNames.meaning[levels.meaning] },
      scripts: seq,
      keys: {
        word: 'Read ' + words[0] + ' and try ' + words[2] + '. Accept plausible pronunciations of the invented word. ' +
          (levels.word === 'sound' ? 'Score the first sh or ch separately. Supply untaught parts only after recording the first response.' :
           levels.word === 'advanced' ? 'The dot separates meaningful parts, not spoken beats.' : 'Explain the marked parts.'),
        spell: words[1],
        sentence: sentenceKey + ' Accept an equivalent construction with the same relationship.',
        meaning: meaningKey + ' Accept other answers justified by the text.'
      }
    };
  }
  return { VERSION: VERSION, PRIOR: PRIOR, PREVIOUS: PREVIOUS, retiredWord: retiredWord, retiredSample: retiredSample, phases: phases, phaseNames: phaseNames, strands: strands, labels: labels,
    transferIds: Object.keys(readingChecks), transferCheck: transferCheck,
    teachingMoves: teachingMoves, spellingGoals: spellingGoals,
    levels: levels, topics: topics, skillNames: skillNames, languages: languages, rtlLanguages: rtlLanguages, languageDir: languageDir, lesson: lesson };
});

