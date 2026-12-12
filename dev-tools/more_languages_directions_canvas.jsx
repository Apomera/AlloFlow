import React, { useState, useRef, useEffect, useMemo } from 'react';
import {
  Play, Pause, Square, Download, UploadCloud, Loader2, Volume2,
  RefreshCw, CheckCircle, XCircle, AlertTriangle, Zap, Globe,
  Info, FileAudio, ListChecks
} from 'lucide-react';

// Paste this entire file into Gemini Canvas (React mode) to generate, audition,
// edit, and export the 48 Word Sounds direction clips in each of 16 home languages:
// Haitian Creole (ht), Swahili (sw), Kinyarwanda (rw), Dari (fa), Pashto (ps), Kirundi (rn), Vietnamese (vi), Chinese (Mandarin) (zh).
// New drafts: Ukrainian, Russian, Hindi, Bengali, Urdu, Nepali, Korean, and Tagalog.
// Generate missing clips across languages or work individually. Export one JSON per language.
// Import each exported JSON with:
//   node dev-tools/ingest_gemini_audio_export.cjs --mode=directions --lang=<ht|sw|rw|fa|ps|rn|vi|zh|uk|ru|hi|bn|ur|ne|ko|tl> --input=<export.json> --voice=<name>
//
// AI-DRAFTED, AWAITING REVIEW: the lines below were drafted by an AI and have not been checked by speakers
// (draft and reviewer notes: docs/packets-word-sounds-directions-more-languages-draft.md). The banks the
// import writes say humanReviewed: false until a speaker has heard every clip.
// The import tool reads INITIAL_LINES from this file: a line changed here must be recorded again, and a clip
// recorded from other words than the line has here is left out of the bank.

const GROUPS = [
  { id: 'all', label: 'All (48)' },
  { id: 'activity', label: '1. Activity directions (20)' },
  { id: 'find_sounds', label: '2. Find Sounds questions (14)' },
  { id: 'feedback', label: '3. Feedback (4)' },
  { id: 'teaching', label: '4. Teaching moment (7)' },
  { id: 'reading', label: '5. Reading activities (3)' },
];

const VOICES = [
  { id: 'Aoede', label: 'Aoede (Default — matches AlloFlow Word Sounds)' },
  { id: 'Kore', label: 'Kore (Warm female)' },
  { id: 'Leda', label: 'Leda (Clear female)' },
  { id: 'Zephyr', label: 'Zephyr (Bright female)' },
  { id: 'Sulafat', label: 'Sulafat (Warm female)' },
  { id: 'Puck', label: 'Puck (Upbeat male)' },
  { id: 'Fenrir', label: 'Fenrir (Warm male)' },
  { id: 'Orus', label: 'Orus (Clear male)' },
];

// 5 representative test lines per language (1 per group, including "joins" lead-in lines + 1-word praise)
const sampleKeysFor = (code) => [
  `instructions_${code}:inst_blending`,
  `instructions_${code}:inst_rhyming`,
  `isolation_${code}:1st`,
  `instructions_${code}:fb_nice`,
  `teach_${code}:say_with_me`,
];

const LANGS = [
  { code: "ht", name: "Haitian Creole", nativeName: "Kreyòl ayisyen", speak: "Haitian Creole (Kreyòl ayisyen)", dir: "ltr" },
  { code: "sw", name: "Swahili", nativeName: "Kiswahili", speak: "standard Swahili (Kiswahili sanifu)", dir: "ltr" },
  { code: "rw", name: "Kinyarwanda", nativeName: "Ikinyarwanda", speak: "Kinyarwanda", dir: "ltr" },
  { code: "fa", name: "Dari", nativeName: "دری", speak: "Dari (the Persian of Afghanistan, Kabul pronunciation)", dir: "rtl" },
  { code: "ps", name: "Pashto", nativeName: "پښتو", speak: "Pashto (as spoken in Afghanistan)", dir: "rtl" },
  { code: "rn", name: "Kirundi", nativeName: "Ikirundi", speak: "Kirundi (the language of Burundi; not Kinyarwanda)", dir: "ltr" },
  { code: "vi", name: "Vietnamese", nativeName: "Tiếng Việt", speak: "standard Vietnamese", dir: "ltr" },
  { code: "zh", name: "Chinese (Mandarin)", nativeName: "中文", speak: "standard Mandarin Chinese (Putonghua)", dir: "ltr" },
  {"code":"uk","name":"Ukrainian","nativeName":"Українська","speak":"standard Ukrainian","dir":"ltr"},
  {"code":"ru","name":"Russian","nativeName":"Русский","speak":"standard Russian","dir":"ltr"},
  {"code":"hi","name":"Hindi","nativeName":"हिन्दी","speak":"standard Hindi as spoken in India","dir":"ltr"},
  {"code":"bn","name":"Bengali","nativeName":"বাংলা","speak":"standard Bangla as spoken in Bangladesh","dir":"ltr"},
  {"code":"ur","name":"Urdu","nativeName":"اردو","speak":"standard Urdu as spoken in Pakistan","dir":"rtl"},
  {"code":"ne","name":"Nepali","nativeName":"नेपाली","speak":"standard Nepali as spoken in Nepal","dir":"ltr"},
  {"code":"ko","name":"Korean","nativeName":"한국어","speak":"standard Korean as spoken in South Korea","dir":"ltr"},
  {"code":"tl","name":"Tagalog","nativeName":"Tagalog","speak":"Tagalog as spoken in the Philippines","dir":"ltr"},
];
const langOf = (code) => LANGS.find(l => l.code === code) || LANGS[0];

