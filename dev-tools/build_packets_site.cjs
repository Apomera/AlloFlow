#!/usr/bin/env node
'use strict';
// AlloFlow Packets as a web site of its own (2026-11-23). Copies, byte for byte, the Packets pages and every file they
// load into one folder that can be uploaded as its own Cloudflare Pages project, and writes that folder's _headers.
// Why: a browser keeps localStorage and IndexedDB per web address. On apomera.github.io every page of the AlloFlow app
// can read what Packets keeps in the teacher's browser; on an address of its own, nothing else can.
//
//   node dev-tools/build_packets_site.cjs --out=<folder> [--meaning-audio=<folder>]
//
// --out is required. It must be outside this repository, or a path in it that git ignores. A folder that is already
// there is emptied only when it holds a packets-site-manifest.json (a folder this script made).
// What is copied, and why, is read from the code, not guessed:
//   1. every packets*.html page at the repository root, and index.html = packets.html;
//   2. every <script src>, <link href>, <img src> and page link of those pages, and url()/@import in their style sheets;
//   3. RUNTIME below: files a script loads while the page runs (a script it adds, a file it fetches). Each entry names the
//      script and the address as that script writes it; the build fails if the script no longer says it;
//   4. INDEXES below: the files named by a list the page reads (the word store's index, the picture and vocabulary
//      shards, the voice's checked runtime);
//   5. LICENSE, THIRD_PARTY_LICENSES.md and licenses/;
//   6. with --meaning-audio=<folder>: the meaning recordings, which are not in the repository (copyMeaningAudio).
//   7. with Reading plans: build the blank teacher ZIP and set its link in the output copy of packets-reading-download.js.
// A drift check reads every copied script for a quoted address of a file in this repository that is not copied; it
// fails unless that address is in NOT_LOADED with the reason. Files on other sites are never copied (OTHER_SITES).
// Nothing is deployed and no account is used.
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { execFileSync } = require('node:child_process');

const ROOT = path.resolve(__dirname, '..');
const MAX_FILES = 20000; // Cloudflare Pages: files in one deployment
const MAX_FILE_BYTES = 25 * 1024 * 1024; // Cloudflare Pages: one file
const MANIFEST = 'packets-site-manifest.json';

