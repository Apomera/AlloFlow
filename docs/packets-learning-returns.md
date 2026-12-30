# Guided practice, stories and classroom returns

Local staging notes, 26 December 2026

## A short classroom rehearsal

1. In Guided Reading, choose Step 1 with a fictional learner code. Play a picture label before choosing. Miss twice, try the new example, and check that the return shows one supported item and the actual responses. A listening request alone does not count as a clue.
2. Open a mini-book. Tap a word, listen to the page, pause and turn the page. Reading the book adds no scored items. Use **Download three-step reading packet** to make a standalone HTML file. The recording option includes the selected books, word buttons, Story Checks and any early picture activities. Other questions may need a local English voice or a reading partner.
3. Open that file offline. In **Reading tools** choose a neighboring step and come back. An unfinished question retains its clue. Use **Save work** before closing. Keep the results file. New work after a download starts a separate return. The standalone file keeps in-progress reading in its open tab.
4. Try a Step 14 Story Check, then open a matching Story Trail activity from Guided Reading or Math. Check the practiced step, answer, support and first-try columns in **Add up results**. Importing the same return in two formats should leave one session. In the separate Adventure app, student notes go to the Submission Inbox as unscored reflections. A class vote is never an individual response.
5. For a connected classroom rehearsal, use a synthetic learner and test room. Check Lite and Full separately. Simulate a missing receipt, retry the pending return, then check that the teacher sees the work once. Save collected results before ending a classroom session. A local download confirms only that the browser started a file download.

## Interpreting a return

- A correct answer with support and an independent first try convey different information. A repeat of an already completed reading question on the same local day is recorded as practice. A new example of the same skill or a later-day check can supply independent evidence. The same item can contribute to a step goal only once.
- In the standalone file a supported question can return for practice after two intervening items when available. The original response remains in the result. A teacher observation does not award a score.
- The live guided pathway supports a saved backpack and scheduled review. A three-step download is a smaller practice activity. Use the full pathway for placement, teacher follow-up and progress across days.
- Practice results are informal. The activities have not been validated as a standardized assessment or as equivalent to a commercial reading intervention.

## Local checks

The Adventure regression run passed 469 checks. A 30-suite Packets and word-picker run passed 568 checks before the final offline additions. All 426 word-picker comparisons matched the original word order and exclusion counts. The recording inventory covered 64 mini-book pages and 717 word positions. Browser tests used fictional learners, local files and simulated Google responses. No production Google classroom, Drive account, district roster or real student records were used.

The main regression files for this change are `tests/packets_pathway_window.test.js`, `tests/packets_pathway_returns.test.js`, `tests/packets_pathway_evidence.test.js`, `tests/adventure_offline_reflection.test.js` and `tests/word_sounds_packet_builder.test.js`. The optional `--refresh-words` mode of `dev-tools/build_pathway_book_audio.py` reuses page recordings and rebuilds word replays from local clips.