// The importer reads this expression in isolation. Keep the table self-contained.
// One 48-line order for every language. A pair overrides the default reviewer note.
const INITIAL_LINES = [
  ...(() => {
    // Key, group, activity, category, English, voice hint suffix, reviewer note, joins.
    const prompts = [
      ["instructions:inst_blending","activity","Blend Sounds","instructions","Blend these sounds together!","","said before the sounds",false],
      ["instructions:which_word_did_you_hear","activity","Blend Sounds","instructions","Which word did you hear?","","said after the sounds",false],
      ["instructions:inst_segmentation","activity","Break it Down","instructions","Break the word into its sounds.","","",false],
      ["instructions:inst_counting","activity","Sound Counting","instructions","How many sounds do you hear in the word?","","",false],
      ["instructions:mapping","activity","Sound Mapping","instructions","Put the spellings in order to build the word.","","tiles are letters or letter groups such as \"sh\"",false],
      ["instructions:inst_missing_letter","activity","Missing Letter","instructions","Fill in the missing letter.","","",false],
      ["instructions:inst_spelling_bee","activity","Sight & Spell, Spelling Bee","instructions","Listen to the word, then spell it.","","serves both activities",false],
      ["instructions:inst_word_scramble","activity","Word Scramble","instructions","Unscramble the letters to make the word.","","",false],
      ["instructions:inst_rhyming","activity","Rhyme Time","instructions","Which word rhymes with",", rising intonation leading into a word, add no word after it","joins: + word",true],
      ["instructions:inst_word_families","activity","Word Families","instructions","Find all the words in the family",", leading into a word ending, add no word after it","joins: + word ending (e.g. \"at\")",true],
      ["instructions:sound_match_start","activity","Sound Sort","instructions","Find words that start with the sound",", leading into a single sound, add no word after it","joins: + sound",true],
      ["instructions:sound_match_end","activity","Sound Sort","instructions","Find words that end with the sound",", leading into a single sound, add no word after it","joins: + sound",true],
      ["instructions:as_in","activity","Sound Sort","instructions","as in",", short connector phrase said between a sound and a word","joins: sound + this + word",true],
      ["instructions:inst_syllable_blending","activity","Syllable Blending","instructions","Listen to the syllables and blend them together.","","",false],
      ["instructions:inst_syllable_counting","activity","Syllable Counting","instructions","How many syllables do you hear? Clap for each one.","","",false],
      ["instructions:inst_letter_tracing","activity","Letter Tracing","instructions","Trace the letter with your finger, a pen or the mouse.","","",false],
      ["instructions:trace_letter","activity","Letter Tracing","instructions","Trace the letter",", leading into a letter name, add no word after it","joins: + letter name",true],
      ["instructions:for","activity","Letter Tracing","instructions","for",", a short word said between an English letter name and an English word","joins: letter name + this + word",true],
      ["instructions:now_try_lowercase","activity","Letter Tracing","instructions","Now try the lowercase letter.","","",false],
      ["instructions:inst_decoding","activity","Decoding","instructions","Read the word, then tap its picture!","","no English recording today",false],
      ["isolation:1st","find_sounds","Find Sounds","isolation","What is the first sound in",", rising intonation leading into a word, add no word after it","joins: + word",true],
      ["isolation:2nd","find_sounds","Find Sounds","isolation","What is the second sound in",", rising intonation leading into a word, add no word after it","joins: + word",true],
      ["isolation:3rd","find_sounds","Find Sounds","isolation","What is the third sound in",", rising intonation leading into a word, add no word after it","joins: + word",true],
      ["isolation:4th","find_sounds","Find Sounds","isolation","What is the fourth sound in",", rising intonation leading into a word, add no word after it","joins: + word",true],
      ["isolation:5th","find_sounds","Find Sounds","isolation","What is the fifth sound in",", rising intonation leading into a word, add no word after it","joins: + word",true],
      ["isolation:6th","find_sounds","Find Sounds","isolation","What is the sixth sound in",", rising intonation leading into a word, add no word after it","joins: + word",true],
      ["isolation:7th","find_sounds","Find Sounds","isolation","What is the seventh sound in",", rising intonation leading into a word, add no word after it","joins: + word",true],
      ["isolation:8th","find_sounds","Find Sounds","isolation","What is the eighth sound in",", rising intonation leading into a word, add no word after it","joins: + word",true],
      ["isolation:9th","find_sounds","Find Sounds","isolation","What is the ninth sound in",", rising intonation leading into a word, add no word after it","joins: + word",true],
      ["isolation:10th","find_sounds","Find Sounds","isolation","What is the tenth sound in",", rising intonation leading into a word, add no word after it","joins: + word",true],
      ["isolation:11th","find_sounds","Find Sounds","isolation","What is the eleventh sound in",", rising intonation leading into a word, add no word after it","joins: + word",true],
      ["isolation:12th","find_sounds","Find Sounds","isolation","What is the twelfth sound in",", rising intonation leading into a word, add no word after it","joins: + word",true],
      ["isolation:middle","find_sounds","Find Sounds","isolation","What is the middle sound in",", rising intonation leading into a word, add no word after it","joins: + word",true],
      ["isolation:last","find_sounds","Find Sounds","isolation","What is the last sound in",", rising intonation leading into a word, add no word after it","joins: + word",true],
      ["instructions:fb_great_job","feedback","Feedback","instructions","Great job!",", warm praise","after a right answer",false],
      ["instructions:fb_nice","feedback","Feedback","instructions","Nice!",", warm praise, one short word","after a right answer",false],
      ["instructions:fb_correct","feedback","Feedback","instructions","Correct!",", warm praise","after a right answer",false],
      ["instructions:fb_try_again_listen","feedback","Feedback","instructions","Try again. Listen closely.",", kind and encouraging","after a miss",false],
      ["teach:learn_sound","teaching","Teaching moment","teach_lines","Let's learn this sound.","","",false],
      ["teach:picked","teaching","Teaching moment","teach_lines","You picked",", leading into a single sound, add no word after it","joins: + sound",true],
      ["teach:listen","teaching","Teaching moment","teach_lines","Listen.","","",false],
      ["teach:like","teaching","Teaching moment","teach_lines","like",", short connector phrase said between a sound and a word","joins: sound + this + key word",true],
      ["teach:say_with_me","teaching","Teaching moment","teach_lines","Say it with me.","","",false],
      ["teach:your_turn","teaching","Teaching moment","teach_lines","Your turn.","","",false],
      ["teach:show_me","teaching","Teaching moment","teach_lines","Now show me on your own.","","",false],
      ["instructions:read_sentence","reading","Reading activity","instructions","Read the sentence. Which word finishes it?","","",false],
      ["instructions:read_passage","reading","Reading activity","instructions","Read the story. Which word finishes it?","","",false],
      ["instructions:sentence_match","reading","Reading activity","instructions","Read the sentence. Match the pictures to it.","","",false],
    ];
    const scripts = [
      // Haitian Creole
      ["ht", "Haitian Creole", [
        "Mete son sa yo ansanm!",
        "Ki mo ou tande?",
        "Separe mo a an plizyè son.",
        "Konbyen son ou tande nan mo a?",
        "Mete pati yo nan lòd pou fè mo a.",
        "Mete lèt ki manke a.",
        "Koute mo a, epi eple l.",
        "Ranje lèt yo pou fè mo a.",
        "Ki mo ki rime ak",
        "Jwenn tout mo ki nan fanmi",
        "Jwenn mo ki kòmanse ak son",
        "Jwenn mo ki fini ak son",
        "tankou nan",
        "Koute silab yo epi mete yo ansanm.",
        "Konbyen silab ou tande? Bat men pou chak silab.",
        "Trase lèt la ak dwèt ou, yon plim oswa sourit la.",
        "Trase lèt",
        ["pou","joins: letter name + this + word (\"B pou ball\")"],
        "Kounye a, eseye lèt miniskil la.",
        "Li mo a, epi touche imaj li!",
        "Ki premye son ki nan mo",
        "Ki dezyèm son ki nan mo",
        "Ki twazyèm son ki nan mo",
        "Ki katriyèm son ki nan mo",
        "Ki senkyèm son ki nan mo",
        "Ki sizyèm son ki nan mo",
        "Ki setyèm son ki nan mo",
        "Ki uityèm son ki nan mo",
        "Ki nevyèm son ki nan mo",
        "Ki dizyèm son ki nan mo",
        "Ki onzyèm son ki nan mo",
        "Ki douzyèm son ki nan mo",
        "Ki son ki nan mitan mo",
        "Ki dènye son ki nan mo",
        "Bon travay!",
        "Bravo!",
        "Se sa!",
        "Eseye ankò. Koute byen.",
        "Ann aprann son sa a.",
        "Ou chwazi",
        "Koute.",
        "tankou nan",
        "Di l avè m.",
        "Se tou pa w.",
        "Kounye a, montre m pou kont ou.",
        "Li fraz la. Ki mo ki konplete l?",
        "Li istwa a. Ki mo ki konplete l?",
        "Li fraz la. Chwazi imaj ki ale avè l.",
      ]],
      // Swahili
      ["sw", "Standard Swahili", [
        "Unganisha sauti hizi!",
        "Umesikia neno gani?",
        "Gawanya neno katika sauti zake.",
        "Unasikia sauti ngapi katika neno?",
        "Panga vipande kwa mpangilio ili kujenga neno.",
        "Jaza herufi inayokosekana.",
        "Sikiliza neno, kisha uliandike.",
        "Panga herufi ili kuunda neno.",
        "Ni neno gani lina vina sawa na",
        "Tafuta maneno yote ya familia ya",
        "Tafuta maneno yanayoanza na sauti",
        "Tafuta maneno yanayoishia na sauti",
        "kama katika",
        "Sikiliza silabi kisha uziunganishe.",
        "Unasikia silabi ngapi? Piga makofi kwa kila moja.",
        ["Fuatisha herufi kwa kidole chako, kalamu au kipanya.","kipanya = the computer mouse"],
        "Fuatisha herufi",
        "kama katika",
        "Sasa jaribu herufi ndogo.",
        "Soma neno, kisha gusa picha yake!",
        "Ni sauti gani ya kwanza katika neno",
        "Ni sauti gani ya pili katika neno",
        "Ni sauti gani ya tatu katika neno",
        "Ni sauti gani ya nne katika neno",
        "Ni sauti gani ya tano katika neno",
        "Ni sauti gani ya sita katika neno",
        "Ni sauti gani ya saba katika neno",
        "Ni sauti gani ya nane katika neno",
        "Ni sauti gani ya tisa katika neno",
        "Ni sauti gani ya kumi katika neno",
        "Ni sauti gani ya kumi na moja katika neno",
        "Ni sauti gani ya kumi na mbili katika neno",
        "Ni sauti gani ya katikati katika neno",
        "Ni sauti gani ya mwisho katika neno",
        "Kazi nzuri!",
        "Vizuri!",
        "Sahihi!",
        "Jaribu tena. Sikiliza kwa makini.",
        "Tujifunze sauti hii.",
        "Umechagua",
        "Sikiliza.",
        "kama katika",
        "Sema pamoja nami.",
        "Zamu yako.",
        "Sasa nionyeshe peke yako.",
        "Soma sentensi. Ni neno gani linaikamilisha?",
        "Soma hadithi. Ni neno gani linaikamilisha?",
        "Soma sentensi. Linganisha picha nayo.",
      ]],
      // Kinyarwanda
      ["rw", "Kinyarwanda", [
        "Huza aya majwi!",
        "Ni irihe jambo wumvise?",
        "Gabanya ijambo mu majwi yaryo.",
        "Wumva amajwi angahe mu ijambo?",
        "Shyira ibice ku murongo ukore ijambo.",
        "Uzuza inyuguti ibura.",
        "Umva ijambo, hanyuma uryandike.",
        "Tunganya inyuguti ukore ijambo.",
        ["Ni irihe jambo risoza kimwe n'ijambo","joins: + word; \"which word ends the same as the word\""],
        "Shaka amagambo yose yo mu muryango wa",
        "Shaka amagambo atangira n'ijwi",
        "Shaka amagambo arangira n'ijwi",
        "nko muri",
        ["Umva imigemo hanyuma uyihuze.","syllable = umugemo; please check"],
        "Wumva imigemo ingahe? Koma amashyi kuri buri mugemo.",
        ["Kurikiza inyuguti ukoresheje urutoki rwawe, ikaramu cyangwa imbeba ya mudasobwa.","imbeba ya mudasobwa = the computer mouse"],
        "Kurikiza inyuguti",
        "nko muri",
        "Noneho gerageza inyuguti nto.",
        "Soma ijambo, hanyuma ukande ku ishusho yaryo!",
        "Ni irihe jwi rya mbere mu ijambo",
        "Ni irihe jwi rya kabiri mu ijambo",
        "Ni irihe jwi rya gatatu mu ijambo",
        "Ni irihe jwi rya kane mu ijambo",
        "Ni irihe jwi rya gatanu mu ijambo",
        "Ni irihe jwi rya gatandatu mu ijambo",
        "Ni irihe jwi rya karindwi mu ijambo",
        "Ni irihe jwi rya munani mu ijambo",
        "Ni irihe jwi rya cyenda mu ijambo",
        "Ni irihe jwi rya cumi mu ijambo",
        "Ni irihe jwi rya cumi na rimwe mu ijambo",
        "Ni irihe jwi rya cumi na kabiri mu ijambo",
        "Ni irihe jwi ryo hagati mu ijambo",
        "Ni irihe jwi rya nyuma mu ijambo",
        "Wakoze neza!",
        "Ni byiza!",
        "Ni byo!",
        "Ongera ugerageze. Tega amatwi neza.",
        "Reka twige iri jwi.",
        "Wahisemo",
        "Tega amatwi.",
        "nko muri",
        "Bivuge hamwe nanjye.",
        "Ni wowe.",
        "Noneho nyereka wenyine.",
        "Soma interuro. Ni irihe jambo riyuzuza?",
        "Soma inkuru. Ni irihe jambo riyuzuza?",
        "Soma interuro. Hitamo amashusho ajyanye na yo.",
      ]],
      // Dari
      ["fa", "Dari", [
        "این صداها را با هم یکجا کنید!",
        "کدام کلمه را شنیدید؟",
        "کلمه را به صداهایش جدا کنید.",
        "در این کلمه چند صدا می‌شنوید؟",
        "بخش‌ها را به ترتیب بگذارید تا کلمه ساخته شود.",
        "حرفی را که کم است بنویسید.",
        "به کلمه گوش بدهید، بعد آن را هجی کنید.",
        "حرف‌ها را به ترتیب بگذارید تا کلمه ساخته شود.",
        ["کدام کلمه با این کلمه هم‌قافیه است","joins: + word; \"which word rhymes with this word\""],
        "همهٔ کلمه‌های این خانواده را پیدا کنید",
        "کلمه‌هایی را پیدا کنید که با این صدا شروع می‌شوند",
        "کلمه‌هایی را پیدا کنید که با این صدا ختم می‌شوند",
        "مثل",
        "به هجاها گوش بدهید و آن‌ها را با هم یکجا کنید.",
        "چند هجا می‌شنوید؟ برای هر هجا یک کف بزنید.",
        "روی حرف با انگشت، قلم یا موس خط بکشید.",
        "روی این حرف خط بکشید",
        "مثل",
        "حالا حرف کوچک را امتحان کنید.",
        "کلمه را بخوانید، بعد روی تصویرش بزنید!",
        ["اولین صدای این کلمه را پیدا کنید","joins: + word; \"find the Nth sound of this word\""],
        ["دومین صدای این کلمه را پیدا کنید","joins: + word; \"find the Nth sound of this word\""],
        ["سومین صدای این کلمه را پیدا کنید","joins: + word; \"find the Nth sound of this word\""],
        ["چهارمین صدای این کلمه را پیدا کنید","joins: + word; \"find the Nth sound of this word\""],
        ["پنجمین صدای این کلمه را پیدا کنید","joins: + word; \"find the Nth sound of this word\""],
        ["ششمین صدای این کلمه را پیدا کنید","joins: + word; \"find the Nth sound of this word\""],
        ["هفتمین صدای این کلمه را پیدا کنید","joins: + word; \"find the Nth sound of this word\""],
        ["هشتمین صدای این کلمه را پیدا کنید","joins: + word; \"find the Nth sound of this word\""],
        ["نهمین صدای این کلمه را پیدا کنید","joins: + word; \"find the Nth sound of this word\""],
        ["دهمین صدای این کلمه را پیدا کنید","joins: + word; \"find the Nth sound of this word\""],
        ["یازدهمین صدای این کلمه را پیدا کنید","joins: + word; \"find the Nth sound of this word\""],
        ["دوازدهمین صدای این کلمه را پیدا کنید","joins: + word; \"find the Nth sound of this word\""],
        "صدای وسط این کلمه را پیدا کنید",
        "آخرین صدای این کلمه را پیدا کنید",
        "آفرین!",
        "خیلی خوب!",
        "درست است!",
        "دوباره کوشش کنید. خوب گوش بدهید.",
        "بیایید این صدا را یاد بگیریم.",
        ["انتخاب شما","joins: + sound; \"your choice\""],
        "گوش بدهید.",
        "مثل",
        "با من بگویید.",
        "نوبت شماست.",
        "حالا خودتان به من نشان بدهید.",
        "جمله را بخوانید. کدام کلمه آن را کامل می‌کند؟",
        "داستان را بخوانید. کدام کلمه آن را کامل می‌کند؟",
        "جمله را بخوانید. تصویرهایی را که با آن جور می‌آیند انتخاب کنید.",
      ]],
      // Pashto
      ["ps", "Pashto", [
        "دا غږونه سره یو ځای کړئ!",
        "کومه کلمه مو واورېده؟",
        "کلمه په خپلو غږونو ووېشئ.",
        "په کلمه کې څو غږونه اورئ؟",
        "برخې په ترتیب کېږدئ چې کلمه جوړه شي.",
        "هغه توری ولیکئ چې نشته.",
        "کلمې ته غوږ ونیسئ، بیا یې هجې کړئ.",
        "توري په ترتیب کېږدئ چې کلمه جوړه شي.",
        "کومه کلمه له دې کلمې سره هم قافیه ده",
        "د دې کورنۍ ټولې کلمې پیدا کړئ",
        "هغه کلمې پیدا کړئ چې په دې غږ پیلېږي",
        "هغه کلمې پیدا کړئ چې په دې غږ پای ته رسېږي",
        "لکه په",
        "هجاوو ته غوږ ونیسئ او سره یې یو ځای کړئ.",
        "څو هجاوې اورئ؟ د هرې یوې لپاره لاسونه وټکوئ.",
        ["توری په ګوته، قلم یا موږک باندې رسم کړئ.","موږک = the computer mouse"],
        "دا توری رسم کړئ",
        "لکه",
        "اوس کوچنی توری وازمویئ.",
        "کلمه ولولئ، بیا یې پر انځور ټک وکړئ!",
        ["په دې کلمه کې لومړی غږ پیدا کړئ","joins: + word; \"find the Nth sound in this word\""],
        ["په دې کلمه کې دویم غږ پیدا کړئ","joins: + word; \"find the Nth sound in this word\""],
        ["په دې کلمه کې درېیم غږ پیدا کړئ","joins: + word; \"find the Nth sound in this word\""],
        ["په دې کلمه کې څلورم غږ پیدا کړئ","joins: + word; \"find the Nth sound in this word\""],
        ["په دې کلمه کې پنځم غږ پیدا کړئ","joins: + word; \"find the Nth sound in this word\""],
        ["په دې کلمه کې شپږم غږ پیدا کړئ","joins: + word; \"find the Nth sound in this word\""],
        ["په دې کلمه کې اووم غږ پیدا کړئ","joins: + word; \"find the Nth sound in this word\""],
        ["په دې کلمه کې اتم غږ پیدا کړئ","joins: + word; \"find the Nth sound in this word\""],
        ["په دې کلمه کې نهم غږ پیدا کړئ","joins: + word; \"find the Nth sound in this word\""],
        ["په دې کلمه کې لسم غږ پیدا کړئ","joins: + word; \"find the Nth sound in this word\""],
        ["په دې کلمه کې یوولسم غږ پیدا کړئ","joins: + word; \"find the Nth sound in this word\""],
        ["په دې کلمه کې دوولسم غږ پیدا کړئ","joins: + word; \"find the Nth sound in this word\""],
        "په دې کلمه کې منځنی غږ پیدا کړئ",
        "په دې کلمه کې وروستی غږ پیدا کړئ",
        "شاباس!",
        "ډېر ښه!",
        "سم دی!",
        "بیا هڅه وکړئ. ښه غوږ ونیسئ.",
        "راځئ دا غږ زده کړو.",
        ["ستاسو انتخاب","joins: + sound; \"your choice\""],
        "غوږ ونیسئ.",
        "لکه په",
        "له ما سره ووایاست.",
        "اوس ستاسو وار دی.",
        "اوس پخپله ما ته وښایاست.",
        "جمله ولولئ. کومه کلمه یې بشپړوي؟",
        "کیسه ولولئ. کومه کلمه یې بشپړوي؟",
        "جمله ولولئ. هغه انځورونه غوره کړئ چې ورسره سمون لري.",
      ]],
      // Kirundi
      ["rn", "Kirundi", [
        "Huza aya majwi!",
        "Ni irihe jambo wumvise?",
        "Gabura ijambo mu majwi yaryo.",
        "Wumva amajwi angahe mu jambo?",
        "Shira ibihimba ku murongo ukore ijambo.",
        "Uzuza indome ibura.",
        "Umviriza ijambo, hanyuma urandike.",
        "Tunganya indome ukore ijambo.",
        ["Ni irihe jambo riheza kimwe n'ijambo","joins: + word; \"which word ends the same as the word\""],
        "Rondera amajambo yose yo mu muryango wa",
        "Rondera amajambo atangura n'ijwi",
        "Rondera amajambo aheza n'ijwi",
        "nka muri",
        ["Umviriza imigemo hanyuma uyihuze.","syllable = umugemo; please check"],
        "Wumva imigemo ingahe? Koma amashi kuri buri mugemo.",
        "Kurikiza indome ukoresheje urutoke rwawe, ikaramu canke imbeba ya mudasobwa.",
        "Kurikiza indome",
        "nka muri",
        "Ubu gerageza indome ntoya.",
        "Soma ijambo, hanyuma ufyonde ku gishushanyo caryo!",
        "Ni irihe jwi rya mbere mu jambo",
        "Ni irihe jwi rya kabiri mu jambo",
        "Ni irihe jwi rya gatatu mu jambo",
        "Ni irihe jwi rya kane mu jambo",
        "Ni irihe jwi rya gatanu mu jambo",
        "Ni irihe jwi rya gatandatu mu jambo",
        "Ni irihe jwi rya karindwi mu jambo",
        "Ni irihe jwi rya munani mu jambo",
        "Ni irihe jwi rya cenda mu jambo",
        "Ni irihe jwi rya cumi mu jambo",
        "Ni irihe jwi rya cumi na rimwe mu jambo",
        "Ni irihe jwi rya cumi na kabiri mu jambo",
        "Ni irihe jwi ryo hagati mu jambo",
        "Ni irihe jwi rya nyuma mu jambo",
        "Wakoze neza!",
        "Ni vyiza!",
        "Ni vyo!",
        "Subira ugerageze. Umviriza neza.",
        "Reka twige iri jwi.",
        "Wahisemwo",
        "Umviriza.",
        "nka muri",
        "Bivuge hamwe nanje.",
        "Ni wewe.",
        "Ubu nyereka wenyene.",
        "Soma interuro. Ni irihe jambo riyuzuza?",
        "Soma inkuru. Ni irihe jambo riyuzuza?",
        "Soma interuro. Hitamwo amashusho ajanye na yo.",
      ]],
      // Vietnamese
      ["vi", "Vietnamese", [
        "Hãy ghép các âm này lại!",
        "Em nghe thấy từ nào?",
        "Hãy tách từ thành từng âm.",
        "Em nghe thấy bao nhiêu âm trong từ?",
        "Hãy xếp các phần theo thứ tự để tạo thành từ.",
        "Hãy điền chữ cái còn thiếu.",
        "Hãy nghe từ, rồi đánh vần từ đó.",
        "Hãy sắp xếp các chữ cái để tạo thành từ.",
        "Từ nào vần với",
        "Hãy tìm tất cả các từ trong họ từ",
        "Hãy tìm những từ bắt đầu bằng âm",
        "Hãy tìm những từ kết thúc bằng âm",
        "như trong",
        "Hãy nghe các âm tiết rồi ghép chúng lại.",
        "Em nghe thấy bao nhiêu âm tiết? Hãy vỗ tay cho mỗi âm tiết.",
        "Hãy tô theo chữ cái bằng ngón tay, bút hoặc chuột.",
        "Hãy tô chữ cái",
        "như trong",
        "Bây giờ hãy thử chữ cái viết thường.",
        "Hãy đọc từ, rồi chạm vào hình của nó!",
        "Đâu là âm đầu tiên trong từ",
        "Đâu là âm thứ hai trong từ",
        "Đâu là âm thứ ba trong từ",
        "Đâu là âm thứ tư trong từ",
        "Đâu là âm thứ năm trong từ",
        "Đâu là âm thứ sáu trong từ",
        "Đâu là âm thứ bảy trong từ",
        "Đâu là âm thứ tám trong từ",
        "Đâu là âm thứ chín trong từ",
        "Đâu là âm thứ mười trong từ",
        "Đâu là âm thứ mười một trong từ",
        "Đâu là âm thứ mười hai trong từ",
        "Đâu là âm ở giữa trong từ",
        "Đâu là âm cuối cùng trong từ",
        "Giỏi lắm!",
        "Hay quá!",
        "Đúng rồi!",
        "Thử lại nhé. Hãy nghe kỹ.",
        "Chúng ta cùng học âm này nhé.",
        "Em đã chọn",
        "Hãy nghe.",
        "như trong",
        ["Hãy cùng nói nào.","\"let's say it together\""],
        "Đến lượt em.",
        ["Bây giờ em tự làm thử nhé.","\"now try it on your own\""],
        "Hãy đọc câu. Từ nào hoàn thành câu?",
        "Hãy đọc câu chuyện. Từ nào hoàn thành câu chuyện?",
        "Hãy đọc câu. Chọn những hình phù hợp với câu.",
      ]],
      // Chinese (Mandarin)
      ["zh", "Mandarin Chinese", [
        "把这些音合在一起！",
        "你听到的是哪个词？",
        "把这个词分成一个一个的音。",
        "这个词里你听到几个音？",
        "按顺序排好这些拼写，拼成这个词。",
        "填上缺少的字母。",
        "听这个词，然后拼出来。",
        "把字母排好，拼成这个词。",
        ["哪个词和下面这个词押韵","joins: + word; \"which word rhymes with the next word\""],
        "找出这个词族的所有词",
        "找出用这个音开头的词",
        "找出用这个音结尾的词",
        "就像",
        "听这些音节，把它们合在一起。",
        "你听到几个音节？每个音节拍一下手。",
        "用手指、笔或鼠标描这个字母。",
        "描一描这个字母",
        "就像",
        "现在试试小写字母。",
        "读这个词，然后点它的图片！",
        ["找出这个词的第一个音","joins: + word; \"find the Nth sound of this word\""],
        ["找出这个词的第二个音","joins: + word; \"find the Nth sound of this word\""],
        ["找出这个词的第三个音","joins: + word; \"find the Nth sound of this word\""],
        ["找出这个词的第四个音","joins: + word; \"find the Nth sound of this word\""],
        ["找出这个词的第五个音","joins: + word; \"find the Nth sound of this word\""],
        ["找出这个词的第六个音","joins: + word; \"find the Nth sound of this word\""],
        ["找出这个词的第七个音","joins: + word; \"find the Nth sound of this word\""],
        ["找出这个词的第八个音","joins: + word; \"find the Nth sound of this word\""],
        ["找出这个词的第九个音","joins: + word; \"find the Nth sound of this word\""],
        ["找出这个词的第十个音","joins: + word; \"find the Nth sound of this word\""],
        ["找出这个词的第十一个音","joins: + word; \"find the Nth sound of this word\""],
        ["找出这个词的第十二个音","joins: + word; \"find the Nth sound of this word\""],
        "找出这个词中间的音",
        "找出这个词的最后一个音",
        "做得好！",
        "真棒！",
        "对了！",
        "再试一次。仔细听。",
        "我们来学这个音。",
        "你选的是",
        "听。",
        "就像",
        "跟我一起说。",
        "轮到你了。",
        "现在你自己来试试。",
        "读这个句子。哪个词可以填进去？",
        "读这个故事。哪个词可以填进去？",
        "读这个句子。选出和它相配的图片。",
      ]],
      // Ukrainian
      ["uk", "Ukrainian", [
        "З’єднай ці звуки!",
        "Яке слово ти чуєш?",
        "Розклади слово на звуки.",
        "Скільки звуків ти чуєш у слові?",
        "Розташуй частини по порядку, щоб утворити слово.",
        "Встав пропущену літеру.",
        "Послухай слово, а потім запиши його.",
        "Розстав літери так, щоб утворилося слово.",
        "Яке слово римується зі словом",
        "Знайди всі слова зі спільним закінченням",
        "Знайди слова, що починаються зі звука",
        "Знайди слова, що закінчуються на звук",
        "як у слові",
        "Послухай склади й з’єднай їх.",
        "Скільки складів ти чуєш? Плесни в долоні на кожен склад.",
        "Обведи літеру пальцем, ручкою або мишкою.",
        "Обведи літеру",
        "як у слові",
        "Тепер спробуй малу літеру.",
        "Прочитай слово й торкнися відповідного малюнка!",
        "Назви перший звук у слові",
        "Назви другий звук у слові",
        "Назви третій звук у слові",
        "Назви четвертий звук у слові",
        "Назви п’ятий звук у слові",
        "Назви шостий звук у слові",
        "Назви сьомий звук у слові",
        "Назви восьмий звук у слові",
        "Назви дев’ятий звук у слові",
        "Назви десятий звук у слові",
        "Назви одинадцятий звук у слові",
        "Назви дванадцятий звук у слові",
        "Назви середній звук у слові",
        "Назви останній звук у слові",
        "Чудова робота!",
        "Молодець!",
        "Правильно!",
        "Спробуй ще раз. Слухай уважно.",
        "Вивчімо цей звук.",
        "Твій вибір",
        "Послухай.",
        "як у слові",
        "Скажи разом зі мною.",
        "Твоя черга.",
        "А тепер спробуй без допомоги.",
        "Прочитай речення. Яке слово його завершує?",
        "Прочитай історію. Яке слово її завершує?",
        "Прочитай речення. Добери до нього малюнки.",
      ]],
      // Russian
      ["ru", "Russian", [
        "Соедини эти звуки!",
        "Какое слово ты слышишь?",
        "Раздели слово на звуки.",
        "Сколько звуков ты слышишь в слове?",
        "Расставь части по порядку, чтобы получилось слово.",
        "Вставь пропущенную букву.",
        "Послушай слово, а потом напиши его.",
        "Расставь буквы так, чтобы получилось слово.",
        "Какое слово рифмуется со словом",
        "Найди все слова с общим окончанием",
        "Найди слова, которые начинаются со звука",
        "Найди слова, которые заканчиваются на звук",
        "как в слове",
        "Послушай слоги и соедини их.",
        "Сколько слогов ты слышишь? Хлопни в ладоши на каждый слог.",
        "Обведи букву пальцем, ручкой или мышкой.",
        "Обведи букву",
        "как в слове",
        "А теперь попробуй строчную букву.",
        "Прочитай слово и нажми на подходящую картинку!",
        "Назови первый звук в слове",
        "Назови второй звук в слове",
        "Назови третий звук в слове",
        "Назови четвёртый звук в слове",
        "Назови пятый звук в слове",
        "Назови шестой звук в слове",
        "Назови седьмой звук в слове",
        "Назови восьмой звук в слове",
        "Назови девятый звук в слове",
        "Назови десятый звук в слове",
        "Назови одиннадцатый звук в слове",
        "Назови двенадцатый звук в слове",
        "Назови средний звук в слове",
        "Назови последний звук в слове",
        "Отличная работа!",
        "Здорово!",
        "Верно!",
        "Попробуй ещё раз. Слушай внимательно.",
        "Давай выучим этот звук.",
        "Твой выбор",
        "Послушай.",
        "как в слове",
        "Скажи вместе со мной.",
        "Твоя очередь.",
        "Теперь попробуй без подсказки.",
        "Прочитай предложение. Какое слово его завершает?",
        "Прочитай рассказ. Какое слово его завершает?",
        "Прочитай предложение. Подбери к нему картинки.",
      ]],
      // Hindi
      ["hi", "Hindi", [
        "इन आवाज़ों को मिलाओ!",
        "तुमने कौन सा शब्द सुना?",
        "शब्द की आवाज़ों को अलग-अलग बोलो।",
        "शब्द में तुम्हें कितनी आवाज़ें सुनाई देती हैं?",
        "शब्द बनाने के लिए हिस्सों को सही क्रम में रखो।",
        "छूटा हुआ अक्षर भरो।",
        "शब्द सुनो और फिर उसे लिखो।",
        "अक्षरों को सही क्रम में लगाकर शब्द बनाओ।",
        "किस शब्द की तुक इस शब्द से मिलती है",
        "इस अंत वाले सभी शब्द ढूँढ़ो",
        "इस आवाज़ से शुरू होने वाले शब्द ढूँढ़ो",
        "इस आवाज़ पर ख़त्म होने वाले शब्द ढूँढ़ो",
        "जैसे इस शब्द में",
        "शब्द के हिस्से सुनो और उन्हें जोड़ो।",
        "तुम्हें शब्द के कितने हिस्से सुनाई देते हैं? हर हिस्से पर एक ताली बजाओ।",
        "उँगली, पेन या माउस से अक्षर के ऊपर लिखो।",
        "इस अक्षर के ऊपर लिखो",
        "जैसे इस शब्द में",
        "अब छोटा अक्षर लिखकर देखो।",
        "शब्द पढ़ो और उसकी तस्वीर पर टैप करो!",
        "इस शब्द की पहली आवाज़ बताओ",
        "इस शब्द की दूसरी आवाज़ बताओ",
        "इस शब्द की तीसरी आवाज़ बताओ",
        "इस शब्द की चौथी आवाज़ बताओ",
        "इस शब्द की पाँचवीं आवाज़ बताओ",
        "इस शब्द की छठी आवाज़ बताओ",
        "इस शब्द की सातवीं आवाज़ बताओ",
        "इस शब्द की आठवीं आवाज़ बताओ",
        "इस शब्द की नौवीं आवाज़ बताओ",
        "इस शब्द की दसवीं आवाज़ बताओ",
        "इस शब्द की ग्यारहवीं आवाज़ बताओ",
        "इस शब्द की बारहवीं आवाज़ बताओ",
        "इस शब्द की बीच की आवाज़ बताओ",
        "इस शब्द की आख़िरी आवाज़ बताओ",
        "बहुत अच्छा किया!",
        "शाबाश!",
        "सही है!",
        "फिर से कोशिश करो। ध्यान से सुनो।",
        "चलो, यह आवाज़ सीखें।",
        "तुमने चुना",
        "सुनो।",
        "जैसे इस शब्द में",
        "मेरे साथ बोलो।",
        "अब तुम्हारी बारी है।",
        "अब ख़ुद करके दिखाओ।",
        "वाक्य पढ़ो। किस शब्द से यह पूरा होगा?",
        "कहानी पढ़ो। किस शब्द से यह पूरी होगी?",
        "वाक्य पढ़ो। उससे मेल खाने वाली तस्वीरें चुनो।",
      ]],
      // Bengali
      ["bn", "Bengali", [
        "এই ধ্বনিগুলো একসঙ্গে মেলাও!",
        "তুমি কোন শব্দটি শুনলে?",
        "শব্দটির ধ্বনিগুলো আলাদা করে বলো।",
        "শব্দটিতে কয়টি ধ্বনি শুনতে পাচ্ছ?",
        "অংশগুলো ঠিক ক্রমে সাজিয়ে শব্দটি বানাও।",
        "বাদ পড়া অক্ষরটি বসাও।",
        "শব্দটি শোনো, তারপর বানান করে লেখো।",
        "অক্ষরগুলো সাজিয়ে শব্দটি বানাও।",
        "কোন শব্দের শেষে এই শব্দের মতো মিল আছে",
        "এই একই শেষ অংশ আছে এমন সব শব্দ খুঁজে বের করো",
        "এই ধ্বনি দিয়ে শুরু হয় এমন শব্দ খোঁজো",
        "এই ধ্বনি দিয়ে শেষ হয় এমন শব্দ খোঁজো",
        "যেমন এই শব্দে",
        "শব্দের অংশগুলো শোনো আর একসঙ্গে মেলাও।",
        "কয়টি অংশ শুনতে পাচ্ছ? প্রতিটি অংশের জন্য একবার হাততালি দাও।",
        "আঙুল, কলম বা মাউস দিয়ে অক্ষরটির ওপর দাগ টানো।",
        "এই অক্ষরটির ওপর দাগ টানো",
        "যেমন এই শব্দে",
        "এবার ছোট হাতের অক্ষরটি লেখার চেষ্টা করো।",
        "শব্দটি পড়ো, তারপর তার ছবিতে চাপ দাও!",
        "এই শব্দের প্রথম ধ্বনিটি বলো",
        "এই শব্দের দ্বিতীয় ধ্বনিটি বলো",
        "এই শব্দের তৃতীয় ধ্বনিটি বলো",
        "এই শব্দের চতুর্থ ধ্বনিটি বলো",
        "এই শব্দের পঞ্চম ধ্বনিটি বলো",
        "এই শব্দের ষষ্ঠ ধ্বনিটি বলো",
        "এই শব্দের সপ্তম ধ্বনিটি বলো",
        "এই শব্দের অষ্টম ধ্বনিটি বলো",
        "এই শব্দের নবম ধ্বনিটি বলো",
        "এই শব্দের দশম ধ্বনিটি বলো",
        "এই শব্দের একাদশ ধ্বনিটি বলো",
        "এই শব্দের দ্বাদশ ধ্বনিটি বলো",
        "এই শব্দের মাঝের ধ্বনিটি বলো",
        "এই শব্দের শেষ ধ্বনিটি বলো",
        "খুব ভালো করেছ!",
        "চমৎকার!",
        "ঠিক হয়েছে!",
        "আবার চেষ্টা করো। মন দিয়ে শোনো।",
        "চলো, এই ধ্বনিটি শিখি।",
        "তুমি বেছে নিয়েছ",
        "শোনো।",
        "যেমন এই শব্দে",
        "আমার সঙ্গে বলো।",
        "এবার তোমার পালা।",
        "এবার নিজে করে দেখাও।",
        "বাক্যটি পড়ো। কোন শব্দ দিয়ে এটি সম্পূর্ণ হবে?",
        "গল্পটি পড়ো। কোন শব্দ দিয়ে এটি সম্পূর্ণ হবে?",
        "বাক্যটি পড়ো। তার সঙ্গে মেলে এমন ছবিগুলো বেছে নাও।",
      ]],
      // Urdu
      ["ur", "Urdu", [
        "ان آوازوں کو ملاؤ!",
        "تم نے کون سا لفظ سنا؟",
        "لفظ کی آوازیں الگ الگ بولو۔",
        "تمہیں لفظ میں کتنی آوازیں سنائی دیتی ہیں؟",
        "لفظ بنانے کے لیے حصوں کو صحیح ترتیب میں رکھو۔",
        "خالی جگہ میں چھوٹا ہوا حرف لکھو۔",
        "لفظ سنو، پھر اسے لکھو۔",
        "حروف کو صحیح ترتیب میں لگا کر لفظ بناؤ۔",
        "کس لفظ کی آخری آوازیں اس لفظ سے ملتی ہیں",
        "وہ سارے الفاظ ڈھونڈو جن کا آخری حصہ یہ ہے",
        "وہ الفاظ ڈھونڈو جو اس آواز سے شروع ہوتے ہیں",
        "وہ الفاظ ڈھونڈو جو اس آواز پر ختم ہوتے ہیں",
        "جیسے اس لفظ میں",
        "لفظ کے حصے سنو اور انہیں ملاؤ۔",
        "کتنے حصے سنائی دیتے ہیں؟ ہر حصے پر ایک تالی بجاؤ۔",
        "انگلی، قلم یا ماؤس سے حرف کی لکیروں پر چلو۔",
        "اس حرف کی لکیروں پر چلو",
        "جیسے اس لفظ میں",
        "اب چھوٹا حرف لکھ کر دیکھو۔",
        "لفظ پڑھو، پھر اس کی تصویر پر انگلی لگاؤ!",
        "اس لفظ کی پہلی آواز بتاؤ",
        "اس لفظ کی دوسری آواز بتاؤ",
        "اس لفظ کی تیسری آواز بتاؤ",
        "اس لفظ کی چوتھی آواز بتاؤ",
        "اس لفظ کی پانچویں آواز بتاؤ",
        "اس لفظ کی چھٹی آواز بتاؤ",
        "اس لفظ کی ساتویں آواز بتاؤ",
        "اس لفظ کی آٹھویں آواز بتاؤ",
        "اس لفظ کی نویں آواز بتاؤ",
        "اس لفظ کی دسویں آواز بتاؤ",
        "اس لفظ کی گیارہویں آواز بتاؤ",
        "اس لفظ کی بارہویں آواز بتاؤ",
        "اس لفظ کی درمیانی آواز بتاؤ",
        "اس لفظ کی آخری آواز بتاؤ",
        "بہت اچھا کام کیا!",
        "شاباش!",
        "بالکل درست!",
        "دوبارہ کوشش کرو۔ غور سے سنو۔",
        "آؤ یہ آواز سیکھیں۔",
        "تم نے چنا",
        "سنو۔",
        "جیسے اس لفظ میں",
        "میرے ساتھ بولو۔",
        "اب تمہاری باری ہے۔",
        "اب خود کر کے دکھاؤ۔",
        "جملہ پڑھو۔ کس لفظ سے یہ پورا ہو گا؟",
        "کہانی پڑھو۔ کس لفظ سے یہ پوری ہو گی؟",
        "جملہ پڑھو۔ اس سے ملتی ہوئی تصویریں چنو۔",
      ]],
      // Nepali
      ["ne", "Nepali", [
        "यी आवाजहरू जोड!",
        "तिमीले कुन शब्द सुन्यौ?",
        "शब्दका आवाजहरू छुट्टाछुट्टै भन।",
        "शब्दमा कतिवटा आवाज सुन्छौ?",
        "शब्द बनाउन टुक्राहरू सही क्रममा मिलाऊ।",
        "छुटेको अक्षर लेख।",
        "शब्द सुन अनि त्यसलाई लेख।",
        "अक्षरहरू मिलाएर शब्द बनाऊ।",
        "कुन शब्दको अन्त्य यो शब्दसँग मिल्छ",
        "यसरी अन्त्य हुने सबै शब्द खोज",
        "यो आवाजबाट सुरु हुने शब्दहरू खोज",
        "यो आवाजमा टुङ्गिने शब्दहरू खोज",
        "जस्तै यो शब्दमा",
        "शब्दका टुक्राहरू सुन अनि जोड।",
        "कतिवटा टुक्रा सुन्यौ? हरेक टुक्रामा एक पटक ताली बजाऊ।",
        "औँला, कलम वा माउसले अक्षरमाथि कोर।",
        "यो अक्षरमाथि कोर",
        "जस्तै यो शब्दमा",
        "अब सानो अक्षर लेखेर हेर।",
        "शब्द पढ अनि त्यसको चित्रमा थिच!",
        "यो शब्दको पहिलो आवाज भन",
        "यो शब्दको दोस्रो आवाज भन",
        "यो शब्दको तेस्रो आवाज भन",
        "यो शब्दको चौथो आवाज भन",
        "यो शब्दको पाँचौँ आवाज भन",
        "यो शब्दको छैटौँ आवाज भन",
        "यो शब्दको सातौँ आवाज भन",
        "यो शब्दको आठौँ आवाज भन",
        "यो शब्दको नवौँ आवाज भन",
        "यो शब्दको दसौँ आवाज भन",
        "यो शब्दको एघारौँ आवाज भन",
        "यो शब्दको बाह्रौँ आवाज भन",
        "यो शब्दको बीचको आवाज भन",
        "यो शब्दको अन्तिम आवाज भन",
        "धेरै राम्रो गर्‍यौ!",
        "स्याबास!",
        "ठीक छ!",
        "फेरि प्रयास गर। ध्यान दिएर सुन।",
        "आऊ, यो आवाज सिकौँ।",
        "तिमीले रोजेको हो",
        "सुन।",
        "जस्तै यो शब्दमा",
        "मसँगै भन।",
        "अब तिम्रो पालो।",
        "अब आफैँ गरेर देखाऊ।",
        "वाक्य पढ। कुन शब्दले वाक्य पूरा हुन्छ?",
        "कथा पढ। कुन शब्दले कथा पूरा हुन्छ?",
        "वाक्य पढ। त्यससँग मिल्ने चित्रहरू छान।",
      ]],
      // Korean
      ["ko", "Korean", [
        "이 소리들을 이어 보세요!",
        "어떤 단어가 들렸나요?",
        "단어를 소리 하나하나로 나누어 말해 보세요.",
        "단어에서 소리가 몇 개 들리나요?",
        "순서대로 조각을 놓아 단어를 만들어 보세요.",
        "빠진 글자를 넣어 보세요.",
        "단어를 듣고 철자에 맞게 써 보세요.",
        "뒤섞인 글자를 순서대로 놓아 단어를 만들어 보세요.",
        "다음 단어와 끝소리가 비슷한 단어를 골라 보세요",
        "다음과 같이 끝나는 단어를 모두 찾아보세요",
        "다음 소리로 시작하는 단어를 찾아보세요",
        "다음 소리로 끝나는 단어를 찾아보세요",
        "예를 들면",
        "단어의 각 음절을 듣고 이어 보세요.",
        "음절이 몇 개 들리나요? 한 음절마다 손뼉을 한 번씩 쳐 보세요.",
        "손가락이나 펜, 마우스로 글자를 따라 써 보세요.",
        "다음 글자를 따라 써 보세요",
        "예를 들면",
        "이제 소문자를 써 보세요.",
        "단어를 읽고 알맞은 그림을 눌러 보세요!",
        "다음 단어에서 첫 번째 소리를 찾아보세요",
        "다음 단어에서 두 번째 소리를 찾아보세요",
        "다음 단어에서 세 번째 소리를 찾아보세요",
        "다음 단어에서 네 번째 소리를 찾아보세요",
        "다음 단어에서 다섯 번째 소리를 찾아보세요",
        "다음 단어에서 여섯 번째 소리를 찾아보세요",
        "다음 단어에서 일곱 번째 소리를 찾아보세요",
        "다음 단어에서 여덟 번째 소리를 찾아보세요",
        "다음 단어에서 아홉 번째 소리를 찾아보세요",
        "다음 단어에서 열 번째 소리를 찾아보세요",
        "다음 단어에서 열한 번째 소리를 찾아보세요",
        "다음 단어에서 열두 번째 소리를 찾아보세요",
        "다음 단어에서 가운데 소리를 찾아보세요",
        "다음 단어에서 마지막 소리를 찾아보세요",
        "아주 잘했어요!",
        "멋져요!",
        "맞았어요!",
        "다시 해 보세요. 잘 들어 보세요.",
        "이 소리를 배워 봐요.",
        "고른 소리는",
        "들어 보세요.",
        "예를 들면",
        "저와 함께 말해 보세요.",
        "이제 여러분 차례예요.",
        "이제 혼자 해 보세요.",
        "문장을 읽어 보세요. 어떤 단어를 넣으면 문장이 완성될까요?",
        "이야기를 읽어 보세요. 어떤 단어를 넣으면 이야기가 완성될까요?",
        "문장을 읽고 알맞은 그림들을 골라 보세요.",
      ]],
      // Tagalog
      ["tl", "Tagalog", [
        "Pagsamahin ang mga tunog na ito!",
        "Anong salita ang narinig mo?",
        "Sabihin nang isa-isa ang mga tunog ng salita.",
        "Ilang tunog ang naririnig mo sa salita?",
        "Ayusin ang mga bahagi para mabuo ang salita.",
        "Ilagay ang nawawalang titik.",
        "Pakinggan ang salita, saka baybayin ito.",
        "Ayusin ang mga titik para mabuo ang salita.",
        "Aling salita ang katugma ng",
        "Hanapin ang lahat ng salitang nagtatapos sa",
        "Hanapin ang mga salitang nagsisimula sa tunog na",
        "Hanapin ang mga salitang nagtatapos sa tunog na",
        "gaya ng sa",
        "Pakinggan ang mga pantig at pagsamahin ang mga ito.",
        "Ilang pantig ang naririnig mo? Pumalakpak nang isang beses sa bawat pantig.",
        "Sundan ang hugis ng titik gamit ang daliri, panulat o mouse.",
        "Sundan ang hugis ng titik na",
        "gaya ng sa",
        "Subukan naman ang maliit na titik.",
        "Basahin ang salita at pindutin ang larawan nito!",
        "Ano ang unang tunog sa",
        "Ano ang ikalawang tunog sa",
        "Ano ang ikatlong tunog sa",
        "Ano ang ikaapat na tunog sa",
        "Ano ang ikalimang tunog sa",
        "Ano ang ikaanim na tunog sa",
        "Ano ang ikapitong tunog sa",
        "Ano ang ikawalong tunog sa",
        "Ano ang ikasiyam na tunog sa",
        "Ano ang ikasampung tunog sa",
        "Ano ang ikalabing-isang tunog sa",
        "Ano ang ikalabindalawang tunog sa",
        "Ano ang gitnang tunog sa",
        "Ano ang huling tunog sa",
        "Ang galing ng ginawa mo!",
        "Mahusay!",
        "Tama!",
        "Subukan ulit. Makinig nang mabuti.",
        "Pag-aralan natin ang tunog na ito.",
        "Ang pinili mo ay",
        "Makinig.",
        "gaya ng sa",
        "Sabihin mo kasabay ko.",
        "Ikaw naman.",
        "Ngayon, subukan mo nang mag-isa.",
        "Basahin ang pangungusap. Anong salita ang bubuo rito?",
        "Basahin ang kuwento. Anong salita ang bubuo rito?",
        "Basahin ang pangungusap. Piliin ang mga larawang tumutugma rito.",
      ]],
    ];
    return scripts.flatMap(([lang, voiceHint, rows]) => {
      if (rows.length !== prompts.length) throw new Error("Incomplete script for " + lang);
      return prompts.map(([id, group, activity, section, english, suffix, defaultNote, joins], index) => {
        const row = rows[index];
        const [text, note] = Array.isArray(row) ? row : [row, defaultNote];
        const key = id.replace(":", "_" + lang + ":");
        return { key, lang, group, activity, category: section + "_" + lang, english, text, hint: voiceHint + suffix, note, joins };
      });
    });
  })(),
];

