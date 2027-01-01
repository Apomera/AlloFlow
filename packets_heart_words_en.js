// Curated Heart Words (112 Irregular High-Frequency Words), Offline Word Chaining,
// Connected Decodable Text Transfer, and Zero-Deficit L1 Minimal-Pair Warm-Up Engine.
// Zero AI, zero network, pure UMD (window.AlloPacketHeartWords / module.exports).
// All 112 Heart Words are verified present in word_audio_shards/index.json.
(function (root) {
  'use strict';

  var VERSION = 'alloflow-heart-words/1.0.0';

  function hw(word, tier, graphemes, phonemes, heartIndices, heartRule, sentence) {
    return {
      word: word,
      tier: tier,
      graphemes: graphemes,
      phonemes: phonemes,
      heartIndices: heartIndices,
      heartRule: heartRule,
      sentence: sentence,
    };
  }

  // 112 curated K-2 irregular / temporarily irregular high-frequency Heart Words
  var HEART_WORDS = [
    // Tier K (36 foundational words)
    hw('the', 'k', ['th', 'e'], ['dh', 'u'], [1], 'The letter e says /uh/ (schwa) at the end of "the".', 'The red hen sat by the pond.'),
    hw('of', 'k', ['o', 'f'], ['u', 'v'], [0, 1], 'In "of", o says /uh/ and f says /v/.', 'We drank a cup of cold water.'),
    hw('to', 'k', ['t', 'o'], ['t', 'oo'], [1], 'The single o says long /oo/ in "to".', 'We walked to the school library.'),
    hw('is', 'k', ['i', 's'], ['i', 'z'], [1], 'The letter s says /z/ at the end of "is".', 'That green frog is on a log.'),
    hw('you', 'k', ['y', 'ou'], ['y', 'oo'], [1], 'The letters ou say /oo/ in "you".', 'Can you spot the bright star?'),
    hw('was', 'k', ['w', 'a', 's'], ['w', 'u', 'z'], [1, 2], 'In "was", a says /uh/ and s says /z/.', 'The pond path was wet after rain.'),
    hw('for', 'k', ['f', 'or'], ['f', 'or'], [1], 'The letters or work together to say /or/.', 'This oat snack is for the hike.'),
    hw('are', 'k', ['ar', 'e'], ['ar', ''], [0, 1], 'The letters are spell the single sound /ar/.', 'Two painted turtles are on the log.'),
    hw('his', 'k', ['h', 'i', 's'], ['h', 'i', 'z'], [2], 'The final s says /z/ in "his".', 'Leo held his blue paper kite.'),
    hw('they', 'k', ['th', 'ey'], ['dh', 'ay'], [1], 'The letters ey say long /ay/ in "they".', 'They waited at the bright crosswalk.'),
    hw('from', 'k', ['f', 'r', 'o', 'm'], ['f', 'r', 'u', 'm'], [2], 'The letter o says short /u/ in "from".', 'Pollen moves from flower to flower.'),
    hw('have', 'k', ['h', 'a', 've'], ['h', 'a', 'v'], [2], 'English words do not end in v, so silent e follows v without making a long.', 'Snails have two pairs of feelers.'),
    hw('one', 'k', ['o', 'n', 'e'], ['w', 'u', 'n'], [0, 2], 'The word "one" starts with a hidden /w/ sound and short /u/.', 'One fuzzy bee landed on the petal.'),
    hw('by', 'k', ['b', 'y'], ['b', 'ie'], [1], 'At the end of a tiny word, y says long /ie/.', 'We sat by the sunny window.'),
    hw('what', 'k', ['wh', 'a', 't'], ['w', 'u', 't'], [1], 'In "what", the letter a says short /u/.', 'What did you draw in your notebook?'),
    hw('were', 'k', ['w', 'ere'], ['w', 'er'], [1], 'The letters ere spell /er/ in "were".', 'The bean seeds were soaked overnight.'),
    hw('we', 'k', ['w', 'e'], ['w', 'ee'], [1], 'An open syllable at the end makes e say long /ee/.', 'We poured the pond water back gently.'),
    hw('your', 'k', ['y', 'our'], ['y', 'or'], [1], 'The letters our say /or/ in "your".', 'Place your bookmark inside the page.'),
    hw('said', 'k', ['s', 'ai', 'd'], ['s', 'e', 'd'], [1], 'In "said", the letters ai say short /e/.', 'Grandmother said to follow the stones.'),
    hw('there', 'k', ['th', 'ere'], ['dh', 'air'], [1], 'The letters ere say /air/ in "there".', 'There is a quiet pond behind school.'),
    hw('she', 'k', ['sh', 'e'], ['sh', 'ee'], [1], 'The open e at the end says long /ee/.', 'She sketched the stone creek arch.'),
    hw('do', 'k', ['d', 'o'], ['d', 'oo'], [1], 'The single o says /oo/ in "do".', 'How do bees make sweet honey?'),
    hw('some', 'k', ['s', 'o', 'me'], ['s', 'u', 'm'], [1, 2], 'In "some", o says short /u/ and final e is silent.', 'Some bees nest alone in soft dirt.'),
    hw('come', 'k', ['c', 'o', 'me'], ['k', 'u', 'm'], [1, 2], 'In "come", o says short /u/ and final e is silent.', 'Snails come out after a spring rain.'),
    hw('two', 'k', ['tw', 'o'], ['t', 'oo'], [0, 1], 'In "two", the w is silent and o says /oo/.', 'We tested two clear bean cups.'),
    hw('go', 'k', ['g', 'o'], ['g', 'oa'], [1], 'An open syllable at the end makes o say long /oa/.', 'We go to the library each week.'),
    hw('no', 'k', ['n', 'o'], ['n', 'oa'], [1], 'An open syllable at the end makes o say long /oa/.', 'The dry cup showed no sprouts.'),
    hw('so', 'k', ['s', 'o'], ['s', 'oa'], [1], 'An open syllable at the end makes o say long /oa/.', 'We stood still so turtles stayed put.'),
    hw('my', 'k', ['m', 'y'], ['m', 'ie'], [1], 'At the end of a short word, y says long /ie/.', 'My notebook holds six pond drawings.'),
    hw('who', 'k', ['wh', 'o'], ['h', 'oo'], [0, 1], 'In "who", wh says /h/ and o says /oo/.', 'Who wears a bright vest at the corner?'),
    hw('me', 'k', ['m', 'e'], ['m', 'ee'], [1], 'An open syllable at the end makes e say long /ee/.', 'Read that funny page with me.'),
    hw('see', 'k', ['s', 'ee'], ['s', 'ee'], [1], 'Vowel team ee works together to say long /ee/.', 'We can see tiny white root hairs.'),
    hw('has', 'k', ['h', 'a', 's'], ['h', 'a', 'z'], [2], 'The final s says /z/ in "has".', 'A snowflake has six icy arms.'),
    hw('put', 'k', ['p', 'u', 't'], ['p', 'oo_short', 't'], [1], 'In "put", the letter u says short /oo/ as in book.', 'Put the due slip inside each book.'),
    hw('want', 'k', ['w', 'a', 'n', 't'], ['w', 'o', 'n', 't'], [1], 'After w, the letter a says /o/ in "want".', 'We want fresh bread when doors open.'),
    hw('does', 'k', ['d', 'oe', 's'], ['d', 'u', 'z'], [1, 2], 'In "does", oe says short /u/ and s says /z/.', 'How does yeast make dough puff up?'),

    // Tier 1 (40 Grade 1 high-frequency irregulars)
    hw('their', '1', ['th', 'eir'], ['dh', 'air'], [1], 'The letters eir spell /air/ in "their" (belonging to them).', 'Beavers build dams with their strong teeth.'),
    hw('other', '1', ['o', 'th', 'er'], ['u', 'dh', 'er'], [0], 'The opening o says short /u/ in "other".', 'Other books give facts about our world.'),
    hw('about', '1', ['a', 'b', 'ou', 't'], ['u', 'b', 'ow', 't'], [0], 'The unstressed opening a says /uh/ (schwa).', 'We read a book about night owls.'),
    hw('many', '1', ['m', 'a', 'n', 'y'], ['m', 'e', 'n', 'ee'], [1, 3], 'In "many", a says short /e/ and final y says /ee/.', 'Many living things share one pond.'),
    hw('any', '1', ['a', 'n', 'y'], ['e', 'n', 'ee'], [0, 2], 'In "any", a says short /e/ and final y says /ee/.', 'Have you seen any snails today?'),
    hw('would', '1', ['w', 'oul', 'd'], ['w', 'oo_short', 'd'], [1], 'In "would", oul says short /oo/ and the l is silent.', 'Without bees, gardens would grow less food.'),
    hw('could', '1', ['c', 'oul', 'd'], ['k', 'oo_short', 'd'], [1], 'In "could", oul says short /oo/ and the l is silent.', 'We could watch roots through the clear cup.'),
    hw('should', '1', ['sh', 'oul', 'd'], ['sh', 'oo_short', 'd'], [1], 'In "should", oul says short /oo/ and the l is silent.', 'Children should stop and look both ways.'),
    hw('people', '1', ['p', 'eo', 'p', 'le'], ['p', 'ee', 'p', 'l'], [1], 'In "people", the letters eo say long /ee/.', 'People plant milkweed to help monarchs.'),
    hw('water', '1', ['w', 'a', 't', 'er'], ['w', 'aw', 't', 'er'], [1], 'After w, the a says /aw/ in "water".', 'Clean water flows through underground pipes.'),
    hw('been', '1', ['b', 'ee', 'n'], ['b', 'i', 'n'], [1], 'In "been", the letters ee say short /i/.', 'Scientists check what owls have been eating.'),
    hw('word', '1', ['w', 'or', 'd'], ['w', 'er', 'd'], [1], 'After w, the letters or say /er/ in "word".', 'One word typed into the catalog finds the shelf.'),
    hw('work', '1', ['w', 'or', 'k'], ['w', 'er', 'k'], [1], 'After w, the letters or say /er/ in "work".', 'Bakers start work long before sunrise.'),
    hw('world', '1', ['w', 'or', 'l', 'd'], ['w', 'er', 'l', 'd'], [1], 'After w, the letters or say /er/ in "world".', 'Weather stations around the world launch balloons.'),
    hw('know', '1', ['kn', 'ow'], ['n', 'oa'], [0], 'The k in kn is silent in "know".', 'We know how valves keep blood moving.'),
    hw('live', '1', ['l', 'i', 've'], ['l', 'i', 'v'], [2], 'Silent e follows v so "live" does not end in v (short /i/ here).', 'Turtles live along the quiet pond edge.'),
    hw('give', '1', ['g', 'i', 've'], ['g', 'i', 'v'], [2], 'Silent e follows v without making i long in "give".', 'Flowers give migrating monarchs sweet energy.'),
    hw('very', '1', ['v', 'er', 'y'], ['v', 'e', 'r', 'ee'], [1, 2], 'The er says /air/ and final y says /ee/ in "very".', 'Snails move very slowly over rough sand.'),
    hw('great', '1', ['g', 'r', 'ea', 't'], ['g', 'r', 'ay', 't'], [2], 'In "great", the vowel team ea says long /ay/.', 'Monarchs fly a great distance every autumn.'),
    hw('where', '1', ['wh', 'ere'], ['w', 'air'], [1], 'The letters ere say /air/ in "where".', 'The trail shows where the snail traveled.'),
    hw('again', '1', ['a', 'g', 'ai', 'n'], ['u', 'g', 'e', 'n'], [0, 2], 'In "again", opening a says /uh/ and ai says short /e/.', 'Treated water is cleaned and used again.'),
    hw('because', '1', ['b', 'e', 'c', 'au', 'se'], ['b', 'ee', 'k', 'u', 'z'], [3, 4], 'In "because", au says /uh/ and se says /z/.', 'Teeth look orange because they hold iron.'),
    hw('friend', '1', ['f', 'r', 'ie', 'n', 'd'], ['f', 'r', 'e', 'n', 'd'], [2], 'In "friend", the letters ie say short /e/.', 'Share your library book with a friend.'),
    hw('school', '1', ['s', 'ch', 'oo', 'l'], ['s', 'k', 'oo', 'l'], [1], 'In "school", the Greek spelling ch says /k/.', 'A small pond sits behind our school.'),
    hw('once', '1', ['o', 'n', 'ce'], ['w', 'u', 'n', 's'], [0, 2], 'Like "one", "once" begins with a hidden /w/ sound and ends with soft ce (/s/).', 'Our class kept two snails once for a week.'),
    hw('done', '1', ['d', 'o', 'ne'], ['d', 'u', 'n'], [1, 2], 'In "done", o says short /u/ and final e is silent.', 'Wash your hands when the science lab is done.'),
    hw('busy', '1', ['b', 'u', 's', 'y'], ['b', 'i', 'z', 'ee'], [1, 2], 'In "busy", u says short /i/ and s says /z/.', 'The pond grows busy again every spring.'),
    hw('eyes', '1', ['eye', 's'], ['ie', 'z'], [0, 1], 'The letters eye spell long /ie/ and final s says /z/.', 'Large owl eyes collect dim moonlight.'),
    hw('move', '1', ['m', 'o', 've'], ['m', 'oo', 'v'], [1], 'In "move", the letter o says /oo/.', 'Wet ground helps land snails move easily.'),
    hw('prove', '1', ['p', 'r', 'o', 've'], ['p', 'r', 'oo', 'v'], [2], 'In "prove", the letter o says /oo/.', 'Two cups helped prove seeds need water.'),
    hw('sure', '1', ['s', 'ure'], ['sh', 'er'], [0, 1], 'In "sure", s says /sh/ before ure.', 'Make sure the crosswalk path is clear.'),
    hw('push', '1', ['p', 'u', 'sh'], ['p', 'oo_short', 'sh'], [1], 'In "push", u says short /oo/ as in book.', 'Bottom heart chambers push blood outward.'),
    hw('pull', '1', ['p', 'u', 'll'], ['p', 'oo_short', 'l'], [1], 'In "pull", u says short /oo/ as in book.', 'Monarchs sense Earth\'s magnetic pull.'),
    hw('full', '1', ['f', 'u', 'll'], ['f', 'oo_short', 'l'], [1], 'In "full", u says short /oo/ as in book.', 'A slice of bread is full of tiny holes.'),
    hw('wash', '1', ['w', 'a', 'sh'], ['w', 'o', 'sh'], [1], 'After w, the letter a says /o/ in "wash".', 'Wash your hands after touching a snail.'),
    hw('watch', '1', ['w', 'a', 'tch'], ['w', 'o', 'ch'], [1], 'After w, the letter a says /o/ in "watch".', 'We watch tadpoles grow legs in spring.'),
    hw('walk', '1', ['w', 'al', 'k'], ['w', 'aw', 'k'], [1], 'In "walk", the l is silent and al says /aw/.', 'Children walk bikes across the street.'),
    hw('talk', '1', ['t', 'al', 'k'], ['t', 'aw', 'k'], [1], 'In "talk", the l is silent and al says /aw/.', 'We talk in soft voices near turtles.'),
    hw('only', '1', ['o', 'n', 'l', 'y'], ['oa', 'n', 'l', 'ee'], [0, 3], 'Opening o says long /oa/ and final y says /ee/.', 'Monarch caterpillars eat only milkweed.'),
    hw('every', '1', ['e', 'v', 'er', 'y'], ['e', 'v', 'r', 'ee'], [2, 3], 'The middle e is often dropped in speech and final y says /ee/.', 'Every snowflake grows its own crystal shape.'),

    // Tier 2 (36 Grade 2-3 academic & silent-letter Heart Words)
    hw('heart', '2', ['h', 'ear', 't'], ['h', 'ar', 't'], [1], 'In "heart", the letters ear say /ar/.', 'Your heart is a strong muscle the size of a fist.'),
    hw('earth', '2', ['ear', 'th'], ['er', 'th'], [0], 'In "earth", the letters ear say /er/.', 'Heat rises from deep inside the earth.'),
    hw('learn', '2', ['l', 'ear', 'n'], ['l', 'er', 'n'], [1], 'In "learn", the letters ear say /er/.', 'Students learn how fossils form in rock.'),
    hw('heard', '2', ['h', 'ear', 'd'], ['h', 'er', 'd'], [1], 'In "heard", the letters ear say /er/.', 'The beaver heard water rushing through a hole.'),
    hw('early', '2', ['ear', 'l', 'y'], ['er', 'l', 'ee'], [0], 'In "early", the letters ear say /er/.', 'Bakers start work early in the morning.'),
    hw('young', '2', ['y', 'ou', 'ng'], ['y', 'u', 'ng'], [1], 'In "young", the letters ou say short /u/.', 'Young owls hatch covered in fluffy feathers.'),
    hw('touch', '2', ['t', 'ou', 'ch'], ['t', 'u', 'ch'], [1], 'In "touch", the letters ou say short /u/.', 'A skilled baker knows dough by touch.'),
    hw('rough', '2', ['r', 'ou', 'gh'], ['r', 'u', 'f'], [1, 2], 'In "rough", ou says short /u/ and gh says /f/.', 'A snail scrapes leaves with its rough tongue.'),
    hw('tough', '2', ['t', 'ou', 'gh'], ['t', 'u', 'f'], [1, 2], 'In "tough", ou says short /u/ and gh says /f/.', 'Tough lichens break down bare volcanic rock.'),
    hw('enough', '2', ['e', 'n', 'ou', 'gh'], ['ee', 'n', 'u', 'f'], [2, 3], 'In "enough", ou says short /u/ and gh says /f/.', 'Snow falls only when the air is cold enough.'),
    hw('laugh', '2', ['l', 'au', 'gh'], ['l', 'a', 'f'], [1, 2], 'In "laugh", au says short /a/ and gh says /f/.', 'The funny dog story made the whole rug laugh.'),
    hw('cough', '2', ['c', 'ou', 'gh'], ['k', 'aw', 'f'], [1, 2], 'In "cough", ou says /aw/ and gh says /f/.', 'Owls cough up pellets of fur and tiny bones.'),
    hw('through', '2', ['th', 'r', 'ough'], ['th', 'r', 'oo'], [2], 'In "through", the letters ough spell /oo/.', 'Water flows through layers of sand and gravel.'),
    hw('though', '2', ['th', 'ough'], ['dh', 'oa'], [1], 'In "though", the letters ough spell long /oa/.', 'Solar drops on cloudy days, though batteries help.'),
    hw('thought', '2', ['th', 'ough', 't'], ['th', 'aw', 't'], [1], 'In "thought", the letters ough spell /aw/.', 'Jonas thought carefully about the 1954 map.'),
    hw('brought', '2', ['b', 'r', 'ough', 't'], ['b', 'r', 'aw', 't'], [2], 'In "brought", ough spells /aw/.', 'Mr. Patel brought out bright cloth ribbons.'),
    hw('caught', '2', ['c', 'augh', 't'], ['k', 'aw', 't'], [1], 'In "caught", augh spells /aw/.', 'We caught six-sided snowflakes on dark cloth.'),
    hw('taught', '2', ['t', 'augh', 't'], ['t', 'aw', 't'], [1], 'In "taught", augh spells /aw/.', 'The broken bridge taught them to add triangles.'),
    hw('eight', '2', ['eigh', 't'], ['ay', 't'], [0], 'In "eight", the letters eigh spell long /ay/.', 'The bus stops eight blocks from the school.'),
    hw('build', '2', ['b', 'ui', 'l', 'd'], ['b', 'i', 'l', 'd'], [1], 'In "build", the u is silent and ui says short /i/.', 'Beavers build sturdy lodges in calm ponds.'),
    hw('built', '2', ['b', 'ui', 'l', 't'], ['b', 'i', 'l', 't'], [1], 'In "built", the u is silent and ui says short /i/.', 'Water towers are built on the highest hill.'),
    hw('guess', '2', ['gu', 'e', 'ss'], ['g', 'e', 's'], [0], 'In "guess", gu keeps g hard /g/ with a silent u.', 'Long ago people could only guess the weather.'),
    hw('guard', '2', ['gu', 'ar', 'd'], ['g', 'ar', 'd'], [0], 'In "guard", the u after g is silent.', 'The crossing guard lifts the red sign high.'),
    hw('guide', '2', ['gu', 'i', 'de'], ['g', 'ie', 'd'], [0], 'In "guide", gu keeps g hard with a silent u.', 'Stiff owl face feathers guide sounds to the ears.'),
    hw('listen', '2', ['l', 'i', 'st', 'en'], ['l', 'i', 's', 'n'], [2], 'In "listen", the letter t is silent.', 'Stop at the curb and listen for cars.'),
    hw('often', '2', ['o', 'f', 't', 'en'], ['aw', 'f', '', 'n'], [2], 'In "often", the letter t is silent for most speakers.', 'After rain we often spot snails on sidewalks.'),
    hw('answer', '2', ['a', 'n', 'sw', 'er'], ['a', 'n', 's', 'er'], [2], 'In "answer", the letter w is silent.', 'Cite one sentence to support your answer.'),
    hw('island', '2', ['i', 'sl', 'a', 'n', 'd'], ['ie', 'l', 'u', 'n', 'd'], [1], 'In "island", the letter s is silent.', 'Undersea volcanoes slowly build a new island.'),
    hw('hour', '2', ['h', 'our'], ['ow', 'er'], [0], 'In "hour", the opening h is silent.', 'The dough rested for an hour in a warm spot.'),
    hw('honest', '2', ['h', 'o', 'n', 'e', 'st'], ['o', 'n', 'i', 's', 't'], [0], 'In "honest", the opening h is silent.', 'Honest measurements make every science test fair.'),
    hw('climb', '2', ['c', 'l', 'i', 'mb'], ['k', 'l', 'ie', 'm'], [3], 'In "climb", the final b in mb is silent.', 'Young dragonflies climb stems to dry their wings.'),
    hw('thumb', '2', ['th', 'u', 'mb'], ['th', 'u', 'm'], [2], 'In "thumb", the final b in mb is silent.', 'A mitten keeps your thumb warm in winter.'),
    hw('sign', '2', ['s', 'i', 'gn'], ['s', 'ie', 'n'], [2], 'In "sign", the g in gn is silent and i is long.', 'Each library shelf has a clear sign.'),
    hw('write', '2', ['wr', 'i', 'te'], ['r', 'ie', 't'], [0], 'In "write", the w in wr is silent.', 'We write pond observations in our class books.'),
    hw('whole', '2', ['wh', 'o', 'le'], ['h', 'oa', 'l'], [0], 'In "whole", wh says /h/ with a silent w.', 'Some owls swallow small prey whole.'),
    hw('always', '2', ['al', 'w', 'ay', 's'], ['aw', 'l', 'w', 'ay', 'z'], [0, 3], 'In "always", al says /awl/ and final s says /z/.', 'Always cross at the corner inside white lines.'),
  ];

  // Curated phonics-stage 1-sound-swap word chains (guaranteed valid English words in word_audio_shards)
  var CURATED_CHAINS = {
    cvc_short_a: {
      id: 'cvc_short_a',
      title: 'Short a & i Word Chain',
      pattern: 'CVC Short Vowels',
      steps: [
        { word: 'cat', graphemes: ['c', 'a', 't'] },
        { word: 'hat', graphemes: ['h', 'a', 't'] },
        { word: 'hit', graphemes: ['h', 'i', 't'] },
        { word: 'sit', graphemes: ['s', 'i', 't'] },
        { word: 'sip', graphemes: ['s', 'i', 'p'] },
        { word: 'map', graphemes: ['m', 'a', 'p'] },
      ],
    },
    cvc_mixed: {
      id: 'cvc_mixed',
      title: 'Short Vowel Swap Chain',
      pattern: 'CVC All Short Vowels',
      steps: [
        { word: 'bug', graphemes: ['b', 'u', 'g'] },
        { word: 'big', graphemes: ['b', 'i', 'g'] },
        { word: 'bag', graphemes: ['b', 'a', 'g'] },
        { word: 'bat', graphemes: ['b', 'a', 't'] },
        { word: 'bet', graphemes: ['b', 'e', 't'] },
        { word: 'bed', graphemes: ['b', 'e', 'd'] },
      ],
    },
    digraphs: {
      id: 'digraphs',
      title: 'Digraph Word Chain (sh, ch, th, ck)',
      pattern: 'Consonant Digraphs',
      steps: [
        { word: 'ship', graphemes: ['sh', 'i', 'p'] },
        { word: 'chip', graphemes: ['ch', 'i', 'p'] },
        { word: 'chop', graphemes: ['ch', 'o', 'p'] },
        { word: 'shop', graphemes: ['sh', 'o', 'p'] },
        { word: 'shot', graphemes: ['sh', 'o', 't'] },
        { word: 'shut', graphemes: ['sh', 'u', 't'] },
      ],
    },
    silent_e: {
      id: 'silent_e',
      title: 'Silent-e Long Vowel Chain',
      pattern: 'VCe Long Vowels',
      steps: [
        { word: 'cake', graphemes: ['c', 'a', 'k', 'e'] },
        { word: 'lake', graphemes: ['l', 'a', 'k', 'e'] },
        { word: 'make', graphemes: ['m', 'a', 'k', 'e'] },
        { word: 'mate', graphemes: ['m', 'a', 't', 'e'] },
        { word: 'late', graphemes: ['l', 'a', 't', 'e'] },
        { word: 'line', graphemes: ['l', 'i', 'n', 'e'] },
      ],
    },
    vowel_teams: {
      id: 'vowel_teams',
      title: 'Vowel Team Chain (ai, oa, ee)',
      pattern: 'Vowel Teams',
      steps: [
        { word: 'rain', graphemes: ['r', 'ai', 'n'] },
        { word: 'pain', graphemes: ['p', 'ai', 'n'] },
        { word: 'paid', graphemes: ['p', 'ai', 'd'] },
        { word: 'raid', graphemes: ['r', 'ai', 'd'] },
        { word: 'road', graphemes: ['r', 'oa', 'd'] },
        { word: 'toad', graphemes: ['t', 'oa', 'd'] },
        { word: 'load', graphemes: ['l', 'oa', 'd'] },
      ],
    },
    blend_st_tr: {
      id: 'blend_st_tr',
      title: 'Consonant Blends Word Chain (sl, cl, fl)',
      pattern: 'Initial Blends',
      steps: [
        { word: 'slip', graphemes: ['s', 'l', 'i', 'p'] },
        { word: 'slap', graphemes: ['s', 'l', 'a', 'p'] },
        { word: 'clap', graphemes: ['c', 'l', 'a', 'p'] },
        { word: 'clip', graphemes: ['c', 'l', 'i', 'p'] },
        { word: 'flip', graphemes: ['f', 'l', 'i', 'p'] },
        { word: 'flop', graphemes: ['f', 'l', 'o', 'p'] },
      ],
    },
    r_controlled_ar_or: {
      id: 'r_controlled_ar_or',
      title: 'R-Controlled Vowel Chain (ar / or)',
      pattern: 'R-Controlled Vowels',
      steps: [
        { word: 'barn', graphemes: ['b', 'ar', 'n'] },
        { word: 'born', graphemes: ['b', 'or', 'n'] },
        { word: 'corn', graphemes: ['c', 'or', 'n'] },
        { word: 'cord', graphemes: ['c', 'or', 'd'] },
        { word: 'card', graphemes: ['c', 'ar', 'd'] },
        { word: 'cart', graphemes: ['c', 'ar', 't'] },
      ],
    },
    diphthong_oi_ou: {
      id: 'diphthong_oi_ou',
      title: 'Diphthongs Word Chain (oi / ou)',
      pattern: 'Diphthongs oi / ou',
      steps: [
        { word: 'boil', graphemes: ['b', 'oi', 'l'] },
        { word: 'soil', graphemes: ['s', 'oi', 'l'] },
        { word: 'coil', graphemes: ['c', 'oi', 'l'] },
        { word: 'toil', graphemes: ['t', 'oi', 'l'] },
        { word: 'foil', graphemes: ['f', 'oi', 'l'] },
        { word: 'foul', graphemes: ['f', 'ou', 'l'] },
      ],
    },
    final_digraph_ck_ng: {
      id: 'final_digraph_ck_ng',
      title: 'Final -ck Digraph & Vowel Chain',
      pattern: 'Final Digraph -ck',
      steps: [
        { word: 'back', graphemes: ['b', 'a', 'ck'] },
        { word: 'pack', graphemes: ['p', 'a', 'ck'] },
        { word: 'sack', graphemes: ['s', 'a', 'ck'] },
        { word: 'sock', graphemes: ['s', 'o', 'ck'] },
        { word: 'lock', graphemes: ['l', 'o', 'ck'] },
        { word: 'luck', graphemes: ['l', 'u', 'ck'] },
      ],
    },
    vce_long_i_o: {
      id: 'vce_long_i_o',
      title: 'Silent-e Long i & o Chain',
      pattern: 'VCe Long i / o',
      steps: [
        { word: 'ride', graphemes: ['r', 'i', 'd', 'e'] },
        { word: 'hide', graphemes: ['h', 'i', 'd', 'e'] },
        { word: 'side', graphemes: ['s', 'i', 'd', 'e'] },
        { word: 'wide', graphemes: ['w', 'i', 'd', 'e'] },
        { word: 'wipe', graphemes: ['w', 'i', 'p', 'e'] },
        { word: 'ripe', graphemes: ['r', 'i', 'p', 'e'] },
        { word: 'rope', graphemes: ['r', 'o', 'p', 'e'] },
      ],
    },
  };

  var CHAIN_ALIASES = {
    digraph_sh_ch: 'digraphs',
    vce_long_a: 'silent_e',
    vowel_team_ea_oa: 'vowel_teams',
  };

  function getWord(w) {
    var key = String(w || '').trim().toLowerCase();
    for (var i = 0; i < HEART_WORDS.length; i++) {
      if (HEART_WORDS[i].word === key) return HEART_WORDS[i];
    }
    return null;
  }

  function getTier(tier) {
    var t = String(tier || 'all').trim().toLowerCase();
    if (t === 'all') return HEART_WORDS.slice();
    return HEART_WORDS.filter(function (w) { return w.tier === t; });
  }

  // Build 1-sound-swap chain items from a curated chain id or custom step list.
  function buildWordChainItems(chainIdOrSteps) {
    var resolvedKey = typeof chainIdOrSteps === 'string'
      ? (CURATED_CHAINS[chainIdOrSteps] ? chainIdOrSteps : (CHAIN_ALIASES[chainIdOrSteps] || 'cvc_short_a'))
      : '';
    var spec = typeof chainIdOrSteps === 'string'
      ? (CURATED_CHAINS[resolvedKey] || CURATED_CHAINS.cvc_short_a)
      : (Array.isArray(chainIdOrSteps) ? { id: 'custom', title: 'Custom Word Chain', pattern: 'Word Chaining', steps: chainIdOrSteps } : CURATED_CHAINS.cvc_short_a);
    var steps = Array.isArray(spec.steps) ? spec.steps : [];
    var items = [];
    for (var i = 0; i < steps.length - 1; i++) {
      var from = steps[i], to = steps[i + 1];
      if (!from || !to || !Array.isArray(from.graphemes) || !Array.isArray(to.graphemes)) continue;
      if (from.graphemes.length !== to.graphemes.length) continue;
      var diffs = [];
      for (var k = 0; k < from.graphemes.length; k++) {
        if (from.graphemes[k] !== to.graphemes[k]) diffs.push(k);
      }
      if (diffs.length !== 1) continue;
      var changeIdx = diffs[0];
      var correctTile = to.graphemes[changeIdx];
      var pool = ['a', 'e', 'i', 'o', 'u', 'm', 's', 't', 'p', 'n', 'b', 'd', 'g', 'h', 'l', 'r', 'sh', 'ch', 'ai', 'oa'];
      var choices = [correctTile];
      for (var p = 0; p < pool.length && choices.length < 4; p++) {
        var cand = pool[(p + i * 3 + changeIdx) % pool.length];
        if (cand !== correctTile && cand !== from.graphemes[changeIdx] && choices.indexOf(cand) < 0) choices.push(cand);
      }
      items.push({
        id: 'wc-' + (i + 1),
        word: to.word,
        fromWord: from.word,
        fromGraphemes: from.graphemes.slice(),
        toGraphemes: to.graphemes.slice(),
        changeIndex: changeIdx,
        correctTile: correctTile,
        tileChoices: choices,
        pattern: spec.pattern,
      });
    }
    return { title: spec.title, pattern: spec.pattern, items: items };
  }

  // Pull a pattern-matched decodable mini-story from packets_pathway_minibooks.js (WWC K-3 Rec 4).
  function buildConnectedDecodableStage(stepNumber, minibooksMod) {
    var mb = minibooksMod || (typeof globalThis !== 'undefined' && globalThis.AlloPathwayMiniBooks) || null;
    if (!mb && typeof require === 'function') {
      try { mb = require('./packets_pathway_minibooks.js'); } catch (_) {}
    }
    var step = Math.max(1, Math.min(10, Math.round(Number(stepNumber) || 3)));
    var book = mb && mb.MINI_BOOKS && mb.MINI_BOOKS[String(step)];
    if (!book || !Array.isArray(book.pages) || !book.pages.length) return null;
    var sentences = book.pages.map(function (pg) { return String(pg.text || '').trim(); }).filter(Boolean);
    var focusWords = [];
    book.pages.forEach(function (pg) {
      (Array.isArray(pg.focusWords) ? pg.focusWords : []).forEach(function (w) {
        if (w && focusWords.indexOf(w) < 0) focusWords.push(w);
      });
    });
    return {
      step: step,
      title: book.title || 'Connected Decodable Story',
      patternFocus: book.patternFocus || 'Decodable text practice',
      sentences: sentences,
      focusWords: focusWords,
      checkPrompt: 'Which focus word appeared in this decodable story?',
      checkChoices: focusWords.slice(0, 1).concat(['elephant', 'umbrella', 'telescope']).slice(0, 4),
      checkAnswer: focusWords[0] || '',
    };
  }

  // Build optional 3-pair zero-deficit L1 minimal-pair listening warm-up using packets_l1_phonology.js.
  function buildL1WarmupPairs(langCode, l1Mod) {
    var l1 = l1Mod || (typeof globalThis !== 'undefined' && globalThis.AlloPacketL1Phonology) || null;
    if (!l1 && typeof require === 'function') {
      try { l1 = require('./packets_l1_phonology.js'); } catch (_) {}
    }
    if (!l1 || typeof l1.getLanguage !== 'function') return [];
    var prof = l1.getLanguage(langCode);
    if (!prof || !Array.isArray(prof.patterns)) return [];
    var pairs = [];
    prof.patterns.forEach(function (pat) {
      if (pairs.length >= 3) return;
      var raw = String(pat.examplePair || '');
      var parts = raw.split(/\s*\/\s*/).map(function (s) { return s.replace(/[^a-zA-Z]/g, '').toLowerCase(); }).filter(Boolean);
      if (parts.length >= 2) {
        pairs.push({
          wordA: parts[0],
          wordB: parts[1],
          label: pat.label || 'Listening contrast',
          tip: 'Listen closely to the difference between "' + parts[0] + '" and "' + parts[1] + '".',
        });
      }
    });
    return pairs;
  }

  var AUDIO_URI_RE = /^data:audio\/[a-z0-9.+-]+(?:;[a-z0-9=.+-]+)*;base64,[A-Za-z0-9+/=]+$/i;
  var _nodeWordIdx = null;
  var _nodeShardCache = Object.create(null);
  var _nodeBookAudioCache = Object.create(null);

  function isValidAudioUri(val) {
    return typeof val === 'string' && AUDIO_URI_RE.test(val);
  }

  function resolveBundledWordClips(words, explicitClips) {
    var out = Object.create(null);
    if (explicitClips && typeof explicitClips === 'object') {
      Object.keys(explicitClips).forEach(function (k) {
        if (isValidAudioUri(explicitClips[k])) out[String(k).toLowerCase()] = explicitClips[k];
      });
      return out;
    }
    if (typeof require !== 'function' || typeof process === 'undefined' || !process.versions || !process.versions.node) return out;
    try {
      var fs = require('node:fs');
      var path = require('node:path');
      var rootDir = typeof __dirname === 'string' ? __dirname : process.cwd();
      if (!_nodeWordIdx) {
        var idxPath = path.join(rootDir, 'word_audio_shards', 'index.json');
        if (fs.existsSync(idxPath)) {
          _nodeWordIdx = JSON.parse(fs.readFileSync(idxPath, 'utf8'));
        }
      }
      if (!_nodeWordIdx || !_nodeWordIdx.words || !_nodeWordIdx.shards) return out;
      (Array.isArray(words) ? words : []).forEach(function (rawW) {
        var w = String(rawW || '').trim().toLowerCase();
        if (!w || out[w]) return;
        var sk = Object.prototype.hasOwnProperty.call(_nodeWordIdx.words, w) ? _nodeWordIdx.words[w] : null;
        var sh = typeof sk === 'string' && Object.prototype.hasOwnProperty.call(_nodeWordIdx.shards, sk) ? _nodeWordIdx.shards[sk] : null;
        if (!sh || !sh.file) return;
        if (!_nodeShardCache[sh.file]) {
          var fp = path.join(rootDir, 'word_audio_shards', sh.file);
          if (fs.existsSync(fp)) {
            _nodeShardCache[sh.file] = JSON.parse(fs.readFileSync(fp, 'utf8'));
          }
        }
        var bag = _nodeShardCache[sh.file];
        var map = bag && bag.words && typeof bag.words === 'object' ? bag.words : bag;
        var clip = map && Object.prototype.hasOwnProperty.call(map, w) ? map[w] : '';
        if (isValidAudioUri(clip)) out[w] = clip;
      });
    } catch (_) {}
    return out;
  }

  function resolveMiniBookPagesAudio(step, explicitBookAudio) {
    var sNum = Math.max(1, Math.min(16, Math.round(Number(step) || 3)));
    var pickFromBank = function (bankObj) {
      if (!bankObj || typeof bankObj !== 'object') return null;
      if (Array.isArray(bankObj)) return bankObj;
      var keys = Object.keys(bankObj);
      for (var i = 0; i < keys.length; i++) {
        var chunk = bankObj[keys[i]];
        if (chunk && chunk.books && Array.isArray(chunk.books[String(sNum)])) return chunk.books[String(sNum)];
      }
      if (bankObj.books && Array.isArray(bankObj.books[String(sNum)])) return bankObj.books[String(sNum)];
      return null;
    };
    var found = pickFromBank(explicitBookAudio) || pickFromBank(root && root.AlloPathwayBookAudio);
    if (found) return found;
    if (typeof require !== 'function' || typeof process === 'undefined' || !process.versions || !process.versions.node) return null;
    try {
      var fs = require('node:fs');
      var path = require('node:path');
      var rootDir = typeof __dirname === 'string' ? __dirname : process.cwd();
      var file = sNum <= 4 ? 'steps_01_04.js' : (sNum <= 8 ? 'steps_05_08.js' : (sNum <= 12 ? 'steps_09_12.js' : 'steps_13_16.js'));
      if (!_nodeBookAudioCache[file]) {
        var fp = path.join(rootDir, 'packets_pathway_book_audio', file);
        if (fs.existsSync(fp)) {
          var box = {};
          new Function('window', fs.readFileSync(fp, 'utf8')).call(box, box);
          _nodeBookAudioCache[file] = box.AlloPathwayBookAudio || {};
        }
      }
      return pickFromBank(_nodeBookAudioCache[file]);
    } catch (_) {
      return null;
    }
  }

  function buildHeartWordsPacket(opts) {
    var o = opts || {};
    var loader = o.loader || (typeof globalThis !== 'undefined' && globalThis.AlloWordSoundsTakeHome) || null;
    if (!loader || typeof loader.buildHtml !== 'function') throw new Error('buildHeartWordsPacket requires AlloWordSoundsTakeHome loader.');
    var list = Array.isArray(o.words) && o.words.length
      ? o.words.map(function (w) { return typeof w === 'string' ? getWord(w) : w; }).filter(Boolean)
      : getTier(o.tier || 'k').slice(0, Number(o.count) || 8);
    if (!list.length) throw new Error('No Heart Words found for this selection.');
    var isCheck = o.mode === 'check' || o.mode === 'probe';
    var audio = {};
    var l1Lang = o.l1WarmupLang || (o.includeL1Warmup ? o.l1Lang : '');
    var l1Pairs = (!isCheck && l1Lang) ? buildL1WarmupPairs(l1Lang, o.l1Module || o.l1Phonology) : [];
    var wordsWanted = list.map(function (w) { return w.word; });
    l1Pairs.forEach(function (pair) { wordsWanted.push(pair.wordA, pair.wordB); });
    var clips = resolveBundledWordClips(wordsWanted, o.clips);
    var adapter = loader.CHECK_ADAPTERS.heart_words;
    var clippedItems = 0;
    var items = list.map(function (w, idx) {
      var clipId = '';
      var wk = w.word.toLowerCase();
      var rawClip = clips[wk];
      if (isValidAudioUri(rawClip)) {
        clipId = 'hw_' + wk.replace(/[^a-z0-9]/g, '_');
        audio[clipId] = rawClip;
        clippedItems++;
      }
      var raw = {
        id: 'hw-' + (idx + 1),
        word: w.word,
        graphemes: w.graphemes,
        phonemes: w.phonemes,
        heartIndices: w.heartIndices,
        heartRule: w.heartRule,
        sentence: w.sentence,
        wordAudio: clipId,
        check: isCheck,
      };
      var prep = adapter.prepare(raw);
      return isCheck ? raw : Object.assign({ id: raw.id }, prep.item, { target: prep.item.answer });
    });
    var blocks = [];
    if (l1Pairs.length && loader.CHECK_ADAPTERS.contrast_warmup) {
      var wpItems = l1Pairs.map(function (pair, i) {
        var cidA = '', cidB = '';
        if (isValidAudioUri(clips[pair.wordA])) { cidA = 'l1_' + pair.wordA.replace(/[^a-z0-9]/g, '_'); audio[cidA] = clips[pair.wordA]; }
        if (isValidAudioUri(clips[pair.wordB])) { cidB = 'l1_' + pair.wordB.replace(/[^a-z0-9]/g, '_'); audio[cidB] = clips[pair.wordB]; }
        var prep = loader.CHECK_ADAPTERS.contrast_warmup.prepare({ id: 'l1-' + (i + 1), wordA: pair.wordA, wordB: pair.wordB, wordAAudio: cidA, wordBAudio: cidB, label: pair.label, tip: pair.tip });
        return Object.assign({ id: 'l1-' + (i + 1) }, prep.item, { target: prep.item.answer });
      });
      blocks.push({ activity: 'contrast_warmup', items: wpItems });
    }
    blocks.push({ activity: 'heart_words', items: items });
    if (!isCheck && o.includeDecodableTransfer) {
      var dec = buildConnectedDecodableStage(o.decodableStep || 3, o.minibooks);
      if (dec && loader.CHECK_ADAPTERS.decodable_transfer) {
        var decPagesAudio = resolveMiniBookPagesAudio(dec.step, o.bookAudio);
        if (Array.isArray(decPagesAudio) && decPagesAudio.length) {
          var decSents = [];
          decPagesAudio.forEach(function (pgA, pi) {
            if (pgA && isValidAudioUri(pgA.src)) {
              var dcid = 'dec_s' + dec.step + '_p' + (pi + 1);
              audio[dcid] = pgA.src;
              decSents.push(dcid);
            }
          });
          if (decSents.length) dec.sentenceAudio = decSents;
        }
        var decPrep = loader.CHECK_ADAPTERS.decodable_transfer.prepare(dec);
        blocks.push({ activity: 'decodable_transfer', items: [Object.assign({ id: 'dec-1' }, decPrep.item, { target: decPrep.item.answer })] });
      }
    }
    var needCheckReadAloud = isCheck && (o.allowReadAloudInCheck === true || clippedItems < items.length);
    var lesson = {
      schema: 'alloflow-take-home-lesson/v2',
      player: 'alloflow-word-sounds-take-home/2',
      lessonId: 'heart-words-' + String(o.tier || 'custom') + (isCheck ? '-check' : '-practice'),
      revision: 'r1',
      language: 'en',
      title: String(o.title || (isCheck ? 'Heart Words Check' : 'Heart Words Orthographic Practice')).slice(0, 100),
      mode: isCheck ? 'probe' : 'practice',
      blocks: blocks,
      audio: audio,
      images: {},
      submit: null,
    };
    if (isCheck) {
      lesson.form = 'Form A';
      lesson.check = { measure: 'heart_words_items', scoreUnit: 'items_correct', scoringVersion: 1, formVersion: 1, allowSkip: false };
      if (needCheckReadAloud) lesson.check.readAloudAccommodation = true;
    }
    var html = loader.buildHtml(lesson, { readAloud: !isCheck || needCheckReadAloud, core: isCheck ? undefined : { soundAnswerMatches: function (g, a) { return String(g) === String(a); } } });
    return { html: html, lesson: lesson, wordCount: list.length, audioClipCount: Object.keys(audio).length };
  }

  function buildWordChainPacket(opts) {
    var o = opts || {};
    var loader = o.loader || (typeof globalThis !== 'undefined' && globalThis.AlloWordSoundsTakeHome) || null;
    if (!loader || typeof loader.buildHtml !== 'function') throw new Error('buildWordChainPacket requires AlloWordSoundsTakeHome loader.');
    var chain = buildWordChainItems(o.chainId || o.steps || 'cvc_short_a');
    var isCheck = o.mode === 'check' || o.mode === 'probe';
    var adapter = loader.CHECK_ADAPTERS.word_chain;
    var wordsWanted = [];
    chain.items.forEach(function (it) { wordsWanted.push(it.fromWord, it.word); });
    var clips = resolveBundledWordClips(wordsWanted, o.clips);
    var audio = {};
    var items = chain.items.map(function (it) {
      var fk = String(it.fromWord || '').toLowerCase(), wk = String(it.word || '').toLowerCase();
      var fromCid = '', wordCid = '';
      if (isValidAudioUri(clips[fk])) { fromCid = 'wc_' + fk.replace(/[^a-z0-9]/g, '_'); audio[fromCid] = clips[fk]; }
      if (isValidAudioUri(clips[wk])) { wordCid = 'wc_' + wk.replace(/[^a-z0-9]/g, '_'); audio[wordCid] = clips[wk]; }
      var raw = Object.assign({}, it, { fromAudio: fromCid, wordAudio: wordCid, check: isCheck });
      var prep = adapter.prepare(raw);
      return isCheck ? raw : Object.assign({ id: raw.id }, prep.item, { target: prep.item.answer });
    });
    var blocks = [{ activity: 'word_chain', items: items }];
    if (!isCheck && o.includeDecodableTransfer) {
      var dec = buildConnectedDecodableStage(o.decodableStep || 3, o.minibooks);
      if (dec && loader.CHECK_ADAPTERS.decodable_transfer) {
        var decPagesAudio = resolveMiniBookPagesAudio(dec.step, o.bookAudio);
        if (Array.isArray(decPagesAudio) && decPagesAudio.length) {
          var decSents = [];
          decPagesAudio.forEach(function (pgA, pi) {
            if (pgA && isValidAudioUri(pgA.src)) {
              var dcid = 'dec_s' + dec.step + '_p' + (pi + 1);
              audio[dcid] = pgA.src;
              decSents.push(dcid);
            }
          });
          if (decSents.length) dec.sentenceAudio = decSents;
        }
        var decPrep = loader.CHECK_ADAPTERS.decodable_transfer.prepare(dec);
        blocks.push({ activity: 'decodable_transfer', items: [Object.assign({ id: 'dec-1' }, decPrep.item, { target: decPrep.item.answer })] });
      }
    }
    var needCheckReadAloud = isCheck && o.allowReadAloudInCheck === true;
    var lesson = {
      schema: 'alloflow-take-home-lesson/v2',
      player: 'alloflow-word-sounds-take-home/2',
      lessonId: 'word-chain-' + String(o.chainId || 'custom') + (isCheck ? '-check' : '-practice'),
      revision: 'r1',
      language: 'en',
      title: String(o.title || (chain.title + (isCheck ? ' Check' : ' Practice'))).slice(0, 100),
      mode: isCheck ? 'probe' : 'practice',
      blocks: blocks,
      audio: audio,
      images: {},
      submit: null,
    };
    if (isCheck) {
      lesson.form = 'Form A';
      lesson.check = { measure: 'word_chain_items', scoreUnit: 'items_correct', scoringVersion: 1, formVersion: 1, allowSkip: false };
      if (needCheckReadAloud) lesson.check.readAloudAccommodation = true;
    }
    var html = loader.buildHtml(lesson, { readAloud: !isCheck || needCheckReadAloud, core: isCheck ? undefined : { soundAnswerMatches: function (g, a) { return String(g) === String(a); } } });
    return { html: html, lesson: lesson, stepCount: items.length, audioClipCount: Object.keys(audio).length };
  }

  var SBD_GRAPHEME_RE = /eigh|igh|ough|augh|tch|dge|ch|sh|th|wh|ph|ck|ng|qu|ee|ea|ai|ay|oa|oe|oo|ou|ow|oi|oy|au|aw|ar|er|ir|or|ur|ll|ss|ff|zz|[a-z]/gi;

  function splitSoundBoxes(word) {
    var clean = String(word || '').toLowerCase().replace(/[^a-z]/g, '');
    if (!clean) return [];
    var hw = getWord(clean);
    if (hw && Array.isArray(hw.graphemes) && hw.graphemes.length) return hw.graphemes.slice();
    // In these chains and mini-books a silent e shares the preceding box.
    // Keep the written word in order without asking for a sound of its own.
    if (/^(?:cake|lake|make|mate|late|line|ride|hide|side|wide|wipe|ripe|rope|kate|rode|bike|dave|kite)$/.test(clean)) {
      return [clean[0], clean[1], clean.slice(2)];
    }
    if (clean === 'notebook') return ['n', 'o', 'te', 'b', 'oo', 'k'];
    if (clean === 'gentle') return ['g', 'e', 'n', 't', 'le'];
    if (clean === 'maple') return ['m', 'a', 'p', 'le'];
    return clean.match(SBD_GRAPHEME_RE) || clean.split('');
  }

  function buildSoundBoxDictationPacket(opts) {
    var o = opts || {};
    var loader = o.loader || (typeof globalThis !== 'undefined' && globalThis.AlloWordSoundsTakeHome) || null;
    if (!loader || typeof loader.buildHtml !== 'function' || !loader.CHECK_ADAPTERS || !loader.CHECK_ADAPTERS.sound_box_dictation) {
      throw new Error('buildSoundBoxDictationPacket requires AlloWordSoundsTakeHome loader with sound_box_dictation.');
    }
    var isCheck = o.mode === 'check' || o.mode === 'probe';
    var rawEntries = Array.isArray(o.entries) && o.entries.length
      ? o.entries
      : (Array.isArray(o.words) && o.words.length
        ? o.words.map(function (w) { return typeof w === 'string' ? { word: w } : w; })
        : HEART_WORDS.slice(0, 8).map(function (h) { return { word: h.word, boxes: h.graphemes, sentence: h.sentence, rule: h.heartRule }; }));
    var wordsWanted = rawEntries.slice(0, 20).map(function (ent) {
      return ent && ent.word ? String(ent.word).trim().toLowerCase().replace(/[^a-z']/g, '') : '';
    }).filter(Boolean);
    var clips = resolveBundledWordClips(wordsWanted, o.clips);
    var audio = {};
    var adapter = loader.CHECK_ADAPTERS.sound_box_dictation;
    var items = [];
    var clippedItems = 0;
    rawEntries.slice(0, 20).forEach(function (ent, idx) {
      if (!ent || !ent.word) return;
      var w = String(ent.word).trim().toLowerCase().replace(/[^a-z']/g, '');
      if (!w) return;
      var boxes = Array.isArray(ent.boxes) && ent.boxes.length
        ? ent.boxes.map(function (b) { return String(b).replace(/_/g, '').trim().toLowerCase(); }).filter(Boolean)
        : splitSoundBoxes(w);
      if (!boxes.length) return;
      var hw = getWord(w);
      var clipId = '';
      if (isValidAudioUri(clips[w])) {
        clipId = 'sbd_' + w.replace(/[^a-z0-9]/g, '_');
        audio[clipId] = clips[w];
        clippedItems++;
      }
      var raw = {
        id: 'sbd-' + (idx + 1),
        word: w,
        boxes: boxes,
        sentence: String(ent.sentence || (hw && hw.sentence) || ''),
        rule: String(ent.rule || (hw && hw.heartRule) || ''),
        wordAudio: clipId,
        check: isCheck,
      };
      var prep = adapter.prepare(raw);
      if (prep && prep.item) {
        items.push(isCheck ? raw : Object.assign({ id: raw.id }, prep.item, { target: prep.item.word }));
      }
    });
    if (!items.length) throw new Error('No valid dictation words provided.');
    var blocks = [{ activity: 'sound_box_dictation', items: items }];
    var activityTitles = { sound_box_dictation: 'Sound-Box Dictation' };
    var transferCount = 0;
    if (!isCheck && o.includeSentenceTransfer !== false && loader.CHECK_ADAPTERS.decodable_transfer) {
      var taughtWords = items.map(function (it) { return it.word; });
      var transferItems = [];
      items.forEach(function (it, idx) {
        if (transferItems.length >= 4 || !it.sentence) return;
        var re = new RegExp('\\b' + it.word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b', 'i');
        if (!re.test(it.sentence)) return;
        var blanked = it.sentence.replace(new RegExp(re.source, 'gi'), '___');
        var distractors = taughtWords.filter(function (w) { return w !== it.word; }).slice(0, 3);
        var fallbackPool = ['said', 'from', 'have', 'they', 'ship', 'chat', 'rain', 'boat'];
        for (var fi = 0; fi < fallbackPool.length && distractors.length < 3; fi++) {
          if (fallbackPool[fi] !== it.word && distractors.indexOf(fallbackPool[fi]) < 0) distractors.push(fallbackPool[fi]);
        }
        var choices = [it.word].concat(distractors.slice(0, 3));
        var rot = idx % choices.length;
        choices = choices.slice(rot).concat(choices.slice(0, rot));
        var prepTr = loader.CHECK_ADAPTERS.decodable_transfer.prepare({
          title: 'Complete the sentence',
          sentences: [blanked],
          // The story adapter lists focus words above the choices. A cloze item must keep its missing word hidden.
          focusWords: [],
          checkPrompt: 'Which word fits the blank?',
          checkChoices: choices,
          checkAnswer: it.word,
        });
        if (prepTr && prepTr.item) {
          transferItems.push(Object.assign({ id: 'sbd-tr-' + (idx + 1) }, prepTr.item, { target: prepTr.item.answer }));
        }
      });
      if (transferItems.length) {
        blocks.push({ activity: 'decodable_transfer', items: transferItems });
        activityTitles.decodable_transfer = 'Choose the missing word';
        transferCount = transferItems.length;
      }
    }
    var needCheckReadAloud = isCheck && (o.allowReadAloudInCheck === true || clippedItems < items.length);
    var lesson = {
      schema: 'alloflow-take-home-lesson/v2',
      player: 'alloflow-word-sounds-take-home/2',
      lessonId: 'sound-box-dictation-' + (isCheck ? 'check' : 'practice'),
      revision: 'r1',
      language: 'en',
      title: String(o.title || (isCheck ? 'Sound-Box Dictation Check' : 'Sound-Box Dictation Practice')).slice(0, 100),
      mode: isCheck ? 'probe' : 'practice',
      deviceVoice: true,
      activityTitles: activityTitles,
      blocks: blocks,
      audio: audio,
      images: {},
      submit: null,
    };
    if (isCheck) {
      lesson.form = 'Form A';
      lesson.check = { measure: 'sound_box_dictation_items', scoreUnit: 'items_correct', scoringVersion: 1, formVersion: 1, allowSkip: false };
      if (needCheckReadAloud) lesson.check.readAloudAccommodation = true;
    }
    var silentE = items.some(function (it) { return it.boxes && it.boxes.length === 3 && /^[a-z]e$/.test(it.boxes[2]); });
    var labels = silentE ? { sound_box_dictation_prompt: 'Type one sound per box. Put a silent e with the consonant before it.' } : {};
    if (transferCount) {
      labels.decodable_transfer_directions = 'Read each sentence. Try each choice in the blank.';
      labels.decodable_transfer_correct = 'Yes. That word makes sense in the sentence.';
      labels.decodable_transfer_retry = 'Read it with another word. Which one makes sense?';
      labels.decodable_transfer_missed = 'Read the whole sentence with the missing word.';
    }
    var html = loader.buildHtml(lesson, { labels: labels, readAloud: !isCheck || needCheckReadAloud, core: isCheck ? undefined : { soundAnswerMatches: function (g, a) { return String(g).toLowerCase() === String(a).toLowerCase(); } } });
    return { html: html, lesson: lesson, wordCount: items.length, transferCount: transferCount, audioClipCount: Object.keys(audio).length };
  }

  var api = {
    VERSION: VERSION,
    HEART_WORDS: HEART_WORDS,
    CURATED_CHAINS: CURATED_CHAINS,
    CHAIN_ALIASES: CHAIN_ALIASES,
    getWord: getWord,
    getTier: getTier,
    splitSoundBoxes: splitSoundBoxes,
    resolveBundledWordClips: resolveBundledWordClips,
    resolveMiniBookPagesAudio: resolveMiniBookPagesAudio,
    buildWordChainItems: buildWordChainItems,
    buildConnectedDecodableStage: buildConnectedDecodableStage,
    buildL1WarmupPairs: buildL1WarmupPairs,
    buildHeartWordsPacket: buildHeartWordsPacket,
    buildWordChainPacket: buildWordChainPacket,
    buildSoundBoxDictationPacket: buildSoundBoxDictationPacket,
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root && (typeof root === 'object' || typeof root === 'function')) root.AlloPacketHeartWords = api;
})((typeof window === 'object' && window !== null) ? window
  : ((typeof globalThis === 'object' && globalThis !== null) ? globalThis
    : ((typeof self === 'object' && self !== null) ? self : null)));
