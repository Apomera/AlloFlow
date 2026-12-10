# Word Sounds spoken directions in Spanish (draft)

Status: first draft, 2026-12-08. AI-drafted. Not yet reviewed by a Spanish speaker.

Recorded 2026-12-08 and 2026-12-09 (Aoede): all 48 lines are in `audio_bank_directions_es.json`, and the maker offers Spanish with its "awaiting human review" notice. Two clips of the first recording measured wrong and were recorded again with the French batch (`dev-tools/fr_directions_canvas.jsx`, group "6. Spanish, record again"):

- `instructions_es:for` ("de", as in "B de ball"): the first clip ran almost a second for one short word; the new one is about 0.3 seconds of speech.
- `teach_es:like` ("como en", in the teaching moment): the first clip had two separate bursts of speech; the new one has one.

## What this is

A Word Sounds practice file plays short recorded directions in English ("Blend these sounds together!"). The teacher can already choose Portuguese (Brazil) for the directions. This draft is the same 48 lines in Spanish, for students who are new to English and speak Spanish at home.

Only the directions change. The words, the single sounds, the key words ("apple", "ship") and the letter names stay in English, because they are what the student is learning.

The Spanish is meant to be neutral Latin American Spanish that a school-age child from any Spanish-speaking country in the Americas would understand. It speaks to one child as "tú" (Escucha, Junta, Toca), like the Spanish text already in the Packets files ("Escucha o lee con atención...").

## How many lines

| Group | Lines | Used by |
|---|---|---|
| Activity directions | 20 | each activity of the Word Sounds maker |
| Find Sounds questions | 14 | Find Sounds (one per position in the word) |
| Feedback | 4 | every activity |
| Teaching moment | 7 | Guided practice and Dynamic practice |
| **Word Sounds maker total** | **45** | |
| Reading activities | 3 | sentence and story activities sent from the main app |
| **All lines** | **48** | |

Not in this draft: the 44 mouth tips of the teaching moment ("Lips together and hum."). The same open decision as for Portuguese applies (see the Portuguese draft, `docs/packets-word-sounds-directions-pt-br-draft.md`).

## For the reviewer

Please check each Spanish line for three things: it is correct, a child aged 5 to 9 would understand it, and it sounds natural when a teacher says it aloud.

Lines marked "joins" are said right before an English word, sound or letter name. They must make sense with anything after them. Example: "¿Cuál es el primer sonido de la palabra" + "ship". They have an opening "¿" and no closing "?", because the question ends after the English word.

Choices made in this draft that you may want to change. Please check these first:

- **"the first sound" and the other positions.** The questions use "¿Cuál es el primer sonido de la palabra" + word. "sonido" is used for a speech sound throughout (not "fonema"). "primer" and "tercer" are the short forms used before a noun.
- **11th and 12th.** "el sonido número once" and "el sonido número doce" are used instead of "undécimo" / "duodécimo" (or "decimoprimer" / "decimosegundo"), which few young children know. Positions 1 to 10 use the ordinal words (primer ... décimo). If you think children will not know "séptimo" to "décimo" either, "número siete" and so on is an option for those too.
- **"Blend" is "Junta".** "¡Junta estos sonidos!" and "Escucha las sílabas y júntalas." "Une" ("¡Une estos sonidos!") is an alternative.
- **"for", as in "B for ball", is "de".** The English letter name, then "de", then the English word: "B de ball", like "B de burro". This one short word is the line most likely to come out oddly from the computer voice. Please listen to it.
- **"as in" and "like" are both "como en".** Said between a sound and a word: "/sh/ como en ship".
- **"You picked" is "Elegiste".** "Escogiste" is an alternative.
- **The mouse is "el mouse".** "Traza la letra con el dedo, un lápiz o el mouse." Many children in Latin America say "el mouse". "el ratón" is the alternative. "un lápiz" stands for the pen or stylus used on a tablet.
- **"Nice!" is "¡Genial!"** "¡Qué bien!" is an alternative. "Correct!" is "¡Correcto!" ("¡Eso es!" is an alternative).
- **"Your turn." is "Te toca."** "Tu turno." is an alternative.
- **"Now show me on your own." is "Ahora muéstrame por tu cuenta."** This avoids "tú solo / tú sola" so the line fits any child.
- **"picture" is "imagen".** "dibujo" is an alternative. "story" is "cuento" ("historia" is an alternative). "sentence" is "oración" ("frase" is an alternative).