// --- PCM16 -> WAV helpers ---
const base64ToArrayBuffer = (base64) => {
  const binary = window.atob(base64);
  const len = binary.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) bytes[i] = binary.charCodeAt(i);
  return bytes.buffer;
};

const writeString = (view, offset, str) => {
  for (let i = 0; i < str.length; i++) view.setUint8(offset + i, str.charCodeAt(i));
};

const pcmToWav = (pcmData, sampleRate = 24000) => {
  const dataSize = pcmData.byteLength;
  const buffer = new ArrayBuffer(44 + dataSize);
  const view = new DataView(buffer);
  writeString(view, 0, 'RIFF');
  view.setUint32(4, 36 + dataSize, true);
  writeString(view, 8, 'WAVE');
  writeString(view, 12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeString(view, 36, 'data');
  view.setUint32(40, dataSize, true);
  new Uint8Array(buffer, 44).set(new Uint8Array(pcmData));
  return buffer;
};

const durationSecondsOfBase64 = (base64, sampleRate = 24000) => {
  if (!base64) return 0;
  const pad = base64.endsWith('==') ? 2 : base64.endsWith('=') ? 1 : 0;
  const byteLen = Math.max(0, Math.floor((base64.length * 3) / 4) - pad);
  return byteLen / 2 / (sampleRate || 24000);
};

// --- IndexedDB persistence (raw PCM16 clips, one entry per language ~6.5 MB, safely past 5 MB localStorage cap) ---
const DB_NAME = 'alloflow_more_langs_tts_studio_v1';
const STORE_NAME = 'state';

const openStudioDb = () => new Promise((resolve, reject) => {
  if (typeof indexedDB === 'undefined') return reject(new Error('No IndexedDB'));
  const req = indexedDB.open(DB_NAME, 1);
  req.onupgradeneeded = () => {
    const db = req.result;
    if (!db.objectStoreNames.contains(STORE_NAME)) db.createObjectStore(STORE_NAME);
  };
  req.onsuccess = () => resolve(req.result);
  req.onerror = () => reject(req.error);
});

const idbGet = async (key) => {
  try {
    const db = await openStudioDb();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).get(key);
      req.onsuccess = () => resolve(req.result ?? null);
      req.onerror = () => reject(req.error);
    });
  } catch {
    return null;
  }
};

