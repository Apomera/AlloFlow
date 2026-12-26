# Story Trail · Meet the neighbors

Open [Story Trail](packets-story-trail.html) from Packets. From a fresh cottage, choose **Meet the neighbors**. Pick a person, select Reading, Vocabulary or Math, and start the trail. [Mina’s ferry](PACKETS_STORY_TRAIL_MINA.md) is on this map too.

## The five adventures

| Neighbor | Three visits in order | Reading | Vocabulary | Math |
| --- | --- | --- | --- | --- |
| Oren | Save a place for the baker, shelter the market scones, guide the bread cart | Short a and i | Recipe and delivery words | Fill a tray of ten |
| Bram | Restore the bell, catch a shadow, compose a midnight chime | Final ck and ll | Sound and time | Read, set and advance clocks by half hours |
| Tessa | Mark a moonflower, identify the river reeds, guide visitors to the right door | Long e with ee and ea | A field guide | Measure from different starting points |
| Linden | Save a memory of summer, spot a swarm from the path, light a trail to the fair | Initial cl and fl | Bees and their habitat | Count equal groups and connect them to multiplication |
| Cora | Clear a lens, look for a reply from Mina’s ferry, find a constellation | Long o with oa and ow | A lighthouse log | Extend patterns by twos, threes and fives |

Each neighbor remembers the previous visit. Any of the three lessons advances that neighbor’s story. The first three visits unlock three different story pages. Later visits replay the third chapter. To revisit an earlier ending, open its saved page.

## A lesson to try

Choose **Tessa** → **Math**. Extend the measuring strip one centimeter at a time or use an answer button. After the first four tasks, choose ribbons or sketch tags. Make a prediction. Look for the clue as the garden changes. Point to the evidence or change your mind. At the end, step into a visitor’s shoes and try the other choice. Check that Tessa remembers the original choice when you return.

- A lesson has ten original questions across three stops. Both choices keep the learning goal and answers. The route through the valley is a separate decision.
- A supported first answer and an independent first answer are recorded separately. A missed item can return as practice. A prediction, the evidence check, retelling, trying the other choice, the workbench and the review garden do not inflate the original score.
- Learners can hear the story and questions, use keyboard controls, or point to a picture and tell a partner. Calm mode keeps the visual cues without optional sound effects. A child can stop and return to an unfinished model.

## Preparing for class

In **Teacher setup**, open **Plan a story adventure**. Choose a neighbor under **Explore lessons with**, then a starter. Use **Preview a chapter** to inspect all three visits. Select A or B to compare what happens next. A preview leaves the assigned lesson and saved visits alone. Story edits apply to every visit. Edit the lesson, apply it, then share the station link or use **Download offline student trail**. A shared lesson stays on its assigned start screen. A free choice made on the village map can be changed after finishing or reloading.

- Keep the starter list to use the linked practice. Replacing a word list or its meanings switches to practice for the supplied material. For a shorter clock lesson enter times like `2:00, 5:30, 12:00`. Use a separate list for fractions or facts.
- When a teacher rewrites the decision or outcome, the pictures and follow-up avoid assuming the original clue. New text may need a voice available on the device or a partner.
- The browser saves each cottage locally. Use an invented code per learner on a shared device. A code separates progress but anyone who knows it can open that cottage locally. To resume, use the same file, browser and code. A browser may separate different files or clear its storage. Back up completed work before changing devices. A backup does not include a live pause or an unsaved retelling.
- The Packets page loads recordings as needed. A downloaded student file includes the lesson, its three visits and both outcomes. It can run offline in a browser with scripts enabled. Use the results download to return work from an offline file.

## Maintaining the lessons

The story plans, pictures, questions, local student exporter and scoring live in `packets_story_trail.js`. The Packets teacher controls live in `packets-story-trail.js`. The desktop cottage uses the same engine.

If narration changes, generate only the new lines in a review folder with the project’s approved local Amy voice. For example, use `python dev-tools/prepare_story_trail_narration.py MODEL REVIEW_DIR --neighbor bram --extend`. Listen to the new takes before updating the matching `dev-tools/story_trail_*_en.json` source. The builder splits each neighbor’s narration into one story file and three lesson files. Keep those files in the Packets site plan. The local voice bank, timing checks, delivery mirrors and embedded student styles must agree.

```sh
node dev-tools/build_story_trail_kokoro_bank.cjs --check
node dev-tools/build_packets_site.cjs --plan --pages=packets.html,packets-story-trail.html,packets-pathway.html
```

Rebuild with the first command without `--check` after a source change. Use `node dev-tools/mirror_deliverables.cjs <changed browser files>` to update desktop copies.

## Local verification

- On local staging, 328 tests across 11 Story Trail, desktop bridge and Guided Pathway suites passed with one worker. The word recording comparison hit its 15-second time limit once, passed on retry, and passed in the full run with a 60-second limit. The separate bank check verified 6,637 words. All 46 browser and desktop pairs matched. The site plan resolved 66 pages and 1,413 files.
- Checked every combination of 18 routes, 15 lessons, three visits and two choices in the engine. All 16,200 questions kept their answer and all question lines mapped to the right recording packs.
- In the local Packets page, one cottage completed all five adventures while changing subjects between visits. All 15 pages, choices and results survived reloads. A teacher preview of Cora’s last chapter produced the same student file as the original export. The results reader recognized all five math activities. Nine Guided Reading and Math links opened their assigned lessons.
- Exported all 15 student HTML files through the Packets teacher page. Chromium opened the actual downloads with networking disabled. Completed both choices in every chapter for every subject, for 90 playthroughs and 900 original questions. The browser made zero external requests and reported zero page errors.
- Each file had one run with an intentional miss and a separate modeled answer. Each of those runs had 10 originals, 9 correct first responses, 8 independent successes and 1 separate retry. All 15 resumed from a pause. The point-of-view activity and alternate outcome left the recorded ending and score intact.
- Played audio in the student files 105 times. The 2,001 recorded lines and prompts across the five adventures have text and word timing checks. Supported browsers use the highlights on the printed text. The narration continues on browsers without custom text highlights.
- Inspected touch emulation at 320 pixels, large print, wide spacing, dusk and calm modes. Automated accessibility checks covered selected cottage, lesson, decision, evidence, retelling and completion views. No live students, live classroom returns, manual screen-reader certification or publication were involved.