The English column is what the screen says for that step. The English recordings made earlier may use slightly different words.

## 1. Activity directions (20)

| Key | Activity | English | Spanish draft | Note |
|---|---|---|---|---|
| inst_blending | Blend Sounds | Blend these sounds together! | ¡Junta estos sonidos! | said before the sounds |
| which_word_did_you_hear | Blend Sounds | Which word did you hear? | ¿Qué palabra escuchaste? | said after the sounds |
| inst_segmentation | Break it Down | Break the word into its sounds. | Separa la palabra en sus sonidos. | |
| inst_counting | Sound Counting | How many sounds do you hear in the word? | ¿Cuántos sonidos escuchas en la palabra? | |
| mapping | Sound Mapping | Put the spellings in order to build the word. | Pon las partes en orden para formar la palabra. | the tiles are letters or letter groups such as "sh" |
| inst_missing_letter | Missing Letter | Fill in the missing letter. | Completa con la letra que falta. | |
| inst_spelling_bee | Sight & Spell, Spelling Bee | Listen to the word, then spell it. | Escucha la palabra y luego escríbela. | one recording serves both activities |
| inst_word_scramble | Word Scramble | Unscramble the letters to make the word. | Ordena las letras para formar la palabra. | |
| inst_rhyming | Rhyme Time | Which word rhymes with | ¿Qué palabra rima con | joins: + word |
| inst_word_families | Word Families | Find all the words in the family | Encuentra todas las palabras de la familia | joins: + word ending, for example "at" |
| sound_match_start | Sound Sort | Find words that start with the sound | Encuentra las palabras que empiezan con el sonido | joins: + sound |
| sound_match_end | Sound Sort | Find words that end with the sound | Encuentra las palabras que terminan con el sonido | joins: + sound |
| as_in | Sound Sort | as in | como en | joins: sound + this + word |
| inst_syllable_blending | Syllable Blending | Listen to the syllables and blend them together. | Escucha las sílabas y júntalas. | |
| inst_syllable_counting | Syllable Counting | How many syllables do you hear? Clap for each one. | ¿Cuántas sílabas escuchas? Da una palmada por cada una. | |
| inst_letter_tracing | Letter Tracing | Trace the letter with your finger, a pen or the mouse. | Traza la letra con el dedo, un lápiz o el mouse. | |
| trace_letter | Letter Tracing | Trace the letter | Traza la letra | joins: + letter name |
| for | Letter Tracing | for | de | joins: letter name + this + word ("B de ball") |
| now_try_lowercase | Letter Tracing | Now try the lowercase letter. | Ahora intenta con la letra minúscula. | |
| inst_decoding | Decoding | Read the word, then tap its picture! | ¡Lee la palabra y luego toca su imagen! | no English recording exists for this line today |

## 2. Find Sounds questions (14)

Each is said right before the English word. "¿Cuál es el primer sonido de la palabra" + "ship".

| Key | English | Spanish draft |
|---|---|---|
| 1st | What is the first sound in | ¿Cuál es el primer sonido de la palabra |
| 2nd | What is the second sound in | ¿Cuál es el segundo sonido de la palabra |
| 3rd | What is the third sound in | ¿Cuál es el tercer sonido de la palabra |
| 4th | What is the fourth sound in | ¿Cuál es el cuarto sonido de la palabra |
| 5th | What is the fifth sound in | ¿Cuál es el quinto sonido de la palabra |
| 6th | What is the sixth sound in | ¿Cuál es el sexto sonido de la palabra |
| 7th | What is the seventh sound in | ¿Cuál es el séptimo sonido de la palabra |
| 8th | What is the eighth sound in | ¿Cuál es el octavo sonido de la palabra |
| 9th | What is the ninth sound in | ¿Cuál es el noveno sonido de la palabra |
| 10th | What is the tenth sound in | ¿Cuál es el décimo sonido de la palabra |
| 11th | What is the eleventh sound in | ¿Cuál es el sonido número once de la palabra |
| 12th | What is the twelfth sound in | ¿Cuál es el sonido número doce de la palabra |
| middle | What is the middle sound in | ¿Cuál es el sonido del medio de la palabra |
| last | What is the last sound in | ¿Cuál es el último sonido de la palabra |