const idbSet = async (key, val) => {
  try {
    const db = await openStudioDb();
    await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).put(val, key);
      tx.oncomplete = () => resolve();
      tx.onabort = () => reject(tx.error);
      tx.onerror = () => reject(tx.error);
    });
    return true;
  } catch {
    return false;
  }
};

export default function App() {
  // Gemini Canvas auto-injects the key when apiKey is empty.
  const defaultCanvasApiKey = '';
  const [manualApiKey, setManualApiKey] = useState('');
  const [showApiKeyBox, setShowApiKeyBox] = useState(false);

  const [lines, setLines] = useState(INITIAL_LINES);
  const [recordings, setResults] = useState({}); // { [key]: { base64, sampleRate, status, error, voice, durationSec, review: '' | 'approved' | 'redo' } }
  const [voice, setVoice] = useState('Aoede');
  const [delayMs, setDelayMs] = useState(2200);
  const [activeGroup, setActiveGroup] = useState('all');
  const [activeLang, setActiveLang] = useState('uk');
  const [statusFilter, setStatusFilter] = useState('all'); // 'all' | 'pending' | 'done' | 'flagged' | 'joins'
  const [editingKey, setEditingKey] = useState(null);
  const [playingKey, setPlayingKey] = useState(null);
  const [generatingKey, setGeneratingKey] = useState(null);
  const [notice, setNotice] = useState('');

  const [batch, setBatch] = useState({ running: false, paused: false, current: 0, total: 0, label: '' });
  const abortRef = useRef(false);
  const pauseRef = useRef(false);
  const audioElRef = useRef(null);
  const audioUrlRef = useRef(null);
  const fileInputRef = useRef(null);
  const hydratedRef = useRef(false);
  const [ready, setReady] = useState(false);
  const [saveFailed, setSaveFailed] = useState(false);
  const [skipCode, setSkipCode] = useState('');
  const savedSigRef = useRef({});
  // Keep earlier takes in storage, but never export them under a changed script.
  const results = useMemo(() => {
    const current = {};
    for (const line of lines) {
      const clip = recordings[line.key];
      if (clip && (clip.status !== 'success' || clip.recordedText === line.text)) current[line.key] = clip;
    }
    return current;
  }, [lines, recordings]);
  const langLines = useMemo(() => lines.filter(item => item.lang === activeLang), [lines, activeLang]);
  const activeLangInfo = langOf(activeLang);

  // Hydrate saved clips (stored per language) and any edited line text from IndexedDB
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const savedResults = {};
      for (const l of LANGS) {
        const part = await idbGet('results_' + l.code);
        if (part && typeof part === 'object') Object.assign(savedResults, part);
      }
      const savedLang = await idbGet('activeLang');
      const savedLines = await idbGet('lines');
      const savedVoice = await idbGet('voice');
      if (cancelled) return;
      // Previous editions stored 384 rows. Restore editable fields by stable key.
      const edits = new Map((Array.isArray(savedLines) ? savedLines : []).filter(Boolean).map(row => [row.key, row]));
      const merged = INITIAL_LINES.map(line => {
        const edit = edits.get(line.key);
        if (!edit) return line;
        return { ...line,
          text: typeof edit.text === 'string' ? edit.text : line.text,
          hint: typeof edit.hint === 'string' ? edit.hint : line.hint,
        };
      });
      setLines(merged);
      for (const line of merged) {
        const clip = savedResults[line.key];
        if (clip?.status === 'success' && clip.recordedText == null) clip.recordedText = line.text;
      }
      if (savedResults && typeof savedResults === 'object') {
        setResults(savedResults);
        const ready = Object.values(savedResults).filter(r => r?.status === 'success').length;
        if (ready > 0) setNotice(`Restored ${ready} saved clip${ready === 1 ? '' : 's'} from browser storage.`);
      }
      if (typeof savedVoice === 'string' && savedVoice) setVoice(savedVoice);
      if (typeof savedLang === 'string' && LANGS.some(l => l.code === savedLang)) setActiveLang(savedLang);
      hydratedRef.current = true;
      setReady(true);
    })();
    return () => {
      cancelled = true;
      if (audioElRef.current) { try { audioElRef.current.pause(); } catch {} }
      if (audioUrlRef.current) { try { URL.revokeObjectURL(audioUrlRef.current); } catch {} }
    };
  }, []);

  useEffect(() => {
    if (!hydratedRef.current) return;
    // Write only the languages whose clips changed (all of them together would be tens of MB per write).
    LANGS.forEach(l => {
      const mark = `_${l.code}:`;
      const part = {};
      let sig = '';
      Object.keys(recordings).forEach(k => {
        if (!k.includes(mark)) return;
        const r = recordings[k];
        part[k] = r;
        sig += `${k}|${r?.status}|${r?.review}|${r?.generatedAt}|${(r?.base64 || '').length};`;
      });
      if (savedSigRef.current[l.code] === sig) return;
      savedSigRef.current[l.code] = sig;
      const write = idbSet('results_' + l.code, part);
      write.then(ok => { if (!ok) setSaveFailed(true); });
    });
  }, [recordings]);

  useEffect(() => {
    if (!hydratedRef.current) return;
    idbSet('activeLang', activeLang);
  }, [activeLang]);

  useEffect(() => {
    if (!hydratedRef.current) return;
    idbSet('lines', lines);
  }, [lines]);

  useEffect(() => {
    if (!hydratedRef.current) return;
    idbSet('voice', voice);
  }, [voice]);

  const effectiveApiKey = manualApiKey.trim() || defaultCanvasApiKey;

  const buildPromptsForLine = (item) => {
    const extraHint = item.hint ? ` Style note: ${item.hint}.` : '';
    const joinRule = item.joins
      ? ' This is a lead-in phrase that stops before another word — stop immediately after the final word inside the quotes and do NOT invent or add any word after it.'
      : '';
    const lang = langOf(item.lang).speak;
    return [
      `Speak in ${lang} as a warm, clear elementary reading teacher speaking to a child aged 5 to 9. Say ONLY the exact text inside the quotes, once, with no extra words before or after, and no English.${joinRule}${extraHint} Text: "${item.text}"`,
      `In ${lang}, read ONLY this exact phrase warmly and clearly for a young child, once, adding nothing before or after.${joinRule}${extraHint} "${item.text}"`,
      `Read this exact ${lang} phrase aloud once, slowly and warmly, and say nothing else: "${item.text}"`,
    ];
  };

  const requestGeminiTts = async (prompt, voiceName) => {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-tts:generateContent?key=${effectiveApiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          safetySettings: [
            { category: 'HARM_CATEGORY_HARASSMENT', threshold: 'BLOCK_NONE' },
            { category: 'HARM_CATEGORY_HATE_SPEECH', threshold: 'BLOCK_NONE' },
            { category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT', threshold: 'BLOCK_NONE' },
            { category: 'HARM_CATEGORY_DANGEROUS_CONTENT', threshold: 'BLOCK_NONE' },
            { category: 'HARM_CATEGORY_CIVIC_INTEGRITY', threshold: 'BLOCK_NONE' },
          ],
          generationConfig: {
            responseModalities: ['AUDIO'],
            speechConfig: {
              voiceConfig: {
                prebuiltVoiceConfig: { voiceName },
              },
            },
          },
        }),
      }
    );

    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`HTTP ${response.status}: ${errText.slice(0, 180)}`);
    }
    const payload = await response.json();
    if (payload.candidates?.[0]?.finishReason === 'SAFETY') throw new Error('SAFETY_BLOCK');
    const inline = payload.candidates?.[0]?.content?.parts?.[0]?.inlineData;
    if (!inline?.data) throw new Error('EMPTY_AUDIO_RESPONSE');

    let rate = 24000;
    const match = String(inline.mimeType || '').match(/rate=(\d+)/);
    if (match) rate = parseInt(match[1], 10) || 24000;
    return { base64: inline.data, sampleRate: rate };
  };

  const generateOne = async (item) => {
    setGeneratingKey(item.key);
    const prompts = buildPromptsForLine(item);
    let lastError = 'Unknown error';
    for (let i = 0; i < prompts.length; i++) {
      try {
        const { base64, sampleRate } = await requestGeminiTts(prompts[i], voice);
        const durationSec = durationSecondsOfBase64(base64, sampleRate);
        const next = {
          base64,
          sampleRate,
          durationSec,
          voice,
          status: 'success',
          error: '',
          review: '',
          recordedText: item.text,
          generatedAt: new Date().toISOString(),
        };
        setResults(prev => ({ ...prev, [item.key]: next }));
        setGeneratingKey(null);
        return next;
      } catch (err) {
        lastError = err?.message || String(err);
        if (/^HTTP (401|403|429):/.test(lastError) || abortRef.current) break;
        if (i < prompts.length - 1) await new Promise(r => setTimeout(r, 700));
        if (abortRef.current) break;
      }
    }
    const failed = { status: 'failed', error: lastError, voice, base64: null, sampleRate: 24000, durationSec: 0, review: '' };
    setResults(prev => ({ ...prev, [item.key]: failed }));
    setGeneratingKey(null);
    return failed;
  };

  const runQueue = async (targetItems, label) => {
    if (!ready || !targetItems.length || batch.running || generatingKey) return;
    setEditingKey(null);
    let failures = 0, consecutive = 0, reason = '';
    abortRef.current = false;
    pauseRef.current = false;
    setNotice('');
    setBatch({ running: true, paused: false, current: 0, total: targetItems.length, label });

    for (let i = 0; i < targetItems.length; i++) {
      if (abortRef.current) break;
      while (pauseRef.current && !abortRef.current) {
        await new Promise(r => setTimeout(r, 350));
      }
      if (abortRef.current) break;

      const item = targetItems[i];
      setBatch(prev => ({ ...prev, language: langOf(item.lang).name }));
      const clip = await generateOne(item);
      setBatch(prev => ({ ...prev, current: i + 1 }));
      if (clip.status === 'failed') {
        failures++;
        consecutive++;
        if (/^HTTP (401|403|429):/.test(clip.error) || consecutive >= 3) {
          reason = clip.error.startsWith('HTTP 429') ? 'Rate or quota limit reached' :
            /^HTTP (401|403):/.test(clip.error) ? 'Check Gemini access' : 'Three clips failed in a row';
          break;
        }
      } else consecutive = 0;

      if (i < targetItems.length - 1 && !abortRef.current) {
        await new Promise(r => setTimeout(r, delayMs));
      }
    }

    setBatch(prev => ({ ...prev, running: false, paused: false }));
    const stopped = reason || abortRef.current;
    abortRef.current = false;
    setNotice(`${reason || (stopped ? 'Stopped' : 'Finished')} · ${label} · ${failures} failed.${stopped || failures ? ' Run again to retry missing clips.' : ''}`);
  };

  const stopPlayback = () => {
    if (audioElRef.current) {
      try { audioElRef.current.pause(); } catch {}
      audioElRef.current = null;
    }
    if (audioUrlRef.current) {
      try { URL.revokeObjectURL(audioUrlRef.current); } catch {}
      audioUrlRef.current = null;
    }
    setPlayingKey(null);
  };

  const playClip = (key) => {
    if (playingKey === key) {
      stopPlayback();
      return;
    }
    const res = results[key];
    if (!res?.base64) return;
    stopPlayback();
    const wavBuf = pcmToWav(base64ToArrayBuffer(res.base64), res.sampleRate || 24000);
    const url = URL.createObjectURL(new Blob([wavBuf], { type: 'audio/wav' }));
    audioUrlRef.current = url;
    const audio = new Audio(url);
    audioElRef.current = audio;
    setPlayingKey(key);
    audio.onended = () => stopPlayback();
    audio.onerror = () => stopPlayback();
    audio.play().catch(() => stopPlayback());
  };

  const downloadWav = (item) => {
    const res = results[item.key];
    if (!res?.base64) return;
    const wavBuf = pcmToWav(base64ToArrayBuffer(res.base64), res.sampleRate || 24000);
    const url = URL.createObjectURL(new Blob([wavBuf], { type: 'audio/wav' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `${item.key.replace(/[^a-z0-9_-]+/gi, '_')}.wav`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const exportIngestJson = () => {
    const out = {};
    langLines.forEach(item => {
      const res = results[item.key];
      if (res?.status === 'success' && res.base64) {
        out[item.key] = {
          base64: res.base64,
          sampleRate: res.sampleRate || 24000,
          text: item.text,
          english: item.english,
          category: item.category,
          hint: item.hint || '',
          voice: res.voice || voice,
          mode: `${item.lang}_directions`,
          ...(res.review ? { review: res.review } : {}),
        };
      }
    });
    const count = Object.keys(out).length;
    if (!count) {
      setNotice('Generate at least one clip before exporting JSON.');
      return;
    }
    const blob = new Blob([JSON.stringify(out, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `alloflow_${activeLang}_directions_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setNotice(`Exported ${count} ${activeLangInfo.name} clip${count === 1 ? '' : 's'} (import with --lang=${activeLang}).`);
  };

  const exportEditedScript = () => {
    const payload = langLines.map(({ key, category, text, hint, english, activity, note, joins }) => ({
      key, category, text, hint, english, activity, note, joins,
      review: results[key]?.review || '',
    }));
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `packets-word-sounds-directions-${activeLang}-reviewed_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setNotice(`Exported edited ${activeLangInfo.name} script + review marks.`);
  };

  const handleImportJson = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text());
      const src = parsed?.audio && typeof parsed.audio === 'object' ? parsed.audio : parsed;
      let imported = 0;
      const nextResults = {};
      const allowed = new Map(langLines.map(line => [line.key, line]));
      const textUpdates = {};
      Object.entries(src || {}).forEach(([k, v]) => {
        if (!allowed.has(k) || !v || typeof v.base64 !== 'string' || !v.base64) return;
        const rate = Number(v.sampleRate) || 24000;
        nextResults[k] = {
          base64: v.base64,
          recordedText: typeof v.text === 'string' && v.text.trim() ? v.text.trim() : allowed.get(k).text,
          generatedAt: new Date().toISOString(),
          sampleRate: rate,
          durationSec: durationSecondsOfBase64(v.base64, rate),
          voice: v.voice || voice,
          status: 'success',
          error: '',
          review: v.review || '',
        };
        if (typeof v.text === 'string' && v.text.trim()) textUpdates[k] = v.text.trim();
        imported++;
      });
      setResults(prev => ({ ...prev, ...nextResults }));
      if (Object.keys(textUpdates).length) {
        setLines(prev => prev.map(item => (textUpdates[item.key] ? { ...item, text: textUpdates[item.key] } : item)));
      }
      setNotice(`Imported ${imported} clip${imported === 1 ? '' : 's'} from ${file.name}.`);
    } catch (err) {
      setNotice(`Could not import JSON: ${err.message}`);
    } finally {
      e.target.value = '';
    }
  };

  const updateLineField = (key, field, value) => {
    setLines(prev => prev.map(item => (item.key === key ? { ...item, [field]: value } : item)));
  };

  const setReviewStatus = (key, review) => {
    setResults(prev => ({
      ...prev,
      [key]: prev[key] ? { ...prev[key], review: prev[key].review === review ? '' : review } : prev[key],
    }));
  };

  const counts = useMemo(() => {
    let done = 0, failed = 0, approved = 0, redo = 0;
    langLines.forEach(item => {
      const r = results[item.key];
      if (r?.status === 'success') done++;
      if (r?.status === 'failed') failed++;
      if (r?.review === 'approved') approved++;
      if (r?.review === 'redo') redo++;
    });
    return { total: langLines.length, done, remaining: langLines.length - done, failed, approved, redo };
  }, [langLines, results]);

  const visibleLines = useMemo(() => langLines.filter(item => {
    if (activeGroup !== 'all' && item.group !== activeGroup) return false;
    const r = results[item.key];
    if (statusFilter === 'pending') return r?.status !== 'success';
    if (statusFilter === 'done') return r?.status === 'success';
    if (statusFilter === 'flagged') return r?.status === 'failed' || r?.review === 'redo';
    if (statusFilter === 'joins') return item.joins;
    return true;
  }), [langLines, results, activeGroup, statusFilter]);

  const remainingLines = langLines.filter(item => results[item.key]?.status !== 'success');
  const missing = [...LANGS.slice(8), ...LANGS.slice(0, 8)]
    .filter(l => l.code !== skipCode)
    .flatMap(l => lines.filter(item => item.lang === l.code && results[item.key]?.status !== 'success'));
  const newMissing = missing.filter(item => LANGS.slice(8).some(l => l.code === item.lang));
  const flaggedLines = langLines.filter(item => results[item.key]?.status === 'failed' || results[item.key]?.review === 'redo');
  const sampleLines = langLines.filter(item => sampleKeysFor(activeLang).includes(item.key));
  const doneIn = (code) => lines.filter(item => item.lang === code && results[item.key]?.status === 'success').length;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 pb-16">
      {/* Top Bar */}
      <header className="sticky top-0 z-40 bg-slate-900 text-white border-b border-slate-800 shadow-md">
        <div className="max-w-6xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="bg-emerald-600 p-2 rounded-xl">
              <Volume2 className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-base sm:text-lg font-bold tracking-tight flex items-center gap-2">
                <span>Word Sounds · {LANGS.length} languages</span>
                <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  {activeLangInfo.name}: 48 lines
                </span>
              </h1>
              <p className="text-xs text-slate-400">
                Gemini 2.5 Flash TTS • 24 kHz PCM16 export for <code className="text-slate-300">ingest_gemini_audio_export.cjs</code>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1.5 bg-slate-800 border border-slate-700 rounded-lg px-2.5 py-1.5">
              <Globe className="w-4 h-4 text-emerald-400" />
              <select
                value={voice}
                onChange={(e) => setVoice(e.target.value)}
                disabled={batch.running}
                className="bg-transparent text-xs font-semibold text-white outline-none cursor-pointer"
                aria-label="Voice"
              >
                {VOICES.map(v => (
                  <option key={v.id} value={v.id} className="bg-slate-900 text-white">{v.label}</option>
                ))}
              </select>
            </div>
            <button
              type="button"
              onClick={() => setShowApiKeyBox(v => !v)}
              className="text-xs px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300"
            >
              {manualApiKey ? 'Custom Key Set' : 'API Key (optional)'}
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 pt-5 space-y-4">
        {showApiKeyBox && (
          <div className="bg-white border border-slate-200 rounded-xl p-3 flex flex-wrap items-center gap-3 shadow-sm">
            <Info className="w-4 h-4 text-indigo-500 shrink-0" />
            <span className="text-xs text-slate-600">
              Leave blank in Gemini Canvas (Canvas supplies auth automatically). Only paste a Gemini API key if running outside Canvas:
            </span>
            <input
              type="password"
              value={manualApiKey}
              onChange={(e) => setManualApiKey(e.target.value)}
              placeholder="AIza... (optional outside Canvas)"
              className="flex-1 min-w-[220px] px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg font-mono"
            />
          </div>
        )}

        {/* Controls & Progress Card */}
        <section aria-label="Batch recording" className="bg-indigo-50 border border-indigo-200 rounded-2xl p-4 space-y-3">
          <h2 className="font-bold text-lg">Record across languages</h2>
          <p>Only missing or failed lines are queued, one at a time. Keep this tab open. Each line uses Gemini quota and retries can use more.</p>
          <label className="flex items-center gap-2">
            <input type="checkbox" disabled={batch.running} checked={!!skipCode}
              onChange={e => setSkipCode(e.target.checked ? activeLang : '')} />
            Skip {langOf(skipCode || activeLang).name} in both batches
          </label>
          <div className="flex flex-wrap gap-2">
            {[[newMissing, 'New languages'], [missing, 'All languages']].map(([items, label]) => (
              <button key={label} type="button" disabled={!ready || batch.running || !!generatingKey || !items.length}
                onClick={() => runQueue(items, label)}
                className="rounded-xl bg-indigo-700 text-white px-4 py-3 font-bold disabled:opacity-50">
                Generate missing · {label} ({ready ? items.length : 'Loading…'})
              </button>
            ))}
          </div>
          {saveFailed && <p role="alert" className="font-bold text-rose-800">Browser storage failed. Export each language before closing or reloading.</p>}
        </section>
        <section className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={!ready || batch.running || !!generatingKey}
                onClick={() => runQueue(sampleLines, '5 Sample Lines')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white disabled:opacity-50 shadow-sm"
              >
                <Zap className="w-4 h-4" />
                Try 5 Sample Lines
              </button>

              <button
                type="button"
                disabled={!ready || batch.running || !!generatingKey || remainingLines.length === 0}
                onClick={() => runQueue(remainingLines, `All Remaining (${remainingLines.length})`)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white disabled:opacity-50 shadow-sm"
              >
                <Play className="w-4 h-4" />
                Generate Remaining ({remainingLines.length})
              </button>

              {flaggedLines.length > 0 && (
                <button
                  type="button"
                  disabled={batch.running}
                  onClick={() => runQueue(flaggedLines, `Redo Flagged / Failed (${flaggedLines.length})`)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-amber-500 hover:bg-amber-600 text-white disabled:opacity-50"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  Redo Flagged ({flaggedLines.length})
                </button>
              )}

              {batch.running && (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      const nextPaused = !batch.paused;
                      pauseRef.current = nextPaused;
                      setBatch(prev => ({ ...prev, paused: nextPaused }));
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-slate-800 hover:bg-slate-700 text-white"
                  >
                    {batch.paused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
                    {batch.paused ? 'Resume' : 'Pause'}
                  </button>
                  <button
                    type="button"
                    onClick={() => { abortRef.current = true; pauseRef.current = false; }}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-rose-600 hover:bg-rose-700 text-white"
                  >
                    <Square className="w-3.5 h-3.5" />
                    Stop
                  </button>
                </>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <label className="flex items-center gap-1.5 text-xs text-slate-600 bg-slate-100 px-2.5 py-1.5 rounded-lg">
                <span>Delay:</span>
                <input
                  type="number"
                  min={1000}
                  max={10000}
                  step={200}
                  value={delayMs}
                  disabled={batch.running}
                  onChange={(e) => setDelayMs(Math.max(1000, parseInt(e.target.value, 10) || 2200))}
                  className="w-16 bg-white border border-slate-300 rounded px-1.5 py-0.5 text-xs font-mono"
                />
                <span>ms</span>
              </label>

              <button
                type="button"
                disabled={batch.running || counts.done === 0}
                onClick={exportIngestJson}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-slate-900 hover:bg-slate-800 text-white disabled:opacity-40"
              >
                <Download className="w-4 h-4" />
                Export {activeLangInfo.name} Audio JSON ({counts.done})
              </button>

              <button
                type="button"
                onClick={exportEditedScript}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-white hover:bg-slate-100 border border-slate-300 text-slate-700"
              >
                <ListChecks className="w-4 h-4" />
                Export Script
              </button>

              <input ref={fileInputRef} type="file" accept=".json" onChange={handleImportJson} className="hidden" />
              <button
                type="button"
                disabled={batch.running}
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-white hover:bg-slate-100 border border-slate-300 text-slate-700 disabled:opacity-40"
              >
                <UploadCloud className="w-4 h-4" />
                Import JSON
              </button>
            </div>
          </div>

          {/* Stats + progress bar */}
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex flex-wrap items-center gap-3">
                <span className="font-bold text-slate-800">{counts.done} / {counts.total} generated</span>
                <span className="text-emerald-700 font-semibold">{counts.approved} approved</span>
                {counts.redo > 0 && <span className="text-amber-700 font-semibold">{counts.redo} marked redo</span>}
                {counts.failed > 0 && <span className="text-rose-700 font-semibold">{counts.failed} failed</span>}
              </div>
              {batch.running && (
                <span className="text-indigo-700 font-semibold flex items-center gap-1.5">
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  {batch.paused ? 'Paused' : `Running ${batch.label}`} · {batch.language} · {batch.current} / {batch.total}
                </span>
              )}
              {!batch.running && notice && (
                <span className="text-slate-600 font-medium">{notice}</span>
              )}
            </div>
            <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-emerald-500 transition-all duration-300"
                style={{ width: `${Math.round((batch.running ? batch.current / batch.total : counts.done / counts.total) * 100)}%` }}
              />
            </div>
          </div>

          <p className="text-sm text-slate-600">Editing a line excludes its old audio from export until you record it again or restore the original wording.</p>
          {/* Quick tip about Joins lines */}
          <div className="text-xs text-slate-600 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2 flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <span>
              <strong>Test the voice first.</strong> Click <strong>Try 5 Sample Lines</strong> first for the language picked above, to check that Aoede speaks it at all and that <strong>Joins</strong> lines stop cleanly without adding a word at the end. If the voice does not sound like that language, skip it and go to the next one. You can record several languages together. Select each language to review and export its own file. These lines are AI-drafted and await speakers' review. If you edit a line here, make the same change in the file (INITIAL_LINES) before importing, or the import leaves that clip out.
            </span>
          </div>
        </section>

        {/* The picker controls individual recording, review and export. */}
        <section className="bg-white rounded-2xl border border-slate-200 shadow-sm p-3 flex flex-wrap items-center gap-1.5" aria-label="Language">
          <span className="text-xs font-bold text-slate-600 mr-1">Language:</span>
          {[LANGS.slice(8), LANGS.slice(0, 8)].map((group, i) => (
            <div key={i} className="flex flex-wrap items-center gap-2 w-full">
              <strong className="text-sm text-slate-700">{i === 0 ? "New scripts" : "Original scripts"}</strong>
              {group.map(l => (
            <button
              key={l.code}
              type="button"
              disabled={batch.running}
              aria-pressed={activeLang === l.code}
              onClick={() => { setActiveLang(l.code); setEditingKey(null); setStatusFilter('all'); setActiveGroup('all'); setNotice(''); }}
              className={`px-3 py-2 min-h-[44px] rounded-full text-base font-semibold border transition-colors disabled:opacity-50 ${
                activeLang === l.code
                  ? 'bg-emerald-600 text-white border-emerald-600'
                  : 'bg-white text-slate-700 border-slate-200 hover:border-slate-400'
              }`}
            >
              {l.name} <bdi lang={l.code} dir={l.dir}>{l.nativeName === l.name ? "" : l.nativeName}</bdi> ({doneIn(l.code)}/48)
            </button>
              ))}
            </div>
          ))}
        </section>

        {/* Group & Status Filters */}
        <section className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1.5">
            {GROUPS.map(g => (
              <button
                key={g.id}
                type="button"
                onClick={() => setActiveGroup(g.id)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors ${
                  activeGroup === g.id
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-white text-slate-700 border-slate-200 hover:border-slate-400'
                }`}
              >
                {g.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1 bg-white border border-slate-200 rounded-full p-0.5 text-xs">
            {[
              ['all', 'All'],
              ['pending', 'Pending'],
              ['done', 'Generated'],
              ['joins', 'Joins only'],
              ['flagged', 'Flagged'],
            ].map(([val, label]) => (
              <button
                key={val}
                type="button"
                onClick={() => setStatusFilter(val)}
                className={`px-2.5 py-1 rounded-full font-semibold ${
                  statusFilter === val ? 'bg-indigo-600 text-white' : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </section>

        {/* Lines Table / Cards */}
        <section className="space-y-2">
          {visibleLines.map((item) => {
            const res = results[item.key];
            const isBusy = generatingKey === item.key;
            const isPlaying = playingKey === item.key;
            const isEditing = editingKey === item.key;
            const wordCount = item.lang === 'zh' ? Math.ceil(item.text.replace(/[^\u4e00-\u9fff]/g, '').length / 2) : item.text.trim().split(/\s+/).filter(Boolean).length;
            const suspiciouslyLong = res?.status === 'success' && res.durationSec > Math.max(2.6, wordCount * 0.65 + 1.1);

            return (
              <div
                key={item.key}
                className={`bg-white rounded-xl border p-3.5 shadow-sm transition-all ${
                  res?.review === 'approved'
                    ? 'border-emerald-300 bg-emerald-50/30'
                    : res?.review === 'redo' || res?.status === 'failed'
                      ? 'border-amber-300 bg-amber-50/30'
                      : 'border-slate-200'
                }`}
              >
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                  {/* Text & Metadata */}
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <code className="text-[11px] px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 font-mono">
                        {item.key}
                      </code>
                      <span className="text-[11px] font-semibold text-slate-500">{item.activity}</span>
                      {item.joins && (
                        <span className="text-[10px] font-bold uppercase tracking-wide px-1.5 py-0.5 rounded bg-violet-100 text-violet-800 border border-violet-200">
                          Joins
                        </span>
                      )}
                      {sampleKeysFor(item.lang).includes(item.key) && (
                        <span className="text-[10px] font-bold uppercase tracking-wide px-1.5 py-0.5 rounded bg-indigo-100 text-indigo-800">
                          Sample 5
                        </span>
                      )}
                      {res?.status === 'success' && (
                        <span className={`text-[11px] font-mono px-1.5 py-0.5 rounded ${
                          suspiciouslyLong ? 'bg-amber-100 text-amber-900 font-bold' : 'bg-emerald-100 text-emerald-800'
                        }`}>
                          {res.durationSec.toFixed(2)}s • {res.voice || voice}
                          {suspiciouslyLong ? ' ⚠ long?' : ''}
                        </span>
                      )}
                    </div>

                    {isEditing ? (
                      <div className="space-y-1.5 pt-1">
                        <input
                          type="text"
                          value={item.text}
                          onChange={(e) => updateLineField(item.key, 'text', e.target.value)}
                          className="w-full px-2.5 py-1.5 text-lg leading-relaxed font-semibold border border-indigo-400 rounded-lg bg-white"
                          aria-label="Line text" lang={item.lang} dir={activeLangInfo.dir}
                        />
                        <input
                          type="text"
                          value={item.hint}
                          onChange={(e) => updateLineField(item.key, 'hint', e.target.value)}
                          className="w-full px-2.5 py-1 text-xs border border-slate-300 rounded-lg bg-white text-slate-700"
                          placeholder="Voice hint..."
                          aria-label="Voice hint"
                        />
                        <button
                          type="button"
                          onClick={() => setEditingKey(null)}
                          className="text-xs font-semibold text-indigo-700 hover:underline"
                        >
                          Done editing
                        </button>
                      </div>
                    ) : (
                      <div>
                        <p className="text-lg sm:text-xl leading-relaxed font-semibold text-slate-900 break-words" lang={item.lang} dir={activeLangInfo.dir}>{item.text}</p>
                        <p className="text-xs text-slate-500">
                          EN: {item.english}
                          {item.note ? <span className="text-slate-400"> • {item.note}</span> : null}
                        </p>
                      </div>
                    )}

                    {res?.status === 'failed' && (
                      <p className="text-xs text-rose-700 font-medium flex items-center gap-1">
                        <XCircle className="w-3.5 h-3.5 shrink-0" />
                        {res.error || 'Generation failed'}
                      </p>
                    )}
                  </div>

                  {/* Per-row Actions */}
                  <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                    {res?.status === 'success' && (
                      <button
                        type="button"
                        onClick={() => playClip(item.key)}
                        className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold border ${
                          isPlaying
                            ? 'bg-indigo-600 text-white border-indigo-600'
                            : 'bg-indigo-50 text-indigo-800 border-indigo-200 hover:bg-indigo-100'
                        }`}
                      >
                        {isPlaying ? <Square className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                        {isPlaying ? 'Stop' : 'Play'}
                      </button>
                    )}

                    <button
                      type="button"
                      disabled={!ready || batch.running || !!generatingKey || isBusy}
                      onClick={() => generateOne(item)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-white hover:bg-slate-100 border border-slate-300 text-slate-700 disabled:opacity-50"
                      title={res?.status === 'success' ? 'Regenerate clip' : 'Generate clip'}
                    >
                      {isBusy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <RefreshCw className="w-3.5 h-3.5" />}
                      {res?.status === 'success' ? 'Redo' : 'Generate'}
                    </button>

                    <button
                      type="button"
                      disabled={batch.running}
                      onClick={() => setEditingKey(isEditing ? null : item.key)}
                      className="px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-white hover:bg-slate-100 border border-slate-200 text-slate-600"
                    >
                      Edit
                    </button>

                    {res?.status === 'success' && (
                      <>
                        <button
                          type="button"
                          onClick={() => setReviewStatus(item.key, 'approved')}
                          className={`inline-flex items-center gap-1 px-2 py-1.5 rounded-lg text-xs font-semibold border ${
                            res.review === 'approved'
                              ? 'bg-emerald-600 text-white border-emerald-600'
                              : 'bg-white text-emerald-700 border-emerald-200 hover:bg-emerald-50'
                          }`}
                          title="Mark approved"
                        >
                          <CheckCircle className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setReviewStatus(item.key, 'redo')}
                          className={`inline-flex items-center gap-1 px-2 py-1.5 rounded-lg text-xs font-semibold border ${
                            res.review === 'redo'
                              ? 'bg-amber-500 text-white border-amber-500'
                              : 'bg-white text-amber-700 border-amber-200 hover:bg-amber-50'
                          }`}
                          title="Flag for redo"
                        >
                          <AlertTriangle className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => downloadWav(item)}
                          className="inline-flex items-center gap-1 px-2 py-1.5 rounded-lg text-xs font-semibold bg-white hover:bg-slate-100 border border-slate-200 text-slate-600"
                          title="Download single WAV"
                        >
                          <FileAudio className="w-3.5 h-3.5" />
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            );
          })}

          {visibleLines.length === 0 && (
            <div className="bg-white border border-slate-200 rounded-xl p-8 text-center text-sm text-slate-500">
              No lines match the current filter.
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
