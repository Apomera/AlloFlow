# Word Sounds spoken directions in Arabic (draft)

Status: first draft, 2026-12-09. AI-drafted. Not yet reviewed by an Arabic speaker.

Recorded 2026-12-09 (Aoede): all 48 lines are in `audio_bank_directions_ar.json`, and the maker offers Arabic with its "awaiting human review" notice. `isolation_ar:10th` ("ما الصوت العاشر في كلمة") was recorded twice: the first clip had about 15 syllable beats where the other one-word positions have 10 or 11, so it was left out and recorded again with the Somali batch (`dev-tools/so_directions_canvas.jsx`); the new clip has 11.

## What this is

A Word Sounds practice file plays short recorded directions in English ("Blend these sounds together!"). Teachers can already choose Portuguese (Brazil), Spanish or French for the directions. This draft is the same 48 lines in Arabic, for students who are new to English and speak Arabic at home.

Only the directions change. The words, the single sounds, the key words ("apple", "ship") and the letter names stay in English, because they are what the student is learning.

The lines are in Modern Standard Arabic (فصحى), which children meet at school in every Arabic-speaking country. Many children speak a regional Arabic at home (for example Iraqi, Syrian, Sudanese or Egyptian), so the reviewer should say whether these lines would be understood by a child of 5 to 9 who has had little schooling in Arabic.

## How many lines

| Group | Lines | Used by |
|---|---|---|
| Activity directions | 20 | each activity of the Word Sounds maker |
| Find Sounds questions | 14 | Find Sounds (one per position in the word) |
| Feedback | 4 | every activity |
| Teaching moment | 7 | Guided practice and Dynamic practice |
| Reading activities | 3 | sentence and story activities sent from the main app |
| **All lines** | **48** | |

Not in this draft: the 44 mouth tips of the teaching moment ("Lips together and hum."). They stay in English, as for the other languages.

## For the reviewer

Please check each Arabic line for three things: it is correct, a child aged 5 to 9 would understand it, and it sounds natural when a teacher says it aloud.

Lines marked "joins" are said right before an English word, sound or letter name. They must make sense with anything after them. Example: "ما الصوت الأول في كلمة" + "ship". They end with no punctuation, because the sentence ends after the English word.

Choices made in this draft that you may want to change. Please check these first:

- **No line speaks to "you".** In Arabic, "listen", "you picked", "your turn" and "well done" have one form for a boy and another for a girl, and the file does not know which child is using it. So the lines say "let's" (هيّا نستمع، لنقرأ), ask questions without "you" (ما الكلمة التي نسمعها؟ "what is the word we hear?"), or name the thing instead ("الصوت المختار هو", "the chosen sound is"; "عمل رائع!", "great work!"). If you think a child will find this unnatural, the other choice is the masculine form as the general form, as many school books do.
- **"Rhymes with" is "تنتهي مثل" ("ends like").** "أيّ كلمة تنتهي مثل" + word. "على قافية" is the other choice. Please say which a young child understands.
- **"for", as in "B for ball", is "مثل".** The English letter name, then "مثل", then the English word: "B مثل ball".
- **"as in" and "like" are both "كما في".** Said between a sound and a word.
- **"Trace" is "نتتبّع".** "نرسم فوق الحرف" ("let's draw over the letter") is the other choice.
- **"Lowercase" is "الحرف الصغير" ("the small letter").** Arabic letters have no capitals, so the line describes the English small letter.
- **"Your turn." is "والآن، وقت المحاولة." ("now, time to try").** "Now show me on your own." is "والآن، محاولة بلا مساعدة." ("now, a try with no help").
- **Vowel marks.** The lines carry only a few marks (هيّا، معًا). If the voice says a word wrongly, adding marks to that word usually fixes it.

The English column is what the screen says for that step. The English recordings made earlier may use slightly different words.

## 1. Activity directions (20)