Most files use only first, middle, last and second to fourth. The rest are for long words.

## 3. Feedback (4)

| Key | English | Spanish draft | Note |
|---|---|---|---|
| fb_great_job | Great job! | ¡Muy bien! | after a right answer |
| fb_nice | Nice! | ¡Genial! | after a right answer |
| fb_correct | Correct! | ¡Correcto! | after a right answer |
| fb_try_again_listen | Try again. Listen closely. | Inténtalo otra vez. Escucha con atención. | after a miss |

## 4. Teaching moment (7)

| Key | English | Spanish draft | Note |
|---|---|---|---|
| learnSound | Let's learn this sound. | Vamos a aprender este sonido. | |
| picked | You picked | Elegiste | joins: + sound |
| listen | Listen. | Escucha. | |
| like | like | como en | joins: sound + this + key word |
| sayWithMe | Say it with me. | Dilo conmigo. | |
| yourTurn | Your turn. | Te toca. | |
| showMe | Now show me on your own. | Ahora muéstrame por tu cuenta. | |

## 5. Reading activities sent from the main app (3)

| Key | English | Spanish draft |
|---|---|---|
| read_sentence | Read the sentence. Which word finishes it? | Lee la oración. ¿Qué palabra la completa? |
| read_passage | Read the story. Which word finishes it? | Lee el cuento. ¿Qué palabra lo completa? |
| sentence_match | Read the sentence. Match the pictures to it. | Lee la oración. Elige las imágenes que van con ella. |

## The lines as the recording app has them

The same 48 lines as `dev-tools/es_directions_canvas.jsx` records them (key, category, text, hint). The hint goes into the request to the voice. A test holds this list, the tables above and the recording app together: change a line in all three.

