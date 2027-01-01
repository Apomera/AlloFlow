// The maker page (packets-make.html): three steps, then one practice file.
// Everything happens in this tab. The only requests are for files on this site, and every one is a plain
// GET that carries no word and no choice: the scripts the page names; at step 3 the sound files listed in
// SOUND_FILES, the same ones whatever is chosen; and, for a word whose recording is in the word store, the
// store's index and the small sound file that holds the word. So the server can see WHICH of those small files
// were asked for (each holds a few dozen words), never which words. With "Include pictures" checked the page
// also gets the picture files, the same ones whatever words are chosen.
// No AI runs here, and there is no account and no cookie. What it keeps on the device is listed under "About this page".
// "Edit this word" (packets-words.js) lets a teacher give a word its sounds, a recording and a picture. That is kept
// by packets_my_words.js in this browser's storage for this site; this page reads it back (getMany) just before it
// makes a file and hands it to the builder as opts.own. None of it is sent anywhere. The microphone is asked for
// only when the teacher presses Record. The page links to packets-pictures.html, the one page that can search
// picture services; it never fetches anything from them itself.
(function () {
  'use strict';

  var STORE_KEY = 'alloflow-packets-maker/1';
  var SHARED_UDL_KEY = 'alloflow-packets-packs-udl/1';
  var SHARED_BI_LANGS = ['es', 'fr', 'zh', 'ar', 'vi', 'pt', 'so', 'ht', 'sw', 'fa', 'ln', 'rw', 'rn', 'ps', 'uk', 'ru', 'hi', 'bn', 'ur', 'ne', 'ko', 'tl'];
  var NWF_STARTER_CVC_WORDS = ['cat', 'map', 'bed', 'pig', 'dog', 'sun', 'hat', 'net', 'red', 'top'];
  var SOUND_CACHE = 'alloflow-packets-sounds-v1';
  var TRY_PAGE = 'packets-try.html';
  // Sizes in bytes as the files are on the site. tests/packets_site_pages.test.js compares them with the
  // files, so the "about N MB" lines stay true. The 11 MB recorded word bank (audio_bank/words.json) is
  // not used in this version: it adds 15 words that the machine-made word bank does not have.
  var SOUND_FILES = [
    { name: 'phonemes', url: 'audio_bank/phonemes.json', bytes: 807782 },
    { name: 'isolation', url: 'audio_bank/isolation.json', bytes: 466884 },
    { name: 'instructions', url: 'audio_bank/instructions.json', bytes: 1928785 },
    { name: 'kokoroWords', url: 'word_audio_kokoro_bank.json', bytes: 10188478 },
    { name: 'gapFill', url: 'audio_bank_kokoro.json', bytes: 412 },
  ];
  var SOUND_BYTES = SOUND_FILES.reduce(function (sum, file) { return sum + file.bytes; }, 0);
  // Pre-generated offline teaching lines & ear-checked transfer nonwords (loaded on demand only when teaching is active).
  var TEACH_AUDIO_FILE = { url: 'audio_bank_teach.json', bytes: 2414449 };
  var NONWORD_AUDIO_FILE = { url: 'audio_bank_nonwords.json', bytes: 399569 };
  // 2026-12-07: spoken directions in a home language. One entry per bank on the site: lang (a home-language
  // code), name, url (the bank file the import tool wrote), bytes (its size), reviewed (true only once a speaker
  // of the language has heard every clip: the bank's own _meta.humanReviewed). A bank that is not reviewed is
  // offered with a notice that says so (owner, 2026-12-07: an interpreter is with the student and corrects a
  // line that is wrong). A language with no entry has no choice on the page, and nothing is fetched for it.
  var DIRECTION_BANKS = [
    { lang: 'pt', name: 'Portuguese (Brazil)', url: 'audio_bank_directions_pt_br.json', bytes: 1485703, reviewed: false },
    // 2026-12-08: Spanish and French, 48 of 48 lines each ("de" and the teaching "como en" recorded again with the French batch).
    { lang: 'es', name: 'Spanish', url: 'audio_bank_directions_es.json', bytes: 1491520, reviewed: false },
    { lang: 'fr', name: 'French', url: 'audio_bank_directions_fr.json', bytes: 1232001, reviewed: false },
    // 2026-12-09: Arabic and Somali, 48 of 48 each (Arabic "the tenth sound" recorded again with the Somali batch).
    { lang: 'ar', name: 'Arabic', url: 'audio_bank_directions_ar.json', bytes: 1383418, reviewed: false },
    { lang: 'so', name: 'Somali', url: 'audio_bank_directions_so.json', bytes: 1395062, reviewed: false },
    // 2026-12-09: Lingala, 48 of 48 lines (its written pack is new the same day; neither checked by a speaker yet).
    { lang: 'ln', name: 'Lingala', url: 'audio_bank_directions_ln.json', bytes: 1699039, reviewed: false },
    // 2026-12-09: Kinyarwanda, 48 of 48 lines (from the 8-language recorder; not checked by a speaker yet).
    { lang: 'rw', name: 'Kinyarwanda', url: 'audio_bank_directions_rw.json', bytes: 1460865, reviewed: false },
    { lang: 'zh', name: 'Chinese', url: 'audio_bank_directions_zh.json', bytes: 1380967, reviewed: false },
    { lang: 'vi', name: 'Vietnamese', url: 'audio_bank_directions_vi.json', bytes: 1308367, reviewed: false },
    { lang: 'ps', name: 'Pashto', url: 'audio_bank_directions_ps.json', bytes: 1499117, reviewed: false },
    { lang: 'fa', name: 'Dari', url: 'audio_bank_directions_fa.json', bytes: 1650992, reviewed: false },
    { lang: 'ht', name: 'Haitian Creole', url: 'audio_bank_directions_ht.json', bytes: 1240936, reviewed: false },
    { lang: 'sw', name: 'Swahili', url: 'audio_bank_directions_sw.json', bytes: 1691757, reviewed: false },
    { lang: 'rn', name: 'Kirundi', url: 'audio_bank_directions_rn.json', bytes: 1453414, reviewed: false },
    { lang: 'uk', name: 'Ukrainian', url: 'audio_bank_directions_uk.json', bytes: 1502544, reviewed: false },
    { lang: 'ru', name: 'Russian', url: 'audio_bank_directions_ru.json', bytes: 1470414, reviewed: false },
    { lang: 'hi', name: 'Hindi', url: 'audio_bank_directions_hi.json', bytes: 1289126, reviewed: false },
    { lang: 'bn', name: 'Bengali', url: 'audio_bank_directions_bn.json', bytes: 1445191, reviewed: false },
    { lang: 'ur', name: 'Urdu', url: 'audio_bank_directions_ur.json', bytes: 1403161, reviewed: false },
    { lang: 'ne', name: 'Nepali', url: 'audio_bank_directions_ne.json', bytes: 1375751, reviewed: false },
    { lang: 'ko', name: 'Korean', url: 'audio_bank_directions_ko.json', bytes: 1693914, reviewed: false },
    { lang: 'tl', name: 'Tagalog', url: 'audio_bank_directions_tl.json', bytes: 1523984, reviewed: false },
  ];
  // The word store: recordings made after the word bank above, cut into many files, with one index that says
  // which file holds which word. The page gets the index, then only the files its practice words need. It
  // follows the index and never works a file name out for itself. The word list (row.shards) says which words
  // are in the store, and how large its largest file is, so a size can be stated before anything is fetched.
  var WORD_STORE_INDEX = 'word_audio_shards/index.json';
  var WORD_STORE_FORMAT = 'alloflow-word-audio-index/1';
  var WORD_FILE_NAME = /^[a-z0-9_][a-z0-9_-]*\.json$/;
  var WORD_SOUNDS_FAILED = 'The sounds for some of your words could not be downloaded. Check the connection, then try again. Your choices are still here.';
  // The most words a file can have: the loader makes at most 40 questions in one activity (MAX_ITEMS in
  // word_sounds_take_home_loader.js), one for each word, and the builder takes at most 40 words when it is
  // given no length. Custom and the words chosen by hand stop here, and the page says so where they do.
  var MAX_WORDS = 40;
  var MAX_TYPED = 60;
  var CUSTOM_WORDS = 10;     // what Custom starts at
  var LIST_PAGE = 100;       // rows of "Choose the words yourself" drawn at a time (a pool can hold 6,000 words)
  var SEEDS = { A: 1, B: 2, C: 3 };
  var VERSIONS = ['A', 'B', 'C'];
  // "Make one for each student": at most this many files in one .zip. Each file is a few megabytes, and the whole
  // .zip is held in the tab's memory while it is made, which a phone or tablet may not have room for.
  var MAX_STUDENTS = 40;
  // The page of a picture license, named beside it in the sources list (the same table as packets-print-cards.js).
  var LICENSE_DEEDS = { 'CC BY-SA 4.0': 'creativecommons.org/licenses/by-sa/4.0' };

  // The usual set in each strand, and what a first visit starts with.
  var USUAL = { syllables_rhyme: ['rhyming'], hearing_sounds: ['isolation', 'blending', 'segmentation'], letters_sounds: ['mapping'], spelling: ['missing_letter', 'spelling_bee'] };
  var QUICK_RECIPES = {
    'blending-cvc': { activities: ['isolation', 'blending', 'segmentation'], stage: 'K early', shapes: ['CVC'] },
    'digraphs-blends': { activities: ['blending', 'segmentation', 'mapping'], stage: 'G1 early', shapes: ['CCVC', 'CVCC'] },
    'spelling-practice': { activities: ['missing_letter', 'orthography', 'spelling_bee'], stage: 'G1 late', shapes: [] },
  };
  var FIRST_VISIT = USUAL.hearing_sounds;
  // 2026-11-16 (owner): a first visit starts at a grade level, not at "Any grade level", so the first words are ones a
  // beginning reader can read (can, get, bed) and not the most common words of all (what, right, could). It is the first
  // row of the default table: three-sound words, one letter for each sound, short vowels. Choices kept from an earlier
  // visit still win (see recall), "Any grade level" among them.
  var FIRST_STAGE = 'K early';
  // Which activities the builder can make but this page holds back is worked out when the page opens, from
  // the word list's recording flags (see heldBackBy). The rule: the builder makes a trial build of the first
  // TRIAL_WORDS words this page lists when nothing is changed (three-sound words, version A), knowing only which
  // words have a recording the page can load. An activity is held back when fewer than half of those words get a
  // question in it and a missing recording is among the reasons. Measured on 2026-11-11: Word Families gets a
  // question for about 15 words in 100, because most word endings (-ug, -ip) have no recording.
  var TRIAL_WORDS = 16;
  var HELD_BACK_REASON = 'not enough recorded sounds yet';
  var CARD_NOTES = { letter_tracing: 'Practice only. It is not scored.' };
  // BEGIN ACTIVITY EXAMPLES (same in packets-make.js and word_sounds_setup_source.jsx; tests/activity_examples.test.js)
  var WS_ACTIVITY_EXAMPLES = {
    rhyming: { q: 'Which word rhymes with cat: hat, dog or sun?', a: 'hat' },
    syllable_counting: { q: 'How many syllables do you hear in rabbit?', a: '2' },
    syllable_blending: { q: 'Listen to the parts rab and bit. What word do they make?', a: 'rabbit' },
    word_families: { q: 'Which words belong to the -at family: hat, mat or sun?', a: 'hat and mat' },
    isolation: { q: 'What is the first sound in sun?', a: '/s/' },
    sound_sort: { q: 'Which words start with /m/: map, moon or cat?', a: 'map and moon' },
    blending: { q: 'Listen to the sounds /k/ /a/ /t/. What word do they make?', a: 'cat' },
    segmentation: { q: 'Say each sound in ship.', a: '/sh/ /i/ /p/' },
    counting: { q: 'How many sounds do you hear in ship?', a: '3' },
    manipulation: { q: 'Say cat. Now change /k/ to /h/.', a: 'hat' },
    mapping: { q: 'Which letters spell each sound in ship?', a: 'sh, i, p' },
    letter_tracing: { q: 'Trace the first letter of sun.', a: '' },
    missing_letter: { q: 'c _ t: which letter is missing?', a: 'a' },
    orthography: { q: 'Hear dog, then spell it with letter tiles.', a: 'd, o, g' },
    word_scramble: { q: 'Unscramble the letters t, a, c to make a word.', a: 'cat' },
    spelling_bee: { q: 'Hear jump, then type it.', a: 'jump' },
    decoding: { q: 'Read fish, then choose its picture.', a: '' },
    read_sentence: { q: 'Finish the sentence: The cat sat on the ___ (mat or run).', a: 'mat' },
    sentence_match: { q: 'Read "The dog is in the box." Which pictures match it?', a: '' },
    read_passage: { q: 'Read a short story, then choose the word that finishes a sentence about it.', a: '' }
  };
  var wsActivityExampleText = function (id) {
    var row = WS_ACTIVITY_EXAMPLES[id];
    return row ? 'Example: ' + row.q + (row.a ? ' Answer: ' + row.a + '.' : '') : '';
  };
  // END ACTIVITY EXAMPLES
  // What students do in each activity, for the one line under a group's name (from each activity's skill line).
  var ACTIVITY_DOING = {
    rhyming: 'hear which words rhyme', syllable_counting: 'clap the syllables in a word', syllable_blending: 'blend syllables into a word',
    word_families: 'hear which words share an ending', isolation: 'find a sound in a word', sound_sort: 'sort words by their first or last sound',
    blending: 'blend sounds into a word', segmentation: 'break a word into its sounds', counting: 'count the sounds in a word',
    manipulation: 'change one sound to make a new word', mapping: 'match each sound to the letters that spell it',
    letter_tracing: 'trace the first letter of a word', missing_letter: 'choose the missing letter', orthography: 'spell a word they hear with letter tiles',
    word_scramble: 'put mixed-up letters in order', spelling_bee: 'type a word they hear', decoding: 'match a printed word to its picture',
    read_sentence: 'finish a sentence they read', sentence_match: 'match a sentence to pictures', read_passage: 'read a short story'
  };
  // Letter Trace: which letters a file traces (word_sounds_packet_builder.js, tracingCases).
  var TRACE_CASES = ['both', 'capital', 'lowercase'];
  // Choices: how many answers a board shows (word_sounds_packet_builder.js, opts.choices), and the activities it changes.
  var CHOICE_LEVELS = ['easy', 'medium', 'all'];
  // 2026-11-18: Break it Down (Easy shows the word's sounds and one more); 2026-11-19: Sight & Spell (Easy shows a smaller letter bank and word length).
  var CHOICE_ACTIVITIES = ['isolation', 'blending', 'rhyming', 'counting', 'segmentation', 'orthography', 'syllable_blending', 'decoding'];
  // Sound-only activities that can optionally show letters or sound labels when the teacher turns on letter hints.
  var LETTER_HINT_ACTIVITIES = ['isolation', 'blending', 'manipulation', 'rhyming', 'segmentation', 'sound_sort', 'syllable_blending', 'word_families'];
  // The words for each, on the top line of a "More options" box.
  var CHOICE_NAMES = { easy: 'Easy', medium: 'Medium', all: 'All' };
  var TRACE_NAMES = { both: 'capital, then lowercase', capital: 'capital only', lowercase: 'lowercase only' };
  // Sound label, then a word that has the sound (checked against the sound dictionary by the test).
  var SOUND_GROUPS = [
    ['Short vowels', [['a', 'cat'], ['e', 'bed'], ['i', 'pig'], ['o', 'dog'], ['u', 'sun']]],
    ['Long vowels', [['ay', 'day'], ['ee', 'see'], ['ie', 'pie'], ['oa', 'boat'], ['oo', 'moon']]],
    ['Other vowels', [['oo_short', 'book'], ['ow', 'cow'], ['oy', 'boy'], ['aw', 'saw'], ['schwa', 'sofa']]],
    ['Vowels with r', [['ar', 'car'], ['or', 'fork'], ['er', 'her'], ['ir', 'bird'], ['ur', 'burn'], ['air', 'chair'], ['ear', 'hear']]],
    ['Consonants', [['b', 'bat'], ['d', 'dig'], ['f', 'fish'], ['g', 'go'], ['h', 'hat'], ['j', 'jam'], ['k', 'kite'], ['l', 'leg'], ['m', 'map'],
      ['n', 'net'], ['p', 'pen'], ['r', 'red'], ['s', 'sun'], ['t', 'top'], ['v', 'van'], ['w', 'web'], ['y', 'yes'], ['z', 'zip']]],
    ['Two letters, one sound', [['sh', 'ship'], ['ch', 'chin'], ['th', 'thin'], ['dh', 'this'], ['ng', 'ring'], ['zh', 'vision']]],
  ];
  var SOUND_NAMES = { oo_short: 'short oo', dh: 'th (voiced)', schwa: 'schwa (uh)' };
  // 2026-12-07: how many extra sound chips a teacher can ask for in Break it Down. No number: by level, as before.
  var SEG_CHIP_COUNTS = [1, 2, 3, 5];
  // The kinds of follow-up word the builder reports (result.followUps), in the words a teacher reads.
  var FOLLOW_UP_KINDS = [['near', 'close word'], ['farther', 'different word'], ['made-up', 'made-up word']];
  // 2026-12-08 (round 6): "Use another word" beside a real follow-up word (step 3). The words the teacher did not want
  // are kept in state.followUpSkip and handed to the builder as options.skipFollowUpWords: at most this many.
  var MAX_SKIP_WORDS = 60;
  var USE_ANOTHER_SAID = 'Use another word';
  var POSITION_NAMES = { first: 'first sound', middle: 'in the middle', last: 'last sound' };
  // Shape by sounds, then words of that shape (checked against the word list by the test).
  var SHAPES = [['CVC', 'cat, ship'], ['CCVC', 'frog, stop'], ['CVCC', 'lamp, fast'], ['CCVCC', 'stamp'], ['CV', 'go, she'], ['VC', 'at, in']];
  var STAGE_HINT = 'Each level keeps to the letter patterns taught up to it.';
  // The kindergarten rows of the default (US, Common Core) stage table: neither has sh, ch or th (see #stage-k-note).
  var K_STAGES = ['K early', 'K late'];
  // The stages of a curriculum other than the default one (England's) wait behind "Other curricula" (#stage-other),
  // unless the page's language or the browser's says that region, or a stage of theirs is the one chosen.
  var STAGE_REGIONS = { 'england-nc': 'GB' };
  var TYPED_ONLY_SAID = 'Not offered by the picker. Used because you typed it.';
  // What a typed word needs before it can be used, and what it uses of the teacher's (see checkWord).
  var NEEDS_SOUNDS_SAID = 'Not in the sound dictionary. Set its sounds to use it, or check the spelling.';
  var NEEDS_CLIP_SAID = 'No recording yet. Record it yourself, or choose another word.';
  var EDIT_LABEL = 'Edit this word';
  var PICTURES_PAGE = 'packets-pictures.html';
  var LENGTH_NAMES = { short: 'Short', regular: 'Regular', long: 'Long', custom: 'Custom' };
  var PRESETS = ['short', 'regular', 'long'];
  // The line under "Include pictures" when no word of the file has one. The box stays usable: checked, it makes the plain file.
  var NO_PICTURES_SAID = 'None of these words has a picture yet. Add one with Edit this word in step 2, or choose words with pictures.';
  var NO_INDEX_SAID = 'The list of pictures did not load, so only pictures you added can be used. Load the page again to get the list.';
  var LARGE_FILE_BYTES = 10e6;
  var LARGE_FILE_SAID = 'This file is over 10 MB. Some email and school platforms block large files, and older phones open them slowly. Choose a shorter length, fewer words or uncheck Include pictures to make it smaller.';

  var doc = document;
  var $ = function (id) { return doc.getElementById(id); };
  var el = function (tag, className, text) {
    var node = doc.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  };
  var setText = function (id, text) { var node = $(id); if (node) node.textContent = text; };
  var show = function (id, on) { var node = $(id); if (node) node.hidden = !on; };

  function ensureSrStatus() {
    var node = $('make-sr-status');
    if (!node && doc && doc.body) {
      node = doc.createElement('div');
      node.id = 'make-sr-status';
      node.className = 'sr-only';
      node.setAttribute('role', 'status');
      node.setAttribute('aria-live', 'polite');
      node.setAttribute('aria-atomic', 'true');
      doc.body.appendChild(node);
    }
    var mkSaid = $('making-said');
    if (mkSaid) {
      if (!mkSaid.getAttribute('aria-live')) mkSaid.setAttribute('aria-live', 'polite');
      mkSaid.setAttribute('aria-atomic', 'true');
    }
    return node;
  }
  function announce(msg) {
    var node = ensureSrStatus();
    if (node) node.textContent = String(msg == null ? '' : msg);
  }
  function prefersReducedMotion() {
    try {
      return !!(window && typeof window.matchMedia === 'function'
        && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    } catch (_) {
      return false;
    }
  }
  function scrollIntoViewRespectingMotion(node, opts) {
    if (!node || typeof node.scrollIntoView !== 'function') return;
    var behavior = prefersReducedMotion() ? 'auto' : ((opts && opts.behavior) || 'smooth');
    var block = (opts && opts.block) || 'start';
    try { node.scrollIntoView({ behavior: behavior, block: block }); }
    catch (_) { try { node.scrollIntoView(); } catch (__) {} }
  }
  function isEditableTarget(target) {
    if (!target) return false;
    var tag = target.tagName;
    return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || !!target.isContentEditable;
  }
  function wireRovingButtons(container, selector) {
    if (!container || container.getAttribute('data-roving-wired') === '1') return;
    container.setAttribute('data-roving-wired', '1');
    container.addEventListener('keydown', function (ev) {
      if (!ev || ev.ctrlKey || ev.metaKey || ev.altKey || ev.isComposing || ev.keyCode === 229) return;
      var k = ev.key;
      if (k !== 'ArrowRight' && k !== 'ArrowLeft' && k !== 'Home' && k !== 'End') return;
      var items = Array.prototype.slice.call(container.querySelectorAll(selector)).filter(function (n) { return !n.hidden && !n.disabled; });
      if (items.length < 2) return;
      var idx = items.indexOf(doc.activeElement);
      if (idx < 0) return;
      ev.preventDefault();
      var next = idx;
      if (k === 'ArrowRight') next = (idx + 1) % items.length;
      else if (k === 'ArrowLeft') next = (idx - 1 + items.length) % items.length;
      else if (k === 'Home') next = 0;
      else if (k === 'End') next = items.length - 1;
      if (items[next] && typeof items[next].focus === 'function') items[next].focus();
    });
  }
  function isCvdActive() {
    return !!(doc && doc.documentElement && doc.documentElement.getAttribute('data-cvd-palette') === 'okabe-ito');
  }
  function applyCvdPalette(on) {
    var active = !!on;
    if (doc && doc.documentElement) {
      if (active) doc.documentElement.setAttribute('data-cvd-palette', 'okabe-ito');
      else doc.documentElement.removeAttribute('data-cvd-palette');
    }
    Array.prototype.forEach.call(doc.querySelectorAll('[data-cvd-toggle="1"]'), function (btn) {
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
      btn.textContent = active ? 'Colorblind palette: On' : 'Colorblind palette';
    });
  }
  function toggleCvdPalette() {
    var next = !isCvdActive();
    applyCvdPalette(next);
    announce(next ? 'Okabe-Ito colorblind palette turned on.' : 'Okabe-Ito colorblind palette turned off.');
  }
  function mountCvdPaletteToggle() {
    if ($('make-cvd-toggle')) return $('make-cvd-toggle');
    var host = doc.querySelector('.maker-tools') || $('step-1');
    if (!host) return null;
    var active = isCvdActive();
    var btn = el('button', 'btn btn-small', active ? 'Colorblind palette: On' : 'Colorblind palette');
    btn.type = 'button';
    btn.id = 'make-cvd-toggle';
    btn.setAttribute('data-cvd-toggle', '1');
    btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    btn.addEventListener('click', toggleCvdPalette);
    host.appendChild(btn);
    applyCvdPalette(active);
    return btn;
  }
  var count = function (n, one, many) { return n + ' ' + (n === 1 ? one : (many || one + 's')); };
  var megabytes = function (bytes) { return (bytes / 1e6).toFixed(1); };
  var fileSize = function (bytes) { return bytes >= 1e6 ? megabytes(bytes) + ' MB' : Math.max(1, Math.round(bytes / 1000)) + ' KB'; };
  var productName = function () { var node = $('product-name'); return node ? String(node.textContent || '').trim() : ''; };

  var core, dictionary, wordlist, loader, builder;
  var strands = [], order = [], heldBack = [], recordedOnly = [], stageRows = [], otherStageGroups = [], otherStagesOn = false;
  var state = null;
  var lessonTab = null;
  // Resetting the linked draft detaches the lesson but should never turn
  // this tab into a writer for a teacher's separate saved maker choices.
  var lessonDraftTab = false;
  var picked = null, pickTimer = 0, pickRun = 0;
  var ownRows = [], ownTimer = 0;
  var step = 1;

  function defaults() {
    return { activities: FIRST_VISIT.slice(), mode: 'pick', sound: '', position: 'any', shape: '', shapes: [], stage: stageRow(FIRST_STAGE) ? FIRST_STAGE : '', stages: [], multiStage: false, removed: [], own: '', version: 'A',
      length: core && core.LESSON_LENGTHS[core.LESSON_LENGTH_DEFAULT] ? core.LESSON_LENGTH_DEFAULT : 'regular', title: '', titleEdited: false,
      // order: the page picks the most common words that fit ('common'), or any words that fit ('random', "Pick different
      // words"). shuffle: which random set, one more each press. Neither changes the build seed (the version's 1, 2 or 3).
      order: 'common', shuffle: 0,
      // count: Custom's number of words. hand: the teacher chose the words in the list; chosen: those words, in the order checked.
      count: CUSTOM_WORDS, hand: false, chosen: [],
      // spread: mix the picked words by their number of sounds (for Sound Counting). label: the teacher's label for the first
      // group of words. groups: up to MAX_GROUPS more groups, each { label, stage, sound, shape, count }. 2026-11-16.
      spread: false, label: GROUP_LABELS[0], groups: [],
      // learner: a student's code name for the file (step 3). It is not kept: the next file is often for someone else.
      learner: '',
      // tracing: Letter Trace traces the capital, then the lowercase ('both'), or one of them.
      tracing: 'both',
      // choices: fewer answers to choose from ('easy'), 'medium' (the default) or 'all', as Word Sounds does by level.
      choices: 'medium',
      showLetters: false,
      directionsOnce: false, repeatMissed: false,
      // 2026-11-18 (owner): mix: with two or more activities, they take turns in a mixed order (on unless turned off).
      // questionOrder: the teacher's own order ('activity|word' keys, step 3), or null. mixSeed: another mix ("Mix
      // again"), or null for the version's own. Neither of the last two is kept between visits.
      mix: true, questionOrder: null, mixSeed: null,
      // 2026-12-09: splitWords: with two or more activities, each gets its own words (off: they share the same words).
      splitWords: false,
      helpMode: 'standard', dynamicFormat: 'graduated', helpBefore: false, helpAfterMiss: true, helpAfterItem: true, helpShort: false, helpFade: false, soundWarmup: false, warmupSounds: [], l1Bridge: false, phase: '',
      stationMode: false, includeAttribution: true, homeLanguages: [], bilingualGlossary: {},
      // The home language the spoken directions are in ('pt'), or '' for English (DIRECTION_BANKS).
      spokenDirections: '',
      // 2026-12-07: hideEndScore: no score on the end screen. segExtraChips: extra sound chips in Break it Down (1, 2,
      // 3 or 5; '' = by level). matchedRetest: Try, teach, try again checks a taught sound with as many new words as before.
      hideEndScore: false, segExtraChips: '', matchedRetest: false,
      // 2026-12-09 (owner): fewerWords: shorter screens in the student file, on unless turned off.
      fewerWords: true,
      // 2026-12-08 (round 6): the follow-up words the teacher did not want ("Use another word", step 3), lower case.
      followUpSkip: [] };
  }
  function currentHelpPlan() {
    if (!state || !state.helpMode || state.helpMode === 'standard') return null;
    var ladder = state.helpShort ? 'short' : 'full';
    if (state.helpMode === 'practice') {
      var pPlan = { mode: 'practice', before: true, afterMiss: true, afterItem: true, ladder: ladder };
      if (state.helpFade) pPlan.fadeAfter = 2;
      return pPlan;
    }
    if (state.helpMode === 'dynamic') {
      var dynPlan = { mode: 'dynamic', before: false, afterMiss: true, afterItem: true, ladder: ladder };
      if (state.dynamicFormat === 'sandwich') dynPlan.format = 'sandwich';
      return dynPlan;
    }
    if (state.helpMode === 'check') return { mode: 'check', before: false, afterMiss: false, afterItem: false, ladder: 'none' };
    if (state.helpMode === 'custom') {
      var cPlan = { mode: 'custom', before: !!state.helpBefore, afterMiss: !!state.helpAfterMiss, afterItem: !!state.helpAfterItem, ladder: state.helpAfterMiss ? ladder : 'none' };
      if (cPlan.before && state.helpFade) cPlan.fadeAfter = 2;
      return cPlan;
    }
    return null;
  }
  // ---------------------------------------------------------------------------
  // 2026-12-07 (round 4): three choices about the student file. hideEndScore: the end screen shows no score (every
  // help mode but Check). segExtraChips: how many extra sound chips Break it Down shows. matchedRetest: with Dynamic
  // practice as Try, teach, try again, a taught sound is checked with as many new words as before. A choice that is
  // not offered now is kept, but it is not shown and not handed to the builder.
  // ---------------------------------------------------------------------------
  function segChipCount(value) {
    var n = typeof value === 'number' || (typeof value === 'string' && /^\d$/.test(value.trim())) ? Number(value) : 0;
    return SEG_CHIP_COUNTS.indexOf(n) >= 0 ? n : 0;
  }
  // 2026-12-08 (round 6): the words the teacher did not want as follow-up words, cleaned the way the builder cleans
  // them: lower case, letters only, no repeats, at most MAX_SKIP_WORDS.
  function cleanSkipWords(list) {
    var out = [];
    (Array.isArray(list) ? list : []).forEach(function (w) {
      var word = typeof w === 'string' ? w.trim().toLowerCase() : '';
      if (/^[a-z]{1,24}$/.test(word) && out.indexOf(word) < 0 && out.length < MAX_SKIP_WORDS) out.push(word);
    });
    return out;
  }
  // Which of them are offered now. activities: the file's own (a batch plan), else the ones chosen in step 1.
  // skipFollowUpWords (round 6): only a file that teaches after a miss has follow-up words (never Check, and not
  // the usual help, which has no teaching).
  function extraOptionsOffered(activities) {
    var mode = (state && state.helpMode) || 'standard';
    var acts = Array.isArray(activities) ? activities : (state && Array.isArray(state.activities) ? state.activities : []);
    var plan = state ? currentHelpPlan() : null;
    return {
      hideEndScore: mode !== 'check',
      segExtraChips: mode !== 'check' && acts.indexOf('segmentation') >= 0,
      matchedRetest: mode === 'dynamic' && !!state && state.dynamicFormat === 'sandwich',
      skipFollowUpWords: !!plan && plan.mode !== 'check' && plan.afterMiss !== false
    };
  }
  // What the builder is handed: a key is set only for a choice that is on and offered.
  function addExtraOptions(options, activities) {
    var offered = extraOptionsOffered(activities), chips = segChipCount(state.segExtraChips), skip = cleanSkipWords(state.followUpSkip);
    if (offered.hideEndScore && state.hideEndScore) options.hideEndScore = true;
    options.fewerWords = state.fewerWords !== false; // always said, so a file made with it off opens again with it off
    if (offered.segExtraChips && chips) options.segExtraChips = chips;
    if (offered.matchedRetest && state.matchedRetest) options.matchedRetest = true;
    if (offered.skipFollowUpWords && skip.length) options.skipFollowUpWords = skip;
    return options;
  }
  // Kept with the other choices, each only when it is on.
  function keepExtraOptions(payload) {
    if (state.hideEndScore) payload.hideEndScore = true;
    if (state.fewerWords === false) payload.fewerWords = false;
    if (segChipCount(state.segExtraChips)) payload.segExtraChips = segChipCount(state.segExtraChips);
    if (state.matchedRetest) payload.matchedRetest = true;
    if (cleanSkipWords(state.followUpSkip).length) payload.followUpSkip = cleanSkipWords(state.followUpSkip);
    return payload;
  }
  // Read back from the kept choices, or from a file opened again (packets_reopen.js uses the same three names, and
  // skipFollowUpWords, the builder's name, for the words kept here as followUpSkip).
  function recallExtraOptions(fresh, saved) {
    if (!saved || typeof saved !== 'object') return fresh;
    if (saved.hideEndScore === true) fresh.hideEndScore = true;
    if (saved.fewerWords === false) fresh.fewerWords = false; // not said (an older file): on
    if (segChipCount(saved.segExtraChips)) fresh.segExtraChips = segChipCount(saved.segExtraChips);
    if (saved.matchedRetest === true) fresh.matchedRetest = true;
    var skip = cleanSkipWords(Array.isArray(saved.followUpSkip) ? saved.followUpSkip : saved.skipFollowUpWords);
    if (skip.length) fresh.followUpSkip = skip;
    return fresh;
  }
  // The choices in force, in words: for step 3's summary and the note of a file opened again.
  function extraOptionParts() {
    var offered = extraOptionsOffered(), chips = segChipCount(state.segExtraChips), parts = [];
    if (offered.hideEndScore && state.hideEndScore) parts.push('No score shown at the end');
    if (state.fewerWords === false) parts.push('Fewer words on screen: off');
    if (offered.segExtraChips && chips) parts.push('Break it Down: ' + count(chips, 'extra sound chip'));
    if (offered.matchedRetest && state.matchedRetest) parts.push('Matched second try');
    return parts;
  }
  // What a link turned on (applyOptionsHash), for the note the teacher reads when the page opens.
  function optionLinkItems(res) {
    var offered = extraOptionsOffered(), items = [];
    if (res.hideEndScore) items.push(offered.hideEndScore ? 'The score is not shown to the student at the end. Change this in step 3, More options.' : 'Check never shows the score at the end.');
    if (res.fewerWords != null) items.push('Fewer words on screen: ' + (res.fewerWords ? 'on' : 'off') + '. Change this in step 3, More options.');
    if (res.segExtraChips) {
      items.push('Break it Down: ' + count(res.segExtraChips, 'extra sound chip')
        + (offered.segExtraChips ? '. Change this in step 1, More options.' : ', used when Break it Down is one of the activities and the help is not Check.'));
    }
    if (res.matchedRetest) items.push(offered.matchedRetest ? 'Matched second try: on. Change this in step 1.' : 'Matched second try is used with Dynamic check in the Try, teach, try again format.');
    return items;
  }
  // "More options" of step 1: shown when one of its choices applies; its top line says what they are now.
  function drawMore1() {
    if (!state || !$('more-1')) return;
    var tracing = state.activities.indexOf('letter_tracing') >= 0;
    var leveled = state.activities.some(function (id) { return CHOICE_ACTIVITIES.indexOf(id) >= 0; });
    var letterHints = state.activities.some(function (id) { return LETTER_HINT_ACTIVITIES.indexOf(id) >= 0; });
    var chips = extraOptionsOffered().segExtraChips ? segChipCount(state.segExtraChips) : 0;
    var now = [];
    if (leveled) now.push('Choices: ' + CHOICE_NAMES[state.choices]);
    if (tracing) now.push('Letter Trace: ' + TRACE_NAMES[state.tracing]);
    if (chips) now.push('Break it Down: ' + count(chips, 'extra chip'));
    if (letterHints && state.showLetters) now.push('Letter hints: on');
    else if (letterHints && !now.length) now.push('Letter hints: off');
    show('more-1', now.length > 0 || letterHints);
    setText('more-1-now', now.join(', '));
    openMore('more-1', (leveled && state.choices !== 'medium') || (tracing && state.tracing !== 'both') || (letterHints && !!state.showLetters));
    openMore('more-1', chips > 0);
  }
  // Each of the three controls: shown only where it is offered, and showing the choice as it is kept.
  function syncExtraOptionsUi() {
    if (!state) return;
    var offered = extraOptionsOffered();
    show('hide-score-field', offered.hideEndScore);
    var hideBox = $('f-hide-score');
    if (hideBox) { hideBox.checked = !!state.hideEndScore; hideBox.parentNode.classList.toggle('is-on', hideBox.checked); }
    var fewerBox = $('f-fewer-words');
    if (fewerBox) { fewerBox.checked = state.fewerWords !== false; fewerBox.parentNode.classList.toggle('is-on', fewerBox.checked); }
    show('seg-chips-field', offered.segExtraChips);
    if ($('f-seg-chips')) $('f-seg-chips').value = segChipCount(state.segExtraChips) ? String(segChipCount(state.segExtraChips)) : '';
    show('matched-retest-box', offered.matchedRetest);
    var matchBox = $('f-matched-retest');
    if (matchBox) { matchBox.checked = !!state.matchedRetest; matchBox.parentNode.classList.toggle('is-on', matchBox.checked); }
    drawMore1();
  }
  function syncHelpUi() {
    if (!state) return;
    var mode = state.helpMode || 'standard';
    syncRadios('help-mode', mode);
    var helpNames = { standard: 'Standard practice (2 tries)', practice: 'Guided practice', dynamic: 'Dynamic check', check: 'Check (1 try)', custom: 'Custom help' };
    setText('help-choice-now', helpNames[mode]);
    // Show the selected controls when a saved file or a teacher link requests extra help or a check.
    openMore('help-choices', mode !== 'standard');
    // 2026-12-09: a choice kept in "More help choices" is shown, not hidden in a closed fold.
    if ((mode === 'practice' || mode === 'custom') && $('more-help-modes')) $('more-help-modes').open = true;
    syncRadios('dynamic-format', state.dynamicFormat === 'sandwich' ? 'sandwich' : 'graduated');
    if ($('f-help-before')) $('f-help-before').checked = !!state.helpBefore;
    if ($('f-help-after-miss')) $('f-help-after-miss').checked = state.helpAfterMiss !== false;
    if ($('f-help-after-item')) $('f-help-after-item').checked = state.helpAfterItem !== false;
    if ($('f-help-short')) $('f-help-short').checked = !!state.helpShort;
    if ($('f-help-fade')) $('f-help-fade').checked = !!state.helpFade;
    if ($('f-sound-warmup')) {
      $('f-sound-warmup').checked = !!state.soundWarmup;
      $('f-sound-warmup').disabled = mode === 'check';
    }
    syncWarmupChosen(mode);
    show('sound-warmup-box', mode !== 'check');
    if ($('f-l1-bridge')) {
      var canBridge = mode === 'practice' || mode === 'dynamic' || (mode === 'custom' && state.helpAfterMiss !== false);
      $('f-l1-bridge').checked = !!state.l1Bridge;
      $('f-l1-bridge').disabled = !canBridge;
      if ($('l1-bridge-wrap')) $('l1-bridge-wrap').classList.toggle('is-on', !!state.l1Bridge && canBridge);
    }
    if ($('f-phase') && $('f-phase').value !== String(state.phase || '')) $('f-phase').value = String(state.phase || '');
    show('dynamic-format-box', mode === 'dynamic');
    show('help-custom-box', mode === 'custom');
    show('help-fade-box', mode === 'practice' || (mode === 'custom' && !!state.helpBefore));
    show('help-ladder-length-box', mode === 'practice' || (mode === 'dynamic' && state.dynamicFormat !== 'sandwich') || (mode === 'custom' && state.helpAfterMiss !== false));
    show('make-second-form', mode === 'check');
    if ($('print-di-script')) $('print-di-script').hidden = mode === 'check';
    if (typeof syncWsPreteachLinks === 'function') syncWsPreteachLinks();
    // The line that says what the Teacher script is shows only while its button does.
    if ($('di-script-hint')) $('di-script-hint').hidden = !$('print-di-script') || $('print-di-script').hidden;
    var hasTeachStudio = !!(window.AlloSoundTeachStudio && typeof window.AlloSoundTeachStudio.open === 'function');
    if ($('open-sound-teach')) $('open-sound-teach').hidden = !hasTeachStudio || mode === 'check';
    if ($('sound-teach-hint')) $('sound-teach-hint').hidden = !$('open-sound-teach') || $('open-sound-teach').hidden;
    if ($('open-sound-teach-step1')) $('open-sound-teach-step1').hidden = !hasTeachStudio || mode === 'check';
    // Open the teacher script options once per teaching mode. Respect a teacher closing them.
    var paperFold = $('paper-more');
    if (paperFold) {
      if ($('paper-more-now')) $('paper-more-now').textContent = mode === 'check' ? 'Audio player, classroom bundle' : 'Teacher script, audio player, classroom bundle';
      var teachesFirst = mode === 'practice' || mode === 'dynamic';
      if (teachesFirst && paperFold.getAttribute('data-opened-for') !== mode) { paperFold.open = true; paperFold.setAttribute('data-opened-for', mode); }
      if (!teachesFirst) paperFold.removeAttribute('data-opened-for');
    }
    if (typeof syncExtraOptionsUi === 'function') syncExtraOptionsUi();
    syncHelpApplies();
    syncStationBilingualUi();
  }
  function cleanHomeLanguages(list) {
    var out = [];
    (Array.isArray(list) ? list : []).forEach(function (c) {
      var code = String(c || '').trim().toLowerCase();
      if (/^[a-z]{2,8}$/.test(code) && out.indexOf(code) < 0) out.push(code);
    });
    return out;
  }
  function cleanGlossaryObj(raw) {
    var out = Object.create(null);
    var isProto = function (k) { return k === '__proto__' || k === 'constructor' || k === 'prototype'; };
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return out;
    Object.keys(raw).slice(0, 60).forEach(function (rawTerm) {
      if (!rawTerm || isProto(rawTerm)) return;
      var term = String(rawTerm).replace(/\s+/g, ' ').trim().slice(0, 80).trim();
      var map = raw[rawTerm];
      if (!term || isProto(term) || !map || typeof map !== 'object' || Array.isArray(map)) return;
      var kept = Object.create(null);
      Object.keys(map).slice(0, 12).forEach(function (code) {
        if (!code || isProto(code)) return;
        var lc = String(code).trim().toLowerCase().split(/[-_]/)[0];
        var val = typeof map[code] === 'string' ? map[code].replace(/\s+/g, ' ').trim().slice(0, 160) : '';
        if (!isProto(lc) && /^[a-z]{2,8}$/.test(lc) && val) kept[lc] = val;
      });
      if (Object.keys(kept).length) out[term] = kept;
    });
    return out;
  }
  function parseGlossaryText(text) {
    var out = Object.create(null);
    var isProto = function (k) { return k === '__proto__' || k === 'constructor' || k === 'prototype'; };
    String(text || '').replace(/\r\n?/g, '\n').split('\n').slice(0, 60).forEach(function (rawLine) {
      var parts = rawLine.split('|').map(function (s) { return s.trim(); }).filter(Boolean);
      if (parts.length < 2) return;
      var term = parts[0].replace(/\s+/g, ' ').trim().slice(0, 80).trim();
      if (!term || isProto(term)) return;
      var map = Object.create(null);
      parts.slice(1).forEach(function (pair) {
        var idx = pair.indexOf(':');
        if (idx <= 0) return;
        var code = pair.slice(0, idx).trim().toLowerCase().split(/[-_]/)[0];
        var val = pair.slice(idx + 1).replace(/\s+/g, ' ').trim().slice(0, 160);
        if (!isProto(code) && /^[a-z]{2,8}$/.test(code) && val) map[code] = val;
      });
      if (Object.keys(map).length) out[term] = map;
    });
    return out;
  }
  function formatGlossaryText(glossary) {
    var clean = cleanGlossaryObj(glossary);
    return Object.keys(clean).map(function (term) {
      var map = clean[term];
      var pairs = Object.keys(map).map(function (code) { return code + ':' + map[code]; });
      return [term].concat(pairs).join(' | ');
    }).join('\n');
  }
  var WS_STARTER_GLOSSARIES = {
    core: {
      Sound: { es: 'Sonido', ar: '\u0635\u0648\u062a' },
      Letter: { es: 'Letra', ar: '\u062d\u0631\u0641' },
      Blend: { es: 'Combinar', ar: '\u062f\u0645\u062c' },
      Syllable: { es: 'S\u00edlaba', ar: '\u0645\u0642\u0637\u0639 \u0635\u0648\u062a\u064a' },
      Vowel: { es: 'Vocal', ar: '\u062d\u0631\u0641 \u0639\u0644\u0629' },
      Rhyme: { es: 'Rima', ar: '\u0642\u0627\u0641\u064a\u0629' },
    },
    blends: {
      Blend: { es: 'Mezcla de consonantes', ar: '\u062f\u0645\u062c \u0627\u0644\u0633\u0648\u0627\u0643\u0646' },
      Digraph: { es: 'D\u00edgrafo', ar: '\u062d\u0631\u0641\u0627\u0646 \u0628\u0635\u0648\u062a \u0648\u0627\u062d\u062f' },
      Consonant: { es: 'Consonante', ar: '\u062d\u0631\u0641 \u0633\u0627\u0643\u0646' },
      Vowel: { es: 'Vocal', ar: '\u062d\u0631\u0641 \u0639\u0644\u0629' },
      Sound: { es: 'Sonido', ar: '\u0635\u0648\u062a' },
      Word: { es: 'Palabra', ar: '\u0643\u0644\u0645\u0629' },
    },
    long_vowels: {
      'Long vowel': { es: 'Vocal larga', ar: '\u0635\u0648\u062a \u0639\u0644\u0629 \u0637\u0648\u064a\u0644' },
      'Silent e': { es: 'E muda', ar: '\u062d\u0631\u0641 e \u0627\u0644\u0635\u0627\u0645\u062a' },
      Vowel: { es: 'Vocal', ar: '\u062d\u0631\u0641 \u0639\u0644\u0629' },
      Sound: { es: 'Sonido', ar: '\u0635\u0648\u062a' },
      Syllable: { es: 'S\u00edlaba', ar: '\u0645\u0642\u0637\u0639 \u0635\u0648\u062a\u064a' },
      Word: { es: 'Palabra', ar: '\u0643\u0644\u0645\u0629' },
    },
    spelling: {
      Letter: { es: 'Letra', ar: '\u062d\u0631\u0641' },
      Spell: { es: 'Deletrear', ar: '\u062a\u0647\u062c\u0626\u0629' },
      Sound: { es: 'Sonido', ar: '\u0635\u0648\u062a' },
      Word: { es: 'Palabra', ar: '\u0643\u0644\u0645\u0629' },
      Beginning: { es: 'Inicio', ar: '\u0628\u062f\u0627\u064a\u0629' },
      Ending: { es: 'Final', ar: '\u0646\u0647\u0627\u064a\u0629' },
    },
  };
  function activeWsStarterGlossary() {
    if (!state || state.helpMode === 'check') return null;
    var acts = Array.isArray(state.activities) ? state.activities : [];
    var shapes = Array.isArray(state.shapes) ? state.shapes : (state.shape ? [state.shape] : []);
    var stageStr = String(state.stage || '').toLowerCase();
    if (acts.indexOf('spelling_bee') >= 0 || acts.indexOf('missing_letter') >= 0 || acts.indexOf('orthography') >= 0 || acts.indexOf('letter_tracing') >= 0) {
      return WS_STARTER_GLOSSARIES.spelling;
    }
    if (shapes.indexOf('CVCe') >= 0 || /long/.test(stageStr)) return WS_STARTER_GLOSSARIES.long_vowels;
    if (shapes.indexOf('CCVC') >= 0 || shapes.indexOf('CVCC') >= 0 || shapes.indexOf('CCVCC') >= 0 || /blend|digraph/.test(stageStr)) {
      return WS_STARTER_GLOSSARIES.blends;
    }
    return WS_STARTER_GLOSSARIES.core;
  }
  var FALLBACK_BI_LANGS = [
    { code: 'es', label: 'Spanish (Espa\u00f1ol)' },
    { code: 'fr', label: 'French (Fran\u00e7ais)' },
    { code: 'zh', label: 'Chinese (\u4e2d\u6587)' },
    { code: 'ar', label: 'Arabic (\u0627\u0644\u0639\u0631\u0628\u064a\u0629)' },
    { code: 'vi', label: 'Vietnamese (Ti\u1ebfng Vi\u1ec7t)' },
    { code: 'pt', label: 'Portuguese (Portugu\u00eas)' },
    { code: 'so', label: 'Somali (Soomaali)' },
    { code: 'ht', label: 'Haitian Creole (Krey\u00f2l Ayisyen)' },
    { code: 'sw', label: 'Swahili (Kiswahili)' },
    { code: 'fa', label: 'Farsi / Dari (\u0641\u0627\u0631\u0633\u06cc / \u062f\u0631\u06cc)' },
    { code: 'ln', label: 'Lingala (Ling\u00e1la)' },
    { code: 'rw', label: 'Kinyarwanda (Ikinyarwanda)' },
    { code: 'rn', label: 'Kirundi (Ikirundi)' },
    { code: 'ps', label: 'Pashto (\u067e\u069a\u062a\u0648)' },
    { code: 'uk', label: 'Ukrainian (Українська)' },
    { code: 'ru', label: 'Russian (Русский)' },
    { code: 'hi', label: 'Hindi (हिन्दी)' },
    { code: 'bn', label: 'Bengali (বাংলা)' },
    { code: 'ur', label: 'Urdu (اردو)' },
    { code: 'ne', label: 'Nepali (नेपाली)' },
    { code: 'ko', label: 'Korean (한국어)' },
    { code: 'tl', label: 'Tagalog (Tagalog)' }
  ];
  function showHomeLanguages(host, selected) {
    var names = [];
    Array.prototype.forEach.call(host.querySelectorAll('input[type="checkbox"]'), function (cb) {
      if (selected.indexOf(cb.value) >= 0) names.push(cb.parentNode.textContent.split(' (')[0].trim());
    });
    setText('home-language-now', names.length ? listed(names) : 'English only');
  }
  function syncStationBilingualUi() {
    var box = $('f-station-mode');
    if (box) {
      box.checked = !!(state && state.stationMode);
      if (box.parentNode) box.parentNode.classList.toggle('is-on', box.checked);
    }
    var attrBox = $('f-include-attribution');
    if (attrBox) {
      attrBox.checked = !(state && state.includeAttribution === false);
      if (attrBox.parentNode) attrBox.parentNode.classList.toggle('is-on', attrBox.checked);
    }
    var host = $('bilingual-langs');
    if (!host) return;
    var selected = cleanHomeLanguages(state && state.homeLanguages);
    Array.prototype.forEach.call(host.querySelectorAll('input[type="checkbox"]'), function (cb) {
      cb.checked = selected.indexOf(String(cb.value || '').toLowerCase()) >= 0;
      if (cb.parentNode && cb.parentNode.classList) cb.parentNode.classList.toggle('is-on', cb.checked);
    });
    var sb = window.AlloPacketStationBilingual;
    if (sb && typeof sb.renderBilingualPreview === 'function') sb.renderBilingualPreview(doc, host, selected, { wordSounds: true });
    showHomeLanguages(host, selected);
    syncSpokenDirectionsUi(host, selected);
    var glossInput = $('f-glossary');
    if (glossInput) {
      var glossText = formatGlossaryText(state && state.bilingualGlossary);
      if (doc.activeElement !== glossInput && glossInput.value !== glossText) glossInput.value = glossText;
      if (window.AlloPacketHandoff && typeof window.AlloPacketHandoff.mountGlossaryEditor === 'function') {
        window.AlloPacketHandoff.mountGlossaryEditor(glossInput);
      }
      if (window.AlloPacketHandoff && typeof window.AlloPacketHandoff.mountStarterGlossaryButton === 'function') {
        window.AlloPacketHandoff.mountStarterGlossaryButton(glossInput, {
          buttonId: 'ws-load-starter-glossary',
          getLabel: function (n) { return 'Load phonics glossary (' + n + ' terms)'; },
          getGlossary: activeWsStarterGlossary,
          getSelectedLanguages: function () { return cleanHomeLanguages(state && state.homeLanguages); },
          onLoad: function (picked, loadedCodes) {
            var cur = cleanHomeLanguages(state && state.homeLanguages);
            loadedCodes.forEach(function (c) { if (cur.indexOf(c) < 0) cur.push(c); });
            state.homeLanguages = cur;
            state.bilingualGlossary = cleanGlossaryObj(picked);
            syncStationBilingualUi();
            remember();
            if (step === 3) makeSoon(0);
          },
        });
      }
    }
  }
  // 2026-12-07: "Say the directions in <language>". Offered under the home languages, and only for a picked home
  // language that has a bank in DIRECTION_BANKS. With none to offer the page has no such element at all.
  function syncSpokenDirectionsUi(host, selected) {
    var wrap = $('spoken-directions');
    var offered = DIRECTION_BANKS.filter(function (bank) { return selected.indexOf(bank.lang) >= 0; });
    if (!offered.length) {
      if (wrap && wrap.parentNode) wrap.parentNode.removeChild(wrap);
      return;
    }
    var langs = offered.map(function (bank) { return bank.lang; }).join(',');
    // Drawn again only when what is offered changes, so a checkbox being used keeps the keyboard focus.
    if (!wrap || wrap.getAttribute('data-langs') !== langs) {
      if (wrap && wrap.parentNode) wrap.parentNode.removeChild(wrap);
      wrap = el('div', 'block');
      wrap.id = 'spoken-directions';
      wrap.setAttribute('data-langs', langs);
      offered.forEach(function (bank) {
        var lbl = el('label', 'radio');
        var cb = doc.createElement('input');
        cb.type = 'checkbox';
        cb.id = 'f-spoken-directions-' + bank.lang;
        cb.value = bank.lang;
        cb.setAttribute('aria-describedby', 'spoken-directions-hint');
        cb.addEventListener('change', function () {
          // One language at a time: the file has one voice for its directions.
          state.spokenDirections = cb.checked ? bank.lang : '';
          syncStationBilingualUi();
          remember();
          if (step === 3) makeSoon(0);
        });
        lbl.appendChild(cb);
        lbl.appendChild(doc.createTextNode(' Say the directions in ' + bank.name));
        wrap.appendChild(lbl);
      });
      var megabytesToGet = Math.round(offered.reduce(function (most, bank) { return Math.max(most, bank.bytes || 0); }, 0) / 1e5) / 10;
      var hint = el('p', 'hint', 'The words, sounds and questions stay in English. Only the spoken directions change, and a direction with no recording in this language is said in English. The recordings are about ' + megabytesToGet + ' MB, fetched one time.');
      hint.id = 'spoken-directions-hint';
      wrap.appendChild(hint);
      // Shown only while a bank that no speaker of the language has checked is the one in use. role="status":
      // a screen reader says it when the box is checked.
      var review = el('p', 'note', '');
      review.id = 'spoken-directions-review';
      review.setAttribute('role', 'status');
      review.hidden = true;
      wrap.appendChild(review);
      if ($('home-lang-block')) $('home-lang-block').appendChild(wrap);
      else if (host.parentNode) host.parentNode.insertBefore(wrap, host.nextSibling);
    }
    var on = directionBankNow();
    Array.prototype.forEach.call(wrap.querySelectorAll('input[type="checkbox"]'), function (cb) {
      cb.checked = !!on && on.lang === cb.value;
      if (cb.parentNode && cb.parentNode.classList) cb.parentNode.classList.toggle('is-on', cb.checked);
    });
    var note = $('spoken-directions-review');
    if (note) {
      var awaiting = !!on && on.reviewed !== true;
      var words = awaiting ? spokenDirectionsReviewNote(on) : '';
      if (note.textContent !== words) note.textContent = words;
      note.hidden = !awaiting;
    }
  }
  // What the teacher is told about a bank no speaker of the language has checked yet.
  function spokenDirectionsReviewNote(bank) {
    return 'Awaiting human review. The ' + bank.name + ' recordings were made with a computer voice and have not yet been checked by a speaker of the language. '
      + 'Use this file with someone who speaks the language beside the student, who can say a direction again if it sounds wrong.';
  }
  function mountStationBilingualUi() {
    var host = $('bilingual-langs');
    if (!host) return;
    host.textContent = '';
    var onBiChange = function (langs) {
      state.homeLanguages = cleanHomeLanguages(langs);
      // A home language taken away takes its spoken directions with it: picked again later, they start off.
      if (state.spokenDirections && state.homeLanguages.indexOf(state.spokenDirections) < 0) state.spokenDirections = '';
      showHomeLanguages(host, state.homeLanguages);
      syncSpokenDirectionsUi(host, state.homeLanguages);
      remember();
      if (step === 3) makeSoon(0);
    };
    var sb = window.AlloPacketStationBilingual;
    if (sb && typeof sb.createBilingualPickerControl === 'function') {
      var picker = sb.createBilingualPickerControl(doc, {
        selected: cleanHomeLanguages(state && state.homeLanguages),
        wordSounds: true,
        legend: 'Choose one or more languages',
        onChange: onBiChange
      });
      host.appendChild(picker && picker.node ? picker.node : picker);
    } else {
      var fs = el('fieldset', 'block');
      fs.appendChild(el('legend', '', 'Optional home-language bridge (ready-made offline directions)'));
      var row = el('div', 'radios');
      FALLBACK_BI_LANGS.forEach(function (lang) {
        var lbl = el('label', 'radio');
        var cb = doc.createElement('input');
        cb.type = 'checkbox';
        cb.value = lang.code;
        cb.checked = state && Array.isArray(state.homeLanguages) && state.homeLanguages.indexOf(lang.code) >= 0;
        cb.addEventListener('change', function () {
          var chosen = [];
          Array.prototype.forEach.call(row.querySelectorAll('input[type="checkbox"]'), function (c) {
            if (c.checked) chosen.push(c.value);
          });
          onBiChange(chosen);
        });
        lbl.appendChild(cb);
        lbl.appendChild(doc.createTextNode(' ' + lang.label));
        row.appendChild(lbl);
      });
      fs.appendChild(row);
      host.appendChild(fs);
    }
    syncStationBilingualUi();
  }
  function validShape(code) { return SHAPES.some(function (row) { return row[0] === code; }); }
  function cleanShapes(list) {
    var out = [];
    (Array.isArray(list) ? list : []).forEach(function (s) {
      var up = String(s || '').trim().toUpperCase();
      if (validShape(up) && out.indexOf(up) < 0) out.push(up);
    });
    return SHAPES.map(function (row) { return row[0]; }).filter(function (code) { return out.indexOf(code) >= 0; });
  }
  function cleanStages(list) {
    var out = [];
    (Array.isArray(list) ? list : []).forEach(function (id) {
      if (typeof id === 'string' && (stageRow(id) || levelRow(id)) && out.indexOf(id) < 0) out.push(id);
    });
    return out;
  }
  function activeShapes() {
    if (!state) return [];
    if (Array.isArray(state.shapes) && state.shapes.length) return cleanShapes(state.shapes);
    return state.shape && validShape(state.shape) ? [state.shape] : [];
  }
  function setShapes(list) {
    var clean = cleanShapes(list);
    state.shapes = clean;
    state.shape = clean.length === 1 ? clean[0] : '';
  }
  function activeStages() {
    if (!state) return [];
    if (state.multiStage) return cleanStages(state.stages);
    return state.stage && (stageRow(state.stage) || levelRow(state.stage)) ? [state.stage] : [];
  }
  function isMultiCategory() { return activeShapes().length >= 2 || activeStages().length >= 2; }
  function wordCount(value) { var n = Number(value); return n >= 1 && n <= MAX_WORDS && Math.floor(n) === n ? n : 0; }
  function shuffleCount(value) { var n = Number(value); return n >= 1 && n < 1e6 && Math.floor(n) === n ? n : 1; }

  // ---------------------------------------------------------------------------
  // What this page keeps: the last choices, in this browser only
  // ---------------------------------------------------------------------------
  var makerDraft = null, draftItemEdits = null, draftImports = false, quietMakerDraft = false, applyingDraftItems = false;
  var makerLibraryFailed = false;
  function draftWordList() {
    var words = state.mode === 'own' ? typedNow() : state.hand ? state.chosen : wordsForHandoff();
    return words.filter(function (word) { return word && word.length < 300 && !/^(?:__proto__|prototype|constructor)$/.test(word); });
  }
  function draftItemIds(lesson) {
    return lesson.blocks.map(function (b) {
      return [b.activity, b.items.map(function (item, i) { return JSON.stringify([itemEditKey(b, item, i), item.word, item.target]); })];
    });
  }
  // Match edited choices to the precise items they came from, after the regular builder checks.
  function saveItemChanges() {
    if (applyingDraftItems || !makerDraft || !baseLesson || !baseResult) return;
    var pending = [];
    Array.prototype.forEach.call(doc.querySelectorAll('#ws-item-list [data-ie-edit]'), function (field) {
      if (field.value !== field.defaultValue) pending.push({ key: field.getAttribute('data-ie-edit'),
        index: field.getAttribute('data-ie-choice-idx'), text: field.value });
    });
    draftItemEdits = itemEditStats().hasEdits || pending.length
      ? { ids: draftItemIds(baseLesson), changes: itemEdits, pending: pending } : null;
    if (makerDraft) remember();
  }
  function restoreItemChanges() {
    var itemData = draftItemEdits;
    if (!itemData || !baseLesson || !baseResult) return;
    if (JSON.stringify(itemData.ids) !== JSON.stringify(draftItemIds(baseLesson))) {
      setText('ws-item-editor-said', 'This lesson has different questions. Saved edits remain in the draft until you edit this set.');
      return;
    }
    itemEdits = itemData.changes;
    applyingDraftItems = true;
    try { applyItemEdits('Restored edits from the teacher draft. Check the choices before sharing.'); }
    finally { applyingDraftItems = false; }
    itemData.pending.forEach(function (change) {
      Array.prototype.forEach.call(doc.querySelectorAll('#ws-item-list [data-ie-edit]'), function (field) {
        if (field.getAttribute('data-ie-edit') === change.key && field.getAttribute('data-ie-choice-idx') === change.index) field.value = change.text;
      });
    });
  }
  function setupMakerDraft() {
    var h = window.AlloPacketTeacherDrafts;
    if (!h) return;
    var sample = defaults();
    delete sample.learner;
    function beforeReview() {
      if (!myWords) return;
      var selected = draftWordList();
      return myWords.getMany(selected).then(function (entries) {
        makerLibraryFailed = false;
        selected.forEach(function (w) {
          if (entries && entries[w]) mine[w] = entries[w];
        });
      }, function () { makerLibraryFailed = true; });
    }
    function capture(media) {
      var words = draftWordList();
      if (makerLibraryFailed && words.length) media.omit('Could not check My words for selected pictures and recordings');
      return { options: h.pick(state, Object.keys(sample)), words: words, title: titleForHandoff(),
        pictures: picturesChoice, split: state.splitFor && state.splitFor.own === state.own ? state.splitFor : null,
        preview: { omit: previewOmit, seeds: previewSeeds, hidden: words.filter(function (w) { return !!previewNoPicture[w]; }) },
        items: draftItemEdits,
        materials: words.map(function (w) { return h.wordAsset(media, w, mineOf(w)); }) };
    }
    function strings(rows) { return Array.isArray(rows) && rows.length < 5000 && rows.every(function (s) { return typeof s === 'string'; }); }
    function all(obj, predicate) { return h.object(obj) && Object.keys(obj).every(function (k) { return predicate(obj[k], k); }); }
    function on(v) { return v === true; }
    function validItems(itemData) {
      if (!itemData) return itemData === null;
      if (!h.exact(itemData, 'ids changes pending') || !Array.isArray(itemData.ids)) return false;
      var e = itemData.changes, allowed = [];
      if (!itemData.ids.every(function (pair) {
        if (!Array.isArray(pair) || pair.length !== 2 || typeof pair[0] !== 'string' || !strings(pair[1])) return false;
        allowed.push(pair[0]);
        return true;
      })) return false;
      function candidate(c) {
        return all(c, function (v, k) { return /^(?:text|label|audio)$/.test(k) && typeof v === 'string' &&
          v.length < 300 && (k !== 'audio' || !/^(?:data|https?|javascript|file|blob):/i.test(v)); });
      }
      return h.exact(e, 'sectionOrder omitted distractorEdits removedChoices addedChoices') && strings(e.sectionOrder) &&
        JSON.stringify(e.sectionOrder.slice().sort()) === JSON.stringify(allowed.sort()) && all(e.omitted, on) &&
        all(e.distractorEdits, function (d) { return all(d, candidate); }) &&
        all(e.removedChoices, function (r) { return all(r, on); }) &&
        all(e.addedChoices, function (a) { return Array.isArray(a) && a.length < 50 && a.every(candidate); }) &&
        Array.isArray(itemData.pending) && itemData.pending.every(function (p) { return h.shape(p, { key: '', index: '', text: '' }); });
    }
    function valid(data, refs) {
      if (!h.exact(data, 'options words title pictures split preview items materials') || !h.object(data.options)) return false;
      var x = data.options, preview = data.preview;
      if (!h.shape(Object.assign({}, x, { mixSeed: null, segExtraChips: '' }), sample) ||
          !(x.mixSeed === null || Number.isSafeInteger(x.mixSeed)) || !(x.segExtraChips === '' || segChipCount(x.segExtraChips)) ||
          !(x.questionOrder === null || strings(x.questionOrder)) || !/^(own|pick)$/.test(x.mode) || !/^[ABC]$/.test(x.version) ||
          ![x.activities, x.shapes, x.stages, x.removed, x.chosen, x.warmupSounds, x.homeLanguages, x.followUpSkip].every(strings) ||
          x.activities.some(function (a) { return order.indexOf(a) < 0; }) ||
          !x.groups.every(function (g) { return h.shape(g, { label: '', stage: '', sound: '', shape: '', count: 0 }); }) ||
          !strings(data.words) || typeof data.title !== 'string' || !/^(?:on|off)?$/.test(data.pictures) ||
          !h.exact(preview, 'omit seeds hidden') || !all(preview.omit, on) || !all(preview.seeds, Number.isSafeInteger) || !strings(preview.hidden)) return false;
      if (data.split !== null && (!h.exact(data.split, 'per own groups') || !Number.isInteger(data.split.per) ||
          data.split.own !== x.own || !all(data.split.groups, strings))) return false;
      return validItems(data.items) && Array.isArray(data.materials) && data.materials.length === data.words.length &&
        data.materials.every(function (r, i) { return h.readWordAsset(refs, r).word === data.words[i]; });
    }
    function apply(data, refs, startup) {
      quietMakerDraft = true;
      makerLibraryFailed = false;
      draftImports = !startup;
      state = Object.assign(defaults(), data.options);
      if (data.split) state.splitFor = data.split;
      fromFile = Object.create(null);
      data.materials.forEach(function (r) {
        var entry = h.readWordAsset(refs, r);
        fromFile[entry.word] = entry;
      });
      draftItemEdits = data.items;
      picturesChoice = data.pictures;
      picturesNote = '';
      resetPreview(true);
      previewOmit = data.preview.omit;
      previewSeeds = data.preview.seeds;
      previewOwnPic = Object.create(null);
      previewNoPicture = Object.create(null);
      data.preview.hidden.forEach(function (w) { previewNoPicture[w] = true; });
      clearTimeout(ownTimer);
      clearTimeout(pickTimer);
      picked = null;
      pickRun++;
      $('f-own').value = state.own;
      if (!startup) {
        lessonTab = null;
        clearBuilt();
        syncHelpUi();
        syncExtraOptionsUi();
        syncStationBilingualUi();
        drawOwn();
        goTo(1, true);
      }
    }
    var followupMode = !!(window.AlloPacketHandoff && window.AlloPacketHandoff.followup && window.AlloPacketHandoff.followup.isEditor());
    makerDraft = h.mount({ editor: 'make', local: !lessonDraftTab && !followupMode, beforeReview: beforeReview,
      fields: 'f-keep-word-starts f-only-pictures', capture: capture, validate: valid, apply: apply,
      picture: function (uri) { return !!normalizeDraftPictureUri(uri); },
      note: 'The draft includes the selected words and lesson edits. A lesson opened from Lesson Map stays in this tab until you request a file.' });
    if (makerDraft && !followupMode) makerDraft.loadLocal();
    ['input', 'change', 'click'].forEach(function (event) {
      doc.addEventListener(event, function (e) {
        if (makerDraft && !$('teacher-draft').contains(e.target)) quietMakerDraft = false;
      }, true);
    });
  }
  function wordsForHandoff() {
    try { return typeof fileWords === 'function' ? fileWords() : []; } catch (_) { return []; }
  }
  function remember() {
    // A draft brought from a lesson belongs to this tab. Preserve the maker's own saved draft.
    if (makerDraft) return quietMakerDraft ? false : makerDraft.saveLocal();
    if (lessonDraftTab) return;
    try {
      var shapesNow = activeShapes(), stagesNow = cleanStages(state.stages);
      var payload = { v: 1, activities: state.activities, mode: state.mode, sound: state.sound, position: state.position,
        shape: shapesNow.length === 1 ? shapesNow[0] : '', stage: state.stage,
        own: state.own, version: state.version, length: state.length, count: state.count, hand: state.hand, chosen: state.chosen, choices: state.choices, tracing: state.tracing, directionsOnce: !!state.directionsOnce, repeatMissed: !!state.repeatMissed, mix: state.mix !== false,
        order: state.order === 'random' ? 'random' : 'common', shuffle: state.order === 'random' ? state.shuffle : 0, title: titleForHandoff(), words: wordsForHandoff(),
        spread: !!state.spread, label: state.label, groups: state.groups.map(function (g) { return { label: g.label, stage: g.stage, sound: g.sound, shape: g.shape, count: g.count }; }) };
      if (shapesNow.length >= 2) payload.shapes = shapesNow;
      if (state.multiStage) { payload.multiStage = true; payload.stages = stagesNow; }
      if (state.showLetters) payload.showLetters = true;
      if (state.splitWords) payload.splitWords = true;
      if (state.stationMode) payload.stationMode = true;
      if (state.helpMode && state.helpMode !== 'standard') payload.helpMode = state.helpMode;
      if (state.dynamicFormat === 'sandwich') payload.dynamicFormat = 'sandwich';
      if (state.helpBefore) payload.helpBefore = true;
      if (state.helpAfterMiss === false) payload.helpAfterMiss = false;
      if (state.helpAfterItem === false) payload.helpAfterItem = false;
      if (state.helpShort) payload.helpShort = true;
      if (state.helpFade) payload.helpFade = true;
      if (state.soundWarmup) payload.soundWarmup = true;
      if (cleanWarmupSounds(state.warmupSounds).length) payload.warmupSounds = cleanWarmupSounds(state.warmupSounds);
      if (state.l1Bridge) payload.l1Bridge = true;
      keepExtraOptions(payload);
      if (state.phase && String(state.phase).trim()) payload.phase = String(state.phase).trim().slice(0, 60);
      var homeLangs = cleanHomeLanguages(state.homeLanguages);
      if (homeLangs.length) payload.homeLanguages = homeLangs;
      if (directionBankNow()) payload.spokenDirections = state.spokenDirections;
      var glossObj = cleanGlossaryObj(state.bilingualGlossary);
      if (Object.keys(glossObj).length) payload.bilingualGlossary = glossObj;
      window.localStorage.setItem(STORE_KEY, JSON.stringify(payload));
    } catch (_) { /* a browser that cannot keep them still works */ }
  }
  // The file's title, for "Present or export slides" (packets-present-export.js reads it with the words).
  function titleForHandoff() {
    try { return String(titleNow()).slice(0, 80); } catch (_) { return ''; }
  }
  function readSharedUdlBilingualLang() {
    try {
      var _h = window.AlloPacketStudioHelpers;
      var raw = _h && typeof _h.readStorageItem === 'function' ? _h.readStorageItem(window, SHARED_UDL_KEY, null) : (window.localStorage && window.localStorage.getItem(SHARED_UDL_KEY));
      if (!raw) return '';
      var parsed = _h && typeof _h.safeJsonParse === 'function'
        ? _h.safeJsonParse(raw, { fallback: null })
        : JSON.parse(raw, function (k, v) { return k === '__proto__' || k === 'constructor' || k === 'prototype' ? undefined : v; });
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return '';
      var rawLang = parsed.bilingualLang != null ? parsed.bilingualLang
        : (Array.isArray(parsed.homeLanguages) && parsed.homeLanguages.length ? parsed.homeLanguages[0] : '');
      var code = String(rawLang || '').trim().toLowerCase().slice(0, 8);
      if (code.indexOf('-') > 0) code = code.split('-')[0];
      return SHARED_BI_LANGS.indexOf(code) >= 0 ? code : '';
    } catch (_) {
      return '';
    }
  }
  function recall() {
    var fresh = defaults(), saved = null;
    try {
      var _h = window.AlloPacketStudioHelpers;
      var rawSaved = _h && typeof _h.readStorageItem === 'function' ? _h.readStorageItem(window, STORE_KEY, null) : window.localStorage.getItem(STORE_KEY);
      saved = _h && typeof _h.safeJsonParse === 'function'
        ? _h.safeJsonParse(rawSaved || 'null', { fallback: null })
        : JSON.parse(rawSaved || 'null', function (k, v) { return k === '__proto__' || k === 'constructor' || k === 'prototype' ? undefined : v; });
    } catch (_) { saved = null; }
    if (!saved || saved.v !== 1) {
      var sharedLang = readSharedUdlBilingualLang();
      if (sharedLang) fresh.homeLanguages = [sharedLang];
      return fresh;
    }
    if (Array.isArray(saved.activities)) fresh.activities = order.filter(function (id) { return saved.activities.indexOf(id) >= 0; });
    if (saved.mode === 'own' || saved.mode === 'pick') fresh.mode = saved.mode;
    if (typeof saved.sound === 'string' && Array.prototype.some.call($('f-sound').options, function (option) { return option.value === saved.sound; })) fresh.sound = saved.sound;
    if (['any', 'first', 'middle', 'last'].indexOf(saved.position) >= 0) fresh.position = saved.position;
    // Choices kept from an earlier visit win over what a first visit starts with: "Any grade level" stays "Any grade level",
    // and a browser that kept its choices before 2026-11-16 keeps the pattern it started with then (CVC).
    if (Array.isArray(saved.shapes)) {
      fresh.shapes = cleanShapes(saved.shapes);
      fresh.shape = fresh.shapes.length === 1 ? fresh.shapes[0] : '';
    } else {
      fresh.shape = saved.shape === '' || validShape(saved.shape) ? saved.shape : 'CVC';
      fresh.shapes = fresh.shape ? [fresh.shape] : [];
    }
    fresh.stage = stageRow(saved.stage) || levelRow(saved.stage) ? saved.stage : '';
    if (Array.isArray(saved.stages)) fresh.stages = cleanStages(saved.stages);
    if (saved.multiStage === true || (fresh.stages.length >= 2 && saved.multiStage !== false)) fresh.multiStage = true;
    if (saved.order === 'random') { fresh.order = 'random'; fresh.shuffle = shuffleCount(saved.shuffle); }
    if (typeof saved.own === 'string') fresh.own = saved.own.slice(0, 4000);
    if (Object.prototype.hasOwnProperty.call(SEEDS, saved.version)) fresh.version = saved.version;
    if (saved.length === 'custom' || (Object.prototype.hasOwnProperty.call(LENGTH_NAMES, saved.length) && Object.prototype.hasOwnProperty.call(core.LESSON_LENGTHS, saved.length))) fresh.length = saved.length;
    if (wordCount(saved.count)) fresh.count = wordCount(saved.count);
    if (saved.hand === true) fresh.hand = true;
    if (saved.spread === true) fresh.spread = true;
    if (GROUP_LABELS.indexOf(saved.label) >= 0) fresh.label = saved.label;
    if (Array.isArray(saved.groups)) fresh.groups = saved.groups.slice(0, MAX_GROUPS).filter(function (g) { return g && typeof g === 'object'; }).map(cleanGroup);
    if (TRACE_CASES.indexOf(saved.tracing) >= 0) fresh.tracing = saved.tracing;
    if (CHOICE_LEVELS.indexOf(saved.choices) >= 0) fresh.choices = saved.choices;
    if (saved.showLetters === true) fresh.showLetters = true;
    if (saved.directionsOnce === true) fresh.directionsOnce = true;
    if (saved.repeatMissed === true) fresh.repeatMissed = true;
    recallExtraOptions(fresh, saved);
    if (saved.stationMode === true) fresh.stationMode = true;
    if (['standard', 'practice', 'dynamic', 'check', 'custom'].indexOf(saved.helpMode) >= 0) fresh.helpMode = saved.helpMode;
    if (saved.dynamicFormat === 'sandwich') fresh.dynamicFormat = 'sandwich';
    if (saved.helpBefore === true) fresh.helpBefore = true;
    if (saved.helpAfterMiss === false) fresh.helpAfterMiss = false;
    if (saved.helpAfterItem === false) fresh.helpAfterItem = false;
    if (saved.helpShort === true) fresh.helpShort = true;
    if (saved.helpFade === true) fresh.helpFade = true;
    if (saved.soundWarmup === true) fresh.soundWarmup = true;
    fresh.warmupSounds = cleanWarmupSounds(saved.warmupSounds);
    if (saved.l1Bridge === true) fresh.l1Bridge = true;
    if (typeof saved.phase === 'string' && saved.phase.trim()) fresh.phase = saved.phase.trim().slice(0, 60);
    if (Array.isArray(saved.homeLanguages)) fresh.homeLanguages = cleanHomeLanguages(saved.homeLanguages);
    if (typeof saved.spokenDirections === 'string' && directionBankFor(saved.spokenDirections)) fresh.spokenDirections = saved.spokenDirections;
    if (saved.bilingualGlossary && typeof saved.bilingualGlossary === 'object') fresh.bilingualGlossary = cleanGlossaryObj(saved.bilingualGlossary);
    if (saved.mix === false) fresh.mix = false;
    if (saved.splitWords === true) fresh.splitWords = true;
    if (Array.isArray(saved.chosen)) fresh.chosen = saved.chosen.filter(function (word, i, all) { return typeof word === 'string' && /^[a-z]+$/.test(word) && word.length >= 2 && word.length <= maxLetters() && all.indexOf(word) === i; }).slice(0, MAX_WORDS);
    return fresh;
  }

  // ---------------------------------------------------------------------------
  // Step 1: what to practice
  // ---------------------------------------------------------------------------
  function listed(names) { return names.length > 1 ? names.slice(0, -1).join(', ') + ' and ' + names[names.length - 1] : names.join(''); }
  function drawStrands() {
    var host = $('strands');
    host.textContent = '';
    strands.forEach(function (strand) {
      // One box for each group of activities (2026-11-16). It opens by itself when one of its activities is chosen
      // (openStrands); its top line says how many are.
      var group = el('details', 'strand');
      group.setAttribute('aria-labelledby', 'strand-' + strand.key);
      group.setAttribute('data-strand', strand.key);
      var head = el('summary', 'strand-head');
      var title = el('h3', '', strand.name);
      title.id = 'strand-' + strand.key;
      var area = typeof core.strandBig5Label === 'function' ? core.strandBig5Label(strand.key) : '';
      if (area) title.appendChild(el('span', 'strand-area', ' · ' + area));
      head.appendChild(title);
      head.appendChild(el('span', 'strand-count'));
      // Every offered activity has a phrase, or the line is left out rather than naming only some of them.
      var doing = strand.ids.map(function (id) { return ACTIVITY_DOING[id]; });
      if (doing.length && doing.every(Boolean)) head.appendChild(el('span', 'strand-line', 'Students ' + listed(doing) + '.'));
      group.appendChild(head);
      var usual = (USUAL[strand.key] || []).filter(function (id) { return strand.ids.indexOf(id) >= 0; });
      if (usual.length && usual.length < strand.ids.length) {
        var button = el('button', 'btn btn-text btn-small strand-usual', 'Choose the usual set');
        button.type = 'button';
        button.setAttribute('aria-label', 'Choose the usual set for ' + strand.name + ': ' + usual.map(core.activityEnglishName).join(', '));
        button.addEventListener('click', function () {
          state.activities = order.filter(function (id) { return strand.ids.indexOf(id) >= 0 ? usual.indexOf(id) >= 0 : state.activities.indexOf(id) >= 0; });
          activitiesChanged();
        });
        group.appendChild(button);
      }
      var list = el('div', 'choices');
      strand.ids.forEach(function (id) {
        var label = el('label', 'choice');
        var box = el('input');
        box.type = 'checkbox';
        box.value = id;
        box.addEventListener('change', function () {
          state.activities = order.filter(function (other) { return other === id ? box.checked : state.activities.indexOf(other) >= 0; });
          activitiesChanged();
        });
        label.appendChild(box);
        label.appendChild(el('span', 'choice-name', core.activityLabel(id)));
        label.appendChild(el('span', 'choice-line', core.activitySkillLabel(id) + '.'));
        if (wsActivityExampleText(id)) label.appendChild(el('span', 'choice-example', wsActivityExampleText(id)));
        if (CARD_NOTES[id]) label.appendChild(el('span', 'choice-note', CARD_NOTES[id]));
        list.appendChild(label);
      });
      group.appendChild(list);
      host.appendChild(group);
    });
    // What is not offered, and the plain reason for each kind, folded behind one line.
    var held = heldBack.map(core.activityEnglishName);
    var missing = core.activityIds().filter(function (id) { return order.indexOf(id) < 0 && heldBack.indexOf(id) < 0; }).map(core.activityEnglishName);
    var parts = [];
    if (held.length) parts.push(listed(held) + ' (' + HELD_BACK_REASON + ').');
    if (missing.length) parts.push(listed(missing) + ' (' + (missing.length === 1 ? 'it' : 'they') + ' cannot be made from a word list alone yet).');
    setText('not-offered-text', parts.length ? 'Not in this version: ' + parts.join(' ') : '');
    show('not-offered-text', parts.length > 0);
  }
  function syncActivities() {
    Array.prototype.forEach.call($('strands').querySelectorAll('input[type="checkbox"]'), function (box) {
      box.checked = state.activities.indexOf(box.value) >= 0;
      box.parentNode.classList.toggle('is-on', box.checked);
    });
    var tracing = state.activities.indexOf('letter_tracing') >= 0;
    show('trace-cases-field', tracing);
    if ($('f-trace-cases')) $('f-trace-cases').value = state.tracing;
    var leveled = state.activities.some(function (id) { return CHOICE_ACTIVITIES.indexOf(id) >= 0; });
    show('choice-level-field', leveled);
    if ($('f-choices')) $('f-choices').value = state.choices;
    var letterHints = state.activities.some(function (id) { return LETTER_HINT_ACTIVITIES.indexOf(id) >= 0; });
    show('show-letters-field', letterHints);
    var showLettersBox = $('f-show-letters');
    if (showLettersBox) { showLettersBox.checked = !!state.showLetters; showLettersBox.parentNode.classList.toggle('is-on', showLettersBox.checked); }
    // Each group's top line: how many of its activities are chosen.
    Array.prototype.forEach.call($('strands').querySelectorAll('details.strand'), function (group) {
      var on = group.querySelectorAll('input[type="checkbox"]:checked').length, node = group.querySelector('.strand-count');
      if (node) node.textContent = on ? on + ' chosen' : 'none chosen';
    });
    // 2026-11-18 / 2026-11-21: with two or more activities, "Mix the activities" is surfaced directly below the activities.
    var mixable = state.activities.length >= 2;
    show('mix-field', mixable);
    var mixBox = $('f-mix');
    if (mixBox) { mixBox.checked = state.mix !== false; mixBox.parentNode.classList.toggle('is-on', mixBox.checked); }
    // "More options" of step 1 (drawMore1), with the extra chips of Break it Down among its choices.
    syncExtraOptionsUi();
    var n = state.activities.length;
    setText('activity-count', n ? count(n, 'activity', 'activities') + ' chosen.' : 'No activity is chosen yet.');
    if (n) setText('step-1-problem', '');
    else openMore('activity-choices', true);
    syncHelpApplies();
    drawQuick();
  }
  function activitiesChanged() {
    // The teacher's own order was for the activities as they were: a new set starts from the mix (or one at a time).
    state.questionOrder = null;
    if (state.activities.indexOf('decoding') >= 0 && picturesChoice === 'off') picturesChoice = '';
    syncActivities();
    remember();
  }
  // A "More options" box opens by itself when something inside it is set. It is never closed for the teacher.
  function openMore(id, set) { var box = $(id); if (box && set && !box.open) box.open = true; }
  function closeMores() { ['more-1', 'more-2', 'more-3', 'ws-item-editor'].forEach(function (id) { if ($(id)) $(id).open = false; }); }
  // The groups of step 1: open when one of their activities is chosen. With none chosen anywhere, all are open.
  function openStrands() {
    var any = state.activities.length > 0;
    Array.prototype.forEach.call($('strands').querySelectorAll('details.strand'), function (group) {
      group.open = !any || group.querySelectorAll('input[type="checkbox"]:checked').length > 0;
    });
  }
  // The line under "Make this file": what the file would be made with, as chosen now.
  function sameSet(a, b) {
    if (a.length !== b.length) return false;
    var sortedA = a.slice().sort(), sortedB = b.slice().sort();
    for (var i = 0; i < sortedA.length; i++) if (sortedA[i] !== sortedB[i]) return false;
    return true;
  }
  function applyRecipe(id, classroom) {
    var spec = QUICK_RECIPES[id];
    if (!spec) return;
    var acts = order.filter(function (act) { return spec.activities.indexOf(act) >= 0; });
    if (!acts.length) return;
    wordStartPacket = null;
    state.activities = acts;
    state.mode = 'pick';
    state.hand = false;
    state.multiStage = false;
    state.stages = [];
    state.stage = spec.stage || '';
    // A named word count is the size of the whole word list. A saved
    // "different words per activity" setting must not multiply that count.
    if (classroom) {
      state.splitWords = false;
      state.splitFor = null;
      state.length = 'custom';
      state.count = classroom.count;
      // Sound shapes alone cannot select a spelling pattern. For example,
      // ship and cat both have the CVC sound shape. Use the editable word
      // list for spelling-specific starters, with the usual availability checks.
      if (classroom.words) {
        state.chosen = classroom.words.filter(function (w) { return allowAutomaticWord(w) && usable(w); }).slice(0, classroom.count);
        state.hand = true;
      }
    }
    setShapes(classroom && classroom.words ? [] : spec.shapes || []);
    state.sound = '';
    state.position = 'any';
    state.groups = [];
    state.removed = [];
    state.questionOrder = null;
    state.titleEdited = false;
    state.title = '';
    picked = null;
    syncActivities();
    openStrands();
    syncPickControls();
    remember();
  }
  function drawQuick() {
    if (!$('quick-line')) return;
    var acts = order.filter(function (id) { return state.activities.indexOf(id) >= 0; }).map(core.activityLabel);
    var stages = activeStages(), shapes = activeShapes();
    var levelText = stages.length >= 2 ? stages.length + ' mixed levels' : stages.length === 1 ? stageName(stages[0]) : 'Any level';
    var shapeText = shapes.length >= 2 ? ', ' + shapes.join(' + ') : shapes.length === 1 ? ', ' + shapes[0] : '';
    var available = state.mode === 'own' || state.hand || currentPick() ? fileWords().length : fileCount(state.length);
    var words = state.mode === 'own' ? 'Your own words' : state.hand ? handWords().slice(0, 4).join(', ') + (available > 4 ? '…' : '') : levelText + shapeText;
    if (available && acts.length) words += ' · ' + estimate(available, acts.length, state.mode === 'pick' && !state.hand ? wordsFor(state.length) : 0);
    setText('quick-activities', acts.length ? listed(acts) : 'Choose at least one activity first.');
    setText('quick-words', acts.length ? words : '');
    Array.prototype.forEach.call(doc.querySelectorAll('#quick [data-recipe]'), function (btn) {
      var spec = QUICK_RECIPES[btn.getAttribute('data-recipe')];
      if (!spec) return;
      var wantActs = order.filter(function (id) { return spec.activities.indexOf(id) >= 0; });
      var active = state.mode === 'pick' && !state.hand && !state.multiStage && !state.sound && !groupsOn()
        && state.stage === (spec.stage || '') && sameSet(shapes, spec.shapes || []) && sameSet(state.activities, wantActs);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
  }

  // ---------------------------------------------------------------------------
  // Step 2: which words
  // ---------------------------------------------------------------------------
  function seed() { return SEEDS[state.version] || 1; }
  function soundName(label) { return SOUND_NAMES[label] || label; }
  // How many words a file of this length uses: the app's lengths (10, 20, 30 questions) shared between the activities.
  // Custom: the number the teacher typed, as words (1 to MAX_WORDS).
  function wordsFor(length) {
    if (length === 'custom') return wordCount(state.count) || CUSTOM_WORDS;
    var row = core.LESSON_LENGTHS[length] || core.LESSON_LENGTHS.regular;
    return Math.max(1, Math.min(MAX_WORDS, Math.ceil(row.items / Math.max(1, state.activities.length))));
  }
  // 2026-12-09: different words in each activity (step 1). Each activity gets the number above of its own words, so the
  // file uses that number for each activity (at most MAX_WORDS in all). Words the teacher chose or typed are shared out.
  function splitting() { return !!state.splitWords && state.activities.length >= 2; }
  function fileCount(length) { var n = wordsFor(length); return splitting() ? Math.min(MAX_WORDS, n * state.activities.length) : n; }
  // With more groups of words (New, Review...): each word's group as a number, the first group 0, for the builder to give
  // each activity its share of each group. The labels stay on this page.
  function splitGroupsOf(pick) {
    var out = {};
    if (!pick || !Array.isArray(pick.parts) || pick.parts.length < 2) return out;
    pick.parts.forEach(function (part, i) { (part.words || []).forEach(function (w) { if (i && i <= 2 && !Object.prototype.hasOwnProperty.call(out, w)) out[w] = i; }); });
    return out;
  }
  // Words typed or chosen by hand, shared out between the activities: what the file then has ('' when not splitting).
  // A file opened again keeps its own number for each activity while its words are unchanged (state.splitFor).
  function splitNote(n) {
    if (!splitting() || !n || (state.mode === 'pick' && !state.hand)) return '';
    var acts = state.activities.length, kept = state.mode === 'own' && state.splitFor && state.splitFor.own === state.own;
    var questions = kept ? state.splitFor.per * acts : Math.ceil(n / acts) * acts;
    return 'Different words in each activity: each word is used once, so the file has about ' + count(questions, 'question') + '.';
  }
  // How many words the picker lists: enough for a Long file, or for Custom when that is more.
  function pickTarget() { return Math.max(fileCount('long'), state.length === 'custom' ? fileCount('custom') : 0); }
  // Deliberately outside saved settings, links and student files. A fresh packet
  // (including one reopened from a file) always starts with the filter on.
  var wordStartPacket = null, filterWordStarts = true, reviewedStarts = '';
  function filterStartsOn() { return wordStartPacket !== state || filterWordStarts; }
  function pickSettings(asked) {
    asked.activities = state.activities;
    asked.filterWordStarts = filterStartsOn();
    return asked;
  }
  function screenWordStarts() { return filterStartsOn() && builder.wordStartActivities(state.activities).length > 0; }
  function allowAutomaticWord(word) {
    return !screenWordStarts() || !builder.wordsToReview([word]).length;
  }
  function wordStartReview() {
    var acts = builder.wordStartActivities(state.activities);
    var manual = state.mode === 'own' || state.hand;
    var on = filterStartsOn();
    var words = !acts.length || (on && !manual) ? [] : builder.wordsToReview(manual ? chosenWords() : fileWords());
    var key = words.length && on ? JSON.stringify([state.mode, acts, words]) : '';
    var kept = !!key && wordStartPacket === state && reviewedStarts === key;
    return { acts: acts, words: words, key: key, kept: kept, pending: !!key && !kept };
  }
  function drawWordStartReview() {
    var review = wordStartReview();
    if (!review.kept) reviewedStarts = '';
    if (wordStartPacket && wordStartPacket !== state) wordStartPacket = null;
    show('word-start-filter', !!review.acts.length);
    var active = $('f-word-start-filter'), keep = $('f-keep-word-starts');
    if (active) active.checked = filterStartsOn();
    if (keep) keep.checked = review.kept;
    show('word-start-review', !!review.words.length);
    show('word-start-keep', !!review.key);
    if (review.acts.length) {
      setText('word-start-hint', 'Applies to ' + listed(review.acts.map(core.activityLabel)) +
        '. You can type or select a word and review it here. Turning this off affects only this packet. Checks on blocked words, shuffled tiles and wrong answers stay on.');
    }
    var message = review.words.length ? 'As students spell ' + listed(review.words) +
      ', the first letters may briefly form a vulgar word. ' +
      (review.key ? 'Keep the listed words below or change your selection.' : 'The filter is off for this packet.') : '';
    if ($('word-start-warning') && $('word-start-warning').textContent !== message) setText('word-start-warning', message);
    return review;
  }
  function criteria(change) {
    var now = { sound: state.sound, position: state.position, shapes: activeShapes(), stages: activeStages() };
    Object.keys(change || {}).forEach(function (key) {
      if (key === 'shape') now.shapes = change.shape ? cleanShapes([change.shape]) : [];
      else if (key === 'shapes') now.shapes = cleanShapes(change.shapes);
      else if (key === 'stage') now.stages = change.stage ? cleanStages([change.stage]) : [];
      else if (key === 'stages') now.stages = cleanStages(change.stages);
      else now[key] = change[key];
    });
    // The words the teacher removed are NOT handed to the picker (see pick): a few more words are asked for instead.
    var asked = pickSettings({ count: pickTarget() + state.removed.length, exclude: recordedOnly.slice() });
    if (now.sound) { asked.targetSound = now.sound; asked.position = now.position; }
    if (now.shapes.length >= 2) asked.shapes = now.shapes.slice();
    else if (now.shapes.length === 1) asked.shape = now.shapes[0];
    if (now.stages.length >= 2) asked.stages = now.stages.slice();
    else if (now.stages.length === 1) {
      now.stage = now.stages[0];
      if (levelRow(now.stage)) asked.level = levelRow(now.stage).level;
      else if (now.stage) asked.stage = now.stage;
    }
    var multi = now.shapes.length >= 2 || now.stages.length >= 2;
    // "Pick different words", or 2+ categories: full-pool seeded randomization instead of most-common-first.
    if (state.order === 'random' || multi) asked.mix = 'any';
    // Mixed by number of sounds, when asked for and no pattern is chosen (a pattern fixes the number of sounds).
    if (state.spread && !now.shapes.length) asked.spread = 'sounds';
    return asked;
  }
  // The seed of the pick: the version's, and with "Pick different words" which random set it is. The seed the file is
  // BUILT with stays the version's (1, 2 or 3; see packetOptions), so "Open a file I made", the versions in turn for each
  // student and the wrong answers work as they did.
  function pickSeed() { return state.order === 'random' ? 'r' + shuffleCount(state.shuffle) + '|' + seed() : seed(); }
  // Removing a word removes only that word: the picker's answer is the same as before the removal, and the removed
  // words are taken out of it here, so every other word keeps its place and the next one in line fills the gap.
  // (Until 2026-11-16 the removed words were left out inside the picker, whose seeded mix then changed other words.)
  function pickFirst(change) {
    var result = builder.pickWords(criteria(change), { wordlist: wordlist, core: core, dictionary: dictionary, seed: pickSeed() });
    if (!state.removed.length) return result;
    var gone = 0;
    var words = result.words.filter(function (word) { var out = state.removed.indexOf(word) >= 0; if (out) gone += 1; return !out; }).slice(0, pickTarget());
    return { words: words, pool: Math.max(0, result.pool - state.removed.length), reasons: result.reasons, criteria: result.criteria, removed: gone };
  }

  // ---------------------------------------------------------------------------
  // More groups of words (2026-11-16): new words and review words in one file
  // ---------------------------------------------------------------------------
  // The first group is the choices of step 2. Each further group has its own grade level, sound and pattern, and a
  // number of words. The file's length does not change: a group's words take places from the first group, which
  // keeps at least one. The words are spread through the list, so a student meets them mixed. The label is for the
  // teacher (the chips, the summary of step 3): it is not written anywhere a student sees.
  function cleanGroup(g) {
    var n = Math.floor(Number(g.count));
    return { label: GROUP_LABELS.indexOf(g.label) >= 0 ? g.label : GROUP_LABELS[1], stage: stageRow(g.stage) || levelRow(g.stage) ? g.stage : '',
      sound: typeof g.sound === 'string' && Array.prototype.some.call($('f-sound').options, function (option) { return option.value === g.sound; }) ? g.sound : '', shape: SHAPES.some(function (row) { return row[0] === g.shape; }) ? g.shape : '',
      count: n >= 1 && n <= MAX_GROUP_WORDS ? n : 3 };
  }
  function groupsOn() { return state.mode === 'pick' && !state.hand && state.groups.length > 0; }
  function pickGroup(group, taken, index) {
    var asked = pickSettings({ count: MAX_GROUP_WORDS + state.removed.length + taken.length, exclude: recordedOnly.concat(taken) });
    if (group.sound) { asked.targetSound = group.sound; asked.position = 'any'; }
    if (group.shape) asked.shape = group.shape;
    if (levelRow(group.stage)) asked.level = levelRow(group.stage).level; else if (group.stage) asked.stage = group.stage;
    if (state.order === 'random') asked.mix = 'any';
    if (state.spread && !group.shape) asked.spread = 'sounds';
    var result = builder.pickWords(asked, { wordlist: wordlist, core: core, dictionary: dictionary, seed: pickSeed() + '|group' + (index + 1) });
    return { pool: result.pool, words: result.words.filter(function (word) { return state.removed.indexOf(word) < 0; }) };
  }
  // Several lists as one, each spread evenly through it (6 and 4: the fourth, sixth ... places go to the second list).
  function spreadThrough(lists) {
    var all = [];
    lists.forEach(function (list, li) { list.forEach(function (word, i) { all.push({ word: word, at: (i + 0.5) / list.length, list: li }); }); });
    all.sort(function (a, b) { return a.at - b.at || a.list - b.list; });
    return all.map(function (entry) { return entry.word; });
  }
  function pick(change) {
    var main = pickFirst(change);
    if (change || !groupsOn()) return main;
    var total = fileCount(state.length), room = total - 1, taken = [], labels = Object.create(null), parts = [];
    state.groups.forEach(function (group, index) {
      var got = pickGroup(group, taken, index), use = got.words.slice(0, Math.max(0, Math.min(group.count, room)));
      room -= use.length;
      use.forEach(function (word) { labels[word] = group.label; });
      taken = taken.concat(use);
      parts.push({ label: group.label, words: use, pool: got.pool, asked: group.count });
    });
    var rest = main.words.filter(function (word) { return taken.indexOf(word) < 0; });
    var first = rest.slice(0, Math.max(1, total - taken.length));
    first.forEach(function (word) { labels[word] = state.label; });
    var file = spreadThrough([first].concat(parts.map(function (part) { return part.words; })));
    return { words: file.concat(rest.slice(first.length)), pool: main.pool, reasons: main.reasons, criteria: main.criteria, removed: main.removed,
      labels: labels, parts: [{ label: state.label, words: first, pool: main.pool, asked: first.length }].concat(parts), madeFor: total, firstCount: first.length };
  }
  // The pick is made for one length. When the length has changed since (step 3), it is made again before it is read.
  function currentPick() {
    if (picked && picked.madeFor != null && picked.madeFor !== fileCount(state.length)) { try { picked = pick(); } catch (_) { /* the last pick stays */ } }
    return picked;
  }

  // The sounds that at least one word on offer has. The picker itself says which words are on offer.
  function soundsOnOffer() {
    var have = {};
    builder.pickWords({ count: 100000, exclude: recordedOnly }, { wordlist: wordlist, core: core, dictionary: dictionary, seed: 1 }).words.forEach(function (word) {
      var taught = dictionary.lookup(word)[0];
      if (taught) Array.prototype.forEach.call(taught, function (label) { have[label] = true; });
    });
    return have;
  }
  // The sounds the words of ONE or MORE grade levels have, or null for any grade level (then every sound on offer has words).
  // Kept for each grade level until the words left out change (a recording added or removed in My words).
  var soundsAtStage = {};
  function soundsFor(stage) {
    if (Array.isArray(stage)) {
      if (!stage.length) return null;
      if (stage.length === 1) return soundsFor(stage[0]);
      var union = {};
      stage.forEach(function (id) {
        var one = soundsFor(id);
        if (one) Object.keys(one).forEach(function (k) { union[k] = true; });
      });
      return union;
    }
    if (!stage) return null;
    var key = stage + '|' + recordedOnly.length + '|' + screenWordStarts();
    if (!soundsAtStage[key]) {
      var have = {};
      var ask = pickSettings({ count: 100000, exclude: recordedOnly });
      if (levelRow(stage)) ask.level = levelRow(stage).level; else ask.stage = stage;
      builder.pickWords(ask, { wordlist: wordlist, core: core, dictionary: dictionary, seed: 1 }).words.forEach(function (word) {
        var taught = dictionary.lookup(word)[0];
        if (taught) Array.prototype.forEach.call(taught, function (label) { have[label] = true; });
      });
      soundsAtStage[key] = have;
    }
    return soundsAtStage[key];
  }
  // The stage rows come from the builder (its table names the document behind each row).
  function stageRow(id) {
    for (var i = 0; i < stageRows.length; i++) if (stageRows[i].id === id) return stageRows[i];
    return null;
  }
  // The wider levels (the builder's WIDER_LEVELS): two more choices in the Grade level list that are not grade levels.
  // Kept in state.stage as 'wider:challenging' or 'wider:advanced'.
  // The longest practice word: the builder's number (15 since 2026-11-16; a grade level's own words stay at 10 letters).
  // Asked for when needed: the builder is set after this script's first lines have run.
  function maxLetters() { return (builder && builder.MAX_LETTERS) || 10; }
  var LEVELS = [
    { id: 'wider:challenging', level: 'challenging', name: 'More challenging words', line: 'Past the levels: words found in at least 10 of the 400 children\'s books, but not among the most familiar. Chosen by how widely a word is used, not from a curriculum. Any letter pattern, up to 15 letters.' },
    { id: 'wider:advanced', level: 'advanced', name: 'Advanced words', line: 'Rarer words: in fewer than 10 of the 400 children\'s books, or in none. For older students, enrichment and spelling practice. Chosen by how widely a word is used, not from a curriculum. Any letter pattern, up to 15 letters.' },
  ];
  var widerGroup = null;
  function levelRow(id) { for (var i = 0; i < LEVELS.length; i++) if (LEVELS[i].id === id) return LEVELS[i]; return null; }
  // 2026-11-18 (owner): a level is named by what it practices ("Level 1: Short vowels"), never by grade: an older
  // student who needs to start at the first level, or who makes a file, is not told it is for kindergarten. The default
  // table's rows are numbered; another curriculum's (shown on request) are not, so two rows never share a number.
  // The grade of each level: gradeName(), shown to teachers under "Grade for each level" (#stage-key).
  var LEVEL_NAMES = {
    'K early': 'Short vowels', 'K late': 'Long vowel at the end', 'G1 early': 'sh, ch, th and blends',
    'G1 late': 'Final e, vowel teams and r-controlled vowels', 'G2': 'More vowel teams, diphthongs and soft c/g', 'G3+': 'Longer words',
    'Reception': 'Letter sounds and first digraphs', 'Year 1': 'Final e, vowel teams and r-controlled vowels',
    'Year 2': 'Soft c and g, kn, wr and -tion'
  };
  function gradeName(id) { var row = stageRow(id); return String(row ? row.label : id).split(':')[0].trim(); }
  function levelNumber(id) {
    var n = 0;
    for (var i = 0; i < stageRows.length; i++) if (!otherStage(stageRows[i])) { n++; if (stageRows[i].id === id) return n; }
    return 0;
  }
  function stageName(id) {
    var wide = levelRow(id), row = stageRow(id);
    if (wide) return wide.name;
    if (!row || !LEVEL_NAMES[id]) return gradeName(id);
    var n = otherStage(row) ? 0 : levelNumber(id);
    return (n ? 'Level ' + n + ': ' : '') + LEVEL_NAMES[id];
  }
  // "Grade for each level": every row of the table under its curriculum, then the wider levels, which have no grade.
  function drawStageKey() {
    var host = $('stage-key-body');
    if (!host) return;
    host.textContent = '';
    var groups = [];
    stageRows.forEach(function (row) {
      var name = String(row.frameworkLabel || '');
      var group = groups.filter(function (g) { return g.name === name; })[0];
      if (!group) { group = { name: name, rows: [] }; groups.push(group); }
      group.rows.push(row);
    });
    groups.forEach(function (group) {
      if (group.name) host.appendChild(el('p', 'stage-key-head', group.name));
      var list = el('ul', 'stage-key-list');
      group.rows.forEach(function (row) {
        var item = el('li');
        item.appendChild(el('b', '', stageName(row.id)));
        item.appendChild(doc.createTextNode(' — ' + gradeName(row.id)));
        list.appendChild(item);
      });
      host.appendChild(list);
    });
    var wide = el('ul', 'stage-key-list');
    var item = el('li');
    item.appendChild(el('b', '', LEVELS.map(function (row) { return row.name; }).join(' and ')));
    item.appendChild(doc.createTextNode(' — no grade: chosen by how widely a word is used.'));
    wide.appendChild(item);
    host.appendChild(wide);
  }
  function stageDetail(id) { var row = stageRow(id); return row ? String(row.label).split(':').slice(1).join(':').trim() : ''; }
  // One short line for a stage, made from the builder's own row: a few of its example words and its limits.
  function stageLine(id) {
    if (levelRow(id)) return levelRow(id).line;
    var row = stageRow(id);
    if (!row) return STAGE_HINT;
    var examples = [], parts = [], limits = [];
    (stageDetail(id).match(/\(([^)]*)\)/g) || []).forEach(function (group) {
      group.slice(1, -1).split(',').slice(0, 2).forEach(function (word) {
        var plain = word.trim();
        if (/^[a-z]+$/.test(plain) && examples.length < 5) examples.push(plain);
      });
    });
    if (row.maxSounds > 0) limits.push('up to ' + count(row.maxSounds, 'sound'));
    if (row.maxSyllables > 0) limits.push(row.maxSyllables === 1 ? 'one syllable' : 'up to ' + row.maxSyllables + ' syllables');
    if (examples.length) parts.push('New here: ' + examples.join(', ') + '.');
    parts.push(limits.length ? limits.join(', ').replace(/^u/, 'U').replace(/^o/, 'O') + '.' : 'Words of any length.');
    if (row.verified === false) parts.push('Not yet checked against a source.');
    return parts.join(' ');
  }
  // The longer note, behind "Why": what the builder's stage table says the stage adds, and its source.
  function stageWhy(id) {
    var row = stageRow(id), detail = stageDetail(id);
    if (!row) return '';
    return (detail ? detail.charAt(0).toUpperCase() + detail.slice(1) + '. ' : '') + (row.note || '');
  }
  var GROUP_LABELS = ['New', 'Review', 'Challenge', 'Extra'], MAX_GROUPS = 2, MAX_GROUP_WORDS = 20;
  // A word's number of sounds: the teacher's own, when they set them, else the dictionary's.
  function soundsIn(word) {
    var mine = typeof ownSoundsOf === 'function' ? ownSoundsOf(word) : null;
    if (mine && mine.length) return mine.length;
    var row = wordlist.get(word);
    return row ? row.sounds : 0;
  }
  // What the words do not suit (2026-11-16). Sound Counting needs words with different numbers of sounds: with the
  // most common words first, ten words were all 2 or 3 sounds long, and with a pattern chosen all the same.
  function drawMixNotes() {
    var host = $('mix-notes');
    if (!host) return;
    host.textContent = '';
    if (state.mode !== 'pick') { show('mix-notes', false); return; }
    var words = chipWords();
    var counting = state.activities.indexOf('counting') >= 0 && words.length >= 3;
    var numbers = [];
    words.forEach(function (word) { var n = soundsIn(word); if (n && numbers.indexOf(n) < 0) numbers.push(n); });
    numbers.sort(function (a, b) { return a - b; });
    var picking = state.mode === 'pick' && !state.hand, name = core.activityLabel('counting');
    var hasShape = activeShapes().length > 0;
    // What the grade level has to offer with any pattern: the button is there only when it would change something.
    var offer = picking ? poolSoundNumbers() : [], mixedNow = picking && state.spread && !hasShape;
    if (counting && numbers.length && numbers.length <= 2) {
      var note = el('p', 'note mix-note');
      note.setAttribute('data-mix', 'counting');
      note.appendChild(el('span', '', numbers.length === 1
        ? name + ': every word here has ' + count(numbers[0], 'sound') + ', so the answer is always ' + numbers[0] + '.'
        : name + ': these words have only ' + numbers[0] + ' or ' + numbers[1] + ' sounds, so there are only two answers.'));
      if (picking && !mixedNow && offer.length > numbers.length) {
        var fix = el('button', 'btn btn-small', hasShape ? 'Mix in words with other numbers of sounds (any pattern)' : 'Mix in words with other numbers of sounds');
        fix.type = 'button';
        fix.id = 'mix-fix';
        fix.addEventListener('click', function () { state.spread = true; setShapes([]); pickChanged(false); mixFocus = 'mix-undo'; });
        note.appendChild(document.createTextNode(' '));
        note.appendChild(fix);
      } else if (picking) note.appendChild(el('span', 'mix-why', ' The words that fit these choices all have ' + (offer.length > 1 ? offer.slice(0, -1).join(', ') + ' or ' + offer[offer.length - 1] : (offer[0] || numbers[0])) + ' sounds. A later level, or no sound to practice, gives a wider mix.'));
      else note.appendChild(el('span', 'mix-why', ' Add a few words with a different number of sounds.'));
      host.appendChild(note);
    }
    if (picking && state.spread && !hasShape) {
      var on = el('p', 'result-sub mix-on');
      on.setAttribute('data-mix', 'spread');
      on.appendChild(el('span', '', numbers.length > 1 ? 'The words are mixed by their number of sounds (' + numbers[0] + ' to ' + numbers[numbers.length - 1] + ').' : 'The words are mixed by their number of sounds.'));
      var undo = el('button', 'btn btn-text btn-small', 'Stop mixing by number of sounds');
      undo.type = 'button';
      undo.id = 'mix-undo';
      undo.addEventListener('click', function () { state.spread = false; pickChanged(false); mixFocus = 'mix-fix'; });
      on.appendChild(document.createTextNode(' '));
      on.appendChild(undo);
      host.appendChild(on);
    }
    var wantCount = Math.max(4, Math.min(wordsFor(state.length), MAX_WORDS));
    if (state.activities.indexOf('syllable_blending') >= 0 && words.length > 0 && typeof core.resolveSyllableTask === 'function') {
      var compReady = words.filter(function (w) { var t = core.resolveSyllableTask(w, null, 'en'); return !!(t && t.supported); }).length;
      if (compReady * 2 < words.length) {
        var sbNote = el('p', 'note mix-note');
        sbNote.setAttribute('data-mix', 'syllable_blending');
        sbNote.appendChild(el('span', '', core.activityLabel('syllable_blending') + ' uses two-part compound words (like sunset, cupcake, starfish). '
          + (compReady ? compReady + ' of ' + words.length + ' words here fit.' : 'None of the words here are compound words.')));
        var compPool = (typeof core.compoundWords === 'function' ? core.compoundWords() : []).filter(function (w) { return allowAutomaticWord(w) && usable(w); });
        if (compPool.length >= 2) {
          var sbFix = el('button', 'btn btn-small', 'Use compound words');
          sbFix.type = 'button';
          sbFix.id = 'mix-fix-compound';
          sbFix.addEventListener('click', function () {
            var offset = (seed() - 1) * 7 % compPool.length;
            var pickedComp = compPool.slice(offset).concat(compPool.slice(0, offset)).slice(0, wantCount);
            state.hand = true;
            state.chosen = pickedComp;
            remember();
            mixFocus = 'pick-line';
            drawPick();
          });
          sbNote.appendChild(doc.createTextNode(' '));
          sbNote.appendChild(sbFix);
        }
        host.appendChild(sbNote);
      }
    }
    if (state.activities.indexOf('syllable_counting') >= 0 && words.length >= 3 && typeof core.resolveSyllableCount === 'function') {
      var sylNums = [];
      words.forEach(function (w) {
        var sc = core.resolveSyllableCount(w, { language: 'en' });
        if (sc && sc.supported && sc.count > 0 && sylNums.indexOf(sc.count) < 0) sylNums.push(sc.count);
      });
      if (sylNums.length === 1) {
        var scNote = el('p', 'note mix-note');
        scNote.setAttribute('data-mix', 'syllable_counting');
        scNote.appendChild(el('span', '', core.activityLabel('syllable_counting') + ': every word here has ' + count(sylNums[0], 'syllable') + ', so the answer is always ' + sylNums[0] + '.'));
        var longerPool = (typeof core.longerSyllableWords === 'function' ? core.longerSyllableWords() : []).filter(function (w) {
          if (!allowAutomaticWord(w) || !usable(w)) return false;
          var sc = core.resolveSyllableCount(w, { language: 'en' });
          return !!(sc && sc.supported && sc.count >= 2);
        });
        if (longerPool.length >= 3) {
          var scFix = el('button', 'btn btn-small', 'Mix 1- to 4-syllable words');
          scFix.type = 'button';
          scFix.id = 'mix-fix-syllables';
          scFix.addEventListener('click', function () {
            var oneSyl = ['cat', 'dog', 'sun', 'fish', 'star'].filter(function (w) { return usable(w); }).slice(0, 2);
            var mixed = [];
            for (var si = 0; mixed.length < wantCount && (si < oneSyl.length || si < longerPool.length); si++) {
              if (si < longerPool.length && mixed.indexOf(longerPool[si]) < 0) mixed.push(longerPool[si]);
              if (mixed.length < wantCount && si < oneSyl.length && mixed.indexOf(oneSyl[si]) < 0) mixed.push(oneSyl[si]);
            }
            for (var sj = oneSyl.length; mixed.length < wantCount && sj < longerPool.length; sj++) {
              if (mixed.indexOf(longerPool[sj]) < 0) mixed.push(longerPool[sj]);
            }
            state.hand = true;
            state.chosen = mixed.slice(0, wantCount);
            remember();
            mixFocus = 'pick-line';
            drawPick();
          });
          scNote.appendChild(doc.createTextNode(' '));
          scNote.appendChild(scFix);
        }
        host.appendChild(scNote);
      }
    }
    if (state.activities.indexOf('decoding') >= 0 && words.length > 0 && symbols) {
      var picCount = words.filter(function (w) { return !noPicture(w) && (ownPicture(w) || indexHasPicture(w)); }).length;
      if (picCount < words.length) {
        var decNote = el('p', 'note mix-note');
        decNote.setAttribute('data-mix', 'decoding');
        decNote.appendChild(el('span', '', core.activityLabel('decoding') + ' needs a picture for each word (' + picCount + ' of ' + words.length + ' words here have one).'));
        var decFix = el('button', 'btn btn-small', 'Use words with pictures');
        decFix.type = 'button';
        decFix.id = 'mix-fix-pictures';
        decFix.addEventListener('click', function () {
          var pictured = (picked && Array.isArray(picked.words) ? picked.words : []).filter(function (w) {
            return usable(w) && !noPicture(w) && (ownPicture(w) || indexHasPicture(w));
          });
          if (pictured.length < Math.min(4, wantCount)) {
            try {
              var broader = builder.pickWords(pickSettings({ count: 60, exclude: recordedOnly.slice() }), { wordlist: wordlist, core: core, dictionary: dictionary, seed: seed() }).words;
              broader.forEach(function (w) {
                if (pictured.length < wantCount && pictured.indexOf(w) < 0 && usable(w) && !noPicture(w) && (ownPicture(w) || indexHasPicture(w))) pictured.push(w);
              });
            } catch (_) {}
          }
          if (pictured.length >= 2) {
            state.hand = true;
            state.chosen = pictured.slice(0, wantCount);
            if (picturesChoice === 'off') picturesChoice = '';
            remember();
            mixFocus = 'pick-line';
            drawPick();
          }
        });
        decNote.appendChild(doc.createTextNode(' '));
        decNote.appendChild(decFix);
        host.appendChild(decNote);
      }
    }
    show('mix-notes', host.children.length > 0);
    if (mixFocus) { var to = $(mixFocus) || $('pick-line'); mixFocus = ''; if (to && typeof to.focus === 'function') to.focus(); }
  }
  var mixFocus = '', groupFocus = '', mixPoolKey = null, mixPoolNumbers = [];
  // The numbers of sounds (2 to 6) among ALL the words that fit the first group's choices with any pattern.
  function poolSoundNumbers() {
    var asked = criteria({ shapes: [] });
    delete asked.spread; delete asked.mix;
    asked.count = 100000;
    asked.exclude = recordedOnly.slice();
    var key = JSON.stringify([asked.targetSound || '', asked.position || '', asked.stage || '', asked.level || '', asked.stages || [], recordedOnly.length, asked.activities, asked.filterWordStarts]);
    if (key !== mixPoolKey) {
      var seen = {};
      try { builder.pickWords(asked, { wordlist: wordlist, core: core, dictionary: dictionary, seed: 1 }).words.forEach(function (word) { var n = soundsIn(word); if (n >= 2 && n <= 6) seen[n] = true; }); } catch (_) { /* no words: no numbers */ }
      mixPoolKey = key;
      mixPoolNumbers = Object.keys(seen).map(Number).sort(function (a, b) { return a - b; });
    }
    return mixPoolNumbers;
  }
  // The further groups: one small set of fields each, made from the lists of step 2 so the choices are the same.
  function drawGroups() {
    var host = $('groups'), box = $('groups-box');
    if (!host || !box) return;
    show('groups-box', state.mode === 'pick' && !state.hand);
    host.textContent = '';
    var on = groupsOn();
    // The teacher's labels in one line, with the first group's label to choose.
    var line = $('pick-labels');
    if (line) {
      line.textContent = '';
      show('pick-labels', on);
      if (on && picked && picked.parts) {
        line.appendChild(el('span', '', 'Labels only you see: ' + picked.parts.map(function (part) { return part.label + ' ' + part.words.length; }).join(', ') + '. Students see the words mixed, with no label.'));
      }
    }
    if (on) host.appendChild(groupFields(-1));
    state.groups.forEach(function (group, index) { host.appendChild(groupFields(index)); });
    var add = $('group-add');
    if (add) { add.disabled = state.groups.length >= MAX_GROUPS; add.textContent = state.groups.length ? 'Add a third group of words' : 'Add another group of words'; }
    if (groupFocus) { var to = $(groupFocus) || add; groupFocus = ''; if (to && typeof to.focus === 'function') to.focus(); }
    drawMore2();
  }
  function groupFields(index) {
    var first = index < 0, group = first ? null : state.groups[index], id = first ? 'g0' : 'g' + (index + 1);
    // 2026-11-17: the words chosen at the top have one field here, their label; each further group is one compact row.
    if (first) {
      var mine = el('div', 'field group-first');
      var own = document.createElement('select');
      own.id = 'g0-label';
      GROUP_LABELS.forEach(function (text) { var o = el('option', '', text); o.value = text; own.appendChild(o); });
      own.value = state.label;
      own.addEventListener('change', function () { state.label = own.value; groupFocus = own.id; pickChanged(true); });
      var ownLabel = el('label', '', 'Label of the main words (only you see it)');
      ownLabel.setAttribute('for', own.id);
      mine.appendChild(ownLabel);
      mine.appendChild(own);
      return mine;
    }
    var part = picked && picked.parts ? picked.parts[index + 1] : null;
    var box = el('fieldset', 'group group-row');
    box.setAttribute('data-group-index', String(index + 1));
    box.appendChild(el('legend', '', first ? 'First group: the choices above' : (index === 0 ? 'Second group' : 'Third group')));
    var fields = el('div', 'group-fields');
    var field = function (labelText, control) { var wrap = el('div', 'field'); var label = el('label', '', labelText); label.setAttribute('for', control.id); wrap.appendChild(label); wrap.appendChild(control); fields.appendChild(wrap); };
    var select = function (name, source, value, onChange) {
      var node = document.createElement('select');
      node.id = id + '-' + name;
      if (typeof source === 'string') { var srcEl = $(source); if (srcEl) Array.prototype.forEach.call(srcEl.childNodes, function (child) { node.appendChild(child.cloneNode(true)); }); Array.prototype.forEach.call(node.options, function (o) { o.disabled = false; o.textContent = o.getAttribute('data-name') || o.textContent; }); }
      else source.forEach(function (text) { var o = el('option', '', text); o.value = text; node.appendChild(o); });
      node.value = value;
      node.addEventListener('change', function () { onChange(node.value); groupFocus = node.id; pickChanged(true); });
      return node;
    };
    field('Label', select('label', GROUP_LABELS, first ? state.label : group.label, function (v) { if (first) state.label = v; else group.label = v; }));
    if (!first) {
      field('Level', select('stage', 'f-stage', group.stage, function (v) { group.stage = v; }));
      field('Sound', select('sound', 'f-sound', group.sound, function (v) { group.sound = v; }));
      var shapeSel = document.createElement('select');
      shapeSel.id = id + '-shape';
      var anyOpt = el('option', '', 'Any pattern'); anyOpt.value = ''; shapeSel.appendChild(anyOpt);
      SHAPES.forEach(function (row) { var o = el('option', '', row[0] + ', like ' + row[1]); o.value = row[0]; shapeSel.appendChild(o); });
      shapeSel.value = group.shape;
      shapeSel.addEventListener('change', function () { group.shape = shapeSel.value; groupFocus = shapeSel.id; pickChanged(true); });
      field('Pattern', shapeSel);
      var number = document.createElement('input');
      // A text box with the number keypad: it takes the page's field style (a number box was 33 px tall).
      number.type = 'text'; number.id = id + '-count'; number.inputMode = 'numeric'; number.maxLength = 2; number.autocomplete = 'off'; number.setAttribute('pattern', '[0-9]*');
      number.value = String(group.count);
      number.addEventListener('change', function () { var n = Math.floor(Number(number.value)); group.count = n >= 1 ? Math.min(MAX_GROUP_WORDS, n) : 1; groupFocus = number.id; pickChanged(true); });
      field('Words', number);
    }
    box.appendChild(fields);
    if (!first) {
      var got = part ? part.words.length : 0;
      var says = !part ? '' : part.pool === 0 ? 'No words fit these choices.'
        : got < group.count ? (part.pool < group.count ? 'Only ' + count(part.pool, 'word fits', 'words fit') + '.' : 'The file has room for ' + count(got, 'word') + ' from this group. A longer file (step 3) has room for more.')
          : count(got, 'word') + ' in the file: ' + part.words.join(', ') + '.';
      var foot = el('div', 'group-foot');
      var said = el('p', 'result-sub group-said', says);
      said.id = id + '-said';
      foot.appendChild(said);
      var remove = el('button', 'btn btn-text btn-small', 'Remove');
      remove.type = 'button';
      remove.id = id + '-remove';
      remove.setAttribute('aria-label', 'Remove the ' + (index === 0 ? 'second' : 'third') + ' group');
      remove.addEventListener('click', function () { state.groups.splice(index, 1); groupFocus = 'group-add'; pickChanged(true); });
      foot.appendChild(remove);
      box.appendChild(foot);
    }
    return box;
  }
  function addGroup() {
    if (state.groups.length >= MAX_GROUPS) return;
    // A new group starts as review: the grade level before the one chosen, when there is one.
    var ids = stageRows.filter(function (row) { return !otherStage(row); }).map(function (row) { return row.id; }), at = ids.indexOf(state.stage);
    var used = [state.label].concat(state.groups.map(function (g) { return g.label; }));
    var label = GROUP_LABELS.filter(function (name) { return used.indexOf(name) < 0; })[0] || GROUP_LABELS[1];
    // About a third of the file's words, 3 at most: in a 5-word file, 3 would leave the first group 2.
    state.groups.push({ label: label, stage: at > 0 ? ids[at - 1] : state.stage, sound: '', shape: '', count: Math.max(1, Math.min(3, Math.round(wordsFor(state.length) / 3))) });
    groupFocus = 'g' + state.groups.length + '-label';
    pickChanged(true);
  }
  var stagePillsOthers = null;
  function drawStagePills(showOthers) {
    var host = $('stage-pills');
    if (!host) return;
    var want = !!showOthers;
    if (stagePillsOthers === want && host.firstChild) return;
    stagePillsOthers = want;
    host.textContent = '';
    var list = [];
    stageRows.forEach(function (row) {
      if (!want && otherStage(row)) return;
      list.push({ id: row.id, name: stageName(row.id) });
    });
    LEVELS.forEach(function (row) { list.push({ id: row.id, name: row.name }); });
    list.forEach(function (entry) {
      var label = el('label', 'pill');
      var box = doc.createElement('input');
      box.type = 'checkbox';
      box.name = 'stages';
      box.value = entry.id;
      box.setAttribute('data-stage', entry.id);
      box.setAttribute('aria-describedby', 'stage-multi-hint');
      label.appendChild(box);
      label.appendChild(el('span', 'pill-name', entry.name));
      host.appendChild(label);
    });
  }
  function drawPickControls() {
    var sound = $('f-sound'), have = soundsOnOffer();
    SOUND_GROUPS.forEach(function (group) {
      var box = doc.createElement('optgroup');
      box.label = group[0];
      group[1].forEach(function (row) {
        if (!have[row[0]]) return;
        var option = el('option', '', soundName(row[0]) + ', as in ' + row[1]);
        option.value = row[0];
        option.setAttribute('data-name', option.textContent);
        box.appendChild(option);
      });
      if (box.firstChild) sound.appendChild(box);
    });
    var shapeHost = $('f-shapes');
    if (shapeHost) {
      shapeHost.textContent = '';
      SHAPES.forEach(function (row) {
        var label = el('label', 'pill');
        var box = doc.createElement('input');
        box.type = 'checkbox';
        box.name = 'shapes';
        box.value = row[0];
        box.setAttribute('data-shape', row[0]);
        box.setAttribute('aria-describedby', 'shape-hint');
        label.appendChild(box);
        label.appendChild(el('span', 'pill-name', row[0]));
        label.appendChild(el('span', 'pill-ex', ', like ' + row[1]));
        shapeHost.appendChild(label);
      });
    }
    var stage = $('f-stage');
    var groups = [];
    stageRows.forEach(function (row) {
      var name = String(row.frameworkLabel || '');
      var group = groups.filter(function (g) { return g.name === name; })[0];
      if (!group) { group = { name: name, rows: [] }; groups.push(group); }
      group.rows.push(row);
    });
    otherStageGroups = [];
    var otherNames = [], otherStages = [];
    groups.forEach(function (group) {
      var box = group.name ? doc.createElement('optgroup') : stage;
      if (group.name) box.label = group.name;
      group.rows.forEach(function (row) {
        var option = el('option', '', stageName(row.id));
        option.value = row.id;
        box.appendChild(option);
      });
      if (box === stage) return;
      // Fewer choices on screen: another curriculum's stages are added to the list only when asked for.
      if (group.rows.every(otherStage)) {
        otherStageGroups.push(box);
        otherNames.push(group.name);
        group.rows.forEach(function (row) { otherStages.push(gradeName(row.id).replace(/\s*\([^)]*\)$/, '')); });
      } else stage.appendChild(box);
    });
    // After the levels, in a group of their own that says what they are.
    var widerBox = doc.createElement('optgroup');
    widerBox.label = 'Past the levels (by how rare a word is)';
    widerBox.setAttribute('data-wider', '');
    widerGroup = widerBox;
    LEVELS.forEach(function (row) { var option = el('option', '', row.name); option.value = row.id; widerBox.appendChild(option); });
    stage.appendChild(widerBox);
    show('stage-other', otherStageGroups.length > 0);
    if (otherNames.length) setText('stage-other-line', 'Show ' + listed(otherNames) + ' in the Level list: ' + listed(otherStages));
    otherStagesOn = otherStageGroups.length > 0 && regionAsks();
    drawStagePills(otherStagesOn);
    drawStageKey();
  }
  function otherStage(row) { return !!row && row.isDefault === false; }
  // The page's language, or the browser's first language, names a region whose curriculum is not the default one.
  function regionAsks() {
    var codes = [doc.documentElement.getAttribute('lang') || ''];
    try { codes.push(String((window.navigator && window.navigator.language) || '')); } catch (_) {}
    var regions = codes.map(function (code) { return code.trim().split('-').slice(1).join('-').toUpperCase(); }).filter(Boolean);
    return stageRows.some(function (row) { return otherStage(row) && regions.indexOf(STAGE_REGIONS[row.framework]) >= 0; });
  }
  function syncPickControls() {
    // A sound the chosen grade level has no word for stays in the list, says why and cannot be chosen (2026-11-16:
    // at Kindergarten, first part, half the sounds gave "No words fit these choices"). A sound already chosen stays
    // chosen, with the reason beside it.
    var curStages = activeStages(), curShapes = activeShapes();
    var haveSounds = soundsFor(curStages);
    Array.prototype.forEach.call($('f-sound').options, function (option) {
      if (!option.value) return;
      var none = !!haveSounds && !haveSounds[option.value];
      option.disabled = none && option.value !== state.sound;
      option.textContent = option.getAttribute('data-name') + (none ? ' (no words at this level)' : '');
    });
    $('f-sound').value = state.sound;
    $('f-position').value = state.position;
    $('f-position').disabled = !state.sound;
    if ($('f-shapes')) {
      Array.prototype.forEach.call($('f-shapes').querySelectorAll('input[data-shape]'), function (box) {
        box.checked = curShapes.indexOf(box.value) >= 0;
        box.parentNode.classList.toggle('is-on', box.checked);
      });
    }
    show('shape-meta', curShapes.length > 0);
    setText('shape-count', curShapes.length ? curShapes.length + ' selected' : '');
    var stage = $('f-stage');
    var others = otherStagesOn || curStages.some(function (id) { return otherStage(stageRow(id)); }) || otherStage(stageRow(state.stage));
    otherStageGroups.forEach(function (group) {
      if (others && group.parentNode !== stage) stage.appendChild(group);
      if (!others && group.parentNode === stage) stage.removeChild(group);
    });
    // The wider levels stay last, after another curriculum's grade levels when those are shown.
    if (widerGroup) stage.appendChild(widerGroup);
    if ($('f-stage-other')) $('f-stage-other').checked = others;
    drawStagePills(others);
    var multiBox = $('f-multi-stage');
    if (multiBox) {
      multiBox.checked = !!state.multiStage;
      multiBox.parentNode.classList.toggle('is-on', multiBox.checked);
    }
    show('stage-single-wrap', !state.multiStage);
    show('stage-multi-field', !!state.multiStage);
    stage.disabled = !!state.multiStage;
    stage.value = state.stage;
    var chosenMulti = cleanStages(state.stages);
    show('stage-multi-meta', !!state.multiStage && chosenMulti.length > 0);
    setText('stage-multi-count', chosenMulti.length ? chosenMulti.length + ' selected' : '');
    if ($('stage-pills')) {
      Array.prototype.forEach.call($('stage-pills').querySelectorAll('input[data-stage]'), function (box) {
        box.checked = chosenMulti.indexOf(box.value) >= 0;
        box.parentNode.classList.toggle('is-on', box.checked);
      });
    }
    var singleStage = curStages.length === 1 ? curStages[0] : '';
    var multiStagesOn = curStages.length >= 2;
    setText('stage-hint', multiStagesOn ? 'Balanced random mix across ' + curStages.length + ' levels.' : stageLine(singleStage));
    // One more line for the two kindergarten rows of the Common Core table, and for no other stage. Its words are in the page.
    var kindergarten = curStages.length > 0 && curStages.every(function (id) { return K_STAGES.indexOf(id) >= 0; });
    show('stage-k-note', kindergarten);
    // Spelling with "Any stage": one short line that suggests a stage.
    var spelling = !curStages.length && state.activities.some(function (id) { return core.activityStrand(id) === 'spelling'; });
    show('stage-spell-note', spelling);
    stage.setAttribute('aria-describedby', ['stage-hint'].concat(kindergarten ? ['stage-k-note'] : [], spelling ? ['stage-spell-note'] : []).join(' '));
    var whyText = multiStagesOn ? '' : stageWhy(singleStage);
    setText('stage-why-text', whyText);
    show('stage-why-text', !!whyText);
    drawMore2();
  }
  // "More options" of step 2: a sound, the sound patterns and other curricula while the page picks the words,
  // and the version always. Its top line says what they are now; it opens by itself when one of them is set.
  // 2026-11-23: the sound patterns moved in here from above the words. The top line names them (also when a
  // preset of step 1 sets them), and they do not open the box: a preset would then open all of it.
  function drawMore2() {
    var picking = state.mode === 'pick';
    show('more-2-pick', picking);
    var now = [];
    if (picking) {
      now.push(state.sound ? soundName(state.sound) + ' sound' + (state.position === 'any' ? '' : ', ' + POSITION_NAMES[state.position]) : 'any sound');
      var shapesNow = activeShapes();
      now.push(!shapesNow.length ? 'any pattern' : shapesNow.length === 1 ? shapesNow[0] + ' pattern' : shapesNow.join(' + ') + ' patterns');
    }
    now.push('version ' + state.version);
    // 2026-11-17: groups of words and choosing the words yourself are in this box too.
    if (groupsOn()) now.push(count(state.groups.length + 1, 'group of words', 'groups of words'));
    if (picking && state.hand) now.push('words chosen yourself');
    setText('more-2-now', now.join(', '));
    show('more-2-words', picking);
    var hasOtherStage = activeStages().some(function (id) { return otherStage(stageRow(id)); }) || otherStage(stageRow(state.stage));
    openMore('more-2', state.version !== 'A' || (picking && (!!state.sound || hasOtherStage || groupsOn() || !!state.hand)));
  }
  function pickChanged(keepRemoved) {
    if (!keepRemoved) state.removed = [];
    syncPickControls();
    remember();
    clearTimeout(pickTimer);
    pickTimer = setTimeout(drawPick, 20);
  }
  function drawPick() {
    clearTimeout(pickTimer);
    var run = ++pickRun;
    var chips = $('pick-chips'), loosen = $('pick-loosen');
    loosen.textContent = '';
    try { picked = pick(); } catch (error) {
      picked = null;
      closePick(false);
      chips.textContent = '';
      setText('pick-line', 'The words could not be looked up.');
      setText('pick-sub', 'Change one choice above, or type your own words.');
      setText('pick-out', '');
      show('pick-out-box', false);
      show('pick-removed', false);
      return;
    }
    // need: the words this file uses. The picker still lists more (pickTarget), so removing one brings in the next.
    // With more groups, the first group needs only the places the others leave it.
    var fit = picked.pool, need = picked.parts ? picked.firstCount : fileCount(state.length);
    setText('pick-line', fit === 0 ? 'No words fit these choices.' : fit < need ? 'Only ' + count(fit, 'word fits', 'words fit') + '.' : count(fit, 'word fits', 'words fit') + '.');
    setText('pick-sub', fit === 0 ? 'Loosen one choice to get words.'
      : fit < need ? 'Your file uses up to ' + count(need, 'word') + '. You can go on with these, or get more by loosening one choice.'
        : fit > need ? 'The file uses ' + count(picked.parts ? picked.parts.reduce(function (n, part) { return n + part.words.length; }, 0) : need, 'word') + ', shown here. Remove a word and another takes its place.'
          : 'All of them are in the file.');
    // Different words in each activity: say how they are shared out, and when there are too few for each to have its own.
    if (splitting() && fit > 0) {
      var perAct = wordsFor(state.length), inFile = Math.min(fit, need);
      $('pick-sub').textContent += inFile >= perAct * state.activities.length ? ' Each activity gets its own ' + count(perAct, 'word') + '.'
        : ' Each activity gets ' + count(perAct, 'word') + ', so some activities share words: there are not enough for each to have its own.';
    }
    drawChips();
    // What also matched and why it is not offered: counted, never dropped silently.
    var reasons = picked.reasons, also = [];
    var silent = reasons.noRecording + reasons.excluded;
    if (reasons.wordStarts) also.push(count(reasons.wordStarts, 'word') + ' skipped by the spelling word filter');
    if (reasons.notFamiliarEnough) also.push(count(reasons.notFamiliarEnough, 'less common word'));
    if (silent) also.push(silent + ' with no recording yet');
    if (reasons.britishSpellingOrWord) also.push(count(reasons.britishSpellingOrWord, 'British spelling or word', 'British spellings or words'));
    if (reasons.usedOnlyWhenTyped) also.push(count(reasons.usedOnlyWhenTyped, 'word') + ' used only when you type ' + (reasons.usedOnlyWhenTyped === 1 ? 'it' : 'them'));
    if (reasons.blocked + reasons.soundsLikeABlockedWord) also.push((reasons.blocked + reasons.soundsLikeABlockedWord) + ' on the list of words this tool does not use');
    // The counts wait, closed, behind "Why not more words?".
    setText('pick-out', also.length ? 'Also matched, but not offered: ' + also.join(', ') + '.' : '');
    show('pick-out-box', also.length > 0);
    if (state.mode === 'pick') drawWordStartReview();
    if (state.mode === 'pick' && (state.hand ? handWords().length > 0 : fit > 0)) setText('step-2-problem', '');
    if (step === 2) soundsNote();
    drawWordList();
    drawGroups();
    drawMixNotes();
    remember();
    if (fit < need && !state.hand) suggestLoosening(run, fit);
  }
  // The row of chips: the picker's list, or, once the teacher chose words in the list, those words in the file's order.
  // 2026-11-16: the picker's chips are exactly the words that go in the file (they used to show the whole list a Long
  // file would use, so ten chips stood above a seven-word file). The rest of the list is one press away in the stepper.
  function chipWords() { return state.hand ? handWords() : currentPick() ? picked.words.slice(0, fileCount(state.length)) : []; }
  // "How many words" is ONE field, moved by the page: beside the picked words in step 2, under Length in step 3. It shows
  // the number the file uses now, whatever the length; typing in it or pressing - or + makes the length Custom.
  function placeCount() {
    var field = $('count-field'), home = $(step === 3 ? 'count-home-3' : 'count-home-2');
    if (!field || !home) return;
    if (field.parentNode !== home) home.appendChild(field);
    show('count-field', !(state.mode === 'pick' && state.hand));
    var box = $('f-count'), n = wordsFor(state.length);
    if (box && doc.activeElement !== box) box.value = String(n);
    if ($('count-less')) $('count-less').disabled = n <= 1;
    if ($('count-more')) $('count-more').disabled = n >= MAX_WORDS;
    setText('count-hint', splitting() ? '1 to 40 for each activity: each activity gets its own words (step 1).' : '1 to 40: one question for each word in each activity.');
  }
  // The bar beside the picked words: the stepper and "Pick different words", while the page picks the words.
  function syncPickBar() {
    show('pick-bar', state.mode === 'pick' && !state.hand);
    show('pick-common', state.order === 'random' && !isMultiCategory());
    placeCount();
  }
  function stepCount(delta) {
    var n = Math.max(1, Math.min(MAX_WORDS, wordsFor(state.length) + delta));
    $('f-count').value = String(n);
    countTyped($('f-count'));
    setText('count-said', splitting() ? count(n, 'word') + ' for each activity, ' + fileCount(state.length) + ' in the file.' : count(n, 'word') + ' in the file.');
  }
  // "Pick different words": any words that fit the choices, a new set each press. The file is still built with the
  // version's seed (see pickSeed), so reopening it and its wrong answers work as before.
  function pickDifferent() {
    state.shuffle = state.order === 'random' ? shuffleCount(state.shuffle) + 1 : 1;
    state.order = 'random';
    state.removed = [];
    remember();
    drawPick();
    var words = chipWords();
    setText('pick-said', words.length ? 'Different words: ' + words.slice(0, 8).join(', ') + (words.length > 8 ? ' and ' + (words.length - 8) + ' more' : '') + '.' : 'No words fit these choices.');
  }
  function pickCommon() {
    state.order = 'common';
    state.shuffle = 0;
    state.removed = [];
    remember();
    drawPick();
    setText('pick-said', 'The most common words that fit.');
    if ($('pick-shuffle')) $('pick-shuffle').focus();
  }
  function drawChips() {
    syncPending();
    var chips = $('pick-chips'), words = chipWords();
    if (state.hand) {
      setText('pick-sub', words.length ? 'You chose ' + count(words.length, 'word') + ' yourself. The file uses all of them, in this order.'
        : 'No words are chosen yet. Open Choose the words yourself to check some, or press Pick for me again there.');
    }
    chips.setAttribute('aria-label', state.hand ? 'Your words, in the order of the file' : 'Words in the file');
    syncPickBar();
    chips.textContent = '';
    words.forEach(function (word) {
      var item = el('li', 'chip');
      item.appendChild(el('span', '', word));
      // More than one group: each word says which group it is from (for the teacher: a file never shows it).
      if (!state.hand && picked && picked.labels && Object.prototype.hasOwnProperty.call(picked.labels, word) && picked.labels[word]) {
        var tag = el('span', 'chip-tag', picked.labels[word]);
        tag.setAttribute('data-group', picked.labels[word]);
        item.appendChild(tag);
      }
      var chipWarn = makeHomographBadge(word);
      if (chipWarn) item.appendChild(chipWarn);
      // "Edit this word": one panel under the list, for one word at a time. Without the panel script, no button.
      if (wordPanel) {
        var edit = el('button', 'chip-edit', String.fromCharCode(0x270E));
        edit.type = 'button';
        edit.title = EDIT_LABEL;
        edit.setAttribute('aria-label', EDIT_LABEL + ': ' + word);
        edit.setAttribute('aria-controls', 'pick-edit');
        edit.setAttribute('aria-expanded', pickOpen && pickOpen.word === word ? 'true' : 'false');
        edit.addEventListener('click', function () { togglePick(word); });
        item.appendChild(edit);
        if (pickOpen && pickOpen.word === word) item.classList.add('is-editing');
      }
      var remove = el('button', 'chip-remove', String.fromCharCode(215));
      remove.type = 'button';
      remove.setAttribute('aria-label', 'Remove ' + word);
      remove.addEventListener('click', function () {
        var at = words.indexOf(word);
        // A word the teacher chose leaves their list (nothing takes its place); a picked word is replaced by the next one.
        if (state.hand) { state.chosen = state.chosen.filter(function (other) { return other !== word; }); listNote = ''; } else state.removed.push(word);
        remember();
        drawPick();
        var buttons = $('pick-chips').querySelectorAll('button.chip-remove');
        var next = buttons[Math.min(at, buttons.length - 1)];
        if (next) next.focus(); else if (state.hand) $('pick-line').focus(); else $('pick-restore').focus();
      });
      item.appendChild(remove);
      chips.appendChild(item);
    });
    // The open panel stays while its word is listed.
    if (pickOpen && words.indexOf(pickOpen.word) < 0) closePick(false);
    if (myWords && words.some(needsEntry)) readMineSoon();
    show('pick-removed', !state.hand && state.removed.length > 0);
    setText('pick-removed-text', 'You removed: ' + state.removed.join(', ') + '.');
    setText('pick-restore', state.removed.length === 1 ? 'Put it back' : 'Put them back');
    setText('pick-list-line', state.hand ? 'Choose the words yourself: ' + count(words.length, 'word') + ' chosen' : 'Choose the words yourself');
  }
  // When few words fit: try each choice set to "any", one at a time, and offer the ones that give more.
  function suggestLoosening(run, fit) {
    var tries = [];
    if (activeStages().length) tries.push({ change: { stages: [] }, apply: function () { state.stage = ''; state.stages = []; state.multiStage = false; }, label: 'Any level' });
    if (activeShapes().length) tries.push({ change: { shapes: [] }, apply: function () { setShapes([]); }, label: 'Any pattern' });
    if (state.sound && state.position !== 'any') tries.push({ change: { position: 'any' }, label: 'The sound anywhere in the word' });
    if (state.sound) tries.push({ change: { sound: '', position: 'any' }, label: 'Any sound' });
    var host = $('pick-loosen');
    var next = function () {
      if (run !== pickRun || state.hand) return;
      var option = tries.shift();
      if (!option) {
        if (!host.firstChild) setText('pick-sub', fit === 0 ? 'No single change gives any words. Change two of the choices above.' : 'No single change gives more words. You can go on with these.');
        return;
      }
      var pool = 0;
      try { pool = pick(option.change).pool; } catch (_) { pool = 0; }
      if (pool > fit) {
        var button = el('button', 'btn btn-small', option.label + ': ' + count(pool, 'word fits', 'words fit'));
        button.type = 'button';
        button.addEventListener('click', function () {
          if (typeof option.apply === 'function') option.apply();
          else Object.keys(option.change).forEach(function (key) { state[key] = option.change[key]; });
          pickChanged(false);
          $('pick-line').focus();
        });
        host.appendChild(button);
      }
      setTimeout(next, 0);
    };
    setTimeout(next, 0);
  }

  // Where a word's recording is, by the word list: in the word bank this page loads whole (row.kokoro), or in
  // the word store, fetched a small file at a time (row.shards). A word with neither cannot be used here.
  function inWordStore(word) { var row = wordlist.get(word); return !!row && row.shards && !row.kokoro; }
  function canLoad(word) { var row = wordlist.get(word); return !!row && (row.kokoro || row.shards); }

  // What the teacher added to a word on this device, as last read from packets_my_words.js (see readMine).
  // A part the store does not have comes from a file opened with "Open a file I made" (fromFile), until the teacher
  // keeps it in My words or opens Edit this word for that word. The store's own part always comes first.
  function mineOf(word) {
    var stored = Object.prototype.hasOwnProperty.call(mine, word) ? mine[word] : null;
    var file = Object.prototype.hasOwnProperty.call(fromFile, word) ? fromFile[word] : null;
    if (!file) return stored;
    if (draftImports) return file;
    var out = { word: word };
    if (stored) Object.keys(stored).forEach(function (key) { out[key] = stored[key]; });
    OWN_PARTS.forEach(function (part) { if (!out[part] && file[part]) out[part] = file[part]; });
    return out;
  }
  // The teacher's sounds for a word, when every one is a sound of the dictionary (the builder checks the same).
  function ownSoundsOf(word) {
    var entry = mineOf(word), list = entry && entry.sounds && entry.sounds.sounds;
    var labels = dictionary.labels || [];
    return Array.isArray(list) && list.length && list.every(function (label) { return labels.indexOf(label) >= 0; }) ? list : null;
  }
  // Each typed word, checked the way the builder will check it, with the reason in plain words.
  // edit: the word may be given its sounds, a recording or a picture ("Edit this word").
  function checkWord(word) {
    if (wordlist.isBlocked(word)) return { word: word, ok: false, says: 'Left out. It is on the list of words this tool does not use. That list is a first pass and can be too cautious.' };
    if (!/^[a-z]+$/.test(word) || word.length < 2 || word.length > maxLetters() || !/[aeiouy]/.test(word)) return { word: word, ok: false, says: 'Not used. A practice word is 2 to ' + maxLetters() + ' letters, letters only, with a vowel.' };
    var entry = core.dictionarySounds(word), mineSounds = ownSoundsOf(word), mineClip = !!(mineOf(word) && mineOf(word).clip);
    var sounds = mineSounds || (entry ? entry.sounds : null);
    if (!sounds) return { word: word, ok: false, edit: true, says: NEEDS_SOUNDS_SAID };
    if (!canLoad(word) && !mineClip) return { word: word, ok: false, edit: true, says: NEEDS_CLIP_SAID };
    // A borderline word (the [soft] part of the word list's blocklist): the picker leaves it out, a teacher may type it.
    var row = wordlist.get(word);
    if (row && row.soft) return { word: word, ok: true, edit: true, says: TYPED_ONLY_SAID };
    var uses = mineSounds && mineClip ? 'Uses your sounds and your recording. ' : mineClip ? 'Uses your recording. ' : mineSounds ? 'Uses your sounds. ' : '';
    return { word: word, ok: true, edit: true, says: 'Ready. ' + uses + count(sounds.length, 'sound') + ': ' + sounds.map(soundName).join(', ') + '.' };
  }
  // Clean pasted spelling lists (numbered lines, bullets, surrounding quotes/punctuation) without mangling interior invalid characters.
  function parseWordInput(text) {
    var seen = Object.create(null), out = [];
    String(text || '').toLowerCase().split(/\r?\n/).forEach(function (line) {
      var trimmedLine = line.replace(/^\s*(?:\d+[.)]\s+|[\u2022\u25e6\u25aa\u2023\u2043\u2013\u2014*\-]\s+)/, '');
      trimmedLine.split(/[\s,;\u2022\u25e6\u25aa\u2023\u2043]+/).forEach(function (raw) {
        if (!raw || /^(?:\d+[.)]|[\u2013\u2014*\-]+)$/.test(raw)) return;
        var word = raw.replace(/^[("'\u201c\u201d\u2018\u2019\[{]+|[)"'\u201c\u201d\u2018\u2019\]}.!?:]+$/g, '');
        if (!word || seen[word]) return;
        seen[word] = true;
        out.push(word);
      });
    });
    return out;
  }
  function typedWords() { return parseWordInput(state.own); }
  function removeOwnWord(targetWord) {
    var target = String(targetWord || '').toLowerCase();
    var kept = typedWords().filter(function (w) { return w !== target; });
    state.own = kept.join('\n').slice(0, 4000);
    if ($('f-own')) $('f-own').value = state.own;
    remember();
    drawOwn();
  }
  function appendOwnQuickWords(rawText) {
    var incoming = parseWordInput(rawText);
    if (!incoming.length) return false;
    var existing = typedWords();
    var seen = Object.create(null);
    existing.forEach(function (w) { seen[w] = true; });
    var merged = existing.slice();
    incoming.forEach(function (w) {
      if (w && !seen[w] && merged.length < MAX_TYPED) {
        seen[w] = true;
        merged.push(w);
      }
    });
    state.own = merged.join('\n').slice(0, 4000);
    if ($('f-own')) $('f-own').value = state.own;
    remember();
    drawOwn();
    return true;
  }
  function mountOwnQuickAddBar() {
    var area = $('f-own');
    if (!area || !area.parentNode || $('ws-quick-word')) return;
    var row = el('div', 'v-quick-row');
    var inp = doc.createElement('input');
    inp.type = 'text';
    inp.id = 'ws-quick-word';
    inp.maxLength = 120;
    inp.autocomplete = 'off';
    inp.spellcheck = false;
    inp.placeholder = 'Quick add a word (press Enter)';
    inp.setAttribute('aria-label', 'Quick add a word');
    var addBtn = el('button', 'btn btn-small', '+ Add word');
    addBtn.type = 'button';
    addBtn.id = 'ws-quick-add';
    var commit = function () {
      var val = String(inp.value || '').trim();
      if (!val) { inp.focus(); return; }
      appendOwnQuickWords(val);
      inp.value = '';
      inp.focus();
    };
    addBtn.addEventListener('click', commit);
    inp.addEventListener('keydown', function (ev) {
      if (ev.isComposing || ev.keyCode === 229) return;
      if (ev.repeat || ev.ctrlKey || ev.metaKey || ev.altKey || ev.shiftKey) return;
      if (ev.key === 'Enter') {
        ev.preventDefault();
        commit();
      }
    });
    row.appendChild(inp);
    row.appendChild(addBtn);
    area.parentNode.insertBefore(row, area);
  }
  function drawOwn() {
    clearTimeout(ownTimer);
    var words = typedWords(), list = $('own-list');
    var extra = Math.max(0, words.length - MAX_TYPED);
    ownRows = words.slice(0, MAX_TYPED).map(checkWord);
    // An open panel is moved into the new list, and keeps the focus it had.
    var focused = doc.activeElement, keepFocus = focused && Object.keys(ownOpen).some(function (word) { return ownOpen[word].root.contains(focused); }) ? focused : null;
    list.textContent = '';
    ownRows.forEach(function (row) {
      var item = el('li', row.ok ? 'is-ok' : 'is-out');
      item.appendChild(el('span', 'w', row.word));
      item.appendChild(el('span', 's', row.says));
      if (row.ok) {
        var ownWarn = makeHomographBadge(row.word);
        if (ownWarn) item.appendChild(ownWarn);
      }
      if (row.edit && wordPanel) {
        var open = !!ownOpen[row.word];
        var cell = el('span', 'e');
        var toggle = el('button', 'btn btn-text btn-small', EDIT_LABEL);
        toggle.type = 'button';
        toggle.setAttribute('aria-label', EDIT_LABEL + ': ' + row.word);
        toggle.setAttribute('aria-controls', 'edit-own-' + row.word);
        toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
        toggle.addEventListener('click', function () { toggleOwn(row.word); });
        cell.appendChild(toggle);
        if (row.ok) {
          cell.appendChild(makeSketchButton(row.word));
        }
        item.appendChild(cell);
        var spot = el('div', 'word-edit');
        spot.id = 'edit-own-' + row.word;
        spot.hidden = !open;
        if (open) spot.appendChild(ownOpen[row.word].root);
        item.appendChild(spot);
      } else if (row.ok) {
        var sketchCell = el('span', 'e');
        sketchCell.appendChild(makeSketchButton(row.word));
        item.appendChild(sketchCell);
      }
      var rmOwnBtn = el('button', 'btn btn-text btn-small v-word-rm', 'Remove');
      rmOwnBtn.type = 'button';
      rmOwnBtn.setAttribute('data-remove-own-word', row.word);
      rmOwnBtn.setAttribute('aria-label', 'Remove ' + row.word + ' from your typed words');
      rmOwnBtn.addEventListener('click', function () { removeOwnWord(row.word); });
      item.appendChild(rmOwnBtn);
      list.appendChild(item);
    });
    Object.keys(ownOpen).forEach(function (word) { if (!ownRows.some(function (row) { return row.word === word && row.edit; })) { ownOpen[word].destroy(); delete ownOpen[word]; } });
    if (keepFocus && doc.body.contains(keepFocus)) keepFocus.focus();
    if (myWords && ownRows.some(function (row) { return needsEntry(row.word); })) readMineSoon();
    var ready = ownRows.filter(function (row) { return row.ok; }).length;
    setText('own-line', !words.length ? 'Type or paste your words above.'
      : ready + ' of ' + count(ownRows.length, 'word') + ' can be used.' + (extra ? ' Only the first ' + MAX_TYPED + ' words are checked.' : ''));
    var ownCap = fileCount(state.length);
    // 2026-12-09: with different words in each activity, typed words are shared out: each is used once (splitNote).
    if (words.length && splitNote(Math.min(ready, ownCap))) $('own-line').textContent += ' ' + splitNote(Math.min(ready, ownCap));
    var showOwnLimit = state.mode === 'own' && ready > ownCap;
    if (showOwnLimit) {
      var targetAll = Math.min(ready, MAX_WORDS);
      setText('own-limit-text', 'This file length uses the first ' + count(ownCap, 'word') + ' (' + (ready - ownCap) + ' would be left out).' + (ready > MAX_WORDS ? ' A file holds at most ' + MAX_WORDS + ' words.' : ''));
      setText('own-use-all', 'Use all ' + targetAll + ' words');
    }
    show('own-limit-note', showOwnLimit);
    var voiceLink = $('own-voice-link');
    if (voiceLink) {
      var needVoice = ownRows.filter(function (row) {
        return row.edit && !canLoad(row.word) && !(mineOf(row.word) && mineOf(row.word).clip);
      }).map(function (row) { return row.word; }).slice(0, 40);
      voiceLink.setAttribute('href', needVoice.length ? 'packets-voice.html#words=' + needVoice.join(',') : 'packets-voice.html');
    }
    if (state.mode === 'own') drawWordStartReview();
    if (ready && state.mode === 'own') setText('step-2-problem', '');
    if (step === 2) soundsNote();
    remember();
  }
  function chosenWords() {
    if (state.mode === 'own') return ownRows.filter(function (row) { return row.ok; }).map(function (row) { return row.word; });
    if (state.hand) return handWords();
    return currentPick() ? picked.words.slice() : [];
  }
  // The words of the file: the teacher's own list whole, or the first words of the list for the length chosen.
  function fileWords() {
    var words = chosenWords();
    return state.mode === 'pick' && state.hand ? words : words.slice(0, fileCount(state.length));
  }

  // ---------------------------------------------------------------------------
  // Step 2: "Choose the words yourself", the list behind one closed box
  // ---------------------------------------------------------------------------
  // The list: the words typed (each says so), then every word the picker would offer for the choices above, A to Z,
  // with nothing taken out to make room. Checking a word adds it to the end of state.chosen: the file's order is
  // the order of checking (the chips show it). Until the teacher changes a box, the boxes show the picker's words
  // for the length chosen. Only LIST_PAGE rows are drawn at a time.
  var listPool = [], listKey = null, listLimit = LIST_PAGE, listNote = '', listTimer = 0, listPanel = null, addPending = Object.create(null), myPictured = Object.create(null), myNoPicture = Object.create(null);
  var previewOmit = Object.create(null), previewSeeds = Object.create(null), previewNoPicture = Object.create(null), previewOwnPic = Object.create(null), previewSession = null, inPreviewAction = false, previewContextKey = '';
  var REROLL_ACTS = ['isolation', 'segmentation', 'blending', 'decoding', 'rhyming', 'missing_letter', 'word_families', 'sound_sort', 'syllable_blending'];
  function stopPreviewSession() {
    if (previewSession) { try { previewSession.stop(); } catch (_) {} previewSession = null; }
  }
  function resetPreview(stopSession) {
    previewOmit = {};
    previewSeeds = {};
    previewContextKey = '';
    if (stopSession) stopPreviewSession();
  }
  function typedNow() { return typedWords().slice(0, MAX_TYPED); }
  // A word can go in the file: it passes the typed-word checks, and a borderline word only when the teacher typed it.
  function usable(word) {
    var row = checkWord(word);
    if (!row.ok) return false;
    var listed = wordlist.get(word);
    return !(listed && listed.soft) || typedNow().indexOf(word) >= 0;
  }
  function handWords() { return state.chosen.filter(usable).slice(0, MAX_WORDS); }
  // The words with a box checked: the teacher's, or until then the picker's words for the length chosen.
  function listChecked() { return state.hand ? state.chosen.slice() : (currentPick() ? picked.words.slice(0, fileCount(state.length)) : []); }
  function startHand() {
    if (state.hand) return;
    state.hand = true;
    state.chosen = listChecked();
  }
  function hasPicture(word) { return !noPicture(word) && (ownPicture(word) || !!myPictured[word] || indexHasPicture(word)); }
  // Every word the picker would offer now, A to Z (the picker's rules, not its count). Worked out again only when a choice changes.
  function poolWords() {
    var asked = criteria();
    // This is the teacher's searchable checklist. An explicit selection gets
    // the same review as a typed word, even with automatic filtering on.
    asked.filterWordStarts = false;
    var key = JSON.stringify([asked.targetSound || '', asked.position || '', asked.shape || '', asked.shapes || [], asked.stage || '', asked.level || '', asked.stages || []]);
    if (key !== listKey) {
      listKey = key;
      asked.count = 100000;
      asked.exclude = recordedOnly.slice();
      try { listPool = builder.pickWords(asked, { wordlist: wordlist, core: core, dictionary: dictionary, seed: 1 }).words.slice().sort(); } catch (_) { listPool = []; }
    }
    return listPool;
  }
  function listEntries() {
    var seen = Object.create(null), out = [];
    typedNow().forEach(function (word) { seen[word] = true; out.push({ word: word, typed: true }); });
    var pool = poolWords(), inPool = Object.create(null);
    pool.forEach(function (word) { inPool[word] = true; });
    // A word chosen under other choices stays listed, so that it can be unchecked here too.
    state.chosen.forEach(function (word) { if (!seen[word] && !inPool[word]) { seen[word] = true; out.push({ word: word, earlier: true }); } });
    pool.forEach(function (word) { if (!seen[word]) { seen[word] = true; out.push({ word: word }); } });
    return out;
  }
  function findText() { return String(($('f-find') && $('f-find').value) || '').toLowerCase().replace(/[^a-z]/g, ''); }
  function shownEntries() {
    var find = findText(), onlyPictures = !!($('f-only-pictures') && $('f-only-pictures').checked);
    return listEntries().filter(function (entry) { return (!find || entry.word.indexOf(find) >= 0) && (!onlyPictures || hasPicture(entry.word)); });
  }
  function soundsFact(word) {
    var sounds = ownSoundsOf(word), entry = sounds ? null : core.dictionarySounds(word);
    sounds = sounds || (entry ? entry.sounds : null);
    return sounds ? count(sounds.length, 'sound') + ': ' + sounds.map(soundName).join(', ') + '.' : '';
  }
  function pictureFact(word) { return noPicture(word) ? ' Picture off.' : ownPicture(word) || myPictured[word] ? ' Your picture.' : indexHasPicture(word) ? ' Has a picture.' : ''; }
  function listRow(entry, checked, index) {
    var word = entry.word, info = entry.typed || entry.earlier ? checkWord(word) : null;
    var ok = usable(word), on = checked.indexOf(word) >= 0;
    var item = el('li', 'wl' + (entry.typed ? ' is-typed' : '') + (ok ? '' : ' is-out'));
    var label = el('label', 'wl-pick');
    var box = el('input');
    box.type = 'checkbox';
    box.value = word;
    box.checked = on;
    // A word that cannot be used is never offered; one already checked can still be unchecked.
    box.disabled = !ok && !on;
    var facts = el('span', 'wl-facts', (entry.typed ? 'You typed it. ' + info.says : entry.earlier ? 'Chosen with other choices above. ' + (ok ? soundsFact(word) : info.says) : soundsFact(word)) + pictureFact(word));
    facts.id = 'wl-f-' + index;
    box.setAttribute('aria-describedby', facts.id);
    label.appendChild(box);
    label.appendChild(el('span', 'wl-word', word));
    item.appendChild(label);
    item.appendChild(facts);
    if (info && info.edit && !info.ok && wordPanel) {
      var open = !!listPanel && listPanel.word === word;
      var toggle = el('button', 'btn btn-text btn-small wl-edit', EDIT_LABEL);
      toggle.type = 'button';
      toggle.setAttribute('data-word', word);
      toggle.setAttribute('aria-label', EDIT_LABEL + ': ' + word);
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      toggle.addEventListener('click', function () { toggleListPanel(word); });
      item.appendChild(toggle);
      if (open) {
        var spot = el('div', 'word-edit');
        spot.appendChild(listPanel.panel.root);
        item.appendChild(spot);
        toggle.setAttribute('aria-controls', spot.id = 'edit-list-' + index);
      }
    }
    return item;
  }
  // A word added in the list that could not be used yet is checked as soon as it can be (its sounds or recording set).
  function syncPending() {
    var typed = typedNow();
    Object.keys(addPending).forEach(function (word) {
      if (typed.indexOf(word) < 0 || !state.hand) { delete addPending[word]; return; }
      if (!usable(word)) return;
      delete addPending[word];
      if (state.chosen.indexOf(word) < 0 && state.chosen.length < MAX_WORDS) state.chosen.push(word);
    });
  }
  function drawListSaid() {
    var words = state.hand ? handWords() : listChecked(), n = words.length, text;
    if (!state.hand) text = 'Chosen for you: the ' + count(n, 'word') + ' a ' + LENGTH_NAMES[state.length] + ' file uses. Check or uncheck a word to choose the words yourself.';
    else if (!n) text = 'No words are chosen. Check words in the list, or press Pick for me again.';
    else text = 'You chose ' + count(n, 'word') + '. The file uses all of them, in the order you checked them.' + (splitNote(n) ? ' ' + splitNote(n) : '');
    var unusable = state.hand ? state.chosen.filter(function (word) { return !usable(word); }) : [];
    if (unusable.length) text += ' Not usable yet: ' + unusable.join(', ') + '. The note beside each says why.';
    setText('list-said', (listNote ? listNote + ' ' : '') + text);
  }
  var listTop = [];
  function topFirst(entries) {
    if (!listTop.length) return entries;
    var rank = Object.create(null);
    listTop.forEach(function (word, i) { rank[word] = i + 1; });
    var top = entries.filter(function (entry) { return rank[entry.word]; }).sort(function (a, b) { return rank[a.word] - rank[b.word]; });
    return top.concat(entries.filter(function (entry) { return !rank[entry.word]; }));
  }
  function drawWordList() {
    var box = $('pick-list');
    if (!box || !state || !box.open || state.mode !== 'pick') return;
    syncPending();
    var checked = listChecked();
    // The words of the file come first (2026-11-16: none of the seven chosen words was in the first 100 rows of an
    // A to Z list). The top set is fixed while the teacher checks boxes, so a row never jumps away under the pointer;
    // it is read again when the page picks, and when the box is opened.
    if (!state.hand) listTop = checked.slice();
    var list = $('word-list'), shown = topFirst(shownEntries());
    // The focus is put back on the same word's control after the redraw.
    var focused = doc.activeElement, inPanel = listPanel && focused && listPanel.panel.root.contains(focused);
    var focusWord = !inPanel && focused && list.contains(focused) ? (focused.value || focused.getAttribute('data-word')) : null, focusEdit = !!(focused && focused.classList && focused.classList.contains('wl-edit'));
    list.textContent = '';
    var rows = doc.createDocumentFragment();
    shown.slice(0, listLimit).forEach(function (entry, index) { rows.appendChild(listRow(entry, checked, index)); });
    list.appendChild(rows);
    if (inPanel && doc.body.contains(focused)) focused.focus();
    else if (focusWord) {
      var again = Array.prototype.filter.call(list.querySelectorAll(focusEdit ? 'button.wl-edit' : 'input'), function (node) { return (node.value || node.getAttribute('data-word')) === focusWord; })[0];
      if (again) again.focus();
    }
    var all = listEntries().length;
    list.setAttribute('aria-label', shown.length === all ? 'Words to choose from: ' + count(all, 'word') : 'Words to choose from: ' + shown.length + ' of ' + all + ' shown');
    show('list-more-row', shown.length > listLimit);
    setText('list-more-said', shown.length > listLimit ? 'Showing ' + listLimit + ' of ' + shown.length + '.' : '');
    if (!shown.length) list.appendChild(el('li', 'wl-none', all ? 'No word in the list matches. Clear the search, or the picture box.' : 'No words fit the choices above. Add your own words, or loosen one choice.'));
    drawListSaid();
  }
  function listChanged(note) {
    listNote = note || '';
    remember();
    drawPick();
  }
  function listToggle(box) {
    var word = box.value;
    startHand();
    if (box.checked && state.chosen.indexOf(word) < 0) {
      if (state.chosen.length >= MAX_WORDS) {
        box.checked = false;
        listNote = 'A file has at most ' + MAX_WORDS + ' words. Uncheck one to add another.';
        drawListSaid();
        return;
      }
      state.chosen.push(word);
    }
    if (!box.checked) state.chosen = state.chosen.filter(function (other) { return other !== word; });
    listNote = '';
    remember();
    // The chips and the lines follow; the list itself is not drawn again, so the focus stays on the box.
    drawChips();
    drawListSaid();
    drawWordStartReview();
    if (handWords().length) setText('step-2-problem', '');
    if (step === 2) soundsNote();
  }
  // "Add your own words": they join the typed words (the same ones as "Type my own words") and are checked when they can be used.
  function addTyped() {
    var field = $('f-add'), words = parseWordInput(field.value);
    if (!words.length) { listNote = 'Type a word first.'; drawListSaid(); field.focus(); return; }
    var typed = typedWords(), fresh = words.filter(function (word) { return typed.indexOf(word) < 0; });
    if (fresh.length) state.own = (String(state.own || '').replace(/\s+$/, '') + (String(state.own || '').trim() ? ' ' : '') + fresh.join(' ')).slice(0, 4000);
    if ($('f-own').value !== state.own) $('f-own').value = state.own;
    startHand();
    var added = [], waiting = [], refused = [], full = [];
    words.forEach(function (word) {
      if (state.chosen.indexOf(word) >= 0) return;
      // A word that needs its sounds or a recording waits, and is checked once it has them. A blocked word never is.
      if (!usable(word)) { if (checkWord(word).edit) { addPending[word] = true; waiting.push(word); } else refused.push(word); return; }
      if (state.chosen.length >= MAX_WORDS) { full.push(word); return; }
      state.chosen.push(word);
      added.push(word);
    });
    field.value = '';
    var said = [];
    if (added.length) said.push('Added and checked: ' + added.join(', ') + '.');
    if (waiting.length) said.push('Not usable yet: ' + waiting.join(', ') + '. ' + (waiting.length === 1 ? 'It joins' : 'They join') + ' your list once ' + (waiting.length === 1 ? 'it has' : 'they have') + ' what the note beside ' + (waiting.length === 1 ? 'it' : 'each') + ' asks for.');
    if (refused.length) said.push('Not used: ' + refused.join(', ') + '. The note beside each says why.');
    if (full.length) said.push('Not checked, because a file has at most ' + MAX_WORDS + ' words: ' + full.join(', ') + '.');
    if (!said.length) said.push('Already in your list: ' + words.join(', ') + '.');
    drawOwn();
    listChanged(said.join(' '));
  }
  function toggleListPanel(word) {
    if (listPanel && listPanel.word === word) return closeListPanel(true);
    closeListPanel(false);
    adoptFromFile(word);
    listPanel = { word: word, panel: wordPanel.open(doc.createElement('div'), word, { onClose: function () { closeListPanel(true); } }) };
    listPanel.panel.update(mineOf(word));
    drawWordList();
    listPanel.panel.focus();
  }
  function closeListPanel(focus) {
    if (!listPanel) return;
    var word = listPanel.word;
    listPanel.panel.destroy();
    listPanel = null;
    drawWordList();
    if (!focus) return;
    var button = Array.prototype.filter.call($('word-list').querySelectorAll('button.wl-edit'), function (node) { return node.getAttribute('data-word') === word; })[0];
    if (button) button.focus();
  }
  function wireWordList() {
    $('pick-list').addEventListener('toggle', function () { listLimit = LIST_PAGE; if (this.open && state.hand) listTop = handWords(); drawWordList(); });
    $('word-list').addEventListener('change', function (event) { if (event.target && event.target.type === 'checkbox') listToggle(event.target); });
    $('f-find').addEventListener('input', function () { clearTimeout(listTimer); listTimer = setTimeout(function () { listLimit = LIST_PAGE; drawWordList(); }, 150); });
    $('f-find').addEventListener('keydown', function (event) {
      if (!event || event.repeat || event.isComposing || event.keyCode === 229 || event.ctrlKey || event.metaKey || event.altKey) return;
      if (event.key === 'Escape' && $('f-find').value) {
        event.preventDefault();
        clearTimeout(listTimer);
        $('f-find').value = '';
        listLimit = LIST_PAGE;
        drawWordList();
      }
    });
    $('f-only-pictures').addEventListener('change', function () { if (this.checked && picturesChoice === 'off') picturesChoice = ''; listLimit = LIST_PAGE; drawWordList(); });
    $('add-words').addEventListener('click', addTyped);
    $('f-add').addEventListener('keydown', function (event) { if (event.isComposing || event.keyCode === 229) return; if (event.key === 'Enter') { if (event.repeat || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return; event.preventDefault(); addTyped(); } });
    $('list-all').addEventListener('click', function () {
      startHand();
      var add = shownEntries().map(function (entry) { return entry.word; }).filter(function (word) { return state.chosen.indexOf(word) < 0 && usable(word); });
      var taken = add.slice(0, Math.max(0, MAX_WORDS - state.chosen.length));
      state.chosen = state.chosen.concat(taken);
      var left = add.length - taken.length;
      listChanged(!add.length ? 'Every word in the list that can be used is already chosen.'
        : ((taken.length ? 'Added ' + count(taken.length, 'word') + ', in the order of the list.' : '') + (left ? ' A file has at most ' + MAX_WORDS + ' words, so ' + count(left, 'other word') + (left === 1 ? ' was' : ' were') + ' not added.' : '')).trim());
    });
    $('list-clear').addEventListener('click', function () { startHand(); state.chosen = []; addPending = {}; listChanged('Every box is unchecked.'); });
    $('list-again').addEventListener('click', function () { state.hand = false; state.chosen = []; addPending = {}; listChanged('The page picks the words again.'); });
    $('list-more').addEventListener('click', function () {
      var from = listLimit;
      listLimit += LIST_PAGE;
      drawWordList();
      var next = $('word-list').querySelectorAll('input[type="checkbox"]')[from];
      if (next) next.focus();
    });
  }
  function syncMode() {
    Array.prototype.forEach.call(doc.querySelectorAll('input[name="mode"]'), function (radio) {
      radio.checked = radio.value === state.mode;
      radio.parentNode.classList.toggle('is-on', radio.checked);
    });
    show('panel-pick', state.mode === 'pick');
    show('panel-own', state.mode === 'own');
    show('pick-top', state.mode === 'pick');
  }
  function syncRadios(name, value) {
    Array.prototype.forEach.call(doc.querySelectorAll('input[name="' + name + '"]'), function (radio) {
      radio.checked = radio.value === value;
      radio.parentNode.classList.toggle('is-on', radio.checked);
    });
  }
  function drawWords() {
    syncMode();
    syncRadios('version', state.version);
    syncPickControls();
    if ($('f-own').value !== state.own) $('f-own').value = state.own;
    drawOwn();
    drawPick();
    drawMyWords();
  }

  // ---------------------------------------------------------------------------
  // My words: what the teacher added to a word, kept by packets_my_words.js in this browser for this site
  // ---------------------------------------------------------------------------
  // myRows: the store's small rows (list), for the summary. mine: the whole entries of the words on the
  // lists now, for the messages and the panels. Both are read again whenever the store says it changed.
  var myWords = null, myWordsReady = false, wordPanel = null, myRows = [], mine = Object.create(null), mineTried = Object.create(null), mineRun = 0, mineTimer = 0, clearing = false, cleared = '';
  var ownOpen = Object.create(null), pickOpen = null;
  // fromFile: { word: { sounds, clip, picture } } read back from a file opened with "Open a file I made" (see packets_reopen.js).
  var fromFile = Object.create(null), OWN_PARTS = ['sounds', 'clip', 'picture'];
  function hasRow(word) { return myRows.some(function (row) { return row.word === word; }); }
  // A listed word the store has something for, and that has not been read yet.
  function needsEntry(word) { return hasRow(word) && !mineOf(word) && !mineTried[word]; }
  function listedWords() {
    var out = typedWords().slice(0, MAX_TYPED);
    (picked ? picked.words : []).concat(state ? state.chosen : []).forEach(function (word) { if (out.indexOf(word) < 0) out.push(word); });
    return out;
  }
  function readMineSoon() { clearTimeout(mineTimer); mineTimer = setTimeout(readMine, 0); }
  function readMine() {
    clearTimeout(mineTimer);
    if (!myWords) return Promise.resolve();
    var run = ++mineRun;
    var checkAvail = typeof myWords.available === 'function' ? myWords.available() : Promise.resolve(true);
    return Promise.all([checkAvail, myWords.list()]).then(function (both) {
      if (run !== mineRun) return null;
      myWordsReady = !!both[0];
      var rows = both[1];
      myRows = Array.isArray(rows) ? rows : [];
      myPictured = Object.create(null);
      myNoPicture = Object.create(null);
      myRows.forEach(function (row) {
        if (!row) return;
        if (row.noPicture) myNoPicture[row.word] = true;
        else if (row.picture) myPictured[row.word] = true;
      });
      var words = listedWords().filter(hasRow);
      mineTried = Object.create(null);
      words.forEach(function (word) { mineTried[word] = true; });
      return myWords.getMany(words).then(function (found) {
        if (run !== mineRun) return;
        mine = found && typeof found === 'object' ? found : {};
        mineChanged();
      });
    }).then(null, function () {
      if (run !== mineRun) return;
      myWordsReady = false;
      drawMyWords();
    });
  }
  function mineChanged() {
    drawMyWords();
    if (!state) return;
    if (state.mode === 'own') drawOwn();
    // A word the teacher chose or typed may be usable now (or no longer): the chips and the list follow.
    else if (state.hand || ($('pick-list') && $('pick-list').open)) drawPick();
    Object.keys(ownOpen).forEach(function (word) { ownOpen[word].update(mineOf(word)); });
    if (pickOpen) pickOpen.update(mineOf(pickOpen.word));
    if (listPanel) listPanel.panel.update(mineOf(listPanel.word));
    if (step === 3) { drawPictures(); drawLengths(); }
  }
  function wordMade(row) {
    var parts = [];
    if (row.sounds) parts.push('sounds');
    if (row.clip) parts.push(row.clipSource === 'computer-voice' ? 'computer voice' : 'recording');
    if (row.noPicture) parts.push('no picture');
    else if (row.picture) parts.push(row.own ? 'your picture' : 'picture');
    return parts.join(', ');
  }
  var myWordsQuery = '', myWordsFilter = 'all';
  function useMyWordInList(word) {
    if (!state) return;
    if (state.mode === 'own') {
      if (typedWords().indexOf(word) >= 0) { setText('my-words-said', word + ' is already in your word list.'); return; }
      state.own = (String(state.own || '').replace(/\s+$/, '') + (String(state.own || '').trim() ? '\n' : '') + word).slice(0, 4000);
      if ($('f-own').value !== state.own) $('f-own').value = state.own;
      drawOwn();
      setText('my-words-said', 'Added ' + word + ' to your word list.');
      return;
    }
    var finishPick = function () {
      if (typedWords().indexOf(word) < 0) {
        state.own = (String(state.own || '').replace(/\s+$/, '') + (String(state.own || '').trim() ? ' ' : '') + word).slice(0, 4000);
        if ($('f-own').value !== state.own) $('f-own').value = state.own;
      }
      startHand();
      if (state.chosen.indexOf(word) >= 0) { setText('my-words-said', word + ' is already in your word list.'); return; }
      if (state.chosen.length >= MAX_WORDS) { setText('my-words-said', 'A file has at most ' + MAX_WORDS + ' words. Remove one to add ' + word + '.'); return; }
      if (usable(word)) {
        state.chosen.push(word);
        drawOwn();
        listChanged();
        setText('my-words-said', 'Added ' + word + ' to your word list.');
      } else if (checkWord(word).edit) {
        addPending[word] = true;
        drawOwn();
        listChanged();
        setText('my-words-said', 'Added ' + word + '. Give it its sounds and a recording to use it in the file.');
      } else {
        setText('my-words-said', word + ' cannot be used in this file.');
      }
    };
    if (needsEntry(word) && myWords && typeof myWords.getMany === 'function') {
      myWords.getMany([word]).then(function (found) {
        if (found && found[word]) mine[word] = found[word];
        mineTried[word] = true;
        finishPick();
      }, finishPick);
    } else {
      finishPick();
    }
  }
  // The quiet summary in step 2: always reachable (closed by default) when the device store is available so "Open a My words file" works on fresh devices.
  function drawMyWords() {
    var box = $('my-words');
    if (!box) return;
    var rows = myRows, list = $('my-words-list');
    box.hidden = !myWordsReady;
    var bytes = rows.reduce(function (sum, row) { return sum + (Number(row.bytes) || 0); }, 0);
    setText('my-words-line', 'My words on this device: ' + (rows.length ? count(rows.length, 'word') + ', ' + fileSize(bytes) : 'none') + '.');
    var showTools = rows.length > 6;
    show('my-words-tools', showTools);
    if (!showTools) {
      myWordsQuery = '';
      myWordsFilter = 'all';
      if ($('my-words-find')) $('my-words-find').value = '';
      if ($('my-words-filter')) $('my-words-filter').value = 'all';
    }
    var foldMyWordSearch = function (s) {
      var raw = String(s == null ? '' : s);
      try { raw = raw.normalize('NFD').replace(/[\u0300-\u036f\u064B-\u065F\u0670\u0640]/g, ''); } catch (_) {}
      return raw.replace(/[\u0622\u0623\u0625\u0671]/g, '\u0627').replace(/\u0649/g, '\u064A').toLowerCase();
    };
    var foldedMyQuery = foldMyWordSearch(myWordsQuery);
    var visible = showTools ? rows.filter(function (row) {
      if (foldedMyQuery && foldMyWordSearch(row.word || '').indexOf(foldedMyQuery) < 0) return false;
      if (myWordsFilter === 'sounds') return !!row.sounds;
      if (myWordsFilter === 'recording') return !!row.clip && row.clipSource !== 'computer-voice';
      if (myWordsFilter === 'computer-voice') return !!row.clip && row.clipSource === 'computer-voice';
      if (myWordsFilter === 'picture') return !!row.picture && !row.noPicture;
      return true;
    }) : rows;
    list.textContent = '';
    if (rows.length && !visible.length) {
      list.appendChild(el('li', 'mw-empty', 'No saved words match that filter.'));
    }
    visible.forEach(function (row) {
      var item = el('li');
      item.appendChild(el('span', 'mw-word', row.word));
      item.appendChild(el('span', 'mw-what', wordMade(row) + ', ' + fileSize(Number(row.bytes) || 1) + '.'));
      var actions = el('span', 'mw-actions');
      var useBtn = el('button', 'btn btn-text btn-small', 'Use in list');
      useBtn.type = 'button';
      useBtn.setAttribute('data-mw-use', row.word);
      useBtn.setAttribute('aria-label', 'Use ' + row.word + ' in your word list');
      useBtn.addEventListener('click', function () { useMyWordInList(row.word); });
      actions.appendChild(useBtn);
      var remove = el('button', 'btn btn-text btn-small', 'Remove');
      remove.type = 'button';
      remove.setAttribute('data-mw-remove', row.word);
      remove.setAttribute('aria-label', 'Remove ' + row.word + ' from my words');
      remove.addEventListener('click', function () {
        var at = visible.indexOf(row);
        myWords.remove(row.word).then(function () {
          setText('my-words-said', 'Removed ' + row.word + '.');
          return readMine();
        }).then(function () {
          var buttons = $('my-words-list').querySelectorAll('button[data-mw-remove]');
          var next = buttons[Math.min(at, buttons.length - 1)];
          if (next) next.focus(); else $('my-words-line').focus();
        }).catch(function () {
          setText('my-words-said', 'Could not remove ' + row.word + '.');
        });
      });
      actions.appendChild(remove);
      item.appendChild(actions);
      list.appendChild(item);
    });
    var clear = $('my-words-clear');
    clear.hidden = !rows.length;
    if (!rows.length) clearing = false;
    clear.textContent = clearing ? 'Yes, remove all ' + count(rows.length, 'word') : 'Remove all my words';
    show('my-words-keep', clearing && rows.length > 0);
    show('my-words-export', rows.length > 0);
    if (cleared) setText('my-words-said', cleared);
  }
  function wireMyWords() {
    if ($('my-words-find')) {
      $('my-words-find').addEventListener('input', function () {
        myWordsQuery = String(this.value || '').trim().toLowerCase();
        drawMyWords();
      });
      $('my-words-find').addEventListener('keydown', function (ev) {
        if (!ev || ev.repeat || ev.isComposing || ev.keyCode === 229 || ev.ctrlKey || ev.metaKey || ev.altKey) return;
        if (ev.key === 'Escape' && this.value) {
          ev.preventDefault();
          this.value = '';
          myWordsQuery = '';
          drawMyWords();
        }
      });
    }
    if ($('my-words-filter')) {
      $('my-words-filter').addEventListener('change', function () {
        myWordsFilter = String(this.value || 'all');
        drawMyWords();
      });
    }
    $('my-words-clear').addEventListener('click', function () {
      if (!clearing) { clearing = true; cleared = ''; setText('my-words-said', ''); drawMyWords(); return; }
      clearing = false;
      myWords.clear().then(function (n) {
        cleared = 'Removed ' + count(n, 'word') + '.';
        return readMine();
      }).then(function () { drawMyWords(); $('my-words-line').focus(); }).catch(function () {
        setText('my-words-said', 'Could not remove your words.');
      });
    });
    $('my-words-keep').addEventListener('click', function () { clearing = false; drawMyWords(); $('my-words-clear').focus(); });
    // Save My words as a file, and put a saved one back (2026-11-17).
    $('my-words-export').addEventListener('click', function () {
      myWords.exportAll().then(function (data) {
        if (!data.words.length) { setText('my-words-said', 'There are no words to save yet.'); return; }
        var url = '';
        try { url = URL.createObjectURL(new Blob([JSON.stringify(data)], { type: 'application/json' })); } catch (_) { url = ''; }
        if (!url) { setText('my-words-said', 'This browser cannot save files from a page.'); return; }
        var nowD = new Date();
        var localDay = nowD.getFullYear() + '-' + String(nowD.getMonth() + 1).padStart(2, '0') + '-' + String(nowD.getDate()).padStart(2, '0');
        var link = document.createElement('a');
        link.href = url; link.download = 'my-words__' + localDay + '.json'; link.hidden = true;
        document.body.appendChild(link); link.click(); document.body.removeChild(link);
        setTimeout(function () { try { URL.revokeObjectURL(url); } catch (_) {} }, 15000);
        setText('my-words-said', 'Saved ' + count(data.words.length, 'word') + ' as a file.');
      }, function () { setText('my-words-said', 'My words could not be read.'); });
    });
    $('my-words-import').addEventListener('click', function () { $('my-words-file').click(); });
    $('my-words-file').addEventListener('change', function () {
      var file = this.files && this.files[0];
      this.value = '';
      if (!file) return;
      var _h = window.AlloPacketStudioHelpers;
      if (_h && typeof _h.isFileWithinLimit === 'function' ? !_h.isFileWithinLimit(file, 60 * 1024 * 1024) : file.size > 60 * 1024 * 1024) { setText('my-words-said', 'This file is too large to be a My words file.'); return; }
      var reader = new FileReader();
      reader.onload = function () {
        var data = null;
        try {
          var _h = window.AlloPacketStudioHelpers;
          data = _h && typeof _h.safeJsonParse === 'function'
            ? _h.safeJsonParse(String(reader.result || ''), { fallback: null })
            : JSON.parse(String(reader.result || ''), function (k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; });
        } catch (_) { data = null; }
        myWords.importAll(data).then(function (done) {
          setText('my-words-said', 'Put back: ' + count(done.kept.length, 'word') + '.' + (done.refused.length ? ' Left out (they did not pass the checks): ' + done.refused.slice(0, 6).join(', ') + '.' : ''));
          drawMyWords();
        }, function (error) { setText('my-words-said', (error && error.message) || 'This file could not be read.'); });
      };
      reader.onerror = function () { setText('my-words-said', 'This browser could not read the file.'); };
      reader.readAsText(file);
    });
  }

  // The panels. A typed word's opens in its row; a picked word's opens under the list, one at a time.
  // Edit this word changes what the store keeps: a word's parts from an opened file are kept there first, so the
  // panel shows and changes one entry. (A browser that keeps nothing leaves them where they are.)
  function adoptFromFile(word) {
    if (!myWords || !Object.prototype.hasOwnProperty.call(fromFile, word)) return;
    keepFromFile([word]).then(function () { drawReopenKeep(); });
  }
  function toggleOwn(word) {
    if (ownOpen[word]) return closeOwn(word, true);
    adoptFromFile(word);
    ownOpen[word] = wordPanel.open(doc.createElement('div'), word, { onClose: function () { closeOwn(word, true); } });
    ownOpen[word].update(mineOf(word));
    drawOwn();
    ownOpen[word].focus();
  }
  function closeOwn(word, focus) {
    if (!ownOpen[word]) return;
    ownOpen[word].destroy();
    delete ownOpen[word];
    drawOwn();
    if (focus) { var toggle = $('own-list').querySelector('button[aria-controls="edit-own-' + word + '"]'); if (toggle) toggle.focus(); }
  }
  function togglePick(word) {
    var same = pickOpen && pickOpen.word === word;
    closePick(false);
    if (same) { focusChip(word); return; }
    adoptFromFile(word);
    var spot = $('pick-edit');
    pickOpen = wordPanel.open(spot, word, { onClose: function () { closePick(true); } });
    pickOpen.update(mineOf(word));
    spot.hidden = false;
    markChips();
    pickOpen.focus();
  }
  function closePick(focus) {
    if (!pickOpen) return;
    var word = pickOpen.word;
    pickOpen.destroy();
    pickOpen = null;
    show('pick-edit', false);
    markChips();
    if (focus) focusChip(word);
  }
  function markChips() {
    Array.prototype.forEach.call($('pick-chips').querySelectorAll('button.chip-edit'), function (button) {
      var on = !!pickOpen && button.getAttribute('aria-label') === EDIT_LABEL + ': ' + pickOpen.word;
      button.setAttribute('aria-expanded', on ? 'true' : 'false');
      button.parentNode.classList.toggle('is-editing', on);
    });
  }
  function focusChip(word) {
    var button = $('pick-chips').querySelector('button.chip-edit[aria-label="' + EDIT_LABEL + ': ' + word + '"]');
    if (button) button.focus();
  }
  // For the panel's Play: the word's recording from the sound files this page already uses (the word bank,
  // or the word store's small file that holds it). The first time, that is the same download as step 3.
  function bankNote(word) { return canLoad(word) ? 'bank' : ''; }
  function bankClip(word, saying) {
    if (!canLoad(word)) return Promise.resolve(null);
    if (!sounds && !soundsSaved && typeof saying === 'function') saying(String(Math.round(SOUND_BYTES / 1e6)));
    return getSounds(function () {}).then(function (banks) {
      var clip = banks.kokoroWords && banks.kokoroWords[word];
      if (typeof clip === 'string' && clip) return clip;
      return getWordSounds([word], function () {}).then(function (clips) { return clips[word] || null; });
    });
  }
  function phonemeClip(label, saying) {
    var clean = String(label || '').trim().toLowerCase();
    if (!clean) return Promise.resolve(null);
    var toUri = function (entry) {
      if (!entry) return null;
      if (typeof entry === 'string') return entry.slice(0, 11).toLowerCase() === 'data:audio/' ? entry : null;
      if (typeof entry === 'object' && typeof entry.base64 === 'string' && entry.base64) {
        if (typeof entry.mime === 'string') return 'data:' + entry.mime.trim().toLowerCase() + ';base64,' + entry.base64.replace(/\s+/g, '');
        if (builder && typeof builder.pcmToWavUri === 'function') {
          try { return builder.pcmToWavUri(entry.base64, entry.sampleRate); } catch (_) { return null; }
        }
      }
      return null;
    };
    var checkVoicePack = function () {
      try {
        var vp = window.__alloVoicePackPhonemes;
        if (vp && Object.prototype.hasOwnProperty.call(vp, clean) && vp[clean]) return toUri(vp[clean]);
      } catch (_) {}
      return null;
    };
    var ownVp = checkVoicePack();
    if (ownVp) return Promise.resolve(ownVp);
    if (!sounds && !soundsSaved && typeof saying === 'function') saying(String(Math.round(SOUND_BYTES / 1e6)));
    return getSounds(function () {}).then(function (banks) {
      var cands = (clean === 'y' ? ['y'] : []).concat(typeof core.phonemeBankCandidates === 'function' ? core.phonemeBankCandidates(clean) : [clean]);
      var pools = [banks && banks.phonemes, banks && banks.gapFill && banks.gapFill.phonemes];
      for (var p = 0; p < pools.length; p++) {
        var pool = pools[p];
        if (!pool || typeof pool !== 'object') continue;
        for (var i = 0; i < cands.length; i++) {
          if (Object.prototype.hasOwnProperty.call(pool, cands[i]) && pool[cands[i]]) {
            var uri = toUri(pool[cands[i]]);
            if (uri) return uri;
          }
        }
      }
      return null;
    }, function () { return null; });
  }
  // What the builder is handed for these words: the store's entries, read now, in the store's own shape.
  // The builder checks every part again (word_sounds_packet_builder.js, readOwn).
  // A part the store does not have may come from a file opened with "Open a file I made" (fromFile).
  function ownFor(words) {
    var stored = myWords ? myWords.getMany(words).then(function (found) { return found && typeof found === 'object' ? found : {}; }, function () { return {}; }) : Promise.resolve({});
    return stored.then(function (found) {
      var own = {};
      words.forEach(function (word) {
        var entry = Object.prototype.hasOwnProperty.call(found, word) ? found[word] : null;
        var file = Object.prototype.hasOwnProperty.call(fromFile, word) ? fromFile[word] : null;
        if (draftImports && file) entry = null;
        var off = !!previewNoPicture[word];
        if (!entry && !file && !off) return;
        var part = function (name) { return (entry && entry[name]) || (file && file[name]) || null; };
        own[word] = { sounds: part('sounds'), clip: part('clip'), picture: off ? { none: true } : part('picture') };
      });
      return Object.keys(own).length ? own : null;
    });
  }

  // ---------------------------------------------------------------------------
  // Step 3: make the file
  // ---------------------------------------------------------------------------
  var sounds = null, soundsLoading = null, soundProgress = null, soundsSaved = false;
  var wavs = typeof Map === 'function' ? new Map() : null, wavCount = 0;
  var buildTimer = 0, buildRun = 0, built = null, fileUrl = '';
  // The lesson of the last file made: the questions "Question order" lists (step 3).
  var lastLesson = null, lastManifest = null;
  // Step 3 item-level review & editing: keeps the unmodified built lesson and applies teacher edits on top.
  var baseLesson = null, baseResult = null;
  var itemEdits = { sectionOrder: [], omitted: Object.create(null), distractorEdits: Object.create(null), removedChoices: Object.create(null), addedChoices: Object.create(null) };

  function openCache() {
    try {
      if (!window.caches || typeof window.caches.open !== 'function') return Promise.resolve(null);
      return window.caches.open(SOUND_CACHE).then(function (cache) { return cache; }, function () { return null; });
    } catch (_) { return Promise.resolve(null); }
  }
  function parseSounds(text) {
    var data = JSON.parse(text.charCodeAt(0) === 0xFEFF ? text.slice(1) : text, function (k, v) {
      return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v;
    });
    if (!data || typeof data !== 'object') throw new Error('not a sound file');
    return data;
  }
  function readBody(response, onBytes) {
    if (!response.body || typeof response.body.getReader !== 'function' || typeof Blob !== 'function' || typeof Blob.prototype.text !== 'function') return response.text();
    var reader = response.body.getReader(), chunks = [], got = 0;
    var more = function () {
      return reader.read().then(function (part) {
        if (part.done) return new Blob(chunks).text();
        chunks.push(part.value);
        got += part.value.length;
        onBytes(got);
        return more();
      });
    };
    return more();
  }
  function fetchBounded(promise, ms, label) {
    var timer = null;
    return Promise.race([
      promise,
      new Promise(function (_, reject) {
        timer = setTimeout(function () { reject(new Error((label || 'request') + ' timed out')); }, ms || 20000);
      })
    ]).finally(function () {
      if (timer !== null) { clearTimeout(timer); timer = null; }
    });
  }
  // One sound file: from the saved copy when the site still has the same one, else from the site.
  function readSoundFile(cache, file, onBytes) {
    var download = function (response) {
      var fetched = response ? Promise.resolve(response) : window.fetch(file.url);
      return fetchBounded(fetched.then(function (reply) {
        if (!reply.ok) throw new Error(file.url + ' answered ' + reply.status);
        return readBody(reply, onBytes).then(function (text) {
          var data = parseSounds(text);
          if (cache) {
            var headers = { 'Content-Type': 'application/json' };
            var tag = reply.headers && reply.headers.get('etag'), dated = reply.headers && reply.headers.get('last-modified');
            if (tag) headers.ETag = tag;
            if (dated) headers['Last-Modified'] = dated;
            try { cache.put(file.url, new Response(text, { headers: headers })).catch(function () {}); } catch (_) { /* no room: it is downloaded again next time */ }
          }
          return { data: data, saved: false };
        });
      }), 20000, file.url);
    };
    var saved = cache ? cache.match(file.url).catch(function () { return undefined; }) : Promise.resolve(undefined);
    return saved.then(function (hit) {
      if (!hit) return download(null);
      var use = function () { return hit.clone().text().then(function (text) { return { data: parseSounds(text), saved: true }; }).catch(function () { return download(null); }); };
      var tag = hit.headers.get('etag'), dated = hit.headers.get('last-modified');
      if (!tag && !dated) return use();
      // Ask the site whether the file changed. No answer (no internet) means the saved copy is used.
      return fetchBounded(window.fetch(file.url, { headers: tag ? { 'If-None-Match': tag } : { 'If-Modified-Since': dated } }).then(function (reply) {
        return reply.status === 200 ? download(reply) : use();
      }), 20000, file.url).catch(use);
    });
  }
  function loadSounds() {
    var done = 0, out = {}, fromSite = 0;
    return openCache().then(function (cache) {
      return SOUND_FILES.reduce(function (chain, file) {
        return chain.then(function () {
          return readSoundFile(cache, file, function (got) { if (soundProgress) soundProgress(Math.min(SOUND_BYTES, done + Math.min(got, file.bytes))); });
        }).then(function (got) {
          done += file.bytes;
          if (!got.saved) fromSite += file.bytes;
          out[file.name] = got.data;
        });
      }, Promise.resolve());
    }).then(function () {
      soundsSaved = true;
      return { phonemes: out.phonemes, isolation: out.isolation, instructions: out.instructions, kokoroWords: out.kokoroWords.words || out.kokoroWords, gapFill: out.gapFill, fromSite: fromSite };
    });
  }
  function getSounds(onProgress) {
    soundProgress = onProgress;
    if (sounds) return Promise.resolve(sounds);
    if (!soundsLoading) soundsLoading = loadSounds().then(function (got) { sounds = got; soundsLoading = null; return got; }, function (error) { soundsLoading = null; throw error; });
    return soundsLoading;
  }
  var TEACHABLE_ACTS = { isolation: 1, segmentation: 1, blending: 1, manipulation: 1 };
  function hasTeachableActivity() {
    return Array.isArray(state && state.activities) && state.activities.some(function (a) { return Object.prototype.hasOwnProperty.call(TEACHABLE_ACTS, a); });
  }
  // 2026-12-07: the line under the help choices. It says how many of the chosen activities the teaching on a miss
  // works with, so a file is not made with Dynamic practice that then teaches nothing. Sound Swap (manipulation) is in
  // TEACHABLE_ACTS but cannot be made yet, so it is not named here.
  var TEACHING_NAMED_ACTS = ['isolation', 'blending', 'segmentation'];
  function helpAppliesLine() {
    if (!state) return '';
    var mode = state.helpMode || 'standard';
    var teaches = mode === 'practice' || mode === 'dynamic' || (mode === 'custom' && state.helpAfterMiss !== false);
    if (!teaches) return '';
    var nameOf = function (id) { return typeof core.activityEnglishName === 'function' ? core.activityEnglishName(id) : id; };
    var worksWith = listed(TEACHING_NAMED_ACTS.map(nameOf));
    var chosen = (Array.isArray(state.activities) ? state.activities : []).filter(function (id) { return order.indexOf(id) >= 0; });
    if (!chosen.length) return 'Teaching on a miss works with ' + worksWith + '.';
    var hit = TEACHING_NAMED_ACTS.filter(function (id) { return chosen.indexOf(id) >= 0; });
    if (!hit.length) return 'None of your activities use teaching on a miss. It works with ' + worksWith + '.';
    if (chosen.length === 1) return 'Teaching on a miss applies to your activity: ' + nameOf(hit[0]) + '.';
    return 'Teaching on a miss applies to ' + hit.length + ' of your ' + chosen.length + ' activities: ' + listed(hit.map(nameOf)) + '.';
  }
  function syncHelpApplies() {
    var node = $('help-applies');
    if (!node) return;
    var line = helpAppliesLine();
    if (node.textContent !== line) node.textContent = line;
    node.hidden = !line;
    syncSplitWords();
  }
  // 2026-12-09: "Different words in each activity" (in the box of "Mix the activities", shown with two or more
  // activities), and the hint under the help choices: with Check, the words still shared, it suggests the switch.
  function syncSplitWords() {
    var box = $('f-split-words');
    if (box) { box.checked = !!state.splitWords; box.parentNode.classList.toggle('is-on', box.checked); }
    if ($('split-check-hint')) $('split-check-hint').hidden = !(state.helpMode === 'check' && state.activities.length >= 2 && !state.splitWords);
  }
  // 2026-12-07: what a results link or a hand-off asked to teach next: the target sound, the sound picked instead, and
  // whether to open the Teacher script once the file is made. Not kept between visits.
  var teachFocus = { sound: '', confused: '', script: false, teach: false };
  // The warm-up sounds a teacher chose in Teach sounds: sound names, no repeats, 4 at most (the builder's limit).
  function cleanWarmupSounds(list) {
    var out = [];
    (Array.isArray(list) ? list : []).forEach(function (raw) {
      var s = String(raw == null ? '' : raw).trim().replace(/^\/+|\/+$/g, '').trim();
      if (!s || !/^[a-z_]{1,10}$/i.test(s) || out.indexOf(s) >= 0 || out.length >= 4) return;
      out.push(s);
    });
    return out;
  }
  // Teach sounds hands over the sounds taught there: they become the warm-up of the student's practice file.
  function useTaughtSounds(sounds) {
    var chosen = cleanWarmupSounds(sounds);
    if (!chosen.length || !state || state.helpMode === 'check') return;
    state.soundWarmup = true;
    state.warmupSounds = chosen;
    syncHelpUi();
    remember();
    if (step === 3) makeSoon(0);
  }
  // Says which sounds were chosen, beside the warm-up check box, with a way back to the file's own sounds.
  function syncWarmupChosen(mode) {
    var chosen = cleanWarmupSounds(state && state.warmupSounds);
    var on = !!(state && state.soundWarmup) && mode !== 'check' && chosen.length > 0;
    show('sound-warmup-chosen', on);
    if ($('sound-warmup-chosen-list')) $('sound-warmup-chosen-list').textContent = chosen.map(function (s) { return '/' + s + '/'; }).join(', ');
  }
  // A sound name the page knows (one of the sounds of step 2), or ''.
  function knownSound(raw) {
    var clean = String(raw == null ? '' : raw).trim().replace(/^\/+|\/+$/g, '').trim();
    if (!clean || !/^[a-z_]{1,10}$/i.test(clean) || !$('f-sound')) return '';
    var opts = Array.prototype.slice.call($('f-sound').options || []);
    var match = opts.filter(function (o) { return o.value && o.value === clean; })[0]
      || opts.filter(function (o) { return o.value && o.value.toLowerCase() === clean.toLowerCase(); })[0];
    return match ? match.value : '';
  }
  // A link from Results asked for the Teacher script (script=1): it opens once, when the file is made, so that it
  // lists what the file really has. Never in Check mode, where the button is hidden.
  function openPendingScript() {
    if (!teachFocus.script) return;
    teachFocus.script = false;
    var button = $('print-di-script');
    if (!state || state.helpMode === 'check' || !button || button.hidden || typeof button.click !== 'function') return;
    button.click();
  }
  // The sound the words of this file are for: the sound picked in step 2, else the one a hand-off named.
  function teachSoundNow() {
    if (!state) return '';
    if (state.mode === 'pick') return state.sound || '';
    return teachFocus.sound || '';
  }
  var teachSounds = null, teachSoundsLoading = null;
  function loadTeachSoundsDirect() {
    if (teachSounds) return Promise.resolve(teachSounds);
    if (!teachSoundsLoading) {
      teachSoundsLoading = openCache().then(function (cache) {
        return readSoundFile(cache, TEACH_AUDIO_FILE, function () {});
      }).then(function (got) {
        var data = got && got.data;
        var clips = (data && data.clips && typeof data.clips === 'object') ? data.clips : (data && typeof data === 'object' ? data : null);
        teachSounds = (clips && Object.keys(clips).length) ? clips : null;
        teachSoundsLoading = null;
        return teachSounds;
      }, function () {
        teachSoundsLoading = null;
        return null;
      });
    }
    return teachSoundsLoading;
  }
  function getTeachSounds() {
    var hp = currentHelpPlan();
    if (!hp || hp.mode === 'check') return Promise.resolve(null);
    // Show how first needs the recorded handoff even without teaching after a miss.
    var modelFirst = hp.before && state.activities.some(loader.HELP_LADDER.supportsLadder);
    if (!modelFirst && (!hp.afterMiss || !hasTeachableActivity())) return Promise.resolve(null);
    return loadTeachSoundsDirect();
  }
  var nonwordSounds = null, nonwordSoundsLoading = null;
  function getNonwordSounds() {
    var hp = currentHelpPlan();
    if (!hp || hp.mode === 'check' || hp.afterMiss === false || !hasTeachableActivity()) return Promise.resolve(null);
    if (nonwordSounds) return Promise.resolve(nonwordSounds);
    if (!nonwordSoundsLoading) {
      nonwordSoundsLoading = openCache().then(function (cache) {
        return readSoundFile(cache, NONWORD_AUDIO_FILE, function () {});
      }).then(function (got) {
        var data = got && got.data;
        nonwordSounds = (data && typeof data === 'object' && Object.keys(data).length) ? data : null;
        nonwordSoundsLoading = null;
        return nonwordSounds;
      }, function () {
        nonwordSoundsLoading = null;
        return null;
      });
    }
    return nonwordSoundsLoading;
  }
  // 2026-12-07: the spoken directions in a home language (DIRECTION_BANKS). Fetched only when the teacher asked for
  // them, saved on the device like the other sound files. If the file does not arrive the packet is still made,
  // with English directions.
  function directionBankFor(lang) {
    for (var i = 0; i < DIRECTION_BANKS.length; i++) if (DIRECTION_BANKS[i] && DIRECTION_BANKS[i].lang === lang) return DIRECTION_BANKS[i];
    return null;
  }
  // The bank the file being made uses: asked for, and its language is still one of the home languages picked.
  function directionBankNow() {
    var lang = state && typeof state.spokenDirections === 'string' ? state.spokenDirections : '';
    if (!lang || cleanHomeLanguages(state.homeLanguages).indexOf(lang) < 0) return null;
    return directionBankFor(lang);
  }
  var directionSounds = Object.create(null), directionSoundsLoading = Object.create(null);
  function getDirectionSounds() {
    var bank = directionBankNow();
    if (!bank) return Promise.resolve(null);
    if (directionSounds[bank.lang]) return Promise.resolve(directionSounds[bank.lang]);
    if (!directionSoundsLoading[bank.lang]) {
      directionSoundsLoading[bank.lang] = openCache().then(function (cache) {
        return readSoundFile(cache, bank, function () {});
      }).then(function (got) {
        var data = got && got.data;
        directionSounds[bank.lang] = (data && typeof data === 'object' && (data.instructions || data.isolation || data.teach)) ? data : null;
        directionSoundsLoading[bank.lang] = null;
        return directionSounds[bank.lang];
      }, function () {
        directionSoundsLoading[bank.lang] = null;
        return null;
      });
    }
    return directionSoundsLoading[bank.lang];
  }
  // The word store. One index (word -> shard, shard -> file and size), then only the files that hold the practice
  // words. Each file goes through readSoundFile, so it is saved, checked and read again exactly as the sound
  // files above are. A file that does not arrive stops the build with WORD_SOUNDS_FAILED: never a silent word.
  var wordStore = null, wordFiles = Object.create(null), wordClips = Object.create(null);
  function wordSoundsError(error) {
    var failed = new Error('word sounds: ' + String((error && error.message) || error));
    failed.wordSounds = true;
    return failed;
  }
  function readWordStore(cache) {
    if (wordStore) return Promise.resolve(wordStore);
    return readSoundFile(cache, { url: WORD_STORE_INDEX, bytes: 1 }, function () {}).then(function (got) {
      var index = got.data;
      if (index.format !== WORD_STORE_FORMAT || !index.words || typeof index.words !== 'object' || !index.shards || typeof index.shards !== 'object') throw new Error(WORD_STORE_INDEX + ' is not a word store index');
      wordStore = index;
      return index;
    });
  }
  // The files of the store that hold these words and are not here yet, as the index names them.
  function wordFilesFor(index, words) {
    var folder = WORD_STORE_INDEX.replace(/[^/]*$/, ''), byUrl = {}, list = [];
    words.forEach(function (word) {
      var key = Object.prototype.hasOwnProperty.call(index.words, word) ? index.words[word] : null;
      var shard = typeof key === 'string' && Object.prototype.hasOwnProperty.call(index.shards, key) ? index.shards[key] : null;
      // A word the index does not hold, or a name that is not a plain file name: the word stays without a clip, and the builder lists it.
      if (!shard || typeof shard.file !== 'string' || !WORD_FILE_NAME.test(shard.file)) return;
      var url = folder + shard.file;
      if (!byUrl[url]) { byUrl[url] = { url: url, bytes: shard.bytes > 0 ? shard.bytes : 1, words: [] }; list.push(byUrl[url]); }
      byUrl[url].words.push(word);
    });
    return list;
  }
  // Resolves to { word: clip } for those of these words whose recording is in the word store.
  function getWordSounds(words, onProgress) {
    var need = words.filter(function (word) { return inWordStore(word) && !wordClips[word]; });
    var mine = function () {
      var out = Object.create(null);
      words.forEach(function (word) { if (wordClips[word]) out[word] = wordClips[word]; });
      return out;
    };
    if (!need.length) return Promise.resolve(mine());
    return openCache().then(function (cache) {
      return readWordStore(cache).then(function (index) {
        var files = wordFilesFor(index, need);
        var missing = files.filter(function (file) { return !wordFiles[file.url]; });
        var total = missing.reduce(function (sum, file) { return sum + file.bytes; }, 0), done = 0;
        return missing.reduce(function (chain, file) {
          return chain.then(function () {
            onProgress(done, total);
            return readSoundFile(cache, file, function (got) { onProgress(Math.min(total, done + Math.min(got, file.bytes)), total); });
          }).then(function (got) { done += file.bytes; wordFiles[file.url] = got.data; });
        }, Promise.resolve()).then(function () {
          files.forEach(function (file) {
            file.words.forEach(function (word) { var bag = wordFiles[file.url]; var clip = bag && Object.prototype.hasOwnProperty.call(bag, word) ? bag[word] : null; if (typeof clip === 'string' && clip) wordClips[word] = clip; });
          });
          return mine();
        });
      });
    }).then(null, function (error) { throw wordSoundsError(error); });
  }
  // The most the word store can add for the words now chosen: one file for each word that needs it, at the size
  // of the store's largest file, and never more than the whole store. 0 = nothing; -1 = some, of a size not known.
  function wordSoundsBound() {
    var n = chosenWords().filter(function (word) { return inWordStore(word) && !wordClips[word]; }).length;
    var audio = wordlist.meta && wordlist.meta.wordAudio;
    if (!n) return 0;
    if (!audio || !(audio.largestFileBytes > 0)) return -1;
    return Math.min(n * audio.largestFileBytes, audio.bytes > 0 ? audio.bytes : Infinity);
  }
  // "0.3", "1.7", "12": rounded up, so that "up to about" stays true.
  function megabytesUp(bytes) { return bytes >= 10e6 ? String(Math.ceil(bytes / 1e6)) : (Math.ceil(bytes / 1e5) / 10).toFixed(1); }
  function soundsNote() {
    var more = wordSoundsBound();
    var extra = more > 0 ? 'up to about ' + megabytesUp(more) + ' MB' : '';
    if (soundsSaved) {
      setText('sounds-note', !more ? 'The sounds are already on this device.'
        : 'Most of the sounds are already on this device. ' + (extra ? 'These words need ' + extra + ' more.' : 'The next step gets the sounds for these words.'));
    } else {
      setText('sounds-note', 'The next step gets the sounds: about ' + Math.round(SOUND_BYTES / 1e6) + ' MB' +
        (!more ? ', one time.' : ' one time, plus ' + (extra ? extra + ' for these words.' : 'the sounds for these words.')));
    }
  }
  function checkSavedSounds() {
    openCache().then(function (cache) {
      if (!cache) return [];
      return Promise.all(SOUND_FILES.map(function (file) { return cache.match(file.url).catch(function () { return undefined; }); }));
    }).then(function (hits) {
      soundsSaved = !!sounds || (hits.length === SOUND_FILES.length && hits.every(Boolean));
      soundsNote();
    }, function () {});
  }

  // A recording as WAV, which every browser plays (iPad and older Safari do not play WebM). This is the
  // app's own converter, loader.portableAudio. It decodes with an offline context, so no sound device is opened.
  function DecodeContext() {
    var Offline = window.OfflineAudioContext || window.webkitOfflineAudioContext;
    return new Offline(1, 1, 22050);
  }
  function toWav(uri) {
    if (wavs && wavs.has(uri)) return wavs.get(uri);
    var lesson = { audio: { clip: uri } };
    var made = loader.portableAudio(lesson, { AudioContext: DecodeContext }).then(function (report) {
      if (!report || report.converted !== 1) throw new Error('This browser could not convert a recording');
      wavCount++;
      if (step === 3 && !$('making').hidden) setText('making-line', 'Putting the file together: ' + count(wavCount, 'recording') + ' ready.');
      return lesson.audio.clip;
    });
    if (wavs) {
      wavs.set(uri, made);
      made.catch(function () { wavs.delete(uri); });
    }
    return made;
  }

  // A recording as MP3 (2026-11-17): the app's own encoder (lame.min.js) through packets_audio_kit.js, both from this site.
  // They start loading when the page opens (audioKit() from start), and the first build waits briefly (up to 1.5 s from
  // page load) so fast builds also get MP3. One channel, 48 kbps: a file's recordings are about 6 to 10 times smaller than
  // as WAV. If the encoder still has not arrived, or cannot be had, the builder keeps the WAV.
  var MP3_KBPS = 48, mp3Ready = null, mp3Kit = null, mp3Done = false, mp3Waited = false, mp3Start = 0;
  function audioKit() {
    if (mp3Ready) return mp3Ready;
    mp3Start = Date.now();
    mp3Ready = new Promise(function (resolve) {
      if (window.AlloPacketAudioKit) { resolve(window.AlloPacketAudioKit); return; }
      var script = document.createElement('script');
      script.src = 'packets_audio_kit.js';
      script.onload = function () { resolve(window.AlloPacketAudioKit || null); };
      script.onerror = function () { resolve(null); };
      document.head.appendChild(script);
    }).then(function (kit) {
      if (!kit || typeof kit.getMp3 !== 'function') { mp3Done = true; return null; }
      return kit.getMp3().then(function (ok) { mp3Kit = ok ? kit : null; mp3Done = true; return mp3Kit; }, function () { mp3Kit = null; mp3Done = true; return null; });
    });
    return mp3Ready;
  }
  function waitAudioKit() {
    if (mp3Kit || mp3Done || mp3Waited) return Promise.resolve(mp3Kit);
    mp3Waited = true;
    var ready = audioKit();
    var remaining = 1500 - (Date.now() - mp3Start);
    if (remaining <= 0) return Promise.resolve(mp3Kit);
    return Promise.race([ready, new Promise(function (resolve) { setTimeout(function () { resolve(null); }, remaining); })]);
  }
  // Each recording is made smaller once per visit: making the file again (a word removed, another version) reuses it.
  var mp3s = typeof Map === 'function' ? new Map() : null;
  function toMp3(uri) {
    if (mp3s && mp3s.has(uri)) return mp3s.get(uri);
    if (!mp3Kit) { audioKit(); return Promise.resolve(null); }
    // 2026-12-07: in background workers where the kit has them (the same bytes), so the page stays usable meanwhile.
    var made = Promise.resolve().then(function () {
      return typeof mp3Kit.wavUriToMp3UriAsync === 'function' ? mp3Kit.wavUriToMp3UriAsync(uri, MP3_KBPS) : mp3Kit.wavUriToMp3Uri(uri, MP3_KBPS);
    });
    if (mp3s) {
      mp3s.set(uri, made);
      made.catch(function () { mp3s.delete(uri); });
    }
    return made;
  }

  // Pictures: Mulberry Symbols (CC BY-SA 4.0), kept on this site. word_sounds_symbols_en.js, loaded with the
  // page, says which words have one. The drawings are in the files it names: the same files whatever words are
  // chosen, fetched only when a file is made with the box checked. A file made without them is the same file as before.
  // picturesChoice: '' until the teacher clicks the box (then it is on exactly when a word has a picture), 'on' or 'off' after.
  var symbols = null, picturesChoice = '', picturesNote = '', picturesLoading = null, matcherLoading = null, matcherCache = Object.create(null), probeCache = Object.create(null);
  function getReadingSymbolsExt() {
    var ext = window.AlloReadingSymbolsExt || (window.AlloModules && window.AlloModules.ReadingSymbolsExt) || null;
    return ext && typeof ext.has === 'function' && typeof ext.get === 'function' ? ext : null;
  }
  function getSemanticBridge() {
    var sem = window.AlloWordPictureSemantic || (window.AlloModules && window.AlloModules.WordPictureSemantic) || null;
    return sem && typeof sem.lookup === 'function' ? sem : null;
  }
  function getMatcher() { return window.AlloWordPictureMatcher || (window.AlloModules && window.AlloModules.WordPictureMatcher) || null; }
  function getStrictMatcher() {
    var m = getMatcher();
    if (!m || typeof m.matchWord !== 'function') return null;
    return {
      matchWord: function (entryOrWord, options) {
        return m.matchWord(entryOrWord, Object.assign({}, options || {}, {
          preferDiagrams: false,
          strictConcrete: true,
          useSemantic: false
        }));
      }
    };
  }
  function indexProbeBank(bank) {
    if (!bank || typeof bank.has !== 'function') return null;
    if (typeof bank.ready === 'function' && bank.ready()) return bank;
    return {
      has: function (w) { return bank.has(w); },
      get: function (w) {
        if (!bank.has(w)) return null;
        var set = typeof bank.set === 'function' ? (bank.set(w) || 'mulberry') : 'mulberry';
        var hit = { svg: '<svg/>', label: String(w), set: set, file: '' };
        if (extIsLoose(bank, w)) hit.loose = true; // 2026-12-15: strict matching skips loose words
        return hit;
      },
      set: typeof bank.set === 'function' ? bank.set : undefined,
      words: typeof bank.words === 'function' ? bank.words : undefined,
      credit: bank.credit,
      credits: bank.credits
    };
  }
  function matcherMatch(word) {
    var m = getMatcher();
    if (!m || typeof m.matchWord !== 'function' || !word) return null;
    var symReady = !!(symbols && typeof symbols.ready === 'function' && symbols.ready());
    var ext = getReadingSymbolsExt();
    var extReady = !!(ext && (typeof ext.ready !== 'function' || ext.ready()));
    var key = (symReady ? '1' : '0') + (extReady ? '1:' : '0:') + String(word).toLowerCase();
    if (Object.prototype.hasOwnProperty.call(matcherCache, key)) return matcherCache[key];
    var hit = null;
    try {
      hit = m.matchWord({ word: word }, {
        symbols: symReady ? symbols : null,
        readingSymbolsExt: extReady ? ext : null,
        preferDiagrams: false,
        strictConcrete: true,
        useSemantic: false
      });
    } catch (_) { hit = null; }
    matcherCache[key] = (hit && typeof hit.svg === 'string') ? hit : null;
    return matcherCache[key];
  }
  function matcherProbe(word) {
    if (!word) return null;
    var m = getMatcher();
    var ext = getReadingSymbolsExt();
    var key = (symbols ? '1' : '0') + (ext ? '1' : '0') + (m ? '1:' : '0:') + String(word).toLowerCase();
    if (Object.prototype.hasOwnProperty.call(probeCache, key)) return probeCache[key];
    var hit = null;
    if (m && typeof m.matchWord === 'function') {
      try {
        hit = m.matchWord({ word: word }, {
          symbols: indexProbeBank(symbols),
          readingSymbolsExt: indexProbeBank(ext),
          preferDiagrams: false,
          strictConcrete: true,
          useSemantic: false
        });
      } catch (_) { hit = null; }
    }
    probeCache[key] = (hit && typeof hit.svg === 'string') ? hit : null;
    return probeCache[key];
  }
  // 2026-12-15: a loose ext word (a tag, not the picture's own name) gets no picture under strict matching.
  function extIsLoose(bank, word) { return !!(bank && typeof bank.loose === 'function' && bank.loose(word)); }
  function indexHasPicture(word) {
    if (!word) return false;
    var ext = getReadingSymbolsExt();
    if (symbols && symbols.has(word)) return true;
    if (ext && ext.has(word) && !extIsLoose(ext, word)) return true;
    return !!matcherProbe(word);
  }
  function matcherHas(word) { return !!matcherMatch(word) || !!matcherProbe(word); }
  function loadMatcher() {
    if (getMatcher()) return Promise.resolve(true);
    if (!matcherLoading) {
      matcherLoading = new Promise(function (resolve) {
        if (!doc || !doc.head || typeof doc.createElement !== 'function') { matcherLoading = null; resolve(false); return; }
        var done = false;
        var finish = function (ok) {
          if (done) return;
          done = true;
          matcherCache = Object.create(null);
          probeCache = Object.create(null);
          var ready = !!ok && !!getMatcher();
          if (!ready) matcherLoading = null;
          resolve(ready);
        };
        var timer = window.setTimeout(function () { finish(false); }, 4000);
        var script = doc.createElement('script');
        script.src = 'word_picture_matcher.js';
        script.onload = function () { window.clearTimeout(timer); finish(true); };
        script.onerror = function () { window.clearTimeout(timer); finish(false); };
        doc.head.appendChild(script);
      });
    }
    return matcherLoading;
  }
  function fetchPictureShard(bank, shard) {
    return fetchBounded(window.fetch(shard.url).then(function (reply) {
      if (!reply.ok) throw new Error(shard.url + ' answered ' + reply.status);
      return reply.text();
    }).then(function (text) {
      bank.add(JSON.parse(text, function (k, v) {
        return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v;
      }));
    }), 15000, shard.url);
  }
  function loadPictures() {
    var mTask = loadMatcher().catch(function () { return false; });
    var ext = getReadingSymbolsExt();
    var symReady = !symbols || symbols.ready();
    var extReady = !ext || typeof ext.ready !== 'function' || ext.ready() || !Array.isArray(ext.shards);
    if (symReady && extReady) return mTask.then(function () { return !!(symbols ? symbols.ready() : (ext && ext.ready())); });
    if (!picturesLoading) {
      var symTask = !symReady
        ? Promise.all(symbols.shards.map(function (shard) { return fetchPictureShard(symbols, shard); }))
        : Promise.resolve();
      var extTask = !extReady
        ? Promise.all(ext.shards.map(function (shard) { return fetchPictureShard(ext, shard).catch(function () {}); }))
        : Promise.resolve();
      picturesLoading = Promise.all([symTask, extTask]).then(function () {
        picturesLoading = null;
        matcherCache = Object.create(null);
        probeCache = Object.create(null);
        return mTask.then(function () { return !!((symbols && symbols.ready()) || (ext && typeof ext.ready === 'function' && ext.ready())); });
      }, function (error) { picturesLoading = null; throw error; });
    }
    return picturesLoading;
  }
  // The box and its one line: how many of this file's words have a picture. inFile is what a finished file reports.
  // A picture the teacher added to a word (My words) is used in place of its symbol.
  function noPicture(word) { var entry = mineOf(word); return !!(entry && entry.picture && entry.picture.none) || !!myNoPicture[word] || !!previewNoPicture[word]; }
  function ownPicture(word) { var entry = mineOf(word); return !!(entry && entry.picture && !entry.picture.none) && !previewNoPicture[word]; }
  function picturesQueueInfo(wordList) {
    var clean = [], seen = Object.create(null);
    (Array.isArray(wordList) ? wordList : []).forEach(function (raw) {
      var w = myWords && typeof myWords.normalizeWord === 'function'
        ? myWords.normalizeWord(raw)
        : (function (s) { return /^[a-z]{2,24}$/.test(s) ? s : ''; }(String(raw == null ? '' : raw).trim().toLowerCase()));
      if (w && /^[a-z]{2,24}$/.test(w) && !seen[w]) { seen[w] = true; clean.push(w); }
    });
    if (!clean.length) return { href: '', count: 0 };
    var first = clean[0], rest = clean.slice(1, 50);
    return {
      href: PICTURES_PAGE + '#word=' + first
        + (rest.length ? '&' + 'more=' + rest.join(',') : ''),
      count: clean.length
    };
  }
  // The box is never switched off: with no picture among the words it can still be checked (the file is then the
  // plain one), and the line beside it says why there are none and what to do.
  function drawPictures(inFile) {
    var box = $('f-pictures');
    if (!box) return;
    var words = fileWords();
    var ext = getReadingSymbolsExt();
    var theirs = words.filter(ownPicture).length;
    var have = words.filter(function (word) { return !noPicture(word) && (ownPicture(word) || indexHasPicture(word)); }).length;
    var onlyPictures = !!($('f-only-pictures') && $('f-only-pictures').checked);
    var needsPictures = !!(state && state.activities.indexOf('decoding') >= 0);
    box.disabled = false;
    // On when the teacher checked it, or before any click when Read & Match is chosen, the teacher filtered for words with pictures, or most chosen words have one.
    box.checked = picturesChoice === 'on' || (picturesChoice === '' && (needsPictures || (onlyPictures && have > 0) || (words.length > 0 && have * 2 > words.length)));
    box.parentNode.classList.toggle('is-on', box.checked);
    var n = inFile ? inFile.withPicture : have, of = inFile ? inFile.withPicture + inFile.withoutPicture : words.length;
    var added = inFile ? inFile.teacher || 0 : theirs;
    // Which symbol sets these words draw on (Mulberry first, OpenMoji only where Mulberry has none, then Curriculum diagrams).
    var setNames = { mulberry: 'Mulberry', openmoji: 'OpenMoji', diagram: 'Curriculum diagrams' }, sets = [];
    words.forEach(function (word) {
      if (noPicture(word) || ownPicture(word)) return;
      var set = '';
      if (symbols && symbols.has(word)) set = typeof symbols.set === 'function' ? symbols.set(word) || 'mulberry' : 'mulberry';
      else if (ext && ext.has(word)) set = typeof ext.set === 'function' ? ext.set(word) || 'mulberry' : 'mulberry';
      else {
        var matched = matcherMatch(word) || matcherProbe(word);
        if (matched) set = matched.set === 'openmoji' ? 'openmoji' : ((matched.matchType === 'diagram' || matched.set === 'diagram') ? 'diagram' : 'mulberry');
      }
      if (set && sets.indexOf(set) < 0) sets.push(set);
    });
    sets.sort();
    var setsSaid = (sets.length ? sets : ['mulberry']).map(function (set) { return setNames[set] || set; }).join(' and ');
    setText('pictures-line', picturesNote || (needsPictures && !box.checked ? 'Read & Match needs Include pictures turned on so students can match each word to its picture.'
      : picturesLoading && box.checked && symbols ? 'Getting the pictures, about ' + megabytes(symbols.bytes) + ' MB.'
      : !n && words.length ? (symbols ? NO_PICTURES_SAID : NO_INDEX_SAID)
        : added ? 'Pictures for ' + n + ' of ' + count(of, 'word') + ': ' + added + ' you added' + (n > added ? ', ' + count(n - added, 'symbol') + ' from ' + setsSaid + '.' : '.')
          : symbols ? 'Pictures for ' + n + ' of ' + count(of, 'word') + '. Symbols: ' + setsSaid + '.' : NO_INDEX_SAID));
    var missingLink = $('find-missing-pictures');
    if (missingLink) {
      var missingWords = words.filter(function (word) {
        return !noPicture(word) && !ownPicture(word) && !myPictured[word] && !indexHasPicture(word);
      });
      var q = picturesQueueInfo(missingWords);
      if (q.href) {
        missingLink.href = q.href;
        missingLink.textContent = q.count === 1
          ? 'Find a picture for the 1 missing word'
          : 'Find pictures for the ' + q.count + ' missing words';
        missingLink.appendChild(el('span', 'sr-only', ' (opens in a new tab)'));
        missingLink.hidden = false;
        show('find-missing-pictures-row', true);
      } else {
        missingLink.href = PICTURES_PAGE;
        missingLink.hidden = true;
        show('find-missing-pictures-row', false);
      }
    }
    drawPictureRows(words);
  }
  // Homograph warning badges + inline Word Sounds picture controls + offline Draw / Crop studio.
  var HOMOGRAPH_NOTE = 'This word has more than one meaning \u2014 double-check the picture or replace it.';
  var SKETCH_FALLBACK_PNG = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
  var SKETCH_SWATCHES = [
    { name: 'Black', hex: '#111111' },
    { name: 'Navy', hex: '#1d4ed8' },
    { name: 'Red', hex: '#b91c1c' },
    { name: 'Green', hex: '#15803d' }
  ];
  var SKETCH_BRUSHES = [
    { name: 'Thin', size: 4 },
    { name: 'Medium', size: 8 },
    { name: 'Thick', size: 16 }
  ];
  var wsCustomPicInput = null, wsPendingPicWord = '', wsActiveSketchClose = null;
  function isHomographAutoPicture(word) {
    if (!word) return false;
    if (noPicture(word) || ownPicture(word) || myPictured[word]) return false;
    if (!indexHasPicture(word)) return false;
    var hit = matcherMatch(word) || matcherProbe(word);
    if (hit && hit.homograph) return true;
    var m = getMatcher();
    if (m && typeof m.isHomograph === 'function') {
      try { if (m.isHomograph(word)) return true; } catch (_) {}
    }
    return false;
  }
  function makeHomographBadge(word) {
    if (!isHomographAutoPicture(word)) return null;
    var badge = el('span', 'chip-tag');
    badge.setAttribute('data-homograph-warn', 'true');
    badge.setAttribute('data-homograph-word', word);
    badge.title = HOMOGRAPH_NOTE;
    badge.appendChild(doc.createTextNode('Multiple meanings'));
    badge.appendChild(el('span', 'sr-only', ' \u2014 ' + HOMOGRAPH_NOTE));
    badge.style.backgroundColor = '#fef3c7';
    badge.style.borderColor = '#b45309';
    badge.style.color = '#78350f';
    return badge;
  }
  function makeSketchButton(word) {
    var btn = el('button', 'btn btn-small', 'Draw / Crop');
    btn.type = 'button';
    btn.setAttribute('data-pic-sketch', 'true');
    btn.setAttribute('data-pic-sketch-word', word);
    btn.setAttribute('aria-label', 'Draw or crop picture for ' + word);
    btn.addEventListener('click', function () {
      var entry = mineOf(word);
      var currentUri = entry && entry.picture && !entry.picture.none && typeof entry.picture.dataUri === 'string' ? entry.picture.dataUri : '';
      openPictureSketchModal(word, currentUri, btn);
    });
    return btn;
  }
  function persistWordPicturePatch(word, patch) {
    if (!myWords) return Promise.resolve({ ok: true, entry: null });
    try {
      var p = null;
      if (typeof myWords.put === 'function') p = myWords.put(word, { picture: patch });
      else if (typeof myWords.save === 'function') p = myWords.save({ word: word, picture: patch });
      else if (typeof myWords.putMedia === 'function') p = myWords.putMedia(word, { picture: patch });
      if (p !== null) {
        return Promise.resolve(p).then(
          function (res) { return { ok: true, entry: res }; },
          function (err) { return { ok: false, error: err }; }
        );
      }
    } catch (err) {
      return Promise.resolve({ ok: false, error: err });
    }
    return Promise.resolve({ ok: true, entry: null });
  }
  function saveWordCustomPicture(word, dataUri, noteText) {
    var safe = normalizeDraftPictureUri(dataUri);
    if (!safe) {
      setText('ws-pic-said', 'Could not use that image. Choose a PNG, JPEG, GIF, WebP or SVG file.');
      return Promise.resolve({ ok: false, storageFailed: false });
    }
    var picObj = { dataUri: safe, credit: { own: true } };
    delete myNoPicture[word];
    delete previewNoPicture[word];
    myPictured[word] = true;
    mine[word] = Object.assign({}, mine[word] || { word: word }, { picture: picObj });
    fromFile[word] = Object.assign({}, fromFile[word] || {}, { picture: picObj });
    return persistWordPicturePatch(word, picObj).then(function (persisted) {
      var failed = !!(persisted && persisted.ok === false);
      setText('ws-pic-said', failed
        ? ('Added picture for ' + word + ' in this packet, but browser storage could not keep it for later visits.')
        : (noteText || ('Saved picture for ' + word + '.')));
      mineChanged();
      if (step === 3) makeSoon(60);
      return { ok: true, storageFailed: failed };
    });
  }
  function removeWordPicture(word) {
    var hadOwn = ownPicture(word);
    if (hadOwn) {
      delete myPictured[word];
      if (mine[word]) delete mine[word].picture;
      if (fromFile[word]) delete fromFile[word].picture;
      return persistWordPicturePatch(word, null).then(function () {
        setText('ws-pic-said', 'Removed your picture for ' + word + '.');
        mineChanged();
        if (step === 3) makeSoon(60);
      });
    }
    delete myPictured[word];
    myNoPicture[word] = true;
    previewNoPicture[word] = true;
    mine[word] = Object.assign({}, mine[word] || { word: word }, { picture: { none: true } });
    if (fromFile[word]) delete fromFile[word].picture;
    return persistWordPicturePatch(word, { none: true }).then(function () {
      setText('ws-pic-said', 'Removed picture for ' + word + '.');
      mineChanged();
      if (step === 3) makeSoon(60);
    });
  }
  function restoreWordPicture(word) {
    delete myNoPicture[word];
    delete previewNoPicture[word];
    if (mine[word] && mine[word].picture && mine[word].picture.none) delete mine[word].picture;
    if (fromFile[word] && fromFile[word].picture && fromFile[word].picture.none) delete fromFile[word].picture;
    return persistWordPicturePatch(word, null).then(function () {
      setText('ws-pic-said', 'Restored picture for ' + word + '.');
      mineChanged();
      if (step === 3) makeSoon(60);
    });
  }
  function triggerWordPictureUpload(word) {
    wsPendingPicWord = word;
    if (!wsCustomPicInput) {
      wsCustomPicInput = doc.createElement('input');
      wsCustomPicInput.type = 'file';
      wsCustomPicInput.accept = 'image/png,image/jpeg,image/gif,image/webp,image/svg+xml';
      wsCustomPicInput.hidden = true;
      wsCustomPicInput.setAttribute('aria-label', 'Choose a picture from this device');
      wsCustomPicInput.setAttribute('data-ws-pic-file', 'true');
      wsCustomPicInput.addEventListener('change', function () {
        var file = this.files && this.files[0];
        var target = wsPendingPicWord;
        wsPendingPicWord = '';
        this.value = '';
        if (!file || !target) return;
        var fallbackRead = function () {
          var _h = window.AlloPacketStudioHelpers;
          if (_h && typeof _h.isFileWithinLimit === 'function' ? !_h.isFileWithinLimit(file, 300 * 1024) : file.size > 300 * 1024) {
            setText('ws-pic-said', 'That picture is too large. Choose a smaller picture.');
            return;
          }
          if (typeof FileReader !== 'function') {
            setText('ws-pic-said', 'This browser cannot read local image files.');
            return;
          }
          var reader = new FileReader();
          reader.onload = function () { saveWordCustomPicture(target, String(reader.result || ''), 'Added picture for ' + target + '.'); };
          reader.onerror = function () { setText('ws-pic-said', 'This browser could not read that image.'); };
          reader.readAsDataURL(file);
        };
        if (myWords && typeof myWords.resizeToDataUri === 'function' && typeof file.slice === 'function') {
          myWords.resizeToDataUri(file).then(function (uri) {
            saveWordCustomPicture(target, uri, 'Added picture for ' + target + '.');
          }, function (err) {
            if (err && (err.code === 'not_a_picture' || err.code === 'picture_too_big')) {
              setText('ws-pic-said', String((err && err.message) || 'Could not use that image.'));
            } else {
              fallbackRead();
            }
          });
        } else {
          fallbackRead();
        }
      });
      if (doc.body) doc.body.appendChild(wsCustomPicInput);
    }
    wsCustomPicInput.value = '';
    wsCustomPicInput.click();
  }
  function exportSketchCanvasPng(canvas) {
    var uri = '';
    try {
      if (canvas && typeof canvas.toDataURL === 'function') uri = String(canvas.toDataURL('image/png') || '');
    } catch (_) { uri = ''; }
    if (!/^data:image\/png;base64,[A-Za-z0-9+/]+=*$/i.test(uri)) return SKETCH_FALLBACK_PNG;
    if (uri.length > 260000) {
      try {
        var small = doc.createElement('canvas');
        small.width = 256;
        small.height = 256;
        var sctx = small.getContext && small.getContext('2d');
        if (sctx) {
          sctx.fillStyle = '#ffffff';
          sctx.fillRect(0, 0, 256, 256);
          sctx.drawImage(canvas, 0, 0, 256, 256);
          var smaller = String(small.toDataURL('image/png') || '');
          if (/^data:image\/png;base64,[A-Za-z0-9+/]+=*$/i.test(smaller)) uri = smaller;
        }
      } catch (_) {}
    }
    return uri;
  }
  function openPictureSketchModal(word, initialDataUri, triggerEl) {
    if (typeof wsActiveSketchClose === 'function') wsActiveSketchClose(false);
    var returnFocus = triggerEl || doc.activeElement;
    var backdrop = el('div', '');
    backdrop.setAttribute('data-pic-sketch-backdrop', 'true');
    backdrop.style.position = 'fixed';
    backdrop.style.inset = '0';
    backdrop.style.zIndex = '1000';
    backdrop.style.backgroundColor = 'rgba(15, 23, 42, 0.58)';
    backdrop.style.display = 'flex';
    backdrop.style.alignItems = 'center';
    backdrop.style.justifyContent = 'center';
    backdrop.style.padding = '1rem';
    backdrop.style.overflowY = 'auto';

    var dialog = el('div', 'sheet');
    dialog.setAttribute('role', 'dialog');
    dialog.setAttribute('aria-modal', 'true');
    dialog.setAttribute('aria-labelledby', 'ws-sketch-title');
    dialog.setAttribute('data-pic-sketch-modal', 'true');
    dialog.setAttribute('data-sketch-word', word);
    dialog.style.width = 'min(34rem, 100%)';
    dialog.style.maxHeight = '92vh';
    dialog.style.overflowY = 'auto';
    dialog.style.margin = '0';
    dialog.style.padding = '1.1rem';
    dialog.style.backgroundColor = 'var(--surface, #ffffff)';
    dialog.style.color = 'var(--ink, #0f172a)';
    dialog.style.borderRadius = '12px';
    dialog.style.border = '1px solid var(--line-strong, #64748b)';

    var head = el('div', 'row');
    head.style.display = 'flex';
    head.style.alignItems = 'center';
    head.style.justifyContent = 'space-between';
    head.style.gap = '0.5rem';
    var title = el('h2', '', 'Draw or crop picture: ' + word);
    title.id = 'ws-sketch-title';
    title.tabIndex = -1;
    title.style.fontSize = '1.15rem';
    title.style.margin = '0';
    var closeBtn = el('button', 'btn btn-small', 'Close');
    closeBtn.type = 'button';
    closeBtn.setAttribute('data-sketch-close', 'true');
    closeBtn.setAttribute('aria-label', 'Close picture studio');
    head.appendChild(title);
    head.appendChild(closeBtn);
    dialog.appendChild(head);

    var tabs = el('div', 'row');
    tabs.setAttribute('role', 'tablist');
    tabs.setAttribute('aria-label', 'Picture studio mode');
    tabs.style.display = 'flex';
    tabs.style.gap = '0.45rem';
    tabs.style.marginTop = '0.75rem';
    var drawTab = el('button', 'btn btn-small', 'Draw');
    drawTab.type = 'button';
    drawTab.id = 'ws-sketch-tab-draw';
    drawTab.setAttribute('role', 'tab');
    drawTab.setAttribute('aria-selected', 'true');
    drawTab.setAttribute('aria-controls', 'ws-sketch-panel-draw');
    drawTab.setAttribute('data-sketch-tab', 'draw');
    var cropTab = el('button', 'btn btn-small', 'Crop / Frame');
    cropTab.type = 'button';
    cropTab.id = 'ws-sketch-tab-crop';
    cropTab.setAttribute('role', 'tab');
    cropTab.setAttribute('aria-selected', 'false');
    cropTab.setAttribute('aria-controls', 'ws-sketch-panel-crop');
    cropTab.setAttribute('data-sketch-tab', 'crop');
    tabs.appendChild(drawTab);
    tabs.appendChild(cropTab);
    dialog.appendChild(tabs);

    var statusEl = el('p', 'hint', '');
    statusEl.setAttribute('role', 'status');
    statusEl.setAttribute('data-sketch-status', 'true');
    statusEl.style.marginTop = '0.5rem';
    statusEl.style.minHeight = '1.25rem';
    dialog.appendChild(statusEl);

    // Draw tab panel
    var drawPanel = el('div', '');
    drawPanel.id = 'ws-sketch-panel-draw';
    drawPanel.setAttribute('role', 'tabpanel');
    drawPanel.setAttribute('aria-labelledby', 'ws-sketch-tab-draw');
    drawPanel.setAttribute('data-sketch-panel', 'draw');

    var drawCanvas = doc.createElement('canvas');
    drawCanvas.width = 360;
    drawCanvas.height = 360;
    drawCanvas.setAttribute('data-sketch-canvas', 'draw');
    drawCanvas.setAttribute('role', 'img');
    drawCanvas.setAttribute('aria-label', 'Drawing canvas for ' + word);
    drawCanvas.style.display = 'block';
    drawCanvas.style.width = '100%';
    drawCanvas.style.maxWidth = '360px';
    drawCanvas.style.aspectRatio = '1 / 1';
    drawCanvas.style.margin = '0.5rem auto';
    drawCanvas.style.backgroundColor = '#ffffff';
    drawCanvas.style.border = '2px solid #0f172a';
    drawCanvas.style.borderRadius = '8px';
    drawCanvas.style.touchAction = 'none';
    drawCanvas.style.cursor = 'crosshair';
    drawPanel.appendChild(drawCanvas);

    var strokes = [], activeStroke = null;
    var activeColor = SKETCH_SWATCHES[0].hex, activeSize = 8, activeTool = 'pen';
    var getCtx = function (c) {
      try { return c && typeof c.getContext === 'function' ? c.getContext('2d') : null; } catch (_) { return null; }
    };
    var paintStroke = function (ctx, s) {
      if (!ctx || !s || !s.points || !s.points.length) return;
      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = s.tool === 'eraser' ? '#ffffff' : s.color;
      ctx.fillStyle = s.tool === 'eraser' ? '#ffffff' : s.color;
      ctx.lineWidth = s.tool === 'eraser' ? Math.max(s.size * 1.8, 12) : s.size;
      if (s.points.length === 1) {
        ctx.beginPath();
        ctx.arc(s.points[0].x, s.points[0].y, ctx.lineWidth / 2, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.moveTo(s.points[0].x, s.points[0].y);
        for (var i = 1; i < s.points.length; i++) ctx.lineTo(s.points[i].x, s.points[i].y);
        ctx.stroke();
      }
      ctx.restore();
    };
    var redrawCanvas = function () {
      var ctx = getCtx(drawCanvas);
      if (ctx) {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, 360, 360);
        for (var i = 0; i < strokes.length; i++) paintStroke(ctx, strokes[i]);
        if (activeStroke) paintStroke(ctx, activeStroke);
      }
      undoBtn.disabled = strokes.length === 0;
      undoBtn.setAttribute('data-stroke-count', String(strokes.length));
      drawCanvas.setAttribute('data-stroke-count', String(strokes.length));
    };
    var canvasPoint = function (canvas, ev) {
      var rect = canvas.getBoundingClientRect ? canvas.getBoundingClientRect() : { left: 0, top: 0, width: 360, height: 360 };
      var rw = rect.width > 0 ? rect.width : 360;
      var rh = rect.height > 0 ? rect.height : 360;
      var cx = typeof ev.clientX === 'number' ? ev.clientX : 0;
      var cy = typeof ev.clientY === 'number' ? ev.clientY : 0;
      return {
        x: Math.max(0, Math.min(360, ((cx - (rect.left || 0)) / rw) * 360)),
        y: Math.max(0, Math.min(360, ((cy - (rect.top || 0)) / rh) * 360))
      };
    };
    var drawInputKind = '';
    var lastDrawPtrAt = 0;
    var beginDraw = function (ev) {
      var isPtr = !!(ev && /^pointer/.test(String(ev.type || '')));
      var now = Date.now();
      if (isPtr) {
        lastDrawPtrAt = now;
        if (activeStroke) return;
        drawInputKind = 'pointer';
        if (typeof drawCanvas.setPointerCapture === 'function' && ev.pointerId != null) {
          try { drawCanvas.setPointerCapture(ev.pointerId); } catch (_) {}
        }
      } else {
        if (activeStroke || (now - lastDrawPtrAt) < 600) return;
        drawInputKind = 'mouse';
      }
      if (ev && typeof ev.preventDefault === 'function' && isPtr) ev.preventDefault();
      activeStroke = { tool: activeTool, color: activeColor, size: activeSize, points: [canvasPoint(drawCanvas, ev)] };
      redrawCanvas();
    };
    var moveDraw = function (ev) {
      if (!activeStroke) return;
      var isPtr = !!(ev && /^pointer/.test(String(ev.type || '')));
      if (isPtr && drawInputKind !== 'pointer') return;
      if (!isPtr && drawInputKind !== 'mouse') return;
      if (isPtr) lastDrawPtrAt = Date.now();
      activeStroke.points.push(canvasPoint(drawCanvas, ev));
      redrawCanvas();
    };
    var endDraw = function (ev) {
      if (!activeStroke) return;
      var isPtr = !!(ev && /^pointer/.test(String(ev.type || '')));
      if (isPtr) lastDrawPtrAt = Date.now();
      if (isPtr && drawInputKind && drawInputKind !== 'pointer') return;
      if (!isPtr && drawInputKind && drawInputKind !== 'mouse') return;
      strokes.push(activeStroke);
      activeStroke = null;
      drawInputKind = '';
      redrawCanvas();
    };
    drawCanvas.addEventListener('pointerdown', beginDraw);
    drawCanvas.addEventListener('pointermove', moveDraw);
    drawCanvas.addEventListener('pointerup', endDraw);
    drawCanvas.addEventListener('pointercancel', endDraw);
    drawCanvas.addEventListener('mousedown', beginDraw);
    drawCanvas.addEventListener('mousemove', moveDraw);
    drawCanvas.addEventListener('mouseup', endDraw);

    var toolRow = el('div', 'row');
    toolRow.style.display = 'flex';
    toolRow.style.flexWrap = 'wrap';
    toolRow.style.gap = '0.4rem';
    toolRow.style.marginTop = '0.5rem';
    toolRow.style.alignItems = 'center';

    var swatchBtns = [];
    var eraserBtn = el('button', 'btn btn-small', 'Eraser');
    eraserBtn.type = 'button';
    eraserBtn.setAttribute('data-sketch-eraser', 'true');
    eraserBtn.setAttribute('aria-pressed', 'false');

    var syncToolButtons = function () {
      swatchBtns.forEach(function (sb) {
        var on = activeTool === 'pen' && sb.getAttribute('data-sketch-color') === activeColor;
        sb.setAttribute('aria-pressed', on ? 'true' : 'false');
        sb.style.outline = on ? '3px solid var(--accent, #3730a3)' : '';
      });
      eraserBtn.setAttribute('aria-pressed', activeTool === 'eraser' ? 'true' : 'false');
    };
    SKETCH_SWATCHES.forEach(function (sw) {
      var b = el('button', 'btn btn-small', sw.name);
      b.type = 'button';
      b.setAttribute('data-sketch-color', sw.hex);
      b.setAttribute('aria-label', 'Ink color ' + sw.name);
      b.style.borderLeftWidth = '8px';
      b.style.borderLeftStyle = 'solid';
      b.style.borderLeftColor = sw.hex;
      b.addEventListener('click', function () {
        activeColor = sw.hex;
        activeTool = 'pen';
        syncToolButtons();
        statusEl.textContent = 'Ink color: ' + sw.name + '.';
      });
      swatchBtns.push(b);
      toolRow.appendChild(b);
    });
    eraserBtn.addEventListener('click', function () {
      activeTool = 'eraser';
      syncToolButtons();
      statusEl.textContent = 'Eraser selected.';
    });
    toolRow.appendChild(eraserBtn);
    drawPanel.appendChild(toolRow);

    var brushRow = el('div', 'row');
    brushRow.style.display = 'flex';
    brushRow.style.flexWrap = 'wrap';
    brushRow.style.gap = '0.4rem';
    brushRow.style.marginTop = '0.45rem';
    brushRow.style.alignItems = 'center';
    var brushBtns = [];
    var syncBrushButtons = function () {
      brushBtns.forEach(function (bb) {
        var on = Number(bb.getAttribute('data-sketch-size')) === activeSize;
        bb.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
    };
    SKETCH_BRUSHES.forEach(function (br) {
      var b = el('button', 'btn btn-small', br.name);
      b.type = 'button';
      b.setAttribute('data-sketch-size', String(br.size));
      b.setAttribute('aria-label', 'Brush size ' + br.name);
      b.addEventListener('click', function () {
        activeSize = br.size;
        syncBrushButtons();
        statusEl.textContent = 'Brush size: ' + br.name + '.';
      });
      brushBtns.push(b);
      brushRow.appendChild(b);
    });
    var undoBtn = el('button', 'btn btn-small', 'Undo');
    undoBtn.type = 'button';
    undoBtn.setAttribute('data-sketch-undo', 'true');
    undoBtn.disabled = true;
    undoBtn.addEventListener('click', function () {
      if (!strokes.length) return;
      strokes.pop();
      redrawCanvas();
      statusEl.textContent = 'Undid last stroke.';
    });
    var clearBtn = el('button', 'btn btn-small', 'Clear');
    clearBtn.type = 'button';
    clearBtn.setAttribute('data-sketch-clear', 'true');
    clearBtn.addEventListener('click', function () {
      strokes = [];
      activeStroke = null;
      redrawCanvas();
      statusEl.textContent = 'Canvas cleared.';
    });
    brushRow.appendChild(undoBtn);
    brushRow.appendChild(clearBtn);
    drawPanel.appendChild(brushRow);

    var drawActions = el('div', 'row');
    drawActions.style.display = 'flex';
    drawActions.style.justifyContent = 'flex-end';
    drawActions.style.gap = '0.5rem';
    drawActions.style.marginTop = '0.75rem';
    var saveDrawBtn = el('button', 'btn btn-primary btn-small', 'Save picture');
    saveDrawBtn.type = 'button';
    saveDrawBtn.setAttribute('data-sketch-save-draw', 'true');
    saveDrawBtn.addEventListener('click', function () {
      var uri = exportSketchCanvasPng(drawCanvas);
      saveWordCustomPicture(word, uri, 'Saved drawing for ' + word + '.').then(function (res) {
        if (res && res.storageFailed) {
          statusEl.textContent = 'Added to this packet, but browser storage could not save it for later visits.';
        }
        closeModal(true);
      });
    });
    drawActions.appendChild(saveDrawBtn);
    drawPanel.appendChild(drawActions);
    dialog.appendChild(drawPanel);

    // Crop / Frame tab panel
    var cropPanel = el('div', '');
    cropPanel.id = 'ws-sketch-panel-crop';
    cropPanel.setAttribute('role', 'tabpanel');
    cropPanel.setAttribute('aria-labelledby', 'ws-sketch-tab-crop');
    cropPanel.setAttribute('data-sketch-panel', 'crop');
    cropPanel.hidden = true;

    var cropCanvas = doc.createElement('canvas');
    cropCanvas.width = 360;
    cropCanvas.height = 360;
    cropCanvas.setAttribute('data-sketch-canvas', 'crop');
    cropCanvas.setAttribute('role', 'img');
    cropCanvas.setAttribute('aria-label', 'Crop preview canvas for ' + word);
    cropCanvas.style.display = 'block';
    cropCanvas.style.width = '100%';
    cropCanvas.style.maxWidth = '360px';
    cropCanvas.style.aspectRatio = '1 / 1';
    cropCanvas.style.margin = '0.5rem auto';
    cropCanvas.style.backgroundColor = '#ffffff';
    cropCanvas.style.border = '2px solid #0f172a';
    cropCanvas.style.borderRadius = '8px';
    cropCanvas.style.touchAction = 'none';
    cropCanvas.style.cursor = 'grab';
    cropPanel.appendChild(cropCanvas);

    var cropImg = null, cropLoaded = false, cropZoom = 1, cropPanX = 0, cropPanY = 0, cropDrag = null;
    var cropFile = doc.createElement('input');
    cropFile.type = 'file';
    cropFile.accept = 'image/png,image/jpeg,image/gif,image/webp,image/svg+xml';
    cropFile.hidden = true;
    cropFile.setAttribute('data-sketch-crop-file', 'true');
    cropFile.setAttribute('aria-label', 'Choose an image to crop for ' + word);
    var cropPickRow = el('div', 'row');
    cropPickRow.style.display = 'flex';
    cropPickRow.style.flexWrap = 'wrap';
    cropPickRow.style.gap = '0.45rem';
    cropPickRow.style.alignItems = 'center';
    var cropPickBtn = el('button', 'btn btn-small', 'Choose image file');
    cropPickBtn.type = 'button';
    cropPickBtn.setAttribute('data-sketch-crop-pick', 'true');
    cropPickBtn.addEventListener('click', function () { cropFile.value = ''; cropFile.click(); });
    var cropResetBtn = el('button', 'btn btn-small', 'Reset frame');
    cropResetBtn.type = 'button';
    cropResetBtn.setAttribute('data-sketch-crop-reset', 'true');
    cropPickRow.appendChild(cropPickBtn);
    cropPickRow.appendChild(cropResetBtn);
    cropPickRow.appendChild(cropFile);
    cropPanel.appendChild(cropPickRow);

    var makeRange = function (id, labelText, min, max, stepVal, initVal, attr) {
      var wrap = el('div', 'field');
      wrap.style.marginTop = '0.45rem';
      var lbl = el('label', '', labelText + ' ');
      lbl.htmlFor = id;
      var readout = el('span', 'hint', '');
      lbl.appendChild(readout);
      var inp = doc.createElement('input');
      inp.type = 'range';
      inp.id = id;
      inp.min = String(min);
      inp.max = String(max);
      inp.step = String(stepVal);
      inp.value = String(initVal);
      inp.setAttribute(attr, 'true');
      inp.style.width = '100%';
      wrap.appendChild(lbl);
      wrap.appendChild(inp);
      return { wrap: wrap, input: inp, readout: readout };
    };
    var zoomCtl = makeRange('ws-sketch-zoom', 'Zoom', 1, 3, 0.05, 1, 'data-sketch-zoom');
    var panXCtl = makeRange('ws-sketch-pan-x', 'Pan X', -100, 100, 1, 0, 'data-sketch-pan-x');
    var panYCtl = makeRange('ws-sketch-pan-y', 'Pan Y', -100, 100, 1, 0, 'data-sketch-pan-y');
    cropPanel.appendChild(zoomCtl.wrap);
    cropPanel.appendChild(panXCtl.wrap);
    cropPanel.appendChild(panYCtl.wrap);

    var renderCropCanvas = function () {
      zoomCtl.readout.textContent = cropZoom.toFixed(1) + '\u00d7';
      panXCtl.readout.textContent = String(Math.round(cropPanX));
      panYCtl.readout.textContent = String(Math.round(cropPanY));
      cropCanvas.setAttribute('data-zoom', cropZoom.toFixed(2));
      cropCanvas.setAttribute('data-pan-x', String(Math.round(cropPanX)));
      cropCanvas.setAttribute('data-pan-y', String(Math.round(cropPanY)));
      var ctx = getCtx(cropCanvas);
      if (!ctx) return;
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, 360, 360);
      if (cropImg && (cropImg.naturalWidth || cropImg.width) > 0 && (cropImg.naturalHeight || cropImg.height) > 0) {
        var iw = cropImg.naturalWidth || cropImg.width;
        var ih = cropImg.naturalHeight || cropImg.height;
        var baseScale = Math.min(360 / iw, 360 / ih);
        var dw = iw * baseScale * cropZoom;
        var dh = ih * baseScale * cropZoom;
        var dx = (360 - dw) / 2 + (cropPanX / 100) * 180;
        var dy = (360 - dh) / 2 + (cropPanY / 100) * 180;
        ctx.drawImage(cropImg, dx, dy, dw, dh);
      }
    };
    var loadCropUri = function (uri) {
      if (!uri || String(uri).slice(0, 11).toLowerCase() !== 'data:image/') return;
      cropLoaded = true;
      cropCanvas.setAttribute('data-crop-loaded', 'true');
      if (typeof window.Image === 'function') {
        var img = new window.Image();
        img.onload = function () { cropImg = img; renderCropCanvas(); };
        img.src = uri;
      }
      renderCropCanvas();
      statusEl.textContent = 'Image ready to frame and crop.';
    };
    cropFile.addEventListener('change', function () {
      var file = this.files && this.files[0];
      if (!file) return;
      if (typeof FileReader !== 'function') {
        statusEl.textContent = 'This browser cannot read local image files.';
        return;
      }
      var reader = new FileReader();
      reader.onload = function () { loadCropUri(String(reader.result || '')); };
      reader.onerror = function () { statusEl.textContent = 'Could not read that image file.'; };
      reader.readAsDataURL(file);
    });
    zoomCtl.input.addEventListener('input', function () {
      cropZoom = Math.max(1, Math.min(3, Number(this.value) || 1));
      renderCropCanvas();
    });
    panXCtl.input.addEventListener('input', function () {
      cropPanX = Math.max(-100, Math.min(100, Number(this.value) || 0));
      renderCropCanvas();
    });
    panYCtl.input.addEventListener('input', function () {
      cropPanY = Math.max(-100, Math.min(100, Number(this.value) || 0));
      renderCropCanvas();
    });
    cropResetBtn.addEventListener('click', function () {
      cropZoom = 1; cropPanX = 0; cropPanY = 0;
      zoomCtl.input.value = '1';
      panXCtl.input.value = '0';
      panYCtl.input.value = '0';
      renderCropCanvas();
      statusEl.textContent = 'Frame reset.';
    });
    var cropInputKind = '';
    var lastCropPtrAt = 0;
    var beginCropDrag = function (ev) {
      var isPtr = !!(ev && /^pointer/.test(String(ev.type || '')));
      var now = Date.now();
      if (isPtr) {
        lastCropPtrAt = now;
        if (cropDrag) return;
        cropInputKind = 'pointer';
        if (typeof cropCanvas.setPointerCapture === 'function' && ev.pointerId != null) {
          try { cropCanvas.setPointerCapture(ev.pointerId); } catch (_) {}
        }
      } else {
        if (cropDrag || (now - lastCropPtrAt) < 600) return;
        cropInputKind = 'mouse';
      }
      if (ev && typeof ev.preventDefault === 'function' && isPtr) ev.preventDefault();
      cropDrag = { x: typeof ev.clientX === 'number' ? ev.clientX : 0, y: typeof ev.clientY === 'number' ? ev.clientY : 0, px: cropPanX, py: cropPanY };
    };
    var moveCropDrag = function (ev) {
      if (!cropDrag) return;
      var isPtr = !!(ev && /^pointer/.test(String(ev.type || '')));
      if (isPtr && cropInputKind !== 'pointer') return;
      if (!isPtr && cropInputKind !== 'mouse') return;
      if (isPtr) lastCropPtrAt = Date.now();
      var cx = typeof ev.clientX === 'number' ? ev.clientX : cropDrag.x;
      var cy = typeof ev.clientY === 'number' ? ev.clientY : cropDrag.y;
      cropPanX = Math.max(-100, Math.min(100, Math.round(cropDrag.px + (cx - cropDrag.x) * 0.5)));
      cropPanY = Math.max(-100, Math.min(100, Math.round(cropDrag.py + (cy - cropDrag.y) * 0.5)));
      panXCtl.input.value = String(cropPanX);
      panYCtl.input.value = String(cropPanY);
      renderCropCanvas();
    };
    var endCropDrag = function (ev) {
      if (!cropDrag) return;
      var isPtr = !!(ev && /^pointer/.test(String(ev.type || '')));
      if (isPtr) lastCropPtrAt = Date.now();
      if (isPtr && cropInputKind && cropInputKind !== 'pointer') return;
      if (!isPtr && cropInputKind && cropInputKind !== 'mouse') return;
      cropDrag = null;
      cropInputKind = '';
    };
    cropCanvas.addEventListener('pointerdown', beginCropDrag);
    cropCanvas.addEventListener('pointermove', moveCropDrag);
    cropCanvas.addEventListener('pointerup', endCropDrag);
    cropCanvas.addEventListener('pointercancel', endCropDrag);
    cropCanvas.addEventListener('mousedown', beginCropDrag);
    cropCanvas.addEventListener('mousemove', moveCropDrag);
    cropCanvas.addEventListener('mouseup', endCropDrag);
    var onWinRelease = function (ev) { endDraw(ev); endCropDrag(ev); };
    if (typeof window.addEventListener === 'function') {
      window.addEventListener('pointerup', onWinRelease);
      window.addEventListener('pointercancel', onWinRelease);
      window.addEventListener('mouseup', onWinRelease);
    }

    var cropActions = el('div', 'row');
    cropActions.style.display = 'flex';
    cropActions.style.justifyContent = 'flex-end';
    cropActions.style.gap = '0.5rem';
    cropActions.style.marginTop = '0.75rem';
    var saveCropBtn = el('button', 'btn btn-primary btn-small', 'Save cropped square');
    saveCropBtn.type = 'button';
    saveCropBtn.setAttribute('data-sketch-save-crop', 'true');
    saveCropBtn.addEventListener('click', function () {
      if (!cropLoaded) {
        statusEl.textContent = 'Choose an image first to crop and save.';
        return;
      }
      renderCropCanvas();
      var uri = exportSketchCanvasPng(cropCanvas);
      saveWordCustomPicture(word, uri, 'Saved cropped picture for ' + word + '.').then(function (res) {
        if (res && res.storageFailed) {
          statusEl.textContent = 'Added to this packet, but browser storage could not save it for later visits.';
        }
        closeModal(true);
      });
    });
    cropActions.appendChild(saveCropBtn);
    cropPanel.appendChild(cropActions);
    dialog.appendChild(cropPanel);

    var selectTab = function (which) {
      var isDraw = which !== 'crop';
      drawTab.setAttribute('aria-selected', isDraw ? 'true' : 'false');
      cropTab.setAttribute('aria-selected', isDraw ? 'false' : 'true');
      drawPanel.hidden = !isDraw;
      cropPanel.hidden = isDraw;
      if (!isDraw) renderCropCanvas();
    };
    drawTab.addEventListener('click', function () { selectTab('draw'); });
    cropTab.addEventListener('click', function () { selectTab('crop'); });

    var onKeyDown = function (ev) {
      if (ev.isComposing || ev.keyCode === 229) return;
      if (ev.key === 'Escape') {
        if (ev.repeat) return;
        ev.preventDefault();
        closeModal(true);
        return;
      }
      if (ev.key === 'Tab') {
        var focusable = Array.prototype.filter.call(dialog.querySelectorAll('button:not([disabled]), input:not([hidden]):not([disabled]), [tabindex="0"]'), function (n) {
          return !n.closest('[hidden]');
        });
        if (!focusable.length) return;
        var first = focusable[0], last = focusable[focusable.length - 1];
        if (ev.shiftKey && doc.activeElement === first) { ev.preventDefault(); last.focus(); }
        else if (!ev.shiftKey && doc.activeElement === last) { ev.preventDefault(); first.focus(); }
      }
    };
    var closeModal = function (restoreFocus) {
      doc.removeEventListener('keydown', onKeyDown);
      if (typeof window.removeEventListener === 'function') {
        window.removeEventListener('pointerup', onWinRelease);
        window.removeEventListener('pointercancel', onWinRelease);
        window.removeEventListener('mouseup', onWinRelease);
      }
      if (backdrop.parentNode) backdrop.parentNode.removeChild(backdrop);
      if (wsActiveSketchClose === closeModal) wsActiveSketchClose = null;
      if (restoreFocus && returnFocus && typeof returnFocus.focus === 'function' && doc.body && doc.body.contains(returnFocus)) {
        returnFocus.focus();
      }
    };
    wsActiveSketchClose = closeModal;
    closeBtn.addEventListener('click', function () { closeModal(true); });
    backdrop.addEventListener('click', function (ev) { if (ev.target === backdrop) closeModal(true); });
    doc.addEventListener('keydown', onKeyDown);

    backdrop.appendChild(dialog);
    if (doc.body) doc.body.appendChild(backdrop);
    syncToolButtons();
    syncBrushButtons();
    redrawCanvas();
    if (initialDataUri) loadCropUri(initialDataUri);
    else renderCropCanvas();
    title.focus();
  }
  function drawPictureRows(words) {
    var host = $('ws-pic-rows');
    if (!host) return;
    host.textContent = '';
    var list = Array.isArray(words) ? words : fileWords();
    list.forEach(function (word) {
      var row = el('div', 'ws-ie-item');
      row.setAttribute('data-pic-row', word);
      var main = el('div', 'ws-ie-item-main');
      main.appendChild(el('span', 'ws-ie-target', word));
      var warn = makeHomographBadge(word);
      if (warn) main.appendChild(warn);
      var isOff = noPicture(word);
      var isOwn = ownPicture(word);
      var hasAuto = !isOff && !isOwn && indexHasPicture(word);
      var status = isOwn ? 'Your picture is set.'
        : isOff ? 'Picture removed.'
        : hasAuto ? 'Picture from picture set.'
        : 'No picture yet.';
      main.appendChild(el('span', 'ws-ie-preview', status));

      var uploadBtn = el('button', 'btn btn-small', isOwn ? 'Change' : 'Upload');
      uploadBtn.type = 'button';
      uploadBtn.setAttribute('data-pic-upload', word);
      uploadBtn.setAttribute('aria-label', (isOwn ? 'Change picture for ' : 'Upload picture for ') + word);
      uploadBtn.addEventListener('click', function () { triggerWordPictureUpload(word); });
      main.appendChild(uploadBtn);

      main.appendChild(makeSketchButton(word));

      if (isOwn) {
        var rmOwn = el('button', 'btn btn-small', 'Remove');
        rmOwn.type = 'button';
        rmOwn.setAttribute('data-pic-remove', word);
        rmOwn.setAttribute('aria-label', 'Remove your picture for ' + word);
        rmOwn.addEventListener('click', function () { removeWordPicture(word); });
        main.appendChild(rmOwn);
      } else if (hasAuto) {
        var delBtn = el('button', 'btn btn-small', 'Remove');
        delBtn.type = 'button';
        delBtn.setAttribute('data-pic-delete', word);
        delBtn.setAttribute('aria-label', 'Remove picture for ' + word);
        delBtn.addEventListener('click', function () { removeWordPicture(word); });
        main.appendChild(delBtn);
      } else if (isOff) {
        var resBtn = el('button', 'btn btn-small', 'Restore');
        resBtn.type = 'button';
        resBtn.setAttribute('data-pic-restore', word);
        resBtn.setAttribute('aria-label', 'Restore picture for ' + word);
        resBtn.addEventListener('click', function () { restoreWordPicture(word); });
        main.appendChild(resBtn);
      }
      row.appendChild(main);
      host.appendChild(row);
    });
  }
  // Whether the file being made gets pictures: the box is checked and the drawings are here. The drawings
  // are fetched whenever any word of the file may resolve via symbols, extended reading symbols, or the matcher.
  function picturesFor(run, words) {
    var box = $('f-pictures');
    if (!box || !box.checked) return Promise.resolve(false);
    var ext = getReadingSymbolsExt();
    var symReady = !symbols || symbols.ready();
    var extReady = !ext || typeof ext.ready !== 'function' || ext.ready();
    var needsShards = (!!symbols || !!ext) && ((!!state && state.activities.indexOf('decoding') >= 0 && words.length < 4) || words.some(function (word) {
      if (noPicture(word) || ownPicture(word)) return false;
      if (symbols && symbols.has(word)) return true;
      if (ext && ext.has(word) && !extIsLoose(ext, word)) return true;
      var probed = matcherProbe(word);
      return !!(probed && probed.set !== 'diagram' && probed.matchType !== 'diagram');
    }));
    var hasAnyPicture = needsShards || words.some(function (word) {
      return !noPicture(word) && (ownPicture(word) || !!matcherProbe(word));
    });
    if (!needsShards) return Promise.resolve(hasAnyPicture);
    if (symReady && extReady && getMatcher()) return Promise.resolve(true);
    if ((!symReady || !extReady) && symbols && run === buildRun) making('Getting the pictures, about ' + megabytes(symbols.bytes) + ' MB.', null);
    var loading = loadPictures().then(function (ready) { return !!ready; }, function () { return false; });
    drawPictures();
    return loading.then(function (ready) {
      if (!ready) {
        picturesChoice = 'off';
        picturesNote = 'The pictures could not be downloaded, so this file has none. Check the box to try again.';
      }
      drawPictures();
      if (!ready && step === 3) drawLengths();
      if (run === buildRun) making('Putting the file together.', null);
      return ready;
    });
  }

  function autoTitle() {
    var what = 'mixed words';
    var shapes = activeShapes(), stages = activeStages();
    if (state.mode === 'own') what = 'my words';
    else if (state.hand) what = 'chosen words';
    else if (state.sound) what = soundName(state.sound).replace(/ \(.*\)$/, '') + ' words';
    else if (shapes.length >= 2) what = shapes.length === 2 ? shapes[0] + ' and ' + shapes[1] + ' words' : 'mixed patterns (' + shapes.length + ')';
    else if (shapes.length === 1) what = shapes[0] + ' words';
    else if (stages.length >= 2) what = 'mixed levels';
    else if (stages.length === 1 && stages[0] === state.stage) what = STAGE_PRACTICE[state.stage] || (levelRow(state.stage) ? stageName(state.stage).toLowerCase() : 'mixed words');
    else if (stages.length === 1) what = STAGE_PRACTICE[stages[0]] || (levelRow(stages[0]) ? stageName(stages[0]).toLowerCase() : 'mixed words');
    return 'Phonics practice: ' + what + ', version ' + state.version;
  }
  // What a stage practices, for the file title a student sees (2026-11-18: no grade or year in it, to avoid stigma).
  // The teacher sees the grade under "Grade for each level". Examples are taken from each stage's own description.
  var STAGE_PRACTICE = {
    'K early': 'short-vowel words (cat, sun, hop)', 'K late': 'short words with long vowels (he, go, hi)',
    'G1 early': 'words with sh, ch, th and blends (ship, chin, thin)', 'G1 late': 'final e, vowel teams and r-controlled vowels (make, rain, bird)',
    'G2': 'more vowel teams, diphthongs and spellings (out, coin, night)', 'G3+': 'longer words (station, vision, picture)',
    'Reception': 'letter sounds and first digraphs (cat, ship)', 'Year 1': 'final e, vowel teams and r-controlled vowels (make, rain, car)',
    'Year 2': 'soft c and g, kn, wr and -tion (city, knee, station)'
  };
  // A title that ends with the version (", version B", as the page's own titles do) follows the version chosen.
  var TITLE_VERSION = /, version [ABC]$/;
  function titleNow() {
    var typed = state.titleEdited ? String(state.title || '').trim() : '';
    return typed ? typed.replace(TITLE_VERSION, ', version ' + state.version) : autoTitle();
  }
  // The file's name: its title, then the student's code name when it has one (Practice__BlueHeron7.html).
  function fileName(title, learner, ending) {
    var stem = String(title).replace(/[^A-Za-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60);
    var code = String(learner || '').replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-+|-+$/g, '').slice(0, 40);
    return (stem || 'practice') + (code ? '__' + code : '') + (ending || '.html');
  }
  function codeNameNow() { return typeof builder.codeName === 'function' ? builder.codeName(state.learner) : ''; }
  // The estimates are the builder's own rule: one question for each word in each activity (at most 40 in one
  // activity), and the app's half a minute a question. A word that cannot be used in an activity makes it a little less.
  // per: with different words in each activity, the words each activity has (picked words); none: the words are shared out.
  function estimate(words, acts, per) {
    var questions = !splitting() ? words * acts : per ? per * acts : Math.ceil(words / acts) * acts;
    return count(words, 'word') + ', about ' + count(questions, 'question') + ', about ' + count(Math.ceil(questions / 2), 'minute') + '.';
  }
  function drawLengths() {
    var all = chosenWords().length, acts = Math.max(1, state.activities.length), before = -1, beforeName = '';
    // Words chosen by hand: the file has all of them, and the lengths wait until the page picks again.
    var hand = state.mode === 'pick' && state.hand;
    show('length-hand', hand);
    show('length-radios', !hand);
    placeCount();
    var questions = splitting() ? Math.ceil(all / acts) * acts : all * acts;
    setText('length-hand', hand ? 'You chose ' + count(all, 'word') + ' yourself, so the file has all of them: about ' + count(questions, 'question') + ', about ' + count(Math.ceil(questions / 2), 'minute')
      + '. To set a length instead, go back to step 2 and press Pick for me again.' : '');
    PRESETS.forEach(function (length) {
      var words = Math.min(all, fileCount(length));
      var text = estimate(words, acts, state.mode === 'pick' ? wordsFor(length) : 0);
      if (words === before) text += ' The same as ' + beforeName + ': you have ' + count(all, 'word') + '.';
      var node = doc.querySelector('[data-length="' + length + '"]');
      if (node) node.textContent = text;
      before = words;
      beforeName = LENGTH_NAMES[length];
    });
    var custom = doc.querySelector('[data-length="custom"]'), want = fileCount('custom');
    if (custom) custom.textContent = state.length !== 'custom' ? 'Choose the number of words' + (splitting() ? ' for each activity' : '') + ', up to ' + MAX_WORDS + '.'
      : estimate(Math.min(all, want), acts, state.mode === 'pick' ? wordsFor('custom') : 0) + (all < want ? ' You have ' + count(all, 'word') + '.' : '');
    syncRadios('length', state.length);
    drawMore3(hand, Math.min(all, fileCount(state.length)));
    if (!state.titleEdited) $('f-title').value = autoTitle();
    else if (doc.activeElement !== $('f-title') && $('f-title').value !== titleNow()) $('f-title').value = state.title = titleNow();
    syncCodeName();
    var dirBox = $('f-directions-once');
    if (dirBox) { dirBox.checked = !!state.directionsOnce; dirBox.parentNode.classList.toggle('is-on', dirBox.checked); }
    var againBox = $('f-repeat-missed');
    if (againBox) { againBox.checked = !!state.repeatMissed; againBox.parentNode.classList.toggle('is-on', againBox.checked); }
    if (typeof syncExtraOptionsUi === 'function') syncExtraOptionsUi();
  }
  // "More options" of step 3: the length, pictures, directions once and a code name. Its top line says what they are
  // now; it opens by itself when one of them is not the usual.
  function drawMore3(hand, words) {
    if (!$('more-3-now')) return;
    var now = [hand ? 'your ' + count(words, 'word') : LENGTH_NAMES[state.length] + ': ' + count(words, 'word')];
    now.push($('f-pictures') && $('f-pictures').checked ? 'pictures' : 'no pictures');
    if (state.directionsOnce) now.push('directions once');
    if (state.repeatMissed) now.push('missed questions once more');
    // 2026-12-07: "Do not show the score" (not offered with Check, which shows none).
    var noScore = !!state.hideEndScore && state.helpMode !== 'check';
    if (noScore) now.push('no score at the end');
    if (state.fewerWords === false) now.push('all the words on screen');
    if (state.questionOrder && state.activities.length >= 2) now.push('your own question order');
    setText('more-3-now', now.join(', '));
    openMore('more-3', (!hand && state.length !== 'regular') || !!state.directionsOnce || !!state.repeatMissed || (!!state.questionOrder && state.activities.length >= 2));
    openMore('more-3', noScore || state.fewerWords === false);
  }
  // Step 3's unified code-name field: 1 name personalizes the single file above via builder.withCodeName synchronously;
  // 2 to 40 lines prepare a 1-click .zip download.
  function syncCodeName() {
    var field = $('f-batch-names');
    if (!field) return;
    if (state.learner && !field.value.trim()) field.value = state.learner;
    if (state.learner && $('batch') && !$('batch').open) $('batch').open = true;
  }
  function patchSingleCodeName(name) {
    state.learner = name || '';
    if (!built || !built.baseHtml || typeof builder.withCodeName !== 'function') return;
    var clean = codeNameNow();
    var nextHtml = builder.withCodeName(built.baseHtml, clean);
    if (nextHtml === built.html && built.name === fileName(built.title, clean)) return;
    var blob = new Blob([nextHtml], { type: 'text/html' });
    if (fileUrl) { try { URL.revokeObjectURL(fileUrl); } catch (_) {} fileUrl = ''; }
    try { fileUrl = URL.createObjectURL(blob); } catch (_) { fileUrl = ''; }
    built.html = nextHtml;
    built.name = fileName(built.title, clean);
    built.bytes = blob.size;
    setText('summary-facts', count(built.total, 'question') + '. About ' + count(Math.ceil(built.total / 2), 'minute') + '. ' + fileSize(built.bytes) + '.');
    setText('size-warn', built.bytes >= LARGE_FILE_BYTES ? LARGE_FILE_SAID : '');
    show('size-warn', built.bytes >= LARGE_FILE_BYTES);
    if (fileUrl) {
      $('try').setAttribute('href', TRY_PAGE + '#' + fileUrl);
      if (previewSession) previewSession.update({ url: fileUrl, html: built.html });
    }
  }
  // Custom's number: a whole number from 1 to MAX_WORDS. Above it, the file uses MAX_WORDS and the line says so.
  function countTyped(field) {
    var raw = String(field.value || '').trim(), n = Number(raw);
    if (!/^\d+$/.test(raw) || n < 1) { setText('count-said', 'Type a whole number from 1 to ' + MAX_WORDS + '.'); return; }
    setText('count-said', n > MAX_WORDS ? MAX_WORDS + ' is the most, so the file uses ' + MAX_WORDS + ' words.' : '');
    state.count = Math.min(MAX_WORDS, n);
    // The box shows the number the file uses: it does not go on showing 99 beside '40 is the most'.
    if (n > MAX_WORDS) field.value = String(MAX_WORDS);
    state.length = 'custom';
    remember();
    lengthChanged(500);
  }
  // A new length may need more words from the picker (Custom above Long): it lists them first.
  function lengthChanged(delay) {
    if (state.mode === 'pick' && !state.hand) drawPick();
    drawPictures();
    drawLengths();
    drawQuick();
    makeSoon(delay);
  }

  function clearBuilt() {
    buildRun++;
    built = null;
    lastLesson = null;
    lastManifest = null;
    baseLesson = null;
    baseResult = null;
    itemEdits = { sectionOrder: [], omitted: Object.create(null), distractorEdits: Object.create(null), removedChoices: Object.create(null), addedChoices: Object.create(null) };
    if (typeof resetItemEditorUi === 'function') resetItemEditorUi();
    if (typeof drawOrder === 'function') drawOrder();
    if (fileUrl) { try { URL.revokeObjectURL(fileUrl); } catch (_) {} fileUrl = ''; }
    show('summary', false);
    show('summary-more', false);
    show('follow-ups', false);
    followUpMade = null;
    show('size-warn', false);
    show('try', false);
    show('save', false);
    show('worksheet-audio', false);
    show('download-bundle', false);
    show('open-symbol-runner', false);
    show('open-typing-practice', false);
    if (typeof syncWsPreteachLinks === 'function') syncWsPreteachLinks();
    show('after-save', false);
    show('build-problem', false);
    // The files for each student follow the same choices: a change means making them again.
    batchChanged();
  }
  function making(text, done) {
    show('making', true);
    setText('making-line', text);
    var bar = $('making-bar');
    bar.hidden = done == null;
    if (done != null) bar.value = Math.max(0, Math.min(100, Math.round(done * 100)));
  }
  function makeSoon(delay) {
    clearTimeout(buildTimer);
    clearBuilt();
    drawPictures();
    making('Putting the file together.', null);
    buildTimer = setTimeout(make, delay);
  }
  function problem(text, fixes) {
    show('making', false);
    setText('build-problem-text', text);
    show('retry', fixes === 'retry');
    show('fix-words', fixes === 'change');
    show('fix-activities', fixes === 'change');
    show('build-problem', true);
    setText('making-said', text);
    // Round 6: a press on "Use another word" put its panel away; the keyboard goes to the message's first button.
    if (typeof followUpLostFocus === 'function') followUpLostFocus();
  }
  // The clips of a file's own words go in beside the word bank, in the shape the builder already reads.
  function banksWith(banks, clips, teachClips, nonwordClips, directionClips) {
    var withWords = {};
    Object.keys(banks).forEach(function (name) { withWords[name] = banks[name]; });
    withWords.kokoroWords = {};
    Object.keys(clips).forEach(function (word) { withWords.kokoroWords[word] = clips[word]; });
    Object.keys(banks.kokoroWords).forEach(function (word) { withWords.kokoroWords[word] = banks.kokoroWords[word]; });
    if (teachClips && typeof teachClips === 'object') withWords.teach = teachClips;
    if (nonwordClips && typeof nonwordClips === 'object') withWords.nonwords = nonwordClips;
    if (directionClips && typeof directionClips === 'object') withWords.directions = directionClips;
    return withWords;
  }
  var autoQrCtrl = null;
  // What the builder is handed: the same for one file (make) and for one file per student (makeBatch).
  // plan: { words, activities, seed, title, picked }.
  function packetOptions(plan, withWords, pictures, own, learner) {
    var homeLangs = cleanHomeLanguages(state.homeLanguages);
    var helpPlanForOpts = currentHelpPlan();
    var isCheckHelp = state.helpMode === 'check' || (helpPlanForOpts && helpPlanForOpts.mode === 'check');
    var glossObj = isCheckHelp ? {} : cleanGlossaryObj(state.bilingualGlossary);
    var hasGloss = !isCheckHelp && Object.keys(glossObj).length > 0;
    var activeLoader = autoQrCtrl ? autoQrCtrl.wrapLoader(loader) : loader;
    if (state.stationMode || state.includeAttribution === false || homeLangs.length || hasGloss) {
      var baseActive = activeLoader;
      activeLoader = Object.assign({}, baseActive, {
        buildHtml: function (lessonArg, buildOptsArg) {
          var opts = Object.assign({}, buildOptsArg || {});
          if (state.stationMode) opts.stationMode = true;
          if (state.includeAttribution === false) opts.includeAttribution = false;
          if (homeLangs.length) opts.homeLanguages = homeLangs.slice();
          if (hasGloss) opts.bilingualGlossary = glossObj;
          if (window.AlloPacketStationBilingual) opts.stationBilingual = window.AlloPacketStationBilingual;
          return baseActive.buildHtml(lessonArg, opts);
        }
      });
    }
    var review = wordStartReview();
    var options = { filterWordStarts: filterStartsOn(), reviewedWordStarts: review.kept ? review.words : [],
      words: plan.words, activities: plan.activities, seed: plan.seed, title: plan.title, core: core, dictionary: dictionary, banks: withWords, loader: activeLoader,
      wordlist: wordlist, toWav: toWav, toMp3: toMp3, clipsAtOnce: 3, picked: plan.picked, pictures: pictures, symbols: pictures && symbols && symbols.ready() ? symbols : null, matcher: pictures ? getStrictMatcher() : null };
    if (own) options.own = own;
    if (learner) options.learnerLabel = learner;
    if (state.tracing !== 'both' && plan.activities.indexOf('letter_tracing') >= 0) options.tracingCases = state.tracing;
    options.choices = CHOICE_LEVELS.indexOf(state.choices) >= 0 ? state.choices : 'medium';
    var helpPlan = currentHelpPlan();
    if (helpPlan) options.helpPlan = helpPlan;
    // 2026-12-07: words handed over for one sound (not picked here by sound): Find Sounds asks for that sound.
    if (!plan.picked && state.mode !== 'pick' && teachFocus.sound) options.focusSound = teachFocus.sound;
    if (!isCheckHelp && state.l1Bridge && window.AlloPacketL1Phonology && $('f-l1-lang') && $('f-l1-lang').value) {
      var l1Prof = window.AlloPacketL1Phonology.getLanguage($('f-l1-lang').value);
      if (l1Prof && Array.isArray(l1Prof.patterns)) {
        var bridgeSounds = Object.create(null);
        l1Prof.patterns.forEach(function (pat) {
          var pair = Array.isArray(pat.contrastPair) && pat.contrastPair.length >= 2 ? pat.contrastPair : null;
          var confPairs = Array.isArray(pat.confusionPairs) ? pat.confusionPairs : [];
          var pool = (pat.sounds || []).concat(pair || []);
          pool.forEach(function (snd) {
            var k = String(snd || '').trim().toLowerCase();
            if (!k || bridgeSounds[k]) return;
            var partner = null;
            for (var ci = 0; ci < confPairs.length; ci++) {
              var cp = confPairs[ci];
              if (!Array.isArray(cp) || cp.length < 2) continue;
              var c0 = String(cp[0] || '').trim().toLowerCase();
              var c1 = String(cp[1] || '').trim().toLowerCase();
              if (c0 === k && c1) { partner = c1; break; }
              if (c1 === k && c0) { partner = c0; break; }
            }
            if (!partner && pair) {
              var p0 = String(pair[0] || '').trim().toLowerCase();
              var p1 = String(pair[1] || '').trim().toLowerCase();
              if (p0 === k && p1) partner = p1;
              else if (p1 === k && p0) partner = p0;
            }
            bridgeSounds[k] = {
              partner: partner,
              note: 'In ' + l1Prof.name + ', this English sound can feel new or close to another sound (' + pat.label + '). Listening to both side by side helps your ear catch the difference.'
            };
          });
        });
        if (Object.keys(bridgeSounds).length) {
          options.l1Bridge = { lang: l1Prof.code, name: l1Prof.name, sounds: bridgeSounds };
        }
      }
    }
    if (state.phase && String(state.phase).trim()) options.phase = String(state.phase).trim().slice(0, 60);
    options.showLetters = helpPlan && helpPlan.mode === 'check' ? false : !!state.showLetters;
    if (state.directionsOnce) options.directionsOnce = true;
    // 2026-12-09: different words in each activity: picked words give each activity the number asked for (the builder
    // lends words when too few fit); words chosen or typed are shared out as they are.
    if (state.splitWords && plan.activities.length >= 2) options.splitWords = state.mode === 'pick' && !state.hand ? { perActivity: wordsFor(state.length), groups: splitGroupsOf(plan.picked) }
      : state.mode === 'own' && state.splitFor && state.splitFor.own === state.own ? { perActivity: state.splitFor.per, groups: state.splitFor.groups || {} } : true;
    if (state.repeatMissed && !(helpPlan && helpPlan.mode === 'check')) options.repeatMissed = true;
    if (state.soundWarmup && !(helpPlan && helpPlan.mode === 'check')) {
      options.soundWarmup = true;
      if (cleanWarmupSounds(state.warmupSounds).length) options.soundWarmupSounds = cleanWarmupSounds(state.warmupSounds);
    }
    // 2026-12-07 (round 4): no score at the end, extra chips in Break it Down, matched second try: each only where offered.
    addExtraOptions(options, plan.activities);
    // The questions' order: the teacher's own, else a mix (another one after "Mix again"), else one activity at a time.
    if (state.questionOrder) options.order = state.questionOrder.slice();
    else if (state.mix !== false) options.order = 'mixed';
    if (!state.questionOrder && state.mix !== false && typeof state.mixSeed === 'number') options.orderSeed = state.mixSeed;
    if (!plan.clean) {
      if (Object.keys(previewOmit).length) options.omitItems = previewOmit;
      if (Object.keys(previewSeeds).length) options.itemSeeds = previewSeeds;
    }
    return options;
  }
  // The file a single make would give for another version (A, B or C): the version picks other words (unless the
  // teacher chose them) and a title that ends with the version follows it.
  function planFor(version) {
    var keep = { version: state.version, picked: picked };
    state.version = version;
    try {
      if (version !== keep.version && state.mode === 'pick' && !state.hand) picked = pick();
      return { version: version, words: fileWords(), activities: order.filter(function (id) { return state.activities.indexOf(id) >= 0; }), seed: seed(), title: titleNow(),
        picked: state.mode === 'pick' && !state.hand ? picked : null };
    } finally { state.version = keep.version; picked = keep.picked; }
  }
  function make() {
    clearTimeout(buildTimer);
    clearBuilt();
    var run = buildRun;
    if (wordStartReview().pending) {
      goTo(2);
      setText('step-2-problem', 'Review the listed words before making your file.');
      return Promise.resolve({ html: null, said: 'Review your words first.' });
    }
    var words = fileWords();
    var activities = order.filter(function (id) { return state.activities.indexOf(id) >= 0; });
    var title = titleNow();
    if (!words.length || !activities.length) {
      problem('There is nothing to make yet. Choose at least one activity and one word.', 'change');
      return Promise.resolve({ html: null, said: 'There is nothing to make yet.' });
    }
    var nextCtx = JSON.stringify([activities, words, state.version, state.choices, state.tracing, !!state.showLetters]);
    if (previewContextKey && previewContextKey !== nextCtx) {
      previewOmit = {};
      previewSeeds = {};
    }
    previewContextKey = nextCtx;
    var said = false;
    making(sounds ? 'Putting the file together.' : soundsSaved ? 'Reading the sounds saved on this device.' : 'Getting the sounds.', null);
    return getSounds(function (bytes) {
      if (run !== buildRun || sounds) return;
      making('Getting the sounds: ' + megabytes(bytes) + ' of ' + megabytes(SOUND_BYTES) + ' MB. This happens one time.', bytes / SOUND_BYTES);
      if (!said) { said = true; setText('making-said', 'Getting the sounds, about ' + Math.round(SOUND_BYTES / 1e6) + ' MB. This happens one time.'); }
    }).then(function (banks) {
      if (run !== buildRun) return null;
      soundsNote();
      var saidWords = false;
      return getWordSounds(words, function (bytes, total) {
        if (run !== buildRun) return;
        making('Getting the sounds for your words: ' + fileSize(total) + '.', total ? bytes / total : 0);
        if (!saidWords) { saidWords = true; setText('making-said', 'Getting the sounds for your words, ' + fileSize(total) + '.'); }
      }).then(function (clips) {
        if (run !== buildRun) return null;
        wavCount = 0;
        making('Putting the file together.', null);
        return picturesFor(run, words).then(function (pictures) {
          if (run !== buildRun) return null;
          // What the teacher added to these words, read from the store now (not from what the page showed).
          return Promise.all([ownFor(words), waitAudioKit(), getTeachSounds(), getNonwordSounds(), getDirectionSounds()]).then(function (parts) {
            if (run !== buildRun) return null;
            var own = parts[0];
            var teachClips = parts[2];
            var nonwordClips = parts[3];
            return builder.buildPacket(packetOptions({ words: words, activities: activities, seed: seed(), title: title, picked: state.mode === 'pick' && !state.hand ? picked : null },
              banksWith(banks, clips, teachClips, nonwordClips, parts[4]), pictures, own, codeNameNow()));
          });
        });
      });
    }).then(function (result) {
      if (!result || run !== buildRun) return { html: null, said: 'Could not update the file.' };
      drawResult(result, words);
      return result.html && built ? { html: built.html, url: fileUrl } : { html: null, said: 'No question could be made.' };
    }).catch(function (error) {
      if (run !== buildRun) return { html: null, said: 'Cancelled.' };
      var text = String((error && error.message) || error || '');
      if (!sounds) problem('The sounds could not be downloaded. Check the connection, then try again. Your choices are still here.', 'retry');
      else if (error && error.wordSounds) problem(WORD_SOUNDS_FAILED, 'retry');
      else problem('The file could not be put together (' + (text || 'no reason was given') + '). Your choices are still here.', 'retry');
      if (teachFocus.script && state.helpMode !== 'check' && words.length) openPendingScript();
      return { html: null, said: text || 'Could not put the file together.' };
    });
  }
  function plainReason(reason) {
    var text = String(reason || '');
    if (/answer choice is on the blocklist/.test(text)) return 'an answer choice is on the list of words this tool does not use';
    if (/answer choice is a word the picker does not offer/.test(text)) return 'an answer choice is a word the picker does not offer';
    if (/answer choice sounds like a word this tool does not use/.test(text)) return 'an answer choice sounds like a blocked word';
    if (/answer choice has letters that read as a rude word/.test(text)) return 'an answer choice contains a blocked combination of letters';
    if (/its first letters spell a word this tool does not show/.test(text)) return 'the first letters would briefly show a rude word as the student spells it';
    if (/no suitable alternative letter/.test(text)) return 'none of the other letters gives a safe, distinct answer';
    if (/no suitable tile order/.test(text)) return 'the tiles could not be shuffled safely without giving away the answer';
    if (/answer choice/.test(text)) return 'an answer choice has no recording yet';
    if (/could not be converted to WAV|WebM and no converter/.test(text)) return 'this browser could not prepare a recording';
    if (text === 'no recording for this word') return 'no recording yet';
    if (text === 'no recording for the word ending') return 'the word ending has no recording yet';
    if (text === 'this word is on the blocklist') return 'on the list of words this tool does not use';
    return text.split('; ')[0];
  }
  // What was left out and why: the builder's exceptions, grouped, in plain words.
  function leftOut(result, words) {
    var lines = [], chosen = chosenWords(), spare = chosen.slice(words.length);
    if (spare.length) lines.push(count(spare.length, 'word') + ' not needed for a ' + LENGTH_NAMES[state.length] + ' file: ' + spare.join(', ') + '.' + (state.length === 'long' ? '' : ' A longer file uses more.'));
    // Words the teacher checked that cannot be used (yet): named, never dropped silently.
    var unusable = state.mode === 'pick' && state.hand ? state.chosen.filter(function (word) { return !usable(word); }) : [];
    if (unusable.length) lines.push('Chosen, but not used: ' + unusable.join(', ') + '. The note beside each word in step 2 says why.');
    var whole = [], groups = [], byKey = {};
    result.exceptions.forEach(function (e) {
      if (e.word && !e.activity && /no activity could be built/.test(e.reason)) { whole.push(e.word); return; }
      var reason = plainReason(e.reason), key = (e.activity || '') + '|' + reason;
      if (!byKey[key]) { byKey[key] = { activity: e.activity, reason: reason, words: [] }; groups.push(byKey[key]); }
      if (e.word && byKey[key].words.indexOf(e.word) < 0) byKey[key].words.push(e.word);
    });
    groups.forEach(function (group) {
      var name = group.activity ? core.activityLabel(group.activity) : '';
      lines.push((name ? name + ': ' : '') + (group.words.length ? group.words.join(', ') + ' (' + group.reason + ').' : group.reason + '.'));
    });
    if (whole.length) lines.push('Not in the file at all: ' + whole.join(', ') + '.');
    // What the builder would not take of the teacher's own, and why.
    var refused = result.manifest && result.manifest.own && Array.isArray(result.manifest.own.refused) ? result.manifest.own.refused : [];
    refused.forEach(function (r) {
      var what = r.part === 'sounds' ? 'Your sounds for ' + r.word + ' were' : r.part === 'clip' ? 'Your recording of ' + r.word + ' was' : 'Your picture for ' + r.word + ' was';
      lines.push(what + ' not used: ' + r.reason + '.');
    });
    return lines;
  }
  function drawList(id, lines) {
    var host = $(id);
    host.textContent = '';
    var list = el('ul');
    lines.forEach(function (line) { list.appendChild(el('li', '', line)); });
    host.appendChild(list);
  }
  // ---------------------------------------------------------------------------
  // 2026-12-07 (round 4): the words a file keeps for the check after teaching, as the builder reports them:
  // result.followUps = { matched, sounds: [{ sound, words: [{ word, kind, activity }] }], missing: [sound] }, null for
  // a file that teaches nothing, and not there at all from an older builder. Step 3 lists the words by sound and
  // warns about a sound that has none. Everything is written as text.
  // ---------------------------------------------------------------------------
  function soundSlash(sound) {
    return '/' + soundName(String(sound)) + '/';
  }
  // The lines of the panel, or null when there is nothing to show (always null with Check).
  function followUpLines(followUps) {
    if (!followUps || typeof followUps !== 'object' || Array.isArray(followUps) || !state || state.helpMode === 'check') return null;
    var isSound = function (s) { return typeof s === 'string' && /^[a-z_]{1,12}$/i.test(s); };
    var rank = function (kind) {
      for (var i = 0; i < FOLLOW_UP_KINDS.length; i++) { if (FOLLOW_UP_KINDS[i][0] === kind) return i; }
      return FOLLOW_UP_KINDS.length;
    };
    // lines: each sound's line as text. rows: the same lines in parts, for drawFollowUps to put a button in (round 6).
    var lines = [], rows = [];
    // 2026-12-07 (round 5): followUps.thin names a sound whose check is thin: 'made-up-only' (no real word; said
    // in the warning) or 'one-word' (one real word; said on the sound's own line).
    var thinOf = function (reason) {
      return (Array.isArray(followUps.thin) ? followUps.thin : []).filter(function (t) { return t && t.reason === reason && isSound(t.sound); })
        .map(function (t) { return t.sound; }).filter(function (s, i, all) { return all.indexOf(s) === i; });
    };
    var madeUpOnly = thinOf('made-up-only'), oneWord = thinOf('one-word');
    (Array.isArray(followUps.sounds) ? followUps.sounds : []).forEach(function (row) {
      if (!row || !isSound(row.sound) || !Array.isArray(row.words)) return;
      // A word listed for more than one activity is shown once.
      var byWord = Object.create(null), entries = [];
      row.words.forEach(function (w) {
        var word = w && typeof w.word === 'string' ? w.word.replace(/\s+/g, ' ').trim().slice(0, 40) : '';
        if (!word) return;
        var key = word.toLowerCase(), at = rank(w.kind);
        if (!byWord[key]) { byWord[key] = { word: word, kinds: [], order: entries.length, left: null }; entries.push(byWord[key]); }
        if (byWord[key].kinds.indexOf(at) < 0) byWord[key].kinds.push(at);
        // Round 6: left = how many other words could take this word's place (a real word, from a builder that says so).
        if (byWord[key].left == null && w.kind !== 'made-up' && typeof w.left === 'number' && isFinite(w.left) && w.left >= 0) byWord[key].left = Math.floor(w.left);
      });
      // Close words first, then different words, then made-up words.
      entries.forEach(function (entry) { entry.kinds.sort(function (a, b) { return a - b; }); });
      entries.sort(function (a, b) { return (a.kinds[0] - b.kinds[0]) || (a.order - b.order); });
      var said = entries.map(function (entry) {
        var names = entry.kinds.filter(function (k) { return k < FOLLOW_UP_KINDS.length; }).map(function (k) { return FOLLOW_UP_KINDS[k][1]; });
        // Round 6: a real word with another word to take its place gets "Use another word" (swap: the word to set
        // aside); one with none left says so. A made-up word gets neither.
        var real = entry.kinds.indexOf(rank('made-up')) < 0 && entry.left != null;
        if (real && entry.left === 0) names.push('no other word is left');
        entry.label = entry.word + (names.length ? ' (' + names.join(', ') + ')' : '');
        entry.swap = real && entry.left > 0 && /^[a-z]{1,24}$/.test(entry.word.toLowerCase()) ? entry.word.toLowerCase() : '';
        return entry.label;
      });
      if (!said.length) return;
      var tail = oneWord.indexOf(row.sound) >= 0 ? '. Only one real word.' : '';
      lines.push(soundSlash(row.sound) + ': ' + said.join(', ') + tail);
      rows.push({ sound: row.sound, name: soundSlash(row.sound), text: lines[lines.length - 1], tail: tail,
        words: entries.map(function (entry) { return { label: entry.label, swap: entry.swap }; }) });
    });
    var missing = (Array.isArray(followUps.missing) ? followUps.missing : []).filter(function (s, i, all) { return isSound(s) && all.indexOf(s) === i; });
    // The follow-up words come from the site's own word list, never from the teacher's list, so adding a word to
    // the list does not help: the advice is to check the sound in person.
    var warnings = [];
    if (missing.length) warnings.push('No follow-up words for ' + listed(missing.map(soundSlash)) + '. '
      + (missing.length === 1 ? 'If this sound is taught, this file cannot check it again: check it yourself with the student.'
        : 'If one of these sounds is taught, this file cannot check it again: check it yourself with the student.'));
    if (madeUpOnly.length) warnings.push('The only check for ' + listed(madeUpOnly.map(soundSlash)) + ' is a made-up word'
      + (madeUpOnly.length === 1 ? '. You may want to check this sound yourself with a real word.' : ' each. You may want to check these sounds yourself with real words.'));
    var warning = warnings.join(' ');
    if (!lines.length && !warning) return null;
    return { lines: lines, rows: rows, warning: warning, matched: followUps.matched === true };
  }
  // ---------------------------------------------------------------------------
  // 2026-12-08 (round 6): "Use another word". The builder says, for each real follow-up word, how many other words
  // could take its place (left), and which places hold another word than their first choice:
  // followUps.swapped = [{ sound, from, to, passed }] (from: the first choice; passed: every word set aside for the
  // place, first choice first; to: the word used now, '' when none was left). A builder from before round 6 says
  // neither, and then the panel is the list alone.
  // followUpAsk: the press the next drawing of the panel answers. followUpMade: the last file's followUps.
  // ---------------------------------------------------------------------------
  var followUpAsk = null, followUpMade = null;
  // The places that hold another word than their first choice. null: the builder does not say.
  function followUpSwaps(followUps) {
    if (!followUps || typeof followUps !== 'object' || !Array.isArray(followUps.swapped)) return null;
    var isWord = function (w) { return typeof w === 'string' && /^[a-z]{1,24}$/.test(w); };
    return followUps.swapped.filter(function (r) { return r && typeof r.sound === 'string' && /^[a-z_]{1,12}$/i.test(r.sound) && isWord(r.from) && (r.to === '' || isWord(r.to)); })
      .map(function (r) { var passed = Array.isArray(r.passed) ? r.passed.filter(isWord) : []; return { sound: r.sound, from: r.from, to: r.to, passed: passed.length ? passed : [r.from] }; });
  }
  // The line beside "Put back the first words": how many words were changed, and which. '' = no line.
  function followUpChangeSaid(followUps) {
    var swaps = followUpSwaps(followUps), skip = cleanSkipWords(state && state.followUpSkip);
    if (!swaps || (!swaps.length && !skip.length)) return '';
    var some = function (names) { return names.length > 6 ? names.slice(0, 6).join(', ') + ' and ' + (names.length - 6) + ' more' : listed(names); };
    var changed = swaps.filter(function (r) { return r.to; }), out = swaps.filter(function (r) { return !r.to; }), parts = [];
    if (changed.length) parts.push(count(changed.length, 'word') + (changed.length === 1 ? ' was' : ' were') + ' changed: ' + some(changed.map(function (r) { return r.from + ' to ' + r.to; })) + '.');
    if (out.length) parts.push(count(out.length, 'word') + (out.length === 1 ? ' was taken out and nothing replaced it: ' : ' were taken out and nothing replaced them: ')
      + some(out.map(function (r) { return r.from + ' for ' + soundSlash(r.sound); })) + '.');
    // Words set aside for an earlier file that this file would not use.
    if (!parts.length) parts.push('You asked for another word in place of ' + some(skip) + '. This file would not use ' + (skip.length === 1 ? 'it' : 'them') + ' anyway.');
    return parts.join(' ');
  }
  // For step 3's summary: said only when a word of this file was changed.
  function followUpChangeParts(followUps) {
    var swaps = state && state.helpMode !== 'check' ? followUpSwaps(followUps) : null;
    return swaps && swaps.length ? [count(swaps.length, 'follow-up word') + ' changed'] : [];
  }
  // For the note of a file opened again: the words that file was made without.
  function followUpSkipNote() {
    var skip = state && extraOptionsOffered().skipFollowUpWords ? cleanSkipWords(state.followUpSkip) : [];
    if (!skip.length) return '';
    var named = skip.length > 6 ? count(skip.length, 'word') + ' (' + skip.slice(0, 6).join(', ') + ' and ' + (skip.length - 6) + ' more)'
      : skip.length > 1 ? skip.slice(0, -1).join(', ') + ' or ' + skip[skip.length - 1] : skip[0];
    return 'The check after teaching does not use ' + named + ', as in the file. To undo this, open Words for the check after teaching in step 3 and press Put back the first words.';
  }
  // What a press did, for the screen reader (#follow-ups-said, role="status").
  function followUpPressSaid(ask, followUps) {
    if (!ask) return '';
    var swaps = followUpSwaps(followUps) || [];
    if (ask.kind === 'back') return swaps.length ? '' : 'The first words are back.';
    var row = swaps.filter(function (r) { return r.passed.indexOf(ask.word) >= 0; })[0];
    if (!row) return 'The word ' + ask.word + ' was not changed.';
    return row.to ? 'Changed: ' + ask.word + ' to ' + row.to + '.'
      : 'No other word was left for ' + soundSlash(row.sound) + ', so ' + ask.word + ' was taken out and nothing replaced it.';
  }
  // After a press the panel is drawn again: the keyboard goes to the button of the new word, else to that sound's
  // line, else to the top line of the panel. Not when the teacher has gone on to something else meanwhile.
  function followUpFocus(ask, had, followUps) {
    var box = $('follow-ups'), list = $('follow-ups-list'), fold = $('follow-ups-fold'), reset = $('follow-ups-reset');
    if (!box || !list) return;
    var page = box.ownerDocument;
    if (had && had !== page.body && had !== page.documentElement && !box.contains(had)) return;
    var target = null;
    if (ask.kind === 'swap') {
      var row = (followUpSwaps(followUps) || []).filter(function (r) { return r.passed.indexOf(ask.word) >= 0; })[0];
      var sound = row ? row.sound : ask.sound;
      var line = Array.prototype.filter.call(list.children, function (li) { return li.getAttribute('data-sound') === sound; })[0];
      if (line) {
        target = row && row.to ? Array.prototype.filter.call(line.getElementsByTagName('button'), function (b) { return b.getAttribute('data-swap-word') === row.to; })[0] : null;
        if (!target) { line.setAttribute('tabindex', '-1'); target = line; }
      } else if (reset && !reset.closest('[hidden]')) target = reset;
    }
    if (!target && fold && !fold.hidden) target = fold.getElementsByTagName('summary')[0];
    if (target && typeof target.focus === 'function') { try { target.focus(); } catch (_) { /* nothing to do */ } }
  }
  // "Use another word": the word is set aside, the choice is kept, and the file is made again.
  function useAnotherWord(word, sound) {
    var want = cleanSkipWords([word])[0], kept = cleanSkipWords(state && state.followUpSkip);
    if (!want || !state || !extraOptionsOffered().skipFollowUpWords || kept.indexOf(want) >= 0) return;
    if (kept.length >= MAX_SKIP_WORDS) {
      var full = 'This page keeps at most ' + MAX_SKIP_WORDS + ' changed words. Press Put back the first words to start over.';
      setText('follow-ups-changed-line', full);
      show('follow-ups-changed', true);
      setText('follow-ups-said', full);
      return;
    }
    state.followUpSkip = kept.concat([want]);
    followUpAsk = { kind: 'swap', word: want, sound: String(sound || ''), focus: true, at: Date.now() };
    setText('follow-ups-said', '');
    remember();
    makeSoon(0);
  }
  // "Put back the first words": nothing is set aside any more, and the file is made again.
  function putBackFollowUps() {
    if (!state) return;
    state.followUpSkip = [];
    followUpAsk = { kind: 'back', focus: true, at: Date.now() };
    setText('follow-ups-said', '');
    remember();
    makeSoon(0);
  }
  // One listener for the panel's buttons (wire).
  function followUpPressed(event) {
    var at = event && event.target && typeof event.target.closest === 'function' ? event.target.closest('button') : null;
    if (!at) return;
    if (at.id === 'follow-ups-reset') putBackFollowUps();
    else if (at.hasAttribute('data-swap-word')) useAnotherWord(at.getAttribute('data-swap-word'), at.getAttribute('data-swap-sound'));
  }
  // After a press the keyboard is on the new word's button. An Enter key still held down must not press that one too.
  function followUpKeyHeld(event) {
    var at = event && event.repeat && event.key === 'Enter' && event.target && typeof event.target.closest === 'function' ? event.target.closest('button') : null;
    if (at) event.preventDefault();
  }
  // The file could not be made after a press in the panel (problem): the panel is put away, so the keyboard goes to
  // the first button of the message, unless the teacher has gone on to something else.
  function followUpLostFocus() {
    var box = $('build-problem'), panel = $('follow-ups');
    if (!followUpAsk || !followUpAsk.focus || !box) return;
    var page = box.ownerDocument, at = page.activeElement;
    if (at && at !== page.body && at !== page.documentElement && !(panel && panel.contains(at))) return;
    var first = Array.prototype.filter.call(box.getElementsByTagName('button'), function (b) { return !b.hidden; })[0];
    if (first && typeof first.focus === 'function') { try { first.focus(); } catch (_) { /* nothing to do */ } }
  }
  function drawFollowUps(followUps) {
    var box = $('follow-ups'), list = $('follow-ups-list'), warn = $('follow-ups-missing');
    if (!box || !list || !warn) return;
    // A press older than two minutes is not answered: the teacher has gone on to other things.
    var ask = followUpAsk && Date.now() - followUpAsk.at < 120000 ? followUpAsk : null, had = box.ownerDocument.activeElement;
    followUpAsk = null;
    var said = followUpLines(followUps);
    list.textContent = '';
    box.hidden = !said;
    if (!said) { warn.textContent = ''; warn.hidden = true; setText('follow-ups-said', ''); return; }
    var buttons = 0;
    said.rows.forEach(function (row) {
      var swaps = row.words.some(function (w) { return !!w.swap; });
      var li = el('li', '', swaps ? null : row.text);
      li.setAttribute('data-sound', row.sound);
      if (swaps) {
        li.appendChild(el('span', '', row.name + ': '));
        // Each word and its button are kept together (one block each), so a phone never puts the button on the
        // next line away from its word; the blocks are spaced apart, and the comma between them is there for a
        // screen reader only (it would start a line on a phone).
        row.words.forEach(function (w, i) {
          if (i) li.appendChild(el('span', 'sr-only', ', '));
          var item = el('span', 'follow-up-word');
          li.appendChild(item);
          item.appendChild(el('span', '', w.label + (w.swap ? ' ' : '')));
          if (!w.swap) return;
          // The name says which word and which sound: "Use another word instead of hit, for the sound /h/".
          var btn = el('button', 'btn btn-text btn-small', USE_ANOTHER_SAID);
          btn.type = 'button';
          btn.setAttribute('aria-label', USE_ANOTHER_SAID + ' instead of ' + w.swap + ', for the sound ' + row.name);
          btn.setAttribute('data-swap-word', w.swap);
          btn.setAttribute('data-swap-sound', row.sound);
          item.appendChild(btn);
          buttons++;
        });
        if (row.tail) li.appendChild(el('span', '', row.tail));
      }
      list.appendChild(li);
    });
    list.hidden = !said.lines.length;
    // Round 6: what was changed, with "Put back the first words"; the fold's top line says how many.
    var changeSaid = followUpChangeSaid(followUps), changes = (followUpSwaps(followUps) || []).length;
    setText('follow-ups-changed-line', changeSaid);
    show('follow-ups-changed', !!changeSaid);
    show('follow-ups-swap-hint', buttons > 0);
    show('follow-ups-fold', said.lines.length > 0 || !!changeSaid);
    var now = said.lines.length ? [count(said.lines.length, 'sound')] : [];
    if (said.lines.length && said.matched) now.push('matched second try');
    if (changes) now.push(count(changes, 'word') + ' changed');
    setText('follow-ups-now', now.join(', '));
    setText('follow-ups-matched', said.matched ? 'Matched second try is on: each taught sound is checked with new words that have the sound in the same place, and no made-up word.' : '');
    show('follow-ups-matched', said.matched);
    // role="status": a screen reader says the warning when it comes.
    if (warn.textContent !== said.warning) warn.textContent = said.warning;
    warn.hidden = !said.warning;
    // What the press did is said (#follow-ups-said, role="status"), and the keyboard is put back in the panel.
    setText('follow-ups-said', followUpPressSaid(ask, followUps));
    if (ask && ask.focus) followUpFocus(ask, had, followUps);
  }
  // ---------------------------------------------------------------------------
  // Question order (2026-11-18, owner): a mix by default, one activity at a time, or the teacher's own order (step 3,
  // More options). The list is the last file's questions, as { key: 'activity|word', label }, in the order they show.
  // ---------------------------------------------------------------------------
  function questionsShown() {
    var out = [], byId = {}, lesson = lastLesson;
    if (!lesson || !Array.isArray(lesson.blocks)) return out;
    lesson.blocks.forEach(function (block) {
      (Array.isArray(block.items) ? block.items : []).forEach(function (item) {
        var word = String(item.word || '');
        var q = { key: String(block.activity) + '|' + word.toLowerCase(), label: core.activityLabel(block.activity) + (word ? ' — ' + word : '') };
        byId[String(item.id)] = q;
        if (!Array.isArray(lesson.sequence)) out.push(q);
      });
    });
    if (Array.isArray(lesson.sequence)) lesson.sequence.forEach(function (id) { if (byId[String(id)]) out.push(byId[String(id)]); });
    return out;
  }
  // The order the next file will have: the teacher's own (as far as the questions are still there, the rest after
  // them, as the builder does) or the last file's.
  function questionsInOrder() {
    var shown = questionsShown();
    if (!state.questionOrder) return shown;
    var byKey = {}, used = {}, out = [];
    shown.forEach(function (q) { byKey[q.key] = q; });
    state.questionOrder.forEach(function (key) { if (byKey[key] && !used[key]) { used[key] = true; out.push(byKey[key]); } });
    shown.forEach(function (q) { if (!used[q.key]) out.push(q); });
    return out;
  }
  function moveQuestion(key, by) {
    var list = questionsInOrder(), keys = list.map(function (q) { return q.key; });
    var at = keys.indexOf(key), to = at + by;
    if (at < 0 || to < 0 || to >= keys.length) return;
    keys.splice(to, 0, keys.splice(at, 1)[0]);
    state.questionOrder = keys;
    remember();
    drawOrder();
    setText('order-said', list[at].label + ': now ' + (to + 1) + ' of ' + keys.length + '.');
    drawLengths();
    makeSoon(0);
  }
  function drawOrder() {
    var box = $('order-box');
    if (!box) return;
    // Only when the file made has questions in two or more activities: with one, there is no order to choose.
    var filled = lastLesson && Array.isArray(lastLesson.blocks) ? lastLesson.blocks.filter(function (b) { return b && b.items && b.items.length; }).length : 0;
    var mixable = state.activities.length >= 2 && filled >= 2;
    show('order-box', mixable);
    if (!mixable) return;
    setText('order-line', state.questionOrder ? 'Your own order.' : state.mix !== false ? 'The activities take turns, in a mixed order.' : 'One activity at a time.');
    show('order-remix', !state.questionOrder && state.mix !== false);
    var reset = $('order-reset');
    reset.hidden = !state.questionOrder;
    reset.textContent = state.mix !== false ? 'Back to the mix' : 'Back to one activity at a time';
    var editor = $('order-editor'), open = !editor.hidden;
    $('order-edit').setAttribute('aria-expanded', String(open));
    if (!open) return;
    // Drawn again after each move: the focus goes back to the same button of the same question.
    var active = doc.activeElement, focusKey = active && active.getAttribute && active.getAttribute('data-order-key'), focusBy = active && active.getAttribute && active.getAttribute('data-order-by');
    var host = $('order-list');
    host.textContent = '';
    var list = questionsInOrder();
    list.forEach(function (q, i) {
      var row = el('li', 'order-row');
      row.appendChild(el('span', 'order-name', q.label));
      [['-1', 'Move up', i === 0], ['1', 'Move down', i === list.length - 1]].forEach(function (spec) {
        var button = el('button', 'btn btn-small order-move', spec[1]);
        button.type = 'button';
        button.setAttribute('data-order-key', q.key);
        button.setAttribute('data-order-by', spec[0]);
        button.appendChild(el('span', 'sr-only', ': ' + q.label));
        button.disabled = spec[2];
        row.appendChild(button);
      });
      host.appendChild(row);
    });
    if (focusKey) {
      var again = host.querySelector('[data-order-key="' + focusKey.replace(/"/g, '') + '"][data-order-by="' + focusBy + '"]');
      if (again && again.disabled) again = host.querySelector('[data-order-key="' + focusKey.replace(/"/g, '') + '"]:not(:disabled)');
      if (again) again.focus();
    }
  }
  function describePreview(lesson) {
    var out = [], blocks = lesson && Array.isArray(lesson.blocks) ? lesson.blocks : [];
    var picOn = !!($('f-pictures') && $('f-pictures').checked);
    blocks.forEach(function (block) {
      var act = String(block.activity || '');
      (Array.isArray(block.items) ? block.items : []).forEach(function (item) {
        var word = String(item.word || item.target || '');
        out.push({
          itemId: String(item.id || ''),
          activity: act,
          word: word,
          sample: false,
          label: core.activityLabel(act) + (word ? ' — ' + word : ''),
          canSwap: REROLL_ACTS.indexOf(act) >= 0,
          canTogglePicture: !!(picOn && word && (ownPicture(word) || !!myPictured[word] || noPicture(word) || indexHasPicture(word))),
          noPicture: !!(word && noPicture(word)),
        });
      });
    });
    return out;
  }
  function onPreviewAction(req) {
    var act = req && req.action, item = req && req.item;
    if (!item || !item.word) return { said: 'Nothing to change on this question.' };
    var word = String(item.word), key = String(item.activity || '') + '|' + word.toLowerCase();
    var rollback = null, saidAction = '', prep = Promise.resolve();
    if (act === 'remove') {
      if (!previewOmit[key]) { previewOmit[key] = true; rollback = function () { delete previewOmit[key]; }; }
      saidAction = 'Removed from this file.';
    } else if (act === 'swap') {
      var prevSeed = previewSeeds[key];
      previewSeeds[key] = (Number(prevSeed) || 0) + 1;
      rollback = function () { if (prevSeed === undefined) delete previewSeeds[key]; else previewSeeds[key] = prevSeed; };
      saidAction = 'Changed wrong answers.';
    } else if (act === 'picture') {
      var off = !noPicture(word), entry = mineOf(word);
      if (off && entry && entry.picture && !entry.picture.none) previewOwnPic[word] = entry.picture;
      var nextPic = off ? 'none' : (previewOwnPic[word] || null);
      saidAction = off ? 'Picture left out.' : 'Picture included.';
      if (myWords && typeof myWords.put === 'function') {
        prep = myWords.put(word, { picture: nextPic }).then(function () {
          if (off) {
            mine[word] = Object.assign({}, mine[word] || {}, { picture: { none: true } });
            myNoPicture[word] = true;
            delete myPictured[word];
          } else {
            delete myNoPicture[word];
            if (mine[word]) {
              if (nextPic) { mine[word].picture = nextPic; myPictured[word] = true; }
              else delete mine[word].picture;
            }
          }
        }, function () {
          if (off) previewNoPicture[word] = true; else delete previewNoPicture[word];
        });
      } else {
        if (off) previewNoPicture[word] = true; else delete previewNoPicture[word];
      }
    } else {
      return { said: 'Nothing changed.' };
    }
    inPreviewAction = true;
    return prep.then(function () { return make(); }).then(function (res) {
      inPreviewAction = false;
      if (!res || !res.html) {
        if (rollback) rollback();
        return make().then(function () { return { said: (res && res.said) || 'Could not update the file with that change.' }; });
      }
      return { html: res.html, url: res.url, said: saidAction };
    }, function (err) {
      inPreviewAction = false;
      if (rollback) rollback();
      return { said: String((err && err.message) || 'Could not update the file.') };
    });
  }
  // ---------------------------------------------------------------------------
  // Step 3: Item-Level Review & Editing (#ws-item-editor)
  // Lets teachers inspect generated items, reorder activity sections, remove or
  // restore individual items, and swap or edit wrong answer choices before
  // saving, previewing, opening worksheets/audio, or downloading the bundle.
  // ---------------------------------------------------------------------------
  function cloneJson(value) {
    return value == null ? value : JSON.parse(JSON.stringify(value));
  }
  function cloneLessonStructure(lesson) {
    if (!lesson || typeof lesson !== 'object') return null;
    var out = {};
    Object.keys(lesson).forEach(function (key) {
      if (key === 'audio' || key === 'images') {
        out[key] = lesson[key] && typeof lesson[key] === 'object' ? Object.assign({}, lesson[key]) : lesson[key];
      } else {
        out[key] = cloneJson(lesson[key]);
      }
    });
    return out;
  }
  function safeJsonForHtml(value) {
    return JSON.stringify(value).replace(/</g, '\\u003c').replace(/>/g, '\\u003e').replace(/&/g, '\\u0026')
      .replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
  }
  function readHtmlPacketManifest(html) {
    var open = '<script type="application/json" id="packet-manifest">';
    var text = String(html || '');
    var at = text.indexOf(open);
    if (at < 0) return null;
    var from = at + open.length, to = text.indexOf('</script>', from);
    if (to < 0) return null;
    try {
      return JSON.parse(text.slice(from, to), function (k, v) {
        return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v;
      });
    } catch (_) { return null; }
  }
  function patchHtmlPacketManifest(html, extra) {
    var open = '<script type="application/json" id="packet-manifest">';
    var text = String(html || '');
    var at = text.indexOf(open);
    if (at < 0) return text;
    var from = at + open.length, to = text.indexOf('</script>', from);
    if (to < 0) return text;
    var manifest = readHtmlPacketManifest(text);
    if (!manifest || typeof manifest !== 'object') return text;
    Object.keys(extra || {}).forEach(function (key) {
      if (extra[key] === undefined) return;
      if (key === 'attributions' && Array.isArray(extra.attributions)) {
        var cur = Array.isArray(manifest.attributions) ? manifest.attributions.slice() : [];
        extra.attributions.forEach(function (line) { if (cur.indexOf(line) < 0) cur.push(line); });
        manifest.attributions = cur;
      } else {
        manifest[key] = extra[key];
      }
    });
    return text.slice(0, from) + safeJsonForHtml(manifest) + text.slice(to);
  }
  function shortEditHash(text) {
    var h = 2166136261 >>> 0, str = String(text || '');
    for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
    return ('0000000' + h.toString(16)).slice(-8);
  }
  function itemEditKey(block, item, idx) {
    return String((item && item.id) || ((block && block.activity ? block.activity : 'item') + '-' + idx));
  }
  function freshItemEdits(lesson) {
    var blocks = lesson && Array.isArray(lesson.blocks) ? lesson.blocks : [];
    return {
      sectionOrder: blocks.map(function (b) { return String(b.activity || ''); }),
      omitted: Object.create(null),
      distractorEdits: Object.create(null),
      removedChoices: Object.create(null),
      addedChoices: Object.create(null),
    };
  }
  function resetItemEditorUi() {
    show('ws-item-editor', false);
    if ($('ws-item-editor')) $('ws-item-editor').open = false;
    setText('ws-item-editor-now', '');
    setText('ws-item-editor-said', '');
    show('ws-item-reset', false);
    if ($('ws-item-list')) $('ws-item-list').textContent = '';
  }
  function itemChoiceText(entry) {
    if (typeof entry === 'string') return entry;
    if (entry && typeof entry === 'object') {
      if (typeof entry.text === 'string') return entry.text;
      if (typeof entry.label === 'string') return entry.label;
      if (typeof entry.word === 'string') return entry.word;
    }
    return '';
  }
  function itemSoundsMatch(a, b) {
    var sa = String(a || '').trim().toLowerCase(), sb = String(b || '').trim().toLowerCase();
    if (!sa || !sb) return false;
    if (sa === sb) return true;
    return !!(core && typeof core.soundAnswerMatches === 'function' && core.soundAnswerMatches(sa, sb));
  }
  function itemPronKey(word) {
    if (!dictionary || typeof dictionary.lookup !== 'function' || !word) return '';
    var p = dictionary.lookup(String(word).trim().toLowerCase())[0];
    return p && p.length ? Array.prototype.join.call(p, ' ') : '';
  }
  var IE_VOWELS = { a: 1, e: 1, i: 1, o: 1, u: 1, ay: 1, ee: 1, ie: 1, oa: 1, oo: 1, oo_short: 1, oy: 1, ow: 1, aw: 1, ar: 1, or: 1, er: 1, ir: 1, ur: 1, air: 1, ear: 1, schwa: 1 };
  function itemRimePhonemes(word) {
    if (!dictionary || typeof dictionary.lookup !== 'function' || !word) return '';
    var p = dictionary.lookup(String(word).trim().toLowerCase())[0];
    if (!p || !p.length) return '';
    for (var i = p.length - 1; i >= 0; i--) {
      if (IE_VOWELS[p[i]]) return Array.prototype.slice.call(p, i).join(' ');
    }
    return '';
  }
  function itemSpelledRime(word) {
    var m = /[aeiouy][a-z]*$/.exec(String(word || '').trim().toLowerCase());
    return m ? m[0] : '';
  }
  function itemWordsRhyme(a, b) {
    var la = String(a || '').trim().toLowerCase(), lb = String(b || '').trim().toLowerCase();
    if (!la || !lb) return false;
    if (la === lb) return true;
    var ra = itemRimePhonemes(la), rb = itemRimePhonemes(lb);
    if (ra && rb && ra === rb) return true;
    var sa = itemSpelledRime(la), sb = itemSpelledRime(lb);
    return sa.length >= 2 && sa === sb;
  }
  function collectLessonPools(lesson) {
    var audioMap = (lesson && lesson.audio && typeof lesson.audio === 'object') ? lesson.audio : {};
    var wordAudioByKey = Object.create(null), wordAudioList = [];
    var soundAudioByKey = Object.create(null), soundAudioList = [];
    var textWordByKey = Object.create(null), textWords = [];
    var addWordAudio = function (text, clipId) {
      var clean = String(text || '').trim();
      var key = clean.toLowerCase();
      if (!clean || !clipId || !audioMap[clipId] || wordAudioByKey[key]) return;
      wordAudioByKey[key] = true;
      wordAudioList.push({ text: clean, audio: clipId });
    };
    var addSoundAudio = function (label, clipId) {
      var clean = String(label || '').trim();
      var key = clean.toLowerCase();
      if (!clean || !clipId || !audioMap[clipId] || soundAudioByKey[key]) return;
      soundAudioByKey[key] = true;
      soundAudioList.push({ label: clean, audio: clipId });
    };
    var addTextWord = function (text) {
      var clean = String(text || '').trim();
      var key = clean.toLowerCase();
      if (!clean || textWordByKey[key]) return;
      textWordByKey[key] = true;
      textWords.push(clean);
    };
    var blocks = lesson && Array.isArray(lesson.blocks) ? lesson.blocks : [];
    blocks.forEach(function (block) {
      var act = String(block.activity || '');
      (Array.isArray(block.items) ? block.items : []).forEach(function (item) {
        if (!item || typeof item !== 'object') return;
        if (item.word) {
          addTextWord(item.word);
          if (item.wordAudio) addWordAudio(item.word, item.wordAudio);
        }
        if (act === 'isolation' && Array.isArray(item.choices)) {
          item.choices.forEach(function (c) { if (c && c.label && c.audio) addSoundAudio(c.label, c.audio); });
        } else if (act === 'segmentation' && Array.isArray(item.chips)) {
          item.chips.forEach(function (c) { if (c && c.label && c.audio) addSoundAudio(c.label, c.audio); });
        } else {
          ['choices', 'chips', 'options', 'words'].forEach(function (prop) {
            if (!Array.isArray(item[prop])) return;
            item[prop].forEach(function (c) {
              var txt = itemChoiceText(c);
              if (txt && act !== 'missing_letter' && act !== 'counting' && act !== 'syllable_counting' && act !== 'mapping' && act !== 'word_scramble') {
                addTextWord(txt);
                if (c && typeof c === 'object' && c.audio) addWordAudio(txt, c.audio);
              }
            });
          });
        }
      });
    });
    ['cat', 'dog', 'sun', 'map', 'bed', 'pig', 'cup', 'hat', 'pen', 'top', 'red', 'fan'].forEach(addTextWord);
    wordAudioList.sort(function (a, b) { return a.text.localeCompare(b.text); });
    soundAudioList.sort(function (a, b) { return a.label.localeCompare(b.label); });
    textWords.sort(function (a, b) { return a.localeCompare(b); });
    return { wordAudio: wordAudioList, soundAudio: soundAudioList, words: textWords };
  }
  var IE_SKIP_CHOICES = { counting: 1, syllable_counting: 1, mapping: 1, word_scramble: 1, orthography: 1, spelling_bee: 1, letter_tracing: 1, decoding: 1 };
  function getItemChoiceSpec(activity, item) {
    if (!item || typeof item !== 'object' || IE_SKIP_CHOICES[activity]) return null;
    var prop = '', isSound = false, singleLetter = false;
    if (activity === 'isolation' && Array.isArray(item.choices)) { prop = 'choices'; isSound = true; }
    else if (activity === 'segmentation' && Array.isArray(item.chips)) { prop = 'chips'; isSound = true; }
    else if ((activity === 'blending' || activity === 'rhyming') && Array.isArray(item.choices)) { prop = 'choices'; }
    else if ((activity === 'word_families' || activity === 'sound_sort') && Array.isArray(item.chips)) { prop = 'chips'; }
    else if (activity === 'missing_letter' && Array.isArray(item.options)) { prop = 'options'; singleLetter = true; }
    else if (Array.isArray(item.choices) && item.choices.length) { prop = 'choices'; }
    else if (Array.isArray(item.options) && item.options.length) { prop = 'options'; }
    else if (Array.isArray(item.words) && item.words.length) { prop = 'words'; }
    if (!prop || !Array.isArray(item[prop]) || item[prop].length < 2) return null;

    var targetLow = String(item.target || item.answer || item.word || '').trim().toLowerCase();
    var segSounds = Array.isArray(item.sounds) ? item.sounds : [];
    var entries = item[prop].map(function (c, idx) {
      var val = isSound ? String((c && typeof c === 'object' ? (c.label || c.text) : c) || '') : itemChoiceText(c);
      var hasAudio = !!(c && typeof c === 'object' && typeof c.audio === 'string' && c.audio);
      var isTarget = false;
      if (activity === 'isolation') isTarget = itemSoundsMatch(val, item.target);
      else if (activity === 'segmentation') isTarget = segSounds.some(function (s) { return itemSoundsMatch(val, s); });
      else if (activity === 'rhyming') isTarget = (c && typeof c === 'object' && (!!c.answer || !!c.ok)) || val.trim().toLowerCase() === targetLow;
      else if (activity === 'word_families' || activity === 'sound_sort') isTarget = !!(c && typeof c === 'object' && c.member);
      else isTarget = val.trim().toLowerCase() === targetLow;
      var display = isSound ? '/' + val + '/' : (singleLetter && item.capital ? val.toUpperCase() : val);
      return {
        idx: idx,
        value: val,
        display: display,
        isTarget: isTarget,
        hasAudio: hasAudio,
        audio: hasAudio ? c.audio : '',
        editable: !isTarget && !hasAudio,
      };
    });
    if (!entries.some(function (e) { return !e.isTarget; })) return null;
    return { prop: prop, isSound: isSound, singleLetter: singleLetter, entries: entries };
  }
  function applyDistractorEditsToItem(activity, item, editsForItem) {
    if (!item || !editsForItem || typeof editsForItem !== 'object') return item;
    var spec = getItemChoiceSpec(activity, item);
    if (!spec) return item;
    var arr = item[spec.prop];
    if (!Array.isArray(arr)) return item;
    Object.keys(editsForItem).forEach(function (rawIdx) {
      var idx = Number(rawIdx);
      var edit = editsForItem[rawIdx];
      if (!Number.isInteger(idx) || idx < 0 || idx >= arr.length || !edit) return;
      var meta = spec.entries[idx];
      // Never modify or overwrite a correct/target choice.
      if (!meta || meta.isTarget) return;
      var orig = arr[idx];
      if (typeof orig === 'string') {
        if (typeof edit.text === 'string' && edit.text.trim()) arr[idx] = edit.text;
      } else if (orig && typeof orig === 'object') {
        var next = Object.assign({}, orig);
        if (spec.isSound) {
          if (typeof edit.label === 'string' && edit.label) next.label = edit.label;
          if (typeof edit.audio === 'string' && edit.audio) next.audio = edit.audio;
        } else {
          if (typeof edit.text === 'string' && edit.text) next.text = edit.text;
          if (typeof edit.audio === 'string' && edit.audio) next.audio = edit.audio;
          if (activity === 'rhyming') { next.ok = false; next.answer = false; }
          if (activity === 'word_families' || activity === 'sound_sort') next.member = false;
        }
        arr[idx] = next;
      }
    });
    return item;
  }
  function validDistractorRing(activity, baseItem, currentItem, choiceIdx, pools) {
    var spec = getItemChoiceSpec(activity, currentItem);
    if (!spec) return [];
    var entry = spec.entries[choiceIdx];
    if (!entry || entry.isTarget) return [];
    var otherVals = spec.entries.filter(function (e) { return e.idx !== choiceIdx; }).map(function (e) { return e.value; });
    var otherLow = otherVals.map(function (v) { return v.trim().toLowerCase(); });
    var otherProns = otherVals.map(itemPronKey).filter(Boolean);
    var wordLow = String(currentItem.word || '').trim().toLowerCase();
    var targetLow = String(currentItem.target || currentItem.answer || '').trim().toLowerCase();
    var wordPron = itemPronKey(wordLow), targetPron = itemPronKey(targetLow);
    var curVal = entry.value;
    var ring = [], seen = Object.create(null);
    var addCand = function (key, cand) {
      var low = String(key || '').trim().toLowerCase();
      if (!low || seen[low]) return;
      seen[low] = true;
      ring.push(cand);
    };

    if (spec.isSound) {
      var segSounds = Array.isArray(currentItem.sounds) ? currentItem.sounds : [];
      var soundOk = function (lbl) {
        if (!lbl) return false;
        if (activity === 'isolation' && itemSoundsMatch(lbl, currentItem.target)) return false;
        if (activity === 'segmentation' && segSounds.some(function (s) { return itemSoundsMatch(lbl, s); })) return false;
        if (otherVals.some(function (o) { return itemSoundsMatch(lbl, o); })) return false;
        return true;
      };
      if (entry.hasAudio) addCand(curVal, { label: curVal, audio: entry.audio });
      var baseArr = baseItem && Array.isArray(baseItem[spec.prop]) ? baseItem[spec.prop] : [];
      var baseChoice = baseArr[choiceIdx];
      if (baseChoice && baseChoice.label && baseChoice.audio && soundOk(baseChoice.label)) addCand(baseChoice.label, { label: baseChoice.label, audio: baseChoice.audio });
      (pools.soundAudio || []).forEach(function (c) {
        if (soundOk(c.label)) addCand(c.label, { label: c.label, audio: c.audio });
      });
      return ring;
    }

    if (spec.singleLetter) {
      var isVowel = 'aeiou'.indexOf(targetLow) >= 0 || (targetLow === 'y' && !/[aeiou]/.test(wordLow));
      var letters = (isVowel ? 'aeiou' : 'bcdfghjklmnprstvwz').split('');
      var hiddenAt = Number.isInteger(currentItem.hiddenIndex) ? currentItem.hiddenIndex : -1;
      var letterOk = function (ch) {
        var low = String(ch || '').trim().toLowerCase();
        if (!/^[a-z]$/.test(low) || low === targetLow || otherLow.indexOf(low) >= 0) return false;
        if (hiddenAt >= 0 && wordLow && wordPron) {
          var spelled = wordLow.slice(0, hiddenAt) + low + wordLow.slice(hiddenAt + 1);
          var spPron = itemPronKey(spelled);
          if (spPron && spPron === wordPron) return false;
        }
        return true;
      };
      addCand(curVal, { text: curVal.toLowerCase() });
      var baseLet = baseItem && Array.isArray(baseItem.options) ? baseItem.options[choiceIdx] : '';
      if (baseLet && letterOk(baseLet)) addCand(baseLet, { text: String(baseLet).toLowerCase() });
      letters.forEach(function (ch) { if (letterOk(ch)) addCand(ch, { text: ch }); });
      return ring;
    }

    var wordOk = function (w) {
      var low = String(w || '').trim().toLowerCase();
      if (!low || low === wordLow || low === targetLow || otherLow.indexOf(low) >= 0) return false;
      var p = itemPronKey(low);
      if (p && ((wordPron && p === wordPron) || (targetPron && p === targetPron) || otherProns.indexOf(p) >= 0)) return false;
      if (activity === 'rhyming' && itemWordsRhyme(low, wordLow)) return false;
      if (activity === 'word_families') {
        var rime = String(currentItem.rime || '').trim().toLowerCase();
        if (rime && low.slice(-rime.length) === rime) return false;
        if (itemWordsRhyme(low, wordLow)) return false;
      }
      if (activity === 'sound_sort' && core && typeof core.edgeSound === 'function' && typeof core.soundKey === 'function') {
        var sEdge = core.edgeSound(low, currentItem.mode === 'last' ? 'last' : 'first');
        if (sEdge != null && core.soundKey(sEdge) === core.soundKey(currentItem.sound)) return false;
      }
      return true;
    };

    if (entry.hasAudio) {
      addCand(curVal, { text: curVal, audio: entry.audio });
      var baseList = baseItem && Array.isArray(baseItem[spec.prop]) ? baseItem[spec.prop] : [];
      var baseObj = baseList[choiceIdx];
      if (baseObj && baseObj.text && baseObj.audio && wordOk(baseObj.text)) addCand(baseObj.text, { text: baseObj.text, audio: baseObj.audio });
      (pools.wordAudio || []).forEach(function (c) {
        if (wordOk(c.text)) addCand(c.text, { text: c.text, audio: c.audio });
      });
      return ring;
    }

    addCand(curVal, { text: curVal });
    var baseTxt = baseItem && Array.isArray(baseItem[spec.prop]) ? itemChoiceText(baseItem[spec.prop][choiceIdx]) : '';
    if (baseTxt && wordOk(baseTxt)) addCand(baseTxt, { text: baseTxt });
    (pools.words || []).forEach(function (w) { if (wordOk(w)) addCand(w, { text: w }); });
    return ring;
  }
  function maxChoicesForActivity(activity) {
    if (activity === 'word_families' || activity === 'sound_sort' || activity === 'segmentation') return 6;
    return 4;
  }
  function makeDistractorChoiceObject(activity, spec, sampleArr, cand) {
    var sample = Array.isArray(sampleArr) && sampleArr.length ? sampleArr[0] : null;
    if (typeof sample === 'string') return String(cand.text || '');
    if (spec.isSound) return { label: String(cand.label || ''), audio: String(cand.audio || '') };
    var obj = { text: String(cand.text || '') };
    if (cand.audio) obj.audio = String(cand.audio);
    if (activity === 'rhyming') { obj.ok = false; obj.answer = false; }
    if (activity === 'word_families' || activity === 'sound_sort') obj.member = false;
    return obj;
  }
  function applyAllChoiceEditsToItem(activity, item, key) {
    var editsForItem = itemEdits.distractorEdits && itemEdits.distractorEdits[key];
    if (editsForItem) applyDistractorEditsToItem(activity, item, editsForItem);
    var spec = getItemChoiceSpec(activity, item);
    if (!spec) return item;
    var arr = item[spec.prop];
    if (!Array.isArray(arr)) return item;
    var removedMap = itemEdits.removedChoices && itemEdits.removedChoices[key];
    if (removedMap && typeof removedMap === 'object') {
      var nextArr = [];
      var keptCount = arr.length;
      for (var i = 0; i < arr.length; i++) {
        var meta = spec.entries[i];
        if (removedMap[i] && meta && !meta.isTarget && keptCount > 2) {
          keptCount--;
          continue;
        }
        nextArr.push(arr[i]);
      }
      item[spec.prop] = nextArr;
      arr = nextArr;
    }
    var addedList = itemEdits.addedChoices && itemEdits.addedChoices[key];
    if (Array.isArray(addedList) && addedList.length) {
      var maxC = maxChoicesForActivity(activity);
      addedList.forEach(function (cand) {
        if (!cand || arr.length >= maxC) return;
        arr.push(makeDistractorChoiceObject(activity, spec, arr, cand));
      });
    }
    return item;
  }
  function validAddDistractorCandidates(activity, currentItem, pools) {
    var spec = getItemChoiceSpec(activity, currentItem);
    if (!spec) return [];
    var arr = currentItem[spec.prop];
    if (!Array.isArray(arr) || arr.length >= maxChoicesForActivity(activity)) return [];
    var allVals = spec.entries.map(function (e) { return e.value; });
    var allLow = allVals.map(function (v) { return v.trim().toLowerCase(); });
    var allProns = allVals.map(itemPronKey).filter(Boolean);
    var wordLow = String(currentItem.word || '').trim().toLowerCase();
    var targetLow = String(currentItem.target || currentItem.answer || '').trim().toLowerCase();
    var wordPron = itemPronKey(wordLow), targetPron = itemPronKey(targetLow);
    var out = [], seen = Object.create(null);
    var addCand = function (k, cand) {
      var low = String(k || '').trim().toLowerCase();
      if (!low || seen[low]) return;
      seen[low] = true;
      out.push(cand);
    };
    if (spec.isSound) {
      var segSounds = Array.isArray(currentItem.sounds) ? currentItem.sounds : [];
      (pools.soundAudio || []).forEach(function (c) {
        if (!c || !c.label || !c.audio) return;
        if (activity === 'isolation' && itemSoundsMatch(c.label, currentItem.target)) return;
        if (activity === 'segmentation' && segSounds.some(function (s) { return itemSoundsMatch(c.label, s); })) return;
        if (allVals.some(function (o) { return itemSoundsMatch(c.label, o); })) return;
        addCand(c.label, { label: c.label, audio: c.audio });
      });
      return out;
    }
    if (spec.singleLetter) {
      var isVowel = 'aeiou'.indexOf(targetLow) >= 0 || (targetLow === 'y' && !/[aeiou]/.test(wordLow));
      var letters = (isVowel ? 'aeiou' : 'bcdfghjklmnprstvwz').split('');
      var hiddenAt = Number.isInteger(currentItem.hiddenIndex) ? currentItem.hiddenIndex : -1;
      letters.forEach(function (ch) {
        if (ch === targetLow || allLow.indexOf(ch) >= 0) return;
        if (hiddenAt >= 0 && wordLow && wordPron) {
          var spelled = wordLow.slice(0, hiddenAt) + ch + wordLow.slice(hiddenAt + 1);
          var spPron = itemPronKey(spelled);
          if (spPron && spPron === wordPron) return;
        }
        addCand(ch, { text: ch });
      });
      return out;
    }
    var needsAudio = spec.entries.some(function (e) { return e.hasAudio; });
    var wordOk = function (w) {
      var low = String(w || '').trim().toLowerCase();
      if (!low || low === wordLow || low === targetLow || allLow.indexOf(low) >= 0) return false;
      var p = itemPronKey(low);
      if (p && ((wordPron && p === wordPron) || (targetPron && p === targetPron) || allProns.indexOf(p) >= 0)) return false;
      if (activity === 'rhyming' && itemWordsRhyme(low, wordLow)) return false;
      if (activity === 'word_families') {
        var rime = String(currentItem.rime || '').trim().toLowerCase();
        if (rime && low.slice(-rime.length) === rime) return false;
        if (itemWordsRhyme(low, wordLow)) return false;
      }
      if (activity === 'sound_sort' && core && typeof core.edgeSound === 'function' && typeof core.soundKey === 'function') {
        var sEdge = core.edgeSound(low, currentItem.mode === 'last' ? 'last' : 'first');
        if (sEdge != null && core.soundKey(sEdge) === core.soundKey(currentItem.sound)) return false;
      }
      return true;
    };
    if (needsAudio) {
      (pools.wordAudio || []).forEach(function (c) {
        if (c && c.text && c.audio && wordOk(c.text)) addCand(c.text, { text: c.text, audio: c.audio });
      });
      return out;
    }
    (pools.words || []).forEach(function (w) { if (wordOk(w)) addCand(w, { text: w }); });
    return out;
  }
  function itemEditStats() {
    var blocks = baseLesson && Array.isArray(baseLesson.blocks) ? baseLesson.blocks : [];
    var total = 0, removed = 0;
    blocks.forEach(function (block) {
      (Array.isArray(block.items) ? block.items : []).forEach(function (item, idx) {
        total++;
        if (itemEdits.omitted[itemEditKey(block, item, idx)]) removed++;
      });
    });
    var origOrder = blocks.map(function (b) { return String(b.activity || ''); });
    var curOrder = itemEdits.sectionOrder.length === origOrder.length ? itemEdits.sectionOrder : origOrder;
    var sectionsReordered = origOrder.some(function (act, i) { return curOrder[i] !== act; });
    var distractorCount = 0;
    Object.keys(itemEdits.distractorEdits).forEach(function (k) {
      var map = itemEdits.distractorEdits[k];
      if (map && typeof map === 'object') distractorCount += Object.keys(map).length;
    });
    Object.keys(itemEdits.removedChoices || {}).forEach(function (k) {
      var map = itemEdits.removedChoices[k];
      if (map && typeof map === 'object') distractorCount += Object.keys(map).length;
    });
    Object.keys(itemEdits.addedChoices || {}).forEach(function (k) {
      var list = itemEdits.addedChoices[k];
      if (Array.isArray(list)) distractorCount += list.length;
    });
    return {
      total: total,
      active: total - removed,
      removed: removed,
      sectionsReordered: sectionsReordered,
      distractorCount: distractorCount,
      hasEdits: removed > 0 || sectionsReordered || distractorCount > 0,
    };
  }
  function buildEditedLesson() {
    var cloned = cloneLessonStructure(baseLesson);
    if (!cloned || !Array.isArray(cloned.blocks)) return null;
    var blockByAct = Object.create(null);
    cloned.blocks.forEach(function (b) { blockByAct[String(b.activity || '')] = b; });
    var orderedActs = itemEdits.sectionOrder.length ? itemEdits.sectionOrder : cloned.blocks.map(function (b) { return String(b.activity || ''); });
    var keptIds = Object.create(null), nextBlocks = [];
    orderedActs.forEach(function (act) {
      var block = blockByAct[act];
      if (!block) return;
      var items = (Array.isArray(block.items) ? block.items : []).reduce(function (acc, item, idx) {
        var key = itemEditKey(block, item, idx);
        if (itemEdits.omitted[key]) return acc;
        applyAllChoiceEditsToItem(act, item, key);
        keptIds[String(item.id)] = true;
        acc.push(item);
        return acc;
      }, []);
      if (items.length) {
        block.items = items;
        nextBlocks.push(block);
      }
    });
    cloned.blocks = nextBlocks;
    var stats = itemEditStats();
    if (stats.sectionsReordered) {
      delete cloned.sequence;
    } else if (Array.isArray(cloned.sequence)) {
      cloned.sequence = cloned.sequence.filter(function (id) { return !!keptIds[String(id)]; });
      if (!cloned.sequence.length) delete cloned.sequence;
    }
    if (stats.hasEdits) {
      var sig = JSON.stringify([orderedActs, Object.keys(itemEdits.omitted).sort(), itemEdits.distractorEdits, itemEdits.removedChoices || {}, itemEdits.addedChoices || {}]);
      cloned.revision = String(cloned.revision || 'v1') + 'e' + shortEditHash(sig);
    }
    return cloned;
  }
  function itemPreviewText(activity, item) {
    if (!item || typeof item !== 'object') return '';
    var word = String(item.word || '').trim();
    if (activity === 'isolation') {
      var pos = item.positionName || (item.position === 0 ? 'first' : ((loader.DEFAULT_LABELS && loader.DEFAULT_LABELS.ordinals && loader.DEFAULT_LABELS.ordinals[item.position]) || ('#' + (Number(item.position || 0) + 1))));
      return pos.charAt(0).toUpperCase() + pos.slice(1) + ' sound: /' + String(item.target || '') + '/';
    }
    if (activity === 'blending') {
      var ph = dictionary && typeof dictionary.lookup === 'function' ? dictionary.lookup(word.toLowerCase())[0] : null;
      return ph && ph.length ? 'Blend ' + Array.prototype.map.call(ph, function (s) { return '/' + s + '/'; }).join(' ') + ' \u2192 ' + (item.target || word) : 'Blend sounds \u2192 ' + (item.target || word);
    }
    if (activity === 'segmentation') {
      return 'Break into sounds: ' + (Array.isArray(item.sounds) ? item.sounds.map(function (s) { return '/' + s + '/'; }).join(' ') : String(item.target || ''));
    }
    if (activity === 'counting') return 'Count sounds: ' + String(item.target || '');
    if (activity === 'mapping') return 'Map graphemes: ' + (Array.isArray(item.graphemes) ? item.graphemes.join(' \u00b7 ') : String(item.target || ''));
    if (activity === 'missing_letter') {
      var blanked = Array.isArray(item.letters) ? item.letters.map(function (ch, i) { return i === item.hiddenIndex ? '_' : ch; }).join('') : word;
      var ans = item.capital ? String(item.target || '').toUpperCase() : String(item.target || '');
      return 'Missing letter: ' + blanked + ' (' + ans + ')';
    }
    if (activity === 'orthography') return 'Spell with tiles: ' + String(item.target || word);
    if (activity === 'word_scramble') return 'Unscramble ' + (Array.isArray(item.letters) ? item.letters.join(', ') : '') + ' \u2192 ' + String(item.target || word);
    if (activity === 'spelling_bee') return 'Listen and type: ' + String(item.target || word);
    if (activity === 'letter_tracing') return 'Trace: ' + (Array.isArray(item.parts) ? item.parts.map(function (p) { return p.letter; }).join(', ') : String(item.letter || ''));
    if (activity === 'rhyming') return 'Rhymes with ' + word + ' \u2192 ' + String(item.target || '');
    if (activity === 'word_families') return '-' + String(item.rime || '') + ' family \u2192 ' + String(item.target || '');
    if (activity === 'sound_sort') return (item.mode === 'last' ? 'Ends' : 'Starts') + ' with /' + String(item.sound || '') + '/ \u2192 ' + String(item.target || '');
    if (activity === 'syllable_blending') return 'Blend syllables \u2192 ' + String(item.target || word);
    if (activity === 'syllable_counting') return 'Count syllables: ' + String(item.target || '');
    if (activity === 'manipulation') return (item.instructionText ? String(item.instructionText) + ' \u2192 ' : 'Sound swap \u2192 ') + String(item.target || '');
    if (activity === 'decoding') return 'Read and match picture: ' + String(item.printed || word);
    return item.target ? 'Answer: ' + String(item.target) : '';
  }
  function renderStep3Output(lesson, manifest, baseHtml, finalHtml, outLines) {
    var blob = new Blob([finalHtml], { type: 'text/html' });
    if (fileUrl) { try { URL.revokeObjectURL(fileUrl); } catch (_) {} fileUrl = ''; }
    try { fileUrl = URL.createObjectURL(blob); } catch (_) { fileUrl = ''; }
    built = { html: finalHtml, baseHtml: baseHtml, title: manifest.title, total: manifest.items.total, name: fileName(manifest.title, manifest.learnerLabel), bytes: blob.size };
    lastLesson = lesson || null;
    lastManifest = manifest || null;
    drawOrder();
    var total = manifest.items.total;
    setText('summary-facts', count(total, 'question') + '. About ' + count(Math.ceil(total / 2), 'minute') + '. ' + fileSize(built.bytes) + '.');
    setText('size-warn', built.bytes >= LARGE_FILE_BYTES ? LARGE_FILE_SAID : '');
    show('size-warn', built.bytes >= LARGE_FILE_BYTES);
    var usedNow = manifest.words.used, byLabel = groupsOn() && picked && picked.parts ? picked.parts.map(function (part) {
      var here = part.words.filter(function (word) { return usedNow.indexOf(word) >= 0; });
      return here.length ? part.label + ': ' + here.join(', ') : '';
    }).filter(Boolean) : [];
    setText('sum-words', count(usedNow.length, 'word') + ': ' + (byLabel.length > 1 ? byLabel.join('. ') : usedNow.join(', ')) + '.');
    var soundsCheckEl = $('sum-sounds-check');
    if (soundsCheckEl) {
      soundsCheckEl.textContent = '';
      if (usedNow.length) {
        var checkedWords = usedNow.filter(function (w) { return !!(mine[w] && mine[w].sounds); });
        var uncheckedWords = usedNow.filter(function (w) { return !(mine[w] && mine[w].sounds); });
        var checkedLabel = checkedWords.length === 1 ? '1 word uses sounds you checked.' : checkedWords.length + ' words use sounds you checked.';
        var dictLabel = uncheckedWords.length === 1 ? '1 uses the sound dictionary.' : uncheckedWords.length + ' use the sound dictionary.';
        soundsCheckEl.appendChild(document.createTextNode(checkedLabel + ' ' + dictLabel));
        if (uncheckedWords.length && wordPanel) {
          soundsCheckEl.appendChild(document.createTextNode(' '));
          var firstUnchecked = uncheckedWords[0];
          var checkLink = el('button', 'btn btn-text btn-small', 'Check ' + firstUnchecked);
          checkLink.type = 'button';
          checkLink.id = 'sum-check-first-sound';
          checkLink.addEventListener('click', function () {
            goTo(2, false);
            var targetBtn = document.querySelector('button[aria-label="Edit this word: ' + firstUnchecked + '"]')
              || Array.prototype.find.call(document.querySelectorAll('#own-list li'), function (li) {
                var w = li.querySelector('.w'); return w && w.textContent === firstUnchecked;
              });
            if (targetBtn && targetBtn.tagName === 'LI') targetBtn = targetBtn.querySelector('.e button');
            if (targetBtn) {
              targetBtn.click();
              var openPanel = (pickOpen && pickOpen.word === firstUnchecked ? pickOpen : null)
                || ownOpen[firstUnchecked]
                || (listPanel && listPanel.word === firstUnchecked ? listPanel.panel : null);
              if (openPanel && typeof openPanel.openSoundsEditor === 'function') openPanel.openSoundsEditor();
            }
          });
          soundsCheckEl.appendChild(checkLink);
        }
        soundsCheckEl.hidden = false;
      } else {
        soundsCheckEl.hidden = true;
      }
    }
    var helpSumEl = $('sum-help-mode');
    if (helpSumEl) {
      var hpNow = currentHelpPlan();
      var phNow = String((state && state.phase) || '').trim();
      var helpParts = [];
      if (hpNow) {
        // 2026-12-07: one name for each help mode, the same as its radio in step 1.
        var HELP_MODE_LABELS = { practice: 'Guided practice', dynamic: 'Dynamic check', check: 'Check (no help)', custom: 'Choose myself' };
        var modeLbl = HELP_MODE_LABELS[hpNow.mode] || hpNow.mode;
        var modeBits = [];
        if (hpNow.mode === 'dynamic') modeBits.push(hpNow.format === 'sandwich' ? 'Try, teach, try again' : 'Help as they go');
        if (hpNow.ladder === 'short' && !(hpNow.mode === 'dynamic' && hpNow.format === 'sandwich')) modeBits.push('shorter step-by-step help');
        if (modeBits.length) modeLbl += ' (' + modeBits.join(', ') + ')';
        helpParts.push('Help: ' + modeLbl);
        // Said in the summary too: a file made with teaching that none of its activities can use.
        var teachesNow = hpNow.mode !== 'check' && hpNow.afterMiss !== false;
        if (teachesNow && !TEACHING_NAMED_ACTS.some(function (id) { return state.activities.indexOf(id) >= 0; })) {
          helpParts.push('No teaching on a miss: none of these activities use it');
        }
      }
      if (phNow) helpParts.push('Phase: ' + phNow);
      // 2026-12-07 (round 4): no score at the end, extra chips in Break it Down, matched second try, when in force.
      helpParts = helpParts.concat(extraOptionParts());
      // 2026-12-08 (round 6): follow-up words changed with "Use another word", only when this file has some.
      helpParts = helpParts.concat(followUpChangeParts(followUpMade));
      helpSumEl.textContent = helpParts.length ? (helpParts.join(' \u00b7 ') + '.') : '';
      helpSumEl.hidden = !helpParts.length;
    }
    var stats = baseLesson ? itemEditStats() : { sectionsReordered: false };
    var actOrder = stats.sectionsReordered && itemEdits.sectionOrder.length ? itemEdits.sectionOrder.concat(manifest.activities.asked.filter(function (id) { return itemEdits.sectionOrder.indexOf(id) < 0; })) : manifest.activities.asked;
    // 2026-12-09: different words in each activity: each line names that activity's words, as the file has them.
    var splitMade = !!(manifest.split && lesson && Array.isArray(lesson.blocks));
    drawList('sum-activities', actOrder.map(function (id) {
      var n = manifest.items.byActivity[id] || 0;
      var block = splitMade && n ? lesson.blocks.filter(function (b) { return b.activity === id; })[0] : null;
      var its = block ? block.items.map(function (it) { return String(it.word || ''); }).filter(function (w, i, all) { return w && all.indexOf(w) === i; }) : [];
      return core.activityLabel(id) + ': ' + (n ? count(n, 'question') + (its.length ? ': ' + its.join(', ') : '') : 'none (see Left out)') + '.';
    }));
    if (splitMade && manifest.split.shared.length) $('sum-activities').querySelector('ul').appendChild(el('li', '', 'In more than one activity, as there were too few words: ' + manifest.split.shared.join(', ') + '.'));
    drawList('sum-out', outLines.length ? outLines : [splitMade ? 'Nothing. Each activity has its own words.' : 'Nothing. Every word is in every activity you chose.']);
    var omitCount = Object.keys(previewOmit).length, swapCount = Object.keys(previewSeeds).length;
    if (omitCount || swapCount) {
      var previewParts = [];
      if (omitCount) previewParts.push(count(omitCount, 'question') + ' removed in Preview');
      if (swapCount) previewParts.push(count(swapCount, 'question') + ' updated in Preview');
      var previewNote = el('p', 'result-sub', previewParts.join('; ') + '. ');
      var restoreBtn = el('button', 'btn btn-text btn-small', 'Restore');
      restoreBtn.type = 'button';
      restoreBtn.id = 'preview-restore';
      restoreBtn.addEventListener('click', function () {
        previewOmit = {};
        previewSeeds = {};
        makeSoon(0);
      });
      previewNote.appendChild(restoreBtn);
      $('sum-out').appendChild(previewNote);
    }
    if (manifest.pictures && (manifest.pictures.symbols || manifest.pictures.counts.teacher)) drawPictures(manifest.pictures.counts);
    show('summary', true);
    show('summary-more', true);
    if (fileUrl) {
      $('try').setAttribute('href', TRY_PAGE + '#' + fileUrl);
      show('try', true);
      var handoff = window.AlloPacketHandoff;
      if (!inPreviewAction && handoff && typeof handoff.hostPreview === 'function') {
        if (previewSession) previewSession.update({ url: fileUrl, html: built.html });
        else previewSession = handoff.hostPreview({ url: fileUrl, html: built.html, describe: describePreview, onAction: onPreviewAction });
      }
    }
    show('save', true);
    syncWsPreteachLinks();
    syncStoryTrailLink();
    setText('practice-now', state.helpMode === 'check' || state.helpMode === 'dynamic' ? 'Open check' : 'Practice now');
    var actionsRow = $('save') && $('save').parentNode;
    if (actionsRow && window.AlloPacketHandoff && typeof window.AlloPacketHandoff.mountAddToPlaylistButton === 'function') {
      var plBtn = window.AlloPacketHandoff.mountAddToPlaylistButton(actionsRow, function () {
        return built && built.html ? { name: built.name || '', bytes: built.html } : null;
      });
      if (plBtn) plBtn.hidden = false;
    }
    if (actionsRow && window.AlloPacketHandoff && typeof window.AlloPacketHandoff.renderReadinessBar === 'function') {
      var hpReady = currentHelpPlan();
      var readyModeMap = { practice: 'Guided practice', dynamic: 'Dynamic check', check: 'Check', custom: 'Choose myself' };
      var readyModeLbl = hpReady && hpReady.mode ? (readyModeMap[hpReady.mode] || hpReady.mode) : 'Practice';
      var wsGlossCount = Object.keys(cleanGlossaryObj(state.bilingualGlossary)).length;
      window.AlloPacketHandoff.renderReadinessBar(actionsRow, {
        homeLanguages: cleanHomeLanguages(state.homeLanguages),
        stationMode: !!state.stationMode,
        qrSealed: !!(autoQrCtrl && typeof autoQrCtrl.isOn === 'function' && autoQrCtrl.isOn()),
        extra: readyModeLbl
          + (wsGlossCount ? (' \u00b7 ' + wsGlossCount + (wsGlossCount === 1 ? ' glossary term' : ' glossary terms')) : ''),
      });
    }
    if ($('summary-more') && window.AlloPacketHandoff && typeof window.AlloPacketHandoff.mountSummaryCopyButton === 'function') {
      window.AlloPacketHandoff.mountSummaryCopyButton($('summary-more'), {
        id: 'ws-copy-summary',
        append: true,
        getText: function () {
          if (!built || !lastManifest) return '';
          var langs = cleanHomeLanguages(state.homeLanguages);
          var langTxt = langs.length ? langs.join(', ').toUpperCase() : 'English only';
          var wordsTxt = ($('sum-words') && $('sum-words').textContent) || count((lastManifest.words && lastManifest.words.used && lastManifest.words.used.length) || 0, 'word');
          var actsTxt = (lastManifest.activities && Array.isArray(lastManifest.activities.asked) ? lastManifest.activities.asked : []).map(function (id) {
            var n = (lastManifest.items && lastManifest.items.byActivity && lastManifest.items.byActivity[id]) || 0;
            return core.activityLabel(id) + ' (' + n + ')';
          }).join(', ');
          var helpTxt = ($('sum-help-mode') && !$('sum-help-mode').hidden && $('sum-help-mode').textContent) || '';
          var qrOn = !!(autoQrCtrl && typeof autoQrCtrl.isOn === 'function' && autoQrCtrl.isOn());
          var lines = [
            'AlloFlow phonics and sound practice \u2014 ' + (built.title || 'Phonics and sound practice'),
            'Summary: ' + count(built.total, 'question') + ' \u00b7 About ' + count(Math.ceil(built.total / 2), 'minute') + ' \u00b7 ' + fileSize(built.bytes),
            'Words: ' + wordsTxt,
          ];
          if (actsTxt) lines.push('Activities: ' + actsTxt);
          if (helpTxt) lines.push(helpTxt);
          var hpCur = currentHelpPlan();
          var isWsCheck = !!(hpCur && hpCur.mode === 'check');
          lines.push(isWsCheck
            ? 'Check integrity: hints, worked examples, and bilingual glossary omitted in Check mode.'
            : 'Practice scaffolds: optional worked-example toggle available across activities.');
          lines.push('File: ' + (built.name || ('word-sounds' + '.html')));
          var glossN = isWsCheck ? 0 : Object.keys(cleanGlossaryObj(state.bilingualGlossary)).length;
          lines.push('Home languages: ' + langTxt + (glossN ? (' \u00b7 Glossary: ' + count(glossN, 'term')) : '') + ' \u00b7 Station Mode: ' + (state.stationMode ? 'On' : 'Off') + ' \u00b7 Sealed QR: ' + (qrOn ? 'Enabled' : 'Off'));
          lines.push('Runs offline in any browser with no internet connection.');
          return lines.join('\n');
        },
      });
    }
    var hasAudioClips = !!(lastLesson && lastLesson.audio && Object.keys(lastLesson.audio).length > 0);
    show('worksheet-audio', !!(hasAudioClips && window.AlloPacketPrintCards && typeof window.AlloPacketPrintCards.openWorksheetAudio === 'function'));
    show('download-bundle', !!(window.AlloPacketZip && typeof window.AlloPacketZip.create === 'function' && window.AlloPacketPrintCards && typeof window.AlloPacketPrintCards.buildWordSoundsWorksheetHtml === 'function'));
    var srLink = $('open-symbol-runner');
    if (srLink) {
      var srWords = usedNow.filter(function (w) { return /^[a-z0-9]{1,20}$/i.test(w); }).slice(0, 30);
      if (srWords.length >= 2) {
        srLink.setAttribute('href', 'packets-symbol-runner.html#symbols=' + srWords.join(','));
        srLink.hidden = false;
      } else {
        srLink.setAttribute('href', 'packets-symbol-runner.html');
        srLink.hidden = true;
      }
    }
    var tpLink = $('open-typing-practice');
    if (tpLink) {
      var tpWords = usedNow.map(function (w) { return String(w || '').trim(); }).filter(Boolean).slice(0, 40);
      var tpJoined = tpWords.join(' ');
      // Keep the last word whole within the typing link limit.
      while (tpJoined.length > 500 && tpWords.length) {
        tpWords.pop();
        tpJoined = tpWords.join(' ');
      }
      if (tpWords.length >= 2 && tpJoined.length >= 5) {
        var tpLabel = practiceLinkTitle(($('f-title') && $('f-title').value) || '', 60) || 'Word Sounds words';
        tpLink.setAttribute('href', 'packets-typing.html#custom=' + encodeURIComponent(tpJoined) + '&customLabel=' + encodeURIComponent(tpLabel) + '&zen=1');
        setText('typing-practice-label', 'Practice typing · ' + tpWords.length + ' words');
        tpLink.hidden = false;
      } else {
        tpLink.setAttribute('href', 'packets-typing.html');
        tpLink.hidden = true;
      }
    }
    var readyMsg = 'The file is ready: ' + count(total, 'question') + ', ' + fileSize(built.bytes) + '.';
    setText('making-said', readyMsg);
    announce(readyMsg);
    var sumEl = $('summary');
    if (sumEl) sumEl.setAttribute('data-cvd-cue', 'ready');
    var bpEl = $('build-problem');
    if (bpEl) bpEl.setAttribute('data-cvd-cue', 'error');
    drawBatch();
    openPendingScript();
  }
  function applyItemEdits(announcement, focusSpec) {
    if (!baseLesson || !baseResult) return;
    var stats = itemEditStats();
    if (!stats.hasEdits) {
      var origLesson = cloneLessonStructure(baseLesson);
      var origManifest = cloneJson(baseResult.manifest);
      var origBaseHtml = baseResult.baseHtml;
      var learnerNow = codeNameNow();
      var origFinalHtml = learnerNow === (origManifest.learnerLabel || '') && baseResult.html
        ? baseResult.html
        : (typeof builder.withCodeName === 'function' ? builder.withCodeName(origBaseHtml, learnerNow) : origBaseHtml);
      origManifest.learnerLabel = learnerNow;
      renderStep3Output(origLesson, origManifest, origBaseHtml, origFinalHtml, baseResult.outLines.slice());
      drawItemEditor(focusSpec);
      saveItemChanges();
      if (announcement) setText('ws-item-editor-said', announcement);
      return;
    }
    var editedLesson = buildEditedLesson();
    if (!editedLesson || !editedLesson.blocks.length) {
      setText('ws-item-editor-said', 'Keep at least 1 item in the file.');
      return;
    }
    var editedManifest = cloneJson(baseResult.manifest);
    var byActivity = {};
    (editedManifest.activities.asked || []).forEach(function (id) { byActivity[id] = 0; });
    editedLesson.blocks.forEach(function (b) { byActivity[b.activity] = b.items.length; });
    var total = Object.keys(byActivity).reduce(function (sum, id) { return sum + (byActivity[id] || 0); }, 0);
    var activeWords = [];
    (baseResult.manifest.words.used || []).forEach(function (w) {
      var low = String(w).toLowerCase();
      var present = editedLesson.blocks.some(function (b) {
        return b.items.some(function (it) { return String(it.word || '').toLowerCase() === low; });
      });
      if (present && activeWords.indexOf(w) < 0) activeWords.push(w);
    });
    editedManifest.items = { total: total, byActivity: byActivity };
    editedManifest.words = { asked: editedManifest.words.asked.slice(), used: activeWords };
    editedManifest.activities = { asked: editedManifest.activities.asked.slice(), built: editedLesson.blocks.map(function (b) { return b.activity; }) };
    if (editedManifest.packet) editedManifest.packet.version = editedLesson.revision;
    editedManifest.learnerLabel = codeNameNow();

    var editBuildOpts = { core: core, attributions: editedManifest.attributions || [] };
    var editHomeLangs = cleanHomeLanguages(state.homeLanguages);
    var editHelpPlan = currentHelpPlan();
    var editIsCheck = state.helpMode === 'check' || (editHelpPlan && editHelpPlan.mode === 'check');
    var editGloss = editIsCheck ? {} : cleanGlossaryObj(state.bilingualGlossary);
    var editHasGloss = !editIsCheck && Object.keys(editGloss).length > 0;
    if (state.stationMode) editBuildOpts.stationMode = true;
    if (state.includeAttribution === false) editBuildOpts.includeAttribution = false;
    if (editHomeLangs.length) editBuildOpts.homeLanguages = editHomeLangs;
    if (editHasGloss) editBuildOpts.bilingualGlossary = editGloss;
    if ((editBuildOpts.stationMode || editBuildOpts.homeLanguages || editHasGloss) && window.AlloPacketStationBilingual) {
      editBuildOpts.stationBilingual = window.AlloPacketStationBilingual;
    }
    var editLoader = autoQrCtrl ? autoQrCtrl.wrapLoader(loader) : loader;
    var rawHtml = editLoader.buildHtml(editedLesson, editBuildOpts);
    var extra = cloneJson(baseResult.packetExtra || {});
    if (extra.builder && typeof extra.builder === 'object') {
      extra.builder.words = activeWords.length;
      extra.builder.items = total;
      if (stats.sectionsReordered) delete extra.builder.order;
    }
    var nextBaseHtml = patchHtmlPacketManifest(rawHtml, extra);
    var nextFinalHtml = typeof builder.withCodeName === 'function' ? builder.withCodeName(nextBaseHtml, editedManifest.learnerLabel) : nextBaseHtml;
    var nextOut = baseResult.outLines.slice();
    if (stats.removed > 0) nextOut.push(count(stats.removed, 'item') + ' removed in Review & customize items.');
    renderStep3Output(editedLesson, editedManifest, nextBaseHtml, nextFinalHtml, nextOut);
    drawItemEditor(focusSpec);
    saveItemChanges();
    if (announcement) setText('ws-item-editor-said', announcement);
  }
  function drawItemEditor(focusSpec) {
    var box = $('ws-item-editor'), host = $('ws-item-list');
    if (!box || !host) return;
    if (!baseLesson || !Array.isArray(baseLesson.blocks) || !baseLesson.blocks.length) {
      resetItemEditorUi();
      return;
    }
    box.hidden = false;
    var stats = itemEditStats();
    var summaryParts = [];
    if (stats.removed > 0) summaryParts.push(stats.removed + ' removed');
    if (stats.sectionsReordered) summaryParts.push('reordered');
    if (stats.distractorCount > 0) summaryParts.push(count(stats.distractorCount, 'choice') + ' edited');
    setText('ws-item-editor-now', summaryParts.length ? summaryParts.join(', ') : 'All ' + count(stats.total, 'item') + ' active');
    show('ws-item-reset', stats.hasEdits);

    var pools = collectLessonPools(baseLesson);
    var blockByAct = Object.create(null);
    baseLesson.blocks.forEach(function (b) { blockByAct[String(b.activity || '')] = b; });
    var orderedActs = itemEdits.sectionOrder.length ? itemEdits.sectionOrder : baseLesson.blocks.map(function (b) { return String(b.activity || ''); });
    var multiSec = orderedActs.length >= 2;
    host.textContent = '';

    orderedActs.forEach(function (act, secIdx) {
      var block = blockByAct[act];
      if (!block || !Array.isArray(block.items)) return;
      var secTitle = core.activityLabel(act);
      var secTotal = block.items.length;
      var secActive = block.items.filter(function (it, idx) { return !itemEdits.omitted[itemEditKey(block, it, idx)]; }).length;

      var secEl = el('div', 'ws-ie-section');
      secEl.setAttribute('data-ie-section', act);
      var head = el('div', 'ws-ie-sec-head');
      var meta = el('div', 'ws-ie-sec-meta');
      meta.appendChild(el('h3', 'ws-ie-sec-title', secTitle));
      meta.appendChild(el('span', 'ws-ie-sec-count', secActive + ' of ' + count(secTotal, 'item')));
      head.appendChild(meta);
      if (multiSec) {
        var actions = el('div', 'ws-ie-sec-actions');
        [['up', 'Move up', secIdx === 0], ['down', 'Move down', secIdx === orderedActs.length - 1]].forEach(function (spec) {
          var btn = el('button', 'btn btn-small ws-ie-move', spec[1]);
          btn.type = 'button';
          btn.setAttribute('data-ie-move', spec[0]);
          btn.setAttribute('data-ie-activity', act);
          btn.setAttribute('aria-label', spec[1] + ': ' + secTitle);
          btn.disabled = spec[2];
          actions.appendChild(btn);
        });
        head.appendChild(actions);
      }
      secEl.appendChild(head);

      var list = el('ol', 'ws-ie-items');
      var activeNum = 0;
      block.items.forEach(function (baseItem, idx) {
        var key = itemEditKey(block, baseItem, idx);
        var omitted = !!itemEdits.omitted[key];
        var currentItem = cloneJson(baseItem);
        applyAllChoiceEditsToItem(act, currentItem, key);
        if (!omitted) activeNum++;
        var wordLabel = String(currentItem.word || currentItem.target || '');

        var row = el('li', 'ws-ie-item' + (omitted ? ' is-omitted' : ''));
        row.setAttribute('data-ie-item', key);
        var mainRow = el('div', 'ws-ie-item-main');
        mainRow.appendChild(el('span', 'ws-ie-num', omitted ? '\u2014' : '#' + activeNum));
        mainRow.appendChild(el('span', 'ws-ie-target', wordLabel));
        mainRow.appendChild(el('span', 'ws-ie-preview', itemPreviewText(act, currentItem)));
        if (omitted) mainRow.appendChild(el('span', 'ws-ie-badge', 'Removed'));
        var toggleBtn = el('button', 'btn btn-small ws-ie-toggle', omitted ? 'Restore' : 'Remove');
        toggleBtn.type = 'button';
        toggleBtn.setAttribute('data-ie-toggle', key);
        toggleBtn.setAttribute('aria-label', (omitted ? 'Restore ' : 'Remove ') + (wordLabel || 'item ' + (idx + 1)) + ' in ' + secTitle);
        mainRow.appendChild(toggleBtn);
        row.appendChild(mainRow);

        if (!omitted) {
          var choiceSpec = getItemChoiceSpec(act, currentItem);
          if (choiceSpec) {
            var targets = choiceSpec.entries.filter(function (e) { return e.isTarget; });
            var distractors = choiceSpec.entries.filter(function (e) { return !e.isTarget; });
            var totalChoices = choiceSpec.entries.length;
            var addCands = validAddDistractorCandidates(act, currentItem, pools);
            if (distractors.length) {
              var distWrap = el('div', 'ws-ie-distractors');
              distWrap.setAttribute('data-ie-choices', key);
              distWrap.appendChild(el('span', 'ws-ie-dist-label', 'Edit choices:'));
              var distList = el('ul', 'ws-ie-dist-list');
              targets.forEach(function (tEntry) {
                var tChip = el('li', 'ws-ie-dist-chip ws-ie-correct-chip');
                tChip.setAttribute('data-ie-correct', key);
                tChip.appendChild(el('span', 'ws-ie-dist-val', tEntry.display + ' (Correct, locked)'));
                distList.appendChild(tChip);
              });
              distractors.forEach(function (entry, dIdx) {
                var ring = validDistractorRing(act, baseItem, currentItem, entry.idx, pools);
                var chip = el('li', 'ws-ie-dist-chip' + (entry.editable ? ' ws-ie-dist-editable' : ''));
                if (ring.length > 1) {
                  var sel = el('select', 'ws-ie-dist-select');
                  sel.setAttribute('data-ie-pick', key);
                  sel.setAttribute('data-ie-choice-idx', String(entry.idx));
                  sel.setAttribute('aria-label', 'Pick wrong choice ' + (dIdx + 1) + ' for ' + (wordLabel || 'item ' + activeNum) + ' in ' + secTitle);
                  ring.forEach(function (cand, ci) {
                    var cVal = String(choiceSpec.isSound ? cand.label : cand.text);
                    var cLbl = choiceSpec.isSound ? '/' + cVal + '/' : (choiceSpec.singleLetter && currentItem.capital ? cVal.toUpperCase() : cVal);
                    var opt = el('option', '', cLbl);
                    opt.value = String(ci);
                    if (cVal.trim().toLowerCase() === entry.value.trim().toLowerCase()) opt.selected = true;
                    sel.appendChild(opt);
                  });
                  chip.appendChild(sel);
                } else if (!entry.editable) {
                  chip.appendChild(el('span', 'ws-ie-dist-val', entry.display));
                }
                if (entry.editable) {
                  var inp = el('input', 'ws-ie-dist-input' + (choiceSpec.singleLetter ? ' ws-ie-dist-letter' : ''));
                  inp.type = 'text';
                  inp.defaultValue = inp.value = entry.display;
                  inp.addEventListener('input', saveItemChanges);
                  inp.maxLength = choiceSpec.singleLetter ? 1 : 24;
                  inp.setAttribute('autocomplete', 'off');
                  inp.setAttribute('spellcheck', 'false');
                  inp.setAttribute('autocapitalize', 'none');
                  inp.setAttribute('data-ie-edit', key);
                  inp.setAttribute('data-ie-choice-idx', String(entry.idx));
                  inp.setAttribute('aria-label', 'Type wrong choice ' + (dIdx + 1) + ' for ' + (wordLabel || 'item ' + activeNum) + ' in ' + secTitle);
                  chip.appendChild(inp);
                }
                var swapBtn = el('button', 'btn btn-small ws-ie-swap', 'Swap');
                swapBtn.type = 'button';
                swapBtn.setAttribute('data-ie-swap', key);
                swapBtn.setAttribute('data-ie-choice-idx', String(entry.idx));
                swapBtn.setAttribute('aria-label', 'Swap wrong choice ' + entry.display + ' for ' + (wordLabel || 'item ' + activeNum) + ' in ' + secTitle);
                if (ring.length < 2) swapBtn.disabled = true;
                chip.appendChild(swapBtn);
                var rmBtn = el('button', 'btn btn-small btn-text ws-ie-rm-choice', 'Remove');
                rmBtn.type = 'button';
                rmBtn.setAttribute('data-ie-remove-choice', key);
                rmBtn.setAttribute('data-ie-choice-idx', String(entry.idx));
                rmBtn.setAttribute('aria-label', 'Remove wrong choice ' + entry.display + ' for ' + (wordLabel || 'item ' + activeNum) + ' in ' + secTitle);
                if (totalChoices <= 2) rmBtn.disabled = true;
                chip.appendChild(rmBtn);
                distList.appendChild(chip);
              });
              distWrap.appendChild(distList);
              if (totalChoices < maxChoicesForActivity(act) && addCands.length > 0) {
                var addChoiceBtn = el('button', 'btn btn-small ws-ie-add-choice', 'Add a choice');
                addChoiceBtn.type = 'button';
                addChoiceBtn.setAttribute('data-ie-add-choice', key);
                addChoiceBtn.setAttribute('aria-label', 'Add a wrong choice for ' + (wordLabel || 'item ' + activeNum) + ' in ' + secTitle);
                distWrap.appendChild(addChoiceBtn);
              }
              row.appendChild(distWrap);
            }
          }
        }
        list.appendChild(row);
      });
      secEl.appendChild(list);
      host.appendChild(secEl);
    });

    if (focusSpec) {
      var targetBtn = null;
      if (focusSpec.kind === 'move') {
        targetBtn = host.querySelector('[data-ie-move="' + focusSpec.dir + '"][data-ie-activity="' + focusSpec.act.replace(/"/g, '') + '"]');
        if (targetBtn && targetBtn.disabled) {
          targetBtn = host.querySelector('[data-ie-activity="' + focusSpec.act.replace(/"/g, '') + '"]:not(:disabled)');
        }
      } else if (focusSpec.kind === 'toggle') {
        targetBtn = host.querySelector('[data-ie-toggle="' + focusSpec.key.replace(/"/g, '') + '"]');
      } else if (focusSpec.kind === 'swap') {
        targetBtn = host.querySelector('[data-ie-swap="' + focusSpec.key.replace(/"/g, '') + '"][data-ie-choice-idx="' + focusSpec.idx + '"]');
      } else if (focusSpec.kind === 'pick') {
        targetBtn = host.querySelector('[data-ie-pick="' + focusSpec.key.replace(/"/g, '') + '"][data-ie-choice-idx="' + focusSpec.idx + '"]');
      } else if (focusSpec.kind === 'addChoice') {
        targetBtn = host.querySelector('[data-ie-add-choice="' + focusSpec.key.replace(/"/g, '') + '"]') || host.querySelector('[data-ie-toggle="' + focusSpec.key.replace(/"/g, '') + '"]');
      } else if (focusSpec.kind === 'edit') {
        targetBtn = host.querySelector('[data-ie-edit="' + focusSpec.key.replace(/"/g, '') + '"][data-ie-choice-idx="' + focusSpec.idx + '"]');
      }
      if (targetBtn && typeof targetBtn.focus === 'function') targetBtn.focus();
    }
  }
  function findBaseItemByKey(key) {
    var blocks = baseLesson && Array.isArray(baseLesson.blocks) ? baseLesson.blocks : [];
    for (var i = 0; i < blocks.length; i++) {
      var b = blocks[i], items = Array.isArray(b.items) ? b.items : [];
      for (var j = 0; j < items.length; j++) {
        if (itemEditKey(b, items[j], j) === key) return { block: b, activity: String(b.activity || ''), item: items[j], idx: j };
      }
    }
    return null;
  }
  function moveItemSection(act, dir) {
    if (!baseLesson || !itemEdits.sectionOrder.length) return;
    var at = itemEdits.sectionOrder.indexOf(act);
    var to = at + (dir === 'up' ? -1 : 1);
    if (at < 0 || to < 0 || to >= itemEdits.sectionOrder.length) return;
    itemEdits.sectionOrder.splice(to, 0, itemEdits.sectionOrder.splice(at, 1)[0]);
    applyItemEdits('Moved ' + core.activityLabel(act) + ' to position ' + (to + 1) + ' of ' + itemEdits.sectionOrder.length + '.', { kind: 'move', act: act, dir: dir });
  }
  function toggleItemOmitted(key) {
    var found = findBaseItemByKey(key);
    if (!found) return;
    var word = String(found.item.word || found.item.target || 'item');
    if (itemEdits.omitted[key]) {
      delete itemEdits.omitted[key];
      applyItemEdits('Restored ' + word + ' in ' + core.activityLabel(found.activity) + '.', { kind: 'toggle', key: key });
      return;
    }
    var stats = itemEditStats();
    if (stats.active <= 1) {
      setText('ws-item-editor-said', 'Keep at least 1 item in the file.');
      return;
    }
    itemEdits.omitted[key] = true;
    applyItemEdits('Removed ' + word + ' from ' + core.activityLabel(found.activity) + '.', { kind: 'toggle', key: key });
  }
  function mapCurrentIdxToBaseOrAdded(activity, baseItem, key, currentIdx) {
    var baseSpec = getItemChoiceSpec(activity, baseItem);
    if (!baseSpec) return null;
    var removedMap = (itemEdits.removedChoices && itemEdits.removedChoices[key]) || {};
    var keptBase = [];
    var keptCount = baseSpec.entries.length;
    for (var i = 0; i < baseSpec.entries.length; i++) {
      if (removedMap[i] && !baseSpec.entries[i].isTarget && keptCount > 2) {
        keptCount--;
        continue;
      }
      keptBase.push(i);
    }
    if (currentIdx < keptBase.length) return { kind: 'base', idx: keptBase[currentIdx] };
    return { kind: 'added', idx: currentIdx - keptBase.length };
  }
  function pickItemDistractor(key, choiceIdx, ringIndex) {
    var found = findBaseItemByKey(key);
    if (!found) return;
    var currentItem = cloneJson(found.item);
    applyAllChoiceEditsToItem(found.activity, currentItem, key);
    var spec = getItemChoiceSpec(found.activity, currentItem);
    if (!spec || !spec.entries[choiceIdx] || spec.entries[choiceIdx].isTarget) return;
    var pools = collectLessonPools(baseLesson);
    var ring = validDistractorRing(found.activity, found.item, currentItem, choiceIdx, pools);
    var pickedCand = ring[ringIndex];
    if (!pickedCand) return;
    var loc = mapCurrentIdxToBaseOrAdded(found.activity, found.item, key, choiceIdx);
    if (!loc) return;
    if (loc.kind === 'added') {
      if (itemEdits.addedChoices && Array.isArray(itemEdits.addedChoices[key])) {
        itemEdits.addedChoices[key][loc.idx] = pickedCand;
      }
    } else {
      var baseSpec = getItemChoiceSpec(found.activity, found.item);
      var baseVal = baseSpec && baseSpec.entries[loc.idx] ? baseSpec.entries[loc.idx].value.trim().toLowerCase() : '';
      var nextVal = String(spec.isSound ? pickedCand.label : pickedCand.text).trim().toLowerCase();
      if (nextVal === baseVal) {
        if (itemEdits.distractorEdits[key]) {
          delete itemEdits.distractorEdits[key][loc.idx];
          if (!Object.keys(itemEdits.distractorEdits[key]).length) delete itemEdits.distractorEdits[key];
        }
      } else {
        if (!itemEdits.distractorEdits[key]) itemEdits.distractorEdits[key] = Object.create(null);
        itemEdits.distractorEdits[key][loc.idx] = pickedCand;
      }
    }
    var shown = spec.isSound ? '/' + pickedCand.label + '/' : (spec.singleLetter && found.item.capital ? String(pickedCand.text).toUpperCase() : String(pickedCand.text));
    applyItemEdits('Changed wrong choice to ' + shown + '.', { kind: 'pick', key: key, idx: choiceIdx });
  }
  function removeItemDistractor(key, choiceIdx) {
    var found = findBaseItemByKey(key);
    if (!found) return;
    var currentItem = cloneJson(found.item);
    applyAllChoiceEditsToItem(found.activity, currentItem, key);
    var spec = getItemChoiceSpec(found.activity, currentItem);
    if (!spec || !spec.entries[choiceIdx] || spec.entries[choiceIdx].isTarget || spec.entries.length <= 2) return;
    var loc = mapCurrentIdxToBaseOrAdded(found.activity, found.item, key, choiceIdx);
    if (!loc) return;
    var label = spec.entries[choiceIdx].display;
    if (loc.kind === 'added') {
      if (itemEdits.addedChoices && Array.isArray(itemEdits.addedChoices[key])) {
        itemEdits.addedChoices[key].splice(loc.idx, 1);
        if (!itemEdits.addedChoices[key].length) delete itemEdits.addedChoices[key];
      }
    } else {
      if (!itemEdits.removedChoices) itemEdits.removedChoices = Object.create(null);
      if (!itemEdits.removedChoices[key]) itemEdits.removedChoices[key] = Object.create(null);
      itemEdits.removedChoices[key][loc.idx] = true;
    }
    applyItemEdits('Removed wrong choice ' + label + '.', { kind: 'toggle', key: key });
  }
  function addItemDistractor(key) {
    var found = findBaseItemByKey(key);
    if (!found) return;
    var currentItem = cloneJson(found.item);
    applyAllChoiceEditsToItem(found.activity, currentItem, key);
    var pools = collectLessonPools(baseLesson);
    var cands = validAddDistractorCandidates(found.activity, currentItem, pools);
    if (!cands.length) {
      setText('ws-item-editor-said', 'No additional valid wrong choice is available for this item.');
      return;
    }
    if (!itemEdits.addedChoices) itemEdits.addedChoices = Object.create(null);
    if (!Array.isArray(itemEdits.addedChoices[key])) itemEdits.addedChoices[key] = [];
    itemEdits.addedChoices[key].push(cands[0]);
    var shown = cands[0].label ? '/' + cands[0].label + '/' : String(cands[0].text || '');
    applyItemEdits('Added wrong choice ' + shown + '.', { kind: 'addChoice', key: key });
  }
  function swapItemDistractor(key, choiceIdx) {
    var found = findBaseItemByKey(key);
    if (!found) return;
    var currentItem = cloneJson(found.item);
    applyAllChoiceEditsToItem(found.activity, currentItem, key);
    var spec = getItemChoiceSpec(found.activity, currentItem);
    if (!spec || !spec.entries[choiceIdx] || spec.entries[choiceIdx].isTarget) return;
    var pools = collectLessonPools(baseLesson);
    var ring = validDistractorRing(found.activity, found.item, currentItem, choiceIdx, pools);
    if (ring.length < 2) {
      setText('ws-item-editor-said', 'No other distractor is available for this item.');
      return;
    }
    var curVal = spec.entries[choiceIdx].value.trim().toLowerCase();
    var curAt = -1;
    for (var i = 0; i < ring.length; i++) {
      var candVal = String(spec.isSound ? ring[i].label : ring[i].text).trim().toLowerCase();
      if (candVal === curVal) { curAt = i; break; }
    }
    var pickedCand = ring[(curAt + 1) % ring.length];
    var loc = mapCurrentIdxToBaseOrAdded(found.activity, found.item, key, choiceIdx);
    if (!loc) return;
    if (loc.kind === 'added') {
      if (itemEdits.addedChoices && Array.isArray(itemEdits.addedChoices[key])) itemEdits.addedChoices[key][loc.idx] = pickedCand;
    } else {
      var baseSpec = getItemChoiceSpec(found.activity, found.item);
      var baseVal = baseSpec && baseSpec.entries[loc.idx] ? baseSpec.entries[loc.idx].value.trim().toLowerCase() : '';
      var nextVal = String(spec.isSound ? pickedCand.label : pickedCand.text).trim().toLowerCase();
      if (nextVal === baseVal) {
        if (itemEdits.distractorEdits[key]) {
          delete itemEdits.distractorEdits[key][loc.idx];
          if (!Object.keys(itemEdits.distractorEdits[key]).length) delete itemEdits.distractorEdits[key];
        }
      } else {
        if (!itemEdits.distractorEdits[key]) itemEdits.distractorEdits[key] = Object.create(null);
        itemEdits.distractorEdits[key][loc.idx] = pickedCand;
      }
    }
    var shown = spec.isSound ? '/' + pickedCand.label + '/' : (spec.singleLetter && found.item.capital ? String(pickedCand.text).toUpperCase() : String(pickedCand.text));
    applyItemEdits('Swapped wrong choice to ' + shown + '.', { kind: 'swap', key: key, idx: choiceIdx });
  }
  function editItemDistractorText(key, choiceIdx, rawValue, inputEl) {
    var found = findBaseItemByKey(key);
    if (!found) return;
    var currentItem = cloneJson(found.item);
    applyAllChoiceEditsToItem(found.activity, currentItem, key);
    var spec = getItemChoiceSpec(found.activity, currentItem);
    if (!spec || !spec.entries[choiceIdx] || !spec.entries[choiceIdx].editable) return;
    var curEntry = spec.entries[choiceIdx];
    var trimmed = String(rawValue || '').trim();
    var targetLow = String(currentItem.target || currentItem.answer || '').trim().toLowerCase();
    var wordLow = String(currentItem.word || '').trim().toLowerCase();
    var otherVals = spec.entries.filter(function (e) { return e.idx !== choiceIdx; }).map(function (e) { return e.value; });
    var otherLow = otherVals.map(function (v) { return v.trim().toLowerCase(); });
    var otherProns = otherVals.map(itemPronKey).filter(Boolean);
    var clean = '';
    if (spec.singleLetter) {
      clean = trimmed.toLowerCase();
      if (!/^[a-z]$/.test(clean) || clean === targetLow || otherLow.indexOf(clean) >= 0) {
        if (inputEl) inputEl.value = curEntry.display;
        setText('ws-item-editor-said', 'Enter a single letter that is different from the answer and other choices.');
        return;
      }
    } else {
      clean = trimmed.slice(0, 24);
      var low = clean.toLowerCase();
      var candPron = itemPronKey(low);
      var badPron = !!(candPron && ((wordLow && itemPronKey(wordLow) === candPron) || (targetLow && itemPronKey(targetLow) === candPron) || otherProns.indexOf(candPron) >= 0));
      var badRhyme = found.activity === 'rhyming' && itemWordsRhyme(low, wordLow);
      var badFamily = found.activity === 'word_families' && (itemWordsRhyme(low, wordLow) || (currentItem.rime && low.slice(-String(currentItem.rime).length) === String(currentItem.rime).toLowerCase()));
      var badSort = found.activity === 'sound_sort' && core && typeof core.edgeSound === 'function' && typeof core.soundKey === 'function'
        && core.edgeSound(low, currentItem.mode === 'last' ? 'last' : 'first') != null
        && core.soundKey(core.edgeSound(low, currentItem.mode === 'last' ? 'last' : 'first')) === core.soundKey(currentItem.sound);
      if (!clean || low === targetLow || low === wordLow || otherLow.indexOf(low) >= 0 || badPron || badRhyme || badFamily || badSort) {
        if (inputEl) inputEl.value = curEntry.display;
        setText('ws-item-editor-said', 'Enter a different word or choice that does not match the answer or sound the same as another choice.');
        return;
      }
    }
    if (clean.toLowerCase() === curEntry.value.trim().toLowerCase()) {
      if (inputEl) inputEl.value = curEntry.display;
      return;
    }
    var loc = mapCurrentIdxToBaseOrAdded(found.activity, found.item, key, choiceIdx);
    if (!loc) return;
    if (loc.kind === 'added') {
      if (itemEdits.addedChoices && Array.isArray(itemEdits.addedChoices[key])) {
        itemEdits.addedChoices[key][loc.idx] = { text: clean };
      }
    } else {
      var baseSpec = getItemChoiceSpec(found.activity, found.item);
      var baseVal = baseSpec && baseSpec.entries[loc.idx] ? baseSpec.entries[loc.idx].value.trim().toLowerCase() : '';
      if (clean.toLowerCase() === baseVal) {
        if (itemEdits.distractorEdits[key]) {
          delete itemEdits.distractorEdits[key][loc.idx];
          if (!Object.keys(itemEdits.distractorEdits[key]).length) delete itemEdits.distractorEdits[key];
        }
      } else {
        if (!itemEdits.distractorEdits[key]) itemEdits.distractorEdits[key] = Object.create(null);
        itemEdits.distractorEdits[key][loc.idx] = { text: clean };
      }
    }
    var shown = spec.singleLetter && found.item.capital ? clean.toUpperCase() : clean;
    applyItemEdits('Updated wrong choice to ' + shown + '.', { kind: 'edit', key: key, idx: choiceIdx });
  }
  function wireItemEditor() {
    var list = $('ws-item-list');
    if (list) {
      list.addEventListener('click', function (event) {
        var target = event.target;
        if (!target || typeof target.closest !== 'function') return;
        var moveBtn = target.closest('[data-ie-move]');
        if (moveBtn && !moveBtn.disabled) {
          moveItemSection(moveBtn.getAttribute('data-ie-activity'), moveBtn.getAttribute('data-ie-move'));
          return;
        }
        var toggleBtn = target.closest('[data-ie-toggle]');
        if (toggleBtn && !toggleBtn.disabled) {
          toggleItemOmitted(toggleBtn.getAttribute('data-ie-toggle'));
          return;
        }
        var swapBtn = target.closest('[data-ie-swap]');
        if (swapBtn && !swapBtn.disabled) {
          swapItemDistractor(swapBtn.getAttribute('data-ie-swap'), Number(swapBtn.getAttribute('data-ie-choice-idx')));
          return;
        }
        var rmChoiceBtn = target.closest('[data-ie-remove-choice]');
        if (rmChoiceBtn && !rmChoiceBtn.disabled) {
          removeItemDistractor(rmChoiceBtn.getAttribute('data-ie-remove-choice'), Number(rmChoiceBtn.getAttribute('data-ie-choice-idx')));
          return;
        }
        var addChoiceBtn = target.closest('[data-ie-add-choice]');
        if (addChoiceBtn && !addChoiceBtn.disabled) {
          addItemDistractor(addChoiceBtn.getAttribute('data-ie-add-choice'));
        }
      });
      list.addEventListener('change', function (event) {
        var inp = event.target;
        if (inp && inp.hasAttribute && inp.hasAttribute('data-ie-pick')) {
          pickItemDistractor(inp.getAttribute('data-ie-pick'), Number(inp.getAttribute('data-ie-choice-idx')), Number(inp.value));
          return;
        }
        if (inp && inp.hasAttribute && inp.hasAttribute('data-ie-edit')) {
          editItemDistractorText(inp.getAttribute('data-ie-edit'), Number(inp.getAttribute('data-ie-choice-idx')), inp.value, inp);
        }
      });
      list.addEventListener('keydown', function (event) {
        var inp = event.target;
        if (event.key === 'Enter' && inp && inp.hasAttribute && inp.hasAttribute('data-ie-edit')) {
          event.preventDefault();
          editItemDistractorText(inp.getAttribute('data-ie-edit'), Number(inp.getAttribute('data-ie-choice-idx')), inp.value, inp);
        }
      });
    }
    var resetBtn = $('ws-item-reset');
    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        if (!baseLesson) return;
        itemEdits = freshItemEdits(baseLesson);
        applyItemEdits('Reset all item edits.');
        var sum = $('ws-item-editor') && $('ws-item-editor').querySelector('summary');
        if (sum && typeof sum.focus === 'function') sum.focus();
      });
    }
  }

  // A title can end on half an emoji at either length limit. Keep complete
  // pairs and omit lone surrogates before encoding a practice link.
  function practiceLinkTitle(value, limit) {
    return String(value).replace(/\s+/g, ' ').trim().slice(0, limit)
      .replace(/[\uD800-\uDBFF][\uDC00-\uDFFF]|[\uD800-\uDFFF]/g, function (part) {
        return part.length === 2 ? part : '';
      }).trim();
  }

  function syncStoryTrailLink() {
    var tryEl = $('try');
    if (!tryEl || !tryEl.parentNode) return;
    var link = $('make-story-trail-link');
    var isPractice = !!(state && state.helpMode !== 'check' && state.mode !== 'probe');
    var raw = isPractice ? ((lastManifest && lastManifest.words && Array.isArray(lastManifest.words.used) && lastManifest.words.used.length) ? lastManifest.words.used : fileWords()) : [];
    var words = [];
    var seen = Object.create(null);
    (Array.isArray(raw) ? raw : []).forEach(function (w) {
      var clean = String(w || '').trim().replace(/\s+/g, ' ');
      var low = clean.toLowerCase();
      if (!clean || !/^[A-Za-z][A-Za-z' -]{1,30}$/.test(clean) || seen[low] || words.length >= 24) return;
      seen[low] = true;
      words.push(clean);
    });
    if (!isPractice || !words.length) {
      if (link) link.hidden = true;
      return;
    }
    if (!link) {
      link = el('a', 'btn', 'Open in Story Trail');
      link.id = 'make-story-trail-link';
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.setAttribute('data-make-story-trail', '1');
      link.addEventListener('click', function (ev) {
        var ho = window.AlloPacketHandoff;
        if (!ho || typeof ho.redirectDraft !== 'function') return;
        var st = link._storyTrailDraft;
        if (!st) return;
        var hasMedia = (Object.keys(st.pictures).length > 0 || Object.keys(st.audioClips).length > 0);
        if (!hasMedia) return;
        ev.preventDefault();
        ho.redirectDraft({
          kind: 'story_trail',
          subject: 'phonics',
          title: st.title,
          words: st.words,
          pictures: st.pictures,
          audioClips: st.audioClips
        }, 'packets-story-trail.html', true).catch(function () {
          window.open(link.href, '_blank', 'noopener,noreferrer');
        });
      });
      if (tryEl.nextSibling) tryEl.parentNode.insertBefore(link, tryEl.nextSibling);
      else tryEl.parentNode.appendChild(link);
    }
    var titleStr = practiceLinkTitle((built && built.title) || (state && state.title) || '', 64) || 'Phonics Practice';
    var audioClips = {}, pictures = {};
    if (lastLesson && typeof collectLessonPools === 'function') {
      try {
        var pools = collectLessonPools(lastLesson);
        var audMap = (lastLesson.audio && typeof lastLesson.audio === 'object') ? lastLesson.audio : {};
        (pools.wordAudio || []).slice(0, 24).forEach(function (entry) {
          var uri = audMap[entry.audio];
          if (typeof uri === 'string' && /^data:audio\/[a-z0-9.+-]+;base64,/i.test(uri)) {
            audioClips[String(entry.text || '').toLowerCase()] = uri;
          }
        });
      } catch (_) {}
    }
    if (lastLesson && lastLesson.images && typeof lastLesson.images === 'object') {
      var imgMap = lastLesson.images;
      words.forEach(function (w) {
        var low = w.toLowerCase();
        var cand = imgMap[low] || imgMap[w];
        if (typeof cand === 'string' && /^data:image\/(?:png|jpe?g|webp|gif|svg\+xml);base64,/i.test(cand)) {
          pictures[low] = cand;
        }
      });
    }
    link._storyTrailDraft = { title: titleStr, words: words, pictures: pictures, audioClips: audioClips };
    link.href = 'packets-story-trail.html#subject=phonics&title=' + encodeURIComponent(titleStr) + '&words=' + encodeURIComponent(words.join(','));
    link.hidden = false;
  }

  function syncWsPreteachLinks() {
    var anchor = $('print-di-script');
    if (!anchor || !anchor.parentNode) return;
    var bar = $('ws-preteach-links');
    var isPractice = !!(state && state.helpMode !== 'check');
    var raw = isPractice ? ((lastManifest && lastManifest.words && Array.isArray(lastManifest.words.used) && lastManifest.words.used.length) ? lastManifest.words.used : fileWords()) : [];
    var words = [];
    var seen = Object.create(null);
    (Array.isArray(raw) ? raw : []).forEach(function (w) {
      var clean = String(w || '').trim().replace(/\s+/g, ' ');
      var low = clean.toLowerCase();
      if (!clean || !/^[A-Za-z][A-Za-z' -]{1,30}$/.test(clean) || seen[low] || words.length >= 16) return;
      seen[low] = true;
      words.push(clean);
    });
    if (!isPractice || !words.length) {
      if (bar) bar.hidden = true;
      return;
    }
    if (!bar) {
      bar = el('span', 'ws-preteach-links no-print');
      bar.id = 'ws-preteach-links';
      bar.setAttribute('data-ws-preteach', '1');
      if (anchor.nextSibling) anchor.parentNode.insertBefore(bar, anchor.nextSibling);
      else anchor.parentNode.appendChild(bar);
    }
    bar.hidden = false;
    bar.textContent = '';
    var mkLink = function (label, href, attr) {
      var a = el('a', 'btn btn-small', label);
      a.href = href;
      a.target = '_blank';
      a.rel = 'noopener';
      a.setAttribute(attr, '1');
      return a;
    };
    var hashHref = function (prefix, firstVal, extraPairs) {
      if (window.AlloPacketHandoff && typeof window.AlloPacketHandoff.buildHashHref === 'function') {
        return window.AlloPacketHandoff.buildHashHref(prefix, firstVal, extraPairs);
      }
      var sep = String.fromCharCode(38);
      var out = prefix + String(firstVal || '').replace(/,/g, '%2C');
      (Array.isArray(extraPairs) ? extraPairs : []).forEach(function (p) { out += sep + p[0] + '=' + String(p[1] || '').replace(/,/g, '%2C'); });
      return out;
    };
    bar.appendChild(mkLink('Word-Card DI drill', hashHref('packets-present-export.html#words=', words.join(','), [['script', '1']]), 'data-ws-preteach-cards'));
    bar.appendChild(mkLink('Vocab Teacher script', hashHref('packets-vocab.html#rehearse=', words.join(','), [['script', '1']]), 'data-ws-preteach-vocab'));
    var singleWords = words.filter(function (wTxt) { return /^[A-Za-z][A-Za-z'-]{1,23}$/.test(wTxt); }).slice(0, 12);
    if (singleWords.length) {
      bar.appendChild(mkLink('Teach spelling live', hashHref('packets-spelling-teach.html#words=', singleWords.join(',')), 'data-ws-preteach-spelling'));
      var hasSylAct = Array.isArray(state && state.activities) && (state.activities.indexOf('syllable_blending') >= 0 || state.activities.indexOf('syllable_counting') >= 0);
      if (hasSylAct || singleWords.some(function (wTxt) { return wTxt.length >= 6; })) {
        bar.appendChild(mkLink('Peel morphemes live', hashHref('packets-morphology-teach.html#words=', singleWords.join(',')), 'data-ws-preteach-morphology'));
      }
    }
    if (singleWords.length >= 2) {
      bar.appendChild(mkLink('Word-chaining live', hashHref('packets-chain-teach.html#words=', singleWords.join(',')), 'data-ws-preteach-chain'));
      bar.appendChild(mkLink('Quick Naming DI script', hashHref('packets-symbol-runner.html#rehearse=', singleWords.join(','), [['script', '1']]), 'data-ws-preteach-qn'));
    }
    if (singleWords.length) {
      var wsHasSyl = Array.isArray(state && state.activities) && (state.activities.indexOf('syllable_blending') >= 0 || state.activities.indexOf('syllable_counting') >= 0);
      var wsLbLead = wsHasSyl ? 'morphology' : 'chain';
      var wsLbTitle = String((state && state.title) || 'Structured Phonics Lesson Block').replace(/\|/g, '-').slice(0, 90);
      var wsLbSteps = [
        '5 | ' + (wsHasSyl ? 'Morpheme & Syllable Peel' : 'Sound-by-Sound Word Chaining') + ' | ' + wsLbLead + ' | Model parts and blend aloud together',
        '6 | Elkonin Sound-Box Dictation | spelling | Tap sounds and write from memory',
        '4 | Connected Fluency Read | fluency | Transfer decoded words into connected text'
      ];
      var wsLbHref = hashHref('packets-lesson-block.html#title=', wsLbTitle, [
        ['steps', wsLbSteps.join('\n')],
        ['words', singleWords.join(',')]
      ]);
      bar.appendChild(mkLink('Launch Phonics Lesson Block', wsLbHref, 'data-ws-preteach-lesson-block'));
      var wsOqLines = singleWords.slice(0, 12).map(function (wTxt) {
        return 'Read and write "' + wTxt + '" carefully, then underline the target sound or word part.';
      }).join('\n');
      var wsOqHref = hashHref('packets-quiz-export.html#form-title=', wsLbTitle + ' Exit Ticket', [
        ['form-lines', wsOqLines]
      ]);
      bar.appendChild(mkLink('Offline / paper exit ticket', wsOqHref, 'data-ws-preteach-offline-quiz'));
    }
  }

  function drawResult(result, words) {
    show('making', false);
    var manifest = result.manifest, out = leftOut(result, words);
    if (!result.html) {
      if (result.exceptions.some(function (e) { return /converted to WAV|no converter/.test(e.reason); })) {
        problem('This browser could not prepare the recordings, so no file was made. Open this page in a current version of Chrome, Edge, Firefox or Safari. Your choices are kept.', 'retry');
      } else problem('No question could be made from these words and activities. ' + out.join(' ') + ' Change the words or the activities.', 'change');
      if (teachFocus.script && state.helpMode !== 'check' && Array.isArray(words) && words.length) openPendingScript();
      return;
    }
    var baseHtml = typeof builder.withCodeName === 'function' ? builder.withCodeName(result.html, '') : result.html;
    var parsedManifest = readHtmlPacketManifest(result.html) || {};
    var packetExtra = {};
    ['attributions', 'notices', 'builder', 'pictures', 'own'].forEach(function (k) {
      if (parsedManifest[k] !== undefined) packetExtra[k] = cloneJson(parsedManifest[k]);
    });
    baseLesson = cloneLessonStructure(result.lesson || null);
    baseResult = {
      manifest: cloneJson(manifest || {}),
      html: result.html,
      baseHtml: baseHtml,
      outLines: out.slice(),
      packetExtra: packetExtra,
    };
    itemEdits = freshItemEdits(baseLesson);
    // Round 6: kept for the summary, which says how many follow-up words were changed (followUpChangeParts).
    followUpMade = result.followUps || null;
    renderStep3Output(result.lesson || null, manifest || null, baseHtml, result.html, out);
    drawFollowUps(result.followUps);
    drawItemEditor();
    restoreItemChanges();
  }
  function saveFile() {
    if (!built) return;
    var link = doc.createElement('a');
    var url = fileUrl;
    var temporaryUrl = false;
    if (!url) {
      try { url = URL.createObjectURL(new Blob([built.html], { type: 'text/html' })); temporaryUrl = true; } catch (_) { url = ''; }
    }
    if (!url) return problem('This browser cannot save files from a page. Open this page in Chrome, Edge, Firefox or Safari.', 'retry');
    link.href = url;
    link.download = built.name;
    link.hidden = true;
    doc.body.appendChild(link);
    link.click();
    doc.body.removeChild(link);
    if (temporaryUrl) window.setTimeout(function () { try { URL.revokeObjectURL(url); } catch (_) {} }, 10000);
    if (lessonTab && lastManifest) lessonTab.prepared([lastManifest.packet], 1);
    show('after-save', true);
    $('after-save').focus();
  }
  function saveBlob(url, name) {
    var link = doc.createElement('a');
    link.href = url;
    link.download = name;
    link.hidden = true;
    doc.body.appendChild(link);
    link.click();
    doc.body.removeChild(link);
  }

  // ---------------------------------------------------------------------------
  // Step 3: "Make one for each student". One file for each code name, in one .zip file (packets_zip.js). The
  // builder makes each version once; each student's file is that file with the code name put in its manifest
  // (builder.withCodeName), which is exactly what a single make with that code name gives.
  // ---------------------------------------------------------------------------
  var batchRun = 0, batchBusy = false, batchFile = null;
  // Clean one roster line: strip BOM, keep first tab/CSV column, drop outer quotes and leading numbering/bullets.
  function cleanRosterLine(line) {
    var s = String(line || '').replace(/^\uFEFF/, '').trim();
    if (!s) return '';
    if (s.indexOf('\t') >= 0) s = s.split('\t')[0].trim();
    else if (s.indexOf(',') >= 0) s = s.split(',')[0].trim();
    s = s.replace(/^["'\u201c\u201d]+|["'\u201c\u201d]+$/g, '').trim();
    s = s.replace(/^(?:\d+\s*[.)]\s+|[\u2022\u25e6\u25aa\u2023\u2043\u2013\u2014*\-]\s+)/, '').trim();
    return s;
  }
  // The code names typed, one on each line: cleaned the way a file carries them, each used once, at most MAX_STUDENTS.
  function batchList() {
    var field = $('f-batch-names'), seen = Object.create(null), out = { names: [], twice: [], unusable: [], over: 0 };
    String((field && field.value) || '').split(/\r?\n/).forEach(function (line) {
      var cleaned = cleanRosterLine(line);
      if (!cleaned) return;
      var name = typeof builder.codeName === 'function' ? builder.codeName(cleaned) : '';
      if (!name) { out.unusable.push(cleaned.slice(0, 40)); return; }
      var key = name.toLowerCase();
      if (seen[key]) { if (out.twice.indexOf(name) < 0) out.twice.push(name); return; }
      seen[key] = true;
      if (out.names.length >= MAX_STUDENTS) { out.over++; return; }
      out.names.push(name);
    });
    return out;
  }
  function batchRotates() { return !!($('f-batch-rotate') && $('f-batch-rotate').checked); }
  function batchVersions(n) {
    var out = [];
    for (var i = 0; i < n; i++) out.push(batchRotates() ? VERSIONS[i % VERSIONS.length] : state.version);
    return out;
  }
  // The line under the box: 1 name personalizes the file above; 2 to 40 offer 1-click Save .zip.
  function drawBatch() {
    var classInput = $('f-batch-names');
    if (classInput && classInput._packetClassList) classInput._packetClassList.sync();
    if (!$('batch') || batchBusy || !state) return;
    var list = batchList(), n = list.names.length, parts = [];
    show('batch-rotate-wrap', n >= 2);
    show('batch-make', n >= 2);
    if (n >= 2) setText('batch-make', 'Save .zip for ' + n + ' students');
    if (!n) parts.push('Type or paste code names, one on each line. One name puts it in the file above; 2 to 40 make a .zip file.');
    else if (n === 1) parts.push('The file above is personalized for ' + list.names[0] + '. Press Save the file above.');
    else {
      parts.push(count(n, 'file') + (built ? ', about ' + fileSize(n * built.bytes) + ' in all (' + fileSize(built.bytes) + ' each).' : '. The size shows here once the file above is ready.'));
      parts.push(batchRotates() ? 'Versions A, B and C in turn.' : 'All version ' + state.version + '.');
    }
    if (list.over) parts.push('Not used: ' + count(list.over, 'more code name') + '. At most ' + MAX_STUDENTS + ' go in one .zip file, because a larger one is slow to make and to open, most of all on a phone or tablet. Make a second .zip file for the rest.');
    if (list.twice.length) parts.push('Listed more than once, used once: ' + list.twice.join(', ') + '.');
    if (list.unusable.length) parts.push('Not used, because a code name needs a letter or a number: ' + list.unusable.join(', ') + '.');
    setText('batch-said', parts.join(' '));
  }
  function dropBatchFile() {
    if (batchFile && batchFile.url) { try { URL.revokeObjectURL(batchFile.url); } catch (_) {} }
    batchFile = null;
  }
  function batchDone() {
    batchBusy = false;
    show('batch-making', false);
    show('batch-stop', false);
    if ($('batch-make')) $('batch-make').disabled = false;
  }
  // A choice changed: files made for the old choices are put away, and a run that is still going stops.
  function batchChanged() {
    if (!$('batch') || (!batchBusy && !batchFile)) return;
    var going = batchBusy;
    batchRun++;
    dropBatchFile();
    batchDone();
    setText('batch-problem', going ? 'Stopped, because a choice changed. Press Save .zip again.' : '');
    drawBatch();
  }
  function makeBatch() {
    if (wordStartReview().pending) { goTo(2); return; }
    var list = batchList(), zipKit = window.AlloPacketZip;
    setText('batch-problem', '');
    if (list.names.length < 2) { setText('batch-problem', 'Type at least two code names for a .zip file, or press Save the file above for one student.'); $('f-batch-names').focus(); return; }
    if (!zipKit || typeof zipKit.create !== 'function' || typeof builder.withCodeName !== 'function' || typeof TextEncoder !== 'function') {
      setText('batch-problem', 'This page could not load the part that makes .zip files. Load the page again.');
      return;
    }
    var names = list.names, versions = batchVersions(names.length);
    var needed = VERSIONS.filter(function (version) { return versions.indexOf(version) >= 0; });
    var plans = {};
    try { needed.forEach(function (version) { plans[version] = planFor(version); }); } catch (_) { setText('batch-problem', 'The words could not be looked up. Change one choice in step 2, then try again.'); return; }
    if (!state.activities.length || needed.some(function (version) { return !plans[version].words.length; })) {
      setText('batch-problem', 'There is nothing to make yet. Choose at least one activity and one word.');
      return;
    }
    dropBatchFile();
    var run = ++batchRun;
    batchBusy = true;
    $('batch-make').disabled = true;
    show('batch-stop', true);
    show('batch-making', true);
    var steps = needed.length + 1;
    var line = function (text, done) { setText('batch-line', text); $('batch-bar').value = Math.max(0, Math.min(100, Math.round(done * 100))); };
    line(sounds ? 'Getting ready.' : 'Getting the sounds.', 0);
    setText('batch-said', 'Making ' + count(names.length, 'file') + '.');
    var bases = {};
    var canReuseCurrent = !!(built && built.baseHtml);
    var needBuild = needed.filter(function (version) {
      if (canReuseCurrent && version === state.version) {
        bases[version] = { html: built.baseHtml, manifest: { packet: lastManifest && lastManifest.packet, words: { used: plans[version].words } } };
        return false;
      }
      return true;
    });
    var buildStep = needBuild.length ? getSounds(function () {}).then(function (banks) {
      return needBuild.reduce(function (chain, version, i) {
        return chain.then(function () {
          if (run !== batchRun) return null;
          var plan = plans[version];
          line(needed.length > 1 ? 'Making version ' + version + ' (' + (i + 1) + ' of ' + needed.length + ').' : 'Making the file.', i / steps);
          return getWordSounds(plan.words, function () {}).then(function (clips) {
            return picturesFor(-1, plan.words).then(function (pictures) {
              return Promise.all([ownFor(plan.words), getTeachSounds(), getNonwordSounds(), getDirectionSounds()]).then(function (parts) {
                if (run !== batchRun) return null;
                return builder.buildPacket(packetOptions(plan, banksWith(banks, clips, parts[1], parts[2], parts[3]), pictures, parts[0], ''));
              });
            });
          }).then(function (result) {
            if (!result || run !== batchRun) return;
            if (!result.html) throw new Error(needed.length > 1 ? 'version ' + version + ' has no question' : 'no question could be made');
            bases[version] = result;
          });
        });
      }, Promise.resolve());
    }) : Promise.resolve();
    buildStep.then(function () {
      if (run !== batchRun) return null;
      var zip = zipKit.create(), encoder = new TextEncoder(), used = Object.create(null), i = 0;
      return new Promise(function (resolve, reject) {
        var next = function () {
          if (run !== batchRun) { resolve(null); return; }
          try {
            if (i >= names.length) { resolve(zip); return; }
            var name = names[i], plan = plans[versions[i]];
            var file = fileName(plan.title, name), again = 2;
            while (used[file.toLowerCase()]) {
              var suffix = '-' + (again++);
              var baseCode = String(name || '').replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-+|-+$/g, '').slice(0, Math.max(1, 40 - suffix.length));
              file = fileName(plan.title, baseCode + suffix);
            }
            used[file.toLowerCase()] = true;
            zip.add(file, encoder.encode(builder.withCodeName(bases[versions[i]].html, name)));
            i++;
            line('Putting in the code names: ' + i + ' of ' + names.length + '.', (needed.length + i / names.length) / steps);
            setTimeout(next, 0);
          } catch (error) { reject(error); }
        };
        next();
      });
    }).then(function (zip) {
      if (!zip || run !== batchRun) return;
      var parts = zip.finish();
      // A version that left words out says so: its own file, made above, lists which and why.
      var short = needed.filter(function (version) { return bases[version].manifest.words.used.length < plans[version].words.length; });
      // The .zip's name: the title, without its version when the files have several.
      var zipTitle = needed.length > 1 ? titleNow().replace(TITLE_VERSION, '') : plans[needed[0]].title;
      batchFile = { parts: parts, name: fileName(zipTitle, '', '__' + names.length + '-students.zip'), bytes: zip.bytes, count: names.length, url: '',
        packets: needed.map(function (version) { return bases[version].manifest.packet; }),
        note: short.length ? ' Some words are left out of version ' + listed(short) + '. Make one file of that version above to see which, and why.' : '' };
      batchDone();
      saveBatch();
    }).catch(function (error) {
      if (run !== batchRun) return;
      batchDone();
      var text = String((error && error.message) || error || '');
      setText('batch-said', '');
      setText('batch-problem', !sounds ? 'The sounds could not be downloaded. Check the connection, then try again. Your choices are still here.'
        : error && error.wordSounds ? WORD_SOUNDS_FAILED : 'The files could not be put together (' + (text || 'no reason was given') + '). Your choices are still here.');
    });
  }
  function saveBatch() {
    if (!batchFile) return;
    if (!batchFile.url) { try { batchFile.url = URL.createObjectURL(new Blob(batchFile.parts, { type: 'application/zip' })); } catch (_) { batchFile.url = ''; } }
    if (!batchFile.url) { setText('batch-problem', 'This browser cannot save files from a page. Open this page in Chrome, Edge, Firefox or Safari.'); return; }
    saveBlob(batchFile.url, batchFile.name);
    if (lessonTab) lessonTab.prepared(batchFile.packets, batchFile.count);
    setText('batch-said', 'Saved ' + batchFile.name + ' (' + count(batchFile.count, 'file') + ', ' + fileSize(batchFile.bytes) + ').' + batchFile.note + ' Open it to see the files. Each file\'s name ends with the student\'s code name.');
  }
  function batchNamesChanged() {
    if (batchBusy) return;
    if (batchFile) { dropBatchFile(); setText('batch-problem', ''); }
    var list = batchList();
    var singleName = list.names.length === 1 ? list.names[0] : '';
    if (singleName !== state.learner) patchSingleCodeName(singleName);
    drawBatch();
  }
  function wireBatch() {
    if (!$('batch')) return;
    $('f-batch-names').addEventListener('input', batchNamesChanged);
    $('f-batch-rotate').addEventListener('change', function () { this.parentNode.classList.toggle('is-on', this.checked); batchNamesChanged(); });
    $('batch').addEventListener('toggle', drawBatch);
    $('batch-make').addEventListener('click', makeBatch);
    $('batch-stop').addEventListener('click', function () {
      batchRun++;
      batchDone();
      setText('batch-problem', 'Stopped. No .zip file was made.');
      drawBatch();
      $('batch-make').focus();
    });
    if ($('batch-load') && $('batch-file')) {
      if (window.AlloPacketHandoff && window.AlloPacketHandoff.mountClassList) {
        window.AlloPacketHandoff.mountClassList($('f-batch-names'), $('batch-load').parentNode);
      }
      $('batch-load').addEventListener('click', function () { $('batch-file').click(); });
      $('batch-file').addEventListener('change', function () {
        var file = this.files && this.files[0];
        this.value = '';
        if (!file) return;
        var _h = window.AlloPacketStudioHelpers;
        if (_h && typeof _h.isFileWithinLimit === 'function' ? !_h.isFileWithinLimit(file, 65536) : file.size > 65536) { setText('batch-problem', 'That text file is too large for a list of code names.'); return; }
        var r = new FileReader();
        r.onload = function () {
          var lines = String(r.result || '').replace(/^\uFEFF/, '').split(/\r?\n/).map(cleanRosterLine).filter(Boolean);
          $('f-batch-names').value = lines.join('\n');
          setText('batch-problem', '');
          batchNamesChanged();
        };
        r.onerror = function () { setText('batch-problem', 'This browser could not read that text file.'); };
        r.readAsText(file);
      });
    }
  }

  // ---------------------------------------------------------------------------
  // "Open a file I made": the page fills itself in from a practice file made earlier (packets_reopen.js reads it,
  // with packets_verify_core.js). The file is read in this tab only. Nothing in it is run.
  // ---------------------------------------------------------------------------
  var reopenKit = null, reopenPending = null;
  function reopenEnv() {
    return { verify: window.AlloPacketVerify, creditLine: builder.creditLine, codeName: builder.codeName, activities: order, wordSounds: core.activityIds(),
      labels: dictionary.labels || builder.SOUND_LABELS || [], seeds: SEEDS };
  }
  var MAX_REOPEN_BYTES = 60 * 1024 * 1024;
  function reopenLimitBytes() {
    return (window.AlloPacketVerify && Number(window.AlloPacketVerify.MAX_BYTES)) || MAX_REOPEN_BYTES;
  }
  function readBytes(file) {
    if (file && Number(file.size) > reopenLimitBytes()) return Promise.reject(new Error('too_big'));
    if (file && typeof file.arrayBuffer === 'function') return file.arrayBuffer();
    return new Promise(function (resolve, reject) {
      try {
        var reader = new FileReader();
        reader.onload = function () { resolve(reader.result); };
        reader.onerror = function () { reject(reader.error); };
        reader.readAsArrayBuffer(file);
      } catch (error) { reject(error); }
    });
  }
  function reopenFile(file) {
    if (!file || !reopenKit) return Promise.resolve();
    reopenPending = null;
    if (Number(file.size) > reopenLimitBytes()) {
      showReopen('This file is larger than 60 MB, so it is not a practice file made here.', [], null);
      return Promise.resolve();
    }
    setText('reopen-status', 'Reading the file.');
    return readBytes(file).then(function (bytes) {
      var name = String(file.name || 'the file').slice(0, 120);
      var extraReopen = { stationMode: false, homeLanguages: [] };
      try {
        var verify = window.AlloPacketVerify;
        var rawText = typeof TextDecoder === 'function' ? new TextDecoder('utf-8').decode(bytes) : '';
        var parts = verify && typeof verify.readParts === 'function' && rawText ? verify.readParts(rawText) : null;
        if (parts && ((parts.lesson && parts.lesson.stationMode === true) || (parts.manifest && parts.manifest.stationMode === true))) {
          extraReopen.stationMode = true;
        }
        var bi = parts && parts.lesson && parts.lesson.bilingual;
        if (bi && typeof bi === 'object') {
          var langs = Array.isArray(bi.languages) ? bi.languages : (Array.isArray(bi.langs) ? bi.langs : (Array.isArray(bi.codes) ? bi.codes : (bi.packs && typeof bi.packs === 'object' ? Object.keys(bi.packs) : [])));
          extraReopen.homeLanguages = cleanHomeLanguages(langs);
          if (bi.glossary && typeof bi.glossary === 'object') extraReopen.bilingualGlossary = cleanGlossaryObj(bi.glossary);
        }
      } catch (_) {}
      applyReopen(reopenKit.read(bytes, reopenEnv()), name, bytes, extraReopen);
    }).catch(function () { showReopen('This browser could not read the file.', [], null); });
  }
  function drawReopenKeep() { show('reopen-keep', !!myWords && Object.keys(fromFile).length > 0); }
  function showReopen(line, items, page) {
    setText('reopen-line', line);
    var host = $('reopen-list');
    host.textContent = '';
    items.forEach(function (text) { host.appendChild(el('li', '', text)); });
    host.hidden = !items.length;
    var link = $('reopen-page');
    if (page) { link.setAttribute('href', page.href); link.textContent = 'Open ' + page.name; }
    link.hidden = !page;
    setText('reopen-said', '');
    drawReopenKeep();
    show('reopen-note', true);
    setText('reopen-status', line);
    $('reopen-note').focus();
  }
  // Open panels close and the list's own controls start over (as with Forget my choices).
  function closePanels() {
    closePick(false);
    Object.keys(ownOpen).forEach(function (word) { ownOpen[word].destroy(); delete ownOpen[word]; });
    closeListPanel(false);
    $('pick-list').open = false;
    $('f-find').value = '';
    $('f-only-pictures').checked = false;
    $('f-add').value = '';
    listNote = '';
    addPending = {};
    setText('count-said', '');
  }
  function applyReopen(result, name, bytes, extraReopen) {
    if (!result.ok) {
      var handoff = window.AlloPacketHandoff;
      if (result.page && bytes && result.page.href) {
        reopenPending = {
          file: { name: name, bytes: bytes },
          href: result.page.href,
          hash: result.page.href === 'packets-results.html' ? ((handoff && handoff.RESULTS_HASH) || '#import-results') : ((handoff && handoff.HASH) || '#open-file'),
        };
      } else {
        reopenPending = null;
      }
      showReopen(result.why, [], result.page);
      return;
    }
    reopenPending = null;
    clearTimeout(buildTimer);
    resetPreview(true);
    previewNoPicture = Object.create(null);
    previewOwnPic = {};
    clearBuilt();
    closePanels();
    followUpAsk = null;
    var fresh = defaults();
    teachFocus = { sound: '', confused: '', script: false };
    fresh.activities = result.activities.slice();
    // The words go in "Type my own words", in the order of the file.
    fresh.mode = 'own';
    fresh.own = result.words.join(' ');
    fresh.version = SEEDS[result.version] ? result.version : 'A';
    fresh.learner = result.learner || '';
    if (TRACE_CASES.indexOf(result.tracing) >= 0) fresh.tracing = result.tracing;
    if (CHOICE_LEVELS.indexOf(result.choices) >= 0) fresh.choices = result.choices;
    if (result.showLetters === true) fresh.showLetters = true;
    if (result.directionsOnce === true) fresh.directionsOnce = true;
    if (result.repeatMissed === true) fresh.repeatMissed = true;
    if (result.soundWarmup === true) fresh.soundWarmup = true;
    recallExtraOptions(fresh, result);
    if (result.helpPlan && typeof result.helpPlan === 'object' && ['practice', 'dynamic', 'check', 'custom'].indexOf(result.helpPlan.mode) >= 0) {
      fresh.helpMode = result.helpPlan.mode;
      fresh.dynamicFormat = (result.helpPlan.mode === 'dynamic' && result.helpPlan.format === 'sandwich') ? 'sandwich' : 'graduated';
      fresh.helpBefore = !!result.helpPlan.before;
      fresh.helpAfterMiss = result.helpPlan.afterMiss !== false;
      fresh.helpAfterItem = result.helpPlan.afterItem !== false;
      fresh.helpShort = result.helpPlan.ladder === 'short';
      fresh.helpFade = Number(result.helpPlan.fadeAfter) > 0;
    }
    if (result.l1Bridge && typeof result.l1Bridge === 'object' && typeof result.l1Bridge.lang === 'string' && result.l1Bridge.lang) {
      fresh.l1Bridge = true;
      if ($('f-l1-lang') && Array.prototype.some.call($('f-l1-lang').options, function (o) { return o.value === result.l1Bridge.lang; })) {
        $('f-l1-lang').value = result.l1Bridge.lang;
        try { $('f-l1-lang').dispatchEvent(new window.Event('change')); } catch (_) {}
      }
    }
    if (typeof result.phase === 'string' && result.phase.trim()) fresh.phase = result.phase.trim().slice(0, 60);
    if (extraReopen && extraReopen.stationMode) fresh.stationMode = true;
    if (extraReopen && Array.isArray(extraReopen.homeLanguages)) fresh.homeLanguages = cleanHomeLanguages(extraReopen.homeLanguages);
    if (extraReopen && extraReopen.bilingualGlossary && typeof extraReopen.bilingualGlossary === 'object') fresh.bilingualGlossary = cleanGlossaryObj(extraReopen.bilingualGlossary);
    // 2026-12-09: the home languages are always in view now; only the shared-device and word-translation folds open.
    if (fresh.stationMode && $('station-bilingual-fold')) $('station-bilingual-fold').open = true;
    if (Object.keys(fresh.bilingualGlossary).length && $('glossary-fold')) {
      if ($('home-language-choices')) $('home-language-choices').open = true;
      $('glossary-fold').open = true;
    }
    // The questions' order as the file had it (a file made before 2026-11-18: one activity at a time). A file of one
    // activity says nothing about it, so the usual choice stays.
    if (result.activities.length >= 2) fresh.mix = result.order !== 'blocks';
    if (Array.isArray(result.order) && result.order.length) fresh.questionOrder = result.order.slice();
    if (typeof result.orderSeed === 'number') fresh.mixSeed = result.orderSeed;
    state = fresh;
    picked = null;
    draftImports = false;
    draftItemEdits = null;
    fromFile = result.own && typeof result.own === 'object' ? result.own : {};
    var n = result.words.length;
    // 2026-12-09: a file with different words in each activity: the switch is on, and the length is each activity's words.
    // splitFor: that number goes to the builder while the words are the file's own (see packetOptions).
    if (result.splitWords && result.activities.length >= 2) { state.splitWords = true; n = result.splitWords; state.splitFor = { per: result.splitWords, own: state.own, groups: result.splitGroups || {} }; }
    var preset = ['regular', 'short', 'long'].filter(function (length) { return core.LESSON_LENGTHS[length] && wordsFor(length) === n; })[0];
    state.length = preset || 'custom';
    if (!preset) state.count = Math.max(1, Math.min(MAX_WORDS, n || CUSTOM_WORDS));
    if (result.title && result.title !== autoTitle()) { state.title = result.title; state.titleEdited = true; }
    picturesChoice = result.pictures ? 'on' : 'off';
    picturesNote = '';
    remember();
    var items = [];
    items.push(result.activities.length ? count(result.activities.length, 'activity', 'activities') + ': ' + listed(result.activities.map(core.activityLabel)) + '.' : 'No activity of the file is offered here. Choose one in step 1.');
    items.push(n ? count(n, 'word') + ': ' + result.words.join(', ') + '. They are in step 2, under Type my own words, in the order of the file.' : 'No word could be read from the file. Choose the words in step 2.');
    items.push('Version ' + state.version + '. Length: ' + (preset ? LENGTH_NAMES[preset] : 'Custom, ' + count(state.count, 'word')) + '. Pictures: ' + (result.pictures ? 'on' : 'off') + '.');
    if (state.showLetters) items.push('Letter hints on sound activities: on.');
    if (state.directionsOnce) items.push('Spoken directions: first question only.');
    if (state.repeatMissed) items.push('The missed questions once more at the end, as practice.');
    if (state.helpMode && state.helpMode !== 'standard') {
      var hmNames = { practice: 'Guided practice', dynamic: 'Dynamic check', check: 'Check (no help)', custom: 'Choose myself' };
      var hmBits = [];
      if (state.helpMode === 'dynamic') hmBits.push(state.dynamicFormat === 'sandwich' ? 'Try, teach, try again' : 'Help as they go');
      if (state.helpShort && state.helpMode !== 'check' && !(state.helpMode === 'dynamic' && state.dynamicFormat === 'sandwich')) hmBits.push('shorter step-by-step help');
      var hmDetail = hmBits.length ? ' (' + hmBits.join(', ') + ')' : '';
      items.push('Help: ' + (hmNames[state.helpMode] || state.helpMode) + hmDetail + '.');
    }
    if (state.phase) items.push('Phase: ' + state.phase + '.');
    extraOptionParts().forEach(function (part) { items.push(part + '.'); });
    // 2026-12-08 (round 6): the follow-up words the file was made without ("Use another word").
    if (followUpSkipNote()) items.push(followUpSkipNote());
    if (result.activities.length >= 2) items.push(state.questionOrder ? 'Question order: your own, as in the file.' : state.mix ? 'Question order: the activities mixed.' : 'Question order: one activity at a time.');
    if (state.splitWords) items.push('Different words in each activity.');
    if (state.titleEdited) items.push('Title: ' + state.title + (/[.!?]$/.test(state.title) ? '' : '.'));
    if (state.learner) items.push('Student\'s code name: ' + state.learner + '. It is in step 3. Clear it there to make a file anyone can use.');
    var theirs = Object.keys(fromFile);
    if (theirs.length) items.push('Your own sounds, recordings or pictures for ' + listed(theirs) + ' came with the file and go into the new file. '
      + (myWords ? 'To use them in other files too, press Keep them in My words on this device.' : 'This browser cannot keep them after you close the page.'));
    result.notes.forEach(function (note) { items.push(note); });
    syncHelpUi();
    drawOwn();
    if ($('f-batch-names')) $('f-batch-names').value = state.learner || '';
    if ($('batch')) $('batch').open = !!state.learner;
    if (myWords) readMine();
    goTo(1, true);
    showReopen('Filled in from ' + name + '. Change what you want, then make the new file in step 3.', items, null);
  }
  // Keep a word's parts from the file in My words: only the parts the store does not have already.
  function keepFromFile(words) {
    var kept = [], failed = [];
    if (!myWords) return Promise.resolve({ kept: kept, failed: failed });
    return words.reduce(function (chain, word) {
      return chain.then(function () {
        var file = Object.prototype.hasOwnProperty.call(fromFile, word) ? fromFile[word] : null;
        if (!file) return null;
        return myWords.get(word).then(function (stored) {
          var patch = {};
          OWN_PARTS.forEach(function (part) { if (file[part] && !(stored && stored[part])) patch[part] = file[part]; });
          if (!Object.keys(patch).length) { delete fromFile[word]; return null; }
          return myWords.put(word, patch).then(function () { delete fromFile[word]; kept.push(word); });
        }).then(null, function (error) { failed.push(word + ' (' + String((error && error.message) || 'it could not be kept').replace(/\.$/, '') + ')'); });
      });
    }, Promise.resolve()).then(function () { return readMine(); }).then(function () { return { kept: kept, failed: failed }; });
  }
  function wireReopen() {
    reopenKit = window.AlloPacketReopen;
    var verify = window.AlloPacketVerify;
    if (!reopenKit || typeof reopenKit.read !== 'function' || !verify || typeof verify.readParts !== 'function') { reopenKit = null; return; }
    show('reopen', true);
    $('reopen-choose').addEventListener('click', function () { $('reopen-file').click(); });
    $('reopen-file').addEventListener('change', function () {
      var file = this.files && this.files[0];
      reopenFile(file).then(function () { $('reopen-file').value = ''; });
    });
    // A file dropped on the page (not on a picture box of Edit this word) is opened the same way.
    var main = $('main'), zone = $('reopen');
    var isFiles = function (event) { var types = event.dataTransfer && event.dataTransfer.types; return !!types && Array.prototype.indexOf.call(types, 'Files') >= 0; };
    var ours = function (event) { return isFiles(event) && !(event.target && typeof event.target.closest === 'function' && event.target.closest('.word-edit, input[type="file"]')); };
    main.addEventListener('dragover', function (event) {
      if (!ours(event)) return;
      event.preventDefault();
      try { event.dataTransfer.dropEffect = 'copy'; } catch (_) {}
      zone.classList.add('is-dropping');
    });
    main.addEventListener('dragleave', function (event) { if (!event.relatedTarget || !main.contains(event.relatedTarget)) zone.classList.remove('is-dropping'); });
    main.addEventListener('drop', function (event) {
      zone.classList.remove('is-dropping');
      if (!ours(event)) return;
      event.preventDefault();
      reopenFile(event.dataTransfer.files && event.dataTransfer.files[0]);
    });
    $('reopen-close').addEventListener('click', function () { reopenPending = null; show('reopen-note', false); $('reopen-choose').focus(); });
    $('reopen-page').addEventListener('click', function (event) {
      var handoff = window.AlloPacketHandoff;
      if (!reopenPending || !handoff || typeof handoff.redirect !== 'function') return;
      event.preventDefault();
      var target = reopenPending;
      reopenPending = null;
      handoff.redirect(target.file, target.href, target.hash).catch(function () { $('reopen-page').click(); });
    });
    $('reopen-keep').addEventListener('click', function () {
      setText('reopen-said', 'Keeping them.');
      keepFromFile(Object.keys(fromFile)).then(function (done) {
        var said = [];
        if (done.kept.length) said.push('Kept in My words on this device: ' + listed(done.kept) + '.');
        if (done.failed.length) said.push('Not kept: ' + done.failed.join(', ') + '. They still go into the new file.');
        if (!said.length) said.push('My words already had them.');
        setText('reopen-said', said.join(' '));
        drawReopenKeep();
        if ($('reopen-keep').hidden) $('reopen-close').focus();
      });
    });
    // A file handed over by "Change this file" on Open a practice file (packets-open.html, packets_handoff.js):
    // taken once and deleted, then opened as if chosen here.
    var handoff = window.AlloPacketHandoff;
    if (handoff && typeof handoff.take === 'function' && window.location.hash === handoff.HASH) {
      try { window.history.replaceState(null, '', window.location.href.split('#')[0]); } catch (_) {}
      handoff.take().then(function (file) {
        if (file) {
          var wantHandedScript = file.openScript === true;
          Promise.resolve(reopenFile({ name: file.name, arrayBuffer: function () { return Promise.resolve(file.bytes); } })).then(function () {
            if (wantHandedScript && state.helpMode !== 'check') {
              teachFocus.script = true;
              goTo(3, true);
            }
          });
        } else showReopen('The file is not here any more. Choose it with Open a file I made.', [], null);
      }, function () { showReopen('This browser could not hand the file over. Choose it with Open a file I made.', [], null); });
    }
  }

  function normalizeDraftPictureUri(uri) {
    if (typeof uri !== 'string') return '';
    var s = uri.trim();
    if (!s || s.length > 1572864) return '';
    if (/^data:image\/svg\+xml(?:;charset=[^;,]+)?,/i.test(s) && !/;base64,/i.test(s)) {
      var comma = s.indexOf(',');
      var rawSvg = comma >= 0 ? s.slice(comma + 1) : '';
      try { rawSvg = decodeURIComponent(rawSvg); } catch (_) {}
      if (!rawSvg) return '';
      if (builder && typeof builder.svgRefusal === 'function' && builder.svgRefusal(rawSvg)) return '';
      try {
        if (typeof TextEncoder === 'function' && typeof window.btoa === 'function') {
          var bytes = new TextEncoder().encode(rawSvg), bin = '';
          for (var i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
          return 'data:image/svg+xml;base64,' + window.btoa(bin);
        }
        if (typeof window.btoa === 'function') return 'data:image/svg+xml;base64,' + window.btoa(rawSvg);
      } catch (_) { return ''; }
      return '';
    }
    var norm = s.replace(/^data:image\/jpg;base64,/i, 'data:image/jpeg;base64,');
    var m = /^data:image\/(png|jpeg|webp|gif|svg\+xml);base64,([A-Za-z0-9+/]+=*)$/i.exec(norm);
    if (!m) return '';
    if (m[1].toLowerCase() === 'svg+xml') {
      try {
        var decoded = typeof window.atob === 'function' ? window.atob(m[2]) : '';
        if (!decoded || (builder && typeof builder.svgRefusal === 'function' && builder.svgRefusal(decoded))) return '';
      } catch (_) { return ''; }
    }
    return 'data:image/' + m[1].toLowerCase() + ';base64,' + m[2];
  }
  // 2026-12-07: a hand-off's help choices are kept: the help mode, the format of Dynamic practice, the parts of
  // "Choose myself", and the sound the words are for (with the sound a student picked instead). Each is checked
  // again here. Returns what was kept, for the note the teacher reads.
  var HELP_MODE_NAMES = { practice: 'Guided practice', dynamic: 'Dynamic check', check: 'Check', custom: 'Choose myself' };
  function applyDraftHelp(fresh, draft) {
    var kept = { helpMode: '', format: '', sound: '', confused: '' };
    var d = draft && typeof draft === 'object' ? draft : {};
    var plan = d.helpPlan && typeof d.helpPlan === 'object' && !Array.isArray(d.helpPlan) ? d.helpPlan : null;
    var wanted = String((typeof d.helpMode === 'string' && d.helpMode) || (plan && typeof plan.mode === 'string' && plan.mode) || '').trim().toLowerCase();
    if (Object.prototype.hasOwnProperty.call(HELP_MODE_NAMES, wanted)) {
      fresh.helpMode = wanted;
      kept.helpMode = wanted;
      if (wanted === 'dynamic') {
        fresh.dynamicFormat = String(d.dynamicFormat || '').trim().toLowerCase() === 'sandwich' ? 'sandwich' : 'graduated';
        kept.format = fresh.dynamicFormat;
      }
      if (plan && wanted === 'custom') {
        if (typeof plan.before === 'boolean') fresh.helpBefore = plan.before;
        if (typeof plan.afterMiss === 'boolean') fresh.helpAfterMiss = plan.afterMiss;
        if (typeof plan.afterItem === 'boolean') fresh.helpAfterItem = plan.afterItem;
      }
      if (plan && plan.shortLadder === true && wanted !== 'check') fresh.helpShort = true;
    }
    var sound = knownSound(d.sound);
    var confused = sound ? knownSound(d.confused) : '';
    teachFocus = { sound: sound, confused: confused && confused !== sound ? confused : '', script: false };
    kept.sound = teachFocus.sound;
    kept.confused = teachFocus.confused;
    return kept;
  }
  function draftHelpItems(kept) {
    var items = [];
    if (kept.helpMode) {
      items.push('Help: ' + HELP_MODE_NAMES[kept.helpMode]
        + (kept.helpMode === 'dynamic' ? ' (' + (kept.format === 'sandwich' ? 'Try, teach, try again' : 'Help as they go') + ')' : '') + '.');
    }
    if (kept.sound) items.push('Target sound: /' + kept.sound + '/' + (kept.confused ? ' (picked /' + kept.confused + '/ instead)' : '') + '.');
    return items;
  }
  function applyWordSoundsDraft(draft) {
    if (!draft || draft.kind !== 'word_sounds' || !Array.isArray(draft.words) || !draft.words.length) {
      showReopen('The draft is not here any more. Choose or type your words below.', [], null);
      return;
    }
    var words = [], seen = Object.create(null);
    draft.words.forEach(function (raw) {
      if (typeof raw !== 'string' || words.length >= MAX_TYPED) return;
      var w = raw.trim();
      if (!w) return;
      var low = w.toLowerCase();
      if (seen[low]) return;
      seen[low] = true;
      words.push(w);
    });
    if (!words.length) {
      showReopen('No usable words were found in that draft. Choose or type your words below.', [], null);
      return;
    }
    reopenPending = null;
    clearTimeout(buildTimer);
    resetPreview(true);
    previewNoPicture = Object.create(null);
    previewOwnPic = {};
    clearBuilt();
    closePanels();
    var fresh = defaults();
    var keptHelp = applyDraftHelp(fresh, draft);
    var matchedActs = normalizeActivityIds(Array.isArray(draft.activities) ? draft.activities : []);
    if (matchedActs.length) fresh.activities = matchedActs;
    fresh.mode = 'own';
    fresh.own = words.join('\n').slice(0, 4000);
    state = fresh;
    picked = null;
    var n = words.length;
    var preset = ['regular', 'short', 'long'].filter(function (length) { return core.LESSON_LENGTHS[length] && wordsFor(length) === n; })[0];
    state.length = preset || 'custom';
    if (!preset) state.count = Math.max(1, Math.min(MAX_WORDS, n || CUSTOM_WORDS));
    if (typeof draft.title === 'string' && draft.title.trim()) {
      state.title = draft.title.trim().slice(0, 80);
      state.titleEdited = true;
      if ($('f-title')) $('f-title').value = state.title;
    }
    fromFile = Object.create(null);
    var carriedPics = 0;
    if (draft.pictures && typeof draft.pictures === 'object' && !Array.isArray(draft.pictures)) {
      Object.keys(draft.pictures).forEach(function (k) {
        if (!k || k === '__proto__' || k === 'constructor' || k === 'prototype') return;
        var wKey = String(k).trim().toLowerCase();
        if (!wKey || wKey === '__proto__' || wKey === 'constructor' || wKey === 'prototype') return;
        var safeUri = normalizeDraftPictureUri(draft.pictures[k]);
        if (!safeUri) return;
        fromFile[wKey] = { picture: { dataUri: safeUri, credit: { own: true } } };
        carriedPics++;
      });
    }
    picturesChoice = (carriedPics > 0 || state.activities.indexOf('decoding') >= 0) ? 'on' : '';
    picturesNote = '';
    if (Array.isArray(draft.homeLanguages) && draft.homeLanguages.length) {
      state.homeLanguages = cleanHomeLanguages(draft.homeLanguages);
    }
    if (draft.bilingualGlossary && typeof draft.bilingualGlossary === 'object' && !Array.isArray(draft.bilingualGlossary)) {
      state.bilingualGlossary = cleanGlossaryObj(draft.bilingualGlossary);
    }
    if ($('f-own')) $('f-own').value = state.own;
    syncActivities();
    openStrands();
    syncMode();
    drawOwn();
    if (typeof syncStationBilingualUi === 'function') syncStationBilingualUi();
    syncHelpUi();
    remember();
    // 2026-12-07 (round 5): a draft that names a home language for the sound bridge (draft.l1, a starter pack's)
    // turns the bridge on, as a Results link's l1 part does. Never in a check, which has no teaching.
    var bridgeName = state.helpMode !== 'check' && typeof draft.l1 === 'string' ? applyHomeLanguage(draft.l1) : '';
    if (myWords) readMine();
    var wsCodes = (window.AlloPacketHandoff && typeof window.AlloPacketHandoff.cleanStudentCodes === 'function')
      ? window.AlloPacketHandoff.cleanStudentCodes(draft.studentCodes) : [];
    if (wsCodes.length && $('f-batch-names')) {
      $('f-batch-names').value = wsCodes.join('\n');
      batchNamesChanged();
    }
    var readyWords = chosenWords();
    if (draft.openScript === true && state.helpMode !== 'check') teachFocus.script = true;
    goTo(readyWords.length ? 3 : 2, true);
    var items = [];
    if (wsCodes.length) items.push('Students (' + wsCodes.length + ' pre-filled in batch list): ' + wsCodes.join(', ') + '.');
    if (state.titleEdited) items.push('Title: ' + state.title + (/[.!?]$/.test(state.title) ? '' : '.'));
    if (state.activities.length) items.push(count(state.activities.length, 'activity', 'activities') + ': ' + listed(state.activities.map(core.activityLabel)) + '.');
    items = items.concat(draftHelpItems(keptHelp));
    if (bridgeName) items.push('Home-language sound bridge: ' + bridgeName + '. Change this in step 2, Home language sound focus.');
    if (carriedPics) items.push('Included ' + count(carriedPics, 'picture') + ' from AlloFlow.');
    show('reopen', true);
    showReopen('Loaded ' + count(words.length, 'word') + ' from AlloFlow.', items, null);
  }
  function applyCbmNwfDraft(draft) {
    if (!draft || typeof draft !== 'object' || draft.kind !== 'cbm_nwf') {
      showReopen('The NWF follow-up draft is not here any more. Choose or type your words below.', [], null);
      return;
    }
    var words = [], seen = Object.create(null);
    var rawWords = Array.isArray(draft.words) ? draft.words : [];
    rawWords.forEach(function (raw) {
      if (typeof raw !== 'string' || words.length >= MAX_TYPED) return;
      var w = raw.trim();
      if (!w) return;
      var low = w.toLowerCase();
      if (seen[low]) return;
      seen[low] = true;
      words.push(w);
    });
    var seededStarter = !words.length;
    if (seededStarter) words = NWF_STARTER_CVC_WORDS.slice();

    reopenPending = null;
    clearTimeout(buildTimer);
    resetPreview(true);
    previewNoPicture = Object.create(null);
    previewOwnPic = {};
    clearBuilt();
    closePanels();

    var prevHomeLangs = state && Array.isArray(state.homeLanguages) ? cleanHomeLanguages(state.homeLanguages) : [];
    var prevSpoken = state && directionBankNow() ? state.spokenDirections : '';
    var fresh = defaults();
    var keptHelp = applyDraftHelp(fresh, draft);
    if (prevHomeLangs.length) fresh.homeLanguages = prevHomeLangs;
    if (prevSpoken) fresh.spokenDirections = prevSpoken;
    var wantedActs = Array.isArray(draft.activities) ? draft.activities.slice() : [];
    if (wantedActs.indexOf('blending') < 0) wantedActs.push('blending');
    if (wantedActs.indexOf('mapping') < 0) wantedActs.push('mapping');
    var matchedActs = normalizeActivityIds(wantedActs);
    if (matchedActs.length) fresh.activities = matchedActs;
    fresh.mode = 'own';
    fresh.own = words.join('\n').slice(0, 4000);
    fresh.shapes = ['CVC'];
    fresh.shape = 'CVC';
    state = fresh;
    picked = null;
    var n = words.length;
    var preset = ['regular', 'short', 'long'].filter(function (length) { return core.LESSON_LENGTHS[length] && wordsFor(length) === n; })[0];
    state.length = preset || 'custom';
    if (!preset) state.count = Math.max(1, Math.min(MAX_WORDS, n || CUSTOM_WORDS));

    var cleanTitle = typeof draft.title === 'string' && draft.title.trim()
      ? draft.title.replace(/\s+/g, ' ').trim().slice(0, 80)
      : 'NWF Follow-Up: CVC Blending & Sound Mapping';
    state.title = cleanTitle;
    state.titleEdited = true;
    if ($('f-title')) $('f-title').value = state.title;

    fromFile = Object.create(null);
    picturesChoice = '';
    picturesNote = '';
    if ($('f-own')) $('f-own').value = state.own;
    syncActivities();
    openStrands();
    syncMode();
    drawOwn();
    syncStationBilingualUi();
    syncHelpUi();
    remember();
    if (myWords) readMine();
    if (draft.openScript === true && state.helpMode !== 'check') {
      teachFocus.script = true;
      goTo(3, true);
    } else {
      goTo(2, true);
    }

    var studentCodes = [];
    if (Array.isArray(draft.studentCodes)) {
      draft.studentCodes.forEach(function (code) {
        var c = String(code || '').replace(/\s+/g, ' ').trim().slice(0, 40);
        if (c && studentCodes.indexOf(c) < 0 && studentCodes.length < 40) studentCodes.push(c);
      });
    }
    if (studentCodes.length && $('f-batch-names')) {
      $('f-batch-names').value = studentCodes.join('\n');
      batchNamesChanged();
    }
    var focusSummary = typeof draft.focusSummary === 'string' ? draft.focusSummary.replace(/\s+/g, ' ').trim().slice(0, 240) : '';
    var items = [];
    if (studentCodes.length) items.push('Students: ' + studentCodes.join(', ') + '.');
    if (focusSummary) items.push('Focus: ' + focusSummary + (/[.!?]$/.test(focusSummary) ? '' : '.'));
    if (state.activities.length) items.push(count(state.activities.length, 'activity', 'activities') + ': ' + listed(state.activities.map(core.activityLabel)) + '.');
    items = items.concat(draftHelpItems(keptHelp));
    items.push(seededStarter
      ? 'Starter CVC decoding words (' + count(words.length, 'word') + ') loaded in Type my own words. Edit or add words anytime.'
      : 'Loaded ' + count(words.length, 'word') + ' in Type my own words.');
    items.push('Title: ' + state.title + (/[.!?]$/.test(state.title) ? '' : '.'));
    show('reopen', true);
    showReopen('NWF follow-up ready: CVC Blending and Sound Mapping pre-selected.', items, null);
  }
  function takeHandedDraft() {
    var handoff = window.AlloPacketHandoff;
    if (handoff && handoff.followup && typeof handoff.followup.isEditor === 'function' && handoff.followup.isEditor() && typeof handoff.followup.mount === 'function') {
      handoff.followup.mount(doc, 'word_sounds', function (draft) {
        if (draft && draft.kind === 'cbm_nwf') { applyCbmNwfDraft(draft); return true; }
        if (draft && draft.kind === 'word_sounds' && Array.isArray(draft.words) && draft.words.length) { applyWordSoundsDraft(draft); return true; }
        return false;
      });
      return;
    }
    var draftHash = (handoff && handoff.DRAFT_HASH) || '#import-draft';
    if (!handoff || typeof handoff.takeDraft !== 'function' || window.location.hash !== draftHash) return;
    try { window.history.replaceState(null, '', window.location.href.split('#')[0]); } catch (_) {}
    handoff.takeDraft().then(function (draft) {
      if (draft && draft.kind === 'word_sounds' && Array.isArray(draft.words) && draft.words.length) {
        applyWordSoundsDraft(draft);
      } else if (draft && draft.kind === 'cbm_nwf') {
        applyCbmNwfDraft(draft);
      } else {
        showReopen('The draft is not here any more. Choose or type your words below.', [], null);
      }
    }, function () { showReopen('This browser could not hand the draft over. Choose or type your words below.', [], null); });
  }

  // ---------------------------------------------------------------------------
  // Moving between the steps
  // ---------------------------------------------------------------------------
  function goTo(wanted, quiet) {
    var target = wanted;
    if (target >= 2 && !state.activities.length) {
      target = 1;
      openMore('activity-choices', true);
      setText('step-1-problem', 'Choose at least one activity to go on.');
    }
    if (target === 3) {
      if (state.mode === 'own') drawOwn(); else drawPick();
      if (drawWordStartReview().pending) {
        target = 2;
        setText('step-2-problem', 'Review the listed words and choose whether to keep them before making your file.');
      } else if (!chosenWords().length) {
        target = 2;
        setText('step-2-problem', state.mode === 'own' ? 'None of your words can be used yet. The note beside each word says why.'
          : state.hand ? 'None of the words you chose can be used yet. Check words in Choose the words yourself, or press Pick for me again there.'
            : 'No words fit yet. Loosen one choice above, or type your own words.');
      }
    }
    if (target !== 3) { clearTimeout(buildTimer); stopPreviewSession(); clearBuilt(); show('making', false); }
    // Sent back to the step already on screen: the reason is announced and the focus stays where it is.
    var stayed = target !== wanted && target === step;
    step = target;
    [1, 2, 3].forEach(function (n) { show('step-' + n, n === step); });
    Array.prototype.forEach.call(doc.querySelectorAll('.step-tab'), function (tab) {
      var n = Number(tab.getAttribute('data-go'));
      if (n === step) tab.setAttribute('aria-current', 'step'); else tab.removeAttribute('aria-current');
      tab.classList.toggle('is-done', n < step);
      var cue = n === step ? 'current' : (n < step ? 'done' : 'upcoming');
      tab.setAttribute('data-cvd-cue', cue);
      tab.setAttribute('data-make-step-cue', cue);
    });
    var name = productName();
    doc.title = (name ? name + ': ' : '') + 'Make phonics and sound practice, step ' + step + ' of 3';
    if (step === 1) { syncActivities(); openStrands(); }
    if (step === 2) { drawWords(); soundsNote(); }
    if (step === 3) { drawPictures(); drawLengths(); syncStationBilingualUi(); makeSoon(0); drawBatch(); }
    if (target === 2 && wanted === 3 && wordStartReview().pending && !quiet) {
      $('f-keep-word-starts').focus();
    } else if (!quiet && !stayed) {
      var heading = $('step-' + step + '-title');
      if (heading) {
        announce('Step ' + step + ' of 3: ' + String(heading.textContent || '').trim());
        heading.focus();
        scrollIntoViewRespectingMotion(heading, { block: 'start' });
      }
    }
  }

  function wire() {
    Array.prototype.forEach.call(doc.querySelectorAll('.step-tab'), function (tab) {
      tab.addEventListener('click', function () { goTo(Number(tab.getAttribute('data-go'))); });
    });
    $('next-1').addEventListener('click', function () { goTo(2); });
    $('back-2').addEventListener('click', function () { goTo(1); });
    $('next-2').addEventListener('click', function () { goTo(3); });
    $('f-word-start-filter').addEventListener('change', function () {
      wordStartPacket = state;
      filterWordStarts = this.checked;
      reviewedStarts = '';
      setText('step-2-problem', '');
      drawPick();
      drawWordStartReview();
    });
    $('f-keep-word-starts').addEventListener('change', function () {
      var review = wordStartReview();
      filterWordStarts = filterStartsOn();
      wordStartPacket = state;
      reviewedStarts = this.checked ? review.key : '';
      setText('step-2-problem', '');
      drawWordStartReview();
    });
    $('back-3').addEventListener('click', function () { goTo(2); });
    $('fix-words').addEventListener('click', function () { goTo(2); });
    $('fix-activities').addEventListener('click', function () { goTo(1); });
    $('retry').addEventListener('click', function () { makeSoon(0); });
    Array.prototype.forEach.call(doc.querySelectorAll('input[name="mode"]'), function (radio) {
      radio.addEventListener('change', function () { if (!radio.checked) return; state.mode = radio.value; remember(); drawWords(); });
    });
    Array.prototype.forEach.call(doc.querySelectorAll('input[name="help-mode"]'), function (radio) {
      radio.addEventListener('change', function () {
        if (!radio.checked) return;
        state.helpMode = radio.value;
        var hBox = $('help-mode-box');
        if (hBox) hBox.setAttribute('data-cvd-cue', state.helpMode || 'standard');
        syncHelpUi();
        remember();
        announce('Help mode: ' + state.helpMode + '.');
        if (step === 3) makeSoon(0);
      });
    });
    Array.prototype.forEach.call(doc.querySelectorAll('input[name="dynamic-format"]'), function (radio) {
      radio.addEventListener('change', function () {
        if (!radio.checked) return;
        state.dynamicFormat = radio.value === 'sandwich' ? 'sandwich' : 'graduated';
        syncHelpUi();
        remember();
        if (step === 3) makeSoon(0);
      });
    });
    if ($('f-l1-bridge')) $('f-l1-bridge').addEventListener('change', function () { state.l1Bridge = this.checked; syncHelpUi(); remember(); if (step === 3) makeSoon(0); });
    if ($('f-help-before')) $('f-help-before').addEventListener('change', function () { state.helpBefore = this.checked; syncHelpUi(); remember(); if (step === 3) makeSoon(0); });
    if ($('f-help-after-miss')) $('f-help-after-miss').addEventListener('change', function () { state.helpAfterMiss = this.checked; syncHelpUi(); remember(); if (step === 3) makeSoon(0); });
    if ($('f-help-after-item')) $('f-help-after-item').addEventListener('change', function () { state.helpAfterItem = this.checked; remember(); if (step === 3) makeSoon(0); });
    if ($('f-help-short')) $('f-help-short').addEventListener('change', function () { state.helpShort = this.checked; remember(); if (step === 3) makeSoon(0); });
    if ($('f-help-fade')) $('f-help-fade').addEventListener('change', function () { state.helpFade = this.checked; remember(); if (step === 3) makeSoon(0); });
    if ($('f-sound-warmup')) $('f-sound-warmup').addEventListener('change', function () { state.soundWarmup = this.checked; syncWarmupChosen(state.helpMode); remember(); if (step === 3) makeSoon(0); });
    if ($('sound-warmup-clear')) $('sound-warmup-clear').addEventListener('click', function () { state.warmupSounds = []; syncWarmupChosen(state.helpMode); remember(); if (step === 3) makeSoon(0); });
    if ($('f-phase')) $('f-phase').addEventListener('input', function () { state.phase = this.value.slice(0, 60); remember(); if (step === 3) makeSoon(400); });
    if ($('make-second-form')) $('make-second-form').addEventListener('click', function () {
      var orderVer = ['A', 'B', 'C'];
      var nextVer = orderVer[(orderVer.indexOf(state.version) + 1) % orderVer.length];
      state.version = nextVer;
      syncRadios('version', state.version);
      pickChanged(true);
      if (step === 3) makeSoon(0);
      setText('making-said', 'Switched to Form ' + nextVer + ' (same skill, different words).');
    });
    if ($('f-trace-cases')) $('f-trace-cases').addEventListener('change', function () { state.tracing = TRACE_CASES.indexOf(this.value) >= 0 ? this.value : 'both'; syncActivities(); remember(); });
    if ($('f-choices')) $('f-choices').addEventListener('change', function () { state.choices = CHOICE_LEVELS.indexOf(this.value) >= 0 ? this.value : 'medium'; syncActivities(); remember(); });
    if ($('f-show-letters')) $('f-show-letters').addEventListener('change', function () { state.showLetters = this.checked; syncActivities(); remember(); });
    $('f-sound').addEventListener('change', function () { state.sound = this.value; if (!state.sound) state.position = 'any'; pickChanged(false); });
    $('f-position').addEventListener('change', function () { state.position = this.value; pickChanged(false); });
    // 2026-11-30: optional deterministic L1-to-English phonological transfer focus helper (teacher-only, zero AI).
    (function initL1SoundLens() {
      var l1 = window.AlloPacketL1Phonology;
      var sel = $('f-l1-lang');
      var panel = $('l1-sound-panel');
      var summaryEl = $('l1-sound-summary');
      var chipsEl = $('l1-sound-chips');
      var statusEl = $('l1-sound-status');
      var guardEl = $('l1-sound-guardrail');
      if (!l1 || !sel || !panel || !chipsEl) {
        if ($('l1-sound-lens')) $('l1-sound-lens').hidden = true;
        return;
      }
      l1.listLanguages().forEach(function (lang) {
        var opt = doc.createElement('option');
        opt.value = lang.code;
        opt.textContent = lang.name + ' (' + lang.nativeName + ')';
        sel.appendChild(opt);
      });
      var mpWrap = doc.createElement('p');
      mpWrap.className = 'row';
      mpWrap.hidden = true;
      if (statusEl && statusEl.parentNode) statusEl.parentNode.insertBefore(mpWrap, statusEl.nextSibling);
      function clearMp() {
        while (mpWrap.firstChild) mpWrap.removeChild(mpWrap.firstChild);
        mpWrap.hidden = true;
      }
      function drawL1Panel() {
        var profile = l1.getLanguage(sel.value);
        while (chipsEl.firstChild) chipsEl.removeChild(chipsEl.firstChild);
        clearMp();
        if (statusEl) statusEl.textContent = '';
        if (!profile) {
          panel.hidden = true;
          return;
        }
        panel.hidden = false;
        if (summaryEl) summaryEl.textContent = profile.summary;
        if (guardEl) guardEl.textContent = l1.GUARDRAIL + ' Sources: ' + profile.sources.join('; ') + '.';
        profile.patterns.forEach(function (pat) {
          var btn = doc.createElement('button');
          btn.type = 'button';
          btn.className = 'btn btn-small';
          btn.setAttribute('data-l1-pattern', pat.id);
          btn.textContent = pat.label + (pat.examplePair ? ' (' + pat.examplePair + ')' : '');
          btn.addEventListener('click', function () {
            var soundVal = pat.makerSound || '';
            var validSound = !soundVal || Array.prototype.some.call($('f-sound').options, function (o) { return o.value === soundVal; });
            state.sound = validSound ? soundVal : '';
            state.position = pat.makerPosition || 'any';
            if (pat.makerShape) setShapes([pat.makerShape]);
            else setShapes([]);
            pickChanged(false);
            if (statusEl) statusEl.textContent = 'Applied focus: ' + pat.label + '. ' + pat.note;
            clearMp();
            if (typeof l1.findMinimalPairs === 'function' && wordlist && typeof wordlist.rows === 'function' && dictionary && typeof dictionary.lookup === 'function') {
              var voicedRows = wordlist.rows().filter(function (r) { return r && (r.kokoro || r.shards); });
              var pairs = l1.findMinimalPairs(profile.code, pat.id, voicedRows, function (w) { return dictionary.lookup(w); }, 6);
              if (pairs.length) {
                var mpBtn = doc.createElement('button');
                mpBtn.type = 'button';
                mpBtn.className = 'btn btn-small';
                mpBtn.setAttribute('data-l1-minimal-pairs', pat.id);
                var preview = pairs.slice(0, 3).map(function (p) { return p[0] + '/' + p[1]; }).join(', ');
                mpBtn.textContent = 'Load ' + pairs.length + ' minimal ' + (pairs.length === 1 ? 'pair' : 'pairs') + ' (' + preview + ')';
                mpBtn.addEventListener('click', function () {
                  var flat = [];
                  pairs.forEach(function (p) { flat.push(p[0], p[1]); });
                  state.mode = 'own';
                  state.own = flat.join(', ');
                  if ($('f-own')) $('f-own').value = state.own;
                  syncMode();
                  drawOwn();
                  remember();
                  if (statusEl) statusEl.textContent = 'Loaded ' + pairs.length + ' minimal ' + (pairs.length === 1 ? 'pair' : 'pairs') + ' (' + flat.length + ' voiced words) into Your words for ' + pat.label + '.';
                });
                mpWrap.appendChild(mpBtn);
                mpWrap.hidden = false;
              }
            }
          });
          chipsEl.appendChild(btn);
        });
      }
      sel.addEventListener('change', function () { drawL1Panel(); if (step === 3 && state.l1Bridge) makeSoon(0); });
      drawL1Panel();
    })();
    if ($('f-shapes')) $('f-shapes').addEventListener('change', function () {
      var checked = Array.prototype.map.call($('f-shapes').querySelectorAll('input[data-shape]:checked'), function (b) { return b.value; });
      setShapes(checked);
      pickChanged(false);
    });
    $('f-stage').addEventListener('change', function () { state.stage = this.value; pickChanged(false); });
    if ($('f-multi-stage')) $('f-multi-stage').addEventListener('change', function () {
      state.multiStage = this.checked;
      if (state.multiStage && !state.stages.length && state.stage) state.stages = cleanStages([state.stage]);
      if (!state.multiStage && state.stages.length === 1) state.stage = state.stages[0];
      pickChanged(false);
    });
    if ($('stage-pills')) $('stage-pills').addEventListener('change', function () {
      var checked = Array.prototype.map.call($('stage-pills').querySelectorAll('input[data-stage]:checked'), function (b) { return b.value; });
      state.stages = cleanStages(checked);
      pickChanged(false);
    });
    if ($('shape-clear')) $('shape-clear').addEventListener('click', function () { setShapes([]); pickChanged(false); });
    if ($('stage-multi-clear')) $('stage-multi-clear').addEventListener('click', function () { state.stages = []; pickChanged(false); });
    if ($('own-use-all')) $('own-use-all').addEventListener('click', function () {
      var ready = ownRows.filter(function (row) { return row.ok; }).length;
      if (!ready) return;
      state.length = 'custom';
      state.count = Math.max(1, Math.min(MAX_WORDS, ready));
      syncRadios('length', state.length);
      if ($('f-count')) $('f-count').value = String(state.count);
      remember();
      drawOwn();
      drawQuick();
    });
    if ($('group-add')) $('group-add').addEventListener('click', addGroup);
    // "Other curricula": add or take away their stages. Taking them away while one is chosen goes back to "Any stage".
    $('f-stage-other').addEventListener('change', function () {
      otherStagesOn = this.checked;
      var changedStage = false;
      if (!otherStagesOn) {
        if (otherStage(stageRow(state.stage))) { state.stage = ''; changedStage = true; }
        var kept = state.stages.filter(function (id) { return !otherStage(stageRow(id)); });
        if (kept.length !== state.stages.length) { state.stages = kept; changedStage = true; }
      }
      if (changedStage) pickChanged(false); else syncPickControls();
    });
    $('pick-restore').addEventListener('click', function () { state.removed = []; remember(); drawPick(); $('pick-line').focus(); });
    mountOwnQuickAddBar();
    $('f-own').addEventListener('input', function () {
      state.own = this.value.slice(0, 4000);
      remember();
      clearTimeout(ownTimer);
      ownTimer = setTimeout(drawOwn, 250);
    });
    Array.prototype.forEach.call(doc.querySelectorAll('input[name="version"]'), function (radio) {
      radio.addEventListener('change', function () { if (!radio.checked) return; state.version = radio.value; syncRadios('version', state.version); pickChanged(true); });
    });
    Array.prototype.forEach.call(doc.querySelectorAll('input[name="length"]'), function (radio) {
      radio.addEventListener('change', function () { if (!radio.checked) return; state.length = radio.value; remember(); syncRadios('length', state.length); lengthChanged(0); });
    });
    $('f-count').addEventListener('input', function () { countTyped(this); });
    $('f-count').addEventListener('blur', function () { if (wordCount(Number(this.value)) !== wordsFor(state.length)) { this.value = String(wordsFor(state.length)); } });
    if ($('count-less')) $('count-less').addEventListener('click', function () { stepCount(-1); });
    if ($('count-more')) $('count-more').addEventListener('click', function () { stepCount(1); });
    if ($('pick-shuffle')) $('pick-shuffle').addEventListener('click', pickDifferent);
    if ($('pick-common')) $('pick-common').addEventListener('click', pickCommon);
    // "Make this file": straight to step 3 with what is chosen now. goTo sends the teacher back with
    // the reason when there is no activity or no word yet.
    if ($('quick-make')) $('quick-make').addEventListener('click', function () { goTo(3); });
    Array.prototype.forEach.call(doc.querySelectorAll('#quick [data-recipe]'), function (btn) {
      btn.addEventListener('click', function () { applyRecipe(btn.getAttribute('data-recipe')); });
    });
    // 2026-12-18: Visible 1-click Quick-start classroom recipes strip at the top of Step 1.
    (function mountClassroomQuickRecipes() {
      var step1 = $('step-1');
      var quickBox = $('quick');
      if (!step1 || !quickBox || $('make-quick-recipes')) return;
      var CLASSROOM_RECIPES = [
        { id: 'cvc-blending-10', label: 'K–1 CVC Blending (10 words)', base: 'blending-cvc', helpMode: 'standard', count: 10 },
        { id: 'digraphs-dynamic-script', label: 'Gr 1–2 Digraphs Dynamic Check + Script', base: 'digraphs-blends', helpMode: 'dynamic', count: 10,
          words: ['ship', 'chin', 'thin', 'fish', 'much', 'bath', 'shop', 'rich', 'path', 'dish', 'shut', 'chip', 'thick', 'rash', 'cash'] },
        { id: 'silent-e-spelling', label: 'Gr 2–3 Silent-E Spelling', base: 'spelling-practice', helpMode: 'standard', count: 10,
          words: ['make', 'like', 'home', 'game', 'bike', 'rope', 'cake', 'kite', 'bone', 'name', 'lake', 'time', 'nose', 'ride', 'wave'] },
        { id: 'quick-5-word-check', label: 'Quick 5-Word Check', base: 'blending-cvc', helpMode: 'check', count: 5 },
      ];
      var wrap = doc.createElement('div');
      wrap.id = 'make-quick-recipes';
      wrap.className = 'quick-classroom-recipes';
      wrap.setAttribute('role', 'group');
      wrap.setAttribute('aria-label', 'Quick-start classroom recipes');
      var head = doc.createElement('span');
      head.className = 'quick-classroom-recipes-head';
      head.textContent = 'Quick-start classroom recipes';
      var topBar = doc.createElement('div');
      topBar.className = 'quick-classroom-recipes-top';
      var simpleBtn = doc.createElement('button');
      simpleBtn.type = 'button';
      simpleBtn.id = 'make-simple-view-toggle';
      simpleBtn.className = 'btn btn-small make-simple-toggle';
      simpleBtn.setAttribute('aria-pressed', 'false');
      simpleBtn.textContent = 'Simple view: off';
      var SIMPLE_FOLDS = [
        'more-help-modes', 'more-1', 'about-levels', 'more-2', 'stage-other', 'pick-out-box',
        'l1-sound-lens', 'pick-list', 'home-language-choices', 'glossary-fold', 'ws-item-editor',
        'follow-ups-fold', 'more-3', 'paper-more', 'station-bilingual-fold', 'batch'
      ];
      simpleBtn.addEventListener('click', function () {
        var mainEl = doc.querySelector('main');
        var on = mainEl ? mainEl.classList.toggle('make-simple-view') : (simpleBtn.getAttribute('aria-pressed') !== 'true');
        simpleBtn.setAttribute('aria-pressed', String(on));
        simpleBtn.textContent = on ? 'Simple view: on' : 'Simple view: off';
        if (on) {
          SIMPLE_FOLDS.forEach(function (fid) {
            var fold = $(fid);
            if (fold && fold.tagName === 'DETAILS') fold.open = false;
          });
        }
        status.textContent = on
          ? 'Simple view on: showing core 3-step controls only.'
          : 'Simple view off: showing all controls.';
      });
      topBar.appendChild(head);
      topBar.appendChild(simpleBtn);
      var row = doc.createElement('div');
      row.className = 'quick-classroom-recipes-row';
      var status = doc.createElement('p');
      status.id = 'make-quick-recipes-status';
      status.className = 'hint quick-classroom-recipes-status';
      status.setAttribute('role', 'status');
      status.setAttribute('aria-live', 'polite');

      var buttons = [];
      CLASSROOM_RECIPES.forEach(function (rec) {
        var btn = doc.createElement('button');
        btn.type = 'button';
        btn.className = 'btn btn-small';
        btn.setAttribute('data-class-recipe', rec.id);
        btn.setAttribute('data-cvd-cue', rec.helpMode || 'standard');
        btn.setAttribute('aria-pressed', 'false');
        btn.textContent = rec.label;
        btn.addEventListener('click', function () {
          applyRecipe(rec.base, rec);
          var radio = doc.querySelector('input[name="help-mode"][value="' + rec.helpMode + '"]');
          if (radio) {
            radio.checked = true;
            radio.dispatchEvent(new Event('change', { bubbles: true }));
          }
          var countEl = $('f-count');
          if (countEl) {
            countEl.value = String(rec.count);
            if (state.hand) drawPick();
            countEl.dispatchEvent(new Event('input', { bubbles: true }));
          }
          buttons.forEach(function (other) {
            other.setAttribute('aria-pressed', String(other === btn));
          });
          var rMsg = 'Applied ' + rec.label + '. Choose Make this file or adjust the settings below.';
          status.textContent = rMsg;
          announce(rMsg);
        });
        buttons.push(btn);
        row.appendChild(btn);
      });

      wireRovingButtons(row, 'button[data-class-recipe]');
      wrap.appendChild(topBar);
      wrap.appendChild(row);
      wrap.appendChild(status);
      step1.insertBefore(wrap, quickBox);
    })();
    wireWordList();
    $('f-title').addEventListener('input', function () {
      state.title = this.value;
      state.titleEdited = !!this.value.trim();
      remember();
      makeSoon(700);
    });
    $('f-title').addEventListener('blur', function () { if (!state.titleEdited) this.value = autoTitle(); });
    wireBatch();
    wireItemEditor();
    $('f-pictures').addEventListener('change', function () { picturesChoice = this.checked ? 'on' : 'off'; picturesNote = ''; remember(); makeSoon(0); drawLengths(); });
    if ($('f-repeat-missed')) $('f-repeat-missed').addEventListener('change', function () { state.repeatMissed = this.checked; this.parentNode.classList.toggle('is-on', this.checked); remember(); makeSoon(0); drawLengths(); });
    // 2026-12-07 (round 4): no score at the end (step 3); extra chips in Break it Down and matched second try (step 1).
    if ($('f-hide-score')) $('f-hide-score').addEventListener('change', function () { state.hideEndScore = this.checked; this.parentNode.classList.toggle('is-on', this.checked); remember(); makeSoon(0); drawLengths(); });
    if ($('f-fewer-words')) $('f-fewer-words').addEventListener('change', function () { state.fewerWords = this.checked; this.parentNode.classList.toggle('is-on', this.checked); remember(); makeSoon(0); drawLengths(); });
    if ($('f-seg-chips')) $('f-seg-chips').addEventListener('change', function () { state.segExtraChips = segChipCount(this.value) || ''; syncExtraOptionsUi(); remember(); if (step === 3) makeSoon(0); });
    if ($('f-matched-retest')) $('f-matched-retest').addEventListener('change', function () { state.matchedRetest = this.checked; this.parentNode.classList.toggle('is-on', this.checked); remember(); if (step === 3) makeSoon(0); });
    // 2026-12-08 (round 6): "Use another word" and "Put back the first words" in Words for the check after teaching.
    if ($('follow-ups')) $('follow-ups').addEventListener('click', followUpPressed);
    if ($('follow-ups')) $('follow-ups').addEventListener('keydown', followUpKeyHeld);
    // 2026-11-18: the questions' order. The switch is in step 1 (step 3 makes the file again when it opens); "Question
    // order" is in step 3's More options.
    if ($('f-mix')) $('f-mix').addEventListener('change', function () { state.mix = this.checked; state.questionOrder = null; state.mixSeed = null; syncActivities(); remember(); });
    // 2026-12-09: the words are picked again for the new number (see fileCount); a teacher's own order named the old words.
    if ($('f-split-words')) $('f-split-words').addEventListener('change', function () { state.splitWords = this.checked; state.questionOrder = null; syncActivities(); if (state.mode === 'own') drawOwn(); else drawPick(); remember(); });
    if ($('order-edit')) $('order-edit').addEventListener('click', function () { var editor = $('order-editor'); editor.hidden = !editor.hidden; drawOrder(); });
    if ($('order-remix')) $('order-remix').addEventListener('click', function () {
      state.mixSeed = (typeof state.mixSeed === 'number' ? state.mixSeed : seed() * 100) + 1;
      setText('order-said', 'Mixed again.');
      makeSoon(0);
    });
    if ($('order-reset')) $('order-reset').addEventListener('click', function () {
      state.questionOrder = null;
      setText('order-said', state.mix !== false ? 'Back to the mix.' : 'Back to one activity at a time.');
      drawOrder();
      drawLengths();
      $('order-edit').focus();
      makeSoon(0);
    });
    if ($('order-list')) $('order-list').addEventListener('click', function (event) {
      var button = event.target && event.target.closest ? event.target.closest('[data-order-key]') : null;
      if (button && !button.disabled) moveQuestion(button.getAttribute('data-order-key'), Number(button.getAttribute('data-order-by')));
    });
    if ($('f-directions-once')) $('f-directions-once').addEventListener('change', function () { state.directionsOnce = this.checked; this.parentNode.classList.toggle('is-on', this.checked); remember(); makeSoon(0); drawLengths(); });
    if ($('f-station-mode')) $('f-station-mode').addEventListener('change', function () {
      state.stationMode = this.checked;
      if (this.parentNode) this.parentNode.classList.toggle('is-on', this.checked);
      remember();
      if (step === 3) makeSoon(0);
    });
    if ($('f-include-attribution')) $('f-include-attribution').addEventListener('change', function () {
      state.includeAttribution = this.checked;
      if (this.parentNode) this.parentNode.classList.toggle('is-on', this.checked);
      remember();
      if (step === 3) makeSoon(0);
    });
    if ($('f-glossary')) $('f-glossary').addEventListener('input', function () {
      state.bilingualGlossary = parseGlossaryText(this.value);
      remember();
      if (step === 3) makeSoon(180);
    });
    mountStationBilingualUi();
    $('save').addEventListener('click', saveFile);
    if ($('open-present-export')) $('open-present-export').addEventListener('click', remember);
    // Print word cards (packets-print-cards.js): this file's words, title and picture choice, read when pressed.
    // The drawings come through loadPictures, so they are fetched once for both.
    var cards = window.AlloPacketPrintCards;
    if (cards && typeof cards.wire === 'function') cards.wire($('print-cards'), function () {
      return {
        words: fileWords(),
        title: titleNow(),
        pictures: !!$('f-pictures').checked,
        symbols: symbols,
        readingSymbolsExt: getReadingSymbolsExt(),
        semanticBridge: null,
        matcher: getStrictMatcher(),
        loadPictures: (symbols || getReadingSymbolsExt()) ? loadPictures : null,
        own: ownFor,
        mode: state.helpMode === 'check' ? 'probe' : 'practice',
        homeLanguages: cleanHomeLanguages(state.homeLanguages),
        bilingualGlossary: state.helpMode !== 'check' ? cleanGlossaryObj(state.bilingualGlossary) : null
      };
    });
    var wordSoundsWorksheetState = function () {
      var activeActs = lastLesson && Array.isArray(lastLesson.blocks) && lastLesson.blocks.length
        ? lastLesson.blocks.map(function (b) { return b.activity; })
        : order.filter(function (id) { return state.activities.indexOf(id) >= 0; });
      var activeWords = lastManifest && lastManifest.words && Array.isArray(lastManifest.words.used) && lastManifest.words.used.length
        ? lastManifest.words.used.slice()
        : fileWords();
      return {
        lesson: lastLesson,
        blocks: lastLesson && Array.isArray(lastLesson.blocks) ? lastLesson.blocks : null,
        images: lastLesson && lastLesson.images ? lastLesson.images : null,
        audio: lastLesson && lastLesson.audio ? lastLesson.audio : null,
        manifest: lastManifest,
        words: activeWords,
        activities: activeActs,
        title: titleNow(),
        pictures: !!$('f-pictures').checked,
        symbols: symbols,
        readingSymbolsExt: getReadingSymbolsExt(),
        semanticBridge: null,
        matcher: getStrictMatcher(),
        loadPictures: (symbols || getReadingSymbolsExt()) ? loadPictures : null,
        own: ownFor,
        dictionary: dictionary,
        core: core,
        tracing: state.tracing,
        mode: state.helpMode === 'check' ? 'probe' : 'practice',
        helpMode: state.helpMode || 'standard',
        helpFadeAfter: (state.helpFade && (state.helpMode === 'practice' || (state.helpMode === 'custom' && state.helpBefore))) ? 2 : 0,
        dynamicFormat: state.dynamicFormat === 'sandwich' ? 'sandwich' : 'graduated',
        // 2026-12-07: the sound these words are for, and the sound a student picked instead (from a results link or
        // hand-off) while that is still the sound. The built lesson is "lesson" above: a second "lesson" key here
        // used to replace it with null, so the Teacher script never saw the file's follow-up words.
        sound: teachSoundNow(),
        confused: teachFocus.confused && teachFocus.sound && teachFocus.sound === teachSoundNow() ? teachFocus.confused : '',
        l1Lang: ($('f-l1-lang') && $('f-l1-lang').value) || '',
        homeLanguages: cleanHomeLanguages(state.homeLanguages),
        bilingualGlossary: state.helpMode !== 'check' ? cleanGlossaryObj(state.bilingualGlossary) : null,
        loadTeachClips: loadTeachSoundsDirect,
        loadPhonemeClip: function (label) { return phonemeClip(label); },
        loadWordClip: function (word) { return bankClip(word); }
      };
    };
    if (cards && typeof cards.wireWorksheet === 'function') cards.wireWorksheet($('print-worksheet'), wordSoundsWorksheetState);
    if (cards && typeof cards.wireDirectInstructionScript === 'function') cards.wireDirectInstructionScript($('print-di-script'), wordSoundsWorksheetState);
    var soundTeachStudioState = function () {
      var ws = wordSoundsWorksheetState();
      var studioWords = Array.isArray(ws.words) ? ws.words.slice() : [];
      if (!studioWords.length && state.mode !== 'own') {
        try {
          var previewPick = picked || pick();
          if (previewPick && Array.isArray(previewPick.words)) {
            studioWords = previewPick.words.slice(0, fileCount(state.length));
          }
        } catch (_) {}
      }
      return {
        lesson: ws.lesson,
        blocks: ws.blocks,
        words: studioWords,
        images: ws.images,
        title: ws.title,
        core: core,
        dictionary: dictionary,
        symbols: symbols,
        readingSymbolsExt: getReadingSymbolsExt(),
        loadPictures: (symbols || getReadingSymbolsExt()) ? loadPictures : null,
        sound: ws.sound,
        confused: ws.confused,
        l1Lang: ws.l1Lang,
        learners: carriedLearners.slice(),
        fromCtx: carriedFromCtx,
        loadTeachClips: loadTeachSoundsDirect,
        loadPhonemeClip: function (label) { return phonemeClip(label); },
        loadWordClip: function (word) { return bankClip(word); },
        canOpenScript: state.helpMode !== 'check',
        // 2026-12-14: the sounds taught in the panel become the warm-up of the student's practice file.
        onUseSounds: state.helpMode === 'check' ? null : useTaughtSounds,
        onOpenScript: function () {
          var btn = $('print-di-script');
          if (btn && !btn.hidden && typeof btn.click === 'function') btn.click();
        }
      };
    };
    if (window.AlloSoundTeachStudio && typeof window.AlloSoundTeachStudio.wireButton === 'function') {
      window.AlloSoundTeachStudio.wireButton($('open-sound-teach'), soundTeachStudioState);
      window.AlloSoundTeachStudio.wireButton($('open-sound-teach-step1'), soundTeachStudioState);
    }
    // Wiring shows the button. In Check mode it is hidden again, and its one-line explanation follows it.
    syncHelpUi();
    if (cards && typeof cards.wireWorksheetAudio === 'function') cards.wireWorksheetAudio($('worksheet-audio'), wordSoundsWorksheetState);
    var activeWordSoundsPrintOpts = function (wsStateArg) {
      var udl = { fontFamily: 'arial', pageSize: 'letter', bilingualLang: '' };
      try {
        var rawUdl = window.localStorage && typeof window.localStorage.getItem === 'function' ? window.localStorage.getItem('alloflow-packets-packs-udl/1') : '';
        if (rawUdl) {
          var parsedUdl = JSON.parse(rawUdl, function (k, v) {
            return k === '__proto__' || k === 'constructor' || k === 'prototype' ? undefined : v;
          });
          if (parsedUdl && typeof parsedUdl === 'object') {
            var ff = typeof parsedUdl.fontFamily === 'string' ? parsedUdl.fontFamily.trim().toLowerCase() : '';
            if (ff === 'arial' || ff === 'lexend' || ff === 'atkinson' || ff === 'opendyslexic' || ff === 'andika') udl.fontFamily = ff;
            var ps = typeof parsedUdl.pageSize === 'string' ? parsedUdl.pageSize.trim().toLowerCase() : '';
            if (ps === 'a4' || ps === 'letter') udl.pageSize = ps;
            var bi = typeof parsedUdl.bilingualLang === 'string' ? parsedUdl.bilingualLang.trim().toLowerCase() : '';
            if (SHARED_BI_LANGS.indexOf(bi) >= 0) udl.bilingualLang = bi;
          }
        }
      } catch (_) {}
      var liveOpts = null;
      if (cards && typeof cards.getCustomizerOptions === 'function') {
        try { liveOpts = cards.getCustomizerOptions('ws'); } catch (_) {}
      } else if (cards && typeof cards.worksheetOptions === 'function') {
        try { liveOpts = cards.worksheetOptions(); } catch (_) {}
      }
      var homeLangs = (wsStateArg && Array.isArray(wsStateArg.homeLanguages) && wsStateArg.homeLanguages.length)
        ? wsStateArg.homeLanguages
        : (state && Array.isArray(state.homeLanguages) ? state.homeLanguages : []);
      var chosenFont = (liveOpts && liveOpts.fontFamily) || udl.fontFamily;
      var chosenPage = (liveOpts && liveOpts.pageSize) || udl.pageSize;
      var chosenBi = (liveOpts && liveOpts.bilingualLang) || homeLangs[0] || udl.bilingualLang || '';
      var chosenReflect = !!(liveOpts && liveOpts.selfReflection === true);
      return {
        fontFamily: chosenFont,
        pageSize: chosenPage,
        bilingualLang: chosenBi,
        selfReflection: chosenReflect,
      };
    };
    if ($('download-bundle')) $('download-bundle').addEventListener('click', function () {
      if (!built || !built.html) return;
      var zipKit = window.AlloPacketZip;
      if (!zipKit || typeof zipKit.create !== 'function' || !cards || typeof cards.buildWordSoundsWorksheetHtml !== 'function') return;
      var btn = $('download-bundle');
      var prevText = btn ? btn.textContent : '';
      if (btn) { btn.disabled = true; btn.textContent = 'Building bundle...'; }
      var restore = function () {
        if (btn) { btn.disabled = false; btn.textContent = prevText || 'Download classroom bundle (.zip)'; }
      };
      var wsState, po;
      try {
        wsState = wordSoundsWorksheetState();
        po = activeWordSoundsPrintOpts(wsState);
      } catch (_) {
        restore();
        return;
      }
      var ext = '.html';
      var docxExt = '.docx';
      var isWsCheckBundle = !!(wsState && (wsState.mode === 'probe' || wsState.mode === 'check')) || !!(state && state.helpMode === 'check');
      var finishZip = function (extraEntries, teachDeckHtml) {
        try {
          var zip = zipKit.create();
          var bundleFiles = [
            { name: '01-Interactive-Packet' + ext, role: 'Student digital', note: 'Offline interactive phonics and sound practice packet (open in any browser)' },
          ];
          zip.add('01-Interactive-Packet' + ext, built.html);
          if (!isWsCheckBundle) {
            bundleFiles.push({ name: '02-Worksheet-Scaffolded' + ext, role: 'Student paper', note: 'Printable scaffolded worksheet (no answer key)' });
            zip.add('02-Worksheet-Scaffolded' + ext, cards.buildWordSoundsWorksheetHtml(wsState, { showPictures: true, showHints: true, showSyllables: true, includeAnswerKey: false, showListeningWords: false, fontFamily: po.fontFamily, pageSize: po.pageSize, bilingualLang: po.bilingualLang, selfReflection: po.selfReflection }));
          }
          bundleFiles.push(
            { name: '03-Worksheet-Independent' + ext, role: 'Student paper', note: isWsCheckBundle ? 'Printable check worksheet (no hints or answer key)' : 'Printable independent worksheet (no hints or answer key)' },
            { name: '04-Teacher-Answer-Key' + ext, role: 'Teacher only', note: 'Printable worksheet with Teacher Answer Key' }
          );
          zip.add('03-Worksheet-Independent' + ext, cards.buildWordSoundsWorksheetHtml(wsState, { showPictures: false, showHints: false, showSyllables: false, includeAnswerKey: false, showListeningWords: false, fontFamily: po.fontFamily, pageSize: po.pageSize, bilingualLang: po.bilingualLang, selfReflection: po.selfReflection }));
          zip.add('04-Teacher-Answer-Key' + ext, cards.buildWordSoundsWorksheetHtml(wsState, { showPictures: !isWsCheckBundle, showHints: !isWsCheckBundle, showSyllables: !isWsCheckBundle, includeAnswerKey: true, fontFamily: po.fontFamily, pageSize: po.pageSize, bilingualLang: po.bilingualLang, selfReflection: po.selfReflection }));
          (extraEntries || []).forEach(function (entry) {
            if (entry && entry.name && entry.data !== undefined && entry.data !== null) {
              zip.add(entry.name, entry.data);
              bundleFiles.push({ name: entry.name, role: 'Editable Word', note: 'Editable Word document (.docx)' });
            }
          });
          if (typeof cards.buildWordSoundsAudioPlan === 'function') {
            try {
              var audioPlan = cards.buildWordSoundsAudioPlan(wsState, {});
              if (audioPlan && audioPlan.clipCount > 0) {
                var audioHtml = typeof cards.buildAudioCompanionHtml === 'function'
                  ? cards.buildAudioCompanionHtml(audioPlan, { fontFamily: po.fontFamily, pageSize: po.pageSize })
                  : (typeof cards.buildWordSoundsAudioCompanionHtml === 'function' ? cards.buildWordSoundsAudioCompanionHtml(wsState, { fontFamily: po.fontFamily, pageSize: po.pageSize }) : '');
                if (audioHtml) {
                  zip.add('08-Offline-Audio-Companion' + ext, audioHtml);
                  bundleFiles.push({ name: '08-Offline-Audio-Companion' + ext, role: 'Teacher audio tool', note: 'Offline read-aloud companion with live scoring' });
                }
              }
            } catch (_) {}
          }
          if (!isWsCheckBundle && typeof cards.buildDirectInstructionScriptHtml === 'function') {
            try {
              var diHtml = cards.buildDirectInstructionScriptHtml(wsState, { pageSize: po.pageSize });
              if (diHtml) {
                zip.add('09-Teacher-Script' + ext, diHtml);
                bundleFiles.push({ name: '09-Teacher-Script' + ext, role: 'Teacher script', note: 'What to say and do to teach these words before students open the file (a Direct Instruction script: I do, we do, you do)' });
              }
            } catch (_) {}
          }
          if (!isWsCheckBundle && typeof teachDeckHtml === 'string' && teachDeckHtml) {
            zip.add('10-Sound-Teaching-Sequences' + ext, teachDeckHtml);
            bundleFiles.push({ name: '10-Sound-Teaching-Sequences' + ext, role: 'Teacher teaching deck', note: 'Offline interactive 3-beat sound & word teaching sequences (Watch & listen, Say it with me, Your turn)' });
          }
          if (window.AlloPacketHandoff && typeof window.AlloPacketHandoff.buildBundleReadme === 'function') {
            zip.add('00-README.txt', window.AlloPacketHandoff.buildBundleReadme({
              title: titleNow() || 'Phonics and Sound Practice Packet',
              maker: 'Phonics & Sounds Maker',
              mode: wsState && wsState.mode ? wsState.mode : 'practice',
              fontFamily: po.fontFamily,
              pageSize: po.pageSize,
              homeLanguages: wsState && wsState.homeLanguages && wsState.homeLanguages.length ? wsState.homeLanguages : po.bilingualLang,
              selfReflection: !isWsCheckBundle && !!po.selfReflection,
              stationMode: !!(state && state.stationMode),
              files: bundleFiles,
            }));
          }
          var slug = String(titleNow() || 'word-sounds').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60) || 'word-sounds';
          var url = '';
          try { url = URL.createObjectURL(new Blob(zip.finish(), { type: 'application/zip' })); } catch (_) { url = ''; }
          if (url) {
            saveBlob(url, slug + '-classroom-bundle.zip');
            window.setTimeout(function () { try { URL.revokeObjectURL(url); } catch (_) {} }, 10000);
          }
        } finally {
          restore();
        }
      };
      var ownWords = [];
      var seenOwn = Object.create(null);
      var addOwnWord = function (w) {
        var s = String(w || '').trim();
        if (!s) return;
        var k = s.toLowerCase();
        if (!seenOwn[k]) { seenOwn[k] = true; ownWords.push(s); }
      };
      (Array.isArray(wsState.words) ? wsState.words : []).forEach(addOwnWord);
      if (typeof cards.normalizeWorksheetModel === 'function') {
        try {
          var preModel = cards.normalizeWorksheetModel(wsState, { pictures: false });
          if (preModel && Array.isArray(preModel.words)) preModel.words.forEach(addOwnWord);
        } catch (_) {}
      }
      var resolveOwn, loadDocx, loadTeachDeck;
      try {
        resolveOwn = typeof wsState.own === 'function'
          ? Promise.resolve().then(function () { return wsState.own(ownWords); }).then(function (found) {
            return found && typeof found === 'object' ? found : null;
          }).catch(function () { return null; })
          : Promise.resolve(wsState.own && typeof wsState.own === 'object' ? wsState.own : null);
        loadDocx = typeof cards.ensureDocx === 'function'
          ? Promise.resolve().then(function () { return cards.ensureDocx(); }).catch(function () { return null; })
          : Promise.resolve(window.AlloPacketDocx || window.AlloPacketsDocx || null);
        loadTeachDeck = (!isWsCheckBundle && window.AlloSoundTeachStudio && typeof window.AlloSoundTeachStudio.buildBundleTeachHtml === 'function')
          ? Promise.resolve().then(function () { return window.AlloSoundTeachStudio.buildBundleTeachHtml(soundTeachStudioState()); }).catch(function () { return ''; })
          : Promise.resolve('');
      } catch (_) {
        restore();
        return;
      }
      Promise.all([resolveOwn, loadDocx, loadTeachDeck]).then(function (parts) {
        var resolvedOwn = parts[0];
        var docxMod = parts[1];
        var teachDeckHtml = typeof parts[2] === 'string' ? parts[2] : '';
        wsState = Object.assign({}, wsState, { own: resolvedOwn });
        if (!docxMod) { finishZip([], teachDeckHtml); return; }
        var prep = function (m) {
          if (typeof cards.prepareDocxModelAsync === 'function') return cards.prepareDocxModelAsync(docxMod, m);
          if (typeof docxMod.prepareImagesAsync === 'function') {
            return Promise.resolve().then(function () { return docxMod.prepareImagesAsync(m, window, doc); }).then(function (p) { return p || m; }, function () { return m; });
          }
          return Promise.resolve(m);
        };
        var jobs = [];
        if (typeof docxMod.buildWordSoundsDocx === 'function' && typeof cards.normalizeWorksheetModel === 'function' && typeof cards.buildWordSoundsDocxModel === 'function') {
          try {
            var scaffModel = !isWsCheckBundle
              ? cards.normalizeWorksheetModel(wsState, { pictures: true, hints: true, syllables: true, answerKey: false, showListeningWords: false, fontFamily: po.fontFamily, pageSize: po.pageSize, bilingualLang: po.bilingualLang, selfReflection: po.selfReflection })
              : null;
            if (scaffModel && scaffModel.sections && scaffModel.sections.length) {
              var scaffDoc = cards.buildWordSoundsDocxModel(scaffModel);
              jobs.push(prep(scaffDoc).then(function (prepared) {
                var res = docxMod.buildWordSoundsDocx(prepared, { zip: zipKit, filename: '05-Worksheet-Scaffolded' + docxExt });
                return res && res.bytes ? { name: '05-Worksheet-Scaffolded' + docxExt, data: res.bytes } : null;
              }).catch(function () { return null; }));
            }
            var indepModel = cards.normalizeWorksheetModel(wsState, { pictures: false, hints: false, syllables: false, answerKey: false, showListeningWords: false, fontFamily: po.fontFamily, pageSize: po.pageSize, bilingualLang: po.bilingualLang, selfReflection: po.selfReflection });
            if (indepModel && indepModel.sections && indepModel.sections.length) {
              var indepDoc = cards.buildWordSoundsDocxModel(indepModel);
              jobs.push(prep(indepDoc).then(function (prepared) {
                var res = docxMod.buildWordSoundsDocx(prepared, { zip: zipKit, filename: '06-Worksheet-Independent' + docxExt });
                return res && res.bytes ? { name: '06-Worksheet-Independent' + docxExt, data: res.bytes } : null;
              }).catch(function () { return null; }));
            }
          } catch (_) {}
        }
        if (typeof docxMod.buildWordCardsDocx === 'function') {
          try {
            var cardWords = Array.isArray(wsState.words) ? wsState.words.filter(Boolean) : [];
            if (cardWords.length) {
              var pics = wsState.pictures && typeof cards.picturesOf === 'function'
                ? cards.picturesOf(cardWords, wsState.own, wsState.symbols, wsState.matcher, wsState.readingSymbolsExt, wsState.semanticBridge, { strictConcrete: true, preferDiagrams: false })
                : Object.create(null);
              var ownEntryForWord = function (w) {
                if (!resolvedOwn || typeof resolvedOwn !== 'object') return null;
                if (Object.prototype.hasOwnProperty.call(resolvedOwn, w)) return resolvedOwn[w];
                var low = String(w || '').toLowerCase();
                return Object.prototype.hasOwnProperty.call(resolvedOwn, low) ? resolvedOwn[low] : null;
              };
              var cardList = cardWords.map(function (w) {
                var oe = ownEntryForWord(w);
                if (oe && oe.picture && oe.picture.none) {
                  return { word: w, displayWord: w, pictureUri: '' };
                }
                var p = pics[w];
                var fallbackImg = wsState.pictures && wsState.images && (wsState.images[w] || wsState.images[String(w).toLowerCase()]);
                return { word: w, displayWord: w, pictureUri: (p && p.uri) || (typeof fallbackImg === 'string' ? fallbackImg : '') };
              });
              var cardsModel = {
                title: wsState.title || 'Word Cards',
                mode: wsState.mode || (state.helpMode === 'check' ? 'probe' : 'practice'),
                cards: cardList,
                size: 6,
                shows: wsState.pictures ? 'both' : 'word',
                lines: true,
                pages: 'both',
                fontFamily: po.fontFamily,
                pageSize: po.pageSize,
                bilingualLang: po.bilingualLang,
                homeLanguages: wsState.homeLanguages,
                bilingualGlossary: wsState.bilingualGlossary,
                credits: typeof cards.creditsFor === 'function' ? cards.creditsFor(cardWords, pics, wsState.symbols, myWords && myWords.creditLine, wsState.readingSymbolsExt) : []
              };
              jobs.push(prep(cardsModel).then(function (prepared) {
                var res = docxMod.buildWordCardsDocx(prepared, { zip: zipKit, filename: '07-Word-Cards' + docxExt, fontFamily: po.fontFamily, pageSize: po.pageSize });
                return res && res.bytes ? { name: '07-Word-Cards' + docxExt, data: res.bytes } : null;
              }).catch(function () { return null; }));
            }
          } catch (_) {}
        }
        return Promise.all(jobs).then(function (entries) {
          finishZip(entries.filter(Boolean), teachDeckHtml);
        }).catch(function () {
          finishZip([], teachDeckHtml);
        });
      }).catch(function () {
        finishZip([], '');
      });
    });
    $('forget').addEventListener('click', function () {
      if (!lessonDraftTab) { try { window.localStorage.removeItem(STORE_KEY); } catch (_) {} }
      lessonTab = null;
      resetPreview(true);
      previewNoPicture = Object.create(null);
      previewOwnPic = {};
      // My words are not choices: they stay (they have their own Remove buttons in step 2). Their open panels close.
      closePick(false);
      Object.keys(ownOpen).forEach(function (word) { ownOpen[word].destroy(); delete ownOpen[word]; });
      closeListPanel(false);
      state = defaults();
      teachFocus = { sound: '', confused: '', script: false, teach: '' };
      picked = null;
      picturesChoice = '';
      picturesNote = '';
      // The list's own controls start over too.
      $('pick-list').open = false;
      $('f-find').value = '';
      $('f-only-pictures').checked = false;
      $('f-add').value = '';
      listNote = '';
      addPending = {};
      setText('count-said', '');
      setText('pick-said', '');
      closeMores();
      // What came from an opened file, and the code names for each student, go too.
      fromFile = {};
      draftImports = false;
      draftItemEdits = null;
      show('reopen-note', false);
      if ($('f-batch-names')) $('f-batch-names').value = '';
      syncStationBilingualUi();
      goTo(1, true);
      setText('forget-said', 'Done. The page is back to how it started.');
    });
    $('forget-sounds').addEventListener('click', function () {
      var done = function () {
        sounds = null; soundsLoading = null; soundsSaved = false;
        teachSounds = null; teachSoundsLoading = null;
        nonwordSounds = null; nonwordSoundsLoading = null;
        wordStore = null; wordFiles = Object.create(null); wordClips = Object.create(null);
        if (wavs) wavs.clear();
        if (mp3s) mp3s.clear();
        soundsNote();
        setText('forget-said', 'Done. The sounds are downloaded again the next time a file is made.');
      };
      try { window.caches.delete(SOUND_CACHE).then(done, done); } catch (_) { done(); }
    });
    $('pick-line').setAttribute('tabindex', '-1');
  }

  function listFiles() {
    var files = ['packets-make.html'];
    Array.prototype.forEach.call(doc.querySelectorAll('link[href]'), function (link) { files.push(link.getAttribute('href')); });
    Array.prototype.forEach.call(doc.querySelectorAll('script[src]'), function (script) { files.push(script.getAttribute('src')); });
    var ext = getReadingSymbolsExt();
    var pictureUrls = [];
    if (symbols && Array.isArray(symbols.shards)) {
      symbols.shards.forEach(function (shard) { if (shard && shard.url && pictureUrls.indexOf(shard.url) < 0) pictureUrls.push(shard.url); });
    }
    if (ext && Array.isArray(ext.shards)) {
      ext.shards.forEach(function (shard) { if (shard && shard.url && pictureUrls.indexOf(shard.url) < 0) pictureUrls.push(shard.url); });
    }
    var pictures = pictureUrls.length ? ' When a file is made with pictures: ' + pictureUrls.join(', ') + '.' : '';
    // Named only when the word list says a word's recording is in the word store: otherwise the page never asks for it.
    var store = wordlist.rows().some(function (row) { return row.shards && !row.kokoro; }) ? ' When a word needs it: ' + WORD_STORE_INDEX + ' and the small sound files it names.' : '';
    var text = files.join(', ') + '. At step 3: ' + SOUND_FILES.map(function (file) { return file.url; }).join(', ') + '.' + store + pictures + ' For Try it: ' + TRY_PAGE + ' and packets-try.js.';
    Array.prototype.forEach.call(doc.querySelectorAll('[data-show-files]'), function (node) { node.textContent = text; });
  }

  // Credits for the data, read from the data files themselves so the page cannot fall out of step with them.
  function listSources() {
    var host = $('sources');
    if (!host) return;
    var lines = [], source = dictionary.source || {}, books = wordlist.meta && wordlist.meta.childBooks;
    if (source.name) lines.push('How each word sounds: ' + source.name + (source.license ? ' (' + source.license + ')' : '') + ', turned into sound labels by AlloFlow.');
    if (books && books.name) lines.push('How common a word is in children\'s books: ' + books.name + '. ' + (books.citation ? books.citation + ' ' : '') + (books.license ? 'License: ' + books.license + '.' : ''));
    var credits = symbols ? (symbols.credits ? Object.keys(symbols.credits).sort().map(function (key) { return symbols.credits[key]; }) : symbols.credit ? [symbols.credit] : []) : [];
    credits.forEach(function (credit, i) {
      // The license's own page, as packets-print-cards.js names it (setCredit), written without its scheme.
      var deed = LICENSE_DEEDS[credit.license];
      lines.push((i ? 'More pictures: ' : 'The pictures: ') + credit.set + ' by ' + credit.author + '. License: ' + credit.license + (deed ? ' (' + deed + ')' : '') + '. ' + credit.url);
    });
    lines.forEach(function (line) { host.insertBefore(el('li', '', line), host.lastElementChild); });
  }

  function start() {
    audioKit(); // the MP3 encoder starts loading now, and the first build waits briefly if needed
    var modules = window.AlloModules || {};
    dictionary = modules.WordSoundsPhonemes;
    wordlist = modules.WordSoundsWordlist;
    loader = window.AlloWordSoundsTakeHome;
    builder = window.AlloPacketBuilder;
    var missing = [];
    if (!dictionary || typeof dictionary.lookup !== 'function') missing.push('word_sounds_phonemes_en.js');
    if (typeof window.createWordSoundsCore !== 'function') missing.push('word_sounds_core.js');
    if (!wordlist || typeof wordlist.rows !== 'function') missing.push('word_sounds_wordlist_en.js');
    if (!loader || typeof loader.buildHtml !== 'function' || typeof loader.portableAudio !== 'function') missing.push('word_sounds_take_home_loader.js');
    if (!builder || typeof builder.buildPacket !== 'function' || typeof builder.pickWords !== 'function') missing.push('word_sounds_packet_builder.js');
    if (missing.length) {
      show('loading', false);
      setText('load-problem-text', 'Missing: ' + missing.join(', ') + '. Check the connection, then load the page again. Nothing has been lost.');
      show('load-problem', true);
      return;
    }
    var VOWEL_PHONEMES = { a: 1, e: 1, i: 1, o: 1, u: 1, ay: 1, ee: 1, ie: 1, oa: 1, oo: 1, oo_short: 1, oy: 1, ow: 1, aw: 1, ar: 1, or: 1, er: 1, ir: 1, ur: 1, air: 1, ear: 1, schwa: 1 };
    var dictPronunciations = {
      lookup: function (word) {
        var list = dictionary && typeof dictionary.lookup === 'function' ? dictionary.lookup(word) : [];
        if (!Array.isArray(list) || !list.length) return [];
        var patterns = [];
        list.forEach(function (phones) {
          if (!Array.isArray(phones)) return;
          var v = 0;
          for (var i = 0; i < phones.length; i++) if (VOWEL_PHONEMES[phones[i]]) v++;
          if (v > 0 && v <= 12) {
            var pat = '1' + new Array(v).join('0');
            if (patterns.indexOf(pat) < 0) patterns.push(pat);
          }
        });
        return patterns;
      },
    };
    core = window.createWordSoundsCore({ phonemes: dictionary, pronunciations: modules.WordSoundsPronunciations || dictPronunciations });
    // The pictures are an extra: the page works without them, and says so under the box.
    var pictureIndex = modules.WordSoundsSymbols;
    symbols = pictureIndex && typeof pictureIndex.has === 'function' && typeof pictureIndex.add === 'function' && Array.isArray(pictureIndex.shards) ? pictureIndex : null;
    var buildable = builder.SUPPORTED_ACTIVITIES.filter(function (id) { return loader.ADAPTERS[id] && core.ACTIVITY_SKILLS[id]; });
    // The 15 words whose only recording is in the bank this page does not load.
    recordedOnly = wordlist.rows().filter(function (row) { return row.hasClip && !row.kokoro && !row.shards; }).map(function (row) { return row.word; });
    try { stageRows = typeof builder.stageList === 'function' ? builder.stageList() : []; } catch (_) { stageRows = []; }
    if (!stageRows.length) stageRows = (builder.STAGES || []).map(function (id) { return { id: id, label: id, frameworkLabel: '', note: builder.STAGE_NOTE || '' }; });
    // The page opens when the trial build has said which activities to hold back (well under a second).
    heldBackBy(buildable).then(function (held) {
      try { openPage(buildable, held); } catch (error) { stopped(error); }
    });
  }

  // Which of these activities to hold back: see TRIAL_WORDS for the rule. The trial knows what this page can
  // load: a practice word from the word bank or the word store, an answer choice from the word bank only (the
  // builder takes its choices from the clips it is handed, and the page hands it the bank and the practice words).
  // No trial (no word with a recording, or a builder that cannot run one) holds nothing back: step 3 then says,
  // word by word, what was left out.
  function heldBackBy(buildable) {
    var trial = [];
    try { trial = builder.pickWords({ count: TRIAL_WORDS, shape: 'CVC', exclude: recordedOnly }, { wordlist: wordlist, core: core, dictionary: dictionary, seed: SEEDS.A }).words; } catch (_) { trial = []; }
    if (!trial.length || typeof builder.trialBuild !== 'function') return Promise.resolve([]);
    var voiced = function (word) { var row = wordlist.get(word); return !!row && (row.kokoro || (row.shards && trial.indexOf(word) >= 0)); };
    return Promise.resolve().then(function () {
      return builder.trialBuild({ words: trial, activities: buildable, seed: SEEDS.A, core: core, loader: loader, wordlist: wordlist, voiced: voiced });
    }).then(function (result) {
      return buildable.filter(function (id) {
        var got = result.byActivity[id];
        return !!got && got.questions * 2 < result.words && got.noRecording > 0;
      });
    }, function () { return []; });
  }

  var ACTIVITY_ALIASES = {
    substitution: ['isolation', 'missing_letter'],
    manipulation: ['isolation', 'missing_letter'],
    phoneme_manipulation: ['isolation', 'missing_letter'],
    syllables: ['syllable_counting', 'syllable_blending'],
    syllable_division: ['syllable_counting', 'syllable_blending'],
    word_families: ['rhyming'],
    read_sentence: ['decoding'],
    sentence_match: ['decoding'],
    read_passage: ['decoding'],
  };
  function normalizeActivityIds(rawList) {
    var matched = [];
    var addOne = function (id) {
      if (id && order.indexOf(id) >= 0 && matched.indexOf(id) < 0) matched.push(id);
    };
    (Array.isArray(rawList) ? rawList : []).forEach(function (raw) {
      var id = String(raw || '').trim().toLowerCase();
      if (!id) return;
      if (order.indexOf(id) >= 0) { addOne(id); return; }
      if (Object.prototype.hasOwnProperty.call(ACTIVITY_ALIASES, id)) ACTIVITY_ALIASES[id].forEach(addOne);
    });
    return matched;
  }

  var RETURN_CONTEXT_MAP = Object.freeze({
    console: { key: 'console', href: 'packets-district-console.html', label: 'Classroom Console' },
    results: { key: 'results', href: 'packets-results.html', label: 'Add up results' },
    'week-planner': { key: 'week-planner', href: 'packets-week-planner.html', label: 'Weekly Rotation Planner' },
    planner: { key: 'week-planner', href: 'packets-week-planner.html', label: 'Weekly Rotation Planner' },
    'lesson-block': { key: 'lesson-block', href: 'packets-lesson-block.html', label: 'Lesson Block Runner' },
    block: { key: 'lesson-block', href: 'packets-lesson-block.html', label: 'Lesson Block Runner' },
    pathway: { key: 'pathway', href: 'packets-pathway.html', label: 'Guided Reading Pathway' }
  });
  var carriedLearners = [];
  var carriedFromCtx = null;

  function sanitizeCarriedLearner(raw) {
    var s = String(raw == null ? '' : raw);
    try {
      s = (s.normalize ? s.normalize('NFC') : s).replace(new RegExp('[^\\p{L}\\p{M}\\p{N} ._-]+', 'gu'), '');
    } catch (_) {
      s = s.replace(/[^\w .-]+/g, '');
    }
    s = s.replace(/\s+/g, ' ').trim().slice(0, 40).trim();
    if (!s || s.toLowerCase() === 'smallgroup') return '';
    return s;
  }

  function parseContextHash(rawHash) {
    var segs = parseHashSegments(rawHash);
    var hasRaw = !!(Object.prototype.hasOwnProperty.call(segs, 'learners') || Object.prototype.hasOwnProperty.call(segs, 'from'));
    var learners = [];
    var seen = Object.create(null);
    if (segs.learners) {
      var rawL = '';
      try { rawL = decodeURIComponent(segs.learners.replace(/\+/g, ' ')); } catch (_) { rawL = segs.learners; }
      String(rawL || '').split(/[\r\n,;]+/).forEach(function (part) {
        if (learners.length >= 40) return;
        var clean = sanitizeCarriedLearner(part);
        if (!clean) return;
        var low = clean.toLowerCase();
        if (!seen[low]) {
          seen[low] = true;
          learners.push(clean);
        }
      });
    }
    var fromCtx = null;
    if (segs.from) {
      var rawFrom = '';
      try { rawFrom = decodeURIComponent(segs.from); } catch (_) { rawFrom = segs.from; }
      var fKey = String(rawFrom || '').trim().toLowerCase();
      if (fKey && Object.prototype.hasOwnProperty.call(RETURN_CONTEXT_MAP, fKey)) {
        fromCtx = RETURN_CONTEXT_MAP[fKey];
      }
    }
    return { hasRaw: hasRaw, learners: learners, fromCtx: fromCtx };
  }

  function renderContextReturnBanner(learners, fromCtx) {
    var list = Array.isArray(learners) ? learners : [];
    var banner = $('context-return-banner');
    if (!list.length && !fromCtx) {
      if (banner) banner.hidden = true;
      return;
    }
    if (!banner) {
      banner = doc.createElement('div');
      banner.id = 'context-return-banner';
      banner.className = 'note';
      banner.setAttribute('data-context-return-banner', '1');
      var h1 = doc.querySelector('main h1');
      if (h1 && h1.parentNode) {
        if (h1.nextSibling) h1.parentNode.insertBefore(banner, h1.nextSibling);
        else h1.parentNode.appendChild(banner);
      } else if ($('reopen') && $('reopen').parentNode) {
        $('reopen').parentNode.insertBefore(banner, $('reopen'));
      } else {
        return;
      }
    }
    banner.textContent = '';
    banner.hidden = false;
    var row = doc.createElement('p');
    row.className = 'row';
    if (list.length) {
      var strong = doc.createElement('strong');
      strong.textContent = 'Small group (' + list.length + '): ';
      row.appendChild(strong);
      var namesSpan = doc.createElement('span');
      namesSpan.setAttribute('data-carried-learners', '1');
      namesSpan.textContent = list.slice(0, 12).join(', ') + (list.length > 12 ? ', +' + (list.length - 12) + ' more' : '') + ' — pre-filled in Step 3 code names.';
      row.appendChild(namesSpan);
    } else if (fromCtx) {
      var ctxSpan = doc.createElement('span');
      ctxSpan.textContent = 'Opened from ' + fromCtx.label + '.';
      row.appendChild(ctxSpan);
    }
    if (fromCtx) {
      row.appendChild(doc.createTextNode(' '));
      var backLink = doc.createElement('a');
      backLink.className = 'btn btn-small';
      backLink.setAttribute('data-return-context-link', fromCtx.key);
      backLink.setAttribute('href', fromCtx.href);
      backLink.textContent = 'Return to ' + fromCtx.label;
      row.appendChild(backLink);
    }
    banner.appendChild(row);
  }

  function parseHashSegments(rawHash) {
    var h = String(rawHash != null ? rawHash : (window.location && window.location.hash ? window.location.hash : ''));
    if (!h || h.charAt(0) !== '#') return {};
    var body = h.slice(1);
    var out = {};
    body.split('&').forEach(function (part) {
      var eq = part.indexOf('=');
      if (eq <= 0) return;
      var key = part.slice(0, eq).trim().toLowerCase();
      var val = part.slice(eq + 1);
      // 2026-12-07: confused, activity and script are the newer parts of a link from Results. Any other part is ignored.
      if (key === 'rehearse' || key === 'activities' || key === 'sound' || key === 'help' || key === 'format'
        || key === 'confused' || key === 'activity' || key === 'script' || key === 'l1' || key === 'teach'
        || key === 'learners' || key === 'from') out[key] = val;
      // 2026-12-07 (round 4): three choices about the file (applyOptionsHash).
      if (key === 'hidescore' || key === 'chips' || key === 'matched' || key === 'fewer') out[key] = val;
    });
    return out;
  }

  // 2026-12-07 (round 4): hidescore=1, chips=<n> (1, 2, 3 or 5) and matched=1 in a link turn those choices on. Any
  // other value changes nothing. 2026-12-09: fewer=1 or fewer=0 sets Fewer words on screen. The help mode is set by help= and format=, as before.
  function applyOptionsHash(rawHash) {
    var segs = parseHashSegments(rawHash);
    var res = { hideEndScore: false, segExtraChips: 0, matchedRetest: false, any: false };
    var part = function (key) {
      var raw = String(segs[key] == null ? '' : segs[key]);
      try { return decodeURIComponent(raw).trim(); } catch (_) { return raw.trim(); }
    };
    if (part('hidescore') === '1') { state.hideEndScore = true; res.hideEndScore = true; }
    if (part('fewer') === '1' || part('fewer') === '0') { state.fewerWords = res.fewerWords = part('fewer') === '1'; }
    var chips = segChipCount(part('chips'));
    if (chips) { state.segExtraChips = chips; res.segExtraChips = chips; }
    if (part('matched') === '1') { state.matchedRetest = true; res.matchedRetest = true; }
    res.any = res.hideEndScore || res.segExtraChips > 0 || res.matchedRetest || res.fewerWords != null;
    if (res.any) remember();
    return res;
  }

  function applyRehearseHash(rawHash, keepHash) {
    var segs = parseHashSegments(rawHash);
    if (!segs.rehearse) return [];
    var parsed = '';
    try { parsed = decodeURIComponent(segs.rehearse); } catch (_) { parsed = segs.rehearse; }
    var unique = [];
    parsed.split(/[\s,;]+/).forEach(function (raw) {
      var word = String(raw || '').trim();
      if (!word) return;
      var low = word.toLowerCase();
      if (unique.every(function (x) { return x.toLowerCase() !== low; }) && unique.length < 40) unique.push(word);
    });
    if (unique.length) {
      state.mode = 'own';
      state.own = unique.join(', ').slice(0, 4000);
      if ($('f-own')) $('f-own').value = state.own;
      syncMode();
      drawOwn();
      remember();
    }
    if (!keepHash) {
      try { window.history.replaceState(null, '', window.location.href.split('#')[0]); } catch (_) {}
    }
    return unique;
  }

  // 2026-12-07 (round 3): the home language a Results link names. Chosen only when it is one of this page's own
  // home languages (the options of #f-l1-lang); it also turns on the home-language sound bridge, which the file uses
  // in teaching moments. Returns the language's name as the list shows it, or '' when nothing was set.
  function applyHomeLanguage(code) {
    var sel = $('f-l1-lang');
    var want = String(code || '').trim().toLowerCase();
    if (!sel || !want || ($('l1-sound-lens') && $('l1-sound-lens').hidden)) return '';
    var hit = Array.prototype.filter.call(sel.options || [], function (o) { return o.value && String(o.value).toLowerCase() === want; })[0];
    if (!hit) return '';
    sel.value = hit.value;
    try { sel.dispatchEvent(new window.Event('change')); } catch (_) {}
    state.l1Bridge = true;
    syncHelpUi();
    remember();
    return String(hit.textContent || hit.value);
  }

  var preselectedSource = '';
  function applyActivitiesHash(rawHash, keepHash) {
    var segs = parseHashSegments(rawHash);
    if (!segs.activities) return [];
    var rawActs = segs.activities;
    var fromMatch = /;from=([a-z0-9_-]+)$/i.exec(rawActs);
    if (fromMatch) {
      preselectedSource = String(fromMatch[1] || '').toLowerCase();
      rawActs = rawActs.slice(0, fromMatch.index);
    } else {
      preselectedSource = '';
    }
    var parsed = '';
    try { parsed = decodeURIComponent(rawActs); } catch (_) { parsed = rawActs; }
    var matched = normalizeActivityIds(parsed.split(','));
    if (matched.length) {
      state.activities = matched;
      remember();
    }
    if (!keepHash) {
      try { window.history.replaceState(null, '', window.location.href.split('#')[0]); } catch (_) {}
    }
    return matched;
  }

  function applySoundHelpHash(rawHash, keepHash) {
    var segs = parseHashSegments(rawHash);
    // 2026-12-07: confused (the sound picked instead), activities (ids to select) and script (open the Teacher script
    // when the file is made) are read here too. Every part is checked against what this page knows; none of it is
    // written into the page as HTML.
    var res = { sound: '', help: '', format: '', confused: '', activities: [], script: false, teach: false, l1Wanted: '', l1: '' };
    // 2026-12-07 (round 3): l1 is the student's home language as a code (es, zh). It is only noted here: the list of
    // home languages is filled later in start(), and applyHomeLanguage checks the code against that list.
    if (segs.l1) {
      var decodedL1 = '';
      try { decodedL1 = decodeURIComponent(segs.l1); } catch (_) { decodedL1 = segs.l1; }
      decodedL1 = String(decodedL1 || '').trim().toLowerCase();
      if (/^[a-z]{2,3}(-[a-z0-9]{2,8})?$/.test(decodedL1)) res.l1Wanted = decodedL1;
    }
    if (!segs.sound && !segs.help && !segs.format && !segs.activity && !segs.script && !segs.teach) return res;
    var changed = false;
    if (segs.sound && $('f-sound')) {
      var decodedSound = '';
      try { decodedSound = decodeURIComponent(segs.sound); } catch (_) { decodedSound = segs.sound; }
      var cleanSound = String(decodedSound || '').trim().replace(/^\/+|\/+$/g, '').trim();
      var opts = Array.prototype.slice.call($('f-sound').options || []);
      var match = opts.filter(function (o) { return o.value && o.value === cleanSound; })[0]
        || opts.filter(function (o) { return o.value && o.value.toLowerCase() === cleanSound.toLowerCase(); })[0];
      if (match) {
        state.mode = 'pick';
        state.hand = '';
        state.groups = [];
        state.removed = [];
        state.sound = match.value;
        state.position = 'any';
        res.sound = match.value;
        changed = true;
        // 2026-12-07: the grade level and pattern last used here may have no word with this sound (Kindergarten, first
        // part, has none with /sh/), and the link then landed on "No words fit these choices". The pattern is cleared
        // first, then the grade level, until a word fits. The note says what was changed.
        var soundFits = function (change) { try { return pickFirst(change).pool > 0; } catch (_) { return true; } };
        if (!soundFits()) {
          if (activeShapes().length && soundFits({ shapes: [] })) {
            setShapes([]);
            res.loosened = 'pattern';
          } else if (soundFits({ shapes: [], stages: [] })) {
            res.loosened = activeShapes().length ? 'both' : 'level';
            setShapes([]);
            state.multiStage = false;
            state.stages = [];
            state.stage = '';
          }
        }
      }
    }
    if (segs.help) {
      var decodedHelp = '';
      try { decodedHelp = decodeURIComponent(segs.help); } catch (_) { decodedHelp = segs.help; }
      var hVal = String(decodedHelp || '').trim().toLowerCase();
      if (hVal === 'standard' || hVal === 'check' || hVal === 'practice' || hVal === 'dynamic' || hVal === 'custom') {
        state.helpMode = hVal;
        res.help = hVal;
        changed = true;
      }
    }
    if (segs.format) {
      var decodedFmt = '';
      try { decodedFmt = decodeURIComponent(segs.format); } catch (_) { decodedFmt = segs.format; }
      var fVal = String(decodedFmt || '').trim().toLowerCase();
      if (fVal === 'sandwich' || fVal === 'graduated') {
        state.dynamicFormat = fVal;
        res.format = fVal;
        changed = true;
      }
    }
    if (segs.activity) {
      // Activity ids this page offers, in the page's own order. They replace what was selected before.
      var decodedActs = '';
      try { decodedActs = decodeURIComponent(segs.activity); } catch (_) { decodedActs = segs.activity; }
      var wantedActs = String(decodedActs || '').split(',').map(function (raw) { return String(raw || '').trim().toLowerCase(); });
      var linkActs = order.filter(function (id) { return wantedActs.indexOf(id) >= 0; });
      if (linkActs.length) {
        state.activities = linkActs;
        state.questionOrder = null;
        res.activities = linkActs.slice();
        changed = true;
      }
    }
    // The sound picked instead counts only with a target sound, and only when it is another sound this page knows.
    if (res.sound && segs.confused) {
      var decodedConfused = '';
      try { decodedConfused = decodeURIComponent(segs.confused); } catch (_) { decodedConfused = segs.confused; }
      var confusedSound = knownSound(decodedConfused);
      if (confusedSound && confusedSound !== res.sound) res.confused = confusedSound;
    }
    res.script = String(segs.script || '').trim() === '1';
    var teachSeg = String(segs.teach || '').trim().toLowerCase();
    res.teach = (teachSeg === '1' || teachSeg === 'words') ? teachSeg : '';
    if (res.sound || res.script || res.teach) teachFocus = { sound: res.sound, confused: res.confused, script: res.script, teach: res.teach };
    if (changed) {
      if (res.sound) syncMode();
      remember();
    }
    if (!keepHash) {
      try { window.history.replaceState(null, '', window.location.href.split('#')[0]); } catch (_) {}
    }
    return res;
  }

  function openPage(buildable, held) {
    heldBack = held;
    var offered = buildable.filter(function (id) { return held.indexOf(id) < 0; });
    strands = core.SKILL_STRANDS.map(function (row) {
      return { key: row.key, name: core.strandLabel(row.key), ids: core.activityIds().filter(function (id) { return offered.indexOf(id) >= 0 && core.activityStrand(id) === row.key; }) };
    }).filter(function (strand) { return strand.ids.length > 0; });
    order = [].concat.apply([], strands.map(function (strand) { return strand.ids; }));
    // My words and "Edit this word" are extras: without their two scripts the page works as it did.
    var store = window.AlloPacketMyWords, panels = window.AlloPacketWordPanel;
    myWords = store && typeof store.getMany === 'function' && typeof store.list === 'function' && typeof store.put === 'function' ? store : null;
    var BANK_LABEL_MODE_KEY = 'alloflow_packets_bank_label_mode';
    var getBankLabelMode = function () {
      try { var v = window.localStorage && window.localStorage.getItem(BANK_LABEL_MODE_KEY); return v === 'letters' ? 'letters' : 'ipa'; } catch (_) { return 'ipa'; }
    };
    var setBankLabelMode = function (mode) {
      try { if (window.localStorage) window.localStorage.setItem(BANK_LABEL_MODE_KEY, mode === 'letters' ? 'letters' : 'ipa'); } catch (_) {}
    };
    wordPanel = myWords && panels && typeof panels.create === 'function' ? panels.create({ store: myWords, core: core, wordlist: wordlist, symbols: symbols,
      soundGroups: SOUND_GROUPS, soundName: soundName, bankClip: bankClip, bankNote: bankNote, phonemeClip: phonemeClip,
      getLabelMode: getBankLabelMode, setLabelMode: setBankLabelMode, playable: toWav, picturesPage: PICTURES_PAGE }) : null;
    drawPickControls();
    lessonTab = window.AlloPacketHandoff && window.AlloPacketHandoff.takeLessonTab
      ? window.AlloPacketHandoff.takeLessonTab('maker') : null;
    lessonDraftTab = !!lessonTab;
    state = lessonDraftTab ? defaults() : recall();
    setupMakerDraft();
    if (lessonTab) {
      if (lessonTab.words) { state.mode = 'own'; state.own = lessonTab.words; }
      state.homeLanguages = cleanHomeLanguages(lessonTab.languages);
    }
    var initialHash = String(window.location && window.location.hash ? window.location.hash : '');
    var carriedCtx = parseContextHash(initialHash);
    carriedLearners = carriedCtx.learners.slice();
    carriedFromCtx = carriedCtx.fromCtx;
    var rehearseWords = applyRehearseHash(initialHash, true);
    var preselectedActivities = applyActivitiesHash(initialHash, true);
    var soundHelp = applySoundHelpHash(initialHash, true);
    var optionLink = applyOptionsHash(initialHash);
    if (carriedCtx.hasRaw || optionLink.any) { try { window.history.replaceState(null, '', window.location.href.split('#')[0]); } catch (_) {} }
    if (rehearseWords.length || preselectedActivities.length || soundHelp.sound || soundHelp.help || soundHelp.activities.length || soundHelp.script || soundHelp.teach || soundHelp.l1Wanted) {
      try { window.history.replaceState(null, '', window.location.href.split('#')[0]); } catch (_) {}
    }
    if (loader.DEFAULT_LABELS && loader.DEFAULT_LABELS.save_work) setText('csv-label', loader.DEFAULT_LABELS.save_work);
    drawStrands();
    syncHelpUi();
    if (preselectedActivities.length || soundHelp.activities.length) { syncActivities(); openStrands(); }
    listFiles();
    listSources();
    var autoQrAnchor = $('batch');
    if (autoQrAnchor && window.AlloPacketHandoff && typeof window.AlloPacketHandoff.mountStep3AutoQrToggle === 'function') {
      autoQrCtrl = window.AlloPacketHandoff.mountStep3AutoQrToggle(autoQrAnchor, {
        onChange: function () { if (step === 3) makeSoon(0); },
      });
    }
    wire();
    wireReopen();
    if (carriedLearners.length) {
      if ($('f-batch-names')) $('f-batch-names').value = carriedLearners.join('\n');
      if ($('batch')) $('batch').open = true;
      if (carriedLearners.length === 1) state.learner = carriedLearners[0];
      batchNamesChanged();
    }
    if (carriedLearners.length || carriedFromCtx) {
      renderContextReturnBanner(carriedLearners, carriedFromCtx);
    }
    ensureSrStatus();
    mountCvdPaletteToggle();
    var hBoxInit = $('help-mode-box');
    if (hBoxInit) hBoxInit.setAttribute('data-cvd-cue', (state && state.helpMode) || 'standard');
    wireRovingButtons(doc.querySelector('nav[aria-label="Steps"] .steps'), '.step-tab');
    wireRovingButtons(doc.querySelector('#quick .quick-recipes'), 'button[data-recipe]');
    doc.addEventListener('keydown', function (ev) {
      if (!ev || ev.defaultPrevented || ev.repeat || ev.isComposing || ev.keyCode === 229 || ev.ctrlKey || ev.metaKey || ev.altKey) return;
      if (doc.body && doc.body.classList.contains('pc-on')) return;
      if ((ev.key === 'c' || ev.key === 'C') && !isEditableTarget(ev.target)) {
        ev.preventDefault();
        toggleCvdPalette();
        return;
      }
      if (ev.key === 'Escape') {
        var rNote = $('reopen-note');
        if (rNote && !rNote.hidden) {
          ev.preventDefault();
          reopenPending = null;
          show('reopen-note', false);
          announce('Closed file notice.');
          if ($('reopen-choose') && typeof $('reopen-choose').focus === 'function') $('reopen-choose').focus();
          return;
        }
        var oEditor = $('order-editor');
        if (oEditor && !oEditor.hidden) {
          ev.preventDefault();
          oEditor.hidden = true;
          drawOrder();
          announce('Closed question order editor.');
          if ($('order-edit') && typeof $('order-edit').focus === 'function') $('order-edit').focus();
        }
      }
    });
    if (myWords) {
      wireMyWords();
      // Another tab (Find a picture) or this one changed the store: read it again.
      if (typeof myWords.onChange === 'function') myWords.onChange(function () { readMine(); });
      readMine();
    }
    // The home languages are in the list now (wire filled it): a Results link's home language is set here.
    if (soundHelp.l1Wanted) soundHelp.l1 = applyHomeLanguage(soundHelp.l1Wanted);
    show('loading', false);
    goTo(rehearseWords.length || soundHelp.sound ? 2 : 1, true);
    if (lessonTab) showReopen('From Lesson Map. Check the words in step 2 and download in step 3.', [
      'These choices stay in this tab. Save the file before leaving.',
      'Keep Lesson Map open to see the packet version. Downloading does not confirm that a student received it.'
    ], null);
    // 2026-12-07 / 2026-12-13 (Wave 17): a link that asks for the Teacher script goes on to step 3 when the words
    // are ready there (including #rehearse=... missed-word reteach links with script mode; goTo stays on step 2, and says why,
    // when they are not). The script opens when the file is made (never in Check mode).
    if (teachFocus.script && state.helpMode !== 'check') goTo(3, true);
    if (rehearseWords.length) {
      var previewList = rehearseWords.slice(0, 8).join(', ') + (rehearseWords.length > 8 ? ', ...' : '');
      var rehItems = [];
      if (teachFocus.script) {
        rehItems.push(state.helpMode === 'check'
          ? 'There is no Teacher script with Check. Choose another kind of help in step 1 to get one.'
          : 'The Teacher script opens when the file is made (step 3).');
      }
      if (soundHelp.l1) {
        rehItems.push('Home language: ' + soundHelp.l1 + '. The home-language sound bridge is used in teaching moments (Guided practice and Dynamic check).');
      }
      showReopen('Loaded ' + count(rehearseWords.length, 'missed word') + ': ' + previewList + '.', rehItems, null);
    } else if (initialHash !== '#help=standard' && (soundHelp.sound || soundHelp.help || soundHelp.activities.length || soundHelp.script || soundHelp.l1)) {
      // 2026-12-07: the note names each thing the link set, in the names step 1 uses. All of it is plain text.
      var shParts = [];
      if (soundHelp.sound) shParts.push('target sound /' + soundHelp.sound + '/' + (soundHelp.confused ? ' (picked /' + soundHelp.confused + '/ instead)' : ''));
      var shHelpNames = { standard: 'Standard practice', practice: 'Guided practice', dynamic: 'Dynamic check', check: 'Check', custom: 'Choose myself' };
      if (soundHelp.help) {
        shParts.push(shHelpNames[soundHelp.help]
          + (soundHelp.help === 'dynamic' && soundHelp.format ? ' (' + (soundHelp.format === 'sandwich' ? 'Try, teach, try again' : 'Help as they go') + ')' : ''));
      }
      var shItems = [];
      if (soundHelp.loosened) {
        shItems.push((soundHelp.loosened === 'pattern' ? 'Sound pattern set to any' : soundHelp.loosened === 'both' ? 'Grade level and sound pattern set to any' : 'Grade level set to any')
          + ', because the choices from last time had no words with /' + soundHelp.sound + '/. Change this in step 2.');
      }
      if (soundHelp.activities.length) shItems.push(count(soundHelp.activities.length, 'activity', 'activities') + ': ' + listed(soundHelp.activities.map(core.activityLabel)) + '.');
      if (teachFocus.script) {
        shItems.push(state.helpMode === 'check'
          ? 'There is no Teacher script with Check. Choose another kind of help in step 1 to get one.'
          : 'The Teacher script opens when the file is made (step 3).');
      }
      if (soundHelp.l1) {
        var l1Teaches = state.helpMode === 'practice' || state.helpMode === 'dynamic' || (state.helpMode === 'custom' && state.helpAfterMiss !== false);
        shItems.push('Home language: ' + soundHelp.l1 + '. ' + (l1Teaches
          ? 'The home-language sound bridge is on for teaching moments. Change this in step 1.'
          : 'The home-language sound bridge works with Guided practice and Dynamic check.'));
      }
      // Only a link with a target sound, the script or a home language comes from Results. The hub and About links
      // carry the help alone.
      var shFrom = soundHelp.sound || soundHelp.script || soundHelp.l1 ? 'Pre-selected from Results' : 'Pre-selected';
      shItems = shItems.concat(optionLinkItems(optionLink));
      showReopen(shParts.length ? shFrom + ': ' + shParts.join(' with ') + '.' : shFrom + '.', shItems, null);
    } else if (preselectedActivities.length) {
      var actNames = preselectedActivities.map(function (id) { return core.activityLabel(id); });
      showReopen((preselectedSource === 'cat' ? 'Pre-selected from Word Reading Check: ' : 'Pre-selected from Sound Skills Check: ') + actNames.join(', ') + '.', [], null);
    } else if (optionLink.any) {
      // 2026-12-07 (round 4): a link that sets only hidescore, chips or matched.
      showReopen('Pre-selected.', optionLinkItems(optionLink), null);
    }
    takeHandedDraft();
    checkSavedSounds();
    // 2026-12-12: Direct launch (#teach=1 or sound + teach hash options) opens the interactive 3-beat Sound Teaching Sequences
    // studio immediately, outside Dynamic check, unless the link explicitly requested #help=check.
    if (teachFocus.teach) {
      var teachMode = teachFocus.teach === 'words' ? 'words' : 'sounds';
      teachFocus.teach = '';
      if (soundHelp.help !== 'check' && window.AlloSoundTeachStudio && typeof window.AlloSoundTeachStudio.open === 'function') {
        var teachWords = fileWords();
        if (!teachWords.length && state.mode !== 'own') {
          try {
            var directPick = picked || pick();
            if (directPick && Array.isArray(directPick.words)) {
              teachWords = directPick.words.slice(0, fileCount(state.length));
            }
          } catch (_) {}
        }
        window.AlloSoundTeachStudio.open({
          lesson: lastLesson,
          blocks: lastLesson && Array.isArray(lastLesson.blocks) ? lastLesson.blocks : null,
          words: teachWords,
          images: lastLesson && lastLesson.images ? lastLesson.images : null,
          title: titleNow(),
          core: core,
          dictionary: dictionary,
          symbols: symbols,
          readingSymbolsExt: getReadingSymbolsExt(),
          loadPictures: (symbols || getReadingSymbolsExt()) ? loadPictures : null,
          initialMode: teachMode,
          sound: teachSoundNow(),
          confused: teachFocus.confused && teachFocus.sound && teachFocus.sound === teachSoundNow() ? teachFocus.confused : '',
          l1Lang: ($('f-l1-lang') && $('f-l1-lang').value) || '',
          learners: carriedLearners.slice(),
          fromCtx: carriedFromCtx,
          loadTeachClips: loadTeachSoundsDirect,
          loadPhonemeClip: function (label) { return phonemeClip(label); },
          loadWordClip: function (word) { return bankClip(word); },
          canOpenScript: state.helpMode !== 'check',
          onUseSounds: state.helpMode === 'check' ? null : useTaughtSounds,
          onOpenScript: function () {
            var btn = $('print-di-script');
            if (btn && !btn.hidden && typeof btn.click === 'function') btn.click();
          }
        });
      }
    }
    window.addEventListener('pagehide', function () {
      if (fileUrl) { try { URL.revokeObjectURL(fileUrl); } catch (_) {} fileUrl = ''; }
      try { dropBatchFile(); } catch (_) {}
      try { stopPreviewSession(); } catch (_) {}
    });

    // Wave 6 + Wave 10 (2026-12-26): Lazy-loaded Heart Words, Word Chaining & Decodable Mini-Book 1-click downloads.
    // These shortcuts make their own files. Leave the regular three-step draft alone.
    var sorKind = $('f-sor-kind');
    var sorBody = $('sor-tools-body');
    var sorMode = function () { return $('f-sor-hw-mode') && $('f-sor-hw-mode').value === 'check' ? 'check' : 'practice'; };
    var sorChoices = {
      'heart-words': 'Find the unexpected spelling in each of eight common words.',
      'word-chain': 'Change one sound at a time to make each new word.',
      'dictation': 'Listen to each word, then type the letters for each sound.',
      'decodable-book': 'Read and listen to a short book, then try a question about it.',
      'cognate-bridge': 'Compare words that look alike. Some have different meanings.',
      'hw-flashcards': 'Print and cut apart the cards. Each marks the unexpected part of the spelling.',
      'print-minibook': 'Print the pages, cut them apart and staple them into a book.',
      'sound-wall': 'Print two desk cards with sound spellings and examples from this set.',
      'family-slip': 'Print a short word chain to practice together at home.'
    };
    function syncSorChoice() {
      var kind = sorKind.value;
      var practice = sorMode() === 'practice';
      Array.prototype.forEach.call(sorBody.querySelectorAll('[data-sor-for]'), function (group) {
        group.hidden = group.getAttribute('data-sor-for').split(' ').indexOf(kind) < 0;
      });
      $('sor-add-story').hidden = kind !== 'word-chain' || !practice;
      var description = $('sor-file-description');
      description.textContent = sorChoices[kind] || '';
      if (kind === 'decodable-book' || kind === 'print-minibook') {
        var books = $('f-sor-book');
        description.textContent = books.options[books.selectedIndex].text + '. ' + description.textContent;
      }
      if (kind === 'dictation' && /^vce_/.test($('f-sor-chain-stage').value)) {
        description.textContent += ' Put the silent e in the same box as the final consonant.';
      }
      description.hidden = !kind;
      Array.prototype.forEach.call(sorBody.querySelectorAll('.sor-downloads button'), function (btn) {
        btn.hidden = btn.id !== 'btn-sor-' + kind;
        btn.setAttribute('aria-describedby', 'sor-file-description');
      });
      setText('sor-tools-status', '');
    }
    function setSorBusy(on) {
      if (!sorBody) return;
      Array.prototype.forEach.call(sorBody.querySelectorAll('select, input, button'), function (field) {
        field.disabled = on;
      });
    }
    if (sorKind && sorBody) {
      sorBody.addEventListener('change', syncSorChoice);
      syncSorChoice();
    }
    // Real contexts distinguish homophones and make the follow-up sentence
    // choices meaningful. The activity masks the target before the response.
    var dictationContexts = {
      cat: 'The cat chased a mouse.', hat: 'I put a hat on my head.', hit: 'We hit the ball with a bat.',
      sit: 'Please sit in this chair.', sip: 'I took a sip of water.', map: 'The map shows every road.',
      bug: 'A tiny bug crawled up my arm.', big: 'An elephant is very big.', bag: 'We carry books in a bag.',
      bat: 'A bat can fly at night.', bet: 'I bet you can guess my name.', bed: 'I sleep in my bed.',
      ship: 'The ship sailed across the sea.', chip: 'I ate a crunchy potato chip.', chop: 'We chop the carrots into pieces.',
      shop: 'You can buy toys at the toy shop.', shot: 'The ball went in on the first shot.', shut: 'Please shut the door.',
      cake: 'We ate a slice of birthday cake.', lake: 'We paddled across the lake.', make: 'We can make a kite.',
      mate: 'The bird called to its mate.', late: 'We ran so we would not be late.', line: 'Draw a straight line.',
      rain: 'The rain fell from the clouds.', pain: 'The sore tooth caused pain.', paid: 'I paid for the book with coins.',
      raid: 'The ants raid the picnic basket.', road: 'Cars drive on the road.', toad: 'The bumpy toad hopped away.',
      load: 'We put a load of clothes in the washer.', slip: 'Be careful or you might slip on the ice.',
      slap: 'The waves slap against the rocks.', clap: 'We clap our hands after the show.',
      clip: 'A paper clip holds the pages together.', flip: 'I can flip a pancake.', flop: 'I did a belly flop in the pool.',
      barn: 'The farmer stores hay in the barn.', born: 'The baby was born in June.', corn: 'We ate yellow corn on the cob.',
      cord: 'The lamp has a long power cord.', card: 'I sent a birthday card.', cart: 'I put the groceries in a cart.',
      boil: 'Heat the water until it starts to boil.', soil: 'Plants grow in soil.', coil: 'Wind the rope into a coil.',
      toil: 'To work very hard is to toil.', foil: 'Wrap the potato in silver foil.', foul: 'The trash has a foul smell.',
      back: 'I carry my bag on my back.', pack: 'I will pack my suitcase.', sack: 'The farmer filled a sack with grain.',
      sock: 'A sock goes on your foot.', lock: 'Use the key to open the lock.', luck: 'I wish you good luck.',
      ride: 'We can ride our bikes.', hide: 'Let us play hide and seek.', side: 'I stood by your side.',
      wide: 'The river is too wide to jump across.', wipe: 'Use a cloth to wipe the table.',
      ripe: 'The peach is ripe and ready to eat.', rope: 'We play jump rope.'
    };
    function dictationEntry(word) {
      return { word: word, sentence: dictationContexts[word] || '' };
    }
    var loadSorScript = function (src) {
      return new Promise(function (resolve, reject) {
        var existing = doc.querySelector('script[src="' + src + '"]');
        if (existing && existing.getAttribute('data-loaded') === '1') { resolve(); return; }
        var s = doc.createElement('script');
        s.src = src;
        s.async = false;
        s.onload = function () { s.setAttribute('data-loaded', '1'); resolve(); };
        s.onerror = function () { reject(new Error('Could not load ' + src)); };
        doc.head.appendChild(s);
      });
    };
    var triggerSorDownload = function (name, htmlText) {
      var blob = new Blob([htmlText], { type: 'text/html;charset=utf-8' });
      var u = URL.createObjectURL(blob);
      var a = doc.createElement('a');
      a.href = u;
      a.download = name;
      a.hidden = true;
      doc.body.appendChild(a);
      try { a.click(); } finally {
        if (a.parentNode) a.parentNode.removeChild(a);
        setTimeout(function () { try { URL.revokeObjectURL(u); } catch (_) {} }, 15000);
      }
    };
    var fetchSorWordClips = function (rawWords) {
      var cleanWords = [];
      var seen = Object.create(null);
      (Array.isArray(rawWords) ? rawWords : []).forEach(function (w) {
        var k = String(w || '').trim().toLowerCase().replace(/[^a-z']/g, '');
        if (k && !seen[k]) { seen[k] = true; cleanWords.push(k); }
      });
      if (!cleanWords.length) return Promise.resolve({});
      var mine = function () {
        var out = Object.create(null);
        cleanWords.forEach(function (w) { if (wordClips[w]) out[w] = wordClips[w]; });
        if (loader && typeof loader.portableAudio === 'function' && (window.OfflineAudioContext || window.webkitOfflineAudioContext) && Object.keys(out).length) {
          var box = { audio: out };
          return loader.portableAudio(box, { AudioContext: DecodeContext }).then(function () { return box.audio || out; }, function () { return out; });
        }
        return Promise.resolve(out);
      };
      var need = cleanWords.filter(function (w) { return !wordClips[w]; });
      if (!need.length) return mine();
      return openCache().then(function (cache) {
        return readWordStore(cache).then(function (index) {
          var files = wordFilesFor(index, need);
          var missing = files.filter(function (f) { return !wordFiles[f.url]; });
          return missing.reduce(function (chain, f) {
            return chain.then(function () {
              return readSoundFile(cache, f, function () {}).then(function (got) { wordFiles[f.url] = got.data; });
            });
          }, Promise.resolve()).then(function () {
            files.forEach(function (f) {
              var bag = wordFiles[f.url];
              var map = bag && bag.words && typeof bag.words === 'object' ? bag.words : bag;
              f.words.forEach(function (w) {
                var clip = map && Object.prototype.hasOwnProperty.call(map, w) ? map[w] : null;
                if (typeof clip === 'string' && clip) wordClips[w] = clip;
              });
            });
            return mine();
          });
        });
      }).catch(function () { return mine(); });
    };
    var loadSorMiniBookAudio = function (step) {
      var sNum = Math.max(1, Math.min(16, Math.round(Number(step) || 3)));
      var rel = sNum <= 4 ? 'packets_pathway_book_audio/steps_01_04.js'
        : (sNum <= 8 ? 'packets_pathway_book_audio/steps_05_08.js'
          : (sNum <= 12 ? 'packets_pathway_book_audio/steps_09_12.js' : 'packets_pathway_book_audio/steps_13_16.js'));
      return loadSorScript(rel).then(function () { return window.AlloPathwayBookAudio || null; }).catch(function () { return null; });
    };
    if ($('btn-sor-heart-words')) $('btn-sor-heart-words').addEventListener('click', function () {
      setSorBusy(true);
      setText('sor-tools-status', 'Preparing the file…');
      loadSorScript('packets_heart_words_en.js').then(function () {
        var hwApi = window.AlloPacketHeartWords;
        if (!hwApi || typeof hwApi.buildHeartWordsPacket !== 'function') throw new Error('Heart Words builder did not load.');
        var tier = ($('f-sor-hw-tier') && $('f-sor-hw-tier').value) || 'k';
        var mode = sorMode();
        var useL1 = !!($('f-sor-l1-warmup') && $('f-sor-l1-warmup').checked);
        var l1Code = ($('f-l1-lang') && $('f-l1-lang').value) || '';
        var hwWords = hwApi.getTier(tier).slice(0, 8).map(function (h) { return h.word; });
        return fetchSorWordClips(hwWords).then(function (clips) {
          var res = hwApi.buildHeartWordsPacket({
            loader: loader,
            tier: tier,
            mode: mode,
            clips: clips,
            includeL1Warmup: useL1 && !!l1Code,
            l1Lang: l1Code,
            l1Phonology: window.AlloL1Phonology || null,
          });
          var fname = 'heart-words-set-' + tier + '-' + mode + '.html';
          triggerSorDownload(fname, res.html);
          setText('sor-tools-status', 'Saved ' + fname + ' with ' + res.wordCount + ' words.');
        });
      }).catch(function (err) {
        setText('sor-tools-status', 'Could not save this file. ' + String((err && err.message) || err));
      }).finally(function () { setSorBusy(false); });
    });
    if ($('btn-sor-word-chain')) $('btn-sor-word-chain').addEventListener('click', function () {
      setSorBusy(true);
      setText('sor-tools-status', 'Preparing the file…');
      var mode = sorMode();
      var addDec = mode === 'practice' && !!($('f-sor-chain-decodable') && $('f-sor-chain-decodable').checked);
      var stage = ($('f-sor-chain-stage') && $('f-sor-chain-stage').value) || 'cvc_short_a';
      var stepMap = { cvc_short_a: 3, cvc_mixed: 3, digraph_sh_ch: 4, final_digraph_ck_ng: 4, blend_st_tr: 5, vce_long_a: 6, vce_long_i_o: 6, vowel_team_ea_oa: 7, r_controlled_ar_or: 8, diphthong_oi_ou: 8 };
      var decStep = stepMap[stage] || 3;
      var loads = [loadSorScript('packets_heart_words_en.js')];
      if (addDec) { loads.push(loadSorScript('packets_pathway_minibooks.js')); loads.push(loadSorMiniBookAudio(decStep)); }
      Promise.all(loads).then(function () {
        var hwApi = window.AlloPacketHeartWords;
        if (!hwApi || typeof hwApi.buildWordChainPacket !== 'function') throw new Error('Word Chain builder did not load.');
        var chainData = hwApi.buildWordChainItems(stage);
        var wList = [];
        (chainData.items || []).forEach(function (it) { wList.push(it.fromWord, it.word); });
        return fetchSorWordClips(wList).then(function (clips) {
          if (wList.some(function (w) { return !clips[w]; })) throw new Error('Some word recordings are missing. Check your connection and save again.');
          var res = hwApi.buildWordChainPacket({
            loader: loader,
            chainId: stage,
            mode: mode,
            clips: clips,
            bookAudio: window.AlloPathwayBookAudio || null,
            includeDecodableTransfer: addDec,
            decodableStep: decStep,
            minibooks: window.AlloReadingPathwayMiniBooks || null,
          });
          var fname = 'word-chain-' + stage.replace(/_/g, '-') + '-' + mode + '.html';
          triggerSorDownload(fname, res.html);
          setText('sor-tools-status', 'Saved ' + fname + ' with ' + res.stepCount + ' sound changes' + (addDec ? ' and a short reading activity.' : '.'));
        });
      }).catch(function (err) {
        setText('sor-tools-status', 'Could not save this file. ' + String((err && err.message) || err));
      }).finally(function () { setSorBusy(false); });
    });
    if ($('btn-sor-dictation')) $('btn-sor-dictation').addEventListener('click', function () {
      setSorBusy(true);
      setText('sor-tools-status', 'Preparing the file…');
      loadSorScript('packets_heart_words_en.js').then(function () {
        var hwApi = window.AlloPacketHeartWords;
        if (!hwApi || typeof hwApi.buildSoundBoxDictationPacket !== 'function') throw new Error('Sound-Box Dictation builder did not load.');
        var stage = ($('f-sor-chain-stage') && $('f-sor-chain-stage').value) || 'cvc_short_a';
        var mode = sorMode();
        var resolvedStage = (hwApi.CHAIN_ALIASES && hwApi.CHAIN_ALIASES[stage]) || stage;
        var chainObj = (hwApi.CURATED_CHAINS && hwApi.CURATED_CHAINS[resolvedStage]) || (hwApi.CURATED_CHAINS && hwApi.CURATED_CHAINS.cvc_short_a);
        var chainWords = (chainObj && Array.isArray(chainObj.steps) && chainObj.steps.length
          ? chainObj.steps.map(function (st) { return st && st.word; }).filter(Boolean)
          : (chainObj && Array.isArray(chainObj.words) ? chainObj.words : ['ship', 'chip', 'chop', 'shop', 'shot', 'shut'])).slice(0, 8);
        return fetchSorWordClips(chainWords).then(function (clips) {
          if (chainWords.some(function (w) { return !clips[w]; })) throw new Error('Some word recordings are missing. Check your connection and save again.');
          var res = hwApi.buildSoundBoxDictationPacket({
            loader: loader,
            title: 'Spelling · ' + $('f-sor-chain-stage').options[$('f-sor-chain-stage').selectedIndex].text,
            entries: chainWords.map(dictationEntry),
            clips: clips,
            mode: mode,
          });
          var fname = 'sound-box-dictation-' + stage.replace(/_/g, '-') + '-' + mode + '.html';
          triggerSorDownload(fname, res.html);
          setText('sor-tools-status', 'Saved ' + fname + ' with ' + res.wordCount + ' words' + (res.transferCount ? ' and ' + res.transferCount + ' sentence questions.' : '.'));
        });
      }).catch(function (err) {
        setText('sor-tools-status', 'Could not save this file. ' + String((err && err.message) || err));
      }).finally(function () { setSorBusy(false); });
    });
    if ($('btn-sor-decodable-book')) $('btn-sor-decodable-book').addEventListener('click', function () {
      setSorBusy(true);
      setText('sor-tools-status', 'Preparing the file…');
      var mbStep = Number($('f-sor-book').value) || 3;
      Promise.all([
        loadSorScript('packets_heart_words_en.js'),
        loadSorScript('packets_pathway_minibooks.js'),
        loadSorScript('packet_read_along_builder.js'),
        loadSorScript('packets_decodable_studio.js'),
        loadSorMiniBookAudio(mbStep),
      ]).then(function () {
        var decApi = window.AlloPacketDecodableStudio;
        if (!decApi || typeof decApi.buildDecodableMiniBookPacket !== 'function') throw new Error('Decodable Mini-Book builder did not load.');
        var book = decApi.getBook(mbStep, window.AlloReadingPathwayMiniBooks || null);
        var fullText = book && Array.isArray(book.pages) ? book.pages.map(function (p) { return p.text || ''; }).join(' ') : '';
        var hwWords = decApi.extractStoryHeartWords(fullText, window.AlloPacketHeartWords || null, 4).map(function (h) { return h.word; });
        var focusW = [];
        if (book && Array.isArray(book.pages)) book.pages.forEach(function (p) { (p.focusWords || []).forEach(function (w) { focusW.push(w); }); });
        return fetchSorWordClips(hwWords.concat(focusW.slice(0, 6))).then(function (clips) {
          var res = decApi.buildDecodableMiniBookPacket({
            loader: loader,
            step: mbStep,
            clips: clips,
            bookAudio: window.AlloPathwayBookAudio || null,
            minibooks: window.AlloReadingPathwayMiniBooks || null,
            heartWords: window.AlloPacketHeartWords || null,
            readAlongBuilder: window.AlloPacketReadAlong || null,
          });
          triggerSorDownload(res.fileName, res.html);
          setText('sor-tools-status', 'Saved ' + res.fileName + ' with ' + res.book.pages + ' pages and ' + (res.encodingCount || 0) + ' spelling words.');
        });
      }).catch(function (err) {
        setText('sor-tools-status', 'Could not save this file. ' + String((err && err.message) || err));
      }).finally(function () { setSorBusy(false); });
    });
    if ($('btn-sor-print-minibook')) $('btn-sor-print-minibook').addEventListener('click', function () {
      setSorBusy(true);
      setText('sor-tools-status', 'Preparing the file…');
      Promise.all([
        loadSorScript('packets_heart_words_en.js'),
        loadSorScript('packets_pathway_minibooks.js'),
        loadSorScript('packets_decodable_studio.js'),
      ]).then(function () {
        var decApi = window.AlloPacketDecodableStudio;
        if (!decApi || typeof decApi.buildPrintableMiniBookHtml !== 'function') throw new Error('Printable Mini-Book builder did not load.');
        var res = decApi.buildPrintableMiniBookHtml({
          step: Number($('f-sor-book').value) || 3,
          minibooks: window.AlloReadingPathwayMiniBooks || null,
          heartWords: window.AlloPacketHeartWords || null,
        });
        triggerSorDownload(res.fileName, res.html);
        setText('sor-tools-status', 'Open ' + res.fileName + ' and print the pages. Cut and staple the book.');
      }).catch(function (err) {
        setText('sor-tools-status', 'Could not save this file. ' + String((err && err.message) || err));
      }).finally(function () { setSorBusy(false); });
    });
    if ($('btn-sor-hw-flashcards')) $('btn-sor-hw-flashcards').addEventListener('click', function () {
      setSorBusy(true);
      setText('sor-tools-status', 'Preparing the file…');
      Promise.all([
        loadSorScript('packets_heart_words_en.js'),
        loadSorScript('packets_literacy_desk_cards.js'),
      ]).then(function () {
        var dcApi = window.AlloPacketLiteracyDeskCards;
        if (!dcApi || typeof dcApi.buildHeartWordFlashcardsHtml !== 'function') throw new Error('Heart-Word Flashcards builder did not load.');
        var tier = ($('f-sor-hw-tier') && $('f-sor-hw-tier').value) || 'k';
        var res = dcApi.buildHeartWordFlashcardsHtml({
          tier: tier,
          heartWords: window.AlloPacketHeartWords || null,
          count: 18,
        });
        triggerSorDownload(res.fileName, res.html);
        setText('sor-tools-status', 'Open ' + res.fileName + ' and print the ' + res.cardCount + ' flashcards.');
      }).catch(function (err) {
        setText('sor-tools-status', 'Could not save this file. ' + String((err && err.message) || err));
      }).finally(function () { setSorBusy(false); });
    });
    if ($('btn-sor-sound-wall')) $('btn-sor-sound-wall').addEventListener('click', function () {
      setSorBusy(true);
      setText('sor-tools-status', 'Preparing the file…');
      Promise.all([
        loadSorScript('packets_heart_words_en.js'),
        loadSorScript('packets_sound_wall_card.js'),
      ]).then(function () {
        var swApi = window.AlloPacketSoundWallCard;
        if (!swApi || typeof swApi.buildSoundWallDeskCardHtml !== 'function') throw new Error('Sound-Wall card builder did not load.');
        var tier = ($('f-sor-hw-tier') && $('f-sor-hw-tier').value) || 'k';
        var res = swApi.buildSoundWallDeskCardHtml({
          tier: tier,
          heartWords: window.AlloPacketHeartWords || null,
          heartWordCount: 24,
        });
        triggerSorDownload(res.fileName, res.html);
        setText('sor-tools-status', 'Open ' + res.fileName + ' and print two desk cards per page.');
      }).catch(function (err) {
        setText('sor-tools-status', 'Could not save this file. ' + String((err && err.message) || err));
      }).finally(function () { setSorBusy(false); });
    });
    if ($('btn-sor-family-slip')) $('btn-sor-family-slip').addEventListener('click', function () {
      setSorBusy(true);
      setText('sor-tools-status', 'Preparing the file…');
      Promise.all([
        loadSorScript('packets_heart_words_en.js'),
        loadSorScript('packets_family_note.js'),
      ]).then(function () {
        var fnApi = window.AlloPacketFamilyNote;
        var hwApi = window.AlloPacketHeartWords;
        if (!fnApi || typeof fnApi.buildFamilyPracticeNoteHtml !== 'function') throw new Error('Family note builder did not load.');
        var stage = ($('f-sor-chain-stage') && $('f-sor-chain-stage').value) || 'cvc_short_a';
        var chain = hwApi.buildWordChainItems(stage);
        var items = chain.items.map(function (pair) {
          return { primary: pair.fromWord, secondary: 'Change one sound to make ' + pair.word + '.' };
        });
        if (items.length) items.push({ primary: chain.items[items.length - 1].word, secondary: 'Blend the sounds. Read the word.' });
        var l1Sel = ($('f-l1-lang') && $('f-l1-lang').value) || 'en';
        var html = fnApi.buildFamilyPracticeNoteHtml({
          title: chain.title || 'Phonics & Word Chaining Practice',
          studioLabel: 'AlloFlow Phonics & Sounds',
          homeLang: l1Sel || 'en',
          literacySkill: 'word_chain',
          items: items,
          stationBilingual: window.AlloPacketStationBilingual,
        });
        var fname = 'family-phonics-slip-' + stage.replace(/_/g, '-') + '.html';
        triggerSorDownload(fname, html);
        setText('sor-tools-status', 'Open ' + fname + ' and print two family slips per page.');
      }).catch(function (err) {
        setText('sor-tools-status', 'Could not save this file. ' + String((err && err.message) || err));
      }).finally(function () { setSorBusy(false); });
    });
    if ($('btn-sor-cognate-bridge')) $('btn-sor-cognate-bridge').addEventListener('click', function () {
      setSorBusy(true);
      setText('sor-tools-status', 'Preparing the file…');
      loadSorScript('packets_cognate_bridge.js').then(function () {
        var cbApi = window.AlloPacketCognateBridge;
        if (!cbApi || typeof cbApi.buildCognateBridgePacket !== 'function') throw new Error('Cognate Bridge builder did not load.');
        var rawLang = ($('f-sor-cognate-lang') && $('f-sor-cognate-lang').value) || 'es';
        var lang = (rawLang === 'fr' || rawLang === 'pt') ? rawLang : 'es';
        var mode = sorMode();
        var pool = cbApi.COGNATES.slice(0, 6).concat(cbApi.FALSE_FRIENDS_BY_LANG[lang].slice(0, 2)).map(function (c) { return c.en; });
        return fetchSorWordClips(pool).then(function (clips) {
          var res = cbApi.buildCognateBridgePacket({
            loader: loader,
            lang: lang,
            mode: mode,
            clips: clips,
          });
          var fname = 'cognate-bridge-' + lang + '-' + mode + '.html';
          triggerSorDownload(fname, res.html);
          setText('sor-tools-status', 'Saved ' + fname + ' with ' + res.itemCount + ' word pairs.');
        });
      }).catch(function (err) {
        setText('sor-tools-status', 'Could not save this file. ' + String((err && err.message) || err));
      }).finally(function () { setSorBusy(false); });
    });
  }

  function stopped(error) {
    show('loading', false);
    setText('load-problem-text', 'The page stopped while starting (' + String((error && error.message) || error) + '). Load the page again. Nothing has been lost.');
    show('load-problem', true);
  }
  try { start(); } catch (error) { stopped(error); }
})();
