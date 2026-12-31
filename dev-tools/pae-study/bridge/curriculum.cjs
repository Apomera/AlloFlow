'use strict';

// Reference the reviewed course banks by stable id. Only the examples used in the
// short sessions travel with the first screen. The complete banks stay in the library.
module.exports = function curriculum({ phrasebook, prelitPhonics, esol, esolRoleplays, uscisPrep, workforceSpecials, bank }) {
  const find = (rows, id) => {
    const result = rows.find(row => row.id === id);
    if (!result) throw Error('Missing Waitlist Bridge source ' + id);
    return result;
  };
  const cards = {};
  const audio = id => 'pae_audio/' + id + '.mp3';
  const translated = id => 'pae_multilingual_audio/@/' + id + '.mp3';
  const number = n => String(n).padStart(2, '0');
  const sight = {
    name: 1, address: 2, phone: 3, date: 4, signature: 5, open: 6, closed: 7,
    exit: 10, stop: 12, walk: 13, help: 14, work: 15, pay: 16, rent: 17,
    bus: 18, clinic: 19, doctor: 20, school: 21, office: 22, tomorrow: 24,
    morning: 25, afternoon: 26, thanks: 30
  };
  const signs = { emergency: 2, floor: 4, wait: 8, crossing: 9, hospital: 15, pharmacy: 17, wash: 18 };
  for (const [key, n] of Object.entries({ ...sight, ...signs })) {
    const sign = key in signs;
    const id = 'prelit-' + (sign ? 'sign-' : 'sight-') + number(n);
    const row = find(sign ? prelitPhonics.survivalSigns : prelitPhonics.sightWords, id);
    const en = sign ? row.label : row.word;
    const alpha = find(prelitPhonics.alphabet, 'prelit-alpha-' + en[0].toLowerCase());
    cards[key] = {
      en, meaning: row.translations, example: row.spokenScript, image: key,
      audio: audio(row.audioId), native: 'pae_prelit_audio/@/' + row.audioId + '.mp3',
      letter: { text: alpha.spokenScript, cue: alpha.phonemeCue, audio: audio(alpha.audioId) }
    };
  }
  function phrase(id, image) {
    if (cards[id]) return id;
    const row = find(phrasebook.phrases, 'pb-' + id);
    const { en, ...meaning } = row.text;
    cards[id] = { en, meaning, image, audio: translated(row.id).replace('@', 'en'), native: translated(row.id) };
    return id;
  }
  function civic(n, image) {
    const row = find(uscisPrep.readingSentences, 'read-' + number(n));
    cards[row.id] = { en: row.sentence, image, audio: audio('uscis-read-' + row.id) };
    return row.id;
  }
  const byGoal = { english: [], school: [], citizen: [], drive: [], health: [], job: [] };
  const sets = {};
  const challenge = {};
  function advanced(id) {
    if (challenge[id]) return;
    if (id.startsWith('rp-')) {
      const rp = find(esolRoleplays.roleplays, id);
      challenge[id] = rp.turns.map(turn => ({
        prompt: turn.partnerLine, audio: audio('roleplay-' + rp.id + '-' + turn.turnId),
        choices: turn.choices.map(c => c.text), correct: turn.choices.findIndex(c => c.quality === 'best'),
        why: turn.idealSpokenModel
      }));
    } else if (id.startsWith('hiset-')) {
      const row = find(bank.find(t => t.title === 'HiSET').items, id);
      challenge[id] = [{ prompt: row.prompt, audio: 'pae_bridge_audio/ch-' + id + '.mp3', choices: row.choices, correct: row.answerIndex, why: row.rationale }];
    } else if (id.startsWith('sign-')) {
      const { quiz } = find(workforceSpecials.roadSigns, id);
      challenge[id] = [{ prompt: quiz.prompt, audio: 'pae_bridge_audio/ch-' + id + '.mp3', choices: quiz.choices, correct: quiz.answer, why: quiz.explanation }];
    } else {
      const row = find(esol.modules, id);
      challenge[id] = row.questions.map(q => ({
        passage: row.passage, audio: audio('esol-' + row.id), prompt: q.prompt,
        choices: q.choices, correct: q.answerIndex, why: q.explanation
      }));
    }
    if (challenge[id].some(q => !q.audio || !q.choices[q.correct] || !q.why)) throw Error('Invalid practice question for ' + id);
  }
  // Each set teaches one useful phrase, one sound/picture pair and one
  // conversation or real-world decision. The first choices are shuffled at runtime.
  function set(id, skill, opening, word, prompt, options, extra) {
    if (sets[id] || !cards[opening] || !cards[word]?.letter || !prompt || new Set(options).size !== 3) throw Error('Invalid set ' + id);
    if (extra) advanced(extra);
    sets[id] = { skill, opening, word, prompt, options, extra };
    return id;
  }
  const esolIntro = find(esol.modules, 'esol-l1-01');
  cards.intro = { en: esolIntro.shadowing[0], image: 'welcome', audio: 'pae_bridge_audio/intro.mp3' };
  // The original recording names a specific route and a former school location.
  // Use a fictional trip for the same listening and comprehension questions.
  cards.trip = {
    en: 'I take Bus 2 to school. The ride takes about fifteen minutes. I pull the yellow cord before my stop.',
    image: 'bus', audio: 'pae_bridge_audio/trip.mp3'
  };
  const reception = find(esol.modules, 'esol-l1-03');
  for (const [key, row, image] of [['reception', reception, 'clinic'], ['amina', esolIntro, 'name']]) {
    cards[key] = { en: row.passage, image, audio: audio('esol-' + row.id) };
  }
  byGoal.english.push(
    set('hello', 'welcome', phrase('pol-09', 'welcome'), 'name', 'intro', ['@pol-09', '@city-01', '@work-02'], 'esol-l1-01'),
    set('route', 'bus', phrase('city-01', 'bus'), 'bus', 'trip', ['Bus 2', 'Bus 5', 'Bus 10'], 'esol-l1-02'),
    set('visit', 'clinic', phrase('hlth-02', 'clock'), 'clinic', 'hlth-02', ['10:00', '3:00', '9:00'], 'esol-l1-03'),
    set('leave', 'signs', phrase('pol-07', 'directions'), 'exit', 'Which sign shows the way out?', ['EXIT', 'OPEN', 'STOP'], 'esol-l1-02'),
    set('contact', 'forms', phrase('pol-05', 'phone'), 'phone', 'amina', ['207-555-0148', '207-555-0184', '207-555-0145'], 'esol-l1-01'),
    set('ask', 'class', phrase('lab-02', 'slowTalk'), 'help', 'Someone is speaking too fast.', ['@lab-02', '@work-02', '@hlth-02'], 'rp-school'),
    set('library', 'directions', phrase('city-08', 'school'), 'school', 'You want to borrow a book.', ['@city-08', '@hlth-05', '@work-02'], 'esol-l2-02'),
    set('meeting', 'conversation', phrase('hlth-01', 'welcome'), 'doctor', 'reception', ['French', 'Spanish', 'English'], 'rp-clinic'),
    set('fare', 'bus', phrase('city-04', 'pay'), 'pay', 'You want to know the price of a bus ride.', ['@city-04', '@pol-09', '@work-02'], 'esol-l1-02'),
    set('rent', 'forms', phrase('city-03', 'rent'), 'rent', 'You want a receipt after paying rent.', ['@city-07', '@pol-05', '@lab-02'], 'rp-landlord'),
    set('start-work', 'work', phrase('work-01', 'morning'), 'morning', 'Which shift can you work?', ['@work-01', '@hlth-05', '@pol-09'], 'esol-l2-03'),
    set('thanks', 'conversation', phrase('pol-02', 'thanks'), 'thanks', 'A neighbor helps you find your bus.', ['@pol-02', '@city-03', '@hlth-05'], 'rp-school')
  );
  byGoal.school.push(
    set('study', 'class', phrase('lab-11', 'school'), 'school', 'What are you studying for?', ['@lab-11', '@work-02', '@city-03'], 'hiset-032'),
    set('homework', 'reading', phrase('lab-07', 'class'), 'office', 'You need help with homework.', ['@lab-07', '@hlth-05', '@work-01'], 'hiset-028'),
    set('spelling', 'sounds', phrase('pol-03', 'forms'), 'signature', 'You need to write a new word.', ['@pol-03', '@pol-09', '@city-01'], 'hiset-035'),
    set('lab', 'class', phrase('lab-06', 'clock'), 'open', 'You want to know when the lab closes.', ['@lab-06', '@work-02', '@pol-02'], 'hiset-047'),
    set('computer', 'class', phrase('lab-03', 'school'), 'school', 'You need a laptop for class.', ['@lab-03', '@lab-06', '@city-08'], 'hiset-018'),
    set('login', 'class', phrase('lab-05', 'office'), 'help', 'You cannot sign in to the computer.', ['@lab-05', '@pol-03', '@lab-07'], 'hiset-043'),
    set('headphones', 'sounds', phrase('lab-08', 'slowTalk'), 'open', 'You want to practice listening in the lab.', ['@lab-08', '@lab-11', '@pol-05'], 'hiset-068'),
    set('absent', 'class', phrase('lab-12', 'tomorrow'), 'tomorrow', 'You cannot come to class tomorrow.', ['@lab-12', '@lab-06', '@work-01'], 'hiset-087'),
    'ask', 'contact'
  );
  byGoal.citizen.push(
    set('president', 'civics', civic(2, 'citizen'), 'name', civic(1, 'citizen'), ['@read-02', '@read-12', '@read-10']),
    set('states', 'civics', civic(12, 'citizen'), 'address', civic(11, 'citizen'), ['50', '100', '13']),
    set('white-house', 'civics', civic(6, 'citizen'), 'office', civic(5, 'citizen'), ['@read-06', '@read-12', '@read-10']),
    set('senate', 'civics', civic(10, 'citizen'), 'work', civic(9, 'citizen'), ['100', '50', '10']),
    set('vote', 'civics', civic(16, 'citizen'), 'date', civic(15, 'citizen'), ['@read-16', '@read-12', '@read-02']),
    set('freedom', 'civics', civic(18, 'citizen'), 'help', civic(17, 'citizen'), ['@read-18', '@read-12', '@read-06'], 'hiset-091'),
    set('capital', 'civics', civic(13, 'citizen'), 'office', 'read-13', ['Washington, D.C.', 'Portland, Maine', 'New York City'], 'hiset-086'),
    set('flag', 'civics', civic(14, 'citizen'), 'open', 'read-14', ['Red, white, and blue', 'Green and yellow', 'Black and white'], 'hiset-088'),
    set('independence', 'civics', civic(21, 'citizen'), 'date', 'read-21', ['July 4', 'November', 'February']),
    'spelling'
  );
  byGoal.drive.push(
    set('stop', 'road', 'stop', 'stop', 'Which sign has eight sides?', ['STOP', 'EXIT', 'OPEN'], 'sign-stop'),
    set('cross', 'road', 'crossing', 'crossing', 'Who uses a crosswalk?', ['People walking', 'Buses only', 'Parked cars'], 'sign-pedestrian'),
    set('walk', 'signs', 'walk', 'walk', 'Which word means go on foot?', ['Walk', 'Rent', 'Wait'], 'sign-school'),
    set('wait', 'signs', 'wait', 'wait', 'What does the raised hand mean?', ['Wait', 'Run', 'Turn right'], 'sign-yield'),
    set('snow-ban', 'road', phrase('city-09', 'drive'), 'closed', 'Snow is falling tonight in Portland.', ['@city-09', '@city-01', '@city-04'], 'sign-speed-35'),
    set('one-way', 'road', 'exit', 'exit', 'Which direction can you drive on a one-way street?', ['Follow the arrow', 'Either way', 'Reverse only'], 'sign-one-way'),
    set('work-zone', 'road', 'emergency', 'emergency', 'What does an orange diamond road sign mean?', ['Work zone ahead', 'Bus stop', 'Parking lot'], 'sign-work-zone'),
    set('slippery', 'road', 'floor', 'floor', 'What should you do on a wet or icy road?', ['Slow down', 'Drive faster', 'Brake suddenly'], 'sign-slippery'),
    'route', 'leave'
  );
  byGoal.health.push(
    set('hands', 'care', 'wash', 'wash', 'Which sign shows hands and water?', ['WASH HANDS', 'CLOSED', 'EXIT'], 'wf-cna-01'),
    set('pharmacy', 'directions', phrase('hlth-05', 'pharmacy'), 'pharmacy', 'You need to find a pharmacy.', ['@hlth-05', '@city-08', '@lab-06'], 'rp-clinic'),
    set('interpreter', 'care', 'hlth-01', 'hospital', 'A patient needs help understanding English.', ['@hlth-01', '@city-07', '@work-02'], 'wf-cna-01'),
    set('shift', 'work', phrase('work-03', 'clock'), 'work', 'You are starting your shift.', ['@work-03', '@city-03', '@hlth-05'], 'rp-shift'),
    set('medicine', 'care', phrase('hlth-03', 'pharmacy'), 'doctor', 'You need to know when to take your medicine.', ['@hlth-03', '@hlth-05', '@lab-06'], 'esol-l1-03'),
    set('symptoms', 'care', phrase('hlth-04', 'doctor'), 'clinic', 'You feel sick and call the clinic.', ['@hlth-04', '@pol-09', '@city-04'], 'wf-cna-02'),
    set('allergy', 'care', phrase('hlth-06', 'health'), 'hospital', 'A nurse asks if a medicine makes you sick.', ['@hlth-06', '@work-02', '@city-08'], 'wf-cna-02'),
    set('reschedule', 'clinic', phrase('hlth-11', 'clock'), 'afternoon', 'You need to change your clinic appointment time.', ['@hlth-11', '@hlth-02', '@work-12'], 'rp-clinic'),
    'visit', 'meeting'
  );
  byGoal.job.push(
    set('resume', 'interview', phrase('work-02', 'forms'), 'work', 'May I see your resume?', ['@work-02', '@city-04', '@hlth-05'], 'rp-jobfair'),
    'start-work', 'shift',
    set('team', 'interview', phrase('work-07', 'welcome'), 'name', 'Tell me about your experience.', ['@work-07', '@hlth-02', '@lab-02'], 'esol-l3-02'),
    set('schedule', 'work', phrase('work-12', 'date'), 'date', 'You need next week’s schedule.', ['@work-12', '@pol-05', '@city-03'], 'rp-shift'),
    set('job-form', 'forms', phrase('pol-12', 'forms'), 'address', 'You want someone to check your form.', ['@pol-12', '@work-01', '@city-04'], 'wf-office-01'),
    set('payday', 'work', phrase('work-05', 'pay'), 'pay', 'You want to set up direct deposit for your paycheck.', ['@work-05', '@city-03', '@lab-06'], 'rp-bank'),
    set('safety', 'work', phrase('work-06', 'work'), 'help', 'You start a new job site and need the safety rules.', ['@work-06', '@pol-09', '@city-08'], 'wf-trades-01'),
    set('pay-stub', 'forms', phrase('work-09', 'forms'), 'signature', 'Your paycheck amount looks wrong.', ['@work-09', '@work-02', '@hlth-05'], 'esol-l3-01'),
    set('follow-up', 'interview', phrase('work-11', 'thanks'), 'thanks', 'Your job interview just ended.', ['@work-11', '@city-04', '@hlth-02'], 'wf-retail-01')
  );
  phrase('city-07', 'rent');
  for (const row of challenge['esol-l1-02']) {
    row.passage = cards.trip.en;
    row.audio = cards.trip.audio;
  }
  const followups = {
    route: ['busquestion', 'Which bus do I take to school?', 'Listen for the number after “Bus”.'],
    contact: ['phonequestion', 'What is Amina’s phone number?', 'Listen to the last four digits of the phone number.'],
    meeting: ['interpreterquestion', 'Which language does the patient speak?', 'Listen for the language before “interpreter”.'],
    visit: ['timequestion', 'What time is the appointment?', 'Ten o’clock means the clock shows 10:00.']
  };
  for (const [id, s] of Object.entries(sets)) {
    if (['route', 'visit', 'leave', 'stop', 'hands'].includes(id)) s.apply = 'picture';
    if (['contact', 'meeting'].includes(id)) s.apply = 'check';
    if (!cards[s.prompt]) s.audio = 'pae_bridge_audio/prompt-' + id + '.mp3';
    if (followups[id]) {
      const [name, question, why] = followups[id];
      Object.assign(s, { question, why, questionAudio: 'pae_bridge_audio/' + name + '.mp3' });
    }
    for (const option of s.options) {
      if (option.startsWith('@') && !cards[option.slice(1)]) throw Error('Missing answer ' + option);
    }
  }
  return { cards, sets, byGoal, challenge };
};