| Key | Activity | English | Arabic draft | Note |
|---|---|---|---|---|
| inst_blending | Blend Sounds | Blend these sounds together! | هيّا نجمع هذه الأصوات معًا! | said before the sounds |
| which_word_did_you_hear | Blend Sounds | Which word did you hear? | ما الكلمة التي نسمعها؟ | said after the sounds |
| inst_segmentation | Break it Down | Break the word into its sounds. | هيّا نقسّم الكلمة إلى أصواتها. | |
| inst_counting | Sound Counting | How many sounds do you hear in the word? | كم صوتًا في الكلمة؟ | |
| mapping | Sound Mapping | Put the spellings in order to build the word. | هيّا نرتّب الأجزاء لنكوّن الكلمة. | the tiles are letters or letter groups such as "sh" |
| inst_missing_letter | Missing Letter | Fill in the missing letter. | ما الحرف الناقص؟ | |
| inst_spelling_bee | Sight & Spell, Spelling Bee | Listen to the word, then spell it. | هيّا نستمع إلى الكلمة، ثم نكتبها. | one recording serves both activities |
| inst_word_scramble | Word Scramble | Unscramble the letters to make the word. | هيّا نرتّب الحروف لنكوّن الكلمة. | |
| inst_rhyming | Rhyme Time | Which word rhymes with | أيّ كلمة تنتهي مثل | joins: + word |
| inst_word_families | Word Families | Find all the words in the family | هيّا نجد كل كلمات عائلة | joins: + word ending, for example "at" |
| sound_match_start | Sound Sort | Find words that start with the sound | هيّا نجد الكلمات التي تبدأ بالصوت | joins: + sound |
| sound_match_end | Sound Sort | Find words that end with the sound | هيّا نجد الكلمات التي تنتهي بالصوت | joins: + sound |
| as_in | Sound Sort | as in | كما في | joins: sound + this + word |
| inst_syllable_blending | Syllable Blending | Listen to the syllables and blend them together. | هيّا نستمع إلى المقاطع ونجمعها معًا. | |
| inst_syllable_counting | Syllable Counting | How many syllables do you hear? Clap for each one. | كم مقطعًا في الكلمة؟ هيّا نصفّق لكل مقطع. | |
| inst_letter_tracing | Letter Tracing | Trace the letter with your finger, a pen or the mouse. | هيّا نتتبّع الحرف بالإصبع أو بالقلم أو بالفأرة. | |
| trace_letter | Letter Tracing | Trace the letter | هيّا نتتبّع الحرف | joins: + letter name |
| for | Letter Tracing | for | مثل | joins: letter name + this + word ("B مثل ball") |
| now_try_lowercase | Letter Tracing | Now try the lowercase letter. | والآن، هيّا نجرّب الحرف الصغير. | |
| inst_decoding | Decoding | Read the word, then tap its picture! | هيّا نقرأ الكلمة، ثم نلمس صورتها! | no English recording exists for this line today |

## 2. Find Sounds questions (14)

Each is said right before the English word. "ما الصوت الأول في كلمة" + "ship".

| Key | English | Arabic draft |
|---|---|---|
| 1st | What is the first sound in | ما الصوت الأول في كلمة |
| 2nd | What is the second sound in | ما الصوت الثاني في كلمة |
| 3rd | What is the third sound in | ما الصوت الثالث في كلمة |
| 4th | What is the fourth sound in | ما الصوت الرابع في كلمة |
| 5th | What is the fifth sound in | ما الصوت الخامس في كلمة |
| 6th | What is the sixth sound in | ما الصوت السادس في كلمة |
| 7th | What is the seventh sound in | ما الصوت السابع في كلمة |
| 8th | What is the eighth sound in | ما الصوت الثامن في كلمة |
| 9th | What is the ninth sound in | ما الصوت التاسع في كلمة |
| 10th | What is the tenth sound in | ما الصوت العاشر في كلمة |
| 11th | What is the eleventh sound in | ما الصوت الحادي عشر في كلمة |
| 12th | What is the twelfth sound in | ما الصوت الثاني عشر في كلمة |
| middle | What is the middle sound in | ما الصوت الأوسط في كلمة |
| last | What is the last sound in | ما الصوت الأخير في كلمة |

Most files use only first, middle, last and second to fourth. The rest are for long words.

## 3. Feedback (4)

| Key | English | Arabic draft | Note |
|---|---|---|---|
| fb_great_job | Great job! | عمل رائع! | after a right answer |
| fb_nice | Nice! | رائع! | after a right answer |
| fb_correct | Correct! | صحيح! | after a right answer |
| fb_try_again_listen | Try again. Listen closely. | هيّا نحاول مرة أخرى. لنستمع جيدًا. | after a miss |

## 4. Teaching moment (7)

| Key | English | Arabic draft | Note |
|---|---|---|---|
| learnSound | Let's learn this sound. | هيّا نتعلّم هذا الصوت. | |
| picked | You picked | الصوت المختار هو | joins: + sound |
| listen | Listen. | لنستمع. | |
| like | like | كما في | joins: sound + this + key word |
| sayWithMe | Say it with me. | لنقلها معًا. | |
| yourTurn | Your turn. | والآن، وقت المحاولة. | |
| showMe | Now show me on your own. | والآن، محاولة بلا مساعدة. | |

## 5. Reading activities sent from the main app (3)

| Key | English | Arabic draft |
|---|---|---|
| read_sentence | Read the sentence. Which word finishes it? | لنقرأ الجملة. أيّ كلمة تكملها؟ |
| read_passage | Read the story. Which word finishes it? | لنقرأ القصة. أيّ كلمة تكملها؟ |
| sentence_match | Read the sentence. Match the pictures to it. | لنقرأ الجملة. أيّ الصور تناسبها؟ |

## How the lines become recordings

1. Paste `dev-tools/ar_directions_canvas.jsx` into Gemini Canvas (React). It records the 48 lines with Gemini's computer voice (Aoede by default) and exports one JSON file.
2. `node dev-tools/ingest_gemini_audio_export.cjs --mode=directions --lang=ar --input=<export.json> --voice=Aoede` writes `audio_bank_directions_ar.json`.
3. List the bank in the maker (`DIRECTION_BANKS` in `packets-make.js`) as awaiting review, with its size; add it to the site's file list (`dev-tools/build_packets_site.cjs`) and to the privacy sentence of `packets-it.html` (and its test); mirror the bank file.
4. When an Arabic speaker has heard every clip: set `humanReviewed` to true in the bank's `_meta` and `reviewed: true` in `DIRECTION_BANKS`.
