// 1-Click K-5 Literacy Unit Bundle Builder (.zip).
// Generates a complete offline K-5 literacy unit from a single passage (curated or custom):
//   01-Word-Study-and-Phonics.html        (Morphology or Heart Words orthographic practice)
//   02-Deep-Vocabulary-Practice.html      (Frayer preview + Deep semantic vocabulary tasks)
//   03-Phrase-Cued-Read-Along.html        (Phrase-cued fluency read-along with Cold/Warm & Prosody self-check)
//   04-Guided-Comprehension-and-Writing.html (Comprehension + Graphic Organizer + RACE/OREO/Retell writing)
//   TEACHER-ONLY-Guide-and-Answer-Key.txt (Separated teacher guide, word list, answer key & oral prompts)
// Zero AI, zero network, strict CSP, UMD (window.AlloPacketK5Bundle / module.exports).
(function (root) {
  'use strict';

  var VERSION = 'alloflow-k5-bundle/1.0.0';
  var MAX_TEXT_CHARS = 4000;

  var STOPWORDS = {
    about: 1, above: 1, after: 1, again: 1, against: 1, almost: 1, along: 1, also: 1, always: 1, among: 1,
    around: 1, because: 1, before: 1, behind: 1, below: 1, between: 1, could: 1, during: 1, every: 1, first: 1,
    found: 1, great: 1, having: 1, house: 1, large: 1, later: 1, little: 1, might: 1, never: 1, night: 1,
    often: 1, other: 1, place: 1, right: 1, round: 1, school: 1, should: 1, since: 1, small: 1, sound: 1,
    still: 1, study: 1, their: 1, there: 1, these: 1, thing: 1, think: 1, those: 1, three: 1, through: 1,
    today: 1, together: 1, under: 1, until: 1, water: 1, where: 1, which: 1, while: 1, white: 1, whole: 1,
    without: 1, world: 1, would: 1, write: 1, years: 1, young: 1,
  };

  function slugOf(text) {
    var s = String(text || 'k5-literacy-unit').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40);
    return s || 'k5-literacy-unit';
  }

  function cleanText(val, max) {
    return String(val == null ? '' : val).replace(/\r\n?/g, '\n').trim().slice(0, max || MAX_TEXT_CHARS);
  }

  function uniqueWordsInText(text) {
    var m = String(text || '').toLowerCase().match(/[a-z]{2,}/g) || [];
    var seen = Object.create(null);
    var out = [];
    for (var i = 0; i < m.length; i++) {
      var w = m[i];
      if (!seen[w]) {
        seen[w] = true;
        out.push(w);
      }
    }
    return out;
  }

  function extractPassageVocabWords(passageObj, fullText, vocabBank, limit) {
    var cap = limit || 8;
    var out = [];
    var seen = Object.create(null);
    var addIfInBank = function (word) {
      var w = String(word || '').toLowerCase().replace(/[^a-z-]/g, '').trim();
      if (!w || w.length < 3 || seen[w] || out.length >= cap) return;
      if (vocabBank && typeof vocabBank.senses === 'function') {
        var senses = vocabBank.senses(w);
        if (!Array.isArray(senses) || !senses.length) return;
      } else if (vocabBank && vocabBank.WORDS && !Object.prototype.hasOwnProperty.call(vocabBank.WORDS, w)) {
        return;
      }
      seen[w] = true;
      out.push(w);
    };

    if (passageObj && Array.isArray(passageObj.vocab)) {
      passageObj.vocab.forEach(function (v) { addIfInBank(v && (v.word || v.w)); });
    }
    var words = uniqueWordsInText(fullText);
    words.sort(function (a, b) { return b.length - a.length; });
    for (var i = 0; i < words.length && out.length < cap; i++) {
      var w = words[i];
      if (w.length < 5 || STOPWORDS[w]) continue;
      addIfInBank(w);
    }
    if (out.length < 4) {
      for (var j = 0; j < words.length && out.length < cap; j++) {
        var w2 = words[j];
        if (w2.length < 4) continue;
        addIfInBank(w2);
      }
    }
    return out;
  }

  function extractHeartWordsForPassage(fullText, heartWordsApi, count) {
    var cap = count || 8;
    if (!heartWordsApi || !Array.isArray(heartWordsApi.HEART_WORDS)) return [];
    var textSet = Object.create(null);
    uniqueWordsInText(fullText).forEach(function (w) { textSet[w] = true; });
    var matched = [];
    var seen = Object.create(null);
    heartWordsApi.HEART_WORDS.forEach(function (hw) {
      if (textSet[hw.word] && !seen[hw.word] && matched.length < cap) {
        seen[hw.word] = true;
        matched.push(hw.word);
      }
    });
    for (var i = 0; i < heartWordsApi.HEART_WORDS.length && matched.length < Math.min(6, cap); i++) {
      var hw2 = heartWordsApi.HEART_WORDS[i];
      if (!seen[hw2.word]) {
        seen[hw2.word] = true;
        matched.push(hw2.word);
      }
    }
    return matched;
  }

  function buildAutoItemsText(compBuilder, fullText) {
    if (compBuilder && typeof compBuilder.draftStarterItems === 'function') {
      try {
        var drafted = compBuilder.draftStarterItems(fullText);
        if (typeof drafted === 'string' && drafted.trim()) return drafted;
        if (Array.isArray(drafted) && drafted.length) return drafted.join('\n');
      } catch (_) {}
    }
    var paras = fullText.split(/\n\s*\n/).map(function (p) { return p.trim(); }).filter(Boolean);
    var firstSent = (paras[0] || fullText).split(/(?<=[.!?])\s+/)[0] || fullText.slice(0, 120);
    return [
      'MC | Main Idea | What is the main focus of this passage? | The key topic described in paragraph 1 | A completely unrelated sports event | A list of random phone numbers | A weather forecast for next winter | 1 | Reread the opening sentences of paragraph 1.',
      'EV | Tap the opening sentence in paragraph 1 that introduces the topic. | 1 | 1 | Look at sentence 1 of paragraph 1: "' + firstSent.slice(0, 60).replace(/\|/g, '') + '".',
    ].join('\n');
  }

  function buildK5UnitBundleZip(opts) {
    var o = opts || {};
    var g = root || (typeof globalThis !== 'undefined' ? globalThis : {});
    var zipApi = o.zipApi || g.AlloPacketZip || null;
    var loader = o.loader || g.AlloWordSoundsTakeHome || null;
    var compBuilder = o.compBuilder || g.AlloPacketComprehension || null;
    var compBank = o.compBank || g.AlloCompPassages || null;
    var morphBank = o.morphBank || g.AlloMorphologyBank || null;
    var morphBuilder = o.morphBuilder || g.AlloPacketMorphology || null;
    var heartWords = o.heartWords || g.AlloPacketHeartWords || null;
    var vocabBuilder = o.vocabBuilder || g.AlloPacketVocab || null;
    var vocabBank = o.vocabBank || g.AlloVocabBank || null;
    var readAlongBuilder = o.readAlongBuilder || g.AlloPacketReadAlong || null;
    var cognateBridge = o.cognateBridge || g.AlloPacketCognateBridge || null;
    var familyNote = o.familyNote || g.AlloPacketFamilyNote || null;
    var deskCards = o.deskCards || g.AlloPacketLiteracyDeskCards || null;
    var stationBilingual = o.stationBilingual || g.AlloPacketStationBilingual || null;
    var builderHomeLanguages = stationBilingual ? o.homeLanguages : undefined;

    if (!zipApi || typeof zipApi.create !== 'function') throw new Error('buildK5UnitBundleZip needs zipApi (AlloPacketZip).');
    if (!loader || typeof loader.buildHtml !== 'function') throw new Error('buildK5UnitBundleZip needs loader (AlloWordSoundsTakeHome).');
    if (!compBuilder || typeof compBuilder.buildHtml !== 'function') throw new Error('buildK5UnitBundleZip needs compBuilder (AlloPacketComprehension).');

    var curated = (o.passageId && compBank)
      ? (typeof compBank.resolvePassage === 'function' ? compBank.resolvePassage(o.passageId, { maze: o.mazeBuilder || g.AlloPacketMaze }) : (typeof compBank.getPassage === 'function' ? compBank.getPassage(o.passageId) : null))
      : null;
    var baseTitle = '';
    var fullText = '';
    var customPassage = null;
    if (curated) {
      baseTitle = cleanText(o.title || curated.title, 80) || 'K-5 Literacy Unit';
      fullText = cleanText(curated.text || (Array.isArray(curated.paragraphs) ? curated.paragraphs.map(function (p) { return Array.isArray(p) ? p.join(' ') : String(p || ''); }).join('\n\n') : ''), MAX_TEXT_CHARS);
    } else {
      var cp = o.customPassage || { title: o.title, text: o.text, itemsText: o.itemsText };
      fullText = cleanText(cp && cp.text, MAX_TEXT_CHARS);
      if (!fullText) throw new Error('buildK5UnitBundleZip requires either a curated passageId or custom passage text.');
      baseTitle = cleanText(o.title || (cp && cp.title), 80) || 'K-5 Literacy Unit';
      var itemsText = cleanText(cp && cp.itemsText, 8000) || buildAutoItemsText(compBuilder, fullText);
      customPassage = { title: baseTitle, text: fullText, itemsText: itemsText };
    }

    var slug = slugOf(baseTitle);
    var zip = zipApi.create();
    var includedFiles = [];
    var analysis = typeof compBuilder.analyzeCustomText === 'function' ? compBuilder.analyzeCustomText(fullText, morphBank || null) : null;
    var complexWords = (analysis && Array.isArray(analysis.complexWords)) ? analysis.complexWords : [];

    // 1. 01-Word-Study-and-Phonics.html (Morphology when >= 4 multisyllabic words; else Heart Words fallback)
    var wordStudyKind = '';
    var wordStudyWords = [];
    if (morphBuilder && morphBank && complexWords.length >= 4) {
      var morphLines = complexWords.slice(0, 12).map(function (cw) {
        return cw.partsExpr + ' | ' + cw.meaning + ' | ' + (cw.sentence || ('Use ' + cw.word + ' in a clear sentence.'));
      }).join('\n');
      var mBuilt = morphBuilder.buildHtml({
        bank: morphBank,
        loader: loader,
        mode: 'practice',
        customText: morphLines,
        readAloud: o.readAloud !== false,
        homeLanguages: builderHomeLanguages,
        stationBilingual: stationBilingual || undefined,
        stationMode: !!o.stationMode,
        qrPublicKey: o.qrPublicKey,
        title: (baseTitle + ' — Word Study').slice(0, 80),
        learner: o.learner,
      });
      zip.add('01-Word-Study-and-Phonics.html', mBuilt.html);
      includedFiles.push('01-Word-Study-and-Phonics.html');
      wordStudyKind = 'Morphology (' + Math.min(12, complexWords.length) + ' passage words)';
      wordStudyWords = complexWords.slice(0, 12).map(function (cw) { return cw.word + ' (' + cw.partsExpr + ')'; });
    } else if (heartWords && typeof heartWords.buildHeartWordsPacket === 'function') {
      var hwList = extractHeartWordsForPassage(fullText, heartWords, 8);
      var hwBuilt = heartWords.buildHeartWordsPacket({
        loader: loader,
        words: hwList,
        clips: o.wordClips || o.clips,
        mode: 'practice',
        title: (baseTitle + ' — Heart Words').slice(0, 80),
      });
      zip.add('01-Word-Study-and-Phonics.html', hwBuilt.html);
      includedFiles.push('01-Word-Study-and-Phonics.html');
      wordStudyKind = 'Heart Words Orthographic Mapping (' + hwList.length + ' words)';
      wordStudyWords = hwList.slice();
    } else if (morphBuilder && morphBank) {
      var elemSet = (morphBank.WORD_SETS || []).filter(function (s) { return s.zone === 'elem'; })[0] || (morphBank.WORD_SETS || [])[0];
      if (elemSet) {
        var mFallback = morphBuilder.buildHtml({
          bank: morphBank,
          loader: loader,
          mode: 'practice',
          setId: elemSet.id,
          readAloud: o.readAloud !== false,
          title: (baseTitle + ' — Word Study').slice(0, 80),
          learner: o.learner,
        });
        zip.add('01-Word-Study-and-Phonics.html', mFallback.html);
        includedFiles.push('01-Word-Study-and-Phonics.html');
        wordStudyKind = 'Elementary Word Study (' + elemSet.title + ')';
        wordStudyWords = (elemSet.words || []).slice(0, 8).map(function (w) { return w.word; });
      }
    }

    // 2. 02-Deep-Vocabulary-Practice.html
    var vocabWords = extractPassageVocabWords(curated, fullText, vocabBank, 8);
    var previewPairs = [];
    var vocabEdits = { words: {} };
    if (curated && Array.isArray(curated.vocab)) {
      curated.vocab.slice(0, 6).forEach(function (v) {
        if (v && v.word && v.def) {
          previewPairs.push({ w: v.word, d: v.def });
          var k = String(v.word).toLowerCase().trim();
          if (vocabWords.indexOf(k) < 0 && vocabWords.length < 8) vocabWords.push(k);
          vocabEdits.words[k] = { def: v.def, example: v.example || ('The passage discusses ' + v.word + '.') };
        }
      });
    }
    if (complexWords.length && vocabWords.length < 6) {
      complexWords.slice(0, 8).forEach(function (cw) {
        var k = String(cw.word || '').toLowerCase().trim();
        if (!k || vocabWords.indexOf(k) >= 0 || vocabWords.length >= 8) return;
        vocabWords.push(k);
        if (!vocabEdits.words[k] && cw.meaning) {
          vocabEdits.words[k] = { def: cw.meaning, example: cw.sentence || ('Notice how ' + cw.word + ' is used in this passage.') };
        }
      });
    }
    var vocabSummary = 'Skipped (fewer than 4 vocabulary words matched)';
    if (vocabBuilder && vocabWords.length >= 4) {
      try {
        var draftedRows = vocabBuilder.draftRows({ words: vocabWords, bank: vocabBank || null, edits: vocabEdits });
        var usableRows = draftedRows.filter(function (r) { return r && r.def && Array.isArray(r.wrong) && r.wrong.length >= 2; });
        if (usableRows.length >= 4) {
          var qCheck = vocabBuilder.questions(usableRows, ['meaning', 'example_sort', 'context_clue']);
          var pickedTypes = ['meaning', 'example_sort', 'context_clue'].filter(function (tid) {
            return qCheck.items[tid] && qCheck.items[tid].length > 0;
          });
          if (!pickedTypes.length) pickedTypes = ['meaning'];
          var vClips = o.wordClips || o.clips || (heartWords && typeof heartWords.resolveBundledWordClips === 'function' ? heartWords.resolveBundledWordClips(usableRows.map(function (r) { return r.word; })) : undefined);
          var vLesson = vocabBuilder.lessonFromVocab({
            rows: usableRows,
            types: pickedTypes,
            mode: 'practice',
            title: (baseTitle + ' — Deep Vocabulary').slice(0, 80),
            loader: loader,
            morphBank: morphBank || null,
            clips: vClips,
            order: 'mix',
          });
          var vPkt = vocabBuilder.buildVocabPacket({
            lesson: vLesson,
            loader: loader,
            rows: usableRows,
            bank: vocabBank || null,
            morphBank: morphBank || null,
            previewWords: true,
            teachMissed: true,
            repeatMissed: true,
            learner: o.learner,
          });
          zip.add('02-Deep-Vocabulary-Practice.html', vPkt.html);
          includedFiles.push('02-Deep-Vocabulary-Practice.html');
          vocabSummary = usableRows.length + ' words (' + pickedTypes.join(', ') + ')';
          if (!previewPairs.length) {
            usableRows.slice(0, 6).forEach(function (r) { previewPairs.push({ w: r.word, d: r.def }); });
          }
        }
      } catch (_) {}
    }

    // 3. 03-Phrase-Cued-Read-Along.html
    var compShardClips = o.audioClips && typeof o.audioClips === 'object' ? o.audioClips : null;
    if (!compShardClips && curated && curated.id && typeof require === 'function' && typeof process !== 'undefined' && process.versions && process.versions.node) {
      try {
        var fsK5 = require('node:fs');
        var pathK5 = require('node:path');
        var shardPath = pathK5.join(typeof __dirname === 'string' ? __dirname : process.cwd(), 'packets_comp_audio_shards', curated.id + '.json');
        if (fsK5.existsSync(shardPath)) {
          var shardData = JSON.parse(fsK5.readFileSync(shardPath, 'utf8'));
          if (shardData && shardData.clips && typeof shardData.clips === 'object') compShardClips = shardData.clips;
        }
      } catch (_) {}
    }
    var raSentClips = {};
    if (compShardClips && curated && Array.isArray(curated.paragraphs)) {
      var raIdx = 0;
      curated.paragraphs.forEach(function (para, pi) {
        (Array.isArray(para) ? para : [String(para || '')]).forEach(function (_s, si) {
          var ck = 's_' + pi + '_' + si;
          if (typeof compShardClips[ck] === 'string' && /^data:audio\//i.test(compShardClips[ck])) {
            raSentClips[raIdx] = compShardClips[ck];
          }
          raIdx++;
        });
      });
    }
    var readAlongSummary = 'Skipped';
    if (readAlongBuilder && typeof readAlongBuilder.lessonFromReadAlong === 'function' && typeof readAlongBuilder.buildReadAlongPacket === 'function') {
      var raMade = readAlongBuilder.lessonFromReadAlong({
        loader: loader,
        title: (baseTitle + ' — Fluency Read-Along').slice(0, 80),
        text: fullText,
        clips: raSentClips,
        deviceVoice: true,
        phraseCues: true,
        fluencyPath: true,
        echoRead: true,
        previewWords: previewPairs,
      });
      var raPkt = readAlongBuilder.buildReadAlongPacket({
        made: raMade,
        loader: loader,
        learner: o.learner,
      });
      zip.add('03-Phrase-Cued-Read-Along.html', raPkt.html);
      includedFiles.push('03-Phrase-Cued-Read-Along.html');
      readAlongSummary = raMade.sentences + ' sentences with Phrase scoops (/), Cold/Warm tracker & Prosody self-check';
    }

    // 4. 04-Guided-Comprehension-and-Writing.html
    var compBuilt = compBuilder.buildHtml({
      bank: compBank,
      morphBank: morphBank || undefined,
      loader: loader,
      passageId: curated ? curated.id : '',
      customPassage: customPassage,
      audioClips: compShardClips || undefined,
      mode: 'practice',
      includeOrganizer: true,
      includeReflect: true,
      readAloud: o.readAloud !== false,
      homeLanguages: builderHomeLanguages,
      stationBilingual: stationBilingual || undefined,
      stationMode: !!o.stationMode,
      qrPublicKey: o.qrPublicKey,
      title: (baseTitle + ' — Comprehension & Writing').slice(0, 80),
      learner: o.learner,
    });
    zip.add('04-Guided-Comprehension-and-Writing.html', compBuilt.html);
    includedFiles.push('04-Guided-Comprehension-and-Writing.html');

    // 5. Optional 05-Bilingual-Cognate-Detective.html (when passage contains >= 2 academic cognates or es/fr/pt home language is selected)
    var cognateSummary = 'Skipped (no cognate bridge loaded or fewer than 2 cognates matched)';
    var homeLangs = Array.isArray(o.homeLanguages) ? o.homeLanguages.map(function (c) { return String(c || '').toLowerCase().split(/[-_]/)[0]; }).filter(Boolean) : [];
    var cogLang = 'es';
    for (var li = 0; li < homeLangs.length; li++) {
      if (homeLangs[li] === 'es' || homeLangs[li] === 'fr' || homeLangs[li] === 'pt') { cogLang = homeLangs[li]; break; }
    }
    var hasRomanceLang = homeLangs.indexOf('es') >= 0 || homeLangs.indexOf('fr') >= 0 || homeLangs.indexOf('pt') >= 0;
    if (cognateBridge && typeof cognateBridge.findCognatesInText === 'function' && typeof cognateBridge.buildCognateBridgePacket === 'function') {
      try {
        var foundRes = cognateBridge.findCognatesInText(fullText, cogLang);
        var foundCogs = Array.isArray(foundRes) ? foundRes : ((foundRes && Array.isArray(foundRes.cognates)) ? foundRes.cognates : []);
        if (foundCogs.length >= 2 || hasRomanceLang) {
          var cogWords = foundCogs.map(function (c) { return c.en; });
          var cogBuilt = cognateBridge.buildCognateBridgePacket({
            loader: loader,
            lang: cogLang,
            words: cogWords.length >= 2 ? cogWords : undefined,
            clips: o.wordClips || o.clips,
            count: Math.max(6, Math.min(8, cogWords.length || 6)),
            includeFalseFriends: true,
            title: (baseTitle + ' — Cognate Detective').slice(0, 80),
            learner: o.learner,
          });
          zip.add('05-Bilingual-Cognate-Detective.html', cogBuilt.html);
          includedFiles.push('05-Bilingual-Cognate-Detective.html');
          cognateSummary = cogBuilt.itemCount + ' academic cognate & false-friend checks (' + cogLang.toUpperCase() + ')';
        }
      } catch (_) {}
    }

    // 6. Optional 06-Family-Reading-Conversation-Slip.html (zero-script 2-up printable family card)
    var familySlipSummary = 'Skipped';
    if (familyNote && typeof familyNote.buildFamilyPracticeNoteHtml === 'function') {
      try {
        var slipItems = previewPairs.slice(0, 6).map(function (p) { return { primary: p.w, secondary: p.d }; });
        if (!slipItems.length && wordStudyWords.length) {
          slipItems = wordStudyWords.slice(0, 6).map(function (w) { return { primary: w, secondary: '' }; });
        }
        var slipHtml = familyNote.buildFamilyPracticeNoteHtml({
          title: baseTitle,
          studioLabel: 'AlloFlow K–5 Literacy Unit',
          homeLang: homeLangs[0] || 'en',
          literacySkill: 'comprehension_talk',
          items: slipItems,
        });
        zip.add('06-Family-Reading-Conversation-Slip.html', slipHtml);
        includedFiles.push('06-Family-Reading-Conversation-Slip.html');
        familySlipSummary = '2-up zero-script printable family slip (' + (homeLangs[0] ? homeLangs[0].toUpperCase() : 'EN') + ', comprehension talk prompt)';
      } catch (_) {}
    }

    // 7 & 8. Printable Unit Frayer Vocabulary Cards + 3-Up Fluency & Prosody Bookmarks (Wave 73, script-src 'none')
    var frayerSummary = 'Not included';
    var bookmarkSummary = 'Not included';
    if (deskCards && typeof deskCards.buildFrayerVocabCardsHtml === 'function') {
      try {
        var fRows = previewPairs.slice(0, 6).map(function (p) {
          return { word: p.w, def: p.d, parts: '', example: '' };
        });
        if (fRows.length < 4 && complexWords.length) {
          complexWords.slice(0, 6).forEach(function (cw) {
            if (fRows.length < 6 && !fRows.some(function (x) { return x.word.toLowerCase() === String(cw.word || '').toLowerCase(); })) {
              fRows.push({ word: cw.word, def: cw.meaning || '', parts: cw.partsExpr || '', example: cw.sentence || '' });
            }
          });
        }
        var frayerRes = deskCards.buildFrayerVocabCardsHtml({
          title: (baseTitle + ' — Unit Frayer Vocabulary Cards').slice(0, 90),
          rows: fRows.length ? fRows : undefined,
        });
        zip.add('07-Unit-Frayer-Vocabulary-Cards.html', frayerRes.html);
        includedFiles.push('07-Unit-Frayer-Vocabulary-Cards.html');
        frayerSummary = frayerRes.cardCount + ' printable 4-quadrant Frayer cards (zero scripts)';
      } catch (_) {}
    }
    if (deskCards && typeof deskCards.buildFluencyProsodyBookmarkHtml === 'function') {
      try {
        var bmRes = deskCards.buildFluencyProsodyBookmarkHtml({
          title: (baseTitle + ' — Fluency & Prosody Bookmarks').slice(0, 90),
        });
        zip.add('08-Unit-Fluency-and-Prosody-Bookmarks-3up.html', bmRes.html);
        includedFiles.push('08-Unit-Fluency-and-Prosody-Bookmarks-3up.html');
        bookmarkSummary = '3-up cut-apart Fluency & Prosody student bookmarks (zero scripts)';
      } catch (_) {}
    }

    // 9. TEACHER-ONLY-Guide-and-Answer-Key.txt (strictly separated from student HTML files)
    var guideLines = [
      'TEACHER ONLY — DO NOT DISTRIBUTE TO STUDENTS',
      '============================================',
      'ALLOFLOW PACKETS — K-5 LITERACY UNIT BUNDLE',
      'Unit Title: ' + baseTitle,
      'Source: ' + (curated ? ('Curated passage (' + curated.id + ', ' + (curated.zone || 'library') + ')') : 'Custom teacher passage'),
      'Runs without AI. No accounts. Every student HTML file works 100% offline.',
      '',
      'STUDENT FILES INCLUDED IN THIS ZIP:',
    ];
    includedFiles.forEach(function (fn, idx) {
      guideLines.push('  ' + (idx + 1) + '. ' + fn);
    });
    guideLines.push('');
    guideLines.push('UNIT COMPONENT SUMMARY:');
    guideLines.push('  - Word Study / Phonics: ' + (wordStudyKind || 'None'));
    guideLines.push('  - Deep Vocabulary: ' + vocabSummary);
    guideLines.push('  - Fluency Read-Along: ' + readAlongSummary);
    guideLines.push('  - Comprehension & Writing: ' + compBuilt.itemCount + ' questions + Graphic Organizer + Written Synthesis');
    guideLines.push('  - Bilingual Cognate Bridge: ' + cognateSummary);
    guideLines.push('  - Family Conversation Slip: ' + familySlipSummary);
    guideLines.push('  - Printable Frayer Cards: ' + frayerSummary);
    guideLines.push('  - Fluency Bookmarks (3-up): ' + bookmarkSummary);
    guideLines.push('');
    if (wordStudyWords.length) {
      guideLines.push('WORD STUDY FOCUS LIST:');
      wordStudyWords.forEach(function (w, i) { guideLines.push('  ' + (i + 1) + '. ' + w); });
      guideLines.push('');
    }
    if (previewPairs.length) {
      guideLines.push('KEY VOCABULARY PREVIEW:');
      previewPairs.forEach(function (p, i) { guideLines.push('  ' + (i + 1) + '. ' + p.w + ' — ' + p.d); });
      guideLines.push('');
    }
    guideLines.push('COMPREHENSION ANSWER KEY (TEACHER ONLY):');
    var curatedItems = curated && (Array.isArray(curated.items) ? curated.items : (Array.isArray(curated.questions) ? curated.questions : null));
    if (curatedItems && curatedItems.length) {
      curatedItems.forEach(function (q, i) {
        var ans = (q.kind === 'evidence_click' || q.kind === 'evidence')
          ? ('Paragraph ' + ((Number(q.evidenceParagraph) || 0) + 1) + ', Sentence ' + ((Number(q.evidenceSentence) || 0) + 1))
          : String((Array.isArray(q.choices) && q.choices[q.answerIndex != null ? q.answerIndex : q.answer]) || q.answerText || '');
        guideLines.push('  Q' + (i + 1) + ' (' + (q.skillLabel || q.skill || q.kind || 'Comprehension') + '): ' + String(q.prompt || '').replace(/\s+/g, ' '));
        guideLines.push('      Answer: ' + ans);
      });
    } else {
      guideLines.push('  See custom question lines entered in Step 1 of Guided Comprehension.');
    }
    guideLines.push('');
    guideLines.push('SUGGESTED 4-DAY CLASSROOM SEQUENCE (TEACHER-LED + INDEPENDENT PRACTICE):');
    guideLines.push('  Day 1 (Word Study & Vocabulary): Model the words aloud, then assign 01-Word-Study-and-Phonics.html and 02-Deep-Vocabulary-Practice.html.');
    guideLines.push('  Day 2 (Fluency & Prosody): Model phrased reading using Phrase scoops (/), then assign 03-Phrase-Cued-Read-Along.html (Cold Read -> Echo -> Warm Read + Prosody self-check).');
    guideLines.push('  Day 3 (Guided Comprehension): Assign 04-Guided-Comprehension-and-Writing.html with Graphic Organizer and Look Back evidence spotlighting.');
    guideLines.push('  Day 4 (Oral Discussion & Writing Conference): Lead small-group discussion and review student written responses.');
    zip.add('TEACHER-ONLY-Guide-and-Answer-Key.txt', guideLines.join('\r\n') + '\r\n');
    includedFiles.push('TEACHER-ONLY-Guide-and-Answer-Key.txt');

    var parts = zip.finish();
    return {
      fileName: slug + '__k5-literacy-unit-bundle.zip',
      parts: parts,
      bytes: zip.bytes,
      files: includedFiles,
      summary: {
        title: baseTitle,
        wordStudy: wordStudyKind,
        vocabulary: vocabSummary,
        readAlong: readAlongSummary,
        comprehensionItems: compBuilt.itemCount,
        cognateBridge: cognateSummary,
        familySlip: familySlipSummary,
        frayerCards: frayerSummary,
        fluencyBookmarks: bookmarkSummary,
      },
    };
  }

  var api = {
    VERSION: VERSION,
    MAX_TEXT_CHARS: MAX_TEXT_CHARS,
    extractPassageVocabWords: extractPassageVocabWords,
    extractHeartWordsForPassage: extractHeartWordsForPassage,
    buildK5UnitBundleZip: buildK5UnitBundleZip,
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root && (typeof root === 'object' || typeof root === 'function')) root.AlloPacketK5Bundle = api;
})((typeof window === 'object' && window !== null) ? window
  : ((typeof globalThis === 'object' && globalThis !== null) ? globalThis
    : ((typeof self === 'object' && self !== null) ? self : null)));