// Files the pages load while they run. `from` writes each address in `files` as a quoted string.
const RUNTIME = [
  { from: 'packets-make.js', how: 'fetch (sound banks, word store index)', files: ['audio_bank/phonemes.json', 'audio_bank/isolation.json', 'audio_bank/instructions.json', 'word_audio_kokoro_bank.json', 'audio_bank_kokoro.json', 'audio_bank_teach.json', 'audio_bank_nonwords.json', 'audio_bank_directions_pt_br.json', 'audio_bank_directions_es.json', 'audio_bank_directions_fr.json', 'audio_bank_directions_ar.json', 'audio_bank_directions_so.json', 'audio_bank_directions_ln.json', 'audio_bank_directions_rw.json', 'audio_bank_directions_zh.json', 'audio_bank_directions_vi.json', 'audio_bank_directions_ps.json', 'audio_bank_directions_fa.json', 'audio_bank_directions_ht.json', 'audio_bank_directions_sw.json', 'audio_bank_directions_rn.json',
    'audio_bank_directions_uk.json', 'audio_bank_directions_ru.json', 'audio_bank_directions_hi.json', 'audio_bank_directions_bn.json', 'audio_bank_directions_ur.json', 'audio_bank_directions_ne.json', 'audio_bank_directions_ko.json', 'audio_bank_directions_tl.json', 'word_audio_shards/index.json'] },
  { from: 'packets-make.js', how: 'adds a script', files: ['packets_audio_kit.js', 'word_picture_matcher.js', 'packets_heart_words_en.js', 'packets_pathway_minibooks.js', 'packet_read_along_builder.js', 'packets_decodable_studio.js', 'packets_sound_wall_card.js', 'packets_literacy_desk_cards.js', 'packets_family_note.js'] },
  { from: 'packets_class_build.js', how: 'fetch (class practice sound banks)', files: [
    'audio_bank/phonemes.json', 'audio_bank/isolation.json', 'audio_bank/instructions.json', 'word_audio_kokoro_bank.json', 'audio_bank_kokoro.json'] },
  { from: 'packets_class_build.js', how: 'adds scripts for English sound activities, optional Word companion handouts, and math read-aloud clips', files: [
    'word_sounds_phonemes_en.js', 'word_sounds_pronunciations.js', 'word_sounds_wordlist_en.js',
    'packets_docx.js', 'packets_read_aloud_math_routines.js', 'packets_read_aloud_math_secondary.js'] },
  { from: 'packets_class_reading.js', how: 'reads an optional saved Read-Along file', files: ['packets_verify_core.js'] },
  { from: 'packets_class_scan.js', how: 'renders a private student link locally on request', files: ['qrcode.js'] },
  { from: 'packets-lesson.js', how: 'loads the single activity builder needed by the opened student link', files: [
    'word_sounds_core.js', 'packet_math_practice_builder.js', 'packet_manipulative_builder.js', 'packet_read_along_builder.js', 'packets_class_recordings.js'] },
  { from: 'packets-symbol-runner.js', how: 'fetch / adds a script (sound banks, word store index, Word export)', files: ['audio_bank/phonemes.json', 'audio_bank/letters.json', 'audio_bank/words.json', 'word_audio_shards/index.json', 'packets_docx.js'] },
  { from: 'packets-present-export.js', how: 'fetch / adds a script', files: ['audio_bank/phonemes.json', 'vendor/pptxgenjs-3.12.0.bundle.js', 'packets_zip.js', 'packets_docx.js', 'packets_handoff.js', 'packets_literacy_desk_cards.js', 'word_sounds_take_home_loader.js', 'word_sounds_pronunciations.js'] },
  { from: 'packets_vocab_media.js', how: 'fetch / adds a script', files: ['word_audio_shards/index.json', 'packets_audio_kit.js', 'reading_symbols_ext_en.js', 'word_picture_semantic_en.js'] },
  { from: 'packets-read-along.js', how: 'adds a script', files: ['word_sounds_symbols_en.js', 'reading_symbols_ext_en.js', 'word_picture_semantic_en.js', 'word_picture_matcher.js', 'packets_my_words.js', 'packets_vocab_bank_en.js', 'packets_docx.js', 'packets_family_note.js', 'packets_literacy_desk_cards.js', 'packets-print-cards.css', 'packets-print-cards.js'] },
  { from: 'packets-vocab.js', how: 'adds a script (audio kit, syllables, cognate bridge, check directions, desk cards, family note, and printable cards on demand)', files: ['packets_audio_kit.js', 'syllable_table_en.js', 'packets_cognate_bridge.js', 'packets_literacy_desk_cards.js', 'packets_family_note.js', 'packets_check_directions.js', 'packets-print-cards.js'] },
  { from: 'packets-reading-plan.js', how: 'loads optional take-home, results-reader, strand builders, and Guided Reading pathway scripts on demand', files: [
    'packets_results_reader.js', 'word_sounds_take_home_loader.js', 'packets_morphology_bank.js', 'packet_morphology_builder.js',
    'packets_grammar_bank.js', 'packet_grammar_builder.js', 'packet_maze_builder.js', 'packets_comp_passages.js',
    'packet_comprehension_builder.js', 'packet_playlist_builder.js', 'packet_hs_placement_builder.js',
    'packets_pathway_passage.js', 'packets_pathway_checks.js', 'packets_pathway_bank.js', 'packets_pathway_deep_banks.js',
    'packets_pathway_expanded_modes.js', 'packets_pathway_powerup.js', 'packets_pathway_minibooks.js',
    'packets_pathway_generators.js', 'packet_pathway_builder.js', 'packets_pathway_returns.js',
    'packets_pathway_oral.js', 'packets_pathway_engine.js'] },
  { from: 'packets-rti.js', how: 'loads probe builder, word list, take-home loader, and optional vault crypto scripts on demand', files: [
    'word_sounds_wordlist_en.js', 'word_sounds_take_home_loader.js', 'packet_maze_builder.js', 'packets_qr_crypto.js'] },
  { from: 'packets-print-cards.js', how: 'adds a script', files: ['syllable_table_en.js', 'packets_docx.js', 'packets_zip.js'] },
  { from: 'word_practice_media.js', how: 'adds a script', files: ['syllable_table_en.js'] },
  { from: 'packets-pictures.js', how: 'adds a script', files: ['word_picture_matcher.js', 'packets_zip.js', 'packets_docx.js'] },
  { from: 'packets_audio_kit.js', how: 'adds a script (MP3 encoder)', files: ['lame.min.js'] },
  { from: 'word_sounds_core.js', how: 'adds a script', files: ['word_sounds_pronunciations.js', 'word_sounds_phonemes_en.js'] },
  { from: 'packets_voice_engine.js', how: 'adds a script / fetch (computer voice)', files: ['packets_audio_kit.js', 'runtime_graph_delivery_policy.js', 'runtime_graph_host.js', 'engine_runtime_integrity.json', 'kokoro_tts_loader.js', 'kokoro_fast_tts_loader.js', 'piper_tts_loader.js'] },
  { from: 'kokoro_fast_tts_loader.js', how: 'fetches 10 fast on-device ONNX voice models (2.3–6.5 MB each), lexicon, and tokenizer', files: ['runtime_assets/tts/heart_v2g_noint8.onnx', 'runtime_assets/tts/hadley.onnx', 'runtime_assets/tts/everly.onnx', 'runtime_assets/tts/wren.onnx', 'runtime_assets/tts/trevor.onnx', 'runtime_assets/tts/miles.onnx', 'runtime_assets/tts/bryony.onnx', 'runtime_assets/tts/maeve.onnx', 'runtime_assets/tts/hugh.onnx', 'runtime_assets/tts/edwin.onnx', 'runtime_assets/tts/us.plx2', 'runtime_assets/tts/tokenizer.json'] },
  { from: 'packets_handoff.js', how: 'adds a script / stylesheet (one-toggle sealed QR and printable cards)', files: ['packets_qr_crypto.js', 'packets-print-cards.css', 'packets-print-cards.js'] },
  { from: 'packets-cat.js', how: 'fetch / adds a script (CAT audio pool index, Word export, and printable Sound-Wall Desk Card)', files: ['packets_cat_pools/index.json', 'packets_docx.js', 'packets_sound_wall_card.js'] },
  { from: 'packets-packs.js', how: 'adds a script (core pack builders, pre-recorded Read aloud clips, HS reading & math placement/secondary builders, math renderer, grammar & morphology audio, printable Literacy Desk Kit, Family Guide, and Word export on demand)', files: ['word_sounds_take_home_loader.js', 'packet_math_practice_builder.js', 'packet_sort_write_adapters.js', 'packet_choice_builder.js', 'packet_maze_builder.js', 'packet_manipulative_builder.js', 'packet_stem_lab_builder.js', 'packet_life_skills_builder.js', 'packet_aac_builder.js', 'packet_sel_builder.js', 'packet_playlist_builder.js', 'packets_read_aloud_manipulatives.js', 'packets_read_aloud_stem_lab.js', 'packets_read_aloud_life_skills.js', 'packets_read_aloud_sel.js', 'packets_read_aloud_choice.js', 'packets_read_aloud_math_secondary.js', 'packets_morphology_bank.js', 'packet_morphology_builder.js', 'packets_morph_context_audio.js', 'packets_comp_passages.js', 'packet_comprehension_builder.js', 'packets_grammar_bank.js', 'packet_grammar_builder.js', 'packets_gram_audio_shards/bridge.js', 'packets_gram_audio_shards/builder.js', 'packets_gram_audio_shards/advanced.js', 'packet_hs_placement_builder.js', 'packet_math_placement_builder.js', 'packet_math_secondary_builder.js', 'packets_math_render.js', 'packets_heart_words_en.js', 'packets_cognate_bridge.js', 'packets_sound_wall_card.js', 'packets_literacy_desk_cards.js', 'packets_family_note.js', 'packets_docx.js'] },
  { from: 'packets-playlist.js', how: 'adds a script (Read aloud clips, HS reading & math placement/secondary builders, math renderer, Word export, printable Family Unit Note, and optional imported-stage helpers on demand)', files: ['packets_read_aloud_manipulatives.js', 'packets_read_aloud_stem_lab.js', 'packets_read_aloud_life_skills.js', 'packets_read_aloud_sel.js', 'packets_read_aloud_choice.js', 'packets_read_aloud_math_secondary.js', 'packets_morphology_bank.js', 'packet_morphology_builder.js', 'packets_comp_passages.js', 'packet_comprehension_builder.js', 'packets_grammar_bank.js', 'packet_grammar_builder.js', 'packet_math_placement_builder.js', 'packet_math_secondary_builder.js', 'packets_math_render.js', 'word_sounds_core.js', 'packet_aac_builder.js', 'packets_family_note.js', 'packets_docx.js'] },
  { from: 'packets-morphology.js', how: 'adds a script (Word worksheet export, printable 6-Syllable & Morpheme Desk Card, Family Word-Study Slip, and lazy Morphology context audio)', files: ['packets_docx.js', 'packets_morph_context_audio.js', 'packets_literacy_desk_cards.js', 'packets_family_note.js'] },
  { from: 'packets-comprehension.js', how: 'adds scripts on demand (Word worksheet export, Morphology bank, 3-Strand Tier 1 Bundle builders, K-5 Literacy Unit Bundle builders, and optional passage audio shard index)', files: ['packets_docx.js', 'packets_morphology_bank.js', 'packet_morphology_builder.js', 'packets_grammar_bank.js', 'packet_grammar_builder.js', 'packets_k5_bundle.js', 'packets_heart_words_en.js', 'packets_vocab_bank_en.js', 'packet_vocab_builder.js', 'packet_read_along_builder.js', 'packets_cognate_bridge.js', 'packets_family_note.js', 'packets_literacy_desk_cards.js', 'packets_comp_audio_shards/index.json'] },
  { from: 'packets-grammar.js', how: 'adds a script (Word worksheet export, Writing Transfer Packet builder, printable Syntax Desk Card, Family Syntax Slip, and lazy zone Grammar audio shards)', files: ['packets_docx.js', 'packet_sort_write_adapters.js', 'packet_choice_builder.js', 'packets_literacy_desk_cards.js', 'packets_family_note.js', 'packets_gram_audio_shards/elem.js', 'packets_gram_audio_shards/bridge.js', 'packets_gram_audio_shards/builder.js', 'packets_gram_audio_shards/advanced.js'] },
  { from: 'packets-my-progress.js', how: 'adds scripts on demand (personalized 3-strand reading & math offline ZIP pack builders, math renderer, math coaching bank, and audio)', files: ['packets_math_instruction.js', 'packets_zip.js', 'word_sounds_take_home_loader.js', 'packets_morphology_bank.js', 'packet_morphology_builder.js', 'packets_morph_context_audio.js', 'packets_grammar_bank.js', 'packet_grammar_builder.js', 'packets_gram_audio_shards/bridge.js', 'packets_gram_audio_shards/builder.js', 'packets_gram_audio_shards/advanced.js', 'packets_gram_model_audio.js', 'packet_maze_builder.js', 'packets_comp_passages.js', 'packet_comprehension_builder.js', 'packets_math_render.js', 'packets_read_aloud_math_secondary.js', 'packet_math_secondary_builder.js'] },
  { from: 'packets-pathway.js', how: 'fetch / adds lazy audio shards (local word, phoneme, letter recordings, CAT pools, and lazy Pathway Kore audio shards)', files: ['word_audio_shards/index.json', 'packets_cat_pools/index.json', 'audio_bank/phonemes.json', 'audio_bank/letters.json', 'packets_pathway_audio_shards/core_rules.js', 'packets_pathway_audio_shards/powerup_rules.js', 'packets_pathway_audio_shards/minibooks.js', 'packets_pathway_audio_shards/dictation_soundwall.js'] },
  { from: 'packets-pathway.js', how: 'loads optional word, grammar, comprehension, take-home, and results-reader scripts on demand', files: [
    'word_sounds_take_home_loader.js', 'packets_results_reader.js', 'word_sounds_wordlist_en.js',
    'packets_grammar_bank.js', 'packets_comp_passages.js'] },
  { from: 'packets-pathway.js', how: 'loads local audio for picture activities on demand', files: ['packets_pathway_picture_audio.js'] },
  { from: 'packets-pathway.js', how: 'shows a local Word Sounds example after a clue', files: ['packets_pathway_word_pictures.svg'] },
  { from: 'packets-pathway.js', how: 'adds scripts on demand (1-click offline Decodable Mini-Book packet export)', files: ['packets_heart_words_en.js', 'packet_read_along_builder.js', 'packets_decodable_studio.js'] },
  { from: 'packets_pathway_recordings.js', how: 'loads the selected Guided Reading lesson, activity or extra practice recording on demand',
    files: require('../packets_pathway_recordings.js') },
  { from: 'packets-pathway.js', how: 'loads the selected Story Check audio for playback or an offline packet', files: [
    'packets_pathway_book_audio/checks_01.js', 'packets_pathway_book_audio/checks_02.js',
    'packets_pathway_book_audio/checks_03.js', 'packets_pathway_book_audio/checks_04.js',
    'packets_pathway_book_audio/checks_05.js', 'packets_pathway_book_audio/checks_06.js',
    'packets_pathway_book_audio/checks_07.js', 'packets_pathway_book_audio/checks_08.js',
    'packets_pathway_book_audio/checks_09.js', 'packets_pathway_book_audio/checks_10.js',
    'packets_pathway_book_audio/checks_11.js', 'packets_pathway_book_audio/checks_12.js',
    'packets_pathway_book_audio/checks_13.js', 'packets_pathway_book_audio/checks_14.js',
    'packets_pathway_book_audio/checks_15.js', 'packets_pathway_book_audio/checks_16.js'] },
  { from: 'packets_pathway_passage.js', how: 'looks up the requested passage in the local audio index', files: ['packets_comp_audio_shards/index.json'] },
  { from: 'packets-pathway.js', how: 'reads one group of local mini-book pages on the first request for narration', files: [
    'packets_pathway_book_audio/steps_01_04.js', 'packets_pathway_book_audio/steps_05_08.js',
    'packets_pathway_book_audio/steps_09_12.js', 'packets_pathway_book_audio/steps_13_16.js'] },
  { from: 'packets-math-pathway.js', how: 'loads one local step-range shard of Vertex AI Gemini prompt recordings on demand', files: [
    'packets_math_pathway_audio/common.js', 'packets_math_pathway_audio/steps_01_05.js',
    'packets_math_pathway_audio/steps_06_10.js', 'packets_math_pathway_audio/steps_11_14.js',
    'packets_math_pathway_audio/steps_15_18.js', 'packets_math_pathway_audio/steps_19_20.js'] },
  { from: 'packets-math-pathway.js', how: 'loads offline packet packager and optional results reader on demand', files: [
    'word_sounds_take_home_loader.js', 'packets_results_reader.js'] },
  { from: 'packets-check.js', how: 'loads check file writer, audio directions, and Word export on demand', files: [
    'word_sounds_take_home_loader.js', 'packets_check_directions.js', 'packets_docx.js'] },
  { from: 'packets-math-routines.js', how: 'lazy-loads local Gemini prompt recording shards on the live Math Routines page', files: [
    'packets_math_pathway_audio/common.js', 'packets_math_pathway_audio/steps_01_05.js',
    'packets_math_pathway_audio/steps_06_10.js', 'packets_math_pathway_audio/steps_11_14.js',
    'packets_math_pathway_audio/steps_15_18.js', 'packets_math_pathway_audio/steps_19_20.js'] },
  { from: 'packets-aac.js', how: 'adds a script (Word worksheet export) and fetches Core-Word recordings from the word store index', files: ['packets_docx.js', 'word_audio_shards/index.json'] },
  { from: 'packets-choice.js', how: 'adds a script (Word worksheet export, printable Writing Desk Card, Family Writing Slip, and on-demand Read aloud clips)', files: ['packets_docx.js', 'packets_literacy_desk_cards.js', 'packets_family_note.js', 'packets_read_aloud_choice.js'] },
  { from: 'packets-compile.js', how: 'adds a script (Word worksheet export)', files: ['packets_docx.js'] },
  { from: 'packets-life-skills.js', how: 'adds a script (Word worksheet export and on-demand Read aloud clips)', files: ['packets_docx.js', 'packets_read_aloud_life_skills.js'] },
  { from: 'packets-manipulatives.js', how: 'adds a script (Word worksheet export and on-demand Read aloud clips)', files: ['packets_docx.js', 'packets_read_aloud_manipulatives.js'] },
  { from: 'packets-math-practice.js', how: 'adds a script (Word worksheet export and standalone Math DI script modal)', files: ['packets_docx.js', 'packets_print_di_scripts.js'] },
  { from: 'packets_print_di_scripts.js', how: 'links shared print-card modal styles when opened outside packets-math-practice.html', files: ['packets-print-cards.css'] },
  { from: 'packets-math-routines.js', how: 'adds scripts on demand (editable Word worksheet & secondary mat .docx export)', files: ['packets_zip.js', 'packets_docx.js'] },
  { from: 'packets-math-pathway.js', how: 'adds a script (pre-recorded manipulative read-aloud clips on first English Listen click)', files: ['packets_read_aloud_manipulatives.js'] },
  { from: 'packets-math-placement.js', how: 'adds optional math renderer, lazy secondary spoken-math audio shard index, and Word placement check export on demand', files: ['packets_math_render.js', 'packets_math_secondary_audio_shards/index.js', 'packets_docx.js'] },
  { from: 'packets-maze.js', how: 'adds a script (Word worksheet export, Direct Instruction Teacher script, Phrase-Cued Read-Along export, and Family Reading Slip)', files: ['packets_docx.js', 'packets-print-cards.js', 'packet_read_along_builder.js', 'packets_family_note.js'] },
  { from: 'packets-open.js', how: 'registers the unified opt-in offline service worker for Packets (and recognizes legacy packets-open-sw.js)', files: ['packets-offline-sw.js', 'packets-open-sw.js'] },
  { from: 'packets-typing.js', how: 'registers the opt-in offline service worker and lazy-loads local QR encoder and optional Mailbox Lite turn-in helper on demand for packets-typing.html', anyOf: ['packets-offline-sw.js', 'packets-typing-sw.js'], files: ['packets_qr_crypto.js', 'packets_mailbox_lite_turnin.js'] },
  { from: 'packets-stem-host.js', how: 'registers the opt-in offline service worker and lazy-loads local QR encoder and optional Mailbox Lite turn-in helper on demand for zero-AI standalone STEM labs', anyOf: ['packets-offline-sw.js', 'packets-stem-sw.js'], files: ['packets_qr_crypto.js', 'packets_mailbox_lite_turnin.js'] },
  { from: 'packets-stem-suite.js', how: 'lazy-loads local QR encoder on demand when generating standalone STEM lab QR launch codes', files: ['packets_qr_crypto.js'] },
  { from: 'packets-page.js', how: 'links locally vendored accessible fonts stylesheet when page CSP allows font-src self', files: ['packets-fonts.css'] },
  { from: 'packets-class.js', how: 'adds optional passphrase vault scripts on demand when locking or unlocking class files', files: ['packets_qr_crypto.js', 'packets_rti_vault.js'] },
  { from: 'packets-class.js', how: 'adds a script (Class Mailbox setup wizard, results reader, and vocabulary builder on demand)', files: ['mailbox_script_source_module.js', 'packets_results_reader.js', 'packet_vocab_builder.js'] },
  { from: 'packets_drive_deliver.js', how: 'adds a script (DOMAIN-locked School Portal and zero-scope Mailbox Lite setup wizards on demand)', files: ['packets_domain_portal_source.js', 'packets_mailbox_lite_source.js'] },
  { from: 'packets-qr.js', how: 'adds a script (Word worksheet export)', files: ['packets_docx.js'] },
  { from: 'packets-results.js', how: 'adds a script (Word/ZIP exports, tiered math class ZIP builder, L1 phonology, language goals, private class review, and optional passphrase vault on demand)', files: ['packets_zip.js', 'packets_docx.js', 'word_sounds_take_home_loader.js', 'packets_math_render.js', 'packet_math_secondary_builder.js', 'word_sounds_phonemes_en.js', 'packets_l1_phonology.js', 'packets_language_goals.js', 'packets_learning_review.js', 'packets_learning_review_ui.js', 'packets_verify_core.js', 'packets_qr_crypto.js', 'packets_rti_vault.js'] },
  { from: 'packets-rti.js', how: 'adds scripts on demand (editable 2-Week Math RTI Plan .docx export)', files: ['packets_zip.js', 'packets_docx.js'] },
  { from: 'packets-sel.js', how: 'adds a script (Word worksheet export, on-demand Read aloud clips, and 30-week scripted advisory curriculum & 12-language family letters)', files: ['packets_docx.js', 'packets_read_aloud_sel.js', 'packets_sel_scope_sequence.js'] },
  { from: 'packets-sound-check.js', how: 'adds a script (Word worksheet export, printable Sound-Wall Desk Card, and on-demand prompt recordings)', files: ['packets_docx.js', 'packets_sound_wall_card.js', 'packets_sound_check_audio.js'] },
  { from: 'packets-stem-lab.js', how: 'adds a script (Word worksheet export and on-demand Read aloud clips)', files: ['packets_docx.js', 'packets_read_aloud_stem_lab.js'] },
  { from: 'packets_di_audio_refresher.js', how: 'adds a script (lazy DI audio shard index on demand)', files: ['packets_di_audio_shards/index.js'] },
  { from: 'packets_chain_teach_studio.js', how: 'adds scripts on demand (offline student Word Chain packet export)', files: ['word_sounds_take_home_loader.js', 'packets_heart_words_en.js'] },
  { from: 'packets_fluency_teach_studio.js', how: 'adds scripts on demand (offline student Phrase-Cued Read-Along export and printable Fluency Bookmarks)', files: ['word_sounds_take_home_loader.js', 'packet_read_along_builder.js', 'packets_literacy_desk_cards.js'] },
  { from: 'packets_spelling_teach_studio.js', how: 'adds scripts on demand (offline student Sound-Box Dictation packet export)', files: ['word_sounds_take_home_loader.js', 'packets_heart_words_en.js'] },
  { from: 'packets_sentence_teach_studio.js', how: 'adds scripts on demand (offline student Sentence Combining & Writing packet export)', files: ['word_sounds_take_home_loader.js', 'packet_sort_write_adapters.js', 'packet_choice_builder.js'] },
  { from: 'packets_vocab_teach_studio.js', how: 'adds scripts on demand (offline student Deep Vocabulary packet export)', files: ['word_sounds_take_home_loader.js', 'packet_vocab_builder.js'] },
  { from: 'packets_morphology_teach_studio.js', how: 'adds scripts on demand (offline student Morphology packet export)', files: ['word_sounds_take_home_loader.js', 'packet_morphology_builder.js'] },
  { from: 'packets-literacy-cbm.js', how: 'adds scripts on demand (1-click Phrase-Cued Read-Along and missed-word Sound-Box Dictation exports from ORF/NWF)', files: ['word_sounds_take_home_loader.js', 'packet_read_along_builder.js', 'packets_heart_words_en.js'] },
  { from: 'packets_lesson_block.js', how: 'adds script on demand (2-up printable DI Error-Correction Table Card)', files: ['packets_literacy_desk_cards.js'] },
  { from: 'packets_teach_studio_core.js', how: 'adds scripts on demand (visual math rendering, editable Word worksheet .docx export, and interactive visual practice packets)', files: ['packets_math_render.js', 'packets_zip.js', 'packets_docx.js', 'packets_math_visual_practice.js'] },
  { from: 'packets_story_trail_shard_loader.js', how: 'loads exact Story Trail recordings missing from the word store, then its index', files: [
    'packets_story_trail_words_delta.js', 'word_audio_shards/index.json',
  ] },
  { from: 'packets_story_trail.js', how: 'loads local Story Trail voices and word recordings on demand', files: [
    'packets_story_trail_kokoro_bank.js',
    'packets_story_trail_sounds.js', 'packets_story_trail_companion.js', 'packets_story_trail_examples.js',
    'packets_story_trail_vocab_apply.js', 'packets_story_trail_riddles.js', 'packets_story_trail_glossary.js', 'packets_story_trail_listening.js', 'packets_story_trail_listening_ext.js', 'packets_story_trail_passages_ext.js',
    'packets_story_trail_books.js', 'packets_story_trail_readback.js',
    'packets_story_trail_words_1.js', 'packets_story_trail_words_2.js', 'packets_story_trail_words_3.js', 'packets_story_trail_words_4.js',
    'packets_story_trail_words_5.js', 'packets_story_trail_words_6.js', 'packets_story_trail_words_7.js', 'packets_story_trail_words_8.js',
    'packets_story_trail_words_9.js', 'packets_story_trail_words_10.js',
    'packets_story_trail_harbor.js',
    'packets_story_trail_oren.js', 'packets_story_trail_oren_phonics.js', 'packets_story_trail_oren_vocab.js', 'packets_story_trail_oren_math.js',
    'packets_story_trail_bram.js', 'packets_story_trail_bram_phonics.js', 'packets_story_trail_bram_vocab.js', 'packets_story_trail_bram_math.js',
    'packets_story_trail_tessa.js', 'packets_story_trail_tessa_phonics.js', 'packets_story_trail_tessa_vocab.js', 'packets_story_trail_tessa_math.js',
    'packets_story_trail_linden.js', 'packets_story_trail_linden_phonics.js', 'packets_story_trail_linden_vocab.js', 'packets_story_trail_linden_math.js',
    'packets_story_trail_cora.js', 'packets_story_trail_cora_phonics.js', 'packets_story_trail_cora_vocab.js', 'packets_story_trail_cora_math.js',
    // Reading passages that play recordings from other Packets pages.
    'packets_story_trail_comp_reads.js',
    'packets_pathway_book_audio/steps_01_04.js', 'packets_pathway_book_audio/steps_05_08.js',
    'packets_pathway_book_audio/steps_09_12.js', 'packets_pathway_book_audio/steps_13_16.js',
  ] },
  { from: 'packets_story_trail_shard_loader.js', how: 'loads Story Trail delta word audio on demand', files: ['packets_story_trail_words_delta.js'] },
];
// Lists the pages read, and the files they name.
const INDEXES = [
  { from: 'packets_story_trail_shard_loader.js', list: 'word_audio_shards/index.json', how: 'Story Trail recordings for selected words', kind: 'word-audio-index' },
  { from: 'packets-make.js', list: 'word_audio_shards/index.json', how: 'the word store: fetches only the files its index names', kind: 'word-audio-index' },
  { from: 'packets-aac.js', list: 'word_audio_shards/index.json', how: 'AAC Core-Word recordings from the word store', kind: 'word-audio-index' },
  { from: 'packets-cat.js', list: 'packets_cat_pools/index.json', how: 'pre-session mixed-level CAT audio pools (one loaded before Start)', kind: 'cat-pool-index' },
  { from: 'word_sounds_symbols_en.js', how: 'picture shards ("url" in its shard list), fetched by packets-make.js, packets-read-along.js, packets_vocab_media.js', kind: 'url-list' },
  { from: 'packets_vocab_bank_en.js', how: 'vocabulary bank shards ("url"), fetched by its load()/loadLetter()', kind: 'url-list' },
  { from: 'reading_symbols_ext_en.js', how: 'more picture shards ("url"), fetched through its fetchFn', kind: 'url-list' },
  { from: 'packets_voice_engine.js', list: 'engine_runtime_integrity.json', graph: 'piper', how: 'verified Piper runtime for non-English Read-along recordings', kind: 'runtime-graph' },
  { from: 'packets_voice_engine.js', list: 'engine_runtime_integrity.json', graph: 'kokoro', how: 'the checked voice runtime (graph "kokoro") that kokoro_tts_loader.js starts with __alloCreateVerifiedWorker; fetched from this site first (runtime_graph_delivery_policy.js)', kind: 'runtime-graph' },
  { from: 'packets_voice_engine.js', list: 'engine_runtime_integrity.json', graph: 'ort121', loader: 'kokoro_fast_tts_loader.js', how: 'the checked ONNX runtime (graph "ort121") that kokoro_fast_tts_loader.js starts with __alloCreateVerifiedWorker for Heart Fast (~2.3 MB) English speech', kind: 'runtime-graph' },
  { from: 'packets_di_audio_shards/index.js', how: 'lazy per-studio DI audio shards ("url" in its shard list), loaded on first audio click by packets_di_audio_refresher.js', kind: 'url-list' },
  { from: 'packets_math_routines_audio_shards/index.js', how: 'lazy strand-sharded Visual Math Lessons read-aloud audio shards ("url" in its shard list), loaded on demand by packets-math-routines.js', kind: 'url-list' },
  { from: 'packets_math_secondary_audio_shards/index.js', how: 'lazy strand-sharded Secondary & Placement read-aloud audio shards ("url" in its shard list), loaded on demand by packets-math-secondary.js and packets-math-placement.js', kind: 'url-list' },
  { from: 'packets-comprehension.js', list: 'packets_comp_audio_shards/index.json', how: 'optional pre-recorded sentence-synced comprehension passage audio shards', kind: 'comp-audio-index' },
];
// Quoted addresses of files in this repository that a copied script names but the Packets pages never load.
const NOT_LOADED = {
  'audio_bank/words.json@packets-make.js': 'a comment: the maker uses word_audio_shards/ instead of the 11 MB bank',
  'audio_bank/words.json@packets-symbol-runner.js': 'legacy fallback only; all built-in Symbol Runner word pools are 100% covered by word_audio_shards/index.json',
  'packets_gram_model_audio.js@packets-my-progress.js': 'unreachable fallback retired in favor of packets_gram_audio_shards/{bridge,builder,advanced}.js (all 24 grammar units have valid zones)',
  'packets_story_trail_words_1.js@packets_story_trail.js': 'legacy shard fallback; packets-story-trail.html loads packets_story_trail_shard_loader.js (word_audio_shards/ + packets_story_trail_words_delta.js) covering 100% of clips',
  'packets_story_trail_words_2.js@packets_story_trail.js': 'legacy shard fallback; packets-story-trail.html loads packets_story_trail_shard_loader.js (word_audio_shards/ + packets_story_trail_words_delta.js) covering 100% of clips',
  'packets_story_trail_words_3.js@packets_story_trail.js': 'legacy shard fallback; packets-story-trail.html loads packets_story_trail_shard_loader.js (word_audio_shards/ + packets_story_trail_words_delta.js) covering 100% of clips',
  'packets_story_trail_words_4.js@packets_story_trail.js': 'legacy shard fallback; packets-story-trail.html loads packets_story_trail_shard_loader.js (word_audio_shards/ + packets_story_trail_words_delta.js) covering 100% of clips',
  'packets_story_trail_words_5.js@packets_story_trail.js': 'legacy shard fallback; packets-story-trail.html loads packets_story_trail_shard_loader.js (word_audio_shards/ + packets_story_trail_words_delta.js) covering 100% of clips',
  'packets_story_trail_words_6.js@packets_story_trail.js': 'legacy shard fallback; packets-story-trail.html loads packets_story_trail_shard_loader.js (word_audio_shards/ + packets_story_trail_words_delta.js) covering 100% of clips',
  'packets_story_trail_words_7.js@packets_story_trail.js': 'legacy shard fallback; packets-story-trail.html loads packets_story_trail_shard_loader.js (word_audio_shards/ + packets_story_trail_words_delta.js) covering 100% of clips',
  'packets_story_trail_words_8.js@packets_story_trail.js': 'legacy shard fallback; packets-story-trail.html loads packets_story_trail_shard_loader.js (word_audio_shards/ + packets_story_trail_words_delta.js) covering 100% of clips',
  'packets_story_trail_words_9.js@packets_story_trail.js': 'legacy shard fallback; packets-story-trail.html loads packets_story_trail_shard_loader.js (word_audio_shards/ + packets_story_trail_words_delta.js) covering 100% of clips',
  'packets_story_trail_words_10.js@packets_story_trail.js': 'legacy shard fallback; packets-story-trail.html loads packets_story_trail_shard_loader.js (word_audio_shards/ + packets_story_trail_words_delta.js) covering 100% of clips',
  'data/vendor/fonts/source.json': 'a comment naming where the embedded fonts came from',
  'data/word_sounds_blocklist_en.txt': 'a comment naming the source list',
  'word_sounds_module.js': 'a comment naming the app module a rule was copied from',
  'student_analytics_module.js': 'a comment naming the app module a rule was copied from',
  'math_fluency_module.js': 'a comment naming the app module a rule was copied from',
  'word_audio_kokoro_bank.json@packets_sound_check_audio.js': 'provenance source label in the sound-check audio manifest; never fetched by the page',
  'kokoro_fast_tts_loader.js@packets-math-routines.js': 'guarded by cspBlocksNeuralTts on packets-math-routines.html (connect-src none); neural TTS loader is only copied via packets_voice_engine.js',
  'mathlive_loader.js@stem_lab/stem_tool_algebracas.js': 'guarded by typeof window.__alloLoadPlugin === function (main app plugin loader only; never defined or loaded on standalone offline packets-algebra.html)',
};
// Other sites the pages may contact (never copied). For the report and docs/packets-own-site.md.
const OTHER_SITES = [
  { site: 'huggingface.co (and its *.hf.co file servers)', pages: ['packets-voice.html', 'packets-read-along.html'], when: 'the selected Kokoro or Piper model after the teacher presses "Get the voice"' },
  { site: 'alloflow-cdn.pages.dev', pages: ['packets-voice.html', 'packets-read-along.html'], when: 'only if this site\'s copy of the voice runtime does not arrive (runtime_graph_delivery_policy.js tries this site first)' },
  { site: 'globalsymbols.com, api.openverse.org, commons/thumb/upload.wikimedia.org', pages: ['packets-pictures.html'], when: 'a picture search the teacher starts (packets-pictures.js, word_picture_matcher.js)' },
  { site: 'api.dictionaryapi.dev', pages: ['packets-vocab-lookup.html'], when: 'a word the teacher looks up (packets-vocab-lookup.js)' },
  { site: 'script.google.com, script.googleusercontent.com', pages: ['packets-open.html', 'packets-class.html', 'packets-lesson.html', 'packets-drive.html', 'packets-typing.html', 'packets-graphcalc.html', 'packets-algebra.html', 'packets-stats.html', 'packets-calculus.html', 'packets-physics.html', 'packets-optics.html', 'packets-magnetism.html', 'packets-chemistry.html', 'packets-genetics.html', 'packets-dna.html', 'packets-pathway.html', 'packets-math-pathway.html', 'packets-district-console.html', 'packets-story-trail.html'], when: 'a student file made with a Class Mailbox or optional teacher-attached Mailbox Lite link sends its encrypted results, a teacher uses private links or District Progress Hub sync, or a teacher sends a saved file to Google Drive / Docs / Slides / Sheets / Forms' },
  { site: 'api.alloflow.dev', pages: ['packets-feedback.html'], when: 'a teacher ticks the confirmation box and presses Send on Send feedback (packets-feedback.js)' },
  { site: 'github.com', pages: ['packets.html', 'packets-about.html', 'packets-it.html'], when: 'plain links, followed only when pressed' },
];
// Device features, all off but where a page needs one (the page reads the code that asks for it).
const PERMISSIONS = ['camera', 'microphone', 'geolocation', 'payment', 'usb', 'serial', 'hid', 'bluetooth', 'midi', 'magnetometer', 'gyroscope', 'accelerometer', 'display-capture', 'xr-spatial-tracking', 'browsing-topics'];
const ALLOW = {
  'pae-study.html': { microphone: 'Optional, local civics answer recording for playback during one question' },
  'packets-qr.html': { camera: 'packets-qr.js asks for the camera to read a sealed QR code (getUserMedia video)' },
  'packets-make.html': { microphone: 'packets-words.js records a word for My words (getUserMedia audio, MediaRecorder)' },
  'packets-read-along.html': { microphone: 'packets-read-along.js records the teacher reading each sentence (getUserMedia audio, MediaRecorder)' },
  'packets-pathway.html': { microphone: 'packets_pathway_reading_tools.js offers optional local playback during an oral reading observation (getUserMedia audio, MediaRecorder). Only an explicit private backpack export can include voice.' },
  'packets-literacy-cbm.html': { microphone: 'Optional, local in-memory oral reading fluency recording for teacher WCPM review (getUserMedia audio, MediaRecorder)' },
  'packets-story-trail.html': { microphone: 'Optional, local in-memory Story Trail read-aloud recording for self-playback (getUserMedia audio, MediaRecorder)' },
};
// Never copied, whatever names it.
const EXCLUDED = [/(^|\/)\.codex-artifacts(\/|$)/i, /(^|\/)\.env(\.|$)/i, /\.(key|pem|p12|pfx)$/i, /credential/i, /secret/i, /(^|\/)tests?\//i, /(^|\/)reports\//i,
  /(^|\/)docs\/drafts\//i, /(^|\/)node_modules\//i, /(^|\/)\.git(\/|$)/i, /(^|\/)\.claude\//i, /\.(map|log)$/i];
// Optional outbound-network helper pages omitted by --offline-only for air-gapped district hosting.
const OUTBOUND_OPTIONAL_PAGES = ['packets-pictures.html', 'packets-vocab-lookup.html', 'packets-voice.html', 'packets-feedback.html', 'packets-drive.html'];
// Hugging Face-only TTS runtime graphs & loaders omitted by --offline-only (local ort121 + Fast ONNX voices stay included).
const OFFLINE_OMITTED_RUNTIME_GRAPHS = new Set(['kokoro', 'piper']);
const OFFLINE_OMITTED_RUNTIME_FILES = new Set(['kokoro_tts_loader.js', 'piper_tts_loader.js']);
// Optional extra ONNX voice models omitted by --slim-voices (keeps default heart_v2g_noint8.onnx + lexicon + tokenizer; saves ~46.95 MiB).
const SLIM_OMITTED_VOICES = new Set([
  'runtime_assets/tts/hadley.onnx',
  'runtime_assets/tts/everly.onnx',
  'runtime_assets/tts/wren.onnx',
  'runtime_assets/tts/trevor.onnx',
  'runtime_assets/tts/miles.onnx',
  'runtime_assets/tts/bryony.onnx',
  'runtime_assets/tts/maeve.onnx',
  'runtime_assets/tts/hugh.onnx',
  'runtime_assets/tts/edwin.onnx',
]);
// All script.google.com-enabled pages stamped & verified with <meta name="alloflow-mailbox-domain"> in Mode B domain-locked builds.
const MAILBOX_DOMAIN_PAGES = [
  'packets-class.html',
  'packets-lesson.html',
  'packets-drive.html',
  'packets-pathway.html',
  'packets-math-pathway.html',
  'packets-story-trail.html',
  'packets-district-console.html',
];
const LICENSES = ['LICENSE', 'THIRD_PARTY_LICENSES.md'];

const rel = (p) => p.split(path.sep).join('/');
const sha256 = (buf) => crypto.createHash('sha256').update(buf).digest('hex');
const isLocal = (v) => !!v && !/^[a-z][a-z0-9+.-]*:/i.test(v) && !v.startsWith('//') && !v.startsWith('#');
const clean = (v) => v.split('#')[0].split('?')[0].replace(/^\.\//, '');
function lineOf(text, needle) { const at = text.indexOf(needle); return at < 0 ? 0 : text.slice(0, at).split('\n').length; }
function isFile(p) { try { return fs.statSync(path.join(ROOT, p)).isFile(); } catch (_) { return false; } }
function read(p) { return fs.readFileSync(path.join(ROOT, p), 'utf8'); }
function fail(msg) { const e = new Error(msg); e.packetsSite = true; throw e; }

// What goes in the folder: { files: Map(path -> [reasons]), runtime: [...], external: [...], pages: [...] }
function plan(options) {
  const opt = options || {};
  const allPages = fs.readdirSync(ROOT).filter((f) => /^packets[\w-]*\.html$/.test(f)).sort();
  let pages = opt.pages ? allPages.filter((p) => opt.pages.includes(p)) : allPages;
  if (opt.offlineOnly) pages = pages.filter((p) => !OUTBOUND_OPTIONAL_PAGES.includes(p));
  const isSubset = !!opt.pages || !!opt.offlineOnly;
  if (!pages.includes('packets.html')) fail('packets.html (the front door, copied as index.html) must be among the pages.');
  const files = new Map();
  const runtime = [];
  const external = new Map();
  const missing = [];
  let mathStudioRequested = false;
  const add = (p, why) => { if (!files.has(p)) files.set(p, []); files.get(p).push(why); };
  const want = (p, why) => { if (isFile(p)) add(p, why); else missing.push(p + ' (' + why + ')'); };
  for (const page of pages) {
    add(page, 'page');
    const html = read(page);
    html.split('\n').forEach((ln, i) => {
      for (const m of ln.matchAll(/<(script|link|img|a|source|audio|video|iframe)\b[^>]*?\s(src|href)="([^"]*)"/gi)) {
        const v = m[3];
        if (!isLocal(v)) { if (/^https?:/i.test(v)) { const host = new URL(v).host; external.set(host + ' <- ' + page, { host, page, how: m[1] + ' ' + m[2] }); } continue; }
        const p = clean(v);
        if (p === '' || p === './') continue; // "./": the folder's own front door (index.html)
        if (p.startsWith('math-studio/')) { mathStudioRequested = true; continue; } // generated bundle built by dev-tools/math-di-studio/build.cjs
        if (/^packets[\w-]*\.html$/.test(p) && !pages.includes(p) && isSubset) continue; // a subset build leaves other pages out
        want(p, page + ':' + (i + 1) + ' <' + m[1].toLowerCase() + ' ' + m[2] + '>');
      }
    });
  }
  // Style sheets: url() and @import.
  for (const p of [...files.keys()].filter((f) => f.endsWith('.css'))) {
    const css = read(p);
    for (const m of css.matchAll(/url\(\s*['"]?([^'")]+)['"]?\s*\)|@import\s+['"]([^'"]+)['"]/g)) {
      const v = m[1] || m[2];
      if (isLocal(v) && !/^data:/i.test(v)) want(clean(v), p + ':' + lineOf(css, v) + ' (css)');
    }
  }
  const loadsOf = (from) => files.has(from);
  // A script added at run time is itself followed below, so its own RUNTIME entries apply too.
  let grew = true;
  const seenRuntime = new Set();
  while (grew) {
    grew = false;
    for (const entry of RUNTIME) {
      if (!loadsOf(entry.from) || seenRuntime.has(entry)) continue;
      seenRuntime.add(entry);
      grew = true;
      const text = read(entry.from);
      const findLine = (f) => {
        // The first line that names it in code (not in a comment); also allow dynamic shard dir prefix like 'packets_gram_audio_shards/' + z + '.js'.
        const dirPrefix = f.includes('/') ? f.slice(0, f.lastIndexOf('/') + 1) : '';
        return text.split('\n').findIndex((ln) => {
          if (/^\s*(\/\/|\*|\/\*)/.test(ln)) return false;
          if (ln.includes("'" + f + "'") || ln.includes('"' + f + '"')) return true;
          return !!(dirPrefix && (ln.includes("'" + dirPrefix + "'") || ln.includes('"' + dirPrefix + '"')));
        }) + 1;
      };
      for (const f of (entry.files || [])) {
        if (opt.offlineOnly && OFFLINE_OMITTED_RUNTIME_FILES.has(f)) continue;
        if (opt.slimVoices && SLIM_OMITTED_VOICES.has(f)) continue;
        const line = findLine(f);
        if (!line) fail(entry.from + ' no longer names ' + f + ': read it again and update RUNTIME in dev-tools/build_packets_site.cjs.');
        runtime.push({ file: f, from: entry.from + ':' + line, how: entry.how });
        want(f, entry.from + ':' + line + ' (' + entry.how + ')');
      }
      if (Array.isArray(entry.anyOf) && entry.anyOf.length) {
        const matched = [];
        for (const f of entry.anyOf) {
          const line = findLine(f);
          if (line) {
            matched.push({ f, line });
            runtime.push({ file: f, from: entry.from + ':' + line, how: entry.how });
            want(f, entry.from + ':' + line + ' (' + entry.how + ')');
          }
        }
        if (!matched.length) fail(entry.from + ' no longer names any of ' + entry.anyOf.join(', ') + ': read it again and update RUNTIME in dev-tools/build_packets_site.cjs.');
      }
    }
  }
  for (const declaration of INDEXES) {
    // A smaller site can omit the maker or CAT page and still use the same
    // recordings in Guided Reading. Follow the script that actually loads the list.
    let idx = declaration;
    if (!loadsOf(idx.from) && ['word-audio-index', 'cat-pool-index', 'comp-audio-index'].includes(idx.kind)) {
      const source = RUNTIME.find((entry) => loadsOf(entry.from) && entry.files.includes(idx.list));
      if (source) idx = { ...idx, from: source.from };
    }
    if (!loadsOf(idx.from)) continue;
    const text = read(idx.from);
    if (idx.kind === 'word-audio-index') {
      if (!files.has(idx.list)) continue;
      const index = JSON.parse(read(idx.list));
      if (index.format !== 'alloflow-word-audio-index/1' || !index.shards) fail(idx.list + ' is not a word store index.');
      const dir = path.posix.dirname(idx.list);
      const names = Object.values(index.shards).map((s) => s.file);
      names.forEach((n) => { if (!/^[a-z0-9_][a-z0-9_-]*\.json$/.test(n)) fail(idx.list + ' names an odd file: ' + n); want(dir + '/' + n, idx.list + ' (' + idx.how + ')'); });
      runtime.push({ file: dir + '/<' + names.length + ' files named by index.json>', from: idx.from + ':' + lineOf(text, idx.list), how: idx.how });
    } else if (idx.kind === 'cat-pool-index') {
      if (!files.has(idx.list)) continue;
      const index = JSON.parse(read(idx.list));
      if (index.format !== 'alloflow-cat-pool-index/1' || !Array.isArray(index.pools)) fail(idx.list + ' is not a CAT pool index.');
      const dir = path.posix.dirname(idx.list);
      const names = index.pools.map((p) => p.file);
      names.forEach((n) => { if (!/^[a-z0-9_][a-z0-9_-]*\.json$/.test(n)) fail(idx.list + ' names an odd file: ' + n); want(dir + '/' + n, idx.list + ' (' + idx.how + ')'); });
      runtime.push({ file: dir + '/<' + names.length + ' files named by index.json>', from: idx.from + ':' + lineOf(text, idx.list), how: idx.how });
    } else if (idx.kind === 'comp-audio-index') {
      if (!files.has(idx.list)) continue;
      const index = JSON.parse(read(idx.list));
      if (index.format !== 'alloflow-comp-audio-shards/1' || !index.passages) fail(idx.list + ' is not a comprehension audio shard index.');
      const dir = path.posix.dirname(idx.list);
      const names = Object.values(index.passages).map((p) => p.file);
      names.forEach((n) => { if (!/^[a-z0-9_][a-z0-9_-]*\.json$/.test(n)) fail(idx.list + ' names an odd file: ' + n); want(dir + '/' + n, idx.list + ' (' + idx.how + ')'); });
      runtime.push({ file: dir + '/<' + names.length + ' files named by index.json>', from: idx.from + ':' + lineOf(text, idx.list), how: idx.how });
    } else if (idx.kind === 'url-list') {
      const urls = [...new Set([...text.matchAll(/"url":"([^"]+)"/g)].map((m) => m[1]).filter(isLocal))];
      if (!urls.length) fail(idx.from + ' names no shard files any more: update INDEXES.');
      urls.forEach((u) => want(u, idx.from + ' (' + idx.how + ')'));
      runtime.push({ file: urls.length + ' shards: ' + [...new Set(urls.map((u) => path.posix.dirname(u)))].join(', '), from: idx.from + ':' + lineOf(text, '"url":"' + urls[0] + '"'), how: idx.how });
    } else if (idx.kind === 'runtime-graph') {
      if (opt.offlineOnly && OFFLINE_OMITTED_RUNTIME_GRAPHS.has(idx.graph)) continue;
      if (!files.has(idx.list)) continue;
      const cat = JSON.parse(read(idx.list));
      const graph = cat.graphs && cat.graphs[idx.graph];
      if (!graph) fail(idx.list + ' has no graph ' + idx.graph + '.');
      const ids = new Set();
      const walk = (id) => { if (ids.has(id)) return; const a = cat.assets[id]; if (!a) fail(idx.list + ' names no asset ' + id); ids.add(id); (a.parts || []).concat(a.dependencies || []).forEach(walk); };
      graph.assets.forEach(walk);
      for (const id of ids) { const a = cat.assets[id]; if (a.path) want(a.path, idx.list + ' graph ' + idx.graph + ' (' + idx.how + ')'); }
      const loaderFile = idx.loader || (idx.graph + '_tts_loader.js');
      const loaderMarker = idx.graph === 'piper' ? "__alloLoadVerifiedRuntime('piper'" : ("__alloCreateVerifiedWorker('" + idx.graph + "'");
      runtime.push({ file: [...ids].map((id) => cat.assets[id].path).filter(Boolean).join(', '), from: loaderFile + ':' + lineOf(read(loaderFile), loaderMarker), how: idx.how });
    }
  }
  for (const f of LICENSES) want(f, 'license');
  for (const f of fs.readdirSync(path.join(ROOT, 'licenses')).sort()) if (isFile('licenses/' + f)) want('licenses/' + f, 'license');
  if (missing.length) fail('A page or script names a file that is not in the repository:\n  ' + missing.join('\n  '));
  for (const p of files.keys()) if (EXCLUDED.some((re) => re.test(p))) fail('Refusing to copy ' + p + ': it matches a private or test path (' + files.get(p)[0] + ').');
  // Drift: a quoted address of a repository file, on a line that is not a comment, in a copied script, that is not copied.
  const unknown = [];
  for (const p of [...files.keys()].filter((f) => f.endsWith('.js') && !f.startsWith('vendor/') && !/\.min\.js$/.test(f))) {
    if (isSubset && /^packets-[a-z-]+-sw\.js$/.test(p)) continue; // modular SW manifests reference packs outside a subset build
    read(p).split('\n').forEach((ln, i) => {
      const code = ln.trim();
      if (/^(\/\/|\*|\/\*)/.test(code)) return;
      for (const m of ln.matchAll(/['"`]([A-Za-z0-9_][\w\-./]*\.(?:js|json|css|svg|png|webp|jpe?g|gif|woff2?|ttf|mp3|wav|ogg|wasm|mjs|data|onnx|txt))['"`]/g)) {
        const v = m[1];
        if (v.includes('//') || files.has(v) || !isFile(v)) continue;
        if (isSubset && /^packets[\w-]*\.html$/.test(v)) continue; // a subset build leaves other pages out
        if (opt.offlineOnly && OFFLINE_OMITTED_RUNTIME_FILES.has(v)) continue;
        if (opt.slimVoices && SLIM_OMITTED_VOICES.has(v)) continue;
        if (NOT_LOADED[v] || NOT_LOADED[v + '@' + p]) continue;
        // Inside a comment at the end of a line.
        const before = ln.slice(0, m.index);
        if (/\/\/[^'"]*$/.test(before) || /\/\*[^*]*$/.test(before)) continue;
        unknown.push(p + ':' + (i + 1) + ' names ' + v);
      }
    });
  }
  if (unknown.length) fail('A copied script names a repository file that is not copied. Add it to RUNTIME if a page loads it, or to NOT_LOADED with the reason:\n  ' + unknown.join('\n  '));
  return { pages, files, runtime, external: [...external.values()], mathStudio: mathStudioRequested && pages.includes('packets-math-studio.html') };
}

function headersText(pages, opts) {
  const httpLan = !!(opts && opts.httpLan);
  const off = (allow) => PERMISSIONS.map((f) => f + '=' + (allow && allow[f] ? '(self)' : '()')).join(', ');
  const out = [
    '# AlloFlow Packets, its own site. Written by dev-tools/build_packets_site.cjs: change that script, not this file.',
    '# No Packets page is shown in a frame by another page, by another Packets page, or by the AlloFlow app (the app',
    '# opens Packets in a tab). Open a practice file and Try it show a student file in a frame of their own (srcdoc and',
    '# blob:), which frame-ancestors of the page does not reach. So framing is refused everywhere.',
    '# Each page carries its own Content-Security-Policy (a meta tag); nothing here replaces it.',
    '/*',
    '  X-Frame-Options: DENY',
    "  Content-Security-Policy: frame-ancestors 'none'",
    '  X-Content-Type-Options: nosniff',
    '  Referrer-Policy: no-referrer',
  ];
  if (!httpLan) out.push('  Strict-Transport-Security: max-age=31536000; includeSubDomains');
  out.push(
    '# Device features: all off, but the camera on Collect by sealed QR and the microphone on pages that record.',
    '# Cloudflare serves /packets-qr.html at /packets-qr, so each page has both rules; "/" is index.html (the front door).'
  );
  const rule = (route, allow) => { out.push(route, '  Permissions-Policy: ' + off(allow), '  Cache-Control: no-cache'); };
  for (const page of pages) {
    const allow = ALLOW[page];
    if (allow) Object.keys(allow).forEach((f) => out.push('# ' + page + ' ' + f + ': ' + allow[f]));
    rule('/' + page.replace(/\.html$/, ''), allow);
    rule('/' + page, allow);
  }
  rule('/', null);
  rule('/index.html', null);
  if (pages.includes('packets-math-studio.html')) rule('/math-studio/*', null);
  out.push(
    '# Static asset caching: immutable content/audio shards and verified runtimes; revalidated page scripts and styles.',
    '/word_audio_shards/*',
    '  Cache-Control: public, max-age=31536000, immutable',
    '/packets_vocab/*',
    '  Cache-Control: public, max-age=31536000, immutable',
    '/packets_vocab_ext/*',
    '  Cache-Control: public, max-age=31536000, immutable',
    '/packets_cat_pools/*',
    '  Cache-Control: public, max-age=31536000, immutable',
    '/word_sounds_symbols/*',
    '  Cache-Control: public, max-age=31536000, immutable',
    '/packets_meaning_audio/*',
    '  Cache-Control: public, max-age=31536000, immutable',
    '/packets_comp_audio_shards/*',
    '  Cache-Control: public, max-age=86400, stale-while-revalidate=604800',
    '/packets_pathway_audio_shards/*',
    '  Cache-Control: public, max-age=86400, stale-while-revalidate=604800',
    '/packets_math_routines_audio_shards/*',
    '  Cache-Control: public, max-age=86400, stale-while-revalidate=604800',
    '/packets_math_secondary_audio_shards/*',
    '  Cache-Control: public, max-age=86400, stale-while-revalidate=604800',
    '/stem_lab/*.js',
    '  Cache-Control: public, max-age=86400, stale-while-revalidate=604800',
    '/vendor/*',
    '  Cache-Control: public, max-age=31536000, immutable',
    '/runtime_assets/*',
    '  Cache-Control: public, max-age=31536000, immutable',
    '/*.js',
    '  Cache-Control: public, max-age=0, must-revalidate',
    '/packets*-sw.js',
    '  Cache-Control: no-store, no-cache, must-revalidate, max-age=0',
    '/*.css',
    '  Cache-Control: public, max-age=0, must-revalidate',
    '/audio_bank/*',
    '  Cache-Control: public, max-age=86400, stale-while-revalidate=604800',
    '/audio_bank*.json',
    '  Cache-Control: public, max-age=86400, stale-while-revalidate=604800'
  );
  return out.join('\n') + '\n';
}

const VANITY_REDIRECTS = [
  ['/sound-check', 'packets-sound-check.html'],
  ['/word-reading-cat', 'packets-cat.html'],
  ['/sound-skills-guide', 'packets-sound-skills-guide.html'],
  ['/literacy-cbm', 'packets-literacy-cbm.html'],
  ['/typing', 'packets-typing.html'],
  ['/typing-vpat', 'packets-typing-vpat.html'],
  ['/vpat', 'packets-vpat.html'],
  ['/desk-cards', 'packets-desk-cards.html'],
  ['/graphcalc', 'packets-graphcalc.html'],
  ['/algebra', 'packets-algebra.html'],
  ['/stats', 'packets-stats.html'],
  ['/optics', 'packets-optics.html'],
  ['/magnetism', 'packets-magnetism.html'],
  ['/physics', 'packets-physics.html'],
  ['/chemistry', 'packets-chemistry.html'],
  ['/genetics', 'packets-genetics.html'],
  ['/dna', 'packets-dna.html'],
  ['/calculus', 'packets-calculus.html'],
  ['/stem-suite', 'packets-stem-suite.html'],
  ['/pilot', 'packets-pilot-kit.html'],
  ['/projector', 'packets-projector.html'],
];

// Pages that declare connect-src 'self' only alongside optional external hosts (and never fetch from 'self').
const ZERO_FETCH_SELF_PAGES = new Set([
  'packets-typing.html',
  'packets-graphcalc.html',
  'packets-algebra.html',
  'packets-stats.html',
  'packets-calculus.html',
  'packets-physics.html',
  'packets-optics.html',
  'packets-magnetism.html',
  'packets-chemistry.html',
  'packets-genetics.html',
  'packets-dna.html',
]);

function deployConfigs(pages, opts) {
  const httpLan = !!(opts && opts.httpLan);
  const included = new Set(Array.isArray(pages) ? pages : []);
  const activeRedirects = VANITY_REDIRECTS.filter(([, page]) => included.has(page));
  const off = (allow) => PERMISSIONS.map((f) => f + '=' + (allow && allow[f] ? '(self)' : '()')).join(', ');
  const basePerm = off(null);
  const hstsLine = httpLan ? '' : 'Strict-Transport-Security: max-age=31536000; includeSubDomains';

  // 1. Nginx snippet
  const nginxBaseHeaders = [
    'add_header X-Frame-Options "DENY" always;',
    'add_header Content-Security-Policy "frame-ancestors \'none\'; object-src \'none\'; base-uri \'none\'" always;',
    'add_header X-Content-Type-Options "nosniff" always;',
    'add_header Referrer-Policy "no-referrer" always;',
  ];
  if (!httpLan) nginxBaseHeaders.push('add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;');
  const nginx = [
    '# AlloFlow Packets — Nginx self-hosting server snippet (generated by dev-tools/build_packets_site.cjs).',
    '# Include inside your server {} block pointing root at this built site folder.',
    ...nginxBaseHeaders,
    'add_header Permissions-Policy "' + basePerm + '" always;',
    '',
    'location ~* ^/packets[a-z0-9-]*-sw\\.js$ {',
    ...nginxBaseHeaders.map((h) => '  ' + h),
    '  add_header Cache-Control "no-store, no-cache, must-revalidate, max-age=0" always;',
    '}',
    'location ^~ /vendor/ {',
    ...nginxBaseHeaders.map((h) => '  ' + h),
    '  add_header Cache-Control "public, max-age=31536000, immutable" always;',
    '}',
    'location ^~ /stem_lab/ {',
    ...nginxBaseHeaders.map((h) => '  ' + h),
    '  add_header Cache-Control "public, max-age=86400, stale-while-revalidate=604800" always;',
    '}',
  ];
  for (const [page, allow] of Object.entries(ALLOW)) {
    if (!included.has(page)) continue;
    const stem = page.replace(/\.html$/, '');
    nginx.push(
      'location ~* ^/' + stem + '(\\.html)?$ {',
      ...nginxBaseHeaders.map((h) => '  ' + h),
      '  add_header Permissions-Policy "' + off(allow) + '" always;',
      '  add_header Cache-Control "no-cache" always;',
      '}'
    );
  }
  for (const [from, page] of activeRedirects) {
    nginx.push('location = ' + from + ' { return 302 /' + page + '; }');
  }

  // 2. Apache .htaccess
  const apache = [
    '# AlloFlow Packets — Apache .htaccess (generated by dev-tools/build_packets_site.cjs).',
    '<IfModule mod_headers.c>',
    '  Header always set X-Frame-Options "DENY"',
    '  Header always set Content-Security-Policy "frame-ancestors \'none\'; object-src \'none\'; base-uri \'none\'"',
    '  Header always set X-Content-Type-Options "nosniff"',
    '  Header always set Referrer-Policy "no-referrer"',
    ...(httpLan ? [] : ['  Header always set Strict-Transport-Security "max-age=31536000; includeSubDomains"']),
    '  Header always set Permissions-Policy "' + basePerm + '"',
    '  <FilesMatch "^packets[a-z0-9-]*-sw\\.js$">',
    '    Header always set Cache-Control "no-store, no-cache, must-revalidate, max-age=0"',
    '  </FilesMatch>',
  ];
  for (const [page, allow] of Object.entries(ALLOW)) {
    if (!included.has(page)) continue;
    const stem = page.replace(/\.html$/, '');
    apache.push(
      '  <FilesMatch "^' + stem + '(\\.html)?$">',
      '    Header always set Permissions-Policy "' + off(allow) + '"',
      '    Header always set Cache-Control "no-cache"',
      '  </FilesMatch>'
    );
  }
  apache.push('</IfModule>');
  for (const [from, page] of activeRedirects) {
    apache.push('Redirect 302 ' + from + ' /' + page);
  }

  // 3. Caddyfile
  const caddy = [
    '# AlloFlow Packets — Caddyfile snippet (generated by dev-tools/build_packets_site.cjs).',
    'header {',
    '  X-Frame-Options "DENY"',
    '  Content-Security-Policy "frame-ancestors \'none\'; object-src \'none\'; base-uri \'none\'"',
    '  X-Content-Type-Options "nosniff"',
    '  Referrer-Policy "no-referrer"',
    ...(httpLan ? [] : ['  Strict-Transport-Security "max-age=31536000; includeSubDomains"']),
    '  Permissions-Policy "' + basePerm + '"',
    '}',
    '@packets_sw path_regexp ^/packets[a-z0-9-]*-sw\\.js$',
    'header @packets_sw Cache-Control "no-store, no-cache, must-revalidate, max-age=0"',
    '@stem_js path /stem_lab/*.js',
    'header @stem_js Cache-Control "public, max-age=86400, stale-while-revalidate=604800"',
    '@vendor_assets path /vendor/*',
    'header @vendor_assets Cache-Control "public, max-age=31536000, immutable"',
  ];
  for (const [page, allow] of Object.entries(ALLOW)) {
    if (!included.has(page)) continue;
    const stem = page.replace(/\.html$/, '');
    const mName = '@allow_' + stem.replace(/[^a-z0-9_]/gi, '_');
    caddy.push(
      mName + ' path /' + stem + ' /' + page,
      'header ' + mName + ' Permissions-Policy "' + off(allow) + '"'
    );
  }
  for (const [from, page] of activeRedirects) {
    caddy.push('redir ' + from + ' /' + page + ' 302');
  }

  // 4. IIS web.config
  const xmlEsc = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const iis = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<!-- AlloFlow Packets — IIS web.config (generated by dev-tools/build_packets_site.cjs). -->',
    '<configuration>',
    '  <system.webServer>',
    '    <httpProtocol>',
    '      <customHeaders>',
    '        <add name="X-Frame-Options" value="DENY" />',
    '        <add name="Content-Security-Policy" value="frame-ancestors \'none\'; object-src \'none\'; base-uri \'none\'" />',
    '        <add name="X-Content-Type-Options" value="nosniff" />',
    '        <add name="Referrer-Policy" value="no-referrer" />',
    ...(httpLan ? [] : ['        <add name="Strict-Transport-Security" value="max-age=31536000; includeSubDomains" />']),
    '        <add name="Permissions-Policy" value="' + xmlEsc(basePerm) + '" />',
    '      </customHeaders>',
    '    </httpProtocol>',
    ...(activeRedirects.length ? [
      '    <rewrite>',
      '      <rules>',
      ...activeRedirects.map(([from, page], idx) => [
        '        <rule name="PacketsVanity_' + idx + '" stopProcessing="true">',
        '          <match url="^' + from.replace(/^\//, '') + '/?$" />',
        '          <action type="Redirect" url="/' + page + '" redirectType="Found" />',
        '        </rule>',
      ].join('\n')),
      '      </rules>',
      '    </rewrite>',
    ] : []),
    '  </system.webServer>',
  ];
  for (const [page, allow] of Object.entries(ALLOW)) {
    if (!included.has(page)) continue;
    iis.push(
      '  <location path="' + page + '">',
      '    <system.webServer>',
      '      <httpProtocol>',
      '        <customHeaders>',
      '          <remove name="Permissions-Policy" />',
      '          <add name="Permissions-Policy" value="' + xmlEsc(off(allow)) + '" />',
      '        </customHeaders>',
      '      </httpProtocol>',
      '    </system.webServer>',
      '  </location>'
    );
  }
  iis.push('</configuration>');
  void hstsLine;

  return {
    'deploy/nginx.conf': nginx.join('\n') + '\n',
    'deploy/apache.htaccess': apache.join('\n') + '\n',
    'deploy/Caddyfile': caddy.join('\n') + '\n',
    'deploy/web.config': iis.join('\n') + '\n',
  };
}

function redirectsText(pages) {
  const included = new Set(Array.isArray(pages) ? pages : []);
  const lines = [
    '# AlloFlow Packets standalone vanity redirects (generated by dev-tools/build_packets_site.cjs).',
  ];
  for (const [from, page] of VANITY_REDIRECTS) {
    if (included.has(page)) lines.push(from + ' /' + page + ' 302');
  }
  return lines.join('\n') + '\n';
}

function checkOut(outArg) {
  if (!outArg || outArg === true) fail('Say where to build: --out=<folder> (outside this repository, or a git-ignored path in it).');
  const out = path.resolve(String(outArg));
  const fromRepo = path.relative(ROOT, out);
  const inside = fromRepo === '' || (!fromRepo.startsWith('..') && !path.isAbsolute(fromRepo));
  if (path.parse(out).root === out) fail('Refusing to build into a drive root: ' + out);
  if (fromRepo === '') fail('Refusing to build into the repository itself.');
  const upFromOut = path.relative(out, ROOT);
  if (!upFromOut.startsWith('..') && !path.isAbsolute(upFromOut)) fail('Refusing to build into a folder that holds the repository: ' + out);
  if (inside) {
    let ignored = false;
    try { execFileSync('git', ['check-ignore', '-q', '--', rel(fromRepo) + '/'], { cwd: ROOT, stdio: 'ignore' }); ignored = true; } catch (_) { ignored = false; }
    if (!ignored) fail('Refusing to build into ' + out + ': it is inside the repository and git does not ignore it (git check-ignore).');
  }
  return out;
}

// The meaning recordings (2026-11-23) are not in the repository: dev-tools/build_packets_meaning_audio.cjs makes them
// outside it, and --meaning-audio=<that folder> copies its index.json and the m-XXXX.json files the index names into
// packets_meaning_audio/ (what packets_vocab_media.js fetches). Without it, the site reads meanings with the device voice.
const MEANING_DIR = 'packets_meaning_audio';
function copyMeaningAudio(dir, out, entries, log) {
  const src = path.resolve(dir), indexFile = path.join(src, 'index.json');
  if (!fs.existsSync(indexFile)) fail('--meaning-audio: no index.json in ' + src);
  const index = JSON.parse(fs.readFileSync(indexFile, 'utf8'));
  if (index.format !== 'alloflow-meaning-audio-index/1' || !index.buckets || typeof index.buckets !== 'object') fail('--meaning-audio: ' + indexFile + ' is not a meaning recording index');
  const names = Object.keys(index.buckets).sort();
  for (const n of names) if (!/^m-[0-9a-f]{4}$/.test(n)) fail('--meaning-audio: the index names an odd file: ' + n);
  fs.mkdirSync(path.join(out, MEANING_DIR), { recursive: true });
  const put = (file, dest) => {
    const b = fs.readFileSync(file);
    if (b.length > MAX_FILE_BYTES) fail(file + ' is ' + b.length + ' bytes; Cloudflare Pages takes at most 25 MiB for one file.');
    fs.writeFileSync(path.join(out, dest), b);
    if (!fs.readFileSync(path.join(out, dest)).equals(b)) fail('The copy of ' + file + ' differs from the file.');
    entries.push({ path: dest, bytes: b.length, sha256: sha256(b) });
  };
  let clips = 0;
  for (const n of names) {
    const file = path.join(src, n + '.json');
    if (!fs.existsSync(file)) fail('--meaning-audio: the index names ' + n + '.json, which is not in ' + src);
    const shard = JSON.parse(fs.readFileSync(file, 'utf8'));
    if (shard.format !== 'alloflow-meaning-audio-shard/1' || !shard.clips || typeof shard.clips !== 'object') fail('--meaning-audio: ' + file + ' is not a meaning recording file');
    clips += Object.keys(shard.clips).length;
    put(file, MEANING_DIR + '/' + n + '.json');
  }
  put(indexFile, MEANING_DIR + '/index.json');
  log('  Meaning recordings: ' + clips + ' in ' + names.length + ' files, from ' + src + '.');
}

function validateDistrictRtiKey(raw) {
  const key = String(raw || '').trim();
  if (!key) fail('--district-rti-key requires a valid AFPK1 public key (generate one with node dev-tools/make_rti_district_key.cjs).');
  const qr = require(path.join(ROOT, 'packets_qr_crypto.js'));
  const parsed = qr.parsePublicKey(key);
  if (!parsed || parsed.kdf) fail('--district-rti-key is not a valid AFPK1 X25519 public key.');
  return key;
}

const DOMAIN_RE = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/;
const OAUTH_CLIENT_ID_RE = /^[A-Za-z0-9._-]+\.apps\.googleusercontent\.com$/;
const ACCOUNT_ID_RE = /^[A-Za-z0-9_-]{1,160}$/;
const DISTRICT_CONFIG_KEYS = new Set(['kind', 'version', 'districtName', 'rtiDistrictPublicKey', 'allowedMailboxDomain', 'classroomOAuth', 'progressHub']);
const CLASSROOM_OAUTH_KEYS = new Set(['enabled', 'reviewedDeployment', 'clientId', 'allowedOrigins', 'allowedAccountIds']);

function loadDistrictConfig(source) {
  let raw = source;
  if (typeof source === 'string') {
    const abs = path.resolve(source);
    if (!fs.existsSync(abs)) fail('--district-config file not found: ' + abs);
    try {
      raw = JSON.parse(fs.readFileSync(abs, 'utf8').replace(/^\uFEFF/, ''), (k, v) =>
        (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v
      );
    } catch (e) {
      fail('--district-config could not be parsed as JSON: ' + (e && e.message ? e.message : String(e)));
    }
  }
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    fail('--district-config must be a JSON object.');
  }
  for (const key of Object.keys(raw)) {
    if (!DISTRICT_CONFIG_KEYS.has(key)) fail('--district-config has an unrecognized key: ' + key);
  }
  const out = { rtiDistrictPublicKey: null, allowedMailboxDomain: null, classroomOAuth: null };
  if (raw.progressHub != null) {
    out.progressHub = require('../packets_district_setup.js').validateProgressHub(raw.progressHub);
    if (!out.progressHub) fail('--district-config progressHub requires a public HTTPS endpoint and no secret fields.');
  }
  if (raw.rtiDistrictPublicKey != null && String(raw.rtiDistrictPublicKey).trim() !== '') {
    out.rtiDistrictPublicKey = validateDistrictRtiKey(raw.rtiDistrictPublicKey);
  }
  if (raw.allowedMailboxDomain != null && String(raw.allowedMailboxDomain).trim() !== '') {
    const dom = String(raw.allowedMailboxDomain).trim().toLowerCase();
    if (!DOMAIN_RE.test(dom)) fail('--district-config allowedMailboxDomain must be a valid domain name (e.g. school.edu).');
    out.allowedMailboxDomain = dom;
  }
  if (raw.classroomOAuth != null) {
    const oa = raw.classroomOAuth;
    if (!oa || typeof oa !== 'object' || Array.isArray(oa)) fail('--district-config classroomOAuth must be an object.');
    for (const k of Object.keys(oa)) {
      if (!CLASSROOM_OAUTH_KEYS.has(k)) fail('--district-config classroomOAuth has an unrecognized key: ' + k);
    }
    if (oa.enabled === true) {
      if (oa.reviewedDeployment !== true) fail('--district-config classroomOAuth.reviewedDeployment must be true when enabled is true.');
      if (typeof oa.clientId !== 'string' || !OAUTH_CLIENT_ID_RE.test(oa.clientId)) {
        fail('--district-config classroomOAuth.clientId must be a valid Google OAuth client ID (*.apps.googleusercontent.com).');
      }
      if (!Array.isArray(oa.allowedOrigins) || !oa.allowedOrigins.length) {
        fail('--district-config classroomOAuth.allowedOrigins must list at least one HTTPS (or localhost) origin.');
      }
      const origins = oa.allowedOrigins.map((o) => {
        if (typeof o !== 'string') fail('--district-config classroomOAuth.allowedOrigins must contain strings.');
        let parsed;
        try { parsed = new URL(o); } catch (_) { fail('--district-config classroomOAuth.allowedOrigins has an invalid URL: ' + o); }
        const safe = parsed.protocol === 'https:' || (parsed.protocol === 'http:' && ['localhost', '127.0.0.1', '[::1]'].includes(parsed.hostname));
        if (!safe || parsed.origin !== o) fail('--district-config classroomOAuth.allowedOrigins must use bare HTTPS (or localhost) origins without trailing slashes: ' + o);
        return o;
      });
      let accountIds = [];
      if (oa.allowedAccountIds !== undefined) {
        if (!Array.isArray(oa.allowedAccountIds) || oa.allowedAccountIds.length > 250 ||
            !oa.allowedAccountIds.every((id) => typeof id === 'string' && ACCOUNT_ID_RE.test(id))) {
          fail('--district-config classroomOAuth.allowedAccountIds must be an array of up to 250 valid account ID strings.');
        }
        accountIds = oa.allowedAccountIds.slice();
      }
      out.classroomOAuth = {
        enabled: true,
        reviewedDeployment: true,
        clientId: oa.clientId,
        allowedOrigins: origins,
        allowedAccountIds: accountIds,
      };
    }
  }
  return out;
}

function stripExternalCspHosts(html, opts) {
  const downgradeZeroFetchSelf = !!(opts && opts.downgradeZeroFetchSelf);
  const allowLoopback = !!(opts && opts.allowLoopbackHub);
  return String(html || '').replace(
    /(<meta\b[^>]*http-equiv=["']Content-Security-Policy["'][^>]*\bcontent=")([^"]*)(")/gi,
    function (_, before, policy, after) {
      const directives = policy.split(';').map((raw) => raw.trim()).filter(Boolean).map((dir) => {
        const tokens = dir.split(/\s+/);
        const name = tokens[0];
        let kept = tokens.slice(1).filter((tok) => {
          if (!/^https?:\/\//i.test(tok)) return true;
          if (allowLoopback && /^http:\/\/(?:localhost|127\.0\.0\.1)(?::(?:\d+|\*))?(?:\/.*)?$/i.test(tok)) return true;
          return false;
        });
        if (downgradeZeroFetchSelf && name.toLowerCase() === 'connect-src' && kept.length === 1 && kept[0] === "'self'") {
          kept = ["'none'"];
        }
        if (!kept.length && tokens.length > 1) kept.push("'none'");
        return kept.length ? (name + ' ' + kept.join(' ')) : name;
      });
      return before + directives.join('; ') + after;
    }
  );
}

function build(options) {
  const opt = options || {};
  const out = checkOut(opt.out);
  const dc = opt.districtConfig ? loadDistrictConfig(opt.districtConfig) : null;
  const districtRtiKey = opt.districtRtiKey ? validateDistrictRtiKey(opt.districtRtiKey) : (dc && dc.rtiDistrictPublicKey ? dc.rtiDistrictPublicKey : null);
  const allowedMailboxDomain = dc && dc.allowedMailboxDomain ? dc.allowedMailboxDomain : null;
  const classroomOAuth = (!opt.offlineOnly && dc && dc.classroomOAuth && dc.classroomOAuth.enabled === true) ? dc.classroomOAuth : null;
  const log = opt.quiet ? () => {} : (s) => console.log(s);
  const p = plan({ pages: opt.pages, offlineOnly: !!opt.offlineOnly, slimVoices: !!opt.slimVoices });
  if (fs.existsSync(out)) {
    const there = fs.readdirSync(out);
    if (there.length) {
      if (!there.includes(MANIFEST)) fail('Refusing to empty ' + out + ': it has files and no ' + MANIFEST + ' (not a folder this script made).');
      fs.rmSync(out, { recursive: true, force: true });
    }
  }
  fs.mkdirSync(out, { recursive: true });
  const entries = [];
  const copy = (src, dest) => {
    const from = path.join(ROOT, src);
    const to = path.join(out, dest);
    const st = fs.statSync(from);
    if (st.size > MAX_FILE_BYTES) fail(src + ' is ' + st.size + ' bytes; Cloudflare Pages takes at most 25 MiB (' + MAX_FILE_BYTES + ') for one file.');
    fs.mkdirSync(path.dirname(to), { recursive: true });
    // An optional local Lab build may reuse immutable media from a prior test
    // release. Always compare against the current source, including linked files.
    if (!opt.reuseMedia || !opt.reuseMedia(src, from, to)) fs.copyFileSync(from, to);
    const a = fs.readFileSync(from), b = fs.readFileSync(to);
    if (!a.equals(b)) fail('The copy of ' + src + ' differs from the file.');
    entries.push({ path: dest, bytes: b.length, sha256: sha256(b) });
  };
  for (const f of [...p.files.keys()].sort()) copy(f, f);
  copy('packets.html', 'index.html');
  if (p.pages.includes('packets-reading-plan.html')) {
    // Use the clean copies above, before district settings or other site-only changes.
    // Only the site's download script receives the link. The kit itself stays standalone.
    const { buildKit, audioDownload, recordingFiles, EDITION } = require('./build_packets_reading_kit.cjs');
    const archive = buildKit(out);
    if (archive.length > MAX_FILE_BYTES) fail('The reading teacher kit exceeds the single-file limit.');
    const digest = sha256(archive);
    const file = 'packets-reading-pilot-' + digest.slice(0, 16) + '.zip';
    const script = 'packets-reading-download.js';
    const idx = entries.findIndex(e => e.path === script);
    if (idx < 0) fail('Reading plans is missing its download script.');
    const src = fs.readFileSync(path.join(out, script), 'utf8');
    const marker = 'var kit = null;';
    if (src.split(marker).length !== 2) fail('Check the reading kit download marker in ' + script);
    const config = { file, bytes: archive.length, version: EDITION };
    if (p.pages.includes('packets-pathway.html') && recordingFiles().every(file => p.files.has(file))) {
      config.integrity = 'sha256-' + Buffer.from(digest, 'hex').toString('base64');
      config.audio = audioDownload(entries, archive.length);
    }
    const code = Buffer.from(src.replace(marker, 'var kit = ' + JSON.stringify(config) + ';'));
    fs.writeFileSync(path.join(out, file), archive, { flag: 'wx' });
    fs.writeFileSync(path.join(out, script), code);
    entries.push({ path: file, bytes: archive.length, sha256: digest });
    entries[idx] = { path: script, bytes: code.length, sha256: sha256(code) };
    log('  Offline reading teacher kit ' + EDITION + ' available from Reading plans.');
  }
  // Standalone readers linked by the front door participate in both offline
  // verification and route policy, including when building a page subset.
  const extraHeaderPages = ['allopedia-k3.html', 'pae-study.html'].filter((file) => p.files.has(file));
  if (opt.offlineOnly) {
    const offlineMeta = '<meta name="alloflow-offline-only" content="1">';
    let stampedCount = 0;
    let tightenedCspCount = 0;
    for (const page of p.pages.concat(extraHeaderPages, ['index.html'])) {
      const pagePath = path.join(out, page);
      if (!fs.existsSync(pagePath)) continue;
      const html = fs.readFileSync(pagePath, 'utf8');
      let updated = html;
      if (!updated.includes('name="alloflow-offline-only"')) {
        updated = updated.includes('<meta name="referrer" content="no-referrer">')
          ? updated.replace('<meta name="referrer" content="no-referrer">', '<meta name="referrer" content="no-referrer">\n' + offlineMeta)
          : updated.replace('</head>', offlineMeta + '\n</head>');
      }
      const stripped = stripExternalCspHosts(updated, {
        downgradeZeroFetchSelf: ZERO_FETCH_SELF_PAGES.has(page),
        allowLoopbackHub: !!opt.allowLoopbackHub,
      });
      if (stripped !== updated) {
        tightenedCspCount++;
        updated = stripped;
      }
      if (updated === html) continue;
      const buf = Buffer.from(updated, 'utf8');
      fs.writeFileSync(pagePath, buf);
      const idx = entries.findIndex((e) => e.path === page);
      if (idx >= 0) entries[idx] = { path: page, bytes: buf.length, sha256: sha256(buf) };
      stampedCount++;
    }
    log('  Air-gapped Mode A marker stamped into ' + stampedCount + ' built HTML page(s)' +
      (tightenedCspCount ? ' (stripped external CSP origins from ' + tightenedCspCount + ' page(s)).' : '.'));
  }
  if (districtRtiKey && p.pages.includes('packets-rti.html')) {
    const rtiPath = path.join(out, 'packets-rti.html');
    const rtiHtml = fs.readFileSync(rtiPath, 'utf8');
    const metaRe = /<meta\s+name="alloflow-rti-district-key"\s+content="[^"]*">/;
    if (!metaRe.test(rtiHtml)) fail('packets-rti.html is missing the alloflow-rti-district-key meta tag.');
    const updated = rtiHtml.replace(metaRe, '<meta name="alloflow-rti-district-key" content="' + districtRtiKey + '">');
    const buf = Buffer.from(updated, 'utf8');
    fs.writeFileSync(rtiPath, buf);
    const idx = entries.findIndex((e) => e.path === 'packets-rti.html');
    if (idx >= 0) entries[idx] = { path: 'packets-rti.html', bytes: buf.length, sha256: sha256(buf) };
    log('  District RTI recovery public key configured in built packets-rti.html.');
  }
  if (allowedMailboxDomain) {
    const lockedPages = [];
    for (const page of MAILBOX_DOMAIN_PAGES) {
      if (!p.pages.includes(page)) continue;
      const pagePath = path.join(out, page);
      const html = fs.readFileSync(pagePath, 'utf8');
      const metaRe = /<meta\s+name="alloflow-mailbox-domain"\s+content="[^"]*">/;
      if (!metaRe.test(html)) fail(page + ' is missing the alloflow-mailbox-domain meta tag.');
      const updated = html.replace(metaRe, '<meta name="alloflow-mailbox-domain" content="' + allowedMailboxDomain + '">');
      const buf = Buffer.from(updated, 'utf8');
      fs.writeFileSync(pagePath, buf);
      const idx = entries.findIndex((e) => e.path === page);
      if (idx >= 0) entries[idx] = { path: page, bytes: buf.length, sha256: sha256(buf) };
      lockedPages.push(page);
    }
    if (lockedPages.length) log('  School mailbox domain locked to ' + allowedMailboxDomain + ' in: ' + lockedPages.join(', ') + '.');
  }
  if (classroomOAuth) {
    for (const f of ['classroom-import.html', 'classroom_import_service.js', 'classroom_import_app.js']) copy(f, f);
    const cfgJs = [
      '/* Generated by dev-tools/build_packets_site.cjs --district-config for this district deployment. */',
      '(function () {',
      "  'use strict';",
      '  const config = Object.freeze({',
      '    enabled: true,',
      '    reviewedDeployment: true,',
      '    clientId: ' + JSON.stringify(classroomOAuth.clientId) + ',',
      '    allowedOrigins: Object.freeze(' + JSON.stringify(classroomOAuth.allowedOrigins) + '),',
      '    allowedAccountIds: Object.freeze(' + JSON.stringify(classroomOAuth.allowedAccountIds) + ')',
      '  });',
      "  if (typeof window === 'object' && window) window.ALLOFLOW_CLASSROOM_IMPORT_CONFIG = config;",
      '}());',
      ''
    ].join('\n');
    const cfgBuf = Buffer.from(cfgJs, 'utf8');
    fs.writeFileSync(path.join(out, 'classroom_import_config.js'), cfgBuf);
    entries.push({ path: 'classroom_import_config.js', bytes: cfgBuf.length, sha256: sha256(cfgBuf) });
    extraHeaderPages.push('classroom-import.html');
    log('  Teacher-only Google Classroom import helper configured in build output (repo copy untouched).');
  }
  if (p.mathStudio && opt.mathStudio !== false) {
    const studioOut = path.join(out, 'math-studio');
    execFileSync(process.execPath, [path.join(ROOT, 'dev-tools', 'math-di-studio', 'build.cjs'), studioOut], { cwd: ROOT, stdio: 'pipe' });
    const walkStudio = (dir, prefix) => {
      for (const ent of fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => (a.name < b.name ? -1 : 1))) {
        const full = path.join(dir, ent.name);
        const relPath = prefix + '/' + ent.name;
        if (ent.isDirectory()) walkStudio(full, relPath);
        else if (ent.isFile()) {
          const b = fs.readFileSync(full);
          if (b.length > MAX_FILE_BYTES) fail(relPath + ' is ' + b.length + ' bytes; Cloudflare Pages takes at most 25 MiB for one file.');
          entries.push({ path: relPath, bytes: b.length, sha256: sha256(b) });
        }
      }
    };
    walkStudio(studioOut, 'math-studio');
    log('  Math Intervention Studio bundle built into math-studio/.');
  }
  if (opt.meaningAudio) copyMeaningAudio(String(opt.meaningAudio), out, entries, log);
  const headers = headersText(p.pages.concat(extraHeaderPages), { httpLan: !!opt.httpLan });
  fs.writeFileSync(path.join(out, '_headers'), headers);
  entries.push({ path: '_headers', bytes: Buffer.byteLength(headers), sha256: sha256(Buffer.from(headers)) });
  const redirects = redirectsText(p.pages);
  fs.writeFileSync(path.join(out, '_redirects'), redirects);
  entries.push({ path: '_redirects', bytes: Buffer.byteLength(redirects), sha256: sha256(Buffer.from(redirects)) });
  const configs = deployConfigs(p.pages.concat(extraHeaderPages), { httpLan: !!opt.httpLan });
  for (const [cfgPath, cfgText] of Object.entries(configs)) {
    const dest = path.join(out, cfgPath);
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    const cfgBuf = Buffer.from(cfgText, 'utf8');
    fs.writeFileSync(dest, cfgBuf);
    entries.push({ path: cfgPath, bytes: cfgBuf.length, sha256: sha256(cfgBuf) });
  }
  entries.sort((x, y) => (x.path < y.path ? -1 : x.path > y.path ? 1 : 0));
  const shaSumsText = entries.map((e) => e.sha256 + '  ' + e.path).join('\n') + '\n';
  const shaSumsBuf = Buffer.from(shaSumsText, 'utf8');
  fs.writeFileSync(path.join(out, 'SHA256SUMS'), shaSumsBuf);
  entries.push({ path: 'SHA256SUMS', bytes: shaSumsBuf.length, sha256: sha256(shaSumsBuf) });
  entries.sort((x, y) => (x.path < y.path ? -1 : x.path > y.path ? 1 : 0));
  const count = entries.length + 1;
  if (count > MAX_FILES) fail(count + ' files; Cloudflare Pages takes at most ' + MAX_FILES + ' in one project.');
  const total = entries.reduce((s, e) => s + e.bytes, 0);
  const manifestOtherSites = opt.offlineOnly
    ? OTHER_SITES
        .filter((s) => /plain links/i.test(s.when))
        .map((s) => ({ ...s, pages: s.pages.filter((pg) => p.pages.includes(pg)) }))
        .filter((s) => s.pages.length)
    : OTHER_SITES;
  const manifest = { kind: 'alloflow-packets-site/1', built: new Date().toISOString(), source: 'dev-tools/build_packets_site.cjs',
    offlineOnly: !!opt.offlineOnly, ...(opt.offlineOnly && opt.allowLoopbackHub ? { allowLoopbackHub: true } : {}), ...(opt.slimVoices ? { slimVoices: true } : {}), files: entries.length, bytes: total,
    runtime: p.runtime, otherSites: manifestOtherSites, entries };
  fs.writeFileSync(path.join(out, MANIFEST), JSON.stringify(manifest, null, 1) + '\n');
  log('Built ' + out);
  log('  ' + count + ' files (with ' + MANIFEST + '), ' + total + ' bytes (' + (total / 1048576).toFixed(1) + ' MiB) besides the manifest.');
  log('  Largest:');
  entries.slice().sort((x, y) => y.bytes - x.bytes).slice(0, 10).forEach((e) => log('    ' + (e.bytes / 1048576).toFixed(2).padStart(7) + ' MiB  ' + e.path));
  log('  Loaded at run time (read from the code):');
  p.runtime.forEach((r) => log('    ' + r.from + '  ' + r.file + '  [' + r.how + ']'));
  log('  Other sites the pages may contact (not copied):');
  manifestOtherSites.forEach((s) => log('    ' + s.site + ' <- ' + s.pages.join(', ') + ': ' + s.when));
  return { out, count, total, entries, plan: p, headers, redirects };
}

function inspectMeaningAudio(dir) {
  const src = path.resolve(dir), indexFile = path.join(src, 'index.json');
  if (!fs.existsSync(indexFile)) fail('--meaning-audio: no index.json in ' + src);
  const index = JSON.parse(fs.readFileSync(indexFile, 'utf8'));
  if (index.format !== 'alloflow-meaning-audio-index/1' || !index.buckets || typeof index.buckets !== 'object') fail('--meaning-audio: ' + indexFile + ' is not a meaning recording index');
  const names = Object.keys(index.buckets).sort();
  let bytes = fs.statSync(indexFile).size, maxBytes = bytes, clips = 0;
  for (const n of names) {
    if (!/^m-[0-9a-f]{4}$/.test(n)) fail('--meaning-audio: the index names an odd file: ' + n);
    const file = path.join(src, n + '.json');
    if (!fs.existsSync(file)) fail('--meaning-audio: the index names ' + n + '.json, which is not in ' + src);
    const st = fs.statSync(file);
    if (st.size > MAX_FILE_BYTES) fail(file + ' is ' + st.size + ' bytes; Cloudflare Pages takes at most 25 MiB for one file.');
    if (st.size > maxBytes) maxBytes = st.size;
    bytes += st.size;
    clips += Number(index.buckets[n]) || 0;
  }
  return { src, files: names.length + 1, shards: names.length, clips, bytes, maxBytes };
}

if (require.main === module) {
  const arg = (name) => { const hit = process.argv.slice(2).find((a) => a === '--' + name || a.startsWith('--' + name + '=')); return hit ? (hit.includes('=') ? hit.slice(hit.indexOf('=') + 1) : true) : null; };
  try {
    if (arg('plan')) {
      const p = plan({
        pages: arg('pages') ? String(arg('pages')).split(',').filter(Boolean) : undefined,
        offlineOnly: !!arg('offline-only'),
        slimVoices: !!arg('slim-voices'),
      });
      if (arg('district-rti-key')) validateDistrictRtiKey(arg('district-rti-key'));
      if (arg('district-config')) loadDistrictConfig(String(arg('district-config')));
      let repoBytes = 0;
      for (const f of p.files.keys()) repoBytes += fs.statSync(path.join(ROOT, f)).size;
      repoBytes += fs.statSync(path.join(ROOT, 'packets.html')).size;
      const meanArg = arg('meaning-audio');
      const mean = meanArg ? inspectMeaningAudio(String(meanArg)) : null;
      // +4 for index.html, _headers, _redirects, and packets-site-manifest.json
      const totalFiles = p.files.size + 4 + (mean ? mean.files : 0);
      const totalBytes = repoBytes + (mean ? mean.bytes : 0);
      if (totalFiles > MAX_FILES) fail(totalFiles + ' files; Cloudflare Pages takes at most ' + MAX_FILES + ' in one project.');
      console.log('Packets site plan OK (' + p.pages.length + ' pages)');
      console.log('  Site files: ' + (p.files.size + 4) + ' (' + (repoBytes / 1048576).toFixed(1) + ' MiB)');
      if (mean) console.log('  Meaning audio: ' + mean.clips + ' clips in ' + mean.files + ' files (' + (mean.bytes / 1048576).toFixed(1) + ' MiB; largest shard ' + (mean.maxBytes / 1024).toFixed(1) + ' KB)');
      console.log('  Total: ' + totalFiles + ' / ' + MAX_FILES + ' Cloudflare Pages file limit (' + (totalBytes / 1048576).toFixed(1) + ' MiB)');
    } else {
      const built = build({
        out: arg('out'),
        meaningAudio: arg('meaning-audio'),
        offlineOnly: !!arg('offline-only'),
        httpLan: !!arg('http-lan'),
        allowLoopbackHub: !!arg('allow-loopback-hub'),
        slimVoices: !!arg('slim-voices'),
        districtRtiKey: arg('district-rti-key') || undefined,
        districtConfig: arg('district-config') ? String(arg('district-config')) : undefined,
      });
      if (arg('with-teaching-kit')) {
        const kit = require('./build_packets_teaching_kit.cjs');
        const kitDir = path.join(built.out, 'teacher-kit');
        const res = kit.writeFolder(kitDir, { site: true, compact: !!arg('compact-kit') });
        console.log('Included offline teaching kit at ' + kitDir + ' (version ' + res.version + ', ' + res.entries.length + ' files).');
      }
    }
  } catch (e) { console.error(e.packetsSite ? 'build_packets_site: ' + e.message : e); process.exitCode = 1; }
}
module.exports = { plan, build, headersText, redirectsText, deployConfigs, stripExternalCspHosts, checkOut, copyMeaningAudio, inspectMeaningAudio, validateDistrictRtiKey, loadDistrictConfig, OUTBOUND_OPTIONAL_PAGES, ZERO_FETCH_SELF_PAGES, VANITY_REDIRECTS, OFFLINE_OMITTED_RUNTIME_GRAPHS, OFFLINE_OMITTED_RUNTIME_FILES, SLIM_OMITTED_VOICES, MAILBOX_DOMAIN_PAGES, MEANING_DIR, RUNTIME, INDEXES, OTHER_SITES, PERMISSIONS, ALLOW, EXCLUDED, MANIFEST, MAX_FILES, MAX_FILE_BYTES };