```js
const ALLOFLOW_ES_DIRECTIONS = [
  { "key": "instructions_es:inst_blending", "category": "instructions_es", "text": "¡Junta estos sonidos!", "hint": "Latin American Spanish" },
  { "key": "instructions_es:which_word_did_you_hear", "category": "instructions_es", "text": "¿Qué palabra escuchaste?", "hint": "Latin American Spanish" },
  { "key": "instructions_es:inst_segmentation", "category": "instructions_es", "text": "Separa la palabra en sus sonidos.", "hint": "Latin American Spanish" },
  { "key": "instructions_es:inst_counting", "category": "instructions_es", "text": "¿Cuántos sonidos escuchas en la palabra?", "hint": "Latin American Spanish" },
  { "key": "instructions_es:mapping", "category": "instructions_es", "text": "Pon las partes en orden para formar la palabra.", "hint": "Latin American Spanish" },
  { "key": "instructions_es:inst_missing_letter", "category": "instructions_es", "text": "Completa con la letra que falta.", "hint": "Latin American Spanish" },
  { "key": "instructions_es:inst_spelling_bee", "category": "instructions_es", "text": "Escucha la palabra y luego escríbela.", "hint": "Latin American Spanish" },
  { "key": "instructions_es:inst_word_scramble", "category": "instructions_es", "text": "Ordena las letras para formar la palabra.", "hint": "Latin American Spanish" },
  { "key": "instructions_es:inst_rhyming", "category": "instructions_es", "text": "¿Qué palabra rima con", "hint": "Latin American Spanish, rising intonation leading into a word, add no word after it" },
  { "key": "instructions_es:inst_word_families", "category": "instructions_es", "text": "Encuentra todas las palabras de la familia", "hint": "Latin American Spanish, leading into a word ending, add no word after it" },
  { "key": "instructions_es:sound_match_start", "category": "instructions_es", "text": "Encuentra las palabras que empiezan con el sonido", "hint": "Latin American Spanish, leading into a single sound, add no word after it" },
  { "key": "instructions_es:sound_match_end", "category": "instructions_es", "text": "Encuentra las palabras que terminan con el sonido", "hint": "Latin American Spanish, leading into a single sound, add no word after it" },
  { "key": "instructions_es:as_in", "category": "instructions_es", "text": "como en", "hint": "Latin American Spanish, short connector phrase said between a sound and a word" },
  { "key": "instructions_es:inst_syllable_blending", "category": "instructions_es", "text": "Escucha las sílabas y júntalas.", "hint": "Latin American Spanish" },
  { "key": "instructions_es:inst_syllable_counting", "category": "instructions_es", "text": "¿Cuántas sílabas escuchas? Da una palmada por cada una.", "hint": "Latin American Spanish" },
  { "key": "instructions_es:inst_letter_tracing", "category": "instructions_es", "text": "Traza la letra con el dedo, un lápiz o el mouse.", "hint": "Latin American Spanish" },
  { "key": "instructions_es:trace_letter", "category": "instructions_es", "text": "Traza la letra", "hint": "Latin American Spanish, leading into a letter name, add no word after it" },
  { "key": "instructions_es:for", "category": "instructions_es", "text": "de", "hint": "Latin American Spanish, the single short word 'de' as in 'B de burro', said between a letter name and a word" },
  { "key": "instructions_es:now_try_lowercase", "category": "instructions_es", "text": "Ahora intenta con la letra minúscula.", "hint": "Latin American Spanish" },
  { "key": "instructions_es:inst_decoding", "category": "instructions_es", "text": "¡Lee la palabra y luego toca su imagen!", "hint": "Latin American Spanish" },

  { "key": "isolation_es:1st", "category": "isolation_es", "text": "¿Cuál es el primer sonido de la palabra", "hint": "Latin American Spanish, rising intonation leading into a word, add no word after it" },
  { "key": "isolation_es:2nd", "category": "isolation_es", "text": "¿Cuál es el segundo sonido de la palabra", "hint": "Latin American Spanish, rising intonation leading into a word, add no word after it" },
  { "key": "isolation_es:3rd", "category": "isolation_es", "text": "¿Cuál es el tercer sonido de la palabra", "hint": "Latin American Spanish, rising intonation leading into a word, add no word after it" },
  { "key": "isolation_es:4th", "category": "isolation_es", "text": "¿Cuál es el cuarto sonido de la palabra", "hint": "Latin American Spanish, rising intonation leading into a word, add no word after it" },
  { "key": "isolation_es:5th", "category": "isolation_es", "text": "¿Cuál es el quinto sonido de la palabra", "hint": "Latin American Spanish, rising intonation leading into a word, add no word after it" },
  { "key": "isolation_es:6th", "category": "isolation_es", "text": "¿Cuál es el sexto sonido de la palabra", "hint": "Latin American Spanish, rising intonation leading into a word, add no word after it" },
  { "key": "isolation_es:7th", "category": "isolation_es", "text": "¿Cuál es el séptimo sonido de la palabra", "hint": "Latin American Spanish, rising intonation leading into a word, add no word after it" },
  { "key": "isolation_es:8th", "category": "isolation_es", "text": "¿Cuál es el octavo sonido de la palabra", "hint": "Latin American Spanish, rising intonation leading into a word, add no word after it" },
  { "key": "isolation_es:9th", "category": "isolation_es", "text": "¿Cuál es el noveno sonido de la palabra", "hint": "Latin American Spanish, rising intonation leading into a word, add no word after it" },
  { "key": "isolation_es:10th", "category": "isolation_es", "text": "¿Cuál es el décimo sonido de la palabra", "hint": "Latin American Spanish, rising intonation leading into a word, add no word after it" },
  { "key": "isolation_es:11th", "category": "isolation_es", "text": "¿Cuál es el sonido número once de la palabra", "hint": "Latin American Spanish, rising intonation leading into a word, add no word after it" },
  { "key": "isolation_es:12th", "category": "isolation_es", "text": "¿Cuál es el sonido número doce de la palabra", "hint": "Latin American Spanish, rising intonation leading into a word, add no word after it" },
  { "key": "isolation_es:middle", "category": "isolation_es", "text": "¿Cuál es el sonido del medio de la palabra", "hint": "Latin American Spanish, rising intonation leading into a word, add no word after it" },
  { "key": "isolation_es:last", "category": "isolation_es", "text": "¿Cuál es el último sonido de la palabra", "hint": "Latin American Spanish, rising intonation leading into a word, add no word after it" },

  { "key": "instructions_es:fb_great_job", "category": "instructions_es", "text": "¡Muy bien!", "hint": "Latin American Spanish, warm praise" },
  { "key": "instructions_es:fb_nice", "category": "instructions_es", "text": "¡Genial!", "hint": "Latin American Spanish, warm praise, one short word" },
  { "key": "instructions_es:fb_correct", "category": "instructions_es", "text": "¡Correcto!", "hint": "Latin American Spanish, warm praise" },
  { "key": "instructions_es:fb_try_again_listen", "category": "instructions_es", "text": "Inténtalo otra vez. Escucha con atención.", "hint": "Latin American Spanish, kind and encouraging" },

  { "key": "teach_es:learn_sound", "category": "teach_lines_es", "text": "Vamos a aprender este sonido.", "hint": "Latin American Spanish" },
  { "key": "teach_es:picked", "category": "teach_lines_es", "text": "Elegiste", "hint": "Latin American Spanish, leading into a single sound, add no word after it" },
  { "key": "teach_es:listen", "category": "teach_lines_es", "text": "Escucha.", "hint": "Latin American Spanish" },
  { "key": "teach_es:like", "category": "teach_lines_es", "text": "como en", "hint": "Latin American Spanish, short connector phrase said between a sound and a word" },
  { "key": "teach_es:say_with_me", "category": "teach_lines_es", "text": "Dilo conmigo.", "hint": "Latin American Spanish" },
  { "key": "teach_es:your_turn", "category": "teach_lines_es", "text": "Te toca.", "hint": "Latin American Spanish" },
  { "key": "teach_es:show_me", "category": "teach_lines_es", "text": "Ahora muéstrame por tu cuenta.", "hint": "Latin American Spanish" },

  { "key": "instructions_es:read_sentence", "category": "instructions_es", "text": "Lee la oración. ¿Qué palabra la completa?", "hint": "Latin American Spanish" },
  { "key": "instructions_es:read_passage", "category": "instructions_es", "text": "Lee el cuento. ¿Qué palabra lo completa?", "hint": "Latin American Spanish" },
  { "key": "instructions_es:sentence_match", "category": "instructions_es", "text": "Lee la oración. Elige las imágenes que van con ella.", "hint": "Latin American Spanish" }
];
```

