  function buildStandaloneStoryTrailHtml(config) {
    var safeCfg = config && typeof config === 'object' ? config : {};
    var media = lessonMedia(safeCfg), pics = media.pictures, auds = media.audioClips;
    var payload = { subject: safeCfg.subject === 'math' ? 'math' : (safeCfg.subject === 'vocab' ? 'vocab' : 'phonics'), words: lessonContent(safeCfg.subject, safeCfg.words || safeCfg.items), seed: cleanStr(safeCfg.seed || 'wordwright-1', 40), title: cleanStr(safeCfg.title || "Wordwright's Cottage Trail", 64), learner: 'Explorer', homeLang: HOME_ENCOURAGEMENT[safeCfg.homeLang] ? safeCfg.homeLang : '', pictures: pics, audioClips: auds };
    var cleanCustomPassages = sanitizeCustomPassagesList(safeCfg.customPassages, safeCfg.customPassage);
    var cleanCustomPassage = cleanCustomPassages[0] || null;
    if (cleanCustomPassage) payload.customPassage = cleanCustomPassage;
    if (cleanCustomPassages.length > 1 || (Array.isArray(safeCfg.customPassages) && cleanCustomPassages.length)) {
      payload.customPassages = cleanCustomPassages;
    }
    var listenChoiceVal = listeningChoice(safeCfg.listening, cleanCustomPassage, cleanCustomPassages);
    var listenBundleIds = listeningIds(listenChoiceVal, cleanCustomPassage, cleanCustomPassages);
    if (listenChoiceVal) payload.listening = listenChoiceVal;
    if (storyChoice(safeCfg.story)) payload.story = safeCfg.story;
    if (soundBookChoice(safeCfg.soundBook)) payload.soundBook = safeCfg.soundBook;
    payload.adventure = shareAdventure(safeCfg);
    if (safeCfg.skill === 'equivalent-fractions' || safeCfg.skill === 'clock-half-hours') payload.skill = safeCfg.skill;
    if (safeCfg.pathway === 'reading' || safeCfg.pathway === 'math') {
      payload.pathway = safeCfg.pathway; payload.step = cleanStr(safeCfg.step, 8);
    }
    if (Array.isArray(safeCfg.phrases)) payload.phrases = safeCfg.phrases.slice(0, 3).map(function (p) { return cleanStr(p, 80); });
    var cleanDefaultUdl = lessonSupport(safeCfg, safeCfg.defaultUdl);
    if (cleanDefaultUdl) payload.defaultUdl = cleanDefaultUdl;
    if (safeCfg.route === 'classic' || normalizeRouteKey(safeCfg.route)) payload.route = safeCfg.route;
    if (STOP1_IDS.indexOf(safeCfg.stop1) >= 0) payload.stop1 = safeCfg.stop1;
    if (STOP2_IDS.indexOf(safeCfg.stop2) >= 0) payload.stop2 = safeCfg.stop2;
    if (STOP3_IDS.indexOf(safeCfg.stop3) >= 0) payload.stop3 = safeCfg.stop3;
    if (safeCfg.classicMechanics) payload.classicMechanics = true;
    var previewRun = createStoryRun(Object.assign({}, payload, { previousRoute: safeCfg.previousRoute }));
    payload.stop1 = previewRun.route[0];
    payload.stop2 = previewRun.route[1];
    payload.stop3 = previewRun.route[2];
    payload.story = previewRun.visitor.id;
    var cfgJson = JSON.stringify(payload).replace(/</g, '\\u003c').replace(/>/g, '\\u003e').replace(/&/g, '\\u0026');
    var voiceScript = '';
    var srcVoices = getVoiceBank(root);
    if (srcVoices) {
      var subset = { version: 2, engine: srcVoices.engine || 'Kokoro-82M', voice: srcVoices.voice || 'af_heart', words: {}, phonemes: {}, cues: {}, companion: {}, vocabDefs: {}, vocabExamples: {}, wordSentences: {}, morphExplains: {}, letters: {}, guides: {}, syllables: {} };
      var needWords = Object.create(null);
      var saCottage = null;
      try { saCottage = loadCottageState(profileStorage(root, trailProfile(payload))); } catch (_) {}
      if (payload.story === 'mina' && srcVoices.harbor) {
        subset.harbor = {}; subset.harborAt = {};
        var saMinaEp = getVisitorEpisode('mina', saCottage || {}).episode || 1;
        harborScripts(saMinaEp, {
          harborStudy: !!previewRun.harborStudy,
          harborVocab: !!previewRun.harborVocab,
          fractions: payload.skill === 'equivalent-fractions'
        }).forEach(function (line) { includeReading('harbor',line); });
      }
      VILLAGE_VOICES.forEach(function (id) {
        if (id !== payload.story && id !== previewRun.villageStudy) return;
        var map = villageVoiceMap(id);
        villageScripts(id,payload.subject).forEach(function (line) {
          var key = map[line];
          if (!srcVoices[key]) return;
          if (!subset[key]) { subset[key] = {}; subset[key + 'At'] = {}; }
          includeReading(key,line);
        });
      });
      function copyClip(group, key) {
        var uri = safeAudioUri(srcVoices[group] && srcVoices[group][key]);
        if (uri && !PROTO_BLOCK[key]) subset[group][key] = uri;
      }
      var addSounds = function (w, guides) {
        soundLabels(w).forEach(function (key) {
          copyClip('phonemes', key);
          var pair = srcVoices.guides && srcVoices.guides[key];
          if (guides && Array.isArray(pair) && pair.length === 2 && pair.every(safeAudioUri)) subset.guides[key] = pair.slice();
        });
        if (guides || !soundTiles(w).length) w.split('').forEach(function (letter) { copyClip('letters', letter); });
      };
      var addWord = function (raw) {
        var w = String(raw || '').trim().toLowerCase();
        if (w && !PROTO_BLOCK[w]) needWords[w] = true;
      };
      if (listenBundleIds.length) {
        subset.listening = {};
        subset.listeningQuestions = {}; subset.listeningQuestionsAt = {};
        listenBundleIds.forEach(function (lid) {
          var lt = listeningTask(lid, cleanCustomPassage, cleanCustomPassages);
          if (!lt) return;
          if (lt.kind !== 'read' || isRecordedReadId(lt.id)) {
            copyClip('listening', lt.id);
            if (lt.kind === 'math') copyClip('listening', lt.data[1]);
            listeningQuestionScripts(lt.id).forEach(function (text) {
              includeReading('listeningQuestions', text);
            });
          } else if (isExtendedReadId(lt.id) && srcVoices.listeningExt && srcVoices.listeningExt[lt.id] && Array.isArray(srcVoices.listeningExt[lt.id].clips) && srcVoices.listeningExt[lt.id].clips.every(safeAudioUri)) {
            if (!subset.listeningExt) subset.listeningExt = {};
            subset.listeningExt[lt.id] = {
              clips: srcVoices.listeningExt[lt.id].clips.slice(),
              marks: Array.isArray(srcVoices.listeningExt[lt.id].marks) ? srcVoices.listeningExt[lt.id].marks.map(function (m) { return Array.isArray(m) ? m.slice() : []; }) : [],
              durationsMs: Array.isArray(srcVoices.listeningExt[lt.id].durationsMs) ? srcVoices.listeningExt[lt.id].durationsMs.slice() : []
            };
          } else if (srcVoices.bookReads && isMinibookReadId(lt.id) && Array.isArray(srcVoices.bookReads[lt.id]) && srcVoices.bookReads[lt.id].every(safeAudioUri)) {
            if (!subset.bookReads) subset.bookReads = {};
            subset.bookReads[lt.id] = srcVoices.bookReads[lt.id].slice();
            if (srcVoices.bookReadMeta && srcVoices.bookReadMeta[lt.id]) {
              if (!subset.bookReadMeta) subset.bookReadMeta = {};
              subset.bookReadMeta[lt.id] = srcVoices.bookReadMeta[lt.id];
            }
          }
        });
        var standalonePassToks = collectStandalonePassageTokens(listenBundleIds, cleanCustomPassage, cleanCustomPassages);
        standalonePassToks.words.forEach(function (w) { addWord(w); });
        standalonePassToks.letters.forEach(function (ch) { copyClip('letters', ch); });
      }
      function includeReading(group,line) {
        copyClip(group,line);
        var marks=srcVoices[group+'At'] && srcVoices[group+'At'][line];
        if (subset[group][line] && Array.isArray(marks)) subset[group+'At'][line]=marks.slice();
      }
      subset.questions = {}; subset.questionsAt = {};
      questionScripts(payload.soundBook,payload.subject==='phonics' && studyId(previewRun.words),'').forEach(function (text) {
        includeReading('questions',text);
      });
      subset.moments = {}; subset.momentsAt = {};
      momentScripts(payload.soundBook).forEach(function (text) { includeReading('moments',text); });
      subset.books = {}; subset.booksAt = {};
      bookSentences(payload.soundBook).forEach(function (line) { includeReading('books',line); });
      subset.readback = {}; subset.readbackAt = {};
      // Later days, journal practice and focused reviews can introduce a
      // different visitor. Share the unique tokens across all four books.
      Object.keys(TRAIL_BOOKS).forEach(function (id) {
        storyTokens(id).forEach(function (w) {
          if (w === 'a' || w === 'i') copyClip('letters', w);
          else { addWord(w); addSounds(w, false); }
        });
      });
      soundStoryWords(payload.soundBook).forEach(function (w) {
        if (w === 'a' || w === 'i') copyClip('letters', w);
        else { addWord(w); addSounds(w, false); }
      });
      (previewRun.words || []).forEach(function (w) {
        if (payload.subject === 'math') {
          ['prompt', 'solved', 'engine'].forEach(function (mode) { factWords(w, mode).forEach(addWord); });
        } else {
          addWord(w);
          if (payload.subject === 'phonics') {
            wordFamily(w).forEach(addWord);
            if (MEANING_PAIRS[w]) addWord(MEANING_PAIRS[w].mate);
          }
          addSounds(w, true);
          var reading = payload.subject === 'vocab' && vocabularyReading(w);
          if (reading) {
            includeReading('readback',reading.meaning);
            includeReading('readback',reading.sentence);
          }
          if (TRAIL_LINES[w]) includeReading('readback',TRAIL_LINES[w]);
          if (reading) reading.words.forEach(function (part) {
            if (part === 'a' || part === 'i') copyClip('letters', part);
            else addWord(part);
          });
          if (TRAIL_LINES[w]) {
            TRAIL_LINES[w].toLowerCase().match(/[a-z'-]+/g).forEach(function (part) {
              if (part === 'a' || part === 'i') copyClip('letters', part);
              else addWord(part);
            });
          }
          (getWordSyllables(w) || []).forEach(function (_, idx) { copyClip('syllables', syllableSounds(w, idx).join('_')); });
        }
      });
      // Add only the missing example for each comparison, never the full
      // second guide. The learner's shelf stays scoped to the selected words.
      Object.keys(subset.guides).forEach(function (label) {
        var other = SOUND_CONTRASTS[label];
        if (!other || subset.guides[other]) return;
        var example = anchorRecording(srcVoices, other);
        if (!example) return;
        copyClip('phonemes', other);
        if (!subset.contrastWords) subset.contrastWords = {};
        subset.contrastWords[other] = example;
      });
      // A second trip can reshuffle distractors, change the route and choose
      // a different swap clue. Include just the eligible neighbors and all
      // short sound clips for feedback, independent of the first draw.
      if (payload.subject === 'phonics') {
        var matchSet = LISTEN_MATCHES[studyId(previewRun.words)];
        dockRhymes(studyId(previewRun.words)).forEach(addWord);
        if (matchSet) Object.keys(matchSet).forEach(function (id) { if (id !== 'ask') addWord(matchSet[id]); });
        Object.keys(srcVoices.phonemes || {}).forEach(function (label) { copyClip('phonemes', label); });
        previewRun.words.forEach(function (w) {
          if (!soundTiles(w).length) return;
          REAL_WORD_BANK.forEach(function (neighbor) {
            if (graphemeDiffInfo(w, neighbor).dist === 1) addWord(neighbor);
          });
        });
      }
      Object.keys(needWords).forEach(function (w) {
        if (srcVoices.words && !PROTO_BLOCK[w]) {
          var wu = safeAudioUri(srcVoices.words[w]);
          if (wu) subset.words[w] = wu;
        }
        if (previewRun.words.indexOf(w) < 0) return;
        if (srcVoices.vocabDefs && !PROTO_BLOCK[w]) {
          var vdu = safeAudioUri(srcVoices.vocabDefs[w]);
          if (vdu) subset.vocabDefs[w] = vdu;
        }
        if (srcVoices.vocabExamples && !PROTO_BLOCK[w]) {
          var veu = safeAudioUri(srcVoices.vocabExamples[w]);
          if (veu) subset.vocabExamples[w] = veu;
        }
        var sk = resolveSentenceKey(w);
        if (sk && srcVoices.wordSentences && !PROTO_BLOCK[sk]) {
          var wsu = safeAudioUri(srcVoices.wordSentences[sk]);
          if (wsu) subset.wordSentences[sk] = wsu;
        }
        if (srcVoices.morphExplains && !PROTO_BLOCK[w]) {
          var meu = safeAudioUri(srcVoices.morphExplains[w]);
          if (meu) subset.morphExplains[w] = meu;
        }
      });
      var subjectCueKeys = payload.subject === 'math'
        ? ['st_dir_math_rehearsal', 'st_dir_math_missing', 'di_math_model']
        : (payload.subject === 'vocab'
          ? ['st_dir_vocab_word', 'st_dir_vocab_blank', 'st_dir_vocab_apply', 'st_dir_vocab_build', 'st_dir_vocab_context', 'di_vocab_context']
          : ['st_bridge_listen', 'st_bridge_change', 'st_bridge_change_first', 'st_bridge_change_last', 'st_bridge_to', 'st_bridge_add_silent_e', 'st_bridge_remove_silent_e', 'st_dir_missing_letter', 'st_dir_star_spell', 'st_dir_orthography', 'di_spelling_listen']);
      PRAISE_CUE_KEYS.concat(RETRY_CUE_KEYS, ['fb_keep_going'], subjectCueKeys).forEach(function (ck) {
        if (srcVoices.cues && !PROTO_BLOCK[ck]) {
          var cu = safeAudioUri(srcVoices.cues[ck]);
          if (cu) subset.cues[ck] = cu;
        }
      });
      if (srcVoices.companion) {
        var saComp = (safeCfg.companion && COMPANION_QUIPS[safeCfg.companion])
          ? safeCfg.companion
          : (saCottage && COMPANION_QUIPS[saCottage.companion] ? saCottage.companion : 'pip');
        var saWeather = (saCottage && saCottage.weatherPref && saCottage.weatherPref !== 'auto')
          ? saCottage.weatherPref
          : (previewRun.weather && previewRun.weather.id ? previewRun.weather.id : 'sunny-meadow');
        var saVisitor = (previewRun.visitor && VISITOR_TIPS[previewRun.visitor.id]) ? previewRun.visitor.id : 'oren';
        var saCompKeys = ['weather:' + saComp + ':' + saWeather, 'tip:' + saVisitor + ':' + payload.subject];
        var compLines = COMPANION_QUIPS[saComp] || COMPANION_QUIPS.pip;
        for (var cqi = 0; cqi < compLines.length; cqi++) saCompKeys.push('quip:' + saComp + ':' + cqi);
        (previewRun.route || []).forEach(function (stopId) {
          if (stopId) saCompKeys.push('biome:' + saComp + ':' + stopId);
        });
        saCompKeys.forEach(function (ck) { copyClip('companion', ck); });
      }
      if (Object.keys(subset.words).length || Object.keys(subset.cues).length) {
        var vJson = JSON.stringify(subset).replace(/</g, '\\u003c').replace(/>/g, '\\u003e').replace(/&/g, '\\u0026').replace(/<\/script/gi, '<\\/script');
        voiceScript = '<script>window.AlloPacketStoryTrailVoices=' + vJson + ';</script>';
      }
    }
    var pruneScenes = Object.create(null), pruneMath = Object.create(null), pruneReads = Object.create(null);
    listenBundleIds.forEach(function (lid) {
      var lt = listeningTask(lid, cleanCustomPassage, cleanCustomPassages);
      if (!lt) return;
      if (lt.kind === 'read') {
        pruneReads[lt.id] = true;
        if (lt.data && lt.data.picture) pruneScenes[lt.data.picture] = true;
      } else if (lt.kind === 'math') {
        pruneMath[lt.id] = true;
      } else if (lt.kind === 'sentence') {
        var sIdx = Number(String(lt.id).slice(8)) - 1;
        if (sIdx >= 0 && SENTENCE_TOPIC_MAP[sIdx]) pruneScenes[SENTENCE_TOPIC_MAP[sIdx]] = true;
      }
    });
    cleanCustomPassages.forEach(function (cp) { if (cp && cp.scene) pruneScenes[cp.scene] = true; });
    var keepWordSet = Object.create(null);
    function keepW(raw) {
      var w = String(raw || '').trim().toLowerCase();
      if (w && !PROTO_BLOCK[w]) keepWordSet[w] = true;
    }
    function keepWordsIn(str) {
      var m = String(str || '').toLowerCase().match(/[a-z'-]+/g);
      if (m) m.forEach(keepW);
    }
    DEFAULT_PHONICS_WORDS.forEach(keepW);
    (previewRun.words || []).forEach(function (w) {
      keepW(w);
      if (payload.subject === 'phonics') {
        wordFamily(w).forEach(keepW);
        if (MEANING_PAIRS[w]) keepW(MEANING_PAIRS[w].mate);
        if (soundTiles(w).length) {
          REAL_WORD_BANK.forEach(function (nb) { if (graphemeDiffInfo(w, nb).dist === 1) keepW(nb); });
        }
      }
      if (TRAIL_LINES[w]) keepWordsIn(TRAIL_LINES[w]);
      var vr = payload.subject === 'vocab' && vocabularyReading(w);
      if (vr && Array.isArray(vr.words)) vr.words.forEach(keepW);
    });
    Object.keys(TRAIL_BOOKS).forEach(function (bid) { storyTokens(bid).forEach(keepW); });
    soundStoryWords(payload.soundBook || 'all').forEach(keepW);
    if (listenBundleIds.length) Object.keys(STORY_GLOSSARY).forEach(keepW);
    if (payload.subject === 'phonics') {
      var mSetPrune = LISTEN_MATCHES[studyId(previewRun.words)];
      dockRhymes(studyId(previewRun.words)).forEach(keepW);
      if (mSetPrune) Object.keys(mSetPrune).forEach(function (k) { if (k !== 'ask') keepW(mSetPrune[k]); });
    }
    VILLAGE_VOICES.forEach(function (vid) {
      var vs = VILLAGE_STUDIES[vid];
      if (!vs) return;
      ['phonics', 'vocab'].forEach(function (sk) {
        if (vs[sk] && vs[sk].words) {
          (Array.isArray(vs[sk].words) ? vs[sk].words : String(vs[sk].words).split(/[\s,]+/)).forEach(function (item) {
            keepW(Array.isArray(item) ? item[0] : item);
          });
        }
      });
    });
    if (listenBundleIds.length) {
      collectStandalonePassageTokens(listenBundleIds, cleanCustomPassage, cleanCustomPassages).words.forEach(keepW);
    }
    // Also keep any word that appears in TRAIL_VERBS values for kept base verbs.
    Object.keys(keepWordSet).forEach(function (k) {
      if (TRAIL_VERBS[k] && Array.isArray(TRAIL_VERBS[k])) TRAIL_VERBS[k].forEach(keepW);
    });
    var prunedSpellings = {}, prunedDivisions = {}, prunedVerbs = {}, prunedGlossary = {}, prunedSimpleReads = {};
    Object.keys(keepWordSet).forEach(function (k) {
      if (Object.prototype.hasOwnProperty.call(TRAIL_SPELLINGS, k)) prunedSpellings[k] = TRAIL_SPELLINGS[k];
      if (Object.prototype.hasOwnProperty.call(TRAIL_DIVISIONS, k)) prunedDivisions[k] = TRAIL_DIVISIONS[k];
      if (Object.prototype.hasOwnProperty.call(TRAIL_VERBS, k)) prunedVerbs[k] = TRAIL_VERBS[k];
      if (Object.prototype.hasOwnProperty.call(STORY_GLOSSARY, k)) prunedGlossary[k] = STORY_GLOSSARY[k];
    });
    Object.keys(SIMPLE_READ_SENTENCES).forEach(function (rid) {
      if (pruneReads[rid]) prunedSimpleReads[rid] = SIMPLE_READ_SENTENCES[rid];
    });
    var modSrc = compactStandaloneSource(storyTrailModule.toString() + '\nstoryTrailModule(typeof window !== "undefined" ? window : globalThis);', {
      keepScenes: pruneScenes, keepMath: pruneMath, keepReadIds: pruneReads,
      prunedTables: { spellings: prunedSpellings, divisions: prunedDivisions, verbs: prunedVerbs, glossary: prunedGlossary, simpleReads: prunedSimpleReads }
    });
    // BEGIN generated student CSS
    var css = ".st-page, .st-student { color-scheme: light; --ink: #193f35; --text: #233f36; --muted: #4b5a4e; --bg: #f6f3e9; --surface: #fffdf8; --card: #fffdf8; --note: #faf6e9; --soft: #faf6e9; --line: #d6c9ad; --line-strong: #80694e; --accent: #146153; --accent-dark: #0e4a3f; --accent-soft: #e6f2ed; --on-accent: #ffffff; margin: 0; background: var(--bg); color: var(--text); font: 1rem/1.5 system-ui, -apple-system, sans-serif; } .st-page .proof { color: var(--ink); } .st-page .maker { padding: 1.15rem 0 2rem; } .st-page .maker .wrap, .st-student main { max-width: 68rem; width: calc(100% - 2rem); margin: 0 auto; } .st-student main { padding: 1rem 0; } .st-intro { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 0.4rem 1rem; margin-bottom: 1rem; } .st-intro h1, .st-student h1 { font: bold clamp(1.65rem, 3vw, 2.3rem)/1.14 Georgia, \"Palatino Linotype\", serif; margin: 0 0 0.3rem; letter-spacing: -0.025em; color: var(--ink); } .st-intro .lead, .st-student .sub { margin: 0; max-width: none; color: var(--muted); font-size: 1rem; line-height: 1.45; } .st-student .sub { margin-bottom: 0.8rem; } #st-open-setup { color: #155a4d; font-weight: 650; padding-block: 0.35rem; text-underline-offset: 0.2em; } .st-shell, .st-shell *, .st-student * { box-sizing: border-box; } .st-shell [hidden] { display: none !important; } .st-shell, .st-foot-row { --st-bg: #fffcf5; --st-card: #fffef9; --st-ink: #213d34; --st-muted: #505b50; --st-accent: #146153; --st-accent-ink: #fffdf5; --st-warm: #d49642; --st-border: #80694e; --st-line: #d6c9ad; --st-paper: #f8f3e6; --st-type: system-ui, -apple-system, sans-serif; font: 1rem/1.5 var(--st-type); color: var(--st-ink); overflow-wrap: anywhere; } .st-foot-row { display: flex; flex-wrap: wrap; align-items: center; gap: 0.45rem; margin: 1rem 0; } label.st-btn { display: inline-flex; align-items: center; } .st-shell { background: var(--st-bg); border: 1px solid var(--st-line); border-radius: 1.4rem; padding: clamp(0.85rem, 1.55vw, 1.25rem); box-shadow: 0 8px 24px rgba(66, 51, 31, 0.06), 0 2px 0 #e1d6bf; scroll-margin: 0.5rem; } .st-shell :where(button, input, summary) { max-width: 100%; line-height: 1.35; overflow-wrap: anywhere; } .st-shell :where(button, input, summary):focus-visible { outline: 3px solid #0b57d0; outline-offset: 3px; } .st-audio-note:empty, .st-feedback:empty, .st-model:empty { display: none; } .st-audio-note { padding: 0.45em 0.8em; background: #fff0ce; border-radius: 0.55rem; margin: 0 0 0.65em; } .st-shell[data-st-calm=\"1\"] { --st-bg: #f4f3ee; --st-card: #fbfbf8; --st-accent: #4c5953; --st-warm: #8e8779; filter: saturate(0.45); } .st-shell[data-st-large-print=\"1\"] { font-size: 1.25rem; } .st-shell[data-st-text-spacing=\"1\"] { letter-spacing: 0.08em; word-spacing: 0.16em; line-height: 1.65; } .st-shell[data-st-text-spacing=\"1\"] svg { letter-spacing: normal; word-spacing: normal; } .st-sa-keys { margin: 0.45rem 0 0; padding: 0.45rem 0.75rem; border: 1px solid #cbbda2; border-radius: 0.65rem; background: #fffdf8; font-size: 0.88rem; color: #213d34; } .st-sa-keys summary { cursor: pointer; font-weight: 650; color: #146153; } .st-sa-keys summary:focus-visible { outline: 3px solid #0b57d0; outline-offset: 2px; } .st-sa-keys p { margin: 0.35rem 0 0; } .st-sr-only { position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px; overflow: hidden; clip: rect(0, 0, 0, 0); white-space: nowrap; border: 0; } .st-hud, .st-hud-meta, .st-hud-toggles, .st-btn-row { display: flex; flex-wrap: wrap; align-items: center; gap: 0.45rem; } .st-hud { justify-content: space-between; gap: 0.7rem; padding: 0 0 0.85rem; } .st-pill { padding: 0.25rem 0.7rem; background: #f7f0de; border: 1px solid transparent; border-radius: 999px; font-size: 0.875em; font-weight: 650; } .st-hud-meta .st-pill:first-child { color: #784118; background: #ffedb9; } .st-toggle-btn, .st-btn, .st-choice { font-family: var(--st-type); border: 1px solid #a6957c; border-radius: 0.7rem; background: var(--st-card); color: var(--st-ink); cursor: pointer; transition: transform 120ms ease, background-color 140ms ease; } .st-toggle-btn { padding: 0.3em 0.7em; min-height: 2.2rem; font-size: 0.825em; font-weight: 600; border-color: #b7ac9a; border-radius: 999px; transition: none; } .st-hud-more { position: relative; display: inline-flex; flex-wrap: wrap; align-items: center; gap: 0.45rem; } .st-hud-more-btn { list-style: none; display: inline-flex; align-items: center; gap: 0.35rem; } .st-hud-more-btn::-webkit-details-marker { display: none; } .st-hud-more-btn::after { content: \"▾\"; font-size: 0.85em; opacity: 0.8; } .st-hud-more[open] > .st-hud-more-btn::after { content: \"▴\"; } .st-hud-more-panel { display: flex; flex-wrap: wrap; align-items: center; gap: 0.4rem; padding: 0.4rem 0.55rem; border: 1px solid var(--st-line); border-radius: 0.85rem; background: var(--st-card); } .st-toggle-btn[aria-pressed=\"true\"]::before { content: \"✓ \"; } .st-toggle-btn[aria-pressed=\"true\"], .st-btn[aria-pressed=\"true\"] { color: #124c40; background: #dbeee4; border-color: #6f9a87; } .st-btn { min-height: 2.8rem; padding: 0.5em 0.9em; font-size: 0.95em; font-weight: 650; } .st-btn-primary { background: var(--st-accent); color: var(--st-accent-ink); border-color: #104e40; box-shadow: 0 3px 0 #093f36; font-weight: 750; } .st-btn-primary:hover { background: #0e5143; } .st-btn:disabled { background: #ede6d6; border-color: #8a7c66; color: #4f3d2e; opacity: 1; cursor: default; } .st-btn:focus-visible, .st-toggle-btn:focus-visible, .st-choice:focus-visible { outline: 3px solid #0b57d0; outline-offset: 2px; } .st-cottage-header, .st-dialog, .st-reward-box, .st-interlude { display: flex; align-items: center; gap: 0.95rem; background: var(--st-card); border: 1px solid var(--st-line); border-radius: 1rem; padding: 1rem; } .st-cottage-header { padding: 0; display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.15fr); gap: 0; background: #fcf5e4; } .st-companion-greet-btn { position: relative; display: block; align-self: stretch; min-height: 16.5rem; overflow: hidden; border-radius: 1rem 0 0 1rem; background: #f8dcab; border: 0; padding: 0; cursor: pointer; } .st-cover-art { display: block; position: absolute; inset: 0; width: 100%; height: 100%; } .st-quest-art { background: #17364b; } @keyframes st-sail-in { from { transform: translate(-196px, -7px); } 20% { transform: translate(-126px, 1px) rotate(1deg); } 48% { transform: translate(-47px, -5px); } 77% { transform: translate(-6px, 1px) rotate(-0.55deg); } to { transform: none; } } @keyframes st-beacon { from { opacity: 0.08; transform: rotate(-9deg); } 54% { opacity: 0.5; transform: rotate(3deg); } to { opacity: 0.28; transform: none; } } @keyframes st-unfold-petals { from { transform: rotate(-28deg) scale(0.16, 0.42); } 72% { transform: rotate(4deg) scale(1.04); } to { transform: none; } } @keyframes st-moth-flight { from { transform: translate(-87px, 49px) rotate(25deg) scaleX(0.4); } 26% { transform: translate(-42px, 8px) rotate(12deg); } 54% { transform: translate(-19px, 14px) rotate(-10deg) scaleX(0.4); } 75% { transform: translate(-13px, -3px) rotate(14deg); } to { transform: none; } } @keyframes st-peal { from { transform: none; } 14% { transform: rotate(26deg); } 35% { transform: rotate(-22deg); } 55% { transform: rotate(16deg); } 73% { transform: rotate(-11deg); } 92% { transform: rotate(4deg); } to { transform: none; } } @keyframes st-fireflies { from { transform: translate(-9px, 11px); opacity: 0.28; } 24% { opacity: 1; } 54% { transform: translate(6px, -5px); opacity: 0.54; } 75% { transform: translate(4px, 1px); opacity: 1; } to { transform: none; } } @keyframes st-twinkle { from { opacity: 0.18; } 45% { opacity: 1; } 70% { opacity: 0.45; } to { opacity: 1; } } .st-ferry-arrival { animation: st-sail-in 2.8s ease-out; } .st-ferry-beam { animation: st-beacon 3.2s ease-in-out; transform-origin: 364px 77px; } .st-moonflower { animation: st-unfold-petals 1.3s 0.28s both; } .st-quest-art > g:nth-child(3n) .st-moonflower { animation-delay: 0.68s; } .st-quest-art > g:nth-child(3n+1) .st-moonflower { animation-delay: 0.96s; } .st-garden-moth { animation: st-moth-flight 2.3s ease-in-out; } .st-tower-bell { animation: st-peal 2.2s 0.6s ease-in-out; transform-origin: 0 -157px; } @keyframes st-strike { from { transform: rotate(-36deg); } to { transform: none; } } .st-clock-strike { animation: st-strike 0.6s ease-out; transform-origin: 0 -51px; } .st-last-star, .st-sound-rings { animation: st-twinkle 1.8s 2; } .st-finale-spark { animation: st-fireflies 2.7s ease-in-out; } .st-quest-art > g:nth-child(even) .st-finale-spark { animation-delay: 0.7s; } .st-greet-tag { position: absolute; left: 0.75rem; bottom: 0.75rem; padding: 0.35em 0.7em; background: #fffbef; color: #254936; font: 650 0.9rem/1.35 var(--st-type); border-radius: 999px; box-shadow: 0 2px 3px #4935193b; } .st-companion-greet-btn:hover .st-greet-tag { text-decoration: underline; text-underline-offset: 0.18em; } .st-pip-svg { flex: 0 0 auto; } .st-speech { flex: 1 1 auto; min-width: 0; } .st-cottage-header .st-speech { padding: clamp(1rem, 1.6vw, 1.5rem); } .st-title { font-family: Georgia, \"Palatino Linotype\", serif; font-weight: 700; font-size: 1.45em; margin: 0 0 0.35em; color: var(--st-ink); line-height: 1.15; } .st-cottage-header .st-title { font-size: 1.8em; margin-bottom: 0.2em; } .st-copy { margin: 0 0 0.4em; color: var(--st-muted); } .st-prompt { margin: 0.2em 0; font-weight: 680; font-size: 1.13em; line-height: 1.43; } .st-prompt:focus { outline: none; } .st-btn-row { margin-top: 0.7rem; } .st-cottage-header .st-btn-row > .st-btn:not(.st-btn-primary) { background: transparent; border-color: #af9d7e; font-size: 0.86em; padding-inline: 0.75em; } .st-cottage-header [data-st-action=\"start-trail\"]::after { content: \" →\"; } .st-back-row { margin-top: 0; } .st-back-row [data-st-action=\"back-home\"] { margin-inline-start: auto; } .st-svg-wrap { border: 1.5px solid var(--st-border); border-radius: 0.9rem; overflow: hidden; background: #e5d8bc; box-shadow: inset 0 0 0 1px rgba(74, 56, 40, 0.14), 0 4px 14px rgba(59, 40, 27, 0.08); } .st-scene-svg { display: block; width: 100%; height: auto; } .st-zone[role=\"button\"] { cursor: pointer; } .st-zone:not(.st-zone-target) .st-zone-caption { opacity: 0; } .st-zone:not(.st-zone-target):is(:hover, :focus-visible) .st-zone-caption { opacity: 1; } .st-zone:is(:hover, :focus-visible) .st-zone-dot { opacity: 0; } .st-zone[role=\"button\"]:hover > rect:first-child { stroke: #145246; stroke-width: 2.5; fill: rgba(255, 235, 137, 0.18); } .st-zone:focus-visible { outline: none; } .st-zone:focus-visible > rect:first-child { stroke: #0b57d0; stroke-width: 3; stroke-dasharray: none; } .st-room-hotspot { cursor: pointer; } .st-room-hotspot:focus-visible { outline: 3px solid #0b57d0; outline-offset: 2px; } .st-clock-note { margin: 0.3rem 0; padding: 0.3rem 0.65rem; border-radius: 8px; background: #f5e6c4; border: 1px solid #b59969; font-family: var(--st-type, system-ui), sans-serif; font-size: 0.86em; font-weight: 600; color: #2b2118; } .st-morph-parts { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; margin: 0 0 6px; font-family: var(--st-type, system-ui), sans-serif; font-size: 0.86em; font-weight: 600; color: #3b281b; } .st-syl-scoops { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; margin: 0 0 6px; font-family: var(--st-type, system-ui), sans-serif; font-size: 0.86em; font-weight: 600; color: #3b281b; } .st-syl-scoop { display: inline-flex; align-items: center; padding: 3px 10px 5px; background: #fffdf8; border: 2px solid var(--st-border); border-bottom: 3.5px solid var(--st-accent); border-radius: 6px 6px 14px 14px; font-size: 0.98em; font-weight: 700; color: var(--st-ink); } .st-syl-scoop-btn { cursor: pointer; font-family: inherit; transition: transform 120ms ease, background-color 140ms ease; } .st-syl-scoop-btn:hover { background: #f5e6c4; transform: translateY(-1px); } .st-syl-scoop-btn:focus-visible { outline: 3px solid #0b57d0; outline-offset: 2px; } .st-syl-scoop-btn.st-audio-playing { background: var(--st-accent); color: var(--st-accent-ink); } .st-summary-ribbon { margin-inline-start: auto; } .st-unlock-banner { margin-bottom: 0.75rem; padding: 0.75rem 1rem; border: 2px solid #7c5b28; border-radius: 10px; background: #f9ecc9; box-shadow: 0 2px 0 rgba(124, 91, 40, 0.22); animation: st-fade-rise 240ms ease-out 1; } .st-zone-label { font-family: var(--st-type, system-ui), sans-serif; font-size: 12px; font-weight: 700; fill: #3b281b; pointer-events: none; } .st-plaque { margin-top: 0.85rem; padding: 0.85rem 1rem; border: 2px solid var(--st-border); border-radius: 10px; background: #fbf4e2; } .st-plaque-title { margin: 0 0 0.25rem; font-size: 1.05rem; } .st-plaque-words { margin: 0.25rem 0 0.5rem; font-family: var(--st-type, system-ui), sans-serif; font-size: 0.9em; font-weight: 600; } .st-errand-note { margin: 0.65rem 0 0; font-family: var(--st-type, system-ui), sans-serif; font-size: 0.9em; color: var(--st-muted); } .st-stage[data-st-view=\"trail\"] { display: grid; grid-template-columns: minmax(0, 1fr); gap: 0.75rem 1rem; } .st-stage[data-st-view=\"trail\"] > * { grid-column: 1 / -1; min-width: 0; } .st-stage[data-st-view=\"trail\"] > :empty:not(svg) { display: none; } .st-scene-head { display: flex; flex-wrap: wrap; gap: 0.25rem 1rem; align-items: baseline; justify-content: space-between; } .st-scene-head .st-title, .st-scene-head .st-story-beat { margin: 0; } .st-scene-head .st-story-beat { font-style: normal; } .st-backdrop-svg { border-radius: 1rem; background: #f0e4cf; } .st-interlude { background: #fcf5e4; } .st-interlude .st-story-beat { margin-bottom: 0.75rem; } .st-quest-caption, .st-atlas-labels { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 0.5rem; } .st-quest-caption .st-title { margin: 0; } .st-journey-map { border-radius: 1rem; overflow: hidden; border: 1px solid #b99453; background: #f9edcc; } .st-journey-map > svg { width: 100%; display: block; border-bottom: 1px solid #b99453; } .st-atlas-labels { margin: 0; padding: 0.35rem 0; list-style: none; gap: 0; font-size: clamp(0.73rem, 2.5vw, 1rem); font-weight: 680; } .st-atlas-labels li { flex: 1; text-align: center; min-width: 0; overflow-wrap: anywhere; padding-block: 0.25em; color: #5c452d; } .st-atlas-labels [aria-current] { border-radius: 0.6rem; background: #155f51; color: white; } .st-waypoint { display: grid; grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr); padding: 0; overflow: hidden; gap: 0; } .st-waypoint .st-speech { padding: 1.15rem; } .st-waypoint .st-title { margin-block: 0 0.4rem; } .st-waypoint > .st-backdrop-svg { margin: 0; border-radius: 0; width: 100%; height: 100%; min-height: 10rem; max-height: 22rem; align-self: center; object-fit: cover; } .st-waypoint .st-visitor-row { margin-block: 0.75rem; } .st-quest-ending { font-size: 1.05em; margin: 0.4em 0; color: var(--st-ink); font-weight: 650; } @keyframes st-spot { from { opacity: 0.62; transform: scale(0.8); } 70% { opacity: 1; transform: scale(1.22); } to { opacity: 1; transform: none; } } @keyframes st-stitch { from { stroke-dashoffset: 60; } to { stroke-dashoffset: 0; } } .st-route-trace { animation: st-stitch 1.7s ease-out; } .st-spot-flare { transform-box: fill-box; transform-origin: center; animation: st-spot 0.7s 1.25s ease-out; } .st-dialog { background: #f8f2e4; } .st-reward-box { border-color: #a3be9d; background: #f4f8ec; } .st-reward-head .st-title { font-size: 1.85em; } .st-reward-box .st-copy { font-size: 1.05em; color: var(--st-ink); margin: 0.25em 0; } .st-reward-actions .st-btn-primary { margin-inline-start: auto; padding-inline: 1.6em; } .st-feedback:not(:empty), .st-model:not(:empty) { background: #fbf1d9; padding: 0.75em 1em; border-radius: 0.6rem; border-inline-start: 4px solid #c28b39; margin: 0; } .st-model:not(:empty) { background: #eaf4ee; border-color: var(--st-accent); } .st-model p { margin: 0.15em 0; } .st-read-back { margin: 0.65em 0 0.35em; line-height: 1.45; font-size: 1.12em; } .st-context-line { margin-top: 0; line-height: 1.6; font-size: 1.28em; } .st-context-line .st-sound-caption { display: block; margin-bottom: 0.3em; font-size: 0.65em; } .st-context-line strong { padding-inline: 0.18em; background: #ffe5a9; color: #3b2915; box-shadow: inset 0 -0.11em #bd7823; } .st-read-back .st-sound-caption { margin-inline-end: 0.4rem; color: #315946; } .st-line-word { padding: 0.1em 0; border-radius: 0.2em; } .st-line-current { color: #392711; background: #ffdb78; outline: 2px solid #ae6d1e; } .st-read-back .st-audio-btn { margin: 0.2em 0 0 0.35em; font-size: 0.8em; } .st-other-line { margin: 0.5em 0; padding-inline-start: 0.7em; border-inline-start: 3px solid #6b947b; } .st-silent-note { font-size: 0.9em; color: var(--st-muted); } .st-sound-tile.st-tile-silent { background: transparent; border-style: dashed; border-width: 1px; } .st-sound-tile[data-st-sounds=\"2\"] { border-bottom: 4px double var(--st-accent); } .st-math-visual-wrap { min-width: 0; } .st-pip-host { line-height: 0; } .st-sound-boxes .st-blend-btn { margin: 0; } .st-sound-boxes .st-sound-tile, .st-syl-scoops .st-syl-scoop { min-height: 2.6rem; min-width: 2.5rem; font-size: 1.13em; } .st-sound-tile.st-audio-playing { outline: 3px solid #dc993e; outline-offset: 1px; animation: st-hop-pop 250ms ease-out; } .st-choices { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 10rem), 1fr)); gap: 0.75rem; margin: 0; } .st-choices-4 { grid-template-columns: repeat(2, minmax(0, 1fr)); } .st-choice { min-width: 0; overflow-wrap: anywhere; } .st-choice-label { min-width: 0; } .st-choices[data-st-length=\"long\"] .st-choice { font-size: 1em; } @media (min-width: 56rem) { .st-stage[data-st-view=\"trail\"] { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); } .st-stage[data-st-view=\"trail\"] > .st-dialog { grid-column: 1; } .st-stage[data-st-view=\"trail\"] > .st-choices { grid-column: 2; } .st-stage[data-st-view=\"trail\"] > .st-dialog:has(+ .st-choices[data-st-length=\"long\"]), .st-stage[data-st-view=\"trail\"] > .st-choices[data-st-length=\"long\"] { grid-column: 1 / -1; } .st-choices[data-st-length=\"long\"] .st-choice-label { text-align: start; } } .st-masked-word, .st-crate-card { display: inline-block; padding: 0.3rem 0.9rem; margin-bottom: 0.35rem; border: 2px solid var(--st-border); border-radius: 8px; background: #f5e6c4; font-size: 1.35rem; font-weight: 700; letter-spacing: 0.04em; } .st-masked-word { box-shadow: 0 2px 0 rgba(74, 56, 40, 0.28); } .st-crate-card { box-shadow: inset 0 0 0 3px #c89a63, 0 2px 0 #7b5030; } .st-shell[data-st-calm=\"1\"] .st-masked-word, .st-shell[data-st-calm=\"1\"] .st-crate-card, .st-shell[data-st-calm=\"1\"] .st-choice, .st-shell[data-st-calm=\"1\"] .st-unlock-banner { box-shadow: none; } .st-badge { display: inline-block; margin-top: 0.25rem; padding: 0.15rem 0.55rem; border-radius: 999px; background: #f3cf7a; border: 1px solid #5c4018; font-family: var(--st-type, system-ui), sans-serif; font-size: 0.78em; font-weight: 700; } .st-home-tools { display: flex; flex-wrap: wrap; align-items: stretch; gap: 0.65rem; margin-block: 0.85rem 1rem; } .st-home-tools > details { flex: 1 1 16.5rem; min-width: 0; border: 1px solid var(--st-line); background: var(--st-card); border-radius: 0.9rem; } .st-home-tools > details:not([open]) { display: flex; flex-direction: column; justify-content: center; } .st-home-tools > .st-sound-shelf { flex-grow: 1.5; flex-basis: 18rem; } .st-listening-door { display: flex; flex-wrap: wrap; align-items: center; gap: 0.22rem 0.5em; justify-content: center; flex: 1 1 14.5rem; background: #ffedbe; border: 1px solid #b68b49; min-height: 3.05rem; border-radius: 0.9rem; color: #514027; font: inherit; font-weight: 700; text-align: center; cursor: pointer; padding: 0.6rem 0.85rem; } .st-listening-sub { flex: 1 0 100%; font-size: 0.78em; font-weight: 550; line-height: 1.3; color: #543d1d; } .st-listening-door::before { content: \"\"; background: currentColor; clip-path: polygon(0 0,100% 50%,0 100%); flex: 0 0 0.72em; height: 0.9em; } .st-listening-door:hover { background: #ffde84; } .st-home-tools > .st-travel-fold { flex: 1 1 13rem; } .st-travel-fold > .st-shelf-summary { white-space: normal; } .st-travel-fold .st-copy { margin-top: 0.6rem; } .st-travel-fold .st-title { margin-block: 0 0.45rem; } .st-home-tools > details[open] { flex-basis: 100%; padding-bottom: 0.85rem; } .st-home-tools > details > :not(summary) { margin-inline: 1rem; } .st-shelf-summary { display: grid; grid-template-columns: auto minmax(0, 1fr); align-items: center; column-gap: 0.45rem; row-gap: 0.15rem; cursor: pointer; padding: 0.7rem 1rem; list-style: none; font-weight: 700; border-radius: inherit; color: var(--st-accent); } .st-shelf-summary::-webkit-details-marker { display: none; } .st-shelf-summary::before { content: \"\"; flex: 0 0 auto; width: 0.43em; height: 0.43em; margin-inline-end: 0.12em; border: solid currentColor; border-width: 0.15em 0.15em 0 0; transform: rotate(45deg); } details[open] > .st-shelf-summary::before { transform: rotate(135deg); } .st-shelf-summary span { grid-column: 2; color: var(--st-muted); font-weight: 500; font-size: 0.82em; } .st-shelf-summary:hover { background: #f5f6eb; } .st-listening-table { display: grid; grid-template-columns: minmax(0, 1.35fr) minmax(0, 1fr); gap: 0.85rem; align-items: start; } .st-word-pages { display: flex; gap: 0.35rem; margin-block: 0.45rem; align-items: center; } .st-word-pages button { min-height: 2rem; } .st-word-pages button:disabled { color: var(--st-muted); background: #f2ede4; cursor: default; } .st-word-pages .st-shelf-count { margin: 0 auto 0 0; } .st-shell .st-word-chip[aria-pressed=\"true\"] { background: var(--st-accent); color: var(--st-accent-ink); } .st-sound-tile[data-st-sound-match] { box-shadow: inset 0 -4px 0 #d08821; border-color: #976117; } .st-guide-instruction { font-size: 0.93em; color: var(--st-muted); margin-block: 0.85rem 0.55rem; } .st-guide-panel { border-radius: 0.9rem; background: #eaf4ee; padding: 1rem; margin-block: 0.25rem; } .st-anchor-head { display: flex; gap: 0.65em; align-items: center; margin-bottom: 0.65em; } .st-anchor-picture { display: block; flex: 0 0 32%; max-width: 8rem; padding: 0; background: transparent; border: 0; border-radius: 50%; cursor: pointer; } .st-anchor-picture:is(:hover, :focus-visible, .st-audio-playing) { background: #fffaf0; } .st-sound-picture { width: 100%; height: auto; display: block; } .st-audio-playing .st-anchor-object { transform-origin: 64px 91px; animation: st-anchor-bob 550ms ease-in-out; } @keyframes st-anchor-bob { 32% { transform: translateY(-4px) rotate(-4deg); } 67% { transform: translateY(-1px) rotate(2deg); } } .st-shared-sound { margin: 0.3rem 0 0; } .st-shared-sound strong { color: #124a43; background: #ffdd84; text-decoration: underline; text-underline-offset: 0.12em; } .st-guide-panel .st-audio-btn { margin: 0; } .st-guide-panel .st-copy { color: var(--st-ink); font-size: 1.1em; } .st-sound-groups { display: grid; grid-template-columns: minmax(0, 0.88fr) minmax(0, 1.12fr); gap: 0.7rem; } @media (min-width: 50.01rem) { .st-sound-groups .st-guide-row:nth-child(4) { grid-column: 2; grid-row: 1 / 3; } .st-sound-groups .st-letter-row { grid-column: 2; grid-row: 3; } } .st-guide-row { display: flex; gap: 0.4rem; flex-wrap: wrap; align-content: flex-start; min-width: 0; padding-bottom: 0.7rem; border-bottom: 1px solid var(--st-line); } .st-guide-row h4 { flex-basis: 100%; font-size: 0.93em; margin: 0; } .st-letter-row { grid-column: 1 / -1; margin-top: 0.35rem; } .st-guide-row .st-mini-pill, .st-sound-shelf .st-word-chip-btn { min-height: 2.45rem; min-width: 2.45rem; padding: 0.35rem 0.65rem; font-size: 1em; border-radius: 0.6rem; } .st-mini-pill.st-audio-playing, .st-guide-row .st-mini-pill[aria-pressed=\"true\"] { background: var(--st-accent); color: var(--st-accent-ink); } .st-search-label { display: block; font-weight: 650; margin-top: 0.15rem; } .st-word-browser [data-st-clear-filter] { margin-top: 0.5rem; } .st-sound-selection { display: grid; gap: 0.55rem; justify-items: start; margin-top: 0.75rem; padding-top: 0.65rem; border-top: 1px solid var(--st-border); } .st-sound-selection .st-btn { font-size: 0.9em; } .st-bank-filters { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 0.5em; margin-top: 0.55rem; } .st-bank-filters label { font-size: 0.9em; font-weight: 650; min-width: 0; } .st-bank-topic { grid-column: 1 / -1; } .st-recorded-sense { margin: .6em 0; padding: .5em .75em; border-inline-start: 3px solid #277760; background: #ecf7ef; color: #153f33; line-height: 1.45; } .st-position-tip { font-size: 0.92em; color: #234e41; margin: 0.5em 0 0; } .st-position-tip:empty { display: none; } .st-bank-select:focus-visible { outline: 3px solid #0b57d0; outline-offset: 2px; } .st-sound-search, .st-bank-select { box-sizing: border-box; display: block; width: 100%; max-width: 30rem; font: inherit; font-weight: 400; padding: 0.55em 0.8em; background: white; color: var(--st-ink); border-radius: 0.55rem; border: 1px solid var(--st-border); margin-top: 0.3em; } .st-bank-select { min-height: 2.65rem; padding: 0.45em 0.55em; } .st-word-browser .st-sound-search, .st-word-browser .st-bank-select { max-width: none; } .st-study-word .st-syl-scoops { font-size: 1em; gap: 0.45rem; } @media (max-width: 360px) { .st-shell[data-st-large-print=\"1\"] .st-bank-filters { grid-template-columns: minmax(0, 1fr); } } .st-shelf-count { font-size: 0.9em; margin-block: 0.45em; color: var(--st-muted); } .st-customize-bar { display: flex; flex-wrap: wrap; align-items: center; gap: 0.45rem 0.85rem; margin-bottom: 0.65rem; font-family: var(--st-type, system-ui), sans-serif; font-size: 0.8em; } .st-custom-group { display: inline-flex; flex-wrap: wrap; align-items: center; gap: 0.35rem; } .st-custom-label { font-weight: 700; color: var(--st-muted); margin-inline-start: 0.35rem; } .st-custom-label:first-child { margin-inline-start: 0; } .st-mini-pill { font-family: var(--st-type, system-ui), sans-serif; font-size: 0.78em; font-weight: 600; padding: 0.25rem 0.65rem; border: 1.5px solid var(--st-border); border-radius: 999px; background: var(--st-card); color: var(--st-ink); cursor: pointer; } .st-mini-pill[aria-pressed=\"true\"] { background: var(--st-accent); color: var(--st-accent-ink); } .st-mini-pill:focus-visible { outline: 3px solid #0b57d0; outline-offset: 2px; } .st-bilingual-line { display: block; width: fit-content; max-width: 100%; margin: 0.25rem 0 0.4rem; padding: 0.18rem 0.65rem; border-inline-start: 3px solid var(--st-accent); border-radius: 5px; background: #eef6f1; font-family: var(--st-type, system-ui), sans-serif; font-size: 0.9em; font-style: italic; color: #193f35; } .st-bilingual-line[dir=\"rtl\"], .st-bilingual-line[lang=\"ar\"], .st-bilingual-line[lang=\"zh\"], .st-bilingual-line[lang=\"hi\"] { font-style: normal; } .st-bilingual-line[dir=\"rtl\"] { direction: rtl; unicode-bidi: isolate; } .st-chapter-pill { display: inline-block; margin-bottom: 0.35rem; border-radius: 14px; background: #f3dfaa; border-color: #7c5b28; color: #3b281b; } .st-map-ribbon { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 0.5rem; border-block: 1px solid var(--st-line); padding: 0.4rem 0; } .st-map-stop { font-size: 0.88em; font-weight: 650; color: var(--st-muted); border-radius: 999px; padding: 0.18em 0.85em; border: 1px solid transparent; } .st-map-stop[data-st-map-state=\"active\"] { color: var(--st-accent-ink); background: var(--st-accent); } .st-map-stop[data-st-map-state=\"done\"] { color: var(--st-accent); background: #dfeddf; } .st-map-stop[data-st-map-state=\"done\"]::before { content: \"✓ \"; } .st-story-beat { margin: 0.2rem 0 0.5rem; font-family: var(--st-type, system-ui), sans-serif; font-size: 0.88em; font-style: italic; color: var(--st-muted); } .st-sound-boxes, .st-math-visual-wrap { display: flex; flex-wrap: wrap; align-items: center; gap: 0.4rem; margin: 0.45rem 0 0.2rem; font-family: var(--st-type, system-ui), sans-serif; } .st-math-visual-svg { display: block; max-width: min(100%, 320px); height: auto; border: 1.5px solid var(--st-border); border-radius: 8px; } .st-journal-summary { margin: 0 0 0.4rem; font-family: var(--st-type, system-ui), sans-serif; font-size: 0.88em; font-weight: 700; color: var(--st-muted); } .st-wish-bar { display: flex; flex-wrap: wrap; align-items: center; gap: 0.35rem 0.45rem; margin-bottom: 0.65rem; padding: 0.4rem 0.65rem; border: 1px solid #cbbda2; border-radius: 8px; background: #fbf4e2; font-family: var(--st-type, system-ui), sans-serif; font-size: 0.8em; } .st-vocab-scaffold { margin: 0.45rem 0 0.25rem; padding: 0.5rem 0.75rem; border: 1.5px solid var(--st-border); border-inline-start: 4px solid var(--st-accent); border-radius: 6px; background: #fbf6ea; font-family: var(--st-type, system-ui), sans-serif; font-size: 0.9em; } .st-companion-quip { margin: 0.3rem 0; padding: 0.3rem 0.65rem; border-radius: 8px; background: #f5e6c4; border: 1px solid #b59969; font-family: var(--st-type, system-ui), sans-serif; font-size: 0.88em; font-weight: 600; color: var(--st-ink); } .st-visitor-row { display: flex; flex-wrap: nowrap; align-items: center; gap: 0.55rem; margin: 0.25rem 0 0.45rem; } .st-visitor-row .st-visitor-note { flex: 1 1 0; min-width: 0; margin: 0; } .st-visitor-svg { flex: 0 0 auto; } .st-visitor-btn { background: transparent; border: 0; padding: 0; cursor: pointer; border-radius: 50%; line-height: 0; flex: 0 0 auto; transition: transform 120ms ease; } .st-visitor-btn:hover { transform: scale(1.06); } .st-visitor-btn:focus-visible { outline: 3px solid #0b57d0; outline-offset: 2px; } .st-visitor-copy { flex: 1 1 180px; } .st-visitor-tip { margin: 0.25rem 0 0; padding: 0.25rem 0.65rem; border-radius: 8px; background: #edf2e8; border: 1px solid #6b8870; font-family: var(--st-type, system-ui), sans-serif; font-size: 0.84em; color: #233d28; } .st-errand-summary { display: flex; flex-wrap: wrap; align-items: center; gap: 0.5rem 0.75rem; margin: 0.35rem 0 0.45rem; padding: 0.5rem 0.75rem; border: 1.5px solid #4b6b50; border-radius: 8px; background: #d9e6d5; font-family: var(--st-type, system-ui), sans-serif; font-size: 0.88em; color: #233d28; } .st-preview-fold { margin-top: 0.75rem; border: 1px solid #cbbda2; border-radius: 8px; padding: 0.5rem 0.8rem; background: #fbf8f0; } .st-preview-fold > summary { cursor: pointer; font-weight: 600; font-size: 0.9em; } .st-preview-list { margin: 0.5rem 0 0.25rem; padding-inline-start: 1.25rem; font-size: 0.94em; overflow-wrap: anywhere; } .st-preview-stop { margin-top: 1rem; color: #184c3f; font: 700 1.15em/1.3 Georgia, serif; } .st-teaching-plan { display: grid; gap: 0.85rem 1.25rem; grid-template-columns: repeat(auto-fit, minmax(min(100%, 23rem), 1fr)); background: #e7f1e7; color: #213b32; border-radius: 0.75rem; padding: 1rem; margin-block: 0.7rem; font-size: 0.95rem; } .st-teaching-plan > :first-child { grid-column: 1 / -1; padding-bottom: 0.6rem; border-bottom: 1px solid #a9c5b3; } .st-teaching-plan strong { display: block; color: #115043; } .st-preview-choices { display: flex; flex-wrap: wrap; gap: 0.4rem; margin: 0.25em 0 0.7em; } .st-preview-choices > * { background: #fffdf8; color: #4a4c3e; border: 1px solid #dbceb6; padding: 0.15rem 0.55rem; border-radius: 0.5rem; } .st-preview-choices strong { background: #e1f1e9; border-color: #78a18d; color: #135240; } .st-postcard-preview { margin: 0.65rem 0; padding: 0.65rem 0.85rem; border: 2px solid var(--st-border); border-radius: 10px; background: #fffdf8; animation: st-fade-rise 240ms ease-out 1; } .st-postcard-mini { display: grid; grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); gap: 0.65rem; margin-block: 0.5rem; } .st-postcard-mini svg { display: block; width: 100%; height: auto; border: 1.5px solid var(--st-border); border-radius: 8px; margin: 0; } .st-album { margin-bottom: 0.85rem; padding: 0.85rem 1rem; border: 2px solid var(--st-border); border-radius: 10px; background: #fbf4e2; } .st-album-group-title { margin: 0.65rem 0 0.3rem; font-family: var(--st-type, system-ui), sans-serif; font-size: 0.86em; font-weight: 700; color: var(--st-muted); } .st-album-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(175px, 1fr)); gap: 0.5rem; } .st-album-card { display: flex; align-items: center; gap: 0.5rem; padding: 0.45rem 0.6rem; border: 1.5px solid var(--st-border); border-radius: 8px; background: #fffdf8; font-family: var(--st-type, system-ui), sans-serif; font-size: 0.82em; } .st-album-locked { border-style: dashed; background: #f2ead8; color: var(--st-muted); } .st-album-badge { display: inline-block; margin-top: 0.15rem; padding: 0.1rem 0.45rem; border-radius: 999px; background: #ece0c6; border: 1px solid #9f8a6b; font-size: 0.72em; font-weight: 700; } .st-word-wall { margin-top: 0.7rem; padding-top: 0.6rem; border-top: 1px solid #cbbda2; } .st-word-chips { display: flex; flex-wrap: wrap; gap: 0.35rem; margin: 0.3rem 0 0.5rem; } .st-word-chip { display: inline-block; padding: 0.15rem 0.55rem; border-radius: 999px; background: #ece0c6; border: 1px solid #9f8a6b; font-family: var(--st-type, system-ui), sans-serif; font-size: 0.78em; font-weight: 600; color: var(--st-ink); } .st-word-chip-btn { cursor: pointer; } .st-word-chip-btn:hover { background: #f5e6c4; border-color: var(--st-border); } .st-word-chip-btn.st-audio-playing { background: var(--st-accent); color: var(--st-accent-ink); border-color: var(--st-border); } .st-album-card-btn { cursor: pointer; text-align: start; color: var(--st-ink); } .st-album-card-btn:hover { background: #f5e6c4; } .st-album-charm-locked { opacity: 0.42; filter: grayscale(1); } .st-word-chip-btn:focus-visible, .st-album-card-btn:focus-visible, .st-room-companion-btn:focus-visible { outline: 3px solid #0b57d0; outline-offset: 2px; } .st-room-companion-btn { cursor: pointer; } .st-sound-caption { font-size: 0.82em; font-weight: 700; color: var(--st-muted); } .st-sound-tile { display: inline-flex; align-items: center; justify-content: center; min-width: 2rem; padding: 0.25rem 0.55rem; border: 2px solid var(--st-border); border-radius: 6px; background: #fffdf8; font-weight: 700; font-size: 1.05rem; color: var(--st-ink); } button.st-sound-tile { cursor: pointer; font-family: inherit; transition: transform 120ms ease, background-color 140ms ease; } button.st-sound-tile:hover { background: #f5e6c4; transform: translateY(-1px); } button.st-sound-tile:focus-visible { outline: 3px solid #0b57d0; outline-offset: 2px; } .st-sound-tile-diff { background: #f7dfb0; border-color: #9b5630; } .st-recap-story { margin: 0 0 0.25rem; font-family: Georgia, \"Palatino Linotype\", serif; font-size: 0.92em; line-height: 1.4; } .st-badges-row { display: flex; flex-wrap: wrap; gap: 0.35rem; margin: 0.45rem 0; } .st-badge-chip { display: inline-block; padding: 0.15rem 0.6rem; border-radius: 999px; background: #f2ead8; border: 1px dashed #9f8a6b; font-family: var(--st-type, system-ui), sans-serif; font-size: 0.75em; font-weight: 600; color: var(--st-muted); } .st-badge-chip-earned { background: #f7dfb0; border: 1.5px solid #7c5b28; color: #3b281b; } .st-progress-wrap { display: flex; flex-wrap: wrap; align-items: center; gap: 0.55rem; margin: 0.4rem 0 0.55rem; } .st-progress-bar { flex: 1 1 160px; height: 10px; border-radius: 999px; border: 1px solid #9f8a6b; background: #e6dcc6; accent-color: var(--st-accent); overflow: hidden; appearance: none; -webkit-appearance: none; } .st-progress-bar::-webkit-progress-bar { background: #e6dcc6; border-radius: 999px; } .st-progress-bar::-webkit-progress-value { background: var(--st-accent); border-radius: 999px; } .st-progress-bar::-moz-progress-bar { background: var(--st-accent); border-radius: 999px; } .st-progress-label { font-family: var(--st-type, system-ui), sans-serif; font-size: 0.8em; font-weight: 600; color: var(--st-muted); } .st-math-dot { cursor: pointer; } .st-math-dot-counted { stroke: #2b2118; stroke-width: 2.2; } .st-math-dot:focus-visible { outline: 2px solid #0b57d0; } .st-math-counter { font-size: 0.75em; padding: 0.15rem 0.5rem; } .st-reward-head, .st-reward-actions { display: flex; flex-wrap: wrap; align-items: center; gap: 0.5rem; } .st-reward-head .st-title { margin: 0; } .st-reward-actions { margin-top: 0.5rem; } .st-reward-actions .st-audio-btn { margin-top: 0; margin-inline-end: 0; } .st-map-sep { color: #7c6a54; font-weight: 700; font-size: 0.85em; user-select: none; } .st-blend-btn { margin-top: 0; margin-inline-end: 0; padding: 0.25rem 0.65rem; font-size: 0.8em; } .st-train-boxes { margin-bottom: 0.35rem; } .st-choice { display: flex; align-items: center; gap: 0.5rem; min-height: 3.35rem; padding: 0.65rem 0.85rem; font-size: 1.24em; line-height: 1.35; font-weight: 700; background: #efe5cf; text-align: start; box-shadow: 0 2px 0 rgba(74, 56, 40, 0.22); } .st-choice:active { transform: translateY(1px); box-shadow: 0 1px 0 rgba(74, 56, 40, 0.2); } .st-choice-key { display: inline-flex; align-items: center; justify-content: center; flex: 0 0 auto; width: 1.45rem; height: 1.45rem; border-radius: 5px; border: 1.5px solid var(--st-border); background: rgba(255, 253, 246, 0.85); font-size: 0.78em; font-weight: 700; color: var(--st-ink); } .st-choice-label { flex: 1 1 auto; text-align: center; } .st-zone[data-st-selected=\"1\"] rect:first-child { stroke: #3f6e54; stroke-width: 3; } .st-choice-brook { border-radius: 24px 18px 26px 16px; background: #e0f1ec; border-color: #689687; } .st-choice-train { background: #d7e1e6; } .st-choice-crates { background: #f6e0bd; border-color: #ab7d45; } .st-choice-garden { background: #e4e9d3; } .st-choice-lantern { background: #f7e6b2; } .st-choice-bridge { background: #efe3ce; border-color: #966c41; } .st-choice-meadow { background: #eaf1d6; border-color: #748c49; } .st-choice-lighthouse { background: #dde8f3; border-color: #547499; } .st-journal { margin-bottom: 0.85rem; padding: 0.85rem 1rem; border: 2px solid var(--st-border); border-radius: 10px; background: #fbf4e2; } .st-journal-list { margin: 0.35rem 0 0; padding-inline-start: 1.25rem; list-style: disc; font-family: var(--st-type, system-ui), sans-serif; font-size: 0.9em; } .st-journal-list li { margin: 0.25rem 0; } .st-visitor-note { margin: 0.2rem 0 0.45rem; font-family: var(--st-type, system-ui), sans-serif; font-size: 0.88em; color: var(--st-muted); } .st-choice:hover { transform: translateY(-1px); box-shadow: 0 3px 0 rgba(74, 56, 40, 0.28); } .st-feedback { min-height: 1.4rem; margin: 0.45rem 0 0; font-family: var(--st-type, system-ui), sans-serif; font-weight: 600; color: var(--st-ink); } .st-post-pic { display: block; max-width: 96px; max-height: 96px; margin: 0.4rem 0; border: 1px solid var(--st-border); border-radius: 6px; } .st-teacher-fold { margin-top: 1.25rem; border: 1px solid var(--border, #cbbda2); border-radius: 10px; padding: 0.75rem 1rem; background: #fffdf8; } .st-teacher-fold > summary { font-weight: 700; cursor: pointer; } .st-teacher-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 16rem), 1fr)); gap: 0.75rem; margin: 0.75rem 0; } .st-teacher-grid label { display: flex; flex-direction: column; gap: 0.25rem; font-size: 0.9em; font-weight: 600; } .st-teacher-grid input, .st-teacher-grid select, .st-teacher-grid textarea, .st-clip-row select { font: inherit; padding: 0.45rem 0.55rem; border: 1px solid #8a7c66; border-radius: 6px; background: #fff; } .st-clip-row { display: flex; flex-wrap: wrap; align-items: end; gap: 0.65rem; margin-block: 0.7rem 0.35rem; } .st-clip-row label { display: grid; gap: 0.35rem; min-width: 0; max-width: 100%; font-weight: 600; font-size: 0.95em; } .st-clip-row input, .st-clip-row select { max-width: 100%; min-width: 0; min-height: 2.5rem; align-content: center; } .st-teacher-intro { margin-top: 0.3rem; } .st-finder, .st-paper-row { display: flex; align-items: center; gap: 0.55rem; flex-wrap: wrap; } .st-finder { padding: 0.7rem 0; border-bottom: 1px solid #daccac; } .st-finder label { font-weight: 700; color: #214c3c; min-width: 9rem; } .st-finder input, .st-paper-row select { box-sizing: border-box; flex: 1 1 15rem; min-width: 0; max-width: 100%; border: 1px solid #8a7c66; border-radius: 0.55rem; min-height: 2.65rem; padding: 0.4rem 0.6rem; color: #1f422f; background: #fff; font: inherit; } .st-paper-row select { flex: 1 1 21rem; padding-inline-end: 1.75rem; } .st-finder .hint { min-width: 5rem; } .st-preset-row [hidden] { display: none; } .st-transfer { flex-basis: 100%; background: #fffdf6; color: #163e36; text-align: start; border-radius: 0.7rem; border: 1px solid #bfcdb9; padding: 0.05rem 0.8rem; } .st-transfer summary { cursor: pointer; color: #105248; padding: 0.65rem 0; font-size: 1em; font-weight: 700; } .st-transfer p { margin: 0 0 0.5rem; line-height: 1.5; } .st-check-work { border-top: 1px dashed #a6baa6; } .st-check-work summary { color: #664215; } .st-paper-options { margin: 1rem 0; padding: 0.85rem 1rem; border: 1px solid #bfd0bb; background: #f1f7ed; color: #214c3c; border-radius: 0.75rem; } .st-paper-options p { margin: 0.15rem 0 0.6rem; } @media (max-width: 40rem) { .st-finder input, .st-paper-row select { flex-basis: 100%; } .st-paper-row button { flex: 1 1 auto; } .st-teacher-actions .btn { white-space: normal; } } .st-preset-row { margin: 0.95rem 0 1rem; background: #faf6e9; border-radius: 0.65rem; padding: 0.2rem 0.8rem; } .st-preset-group { display: grid; grid-template-columns: 9rem minmax(0, 1fr); gap: 0.45rem; padding: 0.7rem 0; color: #214c3c; align-items: center; } .st-preset-group + .st-preset-group { border-top: 1px solid #daccac; } .st-preset-options { display: flex; flex-wrap: wrap; gap: 0.45rem; } .st-preset-group .btn { min-height: 2.5rem; padding: 0.3rem 0.75rem; color: #254837; background: #fffcf4; border-color: #938769; border-radius: 0.6rem; } .st-preset-group .btn:hover { background: #e4f1e6; } .st-preset-group .btn[aria-pressed=\"true\"], .st-teacher-actions .btn-primary { color: white; background: #156353; border-color: #154c43; } .st-teacher-actions .btn-primary:hover { background: #104239; } @media (max-width: 40rem) { .st-preset-group { grid-template-columns: minmax(0, 1fr); } .st-preset-group .btn { flex: 1 1 auto; } } .st-words-input { width: 100%; box-sizing: border-box; padding: 0.55rem; border: 1px solid #8a7c66; border-radius: 0.55rem; background: #fff; color: #233f36; margin-top: 0.3rem; } .st-teacher-actions { margin-top: 0.75rem; display: flex; flex-wrap: wrap; gap: 0.5rem; } .st-teacher-status { margin-top: 0.5rem; } .st-room-tabs { display: flex; flex-wrap: wrap; gap: 0.5rem; margin-bottom: 0.65rem; } .st-room-tab { font-family: var(--st-type, system-ui), sans-serif; font-size: 0.88em; font-weight: 700; padding: 0.4rem 0.85rem; border: 2px solid var(--st-border); border-radius: 999px; background: var(--st-card); color: var(--st-ink); cursor: pointer; } .st-room-tab[aria-pressed=\"true\"] { background: var(--st-accent); color: var(--st-accent-ink); } .st-room-tab:disabled { color: #656453; border-color: #b4a98d; opacity: 1; cursor: not-allowed; } .st-audio-btn { display: inline-flex; align-items: center; margin-top: 0.35rem; margin-inline-end: 0.5rem; padding: 0.3rem 0.75rem; font-family: var(--st-type, system-ui), sans-serif; font-size: 0.9em; min-height: 2.5rem; font-weight: 700; border: 1px solid #a3783e; border-radius: 0.65rem; background: #ffedbe; color: var(--st-ink); cursor: pointer; } .st-audio-btn.st-audio-playing, button.st-sound-tile.st-audio-playing { background: var(--st-accent); color: var(--st-accent-ink); border-color: var(--st-border); } .st-room-tab:focus-visible, .st-audio-btn:focus-visible { outline: 3px solid #0b57d0; outline-offset: 2px; } .st-audio-btn.st-build-open { background: #dcf1df; border-color: #5c8870; color: #194e3c; } .st-audio-btn.st-retry-pair { gap: 0.55em; max-width: 100%; flex-wrap: wrap; justify-content: center; padding: 0.48em 0.65em; } .st-retry-pair span { padding: 0.15em 0.36em; border-radius: 0.35em; border: 1px solid currentColor; } .st-retry-pair .st-retry-current { background: #ffe4a0; color: #3c2c15; text-decoration: underline; } .st-choice.st-listen-focus { background: #ffedb9; outline: 3px solid #895f23; outline-offset: -4px; } .st-workshop { color: var(--st-ink); font: inherit; box-sizing: border-box; width: min(35em, calc(100vw - 1rem)); max-width: none; max-height: calc(100% - 1rem); background: var(--st-bg); border: 1px solid #9b8965; padding: 0; border-radius: 1.5rem; box-shadow: 0 16px 42px #0d242b55; overscroll-behavior: contain; text-align: center; margin: auto; } .st-workshop[open] { animation: st-workshop-in 270ms ease-out both; } .st-workshop::backdrop { background: #0c242ad9; backdrop-filter: blur(9px); } .st-workshop-head { isolation: isolate; position: relative; display: flex; align-items: center; justify-content: space-between; gap: 0.6em; background: linear-gradient(#173e4a, #27645e); min-height: 6.8em; padding: 0.5em 1em; color: #fff7dd; text-align: start; } .st-build-hills { position: absolute; z-index: -1; width: 100%; height: 100%; inset: 0; } .st-workshop-head .st-pip-svg { width: 5.5em; height: auto; flex-shrink: 0; } .st-workshop-head .st-btn { margin-bottom: auto; background: #17464a; color: white; border-color: #c1d5bf; font-size: 0.88em; } .st-workshop-name { flex: 1; text-shadow: 0 1px 3px #13413b; } .st-workshop-name h2 { margin: 0; color: inherit; font: bold 1.6em/1.1 Georgia, serif; } .st-workshop-step { margin-top: 0.35em; font-weight: 650; color: #ffdf95; } .st-workshop-body { padding: 1em 1.25em 1.35em; } .st-workshop-body h3 { font-size: 1.4em; line-height: 1.25; margin: 0; color: var(--st-ink); } .st-workshop-body h3:focus { outline: none; } .st-workshop[data-st-phase=\"read\"] h3 { font-size: 2em; } .st-practice-instruction, .st-practice-status { margin: 0.4em auto 0; max-width: 29em; line-height: 1.4; } .st-practice-status { font-size: 0.96em; color: #5d462c; margin-top: 0.85em; } .st-practice-status:empty { margin-top: 0; } .st-workshop .st-btn:disabled { box-shadow: none; } .st-practice-row { display: flex; gap: 0.6em; flex-wrap: wrap; justify-content: center; align-items: center; margin: 0.85em 0 0; } .st-practice-row .st-audio-btn, .st-practice-row .st-btn { margin: 0; min-height: 2.85rem; font-size: 0.94em; padding: 0.45em 0.85em; } .st-practice-lights { min-height: 5.2em; border-radius: 1em; padding: 0.75em 0.5em; background: radial-gradient(ellipse at 50% 85%, #337374, #214b49 72%, #193f3f); color: #f6e9c3; box-shadow: inset 0 3px 12px #102f39aa; gap: 0.18em; } .st-count-lamp { width: clamp(2.5em, 11vw, 3.6em); transform-origin: 50% 0; animation: st-light-lamp 560ms ease-out both; } .st-count-text { display: block; font-size: 1.1em; font-weight: 750; margin-top: 0.4em; } .st-build-slots, .st-built-word { gap: 0.4em; background: #f5eddb; border: 1px solid #e4d5bb; border-radius: 1em; padding: 1em 0.4em; } .st-build-slot, .st-build-key { display: inline-flex; flex-direction: column; justify-content: center; align-items: center; box-sizing: border-box; min-width: 2.3em; min-height: 2.3em; border-radius: 0.5em; padding: 0.2em 0.4em; font: bold 1.45em/1.2 var(--st-type); color: #243f34; background: #fff8df; border: 1px solid #987148; box-shadow: 0 3px 0 #d5b480; cursor: pointer; } .st-build-slot { background: #fffcf5; box-shadow: inset 0 3px 0 #d4c8b175; border: 2px dashed #a18f72; } .st-build-slot strong { line-height: 1.2; min-height: 1.2em; } .st-build-slot span { font-size: 0.51em; color: #745132; } .st-build-slot[data-st-slot=\"next\"] { border-style: solid; border-color: #116155; box-shadow: 0 0 0 3px #c6e3cf; } .st-build-slot[data-st-slot=\"filled\"] { background: #e3eddb; border: 2px solid #628368; } .st-build-slot[data-st-slot=\"filled\"] strong, .st-built-word > * { animation: st-workshop-in 210ms ease-out both; } .st-build-key:enabled:active { transform: translateY(2px); box-shadow: none; } .st-build-key:disabled { opacity: 0.55; cursor: default; } .st-build-key.st-tile-silent { cursor: default; border-style: dashed; box-shadow: none; } .st-built-word .st-build-key:is(.st-lit, .st-audio-playing), .st-build-slot.st-audio-playing { background: #105c52; color: white; box-shadow: 0 3px 0 #133c37; } .st-build-slot.st-audio-playing span { color: #ffe29a; } @keyframes st-workshop-in { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: none; } } @keyframes st-light-lamp { 0% { opacity: 0.4; transform: translateY(-8px) rotate(-18deg) scale(0.75); } 38% { opacity: 1; transform: rotate(9deg) scale(1.04); } 66% { transform: rotate(-4deg); } 100% { transform: none; } } @media (max-width: 520px), (max-height: 530px) { .st-workshop-head { min-height: 5.85em; padding: 0.5em 0.6em; } .st-workshop-head .st-pip-svg { width: 3.75em; } .st-workshop-name h2 { font-size: 1.25em; } .st-workshop-step { font-size: 0.9em; } .st-workshop-head .st-btn { padding: 0.35em 0.55em; } .st-workshop-body { padding: 0.85em 0.65em 1.1em; } .st-practice-row { gap: 0.42em; margin-top: 0.7em; } .st-practice-row .st-audio-btn, .st-practice-row .st-btn { padding: 0.35em 0.56em; } .st-build-slot, .st-build-key { min-width: 2.15em; font-size: 1.3em; } .st-build-slots, .st-built-word { padding: 0.75em 0.2em; gap: 0.24em; } } @media (forced-colors: active) { .st-build-hills { display: none; } .st-build-slot[data-st-slot=\"next\"], .st-build-key.st-lit { outline: 3px solid Highlight; } } .st-cottage-header .st-btn-row > .st-btn.st-open-books, .st-cottage-header .st-btn-row > .st-btn.st-read-errand { background: #ffedbd; color: #563612; border-color: #a47535; display: inline-flex; align-items: center; justify-content: center; gap: .42em; } .st-workshop.st-books-dialog { width: min(58em, calc(100vw - 1rem)); } .st-books-dialog .st-practice-instruction { max-width: 43em; margin-inline: auto; } .st-bookshelf { display: grid; grid-template-columns: repeat(4, minmax(0,1fr)); gap: 1.15em; margin: 1.65em 0 1em; padding: 0 .85em .55em; border-bottom: .8em solid #b87542; border-radius: .35em; box-shadow: 0 .25em #633623, 0 .7em .5em -.42em #5a372755; background: linear-gradient(0deg, #e6b776 .45em, transparent .5em); } .st-cover { --binding: #8c3432; position: relative; isolation: isolate; display: flex; flex-direction: column; align-items: center; font: 1em/1.38 var(--st-type); border: 1px solid #392323; border-radius: .63em .34em .34em .65em; background: linear-gradient(90deg, #110d1a66, #0000 3%, #ffffff26 6%, #0005 7%, #0000 8.5%), var(--binding); box-shadow: inset 0 0 0 3px #ffffff1a, 0 3px #ead5a0, 0 5px #fff6d4, 0 7px #462920, 2px 8px 6px #39232366; color: #ffefca; text-align: center; padding: 1.06em .56em .9em 1.06em; transition: transform .22s ease; min-width: 0; cursor: pointer; } .st-cover::before { content: \"\"; position: absolute; inset: .42em .4em .45em .96em; z-index: -1; border: 1px solid #e2bc7c; border-radius: .18em; } .st-cover[data-st-book=\"mina\"] { --binding: #234e66; } .st-cover[data-st-book=\"bram\"] { --binding: #693f5c; } .st-cover[data-st-book=\"tessa\"] { --binding: #175548; } .st-cover[data-st-book=\"linden\"] { --binding: #7b4f1b; } .st-cover[data-st-book=\"cora\"] { --binding: #1d3d5c; } .st-bookshelf:has(.st-cover[data-st-book=\"linden\"]) { grid-template-columns: repeat(3, minmax(0, 1fr)); } .st-cover:focus-visible { outline: 3px solid #0b57d0; outline-offset: 5px; } @media (hover:hover) { .st-cover:hover { transform: translateY(-.47em); } } .st-cover .st-cover-picture { width: 90%; border: 2px solid #e8ca85; border-radius: 48% 48% 18% 18% / 53% 53% 19% 19%; } .st-cover-picture * { animation: none !important; } .st-cover-title { font: 700 1.22em/1.24 Georgia,serif; padding: .68em .32em .5em; text-wrap: balance; margin-block: auto; } .st-cover-byline { font: 500 .86em/1.3 var(--st-type); padding: 0 .5em .35em; color: #fffdf2; } .st-cover-done { display: inline-block; margin-top: .25em; padding: .16em .62em; border-radius: 999px; background: #dff4e7; color: #10493c; border: 1px solid #6ba68e; font: 700 .78em/1.25 var(--st-type); } .st-shelf-progress { margin: .35em auto .25em; font-size: .92em; font-weight: 700; color: #146153; } .st-shelf-meter { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 0.45em 0.75em; margin: 0.35em auto 0.3em; } .st-shelf-meter .st-shelf-progress { margin: 0; } .st-shelf-bar { width: min(11rem, 100%); height: 0.55rem; border-radius: 999px; border: 1px solid #78a18d; background: #e3ece6; overflow: hidden; appearance: none; -webkit-appearance: none; } .st-shelf-bar::-webkit-progress-bar { background: #e3ece6; border-radius: 999px; } .st-shelf-bar::-webkit-progress-value { background: #146153; border-radius: 999px; } .st-shelf-bar::-moz-progress-bar { background: #146153; border-radius: 999px; } .st-badge-go-btn { margin-top: 0.35rem; min-height: 2.35rem; font-size: 0.86em; padding: 0.32em 0.78em; } .st-bookmark { position: absolute; top: -.75em; background: #ffdd89; color: #513212; border: 1px solid #85491e; border-radius: 1em; padding: .16em .67em; font-weight: 750; font-size: .8em; } @media (max-width: 780px) { .st-bookshelf { grid-template-columns: repeat(2, minmax(0,1fr)); gap: 1.55em .92em; padding-inline: .3em; } .st-cover .st-cover-picture { max-width: 12em; } } .st-shell[data-st-large-print=\"1\"] .st-bookshelf { grid-template-columns: repeat(2, minmax(0,1fr)); } @media (max-width: 440px) { .st-bookshelf { padding-inline: 0; gap: 1.55em .6em; } .st-cover { font-size: .92em; } .st-cover-title { font-size: 1.08em; } .st-shell[data-st-large-print=\"1\"] .st-bookshelf { grid-template-columns: 1fr; } } .st-workshop.st-listen-room { width: min(57em, calc(100vw - 1rem)); } .st-workshop[data-st-phase=\"family\"] h3 { font-size: 1.35em; } .st-workshop[data-st-phase=\"family\"] h4 { margin-top: 1em; } .st-workshop[data-st-phase=\"family\"] h4:focus { outline: none; } .st-verb-pair strong { padding: 0.38em 0.52em; color: #1e4a46; font: 700 1.48em/1.2 var(--st-type); background: #e0efe6; border: 1px solid #729d85; border-radius: 0.45em; } .st-verb-pair > span { font-size: 1.5em; font-weight: 700; color: #42746a; } .st-verb-change { background: #b9e4f9; color: #193e54; border-radius: 0.15em; padding: 0 0.08em; margin-inline-start: 0.04em; text-decoration: underline; text-underline-offset: 0.12em; } .st-verb-pair .st-pair-hidden { border: 2px dashed #937733; color: #785924; min-width: 2.9em; background: #ffefd0; } .st-verb-pair .st-pair-current { outline: 3px solid #28654b; outline-offset: 3px; } .st-verb-pair mark { border-radius: 0.15em; padding: 0 0.08em; margin-inline-start: 0.04em; background: #ffdc77; color: #543607; } .st-reward-head .st-solved-pair { display: flex; flex-wrap: wrap; align-items: center; gap: 0.45em; font-size: 1em; max-width: 100%; } .st-verb-pair strong { max-width: 100%; overflow-wrap: anywhere; } .st-solved-pair strong { font-size: 1.32em; padding: 0.28em 0.45em; } .st-verb-pair strong:first-child .st-verb-change { text-decoration: line-through; text-decoration-thickness: 0.1em; background: #f6dcc5; color: #663e24; } .st-verb-pair strong:last-child .st-verb-change { display: inline-block; animation: st-add-letter 340ms ease-out both; } .st-verb-pair strong:last-child mark { display: inline-block; animation: st-workshop-in 360ms 300ms ease-out both; } @keyframes st-add-letter { 0% { opacity: 0; transform: translateX(-0.4em); } 70% { opacity: 1; transform: translateX(0.06em); } 100% { transform: none; } } @media (max-width: 380px) { .st-verb-pair.st-solved-pair, .st-practice-row.st-verb-pair { flex-direction: column; gap: 0.3em; } .st-verb-pair > span { line-height: 0.8; transform: rotate(90deg); } } .st-verb-options .st-btn[data-st-evidence=\"retry\"] { background: #fff0dc; border-color: #9d632e; border-style: dashed; } .st-verb-tip { margin-block: 0.35em; } .st-verb-open { background: #e2eff0; border-color: #477480; color: #234d57; } .st-listen-choose { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 0.5em; margin: 0 auto 0.8em; } .st-listen-choose select, .st-listen-solve input { background: #fffef8; border: 1px solid #86836b; border-radius: 0.65em; color: var(--st-ink); font: inherit; max-width: 100%; padding: 0.45em; min-height: 2.8rem; } .st-listen-choose .st-btn[aria-pressed=\"true\"] { background: #e7f1e7; color: #1a5347; } .st-listen-progress { background: #e1f1e9; color: #124c40; border: 1px solid #78a18d; font-size: 0.88em; } .st-echo-page { display:grid; grid-template-columns:minmax(0,43fr) minmax(0,57fr); align-items:center; gap:1.15em; min-width:0; margin:.48em auto; } .st-echo-page.st-echo-no-art { display:block; max-width:35em; } .st-echo-art[hidden] { display:none; } .st-echo-art .st-reading-picture { width:100%; max-width:none; margin:0; border:1px solid #8d9478; } .st-echo-words { min-width:0; } .st-echo-words h3 { font-size:1.1em; } .st-echo-line { font:600 1.41em/1.76 var(--st-type); margin:.51em auto .65em; text-align:start; text-wrap:pretty; } .st-echo-part { box-decoration-break:clone; -webkit-box-decoration-break:clone; border-radius:.13em; } .st-echo-grouped .st-echo-part { text-decoration-line:underline; text-decoration-thickness:.08em; text-underline-offset:.23em; text-decoration-color:#17675b; } .st-echo-grouped .st-echo-part:nth-child(even) { text-decoration-style:dashed; text-decoration-color:#8b5521; } .st-echo-words .st-echo-prompt { padding:.5em; color:#694315; background:#fff0c8; border:1px solid #bc9658; border-radius:.6em; font-weight:650; } .st-echo-page[data-st-your-turn] .st-echo-prompt { color:#194739; background:#d3f6df; border-color:#337265; } .st-echo-page [aria-pressed=true] { background:#22574d; color:white; border-color:#143b35; } .st-echo-page [data-st-practice=echo-play] { min-width:7em; justify-content:center; } .st-echo-page .st-swap-tools { gap:.35em; } .st-echo-tip { background:#f4efda; border-radius:.66em; padding:.76em .92em; text-wrap:balance; color:#293a31; margin:.96em auto; } .st-shell[data-st-large-print=\"1\"] .st-echo-page { display:block; } .st-shell[data-st-large-print=\"1\"] .st-echo-art { max-width:16em; margin:.3em auto .75em; } @media (max-width:735px) { .st-echo-page { display:block; margin:.2em auto; } .st-echo-art { max-width:18em; margin:0 auto .7em; } .st-echo-line { font-size:1.24em; line-height:1.68; } .st-echo-tip,.st-echo-words .st-echo-prompt { font-size:.96em; margin:.64em auto; } } @media (max-width:370px), (max-height:625px) { .st-echo-art, .st-shell[data-st-large-print=\"1\"] .st-echo-art { max-width:12.5em; } .st-echo-line { margin:.2em auto; } .st-echo-page .st-swap-tools .st-btn,.st-echo-page .st-swap-tools .st-audio-btn { padding:.42em .56em; } } .st-listen-spread { display: grid; grid-template-columns: minmax(0, 2fr) minmax(0, 3fr); align-items: start; gap: 1.1em; margin-top: 0.8em; } .st-listen-card { border-radius: 1.05em; background: #fff4d8; border: 1px solid #e2cea1; padding: 0.85em; } .st-listen-work { text-align: start; margin-block: 0.5em; } .st-listen-spread p { line-height: 1.5; } .st-listen-spread p:empty { display: none; } .st-listen-card .st-book-tools { gap: 0.32em; margin: 0.5em 0; } .st-listen-card .st-book-tools .st-audio-btn { padding: 0.25em 0.55em; font-size: 0.9em; } .st-listen-card .st-audio-btn[aria-pressed=\"true\"] { background: #265e51; color: white; border-color: #194435; } .st-listen-card .st-audio-btn[aria-pressed=\"true\"]::before { content: \"✓\"; margin-inline-end: 0.25em; } .st-listen-card .st-book-evidence { text-align: start; } .st-listen-label { display: block; color: #63502e; margin-top: 0.5em; font-size: 0.92em; } .st-listen-question { font: 700 1.1em/1.38 var(--st-type); margin: 0.32em 0 0.45em; } .st-listen-card .st-question-controls { margin: 0.35em auto 0.5em; } .st-listen-work .st-question-controls { justify-content: flex-start; margin: 0.35em 0 0.6em; } .st-listen-tip { font-size: 0.96em; color: #585139; margin: 0.4em auto; } .st-listen-prompt { text-align: start; font-size: 1.14em; font-weight: 560; margin: 0.4em auto 0.6em; } .st-listen-example { border-inline-start: 0.26em solid #55825b; padding-inline-start: 0.65em; font-size: 1.12em; } .st-listen-retell { border-top: 1px solid #bdaa7a; padding-top: 0.75em; margin-top: 0.9em; } .st-listen-retell p { margin: 0.25em auto 0.75em; } .st-listen-room .st-book-line { font-size: 1.04em; line-height: 1.46; padding: 0.54em; min-height: 2.75rem; } .st-listen-room .st-book-line:disabled { opacity: 1; cursor: default; color: var(--st-ink); } .st-listen-room .st-book-line.st-listen-current { background: #ffebac; outline: 3px solid #99660e; outline-offset: -3px; } .st-reading-row { display: flex; align-items: stretch; gap: 0.4rem; } .st-reading-row .st-book-line { flex: 1 1 auto; width: auto; min-width: 0; } .st-reading-row .st-listen-sent-btn { flex: 0 0 auto; margin: 0; min-width: 2.75rem; min-height: 2.75rem; padding: 0.4rem; justify-content: center; align-items: center; border-radius: 0.65em; } .st-reading-row .st-listen-sent-btn svg { display: block; flex: 0 0 auto; } .st-reading-row:has(.st-listen-current) .st-listen-sent-btn, .st-reading-row:has([data-st-reading=\"1\"]) .st-listen-sent-btn { border-color: #99660e; box-shadow: 0 0 0 2px #ffdf8d; } .st-reading-picture { width: 100%; display: block; margin: 0 auto 0.75em; border-radius: 0.75em; } .st-bar-model { font-variant-numeric: tabular-nums; margin: 0.8em 0 0.55em; } .st-bar-label { color: #4a523d; font-size: 0.95em; font-weight: 650; display: block; margin-bottom: 0.45em; } .st-bar-row, .st-bar-strip { display: flex; align-items: stretch; gap: 2px; } .st-bar-row { margin-block: 0.27em; } .st-bar-name { align-self: center; width: 4.2em; text-align: start; font-size: 0.92em; } .st-bar-strip { flex: 1; min-width: 0; } .st-bar-cell { display: flex; flex: 0 0 0; flex-direction: column; align-items: center; justify-content: center; background: #c0e3db; border: 1px solid #428675; color: #16453b; border-radius: 0.4em; min-height: 2.9em; animation: st-workshop-in 270ms ease-out both; } .st-bar-cell span { font-size: 0.82em; } .st-bar-cell:nth-child(even) { background: #c5e3ee; border-color: #467e93; color: #214861; } .st-bar-cell.st-bar-unknown { background: #fffbec; border: 2px dashed #9a6420; color: #734312; } .st-bar-cell.st-bar-filled { background: #f7d479; border-style: solid; } @media (prefers-reduced-motion: no-preference) { .st-shell:not([data-st-calm=\"1\"]):not([data-st-reduced-motion=\"1\"]) .st-bar-cell.st-bar-filled { animation: st-bar-solve 360ms ease-out 1; } } @keyframes st-bar-solve { 0% { transform: scale(0.94); } 55% { transform: scale(1.06); } 100% { transform: scale(1); } } .st-model-help summary { color: var(--st-accent); font-weight: 650; padding: 0.6em 0.2em; cursor: pointer; } .st-model-help p { margin: 0.15em auto; } .st-equation-options { display: flex; gap: 0.5em; flex-wrap: wrap; } .st-equation-options .st-book-line { flex: 1 0 auto; justify-content: center; width: auto; font-variant-numeric: tabular-nums; font-weight: 700; } .st-listen-solve { display: flex; flex-wrap: wrap; gap: 0.5em; align-items: center; margin-bottom: 0.7em; } .st-listen-solve strong { flex: 1 1 100%; } .st-listen-solve label { display: flex; flex-wrap: wrap; gap: 0.4em; align-items: center; font-size: 1.1em; font-weight: 700; } .st-listen-solve label span { font-size: 0.92em; font-weight: 500; } .st-listen-solve input { width: 4.2em; text-align: center; } .st-listen-solve input:disabled { color: #14523f; opacity: 1; background: #daefe1; } .st-shell[data-st-large-print=\"1\"] .st-listen-spread { grid-template-columns: minmax(0,1fr); } .st-shell[data-st-large-print=\"1\"] .st-reading-picture { max-width: 15em; } @media (max-width: 43rem) { .st-verb-pair strong { font-size: 1.18em; } .st-verb-options .st-btn { flex: 1 0 100%; } .st-listen-spread { grid-template-columns: minmax(0,1fr); gap: 0.3em; } .st-listen-spread > .st-listen-card { padding: 0.6em; } .st-reading-picture { max-width: 13em; } .st-listen-room[data-st-listening^=\"read\"] .st-listen-spread > .st-listen-card { display: contents; } .st-listen-room[data-st-listening^=\"read\"] .st-book-tools { position: sticky; top: 0; margin: 0; background: var(--st-bg); z-index: 1; padding: 0.35em 0; } .st-listen-room[data-st-listening^=\"read\"] .st-listen-question { margin: 0; } .st-listen-room[data-st-listening^=\"read\"] [data-st-practice=\"listen-next\"] { justify-self: center; } .st-listen-room[data-st-listening^=\"read\"] .st-reading-lines { margin-top: 0; } .st-listen-choose select, .st-listen-choose .st-btn { min-height: 2.8rem; font-size: 0.96em; } .st-listen-question { font-size: 1.04em; } .st-listen-room .st-book-line { font-size: 1em; } .st-reading-row { gap: 0.3rem; } .st-reading-row .st-listen-sent-btn { min-width: 2.75rem; min-height: 2.75rem; padding: 0.35rem; } .st-listen-card .st-book-tools .st-audio-btn { padding-inline: 0.45em; } } .st-btn.st-pencil-open { display:inline-flex; align-items:center; gap:.4em; background:#eaf6ed; border-color:#608d71; color:#174533; } .st-pencil-open svg { flex:none; } .st-pencil-shelf .st-cover[data-st-sound-book=\"kite\"] { --binding:#176153; } .st-pencil-shelf .st-cover[data-st-sound-book=\"chick\"] { --binding:#225574; } .st-pencil-shelf .st-cover[data-st-sound-book=\"stage\"] { --binding:#66406b; } .st-pencil-shelf .st-cover[data-st-sound-book=\"train\"] { --binding:#91324a; } .st-pencil-shelf .st-cover[data-st-sound-book=\"bay\"] { --binding:#18566d; } .st-pencil-shelf .st-cover[data-st-sound-book=\"camp\"] { --binding:#505287; } .st-pencil-shelf .st-cover[data-st-sound-book=\"parade\"] { --binding:#803858; } .st-pencil-shelf .st-shelf-label { margin:1.1em 0 .2em; font:700 1.13em/1.3 Georgia,serif; color:#354938; } .st-pencil-shelf .st-shelf-label + .st-bookshelf { margin-top:1.13em; } .st-pencil-shelf .st-bookshelf + .st-shelf-label { margin-top:1.35em; } .st-pencil-shelf .st-cover-title { text-wrap:balance; } .st-pencil-shelf .st-sound-scene { height:100%; } .st-pencil-shelf .st-bookshelf.st-one-book { grid-template-columns:minmax(0,13em);justify-content:center; } .st-workshop.st-sound-reader { width:min(58em,calc(100vw - 1rem)); } .st-workshop.st-sound-reader .st-workshop-body { padding-bottom:1em; } .st-sound-reader .st-workshop-body h3 { text-wrap:balance; font-family:Georgia,serif; font-size:1.48em; } .st-sound-reader .st-workshop-body h4 { font-size:1.14em; margin:.52em auto; line-height:1.24; text-wrap:balance; color:var(--st-ink); } .st-sound-reader .st-workshop-body h4:focus { outline:none; } .st-sound-spread { display:grid; grid-template-columns:1.12fr 1fr; align-items:center; gap:1.2em; margin:.88em 0 .5em; } .st-sound-spread > *, .st-sound-reread > * { min-width:0; } .st-draw-live { overflow:hidden; border:1px solid #544b4344; border-radius:1em; box-shadow:0 .23em 0 #472f1410; } .st-draw-line { text-align:start; font-weight:600; font-size:1.14em; line-height:1.45; margin:.6em 0 .45em; color:var(--st-ink); } .st-swap-panel { min-width:0; background:#fffbf0; padding:.9em .78em; border:1px solid #d9c8a1; border-radius:1em; } .st-swap-tools,.st-reason-options { display:flex; justify-content:center; flex-wrap:wrap; align-items:center; gap:.5em; margin:.74em auto 0; } .st-swap-tools .st-btn, .st-swap-tools .st-audio-btn, .st-reason-options .st-btn { min-height:max(44px,2.7em); min-width:44px; margin:0; padding:.5em .8em; font-size:.91em; } .st-swap-tools .st-btn.st-audio-playing, .st-swap-tools .st-audio-btn.st-audio-playing { color:white; background:#155d53; } .st-story-listen { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); max-width:22em; align-items:stretch; } .st-swap-tools.st-story-listen > button { justify-content:center; padding-inline:.42em; min-width:0; min-height:max(44px,2.7em); line-height:1.3; text-align:center; } .st-story-listen [data-st-practice=\"lesson-model\"] { grid-column:1/-1; } .st-story-listen [data-st-practice=\"story-time\"] svg { vertical-align:-.12em; margin-inline-end:.42em; } .st-swap-tools.st-swap-help { border-top:1px solid #d0c3a5; padding-top:.65em; } .st-swap-tools.st-swap-help .st-btn { background:transparent; } .st-swap-pair { font-size:1.23em; display:flex; align-items:center; justify-content:center; gap:.42em; flex-wrap:wrap; line-height:1.2; padding:.23em .1em; } .st-swap-spelling { display:inline-flex; flex:none; gap:.12em; font-weight:750; color:#153d37; } .st-swap-spelling > span, .st-swap-spelling > button { display:grid; place-items:center; min-width:1.47em; min-height:1.92em; padding:0 .14em; border:1px solid #91ac96; background:#eef8ef; border-radius:.3em; box-sizing:border-box; } .st-swap-spelling > .st-changed-sound, .st-swap-boxes > .st-place-here { color:#592e0d; background:#ffda78; border-color:#9b5c1e; } .st-swap-spelling > .st-changed-sound { text-decoration:underline; text-underline-offset:.16em; } .st-done-swap .st-swap-spelling:last-child .st-changed-sound { animation:st-ink-tile .48s .15s ease-out both; } @keyframes st-ink-tile { from { transform: translateY(-.65em); opacity:.2; } } .st-swap-active { outline:3px solid #14605c;outline-offset:2px; border-radius:.37em; } .st-swap-arrow { color:#815737; } .st-mystery { min-width:3.7em; padding:.25em; color:#705023; border:2px dashed #ac8651; background:#ffefc5; font-weight:750; border-radius:.38em; } .st-swap-tiles { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:.46em; } .st-swap-tiles .st-btn { display:grid; justify-items:center; align-content:center; gap:.23em; padding:.56em .15em; font-size:.95em; min-width:0; color:#153d37; } .st-swap-tiles .st-swap-letter { font-size:1.45em; line-height:1.1; } .st-swap-boxes { display:flex; align-items:center; gap:.18em; } .st-swap-boxes > span { height:.94em; width:.92em; border:1px solid #687d6c; border-radius:.16em; } .st-swap-boxes > .st-place-here { background:#ffd66c; border-color:#8a4b13; box-shadow:inset 0 -.17em 0 #8a4b13; } .st-swap-spelling > button { font:inherit; color:inherit; cursor:pointer; padding:.14em; min-height:44px; min-width:max(44px,1.52em); touch-action:manipulation; } .st-swap-spelling > button:focus-visible, .st-swap-spelling > button:hover { outline:3px solid #145b52; outline-offset:1px; z-index:1; } .st-swap-spelling > button.st-audio-playing { color:#fff; background:#17594d; border-color:#073b35; } .st-done-swap[data-st-operation=\"remove\"] .st-swap-spelling:first-child .st-changed-sound { text-decoration:line-through 2px; animation:st-out-tile .74s .18s ease-out; } .st-done-swap[data-st-operation=\"add\"] .st-swap-spelling:last-child .st-changed-sound { animation:st-in-tile .68s .13s ease both; } @keyframes st-out-tile { 46% { transform:translateY(-.39em) rotate(-7deg); box-shadow:0 .34em .2em #553e221f; } } @keyframes st-in-tile { 0% {transform:translateY(-.64em) scale(.68);opacity:.2} 65% {transform:translateY(.14em)} } .st-swap-panel .st-swap-pair[data-st-operation], .st-swap-panel .st-swap-pair.st-tap-model { flex-flow:column; gap:.12em; align-items:center; } .st-swap-panel .st-swap-pair[data-st-operation] .st-swap-arrow, .st-swap-panel .st-swap-pair.st-tap-model .st-swap-arrow { transform:rotate(90deg); } .st-swap-tiles[data-st-count=\"4\"] { grid-template-columns:repeat(2,minmax(0,1fr)); } .st-swap-tiles[data-st-count=\"5\"] { grid-template-columns:repeat(6,minmax(0,1fr)); } .st-swap-tiles[data-st-count=\"5\"] .st-place-sound { grid-column:span 2; } .st-swap-tiles[data-st-count=\"5\"] .st-place-sound:nth-child(4) { grid-column:2/4; } .st-swap-tiles[data-st-count=\"5\"] .st-swap-boxes { gap:.12em; font-size:.85em; } .st-model-script { max-width:34em; line-height:1.5; text-wrap:balance; } @media (max-width:580px) { .st-swap-pair[data-st-operation], .st-swap-pair.st-tap-model { flex-flow:column; gap:.14em; } .st-swap-pair[data-st-operation] .st-swap-arrow, .st-swap-pair.st-tap-model .st-swap-arrow { transform:rotate(90deg); } .st-swap-spelling > button { min-width:max(40px,1.38em); } } @media (max-width:410px) { .st-swap-spelling > button { min-width:clamp(34px,11.7vw,44px); min-height:44px; } .st-swap-tiles[data-st-count=\"5\"] .st-swap-boxes { font-size:.69em; } } .st-swap-tiles [data-st-retry], .st-reason-options [data-st-retry] { background:#fff1d8; border:2px dashed #a25b18; } .st-swap-status, .st-recording-notice, .st-draw-prompt { margin:.68em auto 0; line-height:1.45; color:#475440; font-size:.95em; max-width:45em; text-wrap:balance; } .st-swap-status { color:#573a21; } .st-swap-status:empty,.st-recording-notice:empty { display:none; } .st-sequence-grid,.st-endings-side,.st-evidence-page { display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:.8em;align-items:stretch; max-width:48em;margin:.95em auto .4em; } .st-sequence-card,.st-endings-side .st-reread-card,.st-evidence-page { box-sizing:border-box;padding:.6em;border:1px solid #c3aa7a;border-radius:1em;background:#fff9ea; line-height:1.38; } .st-sequence-card { min-width:0;text-align:center; } .st-sequence-card[data-st-picked=\"1\"] { background:#eef6e6;border-color:#89a083; } .st-order-number,.st-pick-label { display:block;min-height:1.6em;align-content:center;margin:.28em auto 0; } .st-order-number { color:#164c40; } .st-retell-pick,.st-clue-sentence { box-sizing:border-box;min-width:0;display:block;width:100%;padding:.31em; border:2px solid #a7b593;color:#193d36;background:white;cursor:pointer; border-radius:.87em;font:700 1em/1.4 var(--st-type);touch-action:manipulation; box-shadow:0 .16em #65785c; } .st-retell-frame { display:block;overflow:hidden;border-radius:.65em; } .st-retell-pick:is(:hover,:focus-visible),.st-clue-sentence:is(:hover,:focus-visible) { outline:3px solid #176052;outline-offset:1px; } .st-retell-pick[data-st-retry],.st-clue-sentence[data-st-retry] { border-style:dashed;border-color:#ab611e;background:#fff1d1; } .st-reader .st-point-here { outline:3px dashed #16634d;outline-offset:2px; } .st-order-quote { display:block; font-size:.94em; padding:.25em 0; } .st-order-quote[hidden] { display:none; } .st-order-audio { text-align:center;margin:.49em auto .15em; } .st-order-audio button { min-height:44px;max-width:100%; } .st-sequence-note { font-weight:650;line-height:1.45;font-size:1.06em;text-wrap:balance;color:#644121;text-align:center; } .st-sequence-note:empty { display:none; } .st-clue-list { display:grid;max-width:34em;margin:1.2em auto;gap:.74em; } .st-clue-sentence { display:flex;text-align:start;align-items:center;gap:.8em;font-weight:500;padding:.62em .87em;font-size:1.09em; } .st-choice-letter { display:grid;place-items:center;flex:none;background:#f4e3b9;color:#58361a;border-radius:50%;font-weight:800;width:1.96em;height:1.96em; } .st-clue-sentence[data-st-correct] { color:#123d31;background:#e4f3d7;border-color:#197158;box-shadow:0 .16em #175645; } .st-clue-sentence[data-st-correct] .st-choice-letter { background:#175645;color:white; } .st-clue-sentence[aria-disabled=\"true\"] { cursor:default; } .st-evidence-page { grid-template-columns:minmax(0,1fr) minmax(0,1.22fr);align-items:center;text-align:start; } .st-clue-pictures { text-align:center; } .st-clue-pictures .st-retell-frame { margin-bottom:.4em; } .st-evidence-text { line-height:1.6;font-size:1.13em; } .st-evidence-text mark { background:#ffe293;color:#372805;font-weight:700;box-decoration-break:clone; } .st-endings-side { grid-template-columns:repeat(2,minmax(0,1fr)); } .st-endings-side .st-reread-card { gap:.6em; } .st-endings-side p { margin:0;line-height:1.53;text-align:start; } .st-endings-side .st-order-audio { margin:auto auto .2em; } @media (max-width:680px) { .st-sequence-grid { grid-template-columns:1fr; gap:.62em; } .st-sequence-card { display:grid;gap:.2em .62em;padding:.45em;grid-template-columns:minmax(0,1.6fr) minmax(0,1fr);align-items:center; } .st-sequence-card .st-retell-frame,.st-sequence-card .st-retell-pick { grid-row:1/3;grid-column:1; } .st-sequence-card .st-order-quote { grid-column:1/-1; } .st-sequence-card .st-order-audio { margin:.25em auto; } .st-sequence-card[data-st-picked=\"0\"] .st-order-audio { grid-row:1/3;grid-column:2; } .st-sequence-card .st-order-audio button { padding-inline:.32em; } .st-endings-side,.st-evidence-page { grid-template-columns:minmax(0,1fr);max-width:26em; } .st-clue-sentence { gap:.52em; padding:.44em .52em; } } @media (max-width:420px) { .st-sequence-card { grid-template-columns:minmax(0,1.45fr) minmax(0,1fr); } .st-sequence-card .st-order-number,.st-sequence-card .st-pick-label { font-size:.89em; } } .st-swap-example { max-width:16em; margin:.5em auto; } .st-swap-example > svg { width:100%; border-radius:1.2em; } .st-draw-tag { margin:0 auto .54em; color:#155b4c; font-size:.94em; font-weight:750; } .st-ending-cards, .st-sound-reread { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:1em; margin:1em 0; } .st-ending-card,.st-reread-card { width:100%; display:flex; flex-direction:column; align-items:center; padding:0; margin:0; font:inherit; color:var(--st-ink); text-align:start; border:1px solid #b9ae8a; border-radius:1em; overflow:hidden; background:var(--st-paper,#fffef7); box-sizing:border-box; box-shadow:0 .22em 0 #44261b14; } .st-sound-reader button.st-reread-card,.st-ending-card { cursor:pointer; } .st-ending-card strong,.st-retell-change { padding:.62em .48em; font-size:1.14em; line-height:1.3; font-weight:750; } .st-sound-reread { grid-template-columns:repeat(3,minmax(0,1fr)); gap:.7em; margin-bottom:.88em; } .st-reread-text { padding:.75em .78em; font-size:1em; line-height:1.44; width:100%; box-sizing:border-box; } .st-reread-card.st-now-reading { outline:3px solid #166557; outline-offset:1px; } .st-reason-options[hidden], .st-sound-reader button[hidden] { display:none; } .st-sound-reader button:focus-visible { outline:3px solid #0c5bcd;outline-offset:3px; } .st-transfer-panel { max-width:24em; margin:.95em auto; } .st-transfer-done { display:grid; justify-items:center; padding:.48em; border:1px solid #c7cfb4; border-radius:.75em; background:#f5f8ec; } .st-transfer-done .st-swap-tools { margin:0; } .st-transfer-done .st-draw-line { margin:.2em auto; } .st-sound-notes { text-align:start; margin:1em auto 0; font-size:.93em; } .st-sound-notes summary { color:#245642; cursor:pointer; text-decoration:underline; text-underline-offset:.2em; font-weight:650; padding:.42em 0; } .st-sound-notes ul { padding-inline-start:1.1em; margin-block:.6em; } .st-shell[data-st-large-print=\"1\"] .st-sound-spread { grid-template-columns:1fr; justify-items:center; gap:.8em; } .st-shell[data-st-large-print=\"1\"] .st-sound-spread > *, .st-shell[data-st-large-print=\"1\"] .st-sound-reread { width:100%; max-width:26em; margin-inline:auto; box-sizing:border-box; } .st-shell[data-st-large-print=\"1\"] .st-sound-reread { grid-template-columns:1fr; } @media (max-width:780px) { .st-sound-spread { grid-template-columns:1fr; gap:.85em; margin:.74em auto; max-width:26em; } .st-sound-spread .st-draw-live { margin-inline:auto; max-width:21em; } .st-sound-reader .st-workshop-body h3 { font-size:1.25em; } .st-swap-panel { padding:.65em; } .st-draw-line { font-size:1.02em; } .st-swap-status, .st-swap-tools, .st-draw-prompt { margin-top:.47em; } .st-sound-reread { grid-template-columns:1fr; } .st-reread-card { display:grid; grid-template-columns:36% auto; align-content:center; } .st-reread-card .st-sound-scene { grid-row:1 / span 2; height:100%; min-height:5.4em; } .st-reread-card .st-draw-tag { margin:0 .56em .48em; } .st-reread-text { padding:.65em; } .st-sound-reader .st-book-nav { flex-wrap:wrap; gap:.4em; } } @media (max-width:520px) { .st-ending-cards { grid-template-columns:1fr; max-width:19em; margin:.72em auto; } .st-ending-card strong { padding:.3em; } .st-sound-spread .st-draw-live { max-width:18em; } .st-swap-pair { font-size:1.14em; } .st-swap-tools .st-btn,.st-swap-tools .st-audio-btn { font-size:.9em; padding:.45em .54em; } .st-swap-tiles .st-place-sound { font-size:.9em; } .st-swap-tools, .st-swap-tiles { gap:.4em; } .st-sound-reader .st-workshop-body { padding:.7em; } .st-shell[data-st-large-print=\"1\"] .st-reread-card { display:flex; } } @media (max-width:390px) { .st-swap-pair { gap:.28em; font-size:1em; } .st-swap-tiles .st-btn { min-height:44px; } .st-swap-panel { padding:.5em; } .st-swap-tiles .st-place-sound { font-size:.86em; } .st-reread-card { display:flex; } .st-sound-reader .st-workshop-head .st-pip-svg { display:none; } } .st-reread-tools { position:sticky; top:0; z-index:3; padding:.4em 0; background:var(--st-bg); } .st-partners { width:min(38em,calc(100vw - 1rem)); } .st-partners .st-workshop-step { overflow-wrap:anywhere; } .st-partner-tabs, .st-choose-pair { display:flex; justify-content:center; gap:.46em; flex-wrap:wrap; } .st-partner-tabs { margin:.85em auto .65em; } .st-partner-tabs .st-btn,.st-partners .st-partner-back { min-height:2.75em; font-size:.91em; padding:.5em .8em; } .st-partner-back { margin-top:.7em; } .st-partner-tabs [aria-pressed=true],.st-choose-pair [aria-pressed=true] { color:#164742; border-color:#347161; background:#cce9d7; box-shadow:inset 0 -.18em 0 #397e6b; } .st-partner-pair { padding:.6em .15em; border:1px solid #c5b28c; background:#fffdf3; border-radius:.9em; } .st-partner-pair .st-swap-spelling { font-size:1.16em; } .st-partner-note { margin:.6em auto .15em; max-width:29em; text-wrap:balance; } .st-rhyme-word { color:#123d38; font-size:1.52em; font-weight:720; line-height:1.65; padding:0 .18em; } .st-rhyme-ending { color:#502e10; background:#ffdd82; text-decoration:underline; text-underline-offset:.2em; border-radius:.14em; padding:.04em .1em .08em; } .st-rhyme-dot { color:#856547; } .st-partner-menu { margin:.8em auto 0; padding:.9em 0 0; border-top:1px solid #cfc3a4; display:grid; gap:.55em; } .st-partner-line { display:grid; grid-template-columns:7.8em minmax(0,1fr); align-items:baseline; gap:.3em; text-align:start; } .st-partner-line strong { font-size:.95em; } .st-choose-pair { justify-content:flex-start; } .st-choose-pair .st-mini-pill { min-height:2.55em; font-size:1em; padding:.25em .66em; margin:0; } .st-rhyme-options { display:grid; grid-template-columns:1fr 1fr; margin:1em auto; gap:.7em; } .st-rhyme-option { background:#fffdf2; border-radius:.82em; border:1px solid #c2b18e; display:grid; padding:.7em; min-width:0; gap:.65em; align-content:end; } .st-rhyme-option .st-audio-btn,.st-rhyme-option .st-btn { margin:0; padding:.6em .5em; font-size:1.03em; justify-content:center; text-align:center; } .st-rhyme-clue { display:flex; flex-wrap:wrap; gap:.16em; justify-content:center; font-size:1.46em; font-weight:720; } .st-rhyme-clue>span { padding:0 .09em; overflow-wrap:anywhere; } .st-rhyme-clue .st-swap-active { background:#ffe28b; } .st-rhyme-option [data-st-retry] { background:#fff1d8; border:2px dashed #a25b18; } .st-partner-task h4 { margin:.55em auto; } .st-partner-task h4:focus { outline:none; } .st-shell[data-st-large-print=\"1\"] .st-partner-line { display:block; } @media (max-width:520px) { .st-partner-line { display:block; } .st-partner-line strong { display:block; margin-bottom:.34em; } .st-partner-line,.st-choose-pair { text-align:center; justify-content:center; } .st-rhyme-clue { flex-direction:column; align-items:center; line-height:1.4; gap:.2em; font-size:1.26em; } .st-rhyme-clue .st-rhyme-dot { display:none; } .st-rhyme-option { padding:.58em .34em; } .st-partner-tabs .st-btn { padding:.45em .62em; } .st-partner-pair .st-swap-spelling { font-size:1em; } .st-partner-pair { padding:.46em .05em; } .st-rhyme-word { font-size:1.2em; } } @media (max-width:375px) { .st-partner-pair { font-size:.99em; gap:.3em; } .st-rhyme-options { gap:.4em; } } .st-line-spoken, .st-shell .st-point-word.st-line-spoken { color:#392711; background:#ffdf8d; box-shadow:0 2px 0 #ac6a27; } .st-read-back .st-fluent-btn { margin-inline-end:.4em; } .st-question-notice:empty { display:none; } .st-question-notice { color:#824210; font-size:.9em; } .st-book-question .st-line-spoken,.st-workshop .st-line-spoken { color:#392711; background:#ffdf8d; } .st-question-controls { display:flex; justify-content:center; flex-wrap:wrap; gap:.45em; margin:.6em auto; } .st-question-controls .st-audio-btn, .st-question-controls .st-btn { min-height:44px; margin:0; } .st-question-controls:empty { display:none; } .st-reader-play, .st-reader-options { gap:.44em; } .st-reader-options { margin-top:.44em; } .st-reader-options .st-btn { background:transparent; } .st-reader-options .st-btn[aria-pressed=\"true\"], .st-reader-play .st-btn[aria-pressed=\"true\"] { background:#d2eddb; color:#173a30; border-color:#195346; box-shadow:inset 0 -3px #39866e; } .st-reader-options .st-btn[aria-pressed=\"true\"]::before, .st-reader-play .st-btn[aria-pressed=\"true\"]::before { content:\"✓ \"; font-weight:900; } .st-reader-play [data-st-practice=\"narrate\"] { min-width:8em; } .st-reader .st-book-nav .st-btn[hidden] { display:none; } .st-line-practice .st-recording-notice:not(:empty) { padding:.44em .75em; border-radius:.55em; font-weight:650; background:#fff0c9; color:#624323; } @media(max-width:480px) { .st-reader[data-st-phase=\"one-line\"] .st-workshop-body > h3 { font-size:1.15em; margin:0 0 .15em; } .st-reader[data-st-phase=\"one-line\"] .st-practice-instruction { font-size:.9em; margin:0 auto .5em; } .st-reader-play .st-btn, .st-reader-options .st-btn, .st-reader-play .st-audio-btn { font-size:.86em; padding:.46em .4em; min-height:44px; max-width:100%; } .st-reader-play [data-st-practice=\"narrate\"] { min-width:6.6em; } .st-reader-options { display:grid; grid-template-columns:1fr 1fr; gap:.32em; } .st-reader-options .st-btn { line-height:1.25; height:100%; } .st-reader[data-st-phase=\"one-line\"] .st-book-nav { display:flex; flex-wrap:wrap; align-items:stretch; gap:.32em; } .st-reader[data-st-phase=\"one-line\"] .st-book-nav .st-btn { font-size:.86em; min-height:44px; padding:.44em .43em; margin:0; flex:1 1 min-content; min-width:min-content; overflow-wrap:normal; } .st-reader .st-workshop-body :is(.st-swap-tools,.st-book-nav,.st-book-tools) button { overflow-wrap:normal; text-wrap:balance; } } @media (forced-colors:active) { .st-line-spoken, .st-shell .st-point-word.st-line-spoken { outline:2px solid Highlight; } } .st-workshop.st-reader[data-st-phase=\"one-line\"] { width:min(72em,calc(100vw - 1rem)); } .st-workshop.st-reader[data-st-phase=\"one-line\"] .st-line-practice { grid-template-columns:minmax(0,55fr) minmax(0,45fr); column-gap:clamp(1rem,2.3vw,2em); } .st-workshop.st-reader[data-st-phase=\"one-line\"] .st-one-picture { border:1px solid #4d554944; border-radius:1.06em; box-shadow:0 .3em .7em #30261720; background:#fff8e4; overflow:hidden; } .st-workshop.st-reader[data-st-phase=\"one-line\"] .st-reader-paused * { animation-play-state:paused!important; transition:none!important; } .st-workshop.st-reader[data-st-phase=\"one-line\"] .st-one-page { min-width:0; } .st-workshop.st-reader[data-st-phase=\"one-line\"] .st-point-word { min-height:1.77em; border-radius:.14em; } .st-workshop.st-reader[data-st-phase=\"one-line\"] .st-point-word.st-line-spoken { color:#3a260f; background:#ffdf80; box-shadow:inset 0 -.11em #b77220; text-decoration:none; } .st-shell .st-reader[data-st-phase=\"one-line\"] .st-single-sentence:focus-visible { outline:2px solid var(--st-accent); outline-offset:2px; } @media(min-width:800px) { .st-workshop.st-reader[data-st-phase=\"one-line\"] .st-single-sentence { font-size:1.73em; text-align:center; line-height:1.8; } .st-shell[data-st-large-print=\"1\"] .st-workshop.st-reader[data-st-phase=\"one-line\"] .st-line-practice { display:grid; grid-template-columns:minmax(0,46fr) minmax(0,54fr); } .st-shell[data-st-large-print=\"1\"] .st-reader .st-line-practice .st-one-picture { max-width:none; } .st-shell[data-st-large-print=\"1\"] .st-workshop.st-reader[data-st-phase=\"one-line\"] .st-line-practice.st-no-picture { display:block; } } @media(max-width:799px) { .st-workshop.st-reader[data-st-phase=\"one-line\"] .st-line-practice { display:block; } .st-workshop.st-reader[data-st-phase=\"one-line\"] .st-one-picture { max-width:min(26em,62vh); } .st-workshop.st-reader[data-st-phase=\"one-line\"] .st-single-sentence { text-align:center; } } @media(max-width:480px) { .st-workshop.st-reader[data-st-phase=\"one-line\"] .st-workshop-body > h3 { position:absolute; width:1px; height:1px; overflow:hidden; clip-path:inset(50%); } .st-workshop.st-reader[data-st-phase=\"one-line\"] .st-reader-play { margin-top:.25em; } .st-workshop.st-reader[data-st-phase=\"one-line\"] .st-single-sentence { margin:.31em 0 .35em; } } .st-reading-hills { display:none; } .st-reader .st-reader-options [data-st-practice=\"class-view\"] { background:#224950; color:#fff9e6; border-color:#143c3b; } @media(max-width:480px) { .st-reader-options [data-st-practice=\"class-view\"] { grid-column:1 / -1; } } .st-shell .st-workshop.st-reader.st-class-view[data-st-phase=\"one-line\"] { display:flex; flex-direction:column; width:100%; max-width:none; height:100%; height:100dvh; max-height:100%; background:#0c252c; border:none; border-radius:0; margin:auto; color:#fff9e6; --st-stage-type:clamp(1.5rem,min(3.6vw,5.65vh),4.5rem); } .st-class-view .st-workshop-head .st-build-hills { display:none; } .st-shell .st-workshop.st-reader.st-class-view .st-workshop-head { background:#0c252c; flex:none; min-height:0; padding:.36em clamp(.75em,2vw,2em); } .st-class-view .st-workshop-name { display:flex; gap:1.2em; align-items:center; text-shadow:none; } .st-class-view .st-workshop-name h2 { font-size:clamp(1.3em,2.35vw,2.1em); } .st-shell .st-workshop.st-reader.st-class-view .st-workshop-head .st-pip-svg { width:3em; } .st-class-view .st-workshop-head .st-workshop-step { color:#ffdc98; font-weight:600; margin:0; } .st-class-view .st-workshop-head .st-btn { margin:auto 0; min-height:44px; font-size:1em; } .st-shell .st-workshop.st-reader.st-class-view .st-workshop-body { display:flex; flex-direction:column; padding:0; flex:1 0 auto; } .st-workshop.st-class-view .st-workshop-body > :is(h3,.st-practice-instruction) { position:absolute; width:1px; height:1px; overflow:hidden; clip-path:inset(50%); } .st-shell .st-workshop.st-reader.st-class-view[data-st-phase=\"one-line\"] .st-line-practice { display:flex; position:relative; isolation:isolate; flex-direction:column; margin:0; max-width:none; align-items:stretch; flex:1 0 auto; justify-content:center; gap:0; padding-top:.38em; background:radial-gradient(ellipse at 50% 70%,#42776a 5%,#1a4351 68%,#0c252c); } .st-class-view .st-reading-hills { display:block; position:absolute; width:100%; height:100%; inset:0; z-index:-1; } .st-shell .st-workshop.st-reader.st-class-view[data-st-phase=\"one-line\"] .st-one-picture { flex:1 0 10em; margin:0 auto; min-height:10em; width:98%; max-width:none; background:none; border:none; box-shadow:none; display:grid; place-items:center; border-radius:0; container-type:size; } .st-shell .st-workshop.st-reader.st-class-view .st-one-picture svg { width:auto; height:100%; max-width:100%; max-height:100%; border-radius:1.05em; box-shadow:0 0 0 2px #ebd097b8,0 .62em 1em #051c2480; } @supports(height:1cqh) { .st-shell .st-workshop.st-reader.st-class-view .st-one-picture svg { width:min(calc(100% - 1em),calc((100cqh - 1.5em) * var(--st-reader-ratio))); height:auto; } } .st-class-view .st-one-page { margin:0; background:#fffbef; color:#163639; padding:.55em 2.2vw; border-top:3px solid #e8c380; border-bottom:3px solid #e8c380; } .st-shell .st-workshop.st-reader.st-class-view[data-st-phase=\"one-line\"] .st-single-sentence { text-align:center; font-size:var(--st-stage-type); font-weight:600; line-height:1.55; text-wrap:balance; margin:0; overflow-wrap:normal; } .st-shell .st-workshop.st-reader.st-class-view[data-st-phase=\"one-line\"] .st-point-word { min-height:1.38em; line-height:1.26; text-decoration:none; padding:.04em .015em; } .st-class-view .st-reader-play, .st-class-view .st-reader-options, .st-class-view [data-st-practice=\"line-book\"],.st-class-view .st-recording-notice:empty { display:none; } .st-shell .st-reader.st-class-view[data-st-phase=\"one-line\"] .st-book-nav { border:0; flex:none; padding:.6em .75em; margin:0; display:flex; flex-wrap:wrap; align-items:stretch; gap:clamp(.3em,.78vw,.75em); justify-content:center; } .st-shell .st-reader.st-class-view[data-st-phase=\"one-line\"] .st-book-nav .st-btn { margin:0; min-height:44px; flex:0 1 auto; height:auto; padding:.5em .85em; background:#18474b; color:#fff; border:1px solid #90b6af; } .st-shell .st-reader.st-class-view[data-st-phase=\"one-line\"] .st-book-nav :is([data-st-practice=\"narrate\"],[aria-pressed=\"true\"]) { color:#163639; background:#ffe2a4; border-color:#ffd486; } .st-shell .st-reader.st-class-view[data-st-phase=\"one-line\"] .st-book-nav [data-st-practice=\"narrate\"] { min-width:8em; } .st-class-view :is(.st-book-nav,.st-workshop-head) .st-btn:focus-visible { outline:3px solid #ffe5a3; outline-offset:2px; } .st-class-view .st-one-focus { padding-bottom:.6em; } @media(min-width:720px) and (max-height:509px) { .st-shell .st-reader.st-class-view[data-st-phase=\"one-line\"] .st-book-nav .st-btn { font-size:.9em; padding:.4em .55em; } .st-shell .st-workshop.st-reader.st-class-view[data-st-phase=\"one-line\"] .st-one-picture { min-height:8em; flex-basis:8em; } } @media(max-width:900px) { .st-reader.st-class-view .st-workshop-name { display:block; } .st-reader.st-class-view .st-workshop-step { font-size:.87em; } } @media(max-width:900px) and (min-height:510px), (max-width:719px) { .st-shell .st-reader.st-class-view[data-st-phase=\"one-line\"] .st-book-nav { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); padding:.42em; gap:.32em; } .st-shell .st-reader.st-class-view[data-st-phase=\"one-line\"] .st-book-nav .st-btn { padding:.4em .24em; font-size:.9em; min-width:0; } .st-shell .st-reader.st-class-view[data-st-phase=\"one-line\"] .st-book-nav [data-st-practice=\"narrate\"] { grid-column:2; min-width:0; } } @media(max-width:600px) { .st-shell .st-reader.st-class-view .st-workshop-head .st-pip-svg { display:none; } .st-reader.st-class-view .st-workshop-name h2 { font-size:1em; } .st-reader.st-class-view .st-workshop-head .st-btn { font-size:.85em; padding:.35em .42em; } .st-reader.st-class-view .st-workshop-step { font-size:.81em; text-wrap:balance; } .st-shell .st-reader.st-class-view[data-st-phase=\"one-line\"] .st-book-nav .st-btn { font-size:.85em; overflow-wrap:anywhere; } } .st-line-practice { margin:1em auto; display:grid; grid-template-columns:minmax(0,39fr) minmax(0,61fr); align-items:center; gap:1.1em; } .st-line-practice.st-no-picture { display:block; max-width:31em; } .st-line-practice .st-one-picture[hidden] { display:none; } .st-line-practice .st-book-illustration { margin:auto; width:100%; } .st-line-practice .st-one-picture { aspect-ratio:auto; } .st-line-practice .st-one-picture svg { height:auto; display:block; } .st-single-sentence { text-align:start; font:600 1.54em/1.8 var(--st-type); margin:.22em auto .6em; text-wrap:pretty; } .st-point-word { margin:0; padding:.1em .038em; color:inherit; background:none; font:inherit; cursor:pointer; border:0; border-radius:.22em; text-decoration:underline 1px #548167; text-underline-offset:.22em; } .st-point-word:hover,.st-point-word[aria-pressed=true],.st-point-word.st-audio-playing,.st-point-word.st-line-current { background:#ffde80; color:#472e17; } .st-point-word:focus-visible { outline:3px solid #125ab1; outline-offset:2px; } .st-one-focus .st-sound-boxes { justify-content:center; margin-top:1em; } .st-shell[data-st-large-print=\"1\"] .st-line-practice { display:block; } .st-shell[data-st-large-print=\"1\"] .st-line-practice .st-one-picture { max-width:14em; } @media (max-width:740px) { .st-line-practice { display:block; margin:.56em auto; } .st-line-practice .st-one-picture { max-width:16em; } .st-single-sentence { font-size:1.32em; line-height:1.85; } .st-reread-tools { gap:.28em; } .st-reread-tools .st-btn { font-size:.85em; } .st-shell[data-st-large-print=\"1\"] .st-reread-tools { position:static; } } .st-sound-scene { display:block; width:100%; height:auto; overflow:hidden; } .st-sound-scene .st-draw-glints { opacity:0; } .st-draw-live .st-sound-scene :where(g)[class^=\"st-draw-\"] { transform-box: fill-box; transform-origin: 50% 50%; } .st-draw-live .st-draw-starlight { animation:st-star-glow 2.4s ease-in-out 2; } @keyframes st-star-glow { 0%,100% {opacity:1} 52% {opacity:.38} } .st-draw-live .st-sound-scene[data-st-beat=\"0\"] :is(.st-draw-ring,.st-draw-peal,.st-draw-splash, .st-draw-nap,.st-draw-toss,.st-draw-bounce,.st-draw-balance) { animation:none; } .st-draw-live [data-st-beat=\"0\"] :is(.st-draw-splash,.st-draw-peal) { opacity:0; } .st-draw-live [data-st-beat=\"0\"] .st-draw-soar { animation:st-kite-ready 1s both paused; } .st-draw-live [data-st-beat=\"1\"] .st-draw-soar { animation:st-kite-rise 1.55s ease-in-out; } @keyframes st-kite-ready { from,to {transform:translate(24px,42px) rotate(5deg)} } @keyframes st-kite-rise { from {transform:translate(24px,42px) rotate(5deg)} 64% {transform:translate(-10px,-11px) rotate(-4deg)} } .st-draw-live [data-st-beat=\"1\"] .st-draw-toss { animation:st-pass-out .95s linear both; } .st-draw-live [data-st-beat=\"1\"] .st-draw-bounce { animation:st-puppet 1.3s .4s ease; } .st-draw-live [data-st-beat=\"2\"] .st-draw-toss { animation:st-pass-back .95s linear both; } @keyframes st-pass-out { 0% {transform:translate(0,0)} 20% {transform:translate(11px,-10px)} 40% {transform:translate(22px,-11px)} 60% {transform:translate(34px,-4px)} 80% {transform:translate(45px,9px)} 100% {transform:translate(56px,30px)} } @keyframes st-pass-back { 0% {transform:translate(56px,30px)} 20% {transform:translate(45px,9px)} 40% {transform:translate(34px,-4px)} 60% {transform:translate(22px,-11px)} 80% {transform:translate(11px,-10px)} 100% {transform:translate(0,0)} } .st-draw-live .st-draw-glints { animation: st-sparkle-pair 1.15s .23s ease both; } .st-draw-live .st-draw-cloud { animation: st-cloud-shift 4.5s ease-out; } .st-draw-live .st-draw-gust { animation: st-kite-gust 2s ease-out; } .st-draw-live .st-draw-rain { animation: st-rainfall .54s linear 8; } .st-draw-live .st-draw-rug, .st-draw-live .st-draw-unfold { animation: st-lay-out .58s cubic-bezier(.15,.64,.24,1); } .st-draw-live .st-sound-scene .st-draw-wag { transform-origin:96% 68%; animation: st-pup-wag .55s ease-in-out 6; } .st-draw-live .st-sound-scene .st-draw-sniff { transform-origin:50% 85%; animation:st-pup-nose 1.9s ease 2; } .st-draw-live .st-draw-blink { animation:st-eye-blink 2.1s ease 2; } .st-draw-live .st-draw-shiver { animation:st-shiver .23s ease-out 5; } .st-draw-live .st-draw-nap { animation:st-doze 2.25s ease-in-out 2; } .st-draw-live .st-draw-scurry { animation:st-scurry 2s ease; } .st-draw-live .st-draw-splash { animation:st-ink-splash 1.1s ease-out; } .st-draw-live .st-draw-splash:nth-child(even) { animation-delay:.14s; } .st-draw-live .st-sound-scene .st-draw-ribbons { transform-origin:91% 1%; animation:st-ribbon-flight 1.4s ease-in-out 3; } .st-draw-live .st-draw-soar { animation:st-soar 2.4s cubic-bezier(.19,.79,.26,1); } .st-draw-live .st-draw-catch { animation:st-catch 1.32s ease-in; } .st-draw-live .st-draw-tug { animation:st-kite-tug 2s ease-in-out 2; } .st-draw-live .st-draw-waves { animation:st-wake 4.4s ease; } .st-draw-live .st-draw-foam { animation:st-wave 2.2s ease-in-out 2; } .st-draw-live .st-draw-mist { animation:st-bay-mist 4s ease-out; } .st-draw-live .st-draw-rock { animation:st-float-hull 2.4s ease-in-out 2; } .st-draw-live .st-draw-sail { animation:st-sail-in 1.95s ease-out; } .st-draw-live .st-draw-peep { animation:st-peep 1.4s ease 3; } .st-draw-live .st-sound-scene .st-draw-flap { transform-origin:90% 60%; animation:st-flap .46s ease-in-out 6; } .st-draw-live .st-sound-scene .st-draw-ring { transform-origin:50% 0; animation:st-swing-bell 1.8s ease-in-out; } .st-draw-live .st-draw-peal { animation:st-peal .85s ease-out 2; } .st-draw-live .st-draw-paddle { animation:st-paddle 2.2s ease-in-out; } .st-draw-live .st-draw-leap { animation:st-leap 1.45s ease-in-out; } .st-draw-live .st-draw-light { animation:st-screen-light 1.16s ease-out; } .st-draw-live .st-draw-curtain { animation:st-curtains-up 1.15s ease-out; } .st-draw-live .st-draw-nod { animation:st-tilt-head 1.9s ease 2; } .st-draw-live .st-draw-balance { animation:st-balance 1.9s ease 2; } .st-draw-live .st-draw-bounce { animation:st-puppet 1.9s ease 2; } .st-draw-live .st-draw-toss { animation:st-toss 1.9s linear 2; } .st-draw-live .st-draw-breeze { animation:st-scarf .84s ease-in-out 4; } .st-draw-live .st-draw-drip { animation:st-puddle .87s ease-out 5; } .st-draw-live .st-draw-panda { animation:st-tilt-head 1.7s ease 2; } .st-draw-live .st-draw-arrival { animation:st-approach 1.36s cubic-bezier(.12,.5,.43,1); } .st-draw-live .st-draw-climb { animation:st-track 1.85s ease-in-out; } .st-draw-live .st-draw-aboard { animation:st-board .65s 1.23s ease-out backwards; } .st-draw-live .st-sound-scene[data-st-beat] .st-draw-aboard { animation-delay:0s; } .st-draw-live .st-draw-chug { animation:st-engine .28s ease-in-out 5; } .st-draw-live .st-draw-steam { animation:st-vapour 1.68s ease-out 2; } .st-draw-live .st-draw-pass { animation:st-distance 1.85s ease-in-out; } .st-draw-live .st-draw-drive { animation:st-axle 1.36s cubic-bezier(.12,.5,.43,1); } .st-draw-live .st-draw-linkage { animation:st-crank 1.36s cubic-bezier(.12,.5,.43,1); } .st-draw-live .st-draw-climb :is(.st-draw-drive,.st-draw-linkage) { animation-duration:1.85s; animation-timing-function:ease-in-out; } .st-draw-live .st-draw-embrace { animation:st-wrap-paw 1.85s ease-in-out; } @keyframes st-wrap-paw { 0%,70% {opacity:0} 80% {transform:rotate(-12deg) translate(2px,7px)} } .st-draw-live .st-draw-slide { animation:st-snail-slide 1.85s ease-in-out; } .st-draw-live .st-draw-feelers { animation:st-antennae .92s ease-in-out 4; } .st-draw-live .st-sound-scene .st-draw-cuddle { transform-origin:50% 89%; animation:st-hug 1.2s 1s ease both; } .st-draw-live .st-sound-scene .st-draw-greet { transform-origin:72% 80%; animation:st-deer 1.28s ease-out; } @keyframes st-scarf { 45% { transform:skewY(-6deg) translateY(-2px) } } @keyframes st-puddle { 0% { transform:scale(.3);opacity:0 } 20% {opacity:1} 100% { transform:scale(1.26);opacity:0 } } @keyframes st-approach { from { transform:translateX(-220px) } } @keyframes st-track { from { transform:translateX(-194px) } } @keyframes st-distance { from { transform:translateX(42px) } } @keyframes st-board { 0% { opacity:0;transform:translateY(47px) } 60% {opacity:1;transform:translateY(-6px)} } @keyframes st-engine { 45% { transform:translateY(1.8px) } } @keyframes st-vapour { 0% {transform:translate(23px,16px) scale(.65); opacity:.15} 40% {opacity:1} 98% {transform:translate(-43px,-15px) scale(1.2);opacity:.12} } @keyframes st-axle { to { transform:rotate(360deg) } } @keyframes st-crank { to {transform:translateY(-11px) rotate(360deg) translateY(11px) rotate(-360deg)} } @keyframes st-snail-slide { 0% {transform:translateX(132px)} 23% {transform:translateX(108px) scaleX(.95)} 68% {transform:translateX(40px)} } @keyframes st-antennae { 40% { transform:skewX(6deg) translateX(-2px) } } @keyframes st-hug { 50% { transform:rotate(9deg) translate(3px,4px) } } @keyframes st-deer { 0% { transform:rotate(20deg) translate(5px,12px) } 67% { transform:rotate(-4deg) } } .st-draw-live .st-draw-cabby { animation:st-cab 1.42s ease-in-out; } .st-draw-live .st-draw-cabby .st-draw-drive { animation-duration:1.42s; animation-timing-function:ease-in-out; } .st-draw-live .st-draw-coast { animation:st-shore 2.5s ease; } .st-draw-live .st-draw-pincer { animation:st-claw .87s ease-in-out 4; } .st-draw-live .st-draw-foxhead { animation:st-tilt-head 2.1s ease-in-out 2; } .st-draw-live .st-sound-scene .st-draw-foxbrush { transform-origin:89% 80%; animation:st-bluff 1.4s ease-in-out 3; } .st-draw-live .st-draw-looksky { animation:st-look-up 1.5s ease; } .st-draw-live .st-draw-current { animation:st-current 1.95s ease-in-out 2; } .st-draw-live .st-sound-scene .st-draw-pennant { transform-origin:98% 30%; animation:st-pennant .75s ease-in-out 6; } .st-draw-live .st-sound-scene .st-draw-canvas { transform-origin:0 60%; animation:st-billow .83s ease; } .st-draw-live .st-draw-setoff { animation:st-sail-away 1.83s ease; } .st-draw-live .st-draw-wash { animation:st-wash .92s ease-in-out 2; } .st-draw-live .st-sound-scene .st-draw-bearwave { transform-origin:16% 96%; animation:st-ahoy .76s ease-in-out 4; } .st-draw-live .st-draw-doglook { animation:st-tilt-head 1.6s ease 2; } .st-draw-live .st-sound-scene .st-draw-dogwag { transform-origin:8% 84%; animation:st-wag-tail .48s ease-in-out 6; } @keyframes st-cab { from { transform:translateX(-209px) } 72% { transform:translate(2px,-4px) rotate(.7deg) } } @keyframes st-shore { from { transform:translateX(37px) } } @keyframes st-claw { 40% { transform:rotate(-11deg) translate(-2px,-8px) } } @keyframes st-bluff { 51% { transform:rotate(8deg) translateY(4px) } } @keyframes st-look-up { 0% { transform:rotate(13deg) } 62% {transform:rotate(-6deg)} } @keyframes st-current { 50% { transform:translate(-15px,2px) } } @keyframes st-pennant { 50% { transform:skewY(6deg) scaleX(.91) } } @keyframes st-billow { 0% { transform:scaleX(.12) skewY(8deg) } 65% {transform:scale(1.06,1.08)} } @keyframes st-sail-away { 0% { transform:translate(-52px,5px) } 45% { transform:translate(-24px,-4px) rotate(-2deg) } } @keyframes st-wash { 0% {opacity:0;transform:translate(12px,0) scaleY(.53)} 54% {opacity:1;transform:translate(-9px,-5px)} } @keyframes st-ahoy { 25% {transform:rotate(-23deg)} 72% {transform:rotate(10deg)} } @keyframes st-wag-tail { 22% {transform:rotate(-14deg)} 75% {transform:rotate(9deg)} } .st-draw-live .st-draw-firefly { animation:st-glowbugs 2.34s ease 2; } .st-draw-live .st-sound-scene .st-draw-ear { transform-origin:50% 94%; animation:st-ears 2.15s ease-in-out 2; } .st-draw-live .st-draw-bound { animation:st-hop-in .81s ease-out; } .st-draw-live .st-draw-tumble { animation:st-hop-too .82s .21s ease-out backwards; } .st-draw-live .st-draw-dim { animation:st-light-up .82s ease-in; } .st-draw-live .st-draw-lampglow { animation:st-oil 2.2s ease 2; } .st-draw-live .st-draw-heard { animation:st-sound-lines .94s ease 2; } .st-draw-live .st-sound-scene .st-draw-listen { transform-origin:50% 90%; animation:st-turn 1.4s ease-in-out; } .st-draw-live :is(.st-draw-chirp0,.st-draw-chirp1,.st-draw-chirp2) { animation:st-nestling .96s ease-in-out 3; } .st-draw-live .st-draw-beak { animation:st-cheep .96s ease-in-out 3; } .st-draw-live .st-draw-chirp1,.st-draw-live .st-draw-chirp1 .st-draw-beak { animation-delay:.19s; } .st-draw-live .st-draw-chirp2,.st-draw-live .st-draw-chirp2 .st-draw-beak { animation-delay:.38s; } .st-draw-live .st-draw-frog { animation:st-frog-jump .97s linear; } .st-draw-live .st-draw-pad { animation:st-rebound .76s .72s ease; } .st-draw-live .st-draw-ripple { animation:st-ripples 1.62s .75s ease 2; } .st-draw-live .st-draw-croak { animation:st-throat .64s 1s ease 3; } @keyframes st-glowbugs { 23% {opacity:.5;transform:translate(4px,-14px)} 65% {opacity:.93;transform:translate(-8px,-5px)} } @keyframes st-ears { 12% { transform:rotate(-6deg) } 24% { transform:rotate(2deg) } } @keyframes st-hop-in { 0% {transform:translate(-59px,40px)} 42% {transform:translate(-29px,-33px) rotate(7deg)} 79% {transform:translateY(7px) scaleY(.92)} } @keyframes st-hop-too { 0% {transform:translate(67px,47px)} 42% {transform:translate(27px,-39px) rotate(-7deg)} 82% {transform:translateY(8px) scaleY(.92)} } @keyframes st-light-up { 0% {opacity:.62} 62% {opacity:.06} 75% {opacity:.13} } @keyframes st-oil { 48% {transform:scale(.94);opacity:.63} } @keyframes st-sound-lines { 0% {opacity:0;transform:scale(.6)} 40% {opacity:1;transform:scale(1.18)} } @keyframes st-turn { 28%,75% { transform:translateX(5px) rotate(9deg) } } @keyframes st-nestling { 0% {transform:translateY(7px)} 28% {transform:translateY(-9px)} 79% {transform:translateY(2px)} } @keyframes st-cheep { 0%,72% {transform:translateY(-9px)} 28% {transform:translateY(5px)} } @keyframes st-frog-jump { 0% {transform:translate(-148px,9px) scale(.8)} 12% {transform:translate(-144px,19px) scale(.92,.69)} 24% {transform:translate(-117px,-31px) rotate(7deg) scale(.91,1.03)} 36% {transform:translate(-90px,-64px) rotate(6deg)} 48% {transform:translate(-63px,-78px) rotate(4deg)} 60% {transform:translate(-36px,-64px) rotate(2deg)} 72% {transform:translate(-12px,-31px)} 81% {transform:translate(0,11px) scale(1.06,.92)} 92% {transform:translate(0,-4px)} } @keyframes st-rebound { 19% {transform:translateY(10px)} 45% { transform:translateY(-3px) } } @keyframes st-ripples { 0% { transform:scale(.6);opacity:.4 } 44% {opacity:1} 92% {transform:scale(1.14);opacity:.6} } @keyframes st-throat { 23% { transform:translateY(3px) scale(1.16) } } .st-draw-live .st-draw-avenue { animation:st-procession 3s ease-in-out; } .st-draw-live .st-sound-scene .st-draw-lantern { transform-origin:50% 8%; animation:st-streetlights 1.4s ease-in-out 3; } .st-draw-live .st-draw-stride { animation:st-strut .68s ease-in-out 5; } .st-draw-live .st-sound-scene :is(.st-draw-stepback,.st-draw-stephigh) { transform-origin:50% 0; animation:st-lift .68s ease-in-out 5; } .st-draw-live .st-sound-scene .st-draw-stephigh { animation-name:st-place; } .st-draw-live .st-draw-skip { animation:st-beat-lines .68s ease-in-out 5; } .st-draw-live .st-sound-scene :is(.st-draw-pealleft,.st-draw-pealmid,.st-draw-pealright) { transform-origin:50% 16%; animation:st-ring-out 1.17s ease-in-out 3; } .st-draw-live .st-sound-scene .st-draw-pealleft { animation-delay:.08s; } .st-draw-live .st-sound-scene .st-draw-pealright { animation-delay:.22s; } .st-draw-live .st-draw-clapper { animation:st-clink 1.17s ease-in-out 3; } .st-draw-live .st-draw-chords { animation:st-note-rise 1.17s ease-in-out 3; } .st-draw-live .st-draw-jets { animation:st-fountain 1s ease-in-out 4; } .st-draw-live .st-draw-march { animation:st-step-up 2.4s ease; } .st-draw-live :is(.st-draw-follow0,.st-draw-follow1,.st-draw-follow2) { animation:st-strut .68s ease-in-out 5; } .st-draw-live .st-draw-follow1 { animation-delay:.19s; } .st-draw-live .st-draw-follow2 { animation-delay:.11s; } .st-draw-live .st-draw-waddle { animation:st-quack .68s ease-in-out 5; } @keyframes st-procession { from {transform:translateX(65px)} } @keyframes st-streetlights { 20% {transform:rotate(8deg)} 76% {transform:rotate(-6deg)} } @keyframes st-strut { 20% {transform:translate(2px,-4px) rotate(-1.4deg)} 72% {transform:translate(-2px,-4px) rotate(1.4deg)} } @keyframes st-lift { 22% {transform:translate(-7px,-14px) rotate(-6deg)} 53% {transform:translate(2px,0)} } @keyframes st-place { 50% {transform:translate(-2px,0)} 72% { transform:translate(12px,-21px) rotate(-8deg) } } @keyframes st-beat-lines { 22%,71% {opacity:.1;transform:scale(.85)} 52% {transform:scale(1.1)} } @keyframes st-ring-out { 20% {transform:rotate(14deg)} 71% {transform:rotate(-14deg)} } @keyframes st-clink { 28% {transform:translateX(15px)} 78% {transform:translateX(-15px)} } @keyframes st-note-rise { 0% {opacity:0;transform:translateY(19px)} 36% {opacity:1} 74% {transform:translateY(-15px)} } @keyframes st-fountain { 50% { transform:scaleY(.89) translateY(6px) } } @keyframes st-step-up { 0% {transform:translateX(-14px)} } @keyframes st-quack { 21% { transform:rotate(-4deg) } 72% {transform:rotate(4deg)} } .st-draw-live .st-sound-scene[data-st-beat=\"0\"] :is( .st-draw-drive,.st-draw-linkage,.st-draw-chug,.st-draw-steam,.st-draw-pass, .st-draw-bearwave,.st-draw-dogwag,.st-draw-cuddle,.st-draw-ripple,.st-draw-pad,.st-draw-croak, .st-draw-pealleft,.st-draw-pealmid,.st-draw-pealright,.st-draw-clapper,.st-draw-stride, .st-draw-stephigh,.st-draw-stepback,.st-draw-waddle,.st-draw-follow0,.st-draw-follow1,.st-draw-follow2 ) { animation:none; } .st-draw-live .st-sound-scene[data-st-beat=\"0\"] .st-draw-arrival { animation:st-wait-train 1s both; } .st-draw-live .st-sound-scene[data-st-beat=\"0\"] .st-draw-climb { animation:st-wait-slope 1s both; } .st-draw-live .st-sound-scene[data-st-beat=\"0\"] .st-draw-slide { animation:st-wait-snail 1s both; } .st-draw-live .st-sound-scene[data-st-beat=\"0\"] .st-draw-greet { animation:st-wait-deer 1s both; } .st-draw-live .st-sound-scene[data-st-beat=\"0\"] .st-draw-cabby { animation:st-wait-car 1s both; } .st-draw-live .st-sound-scene[data-st-beat=\"0\"] .st-draw-canvas { animation:st-furled 1s both; } .st-draw-live .st-sound-scene[data-st-beat=\"0\"] :is(.st-draw-chirp0,.st-draw-chirp1,.st-draw-chirp2) { animation:st-wait-birds 1s both; } .st-draw-live .st-sound-scene[data-st-beat=\"0\"] .st-draw-beak { animation:st-shut 1s both; } .st-draw-live .st-sound-scene[data-st-beat=\"0\"] .st-draw-bound { animation:st-left-rabbit 1s both; } .st-draw-live .st-sound-scene[data-st-beat=\"0\"] .st-draw-tumble { animation:st-right-rabbit 1s both; } .st-draw-live .st-sound-scene[data-st-beat=\"0\"] .st-draw-dim { animation:st-unlit 1s both; } .st-draw-live .st-sound-scene[data-st-beat=\"0\"] .st-draw-frog { animation:st-crouch 1s both; } .st-draw-live .st-sound-scene[data-st-beat=\"0\"] .st-draw-march { animation:st-wait-line 1s both; } .st-draw-live .st-sound-scene[data-st-beat=\"0\"] :is(.st-draw-chords,.st-draw-skip,.st-draw-embrace), .st-draw-live .st-sound-scene:is([data-st-beat=\"0\"],[data-st-beat=\"1\"]) :is(.st-draw-aboard,.st-draw-heard,.st-draw-wash) { animation:st-unseen 1s both; } .st-draw-live .st-sound-scene[data-st-beat=\"0\"] .st-draw-avenue { animation:st-wait-street 1s both; } .st-draw-live .st-sound-scene:is([data-st-beat=\"0\"],[data-st-beat=\"1\"]) .st-draw-setoff { animation:st-moored 1s both; } .st-draw-live .st-sound-scene:is([data-st-beat=\"0\"],[data-st-beat=\"1\"]) .st-draw-listen { animation:none; } .st-draw-live .st-sound-scene[data-st-beat=\"0\"] .st-draw-coast, .st-draw-live .st-sound-scene[data-st-beat=\"1\"][data-st-drawing=\"sail\"] .st-draw-coast { animation:st-wait-shore 1s both; } .st-draw-live .st-sound-scene:not([data-st-beat]) :is(.st-draw-setoff,.st-draw-wash,.st-draw-heard,.st-draw-listen) { animation-delay:.67s; animation-fill-mode:backwards; } @keyframes st-wait-train { from,to {transform:translateX(-220px)} } @keyframes st-wait-slope { from,to {transform:translateX(-194px)} } @keyframes st-wait-snail { from,to {transform:translateX(132px)} } @keyframes st-wait-deer { from,to {transform:rotate(20deg) translate(5px,12px)} } @keyframes st-wait-car { from,to {transform:translateX(-209px)} } @keyframes st-furled { from,to {transform:scaleX(.12) skewY(8deg)} } @keyframes st-wait-birds { from,to {transform:translateY(7px)} } @keyframes st-shut { from,to {transform:translateY(-9px)} } @keyframes st-left-rabbit { from,to {transform:translate(-59px,40px)} } @keyframes st-right-rabbit { from,to {transform:translate(67px,47px)} } @keyframes st-unlit { from,to {opacity:.62} } @keyframes st-crouch { from,to {transform:translate(-148px,9px) scale(.8)} } @keyframes st-wait-line { from,to {transform:translateX(-14px)} } @keyframes st-unseen { from,to {opacity:0} } @keyframes st-wait-street { from,to {transform:translateX(65px)} } @keyframes st-moored { from,to {transform:translate(-52px,5px)} } @keyframes st-wait-shore { from,to {transform:translateX(37px)} } @keyframes st-sparkle-pair { 0% {opacity:0;transform:scale(.7)} 36% {opacity:1} 100% {opacity:0;transform:scale(1.24)} } @keyframes st-cloud-shift { from {transform:translateX(-29px)} } @keyframes st-kite-gust { from {transform:translateX(-52px);opacity:.05} 60% {opacity:1} } @keyframes st-rainfall { from {transform:translate(7px,-19px)} } @keyframes st-lay-out { from {transform:scaleX(.12);opacity:.2} 75% {transform:scaleX(1.03)} } @keyframes st-pup-wag { 22% {transform:rotate(17deg)} 73% {transform:rotate(-12deg)} } @keyframes st-pup-nose { 30% {transform:rotate(5deg)} 63% {transform:translateY(3px) rotate(-2deg)} } @keyframes st-eye-blink { 0%,31%,39%,100% {transform:scaleY(1)} 35% {transform:scaleY(.1)} } @keyframes st-shiver { 35% {transform:translate(-2px,1px)} 70% {transform:translateX(2px)} } @keyframes st-doze { 50% {transform:translateY(-3px)} } @keyframes st-scurry { from {transform:translate(66px,-3px)} 48% {transform:translateX(27px) rotate(-7deg)} } @keyframes st-ink-splash { 0% {transform:translateY(18px);opacity:.1} 45% {transform:translateY(-13px)} } @keyframes st-ribbon-flight { 32% {transform:rotate(8deg)} 76% {transform:rotate(-12deg)} } @keyframes st-soar { from {transform:translate(96px,196px) rotate(18deg)} 48% {transform:translate(30px,39px) rotate(-5deg)} 80% {transform:translate(-6px,-7px) rotate(4deg)} } @keyframes st-catch { from {transform:translate(94px,-112px) rotate(-28deg)} 56% {transform:translate(-5px,13px) rotate(5deg)} 74% {transform:translate(4px,-4px)} } @keyframes st-kite-tug { 39% {transform:translate(-18px,6px) rotate(-9deg)} 72% {transform:translate(-5px,-4px) rotate(4deg)} } @keyframes st-wake { from {transform:translate(-57px,7px)} } @keyframes st-wave { 50% {transform:translate(-17px,4px)} } @keyframes st-bay-mist { from {transform:translateX(-42px);opacity:.22} } @keyframes st-float-hull { 28% {transform:translateY(4px) rotate(-2deg)} 68% {transform:translateY(-5px) rotate(2deg)} } @keyframes st-sail-in { from {transform:translate(-221px,18px) rotate(-6deg)} } @keyframes st-peep { 48% {transform:translateY(-4px) rotate(-7deg)} } @keyframes st-flap { 35% {transform:rotate(14deg)} } @keyframes st-swing-bell { 15% {transform:rotate(-24deg)} 39% {transform:rotate(20deg)} 61% {transform:rotate(-12deg)} 83% {transform:rotate(7deg)} } @keyframes st-peal { from {opacity:0;transform:translateX(-11px)} 50% {opacity:1;transform:translateX(8px)} } @keyframes st-paddle { from {transform:translate(-49px,16px)} 52% {transform:translate(-15px,-6px) rotate(-5deg)} } @keyframes st-leap { 0% {opacity:0;transform:translate(-40px,88px) rotate(-63deg)} 14% {opacity:1} 55% {transform:translate(-16px,-37px) rotate(4deg)} 90% {transform:translate(0,8px) rotate(22deg)} } @keyframes st-screen-light { from {opacity:.13} } @keyframes st-curtains-up { from {transform:translateX(58px)} } @keyframes st-tilt-head { 12% {transform:rotate(-4deg)} 43% {transform:rotate(4deg)} 85% {transform:rotate(1deg)} } @keyframes st-balance { 12% {transform:translate(1px,-3px)} 43% {transform:translate(1px,3px)} } @keyframes st-puppet { 43% {transform:translateY(2px)} 52% {transform:translateY(-3px)} } @keyframes st-toss { 0% {transform:translate(0,0)} 10% {transform:translate(11px,-10px)} 20% {transform:translate(22px,-11px)} 30% {transform:translate(34px,-4px)} 40% {transform:translate(45px,9px)} 50% {transform:translate(56px,30px)} 60% {transform:translate(45px,9px)} 70% {transform:translate(34px,-4px)} 80% {transform:translate(22px,-11px)} 90% {transform:translate(11px,-10px)} 100% {transform:translate(0,0)} } .st-workshop.st-reader { width: min(54em, calc(100vw - 1rem)); } .st-reader .st-workshop-head { min-height: 4.5em; } .st-reader .st-pip-svg { width: 4em; } .st-reader .st-workshop-step { margin-top: 0.15em; } .st-reader .st-workshop-name h2 { font-size: 1.45em; } .st-reader .st-practice-instruction:empty { display: none; } .st-book-spread { display: grid; grid-template-columns: 1fr 1fr; align-items: center; gap: 1em; margin-top: 0.8em; } .st-book-illustration { position: relative; display: block; border-radius: 0.85em; overflow: hidden; border: 1px solid #c3b492; background: #ffeaba; aspect-ratio: 3 / 2; } .st-book-illustration > svg { display: block; position: static; width: 100%; height: 100%; max-height: none; border-radius: 0; margin: 0; } .st-book-text { display: grid; grid-template-columns: minmax(0, 1fr); gap: 0.45em; } .st-book-line { background: #fffdf7; font: 500 1.12em/1.55 var(--st-type); text-align: start; padding: 0.6em; width: 100%; display: flex; align-items: baseline; gap: 0.6em; border: 1px solid #d3c8ac; border-radius: 0.65em; cursor: pointer; color: var(--st-ink); } .st-book-line:hover { background: #f1f6ec; border-color: #6b8e74; } .st-book-line[data-st-evidence=\"yes\"] { border-color: #367460; background: #dbf2df; } .st-line-number { flex: 0 0 1.75em; font-size: 0.74em; text-align: center; line-height: 1.75; font-weight: 750; border-radius: 50%; color: #fff; background: var(--st-accent); } .st-book-text .st-line-current { background: #ffdc7a; color: #493008; text-decoration: underline; text-underline-offset: 0.15em; } .st-book-question { margin: 0.85em 0 0.35em; } .st-book-question strong { display: block; font-size: 1.07em; line-height: 1.4; } .st-book-tools, .st-book-nav { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 0.5em; } .st-book-tools { justify-content: center; margin-top: 0.65em; } .st-book-tools .st-audio-btn { margin: 0; min-height: 2.8rem; font-size: 0.95em; } .st-book-evidence { font-size: 1em; color: #4f543f; margin: 0.55em auto; } .st-book-evidence[data-st-evidence=\"yes\"] { color: #1b5945; font-weight: 600; } .st-book-evidence[data-st-evidence=\"retry\"] { color: #7a411a; } .st-book-nav { border-top: 1px solid var(--st-line); margin-top: 0.85em; padding-top: 0.75em; } .st-book-order { display: grid; grid-template-columns: repeat(3, minmax(0,1fr)); margin: 1.1em 0 0.7em; gap: 0.7em; } .st-story-event { font: 600 1em/1.3 var(--st-type); padding: 0.45em; background: #fffcf5; border: 1px solid #a38660; border-radius: 1em; color: var(--st-ink); cursor: pointer; box-shadow: 0 3px #decbac; display: flex; flex-direction: column; align-items: stretch; gap: 0.45em; } .st-reading-light { opacity: 0; pointer-events: none; } .st-reading-light[data-st-detail] { opacity: 1; transition: transform 650ms cubic-bezier(0.3,0.08,0.43,1); } .st-reading-light[data-st-detail] .st-reading-wings { animation: st-buzz 240ms 4 ease-in-out; } .st-book-line[data-st-reading] { box-shadow: inset 4px 0 #b47821; background: #fff7dd; } .st-book-line[data-st-reading] .st-line-number { background: #ffc852; color: #422c16; } .st-book-tools [hidden] { display: none; } @keyframes st-buzz { 50% { transform: scaleX(.56) translateY(-2px); } } @keyframes st-greet-friends { 0% { transform: translate(6px,4px) rotate(3deg); } 26% { transform: translate(3px,-7px) rotate(-2deg); } 52% { transform: translate(0,1px); } 66% { transform: translate(0,-3px); } 100% { transform: none; } } .st-quest-art .st-picnic-guest { transform-box: fill-box; transform-origin: 50% 100%; animation: st-greet-friends 1.12s 0.45s both; } .st-quest-art .st-guest-1 { animation-delay: 0.85s; } .st-story-event .st-book-illustration { pointer-events: none; } .st-story-ordinal { font-size: 0.87em; font-weight: 750; color: #694111; } .st-story-event-caption { padding: 0 0.15em 0.4em; } .st-story-event[aria-pressed=\"true\"] { background: #dcf0e0; border-color: #36745f; box-shadow: 0 3px #9dbba6; cursor: default; } .st-story-event[aria-pressed=\"true\"] .st-story-ordinal { color: #1c624c; } .st-story-event[data-st-try-earlier], .st-book-line[data-st-evidence=\"retry\"] { border: 2px dashed #b06f36; background: #fff0d9; } .st-moment-page { text-align: start; line-height: 1.45; min-width: 0; } .st-moment-panel { width: 100%; min-width: 0; } .st-moment-panel .st-book-illustration { margin-inline: auto; } .st-moment-panel .st-btn { min-height: 2.8rem; } .st-moment-state { padding: .85em 1em; border-radius: .8em; border: 1px solid #b3cbbf; background: #eaf4ed; color: #183d32; } .st-moment-tag { color: #276657; font-size: .9em; } .st-moment-quote { font: 600 1.22em/1.4 var(--st-type); margin: .3em 0 0; } .st-moment-predict { margin: 1em .45em 0; } .st-moment-quiz { margin-top: .9em; } .st-moment-page .st-question-controls { justify-content: flex-start; margin: .45em 0 .35em; } .st-moment-quiz .st-book-line { margin-top: .5em; min-height: 2.7rem; font-size: 1em; } .st-moment-transfer { margin: .65em auto; background: #fff2d1; color: #50381b; padding: .75em 1em; line-height: 1.45; border-radius: .65em; border: 1px solid #e2c791; } .st-moment-transfer p { margin: .3em auto 0; } .st-reader[data-st-phase=\"moment\"] .st-book-evidence:empty { display: none; } [data-st-after=\"0\"] .st-path-lamp ellipse, [data-st-after=\"0\"] .st-bell-rings, [data-st-after=\"0\"] .st-lamp-reach, [data-st-after=\"0\"] .st-story-glimmer, [data-st-after=\"0\"] .st-moonrise, [data-st-after=\"0\"] .st-unfold, [data-st-after=\"0\"] .st-garden-moth, [data-st-after=\"0\"] .st-polish-cloth { opacity: 0; } [data-st-after=\"1\"] .st-tall-grass, [data-st-after=\"1\"] .st-salt-spots { opacity: 0; transition: opacity 420ms ease-out; } [data-st-after=\"1\"] .st-polish-cloth { animation: st-hover-flight 1.4s ease-in-out; } [data-st-after=\"0\"] .st-lamp-glass { fill: #25354a; } [data-st-after=\"0\"] .st-hill-walk { transform: translate(167px,178px); } [data-st-after=\"1\"] .st-path-lamp { animation: st-kindle .46s var(--st-wait) ease-out backwards; } [data-st-after=\"1\"] .st-hill-walk { transform: translate(248px,299px) scale(2.05); animation: st-walk-home 2.5s .54s linear backwards; } [data-st-after=\"1\"] .st-hill-walk .st-friend { animation: st-step-up .25s .54s ease-in-out 10; } [data-st-after=\"1\"] .st-hill-walk [data-st-neighbor]:last-child .st-friend { animation-delay: .625s; } @keyframes st-kindle { from { opacity: .16; } 75% { opacity: 1; } } @keyframes st-step-up { 50% { transform: translateY(-6px); } } @keyframes st-walk-home { 0% { transform: translate(167px,178px); } 13% { transform: translate(116px,192px) scale(1.1); } 20% { transform: translate(131px,210px) scale(1.22); } 35% { transform: translate(195px,221px) scale(1.42); } 50% { transform: translate(254px,233px) scale(1.57); } 64% { transform: translate(299px,250px) scale(1.75); } 77% { transform: translate(314px,268px) scale(1.88); } 88% { transform: translate(296px,284px) scale(1.98); } 100% { transform: translate(248px,299px) scale(2.05); } } [data-st-after=\"1\"] .st-ferry-sail { transform: translate(61px,23px) scale(1.16); transform-origin: 115px 192px; animation: st-arrive 2.4s .48s ease-in-out backwards; } [data-st-after=\"1\"] .st-lamp-reach { transform-origin: 379px 58px; animation: st-book-beam .8s ease-out; } [data-st-after=\"1\"] .st-story-glimmer { animation: st-book-glow .65s ease-out; } [data-st-after=\"1\"] .st-fog-line { animation: st-book-mist 3s ease; } @keyframes st-arrive { from { transform: none; } 25% { transform: translate(12px,2px) rotate(-2deg) scale(1.035); } 62% { transform: translate(40px,14px) rotate(1.5deg) scale(1.1); } 86% { transform: translate(58px,21px) rotate(-1deg) scale(1.145); } } [data-st-after=\"1\"] .st-clock-twig { opacity: 0; transform-origin: 245px 159px; animation: st-unstick .75s ease-in backwards; } [data-st-after=\"1\"] :is(.st-cog-forward, .st-cog-back) { transform: rotate(var(--st-gear-turn)); animation: st-book-turn 1.95s .55s ease-in-out backwards; } [data-st-after=\"1\"] .st-swing-bell { animation: st-ring 1.72s .59s ease-in-out; } [data-st-after=\"1\"] .st-bell-clapper { animation: st-clap 1.65s .68s ease-in-out; } [data-st-after=\"1\"] .st-bell-rings { animation: st-resonate .78s .79s ease-out backwards; } @keyframes st-unstick { 0% { transform: translate(0,0); opacity: 1; } 30% { transform: translate(-1px,-4px) rotate(-5deg); } 65% { transform: translate(16px,-40px) rotate(6deg); opacity: 1; } 100% { transform: translate(58px,-184px) rotate(15deg); opacity: 0; } } @keyframes st-ring { 15% { transform: rotate(22deg); } 44% { transform: rotate(-16deg); } 67% { transform: rotate(10deg); } 86% { transform: rotate(-5deg); } } @keyframes st-clap { 15% { transform: rotate(-32deg); } 44% { transform: rotate(23deg); } 67% { transform: rotate(-14deg); } 86% { transform: rotate(8deg); } } @keyframes st-resonate { from { opacity: 0; } 40% { opacity: 1; } 70% { opacity: .3; } } [data-st-after=\"1\"] .st-daylight { opacity: 0; animation: st-dusk 1.15s ease-in backwards; } [data-st-after=\"1\"] .st-setting-sun { animation: st-sunset 1.2s ease-in; } [data-st-after=\"1\"] .st-moonrise { animation: st-rise 1.25s .32s ease-out backwards; } [data-st-after=\"1\"] .st-story-bud { opacity: 0; animation: st-bud-open .65s var(--st-wait) ease-in backwards; } [data-st-after=\"1\"] .st-unfold { animation: st-bloom 1.28s var(--st-wait) cubic-bezier(.3,.2,.25,1) backwards; } [data-st-after=\"1\"] .st-garden-moth { transform: translate(146px,99px) rotate(-22deg); animation: st-moth-approach 1.82s 1.58s ease-out backwards; } [data-st-after=\"1\"] .st-moth-wing { animation: st-moth-flutter .19s 1.58s 11 ease-in-out; } @keyframes st-dusk { from { opacity: 1; } } @keyframes st-sunset { to { transform: translate(40px,146px); } } @keyframes st-rise { from { transform: translate(-30px,95px); opacity: 0; } } @keyframes st-bud-open { from { opacity: 1; } to { transform: scale(.78,.5); opacity: 0; } } @keyframes st-bloom { 0% { transform: scale(.12,.5) rotate(-55deg); opacity: 0; } 30% { transform: scale(.48,.68) rotate(-18deg); opacity: 1; } 75% { transform: scale(1.02,.96) rotate(3deg); } } @keyframes st-moth-approach { from { transform: translate(497px,138px) rotate(-34deg); opacity: 0; } 30% { transform: translate(342px,100px) rotate(-17deg); opacity: 1; } 56% { transform: translate(246px,48px) rotate(-4deg); } 83% { transform: translate(176px,86px) rotate(-32deg); } } @keyframes st-moth-flutter { 50% { transform: scaleX(.23); } } .st-reader[data-st-phase=\"story\"] .st-book-illustration { animation: st-workshop-in 320ms ease both; } .st-reader[data-st-phase=\"story\"] .st-book-boat { animation: st-swell 3s ease-in-out; } .st-reader[data-st-phase=\"story\"] .st-fog-line { animation: st-book-mist 4.25s ease-out; } .st-reader[data-st-phase=\"story\"] .st-lamp-reach { transform-origin: 379px 58px; animation: st-book-beam 1.8s ease-out; } .st-reader[data-st-phase=\"story\"] .st-story-glimmer { animation: st-book-glow 2s ease-out; } .st-reader[data-st-phase=\"story\"] .st-story-bud { animation: st-book-breeze 3.2s ease-in-out; } .st-reader[data-st-phase=\"story\"] .st-clock-twig { transform-origin: 245px 159px; animation: st-lift-stick 2.2s ease-in-out both; } .st-reader[data-st-phase=\"story\"] :is(.st-cog-forward, .st-cog-back) { animation: st-book-turn 2s 1.6s ease-out both; } .st-reader[data-st-phase=\"retell\"] .st-book-illustration * { animation: none !important; } @keyframes st-swell { 40% { transform: translate(-5px, -5px); } 72% { transform: translate(2px, 2px); } } @keyframes st-book-mist { from { transform: translateX(58px); } to { transform: none; } } @keyframes st-book-beam { from { transform: rotate(14deg); opacity: 0.15; } } @keyframes st-book-glow { from { opacity: 0.09; } } @keyframes st-book-breeze { 34% { transform: rotate(7deg); } 75% { transform: rotate(-3deg); } } @keyframes st-lift-stick { 0%, 36% { transform: translate(-7px,14px); } 52% { transform: translate(1px,1px); } 88%, 100% { transform: translate(106px,-43px) rotate(14deg); opacity: 0; } } @keyframes st-book-turn { from { transform: rotate(0); } to { transform: rotate(var(--st-gear-turn)); } } @media (max-width: 735px) { .st-workshop.st-reader .st-workshop-head { min-height: 3.9em; padding: 0.45em 0.65em; gap: 0.5em; } .st-reader .st-workshop-name h2 { font-size: 1.12em; } .st-reader .st-workshop-head .st-pip-svg { width: 3.2em; } .st-reader .st-workshop-body { padding: 0.65em 0.75em 0.9em; } .st-book-spread { grid-template-columns: minmax(0,1fr); gap: 0.55em; margin-top: 0.5em; } .st-book-spread .st-book-illustration { width: min(100%, 18em); justify-self: center; } .st-book-line { padding: 0.44em 0.5em; min-height: 2.8rem; font-size: 1.02em; } .st-book-order { grid-template-columns: minmax(0,1fr); gap: 0.6em; } .st-story-event { display: grid; grid-template-columns: minmax(4.8em, 32%) 1fr; grid-template-rows: auto auto; align-items: start; text-align: start; column-gap: 0.8em; row-gap: 0.24em; } .st-story-event .st-book-illustration { grid-row: 1 / 3; align-self: center; } .st-story-ordinal { align-self: end; } .st-story-event-caption { padding: 0; } .st-book-nav .st-btn-primary { margin-inline-start: auto; } .st-book-nav { margin-top: 0.5em; padding-top: 0.5em; } } .st-import-row { margin-top: 0.85rem; padding-top: 0.75rem; border-top: 1px solid #cbbda2; display: flex; flex-wrap: wrap; align-items: center; gap: 0.5rem; font-size: 0.9em; } @media (forced-colors: active) { .st-room-tab, .st-audio-btn { border-color: CanvasText; } } @keyframes st-wobble { 0%, 100% { transform: translateX(0); } 25% { transform: translateX(-4px); } 75% { transform: translateX(4px); } } @keyframes st-fade-rise { from { opacity: 1; transform: translateY(3px); } to { opacity: 1; transform: translateY(0); } } @keyframes st-hop-pop { 0% { transform: scale(0.92) translateY(3px); } 65% { transform: scale(1.04) translateY(-2px); } 100% { transform: scale(1) translateY(0); } } @keyframes st-place-settle { from { opacity: 0.3; transform: translateY(-6px); } to { opacity: 1; transform: translateY(0); } } @keyframes st-flame { 0%, 100% { transform: scaleY(1) scaleX(1); opacity: 0.92; } 50% { transform: scaleY(1.07) scaleX(0.96); opacity: 1; } } @keyframes st-bob { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-2px); } } @keyframes st-sway { 0%, 100% { transform: rotate(-1.2deg); } 50% { transform: rotate(1.2deg); } } @keyframes st-glow { 0%, 100% { opacity: 0.8; } 50% { opacity: 1; } } @keyframes st-puff { 0%, 100% { transform: translate(0, 0); opacity: 0.72; } 50% { transform: translate(5px, -3px); opacity: 0.45; } } @keyframes st-water { 0%, 100% { transform: translateX(0); opacity: 0.82; } 50% { transform: translateX(5px); opacity: 1; } } @keyframes st-twinkle { 0%, 100% { opacity: 0.95; } 50% { opacity: 0.45; } } .st-wobble { animation: st-wobble 260ms ease 1; } .st-dialog, .st-reward-box, .st-interlude, .st-plaque, .st-album { animation: st-fade-rise 240ms ease-out 1; } .st-pip-cheering, .st-reward-box .st-charm-svg { animation: st-hop-pop 360ms cubic-bezier(0.22, 1, 0.36, 1) 1; } .st-scene-pop { transform-box: fill-box; transform-origin: center; animation: st-hop-pop 380ms cubic-bezier(0.22, 1, 0.36, 1) 1; } .st-anim-flame { transform-box: fill-box; transform-origin: center bottom; animation: st-flame 2.8s ease-in-out 1; } .st-anim-bob { animation: st-bob-gentle 3.8s ease-in-out infinite; } .st-anim-sway { transform-box: fill-box; transform-origin: bottom center; animation: st-sway-gentle 4.6s ease-in-out infinite; } .st-anim-glow { transform-box: fill-box; transform-origin: center; animation: st-glow-breathe 5s ease-in-out infinite; } .st-anim-puff { animation: st-puff 4s ease-in-out 1; } .st-anim-water { animation: st-water 4.8s ease-in-out infinite; } .st-anim-twinkle { animation: st-twinkle 3.4s ease-in-out infinite; } .st-anim-twinkle:nth-child(2n) { animation-delay: 0.9s; } .st-anim-twinkle:nth-child(3n) { animation-delay: 1.7s; } @keyframes st-cloud-drift { 0%, 100% { transform: translateX(-6px); } 50% { transform: translateX(8px); } } @keyframes st-sway-gentle { 0%, 100% { transform: rotate(-2.4deg); } 50% { transform: rotate(2.4deg); } } @keyframes st-glow-breathe { 0%, 100% { opacity: 0.78; transform: scale(0.98); } 50% { opacity: 1; transform: scale(1.04); } } @keyframes st-firefly-float { 0%, 100% { transform: translate(0, 0); opacity: 0.38; } 35% { transform: translate(5px, -6px); opacity: 1; } 70% { transform: translate(-4px, -3px); opacity: 0.78; } } @keyframes st-kelp-sway { 0%, 100% { transform: rotate(-4deg) skewX(-2deg); } 50% { transform: rotate(4deg) skewX(2deg); } } @keyframes st-shimmer-glint { 0%, 100% { opacity: 0.55; } 50% { opacity: 1; } } @keyframes st-bob-gentle { 0%, 100% { transform: translateY(-1.8px); } 50% { transform: translateY(1.8px); } } @keyframes st-wing-flutter { 0%, 100% { transform: scaleY(1); } 50% { transform: scaleY(0.45); } } @keyframes st-pollen-float { 0%, 100% { transform: translate(0, 0); opacity: 0.68; } 45% { transform: translate(4px, -4px); opacity: 1; } 78% { transform: translate(-3px, -2px); opacity: 0.8; } } @keyframes st-wheel-continuous { from { transform: rotate(0deg); } to { transform: rotate(360deg); } } @keyframes st-bee-loop { 0%, 100% { transform: translate(0, 0) rotate(0deg); } 25% { transform: translate(7px, -4px) rotate(-3deg); } 50% { transform: translate(11px, 1px) rotate(2deg); } 75% { transform: translate(4px, 4px) rotate(-2deg); } } @keyframes st-beacon-breathe { 0%, 100% { opacity: 0.72; transform: scale(0.97); } 50% { opacity: 1; transform: scale(1.05); } } @keyframes st-smoke-rise { 0% { transform: translate(0, 3px) scale(0.92); opacity: 0.35; } 50% { transform: translate(4px, -6px) scale(1.04); opacity: 0.78; } 100% { transform: translate(8px, -13px) scale(1.12); opacity: 0.25; } } .st-anim-cloud { animation: st-cloud-drift 18s ease-in-out infinite; } .st-anim-firefly { transform-box: fill-box; transform-origin: center; animation: st-firefly-float 4.2s ease-in-out infinite; } .st-anim-firefly:nth-child(even) { animation-delay: 1.4s; } .st-anim-kelp { transform-box: fill-box; transform-origin: bottom center; animation: st-kelp-sway 5.2s ease-in-out infinite; } .st-anim-shimmer { animation: st-shimmer-glint 3.6s ease-in-out infinite; } .st-anim-flutter { transform-box: fill-box; transform-origin: center bottom; animation: st-wing-flutter 0.45s ease-in-out infinite; } .st-anim-float { animation: st-pollen-float 5.5s ease-in-out infinite; } .st-anim-wheel { transform-box: fill-box; transform-origin: center; animation: st-wheel-continuous 14s linear infinite; } .st-anim-wheel.st-wheel-turn { animation: st-wheel-spin 592ms ease-out 1; } .st-anim-bee-loop { transform-box: fill-box; transform-origin: center; animation: st-bee-loop 6s ease-in-out infinite; } .st-anim-beacon { transform-box: fill-box; transform-origin: center; animation: st-beacon-breathe 4.8s ease-in-out infinite; } .st-anim-smoke { transform-box: fill-box; transform-origin: center bottom; animation: st-smoke-rise 6.5s ease-in-out infinite; } @keyframes st-mist-glide { 0%, 100% { transform: translateX(-10px); opacity: 0.45; } 50% { transform: translateX(12px); opacity: 0.78; } } @keyframes st-leaf-fall { 0% { transform: translate(-8px, -16px) rotate(-18deg); opacity: 0; } 15% { opacity: 0.92; } 55% { transform: translate(8px, 28px) rotate(22deg); opacity: 0.95; } 85% { opacity: 0.85; } 100% { transform: translate(20px, 68px) rotate(-14deg); opacity: 0; } } @keyframes st-rain-fall { 0% { transform: translate(6px, -22px); opacity: 0; } 15% { opacity: 0.85; } 85% { opacity: 0.8; } 100% { transform: translate(-12px, 64px); opacity: 0; } } @keyframes st-snow-drift { 0% { transform: translate(0, -14px); opacity: 0; } 15% { opacity: 0.92; } 50% { transform: translate(7px, 26px); opacity: 0.95; } 85% { opacity: 0.85; } 100% { transform: translate(-5px, 68px); opacity: 0; } } @keyframes st-pendulum-swing { 0%, 100% { transform: rotate(-7deg); } 50% { transform: rotate(7deg); } } @keyframes st-hearth-breathe { 0%, 100% { opacity: 0.72; transform: scale(0.96); } 50% { opacity: 1; transform: scale(1.05); } } @keyframes st-companion-spring { 0%, 100% { transform: translateY(0) scale(1); } 35% { transform: translateY(-7px) scale(1.04, 0.97); } 68% { transform: translateY(1px) scale(0.98, 1.02); } } .st-anim-mist { animation: st-mist-glide 12s ease-in-out infinite; } .st-anim-mist:nth-child(2n) { animation-delay: -4s; } .st-anim-mist:nth-child(3n) { animation-delay: -8s; } .st-anim-leaf { transform-box: fill-box; transform-origin: center; animation: st-leaf-fall 6.5s ease-in-out infinite; } .st-anim-leaf:nth-child(2n) { animation-delay: -1.4s; } .st-anim-leaf:nth-child(3n) { animation-delay: -2.9s; } .st-anim-leaf:nth-child(4n) { animation-delay: -4.4s; } .st-anim-leaf:nth-child(5n) { animation-delay: -5.5s; } .st-anim-rain { animation: st-rain-fall 1.5s linear infinite; } .st-anim-rain:nth-child(2n) { animation-delay: -0.25s; } .st-anim-rain:nth-child(3n) { animation-delay: -0.55s; } .st-anim-rain:nth-child(4n) { animation-delay: -0.85s; } .st-anim-rain:nth-child(5n) { animation-delay: -1.15s; } .st-anim-snow { animation: st-snow-drift 7s ease-in-out infinite; } .st-anim-snow:nth-child(2n) { animation-delay: -1.3s; } .st-anim-snow:nth-child(3n) { animation-delay: -2.7s; } .st-anim-snow:nth-child(4n) { animation-delay: -4.1s; } .st-anim-snow:nth-child(5n) { animation-delay: -5.6s; } .st-anim-pendulum { transform-origin: 488px 100px; animation: st-pendulum-swing 2.6s ease-in-out infinite; } .st-anim-hearth-glow { transform-box: fill-box; transform-origin: center bottom; animation: st-hearth-breathe 3.6s ease-in-out infinite; } .st-companion-hop { transform-box: fill-box; transform-origin: center bottom; animation: st-companion-spring 420ms cubic-bezier(0.22, 1, 0.36, 1) 1; } @keyframes st-wheel-spin { from { transform: rotate(var(--st-spin-from, -942deg)); } to { transform: rotate(0); } } @keyframes st-roll-in { 0% { transform: translateX(-148px); } 80% { transform: translateX(1px); } 90% { transform: translateX(-3px); } 100% { transform: translateX(0); } } @keyframes st-drop { 0% { transform: translate(var(--st-lift-x),var(--st-lift-y)); } 38% { transform: translate(0,var(--st-lift-y)); } 60%, 72%, 100% { transform: translate(0,0); } 65% { transform: translate(0,-1.5px); } } @keyframes st-slide-load { 0%, 100% { transform: translateX(0); } 38%, 80% { transform: translateX(var(--st-rail-x)); } } @keyframes st-lower-hook { 0%, 38%, 80%, 100% { transform: translateY(0); } 60%, 64% { transform: translateY(var(--st-lower-y)); } } @keyframes st-unreel { 0%, 38%, 80%, 100% { transform: scaleY(1); } 60%, 64% { transform: scaleY(var(--st-cable-ratio)); } } @keyframes st-unhook { 0%, 60% { opacity: 1; } 65%, 100% { opacity: 0; } } @keyframes st-carry { 0%, 100% { transform: rotate(0); } 25% { transform: rotate(-9deg); } 67% { transform: rotate(11deg); } 87% { transform: rotate(-4deg); } } @keyframes st-water-drop { 0% { opacity: 0; transform: translate(0,0); } 12% { opacity: 1; } 44% { transform: translate(9px,-16px); } 74% { opacity: 0.85; transform: translate(15px,-12px); } 100% { opacity: 0; transform: translate(20px,1px); } } @keyframes st-delivery-ready { 0% { opacity: 0; transform: translateY(8px); } 42% { opacity: 1; transform: translateY(-4px); } 100% { opacity: 1; transform: translateY(0); } } @keyframes st-ripple { from { opacity: 0.94; transform: scale(0.45); } to { opacity: 0; transform: scale(1.25); } } @keyframes st-light-swing { 0% { transform: rotate(-13deg); } 33% { transform: rotate(7deg); } 66% { transform: rotate(-3deg); } 100% { transform: rotate(0); } } @keyframes st-ignition { 0% { opacity: 0.4; transform: scale(0.75); } 60% { opacity: 1; transform: scale(1.28); } 100% { transform: scale(1); } } @keyframes st-hover-flight { 0%, 100% { transform: translate(0, 0) rotate(0); } 30% { transform: translate(16px, -11px) rotate(-4deg); } 65% { transform: translate(-7px, -4px) rotate(2deg); } } @keyframes st-warm-light { 0%, 100% { opacity: 0.4; transform: rotate(0); } 50% { opacity: 0.88; transform: rotate(9deg); } } @keyframes st-wave-paw { 0%, 100% { transform: rotate(0); } 35% { transform: rotate(-18deg); } 65% { transform: rotate(6deg); } } .st-car-arrive { animation: st-roll-in 740ms ease-out; } .st-wheel-turn, .st-light-up, .st-landing-ring, .st-butterfly, .st-crate-land { transform-box: fill-box; transform-origin: center; } .st-wheel-turn { animation: st-wheel-spin 592ms ease-out; } .st-crate-land { animation: st-drop 1460ms ease-in-out backwards; } .st-hoist-slide { animation: st-slide-load 1460ms ease-in-out backwards; } .st-hoist-hook { animation: st-lower-hook 1460ms ease-in-out backwards; } .st-hoist-line { transform-origin: 0 0; animation: st-unreel 1460ms ease-in-out backwards; } .st-sling-release { opacity: 0; animation: st-unhook 1460ms ease-in-out backwards; } .st-hop-droplet { opacity: 0; animation: st-water-drop 430ms 519ms linear; } .st-hop-droplet.st-drop-0 { animation-duration: 310ms; } .st-hop-droplet.st-drop-2 { animation-duration: 397ms; animation-delay: 548ms; } .st-pack-sway { transform-origin: -14px -12px; animation: st-carry 680ms ease-in-out; } .st-cargo-sparks { animation: st-delivery-ready 670ms ease-out; } .st-walk-shadow { transform-box: fill-box; transform-origin: center; } .st-landing-ring { opacity: 0; animation: st-ripple 420ms 510ms ease-out; } .st-butterfly { animation: st-hover-flight 3s ease-in-out; } .st-light-up { animation: st-ignition 640ms ease-out; } .st-bridge-step, .st-bloom-pop, .st-beacon-pulse { transform-box: fill-box; transform-origin: center; } .st-bridge-step { animation: st-hop-pop 380ms cubic-bezier(0.22, 1, 0.36, 1) 1; } .st-bloom-pop { animation: st-hop-pop 420ms cubic-bezier(0.22, 1, 0.36, 1) 1; } .st-beacon-pulse { animation: st-ignition 640ms ease-out 1; } .st-lamp-swing { animation: st-light-swing 1150ms ease-in-out; } .st-fireflies { animation: st-hover-flight 4s ease-in-out; } .st-beacon { transform-origin: right center; transform-box: fill-box; animation: st-warm-light 4.2s ease-in-out; } .st-paw-wave { transform-origin: left bottom; transform-box: fill-box; animation: st-wave-paw 500ms ease-in-out 2; } .st-shell[data-st-calm=\"1\"] .st-stage, .st-shell[data-st-calm=\"1\"] .st-stage * { box-shadow: none; } .st-shell[data-st-calm=\"1\"] .st-cover-art, .st-shell[data-st-calm=\"1\"] .st-backdrop-svg, .st-shell[data-st-calm=\"1\"] .st-scene-svg, .st-shell[data-st-calm=\"1\"] .st-journey-map > svg, .st-shell[data-st-calm=\"1\"] .st-book-illustration > svg, .st-shell[data-st-calm=\"1\"] .st-sound-scene, .st-shell[data-st-calm=\"1\"] .st-one-picture > svg, .st-shell[data-st-calm=\"1\"] .st-reading-picture, .st-shell[data-st-calm=\"1\"] .st-world-map-svg { filter: saturate(0.35); } .st-shell[data-st-large-print=\"1\"] .st-stage[data-st-view=\"trail\"] { grid-template-columns: minmax(0, 1fr); } .st-shell[data-st-large-print=\"1\"] .st-stage[data-st-view=\"trail\"] > * { grid-column: 1 / -1; } @media (min-width: 50.01rem) { .st-cottage-header { container-type: inline-size; } .st-companion-greet-btn { min-height: 0; height: 100%; max-height: 36cqw; align-self: center; border-radius: 0.9rem; } } @media (max-width: 50rem) { .st-intro { gap: 0.2rem; margin-bottom: 0.5rem; } .st-cottage-header, .st-sound-groups, .st-listening-table { grid-template-columns: minmax(0, 1fr); } .st-companion-greet-btn { min-height: 0; aspect-ratio: 1.85; border-radius: 1rem 1rem 0 0; } .st-hud-meta, .st-hud-toggles, .st-hud { justify-content: center; } .st-room-tabs { gap: 0.4rem; } .st-room-tab { padding: 0.45em 0.7em; border-width: 1px; } .st-home-tools { gap: 0.4rem; } } @media (max-width: 36rem) { .st-page .top-row { display: grid; grid-template-columns: minmax(0, 1fr) auto auto; gap: 0.55rem; padding-block: 0.35rem; min-height: 0; } .st-page .brand { gap: 0.35rem; font-size: 0.95rem; line-height: 1.1; } .st-page .brand svg { width: 1.35rem; height: 1.35rem; } .st-page .top-menu > summary, .st-page .top-link { font-size: 0.875rem; } .st-page .top-menu > summary { padding-inline: 0.45rem; } .st-page .proof summary { display: block; padding-block: 0.5rem; font-size: 0.85rem; line-height: 1.45; } .st-page .maker { padding-top: 0.75rem; } .st-page .maker .wrap, .st-student main { width: calc(100% - 1rem); padding-inline: 0; } .st-import-row > * { min-width: 0; max-width: 100%; } .st-intro { display: grid; grid-template-columns: minmax(0, 1fr) 5rem; gap: 0.5rem; padding-inline: 0.5rem; } .st-intro h1 { font-size: clamp(1.21rem, 5.6vw, 1.65rem); margin-bottom: 0; text-wrap: balance; } #st-open-setup { text-align: end; font-size: 0.925rem; } .st-intro .lead { display: none; } .st-student .sub { font-size: 0.93rem; } .st-shell { padding: 0.5rem; border-radius: 1rem; } .st-companion-greet-btn { aspect-ratio: 1.85; } .st-cottage-header .st-speech { padding: 0.8rem; } .st-cottage-header .st-title { font-size: 1.4em; } .st-cottage-header .st-btn-primary { flex-basis: 100%; margin-bottom: 0.25rem; } .st-cottage-header .st-btn-row .st-btn { flex-grow: 1; } .st-cottage-header .st-btn-row > .st-btn:not(.st-btn-primary) { font-size: 0.825em; } .st-greet-tag { font-size: 0.81rem; } .st-hud { gap: 0.4rem; padding-bottom: 0.6rem; } .st-toggle-btn { font-size: 0.8em; padding-inline: 0.6em; } .st-hud-meta, .st-hud-toggles { gap: 0.3rem; } .st-hud-meta .st-pill { font-size: 0.8em; padding: 0.18em 0.52em; } .st-map-ribbon { flex-wrap: wrap; gap: 0.15rem; justify-content: space-around; } .st-map-stop { padding-inline: 0.3em; font-size: 0.8em; } .st-map-sep { display: none; } .st-scene-head .st-title { font-size: 1.21em; } .st-scene-head .st-story-beat { font-size: 0.91em; } .st-stage[data-st-view=\"trail\"] { gap: 0.55rem; } .st-dialog, .st-reward-box, .st-interlude { align-items: flex-start; gap: 0.45rem; padding: 0.65rem; } .st-pip-svg { width: 3.45rem; height: auto; } .st-reward-box, .st-interlude { display: block; } .st-reward-box .st-pip-svg, .st-interlude .st-pip-svg { float: right; margin-inline-start: 0.4rem; } .st-reward-actions .st-btn-primary { flex: 1 1 100%; } .st-shelf-summary { padding: 0.75rem; gap: 0.2rem 0.5rem; } .st-shelf-summary span { flex-basis: 100%; padding-inline-start: 1.45rem; } .st-choices { gap: 0.55rem; grid-template-columns: repeat(2, minmax(0, 1fr)); } .st-choices[data-st-length=\"long\"], .st-shell[data-st-large-print=\"1\"] .st-choices { grid-template-columns: minmax(0, 1fr); } .st-choice { padding: 0.42em 0.46em; gap: 0.3rem; font-size: 1.12em; } .st-choice-key { width: 1.25rem; height: 1.25rem; font-size: 0.72rem; } .st-prompt { font-size: 1.07em; } .st-back-row { margin-top: 0.25rem; } .st-back-row .st-btn { flex-grow: 1; padding: 0.5em; font-size: 0.92em; } .st-math-visual-wrap .st-math-visual-svg { width: 100%; } } @media (max-width: 50rem) { .st-companion-greet-btn.st-ending-panel { aspect-ratio: 1.5; } .st-ending-panel .st-greet-tag { inset: auto 0.65rem 0.5rem auto; font-size: 0.8rem; } .st-home-tools > .st-travel-fold { flex: 1 1 100%; } .st-home-tools > .st-listening-door { flex-basis: 100%; } } @media (max-width: 44rem) { .st-waypoint.st-interlude { display: flex; flex-direction: column-reverse; padding: 0; align-items: stretch; gap: 0; } .st-waypoint > .st-backdrop-svg { min-height: 0; height: clamp(6rem, 31vw, 10rem); } .st-waypoint .st-speech { padding: 0.85rem; } .st-waypoint .st-btn-primary { width: 100%; } .st-atlas-labels li { font-size: 0.95em; } } .st-shell[data-st-reduced-motion=\"1\"] *, .st-shell[data-st-reduced-motion=\"1\"] *::before, .st-shell[data-st-reduced-motion=\"1\"] *::after, .st-shell[data-st-reduced-motion=\"1\"] .st-wobble, .st-shell[data-st-reduced-motion=\"1\"] [class*=\"st-anim-\"], [data-st-reduced-motion=\"1\"] [class*=\"st-anim-\"], [data-st-motion=\"reduced\"] *, [data-st-motion=\"reduced\"] *::before, [data-st-motion=\"reduced\"] *::after, [data-st-motion=\"reduced\"] [class*=\"st-anim-\"], .st-shell[data-st-calm=\"1\"] *, .st-shell[data-st-calm=\"1\"] *::before, .st-shell[data-st-calm=\"1\"] *::after, .st-shell[data-st-calm=\"1\"] .st-wobble, .st-shell[data-st-calm=\"1\"] [class*=\"st-anim-\"], .st-shell[data-st-reduced-motion=\"1\"] .st-math-solved-burst, [data-st-motion=\"reduced\"] .st-math-solved-burst, .st-shell[data-st-calm=\"1\"] .st-math-solved-burst, .st-shell[data-st-reduced-motion=\"1\"] .st-companion-hop, [data-st-motion=\"reduced\"] .st-companion-hop, .st-shell[data-st-calm=\"1\"] .st-companion-hop { transition: none !important; animation: none !important; } @media (prefers-reduced-motion: reduce) { .st-shell *, .st-shell *::before, .st-shell *::after, [class*=\"st-anim-\"], .st-math-solved-burst, .st-companion-hop, .st-wobble { transition: none !important; animation: none !important; } } @media (forced-colors: active) { .st-shell, .st-choice, .st-btn, .st-toggle-btn, .st-room-tab, .st-plaque, .st-map-stop, .st-crate-card, .st-masked-word, .st-sound-tile, .st-interlude, .st-math-visual-svg, .st-vocab-scaffold, .st-wish-bar, .st-errand-summary, .st-companion-quip, .st-clock-note, .st-visitor-tip, .st-album, .st-album-card, .st-word-chip, .st-syl-scoop, .st-postcard-preview, .st-unlock-banner, .st-progress-bar { border-color: CanvasText; } .st-listening-door::before { forced-color-adjust: none; background: ButtonText; } .st-toggle-btn[aria-pressed=\"true\"], .st-btn[aria-pressed=\"true\"], .st-room-tab[aria-pressed=\"true\"], .st-mini-pill[aria-pressed=\"true\"], .st-badge-btn[aria-pressed=\"true\"], .st-map-stop[aria-current=\"step\"], .st-atlas-labels [aria-current] { forced-color-adjust: none; background: Highlight; color: HighlightText; border: 2px solid Highlight; } .st-btn-primary { border: 2px solid ButtonText; } .st-progress-bar::-webkit-progress-value { forced-color-adjust: none; background: Highlight; } .st-progress-bar::-moz-progress-bar { forced-color-adjust: none; background: Highlight; } } .st-pattern-pill { background: #e1f1e9; border-color: #6f9a87; color: #124c40; } .st-strategy-tip { background: #f4f8ec; border-inline-start-color: #3f6e54; } .st-choices-wide { grid-template-columns: minmax(0, 1fr); } .st-placed-item[data-st-placed-pop=\"1\"] { animation: st-place-settle 320ms ease-out 1; } .st-episode-pill { display: inline-block; margin-bottom: 0.25rem; padding: 0.15rem 0.6rem; border-radius: 999px; background: #f7dfb0; border: 1.5px solid #7c5b28; font-family: system-ui, -apple-system, sans-serif; font-size: 0.74rem; font-weight: 700; color: #3b281b; } .st-visitor-keepsake { margin: 0.2rem 0 0; font-family: system-ui, -apple-system, sans-serif; font-size: 0.82rem; font-style: italic; color: #2b4a3e; } .st-friendship-row { margin: 0.45rem 0 0.55rem; } .st-friend-btn { cursor: pointer; font-family: inherit; transition: transform 120ms ease, background-color 140ms ease; } .st-friend-btn:hover { background: #f5e6c4; } .st-friend-btn[aria-pressed=\"true\"] { background: var(--st-accent); color: var(--st-accent-ink); border-color: var(--st-accent); } .st-friend-card { display: flex; align-items: center; gap: 0.7rem; margin: 0 0 0.6rem; padding: 0.65rem 0.85rem; border: 1.5px solid #b59969; border-radius: 10px; background: #fcf5e4; } .st-friend-copy { flex: 1 1 auto; min-width: 0; } .st-friend-title { display: block; font-size: 0.92rem; margin-bottom: 0.15rem; color: var(--st-ink); } .st-journal-filters { display: flex; flex-wrap: wrap; align-items: center; gap: 0.35rem; margin: 0.25rem 0 0.4rem; } .st-journal-search-row { display: flex; flex-wrap: wrap; align-items: center; gap: 0.4rem; margin: 0.35rem 0 0.45rem; } .st-journal-search { flex: 1 1 14rem; min-width: 0; max-width: 24rem; padding: 0.42rem 0.7rem; border: 1.5px solid var(--st-border); border-radius: 8px; background: #fffdf8; color: var(--st-ink); font: 0.9rem/1.35 system-ui, -apple-system, sans-serif; } .st-journal-search:focus-visible { outline: 3px solid #0b57d0; outline-offset: 2px; } .st-journal-empty { font-style: italic; margin: 0.25rem 0 0.5rem; } .st-wall-group { margin: 0.35rem 0; } .st-wall-group-label { margin: 0 0 0.25rem; font-family: system-ui, -apple-system, sans-serif; font-size: 0.78rem; font-weight: 700; color: var(--st-muted); } .st-journal-stats { margin: 0 0 0.4rem; font-family: system-ui, -apple-system, sans-serif; font-size: 0.84rem; font-weight: 650; color: var(--st-muted); } .st-item-note { margin: 0.3rem 0 0.45rem; padding: 0.35rem 0.7rem; border-radius: 8px; background: #f5e6c4; border: 1px solid #b59969; font-family: system-ui, -apple-system, sans-serif; font-size: 0.88rem; font-weight: 600; color: #2b2118; } .st-choice[data-st-tried=\"1\"] { border-style: dashed; opacity: 0.78; } .st-choice[data-st-tried=\"1\"] .st-choice-label::after { content: \" (tried)\"; font-size: 0.78rem; font-weight: 600; color: var(--st-muted); } .st-first-try-badge { background: #e1f1e9; border-color: #3f6e54; color: #124c40; } .st-firmup-badge { background: #f7dfb0; border-color: #7c5b28; color: #3b281b; } .st-regular-pill { margin: 0.15rem 0 0.25rem; background: #e1f1e9; border-color: #3f6e54; color: #124c40; } .st-badge-btn { cursor: pointer; font-family: inherit; transition: background-color 140ms ease; } .st-badge-btn:hover { background: #f5e6c4; } .st-badge-btn[aria-pressed=\"true\"] { background: var(--st-accent); color: var(--st-accent-ink); border-color: var(--st-accent); border-style: solid; } .st-badge-note { margin: 0.25rem 0 0.55rem; padding: 0.35rem 0.7rem; border-radius: 8px; background: #fcf5e4; border: 1px solid #b59969; font-family: system-ui, -apple-system, sans-serif; font-size: 0.85rem; color: var(--st-ink); } .st-shell[data-st-calm=\"1\"] .st-first-try-badge { display: none; } @media (forced-colors: active) { .st-episode-pill, .st-item-note, .st-friend-card, .st-journal-search, .st-badge-note, .st-first-try-badge, .st-firmup-badge, .st-choice[data-st-tried=\"1\"], .st-friendship-row .st-badge-chip { border-color: CanvasText; } } .st-btn:focus-within { outline: 3px solid #0b57d0; outline-offset: 2px; } #st-saved-count { display: inline; margin-inline-start: 0.35rem; font-weight: 500; } .st-teacher-fold .btn-primary { background: #146153; border-color: #0e4a3f; color: #ffffff; } .st-teacher-fold .btn-primary:hover { background: #0f4e43; } #st-reset-cottage[data-st-reset-armed=\"1\"] { background: #8c2f1b; border-color: #631f10; color: #ffffff; } #st-reset-cottage[data-st-reset-armed=\"1\"]:hover { background: #722414; } .st-saved-toolbar { display: flex; flex-wrap: wrap; align-items: center; gap: 0.45rem; margin: 0.45rem 0; } .st-saved-filters { display: flex; flex-wrap: wrap; align-items: center; gap: 0.35rem; margin: 0.35rem 0 0.2rem; } .st-saved-filters .btn[aria-pressed=\"true\"], .st-saved-actions .btn[aria-pressed=\"true\"] { background: #156353; color: #ffffff; border-color: #154c43; } .st-file-label { display: inline-flex; align-items: center; cursor: pointer; } .st-file-label:focus-within { outline: 3px solid #0b57d0; outline-offset: 2px; } .st-saved-list { list-style: none; margin: 0.5rem 0; padding: 0; display: grid; gap: 0.45rem; } .st-saved-item { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 0.5rem; padding: 0.5rem 0.7rem; border: 1px solid var(--st-line, #b8aa91); border-radius: 8px; background: #fffdf8; } .st-saved-pinned { border-color: #156353; border-inline-start-width: 4px; background: #f2f8f4; } .st-saved-title-row { display: flex; flex-wrap: wrap; align-items: center; gap: 0.4rem; } .st-saved-pin-badge { display: inline-block; padding: 0.08rem 0.45rem; border-radius: 999px; background: #dff0e8; border: 1px solid #3f6e54; font-family: system-ui, -apple-system, sans-serif; font-size: 0.72rem; font-weight: 700; color: #124c40; } .st-saved-subj-badge { display: inline-block; padding: 0.08rem 0.48rem; border-radius: 999px; border: 1px solid #6f8f7e; font-family: system-ui, -apple-system, sans-serif; font-size: 0.72rem; font-weight: 700; } .st-saved-subj-phonics { background: #e8f3ee; border-color: #4f8572; color: #124c40; } .st-saved-subj-vocab { background: #fbf2dd; border-color: #a67c37; color: #523911; } .st-saved-subj-math { background: #e8eff8; border-color: #5b78a6; color: #1d3c66; } .st-saved-meta { display: flex; flex: 1 1 16rem; flex-direction: column; min-width: 0; gap: 0.1rem; } .st-saved-actions { display: flex; flex-wrap: wrap; align-items: flex-start; gap: 0.35rem; } .st-saved-more { display: inline-block; } .st-saved-more[open] { flex: 1 1 100%; } .st-saved-more > summary { list-style: none; cursor: pointer; } .st-saved-more > summary::-webkit-details-marker { display: none; } .st-saved-more > summary::after { content: \" \\25be\"; font-size: 0.78em; } .st-saved-more[open] > summary::after { content: \" \\25b4\"; } .st-saved-more-panel { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 0.35rem; margin-top: 0.4rem; padding: 0.45rem 0.5rem; border: 1px solid #96b5a5; border-radius: 8px; background: #f2f7f4; } .st-saved-more-panel .btn { width: 100%; justify-content: center; text-align: center; } @media (max-width: 640px) { .st-saved-more-panel { grid-template-columns: repeat(2, minmax(0, 1fr)); } } @media (max-width: 360px) { .st-saved-more-panel { grid-template-columns: 1fr; } } .st-journal-growth { margin: 0.15rem 0 0.45rem; font-family: system-ui, -apple-system, sans-serif; font-size: 0.86rem; font-weight: 600; color: #124c40; } .st-journal-reading { margin: 0.1rem 0 0.45rem; font-family: system-ui, -apple-system, sans-serif; font-size: 0.86rem; font-weight: 600; color: #146153; } .st-journal-stories { margin: 0 0 0.55rem; } .st-story-done-chip { background: #e6f3ec; border-color: #6ea189; color: #124c40; } .st-door-count { display: inline-block; margin-inline-start: 0.35em; min-width: 2.3rem; padding: 0.12rem 0.48rem; border-radius: 999px; background: #146153; color: #ffffff; font-size: 0.78em; font-weight: 700; line-height: 1.2; white-space: nowrap; flex-shrink: 0; text-align: center; } .st-door-count[data-st-door-full=\"1\"] { background: #8a5600; color: #fffdf5; box-shadow: 0 0 0 1px #e2b85f; } .st-export-summary { margin: 0.5rem 0 0; padding: 0.48rem 0.75rem; border-radius: 0.55rem; background: #eef6f1; border: 1px solid #8eb3a0; color: #144d41; font-size: 0.88rem; line-height: 1.4; } .st-mastered-box { margin-top: 0.65rem; padding: 0.55rem 0.7rem; border: 1.5px solid #3f6e54; border-radius: 8px; background: #eef7f1; } .st-album-badge-placed { background: #dff0e8; border-color: #3f6e54; color: #124c40; } .st-mastered-chip { background: #ffffff; border-color: #3f6e54; color: #124c40; } .st-mastered-chip:hover { background: #dff0e8; } .st-tricky-box { margin-top: 0.65rem; padding: 0.55rem 0.7rem; border: 1.5px dashed #8c5a18; border-radius: 8px; background: #fcf5e4; } .st-tricky-chip { background: #fffdf8; border-color: #8c5a18; color: #3b281b; } .st-tricky-chip:hover { background: #f7dfb0; } .st-home-tricky-strip { display: inline-flex; flex-wrap: wrap; align-items: center; gap: 0.35rem; width: fit-content; max-width: 100%; margin-top: 0.5rem; padding: 0.35rem 0.65rem; border: 1.5px dashed #8c5a18; border-radius: 8px; background: #fcf5e4; } .st-choice { box-shadow: 0 3px 0 rgba(20, 97, 83, 0.16); transition: transform 110ms ease, box-shadow 110ms ease, background-color 140ms ease; } .st-choice:active:not(:disabled) { transform: translateY(1px); box-shadow: 0 1px 0 rgba(20, 97, 83, 0.18); } .st-shell[data-st-calm=\"1\"] .st-choice { box-shadow: none; } .st-home-tricky-label { font-family: system-ui, -apple-system, sans-serif; font-size: 0.8rem; font-weight: 700; color: #3b281b; } .st-shell[data-st-calm=\"1\"] .st-home-tricky-strip { display: none; } .st-saved-search { box-sizing: border-box; width: 100%; max-width: 24rem; margin: 0.35rem 0; padding: 0.4rem 0.6rem; border: 1px solid #8a7c66; border-radius: 6px; background: #fff; color: #1f422f; font: inherit; } .st-saved-search:focus-visible { outline: 3px solid #0b57d0; outline-offset: 2px; } .st-rename-row { display: flex; flex-wrap: wrap; align-items: center; gap: 0.35rem; width: 100%; } .st-rename-row .st-saved-search { flex: 1 1 14rem; max-width: 26rem; width: auto; margin: 0; } .st-qr-panel { display: flex; flex-wrap: wrap; align-items: flex-start; gap: 0.85rem; margin: 0.75rem 0; padding: 0.8rem 1rem; border: 1.5px solid #6f9a87; border-radius: 10px; background: #f2f7f3; } .st-qr-svg { display: block; width: 200px; height: 200px; max-width: 100%; border: 1px solid #b9c8be; border-radius: 6px; background: #fff; flex: 0 0 auto; } .st-qr-info { flex: 1 1 16rem; min-width: 0; } .st-qr-url { display: block; margin: 0.35rem 0; padding: 0.45rem 0.55rem; border-radius: 6px; background: #fff; border: 1px solid #c9d2cc; font-size: 0.78rem; line-height: 1.45; overflow-wrap: anywhere; max-height: 6.5rem; overflow-y: auto; } @media (forced-colors: active) { .st-saved-item, .st-saved-pinned, .st-saved-pin-badge, .st-saved-subj-badge, .st-saved-more-panel, .st-mastered-box, .st-tricky-box, .st-home-tricky-strip, .st-qr-panel, .st-sa-keys { border-color: CanvasText; } .st-qr-svg { forced-color-adjust: none; } } @keyframes st-world-pulse { 0%, 100% { transform: scale(0.95); opacity: 0.38; } 50% { transform: scale(1.22); opacity: 0.72; } } @keyframes st-world-dash { from { stroke-dashoffset: 26; } to { stroke-dashoffset: 0; } } .st-fork-panel { margin: 0.75rem 0; padding: 0.75rem 0.85rem; border: 1.5px solid #c9b082; border-radius: 0.85rem; background: #fffaf0; color: var(--st-ink); } .st-fork-heading { margin: 0 0 0.25rem; font-family: Georgia, \"Palatino Linotype\", serif; font-size: 1.08em; font-weight: 700; line-height: 1.25; color: var(--st-ink); } .st-fork-hint { margin: 0 0 0.55rem; font-size: 0.88em; line-height: 1.4; color: var(--st-muted); } .st-fork-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 11.5rem), 1fr)); gap: 0.6rem; margin-top: 0.5rem; } @media (min-width: 760px) { .st-fork-grid[data-st-fork-count=\"3\"] { grid-template-columns: repeat(3, minmax(0, 1fr)); } } .st-fork-card-head { display: flex; align-items: center; gap: 0.45rem; width: 100%; min-width: 0; } .st-fork-medallion { display: block; width: 28px; height: 28px; flex: 0 0 28px; border-radius: 50%; overflow: hidden; } .st-fork-medallion svg { display: block; width: 28px; height: 28px; } .st-fork-card { display: flex; flex-direction: column; align-items: flex-start; gap: 0.24rem; width: 100%; min-width: 0; min-height: 44px; padding: 0.65rem 0.78rem; border: 2px solid #b59969; border-radius: 0.8rem; background: #fffef9; color: var(--st-ink); text-align: start; font: inherit; cursor: pointer; box-shadow: 0 2px 0 rgba(74, 56, 40, 0.16); transition: transform 120ms ease, background-color 140ms ease, border-color 140ms ease, box-shadow 140ms ease; } .st-fork-card:hover { background: #fbf2db; border-color: #146153; transform: translateY(-1px); box-shadow: 0 3px 0 rgba(20, 97, 83, 0.22); } .st-fork-card:active { transform: translateY(1px); box-shadow: 0 1px 0 rgba(20, 97, 83, 0.18); } .st-fork-card:focus-visible { outline: 3px solid #0b57d0; outline-offset: 2px; } .st-fork-card[aria-pressed=\"true\"] { background: #e3f2eb; border-color: #146153; box-shadow: inset 0 0 0 1px #146153, 0 2px 0 rgba(20, 97, 83, 0.25); } .st-fork-card-title { font-family: Georgia, \"Palatino Linotype\", serif; font-size: 1.02em; font-weight: 750; line-height: 1.25; color: var(--st-ink); } .st-fork-card[aria-pressed=\"true\"] .st-fork-card-title::before { content: \"✓ \"; color: #146153; } .st-fork-card-desc { font-size: 0.86em; line-height: 1.38; font-weight: 500; color: var(--st-muted); } .st-fork-badge { display: inline-block; margin-top: 0.15rem; padding: 0.12rem 0.52rem; border-radius: 999px; background: #ffedb9; border: 1px solid #9c6f2c; color: #4e320d; font-size: 0.74em; font-weight: 700; line-height: 1.3; } .st-fork-card[aria-pressed=\"true\"] .st-fork-badge { background: #146153; border-color: #0e4a3f; color: #fffdf5; } .st-world-card { display: grid; grid-template-columns: minmax(0, 14.5rem) minmax(0, 1fr); align-items: center; gap: 0.85rem 1rem; margin: 0.75rem 0 0.85rem; padding: 0.8rem 0.95rem; border: 1.5px solid #b99453; border-radius: 1rem; background: linear-gradient(135deg, #fcf5e4 0%, #f7ecd0 100%); color: var(--st-ink); box-shadow: 0 2px 0 rgba(124, 91, 40, 0.14); } .st-world-mini-wrap { border: 1.5px solid #b99453; border-radius: 0.75rem; overflow: hidden; background: #8ad0c7; line-height: 0; min-width: 0; } .st-world-map-svg, .st-world-map-mini { display: block; width: 100%; height: auto; } .st-world-card-info { display: flex; flex-direction: column; align-items: flex-start; gap: 0.4rem; min-width: 0; } .st-world-card-title { margin: 0; font-family: Georgia, \"Palatino Linotype\", serif; font-size: 1.15em; font-weight: 700; line-height: 1.2; color: var(--st-ink); } .st-world-meter { margin: 0; font-size: 0.9em; font-weight: 650; line-height: 1.35; color: var(--st-muted); } .st-world-progress-bar { width: 100%; height: 0.65rem; border-radius: 999px; border: 1px solid #967b4d; background: #e8dec5; overflow: hidden; appearance: none; -webkit-appearance: none; accent-color: var(--st-accent); } .st-world-progress-bar::-webkit-progress-bar { background: #e8dec5; border-radius: 999px; } .st-world-progress-bar::-webkit-progress-value { background: var(--st-accent); border-radius: 999px; } .st-world-progress-bar::-moz-progress-bar { background: var(--st-accent); border-radius: 999px; } .st-world-card-bar { max-width: 24rem; } .st-world-card-islands { display: flex; flex-wrap: wrap; gap: 0.35rem; } .st-world-mini-island { display: inline-flex; align-items: center; padding: 0.14rem 0.55rem; border-radius: 999px; background: #fffaf0; border: 1px solid #b59969; color: var(--st-ink); font-size: 0.78em; font-weight: 650; line-height: 1.3; } .st-world-mini-island[data-st-island-full=\"1\"] { background: #dff0e8; border-color: #3f6e54; color: #124c40; } .st-world-mini-island[data-st-island-full=\"1\"]::before { content: \"★ \"; } .st-world-open-btn { min-height: 44px; min-width: 44px; margin-top: 0.1rem; background: #ffedbd; color: #4e320d; border-color: #a47535; font-weight: 750; } .st-world-open-btn:hover { background: #ffde84; } .st-map-ribbon-action { display: inline-flex; margin-inline-start: auto; } .st-map-ribbon-btn { display: inline-flex; align-items: center; justify-content: center; gap: 0.35rem; min-height: 44px; min-width: 44px; padding: 0.35rem 0.75rem; font-size: 0.84em; font-weight: 700; border-radius: 999px; background: #ffedbd; color: #4e320d; border: 1px solid #a47535; } .st-map-ribbon-btn:hover { background: #ffde84; } .st-map-ribbon-btn svg { flex: 0 0 auto; } .st-workshop.st-world-map-dialog { width: min(60em, calc(100vw - 1rem)); text-align: start; } .st-world-map-dialog .st-workshop-body { display: grid; gap: 0.75rem; } .st-world-map-dialog .st-workshop-body > h3, .st-world-map-dialog .st-practice-instruction { text-align: center; } .st-world-summary { display: grid; gap: 0.45rem; padding: 0.7rem 0.9rem; border-radius: 0.9rem; background: #fbf4e2; border: 1px solid #cbbda2; } .st-world-legend { display: flex; flex-wrap: wrap; align-items: center; gap: 0.4rem 0.9rem; font-size: 0.82em; font-weight: 600; color: var(--st-muted); } .st-world-legend-item { display: inline-flex; align-items: center; gap: 0.35rem; } .st-world-legend-swatch { display: inline-block; width: 1.15rem; height: 0.45rem; border-radius: 999px; flex: 0 0 auto; } .st-world-legend-lit .st-world-legend-swatch { background: #d98e1e; border: 1px solid #8a5600; } .st-world-legend-active .st-world-legend-swatch { background: repeating-linear-gradient(90deg, #155f51 0 5px, transparent 5px 8px); border: 1px solid #155f51; } .st-world-legend-visited .st-world-legend-swatch { width: 0.85rem; height: 0.85rem; border-radius: 50%; background: #f2b12e; border: 1.5px solid #145747; } .st-world-svg-frame { border: 2px solid #a8864e; border-radius: 1rem; overflow: hidden; background: #8ad0c7; box-shadow: inset 0 0 0 1px rgba(74, 56, 40, 0.14), 0 4px 12px rgba(59, 40, 27, 0.09); } .st-world-node[data-st-interactive=\"1\"], .st-world-island[data-st-interactive=\"1\"] { cursor: pointer; } .st-world-node[data-st-interactive=\"1\"]:hover .st-wm-node-pill, .st-world-island[data-st-interactive=\"1\"]:hover .st-wm-island-pill { stroke-width: 2.2; } .st-world-pin-pulse { transform-box: fill-box; transform-origin: center; animation: st-world-pulse 2.2s ease-in-out infinite; } .st-wm-edge-trace { animation: st-world-dash 2.4s linear infinite; } .st-world-section-title { margin: 0.2rem 0 0; font-family: Georgia, \"Palatino Linotype\", serif; font-size: 1.08em; font-weight: 700; color: var(--st-ink); } .st-world-landmarks { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 0.5rem; } .st-world-landmark-btn { display: flex; flex-direction: column; align-items: flex-start; justify-content: center; gap: 0.14rem; min-width: 44px; min-height: 44px; padding: 0.5rem 0.65rem; text-align: start; border-radius: 0.75rem; border: 1.5px solid #a6957c; background: #fffef9; color: var(--st-ink); } .st-world-landmark-btn:hover { background: #f5ebd4; border-color: #146153; } .st-world-landmark-btn.is-visited { background: #eef7f1; border-color: #4f8572; } .st-world-landmark-btn.is-active-route { border-color: #c28226; } .st-world-landmark-btn[aria-pressed=\"true\"] { background: #146153; color: #fffdf5; border-color: #0e4a3f; box-shadow: 0 2px 0 #093f36; } .st-world-lm-slot { font-size: 0.72em; font-weight: 700; text-transform: uppercase; letter-spacing: 0.03em; color: var(--st-muted); } .st-world-landmark-btn[aria-pressed=\"true\"] .st-world-lm-slot { color: #d6f5e8; } .st-world-lm-name { font-size: 0.96em; font-weight: 750; line-height: 1.25; color: inherit; } .st-world-lm-status { font-size: 0.76em; font-weight: 650; color: #146153; } .st-world-landmark-btn.is-visited .st-world-lm-status { color: #124c40; } .st-world-landmark-btn[aria-pressed=\"true\"] .st-world-lm-status { color: #ffe49c; } .st-world-detail-host { min-width: 0; } .st-world-detail { padding: 0.85rem 1rem; border-radius: 0.95rem; border: 1.5px solid #b59969; background: #fcf5e4; color: var(--st-ink); display: grid; gap: 0.45rem; } .st-world-detail-head { display: flex; flex-wrap: wrap; align-items: flex-start; justify-content: space-between; gap: 0.4rem 0.75rem; } .st-world-detail-titles { min-width: 0; } .st-world-detail-slot { display: block; font-size: 0.8em; font-weight: 700; color: var(--st-muted); } .st-world-detail-title { margin: 0.1rem 0 0; font-family: Georgia, \"Palatino Linotype\", serif; font-size: 1.2em; font-weight: 700; color: var(--st-ink); } .st-world-detail-visits { display: inline-flex; align-items: center; padding: 0.2rem 0.65rem; border-radius: 999px; background: #f2ead8; border: 1px solid #9f8a6b; color: var(--st-muted); font-size: 0.82em; font-weight: 700; } .st-world-detail-visits.is-visited { background: #dff0e8; border-color: #3f6e54; color: #124c40; } .st-world-detail-lore { margin: 0; font-size: 0.96em; line-height: 1.48; color: var(--st-ink); } .st-world-detail-fun { margin: 0; font-size: 0.88em; line-height: 1.42; font-style: italic; color: var(--st-muted); } .st-world-detail-actions { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 0.5rem 0.75rem; margin-top: 0.2rem; padding-top: 0.55rem; border-top: 1px solid #dacaa8; } .st-world-detail-route { margin: 0; font-size: 0.88em; font-weight: 700; color: #145448; flex: 1 1 14rem; } .st-world-launch-btn { min-height: 44px; min-width: 44px; } .st-world-offline-note { margin: 0; flex: 1 1 100%; padding: 0.45rem 0.65rem; border-radius: 0.6rem; background: #fff4d6; border: 1px solid #c99d4e; color: #543712; font-size: 0.85em; line-height: 1.4; } .st-world-islands { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 0.65rem; } .st-world-island-card { display: flex; flex-direction: column; gap: 0.4rem; padding: 0.7rem 0.8rem; border-radius: 0.85rem; border: 1.5px solid #cbbda2; background: #fffef9; color: var(--st-ink); min-width: 0; } .st-world-island-card.is-complete { background: #eef7f1; border-color: #4f8572; } .st-world-island-head { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 0.35rem; } .st-world-island-name { font-size: 0.96em; color: var(--st-ink); } .st-world-island-count { display: inline-block; padding: 0.1rem 0.5rem; border-radius: 999px; background: #f7f0de; border: 1px solid #b59969; color: #4e320d; font-size: 0.78em; font-weight: 750; } .st-world-island-card.is-complete .st-world-island-count { background: #146153; border-color: #0e4a3f; color: #fffdf5; } .st-world-island-sub { margin: 0; font-size: 0.84em; line-height: 1.38; color: var(--st-muted); } .st-world-island-btn { margin-top: auto; min-height: 44px; min-width: 44px; width: 100%; justify-content: center; text-align: center; font-size: 0.88em; } .st-shell[data-st-calm=\"1\"] .st-world-card { background: var(--st-card); box-shadow: none; } .st-shell[data-st-calm=\"1\"] .st-fork-card, .st-shell[data-st-calm=\"1\"] .st-world-svg-frame, .st-shell[data-st-calm=\"1\"] .st-world-landmark-btn, .st-shell[data-st-calm=\"1\"] .st-plank-placed, .st-shell[data-st-calm=\"1\"] .st-plank-slots, .st-shell[data-st-calm=\"1\"] .st-beacon-card, .st-shell[data-st-calm=\"1\"] .st-world-mode-tab, .st-shell[data-st-calm=\"1\"] .st-traveler-btn, .st-shell[data-st-calm=\"1\"] .st-traveler-opt, .st-shell[data-st-calm=\"1\"] .st-keepsake-opt, .st-shell[data-st-calm=\"1\"] .st-listen-tab, .st-shell[data-st-calm=\"1\"] .st-listen-shelf .st-listen-pick, .st-shell[data-st-calm=\"1\"] .st-listen-shelf .st-listen-card, .st-shell[data-st-calm=\"1\"] .st-books-next-btn, .st-shell[data-st-calm=\"1\"] .st-storyboard-beat, .st-shell[data-st-calm=\"1\"] .st-math-scene[data-st-math-solved=\"1\"], .st-shell[data-st-calm=\"1\"] .st-reading-lines[data-st-line-focus=\"1\"] .st-reading-row.st-line-spotlight, .st-shell[data-st-calm=\"1\"] .st-bar-cell[data-st-bar-group], .st-shell[data-st-calm=\"1\"] .st-progress-tab, .st-shell[data-st-calm=\"1\"] .st-smooth-star-btn, .st-shell[data-st-calm=\"1\"] .st-read-tok.st-tok-active, .st-shell[data-st-calm=\"1\"] .st-read-tok[data-st-tok-active=\"1\"], .st-shell[data-st-calm=\"1\"] .st-bilingual-greet, .st-shell[data-st-calm=\"1\"] .st-map-reading-card, .st-shell[data-st-calm=\"1\"] .st-map-band-badge, .st-shell[data-st-calm=\"1\"] .st-map-smooth-pill, .st-shell[data-st-calm=\"1\"] .st-echo-word-line, .st-shell[data-st-calm=\"1\"] .st-book-stepper, .st-shell[data-st-calm=\"1\"] .st-book-step-btn, .st-shell[data-st-calm=\"1\"] .st-print-anthology-btn, .st-shell[data-st-calm=\"1\"] .st-shortcuts-card, .st-shell[data-st-calm=\"1\"] .st-kbd, .st-shell[data-st-calm=\"1\"] .st-keys-btn, .st-shell[data-st-calm=\"1\"] .st-print-pack-btn { box-shadow: none; } .st-shell[data-st-calm=\"1\"] .st-book-stepper, .st-shell[data-st-calm=\"1\"] .st-shortcuts-card { background: #f7f4ec; border-color: #bfb49d; } .st-shell[data-st-calm=\"1\"] .st-kbd { background: #efeae0; border-color: #9e937d; border-bottom-width: 1.5px; } .st-shell[data-st-calm=\"1\"] .st-bilingual-greet { background: #f7f4ec; border-color: #b7ad99; border-inline-start-color: #2f5c50; } .st-shell[data-st-calm=\"1\"] .st-map-reading-card { background: #f9f6ee; border-color: #bfb49d; } .st-shell[data-st-calm=\"1\"] .st-read-tok.st-tok-active, .st-shell[data-st-calm=\"1\"] .st-read-tok[data-st-tok-active=\"1\"] { text-decoration: underline 2px currentColor; text-underline-offset: 0.14em; } .st-plank-builder { display: grid; gap: 0.65rem; padding: 0.85rem 0.95rem; border: 1.5px solid #a87b4a; border-radius: 0.95rem; background: #fbf3e1; color: var(--st-ink); min-width: 0; } .st-plank-deck-label { margin: 0; font-size: 0.92em; font-weight: 700; color: #4e320d; } .st-plank-slots { display: flex; flex-wrap: wrap; align-items: stretch; gap: 0.5rem; padding: 0.65rem 0.7rem; border-radius: 0.8rem; background: #e8d8b9; border: 1.5px solid #966c41; box-shadow: inset 0 2px 6px rgba(74, 50, 26, 0.14); } .st-plank-slot-item { flex: 1 1 5rem; min-width: 0; display: flex; } .st-plank-slot { display: inline-flex; align-items: center; justify-content: center; width: 100%; min-width: 44px; min-height: 48px; padding: 0.45rem 0.7rem; border-radius: 0.65rem; font-family: var(--st-type); font-size: 1.15em; font-weight: 750; line-height: 1.25; text-align: center; } .st-plank-empty { border: 2px dashed #8a643d; background: #fffbf0; color: #5c401c; } .st-plank-placed { border: 2px solid #6b4322; background: linear-gradient(180deg, #f7d996 0%, #eab963 100%); color: #2b1a0c; box-shadow: 0 3px 0 #7b4e27; cursor: pointer; transition: transform 110ms ease, background-color 140ms ease; } .st-plank-placed:hover { background: #ffe3a3; transform: translateY(-1px); } .st-plank-placed:active { transform: translateY(1px); box-shadow: 0 1px 0 #7b4e27; } .st-plank-placed:focus-visible { outline: 3px solid #0b57d0; outline-offset: 2px; } .st-plank-tray { margin: 0; } .st-plank-tile { min-height: 48px; min-width: 44px; } .st-plank-tile:disabled, .st-plank-tile[data-st-plank-used=\"1\"] { background: #e5dcc9; border-style: dashed; border-color: #9b886d; color: #4f3d2e; box-shadow: none; cursor: default; } .st-plank-controls { margin-top: 0.15rem; gap: 0.5rem; } .st-plank-undo, .st-plank-clear { min-height: 44px; min-width: 44px; font-size: 0.9em; } .st-meadow-anchor { margin: 0.45rem 0; padding: 0.65rem 0.9rem; border: 2px solid #768d4a; border-inline-start-width: 5px; border-radius: 0.75rem; background: #f2f7e4; color: #1f3b28; font-size: 1.15em; font-weight: 700; line-height: 1.4; } .st-pattern-mark { display: inline-block; padding: 0.04em 0.24em; border-radius: 0.28em; background: #ffdc78; color: #3d2407; text-decoration: underline; text-underline-offset: 0.15em; font-weight: 800; } .st-beacon-card { margin: 0.45rem 0; padding: 0.7rem 0.95rem; border: 2px solid #48698c; border-inline-start-width: 5px; border-radius: 0.8rem; background: #e8f1fa; color: #162f47; font-size: 1.16em; font-weight: 700; line-height: 1.45; box-shadow: 0 2px 0 rgba(22, 47, 71, 0.14); } .st-world-summary-top { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 0.45rem 0.75rem; } .st-world-passport-btn { min-height: 44px; min-width: 44px; font-size: 0.86em; padding: 0.4rem 0.8rem; background: #fffaf0; border-color: #9e7b47; color: #213d34; font-weight: 700; } .st-world-passport-btn:hover { background: #f7e8c4; } .st-world-mode-tabs { display: flex; flex-wrap: wrap; gap: 0.45rem; } .st-world-mode-tab { flex: 1 1 11rem; min-height: 44px; min-width: 44px; justify-content: center; text-align: center; font-weight: 700; border-radius: 0.75rem; background: #fffef9; border: 1.5px solid #a6957c; color: var(--st-ink); } .st-world-mode-tab:hover { background: #f5ebd4; border-color: #146153; } .st-world-mode-tab.is-active, .st-world-mode-tab[aria-selected=\"true\"] { background: #146153; color: #fffdf5; border-color: #0e4a3f; box-shadow: 0 2px 0 #093f36; } .st-world-plotter { border-color: #9c324a; background: #fdf5f0; } .st-world-plotter-name { color: #5a1d2d; } .st-world-new-badge { display: inline-flex; align-items: center; padding: 0.2rem 0.65rem; border-radius: 999px; font-size: 0.8em; font-weight: 750; border: 1px solid #9c6f2c; background: #ffedb9; color: #4e320d; } .st-world-new-badge.is-new { background: #ffedb9; border-color: #9c6f2c; color: #4e320d; } .st-world-new-badge.is-walked { background: #dff0e8; border-color: #3f6e54; color: #124c40; } .st-world-draft-slots { display: flex; flex-wrap: wrap; gap: 0.4rem; } .st-world-draft-chip { display: inline-flex; align-items: center; padding: 0.22rem 0.65rem; border-radius: 999px; background: #fffaf0; border: 1.5px solid #9c324a; color: #4a1c28; font-size: 0.84em; font-weight: 700; } .st-world-detail-mastery { display: flex; flex-wrap: wrap; align-items: center; gap: 0.4rem 0.65rem; } .st-world-detail-stars { font-size: 1.1em; letter-spacing: 0.08em; color: #7a4706; font-weight: 700; } .st-world-detail-best { font-size: 0.84em; font-weight: 700; color: #145448; } .st-world-detail-subjects { display: inline-flex; flex-wrap: wrap; gap: 0.3rem; } .st-world-subj-stamp { display: inline-flex; align-items: center; padding: 0.12rem 0.55rem; border-radius: 999px; border: 1px dashed #968368; background: #f5efe0; color: #4f4638; font-size: 0.78em; font-weight: 650; } .st-world-subj-stamp.is-earned { border-style: solid; border-color: #146153; background: #146153; color: #fffdf5; font-weight: 700; } .st-pathway-ledger { border: 1.5px solid #cbbda2; border-radius: 0.9rem; background: #fffef9; color: var(--st-ink); overflow: hidden; } .st-pathway-ledger-summary { display: flex; align-items: center; gap: 0.45rem; padding: 0.7rem 0.9rem; min-height: 44px; cursor: pointer; font-weight: 750; color: #145448; list-style: none; } .st-pathway-ledger-summary::-webkit-details-marker { display: none; } .st-pathway-ledger-summary::before { content: \"\"; flex: 0 0 auto; width: 0.45em; height: 0.45em; border: solid currentColor; border-width: 0.16em 0.16em 0 0; transform: rotate(45deg); } .st-pathway-ledger[open] > .st-pathway-ledger-summary::before { transform: rotate(135deg); } .st-pathway-ledger-summary:hover { background: #f5f6eb; } .st-pathway-ledger-body { padding: 0 0.85rem 0.85rem; display: grid; gap: 0.65rem; } .st-pathway-ledger-top { display: flex; flex-wrap: wrap; align-items: center; gap: 0.5rem; } .st-pathway-next-btn { min-height: 44px; min-width: 44px; } .st-pathway-ledger-note { margin: 0; font-size: 0.88em; font-weight: 650; color: #145448; } .st-pathway-ledger-groups { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 0.75rem; } .st-pathway-ledger-col { min-width: 0; padding: 0.6rem 0.7rem; border-radius: 0.75rem; background: #fbf6e8; border: 1px solid #d9c8a3; } .st-pathway-ledger-heading { margin: 0 0 0.45rem; font-family: Georgia, \"Palatino Linotype\", serif; font-size: 0.98em; font-weight: 700; color: var(--st-ink); } .st-pathway-ledger-list { list-style: none; margin: 0; padding: 0; display: grid; gap: 0.4rem; } .st-pathway-ledger-item { display: flex; flex-wrap: wrap; align-items: center; gap: 0.4rem 0.5rem; padding: 0.42rem 0.52rem; border-radius: 0.65rem; border: 1px solid #dacaa8; background: #fffef9; color: var(--st-ink); } .st-pathway-ledger-item.is-walked { background: #edf7f1; border-color: #6ea189; } .st-pathway-ledger-mark { flex: 0 0 auto; font-weight: 800; font-size: 0.95em; color: #5c4b37; } .st-pathway-ledger-item.is-walked .st-pathway-ledger-mark { color: #146153; } .st-pathway-ledger-text { flex: 1 1 8.5rem; min-width: 0; display: flex; flex-direction: column; gap: 0.08rem; } .st-pathway-ledger-name { font-size: 0.88em; font-weight: 700; line-height: 1.25; color: var(--st-ink); } .st-pathway-ledger-stops { font-size: 0.78em; color: var(--st-muted); line-height: 1.3; } .st-pathway-ledger-go { min-height: 44px; min-width: 44px; padding: 0.35rem 0.7rem; font-size: 0.82em; margin-inline-start: auto; } .st-next-adventure { display: flex; flex-wrap: wrap; align-items: center; gap: 0.45rem 0.65rem; width: 100%; padding: 0.45rem 0.65rem; border-radius: 0.7rem; background: #eef7f1; border: 1.5px solid #5c9178; color: #124c40; } .st-next-adventure-text { flex: 1 1 12rem; min-width: 0; font-size: 0.86em; font-weight: 650; line-height: 1.35; color: inherit; } .st-next-adventure-btn { min-height: 44px; min-width: 44px; font-size: 0.84em; padding: 0.35rem 0.75rem; background: #146153; color: #fffdf5; border-color: #0e4a3f; font-weight: 700; } .st-next-adventure-btn:hover { background: #0e5143; } .st-wm-edge-draft .st-wm-draft-line { stroke-linecap: round; } .st-world-node-draft .st-wm-draft-ring { transform-box: fill-box; transform-origin: center; animation: st-world-pulse 2.2s ease-in-out infinite; } .st-wm-stars { pointer-events: none; } .st-traveler-choice { margin: 0.65rem 0; padding: 0.7rem 0.85rem; border: 1.5px solid #769984; border-radius: 0.85rem; background: #f2f8f3; color: var(--st-ink); } .st-traveler-heading, .st-traveler-prompt { margin: 0 0 0.45rem; font-family: Georgia, \"Palatino Linotype\", serif; font-size: 1.02em; font-weight: 700; line-height: 1.25; color: var(--st-ink); } .st-traveler-grid, .st-traveler-options { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 12rem), 1fr)); gap: 0.55rem; } .st-traveler-btn, .st-traveler-opt { display: flex; flex-direction: column; align-items: flex-start; gap: 0.18rem; width: 100%; min-width: 44px; min-height: 44px; padding: 0.58rem 0.75rem; border: 2px solid #7c9c89; border-radius: 0.75rem; background: #fffef9; color: var(--st-ink); text-align: start; font: inherit; font-weight: 650; cursor: pointer; transition: transform 110ms ease, background-color 140ms ease, border-color 140ms ease; } .st-traveler-btn:hover, .st-traveler-opt:hover { background: #e6f3ec; border-color: #146153; } .st-traveler-btn:focus-visible, .st-traveler-opt:focus-visible { outline: 3px solid #0b57d0; outline-offset: 2px; } .st-traveler-btn[aria-pressed=\"true\"], .st-traveler-opt[aria-pressed=\"true\"] { background: #146153; color: #fffdf5; border-color: #0e4a3f; box-shadow: 0 2px 0 #093f36; } .st-traveler-opt-label { font-size: 0.96em; font-weight: 750; line-height: 1.25; color: inherit; } .st-traveler-opt[aria-pressed=\"true\"] .st-traveler-opt-label::before { content: \"✓ \"; } .st-traveler-opt-detail { font-size: 0.85em; font-weight: 500; line-height: 1.38; color: var(--st-muted); } .st-traveler-btn[aria-pressed=\"true\"] small, .st-traveler-btn[aria-pressed=\"true\"] span, .st-traveler-opt[aria-pressed=\"true\"] small, .st-traveler-opt[aria-pressed=\"true\"] span, .st-traveler-opt[aria-pressed=\"true\"] .st-traveler-opt-detail { color: #e6f7ef; } .st-companion-biome-note { margin: 0.35rem 0; padding: 0.38rem 0.72rem; border-radius: 0.65rem; border: 1px solid #9fb8a8; border-inline-start: 4px solid #146153; background: #edf6f0; color: #193f35; font-size: 0.88em; font-weight: 600; line-height: 1.4; } .st-keepsake-switch { display: flex; flex-wrap: wrap; align-items: center; gap: 0.45rem; margin: 0.55rem 0; padding: 0.55rem 0.7rem; border: 1.5px solid #c9b082; border-radius: 0.85rem; background: #fbf4e2; color: var(--st-ink); } .st-keepsake-opt { flex: 1 1 11rem; min-width: 44px; min-height: 44px; padding: 0.48rem 0.75rem; border: 2px solid #a68c63; border-radius: 0.7rem; background: #fffef9; color: var(--st-ink); font: inherit; font-size: 0.9em; font-weight: 700; cursor: pointer; text-align: center; } .st-keepsake-opt:hover { background: #f5ebd4; border-color: #146153; } .st-keepsake-opt:focus-visible { outline: 3px solid #0b57d0; outline-offset: 2px; } .st-keepsake-opt[aria-pressed=\"true\"] { background: #146153; color: #fffdf5; border-color: #0e4a3f; box-shadow: 0 2px 0 #093f36; } .st-route-composer { display: grid; gap: 0.5rem; margin: 0.65rem 0; padding: 0.75rem 0.85rem; border: 1.5px solid #cbbda2; border-radius: 0.8rem; background: #faf6e9; color: #213d34; } .st-route-slot-row { display: flex; flex-wrap: wrap; align-items: center; gap: 0.4rem; } .st-route-slot-label { flex: 0 0 6.2rem; font-size: 0.86em; font-weight: 700; color: #214c3c; } .st-route-pill { min-height: 44px; min-width: 44px; padding: 0.35rem 0.72rem; border: 1.5px solid #938769; border-radius: 999px; background: #fffcf4; color: #254837; font: inherit; font-size: 0.88em; font-weight: 650; cursor: pointer; } .st-route-pill:hover { background: #e4f1e6; border-color: #156353; } .st-route-pill:focus-visible { outline: 3px solid #0b57d0; outline-offset: 2px; } .st-route-pill[aria-pressed=\"true\"] { background: #156353; color: #ffffff; border-color: #10493e; } .st-classic-mech-toggle { display: inline-flex; flex-wrap: wrap; align-items: center; gap: 0.5rem; min-height: 44px; padding: 0.35rem 0.65rem; border-radius: 0.65rem; border: 1px solid #cbbda2; background: #fffdf8; color: #213d34; font-size: 0.9em; font-weight: 650; cursor: pointer; } .st-classic-mech-toggle input { width: 1.15rem; height: 1.15rem; accent-color: #146153; flex: 0 0 auto; } .st-setup-step { margin: 0.9rem 0; padding: 0.9rem 1rem; border: 1.5px solid #d6c9ad; border-radius: 0.85rem; background: #fffef9; color: #213d34; } .st-setup-step-head { display: flex; flex-wrap: wrap; align-items: center; gap: 0.55rem; margin: 0 0 0.45rem; } .st-setup-step-head :is(h2, h3, h4, strong) { margin: 0; font-family: Georgia, \"Palatino Linotype\", serif; font-size: 1.12em; font-weight: 700; line-height: 1.25; color: #193f35; } .st-setup-step-num { display: inline-flex; align-items: center; justify-content: center; min-width: 1.85rem; height: 1.85rem; padding: 0 0.48rem; border-radius: 999px; background: #146153; color: #ffffff; font-size: 0.86em; font-weight: 800; line-height: 1; flex: 0 0 auto; } .st-setup-guide { margin: 0.35rem 0 0.7rem; padding: 0.55rem 0.8rem; border-radius: 0.65rem; border: 1px solid #bfd0bb; border-inline-start: 4px solid #146153; background: #eef6f1; color: #193f35; font-size: 0.92em; line-height: 1.48; } .st-field-help { display: block; margin: 0.18rem 0 0; font-size: 0.82em; font-weight: 450; line-height: 1.4; color: #4b5a4e; } .st-quick-starters { display: flex; flex-wrap: wrap; gap: 0.45rem; margin: 0.55rem 0 0.7rem; } .st-quick-starters .btn { min-height: 44px; min-width: 44px; padding: 0.4rem 0.78rem; color: #254837; background: #fffcf4; border: 1.5px solid #938769; border-radius: 0.6rem; font-weight: 600; } .st-quick-starters .btn:hover { background: #e4f1e6; border-color: #156353; } .st-quick-starters .btn[aria-pressed=\"true\"] { color: #ffffff; background: #156353; border-color: #10493e; } .st-setup-fold { margin: 0.75rem 0; border: 1.5px solid #cbbda2; border-radius: 0.8rem; background: #faf6e9; color: #213d34; overflow: hidden; } .st-setup-fold > summary { display: flex; flex-wrap: wrap; align-items: center; gap: 0.45rem; min-height: 44px; padding: 0.65rem 0.9rem; cursor: pointer; font-weight: 700; color: #145448; list-style: none; } .st-setup-fold > summary::-webkit-details-marker { display: none; } .st-setup-fold > summary::before { content: \"\"; flex: 0 0 auto; width: 0.45em; height: 0.45em; border: solid currentColor; border-width: 0.16em 0.16em 0 0; transform: rotate(45deg); } .st-setup-fold[open] > summary::before { transform: rotate(135deg); } .st-setup-fold > summary:hover { background: #f1ecdc; } .st-setup-fold > summary:focus-visible { outline: 3px solid #0b57d0; outline-offset: -3px; } .st-setup-fold > :not(summary) { margin-inline: 0.9rem; } .st-setup-fold[open] { padding-bottom: 0.85rem; } .st-listen-nav { display: grid; gap: 0.6rem; margin: 0 0 0.85rem; padding: 0.75rem 0.85rem; border: 1.5px solid #cbbda2; border-radius: 0.95rem; background: #fbf4e2; color: var(--st-ink); text-align: start; } .st-listen-guide { margin: 0; font-size: 0.88em; line-height: 1.42; color: #434e44; } .st-listen-tabs { display: flex; flex-wrap: wrap; gap: 0.45rem; } .st-listen-tab { flex: 1 1 9.5rem; min-height: 44px; min-width: 44px; padding: 0.45rem 0.75rem; border: 1.5px solid #a6957c; border-radius: 999px; background: #fffef9; color: var(--st-ink); font: inherit; font-size: 0.9em; font-weight: 700; cursor: pointer; text-align: center; transition: background-color 140ms ease, border-color 140ms ease; } .st-listen-tab:hover { background: #f3e9d2; border-color: #146153; } .st-listen-tab:focus-visible { outline: 3px solid #0b57d0; outline-offset: 2px; } .st-listen-tab[aria-pressed=\"true\"] { background: #146153; color: #fffdf5; border-color: #0e4a3f; box-shadow: 0 2px 0 #093f36; } .st-listen-shelf { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 11.5rem), 1fr)); gap: 0.5rem; } .st-listen-shelf-read { grid-template-columns: minmax(0, 1fr); } @media (min-width: 680px) { .st-listen-shelf-read { grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); } } .st-listen-shelf .st-listen-pick, .st-listen-shelf .st-listen-card { display: flex; align-items: center; gap: 0.55rem; width: 100%; min-width: 44px; min-height: 44px; padding: 0.52rem 0.7rem; border: 2px solid #b59969; border-radius: 0.8rem; background: #fffef9; color: var(--st-ink); font: inherit; font-size: 0.9em; font-weight: 650; text-align: start; cursor: pointer; box-shadow: 0 2px 0 rgba(74, 56, 40, 0.14); transition: transform 110ms ease, background-color 140ms ease, border-color 140ms ease; } .st-listen-shelf .st-listen-pick:hover, .st-listen-shelf .st-listen-card:hover { background: #f5ebd4; border-color: #146153; transform: translateY(-1px); } .st-listen-shelf .st-listen-pick:focus-visible, .st-listen-shelf .st-listen-card:focus-visible { outline: 3px solid #0b57d0; outline-offset: 2px; } .st-listen-shelf .st-listen-pick[data-st-done=\"1\"], .st-listen-shelf .st-listen-card[data-st-done=\"1\"] { background: #eef7f1; border-color: #4f8572; } .st-listen-shelf .st-listen-pick[aria-pressed=\"true\"], .st-listen-shelf .st-listen-card[aria-pressed=\"true\"] { background: #146153; color: #fffdf5; border-color: #0e4a3f; box-shadow: 0 2px 0 #093f36; } .st-listen-card-icon { display: block; width: 28px; height: 28px; flex: 0 0 28px; border-radius: 50%; overflow: hidden; } .st-listen-card-icon svg { display: block; width: 28px; height: 28px; } .st-listen-card-text { display: flex; flex-direction: column; gap: 0.1rem; min-width: 0; flex: 1 1 auto; } .st-listen-card-text strong, .st-listen-card-title { font-weight: 750; line-height: 1.25; color: inherit; } .st-listen-card-sub { font-size: 0.82em; font-weight: 500; line-height: 1.3; color: var(--st-muted); } .st-listen-card-done { margin-inline-start: auto; font-size: 0.82em; font-weight: 800; color: #124c40; flex: 0 0 auto; } .st-listen-shelf .st-listen-pick[aria-pressed=\"true\"] .st-listen-card-sub, .st-listen-shelf .st-listen-card[aria-pressed=\"true\"] .st-listen-card-sub { color: #e2f8ef; } .st-listen-shelf .st-listen-pick[aria-pressed=\"true\"] .st-listen-card-done, .st-listen-shelf .st-listen-card[aria-pressed=\"true\"] .st-listen-card-done { color: #ffe49c; } .st-listen-step-row { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 0.45rem; padding-top: 0.2rem; } .st-listen-step-row .st-btn { min-height: 44px; min-width: 44px; font-size: 0.88em; padding: 0.4rem 0.8rem; } .st-listen-nav-offline { padding: 0.65rem 0.75rem; background: #f6efe0; border-color: #b99453; } .st-listen-bundle-btn { min-height: 44px; min-width: 44px; font-size: 0.88em; padding: 0.42rem 0.8rem; background: #fff4d8; border-color: #b68b49; color: #4e320d; font-weight: 700; } .st-listen-bundle-btn:hover { background: #ffde84; } .st-listen-bundle-btn[aria-pressed=\"true\"] { background: #146153; color: #fffdf5; border-color: #0e4a3f; } .st-books-guide { margin: 0.35rem auto 0.65rem; max-width: 44em; padding: 0.48rem 0.85rem; border-radius: 0.7rem; border: 1px solid #bfd0bb; background: #eef6f1; color: #193f35; font-size: 0.92em; font-weight: 550; line-height: 1.45; text-align: center; } .st-books-next-btn { display: inline-flex; align-items: center; justify-content: center; gap: 0.4rem; min-height: 44px; min-width: 44px; margin: 0.35rem auto 0.75rem; padding: 0.48rem 1rem; background: #146153; color: #fffdf5; border-color: #0e4a3f; font-weight: 750; box-shadow: 0 3px 0 #093f36; } .st-books-next-btn:hover { background: #0e5143; } .st-reading-picture[data-st-anim-playing=\"1\"], .st-echo-art[data-st-anim-playing=\"1\"] .st-reading-picture, .st-listen-card[data-st-anim-playing=\"1\"] { box-shadow: 0 0 0 3px #146153, 0 0 0 6px #ffdf8d; } .st-replay-anim-btn { display: inline-flex; align-items: center; justify-content: center; gap: 0.35rem; min-height: 44px; min-width: 44px; padding: 0.42rem 0.85rem; background: #e6f3ec; color: #124c40; border: 1.5px solid #4f8572; font-weight: 700; } .st-replay-anim-btn:hover:not(:disabled) { background: #d2ebd9; border-color: #146153; } .st-replay-anim-btn:focus-visible { outline: 3px solid #0b57d0; outline-offset: 2px; } .st-replay-anim-btn[aria-pressed=\"true\"] { background: #146153; color: #fffdf5; border-color: #0e4a3f; } .st-replay-anim-btn[data-st-anim-disabled=\"1\"] { background: #ede6d6; border: 1.5px dashed #8a7c66; color: #4f3d2e; cursor: not-allowed; opacity: 1; } .st-listen-band-bar { display: flex; flex-wrap: wrap; align-items: center; gap: 0.4rem; padding: 0.2rem 0; } .st-listen-band-btn { min-height: 44px; min-width: 44px; padding: 0.38rem 0.78rem; font-size: 0.86em; font-weight: 700; border: 1.5px solid #a6957c; border-radius: 999px; background: #fffef9; color: var(--st-ink); cursor: pointer; } .st-listen-band-btn:hover { background: #f3e9d2; border-color: #146153; } .st-listen-band-btn:focus-visible { outline: 3px solid #0b57d0; outline-offset: 2px; } .st-listen-band-btn[aria-pressed=\"true\"] { background: #146153; color: #fffdf5; border-color: #0e4a3f; } .st-listen-bundle-pill { margin-inline-start: auto; min-height: 44px; min-width: 44px; padding: 0.38rem 0.8rem; font-size: 0.86em; font-weight: 700; border-radius: 999px; background: #ffedbd; color: #4e320d; border: 1.5px solid #a47535; } .st-listen-bundle-pill:hover { background: #ffde84; } .st-listen-bundle-pill[aria-pressed=\"true\"] { background: #146153; color: #fffdf5; border-color: #0e4a3f; } .st-custom-passage-fold { margin: 0.65rem 0; border: 1.5px solid #cbbda2; border-radius: 0.8rem; background: #faf6e9; color: #213d34; overflow: hidden; } .st-custom-passage-fold > summary { display: flex; flex-wrap: wrap; align-items: center; gap: 0.45rem; min-height: 44px; padding: 0.62rem 0.88rem; cursor: pointer; font-weight: 700; color: #145448; list-style: none; } .st-custom-passage-fold > summary::-webkit-details-marker { display: none; } .st-custom-passage-fold > summary::before { content: \"\"; flex: 0 0 auto; width: 0.45em; height: 0.45em; border: solid currentColor; border-width: 0.16em 0.16em 0 0; transform: rotate(45deg); } .st-custom-passage-fold[open] > summary::before { transform: rotate(135deg); } .st-custom-passage-fold > summary:hover { background: #f1ecdc; } .st-custom-passage-fold > summary:focus-visible { outline: 3px solid #0b57d0; outline-offset: -3px; } .st-custom-passage-grid { display: grid; gap: 0.65rem; padding: 0.25rem 0.9rem 0.85rem; } .st-custom-passage-grid label { display: flex; flex-direction: column; gap: 0.25rem; font-size: 0.9em; font-weight: 650; } .st-custom-passage-grid input, .st-custom-passage-grid select, .st-custom-passage-grid textarea { width: 100%; min-height: 44px; font: inherit; padding: 0.48rem 0.6rem; border: 1px solid #8a7c66; border-radius: 0.55rem; background: #ffffff; color: #213d34; } .st-custom-scene-pills { display: flex; flex-wrap: wrap; gap: 0.4rem; } .st-custom-scene-pills :is(button, label) { display: inline-flex; align-items: center; justify-content: center; gap: 0.35rem; min-height: 44px; min-width: 44px; padding: 0.35rem 0.72rem; border: 1.5px solid #938769; border-radius: 999px; background: #fffcf4; color: #254837; font: inherit; font-size: 0.86em; font-weight: 650; cursor: pointer; } .st-custom-scene-pills :is(button, label):hover { background: #e4f1e6; border-color: #156353; } .st-custom-scene-pills :is(button, label):focus-visible, .st-custom-scene-pills label:focus-within { outline: 3px solid #0b57d0; outline-offset: 2px; } .st-custom-scene-pills button[aria-pressed=\"true\"], .st-custom-scene-pills label:has(input:checked) { background: #156353; color: #ffffff; border-color: #10493e; } .st-storyboard { display: flex; flex-wrap: wrap; align-items: stretch; gap: 0.38rem; margin: 0.45rem 0 0.6rem; } .st-storyboard-beat { display: inline-flex; align-items: center; gap: 0.38rem; min-width: 44px; min-height: 44px; max-width: 100%; padding: 0.34rem 0.68rem; border: 1.5px solid #a6957c; border-radius: 999px; background: #fffef9; color: var(--st-ink); font: inherit; font-size: 0.84em; font-weight: 650; line-height: 1.25; text-align: start; cursor: pointer; transition: background-color 140ms ease, border-color 140ms ease; } .st-storyboard-beat:hover { background: #f3e9d2; border-color: #146153; } .st-storyboard-beat:focus-visible { outline: 3px solid #0b57d0; outline-offset: 2px; } .st-storyboard-beat[aria-pressed=\"true\"], .st-storyboard-beat[data-st-beat-active=\"1\"] { background: #146153; color: #fffdf5; border-color: #0e4a3f; box-shadow: 0 2px 0 #093f36; } .st-storyboard-num { display: inline-flex; align-items: center; justify-content: center; min-width: 1.45rem; height: 1.45rem; padding: 0 0.25rem; border-radius: 50%; background: #f2e5c5; color: #4e320d; font-size: 0.82em; font-weight: 800; line-height: 1; flex: 0 0 auto; } .st-storyboard-beat[aria-pressed=\"true\"] .st-storyboard-num, .st-storyboard-beat[data-st-beat-active=\"1\"] .st-storyboard-num { background: #ffe49c; color: #2b1a0c; } .st-storyboard-lbl { min-width: 0; overflow-wrap: anywhere; color: inherit; } .st-watch-story-btn { display: inline-flex; align-items: center; justify-content: center; gap: 0.35rem; min-height: 44px; min-width: 44px; padding: 0.42rem 0.85rem; background: #fff4d8; color: #4e320d; border: 1.5px solid #b68b49; font-weight: 700; } .st-watch-story-btn:hover:not(:disabled) { background: #ffde84; border-color: #8f6324; } .st-watch-story-btn:focus-visible { outline: 3px solid #0b57d0; outline-offset: 2px; } .st-watch-story-btn[data-st-story-playing=\"1\"], .st-watch-story-btn[aria-pressed=\"true\"] { background: #146153; color: #fffdf5; border-color: #0e4a3f; } .st-watch-story-btn[data-st-anim-disabled=\"1\"] { background: #ede6d6; border: 1.5px dashed #8a7c66; color: #4f3d2e; cursor: not-allowed; opacity: 1; } .st-math-scene { display: block; width: 100%; max-width: 24rem; height: auto; margin: 0 auto 0.65rem; border-radius: 0.75rem; border: 1.5px solid var(--st-line); background: #fffdf8; } .st-math-scene[data-st-math-solved=\"1\"] { border-color: #146153; box-shadow: 0 0 0 2px #ffdf8d; } .st-math-solved-burst { transform-box: fill-box; transform-origin: center; animation: st-hop-pop 420ms ease-out 1; } .st-custom-question-row { display: grid; grid-template-columns: minmax(0, 1.5fr) minmax(0, 1fr); gap: 0.65rem; align-items: end; } .st-word-help-btn, .st-focus-guide-btn { min-height: 44px; min-width: 44px; display: inline-flex; align-items: center; justify-content: center; gap: 0.35rem; font-weight: 700; } .st-word-help-btn[aria-pressed=\"true\"], .st-focus-guide-btn[aria-pressed=\"true\"] { background: #146153; color: #fffdf5; border-color: #0e4a3f; } .st-word-helper-tray { margin: 0.7rem 0 0.4rem; padding: 0.75rem 0.9rem; border: 2px solid #b59969; border-radius: 0.9rem; background: #fcf5e4; color: var(--st-ink); text-align: start; display: grid; gap: 0.55rem; } .st-word-helper-banner { margin: 0; padding: 0.42rem 0.68rem; border-radius: 0.6rem; border: 1px solid #8eb3a0; border-inline-start: 4px solid #146153; background: #eef6f1; color: #144d41; font-size: 0.88em; font-weight: 600; line-height: 1.4; } .st-word-helper-body { display: grid; gap: 0.5rem; min-width: 0; } .st-word-helper-body:empty { display: none; } .st-word-helper-head { display: flex; flex-wrap: wrap; align-items: center; gap: 0.55rem; } .st-word-helper-word { font-family: Georgia, \"Palatino Linotype\", serif; font-size: 1.28em; font-weight: 750; color: var(--st-ink); } .st-word-helper-hear { margin: 0; min-height: 44px; min-width: 44px; } .st-word-helper-note, .st-word-fallback { margin: 0; padding: 0.4rem 0.65rem; border-radius: 0.55rem; background: #fff4d6; border: 1px solid #c99d4e; color: #543712; font-size: 0.88em; font-weight: 600; line-height: 1.4; } .st-word-help-line { flex: 1 1 auto; min-width: 0; display: flex; align-items: flex-start; gap: 0.5rem; padding: 0.48rem 0.62rem; border: 1.5px solid #a6957c; border-radius: 0.7rem; background: #fffef9; color: var(--st-ink); text-align: start; } .st-word-help-words { flex: 1 1 auto; min-width: 0; line-height: 1.85; font-size: 1.04em; overflow-wrap: anywhere; } .st-read-word-btn { display: inline-block; min-height: 36px; padding: 0.16rem 0.36rem; margin: 0.08rem 0.04rem; border: 1.5px solid transparent; border-radius: 0.42rem; background: transparent; color: var(--st-ink); font: inherit; font-weight: 600; line-height: 1.35; cursor: pointer; text-decoration: underline 1.5px #4f8572; text-underline-offset: 0.2em; transition: background-color 120ms ease, border-color 120ms ease; } .st-read-word-btn:hover { background: #ffedb9; border-color: #9c6f2c; color: #3b2408; } .st-read-word-btn:focus-visible { outline: 3px solid #0b57d0; outline-offset: 2px; } .st-read-word-btn[aria-pressed=\"true\"] { background: #146153; color: #fffdf5; border-color: #0e4a3f; text-decoration: none; } .st-reading-lines[data-st-line-focus=\"1\"] .st-reading-row { border-radius: 0.85rem; transition: background-color 150ms ease, border-color 150ms ease; } .st-reading-lines[data-st-line-focus=\"1\"] .st-reading-row:not(.st-line-spotlight) :is(.st-book-line, .st-word-help-line) { background: #f4efe0; color: #4b584d; border-color: #d6cbb2; } .st-reading-lines[data-st-line-focus=\"1\"] .st-reading-row:not(.st-line-spotlight) .st-read-word-btn:not([aria-pressed=\"true\"]):not(:hover) { color: #4b584d; } .st-reading-lines[data-st-line-focus=\"1\"] .st-reading-row:not(.st-line-spotlight) .st-line-number { background: #556b5e; color: #ffffff; } .st-reading-lines[data-st-line-focus=\"1\"] .st-reading-row.st-line-spotlight { padding: 0.28rem; background: #fff4d2; border-inline-start: 4px solid #146153; box-shadow: 0 0 0 2px #146153; } .st-reading-lines[data-st-line-focus=\"1\"] .st-reading-row.st-line-spotlight :is(.st-book-line, .st-word-help-line) { background: #fffef9; color: var(--st-ink); border-color: #146153; } .st-math-focus-halo { opacity: 0; transition: opacity 160ms ease; pointer-events: none; } .st-math-focus-halo[data-st-active=\"1\"], .st-math-scene[data-st-math-highlight=\"a\"] .st-math-focus-halo[data-st-math-group=\"a\"], .st-math-scene[data-st-math-highlight=\"b\"] .st-math-focus-halo[data-st-math-group=\"b\"], .st-math-scene[data-st-math-highlight=\"total\"] .st-math-focus-halo[data-st-math-group=\"total\"] { opacity: 1; } .st-bar-cell[data-st-bar-group] { cursor: pointer; transition: transform 120ms ease, box-shadow 140ms ease; } .st-bar-cell[data-st-bar-group]:hover, .st-bar-cell[data-st-bar-group][data-st-bar-active=\"1\"] { box-shadow: 0 0 0 2.5px #146153; z-index: 1; } .st-bar-cell[data-st-bar-group]:focus-visible { outline: 3px solid #0b57d0; outline-offset: 2px; z-index: 2; } .st-sound-udl-lines { display: grid; gap: 0.45rem; margin: 0.55rem 0; } .st-sound-udl-static { cursor: default; display: flex; align-items: flex-start; gap: 0.5rem; text-align: start; } .st-sound-udl-static:focus-visible { outline: 3px solid #0b57d0; outline-offset: 2px; } .st-print-storybook-btn { display: inline-flex; align-items: center; justify-content: center; gap: 0.35rem; min-height: 44px; min-width: 44px; padding: 0.4rem 0.82rem; background: #fffaf0; color: #213d34; border: 1.5px solid #9e7b47; font-weight: 700; } .st-print-storybook-btn:hover { background: #f7e8c4; } .st-print-storybook-btn:focus-visible { outline: 3px solid #0b57d0; outline-offset: 2px; } .st-smooth-stars-bar { display: flex; flex-wrap: wrap; align-items: center; gap: 0.42rem; margin: 0.65rem 0 0.45rem; padding: 0.6rem 0.78rem; border: 1.5px solid #cbbda2; border-radius: 0.85rem; background: #fbf4e2; color: var(--st-ink); } .st-smooth-star-btn { display: inline-flex; align-items: center; justify-content: center; gap: 0.35rem; min-height: 44px; min-width: 44px; padding: 0.36rem 0.75rem; border: 1.5px solid #a6957c; border-radius: 999px; background: #fffef9; color: var(--st-ink); font: inherit; font-size: 0.86em; font-weight: 700; cursor: pointer; transition: background-color 140ms ease, border-color 140ms ease; } .st-smooth-star-btn:hover { background: #f5ebd4; border-color: #9c6212; } .st-smooth-star-btn:focus-visible { outline: 3px solid #0b57d0; outline-offset: 2px; } .st-smooth-star-btn[data-st-star-earned=\"1\"], .st-smooth-star-btn[aria-pressed=\"true\"] { background: #ffe9a8; border-color: #9c6212; color: #3b2408; } .st-smooth-star-svg { display: block; width: 20px; height: 20px; flex: 0 0 20px; } .st-partner-timer-btn, .st-partner-timer-reset { display: inline-flex; align-items: center; justify-content: center; min-height: 44px; min-width: 44px; padding: 0.36rem 0.75rem; border: 1.5px solid #5c8a79; border-radius: 999px; background: #eef6f1; color: #124c40; font: inherit; font-size: 0.85em; font-weight: 700; cursor: pointer; } .st-partner-timer-btn:hover, .st-partner-timer-reset:hover { background: #d8eee2; border-color: #146153; } .st-partner-timer-btn:focus-visible, .st-partner-timer-reset:focus-visible { outline: 3px solid #0b57d0; outline-offset: 2px; } .st-partner-timer-btn[data-st-timer-running=\"1\"], .st-partner-timer-btn[aria-pressed=\"true\"] { background: #146153; color: #fffdf5; border-color: #0e4a3f; } .st-smooth-stars-status { margin-inline-start: auto; padding: 0.2rem 0.6rem; border-radius: 999px; background: #e6f3ec; color: #145448; font-size: 0.84em; font-weight: 700; line-height: 1.3; } .st-workshop.st-progress-dialog { width: min(56em, calc(100vw - 1rem)); text-align: start; } .st-progress-dialog .st-workshop-body { display: grid; gap: 0.75rem; } .st-progress-tabs { display: flex; flex-wrap: wrap; gap: 0.45rem; } .st-progress-tab { flex: 1 1 12rem; min-height: 44px; min-width: 44px; padding: 0.45rem 0.85rem; border: 1.5px solid #a6957c; border-radius: 0.75rem; background: #fffef9; color: var(--st-ink); font: inherit; font-weight: 700; cursor: pointer; text-align: center; } .st-progress-tab:hover { background: #f5ebd4; border-color: #146153; } .st-progress-tab:focus-visible { outline: 3px solid #0b57d0; outline-offset: 2px; } .st-progress-tab[aria-pressed=\"true\"], .st-progress-tab[aria-selected=\"true\"] { background: #146153; color: #fffdf5; border-color: #0e4a3f; box-shadow: 0 2px 0 #093f36; } .st-growth-svg { display: block; width: 100%; max-width: 30rem; height: auto; margin: 0 auto; border-radius: 0.75rem; border: 1.5px solid #cbbda2; } .st-portfolio-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 10.5rem), 1fr)); gap: 0.55rem; } .st-portfolio-stat { display: flex; flex-direction: column; gap: 0.18rem; padding: 0.65rem 0.8rem; border-radius: 0.8rem; border: 1.5px solid #cbbda2; background: #fbf4e2; color: var(--st-ink); min-width: 0; } .st-portfolio-privacy { margin: 0; padding: 0.5rem 0.78rem; border-radius: 0.7rem; border: 1px solid #8eb3a0; border-inline-start: 4px solid #146153; background: #eef6f1; color: #144d41; font-size: 0.88em; font-weight: 600; line-height: 1.42; } .st-passcode-card { display: grid; gap: 0.55rem; padding: 0.8rem 0.95rem; border-radius: 0.85rem; border: 1.5px solid #cbbda2; background: #fffef9; color: var(--st-ink); } .st-passcode-row { display: flex; flex-wrap: wrap; align-items: flex-end; gap: 0.5rem; } .st-passcode-row input { flex: 1 1 11rem; min-width: 0; min-height: 44px; padding: 0.45rem 0.65rem; border: 1.5px solid #8a7c66; border-radius: 0.55rem; background: #ffffff; color: var(--st-ink); font: inherit; } .st-passcode-row button, .st-passcode-row .st-btn { min-height: 44px; min-width: 44px; } .st-portfolio-badge-svg { display: inline-block; width: 22px; height: 22px; flex: 0 0 22px; vertical-align: middle; } .st-custom-lib-bar { margin-top: 0.65rem; padding: 0.7rem 0.8rem; border: 1.5px solid #cbbda2; border-radius: 0.75rem; background: #fffef9; color: #213d34; display: grid; gap: 0.55rem; } .st-custom-lib-head { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 0.45rem; } .st-custom-lib-head .btn { min-height: 44px; min-width: 44px; } .st-custom-lib-list { list-style: none; margin: 0; padding: 0; display: grid; gap: 0.45rem; } .st-custom-lib-item { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 0.45rem 0.65rem; padding: 0.5rem 0.65rem; border: 1px solid #d6c9ad; border-radius: 0.65rem; background: #faf6e9; color: #213d34; min-width: 0; } .st-custom-lib-actions { display: flex; flex-wrap: wrap; align-items: center; gap: 0.38rem; } .st-custom-lib-actions .btn { min-height: 44px; min-width: 44px; } .st-read-tok { border-radius: 0.18em; padding-inline: 0.06em; box-decoration-break: clone; -webkit-box-decoration-break: clone; transition: background-color 110ms ease, color 110ms ease; } .st-read-tok.st-tok-active, .st-read-tok[data-st-tok-active=\"1\"], .st-book-line[aria-pressed=\"true\"] .st-read-tok.st-tok-active, .st-book-line[aria-pressed=\"true\"] .st-read-tok[data-st-tok-active=\"1\"], .st-book-line.st-listen-current .st-read-tok.st-tok-active, .st-book-line.st-listen-current .st-read-tok[data-st-tok-active=\"1\"] { background: #ffe38a; color: #2a1d06; box-shadow: inset 0 -0.12em #9c6212; } .st-scene-preview { display: grid; gap: 0.5rem; margin: 0.5rem 0; padding: 0.7rem 0.8rem; border: 1.5px solid #cbbda2; border-radius: 0.8rem; background: #fffef9; color: #213d34; } .st-scene-preview-stage { width: 100%; max-width: 20rem; margin: 0 auto; border: 1.5px solid #9e8a6b; border-radius: 0.7rem; overflow: hidden; background: #f8f2e4; line-height: 0; } .st-scene-preview-stage svg { display: block; width: 100%; height: auto; } .st-scene-preview-bar { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 0.45rem; } .st-scene-preview-beat { display: inline-flex; align-items: center; padding: 0.18rem 0.6rem; border-radius: 999px; background: #eef6f1; border: 1px solid #8eb3a0; color: #144d41; font-size: 0.82em; font-weight: 700; } .st-scene-preview-desc { margin: 0; font-size: 0.86em; line-height: 1.4; color: #4b5a4e; } .st-scene-preview-btn { display: inline-flex; align-items: center; justify-content: center; min-height: 44px; min-width: 44px; padding: 0.38rem 0.82rem; border: 1.5px solid #4f8572; border-radius: 0.65rem; background: #e6f3ec; color: #124c40; font: inherit; font-size: 0.88em; font-weight: 700; cursor: pointer; } .st-scene-preview-btn:hover:not(:disabled) { background: #d2ebd9; border-color: #146153; } .st-scene-preview-btn:focus-visible { outline: 3px solid #0b57d0; outline-offset: 2px; } .st-scene-preview-btn[aria-pressed=\"true\"] { background: #146153; color: #fffdf5; border-color: #0e4a3f; } .st-scene-preview-btn[data-st-anim-disabled=\"1\"] { background: #ede6d6; border: 1.5px dashed #8a7c66; color: #4f3d2e; cursor: not-allowed; opacity: 1; } .st-print-sound-btn { display: inline-flex; align-items: center; justify-content: center; gap: 0.35rem; min-height: 44px; min-width: 44px; padding: 0.4rem 0.82rem; background: #fffaf0; color: #213d34; border: 1.5px solid #9e7b47; font-weight: 700; } .st-print-sound-btn:hover { background: #f7e8c4; } .st-print-sound-btn:focus-visible { outline: 3px solid #0b57d0; outline-offset: 2px; } .st-sound-swap-arrow { display: inline-block; width: 44px; height: 24px; flex: 0 0 auto; vertical-align: middle; } .st-progress-bridge { display: flex; flex-wrap: wrap; align-items: center; gap: 0.5rem; margin-top: 0.25rem; padding-top: 0.65rem; border-top: 1px solid #dacaa8; } .st-progress-bridge :is(a.st-btn, button.st-btn) { display: inline-flex; align-items: center; justify-content: center; min-height: 44px; min-width: 44px; text-decoration: none; } .st-echo-slash { display: none; user-select: none; } .st-echo-line.st-echo-grouped .st-echo-slash, .st-echo-word-line.st-echo-grouped .st-echo-slash { display: inline; font-weight: 700; margin: 0 0.28em; color: #146153; } .st-echo-word-line { display: flex; flex-wrap: wrap; align-items: center; gap: 0.34rem 0.26rem; margin: 0.5rem auto 0.65rem; padding: 0.55rem 0.72rem; border: 1.5px solid #ccb992; border-radius: 0.78rem; background: #fffaf0; color: var(--st-ink); font: 600 1.24em/1.6 var(--st-type); text-align: start; min-width: 0; max-width: 100%; } .st-echo-word-line[hidden] { display: none; } .st-echo-word-line .st-echo-part { display: inline-flex; flex-wrap: wrap; align-items: center; gap: 0.24rem; max-width: 100%; } .st-echo-word-line .st-read-word-btn { min-height: 44px; min-width: 44px; overflow-wrap: anywhere; } .st-echo-word-help-btn, .st-echo-page .st-swap-tools :is(button, .st-btn, .st-audio-btn), .st-echo-tools :is(button, .st-btn, .st-audio-btn) { min-height: max(44px, 2.7em); min-width: 44px; } .st-echo-word-tray { margin: 0.45rem auto 0.75rem; text-align: start; max-width: 100%; min-width: 0; } .st-echo-word-tray[hidden] { display: none; } .st-echo-slash-tip { margin: 0.35rem 0 0.55rem; padding: 0.42rem 0.68rem; border-radius: 0.58rem; background: #f4efda; border: 1px solid #cdb98e; color: #293a31; font-size: 0.88em; line-height: 1.45; text-align: start; } .st-echo-slash-tip[hidden] { display: none; } .st-bilingual-greet { display: block; margin: 0 0 0.72rem; padding: 0.54rem 0.84rem; border-radius: 0.74rem; background: #f6efe0; border: 1.5px solid #c9ab72; border-inline-start: 4px solid #146153; color: #1f332b; font-size: 0.94em; line-height: 1.5; text-align: start; overflow-wrap: anywhere; min-width: 0; max-width: 100%; } .st-bilingual-greet[dir=\"rtl\"] { direction: rtl; unicode-bidi: isolate; } .st-bilingual-tag { display: inline-block; padding: 0.08rem 0.5rem; margin-inline-end: 0.26rem; border-radius: 999px; background: #146153; color: #ffffff; font-size: 0.84em; font-weight: 700; letter-spacing: 0.01em; } .st-world-summary-actions { display: flex; flex-wrap: wrap; align-items: center; gap: 0.45rem; min-width: 0; } .st-world-portfolio-shortcut { display: inline-flex; align-items: center; justify-content: center; min-height: 44px; min-width: 44px; font-size: 0.86em; padding: 0.4rem 0.82rem; background: #e8f4ee; border: 1.5px solid #3c7b6b; color: #12493d; font-weight: 700; } .st-world-portfolio-shortcut:hover { background: #d3ebdf; border-color: #146153; } .st-world-portfolio-shortcut:focus-visible { outline: 3px solid #0b57d0; outline-offset: 2px; } .st-map-reading-card { display: grid; gap: 0.65rem; padding: 0.82rem 0.92rem; margin-top: 0.18rem; border: 1.5px solid #c5ae7d; border-radius: 0.92rem; background: #fffaf0; color: var(--st-ink); min-width: 0; max-width: 100%; } .st-map-reading-head { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 0.4rem 0.65rem; min-width: 0; } .st-map-reading-title { margin: 0; font-size: 0.98em; font-weight: 700; color: var(--st-ink); line-height: 1.3; } .st-map-smooth-pill { display: inline-flex; align-items: center; gap: 0.35rem; padding: 0.24rem 0.66rem; border-radius: 999px; border: 1.5px solid #bba47a; background: #f5ebd5; color: #2b382f; font-size: 0.84em; font-weight: 700; line-height: 1.3; max-width: 100%; overflow-wrap: anywhere; } .st-map-smooth-pill.has-stars { background: #fbe3a1; border-color: #a46a18; color: #3d2404; } .st-map-smooth-star-svg { width: 16px; height: 16px; flex: 0 0 auto; display: inline-block; vertical-align: middle; } .st-map-band-strip { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 0.5rem; min-width: 0; } .st-map-band-badge { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 0.35rem 0.48rem; padding: 0.48rem 0.62rem; border-radius: 0.7rem; border: 1.5px solid #cbb996; background: #fffdf8; color: var(--st-ink); min-width: 0; } .st-map-band-badge.is-complete { background: #e2f4ea; border-color: #2f7a66; color: #114338; } .st-map-band-label { font-size: 0.84em; font-weight: 700; line-height: 1.3; overflow-wrap: anywhere; min-width: 0; } .st-map-band-stars { display: inline-flex; align-items: center; gap: 0.22rem; flex: 0 0 auto; } .st-map-band-star-svg { width: 16px; height: 16px; display: block; flex: 0 0 auto; } .st-map-reading-actions { display: flex; flex-wrap: wrap; align-items: center; gap: 0.5rem; min-width: 0; } .st-map-portfolio-btn, .st-map-next-passage-btn { display: inline-flex; align-items: center; justify-content: center; min-height: 44px; min-width: 44px; font-weight: 700; } .st-map-portfolio-btn[hidden], .st-map-next-passage-btn[hidden] { display: none; } .st-map-portfolio-btn { background: #fffdf8; border: 1.5px solid #8a7352; color: #213d34; } .st-map-portfolio-btn:hover { background: #f5ebd4; border-color: #146153; } .st-map-all-read-badge { display: inline-flex; align-items: center; gap: 0.32rem; min-height: 44px; padding: 0.35rem 0.78rem; border-radius: 999px; background: #e2f4ea; border: 1.5px solid #2f7a66; color: #114338; font-size: 0.88em; font-weight: 700; } .st-book-stepper { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 0.42rem; margin: 0 auto 0.72rem; padding: 0.46rem 0.56rem; max-width: 100%; min-width: 0; border-radius: 0.86rem; background: #f8f1df; border: 1.5px solid #d2c19c; } .st-book-stepper .st-book-step-btn { display: inline-flex; align-items: center; justify-content: center; gap: 0.36rem; min-height: 44px; min-width: 44px; padding: 0.38rem 0.74rem; margin: 0; border: 1.5px solid #9f8b6b; border-radius: 999px; background: #fffdf8; color: #1f332b; font: inherit; font-size: 0.86em; font-weight: 700; line-height: 1.25; cursor: pointer; max-width: 100%; } .st-book-stepper .st-book-step-btn:hover:not(:disabled) { background: #f2e5c5; border-color: #146153; } .st-book-stepper .st-book-step-btn:focus-visible { outline: 3px solid #0b57d0; outline-offset: 2px; } .st-book-stepper .st-step-badge { display: inline-flex; align-items: center; justify-content: center; width: 1.38em; height: 1.38em; flex: 0 0 auto; border-radius: 999px; background: #ebe0c6; color: #2b382f; font-size: 0.86em; font-weight: 700; line-height: 1; } .st-book-stepper .st-step-lbl { overflow-wrap: anywhere; } .st-book-stepper .st-book-step-btn[data-st-step-done=\"1\"] { background: #e2f4ea; border-color: #2f7a66; color: #114338; } .st-book-stepper .st-book-step-btn[data-st-step-done=\"1\"] .st-step-badge { background: #146153; color: #ffffff; } .st-book-stepper .st-book-step-btn[data-st-step-current=\"1\"], .st-book-stepper .st-book-step-btn[aria-current=\"step\"] { background: #146153; border-color: #0e4a3f; color: #ffffff; } .st-book-stepper .st-book-step-btn[data-st-step-current=\"1\"] .st-step-badge, .st-book-stepper .st-book-step-btn[aria-current=\"step\"] .st-step-badge { background: #fff4d2; color: #14493d; } .st-book-stepper .st-book-step-btn[data-st-step-locked=\"1\"], .st-book-stepper .st-book-step-btn:disabled { background: #efe8d8; border: 1.5px dashed #8a7b63; color: #4a3f30; cursor: not-allowed; opacity: 1; } .st-book-stepper .st-book-step-btn[data-st-step-locked=\"1\"] .st-step-badge, .st-book-stepper .st-book-step-btn:disabled .st-step-badge { background: #dfd5be; color: #4a3f30; } .st-print-anthology-btn { display: inline-flex; align-items: center; justify-content: center; gap: 0.38rem; min-height: 44px; min-width: 44px; padding: 0.42rem 0.86rem; border: 1.5px solid #146153; border-radius: 0.72rem; background: #e8f4ee; color: #12493d; font-size: 0.88em; font-weight: 700; line-height: 1.3; cursor: pointer; max-width: 100%; } .st-print-anthology-btn[hidden] { display: none; } .st-print-anthology-btn:hover:not(:disabled) { background: #d3ebdf; border-color: #0e4a3f; } .st-print-anthology-btn:focus-visible { outline: 3px solid #0b57d0; outline-offset: 2px; } .st-books-dialog .st-smooth-stars-bar, .st-sound-reader .st-smooth-stars-bar { max-width: 44em; margin: 0.72rem auto 0.55rem; text-align: start; } .st-workshop.st-shortcuts-dialog { width: min(60em, calc(100vw - 1rem)); } .st-shortcuts-dialog .st-shortcuts-sub { margin: 0 0 0.85rem; color: var(--st-muted); font-size: 0.94em; line-height: 1.45; text-align: start; } .st-shortcuts-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 0.78rem; align-items: start; min-width: 0; max-width: 100%; } .st-shortcuts-card { display: grid; gap: 0.55rem; padding: 0.85rem 0.92rem; border: 1.5px solid #c5ae7d; border-radius: 0.92rem; background: #fffaf0; color: var(--st-ink); text-align: start; min-width: 0; } .st-shortcuts-card h3, .st-shortcuts-heading { margin: 0; padding-bottom: 0.4rem; border-bottom: 1.5px solid #dfd2b5; font-size: 1em; font-weight: 700; color: #14493d; line-height: 1.3; } .st-shortcuts-list { margin: 0; padding: 0; display: grid; gap: 0.48rem; min-width: 0; } .st-shortcuts-row { display: grid; grid-template-columns: minmax(3.6rem, auto) minmax(0, 1fr); align-items: baseline; gap: 0.45rem 0.62rem; padding-bottom: 0.36rem; border-bottom: 1px dotted #dfd2b5; min-width: 0; } .st-shortcuts-row:last-child { padding-bottom: 0; border-bottom: none; } .st-shortcuts-key-cell { margin: 0; display: flex; align-items: center; min-width: 0; } .st-shortcuts-desc { margin: 0; font-size: 0.88em; line-height: 1.4; color: #1f332b; overflow-wrap: anywhere; min-width: 0; } .st-kbd { display: inline-flex; align-items: center; justify-content: center; min-width: 2.1em; padding: 0.16rem 0.48rem; border: 1.5px solid #8a7352; border-bottom-width: 3px; border-radius: 0.42rem; background: #fffdf8; color: #14493d; font-family: ui-monospace, \"Cascadia Mono\", Consolas, monospace; font-size: 0.84em; font-weight: 700; line-height: 1.25; white-space: nowrap; box-shadow: 0 1px 0 rgba(59, 40, 27, 0.14); } .st-keys-btn { display: inline-flex; align-items: center; justify-content: center; gap: 0.36rem; min-height: 44px; min-width: 44px; padding: 0.36rem 0.72rem; font-weight: 700; } .st-keys-icon { width: 1.15em; height: 1.15em; flex: 0 0 auto; display: inline-block; vertical-align: middle; } .st-shelf-pack-row { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 0.5rem; margin: 0.5rem auto 0.72rem; max-width: 100%; min-width: 0; } .st-print-pack-btn { display: inline-flex; align-items: center; justify-content: center; gap: 0.38rem; min-height: 44px; min-width: 44px; padding: 0.42rem 0.88rem; border: 1.5px solid #146153; border-radius: 0.72rem; background: #e8f4ee; color: #12493d; font: inherit; font-size: 0.88em; font-weight: 700; line-height: 1.3; cursor: pointer; max-width: 100%; } .st-print-pack-btn[hidden] { display: none; } .st-print-pack-btn:hover:not(:disabled) { background: #d3ebdf; border-color: #0e4a3f; } .st-print-pack-btn:focus-visible { outline: 3px solid #0b57d0; outline-offset: 2px; } .st-sound-reader .st-book-stepper { max-width: 48em; margin: 0 auto 0.72rem; } @media (max-width: 53.75rem) { .st-shortcuts-grid { grid-template-columns: minmax(0, 1fr); } } @media screen { .st-page .wrap-narrow:has(.st-shell[data-st-board=\"1\"]), .st-page .maker .wrap:has(.st-shell[data-st-board=\"1\"]), .st-student main:has(.st-shell[data-st-board=\"1\"]) { max-width: 1120px; } .st-shell[data-st-board=\"1\"] { max-width: 1120px; margin-inline: auto; } .st-shell[data-st-board=\"1\"] .st-prompt { font-size: 1.18em; } .st-shell[data-st-board=\"1\"] .st-choice, .st-shell[data-st-board=\"1\"] .st-plank-tile { font-size: 1.16em; min-height: 3.35rem; } .st-shell[data-st-board=\"1\"] .st-crate-card, .st-shell[data-st-board=\"1\"] .st-masked-word { max-width: 100%; } } @media screen and (min-width: 44rem) { .st-shell[data-st-board=\"1\"] { font-size: 1.2rem; padding: clamp(1rem, 2vw, 1.65rem); } .st-shell[data-st-board=\"1\"][data-st-large-print=\"1\"] { font-size: 1.32rem; } .st-shell[data-st-board=\"1\"] .st-prompt { font-size: 1.35em; line-height: 1.42; } .st-shell[data-st-board=\"1\"] .st-choice, .st-shell[data-st-board=\"1\"] .st-plank-tile { font-size: 1.32em; min-height: 3.85rem; padding: 0.78rem 1.05rem; } .st-shell[data-st-board=\"1\"] .st-plank-slot { font-size: 1.32em; min-height: 3.6rem; padding: 0.6rem 0.95rem; } .st-shell[data-st-board=\"1\"] .st-crate-card, .st-shell[data-st-board=\"1\"] .st-masked-word { font-size: 1.65rem; padding: 0.45rem 1.15rem; } .st-shell[data-st-board=\"1\"] .st-backdrop-svg, .st-shell[data-st-board=\"1\"] .st-waypoint > .st-backdrop-svg { width: 100%; max-height: 26rem; } .st-shell[data-st-board=\"1\"] .st-meadow-anchor, .st-shell[data-st-board=\"1\"] .st-beacon-card { font-size: 1.3em; } } .st-shell[data-st-large-print=\"1\"] .st-world-card, .st-shell[data-st-large-print=\"1\"] .st-world-islands, .st-shell[data-st-large-print=\"1\"] .st-fork-grid, .st-shell[data-st-large-print=\"1\"] .st-fork-grid[data-st-fork-count=\"3\"], .st-shell[data-st-large-print=\"1\"] .st-pathway-ledger-groups, .st-shell[data-st-large-print=\"1\"] .st-traveler-grid, .st-shell[data-st-large-print=\"1\"] .st-traveler-options, .st-shell[data-st-large-print=\"1\"] .st-listen-shelf, .st-shell[data-st-large-print=\"1\"] .st-listen-shelf-read, .st-shell[data-st-large-print=\"1\"] .st-custom-question-row, .st-shell[data-st-large-print=\"1\"] .st-map-band-strip, .st-shell[data-st-text-spacing=\"1\"] .st-map-band-strip, .st-shell[data-st-large-print=\"1\"] .st-shortcuts-grid, .st-shell[data-st-text-spacing=\"1\"] .st-shortcuts-grid { grid-template-columns: minmax(0, 1fr); } .st-shell[data-st-large-print=\"1\"] .st-world-landmarks { grid-template-columns: repeat(2, minmax(0, 1fr)); } @media (max-width: 44rem) { .st-world-card, .st-world-islands, .st-pathway-ledger-groups, .st-custom-question-row, .st-map-band-strip { grid-template-columns: minmax(0, 1fr); } .st-world-summary-actions { width: 100%; } .st-world-open-btn, .st-world-launch-btn, .st-world-passport-btn, .st-world-portfolio-shortcut, .st-pathway-next-btn, .st-next-adventure-btn { width: 100%; } .st-world-landmarks { grid-template-columns: repeat(2, minmax(0, 1fr)); } .st-shell[data-st-large-print=\"1\"] .st-world-landmarks, .st-shell[data-st-text-spacing=\"1\"] .st-world-landmarks { grid-template-columns: minmax(0, 1fr); } .st-route-slot-label { flex-basis: 100%; } } @media (max-width: 36rem) { .st-fork-panel, .st-traveler-choice, .st-plank-builder, .st-listen-nav { padding: 0.6rem; } .st-listen-shelf, .st-listen-shelf-read { grid-template-columns: minmax(0, 1fr); } .st-listen-step-row .st-btn { flex: 1 1 8rem; } .st-listen-bundle-btn, .st-listen-bundle-pill, .st-books-next-btn { width: 100%; margin-inline-start: 0; } .st-custom-passage-grid { padding: 0.2rem 0.65rem 0.7rem; } .st-storyboard-beat { flex: 1 1 auto; } .st-word-helper-tray { padding: 0.6rem 0.65rem; } .st-word-help-line { padding: 0.42rem 0.5rem; gap: 0.4rem; } .st-smooth-stars-bar { padding: 0.55rem 0.6rem; } .st-smooth-stars-status { margin-inline-start: 0; flex: 1 1 100%; text-align: center; } .st-passcode-card, .st-custom-lib-bar, .st-scene-preview { padding: 0.65rem; } .st-scene-preview-btn, .st-progress-bridge :is(a.st-btn, button.st-btn), .st-map-portfolio-btn, .st-map-next-passage-btn, .st-map-all-read-badge { width: 100%; flex: 1 1 100%; justify-content: center; } .st-map-reading-card { padding: 0.65rem; } .st-echo-word-line { padding: 0.45rem 0.52rem; font-size: 1.12em; } .st-bilingual-greet { padding: 0.48rem 0.65rem; } .st-book-stepper { padding: 0.4rem; gap: 0.34rem; } .st-book-stepper .st-book-step-btn { flex: 1 1 auto; padding: 0.36rem 0.56rem; font-size: 0.82em; } .st-print-anthology-btn, .st-print-pack-btn { width: 100%; flex: 1 1 100%; justify-content: center; } .st-shortcuts-card { padding: 0.68rem 0.72rem; } .st-shortcuts-row { grid-template-columns: minmax(3.2rem, auto) minmax(0, 1fr); gap: 0.35rem 0.5rem; } .st-passcode-row button, .st-passcode-row .st-btn, .st-custom-lib-actions .btn { flex: 1 1 auto; } .st-setup-step { padding: 0.65rem 0.7rem; } .st-setup-fold > summary { padding: 0.6rem 0.7rem; } .st-setup-fold > :not(summary) { margin-inline: 0.65rem; } .st-quick-starters .btn { flex: 1 1 auto; white-space: normal; } .st-fork-grid, .st-fork-grid[data-st-fork-count=\"3\"], .st-traveler-grid, .st-traveler-options { grid-template-columns: minmax(0, 1fr); } .st-world-card { padding: 0.65rem; gap: 0.6rem; } .st-world-detail { padding: 0.7rem; } .st-pathway-ledger-body { padding: 0 0.6rem 0.65rem; } .st-pathway-ledger-go { width: 100%; margin-inline-start: 0; } .st-plank-controls .st-btn { flex: 1 1 100%; } .st-map-ribbon-action { margin-inline-start: 0; flex: 1 1 100%; display: flex; margin-top: 0.25rem; } .st-map-ribbon-btn { width: 100%; flex: 1 1 100%; } } @media (forced-colors: active) { .st-fork-panel, .st-fork-card, .st-fork-badge, .st-world-card, .st-world-mini-wrap, .st-world-svg-frame, .st-world-summary, .st-world-detail, .st-world-detail-visits, .st-world-offline-note, .st-world-landmark-btn, .st-world-island-card, .st-world-island-count, .st-world-mini-island, .st-world-progress-bar, .st-map-ribbon-btn, .st-plank-builder, .st-plank-slots, .st-plank-slot, .st-meadow-anchor, .st-beacon-card, .st-world-passport-btn, .st-world-mode-tab, .st-world-new-badge, .st-world-draft-chip, .st-world-subj-stamp, .st-pathway-ledger, .st-pathway-ledger-col, .st-pathway-ledger-item, .st-pathway-ledger-go, .st-next-adventure, .st-next-adventure-btn, .st-traveler-choice, .st-traveler-btn, .st-traveler-opt, .st-companion-biome-note, .st-keepsake-switch, .st-keepsake-opt, .st-listen-nav, .st-listen-nav-offline, .st-listen-tab, .st-listen-bundle-btn, .st-listen-shelf .st-listen-pick, .st-listen-shelf .st-listen-card, .st-books-guide, .st-books-next-btn, .st-replay-anim-btn, .st-listen-band-btn, .st-listen-bundle-pill, .st-custom-passage-fold, .st-custom-scene-pills :is(button, label), .st-storyboard-beat, .st-watch-story-btn, .st-math-scene, .st-word-help-btn, .st-focus-guide-btn, .st-word-helper-tray, .st-word-help-line, .st-print-storybook-btn, .st-smooth-stars-bar, .st-smooth-star-btn, .st-partner-timer-btn, .st-progress-tab, .st-portfolio-stat, .st-portfolio-privacy, .st-passcode-card, .st-custom-lib-bar, .st-custom-lib-item, .st-scene-preview, .st-scene-preview-btn, .st-print-sound-btn, .st-route-composer, .st-route-pill, .st-classic-mech-toggle, .st-setup-step, .st-setup-step-num, .st-setup-fold, .st-setup-guide, .st-quick-starters .btn, .st-listen-nav, .st-listen-nav-offline, .st-listen-tab, .st-listen-bundle-btn, .st-listen-shelf .st-listen-pick, .st-listen-shelf .st-listen-card, .st-books-guide, .st-books-next-btn, .st-replay-anim-btn, .st-listen-band-btn, .st-listen-bundle-pill, .st-custom-passage-fold, .st-custom-scene-pills :is(button, label), .st-storyboard-beat, .st-watch-story-btn, .st-math-scene, .st-word-help-btn, .st-focus-guide-btn, .st-word-helper-tray, .st-word-helper-banner, .st-word-helper-note, .st-word-fallback, .st-word-help-line, .st-read-word-btn, .st-print-storybook-btn, .st-smooth-stars-bar, .st-smooth-star-btn, .st-partner-timer-btn, .st-partner-timer-reset, .st-smooth-stars-status, .st-progress-tab, .st-growth-svg, .st-portfolio-stat, .st-portfolio-privacy, .st-passcode-card, .st-passcode-row input, .st-custom-lib-bar, .st-custom-lib-item, .st-scene-preview, .st-scene-preview-stage, .st-scene-preview-beat, .st-scene-preview-btn, .st-print-sound-btn, .st-echo-word-line, .st-echo-word-tray, .st-echo-slash-tip, .st-bilingual-greet, .st-world-portfolio-shortcut, .st-map-reading-card, .st-map-smooth-pill, .st-map-band-badge, .st-map-portfolio-btn, .st-map-next-passage-btn, .st-map-all-read-badge, .st-book-stepper, .st-book-stepper .st-book-step-btn, .st-print-anthology-btn, .st-shortcuts-card, .st-kbd, .st-keys-btn, .st-print-pack-btn { border-color: CanvasText; } .st-kbd { forced-color-adjust: none; background: Canvas; color: CanvasText; border: 2px solid CanvasText; } .st-book-stepper .st-book-step-btn[data-st-step-current=\"1\"], .st-book-stepper .st-book-step-btn[aria-current=\"step\"] { forced-color-adjust: none; background: Highlight; color: HighlightText; border: 2px solid Highlight; } .st-book-stepper .st-book-step-btn[data-st-step-current=\"1\"] .st-step-badge, .st-book-stepper .st-book-step-btn[aria-current=\"step\"] .st-step-badge { background: HighlightText; color: Highlight; } .st-bilingual-greet { border-inline-start-width: 4px; } .st-bilingual-tag { forced-color-adjust: none; background: Highlight; color: HighlightText; border: 1px solid Highlight; } .st-echo-line.st-echo-grouped .st-echo-slash, .st-echo-word-line.st-echo-grouped .st-echo-slash { color: CanvasText; } .st-map-band-star-svg .st-band-star-bg, .st-map-band-star-svg .st-band-star-shape { fill: Canvas; stroke: CanvasText; } .st-map-band-star-svg.is-lit .st-band-star-bg { forced-color-adjust: none; fill: Highlight; stroke: Highlight; } .st-map-band-star-svg.is-lit .st-band-star-shape { forced-color-adjust: none; fill: HighlightText; stroke: HighlightText; } .st-read-tok.st-tok-active, .st-read-tok[data-st-tok-active=\"1\"] { forced-color-adjust: none; background: Highlight; color: HighlightText; outline: 2px solid Highlight; } .st-reading-lines[data-st-line-focus=\"1\"] .st-reading-row.st-line-spotlight, .st-bar-cell[data-st-bar-group][data-st-bar-active=\"1\"], .st-bar-cell[data-st-bar-group]:hover { outline: 3px solid Highlight; outline-offset: 2px; } .st-reading-picture[data-st-anim-playing=\"1\"], .st-echo-art[data-st-anim-playing=\"1\"] .st-reading-picture, .st-listen-card[data-st-anim-playing=\"1\"] { outline: 3px solid Highlight; outline-offset: 2px; } .st-pattern-mark { outline: 1px solid CanvasText; } .st-fork-card[aria-pressed=\"true\"], .st-world-landmark-btn[aria-pressed=\"true\"], .st-world-mode-tab.is-active, .st-world-mode-tab[aria-selected=\"true\"], .st-world-subj-stamp.is-earned, .st-traveler-btn[aria-pressed=\"true\"], .st-traveler-opt[aria-pressed=\"true\"], .st-keepsake-opt[aria-pressed=\"true\"], .st-route-pill[aria-pressed=\"true\"], .st-quick-starters .btn[aria-pressed=\"true\"], .st-listen-tab[aria-pressed=\"true\"], .st-listen-bundle-btn[aria-pressed=\"true\"], .st-listen-band-btn[aria-pressed=\"true\"], .st-listen-bundle-pill[aria-pressed=\"true\"], .st-replay-anim-btn[aria-pressed=\"true\"], .st-watch-story-btn[data-st-story-playing=\"1\"], .st-watch-story-btn[aria-pressed=\"true\"], .st-storyboard-beat[aria-pressed=\"true\"], .st-storyboard-beat[data-st-beat-active=\"1\"], .st-word-help-btn[aria-pressed=\"true\"], .st-focus-guide-btn[aria-pressed=\"true\"], .st-read-word-btn[aria-pressed=\"true\"], .st-smooth-star-btn[data-st-star-earned=\"1\"], .st-smooth-star-btn[aria-pressed=\"true\"], .st-partner-timer-btn[data-st-timer-running=\"1\"], .st-partner-timer-btn[aria-pressed=\"true\"], .st-progress-tab[aria-pressed=\"true\"], .st-progress-tab[aria-selected=\"true\"], .st-scene-preview-btn[aria-pressed=\"true\"], .st-custom-scene-pills button[aria-pressed=\"true\"], .st-custom-scene-pills label:has(input:checked), .st-listen-shelf .st-listen-pick[aria-pressed=\"true\"], .st-listen-shelf .st-listen-card[aria-pressed=\"true\"] { forced-color-adjust: none; background: Highlight; color: HighlightText; border: 2px solid Highlight; } .st-listen-shelf .st-listen-pick[aria-pressed=\"true\"] :is(strong, span, .st-listen-card-sub, .st-listen-card-done), .st-listen-shelf .st-listen-card[aria-pressed=\"true\"] :is(strong, span, .st-listen-card-sub, .st-listen-card-done) { color: HighlightText; } .st-fork-card[aria-pressed=\"true\"] :is(.st-fork-card-title, .st-fork-card-title::before, .st-fork-card-desc, .st-fork-badge), .st-world-landmark-btn[aria-pressed=\"true\"] :is(.st-world-lm-slot, .st-world-lm-name, .st-world-lm-status), .st-traveler-btn[aria-pressed=\"true\"] :is(small, span), .st-traveler-opt[aria-pressed=\"true\"] :is(strong, small, span, .st-traveler-opt-label, .st-traveler-opt-detail) { color: HighlightText; } .st-world-progress-bar::-webkit-progress-value { forced-color-adjust: none; background: Highlight; } .st-world-progress-bar::-moz-progress-bar { forced-color-adjust: none; background: Highlight; } } .st-shell[data-st-dusk=\"1\"] { --st-bg: #16231f; --st-card: #1f302b; --st-ink: #eef5ef; --st-muted: #c5d8cc; --st-accent: #1b6e5e; --st-accent-ink: #ffffff; --st-warm: #e8b55d; --st-border: #7ea392; --st-line: #3a544a; --st-paper: #1a2a25; box-shadow: 0 8px 24px rgba(0, 0, 0, 0.35), 0 2px 0 #0e1815; } .st-shell[data-st-dusk=\"1\"] :is(button, input, select, summary, a, [tabindex]:not([tabindex=\"-1\"])):focus-visible, .st-shell[data-st-dusk=\"1\"] .st-btn:focus-within { outline: 3px solid #8ab4f8; outline-offset: 3px; } .st-shell[data-st-dusk=\"1\"] .st-zone:focus-visible > rect:first-child { stroke: #8ab4f8; } .st-shell[data-st-dusk=\"1\"] .st-point-word:focus-visible, .st-shell[data-st-dusk=\"1\"] .st-swap-spelling > button:focus-visible, .st-shell[data-st-dusk=\"1\"] .st-retell-pick:focus-visible, .st-shell[data-st-dusk=\"1\"] .st-clue-sentence:focus-visible { outline: 3px solid #8ab4f8; outline-offset: 2px; } .st-shell[data-st-dusk=\"1\"] .st-class-view .st-one-page .st-point-word:focus-visible { outline: 3px solid #8ab4f8; outline-offset: 2px; } .st-shell[data-st-dusk=\"1\"] .st-class-view :is(.st-book-nav, .st-workshop-head) .st-btn:focus-visible, .st-shell[data-st-dusk=\"1\"] .st-class-view :is(.st-book-nav, .st-workshop-head) .st-btn:focus-within { outline: 3px solid #ffe5a3; outline-offset: 2px; } .st-shell[data-st-dusk=\"1\"] .st-cottage-header, .st-shell[data-st-dusk=\"1\"] .st-dialog, .st-shell[data-st-dusk=\"1\"] .st-reward-box, .st-shell[data-st-dusk=\"1\"] .st-interlude, .st-shell[data-st-dusk=\"1\"] .st-journal, .st-shell[data-st-dusk=\"1\"] .st-album, .st-shell[data-st-dusk=\"1\"] .st-album-card, .st-shell[data-st-dusk=\"1\"] .st-plaque, .st-shell[data-st-dusk=\"1\"] .st-model, .st-shell[data-st-dusk=\"1\"] .st-tricky-box, .st-shell[data-st-dusk=\"1\"] .st-sound-shelf, .st-shell[data-st-dusk=\"1\"] .st-travel-fold, .st-shell[data-st-dusk=\"1\"] .st-custom-drawer, .st-shell[data-st-dusk=\"1\"] .st-wish-bar, .st-shell[data-st-dusk=\"1\"] .st-friend-card, .st-shell[data-st-dusk=\"1\"] .st-postcard-mini, .st-shell[data-st-dusk=\"1\"] .st-postcard-preview, .st-shell[data-st-dusk=\"1\"] .st-errand-summary, .st-shell[data-st-dusk=\"1\"] .st-errand-ribbon, .st-shell[data-st-dusk=\"1\"] .st-unlock-celebration, .st-shell[data-st-dusk=\"1\"] .st-read-back, .st-shell[data-st-dusk=\"1\"] .st-vocab-scaffold, .st-shell[data-st-dusk=\"1\"] .st-math-visual, .st-shell[data-st-dusk=\"1\"] .st-trail-map, .st-shell[data-st-dusk=\"1\"] .st-chapter-bar, .st-shell[data-st-dusk=\"1\"] .st-journal-list li { background: var(--st-card); color: var(--st-ink); border-color: var(--st-border); } .st-shell[data-st-dusk=\"1\"] .st-album-locked, .st-shell[data-st-dusk=\"1\"] .st-journal-search { background: #22352f; color: var(--st-ink); border-color: var(--st-border); } .st-shell[data-st-dusk=\"1\"] .st-pill, .st-shell[data-st-dusk=\"1\"] .st-album-badge, .st-shell[data-st-dusk=\"1\"] .st-word-chip, .st-shell[data-st-dusk=\"1\"] .st-mini-pill, .st-shell[data-st-dusk=\"1\"] .st-episode-pill, .st-shell[data-st-dusk=\"1\"] .st-badge-chip, .st-shell[data-st-dusk=\"1\"] .st-regular-pill, .st-shell[data-st-dusk=\"1\"] .st-pattern-pill, .st-shell[data-st-dusk=\"1\"] .st-choice-key, .st-shell[data-st-dusk=\"1\"] .st-map-step { background: #263b34; color: var(--st-ink); border-color: var(--st-border); } .st-shell[data-st-dusk=\"1\"] .st-hud-meta .st-pill:first-child, .st-shell[data-st-dusk=\"1\"] .st-badge, .st-shell[data-st-dusk=\"1\"] .st-badge-chip-earned, .st-shell[data-st-dusk=\"1\"] .st-first-try-badge, .st-shell[data-st-dusk=\"1\"] .st-firmup-badge, .st-shell[data-st-dusk=\"1\"] .st-sound-tile-diff { background: #4a3519; color: #fde6b4; border-color: #d49642; } .st-shell[data-st-dusk=\"1\"] [data-st-revisit-note=\"1\"], .st-shell[data-st-dusk=\"1\"] [data-st-graduated-words=\"1\"] { display: inline-block; padding: 0.18rem 0.55rem; border-radius: 6px; background: #215e51; color: #f2faf4; border-color: #7cc9b4; } .st-shell[data-st-dusk=\"1\"] .st-masked-word { background: #2b443c; color: #eef5ef; border-color: #7ea392; } .st-shell[data-st-dusk=\"1\"] .st-crate-card { background: #3a2d1b; color: #fdebc4; border-color: #c89a63; box-shadow: inset 0 0 0 3px #805b32, 0 2px 0 #1f170d; } .st-shell[data-st-dusk=\"1\"] .st-map-stop[data-st-map-state=\"done\"] { background: #1b4439; color: #b7eedb; border-color: #5ca893; } .st-shell[data-st-dusk=\"1\"] .st-line-current, .st-shell[data-st-dusk=\"1\"] strong.st-line-current { background: #4f3a18; color: #fdebc4; outline: 2px solid #e0a749; } .st-shell[data-st-dusk=\"1\"] .st-audio-btn.st-audio-playing, .st-shell[data-st-dusk=\"1\"] button.st-sound-tile.st-audio-playing, .st-shell[data-st-dusk=\"1\"] .st-mini-pill.st-audio-playing, .st-shell[data-st-dusk=\"1\"] .st-syl-scoop-btn.st-audio-playing { background: var(--st-accent); color: var(--st-accent-ink); border-color: #7cc9b4; } .st-shell[data-st-dusk=\"1\"] .st-audio-btn.st-build-open { background: #215e51; color: #f2faf4; border-color: #7cc9b4; } .st-shell[data-st-dusk=\"1\"] .st-syl-scoop { background: #243832; color: var(--st-ink); border-color: var(--st-border); border-bottom-color: #6ab59f; } .st-shell[data-st-dusk=\"1\"] .st-syl-scoop-btn:hover { background: #2e4840; } .st-shell[data-st-dusk=\"1\"] .st-practice-status { color: #f5d89e; } .st-shell[data-st-dusk=\"1\"] .st-build-slots, .st-shell[data-st-dusk=\"1\"] .st-built-word { background: #1d2f29; border-color: #46665a; } .st-shell[data-st-dusk=\"1\"] .st-build-key { background: #293e36; color: #eef5ef; border-color: #7ea392; box-shadow: 0 3px 0 #111c18; } .st-shell[data-st-dusk=\"1\"] .st-build-key:hover:not(:disabled) { background: #334e44; } .st-shell[data-st-dusk=\"1\"] .st-build-slot { background: #172521; color: #eef5ef; border-color: #6b8c7f; box-shadow: inset 0 3px 0 rgba(0, 0, 0, 0.35); } .st-shell[data-st-dusk=\"1\"] .st-build-slot span { color: #c7d9ce; } .st-shell[data-st-dusk=\"1\"] .st-build-slot[data-st-slot=\"next\"] { border-color: #6ab59f; box-shadow: 0 0 0 3px rgba(106, 181, 159, 0.35); } .st-shell[data-st-dusk=\"1\"] .st-build-slot[data-st-slot=\"filled\"] { background: #1f4439; border-color: #7cc9b4; color: #f2faf4; } .st-shell[data-st-dusk=\"1\"] .st-built-word .st-build-key:is(.st-lit, .st-audio-playing), .st-shell[data-st-dusk=\"1\"] .st-build-slot.st-audio-playing { background: #1f7a68; color: #ffffff; border-color: #7cc9b4; } .st-shell[data-st-dusk=\"1\"] .st-toggle-btn, .st-shell[data-st-dusk=\"1\"] .st-btn, .st-shell[data-st-dusk=\"1\"] .st-choice, .st-shell[data-st-dusk=\"1\"] .st-audio-btn, .st-shell[data-st-dusk=\"1\"] .st-blend-btn, .st-shell[data-st-dusk=\"1\"] .st-fluent-btn, .st-shell[data-st-dusk=\"1\"] .st-syllable-btn, .st-shell[data-st-dusk=\"1\"] .st-books-door, .st-shell[data-st-dusk=\"1\"] .st-sound-door, .st-shell[data-st-dusk=\"1\"] .st-listening-door, .st-shell[data-st-dusk=\"1\"] .st-model-btn, .st-shell[data-st-dusk=\"1\"] .st-sound-tile, .st-shell[data-st-dusk=\"1\"] .st-sound-box, .st-shell[data-st-dusk=\"1\"] .st-retry-pair, .st-shell[data-st-dusk=\"1\"] [data-st-phoneme-tile] { background: #243832; color: var(--st-ink); border-color: var(--st-border); } .st-shell[data-st-dusk=\"1\"] .st-toggle-btn:hover, .st-shell[data-st-dusk=\"1\"] .st-btn:hover, .st-shell[data-st-dusk=\"1\"] .st-choice:hover, .st-shell[data-st-dusk=\"1\"] .st-audio-btn:hover, .st-shell[data-st-dusk=\"1\"] .st-blend-btn:hover, .st-shell[data-st-dusk=\"1\"] .st-fluent-btn:hover { background: #2e4840; } .st-shell[data-st-dusk=\"1\"] .st-toggle-btn[aria-pressed=\"true\"], .st-shell[data-st-dusk=\"1\"] .st-btn[aria-pressed=\"true\"], .st-shell[data-st-dusk=\"1\"] .st-mini-pill[aria-pressed=\"true\"], .st-shell[data-st-dusk=\"1\"] .st-word-chip[aria-pressed=\"true\"], .st-shell[data-st-dusk=\"1\"] .st-badge-btn[aria-pressed=\"true\"] { background: #215e51; color: #f2faf4; border-color: #7cc9b4; } .st-shell[data-st-dusk=\"1\"] .st-btn-primary { background: var(--st-accent); color: var(--st-accent-ink); border-color: #48a895; box-shadow: 0 3px 0 #0d3d34; } .st-shell[data-st-dusk=\"1\"] .st-btn-primary:hover { background: #228471; } .st-shell[data-st-dusk=\"1\"] :is(.st-btn, .st-audio-btn, .st-room-tab, .st-sound-nav button):disabled { opacity: 1; background: #1a2a24; color: #a3bcb0; border-color: #4a6559; } .st-shell[data-st-dusk=\"1\"] .st-audio-note, .st-shell[data-st-dusk=\"1\"] .st-feedback, .st-shell[data-st-dusk=\"1\"] .st-bilingual-line, .st-shell[data-st-dusk=\"1\"] .st-item-note, .st-shell[data-st-dusk=\"1\"] .st-badge-note { background: #2a3e37; color: var(--st-ink); border-color: #d49642; } .st-shell[data-st-dusk=\"1\"] .st-shelf-summary { color: #9de5cf; } .st-shell[data-st-dusk=\"1\"] .st-shelf-summary:hover { background: #294039; } .st-shell[data-st-dusk=\"1\"] .st-shelf-summary span, .st-shell[data-st-dusk=\"1\"] .st-sound-caption, .st-shell[data-st-dusk=\"1\"] .st-journal-stats, .st-shell[data-st-dusk=\"1\"] .st-album-group-title, .st-shell[data-st-dusk=\"1\"] .st-wall-group-label, .st-shell[data-st-dusk=\"1\"] .st-progress-label, .st-shell[data-st-dusk=\"1\"] .st-custom-label, .st-shell[data-st-dusk=\"1\"] .hint, .st-shell[data-st-dusk=\"1\"] small { color: var(--st-muted); } .st-shell[data-st-dusk=\"1\"] .st-prompt, .st-shell[data-st-dusk=\"1\"] .st-title, .st-shell[data-st-dusk=\"1\"] .st-copy, .st-shell[data-st-dusk=\"1\"] .st-hint-line, .st-shell[data-st-dusk=\"1\"] h2, .st-shell[data-st-dusk=\"1\"] h3, .st-shell[data-st-dusk=\"1\"] strong { color: var(--st-ink); } .st-shell[data-st-dusk=\"1\"] .st-shared-sound strong { color: #182923; background: #f5cb6e; padding: 0 0.14em; border-radius: 0.2em; } .st-shell[data-st-dusk=\"1\"] .st-word-chip-btn:hover, .st-shell[data-st-dusk=\"1\"] .st-album-card-btn:hover, .st-shell[data-st-dusk=\"1\"] .st-friend-btn:hover, .st-shell[data-st-dusk=\"1\"] .st-badge-btn:hover { background: #2f4b42; color: var(--st-ink); } .st-shell[data-st-dusk=\"1\"] .st-journal-growth, .st-shell[data-st-dusk=\"1\"] .st-journal-reading, .st-shell[data-st-dusk=\"1\"] .st-visitor-keepsake { color: #9de5cf; } .st-shell[data-st-dusk=\"1\"] .st-door-count { background: #1c6354; color: #ffffff; border: 1px solid #7cc9b4; } .st-shell[data-st-dusk=\"1\"] .st-door-count[data-st-door-full=\"1\"] { background: #6b460a; color: #fff4d6; border-color: #f0c975; box-shadow: none; } body.st-page:has(.st-shell[data-st-dusk=\"1\"]) .st-export-summary { background: #173028; border-color: #6ab59f; color: #c7f3e2; } .st-shell[data-st-dusk=\"1\"] .st-mastered-box { background: #1b362e; color: var(--st-ink); border-color: #6ab59f; } .st-shell[data-st-dusk=\"1\"] .st-mastered-chip { background: #214a3e; color: #f2faf4; border-color: #7cc9b4; } .st-shell[data-st-dusk=\"1\"] .st-album-badge-placed { background: #1e4b3f; color: #9de5cf; border-color: #6ab59f; } .st-shell[data-st-dusk=\"1\"] .st-mastered-chip:hover { background: #2b5d4e; } .st-shell[data-st-dusk=\"1\"] .st-tricky-chip { background: #4a3519; color: #fde6b4; border-color: #d49642; } .st-shell[data-st-dusk=\"1\"] .st-tricky-chip:hover { background: #5e4420; color: #fff3d1; } .st-shell[data-st-dusk=\"1\"] .st-home-tricky-strip { background: #273731; border-color: #d49642; } .st-shell[data-st-dusk=\"1\"] .st-home-tricky-label { color: #fde6b4; } .st-shell[data-st-dusk=\"1\"] .st-choice { box-shadow: 0 3px 0 rgba(0, 0, 0, 0.35); } .st-shell[data-st-dusk=\"1\"] .st-svg-wrap { background: #14201c; box-shadow: inset 0 0 0 1px rgba(126, 163, 146, 0.2), 0 6px 18px rgba(0, 0, 0, 0.42); } .st-shell[data-st-dusk=\"1\"] .st-cottage-header .st-btn-row > .st-btn.st-open-books, .st-shell[data-st-dusk=\"1\"] .st-cottage-header .st-btn-row > .st-btn.st-read-errand, .st-shell[data-st-dusk=\"1\"] .st-pencil-open { background: #2f3f33; color: #fde6b4; border-color: #d49642; } .st-shell[data-st-dusk=\"1\"] .st-cottage-header .st-btn-row > .st-btn.st-open-books:hover, .st-shell[data-st-dusk=\"1\"] .st-cottage-header .st-btn-row > .st-btn.st-read-errand:hover, .st-shell[data-st-dusk=\"1\"] .st-pencil-open:hover { background: #3b5040; } .st-shell[data-st-dusk=\"1\"] .st-greet-tag { background: rgba(22, 35, 31, 0.92); color: #fde6b4; border-color: #d49642; } .st-shell[data-st-dusk=\"1\"] .st-room-tab { background: #22352f; color: var(--st-ink); border-color: var(--st-border); } .st-shell[data-st-dusk=\"1\"] .st-room-tab[aria-pressed=\"true\"] { background: var(--st-accent); color: var(--st-accent-ink); border-color: #7cc9b4; } .st-shell[data-st-dusk=\"1\"] .st-room-tab:disabled { background: #1b2b26; color: #9cb2a5; border-color: #466056; } .st-shell[data-st-dusk=\"1\"] .st-sound-search, .st-shell[data-st-dusk=\"1\"] .st-bank-select, .st-shell[data-st-dusk=\"1\"] .st-listen-choose select, .st-shell[data-st-dusk=\"1\"] .st-listen-solve input { background: #1a2b26; color: var(--st-ink); border-color: var(--st-border); } .st-shell[data-st-dusk=\"1\"] .st-sound-search::placeholder, .st-shell[data-st-dusk=\"1\"] .st-journal-search::placeholder { color: #a8bfb2; } .st-shell[data-st-dusk=\"1\"] .st-recorded-sense { background: #1e3830; color: var(--st-ink); border-inline-start-color: #6ab59f; } .st-shell[data-st-dusk=\"1\"] .st-position-tip { color: var(--st-muted); } .st-shell[data-st-dusk=\"1\"] .st-guide-panel, .st-shell[data-st-dusk=\"1\"] .st-listen-card, .st-shell[data-st-dusk=\"1\"] .st-swap-panel, .st-shell[data-st-dusk=\"1\"] .st-sequence-card, .st-shell[data-st-dusk=\"1\"] .st-evidence-page, .st-shell[data-st-dusk=\"1\"] .st-echo-tip, .st-shell[data-st-dusk=\"1\"] .st-ending-card, .st-shell[data-st-dusk=\"1\"] .st-reread-card, .st-shell[data-st-dusk=\"1\"] .st-transfer-done, .st-shell[data-st-dusk=\"1\"] .st-partner-pair, .st-shell[data-st-dusk=\"1\"] .st-rhyme-option { background: #22352f; color: var(--st-ink); border: 1px solid var(--st-border); } .st-shell[data-st-dusk=\"1\"] .st-sequence-card[data-st-picked=\"1\"] { background: #1e463a; border-color: #7cc9b4; } .st-shell[data-st-dusk=\"1\"] .st-swap-question, .st-shell[data-st-dusk=\"1\"] .st-swap-spelling, .st-shell[data-st-dusk=\"1\"] .st-swap-tiles .st-btn { color: var(--st-ink); } .st-shell[data-st-dusk=\"1\"] .st-swap-spelling > span, .st-shell[data-st-dusk=\"1\"] .st-swap-spelling > button { background: #263d36; color: var(--st-ink); border-color: var(--st-border); } .st-shell[data-st-dusk=\"1\"] .st-swap-spelling > .st-changed-sound, .st-shell[data-st-dusk=\"1\"] .st-swap-spelling > .st-pair-hidden, .st-shell[data-st-dusk=\"1\"] .st-swap-boxes > .st-place-here, .st-shell[data-st-dusk=\"1\"] .st-swap-tiles [data-st-retry], .st-shell[data-st-dusk=\"1\"] .st-reason-options [data-st-retry], .st-shell[data-st-dusk=\"1\"] .st-retell-pick[data-st-retry], .st-shell[data-st-dusk=\"1\"] .st-clue-sentence[data-st-retry] { background: #4a3519; color: #fde6b4; border-color: #d49642; } .st-shell[data-st-dusk=\"1\"] .st-swap-boxes > span { border-color: #8db3a2; } .st-shell[data-st-dusk=\"1\"] .st-swap-status, .st-shell[data-st-dusk=\"1\"] .st-recording-notice, .st-shell[data-st-dusk=\"1\"] .st-draw-prompt { color: var(--st-muted); } .st-shell[data-st-dusk=\"1\"] .st-swap-arrow { color: #fde6b4; } .st-shell[data-st-dusk=\"1\"] .st-swap-tools.st-swap-help { border-top-color: #3a544a; } .st-shell[data-st-dusk=\"1\"] .st-swap-tools.st-swap-help .st-btn { background: #243832; color: var(--st-ink); } .st-shell[data-st-dusk=\"1\"] .st-book-evidence { color: var(--st-muted); } .st-shell[data-st-dusk=\"1\"] .st-book-evidence[data-st-evidence=\"yes\"] { color: #9de5cf; } .st-shell[data-st-dusk=\"1\"] .st-book-evidence[data-st-evidence=\"retry\"] { color: #fde6b4; } .st-shell[data-st-dusk=\"1\"] .st-pencil-shelf .st-shelf-label { color: #fde6b4; } .st-shell[data-st-dusk=\"1\"] .st-transfer { background: #1d302a; color: var(--st-ink); border-color: var(--st-border); } .st-shell[data-st-dusk=\"1\"] .st-transfer summary { color: #9de5cf; } .st-shell[data-st-dusk=\"1\"] .st-check-work { border-top-color: #46665a; } .st-shell[data-st-dusk=\"1\"] .st-check-work summary { color: #fde6b4; } .st-shell[data-st-dusk=\"1\"] .st-journey-map { background: #1c2e28; border-color: var(--st-border); } .st-shell[data-st-dusk=\"1\"] .st-journey-map > svg { border-bottom-color: var(--st-border); } .st-shell[data-st-dusk=\"1\"] .st-atlas-labels li { color: var(--st-ink); } .st-shell[data-st-dusk=\"1\"] .st-atlas-labels [aria-current] { background: var(--st-accent); color: var(--st-accent-ink); } .st-shell[data-st-dusk=\"1\"] .st-progress-bar { background: #22352f; border-color: #4b6e61; } .st-shell[data-st-dusk=\"1\"] .st-progress-bar::-webkit-progress-bar { background: #22352f; } .st-shell[data-st-dusk=\"1\"] .st-progress-bar::-webkit-progress-value { background: #2f9a82; } .st-shell[data-st-dusk=\"1\"] .st-progress-bar::-moz-progress-bar { background: #2f9a82; } body.st-student[data-st-dusk=\"1\"], body.st-student:has(.st-shell[data-st-dusk=\"1\"]) { color-scheme: dark; background: #0e1815; color: #eef5ef; } body.st-student[data-st-dusk=\"1\"] h1, body.st-student:has(.st-shell[data-st-dusk=\"1\"]) h1 { color: #eef5ef; } body.st-student[data-st-dusk=\"1\"] .sub, body.st-student:has(.st-shell[data-st-dusk=\"1\"]) .sub { color: #b8cbc0; } body.st-student[data-st-dusk=\"1\"] .st-foot-row .st-btn, body.st-student:has(.st-shell[data-st-dusk=\"1\"]) .st-foot-row .st-btn { background: #20322c; color: #eef5ef; border-color: #799a8c; } body.st-student[data-st-dusk=\"1\"] .st-foot-row .st-btn:hover, body.st-student:has(.st-shell[data-st-dusk=\"1\"]) .st-foot-row .st-btn:hover { background: #2a423a; } body.st-student[data-st-dusk=\"1\"] .st-sa-keys, body.st-student:has(.st-shell[data-st-dusk=\"1\"]) .st-sa-keys { background: #1a2a25; color: #eef5ef; border-color: #4f6f62; } body.st-student[data-st-dusk=\"1\"] .st-sa-keys summary, body.st-student:has(.st-shell[data-st-dusk=\"1\"]) .st-sa-keys summary { color: #9de5cf; } body.st-student[data-st-dusk=\"1\"] .st-sa-keys summary:focus-visible, body.st-student:has(.st-shell[data-st-dusk=\"1\"]) .st-sa-keys summary:focus-visible { outline: 3px solid #8ab4f8; outline-offset: 2px; } body.st-page:has(.st-shell[data-st-dusk=\"1\"]) { color-scheme: dark; --ink: #eef5ef; --text: #e4efe8; --muted: #c5d8cc; --bg: #0e1815; --surface: #16231f; --card: #16231f; --note: #1a2d27; --soft: #1a2d27; --line: #365248; --line-strong: #6b8e80; --accent: #9de5cf; --accent-dark: #c9f5e6; --accent-soft: #1e4b3f; --on-accent: #0e1815; background: #0e1815; color: #eef5ef; } body.st-page:has(.st-shell[data-st-dusk=\"1\"]) :is(a, button, input, select, textarea, summary):focus-visible, body.st-page:has(.st-shell[data-st-dusk=\"1\"]) .st-file-label:focus-within { outline: 3px solid #8ab4f8; outline-offset: 2px; } body.st-page:has(.st-shell[data-st-dusk=\"1\"]) .top { background: #14221e; border-bottom-color: #365248; color: #eef5ef; } body.st-page:has(.st-shell[data-st-dusk=\"1\"]) :is(.brand, .top-menu > summary) { color: #eef5ef; } body.st-page:has(.st-shell[data-st-dusk=\"1\"]) .top-link { color: #9de5cf; } body.st-page:has(.st-shell[data-st-dusk=\"1\"]) .top-menu > summary { background: #1d2f29; border-color: #5b7c70; } body.st-page:has(.st-shell[data-st-dusk=\"1\"]) .top-menu > summary:hover { background: #274037; } body.st-page:has(.st-shell[data-st-dusk=\"1\"]) .top-menu nav { background: #162621; border-color: #5b7c70; color: #eef5ef; } body.st-page:has(.st-shell[data-st-dusk=\"1\"]) .top-menu-label { color: #9de5cf; } body.st-page:has(.st-shell[data-st-dusk=\"1\"]) .top-menu nav a { color: #e4efe8; } body.st-page:has(.st-shell[data-st-dusk=\"1\"]) .top-menu nav a:hover, body.st-page:has(.st-shell[data-st-dusk=\"1\"]) .top-menu nav a[aria-current=\"page\"] { background: #22443a; color: #ffffff; } body.st-page:has(.st-shell[data-st-dusk=\"1\"]) .proof, body.st-page:has(.st-shell[data-st-dusk=\"1\"]) .proof-line, body.st-page:has(.st-shell[data-st-dusk=\"1\"]) .proof-body { background: #162621; border-top-color: #365248; color: #d6e6dd; } body.st-page:has(.st-shell[data-st-dusk=\"1\"]) .proof-open { color: #9de5cf; } body.st-page:has(.st-shell[data-st-dusk=\"1\"]) .proof code, body.st-page:has(.st-shell[data-st-dusk=\"1\"]) .st-teacher-fold code { background: #233831; color: #fde6b4; } body.st-page:has(.st-shell[data-st-dusk=\"1\"]) .st-intro h1 { color: #eef5ef; } body.st-page:has(.st-shell[data-st-dusk=\"1\"]) .st-intro .lead { color: #c5d8cc; } body.st-page:has(.st-shell[data-st-dusk=\"1\"]) #st-open-setup { color: #9de5cf; } body.st-page:has(.st-shell[data-st-dusk=\"1\"]) .st-teacher-fold { background: #16231f; color: #eef5ef; border-color: #527366; } body.st-page:has(.st-shell[data-st-dusk=\"1\"]) .st-teacher-fold > summary, body.st-page:has(.st-shell[data-st-dusk=\"1\"]) .st-preview-fold > summary { color: #9de5cf; } body.st-page:has(.st-shell[data-st-dusk=\"1\"]) .st-teacher-fold :is(.st-teacher-intro, .hint, .st-teacher-keys, .st-teacher-status) { color: #c5d8cc; } body.st-page:has(.st-shell[data-st-dusk=\"1\"]) .st-teacher-fold :is(label, strong, b) { color: #eef5ef; } body.st-page:has(.st-shell[data-st-dusk=\"1\"]) :is(.st-preset-row, .st-preview-fold, .st-saved-item, .st-preview-stop) { background: #1d2e29; border-color: #4b6c60; color: #eef5ef; } body.st-page:has(.st-shell[data-st-dusk=\"1\"]) .st-preset-group + .st-preset-group, body.st-page:has(.st-shell[data-st-dusk=\"1\"]) .st-import-row { border-top-color: #355046; } body.st-page:has(.st-shell[data-st-dusk=\"1\"]) .st-finder { border-bottom-color: #355046; } body.st-page:has(.st-shell[data-st-dusk=\"1\"]) .st-teacher-fold input[type=\"file\"]::file-selector-button { background: #233730; color: #eef5ef; border: 1px solid #6f9486; border-radius: 6px; padding: 0.3rem 0.65rem; margin-inline-end: 0.55rem; font: inherit; font-weight: 600; cursor: pointer; } body.st-page:has(.st-shell[data-st-dusk=\"1\"]) .st-teacher-fold input[type=\"file\"]::file-selector-button:hover { background: #2d473e; } body.st-page:has(.st-shell[data-st-dusk=\"1\"]) :is(.st-paper-options, .st-qr-panel, .st-saved-more-panel, .st-saved-pinned, .st-teaching-plan) { background: #1a2d27; border-color: #5d8776; color: #eef5ef; } body.st-page:has(.st-shell[data-st-dusk=\"1\"]) .st-teaching-plan > div { background: #21362f; border-color: #4f7265; color: #e4efe8; } body.st-page:has(.st-shell[data-st-dusk=\"1\"]) .st-teaching-plan strong { color: #9de5cf; } body.st-page:has(.st-shell[data-st-dusk=\"1\"]) .st-preview-choices > * { background: #243932; border-color: #5d8073; color: #eef5ef; } body.st-page:has(.st-shell[data-st-dusk=\"1\"]) .st-preview-choices strong { background: #1e4b3f; border-color: #6ab59f; color: #d9f7ec; } body.st-page:has(.st-shell[data-st-dusk=\"1\"]) .st-teacher-fold :is(input:not([type=\"file\"]), select, textarea, .st-saved-search, .st-qr-url) { background: #13201c; color: #eef5ef; border-color: #6b8e80; } body.st-page:has(.st-shell[data-st-dusk=\"1\"]) .st-teacher-fold :is(input, textarea)::placeholder { color: #a3bdb0; } body.st-page:has(.st-shell[data-st-dusk=\"1\"]) .st-teacher-fold :is(.btn, .st-file-label) { background: #233730; color: #eef5ef; border-color: #6f9486; } body.st-page:has(.st-shell[data-st-dusk=\"1\"]) .st-teacher-fold :is(.btn:hover:not(:disabled), .st-file-label:hover) { background: #2d473e; } body.st-page:has(.st-shell[data-st-dusk=\"1\"]) .st-teacher-fold .btn:disabled { opacity: 1; background: #1a2a24; color: #9db6a9; border-color: #466056; } body.st-page:has(.st-shell[data-st-dusk=\"1\"]) .st-teacher-fold :is(.btn-primary, .btn[aria-pressed=\"true\"], .st-preset-group .btn[aria-pressed=\"true\"]) { background: #1b6e5e; color: #ffffff; border-color: #48a895; } body.st-page:has(.st-shell[data-st-dusk=\"1\"]) .st-teacher-fold :is(.btn-primary:hover, .btn[aria-pressed=\"true\"]:hover) { background: #228471; } body.st-page:has(.st-shell[data-st-dusk=\"1\"]) #st-reset-cottage[data-st-reset-armed=\"1\"] { background: #8c2f1b; border-color: #e08d79; color: #ffffff; } body.st-page:has(.st-shell[data-st-dusk=\"1\"]) :is(.st-saved-pin-badge, .st-saved-subj-phonics) { background: #1e4b3f; color: #9de5cf; border-color: #5ca893; } body.st-page:has(.st-shell[data-st-dusk=\"1\"]) .st-saved-subj-vocab { background: #4a3519; color: #fde6b4; border-color: #d49642; } body.st-page:has(.st-shell[data-st-dusk=\"1\"]) .st-saved-subj-math { background: #1d3c5c; color: #d6ebff; border-color: #6ba3d6; } body.st-page:has(.st-shell[data-st-dusk=\"1\"]) .foot { background: #12201c; border-top-color: #365248; color: #c2d4ca; } body.st-page:has(.st-shell[data-st-dusk=\"1\"]) .foot a { color: #9de5cf; } @media (max-width: 600px) { .st-student .st-foot-row { display: grid; grid-template-columns: minmax(0, 1fr); gap: 0.45rem; } .st-student .st-foot-row .st-btn { width: 100%; justify-content: center; text-align: center; } } .st-react-notice { margin: 0 0 0.65rem; padding: 0.45rem 0.75rem; border-radius: 8px; border: 1px solid #8ab09d; background: #edf6f1; color: #124c40; font-size: 0.85rem; font-weight: 600; } .st-react-wrap > .st-btn-row { margin-top: 0.75rem; } .st-react-wrap > .st-btn-row .st-btn { background: #fffef9; color: #213d34; } .st-react-wrap > .st-btn-row .st-btn:hover { background: #f3ecda; } .st-react-wrap > .st-btn-row .st-btn:focus-visible, .st-cottage-modal-card .st-cottage-modal-head button:focus-visible { outline: 3px solid #0b57d0; outline-offset: 2px; } .st-react-wrap:has(.st-shell[data-st-dusk=\"1\"]) { padding: 0.75rem; border-radius: 14px; background: #0e1815; color: #eef5ef; } .st-react-wrap:has(.st-shell[data-st-dusk=\"1\"]) .st-react-notice { background: #1b362e; color: #b7eedb; border-color: #5ca893; } .st-react-wrap:has(.st-shell[data-st-dusk=\"1\"]) > .st-btn-row .st-btn { background: #20322c; color: #eef5ef; border-color: #799a8c; } .st-react-wrap:has(.st-shell[data-st-dusk=\"1\"]) > .st-btn-row .st-btn:hover { background: #2a423a; } .st-react-wrap:has(.st-shell[data-st-dusk=\"1\"]) > .st-btn-row .st-btn:focus-visible, .st-react-wrap:has(.st-shell[data-st-dusk=\"1\"]) > .st-btn-row .st-btn:focus-within { outline: 3px solid #8ab4f8; outline-offset: 2px; } .st-react-wrap:has(.st-shell[data-st-dusk=\"1\"]) > [data-st-react-keys=\"1\"] { color: #b8cbc0; } .st-react-wrap:has(.st-shell[data-st-dusk=\"1\"]) > [data-st-react-keys=\"1\"] strong { color: #eef5ef; } .st-cottage-modal-card:has(.st-shell[data-st-dusk=\"1\"]) { background-color: #111c19; color: #eef5ef; border-color: #5a7a6e; } .st-cottage-modal-card:has(.st-shell[data-st-dusk=\"1\"]) .st-cottage-modal-head { border-bottom-color: #324a42; } .st-cottage-modal-card:has(.st-shell[data-st-dusk=\"1\"]) .st-cottage-modal-head button:not(:last-child), .st-cottage-modal-card:has(.st-shell[data-st-dusk=\"1\"]) .st-cottage-modal-head label { background-color: #20322c; color: #eef5ef; border-color: #799a8c; } .st-cottage-modal-card:has(.st-shell[data-st-dusk=\"1\"]) .st-cottage-modal-head button:not(:last-child):hover, .st-cottage-modal-card:has(.st-shell[data-st-dusk=\"1\"]) .st-cottage-modal-head label:hover { background-color: #2a423a; } .st-cottage-modal-card:has(.st-shell[data-st-dusk=\"1\"]) .st-cottage-modal-head button:last-child { background-color: #1f7a68; color: #ffffff; border-color: #48a895; } .st-cottage-modal-card:has(.st-shell[data-st-dusk=\"1\"]) .st-cottage-modal-head button:focus-visible, .st-cottage-modal-card:has(.st-shell[data-st-dusk=\"1\"]) .st-cottage-modal-head label:focus-within { outline: 3px solid #8ab4f8 !important; outline-offset: 2px !important; } .st-cottage-modal-card:has(.st-shell[data-st-dusk=\"1\"]) > [role=\"status\"] { background-color: #1b362e; color: #b7eedb; border-color: #5ca893; } .st-cottage-modal-card:has(.st-shell[data-st-dusk=\"1\"]) [data-st-react-keys=\"1\"] { color: #b8cbc0; } .st-cottage-modal-card:has(.st-shell[data-st-dusk=\"1\"]) [data-st-react-keys=\"1\"] strong { color: #eef5ef; } @media (forced-colors: active) { .st-react-notice, .st-cottage-modal-card { border-color: CanvasText; } } .st-shell[data-st-dusk=\"1\"] .st-book-line, .st-shell[data-st-dusk=\"1\"] .st-retell-pick, .st-shell[data-st-dusk=\"1\"] .st-clue-sentence { background: #233831; color: var(--st-ink); border-color: var(--st-border); box-shadow: 0 2px 0 rgba(0, 0, 0, 0.35); } .st-shell[data-st-dusk=\"1\"] .st-book-line:hover, .st-shell[data-st-dusk=\"1\"] .st-retell-pick:hover, .st-shell[data-st-dusk=\"1\"] .st-clue-sentence:hover { background: #2d473e; } .st-shell[data-st-dusk=\"1\"] .st-book-line[data-st-evidence=\"yes\"] { background: #1e4b3f; border-color: #7cc9b4; color: #f2faf4; } .st-shell[data-st-dusk=\"1\"] .st-book-line[data-st-evidence=\"retry\"] { background: #4a3519; border: 2px dashed #d49642; color: #fde6b4; } .st-shell[data-st-dusk=\"1\"] .st-book-line[data-st-reading] { background: #3d2e17; border-color: #e0a749; box-shadow: inset 4px 0 #f0b14b; color: #fdf4e3; } .st-shell[data-st-dusk=\"1\"] .st-story-event { background: #22352f; border-color: #6b8c7f; color: #eef5ef; box-shadow: 0 3px rgba(0, 0, 0, 0.42); } .st-shell[data-st-dusk=\"1\"] .st-story-event:hover { background: #2b443c; } .st-shell[data-st-dusk=\"1\"] .st-story-ordinal { color: #fde6b4; } .st-shell[data-st-dusk=\"1\"] .st-story-event[aria-pressed=\"true\"] { background: #1e4b3f; border-color: #7cc9b4; color: #f2faf4; box-shadow: 0 3px #102a22; } .st-shell[data-st-dusk=\"1\"] .st-story-event[aria-pressed=\"true\"] .st-story-ordinal { color: #9de5cf; } .st-shell[data-st-dusk=\"1\"] .st-story-event[data-st-try-earlier] { background: #4a3519; border: 2px dashed #d49642; color: #fde6b4; } .st-shell[data-st-dusk=\"1\"] .st-moment-state { background: #1e3730; border-color: #6ab59f; color: #eef5ef; } .st-shell[data-st-dusk=\"1\"] .st-moment-tag { color: #9de5cf; } .st-shell[data-st-dusk=\"1\"] .st-moment-transfer { background: #3b2d18; border-color: #d49642; color: #fdebc4; } .st-shell[data-st-dusk=\"1\"] .st-moment-transfer strong { color: #ffe6a8; } .st-shell[data-st-dusk=\"1\"] .st-workshop.st-reader[data-st-phase=\"one-line\"]:not(.st-class-view) .st-one-picture { background: #14201c; border-color: #4f6c61; } .st-shell[data-st-dusk=\"1\"] .st-line-practice .st-recording-notice:not(:empty) { background: #3f2f16; color: #fdebc4; border: 1px solid #d49642; } .st-shell[data-st-dusk=\"1\"] .st-question-notice { color: #fde6b4; } .st-shell[data-st-dusk=\"1\"] .st-point-word { text-decoration-color: #7cc9b4; } .st-shell[data-st-dusk=\"1\"] .st-reader .st-reader-options [data-st-practice=\"class-view\"] { background: #1c4e59; color: #fff8e3; border-color: #6ab5b8; } .st-shell[data-st-dusk=\"1\"] .st-reader .st-reader-options [data-st-practice=\"class-view\"]:hover { background: #23616f; } .st-shell[data-st-dusk=\"1\"] .st-class-view .st-one-page .st-sound-caption { color: #9de5cf; } .st-shell[data-st-dusk=\"1\"] .st-class-view .st-one-page .st-recording-notice:not(:empty) { background: #3f2f16; color: #fdebc4; border: 1px solid #d49642; } .st-shell[data-st-dusk=\"1\"] .st-class-view .st-one-page .st-question-notice { color: #fde6b4; } .st-shell[data-st-dusk=\"1\"] .st-class-view .st-one-page .st-point-word { text-decoration-color: #7cc9b4; } .st-shell[data-st-dusk=\"1\"] .st-model-arrow { stroke: #7cc9b4; } .st-shell[data-st-dusk=\"1\"] .st-mystery { background: #4a3519; color: #fde6b4; border-color: #d49642; } .st-shell[data-st-dusk=\"1\"] .st-clue-sentence[data-st-correct] .st-choice-letter { background: #146958; color: #ffffff; } .st-shell[data-st-dusk=\"1\"] .st-reader .st-point-here, .st-shell[data-st-dusk=\"1\"] .st-swap-active, .st-shell[data-st-dusk=\"1\"] .st-reread-card.st-now-reading { outline-color: #7cc9b4; } .st-shell[data-st-dusk=\"1\"] .st-sound-reader button:focus-visible { outline-color: #8ab4f8; } .st-shell[data-st-dusk=\"1\"] .st-swap-spelling > button.st-audio-playing, .st-shell[data-st-dusk=\"1\"] .st-swap-tools .st-btn.st-audio-playing, .st-shell[data-st-dusk=\"1\"] .st-swap-tools .st-audio-btn.st-audio-playing { background: var(--st-accent); color: var(--st-accent-ink); border-color: #7cc9b4; } @media (forced-colors: active) { .st-story-event, .st-moment-state, .st-moment-transfer, .st-transfer, .st-check-work, .st-mystery, .st-echo-prompt, .st-bar-cell, .st-partner-pair, .st-rhyme-option, .st-listen-progress, .st-cover-done, .st-listen-sent-btn, .st-door-count, .st-export-summary, .st-shelf-bar, .st-story-done-chip { border-color: CanvasText; } .st-verb-change, .st-verb-pair mark, .st-rhyme-ending, .st-evidence-text mark { outline: 1px solid CanvasText; } .st-story-event[aria-pressed=\"true\"] { forced-color-adjust: none; background: Highlight; color: HighlightText; border-color: Highlight; } .st-story-event[aria-pressed=\"true\"] .st-story-ordinal { color: HighlightText; } } .st-shell[data-st-dusk=\"1\"] .st-listen-room .st-book-line.st-listen-current, .st-shell[data-st-dusk=\"1\"] .st-echo-words .st-echo-prompt { background: #4a3519; color: #fde6b4; border-color: #d49642; outline-color: #e8b55d; } .st-shell[data-st-dusk=\"1\"] .st-echo-page[data-st-your-turn] .st-echo-prompt, .st-shell[data-st-dusk=\"1\"] .st-clue-sentence[data-st-correct], .st-shell[data-st-dusk=\"1\"] .st-listen-solve input:disabled { background: #1f4f42; color: #f2faf4; border-color: #7cc9b4; } .st-shell[data-st-dusk=\"1\"] .st-listen-label, .st-shell[data-st-dusk=\"1\"] .st-listen-tip, .st-shell[data-st-dusk=\"1\"] .st-bar-label, .st-shell[data-st-dusk=\"1\"] .st-order-number, .st-shell[data-st-dusk=\"1\"] .st-draw-tag, .st-shell[data-st-dusk=\"1\"] .st-sequence-note, .st-shell[data-st-dusk=\"1\"] .st-sound-notes summary, .st-shell[data-st-dusk=\"1\"] .st-shelf-progress { color: #a8e6d1; } .st-shell[data-st-dusk=\"1\"] .st-listen-progress { background: #1b3d33; color: #c7f3e2; border-color: #6ab59f; } .st-shell[data-st-dusk=\"1\"] .st-cover-done { background: #163d33; color: #d8f7ea; border-color: #7cc9b4; } .st-shell[data-st-dusk=\"1\"] .st-story-done-chip { background: #1a3b31; border-color: #6ab59f; color: #c7f3e2; } .st-shell[data-st-dusk=\"1\"] .st-shelf-bar { background: #192d27; border-color: #6ab59f; } .st-shell[data-st-dusk=\"1\"] .st-shelf-bar::-webkit-progress-bar { background: #192d27; } .st-shell[data-st-dusk=\"1\"] .st-shelf-bar::-webkit-progress-value { background: #6ab59f; } .st-shell[data-st-dusk=\"1\"] .st-shelf-bar::-moz-progress-bar { background: #6ab59f; } .st-shell[data-st-dusk=\"1\"] .st-reading-row:has(.st-listen-current) .st-listen-sent-btn, .st-shell[data-st-dusk=\"1\"] .st-reading-row:has([data-st-reading=\"1\"]) .st-listen-sent-btn { border-color: #e8b55d; box-shadow: 0 0 0 2px #78531b; } .st-shell[data-st-dusk=\"1\"] .st-listen-question, .st-shell[data-st-dusk=\"1\"] .st-listen-prompt, .st-shell[data-st-dusk=\"1\"] .st-listen-example, .st-shell[data-st-dusk=\"1\"] .st-rhyme-word { color: var(--st-ink); } .st-shell[data-st-dusk=\"1\"] .st-listen-choose .st-btn[aria-pressed=\"true\"], .st-shell[data-st-dusk=\"1\"] .st-listen-card .st-audio-btn[aria-pressed=\"true\"], .st-shell[data-st-dusk=\"1\"] .st-echo-page [aria-pressed=\"true\"], .st-shell[data-st-dusk=\"1\"] .st-partner-tabs [aria-pressed=\"true\"], .st-shell[data-st-dusk=\"1\"] .st-choose-pair [aria-pressed=\"true\"], .st-shell[data-st-dusk=\"1\"] .st-reader-options .st-btn[aria-pressed=\"true\"], .st-shell[data-st-dusk=\"1\"] .st-reader-play .st-btn[aria-pressed=\"true\"] { background: #215e51; color: #f2faf4; border-color: #7cc9b4; } .st-shell[data-st-dusk=\"1\"] .st-model-help summary { color: #9de5cf; } .st-shell[data-st-dusk=\"1\"] .st-echo-grouped .st-echo-part { text-decoration-color: #7cc9b4; } .st-shell[data-st-dusk=\"1\"] .st-echo-grouped .st-echo-part:nth-child(even) { text-decoration-color: #e8b55d; } .st-shell[data-st-dusk=\"1\"] .st-listen-retell, .st-shell[data-st-dusk=\"1\"] .st-partner-menu { border-top-color: var(--st-line); } .st-shell[data-st-dusk=\"1\"] .st-class-view .st-one-page { background: #172722; color: #eef5ef; border-top-color: #7ea392; border-bottom-color: #7ea392; } .st-shell[data-st-dusk=\"1\"] .st-class-view .st-single-sentence, .st-shell[data-st-dusk=\"1\"] .st-class-view .st-point-word:not(.st-line-spoken):not(.st-line-current):not(.st-audio-playing):not([aria-pressed=\"true\"]):not(:hover) { color: #eef5ef; } .st-shell[data-st-dusk=\"1\"] .st-bar-cell { background: #1f4d43; border-color: #6ab59f; color: #eef5ef; } .st-shell[data-st-dusk=\"1\"] .st-bar-cell:nth-child(even) { background: #224357; border-color: #79acc6; color: #eef5ef; } .st-shell[data-st-dusk=\"1\"] .st-bar-cell.st-bar-unknown { background: #4a3519; border-color: #d49642; color: #fde6b4; } .st-shell[data-st-dusk=\"1\"] .st-bar-cell.st-bar-filled { background: #5c4319; border-style: solid; border-color: #f0b14b; color: #ffeaa8; } .st-shell[data-st-dusk=\"1\"] .st-verb-pair strong { background: #1f4d43; border-color: #6ab59f; color: #eef5ef; } .st-shell[data-st-dusk=\"1\"] .st-verb-change { background: #204c6e; color: #dff1ff; } .st-shell[data-st-dusk=\"1\"] .st-verb-pair strong:first-child .st-verb-change { background: #593326; color: #ffd9c7; } .st-shell[data-st-dusk=\"1\"] .st-verb-pair mark { background: #5b4018; color: #fff2c6; } .st-shell[data-st-dusk=\"1\"] .st-verb-pair > span { color: #fde6b4; } .st-shell[data-st-dusk=\"1\"] .st-verb-pair .st-pair-hidden { background: #4a3519; color: #fde6b4; border-color: #d49642; } .st-shell[data-st-dusk=\"1\"] .st-verb-pair .st-pair-current { outline-color: #7cc9b4; } .st-shell[data-st-dusk=\"1\"] .st-verb-options .st-btn[data-st-evidence=\"retry\"], .st-shell[data-st-dusk=\"1\"] .st-rhyme-option [data-st-retry] { background: #4a3519; color: #fde6b4; border: 2px dashed #d49642; } .st-shell[data-st-dusk=\"1\"] .st-verb-open { background: #1c414d; color: #d9f2f7; border-color: #6aa9b8; } .st-shell[data-st-dusk=\"1\"] .st-verb-open:hover { background: #245260; } .st-shell[data-st-dusk=\"1\"] .st-rhyme-dot { color: #d4b27a; } .st-shell[data-st-dusk=\"1\"] .st-rhyme-clue .st-swap-active { background: #4f3a18; color: #fdebc4; outline-color: #e8b55d; } .st-shell[data-st-dusk=\"1\"] .st-rhyme-ending, .st-shell[data-st-dusk=\"1\"] .st-evidence-text mark { background: #5b4018; color: #fff2c6; } .st-shell[data-st-dusk=\"1\"] .st-unlock-banner { background: #3d2e17; border-color: #d49642; color: #fdebc4; box-shadow: 0 2px 0 rgba(0, 0, 0, 0.35); } .st-shell[data-st-dusk=\"1\"] .st-unlock-banner h3 { color: #ffe6a8; } .st-shell[data-st-dusk=\"1\"] .st-unlock-banner .st-copy { color: #f6e7c6; } .st-shell[data-st-dusk=\"1\"] .st-companion-quip, .st-shell[data-st-dusk=\"1\"] .st-clock-note { background: #3b2d18; border-color: #d49642; color: #fdebc4; } .st-shell[data-st-dusk=\"1\"] .st-visitor-tip { background: #1e3730; border-color: #6ab59f; color: #eef5ef; } .st-shell[data-st-dusk=\"1\"] .st-choice-letter { background: #4a3519; color: #fde6b4; } .st-shell[data-st-dusk=\"1\"] .st-math-visual-svg .st-mv-bg { fill: #1b2e28; stroke: #7ea392; } .st-shell[data-st-dusk=\"1\"] .st-math-visual-svg .st-mv-cell { fill: #243b34; stroke: #7ea392; } .st-shell[data-st-dusk=\"1\"] .st-math-visual-svg .st-mv-axis, .st-shell[data-st-dusk=\"1\"] .st-math-visual-svg .st-mv-split { stroke: #d7e6dc; } .st-shell[data-st-dusk=\"1\"] .st-math-visual-svg .st-mv-arrow { fill: #d7e6dc; } .st-shell[data-st-dusk=\"1\"] .st-math-visual-svg .st-mv-pill { fill: #3d2e17; stroke: #e8b55d; } .st-shell[data-st-dusk=\"1\"] .st-math-visual-svg .st-mv-txt { fill: #eef5ef; } .st-shell[data-st-dusk=\"1\"] .st-math-visual-svg .st-mv-txt-accent { fill: #fde6b4; } .st-shell[data-st-dusk=\"1\"] .st-math-visual-svg .st-mv-txt-solved { fill: #9de5cf; } .st-shell[data-st-dusk=\"1\"] .st-math-visual-svg .st-mv-arc-add { stroke: #7cd4b6; } .st-shell[data-st-dusk=\"1\"] .st-math-visual-svg .st-mv-arc-sub { stroke: #f0b164; } .st-shell[data-st-dusk=\"1\"] .st-math-visual-svg .st-mv-node-start { fill: #f0b164; stroke: #eef5ef; } .st-shell[data-st-dusk=\"1\"] .st-math-visual-svg .st-mv-node-mid { fill: #fde6b4; stroke: #1b2e28; } .st-shell[data-st-dusk=\"1\"] .st-math-visual-svg .st-mv-node-end { fill: #243b34; stroke: #eef5ef; } .st-shell[data-st-dusk=\"1\"] .st-math-visual-svg .st-mv-node-solved { fill: #7cd4b6; stroke: #eef5ef; } .st-shell[data-st-dusk=\"1\"] .st-math-visual-svg .st-mv-dot-a { fill: #f0b164; } .st-shell[data-st-dusk=\"1\"] .st-math-visual-svg .st-mv-dot-b { fill: #7cd4b6; } .st-shell[data-st-dusk=\"1\"] .st-math-visual-svg .st-mv-cross { stroke: #fde6b4; } .st-shell[data-st-dusk=\"1\"] .st-word-chip-btn.st-audio-playing { background: var(--st-accent); color: var(--st-accent-ink); border-color: #7cc9b4; } .st-shell[data-st-dusk=\"1\"] .st-companion-greet-btn { background: #233730; } .st-shell[data-st-dusk=\"1\"] .st-retry-pair span { border-color: #7cc9b4; padding: 0.18em 0.45em; } .st-shell[data-st-dusk=\"1\"] .st-retry-pair .st-retry-current { background: #ffe4a0; color: #3c2c15; border-color: #ffe4a0; } .st-shell[data-st-dusk=\"1\"] .st-choice-bridge { border-color: #c29a6b; } .st-shell[data-st-dusk=\"1\"] .st-choice-meadow { border-color: #95b876; } .st-shell[data-st-dusk=\"1\"] .st-choice-lighthouse { border-color: #7ca8cc; } .st-shell[data-st-dusk=\"1\"] .st-fork-panel { background: #1b2c26; border-color: #5a7e70; color: var(--st-ink); } .st-shell[data-st-dusk=\"1\"] .st-fork-heading, .st-shell[data-st-dusk=\"1\"] .st-fork-card-title { color: var(--st-ink); } .st-shell[data-st-dusk=\"1\"] .st-fork-hint, .st-shell[data-st-dusk=\"1\"] .st-fork-card-desc { color: var(--st-muted); } .st-shell[data-st-dusk=\"1\"] .st-fork-card { background: #243832; border-color: #6b8e80; color: var(--st-ink); box-shadow: 0 2px 0 rgba(0, 0, 0, 0.35); } .st-shell[data-st-dusk=\"1\"] .st-fork-card:hover { background: #2e4840; border-color: #7cc9b4; } .st-shell[data-st-dusk=\"1\"] .st-fork-card[aria-pressed=\"true\"] { background: #1d4b3f; border-color: #7cc9b4; box-shadow: inset 0 0 0 1px #7cc9b4, 0 2px 0 rgba(0, 0, 0, 0.4); } .st-shell[data-st-dusk=\"1\"] .st-fork-card[aria-pressed=\"true\"] .st-fork-card-title::before { color: #9de5cf; } .st-shell[data-st-dusk=\"1\"] .st-fork-badge { background: #4a3519; border-color: #d49642; color: #fde6b4; } .st-shell[data-st-dusk=\"1\"] .st-fork-card[aria-pressed=\"true\"] .st-fork-badge { background: #146153; border-color: #7cc9b4; color: #ffffff; } .st-shell[data-st-dusk=\"1\"] .st-world-card { background: #1e302a; border-color: #6b8e80; color: var(--st-ink); box-shadow: 0 2px 0 rgba(0, 0, 0, 0.35); } .st-shell[data-st-dusk=\"1\"] .st-world-mini-wrap, .st-shell[data-st-dusk=\"1\"] .st-world-svg-frame { border-color: #6b8e80; background: #152b30; } .st-shell[data-st-dusk=\"1\"] .st-world-map-svg .st-wm-water { filter: brightness(0.72) saturate(0.88); } .st-shell[data-st-dusk=\"1\"] .st-world-map-svg .st-wm-land { filter: brightness(0.86) saturate(0.9); } .st-shell[data-st-dusk=\"1\"] .st-world-card-title, .st-shell[data-st-dusk=\"1\"] .st-world-section-title, .st-shell[data-st-dusk=\"1\"] .st-world-detail-title, .st-shell[data-st-dusk=\"1\"] .st-world-detail-lore, .st-shell[data-st-dusk=\"1\"] .st-world-island-name { color: var(--st-ink); } .st-shell[data-st-dusk=\"1\"] .st-world-meter, .st-shell[data-st-dusk=\"1\"] .st-world-legend, .st-shell[data-st-dusk=\"1\"] .st-world-detail-slot, .st-shell[data-st-dusk=\"1\"] .st-world-detail-fun, .st-shell[data-st-dusk=\"1\"] .st-world-island-sub, .st-shell[data-st-dusk=\"1\"] .st-world-lm-slot { color: var(--st-muted); } .st-shell[data-st-dusk=\"1\"] .st-world-progress-bar { background: #172722; border-color: #5a7e70; } .st-shell[data-st-dusk=\"1\"] .st-world-progress-bar::-webkit-progress-bar { background: #172722; } .st-shell[data-st-dusk=\"1\"] .st-world-progress-bar::-webkit-progress-value { background: #6ab59f; } .st-shell[data-st-dusk=\"1\"] .st-world-progress-bar::-moz-progress-bar { background: #6ab59f; } .st-shell[data-st-dusk=\"1\"] .st-world-mini-island { background: #243832; border-color: #6b8e80; color: var(--st-ink); } .st-shell[data-st-dusk=\"1\"] .st-world-mini-island[data-st-island-full=\"1\"] { background: #1b4b3e; border-color: #7cc9b4; color: #d8f7ea; } .st-shell[data-st-dusk=\"1\"] .st-world-open-btn, .st-shell[data-st-dusk=\"1\"] .st-map-ribbon-btn { background: #2f3f33; color: #fde6b4; border-color: #d49642; } .st-shell[data-st-dusk=\"1\"] .st-world-open-btn:hover, .st-shell[data-st-dusk=\"1\"] .st-map-ribbon-btn:hover { background: #3b5040; } .st-shell[data-st-dusk=\"1\"] .st-world-summary, .st-shell[data-st-dusk=\"1\"] .st-world-detail { background: #1d2e28; border-color: #6b8e80; color: var(--st-ink); } .st-shell[data-st-dusk=\"1\"] .st-world-detail-actions { border-top-color: #3a544a; } .st-shell[data-st-dusk=\"1\"] .st-world-detail-route { color: #9de5cf; } .st-shell[data-st-dusk=\"1\"] .st-world-detail-visits { background: #263b34; border-color: #6b8e80; color: var(--st-muted); } .st-shell[data-st-dusk=\"1\"] .st-world-detail-visits.is-visited { background: #1b4b3e; border-color: #7cc9b4; color: #d8f7ea; } .st-shell[data-st-dusk=\"1\"] .st-world-offline-note { background: #3d2e17; border-color: #d49642; color: #fdebc4; } .st-shell[data-st-dusk=\"1\"] .st-world-landmark-btn { background: #243832; border-color: #6b8e80; color: var(--st-ink); } .st-shell[data-st-dusk=\"1\"] .st-world-landmark-btn:hover { background: #2e4840; } .st-shell[data-st-dusk=\"1\"] .st-world-landmark-btn.is-visited { background: #1c3d33; border-color: #6ab59f; } .st-shell[data-st-dusk=\"1\"] .st-world-landmark-btn.is-active-route { border-color: #e8b55d; } .st-shell[data-st-dusk=\"1\"] .st-world-landmark-btn .st-world-lm-status, .st-shell[data-st-dusk=\"1\"] .st-world-landmark-btn.is-visited .st-world-lm-status { color: #9de5cf; } .st-shell[data-st-dusk=\"1\"] .st-world-landmark-btn[aria-pressed=\"true\"] { background: #1b6e5e; color: #ffffff; border-color: #7cc9b4; } .st-shell[data-st-dusk=\"1\"] .st-world-landmark-btn[aria-pressed=\"true\"] .st-world-lm-slot { color: #d6f5e8; } .st-shell[data-st-dusk=\"1\"] .st-world-landmark-btn[aria-pressed=\"true\"] .st-world-lm-status { color: #ffe6a8; } .st-shell[data-st-dusk=\"1\"] .st-world-island-card { background: #22352f; border-color: #6b8e80; color: var(--st-ink); } .st-shell[data-st-dusk=\"1\"] .st-world-island-card.is-complete { background: #1b3b31; border-color: #7cc9b4; } .st-shell[data-st-dusk=\"1\"] .st-world-island-count { background: #4a3519; border-color: #d49642; color: #fde6b4; } .st-shell[data-st-dusk=\"1\"] .st-world-island-card.is-complete .st-world-island-count { background: #1b6e5e; border-color: #7cc9b4; color: #ffffff; } .st-shell[data-st-dusk=\"1\"] .st-world-legend-lit .st-world-legend-swatch { background: #f0b94b; border-color: #fde6b4; } .st-shell[data-st-dusk=\"1\"] .st-world-legend-active .st-world-legend-swatch { background: repeating-linear-gradient(90deg, #7cc9b4 0 5px, transparent 5px 8px); border-color: #7cc9b4; } .st-shell[data-st-dusk=\"1\"] .st-world-legend-visited .st-world-legend-swatch { background: #f2b12e; border-color: #fde6b4; } .st-shell[data-st-dusk=\"1\"] .st-plank-builder { background: #1d2e28; border-color: #8f7852; color: var(--st-ink); } .st-shell[data-st-dusk=\"1\"] .st-plank-deck-label { color: #fde6b4; } .st-shell[data-st-dusk=\"1\"] .st-plank-slots { background: #15231e; border-color: #6b8e80; box-shadow: inset 0 2px 6px rgba(0, 0, 0, 0.35); } .st-shell[data-st-dusk=\"1\"] .st-plank-empty { background: #1f312b; border-color: #8ab09d; color: #c5d8cc; } .st-shell[data-st-dusk=\"1\"] .st-plank-placed { background: #4a3519; border-color: #e8b55d; color: #fdebc4; box-shadow: 0 3px 0 #1f170d; } .st-shell[data-st-dusk=\"1\"] .st-plank-placed:hover { background: #5c4320; } .st-shell[data-st-dusk=\"1\"] .st-plank-tile:disabled, .st-shell[data-st-dusk=\"1\"] .st-plank-tile[data-st-plank-used=\"1\"] { background: #1a2a24; border-color: #4a6559; color: #a3bcb0; } .st-shell[data-st-dusk=\"1\"] .st-meadow-anchor { background: #1c362c; border-color: #7ea86e; color: #eef5ef; } .st-shell[data-st-dusk=\"1\"] .st-pattern-mark { background: #5b4018; color: #fff2c6; } .st-shell[data-st-dusk=\"1\"] .st-beacon-card { background: #1a2e42; border-color: #7ca8cc; color: #eaf4fc; box-shadow: 0 2px 0 rgba(0, 0, 0, 0.35); } .st-shell[data-st-dusk=\"1\"] .st-world-passport-btn { background: #243832; border-color: #d49642; color: #fde6b4; } .st-shell[data-st-dusk=\"1\"] .st-world-passport-btn:hover { background: #2f4840; } .st-shell[data-st-dusk=\"1\"] .st-world-mode-tab { background: #243832; border-color: #6b8e80; color: var(--st-ink); } .st-shell[data-st-dusk=\"1\"] .st-world-mode-tab:hover { background: #2e4840; } .st-shell[data-st-dusk=\"1\"] .st-world-mode-tab.is-active, .st-shell[data-st-dusk=\"1\"] .st-world-mode-tab[aria-selected=\"true\"] { background: #1b6e5e; color: #ffffff; border-color: #7cc9b4; } .st-shell[data-st-dusk=\"1\"] .st-world-plotter { background: #26232c; border-color: #d87a90; } .st-shell[data-st-dusk=\"1\"] .st-world-plotter-name { color: #ffdbe3; } .st-shell[data-st-dusk=\"1\"] .st-world-new-badge, .st-shell[data-st-dusk=\"1\"] .st-world-new-badge.is-new { background: #4a3519; border-color: #d49642; color: #fde6b4; } .st-shell[data-st-dusk=\"1\"] .st-world-new-badge.is-walked { background: #1b4b3e; border-color: #7cc9b4; color: #d8f7ea; } .st-shell[data-st-dusk=\"1\"] .st-world-draft-chip { background: #332431; border-color: #d87a90; color: #ffe0e8; } .st-shell[data-st-dusk=\"1\"] .st-world-detail-stars { color: #f7c95c; } .st-shell[data-st-dusk=\"1\"] .st-world-detail-best { color: #9de5cf; } .st-shell[data-st-dusk=\"1\"] .st-world-subj-stamp { background: #243832; border-color: #6b8e80; color: #c5d8cc; } .st-shell[data-st-dusk=\"1\"] .st-world-subj-stamp.is-earned { background: #1b6e5e; border-color: #7cc9b4; color: #ffffff; } .st-shell[data-st-dusk=\"1\"] .st-pathway-ledger { background: #1b2c26; border-color: #6b8e80; color: var(--st-ink); } .st-shell[data-st-dusk=\"1\"] .st-pathway-ledger-summary { color: #9de5cf; } .st-shell[data-st-dusk=\"1\"] .st-pathway-ledger-summary:hover { background: #243832; } .st-shell[data-st-dusk=\"1\"] .st-pathway-ledger-note { color: #9de5cf; } .st-shell[data-st-dusk=\"1\"] .st-pathway-ledger-col { background: #16241f; border-color: #46665a; } .st-shell[data-st-dusk=\"1\"] .st-pathway-ledger-heading, .st-shell[data-st-dusk=\"1\"] .st-pathway-ledger-name { color: var(--st-ink); } .st-shell[data-st-dusk=\"1\"] .st-pathway-ledger-stops { color: var(--st-muted); } .st-shell[data-st-dusk=\"1\"] .st-pathway-ledger-item { background: #22352f; border-color: #4f6f62; color: var(--st-ink); } .st-shell[data-st-dusk=\"1\"] .st-pathway-ledger-item.is-walked { background: #1b3d33; border-color: #6ab59f; } .st-shell[data-st-dusk=\"1\"] .st-pathway-ledger-mark { color: #c5d8cc; } .st-shell[data-st-dusk=\"1\"] .st-pathway-ledger-item.is-walked .st-pathway-ledger-mark { color: #9de5cf; } .st-shell[data-st-dusk=\"1\"] .st-next-adventure { background: #1a372e; border-color: #6ab59f; color: #d8f7ea; } .st-shell[data-st-dusk=\"1\"] .st-next-adventure-btn { background: #1b6e5e; border-color: #7cc9b4; color: #ffffff; } .st-shell[data-st-dusk=\"1\"] .st-next-adventure-btn:hover { background: #228471; } .st-shell[data-st-dusk=\"1\"] .st-traveler-choice { background: #1a2e28; border-color: #5c8a79; color: var(--st-ink); } .st-shell[data-st-dusk=\"1\"] .st-traveler-heading, .st-shell[data-st-dusk=\"1\"] .st-traveler-prompt { color: var(--st-ink); } .st-shell[data-st-dusk=\"1\"] .st-traveler-btn, .st-shell[data-st-dusk=\"1\"] .st-traveler-opt { background: #243832; border-color: #6b8e80; color: var(--st-ink); } .st-shell[data-st-dusk=\"1\"] .st-traveler-btn:hover, .st-shell[data-st-dusk=\"1\"] .st-traveler-opt:hover { background: #2e4840; border-color: #7cc9b4; } .st-shell[data-st-dusk=\"1\"] .st-traveler-opt-detail { color: var(--st-muted); } .st-shell[data-st-dusk=\"1\"] .st-traveler-btn[aria-pressed=\"true\"], .st-shell[data-st-dusk=\"1\"] .st-traveler-opt[aria-pressed=\"true\"] { background: #1b6e5e; color: #ffffff; border-color: #7cc9b4; } .st-shell[data-st-dusk=\"1\"] .st-traveler-btn[aria-pressed=\"true\"] small, .st-shell[data-st-dusk=\"1\"] .st-traveler-btn[aria-pressed=\"true\"] span, .st-shell[data-st-dusk=\"1\"] .st-traveler-opt[aria-pressed=\"true\"] strong, .st-shell[data-st-dusk=\"1\"] .st-traveler-opt[aria-pressed=\"true\"] small, .st-shell[data-st-dusk=\"1\"] .st-traveler-opt[aria-pressed=\"true\"] span, .st-shell[data-st-dusk=\"1\"] .st-traveler-opt[aria-pressed=\"true\"] .st-traveler-opt-detail { color: #e2f8ef; } .st-shell[data-st-dusk=\"1\"] .st-companion-biome-note { background: #1c362e; border-color: #5c8a79; border-inline-start-color: #7cc9b4; color: #e6f5ee; } .st-shell[data-st-dusk=\"1\"] .st-keepsake-switch { background: #1e302a; border-color: #8f7852; color: var(--st-ink); } .st-shell[data-st-dusk=\"1\"] .st-keepsake-opt { background: #243832; border-color: #6b8e80; color: var(--st-ink); } .st-shell[data-st-dusk=\"1\"] .st-keepsake-opt:hover { background: #2e4840; border-color: #7cc9b4; } .st-shell[data-st-dusk=\"1\"] .st-keepsake-opt[aria-pressed=\"true\"] { background: #1b6e5e; color: #ffffff; border-color: #7cc9b4; } .st-shell[data-st-dusk=\"1\"] .st-listening-sub { color: #c5d8cc; } .st-shell[data-st-dusk=\"1\"] .st-listen-nav { background: #1d2e28; border-color: #5c7f71; color: var(--st-ink); } .st-shell[data-st-dusk=\"1\"] .st-listen-guide { color: #c5d8cc; } .st-shell[data-st-dusk=\"1\"] .st-listen-tab { background: #243832; border-color: #6b8e80; color: var(--st-ink); } .st-shell[data-st-dusk=\"1\"] .st-listen-tab:hover { background: #2e4840; border-color: #7cc9b4; } .st-shell[data-st-dusk=\"1\"] .st-listen-tab[aria-pressed=\"true\"] { background: #1b6e5e; color: #ffffff; border-color: #7cc9b4; } .st-shell[data-st-dusk=\"1\"] .st-listen-shelf .st-listen-pick, .st-shell[data-st-dusk=\"1\"] .st-listen-shelf .st-listen-card { background: #243832; border-color: #6b8e80; color: var(--st-ink); box-shadow: 0 2px 0 rgba(0, 0, 0, 0.35); } .st-shell[data-st-dusk=\"1\"] .st-listen-shelf .st-listen-pick:hover, .st-shell[data-st-dusk=\"1\"] .st-listen-shelf .st-listen-card:hover { background: #2e4840; border-color: #7cc9b4; } .st-shell[data-st-dusk=\"1\"] .st-listen-shelf .st-listen-pick[data-st-done=\"1\"], .st-shell[data-st-dusk=\"1\"] .st-listen-shelf .st-listen-card[data-st-done=\"1\"] { background: #1c3d33; border-color: #6ab59f; } .st-shell[data-st-dusk=\"1\"] .st-listen-shelf .st-listen-pick[aria-pressed=\"true\"], .st-shell[data-st-dusk=\"1\"] .st-listen-shelf .st-listen-card[aria-pressed=\"true\"] { background: #1b6e5e; color: #ffffff; border-color: #7cc9b4; } .st-shell[data-st-dusk=\"1\"] .st-listen-card-sub { color: var(--st-muted); } .st-shell[data-st-dusk=\"1\"] .st-listen-card-done { color: #9de5cf; } .st-shell[data-st-dusk=\"1\"] .st-listen-shelf .st-listen-pick[aria-pressed=\"true\"] .st-listen-card-sub, .st-shell[data-st-dusk=\"1\"] .st-listen-shelf .st-listen-card[aria-pressed=\"true\"] .st-listen-card-sub { color: #e2f8ef; } .st-shell[data-st-dusk=\"1\"] .st-listen-shelf .st-listen-pick[aria-pressed=\"true\"] .st-listen-card-done, .st-shell[data-st-dusk=\"1\"] .st-listen-shelf .st-listen-card[aria-pressed=\"true\"] .st-listen-card-done { color: #ffe6a8; } .st-shell[data-st-dusk=\"1\"] .st-listen-nav-offline { background: #1a2c26; border-color: #6ab59f; } .st-shell[data-st-dusk=\"1\"] .st-listen-bundle-btn { background: #2f3f33; color: #fde6b4; border-color: #d49642; } .st-shell[data-st-dusk=\"1\"] .st-listen-bundle-btn:hover { background: #3b5040; } .st-shell[data-st-dusk=\"1\"] .st-listen-bundle-btn[aria-pressed=\"true\"] { background: #1b6e5e; color: #ffffff; border-color: #7cc9b4; } .st-shell[data-st-dusk=\"1\"] .st-books-guide { background: #1a332b; border-color: #5c8a79; color: #e2f5ec; } .st-shell[data-st-dusk=\"1\"] .st-books-next-btn { background: #1b6e5e; color: #ffffff; border-color: #7cc9b4; box-shadow: 0 3px 0 #0d3d34; } .st-shell[data-st-dusk=\"1\"] .st-books-next-btn:hover { background: #228471; } .st-shell[data-st-dusk=\"1\"] .st-reading-picture[data-st-anim-playing=\"1\"], .st-shell[data-st-dusk=\"1\"] .st-echo-art[data-st-anim-playing=\"1\"] .st-reading-picture, .st-shell[data-st-dusk=\"1\"] .st-listen-card[data-st-anim-playing=\"1\"] { box-shadow: 0 0 0 3px #7cc9b4, 0 0 0 6px #4a3519; } .st-shell[data-st-dusk=\"1\"] .st-replay-anim-btn { background: #1b3d33; color: #d8f7ea; border-color: #6ab59f; } .st-shell[data-st-dusk=\"1\"] .st-replay-anim-btn:hover:not(:disabled) { background: #235043; } .st-shell[data-st-dusk=\"1\"] .st-replay-anim-btn[aria-pressed=\"true\"] { background: #1b6e5e; color: #ffffff; border-color: #7cc9b4; } .st-shell[data-st-dusk=\"1\"] .st-replay-anim-btn[data-st-anim-disabled=\"1\"] { background: #1a2a24; border-color: #4a6559; color: #a3bcb0; } .st-shell[data-st-dusk=\"1\"] .st-listen-band-btn { background: #243832; border-color: #6b8e80; color: var(--st-ink); } .st-shell[data-st-dusk=\"1\"] .st-listen-band-btn:hover { background: #2e4840; border-color: #7cc9b4; } .st-shell[data-st-dusk=\"1\"] .st-listen-band-btn[aria-pressed=\"true\"] { background: #1b6e5e; color: #ffffff; border-color: #7cc9b4; } .st-shell[data-st-dusk=\"1\"] .st-listen-bundle-pill { background: #2f3f33; color: #fde6b4; border-color: #d49642; } .st-shell[data-st-dusk=\"1\"] .st-listen-bundle-pill:hover { background: #3b5040; } .st-shell[data-st-dusk=\"1\"] .st-listen-bundle-pill[aria-pressed=\"true\"] { background: #1b6e5e; color: #ffffff; border-color: #7cc9b4; } body.st-page:has(.st-shell[data-st-dusk=\"1\"]) .st-custom-passage-fold, .st-shell[data-st-dusk=\"1\"] .st-custom-passage-fold { background: #1d2e29; border-color: #4b6c60; color: #eef5ef; } body.st-page:has(.st-shell[data-st-dusk=\"1\"]) .st-custom-passage-fold > summary, .st-shell[data-st-dusk=\"1\"] .st-custom-passage-fold > summary { color: #9de5cf; } body.st-page:has(.st-shell[data-st-dusk=\"1\"]) .st-custom-passage-fold > summary:hover, .st-shell[data-st-dusk=\"1\"] .st-custom-passage-fold > summary:hover { background: #253b34; } body.st-page:has(.st-shell[data-st-dusk=\"1\"]) .st-custom-scene-pills :is(button, label), .st-shell[data-st-dusk=\"1\"] .st-custom-scene-pills :is(button, label) { background: #233730; color: #eef5ef; border-color: #6f9486; } body.st-page:has(.st-shell[data-st-dusk=\"1\"]) .st-custom-scene-pills :is(button, label):hover, .st-shell[data-st-dusk=\"1\"] .st-custom-scene-pills :is(button, label):hover { background: #2d473e; } body.st-page:has(.st-shell[data-st-dusk=\"1\"]) .st-custom-scene-pills button[aria-pressed=\"true\"], body.st-page:has(.st-shell[data-st-dusk=\"1\"]) .st-custom-scene-pills label:has(input:checked), .st-shell[data-st-dusk=\"1\"] .st-custom-scene-pills button[aria-pressed=\"true\"], .st-shell[data-st-dusk=\"1\"] .st-custom-scene-pills label:has(input:checked) { background: #1b6e5e; color: #ffffff; border-color: #7cc9b4; } .st-shell[data-st-dusk=\"1\"] .st-storyboard-beat { background: #243832; border-color: #6b8e80; color: var(--st-ink); } .st-shell[data-st-dusk=\"1\"] .st-storyboard-beat:hover { background: #2e4840; border-color: #7cc9b4; } .st-shell[data-st-dusk=\"1\"] .st-storyboard-num { background: #3b2d18; color: #fde6b4; } .st-shell[data-st-dusk=\"1\"] .st-storyboard-beat[aria-pressed=\"true\"], .st-shell[data-st-dusk=\"1\"] .st-storyboard-beat[data-st-beat-active=\"1\"] { background: #1b6e5e; color: #ffffff; border-color: #7cc9b4; } .st-shell[data-st-dusk=\"1\"] .st-storyboard-beat[aria-pressed=\"true\"] .st-storyboard-num, .st-shell[data-st-dusk=\"1\"] .st-storyboard-beat[data-st-beat-active=\"1\"] .st-storyboard-num { background: #ffe49c; color: #2b1a0c; } .st-shell[data-st-dusk=\"1\"] .st-watch-story-btn { background: #2f3f33; color: #fde6b4; border-color: #d49642; } .st-shell[data-st-dusk=\"1\"] .st-watch-story-btn:hover:not(:disabled) { background: #3b5040; } .st-shell[data-st-dusk=\"1\"] .st-watch-story-btn[data-st-story-playing=\"1\"], .st-shell[data-st-dusk=\"1\"] .st-watch-story-btn[aria-pressed=\"true\"] { background: #1b6e5e; color: #ffffff; border-color: #7cc9b4; } .st-shell[data-st-dusk=\"1\"] .st-watch-story-btn[data-st-anim-disabled=\"1\"] { background: #1a2a24; border-color: #4a6559; color: #a3bcb0; } .st-shell[data-st-dusk=\"1\"] .st-math-scene { border-color: #6b8e80; background: #172722; } .st-shell[data-st-dusk=\"1\"] .st-math-scene[data-st-math-solved=\"1\"] { border-color: #7cc9b4; box-shadow: 0 0 0 2px #4a3519; } .st-shell[data-st-dusk=\"1\"] .st-word-help-btn[aria-pressed=\"true\"], .st-shell[data-st-dusk=\"1\"] .st-focus-guide-btn[aria-pressed=\"true\"] { background: #1b6e5e; color: #ffffff; border-color: #7cc9b4; } .st-shell[data-st-dusk=\"1\"] .st-word-helper-tray { background: #1d2e28; border-color: #6b8e80; color: var(--st-ink); } .st-shell[data-st-dusk=\"1\"] .st-word-helper-banner { background: #173028; border-color: #5c8a79; border-inline-start-color: #7cc9b4; color: #d8f7ea; } .st-shell[data-st-dusk=\"1\"] .st-word-helper-word { color: var(--st-ink); } .st-shell[data-st-dusk=\"1\"] .st-word-helper-note, .st-shell[data-st-dusk=\"1\"] .st-word-fallback { background: #3d2e17; border-color: #d49642; color: #fdebc4; } .st-shell[data-st-dusk=\"1\"] .st-word-help-line { background: #22352f; border-color: #6b8e80; color: var(--st-ink); } .st-shell[data-st-dusk=\"1\"] .st-read-word-btn { color: var(--st-ink); text-decoration-color: #7cc9b4; } .st-shell[data-st-dusk=\"1\"] .st-read-word-btn:hover { background: #4a3519; border-color: #d49642; color: #fde6b4; } .st-shell[data-st-dusk=\"1\"] .st-read-word-btn[aria-pressed=\"true\"] { background: #1b6e5e; color: #ffffff; border-color: #7cc9b4; } .st-shell[data-st-dusk=\"1\"] .st-reading-lines[data-st-line-focus=\"1\"] .st-reading-row:not(.st-line-spotlight) :is(.st-book-line, .st-word-help-line) { background: #182420; color: #a9c1b5; border-color: #364d44; } .st-shell[data-st-dusk=\"1\"] .st-reading-lines[data-st-line-focus=\"1\"] .st-reading-row:not(.st-line-spotlight) .st-read-word-btn:not([aria-pressed=\"true\"]):not(:hover) { color: #a9c1b5; } .st-shell[data-st-dusk=\"1\"] .st-reading-lines[data-st-line-focus=\"1\"] .st-reading-row:not(.st-line-spotlight) .st-line-number { background: #32544a; color: #eaf5ef; } .st-shell[data-st-dusk=\"1\"] .st-reading-lines[data-st-line-focus=\"1\"] .st-reading-row.st-line-spotlight { background: #223c34; border-inline-start: 4px solid #7cc9b4; box-shadow: 0 0 0 2px #7cc9b4; } .st-shell[data-st-dusk=\"1\"] .st-reading-lines[data-st-line-focus=\"1\"] .st-reading-row.st-line-spotlight :is(.st-book-line, .st-word-help-line) { background: #243c34; color: #eef5ef; border-color: #7cc9b4; } .st-shell[data-st-dusk=\"1\"] .st-bar-cell[data-st-bar-group]:hover, .st-shell[data-st-dusk=\"1\"] .st-bar-cell[data-st-bar-group][data-st-bar-active=\"1\"] { box-shadow: 0 0 0 2.5px #7cc9b4; } .st-shell[data-st-dusk=\"1\"] .st-print-storybook-btn { background: #243832; color: #fde6b4; border-color: #d49642; } .st-shell[data-st-dusk=\"1\"] .st-print-storybook-btn:hover { background: #2f4840; } .st-shell[data-st-dusk=\"1\"] .st-smooth-stars-bar { background: #1d2e28; border-color: #6b8e80; color: var(--st-ink); } .st-shell[data-st-dusk=\"1\"] .st-smooth-star-btn { background: #243832; border-color: #6b8e80; color: var(--st-ink); } .st-shell[data-st-dusk=\"1\"] .st-smooth-star-btn:hover { background: #2e4840; border-color: #e8b55d; } .st-shell[data-st-dusk=\"1\"] .st-smooth-star-btn[data-st-star-earned=\"1\"], .st-shell[data-st-dusk=\"1\"] .st-smooth-star-btn[aria-pressed=\"true\"] { background: #f2c96b; border-color: #fff0b8; color: #261705; } .st-shell[data-st-dusk=\"1\"] .st-partner-timer-btn, .st-shell[data-st-dusk=\"1\"] .st-partner-timer-reset { background: #1b3d33; border-color: #6ab59f; color: #d8f7ea; } .st-shell[data-st-dusk=\"1\"] .st-partner-timer-btn:hover, .st-shell[data-st-dusk=\"1\"] .st-partner-timer-reset:hover { background: #235043; } .st-shell[data-st-dusk=\"1\"] .st-partner-timer-btn[data-st-timer-running=\"1\"], .st-shell[data-st-dusk=\"1\"] .st-partner-timer-btn[aria-pressed=\"true\"] { background: #1b6e5e; color: #ffffff; border-color: #7cc9b4; } .st-shell[data-st-dusk=\"1\"] .st-smooth-stars-status { background: #1b3d33; color: #d8f7ea; } .st-shell[data-st-dusk=\"1\"] .st-progress-tab { background: #243832; border-color: #6b8e80; color: var(--st-ink); } .st-shell[data-st-dusk=\"1\"] .st-progress-tab:hover { background: #2e4840; } .st-shell[data-st-dusk=\"1\"] .st-progress-tab[aria-pressed=\"true\"], .st-shell[data-st-dusk=\"1\"] .st-progress-tab[aria-selected=\"true\"] { background: #1b6e5e; color: #ffffff; border-color: #7cc9b4; } .st-shell[data-st-dusk=\"1\"] .st-growth-svg { border-color: #6b8e80; } .st-shell[data-st-dusk=\"1\"] .st-portfolio-stat { background: #1d2e28; border-color: #6b8e80; color: var(--st-ink); } .st-shell[data-st-dusk=\"1\"] .st-portfolio-privacy { background: #173028; border-color: #5c8a79; border-inline-start-color: #7cc9b4; color: #d8f7ea; } .st-shell[data-st-dusk=\"1\"] .st-passcode-card { background: #1c2d27; border-color: #6b8e80; color: var(--st-ink); } .st-shell[data-st-dusk=\"1\"] .st-passcode-row input { background: #13201c; color: #eef5ef; border-color: #6b8e80; } body.st-page:has(.st-shell[data-st-dusk=\"1\"]) .st-custom-lib-bar, .st-shell[data-st-dusk=\"1\"] .st-custom-lib-bar { background: #1a2b25; border-color: #4b6c60; color: #eef5ef; } body.st-page:has(.st-shell[data-st-dusk=\"1\"]) .st-custom-lib-item, .st-shell[data-st-dusk=\"1\"] .st-custom-lib-item { background: #22352f; border-color: #4f6f62; color: #eef5ef; } .st-shell[data-st-dusk=\"1\"] .st-read-tok.st-tok-active, .st-shell[data-st-dusk=\"1\"] .st-read-tok[data-st-tok-active=\"1\"], .st-shell[data-st-dusk=\"1\"] .st-book-line[aria-pressed=\"true\"] .st-read-tok.st-tok-active, .st-shell[data-st-dusk=\"1\"] .st-book-line[aria-pressed=\"true\"] .st-read-tok[data-st-tok-active=\"1\"], .st-shell[data-st-dusk=\"1\"] .st-book-line.st-listen-current .st-read-tok.st-tok-active, .st-shell[data-st-dusk=\"1\"] .st-book-line.st-listen-current .st-read-tok[data-st-tok-active=\"1\"] { background: #f2c96b; color: #201404; box-shadow: inset 0 -0.12em #7c4b14; } body.st-page:has(.st-shell[data-st-dusk=\"1\"]) .st-scene-preview, .st-shell[data-st-dusk=\"1\"] .st-scene-preview { background: #1a2b25; border-color: #4b6c60; color: #eef5ef; } body.st-page:has(.st-shell[data-st-dusk=\"1\"]) .st-scene-preview-stage, .st-shell[data-st-dusk=\"1\"] .st-scene-preview-stage { border-color: #6b8e80; background: #14201c; } body.st-page:has(.st-shell[data-st-dusk=\"1\"]) .st-scene-preview-beat, .st-shell[data-st-dusk=\"1\"] .st-scene-preview-beat { background: #173028; border-color: #5c8a79; color: #d8f7ea; } body.st-page:has(.st-shell[data-st-dusk=\"1\"]) .st-scene-preview-desc, .st-shell[data-st-dusk=\"1\"] .st-scene-preview-desc { color: #c5d8cc; } body.st-page:has(.st-shell[data-st-dusk=\"1\"]) .st-scene-preview-btn, .st-shell[data-st-dusk=\"1\"] .st-scene-preview-btn { background: #1b3d33; color: #d8f7ea; border-color: #6ab59f; } body.st-page:has(.st-shell[data-st-dusk=\"1\"]) .st-scene-preview-btn:hover:not(:disabled), .st-shell[data-st-dusk=\"1\"] .st-scene-preview-btn:hover:not(:disabled) { background: #235043; } body.st-page:has(.st-shell[data-st-dusk=\"1\"]) .st-scene-preview-btn[aria-pressed=\"true\"], .st-shell[data-st-dusk=\"1\"] .st-scene-preview-btn[aria-pressed=\"true\"] { background: #1b6e5e; color: #ffffff; border-color: #7cc9b4; } body.st-page:has(.st-shell[data-st-dusk=\"1\"]) .st-scene-preview-btn[data-st-anim-disabled=\"1\"], .st-shell[data-st-dusk=\"1\"] .st-scene-preview-btn[data-st-anim-disabled=\"1\"] { background: #1a2a24; border-color: #4a6559; color: #a3bcb0; } .st-shell[data-st-dusk=\"1\"] .st-print-sound-btn { background: #243832; color: #fde6b4; border-color: #d49642; } .st-shell[data-st-dusk=\"1\"] .st-print-sound-btn:hover { background: #2f4840; } .st-shell[data-st-dusk=\"1\"] .st-progress-bridge { border-top-color: #3a544a; } .st-shell[data-st-dusk=\"1\"] .st-echo-line.st-echo-grouped .st-echo-slash, .st-shell[data-st-dusk=\"1\"] .st-echo-word-line.st-echo-grouped .st-echo-slash { color: #8fe0c6; } .st-shell[data-st-dusk=\"1\"] .st-echo-word-line { background: #1b2d27; border-color: #4b6c60; color: #eef5ef; } .st-shell[data-st-dusk=\"1\"] .st-echo-slash-tip { background: #1a2d27; border-color: #4b6c60; color: #d6e8de; } .st-shell[data-st-dusk=\"1\"] .st-bilingual-greet { background: #192d26; border-color: #4f796a; border-inline-start-color: #7cc9b4; color: #eef5ef; } .st-shell[data-st-dusk=\"1\"] .st-bilingual-tag { background: #7cc9b4; color: #0f211c; } .st-shell[data-st-dusk=\"1\"] .st-world-portfolio-shortcut { background: #1b3d33; border-color: #6ab59f; color: #d8f7ea; } .st-shell[data-st-dusk=\"1\"] .st-world-portfolio-shortcut:hover { background: #235043; } .st-shell[data-st-dusk=\"1\"] .st-map-reading-card { background: #1c2f29; border-color: #4d7063; color: #eef5ef; } .st-shell[data-st-dusk=\"1\"] .st-map-reading-title { color: #eef5ef; } .st-shell[data-st-dusk=\"1\"] .st-map-smooth-pill { background: #22352f; border-color: #5b7c70; color: #dcece3; } .st-shell[data-st-dusk=\"1\"] .st-map-smooth-pill.has-stars { background: #f2c96b; border-color: #c78b24; color: #241504; } .st-shell[data-st-dusk=\"1\"] .st-map-band-badge { background: #233730; border-color: #527367; color: #eef5ef; } .st-shell[data-st-dusk=\"1\"] .st-map-band-badge.is-complete { background: #173c32; border-color: #6ec4ab; color: #defaf0; } .st-shell[data-st-dusk=\"1\"] .st-map-band-star-svg:not(.is-lit) .st-band-star-bg { fill: #2c433b; stroke: #7fa294; } .st-shell[data-st-dusk=\"1\"] .st-map-band-star-svg:not(.is-lit) .st-band-star-shape { fill: #3f5b51; stroke: #8fb3a4; } .st-shell[data-st-dusk=\"1\"] .st-map-band-star-svg.is-lit .st-band-star-bg { fill: #f2c96b; stroke: #fff4cf; } .st-shell[data-st-dusk=\"1\"] .st-map-band-star-svg.is-lit .st-band-star-shape { fill: #fff9dc; stroke: #6e4212; } .st-shell[data-st-dusk=\"1\"] .st-map-portfolio-btn { background: #233831; border-color: #6b9183; color: #eef5ef; } .st-shell[data-st-dusk=\"1\"] .st-map-portfolio-btn:hover { background: #2d473e; } .st-shell[data-st-dusk=\"1\"] .st-map-all-read-badge { background: #173c32; border-color: #6ec4ab; color: #defaf0; } .st-shell[data-st-dusk=\"1\"] .st-book-stepper { background: #1a2c26; border-color: #48695d; } .st-shell[data-st-dusk=\"1\"] .st-book-stepper .st-book-step-btn { background: #233730; border-color: #6b9183; color: #eef5ef; } .st-shell[data-st-dusk=\"1\"] .st-book-stepper .st-book-step-btn:hover:not(:disabled) { background: #2d473e; border-color: #8fe0c6; } .st-shell[data-st-dusk=\"1\"] .st-book-stepper .st-step-badge { background: #304b42; color: #eef5ef; } .st-shell[data-st-dusk=\"1\"] .st-book-stepper .st-book-step-btn[data-st-step-done=\"1\"] { background: #173c32; border-color: #6ec4ab; color: #defaf0; } .st-shell[data-st-dusk=\"1\"] .st-book-stepper .st-book-step-btn[data-st-step-done=\"1\"] .st-step-badge { background: #7cc9b4; color: #0f211c; } .st-shell[data-st-dusk=\"1\"] .st-book-stepper .st-book-step-btn[data-st-step-current=\"1\"], .st-shell[data-st-dusk=\"1\"] .st-book-stepper .st-book-step-btn[aria-current=\"step\"] { background: #1b6e5e; border-color: #8fe0c6; color: #ffffff; } .st-shell[data-st-dusk=\"1\"] .st-book-stepper .st-book-step-btn[data-st-step-current=\"1\"] .st-step-badge, .st-shell[data-st-dusk=\"1\"] .st-book-stepper .st-book-step-btn[aria-current=\"step\"] .st-step-badge { background: #f2c96b; color: #201404; } .st-shell[data-st-dusk=\"1\"] .st-book-stepper .st-book-step-btn[data-st-step-locked=\"1\"], .st-shell[data-st-dusk=\"1\"] .st-book-stepper .st-book-step-btn:disabled { background: #1b2a24; border: 1.5px dashed #5c7a6e; color: #bdd1c6; opacity: 1; } .st-shell[data-st-dusk=\"1\"] .st-book-stepper .st-book-step-btn[data-st-step-locked=\"1\"] .st-step-badge, .st-shell[data-st-dusk=\"1\"] .st-book-stepper .st-book-step-btn:disabled .st-step-badge { background: #253831; color: #bdd1c6; } body.st-page:has(.st-shell[data-st-dusk=\"1\"]) .st-print-anthology-btn, .st-shell[data-st-dusk=\"1\"] .st-print-anthology-btn { background: #1b3d33; border-color: #7cc9b4; color: #defaf0; } body.st-page:has(.st-shell[data-st-dusk=\"1\"]) .st-print-anthology-btn:hover:not(:disabled), .st-shell[data-st-dusk=\"1\"] .st-print-anthology-btn:hover:not(:disabled) { background: #235043; border-color: #9de5cf; } .st-shell[data-st-dusk=\"1\"] .st-shortcuts-dialog .st-shortcuts-sub { color: #c5d8cc; } .st-shell[data-st-dusk=\"1\"] .st-shortcuts-card { background: #1c2f29; border-color: #4d7063; color: #eef5ef; } .st-shell[data-st-dusk=\"1\"] .st-shortcuts-card h3, .st-shell[data-st-dusk=\"1\"] .st-shortcuts-heading { color: #9de5cf; border-bottom-color: #3d5c50; } .st-shell[data-st-dusk=\"1\"] .st-shortcuts-row { border-bottom-color: #365046; } .st-shell[data-st-dusk=\"1\"] .st-shortcuts-desc { color: #eef5ef; } .st-shell[data-st-dusk=\"1\"] .st-kbd { background: #14221d; border-color: #7cc9b4; color: #fde6b4; box-shadow: 0 1px 0 rgba(0, 0, 0, 0.35); } .st-shell[data-st-dusk=\"1\"] .st-print-pack-btn { background: #1b3d33; border-color: #7cc9b4; color: #defaf0; } .st-shell[data-st-dusk=\"1\"] .st-print-pack-btn:hover:not(:disabled) { background: #235043; border-color: #9de5cf; } body.st-page:has(.st-shell[data-st-dusk=\"1\"]) .st-route-composer { background: #1d2e29; border-color: #4b6c60; color: #eef5ef; } body.st-page:has(.st-shell[data-st-dusk=\"1\"]) .st-route-slot-label { color: #c5d8cc; } body.st-page:has(.st-shell[data-st-dusk=\"1\"]) .st-route-pill { background: #233730; color: #eef5ef; border-color: #6f9486; } body.st-page:has(.st-shell[data-st-dusk=\"1\"]) .st-route-pill:hover { background: #2d473e; } body.st-page:has(.st-shell[data-st-dusk=\"1\"]) .st-route-pill[aria-pressed=\"true\"] { background: #1b6e5e; color: #ffffff; border-color: #7cc9b4; } body.st-page:has(.st-shell[data-st-dusk=\"1\"]) .st-classic-mech-toggle { background: #1a2d27; border-color: #4b6c60; color: #eef5ef; } body.st-page:has(.st-shell[data-st-dusk=\"1\"]) .st-setup-step { background: #1a2b25; border-color: #4b6c60; color: #eef5ef; } body.st-page:has(.st-shell[data-st-dusk=\"1\"]) .st-setup-step-head :is(h2, h3, h4, strong) { color: #eef5ef; } body.st-page:has(.st-shell[data-st-dusk=\"1\"]) .st-setup-step-num { background: #1b6e5e; color: #ffffff; border: 1px solid #7cc9b4; } body.st-page:has(.st-shell[data-st-dusk=\"1\"]) .st-setup-guide { background: #173028; border-color: #4f796a; border-inline-start-color: #7cc9b4; color: #e6f5ee; } body.st-page:has(.st-shell[data-st-dusk=\"1\"]) .st-field-help { color: #c5d8cc; } body.st-page:has(.st-shell[data-st-dusk=\"1\"]) .st-setup-fold { background: #1d2e29; border-color: #4b6c60; color: #eef5ef; } body.st-page:has(.st-shell[data-st-dusk=\"1\"]) .st-setup-fold > summary { color: #9de5cf; } body.st-page:has(.st-shell[data-st-dusk=\"1\"]) .st-setup-fold > summary:hover { background: #253b34; } body.st-page:has(.st-shell[data-st-dusk=\"1\"]) .st-quick-starters .btn { background: #233730; color: #eef5ef; border-color: #6f9486; } body.st-page:has(.st-shell[data-st-dusk=\"1\"]) .st-quick-starters .btn:hover { background: #2d473e; } body.st-page:has(.st-shell[data-st-dusk=\"1\"]) .st-quick-starters .btn[aria-pressed=\"true\"] { background: #1b6e5e; color: #ffffff; border-color: #7cc9b4; } .st-field-dispatch { margin: 0.75rem 0; padding: 0.85rem 1rem; background: #faf5e6; border: 1.5px solid var(--st-border); border-inline-start: 4px solid var(--st-accent); border-radius: 0.9rem; color: var(--st-ink); } .st-field-dispatch > summary { cursor: pointer; font-weight: 700; color: var(--st-accent); min-height: 44px; display: flex; align-items: center; gap: 0.45rem; } .st-field-dispatch p { margin: 0.45rem 0; font-size: 1.05em; line-height: 1.6; } .st-dispatch-mark { background: #fde8a8; color: #193f35; padding: 0.04em 0.22em; border-radius: 0.25rem; font-weight: 700; text-decoration: underline; text-decoration-thickness: 2px; text-underline-offset: 0.16em; } .st-shell[data-st-dusk=\"1\"] .st-field-dispatch { background: #1d2f29; border-color: #6b9182; border-inline-start-color: #7cc9b4; color: #eef5ef; } .st-shell[data-st-dusk=\"1\"] .st-field-dispatch > summary { color: #9de5cf; } .st-shell[data-st-dusk=\"1\"] .st-dispatch-mark { background: #543d16; color: #fff2c6; text-decoration-color: #f3c86b; } .st-shell[data-st-calm=\"1\"] .st-dispatch-mark { background: #e7e5dd; color: var(--st-ink); } .st-shell[data-st-focus-guide=\"1\"] .st-focus-line, .st-shell[data-st-focus-guide=\"1\"] .st-stage[data-st-view=\"trail\"] .st-prompt { background: #fff9e3; border-inline-start: 4px solid var(--st-accent); padding: 0.4rem 0.7rem; border-radius: 0.55rem; box-shadow: 0 0 0 2px rgba(20, 97, 83, 0.14); opacity: 1; } .st-shell[data-st-focus-guide=\"1\"] :is(.st-story-beat, .st-errand-note, .st-companion-biome-note, .st-map-ribbon):not(.st-focus-line):not(:hover):not(:focus-within) { opacity: 0.62; transition: opacity 150ms ease; } .st-shell[data-st-focus-guide=\"1\"] .st-choices:has(.st-choice:is(:hover, :focus-visible, .st-focus-line, .st-listen-focus)) .st-choice:not(:hover):not(:focus-visible):not(.st-focus-line):not(.st-listen-focus):not([aria-pressed=\"true\"]) { opacity: 0.58; } .st-shell[data-st-dusk=\"1\"][data-st-focus-guide=\"1\"] .st-focus-line, .st-shell[data-st-dusk=\"1\"][data-st-focus-guide=\"1\"] .st-stage[data-st-view=\"trail\"] .st-prompt { background: #233b33; border-inline-start-color: #7cc9b4; box-shadow: 0 0 0 2px rgba(124, 201, 180, 0.22); } .st-shell[data-st-calm=\"1\"][data-st-focus-guide=\"1\"] .st-focus-line, .st-shell[data-st-calm=\"1\"][data-st-focus-guide=\"1\"] .st-stage[data-st-view=\"trail\"] .st-prompt { background: #eceae2; box-shadow: none; } .st-shell[data-st-vowel-tint=\"1\"] .st-tint-vowel { background: #fef0c7; color: #5c3300; border-bottom: 2px solid #b4690e; border-radius: 0.2em; padding: 0 0.08em; font-weight: 700; } .st-shell[data-st-vowel-tint=\"1\"] .st-tint-syl-a { background: #e1f0fb; color: #0b3c5d; border-bottom: 2px solid #0072b2; border-radius: 0.22em; padding: 0 0.12em; } .st-shell[data-st-vowel-tint=\"1\"] .st-tint-syl-b { background: #f5e6f0; color: #4d1942; border-bottom: 2px dashed #883974; border-radius: 0.22em; padding: 0 0.12em; } .st-shell[data-st-dusk=\"1\"][data-st-vowel-tint=\"1\"] .st-tint-vowel { background: #4e3914; color: #ffe59e; border-bottom-color: #f0b84c; } .st-shell[data-st-dusk=\"1\"][data-st-vowel-tint=\"1\"] .st-tint-syl-a { background: #173a52; color: #cceaff; border-bottom-color: #56b4e9; } .st-shell[data-st-dusk=\"1\"][data-st-vowel-tint=\"1\"] .st-tint-syl-b { background: #44233d; color: #f9d8ef; border-bottom-color: #d99bc4; } .st-shell[data-st-calm=\"1\"][data-st-vowel-tint=\"1\"] .st-tint-vowel { background: #f0eadc; color: #3b2814; border-bottom-color: #7c5b28; } .st-shell[data-st-calm=\"1\"][data-st-vowel-tint=\"1\"] .st-tint-syl-a { background: #e5ecef; color: #1d3540; border-bottom-color: #3d6373; } .st-shell[data-st-calm=\"1\"][data-st-vowel-tint=\"1\"] .st-tint-syl-b { background: #ece7eb; color: #3d2438; border-bottom-color: #6f4c67; } .st-aac-retell { display: flex; flex-wrap: wrap; align-items: stretch; gap: 0.5rem; margin: 0.65rem 0; padding: 0.6rem 0.7rem; background: var(--st-card); border: 1.5px solid var(--st-line); border-radius: 0.9rem; } .st-aac-chip { display: inline-flex; align-items: center; justify-content: center; gap: 0.45rem; flex: 1 1 7.5rem; min-height: 44px; min-width: 44px; padding: 0.48rem 0.85rem; border: 2px solid var(--st-border); border-radius: 0.75rem; background: var(--st-bg); color: var(--st-ink); font: 700 0.95em/1.25 var(--st-type); cursor: pointer; text-align: center; white-space: normal; transition: background-color 140ms ease, border-color 140ms ease; } .st-aac-chip svg { flex: 0 0 auto; width: 1.25em; height: 1.25em; } .st-aac-chip:hover:not(:disabled) { background: #e6f2ed; border-color: var(--st-accent); } .st-aac-chip:focus-visible { outline: 3px solid #0b57d0; outline-offset: 2px; } .st-aac-chip[aria-pressed=\"true\"] { background: var(--st-accent); color: var(--st-accent-ink); border-color: #0e4a3f; box-shadow: 0 2px 0 #093f36; } .st-shell[data-st-dusk=\"1\"] .st-aac-retell { background: #1b2c26; border-color: #4f7064; } .st-shell[data-st-dusk=\"1\"] .st-aac-chip { background: #233730; color: #eef5ef; border-color: #7ea392; } .st-shell[data-st-dusk=\"1\"] .st-aac-chip:hover:not(:disabled) { background: #2d463e; border-color: #9de5cf; } .st-shell[data-st-dusk=\"1\"] .st-aac-chip:focus-visible { outline-color: #8ab4f8; } .st-shell[data-st-dusk=\"1\"] .st-aac-chip[aria-pressed=\"true\"] { background: #1f7463; color: #ffffff; border-color: #8ee0c8; box-shadow: 0 2px 0 #0d3a31; } .st-shell[data-st-calm=\"1\"] .st-aac-chip { box-shadow: none; transition: none; } .st-preflight-note { margin: 0.55rem 0 0.25rem; padding: 0.65rem 0.9rem; border: 1.5px solid #c29b4a; border-inline-start: 4px solid #8a5a14; border-radius: 0.7rem; background: #fff9e8; color: #3b2814; font-size: 0.92rem; line-height: 1.45; } .st-preflight-note:empty, .st-preflight-note[hidden] { display: none; } .st-preflight-note ul { margin: 0.3rem 0 0; padding-inline-start: 1.25rem; } .st-preflight-note li { margin: 0.15rem 0; } body.st-page:has(.st-shell[data-st-dusk=\"1\"]) .st-preflight-note { background: #332714; border-color: #c89a45; border-inline-start-color: #f0c264; color: #fdebc4; } .st-retell-zine { margin: 1rem 0; padding: 0.9rem 1rem; background: var(--st-card); border: 1.5px solid var(--st-line); border-radius: 1rem; color: var(--st-ink); } .st-zine-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 0.75rem; margin: 0.75rem 0; } .st-zine-panel { display: flex; flex-direction: column; gap: 0.55rem; padding: 0.75rem; background: var(--st-bg); border: 1.5px solid var(--st-border); border-radius: 0.85rem; } .st-zine-stamps, .st-zine-words { display: flex; flex-wrap: wrap; gap: 0.4rem; } .st-zine-stamp-btn, .st-zine-words button { display: inline-flex; align-items: center; justify-content: center; gap: 0.35rem; min-height: 44px; min-width: 44px; padding: 0.35rem 0.65rem; border: 1.5px solid var(--st-border); border-radius: 0.65rem; background: var(--st-card); color: var(--st-ink); font: 650 0.88em/1.25 var(--st-type); cursor: pointer; white-space: normal; text-align: center; transition: background-color 140ms ease, border-color 140ms ease; } .st-zine-stamp-btn svg { flex: 0 0 auto; width: 1.4em; height: 1.4em; } .st-zine-stamp-btn:hover:not(:disabled), .st-zine-words button:hover:not(:disabled) { background: #e6f2ed; border-color: var(--st-accent); } .st-zine-stamp-btn:focus-visible, .st-zine-words button:focus-visible { outline: 3px solid #0b57d0; outline-offset: 2px; } .st-zine-stamp-btn[aria-pressed=\"true\"], .st-zine-words button[aria-pressed=\"true\"] { background: var(--st-accent); color: var(--st-accent-ink); border-color: #0e4a3f; box-shadow: 0 2px 0 #093f36; } .st-shell[data-st-dusk=\"1\"] .st-retell-zine { background: #1b2c26; border-color: #4f7064; color: #eef5ef; } .st-shell[data-st-dusk=\"1\"] .st-zine-panel { background: #16241f; border-color: #5b7e70; } .st-shell[data-st-dusk=\"1\"] .st-zine-stamp-btn, .st-shell[data-st-dusk=\"1\"] .st-zine-words button { background: #233730; color: #eef5ef; border-color: #7ea392; } .st-shell[data-st-dusk=\"1\"] .st-zine-stamp-btn:hover:not(:disabled), .st-shell[data-st-dusk=\"1\"] .st-zine-words button:hover:not(:disabled) { background: #2d463e; border-color: #9de5cf; } .st-shell[data-st-dusk=\"1\"] .st-zine-stamp-btn:focus-visible, .st-shell[data-st-dusk=\"1\"] .st-zine-words button:focus-visible { outline-color: #8ab4f8; } .st-shell[data-st-dusk=\"1\"] .st-zine-stamp-btn[aria-pressed=\"true\"], .st-shell[data-st-dusk=\"1\"] .st-zine-words button[aria-pressed=\"true\"] { background: #1f7463; color: #ffffff; border-color: #8ee0c8; box-shadow: 0 2px 0 #0d3a31; } .st-shell[data-st-calm=\"1\"] .st-zine-stamp-btn, .st-shell[data-st-calm=\"1\"] .st-zine-words button { box-shadow: none; transition: none; } .st-shell[data-st-large-print=\"1\"] .st-zine-grid { grid-template-columns: minmax(0, 1fr); } @media (max-width: 46rem) { .st-zine-grid { grid-template-columns: minmax(0, 1fr); } } .st-valley-echo { margin: 0.5rem 0; padding: 0.55rem 0.85rem; background: #f5eedb; border: 1px solid #cbb68e; border-inline-start: 4px solid var(--st-warm); border-radius: 0.75rem; color: var(--st-ink); font-size: 0.94em; line-height: 1.45; } .st-shell[data-st-dusk=\"1\"] .st-valley-echo { background: #23342c; border-color: #5b7868; border-inline-start-color: #e8b55d; color: #eef5ef; } .st-shell[data-st-calm=\"1\"] .st-valley-echo { background: #f0efe9; border-color: #b7b3a8; border-inline-start-color: #7c7568; } .st-cpa-badge { display: inline-flex; align-items: center; gap: 0.35rem; width: fit-content; max-width: 100%; margin: 0.2rem 0 0.45rem; padding: 0.25rem 0.75rem; border: 1.5px solid #2b6659; border-radius: 999px; background: #e6f2ed; color: #12453b; font: 700 0.85em/1.3 var(--st-type); } .st-cpa-badge[data-st-cpa-stage=\"pictorial\"] { background: #fbf0d2; color: #5c390c; border-color: #a37528; } .st-cpa-badge[data-st-cpa-stage=\"abstract\"] { background: #e7eef7; color: #173a5e; border-color: #3f6792; } .st-shell[data-st-dusk=\"1\"] .st-cpa-badge { background: #1b4036; color: #c7f5e6; border-color: #7cc9b4; } .st-shell[data-st-dusk=\"1\"] .st-cpa-badge[data-st-cpa-stage=\"pictorial\"] { background: #473415; color: #fde6b4; border-color: #e8b55d; } .st-shell[data-st-dusk=\"1\"] .st-cpa-badge[data-st-cpa-stage=\"abstract\"] { background: #1a334a; color: #cde6ff; border-color: #7bb4e8; } .st-shell[data-st-calm=\"1\"] .st-cpa-badge { background: #ecebe4; color: var(--st-ink); border-color: #8f897c; } @media (forced-colors: active) { .st-field-dispatch, .st-aac-retell, .st-aac-chip, .st-preflight-note, .st-retell-zine, .st-zine-panel, .st-zine-stamp-btn, .st-zine-words button, .st-valley-echo, .st-cpa-badge { border-color: CanvasText; } .st-dispatch-mark { background: Mark; color: MarkText; outline: 1px solid CanvasText; } .st-aac-chip[aria-pressed=\"true\"], .st-zine-stamp-btn[aria-pressed=\"true\"], .st-zine-words button[aria-pressed=\"true\"] { background: Highlight; color: HighlightText; forced-color-adjust: none; } .st-shell[data-st-focus-guide=\"1\"] .st-focus-line, .st-shell[data-st-focus-guide=\"1\"] .st-stage[data-st-view=\"trail\"] .st-prompt { outline: 2px solid Highlight; outline-offset: 2px; } .st-shell[data-st-focus-guide=\"1\"] * { opacity: 1 !important; } .st-shell[data-st-vowel-tint=\"1\"] :is(.st-tint-vowel, .st-tint-syl-a, .st-tint-syl-b) { border-bottom-color: CanvasText; } .st-shell[data-st-vowel-tint=\"1\"] .st-tint-vowel { text-decoration: underline; } } @media (pointer: coarse) { .st-shell .st-toggle-btn, .st-shell .st-mini-pill { display: inline-flex; align-items: center; justify-content: center; gap: 0.28em; min-height: 44px; min-width: 44px; padding: 0.45em 0.85em; line-height: 1.25; white-space: normal; text-align: center; } .st-shell .st-hud-toggles, .st-shell .st-hud-more-panel, .st-shell .st-udl-seg-row { gap: 0.45rem; } } @media (prefers-contrast: more) { body.st-page { --ink: #11241e; --text: #11241e; --muted: #24332a; --line: #5b4933; --line-strong: #2b2118; --accent: #0d4a3f; --accent-dark: #08332b; } body.st-page :is(.top, .proof, .st-teacher-fold, .st-preview-fold, .st-preset-row, .st-saved-item, .st-paper-options, .st-qr-panel, .st-saved-more-panel, .st-teaching-plan, .st-teaching-plan > div, .btn, .st-file-label, .st-teacher-fold input:not([type=\"file\"]), .st-teacher-fold select, .st-teacher-fold textarea, .st-setup-step, .st-setup-fold, .st-setup-guide, .st-custom-passage-fold) { border-color: #2b2118; border-width: 2px; } body.st-page:has(.st-shell[data-st-dusk=\"1\"]) { --ink: #ffffff; --text: #f3faf6; --muted: #e3f0e8; --bg: #0c1512; --surface: #12211c; --card: #12211c; --note: #152822; --soft: #152822; --line: #7ca393; --line-strong: #aad2c1; --accent: #a8f0da; --accent-dark: #d2faee; } body.st-page:has(.st-shell[data-st-dusk=\"1\"]) :is(.top, .proof, .top-menu > summary, .top-menu nav, .st-teacher-fold, .st-preview-fold, .st-preset-row, .st-saved-item, .st-paper-options, .st-qr-panel, .st-saved-more-panel, .st-teaching-plan, .st-teaching-plan > div, .btn, .st-file-label, .st-teacher-fold input:not([type=\"file\"]), .st-teacher-fold select, .st-teacher-fold textarea, .st-setup-step, .st-setup-fold, .st-setup-guide, .st-custom-passage-fold) { border-color: #aad2c1; border-width: 2px; } body.st-page:has(.st-shell[data-st-dusk=\"1\"]) :is(a, button, input, select, textarea, summary):focus-visible { outline: 3px solid #ffe082; outline-offset: 2px; } .st-shell { --st-ink: #11241e; --st-muted: #2d3830; --st-accent: #0d4a3f; --st-border: #3b281b; --st-line: #5b4933; border-width: 2px; box-shadow: none; } .st-shell :where(button, input, select, summary):focus-visible { outline: 3px solid #0035a0; outline-offset: 2px; } .st-btn, .st-toggle-btn, .st-choice, .st-plaque, .st-journal, .st-album, .st-vocab-scaffold, .st-model, .st-feedback, .st-badge-chip, .st-pill, .st-fork-panel, .st-fork-card, .st-world-card, .st-world-summary, .st-world-detail, .st-world-landmark-btn, .st-world-island-card, .st-map-ribbon-btn, .st-plank-builder, .st-plank-slot, .st-meadow-anchor, .st-beacon-card, .st-world-passport-btn, .st-world-mode-tab, .st-pathway-ledger, .st-pathway-ledger-item, .st-next-adventure, .st-traveler-choice, .st-traveler-btn, .st-traveler-opt, .st-companion-biome-note, .st-keepsake-switch, .st-keepsake-opt, .st-listen-nav, .st-listen-nav-offline, .st-listen-tab, .st-listen-bundle-btn, .st-listen-shelf .st-listen-pick, .st-listen-shelf .st-listen-card, .st-books-guide, .st-books-next-btn, .st-replay-anim-btn, .st-listen-band-btn, .st-listen-bundle-pill, .st-custom-passage-fold, .st-custom-scene-pills :is(button, label), .st-storyboard-beat, .st-watch-story-btn, .st-math-scene, .st-word-help-btn, .st-focus-guide-btn, .st-word-helper-tray, .st-word-help-line, .st-print-storybook-btn, .st-smooth-stars-bar, .st-smooth-star-btn, .st-partner-timer-btn, .st-progress-tab, .st-portfolio-stat, .st-portfolio-privacy, .st-passcode-card, .st-custom-lib-bar, .st-custom-lib-item, .st-scene-preview, .st-scene-preview-btn, .st-print-sound-btn, .st-echo-word-line, .st-echo-word-tray, .st-echo-slash-tip, .st-bilingual-greet, .st-world-portfolio-shortcut, .st-map-reading-card, .st-map-smooth-pill, .st-map-band-badge, .st-map-portfolio-btn, .st-map-next-passage-btn, .st-map-all-read-badge, .st-book-stepper, .st-book-stepper .st-book-step-btn, .st-print-anthology-btn, .st-shortcuts-card, .st-kbd, .st-keys-btn, .st-print-pack-btn, .st-route-composer, .st-route-pill, .st-classic-mech-toggle { border-color: #2b2118; border-width: 2px; } .st-shell[data-st-dusk=\"1\"] { --st-bg: #0c1512; --st-card: #12211c; --st-ink: #ffffff; --st-muted: #e3f0e8; --st-accent: #1d806c; --st-border: #aad2c1; --st-line: #6d9485; border-color: #aad2c1; } .st-shell[data-st-dusk=\"1\"] :where(button, input, select, summary):focus-visible { outline: 3px solid #ffe082; outline-offset: 2px; } .st-shell[data-st-dusk=\"1\"] :is(.st-btn, .st-toggle-btn, .st-choice, .st-plaque, .st-journal, .st-album, .st-vocab-scaffold, .st-model, .st-feedback, .st-badge-chip, .st-pill, .st-fork-panel, .st-fork-card, .st-world-card, .st-world-summary, .st-world-detail, .st-world-landmark-btn, .st-world-island-card, .st-map-ribbon-btn, .st-plank-builder, .st-plank-slot, .st-meadow-anchor, .st-beacon-card, .st-world-passport-btn, .st-world-portfolio-shortcut, .st-world-mode-tab, .st-pathway-ledger, .st-pathway-ledger-item, .st-next-adventure, .st-traveler-choice, .st-traveler-btn, .st-traveler-opt, .st-companion-biome-note, .st-keepsake-switch, .st-keepsake-opt, .st-listen-nav, .st-listen-nav-offline, .st-listen-tab, .st-listen-bundle-btn, .st-listen-shelf .st-listen-pick, .st-listen-shelf .st-listen-card, .st-books-guide, .st-books-next-btn, .st-replay-anim-btn, .st-listen-band-btn, .st-listen-bundle-pill, .st-custom-passage-fold, .st-custom-scene-pills :is(button, label), .st-storyboard-beat, .st-watch-story-btn, .st-math-scene, .st-word-help-btn, .st-focus-guide-btn, .st-word-helper-tray, .st-word-help-line, .st-print-storybook-btn, .st-smooth-stars-bar, .st-smooth-star-btn, .st-partner-timer-btn, .st-progress-tab, .st-portfolio-stat, .st-portfolio-privacy, .st-passcode-card, .st-custom-lib-bar, .st-custom-lib-item, .st-scene-preview, .st-scene-preview-btn, .st-print-sound-btn, .st-echo-word-line, .st-echo-word-tray, .st-echo-slash-tip, .st-bilingual-greet, .st-map-reading-card, .st-map-smooth-pill, .st-map-band-badge, .st-map-portfolio-btn, .st-map-next-passage-btn, .st-map-all-read-badge, .st-book-stepper, .st-book-step-btn, .st-print-anthology-btn, .st-shortcuts-card, .st-kbd, .st-keys-btn, .st-print-pack-btn) { border-color: #aad2c1; border-width: 2px; } } @media print { [class*=\"st-anim-\"], .st-math-solved-burst, .st-companion-hop, .st-stargazer-svg * { animation: none !important; transition: none !important; } .st-page, .st-student { background: #fff !important; color: #000 !important; } .top, .proof, .foot, #st-open-setup, #st-teacher-setup, .st-hud-toggles, .st-customize-bar, .st-home-tools, .st-back-row, .st-foot-row, .st-sa-keys, .st-audio-btn, .st-choice-key, .st-greet-tag, .st-map-ribbon-action, .st-map-ribbon-btn, .st-world-open-btn, .st-world-launch-btn, .st-world-island-btn, .st-world-passport-btn, .st-world-portfolio-shortcut, .st-world-mode-tabs, .st-map-portfolio-btn, .st-map-next-passage-btn, .st-echo-word-help-btn, .st-echo-word-tray, .st-print-anthology-btn, .st-print-pack-btn, .st-keys-btn, .st-pathway-next-btn, .st-pathway-ledger-go, .st-next-adventure-btn, .st-plank-controls, .st-fork-panel, .st-traveler-choice, .st-keepsake-switch { display: none !important; } .st-page .maker, .st-page .maker .wrap, .st-student main { width: 100% !important; max-width: none !important; padding: 0 !important; margin: 0 !important; } .st-shell, .st-shell[data-st-dusk=\"1\"] { --st-bg: #fff; --st-card: #fff; --st-ink: #11241e; --st-muted: #2d3c34; --st-accent: #146153; --st-accent-ink: #ffffff; --st-warm: #7c5b28; --st-border: #55665d; --st-line: #aab6af; --st-paper: #fff; border: 0 !important; box-shadow: none !important; padding: 0 !important; background: #fff !important; color: #11241e !important; } body.st-page:has(.st-shell[data-st-dusk=\"1\"]), body.st-student[data-st-dusk=\"1\"], body.st-student:has(.st-shell[data-st-dusk=\"1\"]) { background: #fff !important; color: #11241e !important; } body.st-page:has(.st-shell[data-st-dusk=\"1\"]) .st-intro h1, body.st-page:has(.st-shell[data-st-dusk=\"1\"]) .st-intro .lead, body.st-student[data-st-dusk=\"1\"] h1, body.st-student:has(.st-shell[data-st-dusk=\"1\"]) h1, body.st-student[data-st-dusk=\"1\"] .sub, body.st-student:has(.st-shell[data-st-dusk=\"1\"]) .sub, .st-shell[data-st-dusk=\"1\"] :is(h2, h3, strong, p, span, small, .st-title, .st-prompt, .st-copy, .st-progress-label, .st-errand-note, .st-map-stop, .st-world-card-title, .st-world-meter, .st-world-detail-title, .st-world-detail-lore, .st-world-detail-fun, .st-world-detail-route, .st-world-detail-stars, .st-world-detail-best, .st-plank-deck-label, .st-pathway-ledger-name, .st-pathway-ledger-stops, .st-next-adventure-text, .st-word-meaning-text, .st-udl-seg-label, .st-micro-clue, .st-daily-goals-title, .st-daily-goals-sub, .st-flashcard-word, .st-flashcard-sent, .st-ww-match-num, .st-ww-match-back-lbl, .st-ww-match-tag, .st-wordwall-prints-lbl) { color: #11241e !important; } body.st-page:has(.st-shell[data-st-dusk=\"1\"]) .st-adv-editor, .st-shell[data-st-dusk=\"1\"] :is(.st-cottage-header, .st-dialog, .st-choice, .st-btn, .st-pill, .st-room-tab, .st-reward-box, .st-plaque, .st-journal, .st-album, .st-model, .st-feedback, .st-vocab-scaffold, .st-math-visual, .st-trail-map, .st-chapter-bar, .st-unlock-banner, .st-companion-quip, .st-visitor-tip, .st-clock-note, .st-crate-card, .st-masked-word, .st-bilingual-line, .st-bilingual-greet, .st-companion-greet-btn, .st-mastered-box, .st-tricky-box, .st-home-tricky-strip, .st-mastered-chip, .st-tricky-chip, .st-badge-chip, .st-badge-btn, .st-friend-btn, .st-word-chip, .st-mini-pill, .st-interlude-box, .st-listen-progress, .st-cover-done, .st-door-count, .st-story-done-chip, .st-world-card, .st-world-summary, .st-world-detail, .st-world-detail-visits, .st-world-island-card, .st-world-island-count, .st-world-mini-island, .st-world-landmark-btn, .st-plank-builder, .st-plank-slots, .st-plank-slot, .st-meadow-anchor, .st-beacon-card, .st-world-subj-stamp, .st-world-draft-chip, .st-world-new-badge, .st-pathway-ledger, .st-pathway-ledger-col, .st-pathway-ledger-item, .st-next-adventure, .st-companion-biome-note, .st-echo-word-line, .st-echo-slash-tip, .st-map-reading-card, .st-map-smooth-pill, .st-map-band-badge, .st-map-all-read-badge, .st-book-stepper, .st-book-step-btn, .st-shortcuts-card, .st-kbd, .st-word-helper-meaning, .st-udl-seg-row, .st-tried-tag, .st-clue-mark, .st-stargazer-detail, .st-stargazer-chip, .st-daily-goals, .st-daily-complete-pill, .st-daily-goal-btn, .st-map-wing-pill, .st-math-helper-pad, .st-math-jump-chip, .st-ww-filter-btn, .st-flashcard, .st-fc-mastered, .st-fc-tricky, .st-ww-session-pill, .st-ww-gotit-btn, .st-ww-again-btn, .st-listen-search, .st-listen-unread-btn, .st-listen-empty, .st-ww-mode-btn, .st-ww-quiz-clue, .st-ww-quiz-opt, .st-ww-quiz-feedback, .st-listen-surprise-btn, .st-ww-match-card, .st-ww-match-footer, .st-ww-build-slots, .st-ww-build-slot, .st-ww-tile-btn, .st-wordwall-prints, .st-field-observation, .st-field-dispatch, .st-dispatch-mark, .st-aac-retell, .st-aac-chip, .st-focus-line, .st-retell-zine, .st-zine-panel, .st-zine-stamp-btn, .st-valley-echo, .st-cpa-badge) { background: #fff !important; color: #11241e !important; border-color: #55665d !important; box-shadow: none !important; } .st-shell[data-st-dusk=\"1\"] .st-progress-bar, .st-shell[data-st-dusk=\"1\"] .st-progress-bar::-webkit-progress-bar, .st-shell[data-st-dusk=\"1\"] .st-world-progress-bar, .st-shell[data-st-dusk=\"1\"] .st-world-progress-bar::-webkit-progress-bar { background: #eef2ee !important; border-color: #55665d !important; } .st-shell[data-st-dusk=\"1\"] .st-progress-bar::-webkit-progress-value, .st-shell[data-st-dusk=\"1\"] .st-world-progress-bar::-webkit-progress-value { background: #146153 !important; } .st-shell[data-st-dusk=\"1\"] .st-progress-bar::-moz-progress-bar, .st-shell[data-st-dusk=\"1\"] .st-world-progress-bar::-moz-progress-bar { background: #146153 !important; } .st-shell[data-st-dusk=\"1\"] :is(.st-btn-primary, .st-room-tab[aria-pressed=\"true\"], .st-map-stop[aria-current=\"step\"]) { background: #eef5f1 !important; color: #11241e !important; border: 2px solid #11241e !important; font-weight: 700 !important; } .st-shell[data-st-dusk=\"1\"] .st-svg-wrap, .st-shell[data-st-dusk=\"1\"] .st-world-mini-wrap, .st-shell[data-st-dusk=\"1\"] .st-world-svg-frame { background: #fff !important; box-shadow: none !important; } .st-svg-wrap, .st-dialog, .st-choices, .st-reward-box, .st-plaque, .st-journal, .st-album, .st-world-card, .st-world-detail, .st-world-svg-frame, .st-map-reading-card, .st-bilingual-greet { break-inside: avoid; box-shadow: none !important; } .st-lite-bar, .st-mailbox-panel, .st-preflight-note { display: none !important; } } #st-pathway-notice { margin-bottom: 0.85rem; display: grid; gap: 0.45rem; } #st-pathway-notice p { margin: 0; } #st-pathway-notice details { margin-top: 0.25rem; } #st-pathway-notice summary { cursor: pointer; font-weight: 650; min-height: 44px; display: inline-flex; align-items: center; } #st-pathway-notice .st-pathway-actions, .st-pathway-actions { display: flex; flex-wrap: wrap; align-items: center; gap: 0.5rem; margin-top: 0.35rem; } #st-pathway-notice .st-pathway-actions > .btn, .st-pathway-actions > .btn { display: inline-flex; align-items: center; justify-content: center; min-height: 44px; max-width: 100%; white-space: normal; text-align: center; } @media (max-width: 480px) { #st-pathway-notice .st-pathway-actions > .btn, .st-pathway-actions > .btn { flex: 1 1 100%; width: 100%; min-height: 44px; } } .st-lite-bar { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 0.5rem 0.75rem; margin-bottom: 0.75rem; padding: 0.65rem 0.9rem; border: 2px solid var(--accent); border-radius: 12px; background: var(--accent-soft); color: var(--ink); } .st-lite-bar[hidden] { display: none; } .st-lite-bar-text { font-weight: 600; font-size: 0.95rem; } .st-lite-bar-actions { display: flex; flex-wrap: wrap; gap: 0.45rem; } .st-lite-bar-actions button { min-height: 44px; } .st-mailbox-panel { margin-top: 0.9rem; padding: 0.85rem 1rem; border: 1.5px solid var(--line); border-radius: 10px; background: var(--surface); } .st-mailbox-panel h3 { margin: 0 0 0.35rem; font-size: 1rem; color: var(--ink); } .st-mailbox-row { display: flex; flex-wrap: wrap; align-items: center; gap: 0.5rem; margin-top: 0.5rem; } .st-mailbox-row input { flex: 1 1 220px; min-height: 44px; padding: 0.45rem 0.65rem; border: 1.5px solid var(--line-strong); border-radius: 8px; background: #fff; color: var(--ink); font: inherit; } .st-mailbox-row button { min-height: 44px; } @media (forced-colors: active) { .st-lite-bar, .st-mailbox-panel { border: 2px solid CanvasText; } } .st-read-word-btn.st-word-has-def { text-decoration: underline dotted #146153; text-underline-offset: 0.2em; text-decoration-thickness: 1.5px; } .st-word-helper-meaning { display: flex; flex-wrap: wrap; align-items: center; gap: 0.55rem 0.75rem; margin-top: 0.55rem; padding: 0.55rem 0.75rem; border: 1.5px solid #8aa89c; border-inline-start: 4px solid #146153; border-radius: 0.65rem; background: #f3faf6; color: #163a31; } .st-word-meaning-charm { flex: 0 0 auto; display: inline-flex; align-items: center; } .st-word-meaning-copy { flex: 1 1 12rem; min-width: 0; } .st-word-meaning-text { margin: 0; font-size: 0.94em; line-height: 1.45; color: #163a31; } .st-word-helper-hear-def { min-height: 44px; min-width: 44px; margin: 0; } .st-udl-seg-row { display: inline-flex; flex-wrap: wrap; align-items: center; gap: 0.3rem; padding: 0.15rem 0.35rem; border-radius: 0.65rem; background: #f6efe0; border: 1px solid #cbbda2; } .st-udl-seg-label { font-size: 0.8em; font-weight: 700; color: #3d3123; padding-inline: 0.2rem; } .st-udl-seg-btn { min-height: 44px; min-width: 44px; padding: 0.3rem 0.65rem; } .st-shell[data-st-font=\"sans\"], body.st-student[data-st-font=\"sans\"] { --st-type: system-ui, -apple-system, \"Segoe UI\", sans-serif; } .st-shell[data-st-font=\"serif\"], body.st-student[data-st-font=\"serif\"] { --st-type: Georgia, \"Palatino Linotype\", \"Book Antiqua\", serif; } .st-shell[data-st-font=\"friendly\"], body.st-student[data-st-font=\"friendly\"] { --st-type: \"Trebuchet MS\", \"Verdana\", \"Tahoma\", system-ui, sans-serif; } .st-shell[data-st-font=\"friendly\"] :is(.st-book-line, .st-word-help-line, .st-prompt, .st-choice-label, .st-copy, .st-echo-line, .st-echo-word-line) { letter-spacing: 0.025em; word-spacing: 0.08em; } .st-choice[data-st-tried=\"1\"] { opacity: 1; background: #f4efe3; border-color: #7c6d58; border-style: dashed; color: #3a3126; } .st-choice[data-st-tried=\"1\"]:has(.st-tried-tag) .st-choice-label::after { content: none; } .st-tried-tag { flex: 0 0 auto; display: inline-flex; align-items: center; padding: 0.12rem 0.5rem; border-radius: 999px; border: 1px solid #6b5c47; background: #fffdf8; color: #3a3126; font-size: 0.72em; font-weight: 700; } .st-micro-model-card { display: grid; gap: 0.4rem; } .st-micro-model-head { font-size: 1.12em; margin: 0; } .st-micro-clue { margin: 0.2rem 0; font-size: 0.96em; line-height: 1.45; color: #1c3a31; } .st-clue-mark { background: #ffe7a8; color: #2b1f0d; padding: 0.06em 0.3em; border-radius: 4px; font-weight: 650; } .st-album-head-row { align-items: center; justify-content: space-between; margin-top: 0; margin-bottom: 0.65rem; } .st-album-head-row .st-plaque-title { margin: 0; margin-inline-end: auto; } .st-album-head-row .st-btn, .st-room-tab.st-stargazer-tab { min-height: 44px; } .st-stargazer-sky-wrap { border: 2px solid #2b4761; border-radius: 0.9rem; overflow: hidden; background: #122233; margin-bottom: 0.75rem; } .st-stargazer-svg { display: block; width: 100%; height: auto; } .st-stargazer-detail { padding: 0.8rem 0.95rem; border: 1.5px solid #8a7357; border-radius: 0.85rem; background: #fbf6ea; margin-bottom: 0.75rem; } .st-stargazer-detail-head { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 0.45rem; margin-bottom: 0.35rem; } .st-stargazer-detail-head .st-plaque-title { margin: 0; } .st-stargazer-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 11.5rem), 1fr)); gap: 0.45rem; } .st-stargazer-chip { min-height: 44px; padding: 0.45rem 0.7rem; font-size: 0.86em; text-align: start; justify-content: flex-start; transition: none; } .st-btn.st-stargazer-chip.st-sg-chip-lit:not([aria-pressed=\"true\"]) { background: #fdf2d4; border-color: #8c6626; color: #36250e; } .st-btn.st-stargazer-chip[aria-pressed=\"true\"] { background: #146153; color: #fffdf6; border-color: #0e4a3f; } .st-shell[data-st-dusk=\"1\"] .st-read-word-btn.st-word-has-def { text-decoration-color: #8fd3be; } .st-shell[data-st-dusk=\"1\"] .st-word-helper-meaning { background: #1a332d; border-color: #5b8c7c; border-inline-start-color: #8fd3be; color: #f3f7f4; } .st-shell[data-st-dusk=\"1\"] .st-word-meaning-text { color: #f3f7f4; } .st-shell[data-st-dusk=\"1\"] .st-udl-seg-row { background: #1e312c; border-color: #4f6c63; } .st-shell[data-st-dusk=\"1\"] .st-udl-seg-label { color: #e6efe9; } .st-shell[data-st-dusk=\"1\"] .st-choice[data-st-tried=\"1\"] { background: #233630; border-color: #8aa39a; color: #edf4f0; } .st-shell[data-st-dusk=\"1\"] .st-tried-tag { background: #152622; border-color: #8aa39a; color: #f3f7f4; } .st-shell[data-st-dusk=\"1\"] .st-micro-clue { color: #eef5f1; } .st-shell[data-st-dusk=\"1\"] .st-clue-mark { background: #614712; color: #fff7dc; } .st-shell[data-st-dusk=\"1\"] .st-stargazer-detail { background: #1c302b; border-color: #5a7b71; color: #f3f7f4; } .st-shell[data-st-dusk=\"1\"] .st-btn.st-stargazer-chip.st-sg-chip-lit:not([aria-pressed=\"true\"]) { background: #3d3117; border-color: #c8a24e; color: #fff5d9; } .st-shell[data-st-dusk=\"1\"] .st-btn.st-stargazer-chip[aria-pressed=\"true\"] { background: #8ee0c6; color: #0d211c; border-color: #c2f2e2; } .st-shell[data-st-reduced-motion=\"1\"] .st-stargazer-svg *, .st-shell[data-st-calm=\"1\"] .st-stargazer-svg * { animation: none !important; transition: none !important; } @media (prefers-reduced-motion: reduce) { .st-stargazer-svg * { animation: none !important; transition: none !important; } } @media print { .st-stargazer-svg * { animation: none !important; transition: none !important; } } @media (forced-colors: active) { .st-word-helper-meaning, .st-udl-seg-row, .st-choice[data-st-tried=\"1\"], .st-tried-tag, .st-stargazer-detail, .st-stargazer-chip { border-color: CanvasText; } .st-clue-mark { background: Mark; color: MarkText; } } .st-daily-goals { margin: 0.7rem 0 0.85rem; padding: 0.75rem 0.95rem; border: 1.5px solid #c6b697; border-radius: 0.95rem; background: #fbf6e8; color: #1f3d34; } .st-daily-goals-head { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 0.35rem 0.75rem; margin-bottom: 0.55rem; } .st-daily-goals-title { font-size: 0.96em; color: #14493d; } .st-daily-goals-sub { font-size: 0.82em; color: #4d4234; } .st-daily-complete-pill { background: #f5df9e; border-color: #8c6626; color: #36250e; } .st-daily-goals-row { display: flex; flex-wrap: wrap; gap: 0.5rem; } .st-daily-goal-btn { flex: 1 1 11rem; min-height: 44px; padding: 0.45rem 0.8rem; font-size: 0.88em; background: #fffdf8; border-color: #9e8c70; color: #213d34; transition: none; } .st-daily-goal-btn.is-done { background: #e1f1e8; border-color: #2f6e59; color: #12453a; } .st-map-wings-strip { display: flex; flex-wrap: wrap; gap: 0.4rem; margin: 0.45rem 0 0.55rem; } .st-map-wing-pill { display: inline-flex; align-items: center; padding: 0.22rem 0.65rem; border-radius: 999px; border: 1px solid #b5a383; background: #faf4e3; color: #2b2118; font-size: 0.8em; font-weight: 650; } .st-map-wing-pill.is-complete { background: #dff0e6; border-color: #2f6e59; color: #12453a; } .st-map-stargazer-btn { min-height: 44px; } .st-math-helper-pad { margin-top: 0.55rem; padding: 0.7rem 0.85rem; border: 1.5px solid #8aa89c; border-inline-start: 4px solid #146153; border-radius: 0.75rem; background: #f3faf6; color: #163a31; } .st-math-jump-steps { margin: 0.45rem 0 0; padding-inline-start: 1.25rem; display: grid; gap: 0.35rem; font-size: 0.92em; } .st-math-jump-chip { padding: 0.3rem 0.6rem; border-radius: 0.5rem; border: 1px solid #b7d2c6; background: #fffdf9; color: #163a31; font-weight: 600; } .st-prompt-word-wrap { margin: 0.35rem 0 0.55rem; } .st-shell[data-st-dusk=\"1\"] .st-daily-goals { background: #1b2f2a; border-color: #4f6e64; color: #eef5f1; } .st-shell[data-st-dusk=\"1\"] .st-daily-goals-title { color: #a9e5d1; } .st-shell[data-st-dusk=\"1\"] .st-daily-goals-sub { color: #d6e4dc; } .st-shell[data-st-dusk=\"1\"] .st-daily-complete-pill { background: #4b3b14; border-color: #d1a94d; color: #fff5d9; } .st-shell[data-st-dusk=\"1\"] .st-daily-goal-btn { background: #152521; border-color: #5b7c71; color: #eef5f1; } .st-shell[data-st-dusk=\"1\"] .st-daily-goal-btn.is-done { background: #1f4539; border-color: #7ccfb5; color: #e6fff6; } .st-shell[data-st-dusk=\"1\"] .st-map-wing-pill { background: #1e322d; border-color: #5a7b70; color: #edf5f0; } .st-shell[data-st-dusk=\"1\"] .st-map-wing-pill.is-complete { background: #1f4539; border-color: #7ccfb5; color: #e6fff6; } .st-shell[data-st-dusk=\"1\"] .st-math-helper-pad { background: #1a332d; border-color: #5b8c7c; border-inline-start-color: #8fd3be; color: #f3f7f4; } .st-shell[data-st-dusk=\"1\"] .st-math-jump-chip { background: #132520; border-color: #4f7b6d; color: #f3f7f4; } @media (forced-colors: active) { .st-daily-goals, .st-daily-goal-btn, .st-map-wing-pill, .st-math-helper-pad, .st-math-jump-chip { border-color: CanvasText; } } .st-customize-bar .st-mini-pill { min-height: 44px; min-width: 44px; padding: 0.32rem 0.72rem; transition: none; } .st-wordwall-filters { display: flex; flex-wrap: wrap; gap: 0.4rem; margin: 0.25rem 0 0.75rem; } .st-ww-filter-btn { min-height: 44px; min-width: 44px; padding: 0.4rem 0.78rem; background: #fffdf8; border: 1.5px solid #8d7a5e; color: #213d34; font-weight: 650; transition: none; } .st-ww-filter-btn[aria-pressed=\"true\"] { background: #146153; border-color: #0e4a3f; color: #fffdf6; } .st-wordwall-stage { margin: 0.35rem 0 0.85rem; } .st-flashcard { padding: 1rem 1.1rem; border: 2px solid #8a7357; border-radius: 1rem; background: #fffdf8; color: #1f3d34; display: grid; gap: 0.7rem; min-height: 11.5rem; cursor: pointer; transition: none; } .st-flashcard.is-flipped { background: #f3faf6; border-color: #146153; } .st-flashcard-head { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 0.4rem; } .st-flashcard-front, .st-flashcard-back { display: grid; justify-items: center; text-align: center; gap: 0.55rem; min-width: 0; } .st-flashcard-back > .st-word-helper-meaning, .st-flashcard-back > .st-math-visual-wrap { width: 100%; text-align: start; box-sizing: border-box; } .st-flashcard-word { margin: 0; font-family: var(--st-type, Georgia, \"Palatino Linotype\", serif); font-size: 1.65em; line-height: 1.22; color: #14493d; overflow-wrap: anywhere; } .st-flashcard-sent { margin: 0.25rem 0 0; padding: 0.48rem 0.72rem; border-radius: 0.65rem; background: #faf4e3; border: 1px solid #c5b493; color: #2b2118; font-size: 0.92em; line-height: 1.45; width: 100%; text-align: start; box-sizing: border-box; } .st-fc-mastered { background: #dff0e6; border-color: #2f6e59; color: #12453a; } .st-fc-tricky { background: #fbeccf; border-color: #9e6d24; color: #472e0b; } .st-wordwall-nav { display: flex; flex-wrap: wrap; align-items: center; gap: 0.45rem; } .st-wordwall-nav .st-btn, .st-wordwall-dialog .st-audio-btn { min-height: 44px; min-width: 44px; transition: none; } .st-ww-count { min-height: 44px; display: inline-flex; align-items: center; padding: 0.25rem 0.72rem; } .st-shell[data-st-dusk=\"1\"] .st-ww-filter-btn { background: #152521; border-color: #5b7c71; color: #eef5f1; } .st-shell[data-st-dusk=\"1\"] .st-ww-filter-btn[aria-pressed=\"true\"] { background: #8ee0c6; border-color: #c2f2e2; color: #0d211c; } .st-shell[data-st-dusk=\"1\"] .st-flashcard { background: #1b2f2a; border-color: #5a7b71; color: #eef5f1; } .st-shell[data-st-dusk=\"1\"] .st-flashcard.is-flipped { background: #16332c; border-color: #8fd3be; } .st-shell[data-st-dusk=\"1\"] .st-flashcard-word { color: #b4eedb; } .st-shell[data-st-dusk=\"1\"] .st-flashcard-sent { background: #132520; border-color: #4f7b6d; color: #eef5f1; } .st-shell[data-st-dusk=\"1\"] .st-fc-mastered { background: #1f4539; border-color: #7ccfb5; color: #e6fff6; } .st-shell[data-st-dusk=\"1\"] .st-fc-tricky { background: #4b3812; border-color: #d6ac50; color: #fff6dc; } .st-shell[data-st-dusk=\"1\"] .st-wordwall-nav .st-btn-primary { background: #145c4e; color: #ffffff; border-color: #6bc4ad; } @media (max-width: 480px) { .st-flashcard { padding: 0.85rem 0.8rem; } .st-wordwall-nav .st-btn { flex: 1 1 auto; } } @media (forced-colors: active) { .st-ww-filter-btn, .st-flashcard, .st-flashcard-sent, .st-fc-mastered, .st-fc-tricky { border-color: CanvasText; } } .st-ww-session-pill { min-height: 44px; display: inline-flex; align-items: center; padding: 0.25rem 0.72rem; background: #faf4e3; border: 1.5px solid #9e8c70; color: #2b2118; } .st-ww-session-pill.is-complete { background: #dff0e6; border-color: #2f6e59; color: #12453a; } .st-ww-selfcheck { display: flex; flex-wrap: wrap; justify-content: center; gap: 0.5rem; width: 100%; margin-top: 0.35rem; } .st-ww-gotit-btn, .st-ww-again-btn { min-height: 44px; min-width: 44px; padding: 0.42rem 0.88rem; font-weight: 700; transition: none; } .st-ww-gotit-btn { background: #e1f2e9; border-color: #256451; color: #104538; } .st-ww-gotit-btn[aria-pressed=\"true\"] { background: #146153; border-color: #0e4a3f; color: #fffdf6; } .st-ww-again-btn { background: #fbf1d9; border-color: #9e6d24; color: #4a300c; } .st-ww-again-btn[aria-pressed=\"true\"] { background: #7c5214; border-color: #5b3b0d; color: #fffdf6; } .st-listen-filterbar { display: flex; flex-wrap: wrap; align-items: center; gap: 0.45rem; margin: 0.45rem 0 0.55rem; } .st-listen-search { flex: 1 1 13rem; min-width: 0; min-height: 44px; padding: 0.42rem 0.72rem; border: 1.5px solid #8a7c66; border-radius: 0.65rem; background: #fffdf8; color: #1f3d34; font: inherit; font-size: 0.92em; } .st-listen-search::placeholder { color: #574d40; } .st-listen-unread-btn { min-height: 44px; min-width: 44px; padding: 0.4rem 0.8rem; background: #fffdf8; border: 1.5px solid #8d7a5e; color: #213d34; font-weight: 650; transition: none; } .st-listen-unread-btn[aria-pressed=\"true\"] { background: #146153; border-color: #0e4a3f; color: #fffdf6; } .st-listen-match-count { min-height: 44px; display: inline-flex; align-items: center; padding: 0.25rem 0.7rem; } .st-listen-empty { margin: 0.35rem 0 0.55rem; padding: 0.55rem 0.78rem; border: 1.5px dashed #8a7357; border-radius: 0.7rem; background: #faf4e3; color: #2b2118; } .st-shell[data-st-dusk=\"1\"] .st-ww-session-pill { background: #1e322d; border-color: #5a7b70; color: #edf5f0; } .st-shell[data-st-dusk=\"1\"] .st-ww-session-pill.is-complete { background: #1f4539; border-color: #7ccfb5; color: #e6fff6; } .st-shell[data-st-dusk=\"1\"] .st-ww-gotit-btn { background: #1a3b31; border-color: #6bc4ad; color: #e6fff6; } .st-shell[data-st-dusk=\"1\"] .st-ww-gotit-btn[aria-pressed=\"true\"] { background: #8ee0c6; border-color: #c2f2e2; color: #0d211c; } .st-shell[data-st-dusk=\"1\"] .st-ww-again-btn { background: #3d2e11; border-color: #d6ac50; color: #fff6dc; } .st-shell[data-st-dusk=\"1\"] .st-ww-again-btn[aria-pressed=\"true\"] { background: #f0c969; border-color: #ffe39e; color: #261905; } .st-shell[data-st-dusk=\"1\"] .st-listen-search { background: #152521; border-color: #5b7c71; color: #eef5f1; } .st-shell[data-st-dusk=\"1\"] .st-listen-search::placeholder { color: #b7cfc5; } .st-shell[data-st-dusk=\"1\"] .st-listen-unread-btn { background: #152521; border-color: #5b7c71; color: #eef5f1; } .st-shell[data-st-dusk=\"1\"] .st-listen-unread-btn[aria-pressed=\"true\"] { background: #8ee0c6; border-color: #c2f2e2; color: #0d211c; } .st-shell[data-st-dusk=\"1\"] .st-listen-empty { background: #1b2f2a; border-color: #5a7b71; color: #eef5f1; } @media (max-width: 480px) { .st-ww-selfcheck .st-btn, .st-listen-unread-btn { flex: 1 1 auto; } } @media (forced-colors: active) { .st-ww-session-pill, .st-ww-gotit-btn, .st-ww-again-btn, .st-listen-search, .st-listen-unread-btn, .st-listen-empty { border-color: CanvasText; } } .st-wordwall-modes { display: inline-flex; flex-wrap: wrap; gap: 0.4rem; margin: 0 0 0.55rem; } .st-ww-mode-btn { min-height: 44px; min-width: 44px; padding: 0.38rem 0.9rem; background: #fffdf8; border: 1.5px solid #8d7a5e; color: #213d34; font-weight: 700; transition: none; } .st-ww-mode-btn[aria-pressed=\"true\"] { background: #146153; border-color: #0e4a3f; color: #fffdf6; } .st-ww-quiz-card { cursor: default; } .st-ww-quiz-prompt { display: grid; justify-items: center; text-align: center; gap: 0.55rem; } .st-ww-quiz-prompt > .st-math-visual-wrap { width: 100%; text-align: start; box-sizing: border-box; } .st-ww-quiz-clue { margin: 0; padding: 0.55rem 0.85rem; border-radius: 0.7rem; border: 1.5px solid #c5b493; background: #faf4e3; color: #1f3d34; font-size: 1.02em; line-height: 1.45; width: 100%; text-align: start; box-sizing: border-box; } .st-ww-quiz-tools { justify-content: center; } .st-ww-quiz-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 0.55rem; } .st-ww-quiz-opt { min-height: 48px; padding: 0.5rem 0.78rem; display: flex; align-items: center; gap: 0.55rem; text-align: start; justify-content: flex-start; background: #fffdf8; border: 1.5px solid #8d7a5e; color: #1f3d34; font-weight: 700; transition: none; } .st-ww-quiz-opt-lbl { flex: 1 1 auto; overflow-wrap: anywhere; } .st-ww-quiz-opt[data-st-tried=\"1\"] { opacity: 1; background: #f4efe3; border-style: dashed; border-color: #7c6d58; color: #3a3126; } .st-ww-quiz-opt.is-correct, .st-ww-quiz-opt.is-correct:disabled { opacity: 1; background: #dff0e6; border-color: #146153; color: #104538; } .st-ww-quiz-feedback { padding: 0.65rem 0.85rem; border-radius: 0.75rem; border: 1.5px solid #8aa89c; background: #f3faf6; color: #163a31; display: grid; gap: 0.5rem; } .st-ww-quiz-feedback.is-hint { border-color: #b88b3b; background: #fdf6e3; color: #3d2809; } .st-ww-quiz-feedback .st-copy { margin: 0; color: inherit; } .st-listen-surprise-btn { min-height: 44px; min-width: 44px; padding: 0.4rem 0.8rem; background: #fbf1d9; border: 1.5px solid #9e6d24; color: #4a300c; font-weight: 700; transition: none; } .st-shell[data-st-dusk=\"1\"] .st-ww-mode-btn { background: #152521; border-color: #5b7c71; color: #eef5f1; } .st-shell[data-st-dusk=\"1\"] .st-ww-mode-btn[aria-pressed=\"true\"] { background: #8ee0c6; border-color: #c2f2e2; color: #0d211c; } .st-shell[data-st-dusk=\"1\"] .st-ww-quiz-clue { background: #132520; border-color: #4f7b6d; color: #eef5f1; } .st-shell[data-st-dusk=\"1\"] .st-ww-quiz-opt { background: #152521; border-color: #5b7c71; color: #eef5f1; } .st-shell[data-st-dusk=\"1\"] .st-ww-quiz-opt[data-st-tried=\"1\"] { background: #233630; border-color: #8aa39a; color: #edf4f0; } .st-shell[data-st-dusk=\"1\"] .st-ww-quiz-opt.is-correct, .st-shell[data-st-dusk=\"1\"] .st-ww-quiz-opt.is-correct:disabled { background: #1f4539; border-color: #7ccfb5; color: #e6fff6; } .st-shell[data-st-dusk=\"1\"] .st-ww-quiz-feedback { background: #1a332d; border-color: #5b8c7c; color: #eef5f1; } .st-shell[data-st-dusk=\"1\"] .st-ww-quiz-feedback.is-hint { background: #3d2e11; border-color: #d6ac50; color: #fff6dc; } .st-shell[data-st-dusk=\"1\"] .st-ww-quiz-feedback .st-btn-primary { background: #145c4e; color: #ffffff; border-color: #6bc4ad; } .st-shell[data-st-dusk=\"1\"] .st-listen-surprise-btn { background: #3d2e11; border-color: #d6ac50; color: #fff6dc; } @media (max-width: 480px) { .st-ww-quiz-grid { grid-template-columns: 1fr; } .st-listen-surprise-btn { flex: 1 1 auto; } } @media (forced-colors: active) { .st-ww-mode-btn, .st-ww-quiz-clue, .st-ww-quiz-opt, .st-ww-quiz-feedback, .st-listen-surprise-btn { border-color: CanvasText; } } .st-ww-match-wrap { cursor: default; } .st-ww-match-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 0.55rem; } .st-ww-match-card { min-height: 88px; padding: 0.55rem 0.5rem; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 0.25rem; text-align: center; border-radius: 0.85rem; border: 2px solid #8a7357; transition: none; } .st-ww-match-card.is-down { background: #f6eedb; color: #2b2118; border-style: dashed; } .st-ww-match-card.is-open { background: #fffdf8; border-color: #146153; color: #14493d; } .st-ww-match-card.is-matched, .st-ww-match-card.is-matched:disabled { opacity: 1; background: #dff0e6; border-color: #256451; color: #104538; } .st-ww-match-card.is-mismatch { background: #fdf2d6; border-color: #9e6d24; color: #4a300c; } .st-ww-match-num { font-size: 1.25em; font-weight: 800; color: #14493d; } .st-ww-match-back-lbl { font-size: 0.74em; font-weight: 650; color: #4d4234; } .st-ww-match-tag { font-size: 0.7em; font-weight: 800; text-transform: uppercase; letter-spacing: 0.05em; color: #4d4234; } .st-ww-match-text { font-size: 0.86em; font-weight: 700; line-height: 1.3; overflow-wrap: anywhere; } .st-ww-match-footer { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 0.5rem; padding: 0.55rem 0.75rem; border-radius: 0.7rem; border: 1.5px solid #c5b493; background: #faf4e3; color: #1f3d34; } .st-ww-match-footer .st-copy { margin: 0; flex: 1 1 12rem; color: inherit; } .st-ww-match-footer .st-btn { min-height: 44px; min-width: 44px; transition: none; } .st-shell[data-st-dusk=\"1\"] .st-ww-match-card.is-down { background: #172924; border-color: #5b7c71; color: #eef5f1; } .st-shell[data-st-dusk=\"1\"] .st-ww-match-num { color: #a9e5d1; } .st-shell[data-st-dusk=\"1\"] .st-ww-match-back-lbl, .st-shell[data-st-dusk=\"1\"] .st-ww-match-tag { color: #d6e4dc; } .st-shell[data-st-dusk=\"1\"] .st-ww-match-card.is-open { background: #1c3a32; border-color: #8ee0c6; color: #f3faf6; } .st-shell[data-st-dusk=\"1\"] .st-ww-match-card.is-matched, .st-shell[data-st-dusk=\"1\"] .st-ww-match-card.is-matched:disabled { background: #1f4539; border-color: #7ccfb5; color: #e6fff6; } .st-shell[data-st-dusk=\"1\"] .st-ww-match-card.is-mismatch { background: #3d2e11; border-color: #d6ac50; color: #fff6dc; } .st-shell[data-st-dusk=\"1\"] .st-ww-match-card.is-mismatch .st-ww-match-tag { color: #ffe8ad; } .st-shell[data-st-dusk=\"1\"] .st-ww-match-footer { background: #132520; border-color: #4f7b6d; color: #eef5f1; } .st-shell[data-st-dusk=\"1\"] .st-ww-match-footer .st-btn-primary { background: #145c4e; color: #ffffff; border-color: #6bc4ad; } @media (max-width: 560px) { .st-ww-match-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } } @media (forced-colors: active) { .st-ww-match-card, .st-ww-match-footer { border-color: CanvasText; } } .st-ww-build-card { cursor: default; } .st-ww-build-slots { display: flex; flex-wrap: wrap; justify-content: center; gap: 0.45rem; padding: 0.65rem 0.75rem; border-radius: 0.85rem; border: 1.5px solid #c5b493; background: #faf4e3; } .st-ww-build-slot { min-width: 46px; min-height: 46px; padding: 0.35rem 0.65rem; border-radius: 0.6rem; border: 2px dashed #8a7357; background: #fffdf8; color: #4d4234; font-size: 1.15em; font-weight: 800; display: inline-flex; align-items: center; justify-content: center; } .st-ww-build-slot.is-next { border-color: #146153; box-shadow: 0 0 0 2px rgba(20, 97, 83, 0.25); } .st-ww-build-slot.is-filled { border-style: solid; border-color: #146153; background: #eef8f3; color: #104538; } .st-ww-build-slot.is-solved { background: #dff0e6; border-color: #146153; color: #104538; } .st-ww-build-bank { display: flex; flex-wrap: wrap; justify-content: center; gap: 0.48rem; } .st-ww-tile-btn { min-width: 48px; min-height: 46px; padding: 0.38rem 0.82rem; font-size: 1.08em; font-weight: 800; background: #fffdf8; border: 2px solid #8a7357; color: #14493d; transition: none; } .st-ww-tile-btn.is-used, .st-ww-tile-btn:disabled { opacity: 1; background: #ece5d5; border-style: dashed; border-color: #9e8c70; color: #5b4e3e; } .st-ww-build-tools { justify-content: center; } .st-ww-build-tools .st-btn { min-height: 44px; min-width: 44px; transition: none; } .st-wordwall-prints { margin-top: 0.65rem; padding: 0.6rem 0.78rem; border-radius: 0.85rem; border: 1.5px solid #cbbda2; background: #fbf6e8; display: grid; gap: 0.42rem; } .st-wordwall-prints-lbl { font-size: 0.82em; font-weight: 750; color: #3d3123; } .st-wordwall-prints-row .st-btn { min-height: 44px; min-width: 44px; transition: none; } .st-shell[data-st-dusk=\"1\"] .st-ww-build-slots { background: #132520; border-color: #4f7b6d; } .st-shell[data-st-dusk=\"1\"] .st-ww-build-slot { background: #1b2f2a; border-color: #6b8d81; color: #d6e4dc; } .st-shell[data-st-dusk=\"1\"] .st-ww-build-slot.is-next { border-color: #8ee0c6; box-shadow: 0 0 0 2px rgba(142, 224, 198, 0.35); } .st-shell[data-st-dusk=\"1\"] .st-ww-build-slot.is-filled, .st-shell[data-st-dusk=\"1\"] .st-ww-build-slot.is-solved { background: #1f4539; border-color: #7ccfb5; color: #e6fff6; } .st-shell[data-st-dusk=\"1\"] .st-ww-tile-btn { background: #152521; border-color: #6bc4ad; color: #eef5f1; } .st-shell[data-st-dusk=\"1\"] .st-ww-tile-btn.is-used, .st-shell[data-st-dusk=\"1\"] .st-ww-tile-btn:disabled { background: #1d2d28; border-color: #5b746a; color: #aac0b6; } .st-shell[data-st-dusk=\"1\"] .st-wordwall-prints { background: #162621; border-color: #4f6e64; } .st-shell[data-st-dusk=\"1\"] .st-wordwall-prints-lbl { color: #d6e4dc; } @media (max-width: 480px) { .st-wordwall-prints-row .st-btn, .st-ww-build-tools .st-btn { flex: 1 1 auto; } } @media (forced-colors: active) { .st-ww-build-slots, .st-ww-build-slot, .st-ww-tile-btn, .st-wordwall-prints { border-color: CanvasText; } } .st-adv-editor { --adv-paper: #fffdf7; --adv-tint: #e4f2ec; --adv-edge: #c8bca7; --adv-mark: #14594d; --adv-solid: #146153; --adv-line: #81745d; --adv-muted: #4b5a4e; --adv-focus: #0b57d0; overflow-wrap: anywhere; } body.st-page:has(.st-shell[data-st-dusk=\"1\"]) .st-adv-editor { --adv-paper: #192722; --adv-tint: #233e35; --adv-edge: #4b6c60; --adv-mark: #9de5cf; --adv-solid: #176958; --adv-line: #7a9e92; --adv-muted: #c5d8cc; --adv-focus: #ffdc7d; } .st-adv-body { container-type: inline-size; display: grid; grid-template-columns: minmax(0, 1fr); gap: .75rem; padding-block-start: .25rem; } .st-adv-body p { margin: 0; } .st-adv-body :is(button, input, select, textarea, summary):focus-visible { outline: 3px solid var(--adv-focus); outline-offset: 2px; } .st-adv-badge:not(:empty) { display: inline-block; max-width: 100%; margin-inline-start: .35rem; padding: .1rem .55rem; border-radius: .5rem; background: var(--adv-tint); color: var(--adv-mark); font: 600 .85rem/1.5 system-ui, sans-serif; } .st-adv-row { display: flex; flex-wrap: wrap; gap: .5rem; } .st-adv-button, .st-adv-check { display: flex; align-items: center; gap: .5rem; min-width: 0; min-height: 44px; max-width: 100%; padding: .45rem .7rem; border: 1px solid var(--adv-line); border-radius: .6rem; background: var(--adv-paper); color: var(--adv-mark); text-align: start; font: inherit; font-weight: 650; line-height: 1.35; cursor: pointer; } .st-adv-check input { flex: none; width: 1.2rem; height: 1.2rem; margin: 0; accent-color: var(--adv-solid); } .st-adv-button:hover, .st-adv-check:hover, .st-adv-check:has(input:checked) { background: var(--adv-tint); } .st-adv-button[aria-pressed=\"true\"] { color: #fff; background: var(--adv-solid); border-color: var(--adv-mark); } .st-adv-field { display: grid; gap: .25rem; min-width: 0; grid-template-columns: minmax(0, 1fr); } .st-adv-field label { font-weight: 650; } .st-adv-field :is(input, textarea, select) { box-sizing: border-box; width: 100%; min-width: 0; min-height: 44px; padding: .45rem .55rem; border: 1px solid var(--adv-line); border-radius: .5rem; background: var(--adv-paper); color: inherit; font: inherit; } .st-adv-field textarea { resize: vertical; } .st-adv-field textarea::placeholder { color: var(--adv-muted); opacity: 1; } .st-adv-note { color: var(--adv-muted); font-size: .9em; } .st-adv-board { display: grid; gap: .35rem; grid-template-columns: minmax(0, 1fr); padding-block-start: .75rem; border-top: 1px solid var(--adv-edge); } .st-adv-title { color: var(--adv-mark); font: 700 1.3em/1.2 Georgia, serif; } .st-adv-stops { display: grid; grid-template-columns: minmax(0, 1fr); gap: .8rem; padding: 0; margin: .35rem 0 0; list-style: none; } .st-adv-stop { position: relative; display: flex; flex-direction: column; gap: .65rem; padding: .8rem; border: 1px solid var(--adv-edge); background: var(--adv-paper); border-radius: .75rem; min-width: 0; } .st-adv-stop + .st-adv-stop::before { position: absolute; content: \"\"; inset-inline-start: 2rem; inset-block-end: 100%; height: calc(.8rem + 2px); border-inline-start: 2px dashed var(--adv-line); } .st-adv-stop-head { display: flex; flex-wrap: wrap; align-items: center; gap: .5rem; color: var(--adv-mark); line-height: 1.25; } .st-adv-picture .st-mina-harbor { display: block; width: 100%; height: auto; border-radius: .45rem; aspect-ratio: 820 / 230; } .st-adv-number { display: grid; place-items: center; width: 2.15em; height: 2.15em; border-radius: 50%; color: #fff; background: var(--adv-solid); font-weight: 750; } .st-adv-place { display: block; color: var(--adv-muted); font-size: .88em; } .st-adv-choices { display: grid; grid-template-columns: minmax(0, 1fr); gap: .5rem; } .st-adv-letter { padding-inline-end: .4em; border-inline-end: 1px solid currentColor; } .st-adv-outcome { background: var(--adv-tint); border-inline-start: 3px solid var(--adv-mark); border-radius: .2rem .55rem .55rem .2rem; padding: .6rem; } .st-adv-outcome strong { color: var(--adv-mark); } .st-adv-retell { font-style: italic; } .st-adv-fold { margin-block-start: auto; border-top: 1px solid var(--adv-edge); } .st-adv-fold > summary { box-sizing: border-box; min-height: 44px; padding-block: .65rem; color: var(--adv-mark); font-weight: 650; cursor: pointer; } .st-adv-fold > summary:hover { text-decoration: underline; } .st-adv-fold .st-adv-field + .st-adv-field { margin-block-start: .65rem; } .st-adv-settings { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 15rem), 1fr)); gap: .6rem; } .st-adv-notebook .st-adv-title { font-family: system-ui, sans-serif; } .st-adv-notebook .st-adv-number { border-radius: .3rem; } .st-adv-notebook .st-adv-stop { border-radius: .25rem; border-block-start: .25rem solid var(--adv-mark); } .st-adv-large { font-size: 1.18em; } .st-adv-spaced { letter-spacing: .06em; word-spacing: .12em; line-height: 1.75; } .st-adv-calm .st-adv-stop + .st-adv-stop::before { content: none; } .st-adv-calm .st-adv-outcome { background: transparent; } @container (min-width: 46rem) { .st-adv-stops { grid-template-columns: repeat(3, minmax(0, 1fr)); } .st-adv-stop + .st-adv-stop::before { inset-inline: auto 100%; inset-block: 1.9rem auto; width: calc(.8rem + 2px); height: 0; border-inline-start: none; border-block-start: 2px dashed var(--adv-line); } } @container (max-width: 22rem) { .st-adv-stop { padding: .55rem; } .st-adv-row > * { width: 100%; } } @media (forced-colors: active) { .st-adv-button[aria-pressed=\"true\"] { outline: 3px double Highlight; outline-offset: -5px; } .st-adv-number { border: 1px solid currentColor; } } .st-shell .st-mina-harbor { display:block; width:100%; height:auto; border-radius:1rem; background:#acd2d0; } .st-shell .st-harbor-cover, .st-shell .st-harbor-waypoint { display:block; overflow:hidden; } .st-harbor-cover .st-companion-greet-btn { display:block; width:100%; min-height:0; border-radius:0; } .st-ferry-lessons { display:grid; gap:.65em; margin-top:.7em; } .st-shell .st-ferry-lessons .st-btn { display:grid; justify-content:stretch; text-align:start; gap:.2em; white-space:normal; margin:0; padding:.75em 1em; line-height:1.35; } .st-ferry-lessons span { font-weight:400; } .st-shell [data-st-action=\"ferry-lessons\"]::before { content:\"\"; display:inline-block; width:1em; height:1em; margin-inline-end:.45em; background:linear-gradient(90deg, currentColor .14em, #e2a522 .14em); clip-path:polygon(0 0,100% 12%,75% 35%,100% 55%,15% 55%,15% 100%,0 100%); } .st-harbor-cover .st-companion-greet-btn .st-mina-harbor, .st-harbor-waypoint .st-mina-harbor { border-radius:0; } .st-harbor-cover .st-greet-tag { left:auto; right:1em; bottom:.8em; transform:none; } .st-harbor-cover .st-speech, .st-harbor-waypoint .st-speech { max-width:58rem; margin-inline:auto; } .st-harbor-cover .st-visitor-note, .st-neighbor-memory { margin:0 0 .5em; line-height:1.45; } .st-harbor-cover .st-visitor-note { font-size:1.08em; font-weight:500; } .st-neighbor-memory { border-inline-start:3px solid var(--st-warm); padding-inline-start:.8em; color:var(--st-muted); } .st-harbor-waypoint .st-traveler-choice { margin:.65em 0; } .st-harbor-waypoint .st-traveler-options { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); } .st-route-compact > svg { display:none; } .st-switch-route { margin-block:.55em; } .st-switch-route summary, .st-paused summary, .st-explore > summary { cursor:pointer; font-weight:650; padding:.65em .25em; color:var(--st-accent); } .st-code-label { display:grid; gap:.35em; max-width:24em; margin:1em 0; font-weight:bold; } .st-code-input, .st-retell-text { padding:.75em; font:inherit; color:var(--st-ink); background:var(--st-bg); border:1px solid var(--st-border); border-radius:.6em; } .st-shell .st-save-notice { border-inline-start:4px solid #99431a; padding:1em; color:#6b321f; background:#ffe7ce; } .st-mission-strip, .st-predict, .st-response-options, .st-fraction-controls { display:flex; flex-wrap:wrap; align-items:center; gap:.5em; } .st-mission-strip { margin-block:-.2em; font-size:.92em; } .st-mission-strip > span { font-weight:650; color:var(--st-muted); padding:.32em .75em; border:1px dashed var(--st-border); border-radius:1em; } .st-mission-strip > .is-ready, .st-predict [aria-pressed=true], .st-response-options [aria-pressed=true] { color:var(--st-accent-ink); background:var(--st-accent); border-color:var(--st-accent); border-style:solid; } .st-chart-label { border-inline-start:1px solid currentColor; margin-inline-start:.5em; padding-inline-start:.5em; letter-spacing:.04em; } .st-mission-strip > button { margin-inline-start:auto; } .st-signal-decision:empty, .st-response-check .st-copy:empty { display:none; } .st-signal-decision, .st-response-check, .st-repair-label { margin-block:.7em; background:var(--st-card); border:1px solid var(--st-line); padding:1em; border-radius:.9em; } .st-predict { font-weight:600; margin-top:.45em; } .st-predict > span { margin-inline-end:.4em; } .st-shell .st-evidence-btn { flex:1; min-width:min(15em,100%); display:flex; gap:.7em; align-items:center; justify-content:flex-start; text-align:start; } .st-evidence-btn svg { flex-shrink:0; } .st-shell .st-traveler-prompt:focus { outline:3px solid var(--st-accent); outline-offset:4px; border-radius:.15em; } .st-signal-decision .st-copy, .st-response-check .st-copy { margin-block:.5em; } .st-shell .st-story-voice { min-height:2.5rem; margin-block:.2em; } .st-waypoint .st-pause { margin:.45em .5em; } .st-signal-word { display:flex; align-items:center; gap:.55em; max-width:100%; width:fit-content; padding:.25em .65em; margin-block:.25em; font-size:1.55em; font-weight:750; } [data-st-signal-task=\"gold-pennant\"] .st-signal-word { border-inline-start:.2em solid #80562a; padding-inline-end:1.55em; background:#ffdf8a; color:#332613; clip-path:polygon(0 0, 100% 0, calc(100% - .9em) 50%, 100% 100%, 0 100%); } [data-st-signal-task=\"brass-whistle\"] .st-signal-word { border-block:1px solid currentColor; } [data-st-signal-task=\"brass-whistle\"] .st-signal-word::before { content:\"\"; width:.13em; height:1.15em; margin-inline:.5em; background:currentColor; border-radius:1em; box-shadow:-.22em 0 0 -.015em currentColor,.22em 0 0 -.015em currentColor, -.44em 0 0 -.04em currentColor,.44em 0 0 -.04em currentColor; } [data-st-signal-task=\"gold-pennant\"] .st-fraction-strip > .st-striped { background:repeating-linear-gradient(125deg,#9b5d10 0,#9b5d10 7px,#ffda70 7px,#ffda70 10px); } @media (forced-colors: active) { .st-shell .st-fraction-strip > .st-striped { background:Highlight; forced-color-adjust:none; border-color:CanvasText; } [data-st-signal-task=\"gold-pennant\"] .st-signal-word { clip-path:none; border:2px solid CanvasText; } } .st-fraction-board { margin-block:.7em; width:100%; min-width:0; container:st-strip / inline-size; } .st-fraction-strip { width:100%; display:flex; align-items:stretch; height:2.65em; min-height:42px; outline:2px solid var(--st-ink); outline-offset:0; border-radius:.32rem; overflow:hidden; margin-block:.8em; } .st-shell .st-fraction-strip > * { flex:1 1 0; min-width:0; min-height:0; padding:0; margin:0; border:0; border-inline-start:1px solid var(--st-ink); background:var(--st-card); border-radius:0; box-shadow:none; } .st-fraction-strip > :first-child { border-inline-start:0; } .st-shell .st-fraction-strip > .st-striped { background:repeating-linear-gradient(125deg,#176559 0,#176559 7px,#308576 7px,#308576 10px); } .st-fraction-strip.st-many-parts { display:none; } @container st-strip (min-width:400px) { .st-fraction-strip.st-many-parts { display:flex; } .st-fraction-strip.st-fraction-overview { display:none; } } .st-fraction-builder button { cursor:pointer; } .st-shell .st-fraction-builder button:focus-visible { outline:3px solid #dd7713; outline-offset:-4px; box-shadow:inset 0 0 0 6px white; } .st-fraction-controls { justify-content:space-between; } .st-fraction-count { font-weight:bold; } .st-fraction-caption { font-size:.93em; margin:.6em 0 0; color:var(--st-muted); } .st-shell[data-st-style=\"field\"] { border-radius:.7em; box-shadow:none; --st-accent:#174e68; } .st-shell[data-st-style=\"field\"] :is(.st-title, .st-prompt) { font-family:var(--st-type); font-weight:700; } .st-shell[data-st-style=\"field\"]:not([data-st-dusk=\"1\"]) { --st-bg:#f6f8f7; --st-card:#fff; --st-line:#b5c5cd; --st-ink:#173244; --st-muted:#374f5b; --st-border:#546c79; } .st-shell[data-st-style=\"field\"] :is(.st-companion-biome-note,.st-pip-host) { display:none; } .st-field-observation:not([hidden]) { margin-block:.6em; padding:.75em 1em; border-inline-start:4px solid currentColor; background:var(--st-paper); } .st-field-observation .st-copy { margin:.25em 0 0; } .st-fraction-adjust { display:flex; flex-wrap:wrap; gap:.5em; } .st-shell .st-fraction-adjust .st-btn { min-height:44px; min-width:6em; } .st-fraction-adjust [aria-disabled=\"true\"] { border-style:dashed; cursor:default; } .st-shell[data-st-style=\"field\"] :is(.st-cottage-header,.st-speech,.st-reward-box,.st-dialog) { background:var(--st-card); } .st-shell[data-st-style=\"field\"] .st-mission-strip > span { border-radius:.2em; } .st-shell .st-dialog:has(.st-fraction-board) .st-pip-host { display:none; } .st-shell .st-dialog:has(.st-fraction-board) .st-speech { width:100%; } @media (max-width:40rem) { .st-harbor-waypoint .st-traveler-options { grid-template-columns:1fr; } .st-shell .st-harbor-cover .st-greet-tag { position:static; display:block; font-size:.86em; border-radius:0; padding:.5em; } .st-shell .st-harbor-cover .st-visitor-row { align-items:flex-start; } .st-shell .st-mission-strip { gap:.3em; font-size:.86em; } .st-mission-strip > span { padding:.32em .5em; } .st-shell .st-waypoint .st-pause { margin-inline:0; width:100%; } .st-shell .st-harbor-waypoint .st-speech { padding:.85em; } .st-shell .st-signal-decision { padding:.6em; } .st-shell .st-harbor-waypoint .st-visitor-row { margin-block:.25em; } .st-shell .st-fraction-builder { min-height:50px; } } @media (forced-colors:active) { .st-shell .st-fraction-strip > .st-striped { background:Highlight; forced-color-adjust:none; } .st-fraction-strip > * { outline:1px solid CanvasText; } } .st-explore { background:var(--st-card); border:1px solid var(--st-line); border-radius:1em; margin:1em 0; } .st-explore > summary { padding:.95em 1.15em; color:var(--st-ink); } .st-explore[open] { padding:0 1em 1em; } .st-explore[open] > summary { padding-inline:.15em; } .st-explore .st-explore-actions { margin:0 0 .8em; } .st-shell .st-journey-actions .st-btn { min-height:3em; } .st-personal-shelf { padding:1em; margin-block:.8em; background:var(--st-card); border:1px solid var(--st-line); border-radius:.9em; } .st-own-art { display:flex; justify-content:center; margin-bottom:.65em; } .st-own-art > svg:not(.st-mina-harbor) { max-width:20em; max-height:14em; } .st-memory-tabs, .st-retell-pictures { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:.6em; } .st-memory-tabs .st-btn, .st-retell-options .st-btn { white-space:normal; } .st-memory-tabs [aria-pressed=\"true\"], .st-retell-options [aria-pressed=\"true\"] { color:var(--st-accent-ink); background:var(--st-accent); } .st-own-action { font-size:.96em; color:var(--st-muted); font-weight:bold; } .st-story-line { font-size:1.23em; line-height:1.55; margin-block:.7em; } .st-retell-options { margin:1em 0; padding:1em 0; border-block:1px solid var(--st-line); } .st-retell-options h4 { font-size:1.18em; margin:0 0 .4em; } .st-retell-activity:not(:empty) { margin-top:1em; } .st-retell-pictures .st-btn { padding:.25em; display:block; } .st-retell-pictures svg { display:block; width:100%; height:auto; } .st-retell-text { width:100%; } .st-own-story .st-story-voice { margin-top:.5em; } .st-shell .st-workshop[data-st-phase=\"my-story\"] { max-width:52rem; } .st-shell .st-progress-dialog .st-export-scope { font-weight:650; margin-top:.4em; } @media(max-width:38em) { .st-retell-pictures { grid-template-columns:1fr; } .st-memory-tabs > .st-btn { padding-inline:.25em; } .st-shell .st-journey-actions { display:flex; } .st-shell .st-journey-actions > .st-btn { flex:1 1 9rem; } .st-shell .st-journey-actions > .st-btn-primary { flex-basis:100%; } .st-shell .st-journey-actions > .st-btn-primary:only-child { font-size:1.08em; } } .st-shell .st-plant-row { display:grid; grid-template-columns:auto minmax(0,1fr); align-items:center; gap:.7em; margin-block:.65em; padding:.78em .9em; border:1px solid var(--st-line); border-radius:.9em; background:var(--st-card); } .st-plant-info { text-align:start; overflow-wrap:anywhere; } .st-plant-info .st-copy { margin:.25em 0; } .st-shell .st-plant-info .st-btn-row { justify-content:flex-start; margin:.4em 0 0; } .st-shell .st-garden-plan { margin:.8em 0; text-align:start; } .st-garden-plan > summary { padding:.65em 0; font-weight:700; cursor:pointer; } .st-discoveries { padding:.9em; text-align:start; border:1px solid var(--st-line); border-radius:.75em; } .st-discoveries h4 { margin:0; } .st-shell .st-discoveries button, .st-workshop[data-st-phase^=review] .st-btn, .st-shell .st-workshop[data-st-phase^=bench] .st-btn { margin:.24em; } .st-shell .st-workshop:is([data-st-phase^=review],[data-st-phase^=bench],[data-st-phase=garden]) .st-workshop-body { padding:1em clamp(.7em,3vw,1.45em); overflow-wrap:anywhere; } .st-shell .st-review-choices, .st-shell .st-bench-row { flex-wrap:wrap; gap:.35em; margin:.65em 0; } .st-shell :is(.st-review-choices,.st-bench-row) .st-btn { min-height:44px; min-width:44px; white-space:normal; line-height:1.35; max-width:100%; } .st-shell .st-bench-built { min-height:2.6em; background:var(--st-card); border:1px dashed var(--st-border); border-radius:.4em; font-size:1.2em; font-weight:700; line-height:1.6; padding:.55em .75em; margin:.7em auto; } .st-shell .st-workshop .st-fraction-strip { width:100%; box-sizing:border-box; } .st-shell .st-workshop .st-fraction-tile { margin:0; } .st-shell .st-workshop .st-fraction-controls button { max-width:100%; } .st-shell .st-workshop[data-st-phase^=bench] h4 { margin:1.15em 0 .25em; } @media(max-width:440px) { .st-shell .st-plant-row { grid-template-columns:2.2em minmax(0,1fr); padding:.6em; } .st-shell .st-plant-row svg { max-width:100%; } .st-shell .st-review-choices > .st-btn { flex:1 1 100%; margin:.1em 0; } .st-shell .st-plant-row .st-btn { width:100%; } } .st-shell .st-wheelhouse { display:block; width:100%; height:auto; max-width:44rem; border-radius:1em; margin:.8em auto; } .st-shell .st-helm-choices { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:.55em; margin:.65em 0; } .st-shell .st-helm-choices > .st-btn { width:100%; min-height:3.5em; } .st-shell .st-retell-activity > .st-story-line:focus { outline:2px solid var(--st-accent); outline-offset:3px; } .st-shell .st-first-idea, .st-shell .st-journal-strategy { padding-inline-start:.8em; border-inline-start:.22em solid var(--st-accent); margin:.5em 0; } @media (max-width:500px) { .st-shell .st-helm-choices { grid-template-columns:1fr; } .st-shell .st-helm-choices > .st-btn { min-height:44px; } } .st-adv-picture .st-village-scene, .st-shell .st-village-scene, .st-shell .st-own-art > .st-village-scene, .st-shell .st-harbor-waypoint > .st-village-scene { display:block; width:100%; height:auto; max-height:none; max-width:none; background:#aed4d4; border-radius:1rem; overflow:hidden; aspect-ratio:820 / 230; } .st-shell .st-harbor-cover .st-companion-greet-btn > .st-village-scene, .st-shell .st-harbor-waypoint > .st-village-scene { border-radius:0; } .st-shell .st-village-scene + .st-mission-strip { font-size:.88em; line-height:1.35; } .st-shell .st-village-scene + .st-mission-strip > span { flex:1 1 8em; text-align:center; } .st-shell .st-village-board { display:grid; grid-template-columns:minmax(0,1fr); gap:.45em; justify-items:center; margin:.65em 0 .2em; } .st-village-model { display:block; width:min(100%,24em); } .st-village-board[data-st-board-kind=\"bram\"] .st-village-model { max-width:22em; } .st-village-board[data-st-board-kind=\"bram\"]:not(:has(.st-clock-captions)) .st-village-model { max-width:17em; } .st-village-board[data-st-board-kind=\"linden\"] .st-village-model { max-width:21em; } .st-build-picture { display:block; width:100%; height:auto; overflow:visible; } .st-build-picture[data-st-study-model] { width: min(100%, 25rem); max-height: 13rem; } .st-shell .st-board-controls { display:flex; flex-wrap:wrap; gap:.34em; align-items:center; justify-content:center; max-width:100%; } .st-shell .st-board-controls .st-btn { margin:0; padding:.5em .8em; min-width:2.8em; min-height:44px; } .st-shell .st-board-controls [aria-disabled=\"true\"] { opacity:.75; border-style:dashed; cursor:default; } .st-board-status { display:block; font-weight:750; line-height:1.35; font-size:1.03em; padding:.25em .45em; font-variant-numeric:tabular-nums; } .st-village-word { font-size:1.6em; letter-spacing:.04em; font-weight:700; } .st-shell .st-village-board .st-fraction-caption { margin:0; } @media (max-width:560px) { .st-shell .st-board-controls .st-btn { padding:.42em .68em; } .st-shell .st-village-scene + .st-mission-strip > span { padding:.34em .44em; border-radius:.5em; } } @media (forced-colors:active) { .st-build-picture, .st-village-scene { forced-color-adjust:none; } .st-board-controls .st-btn[aria-disabled=\"true\"] { border-color:GrayText; } } .st-adv-starters { display:grid; gap:.65rem; margin-block:.5rem .85rem; } .st-adv-starters .st-adv-location { display:flex; gap:.5rem; flex-wrap:wrap; align-items:center; font-weight:700; } .st-adv-starters select { flex:1 1 14em; min-width:0; max-width:100%; } .st-adv-starters [data-st-starters][hidden] { display:none; } .st-adv-starters .st-adv-row { display:grid; grid-template-columns:repeat(auto-fit,minmax(min(11rem,100%),1fr)); align-items:stretch; } .st-adv-starters .st-adv-button { display:grid; gap:.3rem; align-content:start; text-align:start; white-space:normal; line-height:1.35; } .st-adv-subject { display:block; font-size:.85em; font-weight:550; } .st-village-map { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:.75em; } .st-shell .st-village-map .st-btn { display:grid; padding:0 0 .65em; overflow:hidden; gap:.24em; white-space:normal; margin:0; align-content:start; text-align:start; line-height:1.35; } .st-shell .st-village-map .st-btn > svg { width:100%; height:auto; border-radius:0; aspect-ratio:820/230; margin-bottom:.2em; } .st-village-map .st-btn > :is(strong,span,small) { padding-inline:.8em; } .st-visit-title { font-weight:450; } .st-shell .st-workshop .st-village-lessons { margin-block:.75em; } .st-shell [data-st-phase=\"village-lessons\"] .st-village-scene { margin-block:.45em; } @media (max-width:520px) { .st-shell .st-village-map { grid-template-columns:minmax(0,1fr); } .st-shell .st-village-map .st-btn { gap:.15em; } } .st-shell .st-dialog:has(.st-village-board) .st-pip-host { display:none; } .st-shell .st-dialog:has(.st-village-board) .st-speech { width:100%; } .st-clock-captions { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); width:min(100%,22em); align-items:end; gap:.25em; font-size:1em; text-align:center; font-weight:700; } .st-clock-captions > span { font-size:.92em; line-height:1.24; } .st-shell .st-stage:has(> .st-village-scene) .st-scene-head { scroll-margin-top:.75rem; } .st-shell .st-dialog:has(.st-village-board) + .st-choices { grid-template-columns:repeat(3,minmax(0,1fr)); gap:.55em; } .st-shell .st-dialog:has(.st-village-board) + .st-choices .st-choice { min-height:3.45em; } @media (max-width:34rem) { .st-shell .st-dialog:has(.st-village-board) + .st-choices .st-choice { padding-inline:.2em; } .st-shell .st-dialog:has(.st-village-board) + .st-choices .st-choice-key { display:none; } } @media (min-width:56rem) { .st-stage[data-st-view=\"trail\"]:has(> .st-dialog .st-village-board) { grid-template-columns:minmax(0,3.4fr) minmax(10em,1fr); align-items:center; } .st-shell .st-dialog:has(.st-village-board) + .st-choices { grid-template-columns:minmax(0,1fr); } .st-shell .st-dialog:has(.st-village-board) { padding:.85em 1.05em; } .st-shell .st-dialog:has(.st-village-board) .st-speech { display:grid; grid-template-columns:minmax(0,1fr) auto; gap:.2em .65em; align-items:center; } .st-shell .st-dialog:has(.st-village-board) .st-prompt { margin:0; } .st-shell .st-dialog .st-village-board { grid-column:1/-1; grid-template-columns:minmax(0,1.22fr) minmax(0,1fr); grid-auto-flow:row; align-items:center; gap:.4em .85em; margin:.55em 0 0; } .st-dialog .st-village-board > .st-village-model { grid-column:1; grid-row:1 / span 4; } .st-dialog .st-village-board:has(.st-clock-captions) > .st-village-model { grid-row:2 / span 3; align-self:start; } .st-dialog .st-village-board > .st-clock-captions { grid-column:1; grid-row:1; align-self:end; } .st-dialog .st-village-board > :is(.st-fraction-caption,.st-board-controls) { grid-column:2; text-align:center; } .st-dialog .st-village-board > .st-board-controls { row-gap:.42em; } .st-dialog .st-village-board > .st-choice-alternative { font-weight:650; } .st-dialog .st-village-board > .st-board-controls .st-btn { padding-inline:.65em; } .st-shell .st-village-scene ~ .st-dialog:not(:has(.st-village-board)) + .st-choices:not([data-st-length=\"long\"]):has(> :nth-child(3):last-child) { grid-template-columns:minmax(0,1fr); } } .st-workshop.st-listen-room { width: min(78em, calc(100vw - 1rem)); } .st-listen-room:not([data-st-listening^=\"read\"]):not([data-st-listening^=\"custom\"]) .st-listen-spread { max-width: 58em; margin-inline: auto; } .st-listen-room .st-reading-picture { max-width: calc(66vh * 300 / 164); } .st-listen-room .st-scene-enter { animation: st-scene-enter 420ms ease-out both; } @keyframes st-scene-enter { from { opacity: 0.25; transform: scale(1.014); } to { opacity: 1; transform: none; } } .st-shell[data-st-calm=\"1\"] .st-scene-enter, .st-shell[data-st-reduced-motion=\"1\"] .st-scene-enter { animation: none; } .st-listen-shelf-read { grid-template-columns: none; grid-auto-flow: column; grid-auto-columns: 11.4rem; gap: 0.7rem; padding: 0.3rem 0.3rem 0.7rem; margin-inline: -0.3rem; overflow-x: auto; overscroll-behavior-x: contain; scroll-padding-inline: 0.5rem; scrollbar-width: thin; scrollbar-color: #a08455 transparent; position: relative; } .st-listen-shelf .st-listen-pick.st-listen-pictured { position: relative; flex-direction: column; align-items: stretch; gap: 0; padding: 0 0 0.6rem; overflow: hidden; } .st-listen-cover { display: block; aspect-ratio: 300 / 164; background: linear-gradient(#cfe7ea, #e9ecc9); overflow: hidden; } .st-listen-cover[data-st-cover=\"math\"] { aspect-ratio: 300 / 118; } .st-listen-cover[hidden], .st-beat-thumb[hidden] { display: none; } .st-listen-cover img, .st-beat-thumb img { display: block; width: 100%; height: 100%; object-fit: cover; } .st-listen-cover img:not([src]), .st-beat-thumb img:not([src]) { visibility: hidden; } .st-listen-cover img { transition: transform 240ms ease; } .st-listen-pictured:hover .st-listen-cover img { transform: scale(1.05); } .st-shell[data-st-calm=\"1\"] .st-listen-cover img, .st-shell[data-st-reduced-motion=\"1\"] .st-listen-cover img { transform: none; transition: none; } .st-listen-pictured .st-listen-card-icon { width: 34px; height: 34px; flex: none; margin: -1.2rem 0 0.1rem 0.6rem; border: 3px solid #fffef9; position: relative; } .st-listen-pictured[aria-pressed=\"true\"] .st-listen-card-icon { border-color: #146153; } .st-listen-pictured .st-listen-card-text { padding-inline: 0.65rem; } .st-listen-pictured .st-listen-card-done { position: absolute; top: 0.4rem; inset-inline-end: 0.4rem; display: grid; place-items: center; width: 1.7rem; height: 1.7rem; border-radius: 50%; background: #146153; color: #fffdf5; box-shadow: 0 0 0 2px #fffef9; } .st-listen-pictured .st-listen-card-done[hidden] { display: none; } .st-shell[data-st-large-print=\"1\"] .st-listen-shelf.st-listen-shelf-read { grid-template-columns: none; grid-auto-columns: 15rem; } .st-storyboard:has(.st-beat-pictured) { display: grid; grid-template-columns: repeat(auto-fit, minmax(5.4rem, 1fr)); gap: 0.5rem; margin: 0.2rem 0 0.7rem; } .st-storyboard-beat.st-beat-pictured { position: relative; display: flex; flex-direction: column; align-items: stretch; justify-content: flex-start; gap: 0; padding: 0; border-width: 2px; border-radius: 0.7rem; overflow: hidden; text-align: center; font-size: 0.8em; } .st-beat-thumb { display: block; aspect-ratio: 300 / 164; background: #dfe9d8; overflow: hidden; } .st-beat-pictured .st-storyboard-num { position: absolute; top: 0.22rem; inset-inline-start: 0.22rem; box-shadow: 0 0 0 1.5px #5b4524; } .st-beat-pictured .st-storyboard-lbl { padding: 0.28rem 0.3rem 0.34rem; } .st-listen-room .st-listen-card .st-book-tools > [data-st-practice^=\"listen-read\"] { background: #146153; border-color: #0e4a3f; color: #fffdf5; padding-inline: 1.1em; } .st-listen-room .st-listen-card .st-book-tools > [data-st-practice^=\"listen-read\"]:hover { background: #0f4d42; } @media (min-width: 60rem) { .st-shell:not([data-st-large-print=\"1\"]) .st-listen-room[data-st-listening^=\"read\"] .st-listen-spread, .st-shell:not([data-st-large-print=\"1\"]) .st-listen-room[data-st-listening^=\"custom\"] .st-listen-spread { grid-template-columns: minmax(0, 1.42fr) minmax(0, 1fr); gap: 1.3em; } .st-shell:not([data-st-large-print=\"1\"]) .st-listen-room:is([data-st-listening^=\"math\"], [data-st-listening^=\"sentence\"]) .st-listen-spread { grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr); max-width: 74em; gap: 1.3em; } .st-listen-room .st-math-scene { max-width: 44rem; } .st-shell:not([data-st-large-print=\"1\"]) .st-listen-room[data-st-listening^=\"read\"] .st-listen-work, .st-shell:not([data-st-large-print=\"1\"]) .st-listen-room[data-st-listening^=\"custom\"] .st-listen-work { position: sticky; top: 0.6rem; } .st-shell:not([data-st-large-print=\"1\"]) .st-listen-room[data-st-listening^=\"read\"] .st-reading-lines .st-book-line { font-size: 1.14em; line-height: 1.5; } } .st-shell[data-st-large-print=\"1\"] .st-listen-room .st-reading-picture { max-width: calc(58vh * 300 / 164); } @media (max-width: 43rem) { .st-listen-room .st-reading-picture { max-width: 100%; border-radius: 0.6em; } .st-listen-shelf-read { grid-auto-columns: 10rem; } .st-listen-pictured .st-listen-card-sub { display: none; } .st-storyboard:has(.st-beat-pictured) { grid-template-columns: none; grid-auto-flow: column; grid-auto-columns: 5.9rem; padding: 0.25rem 0.25rem 0.5rem; overflow-x: auto; overscroll-behavior-x: contain; scrollbar-width: thin; } .st-listen-room[data-st-listening^=\"read\"] .st-listen-card .st-book-tools { flex-wrap: nowrap; justify-content: flex-start; overflow-x: auto; overscroll-behavior-x: contain; scrollbar-width: thin; padding: 0.35em 0.25em; } .st-listen-room[data-st-listening^=\"read\"] .st-listen-card .st-book-tools > * { flex: none; } } @media (min-width: 60rem) { .st-shell:not([data-st-large-print=\"1\"]) .st-echo-page:not(.st-echo-no-art) { grid-template-columns: minmax(0, 1.15fr) minmax(0, 1fr); } } .st-shell[data-st-dusk=\"1\"] .st-listen-pictured .st-listen-card-icon { border-color: #22382f; } @media (forced-colors: active) { .st-listen-cover, .st-beat-thumb { forced-color-adjust: none; } } @media (prefers-reduced-motion: reduce) { .st-listen-room .st-scene-enter { animation: none; } .st-listen-cover img { transition: none; } } .st-shell ::highlight(st-spoken-story) { background-color: #ffdc69; color: #132f31; text-decoration: underline; } @media (forced-colors: active) { .st-shell ::highlight(st-spoken-story) { background-color: Highlight; color: HighlightText; } } .st-shell[data-st-season=\"spring\"]:not([data-st-calm=\"1\"]):not([data-st-dusk=\"1\"]) { --st-bg: #f9fdf6; --st-line: #c7d9bf; --st-accent: #13624d; } .st-shell[data-st-season=\"summer\"]:not([data-st-calm=\"1\"]):not([data-st-dusk=\"1\"]) { --st-bg: #fffdf3; --st-line: #decfa9; --st-accent: #146153; } .st-shell[data-st-season=\"autumn\"]:not([data-st-calm=\"1\"]):not([data-st-dusk=\"1\"]) { --st-bg: #fdf7ec; --st-line: #d9bfa0; --st-accent: #7a4218; } .st-shell[data-st-season=\"winter\"]:not([data-st-calm=\"1\"]):not([data-st-dusk=\"1\"]) { --st-bg: #f6fafe; --st-line: #bfd0de; --st-accent: #1b506e; } .st-season-pill { display: inline-block; margin-inline-start: 0.4rem; margin-bottom: 0.35rem; background: #edf5f0; border: 1px solid #8eb09f; color: #163d33; } .st-shell[data-st-dusk=\"1\"] .st-season-pill { background: #1f332c; border-color: #4f7769; color: #e9f5ee; } .st-multistep-note { display: inline-block; margin: 0.2rem 0 0.5rem; background: #eef6f1; border: 1px solid #7ca895; color: #164438; } .st-crossover-shelf { margin-bottom: 0.65rem; } .st-crossover-art svg, .st-postcard-studio-art svg { display: block; width: 100%; max-width: 30rem; height: auto; border: 1.5px solid var(--st-border); border-radius: 0.75rem; margin: 0.5rem 0; } .st-postcard-studio { display: grid; gap: 0.55rem; } .st-postcard-gallery { margin-top: 0.5rem; } .st-postcard-saved-card { align-items: flex-start; } @media screen and (prefers-color-scheme: dark) { :root:not([data-udl-warm=\"1\"]):not([data-udl-hc=\"1\"]):not([data-theme=\"light\"]) :is(.st-page, .st-student) { color-scheme: dark; --ink: #eef4f1; --text: #e2ece7; --muted: #b4c7be; --bg: #101916; --surface: #172420; --card: #172420; --note: #1c2c27; --soft: #1c2c27; --line: #314b42; --line-strong: #6b8f82; --accent: #5eead4; --accent-dark: #2dd4bf; --accent-soft: #14332d; --on-accent: #06211c; } :root:not([data-udl-warm=\"1\"]):not([data-udl-hc=\"1\"]):not([data-theme=\"light\"]) :is(.st-page, .st-student) :is(.st-shell, .st-shell[data-st-season], .st-foot-row) { --st-bg: #131f1b; --st-card: #192823; --st-ink: #eef4f1; --st-muted: #b4c7be; --st-accent: #5eead4; --st-accent-ink: #06211c; --st-warm: #e8b55d; --st-border: #6b8f82; --st-line: #314b42; } :root:not([data-udl-warm=\"1\"]):not([data-udl-hc=\"1\"]):not([data-theme=\"light\"]) .st-shell { box-shadow: 0 8px 24px rgba(0, 0, 0, 0.35), 0 2px 0 #0e1815; } :root:not([data-udl-warm=\"1\"]):not([data-udl-hc=\"1\"]):not([data-theme=\"light\"]) #st-open-setup { color: #9de5cf; } :root:not([data-udl-warm=\"1\"]):not([data-udl-hc=\"1\"]):not([data-theme=\"light\"]) .st-shell :is(.st-cottage-header, .st-dialog, .st-reward-box, .st-interlude, .st-journal, .st-album, .st-album-card, .st-plaque, .st-model, .st-tricky-box, .st-sound-shelf, .st-travel-fold, .st-custom-drawer, .st-wish-bar, .st-friend-card, .st-postcard-mini, .st-postcard-preview, .st-errand-summary, .st-errand-ribbon, .st-unlock-celebration, .st-read-back, .st-vocab-scaffold, .st-math-visual, .st-trail-map, .st-chapter-bar, .st-journal-list li, .st-hud-more-panel, .st-explore, .st-personal-shelf, .st-plant-row, .st-discoveries, .st-bench-built, .st-home-tricky-strip, .st-sa-keys) { background: var(--st-card); color: var(--st-ink); border-color: var(--st-border); } :root:not([data-udl-warm=\"1\"]):not([data-udl-hc=\"1\"]):not([data-theme=\"light\"]) .st-shell :is(.st-pill, .st-album-badge, .st-word-chip, .st-mini-pill, .st-episode-pill, .st-badge-chip, .st-regular-pill, .st-pattern-pill, .st-choice-key, .st-map-step, .st-season-pill, .st-multistep-note, .st-syl-scoop) { background: #263b34; color: var(--st-ink); border-color: var(--st-border); } :root:not([data-udl-warm=\"1\"]):not([data-udl-hc=\"1\"]):not([data-theme=\"light\"]) .st-shell :is(.st-hud-meta .st-pill:first-child, .st-badge, .st-badge-chip-earned, .st-first-try-badge, .st-firmup-badge, .st-sound-tile-diff, .st-unlock-banner, .st-clock-note) { background: #4a3519; color: #fde6b4; border-color: #d49642; } :root:not([data-udl-warm=\"1\"]):not([data-udl-hc=\"1\"]):not([data-theme=\"light\"]) .st-shell :is(.st-toggle-btn, .st-btn, .st-choice, .st-audio-btn, .st-room-tab, .st-blend-btn, .st-fluent-btn, .st-syllable-btn, .st-books-door, .st-sound-door, .st-listening-door, .st-model-btn, .st-sound-tile, .st-sound-box, .st-retry-pair, [data-st-phoneme-tile]) { background: #243832; color: var(--st-ink); border-color: var(--st-border); } :root:not([data-udl-warm=\"1\"]):not([data-udl-hc=\"1\"]):not([data-theme=\"light\"]) .st-shell .st-cottage-header .st-btn-row > .st-btn:not(.st-btn-primary) { background: #243832; color: var(--st-ink); border-color: var(--st-border); } :root:not([data-udl-warm=\"1\"]):not([data-udl-hc=\"1\"]):not([data-theme=\"light\"]) .st-shell :is(.st-toggle-btn, .st-btn, .st-choice, .st-audio-btn, .st-room-tab, .st-blend-btn, .st-fluent-btn):hover:not(:disabled) { background: #2e4840; } :root:not([data-udl-warm=\"1\"]):not([data-udl-hc=\"1\"]):not([data-theme=\"light\"]) .st-shell :is(.st-toggle-btn, .st-btn, .st-mini-pill, .st-word-chip, .st-badge-btn)[aria-pressed=\"true\"] { background: #215e51; color: #f2faf4; border-color: #7cc9b4; } :root:not([data-udl-warm=\"1\"]):not([data-udl-hc=\"1\"]):not([data-theme=\"light\"]) .st-shell :is(.st-btn-primary, .st-room-tab[aria-pressed=\"true\"]) { background: var(--st-accent); color: var(--st-accent-ink); border-color: #2dd4bf; box-shadow: 0 3px 0 #0d3d34; } :root:not([data-udl-warm=\"1\"]):not([data-udl-hc=\"1\"]):not([data-theme=\"light\"]) .st-shell :is(.st-btn-primary, .st-room-tab[aria-pressed=\"true\"]):hover:not(:disabled) { background: #2dd4bf; color: #06211c; } :root:not([data-udl-warm=\"1\"]):not([data-udl-hc=\"1\"]):not([data-theme=\"light\"]) .st-shell :is(.st-btn, .st-audio-btn, .st-room-tab):disabled { opacity: 1; background: #1a2a24; color: #a3bcb0; border-color: #4a6559; } :root:not([data-udl-warm=\"1\"]):not([data-udl-hc=\"1\"]):not([data-theme=\"light\"]) .st-shell :is(.st-audio-note, .st-feedback, .st-bilingual-line, .st-item-note, .st-badge-note, .st-save-notice) { background: #2a3e37; color: var(--st-ink); border-color: #d49642; } :root:not([data-udl-warm=\"1\"]):not([data-udl-hc=\"1\"]):not([data-theme=\"light\"]) .st-shell :is(.st-progress-label, .st-errand-note, .st-visitor-note, .st-copy, .st-home-tricky-label, .st-morph-parts, .st-syl-scoops) { color: var(--st-muted); } :root:not([data-udl-warm=\"1\"]):not([data-udl-hc=\"1\"]):not([data-theme=\"light\"]) .st-shell :is(.st-title, .st-prompt, .st-sa-keys summary) { color: var(--st-ink); } :root:not([data-udl-warm=\"1\"]):not([data-udl-hc=\"1\"]):not([data-theme=\"light\"]) .st-shell .st-progress-bar, :root:not([data-udl-warm=\"1\"]):not([data-udl-hc=\"1\"]):not([data-theme=\"light\"]) .st-shell .st-progress-bar::-webkit-progress-bar { background: #1d2e29; border-color: var(--st-border); } :root:not([data-udl-warm=\"1\"]):not([data-udl-hc=\"1\"]):not([data-theme=\"light\"]) :is(.st-teacher-fold, .st-transfer) { background: #16231f; color: #eef5ef; border-color: #527366; } :root:not([data-udl-warm=\"1\"]):not([data-udl-hc=\"1\"]):not([data-theme=\"light\"]) :is(.st-teacher-fold > summary, .st-preview-fold > summary, .st-setup-fold > summary, .st-custom-passage-fold > summary, .st-transfer > summary) { color: #9de5cf; } :root:not([data-udl-warm=\"1\"]):not([data-udl-hc=\"1\"]):not([data-theme=\"light\"]) :is(.st-setup-fold > summary:hover, .st-custom-passage-fold > summary:hover) { background: #253b34; } :root:not([data-udl-warm=\"1\"]):not([data-udl-hc=\"1\"]):not([data-theme=\"light\"]) .st-setup-step { background: #1a2b25; border-color: #4b6c60; color: #eef5ef; } :root:not([data-udl-warm=\"1\"]):not([data-udl-hc=\"1\"]):not([data-theme=\"light\"]) .st-setup-step-head :is(h2, h3, h4, strong), :root:not([data-udl-warm=\"1\"]):not([data-udl-hc=\"1\"]):not([data-theme=\"light\"]) .st-teacher-fold :is(label, strong, b) { color: #eef5ef; } :root:not([data-udl-warm=\"1\"]):not([data-udl-hc=\"1\"]):not([data-theme=\"light\"]) .st-setup-step-num { background: #1b6e5e; color: #ffffff; border: 1px solid #7cc9b4; } :root:not([data-udl-warm=\"1\"]):not([data-udl-hc=\"1\"]):not([data-theme=\"light\"]) :is(.st-setup-guide, .st-export-summary) { background: #173028; border-color: #4f796a; border-inline-start-color: #7cc9b4; color: #e6f5ee; } :root:not([data-udl-warm=\"1\"]):not([data-udl-hc=\"1\"]):not([data-theme=\"light\"]) :is(.st-field-help, .st-teacher-fold .hint) { color: #c5d8cc; } :root:not([data-udl-warm=\"1\"]):not([data-udl-hc=\"1\"]):not([data-theme=\"light\"]) :is(.st-setup-fold, .st-custom-passage-fold, .st-preset-row, .st-paper-options, .st-qr-panel) { background: #1d2e29; border-color: #4b6c60; color: #eef5ef; } :root:not([data-udl-warm=\"1\"]):not([data-udl-hc=\"1\"]):not([data-theme=\"light\"]) :is(.st-preset-group, .st-finder label) { color: #eef5ef; } :root:not([data-udl-warm=\"1\"]):not([data-udl-hc=\"1\"]):not([data-theme=\"light\"]) .st-teacher-fold :is(input:not([type=\"file\"]), select, textarea, .st-words-input) { background: #13201c; color: #eef5ef; border-color: #6b8e80; } :root:not([data-udl-warm=\"1\"]):not([data-udl-hc=\"1\"]):not([data-theme=\"light\"]) .st-teacher-fold :is(.btn, .st-route-pill, .st-file-label) { background: #233730; color: #eef5ef; border-color: #6f9486; } :root:not([data-udl-warm=\"1\"]):not([data-udl-hc=\"1\"]):not([data-theme=\"light\"]) .st-teacher-fold :is(.btn-primary, .btn[aria-pressed=\"true\"], .st-route-pill[aria-pressed=\"true\"]) { background: #5eead4; color: #06211c; border-color: #2dd4bf; } } :root[data-udl-warm=\"1\"] :is(.st-page, .st-student) { color-scheme: light; --ink: #432714; --text: #432714; --muted: #5c381c; --bg: #fdf6ec; --surface: #fffaf5; --card: #fffaf5; --note: #f7ebd9; --soft: #f7ebd9; --line: #d4b895; --line-strong: #9a7449; --accent: #7c2d12; --accent-dark: #5c1d0c; --accent-soft: #f7ebd9; --on-accent: #ffffff; } :root[data-udl-warm=\"1\"] :is(.st-page, .st-student) :is(.st-shell, .st-shell[data-st-season], .st-foot-row) { --st-bg: #fdf6ec; --st-card: #fffaf5; --st-ink: #432714; --st-muted: #5c381c; --st-accent: #7c2d12; --st-accent-ink: #ffffff; --st-border: #9a7449; --st-line: #d4b895; } :root[data-udl-warm=\"1\"] #st-open-setup { color: #7c2d12; } :root[data-udl-hc=\"1\"] :is(.st-page, .st-student) { color-scheme: dark; --ink: #ffffff; --text: #ffffff; --muted: #ffffff; --bg: #000000; --surface: #000000; --card: #000000; --note: #000000; --soft: #000000; --line: #fbbf24; --line-strong: #fbbf24; --accent: #ffff00; --accent-dark: #fde047; --accent-soft: #111111; --on-accent: #000000; } :root[data-udl-hc=\"1\"] :is(.st-page, .st-student) :is(.st-shell, .st-shell[data-st-season], .st-foot-row) { --st-bg: #000000; --st-card: #000000; --st-ink: #ffffff; --st-muted: #ffffff; --st-accent: #ffff00; --st-accent-ink: #000000; --st-warm: #ffff00; --st-border: #ffff00; --st-line: #fbbf24; } :root[data-udl-hc=\"1\"] .st-shell { box-shadow: none; border: 2px solid #fbbf24; } :root[data-udl-hc=\"1\"] #st-open-setup { color: #ffff00; } :root[data-udl-hc=\"1\"] .st-shell :is(.st-cottage-header, .st-dialog, .st-reward-box, .st-interlude, .st-journal, .st-album, .st-album-card, .st-plaque, .st-model, .st-tricky-box, .st-sound-shelf, .st-travel-fold, .st-custom-drawer, .st-wish-bar, .st-friend-card, .st-postcard-mini, .st-postcard-preview, .st-errand-summary, .st-errand-ribbon, .st-unlock-celebration, .st-read-back, .st-vocab-scaffold, .st-math-visual, .st-trail-map, .st-chapter-bar, .st-journal-list li, .st-hud-more-panel, .st-explore, .st-personal-shelf, .st-plant-row, .st-bench-built, .st-home-tricky-strip, .st-sa-keys) { background: #000000; color: #ffffff; border: 2px solid #fbbf24; box-shadow: none; } :root[data-udl-hc=\"1\"] .st-shell :is(.st-pill, .st-album-badge, .st-word-chip, .st-mini-pill, .st-episode-pill, .st-badge-chip, .st-regular-pill, .st-pattern-pill, .st-choice-key, .st-map-step, .st-syl-scoop) { background: #000000; color: #ffffff; border: 1.5px solid #fbbf24; } :root[data-udl-hc=\"1\"] .st-shell :is(.st-hud-meta .st-pill:first-child, .st-badge, .st-badge-chip-earned, .st-first-try-badge, .st-firmup-badge, .st-sound-tile-diff, .st-unlock-banner, .st-clock-note, .st-save-notice, .st-season-pill, .st-multistep-note, .st-discoveries, .st-greet-tag) { background: #000000; color: #ffff00; border: 2px solid #ffff00; box-shadow: none; } :root[data-udl-hc=\"1\"] .st-shell :is(.st-toggle-btn, .st-btn, .st-choice, .st-room-tab, .st-blend-btn, .st-fluent-btn, .st-syllable-btn, .st-books-door, .st-sound-door, .st-listening-door, .st-model-btn, .st-sound-tile, .st-sound-box, .st-retry-pair, [data-st-phoneme-tile]) { background: #000000; color: #ffffff; border: 2px solid #fbbf24; box-shadow: none; } :root[data-udl-hc=\"1\"] .st-shell .st-cottage-header .st-btn-row > .st-btn:not(.st-btn-primary) { background: #000000; color: #ffffff; border: 2px solid #fbbf24; } :root[data-udl-hc=\"1\"] .st-shell .st-audio-btn { background: #000000; color: #ffff00; border: 2px solid #ffff00; } :root[data-udl-hc=\"1\"] .st-shell :is(.st-btn-primary, .st-room-tab[aria-pressed=\"true\"], .st-toggle-btn[aria-pressed=\"true\"], .st-btn[aria-pressed=\"true\"], .st-mini-pill[aria-pressed=\"true\"], .st-word-chip[aria-pressed=\"true\"], .st-badge-btn[aria-pressed=\"true\"], .st-audio-btn.st-audio-playing) { background: #ffff00; color: #000000; border: 2px solid #ffff00; box-shadow: none; } :root[data-udl-hc=\"1\"] .st-shell :is(.st-btn-primary, .st-room-tab[aria-pressed=\"true\"]):hover:not(:disabled) { background: #fde047; color: #000000; } :root[data-udl-hc=\"1\"] .st-shell :is(.st-btn, .st-audio-btn, .st-room-tab):disabled { opacity: 1; background: #000000; color: #e5e7eb; border-color: #9ca3af; } :root[data-udl-hc=\"1\"] .st-shell :is(.st-audio-note, .st-feedback, .st-bilingual-line, .st-item-note, .st-badge-note) { background: #000000; color: #ffffff; border: 2px solid #ffff00; } :root[data-udl-hc=\"1\"] .st-shell :is(.st-title, .st-prompt, .st-copy, .st-progress-label, .st-errand-note, .st-visitor-note, .st-home-tricky-label, .st-morph-parts, .st-syl-scoops) { color: #ffffff; } :root[data-udl-hc=\"1\"] .st-shell .st-sa-keys summary { color: #ffff00; } :root[data-udl-hc=\"1\"] .st-shell .st-progress-bar, :root[data-udl-hc=\"1\"] .st-shell .st-progress-bar::-webkit-progress-bar { background: #000000; border: 2px solid #fbbf24; } :root[data-udl-hc=\"1\"] :is(.st-teacher-fold, .st-setup-step, .st-setup-fold, .st-custom-passage-fold, .st-preset-row, .st-paper-options, .st-qr-panel, .st-transfer) { background: #000000; color: #ffffff; border: 2px solid #fbbf24; } :root[data-udl-hc=\"1\"] :is(.st-teacher-fold > summary, .st-preview-fold > summary, .st-setup-fold > summary, .st-custom-passage-fold > summary, .st-transfer > summary) { color: #ffff00; } :root[data-udl-hc=\"1\"] :is(.st-setup-fold > summary:hover, .st-custom-passage-fold > summary:hover) { background: #111111; } :root[data-udl-hc=\"1\"] :is(.st-setup-step-head :is(h2, h3, h4, strong), .st-teacher-fold :is(label, strong, b), .st-field-help, .st-teacher-fold .hint, .st-preset-group, .st-finder label) { color: #ffffff; } :root[data-udl-hc=\"1\"] .st-setup-step-num { background: #ffff00; color: #000000; border: 2px solid #ffff00; } :root[data-udl-hc=\"1\"] :is(.st-setup-guide, .st-export-summary, .st-preflight-note) { background: #000000; color: #ffff00; border: 2px solid #ffff00; } :root[data-udl-hc=\"1\"] .st-shell :is(.st-field-dispatch, .st-aac-retell, .st-aac-chip, .st-retell-zine, .st-zine-panel, .st-zine-stamp-btn, .st-zine-words button, .st-valley-echo, .st-cpa-badge) { background: #000000; color: #ffffff; border: 2px solid #fbbf24; box-shadow: none; } :root[data-udl-hc=\"1\"] .st-shell :is(.st-aac-chip[aria-pressed=\"true\"], .st-zine-stamp-btn[aria-pressed=\"true\"], .st-zine-words button[aria-pressed=\"true\"], .st-dispatch-mark) { background: #ffff00; color: #000000; border-color: #ffff00; } :root[data-udl-hc=\"1\"] .st-teacher-fold :is(input:not([type=\"file\"]), select, textarea, .st-words-input) { background: #000000; color: #ffffff; border: 2px solid #fbbf24; } :root[data-udl-hc=\"1\"] .st-teacher-fold :is(.btn, .st-route-pill, .st-file-label) { background: #000000; color: #ffffff; border: 2px solid #fbbf24; } :root[data-udl-hc=\"1\"] .st-teacher-fold :is(.btn-primary, .btn[aria-pressed=\"true\"], .st-route-pill[aria-pressed=\"true\"]) { background: #ffff00; color: #000000; border: 2px solid #ffff00; }";
    // END generated student CSS
    var compactCss = compactCssForStandalone(css);
    var boot = '(function(){var cfg=' + cfgJson + ';var api=window.AlloPacketStoryTrail;if(!api)return;function dl(n,t,m){var u="",a=null;try{var b=new Blob([t],{type:m});u=URL.createObjectURL(b);a=document.createElement("a");a.href=u;a.download=n;document.body.appendChild(a);try{a.click();}finally{a.remove();}var rev=u;u="";setTimeout(function(){try{URL.revokeObjectURL(rev);}catch(_){}},1200);return true;}catch(_){if(a&&a.parentNode)try{a.parentNode.removeChild(a);}catch(__){}if(u)try{URL.revokeObjectURL(u);}catch(__){}return false;}}var st=document.getElementById("st-sa-status");function say(msg){if(st)st.textContent=msg;}var ctrl=api.mountStoryTrail(document.getElementById("st-student-app"),{initialConfig:cfg,defaultUdl:cfg.defaultUdl,offlineStudent:true,onExportResult:function(r){if(!r)return;say(dl("Packets-story-trail-result.json",JSON.stringify(r,null,2),"application/json;charset=utf-8")?"Saved practice results.":"Download unavailable in this browser.");}});var p=document.getElementById("st-dl-postcard");if(p)p.addEventListener("click",function(){say(dl("Packets-cottage-postcard.html",ctrl.getPostcardHtml(),"text/html;charset=utf-8")?"Saved cottage postcard.":"Download unavailable in this browser.");});var ws=document.getElementById("st-dl-worksheet");if(ws&&typeof ctrl.getWorksheetHtml==="function")ws.addEventListener("click",function(){say(dl("Packets-trail-worksheet.html",ctrl.getWorksheetHtml(),"text/html;charset=utf-8")?"Saved printable trail worksheet.":"Download unavailable in this browser.");});var fc=document.getElementById("st-dl-family-card");if(fc&&typeof ctrl.getFamilyCardHtml==="function")fc.addEventListener("click",function(){say(dl("Packets-family-card.html",ctrl.getFamilyCardHtml(),"text/html;charset=utf-8")?"Saved family at-home card.":"Download unavailable in this browser.");});var wk=document.getElementById("st-dl-week-strip");if(wk&&typeof ctrl.getWeekStripHtml==="function")wk.addEventListener("click",function(){say(dl("Packets-week-strip.html",ctrl.getWeekStripHtml(),"text/html;charset=utf-8")?"Saved 5-day week strip.":"Download unavailable in this browser.");});var ct=document.getElementById("st-dl-certificate");if(ct&&typeof ctrl.getCertificateHtml==="function")ct.addEventListener("click",function(){say(dl("Packets-trail-certificate.html",ctrl.getCertificateHtml(),"text/html;charset=utf-8")?"Saved printable trail certificate.":"Download unavailable in this browser.");});var vp=document.getElementById("st-dl-passport");if(vp&&typeof ctrl.getValleyPassportHtml==="function")vp.addEventListener("click",function(){say(dl("Packets-valley-passport.html",ctrl.getValleyPassportHtml(),"text/html;charset=utf-8")?"Saved printable Valley Passport.":"Download unavailable in this browser.");});var bk=document.getElementById("st-dl-backup");if(bk)bk.addEventListener("click",function(){say(dl("Packets-cottage-backup.json",ctrl.exportBackupJson(),"application/json;charset=utf-8")?"Saved cottage backup.":"Download unavailable in this browser.");});var rs=document.getElementById("st-restore-backup");if(rs)rs.addEventListener("change",function(){var f=rs.files&&rs.files[0];if(!f)return;if(f.size>api.MAX_BACKUP_BYTES){say("File is over 2 MB.");rs.value="";return;}var apply=function(txt){var r=ctrl.importBackupJson(txt);if(r&&r.ok){var pc=Object.keys(r.cottage.placed||{}).length,mc=r.cottage.memories?Object.keys(r.cottage.memories).length:0,dc=Array.isArray(r.cottage.dimmedIds)?r.cottage.dimmedIds.length:0,rc=Array.isArray(r.cottage.completedStories)?r.cottage.completedStories.length:0,ex=[];if(mc)ex.push(mc+" saved memor"+(mc===1?"y":"ies"));if(dc)ex.push(dc+" dimmed light"+(dc===1?"":"s"));if(rc)ex.push(rc+" completed reading activit"+(rc===1?"y":"ies"));say("Restored cottage (Day "+r.cottage.day+", "+pc+" placed piece(s)"+(ex.length?", "+ex.join(", "):"")+").");}else say("Not a valid cottage backup.");rs.value="";};if(typeof f.text==="function")f.text().then(apply,function(){say("Could not read file.");rs.value="";});else if(typeof FileReader==="function"){var fr=new FileReader();fr.onload=function(){apply(String(fr.result||""));};fr.onerror=function(){say("Could not read file.");rs.value="";};fr.readAsText(f);}});})();';
    return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'unsafe-inline\'; style-src \'unsafe-inline\'; img-src data:; media-src data:; connect-src \'none\'; object-src \'none\'; form-action \'none\'; base-uri \'none\'"><meta name="referrer" content="no-referrer"><title>' + escHtml(payload.title) + '</title><style>' + compactCss + '</style></head><body class="st-student"><main><h1>' + escHtml(payload.title) + '</h1><p class="sub">Wordwright\'s Cottage offline practice trail &middot; Zero AI &middot; Zero network &middot; No account</p><div id="st-student-app"></div><div class="st-foot-row"><button type="button" id="st-dl-postcard" class="st-btn">Download Cottage Postcard (.html)</button><button type="button" id="st-dl-worksheet" class="st-btn">Print Trail Map &amp; Cards (.html)</button><button type="button" id="st-dl-family-card" class="st-btn">Download Family Card (.html)</button><button type="button" id="st-dl-week-strip" class="st-btn">Download 5-Day Week Strip (.html)</button><button type="button" id="st-dl-certificate" class="st-btn">Download Certificate (.html)</button><button type="button" id="st-dl-passport" class="st-btn">Print Valley Passport (.html)</button><button type="button" id="st-dl-backup" class="st-btn">Save Cottage Backup (.json)</button><label class="st-btn">Restore Backup (.json)<input type="file" id="st-restore-backup" accept=".json,application/json" class="st-sr-only"></label><span id="st-sa-status" role="status" aria-live="polite" class="st-progress-label"></span></div><details class="st-sa-keys" data-st-sa-keys="1"><summary>Keyboard shortcuts</summary><p>' + escHtml(P12_STUDIO_COPY.shortcutsGuide.summaryLine) + '</p></details></main>' + voiceScript + '<script>' + modSrc + '</script><script>' + boot + '</script></body></html>';
  }

  var modelMountSeq = 0;

  function mountStoryTrail(container, opts) {
    if (!container || typeof container.ownerDocument === 'undefined') return null;
    var mountId = ++modelMountSeq;
    var doc = container.ownerDocument, win = doc.defaultView || (typeof window !== 'undefined' ? window : null);
    var options = opts && typeof opts === 'object' ? opts : {};
    var currentConfig = Object.assign({ subject: 'phonics', words: DEFAULT_PHONICS_WORDS.slice(), seed: 'wordwright-1', learner: 'Explorer', title: 'Brook Trail Errand', homeLang: '' }, options.initialConfig || {});
    var profile = trailProfile(currentConfig), storage = profileStorage(win, profile);
    var cottage = loadCottageState(storage);
    currentConfig.customPassages = sanitizeCustomPassagesList(currentConfig.customPassages, currentConfig.customPassage);
    currentConfig.customPassage = currentConfig.customPassages[0] || null;
    var run = createStoryRun(Object.assign({}, currentConfig, { unlockedIds: cottage.unlockedIds, unlockedRooms: cottage.unlockedRooms, previousRoute: cottage.lastRoute }));
    var view = 'cottage', activeRoom = 'cottage', sceneIdx = 0, trialIdx = 0, showJournal = false, showAlbum = false, inInterlude = false;
    var activeQueue = [], satchel = [], satchelSet = Object.create(null), records = [], trialResponses = [];
    var trialStartMs = 0, runStartMs = 0, lastResult = null, lastSummary = null, pendingItemId = '', pendingMeta = null, selectedPlaqueZone = '', feedbackText = '', pipPose = 'curious', bilingualNote = '', companionQuipIdx = -1, companionQuipText = '', companionHopPending = false, trialHintUsed = false, unlockCelebration = null, justPlacedZoneId = '', visitorTipVisible = false, clockNoteText = '', hotspotNoteId = '', showPostcardPreview = false, itemNoteText = '', itemNoteId = '', dimmedItems = dimmedMapFromIds(cottage.dimmedIds), journalFilter = 'all', journalQuery = '', selectedFriendId = '', selectedBadgeId = '';
    var HOTSPOT_NOTES = {
      hearth: 'Cottage hearth: birch logs crackle warmly \u2014 cozy enough for a quiet story.',
      'porch-light': 'Porch lantern: golden light welcomes village friends up the garden path.',
      'attic-stars': 'Attic sky: constellations shimmer calmly above the harbor lighthouse.'
    };
    var CLOCK_MOOD_NOTES = {
      'misty-morning': 'Cottage clock: 8:15 \u2014 crisp Misty Morning dew rests on the window.',
      'sunny-meadow': 'Cottage clock: 11:10 \u2014 bright Sunny Meadow skies outside.',
      'rainy-window': 'Cottage clock: 2:45 \u2014 steady Rainy Window taps on the glass.',
      'autumn-breeze': 'Cottage clock: 3:20 \u2014 gentle Autumn Breeze across the hills.',
      'golden-hour': 'Cottage clock: 5:30 \u2014 warm Golden Hour light fills the room.',
      'snowy-evening': 'Cottage clock: 7:00 \u2014 quiet Snowy Evening flakes drift outside.'
    };
    var initMotion = !!(win.matchMedia && win.matchMedia('(prefers-reduced-motion: reduce)').matches);
    var defaultUdl = lessonSupport(currentConfig, options.defaultUdl || currentConfig.defaultUdl);
    var udl = loadUdlPrefs(storage, initMotion, defaultUdl);
    var trialModelUsed = false;
    var sessionId = '', trialAudioUsed = false, trialContrastUsed = false, trialTilesUsed = false;

    var readingChangedDuringDialog = false;
    function isStoryCompleted(key) {
      return !!(cottage && Array.isArray(cottage.completedStories) && cottage.completedStories.indexOf(key) >= 0);
    }
    function markStoryCompleted(key) {
      if (!key || !COMPLETED_STORY_RE.test(key)) return false;
      if (!Array.isArray(cottage.completedStories)) cottage.completedStories = [];
      if (cottage.completedStories.indexOf(key) >= 0) return false;
      if (cottage.completedStories.length >= MAX_COMPLETED_STORIES) return false;
      cottage.completedStories.push(key);
      recordStoryActiveSeconds(cottage, 180);
      markDailyCozyGoal(cottage, 'story');
      saveProfile();
      readingChangedDuringDialog = true;
      return true;
    }
    function syncReadingDoorBadges() {
      function setDoorBadge(badge, done, total) {
        if (!badge) return;
        var full = total > 0 && done >= total;
        badge.textContent = !done ? '' : (total > 1 ? ((full ? '\u2713 ' : '') + done + '/' + total) : '\u2713');
        badge.hidden = !done;
        if (done && total > 0) badge.title = done + ' of ' + total + ' completed';
        else badge.removeAttribute('title');
        if (full) badge.setAttribute('data-st-door-full', '1');
        else badge.removeAttribute('data-st-door-full');
      }
      var isBundleListen = !!(options.offlineStudent && isMultiPassageBundle(currentConfig.listening));
      var bundleListenIds = isBundleListen ? listeningIds(currentConfig.listening, currentConfig.customPassage, currentConfig.customPassages) : [];
      var listenBadgeDone = isBundleListen
        ? bundleListenIds.filter(function (id) { return isStoryCompleted('listen:' + id); }).length
        : countCompletedByPrefix(cottage, 'listen:');
      var listenBadgeTotal = isBundleListen ? bundleListenIds.length : (LISTENING_TASKS.length + sanitizeCustomPassagesList(currentConfig.customPassages, currentConfig.customPassage).length);
      setDoorBadge(stage.querySelector('[data-st-door-count="listen"]'), listenBadgeDone, listenBadgeTotal);
      setDoorBadge(stage.querySelector('[data-st-door-count="book"]'), countCompletedByPrefix(cottage, 'book:'), VILLAGE_VISITORS.length);
      var sList = soundStorySelection();
      setDoorBadge(
        stage.querySelector('[data-st-door-count="sound"]'),
        sList.filter(function (id) { return isStoryCompleted('sound:' + id); }).length,
        sList.length
      );
    }
    function formatReadingShelfLine() {
      var lDone = countCompletedByPrefix(cottage, 'listen:');
      var bDone = countCompletedByPrefix(cottage, 'book:');
      var sDone = countCompletedByPrefix(cottage, 'sound:');
      var parts = [];
      if (lDone) parts.push(lDone + ' listening ' + (lDone === 1 ? 'activity' : 'activities'));
      if (bDone) parts.push(bDone + ' ' + (bDone === 1 ? 'storybook' : 'storybooks'));
      if (sDone) parts.push(sDone + ' sound ' + (sDone === 1 ? 'story' : 'stories'));
      return parts.length ? ('Reading shelf: ' + parts.join(' \u00b7 ') + ' completed.') : '';
    }

    container.textContent = '';
    var rootEl = htmlEl(doc, 'div', 'st-shell');
    var saveNotice = htmlEl(doc, 'p', 'st-save-notice');
    saveNotice.hidden = true; saveNotice.setAttribute('role', 'status'); rootEl.appendChild(saveNotice);
    var audioNote = htmlEl(doc, 'p', 'st-audio-note');
    audioNote.setAttribute('role', 'status');
    var liveEl = htmlEl(doc, 'div', 'st-sr-only'); liveEl.setAttribute('role', 'status'); liveEl.setAttribute('aria-live', 'polite');
    var topBar = htmlEl(doc, 'div', 'st-hud'), stage = htmlEl(doc, 'div', 'st-stage');
    rootEl.appendChild(topBar); rootEl.appendChild(audioNote); rootEl.appendChild(stage); rootEl.appendChild(liveEl);
    container.appendChild(rootEl);

    function announce(msg) { liveEl.textContent = ''; liveEl.textContent = String(msg || ''); }
    function maybeChime(kind) { if (udl.sound && !udl.calm) playChime(win, kind); }
    function withVoiceBank(cb, words, unavailable, sections) {
      var existing = getVoiceBank(win);
      if (existing && !missingVoicePacks(existing, words, sections).length && !missingShardWordList(existing, words, win).length) { cb(existing); return; }
      var request = win.__stVoiceSeq;
      var cancel = function () {
        audioNote.textContent = '';
        Array.prototype.forEach.call(rootEl.querySelectorAll('.st-audio-playing'), function (el) { el.classList.remove('st-audio-playing'); });
      };
      if (options.offlineStudent) {
        cancel();
        if (unavailable) unavailable();
        else audioNote.textContent = 'This file has no voice recordings. Use the printed clues.';
        return;
      }
      audioNote.textContent = 'Loading the local recordings…';
      win.__stCancelLoading = cancel;
      ensureKokoroVoices(doc, win, words, sections).then(function (loaded) {
        if (request !== win.__stVoiceSeq) return;
        win.__stCancelLoading = null;
        audioNote.textContent = '';
        if (loaded) cb(loaded);
        else if (unavailable) { cancel(); unavailable(); }
        else { cancel(); audioNote.textContent = 'Recordings could not load. Try again or use the printed clues.'; }
      });
    }
    function markPlaying(btn) {
      stopKokoroVoice(win);
      audioNote.textContent = '';
      if (btn && btn.classList) btn.classList.add('st-audio-playing');
      return function () { if (btn && btn.classList) btn.classList.remove('st-audio-playing'); };
    }
    function invokeFallbackSpeech(text, rate, done, onUnavailable) {
      var fb = (typeof options.speakFallback === 'function')
        ? options.speakFallback
        : (win && typeof win.__stSpeakFallback === 'function' ? win.__stSpeakFallback : null);
      if (!fb) {
        if (typeof onUnavailable === 'function') { onUnavailable(); return false; }
        if (typeof done === 'function') done();
        return false;
      }
      try {
        var ok = fb(text, rate, done);
        if (!ok) {
          if (typeof onUnavailable === 'function') { onUnavailable(); return false; }
          if (typeof done === 'function') done();
        }
        return !!ok;
      } catch (_) {
        if (typeof onUnavailable === 'function') { onUnavailable(); return false; }
        if (typeof done === 'function') done();
        return false;
      }
    }
    // Follow the printed words in place. Ranges keep the selected answer,
    // keyboard focus and accessible names intact, even in a button. Browsers
    // without custom highlights still play the same recording.
    function followStoryText(source, bank, groups, lines) {
      if (!source || !win.CSS || !win.CSS.highlights || !win.Highlight || !doc.createRange || !doc.createTreeWalker) return null;
      var roots = typeof source === 'function' ? source() : [source];
      var key = 'st-spoken-story', ranges = [], marks, current = -1;
      function token(s) {
        return s.replace(/___+/g,'blank').replace(/’/g,"'").replace(/[“”"!?,.]/g,'').toLowerCase();
      }
      var rows = [];
      roots.forEach(function (el) {
        if (!el) return;
        var walker = doc.createTreeWalker(el,4), node;
        while ((node = walker.nextNode())) {
          if (node.parentElement.closest('svg,[hidden],[aria-hidden=true],.st-audio-btn')) continue;
          var part, words = [], re = /\S+/g;
          while ((part = re.exec(node.data))) {
            words.push({ name:token(part[0]), node:node, start:part.index, end:re.lastIndex });
          }
          if (words.length) rows.push(words);
        }
      });
      function clear() {
        if (current >= 0) win.CSS.highlights.delete(key);
        current = -1;
      }
      function step(n) {
        clear();
        var text = lines[n], wanted = text.split(' ').map(token);
        marks = bank[groups[n] + 'At'] && bank[groups[n] + 'At'][text];
        ranges = [];
        if (!Array.isArray(marks) || marks.length !== wanted.length) return;
        // A short answer can also be a word in the question. Prefer the
        // complete printed answer to a matching fragment in a longer line.
        for (var i = 0; i < rows.length; i++) {
          var row = rows[i];
          for (var j = 0; j <= row.length - wanted.length; j++) {
            if (!wanted.every(function (name, k) { return row[j + k].name === name; })) continue;
            if (!ranges.length || row.length === wanted.length) ranges = row.slice(j,j + wanted.length);
            if (row.length === wanted.length) return;
            break;
          }
        }
      }
      function tick(seconds) {
        if (!ranges.length) return;
        var i = 0;
        while (i + 1 < marks.length && seconds * 1000 >= marks[i + 1]) i++;
        if (current === i) return;
        var word = ranges[i], r = doc.createRange();
        if (!word.node.isConnected || word.node.length < word.end) { clear(); return; }
        r.setStart(word.node,word.start); r.setEnd(word.node,word.end);
        win.CSS.highlights.set(key,new win.Highlight(r));
        current = i;
      }
      return { step:step, tick:tick, clear:clear };
    }
    function playStoryLine(text, done, unavailable, source) {
      var lines = harborSentences(text);
      var section = recordedStorySection(lines,run && (run.villageStudy || run.visitor.id));
      if (!section) return false;
      var index = villageVoiceMap(section);
      var groups = lines.map(function (line) { return index ? index[line] : section; });
      withVoiceBank(function (bank) {
        var clips = lines.map(function (line,i) { return safeAudioUri(bank[groups[i]] && bank[groups[i]][line]); });
        if (!clips.every(Boolean)) { unavailable(); return; }
        // Keep a selected button active during the lazy load.
        var follow = followStoryText(source,bank,groups,lines);
        playKokoroSequence(win,clips,165,function () {
          if (follow) follow.clear();
          done();
        },follow && follow.step,unavailable,follow && follow.tick,resolveAudioRate(udl),win.__stEndStoryVoice === done);
      }, [], unavailable, Array.from(new Set(groups)));
      return true;
    }
    function speakWithHeartFast(text, done, onUnavailable, source, keepSeq) {
      var clean = String(text || '').replace(/___+/g, 'blank').replace(/\s+/g, ' ').trim();
      var finish = typeof done === 'function' ? done : function () {};
      if (!clean) { finish(); return false; }
      var seq = win ? win.__stVoiceSeq : 0;
      var rate = resolveAudioRate(udl);
      var sharedSlow = getSharedUdlSlowRate(win);
      if (sharedSlow < 1 && rate > sharedSlow) rate = sharedSlow;
      var fallback = function () {
        if (win && win.__stVoiceSeq !== seq) { finish(); return; }
        invokeFallbackSpeech(clean, rate, finish, onUnavailable);
      };
      if (playStoryLine(clean, finish, fallback, source)) return true;
      var runTts = function (tts) {
        if (win && win.__stVoiceSeq !== seq) { finish(); return; }
        if (!tts || typeof tts.speak !== 'function') { fallback(); return; }
        var ac = null;
        var ACtor = (win && typeof win.AbortController === 'function') ? win.AbortController : (typeof AbortController === 'function' ? AbortController : null);
        if (ACtor) {
          if (win && win.__stAbortController && !keepSeq) {
            try { win.__stAbortController.abort(); } catch (_) {}
          }
          ac = new ACtor();
          if (win) win.__stAbortController = ac;
        }
        var clearAc = function () {
          if (ac && win && win.__stAbortController === ac) win.__stAbortController = null;
        };
        var onTtsDone = function () { clearAc(); finish(); };
        var onTtsFallback = function () { clearAc(); fallback(); };
        try {
          var res = ac ? tts.speak(clean, ST_HEART_FAST_VOICE_ID, rate, { signal: ac.signal }) : tts.speak(clean, ST_HEART_FAST_VOICE_ID, rate);
          if (res && typeof res.then === 'function') {
            res.then(function (out) {
              clearAc();
              if ((ac && ac.signal && ac.signal.aborted) || (win && win.__stVoiceSeq !== seq)) { finish(); return; }
              if (!out) { fallback(); return; }
              if (typeof out === 'string') {
                if (!playHeartFastAudioUrl(win, out, finish, function () { invokeFallbackSpeech(clean, rate, finish, onUnavailable); }, rate, keepSeq)) fallback();
                return;
              }
              if (typeof Blob === 'function' && out instanceof Blob && win && win.URL && typeof win.URL.createObjectURL === 'function') {
                var objUrl = win.URL.createObjectURL(out);
                var cleanup = function () {
                  try { win.URL.revokeObjectURL(objUrl); } catch (_) {}
                  finish();
                };
                if (!playHeartFastAudioUrl(win, objUrl, cleanup, function () { try { win.URL.revokeObjectURL(objUrl); } catch (_) {} invokeFallbackSpeech(clean, rate, finish, onUnavailable); }, rate, keepSeq)) {
                  try { win.URL.revokeObjectURL(objUrl); } catch (_) {}
                  fallback();
                }
                return;
              }
              fallback();
            }, onTtsFallback);
          } else {
            onTtsDone();
          }
        } catch (_) {
          onTtsFallback();
        }
      };
      if (win && win._kokoroFastTTS && typeof win._kokoroFastTTS.speak === 'function') {
        runTts(win._kokoroFastTTS);
        return true;
      }
      // The Packets page and student file have no model runtime. A host
      // that already provides one can use it above without a network request.
      fallback();
      return true;
    }
    function speakPromptOrFeedback(text, btn, fallbackCueKey) {
      if (!udl.readAloud) return false;
      var clean = String(text || '').trim();
      if (!clean) return false;
      var done = markPlaying(btn);
      var cueFallback = fallbackCueKey ? function () { playCueKey(fallbackCueKey, btn); } : null;
      return speakWithHeartFast(clean, done, cueFallback);
    }
    function playCueKey(cueKey, btn, fallbackText) {
      var done = markPlaying(btn);
      withVoiceBank(function () {
        var uri = lookupKokoroCue(win, cueKey);
        if (!uri) {
          if (udl.readAloud && fallbackText) { speakWithHeartFast(fallbackText, done); return; }
          done();
          return;
        }
        playRecordedAudioUri(win, uri, done);
      }, [], function () {
        if (udl.readAloud && fallbackText) { speakWithHeartFast(fallbackText, done); return; }
        done();
      });
    }
    function playCompanionClip(clipKey, fallbackText, btn, forcePlay) {
      if (!forcePlay && !udl.readAloud) return false;
      var curBank = getVoiceBank(win);
      var readyUri = safeAudioUri(curBank && curBank.companion && curBank.companion[clipKey]);
      if (readyUri) {
        var doneReady = markPlaying(btn);
        playRecordedAudioUri(win, readyUri, doneReady);
        return true;
      }
      if (!curBank && win && win._kokoroFastTTS && typeof win._kokoroFastTTS.speak === 'function') {
        if (forcePlay) {
          var doneHf = markPlaying(btn);
          return speakWithHeartFast(fallbackText, doneHf);
        }
        return speakPromptOrFeedback(fallbackText, btn);
      }
      var done = markPlaying(btn);
      var runFallback = function () {
        done();
        if (forcePlay) {
          var doneFb = markPlaying(btn);
          speakWithHeartFast(fallbackText, doneFb);
        } else {
          speakPromptOrFeedback(fallbackText, btn);
        }
      };
      withVoiceBank(function (bank) {
        var uri = safeAudioUri(bank && bank.companion && bank.companion[clipKey]);
        if (uri) {
          playRecordedAudioUri(win, uri, done);
          return;
        }
        runFallback();
      }, [], runFallback, ['companion']);
      return true;
    }
    function resolveDirectionCue(trial, subj, effScene) {
      var act = trial && trial.activity ? String(trial.activity) : '';
      if (subj === 'math') {
        return { primary: act === 'math_missing' ? 'st_dir_math_missing' : 'st_dir_math_rehearsal', legacy: 'di_math_model' };
      }
      if (subj === 'vocab') {
        var vPrimary = act === 'vocab_build' ? 'st_dir_vocab_build'
          : (act === 'vocab_context' ? 'st_dir_vocab_context'
            : (act === 'vocab_apply' ? 'st_dir_vocab_apply'
              : (act === 'vocab_blank' ? 'st_dir_vocab_blank'
                : ((act === 'vocab_word' || effScene === 'train') ? 'st_dir_vocab_word' : 'st_dir_vocab_blank'))));
        return { primary: vPrimary, legacy: 'di_vocab_context' };
      }
      var pPrimary = act === 'star_spell' ? 'st_dir_star_spell'
        : (act === 'orthography' ? 'st_dir_orthography' : 'st_dir_missing_letter');
      return { primary: pPrimary, legacy: 'di_spelling_listen' };
    }
    function playDirectionCue(primaryKey, legacyKey, fallbackText, btn) {
      var curBank = getVoiceBank(win);
      var readyUri = lookupKokoroCue(win, primaryKey);
      if (readyUri) {
        var doneReady = markPlaying(btn);
        playRecordedAudioUri(win, readyUri, doneReady);
        return;
      }
      if (!curBank && (typeof options.speakFallback === 'function' || (win && typeof win.__stSpeakFallback === 'function') || (win && win._kokoroFastTTS && typeof win._kokoroFastTTS.speak === 'function'))) {
        var doneFb = markPlaying(btn);
        speakWithHeartFast(fallbackText, doneFb, function () { playCueKey(legacyKey, btn, fallbackText); });
        return;
      }
      var done = markPlaying(btn);
      withVoiceBank(function () {
        var uri = lookupKokoroCue(win, primaryKey);
        if (uri) {
          playRecordedAudioUri(win, uri, done);
          return;
        }
        speakWithHeartFast(fallbackText, done, function () { playCueKey(legacyKey, btn, fallbackText); });
      }, [], function () {
        speakWithHeartFast(fallbackText, done, function () { playCueKey(legacyKey, btn, fallbackText); });
      });
    }
    function playWordAudio(word, explicitUri, btn) {
      var done = markPlaying(btn);
      var safeExplicit = safeAudioUri(explicitUri);
      if (safeExplicit) {
        playRecordedAudioUri(win, safeExplicit, done);
        announce('Played audio for ' + word);
        return;
      }
      if (villageWordSection(run.visitor.id,word) && run.words.indexOf(word) >= 0 &&
          playStoryLine(word + '.',done,function () { done(); audioNote.textContent = 'Read the word together.'; })) return;
      withVoiceBank(function () {
        var uri = lookupKokoroWord(win, word);
        if (!uri) {
          if (udl.readAloud) {
            speakWithHeartFast(word, done, function () {
              done();
              audioNote.textContent = 'No recording for “' + word + '”. Read the word together.';
            });
            return;
          }
          done();
          audioNote.textContent = 'No recording for “' + word + '”. Read the word together.';
          return;
        }
        playRecordedAudioUri(win, uri, done);
        announce('Played Kokoro voice for ' + word);
      }, [word], udl.readAloud ? function () {
        speakWithHeartFast(word, done, function () {
          done();
          audioNote.textContent = 'No recording for “' + word + '”. Read the word together.';
        });
      } : undefined);
    }
    function playPhonemeTile(g, btn, wholeWord, tileIdx) {
      var done = markPlaying(btn);
      withVoiceBank(function (bank) {
        var wTiles = soundTiles(wholeWord);
        var spellingOnly = !wTiles.length;
        var clips = spellingOnly ? clipsForKeys(bank.letters, [g]) : resolvePhonemeClips(bank, g, wholeWord, tileIdx);
        if (!clips.length && !spellingOnly) {
          var gKey = String(g || '').trim().toLowerCase();
          var matchedTile = typeof tileIdx === 'number' ? wTiles[tileIdx] : wTiles.find(function (t) { return t.text === gKey; });
          if (!matchedTile) clips = resolvePhonemeClips(bank, g, '');
        }
        if (!clips.length) { done(); announce('No pre-recorded sound clip yet for "' + g + '".'); return; }
        if (clips.length === 1) playRecordedAudioUri(win, clips[0], done);
        else playKokoroSequence(win, clips, 60, done);
        announce((spellingOnly ? 'Letter ' : 'Sound for ') + g);
      });
    }
    function playPhonemeWave(word, tileBtns, btn) {
      var clearTiles = function () {
        (Array.isArray(tileBtns) ? tileBtns : []).forEach(function (t) {
          if (t && t.classList) t.classList.remove('st-audio-playing');
        });
      };
      var doneBtn = markPlaying(btn);
      var finishAll = function () { clearTiles(); doneBtn(); };
      withVoiceBank(function (bank) {
        var steps = lookupKokoroPhonemeSteps(win, word);
        var spellingOnly = !soundTiles(word).length;
        if (spellingOnly) {
          var letters = [], positions = [];
          word.toLowerCase().split('').forEach(function (letter, i) {
            if (/^[a-z]$/.test(letter)) { letters.push(letter); positions.push(i); }
          });
          clipsForKeys(bank.letters, letters).forEach(function (clip, i) {
            steps.push({ uri: clip, tileIdx: positions[i] });
          });
        }
        if (!steps.length) { finishAll(); announce('No pre-recorded sound clips yet for "' + word + '".'); return; }
        var uris = steps.map(function (st) { return st.uri; });
        // Finish a solved model with the natural word. Do not name a hidden
        // target when the learner is still choosing a car or a stone.
        var solved = btn && btn.closest && btn.closest('[data-st-post-decode]');
        var inReader=btn && btn.closest && btn.closest('.st-one-focus');
        var whole = inReader ? pairRecording(word) : solved && (safeAudioUri(activeQueue[trialIdx].audioUri) || lookupKokoroWord(win, word));
        if (whole) uris.push(whole);
        playKokoroSequence(win, uris, 90, finishAll, function (stepIdx) {
          clearTiles();
          var stepObj = steps[stepIdx];
          if (!stepObj && tileBtns) tileBtns.forEach(function (t) { t.classList.add('st-audio-playing'); });
          if (stepObj && tileBtns && tileBtns[stepObj.tileIdx] && tileBtns[stepObj.tileIdx].classList) {
            tileBtns[stepObj.tileIdx].classList.add('st-audio-playing');
          }
        });
        announce(spellingOnly ? 'Spelling from left to right' : 'Blending from left to right');
      }, btn && btn.closest && btn.closest('[data-st-post-decode], .st-one-focus') ? [word] : []);
    }
    function playPhonemeSeq(word, btn) {
      playPhonemeWave(word, null, btn);
    }
    function playCollection(words, btn) {
      if (btn.classList.contains('st-audio-playing')) { stopKokoroVoice(win); return; }
      var done = markPlaying(btn), sections = [];
      if (words.length === 1 && trailFraction(words[0])) {
        var onlyFrac = trailFraction(words[0]);
        speakWithHeartFast(readFractionNames(onlyFrac.word), done, function () {
          done();
          audioNote.textContent = 'Read together without audio \u00b7 ' + onlyFrac.word;
        });
        return;
      }
      words.forEach(function (w) {
        var time = trailClock(w);
        var section = time ? villageVoiceMap('bram')[harborSentences(clockName(time.step) + '.')[0]] : villageWordSection(run.visitor.id,w);
        if (section && sections.indexOf(section) < 0) sections.push(section);
      });
      withVoiceBank(function (bank) {
        var clips = [], missing = [];
        words.forEach(function (raw) {
          var word = raw.toLowerCase();
          var custom = safeAudioUri(currentConfig.audioClips && currentConfig.audioClips[word]);
          var time = trailClock(word), name = time && harborSentences(clockName(time.step) + '.')[0];
          var group = time && bank[villageVoiceMap('bram')[name]];
          var audio = custom || lookupKokoroWord(win, word) || villageWordClip(win,run.visitor.id,word) ||
            (group && safeAudioUri(group[name]));
          var part = audio ? [audio] : (parseMathFact(word) ? clipsForKeys(bank.words, factWords(word, 'solved')) :
            clipsForKeys(bank.letters, word.replace(/['-]/g, '').split('')));
          if (part.length) clips = clips.concat(part);
          else missing.push(raw);
        });
        if (missing.length) audioNote.textContent = 'Read together without audio · ' + missing.join(', ');
        if (!clips.length) { done(); return; }
        var label = btn.textContent;
        if (words.length > 1) btn.textContent = 'Stop reading';
        playKokoroSequence(win, clips, 115, function () { done(); btn.textContent = label; });
      }, words, null, sections);
    }
    function trackSpokenLine(bank,group,row) {
      var marks=bank[group+'At'] && bank[group+'At'][row.text];
      var current=-1;
      // Missing or outdated cues may happen with older student copies.
      // Only the printed sentence is highlighted in that case.
      if (!Array.isArray(marks) || marks.length!==row.words.length) marks=null;
      function light(pos) {
        if (current===pos) return;
        if (marks) {
          if (current>=0) row.words[current].classList.remove('st-line-spoken');
          if (pos>=0) row.words[pos].classList.add('st-line-spoken');
        } else {
          row.words.forEach(function (word) { word.classList.toggle('st-line-spoken',pos>=0); });
        }
        current=pos;
        if (row.onWord && pos>=0) row.onWord(marks?pos:row.words.length);
      }
      return {
        tick:function (seconds) {
          var i=0;
          while (marks && i+1<marks.length && seconds*1000>=marks[i+1]) i++;
          light(i);
        },
        clear:function () { light(-1); }
      };
    }
    // Sentence-level recordings and word-by-word support use different
    // voices. Never pass edited lesson text or learner data to a speech API.
    function fluentButton(host, name, caption, source, getRows, error, before, getRate) {
      var local=getVoiceBank(win);
      if (options.offlineStudent && !(local && (local[source] || (source === 'listeningQuestions' && local.words)))) return;
      var isQ = source === 'questions' || source === 'listeningQuestions' || source === 'moments';
      var packSection = source === 'questions' ? 'books' : (source === 'listeningQuestions' ? 'listening' : (source === 'moments' ? 'examples' : source));
      var getCaption = typeof caption === 'function' ? caption : function () { return caption; };
      var btn=practiceButton(host,name,getCaption(),function () {
        if (btn.classList.contains('st-audio-playing')) { stopKokoroVoice(win);return; }
        if (before) before();
        var done=markPlaying(btn), rows=getRows();
        var tracker=null;
        function clear() { if (tracker) tracker.clear(); done(); btn.textContent=getCaption(); }
        function unavailable() { error.textContent=isQ?'Read the question together.':'Read this part together or try Word by word.'; }
        function fallbackWords(rateVal) {
          var combined = rows.map(function (r) { return r.text; }).join(' ');
          var toks = tokenizeSpokenWords(combined);
          if (!toks.length) { clear(); unavailable(); return; }
          withVoiceBank(function (wBank) {
            var wUris = [];
            toks.forEach(function (tok) {
              var u = (tok === 'a' || tok === 'i')
                ? safeAudioUri(wBank && wBank.letters && wBank.letters[tok])
                : lookupKokoroWord(win, tok);
              if (u) wUris.push(u);
            });
            if (!wUris.length) { clear(); unavailable(); return; }
            btn.textContent = 'Stop reading';
            var qGap = (rateVal && rateVal < 1) ? 160 : 110;
            playKokoroSequence(win, wUris, qGap, clear, null, function () { clear(); unavailable(); }, null, rateVal);
          }, toks, function () { clear(); unavailable(); });
        }
        withVoiceBank(function (bank) {
          var clips=rows.map(function (row) { return safeAudioUri(bank[source] && bank[source][row.text]); });
          var rate=typeof getRate==='function'?getRate():undefined;
          if (!clips.length || !clips.every(Boolean)) {
            if (source === 'listeningQuestions' && rows.length) { fallbackWords(rate); return; }
            clear(); unavailable(); return;
          }
          btn.textContent='Stop reading';
          playKokoroSequence(win,clips,isQ?420:220,clear,function (i) {
            if (tracker) tracker.clear();
            tracker=trackSpokenLine(bank,source,rows[i]);
            tracker.tick(0);
          },unavailable,function (t) { if (tracker) tracker.tick(t); },rate);
        },[],function () {
          if (source === 'listeningQuestions' && rows.length) { fallbackWords(typeof getRate==='function'?getRate():undefined); return; }
          clear(); unavailable();
        },[packSection]);
      },'st-audio-btn st-fluent-btn');
      btn.setAttribute('data-st-fluent',source);
      return btn;
    }
    // Read the visible choices in their current order. No answer keys or
    // unopened hints are sent to the player. Reuse elements so keyboard
    // focus and the printed text survive a replay.
    function questionButton(host,name,caption,visible,quiet,getRate,sourceName) {
      var error=htmlEl(doc,'span','st-question-notice');
      error.setAttribute('role','status');
      var button=fluentButton(host,name,caption,sourceName || 'questions',function () {
        error.textContent='';
        var rows=[];
        visible().forEach(function (node) {
          if (!node || node.hidden) return;
          var label=node.textContent.trim();
          var tokens=printLine(node,label);
          var spoken=label.replace(/ →$/,'');
          if (!/[.?!][”"']?$/.test(spoken)) spoken+='.';
          rows=rows.concat(voiceRows(spoken,tokens));
        });
        return rows;
      },error,quiet,getRate);
      if (button) host.appendChild(error);
      return button;
    }
    function voiceRows(text, words) {
      var pos=0;
      return sentencesIn(text).map(function (sentence) {
        var start=pos;
        pos+=(sentence.match(/[A-Za-z0-9'-]+/g)||[]).length;
        return {text:sentence,words:words.slice(start,pos)};
      });
    }
    function appendReadBack(parent, trial, asPrompt, text, caption) {
      var sentence = text || TRAIL_LINES[trial.word];
      if (!sentence) return;
      var line = htmlEl(doc, 'p', 'st-read-back' + (asPrompt ? ' st-context-line' : ''));
      var blank = asPrompt && trial.contextLine && trial.contextLine.indexOf('_____') !== -1;
      line.appendChild(htmlEl(doc, 'span', 'st-sound-caption', caption ? caption + ' ' : (asPrompt ? 'Use the meaning ' : 'Read it back ')));
      var pieces = [], words = [];
      sentence.split(/([A-Za-z'-]+)/).forEach(function (token, index) {
        if (index % 2 === 0) { line.appendChild(doc.createTextNode(token)); return; }
        var word = token.toLowerCase();
        var hide = blank && word === trial.word;
        var span = htmlEl(doc, word === trial.word ? 'strong' : 'span', 'st-line-word', hide ? '_____' : token);
        if (hide) span.setAttribute('aria-label', 'missing word');
        pieces.push(span); words.push(word); line.appendChild(span);
      });
      var read = htmlEl(doc, 'button', 'st-audio-btn', 'Word by word');
      read.type = 'button'; read.setAttribute('data-st-follow', '1');
      if (asPrompt) {
        read.setAttribute(caption ? 'data-st-follow-clue' : 'data-st-read-clue', '1');
        read.title = 'Play the clue (H)';
      }
      if (caption) {
        read.setAttribute('data-st-vocab-follow',caption.toLowerCase());
        read.setAttribute('aria-label','Play ' + caption.toLowerCase() + ' word by word');
      }
      read.addEventListener('click', function () {
        if (read.classList.contains('st-audio-playing')) { stopKokoroVoice(win); return; }
        var done = markPlaying(read);
        function clear() {
          pieces.forEach(function (piece) { piece.classList.remove('st-line-current'); });
        }
        withVoiceBank(function (bank) {
          var clips = words.map(function (word) {
            if (word === trial.word && safeAudioUri(trial.audioUri)) return trial.audioUri;
            if (word === 'a' || word === 'i') return safeAudioUri(bank.letters && bank.letters[word]);
            return lookupKokoroWord(win, word);
          });
          if (!clips.every(Boolean)) {
            done(); audioNote.textContent = 'Some words in this line have no recording. Read it together.'; return;
          }
          read.textContent = 'Stop reading';
          if (caption) read.setAttribute('aria-label','Stop reading');
          playKokoroSequence(win, clips, 45, function () {
            clear(); done(); read.textContent = 'Word by word';
            if (caption) read.setAttribute('aria-label','Play ' + caption.toLowerCase() + ' word by word');
          }, function (index) {
            clear(); pieces[index].classList.add('st-line-current');
          });
        }, words);
      });
      line.appendChild(doc.createTextNode(' '));
      // A blank on a challenge stays blank. Do not add a control that
      // supplies the missing answer while the reader is still choosing.
      if (!blank) fluentButton(line,'read-context',caption?'Hear '+caption.toLowerCase():'Hear sentence','readback',function () {
        return [{text:sentence,words:pieces}];
      },audioNote);
      line.appendChild(read); parent.appendChild(line);
    }
    function playSyllable(word, index, btn) {
      var done = markPlaying(btn);
      withVoiceBank(function (bank) {
        var labels = syllableSounds(word, index);
        var clip = safeAudioUri(bank.syllables && bank.syllables[labels.join('_')]);
        playKokoroSequence(win, clip ? [clip] : clipsForKeys(bank.phonemes, labels), 75, done);
      }, [], null, ['sounds']);
    }
    function appendSyllableButtons(parent, word, explicit) {
      var parts = getWordSyllables(word);
      if (!parts || parts.length < 2) return;
      var wrap = htmlEl(doc, 'div', 'st-syl-scoops');
      wrap.setAttribute('data-st-syllable-scoops', '1');
      var shortened = variableReading(word);
      wrap.appendChild(htmlEl(doc, 'span', 'st-sound-caption', parts.length + ' syllables' + (shortened ? ' in this reading' : '')));
      var buttons = parts.map(function (part, i) {
        var btn = htmlEl(doc, 'button', 'st-syl-scoop st-syl-scoop-btn', part);
        btn.type = 'button'; btn.setAttribute('data-st-syl-btn', part);
        btn.setAttribute('aria-label', 'Blend syllable ' + part);
        btn.addEventListener('click', function () { playSyllable(word, i, btn); });
        wrap.appendChild(btn);
        return btn;
      });
      var join = htmlEl(doc, 'button', 'st-audio-btn', 'Join syllables');
      join.type = 'button'; join.setAttribute('data-st-syllable-join', word);
      join.addEventListener('click', function () {
        if (join.classList.contains('st-audio-playing')) { stopKokoroVoice(win); return; }
        var done = markPlaying(join);
        function clear() { buttons.forEach(function (button) { button.classList.remove('st-audio-playing'); }); }
        withVoiceBank(function (bank) {
          var uris = [], positions = [];
          var all = parts.every(function (_, i) {
            var labels = syllableSounds(word, i);
            var recording = safeAudioUri(bank.syllables && bank.syllables[labels.join('_')]);
            var sounds = recording ? [recording] : clipsForKeys(bank.phonemes, labels);
            sounds.forEach(function (uri) { uris.push(uri); positions.push(i); });
            return sounds.length > 0;
          });
          if (!all) { done(); audioNote.textContent = 'Read the parts aloud, then join them together.'; return; }
          var whole = safeAudioUri(explicit) || lookupKokoroWord(win, word);
          if (whole) uris.push(whole);
          playKokoroSequence(win, uris, function (i) {
            return positions[i] === positions[i + 1] ? 65 : 230;
          }, function () { clear(); done(); }, function (i) {
            clear();
            buttons.forEach(function (b, n) { if (i === positions.length || n === positions[i]) b.classList.add('st-audio-playing'); });
          });
        }, [word], null, ['sounds']);
      });
      wrap.appendChild(join); parent.appendChild(wrap);
    }

    function playGuide(label, btn, mode) {
      var done = markPlaying(btn);
      withVoiceBank(function (bank) {
        var sound = safeAudioUri(bank.phonemes && bank.phonemes[label]);
        var pair = bank.guides && bank.guides[label];
        var model = Array.isArray(pair) && pair.length === 2 && pair.every(safeAudioUri);
        if (!sound || (!model && mode !== 'sound')) {
          done();
          audioNote.textContent = 'This recording is missing. Use the tip beside the sound.';
          return;
        }
        var clips = mode === 'sound' ? [sound] : (mode === 'word' ? [pair[1]] : [sound, pair[0], sound, pair[1]]);
        playKokoroSequence(win, clips, 160, done);
      }, [], null, mode === 'sound' ? [] : ['sounds']);
    }
    function soundExample(label) {
      var guide = SOUND_GUIDES[label], spelling = '';
      soundTiles(guide.key).some(function (t) {
        if (t.sounds.indexOf(label) < 0) return false;
        spelling = t.text;
        return true;
      });
      return (spelling || { dh: 'th', zh: 's', schwa: 'a' }[label] || label) + ' in ' + guide.key;
    }
    function guideButton(label, text, mode) {
      var b = htmlEl(doc, 'button', 'st-audio-btn', text);
      b.type = 'button';
      b.setAttribute('data-st-guide', label);
      b.setAttribute('data-st-guide-mode', mode);
      b.addEventListener('click', function () { playGuide(label, b, mode); });
      return b;
    }

    // Only compare complete words the teacher included. A pair of forms
    // needs a different prompt from the cap/cape contrast in the base words.
    function pairedForms(word) {
      var change = verbChange(word);
      if (!change) return null;
      var pair = change.suffix === 'ed' ? ['hopped','hoped'] : ['hopping','hoping'];
      if (pair.indexOf(word) >= 0 && pair.every(function (w) { return run.words.indexOf(w) >= 0; })) {
        return { words: pair, title: 'Compare vowels', prompt: 'Which word has the short o in hop? Which keeps the long o in hope?' };
      }
      var forms = wordFamily(word).slice(1);
      if (forms.length === 2 && forms.every(function (w) { return run.words.indexOf(w) >= 0; })) {
        return { words: forms, title: 'Compare endings', prompt: 'Find the base “' + change.base + '”. Say each ending and use each word in a sentence.' };
      }
      return null;
    }
    function appendSoundComparison(label, parent, controls, trial) {
      var pair = trial && pairedForms(trial.word);
      var mate = trial && (trial.meaningPair || silentVowelPair(trial.word, run.words));
      var other = SOUND_CONTRASTS[label], wholeWords = !!(pair || mate);
      if (!wholeWords && !other) return;
      var names = pair ? pair.words : mate ? [trial.word, mate] : [soundExample(label), soundExample(other)];
      if (mate && !trial.meaningPair && names[0].length > names[1].length) names.reverse();
      var title = pair ? pair.title : mate ? 'Hear both words' : 'Compare sounds';
      var description = title + '. ' + names.join(' and ');
      var button = htmlEl(doc, 'button', 'st-audio-btn', title);
      button.type = 'button';
      button.setAttribute('data-st-compare', label);
      button.setAttribute('aria-label', description);
      if (wholeWords) button.setAttribute('data-st-compare-words', names.join(' '));
      var line = htmlEl(doc, 'p', 'st-other-line');
      line.hidden = true;
      var pieces = names.map(function (name, i) {
        if (i) line.appendChild(doc.createTextNode(' · '));
        var span = htmlEl(doc, 'strong', 'st-line-word', name);
        line.appendChild(span);
        return span;
      });
      line.appendChild(doc.createTextNode(pair ? '. ' + pair.prompt : !mate ? '. Say both. What changes?' : trial.meaningPair ?
        '. Same sounds. Which spelling means “' + MEANING_PAIRS[mate].sense + '”?' :
        '. Cover the silent e. Say the short vowel. Uncover it and read the new word.'));
      button.addEventListener('click', function () {
        if (button.classList.contains('st-audio-playing')) { stopKokoroVoice(win); return; }
        var done = markPlaying(button);
        line.hidden = false;
        function clear() {
          pieces.forEach(function (piece) { piece.classList.remove('st-line-current'); });
        }
        withVoiceBank(function (bank) {
          var sounds = bank.phonemes || {};
          var clips = wholeWords ? names.map(function (w) {
            return safeAudioUri(currentConfig.audioClips && currentConfig.audioClips[w]) || lookupKokoroWord(win,w);
          }) : [safeAudioUri(sounds[label]), anchorRecording(bank, label),
            safeAudioUri(sounds[other]), anchorRecording(bank, other)];
          if (!clips.every(Boolean)) {
            done(); audioNote.textContent = 'Read the two examples aloud together.'; return;
          }
          button.textContent = 'Stop comparison';
          button.setAttribute('aria-label', 'Stop comparison');
          playKokoroSequence(win, clips, wholeWords ? 450 : 180, function () {
            clear(); done(); button.textContent = title;
            button.setAttribute('aria-label', description);
          }, function (index) {
            clear(); pieces[wholeWords ? index : Math.floor(index / 2)].classList.add('st-line-current');
          });
        }, wholeWords ? names : [], null, wholeWords ? [] : ['sounds']);
      });
      parent.appendChild(line);
      controls.appendChild(button);
    }
    var soundList = [];
    // The full bank lives in the cottage. A student export carries just
    // the sounds, letter names and word recordings for its own lesson.
    var closePractice = null;
    function practiceButton(parent, id, title, fn, cls) {
      var btn = htmlEl(doc, 'button', cls || 'st-btn', title);
      btn.type = 'button'; btn.setAttribute('data-st-practice', id);
      if (id === 'close' || id === 'back') appendBilingualAction(btn, 'back');
      else if (id === 'next' || id === 'continue') appendBilingualAction(btn, 'next');
      else if (id === 'check') appendBilingualAction(btn, 'check');
      else if (id === 'listen' || id === 'hear' || id === 'read') appendBilingualAction(btn, 'listen');
      btn.addEventListener('click', function () { fn(btn); });
      parent.appendChild(btn);
      return btn;
    }
    function practiceRoom(opener, title) {
      if (closePractice) closePractice();
      stopKokoroVoice(win);
      var dialog = htmlEl(doc, 'dialog', 'st-workshop');
      var dlgTitleId = 'st-dlg-title-' + mountId;
      dialog.setAttribute('aria-labelledby', dlgTitleId);
      dialog.setAttribute('aria-modal', 'true');
      var head = htmlEl(doc, 'div', 'st-workshop-head');
      head.appendChild(buildWorkshopHills(doc));
      var friend = buildCompanionSvg(doc, cottage.companion, 'curious');
      friend.setAttribute('aria-hidden', 'true');
      head.appendChild(friend);
      var name = htmlEl(doc, 'div', 'st-workshop-name');
      var dlgHeading = htmlEl(doc, 'h2', '', title);
      dlgHeading.id = dlgTitleId;
      name.appendChild(dlgHeading);
      var step = htmlEl(doc, 'div', 'st-workshop-step');
      name.appendChild(step); head.appendChild(name);
      var leaveFns = [], quietFns = [];
      function silence() {
        var list = quietFns.splice(0, quietFns.length);
        for (var qi = list.length - 1; qi >= 0; qi--) {
          if (typeof list[qi] === 'function') list[qi]();
        }
        stopKokoroVoice(win);
      }
      function runLeave() {
        silence();
        var list = leaveFns.splice(0, leaveFns.length);
        for (var li = list.length - 1; li >= 0; li--) {
          if (typeof list[li] === 'function') list[li]();
        }
      }
      function close() {
        if (closePractice !== close) return;
        closePractice = null;
        runLeave();
        audioNote.textContent = '';
        if (dialog.open && typeof dialog.close === 'function') dialog.close();
        dialog.remove();
        var shouldSyncReading = readingChangedDuringDialog;
        readingChangedDuringDialog = false;
        if (shouldSyncReading && view === 'cottage') {
          if (showJournal || showAlbum) {
            var openerAct = opener && typeof opener.getAttribute === 'function' ? opener.getAttribute('data-st-action') : '';
            render();
            var nextFocus = openerAct ? stage.querySelector('[data-st-action="' + openerAct + '"]') : null;
            if (nextFocus && typeof nextFocus.focus === 'function') nextFocus.focus({ preventScroll: true });
            return;
          }
          syncReadingDoorBadges();
        }
        if (opener && opener.isConnected) opener.focus({ preventScroll: true });
      }
      closePractice = close;
      practiceButton(head, 'close', 'Close', close);
      dialog.appendChild(head);
      var body = htmlEl(doc, 'div', 'st-workshop-body');
      dialog.appendChild(body); rootEl.appendChild(dialog);
      dialog.addEventListener('cancel', function (e) { e.preventDefault(); close(); });
      dialog.addEventListener('close', close);
      dialog.addEventListener('keydown', function (e) {
        e.stopPropagation();
        if (e.key === 'Escape') { e.preventDefault(); close(); }
      });
      if (typeof dialog.showModal === 'function') dialog.showModal();
      else { dialog.setAttribute('open', ''); dialog.setAttribute('role', 'dialog'); }
      function screen(id, index, question, instruction) {
        runLeave();
        dialog.setAttribute('data-st-phase', id);
        step.textContent = index;
        body.textContent = '';
        var heading = htmlEl(doc, 'h3', '', question);
        heading.tabIndex = -1;
        body.appendChild(heading);
        body.appendChild(htmlEl(doc, 'p', 'st-practice-instruction', instruction));
        heading.focus({ preventScroll: true });
        dialog.scrollTop = 0;
      }
      return { dialog: dialog, body: body, screen: screen, close: close, silence: silence,
        onQuiet: function (fn) {
          if (typeof fn !== 'function') return function () {};
          quietFns.push(fn);
          return function () {
            var idx = quietFns.indexOf(fn);
            if (idx >= 0) quietFns.splice(idx, 1);
          };
        },
        onLeave: function (fn) {
          if (typeof fn !== 'function') return function () {};
          leaveFns.push(fn);
          return function () {
            var idx = leaveFns.indexOf(fn);
            if (idx >= 0) leaveFns.splice(idx, 1);
          };
        } };
    }

    function playGlossaryPhrase(phraseText, triggerBtn) {
      var toks = tokenizeSpokenWords(phraseText);
      if (!toks.length) return false;
      stopKokoroVoice(win);
      withVoiceBank(function (bank) {
        var uris = [];
        for (var i = 0; i < toks.length; i++) {
          var c = storyWordClip(bank, toks[i]);
          if (c) uris.push(c);
        }
        if (!uris.length) return;
        var doneP = triggerBtn ? markPlaying(triggerBtn) : null;
        playKokoroSequence(win, uris, 70, function () { if (doneP) doneP(); }, null, function () { if (doneP) doneP(); }, null, resolveAudioRate(udl));
      }, toks);
      return true;
    }

    function openListeningRoom(opener, initialTaskId) {
      var customTasks = buildCustomPassageTasks(currentConfig.customPassages, currentConfig.customPassage);
      var allAvailableTasks = customTasks.length ? LISTENING_TASKS.concat(customTasks) : LISTENING_TASKS.slice();
      var isOfflineBundle = !!options.offlineStudent && isMultiPassageBundle(currentConfig.listening);
      var bundleIds = isOfflineBundle ? listeningIds(currentConfig.listening, currentConfig.customPassage, currentConfig.customPassages) : [];
      var bundleTasks = isOfflineBundle
        ? bundleIds.map(function (id) { return listeningTask(id, currentConfig.customPassage, currentConfig.customPassages); }).filter(Boolean)
        : allAvailableTasks;
      var task = null;
      if (isOfflineBundle) {
        task = (initialTaskId && bundleIds.indexOf(initialTaskId) >= 0)
          ? listeningTask(initialTaskId, currentConfig.customPassage, currentConfig.customPassages)
          : bundleTasks[0];
      } else {
        task = (initialTaskId && !options.offlineStudent)
          ? listeningTask(initialTaskId, currentConfig.customPassage, currentConfig.customPassages)
          : listeningTask(currentConfig.listening, currentConfig.customPassage, currentConfig.customPassages);
      }
      if (!task && options.offlineStudent) return;
      task = task || listeningTask(run.subject === 'math' ? 'math1' : run.subject === 'vocab' ? 'sentence1' : 'read1', currentConfig.customPassage, currentConfig.customPassages);
      var room = practiceRoom(opener, 'Listening library');
      var body = room.body, slow = resolveAudioRate(udl) < 1, autoAsk = typeof udl.autoAsk === 'boolean' ? udl.autoAsk : Boolean(udl.readAloud), onAutoQuestion = null, active = null, lines, problem, card, controls, status;
      function roomAudioRate() {
        var base = resolveAudioRate(udl);
        var sharedSlow = getSharedUdlSlowRate(win);
        var eff = (sharedSlow < 1 && base > sharedSlow) ? sharedSlow : base;
        return slow ? Math.min(0.8, eff) : eff;
      }
      var activeWordSession = null, activeLineAnimCancel = null, replayBtnRef = null, watchStoryBtnRef = null, storyboardRef = null, wordStudioRef = null, focusGuideBtnRef = null, smoothStarsRef = null, activeReadBand = 'all', activeMathSchema = 'all', listenSearchQuery = '', listenUnreadOnly = false;
      room.dialog.classList.add('st-reader','st-listen-room');
      function stopPassagePlayback() {
        if (activeLineAnimCancel) { var cFn = activeLineAnimCancel; activeLineAnimCancel = null; cFn(); }
        if (replayBtnRef && typeof replayBtnRef.__stStopReplay === 'function') replayBtnRef.__stStopReplay();
        if (watchStoryBtnRef && typeof watchStoryBtnRef.__stStopStoryAnim === 'function') watchStoryBtnRef.__stStopStoryAnim(true);
        if (activeWordSession) { var ws = activeWordSession; activeWordSession = null; ws.stop(); }
        clearKaraokeHighlights(room.dialog);
        stopKokoroVoice(win);
      }
      function listenKeys(e) {
        if (e.metaKey || e.altKey || e.ctrlKey || e.repeat) return;
        if (room.dialog.getAttribute('data-st-phase') !== 'listening') return;
        var tag = e.target && e.target.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
        if (e.key === 'a' || e.key === 'A') {
          var rpBtn = room.dialog.querySelector('[data-st-practice="replay-anim"]');
          if (rpBtn && !rpBtn.hidden && !rpBtn.disabled) { e.preventDefault(); rpBtn.click(); return; }
        }
        if (e.key === 'm' || e.key === 'M') {
          var wsBtn = room.dialog.querySelector('[data-st-practice="play-story-anim"]');
          if (wsBtn && !wsBtn.hidden && !wsBtn.disabled) { e.preventDefault(); wsBtn.click(); return; }
        }
        if (e.key === 'w' || e.key === 'W') {
          var whBtn = room.dialog.querySelector('[data-st-practice="word-help"]');
          if (whBtn && !whBtn.hidden && !whBtn.disabled) { e.preventDefault(); whBtn.click(); return; }
        }
        if (e.key === 'g' || e.key === 'G') {
          var fgBtn = room.dialog.querySelector('[data-st-practice="line-focus"]');
          if (fgBtn && !fgBtn.hidden && !fgBtn.disabled) { e.preventDefault(); fgBtn.click(); return; }
        }
        if (e.key === 'h' || e.key === 'H') {
          var qBtn = room.dialog.querySelector('[data-st-practice="hear-question"]');
          var rBtn = room.dialog.querySelector('[data-st-practice="hear-retell"]');
          var targetBtn = (qBtn && !qBtn.hidden && (!qBtn.parentNode || !qBtn.parentNode.hidden)) ? qBtn : (rBtn && !rBtn.hidden ? rBtn : null);
          if (targetBtn) { e.preventDefault(); targetBtn.click(); }
        } else if (e.key === 'r' || e.key === 'R') {
          var readBtn = controls && controls.querySelector('[data-st-practice="listen-' + task.id + '"]');
          if (readBtn && !readBtn.hidden) { e.preventDefault(); readBtn.click(); }
        } else if (e.key === 's' || e.key === 'S') {
          var tipBtn = room.dialog.querySelector('[data-st-practice="listen-tip"]');
          if (tipBtn && !tipBtn.hidden && !(tipBtn.closest && tipBtn.closest('[hidden]'))) {
            e.preventDefault(); tipBtn.click(); return;
          }
          var helpFold = room.dialog.querySelector('details.st-model-help');
          if (helpFold) {
            e.preventDefault();
            helpFold.open = !helpFold.open;
            var sum = helpFold.querySelector('summary');
            if (sum && typeof sum.focus === 'function') sum.focus({ preventScroll: true });
            return;
          }
          var slowBtn = room.dialog.querySelector('[data-st-practice="listen-slow"]');
          if (slowBtn && !slowBtn.hidden && !slowBtn.disabled && !(slowBtn.closest && slowBtn.closest('[hidden]'))) {
            e.preventDefault(); slowBtn.click();
          }
        }
      }
      room.dialog.addEventListener('keydown', listenKeys);

      // Keep the page outside the dialog still. Move only when a new line
      // or a piece of feedback would otherwise be outside the reading area.
      function reveal(el, above) {
        var box = room.dialog.getBoundingClientRect(), rect = el.getBoundingClientRect();
        var top = box.top + 12;
        if (lines.length && win.getComputedStyle(controls).position === 'sticky') top += controls.offsetHeight;
        if (above && rect.top < top) room.dialog.scrollTop += rect.top - top;
        else if (rect.bottom > box.bottom - 12) room.dialog.scrollTop += rect.bottom - box.bottom + 12;
      }
      function resetHighlight() {
        lines.forEach(function (row) { row.classList.remove('st-listen-current'); });
        clearKaraokeHighlights(room.dialog);
      }
      var activeFrame=null, currentLine=0, watchId=0;
      var reduceMotion=win.matchMedia && win.matchMedia('(prefers-reduced-motion: reduce)');
      function motionOkay() { return !udl.calm && !udl.reducedMotion && !(reduceMotion && reduceMotion.matches); }
      function stopFollowing() {
        if (watchId && win.cancelAnimationFrame) win.cancelAnimationFrame(watchId);
        watchId=0;
      }
      // Use the audio clock, including speed changes and pauses. The
      // timeupdate listener still handles text when frames are unavailable.
      function watchAudio(clip,tick) {
        stopFollowing();
        if (!win.requestAnimationFrame || !motionOkay()) return;
        var last=-1;
        function next() {
          watchId=0;
          if (win.__stActiveVoice!==clip || clip.paused) return;
          if (motionOkay()) {
            if (Math.abs(clip.currentTime-last)>=.032) {
              last=clip.currentTime;tick(last);
            }
            watchId=win.requestAnimationFrame(next);
          }
        }
        watchId=win.requestAnimationFrame(next);
      }
      function showPage(i) {
        if (currentLine!==i || !activeFrame) {
          var drawing=readingFrame(doc,task,i);
          if (activeFrame && activeFrame.svg.parentNode===card) {
            if (motionOkay()) addSvgClassToken(drawing.svg,'st-scene-enter');
            card.replaceChild(drawing.svg,activeFrame.svg);
          }
          else card.insertBefore(drawing.svg,card.firstChild);
          activeFrame=drawing;
          currentLine=i;
        }
        if (storyboardRef) storyboardRef.setActive(i);
        if (focusGuideBtnRef && typeof focusGuideBtnRef.__stSetSpotlight === 'function') focusGuideBtnRef.__stSetSpotlight(i);
      }
      // If a shared recording cannot load, the same button reads the passage
      // one word at a time instead.
      var noBookVoice = Object.create(null);
      var simpleWording = false;
      var syllableDots = false;
      function activePassageSentences() {
        return (simpleWording && task && task.kind === 'read' && SIMPLE_READ_SENTENCES[task.id])
          ? SIMPLE_READ_SENTENCES[task.id]
          : passageSentencesOf(task);
      }
      function activePassageTiming(id) {
        var dyn = isMinibookReadId(id) ? minibookTiming(win, getVoiceBank(win), id) : null;
        return {
          marks: (dyn && Array.isArray(dyn.marks) && dyn.marks.length) ? dyn.marks : (task && task.data && Array.isArray(task.data.marks) ? task.data.marks : []),
          duration: (dyn && typeof dyn.duration === 'number') ? dyn.duration : (task && task.data && task.data.duration),
          wordMarks: (dyn && Array.isArray(dyn.wordMarks)) ? dyn.wordMarks : (task && task.data && task.data.wordMarks)
        };
      }
      function narrated(id) { return isRecordedReadId(id) || (isMinibookReadId(id) && !noBookVoice[id]); }
      // A few passage words were recorded only with the mini-books.
      function wordVoices() {
        var bank = getVoiceBank(win);
        return !options.offlineStudent && isMinibookReadId(task.id) && minibookPack(task.id) !== 'comp_reads' && !noBookVoice[task.id] && !(bank && bank.bookReads && bank.bookReads[task.id]) ? [task.id] : [];
      }
      function play(btn, id, echo) {
        var isSingle = !!(echo && typeof echo.singleSentence === 'number');
        function tick(seconds) {
          var activeDur = (win && win.__stActiveVoice && isFinite(win.__stActiveVoice.duration) && win.__stActiveVoice.duration > 0) ? win.__stActiveVoice.duration : undefined;
          var timing = activePassageTiming(id);
          var karaokeDeps = {
            audioDuration: activeDur,
            marks: timing.marks,
            duration: timing.duration,
            wordMarks: timing.wordMarks,
            disableExactWordMarks: !!simpleWording,
            passageSentencesOf: function () { return activePassageSentences(); }
          };
          if (isSingle) {
            var sRow = lines[echo.singleSentence];
            if (sRow && !sRow.classList.contains('st-listen-current')) {
              resetHighlight();
              sRow.classList.add('st-listen-current');
              showPage(echo.singleSentence);
              reveal(sRow, true);
            }
            var absSingleSec = seconds + (timing.marks[echo.singleSentence] || 0);
            if (task.kind === 'read' && narrated(id) && sRow) {
              var sTok = resolveKaraokeTokenAtTime(task, echo.singleSentence, absSingleSec, karaokeDeps);
              if (sTok >= 0) highlightKaraokeToken(sRow, sTok);
              else clearKaraokeHighlights(sRow);
            }
            if (motionOkay() && activeFrame) activeFrame.seek(absSingleSec);
            else if (activeFrame) activeFrame.still();
            return;
          }
          if (echo) {
            echo.follow(seconds);
            return;
          }
          if (!lines.length) return;
          var marks=timing.marks, i=0;
          while (i+1<marks.length && seconds>=marks[i+1]) i++;
          var row=lines[i];
          if (!row.classList.contains('st-listen-current')) {
            resetHighlight();
            row.classList.add('st-listen-current');
            showPage(i);
            reveal(row,true);
          }
          if (task.kind === 'read' && narrated(id) && row) {
            var mp3Tok = resolveKaraokeTokenAtTime(task, i, seconds, karaokeDeps);
            if (mp3Tok >= 0) highlightKaraokeToken(row, mp3Tok);
            else clearKaraokeHighlights(row);
          }
          if (motionOkay()) activeFrame.seek(seconds);
          else activeFrame.still();
        }
        function unavailable() {
          finish();
          if (isMinibookReadId(id) && !noBookVoice[id]) { noBookVoice[id] = true; play(btn, id, echo); return; }
          if (echo && typeof echo.unavailable === 'function') echo.unavailable();
          else status.textContent='The recording could not play. Read the words aloud together.';
        }
        function pause(clip) {
          if (!clip.paused) {
            clip.__stPlayRequest=null;
            clip.pause(); stopFollowing();
            clearKaraokeHighlights(room.dialog);
            if (!isSingle) btn.textContent='Continue';
            else btn.setAttribute('aria-label', 'Hear sentence ' + (echo.singleSentence + 1));
            btn.classList.remove('st-audio-playing');
            return;
          }
          if (!isSingle) btn.textContent='Pause';
          else btn.setAttribute('aria-label', 'Stop sentence ' + (echo.singleSentence + 1));
          btn.classList.add('st-audio-playing');
          try {
            clip.__stResume();
            if (lines.length) watchAudio(clip,tick);
          } catch (_) {
            stopKokoroVoice(win); unavailable();
          }
        }
        if (active===btn && activeWordSession) {
          stopPassagePlayback();
          return;
        }
        if (active===btn && win.__stActiveVoice) {
          if (isSingle) { stopPassagePlayback(); return; }
          pause(win.__stActiveVoice); return;
        }
        if (btn.classList.contains('st-audio-playing')) { stopPassagePlayback(); return; }
        stopPassagePlayback();
        var done=markPlaying(btn), title=isSingle ? '' : btn.textContent;
        function finish() {
          stopFollowing();
          if (activeWordSession) activeWordSession = null;
          if (done) {
            done();
            if (isSingle) btn.setAttribute('aria-label', 'Hear sentence ' + (echo.singleSentence + 1));
            else btn.textContent=title;
          }
          resetHighlight();
          if (active===btn) active=null;
        }
        status.textContent='';
        if (task.kind === 'read' && task.data && task.data.audioDataUri && safeAudioUri(task.data.audioDataUri) && !echo) {
          var customConfig = { rate: slow ? 0.8 : 1, timeline: tick, onError: unavailable };
          if (!isSingle && id === task.id) customConfig.onEnded = function () { if (autoAsk && typeof onAutoQuestion === 'function') onAutoQuestion(); };
          if (playRecordedAudioUri(win, task.data.audioDataUri, finish, customConfig)) {
            active = btn;
            btn.textContent = 'Pause';
            tick(0);
            if (lines.length) watchAudio(win.__stActiveVoice, tick);
            return;
          }
        }
        if (task.kind === 'read' && !narrated(id)) {
          var wordSents = passageSentencesOf(task);
          var startIdx = isSingle ? echo.singleSentence : (echo ? echo.index : 0);
          var endIdx = isSingle ? echo.singleSentence : (echo ? echo.index : (wordSents.length - 1));
          var stoppedW = false, cancelWAnim = null, nextWTimer = 0;
          var schedW = (win && typeof win.setTimeout === 'function') ? function (fn, ms) { return win.setTimeout(fn, ms); } : setTimeout;
          var unschedW = (win && typeof win.clearTimeout === 'function') ? function (tid) { return win.clearTimeout(tid); } : clearTimeout;
          var wordSession = {
            stop: function () {
              if (stoppedW) return;
              stoppedW = true;
              if (nextWTimer) { unschedW(nextWTimer); nextWTimer = 0; }
              if (cancelWAnim) { var c = cancelWAnim; cancelWAnim = null; c(); }
              stopKokoroVoice(win);
              finish();
            }
          };
          activeWordSession = wordSession;
          active = btn;
          if (isSingle) btn.setAttribute('aria-label', 'Stop sentence ' + (echo.singleSentence + 1));
          else btn.textContent = 'Stop';
          var extRead = isExtendedReadId(id);
          var allToksW = [];
          for (var wi = startIdx; wi <= endIdx; wi++) allToksW = allToksW.concat(tokenizeSpokenWords(wordSents[wi]));
          withVoiceBank(function (bank) {
            if (stoppedW) return;
            var extEntry = extRead && bank && bank.listeningExt && bank.listeningExt[id];
            var lineAt = startIdx;
            function playWordLine() {
              if (stoppedW) return;
              if (lineAt > endIdx) {
                var wasEchoTurn = !!(echo && !isSingle && typeof echo.turn === 'function');
                var shouldAutoQ = !echo && !isSingle && id === task.id && autoAsk && typeof onAutoQuestion === 'function';
                stoppedW = true;
                if (cancelWAnim) { var c = cancelWAnim; cancelWAnim = null; c(); }
                finish();
                if (wasEchoTurn) echo.turn();
                else if (shouldAutoQ) onAutoQuestion();
                return;
              }
              var curI = lineAt;
              var extUri = extEntry && Array.isArray(extEntry.clips) ? safeAudioUri(extEntry.clips[curI]) : '';
              if (extUri) {
                clearKaraokeHighlights(room.dialog);
                if (!echo || isSingle) {
                  var extRow = lines[curI];
                  if (extRow && !extRow.classList.contains('st-listen-current')) {
                    resetHighlight();
                    extRow.classList.add('st-listen-current');
                    showPage(curI);
                    reveal(extRow, true);
                  }
                }
                var extSp = sentenceTimeSpan(task, curI);
                var extArt = (echo && !isSingle && echo.illustration) ? echo.illustration : activeFrame;
                if (cancelWAnim) { var cPrevE = cancelWAnim; cancelWAnim = null; cPrevE(); }
                cancelWAnim = animateReadingFrame(extArt, extSp.start, extSp.end, roomAudioRate(), win, function () {
                  return motionOkay() && !(echo && !isSingle && hideArt);
                }, null);
                var extMarks = (Array.isArray(extEntry.marks) && Array.isArray(extEntry.marks[curI])) ? extEntry.marks[curI] : [];
                var extLastWord = -1;
                var onExtTime = function (sec) {
                  if (stoppedW) return;
                  var msNow = sec * 1000;
                  var wPos = 0;
                  while (extMarks.length && wPos + 1 < extMarks.length && msNow >= extMarks[wPos + 1]) wPos++;
                  if (wPos !== extLastWord) {
                    extLastWord = wPos;
                    if ((!echo || isSingle) && lines[curI]) highlightKaraokeToken(lines[curI], wPos);
                    if (echo && !isSingle && typeof echo.onWordIndex === 'function') echo.onWordIndex(wPos);
                  }
                  if (echo && !isSingle && typeof echo.follow === 'function') echo.follow(sec);
                };
                var extErr = false;
                var okExt = playRecordedAudioUri(win, extUri, null, {
                  keepSeq: true,
                  rate: roomAudioRate(),
                  followWords: true,
                  timeline: onExtTime,
                  onEnded: function () {
                    if (stoppedW || extErr) return;
                    if (cancelWAnim) { var cDoneE = cancelWAnim; cancelWAnim = null; cDoneE(); }
                    clearKaraokeHighlights(room.dialog);
                    nextWTimer = schedW(function () {
                      nextWTimer = 0;
                      if (stoppedW || extErr) return;
                      lineAt += 1;
                      playWordLine();
                    }, lineAt < endIdx ? (slow ? 240 : 160) : 0);
                  },
                  onError: function () {
                    extErr = true;
                    if (!stoppedW) { stoppedW = true; unavailable(); }
                  }
                });
                if (!okExt && !stoppedW) { extErr = true; stoppedW = true; unavailable(); }
                else if (okExt) onExtTime(0);
                return;
              }
              var toks = tokenizeSpokenWords(wordSents[curI]);
              var uris = [], tokMap = [];
              toks.forEach(function (tok, tokIdx) {
                var u = (tok === 'a' || tok === 'i')
                  ? safeAudioUri(bank && bank.letters && bank.letters[tok])
                  : lookupKokoroWord(win, tok);
                if (u) {
                  uris.push(u);
                  tokMap.push(tokIdx);
                }
              });
              if (!uris.length) {
                stoppedW = true;
                unavailable();
                return;
              }
              clearKaraokeHighlights(room.dialog);
              if (!echo || isSingle) {
                var rowEl = lines[curI];
                if (rowEl && !rowEl.classList.contains('st-listen-current')) {
                  resetHighlight();
                  rowEl.classList.add('st-listen-current');
                  showPage(curI);
                  reveal(rowEl, true);
                }
              }
              var sp = sentenceTimeSpan(task, curI);
              var targetArt = (echo && !isSingle && echo.illustration) ? echo.illustration : activeFrame;
              if (cancelWAnim) { var cPrev = cancelWAnim; cancelWAnim = null; cPrev(); }
              cancelWAnim = animateReadingFrame(targetArt, sp.start, sp.end, roomAudioRate(), win, function () {
                return motionOkay() && !(echo && !isSingle && hideArt);
              }, null);
              var seqErr = false;
              var startedW = playKokoroSequence(win, uris, slow ? 170 : 115, function () {
                if (stoppedW || seqErr) return;
                if (cancelWAnim) { var cDone = cancelWAnim; cancelWAnim = null; cDone(); }
                clearKaraokeHighlights(room.dialog);
                nextWTimer = schedW(function () {
                  nextWTimer = 0;
                  if (stoppedW || seqErr) return;
                  lineAt += 1;
                  playWordLine();
                }, lineAt < endIdx ? (slow ? 240 : 160) : 0);
              }, function (wordPos) {
                if (stoppedW) return;
                var mappedTokIdx = (wordPos >= 0 && wordPos < tokMap.length) ? tokMap[wordPos] : wordPos;
                if ((!echo || isSingle) && lines[curI]) {
                  highlightKaraokeToken(lines[curI], mappedTokIdx);
                }
                if (echo && !isSingle) {
                  if (typeof echo.onWordIndex === 'function') echo.onWordIndex(mappedTokIdx);
                  if (typeof echo.follow === 'function') {
                    var frac = uris.length > 0 ? (wordPos / uris.length) : 0;
                    echo.follow(frac * (sp.end - sp.start));
                  }
                }
              }, function () {
                seqErr = true;
                if (!stoppedW) { stoppedW = true; unavailable(); }
              }, null, roomAudioRate());
              if (startedW === false && !stoppedW) { seqErr = true; stoppedW = true; unavailable(); }
            }
            playWordLine();
          }, allToksW, function () {
            if (!stoppedW) { stoppedW = true; unavailable(); }
          }, extRead ? ['listening_ext'] : []);
          return;
        }
        withVoiceBank(function (bank) {
          var shared=isMinibookReadId(id), pages=shared && bank.bookReads && bank.bookReads[id];
          var uri=shared ? (echo ? safeAudioUri(pages && pages[echo.index]) : minibookRecording(win,bank,id)) : safeAudioUri(bank.listening && bank.listening[id]);
          if (echo && !shared) uri=echoClip(id,echo.index,uri);
          if (!uri) {
            var fallbackLine = LISTENING_TEXT && typeof LISTENING_TEXT[id] === 'string' ? LISTENING_TEXT[id] : '';
            if (fallbackLine && !echo) {
              var spokeOff = speakOfflineText(win, fallbackLine, roomAudioRate(), finish);
              if (spokeOff) {
                active = btn;
                btn.textContent = 'Stop';
                return;
              }
            }
            unavailable();
            return;
          }
          var config={rate:roomAudioRate(),timeline:tick,onError:unavailable};
          if (echo && !isSingle) config.onEnded=echo.turn;
          else if (!isSingle && id === task.id) config.onEnded=function () { if (autoAsk && typeof onAutoQuestion === 'function') onAutoQuestion(); };
          if (!playRecordedAudioUri(win,uri,finish,config)) { unavailable();return; }
          active=btn;
          if (isSingle) btn.setAttribute('aria-label', 'Stop sentence ' + (echo.singleSentence + 1));
          else btn.textContent='Pause';
          tick(0);
          if (lines.length) watchAudio(win.__stActiveVoice,tick);
        },[],unavailable,[isMinibookReadId(id) ? id : 'listening']);
      }
      var phrases=false, hideArt=false;
      function echoPage(opener) {
        stopPassagePlayback();
        var passage=doc.createDocumentFragment(), oldScroll=room.dialog.scrollTop;
        while (body.firstChild) passage.appendChild(body.firstChild);
        var step=room.dialog.querySelector('.st-workshop-step');
        var oldStep=step.textContent;
        room.dialog.setAttribute('data-st-phase','echo');
        var index=currentLine, count=lines.length, echoPrev=null, echoNext=null, echoPlay=null, echoSlowBtn=null, echoReplayBtn=null, echoWordBtn=null;
        var echoRecUrl = '', echoRecAudio = null, echoRecMedia = null, echoRecStream = null, echoRecTimer = null;
        function cleanupEchoSelfRec() {
          if (echoRecTimer) { clearTimeout(echoRecTimer); echoRecTimer = null; }
          if (echoRecMedia && echoRecMedia.state === 'recording') {
            try { echoRecMedia.stop(); } catch (_) {}
          }
          echoRecMedia = null;
          if (echoRecStream && typeof echoRecStream.getTracks === 'function') {
            try { echoRecStream.getTracks().forEach(function (tr) { tr.stop(); }); } catch (_) {}
          }
          echoRecStream = null;
          if (echoRecAudio) {
            try { echoRecAudio.pause(); } catch (_) {}
            echoRecAudio = null;
          }
          if (echoRecUrl && win && win.URL && typeof win.URL.revokeObjectURL === 'function') {
            try { win.URL.revokeObjectURL(echoRecUrl); } catch (_) {}
          }
          echoRecUrl = '';
        }
        function echoKeys(e) {
          if (e.metaKey || e.altKey || e.ctrlKey || e.repeat) return;
          var tag = e.target && e.target.tagName;
          if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
          if (e.key === 'ArrowRight' && echoNext) { e.preventDefault(); echoNext.click(); }
          else if (e.key === 'ArrowLeft' && echoPrev) { e.preventDefault(); echoPrev.click(); }
          else if ((e.key === 'h' || e.key === 'H' || e.key === 'r' || e.key === 'R') && echoPlay) { e.preventDefault(); echoPlay.click(); }
          else if ((e.key === 's' || e.key === 'S') && echoSlowBtn) { e.preventDefault(); echoSlowBtn.click(); }
          else if ((e.key === 'a' || e.key === 'A') && echoReplayBtn && !echoReplayBtn.disabled) { e.preventDefault(); echoReplayBtn.click(); }
          else if ((e.key === 'w' || e.key === 'W') && echoWordBtn) { e.preventDefault(); echoWordBtn.click(); }
        }
        room.dialog.addEventListener('keydown', echoKeys);
        var leaveEcho = room.onLeave(function () {
          room.dialog.removeEventListener('keydown', echoKeys);
          cleanupEchoSelfRec();
          if (echoReplayBtn && typeof echoReplayBtn.__stStopReplay === 'function') echoReplayBtn.__stStopReplay();
          stopPassagePlayback();
        });
        function back() {
          if (leaveEcho) { leaveEcho(); leaveEcho = null; }
          room.dialog.removeEventListener('keydown', echoKeys);
          cleanupEchoSelfRec();
          if (echoReplayBtn && typeof echoReplayBtn.__stStopReplay === 'function') echoReplayBtn.__stStopReplay();
          stopPassagePlayback();
          body.textContent='';
          body.appendChild(passage);
          step.textContent=oldStep;
          room.dialog.setAttribute('data-st-phase','listening');
          showPage(index); activeFrame.still();
          room.dialog.scrollTop=oldScroll;
          opener.focus({preventScroll:true});
          reveal(opener,true);
        }
        function drawSentence() {
          cleanupEchoSelfRec();
          if (echoReplayBtn && typeof echoReplayBtn.__stStopReplay === 'function') echoReplayBtn.__stStopReplay();
          stopPassagePlayback();
          var current=echoSentence(task.id,index,task);
          var echoSimpleOn = !!(simpleWording && SIMPLE_READ_SENTENCES[task.id] && SIMPLE_READ_SENTENCES[task.id][index]);
          if (echoSimpleOn) {
            var sLine = SIMPLE_READ_SENTENCES[task.id][index];
            var baseAt = (task.data && Array.isArray(task.data.marks) && typeof task.data.marks[index] === 'number') ? task.data.marks[index] : (index * 3.6);
            var sParts = sLine.replace(/([,;])\s+/g, '$1\n').split('\n').filter(Boolean);
            current = {
              text: sLine,
              cue: 'Read smoothly in plain language. Pause lightly at commas.',
              groups: (sParts.length > 1 ? sParts : [sLine]).map(function (pt, pi) { return { text: pt, at: baseAt + pi * 1.4 }; })
            };
          }
          var displayGroups = syllableDots
            ? current.groups.map(function (g) { return { text: formatSentenceWithSyllableDots(g.text), at: g.at }; })
            : current.groups;
          body.textContent='';
          step.textContent=task.title + (echoSimpleOn ? ' · Simpler wording' : '');
          var page=htmlEl(doc,'div','st-echo-page');
          page.setAttribute('data-st-echo-line',String(index));
          if (echoSimpleOn) page.setAttribute('data-st-echo-simple', '1');
          var illustration=readingFrame(doc,task,index);
          var drawing=htmlEl(doc,'div','st-echo-art');
          drawing.appendChild(illustration.svg);
          var text=htmlEl(doc,'div','st-echo-words');
          var number=htmlEl(doc,'h3','','Echo reading · '+(index+1)+' of '+count);
          number.tabIndex=-1;
          text.appendChild(number);
          var line=htmlEl(doc,'p','st-echo-line');
          text.appendChild(line);
          var echoStudio = buildEchoWordHelpAndKaraoke(doc, {
            lineEl: line,
            groups: displayGroups,
            grouped: phrases,
            bannerText: P10_STUDIO_COPY.echoStudio.wordHelpBanner,
            wireRovingArrowKeys: wireRovingArrowKeys,
            soundTiles: soundTiles,
            buildSoundBoxesEl: buildSoundBoxesEl,
            onPhonemeClick: playPhonemeTile,
            onBlendAll: playPhonemeWave,
            getWordSyllables: getWordSyllables,
            appendSyllableButtons: appendSyllableButtons,
            hasWordAudio: function (cleanWord) {
              var b = getVoiceBank(win);
              if (!b || (!b.words && !b.letters)) return true;
              return !!storyWordClip(b, cleanWord);
            },
            playWord: function (cleanWord, triggerBtn) {
              stopPassagePlayback();
              var bNow = getVoiceBank(win);
              var knownNow = (!bNow || (!bNow.words && !bNow.letters)) ? true : (!!storyWordClip(bNow, cleanWord) || wordVoices().length > 0);
              withVoiceBank(function (bank) {
                var clip = storyWordClip(bank, cleanWord);
                if (!clip) return;
                var doneW = triggerBtn ? markPlaying(triggerBtn) : null;
                playRecordedAudioUri(win, clip, function () { if (doneW) doneW(); }, { rate: roomAudioRate() });
              }, [cleanWord], undefined, wordVoices());
              return knownNow;
            },
            playPhrase: function (phraseText, triggerBtn) {
              stopPassagePlayback();
              return playGlossaryPhrase(phraseText, triggerBtn);
            },
            onToggle: function (on) {
              if (on) stopPassagePlayback();
            },
            announce: announce
          });
          var pieces = echoStudio.pieces;
          var slashTip = htmlEl(doc, 'p', 'st-echo-slash-tip', P10_STUDIO_COPY.echoStudio.phraseSlashTip);
          slashTip.setAttribute('data-st-echo-slash-tip', '1');
          slashTip.hidden = !phrases;
          text.appendChild(slashTip);
          var prompt=htmlEl(doc,'p','st-echo-prompt','Listen first, then read it aloud.');
          prompt.setAttribute('role','status');
          prompt.setAttribute('aria-atomic','true');
          text.appendChild(prompt);
          var tools=htmlEl(doc,'div','st-swap-tools');
          text.appendChild(tools);
          function clear() {
            pieces.forEach(function (p) { p.classList.remove('st-line-current'); });
            echoStudio.clearHighlight();
          }
          var highlighted=-1;
          var echo={
            index:index,
            illustration:illustration,
            onWordIndex:function (tokIdx) {
              echoStudio.highlightToken(tokIdx);
            },
            follow:function (seconds) {
              var timing = activePassageTiming(task.id);
              var elapsed=seconds+(timing.marks[index]||0), pos=0;
              while (pos+1<current.groups.length && current.groups[pos+1].at<=elapsed) pos++;
              if (highlighted!==pos) {
                pieces.forEach(function (p) { p.classList.remove('st-line-current'); });
                pieces[pos].classList.add('st-line-current');
                highlighted=pos;
              }
              if (task.kind === 'read' && narrated(task.id)) {
                var eDur = (win && win.__stActiveVoice && isFinite(win.__stActiveVoice.duration) && win.__stActiveVoice.duration > 0) ? win.__stActiveVoice.duration : undefined;
                var eTok = resolveKaraokeTokenAtTime(task, index, elapsed, { audioDuration: eDur, marks: timing.marks, duration: timing.duration, wordMarks: timing.wordMarks });
                if (eTok >= 0) echoStudio.highlightToken(eTok);
              }
              if (!hideArt && motionOkay()) illustration.seek(elapsed);
            },
            turn:function () {
              clear();
              illustration.still();
              line.classList.remove('st-echo-model');
              prompt.textContent='Your turn. Read the sentence aloud.';
              playBtn.textContent='Hear it again';
              page.setAttribute('data-st-your-turn','1');
            },
            unavailable:function () {
              clear(); illustration.still();
              line.classList.remove('st-echo-model');
              prompt.textContent='Ask a partner to read this sentence first. Then you try.';
            }
          };
          var playBtn=practiceButton(tools,'echo-play','Hear the sentence',function (btn) {
            if (echoReplayBtn && typeof echoReplayBtn.__stStopReplay === 'function') echoReplayBtn.__stStopReplay();
            if (echoStudio.isWordHelpOn()) echoStudio.setWordHelp(false);
            var pause=active===btn && win.__stActiveVoice && !win.__stActiveVoice.paused;
            if (!active) {
              page.removeAttribute('data-st-your-turn');
              highlighted=-1;
              line.classList.add('st-echo-model');
            }
            prompt.textContent=pause?'Paused. Continue when you’re ready.':'Listen first, then read it aloud.';
            play(btn,task.id,echo);
          },'st-audio-btn');
          playBtn.setAttribute('aria-keyshortcuts','H R');
          playBtn.title='Shortcut: H or R';
          echoPlay = playBtn;
          var speed=practiceButton(tools,'echo-slow','Slower',function (btn) {
            slow=!slow;btn.setAttribute('aria-pressed',String(slow));
            controls.querySelector('[data-st-practice="listen-slow"]').setAttribute('aria-pressed',String(slow));
            if (active && win.__stActiveVoice) {
              win.__stActiveVoice.playbackRate = slow ? Math.min(0.8, resolveAudioRate(udl)) : ((win && win.__stDefaultAudioRate) || 1);
              try { win.__stActiveVoice.preservesPitch = true; } catch (_) {}
            }
          },'st-audio-btn');
          speed.setAttribute('aria-pressed',String(slow));
          speed.setAttribute('aria-keyshortcuts','S');
          speed.title='Shortcut: S';
          echoSlowBtn = speed;
          echoReplayBtn = buildReplayAnimationButton(doc, {
            win: win,
            className: 'st-audio-btn st-replay-anim-btn',
            motionOkay: function () { return motionOkay() && !hideArt; },
            getFrame: function () { return illustration; },
            getSpan: function () { return sentenceTimeSpan(task, index); },
            getRate: function () { return roomAudioRate(); },
            announce: announce
          });
          tools.appendChild(echoReplayBtn);
          echoWordBtn = echoStudio.toggleBtn;
          tools.appendChild(echoWordBtn);
          var group=practiceButton(tools,'echo-phrases','Mark phrases',function (btn) {
            phrases=!phrases;
            btn.setAttribute('aria-pressed',String(phrases));
            echoStudio.setGrouped(phrases);
            slashTip.hidden = !phrases;
            announce(phrases ? P10_STUDIO_COPY.echoStudio.phraseToggleOn : P10_STUDIO_COPY.echoStudio.phraseToggleOff);
          },'st-audio-btn');
          group.setAttribute('aria-pressed',String(phrases));
          var sylBtn = practiceButton(tools, 'echo-syllables', 'Syllable dots', function (btn) {
            syllableDots = !syllableDots;
            btn.setAttribute('aria-pressed', String(syllableDots));
            announce(syllableDots ? 'Syllable dots on.' : 'Syllable dots off.');
            drawSentence();
          }, 'st-audio-btn');
          sylBtn.setAttribute('data-st-echo-syllables', '1');
          sylBtn.setAttribute('aria-pressed', String(syllableDots));
          var playMineBtn = practiceButton(tools, 'echo-play-mine', 'Play my voice', function () {
            if (!echoRecUrl) return;
            stopPassagePlayback();
            if (echoRecAudio) { try { echoRecAudio.pause(); } catch (_) {} echoRecAudio = null; }
            try {
              var aCtor = win && win.Audio;
              if (!aCtor) return;
              echoRecAudio = new aCtor(echoRecUrl);
              prompt.textContent = 'Playing back your voice (stays in memory only, never saved).';
              echoRecAudio.onended = function () { prompt.textContent = 'Nice reading! Tap Hear the sentence to compare or record again.'; };
              echoRecAudio.play().catch(function () {});
            } catch (_) {}
          }, 'st-audio-btn');
          playMineBtn.setAttribute('data-st-echo-play-mine', '1');
          playMineBtn.hidden = true;
          var recMineBtn = practiceButton(tools, 'echo-record-mine', 'Record my voice', function (btn) {
            if (echoRecMedia && echoRecMedia.state === 'recording') {
              try { echoRecMedia.stop(); } catch (_) {}
              return;
            }
            var navObj = win && win.navigator;
            if (!navObj || !navObj.mediaDevices || typeof navObj.mediaDevices.getUserMedia !== 'function' || typeof (win && win.MediaRecorder) !== 'function') {
              prompt.textContent = 'Microphone recording is not available in this browser — read aloud with a partner instead!';
              announce(prompt.textContent);
              return;
            }
            cleanupEchoSelfRec();
            stopPassagePlayback();
            playMineBtn.hidden = true;
            btn.textContent = 'Stop recording';
            btn.setAttribute('aria-pressed', 'true');
            prompt.textContent = 'Listening to your voice… (never saved or sent anywhere).';
            navObj.mediaDevices.getUserMedia({ audio: true }).then(function (stream) {
              echoRecStream = stream;
              var chunks = [];
              var rec = new win.MediaRecorder(stream);
              echoRecMedia = rec;
              rec.ondataavailable = function (ev) { if (ev.data && ev.data.size > 0) chunks.push(ev.data); };
              rec.onstop = function () {
                if (echoRecTimer) { clearTimeout(echoRecTimer); echoRecTimer = null; }
                if (echoRecStream && typeof echoRecStream.getTracks === 'function') {
                  try { echoRecStream.getTracks().forEach(function (t) { t.stop(); }); } catch (_) {}
                }
                echoRecStream = null;
                echoRecMedia = null;
                btn.textContent = 'Record my voice';
                btn.setAttribute('aria-pressed', 'false');
                if (chunks.length && win && win.URL && typeof win.URL.createObjectURL === 'function') {
                  var blob = new Blob(chunks, { type: rec.mimeType || 'audio/webm' });
                  echoRecUrl = win.URL.createObjectURL(blob);
                  playMineBtn.hidden = false;
                  prompt.textContent = 'Ready! Tap Play my voice to hear yourself read (erased automatically when you leave).';
                  announce('Recording ready to play back.');
                }
              };
              rec.start();
              echoRecTimer = setTimeout(function () { if (rec.state === 'recording') rec.stop(); }, 15000);
            }).catch(function () {
              btn.textContent = 'Record my voice';
              btn.setAttribute('aria-pressed', 'false');
              prompt.textContent = 'Microphone permission was skipped — read aloud calmly on your own!';
            });
          }, 'st-audio-btn');
          recMineBtn.setAttribute('data-st-echo-record', '1');
          recMineBtn.setAttribute('aria-pressed', 'false');
          recMineBtn.title = 'Record yourself reading this line in memory only (never saved or uploaded)';
          function picture() {
            page.classList.toggle('st-echo-no-art',hideArt);
            drawing.hidden=hideArt;
            cover.textContent=hideArt?'Show picture':'Hide picture';
            cover.setAttribute('aria-pressed',String(hideArt));
            if (echoReplayBtn && typeof echoReplayBtn.__stSyncReplay === 'function') echoReplayBtn.__stSyncReplay();
          }
          var cover=practiceButton(tools,'echo-picture','',function () { hideArt=!hideArt; picture(); });
          picture();
          page.appendChild(drawing); page.appendChild(text);
          body.appendChild(page);
          body.appendChild(htmlEl(doc,'p','st-echo-tip',current.tip));
          var buttons=htmlEl(doc,'div','st-book-nav');
          echoPrev = null; echoNext = null;
          if (index) {
            echoPrev = practiceButton(buttons,'echo-back','Previous',function () { index--;drawSentence(); });
            echoPrev.setAttribute('aria-keyshortcuts','ArrowLeft');
          }
          practiceButton(buttons,'echo-passage','Whole passage',back);
          if (index<count-1) {
            echoNext = practiceButton(buttons,'echo-next','Next sentence',function () {
              index++; drawSentence();
            },'st-btn st-btn-primary');
            echoNext.setAttribute('aria-keyshortcuts','ArrowRight');
          } else practiceButton(buttons,'echo-again','Start over',function () {
            index=0; drawSentence();
          });
          body.appendChild(buttons);
          number.focus({preventScroll:true}); room.dialog.scrollTop=0;
          playBtn.click();
        }
        drawSentence();
      }
      function playback(parent, id, caption) {
        return practiceButton(parent,'listen-' + id,caption,function (btn) { play(btn,id); },'st-audio-btn');
      }
      function feedback(parent) {
        var message = htmlEl(doc,'p','st-book-evidence');
        message.setAttribute('role','status'); message.setAttribute('aria-atomic','true');
        parent.appendChild(message);
        var setFeedback = function (correct, words) {
          message.setAttribute('data-st-evidence',correct ? 'yes' : 'retry');
          message.textContent = words;
        };
        setFeedback.el = message;
        return setFeedback;
      }
      function selectable(row, selected, correct) {
        row.setAttribute('aria-pressed',String(selected));
        row.setAttribute('data-st-evidence',selected ? correct ? 'yes' : 'retry' : '');
      }
      var lastByKind = Object.create(null);
      lastByKind[task.kind] = task.id;
      function passageSubOf(item) {
        if (!item) return '';
        if (isCustomReadId(item.id) && item.data && item.data.animLabel) return item.data.animLabel;
        var m = READ_PASSAGE_META[item.id];
        return m ? (m.bandLabel + ' \u00b7 ' + m.sub) : '';
      }
      function formatListenTabLabel(kind, label) {
        var total = 0, done = 0;
        allAvailableTasks.forEach(function (lt) {
          if (lt.kind !== kind) return;
          total += 1;
          if (isStoryCompleted('listen:' + lt.id)) done += 1;
        });
        return done > 0 ? (label + ' \u00b7 ' + done + '/' + total) : (label + ' (' + total + ')');
      }
      function refreshPickerProgress() {
        var progEl = room.dialog.querySelector('[data-st-listen-progress]');
        var doneCount = countCompletedByPrefix(cottage, 'listen:');
        var hereDone = isStoryCompleted('listen:' + task.id);
        if (progEl) {
          progEl.hidden = !doneCount;
          progEl.textContent = (hereDone ? '\u2713 Done \u00b7 ' : '') + doneCount + ' of ' + allAvailableTasks.length + ' completed';
        }
        var sel = room.dialog.querySelector('[data-st-listening-select]');
        if (sel) {
          Array.prototype.forEach.call(sel.querySelectorAll('option'), function (opt) {
            var lt = listeningTask(opt.value, currentConfig.customPassage, currentConfig.customPassages);
            if (lt) opt.textContent = isStoryCompleted('listen:' + lt.id) ? ('\u2713 ' + lt.title + (isCustomReadId(lt.id) ? ' (Custom)' : '')) : (lt.title + (isCustomReadId(lt.id) ? ' (Custom)' : ''));
          });
        }
        LISTENING_GROUPS.forEach(function (g) {
          var tBtn = room.dialog.querySelector('[data-st-listen-tab="' + g[0] + '"]');
          if (tBtn) tBtn.textContent = formatListenTabLabel(g[0], g[1]);
        });
        Array.prototype.forEach.call(room.dialog.querySelectorAll('[data-st-listen-card]'), function (cBtn) {
          var cid = cBtn.getAttribute('data-st-listen-card');
          var isDone = isStoryCompleted('listen:' + cid);
          cBtn.setAttribute('data-st-done', isDone ? '1' : '0');
          var dBadge = cBtn.querySelector('.st-listen-card-done');
          if (dBadge) dBadge.hidden = !isDone;
        });
      }
      function pickNextListeningTask() {
        var pool = bundleTasks.length ? bundleTasks : LISTENING_TASKS;
        var curIdx = pool.findIndex(function (t) { return t.id === task.id; });
        if (curIdx < 0) curIdx = 0;
        for (var step = 1; step <= pool.length; step++) {
          var cand = pool[(curIdx + step) % pool.length];
          if (!isStoryCompleted('listen:' + cand.id)) return cand;
        }
        return pool[(curIdx + 1) % pool.length];
      }
      function conclude(parent, frame, withAudio) {
        markStoryCompleted('listen:' + task.id);
        var starList = (task.kind === 'read' && cottage.smoothStars && Array.isArray(cottage.smoothStars[task.id])) ? cottage.smoothStars[task.id] : null;
        var starEarned = starList ? ((starList[0] ? 1 : 0) + (starList[1] ? 1 : 0) + (starList[2] ? 1 : 0)) : 0;
        appendProgressEntry(cottage, {
          kind: task.kind,
          id: task.id,
          band: task.kind === 'read' ? passageBandOf(task.id, currentConfig.customPassage, currentConfig.customPassages) : '',
          subject: task.kind === 'math' ? 'math' : '',
          stars: starEarned
        });
        saveProfile();
        refreshPickerProgress();
        var box = htmlEl(doc,'div','st-listen-retell');
        box.appendChild(htmlEl(doc,'strong','','Your turn'));
        var promptEl = htmlEl(doc,'p','',frame);
        box.appendChild(promptEl);
        var actions = htmlEl(doc,'div','st-question-controls');
        var hearRetell = withAudio ? questionButton(actions,'hear-retell','Hear prompt',function () {
          return [promptEl];
        },null,function () { return roomAudioRate(); },'listeningQuestions') : null;
        if (hearRetell) hearRetell.setAttribute('aria-keyshortcuts', 'H');
        if ((!options.offlineStudent || isOfflineBundle) && bundleTasks.length > 1) {
          practiceButton(actions,'listen-next-task','Next activity',function () {
            stopKokoroVoice(win);
            task = pickNextListeningTask();
            draw();
            var lHead = room.dialog.querySelector('h3');
            if (lHead && typeof lHead.focus === 'function') lHead.focus({preventScroll:true});
          },'st-btn st-btn-primary');
        }
        practiceButton(actions,'listen-done','Finish',room.close);
        box.appendChild(actions);
        parent.appendChild(box);
        reveal(box,true);
        promptEl.__stHearRetell = hearRetell;
        return promptEl;
      }
      var coverJobs = [];
      function addShelfCover(cardBtn, item) {
        if (!item.data || (item.kind === 'read' && !item.data.picture)) return;
        var cover = sceneThumbImg(doc, 'st-listen-cover');
        cover.setAttribute('data-st-cover', item.kind);
        cardBtn.classList.add('st-listen-pictured');
        cardBtn.appendChild(cover);
        coverJobs.push({ holder: cover, task: item, line: item.kind === 'read' ? coverLine(item.data.picture) : SENTENCE_SCENE_LINES[Number(String(item.id).slice(8)) - 1] });
      }
      // Bring the chosen card into the row without moving the page.
      function showShelfCard() {
        var chosen = room.dialog.querySelector('.st-listen-shelf [aria-pressed="true"]'), shelf = chosen && chosen.parentNode;
        if (shelf) shelf.scrollLeft = Math.max(0, chosen.offsetLeft - shelf.offsetLeft - (shelf.clientWidth - chosen.offsetWidth) / 2);
        coverJobs.sort(function (a) { return a.task.id === task.id ? -1 : 0; });
        fillSceneThumbs(win, doc, coverJobs);
        coverJobs = [];
      }
      // A tap on a cover opens its picture. Keyboard focus stays on the card.
      function showStage() {
        var nav = room.dialog.querySelector('[data-st-listen-nav]'), title = nav && nav.nextElementSibling, box = room.dialog.getBoundingClientRect();
        if (!title || typeof room.dialog.scrollTo !== 'function') return;
        room.dialog.scrollTo({ top: room.dialog.scrollTop + title.getBoundingClientRect().top - box.top - 10, behavior: motionOkay() ? 'smooth' : 'auto' });
      }
      function picker() {
        lastByKind[task.kind] = task.id;
        var nav = htmlEl(doc, 'div', 'st-listen-nav');
        nav.setAttribute('data-st-listen-nav', '1');
        var guide = htmlEl(doc, 'p', 'st-listen-guide', 'Explore all ' + allAvailableTasks.length + ' animated passages, math stories, and sentence tasks here. Click Add to student file to bundle your current pick into the next offline download.');
        guide.setAttribute('data-st-listen-guide', '1');
        nav.appendChild(guide);

        var tabsRow = htmlEl(doc, 'div', 'st-listen-tabs');
        tabsRow.setAttribute('role', 'group');
        tabsRow.setAttribute('aria-label', 'Listening library categories');
        LISTENING_GROUPS.forEach(function (g) {
          var tabBtn = htmlEl(doc, 'button', 'st-listen-tab', formatListenTabLabel(g[0], g[1]));
          tabBtn.type = 'button';
          tabBtn.setAttribute('data-st-listen-tab', g[0]);
          tabBtn.setAttribute('aria-pressed', String(task.kind === g[0]));
          tabBtn.addEventListener('click', function () {
            if (task.kind === g[0]) return;
            stopPassagePlayback();
            var targetId = lastByKind[g[0]] || (g[0] + '1');
            task = listeningTask(targetId, currentConfig.customPassage, currentConfig.customPassages) || allAvailableTasks.find(function (t) { return t.kind === g[0]; }) || task;
            draw();
            var nextTab = room.dialog.querySelector('[data-st-listen-tab="' + g[0] + '"]');
            if (nextTab && typeof nextTab.focus === 'function') nextTab.focus({ preventScroll: true });
          });
          tabsRow.appendChild(tabBtn);
        });
        wireRovingArrowKeys(tabsRow, '.st-listen-tab');
        nav.appendChild(tabsRow);

        if (task.kind === 'read') {
          nav.appendChild(buildReadBandFilterBar(doc, {
            activeBand: activeReadBand,
            customPassage: currentConfig.customPassage,
            customPassages: currentConfig.customPassages,
            currentListening: currentConfig.listening,
            wireRovingArrowKeys: wireRovingArrowKeys,
            onSelectBand: function (nextBand) {
              activeReadBand = nextBand;
              var curBand = passageBandOf(task.id, currentConfig.customPassage, currentConfig.customPassages);
              if (nextBand !== 'all' && curBand !== nextBand) {
                var firstInBand = allAvailableTasks.find(function (it) {
                  return it.kind === 'read' && passageBandOf(it.id, currentConfig.customPassage, currentConfig.customPassages) === nextBand;
                });
                if (firstInBand) { stopPassagePlayback(); task = firstInBand; }
              }
              draw();
              var bFocus = room.dialog.querySelector('[data-st-listen-band="' + nextBand + '"]');
              if (bFocus && typeof bFocus.focus === 'function') bFocus.focus({ preventScroll: true });
            },
            onBundleChange: typeof options.onListeningChange === 'function' ? function (nextVal) {
              currentConfig.listening = nextVal;
              options.onListeningChange(currentConfig.listening);
              draw();
              var bPill = room.dialog.querySelector('[data-st-practice="bundle-read-band"]');
              if (bPill && typeof bPill.focus === 'function') bPill.focus({ preventScroll: true });
            } : null
          }));
        }

        if (task.kind === 'math') {
          nav.appendChild(buildMathSchemaFilterBar(doc, {
            activeSchema: activeMathSchema,
            currentListening: currentConfig.listening,
            wireRovingArrowKeys: wireRovingArrowKeys,
            onSelectSchema: function (nextSchema) {
              activeMathSchema = nextSchema;
              var curSchema = task.data && task.data[1];
              if (nextSchema !== 'all' && curSchema !== nextSchema) {
                var firstInSchema = allAvailableTasks.find(function (it) {
                  return it.kind === 'math' && it.data && it.data[1] === nextSchema;
                });
                if (firstInSchema) { stopPassagePlayback(); task = firstInSchema; }
              }
              draw();
              var mFocus = room.dialog.querySelector('[data-st-listen-schema="' + nextSchema + '"]');
              if (mFocus && typeof mFocus.focus === 'function') mFocus.focus({ preventScroll: true });
            },
            onBundleChange: typeof options.onListeningChange === 'function' ? function (nextVal) {
              currentConfig.listening = nextVal;
              options.onListeningChange(currentConfig.listening);
              draw();
              var bPill = room.dialog.querySelector('[data-st-practice="bundle-math-schema"]');
              if (bPill && typeof bPill.focus === 'function') bPill.focus({ preventScroll: true });
            } : null
          }));
        }

        var filterBar = htmlEl(doc, 'div', 'st-listen-filterbar');
        filterBar.setAttribute('data-st-listen-filterbar', '1');
        var searchInput = htmlEl(doc, 'input', 'st-listen-search');
        searchInput.type = 'search';
        searchInput.value = listenSearchQuery;
        searchInput.placeholder = 'Filter by title or topic\u2026';
        searchInput.setAttribute('aria-label', 'Filter listening activities by keyword');
        searchInput.setAttribute('data-st-listen-search', '1');
        var unreadBtn = htmlEl(doc, 'button', 'st-btn st-listen-unread-btn', 'Unread only');
        unreadBtn.type = 'button';
        unreadBtn.setAttribute('data-st-listen-unread', '1');
        unreadBtn.setAttribute('aria-pressed', String(listenUnreadOnly));
        var surpriseBtn = htmlEl(doc, 'button', 'st-btn st-listen-surprise-btn', 'Pick one for me');
        surpriseBtn.type = 'button';
        surpriseBtn.setAttribute('data-st-listen-surprise', '1');
        var matchCountEl = htmlEl(doc, 'span', 'st-pill st-listen-match-count', '');
        matchCountEl.setAttribute('data-st-listen-match-count', '1');
        matchCountEl.setAttribute('role', 'status');
        matchCountEl.setAttribute('aria-live', 'polite');
        filterBar.appendChild(searchInput);
        filterBar.appendChild(unreadBtn);
        filterBar.appendChild(surpriseBtn);
        filterBar.appendChild(matchCountEl);
        nav.appendChild(filterBar);

        var shelf = htmlEl(doc, 'div', 'st-listen-shelf' + (task.kind === 'read' ? ' st-listen-shelf-read' : ''));
        shelf.setAttribute('data-st-listen-shelf', '1');
        shelf.setAttribute('role', 'group');
        shelf.setAttribute('aria-label', task.group + ' activities');
        var shelfCards = [];
        allAvailableTasks.forEach(function (item) {
          if (item.kind !== task.kind) return;
          if (item.kind === 'read' && activeReadBand !== 'all' && passageBandOf(item.id, currentConfig.customPassage, currentConfig.customPassages) !== activeReadBand) return;
          if (item.kind === 'math' && activeMathSchema !== 'all' && item.data && item.data[1] !== activeMathSchema) return;
          var itemDone = isStoryCompleted('listen:' + item.id);
          var cardBtn = htmlEl(doc, 'button', 'st-listen-pick');
          cardBtn.type = 'button';
          cardBtn.setAttribute('data-st-listen-card', item.id);
          cardBtn.setAttribute('aria-pressed', String(item.id === task.id));
          cardBtn.setAttribute('data-st-done', itemDone ? '1' : '0');
          addShelfCover(cardBtn, item);
          cardBtn.appendChild(buildListenActivityIconV3(doc, item));
          var textWrap = htmlEl(doc, 'span', 'st-listen-card-text');
          textWrap.appendChild(htmlEl(doc, 'span', 'st-listen-card-title', item.title));
          var subTxt = item.kind === 'read'
            ? passageSubOf(item)
            : (item.kind === 'math' && item.data
              ? ((MATH_SCHEMA_LABELS[item.data[1]] || 'Math') + ' \u00b7 ' + item.data[5])
              : (item.kind === 'sentence' && item.data ? ('Focus: ' + item.data[1]) : ''));
          if (subTxt) textWrap.appendChild(htmlEl(doc, 'span', 'st-listen-card-sub', subTxt));
          cardBtn.appendChild(textWrap);
          var doneBadge = htmlEl(doc, 'span', 'st-listen-card-done', '\u2713');
          doneBadge.setAttribute('aria-hidden', 'true');
          doneBadge.hidden = !itemDone;
          cardBtn.appendChild(doneBadge);
          cardBtn.addEventListener('click', function (e) {
            var touched = !!(e && e.detail) && item.kind === 'read';
            if (item.id === task.id) { if (touched) showStage(); return; }
            stopPassagePlayback();
            task = item;
            draw();
            var nextCard = room.dialog.querySelector('[data-st-listen-card="' + item.id + '"]');
            if (nextCard && typeof nextCard.focus === 'function') nextCard.focus({ preventScroll: true });
            if (touched) showStage();
          });
          shelf.appendChild(cardBtn);
          shelfCards.push({ btn: cardBtn, id: item.id, item: item, hay: (item.title + ' ' + subTxt).toLowerCase() });
        });
        wireRovingArrowKeys(shelf, '.st-listen-pick');
        nav.appendChild(shelf);
        var emptyShelfNote = htmlEl(doc, 'p', 'st-copy st-listen-empty', '');
        emptyShelfNote.setAttribute('data-st-listen-empty', '1');
        emptyShelfNote.hidden = true;
        nav.appendChild(emptyShelfNote);
        function applyListenShelfFilter() {
          var qNorm = String(listenSearchQuery || '').trim().toLowerCase();
          var shown = 0;
          shelfCards.forEach(function (entry) {
            var doneNow = isStoryCompleted('listen:' + entry.id);
            var okUnread = !listenUnreadOnly || !doneNow;
            var okSearch = !qNorm || entry.hay.indexOf(qNorm) >= 0;
            var vis = okUnread && okSearch;
            entry.btn.hidden = !vis;
            if (vis) shown += 1;
          });
          surpriseBtn.disabled = shown < 2;
          matchCountEl.textContent = shown + ' of ' + shelfCards.length + ' shown';
          if (shown === 0) {
            emptyShelfNote.textContent = listenUnreadOnly && !qNorm
              ? 'All caught up in this shelf! Tap Unread only to show completed activities.'
              : 'No activities match that filter. Clear the filter to see all ' + shelfCards.length + '.';
            emptyShelfNote.hidden = false;
          } else {
            emptyShelfNote.hidden = true;
          }
        }
        surpriseBtn.addEventListener('click', function () {
          var visible = shelfCards.filter(function (e) { return !e.btn.hidden; });
          if (!visible.length) return;
          var unreadOther = visible.filter(function (e) { return e.id !== task.id && !isStoryCompleted('listen:' + e.id); });
          var other = visible.filter(function (e) { return e.id !== task.id; });
          var pool = unreadOther.length ? unreadOther : (other.length ? other : visible);
          var pick = pool[(cottage.day + pool.length - 1 + visible.length) % pool.length];
          if (!pick || !pick.item) return;
          stopPassagePlayback();
          maybeChime('step');
          task = pick.item;
          draw();
          announce('Picked ' + task.title + '.');
          var h3Now = room.dialog.querySelector('h3');
          if (h3Now && typeof h3Now.focus === 'function') h3Now.focus({ preventScroll: true });
        });
        searchInput.addEventListener('input', function () {
          listenSearchQuery = searchInput.value;
          applyListenShelfFilter();
        });
        unreadBtn.addEventListener('click', function () {
          listenUnreadOnly = !listenUnreadOnly;
          unreadBtn.setAttribute('aria-pressed', String(listenUnreadOnly));
          applyListenShelfFilter();
        });
        applyListenShelfFilter();

        var curIdx = Math.max(0, allAvailableTasks.findIndex(function (t) { return t.id === task.id; }));
        var stepRow = htmlEl(doc, 'div', 'st-listen-step-row');
        var prevBtn = htmlEl(doc, 'button', 'st-btn', '\u2190 Previous');
        prevBtn.type = 'button';
        prevBtn.setAttribute('data-st-listen-prev', '1');
        prevBtn.addEventListener('click', function () {
          stopPassagePlayback();
          task = allAvailableTasks[(curIdx - 1 + allAvailableTasks.length) % allAvailableTasks.length];
          if (task.kind === 'read' && activeReadBand !== 'all' && passageBandOf(task.id, currentConfig.customPassage, currentConfig.customPassages) !== activeReadBand) activeReadBand = 'all';
          draw();
          var pEl = room.dialog.querySelector('[data-st-listen-prev="1"]');
          if (pEl && typeof pEl.focus === 'function') pEl.focus({ preventScroll: true });
        });
        var stepCount = htmlEl(doc, 'span', 'st-pill', (curIdx + 1) + ' of ' + allAvailableTasks.length);
        stepCount.setAttribute('data-st-listen-step-count', '1');
        var nextBtn = htmlEl(doc, 'button', 'st-btn', 'Next \u2192');
        nextBtn.type = 'button';
        nextBtn.setAttribute('data-st-listen-next', '1');
        nextBtn.addEventListener('click', function () {
          stopPassagePlayback();
          task = allAvailableTasks[(curIdx + 1) % allAvailableTasks.length];
          if (task.kind === 'read' && activeReadBand !== 'all' && passageBandOf(task.id, currentConfig.customPassage, currentConfig.customPassages) !== activeReadBand) activeReadBand = 'all';
          draw();
          var nEl = room.dialog.querySelector('[data-st-listen-next="1"]');
          if (nEl && typeof nEl.focus === 'function') nEl.focus({ preventScroll: true });
        });
        stepRow.appendChild(prevBtn);
        stepRow.appendChild(stepCount);
        stepRow.appendChild(nextBtn);
        nav.appendChild(stepRow);

        var row = htmlEl(doc,'div','st-listen-choose');
        var select = htmlEl(doc,'select');
        select.setAttribute('aria-label','Choose a listening activity');
        select.setAttribute('data-st-listening-select','');
        fillListeningOptions(doc,select,cottage.completedStories,currentConfig.customPassage,currentConfig.customPassages); select.value = task.id;
        select.addEventListener('change',function () {
          stopPassagePlayback();
          task = listeningTask(select.value, currentConfig.customPassage, currentConfig.customPassages) || task;
          if (task.kind === 'read' && activeReadBand !== 'all' && passageBandOf(task.id, currentConfig.customPassage, currentConfig.customPassages) !== activeReadBand) activeReadBand = 'all';
          draw();
          var lSel = room.dialog.querySelector('[data-st-listening-select]');
          if (lSel && typeof lSel.focus === 'function') lSel.focus({preventScroll:true});
        });
        row.appendChild(select);
        if (typeof options.onListeningChange === 'function') {
          var bundleBtn = null;
          var add = practiceButton(row,'listen-assign','',function () {
            currentConfig.listening = task.id === currentConfig.listening ? '' : task.id;
            options.onListeningChange(currentConfig.listening);
            update();
            if (bundleBtn) updateBundle();
          });
          function update() {
            var chosen = task.id === currentConfig.listening;
            add.textContent = chosen ? 'Remove from student file' : listeningChoice(currentConfig.listening, currentConfig.customPassage, currentConfig.customPassages) ? 'Replace in student file' : 'Add to student file';
            add.setAttribute('aria-pressed',String(chosen));
          }
          function updateBundle() {
            if (!bundleBtn) return;
            if (task.kind === 'read') {
              var isBundled = currentConfig.listening === 'read-all';
              var cnt = listeningIds('read-all', currentConfig.customPassage, currentConfig.customPassages).length;
              bundleBtn.textContent = isBundled ? ('All ' + cnt + ' passages in student file') : ('Add all ' + cnt + ' passages');
              bundleBtn.setAttribute('aria-pressed', String(isBundled));
            } else if (task.kind === 'math') {
              var isMBundled = currentConfig.listening === 'math-all';
              bundleBtn.textContent = isMBundled ? ('All ' + ALL_MATH_IDS.length + ' math stories in student file') : ('Add all ' + ALL_MATH_IDS.length + ' math stories');
              bundleBtn.setAttribute('aria-pressed', String(isMBundled));
            } else if (task.kind === 'sentence') {
              var isSBundled = currentConfig.listening === 'sentence-all';
              bundleBtn.textContent = isSBundled ? ('All ' + ALL_SENTENCE_IDS.length + ' sentences in student file') : ('Add all ' + ALL_SENTENCE_IDS.length + ' sentences');
              bundleBtn.setAttribute('aria-pressed', String(isSBundled));
            }
          }
          if (task.kind === 'read') {
            bundleBtn = practiceButton(row, 'bundle-read-all', '', function () {
              currentConfig.listening = currentConfig.listening === 'read-all' ? '' : 'read-all';
              options.onListeningChange(currentConfig.listening);
              update();
              updateBundle();
            }, 'st-btn st-listen-bundle-btn');
            updateBundle();
          } else if (task.kind === 'math') {
            bundleBtn = practiceButton(row, 'bundle-math-all', '', function () {
              currentConfig.listening = currentConfig.listening === 'math-all' ? '' : 'math-all';
              options.onListeningChange(currentConfig.listening);
              update();
              updateBundle();
            }, 'st-btn st-listen-bundle-btn');
            updateBundle();
          } else if (task.kind === 'sentence') {
            bundleBtn = practiceButton(row, 'bundle-sentence-all', '', function () {
              currentConfig.listening = currentConfig.listening === 'sentence-all' ? '' : 'sentence-all';
              options.onListeningChange(currentConfig.listening);
              update();
              updateBundle();
            }, 'st-btn st-listen-bundle-btn');
            updateBundle();
          }
          update();
        }
        if (task.kind === 'read') {
          var activePackKey = activeReadBand === 'early' ? 'read-early' : (activeReadBand === 'growing' ? 'read-growing' : (activeReadBand === 'fluent' ? 'read-fluent' : 'read-all'));
          var activePackTasks = listeningIds(activePackKey, currentConfig.customPassage, currentConfig.customPassages)
            .map(function (lid) { return listeningTask(lid, currentConfig.customPassage, currentConfig.customPassages); })
            .filter(Boolean);
          if (activePackTasks.length >= 2) {
            row.appendChild(buildPrintAnthologyButton(doc, {
              bundleId: activePackKey,
              count: activePackTasks.length,
              tasks: activePackTasks,
              homeLang: currentConfig.homeLang,
              customPassage: currentConfig.customPassage,
              customPassages: currentConfig.customPassages,
              buildHtml: function (list) {
                return buildPrintableAnthologyHtml(list, doc, {
                  bundleId: activePackKey,
                  homeLang: currentConfig.homeLang,
                  customPassage: currentConfig.customPassage,
                  customPassages: currentConfig.customPassages
                });
              },
              onDownload: function (fname, htmlStr) { triggerOfflineHtmlDownload(win, doc, fname, htmlStr); },
              announce: announce
            }));
          }
        } else if (task.kind === 'math') {
          var mathPackKey = MATH_BUNDLE_BY_SCHEMA[activeMathSchema] || 'math-all';
          var mathPackIds = listeningIds(mathPackKey);
          var mpBtn = htmlEl(doc, 'button', 'st-btn st-print-anthology-btn', 'Print math pack (' + mathPackIds.length + ')');
          mpBtn.type = 'button';
          mpBtn.setAttribute('data-st-practice', 'print-math-pack');
          mpBtn.title = 'Save a multi-page printable math stories pack with cover checklist and teacher strategy key';
          mpBtn.addEventListener('click', function () {
            var htmlStr = buildPrintableMathPackHtml(mathPackKey, doc, { homeLang: currentConfig.homeLang });
            if (htmlStr) {
              triggerOfflineHtmlDownload(win, doc, mathPackKey + '-pack.html', htmlStr);
              announce('Saved printable math stories pack (' + mathPackIds.length + ' sheets).');
            }
          });
          row.appendChild(mpBtn);
        } else if (task.kind === 'sentence') {
          var spBtn = htmlEl(doc, 'button', 'st-btn st-print-anthology-btn', 'Print sentence pack (' + ALL_SENTENCE_IDS.length + ')');
          spBtn.type = 'button';
          spBtn.setAttribute('data-st-practice', 'print-sentence-pack');
          spBtn.title = 'Save a multi-page printable sentence builders pack with cover checklist and teacher answer key';
          spBtn.addEventListener('click', function () {
            var htmlStr = buildPrintableSentencePackHtml('sentence-all', doc, { homeLang: currentConfig.homeLang });
            if (htmlStr) {
              triggerOfflineHtmlDownload(win, doc, 'sentence-all-pack.html', htmlStr);
              announce('Saved printable sentence builders pack (' + ALL_SENTENCE_IDS.length + ' sheets).');
            }
          });
          row.appendChild(spBtn);
        }
        var prog = htmlEl(doc, 'span', 'st-pill st-listen-progress', '');
        prog.setAttribute('data-st-listen-progress', '1');
        row.appendChild(prog);
        nav.appendChild(row);
        body.insertBefore(nav,body.firstChild);
        showShelfCard();
        refreshPickerProgress();
      }
      function offlineBundlePicker() {
        var bundleKind = (bundleTasks[0] && bundleTasks[0].kind) ? bundleTasks[0].kind : listeningBundleKind(currentConfig.listening);
        var nav = htmlEl(doc, 'div', 'st-listen-nav st-listen-nav-offline');
        nav.setAttribute('data-st-listen-nav', '1');
        nav.setAttribute('data-st-listen-offline-bundle', '1');
        var shelf = htmlEl(doc, 'div', 'st-listen-shelf' + (bundleKind === 'read' ? ' st-listen-shelf-read' : ''));
        shelf.setAttribute('data-st-listen-shelf', '1');
        shelf.setAttribute('role', 'group');
        shelf.setAttribute('aria-label', bundleKind === 'math' ? 'Math stories' : (bundleKind === 'sentence' ? 'Sentence builders' : 'Animated listening passages'));
        bundleTasks.forEach(function (item) {
          var itemDone = isStoryCompleted('listen:' + item.id);
          var cardBtn = htmlEl(doc, 'button', 'st-listen-pick');
          cardBtn.type = 'button';
          cardBtn.setAttribute('data-st-listen-card', item.id);
          cardBtn.setAttribute('aria-pressed', String(item.id === task.id));
          cardBtn.setAttribute('data-st-done', itemDone ? '1' : '0');
          addShelfCover(cardBtn, item);
          cardBtn.appendChild(buildListenActivityIconV3(doc, item));
          var textWrap = htmlEl(doc, 'span', 'st-listen-card-text');
          textWrap.appendChild(htmlEl(doc, 'span', 'st-listen-card-title', item.title));
          var subTxt = item.kind === 'read'
            ? passageSubOf(item)
            : (item.kind === 'math' && item.data
              ? ((MATH_SCHEMA_LABELS[item.data[1]] || 'Math') + ' \u00b7 ' + item.data[5])
              : (item.kind === 'sentence' && item.data ? ('Focus: ' + item.data[1]) : ''));
          if (subTxt) textWrap.appendChild(htmlEl(doc, 'span', 'st-listen-card-sub', subTxt));
          cardBtn.appendChild(textWrap);
          var doneBadge = htmlEl(doc, 'span', 'st-listen-card-done', '\u2713');
          doneBadge.setAttribute('aria-hidden', 'true');
          doneBadge.hidden = !itemDone;
          cardBtn.appendChild(doneBadge);
          cardBtn.addEventListener('click', function (e) {
            var touched = !!(e && e.detail) && item.kind === 'read';
            if (item.id === task.id) { if (touched) showStage(); return; }
            stopPassagePlayback();
            task = item;
            draw();
            var nextCard = room.dialog.querySelector('[data-st-listen-card="' + item.id + '"]');
            if (nextCard && typeof nextCard.focus === 'function') nextCard.focus({ preventScroll: true });
            if (touched) showStage();
          });
          shelf.appendChild(cardBtn);
        });
        wireRovingArrowKeys(shelf, '.st-listen-pick');
        nav.appendChild(shelf);

        var curIdx = Math.max(0, bundleTasks.findIndex(function (t) { return t.id === task.id; }));
        var stepRow = htmlEl(doc, 'div', 'st-listen-step-row');
        var prevBtn = htmlEl(doc, 'button', 'st-btn', '\u2190 Previous');
        prevBtn.type = 'button';
        prevBtn.setAttribute('data-st-listen-prev', '1');
        prevBtn.addEventListener('click', function () {
          stopPassagePlayback();
          task = bundleTasks[(curIdx - 1 + bundleTasks.length) % bundleTasks.length];
          draw();
          var pEl = room.dialog.querySelector('[data-st-listen-prev="1"]');
          if (pEl && typeof pEl.focus === 'function') pEl.focus({ preventScroll: true });
        });
        var stepCount = htmlEl(doc, 'span', 'st-pill', (curIdx + 1) + ' of ' + bundleTasks.length);
        stepCount.setAttribute('data-st-listen-step-count', '1');
        var nextBtn = htmlEl(doc, 'button', 'st-btn', 'Next \u2192');
        nextBtn.type = 'button';
        nextBtn.setAttribute('data-st-listen-next', '1');
        nextBtn.addEventListener('click', function () {
          stopPassagePlayback();
          task = bundleTasks[(curIdx + 1) % bundleTasks.length];
          draw();
          var nEl = room.dialog.querySelector('[data-st-listen-next="1"]');
          if (nEl && typeof nEl.focus === 'function') nEl.focus({ preventScroll: true });
        });
        stepRow.appendChild(prevBtn);
        stepRow.appendChild(stepCount);
        stepRow.appendChild(nextBtn);
        if (bundleTasks.length >= 2) {
          var offPackLbl = bundleKind === 'math'
            ? ('Print math pack (' + bundleTasks.length + ')')
            : (bundleKind === 'sentence' ? ('Print sentence pack (' + bundleTasks.length + ')') : null);
          stepRow.appendChild(buildPrintAnthologyButton(doc, {
            bundleId: currentConfig.listening || (bundleKind === 'math' ? 'math-pack' : (bundleKind === 'sentence' ? 'sentence-pack' : 'reading-pack')),
            label: offPackLbl,
            count: bundleTasks.length,
            tasks: bundleTasks,
            homeLang: currentConfig.homeLang,
            customPassage: currentConfig.customPassage,
            customPassages: currentConfig.customPassages,
            buildHtml: function (list) {
              return buildPrintableListeningPackHtml(currentConfig.listening || list, doc, {
                bundleId: currentConfig.listening || '',
                homeLang: currentConfig.homeLang,
                customPassage: currentConfig.customPassage,
                customPassages: currentConfig.customPassages
              });
            },
            onDownload: function (fname, htmlStr) { triggerOfflineHtmlDownload(win, doc, fname, htmlStr); },
            announce: announce
          }));
        }
        nav.appendChild(stepRow);
        body.insertBefore(nav, body.firstChild);
        showShelfCard();
        refreshPickerProgress();
      }
      function passage() {
        var data = task.data, index = 0, solved = false, retellEl = null;
        showPage(0);
        var biCue = homePack() ? buildBilingualReadTogetherCue(doc, currentConfig.homeLang, homePack()) : null;
        if (biCue) card.insertBefore(biCue, controls);
        storyboardRef = buildStoryboardStrip(doc, {
          win: win,
          task: task,
          count: passageSentencesOf(task).length,
          activeIndex: 0,
          wireRovingArrowKeys: wireRovingArrowKeys,
          announce: announce,
          onSelectBeat: function (idx) {
            stopPassagePlayback();
            showPage(idx);
            resetHighlight();
            if (lines[idx]) {
              lines[idx].classList.add('st-listen-current');
              reveal(lines[idx], true);
            }
            if (motionOkay() && activeFrame) {
              var spB = sentenceTimeSpan(task, idx);
              activeLineAnimCancel = animateReadingFrame(activeFrame, spB.start, spB.end, roomAudioRate(), win, motionOkay, function () { activeLineAnimCancel = null; });
            } else if (activeFrame) {
              activeFrame.still();
            }
          }
        });
        card.insertBefore(storyboardRef.el, controls);
        var label = htmlEl(doc,'strong','st-listen-label');
        var question = htmlEl(doc,'h4','st-listen-question');
        question.tabIndex = -1;
        card.appendChild(label); card.appendChild(question);
        var tip = htmlEl(doc,'p','st-listen-tip','Pick the sentence that helps you answer.');
        card.appendChild(tip);
        var qTools = htmlEl(doc,'div','st-question-controls');
        card.appendChild(qTools);
        var hearQ = questionButton(qTools,'hear-question','Hear question',function () {
          return retellEl ? [question, retellEl] : [question];
        },null,function () { return roomAudioRate(); },'listeningQuestions');
        if (hearQ) hearQ.setAttribute('aria-keyshortcuts','H');
        var tell = feedback(card);
        var hearFb = null;
        function ensureHearFeedback() {
          if (hearFb || !qTools) return;
          hearFb = questionButton(qTools,'hear-feedback','Hear feedback',function () {
            return tell.el.textContent.trim() ? [tell.el] : [];
          },null,function () { return roomAudioRate(); },'listeningQuestions');
        }
        function clearHearFeedback() {
          if (hearFb) {
            var notice = hearFb.nextSibling;
            if (notice && notice.classList && notice.classList.contains('st-question-notice')) notice.remove();
            hearFb.remove();
            hearFb = null;
          }
        }
        onAutoQuestion = function () {
          if (retellEl && retellEl.__stHearRetell) retellEl.__stHearRetell.click();
          else if (!solved && hearQ && !hearQ.hidden) hearQ.click();
        };
        var next = practiceButton(card,'listen-next','Next question',function () {
          if (!solved) return;
          stopKokoroVoice(win);
          index++;
          if (index < data.questions.length) {
            ask(); question.focus({preventScroll:true}); reveal(question,true);
            if (autoAsk && hearQ) hearQ.click();
            return;
          }
          label.textContent = 'All three clues found';
          question.textContent = 'Tell it in your own words.';
          tip.hidden = true;
          next.hidden = true;
          qTools.hidden = true;
          clearHearFeedback();
          tell(true,'');
          retellEl = conclude(card,data.retell,true); question.focus({preventScroll:true}); reveal(question,true);
          lines.forEach(function (line) { line.disabled = true; });
          if (autoAsk && retellEl && retellEl.__stHearRetell) retellEl.__stHearRetell.click();
        });
        function ask() {
          label.textContent = 'Question ' + (index + 1) + ' of ' + data.questions.length;
          question.textContent = data.questions[index][1];
          next.hidden = true;
          next.textContent = index === data.questions.length - 1 ? 'Retell it' : 'Next question';
          solved = false; tell(false,''); clearHearFeedback();
          lines.forEach(function (line,i) {
            line.firstChild.textContent = String(i + 1);
            selectable(line,false,false);
          });
        }
        function choose(i) {
          if (index >= data.questions.length) return;
          stopPassagePlayback();
          showPage(i);
          if (motionOkay() && activeFrame) {
            var spC = sentenceTimeSpan(task, i);
            activeLineAnimCancel = animateReadingFrame(activeFrame, spC.start, spC.end, roomAudioRate(), win, motionOkay, function () { activeLineAnimCancel = null; });
          } else if (activeFrame) {
            activeFrame.still();
          }
          var q = data.questions[index];
          solved = i === q[0];
          lines.forEach(function (line,j) {
            selectable(line,i === j,solved);
            line.firstChild.textContent = i === j && solved ? '✓' : String(j + 1);
          });
          tell(solved,solved ? q[3] : q[2] + ' Try another sentence.');
          ensureHearFeedback();
          next.hidden = !solved;
          reveal(question,true);
          if (solved) next.focus({preventScroll:true});
        }
        var text = htmlEl(doc,'div','st-book-text st-reading-lines');
        wireRovingArrowKeys(text, '[data-st-practice="listen-line"]');
        wireRovingArrowKeys(text, '[data-st-practice="listen-sentence"]');
        var localSentBank = getVoiceBank(win);
        var canPlaySent = !options.offlineStudent || !!(localSentBank && ((localSentBank.listening && localSentBank.listening[task.id]) || (!isRecordedReadId(task.id) && localSentBank.words)));
        passageSentencesOf(task).forEach(function (sentence,i) {
          var wrap = htmlEl(doc,'div','st-reading-row');
          var row = practiceButton(wrap,'listen-line','',function () { choose(i); },'st-book-line');
          row.setAttribute('data-st-listen-line',String(i));
          row.appendChild(htmlEl(doc,'span','st-line-number',String(i + 1)));
          var sentTextSpan = htmlEl(doc,'span','st-listen-sent-text');
          renderKaraokeSentenceContent(doc, sentTextSpan, sentence.trim(), { syllableDots: syllableDots });
          row.appendChild(sentTextSpan);
          lines.push(row);
          if (canPlaySent) {
            var hearBtn = practiceButton(wrap,'listen-sentence','',function (btn) {
              play(btn, task.id, {
                index: i,
                singleSentence: i,
                unavailable: function () { status.textContent = 'The recording could not play. Read the words aloud together.'; }
              });
            },'st-audio-btn st-listen-sent-btn');
            hearBtn.setAttribute('data-st-listen-sentence', String(i));
            hearBtn.setAttribute('aria-label', 'Hear sentence ' + (i + 1));
            hearBtn.title = 'Hear sentence ' + (i + 1) + ' without answering';
            var spIcon = svgEl(doc, 'svg', { width: 15, height: 15, viewBox: '0 0 20 20', 'aria-hidden': 'true', focusable: 'false' });
            spIcon.appendChild(svgEl(doc, 'path', { d: 'M3 8h3.5L11 4.2v11.6L6.5 12H3V8z', fill: 'currentColor' }));
            spIcon.appendChild(svgEl(doc, 'path', { d: 'M13.8 7.2a4 4 0 0 1 0 5.6M16 5a7 7 0 0 1 0 10', fill: 'none', stroke: 'currentColor', 'stroke-width': 1.8, 'stroke-linecap': 'round' }));
            hearBtn.appendChild(spIcon);
          }
          text.appendChild(wrap);
        });
        problem.appendChild(text); ask();
        if (wordStudioRef) {
          wordStudioRef.renderWordRows(text, passageSentencesOf(task));
          problem.appendChild(wordStudioRef.trayEl);
        }
        if (focusGuideBtnRef && typeof focusGuideBtnRef.__stAttachFocusRows === 'function') {
          focusGuideBtnRef.__stAttachFocusRows(text);
          focusGuideBtnRef.__stSetSpotlight(currentLine);
        }
        var initStars = (cottage.smoothStars && Array.isArray(cottage.smoothStars[task.id])) ? cottage.smoothStars[task.id] : [false, false, false];
        smoothStarsRef = buildSmoothReadingStarsBar(doc, {
          win: win,
          initialStars: initStars,
          wireRovingArrowKeys: wireRovingArrowKeys,
          soundOkay: function () { return !!udl.sound && !udl.calm; },
          onStarChime: function (count) { maybeChime(count >= 3 ? 'complete' : 'step'); },
          onChange: function (nextStars) {
            if (!cottage.smoothStars || typeof cottage.smoothStars !== 'object') cottage.smoothStars = Object.create(null);
            cottage.smoothStars[task.id] = nextStars;
            saveProfile();
            readingChangedDuringDialog = true;
          },
          announce: announce
        });
        problem.appendChild(smoothStarsRef.el);
      }
      function choices(parent, values, answer, tell, onRight, onRetry) {
        wireRovingArrowKeys(parent, '[data-st-practice="listen-choice"]');
        var buttons = [];
        shuffle(values,mulberry32(hashSeed('listen-' + task.id))).forEach(function (v) {
          var row = practiceButton(parent,'listen-choice','',function (btn) {
            stopKokoroVoice(win);
            var ok = v === answer;
            buttons.forEach(function (button) {
              selectable(button,btn === button,ok);
              if (ok) button.disabled = true;
            });
            if (ok) onRight(tell);
            else {
              tell(false,onRetry(v));
              reveal(parent.nextSibling,false);
            }
          },'st-book-line');
          row.appendChild(htmlEl(doc,'span','',v));
          row.setAttribute('aria-pressed','false');
          buttons.push(row);
        });
      }
      function attachPromptWordHelp(promptEl, rawText) {
        if (!promptEl || !rawText) return;
        var mirrorWrap = htmlEl(doc, 'div', 'st-reading-lines st-prompt-word-wrap');
        mirrorWrap.setAttribute('data-st-prompt-word-wrap', '1');
        mirrorWrap.hidden = true;
        var rowEl = htmlEl(doc, 'div', 'st-reading-row');
        var dummyStatic = htmlEl(doc, 'div', 'st-book-line');
        dummyStatic.appendChild(htmlEl(doc, 'span', '', rawText));
        rowEl.appendChild(dummyStatic);
        mirrorWrap.appendChild(rowEl);
        if (promptEl.parentNode) promptEl.parentNode.insertBefore(mirrorWrap, promptEl.nextSibling);
        wordStudioRef = buildWordHelpStudio(doc, {
          bannerText: UDL_STUDIO_COPY.wordHelp.banner,
          container: mirrorWrap,
          wireRovingArrowKeys: wireRovingArrowKeys,
          soundTiles: soundTiles,
          buildSoundBoxesEl: buildSoundBoxesEl,
          onPhonemeClick: playPhonemeTile,
          onBlendAll: playPhonemeWave,
          getWordSyllables: getWordSyllables,
          appendSyllableButtons: appendSyllableButtons,
          hasWordAudio: function (cleanWord) {
            var b = getVoiceBank(win);
            if (!b || (!b.words && !b.letters)) return true;
            return !!storyWordClip(b, cleanWord);
          },
          playWord: function (cleanWord, triggerBtn) {
            stopPassagePlayback();
            var bNow = getVoiceBank(win);
            var knownNow = (!bNow || (!bNow.words && !bNow.letters)) ? true : (!!storyWordClip(bNow, cleanWord) || wordVoices().length > 0);
            withVoiceBank(function (bank) {
              var clip = storyWordClip(bank, cleanWord);
              if (!clip) return;
              var doneW = triggerBtn ? markPlaying(triggerBtn) : null;
              playRecordedAudioUri(win, clip, function () { if (doneW) doneW(); }, { rate: roomAudioRate() });
            }, [cleanWord], undefined, wordVoices());
            return knownNow;
          },
          playPhrase: function (phraseText, triggerBtn) {
            stopPassagePlayback();
            return playGlossaryPhrase(phraseText, triggerBtn);
          },
          onToggle: function (on) {
            promptEl.hidden = !!on;
            mirrorWrap.hidden = !on;
          },
          announce: announce
        });
        wordStudioRef.renderWordRows(mirrorWrap, [rawText]);
        controls.appendChild(wordStudioRef.toggleBtn);
        if (controls.parentNode) controls.parentNode.insertBefore(wordStudioRef.trayEl, controls.nextSibling);
      }
      function sentence() {
        var d = task.data, sentSolved = false, exEl = null, retellEl = null;
        var topic = SENTENCE_TOPIC_MAP[Number(task.id.slice(8)) - 1] || '';
        if (topic) card.insertBefore(buildReadingScene(doc,topic,SENTENCE_SCENE_LINES[Number(task.id.slice(8)) - 1]),card.firstChild);
        var biCueS = homePack() ? buildBilingualReadTogetherCue(doc, currentConfig.homeLang, homePack()) : null;
        if (biCueS) card.insertBefore(biCueS, controls);
        var prompt = LISTENING_TEXT[task.id].replace('blank','_____.');
        var promptElS = htmlEl(doc,'p','st-listen-prompt',prompt);
        card.insertBefore(promptElS,controls);
        attachPromptWordHelp(promptElS, prompt.replace(/_____\.?/g, 'blank'));
        problem.appendChild(htmlEl(doc,'strong','st-listen-label','Sentence focus · ' + d[1]));
        var qHead = htmlEl(doc,'h4','st-listen-question',d[2]);
        problem.appendChild(qHead);
        var qTools = htmlEl(doc,'div','st-question-controls');
        problem.appendChild(qTools);
        var parts = htmlEl(doc,'div','st-book-text'); problem.appendChild(parts);
        var hearQ = questionButton(qTools,'hear-question',function () {
          return sentSolved ? 'Hear question' : 'Hear question and choices';
        },function () {
          return sentSolved ? [qHead] : [qHead].concat(Array.from(parts.querySelectorAll('[data-st-practice="listen-choice"] > span')));
        },null,function () { return roomAudioRate(); },'listeningQuestions');
        if (hearQ) hearQ.setAttribute('aria-keyshortcuts','H');
        var help = feedback(problem);
        var hearFb = null;
        function ensureSentFeedback() {
          if (hearFb) return;
          hearFb = questionButton(qTools,'hear-feedback','Hear feedback',function () {
            var nodes = help.el.textContent.trim() ? [help.el] : [];
            if (exEl) nodes.push(exEl);
            if (retellEl) nodes.push(retellEl);
            return nodes;
          },null,function () { return roomAudioRate(); },'listeningQuestions');
        }
        onAutoQuestion = function () {
          if (!sentSolved && hearQ) hearQ.click();
        };
        choices(parts,[d[3],d[4]],d[3],help,function (tell) {
          sentSolved = true;
          if (hearQ && !hearQ.classList.contains('st-audio-playing')) hearQ.textContent = 'Hear question';
          tell(true,d[5]);
          exEl = htmlEl(doc,'p','st-listen-example',d[6]);
          problem.appendChild(exEl);
          retellEl = conclude(problem,sentenceRetellPrompt(d[1]),true);
          ensureSentFeedback();
          if (autoAsk && retellEl && retellEl.__stHearRetell) retellEl.__stHearRetell.click();
        },function () { ensureSentFeedback(); return d[5] + ' Read the choices again.'; });
      }
      function mathStory() {
        var d = task.data, kind = d[1], a = d[2], op = d[3], b = d[4], unit = d[5];
        var total = op === '×' ? a * b : op === '+' ? a + b : a - b;
        var mathSceneEl = buildMathStoryScene(doc, task, false);
        card.insertBefore(mathSceneEl, card.firstChild);
        var biCueM = homePack() ? buildBilingualReadTogetherCue(doc, currentConfig.homeLang, homePack()) : null;
        if (biCueM) card.insertBefore(biCueM, controls);
        var question = htmlEl(doc,'p','st-listen-prompt',LISTENING_TEXT[task.id]);
        card.insertBefore(question,controls);
        if (kind === 'multistep' && d[10]) {
          var step1Pill = htmlEl(doc, 'p', 'st-pill st-multistep-note', d[10]);
          step1Pill.setAttribute('data-st-multistep-note', '1');
          card.insertBefore(step1Pill, controls);
        }
        attachPromptWordHelp(question, LISTENING_TEXT[task.id]);
        var model = htmlEl(doc,'div','st-bar-model');
        model.setAttribute('role', 'group');
        function describeBarModel(isSolved) {
          var valStr = isSolved ? (String(total) + ' ' + unit) : 'missing amount';
          if (kind === 'compare') return 'Bar model comparing ' + d[6] + ' (' + a + ') and ' + d[7] + ' (' + b + ') with gap: ' + valStr;
          if (kind === 'equal_groups') return 'Bar model showing ' + a + ' equal groups of ' + b + ', total: ' + valStr;
          if (op === '+') return 'Bar model combining ' + d[6] + ' (' + a + ') and ' + d[7] + ' (' + b + '), total: ' + valStr;
          return 'Bar model with ' + a + ' total, ' + b + ' known, and ' + d[7] + ': ' + valStr;
        }
        model.setAttribute('aria-label', describeBarModel(false));
        var unknown = [];
        var whole = op === '+' ? total : a;
        function bar(label,parts) {
          var row = htmlEl(doc,'div','st-bar-row');
          if (label) row.appendChild(htmlEl(doc,'span','st-bar-name',label));
          var stripe = htmlEl(doc,'div','st-bar-strip');
          parts.forEach(function (part,i) {
            var cell = htmlEl(doc,'div','st-bar-cell');
            cell.style.flexGrow = String(part[1]);
            if (part[0]) cell.appendChild(htmlEl(doc,'span','',part[0]));
            var number = htmlEl(doc,'strong','',part[2] ? '?' : String(part[1]));
            if (part[2]) { cell.classList.add('st-bar-unknown'); unknown.push(number); }
            cell.appendChild(number);
            cell.style.animationDelay = (0.06*i) + 's'; stripe.appendChild(cell);
          });
          row.appendChild(stripe); model.appendChild(row);
        }
        if (kind === 'compare') {
          bar(d[6],[['',a]]);
          bar(d[7],[['',b],['Gap',total,true]]);
        } else if (kind === 'equal_groups' || (kind === 'multistep' && op === '×')) {
          model.appendChild(htmlEl(doc,'span','st-bar-label',a + ' groups of ' + b));
          var parts = [];
          for (var i = 0; i < a; i++) parts.push(['',b]);
          bar('',parts); bar('',[['Total',total,true]]);
        } else {
          bar('',[[kind === 'change' || kind === 'multistep' ? op === '+' ? 'After' : 'Before' : 'Total',whole,op === '+']]);
          bar('',[[d[6],op === '+' ? a : b],[d[7],op === '+' ? b : total,op === '−']]);
        }
        card.appendChild(model);
        var mathBarSync = attachMathSceneBarSync(mathSceneEl, model, task);
        var syncTip = htmlEl(doc, 'p', 'st-math-sync-tip', UDL_STUDIO_COPY.mathBarSync.tip);
        syncTip.setAttribute('data-st-math-sync-tip', '1');
        card.appendChild(syncTip);
        var explain = htmlEl(doc,'details','st-model-help');
        var explainSum = htmlEl(doc,'summary','','How to read the bars');
        explainSum.setAttribute('aria-keyshortcuts', 'S');
        explainSum.title = 'Shortcut: S';
        explain.appendChild(explainSum);
        explain.appendChild(htmlEl(doc,'p','',LISTENING_TEXT[kind]));
        playback(explain,kind,'Hear the idea');
        card.appendChild(explain);
        problem.appendChild(htmlEl(doc,'strong','st-listen-label','1 · Choose a number sentence'));
        var mathQ = htmlEl(doc,'h4','st-listen-question','Which calculation finds the missing amount?');
        problem.appendChild(mathQ);
        var mathTools = htmlEl(doc,'div','st-question-controls');
        problem.appendChild(mathTools);
        var mathStep1Solved = false;
        var hearMathQ = questionButton(mathTools,'hear-question','Hear question',function () {
          return [mathQ];
        },null,function () { return roomAudioRate(); },'listeningQuestions');
        if (hearMathQ) hearMathQ.setAttribute('aria-keyshortcuts','H');
        onAutoQuestion = function () {
          if (!mathStep1Solved && hearMathQ) hearMathQ.click();
        };
        var optionsRow = htmlEl(doc,'div','st-equation-options');
        problem.appendChild(optionsRow);
        var help = feedback(problem);
        var hearMathFb = null;
        function ensureMathFeedback() {
          if (hearMathFb) return;
          hearMathFb = questionButton(mathTools,'hear-feedback','Hear feedback',function () {
            return help.el.textContent.trim() ? [help.el] : [];
          },null,function () { return roomAudioRate(); },'listeningQuestions');
        }
        function formula(symbol) { return a + ' ' + symbol + ' ' + b; }
        choices(optionsRow,['+','−','×'].map(formula),formula(op),help,function (tell) {
          mathStep1Solved = true;
          tell(true,d[8]);
          ensureMathFeedback();
          var form = htmlEl(doc,'form','st-listen-solve');
          form.appendChild(htmlEl(doc,'strong','st-listen-label','2 · Solve and check'));
          var label = htmlEl(doc,'label','',formula(op) + ' = ');
          var field = htmlEl(doc,'input');
          field.type = 'text'; field.inputMode = 'numeric'; field.maxLength = 5;
          field.setAttribute('autocomplete','off'); field.setAttribute('aria-label','Number of ' + unit);
          label.appendChild(field); label.appendChild(htmlEl(doc,'span','',unit)); form.appendChild(label);
          var submit = htmlEl(doc,'button','st-btn','Check');
          submit.type = 'submit'; form.appendChild(submit);
          problem.appendChild(form);
          var respond = feedback(problem);
          var step2Tools = htmlEl(doc,'div','st-question-controls');
          problem.appendChild(step2Tools);
          var hearStrategy = null;
          function ensureMathStrategy() {
            if (hearStrategy) return;
            hearStrategy = questionButton(step2Tools,'hear-strategy','Hear strategy',function () {
              return respond.el.textContent.trim() ? [respond.el] : [];
            },null,function () { return roomAudioRate(); },'listeningQuestions');
          }
          var hint = practiceButton(step2Tools,'listen-tip','Show a strategy',function () {
            stopKokoroVoice(win);
            respond(false,d[9]);
            ensureMathStrategy();
            reveal(hint,false);
          });
          hint.setAttribute('aria-keyshortcuts', 'S');
          hint.title = 'Shortcut: S';
          var helperPadId = 'st-math-helper-' + mountId + '-' + task.id;
          var helperPad = htmlEl(doc, 'div', 'st-math-helper-pad');
          helperPad.id = helperPadId;
          helperPad.setAttribute('data-st-math-helper-pad', '1');
          helperPad.setAttribute('role', 'region');
          helperPad.setAttribute('aria-label', 'Step-by-step math helper');
          helperPad.hidden = true;
          var factExprStr = a + ' ' + op + ' ' + b;
          var parsedF = parseMathFact(factExprStr);
          if (parsedF && supportsMathVisual(parsedF)) {
            appendMathVisual(doc, helperPad, factExprStr, 'retry');
          }
          var jumpSteps = buildMathStoryJumpSteps(a, op, b);
          var stepsOl = htmlEl(doc, 'ol', 'st-math-jump-steps');
          jumpSteps.forEach(function (stTxt) {
            stepsOl.appendChild(htmlEl(doc, 'li', 'st-math-jump-chip', stTxt));
          });
          helperPad.appendChild(stepsOl);
          var helperBtn = practiceButton(step2Tools, 'math-scratchpad', 'Math helper', function () {
            var openNow = helperPad.hidden;
            helperPad.hidden = !openNow;
            helperBtn.setAttribute('aria-expanded', String(openNow));
            helperBtn.textContent = openNow ? 'Hide math helper' : 'Math helper';
            announce(openNow ? 'Math helper open.' : 'Math helper hidden.');
          }, 'st-audio-btn');
          helperBtn.setAttribute('aria-expanded', 'false');
          helperBtn.setAttribute('aria-controls', helperPadId);
          problem.appendChild(helperPad);
          form.addEventListener('submit',function (event) {
            event.preventDefault();
            if (field.disabled) return;
            stopKokoroVoice(win);
            var entry = field.value.trim();
            if (!/^[0-9]+$/.test(entry)) {
              respond(false,'Enter a whole number.'); ensureMathStrategy(); field.focus(); return;
            }
            if (Number(entry) !== total) {
              respond(false,d[9] + ' Check the number again.');
              ensureMathStrategy();
              field.select(); reveal(hint,false); return;
            }
            unknown.forEach(function (cell) { cell.textContent = String(total); cell.parentNode.classList.add('st-bar-filled'); });
            model.setAttribute('aria-label', describeBarModel(true));
            if (mathSceneEl && mathSceneEl.parentNode === card) {
              if (mathBarSync && typeof mathBarSync.detach === 'function') mathBarSync.detach();
              var solvedMathScene = buildMathStoryScene(doc, task, true);
              card.replaceChild(solvedMathScene, mathSceneEl);
              mathSceneEl = solvedMathScene;
              mathBarSync = attachMathSceneBarSync(mathSceneEl, model, task);
            }
            field.disabled = true; submit.hidden = true; hint.hidden = true; step2Tools.hidden = true;
            var check = op === '×' ? total + ' ÷ ' + a + ' = ' + b : op === '+' ? total + ' − ' + b + ' = ' + a : total + ' + ' + b + ' = ' + a;
            respond(true,formula(op) + ' = ' + total + ' ' + unit + '. Check by undoing it. ' + check + '.');
            var retellEl = conclude(problem,'Point to the missing part on the bars. Explain what ' + total + ' ' + unit + ' means in this story.',true);
            if (autoAsk && retellEl.__stHearRetell) retellEl.__stHearRetell.click();
          });
          reveal(hint,false);
          field.focus({preventScroll:true});
        },function (v) {
          ensureMathFeedback();
          if (kind === 'equal_groups') return 'Draw one group with ' + b + ' ' + unit + '. How many times do you need that group?';
          if (v === formula('×')) return 'Are there equal groups? ' + d[8] + ' Try a different calculation.';
          return d[8] + (op === '+' ? ' The result must be more than ' : ' The missing amount is less than ') + a + '.';
        });
      }
      function draw() {
        stopPassagePlayback();
        if (wordStudioRef) { wordStudioRef.clear(); wordStudioRef = null; }
        if (smoothStarsRef) { smoothStarsRef.stopTimer(); smoothStarsRef = null; }
        focusGuideBtnRef = null;
        room.screen('listening',task.group,task.title,'');
        room.onLeave(function () {
          if (wordStudioRef) { wordStudioRef.clear(); wordStudioRef = null; }
          if (smoothStarsRef) { smoothStarsRef.stopTimer(); smoothStarsRef = null; }
          stopPassagePlayback();
        });
        room.dialog.setAttribute('data-st-listening',task.id);
        if (!options.offlineStudent) picker();
        else if (isOfflineBundle) offlineBundlePicker();
        lines = []; active = null; activeFrame=null; currentLine=0; simpleWording = false; syllableDots = false; onAutoQuestion = null; replayBtnRef = null; watchStoryBtnRef = null; storyboardRef = null;
        var layout = htmlEl(doc,'div','st-listen-spread');
        card = htmlEl(doc,'div','st-listen-card');
        problem = htmlEl(doc,'div','st-listen-work');
        layout.appendChild(card); layout.appendChild(problem); body.appendChild(layout);
        controls = htmlEl(doc,'div','st-book-tools');
        var main = playback(controls,task.id,task.kind === 'read' ? 'Read aloud' : 'Listen');
        if (main) { main.setAttribute('aria-keyshortcuts', 'R'); main.title = 'Shortcut: R'; }
        var speed = practiceButton(controls,'listen-slow','Slower',function (btn) {
          slow = !slow; btn.setAttribute('aria-pressed',String(slow));
          if (win.__stActiveVoice) {
            win.__stActiveVoice.playbackRate = slow ? Math.min(0.8, resolveAudioRate(udl)) : ((win && win.__stDefaultAudioRate) || 1);
            try { win.__stActiveVoice.preservesPitch = true; } catch (_) {}
          }
        },'st-audio-btn');
        speed.setAttribute('aria-pressed',String(slow));
        var localBank = getVoiceBank(win);
        if (!options.offlineStudent || (localBank && (localBank.listeningQuestions || (!isRecordedReadId(task.id) && localBank.words)))) {
          var autoBtn = practiceButton(controls,'listen-auto','Auto-read questions',function (btn) {
            autoAsk = !autoAsk;
            udl.autoAsk = autoAsk;
            saveUdlPrefs(storage, udl);
            if (typeof options.onUdlChange === 'function') options.onUdlChange(normalizeUdlPrefs(udl, initMotion));
            btn.setAttribute('aria-pressed',String(autoAsk));
            announce('Auto-read questions ' + (autoAsk ? 'on' : 'off'));
            if (!autoAsk && room.dialog.querySelector('[data-st-fluent="listeningQuestions"].st-audio-playing')) stopKokoroVoice(win);
          },'st-audio-btn');
          autoBtn.setAttribute('aria-pressed',String(autoAsk));
          autoBtn.title = 'Read each question aloud automatically after the story finishes or when moving to the next question';
        }
        if (task.kind === 'read') {
          replayBtnRef = buildReplayAnimationButton(doc, {
            win: win,
            className: 'st-audio-btn st-replay-anim-btn',
            motionOkay: motionOkay,
            getFrame: function () { return activeFrame; },
            getSpan: function () { return sentenceTimeSpan(task, currentLine); },
            getRate: function () { return roomAudioRate(); },
            announce: announce
          });
          controls.appendChild(replayBtnRef);
          watchStoryBtnRef = buildPlayStoryAnimButton(doc, {
            win: win,
            className: 'st-audio-btn st-watch-story-btn',
            motionOkay: motionOkay,
            getCount: function () { return lines.length; },
            getFrame: function () { return activeFrame; },
            getSpan: function (i) { return sentenceTimeSpan(task, i); },
            getRate: function () { return roomAudioRate(); },
            onBeforeStart: function () { stopPassagePlayback(); },
            onShowLine: function (i) {
              resetHighlight();
              if (lines[i]) lines[i].classList.add('st-listen-current');
              showPage(i);
              if (storyboardRef) storyboardRef.setActive(i);
            },
            onResetHighlight: resetHighlight,
            announce: announce
          });
          controls.appendChild(watchStoryBtnRef);
          wordStudioRef = buildWordHelpStudio(doc, {
            bannerText: UDL_STUDIO_COPY.wordHelp.banner,
            getContainer: function () { return problem; },
            wireRovingArrowKeys: wireRovingArrowKeys,
            soundTiles: soundTiles,
            buildSoundBoxesEl: buildSoundBoxesEl,
            onPhonemeClick: playPhonemeTile,
            onBlendAll: playPhonemeWave,
            getWordSyllables: getWordSyllables,
            appendSyllableButtons: appendSyllableButtons,
            hasWordAudio: function (cleanWord) {
              var b = getVoiceBank(win);
              if (!b || (!b.words && !b.letters)) return true;
              return !!storyWordClip(b, cleanWord);
            },
            playWord: function (cleanWord, triggerBtn) {
              stopPassagePlayback();
              var bNow = getVoiceBank(win);
              var knownNow = (!bNow || (!bNow.words && !bNow.letters)) ? true : (!!storyWordClip(bNow, cleanWord) || wordVoices().length > 0);
              withVoiceBank(function (bank) {
                var clip = storyWordClip(bank, cleanWord);
                if (!clip) return;
                var doneW = triggerBtn ? markPlaying(triggerBtn) : null;
                playRecordedAudioUri(win, clip, function () { if (doneW) doneW(); }, { rate: roomAudioRate() });
              }, [cleanWord], undefined, wordVoices());
              return knownNow;
            },
            playPhrase: function (phraseText, triggerBtn) {
              stopPassagePlayback();
              return playGlossaryPhrase(phraseText, triggerBtn);
            },
            announce: announce
          });
          controls.appendChild(wordStudioRef.toggleBtn);
          focusGuideBtnRef = buildFocusGuideButton(doc, { announce: announce });
          controls.appendChild(focusGuideBtnRef);
          controls.appendChild(buildPrintPassageButton(doc, {
            label: UDL_STUDIO_COPY.printPassage.buttonLabel,
            getTask: function () { return task; },
            buildHtml: function (t) { return buildPrintablePassageHtml(t, doc, { homeLang: currentConfig.homeLang, simpleWording: simpleWording, syllableDots: syllableDots }); },
            onDownload: function (fname, htmlStr) { triggerOfflineHtmlDownload(win, doc, fname, htmlStr); },
            announce: announce
          }));
          var zineBtn = practiceButton(controls, 'print-zine', 'Print pocket mini-book', function () {
            var htmlZ = buildPrintableZineHtml(task, doc, { simpleWording: simpleWording });
            if (htmlZ) {
              var slugZ = String(task.id || 'passage').replace(/[^a-z0-9_-]+/gi, '-').toLowerCase();
              triggerOfflineHtmlDownload(win, doc, slugZ + '-pocket-zine.html', htmlZ);
              announce('Saved printable 4-panel pocket mini-book for ' + task.title + '.');
            }
          }, 'st-audio-btn st-print-zine-btn');
          zineBtn.title = 'Save a 1-page half-fold Family Read-Together pocket mini-booklet (.html)';
          function refreshStageSentences() {
            var displaySents = activePassageSentences();
            lines.forEach(function (rowEl, rIdx) {
              var sp = rowEl.querySelector('.st-listen-sent-text');
              if (sp && displaySents[rIdx]) renderKaraokeSentenceContent(doc, sp, displaySents[rIdx].trim(), { syllableDots: syllableDots });
            });
            if (wordStudioRef) {
              var linesBox = problem && problem.querySelector('.st-reading-lines');
              if (linesBox) wordStudioRef.renderWordRows(linesBox, displaySents);
            }
          }
          var sylStageBtn = practiceButton(controls, 'syllable-dots', 'Syllable dots', function (btn) {
            syllableDots = !syllableDots;
            btn.setAttribute('aria-pressed', String(syllableDots));
            refreshStageSentences();
            announce(syllableDots ? 'Syllable dots on.' : 'Syllable dots off.');
          }, 'st-audio-btn st-syllable-dots-btn');
          sylStageBtn.setAttribute('data-st-syllable-dots', '1');
          sylStageBtn.setAttribute('aria-pressed', 'false');
          sylStageBtn.title = 'Show middle dots between syllables on multi-syllable words';
          if (SIMPLE_READ_SENTENCES[task.id]) {
            var simpleBtn = practiceButton(controls, 'simple-words', 'Simpler wording', function (btn) {
              simpleWording = !simpleWording;
              btn.setAttribute('aria-pressed', String(simpleWording));
              refreshStageSentences();
              status.textContent = simpleWording ? 'Showing simpler wording. Read aloud still plays the original stretch recording.' : '';
              announce(simpleWording ? 'Simpler wording on.' : 'Original stretch wording on.');
            }, 'st-audio-btn st-simple-words-btn');
            simpleBtn.setAttribute('data-st-simple-words', '1');
            simpleBtn.setAttribute('aria-pressed', 'false');
            simpleBtn.title = 'Switch between the original stretch passage and simpler plain-language wording';
          }
          practiceButton(controls,'listen-echo','Echo reading',echoPage,'st-audio-btn');
          practiceButton(controls,'listen-rewind','Start over',function () {
            stopPassagePlayback(); play(main,task.id);
          },'st-audio-btn');
        }
        if (task.kind === 'math') {
          var pmBtn = practiceButton(controls, 'print-math', PRINTABLE_MINI_SHEET_COPY.mathPrintBtn, function () {
            var htmlM = buildPrintableMathStoryHtml(task, doc, { homeLang: currentConfig.homeLang });
            if (htmlM) {
              triggerOfflineHtmlDownload(win, doc, task.id + '-math-sheet.html', htmlM);
              announce('Saved printable math story sheet for ' + task.title + '.');
            }
          }, 'st-audio-btn st-print-passage-btn');
          pmBtn.setAttribute('aria-label', PRINTABLE_MINI_SHEET_COPY.mathPrintAria);
        }
        if (task.kind === 'sentence') {
          var psBtn = practiceButton(controls, 'print-sentence', PRINTABLE_MINI_SHEET_COPY.sentencePrintBtn, function () {
            var htmlS = buildPrintableSentenceHtml(task, doc, { homeLang: currentConfig.homeLang });
            if (htmlS) {
              triggerOfflineHtmlDownload(win, doc, task.id + '-sentence-sheet.html', htmlS);
              announce('Saved printable sentence sheet for ' + task.title + '.');
            }
          }, 'st-audio-btn st-print-passage-btn');
          psBtn.setAttribute('aria-label', PRINTABLE_MINI_SHEET_COPY.sentencePrintAria);
        }
        card.appendChild(controls);
        status = htmlEl(doc,'p','st-book-evidence'); status.setAttribute('role','status'); card.appendChild(status);
        if (task.kind === 'read') passage();
        if (task.kind === 'math') mathStory();
        if (task.kind === 'sentence') sentence();
      }
      draw();
    }

    // A reader can visit any book without starting a game or changing
    // the visitor, route, journal or assessment in the current lesson.
    var heardLineControl = null;
    function printLine(text, line) {
      var tokens = [];
      text.textContent = '';
      line.split(/([A-Za-z0-9'-]+)/).forEach(function (word, j) {
        if (j % 2 === 0) { text.appendChild(doc.createTextNode(word)); return; }
        var bit = htmlEl(doc, 'span', 'st-line-word');
        renderTintedText(doc, bit, word, !!udl.vowelTint);
        tokens.push(bit); text.appendChild(bit);
      });
      return tokens;
    }
    function hearLines(container, btn, rows, spans, pointTo) {
      if (heardLineControl === btn) { stopKokoroVoice(win); return; }
      var keys = [], pieces = [], pauses = [], lineNumbers = [];
      rows.forEach(function (line, i) {
        var words = line.toLowerCase().match(/[a-z'-]+/g);
        words.forEach(function (w, j) {
          keys.push(w); pieces.push(spans[i][j]); lineNumbers.push(i);
          var following = spans[i][j].nextSibling;
          pauses.push(j === words.length - 1 ? 420 : following && /^[.!?]/.test(following.textContent) ? 315 : 55);
        });
      });
      var done = markPlaying(btn);
      var text = btn.textContent;
      function clear() { pieces.forEach(function (p) { p.classList.remove('st-line-current'); }); }
      function restore() {
        clear(); pointTo(-1); done(); btn.textContent = text;
        if (heardLineControl === btn) heardLineControl = null;
      }
      withVoiceBank(function (bank) {
        var uris = keys.map(function (k) {
          return storyWordClip(bank,k);
        });
        if (!uris.every(Boolean)) { restore(); container.textContent = 'Read the page together. Some words have no recording.'; return; }
        heardLineControl = btn;
        btn.textContent = 'Stop reading';
        playKokoroSequence(win, uris, function (i) { return pauses[i]; }, restore, function (i) {
          clear(); pieces[i].classList.add('st-line-current');
          if (!i || lineNumbers[i] !== lineNumbers[i-1]) pointTo(lineNumbers[i]);
        }, function () { container.textContent = 'The recording stopped. Read this part with a partner.'; }, null, resolveAudioRate(udl));
      }, keys, function () { restore(); container.textContent = 'Read the page with a partner. The recordings could not load.'; });
    }

    // One sentence at a time, with self-paced replay. Word buttons use the
    // same spelling map and teacher overrides as the trail's solved examples.
    function oneLineReader(room, parts, start, finish, listen, route) {
      route=route||{};
      var prefs=route.prefs||{};
      var cursor=start||0, body=room.body, words=[], move=null, active=null;
      var slower=prefs.slower===undefined?Boolean(udl.slowAudio):!!prefs.slower, continuous=prefs.continuous===undefined?!!listen:prefs.continuous;
      var waiting=false, between=false;
      room.screen('one-line','','Read it aloud',
        'Listen, then try it yourself. Tap a word for help.');
      var step=room.dialog.querySelector('.st-workshop-step');
      var layout=htmlEl(doc,'div','st-line-practice');
      var picture=htmlEl(doc,'div','st-one-picture st-book-illustration');
      var paper=htmlEl(doc,'div','st-one-page');
      var line=htmlEl(doc,'p','st-single-sentence');
      var note=htmlEl(doc,'p','st-recording-notice');
      var focus=htmlEl(doc,'div','st-one-focus');
      var tools=htmlEl(doc,'div','st-swap-tools st-reader-play');
      var settings=htmlEl(doc,'div','st-swap-tools st-reader-options');
      var nav=htmlEl(doc,'div','st-book-nav');
      note.setAttribute('role','status');
      note.setAttribute('aria-atomic','true');
      line.setAttribute('tabindex','-1');
      layout.appendChild(picture); layout.appendChild(paper);
      [line,tools,settings,focus,note].forEach(function (node) { paper.appendChild(node); });
      body.appendChild(layout); body.appendChild(nav);
      var player=practiceButton(tools,'narrate','Hear sentence',toggle,'st-btn st-btn-primary');
      player.setAttribute('aria-keyshortcuts','H');
      function readerAudioRate() {
        var base = resolveAudioRate(udl);
        var sharedSlow = getSharedUdlSlowRate(win);
        var eff = (sharedSlow < 1 && base > sharedSlow) ? sharedSlow : base;
        return slower ? Math.min(0.8, eff) : eff;
      }
      var speed=practiceButton(tools,'narration-slow','Slower',function (btn) {
        slower=!slower;
        if (active) {
          active.playbackRate = slower ? Math.min(0.8, resolveAudioRate(udl)) : ((win && win.__stDefaultAudioRate) || 1);
          try { active.preservesPitch = true; } catch (_) {}
        }
        btn.setAttribute('aria-pressed',String(slower));
      });
      speed.setAttribute('aria-pressed',String(slower));
      practiceButton(tools,'read-sentence','Word by word',function (btn) {
        if (!btn.classList.contains('st-audio-playing')) {
          stop(); clearWord(); note.textContent='';
        }
        hearLines(note,btn,[parts[cursor].text],[words],function () {});
      },'st-audio-btn');
      var chain=practiceButton(settings,'narration-next','Keep reading',function (btn) {
        continuous=!continuous;
        btn.setAttribute('aria-pressed',String(continuous));
        if (!continuous && between) resetPlayer();
        if (continuous && move===null && !active && !waiting) narrate();
        else if (!continuous && move!==null) {
          stop(); note.textContent='Your turn. Read the sentence aloud.';
        }
      });
      chain.setAttribute('aria-pressed',String(continuous));
      var hide=practiceButton(settings,'cover-picture','Hide picture',function (btn) {
        picture.hidden=!picture.hidden;
        layout.classList.toggle('st-no-picture',picture.hidden);
        btn.textContent=picture.hidden?'Show picture':'Hide picture';
        btn.setAttribute('aria-pressed',String(picture.hidden));
      });
      picture.hidden=!!prefs.hidden;
      layout.classList.toggle('st-no-picture',picture.hidden);
      hide.textContent=picture.hidden?'Show picture':'Hide picture';
      hide.setAttribute('aria-pressed',String(picture.hidden));
      function depart(to) {
        var preferences={continuous:continuous,slower:slower,hidden:picture.hidden};
        stop();
        to(parts[cursor].page,preferences);
      }
      var prev=practiceButton(nav,'line-back','Previous',function () { go(cursor-1); });
      practiceButton(nav,'line-book',route.returnLabel||'Whole page',function () { depart(finish); });
      var next=practiceButton(nav,'line-next','',function () {
        if (cursor===parts.length-1) { depart(route.over||finish);return; }
        go(cursor+1);
      },'st-btn st-btn-primary');
      function clearWord() {
        words.forEach(function (w) { w.setAttribute('aria-pressed','false'); });
        focus.hidden=true;
      }
      function resetPlayer() {
        active=null;waiting=false;between=false;
        player.classList.remove('st-audio-playing');
        line.classList.remove('st-narrating');
        picture.classList.remove('st-reader-paused');
        player.textContent=continuous && cursor<parts.length-1?'Read aloud':'Hear sentence';
      }
      function cancelMovement() {
        if (move!==null) win.clearTimeout(move);
        move=null;
      }
      function stop() {
        cancelMovement();
        stopKokoroVoice(win);
        resetPlayer();
      }
      function unavailable() {
        resetPlayer();
        note.textContent='Read with a partner or try Word by word.';
      }
      function afterLine() {
        if (route.over && cursor===parts.length-1 && continuous) { depart(route.over);return; }
        if (!continuous || cursor===parts.length-1) {
          note.textContent=continuous?'The end. Now retell it in your own words.':'Your turn. Read the sentence aloud.';
          return;
        }
        // A short pause lets the listener finish looking at this scene.
        player.textContent='Pause';
        player.classList.add('st-audio-playing');
        move=win.setTimeout(function () {
          move=null;
          if (!player.isConnected || !continuous) return;
          cursor++; paint(); narrate();
        },320);
      }
      function narrate() {
        stop();clearWord();note.textContent='';
        var done=markPlaying(player);
        waiting=true;
        player.textContent='Stop';
        withVoiceBank(function (bank) {
          var part=parts[cursor];
          var uri=safeAudioUri(bank.books && bank.books[part.text]);
          if (!uri) {
            var lineWords = (part.text.toLowerCase().match(/[a-z'-]+/g) || []);
            var uris = lineWords.map(function (k) { return storyWordClip(bank, k); });
            if (!uris.length || !uris.every(Boolean)) { unavailable(); return; }
            waiting = false;
            line.classList.add('st-narrating');
            playKokoroSequence(win, uris, slower ? 140 : 65, function () {
              words.forEach(function (w) { w.classList.remove('st-line-current'); });
              done(); resetPlayer(); afterLine();
            }, function (idx) {
              words.forEach(function (w) { w.classList.remove('st-line-current'); });
              if (words[idx]) words[idx].classList.add('st-line-current');
              if (part.before || part.motion) drawPart(part, idx < part.cue, idx);
            }, unavailable, null, readerAudioRate());
            return;
          }
          var tracker=trackSpokenLine(bank,'books',{text:part.text,words:words,onWord:function (position) {
            if (part.before || part.motion) drawPart(part,position<part.cue,position);
          }});
          var playback={rate:readerAudioRate(),onEnded:afterLine,onError:unavailable,followWords:true,timeline:tracker.tick};
          tracker.tick(0);
          var ok=playRecordedAudioUri(win,uri,function () { tracker.clear();done();resetPlayer(); },playback);
          if (!ok) { unavailable();return; }
          waiting=false;
          active=win.__stActiveVoice;
          player.textContent='Pause';
          line.classList.add('st-narrating');
        },[],unavailable,['books']);
      }
      function toggle() {
        if (waiting) { stop();return; }
        if (move!==null) {
          cancelMovement(); between=true;
          player.classList.remove('st-audio-playing');
          player.textContent='Continue';
          note.textContent='Paused at the end of the sentence.';
          return;
        }
        if (active && active===win.__stActiveVoice) {
          if (active.paused) {
            try { active.__stResume(); } catch (_) { stop();unavailable();return; }
            player.classList.add('st-audio-playing');
            picture.classList.remove('st-reader-paused');
            player.textContent='Pause';
          } else {
            active.__stPlayRequest=null;
            active.pause();
            picture.classList.add('st-reader-paused');
            player.classList.remove('st-audio-playing');
            player.textContent='Continue';
          }
          return;
        }
        if (between && continuous && cursor<parts.length-1) { cursor++;paint(); }
        narrate();
      }
      function go(i) {
        if (i<0 || i>=parts.length) return;
        stop();cursor=i;paint();
        line.focus({preventScroll:true});
        room.dialog.scrollTop=0;
        if (continuous) narrate();
      }
      function tapWord(btn,text) {
        stop();
        words.forEach(function (w) { w.setAttribute('aria-pressed',String(w===btn)); });
        var key=text.toLowerCase();
        note.textContent='';
        focus.textContent='';
        focus.hidden=!soundTiles(key).length;
        if (!focus.hidden) focus.appendChild(buildSoundBoxesEl(doc,key,'solved',-1,playPhonemeTile,playPhonemeWave));
        var done=markPlaying(btn);
        function unable() { done();note.textContent='Read “'+text+'” together.'; }
        withVoiceBank(function (bank) {
          var uri=storyWordClip(bank,key);
          if (!uri || !playRecordedAudioUri(win,uri,done,{rate:readerAudioRate(),onError:unable})) unable();
        },[key],unable);
      }
      function drawPart(part,before,position) {
        var scene=before?part.page+'-false':part.scene;
        if (!picture.firstChild || !scene || picture.getAttribute('data-st-scene')!==scene) {
          picture.classList.toggle('st-draw-live',!part.point);
          picture.textContent='';
          var canvas=before?part.before():part.draw();
          canvas.setAttribute('preserveAspectRatio','xMidYMid meet');
          var box=canvas.getAttribute('viewBox').split(' ');
          picture.style.setProperty('--st-reader-ratio',String(Number(box[2])/Number(box[3])));
          picture.appendChild(canvas);
          picture.setAttribute('data-st-scene',scene||'');
        }
        if (!before && part.motion) {
          var cue=part.motion;
          var state=String(cue.phase+(cue.at>=0 && position>=cue.at?1:0));
          var pageArt=picture.firstChild;
          if (pageArt.getAttribute('data-st-beat')!==state) pageArt.setAttribute('data-st-beat',state);
        }
        if (part.point) part.point(picture.firstChild);
      }
      function paint() {
        var part=parts[cursor];
        resetPlayer();
        step.textContent='Sentence '+(cursor+1)+' of '+parts.length;
        line.setAttribute('data-st-sentence',String(cursor));
        line.setAttribute('aria-label',part.text);
        note.textContent='';
        drawPart(part,continuous && !!part.before,continuous?-1:Infinity);
        focus.textContent='';focus.hidden=true;
        line.textContent='';words=[];
        part.text.split(/([A-Za-z'-]+)/).forEach(function (text,i) {
          if (i%2===0) { line.appendChild(doc.createTextNode(text));return; }
          var tap=practiceButton(line,'read-word',text,function (btn) { tapWord(btn,text); },'st-line-word st-point-word');
          tap.setAttribute('aria-pressed','false');words.push(tap);
        });
        prev.hidden=cursor===0;
        next.textContent=cursor===parts.length-1?(route.finishLabel||'Finish reading'):'Next sentence';
      }
      // Classroom projection uses the same recording, clock, drawing and
      // focusable controls. Changing layouts never restarts the sentence.
      var backdrop, head=room.dialog.querySelector('.st-workshop-head');
      var viewButton=practiceButton(settings,'class-view','Class view',function () {
        project(!room.projecting);
        viewButton.focus({preventScroll:true});
      });
      function project(on) {
        room.projecting=on;
        room.dialog.classList.toggle('st-class-view',on);
        if (on) {
          prev.setAttribute('aria-keyshortcuts','ArrowLeft');
          next.setAttribute('aria-keyshortcuts','ArrowRight');
        } else {
          prev.removeAttribute('aria-keyshortcuts');next.removeAttribute('aria-keyshortcuts');
        }
        viewButton.textContent=on?'Book view':'Class view';
        if (on) {
          if (!backdrop) {
            backdrop=buildReadingHills(doc);
            layout.insertBefore(backdrop,picture);
          }
          head.insertBefore(viewButton,head.lastElementChild);
          nav.insertBefore(player,next);
          [speed,chain,hide].forEach(function (btn) { nav.appendChild(btn); });
        } else {
          tools.insertBefore(speed,tools.firstChild);
          tools.insertBefore(player,speed);
          [chain,hide,viewButton].forEach(function (btn) { settings.appendChild(btn); });
        }
        room.dialog.scrollTop=0;
      }
      function classKeys(e) {
        if (e.altKey || e.ctrlKey || e.metaKey) return;
        var tag = e.target && e.target.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
        if ((e.key === 'h' || e.key === 'H' || e.key === 'r' || e.key === 'R') && !e.shiftKey) {
          e.preventDefault(); e.stopPropagation();
          if (!e.repeat) player.click();
          return;
        }
        if (!room.projecting || e.shiftKey ||
            (e.key!=='ArrowRight' && e.key!=='ArrowLeft')) return;
        e.preventDefault();e.stopPropagation();
        if (e.repeat) return;
        if (e.key==='ArrowRight') next.click();
        else if (!prev.hidden) prev.click();
      }
      room.dialog.addEventListener('keydown',classKeys);
      room.onLeave(function () {
        cancelMovement();
        room.dialog.removeEventListener('keydown',classKeys);
        room.dialog.classList.remove('st-class-view');
        viewButton.remove();
      });
      if (room.projecting) project(true);
      viewButton.title='Switch layouts without restarting the sentence. In class view, use the left and right arrows to turn the page.';
      paint();
      if (continuous) narrate();
    }
    function storyWordClip(bank,key) {
      return safeAudioUri(currentConfig.audioClips && currentConfig.audioClips[key]) ||
        (key==='a'||key==='i' ? safeAudioUri(bank.letters && bank.letters[key]) : lookupKokoroWord(win,key));
    }

    function soundStorySelection() {
      return options.offlineStudent ? soundBookIds(currentConfig.soundBook) : Object.keys(SOUND_STORIES);
    }
    function soundStoryLink(opener, parent) {
      if (!soundStorySelection().length) return;
      var link=practiceButton(parent,'sound-books','Sound stories',function () { openSoundBooks(opener); });
      link.setAttribute('aria-haspopup','dialog');
    }
    function wireRovingArrowKeys(container, selector) {
      if (!container) return;
      container.addEventListener('keydown', function (e) {
        if (e.metaKey || e.altKey || e.ctrlKey || e.repeat) return;
        var key = e.key;
        if (key !== 'ArrowRight' && key !== 'ArrowDown' && key !== 'ArrowLeft' && key !== 'ArrowUp' && key !== 'Home' && key !== 'End') return;
        var active = doc.activeElement;
        if (!active || !active.matches || !active.matches(selector)) return;
        var items = Array.prototype.slice.call(container.querySelectorAll(selector)).filter(function (el) {
          if (el.disabled || el.hidden) return false;
          var cur = el.parentNode;
          while (cur && cur !== container) {
            if (cur.hidden) return false;
            if (cur.tagName && cur.tagName.toLowerCase() === 'details' && !cur.open) {
              if (!(el.tagName && el.tagName.toLowerCase() === 'summary' && el.parentNode === cur)) return false;
            }
            cur = cur.parentNode;
          }
          return true;
        });
        var idx = items.indexOf(active);
        if (idx < 0 || items.length < 2) return;
        var next = idx;
        if (key === 'ArrowRight' || key === 'ArrowDown') next = (idx + 1) % items.length;
        else if (key === 'ArrowLeft' || key === 'ArrowUp') next = (idx - 1 + items.length) % items.length;
        else if (key === 'Home') next = 0;
        else if (key === 'End') next = items.length - 1;
        if (next !== idx) {
          e.preventDefault();
          items[next].focus();
        }
      });
    }
    function wireShelfArrowKeys(dialog) {
      wireRovingArrowKeys(dialog, '.st-bookshelf .st-cover');
    }
    function openSoundBooks(opener, previous) {
      var room=practiceRoom(opener,'Sound stories'), body=room.body, selected;
      room.dialog.classList.add('st-books-dialog','st-pencil-shelf');
      wireShelfArrowKeys(room.dialog);
      room.screen('sound-books','Choose a book','The magic pencil',
        'Choose a story. Listen for a sound that changes the picture. You get to pick the ending.');
      var keys=soundStorySelection(), focus=keys.length===1?keys[0]:currentConfig.soundBook;
      var doneSoundCount = keys.filter(function (id) { return isStoryCompleted('sound:' + id); }).length;
      if (doneSoundCount) {
        var spWrap = htmlEl(doc, 'div', 'st-shelf-meter');
        var spProg = htmlEl(doc, 'p', 'st-shelf-progress', '✓ Completed ' + doneSoundCount + ' of ' + keys.length + ' sound ' + (keys.length === 1 ? 'story' : 'stories'));
        spProg.setAttribute('data-st-sound-progress', String(doneSoundCount));
        spWrap.appendChild(spProg);
        var spBar = htmlEl(doc, 'progress', 'st-shelf-bar');
        spBar.value = doneSoundCount; spBar.max = keys.length; spBar.setAttribute('aria-hidden', 'true');
        spWrap.appendChild(spBar);
        body.appendChild(spWrap);
      }
      var rack,section;
      keys.forEach(function (id) {
        var book=SOUND_STORIES[id], pair=bookSoundModel(id).pair;
        var title=pair.operation?'Add or take out a sound':'Change one sound';
        if (title!==section) {
          section=title;
          if (keys.length>1) body.appendChild(htmlEl(doc,'h4','st-shelf-label',title));
          rack=htmlEl(doc,'div','st-bookshelf');
          rack.setAttribute('role','group');rack.setAttribute('aria-label',title);
          if (keys.length===1) rack.classList.add('st-one-book');
          body.appendChild(rack);
        }
        var cover=practiceButton(rack,'open-sound-story','',function () { openSoundStory(opener,id); },'st-cover');
        cover.setAttribute('data-st-sound-book',id);
        var pic=htmlEl(doc,'span','st-cover-picture st-book-illustration');
        pic.setAttribute('aria-hidden','true');
        pic.appendChild(buildSoundScene(doc,id,id==='stage'||id==='bay'||id==='camp'?1:0,0,id==='stage'||!!pair.operation,'cover'));
        cover.appendChild(pic);
        cover.appendChild(htmlEl(doc,'strong','st-cover-title',book.title));
        cover.appendChild(htmlEl(doc,'span','st-cover-byline',book.skill));
        if (currentConfig.soundBook===id) cover.appendChild(htmlEl(doc,'span','st-bookmark','Today’s book'));
        if (isStoryCompleted('sound:' + id)) {
          var sdBadge = htmlEl(doc, 'span', 'st-cover-done', '✓ Completed');
          sdBadge.setAttribute('data-st-story-done', 'sound:' + id);
          cover.appendChild(sdBadge);
        }
        if (previous===id) selected=cover;
      });
      var tools=htmlEl(doc,'div','st-practice-row st-shelf-pack-row');
      practiceButton(tools,'model-swap','See an example',function () { exampleSwap(opener,focus); },'st-btn st-btn-primary');
      practiceButton(tools,'other-books','Read and retell',function () { openBooks(opener); });
      if (keys.length >= 1) {
        var packLbl = keys.length === Object.keys(SOUND_STORIES).length
          ? P12_STUDIO_COPY.shelfPacks.sounds.buttonLabel
          : ('Print ' + keys.length + ' sound ' + (keys.length === 1 ? 'story' : 'stories') + ' (.html)');
        var printSoundsBtn = practiceButton(tools, 'print-sounds-pack', packLbl, function () {
          var packHtml = buildPrintableSoundPackHtml(keys, doc, { homeLang: currentConfig.homeLang });
          if (packHtml) {
            triggerOfflineHtmlDownload(win, doc, 'wordwright-sound-stories-pack.html', packHtml);
            announce(P12_STUDIO_COPY.shelfPacks.sounds.downloadedNotice);
          }
        }, 'st-btn st-print-pack-btn');
        printSoundsBtn.setAttribute('aria-label', P12_STUDIO_COPY.shelfPacks.sounds.buttonAria);
      }
      body.appendChild(tools);
      if (selected) selected.focus();
    }

    function swapWord(parent, pair, word, reveal) {
      var row=htmlEl(doc,'span','st-swap-spelling');
      row.setAttribute('aria-label',word); row.setAttribute('role','img');
      soundTiles(word).forEach(function (tile,i) {
        var marked=reveal && pair.index===i && (!pair.operation || word===pair.longer);
        var tileEl=htmlEl(doc,'span',marked?'st-changed-sound':'',tile.text);
        tileEl.setAttribute('aria-hidden','true');
        row.appendChild(tileEl);
      });
      parent.appendChild(row);
      return row;
    }
    function paintSwap(parent, pair, reveal) {
      parent.textContent='';
      if (pair.operation) parent.setAttribute('data-st-operation',pair.operation);
      var before=swapWord(parent,pair,pair.from,reveal);
      var arrow=htmlEl(doc,'span','st-swap-arrow','→');
      arrow.setAttribute('aria-hidden','true');
      parent.appendChild(arrow);
      var after=swapWord(parent,pair,pair.to,reveal);
      return [before,after];
    }
    function swapHint(pair) {
      if (pair.operation) {
        var where=pair.index===0?'at the start':pair.position==='last'?'at the end':'in the '+pair.position+' box';
        var move=pair.operation==='add'?'Add “'+pair.letter+'” '+where:'Take out “'+pair.letter+'” '+where;
        var count=['','','two','three','four','five'][soundTiles(pair.to).length];
        var tip=pair.letter==='s' && pair.sound==='z'?' The s buzzes like the start of zip.':
          pair.letter==='s' && pair.sound==='s'?' The s hisses like the start of sun.':'';
        return move+'.'+tip+' Blend all '+count+' sounds to read “'+pair.to+'”.';
      }
      var text='Replace “'+pair.before+'” with “'+pair.after+'”. Keep the other two sounds.';
      if (pair.before.length>1 || pair.after.length>1) text+=' Each box stands for one sound.';
      return text;
    }
    function pairRecording(word) {
      return safeAudioUri(currentConfig.audioClips && currentConfig.audioClips[word]) || lookupKokoroWord(win,word);
    }
    function hearSwap(btn,pair,rows,mode,unavailable) {
      if (btn.classList.contains('st-audio-playing')) { stopKokoroVoice(win); return; }
      var done=markPlaying(btn), clear=function () {
        rows.forEach(function (row) {
          row.classList.remove('st-swap-active');
          Array.prototype.forEach.call(row.children,function (node) { node.classList.remove('st-swap-active'); });
        });
      };
      var oldText=btn.textContent;
      function end() { done(); clear(); btn.textContent=oldText; }
      function fail() { end(); unavailable(); }
      withVoiceBank(function () {
        var clips=[], lights=[], split;
        function step(uri,element) { clips.push(uri); lights.push(element); }
        [pair.from,pair.to].forEach(function (w,i) {
          var row=rows[i];
          if (mode==='slow' || mode==='model') {
            var segments=lookupKokoroPhonemeSteps(win,w);
            if (segments.length!==soundTiles(w).length) { clips.push(''); return; }
            segments.forEach(function (part,j) {
              step(part.uri,row.children.length===segments.length ? row.children[j] : row);
            });
          }
          step(pairRecording(w),row);
          if (i===0) split=clips.length-1;
        });
        if (!clips.every(Boolean)) { fail(); return; }
        btn.textContent='Stop';
        playKokoroSequence(win,clips,function (i) {
          return i===split?510:mode==='slow'?225:120;
        },end,function (i) { clear(); lights[i].classList.add('st-swap-active'); },unavailable);
      },[pair.from,pair.to],fail);
    }
    function playableTiles(rows,pair,quiet) {
      rows.forEach(function (row,r) {
        var word=r?pair.to:pair.from;
        row.setAttribute('role','group');
        soundTiles(word).forEach(function (tile,k) {
          var span=row.children[k], button=htmlEl(doc,'button',span.className,tile.text);
          button.type='button';
          button.setAttribute('data-st-hear-tile',k);
          button.setAttribute('aria-label','Sound '+(k+1)+' in '+word+', spelled '+tile.text.split('').join(' '));
          button.addEventListener('click',function () {
            if (quiet) quiet();
            if (button.classList.contains('st-audio-playing')) { stopKokoroVoice(win);return; }
            playPhonemeTile(tile.text,button,word,k);
          });
          row.replaceChild(button,span);
        });
      });
    }
    function exampleSwap(opener,id,returnToStory) {
      var room=practiceRoom(opener,'The magic pencil'), body=room.body, model=bookSoundModel(id), pair=model.pair;
      room.screen('sound-model','Watch a model','From '+pair.from+' to '+pair.to,'Tap a box for one sound. Then blend the sounds together.');
      var art=htmlEl(doc,'div','st-swap-example');
      art.appendChild(soundModelPicture(doc,pair));body.appendChild(art);
      var bars=htmlEl(doc,'div','st-swap-pair st-done-swap st-tap-model');
      var rows=paintSwap(bars,pair,true);body.appendChild(bars);playableTiles(rows,pair);
      var prompt=htmlEl(doc,'p','st-practice-instruction st-model-script',model.script);
      body.appendChild(prompt);
      var tools=htmlEl(doc,'div','st-practice-row'),status=htmlEl(doc,'p','st-practice-status');
      status.setAttribute('role','status');
      practiceButton(tools,'hear-model','Sound by sound',function (btn) {
        hearSwap(btn,pair,rows,'model',function () { status.textContent='Point to each box and say its sound. Then blend the whole word.'; });
      },'st-btn st-btn-primary');
      questionButton(tools,'explain-model','Hear the steps',function () {return [prompt];});
      if (id==='parade') {
        var buzz=soundMove('pig','pigs');
        var contrast=htmlEl(doc,'div','st-swap-pair st-done-swap st-tap-model');
        var line=paintSwap(contrast,buzz,true);playableTiles(line,buzz);body.appendChild(contrast);
        practiceButton(tools,'compare-model','Hear pig and pigs',function (btn) {
          hearSwap(btn,buzz,line,'model',function () {status.textContent='Say cats and pigs. Listen for a hiss and a buzz.';});
        });
      }
      practiceButton(tools,'model-done',returnToStory?'Try the story':'Choose a story',function () {
        if (returnToStory) openSoundStory(opener,id);
        else openSoundBooks(opener,id);
      });
      body.appendChild(tools);body.appendChild(status);
    }

    // The learner can listen without seeing the new spelling, ask for a
    // visual comparison, or follow a model. A model never earns a first try.
    function runSwap(panel, pair, opts) {
      var step='listen', errors=0, misses=0, supported=false, shown=false, finished=false, slow=false;
      var preview=htmlEl(doc,'div','st-swap-pair'),tools=htmlEl(doc,'div','st-swap-tools');
      var question=htmlEl(doc,'h4','st-swap-question'),choices=htmlEl(doc,'div','st-swap-tiles');
      var status=htmlEl(doc,'p','st-swap-status'),help=htmlEl(doc,'div','st-swap-tools st-swap-help');
      status.setAttribute('role','status');status.setAttribute('aria-atomic','true');
      question.tabIndex=-1;
      [preview,tools,question,choices,status,help].forEach(function (node) { panel.appendChild(node); });
      var positions=['First','Middle','Last'], rows=[], operation=pair.operation;
      var alternatives=[pair.from,pair.to,pair.foil];
      if (operation) {
        var longTiles=soundTiles(pair.longer);
        if (longTiles.length===4) positions=['First','Second','Third','Last'];
        if (longTiles.length===5) positions=['First','Second','Third','Fourth','Last'];
        alternatives=[pair.letter];
        longTiles.forEach(function (t) {
          if (alternatives.indexOf(t.text)<0 && !PARTNER_VOWEL.test(t.sounds[0])) alternatives.push(t.text);
        });
        ['s','l','t'].forEach(function (t) { if (alternatives.indexOf(t)<0) alternatives.push(t); });
        alternatives=alternatives.slice(0,3);
      }
      alternatives=shuffle(alternatives,mulberry32(hashSeed(pair.to+'-'+run.seed)));
      function stop() { stopKokoroVoice(win); if (opts.quiet) opts.quiet(); }
      function showBoth() {
        stop();
        supported=shown=true;
        peek.hidden=true;
        render();
        question.focus({preventScroll:true});
        status.textContent='Compare the two words. Point to the part that changed.';
      }
      function hear(b,mode) {
        if (opts.quiet) opts.quiet();
        if (mode==='slow') slow=true;
        hearSwap(b,pair,rows,mode,function () {
          showBoth();
          status.textContent='The recording is unavailable. Read the two words with a partner.';
        });
      }
      var hearPair=practiceButton(tools,'hear-pair','Hear both words',function (b) { hear(b,'words'); },'st-btn st-btn-primary');
      practiceButton(tools,'hear-slow','Sound by sound',function (b) { hear(b,'slow'); },'st-btn');
      if (opts.taskAudio) questionButton(help,'hear-task','Hear task',function () { return [question]; },opts.quiet);
      var peek=practiceButton(help,'show-pair','Show both words',showBoth);
      practiceButton(help,'show-swap','Show me how',function () { supported=true; finish(true); });
      function finish(modeled) {
        if (finished) return;
        stop();
        finished=true;
        opts.complete({pair:pair, errors:errors, model:modeled, supported:supported||errors>0, visual:shown, slow:slow});
      }
      function tryTile(i,btn,word) {
        if (finished) return;
        stop();
        if (step==='listen' && i===pair.index) {
          step='build'; misses=0; render(); question.focus({preventScroll:true});
          status.textContent='You found the '+pair.position+' sound. '+(operation?'Keep the other sounds in order.':'Keep the other two sounds.');
          return;
        }
        if (step==='build' && word===(operation?pair.letter:pair.to)) { finish(false); return; }
        errors++; misses++;
        btn.setAttribute('data-st-retry','1');
        var clue;
        if (step==='listen') {
          clue=operation?'That sound is in both words. Tap the sounds of the longer word.':'The '+positions[i].toLowerCase()+' sound stays the same. Listen again.';
          if (misses>1) clue+=' Try the '+pair.position+' sound.';
        } else {
          if (operation) {
            clue='Listen to the '+pair.position+' sound in “'+pair.longer+'”. Which spelling matches it?';
            if (misses>1) clue+=' Try “'+pair.letter+'”.';
          } else {
            clue=word===pair.from ? 'That keeps the old word. Choose a different spelling.' :
              'That makes “'+word+'”. Say it and compare it with the new word.';
            if (misses>1) clue+=' Try “'+pair.after+'”.';
          }
        }
        status.textContent=clue;
      }
      function render() {
        panel.setAttribute('data-st-swap-step',step);
        choices.textContent='';
        preview.textContent='';
        if (shown || step==='build') rows=paintSwap(preview,pair,shown&&step==='build');
        else {
          var row=swapWord(preview,pair,pair.from,false);
          var arrow=htmlEl(doc,'span','st-swap-arrow','→');arrow.setAttribute('aria-hidden','true');preview.appendChild(arrow);
          var mystery=htmlEl(doc,'span','st-mystery','?');
          mystery.setAttribute('aria-label','New word');
          preview.appendChild(mystery);
          rows=[row,mystery];
        }
        if (step==='listen') {
          choices.setAttribute('data-st-count',String(positions.length));
          question.textContent=operation==='add'?'Which sound did we add?':operation==='remove'?'Which sound did we take out?':'Which sound changes?';
          positions.forEach(function (label,i) {
            var b=practiceButton(choices,'position',label,function (btn) { tryTile(i,btn); },'st-btn st-place-sound');
            b.setAttribute('data-st-location',i);
            var hint=htmlEl(doc,'span','st-swap-boxes');
            hint.setAttribute('aria-hidden','true');
            positions.forEach(function (_,index) { hint.appendChild(htmlEl(doc,'span',index===i?'st-place-here':'')); });
            b.insertBefore(hint,b.firstChild);
          });
        } else {
          if (!shown) {
            var targetRow=rows[operation==='remove'?0:1], changing=targetRow.children[pair.index];
            changing.textContent='?'; changing.classList.add('st-changed-sound');
            targetRow.setAttribute('aria-label','The '+pair.position+' sound is missing');
          }
          choices.removeAttribute('data-st-count');
          question.textContent=operation==='add'?'Which spelling goes in the gap?':operation==='remove'?'Which spelling comes out?':'Which spelling makes the new word?';
          alternatives.forEach(function (word,i) {
            var key=operation?word:soundTiles(word)[pair.index].text;
            var button=practiceButton(choices,'spelling',key,function (btn) { tryTile(i,btn,word); },'st-btn st-swap-letter');
            button.setAttribute('data-st-letter',key);
          });
        }
      }
      render();
      status.textContent=operation?'Count the sounds in the longer word. Find the one you hear only there.':'Listen for one sound that changes.';
      if (opts.focus) hearPair.focus({preventScroll:true});
    }

    function openSoundStory(opener,id) {
      var story=SOUND_STORIES[id],room=practiceRoom(opener,story.title),body=room.body;
      var branch=-1, records=[], attempts=0, questionDone=false, transfer=null, soundLogged=false;
      var primary='st-btn st-btn-primary', audio='st-audio-btn';
      var soundStarKey = 'sound:' + id;
      var maxSoundStep = isStoryCompleted(soundStarKey) ? 4 : 0;
      var doneSoundSteps = isStoryCompleted(soundStarKey) ? [0, 1, 2, 3, 4] : [];
      var soundStarsRef = null;
      room.dialog.classList.add('st-reader','st-sound-reader');
      function stopSoundStarsTimer() {
        if (soundStarsRef) { soundStarsRef.stopTimer(); soundStarsRef = null; }
      }
      function markSoundStepDone(idx) {
        if (doneSoundSteps.indexOf(idx) < 0) doneSoundSteps.push(idx);
      }
      function unlockSoundStep(idx) {
        if (idx > maxSoundStep) maxSoundStep = Math.min(4, idx);
      }
      function ensureDefaultRecords() {
        if (branch < 0) branch = 0;
        for (var ri = 0; ri < 3; ri++) {
          if (!records[ri]) {
            var rp = getPage(ri);
            if (rp && rp.pair) {
              records[ri] = { pair: storyChallenge(rp.pair), errors: 0, model: false, supported: false, visual: false, slow: false };
            }
          }
        }
      }
      function jumpSoundStep(idx) {
        announce(formatSoundStepAnnouncement(idx, story.title));
        if (idx === 0) bookPage(0, false);
        else if (idx === 1) bookPage(1, false);
        else if (idx === 2) choice();
        else if (idx === 3) { if (branch < 0) branch = 0; bookPage(2, false); }
        else if (idx === 4) { ensureDefaultRecords(); finishedStory(); }
      }
      function appendSoundStepper(curStep) {
        unlockSoundStep(curStep);
        var stp = buildSoundStoryStepper(doc, {
          navLabel: P12_STUDIO_COPY.soundStepper.navLabel,
          labels: P12_STUDIO_COPY.soundStepper.steps,
          currentStep: curStep,
          maxUnlocked: maxSoundStep,
          completedSteps: doneSoundSteps,
          wireRovingArrowKeys: wireRovingArrowKeys,
          onJump: jumpSoundStep,
          announce: announce
        });
        body.appendChild(stp.el);
        return stp;
      }
      function appendSoundSmoothStars() {
        stopSoundStarsTimer();
        var initStars = (cottage.smoothStars && Array.isArray(cottage.smoothStars[soundStarKey])) ? cottage.smoothStars[soundStarKey] : [false, false, false];
        soundStarsRef = buildSmoothReadingStarsBar(doc, {
          win: win,
          initialStars: initStars,
          wireRovingArrowKeys: wireRovingArrowKeys,
          soundOkay: function () { return !!udl.sound && !udl.calm; },
          onStarChime: function (count) { maybeChime(count >= 3 ? 'complete' : 'step'); },
          onChange: function (nextStars) {
            if (!cottage.smoothStars || typeof cottage.smoothStars !== 'object') cottage.smoothStars = Object.create(null);
            cottage.smoothStars[soundStarKey] = nextStars;
            saveProfile();
            readingChangedDuringDialog = true;
          },
          announce: announce
        });
        body.appendChild(soundStarsRef.el);
      }
      function soundKeys(e) {
        if (e.metaKey || e.altKey || e.ctrlKey || e.repeat) return;
        if (room.dialog.getAttribute('data-st-phase') === 'one-line') return;
        var tag = e.target && e.target.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
        if (e.key === 'h' || e.key === 'H') {
          var candidates = room.dialog.querySelectorAll('[data-st-practice="hear-question"], [data-st-practice="hear-endings"], [data-st-practice="hear-retell"], [data-st-practice="hear-compare"], [data-st-practice="hear-fluent-apply"]');
          for (var ci = 0; ci < candidates.length; ci++) {
            var b = candidates[ci];
            if (b && !b.hidden && !(b.closest && b.closest('[hidden]'))) { e.preventDefault(); b.click(); return; }
          }
        } else if (e.key === 'r' || e.key === 'R') {
          var rCands = room.dialog.querySelectorAll('[data-st-practice="reread"], [data-st-practice="hear-pair"], [data-st-practice="hear-transfer"]');
          for (var ri = 0; ri < rCands.length; ri++) {
            var rb = rCands[ri];
            if (rb && !rb.hidden && !(rb.closest && rb.closest('[hidden]'))) { e.preventDefault(); rb.click(); return; }
          }
        }
      }
      room.dialog.addEventListener('keydown', soundKeys);
      function row(parent,cls) {
        var g=htmlEl(doc,'div',cls||'st-practice-row');parent.appendChild(g);return g;
      }
      function label(n) { return 'Page '+(n+1)+' of 3'; }
      // The listening route is independent of the practice record.
      // Each branch gets its own three-scene reading and oral retell.
      function storyParts(pages,ending) {
        var parts=[];
        pages.forEach(function (page) {
          var p=page<2?story.pages[page]:story.endings[ending];
          var target=storyChallenge(p.pair).to, changed=false, motions=storyActions(p);
          function drawing(after) { return buildSoundScene(doc,id,page,ending,after,'line'); }
          [p.start,p.end].forEach(function (text,endingText) {
            sentencesIn(text).forEach(function (sentence,index) {
              var cue=endingText && !changed ? sentence.toLowerCase().match(/[a-z'-]+/g).indexOf(target) : -1;
              if (cue>=0) changed=true;
              var after=changed;
              parts.push({page:page,scene:page+'-'+after,text:sentence,cue:cue,motion:endingText && motions[index],
                draw:function () { return drawing(after); },
                before:cue<0?null:function () { return drawing(false); }});
            });
          });
        });
        return parts;
      }
      function storyTime() {
        function playEnding(index,preferences) {
          var parts=storyParts([2],index);
          oneLineReader(room,parts,0,choose,true,{
            prefs:preferences, returnLabel:'Endings', finishLabel:'Tell it back',
            over:function (page,prefs) { tell(index,prefs); }
          });
        }
        function choose(page,preferences) {
          choice(function (index) { playEnding(index,preferences); });
        }
        function tell(index,preferences) {
          room.screen('story-tell','Story time','Tell it back',story.retell);
          readRetellPrompt();
          var pictures=row(body,'st-sound-reread');
          [0,1,2].forEach(function (page) {
            var part=page<2?story.pages[page]:story.endings[index];
            var change=storyChallenge(part.pair);
            var tile=row(pictures,'st-reread-card');
            tile.appendChild(buildSoundScene(doc,id,page,index,true));
            tile.appendChild(htmlEl(doc,'strong','st-retell-change',change.from+' → '+change.to));
          });
          var question=htmlEl(doc,'h4','st-swap-question',story.ask);
          body.appendChild(question);
          questionButton(row(body,'st-question-controls'),'hear-question','Hear question',function () { return [question]; });
          var answer=htmlEl(doc,'details','st-sound-notes');
          answer.appendChild(htmlEl(doc,'summary','','Talk about the answer'));
          var explanation=htmlEl(doc,'p','',story.why);
          answer.appendChild(explanation);body.appendChild(answer);
          var hearWhy=questionButton(row(answer,'st-question-controls'),'hear-why','Hear why',function () { return [explanation]; });
          answer.addEventListener('toggle',function () {
            if (!answer.open && hearWhy && hearWhy.classList.contains('st-audio-playing')) stopKokoroVoice(win);
          });
          var nav=row(body,'st-book-nav');
          retellLink(nav,index,function () { tell(index,preferences); });
          practiceButton(nav,'listen-over','Read again',function () { readFromStart(preferences); });
          practiceButton(nav,'other-finish','Other ending',function () { playEnding(1-index,preferences); });
          practiceButton(nav,'try-pencil','Try the sound changes',function () { bookPage(0,false); },primary);
        }
        function readFromStart(preferences) {
          oneLineReader(room,storyParts([0,1],0),0,function () { bookPage(0,false); },true,{
            prefs:preferences,returnLabel:'Sound changes',finishLabel:'Choose ending',over:choose
          });
        }
        readFromStart();
      }
      // Optional comprehension work is available from listening, rereading
      // and practice. It never changes the spelling record or chosen branch.
      function retellLink(parent,index,back) {
        practiceButton(parent,'sequence-story','Put pictures in order',function () {
          var random=mulberry32(hashSeed(run.seed+'-'+id+'-'+index+'-sequence'));
          var pages=story.pages.concat([story.endings[index]]),evidence=storyEvidence(id,index);
          var order,solved=0,attempt=0;
          function start() {
            solved=0;attempt=0;
            order=shuffle([0,1,2],random);
            if (order[0]===0) order.push(order.shift());
            sequence(false);
          }
          function goBack() {
            back();
            var control=body.querySelector('[data-st-practice="sequence-story"]');
            if (control) control.focus();
          }
          function footer() {
            var nav=row(body,'st-book-nav');
            practiceButton(nav,'leave-sequence','Back to my story',goBack);
            return nav;
          }
          function scene(page,phase,animated) {
            var frame=htmlEl(doc,'span',animated?'st-retell-frame st-draw-live':'st-retell-frame');
            frame.appendChild(buildSoundScene(doc,id,page,index,true,phase+page));
            return frame;
          }
          function speaker(host,caption,lines,status,control) {
            return fluentButton(host,control||'hear-piece',caption,'books',function () {
              return lines.reduce(function (list,node) {
                var text=node.textContent;
                return list.concat(voiceRows(text,printLine(node,text)));
              },[]);
            },status);
          }
          function statusFor(host) {
            var note=htmlEl(doc,'p','st-sequence-note');
            note.setAttribute('role','status');note.setAttribute('aria-atomic','true');
            host.appendChild(note);return note;
          }
          function sequence(moveFocus) {
            var ready=solved===3;
            room.screen('sound-order','Tell it back',ready?'First, next, last':RETELL_CUES[solved],
              ready?'Use the pictures to tell the story in your own words.':solved===0?'First, tap the picture that starts the story.':'Look at the pictures and remember what happened.');
            var prompt=body.querySelector('.st-practice-instruction'), heading=body.querySelector('h3');
            var tools=row(body,'st-question-controls');
            questionButton(tools,'hear-order','Hear task',function () {return ready||!solved?[prompt]:[heading,prompt];});
            var cards=row(body,'st-sequence-grid'), feedback=statusFor(body), next;
            var seqFollow=row(body,'st-question-controls');
            var hearSeqFb=questionButton(seqFollow,'hear-sequence-feedback','Hear feedback',function () {
              return feedback.textContent.trim() ? [feedback] : [];
            },null,null,'moments');
            if (hearSeqFb) hearSeqFb.hidden=true;
            cards.setAttribute('aria-label','Story pictures');cards.setAttribute('role','group');
            var placed=Array.from({length:solved},function (_,j) { return j; });
            placed.concat(order.filter(function (page) { return page>=solved; })).forEach(function (page,pos) {
              var part=pages[page],done=page<solved, card=row(cards,'st-sequence-card'),pick;
              card.setAttribute('data-st-picked',done?'1':'0');
              if (done) {
                card.appendChild(scene(page,'order',moveFocus&&page===solved-1));
                card.appendChild(htmlEl(doc,'strong','st-order-number',['First','Next','Last'][page]));
              } else {
                pick=practiceButton(card,'choose-picture','',function (button) {
                  stopKokoroVoice(win);
                  if (page===solved) { solved++;attempt=0;sequence(true);return; }
                  attempt++;
                  button.setAttribute('data-st-retry','1');
                  feedback.textContent=attempt===1?'That happens later. Listen to another picture and try again.':
                    'Find the picture where you hear “'+storyChallenge(pages[solved].pair).to+'”.';
                  if (hearSeqFb) hearSeqFb.hidden=false;
                  if (attempt>1) cards.querySelector('[data-st-part="'+solved+'"]').classList.add('st-point-here');
                },'st-retell-pick');
                pick.setAttribute('data-st-part',page);
                pick.appendChild(scene(page,'choice',false));
                pick.appendChild(htmlEl(doc,'span','st-pick-label','Picture '+String.fromCharCode(65+pos)));
                if (!next) next=pick;
              }
              var excerpt=changeSentence(part);
              var line=htmlEl(doc,'span','st-order-quote',excerpt), player=row(card,'st-order-audio');
              var hear=speaker(player,'Listen',[line],feedback);
              if (hear) {
                hear.setAttribute('aria-label','Listen to '+(done?['the beginning','the middle','the ending'][page]:'picture '+String.fromCharCode(65+pos)));
                if (!done) {
                  line.hidden=true;
                  hear.addEventListener('click',function () {line.hidden=false;});
                }
              }
              card.appendChild(line);
            });
            var nav=footer();
            if (ready) {
              practiceButton(nav,'repeat-sequence','Mix them up',start);
              next=practiceButton(nav,'find-clue','Find the story clue',findClue,primary);
            } else {
              practiceButton(nav,'model-sequence','Show the order',function () {solved=3;sequence(false);});
            }
            if (moveFocus && next) {
              next.focus();
              announce(ready?RETELL_CUES[3]:['','First picture in place. ','Two pictures in place. '][solved]+RETELL_CUES[solved]);
            }
          }
          function findClue() {
            room.screen('sound-evidence','Find the story clue',story.ask,'Which sentence gives the best clue?');
            var tools=row(body,'st-question-controls');
            questionButton(tools,'hear-clue-task','Hear question',function () {
              return [body.querySelector('h3'),body.querySelector('.st-practice-instruction')];
            });
            var list=row(body,'st-clue-list'),feedback=statusFor(body),lines=[],found=false,misses=0;
            var follow=row(body,'st-question-controls'),nav=footer();
            var hearHint=questionButton(follow,'hear-evidence','Hear feedback',function () {return [feedback];});
            if (hearHint) hearHint.hidden=true;
            practiceButton(nav,'review-pictures','See the pictures',function () { sequence(false); });
            var compare=practiceButton(nav,'compare-endings','Compare endings',compareEndings,primary);
            compare.hidden=true;
            var read=speaker(tools,'Hear the sentences',lines,feedback,'read-evidence');
            shuffle([0,1,2],random).forEach(function (page,j) {
              var pick=practiceButton(list,'choose-clue','',function (button) {
                if (found) return;
                stopKokoroVoice(win);
                if (hearHint) hearHint.hidden=false;
                if (page!==evidence.answer) {
                  misses++;
                  button.setAttribute('data-st-retry','1');
                  feedback.textContent=misses===1?story.clue:'Read each sentence again. Which one helps answer the question?';
                  if (misses>=2) {
                    list.querySelector('[data-st-clue="'+evidence.answer+'"]').classList.add('st-point-here');
                    if (misses>2) feedback.textContent=story.why;
                  }
                  return;
                }
                found=true;
                button.classList.remove('st-point-here');
                button.setAttribute('data-st-correct','1');
                Array.from(list.children).forEach(function (c) {c.setAttribute('aria-disabled','true');});
                feedback.textContent=story.why;
                // Read the line in context. Some clues depend on the previous
                // sentence to explain a pronoun such as “it” or “them”.
                var part=pages[page], proof=htmlEl(doc,'div','st-evidence-page');
                var pictures=row(proof,'st-clue-pictures'),frame=row(pictures,'st-retell-frame');
                var before=part.start.indexOf(evidence.lines[page])>=0;
                function showPicture() {
                  frame.textContent='';
                  frame.classList.toggle('st-draw-live',!before);
                  frame.appendChild(buildSoundScene(doc,id,page,index,!before,'proof'+page));
                }
                showPicture();
                practiceButton(pictures,'change-evidence-picture',before?'See after':'See before',function (toggle) {
                  before=!before;showPicture();toggle.textContent=before?'See after':'See before';
                });
                var words=row(proof,'st-evidence-text'),paragraph=[];
                sentencesIn(part.start+' '+part.end).forEach(function (s) {
                  var node=htmlEl(doc,s===evidence.lines[page]?'mark':'span','',s);
                  words.appendChild(node);words.appendChild(doc.createTextNode(' '));paragraph.push(node);
                });
                var play=row(words,'st-order-audio');
                speaker(play,'Hear the page',paragraph,statusFor(words),'read-context');
                body.insertBefore(proof,nav);
                compare.hidden=false;
                if (read) read.hidden=true;
                var correct=button.getBoundingClientRect(), bounds=room.dialog.getBoundingClientRect();
                if (correct.top>bounds.top+160) room.dialog.scrollTop+=correct.top-bounds.top-125;
                announce(story.why);
              },'st-clue-sentence');
              pick.setAttribute('data-st-clue',page);
              pick.appendChild(htmlEl(doc,'span','st-choice-letter',String.fromCharCode(65+j)));
              var line=htmlEl(doc,'span','st-choice-quote',evidence.lines[page]);
              pick.appendChild(line);lines.push(line);
            });
          }
          function compareEndings() {
            room.screen('sound-compare','Two endings',story.choice,'Tell what stayed the same and what changed.');
            questionButton(row(body,'st-question-controls'),'hear-compare','Hear task',function () {
              return [body.querySelector('h3'),body.querySelector('.st-practice-instruction')];
            });
            var endings=row(body,'st-endings-side');
            [index,1-index].forEach(function (end,k) {
              var panel=row(endings,'st-reread-card'),part=story.endings[end];
              panel.appendChild(htmlEl(doc,'strong','st-retell-change',k?'Other ending':'Your ending'));
              panel.appendChild(buildSoundScene(doc,id,2,end,true,'compare'+end));
              var text=htmlEl(doc,'p','st-ending-text',part.start+' '+part.end);panel.appendChild(text);
              var play=row(panel,'st-order-audio');
              speaker(play,k?'Hear other ending':'Hear your ending',[text],statusFor(panel),'read-ending');
            });
            var reflect=htmlEl(doc,'p','st-practice-instruction','Which ending would you choose now? Use a detail from the story to explain why.');
            body.appendChild(reflect);
            questionButton(row(body,'st-question-controls'),'hear-choose-now','Hear prompt',function () { return [reflect]; },null,null,'moments');
            var nav=footer();
            practiceButton(nav,'repeat-sequence','Mix the pictures again',start);
          }
          start();
        });
      }

      function getPage(n) { return n<2?story.pages[n]:story.endings[branch]; }
      function library() { openSoundBooks(opener,id); }
      function readRetellPrompt() {
        var rBtn = questionButton(row(body,'st-question-controls'),'hear-retell','Hear the prompt',function () {
          return [body.querySelector('.st-practice-instruction')];
        });
        if (rBtn) rBtn.setAttribute('aria-keyshortcuts', 'H');
      }
      function linkToLibrary(nav) { practiceButton(nav,'sound-shelf','Sound stories',library); }
      function listenPair(button,pair,rows,mode,note) {
        room.silence();
        hearSwap(button,pair,rows,mode,function () { note.textContent='Read the two words out loud. Point to the change.'; });
      }
      function bookPage(n,play) {
        stopSoundStarsTimer();
        var curStep = n === 0 ? 0 : (n === 1 ? 1 : 3);
        if (n >= 1) markSoundStepDone(0);
        if (n >= 2) { markSoundStepDone(1); markSoundStepDone(2); }
        var part=getPage(n), rec=records[n], pair=storyChallenge(part.pair);
        if (rec) markSoundStepDone(curStep);
        room.screen(rec?'sound-result':'sound-page',label(n),rec?'Read the new word':part.need,'');
        appendSoundStepper(curStep);
        var spread=row(body,'st-sound-spread'), visual=row(spread,'st-sound-picture');
        var scene=row(visual,'st-draw-live');
        var line=htmlEl(doc,'p','st-draw-line');
        visual.appendChild(line);
        var controls=row(visual,'st-swap-tools');
        var panel=row(spread,'st-swap-panel'), note=htmlEl(doc,'p','st-swap-status');
        note.setAttribute('role','status');
        var lineText, words, isAfter=!!rec;
        var nav=htmlEl(doc,'div','st-book-nav');
        var opening=n===0&&!rec;
        if (opening) {
          controls.classList.add('st-story-listen');
          var read=practiceButton(controls,'story-time','Story time',storyTime,primary);
          read.setAttribute('title','Listen to the story and choose an ending together');
          var playIcon=svgEl(doc,'svg',{width:12,height:14,viewBox:'0 0 12 14','aria-hidden':'true',focusable:'false'});
          playIcon.appendChild(svgEl(doc,'path',{d:'M1 1L11 7L1 13Z',fill:'currentColor'}));
          read.insertBefore(playIcon,read.firstChild);
        }
        fluentButton(controls,'hear-drawing',opening?'Hear page':'Read aloud','books',function () {
          return voiceRows(lineText,words);
        },note,room.silence);
        practiceButton(controls,'read-drawing','Word by word',function (btn) {
          room.silence();
          hearLines(note,btn,[lineText],[words],function () {});
        },audio);
        controls.appendChild(buildPrintSoundStoryButton(doc, {
          storyId: id,
          label: P9_STUDIO_COPY.soundPrint.buttonLabel,
          ariaLabel: P9_STUDIO_COPY.soundPrint.buttonAria,
          buildHtml: function (sid) { return buildPrintableSoundStoryHtml(sid, doc, { homeLang: currentConfig.homeLang }); },
          onDownload: function (fname, htmlStr) { triggerOfflineHtmlDownload(win, doc, fname, htmlStr); },
          announce: announce
        }));
        var soundUdl = null;
        var soundStopEffect = null;
        function draw(after,withEffect) {
          stopKokoroVoice(win);
          if (typeof soundStopEffect === 'function') { soundStopEffect(); soundStopEffect = null; }
          isAfter=after;
          scene.textContent='';
          scene.appendChild(buildSoundScene(doc,id,n,branch,after));
          lineText=after?part.end:part.start;
          words=printLine(line,lineText);
          if (soundUdl) soundUdl.refreshSentences(lineText);
          if (after&&withEffect&&udl.sound&&!udl.calm) {
            soundStopEffect = soundStoryMoment(win,pair.to,udl.reducedMotion||!!(motionQuery&&motionQuery.matches));
            room.onQuiet(function () {
              if (typeof soundStopEffect === 'function') { soundStopEffect(); soundStopEffect = null; }
            });
          }
        }
        draw(!!rec,play);
        soundUdl = attachStorybookUdlControls(doc, {
          mode: 'paragraph',
          dialogEl: room.dialog,
          paragraphEl: line,
          toolsContainer: controls,
          trayAnchor: controls,
          container: visual,
          sentences: [lineText],
          wireRovingArrowKeys: wireRovingArrowKeys,
          soundTiles: soundTiles,
          buildSoundBoxesEl: buildSoundBoxesEl,
          onPhonemeClick: playPhonemeTile,
          onBlendAll: playPhonemeWave,
          getWordSyllables: getWordSyllables,
          appendSyllableButtons: appendSyllableButtons,
          hasWordAudio: function (cleanWord) {
            var b = getVoiceBank(win);
            if (!b || (!b.words && !b.letters)) return true;
            return !!storyWordClip(b, cleanWord);
          },
          playWord: function (cleanWord, triggerBtn) {
            stopKokoroVoice(win);
            var bNow = getVoiceBank(win);
            var knownNow = (!bNow || (!bNow.words && !bNow.letters)) ? true : !!storyWordClip(bNow, cleanWord);
            withVoiceBank(function (bank) {
              var clip = storyWordClip(bank, cleanWord);
              if (!clip) return;
              var doneW = triggerBtn ? markPlaying(triggerBtn) : null;
              playRecordedAudioUri(win, clip, function () { if (doneW) doneW(); }, { rate: resolveAudioRate(udl) });
            }, [cleanWord]);
            return knownNow;
          },
          playPhrase: playGlossaryPhrase,
          announce: announce
        });
        room.onLeave(function () {
          stopSoundStarsTimer();
          if (typeof soundStopEffect === 'function') { soundStopEffect(); soundStopEffect = null; }
          if (soundUdl) soundUdl.cleanup();
        });
        if (!rec) {
          questionButton(controls,'hear-question','Hear question',function () { return [body.querySelector('h3')]; },room.silence);
          runSwap(panel,pair,{taskAudio:true,quiet:room.silence,complete:function (outcome) {
            records[n]=outcome;
            bookPage(n,true);
          }});
          if (opening) practiceButton(controls,'lesson-model','Try an example',function () {exampleSwap(opener,id,true);});
          note.classList.add('st-recording-notice');
        } else {
          var action=pair.operation==='add'?'Added':pair.operation==='remove'?'Removed':'Changed';
          var tag=htmlEl(doc,'p','st-draw-tag',rec.model?'Worked example':action+' the '+pair.position+' sound');
          panel.appendChild(tag);
          var rows=paintSwap(row(panel,'st-swap-pair st-done-swap st-tap-model'),pair,true);
          playableTiles(rows,pair,room.silence);
          note.textContent=swapHint(pair);
          var soundBar=row(panel,'st-swap-tools');
          practiceButton(soundBar,'hear-pair','Hear both words',function (btn) { listenPair(btn,pair,rows,'words',note); },primary);
          practiceButton(soundBar,'hear-slow','Sound by sound',function (btn) { listenPair(btn,pair,rows,'slow',note); });
          var toggle=practiceButton(controls,'undo-drawing','See before',function (btn) {
            draw(!isAfter,!isAfter);
            btn.textContent=isAfter?'See before':'See after';
            btn.setAttribute('aria-pressed',String(!isAfter));
            announce(lineText);
          },audio);
          toggle.setAttribute('aria-pressed','false');
          practiceButton(controls,'draw-again','Replay',function () {
            draw(true,true);toggle.textContent='See before';toggle.setAttribute('aria-pressed','false');
          },audio);
          var stop=htmlEl(doc,'p','st-draw-prompt',n===0?'Read it again. What problem did you solve?':
            n===1?'Explain why the new object helped.':'Tell someone how your story ended.');
          panel.appendChild(stop);
          questionButton(row(panel,'st-question-controls'),'hear-draw-prompt','Hear prompt',function () { return [stop]; },room.silence,null,'moments');
          practiceButton(nav,'sound-next',n===0?'Next page':n===1?'Choose an ending':'Read my story',function () {
            markSoundStepDone(curStep);
            if (n===0) bookPage(1,false);
            else if (n===1) choice();
            else finishedStory();
          },primary);
        }
        panel.appendChild(note);
        if (rec) appendSoundSmoothStars();
        if (n!==0) {
          var prev=practiceButton(nav,'sound-back',n===2?'Choose an ending':'Previous page',function () {
            if (n===2) choice(); else bookPage(n-1,false);
          });
          nav.insertBefore(prev,nav.firstChild);
        } else {
          linkToLibrary(nav);
          nav.insertBefore(nav.lastChild,nav.firstChild);
        }
        body.appendChild(nav);
      }
      function choice(listening) {
        stopSoundStarsTimer();
        if (!listening) { markSoundStepDone(0); markSoundStepDone(1); }
        room.screen('sound-choice',listening?'Story time · Choose an ending':'Choose an ending',story.choice,'Both endings work. What do you think will happen next?');
        if (!listening) appendSoundStepper(2);
        var endBtn = questionButton(row(body,'st-question-controls'),'hear-endings','Hear question and choices',function () {
          return [body.querySelector('h3')].concat(Array.from(list.querySelectorAll('strong')));
        });
        if (endBtn) endBtn.setAttribute('aria-keyshortcuts', 'H');
        var list=row(body,'st-ending-cards');
        story.endings.forEach(function (part,i) {
          var card=practiceButton(list,'choose-ending','',function () {
            if (listening) { listening(i);return; }
            if (branch!==i) {
              records.length=2;
              branch=i;
            }
            bookPage(2,false);
          },'st-ending-card');
          card.setAttribute('data-st-ending',i);
          var picture=buildSoundScene(doc,id,2,i,true);
          picture.setAttribute('aria-hidden','true');
          card.appendChild(picture);
          card.appendChild(htmlEl(doc,'strong','',part.label+' →'));
        });
        var nav=row(body,'st-book-nav');
        if (listening) {
          practiceButton(nav,'listen-over','Start over',storyTime);
          practiceButton(nav,'try-pencil','Sound changes',function () { bookPage(0,false); });
        } else practiceButton(nav,'sound-back','Previous page',function () { bookPage(1,false); });
        linkToLibrary(nav);
      }
      function finishedStory() {
        stopSoundStarsTimer();
        markSoundStepDone(0); markSoundStepDone(1); markSoundStepDone(2); markSoundStepDone(3);
        room.screen('sound-read','Your ending',story.title,'Read your story again. Pick a picture to revisit that part.');
        room.onLeave(function () { stopSoundStarsTimer(); });
        appendSoundStepper(4);
        var spread=row(body,'st-sound-reread'), text=[], spans=[], cards=[];
        [0,1,2].forEach(function (i) {
          var p=getPage(i), card=practiceButton(spread,'revisit-page','',function () { bookPage(i,false); },'st-reread-card');
          cards.push(card);
          var art=buildSoundScene(doc,id,i,branch,true);
          art.setAttribute('aria-hidden','true'); card.appendChild(art);
          var full=p.start+' '+p.end, line=htmlEl(doc,'span','st-reread-text');
          text.push(full);
          spans.push(printLine(line,full));
          card.appendChild(line);
        });
        var note=htmlEl(doc,'p','st-recording-notice');
        note.setAttribute('role','status');
        var buttons=row(body,'st-swap-tools st-reread-tools');
        body.insertBefore(buttons,spread);
        var rereadBtn = practiceButton(buttons,'reread','Word by word',function (btn) {
          hearLines(note,btn,text,spans,function (k) {
            cards.forEach(function (c,i) { c.classList.toggle('st-now-reading',k===i); });
            if (k<0) return;
            var panel=room.dialog, bounds=panel.getBoundingClientRect(), current=cards[k].getBoundingClientRect();
            var top=bounds.top+buttons.offsetHeight+14;
            if (current.top<top || current.bottom>bounds.bottom-12) panel.scrollTop+=current.top-top;
          });
        },audio);
        rereadBtn.setAttribute('aria-keyshortcuts', 'R');
        rereadBtn.title = 'Shortcut: R';
        function readTogether(continuous) {
          oneLineReader(room,storyParts([0,1,2],branch),0,finishedStory,continuous);
        }
        practiceButton(buttons,'story-aloud','Read my story',function () { readTogether(true); },'st-btn st-btn-primary');
        practiceButton(buttons,'one-line','One sentence at a time',function () { readTogether(false); });
        retellLink(buttons,branch,finishedStory);
        practiceButton(buttons,'new-ending','Try the other ending',function () {
          branch=1-branch;records.length=2;bookPage(2,false);
        });
        body.appendChild(note);
        appendSoundSmoothStars();
        var question=htmlEl(doc,'h4','st-swap-question',story.ask);
        body.appendChild(question);
        var speak=row(body,'st-question-controls');
        var choices=row(body,'st-reason-options'), why=htmlEl(doc,'p','st-swap-status');
        why.setAttribute('role','status'); body.appendChild(why);
        var hearQ=questionButton(speak,'hear-question',function () {
          return choices.hidden?'Hear question':'Hear question and choices';
        },function () {
          return choices.hidden?[question]:[question].concat(Array.from(choices.children));
        });
        if (hearQ) hearQ.setAttribute('aria-keyshortcuts', 'H');
        function hearFeedback() {
          if (!speak.querySelector('[data-st-practice="hear-feedback"]')) {
            questionButton(speak,'hear-feedback','Hear feedback',function () { return [why]; });
          }
        }
        var order=shuffle([0,1,2],mulberry32(hashSeed('why-'+id+run.seed)));
        var nav=row(body,'st-book-nav');
        linkToLibrary(nav);
        var check=practiceButton(nav,'sound-transfer','Try a new pair',function () { transferPage(); },primary);
        function explain(move) {
          choices.hidden=true;
          if (hearQ && !hearQ.classList.contains('st-audio-playing')) hearQ.textContent='Hear question';
          why.textContent=story.why;
          hearFeedback();
          check.hidden=false;
          if (move) check.focus();
        }
        check.hidden=true;
        order.forEach(function (answer) {
          practiceButton(choices,'reason',story.answers[answer],function (btn) {
            stopKokoroVoice(win);
            if (answer===0) { questionDone=true;explain(true);return; }
            attempts++;
            btn.setAttribute('data-st-retry','1');
            why.textContent=attempts===1?story.clue:story.why+' Try again.';
            hearFeedback();
          });
        });
        if (questionDone) explain(false);
      }
      function transferPage() {
        if (transfer) { recap();return; }
        room.screen('sound-transfer','Try a new pair','One more change','Try this pair on your own. You can always ask for help.');
        var pair=storyChallenge(story.transfer);
        runSwap(row(body,'st-swap-panel st-transfer-panel'),pair,{taskAudio:true,complete:function (outcome) {
          transfer=outcome;recap();
        }});
        var nav=row(body,'st-book-nav');
        practiceButton(nav,'reread-story','Back to my story',finishedStory);
      }
      function recap() {
        ensureDefaultRecords();
        if (!transfer && story.transfer) {
          transfer = { pair: storyChallenge(story.transfer), errors: 0, model: false, supported: false, visual: false, slow: false };
        }
        if (!soundLogged) {
          soundLogged = true;
          markStoryCompleted('sound:' + id);
          appendProgressEntry(cottage, { kind: 'sound', id: id });
          saveProfile();
        }
        room.screen('sound-recap','Tell your story','What changed?',story.retell);
        readRetellPrompt();
        var order=row(body,'st-sound-reread');
        records.forEach(function (result,i) {
          var card=row(order,'st-reread-card');
          card.appendChild(buildSoundScene(doc,id,i,branch,true));
          var words=row(card,'st-retell-change');
          words.textContent=result.pair.from+' → '+result.pair.to;
          card.appendChild(htmlEl(doc,'span','st-draw-tag',(result.pair.operation?result.pair.operation+' the ':'')+result.pair.position+' sound'));
        });
        var practice=row(body,'st-transfer-done'), group=row(practice,'st-swap-tools');
        var pair=transfer.pair, rows=paintSwap(row(group,'st-swap-pair'),pair,true);
        var message=htmlEl(doc,'p','st-recording-notice');
        message.setAttribute('role','status');
        practiceButton(group,'hear-transfer','Hear the change',function (btn) { listenPair(btn,pair,rows,'model',message); },audio);
        var line=row(practice,'st-draw-line'), spans=printLine(line,story.read);
        fluentButton(group,'hear-fluent-apply','Hear the sentence','books',function () {
          return [{text:story.read,words:spans}];
        },message);
        practiceButton(group,'hear-apply','Word by word',function (btn) {
          hearLines(message,btn,[story.read],[spans],function () {});
        },audio);
        practice.appendChild(message);
        var fold=htmlEl(doc,'details','st-sound-notes');
        fold.appendChild(htmlEl(doc,'summary','','Practice notes for a grown-up'));
        var list=htmlEl(doc,'ul','');
        function report(record,other) {
          var pair=record.pair;
          var how=record.model?'Followed a model':record.errors?'After a retry':record.visual?'With the words shown':'First try';
          if (record.slow) how+=' · listened sound by sound';
          var item=htmlEl(doc,'li','');
          item.appendChild(htmlEl(doc,'strong','',(other?'New pair · ':'')+pair.from+' → '+pair.to+' · '+(pair.operation?pair.operation+' the ':'')+pair.position+' sound. '));
          item.appendChild(doc.createTextNode(how+'.'));
          list.appendChild(item);
        }
        records.forEach(function (record) { report(record,false); });
        report(transfer,true);
        list.appendChild(htmlEl(doc,'li','','Story question. '+(attempts?'Answered after a clue.':'Answered on the first try.')));
        fold.appendChild(list);
        fold.appendChild(htmlEl(doc,'p','',story.lesson+' Ask the reader to explain why the new word fits the picture. These notes stay on this screen.'));
        body.appendChild(fold);
        var nav=row(body,'st-book-nav');linkToLibrary(nav);
        practiceButton(nav,'reread-story','Read my story',finishedStory);
        retellLink(nav,branch,recap);
        nav.appendChild(buildPrintSoundStoryButton(doc, {
          storyId: id,
          className: 'st-btn st-print-sound-btn',
          label: P9_STUDIO_COPY.soundPrint.buttonLabel,
          ariaLabel: P9_STUDIO_COPY.soundPrint.buttonAria,
          buildHtml: function (sid) { return buildPrintableSoundStoryHtml(sid, doc, { homeLang: currentConfig.homeLang }); },
          onDownload: function (fname, htmlStr) { triggerOfflineHtmlDownload(win, doc, fname, htmlStr); },
          announce: announce
        }));
        var availSounds = soundStorySelection();
        if (availSounds.length > 1) {
          var sIdx = availSounds.indexOf(id), nextSoundId = '';
          for (var si = 1; si <= availSounds.length; si++) {
            var cand = availSounds[(sIdx + si) % availSounds.length];
            if (cand !== id && !isStoryCompleted('sound:' + cand)) { nextSoundId = cand; break; }
          }
          if (nextSoundId) {
            practiceButton(nav, 'next-sound-story', 'Next sound story', function () { openSoundStory(opener, nextSoundId); });
          }
        }
        practiceButton(nav,'finish-sound','Back to the cottage',room.close,primary);
      }
      bookPage(0,false);
    }

    function learningMemory(entry) {
      var found = entry.sessionId && cottage.progressEntries.find(function (p) {
        return p.session && p.session.sessionId === entry.sessionId;
      });
      if (!found) return '';
      var session = found.session, meta = session.trailMeta;
      var actions = [];
      var challenge = session.items.find(function (t) { return !t.practice && !t.firstTry; });
      if (challenge && challenge.correct) {
        var answer = String(challenge.target).replace(/^(?:dg|team)-/, '');
        actions.push('I tried “' + String(challenge.responses[0]).replace(/^(?:dg|team)-/, '') + '” and changed it to “' + answer + '”.');
      }
      var used = [];
      [['contrast', 'compared sounds'], ['model', 'tried a model'], ['hint', 'used a hint'], ['tiles', 'built with tiles'], ['audio', 'listened again']].forEach(function (pair) {
        if (session.items.some(function (t) { return t.supports.split(';').indexOf(pair[0] + ':1') >= 0; })) used.push(pair[1]);
      });
      if (used.length) actions.push('I ' + used.slice(0, 3).join(' and ') + '.');
      if (meta.reviewCount) actions.push('I revisited ' + meta.reviewCount + (meta.reviewCount === 1 ? ' challenge.' : ' challenges.'));
      if (!actions.length && meta.independentCount) actions.push('I finished ' + meta.independentCount + ' challenges on my own.');
      return actions.join(' ');
    }
    function savedStory(vid, episode, day) {
      var person = cottage.neighbors && cottage.neighbors[vid];
      if (!person) return null;
      return person.stories.find(function (m) { return (!episode || m.episode === episode) && (!day || m.day === day); }) || null;
    }
    function pageName(m) {
      return m.visitorId === 'mina' ? ['My rescue', 'My buoy mission', 'My lantern parade'][m.episode - 1] : 'My story with ' + m.visitorId.charAt(0).toUpperCase() + m.visitorId.slice(1);
    }
    function takeHelm(host, m) {
      var script = HELM_STEPS[m.episode - 1];
      var signal = m.branchId === 'gold-pennant' ? 0 : 1;
      var alternate = false;
      function draw(step, focus) {
        stopKokoroVoice(win);
        host.textContent = '';
        var flag = signal === 0;
        var branch = flag ? 'gold-pennant' : 'brass-whistle';
        var title = htmlEl(doc, 'h4', '', alternate ? 'What if we changed the signal?' : 'From the wheelhouse');
        host.appendChild(title);
        if (alternate) host.appendChild(htmlEl(doc, 'p', 'st-copy', 'Try the other signal here. Your own story stays the same.'));
        var picture = step < 2 ? harborWheelhouse(doc, m.episode, flag) :
          harborPicture(step === 2 ? 'answer' : 'home', branch, m.episode, step === 2 ? .68 : 1);
        host.appendChild(picture);
        var line = [script[0], HELM_REPLY, script[1], script[4]][step];
        var prompt = htmlEl(doc, 'p', 'st-story-line', line);
        prompt.tabIndex = -1;
        host.appendChild(prompt);
        var row = htmlEl(doc, 'div', 'st-btn-row st-helm-choices');
        var note = htmlEl(doc, 'p', 'st-copy');
        note.setAttribute('role', 'status');
        if (step < 3) {
          var messages = step < 2 ? [HELM_SIGNALS[0][step], HELM_SIGNALS[1][step]] : script.slice(2,4);
          var target = step === 2 ? 0 : signal;
          var order = (m.episode + step + signal) % 2 ? [0, 1] : [1, 0];
          host.appendChild(row);
          order.forEach(function (idx) {
            var button = practiceButton(row, 'helm-choice', messages[idx], function () {
              if (idx !== target) {
                note.textContent = [HELM_SIGNALS[signal][2], HELM_HINT, HELM_NEXT][step];
                return;
              }
              if (step === 1 && !flag) maybeChime('reply');
              draw(step + 1, true);
            });
            button.setAttribute('data-st-helm-step', String(step));
          });
          speakStoryButton(host, 'Hear this part', line + ' ' + order.map(function (idx) { return messages[idx]; }).join(' '));
          if (step === 0 && !flag) practiceButton(host, 'helm-hear', 'Play the whistle', function () {
            stopKokoroVoice(win);
            playChime(win, 'signal');
            note.textContent = HELM_SIGNALS[1][0];
          });
          host.appendChild(note);
        } else {
          speakStoryButton(host, 'Hear why', line);
          practiceButton(host, 'helm-other', alternate ? 'Try my signal again' : 'Try the other signal', function () {
            alternate = !alternate; signal = 1 - signal; draw(0, true);
          });
        }
        if (focus) prompt.focus();
      }
      draw(0, true);
    }
    function takeVillageRole(host, m, chapter, savedSlot) {
      var index = savedSlot, step = 0, plan = resolveStoryPlan(m.visitorId,m.episode);
      function draw() {
        stopKokoroVoice(win);
        host.textContent = '';
        var branch = plan.options[index], other = index !== savedSlot;
        host.appendChild(htmlEl(doc, 'h4', '', chapter.view));
        host.appendChild(htmlEl(doc, 'p', 'st-copy', (other ? 'Try a different ending · ' : 'Your choice · ') + branch.label));
        host.appendChild(villagePicture(plan,step < 3 ? 'perspective' : 'home',branch.id,1));
        var item = [chapter.evidence,chapter.next,chapter.apply][step];
        var line = item ? item[0] : chapter.apply[3];
        var question = htmlEl(doc, 'p', 'st-story-line', line);
        question.tabIndex = -1;
        host.appendChild(question);
        var row = htmlEl(doc, 'div', 'st-btn-row st-helm-choices');
        var status = htmlEl(doc, 'p', 'st-copy');
        status.setAttribute('role','status');
        host.appendChild(row);
        if (item) {
          var target = step === 2 ? 0 : index;
          var order = (step + index + m.episode) % 2 ? [1,0] : [0,1];
          order.forEach(function (n) {
            var option = practiceButton(row,'role-choice',item[n + 1],function () {
              if (n !== target) {
                status.textContent = [chapter.clue[index],branch.effect,chapter.apply[3]][step];
                return;
              }
              step++; draw();
            });
            option.setAttribute('data-st-role-step',String(step));
          });
          host.appendChild(status);
          speakStoryButton(host,'Hear this part',chapter.view + ' ' + line + ' ' + order.map(function (n) { return item[n + 1]; }).join(' '));
          if (!step) playVillageCueButton(host,plan,index);
        } else {
          host.appendChild(htmlEl(doc,'p','st-copy',branch.effect));
          speakStoryButton(host,'Hear this part',line + ' ' + branch.effect);
          practiceButton(row,'role-other',other ? 'Return to my choice' : 'Try the other choice',function () { index = 1 - index; step = 0; draw(); });
          practiceButton(row,'role-replay','Play again',function () { step = 0; draw(); });
          status.textContent = 'Practice only. Your saved story stays the same.';
          host.appendChild(status);
        }
        question.focus();
      }
      draw();
    }
    function appendCoreWordRetellStrip(host) {
      var coreWords = [
        { id: 'first', label: 'First', starter: 'First, at the start of the story...' },
        { id: 'changed', label: 'Changed', starter: 'Then something changed when...' },
        { id: 'because', label: 'Because', starter: 'That happened because...' },
        { id: 'helped', label: 'Helped', starter: 'In the end, this helped...' }
      ];
      function buildCoreWordSvg(chipId) {
        var icon = svgEl(doc, 'svg', { width: 20, height: 20, viewBox: '0 0 24 24', 'aria-hidden': 'true', focusable: 'false' });
        if (chipId === 'first') {
          icon.appendChild(svgEl(doc, 'circle', { cx: 12, cy: 12, r: 9, fill: 'none', stroke: 'currentColor', 'stroke-width': 2 }));
          icon.appendChild(svgEl(doc, 'path', { d: 'M10 8.5L16 12L10 15.5Z', fill: 'currentColor' }));
        } else if (chipId === 'changed') {
          icon.appendChild(svgEl(doc, 'path', { d: 'M4 9h13l-3-3M20 15H7l3 3', fill: 'none', stroke: 'currentColor', 'stroke-width': 2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }));
        } else if (chipId === 'because') {
          icon.appendChild(svgEl(doc, 'path', { d: 'M9 17h6M10 20h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1.1 2.1h4.8c.1-.9.5-1.6 1.1-2.1A6 6 0 0 0 12 3z', fill: 'none', stroke: 'currentColor', 'stroke-width': 2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }));
        } else {
          icon.appendChild(svgEl(doc, 'path', { d: 'M12 3.5l2.5 5.1 5.6.8-4 3.9.9 5.6L12 16.2 7 18.9l.9-5.6-4-3.9 5.6-.8z', fill: 'none', stroke: 'currentColor', 'stroke-width': 2, 'stroke-linejoin': 'round' }));
        }
        return icon;
      }
      var strip = htmlEl(doc, 'div', 'st-aac-retell');
      strip.setAttribute('data-st-aac-retell', '1');
      strip.setAttribute('role', 'group');
      strip.setAttribute('aria-label', 'Core-word retell starters');
      var frameEl = htmlEl(doc, 'p', 'st-copy st-aac-frame', 'Tap a core word to start your retell.');
      frameEl.setAttribute('data-st-aac-frame', '1');
      frameEl.setAttribute('role', 'status');
      frameEl.setAttribute('aria-live', 'polite');
      var chipBtns = [];
      coreWords.forEach(function (cw) {
        var btn = htmlEl(doc, 'button', 'st-aac-chip');
        btn.type = 'button';
        btn.setAttribute('data-st-aac-chip', cw.id);
        btn.setAttribute('aria-pressed', 'false');
        btn.appendChild(buildCoreWordSvg(cw.id));
        btn.appendChild(htmlEl(doc, 'span', '', cw.label));
        btn.addEventListener('click', function () {
          chipBtns.forEach(function (b) { b.setAttribute('aria-pressed', String(b === btn)); });
          frameEl.textContent = cw.starter;
          announce(cw.starter);
          stopKokoroVoice(win);
          speakWithHeartFast(cw.starter, null, null, btn);
        });
        chipBtns.push(btn);
        strip.appendChild(btn);
      });
      wireRovingArrowKeys(strip, '.st-aac-chip');
      host.appendChild(strip);
      host.appendChild(frameEl);
      return { strip: strip, frame: frameEl };
    }
    function personalPage(room, m, back) {
      var body = room.body, harbor = m.visitorId === 'mina', plan = resolveStoryPlan(m.visitorId, m.episode);
      var chapter = !m.custom && villageChapter(plan), slot = villageSlot(plan,{ id:m.branchId });
      function memoryPicture(n) {
        var signal = m.custom || n === 0 ? '' : m.branchId;
        return harbor ? harborPicture(['fog','answer','home'][n],signal,m.episode,[0,.6,1][n]) :
          villagePicture(plan,['opening','reply','home'][n],signal,[0,.6,1][n],m.custom);
      }
      room.screen('my-story', 'My bookshelf · Day ' + m.day, pageName(m), m.title);
      var lines = [m.setup || plan.setup, m.effect, m.finale || plan.finale];
      var titles = ['First', 'My choice', 'At the end'];
      var art = htmlEl(doc, 'div', 'st-own-art');
      var card = htmlEl(doc, 'div', 'st-own-story');
      card.setAttribute('data-st-own-story', m.branchId);
      card.appendChild(art);
      var tabs = htmlEl(doc, 'div', 'st-memory-tabs');
      var paragraph = htmlEl(doc, 'p', 'st-story-line st-focus-line');
      paragraph.setAttribute('aria-live', 'polite');
      var active = 1;
      function turn(i) {
        stopKokoroVoice(win);
        active = i; art.textContent = '';
        art.appendChild(memoryPicture(i));
        renderTintedText(doc, paragraph, lines[i], !!udl.vowelTint);
        Array.prototype.forEach.call(tabs.children, function (button, n) { button.setAttribute('aria-pressed', String(i === n)); });
      }
      titles.forEach(function (title, i) {
        practiceButton(tabs, 'story-beat-' + i, title, function () { turn(i); });
      });
      wireRovingArrowKeys(tabs, 'button');
      card.appendChild(tabs); card.appendChild(paragraph);
      var action = htmlEl(doc, 'div', 'st-own-action', 'My choice · ' + m.label);
      card.appendChild(action);
      speakStoryButton(card, 'Hear this page', function () { return lines[active]; });
      body.appendChild(card);
      turn(1);
      var hasHelm = harbor && !m.custom && (m.branchId === 'gold-pennant' || m.branchId === 'brass-whistle');
      var retell = htmlEl(doc, 'div', 'st-retell-options');
      retell.appendChild(htmlEl(doc, 'h4', '', m.retell || plan.retell));
      speakStoryButton(retell, 'Hear the question', m.retell || plan.retell);
      retell.appendChild(htmlEl(doc, 'p', 'st-copy', 'Tell it your way. Your words stay here until you leave this page.'));
      appendCoreWordRetellStrip(retell);
      var row = htmlEl(doc, 'div', 'st-btn-row');
      var activity = htmlEl(doc, 'div', 'st-retell-activity');
      var draft = '';
      function mode(id) {
        Array.prototype.forEach.call(row.children, function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-st-practice') === id)); });
        activity.textContent = '';
        stopKokoroVoice(win);
        var frame = 'I chose ___ because ___. Then ___, so I knew ___.';
        if (id === 'retell-helm') takeHelm(activity, m);
        else if (id === 'retell-role') takeVillageRole(activity,m,chapter,slot);
        else if (id === 'retell-write') {
          var label = htmlEl(doc, 'label', 'st-code-label', 'Write a sentence or two');
          var input = htmlEl(doc, 'textarea', 'st-retell-text');
          input.rows = 4; input.maxLength = 360; input.value = draft; input.placeholder = frame; input.autocomplete = 'off';
          input.addEventListener('input', function () { draft = input.value; });
          label.appendChild(input); activity.appendChild(label); input.focus();
        } else if (id === 'retell-partner') {
          activity.appendChild(htmlEl(doc, 'p', 'st-copy', 'Take turns. One person tells the story. The other points to the clue in the picture. No microphone is needed.'));
          activity.appendChild(htmlEl(doc, 'p', 'st-story-line', frame));
        } else {
          activity.appendChild(htmlEl(doc, 'p', 'st-copy', 'Choose the three pictures in story order.'));
          var order = htmlEl(doc, 'div', 'st-retell-pictures'), next = 0;
          var status = htmlEl(doc, 'p', 'st-story-line'); status.setAttribute('role', 'status');
          [2, 0, 1].forEach(function (n) {
            var btn = htmlEl(doc, 'button', 'st-btn');
            btn.type = 'button'; btn.setAttribute('data-st-order-picture', String(n));
            var frame = memoryPicture(n);
            btn.setAttribute('aria-label', frame.getAttribute('aria-label') || lines[n]);
            btn.appendChild(frame);
            btn.addEventListener('click', function () {
              if (n !== next) { status.textContent = next ? 'Find the picture that shows your choice.' : 'Start where the problem began.'; return; }
              turn(n); btn.disabled = true; next++;
              btn.appendChild(doc.createTextNode(titles[n]));
              status.textContent = next === 3 ? 'You told the whole story. ' + lines[2] : lines[n];
            });
            order.appendChild(btn);
          });
          activity.appendChild(order); activity.appendChild(status);
        }
      }
      var modes = [['retell-picture', 'Use pictures'], ['retell-partner', 'Tell a partner'], ['retell-write', 'Write it']];
      if (hasHelm) modes.push(['retell-helm', 'Take the helm']);
      if (chapter && slot >= 0) modes.push(['retell-role',chapter.role]);
      modes.forEach(function (a) {
        practiceButton(row, a[0], a[1], function () { mode(a[0]); });
      });
      retell.appendChild(row); retell.appendChild(activity); body.appendChild(retell);

      // Picture-Tile Retell Zine composer (zero free-text / zero PII)
      var zineId = ('zine-' + cleanStr(m.visitorId, 16) + '-' + (Number(m.episode) || 1) + '-d' + (Number(m.day) || 1)).replace(/[^a-zA-Z0-9_-]/g, '');
      var existingZine = (Array.isArray(cottage.zines) ? cottage.zines : []).find(function (z) { return z && z.id === zineId; });
      var zineState = normalizeZineEntry(existingZine || {
        id: zineId,
        day: Number(m.day) || cottage.day || 1,
        title: pageName(m),
        panels: ZINE_STAGE_NAMES.map(function (stName, pi) { return { stage: stName, stamp: ZINE_DEFAULT_STAMPS[pi], words: [] }; })
      });
      var wordPool = [], wpSeen = Object.create(null);
      function pushZineWord(rawW) {
        var cw = cleanStr(rawW, 24);
        var wk = cw.toLowerCase();
        if (!cw || PROTO_BLOCK[wk] || wpSeen[wk] || wordPool.length >= 10) return;
        if (!/^[a-zA-Z0-9'+\-\u00d7\u00f7\u2212:/ ]{1,24}$/.test(cw)) return;
        wpSeen[wk] = true;
        wordPool.push(cw);
      }
      if (m.word) pushZineWord(m.word);
      collectMasteredWords(cottage).forEach(pushZineWord);
      (Array.isArray(run.words) ? run.words : []).forEach(pushZineWord);
      ['ship', 'brook', 'lantern', 'bridge', 'cottage', 'stars'].forEach(pushZineWord);

      var zineSec = htmlEl(doc, 'section', 'st-retell-zine');
      zineSec.setAttribute('data-st-retell-zine', '1');
      zineSec.setAttribute('aria-label', 'Picture-Tile Retell Zine');
      zineSec.appendChild(htmlEl(doc, 'h4', '', 'Picture-Tile Retell Zine'));
      zineSec.appendChild(htmlEl(doc, 'p', 'st-copy', 'Stamp a scene and tap up to 2 practiced words for First, Next, and Last.'));
      var zineGrid = htmlEl(doc, 'div', 'st-zine-grid');
      zineState.panels.forEach(function (panel, pIdx) {
        var pCard = htmlEl(doc, 'div', 'st-zine-panel');
        pCard.setAttribute('data-st-zine-panel', String(pIdx));
        pCard.setAttribute('data-st-zine-stage', panel.stage);
        var pHead = htmlEl(doc, 'strong', '', panel.stage);
        pCard.appendChild(pHead);
        var pSummary = htmlEl(doc, 'p', 'st-copy', '');
        pSummary.setAttribute('data-st-zine-summary', String(pIdx));
        pCard.appendChild(pSummary);
        var stampsWrap = htmlEl(doc, 'div', 'st-zine-stamps');
        stampsWrap.setAttribute('role', 'group');
        stampsWrap.setAttribute('aria-label', panel.stage + ' scene stamps');
        var stampBtns = [];
        function syncPanelUi() {
          var stInfo = ZINE_STAMP_BY_ID[panel.stamp] || ZINE_STAMPS[0];
          pSummary.textContent = stInfo.label + ' \u00b7 ' + (panel.words.length ? panel.words.join(', ') : 'Tap up to 2 words');
          stampBtns.forEach(function (sb) {
            sb.setAttribute('aria-pressed', String(sb.getAttribute('data-st-zine-stamp') === panel.stamp));
          });
          wordBtns.forEach(function (wb) {
            wb.setAttribute('aria-pressed', String(panel.words.indexOf(wb.getAttribute('data-st-zine-word')) >= 0));
          });
        }
        ZINE_STAMPS.forEach(function (st) {
          var sb = htmlEl(doc, 'button', 'st-zine-stamp-btn');
          sb.type = 'button';
          sb.setAttribute('data-st-zine-stamp', st.id);
          sb.setAttribute('aria-pressed', String(panel.stamp === st.id));
          sb.appendChild(buildZineStampSvg(doc, st.id));
          sb.appendChild(htmlEl(doc, 'span', '', st.label));
          sb.addEventListener('click', function () {
            panel.stamp = st.id;
            syncPanelUi();
            announce(panel.stage + ' scene: ' + st.label);
          });
          stampBtns.push(sb);
          stampsWrap.appendChild(sb);
        });
        wireRovingArrowKeys(stampsWrap, '.st-zine-stamp-btn');
        pCard.appendChild(stampsWrap);
        var wordsWrap = htmlEl(doc, 'div', 'st-zine-words');
        wordsWrap.setAttribute('role', 'group');
        wordsWrap.setAttribute('aria-label', panel.stage + ' practiced words');
        var wordBtns = [];
        wordPool.forEach(function (w) {
          var wb = htmlEl(doc, 'button', 'st-btn', w);
          wb.type = 'button';
          wb.setAttribute('data-st-zine-word', w);
          wb.setAttribute('aria-pressed', String(panel.words.indexOf(w) >= 0));
          wb.addEventListener('click', function () {
            var pos = panel.words.indexOf(w);
            if (pos >= 0) panel.words.splice(pos, 1);
            else {
              if (panel.words.length >= 2) panel.words.shift();
              panel.words.push(w);
            }
            syncPanelUi();
            announce(panel.stage + ' words: ' + (panel.words.length ? panel.words.join(', ') : 'none'));
          });
          wordBtns.push(wb);
          wordsWrap.appendChild(wb);
        });
        wireRovingArrowKeys(wordsWrap, 'button');
        pCard.appendChild(wordsWrap);
        syncPanelUi();
        zineGrid.appendChild(pCard);
      });
      zineSec.appendChild(zineGrid);
      var zineActions = htmlEl(doc, 'div', 'st-btn-row');
      var zineStatus = htmlEl(doc, 'p', 'st-practice-status', '');
      zineStatus.setAttribute('data-st-zine-status', '1');
      zineStatus.setAttribute('role', 'status');
      var saveZineBtn = htmlEl(doc, 'button', 'st-btn st-btn-primary', 'Save Zine to Album');
      saveZineBtn.type = 'button';
      saveZineBtn.setAttribute('data-st-save-zine', '1');
      saveZineBtn.addEventListener('click', function () {
        var snap = normalizeZineEntry(zineState);
        if (!snap) return;
        cottage.zines = [snap].concat((Array.isArray(cottage.zines) ? cottage.zines : []).filter(function (z) { return z && z.id !== snap.id; })).slice(0, MAX_ZINES);
        saveProfile();
        maybeChime('step');
        var msg = 'Saved zine to your album (' + cottage.zines.length + ' saved).';
        zineStatus.textContent = msg;
        announce(msg);
      });
      var printZineBtn = htmlEl(doc, 'button', 'st-btn', 'Print 1-Sheet Zine');
      printZineBtn.type = 'button';
      printZineBtn.setAttribute('data-st-print-zine', '1');
      printZineBtn.addEventListener('click', function () {
        var htmlStr = buildPrintableRetellZineHtml(zineState, doc);
        triggerOfflineHtmlDownload(win, doc, 'story-trail-retell-zine.html', htmlStr);
        var msg = 'Downloaded 1-sheet retell zine (.html).';
        zineStatus.textContent = msg;
        announce(msg);
      });
      zineActions.appendChild(saveZineBtn);
      zineActions.appendChild(printZineBtn);
      zineSec.appendChild(zineActions);
      zineSec.appendChild(zineStatus);
      body.appendChild(zineSec);

      practiceButton(body, 'back-to-story', 'Back to the book', back);
    }
    function openMyStory(opener, m) {
      var room = practiceRoom(opener, pageName(m));
      personalPage(room, m, function () {
        openStoryBook(opener, { visitor: { id: m.visitorId }, seed: run.seed + '-memory-' + m.visitorId }, true);
      });
    }
    function personalShelf(parent) {
      var stories = [];
      VILLAGE_VISITORS.forEach(function (v) {
        var n = cottage.neighbors[v.id];
        if (n) stories = stories.concat(n.stories);
      });
      if (!stories.length) return;
      var collection = htmlEl(doc, 'section', 'st-personal-shelf');
      collection.setAttribute('data-st-personal-shelf', '1');
      collection.appendChild(htmlEl(doc, 'h3', 'st-title', 'My adventures'));
      var row = htmlEl(doc, 'div', 'st-btn-row');
      stories.sort(function (a, b) { return b.day - a.day; }).forEach(function (m) {
        var button = practiceButton(row, 'open-memory', pageName(m) + ' · Day ' + m.day, function (btn) { openMyStory(btn, m); });
        button.setAttribute('data-st-memory', m.visitorId + '-' + m.episode);
      });
      collection.appendChild(row); parent.appendChild(collection);
    }

    function openBooks(opener, previous) {
      var room = practiceRoom(opener,'Storybooks');
      room.dialog.classList.add('st-books-dialog');
      wireShelfArrowKeys(room.dialog);
      room.screen('books','Read and retell','Choose a story','Read or listen to three short pages. Find clues, act out a change on page two and tell the story in your own words.');
      var booksGuide = htmlEl(doc, 'p', 'st-books-guide', 'Read, listen, find story clues, and retell \u2014 all 6 illustrated village books work offline.');
      booksGuide.setAttribute('data-st-books-guide', '1');
      room.body.appendChild(booksGuide);
      personalShelf(room.body);
      var rack = htmlEl(doc,'div','st-bookshelf');
      var doneBookCount = VILLAGE_VISITORS.filter(function (v) { return isStoryCompleted('book:' + v.id); }).length;
      if (doneBookCount) {
        var bpWrap = htmlEl(doc, 'div', 'st-shelf-meter');
        var bpProg = htmlEl(doc, 'p', 'st-shelf-progress', '\u2713 Completed ' + doneBookCount + ' of ' + VILLAGE_VISITORS.length + ' storybooks');
        bpProg.setAttribute('data-st-books-progress', String(doneBookCount));
        bpWrap.appendChild(bpProg);
        var bpBar = htmlEl(doc, 'progress', 'st-shelf-bar');
        bpBar.value = doneBookCount; bpBar.max = VILLAGE_VISITORS.length; bpBar.setAttribute('aria-hidden', 'true');
        bpWrap.appendChild(bpBar);
        if (doneBookCount < VILLAGE_VISITORS.length) {
          var firstUnread = VILLAGE_VISITORS.find(function (v) { return !isStoryCompleted('book:' + v.id); });
          if (firstUnread) {
            var nextBookStory = { visitor: firstUnread, seed: run.seed + '-reader-' + firstUnread.id };
            var nextBookBtn = htmlEl(doc, 'button', 'st-btn st-books-next-btn', 'Read next unread book: ' + trailStory(nextBookStory).title);
            nextBookBtn.type = 'button';
            nextBookBtn.setAttribute('data-st-action', 'next-unread-book');
            nextBookBtn.addEventListener('click', function () { openStoryBook(opener, nextBookStory, true); });
            bpWrap.appendChild(nextBookBtn);
          }
        }
        room.body.appendChild(bpWrap);
      }
      var selected;
      VILLAGE_VISITORS.forEach(function (visitor) {
        var id = visitor.id;
        var story = { visitor:visitor, seed:run.seed + '-reader-' + id };
        var cover = practiceButton(rack,'open-book','',function () { openStoryBook(opener,story,true); },'st-cover');
        cover.setAttribute('data-st-book',id);
        var frame = htmlEl(doc,'span','st-cover-picture st-book-illustration');
        var page = {oren:0, mina:1, bram:0, tessa:2, linden:1, cora:1}[id];
        if (typeof page !== 'number') page = 0;
        frame.appendChild(buildBookScene(doc,story,page,cottage.companion));
        cover.appendChild(frame);
        var name = htmlEl(doc,'strong','st-cover-title',trailStory(story).title);
        cover.appendChild(name);
        cover.appendChild(htmlEl(doc,'span','st-cover-byline',visitor.name));
        if (visitor.id === run.visitor.id) {
          var ribbon = htmlEl(doc,'span','st-bookmark','Today’s story');
          cover.appendChild(ribbon);
        }
        if (isStoryCompleted('book:' + id)) {
          var bdBadge = htmlEl(doc, 'span', 'st-cover-done', '✓ Completed');
          bdBadge.setAttribute('data-st-story-done', 'book:' + id);
          cover.appendChild(bdBadge);
        }
        if (visitor.id === previous) selected = cover;
      });
      room.body.appendChild(rack);
      var other=htmlEl(doc,'div','st-practice-row st-shelf-pack-row');
      if (soundStorySelection().length) soundStoryLink(opener,other);
      var printBooksBtn = practiceButton(other, 'print-books-pack', P12_STUDIO_COPY.shelfPacks.books.buttonLabel, function () {
        var bookIds = VILLAGE_VISITORS.map(function (v) { return v.id; });
        var packHtml = buildPrintableBookPackHtml(bookIds, doc, { companion: cottage.companion, homeLang: currentConfig.homeLang });
        if (packHtml) {
          triggerOfflineHtmlDownload(win, doc, 'wordwright-storybooks-pack.html', packHtml);
          announce(P12_STUDIO_COPY.shelfPacks.books.downloadedNotice);
        }
      }, 'st-btn st-print-pack-btn');
      printBooksBtn.setAttribute('aria-label', P12_STUDIO_COPY.shelfPacks.books.buttonAria);
      room.body.appendChild(other);
      if (selected) selected.focus();
    }

    function openStoryBook(opener, storyRun, fromShelf) {
      var room = practiceRoom(opener, trailStory(storyRun).title);
      var body = room.body, pages = TRAIL_BOOKS[storyRun.visitor.id], solved = [], choices = [], bookLogged = false;
      var own = savedStory(storyRun.visitor.id, storyRun.episodeInfo && storyRun.episodeInfo.episode);
      function linkToMyStory(parent, back) {
        if (!own) return;
        var btn = practiceButton(parent, 'my-rescue', pageName(own) + ' · ' + own.label, function () {
          stopBookStarsTimer(); personalPage(room, own, back);
        });
        btn.setAttribute('data-st-my-story', own.branchId);
      }
      var bookStarKey = 'book:' + storyRun.visitor.id;
      var maxUnlockedStep = isStoryCompleted(bookStarKey) ? 4 : 0;
      var completedSteps = isStoryCompleted(bookStarKey) ? [0, 1, 2, 3, 4] : [];
      var bookStarsRef = null;
      room.dialog.classList.add('st-reader');
      function stopBookStarsTimer() {
        if (bookStarsRef) { bookStarsRef.stopTimer(); bookStarsRef = null; }
      }
      function markBookStepDone(stepIdx) {
        if (completedSteps.indexOf(stepIdx) < 0) completedSteps.push(stepIdx);
      }
      function unlockBookStep(stepIdx) {
        if (stepIdx > maxUnlockedStep) maxUnlockedStep = Math.min(4, stepIdx);
      }
      function jumpToBookStep(stepIdx) {
        announce(formatBookStepAnnouncement(stepIdx, trailStory(storyRun).title));
        if (stepIdx === 0) showPage(0);
        else if (stepIdx === 1) showPage(1);
        else if (stepIdx === 2) actItOut(function () { showPage(1); });
        else if (stepIdx === 3) showPage(2);
        else if (stepIdx === 4) retell();
      }
      function appendBookStepper(currentStep) {
        unlockBookStep(currentStep);
        var stp = buildStorybookStepper(doc, {
          navLabel: P11_STUDIO_COPY.bookStepper.navLabel,
          labels: P11_STUDIO_COPY.bookStepper.steps,
          currentStep: currentStep,
          maxUnlocked: maxUnlockedStep,
          completedSteps: completedSteps,
          wireRovingArrowKeys: wireRovingArrowKeys,
          onJump: jumpToBookStep,
          announce: announce
        });
        body.appendChild(stp.el);
        return stp;
      }
      function appendBookSmoothStars() {
        stopBookStarsTimer();
        var initStars = (cottage.smoothStars && Array.isArray(cottage.smoothStars[bookStarKey])) ? cottage.smoothStars[bookStarKey] : [false, false, false];
        bookStarsRef = buildSmoothReadingStarsBar(doc, {
          win: win,
          initialStars: initStars,
          wireRovingArrowKeys: wireRovingArrowKeys,
          soundOkay: function () { return !!udl.sound && !udl.calm; },
          onStarChime: function (count) { maybeChime(count >= 3 ? 'complete' : 'step'); },
          onChange: function (nextStars, count) {
            if (!cottage.smoothStars || typeof cottage.smoothStars !== 'object') cottage.smoothStars = Object.create(null);
            cottage.smoothStars[bookStarKey] = nextStars;
            saveProfile();
            readingChangedDuringDialog = true;
            if (count === 3) announce(P11_STUDIO_COPY.bookStars.allDone);
          },
          announce: announce
        });
        body.appendChild(bookStarsRef.el);
      }
      function bookKeys(e) {
        if (e.defaultPrevented || e.metaKey || e.altKey || e.ctrlKey || e.repeat) return;
        if (room.dialog.getAttribute('data-st-phase') === 'one-line') return;
        var tag = e.target && e.target.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
        function clickFirstVisible(selector) {
          var list = room.dialog.querySelectorAll(selector);
          for (var i = 0; i < list.length; i++) {
            var el = list[i];
            if (el && !el.hidden && !el.disabled && !(el.closest && el.closest('[hidden]'))) {
              e.preventDefault();
              el.click();
              return true;
            }
          }
          return false;
        }
        if (e.key === 'h' || e.key === 'H') {
          clickFirstVisible('[data-st-practice="hear-question"], [data-st-practice="hear-predict"], [data-st-practice="hear-events"]');
        } else if (e.key === 'r' || e.key === 'R') {
          clickFirstVisible('[data-st-practice="hear-page"], [data-st-practice="hear-moment"]');
        } else if (e.key === 'w' || e.key === 'W') {
          clickFirstVisible('[data-st-practice="word-help"]');
        } else if (e.key === 'g' || e.key === 'G') {
          clickFirstVisible('[data-st-practice="line-focus"]');
        } else if (e.key === 'a' || e.key === 'A') {
          clickFirstVisible('[data-st-practice="act-it-out"], [data-st-practice="change-scene"]');
        } else if (e.key === 'm' || e.key === 'M') {
          clickFirstVisible('[data-st-practice="my-rescue"], [data-st-practice="story-aloud"]');
        } else if (e.key === 's' || e.key === 'S') {
          if (clickFirstVisible('[data-st-practice="narration-slow"], [data-st-practice="listen-slow"]')) return;
          e.preventDefault();
          var curR = resolveAudioRate(udl);
          var nextR = curR < 1 ? 1 : 0.8;
          udl.audioRate = nextR;
          udl.slowAudio = nextR < 1;
          saveUdlPrefs(storage, udl);
          if (typeof options.onUdlChange === 'function') options.onUdlChange(normalizeUdlPrefs(udl, initMotion));
          applyUdlAttrs();
          renderHud();
          announce('Reading speed ' + nextR + 'x');
        }
      }
      room.dialog.addEventListener('keydown', bookKeys);
      var order = shuffle([0,1,2],mulberry32(hashSeed('retell-' + storyRun.seed)));
      if (order[0] === 0) order.push(order.shift());
      function navRow() {
        var nav = htmlEl(doc, 'div', 'st-book-nav'); body.appendChild(nav);
        return nav;
      }
      function actItOut(back) {
        stopBookStarsTimer();
        markBookStepDone(1);
        unlockBookStep(2);
        var id = storyRun.visitor.id, plan = STORY_MOMENTS[id];
        var after = false, resolved = false, current, tokens;
        room.screen('moment','Act it out',plan.title,plan.predict);
        appendBookStepper(2);
        var layout = htmlEl(doc,'div','st-book-spread st-moment-spread');
        var panel = htmlEl(doc,'div','st-moment-panel');
        var frame = htmlEl(doc,'div','st-book-illustration');
        var picture = buildBookScene(doc,storyRun,1,cottage.companion,true);
        picture.setAttribute('data-st-moment',id);
        frame.setAttribute('role','img');
        frame.appendChild(picture); panel.appendChild(frame);
        var control = htmlEl(doc,'div','st-book-tools');
        var toggle = practiceButton(control,'change-scene',plan.action,function () {
          paint(!after);
          if (after && udl.sound && !udl.calm) {
            room.silence();
            room.onQuiet(soundStoryMoment(win,id,udl.reducedMotion || !!(motionQuery && motionQuery.matches)));
          }
        },'st-btn st-btn-primary');
        var listen = practiceButton(control,'hear-moment','Hear the line',function (btn) {
          room.silence();
          hearLines(help,btn,[current],[tokens],function () {});
        },'st-audio-btn');
        listen.setAttribute('aria-keyshortcuts', 'R');
        listen.title = 'Shortcut: R';
        panel.appendChild(control);
        layout.appendChild(panel);
        var page = htmlEl(doc,'div','st-moment-page');
        var state = htmlEl(doc,'div','st-moment-state');
        state.setAttribute('aria-live','polite'); state.setAttribute('aria-atomic','true');
        var tag = htmlEl(doc,'strong','st-moment-tag');
        var quote = htmlEl(doc,'p','st-moment-quote');
        state.appendChild(tag); state.appendChild(quote); page.appendChild(state);
        var step = htmlEl(doc,'p','st-moment-predict','Make a prediction. Finish “I think … because …” and try it in the picture.');
        page.appendChild(step);
        var predictTools = htmlEl(doc,'div','st-question-controls');
        page.appendChild(predictTools);
        var hearPredict = questionButton(predictTools,'hear-predict','Hear prompt',function () {
          var inst = body.querySelector('.st-practice-instruction');
          return inst && !inst.hidden ? [inst] : [];
        },room.silence,null,'moments');
        if (hearPredict) hearPredict.setAttribute('aria-keyshortcuts', 'H');
        var quiz = htmlEl(doc,'div','st-moment-quiz');
        var quizHead = htmlEl(doc,'strong','',plan.ask);
        quiz.appendChild(quizHead);
        var quizTools = htmlEl(doc,'div','st-question-controls');
        quiz.appendChild(quizTools);
        var hearMomentFb = null;
        function ensureMomentFeedback() {
          if (hearMomentFb) return;
          hearMomentFb = questionButton(quizTools,'hear-feedback','Hear feedback',function () {
            var nodes = help.textContent.trim() ? [help] : [];
            if (resolved && tryItEl) nodes.push(tryItEl);
            return nodes;
          },room.silence,null,'moments');
        }
        function clearMomentFeedback() {
          if (hearMomentFb) {
            var notice = hearMomentFb.nextSibling;
            if (notice && notice.classList && notice.classList.contains('st-question-notice')) notice.remove();
            hearMomentFb.remove();
            hearMomentFb = null;
          }
        }
        var buttons = plan.answers.map(function (answer,i) {
          var b = practiceButton(quiz,'explain','',function (btn) {
            room.silence(); stopKokoroVoice(win);
            resolved = i === plan.answer;
            if (hearActQ && !hearActQ.classList.contains('st-audio-playing')) hearActQ.textContent = resolved ? 'Hear question' : 'Hear question and choices';
            buttons.forEach(function (other) {
              other.setAttribute('aria-pressed',String(btn === other));
              other.setAttribute('data-st-evidence',btn === other ? (resolved ? 'yes' : 'retry') : '');
            });
            help.setAttribute('data-st-evidence',resolved ? 'yes' : 'retry');
            help.textContent = resolved ? plan.why : plan.hint;
            transfer.hidden = !resolved;
            ensureMomentFeedback();
          },'st-book-line');
          b.appendChild(htmlEl(doc,'span','',answer));
          return b;
        });
        var hearActQ = questionButton(quizTools,'hear-question',function () {
          return resolved ? 'Hear question' : 'Hear question and choices';
        },function () {
          return resolved ? [quizHead] : [quizHead].concat(buttons.map(function (b) { return b.firstChild; }));
        },room.silence,null,'moments');
        if (hearActQ) hearActQ.setAttribute('aria-keyshortcuts', 'H');
        page.appendChild(quiz); layout.appendChild(page); body.appendChild(layout);
        var help = htmlEl(doc,'p','st-book-evidence');
        help.setAttribute('role','status'); help.setAttribute('aria-atomic','true'); body.appendChild(help);
        var transfer = htmlEl(doc,'div','st-moment-transfer');
        transfer.appendChild(htmlEl(doc,'strong','','Tell it your way. “' + plan.say + '”'));
        var tryItEl = htmlEl(doc,'p','',plan.tryIt);
        transfer.appendChild(tryItEl); body.appendChild(transfer);
        var nav = navRow();
        practiceButton(nav,'moment-back','Go back',back);
        practiceButton(nav,'moment-next','Read the ending',function () { markBookStepDone(2); unlockBookStep(3); showPage(2); },'st-btn st-btn-primary');
        function paint(value) {
          room.silence(); stopKokoroVoice(win);
          after = value;
          var target = after ? plan.after : plan.before;
          current = pages[target[0]].lines[target[1]];
          tag.textContent = (after ? 'After' : 'Before') + '  ·  Page ' + (target[0]+1);
          tokens = printLine(quote,current);
          frame.setAttribute('aria-label',plan.describe[Number(after)]);
          picture.setAttribute('data-st-after',after ? '1' : '0');
          body.querySelector('.st-practice-instruction').hidden = after;
          step.hidden = after; predictTools.hidden = after; quiz.hidden = !after;
          transfer.hidden = !after || !resolved;
          toggle.textContent = after ? 'See before' : plan.action;
          help.textContent = after ? (resolved ? plan.why : 'Compare the two pictures. Which explanation fits the story?') : '';
          help.setAttribute('data-st-evidence',after && resolved ? 'yes' : '');
          if (!resolved) {
            clearMomentFeedback();
            buttons.forEach(function (button) {
              button.setAttribute('aria-pressed','false'); button.removeAttribute('data-st-evidence');
            });
          }
        }
        paint(false);
      }
      function showPage(index) {
        stopBookStarsTimer();
        var curStep = index === 0 ? 0 : (index === 1 ? 1 : 3);
        if (index >= 1) markBookStepDone(0);
        if (index >= 2) markBookStepDone(1);
        unlockBookStep(curStep);
        var page = pages[index];
        room.screen('story', 'Page ' + (index + 1) + ' of 3', page.name, '');
        appendBookStepper(curStep);
        linkToMyStory(body, function () { showPage(index); });
        var layout = htmlEl(doc, 'div', 'st-book-spread');
        var art = htmlEl(doc, 'div', 'st-book-illustration');
        art.setAttribute('role','img'); art.setAttribute('aria-label',page.picture);
        var painting = buildBookScene(doc, storyRun, index, cottage.companion);
        art.appendChild(painting);
        var light = readingLight(doc,painting);
        var details = BOOK_DETAILS[storyRun.visitor.id][index];
        var selected = -1, bookUdl = null;
        function pointTo(i) {
          lines.forEach(function (line,pos) {
            if (pos === i) line.setAttribute('data-st-reading','1');
            else line.removeAttribute('data-st-reading');
          });
          if (i >= 0 && bookUdl) bookUdl.setSpotlight(i);
          if (i < 0) { light.removeAttribute('data-st-detail'); return; }
          var xy = details[i];
          light.style.transform = 'translate(' + xy[0] + 'px,' + xy[1] + 'px)';
          light.setAttribute('data-st-detail', String(i));
        }
        layout.appendChild(art);
        var paper = htmlEl(doc, 'div', 'st-book-text');
        wireRovingArrowKeys(paper, '[data-st-practice="line"]');
        wireRovingArrowKeys(paper, '[data-st-practice="story-line-audio"]');
        layout.appendChild(paper); body.appendChild(layout);
        var evidence = htmlEl(doc, 'p', 'st-book-evidence', page.ask);
        evidence.setAttribute('role', 'status'); evidence.setAttribute('aria-atomic','true');
        var spans = [], lines = [], tools = htmlEl(doc, 'div', 'st-book-tools');
        function selectLine(i) {
          stopKokoroVoice(win);
          selected = i;
          if (bookUdl) bookUdl.setSpotlight(i);
          repeat.hidden = false;
          repeat.textContent = 'Hear line ' + (i+1);
          var correct = i === page.answer;
          if (correct) solved[index] = true;
          lines.forEach(function (line, pos) {
            line.setAttribute('aria-pressed', String(pos === i));
            line.setAttribute('data-st-evidence', pos === i ? (correct ? 'yes' : 'retry') : '');
            line.firstChild.textContent = pos === i && correct ? '✓' : String(pos + 1);
          });
          evidence.setAttribute('data-st-evidence', correct ? 'yes' : 'retry');
          evidence.textContent = correct ? page.why : page.hint;
          hearEvidence();
        }
        function playSingleStoryLine(btn, i, lineText) {
          if (btn.classList.contains('st-audio-playing')) { stopKokoroVoice(win); return; }
          var done = markPlaying(btn);
          var origLabel = 'Hear sentence ' + (i + 1);
          var tracker = null;
          function clearSingle() {
            if (tracker) tracker.clear();
            spans[i].forEach(function (w) { w.classList.remove('st-line-current'); w.classList.remove('st-line-spoken'); });
            pointTo(-1);
            done();
            btn.setAttribute('aria-label', origLabel);
          }
          withVoiceBank(function (bank) {
            var fluentUri = safeAudioUri(bank.books && bank.books[lineText]);
            if (fluentUri) {
              btn.setAttribute('aria-label', 'Stop sentence ' + (i + 1));
              pointTo(i);
              tracker = trackSpokenLine(bank, 'books', { text: lineText, words: spans[i] });
              tracker.tick(0);
              var played = playRecordedAudioUri(win, fluentUri, clearSingle, {
                timeline: function (t) { if (tracker) tracker.tick(t); },
                followWords: true,
                onError: function () { clearSingle(); evidence.textContent = 'Read this sentence aloud together.'; }
              });
              if (!played) { clearSingle(); evidence.textContent = 'Read this sentence aloud together.'; }
              return;
            }
            var words = lineText.toLowerCase().match(/[a-z'-]+/g) || [];
            var uris = words.map(function (k) { return storyWordClip(bank, k); });
            if (!uris.length || !uris.every(Boolean)) {
              clearSingle();
              evidence.textContent = 'Read this sentence aloud together.';
              return;
            }
            btn.setAttribute('aria-label', 'Stop sentence ' + (i + 1));
            pointTo(i);
            playKokoroSequence(win, uris, 55, clearSingle, function (idx) {
              spans[i].forEach(function (w) { w.classList.remove('st-line-current'); });
              if (spans[i][idx]) spans[i][idx].classList.add('st-line-current');
            }, function () { evidence.textContent = 'Read this sentence aloud together.'; });
          }, [], function () { clearSingle(); evidence.textContent = 'Read this sentence aloud together.'; }, ['books']);
        }
        var localBookBank = getVoiceBank(win);
        var canPlayBookSent = !options.offlineStudent || !!(localBookBank && ((localBookBank.books && Object.keys(localBookBank.books).length) || (localBookBank.words && Object.keys(localBookBank.words).length)));
        page.lines.forEach(function (line, i) {
          var wrap = htmlEl(doc, 'div', 'st-reading-row');
          var row = practiceButton(wrap, 'line', '', function () { selectLine(i); }, 'st-book-line');
          row.setAttribute('data-st-story-line', String(i));
          row.setAttribute('aria-pressed', 'false');
          var number = htmlEl(doc, 'span', 'st-line-number', String(i + 1));
          number.setAttribute('aria-hidden','true'); row.appendChild(number);
          var text = htmlEl(doc, 'span', 'st-line-spelling');
          spans.push(printLine(text,line));
          row.appendChild(text); lines.push(row);
          if (canPlayBookSent) {
            var spBtn = practiceButton(wrap, 'story-line-audio', '', function (btn) {
              playSingleStoryLine(btn, i, line);
            }, 'st-audio-btn st-listen-sent-btn');
            spBtn.setAttribute('data-st-story-line-audio', String(i));
            spBtn.setAttribute('aria-label', 'Hear sentence ' + (i + 1));
            spBtn.title = 'Hear sentence ' + (i + 1) + ' without answering';
            var spSvg = svgEl(doc, 'svg', { width: 15, height: 15, viewBox: '0 0 20 20', 'aria-hidden': 'true', focusable: 'false' });
            spSvg.appendChild(svgEl(doc, 'path', { d: 'M3 8h3.5L11 4.2v11.6L6.5 12H3V8z', fill: 'currentColor' }));
            spSvg.appendChild(svgEl(doc, 'path', { d: 'M13.8 7.2a4 4 0 0 1 0 5.6M16 5a7 7 0 0 1 0 10', fill: 'none', stroke: 'currentColor', 'stroke-width': 1.8, 'stroke-linecap': 'round' }));
            spBtn.appendChild(spSvg);
          }
          paper.appendChild(wrap);
        });
        var question = htmlEl(doc, 'div', 'st-book-question');
        var ask=htmlEl(doc, 'strong', '', page.ask);
        question.appendChild(ask);
        var pageHearQ = questionButton(tools,'hear-question','Hear question',function () { return [ask]; });
        if (pageHearQ) pageHearQ.setAttribute('aria-keyshortcuts', 'H');
        function hearEvidence() {
          if (!tools.querySelector('[data-st-practice="hear-feedback"]')) {
            questionButton(tools,'hear-feedback','Hear feedback',function () { return [evidence]; });
          }
        }
        question.appendChild(tools);
        var hear = practiceButton(tools, 'hear-page', 'Word by word', function (btn) {
          hearLines(evidence, btn, page.lines, spans, pointTo);
        }, 'st-audio-btn');
        hear.setAttribute('aria-label','Read this page word by word or stop reading');
        hear.setAttribute('aria-keyshortcuts', 'R');
        hear.title = 'Shortcut: R';
        var repeat = practiceButton(tools,'hear-line','Hear this line',function (btn) {
          if (selected < 0) return;
          hearLines(evidence,btn,[page.lines[selected]],[spans[selected]],function (i) { pointTo(i < 0 ? -1 : selected); });
        },'st-audio-btn');
        repeat.hidden = true;
        function readTogether(continuous) {
          var parts=[], start=0;
          pages.forEach(function (p,i) {
            if (index===i) start=parts.length;
            p.lines.forEach(function (text,j) {
              if (index===i && j===selected && continuous) start=parts.length;
              parts.push({page:i,scene:'page-'+i,text:text,point:function (svg) {
                var lamp=svg.querySelector('.st-reading-light')||readingLight(doc,svg);
                var xy=BOOK_DETAILS[storyRun.visitor.id][i][j];
                lamp.style.transform='translate('+xy[0]+'px,'+xy[1]+'px)';
                lamp.setAttribute('data-st-detail',String(j));
              },draw:function () {
                var pic=buildBookScene(doc,storyRun,i,cottage.companion);
                pic.removeAttribute('aria-hidden');pic.setAttribute('role','img');pic.setAttribute('aria-label',p.picture);
                return pic;
              }});
            });
          });
          oneLineReader(room,parts,start,showPage,continuous);
        }
        practiceButton(tools,'story-aloud','Read aloud',function () { readTogether(true); },'st-btn st-btn-primary');
        practiceButton(tools,'one-line','One sentence at a time',function () { readTogether(false); });
        practiceButton(tools, 'clue', 'Show a clue', function () {
          stopKokoroVoice(win);
          evidence.textContent = page.hint; hearEvidence(); lines[0].focus({ preventScroll: true });
        });
        bookUdl = attachStorybookUdlControls(doc, {
          mode: 'rows',
          dialogEl: room.dialog,
          linesContainer: paper,
          toolsContainer: tools,
          trayAnchor: paper,
          container: layout,
          sentences: page.lines,
          wireRovingArrowKeys: wireRovingArrowKeys,
          soundTiles: soundTiles,
          buildSoundBoxesEl: buildSoundBoxesEl,
          onPhonemeClick: playPhonemeTile,
          onBlendAll: playPhonemeWave,
          getWordSyllables: getWordSyllables,
          appendSyllableButtons: appendSyllableButtons,
          hasWordAudio: function (cleanWord) {
            var b = getVoiceBank(win);
            if (!b || (!b.words && !b.letters)) return true;
            return !!storyWordClip(b, cleanWord);
          },
          playWord: function (cleanWord, triggerBtn) {
            stopKokoroVoice(win);
            var bNow = getVoiceBank(win);
            var knownNow = (!bNow || (!bNow.words && !bNow.letters)) ? true : !!storyWordClip(bNow, cleanWord);
            withVoiceBank(function (bank) {
              var clip = storyWordClip(bank, cleanWord);
              if (!clip) return;
              var doneW = triggerBtn ? markPlaying(triggerBtn) : null;
              playRecordedAudioUri(win, clip, function () { if (doneW) doneW(); }, { rate: resolveAudioRate(udl) });
            }, [cleanWord]);
            return knownNow;
          },
          playPhrase: playGlossaryPhrase,
          announce: announce
        });
        tools.appendChild(buildPrintStorybookButton(doc, {
          storyRun: storyRun,
          companion: cottage.companion,
          buildHtml: function (sr) { return buildPrintableStorybookHtml(sr, doc, { companion: cottage.companion, homeLang: currentConfig.homeLang }); },
          onDownload: function (fname, htmlStr) { triggerOfflineHtmlDownload(win, doc, fname, htmlStr); },
          announce: announce
        }));
        room.onLeave(function () { stopBookStarsTimer(); if (bookUdl) bookUdl.cleanup(); });
        body.appendChild(question);
        evidence.textContent = 'Choose the sentence that gives you a clue.';
        body.appendChild(evidence);
        if (solved[index]) selectLine(page.answer);
        appendBookSmoothStars();
        var nav = navRow();
        if (index) practiceButton(nav, 'back', 'Previous page', function () { showPage(index - 1); });
        else practiceButton(nav,'all-books','All books',function () { openBooks(opener,storyRun.visitor.id); });
        if (index === 1) practiceButton(nav,'act-it-out','Act it out',function () {
          actItOut(function () { showPage(index); });
        });
        practiceButton(nav, 'forward', index === pages.length - 1 ? 'Retell the story' : 'Next page', function () {
          if (index === pages.length - 1) { markBookStepDone(3); unlockBookStep(4); retell(); }
          else { markBookStepDone(curStep); showPage(index + 1); }
        }, 'st-btn st-btn-primary');
      }
      function retell() {
        stopBookStarsTimer();
        markBookStepDone(3);
        unlockBookStep(4);
        room.screen('retell', 'Tell it in order', 'What happened first?', 'Pick the pictures in story order. Tell it in your own words.');
        room.onLeave(function () { stopBookStarsTimer(); });
        appendBookStepper(4);
        linkToMyStory(body, retell);
        var heading = body.querySelector('h3');
        var row = htmlEl(doc, 'div', 'st-book-order');
        var help = htmlEl(doc, 'p', 'st-practice-status', 'Think about the problem at the start.');
        help.setAttribute('role', 'status'); help.setAttribute('aria-atomic','true');
        var cards = [];
        var prompts = RETELL_CUES;
        var markers = ['First','Next','Last'];
        function update() {
          heading.textContent = prompts[choices.length];
          cards.forEach(function (card, i) {
            var selected = i < choices.length;
            card.setAttribute('aria-pressed', String(selected));
            card.setAttribute('aria-disabled', String(selected));
            card.querySelector('.st-story-ordinal').textContent = selected ? markers[i] + ' ✓' : 'Choose';
            card.removeAttribute('data-st-try-earlier');
          });
        }
        function pickNextBookVisitor() {
          if (!fromShelf) return null;
          var curIdx = -1;
          for (var vi = 0; vi < VILLAGE_VISITORS.length; vi++) {
            if (VILLAGE_VISITORS[vi].id === storyRun.visitor.id) { curIdx = vi; break; }
          }
          for (var off = 1; off < VILLAGE_VISITORS.length; off++) {
            var v = VILLAGE_VISITORS[(curIdx + off) % VILLAGE_VISITORS.length];
            if (!isStoryCompleted('book:' + v.id)) return v;
          }
          return null;
        }
        function finishRetell() {
          markBookStepDone(4);
          if (!bookLogged) {
            bookLogged = true;
            markStoryCompleted('book:' + storyRun.visitor.id);
            appendProgressEntry(cottage, { kind: 'book', id: storyRun.visitor.id });
            saveProfile();
          }
          row.setAttribute('data-st-told','1');
          cards.forEach(function (card) { row.appendChild(card); });
          body.querySelector('.st-practice-instruction').hidden = true;
          help.textContent = 'Tell the story in your own words. Use first, next and last.';
          again.hidden = false; act.hidden = false; done.textContent = fromShelf ? 'All books' : 'Finish story';
          if (nextBookBtn) nextBookBtn.hidden = !pickNextBookVisitor();
        }
        function choose(i) {
          if (i < choices.length || choices.length === 3) return;
          stopKokoroVoice(win);
          if (i > choices.length) {
            update();
            cards[i].setAttribute('data-st-try-earlier','1');
            help.textContent = choices.length === 0 ? 'That comes later. Find the picture from before we helped.' :
              'That is the ending. Which action helped solve the problem?';
            return;
          }
          choices.push(i); update();
          if (choices.length === 3) {
            finishRetell();
            done.focus({ preventScroll: true });
            return;
          }
          help.textContent = choices.length === 1 ? 'First, ' + pages[0].event.charAt(0).toLowerCase() + pages[0].event.slice(1) + ' Now find the next event.' :
            'You found the middle. Look for the ending.';
        }
        order.forEach(function (i) {
          var card = practiceButton(row,'event','',function () { choose(i); },'st-story-event');
          card.setAttribute('data-st-event',String(i));
          var pic = htmlEl(doc, 'span', 'st-book-illustration');
          pic.appendChild(buildBookScene(doc, storyRun, i, cottage.companion)); card.appendChild(pic);
          card.appendChild(htmlEl(doc,'span','st-story-ordinal','Choose'));
          card.appendChild(htmlEl(doc,'span','st-story-event-caption',pages[i].event));
          cards[i] = card;
        });
        var tellControls=htmlEl(doc,'div','st-question-controls');
        var hearEvents = questionButton(tellControls,'hear-events','Hear the pictures',function () {
          return [heading].concat(Array.from(row.querySelectorAll('.st-story-event-caption')).filter(function (caption) {
            return choices.length===3 || caption.parentNode.getAttribute('aria-pressed')!=='true';
          }));
        });
        if (hearEvents) hearEvents.setAttribute('aria-keyshortcuts', 'H');
        questionButton(tellControls,'hear-retell-feedback','Hear feedback',function () {
          return help.textContent.trim() ? [help] : [];
        },null,null,'moments');
        body.appendChild(tellControls);
        body.appendChild(row); body.appendChild(help);
        appendCoreWordRetellStrip(body);
        appendBookSmoothStars();
        var nav = navRow();
        practiceButton(nav,'back','Read again', function () { showPage(0); });
        var again = practiceButton(nav,'again','Mix the pictures', function () {
          choices = []; order.push(order.shift());
          if (order[0] === 0) order.push(order.shift());
          retell();
        });
        var act = practiceButton(nav,'act-it-out','Act it out',function () { actItOut(retell); });
        act.hidden = true;
        var nextBookBtn = null;
        if (fromShelf) {
          nextBookBtn = practiceButton(nav, 'next-book', 'Next book', function () {
            var nxt = pickNextBookVisitor();
            if (nxt) openStoryBook(opener, { visitor: nxt, seed: run.seed + '-reader-' + nxt.id }, true);
          });
          nextBookBtn.hidden = true;
        }
        var done = practiceButton(nav,'done',fromShelf ? 'All books' : 'Back to cottage',function () {
          if (fromShelf) openBooks(opener,storyRun.visitor.id);
          else room.close();
        },'st-btn st-btn-primary');
        again.hidden = choices.length !== 3;
        update();
        if (!again.hidden) finishRetell();
      }
      showPage(0);
    }

    function playVerbPair(data, before, after, btn, message) {
      var base = data.base, word = data.word;
      if (btn.classList.contains('st-audio-playing')) { stopKokoroVoice(win); return; }
      var done = markPlaying(btn);
      function clear() {
        [before,after].forEach(function (label) { label.classList.remove('st-pair-current'); });
      }
      function end() { clear(); done(); }
      function unavailable() { end(); message.textContent = 'Read both words with a partner. The recording could not play.'; }
      withVoiceBank(function () {
        var uris = [base,word].map(function (key) {
          return safeAudioUri(currentConfig.audioClips && currentConfig.audioClips[key]) || lookupKokoroWord(win,key);
        });
        if (!uris.every(Boolean)) { unavailable(); return; }
        playKokoroSequence(win,uris,480,end,function (i) {
          clear(); (i ? after : before).classList.add('st-pair-current');
        },unavailable,null,resolveAudioRate(udl));
      },[base,word],unavailable);
    }
    function paintVerbChange(data, before, after) {
      var base = data.base, word = data.word;
      // Keep the spelling change separate from the ending. In hopped,
      // the extra p belongs with the stem, not with the letters ed.
      var ending = data.action === 'add-d' ? 'd' : data.suffix;
      var stem = word.slice(0,-ending.length), keep = 0;
      while (keep < base.length && base.charAt(keep) === stem.charAt(keep)) keep++;
      before.textContent = base.slice(0,keep);
      if (keep < base.length) before.appendChild(htmlEl(doc,'span','st-verb-change',base.slice(keep)));
      after.textContent = stem.slice(0,keep);
      if (keep < stem.length) after.appendChild(htmlEl(doc,'span','st-verb-change',stem.slice(keep)));
      after.appendChild(htmlEl(doc,'mark','',ending));
      after.classList.remove('st-pair-hidden');
      after.parentNode.setAttribute('data-st-change',data.action);
      after.removeAttribute('aria-label');
    }

    function openWordFamily(opener, focus) {
      var family = wordFamily(focus), base = family[0];
      var room = practiceRoom(opener,'Change the word'), body = room.body;
      room.dialog.addEventListener('keydown', function (e) {
        if (e.metaKey || e.altKey || e.ctrlKey || e.repeat) return;
        var tag = e.target && e.target.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
        if (e.key === 'h' || e.key === 'H' || e.key === 'r' || e.key === 'R') {
          var hb = room.dialog.querySelector('[data-st-practice="verb-hear"]');
          if (hb && !hb.hidden) { e.preventDefault(); hb.click(); }
        } else if (/^[1-3]$/.test(e.key)) {
          var opts = room.dialog.querySelectorAll('[data-st-practice="verb-choice"]');
          var pickBtn = opts[Number(e.key) - 1];
          if (pickBtn && !pickBtn.disabled) { e.preventDefault(); pickBtn.click(); }
        }
      });
      var target = focus === base ? family[1] : focus;
      var data, word, message, before, after, prompt;
      function row(extra) {
        var container = htmlEl(doc,'div','st-practice-row ' + (extra || ''));
        body.appendChild(container); return container;
      }
      function say(btn) { playVerbPair(data, before, after, btn, message); }
      function explain() {
        stopKokoroVoice(win);
        var promptText = data.suffix === 'ed' ? 'Use “' + word + '” to tell about something that happened before now.' :
          'Use “' + word + '” to describe an action. Who or what is doing it?';
        prompt.textContent = 'Try it in a sentence';
        body.appendChild(htmlEl(doc,'p','st-verb-tip',promptText));
        if (TRAIL_LINES[word] && (!options.offlineStudent || run.words.indexOf(word) >= 0)) appendReadBack(body,{word:word,audioUri:currentConfig.audioClips && currentConfig.audioClips[word]});
        var nav = row();
        if (family.length === 3) {
          var other = family[1] === word ? family[2] : family[1];
          practiceButton(nav,'verb-switch','Try -' + verbChange(other).suffix,function () { start(other); });
        }
        practiceButton(nav,'verb-again','Practice again',function () { start(word); });
        practiceButton(nav,'verb-done','Done',room.close,'st-btn st-btn-primary');
        prompt.focus({preventScroll:true});
      }
      function answers(values,right,hint,solved) {
        var options = row('st-verb-options');
        shuffle(values.slice(),mulberry32(hashSeed(run.seed + word + right))).forEach(function (value) {
          practiceButton(options,'verb-choice',value,function (btn) {
            stopKokoroVoice(win);
            if (value !== right) {
              Array.prototype.forEach.call(options.children,function (child) { child.removeAttribute('data-st-evidence'); child.setAttribute('aria-pressed','false'); });
              btn.setAttribute('aria-pressed','true');
              btn.setAttribute('data-st-evidence','retry');
              message.textContent = hint;
              message.setAttribute('data-st-evidence','retry');
              return;
            }
            options.remove();
            message.setAttribute('data-st-evidence','yes');
            solved();
          },'st-btn');
        });
      }
      function checkSound() {
        paintVerbChange(data, before, after);
        message.textContent = data.tip;
        var hint, correct, result, values;
        if (data.suffix === 'ed') {
          prompt.textContent = 'What do you hear at the end of “' + word + '”?';
          values = ['t as in top','d as in dog','An extra syllable'];
          correct = values[{t:0,d:1,id:2}[data.ending]];
          hint = 'Listen to both words. Tap the beats. If the number stays the same, listen for t or d.';
          result = data.ending === 'id' ? 'The base ends in a t or d sound. The ending adds a syllable in “' + word + '”.' :
            'The ending sounds like ' + correct + '. We still write -ed. The number of syllables stays the same.';
        } else {
          var parts = getWordSyllables(word);
          if (parts && parts.length > 1 && !data.reduced) {
            var n = parts.length;
            prompt.textContent = 'How many syllables are in “' + word + '”?';
            var beats = function (count) { return count + (count === 1 ? ' beat' : ' beats'); };
            correct = beats(n); values = [beats(n-1),correct,beats(n+1)];
            hint = 'Tap each beat in the base word. Listen for one more beat at the end.';
            result = parts.join(' · ') + ' has ' + correct + '. Adding -ing gives this word one more syllable.';
          } else {
            prompt.textContent = 'Which word ends with the same sound as “' + word + '”?';
            correct = 'sing'; values = ['sun','sing','sip'];
            hint = 'Say the last part slowly. Which word ends in the sound of ng?';
            result = 'The letters ng make one sound in “sing” and in “' + word + '”.' +
              (data.reduced ? ' In this reading, the last part of “' + base + '” slides into -ing. Listen for the two beats together.' : '');
          }
        }
        answers(values,correct,hint,function () {
          message.textContent = result;
          if ((data.suffix === 'ing' || data.ending === 'id') && (!options.offlineStudent || run.words.indexOf(word) >= 0)) {
            appendSyllableButtons(body,word,currentConfig.audioClips && currentConfig.audioClips[word]);
          }
          explain();
        });
        prompt.focus({preventScroll:true});
      }
      function start(next) {
        word = next; data = verbChange(word);
        room.screen('family','Base word · ' + base,'Add -' + data.suffix + ' to “' + base + '”','Say the base word. Listen for the change.');
        room.dialog.setAttribute('data-st-form',word);
        var formula = row('st-verb-pair');
        before = htmlEl(doc,'strong','',base);
        after = htmlEl(doc,'strong','st-pair-hidden','?');
        after.setAttribute('aria-label','Word with the ending -' + data.suffix);
        formula.appendChild(before); formula.appendChild(htmlEl(doc,'span','','→')); formula.appendChild(after);
        var verbHearBtn = practiceButton(row(),'verb-hear','Hear both words',say,'st-audio-btn');
        verbHearBtn.setAttribute('aria-keyshortcuts', 'H R');
        verbHearBtn.title = 'Shortcut: H or R';
        message = htmlEl(doc,'p','st-book-evidence');
        message.setAttribute('role','status'); body.appendChild(message);
        prompt = htmlEl(doc,'h4','st-listen-question','How will you change the spelling?');
        prompt.tabIndex = -1; body.appendChild(prompt);
        answers([data.change,data.other],data.change,data.tip,checkSound);
      }
      start(target);
    }

    function appendWorkshop(parent, word, clip, record) {
      var key = String(word || '').toLowerCase(), tiles = soundTiles(key);
      if (!tiles.length || !soundLabels(key).length) return;
      var btn = htmlEl(doc, 'button', 'st-audio-btn st-build-open', 'Listen & build');
      btn.type = 'button'; btn.setAttribute('data-st-build', key);
      btn.addEventListener('click', function () { openWorkshop(btn, key, tiles, safeAudioUri(clip), record); });
      parent.appendChild(btn);
      if (verbBases[key] && (!options.offlineStudent || run.subject === 'phonics')) {
        var pair = htmlEl(doc,'button','st-audio-btn st-verb-open','Change the word');
        pair.type = 'button'; pair.setAttribute('data-st-verb',key);
        pair.addEventListener('click',function () { openWordFamily(pair,key); });
        parent.appendChild(pair);
      }
    }
    function openWorkshop(opener, word, tiles, clip, record) {
      var room = practiceRoom(opener, 'Lantern workshop'), body = room.body;
      room.dialog.addEventListener('keydown', function (e) {
        if (e.metaKey || e.altKey || e.ctrlKey || e.repeat) return;
        var tag = e.target && e.target.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
        if (e.key === 'h' || e.key === 'H' || e.key === 'r' || e.key === 'R') {
          var wb = room.dialog.querySelector('[data-st-practice="hear"]');
          if (wb && !wb.hidden) { e.preventDefault(); wb.click(); }
        } else if (e.key === 's' || e.key === 'S') {
          var sb = room.dialog.querySelector('[data-st-practice="slow"]');
          if (sb && !sb.hidden) { e.preventDefault(); sb.click(); }
        }
      });
      var total = soundLabels(word).length, round = 0, guided = false, phase, message;
      var primary = 'st-btn st-btn-primary', audioClass = 'st-audio-btn';
      function row(cls) {
        var el = htmlEl(doc, 'div', 'st-practice-row ' + (cls || ''));
        body.appendChild(el);
        return el;
      }
      function status(text) {
        message = htmlEl(doc, 'p', 'st-practice-status', text);
        message.setAttribute('role', 'status'); message.setAttribute('aria-atomic', 'true');
        body.appendChild(message);
      }
      function play(btn, mode, parts, onStep, clear) {
        var unmark = markPlaying(btn);
        function end() { unmark(); if (clear) clear(); }
        if (mode === 'word' && clip) return playRecordedAudioUri(win, clip, end, { rate: resolveAudioRate(udl) });
        withVoiceBank(function () {
          var whole = clip || lookupKokoroWord(win, word);
          var steps = mode === 'word' ? [] : lookupKokoroPhonemeSteps(win, word);
          if (typeof parts === 'number') steps = steps.filter(function (s) { return s.tileIdx === parts; });
          var uris = steps.map(function (s) { return s.uri; });
          if (whole && (mode === 'word' || mode === 'read')) uris.push(whole);
          if (!uris.length) {
            end();
            message.textContent = 'Read ' + word + ' together, then try it from memory.';
            return;
          }
          playKokoroSequence(win, uris, mode === 'slow' ? 280 : 100, end, function (i) {
            if (onStep) onStep(i, steps[i] ? steps[i].tileIdx : -1);
          }, null, null, resolveAudioRate(udl));
        }, [word], function () { end(); message.textContent = 'Read ' + word + ' with a partner. The recording is unavailable.'; });
      }
      function listenRow() {
        var tools = row();
        var hear = practiceButton(tools, 'hear', 'Hear word', function (b) { play(b, 'word'); }, audioClass);
        hear.setAttribute('aria-keyshortcuts', 'H R');
        hear.title = 'Shortcut: H or R';
        var slowBtn = practiceButton(tools, 'slow', 'Hear slowly', function (b) { play(b, 'slow'); }, audioClass);
        slowBtn.setAttribute('aria-keyshortcuts', 'S');
        slowBtn.title = 'Shortcut: S';
        var peek = practiceButton(tools, 'peek', 'Peek', function (b) {
          var hidden = b.getAttribute('aria-pressed') === 'true';
          if (!hidden) guided = true;
          b.setAttribute('aria-pressed', String(!hidden));
          b.textContent = hidden ? 'Peek' : 'Hide “' + word + '”';
        });
        peek.setAttribute('aria-pressed', 'false');
        return hear;
      }
      function counting() {
        phase = 'count';
        room.screen(phase, '1 of 3  ·  Listen', 'How many sounds?', 'Say the word. Light one lantern for each sound you hear.');
        var hear = listenRow(), count = 0, max = Math.max(total + 2, 6);
        var lights = row('st-practice-lights');
        lights.setAttribute('aria-hidden', 'true');
        var countText = htmlEl(doc, 'span', 'st-count-text', '0 sounds');
        countText.setAttribute('role', 'status');
        body.appendChild(countText);
        var controls = row();
        function showCount() {
          countText.textContent = count + (count === 1 ? ' sound' : ' sounds');
          undo.disabled = count === 0;
          add.disabled = count >= max;
          check.disabled = !count;
          if (!count) lights.appendChild(htmlEl(doc, 'span', 'st-empty-lights', 'Your lanterns go here'));
          message.textContent = count === max ? 'Check your count or undo a tap.' : '';
        }
        function reset() { lights.textContent = ''; count = 0; showCount(); }
        function light() {
          if (!count) lights.textContent = '';
          count++; lights.appendChild(buildSoundLamp(doc)); showCount();
        }
        var add = practiceButton(controls, 'tap', 'Tap a sound', function () { stopKokoroVoice(win); light(); }, primary);
        var undo = practiceButton(controls, 'undo', 'Undo', function () {
          stopKokoroVoice(win); lights.lastChild.remove(); count--; showCount();
          if (!count) add.focus();
        });
        var check = practiceButton(controls, 'check', 'Check count', function () {
          stopKokoroVoice(win);
          if (count === total) { spelling(); return; }
          guided = true;
          message.textContent = variableReading(word) ? 'Compare your taps with “Count with me”. Listen for the sounds in this reading.' :
            (count < total ? 'Listen for another sound. ' : 'Try fewer taps. ') + countClue(tiles);
          resetBtn.hidden = false;
        });
        status('');
        var coaching = row();
        var resetBtn = practiceButton(coaching, 'reset', 'Start over', function () { stopKokoroVoice(win); reset(); add.focus(); });
        resetBtn.hidden = true;
        practiceButton(coaching, 'count-with-me', 'Count with me', function (b) {
          guided = true;
          stopKokoroVoice(win); reset();
          play(b, 'slow', null, function () {
            light();
            if (count === total) message.textContent = 'Say it once more. Check the count when you are ready.';
          });
          resetBtn.hidden = false;
        }, audioClass);
        showCount();
        message.textContent = variableReading(word) ?
          'You may say it differently. Count the sounds in this recording. Try “Count with me” to hear them one at a time.' :
          'Count sounds, even when two letters work together.';
        hear.click();
      }
      function spelling() {
        phase = 'spell';
        var needsQuiet = tiles.some(function (t) { return !t.sounds.length; });
        room.screen(phase, '2 of 3  ·  Spell', 'Build the word', 'Choose tiles from left to right. Each dot stands for a sound.' +
          (needsQuiet ? ' A dash marks a silent part.' : '') + (tiles.some(function (a, i) { return tiles.some(function (b, j) { return j < i && a.text === b.text; }); }) ? ' You can use a tile again.' : ''));
        listenRow();
        var slots = row('st-build-slots'), choices = row('st-build-choices');
        var pieces = buildTileChoices(word, run.seed + round);
        var filled = [], boxes = [], letters = [];
        function hintFor(i) {
          var t = tiles[i], labels = t.sounds;
          if (!labels.length) return 'A silent letter goes here. Look for ' + t.text + '.';
          return (labels.length > 1 ? 'Listen for ' + labels.length + ' sounds. ' : 'Listen for the sound of ') +
            labels.map(soundExample).join(' and ') + '.';
        }
        function hearPart(i, btn) {
          if (!tiles[i].sounds.length) { stopKokoroVoice(win); message.textContent = hintFor(i); return; }
          play(btn, 'part', i);
        }
        tiles.forEach(function (t, i) {
          var box = practiceButton(slots, 'slot', '', function (btn) {
            if (filled[i] && filled[i] !== t.text) message.textContent = 'Compare ' + filled[i] + ' with the sound needed in box ' + (i + 1) + '.';
            hearPart(i, btn);
          }, 'st-build-slot');
          letters.push(htmlEl(doc, 'strong', '', ''));
          box.appendChild(letters[i]);
          box.appendChild(htmlEl(doc, 'span', '', t.sounds.length ? t.sounds.map(function () { return '●'; }).join(' ') : '—'));
          boxes.push(box);
        });
        function paint() {
          boxes.forEach(function (box, i) {
            var part = filled[i], n = tiles[i].sounds.length;
            box.setAttribute('data-st-slot', part ? 'filled' : (i === filled.length ? 'next' : 'empty'));
            box.setAttribute('aria-label', 'Part ' + (i + 1) + ', ' + (part || 'empty') + ', ' +
              (n ? 'hear ' + n + (n === 1 ? ' target sound' : ' target sounds') : 'silent'));
            letters[i].textContent = part || '';
          });
          undo.disabled = !filled.length;
          check.disabled = filled.length !== tiles.length;
          help.disabled = place.disabled = !check.disabled;
          Array.prototype.forEach.call(choices.children, function (b) { b.disabled = !check.disabled; });
          if (!check.disabled) check.focus({ preventScroll: true });
        }
        function placePart(t) {
          if (filled.length >= tiles.length) return;
          stopKokoroVoice(win);
          filled.push(t);
          paint();
          message.textContent = filled.join(' · ') + (check.disabled ? '. Choose the next tile.' : '. Read it back and check.');
        }
        pieces.forEach(function (t, i) {
          var key = practiceButton(choices, 'tile', t, function () { placePart(t); }, 'st-build-key');
          key.setAttribute('data-st-piece', t);
          if (i < 9) key.setAttribute('aria-keyshortcuts', String(i + 1));
        });
        status('You heard ' + total + (total === 1 ? ' sound. ' : ' sounds. ') + 'Tap a box to hear its part.');
        var controls = row();
        var undo = practiceButton(controls, 'undo', 'Undo', function () {
          stopKokoroVoice(win); filled.pop(); paint();
          message.textContent = filled.length ? filled.join(' · ') + '. Choose the next tile.' : 'Choose the first tile.';
          if (!filled.length) choices.firstChild.focus({ preventScroll: true });
        });
        var help = practiceButton(controls, 'hear-part', 'Hear next part', function (b) {
          guided = true;
          message.textContent = hintFor(filled.length);
          hearPart(filled.length, b);
        }, audioClass);
        var place = practiceButton(controls, 'place', 'Show next tile', function () {
          guided = true;
          var i = filled.length;
          placePart(tiles[i].text);
          message.textContent = 'Part ' + (i + 1) + ' uses ' + tiles[i].text + '. ' + hintFor(i);
          hearPart(i, boxes[i]);
        });
        var check = practiceButton(controls, 'check', 'Check spelling', function () {
          stopKokoroVoice(win);
          var i = tiles.findIndex(function (t, idx) { return filled[idx] !== t.text; });
          if (i < 0) { reading(); return; }
          guided = true;
          var old = filled[i];
          filled.length = i;
          paint();
          message.textContent = 'Try part ' + (i + 1) + ' again. Replace ' + old + '. ' + hintFor(i);
          boxes[i].focus({ preventScroll: true });
          hearPart(i, boxes[i]);
        }, primary);
        paint();
      }
      function reading() {
        phase = 'read';
        if (record) { record.wordBuild = true; if (guided) record.buildSupport = true; savePause(); }
        room.screen(phase, '3 of 3  ·  Read', word, 'Say each part, then slide them together. Read the whole word.');
        var line = row('st-built-word');
        var buttons = tiles.map(function (t, i) {
          if (!t.sounds.length) {
            var silent = htmlEl(doc, 'span', 'st-build-key st-tile-silent', t.text);
            silent.setAttribute('aria-label', 'Silent ' + t.text);
            line.appendChild(silent);
            return silent;
          }
          var btn = practiceButton(line, 'part', t.text, function (b) { play(b, 'part', i); }, 'st-build-key');
          btn.setAttribute('aria-label', 'Hear ' + t.text);
          return btn;
        });
        status(studyNote(word, run.words).text);
        function unlight() { buttons.forEach(function (b) { b.classList.remove('st-lit'); }); }
        var tools = row();
        var read = practiceButton(tools, 'read', 'Blend & read', function (b) {
          play(b, 'read', null, function (_, i) {
            buttons.forEach(function (box, j) { box.classList.toggle('st-lit', i === j || i < 0); });
          }, unlight);
        }, audioClass);
        practiceButton(tools, 'again', 'Build again', function () { round++; counting(); });
        practiceButton(tools, 'done', record ? 'Back to trail' : 'Back to words', room.close, primary);
        read.click();
      }
      room.dialog.addEventListener('keydown', function (e) {
        if (e.metaKey || e.altKey || e.ctrlKey || e.repeat) return;
        var tag = e.target && e.target.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
        var which = phase === 'count' && e.key === ' ' && tag !== 'BUTTON' ? 'tap' :
          (phase === 'spell' && /^[1-9]$/.test(e.key) ? 'tile' : (e.key === 'Backspace' ? 'undo' : ''));
        if (!which) return;
        var control = body.querySelectorAll('[data-st-practice="' + which + '"]')[which === 'tile' ? Number(e.key) - 1 : 0];
        if (control) { e.preventDefault(); control.click(); }
      });
      counting();
    }

    function openPartners(opener,word,bank,groups,collect) {
      var room=practiceRoom(opener,'Word pairs'), body=room.body;
      room.dialog.classList.add('st-partners');
      room.dialog.addEventListener('keydown', function (e) {
        if (e.metaKey || e.altKey || e.ctrlKey || e.repeat) return;
        var tag = e.target && e.target.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
        if (e.key === 'h' || e.key === 'H' || e.key === 'r' || e.key === 'R') {
          var hb = room.dialog.querySelector('[data-st-practice="compare-words"], [data-st-practice="hear-pair"], [data-st-practice="hear-task"], [data-st-practice="listen-rhyme"]');
          if (hb && !hb.hidden && !(hb.closest && hb.closest('[hidden]'))) { e.preventDefault(); hb.click(); }
        } else if (e.key === '1' || e.key === '2') {
          var rOpts = room.dialog.querySelectorAll('[data-st-practice="choose-rhyme"]');
          var rb = rOpts[Number(e.key) - 1];
          if (rb && !rb.disabled && !(rb.closest && rb.closest('[hidden]'))) { e.preventDefault(); rb.click(); }
        }
      });
      var places=['first','middle','last'], changes=places.some(function (k) { return groups[k].length; });
      var rounds=partnerRounds(word,bank,groups), at={swaps:0,rhymes:0};
      var initial={swaps:groups.first[0]||groups.middle[0]||groups.last[0],rhymes:groups.rhymes[0]};
      var rng=mulberry32(hashSeed(run.seed+'|pairs|'+word));
      ['swaps','rhymes'].forEach(function (k) {
        rounds[k]=shuffle(rounds[k],rng);
        if (rounds[k].length>1 && rounds[k][0].to===initial[k]) rounds[k].push(rounds[k].shift());
      });
      function row(parent,cls) {
        var node=htmlEl(doc,'div',cls||'st-swap-tools');
        parent.appendChild(node);
        return node;
      }
      function message(parent) {
        var status=htmlEl(doc,'p','st-practice-status');
        status.setAttribute('role','status'); parent.appendChild(status);
        return status;
      }
      function underline(parent,w) {
        var shape=bank.shapes[w], tile=htmlEl(doc,'span','st-rhyme-word',shape.start);
        tile.setAttribute('aria-label',w);tile.setAttribute('role','img');
        tile.appendChild(htmlEl(doc,'span','st-rhyme-ending',shape.ending));
        parent.appendChild(tile);
        return tile;
      }
      function rhymePair(parent,other) {
        var left=underline(parent,word);
        var dot=htmlEl(doc,'span','st-rhyme-dot','·');
        dot.setAttribute('aria-hidden','true');parent.appendChild(dot);
        return [left,underline(parent,other)];
      }
      function explain(other) {
        var left=bank.shapes[word].ending, right=bank.shapes[other].ending;
        return left===right ? 'Both words end in “'+left+'”. Say them together and listen from the vowel to the end.' :
          'Here “'+left+'” and “'+right+'” sound alike. Different letters can spell the same sounds.';
      }
      function compare(mode,other,finished) {
        var rhyme=mode==='rhymes', pair=rhyme?{from:word,to:other}:soundSwap(word,other);
        var bars=row(body,'st-swap-pair st-partner-pair');
        bars.setAttribute('data-st-compare',other);
        var rows=rhyme?rhymePair(bars,other):paintSwap(bars,pair,true);
        var note=rhyme?explain(other):'Change the '+pair.position+' sound. '+swapHint(pair);
        body.appendChild(htmlEl(doc,'p','st-partner-note',note));
        var controls=row(body), status=message(body);
        function listen(btn,speed) {
          status.textContent='';
          hearSwap(btn,pair,rows,speed,function () { status.textContent='Read each word aloud with a partner.'; });
        }
        practiceButton(controls,'compare-words','Hear both',function (b) {listen(b,'words');},'st-audio-btn');
        if (!rhyme) practiceButton(controls,'compare-slow','Sound by sound',function (b) {listen(b,'slow');},'st-audio-btn');
        if (collect) {
          var add=practiceButton(controls,'collect-pair','Add both to list',function () {
            collect([word,other]);
            status.textContent='Both words are on the list. '+soundList.length+' of 24 selected.';
            checkList();
          });
          function checkList() {
            var missing=[word,other].filter(function (w) { return soundList.indexOf(w)<0; }).length;
            var full=soundList.length+missing>24;
            add.disabled=full||!missing;
            add.textContent=full?'List limit · 24 words':missing?'Add both to list':'Both on list';
            if (full) status.textContent='Make room in the list for both words first.';
          }
          checkList();
        }
        if (finished) {
          var again=row(body,'st-swap-tools st-swap-help');
          practiceButton(again,'browse-partners','Explore pairs',function () { browse(mode,other); });
          practiceButton(again,'next-pair',rounds[mode].length>1?'Try another':'Try again',function () { play(mode); },'st-btn st-btn-primary');
        }
      }
      function browse(mode,selected,returnFocus) {
        var rhyme=mode==='rhymes';
        selected=selected||initial[mode];
        room.screen('partners','Start with '+word,rhyme?'Rhymes with “'+word+'”':'Change one sound in “'+word+'”',
          rhyme?'Say the words. Listen from the vowel to the end.':'Read each box as one sound. Two sounds stay the same.');
        var tabs=row(body,'st-partner-tabs');
        if (changes && groups.rhymes.length) {
          ['swaps','rhymes'].forEach(function (key) {
            var btn=practiceButton(tabs,'pick-'+key,key==='swaps'?'Change a sound':'Rhymes',function () {
              if (key!==mode) browse(key,null,'pick-'+key);
            });
            btn.setAttribute('aria-pressed',String(key===mode));
          });
        }
        if (rounds[mode].length) {
          practiceButton(tabs,'practice-partner',rhyme?'Find a rhyme':'Try a change',function () { play(mode); },'st-btn st-btn-primary');
        }
        if (!tabs.childNodes.length) tabs.remove();
        compare(mode,selected,false);
        var menu=row(body,'st-partner-menu');
        (rhyme?['rhymes']:places).forEach(function (key) {
          if (!groups[key].length) return;
          var line=row(menu,'st-partner-line');
          var title=rhyme?'Choose a rhyme':key.charAt(0).toUpperCase()+key.slice(1)+' sound';
          line.appendChild(htmlEl(doc,'strong','',title));
          var buttons=row(line,'st-choose-pair');
          groups[key].forEach(function (other) {
            var pick=practiceButton(buttons,'select-partner',other,function () {
              if (selected!==other) browse(mode,other,'compare-words');
              body.querySelector('[data-st-practice="compare-words"]').click();
            },'st-mini-pill');
            pick.setAttribute('data-st-partner',other);
            pick.setAttribute('aria-pressed',String(other===selected));
          });
        });
        if (returnFocus) { var rfBtn = body.querySelector('[data-st-practice="'+returnFocus+'"]'); if (rfBtn && typeof rfBtn.focus === 'function') rfBtn.focus({preventScroll:true}); }
      }
      function play(mode) {
        var set=rounds[mode], pair=set[at[mode]++%set.length];
        if (mode==='rhymes') { hearRhyme(pair);return; }
        room.screen('partner-change','Listen and build','From “'+word+'” to a new word',
          'Listen first. Find the change, then choose the spelling.');
        var panel=row(body,'st-partner-task');
        runSwap(panel,pair,{taskAudio:!options.offlineStudent || !!soundBookIds(currentConfig.soundBook).length,complete:function (result) {
          room.screen('partner-check','Change one sound',result.model?'Watch the change':'You made “'+pair.to+'”',
            'Blend the new word. Say a sentence that uses it.');
          compare(mode,pair.to,true);
        }});
        practiceButton(body,'browse-partners','Explore pairs',function () { browse(mode); },'st-btn st-partner-back');
      }
      function hearRhyme(pair) {
        room.screen('partner-hear','Listen for the ending','Which word rhymes with “'+word+'”?',
          'Play each pair. Listen for the same vowel and all the sounds after it.');
        var order=shuffle([pair.to,pair.foil],rng);
        var chart=row(body,'st-rhyme-options'), tools=row(body), status=message(body);
        var labels=[],shown=false;
        function reveal() {
          stopKokoroVoice(win);
          shown=true;
          labels.forEach(function (span,i) { span.textContent=order[i]; });
          show.hidden=true;
          status.textContent='Read each pair with a partner. Do the endings sound the same?';
        }
        function result(model) {
          room.screen('partner-check','Words that rhyme',model?'Hear a rhyme':'You found the rhyme',
            'Say “'+word+'” and “'+pair.to+'” together. Can you think of another rhyme?');
          compare('rhymes',pair.to,true);
        }
        order.forEach(function (other,i) {
          var letter=i?'B':'A', part=row(chart,'st-rhyme-option');
          var words=row(part,'st-rhyme-clue');
          var left=htmlEl(doc,'span','',word), right=htmlEl(doc,'span','','?');
          labels.push(right);
          words.appendChild(left);
          words.appendChild(htmlEl(doc,'span','st-rhyme-dot','·'));
          words.appendChild(right);
          practiceButton(part,'listen-rhyme','Hear '+letter,function (b) {
            status.textContent='';
            hearSwap(b,{from:word,to:other},[left,right],'words',function () {
              reveal(); status.textContent='The recording is unavailable. Read the pairs together.';
            });
          },'st-audio-btn');
          practiceButton(part,'choose-rhyme','Pick '+letter,function (b) {
            stopKokoroVoice(win);
            if (other===pair.to) { result(false);return; }
            b.setAttribute('data-st-retry','1');
            var same=bank.shapes[word].onset===bank.shapes[other].onset;
            status.textContent=(same?'The beginnings match. ':'')+
              'The vowels sound different. Try the other pair.'+(shown?' Say “'+word+'” first.':'');
          });
        });
        var show=practiceButton(tools,'show-rhymes','Show words',function () {
          reveal(); var cBtn = chart.querySelector('button'); if (cBtn && typeof cBtn.focus === 'function') cBtn.focus({preventScroll:true});
        });
        practiceButton(tools,'model-rhyme','Show me how',function () { result(true); });
        practiceButton(tools,'browse-partners','Explore pairs',function () { browse('rhymes'); });
      }
      browse(changes?'swaps':'rhymes');
    }

    function buildSoundShelf() {
      var shelf = htmlEl(doc, 'details', 'st-sound-shelf');
      shelf.setAttribute('data-st-sound-shelf', '1');
      var lesson = !!options.offlineStudent;
      var words = lesson ? run.words.filter(function (w) {
        return !!soundTiles(w).length || !!safeAudioUri(currentConfig.audioClips && currentConfig.audioClips[w]);
      }) : Object.keys(TRAIL_SPELLINGS);
      var labels = Object.keys(SOUND_GUIDES);
      var alphabet = 'abcdefghijklmnopqrstuvwxyz'.split('');
      if (lesson) {
        labels = labels.filter(function (key) { return words.some(function (w) { return soundLabels(w).indexOf(key) >= 0; }); });
        alphabet = alphabet.filter(function (key) { return run.words.some(function (w) { return w.indexOf(key) >= 0; }); });
      }
      var summary = htmlEl(doc, 'summary', 'st-shelf-summary', lesson ? 'Explore the sounds in this lesson' : 'Explore the sound bank');
      summary.appendChild(htmlEl(doc, 'span', '', labels.length + ' sound guides · ' + words.length.toLocaleString('en-US') + ' words'));
      shelf.appendChild(summary);
      var built = false;
      shelf.addEventListener('toggle', function () {
        if (!shelf.open) { stopKokoroVoice(win); return; }
        if (built) return;
        built = true;
        var workspace = htmlEl(doc, 'div', 'st-listening-table');
        var browser = htmlEl(doc, 'div', 'st-word-browser');
        var activeSound = '', page = 0;
        shelf.appendChild(workspace);
        if (words.length) workspace.appendChild(browser);
        var guide = htmlEl(doc, 'div', 'st-guide-panel');
        var groups = htmlEl(doc, 'div', 'st-sound-groups');
        function chooseSound(label, word) {
          Array.prototype.forEach.call(groups.querySelectorAll('[data-st-guide-select]'), function (el) {
            el.setAttribute('aria-pressed', String(el.getAttribute('data-st-guide-select') === label));
          });
          guide.textContent = '';
          var anchor = SOUND_GUIDES[label].key;
          var head = htmlEl(doc, 'div', 'st-anchor-head');
          var picture = htmlEl(doc, 'button', 'st-anchor-picture');
          picture.type = 'button'; picture.setAttribute('aria-label', 'Hear the word ' + anchor);
          picture.addEventListener('click', function () { playGuide(label, picture, 'word'); });
          picture.appendChild(buildSoundPicture(doc, anchor));
          head.appendChild(picture);
          var lead = htmlEl(doc, 'div', 'st-anchor-caption');
          lead.appendChild(htmlEl(doc, 'h3', 'st-title', soundExample(label)));
          lead.appendChild(htmlEl(doc, 'p', 'st-copy', SOUND_GUIDES[label].say));
          if (word && word !== anchor) {
            var match = soundTiles(word).find(function (t) { return t.sounds.indexOf(label) >= 0; });
            if (match) {
              var hint = htmlEl(doc, 'p', 'st-shared-sound', 'Hear it in ');
              hint.appendChild(doc.createTextNode(word.slice(0, match.at)));
              hint.appendChild(htmlEl(doc, 'strong', '', match.text));
              hint.appendChild(doc.createTextNode(word.slice(match.at + match.text.length) + '.'));
              lead.appendChild(hint);
            }
          }
          head.appendChild(lead); guide.appendChild(head);
          var buttons = htmlEl(doc, 'div', 'st-btn-row');
          buttons.appendChild(guideButton(label, 'Hear sound', 'sound'));
          buttons.appendChild(guideButton(label, 'Hear example', 'word'));
          buttons.appendChild(guideButton(label, 'Practice with me', 'model'));
          appendSoundComparison(label, guide, buttons);
          var find = htmlEl(doc, 'button', 'st-btn', 'Find words with this sound');
          find.type = 'button';
          find.setAttribute('data-st-filter-sound', label);
          find.addEventListener('click', function () {
            stopKokoroVoice(win);
            search.value = '';
            activeSound = label;
            page = 0; listWords(); search.focus();
          });
          buttons.appendChild(find);
          guide.appendChild(buttons);
        }
        if (labels.length) {
          workspace.appendChild(guide);
          shelf.appendChild(htmlEl(doc, 'p', 'st-guide-instruction', 'Choose an example. Listen, try the sound, then say the word.'));
          GUIDE_GROUPS.forEach(function (group) {
            var keys = group[1].split(' ').filter(function (key) { return labels.indexOf(key) >= 0; });
            if (!keys.length) return;
            var row = htmlEl(doc, 'div', 'st-guide-row');
            row.appendChild(htmlEl(doc, 'h4', '', group[0]));
            keys.forEach(function (key) {
              var b = htmlEl(doc, 'button', 'st-mini-pill', soundExample(key));
              b.type = 'button';
              b.setAttribute('data-st-guide-select', key);
              b.addEventListener('click', function (ev) {
                chooseSound(key);
                if (activeSound) { activeSound = key; page = 0; listWords(); }
                playGuide(key, b, 'sound');
                if (ev.detail && guide.scrollIntoView && guide.getBoundingClientRect().top < 0) guide.scrollIntoView({ block: 'nearest' });
              });
              row.appendChild(b);
            });
            groups.appendChild(row);
          });
          shelf.appendChild(groups);
          chooseSound(labels[0]);
        }
        if (alphabet.length) {
          var letters = htmlEl(doc, 'div', 'st-guide-row st-letter-row');
          letters.appendChild(htmlEl(doc, 'h4', '', 'Letter names'));
          alphabet.forEach(function (l) {
            var b = htmlEl(doc, 'button', 'st-mini-pill', l);
            b.type = 'button';
            b.setAttribute('aria-label', 'Hear letter ' + l);
            b.setAttribute('data-st-letter', l);
            b.addEventListener('click', function () { playPhonemeTile(l, b, ''); });
            letters.appendChild(b);
          });
          if (labels.length === Object.keys(SOUND_GUIDES).length) groups.appendChild(letters);
          else shelf.appendChild(letters);
        }
        if (!words.length) return;
        var search = htmlEl(doc, 'input', 'st-sound-search');
        search.type = 'search';
        search.placeholder = 'Try sh, rain or book';
        search.maxLength = 24;
        var label = htmlEl(doc, 'label', 'st-search-label', 'Find a recorded word or spelling');
        label.appendChild(search);
        browser.appendChild(label);
        var controls = htmlEl(doc, 'div', 'st-bank-filters');
        function bankSelect(id, caption, choices) {
          var wrap = htmlEl(doc, 'label', '', caption);
          var select = htmlEl(doc, 'select', 'st-bank-select');
          select.setAttribute('data-st-bank-filter', id);
          choices.forEach(function (item) {
            var option = htmlEl(doc, 'option', '', item[1]);
            option.value = item[0]; select.appendChild(option);
          });
          select.addEventListener('change', function () { stopKokoroVoice(win); page = 0; listWords(); });
          wrap.appendChild(select); controls.appendChild(wrap);
          return select;
        }
        var topicLists = Object.create(null);
        var availableTopics = Object.keys(CLASSROOM_TOPICS).filter(function (name) {
          var set = new Set(CLASSROOM_TOPICS[name].split(' '));
          if (lesson && !words.some(function (w) { return set.has(w); })) return false;
          topicLists[name] = set;
          return true;
        });
        var topic = bankSelect('topic', 'Classroom topic', [['','All topics']].concat(
          availableTopics.map(function (name) { return [name, name]; })
        ));
        topic.parentNode.className = 'st-bank-topic';
        topic.parentNode.hidden = !availableTopics.length;
        var position = bankSelect('where', 'Position', [['','Anywhere'],['start','At the start'],['inside','Inside'],['end','At the end']]);
        var beats = bankSelect('syllables', 'Syllables', [['','Any'],['1','1'],['2','2'],['3','3'],['4','4 or more']]);
        var number = bankSelect('sounds', 'Sounds', [['','Any'],['1','1'],['2','2'],['3','3'],['4','4'],['5','5'],['6','6 or more']]);
        var features = bankSelect('practice', 'Practice', [
          ['','All words'],['sentence','Read in a sentence'],['sense','Homophones'],['double','Two or more letters, one sound'],
          ['change','Change one sound'],['rhyme','Find a rhyme'],
          ['pair','Two sounds on one tile'],['quiet','Silent final e'],['base','Base verbs'],
          ['ed','Past tense with -ed'],['ed-t','-ed as in jumped'],['ed-d','-ed as in played'],['ed-id','-ed as in wanted'],
          ['ing','Verbs with -ing'],['double-end','Double the last letter'],['drop-e','Drop e before -ing'],['swap-y','Change y to i']
        ]);
        var helper = htmlEl(doc, 'p', 'st-position-tip');
        browser.appendChild(controls);
        browser.appendChild(helper);
        function atPosition(haystack, needle) {
          var at = haystack.indexOf(needle);
          if (at < 0) return false;
          if (position.value === 'start') return at === 0;
          var n = typeof haystack === 'string' ? needle.length : 1;
          if (position.value === 'end') return haystack.lastIndexOf(needle) === haystack.length - n;
          if (position.value === 'inside') {
            var middle = haystack.indexOf(needle, 1);
            return middle > 0 && middle + n < haystack.length;
          }
          return true;
        }
        function matchesQuery(w, q) {
          if (topic.value && !topicLists[topic.value].has(w)) return false;
          if (!lesson && w !== q && run.words.indexOf(w) < 0 && TRAIL_EXACT_SEARCH.indexOf(w) >= 0) return false;
          if (q && (activeSound ? w.indexOf(q) < 0 : !atPosition(w, q))) return false;
          if (activeSound && !atPosition(soundLabels(w), activeSound)) return false;
          if (beats.value && Math.min(syllableLength(w), 4) !== Number(beats.value)) return false;
          if (number.value && Math.min(soundLabels(w).length, 6) !== Number(number.value)) return false;
          var feature = features.value;
          if (feature === 'change' || feature === 'rhyme') {
            if (!partners) partners=partnerIndex(lesson?words:null);
            var related=partnersFor(w,partners);
            return feature==='rhyme' ? related.rhymes.length>0 : !!(related.first.length||related.middle.length||related.last.length);
          }
          if (feature === 'sentence') return !!TRAIL_LINES[w];
          if (feature === 'sense') return !!MEANING_PAIRS[w];
          if (feature === 'double') return soundTiles(w).some(function (t) { return t.text.length > 1 && t.sounds.length === 1; });
          if (feature === 'pair') return soundTiles(w).some(function (t) { return t.sounds.length === 2; });
          if (feature === 'quiet') return soundTiles(w).some(function (t) { return !t.sounds.length && t.text === 'e' && t.at + 1 === w.length; });
          if (feature === 'base') return verbBases[w] === w;
          if (feature) {
            var form = verbChange(w);
            if (!form) return false;
            if (feature === 'ed' || feature === 'ing') return form.suffix === feature;
            if (feature.indexOf('ed-') === 0) return form.ending === feature.slice(3);
            if (feature === 'double-end') return form.action === 'double';
            if (feature === 'drop-e') return form.action === 'drop-e';
            if (feature === 'swap-y') return form.action === 'y';
          }
          return true;
        }

        var filter = htmlEl(doc, 'button', 'st-mini-pill');
        filter.type = 'button';
        filter.setAttribute('data-st-clear-filter', '1');
        filter.addEventListener('click', function () {
          stopKokoroVoice(win);
          [search, topic, position, beats, number, features].forEach(function (input) { input.value = ''; });
          activeSound = ''; page = 0; listWords(); search.focus();
        });
        browser.appendChild(filter);
        var count = htmlEl(doc, 'p', 'st-shelf-count');
        count.setAttribute('role', 'status');
        var matches = htmlEl(doc, 'div', 'st-word-chips');
        var study = htmlEl(doc, 'div', 'st-study-word');
        var canChoose = !lesson && !pendingItemId && typeof options.onSoundList === 'function';
        var partners;
        function collectPair(pair) {
          var missing=pair.filter(function (word) { return soundList.indexOf(word)<0; });
          if (soundList.length+missing.length>24) return;
          soundList=soundList.concat(missing);
          reviewSelection();
        }
        var selection = htmlEl(doc, 'div', 'st-sound-selection');
        function reviewSelection() {
          selection.textContent = '';
          selection.hidden = !soundList.length;
          var toggle = study.querySelector('[data-st-collect]');
          if (toggle) {
            var word = toggle.getAttribute('data-st-collect');
            var chosen = soundList.indexOf(word) >= 0;
            toggle.textContent = chosen ? 'Remove “' + word + '”' : 'Add “' + word + '” to list';
            toggle.disabled = !chosen && soundList.length >= 24;
          }
          if (!soundList.length) return;
          selection.appendChild(htmlEl(doc, 'strong', '', 'New phonics list · ' + soundList.length + ' of 24'));
          var chips = htmlEl(doc, 'div', 'st-word-chips');
          soundList.forEach(function (item, index) {
            var remove = htmlEl(doc, 'button', 'st-mini-pill', item + ' ×');
            remove.type = 'button';
            remove.setAttribute('aria-label', 'Remove ' + item + ' from the new list');
            remove.addEventListener('click', function () {
              soundList.splice(index, 1);
              reviewSelection();
              var remaining = selection.querySelectorAll('.st-mini-pill');
              (remaining[index] || remaining[index - 1] || search).focus();
              announce(item + ' removed. ' + soundList.length + ' selected.');
            });
            chips.appendChild(remove);
          });
          selection.appendChild(chips);
          var use = htmlEl(doc, 'button', 'st-btn st-btn-primary', 'Use as new phonics trail');
          use.type = 'button';
          use.setAttribute('data-st-action', 'use-sound-list');
          use.addEventListener('click', function () {
            var picked = soundList.slice();
            soundList = [];
            options.onSoundList(picked);
          });
          selection.appendChild(use);
        }
        var pages = htmlEl(doc, 'div', 'st-word-pages');
        var prev = htmlEl(doc, 'button', 'st-mini-pill', 'Previous'), next = htmlEl(doc, 'button', 'st-mini-pill', 'Next');
        next.type = prev.type = 'button';
        prev.setAttribute('aria-label', 'Previous words');
        next.setAttribute('aria-label', 'Next words');
        prev.addEventListener('click', function () { page--; listWords(); if (prev.disabled) next.focus(); });
        next.addEventListener('click', function () { page++; listWords(); if (next.disabled) prev.focus(); });
        pages.appendChild(count); pages.appendChild(prev); pages.appendChild(next);
        browser.appendChild(pages); browser.appendChild(matches); browser.appendChild(study);
        if (canChoose) { browser.appendChild(selection); reviewSelection(); }
        function listWords() {
          var q = search.value.trim().toLowerCase();
          filter.hidden = !(q || activeSound || topic.value || beats.value || number.value || features.value || position.value);
          filter.textContent = 'Clear filters ×';
          helper.textContent = activeSound ? 'Listen for the sound of ' + soundExample(activeSound) + (position.value ? ' ' + position.options[position.selectedIndex].text.toLowerCase() + ' of the word.' : '.') :
            position.value && !q ? 'Type a spelling or pick a sound to use Position.' :
            features.value==='change'||features.value==='rhyme' ? 'Pick a word, then open Word pairs to listen and compare.' : '';
          var found = words.filter(function (w) { return matchesQuery(w, q); });
          if (q) found.sort(function (x, y) { return (x === q ? -1 : y === q ? 1 : x.indexOf(q) - y.indexOf(q)); });
          var start = page * 12, visible = found.slice(start, start + 12);
          prev.disabled = !page;
          next.disabled = start + visible.length >= found.length;
          prev.hidden = next.hidden = found.length <= 12;
          count.textContent = !found.length ? 'No matches. Try a shorter spelling or clear a filter.' :
            (found.length > 12 ? (start + 1) + '–' + (start + visible.length) + ' of ' + found.length.toLocaleString('en-US') : found.length + ' found.');
          matches.textContent = ''; study.textContent = '';
          visible.forEach(function (w) {
            var b = htmlEl(doc, 'button', 'st-word-chip st-word-chip-btn', w);
            b.type = 'button'; b.setAttribute('data-st-study', w);
            b.addEventListener('click', function () {
              Array.prototype.forEach.call(matches.children, function (chip) { chip.setAttribute('aria-pressed', String(chip === b)); });
              study.textContent = '';
              var focus = activeSound || studyNote(w, run.words).label || soundLabels(w)[0];
              if (focus && labels.indexOf(focus) >= 0) chooseSound(focus, w);
              var map = buildSoundBoxesEl(doc, w, 'solved', -1, function (part, button, word, index) {
                var tile = soundTiles(word)[index];
                if (tile && tile.sounds.length === 1 && labels.indexOf(tile.sounds[0]) >= 0) chooseSound(tile.sounds[0], word);
                playPhonemeTile(part, button, word, index);
              }, playPhonemeWave);
              if (activeSound) {
                Array.prototype.forEach.call(map.querySelectorAll('[data-st-phoneme-tile]'), function (tile, i) {
                  if (soundTiles(w)[i].sounds.indexOf(activeSound) >= 0) tile.setAttribute('data-st-sound-match', '1');
                });
              }
              study.appendChild(map);
              if (variableReading(w)) {
                study.appendChild(htmlEl(doc, 'p', 'st-recorded-sense', 'Listen for the beats in this recording. How do you say “' + w + '”? You may hear a different number of beats.'));
              }
              if (RECORDED_SENSES[w] && !safeAudioUri(currentConfig.audioClips && currentConfig.audioClips[w])) {
                study.appendChild(htmlEl(doc, 'p', 'st-recorded-sense', 'Listen for “' + w + '” as in “' + RECORDED_SENSES[w] + '.”'));
              }
              appendSyllableButtons(study, w, currentConfig.audioClips && currentConfig.audioClips[w]);
              if (MEANING_PAIRS[w]) study.appendChild(htmlEl(doc, 'p', 'st-copy', wordStudyNote(MEANING_PAIRS[w].set,w).text));
              if (TRAIL_LINES[w]) appendReadBack(study, { word: w, audioUri: currentConfig.audioClips && currentConfig.audioClips[w] });
              appendWorkshop(study, w, currentConfig.audioClips && currentConfig.audioClips[w]);
              if (!partners) partners=partnerIndex(lesson?words:null);
              var choices=partnersFor(w,partners);
              if (choices.rhymes.length||choices.first.length||choices.middle.length||choices.last.length) {
                practiceButton(study,'word-pairs','Word pairs',function (button) {
                  openPartners(button,w,partners,choices,canChoose?collectPair:null);
                },'st-audio-btn');
              }
              if (canChoose) {
                var collect = htmlEl(doc, 'button', 'st-audio-btn');
                collect.type = 'button';
                collect.setAttribute('data-st-collect', w);
                collect.addEventListener('click', function () {
                  var at = soundList.indexOf(w);
                  if (at >= 0) soundList.splice(at, 1);
                  else if (soundList.length < 24) soundList.push(w);
                  reviewSelection();
                  announce(w + (at >= 0 ? ' removed. ' : ' added. ') + soundList.length + ' selected.');
                });
                study.appendChild(collect);
                reviewSelection();
              }
              playWordAudio(w, currentConfig.audioClips && currentConfig.audioClips[w], b);
            });
            matches.appendChild(b);
          });
        }
        search.addEventListener('input', function () { stopKokoroVoice(win); page = 0; listWords(); });
        listWords();
      });
      return shelf;
    }
    function appendFactAudio(parent, word, mode, missingSlot) {
      var keys = factWords(word, mode, missingSlot);
      if (!keys.length) return;
      var btn = htmlEl(doc, 'button', 'st-audio-btn', mode === 'engine' ? 'Hear number' : ((mode === 'solved' || mode === 'missing') ? 'Hear equation' : 'Hear fact'));
      btn.type = 'button';
      btn.setAttribute('data-st-fact-audio', mode);
      btn.addEventListener('click', function () {
        var done = markPlaying(btn);
        withVoiceBank(function (bank) {
          var clips = clipsForKeys(bank.words, keys);
          if (!clips.length) {
            if (mode === 'missing') {
              speakWithHeartFast(keys.join(' '), done, function () { done(); audioNote.textContent = 'Read this fact together. A recording is missing.'; });
              return;
            }
            done(); audioNote.textContent = 'Read this fact together. A recording is missing.'; return;
          }
          playKokoroSequence(win, clips, 40, done);
        });
      });
      parent.appendChild(btn);
    }
    function playVocabClip(kind, word, btn) {
      var done = markPlaying(btn);
      withVoiceBank(function () {
        var uri = kind === 'def' ? lookupVocabDef(win, word) : lookupVocabExample(win, word);
        if (!uri) { done(); announce('No pre-recorded ' + (kind === 'def' ? 'meaning' : 'example') + ' clip yet for "' + word + '".'); return; }
        playRecordedAudioUri(win, uri, done);
        announce('Played ' + (kind === 'def' ? 'meaning' : 'example') + ' for ' + word);
      }, [], null, ['examples']);
    }
    function playWordSentence(word, btn) {
      var done = markPlaying(btn);
      withVoiceBank(function () {
        var uri = lookupWordSentence(win, word);
        if (!uri) { done(); announce('No pre-recorded sentence clip yet for "' + word + '".'); return; }
        playRecordedAudioUri(win, uri, done);
        announce('Played sentence for ' + word);
      }, [], null, ['examples']);
    }
    function playMorphExplain(word, btn) {
      var done = markPlaying(btn);
      withVoiceBank(function () {
        var uri = lookupMorphExplain(win, word);
        if (!uri) { done(); announce('No pre-recorded word-parts clip yet for "' + word + '".'); return; }
        playRecordedAudioUri(win, uri, done);
        announce('Played word parts for ' + word);
      }, [], null, ['examples']);
    }
    function pickPraiseKey() {
      var idx = (records.length + sceneIdx + trialIdx) % PRAISE_CUE_KEYS.length;
      return PRAISE_CUE_KEYS[idx];
    }
    function pickRetryKey() {
      var idx = Math.max(0, trialResponses.length - 1 + trialIdx) % RETRY_CUE_KEYS.length;
      return RETRY_CUE_KEYS[idx];
    }
    function homePack() { return HOME_ENCOURAGEMENT[currentConfig.homeLang] || null; }
    function activeSeason() {
      return getActiveSeason(cottage.seasonPref || 'auto');
    }
    function activeWeather() {
      if (cottage.weatherPref && cottage.weatherPref !== 'auto') {
        for (var i = 0; i < WEATHER_MOODS.length; i++) if (WEATHER_MOODS[i].id === cottage.weatherPref) return WEATHER_MOODS[i];
      }
      return run.weather;
    }
    function taskSlotForTrial(trial, subject, effScene) {
      if (subject === 'math') return 'taskMath';
      if (subject === 'vocab') return (trial && trial.activity === 'vocab_build') ? 'taskSpell' : 'taskMeaning';
      if (trial && (trial.activity === 'plank_build' || trial.activity === 'missing_letter' || trial.activity === 'orthography')) return 'taskSpell';
      if (isStop3(effScene)) return 'taskSpell';
      if (effScene === 'crates' || (trial && (trial.activity === 'sound_sort' || trial.activity === 'pattern_match'))) return 'taskSort';
      if (effScene === 'train' || (trial && trial.soundBlendFallback)) return 'taskBlend';
      return 'taskSwap';
    }
    function appendBilingual(parent, slotKey) {
      var pack = homePack(); if (!pack) return;
      var effKey = (slotKey === 'retry' && run && run.subject === 'math' && pack.retryMath) ? 'retryMath' : slotKey;
      if (!pack[effKey]) return;
      var line = htmlEl(doc, 'p', 'st-bilingual-line', pack[effKey]);
      line.setAttribute('dir', pack.dir || 'ltr');
      line.setAttribute('lang', currentConfig.homeLang);
      line.setAttribute('data-st-bilingual', currentConfig.homeLang);
      line.setAttribute('data-st-bilingual-slot', effKey);
      parent.appendChild(line);
    }
    function appendBilingualAction(btn, actionKey) {
      if (!btn || !actionKey) return btn;
      var pack = homePack();
      var tr = pack && pack.actions && pack.actions[actionKey];
      if (!tr) return btn;
      var sep = doc.createTextNode(' \u00b7 ');
      var sub = htmlEl(doc, 'span', 'st-bi-sub', tr);
      sub.setAttribute('dir', pack.dir || 'ltr');
      sub.setAttribute('lang', currentConfig.homeLang);
      sub.setAttribute('data-st-bi-action', actionKey);
      btn.appendChild(sep);
      btn.appendChild(sub);
      return btn;
    }
    var motionQuery = win.matchMedia && win.matchMedia('(prefers-reduced-motion: reduce)');
    var flight = null, shadowFlight = null;
    function stopFlight() {
      if (flight) flight.cancel();
      if (shadowFlight) shadowFlight.cancel();
      shadowFlight = null;
      flight = null;
      if (motionQuery && motionQuery.removeEventListener) motionQuery.removeEventListener('change', stopFlight);
    }
    function applyUdlAttrs() {
      var effRate = resolveAudioRate(udl);
      var sharedSlow = getSharedUdlSlowRate(win);
      if (sharedSlow < 1 && effRate > sharedSlow) effRate = sharedSlow;
      var effFont = normalizeReadFont(udl.readFont);
      rootEl.setAttribute('data-st-calm', udl.calm ? '1' : '0');
      rootEl.setAttribute('data-st-reduced-motion', udl.reducedMotion ? '1' : '0');
      rootEl.setAttribute('data-st-large-print', udl.largePrint ? '1' : '0');
      rootEl.setAttribute('data-st-slow-audio', effRate < 1 ? '1' : '0');
      rootEl.setAttribute('data-st-audio-rate', String(effRate));
      rootEl.setAttribute('data-st-font', effFont);
      rootEl.setAttribute('data-st-text-spacing', udl.textSpacing ? '1' : '0');
      rootEl.setAttribute('data-st-dusk', udl.duskMode ? '1' : '0');
      rootEl.setAttribute('data-st-season', activeSeason().id);
      rootEl.setAttribute('data-st-board', udl.boardView ? '1' : '0');
      rootEl.setAttribute('data-st-focus-guide', udl.focusGuide ? '1' : '0');
      rootEl.setAttribute('data-st-vowel-tint', udl.vowelTint ? '1' : '0');
      rootEl.setAttribute('data-st-cpa-fade', udl.cpaFade ? '1' : '0');
      if (doc && doc.body && doc.body.classList && doc.body.classList.contains('st-student')) {
        doc.body.setAttribute('data-st-dusk', udl.duskMode ? '1' : '0');
        doc.body.setAttribute('data-st-font', effFont);
      }
      if (win) {
        win.__stDefaultAudioRate = effRate;
        if (win.__stActiveVoice) {
          win.__stActiveVoice.playbackRate = effRate;
          try { win.__stActiveVoice.preservesPitch = true; } catch (_) {}
        }
      }
      if (udl.calm || udl.reducedMotion) stopFlight();
    }
    // Start at the previous stone or the picked apple. The SVG's resting position
    // is always the new location, including on paper and with motion disabled.
    function animateProgress(sceneArt) {
      stopFlight();
      if (udl.calm || udl.reducedMotion || (motionQuery && motionQuery.matches)) return;
      var actor = sceneArt.querySelector('[data-st-from-x]');
      if (!actor || !actor.animate) return;
      var dx = Number(actor.getAttribute('data-st-from-x')), dy = Number(actor.getAttribute('data-st-from-y'));
      var fruit = actor.classList.contains('st-apple-arc'), frames = [], shadow = [];
      for (var i = 0; i <= 18; i++) {
        var t = i / 18;
        var x = dx * (1 - t), y = dy * (1 - t) - 4 * (fruit ? 34 : 40) * t * (1 - t);
        if (!fruit) shadow.push({ offset:t*0.84, transform:'translate(' + x + 'px,' + dy*(1-t) + 'px) scale(' + (1-1.28*t*(1-t)) + ')', opacity:0.28-0.59*t*(1-t) });
        frames.push({ offset: t * 0.84, transform: 'translate(' + x + 'px,' + y + 'px) rotate(' + ((fruit ? -36 : -7) * Math.sin(t * Math.PI)) + 'deg)' });
      }
      frames.push({ offset: 0.92, transform: 'translate(0,-3px) rotate(1deg)' }, { offset: 1, transform: 'translate(0,0) rotate(0deg)' });
      if (!fruit && actor.previousSibling && actor.previousSibling.animate) {
        actor.previousSibling.setAttribute('class','st-walk-shadow');
        shadow.push({offset:1,transform:'translate(0,0) scale(1)',opacity:0.28});
        shadowFlight = actor.previousSibling.animate(shadow,{duration:630,easing:'linear'});
      }
      flight = actor.animate(frames, { duration: fruit ? 730 : 630, easing: 'linear' });
      flight.onfinish = stopFlight;
      if (motionQuery && motionQuery.addEventListener) motionQuery.addEventListener('change', stopFlight);
    }

    function walkJourney(map) {
      stopFlight();
      if (udl.calm || udl.reducedMotion || (motionQuery && motionQuery.matches)) return;
      var track = map.querySelector('.st-route-trace'), actor = map.querySelector('.st-atlas-walker');
      if (!actor || !actor.animate || !track || !track.getTotalLength || !track.getPointAtLength) return;
      var length = track.getTotalLength(), end = track.getPointAtLength(length), path = [];
      for (var n = 0; n <= 44; n++) {
        var t = n / 44, here = track.getPointAtLength(length * t);
        var bob = Math.abs(Math.sin(4 * Math.PI * t));
        path.push({ transform: 'translate(' + (here.x - end.x) + 'px,' + (here.y - end.y - bob * 8) + 'px) rotate(' + (Math.sin(4 * Math.PI * t) * 5) + 'deg)' });
      }
      flight = actor.animate(path, { duration: 1450, easing: 'ease-in-out' });
      flight.onfinish = stopFlight;
      if (motionQuery && motionQuery.addEventListener) motionQuery.addEventListener('change', stopFlight);
    }
    function openShortcutsDialog(opener) {
      var room = practiceRoom(opener, P12_STUDIO_COPY.shortcutsGuide.dialogTitle);
      room.dialog.classList.add('st-shortcuts-dialog');
      room.dialog.setAttribute('data-st-shortcuts-dialog', '1');
      room.screen('shortcuts', 'Guide', P12_STUDIO_COPY.shortcutsGuide.dialogTitle, P12_STUDIO_COPY.shortcutsGuide.subtitle);
      room.body.appendChild(buildShortcutsGuideContent(doc, P12_STUDIO_COPY.shortcutsGuide));
    }

    function syncDailyGoalsBar() {
      var bar = stage.querySelector('[data-st-daily-goals="1"]');
      if (!bar) return;
      var cozyNow = computeDailyCozyGoals(cottage);
      var titleEl = bar.querySelector('.st-daily-goals-title');
      if (titleEl) titleEl.textContent = 'Today\u2019s cozy goals (' + cozyNow.doneCount + '/3)';
      var headEl = bar.querySelector('.st-daily-goals-head');
      if (headEl && cozyNow.complete && !headEl.querySelector('[data-st-daily-complete="1"]')) {
        var subOld = headEl.querySelector('.st-daily-goals-sub');
        if (subOld && subOld.parentNode) subOld.parentNode.removeChild(subOld);
        var donePill = htmlEl(doc, 'span', 'st-pill st-daily-complete-pill', '\u2605 Cozy day complete!');
        donePill.setAttribute('data-st-daily-complete', '1');
        headEl.appendChild(donePill);
      }
      var labels = { trail: 'Walk a trail', story: 'Read or listen', explore: 'Explore map or stars' };
      ['trail', 'story', 'explore'].forEach(function (k) {
        var btn = bar.querySelector('[data-st-daily-goal="' + k + '"]');
        if (!btn) return;
        var isD = !!cozyNow[k];
        btn.setAttribute('data-st-done', isD ? '1' : '0');
        if (btn.classList) btn.classList.toggle('is-done', isD);
        btn.textContent = (isD ? '\u2713 ' : '\u25cb ') + labels[k];
      });
    }

    function openWordWallDialog(opener) {
      var room = practiceRoom(opener, 'My Word Wall & Flashcards');
      room.dialog.classList.add('st-wordwall-dialog');
      room.dialog.setAttribute('data-st-wordwall-dialog', '1');
      var masteredList = collectMasteredWords(cottage);
      var trickyObj = collectActiveTrickyWords(cottage, run, !!options.offlineStudent);
      var trickyList = [];
      trickyObj.keys.forEach(function (sk) {
        (trickyObj.bySubj[sk] || []).forEach(function (w) { if (trickyList.indexOf(w) < 0) trickyList.push(w); });
      });
      var lessonList = (Array.isArray(run.words) ? run.words : []).slice(0, 24);
      function shelfWords(list) {
        return run.villageStudy ? Object.assign({},run,{words:list}) : list;
      }
      function shelfEntry(word) {
        if (run.villageStudy && run.subject !== 'math') {
          var match = VILLAGE_STUDIES[run.villageStudy][run.subject].words.find(function (row) { return row[0] === word; });
          if (match) return { def:match[1], line:run.subject === 'vocab' ? match[2].replace('___',word) : '', village:true };
        }
        return lookupStoryGlossaryEntry(word);
      }
      function shelfMath(word) {
        if (trailClock(word)) return villageMath({village:'bram',word:word,stop:0});
        return run.villageStudy && run.subject === 'math' && lessonList.indexOf(word) >= 0 ?
          villageMath({village:run.villageStudy,word:word,stop:0}) : null;
      }
      function shelfPicture(parent,t,solved) {
        var clock = t.board.kind === 'bram';
        var value = clock ? t.board.step : solved ? villageBoardModel(t).answer : 0;
        var svg = villageDiagram(doc,t,value,clock);
        if (clock) svg.setAttribute('aria-label',clockClue(value));
        svg.setAttribute('data-st-study-model',t.board.kind);
        parent.appendChild(svg);
      }
      var deckAll = [], seenDeck = Object.create(null);
      function pushDeck(list, bucket) {
        list.forEach(function (w) {
          var cleanW = cleanStr(w, 40);
          var key = cleanW.toLowerCase();
          if (!cleanW || PROTO_BLOCK[key]) return;
          if (!seenDeck[key]) {
            seenDeck[key] = { word: cleanW, buckets: Object.create(null) };
            deckAll.push(seenDeck[key]);
          }
          seenDeck[key].buckets[bucket] = true;
        });
      }
      pushDeck(lessonList, 'lesson');
      pushDeck(masteredList, 'mastered');
      pushDeck(trickyList, 'tricky');

      var activeFilter = 'all', studyMode = 'flip', cardIdx = 0, flipped = false, shuffleTick = 0;
      var quizSolved = false, quizTried = Object.create(null), quizVisualOpen = false;
      var matchRound = 0, matchBoard = null, matchOpenIds = [], matchMatchedKeys = Object.create(null), matchMismatchIds = [];
      var buildState = null, buildVisualOpen = false;
      var sessionOrder = deckAll.map(function (c) { return c.word.toLowerCase(); });
      var sessionGotIt = Object.create(null);
      var sessionAgain = Object.create(null);
      function filteredDeck() {
        var out = [];
        sessionOrder.forEach(function (k) {
          var rec = seenDeck[k];
          if (!rec) return;
          if (activeFilter === 'all' || !!rec.buckets[activeFilter]) out.push(rec);
        });
        return out;
      }
      function resetQuizTurn() {
        quizSolved = false;
        quizTried = Object.create(null);
        quizVisualOpen = false;
      }
      function buildMatchBoardForList(list, roundNum) {
        var isMathDeck = list.some(function (c) { return !!parseMathFact(c.word); });
        var isClockDeck = list.some(function (c) { return !!trailClock(c.word); }) &&
          (!isMathDeck || !!trailClock(list[0].word));
        var isFractionDeck = !isClockDeck && list.some(function (c) { return !!trailFraction(c.word); }) &&
          (!isMathDeck || !!trailFraction(list[0].word));
        var pairs = [];
        var usedKeys = Object.create(null);
        var usedMathAns = Object.create(null);
        function tryAddMatchPair(rawWord) {
          if (pairs.length >= 4) return;
          var wStr = cleanStr(rawWord, 40), lowKey = wStr.toLowerCase();
          if (!wStr || PROTO_BLOCK[lowKey] || usedKeys[lowKey]) return;
          var mf = parseMathFact(wStr), time = trailClock(wStr), frac = trailFraction(wStr);
          if (isClockDeck) {
            if (!time) return;
            usedKeys[lowKey] = true;
            pairs.push({key:lowKey,word:wStr,isMath:true,aLabel:time.word,bLabel:clockName(time.step)});
          } else if (isFractionDeck) {
            if (!frac) return;
            var eqF = equivalentParts(frac);
            var valKey = (frac.n / frac.d).toFixed(4);
            if (usedMathAns[valKey]) return;
            usedKeys[lowKey] = true;
            usedMathAns[valKey] = true;
            pairs.push({ key: lowKey, word: frac.word, isMath: true, isFraction: true, aLabel: frac.word, bLabel: readFractionNames(frac.word) + ' (= ' + eqF.n + '/' + eqF.d + ')' });
          } else if (isMathDeck) {
            if (!mf) return;
            var ansKey = String(mf.answer);
            if (usedMathAns[ansKey]) return;
            usedKeys[lowKey] = true;
            usedMathAns[ansKey] = true;
            pairs.push({ key: lowKey, word: wStr, isMath: true, aLabel: mf.expr, bLabel: '= ' + mf.answer });
          } else {
            if (mf || frac) return;
            usedKeys[lowKey] = true;
            var gl = shelfEntry(lowKey);
            var pat = detectPhonicsPattern(lowKey);
            var tiles = soundTiles(lowKey);
            var sent = TRAIL_LINES && TRAIL_LINES[lowKey];
            var clueLabel = '';
            if (gl && gl.def) clueLabel = cleanStr(gl.def, 64);
            else if (sent) clueLabel = cleanStr(sent.replace(new RegExp('\\b' + wStr.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b', 'gi'), '_____'), 64);
            else clueLabel = (pat ? pat : 'Word match') + (tiles.length ? (' \u00b7 ' + tiles.length + ' sounds') : '');
            pairs.push({ key: lowKey, word: wStr, isMath: false, aLabel: wStr, bLabel: clueLabel });
          }
        }
        var offset = list.length ? ((roundNum * 4) % list.length) : 0;
        for (var i = 0; i < list.length && pairs.length < 4; i++) {
          tryAddMatchPair(list[(offset + i) % list.length].word);
        }
        var padWords = isClockDeck ? ['3:00','4:30','7:00','12:30'] : isFractionDeck
          ? ['1/2', '1/3', '3/4', '2/5', '5/6', '3/8']
          : isMathDeck
          ? ['6 + 4', '8 + 6', '15 - 7', '9 + 6', '12 - 5', '7 + 9']
          : ['ship', 'chip', 'glacier', 'frog', 'stream', 'lantern'];
        for (var p = 0; p < padWords.length && pairs.length < 4; p++) tryAddMatchPair(padWords[p]);
        var cards = [];
        pairs.forEach(function (pr, idx) {
          cards.push({ id: 'a-' + idx, pairKey: pr.key, word: pr.word, kind: 'word', isMath: pr.isMath, isFraction: !!pr.isFraction, text: pr.aLabel });
          cards.push({ id: 'b-' + idx, pairKey: pr.key, word: pr.word, kind: 'clue', isMath: pr.isMath, isFraction: !!pr.isFraction, text: pr.bLabel });
        });
        var sM = hashSeed('ww-match-' + roundNum + '-' + pairs.map(function (pr) { return pr.key; }).join('|'));
        for (var si = cards.length - 1; si > 0; si--) {
          sM = (sM * 1664525 + 1013904223) >>> 0;
          var sj = sM % (si + 1);
          var tmp = cards[si]; cards[si] = cards[sj]; cards[sj] = tmp;
        }
        return { pairs: pairs, cards: cards };
      }
      function resetMatchBoard() {
        matchBoard = null;
        matchOpenIds = [];
        matchMatchedKeys = Object.create(null);
        matchMismatchIds = [];
      }
      function resetBuildTurn() {
        buildState = null;
        buildVisualOpen = false;
      }
      function createBuildStateForWord(wordStr) {
        var low = String(wordStr || '').toLowerCase();
        var mf = parseMathFact(wordStr), clock = trailClock(wordStr), frac = trailFraction(wordStr);
        var expected = [], isMath = false;
        if (clock) {
          isMath = true;
          expected = [String(clock.hour),':',clock.minute ? '30' : '00'];
        } else if (frac) {
          isMath = true;
          expected = [String(frac.n), '/', String(frac.d)];
        } else if (mf) {
          isMath = true;
          var opDisp = mf.op === '-' ? '\u2212' : (mf.op === '*' ? '\u00d7' : (mf.op === '/' ? '\u00f7' : '+'));
          expected = [String(mf.a), opDisp, String(mf.b), '=', String(mf.answer)];
        } else {
          var stiles = soundTiles(low);
          if (stiles.length >= 2) {
            expected = stiles.map(function (t) { return String(t.text || t).toLowerCase(); });
          } else {
            expected = low.replace(/[^a-z']/g, '').split('');
          }
          if (!expected.length) expected = [low];
        }
        var bank = expected.map(function (txt, idx) { return { id: 't-' + idx, text: txt, used: false }; });
        var sB = hashSeed('ww-build-' + low + '-' + cardIdx);
        for (var bi = bank.length - 1; bi > 0; bi--) {
          sB = (sB * 1664525 + 1013904223) >>> 0;
          var bj = sB % (bi + 1);
          var tmpB = bank[bi]; bank[bi] = bank[bj]; bank[bj] = tmpB;
        }
        if (bank.length > 1 && bank.map(function (b) { return b.text; }).join('|') === expected.join('|')) {
          bank.push(bank.shift());
        }
        return { word: wordStr, low: low, isMath: isMath, mf: mf, clock: clock, frac: frac, expected: expected, bank: bank, placedIds: [], solved: false, checkedWrong: false };
      }
      function isBuildAnswerValid(bs) {
        if (!bs || bs.placedIds.length !== bs.expected.length) return false;
        var built = bs.placedIds.map(function (id) {
          var found = bs.bank.filter(function (t) { return t.id === id; })[0];
          return found ? found.text : '';
        });
        if (built.join('|') === bs.expected.join('|')) return true;
        if (bs.isMath && bs.mf && (bs.mf.op === '+' || bs.mf.op === '*') && built.length === 5) {
          return built[0] === bs.expected[2] && built[1] === bs.expected[1] && built[2] === bs.expected[0] && built[3] === '=' && built[4] === bs.expected[4];
        }
        if (!bs.isMath && built.join('').toLowerCase() === bs.expected.join('').toLowerCase()) return true;
        return false;
      }
      room.screen('wordwall', 'Study Shelf', 'My Word Wall & Flashcards (' + deckAll.length + ')', 'Flip flashcards, try Quick Quiz (keys 1\u20134), play Match Pairs, Spell & Build with tiles, or print your 3-in-1 classroom station pack.');

      var modeBar = htmlEl(doc, 'div', 'st-wordwall-modes');
      modeBar.setAttribute('data-st-ww-modes', '1');
      modeBar.setAttribute('role', 'group');
      modeBar.setAttribute('aria-label', 'Word Wall study mode');
      var flipModeBtn = htmlEl(doc, 'button', 'st-btn st-ww-mode-btn', 'Flip cards');
      flipModeBtn.type = 'button'; flipModeBtn.setAttribute('data-st-ww-mode', 'flip'); flipModeBtn.setAttribute('aria-pressed', 'true');
      var quizModeBtn = htmlEl(doc, 'button', 'st-btn st-ww-mode-btn', 'Quick quiz');
      quizModeBtn.type = 'button'; quizModeBtn.setAttribute('data-st-ww-mode', 'quiz'); quizModeBtn.setAttribute('aria-pressed', 'false');
      var matchModeBtn = htmlEl(doc, 'button', 'st-btn st-ww-mode-btn', 'Match pairs');
      matchModeBtn.type = 'button'; matchModeBtn.setAttribute('data-st-ww-mode', 'match'); matchModeBtn.setAttribute('aria-pressed', 'false');
      var buildModeBtn = htmlEl(doc, 'button', 'st-btn st-ww-mode-btn', 'Spell & build');
      buildModeBtn.type = 'button'; buildModeBtn.setAttribute('data-st-ww-mode', 'build'); buildModeBtn.setAttribute('aria-pressed', 'false');
      function setStudyMode(nextMode) {
        if (studyMode === nextMode) return;
        studyMode = nextMode;
        flipped = false;
        resetQuizTurn();
        resetBuildTurn();
        if (studyMode === 'match') resetMatchBoard();
        flipModeBtn.setAttribute('aria-pressed', String(studyMode === 'flip'));
        quizModeBtn.setAttribute('aria-pressed', String(studyMode === 'quiz'));
        matchModeBtn.setAttribute('aria-pressed', String(studyMode === 'match'));
        buildModeBtn.setAttribute('aria-pressed', String(studyMode === 'build'));
        paintCard();
        announce(studyMode === 'quiz'
          ? 'Quick quiz mode. Pick the matching answer using buttons or keys 1 to 4.'
          : (studyMode === 'match'
            ? 'Match pairs mode. Flip any two cards at your own pace to pair words with their clues.'
            : (studyMode === 'build' ? 'Spell and build mode. Tap tiles in order to build each word or equation.' : 'Flip cards mode.')));
      }
      flipModeBtn.addEventListener('click', function () { setStudyMode('flip'); });
      quizModeBtn.addEventListener('click', function () { setStudyMode('quiz'); });
      matchModeBtn.addEventListener('click', function () { setStudyMode('match'); });
      buildModeBtn.addEventListener('click', function () { setStudyMode('build'); });
      modeBar.appendChild(flipModeBtn);
      modeBar.appendChild(quizModeBtn);
      modeBar.appendChild(matchModeBtn);
      modeBar.appendChild(buildModeBtn);
      wireRovingArrowKeys(modeBar, '.st-ww-mode-btn');
      room.body.appendChild(modeBar);

      var filterBar = htmlEl(doc, 'div', 'st-wordwall-filters');
      filterBar.setAttribute('role', 'group');
      filterBar.setAttribute('aria-label', 'Filter flashcards');
      var filterSpecs = [
        { id: 'all', label: 'All (' + deckAll.length + ')' },
        { id: 'lesson', label: 'Current lesson (' + deckAll.filter(function (c) { return !!c.buckets.lesson; }).length + ')' },
        { id: 'mastered', label: 'Mastered (' + deckAll.filter(function (c) { return !!c.buckets.mastered; }).length + ')' },
        { id: 'tricky', label: 'Practice again (' + deckAll.filter(function (c) { return !!c.buckets.tricky; }).length + ')' }
      ];
      var filterBtns = [];
      filterSpecs.forEach(function (sp) {
        var b = htmlEl(doc, 'button', 'st-mini-pill st-ww-filter-btn', sp.label);
        b.type = 'button';
        b.setAttribute('data-st-ww-filter', sp.id);
        b.setAttribute('aria-pressed', String(activeFilter === sp.id));
        b.addEventListener('click', function () {
          activeFilter = sp.id; cardIdx = 0; flipped = false; resetQuizTurn(); resetMatchBoard(); resetBuildTurn();
          filterBtns.forEach(function (fb) { fb.setAttribute('aria-pressed', String(fb.getAttribute('data-st-ww-filter') === activeFilter)); });
          paintCard();
        });
        filterBtns.push(b);
        filterBar.appendChild(b);
      });
      var sessionPill = htmlEl(doc, 'span', 'st-pill st-ww-session-pill', '');
      sessionPill.setAttribute('data-st-ww-session-pill', '1');
      sessionPill.setAttribute('role', 'status');
      sessionPill.setAttribute('aria-live', 'polite');
      filterBar.appendChild(sessionPill);
      wireRovingArrowKeys(filterBar, '.st-ww-filter-btn');
      room.body.appendChild(filterBar);

      var cardHost = htmlEl(doc, 'div', 'st-wordwall-stage');
      room.body.appendChild(cardHost);

      var navRow = htmlEl(doc, 'div', 'st-btn-row st-wordwall-nav');
      var prevBtn = htmlEl(doc, 'button', 'st-btn', '\u2190 Previous');
      prevBtn.type = 'button'; prevBtn.setAttribute('data-st-ww-prev', '1');
      var countPill = htmlEl(doc, 'span', 'st-pill st-ww-count', '');
      var nextBtn = htmlEl(doc, 'button', 'st-btn', 'Next \u2192');
      nextBtn.type = 'button'; nextBtn.setAttribute('data-st-ww-next', '1');
      var flipBtn = htmlEl(doc, 'button', 'st-btn st-btn-primary', 'Flip card');
      flipBtn.type = 'button'; flipBtn.setAttribute('data-st-ww-flip', '1');
      var shuffleBtn = htmlEl(doc, 'button', 'st-btn', 'Shuffle deck');
      shuffleBtn.type = 'button'; shuffleBtn.setAttribute('data-st-ww-shuffle', '1');
      var printFcBtn = htmlEl(doc, 'button', 'st-btn', 'Print cut-out flashcards (.html)');
      printFcBtn.type = 'button'; printFcBtn.setAttribute('data-st-practice', 'print-flashcards');
      var printBingoBtn = htmlEl(doc, 'button', 'st-btn', 'Print partner Bingo (.html)');
      printBingoBtn.type = 'button'; printBingoBtn.setAttribute('data-st-practice', 'print-bingo');
      var printWsBtn = htmlEl(doc, 'button', 'st-btn', 'Print word search (.html)');
      printWsBtn.type = 'button'; printWsBtn.setAttribute('data-st-practice', 'print-wordsearch');
      var printStationBtn = htmlEl(doc, 'button', 'st-btn', 'Print 3-in-1 station pack (.html)');
      printStationBtn.type = 'button'; printStationBtn.setAttribute('data-st-practice', 'print-station-pack');
      printFcBtn.addEventListener('click', function () {
        var list = filteredDeck().map(function (c) { return c.word; });
        if (!list.length) return;
        var html = buildPrintableFlashcardsHtml(shelfWords(list), doc, { title: run.title || 'My Word Wall Flashcards', subject: run.subject, homeLang: currentConfig.homeLang });
        if (html) {
          triggerOfflineHtmlDownload(win, doc, 'wordwright-flashcards.html', html);
          announce('Saved printable cut-out flashcards (' + list.length + ' cards).');
        }
      });
      printBingoBtn.addEventListener('click', function () {
        var list = filteredDeck().map(function (c) { return c.word; });
        if (!list.length) return;
        var html = buildPrintableBingoHtml(shelfWords(list), doc, { title: run.title || 'My Word Wall Partner Bingo', subject: run.subject, homeLang: currentConfig.homeLang });
        if (html) {
          triggerOfflineHtmlDownload(win, doc, 'wordwright-partner-bingo.html', html);
          announce('Saved printable Partner Study Bingo boards.');
        }
      });
      printWsBtn.addEventListener('click', function () {
        var list = filteredDeck().map(function (c) { return c.word; });
        if (!list.length) return;
        var html = buildPrintableWordSearchHtml(shelfWords(list), doc, { title: run.title || 'My Word Wall Word Search', subject: run.subject, homeLang: currentConfig.homeLang });
        if (html) {
          triggerOfflineHtmlDownload(win, doc, 'wordwright-word-search.html', html);
          announce('Saved printable Word Search puzzle.');
        }
      });
      printStationBtn.addEventListener('click', function () {
        var list = filteredDeck().map(function (c) { return c.word; });
        if (!list.length) return;
        var html = buildPrintableStationPackHtml(shelfWords(list), doc, { title: run.title || 'My Word Wall Study Station Packet', subject: run.subject, homeLang: currentConfig.homeLang });
        if (html) {
          triggerOfflineHtmlDownload(win, doc, 'wordwright-study-station-pack.html', html);
          announce('Saved 3-in-1 Study Station Packet (Flashcards, Partner Bingo & Word Search).');
        }
      });
      shuffleBtn.addEventListener('click', function () {
        if (sessionOrder.length <= 1) return;
        shuffleTick += 1;
        var before = sessionOrder.join('|');
        var sNum = (shuffleTick * 2654435761 + sessionOrder.length * 1013904223) >>> 0;
        for (var si = sessionOrder.length - 1; si > 0; si--) {
          sNum = (sNum * 1664525 + 1013904223) >>> 0;
          var sj = sNum % (si + 1);
          var tmp = sessionOrder[si]; sessionOrder[si] = sessionOrder[sj]; sessionOrder[sj] = tmp;
        }
        if (sessionOrder.join('|') === before) sessionOrder.push(sessionOrder.shift());
        cardIdx = 0; flipped = false; resetQuizTurn(); resetMatchBoard(); resetBuildTurn();
        maybeChime('step');
        paintCard();
        announce('Deck shuffled. Showing card 1 of ' + filteredDeck().length + '.');
      });
      prevBtn.addEventListener('click', function () {
        var list = filteredDeck(); if (!list.length) return;
        cardIdx = (cardIdx - 1 + list.length) % list.length; flipped = false; resetQuizTurn(); resetBuildTurn(); paintCard();
      });
      nextBtn.addEventListener('click', function () {
        var list = filteredDeck(); if (!list.length) return;
        cardIdx = (cardIdx + 1) % list.length; flipped = false; resetQuizTurn(); resetBuildTurn(); paintCard();
      });
      flipBtn.addEventListener('click', function () {
        if (studyMode !== 'flip') return;
        flipped = !flipped; paintCard();
        announce(flipped ? 'Showing back of card.' : 'Showing front of card.');
      });
      navRow.appendChild(prevBtn);
      navRow.appendChild(countPill);
      navRow.appendChild(nextBtn);
      navRow.appendChild(flipBtn);
      navRow.appendChild(shuffleBtn);
      room.body.appendChild(navRow);

      var printsTray = htmlEl(doc, 'div', 'st-wordwall-prints');
      printsTray.setAttribute('data-st-wordwall-prints', '1');
      printsTray.setAttribute('role', 'group');
      printsTray.setAttribute('aria-label', 'Printable Word Wall sheets');
      printsTray.appendChild(htmlEl(doc, 'span', 'st-wordwall-prints-lbl', 'Print for desk or partner:'));
      var printsBtns = htmlEl(doc, 'div', 'st-btn-row st-wordwall-prints-row');
      printsBtns.appendChild(printFcBtn);
      printsBtns.appendChild(printBingoBtn);
      printsBtns.appendChild(printWsBtn);
      printsBtns.appendChild(printStationBtn);
      printsTray.appendChild(printsBtns);
      room.body.appendChild(printsTray);

      function updateSessionPill(list) {
        if (!list.length) { sessionPill.hidden = true; return; }
        var readyCount = list.filter(function (c) { return !!sessionGotIt[c.word.toLowerCase()]; }).length;
        sessionPill.hidden = false;
        if (readyCount === list.length) {
          sessionPill.textContent = '\u2605 Deck ready (' + readyCount + '/' + list.length + ')';
          sessionPill.classList.add('is-complete');
        } else {
          sessionPill.textContent = 'Self-check: ' + readyCount + '/' + list.length + ' ready';
          sessionPill.classList.remove('is-complete');
        }
      }

      function buildQuizChoices(item, list) {
        var w = item.word, low = w.toLowerCase();
        var mf = parseMathFact(w), time = trailClock(w), frac = trailFraction(w);
        var optsArr = [];
        if (time) {
          var offsets = [0,1,-1,2];
          var choices = shuffle(offsets.map(function (n) { return timeAt(time.step+n); }),mulberry32(hashSeed('clock-quiz-'+w+'-'+cardIdx)));
          return { answer:time.word,choices:choices,isMath:true,clock:time };
        }
        if (frac) {
          var fOpts = [frac.word];
          [frac.n - 1, frac.n + 1, frac.d - frac.n, 0, frac.d].forEach(function (cnt) {
            var candF = cnt + '/' + frac.d;
            if (cnt >= 0 && cnt <= frac.d && fOpts.length < 4 && fOpts.indexOf(candF) < 0) fOpts.push(candF);
          });
          if (fOpts.length < 4 && frac.d < 8) {
            var altUp = frac.n + '/' + (frac.d + 1);
            if (fOpts.indexOf(altUp) < 0) fOpts.push(altUp);
          }
          if (fOpts.length < 4 && frac.d > 2) {
            var altDn = frac.n + '/' + (frac.d - 1);
            if (fOpts.indexOf(altDn) < 0) fOpts.push(altDn);
          }
          var fChoices = shuffle(fOpts, mulberry32(hashSeed('frac-quiz-' + w + '-' + cardIdx)));
          return { answer: frac.word, choices: fChoices, isMath: true, frac: frac };
        }
        if (mf) {
          var ans = Number(mf.answer);
          optsArr.push(String(ans));
          var deltas = [1, -1, 2, -2, 10, -10, 3, 4, 5];
          for (var di = 0; di < deltas.length && optsArr.length < 4; di++) {
            var cand = ans + deltas[di];
            if (cand >= 0 && optsArr.indexOf(String(cand)) < 0) optsArr.push(String(cand));
          }
          var targetVal = String(ans);
          var seedM = hashSeed('ww-quiz-m-' + w + '-' + cardIdx);
          for (var mi = optsArr.length - 1; mi > 0; mi--) {
            seedM = (seedM * 1664525 + 1013904223) >>> 0;
            var mj = seedM % (mi + 1);
            var mt = optsArr[mi]; optsArr[mi] = optsArr[mj]; optsArr[mj] = mt;
          }
          return { answer: targetVal, choices: optsArr, isMath: true, mf: mf };
        }
        optsArr.push(w);
        var seenOpt = Object.create(null);
        seenOpt[low] = true;
        list.forEach(function (other) {
          if (optsArr.length >= 4) return;
          var ow = other.word, oLow = ow.toLowerCase();
          if (seenOpt[oLow] || parseMathFact(ow) || trailClock(ow) || trailFraction(ow)) return;
          seenOpt[oLow] = true;
          optsArr.push(ow);
        });
        var fallbackDistractors = ['ship', 'chip', 'frog', 'pond', 'stream', 'lantern', 'glacier', 'beacon'];
        for (var fi = 0; fi < fallbackDistractors.length && optsArr.length < 4; fi++) {
          var fw = fallbackDistractors[fi];
          if (!seenOpt[fw]) { seenOpt[fw] = true; optsArr.push(fw); }
        }
        var seedW = hashSeed('ww-quiz-w-' + low + '-' + cardIdx);
        for (var wi = optsArr.length - 1; wi > 0; wi--) {
          seedW = (seedW * 1664525 + 1013904223) >>> 0;
          var wj = seedW % (wi + 1);
          var wt = optsArr[wi]; optsArr[wi] = optsArr[wj]; optsArr[wj] = wt;
        }
        return { answer: w, choices: optsArr, isMath: false, mf: null };
      }

      function paintCard() {
        var list = filteredDeck();
        updateSessionPill(list);
        cardHost.textContent = '';
        flipBtn.hidden = studyMode !== 'flip';
        prevBtn.hidden = studyMode === 'match';
        nextBtn.hidden = studyMode === 'match';
        countPill.hidden = studyMode === 'match';
        if (!list.length) {
          countPill.textContent = '0 of 0';
          flipBtn.disabled = true; prevBtn.disabled = true; nextBtn.disabled = true; shuffleBtn.disabled = true; printFcBtn.disabled = true; printBingoBtn.disabled = true; printWsBtn.disabled = true; printStationBtn.disabled = true;
          cardHost.appendChild(htmlEl(doc, 'p', 'st-copy', 'No cards in this group yet. Finish a trail errand to collect mastered words here!'));
          return;
        }
        if (cardIdx >= list.length) cardIdx = 0;
        flipBtn.disabled = false; prevBtn.disabled = list.length <= 1; nextBtn.disabled = list.length <= 1; shuffleBtn.disabled = list.length <= 1; printFcBtn.disabled = false; printBingoBtn.disabled = false; printWsBtn.disabled = false; printStationBtn.disabled = false;
        countPill.textContent = (cardIdx + 1) + ' of ' + list.length;
        flipBtn.textContent = flipped ? 'Show front' : 'Flip card';

        if (studyMode === 'match') {
          if (!matchBoard) matchBoard = buildMatchBoardForList(list, matchRound);
          var matchedCount = Object.keys(matchMatchedKeys).length;
          var totalPairs = matchBoard.pairs.length;
          var allMatched = matchedCount >= totalPairs;
          var mWrap = htmlEl(doc, 'div', 'st-flashcard st-ww-match-wrap');
          mWrap.setAttribute('data-st-ww-match-board', '1');
          var mHead = htmlEl(doc, 'div', 'st-flashcard-head');
          mHead.appendChild(htmlEl(doc, 'span', 'st-pill', 'Match Pairs \u00b7 ' + matchedCount + ' of ' + totalPairs + ' matched'));
          if (allMatched) mHead.appendChild(htmlEl(doc, 'span', 'st-pill st-fc-mastered', '\u2605 All pairs matched!'));
          mWrap.appendChild(mHead);

          var mGrid = htmlEl(doc, 'div', 'st-ww-match-grid');
          mGrid.setAttribute('role', 'group');
          mGrid.setAttribute('aria-label', 'Memory match cards');
          matchBoard.cards.forEach(function (mc, idx) {
            var isMatched = !!matchMatchedKeys[mc.pairKey];
            var isMismatch = matchMismatchIds.indexOf(mc.id) >= 0;
            var isOpen = isMatched || isMismatch || matchOpenIds.indexOf(mc.id) >= 0;
            var stateName = isMatched ? 'matched' : (isMismatch ? 'mismatch' : (isOpen ? 'open' : 'down'));
            var btn = htmlEl(doc, 'button', 'st-btn st-ww-match-card is-' + stateName);
            btn.type = 'button';
            btn.setAttribute('data-st-ww-match-card', mc.id);
            btn.setAttribute('data-st-match-pair', mc.pairKey);
            btn.setAttribute('data-st-match-state', stateName);
            btn.setAttribute('aria-pressed', String(isOpen));
            btn.disabled = isMatched;
            if (isOpen) {
              btn.appendChild(htmlEl(doc, 'span', 'st-ww-match-tag', mc.kind === 'word' ? (mc.isFraction ? 'Fraction' : (mc.isMath ? 'Fact' : 'Word')) : (mc.isFraction ? 'Name' : (mc.isMath ? 'Answer' : 'Clue'))));
              btn.appendChild(htmlEl(doc, 'span', 'st-ww-match-text', mc.text));
              btn.setAttribute('aria-label', 'Card ' + (idx + 1) + ', ' + mc.text + (isMatched ? ', matched' : ''));
            } else {
              btn.appendChild(htmlEl(doc, 'span', 'st-ww-match-num', String(idx + 1)));
              btn.appendChild(htmlEl(doc, 'span', 'st-ww-match-back-lbl', 'Tap to flip'));
              btn.setAttribute('aria-label', 'Card ' + (idx + 1) + ', face down, tap to flip');
            }
            btn.addEventListener('click', function () {
              if (matchMatchedKeys[mc.pairKey]) return;
              if (matchMismatchIds.length) {
                if (matchMismatchIds.indexOf(mc.id) >= 0) {
                  matchMismatchIds = [];
                  paintCard();
                  var refocusSame = cardHost.querySelector('[data-st-ww-match-card="' + mc.id + '"]');
                  if (refocusSame && typeof refocusSame.focus === 'function') refocusSame.focus({ preventScroll: true });
                  return;
                }
                matchMismatchIds = [];
              }
              if (matchOpenIds.indexOf(mc.id) >= 0) return;
              if (mc.kind === 'word') playCollection([mc.word], btn);
              matchOpenIds.push(mc.id);
              if (matchOpenIds.length === 2) {
                var firstCard = matchBoard.cards.filter(function (c) { return c.id === matchOpenIds[0]; })[0];
                var secondCard = matchBoard.cards.filter(function (c) { return c.id === matchOpenIds[1]; })[0];
                if (firstCard && secondCard && firstCard.pairKey === secondCard.pairKey && firstCard.kind !== secondCard.kind) {
                  matchMatchedKeys[firstCard.pairKey] = true;
                  sessionGotIt[firstCard.pairKey] = true;
                  delete sessionAgain[firstCard.pairKey];
                  matchOpenIds = [];
                  var doneNow = Object.keys(matchMatchedKeys).length >= matchBoard.pairs.length;
                  maybeChime(doneNow ? 'complete' : 'step');
                  paintCard();
                  var targetFocus = doneNow
                    ? cardHost.querySelector('[data-st-ww-match-new="1"]')
                    : cardHost.querySelector('[data-st-ww-match-card]:not(:disabled)');
                  if (targetFocus && typeof targetFocus.focus === 'function') targetFocus.focus({ preventScroll: true });
                  announce(doneNow ? ('Matched ' + firstCard.word + '! All ' + matchBoard.pairs.length + ' pairs matched!') : ('Matched ' + firstCard.word + '!'));
                } else {
                  matchMismatchIds = matchOpenIds.slice();
                  matchOpenIds = [];
                  paintCard();
                  var clrEl = cardHost.querySelector('[data-st-ww-match-clear="1"]');
                  if (clrEl && typeof clrEl.focus === 'function') clrEl.focus({ preventScroll: true });
                  announce('Not a pair yet. Read both cards, then tap Flip back or pick your next card.');
                }
              } else {
                paintCard();
                var curFocus = cardHost.querySelector('[data-st-ww-match-card="' + mc.id + '"]');
                if (curFocus && typeof curFocus.focus === 'function') curFocus.focus({ preventScroll: true });
              }
            });
            mGrid.appendChild(btn);
          });
          mWrap.appendChild(mGrid);

          var mStatus = htmlEl(doc, 'div', 'st-ww-match-footer');
          mStatus.setAttribute('role', 'status');
          mStatus.setAttribute('aria-live', 'polite');
          if (allMatched) {
            mStatus.appendChild(htmlEl(doc, 'p', 'st-copy', 'Wonderful work! Every pair on this board is matched and marked ready.'));
            var newRoundBtn = htmlEl(doc, 'button', 'st-btn st-btn-primary', 'New round');
            newRoundBtn.type = 'button'; newRoundBtn.setAttribute('data-st-ww-match-new', '1');
            newRoundBtn.addEventListener('click', function () {
              matchRound += 1;
              resetMatchBoard();
              maybeChime('step');
              paintCard();
              var firstBtn = cardHost.querySelector('[data-st-ww-match-card]');
              if (firstBtn && typeof firstBtn.focus === 'function') firstBtn.focus({ preventScroll: true });
              announce('Started a fresh Match Pairs round.');
            });
            mStatus.appendChild(newRoundBtn);
          } else if (matchMismatchIds.length) {
            mStatus.appendChild(htmlEl(doc, 'p', 'st-copy', 'Not a pair yet — take your time reading both cards, then tap Flip back or tap another card.'));
            var clearBtn = htmlEl(doc, 'button', 'st-btn', 'Flip back');
            clearBtn.type = 'button'; clearBtn.setAttribute('data-st-ww-match-clear', '1');
            clearBtn.addEventListener('click', function () {
              matchMismatchIds = [];
              paintCard();
              var firstOpen = cardHost.querySelector('[data-st-ww-match-card]:not(:disabled)');
              if (firstOpen && typeof firstOpen.focus === 'function') firstOpen.focus({ preventScroll: true });
            });
            mStatus.appendChild(clearBtn);
          } else {
            mStatus.appendChild(htmlEl(doc, 'p', 'st-copy', 'Untimed memory match: tap any two cards to pair each word or fact with its match.'));
          }
          mWrap.appendChild(mStatus);
          cardHost.appendChild(mWrap);
          return;
        }

        var item = list[cardIdx];
        var w = item.word, low = w.toLowerCase();
        var mf = parseMathFact(w), sceneMath = shelfMath(w), clock = trailClock(w), frac = trailFraction(w);
        var hearLabel = clock ? 'Hear time' : frac ? 'Hear fraction' : mf ? 'Hear fact' : 'Hear word';

        if (studyMode === 'build') {
          if (!buildState || buildState.low !== low) buildState = createBuildStateForWord(w);
          var bs = buildState;
          var bCard = htmlEl(doc, 'div', 'st-flashcard st-ww-build-card');
          bCard.setAttribute('data-st-ww-build', '1');
          bCard.setAttribute('data-st-ww-build-word', w);
          var bHead = htmlEl(doc, 'div', 'st-flashcard-head');
          bHead.appendChild(htmlEl(doc, 'span', 'st-pill', frac ? 'Build a fraction' : clock ? 'Build a time' : bs.isMath ? 'Spell & Build \u00b7 Equation Builder' : 'Spell & Build \u00b7 Tile Spelling'));
          if (sessionGotIt[low]) bHead.appendChild(htmlEl(doc, 'span', 'st-pill st-fc-mastered', '\u2713 Ready'));
          bCard.appendChild(bHead);

          var bPrompt = htmlEl(doc, 'div', 'st-ww-quiz-prompt');
          if (clock) {
            bPrompt.appendChild(htmlEl(doc,'p','st-ww-quiz-clue','Build the time shown. Put the hour first, then the two dots and the minutes.'));
            shelfPicture(bPrompt,sceneMath,false);
          } else if (frac) {
            bPrompt.appendChild(htmlEl(doc, 'p', 'st-ww-quiz-clue', 'Build the fraction shown by the striped bar. Put the striped parts first, then / and all equal parts.'));
            bPrompt.appendChild(fractionStrip(doc, frac.n, frac.d, 'Fraction bar'));
          } else if (bs.isMath) {
            bPrompt.appendChild(htmlEl(doc, 'p', 'st-ww-quiz-clue', 'Build the equation that equals ' + bs.mf.answer + ' using the tiles below.'));
          } else {
            var bGl = shelfEntry(low);
            var bClue = '';
            if (bGl && bGl.def) bClue = 'Meaning clue: ' + bGl.def;
            else if (TRAIL_LINES && TRAIL_LINES[low]) bClue = 'Sentence clue: ' + TRAIL_LINES[low].replace(new RegExp('\\b' + w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b', 'gi'), '_____');
            else bClue = 'Listen with Hear word and tap each tile in sound order (' + bs.expected.length + ' tiles).';
            bPrompt.appendChild(htmlEl(doc, 'p', 'st-ww-quiz-clue', bClue));
          }
          var bToolRow = htmlEl(doc, 'div', 'st-btn-row st-ww-quiz-tools');
          var bHearBtn = htmlEl(doc, 'button', 'st-audio-btn', hearLabel);
          bHearBtn.type = 'button'; bHearBtn.setAttribute('data-st-ww-hear', '1');
          bHearBtn.addEventListener('click', function () { playCollection([w], bHearBtn); });
          bToolRow.appendChild(bHearBtn);
          if (bs.isMath && !clock && !frac) {
            var bVisBtn = htmlEl(doc, 'button', 'st-btn', buildVisualOpen ? 'Hide visual' : 'Picture it');
            bVisBtn.type = 'button'; bVisBtn.setAttribute('data-st-ww-build-vis', '1');
            bVisBtn.setAttribute('aria-pressed', String(buildVisualOpen));
            bVisBtn.addEventListener('click', function () { buildVisualOpen = !buildVisualOpen; paintCard(); });
            bToolRow.appendChild(bVisBtn);
          }
          bPrompt.appendChild(bToolRow);
          if (bs.isMath && !clock && !frac && buildVisualOpen) {
            if (sceneMath) shelfPicture(bPrompt,sceneMath,bs.solved);
            else appendMathVisual(doc, bPrompt, w, bs.solved ? 'solved' : 'retry');
          }
          bCard.appendChild(bPrompt);

          var slotRow = htmlEl(doc, 'div', 'st-ww-build-slots');
          slotRow.setAttribute('data-st-ww-build-slots', '1');
          slotRow.setAttribute('aria-label', 'Built tiles');
          for (var si = 0; si < bs.expected.length; si++) {
            var pid = bs.placedIds[si];
            var pTile = pid ? bs.bank.filter(function (t) { return t.id === pid; })[0] : null;
            var isNextSlot = !bs.solved && si === bs.placedIds.length;
            var slotEl = htmlEl(doc, 'span', 'st-ww-build-slot' + (pTile ? ' is-filled' : '') + (isNextSlot ? ' is-next' : '') + (bs.solved ? ' is-solved' : ''), pTile ? pTile.text : '_');
            slotEl.setAttribute('data-st-ww-slot', String(si));
            slotRow.appendChild(slotEl);
          }
          bCard.appendChild(slotRow);

          var bankRow = htmlEl(doc, 'div', 'st-ww-build-bank');
          bankRow.setAttribute('role', 'group');
          bankRow.setAttribute('aria-label', 'Available tiles');
          bs.bank.forEach(function (tile) {
            var tBtn = htmlEl(doc, 'button', 'st-btn st-ww-tile-btn' + (tile.used ? ' is-used' : ''), tile.text);
            tBtn.type = 'button';
            tBtn.setAttribute('data-st-ww-tile', tile.id);
            tBtn.setAttribute('data-st-ww-tile-text', tile.text);
            tBtn.disabled = bs.solved || tile.used;
            tBtn.addEventListener('click', function () {
              if (bs.solved || tile.used || bs.placedIds.length >= bs.expected.length) return;
              tile.used = true;
              bs.placedIds.push(tile.id);
              bs.checkedWrong = false;
              if (!bs.isMath && typeof playPhonemeTile === 'function') playPhonemeTile(tile.text, tBtn, bs.low);
              if (bs.placedIds.length === bs.expected.length) {
                if (isBuildAnswerValid(bs)) {
                  bs.solved = true;
                  sessionGotIt[low] = true;
                  delete sessionAgain[low];
                  var allBuilt = list.every(function (c) { return !!sessionGotIt[c.word.toLowerCase()]; });
                  maybeChime(allBuilt ? 'complete' : 'step');
                  paintCard();
                  var nb = cardHost.querySelector('[data-st-ww-build-next="1"]') || nextBtn;
                  if (nb && typeof nb.focus === 'function') nb.focus({ preventScroll: true });
                  announce(allBuilt ? ('Built ' + w + '! Every card in this deck is ready!') : ('Built ' + w + '! Marked ready.'));
                  return;
                } else {
                  bs.checkedWrong = true;
                  sessionAgain[low] = true;
                  paintCard();
                  var undoEl = cardHost.querySelector('[data-st-ww-build-undo="1"]');
                  if (undoEl && typeof undoEl.focus === 'function') undoEl.focus({ preventScroll: true });
                  announce('Not quite in order yet. Tap Undo or Peek next tile to check.');
                  return;
                }
              }
              paintCard();
              var nextAvail = cardHost.querySelector('[data-st-ww-tile]:not(:disabled)');
              if (nextAvail && typeof nextAvail.focus === 'function') nextAvail.focus({ preventScroll: true });
            });
            bankRow.appendChild(tBtn);
          });
          bCard.appendChild(bankRow);

          var bActions = htmlEl(doc, 'div', 'st-btn-row st-ww-build-tools');
          var undoBtn = htmlEl(doc, 'button', 'st-btn', 'Undo');
          undoBtn.type = 'button'; undoBtn.setAttribute('data-st-ww-build-undo', '1');
          undoBtn.disabled = bs.solved || bs.placedIds.length === 0;
          undoBtn.addEventListener('click', function () {
            if (bs.solved || !bs.placedIds.length) return;
            var lastId = bs.placedIds.pop();
            bs.bank.forEach(function (t) { if (t.id === lastId) t.used = false; });
            bs.checkedWrong = false;
            paintCard();
            var focusT = cardHost.querySelector('[data-st-ww-tile="' + lastId + '"]') || cardHost.querySelector('[data-st-ww-tile]:not(:disabled)');
            if (focusT && typeof focusT.focus === 'function') focusT.focus({ preventScroll: true });
          });
          var clrBuildBtn = htmlEl(doc, 'button', 'st-btn', 'Clear');
          clrBuildBtn.type = 'button'; clrBuildBtn.setAttribute('data-st-ww-build-clear', '1');
          clrBuildBtn.disabled = bs.solved || bs.placedIds.length === 0;
          clrBuildBtn.addEventListener('click', function () {
            if (bs.solved) return;
            bs.placedIds = [];
            bs.bank.forEach(function (t) { t.used = false; });
            bs.checkedWrong = false;
            paintCard();
            var firstT = cardHost.querySelector('[data-st-ww-tile]:not(:disabled)');
            if (firstT && typeof firstT.focus === 'function') firstT.focus({ preventScroll: true });
          });
          var peekBtn = htmlEl(doc, 'button', 'st-btn', 'Peek next tile');
          peekBtn.type = 'button'; peekBtn.setAttribute('data-st-ww-build-hint', '1');
          peekBtn.disabled = bs.solved;
          peekBtn.addEventListener('click', function () {
            if (bs.solved) return;
            var nextPos = bs.placedIds.length;
            if (nextPos >= bs.expected.length) {
              // Remove trailing wrong tiles until prefix matches expected
              while (bs.placedIds.length > 0) {
                var idxNow = bs.placedIds.length - 1;
                var curT = bs.bank.filter(function (t) { return t.id === bs.placedIds[idxNow]; })[0];
                if (curT && curT.text === bs.expected[idxNow]) break;
                var rem = bs.placedIds.pop();
                bs.bank.forEach(function (t) { if (t.id === rem) t.used = false; });
              }
              nextPos = bs.placedIds.length;
            }
            var needTxt = bs.expected[nextPos];
            var matchTile = bs.bank.filter(function (t) { return !t.used && t.text === needTxt; })[0];
            if (!matchTile) {
              // Prefix had a misplaced tile earlier; reset and place first tile cleanly
              bs.placedIds = [];
              bs.bank.forEach(function (t) { t.used = false; });
              nextPos = 0;
              needTxt = bs.expected[0];
              matchTile = bs.bank.filter(function (t) { return !t.used && t.text === needTxt; })[0];
            }
            if (matchTile) {
              matchTile.used = true;
              bs.placedIds.push(matchTile.id);
              bs.checkedWrong = false;
              if (bs.placedIds.length === bs.expected.length && isBuildAnswerValid(bs)) {
                bs.solved = true;
                sessionGotIt[low] = true;
                delete sessionAgain[low];
                maybeChime('step');
              }
              paintCard();
              var afterPeek = bs.solved
                ? (cardHost.querySelector('[data-st-ww-build-next="1"]') || nextBtn)
                : (cardHost.querySelector('[data-st-ww-tile]:not(:disabled)') || cardHost.querySelector('[data-st-ww-build-hint="1"]'));
              if (afterPeek && typeof afterPeek.focus === 'function') afterPeek.focus({ preventScroll: true });
              announce('Placed ' + matchTile.text + ' in slot ' + (nextPos + 1) + '.');
            }
          });
          bActions.appendChild(undoBtn);
          bActions.appendChild(clrBuildBtn);
          bActions.appendChild(peekBtn);
          bCard.appendChild(bActions);

          var bFb = htmlEl(doc, 'div', 'st-ww-quiz-feedback');
          bFb.setAttribute('role', 'status');
          bFb.setAttribute('aria-live', 'polite');
          if (bs.solved) {
            bFb.classList.add('is-right');
            bFb.appendChild(htmlEl(doc, 'p', 'st-copy', clock ? sceneMath.explain : frac ? ('\u2713 Awesome! ' + frac.word + ' (' + readFractionNames(frac.word) + ') has ' + frac.n + ' striped of ' + frac.d + ' equal parts.') : bs.isMath ? ('\u2713 Awesome! ' + bs.mf.expr + ' = ' + bs.mf.answer + ' is marked ready.') : ('\u2713 Awesome! You built \u201C' + w + '\u201D cleanly.')));
            if (list.length > 1) {
              var bNextBtn = htmlEl(doc, 'button', 'st-btn st-btn-primary', clock ? 'Next clock' : frac ? 'Next fraction \u2192' : bs.isMath ? 'Next fact \u2192' : 'Next word \u2192');
              bNextBtn.type = 'button'; bNextBtn.setAttribute('data-st-ww-build-next', '1');
              bNextBtn.addEventListener('click', function () {
                var nIdx = (cardIdx + 1) % list.length;
                for (var stpB = 1; stpB <= list.length; stpB++) {
                  var cB = list[(cardIdx + stpB) % list.length];
                  if (!sessionGotIt[cB.word.toLowerCase()]) { nIdx = (cardIdx + stpB) % list.length; break; }
                }
                cardIdx = nIdx; resetBuildTurn(); paintCard();
                var fTile = cardHost.querySelector('[data-st-ww-tile]:not(:disabled)') || nextBtn;
                if (fTile && typeof fTile.focus === 'function') fTile.focus({ preventScroll: true });
              });
              bFb.appendChild(bNextBtn);
            }
          } else if (bs.checkedWrong) {
            bFb.classList.add('is-hint');
            bFb.appendChild(htmlEl(doc, 'p', 'st-copy', clock ? sceneMath.hint : frac ? 'Almost! Put the striped parts first, then /, then all equal parts.' : bs.isMath ? 'Almost! Check the numbers and symbol order, then tap Undo or Peek next tile.' : 'Almost! Tap Hear word to check the sounds in order, then tap Undo or Peek next tile.'));
          }
          if (bFb.childNodes.length) bCard.appendChild(bFb);
          cardHost.appendChild(bCard);
          return;
        }

        if (studyMode === 'quiz') {
          var qData = buildQuizChoices(item, list);
          var qCard = htmlEl(doc, 'div', 'st-flashcard st-ww-quiz-card');
          qCard.setAttribute('data-st-ww-quiz', '1');
          qCard.setAttribute('data-st-ww-quiz-word', w);
          var qHead = htmlEl(doc, 'div', 'st-flashcard-head');
          qHead.appendChild(htmlEl(doc, 'span', 'st-pill', 'Quick Quiz \u00b7 Pick the match (keys 1\u20134)'));
          if (sessionGotIt[low]) qHead.appendChild(htmlEl(doc, 'span', 'st-pill st-fc-mastered', '\u2713 Ready'));
          qCard.appendChild(qHead);

          var qPromptWrap = htmlEl(doc, 'div', 'st-ww-quiz-prompt');
          if (sceneMath) {
            qPromptWrap.appendChild(htmlEl(doc,'p','st-ww-quiz-clue',sceneMath.prompt));
            shelfPicture(qPromptWrap,sceneMath,quizSolved);
          } else if (qData.frac) {
            qPromptWrap.appendChild(htmlEl(doc, 'p', 'st-ww-quiz-clue', 'Which fraction of this bar is striped?'));
            qPromptWrap.appendChild(fractionStrip(doc, qData.frac.n, qData.frac.d, 'Fraction bar'));
          } else if (qData.isMath) {
            qPromptWrap.appendChild(htmlEl(doc, 'h3', 'st-flashcard-word', qData.mf.expr + ' = ?'));
          } else {
            var glEntry = shelfEntry(low);
            var clueStr = '';
            if (glEntry && glEntry.def) {
              clueStr = 'Meaning clue: ' + glEntry.def;
            } else if (TRAIL_LINES && TRAIL_LINES[low]) {
              var maskedSent = TRAIL_LINES[low].replace(new RegExp('\\b' + w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b', 'gi'), '_____');
              clueStr = 'Sentence clue: ' + maskedSent;
            } else {
              var qPat = detectPhonicsPattern(low);
              var qTiles = soundTiles(low);
              clueStr = 'Listen closely and match the word' + (qPat ? (' (' + qPat + ')') : '') + (qTiles.length ? (' \u00b7 ' + qTiles.length + ' sounds') : '') + '.';
            }
            qPromptWrap.appendChild(htmlEl(doc, 'p', 'st-ww-quiz-clue', clueStr));
          }
          var qToolRow = htmlEl(doc, 'div', 'st-btn-row st-ww-quiz-tools');
          var qHearBtn = htmlEl(doc, 'button', 'st-audio-btn', hearLabel);
          qHearBtn.type = 'button'; qHearBtn.setAttribute('data-st-ww-hear', '1');
          qHearBtn.addEventListener('click', function () { playCollection([w], qHearBtn); });
          qToolRow.appendChild(qHearBtn);
          if (qData.isMath && !sceneMath && !qData.frac) {
            var qVisBtn = htmlEl(doc, 'button', 'st-btn', quizVisualOpen ? 'Hide visual' : 'Picture it');
            qVisBtn.type = 'button'; qVisBtn.setAttribute('data-st-ww-quiz-vis', '1');
            qVisBtn.setAttribute('aria-pressed', String(quizVisualOpen));
            qVisBtn.addEventListener('click', function () { quizVisualOpen = !quizVisualOpen; paintCard(); });
            qToolRow.appendChild(qVisBtn);
          }
          qPromptWrap.appendChild(qToolRow);
          if (qData.isMath && !sceneMath && !qData.frac && quizVisualOpen) {
            appendMathVisual(doc, qPromptWrap, w, quizSolved ? 'solved' : 'retry');
          }
          qCard.appendChild(qPromptWrap);

          var optGrid = htmlEl(doc, 'div', 'st-ww-quiz-grid');
          optGrid.setAttribute('role', 'group');
          optGrid.setAttribute('aria-label', 'Quiz answer choices');
          qData.choices.forEach(function (choiceVal, ci) {
            var isRight = String(choiceVal).toLowerCase() === String(qData.answer).toLowerCase();
            var wasTried = !!quizTried[choiceVal];
            var optBtn = htmlEl(doc, 'button', 'st-btn st-ww-quiz-opt' + (quizSolved && isRight ? ' is-correct' : ''));
            optBtn.type = 'button';
            optBtn.setAttribute('data-st-ww-quiz-opt', String(choiceVal));
            optBtn.setAttribute('data-st-ww-quiz-idx', String(ci + 1));
            if (wasTried) optBtn.setAttribute('data-st-tried', '1');
            optBtn.disabled = quizSolved || wasTried;
            var kBadge = htmlEl(doc, 'span', 'st-choice-key', String(ci + 1));
            kBadge.setAttribute('aria-hidden', 'true');
            optBtn.appendChild(kBadge);
            optBtn.appendChild(htmlEl(doc, 'span', 'st-ww-quiz-opt-lbl', String(choiceVal)));
            if (wasTried) optBtn.appendChild(htmlEl(doc, 'span', 'st-tried-tag', 'Tried'));
            optBtn.addEventListener('click', function () {
              if (quizSolved) return;
              if (isRight) {
                quizSolved = true;
                sessionGotIt[low] = true;
                delete sessionAgain[low];
                var allDoneQ = list.every(function (c) { return !!sessionGotIt[c.word.toLowerCase()]; });
                maybeChime(allDoneQ ? 'complete' : 'step');
                paintCard();
                var nq = cardHost.querySelector('[data-st-ww-quiz-next="1"]') || nextBtn;
                if (nq && typeof nq.focus === 'function') nq.focus({ preventScroll: true });
                announce(allDoneQ ? ('Nice! ' + w + ' is right. Every card in this deck is ready!') : ('Nice! ' + w + ' is right.'));
              } else {
                quizTried[choiceVal] = true;
                sessionAgain[low] = true;
                paintCard();
                var nextOpt = cardHost.querySelector('[data-st-ww-quiz-opt]:not(:disabled)');
                if (nextOpt && typeof nextOpt.focus === 'function') nextOpt.focus({ preventScroll: true });
                announce('Not quite ' + choiceVal + '. Try another choice.');
              }
            });
            optGrid.appendChild(optBtn);
          });
          qCard.appendChild(optGrid);

          var triedCount = Object.keys(quizTried).length;
          var qFb = htmlEl(doc, 'div', 'st-ww-quiz-feedback');
          qFb.setAttribute('role', 'status');
          qFb.setAttribute('aria-live', 'polite');
          if (quizSolved) {
            qFb.classList.add('is-right');
            qFb.appendChild(htmlEl(doc, 'p', 'st-copy', sceneMath ? sceneMath.explain : qData.frac ? ('\u2713 ' + qData.frac.word + ' (' + readFractionNames(qData.frac.word) + ') \u2014 ' + qData.frac.n + ' of ' + qData.frac.d + ' equal parts are striped.') : qData.isMath ? ('\u2713 ' + qData.mf.expr + ' = ' + qData.mf.answer + ' \u2014 ' + (buildMathStrategyTip(qData.mf.expr, 'solved') || 'Great mental math!')) : ('\u2713 Yes! \u201C' + w + '\u201D is marked ready in your Word Wall.')));
            if (list.length > 1) {
              var qNextBtn = htmlEl(doc, 'button', 'st-btn st-btn-primary', 'Next question \u2192');
              qNextBtn.type = 'button'; qNextBtn.setAttribute('data-st-ww-quiz-next', '1');
              qNextBtn.addEventListener('click', function () {
                var nextI = (cardIdx + 1) % list.length;
                for (var stp = 1; stp <= list.length; stp++) {
                  var candQ = list[(cardIdx + stp) % list.length];
                  if (!sessionGotIt[candQ.word.toLowerCase()]) { nextI = (cardIdx + stp) % list.length; break; }
                }
                cardIdx = nextI; resetQuizTurn(); paintCard();
                var firstQ = cardHost.querySelector('[data-st-ww-quiz-opt]:not(:disabled)') || nextBtn;
                if (firstQ && typeof firstQ.focus === 'function') firstQ.focus({ preventScroll: true });
              });
              qFb.appendChild(qNextBtn);
            }
          } else if (triedCount > 0) {
            qFb.classList.add('is-hint');
            if (qData.frac) {
              qFb.appendChild(htmlEl(doc, 'p', 'st-copy', 'Coach tip: Count all equal parts for the bottom number, and just the striped parts for the top.'));
            } else if (qData.isMath) {
              qFb.appendChild(htmlEl(doc, 'p', 'st-copy', 'Coach tip: ' + (sceneMath ? sceneMath.hint : buildMathStrategyTip(qData.mf.expr, 'retry') || mathExplanation(qData.mf))));
            } else {
              qFb.appendChild(htmlEl(doc, 'p', 'st-copy', 'Coach tip: Tap Hear word again and check the sounds closely!'));
              var qHintTiles = soundTiles(low);
              if (qHintTiles.length) {
                var maskedRow = htmlEl(doc, 'div', 'st-sound-boxes');
                maskedRow.setAttribute('data-st-ww-masked-boxes', '1');
                maskedRow.setAttribute('role', 'img');
                maskedRow.setAttribute('aria-label', qHintTiles.length + ' sound' + (qHintTiles.length === 1 ? '' : 's'));
                for (var mi = 0; mi < qHintTiles.length; mi++) {
                  var mBox = htmlEl(doc, 'span', 'st-sound-box st-ww-masked-box', '\u25cf');
                  mBox.setAttribute('aria-hidden', 'true');
                  maskedRow.appendChild(mBox);
                }
                qFb.appendChild(maskedRow);
                if (triedCount >= 2 && qHintTiles.length > 1) {
                  var firstHint = htmlEl(doc, 'p', 'st-copy', 'First sound clue: Starts with \u201c' + qHintTiles[0].text + '\u201d.');
                  firstHint.setAttribute('data-st-ww-first-sound', '1');
                  qFb.appendChild(firstHint);
                }
              }
            }
          }
          if (qFb.childNodes.length) qCard.appendChild(qFb);
          cardHost.appendChild(qCard);
          return;
        }

        var card = htmlEl(doc, 'div', 'st-flashcard' + (flipped ? ' is-flipped' : ''));
        card.setAttribute('data-st-flashcard', '1');
        card.setAttribute('data-st-flashcard-side', flipped ? 'back' : 'front');
        card.setAttribute('data-st-flashcard-word', w);
        card.addEventListener('click', function (ev) {
          if (ev.target && typeof ev.target.closest === 'function' && ev.target.closest('button, a, input, select, textarea')) return;
          flipped = !flipped; paintCard();
          announce(flipped ? 'Showing back of card.' : 'Showing front of card.');
        });
        var badgeRow = htmlEl(doc, 'div', 'st-flashcard-head');
        badgeRow.appendChild(htmlEl(doc, 'span', 'st-pill', flipped ? 'Back \u00b7 Meaning & Check' : 'Front \u00b7 Read & Say'));
        if (sessionGotIt[low]) badgeRow.appendChild(htmlEl(doc, 'span', 'st-pill st-fc-mastered', '\u2713 Got it!'));
        else if (sessionAgain[low]) badgeRow.appendChild(htmlEl(doc, 'span', 'st-pill st-fc-tricky', '\u21bb Queued to review'));
        else if (item.buckets.mastered) badgeRow.appendChild(htmlEl(doc, 'span', 'st-pill st-fc-mastered', '\u2605 Mastered'));
        else if (item.buckets.tricky) badgeRow.appendChild(htmlEl(doc, 'span', 'st-pill st-fc-tricky', 'Practice again'));
        card.appendChild(badgeRow);

        if (!flipped) {
          var frontMain = htmlEl(doc, 'div', 'st-flashcard-front');
          if (sceneMath) {
            frontMain.appendChild(htmlEl(doc,'p','st-ww-quiz-clue',sceneMath.prompt));
            shelfPicture(frontMain,sceneMath,false);
          } else if (frac) {
            frontMain.appendChild(htmlEl(doc, 'p', 'st-ww-quiz-clue', 'What fraction of this bar is striped?'));
            frontMain.appendChild(fractionStrip(doc, frac.n, frac.d, 'Fraction bar'));
          } else {
            frontMain.appendChild(buildCharmSvg(doc, mf ? 'star' : categoryForWord(low), 34));
            frontMain.appendChild(htmlEl(doc, 'h3', 'st-flashcard-word', mf ? (mf.expr + ' = ?') : w));
          }
          var hearBtn = htmlEl(doc, 'button', 'st-audio-btn', hearLabel);
          hearBtn.type = 'button'; hearBtn.setAttribute('data-st-ww-hear', '1');
          hearBtn.addEventListener('click', function () { playCollection([w], hearBtn); });
          frontMain.appendChild(hearBtn);
          card.appendChild(frontMain);
          if (!mf && !clock && !frac) {
            var tiles = soundTiles(low);
            if (tiles.length) card.appendChild(buildSoundBoxesEl(doc, low, 'solved', -1, playPhonemeTile, playPhonemeWave));
            var syls = getWordSyllables(low);
            if (Array.isArray(syls) && syls.length >= 2) appendSyllableButtons(card, low);
          }
        } else {
          var backMain = htmlEl(doc, 'div', 'st-flashcard-back');
          var entry = shelfEntry(low);
          if (sceneMath) {
            backMain.appendChild(htmlEl(doc,'h3','st-flashcard-word',clock ? w : mf.expr + ' = ' + mf.answer));
            backMain.appendChild(htmlEl(doc,'p','st-copy',sceneMath.explain));
            shelfPicture(backMain,sceneMath,true);
          } else if (frac) {
            var eqFlip = equivalentParts(frac);
            backMain.appendChild(htmlEl(doc, 'h3', 'st-flashcard-word', frac.word + ' \u00b7 ' + readFractionNames(frac.word)));
            backMain.appendChild(htmlEl(doc, 'p', 'st-copy', frac.n + ' of ' + frac.d + ' equal parts are striped. Equivalent fraction: ' + frac.word + ' = ' + eqFlip.n + '/' + eqFlip.d + '.'));
            backMain.appendChild(fractionStrip(doc, frac.n, frac.d, 'Fraction ' + frac.word));
            backMain.appendChild(fractionStrip(doc, eqFlip.n, eqFlip.d, 'Equivalent fraction ' + eqFlip.n + '/' + eqFlip.d));
          } else if (entry && entry.village) {
            backMain.appendChild(htmlEl(doc,'h3','st-flashcard-word',w));
            backMain.appendChild(htmlEl(doc,'p','st-copy',entry.def));
            if (entry.line) backMain.appendChild(htmlEl(doc,'p','st-flashcard-sent',entry.line));
          } else if (mf) {
            backMain.appendChild(htmlEl(doc, 'h3', 'st-flashcard-word', mf.expr + ' = ' + mf.answer));
            backMain.appendChild(htmlEl(doc, 'p', 'st-copy', buildMathStrategyTip(mf.expr, 'solved') || mathExplanation(mf)));
            appendMathVisual(doc, backMain, w, 'solved');
          } else {
            backMain.appendChild(htmlEl(doc, 'h3', 'st-flashcard-word', w));
            var glossCard = appendWordGlossaryCard(doc, backMain, low, { playPhrase: playGlossaryPhrase });
            if (!glossCard) {
              var pat = detectPhonicsPattern(low);
              backMain.appendChild(htmlEl(doc, 'p', 'st-copy', (pat ? ('Pattern: ' + pat + '. ') : '') + 'Say the sounds smoothly and try using \u201C' + w + '\u201D in your own sentence.'));
            }
            if (TRAIL_LINES && TRAIL_LINES[low]) {
              backMain.appendChild(htmlEl(doc, 'p', 'st-flashcard-sent', 'Trail sentence: ' + TRAIL_LINES[low]));
            }
          }
          var checkRow = htmlEl(doc, 'div', 'st-ww-selfcheck');
          checkRow.setAttribute('data-st-ww-selfcheck', '1');
          checkRow.setAttribute('role', 'group');
          checkRow.setAttribute('aria-label', 'Self-check this card');
          var gotBtn = htmlEl(doc, 'button', 'st-btn st-ww-gotit-btn', '\u2713 Got it!');
          gotBtn.type = 'button';
          gotBtn.setAttribute('data-st-ww-gotit', '1');
          gotBtn.setAttribute('aria-pressed', String(!!sessionGotIt[low]));
          gotBtn.addEventListener('click', function () {
            sessionGotIt[low] = true;
            delete sessionAgain[low];
            var curList = filteredDeck();
            var allDone = curList.every(function (c) { return !!sessionGotIt[c.word.toLowerCase()]; });
            maybeChime(allDone ? 'complete' : 'step');
            if (curList.length > 1) {
              var nextIdx = (cardIdx + 1) % curList.length;
              for (var step = 1; step <= curList.length; step++) {
                var cand = curList[(cardIdx + step) % curList.length];
                if (!sessionGotIt[cand.word.toLowerCase()]) { nextIdx = (cardIdx + step) % curList.length; break; }
              }
              cardIdx = nextIdx;
              flipped = false;
            }
            paintCard();
            if (flipBtn && typeof flipBtn.focus === 'function') flipBtn.focus({ preventScroll: true });
            announce(allDone ? ('Marked ' + w + ' ready. Every card in this deck is ready!') : ('Marked ' + w + ' ready. Next card.'));
          });
          var againBtn = htmlEl(doc, 'button', 'st-btn st-ww-again-btn', '\u21bb Practice again');
          againBtn.type = 'button';
          againBtn.setAttribute('data-st-ww-again', '1');
          againBtn.setAttribute('aria-pressed', String(!!sessionAgain[low]));
          againBtn.addEventListener('click', function () {
            sessionAgain[low] = true;
            delete sessionGotIt[low];
            var pos = sessionOrder.indexOf(low);
            if (pos >= 0 && sessionOrder.length > 1) {
              sessionOrder.splice(pos, 1);
              sessionOrder.push(low);
            }
            flipped = false;
            paintCard();
            if (flipBtn && typeof flipBtn.focus === 'function') flipBtn.focus({ preventScroll: true });
            announce('Moved ' + w + ' to the end of the deck for another pass.');
          });
          checkRow.appendChild(gotBtn);
          checkRow.appendChild(againBtn);
          backMain.appendChild(checkRow);
          card.appendChild(backMain);
        }
        cardHost.appendChild(card);
      }
      room.dialog.addEventListener('keydown', function (ev) {
        if (ev.metaKey || ev.altKey || ev.ctrlKey) return;
        var tag = ev.target && ev.target.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
        if (ev.key === 'ArrowRight') { ev.preventDefault(); nextBtn.click(); }
        else if (ev.key === 'ArrowLeft') { ev.preventDefault(); prevBtn.click(); }
        else if ((ev.key === 'f' || ev.key === 'F') && studyMode === 'flip') { ev.preventDefault(); flipBtn.click(); }
        else if (studyMode === 'quiz' && /^[1-4]$/.test(ev.key)) {
          var qOptBtn = cardHost.querySelector('[data-st-ww-quiz-idx="' + ev.key + '"]');
          if (qOptBtn && !qOptBtn.disabled) { ev.preventDefault(); qOptBtn.click(); }
        } else if (studyMode === 'quiz' && (ev.key === 'n' || ev.key === 'N')) {
          var qNextEl = cardHost.querySelector('[data-st-ww-quiz-next="1"]');
          if (qNextEl) { ev.preventDefault(); qNextEl.click(); }
        } else if (studyMode === 'build' && ev.key === 'Backspace') {
          var bUndoEl = cardHost.querySelector('[data-st-ww-build-undo="1"]');
          if (bUndoEl && !bUndoEl.disabled) { ev.preventDefault(); bUndoEl.click(); }
        } else if (studyMode === 'build' && (ev.key === 'n' || ev.key === 'N')) {
          var bNextEl = cardHost.querySelector('[data-st-ww-build-next="1"]');
          if (bNextEl) { ev.preventDefault(); bNextEl.click(); }
        }
      });
      paintCard();
    }

    // The workbench uses the assigned material, including intact Pathway
    // phrases. Nothing here writes trial answers, marks or review intervals.
    function openWorkbench(opener, firstCard) {
      var room = practiceRoom(opener, 'Cottage workbench'), body = room.body;
      var primary = 'st-btn st-btn-primary';
      function row() {
        var area = htmlEl(doc, 'div', 'st-practice-row st-bench-row');
        body.appendChild(area); return area;
      }
      function again() { practiceButton(body, 'bench-again', 'Choose another', index); }
      function index() {
        room.screen('bench', 'Open practice', run.title, 'Choose a label, a sentence or a model to build. Try as often as you like.');
        var trials = run.scenes.reduce(function (a, scene) { return a.concat(scene.trials); }, []);
        if (run.phrases.length) {
          body.appendChild(htmlEl(doc, 'h4', '', 'Reading phrases'));
          var phrases = row();
          run.phrases.forEach(function (phrase) {
            practiceButton(phrases, 'bench-phrase', phrase, function () { assemble(phrase, true); });
          });
        }
        body.appendChild(htmlEl(doc, 'h4', '', run.subject === 'math' ? 'Models' : 'In this lesson'));
        var choices = row();
        run.words.forEach(function (word) {
          var trial = trials.find(function (t) { return t.word === word; }) || {};
          practiceButton(choices, 'bench-word', word, function () {
            if (run.subject === 'math') return numberModel(word,run.villageStudy);
            if (run.subject === 'vocab' && trial.vocabBlank && !trial.meaningOnly && !trial.spellingOnly) return assemble(trial.vocabBlank.replace('___', word), true);
            assemble(word, false, trial);
          });
        });
        if (run.villageStudy && run.subject === 'phonics') {
          var host = VILLAGE_STUDIES[run.villageStudy];
          practiceButton(body,'bench-phrase','Build a sentence with ' + host.name,function () { assemble(VILLAGE_LINES[run.villageStudy],true); });
        }
        if (run.harborStudy) {
          var sentence = 'The ship is at the dock.';
          practiceButton(body, 'bench-phrase', 'Make a harbor sentence', function () { assemble(sentence, true); });
        }
        if (cottage.reviewGarden.length) {
          body.appendChild(htmlEl(doc, 'h4', '', 'From your garden'));
          var garden = row();
          cottage.reviewGarden.slice(0, 6).forEach(function (c) {
            practiceButton(garden, 'bench-sprout', c.word, function () { fromGarden(c); });
          });
        }
      }
      function fromGarden(c) {
        if (c.subject === 'math') numberModel(c.word,c.village);
        else if (c.blank && c.blank.indexOf('___') !== -1) assemble(c.blank.replace('___', c.word), true);
        else assemble(c.word, false, { vocabDef: c.def });
      }
      function assemble(text, isLine, trial) {
        var units = isLine ? text.trim().split(/\s+/) : splitWordGraphemes(text).slice();
        var joined = isLine ? ' ' : '', pos = 0;
        room.screen('bench-build', isLine ? 'Make a sentence or phrase' : 'Build a word', isLine ? 'Build this line from memory' : 'Build this word from memory',
          isLine ? 'Put the words in order. Read the whole line with a partner.' : 'Choose each part from left to right, then blend the word.');
        var benchAudioRow = row();
        if (isLine) speakStoryButton(benchAudioRow, 'Hear the line', text);
        else practiceButton(benchAudioRow, 'bench-hear', 'Hear the word', function (btn) {
          if (btn.classList.contains('st-audio-playing')) stopKokoroVoice(win);
          else playWordAudio(text, trial && trial.audioUri, btn);
        }, 'st-audio-btn');
        var peekEl = htmlEl(doc, 'p', 'st-bench-peek st-copy', text);
        peekEl.setAttribute('data-st-bench-peek', '1');
        peekEl.hidden = true;
        var peekLabelShow = isLine ? 'Peek line' : 'Peek word';
        var peekLabelHide = isLine ? 'Hide line' : 'Hide word';
        var peekBtn = practiceButton(benchAudioRow, 'bench-peek', peekLabelShow, function (btn) {
          var nextShow = peekEl.hidden;
          peekEl.hidden = !nextShow;
          btn.setAttribute('aria-pressed', String(nextShow));
          btn.textContent = nextShow ? peekLabelHide : peekLabelShow;
          announce(nextShow ? ('Showing ' + text) : 'Hidden target');
        });
        peekBtn.setAttribute('aria-pressed', 'false');
        body.appendChild(peekEl);
        var built = htmlEl(doc, 'div', 'st-bench-built');
        built.setAttribute('aria-live', 'polite'); body.appendChild(built);
        var parts = row(), note = htmlEl(doc, 'p', 'st-practice-status');
        note.setAttribute('role', 'status'); body.appendChild(note);
        var shuffled = shuffle(units.slice(), mulberry32(hashSeed(text)));
        if (units.length > 1 && shuffled.join(joined) === text) shuffled.push(shuffled.shift());
        shuffled.forEach(function (piece) {
          practiceButton(parts, 'bench-part', piece, function (b) {
            if (piece !== units[pos]) { note.textContent = 'Look at the next space. Find “' + units[pos] + '”.'; return; }
            pos++; b.disabled = true; paint();
            var next = parts.querySelector('button:enabled');
            if (next) next.focus({ preventScroll: true });
            else {
              reset.focus({ preventScroll: true });
              maybeChime('step');
            }
          });
        });
        function paint() {
          built.textContent = units.map(function (part, i) { return i < pos ? part : '___'; }).join(isLine ? ' ' : '');
          note.textContent = pos < units.length ? pos + ' of ' + units.length + ' placed' :
            trial && trial.vocabDef && !trial.spellingOnly ? trial.vocabDef + ' · Use the word in a new sentence.' :
            isLine ? 'Read it smoothly. What do you picture?' : 'Read the whole word. Which part would you change to make a new word?';
        }
        var reset = practiceButton(body, 'bench-reset', 'Build again', function () {
          pos = 0; Array.prototype.forEach.call(parts.children, function (b) { b.disabled = false; }); paint();
          if (parts.firstChild) parts.firstChild.focus();
        });
        if (!isLine && soundTiles(text).length && soundLabels(text).length) {
          practiceButton(body, 'bench-sounds', 'Listen and build by sound', function () {
            openWorkshop(opener, text, soundTiles(text), safeAudioUri(trial && trial.audioUri), null);
          });
        }
        paint(); again();
      }
      function numberModel(word,village) {
        var f = trailFraction(word), fact = f ? null : parseMathFact(word);
        if (trailClock(word)) village = 'bram';
        var lesson = villageLesson(village,'math');
        var pos = lesson && lessonItems('math',lesson.words).indexOf(word);
        if (lesson && (pos >= 0 || trailClock(word))) {
          var sample = villageMath({ village:village, word:word, stop:village === 'bram' ? 1 : pos < 4 ? 0 : pos < 8 ? 1 : 2 });
          room.screen('bench-model',VILLAGE_STUDIES[village].math.title,sample.prompt,'Make a model. You can try as often as you like.');
          var result = htmlEl(doc,'p','st-practice-status'); result.setAttribute('role','status');
          villageBoard(body,sample,false,function (value) {
            result.textContent = value === sample.target ? sample.explain : villageRetry(sample,value);
          });
          body.appendChild(result); again(); return;
        }
        var rng = mulberry32(hashSeed(word)), eq = f && equivalentParts(f);
        room.screen('bench-model', 'Make a model', word,
          f ? 'Build the same length below the stripes.' : 'Work it out. Show or tell how you found your answer.');
        var note = htmlEl(doc, 'p', 'st-practice-status'); note.setAttribute('role', 'status');
        if (f) {
          var trial = { word: word, target: eq.n + '/' + eq.d, fraction: { n: f.n, d: f.d, count: eq.n, parts: eq.d, slot: 1 } };
          fractionBoard(body, trial, false, function (value) {
            note.textContent = value === trial.target ? fractionExplanation(trial) : fractionRetry(trial, value);
          });
        } else if (fact) {
          appendMathVisual(doc, body, word, 'retry');
          var buttons = row();
          shuffle([fact.answerText].concat(makeMathDistractors(fact, rng)), rng).forEach(function (answer) {
            practiceButton(buttons, 'bench-answer', answer, function () {
              note.textContent = answer === fact.answerText ? word + ' = ' + answer + '. Can you check it another way?' : buildMathStrategyTip(word, 'retry') || 'Try again. Look at the operation.';
            });
          });
        }
        body.appendChild(note); again();
      }
      if (firstCard) fromGarden(firstCard); else index();
    }
    function skyDiscoveries(host, opener) {
      var latest = Object.create(null);
      cottage.reviewGarden.forEach(function (c) {
        if (c.last && !latest[c.subject]) latest[c.subject] = c;
      });
      var panel = htmlEl(doc, 'section', 'st-discoveries');
      panel.appendChild(htmlEl(doc, 'h4', '', 'Your discovery stars'));
      var prompts = {
        phonics: ['Word star', 'Change one part. Does it make another word?'],
        vocab: ['Message star', 'Act out this word for a partner to guess.'],
        math: ['Pattern star', 'Make the same amount in a different way.']
      };
      ['phonics', 'vocab', 'math'].forEach(function (subject) {
        var c = latest[subject], content = prompts[subject];
        if (!c) return;
        var line = htmlEl(doc, 'p', 'st-copy', '★ ' + content[0] + ' · ' + c.last.item.replace(/[.!?]$/, '') + '. ' + content[1]);
        line.setAttribute('data-st-discovery', subject); panel.appendChild(line);
        practiceButton(panel, 'star-workbench', 'Build with ' + c.word, function () { openWorkbench(opener, c); });
      });
      if (!Object.keys(latest).length) panel.appendChild(htmlEl(doc, 'p', 'st-copy', 'A later check in the review garden lights a star for words, messages or number patterns here.'));
      practiceButton(panel, 'star-garden', 'Visit the review garden', function () { openReviewGarden(opener); });
      host.appendChild(panel);
    }

    function reviewFlower(c) {
      var mark = svgEl(doc, 'svg', { width: 54, height: 65, viewBox: '0 0 54 65', 'aria-hidden': 'true', focusable: 'false' });
      var pen = storyBrush(doc), level = c.stage;
      pen.path(mark, 'M9 43H45L40 60Q27 64 14 60Z', '#c67848', '#714536', 1.4);
      pen.path(mark, 'M6 40Q27 37 48 40V46H6Z', '#efaf69', '#714536', 1.4);
      pen.path(mark, 'M27 40Q22 24 28 ' + (28 - level * 5), null, '#295b46', 2.5);
      pen.path(mark, 'M26 36Q13 39 10 25Q22 23 26 36Z', '#75a870', '#295b46', 1.4);
      if (level) pen.path(mark, 'M26 30Q28 17 44 21Q39 33 26 30Z', '#9ec772', '#295b46', 1.4);
      if (level === 2) pen.path(mark, 'M27 20Q17 16 27 8Q35 12 27 20Z', '#e79550', '#734c38', 1.4);
      if (level >= 3) {
        for (var i = 0; i < 6; i++) mark.appendChild(svgEl(doc, 'ellipse', { cx: 28, cy: 7, rx: 4.3, ry: 6, fill: '#ffc65f', stroke: '#8e5a29', transform: 'rotate(' + i * 60 + ' 28 14)' }));
        mark.appendChild(svgEl(doc, 'circle', { cx: 28, cy: 14, r: 5, fill: '#804629' }));
      }
      return mark;
    }
    function gardenCount() { return cottage.reviewGarden.filter(reviewReady).length; }
    function gardenButtonText() {
      var n = gardenCount();
      return 'Review garden' + (n ? ' · ' + n + ' ready' : '');
    }
    function updateGardenDoor() {
      var door = rootEl.querySelector('[data-st-action="review-garden"]');
      if (door) door.textContent = gardenButtonText();
    }
    function plantRow(host, c) {
      var row = htmlEl(doc, 'div', 'st-plant-row');
      row.setAttribute('data-st-plant', c.kind);
      row.appendChild(reviewFlower(c));
      var info = htmlEl(doc, 'div', 'st-plant-info');
      info.appendChild(htmlEl(doc, 'strong', '', reviewLabel(c)));
      var status = htmlEl(doc, 'p', 'st-copy', reviewWhen(c));
      status.setAttribute('data-st-review-when', '1');
      info.appendChild(status);
      row.appendChild(info); host.appendChild(row);
      return info;
    }
    function teacherGarden(host) {
      if (!cottage.reviewGarden.length) return;
      var wrap = htmlEl(doc, 'details', 'st-garden-plan');
      wrap.appendChild(htmlEl(doc, 'summary', '', 'Schedule review · ' + gardenCount() + ' ready'));
      wrap.appendChild(htmlEl(doc, 'p', 'st-copy', 'A new check opens the next day. A first try without a hint moves the next check out by 3 days, then 7. After a retry or a hint, offer another check tomorrow. This practice is ungraded.'));
      cottage.reviewGarden.forEach(function (c) {
        var row = plantRow(wrap, c);
        row.appendChild(htmlEl(doc, 'p', 'st-copy', c.title + ' · ' + reviewNote(c)));
        var tools = htmlEl(doc, 'div', 'st-btn-row');
        tools.setAttribute('role', 'group'); tools.setAttribute('aria-label', 'Set timing for ' + reviewLabel(c));
        [['now', 'Now', 0], ['next', 'After next trail', 1], ['week', 'In a week', 7]].forEach(function (opt) {
          practiceButton(tools, 'schedule-' + opt[0], opt[1], function () {
            if (c.stage === 3) c.stage = 0;
            c.afterTrail = opt[0] === 'next'; c.due = reviewDate(opt[2]);
            saveProfile(); updateGardenDoor();
            wrap.querySelector('summary').textContent = 'Schedule review · ' + gardenCount() + ' ready';
            row.querySelector('[data-st-review-when]').textContent = reviewWhen(c);
            row.parentElement.replaceChild(reviewFlower(c), row.parentElement.firstChild);
            announce(reviewLabel(c) + '. ' + reviewWhen(c) + '.');
          });
        });
        row.appendChild(tools);
      });
      host.appendChild(wrap);
    }
    function openReviewGarden(opener) {
      var room = practiceRoom(opener, 'Review garden'), body = room.body;
      function index() {
        room.screen('garden', 'Later practice', gardenCount() ? 'What has grown?' : 'Give your ideas time to grow',
          cottage.reviewGarden.length ? 'A sprout grows when you use a skill on a later check. This practice has no score.' : 'Finish a trail to plant your first sprout. Come back tomorrow to try a related problem.');
        cottage.reviewGarden.slice().sort(function (a, b) { return Number(reviewReady(b)) - Number(reviewReady(a)); }).forEach(function (c) {
          var info = plantRow(body, c);
          if (reviewReady(c)) practiceButton(info, 'review-open', 'Try this check', function () { check(c); }, 'st-btn st-btn-primary');
          else if (c.last) info.appendChild(htmlEl(doc, 'p', 'st-copy', 'Last check · ' + c.last.item));
        });
        practiceButton(body, 'review-workbench', 'Visit the workbench', function () { openWorkbench(opener); });
      }
      function check(c) {
        var test = reviewChallenge(c), done = false;
        var checkSubtitle = test.parts ? 'Mark the pieces, then check your strip.' : (test.buildParts ? 'Tap the sound tiles in order to build the word.' : 'Choose one. You can take your time.');
        room.screen('review', reviewLabel(c) + (test.stageLabel ? (' \u00b7 ' + test.stageLabel) : ''), test.prompt, checkSubtitle);
        var row = htmlEl(doc, 'div', 'st-practice-row st-review-choices');
        var note = htmlEl(doc, 'p', 'st-practice-status'); note.setAttribute('role', 'status');
        var voice = readFractionNames(test.prompt) + (test.choices ? ' ' + test.choices.join('. ').replace(/[.!?]\./g, '.') + '.' : '');
        if (c.village) voice = test.prompt + ' ' + test.choices.map(function (value) {
          return villageReviewOption(value,c.subject);
        }).join(' ');
        speakStoryButton(body, 'Hear the question', voice);
        body.appendChild(row);
        function answer(value) {
          if (done) return;
          if (!c.tries) c.first = value;
          c.tries = (c.tries || 0) + 1;
          if (value !== test.answer) {
            var more = test.parts && Number(value.split('/')[0]) < Number(test.answer.split('/')[0]);
            note.textContent = test.parts ? (more ? 'The striped area is too small. Add a piece and compare.' : 'The striped area is too large. Take away a piece and compare.') : 'Try again. ' + test.hint;
            saveProfile(); return;
          }
          done = true;
          var independent = c.tries === 1 && !c.help;
          c.last = { date: reviewDate(0), item: test.item, attempts: c.tries, first: c.first, answer: value, hint: !!c.help };
          c.tries = 0; c.help = false; c.first = ''; c.checks++;
          if (independent) c.stage++;
          c.due = reviewDate(independent && c.stage < 3 ? [1, 3, 7][c.stage] : 1);
          saveProfile(); updateGardenDoor();
          room.screen('review-complete', reviewLabel(c), c.stage === 3 ? 'Your flower opened!' : independent ? 'A new leaf!' : 'You worked it out.', test.explain);
          if (test.parts) {
            body.appendChild(fractionStrip(doc, test.f.n, test.f.d, 'Reference flag'));
            body.appendChild(fractionStrip(doc, Number(value.split('/')[0]), test.parts, 'Your matching flag'));
          }
          plantRow(body, c);
          speakStoryButton(body, 'Hear why', test.explain);
          practiceButton(body, 'review-done', 'Back to the garden', index, 'st-btn st-btn-primary');
        }
        if (test.parts) fractionBoard(row, { fraction: { n: test.f.n, d: test.f.d, slot: 1, parts: test.parts } }, false, answer);
        else if (test.buildParts) {
          row.appendChild(renderPlankBuilder(doc, {
            activity: 'plank_build',
            word: c.word,
            target: test.answer,
            parts: test.buildParts,
            choices: test.buildTiles || test.buildParts,
            partKind: 'sound'
          }, {
            wireRovingArrowKeys: wireRovingArrowKeys,
            announce: announce,
            onPlayPartCue: function (tileText, tr, btn) {
              if (!udl.sound) return;
              var cleanPart = String(tileText || '').replace(/-/g, '').toLowerCase();
              if (cleanPart) playPhonemeTile(cleanPart, btn, tr.word, undefined);
            },
            onSubmit: function (val) { answer(val); }
          }));
        }
        else test.choices.forEach(function (v) { practiceButton(row, 'review-choice', v, function () { answer(v); }); });
        practiceButton(body, 'review-hint', 'Get a hint', function () { c.help = true; note.textContent = test.hint; saveProfile(); });
        body.appendChild(note);
        practiceButton(body, 'review-back', 'Back to the garden', index);
      }
      index();
    }

    function openStargazerDialog(opener) {
      var prevCozy = computeDailyCozyGoals(cottage);
      var nextCozy = markDailyCozyGoal(cottage, 'explore');
      saveProfile();
      syncDailyGoalsBar();
      if (nextCozy && nextCozy.complete && !prevCozy.complete) maybeChime('complete');
      var room = practiceRoom(opener, 'Observatory Stargazer');
      room.dialog.classList.add('st-stargazer-dialog');
      room.dialog.setAttribute('data-st-stargazer-dialog', '1');
      var walkedSet = Object.create(null);
      (cottage.completedRoutes || []).forEach(function (rk) { walkedSet[rk] = true; });
      var litCount = (cottage.completedRoutes || []).length;
      var selectedRoute = (cottage.completedRoutes && cottage.completedRoutes[0]) || PATHWAY_CYCLE[0];
      room.screen('stargazer', 'Attic Observatory', 'Observatory Stargazer (' + litCount + ' / ' + STARGAZER_CONSTELLATIONS.length + ' lit)', 'Every valley pathway lights a harbor constellation. Tap any constellation to inspect or walk its trail.');
      var skyHost = htmlEl(doc, 'div', 'st-stargazer-sky-wrap');
      var detailBox = htmlEl(doc, 'div', 'st-stargazer-detail');
      detailBox.setAttribute('role', 'region');
      detailBox.setAttribute('aria-label', 'Selected constellation details');
      var chipsGrid = htmlEl(doc, 'div', 'st-stargazer-grid');
      chipsGrid.setAttribute('role', 'group');
      chipsGrid.setAttribute('aria-label', 'Harbor constellations');

      function paintSkyAndDetail() {
        skyHost.textContent = '';
        skyHost.appendChild(buildStargazerSkySvg(doc, cottage, selectedRoute));
        var spec = STARGAZER_CONSTELLATIONS.find(function (c) { return c.route === selectedRoute; }) || STARGAZER_CONSTELLATIONS[0];
        var isLit = !!walkedSet[spec.route];
        detailBox.textContent = '';
        detailBox.setAttribute('data-st-stargazer-active', spec.route);
        var head = htmlEl(doc, 'div', 'st-stargazer-detail-head');
        head.appendChild(htmlEl(doc, 'h4', 'st-plaque-title', (isLit ? '\u2605 ' : '\u2606 ') + spec.name));
        head.appendChild(htmlEl(doc, 'span', 'st-pill', isLit ? 'Lit constellation' : 'Waiting to light'));
        detailBox.appendChild(head);
        detailBox.appendChild(htmlEl(doc, 'p', 'st-copy', spec.lore));
        var stopsLbl = spec.route.split('-').map(function (id) { return SCENE_SHORT_LABELS[id] || id; }).join(' \u2192 ');
        detailBox.appendChild(htmlEl(doc, 'p', 'st-plaque-words', getPathwayName(spec.route) + ' (' + stopsLbl + ')'));
        if (!options.offlineStudent && !fixedPath() && view !== 'trail') {
          var walkBtn = htmlEl(doc, 'button', 'st-btn st-btn-primary', isLit ? 'Walk this pathway again' : 'Walk this pathway to light it');
          walkBtn.type = 'button';
          walkBtn.setAttribute('data-st-stargazer-walk', spec.route);
          walkBtn.addEventListener('click', function () {
            var parts = spec.route.split('-');
            currentConfig = Object.assign({}, currentConfig, { route: spec.route, stop1: parts[0], stop2: parts[1], stop3: parts[2] });
            run = createStoryRun(Object.assign({}, currentConfig, { unlockedIds: cottage.unlockedIds, unlockedRooms: cottage.unlockedRooms, previousRoute: cottage.lastRoute }));
            notifyRunChange();
            room.close();
            startTrail();
          });
          detailBox.appendChild(walkBtn);
        }
      }

      STARGAZER_CONSTELLATIONS.forEach(function (spec) {
        var isLit = !!walkedSet[spec.route];
        var btn = htmlEl(doc, 'button', 'st-btn st-stargazer-chip' + (isLit ? ' st-sg-chip-lit' : ''), (isLit ? '\u2605 ' : '\u2606 ') + spec.name);
        btn.type = 'button';
        btn.setAttribute('data-st-constellation', spec.route);
        btn.setAttribute('aria-pressed', String(spec.route === selectedRoute));
        btn.addEventListener('click', function () {
          selectedRoute = spec.route;
          Array.prototype.forEach.call(chipsGrid.querySelectorAll('.st-stargazer-chip'), function (b) {
            b.setAttribute('aria-pressed', String(b.getAttribute('data-st-constellation') === selectedRoute));
          });
          maybeChime(isLit ? 'sparkle' : 'step');
          paintSkyAndDetail();
          announce(spec.name + (isLit ? ', lit constellation.' : ', waiting to light.'));
        });
        chipsGrid.appendChild(btn);
      });
      wireRovingArrowKeys(chipsGrid, '.st-stargazer-chip');
      room.body.appendChild(skyHost);
      skyDiscoveries(room.body, opener);
      room.body.appendChild(detailBox);
      room.body.appendChild(chipsGrid);
      paintSkyAndDetail();
    }

    var hudMoreOpen = false;
    function saveProfile() {
      if (profile === null) return false;
      var ok = saveCottageState(storage, cottage);
      if (saveNotice) {
        saveNotice.hidden = ok;
        if (!ok) saveNotice.textContent = 'This browser could not save. Keep this tab open or download a cottage backup.';
      }
      return ok;
    }

    function changeLesson(nextCfg) {
      if (view === 'trail') savePause();
      if (closePractice) closePractice();
      if (nextCfg && Object.prototype.hasOwnProperty.call(nextCfg, 'learner') && !Object.prototype.hasOwnProperty.call(nextCfg, 'guest')) {
        currentConfig.guest = false;
      }
      clearRunHistory();
      currentConfig = Object.assign({}, currentConfig, nextCfg || {});
      currentConfig.customPassages = sanitizeCustomPassagesList(currentConfig.customPassages, currentConfig.customPassage);
      currentConfig.customPassage = currentConfig.customPassages[0] || null;
      var nextProfile = trailProfile(currentConfig);
      var switching = nextProfile !== profile;
      profile = nextProfile;
      storage = profileStorage(win, profile);
      if (switching) {
        cottage = loadCottageState(storage);
        pauses = readPauses();
        showAlbum = showJournal = false;
        journalQuery = selectedFriendId = selectedBadgeId = selectedPlaqueZone = itemNoteText = itemNoteId = '';
        journalFilter = 'all'; activeRoom = 'cottage'; dimmedItems = dimmedMapFromIds(cottage.dimmedIds);
        pendingCottageSync = false;
        saveNotice.hidden = true;
      }
      defaultUdl = lessonSupport(currentConfig, currentConfig.defaultUdl || options.defaultUdl);
      if (switching || !hasSavedUdlPrefs(storage)) udl = loadUdlPrefs(storage, initMotion, defaultUdl);
      run = createStoryRun(Object.assign({}, currentConfig, { unlockedIds: cottage.unlockedIds, unlockedRooms: cottage.unlockedRooms, previousRoute: cottage.lastRoute }));
      view = 'cottage'; inInterlude = false; pendingItemId = ''; pendingMeta = null;
      feedbackText = ''; bilingualNote = ''; companionQuipText = ''; unlockCelebration = null; justPlacedZoneId = '';
      visitorTipVisible = false; clockNoteText = ''; hotspotNoteId = ''; showPostcardPreview = false;
      recoverEarnedTrail();
      render();
      return run;
    }
    function openPlayerPicker(opener) {
      var room = practiceRoom(opener, 'Whose cottage?');
      room.screen('player', 'On this device', 'Choose your cottage', 'Use a made-up code, not your real name. Use the same code next time. Anyone who knows it can open this cottage on this device.');
      var label = htmlEl(doc, 'label', 'st-code-label', 'Cottage code');
      var input = htmlEl(doc, 'input', 'st-code-input');
      input.type = 'text'; input.maxLength = 40; input.autocomplete = 'off'; input.spellcheck = false;
      input.setAttribute('data-st-player-code', '1');
      label.appendChild(input); room.body.appendChild(label);
      var row = htmlEl(doc, 'div', 'st-btn-row');
      function choose(code) {
        room.close();
        changeLesson({ learner: code, guest: code === 'Guest' });
        if (typeof options.onPlayerChange === 'function') options.onPlayerChange(code);
        announce(code === 'Guest' ? 'Guest. This visit will not be saved.' : 'Cottage opened.');
        var next = stage.querySelector('[data-st-action="start-trail"], [data-st-action="resume-trail"], [data-st-action="place-pending"]');
        if (next) next.focus();
      }
      var useCode = practiceButton(row, 'use-code', 'Open or create', function () {
        var code = cleanStr(input.value, 40);
        if (!code || /^(explorer|guest)$/i.test(code)) { input.focus(); input.setCustomValidity('Choose a code other than Explorer or Guest.'); input.reportValidity(); return; }
        choose(code);
      });
      input.addEventListener('input', function () { input.setCustomValidity(''); });
      input.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); useCode.click(); } });
      practiceButton(row, 'use-explorer', 'Explorer · shared', function () { choose('Explorer'); });
      practiceButton(row, 'use-guest', 'Guest · do not save', function () { choose('Guest'); });
      room.body.appendChild(row);
      if (profile === null) room.body.appendChild(htmlEl(doc, 'p', 'st-copy', 'Leaving Guest clears this visit.'));
    }