## How the lines become recordings

Built on 2026-12-08 (not committed, not on the site):

1. The recording app: paste `dev-tools/es_directions_canvas.jsx` into Gemini Canvas (React). It records the 48 lines with Gemini's computer voice (Aoede by default, the voice of the English Word Sounds recordings) and exports one JSON file. Nothing has been recorded yet.
2. The import tool: `node dev-tools/ingest_gemini_audio_export.cjs --mode=directions --lang=es --input=<export.json> --voice=<name>` writes `audio_bank_directions_es.json`, a bank of its own, shaped like the Portuguese one. It reads and writes no English bank. A clip recorded from other words than the line has in the recording app's file is left out. The bank is marked as not yet heard by a Spanish speaker (`humanReviewed: false`).
3. The builder needs no change: it takes a direction from whatever bank the maker hands it, and English for any line the bank has no clip for.

Still to do, in order:

1. A Spanish speaker reads these lines, starting with the choices listed under "For the reviewer".
2. Change what they flag here and in `dev-tools/es_directions_canvas.jsx`, then record the 48 lines and import them.
3. List the bank in the maker (`DIRECTION_BANKS` in `packets-make.js`) as awaiting review, with its size, and add the file to the site's list of files the maker fetches. Until then the maker offers no Spanish choice.
4. When a speaker has heard every clip: set `humanReviewed` to true in the bank's `_meta` and `reviewed: true` in `DIRECTION_BANKS`.
