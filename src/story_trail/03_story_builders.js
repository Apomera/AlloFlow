  // Each tile retains its position. The same spelling may make different
  // sounds in a single word, and a silent tile has no sound to play.
  var tileCache = Object.create(null), spellingCache = Object.create(null), signatureCache = Object.create(null);
  function soundTiles(word) {
    var key = String(word || '').trim().toLowerCase();
    if (!Object.prototype.hasOwnProperty.call(TRAIL_SPELLINGS, key)) return [];
    if (!tileCache[key]) {
      var at = 0;
      tileCache[key] = TRAIL_SPELLINGS[key].split(' ').map(function (spec) {
        var pair = spec.split(':'), labels = pair[1] || pair[0];
        var tile = { text: pair[0], at: at, sounds: labels === '_' ? [] : labels.split('+') };
        at += tile.text.length;
        return tile;
      });
    }
    return tileCache[key];
  }
  // Use recordings of both the isolated sounds and their anchor words. Some
  // spellings share a sound (er, ir, ur), so they are not contrasts here.
  var SOUND_CONTRASTS = {
    a: 'ay', ay: 'a', e: 'ee', ee: 'e', i: 'ie', ie: 'i', o: 'oa', oa: 'o',
    u: 'oo_short', oo: 'oo_short', oo_short: 'oo', ow: 'oa', oy: 'ow',
    ar: 'or', or: 'ar', ear: 'air', air: 'ear',
    sh: 'ch', ch: 'sh', th: 'dh', dh: 'th', b: 'p', p: 'b', d: 't', t: 'd',
    f: 'v', v: 'f', k: 'g', g: 'k', l: 'r', r: 'l', ng: 'n', n: 'ng',
    s: 'z', z: 's', zh: 'sh', j: 'ch', m: 'n', w: 'v', y: 'j'
  };
  function anchorRecording(bank, label) {
    var pair = bank.guides && bank.guides[label];
    return safeAudioUri((pair && pair[1]) || (bank.contrastWords && bank.contrastWords[label]));
  }

  function soundLabels(word) {
    return soundTiles(word).reduce(function (out, tile) { return out.concat(tile.sounds); }, []);
  }
  // Only teach the relationships checked by the bank builder. A spelling
  // search can still find words like bed, red, spring and ring.
  var verbBases = Object.create(null);
  Object.keys(TRAIL_VERBS).forEach(function (base) {
    verbBases[base] = base;
    TRAIL_VERBS[base].forEach(function (form) { verbBases[form] = base; });
  });
  function wordFamily(w) {
    var base = verbBases[w];
    return base ? [base].concat(TRAIL_VERBS[base]) : [];
  }
  function verbChange(w) {
    var base = verbBases[w];
    if (!base || base === w) return null;
    var suffix = w.endsWith('ing') ? 'ing' : 'ed';
    var stem = w.slice(0,-suffix.length), letter = base.slice(-1), next = base.slice(-2,-1);
    var sounds = soundLabels(w).slice(soundLabels(base).length);
    var ending = suffix === 'ing' ? 'ing' : sounds.length > 1 ? 'id' : sounds[0];
    var keep = 'Add ' + suffix, twice = 'Double ' + letter + ', then add ' + suffix;
    var change, other, tip, action;
    if (w === 'tying') {
      action = 'ie'; change = 'Change ie to y, then add ing'; other = keep;
      tip = 'In tie, the two letters ie spell the long i sound. Use y for that sound before -ing.';
    } else if (stem === base + letter) {
      action = 'double'; change = twice; other = keep;
      tip = 'Say the last beat of “' + base + '”. Double the final ' + letter + ' before -' + suffix + '. Say the base once. The extra letter does not add a sound.';
    } else if (letter === 'e' && suffix === 'ed') {
      action = 'add-d'; change = 'Add just d'; other = keep;
      tip = '“' + base + '” already ends in e. Keep that e and add just d.';
    } else if (letter === 'e') {
      var drop = 'Drop e, then add ing';
      action = stem === base ? 'add' : 'drop-e'; change = action === 'add' ? keep : drop; other = change === drop ? keep : drop;
      tip = action === 'drop-e' ? 'In “' + base + '”, drop the final e before adding -ing.' :
        'Keep the e when you add -ing to “' + base + '”. ' + (base === 'be' ? 'You can hear this e.' : 'The ' + base.slice(-2) + ' works as a pair.');
    } else if (letter === 'y') {
      var swap = 'Change y to i, then add ' + suffix;
      action = stem === base ? 'add' : 'y'; change = action === 'y' ? swap : keep; other = change === keep ? swap : keep;
      tip = suffix === 'ing' ? 'Keep the final y before -ing.' : action === 'y' ?
        'A consonant comes before the y in “' + base + '”. Change the y to i before -ed.' :
        'A vowel comes before the y in “' + base + '”. Keep the y when you add -ed.';
    } else {
      action = 'add'; change = keep; other = twice;
      tip = 'Keep the spelling of “' + base + '” and add -' + suffix + '.';
      if (next === letter) tip = '“' + base + '” already ends in ' + letter + letter + '. Add -' + suffix + ' directly.';
      else if (/[^aeiou]/.test(next) && /[^aeiou]/.test(letter)) tip = 'Look at the two consonant letters at the end of “' + base + '”. Keep both and add -' + suffix + '.';
      else if (/[aeiou][aeiou][^aeiou]$/.test(base)) tip = '“' + base + '” has two vowel letters before the final ' + letter + '. Add -' + suffix + ' without doubling it.';
      else if (/[xw]$/.test(base)) tip = 'Keep one ' + letter + ' at the end of “' + base + '” before -' + suffix + '.';
    }
    return { base:base, word:w, suffix:suffix, ending:ending, action:action, change:change, other:other, tip:tip, reduced:TRAIL_REDUCED_ENDINGS.indexOf(w) >= 0 };
  }

  function soundSignature(word) {
    if (signatureCache[word]) return signatureCache[word];
    var signature = soundLabels(word).map(function (s) { return s === 'ur' || s === 'ir' ? 'er' : s; }).join(' ');
    if (signature) signatureCache[word] = signature;
    return signature;
  }
  // Limit these exercises to a single change in both the sounds and the
  // spelling. This excludes homophones, silent tiles, and multi-sound x/qu.
  function soundSwap(from, to) {
    var left=soundTiles(from), right=soundTiles(to);
    if (left.length!==3 || right.length!==3) return null;
    var index=-1, a=soundSignature(from).split(' '), b=soundSignature(to).split(' ');
    for (var i=0;i<3;i++) {
      if (left[i].sounds.length!==1 || right[i].sounds.length!==1) return null;
      if (left[i].text===right[i].text && a[i]===b[i]) continue;
      if (index>=0 || left[i].text===right[i].text || a[i]===b[i]) return null;
      index=i;
    }
    if (index<0) return null;
    return {from:from, to:to, index:index, position:['first','middle','last'][index],
      before:left[index].text, after:right[index].text};
  }
  // A one-sound step must preserve both the spelling and the sound of
  // every tile that stays. This rules out misleading pairs like hope/hop.
  function soundMove(from,to) {
    if (typeof from!=='string' || typeof to!=='string') return null;
    var a=soundTiles(from),b=soundTiles(to);
    if (Math.abs(a.length-b.length)!==1) return null;
    var add=b.length>a.length, longer=add?b:a, shorter=add?a:b;
    if (longer.length<3 || longer.length>5 ||
        !a.concat(b).every(function (t) { return t.sounds.length===1 && t.sounds[0]!=='schwa'; }) ||
        longer.filter(function (t) { return PARTNER_VOWEL.test(t.sounds[0]); }).length!==1) return null;
    var index=-1;
    for (var i=0;i<longer.length;i++) {
      if (PARTNER_VOWEL.test(longer[i].sounds[0])) continue;
      var ok=shorter.every(function (t,n) {
        var other=longer[n<i?n:n+1];
        return t.text===other.text && t.sounds[0]===other.sounds[0];
      });
      if (!ok) continue;
      if (index>=0) return null;
      index=i;
    }
    if (index<0) return null;
    var position=index===longer.length-1?'last':longer.length===3 && index===1?'middle':
      ['first','second','third','fourth'][index];
    return {from:from,to:to,operation:add?'add':'remove',index:index,position:position,
      longer:add?to:from,shorter:add?from:to,letter:longer[index].text,sound:longer[index].sounds[0]};
  }

  function describeMove(pair) {
    if (!pair.operation) return 'Change the '+pair.position+' sound.';
    var add=pair.operation==='add';
    var phrase=(add?'Add':'Take out')+' the '+pair.position+' sound '+(add?'in “'+pair.to:'of “'+pair.from)+'”.';
    var prefix=pair.letter==='s' && pair.sound==='z' ? 'Here s sounds like the start of zip. ' :
      pair.letter==='s' && pair.sound==='s' ? 'Here s sounds like the start of sun. ' : '';
    return phrase+' '+prefix+'Keep the other '+(soundTiles(pair.shorter).length===2?'two':soundTiles(pair.shorter).length===4?'four':'three')+' sounds in order.';
  }

  function storyChallenge(spec) {
    if (typeof spec!=='string') return null;
    var words=spec.split(' ');
    if (words.length===2) return soundMove(words[0],words[1]);
    if (words.length!==3) return null;
    var pair=soundSwap(words[0],words[1]), foil=soundSwap(words[0],words[2]);
    if (!pair || !foil || pair.index!==foil.index || !soundSwap(words[1],words[2])) return null;
    pair.foil=words[2];
    return pair;
  }

  // Keep the spelling index intact. For listening choices, also avoid
  // contrasts that may merge, e.g. cot/caught or pen/pin.
  function listeningSignature(words) {
    return words.replace(/\baw\b/g,'o').replace(/\be(?= (?:n|m|ng)\b)/g,'i');
  }
  // A rhyme shares the sounds from the vowel on, even if the letters
  // differ (night / kite). Keep the letter boundary visible. Skip reduced
  // words and tiles that straddle the boundary, such as the u in cute.
  var PARTNER_VOWEL = /^(?:a|e|i|o|u|ay|ee|ie|oa|oo|oo_short|oy|ow|aw|ar|or|er|ir|ur|air|ear)$/;
  function rhymeShape(w) {
    if (!/^[a-z]{2,}$/.test(w) || !Object.prototype.hasOwnProperty.call(TRAIL_SPELLINGS,w) ||
        TRAIL_EXACT_SEARCH.indexOf(w)>=0 || variableReading(w) || RECORDED_SENSES[w] ||
        getWordSyllables(w) || /^(?:acts|an|and|as|are|aunt|been|do|for|from|has|have|he|her|him|his|is|of|or|our|shone|sure|than|that|the|them|there|to|tour|was|were|would|you|your|yours)$/.test(w)) return null;
    var tiles=soundTiles(w), sounds=soundSignature(w).split(' '), index=-1, at=-1, n=0;
    for (var i=0;i<tiles.length;i++) {
      var tile=tiles[i];
      for (var j=0;j<tile.sounds.length;j++,n++) {
        if (tile.sounds[j]==='schwa') return null;
        if (PARTNER_VOWEL.test(tile.sounds[j])) {
          if (j || index>=0) return null;
          index=n; at=tile.at;
        }
      }
    }
    if (index<0) return null;
    if (!index) at=0;
    return {word:w, onset:sounds.slice(0,index).join(' '), rime:sounds.slice(index).join(' '),
      start:w.slice(0,at), ending:w.slice(at), vowel:sounds[index]};
  }

  // Build the full index only on demand. A take-home file gets a separate
  // index of its assigned words, including only available pair choices.
  var fullPartnerIndex;
  function indexPartners(words) {
    var shapes=Object.create(null), rhymes=Object.create(null), swaps=Object.create(null);
    words.forEach(function (w) {
      if (shapes[w]) return;
      var shape=rhymeShape(w);
      if (!shape) return;
      shapes[w]=shape;
      (rhymes[shape.rime] || (rhymes[shape.rime]=[])).push(w);
      var tiles=soundTiles(w);
      if (tiles.length!==3 || !tiles.every(function (t) { return t.sounds.length===1; }) ||
          !PARTNER_VOWEL.test(tiles[1].sounds[0]) || /r$/.test(shape.vowel)) return;
      shape.patterns=tiles.map(function (_,i) {
        var key=tiles.map(function (t,k) { return i===k?'*':t.text; }).join('/');
        (swaps[key] || (swaps[key]=[])).push(w);
        return key;
      });
    });
    return {shapes:shapes, rhymes:rhymes, swaps:swaps};
  }
  function partnerIndex(words) {
    if (Array.isArray(words)) return indexPartners(words);
    return fullPartnerIndex || (fullPartnerIndex=indexPartners(Object.keys(TRAIL_SPELLINGS)));
  }
  function partnersFor(w,bank) {
    var groups={first:[],middle:[],last:[],rhymes:[]}, shape=bank.shapes[w];
    if (!shape) return groups;
    (shape.patterns || []).forEach(function (key) {
      bank.swaps[key].forEach(function (other) {
        var pair=soundSwap(w,other);
        if (pair && listeningSignature(soundSignature(w))!==listeningSignature(soundSignature(other))) {
          groups[pair.position].push(other);
        }
      });
    });
    groups.rhymes=bank.rhymes[shape.rime].filter(function (other) {
      return bank.shapes[other].onset!==shape.onset;
    });
    return groups;
  }
  function soundPartners(word, words) {
    return partnersFor(String(word||'').trim().toLowerCase(),partnerIndex(words));
  }

  // No spelling guess earns a listening comparison. Show two actual
  // alternatives, avoid identical pronunciations, and allow a visual model.
  function partnerRounds(word,bank,groups) {
    var swaps=[], rhymes=[], anchor=bank.shapes[word];
    if (!anchor) return {swaps:swaps,rhymes:rhymes};
    var byPlace=['first','middle','last'].map(function (place) {
      return groups[place].map(function (target) {
        var distractor=groups[place].find(function (w) {
          return w!==target && soundSwap(w,target) &&
            listeningSignature(soundSignature(w))!==listeningSignature(soundSignature(target));
        });
        return distractor && storyChallenge(word+' '+target+' '+distractor);
      }).filter(Boolean);
    });
    // Rotate positions so less common middle and last changes come up too.
    for (var i=0;byPlace.some(function (list) { return list.length>i; });i++) {
      byPlace.forEach(function (list) { if (list[i]) swaps.push(list[i]); });
    }
    if (groups.rhymes.length) {
      var pool=Object.keys(bank.shapes).filter(function (w) {
        var other=bank.shapes[w];
        return other.vowel!==anchor.vowel &&
          listeningSignature(other.rime)!==listeningSignature(anchor.rime) &&
          !/^(o aw|aw o|e i|i e)$/.test(anchor.vowel+' '+other.vowel);
      });
      groups.rhymes.forEach(function (target) {
        var shape=bank.shapes[target];
        // Prefer alternatives with the same onset to draw attention to
        // the part we want learners to compare, as in ship / chip / chop.
        var foil=pool.find(function (w) {
          var candidate=bank.shapes[w];
          return candidate.onset===shape.onset &&
            candidate.rime.split(' ').slice(1).join(' ')===shape.rime.split(' ').slice(1).join(' ');
        }) || pool.find(function (w) { return bank.shapes[w].onset===shape.onset; }) ||
          pool.find(function (w) { return bank.shapes[w].onset===anchor.onset; }) || pool[0];
        if (foil) rhymes.push({from:word,to:target,foil:foil});
      });
    }
    return {swaps:swaps,rhymes:rhymes};
  }

  function syllableSounds(word, idx) {
    var parts = getWordSyllables(word) || [];
    var start = parts.slice(0, idx).join('').length, end = start + (parts[idx] || '').length;
    var labels = [];
    soundTiles(word).forEach(function (tile) {
      tile.sounds.forEach(function (sound, i) {
        var at = tile.at + (tile.text === 'dj' || tile.text === 'ssi' ? 1 : tile.sounds.length === tile.text.length ? i : 0);
        if (at >= start && at < end) labels.push(sound);
      });
    });
    return labels;
  }
  // For words that may compress in everyday speech, make clear whose
  // reading the count reflects. The practice activity is never scored.
  function variableReading(word) {
    return TRAIL_REDUCED_ENDINGS.indexOf(word) >= 0 ||
      /^(?:average|campfire|casually|different(?:ly)?|entire(?:ly)?|fire(?:fl(?:y|ies)|s|side)?|flour|hours?|interest(?:ed|ing)?|natural(?:ly)?|our(?:s|selves)?|prism|reasonable|separate|several|sour|squirrel|temperature|tired?|vegetables?|wires?)$/.test(word);
  }
  function syllableLength(word) {
    var parts = getWordSyllables(word);
    if (parts) return parts.length;
    var nuclei = soundLabels(word).filter(function (s) {
      return /^(a|e|i|o|u|ay|ee|ie|oa|oo|oo_short|oy|ow|aw|ar|or|er|ir|ur|air|ear|schwa)$/.test(s);
    });
    return nuclei.length === 1 ? 1 : 0;
  }
  var ONES = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(' ');
  var TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
  function numberWords(n) {
    if (!Number.isInteger(n) || Math.abs(n) > 999999) return [];
    if (n < 0) return ['negative'].concat(numberWords(-n));
    if (n >= 1000) return numberWords(Math.floor(n / 1000)).concat('thousand', n % 1000 ? numberWords(n % 1000) : []);
    if (n >= 100) return numberWords(Math.floor(n / 100)).concat('hundred', n % 100 ? numberWords(n % 100) : []);
    if (n < 20) return [ONES[n]];
    return [TENS[Math.floor(n / 10)]].concat(n % 10 ? [ONES[n % 10]] : []);
  }
  function factWords(expr, mode, missingSlot) {
    var fact = parseMathFact(expr);
    if (!fact) return [];
    if (mode === 'engine') return numberWords(fact.answer);
    var op = { '+': ['plus'], '-': ['minus'], '*': ['times'], '/': ['divided', 'by'] };
    if (mode === 'missing') {
      var slot = missingSlot || (fact.op === '*' ? 'a' : 'b');
      var left = slot === 'a' ? ['blank'] : numberWords(fact.a);
      var right = slot === 'b' ? ['blank'] : numberWords(fact.b);
      return left.concat(op[fact.op], right, ['equals'], numberWords(fact.answer));
    }
    var words = numberWords(fact.a).concat(op[fact.op], numberWords(fact.b));
    return mode === 'solved' ? words.concat(['equals'], numberWords(fact.answer)) : words;
  }
  var VOCAB_READBACK_EXCLUDED = { habitat: 1, adapt: 1, shelter: 1, observe: 1, survive: 1, predict: 1, compare: 1, evidence: 1, cautious: 1, resolve: 1, analyze: 1, summarize: 1, justify: 1, contrast: 1, evaluate: 1 };
  var VOCAB_AUDIO_WORDS = {
    habitat: 1, predator: 1, evaporate: 1, gravity: 1, magnet: 1, solid: 1, liquid: 1, weather: 1,
    adapt: 1, shelter: 1, observe: 1, survive: 1, predict: 1, compare: 1, evidence: 1, cautious: 1, resolve: 1, analyze: 1, summarize: 1, justify: 1, contrast: 1, evaluate: 1,
    unhappy: 1, careful: 1, hopeless: 1, preview: 1, disagree: 1, invisible: 1, renewable: 1, microscope: 1,
    unpredictable: 1, reconstruction: 1, transportation: 1, disagreement: 1, autobiography: 1, thermometer: 1, chronological: 1, beneficial: 1, contradict: 1
  };
  var WORD_SENTENCE_KEYS = { ship: 1, chat: 1, thin: 1, when: 1, frog: 1, shop: 1, shine: 1, globe: 1, slide: 1, flute: 1, stepped: 1, crane: 1, train: 1, float: 1, shark: 1, storm: 1, cloud: 1, soil: 1, unlocked: 1, hopping: 1, careful: 1, replaying: 1, happiest: 1, helpless: 1 };
  var WORD_SENTENCE_ALIASES = { log: 'frog', star: 'shine', rabbit: 'hopping', garden: 'hopping' };

  function getVoiceBank(win) {
    var b = (win && win.AlloPacketStoryTrailVoices) || (typeof globalThis !== 'undefined' && globalThis.AlloPacketStoryTrailVoices) || null;
    return (b && typeof b === 'object' && (b.words || b.phonemes || b.cues)) ? b : null;
  }

  var ST_HEART_FAST_VOICE_ID = 'af_heart_fast';

  function getSharedUdlSlowRate(win) {
    try {
      if (win && win.AlloPacketUdl && typeof win.AlloPacketUdl.getPlaybackRate === 'function') {
        var r = Number(win.AlloPacketUdl.getPlaybackRate());
        if (r > 0 && r < 1) return r;
      }
      var docEl = win && win.document && win.document.documentElement;
      if (docEl && docEl.getAttribute('data-udl-slow') === '1') return 0.85;
    } catch (_) {}
    return 1;
  }

  function pushEndSequence(win, fn) {
    if (!win || typeof fn !== 'function') return;
    if (!Array.isArray(win.__stEndSequences)) win.__stEndSequences = [];
    if (win.__stEndSequences.indexOf(fn) < 0) win.__stEndSequences.push(fn);
  }
  function popEndSequence(win, fn) {
    if (!win || !Array.isArray(win.__stEndSequences)) return;
    var idx = win.__stEndSequences.indexOf(fn);
    if (idx >= 0) win.__stEndSequences.splice(idx, 1);
  }

  function playHeartFastAudioUrl(win, url, onDone, onError, rate, keepSeq) {
    var trimmed = typeof url === 'string' ? url.trim() : '';
    var okUrl = !!trimmed && (/^blob:/i.test(trimmed) || !!safeAudioUri(trimmed));
    var finished = false;
    var token = {};
    var finish = function () {
      if (finished) return;
      finished = true;
      if (win && win.__stActiveVoice && win.__stActiveVoice.__stToken === token) win.__stActiveVoice = null;
      if (typeof onDone === 'function') onDone();
    };
    if (!okUrl || !win || typeof win.Audio !== 'function') {
      finish();
      return false;
    }
    try {
      if (!keepSeq) stopKokoroVoice(win);
      else if (win.__stActiveVoice) {
        var prevActive = win.__stActiveVoice;
        win.__stActiveVoice = null;
        if (typeof prevActive.pause === 'function') { try { prevActive.pause(); } catch (_) {} }
        if (prevActive.__stFinish) prevActive.__stFinish();
      }
      var clip = new win.Audio(trimmed);
      var effRate = (typeof rate === 'number' && rate > 0) ? rate : ((win && win.__stDefaultAudioRate) || 1);
      var sharedSlow = getSharedUdlSlowRate(win);
      if (sharedSlow < 1 && effRate > sharedSlow) effRate = sharedSlow;
      if (effRate && effRate !== 1) {
        clip.playbackRate = effRate;
        try { clip.preservesPitch = true; } catch (_) {}
      }
      clip.__stToken = token;
      clip.__stFinish = finish;
      win.__stActiveVoice = clip;
      var onEnd = function () {
        if (finished) return;
        finish();
      };
      var onErr = function () {
        if (finished) return;
        finish();
        if (typeof onError === 'function') onError();
      };
      if (typeof clip.addEventListener === 'function') {
        clip.addEventListener('ended', onEnd);
        clip.addEventListener('error', onErr);
      } else {
        clip.onended = onEnd;
        clip.onerror = onErr;
      }
      var pr = clip.play();
      if (pr && typeof pr.catch === 'function') {
        pr.catch(function () { onErr(); });
      }
      return true;
    } catch (_) {
      finish();
      return false;
    }
  }

  function stopKokoroVoice(win) {
    if (!win) return;
    win.__stVoiceSeq = (win.__stVoiceSeq || 0) + 1;
    if (win.__stChimeTones) win.__stChimeTones.splice(0).forEach(function (tone) {
      try { tone.stop(); } catch (_) {}
    });
    if (win.__stAbortController) {
      var ac = win.__stAbortController;
      win.__stAbortController = null;
      try { ac.abort(); } catch (_) {}
    }
    if (win.__stEndStoryVoice) win.__stEndStoryVoice();
    if (win.__stStopLengths) win.__stStopLengths();
    if (Array.isArray(win.__stEndSequences) && win.__stEndSequences.length) {
      var seqList = win.__stEndSequences.splice(0, win.__stEndSequences.length);
      for (var si = seqList.length - 1; si >= 0; si--) {
        try { if (typeof seqList[si] === 'function') seqList[si](); } catch (_) {}
      }
    }
    if (win.__stEndSequence) {
      var endSeq = win.__stEndSequence;
      win.__stEndSequence = null;
      try { endSeq(); } catch (_) {}
    }
    if (win.__stCancelLoading) { win.__stCancelLoading(); win.__stCancelLoading = null; }
    var active = win.__stActiveVoice;
    win.__stActiveVoice = null;
    if (active && typeof active.pause === 'function') {
      try { active.pause(); } catch (_) {}
    }
    if (active && active.__stFinish) active.__stFinish();
    try {
      if (win._kokoroFastTTS && typeof win._kokoroFastTTS.stop === 'function') win._kokoroFastTTS.stop();
    } catch (_) {}
    try {
      if (typeof win.__stStopFallbackSpeech === 'function') win.__stStopFallbackSpeech();
    } catch (_) {}
  }

  function playRecordedAudioUri(win, uri, onDone, opts) {
    var clean = safeAudioUri(uri);
    var finished = false;
    var finish = function () {
      if (finished) return;
      finished = true;
      if (win && win.__stActiveVoice && win.__stActiveVoice.__stToken === token) win.__stActiveVoice = null;
      if (typeof onDone === 'function') onDone();
    };
    var token = {};
    if (!clean || !win || typeof win.Audio !== 'function') {
      finish();
      return false;
    }
    try {
      if (!(opts && opts.keepSeq)) stopKokoroVoice(win);
      var clip = new win.Audio(clean);
      var effRate = (opts && opts.rate) || (win && win.__stDefaultAudioRate) || 1;
      var sharedSlow = getSharedUdlSlowRate(win);
      if (sharedSlow < 1 && effRate > sharedSlow) effRate = sharedSlow;
      if (effRate && effRate !== 1) {
        clip.playbackRate = effRate;
        try { clip.preservesPitch = true; } catch (_) {}
      }
      if (opts && typeof opts.timeline === 'function' && typeof clip.addEventListener === 'function') {
        clip.addEventListener('timeupdate', function () {
          if (!finished && win.__stActiveVoice === clip) opts.timeline(clip.currentTime, clip.duration);
        });
      }
      clip.__stToken = token;
      clip.__stFinish = finish;
      win.__stActiveVoice = clip;
      var onEnd = function () {
        if (finished) return;
        finish();
        if (opts && typeof opts.onEnded === 'function') opts.onEnded();
      };
      var onError = function () {
        if (finished) return;
        finish();
        if (opts && typeof opts.onError === 'function') opts.onError();
      };
      if (typeof clip.addEventListener === 'function') {
        clip.addEventListener('ended', onEnd);
        clip.addEventListener('error', onError);
      } else {
        clip.onended = onEnd;
        clip.onerror = onError;
      }
      // A quick pause can reject a still-pending play() request. Only
      // the latest, uncancelled request may report a playback failure.
      clip.__stResume = function () {
        var request = {};
        clip.__stPlayRequest = request;
        var pr = clip.play();
        if (opts && opts.followWords && typeof win.requestAnimationFrame === 'function') {
          var previous=-1;
          // Media timeupdate may arrive only four times per second. Use
          // the audio clock for short words and resume from a real pause.
          function frame() {
            if (finished || clip.paused || request!==clip.__stPlayRequest || win.__stActiveVoice!==clip) return;
            var current=clip.currentTime;
            if (current!==previous) { opts.timeline(current, clip.duration);previous=current; }
            win.requestAnimationFrame(frame);
          }
          win.requestAnimationFrame(frame);
        }
        if (pr && typeof pr.catch === 'function') pr.catch(function () {
          if (clip.__stPlayRequest === request) onError();
        });
      };
      clip.__stResume();
      return true;
    } catch (_) {
      finish();
      return false;
    }
  }

  function playKokoroSequence(win, uris, gapMs, onAllDone, onStep, onFailure, timeline, rate, keepSeq) {
    var valid = [];
    (Array.isArray(uris) ? uris : []).forEach(function (u) {
      var clean = safeAudioUri(u);
      if (clean) valid.push(clean);
    });
    if (!valid.length) {
      if (typeof onAllDone === 'function') onAllDone();
      if (typeof onFailure === 'function') onFailure();
      return false;
    }
    if (!keepSeq) stopKokoroVoice(win);
    var seq = win ? win.__stVoiceSeq : 0;
    var gap = typeof gapMs === 'number' && gapMs >= 0 ? gapMs : 110;
    var sched = (win && typeof win.setTimeout === 'function') ? function (fn, ms) { return win.setTimeout(fn, ms); } : setTimeout;
    var idx = 0;
    var finished = false;
    // An interruption can land in the gap between two clips. Clear the old
    // highlights now so its pending timer cannot erase the next selection.
    var finishSequence = function (completed) {
      if (finished) return;
      finished = true;
      popEndSequence(win, finishSequence);
      if (win && win.__stEndSequence === finishSequence) win.__stEndSequence = null;
      if (typeof onAllDone === 'function') onAllDone(completed === true);
    };
    if (win) {
      if (keepSeq) pushEndSequence(win, finishSequence);
      else win.__stEndSequence = finishSequence;
    }
    function failed() {
      if (finished) return;
      finishSequence();
      if (typeof onFailure === 'function') onFailure();
    }
    var step = function () {
      if (finished || (win && win.__stVoiceSeq !== seq) || idx >= valid.length) return finishSequence();
      var curIdx = idx;
      var cur = valid[curIdx];
      idx += 1;
      if (typeof onStep === 'function') { try { onStep(curIdx); } catch (_) {} }
      // An interrupted or failed clip must not advance the highlight as
      // though the child heard it. Only a natural end starts the next word.
      var started = playRecordedAudioUri(win, cur, null, {
        keepSeq:true, rate:rate, timeline:timeline, followWords:!!timeline, onError:failed, onEnded:function () {
          if (finished || (win && win.__stVoiceSeq !== seq)) return finishSequence();
          if (idx >= valid.length) return finishSequence(true);
          sched(step, typeof gapMs === 'function' ? gapMs(curIdx) : gap);
        }
      });
      if (!started) failed();
    };
    step();
    return true;
  }

  // Decode a base64 MP3 data URI, strip optional leading ID3v2 and Info/Xing
  // VBR header frames, and measure its exact MPEG-2 Layer III frame count and
  // frame duration so both 24 kHz and 22.05 kHz packs join and sync accurately.
  function stripAndMeasureMp3(win, uri) {
    var prefix = 'data:audio/mpeg;base64,';
    if (!win || typeof win.atob !== 'function') return null;
    var clean = safeAudioUri(uri);
    if (!clean || clean.indexOf(prefix) !== 0) return null;
    var bytes = win.atob(clean.slice(prefix.length));
    var at = 0;
    if (bytes.slice(0, 3) === 'ID3' && bytes.length >= 10) {
      at = 10 + ((bytes.charCodeAt(6) << 21) | (bytes.charCodeAt(7) << 14) | (bytes.charCodeAt(8) << 7) | bytes.charCodeAt(9));
    }
    if (at + 4 <= bytes.length && bytes.charCodeAt(at) === 0xff && bytes.charCodeAt(at + 1) === 0xf3) {
      var b2 = bytes.charCodeAt(at + 2) & 0xfd;
      var xLen = b2 === 0x44 ? 96 : (b2 === 0x84 ? 192 : (b2 === 0x60 ? 156 : 0));
      if (xLen && /Info|Xing/.test(bytes.slice(at, at + xLen))) at += xLen;
    }
    if (at > 0) bytes = bytes.slice(at);
    if (bytes.length < 4 || bytes.charCodeAt(0) !== 0xff || bytes.charCodeAt(1) !== 0xf3) return null;
    var k2 = bytes.charCodeAt(2) & 0xfd;
    var baseLen = k2 === 0x44 ? 96 : (k2 === 0x84 ? 192 : (k2 === 0x60 ? 156 : 0));
    if (!baseLen) return null;
    var sampleRate = (k2 === 0x44 || k2 === 0x84) ? 24000 : 22050;
    var frameSec = 576 / sampleRate;
    var silentFrame = k2 === 0x44 ? ('\u00ff\u00f3\u0044\u00c4' + new Array(93).join('\u0000'))
      : (k2 === 0x84 ? ('\u00ff\u00f3\u0084\u00c4' + new Array(189).join('\u0000'))
      : ('\u00ff\u00f3\u0060\u00c4' + new Array(153).join('\u0000')));
    var pos = 0, frames = 0;
    while (pos + 4 <= bytes.length && bytes.charCodeAt(pos) === 0xff && bytes.charCodeAt(pos + 1) === 0xf3 && (bytes.charCodeAt(pos + 2) & 0xfd) === k2) {
      var step = baseLen + ((bytes.charCodeAt(pos + 2) >> 1) & 1);
      if (pos + step > bytes.length) break;
      pos += step;
      frames += 1;
    }
    if (!frames || pos !== bytes.length) return null;
    return { bytes: bytes, silentFrame: silentFrame, frames: frames, frameSec: frameSec, duration: frames * frameSec, sampleRate: sampleRate };
  }

  // Copy references, not audio, from the shared recordings. A page is used
  // only while its recording still says exactly what the passage prints.
  function adoptMinibookReads(win, bank) {
    var shelf = win && win.AlloPathwayBookAudio, comp = win && win.AlloStoryTrailCompReads;
    if (!(shelf || comp) || !bank || !bank.words) return;
    Object.keys(MINIBOOK_READS).forEach(function (id) {
      if (bank.bookReads && bank.bookReads[id]) return;
      var from = MINIBOOK_READS[id], pack = typeof from === 'string' ? comp && { books: comp.reads } : shelf && shelf[minibookPack(id).slice(8)];
      var pages = pack && pack.books && pack.books[from];
      var task = listeningTask(id), lines = task ? passageSentencesOf(task) : [];
      if (!Array.isArray(pages) || !lines.length || pages.length !== lines.length) return;
      var clips = pages.map(function (page, i) { return page && page.text === lines[i] ? safeAudioUri(page.src) : ''; });
      if (!clips.every(Boolean)) return;
      if (!bank.bookReads) bank.bookReads = {};
      bank.bookReads[id] = clips;
      var wm = pages.map(function (page) { return Array.isArray(page && page.marks) ? page.marks.slice() : null; });
      if (wm.every(function (row) { return Array.isArray(row) && row.length > 0; })) {
        if (!bank.bookReadMeta) bank.bookReadMeta = {};
        bank.bookReadMeta[id] = { wordMarks: wm };
      }
      passageWordTokens(task).words.forEach(function (word) {
        if (bank.words[word] || (bank.wordPacks && bank.wordPacks[word]) || !pack.words) return;
        // "tennis-ball" is one recording. It also reads "tennis" when tapped.
        var key = Object.prototype.hasOwnProperty.call(pack.words, word) ? word : Object.keys(pack.words).filter(function (w) { return w.indexOf(word + '-') === 0; })[0];
        var spoken = key && safeAudioUri(pack.words[key]);
        if (spoken) bank.words[word] = spoken;
      });
    });
  }
  // The pages are separate MP3s with the same format, so their frames can be
  // joined. A silent frame repeats between them to leave time for a breath.
  var MINIBOOK_REST_FRAMES = 12;
  function minibookRecording(win, bank, id) {
    var clips = bank && bank.bookReads && bank.bookReads[id], prefix = 'data:audio/mpeg;base64,';
    if (!Array.isArray(clips) || !clips.length || !win || typeof win.atob !== 'function') return '';
    var made = win.__stBookReads || (win.__stBookReads = Object.create(null));
    if (made[id] && sameMinibookClips(made[id].clips, clips)) return made[id].src;
    try {
      var frame = '', pages = clips.map(function (uri) {
        var info = stripAndMeasureMp3(win, uri);
        if (!info) throw new Error('Unexpected recording');
        if (!frame) frame = info.silentFrame;
        if (info.silentFrame !== frame) throw new Error('Mixed recording formats');
        return info.bytes;
      });
      made[id] = { clips: clips.slice(), src: prefix + win.btoa(pages.join(new Array(MINIBOOK_REST_FRAMES + 1).join(frame))) };
      return made[id].src;
    } catch (_) { return ''; }
  }
  function sameMinibookClips(saved, clips) {
    return saved && saved.length === clips.length && clips.every(function (clip, i) { return clip === saved[i]; });
  }
  // Dynamically compute exact sentence marks, total duration, and loaded pack
  // word marks directly from the active MP3 pack (24 kHz or 22.05 kHz).
  function minibookTiming(win, bank, id) {
    var clips = bank && bank.bookReads && bank.bookReads[id];
    if (!Array.isArray(clips) || !clips.length || !win || typeof win.atob !== 'function') return null;
    var cache = win.__stBookTiming || (win.__stBookTiming = Object.create(null));
    if (cache[id] && sameMinibookClips(cache[id].clips, clips)) return cache[id].value;
    try {
      var marks = [], elapsedFrames = 0, frameSec = 0, sampleRate = 0, frame = '';
      for (var i = 0; i < clips.length; i++) {
        var info = stripAndMeasureMp3(win, clips[i]);
        if (!info || !info.frames) return null;
        if (!frameSec) { frameSec = info.frameSec; sampleRate = info.sampleRate; frame = info.silentFrame; }
        if (info.silentFrame !== frame) return null;
        marks.push(Number((elapsedFrames * frameSec).toFixed(3)));
        elapsedFrames += info.frames + (i < clips.length - 1 ? MINIBOOK_REST_FRAMES : 0);
      }
      var duration = Number((elapsedFrames * frameSec).toFixed(3));
      var meta = bank && bank.bookReadMeta && bank.bookReadMeta[id];
      var task = listeningTask(id);
      var wordMarks = (meta && Array.isArray(meta.wordMarks)) ? meta.wordMarks : (task && task.data && Array.isArray(task.data.wordMarks) ? task.data.wordMarks : null);
      var value = { marks: marks, duration: duration, wordMarks: wordMarks, sampleRate: sampleRate };
      cache[id] = { clips: clips.slice(), value: value };
      return value;
    } catch (_) { return null; }
  }

  // Keep optional packet recordings separate from the core story audio.
  // A cached lesson or a temporary fetch failure can still use the word clips.
  // Shorter text has its own recordings. Match the actual printed line
  // before playing any clip, including when reading a comparison aloud.
  function plainVoiceSection(id) {
    return READ_PASSAGE_META[id] && SIMPLE_READ_SENTENCES[id] ? 'plain_' + READ_PASSAGE_META[id].band : '';
  }
  function plainClip(bank, id, text) {
    var source = bank && bank[plainVoiceSection(id)];
    return safeAudioUri(bank && bank.plainLines && bank.plainLines[text]) ||
      safeAudioUri(source && source['line:' + text]);
  }
  function packetVoiceSections(key) {
    return Array.from(new Set(readingPacketIds(key).map(function (id) {
      return 'packet_' + READ_PASSAGE_META[id].band;
    })));
  }
  function packetClip(bank, kind, text) {
    if (!bank || !text) return '';
    var key = kind + ':' + text;
    // The shorter-reading books also carry packet feedback for both wordings.
    return safeAudioUri((bank.packet_shared && bank.packet_shared[key]) || (bank.packet_early && bank.packet_early[key]) ||
      (bank.packet_growing && bank.packet_growing[key]) || (bank.packet_fluent && bank.packet_fluent[key]) ||
      (kind === 'line' && ((bank.plain_early && bank.plain_early[key]) || (bank.plain_growing && bank.plain_growing[key]) ||
        (bank.plain_fluent && bank.plain_fluent[key]))));
  }
  function packetWordsReady(bank, key) {
    if (!bank || !bank.packetRevision || !bank.packet_shared || !bank.words) return false;
    var ids = readingPacketIds(key);
    return ids.length > 0 && ids.every(function (id) {
      if (!bank['packet_' + READ_PASSAGE_META[id].band]) return false;
      var text = passageSentencesOf(listeningTask(id)).concat(SIMPLE_READ_SENTENCES[id] || []).join(' ');
      return packetPrintedWords(text).every(function (word) {
        if (word === 'a' || word === 'i') return !!safeAudioUri(bank.letters && bank.letters[word]);
        return !!(packetClip(bank, 'word', word) || safeAudioUri(bank.words[word]));
      });
    });
  }
  function missingVoicePacks(bank, words, sections, includeOptional) {
    if (!bank || !bank.wordPacks) return [];
    var ids = [];
    if (sections && sections.indexOf('sounds') >= 0 && !bank.guides) ids.push('sounds');
    if (sections && sections.indexOf('companion') >= 0 && !bank.companion) ids.push('companion');
    if (sections && sections.indexOf('examples') >= 0 && !bank.vocabDefs) ids.push('examples');
    if (sections && sections.indexOf('vocab_apply') >= 0 && !bank.vocabApply) ids.push('vocab_apply');
    if (sections && sections.indexOf('riddles') >= 0 && !bank.riddles) ids.push('riddles');
    if (sections && sections.indexOf('glossary') >= 0 && !bank.glossary) ids.push('glossary');
    if (sections && sections.indexOf('listening') >= 0 && !bank.listening) ids.push('listening');
    if (sections && sections.indexOf('listening_ext') >= 0 && !bank.listeningExt) ids.push('listening_ext');
    if (sections && sections.indexOf('passages_ext') >= 0 && !bank.passagesExt) ids.push('passages_ext');
    if (sections && sections.indexOf('books') >= 0 && !bank.books) ids.push('books');
    if (sections && sections.indexOf('harbor') >= 0 && !bank.harbor) ids.push('harbor');
    if (sections && sections.indexOf('worlds') >= 0 && !bank.worlds) ids.push('worlds');
    if (includeOptional && bank.packetRevision && sections) {
      ['packet_shared', 'packet_early', 'packet_growing', 'packet_fluent', 'plain_early', 'plain_growing', 'plain_fluent'].forEach(function (id) {
        if (sections.indexOf(id) >= 0 && !bank[id]) ids.push(id);
      });
    }
    (sections || []).forEach(function (id) {
      if (!isMinibookReadId(id) || (bank.bookReads && bank.bookReads[id])) return;
      if (ids.indexOf(minibookPack(id)) < 0) ids.push(minibookPack(id));
    });
    (sections || []).forEach(function (id) {
      if (typeof id !== 'string' || VILLAGE_VOICES.indexOf(id.split('_')[0]) < 0) return;
      if (KOKORO_PACK_SCRIPTS[id] && !bank[id] && ids.indexOf(id) < 0) ids.push(id);
    });
    if (sections && sections.indexOf('readback') >= 0 && !bank.readback) ids.push('readback');
    (Array.isArray(words) ? words : []).forEach(function (raw) {
      var word = String(raw || '').trim().toLowerCase();
      if (PROTO_BLOCK[word] || bank.words[word]) return;
      var id = bank.wordPacks[word];
      if (Number.isInteger(id) && KOKORO_PACK_SCRIPTS[id] && ids.indexOf(id) < 0) ids.push(id);
    });
    return ids;
  }

  function lessonRecordings(config) {
    if (config.packetOnly === true) {
      var assigned = readingPacketIds(config.listening);
      if (!assigned.length) return { words: [], sections: [] };
      var packetSections = ['listening', 'listening_ext', 'glossary', 'packet_shared'].concat(packetVoiceSections(config.listening));
      if (assigned.some(isPassagesExtReadId)) packetSections.push('passages_ext');
      assigned.forEach(function (id) { if (isMinibookReadId(id)) packetSections.push(id); });
      var packetWords = collectStandalonePassageTokens(assigned, null, [], true).words;
      assigned.forEach(function (id) {
        var section = plainVoiceSection(id);
        if (!section) return;
        if (packetSections.indexOf(section) < 0) packetSections.push(section);
        packetWords = packetWords.concat(packetPrintedWords(SIMPLE_READ_SENTENCES[id].join(' ')));
      });
      if (config.homeLang && packetWords.some(function (word) { return !!(lookupVocabCognate(word, config.homeLang) && getCognateAudioKey(word)); })) {
        packetSections.push('vocab_apply');
      }
      return { words: Array.from(new Set(packetWords.concat(packetPromptWords(config.listening)))), sections: packetSections };
    }
    var subject = config.subject || 'phonics';
    var words = lessonItems(subject, config.words);
    var need = words.concat(soundStoryWords(config.soundBook)), sections = ['books', 'companion', 'glossary'];
    var visitor = storyChoice(config.story) || (config.seed && createStoryRun(config).visitor.id);
    if (visitor || (config.adventure && config.adventure.world)) sections.push('worlds');
    if (visitor === 'mina') sections.push('harbor');
    else if (visitor) sections.push(visitor,visitor + '_' + subject);
    if (subject === 'math' && clockList(config.words).length && visitor !== 'bram') sections.push('bram','bram_math');
    var listenRecIds = listeningIds(config.listening, config.customPassage, config.customPassages);
    if (listenRecIds.length) {
      if (listenRecIds.some(function (id) { return isRecordedReadId(id) || id.indexOf('math') === 0 || id.indexOf('sentence') === 0; })) {
        sections.push('listening');
      }
      if (listenRecIds.some(function (id) { return isExtendedReadId(id) || isExtendedMathSentId(id); })) sections.push('listening_ext');
      if (listenRecIds.some(function (id) { return isPassagesExtReadId(id); })) sections.push('passages_ext');
      listenRecIds.forEach(function (id) { if (isMinibookReadId(id)) sections.push(id); });
      listenRecIds.forEach(function (id) {
        var section = plainVoiceSection(id);
        if (section && sections.indexOf(section) < 0) sections.push(section);
      });
      var packetBooks = packetVoiceSections(config.listening);
      if (packetBooks.length) {
        ['listening', 'listening_ext', 'glossary', 'packet_shared'].concat(packetBooks).forEach(function (section) {
          if (sections.indexOf(section) < 0) sections.push(section);
        });
      }
      var passToks = collectStandalonePassageTokens(listenRecIds, config.customPassage, config.customPassages);
      need = need.concat(passToks.words, packetPromptWords(config.listening));
    }
    var lesson = subject==='phonics' && studyId(words);
    var matching = LISTEN_MATCHES[lesson];
    if (lesson) need=need.concat(dockRhymes(lesson));
    if (matching) Object.keys(matching).forEach(function (key) { if (key!=='ask') need.push(matching[key]); });
    if (subject !== 'math') {
      sections.push('sounds');
      if (words.some(function (w) { return TRAIL_LINES[w] || (subject === 'vocab' && vocabularyReading(w)); })) sections.push('readback');
      if (subject === 'vocab' || words.some(hasWordSentence)) sections.push('examples');
      if (subject === 'vocab') sections.push('vocab_apply');
      if (subject === 'phonics' && words.some(function (w) { return !!getWordClueAudioKey(w); })) sections.push('riddles');
      words.forEach(function (w) {
        if (subject === 'phonics') {
          need = need.concat(wordFamily(w));
          if (MEANING_PAIRS[w]) need.push(MEANING_PAIRS[w].mate);
        }
        var reading = subject === 'vocab' && vocabularyReading(w);
        if (reading) need = need.concat(reading.words);
        if (TRAIL_LINES[w]) need = need.concat(TRAIL_LINES[w].toLowerCase().match(/[a-z'-]+/g));
      });
    }
    return { words: Array.from(new Set(need)), sections: sections };
  }

  function voiceClipsReady(win, words, sections) {
    var bank = getVoiceBank(win);
    return !!(bank && bank.words && !missingVoicePacks(bank, words, sections).length);
  }

  // A loaded pack can be incomplete. Check each selected story before
  // offering a file whose read-aloud must work without a connection.
  function packetRecordingsReady(bank, key) {
    var ids = readingPacketIds(key);
    return !!(bank && ids.length && ids.every(function (id) {
      if (isRecordedReadId(id)) return !!safeAudioUri(bank.listening && bank.listening[id]);
      var group = isPassagesExtReadId(id) ? bank.passagesExt : bank.listeningExt;
      var clips = isMinibookReadId(id) ? bank.bookReads && bank.bookReads[id] :
        group && group[id] && group[id].clips;
      var lines = passageSentencesOf(listeningTask(id));
      return Array.isArray(clips) && clips.length === lines.length && lines.length > 0 &&
        lines.every(function (_, i) { return !!safeAudioUri(clips[i]); });
    }));
  }

  function voiceScript(doc, win, src, check) {
    var host = doc && (doc.head || doc.body || doc.documentElement);
    if (!host || !win || typeof doc.createElement !== 'function') return Promise.resolve(null);
    var loads = win.__stVoiceScripts || (win.__stVoiceScripts = Object.create(null));
    if (loads[src]) return loads[src];
    var request = new Promise(function (resolve) {
      try {
        var el = doc.createElement('script');
        el.src = src; el.async = true;
        function finish(ok) {
          if (el.parentNode) el.parentNode.removeChild(el);
          resolve(ok && check() ? getVoiceBank(win) : null);
        }
        el.addEventListener('load', function () { finish(true); });
        el.addEventListener('error', function () { finish(false); });
        host.appendChild(el);
      } catch (_) { resolve(null); }
    });
    // Keep only in-flight requests. A missing file can be retried on the
    // next gesture. A loaded pack is already cached in bank.words.
    loads[src] = request.then(function (result) {
      delete loads[src];
      if (result && src === KOKORO_BANK_SCRIPT && typeof win.dispatchEvent === 'function' && typeof win.Event === 'function') {
        try { win.dispatchEvent(new win.Event('st:voices-loaded')); } catch (_) {}
      }
      return result;
    });
    return loads[src];
  }

  function missingShardWordList(bank, words, win) {
    if (!bank || !bank.words || !win || typeof win.__stLoadWordClips !== 'function' || !Array.isArray(words)) return [];
    var missed = win.__stShardMissedWords;
    var seen = Object.create(null);
    var out = [];
    words.forEach(function (raw) {
      var w = String(raw || '').trim().toLowerCase();
      if (!w || seen[w] || PROTO_BLOCK[w] || bank.words[w] || (missed && missed[w])) return;
      seen[w] = true;
      out.push(w);
    });
    return out;
  }

  function ensureKokoroVoices(doc, win, words, sections) {
    var existing = getVoiceBank(win);
    function loadPackScripts(bank, ids) {
      return Promise.all(ids.map(function (id) {
        var revision = (id === 'worlds' && bank.worldsRevision) || (id === 'companion' && bank.companionRevision) ||
          (/^(packet|plain)_/.test(id) && bank.packetRevision) || bank.packRevision;
        var src = KOKORO_PACK_SCRIPTS[id] + '?v=' + encodeURIComponent(revision);
        return voiceScript(doc, win, src, function () {
          if (id === 'comp_reads' || String(id).indexOf('pathway_') === 0) adoptMinibookReads(win, bank);
          return getVoiceBank(win) === bank;
        });
      }));
    }
    function loadExtras(bank) {
      if (!bank) return null;
      adoptMinibookReads(win, bank);
      var needed = missingVoicePacks(bank, words, sections, true);
      var missingShardWords = missingShardWordList(bank, words, win);
      if (!needed.length && !missingShardWords.length) return bank;
      var sectionIds = needed.filter(function (id) { return typeof id === 'string'; });
      var packIds = needed.filter(function (id) { return Number.isInteger(id); });
      var work = sectionIds.length ? loadPackScripts(bank, sectionIds) : Promise.resolve([]);
      if (packIds.length || missingShardWords.length) {
        if (win && typeof win.__stLoadWordClips === 'function') {
          work = work.then(function () {
            if (!missingShardWords.length) return false;
            return Promise.resolve(win.__stLoadWordClips(missingShardWords, bank, doc, win)).then(function (ok) {
              var missed = win.__stShardMissedWords || (win.__stShardMissedWords = Object.create(null));
              missingShardWords.forEach(function (w) {
                if (!bank.words[w]) missed[w] = true;
              });
              return ok;
            }).catch(function () { return false; });
          }).then(function () {
            var stillMissing = missingVoicePacks(bank, words, null).filter(function (id) { return Number.isInteger(id); });
            return stillMissing.length ? loadPackScripts(bank, stillMissing) : [];
          });
        } else if (packIds.length) {
          work = sectionIds.length
            ? work.then(function () { return loadPackScripts(bank, packIds); })
            : loadPackScripts(bank, packIds);
        }
      }
      return work.then(function () { return voiceClipsReady(win, words, sections) ? bank : null; });
    }
    if (existing) return Promise.resolve(loadExtras(existing));
    return voiceScript(doc, win, KOKORO_BANK_SCRIPT, function () { return !!getVoiceBank(win); }).then(loadExtras);
  }

  // Keep the spoken text paired with its source. A teacher's own sentence
  // must never trigger an example recorded for a different prompt.
  function vocabularyReading(word) {
    var entry = VOCAB_BY_WORD[word];
    if (!entry || VOCAB_READBACK_EXCLUDED[word]) return null;
    var sentence = entry.blank.replace('___', entry.word);
    return {
      meaning:entry.def, sentence:sentence,
      words:(entry.def + ' ' + sentence).toLowerCase().match(/[a-z'-]+/g)
    };
  }

  function villageWordSection(id, word) {
    if (VILLAGE_VOICES.indexOf(id) < 0 || !word || soundTiles(word).length) return '';
    return VILLAGE_STUDIES[id].vocab.words.some(function (row) { return row[0] === word; }) ? villageVoiceMap(id)[word + '.'] || '' : '';
  }
  function villageWordClip(win, id, word) {
    var section = villageWordSection(id, word), bank = getVoiceBank(win);
    return section && bank && bank[section] ? safeAudioUri(bank[section][word + '.']) : '';
  }
  function lookupKokoroWord(win, word) {
    var bank = getVoiceBank(win);
    var key = String(word || '').trim().toLowerCase();
    if (!bank || !bank.words || !key || PROTO_BLOCK[key]) return '';
    return safeAudioUri(bank.words[key]);
  }

  function clipsForKeys(source, keys) {
    if (!source || !keys || !keys.length) return [];
    var clips = keys.map(function (key) { return safeAudioUri(source[key]); });
    return clips.every(Boolean) ? clips : [];
  }

  function resolvePhonemeClips(bank, grapheme, wholeWord, tileIdx) {
    var key = String(grapheme || '').trim().toLowerCase();
    if (!bank || !bank.phonemes || !key || PROTO_BLOCK[key]) return [];
    if (!wholeWord) return clipsForKeys(bank.phonemes, [key]);
    var tiles = soundTiles(wholeWord);
    var tile = typeof tileIdx === 'number' ? tiles[tileIdx] : tiles.find(function (t) { return t.text === key; });
    return tile && tile.text === key ? clipsForKeys(bank.phonemes, tile.sounds) : [];
  }

  function lookupKokoroPhonemeSteps(win, word) {
    var bank = getVoiceBank(win);
    var lower = String(word || '').trim().toLowerCase();
    if (!bank || !bank.phonemes || !lower) return [];
    var steps = [], complete = true;
    soundTiles(lower).forEach(function (tile, tileIdx) {
      tile.sounds.forEach(function (key) {
        var uri = safeAudioUri(bank.phonemes[key]);
        if (!uri) complete = false;
        steps.push({ uri: uri, tileIdx: tileIdx, grapheme: tile.text, sound: key });
      });
    });
    return complete ? steps : [];
  }

  function lookupKokoroPhonemes(win, word) {
    return lookupKokoroPhonemeSteps(win, word).map(function (st) { return st.uri; });
  }

  function lookupKokoroCue(win, cueKey) {
    var bank = getVoiceBank(win);
    var key = String(cueKey || '').trim();
    if (!bank || !bank.cues || !key || PROTO_BLOCK[key]) return '';
    return safeAudioUri(bank.cues[key]);
  }

  function lookupVocabDef(win, word) {
    var bank = getVoiceBank(win);
    var key = String(word || '').trim().toLowerCase();
    if (!bank || !bank.vocabDefs || !key || PROTO_BLOCK[key]) return '';
    return safeAudioUri(bank.vocabDefs[key]);
  }

  function lookupVocabExample(win, word) {
    var bank = getVoiceBank(win);
    var key = String(word || '').trim().toLowerCase();
    if (!bank || !bank.vocabExamples || !key || PROTO_BLOCK[key]) return '';
    return safeAudioUri(bank.vocabExamples[key]);
  }

  function resolveSentenceKey(word) {
    var k = String(word || '').trim().toLowerCase();
    if (!k || PROTO_BLOCK[k]) return '';
    return WORD_SENTENCE_ALIASES[k] || k;
  }

  function hasWordSentence(word) {
    var sk = resolveSentenceKey(word);
    return !!(sk && WORD_SENTENCE_KEYS[sk]);
  }

  function lookupWordSentence(win, word) {
    var bank = getVoiceBank(win);
    var sk = resolveSentenceKey(word);
    if (!bank || !bank.wordSentences || !sk || PROTO_BLOCK[sk]) return '';
    return safeAudioUri(bank.wordSentences[sk]);
  }

  function lookupMorphExplain(win, word) {
    var bank = getVoiceBank(win);
    var key = String(word || '').trim().toLowerCase();
    if (!bank || !bank.morphExplains || !key || PROTO_BLOCK[key]) return '';
    return safeAudioUri(bank.morphExplains[key]);
  }

  function speakOfflineText(win, textOrWord, rate, onDone) {
    var key = String(textOrWord || '').trim();
    if (!key) return false;
    var playOpts = (typeof rate === 'number' && rate > 0) ? { rate: rate } : undefined;
    var cueUri = lookupKokoroCue(win, key);
    if (cueUri) return playRecordedAudioUri(win, cueUri, onDone, playOpts);
    var wordUri = lookupKokoroWord(win, key);
    if (wordUri) return playRecordedAudioUri(win, wordUri, onDone, playOpts);
    return false;
  }

  var LONG_OW_WORDS = { snow: 1, glow: 1, slow: 1, flow: 1, grow: 1, blow: 1, show: 1, throw: 1, bow: 1, row: 1, low: 1, tow: 1, mow: 1, sow: 1, bowline: 1, crow: 1, know: 1, flown: 1, grown: 1, shown: 1, known: 1, thrown: 1, blown: 1, bowl: 1, own: 1, shadow: 1, window: 1, yellow: 1, willow: 1, pillow: 1, follow: 1, hollow: 1, meadow: 1, burrow: 1, arrow: 1, sparrow: 1, rainbow: 1, elbow: 1, below: 1 };
  var SOFT_G_WORDS = { gem: 1, gym: 1, gel: 1, gene: 1, age: 1, cage: 1, page: 1, rage: 1, sage: 1, stage: 1, wage: 1, huge: 1, germ: 1, gist: 1, large: 1, barge: 1, charge: 1, change: 1, range: 1, strange: 1, hinge: 1, fringe: 1, lunge: 1, plunge: 1, sponge: 1 };
  var NON_PAST_ED = { sled: 1, shed: 1, fled: 1, bled: 1, sped: 1, bred: 1, shred: 1 };
  var NON_PLURAL_S = { this: 1, thus: 1, plus: 1, lens: 1, news: 1, bias: 1, atlas: 1, gas: 1, bus: 1, yes: 1, his: 1, has: 1, was: 1, its: 1 };
  var IRREGULAR_WORDS = { one: 1, two: 1, said: 1, was: 1, the: 1, they: 1, were: 1, what: 1, does: 1, done: 1, have: 1, give: 1, live: 1, love: 1, come: 1, some: 1, from: 1, very: 1, been: 1, sure: 1 };
  function detectPhonicsPattern(word) {
    var w = String(word || '').trim().toLowerCase();
    if (!w || !/^[a-z'-]+$/.test(w)) return '';
    if (getWordSyllables(w)) return 'Multisyllabic';
    if (/(?:tch|dge)/.test(w)) {
      var tm = /(tch|dge)/.exec(w);
      return 'Trigraph ' + tm[1];
    }
    if (w.length >= 4 && /ed$/.test(w) && !/eed$/.test(w) && !NON_PAST_ED[w]) return 'Past ending -ed';
    if (/(?:sh|ch|th|wh|ph)/.test(w)) {
      var dm = /(sh|ch|th|wh|ph)/.exec(w);
      return 'Digraph ' + dm[1];
    }
    if (/(?:oi|oy|ou|ow)/.test(w)) {
      if (w.indexOf('ow') >= 0 && LONG_OW_WORDS[w]) return 'Vowel team ow (long o)';
      var dpm = /(oi|oy|ou|ow)/.exec(w);
      return 'Diphthong ' + dpm[1];
    }
    if (/(?:ai|ay|ee|ea|oa|oo)/.test(w)) {
      var vtm = /(ai|ay|ee|ea|oa|oo)/.exec(w);
      return 'Vowel team ' + vtm[1];
    }
    if (/^(?:kn|wr)/.test(w)) return 'Silent letter ' + w.slice(0, 2);
    if (/mb$/.test(w) && w.length >= 4) return 'Silent letter mb';
    if (w.indexOf('eigh') >= 0 && w !== 'height' && w !== 'sleight') return 'Vowel team eigh (long a)';
    if (w.indexOf('igh') >= 0) return 'Vowel team igh (long i)';
    if (/(?:ar|er|ir|or|ur)/.test(w)) {
      var rcm = /(ar|er|ir|or|ur)/.exec(w);
      return 'R-controlled ' + rcm[1];
    }
    if (/[^e]e$/.test(w) && w.length >= 4 && /[aeiou][^aeiou]e$/.test(w)) return 'Silent-e (VCe)';
    if (/^(?:ate|ape|ale|ave|use|eve|eke)$/.test(w)) return 'Silent-e (VCe)';
    if (w.length >= 4 && /[bcdfghjklmnpqrtvwxyz]s$/.test(w) && !/ss$/.test(w) && !NON_PLURAL_S[w]) return 'Plural -s';
    if (w.indexOf('ck') >= 0) return 'Digraph ck';
    if (w.indexOf('qu') >= 0) return 'Consonant team qu';
    if (SOFT_G_WORDS[w]) return 'Soft g (/j/)';
    if (/^c[eiy]|ce$/.test(w)) return 'Soft c (/s/)';
    if (w.length >= 4 && /(ff|ll|ss|zz)$/.test(w)) return 'Double ending -' + w.slice(-2);
    if (/^(?:bl|br|cl|cr|dr|fl|fr|gl|gr|pl|pr|sc|sk|sl|sm|sn|sp|st|sw|tr)/.test(w)) return 'Consonant blend';
    if (w.length >= 4 && /(?:nd|nt|mp|st|ft|lt|lk|sk|sp|pt|ct|ld|lf|lm|lp|nk)$/.test(w)) return 'Ending blend -' + w.slice(-2);
    if (/^[bcdfghjklmnpqrstvwxyz][aeiou][bcdfghjklmnpqrstvwxyz]$/.test(w)) return 'Short vowel CVC';
    if (/^(?:be|he|me|we|go|no|so|hi)$/.test(w)) return 'Open syllable';
    if (IRREGULAR_WORDS[w]) return 'Irregular spelling';
    return '';
  }
  function buildMathStrategyTip(exprText, mode) {
    var f = parseMathFact(exprText);
    if (!f) return '';
    var solved = mode === 'solved';
    if (f.op === '+') {
      if (f.a === 0 || f.b === 0) {
        var nonZero = f.a === 0 ? f.b : f.a;
        return solved ? ('Zero rule: adding 0 keeps ' + nonZero + ' the same.') : 'Zero clue: adding zero changes nothing.';
      }
      if (f.a + f.b === 10) {
        if (f.a === 5 && f.b === 5) return solved ? 'Make-10 double: 5 and 5 make exactly 10!' : 'Doubles and make-ten clue: picture two equal groups of 5.';
        return solved ? ('Make-10 pair: ' + f.a + ' and ' + f.b + ' make exactly 10!') : 'Fill one ten-frame with both addends and check if every box is full.';
      }
      if (f.a === f.b) return solved ? ('Doubles fact: two groups of ' + f.a + ' equal ' + f.answer + '.') : ('Doubles clue: picture two equal rows of ' + f.a + '.');
      if (Math.abs(f.a - f.b) === 1) {
        var lo = Math.min(f.a, f.b);
        return solved ? ('Near-double: ' + lo + ' + ' + lo + ' = ' + (lo * 2) + ', plus 1 = ' + f.answer + '.') : ('Near-double clue: double ' + lo + ', then add 1 more.');
      }
      var addBridge = openLineBridge(f);
      if (addBridge) {
        return solved
          ? ('Bridge to ' + addBridge.mid + ': ' + f.a + ' + ' + addBridge.hop1 + ' = ' + addBridge.mid + ', then ' + addBridge.mid + ' + ' + addBridge.hop2 + ' = ' + f.answer + '.')
          : ('Bridge to ' + addBridge.mid + ' on the open number line: hop +' + addBridge.hop1 + ' to reach ' + addBridge.mid + ' first, then add the rest.');
      }
      if (f.a < 10 && f.b < 10 && f.a + f.b > 10 && (f.a === 7 || f.a === 8 || f.a === 9 || f.b === 7 || f.b === 8 || f.b === 9)) {
        var big = (f.a === 8 || f.a === 9) ? f.a : ((f.b === 8 || f.b === 9) ? f.b : Math.max(f.a, f.b));
        var small = big === f.a ? f.b : f.a;
        var need = 10 - big;
        return solved ? ('Bridge to 10: ' + big + ' + ' + need + ' = 10, then 10 + ' + (small - need) + ' = ' + f.answer + '.') : ('Bridge to 10 on the ten-frame: take ' + need + ' from ' + small + ' to turn ' + big + ' into 10 first.');
      }
      if (f.a + f.b < 10 && Math.min(f.a, f.b) <= 3) {
        var cBig = Math.max(f.a, f.b), cSmall = Math.min(f.a, f.b);
        var hops = [];
        for (var hi = 1; hi <= cSmall; hi++) hops.push(String(cBig + hi));
        return solved
          ? ('Count on ' + cSmall + ' from ' + cBig + ': ' + cBig + ' \u2192 ' + hops.join(', ') + '.')
          : ('Count on clue: start at ' + cBig + ' and count up ' + cSmall + ' more.');
      }
      return solved ? ('Fact family check: ' + f.answer + ' \u2212 ' + f.b + ' = ' + f.a + '.') : '';
    }
    if (f.op === '-') {
      if (f.a < f.b) return solved ? ('Past-zero number line: ' + f.a + ' \u2212 ' + f.b + ' lands at ' + f.answer + '.') : ('Past-zero clue: start at ' + f.a + ' and move left ' + f.b + ' steps past zero.');
      if (f.a === f.b) return solved ? ('Same-number rule: taking away all ' + f.a + ' leaves 0.') : 'Same-number clue: when you take away all of a number, how many remain?';
      if (f.b === 0) return solved ? ('Zero rule: taking away 0 leaves ' + f.a + ' unchanged.') : 'Zero clue: taking away zero changes nothing.';
      if (f.a === 10 && f.b > 0 && f.b < 10) {
        return solved
          ? ('Make-10 partner: ' + f.b + ' + ' + f.answer + ' = 10, so 10 \u2212 ' + f.b + ' = ' + f.answer + '.')
          : ('Make-10 clue: ' + f.b + ' plus what number makes 10?');
      }
      var subBridge = openLineBridge(f);
      if (subBridge) {
        return solved
          ? ('Bridge back to ' + subBridge.mid + ': ' + f.a + ' \u2212 ' + subBridge.hop1 + ' = ' + subBridge.mid + ', then ' + subBridge.mid + ' \u2212 ' + subBridge.hop2 + ' = ' + f.answer + '.')
          : ('Bridge back to ' + subBridge.mid + ' on the open number line: take ' + subBridge.hop1 + ' first, then take the rest.');
      }
      if (f.a > 10 && f.answer < 10 && f.answer >= 0) {
        var toTen = f.a - 10;
        var restSub = 10 - f.answer;
        return solved
          ? ('Bridge back to 10: ' + f.a + ' \u2212 ' + toTen + ' = 10, then 10 \u2212 ' + restSub + ' = ' + f.answer + '.')
          : ('Bridge back to 10: take ' + toTen + ' to reach 10 first, then take the rest.');
      }
      return solved ? ('Think addition to check: ' + f.answer + ' + ' + f.b + ' = ' + f.a + '.') : ('Think addition: ' + f.b + ' plus what number makes ' + f.a + '?');
    }
    if (f.op === '*') {
      if (f.a === 0 || f.b === 0) return solved ? ('Zero property: any number times 0 equals 0.') : 'Zero clue: zero groups means no dots at all.';
      if (f.a === 1 || f.b === 1) {
        var keep = f.a === 1 ? f.b : f.a;
        return solved ? ('Identity rule: one group of ' + keep + ' stays ' + keep + '.') : 'One-group clue: multiplying by one keeps the other number the same.';
      }
      if (f.a === 2 || f.b === 2) {
        var dbl = f.a === 2 ? f.b : f.a;
        return solved ? ('Doubles fact: ' + dbl + ' + ' + dbl + ' = ' + f.answer + '.') : ('Doubles clue: add ' + dbl + ' + ' + dbl + '.');
      }
      if (f.a === 4 || f.b === 4) {
        var other = f.a === 4 ? f.b : f.a;
        return solved ? ('Double-double: ' + other + ' \u00d7 2 = ' + (other * 2) + ', doubled = ' + f.answer + '.') : ('Double-double strategy: double ' + other + ', then double that.');
      }
      if (f.a === 10 || f.b === 10) {
        var tens = f.a === 10 ? f.b : f.a;
        return solved ? ('Tens rule: ' + tens + ' groups of 10 = ' + f.answer + '.') : ('Tens clue: skip-count by tens ' + tens + ' times.');
      }
      if (f.a === 5 || f.b === 5) {
        var fives = f.a === 5 ? f.b : f.a;
        return solved
          ? (fives % 2 === 0 ? ('Half of \u00d710: ' + fives + ' \u00d7 10 = ' + (fives * 10) + ', half = ' + f.answer + '.') : ('Skip-count by 5s: ' + fives + ' jumps of 5 reach ' + f.answer + '.'))
          : ('Fives clue: skip-count by fives ' + fives + ' times.');
      }
      if (f.a === 9 || f.b === 9) {
        var nines = f.a === 9 ? f.b : f.a;
        return solved ? ('Times-10 minus one group: ' + nines + ' \u00d7 10 = ' + (nines * 10) + ', minus ' + nines + ' = ' + f.answer + '.') : ('Nines clue: find ' + nines + ' \u00d7 10, then subtract one group of ' + nines + '.');
      }
      if (f.a === 3 || f.b === 3) {
        var thr = f.a === 3 ? f.b : f.a;
        return solved ? ('Double plus one group: ' + thr + ' \u00d7 2 = ' + (thr * 2) + ', plus ' + thr + ' = ' + f.answer + '.') : ('Threes clue: double ' + thr + ', then add one more group of ' + thr + '.');
      }
      if (f.a === 6 || f.b === 6) {
        var six = f.a === 6 ? f.b : f.a;
        return solved ? ('Double \u00d73: ' + six + ' \u00d7 3 = ' + (six * 3) + ', doubled = ' + f.answer + '.') : ('Sixes clue: find ' + six + ' \u00d7 3, then double it.');
      }
      var mulSp = arraySplitPlan(f);
      if (mulSp) {
        return solved
          ? ('Split strategy: ' + mulSp.part1 + ' = ' + mulSp.solved1 + ', ' + mulSp.part2 + ' = ' + mulSp.solved2 + ', total = ' + f.answer + '.')
          : ('Split into friendly facts: ' + mulSp.part1 + ' + ' + mulSp.part2 + '.');
      }
      return solved ? ('Fact family check: ' + f.answer + ' \u00f7 ' + f.a + ' = ' + f.b + '.') : '';
    }
    if (f.a === 0) return solved ? ('Zero sharing: 0 shared into ' + f.b + ' equal groups is 0.') : 'Zero sharing clue: if there is nothing to share, how many go in each group?';
    if (f.b === 1) return solved ? ('Divide by 1: all ' + f.a + ' stay in one group.') : 'One-group clue: putting them all into one group keeps them together.';
    if (f.a === f.b) return solved ? ('Same-number division: ' + f.a + ' shared among ' + f.b + ' gives 1 each.') : 'Same-number clue: when the total matches the number of groups, how many does each group get?';
    return solved ? ('Inverse check: ' + f.b + ' \u00d7 ' + f.answer + ' = ' + f.a + '.') : ('Think multiplication: ' + f.b + ' \u00d7 ? = ' + f.a + '.');
  }
  function isOpenLineFact(fact) {
    if (!fact) return false;
    return (fact.op === '+' && (fact.a > 10 || fact.b > 10) && fact.a <= 30 && fact.b <= 20) || (fact.op === '-' && fact.a > 20 && fact.a <= 30 && fact.b <= 20 && fact.a - fact.b >= 0);
  }
  function openLineBridge(fact) {
    if (!isOpenLineFact(fact)) return null;
    var start = (fact.op === '+' && fact.a < 6 && fact.b > fact.a && fact.b % 10 !== 0) ? fact.b : fact.a;
    var stepAmt = start === fact.a ? fact.b : fact.a;
    if (start % 10 === 0) return null;
    var mid = fact.op === '+' ? (Math.floor(start / 10) + 1) * 10 : Math.floor(start / 10) * 10;
    var crosses = fact.op === '+' ? (mid > start && mid < fact.answer) : (mid < start && mid > fact.answer);
    if (!crosses) return null;
    var hop1 = Math.abs(mid - start);
    if (hop1 <= 0 || stepAmt - hop1 <= 0) return null;
    return { start: start, mid: mid, hop1: hop1, hop2: stepAmt - hop1, commutative: start !== fact.a };
  }
  function buildBridgeNumberLineSvg(doc, factOrExpr, bridge, mode, opts) {
    var fact = typeof factOrExpr === 'string' ? parseMathFact(factOrExpr) : factOrExpr;
    if (!doc || !fact) return null;
    var br = (bridge && typeof bridge === 'object') ? bridge : computeBridgeToTen(fact);
    if (!br || !(br.hop1 > 0) || !(br.hop2 > 0)) return null;
    var op = br.op || fact.op;
    var isSolved = mode === 'solved' || mode === 'bridge-solved';
    var startVal = br.start != null ? br.start : fact.a;
    var midVal = br.mid;
    var endVal = isSolved ? String(fact.answer) : '?';
    var sign = op === '+' ? '+' : '\u2212';
    var h1Lbl = sign + br.hop1;
    var h2Lbl = sign + br.hop2;
    var svgAria = 'Bridge number line starting at ' + startVal + ', hop 1 ' + h1Lbl + ' to friendly ' + midVal + ', hop 2 ' + h2Lbl + (isSolved ? (' to ' + fact.answer) : ' to find the answer');
    var svg = svgEl(doc, 'svg', {
      viewBox: '0 0 260 104',
      width: 260,
      height: 104,
      class: 'st-math-visual-svg st-bridge-line-svg',
      'data-st-math-visual': isSolved ? 'solved' : 'retry',
      'data-st-math-kind': 'bridge-line',
      'data-st-math-bridge': String(midVal),
      role: 'group',
      'aria-label': svgAria
    });
    svg.appendChild(svgEl(doc, 'rect', { x: 1, y: 1, width: 258, height: 102, rx: 8, fill: '#FFFDF8', stroke: '#4A3828', 'stroke-width': 1.5, class: 'st-mv-bg' }));
    svg.appendChild(svgEl(doc, 'line', { x1: 22, y1: 68, x2: 238, y2: 68, stroke: '#4A3828', 'stroke-width': 2.2, 'stroke-linecap': 'round', class: 'st-mv-axis' }));
    svg.appendChild(svgEl(doc, 'polygon', { points: '22,68 30,63 30,73', fill: '#4A3828', class: 'st-mv-arrow' }));
    svg.appendChild(svgEl(doc, 'polygon', { points: '238,68 230,63 230,73', fill: '#4A3828', class: 'st-mv-arrow' }));
    var xStart = op === '+' ? 44 : 216;
    var xMid = 130;
    var xEnd = op === '+' ? 216 : 44;
    var arcColor = op === '+' ? '#3F6E54' : '#9B5630';
    var arcClass = op === '+' ? 'st-mv-arc-add' : 'st-mv-arc-sub';
    var hopGroups = [];
    function makeHopGroup(stepNum, xA, xB, lbl, dashed, stepDesc) {
      var midX = (xA + xB) / 2;
      var g = svgEl(doc, 'g', {
        class: 'st-hop-arc',
        'data-st-hop-arc': String(stepNum),
        'data-st-hop-active': '0',
        role: 'button',
        tabindex: '0',
        'aria-pressed': 'false',
        'aria-label': stepDesc
      });
      g.appendChild(svgEl(doc, 'path', {
        d: 'M' + xA + ' 64 Q' + midX + ' 22 ' + xB + ' 64',
        fill: 'none',
        stroke: arcColor,
        'stroke-width': 2.4,
        'stroke-dasharray': dashed ? '5 4' : '',
        'stroke-linecap': 'round',
        class: arcClass
      }));
      g.appendChild(svgEl(doc, 'rect', {
        x: midX - 20,
        y: 16,
        width: 40,
        height: 20,
        rx: 10,
        fill: '#FBF4E2',
        stroke: arcColor,
        'stroke-width': 1.3,
        class: 'st-mv-pill'
      }));
      g.appendChild(svgEl(doc, 'text', {
        x: midX,
        y: 30,
        'text-anchor': 'middle',
        'font-size': 11,
        fill: '#2B2118',
        'font-weight': 700,
        class: 'st-mv-txt'
      }, lbl));
      var activate = function () {
        var wasOn = g.getAttribute('data-st-hop-active') === '1';
        hopGroups.forEach(function (hg) {
          var isCur = hg === g && !wasOn;
          hg.setAttribute('data-st-hop-active', isCur ? '1' : '0');
          hg.setAttribute('aria-pressed', isCur ? 'true' : 'false');
        });
        if (opts && typeof opts.onHopActivate === 'function') {
          opts.onHopActivate(wasOn ? 0 : stepNum, wasOn ? '' : stepDesc, svg);
        }
      };
      g.addEventListener('click', activate);
      g.addEventListener('keydown', function (ev) {
        if (ev.key === 'Enter' || ev.key === ' ') {
          ev.preventDefault();
          activate();
        }
      });
      hopGroups.push(g);
      return g;
    }
    var hop1Desc = 'Hop 1: Start at ' + startVal + ', jump ' + h1Lbl + ' to reach friendly ' + midVal + '.';
    var hop2Desc = 'Hop 2: From ' + midVal + ', jump ' + h2Lbl + (isSolved ? (' to land on ' + fact.answer + '.') : ' to find the answer.');
    svg.appendChild(makeHopGroup(1, xStart, xMid, h1Lbl, false, hop1Desc));
    svg.appendChild(makeHopGroup(2, xMid, xEnd, h2Lbl, !isSolved, hop2Desc));
    svg.appendChild(svgEl(doc, 'circle', { cx: xStart, cy: 68, r: 5, fill: '#D49642', stroke: '#3B281B', 'stroke-width': 1.4, class: 'st-mv-node-start' }));
    svg.appendChild(svgEl(doc, 'circle', { cx: xMid, cy: 68, r: 4.5, fill: '#F7DFB0', stroke: '#3B281B', 'stroke-width': 1.4, class: 'st-mv-node-mid' }));
    svg.appendChild(svgEl(doc, 'circle', { cx: xEnd, cy: 68, r: 5, fill: isSolved ? '#3F6E54' : '#F8F1DF', stroke: '#3B281B', 'stroke-width': 1.4, class: isSolved ? 'st-mv-node-solved' : 'st-mv-node-end' }));
    svg.appendChild(svgEl(doc, 'text', { x: xStart, y: 88, 'text-anchor': 'middle', 'font-size': 12, fill: '#2B2118', 'font-weight': 700, class: 'st-mv-txt' }, String(startVal)));
    svg.appendChild(svgEl(doc, 'text', { x: xMid, y: 88, 'text-anchor': 'middle', 'font-size': 12, fill: '#3B281B', 'font-weight': 700, class: 'st-mv-txt' }, String(midVal)));
    svg.appendChild(svgEl(doc, 'text', { x: xEnd, y: 88, 'text-anchor': 'middle', 'font-size': 12, fill: isSolved ? '#233D28' : '#8C4D2C', 'font-weight': 700, class: isSolved ? 'st-mv-txt-solved' : 'st-mv-txt-accent' }, endVal));
    return svg;
  }
  function arraySplitPlan(fact) {
    if (!fact || fact.op !== '*' || !supportsMathVisual(fact) || fact.a <= 2 || fact.b <= 2) return null;
    var splitMap = { 4: 2, 6: 3, 3: 2, 9: 5, 8: 4, 7: 5, 10: 5 };
    var order = [4, 6, 3, 9, 8, 7, 10];
    var axis = '', val = 0, other = 0;
    for (var i = 0; i < order.length; i++) {
      var target = order[i];
      if (fact.a === target) { axis = 'rows'; val = fact.a; other = fact.b; break; }
      if (fact.b === target) { axis = 'cols'; val = fact.b; other = fact.a; break; }
    }
    if (!axis) return null;
    var first = splitMap[val];
    var second = val - first;
    var part1 = axis === 'rows' ? (first + '\u00d7' + other) : (other + '\u00d7' + first);
    var part2 = axis === 'rows' ? (second + '\u00d7' + other) : (other + '\u00d7' + second);
    return { axis: axis, first: first, second: second, other: other, part1: part1, part2: part2, solved1: first * other, solved2: second * other };
  }
  function supportsMathVisual(fact) {
    if (!fact) return false;
    if (isOpenLineFact(fact)) return true;
    if (fact.op === '-') return fact.a <= 20 && fact.b <= fact.a;
    if (fact.op === '/') return fact.a <= 40 && fact.b > 0 && fact.b <= 10;
    return fact.a <= 10 && fact.b <= 10;
  }
  function buildMathVisualSvg(doc, exprText, mode, opts) {
    var fact = parseMathFact(exprText);
    if (!doc || !fact) return null;
    var a = fact.a, b = fact.b, op = fact.op;
    if (mode === 'missing') {
      var mSlot = (opts && opts.missingSlot) || (op === '*' ? 'a' : 'b');
      var wholeLbl = '', knownLbl = '', unknownLbl = '?', mAria = '';
      var wholeDesc = '', knownDesc = '', unknownDesc = '';
      if (op === '+') {
        var kAdd = mSlot === 'a' ? b : a;
        wholeLbl = 'Whole: ' + fact.answer;
        knownLbl = 'Part: ' + kAdd;
        unknownLbl = 'Missing part: ?';
        mAria = 'Part-part-whole balance bar with whole ' + fact.answer + ', one known part ' + kAdd + ', and one unknown part';
        wholeDesc = 'Whole: ' + fact.answer + ' \u2014 both parts combine to make ' + fact.answer;
        knownDesc = 'Known part: ' + kAdd + ' \u2014 start here and think what joins it';
        unknownDesc = 'Unknown part: ? \u2014 find the missing number that completes the bar';
      } else if (op === '-') {
        wholeLbl = 'Start: ' + a;
        knownLbl = 'Left: ' + fact.answer;
        unknownLbl = 'Taken away: ?';
        mAria = 'Part-part-whole balance bar starting with ' + a + ', leaving ' + fact.answer + ', and an unknown part taken away';
        wholeDesc = 'Start: ' + a + ' \u2014 the whole amount before taking some away';
        knownDesc = 'Left: ' + fact.answer + ' \u2014 the part still remaining';
        unknownDesc = 'Unknown part: ? \u2014 find the missing amount taken away';
      } else if (op === '*') {
        var kMul = mSlot === 'a' ? b : a;
        wholeLbl = 'Total: ' + fact.answer;
        knownLbl = 'Each group: ' + kMul;
        unknownLbl = 'Groups: ?';
        mAria = 'Equal-groups balance bar with total ' + fact.answer + ', size ' + kMul + ' per group, and an unknown number of groups';
        wholeDesc = 'Total: ' + fact.answer + ' \u2014 all equal groups combined';
        knownDesc = 'Each group: ' + kMul + ' \u2014 the size of every equal group';
        unknownDesc = 'Unknown groups: ? \u2014 find how many equal groups make the total';
      } else {
        wholeLbl = 'Total: ' + a;
        knownLbl = 'Each group: ' + fact.answer;
        unknownLbl = 'Groups: ?';
        mAria = 'Equal-groups balance bar with total ' + a + ', ' + fact.answer + ' in each group, and an unknown number of groups';
        wholeDesc = 'Total: ' + a + ' \u2014 the whole amount being shared equally';
        knownDesc = 'Each group: ' + fact.answer + ' \u2014 the amount inside each equal group';
        unknownDesc = 'Unknown groups: ? \u2014 find how many equal groups share the total';
      }
      var mSvg = svgEl(doc, 'svg', { viewBox: '0 0 260 96', width: 260, height: 96, class: 'st-math-visual-svg', 'data-st-math-visual': 'missing', 'data-st-math-kind': 'missing-balance', role: 'group', 'aria-label': mAria });
      mSvg.appendChild(svgEl(doc, 'rect', { x: 1, y: 1, width: 258, height: 94, rx: 8, fill: '#FFFDF8', stroke: '#4A3828', 'stroke-width': 1.5, class: 'st-mv-bg' }));
      var balBoxEls = [];
      function activateBalanceBox(targetEl, roleId, descText) {
        for (var bi = 0; bi < balBoxEls.length; bi++) {
          var isOn = balBoxEls[bi] === targetEl;
          balBoxEls[bi].setAttribute('data-st-balance-active', isOn ? '1' : '0');
          balBoxEls[bi].setAttribute('aria-pressed', isOn ? 'true' : 'false');
        }
        mSvg.setAttribute('data-st-balance-note', descText);
        if (opts && typeof opts.onBalanceActivate === 'function') opts.onBalanceActivate(roleId, descText);
      }
      function addBalanceBox(roleId, rectAttrs, txtAttrs, lblText, descText) {
        var boxG = svgEl(doc, 'g', {
          class: 'st-balance-box',
          role: 'button',
          tabindex: '0',
          'aria-pressed': 'false',
          'aria-label': descText,
          'data-st-balance-role': roleId,
          'data-st-balance-active': '0'
        });
        boxG.appendChild(svgEl(doc, 'rect', rectAttrs));
        boxG.appendChild(svgEl(doc, 'text', txtAttrs, lblText));
        boxG.addEventListener('click', function () { activateBalanceBox(boxG, roleId, descText); });
        boxG.addEventListener('keydown', function (ev) {
          if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); activateBalanceBox(boxG, roleId, descText); }
        });
        balBoxEls.push(boxG);
        mSvg.appendChild(boxG);
      }
      addBalanceBox('whole', { x: 18, y: 14, width: 224, height: 28, rx: 6, fill: '#F7DFB0', stroke: '#4A3828', 'stroke-width': 1.5, class: 'st-mv-pill' }, { x: 130, y: 32, 'text-anchor': 'middle', 'font-size': 12.5, fill: '#2B2118', 'font-weight': 700, class: 'st-mv-txt' }, wholeLbl, wholeDesc);
      addBalanceBox('known', { x: 18, y: 50, width: 108, height: 30, rx: 6, fill: '#E3EFE6', stroke: '#3F6E54', 'stroke-width': 1.5, class: 'st-mv-cell' }, { x: 72, y: 69, 'text-anchor': 'middle', 'font-size': 11.5, fill: '#233D28', 'font-weight': 700, class: 'st-mv-txt' }, knownLbl, knownDesc);
      addBalanceBox('unknown', { x: 134, y: 50, width: 108, height: 30, rx: 6, fill: '#FFF5E4', stroke: '#9B5630', 'stroke-width': 1.5, 'stroke-dasharray': '5 3', class: 'st-mv-cell' }, { x: 188, y: 69, 'text-anchor': 'middle', 'font-size': 11.5, fill: '#8C4D2C', 'font-weight': 700, class: 'st-mv-txt-accent' }, unknownLbl, unknownDesc);
      return mSvg;
    }
    if (mode === 'bridge' || mode === 'bridge-solved') {
      var bSvg = buildBridgeNumberLineSvg(doc, fact, (opts && opts.bridgeInfo) || computeBridgeToTen(fact), mode === 'bridge-solved' ? 'solved' : 'retry', opts);
      if (bSvg) return bSvg;
    }
    if (!supportsMathVisual(fact)) return null;
    if (isOpenLineFact(fact)) {
      var isSolved = mode === 'solved';
      var endVal = isSolved ? String(fact.answer) : '?';
      var jumpLbl = (op === '+' ? '+' : '\u2212') + b;
      var bridge = openLineBridge(fact);
      var showBridge = !!bridge && (isSolved || !!(opts && opts.showBridge));
      var tenMid = bridge ? bridge.mid : 0;
      var hop1Val = bridge ? bridge.hop1 : 0;
      var hop2Val = bridge ? bridge.hop2 : 0;
      var olAria = showBridge
        ? ('Open number line starting at ' + a + ', hopping ' + (op === '+' ? '+' : '\u2212') + hop1Val + ' to ' + tenMid + ', then ' + (op === '+' ? '+' : '\u2212') + hop2Val + ' to ' + (isSolved ? fact.answer : 'find the answer'))
        : (isSolved
          ? ('Open number line starting at ' + a + ', jumping ' + jumpLbl + ' to ' + fact.answer)
          : ('Open number line starting at ' + a + ', jumping ' + jumpLbl + ' to find the answer'));
      var olSvg = svgEl(doc, 'svg', { viewBox: '0 0 260 96', width: 260, height: 96, class: 'st-math-visual-svg', 'data-st-math-visual': isSolved ? 'solved' : 'retry', 'data-st-math-kind': 'number-line', 'data-st-math-bridge': showBridge ? String(tenMid) : '', role: 'group', 'aria-label': olAria });
      olSvg.appendChild(svgEl(doc, 'rect', { x: 1, y: 1, width: 258, height: 94, rx: 8, fill: '#FFFDF8', stroke: '#4A3828', 'stroke-width': 1.5, class: 'st-mv-bg' }));
      olSvg.appendChild(svgEl(doc, 'line', { x1: 24, y1: 62, x2: 236, y2: 62, stroke: '#4A3828', 'stroke-width': 2.2, 'stroke-linecap': 'round', class: 'st-mv-axis' }));
      olSvg.appendChild(svgEl(doc, 'polygon', { points: '24,62 32,57 32,67', fill: '#4A3828', class: 'st-mv-arrow' }));
      olSvg.appendChild(svgEl(doc, 'polygon', { points: '236,62 228,57 228,67', fill: '#4A3828', class: 'st-mv-arrow' }));
      var xStart = op === '+' ? 48 : 212;
      var xEnd = op === '+' ? 212 : 48;
      var arcColor = op === '+' ? '#3F6E54' : '#9B5630';
      var arcClass = op === '+' ? 'st-mv-arc-add' : 'st-mv-arc-sub';
      var nlHopEls = [];
      function activateNlHop(targetEl, hopIdx, hopDesc) {
        for (var ni = 0; ni < nlHopEls.length; ni++) {
          var isOn = nlHopEls[ni] === targetEl;
          nlHopEls[ni].setAttribute('data-st-nl-active', isOn ? '1' : '0');
          nlHopEls[ni].setAttribute('aria-pressed', isOn ? 'true' : 'false');
        }
        olSvg.setAttribute('data-st-nl-note', hopDesc);
        if (opts && typeof opts.onNlHopActivate === 'function') opts.onNlHopActivate(hopIdx, hopDesc);
      }
      function addNlHopNode(hopIdx, cx, rNode, fillNode, nodeCls, txtStr, txtSize, txtFill, txtCls, hopDesc) {
        var hopG = svgEl(doc, 'g', {
          class: 'st-nl-hop',
          role: 'button',
          tabindex: '0',
          'aria-pressed': 'false',
          'aria-label': hopDesc,
          'data-st-nl-hop': String(hopIdx),
          'data-st-nl-active': '0'
        });
        hopG.appendChild(svgEl(doc, 'circle', { cx: cx, cy: 62, r: rNode, fill: fillNode, stroke: '#3B281B', 'stroke-width': 1.4, class: nodeCls }));
        hopG.appendChild(svgEl(doc, 'text', { x: cx, y: 80, 'text-anchor': 'middle', 'font-size': txtSize, fill: txtFill, 'font-weight': 700, class: txtCls }, txtStr));
        hopG.addEventListener('click', function () { activateNlHop(hopG, hopIdx, hopDesc); });
        hopG.addEventListener('keydown', function (ev) {
          if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); activateNlHop(hopG, hopIdx, hopDesc); }
        });
        nlHopEls.push(hopG);
        olSvg.appendChild(hopG);
      }
      if (showBridge) {
        var xMid = 130;
        var h1Lbl = (op === '+' ? '+' : '\u2212') + hop1Val;
        var h2Lbl = (op === '+' ? '+' : '\u2212') + hop2Val;
        olSvg.appendChild(svgEl(doc, 'path', { d: 'M' + xStart + ' 58 Q' + ((xStart + xMid) / 2) + ' 20 ' + xMid + ' 58', fill: 'none', stroke: arcColor, 'stroke-width': 2.3, 'stroke-linecap': 'round', class: arcClass }));
        olSvg.appendChild(svgEl(doc, 'path', { d: 'M' + xMid + ' 58 Q' + ((xMid + xEnd) / 2) + ' 20 ' + xEnd + ' 58', fill: 'none', stroke: arcColor, 'stroke-width': 2.3, 'stroke-dasharray': isSolved ? '' : '5 4', 'stroke-linecap': 'round', class: arcClass }));
        olSvg.appendChild(svgEl(doc, 'rect', { x: ((xStart + xMid) / 2) - 18, y: 17, width: 36, height: 18, rx: 9, fill: '#FBF4E2', stroke: arcColor, 'stroke-width': 1.2, class: 'st-mv-pill' }));
        olSvg.appendChild(svgEl(doc, 'text', { x: (xStart + xMid) / 2, y: 30, 'text-anchor': 'middle', 'font-size': 10.5, fill: '#2B2118', 'font-weight': 700, class: 'st-mv-txt' }, h1Lbl));
        olSvg.appendChild(svgEl(doc, 'rect', { x: ((xMid + xEnd) / 2) - 18, y: 17, width: 36, height: 18, rx: 9, fill: '#FBF4E2', stroke: arcColor, 'stroke-width': 1.2, class: 'st-mv-pill' }));
        olSvg.appendChild(svgEl(doc, 'text', { x: (xMid + xEnd) / 2, y: 30, 'text-anchor': 'middle', 'font-size': 10.5, fill: '#2B2118', 'font-weight': 700, class: 'st-mv-txt' }, h2Lbl));
        addNlHopNode(0, xStart, 5.5, '#D49642', 'st-mv-node-start', String(a), 12, '#2B2118', 'st-mv-txt', 'Start at ' + a);
        addNlHopNode(1, xMid, 5, '#F7DFB0', 'st-mv-node-mid', String(tenMid), 11.5, '#3B281B', 'st-mv-txt', 'Bridge ' + h1Lbl + ' to reach ' + tenMid);
        addNlHopNode(2, xEnd, 5.5, isSolved ? '#3F6E54' : '#F8F1DF', isSolved ? 'st-mv-node-solved' : 'st-mv-node-end', endVal, 12, isSolved ? '#233D28' : '#8C4D2C', isSolved ? 'st-mv-txt-solved' : 'st-mv-txt-accent',
          isSolved ? ('Jump ' + h2Lbl + ' more to land at ' + fact.answer) : ('Check how many more to jump (' + h2Lbl + ') from ' + tenMid));
      } else {
        olSvg.appendChild(svgEl(doc, 'path', { d: 'M' + xStart + ' 58 Q130 14 ' + xEnd + ' 58', fill: 'none', stroke: arcColor, 'stroke-width': 2.4, 'stroke-dasharray': isSolved ? '' : '5 4', 'stroke-linecap': 'round', class: arcClass }));
        olSvg.appendChild(svgEl(doc, 'rect', { x: 106, y: 15, width: 48, height: 19, rx: 9, fill: '#FBF4E2', stroke: arcColor, 'stroke-width': 1.3, class: 'st-mv-pill' }));
        olSvg.appendChild(svgEl(doc, 'text', { x: 130, y: 28, 'text-anchor': 'middle', 'font-size': 11, fill: '#2B2118', 'font-weight': 700, class: 'st-mv-txt' }, jumpLbl));
        addNlHopNode(0, xStart, 5.5, '#D49642', 'st-mv-node-start', String(a), 12, '#2B2118', 'st-mv-txt', 'Start at ' + a);
        addNlHopNode(1, xEnd, 5.5, isSolved ? '#3F6E54' : '#F8F1DF', isSolved ? 'st-mv-node-solved' : 'st-mv-node-end', endVal, 12, isSolved ? '#233D28' : '#8C4D2C', isSolved ? 'st-mv-txt-solved' : 'st-mv-txt-accent',
          isSolved ? ('Jump ' + jumpLbl + ' to land at ' + fact.answer) : ('Check how many more to jump (' + jumpLbl + ')'));
      }
      return olSvg;
    }
    var arrSplit = op === '*' ? arraySplitPlan(fact) : null;
    var showArrSplit = !!arrSplit && (mode === 'solved' || !!(opts && opts.showSplit));
    var aria = '';
    if (op === '+') aria = 'Ten-frames showing ' + a + ' and ' + b;
    else if (op === '-') aria = (a <= 10 ? 'Ten-frame' : 'Ten-frames') + ' showing ' + a + ' with ' + b + ' crossed out';
    else if (op === '*') aria = showArrSplit
      ? ('Dot array with ' + a + (a === 1 ? ' row of ' : ' rows of ') + b + ', split into ' + arrSplit.part1 + (mode === 'solved' ? (' = ' + arrSplit.solved1) : '') + ' and ' + arrSplit.part2 + (mode === 'solved' ? (' = ' + arrSplit.solved2) : ''))
      : ('Dot array with ' + a + (a === 1 ? ' row of ' : ' rows of ') + b + (a === 0 || b === 0 ? ' (empty)' : ''));
    else {
      var dealtAria = mode === 'solved' ? fact.answer : Math.min(fact.answer, (opts && opts.rounds) || 0);
      aria = mode === 'solved'
        ? ('Equal trays showing ' + a + ' shared into ' + b + (b === 1 ? ' group of ' : ' groups of ') + fact.answer)
        : (dealtAria > 0
          ? ('Equal trays showing ' + dealtAria + ' dot' + (dealtAria === 1 ? '' : 's') + ' in each of ' + b + (b === 1 ? ' tray, ' : ' trays, ') + (dealtAria === fact.answer ? 'all shared' : ((a - dealtAria * b) + ' left to share')))
          : ('Empty trays ready to share ' + a + ' into ' + b + (b === 1 ? ' equal group' : ' equal groups')));
    }
    var svgAttrs = { viewBox: '0 0 260 96', width: 260, height: 96, class: 'st-math-visual-svg', 'data-st-math-visual': mode === 'solved' ? 'solved' : 'retry', role: 'img', 'aria-label': aria };
    if (showArrSplit) svgAttrs['data-st-math-split'] = arrSplit.first + '+' + arrSplit.second;
    var svg = svgEl(doc, 'svg', svgAttrs);
    svg.appendChild(svgEl(doc, 'rect', { x: 1, y: 1, width: 258, height: 94, rx: 8, fill: '#FFFDF8', stroke: '#4A3828', 'stroke-width': 1.5, class: 'st-mv-bg' }));
    var dotNumber = 0;
    function wireCountDot(dotEl) {
      if (!opts || typeof opts.onDotClick !== 'function') return dotEl;
      svg.setAttribute('role', 'group');
      dotEl.setAttribute('aria-label', 'Count dot ' + (++dotNumber));
      dotEl.setAttribute('data-st-math-dot', '1');
      dotEl.setAttribute('role', 'button');
      dotEl.setAttribute('tabindex', '0');
      dotEl.setAttribute('aria-pressed', 'false');
      dotEl.setAttribute('class', 'st-math-dot');
      var toggle = function () {
        var on = dotEl.getAttribute('aria-pressed') !== 'true';
        dotEl.setAttribute('aria-pressed', on ? 'true' : 'false');
        if (dotEl.classList) {
          if (on) dotEl.classList.add('st-math-dot-counted');
          else dotEl.classList.remove('st-math-dot-counted');
        }
        opts.onDotClick(svg);
      };
      dotEl.addEventListener('click', toggle);
      dotEl.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); toggle(); } });
      return dotEl;
    }
    var tfCellEls = [];
    function activateTfCell(targetIdx) {
      for (var ci = 0; ci < tfCellEls.length; ci++) {
        var isOn = ci <= targetIdx;
        tfCellEls[ci].setAttribute('data-st-tf-counted', isOn ? '1' : '0');
        tfCellEls[ci].setAttribute('aria-pressed', isOn ? 'true' : 'false');
      }
      var nCount = targetIdx + 1;
      var tfNote = nCount === 1 ? '1 dot counted'
        : (nCount === 5 ? '5 dots \u2014 top row full!'
          : (nCount === 10 ? '10 dots \u2014 full ten-frame!'
            : (nCount === 15 ? '15 dots \u2014 ten and 5 more!'
              : (nCount === 20 ? '20 dots \u2014 two full ten-frames!'
                : (nCount + ' dots counted')))));
      svg.setAttribute('data-st-tf-note', tfNote);
      if (opts && typeof opts.onTfCellActivate === 'function') opts.onTfCellActivate(targetIdx, tfNote, nCount);
    }
    function drawTenFrame(x0, y0, count, color, startIdx, crossStart) {
      svg.setAttribute('role', 'group');
      for (var i = 0; i < 10; i++) {
        (function (slotIdx) {
          var col = slotIdx % 5, row = Math.floor(slotIdx / 5);
          var cx = x0 + col * 22, cy = y0 + row * 22;
          var cellIdx = tfCellEls.length;
          var hasDot = slotIdx < count;
          var crossed = hasDot && typeof crossStart === 'number' && (startIdx + slotIdx) >= crossStart;
          var cellAria = 'Ten-frame box ' + (cellIdx + 1) + (hasDot ? (crossed ? ', crossed out' : ', filled') : ', empty');
          var cellG = svgEl(doc, 'g', {
            class: 'st-tf-cell',
            role: 'button',
            tabindex: '0',
            'aria-pressed': 'false',
            'aria-label': cellAria,
            'data-st-tf-cell': String(cellIdx),
            'data-st-tf-counted': '0'
          });
          cellG.appendChild(svgEl(doc, 'rect', { x: cx, y: cy, width: 20, height: 20, rx: 2, fill: '#F8F1DF', stroke: '#8A7C66', 'stroke-width': 1, class: 'st-mv-cell' }));
          if (hasDot) {
            var dot = svgEl(doc, 'circle', { cx: cx + 10, cy: cy + 10, r: 7, fill: color, opacity: crossed ? 0.35 : 1 });
            if (!crossed) wireCountDot(dot);
            dot.setAttribute('class', ((dot.getAttribute('class') || '') + ' ' + (color === '#5E8E5A' ? 'st-mv-dot-b' : 'st-mv-dot-a')).trim());
            cellG.appendChild(dot);
            if (crossed) cellG.appendChild(svgEl(doc, 'line', { x1: cx + 4, y1: cy + 4, x2: cx + 16, y2: cy + 16, stroke: '#8C4D2C', 'stroke-width': 2, 'stroke-linecap': 'round', class: 'st-mv-cross' }));
          }
          cellG.addEventListener('click', function (ev) {
            if (ev && ev.target && ev.target.getAttribute && ev.target.getAttribute('data-st-math-dot') === '1') return;
            activateTfCell(cellIdx);
          });
          cellG.addEventListener('keydown', function (ev) {
            if (ev.key === 'Enter' || ev.key === ' ') {
              if (ev.target && ev.target.getAttribute && ev.target.getAttribute('data-st-math-dot') === '1') return;
              ev.preventDefault();
              activateTfCell(cellIdx);
            }
          });
          tfCellEls.push(cellG);
          svg.appendChild(cellG);
        })(i);
      }
    }
    if (op === '+') {
      drawTenFrame(10, 26, a, '#C46C49', 0, null);
      drawTenFrame(140, 26, b, '#5E8E5A', 10, null);
    } else if (op === '-') {
      var crossAt = Math.max(0, a - b);
      if (a <= 10) {
        drawTenFrame(76, 26, a, '#C46C49', 0, crossAt);
      } else {
        drawTenFrame(10, 26, 10, '#C46C49', 0, crossAt);
        drawTenFrame(140, 26, a - 10, '#C46C49', 10, crossAt);
      }
    } else if (op === '*') {
      var boxTop = showArrSplit ? 22 : 12;
      var boxH = showArrSplit ? 68 : 72;
      var stepX = Math.min(20, 224 / Math.max(1, b)), stepY = Math.min(14, boxH / Math.max(1, a));
      var r = Math.max(2.2, Math.min(stepX, stepY) * 0.34);
      var offX = (260 - b * stepX) / 2 + stepX / 2, offY = boxTop + (boxH - a * stepY) / 2 + stepY / 2;
      if (showArrSplit) {
        var spText = mode === 'solved'
          ? (arrSplit.part1 + ' = ' + arrSplit.solved1 + '  +  ' + arrSplit.part2 + ' = ' + arrSplit.solved2)
          : (arrSplit.part1 + '  +  ' + arrSplit.part2);
        var pillW = mode === 'solved' ? 196 : 112;
        svg.appendChild(svgEl(doc, 'rect', { x: 130 - pillW / 2, y: 4, width: pillW, height: 15, rx: 7.5, fill: '#FBF4E2', stroke: '#8A7C66', 'stroke-width': 1, class: 'st-mv-pill' }));
        svg.appendChild(svgEl(doc, 'text', { x: 130, y: 14.5, 'text-anchor': 'middle', 'font-size': 9.5, fill: '#2B2118', 'font-weight': 700, class: 'st-mv-txt' }, spText));
      }
      if (a >= 1 && b >= 1) {
        svg.setAttribute('role', 'group');
        var arrayRowEls = [];
        var bandX = Math.max(6, offX - stepX / 2 - 3);
        var bandW = Math.min(248, b * stepX + 6);
        var bandH = Math.max(8, stepY - 1);
        var activateArrayRow = function (targetRow) {
          for (var ri = 0; ri < arrayRowEls.length; ri++) {
            var isAct = ri <= targetRow;
            arrayRowEls[ri].setAttribute('data-st-row-active', isAct ? '1' : '0');
            arrayRowEls[ri].setAttribute('aria-pressed', isAct ? 'true' : 'false');
          }
          var rowCount = targetRow + 1;
          var skipTotal = rowCount * b;
          var skipNote = rowCount + (rowCount === 1 ? ' row of ' : ' rows of ') + b + ' = ' + skipTotal;
          svg.setAttribute('data-st-skip-note', skipNote);
          if (opts && typeof opts.onRowActivate === 'function') opts.onRowActivate(targetRow, skipNote, skipTotal);
        };
        for (var row = 0; row < a; row++) {
          (function (rIdx) {
            var rCount = rIdx + 1;
            var rSkip = rCount * b;
            var rowAria = 'Row ' + rCount + ' of ' + a + ': ' + b + (b === 1 ? ' dot, skip-count ' : ' dots, skip-count ') + rSkip;
            var rowG = svgEl(doc, 'g', {
              class: 'st-array-row',
              role: 'button',
              tabindex: '0',
              'aria-pressed': 'false',
              'aria-label': rowAria,
              'data-st-array-row': String(rIdx),
              'data-st-row-active': '0'
            });
            rowG.appendChild(svgEl(doc, 'rect', {
              x: bandX,
              y: offY + rIdx * stepY - bandH / 2,
              width: bandW,
              height: bandH,
              rx: 4,
              fill: 'transparent',
              stroke: 'none',
              class: 'st-array-row-band'
            }));
            for (var col = 0; col < b; col++) {
              var isGrpA = showArrSplit ? ((arrSplit.axis === 'rows' ? rIdx : col) < arrSplit.first) : !(rIdx % 2);
              var dotFill = isGrpA ? '#3F6E54' : '#D49642';
              var arrDot = svgEl(doc, 'circle', { cx: offX + col * stepX, cy: offY + rIdx * stepY, r: r, fill: dotFill });
              wireCountDot(arrDot);
              arrDot.setAttribute('class', ((arrDot.getAttribute('class') || '') + ' ' + (isGrpA ? 'st-mv-dot-b' : 'st-mv-dot-a')).trim());
              rowG.appendChild(arrDot);
            }
            rowG.addEventListener('click', function (ev) {
              if (ev && ev.target && ev.target.getAttribute && ev.target.getAttribute('data-st-math-dot') === '1') return;
              activateArrayRow(rIdx);
            });
            rowG.addEventListener('keydown', function (ev) {
              if (ev.key === 'Enter' || ev.key === ' ') {
                if (ev.target && ev.target.getAttribute && ev.target.getAttribute('data-st-math-dot') === '1') return;
                ev.preventDefault();
                activateArrayRow(rIdx);
              }
            });
            arrayRowEls.push(rowG);
            svg.appendChild(rowG);
          })(row);
        }
      }
      if (showArrSplit) {
        if (arrSplit.axis === 'rows') {
          var ySplit = offY + (arrSplit.first - 0.5) * stepY;
          svg.appendChild(svgEl(doc, 'line', { x1: offX - stepX / 2 - 4, y1: ySplit, x2: offX + (b - 0.5) * stepX + 4, y2: ySplit, stroke: '#4A3828', 'stroke-width': 1.6, 'stroke-dasharray': '4 3', 'stroke-linecap': 'round', class: 'st-mv-split' }));
        } else {
          var xSplit = offX + (arrSplit.first - 0.5) * stepX;
          svg.appendChild(svgEl(doc, 'line', { x1: xSplit, y1: offY - stepY / 2 - 2, x2: xSplit, y2: offY + (a - 0.5) * stepY + 2, stroke: '#4A3828', 'stroke-width': 1.6, 'stroke-dasharray': '4 3', 'stroke-linecap': 'round', class: 'st-mv-split' }));
        }
      }
    } else {
      var trayW = Math.max(18, Math.floor((236 - (b - 1) * 4) / b));
      var startX = Math.round((260 - (b * trayW + (b - 1) * 4)) / 2);
      var dealt = mode === 'solved' ? fact.answer : Math.min(fact.answer, (opts && opts.rounds) || 0);
      if (mode !== 'solved') {
        svg.appendChild(svgEl(doc, 'text', { x: 130, y: 20, 'text-anchor': 'middle', 'font-size': 11, fill: '#3B281B', 'font-weight': 700, class: 'st-mv-txt' }, 'Share ' + a + ' dots across ' + b + ' trays'));
      }
      if (b >= 1) {
        svg.setAttribute('role', 'group');
        var divTrayEls = [];
        var activateDivTray = function (targetIdx) {
          for (var ti = 0; ti < divTrayEls.length; ti++) {
            var isAct = ti <= targetIdx;
            divTrayEls[ti].setAttribute('data-st-tray-active', isAct ? '1' : '0');
            divTrayEls[ti].setAttribute('aria-pressed', isAct ? 'true' : 'false');
          }
          var trayCount = targetIdx + 1;
          var trayNote = '';
          var totalDots = 0;
          if (dealt > 0) {
            totalDots = trayCount * dealt;
            trayNote = trayCount + (trayCount === 1 ? ' tray: ' : ' trays: ') + totalDots + (totalDots === 1 ? ' dot' : ' dots');
          } else {
            trayNote = 'Tray ' + trayCount + ' of ' + b + ' ready to share';
          }
          svg.setAttribute('data-st-tray-note', trayNote);
          if (opts && typeof opts.onTrayActivate === 'function') opts.onTrayActivate(targetIdx, trayNote, totalDots);
        };
        for (var t = 0; t < b; t++) {
          (function (tIdx) {
            var tx = startX + tIdx * (trayW + 4);
            var tCount = tIdx + 1;
            var trayAria = dealt > 0
              ? ('Tray ' + tCount + ' of ' + b + ': ' + dealt + (dealt === 1 ? ' dot, ' : ' dots, ') + (tCount * dealt) + ' total across ' + tCount + (tCount === 1 ? ' tray' : ' trays'))
              : ('Tray ' + tCount + ' of ' + b + ' ready to share');
            var trayG = svgEl(doc, 'g', {
              class: 'st-div-tray',
              role: 'button',
              tabindex: '0',
              'aria-pressed': 'false',
              'aria-label': trayAria,
              'data-st-div-tray': String(tIdx),
              'data-st-tray-active': '0'
            });
            trayG.appendChild(svgEl(doc, 'rect', { x: tx, y: 28, width: trayW, height: 54, rx: 5, fill: '#F8F1DF', stroke: '#4A3828', 'stroke-width': 1.4, class: 'st-mv-cell' }));
            if (dealt > 0) {
              var q = dealt;
              var cols = Math.min(Math.max(2, Math.floor(trayW / 10)), Math.max(1, Math.ceil(Math.sqrt(q))));
              var rows = Math.max(1, Math.ceil(q / cols));
              for (var d = 0; d < q; d++) {
                var dc = d % cols, dr = Math.floor(d / cols);
                var tDot = svgEl(doc, 'circle', { cx: tx + (trayW / (cols + 1)) * (dc + 1), cy: 34 + (42 / (rows + 1)) * (dr + 1), r: Math.min(4.5, (trayW / (cols + 1)) * 0.38, (42 / (rows + 1)) * 0.38), fill: '#3F6E54' });
                wireCountDot(tDot);
                tDot.setAttribute('class', ((tDot.getAttribute('class') || '') + ' st-mv-dot-b').trim());
                trayG.appendChild(tDot);
              }
            } else {
              trayG.appendChild(svgEl(doc, 'text', { x: tx + trayW / 2, y: 59, 'text-anchor': 'middle', 'font-size': 11, fill: '#5A4636', 'font-weight': 700, class: 'st-mv-txt' }, String(tIdx + 1)));
            }
            trayG.addEventListener('click', function (ev) {
              if (ev && ev.target && ev.target.getAttribute && ev.target.getAttribute('data-st-math-dot') === '1') return;
              activateDivTray(tIdx);
            });
            trayG.addEventListener('keydown', function (ev) {
              if (ev.key === 'Enter' || ev.key === ' ') {
                if (ev.target && ev.target.getAttribute && ev.target.getAttribute('data-st-math-dot') === '1') return;
                ev.preventDefault();
                activateDivTray(tIdx);
              }
            });
            divTrayEls.push(trayG);
            svg.appendChild(trayG);
          })(t);
        }
      }
    }
    return svg;
  }

  function resolveMathVisualToolKey(svg, fact) {
    var kind = svg && svg.getAttribute ? (svg.getAttribute('data-st-math-kind') || '') : '';
    if (kind === 'missing-balance') return 'tool:balance_bar';
    if (kind === 'number-line' || kind === 'bridge-line') return 'tool:number_line';
    if (svg && svg.querySelector && svg.querySelector('[data-st-array-row]')) return 'tool:array';
    if (svg && svg.querySelector && svg.querySelector('[data-st-div-tray]')) return 'tool:div_trays';
    if (svg && svg.querySelector && svg.querySelector('[data-st-tf-cell]')) return 'tool:ten_frame';
    if (fact && fact.op === '*') return 'tool:array';
    if (fact && fact.op === '/') return 'tool:div_trays';
    return 'tool:ten_frame';
  }

  function appendMathVisual(doc, parent, exprText, mode, onTick, missingSlot, extraOpts) {
    var isBridgeMode = mode === 'bridge' || mode === 'bridge-solved';
    var counter = htmlEl(doc, 'span', 'st-pill st-math-counter', isBridgeMode ? 'Tap a hop arc to trace the bridge' : 'Tap dots to count');
    counter.setAttribute('data-st-math-counter', '1');
    counter.setAttribute('role', 'status');
    var dotTick = function (svgElNow) {
      var n = svgElNow.querySelectorAll('[data-st-math-dot="1"][aria-pressed="true"]').length;
      counter.textContent = n ? ('Counted: ' + n) : 'Tap dots to count';
      if (typeof onTick === 'function') onTick(n);
    };
    var hopTick = function (stepNum, stepDesc) {
      counter.textContent = stepDesc || 'Tap a hop arc to trace the bridge';
      if (extraOpts && typeof extraOpts.onHopAnnounce === 'function' && stepDesc) extraOpts.onHopAnnounce(stepDesc);
    };
    var rowTick = function (rowIdx, rowDesc) {
      counter.textContent = rowDesc || 'Tap dots to count';
      if (extraOpts && typeof extraOpts.onRowAnnounce === 'function' && rowDesc) extraOpts.onRowAnnounce(rowDesc);
      else if (extraOpts && typeof extraOpts.onHopAnnounce === 'function' && rowDesc) extraOpts.onHopAnnounce(rowDesc);
    };
    var trayTick = function (trayIdx, trayDesc) {
      counter.textContent = trayDesc || 'Tap dots to count';
      if (extraOpts && typeof extraOpts.onTrayAnnounce === 'function' && trayDesc) extraOpts.onTrayAnnounce(trayDesc);
      else if (extraOpts && typeof extraOpts.onHopAnnounce === 'function' && trayDesc) extraOpts.onHopAnnounce(trayDesc);
    };
    var tfTick = function (cellIdx, tfDesc) {
      counter.textContent = tfDesc || 'Tap dots to count';
      if (extraOpts && typeof extraOpts.onTfAnnounce === 'function' && tfDesc) extraOpts.onTfAnnounce(tfDesc);
      else if (extraOpts && typeof extraOpts.onHopAnnounce === 'function' && tfDesc) extraOpts.onHopAnnounce(tfDesc);
    };
    var nlTick = function (hopIdx, hopDesc) {
      counter.textContent = hopDesc || 'Tap a number-line point to trace the jump';
      if (extraOpts && typeof extraOpts.onNlAnnounce === 'function' && hopDesc) extraOpts.onNlAnnounce(hopDesc);
      else if (extraOpts && typeof extraOpts.onHopAnnounce === 'function' && hopDesc) extraOpts.onHopAnnounce(hopDesc);
    };
    var balanceTick = function (roleId, balDesc) {
      counter.textContent = balDesc || 'Tap a bar part to explore the balance';
      if (extraOpts && typeof extraOpts.onBalanceAnnounce === 'function' && balDesc) extraOpts.onBalanceAnnounce(balDesc);
      else if (extraOpts && typeof extraOpts.onHopAnnounce === 'function' && balDesc) extraOpts.onHopAnnounce(balDesc);
    };
    var svg = buildMathVisualSvg(doc, exprText, mode, { onDotClick: dotTick, onHopActivate: hopTick, onRowActivate: rowTick, onTrayActivate: trayTick, onTfCellActivate: tfTick, onNlHopActivate: nlTick, onBalanceActivate: balanceTick, missingSlot: missingSlot, bridgeInfo: extraOpts && extraOpts.bridgeInfo });
    if (!svg) return;
    if (svg.getAttribute('data-st-math-kind') === 'number-line') counter.textContent = 'Tap a number-line point to trace the jump';
    else if (svg.getAttribute('data-st-math-kind') === 'missing-balance') counter.textContent = 'Tap a bar part to explore the balance';
    var wrap = htmlEl(doc, 'div', 'st-math-visual-wrap');
    wrap.appendChild(htmlEl(doc, 'span', 'st-sound-caption', (mode === 'solved' || mode === 'bridge-solved') ? 'Visual check:' : (mode === 'missing' ? 'Balance the parts:' : (mode === 'bridge' ? 'Bridge to the friendly ten:' : 'Picture the numbers:'))));
    wrap.appendChild(svg);
    if (svg.querySelector('[data-st-math-dot="1"]') || svg.querySelector('[data-st-hop-arc]') || svg.querySelector('[data-st-array-row]') || svg.querySelector('[data-st-div-tray]') || svg.querySelector('[data-st-tf-cell]') || svg.querySelector('[data-st-nl-hop]') || svg.querySelector('[data-st-balance-role]')) wrap.appendChild(counter);
    var fact = parseMathFact(exprText);
    if (fact && fact.op === '*' && mode === 'retry' && arraySplitPlan(fact)) {
      var splitOn = false;
      var splitBtn = htmlEl(doc, 'button', 'st-audio-btn', 'Show array split');
      splitBtn.type = 'button';
      splitBtn.setAttribute('data-st-arr-split', '1');
      splitBtn.setAttribute('aria-pressed', 'false');
      splitBtn.setAttribute('aria-keyshortcuts', 's');
      splitBtn.setAttribute('title', 'Shortcut: S');
      splitBtn.addEventListener('click', function () {
        splitOn = !splitOn;
        var nextArr = buildMathVisualSvg(doc, exprText, mode, { showSplit: splitOn, onDotClick: dotTick, onRowActivate: rowTick });
        wrap.replaceChild(nextArr, svg); svg = nextArr;
        counter.textContent = 'Tap dots to count';
        splitBtn.setAttribute('aria-pressed', splitOn ? 'true' : 'false');
        splitBtn.textContent = splitOn ? 'Hide array split' : 'Show array split';
      });
      wrap.appendChild(splitBtn);
    }
    if (isOpenLineFact(fact) && mode === 'retry' && openLineBridge(fact)) {
      var bridgeOn = false;
      var hopBtn = htmlEl(doc, 'button', 'st-audio-btn', 'Show friendly-ten hops');
      hopBtn.type = 'button';
      hopBtn.setAttribute('data-st-ol-hop', '1');
      hopBtn.setAttribute('aria-pressed', 'false');
      hopBtn.setAttribute('aria-keyshortcuts', 's');
      hopBtn.setAttribute('title', 'Shortcut: S');
      hopBtn.addEventListener('click', function () {
        bridgeOn = !bridgeOn;
        var nextOl = buildMathVisualSvg(doc, exprText, mode, { showBridge: bridgeOn, onNlHopActivate: nlTick });
        wrap.replaceChild(nextOl, svg); svg = nextOl;
        counter.textContent = 'Tap a number-line point to trace the jump';
        hopBtn.setAttribute('aria-pressed', bridgeOn ? 'true' : 'false');
        hopBtn.textContent = bridgeOn ? 'Show one jump' : 'Show friendly-ten hops';
      });
      wrap.appendChild(hopBtn);
    }
    if (mode === 'retry' && fact && fact.op === '/' && fact.a > 0) {
      var rounds = 0;
      var share = htmlEl(doc, 'button', 'st-audio-btn', 'Give each tray one dot');
      share.type = 'button';
      share.setAttribute('data-st-share', '1');
      share.setAttribute('aria-keyshortcuts', 's');
      share.setAttribute('title', 'Shortcut: S');
      counter.textContent = fact.a + ' dots left';
      share.addEventListener('click', function () {
        rounds = rounds === fact.answer ? 0 : rounds + 1;
        var next = buildMathVisualSvg(doc, exprText, mode, { rounds: rounds, onTrayActivate: trayTick });
        wrap.replaceChild(next, svg); svg = next;
        counter.textContent = rounds === fact.answer ? 'All shared. Count the dots in one tray.' : (fact.a - rounds * fact.b) + ' dots left';
        share.textContent = rounds === fact.answer ? 'Start sharing again' : 'Give each tray one dot';
      });
      wrap.appendChild(share);
      wrap.appendChild(counter);
    }
    var mathToolKey = resolveMathVisualToolKey(svg, fact);
    wrap.setAttribute('data-st-tool-hook', mathToolKey);
    wrap.setAttribute('data-st-tool-label', 'Hear helper tip');
    if (extraOpts && typeof extraOpts.onToolHook === 'function') {
      extraOpts.onToolHook(wrap, mathToolKey, 'Hear helper tip');
    }
    parent.appendChild(wrap);
    return wrap;
  }

  function svgEl(doc, tag, attrs, text) {
    var node = doc.createElementNS(SVG_NS, tag);
    if (attrs) Object.keys(attrs).forEach(function (k) { if (attrs[k] != null) node.setAttribute(k, String(attrs[k])); });
    if (text != null) node.textContent = String(text);
    return node;
  }
  function htmlEl(doc, tag, cls, text) {
    var node = doc.createElement(tag);
    if (cls) node.className = cls;
    if (text != null) node.textContent = String(text);
    return node;
  }

  function parseWordsList(raw, inspect) {
    var parts = Array.isArray(raw) ? raw : String(raw || '').split(/[\r\n,;]+/), out = [], seen = Object.create(null);
    parts.forEach(function (item) { var w = cleanStr(item, 24).toLowerCase().replace(/[^a-z'-]/g, ''); if (/^[a-z][a-z'-]*[a-z]$/.test(w) && !PROTO_BLOCK[w] && !seen[w]) { seen[w] = true; out.push(w); } });
    if (inspect) return out;
    return out.length ? out.slice(0, 24) : DEFAULT_PHONICS_WORDS.slice();
  }
  // Proper fractions are a different lesson from whole-number division.
  // A slash in 12/3 still means division. Never mix the two interpretations.
  function trailFraction(raw) {
    var match = /^([1-7])\s*\/\s*([2-8])$/.exec(cleanStr(raw, 16));
    if (!match || +match[1] >= +match[2]) return null;
    return { n: +match[1], d: +match[2], word: match[1] + '/' + match[2] };
  }
  function fractionList(raw) {
    var list = Array.isArray(raw) ? raw : String(raw || '').split(/[\r\n,;]+/);
    var out = [];
    for (var i = 0; i < list.length; i++) {
      if (!String(list[i]).trim()) continue;
      var f = trailFraction(list[i]);
      if (!f) return [];
      if (out.indexOf(f.word) < 0) out.push(f.word);
    }
    return out;
  }
  function equivalentParts(f) {
    for (var k = f.n; k >= 2; k--) if (!(f.n % k) && !(f.d % k)) return { n: f.n / k, d: f.d / k };
    return { n: 2 * f.n, d: 2 * f.d };
  }
  function fractionScene(id, slot, words, rng) {
    var title = ['Read the tide gauge', 'Mend the signal flags', 'Match the harbor lights'][slot];
    return { id: id, title: title, subtitle: 'Look for equal parts of the same whole.', trials: words.map(function (word) {
      var f = trailFraction(word), target = slot ? equivalentParts(f) : f;
      var targetText = target.n + '/' + target.d;
      var choices = [targetText];
      [target.n - 1, target.n + 1, target.d - target.n, f.n, 0, target.d].forEach(function (count) {
        var text = count + '/' + target.d;
        if (count >= 0 && count <= target.d && choices.length < 3 && choices.indexOf(text) < 0) choices.push(text);
      });
      var prompt = slot === 0 ? 'Which fraction of the tide gauge is striped?' :
        slot === 1 ? 'Mend the flag. Match ' + word + ' using ' + target.d + ' equal parts.' :
        'The first row has ' + word + ' of its lights on. Which fraction lights the same length in row two?';
      return { activity: slot ? 'math_equivalent' : 'math_fraction', scene: id, word: word, target: targetText,
        fraction: { n: f.n, d: f.d, count: target.n, parts: target.d, slot: slot }, charm: 'travel',
        choices: shuffle(choices, rng), prompt: prompt,
        hint: slot === 0 ? 'Count all the equal parts for the bottom number. Count just the striped ones for the top.' :
          'Line up the ends of the strips. Count how many small parts fit inside one larger part.' };
    }) };
  }
  function fractionExplanation(trial) {
    var f = trial.fraction;
    if (!f.slot) return 'There are ' + f.d + ' equal parts. ' + f.n + (f.n === 1 ? ' part is' : ' parts are') + ' striped, so the gauge reads ' + trial.word + '.';
    var factor = Math.max(f.d, f.parts) / Math.min(f.d, f.parts);
    var change = f.d < f.parts ? 'Split each part into ' + factor + ' equal pieces.' : 'Group every ' + factor + ' pieces into one larger part.';
    return change + ' The marked length stays the same. ' + trial.word + ' = ' + trial.target + '.';
  }
  function fractionRetry(trial, choice) {
    var f = trial.fraction, picked = String(choice).split('/').map(Number);
    if (picked[1] !== f.parts) return trial.hint;
    var comparison = picked[0] < f.count ? 'too short' : 'too long';
    if (f.slot && picked[0] === f.n) return 'You kept the same number of pieces, but each piece changed size. Your strip is ' + comparison + '. Compare the marked lengths.';
    return choice + ' makes the marked strip ' + comparison + '. ' + trial.hint;
  }
  function fractionStrip(doc, n, d, label, opts) {
    var interactive = !!(opts && opts.interactive);
    var bar = htmlEl(doc, 'div', 'st-fraction-strip');
    bar.setAttribute('role', interactive ? 'group' : 'img');
    bar.setAttribute('aria-label', label + '. ' + n + ' of ' + d + ' equal parts are striped.');
    var partsEls = [];
    var updateCount = function () {
      var counted = 0;
      for (var pi = 0; pi < partsEls.length; pi++) {
        if (partsEls[pi].getAttribute('data-st-frac-counted') === '1') counted++;
      }
      var msg = counted === 0 ? 'Tap strip parts to count' : (counted === 1 ? '1 part counted' : (counted + ' of ' + d + ' parts counted'));
      if (opts && typeof opts.onCountChange === 'function') opts.onCountChange(counted, d, msg);
    };
    for (var i = 0; i < d; i++) {
      var seg = htmlEl(doc, 'span', (interactive ? 'st-frac-part ' : '') + (i < n ? 'st-striped' : ''));
      seg.className = seg.className.trim();
      if (interactive) {
        (function (segEl, idx) {
          segEl.setAttribute('role', 'button');
          segEl.setAttribute('tabindex', '0');
          segEl.setAttribute('data-st-frac-part', String(idx + 1));
          segEl.setAttribute('data-st-frac-counted', '0');
          segEl.setAttribute('aria-pressed', 'false');
          segEl.setAttribute('aria-label', 'Part ' + (idx + 1) + ' of ' + d + (idx < n ? ', striped' : ', blank'));
          var toggleSeg = function () {
            var nextOn = segEl.getAttribute('data-st-frac-counted') !== '1';
            segEl.setAttribute('data-st-frac-counted', nextOn ? '1' : '0');
            segEl.setAttribute('aria-pressed', nextOn ? 'true' : 'false');
            updateCount();
          };
          segEl.addEventListener('click', toggleSeg);
          segEl.addEventListener('keydown', function (ev) {
            if (ev.key === 'Enter' || ev.key === ' ') {
              ev.preventDefault();
              toggleSeg();
            }
          });
        })(seg, i);
        partsEls.push(seg);
      }
      bar.appendChild(seg);
    }
    return bar;
  }

  function parseMathFact(raw) {
    var s = cleanStr(raw, 24).replace(/\u2212|\u2013|\u2014/g, '-').replace(/[\u00d7xX]/g, '*').replace(/\u00f7/g, '/');
    var m = /^(\d{1,3})\s*([+\-*/])\s*(\d{1,3})$/.exec(s);
    if (!m) return null;
    var a = Number(m[1]), op = m[2], b = Number(m[3]);
    if (op === '/' && (b === 0 || a % b !== 0)) return null;
    var ans = op === '+' ? a + b : op === '-' ? a - b : op === '*' ? a * b : a / b;
    var sym = op === '-' ? '\u2212' : op === '*' ? '\u00d7' : op === '/' ? '\u00f7' : '+';
    return { expr: a + ' ' + sym + ' ' + b, op: op, a: a, b: b, answer: ans, answerText: String(ans) };
  }
  function parseMathList(raw, inspect) {
    var parts = Array.isArray(raw) ? raw : String(raw || '').split(/[\r\n,;]+/), out = [], seen = Object.create(null);
    parts.forEach(function (item) { var f = parseMathFact(item); if (f && !seen[f.expr]) { seen[f.expr] = true; out.push(f); } });
    if (inspect) return out;
    return out.length ? out.slice(0, 24) : DEFAULT_MATH_FACTS.map(parseMathFact).filter(Boolean);
  }
  function parseVocabList(raw, inspect) {
    var rows = Array.isArray(raw) ? raw : String(raw || '').split(/\r?\n/);
    if (rows.length === 1 && typeof rows[0] === 'string' && rows[0].indexOf('|') < 0 && rows[0].indexOf(',') >= 0) rows = rows[0].split(',');
    var out = [], seen = Object.create(null);
    rows.forEach(function (entry) {
      if (entry && typeof entry === 'object') {
        var ow = cleanStr(entry.word, 30).toLowerCase(); if (!ow || seen[ow]) return; seen[ow] = true;
        out.push({ word: ow, def: cleanStr(entry.def || (VOCAB_BY_WORD[ow] && VOCAB_BY_WORD[ow].def) || ('the meaning of ' + ow), 160), blank: cleanStr(entry.blank || (VOCAB_BY_WORD[ow] && VOCAB_BY_WORD[ow].blank) || 'Read your notebook entry for ___.', 160), group: cleanStr(entry.group || (VOCAB_BY_WORD[ow] && VOCAB_BY_WORD[ow].group) || (ow.length >= 7 ? 'long' : 'short'), 24), parts: (VOCAB_BY_WORD[ow] && VOCAB_BY_WORD[ow].parts) ? VOCAB_BY_WORD[ow].parts.slice() : null });
        return;
      }
      var line = cleanStr(entry, 240); if (!line) return;
      var parts = line.split('|').map(function (p) { return cleanStr(p, 160); }), w = cleanStr(parts[0], 30).toLowerCase();
      if (!w || seen[w]) return; seen[w] = true; var fb = VOCAB_BY_WORD[w];
      out.push({ word: w, def: parts[1] || (fb ? fb.def : ('key unit word: ' + w)), blank: parts[2] || (fb ? fb.blank : 'We practiced using the word ___ in class today.'), group: fb ? fb.group : (w.length >= 7 ? 'long' : 'short'), parts: (fb && fb.parts) ? fb.parts.slice() : null });
    });
    out = out.filter(function (entry) { return !PROTO_BLOCK[entry.word]; });
    out.forEach(function (entry) {
      var known = VOCAB_BY_WORD[entry.word];
      var supplied = entry.def !== 'key unit word: ' + entry.word && entry.def !== 'the meaning of ' + entry.word;
      if (!supplied) {
        entry.def = 'A word of ' + entry.word.length + ' letters beginning with “' + entry.word.charAt(0) + '” and ending with “' + entry.word.slice(-1) + '”';
        var similar = out.filter(function (other) {
          return other.word.length === entry.word.length && other.word.charAt(0) === entry.word.charAt(0) && other.word.slice(-1) === entry.word.slice(-1);
        });
        for (var k = 1; k < entry.word.length - 1 && similar.length > 1; k++) {
          if (similar.every(function (other) { return other.word[k] === entry.word[k]; })) continue;
          entry.def += ' · letter ' + (k + 1) + ' is “' + entry.word[k] + '”';
          similar = similar.filter(function (other) { return other.word[k] === entry.word[k]; });
        }
        entry.spellingOnly = true;
      }
      if (!/___/.test(entry.blank) || entry.blank === 'We practiced using the word ___ in class today.' ||
          entry.blank === 'Read your notebook entry for ___.' || (known && entry.def !== known.def && entry.blank === known.blank)) {
        entry.blank = 'Which word fits “' + entry.def + '”? ___';
        entry.meaningOnly = true;
      }
    });
    if (inspect) return out;
    return out.length ? out.slice(0, 24) : DEFAULT_VOCAB_ENTRIES.slice();
  }

  function lessonItems(subject, raw) {
    if (subject === 'math') {
      var fractions = fractionList(raw), clocks = clockList(raw);
      if (clocks.length) return clocks;
      return fractions.length ? fractions : parseMathList(raw, true).map(function (f) { return f.expr; });
    }
    if (subject === 'vocab') return parseVocabList(raw, true).map(function (e) { return e.word; });
    return parseWordsList(raw, true);
  }

  // Keep the teacher's meanings with the selected words. Never serialize
  // discarded rows, extra fields on imported objects, or computed clues.
  function lessonContent(subject, raw, selected) {
    if (subject !== 'vocab') {
      if (selected) return selected.slice(0, 24);
      if (subject === 'math' && clockList(raw).length) return clockList(raw).slice(0, 24);
      if (subject === 'math' && fractionList(raw).length) return fractionList(raw).slice(0, 24);
      if (subject === 'math') return parseMathList(raw).map(function (fact) { return fact.expr; });
      return parseWordsList(raw);
    }
    var entries = parseVocabList(raw);
    return (selected || entries.map(function (e) { return e.word; })).slice(0, 24).map(function (word) {
      var e = entries.find(function (entry) { return entry.word === word; });
      if (!e) return word;
      return { word: e.word, def: e.spellingOnly ? '' : e.def, blank: e.meaningOnly ? '' : e.blank, group: e.group };
    });
  }

  function lessonMedia(config) {
    var allowed = lessonItems(config.subject, config.words || config.items).slice(0, 24);
    var collect = function (source, validate) {
      var out = Object.create(null);
      Object.keys(source || {}).forEach(function (raw) {
        var key = raw.trim().toLowerCase();
        if (config.subject === 'math') {
          var fact = parseMathFact(key);
          if (fact) key = fact.expr;
        }
        if (PROTO_BLOCK[key] || allowed.indexOf(key) < 0) return;
        var uri = validate(source[raw]);
        if (uri) out[key] = uri;
      });
      return out;
    };
    return { pictures: collect(config.pictures, safeImageUri), audioClips: collect(config.audioClips, safeAudioUri) };
  }

  function vocabAlternatives(entry, entries, rng) {
    var defs = Object.create(null);
    defs[entry.def.trim().toLowerCase()] = true;
    function available(candidate) {
      var key = candidate.def.trim().toLowerCase();
      if (candidate.word === entry.word || defs[key] || (candidate.blank && candidate.blank === entry.blank)) return false;
      defs[key] = true;
      return true;
    }
    var options = shuffle(entries.filter(available), rng);
    // A single supplied term still gets a real choice without silently
    // replacing the teacher's lesson with the default science unit.
    if (!options.length) options = shuffle(DEFAULT_VOCAB_ENTRIES.filter(available), rng);
    return options.slice(0, 3);
  }

  function splitWordGraphemes(word) {
    if (spellingCache[word]) return spellingCache[word];
    var tiles = soundTiles(word);
    // For a teacher word without an alignment, show spelling only.
    if (!tiles.length) return word.split('');
    spellingCache[word] = tiles.map(function (tile) { return tile.text; });
    return spellingCache[word];
  }

  function graphemeDiffInfo(a, b) {
    var ga = splitWordGraphemes(a), gb = splitWordGraphemes(b);
    if (ga.length !== gb.length) return { dist: Math.abs(ga.length - gb.length) + 1, from: '', to: '', index: -1 };
    var diffCount = 0, idx = -1, from = '', to = '';
    for (var i = 0; i < ga.length; i++) {
      if (ga[i] !== gb[i]) { diffCount += 1; if (idx < 0) { idx = i; from = ga[i]; to = gb[i]; } }
    }
    return { dist: diffCount, from: from, to: to, index: idx };
  }

  function realLexiconWords() {
    return TRAIL_LEXICON.concat(REAL_WORD_BANK);
  }

  // Compare only pairs whose vowel changes while the surrounding sounds
  // stay the same. This also rules out a pronounced final e.
  function silentVowelPair(word, pool) {
    var base = word.replace(/e$/, ''), extended = base + 'e';
    if (!/^[^aeiou][aeiou][^aeiou]$/.test(base)) return '';
    var other = word === base ? extended : base;
    if (!Array.isArray(pool) || pool.indexOf(other) < 0) return '';
    var a = soundLabels(base), b = soundLabels(extended), last = soundTiles(extended).slice(-1)[0];
    var longVowel = { a:'ay', e:'ee', i:'ie', o:'oa', u:'oo' }[base[1]];
    return a.length === 3 && b.length === 3 && a[0] === b[0] && a[2] === b[2] &&
      a[1] === base[1] && b[1] === longVowel && last && last.text === 'e' && !last.sounds.length ? other : '';
  }

  function makePhonicsDistractors(target, pool, rng) {
    var lower = String(target || '').toLowerCase();
    var seen = Object.create(null);
    seen[lower] = true;
    var other = silentVowelPair(lower, pool);
    if (other) seen[other] = true;
    var poolTier1 = [], poolTier2 = [], poolTier3 = [], lexTier1 = [], lexTier2 = [], lexTier3 = [];
    function classify(w, isPool) {
      var c = cleanStr(w, 24).toLowerCase().replace(/[^a-z]/g, '');
      if (c.length < 2 || seen[c] || BAD_ONSET_RE.test(c)) return;
      if (sounds && listeningSignature(soundSignature(c)) === sounds) return;
      seen[c] = true;
      var info = graphemeDiffInfo(lower, c);
      if (info.dist === 1) (isPool ? poolTier1 : lexTier1).push(c);
      else if (info.dist === 2 && Math.abs(c.length - lower.length) <= 1) (isPool ? poolTier2 : lexTier2).push(c);
      else if (isPool) poolTier3.push(c);
      else if (Math.abs(c.length - lower.length) <= 1) lexTier3.push(c);
    }
    var sounds = listeningSignature(soundSignature(lower));
    (Array.isArray(pool) ? pool : []).forEach(function (w) { classify(w, true); });
    realLexiconWords().forEach(function (w) { classify(w, false); });
    var picked = (other ? [other] : []).concat(
      shuffle(poolTier1, rng),
      shuffle(lexTier1, rng),
      shuffle(poolTier2, rng),
      shuffle(poolTier3, rng),
      shuffle(lexTier2, rng),
      shuffle(lexTier3, rng)
    );
    return picked.slice(0, 3);
  }

  function buildPhonicsClueInfo(target, pool, rng, noun, hasAudio) {
    if (hasAudio) return { prompt: 'Listen and tap the ' + noun + ' you hear.', clueWord: '' };
    var lower = String(target || '').toLowerCase();
    var other = silentVowelPair(lower, pool);
    if (other) return {
      prompt: 'Start with “' + other + '”. ' + (other.length === 3 ? 'Add a silent e.' : 'Take off the silent e.'),
      clueWord: other
    };
    var neighbors = [];
    var candidates = (Array.isArray(pool) ? pool : []).concat(REAL_WORD_BANK);
    var seen = Object.create(null);
    var targetTiles = soundTiles(lower);
    var normTileSounds = function (arr) {
      return (Array.isArray(arr) ? arr : []).map(function (s) { return s === 'ur' || s === 'ir' ? 'er' : s; }).join('+');
    };
    candidates.forEach(function (raw) {
      var w = String(raw || '').toLowerCase();
      if (!w || w === lower || seen[w] || BAD_ONSET_RE.test(w)) return;
      seen[w] = true;
      var diff = graphemeDiffInfo(w, lower);
      if (diff.dist === 1 && diff.from && diff.to && targetTiles.length) {
        var baseTiles = soundTiles(w);
        if (baseTiles.length !== targetTiles.length) return;
        var fromTile = baseTiles[diff.index];
        var toTile = targetTiles[diff.index];
        if (!fromTile || !toTile || !fromTile.sounds.length || !toTile.sounds.length) return;
        if (normTileSounds(fromTile.sounds) === normTileSounds(toTile.sounds)) return;
        for (var ti = 0; ti < targetTiles.length; ti++) {
          if (ti === diff.index) continue;
          if (normTileSounds(baseTiles[ti].sounds) !== normTileSounds(targetTiles[ti].sounds)) return;
        }
        if (listeningSignature(soundSignature(w)) !== listeningSignature(soundSignature(lower))) {
          neighbors.push({ base: w, from: diff.from, to: diff.to, idx: diff.index });
        }
      }
    });
    if (neighbors.length) {
      var local = neighbors.filter(function (n) { return Array.isArray(pool) && pool.indexOf(n.base) >= 0; });
      if (local.length) neighbors = local;
      var pick = neighbors[Math.floor(rng() * neighbors.length)];
      var baseParts = splitWordGraphemes(pick.base);
      var firstOrLast = baseParts.indexOf(pick.from) !== baseParts.lastIndexOf(pick.from) ?
        (pick.idx === baseParts.indexOf(pick.from) ? 'the first ' : 'the last ') : '';
      return {
        prompt: 'Start with "' + pick.base + '". Change ' + firstOrLast + '"' + pick.from + '" to "' + pick.to + '".',
        clueWord: pick.base,
        swapFrom: pick.from,
        swapTo: pick.to,
        swapIdx: pick.idx
      };
    }
    if (WORD_CLUES[lower]) {
      return {
        prompt: 'Riddle: ' + WORD_CLUES[lower] + ' — which ' + noun + ' matches?',
        clueWord: '',
        soundBlendFallback: true
      };
    }
    return {
      prompt: 'Listen to each sound and blend them to pick the matching ' + noun + '.',
      clueWord: '',
      soundBlendFallback: true
    };
  }

  function buildPhonicsClue(target, pool, rng, noun, hasAudio) {
    return buildPhonicsClueInfo(target, pool, rng, noun, hasAudio).prompt;
  }

  function findContrastInfo(target, chosen) {
    if (!target || !chosen || target === chosen) return { note: '', diffIdx: -1 };
    var a = soundLabels(target), b = soundLabels(chosen), tiles = soundTiles(chosen);
    // Locate the first sound change, even with shared spellings (hop/hope)
    // or a single tile spanning several sounds (x, qu).
    function key(label) { return label === 'ur' || label === 'ir' ? 'er' : label; }
    if (a.length && b.length) {
      var i = 0;
      while (i < Math.min(a.length,b.length) && key(a[i]) === key(b[i])) i++;
      if (i < a.length || i < b.length) {
        var consumed = 0, idx = 0;
        tiles.some(function (tile,j) {
          consumed += tile.sounds.length;
          if (tile.sounds.length) idx = j;
          return consumed > i;
        });
        var note, at = i === 0 ? 'first' : i === b.length - 1 ? 'last' : 'middle';
        if (b.length < a.length) {
          note = 'Tap a finger for each sound in “' + chosen + '”. The clue has ' + (a.length - b.length === 1 ? 'one more sound.' : 'more sounds.') + ' Count again as you listen.';
        } else if (b.length > a.length) {
          note = 'Count the ' + b.length + ' sounds in “' + chosen + '”. Listen again. The clue has fewer sounds.';
        } else {
          var marked = tiles[idx];
          note = 'Listen to the ' + at + ' sound in “' + chosen + '”. ';
          if (marked.sounds.length > 1) note += 'The letters on the marked tile make two sounds. ';
          if (/[aeiou][^aeiou]e$/.test(chosen) !== /[aeiou][^aeiou]e$/.test(target) &&
              /^[aeiou]$/.test(marked.text)) note += 'Look for a final e and check the vowel. ';
          note += 'Compare it with the clue, then blend the word again.';
        }
        return { note: note, diffIdx: idx, pair: a.length === b.length ? [b[i],a[i]] : null };
      }
    }
    var tg = splitWordGraphemes(target), cg = splitWordGraphemes(chosen);
    for (var j = 0; j < Math.max(tg.length, cg.length); j++) {
      if (tg[j] !== cg[j]) {
        return { note: 'Look at the marked spelling in “' + chosen + '”. Read the clue again and check the letters in order.', diffIdx: Math.min(j, cg.length - 1) };
      }
    }
    return { note: 'Read “' + chosen + '” from left to right and check your clue.', diffIdx: -1 };
  }

  function sortRetry(word, picked, lesson) {
    var prompt = 'You chose “' + picked + '”. ';
    if (lesson==='sameRime' || lesson==='mixedRime') {
      return prompt+'Say “'+word+'” and the word on the label. Start at the vowel. Do all the sounds match from there to the end?';
    }
    if (lesson === 'addingIng') return prompt + 'Compare “' + verbChange(word).base + '” with “' + word + '”. Check the letters just before -ing.';
    if (lesson === 'verbPairs') return prompt + 'Say “' + word + '”. Do you hear ing? If the ending is -ed, tap the beats and listen to the last sound.';
    if (lesson === 'past' || lesson === 'plural') {
      return prompt + 'Say “' + word + '” slowly. Does the ending add a beat? If it does not, listen to the very last sound.';
    }
    if (lesson === 'beats') return prompt + 'Say the word slowly. Tap once for each vowel sound. Count the taps and try again.';
    if (lesson === 'compound') return prompt + 'Find two smaller words in “' + word + '”. Read just the first one and check the labels.';
    var pattern = { softG:'g',softC:'c',threeEa:'ea',twoOw:'ow' }[lesson];
    if (pattern) return prompt + 'Say “' + word + '”. Compare the sound of ' + pattern + ' with the examples on the labels.';
    return prompt + 'Point to the letters in “' + word + '” that help you sort it. Check those letters against the other labels.';
  }

  function mathStrategy(fact) {
    if (!fact) return 'Read the operation and the two numbers.';
    var a = fact.a, b = fact.b;
    if (fact.op === '+') {
      if (a === 0 || b === 0) return 'Adding zero changes nothing. Keep the other number.';
      if (a === 5 && b === 5) return 'Start with two equal rows of 5 \u2014 this double also fills one ten-frame.';
      if (a === b && a > 0 && a <= 10) return 'Doubles fact: picture two equal rows of ' + a + ' on the ten-frame.';
      if (Math.abs(a - b) === 1 && Math.min(a, b) >= 2 && Math.max(a, b) <= 10) return 'Near-double: double ' + Math.min(a, b) + ', then add 1 more.';
      if (a < 10 && b < 10 && a + b === 10) {
        var eqBig = Math.max(a, b), eqSmall = Math.min(a, b);
        return 'Start at ' + eqBig + ' and count up ' + eqSmall + ' more on the ten-frame. Does it fill the whole frame?';
      }
      if (a < 10 && b < 10 && a + b > 10) {
        var bigAdd = Math.max(a, b), smallAdd = Math.min(a, b);
        return 'Start at ' + bigAdd + '. How many of the ' + smallAdd + ' do you need to make 10? Add any that are left.';
      }
      var addOlb = openLineBridge(fact);
      if (addOlb) return 'Start at ' + a + ' on the open number line. Hop +' + addOlb.hop1 + ' to friendly ten ' + addOlb.mid + ', then add the rest.';
      if (a > 10 || b > 10) return 'Add the ones first. Make a new ten for each group of 10, then combine the tens and hundreds.';
      return 'Start with the larger number. Count on by the smaller number.';
    }
    if (fact.op === '-') {
      if (a < b) return 'Start at ' + a + ' and move left ' + b + ' steps on a number line. Keep going past zero.';
      if (b === 0) return 'Taking away zero changes nothing.';
      if (a === b) return 'When you take away all of a number, how many remain?';
      if (a === 10 && b > 0 && b < 10) return 'Think make-10: ' + b + ' plus what number makes 10?';
      var subOlb = openLineBridge(fact);
      if (subOlb) return 'Start at ' + a + ' on the open number line. Hop \u2212' + subOlb.hop1 + ' back to friendly ten ' + subOlb.mid + ', then take away the rest.';
      if (a > 20 && b > 0 && b <= 5) return 'Start at ' + a + ' and count back ' + b + (b === 1 ? ' step.' : ' steps.');
      if (a > 20) return 'Start at ' + b + ' and count up to ' + a + ' in jumps. Add the jumps to find the difference.';
      if (a > 10 && a - b < 10) return 'Take away enough to reach 10 first. How many more do you still need to take away?';
      return 'Start with ' + a + '. Cross out ' + b + ' and count what remains.';
    }
    if (fact.op === '*') {
      if (!a || !b) return 'Draw the groups. How many dots are there when one factor is zero?';
      if (a === 1 || b === 1) return 'One group keeps the other number the same.';
      if (!supportsMathVisual(fact)) return 'Split the larger factor by place value. Multiply each part by the other factor, then add the products.';
      var arrStrat = arraySplitPlan(fact);
      var nineStrat = (a === 9 || b === 9) && a >= 2 && b >= 2 ? (a === 9 ? b : a) : 0;
      return 'Think of ' + a + ' groups of ' + b + '. Count by ' + b + ' once for each row.' + (arrStrat ? (' Or split it into ' + arrStrat.part1 + ' + ' + arrStrat.part2 + '.') : '') + (nineStrat ? (' Or try 10\u00d7' + nineStrat + ' \u2212 ' + nineStrat + '.') : '');
    }
    if (!a) return 'If there is nothing to share, how many dots can each tray get?';
    if (b === 1) return 'When there is only 1 tray, every dot stays together.';
    return supportsMathVisual(fact)
      ? ((a >= 24 && b >= 4 && a !== b)
        ? ('Share one dot with every tray at a time, or think: ' + b + ' \u00d7 ? = ' + a + '.')
        : 'Share one dot with every tray at a time. When none are left, count just one tray.')
      : 'Use multiplication. What number times ' + b + ' makes ' + a + '?';
  }

  function buildMathRetryCoach(trial, chosenVal) {
    var fact = parseMathFact(trial && trial.word);
    if (!fact) return (trial && trial.hint) || 'Try solving step by step.';
    if (trial && trial.scene === 'crates') return trial.hint || 'Work out the fact first, then pick the matching dock bin.';
    if (trial && trial.scene === 'train') {
      var cFact = parseMathFact(chosenVal);
      return cFact ? ('Check that rail car \u2014 ' + cFact.expr + ' does not match Engine #' + fact.answerText + '. Try another car!') : (trial.hint || 'Check each rail car to match the engine.');
    }
    var olbRetry = openLineBridge(fact);
    var arrRetry = fact.op === '*' ? arraySplitPlan(fact) : null;
    var strat = !supportsMathVisual(fact) ? mathStrategy(fact) : isOpenLineFact(fact)
      ? (olbRetry
        ? (fact.op === '+'
          ? ('Try hopping on the open number line below (tap Show friendly-ten hops or press S to bridge to ' + olbRetry.mid + ' first).')
          : ('Try hopping back on the open number line below (tap Show friendly-ten hops or press S to stop at ' + olbRetry.mid + ' first).'))
        : (fact.op === '+' ? 'Try hopping on the open number line below (bridge to the next ten first).' : 'Try hopping back on the open number line below (stop at the friendly ten first).'))
      : fact.op === '+'
      ? ((fact.a === 0 || fact.b === 0)
        ? 'Zero clue: adding zero keeps the other number the same.'
        : ((fact.a === fact.b && fact.a > 0 && fact.a <= 10)
          ? ('Notice both numbers are the same \u2014 double ' + fact.a + ' on the ten-frame below.')
          : ((Math.abs(fact.a - fact.b) === 1 && Math.min(fact.a, fact.b) >= 2 && Math.max(fact.a, fact.b) <= 10)
            ? ('Near-double: double ' + Math.min(fact.a, fact.b) + ' first, then add 1 more on the ten-frame below.')
            : 'Try counting on dot by dot with the ten-frame below.')))
      : (fact.op === '-'
        ? (fact.b === 0
          ? 'Zero clue: crossing out nothing keeps the whole group the same.'
          : (fact.a === fact.b
            ? 'Same-number clue: crossing out every dot leaves nothing behind.'
            : ('Count how many solid dots remain after taking away ' + fact.b + '.')))
        : (fact.op === '*'
          ? ((fact.a === 0 || fact.b === 0)
            ? 'Zero groups means there are no dots to count.'
            : ((fact.a === 1 || fact.b === 1)
              ? 'One group keeps the other number the same.'
              : (arrRetry
                ? ('Skip-count the ' + fact.a + ' rows of ' + fact.b + ' dots below, or tap Show array split (S) for ' + arrRetry.part1 + ' + ' + arrRetry.part2 + '.' + (((fact.a === 9 || fact.b === 9) && fact.a >= 2 && fact.b >= 2) ? (' Or try 10\u00d7' + (fact.a === 9 ? fact.b : fact.a) + ' \u2212 ' + (fact.a === 9 ? fact.b : fact.a) + '.') : ''))
                : ('Skip-count the ' + fact.a + ' rows of ' + fact.b + ' dots in the array below.'))))
          : (fact.a === 0
            ? ('Zero sharing clue: nothing is shared into the ' + fact.b + ' trays.')
            : (fact.b === 1
              ? 'One-tray clue: every dot stays in the single tray. Or tap Give each tray one dot (S) to share.'
              : (fact.a === fact.b
                ? ('Same-number clue: share one dot into each of the ' + fact.b + ' trays.')
                : ('Think: ' + fact.b + ' times what number makes ' + fact.a + '? Or tap Give each tray one dot (S) to share.'))))));
    var cNum = Number(chosenVal);
    if (Number.isFinite(cNum) && cNum !== fact.answer) {
      var dir = cNum > fact.answer ? 'a bit high' : 'a bit low';
      return 'Check your count \u2014 ' + cNum + ' is ' + dir + ' for ' + fact.expr + '. ' + strat;
    }
    return strat;
  }

  function mathExplanation(fact) {
    if (!fact) return '';
    var a = fact.a, b = fact.b, n = fact.answer;
    if (fact.op === '+') {
      if (a === 0 || b === 0) return 'Adding 0 keeps ' + (a === 0 ? b : a) + ' the same.';
      if (a === 5 && b === 5) return 'Doubles make-10 fact: 5 + 5 = 10.';
      if (a === b && a > 0 && a <= 10) return 'Doubles fact: two groups of ' + a + ' make ' + n + '.';
      if (Math.abs(a - b) === 1 && Math.min(a, b) >= 2 && Math.max(a, b) <= 10) {
        var loEx = Math.min(a, b);
        return 'Near-double: ' + loEx + ' + ' + loEx + ' = ' + (loEx * 2) + ', then + 1 = ' + n + '.';
      }
      if (a < 10 && b < 10 && n > 10) {
        var big = Math.max(a, b), small = Math.min(a, b), need = 10 - big;
        return 'Split ' + small + ' into ' + need + ' and ' + (n - 10) + '. Make 10 with ' + big + ' + ' + need + ', then add ' + (n - 10) + '.';
      }
      var addBridge = openLineBridge(fact);
      if (addBridge) return 'Hop +' + addBridge.hop1 + ' to friendly ten ' + addBridge.mid + ', then +' + addBridge.hop2 + ' more to ' + n + '. Check: ' + n + ' \u2212 ' + b + ' = ' + a + '.';
      if (n === 10) return 'The two parts, ' + a + ' and ' + b + ', fill one ten-frame.';
      return 'Check the sum by subtracting one part. ' + n + ' − ' + b + ' = ' + a + '.';
    }
    if (fact.op === '-') {
      if (b === 0) return 'Taking away 0 leaves ' + a + ' unchanged.';
      if (a === b) return 'Taking away all ' + a + ' leaves 0.';
      if (a === 10 && b > 0 && b < 10) return 'Use the make-10 pair: ' + b + ' + ' + n + ' = 10, so 10 \u2212 ' + b + ' = ' + n + '.';
      var subBridge = openLineBridge(fact);
      if (subBridge) return 'Hop \u2212' + subBridge.hop1 + ' back to friendly ten ' + subBridge.mid + ', then \u2212' + subBridge.hop2 + ' more to ' + n + '. Check: ' + n + ' + ' + b + ' = ' + a + '.';
      if (a > 10 && n < 10 && n >= 0) return 'Take away ' + (a - 10) + ' to reach 10. Now take away the remaining ' + (10 - n) + '.';
      return 'Check by adding back the part you took away. ' + n + ' + ' + b + ' = ' + a + '.';
    }
    if (fact.op === '*') {
      if (a === 0 || b === 0) return 'Zero groups always make 0.';
      if (a === 1 || b === 1) { var keepOne = a === 1 ? b : a; return 'One group of ' + keepOne + ' stays ' + keepOne + '.'; }
      var arrSp = arraySplitPlan(fact);
      if (arrSp) {
        var nineEx = (a === 9 || b === 9) && a >= 2 && b >= 2 ? (a === 9 ? b : a) : 0;
        return 'Split into ' + arrSp.part1 + ' = ' + arrSp.solved1 + ' and ' + arrSp.part2 + ' = ' + arrSp.solved2 + ', then ' + arrSp.solved1 + ' + ' + arrSp.solved2 + ' = ' + n + '.' + (nineEx ? (' (Or 10\u00d7' + nineEx + ' \u2212 ' + nineEx + ' = ' + (10 * nineEx) + ' \u2212 ' + nineEx + ' = ' + n + '.)') : '');
      }
      if (a > 1 && a <= 6) return a + ' equal groups of ' + b + ' make ' + Array(a + 1).join(b + ' + ').slice(0, -3) + ' = ' + n + '.';
      return 'The product stays the same if you turn the array. ' + b + ' × ' + a + ' = ' + n + '.';
    }
    if (a === 0) return '0 shared into ' + b + ' equal groups gives 0 in each group.';
    if (b === 1) return 'Putting all ' + a + ' into 1 group keeps ' + a + '.';
    if (a === b) return 'Sharing ' + a + ' equally among ' + b + ' groups gives 1 in each group.';
    return 'Each of the ' + b + ' groups gets ' + n + '. Check by multiplying. ' + b + ' × ' + n + ' = ' + a + '.';
  }

  function buildMathStoryJumpSteps(a, op, b) {
    var x = Number(a) || 0, y = Number(b) || 0;
    if (op === '+') {
      var toTen = (10 - (x % 10)) % 10;
      if (toTen > 0 && toTen < y) {
        return ['Start at ' + x, 'Add ' + toTen + ' to reach ' + (x + toTen), 'Add the remaining ' + (y - toTen) + ' \u2192 ?'];
      }
      if (y >= 15 && y % 10 >= 8) {
        var rounded = Math.ceil(y / 10) * 10;
        var diff = rounded - y;
        return ['Start at ' + x, 'Add friendly ' + rounded + ' \u2192 ' + (x + rounded), 'Adjust back \u2212' + diff + ' \u2192 ?'];
      }
      return ['Start at ' + x, 'Count on ' + y + ' more', 'Check total \u2192 ?'];
    }
    if (op === '\u00d7') {
      if (y > 10) {
        var tens = Math.floor(y / 10) * 10, ones = y - tens;
        return ['Split ' + y + ' into ' + tens + ' + ' + ones, x + ' \u00d7 ' + tens + ' = ' + (x * tens) + ' and ' + x + ' \u00d7 ' + ones + ' = ' + (x * ones), 'Add both parts \u2192 ?'];
      }
      return ['Picture ' + x + ' equal groups of ' + y, 'Skip-count by ' + y + ' (' + x + ' times)', 'Find the whole total \u2192 ?'];
    }
    var nextTen = Math.ceil(y / 10) * 10;
    if (nextTen > y && nextTen < x) {
      return ['Start at ' + y, 'Jump +' + (nextTen - y) + ' to friendly ' + nextTen, 'Jump +' + (x - nextTen) + ' to ' + x + ', then join the jumps \u2192 ?'];
    }
    var tensSub = Math.floor(y / 10) * 10, onesSub = y - tensSub;
    if (tensSub >= 10 && onesSub > 0) {
      return ['Start at ' + x, 'Subtract ' + tensSub + ' \u2192 ' + (x - tensSub), 'Take away ' + onesSub + ' more \u2192 ?'];
    }
    return ['Start at ' + x, 'Take away ' + y + ' in friendly steps', 'Check what is left \u2192 ?'];
  }

  function buildAdaptiveMicroModelInfo(trial, subject, chosenVal, contrastInfo) {
    var t = trial && typeof trial === 'object' ? trial : {};
    var subj = subject === 'math' ? 'math' : (subject === 'vocab' ? 'vocab' : 'phonics');
    var ci = contrastInfo && typeof contrastInfo === 'object' ? contrastInfo : { diffIdx: -1, note: '' };
    var effScene = t.mechanic || t.origScene || t.scene || '';
    var ex = modelForTrial(t, subj);
    if (t.village) return { subject: subj, heading:'Try a different example', stepTip:ex.text, exampleTitle:ex.title };
    if (subj === 'math') {
      var fact = parseMathFact(t.word);
      if (effScene === 'train') {
        return {
          subject: 'math',
          heading: 'Let\u2019s look closer together',
          stepTip: 'Solve each remaining rail car one at a time and check which total matches ' + (t.masked || 'the engine number') + '.',
          exampleTitle: ex ? ex.title : '',
          showMathManipulative: false,
          factExpr: ''
        };
      }
      if (t.activity === 'math_missing') {
        return {
          subject: 'math',
          heading: 'Let\u2019s look closer together',
          stepTip: t.hint || 'Check the known whole and part, then test each remaining number in the blank.',
          exampleTitle: ex ? ex.title : '',
          showMathManipulative: !!fact,
          mathVisualMode: 'missing',
          missingSlot: t.missingSlot,
          factExpr: fact ? t.word : ''
        };
      }
      var strat = fact ? buildMathStrategyTip(t.word, 'retry') : '';
      return {
        subject: 'math',
        heading: 'Let\u2019s look closer together',
        stepTip: strat || (ex && ex.text) || t.hint || 'Tap the counters or jump to a friendly ten, then check the remaining choices.',
        exampleTitle: ex ? ex.title : '',
        showMathManipulative: !!fact,
        factExpr: fact ? t.word : ''
      };
    }
    if (subj === 'vocab') {
      var isHiddenVocab = (effScene === 'train' || isStop3(effScene) || t.activity === 'vocab_build' || t.activity === 'vocab_context' || t.activity === 'vocab_word' || t.activity === 'vocab_blank') && t.activity !== 'vocab_apply';
      var parts = (!isHiddenVocab && t.word && typeof getMorphParts === 'function') ? getMorphParts(t.word) : null;
      var safeHint = t.hint && (!isHiddenVocab || String(t.hint).toLowerCase().indexOf(String(t.word || '').toLowerCase()) < 0) ? t.hint : '';
      var clueSentence = cleanStr(
        t.activity === 'vocab_build'
          ? (t.vocabDef || t.masked || (ex && ex.text) || '')
          : (t.contextLine || (isHiddenVocab ? (t.vocabDef || safeHint) : t.hint) || (ex && ex.text) || ''),
        220
      );
      var vocabStepTip = isHiddenVocab
        ? (t.activity === 'vocab_build'
          ? ('Re-read the meaning clue, think about what each prefix or suffix means, and place the ' + (Array.isArray(t.parts) && t.parts.length ? t.parts.length : 'word') + ' parts in order.')
          : (safeHint || 'Re-read the clue words carefully and test each remaining choice in the sentence.'))
        : (parts && parts.length >= 2
          ? ('Break the word into parts (' + parts.join(' + ') + ') and match them to the clue.')
          : (t.hint || (ex && ex.text) || 'Re-read the clue words carefully and check the choices you have not tried yet.'));
      return {
        subject: 'vocab',
        heading: 'Let\u2019s look closer together',
        stepTip: vocabStepTip,
        morphParts: Array.isArray(parts) ? parts : [],
        clueText: clueSentence
      };
    }
    var diffPos = (typeof ci.diffIdx === 'number' && ci.diffIdx >= 0) ? (ci.diffIdx + 1) : 0;
    var stepTxt = diffPos > 0
      ? ('Tap each sound box below and listen closely to sound #' + diffPos + ', then check the remaining choices.')
      : ((ex && ex.text) || t.hint || 'Tap each sound slowly and check the choices you have not tried yet.');
    return {
      subject: 'phonics',
      heading: 'Let\u2019s look closer together',
      stepTip: stepTxt,
      diffPos: diffPos,
      exampleTitle: ex ? ex.title : '',
      chosenWord: cleanStr(chosenVal, 32)
    };
  }

  function modelForTrial(trial, subject) {
    if (trial.village) {
      var demo = VILLAGE_STUDIES[trial.village][subject].example;
      return { title:demo[0], text:demo[1] };
    }
    if (trial.harborLabel) return { title: 'Shark or chalk?', text: 'Hold the first sound in shark. The air keeps moving. Start chalk with a short catch. Listen for that difference before you blend.' };
    if (trial.harborMeaning) return { title: 'Who got the message?', text: 'A coach raises a hand. The team goes quiet. The gesture tells the team to listen. I can name the sender, the message and the people who received it.' };
    if (trial.fraction) return trial.fraction.d === 3 ? { title: '1/2 = 2/4', text: 'Fold both halves in two. You now have four equal parts. The marked half covers two of them.' } :
      { title: '1/3 = 2/6', text: 'Fold every third in two. You now have six equal parts. The marked third covers two of them.' };
    var scene = trial.origScene || trial.scene;
    if (trial.meaningPair) {
      var model = PHONICS_STUDIES[MEANING_PAIRS[trial.word].set].model;
      return {title:model[0],text:model[1]};
    }
    if (trial.activity === 'orthography') {
      if (trial.suffix === 'ed') return trial.baseVerb === 'try' || trial.baseVerb === 'bake' ?
        {title:'plan → planned',text:'The short vowel in plan is followed by one final consonant. I double the n and add -ed. I still say the n once.'} :
        {title:'try → tried, bake → baked',text:'In try I change y to i before adding -ed. Bake already ends in e, so I add just d. I look at the final letters first.'};
      return trial.baseVerb === 'run' || trial.baseVerb === 'ride' ?
        {title:'sit → sitting, smile → smiling',text:'I double the t in sit before adding -ing. In smile I drop the final silent e and add -ing. I check the vowel as I read back.'} :
        {title:'run → running, ride → riding',text:'In run I hear a short vowel and find one final consonant. I double the n. Ride has a silent e. I drop that e before I add -ing.'};
    }
    if (trial.listenMatch && PHONICS_STUDIES[trial.listenMatch]) {
      var study = PHONICS_STUDIES[trial.listenMatch].model;
      return { title: study[0][0].toUpperCase() + study[0].slice(1), text: study[1] };
    }
    if (trial.activity === 'plank_build') {
      return { title: 'b · a · t → bat', text: 'Listen to the word from left to right. Tap each plank in order and leave out any extra plank that does not belong.' };
    }
    if (trial.activity === 'vocab_build') {
      return { title: 're- + build → rebuild', text: 'Read the meaning clue first. Place the prefix or base plank first, then add the ending plank in order.' };
    }
    function pickDisjointMathExample(candidates, curFact) {
      var parsed = candidates.map(parseMathFact).filter(Boolean);
      if (!curFact) return parsed[0] || null;
      var used = [curFact.a, curFact.b, curFact.answer];
      var disjoint = parsed.find(function (c) {
        return c.expr !== curFact.expr && used.indexOf(c.a) < 0 && used.indexOf(c.b) < 0 && used.indexOf(c.answer) < 0;
      });
      if (disjoint) return disjoint;
      return parsed.find(function (c) { return c.expr !== curFact.expr && c.answer !== curFact.answer; }) || parsed[0] || null;
    }
    if (trial.activity === 'math_bridge') {
      var brFact = parseMathFact(trial.word);
      var isSubBr = brFact && brFact.op === '-';
      var isOlBr = brFact && isOpenLineFact(brFact);
      var brPool = isSubBr
        ? (isOlBr ? ['24 - 7', '22 - 5', '25 - 8', '21 - 4', '26 - 9'] : ['13 - 5', '14 - 6', '12 - 4', '15 - 7', '11 - 3'])
        : (isOlBr ? ['17 + 6', '15 + 8', '16 + 7', '18 + 5', '14 + 9'] : ['8 + 5', '9 + 3', '7 + 4', '8 + 6', '9 + 7', '6 + 5']);
      var brEx = pickDisjointMathExample(brPool, brFact);
      var brPlan = computeBridgeToTen(brEx);
      if (brEx && brPlan) {
        var brText = brEx.op === '-'
          ? ('Hop \u2212' + brPlan.hop1 + ' back from ' + brEx.a + ' to land on the friendly ' + brPlan.mid + ', then take away the ' + brPlan.hop2 + ' left over: ' + brPlan.mid + ' \u2212 ' + brPlan.hop2 + ' = ' + brEx.answer + '.')
          : ('Hop +' + brPlan.hop1 + ' from ' + brEx.a + ' to land on the friendly ' + brPlan.mid + ', then add the ' + brPlan.hop2 + ' left over: ' + brPlan.mid + ' + ' + brPlan.hop2 + ' = ' + brEx.answer + '.');
        return { title: brEx.expr + ' = ' + brEx.answer, text: brText, expr: brEx.expr };
      }
      return { title: '7 + 4 = 11', text: 'Hop +3 from 7 to land on the friendly 10, then add the 1 left over: 10 + 1 = 11.', expr: '7 + 4' };
    }
    if (trial.activity === 'pattern_match') {
      return { title: 'cat ↔ hat', text: 'Say the anchor word aloud and listen to its ending or spelling pattern. Pick the meadow blossom that shares that same pattern.' };
    }
    if (trial.activity === 'vocab_context') {
      return { title: 'Test in the sentence', text: 'Read the whole meadow sentence aloud and try each choice in the blank. Pick the word whose meaning fits the clue.' };
    }
    if (trial.activity === 'math_family') {
      var famFact = parseMathFact(trial.word);
      var famOp = (famFact && famFact.op) || '+';
      var famPools = {
        '+': ['5 + 3', '7 + 2', '6 + 4', '8 + 3', '4 + 5', '9 + 2'],
        '-': ['9 - 4', '11 - 3', '8 - 5', '12 - 7', '10 - 6', '13 - 4'],
        '*': ['3 * 4', '2 * 5', '4 * 6', '3 * 7', '5 * 6', '2 * 7'],
        '/': ['12 / 3', '15 / 5', '18 / 6', '14 / 2', '20 / 4', '21 / 3']
      };
      var famEx = pickDisjointMathExample(famPools[famOp] || famPools['+'], famFact);
      if (famEx) {
        var famEq1 = formatFamilyEq(famEx.a, famEx.op, famEx.b, famEx.answer);
        var famEq2 = famEx.op === '+' ? formatFamilyEq(famEx.answer, '-', famEx.b, famEx.a)
          : (famEx.op === '-' ? formatFamilyEq(famEx.answer, '+', famEx.b, famEx.a)
            : (famEx.op === '*' ? formatFamilyEq(famEx.answer, '/', famEx.a, famEx.b) : formatFamilyEq(famEx.b, '*', famEx.answer, famEx.a)));
        return { title: famEq1 + ' \u2194 ' + famEq2, text: 'Fact family partners use the exact same three numbers in an inverse equation. Check all three numbers before picking.', expr: famEx.expr };
      }
      return { title: '5 + 3 = 8 \u2194 8 \u2212 3 = 5', text: 'Fact family partners use the exact same three numbers in an inverse equation. Check all three numbers before picking.', expr: '5 + 3' };
    }
    if (trial.activity === 'star_spell') {
      return { title: 'Check every letter', text: 'Say the word slowly and track each sound from left to right. Only one star choice spells the real word cleanly.' };
    }
    if (trial.activity === 'vocab_apply') {
      return { title: 'Check real-world sense', text: 'Recall what the word means, then read each trail note carefully. Pick the one note where the word makes true sense.' };
    }
    if (trial.activity === 'math_missing') {
      var msFact = parseMathFact(trial.word);
      var msOp = (msFact && msFact.op) || '+';
      var msPools = {
        '+': ['5 + 3', '7 + 2', '6 + 4', '8 + 5', '4 + 9', '3 + 8'],
        '-': ['9 - 4', '11 - 3', '13 - 6', '12 - 5', '15 - 7', '10 - 3'],
        '*': ['3 * 4', '2 * 5', '4 * 6', '3 * 7', '5 * 6', '2 * 7'],
        '/': ['12 / 3', '15 / 5', '18 / 6', '14 / 2', '20 / 4', '21 / 3']
      };
      var msEx = pickDisjointMathExample(msPools[msOp] || msPools['+'], msFact);
      if (msEx) {
        var msTitle = msEx.op === '+' ? (msEx.a + ' + ___ = ' + msEx.answer + ' \u2192 ' + msEx.b)
          : (msEx.op === '-' ? (msEx.a + ' \u2212 ___ = ' + msEx.answer + ' \u2192 ' + msEx.b)
            : (msEx.op === '*' ? ('___ \u00d7 ' + msEx.b + ' = ' + msEx.answer + ' \u2192 ' + msEx.a)
              : (msEx.a + ' \u00f7 ___ = ' + msEx.answer + ' \u2192 ' + msEx.b)));
        return { title: msTitle, text: 'Think about what number balances both sides of the equation, then test your choice back inside the blank.', expr: msEx.expr };
      }
      return { title: '5 + ___ = 8 \u2192 3', text: 'Think about what number balances both sides of the equation, then test your choice back inside the blank.', expr: '5 + 3' };
    }
    if (subject === 'math') {
      var fact = parseMathFact(trial.word);
      var trChoices = Array.isArray(trial.choices) ? trial.choices : [];
      var isExactDbl = fact.op === '+' && fact.a === fact.b && fact.a >= 2 && fact.a <= 10;
      var isNearDbl = fact.op === '+' && Math.abs(fact.a - fact.b) === 1 && Math.min(fact.a, fact.b) >= 2 && Math.max(fact.a, fact.b) <= 10;
      var examples = isOpenLineFact(fact)
        ? { '+': ['15 + 8', '16 + 6', '14 + 7'], '-': ['23 - 5', '24 - 7', '25 - 6'], '*': ['3 * 5', '4 * 6', '6 * 3'], '/': ['8 / 2', '12 / 4', '10 / 2'] }
        : { '+': isExactDbl ? ['3 + 3', '2 + 2', '8 + 8'] : (isNearDbl ? ['2 + 3', '5 + 6', '8 + 9'] : ['8 + 5', '6 + 3', '7 + 3']), '-': ['13 - 5', '11 - 6', '9 - 3'], '*': ['3 * 5', '4 * 6', '6 * 3'], '/': ['8 / 2', '12 / 4', '10 / 2'] };
      var other = examples[fact.op].map(parseMathFact).find(function (item) {
        if (item.answer === fact.answer || trChoices.indexOf(item.expr) >= 0) return false;
        if ((isExactDbl || isNearDbl) && (item.a === fact.a || item.b === fact.b || item.a === fact.b || item.b === fact.a)) return false;
        return true;
      }) || ((isExactDbl || isNearDbl) ? ['8 + 5', '6 + 3', '7 + 3'].map(parseMathFact).find(function (item) {
        return item.answer !== fact.answer && trChoices.indexOf(item.expr) < 0;
      }) : null);
      if (other) return { title: other.expr + ' = ' + other.answer, text: mathExplanation(other), expr: other.expr };
      return { title: 'Check a car', text: 'Cover the engine number. Solve each car, then compare your answer to the number on the engine.' };
    }
    if (subject === 'vocab') {
      if (trial.spellingOnly) return { title: 'Check each spelling clue', text: 'The clue says four letters, starts with m, ends with k. I count m, i, l, k and check both ends. Milk fits.' };
      if (trial.standardMeaning && MORPH_PARTS_BY_WORD[trial.word]) {
        if (scene === 'crates') return { title: 'Look for a prefix', text: 'In refill, re- comes before the base fill and means again. In playful, -ful comes after play. Only refill begins with a prefix.' };
        return { title: 're- + build → rebuild', text: 'I know build. The prefix re- means again. To rebuild is to build again. Now find a part you know in a choice.' };
      }
      if (scene === 'crates' && trial.activity === 'vocab_word') return { title: 'Read the meaning', text: 'To wave describes an action. A wave in the ocean names a thing. I use the meaning on the card to choose a bin.' };
      return { title: 'Find a clue in the sentence', text: '“The path was damp after the rain.” Rain makes things wet. I can replace damp with slightly wet and the sentence still makes sense. Try replacing a word with its meaning.' };
    }
    if (scene === 'crates') {
      var contrasts = {
        oo: ['spoon and wood', 'I say spoon, then wood. The oo in spoon sounds like moon. The oo in wood sounds like book. I listen before I sort.'],
        th: ['thick and they', 'I rest two fingers lightly on my throat and start thick, then they. The second th makes my voice buzz. I listen only to the th.'],
        quiet: ['knight and comb', 'I say knight and hear n first. The k is silent. I say comb and hear m last. The b is silent. I sort by the position of the silent letter.'],
        ending: ['fetch and fudge', 'I trace the last three letters in each word. The letters tch in fetch spell the sound at the start of chair. The dge in fudge spells the sound at the start of jam.'],
        vce: ['mad and made', 'I check the end of made. The last e is silent. Here it changes the sound of the first vowel. I read both words to hear the change.'],
        dg: ['brush and lunch', 'I say each word slowly. I find sh at the end of brush and ch at the end of lunch. Each pair spells one sound.'],
        bl: ['glad and grin', 'I say both beginning sounds. In glad I hear g then l. In grin I hear g then r. The second sound helps me sort.'],
        vt: ['mail and road', 'I underline the vowel team. The ai in mail spells long a. The oa in road spells long o. I check what I hear against the label.'],
        rc: ['cart and fork', 'I find the r and look one letter back. Cart has ar, while fork has or. I read each pair together.'],
        dp: ['join and loud', 'I listen to the vowel in join and point to oi. In loud I point to ou. I find the spelling before I sort.'],
        vw: ['jam and red', 'I start on the left and find the first vowel. I see a in jam and e in red. I say the vowel sound in each word.']
      };
      var kind = trial.target.split('-')[0];
      var contrast = PHONICS_STUDIES[kind] ? PHONICS_STUDIES[kind].model : contrasts[kind];
      if (contrast && contrast[0].split(' ').indexOf(trial.word) < 0) return { title: contrast[0][0].toUpperCase() + contrast[0].slice(1), text: contrast[1] };
      return { title: 'Sort by the rule', text: 'I read each label before I sort. If a bin says “starts with b,” I check the first letter only. I can put bat there. I need another bin for tub.' };
    }
    if (isStop3(scene)) return trial.word === 'sun' || trial.target === 'u' ?
      { title: 'Listen, then spell', text: 'For “bed” I say the sounds in order. In b__d I hear the middle sound in “egg.” I write e and read it back.' } :
      { title: 'Listen, then spell', text: 'For “sun” I say the sounds in order. In s__n I hear the middle sound in “up.” I write u and read it back.' };
    if (trial.clueWord) {
      var example = trial.choices.indexOf('map') >= 0 || trial.choices.indexOf('mat') >= 0 ? ['big', 'b', 'd', 'dig'] : ['mat', 't', 'p', 'map'];
      return { title: example[0] + ' → ' + example[3], text: 'I replace ' + example[1] + ' with ' + example[2] + '. I keep the other letters in place and blend again. Now make the change in your clue.' };
    }
    if (getWordSyllables(trial.word)) return { title: trial.word === 'sunset' ? 'pic + nic → picnic' : 'sun + set → sunset', text: 'I read a small part, then the next part. I slide both parts together and say the whole word.' };
    if (trial.word === 'fish') return { title: 'ch · i · p → chip', text: 'I start with ch. Those two letters make one sound. Then I slide through i and p.' };
    return { title: 'f · i · sh → fish', text: 'I slide from f to i, then add sh. Those last two letters work together to make one sound. Try sliding through your sounds.' };
  }

  // Teach the same contrast when a teacher types their own subset. Keep
  // exceptions explicit. A last s need not be a plural and an ed can be
  // part of a base word. Unrelated mixtures use the general spelling sort.
  function rhymeGroup(key,example,words) {
    return [key,'Rhymes with '+example,words,example];
  }
  function dockRhymes(id) {
    var lesson=PHONICS_STUDIES[id];
    return lesson && lesson.rhyme ? lesson.groups.map(function (g) { return g[3]; }) : [];
  }
  var PHONICS_STUDIES = {
    sameRime: {
      rhyme:true,
      goal:'Listen from the vowel to the end. Try ship, chip and shop. Which two rhyme?',
      model:['lip, dip, lid','I hear ip in lip and dip. Lid ends in d, so it does not rhyme with lip. I check every sound from the vowel on.'],
      groups:[rhymeGroup('ip','slip','ship chip'),rhymeGroup('op','top','shop chop'),
              rhymeGroup('in','pin','shin chin'),rhymeGroup('at','bat','cat hat')]
    },
    mixedRime: {
      rhyme:true,
      goal:'Say the words before looking at their letters. Rhymes can have different spellings.',
      model:['rain, cane, can','Rain and cane both end with long a and n. I hear a short a in can. I match by sound even when the letters look different.'],
      groups:[rhymeGroup('ite','light','night kite'),rhymeGroup('ate','wait','gate eight'),
              rhymeGroup('ee','bee','tree sea'),rhymeGroup('oo','two','blue zoo')]
    },
    trainBook: {
      book:'train', goal:'Listen for an added sound at the start of the word. Blend the longer word without dropping either consonant.',
      model:['top, stop','I put down three counters for top. I slide one more in front for the first sound in sun. Now I slide under all four and say stop.'],
      groups:[['three','Three sounds','rain tack nail tag'],['four','Four sounds','train track snail stag']]
    },
    bayBook: {
      book:'bay', goal:'Slide one sound out of the first blend. Read the sounds that stay in their original order.',
      model:['plan, pan','I tap four times for plan. I take away the second sound, the first sound of lip. I still hear the other three. Now I say pan.'],
      groups:[['four','Four sounds','crab snail club plug'],['three','Three sounds','cab sail cub pug']]
    },
    campBook: {
      book:'camp', goal:'Hear both sounds at the end of tent, lamp, nest and pond. Compare each one with the shorter word.',
      model:['bed, bend','I say bed and bend. I hear an extra sound just before d in bend. I slide n in before d and blend all four sounds.'],
      groups:[['single','One sound after the vowel','ten lap net pod'],['blend','Two sounds after the vowel','tent lamp nest pond']]
    },
    paradeBook: {
      book:'parade', goal:'Add s to name more than one. Compare the hissing sound at the end of boots with the buzzing sound at the end of bells.',
      model:['cat, cats, bag, bags','I hold up one cat and then two cats. The s in cats sounds like the start of sun. I say bag and bags. The s in bags sounds like the start of zip.'],
      groups:[['one','One','boot bell duck dog'],['s','More than one · Hiss','boots ducks'],['z','More than one · Buzz','bells dogs']]
    },
    pupBook: {
      book:'pup', goal:'Listen for the vowel in the middle. Keep the other sounds as you change cap to cup.',
      model:['bug, bag','I hear the same first and last sounds. I trade the short u in bug for the short a in bag. Now I read bag.'],
      groups:[['u','Short u as in sun','bug rug cup'],['a','Short a as in bag','cap hat cat'],['e','Short e as in bed','pen hen']]
    },
    kiteBook: {
      book:'kite', goal:'Blend all three sounds. Listen to the last sound as you change mat to map.',
      model:['sit, sip','I say sit. I keep the first two sounds and change the last sound from t to p. I blend the word sip.'],
      groups:[['t','Last sound in sit','mat nut net bat'],['p','Last sound in top','map'],['g','Last sound in dog','bag pig'],['n','Last sound in sun','pin']]
    },
    chickBook: {
      book:'chick', goal:'Find sh at the start or end. Compare the first sound in chip with the first sound in ship.',
      model:['shop, wish, chin','In shop I hear sh first. In wish I hear it last. Chin starts with ch. I say each pair of letters as one sound.'],
      groups:[['first','Starts with sh','ship shell'],['last','Ends with sh','dish fish'],['other','No sh sound','chip bell deck duck']]
    },
    stageBook: {
      book:'stage', goal:'Find the vowel team. Compare the middle sounds of light, seal, sheep and goat.',
      model:['bright, green, road','I keep igh together in bright. It spells the long i sound. I hear long e in green and long o in road.'],
      groups:[['ie','Long i as in kite','night light'],['ee','Long e as in feet','seat seal sheet sheep'],['oa','Long o as in rope','coat goat']]
    },
    past: {
      goal: 'Say the base word and its past form. Listen for a final t sound, a d sound or an extra syllable.',
      model: ['wish → wished', 'I say wish, then wished. The ending sounds like the t in top. In waved I hear d. In ended I hear one more beat.'],
      groups: [
        ['t', 't sound as in wished'], ['d', 'd sound as in waved'], ['id', 'Extra syllable as in ended']
      ]
    },
    addingIng: {
      goal: 'Find the base verb. Compare its spelling with the word ending in -ing. Explain which letters changed.',
      model: ['pack → packing, make → making', 'I keep all of pack and add -ing. Make ends with a silent e, so I drop that e before adding -ing. In tap I double the p to spell tapping.'],
      groups: [
        ['add', 'Just add -ing'], ['double', 'Double the final letter'],
        ['drop-e', 'Drop the final e'], ['ie', 'Change ie to y']
      ]
    },
    verbPairs: {
      goal: 'Read the base verb and both endings. Listen for -ing or one of the three sounds of -ed. Use each form in a sentence.',
      model: ['looked and looking', 'We looked at the sky. Now we are looking at the sea. I hear a t at the end of looked. I hear ing at the end of looking. The base is look.'],
      groups: [
        ['t', 't sound as in wished'], ['d', 'd sound as in waved'],
        ['id', 'Extra beat as in ended'], ['ing', 'ing as in looking']
      ]
    },
    plural: {
      goal: 'Say one and then more than one. Listen for a quiet s, a buzzing z or an extra syllable.',
      model: ['sock → socks', 'In socks the last sound is s. In stars it buzzes like z. In wishes I hear a whole new beat. I listen to the ending.'],
      groups: [
        ['s', 's sound as in socks', 'cats cups hats books ships desks lights socks rocks chips maps cakes plants gifts'],
        ['z', 'z sound as in stars', 'dogs bees bags birds cars trees apples beds toys chairs eggs windows frogs boys girls clouds stars hands'],
        ['iz', 'Extra syllable as in wishes', 'dishes boxes watches glasses wishes buses brushes lunches noses places horses voices pieces']
      ]
    },
    softC: {
      goal: 'Find the letter c. Listen for k as in kite or s as in sun. Notice which letter follows c.',
      model: ['coat and race', 'The c in coat sounds like k. In race, e follows c, and c sounds like s. I find c and read the word.'],
      groups: [
        ['k', 'c as in cut', 'cat cup cake corn car can coat cap cold cow camp cut cabin came code color call count cage camel'],
        ['s', 'c as in race', 'city cent face ice space place dance race nice pencil price mice rice fence chance office juice voice']
      ]
    },
    softG: {
      goal: 'Read the word and listen to g. Does it sound like the start of go or jam?',
      model: ['gift and page', 'I hear the g in go when I read gift. At the end of page I hear the j in jam. I check by saying the word.'],
      groups: [
        ['g', 'g as in go', 'gum gate goat game gift go gap got gas girl gold green garden glass give'],
        ['j', 'g as in page', 'gem giant gentle gym page age stage cage magic giraffe ginger large charge edge gel huge change']
      ]
    },
    twoOw: {
      goal: 'Find ow. Blend it two ways and decide which sounds like a word you know.',
      model: ['slow and now', 'I hold the vowel in slow. It sounds like the o in go. In now, my mouth changes shape while I say ow.'],
      groups: [
        ['oa', 'ow as in slow', 'snow grow bowl show slow glow blow low know own window yellow pillow throw row flow shadow meadow'],
        ['ow', 'ow as in now', 'cow town down brown now how flower owl crowd shower crown clown power tower']
      ]
    },
    threeEa: {
      goal: 'Read ea in three ways. Try the sounds in seat, bread and great. Check which one makes sense.',
      model: ['dream, weather and steak', 'In dream I hear long e. In weather I hear short e. In steak I hear long a. I try each vowel and read the whole word.'],
      groups: [
        ['ee', 'ea as in seat', 'team leaf peach seat clean dream meat sea read beach tea teach heat reach speak easy treat eat mean seal please'],
        ['e', 'ea as in bread', 'bread head ready weather feather spread heavy instead meant breakfast sweater'],
        ['ay', 'ea as in great', 'great break steak']
      ]
    },
    twoSounds: {
      goal: 'Tap twice when x spells k and s or when qu spells k and w. Keep the spelling together on one tile.',
      model: ['wax and quit', 'I can stretch wax into four sounds. The x gives me k, then s. In quit the qu gives me k, then w.'],
      groups: [
        ['ks', 'x as in wax', 'box fox mix six fix ox wax tax next'],
        ['kw', 'qu as in quit', 'quilt queen quick quiz quiet quit quill quest quack quite']
      ]
    },
    compound: {
      goal: 'Find the two smaller words. Read each one, then join them. How do the two meanings fit together?',
      model: ['mail + box → mailbox', 'I read mail, then box. A box for mail is a mailbox. I use both parts to think about the meaning.'],
      groups: [
        ['rain', 'Starts with rain', 'rainbow raincoat raindrop'],
        ['snow', 'Starts with snow', 'snowball snowflake snowman'],
        ['sun', 'Starts with sun', 'sunrise sunlight sunset sunshine sunflower']
      ]
    },
    beats: {
      goal:'Say each syllable, tapping once per beat. Blend the parts and read the whole word smoothly.',
      model:['ro · bot and el · e · phant','I tap twice for robot and three times for elephant. I listen for a vowel sound in every beat. Then I read each word smoothly.'],
      groups:[
        ['2','Two syllables','basket picnic magnet sunset cabin river garden lantern'],
        ['3','Three syllables','magnetic octopus basketball butterfly']
      ]
    }
  };
  // These pairs have the same recorded sounds. The context is required
  // throughout the lesson, including when a missed item returns at the fire.
  var MEANING_PAIRS = Object.create(null);
  function meaningSet(id, label, other, rows) {
    var bins = [[],[]];
    rows.forEach(function (pair) {
      pair.forEach(function (row,i) {
        var w = row[0];
        bins[i].push(w);
        TRAIL_LINES[w] = row[1];
        MEANING_PAIRS[w] = { set:id, mate:pair[1-i][0], sense:row[2], hint:row[3] };
      });
    });
    PHONICS_STUDIES[id] = {
      goal:'Homophones sound alike. Read the whole sentence. Use the meaning to choose the spelling.',
      model:['tail or tale?', '“The dog wagged its ___.” I know a tale is a story. A dog can wag a tail. The word wagged tells me which spelling fits.'],
      groups:[['first',label,bins[0].join(' ')],['second',other,bins[1].join(' ')]]
    };
  }
  meaningSet('numbers','Tells how many','Other meaning',[
    [['one','I see one star in the sky.','a single thing','The speaker is counting stars.'],
     ['won','Our team won the game.','came first in a game','Think about how the game ended.']],
    [['two','I have two hands.','the number after one','Count the hands.'],
     ['too','I want to come too.','also','Someone else is going. The speaker wants to join.']],
    [['four','A dog has four legs.','the number after three','Count the legs.'],
     ['for','This gift is for you.','meant to go to someone','Who will get the gift?']],
    [['eight','A spider has eight legs.','the number after seven','Count the legs of a spider.'],
     ['ate','I ate an apple at lunch.','did some eating','Think about what happened to the apple.']]
  ]);
  meaningSet('nature','Animal or plant','Other meaning',[
    [['bee','A bee can make honey.','an insect','Which spelling names something that can fly?'],
     ['be','I want to be a teacher.','become','Imagine a job you would like to do.']],
    [['bear','The bear slept in a cave.','a large animal','Which spelling names an animal?'],
     ['bare','My feet are bare in the sand.','without a cover','Picture feet with no shoes or socks.']],
    [['flower','The flower opens in the sun.','a bloom on a plant','Think about what grows in a garden.'],
     ['flour','We use flour to bake bread.','a powder used in baking','Think about what the baker puts in the bowl.']],
    [['deer','A deer ran into the woods.','an animal with hooves','Which spelling names something that can run?'],
     ['dear','This book is dear to me.','loved or special','Imagine a book you do not want to lose.']]
  ]);
  meaningSet('actions','Something we do','Other meaning',[
    [['see','We can see the moon.','look at something with our eyes','Think about what your eyes do.'],
     ['sea','The ship is out at sea.','a large body of salt water','Where does a ship sail?']],
    [['hear','I can hear the bell.','notice a sound','What do your ears do?'],
     ['here','Please sit here by me.','in this place','The speaker points to a place.']],
    [['meet','We will meet at the park.','come together','What can friends do at the park?'],
     ['meat','The dog eats meat.','food from an animal','Which spelling names food?']],
    [['wait','Please wait for the bus.','stay until something happens','What do you do before the bus gets there?'],
     ['weight','We check the weight of the box.','how heavy something is','What does a scale tell you?']],
    [['write','I write a note.','put words on paper','What can you do with a pencil?'],
     ['right','Turn right at the tree.','the direction opposite left','Which way should you turn?']]
  ]);

  function makeMeaningTrial(w, scene, rng, pictures, audioClips) {
    var pair = MEANING_PAIRS[w];
    var context = TRAIL_LINES[w].replace(new RegExp('\\b' + w + '\\b','i'),'_____');
    return { activity:'decoding', scene:scene, word:w, target:w, choices:shuffle([w,pair.mate],rng),
      prompt:'Which spelling fits the sentence?', contextLine:context, meaningPair:pair.mate, hint:pair.hint,
      audioUri:audioClips[w] || '', pictureAfter:pictures[w] || '', charm:'tile' };
  }

  function studyGroup(id, w) {
    if (id === 'past' || id === 'addingIng' || id === 'verbPairs') {
      // Only the reviewed families qualify. The standalone word close is
      // recorded as an adjective, so use closed only for the ending sort.
      var key = '';
      if (id === 'past' && w === 'closed') key = 'd';
      else {
        if (!/(?:ed|ing)$/.test(w)) return;
        var form = verbChange(w);
        if (!form || (id === 'past' && form.suffix !== 'ed') || (id === 'addingIng' && form.suffix !== 'ing')) return;
        key = id === 'addingIng' ? form.action : form.ending;
      }
      return PHONICS_STUDIES[id].groups.find(function (g) { return g[0] === key; });
    }
    return PHONICS_STUDIES[id].groups.find(function (g) { return (' ' + g[2] + ' ').indexOf(' ' + w + ' ') >= 0; });
  }
  function studyId(words) {
    if (!words || words.length < 2) return '';
    return Object.keys(PHONICS_STUDIES).find(function (id) {
      // Keep these four-pair sorts specific to the complete lesson.
      var lesson=PHONICS_STUDIES[id];
      if ((lesson.book || lesson.rhyme) && words.length!==8) return false;
      if (['numbers','actions','nature'].indexOf(id) >= 0 && !words.some(function (w) {
        return MEANING_PAIRS[w] && words.indexOf(MEANING_PAIRS[w].mate) >= 0;
      })) return false;
      return words.every(function (w) { return !!studyGroup(id, w); });
    }) || '';
  }
  function wordStudyNote(id, word) {
    var group = id && studyGroup(id, word);
    if (!group) return null;
    var type = group[0];
    if (MEANING_PAIRS[word] && MEANING_PAIRS[word].set === id) {
      var item = MEANING_PAIRS[word];
      return { label:soundLabels(word)[0], text:'In this sentence, “' + word + '” means “' + item.sense + '.” The word “' + item.mate +
        '” sounds the same and means “' + MEANING_PAIRS[item.mate].sense + '.” Try a sentence with each word.' };
    }
    if (PHONICS_STUDIES[id].rhyme) {
      var mate=group[2].split(' ').find(function (other) { return other!==word; });
      var left=rhymeShape(word), right=rhymeShape(mate);
      return {label:left.vowel, text:'Say “'+word+'” and “'+mate+'”. '+(left.ending===right.ending ?
        'Hear “'+left.ending+'” at the end of both words. What changed at the start?' :
        'Here “'+left.ending+'” and “'+right.ending+'” sound alike. Trace the two spellings as you read.')};
    }
    if (PHONICS_STUDIES[id].book) {
      var book = SOUND_STORIES[PHONICS_STUDIES[id].book];
      var pair = book.pages.concat(book.endings).map(function (p) { return storyChallenge(p.pair); })
        .find(function (p) { return p.from===word || p.to===word; });
      if (pair.operation) return {label:soundLabels(word)[word===pair.longer?pair.index:0],
        text:group[1]+'. Say '+pair.from+', then '+pair.to+'. '+describeMove(pair)};
      var label = id==='chickBook' ? soundLabels(word)[type==='last'?2:0] : type;
      return {label:label, text:group[1]+'. Read '+pair.from+', then '+pair.to+'. Listen for a change in the '+pair.position+' sound.'};
    }
    if (id === 'beats') {
      var parts = getWordSyllables(word);
      return { text:'I hear ' + parts.length + ' beats in ' + word + '. Tap ' + parts.join(' · ') + '. Say the word again without pauses.' };
    }
    if (id === 'addingIng' || (id === 'verbPairs' && type === 'ing')) {
      var change = verbChange(word);
      if (word === 'hopping') return { label: 'o', form: change, text: 'Keep the short o in hop. Double the p before -ing. Both letters spell just one p sound.' };
      if (word === 'hoping') return { label: 'oa', form: change, text: 'Keep the long o in hope. Drop the silent e before -ing. The vowel still sounds like the o in go.' };
      return { label: 'ng', form: change, text: change.tip + ' The ng spells one sound.' };
    }
    if (id === 'past' || id === 'verbPairs') {
      var past = verbChange(word);
      var sound = type === 'id' ? 'adds a syllable. Listen for a quick vowel before the final d, as in ended' :
        'sounds like the ' + type + ' in ' + (type === 't' ? 'top' : 'dog') + '. There is no extra syllable';
      return { label: type === 'id' ? 'i' : type, form: past, text:
        'In ' + word + ' the ending -ed ' + sound + '. Use the word to tell about yesterday.' };
    }
    if (id === 'plural') {
      var end = type === 'iz' ? 'adds a syllable after the last sound of the base word' : (type === 's' ? 'ends with a quiet s as in socks' : 'ends with a buzzing z as in stars');
      return { label: type === 's' ? 's' : 'z', text: 'The ending shows more than one. The word “' + word + '” ' + end + '. Make up a sentence with two of them.' };
    }
    if (id === 'compound') {
      var rest = word.slice(type.length);
      return { label: soundLabels(word)[0], text: type + ' + ' + rest + ' → ' + word + '. Point to each word inside it. How does each part help you picture ' + word + '?' };
    }
    if (id === 'twoSounds') {
      return type === 'kw' ? { label: 'k', text: 'The two letters qu spell two sounds. Say the k in kite, then the w in web. Slide them together.' } :
        { label: 's', text: 'At the end of ' + word + ', x spells two sounds. Say the k in kite and then the s in sun.' };
    }
    var part = { softC: 'c', softG: 'g', twoOw: 'ow', threeEa: 'ea' }[id];
    var example = { k: 'kite', s: 'sun', g: 'gum', j: 'jam', oa: 'boat', ow: 'cow', ee: 'tree', e: 'egg', ay: 'cake' }[type];
    var tip = { softC: 'Look at the letter after c. Before e, i or y, c often spells the s sound.',
      softG: 'Check by reading aloud. Some words like gift keep the g sound before i.',
      twoOw: 'Compare snow and cow. Their endings look the same and sound different.',
      threeEa: 'Compare team, head and great. Try each vowel and check the meaning.' }[id];
    return { label: type, text: 'In ' + word + ', ' + part + ' spells the sound of ' + soundExampleLabel(type, example) + '. ' + tip };
  }
  function soundExampleLabel(type, example) {
    var tile = soundTiles(example).find(function (t) { return t.sounds.indexOf(type) >= 0; });
    return (tile ? tile.text : type) + ' in ' + example;
  }

  function studyNote(word, words) {
    var tiles = soundTiles(word);
    var specific = wordStudyNote(studyId(words), word);
    if (specific) return specific;
    if (!tiles.length) return { text: 'Check the letters in order. Say the whole word with a partner.' };
    var scoops = getWordSyllables(word);
    if (scoops && scoops.length > 1 && words.every(function (w) { return (getWordSyllables(w) || []).length > 1; })) {
      return { label: tiles[0].sounds[0], text: 'Tap each part once. Read ' + scoops.join(' · ') + ', then put the parts together without a pause.' };
    }
    var end = tiles[tiles.length - 1], quiet = end.text === 'e' && !end.sounds.length;
    var vowel = tiles.slice().reverse().find(function (t) {
      var longSound = { a: 'ay', e: 'ee', i: 'ie', o: 'oa', u: 'oo' }[t.text];
      return longSound && t.sounds[0] === longSound;
    });
    if (quiet && vowel && !tiles.some(function (t) { return t.text === 'wr'; })) return { label: vowel.sounds[0], text: 'The final e is silent. The ' + vowel.text + ' says its long sound.' };
    if (/^[^aeiou][aeiou][^aeiou]$/.test(word) && tiles.length === 3 && tiles[1].sounds[0] === word[1] &&
        tiles.every(function (t) { return t.sounds.length === 1; })) {
      var pair = words.indexOf(word + 'e') >= 0 && soundTiles(word + 'e');
      if (pair && pair.length === 4 && !pair[3].sounds.length && pair[1].sounds[0] !== word[1]) {
        return { label: word[1], text: 'Say ' + word + ', then ' + word + 'e. Listen for how the sound of ' + word[1] + ' changes when you add silent e.' };
      }
      return { label: word[1], text: 'Listen for the short ' + word[1] + ' in the middle. Blend the three sounds to read ' + word + '.' };
    }
    if (/^(?:bl|cl|fl|gl|pl|sl|br|cr|dr|fr|gr|pr|tr|sk|sm|sn|sp|st|sw)/.test(word) &&
        tiles.every(function (t) { return t.text.length === 1; }) && words.every(function (w) { return /^[bcdfghjklmnpqrstvwxyz]{2}/.test(w); })) {
      return { label: tiles[0].sounds[0], text: 'You can hear both sounds in ' + word.slice(0, 2) + '. Slide from ' + word[0] + ' to ' + word[1] + ', then finish the word.' };
    }
    var focus = tiles.find(function (t) { return /^(kn|wr|mb)$/.test(t.text); }) ||
      tiles.find(function (t) { return /^(dge|tch|oo|th|sh|ch|igh|ng|ck|qu|x)$/.test(t.text); }) ||
      tiles.find(function (t) { return t.text.length > 1; }) ||
      tiles.find(function (t) { return /^[aeiou]$/.test(t.text); }) || tiles[0];
    var label = focus.sounds[0], example = SOUND_GUIDES[label] && SOUND_GUIDES[label].key;
    var note;
    if (/^(kn|wr|mb)$/.test(focus.text)) note = 'In ' + focus.text + ', the ' + (focus.text === 'mb' ? 'b' : focus.text[0]) + ' is silent.';
    else if (focus.text === 'th') note = label === 'dh' ? 'The th is voiced. Feel the buzz as you say it.' : 'Say th with a quiet stream of air and no buzz.';
    else if (focus.text === 'oo' && (label === 'oo' || label === 'oo_short')) {
      var twin = label === 'oo' ? (word === 'moon' ? 'food' : 'moon') : (word === 'book' ? 'foot' : 'book');
      note = 'The oo in ' + word + ' sounds like the oo in ' + twin + '. Compare it with ' + (label === 'oo' ? 'book' : 'moon') + '.';
    }
    else if (focus.text === 'ow') note = label === 'ow' ? 'Listen for the ow sound in cow and town. Compare it with snow.' : 'The ow spells a long o, as in snow. Compare it with cow.';
    else if (focus.text === 'ea' && /^(ee|e|ay)$/.test(label)) {
      var mates = { ee: ['team', 'leaf'], e: ['bread', 'head'], ay: ['great', 'break'] }[label];
      note = 'Listen to the vowel in ' + word + '. The ea has the same sound as in ' + (word === mates[0] ? mates[1] : mates[0]) + '.';
    }
    else if (focus.text === 'sh') note = 'The letters sh make one sound. Keep the air moving as you say it. Then compare it with ch in chip.';
    else if (focus.text === 'ch' && label === 'ch') note = 'The letters ch make one quick sound. Say chip and ship. What changes at the start?';
    else if (focus.text === 'tch' || focus.text === 'dge') note = 'All three letters in ' + focus.text + ' spell one sound. Listen for it at the start of ' + (focus.text === 'tch' ? 'chip' : 'jam') + '.';
    else if (/^(ar|er|ir|or|ur)$/.test(focus.text)) note = 'Read ' + focus.text + ' together. Notice how the r changes the sound of the vowel. Now blend the word.';
    else if (focus.sounds.length === 2) note = 'The spelling ' + focus.text + ' carries two sounds. Listen for both.';
    else if (focus.text.length > 1) note = 'The letters ' + focus.text + ' work together for one sound.' + (example && word !== example ? ' Listen for that same sound in ' + example + '.' : '');
    else if (label === 'schwa') note = 'The ' + focus.text + ' is unstressed. Listen for a quick, quiet vowel.';
    else if (example) note = 'Listen to the sound of ' + focus.text + ' in this word.' + (example !== word ? ' Find that sound in ' + example + ' too.' : ' Blend the whole word.');
    else note = 'Say each sound, then read the whole word.';
    return { label: label, text: note };
  }

  function phonicsHint(word, clue) {
    if (clue.clueWord) {
      var cw = String(clue.clueWord || '').toLowerCase();
      var lower = String(word || '').toLowerCase();
      if (cw + 'e' === lower) {
        return 'Add a silent e to the end of "' + cw + '". Listen for the middle vowel to change from short to long.';
      }
      if (lower + 'e' === cw) {
        return 'Take off the silent e at the end of "' + cw + '". Listen for the middle vowel to change from long to short.';
      }
      var diff = graphemeDiffInfo(cw, lower);
      if (diff.index >= 0) {
        var place = diff.index === 0 ? 'first' : (diff.index === splitWordGraphemes(lower).length - 1 ? 'last' : 'middle');
        return 'Change just the ' + place + ' part. Keep the other parts in place, then blend again.';
      }
    }
    var count = soundLabels(word).length;
    return count ? 'Tap once for each of the ' + count + ' sounds. Slide them together and check the whole word.' :
      'Compare the letters from left to right. Check the last letter before choosing.';
  }

  function makeMathDistractors(fact, rng) {
    var ans = fact.answer, out = [], seen = Object.create(null); seen[String(ans)] = true;
    shuffle([1, -1, 2, -2, 3, 10, -10], rng).forEach(function (d) { var cand = ans + d; if ((ans < 0 || cand >= 0) && !seen[String(cand)] && out.length < 3) { seen[String(cand)] = true; out.push(String(cand)); } });
    var bump = 1;
    while (out.length < 3) { var alt = ans + bump++; if (!seen[String(alt)]) { seen[String(alt)] = true; out.push(String(alt)); } }
    return out;
  }

  function categoryForWord(word) {
    var w = String(word || '').toLowerCase();
    for (var i = 0; i < CHARM_CATEGORIES.length; i++) if (CHARM_CATEGORIES[i].words.indexOf(w) >= 0) return CHARM_CATEGORIES[i].id;
    return 'tile';
  }

  function detectPhonicsSortBins(words) {
    // Offer named bins for the patterns in this lesson. If a word could go
    // into two, narrow the rule so there is only one defensible choice.
    function pair(id, left, right, test) {
      if (!words.some(test) || words.every(test)) return null;
      return [{ id: id + '-1', label: left, test: test }, { id: id + '-2', label: right, test: function (w) { return !test(w); } }];
    }
    function families(id, specs) {
      var bins = specs.map(function (spec) {
        var test = typeof spec[2] === 'function' ? spec[2] : function (w) { return spec[2].test(w); };
        return { id: id + '-' + spec[0], label: spec[1], test: test };
      }).filter(function (bin) { return words.some(bin.test); });
      if (bins.length < 2) return null;
      if (words.some(function (w) { return bins.filter(function (bin) { return bin.test(w); }).length > 1; })) {
        for (var i = 0; i < bins.length; i++) {
          var rule = pair(bins[i].id, bins[i].label, 'Does not match that rule', bins[i].test);
          if (rule) return rule;
        }
        return null;
      }
      var named = bins.slice(0, 4);
      var other = function (w) { return !named.some(function (bin) { return bin.test(w); }); };
      if (!words.some(other)) return named;
      named = bins.slice(0, 3);
      return named.concat({ id: id + '-other', label: 'Another pattern', test: other });
    }
    function team(re, label) {
      return function (w) {
        return soundTiles(w).some(function (t) { return re.test(t.text) && (!label || t.sounds[0] === label); });
      };
    }
    var focus = studyId(words);
    if (focus) {
      var studyBins = families(focus, PHONICS_STUDIES[focus].groups.map(function (group) {
        return [group[0], group[1], function (w) { return studyGroup(focus, w) === group; }];
      }));
      if (studyBins) return studyBins;
    }
    var rule;
    if (words.every(function (w) { return team(/^oo$/, 'oo')(w) || team(/^oo$/, 'oo_short')(w); })) {
      rule = pair('oo', 'oo as in moon', 'oo as in book', team(/^oo$/, 'oo'));
    } else if (words.every(function (w) { return team(/^th$/, 'th')(w) || team(/^th$/, 'dh')(w); })) {
      rule = pair('th', 'Voiced th as in this', 'Quiet th as in thin', team(/^th$/, 'dh'));
    } else if (words.every(function (w) { return /(?:tch|dge)$/.test(w); })) {
      rule = pair('ending', 'Ends in tch', 'Ends in dge', function (w) { return /tch$/.test(w); });
    } else if (words.every(function (w) { return /^(?:kn|wr)|mb$/.test(w); })) {
      rule = pair('quiet', 'Silent letter at the start', 'Silent letter at the end', function (w) { return /^(kn|wr)/.test(w); });
    }
    if (rule) return rule;
    var silentE = function (w) { return /e$/.test(w) && soundTiles(w).some(function (t) { return t.text === 'e' && !t.sounds.length; }); };
    var vowel = function (w) { var m = /[aeiou]/.exec(w); return m ? m[0] : ''; };
    var first = words[0].charAt(0);
    return families('dg', ['sh','ch','th','wh'].map(function (d) {
      return [d, 'Has "' + d + '"', function (w) { return w.indexOf(d) >= 0; }];
    })) || families('vt', [
      ['a', 'Long a (ai / ay)', team(/^(ai|ay)$/, 'ay')],
      ['e', 'Long e (ee / ea)', team(/^(ee|ea)$/, 'ee')],
      ['o', 'Long o (oa / ow)', team(/^(oa|ow)$/, 'oa')],
      ['oo', 'Vowel team (oo)', team(/^oo$/)]
    ]) || families('rc', [
      ['ar', 'R-vowel (ar)', /ar/], ['or', 'R-vowel (or)', /or/], ['er', 'R-vowel (er / ir / ur)', /(?:er|ir|ur)/]
    ]) || families('dp', [
      ['oi', 'Has oi or oy', /(?:oi|oy)/], ['ou', 'Has ou or ow', /(?:ou|ow)/]
    ]) || (words.every(function (w) { return !/e$/.test(w) || silentE(w); }) &&
      pair('vce', 'Silent-e word', 'No silent e', silentE)) ||
    families('bl', [
      ['l', 'Starts with l-blend', /^(?:bl|cl|fl|gl|pl|sl)/],
      ['r', 'Starts with r-blend', /^(?:br|cr|dr|fr|gr|pr|tr)/],
      ['s', 'Starts with s-blend', /^(?:sc|sk|sm|sn|sp|st|sw)/]
    ]) || pair('rc', 'Has ar / er / ir / or / ur', 'No r-vowel', function (w) { return /(?:ar|er|ir|or|ur)/.test(w); }) ||
    families('vw', ['a','e','i','o','u'].map(function (key) {
      return [key, 'First vowel is ' + key, function (w) { return vowel(w) === key; }];
    })) || pair('start', 'Starts with ' + first, 'Another first letter', function (w) { return w.charAt(0) === first; }) ||
    pair('end', 'Ends with ' + words[0].slice(-1), 'Another last letter', function (w) { return w.slice(-1) === words[0].slice(-1); }) ||
    [{ id: 'len-short', label: '4 letters or fewer', test: function (w) { return w.length <= 4; } }, { id: 'len-long', label: '5 letters or more', test: function (w) { return w.length >= 5; } }];
  }

  // The second lantern asks for transfer. In a list of past-tense words,
  // repeatedly filling the gap with "ed" would never require listening.
  var LISTEN_MATCHES = {
    trainBook: { ask:'Which word has the same number of sounds?', three:'fish', four:'step' },
    bayBook: { ask:'Which word has the same number of sounds?', three:'duck', four:'flag' },
    campBook: { ask:'Which word has the same number of sounds after its vowel?', single:'ship', blend:'hand' },
    paradeBook: { ask:'Which word fits the same group? Listen for one, a hiss or a buzz.', one:'cap', s:'hats', z:'pigs' },
    sameRime: { ask:'Which word rhymes with this one?', ip:'flip', op:'hop', in:'fin', at:'mat' },
    mixedRime: { ask:'Which word rhymes? Listen from the vowel to the end.', ite:'white', ate:'great', ee:'key', oo:'crew' },
    pupBook: { ask:'Which word has the same middle vowel sound?', a:'bag', u:'sun', e:'bed' },
    kiteBook: { ask:'Which word ends with the same sound?', t:'sit', p:'top', g:'dog', n:'sun' },
    chickBook: { ask:'Match the place where you hear the first sound of ship. Some words do not have that sound.', first:'shop', last:'wish', other:'chin' },
    stageBook: { ask:'Which word has the same vowel sound?', ie:'kite', ee:'feet', oa:'rope' },
    verbPairs: { ask: 'Which word has the same ending sound? Listen for an extra beat.', t: 'looked', d: 'filled', id: 'added', ing: 'writing' },
    past: { ask: 'Which past tense word sounds the same at the end? Check for an extra beat.', t: 'looked', d: 'filled', id: 'added' },
    plural: { ask: 'Which plural sounds the same at the end? Check for an extra beat.', s: 'hats', z: 'bags', iz: 'buses' },
    softC: { ask: 'Which word starts with the sound the letter c makes here?', k: 'key', s: 'sock' },
    softG: { ask: 'Which word starts with the sound the letter g makes here?', g: 'gift', j: 'jet' },
    twoOw: { ask: 'Which word has the same vowel sound?', oa: 'rope', ow: 'round' },
    threeEa: { ask: 'Which word has the same vowel sound?', ee: 'green', e: 'red', ay: 'day' },
    twoSounds: { ask: 'Which word uses the same pair of sounds?', kw: 'quit', ks: 'wax' }
  };
  function makeSoundMatch(word, words, rng) {
    var id = studyId(words), set = LISTEN_MATCHES[id];
    if (!set) return null;
    var examples = PHONICS_STUDIES[id].groups.map(function (g) { return set[g[0]]; });
    if (examples.indexOf(word) >= 0 || !examples.every(function (w) { return soundTiles(w).length; })) return null;
    return { activity: 'sound_sort', scene: 'lantern', word: word, target: set[studyGroup(id, word)[0]], listenMatch: id,
      choices: shuffle(examples, rng), prompt: set.ask, hint: PHONICS_STUDIES[id].goal, charm: categoryForWord(word) };
  }

  // A blank before -ing can give away the spelling change. Ask for the
  // transformation with the base visible, then reveal the completed word.
  function spellingHint(form) {
    var last = form.base.slice(-1);
    if (form.action === 'ie') return 'Look at the last two letters of tie. Which single letter can spell the long i sound?';
    if (form.action === 'double') return 'Say the last beat of “' + form.base + '”. Is the vowel short? Count the consonant letters after it.';
    if (form.action === 'drop-e' || form.action === 'add-d') return 'Point to the last letter of “' + form.base + '”. Do you need that e before -' + form.suffix + '?';
    if (last === 'y') return form.suffix === 'ing' ? 'Look at the final y. Can it stay before -ing?' :
      'Look just before the y. Is there a vowel letter or a consonant?';
    if (last === 'e') return 'Look at the vowel at the end of “' + form.base + '”. Which letters spell it?';
    return 'Find the vowel in the last beat. Look at the letters that follow it before you add -' + form.suffix + '.';
  }
  function makeVerbTrial(word, study, rng) {
    if (study !== 'addingIng' && study !== 'verbPairs') return null;
    var form = verbChange(word);
    if (!form) return null;
    return {
      activity: 'orthography', scene: 'lantern', word: word, target: form.change,
      choices: shuffle([form.change, form.other], rng), baseVerb: form.base, suffix: form.suffix,
      prompt: 'How do you change “' + form.base + '” to add -' + form.suffix + '?',
      hint: spellingHint(form), charm: categoryForWord(word)
    };
  }

  function buildMissingGraphemePrompt(lower, masked, hasAudio, stop3Id) {
    var isLight = stop3Id === 'lighthouse';
    if (hasAudio) {
      return isLight
        ? ('Listen and choose the missing letters to shine the beacon (' + masked + ').')
        : ('Listen and choose the missing letters to light the lantern (' + masked + ').');
    }
    if (WORD_CLUES[lower]) {
      return (isLight ? 'Shine the beacon: ' : 'Light the lantern: ') + WORD_CLUES[lower] + ' (' + masked + ').';
    }
    if (TRAIL_LINES[lower]) {
      return (isLight ? 'Complete the beacon sign. ' : 'Complete the sign. ') + TRAIL_LINES[lower].replace(new RegExp('\\b' + lower + '\\b', 'i'), masked);
    }
    if (soundTiles(lower).length) {
      return isLight
        ? ('Listen to the word. Which letters complete ' + masked + ' to shine the beacon?')
        : ('Listen to the word. Which letters complete ' + masked + '?');
    }
    return 'Listen to the letter names. Which letter completes ' + masked + '?';
  }

  function makeMissingGraphemeTrial(word, rng, pool, hasAudio, stop3Id) {
    var lower = String(word || '').toLowerCase();
    var parts = splitWordGraphemes(lower), idx = parts.length >= 3 ? 1 : (parts.length - 1);
    for (var i = 0; i < parts.length; i++) if (/^(?:sh|ch|th|wh|ck|ph|ee|ea|oa|ai|ay|oo|oi|oy|ou|ow|aw|au|ew|ue|igh|eigh|ar|er|ir|or|ur|[aeiou])$/.test(parts[i])) { idx = i; break; }
    var focus = parts.findIndex(function (g) { return /^(tch|dge|kn|wr|mb|igh|eigh)$/.test(g); });
    if (focus < 0) focus = parts.findIndex(function (g) { return /^(oo|th|aw|au|ew|ue|ce|ge)$/.test(g); });
    var lesson = studyId(pool);
    var marker = { softC: /^ce?$/, softG: /^ge?$/, twoOw: /^ow$/, threeEa: /^ea$/, twoSounds: /^(qu|x)$/ }[lesson];
    if (marker) focus = parts.findIndex(function (g) { return marker.test(g); });
    if (focus >= 0) idx = focus;
    if (!/^[a-z]+$/.test(parts[idx])) idx = parts.findIndex(function (part) { return /^[a-z]+$/.test(part); });
    var target = parts[idx], masked = parts.map(function (p, i) { return i === idx ? '___' : p; }).join('');
    if (lesson === 'past' || lesson === 'plural' || lesson === 'compound') {
      if (lesson === 'past') target = lower === 'closed' || verbChange(lower).action === 'add-d' ? 'd' : 'ed';
      if (lesson === 'plural') target = /(?:xes|shes|ches|sses|buses)$/.test(lower) ? 'es' : 's';
      if (lesson === 'compound') target = lower.slice(studyGroup(lesson, lower)[0].length);
      masked = lower.slice(0, -target.length) + '___';
    }
    var altPool = /^(?:ar|er|ir|or|ur)$/.test(target)
      ? ['ar', 'er', 'ir', 'or', 'ur']
      : (/^(?:oi|oy|ou|ow)$/.test(target)
        ? ['oi', 'oy', 'ou', 'ow', 'au', 'aw']
        : (/^(?:ee|ea|oa|ai|ay|oo)$/.test(target)
          ? ['ee', 'ea', 'oa', 'ai', 'ay', 'oo']
          : ((target.length === 1 && !/[aeiou]/.test(target)) ? ['m', 's', 't', 'p', 'b', 'd', 'n', 'r', 'l'] : ['sh', 'ch', 'th', 'ck', 'a', 'e', 'i', 'o', 'u'])));
    if (/^(?:tch|dge)$/.test(target)) altPool = ['tch', 'dge', 'ch', 'ge', 'ck', 'sh'];
    else if (/^(?:wr|kn)$/.test(target)) altPool = ['wr', 'kn', 'gn', 'rh', 'w', 'n'];
    else if (target === 'mb') altPool = ['mb', 'mp', 'mm', 'nd', 'mn'];
    else if (target === 'ce') altPool = ['ce', 'se', 'ss', 'ze', 'ke', 'te'];
    else if (target === 'ge') altPool = ['ge', 'dge', 'je', 'ze', 've', 'ke'];
    else if (target === 'igh' || target === 'eigh') altPool = ['igh', 'ie', 'ye', 'eigh', 'ai', 'ay', 'oa'];
    else if (target === 'ew' || target === 'ue') altPool = ['ew', 'ue', 'oo', 'ui', 'ou', 'ow'];
    else if (target === 'aw' || target === 'au') altPool = ['aw', 'au', 'al', 'ow', 'ou', 'oa'];
    else if (target === 'ng') altPool = ['ng', 'nk', 'nd', 'nt', 'mp'];
    else if (target === 'ph') altPool = ['ph', 'f', 'gh', 'sh', 'wh'];
    else if (/^(?:sh|ch|th|wh|ck)$/.test(target)) altPool = ['sh', 'ch', 'th', 'wh', 'ck'];
    else if (/^[aeiou]$/.test(target)) altPool = ['a', 'e', 'i', 'o', 'u'];
    if (lesson === 'past' || lesson === 'plural') altPool = ['ed', 'd', 's', 'es', 'ing', 'er', 'en', 'ly', 'est'];
    else if (lesson === 'compound') altPool = pool.map(function (w) { return w.slice(studyGroup(lesson, w)[0].length); }).concat(['ball', 'light', 'bow', 'drop']);
    else if (lesson === 'twoSounds') altPool = ['qu', 'x', 'ck', 'ch', 'ks', 'kw'];
    else if (lesson === 'threeEa' || lesson === 'twoOw') altPool = ['ea', 'ow', 'oe', 'ee', 'ou', 'oa', 'au'];
    var realWords = buildRealWordLookup(pool);
    var shuffledAlts = shuffle(altPool, rng);
    var choices = [target];
    // Prefer distractors that do not form another valid English word when inserted.
    shuffledAlts.forEach(function (g) {
      if (choices.length >= 4 || choices.indexOf(g) >= 0 || g === target) return;
      var filled = masked.replace('___', g);
      if (realWords[filled]) return;
      choices.push(g);
    });
    if (choices.length < 4) {
      shuffledAlts.forEach(function (g) {
        if (choices.length < 4 && choices.indexOf(g) < 0 && g !== target) choices.push(g);
      });
    }
    var prompt = buildMissingGraphemePrompt(lower, masked, hasAudio, stop3Id);
    return { activity: 'missing_letter', scene: stop3Id === 'lighthouse' ? 'lighthouse' : 'lantern', word: lower, masked: masked, target: target, choices: shuffle(choices, rng), prompt: prompt, hint: soundTiles(lower).length ? 'Say the clue word slowly. Listen for the part missing from ' + masked + '.' : 'Track each letter from left to right. Stop at the gap in ' + masked + '.', charm: categoryForWord(lower) };
  }

  function countPlacedInRoom(placed, room) { return Object.keys(placed || {}).filter(function (z) { return ZONE_BY_ID[z] && ZONE_BY_ID[z].room === room && placed[z] && ITEM_BY_ID[placed[z].itemId]; }).length; }
  function countAllPlaced(placed) { return countPlacedInRoom(placed, 'cottage') + countPlacedInRoom(placed, 'porch') + countPlacedInRoom(placed, 'observatory'); }
  function getCottageChapter(cottageState) {
    var total = cottageState ? countAllPlaced(cottageState.placed) : 0;
    var visited = cottageState ? countVisitedStops(cottageState) : 0;
    var active = COTTAGE_CHAPTERS[0];
    for (var i = 0; i < COTTAGE_CHAPTERS.length; i++) {
      var ch = COTTAGE_CHAPTERS[i];
      var meetsPieces = total >= ch.min;
      var meetsLandmarks = typeof ch.minLandmarks === 'number' && ch.minLandmarks > 0 && visited >= ch.minLandmarks;
      if (meetsPieces || meetsLandmarks) active = ch;
    }
    return { num: active.num, title: active.title, note: active.note, totalPlaced: total, visitedLandmarks: visited };
  }
  function isPorchUnlocked(cottage) {
    if (!cottage) return false;
    if (cottage.unlockedRooms && cottage.unlockedRooms.porch) return true;
    var unlocked = Array.isArray(cottage.unlockedIds) ? cottage.unlockedIds : [];
    var indoorUnlocked = unlocked.filter(function (id) { return ITEM_BY_ID[id] && ITEM_BY_ID[id].room === 'cottage'; }).length;
    return countPlacedInRoom(cottage.placed, 'cottage') >= 3 || indoorUnlocked >= 3 || unlocked.some(function (id) { return ITEM_BY_ID[id] && ITEM_BY_ID[id].room === 'porch'; });
  }
  function isObservatoryUnlocked(cottage) {
    if (!cottage) return false;
    if (cottage.unlockedRooms && cottage.unlockedRooms.observatory) return true;
    var unlocked = Array.isArray(cottage.unlockedIds) ? cottage.unlockedIds : [];
    return countAllPlaced(cottage.placed) >= 6 || unlocked.length >= 6 || unlocked.some(function (id) { return ITEM_BY_ID[id] && ITEM_BY_ID[id].room === 'observatory'; });
  }

  // Deal each item once before repeats. Keep the familiar 4/4/2 pace for
  // short lessons, and make room for every supplied item on longer trails.
  function lessonStops(items, rng) {
    var seen = new Set();
    var size = Math.max(4, Math.ceil(items.length / 3));
    return [size, size, Math.max(2, items.length - 2 * size)].map(function (count) {
      var deck = shuffle(items, rng);
      var picked = deck.filter(function (item) { return !seen.has(item); })
        .concat(deck.filter(function (item) { return seen.has(item); })).slice(0, count);
      picked.forEach(function (item) { seen.add(item); });
      return picked;
    });
  }
  // Keep each word's first encounter ahead of its review. When the dock
  // needs a second rule, swap in a contrasting item from another stop.
  function balanceDock(stops, groupOf) {
    var dock = stops[1], counts = Object.create(null);
    dock.forEach(function (item) {
      var k = groupOf(item);
      counts[k] = (counts[k] || 0) + 1;
    });
    [stops[0], stops[2]].forEach(function (other) {
      for (var i = other.length - 1; i >= 0; i--) {
        var next = other[i], key = groupOf(next);
        if (counts[key] || (other === stops[2] && stops[0].indexOf(next) >= 0)) continue;
        var swap = -1;
        for (var j = dock.length - 1; j >= 0; j--) {
          if (other.indexOf(dock[j]) >= 0 || counts[groupOf(dock[j])] <= 1) continue;
          if (other === stops[2] && stops[0].indexOf(dock[j]) >= 0) continue;
          if (swap < 0 || counts[groupOf(dock[j])] > counts[groupOf(dock[swap])]) swap = j;
        }
        if (swap < 0) continue;
        counts[groupOf(dock[swap])] -= 1;
        counts[key] = 1;
        other[i] = dock[swap];
        dock[swap] = next;
      }
    });
  }

  function vocabSortRules(entries) {
    var hasPrefix = function (e) { return !!(e.parts && /-$/.test(e.parts[0])); };
    var action = function (e) { return /^to\s/i.test(e.def); };
    if (entries.every(function (e) { return !!e.parts; }) && entries.some(hasPrefix) && !entries.every(hasPrefix)) {
      return [{ id: 'm-pre', label: 'Begins with a prefix', test: hasPrefix }, { id: 'm-root', label: 'No prefix' }];
    }
    var isPlace = function (e) { return THEME_VOCAB_GROUPS[e.word] === 'place'; };
    var isPersonOrTool = function (e) { return THEME_VOCAB_GROUPS[e.word] === 'person' || THEME_VOCAB_GROUPS[e.word] === 'tool'; };
    if (entries.every(function (e) { return !!THEME_VOCAB_GROUPS[e.word] && !PROTO_BLOCK[e.word]; }) &&
        entries.some(isPlace) && entries.some(isPersonOrTool)) {
      return [{ id: 'v-place', label: 'Place or landform', test: isPlace }, { id: 'v-other', label: 'Person or tool' }];
    }
    if (entries.every(function (e) { return (VOCAB_BY_WORD[e.word] && VOCAB_BY_WORD[e.word].def === e.def) || (!!THEME_VOCAB_GROUPS[e.word] && !PROTO_BLOCK[e.word]); }) &&
        entries.some(action) && !entries.every(action)) {
      return [{ id: 'v-proc', label: 'Action (to do something)', test: action }, { id: 'v-thing', label: 'Name or description' }];
    }
    return null;
  }


  // Brief transfer prompts live with the skill, so a teacher-created list
  // and a new route can use the same teaching sequence. Do this orally,
  // with counters or on paper. No self-reported answers affect the score.
  var TRAIL_TRANSFER = {
    sameRime: [
      'Say ship and chip. Slide your finger under ip. Now say shop. What changed in the middle?',
      'Which word rhymes with “fish”, dish or fit? Can you think of another rhyme?',
      'Fish and dish end in ish. Fit ends in t. Try wish as another rhyme.'
    ],
    mixedRime: [
      'Say kite and night. Listen for long i followed by t. Point to the letters that spell those sounds in each word.',
      'Which word rhymes with “snow”, toe or now? Say the words before you check the letters.',
      'Snow and toe both end in long o. Now looks like snow at the end, but it sounds like cow.'
    ],
    trainBook: [
      'Start with rain. Touch one counter per sound. Add the sound at the start of top, then read train.',
      'Say “pot” and “spot”. Which sound did you add? Put a counter where it goes.',
      'Add the first sound of sun before pot. The three sounds in pot stay in order.'
    ],
    bayBook: [
      'Say crab with four counters. Take away the second counter. Push the others together and read cab.',
      'Say “slip”. What word do you hear if you leave out the second sound?',
      'Slip becomes sip. Keep the first sound and the ending. Remove the sound of l.'
    ],
    campBook: [
      'Say net and nest. Tap after the vowel. Keep the t at the end as you add the sound of s.',
      'Say “pat” and “past”. Does the new sound come before or after the last sound in pat?',
      'The sound of s comes just before t. The short a stays the same.'
    ],
    paradeBook: [
      'Say bell and bells, then boot and boots. Listen to the added sound. Do you hear a hiss or a buzz?',
      'Name two cups and two pins. The endings use the same letter. Do they sound the same?',
      'The s in cups sounds like the start of sun. The s in pins sounds like the start of zip.'
    ],
    pupBook: [
      'Say bug, rug. What changed? Then say cap, cup. This time listen in the middle.',
      'Read “cut” and “cat”. Which sound changes? Make a sentence for each word.',
      'The first and last sounds stay the same. Short u changes to short a.'
    ],
    kiteBook: [
      'Say mat slowly. Replace the last sound with the last sound in top, then blend map.',
      'Read “dig” and “dip”. Point to the sound that changes. What would each word look like?',
      'The last sound changes from g to p. Both words keep the short i.'
    ],
    chickBook: [
      'Compare chip and ship. Slide your finger under both letters at the beginning. Say just one sound.',
      'Read “shed”, “rush” and “chat”. Which one has sh at the end? Where do you hear ch?',
      'Rush ends with sh. Shed begins with sh. Chat begins with ch.'
    ],
    stageBook: [
      'Read seat and sheet. Box the vowel team in each. Both spell the same vowel sound.',
      'Read “beach”, “night” and “coach”. Which one has the middle sound in sheep? What spells that sound?',
      'Beach and sheep have the long e sound. Beach uses ea and sheep uses ee.'
    ],
    dg: [
      'Read a word slowly, then slide a finger under both letters that make one sound. Blend the sounds without a break.',
      'Read “shed” and “chug”. Which two letters work together in each word? How many sounds do you hear?',
      'The sh in shed and ch in chug each spell one sound. Tap three times for each word.'
    ],
    vw: [
      'Cover the middle letter. Uncover it, say the vowel sound and blend all three sounds.',
      'Start with “rug”. Change u to a. Read the new word and tell what changed.',
      'Rag. The first and last sounds stayed the same. The middle changed from the vowel in sun to the vowel in map.'
    ],
    vce: [
      'Cover the final e in a pair. Read the shorter word, uncover e and listen for the change in the vowel.',
      'Read “rod”. Add e to the end. What changes? Try it with “pin” too.',
      'Rod becomes rode and pin becomes pine. The final e is silent. The first vowel in each word now says its letter name.'
    ],
    bl: [
      'Stretch a word slowly. Hold up a finger for each consonant you hear at the start, then slide into the vowel.',
      'Read “spin”. Cover the s and read again. Which sound can you still hear before the vowel?',
      'Spin becomes pin. The p sound remains when you remove the first sound.'
    ],
    vt: [
      'Point to the vowel team. Say its sound before you read the whole word. Use the message of the sentence to check.',
      'Read “mail”, “road” and “green”. Point to each vowel team and say its sound.',
      'Ai spells long a, oa spells long o and ee spells long e. Each pair represents one vowel sound here.'
    ],
    rc: [
      'Find the vowel followed by r. Read that part together, then blend in the sounds on each side.',
      'Read “her”, “shirt” and “fur”. Which letters spell the vowel and r sound in each?',
      'Er, ir and ur are three spellings of the same sound in these examples. Compare their sounds in your own speech.'
    ],
    dp: [
      'Stretch the sliding vowel, then finish the word. Say which two letters spell that sound.',
      'Read “oil”, “joy” and “shout”. Which two words share a vowel sound? Find both spellings.',
      'Oil and joy have the same vowel sound spelled oi and oy. Shout has the vowel sound in cow.'
    ],
    oo: [
      'Read a word aloud, then try it beside moon and book. Have the reader point to the spelling that stays the same.',
      'Read “spoon” and “wood”. Which goes with room? Which goes with good?',
      'Spoon goes with room. Wood goes with good. The same pair of letters spells two vowel sounds.'
    ],
    th: [
      'Say one th word slowly. Listen for a buzz. Compare it with a second word and place it in a group.',
      'Read “these” and “thick”. In which word do you hear a buzz at the start?',
      'These has the buzzing th. Thick has the quiet th. The two words start with the same letters.'
    ],
    quiet: [
      'Read a word and point to each letter in turn. Notice which letter has no sound of its own.',
      'Read “knot”, “wrist” and “comb”. Point to one silent letter in each.',
      'The k in knot, w in wrist and b in comb are silent. The silent letter can come at either end.'
    ],
    ending: [
      'Listen to the last sound. Point to the three letters that work together at the end.',
      'Read “fetch” and “fudge”. Name the letters at the end of each word. Try a word that rhymes with each.',
      'Fetch ends in tch as in sketch. Fudge ends in dge as in judge. Each group spells one sound.'
    ],
    past: [
      'Say the base verb, then say the past form. Compare the last sound and tap the syllables together.',
      'Tell what happened yesterday using wash, clean and paint. Which ending adds a beat?',
      'Washed ends like t, cleaned ends like d and painted has one extra syllable. All three end in the letters ed.'
    ],
    addingIng: [
      'Put hop beside hope. Add -ing to both. Point to the doubled p in hopping and the single p in hoping.',
      'Build the -ing words for clap, smile and read. Which base keeps all its letters without doubling one?',
      'Clap becomes clapping. Smile loses its final e in smiling. Read keeps all its letters in reading.'
    ],
    verbPairs: [
      'Act out one action together. Say what you did, then say what you are doing. Find the letters that stayed the same.',
      'Use smile to finish “Yesterday we ___ for a photo. Now we are ___ again.” Which letters change?',
      'Yesterday we smiled. Now we are smiling. Keep the e and add d for smiled. Drop the final e before adding -ing for smiling.'
    ],
    plural: [
      'Say one and then two of the same thing. Listen to the end. Have the reader tap each beat and notice any extra syllable.',
      'Say two hats, two pens and two buses. Which ending adds a syllable? Which one buzzes?',
      'Hats ends in s. Pens ends in z. Buses adds a syllable ending in z.'
    ],
    softC: [
      'Locate c in a word, then read the word aloud. Decide whether c sounds like k or s in that word.',
      'Read “cup” and “cent”. What comes after c? Say the sound you hear in each word.',
      'The c in cup sounds like k. The c in cent sounds like s. An e after c is a useful clue.'
    ],
    softG: [
      'Try both common sounds of g. Read the full sentence and check which reading makes sense.',
      'Read “gift” and “giraffe”. Does the letter after g tell you for sure what sound to use?',
      'Both start with gi. Gift starts like gum and giraffe starts like jam. Check the word in the sentence.'
    ],
    twoOw: [
      'Try both sounds for ow. Read the whole line with the one that makes sense.',
      'Read “The brown cow moves slowly.” Which ow sound changes in the last word?',
      'Brown and cow share one sound. The ow in slowly sounds like the long o in go.'
    ],
    threeEa: [
      'Find ea. Read the word three ways using the vowels in leaf, bread and great. Check the whole sentence.',
      'Read “A great team had bread.” Say the three vowel sounds that ea spells.',
      'Great has the vowel sound in cake, team has the sound in tree and bread has the sound in bed.'
    ],
    twoSounds: [
      'Say the word slowly. Keep the letters together on one tile and tap once per sound.',
      'Read “wax” and “quit”. Count the sounds, then point to the part that gives you two taps.',
      'Wax has four sounds with k then s for x. Quit has four sounds with k then w for qu.'
    ],
    compound: [
      'Cover one small word and read the other. Switch. Combine the two words and describe the whole thing.',
      'Read “birdhouse” and “houseboat”. What does the second word tell you about each thing?',
      'A birdhouse is a house for birds. A houseboat is a boat people can live on.'
    ],
    compoundMore: [
      'Split each compound word into two smaller words you know, then explain how both parts shape the meaning.',
      'Compare “sunflower” and “flowerpot”. Where does “flower” sit in each word, and how does the meaning shift?',
      'A sunflower is a flower that turns toward the sun. A flowerpot is a pot that holds a flower.'
    ],
    twoSyllableEveryday: [
      'Tap once for every vowel sound you hear in a two-syllable word, then blend both parts smoothly.',
      'Clap “pencil”, “teacher”, and “window”. Where would you draw a line between the two syllables?',
      'Check for one vowel sound per part: pen · cil, teach · er, win · dow.'
    ],
    beats: [
      'Read a word in parts and tap once for each syllable. Slide the parts together. Let the reader try it smoothly.',
      'Say “rabbit” and “banana”. Tap each syllable. Which word takes more taps? Read both smoothly.',
      'Rabbit has two beats. Banana has three. Listen for a vowel sound in every beat.'
    ],
    numbers: [
      'Read the sentence with a blank. Ask if the missing word tells how many. Explain one clue before showing the choices.',
      'Choose ate or eight for each blank. “We counted ___ apples. Then we ___ one.” Which clue helped?',
      'Eight tells how many apples we counted. Ate tells what we did with one of them.'
    ],
    actions: [
      'Read both spellings aloud. Ask which meaning the sentence needs. Point to the other words that helped.',
      'Choose hear or here. “Come ___ so you can ___ the music.” Explain how you know.',
      'Here tells where to come. Hear tells what you can do with the music.'
    ],
    nature: [
      'Say the pair aloud. Ask if the sentence is about a living thing or a different meaning. Find one clue.',
      'Choose flower or flour. “A red ___ grew by the mill. The mill made ___ for bread.” What clues helped?',
      'Flower fits grew. Flour fits made and bread. Both spellings sound alike.'
    ],
    plus: [
      'Sketch the larger amount in a ten-frame. Ask how many more fill the frame and where the rest go.',
      'Show 9 + 5 with a drawing or counters. Make a ten. How many are left to add?',
      'Move 1 of the 5 to join 9. That makes 10, with 4 still to add. The sum is 14.'
    ],
    minus: [
      'Draw the starting amount. Cross out what leaves. Ask what is left and how adding back checks the difference.',
      'There are 15 shells. You give away 6. How many are left? Show how addition checks your answer.',
      '9 shells remain. Joining the 9 and the 6 makes the original 15.'
    ],
    times: [
      'Draw equal rows. Ask the learner to label the number of rows and the number in each, then describe the total.',
      'Draw 5 rows of 3 seeds. Show how turning your drawing gives another multiplication fact.',
      '5 × 3 = 15. A quarter turn gives 3 rows of 5. The number of seeds stays the same.'
    ],
    share: [
      'Draw one tray for each group. Deal out one item at a time, then ask how to check the groups are equal.',
      'Share 18 buttons equally among 3 bags. How many go in each? Use a multiplication fact to check.',
      '6 buttons go in each bag. Three groups of six make eighteen, so all 18 are accounted for.'
    ],
    math: [
      'Explain what the sign means. Draw the starting quantity, show the change or the groups, then write the equation.',
      'How are 4 + 2 and 4 × 2 different? Sketch each and explain the role of 4.',
      'The first joins 4 and 2 to get 6. The second shows 4 groups of 2 for a total of 8.'
    ],
    openline: [
      'Draw an open number line. Start at 15 and hop +5 to 20, then +3 more to 23.',
      'Try 17 + 5 or 23 \u2212 5 on a blank open number line. Label the friendly ten you stop at and both hops.',
      'Check that the two hops add up to the full jump (for example, +3 and +2 make +5) and check the landing number by counting back or adding back.'
    ],
    doubles: [
      'Build 5 + 5 with two equal rows on the ten-frame. Then add 1 more dot to show 5 + 6.',
      'Start from a known double (like 6 + 6 = 12). Solve 6 + 7 and explain how the double helped you.',
      'Listen for doubling the smaller number first, then adding 1 more for the near-double.'
    ],
    times789: [
      'Split 7 \u00d7 8 into two friendly rectangles: 7 \u00d7 4 = 28 and 7 \u00d7 4 = 28, so 28 + 28 = 56.',
      'Choose one \u00d77, \u00d78 or \u00d79 fact. Solve it by splitting the array or using \u00d710 minus one group, then explain your steps.',
      'Listen for two partial products that combine to the full total (or 10 groups minus 1 group for \u00d79) and confirm the rows match the factor.'
    ],
    divisionbig: [
      'Solve 36 \u00f7 4 by asking: 4 times what number makes 36? Check with equal groups.',
      'Pick one larger division fact (dividend 27\u201340). Solve it by sharing or using the matching times fact, then prove your answer.',
      'Check that the divisor times the quotient equals the starting total with nothing left over.'
    ],
    skipcountmult: [
      'Skip-count aloud by 2s, 5s, or 10s as you point to each row in the dot array.',
      'Choose one \u00d72, \u00d75, or \u00d710 fact from this trail. Skip-count to find the total, then draw the matching groups.',
      'Listen for clean skip-counting steps (2, 4, 6...; 5, 10, 15...; 10, 20, 30...) that stop at the exact number of groups.'
    ],
    factfamilies20: [
      'Pair an addition fact with its matching subtraction fact, such as 6 + 7 = 13 and 13 \u2212 6 = 7.',
      'Pick one fact family pair from this trail. Show how the same three numbers build both an addition and a subtraction sentence.',
      'Confirm that the same whole and two parts appear in both the addition and subtraction equations.'
    ],
    multdivinverse: [
      'Connect a dot array for 4 \u00d7 5 = 20 with sharing 20 dots equally into 4 trays (20 \u00f7 4 = 5).',
      'Pick one multiply-and-divide inverse pair from this trail. Explain how knowing the times fact proves the division answer.',
      'Check that the total, number of groups, and dots per group match across both related equations.'
    ],
    blendminimalpairs: [
      'Say pot, then spot; say bed, then bend. Tap each sound so the added blend consonant stays crisp.',
      'Choose one minimal pair (such as sack and snack, or vet and vest). Point to the extra consonant letter and say both words aloud.',
      'Check that both words keep the same short vowel sound while one adds a clear blended consonant.'
    ],
    parts: [
      'Cover the prefix or suffix. Find a familiar part and explain how its meaning helps with the full word.',
      'In “We had to repaint the fence”, what does re- tell you? Give another word that uses it the same way.',
      'Re- means again in repaint. The fence had paint before. Reread and retell use re- the same way.'
    ],
    roots: [
      'Find a meaningful part in a longer word. Make a first guess, then check the whole word in a new sentence.',
      'A biography tells about a life. Add auto- to make autobiography. Whose life is the writer describing?',
      'Auto- means self here. An autobiography tells about the writer’s own life.'
    ],
    science: [
      'Compare a solid and a liquid. Ask the reader to show or sketch what happens when each goes into a different container.',
      'A cube of ice melts in a glass. What are the two states of matter here? What would change if you poured the water into a bowl?',
      'The ice is a solid. The melted water is a liquid. In a bowl the liquid takes a new shape.'
    ],
    observe: [
      'Point to details you can see or hear. Ask which detail helps you predict what might happen next.',
      '“The snowman has a puddle at its feet. By lunch it may be smaller.” Which part is an observation? Which part is a prediction?',
      'We can see the puddle now. A smaller snowman is a prediction. The puddle is a clue that the snow is melting.'
    ],
    thinking: [
      'Name a claim. Point to one detail from a story that supports it. Ask why that detail matters.',
      '“Ari carried a dripping umbrella. Wet footprints led from the door.” Predict the weather outside. What is your evidence?',
      'Rain is a reasonable prediction. The dripping umbrella and wet footprints support it. Another idea needs evidence too.'
    ],
    community: [
      'Sketch a simple map together. Ask which words name places or landforms and which name people or tools.',
      'Describe a place using citizen, coast or canyon, and compass.',
      'Check that coast and canyon describe land or water, compass is a tool, and citizen names a person.'
    ],
    mathvocab: [
      'Draw two small groups of dots. Show how total, equal, and double look in your picture.',
      'Explain the difference between product and difference using 4 × 3 = 12 and 12 − 3 = 9.',
      'Listen for equal groups for product, and how far apart two numbers are for difference.'
    ],
    teamwork: [
      'Pick one character word and share a small classroom moment that shows it in action.',
      'Tell how a generous helper can include a friend while working toward a shared goal.',
      'Check that the example matches the meaning of the word, not just a happy feeling.'
    ],
    vocabulary: [
      'Put a word in a new sentence. Ask which clue suggests its meaning. Try a second word and explain why it fits less well.',
      'Choose a word from this lesson. Describe it without saying it. Can a partner name it and use it in a different sentence?',
      'Check that the meaning stays the same in the new sentence. Ask which words gave it away.'
    ],
    spelling: [
      'Read and spell a word, pointing to each letter in turn. Cover it and say the letters again.',
      'Pick a word, look closely and cover it. Spell it or write it from memory. Then uncover it and check.',
      'Compare the letters from left to right. Try the spelling again if a letter changed, moved or disappeared.'
    ],
    phonics: [
      'Point to each spelling. Say its sound and blend the whole word. Then read the word again smoothly.',
      'Choose a word from this lesson. Think of a different word that starts with the same sound. Say them both slowly.',
      'Check by saying just the first sound in each word. The letters can be different, as in cat and kit.'
    ]
  };

  // The teacher preview and the printable plan use the same prompt and
  // success evidence. Neither the retell nor the later check is a trail mark.
  function adventureTeachingNotes(run) {
    if (!run || !run.visitor || !storyChoice(run.visitor.id)) return [];
    var plan = run.plan || resolveStoryPlan(run.visitor.id, run.episodeInfo && run.episodeInfo.episode, run.adventure);
    var out = [['Story decision', plan.question + ' Ask what might happen before trying the choice.']];
    if (plan.world && !plan.custom) {
      var world = trailWorld(plan.world);
      out.push(['Look for evidence', world.clue.join(' ') + ' Ask which clue matched the choice.']);
    } else if (!plan.world && run.visitor.id === 'mina' && !plan.options.some(function (o) { return o.custom; })) {
      out.push(['Notice the reply', 'Look for the white flag after the gold pennant, or listen and look for two short replies after one long whistle. Ask the learner what the crew would have seen or heard.']);
    } else {
      out.push(['Follow the choice', plan.options.map(function (o) { return o.label + ' → ' + o.effect; }).join(' ')]);
    }
    out.push(['Retell this visit', 'Open the personal page at the ending or on the bookshelf. ' + plan.retell + ' Use pictures, take turns speaking or write a sentence.']);
    var chapter = villageChapter(plan);
    if (chapter) out.push(['Try the other viewpoint', chapter.view + ' ' + chapter.apply[0] + ' ' + chapter.apply[3]]);
    var fresh = run.villageStudy ? VILLAGE_STUDIES[run.villageStudy][run.subject].transfer[1] : run.harborStudy ? 'Ask which starts like “ship” out of “shell” and “chest”. Listen for the starting sound.' :
      run.harborVocab ? 'Find the signal at a choir rehearsal. Who sent it? What should the singers do?' :
      run.skill === 'equivalent-fractions' && run.words.indexOf('1/2') >= 0 ? 'Make half a flag in eighths. Ask why the covered length stayed the same.' :
      'Try the next example for the skill. Notice whether the learner needed a hint.';
    out.push(['Review garden', fresh + ' The next check opens tomorrow. Adjust timing in My progress.']);
    return out;
  }

  function transferFor(run) {
    var items = run.words, task;
    if (!items || !items.length) return null;
    if (run.villageStudy) {
      var sample = VILLAGE_STUDIES[run.villageStudy][run.subject].transfer;
      return { guided:sample[0], prompt:sample[1], explanation:sample[2] };
    }
    if (run.subject === 'math') {
      if (trailClock(items[0])) {
        var time = VILLAGE_STUDIES.bram.math.transfer;
        return { guided:time[0],prompt:time[1],explanation:time[2] };
      }
      if (trailFraction(items[0])) return {
        guided: 'Fold two matching flags. Mark half of the first one, then shade two of the four equal parts on the second. Line up their edges.',
        prompt: 'A new boat has a row of 10 equal lamps. Half are on. How many lamps should you light?',
        explanation: 'Light 5. Five tenths and one half cover the same length of the row.' };
      var parsedItems = items.map(parseMathFact);
      var op = parsedItems[0].op;
      if (parsedItems.every(function (pf) { return !!openLineBridge(pf); })) task = 'openline';
      else if (parsedItems.every(function (pf) { return pf && pf.op === '+' && Math.abs(pf.a - pf.b) <= 1; })) task = 'doubles';
      else if (parsedItems.some(function (pf) { return pf && pf.op === '+'; }) && parsedItems.some(function (pf) { return pf && pf.op === '-'; })) task = 'factfamilies20';
      else if (parsedItems.some(function (pf) { return pf && pf.op === '*'; }) && parsedItems.some(function (pf) { return pf && pf.op === '/'; })) task = 'multdivinverse';
      else if (parsedItems.every(function (pf) { return pf && pf.op === '*' && (pf.a === 2 || pf.a === 5 || pf.a === 10 || pf.b === 2 || pf.b === 5 || pf.b === 10); })) task = 'skipcountmult';
      else if (parsedItems.every(function (pf) { return pf && pf.op === '*' && pf.a >= 6 && pf.b >= 6; })) task = 'times789';
      else if (parsedItems.every(function (pf) { return pf && pf.op === '/' && pf.a >= 25; })) task = 'divisionbig';
      else task = parsedItems.every(function (pf) { return pf.op === op; }) ?
        { '+':'plus', '-':'minus', '*':'times', '/':'share' }[op] : 'math';
    } else if (run.subject === 'vocab') {
      if (run.harborVocab) return { guided: 'Trace the message from Mina to the crew. Show how the reply tells us they got it.', prompt: 'Your partner is on the far side of a field. Agree on a signal that means “come back.” Show it without talking.', explanation: 'Name the signal, the person who receives it and what they should do.' };
      if (items.indexOf('autobiography') >= 0 && items.indexOf('thermometer') >= 0) task = 'roots';
      else if (items.every(function (w) { return !!MORPH_PARTS_BY_WORD[w]; })) task = 'parts';
      else if (items.indexOf('solid') >= 0 && items.indexOf('liquid') >= 0) task = 'science';
      else if (items.indexOf('observe') >= 0 && items.indexOf('predict') >= 0) task = 'observe';
      else if (items.indexOf('evidence') >= 0 && items.indexOf('predict') >= 0) task = 'thinking';
      else if (items.indexOf('community') >= 0 && items.indexOf('citizen') >= 0) task = 'community';
      else if (items.indexOf('product') >= 0 && items.indexOf('difference') >= 0) task = 'mathvocab';
      else if (items.indexOf('honest') >= 0 && items.indexOf('generous') >= 0) task = 'teamwork';
      else task = 'vocabulary';
    } else {
      task = studyId(items);
      if (!task && items.indexOf('backpack') >= 0 && items.indexOf('playground') >= 0) task = 'compoundMore';
      if (!task && items.indexOf('pencil') >= 0 && items.indexOf('teacher') >= 0 && items.indexOf('window') >= 0) task = 'twoSyllableEveryday';
      if (!task && items.indexOf('spot') >= 0 && items.indexOf('bend') >= 0 && items.indexOf('snack') >= 0 && items.indexOf('vest') >= 0) task = 'blendminimalpairs';
      if (!task && items.every(function (w) { return (getWordSyllables(w) || []).length > 1; })) task = 'beats';
      if (!task && items.every(function (w) { return !soundTiles(w).length; })) task = 'spelling';
      if (!task) {
        var bins = detectPhonicsSortBins(items);
        task = bins && bins[0].id.split('-')[0];
      }
    }
    var plan = TRAIL_TRANSFER[task] || TRAIL_TRANSFER.phonics;
    return { guided:plan[0], prompt:plan[1], explanation:plan[2] };
  }

  function learningGoal(subject, items) {
    if (subject === 'math') {
      if (trailClock(items[0])) return VILLAGE_STUDIES.bram.math.goal;
      if (trailFraction(items[0])) return 'Build two fractions of the same whole and explain why they cover the same length.';
      var goalFacts = items.map(parseMathFact);
      var op = goalFacts[0].op;
      if (goalFacts.every(function (pf) { return !!openLineBridge(pf); })) return 'Use an open number line. Hop to a friendly ten first, then finish the jump and check your work.';
      if (goalFacts.every(function (pf) { return pf && pf.op === '+' && Math.abs(pf.a - pf.b) <= 1; })) return 'Use doubles you know to solve near-doubles fast, then check your total.';
      if (goalFacts.some(function (pf) { return pf && pf.op === '+'; }) && goalFacts.some(function (pf) { return pf && pf.op === '-'; })) return 'Connect each addition fact to its matching subtraction partner using the same three numbers.';
      if (goalFacts.some(function (pf) { return pf && pf.op === '*'; }) && goalFacts.some(function (pf) { return pf && pf.op === '/'; })) return 'Use each multiplication array to check its matching division fact with the same total and groups.';
      if (goalFacts.every(function (pf) { return pf && pf.op === '*' && (pf.a === 2 || pf.a === 5 || pf.a === 10 || pf.b === 2 || pf.b === 5 || pf.b === 10); })) return 'Skip-count by 2s, 5s, or 10s along the dot array to find each product smoothly.';
      if (goalFacts.every(function (pf) { return pf && pf.op === '*' && pf.a >= 6 && pf.b >= 6; })) return 'Split a harder array into friendly facts, or use \u00d710 minus one group for \u00d79, then combine.';
      if (goalFacts.every(function (pf) { return pf && pf.op === '/' && pf.a >= 25; })) return 'Share larger totals into equal trays, or check with the matching multiplication fact.';
      if (goalFacts.some(function (pf) { return pf.op !== op; })) return 'Read the sign in each fact. Choose a way to solve it and explain your steps.';
      return {
        '+': 'Join two amounts. Explain how counting on or making a ten helps you add.',
        '-': 'Find the difference. Check it by adding back the amount you took away.',
        '*': 'Picture equal groups. Tell how many groups and how many are in each.',
        '/': 'Share equally. Check that every group gets the same amount and none are left.'
      }[op];
    }
    if (subject === 'vocab') {
      if (items.every(function (w) { return !!MORPH_PARTS_BY_WORD[w]; })) return 'Find a familiar word part. Use it to work out the meaning of the whole word.';
      if (items.indexOf('community') >= 0 && items.indexOf('citizen') >= 0) return 'Sort people, tools, and places. Use clues to explain how landforms shape a community.';
      if (items.indexOf('product') >= 0 && items.indexOf('difference') >= 0) return 'Connect each math word to a quick sketch or number sentence.';
      if (items.indexOf('honest') >= 0 && items.indexOf('generous') >= 0) return 'Match each character word to a helpful action you could try with a partner.';
      return 'Use clues to match each word with its meaning. Then try the word in a new sentence.';
    }
    var study = studyId(items);
    if (study) return PHONICS_STUDIES[study].goal;
    if (items.every(function (w) { return !soundTiles(w).length; })) return 'Track the letters from left to right. Check the spelling and read each word aloud.';
    if (items.every(function (w) { return (getWordSyllables(w) || []).length >= 2; })) return 'Read one syllable at a time. Join the parts and read the whole word smoothly.';
    var bins = detectPhonicsSortBins(items), kind = bins && bins[0].id.split('-')[0];
    return ({
      oo: 'Listen for the two sounds of oo. Does each word sound like moon or book?',
      th: 'Say thin, then this. Feel for the buzz in your throat as you read each th word.',
      quiet: 'Read the word aloud. Find a letter you see but do not hear.',
      ending: 'Listen to the final sound. Check which three letters spell it.',
      dg: 'Look for two letters that make one sound. Blend that sound with the rest of the word.',
      vt: 'Spot the vowel team. Say its sound, then blend the whole word.',
      rc: 'Look for a vowel followed by r. Read that part together, then blend the word.',
      bl: 'Say each sound in the starting blend. Slide them together and finish the word.',
      dp: 'Watch for a pair of vowels. Listen to how the vowel sound changes as you say it.',
      vce: 'Compare the vowel sounds in cap and cape. Watch for a silent e at the end.',
      vw: 'Find the vowel. Say its sound, then blend from the first sound to the last.'
    })[kind] || 'Read each word from left to right. Check every spelling, then read it smoothly.';
  }

  // =========================================================================
  // Phase 2 Distinct Biome Mechanics (Timber Mill Bridge, Honeybee Meadow, Starlight Lighthouse)
  // =========================================================================
  var SYLLABLE_FOILS = ['ba', 'be', 'bi', 'bo', 'ca', 'de', 'fa', 'la', 'le', 'li', 'lo', 'ma', 'me', 'mi', 'mo', 'na', 'pa', 'pe', 'ra', 're', 'sa', 'se', 'ta', 'te', 'ti', 'to', 'un', 'er', 'in', 'en', 'on', 'al', 'el'];
  var SOUND_FOILS = ['sh', 'ch', 'th', 'wh', 'ck', 'a', 'e', 'i', 'o', 'u', 'm', 'n', 's', 't', 'p', 'b', 'd', 'r', 'l', 'f', 'k', 'g'];
  var MORPH_PREFIX_FOILS = ['un-', 're-', 'pre-', 'dis-', 'in-', 'mis-'];
  var MORPH_SUFFIX_FOILS = ['-ful', '-less', '-able', '-ible', '-ment', '-ion', '-ness'];
  var IRREGULAR_SKIP = { one: 1, two: 1, said: 1, was: 1, the: 1, they: 1, were: 1, what: 1, does: 1, done: 1, have: 1, give: 1, live: 1, love: 1, come: 1, some: 1, from: 1, very: 1, been: 1, sure: 1, you: 1, are: 1, who: 1 };
  var PATTERN_ANCHORS = {
    'Digraph sh': ['shell', 'shed', 'fish', 'dish', 'wish', 'shop'],
    'Digraph ch': ['chin', 'chat', 'chop', 'rich', 'much', 'check'],
    'Digraph th': ['thin', 'path', 'bath', 'moth', 'with', 'them'],
    'Digraph wh': ['when', 'whip', 'whiz', 'which'],
    'Digraph ck': ['duck', 'lock', 'rock', 'sock', 'pack', 'back'],
    'Vowel team ai': ['rain', 'tail', 'sail', 'mail', 'pail', 'train'],
    'Vowel team ay': ['play', 'day', 'hay', 'stay', 'gray', 'tray'],
    'Vowel team ee': ['seed', 'tree', 'bee', 'feet', 'green', 'sleep'],
    'Vowel team ea': ['leaf', 'team', 'bean', 'seal', 'beach', 'read'],
    'Vowel team oa': ['boat', 'coat', 'goat', 'road', 'toad', 'soap'],
    'Vowel team oo': ['moon', 'book', 'food', 'wood', 'foot', 'pool'],
    'R-controlled ar': ['star', 'farm', 'park', 'barn', 'card', 'jar'],
    'R-controlled er': ['fern', 'her', 'herd', 'perch', 'term'],
    'R-controlled ir': ['bird', 'girl', 'dirt', 'shirt', 'first'],
    'R-controlled or': ['horn', 'corn', 'fork', 'storm', 'north'],
    'R-controlled ur': ['turn', 'burn', 'curl', 'surf', 'fur'],
    'Diphthong oi': ['coin', 'soil', 'boil', 'join', 'oil'],
    'Diphthong oy': ['boy', 'toy', 'joy'],
    'Diphthong ou': ['cloud', 'house', 'sound', 'out', 'loud'],
    'Diphthong ow': ['cow', 'owl', 'town', 'down', 'brown'],
    'Vowel team ow (long o)': ['snow', 'grow', 'show', 'slow', 'bowl'],
    'Silent-e (VCe)': ['cake', 'lake', 'kite', 'bike', 'rope', 'cone', 'cape', 'hope'],
    'Trigraph tch': ['catch', 'match', 'patch', 'pitch', 'watch'],
    'Trigraph dge': ['badge', 'edge', 'bridge', 'judge', 'lodge']
  };
  var ORTHO_SWAPS = [
    ['igh', ['ie', 'y', 'i']], ['eigh', ['ay', 'ai', 'ei']], ['tch', ['ch', 'sh', 'tsh']], ['dge', ['ge', 'je', 'dg']],
    ['sh', ['ch', 'sch', 'zh']], ['ch', ['sh', 'tch', 'ck']], ['th', ['f', 'dh', 't']], ['wh', ['w', 'h', 'hw']],
    ['ck', ['k', 'c', 'kk']], ['kn', ['n', 'gn', 'cn']], ['wr', ['r', 'rw', 'wh']], ['ai', ['ay', 'ae', 'ei']],
    ['ay', ['ai', 'ey', 'ae']], ['ee', ['ea', 'ie', 'ei']], ['ea', ['ee', 'ie', 'ae']], ['oa', ['ow', 'oe', 'oo']],
    ['oo', ['ou', 'ue', 'ew']], ['oi', ['oy', 'ou', 'oe']], ['oy', ['oi', 'ey', 'ay']], ['ou', ['ow', 'oo', 'au']],
    ['ow', ['ou', 'oa', 'oe']], ['ar', ['er', 'or', 'air']], ['er', ['ir', 'ur', 'ar']], ['ir', ['er', 'ur', 'yr']],
    ['or', ['ar', 'er', 'ore']], ['ur', ['er', 'ir', 'or']], ['ph', ['f', 'ff']], ['qu', ['kw', 'cu', 'k']]
  ];
  var VOCAB_SCENARIOS = {
    habitat: { correct: 'Frogs live in a pond habitat with reeds, water, and shade.', foils: ['We wore a warm wool habitat over our mittens in winter.', 'The baker sliced a fresh loaf of habitat for lunch.', 'I tuned my brass habitat before ringing the evening bell.'] },
    predator: { correct: 'A quiet barn owl is a predator that hunts mice in the field.', foils: ['We planted a tall predator by the porch steps for flowers.', 'She folded a paper predator to keep inside her notebook.', 'The ferry tied its rope to the wooden predator on the pier.'] },
    evaporate: { correct: 'Warm sunshine made the shallow rain puddle evaporate by noon.', foils: ['We used a hammer to evaporate two heavy oak boards together.', 'Cold winter frost made the stone bench evaporate into solid brick.', 'The baker rolled thick bread dough to evaporate it into a loaf.'] },
    gravity: { correct: 'A ripe apple drops straight to the grass because of gravity.', foils: ['We poured warm honey gravity into two speckled tea mugs.', 'The hikers checked their paper gravity to find the harbor path.', 'She stitched a colorful gravity onto the patchwork hearth rug.'] },
    magnet: { correct: 'Our bar magnet pulled the iron paper clips right across the table.', foils: ['We baked a sweet berry magnet in the village oven.', 'The otter swam past a blooming yellow magnet on the bank.', 'He tied a knotted magnet to steer the sailboat through fog.'] },
    solid: { correct: 'The oak bridge beam is solid and keeps its exact shape.', foils: ['We watched the solid breeze drift through the tall pine needles.', 'She poured hot tea from a solid stream that flowed like milk.', 'The meadow smelled solid after the morning rain shower.'] },
    liquid: { correct: 'Fresh milk is a liquid that flows smoothly to fill the bowl.', foils: ['The stone lighthouse steps felt hard and liquid under our boots.', 'We hammered a liquid wooden crate together at the dock.', 'He carved a tiny fox out of a block of liquid cedar.'] },
    weather: { correct: 'We checked the morning weather to see if rain clouds were coming.', foils: ['The baker dusted flour across the wooden weather before kneading.', 'She sliced a fresh loaf of weather for the picnic lunch.', 'I borrowed a brass weather from the shelf to read at night.'] },
    adapt: { correct: 'Cactus plants adapt to dry deserts by storing water inside their stems.', foils: ['Stone statues adapt quickly by refusing to change anything at all.', 'We adapt the soup by keeping every single spice exactly the same.', 'She used a brass whistle to adapt the lantern on the porch.'] },
    shelter: { correct: 'The rabbit ducked under the porch roof for shelter from the rain.', foils: ['We poured two cups of cold shelter into the soup pot.', 'He stirred two spoons of sweet shelter into the teapot.', 'She tuned the wooden shelter before playing a song.'] },
    observe: { correct: 'We pause quietly by the garden bed to observe how seeds sprout.', foils: ['He shut his eyes tight and covered his ears to observe the birds.', 'We observe the fence by nailing three new cedar boards onto it.', 'She hurried past the garden without looking down to observe the sprouts.'] },
    survive: { correct: 'Thick winter fur helps arctic foxes survive freezing winds.', foils: ['We survive a heavy crate by painting bright blue stars on its lid.', 'Dry autumn leaves survive a campfire when they burn completely to ash.', 'The baker used a wooden spoon to survive the honey into the bowl.'] },
    predict: { correct: 'Looking at the dark storm clouds, we predict it will rain soon.', foils: ['We predict yesterday\u2019s rain by reading last week\u2019s finished journal.', 'He used a heavy iron wrench to predict the loose gate hinge.', 'She folded the map away to predict what already happened last year.'] },
    compare: { correct: 'Let us compare the two maps to see which trail is shorter.', foils: ['Let us compare this single pebble by hiding every other rock away.', 'The baker will compare the dough by baking it in a hot brick oven.', 'We compare the lantern by lighting its wick before sunset.'] },
    evidence: { correct: 'Muddy pawprints by the gate are clear evidence that a fox passed by.', foils: ['We spread warm butter and evidence on a slice of oat bread.', 'She hung a woven wool evidence across the cottage window.', 'The clockmaker oiled a tiny brass evidence on his cap.'] },
    cautious: { correct: 'The cautious hiker tested each wet stepping stone before crossing.', foils: ['The cautious bread smelled sweet and warm from the oven.', 'We painted the porch bench a bright cautious shade of green.', 'A cautious puddle filled the hollow inside the cedar log.'] },
    resolve: { correct: 'The two friends talked calmly to resolve their mix-up about the map.', foils: ['The two hikers shouted louder to resolve their mix-up into a bigger fight.', 'We resolve a wooden bench by sanding its rough corners smooth.', 'She tied a yellow ribbon to resolve the meadow basket handle.'] },
    analyze: { correct: 'We analyze the rainfall chart to see which week was wettest.', foils: ['We analyze the map by tossing it aside without reading a single detail.', 'He used thick wool yarn to analyze a warm scarf for winter.', 'The baker hurried to analyze the warm scones straight into the basket.'] },
    summarize: { correct: 'After reading the chapter, we summarize the main events in two sentences.', foils: ['We summarize the short poem by copying every single word twice.', 'She added ten new extra chapters to summarize the story into a longer book.', 'He used a wooden broom to summarize the fallen leaves off the porch.'] },
    justify: { correct: 'She used a ten-frame drawing to justify how she solved the math fact.', foils: ['He refused to give any reason or proof at all to justify his guess.', 'We justify the leaky bucket by patching the crack with beeswax.', 'The ferry captain pulled the rope to justify the boat beside the pier.'] },
    contrast: { correct: 'Let us contrast the sunny meadow path with the starry cliff trail.', foils: ['Let us contrast the two berries by listing only the ways they are identical.', 'We contrast the muddy boots by rinsing them in the cold brook.', 'She used a brass compass to contrast the dough before baking.'] },
    evaluate: { correct: 'We evaluate both bridge plans to decide which design is sturdier.', foils: ['We evaluate the bridge by closing our eyes and guessing without testing it.', 'He used a tin scoop to evaluate three cups of oats into the jar.', 'The wind blew hard enough to evaluate the dry leaves across the yard.'] },
    unhappy: { correct: 'We felt unhappy when sudden rain cut our hill picnic short.', foils: ['Everyone cheered and laughed because they felt unhappy about winning the ribbon.', 'She smiled with delight because the sunny picnic made her feel unhappy.', 'The joyful parade left the whole village feeling unhappy and excited.'] },
    careful: { correct: 'Be careful when carrying the glass honey jar up the porch steps.', foils: ['She tossed the glass jar without looking because she was being careful.', 'The careful pebble sank straight to the bottom of the pond.', 'We hung a careful clock on the warm parchment wall.'] },
    hopeless: { correct: 'The tangled kite string looked hopeless until we patiently undid each knot.', foils: ['The baker served a warm hopeless scone with fresh jam.', 'We built a sturdy hopeless fence around the apple trees.', 'She opened a bright hopeless window to let in spring air.'] },
    preview: { correct: 'We preview the map headings before walking the new trail.', foils: ['We preview the storybook only after finishing the very last page.', 'She used a needle and thread to preview a loose button onto her coat.', 'The hikers stopped to preview warm berry jam onto their oat scones.'] },
    disagree: { correct: 'Friends can disagree politely about which path to take and share reasons.', foils: ['The two friends disagree because they share the exact same opinion on everything.', 'We disagree the wooden oars neatly along the side of the rowboat.', 'He rang the brass harbor bell to disagree the morning mist away.'] },
    invisible: { correct: 'Clean air is invisible, even though we feel the cool breeze on our cheeks.', foils: ['The invisible red apple gleamed brightly on top of the table.', 'We painted an invisible stripe of yellow across the wooden pier.', 'The bright orange lighthouse beam was invisible as it lit up the entire bay.'] },
    renewable: { correct: 'Wind and sunlight are renewable energy sources that keep returning.', foils: ['We baked a crispy renewable pie with cinnamon and apples.', 'She sketched a renewable fox sitting beside the brook.', 'He stepped onto a renewable stone in the middle of the road.'] },
    microscope: { correct: 'We looked through the microscope to see tiny cells inside a pond drop.', foils: ['The hiker spread a warm wool microscope on the grassy hill.', 'We rowed our wooden microscope across the harbor cove.', 'She stirred berry jam with a clean cedar microscope.'] },
    unpredictable: { correct: 'Spring mountain wind is unpredictable because it changes direction suddenly.', foils: ['The clock chimed at an unpredictable noon every single day on time.', 'We stacked unpredictable cedar planks into a neat square box.', 'She poured unpredictable honey from a heavy stone pitcher.'] },
    reconstruction: { correct: 'After the storm, reconstruction of the wooden bridge made it strong again.', foils: ['We brewed a fragrant pot of reconstruction for afternoon tea.', 'The rabbit nibbled a crisp green reconstruction in the meadow.', 'He polished a brass reconstruction to wear on his scarf.'] },
    transportation: { correct: 'The meadow train and harbor ferry are both kinds of transportation.', foils: ['She hung a woven transportation on the cottage wall for art.', 'We stirred wildflower transportation into warm oat porridge.', 'The owl perched quietly on a tall pine transportation.'] },
    disagreement: { correct: 'We had a friendly disagreement about whether to visit the meadow or dock.', foils: ['He packed a warm wool disagreement for the evening walk.', 'The baker sprinkled sugar over a fresh disagreement.', 'We nailed a wooden disagreement to the lighthouse steps.'] },
    autobiography: { correct: 'The baker wrote an autobiography telling stories from his own life.', foils: ['We sailed a bright red autobiography across the evening bay.', 'She hung a glowing autobiography from the porch beam.', 'The clockmaker tightened a tiny iron autobiography inside the bell.'] },
    thermometer: { correct: 'We checked the porch thermometer to see how chilly the morning air was.', foils: ['He played a cheerful tune on a wooden thermometer.', 'We tied the ferry boat to a sturdy stone thermometer.', 'She baked a golden thermometer topped with sliced apples.'] },
    chronological: { correct: 'Our trail journal lists trips in chronological order from Day 1 onward.', foils: ['The chronological kettle hummed softly on the stone hearth.', 'We picked a sweet chronological berry beside the mill bridge.', 'She painted a chronological circle of blue on the globe.'] },
    beneficial: { correct: 'Gentle spring rain is beneficial to young seedlings in the garden.', foils: ['Heavy hailstones are beneficial when they crush tender spring sprouts.', 'Salty sea spray is beneficial because it rusts the iron dock hinges.', 'Thick, blinding fog is beneficial for sailors trying to spot rocky shoals.'] },
    contradict: { correct: 'Those two trail signs contradict each other because one points left and one points right.', foils: ['Those two trail signs contradict each other because both point down the exact same path.', 'We contradict the garden soil by pouring cool rainwater over the roots.', 'The clockmaker oiled the tiny gears to contradict the tower chime.'] }
  };

  var VOCAB_SCENARIOS_AUDIO_LINES = {};
  var VOCAB_SCENARIO_KEY_BY_TEXT = Object.create(null);
  Object.keys(VOCAB_SCENARIOS).forEach(function (wk) {
    var sc = VOCAB_SCENARIOS[wk];
    if (!sc) return;
    if (sc.correct) {
      var ck = 'va:' + wk + ':c';
      VOCAB_SCENARIOS_AUDIO_LINES[ck] = sc.correct;
      VOCAB_SCENARIO_KEY_BY_TEXT[wk + '\x00' + String(sc.correct).trim()] = ck;
    }
    if (Array.isArray(sc.foils)) {
      sc.foils.forEach(function (fl, fi) {
        if (!fl) return;
        var fk = 'va:' + wk + ':f' + fi;
        VOCAB_SCENARIOS_AUDIO_LINES[fk] = fl;
        VOCAB_SCENARIO_KEY_BY_TEXT[wk + '\x00' + String(fl).trim()] = fk;
      });
    }
  });
  function getVocabScenarioAudioKey(word, text) {
    var wk = cleanStr(word || '', 32).toLowerCase();
    var txt = String(text || '').trim();
    if (!wk || !txt || PROTO_BLOCK[wk]) return '';
    var direct = VOCAB_SCENARIO_KEY_BY_TEXT[wk + '\x00' + txt];
    if (direct) return direct;
    var norm = txt.replace(/\u2019/g, "'").replace(/\s+/g, ' ');
    var sc = Object.prototype.hasOwnProperty.call(VOCAB_SCENARIOS, wk) ? VOCAB_SCENARIOS[wk] : null;
    if (!sc) return '';
    if (sc.correct && String(sc.correct).trim().replace(/\u2019/g, "'").replace(/\s+/g, ' ') === norm) return 'va:' + wk + ':c';
    if (Array.isArray(sc.foils)) {
      for (var fi = 0; fi < sc.foils.length; fi++) {
        if (String(sc.foils[fi] || '').trim().replace(/\u2019/g, "'").replace(/\s+/g, ' ') === norm) return 'va:' + wk + ':f' + fi;
      }
    }
    return '';
  }

  var COMMON_FOIL_REAL_WORDS = (
    'teem tern spat coke boar bawl pare pox cant cur con bot boll pee pees peen pane vane wane sane bane lane mane cane ' +
    'dine tine vine wine sine lone hone pone tone zone lobe robe mode node code lode bode rode mute lute rube lube dune june rune prune ' +
    'beat feat meat neat peat bleat cleat pleat cheat wheat fleet greet sleet skeet tweet bloat gloat moat stoat goad woad loam roam oaf ' +
    'groan loan moan roan boast roast toast host post bold fold mold scold bind hind rind blind grind mild wild dint lint mint pint tint ' +
    'flint glint stint brim grim slim swim trim whim skid grid prod trod plod clod shod flog clog smog brag crag drag snag slag stag swag ' +
    'cram dram gram pram scam sham slam spam swam tram bran clan flan scan span chap flap slap snap wrap brat gnat scat slat stat swat ' +
    'bred fled pled fret whet blot clot plot scot slot snot trot grub snub stub drug plug slug smug snug thug glum scum slum swum spun stun ' +
    'crux flux plus thus rash cash bash dash gash hash lash mash sash pack rack sack tack hack jack lack knack ' +
    'no so go do to lo ho yo at an am as is it in on or of up us me he we be by my ox ax ex ' +
    'begs bids bets balls bulls buys bases cots waves tries ties dies lies pies bows lows mows rows sows tows ' +
    'pokes jokes wakes rakes bakes cakes lakes makes takes fakes hakes sakes tapes capes napes gapes drapes scrapes ' +
    'kites bites sites mites rites writes ropes hopes copes mopes slopes cones bones tones zones stones thrones ' +
    'sore more bore core tore wore fare care hare mare rare dare bare tame fame dame lame same name game came ' +
    'fine line mine nine pine vine wine dine shine spine twine brine thine ' +
    'beet feet meet sheet sweet tweet coat boat goat float throat load road toad soap loaf foam ' +
    'been seen keen teen ween queen green screen sheen spleen preen ' +
    'sew dew few hew mew new pew yew blew brew chew clew crew drew flew grew knew slew spew stew threw ' +
    'caw jaw law maw paw raw saw yaw claw draw flaw gnaw slaw thaw straw ' +
    'far bar car jar mar par tar war char scar spar star ' +
    'for nor tor dor bore core fore gore lore more pore sore tore wore yore chore score shore snore spore store swore ' +
    'her per fern germ herd jerk kerb nerd perk perm pert term verb clerk stern ' +
    'fir sir bird birth chirp dirt firm first girl mirth shirt skirt squirt stir swirl third thirst twirl whirl ' +
    'bur cur fur purr blur burn burp burst church churn curb curd curl curse curve hurt lurch lurk nurse purge purse slur spurn spur surf turn turf urge ' +
    'oil boil broil coil foil join loin moil soil spoil toil boy coy joy roy soy toy ' +
    'out bout clout flout gout grout lout pout rout scout shout snout spout sprout stout tout trout ' +
    'cow how now pow row sow vow wow brow chow plow prow scow ' +
    'owl bowl cowl fowl howl jowl prowl scowl town down gown brown clown crown drown frown ' +
    'book cook crook foot good hood hook look nook rook shook soot stood took wood wool ' +
    'boo coo goo moo too woo zoo boom boon boot brood broom cool coop coot croon doom droop food fool gloom glooms goon goose groom hoop hoot loom loop loot mood moon moose noon ooze pool poop poor proof roof room root roost scoop scoot shoot smooth snoop snoot soon soothe spook spool spoon swoop tool toot troop whoop zoom'
  ).split(/\s+/);
  var baseRealWordLookup = null;
  function getBaseRealWordLookup() {
    if (baseRealWordLookup) return baseRealWordLookup;
    var set = Object.create(null);
    var addW = function (w) {
      var k = String(w || '').trim().toLowerCase();
      if (k && /^[a-z]+$/.test(k) && !PROTO_BLOCK[k]) set[k] = true;
    };
    var addTokensFromText = function (txt) {
      if (typeof txt !== 'string') return;
      var m = txt.toLowerCase().match(/[a-z]{2,16}/g);
      if (m) m.forEach(addW);
    };
    REAL_WORD_BANK.forEach(addW);
    COMMON_FOIL_REAL_WORDS.forEach(addW);
    if (typeof TRAIL_LEXICON !== 'undefined' && Array.isArray(TRAIL_LEXICON)) TRAIL_LEXICON.forEach(addW);
    if (typeof TRAIL_SPELLINGS !== 'undefined' && TRAIL_SPELLINGS) {
      Object.keys(TRAIL_SPELLINGS).forEach(function (w) {
        addW(w);
        if (w.length >= 3 && /^[a-z]+$/.test(w)) {
          if (/(?:s|x|z|ch|sh)$/.test(w)) addW(w + 'es');
          else if (/[^aeiou]y$/.test(w)) { addW(w.slice(0, -1) + 'ies'); addW(w.slice(0, -1) + 'ied'); }
          else addW(w + 's');
          if (/[^e]e$/.test(w)) addW(w + 'd');
        }
      });
    }
    if (typeof TRAIL_VERBS !== 'undefined' && TRAIL_VERBS) {
      Object.keys(TRAIL_VERBS).forEach(function (base) {
        addW(base);
        if (Array.isArray(TRAIL_VERBS[base])) TRAIL_VERBS[base].forEach(addW);
      });
    }
    Object.keys(VOCAB_BY_WORD).forEach(addW);
    Object.keys(TRAIL_LINES).forEach(function (w) { addW(w); addTokensFromText(TRAIL_LINES[w]); });
    if (typeof WORD_CLUES !== 'undefined' && WORD_CLUES) {
      Object.keys(WORD_CLUES).forEach(function (w) { addW(w); addTokensFromText(WORD_CLUES[w]); });
    }
    if (typeof PHONICS_STUDIES !== 'undefined' && PHONICS_STUDIES) {
      Object.keys(PHONICS_STUDIES).forEach(function (id) {
        var gs = PHONICS_STUDIES[id] && PHONICS_STUDIES[id].groups;
        if (Array.isArray(gs)) gs.forEach(function (g) { addTokensFromText(g && g[2]); });
      });
    }
    if (typeof VILLAGE_STUDIES !== 'undefined' && VILLAGE_STUDIES) {
      Object.keys(VILLAGE_STUDIES).forEach(function (vid) {
        var vs = VILLAGE_STUDIES[vid];
        ['phonics', 'vocab'].forEach(function (strand) {
          var rows = vs && vs[strand] && vs[strand].words;
          if (Array.isArray(rows)) rows.forEach(function (r) { if (Array.isArray(r)) { addW(r[0]); addW(r[2]); } });
        });
      });
    }
    baseRealWordLookup = set;
    return set;
  }

  function buildRealWordLookup(extraPool) {
    var set = Object.assign(Object.create(null), getBaseRealWordLookup());
    var addW = function (w) { var k = String(w || '').trim().toLowerCase(); if (k && !PROTO_BLOCK[k]) set[k] = true; };
    if (Array.isArray(extraPool)) extraPool.forEach(function (it) { addW(typeof it === 'string' ? it : (it && it.word)); });
    return set;
  }

  function pickBridgeFoil(parts, partKind, allWords, rng) {
    var existing = Object.create(null);
    parts.forEach(function (p) { existing[p.toLowerCase()] = true; });
    var pool = [];
    if (partKind === 'syllable') {
      pool = SYLLABLE_FOILS.slice();
    } else {
      if (Array.isArray(allWords)) {
        allWords.forEach(function (ow) {
          var ts = soundTiles(ow);
          if (Array.isArray(ts)) ts.forEach(function (t) {
            var txt = t && t.text ? String(t.text).toLowerCase() : '';
            if (txt && !existing[txt] && pool.indexOf(txt) < 0) pool.push(txt);
          });
        });
      }
      SOUND_FOILS.forEach(function (sf) { if (!existing[sf] && pool.indexOf(sf) < 0) pool.push(sf); });
    }
    var candidates = shuffle(pool, rng);
    for (var i = 0; i < candidates.length; i++) if (candidates[i] && !existing[candidates[i].toLowerCase()]) return candidates[i];
    return partKind === 'syllable' ? 'la' : 't';
  }

  function buildBridgePhonicsTrial(w, allWords, rng, ctx) {
    if (ctx && (ctx.classicMechanics || ctx.meanings)) return null;
    var lower = String(w || '').trim().toLowerCase();
    if (!lower || !/^[a-z]+$/.test(lower) || IRREGULAR_SKIP[lower]) return null;
    var pictures = (ctx && ctx.pictures) || Object.create(null);
    var audioClips = (ctx && ctx.audioClips) || Object.create(null);
    var parts = null, partKind = 'sound';
    var syl = getWordSyllables(lower);
    if (Array.isArray(syl) && syl.length >= 2 && syl.length <= 4) {
      var cleanSyl = syl.map(function (s) { return String(s || '').trim().toLowerCase(); }).filter(Boolean);
      if (cleanSyl.length >= 2 && cleanSyl.length <= 4 && cleanSyl.join('') === lower) { parts = cleanSyl; partKind = 'syllable'; }
    }
    if (!parts) {
      var tiles = soundTiles(lower);
      if (Array.isArray(tiles) && tiles.length >= 2 && tiles.length <= 4) {
        var tileTexts = tiles.map(function (t) { return String((t && t.text) || '').trim().toLowerCase(); }).filter(Boolean);
        if (tileTexts.length >= 2 && tileTexts.length <= 4 && tileTexts.join('') === lower) { parts = tileTexts; partKind = 'sound'; }
      }
    }
    if (!parts || parts.length < 2 || parts.length > 4) return null;
    var foil = '', rawTiles = parts.slice();
    if (parts.length < 4) { foil = pickBridgeFoil(parts, partKind, allWords, rng); rawTiles.push(foil); }
    var choices = shuffle(rawTiles, rng);
    if (parts.length === 4 && choices.every(function (c, idx) { return c === parts[idx]; })) {
      var swapTmp = choices[0]; choices[0] = choices[choices.length - 1]; choices[choices.length - 1] = swapTmp;
    }
    var hasAud = !!(audioClips[lower] && safeAudioUri(audioClips[lower]));
    var prompt = hasAud ? 'Listen and lay the planks in order to build the word.'
      : (WORD_CLUES[lower] ? ('Lay the planks in order: ' + WORD_CLUES[lower] + '.')
        : (TRAIL_LINES[lower] ? ('Lay the planks in order: ' + TRAIL_LINES[lower].replace(new RegExp('\\b' + lower + '\\b', 'i'), '___'))
          : ('Listen to the word, then lay the ' + parts.length + ' planks in order across the bridge.')));
    var hint = partKind === 'syllable'
      ? ('Clap the ' + parts.length + ' parts in order. Start with "' + parts[0] + '".')
      : ('Listen for each sound from left to right. Start with "' + parts[0] + '" (' + parts.length + ' planks total).');
    return {
      activity: 'plank_build', scene: 'bridge', word: lower, target: lower, parts: parts, partKind: partKind, foilTile: foil,
      choices: choices, prompt: prompt, hint: hint, charm: categoryForWord(lower), pictureAfter: pictures[lower] || '', audioUri: audioClips[lower] || ''
    };
  }

  function buildBridgeVocabTrial(entry, allEntries, rng, ctx) {
    if (ctx && ctx.classicMechanics) return null;
    if (!entry || entry.spellingOnly) return null;
    var parts = getMorphParts(entry.word);
    if (!Array.isArray(parts) || parts.length < 2 || parts.length > 3) return null;
    var cleanParts = parts.map(function (p) { return String(p || '').trim(); }).filter(Boolean);
    if (cleanParts.length < 2 || cleanParts.length > 3) return null;
    var hasPrefix = cleanParts[0].charAt(cleanParts[0].length - 1) === '-';
    var foilPool = (hasPrefix ? MORPH_PREFIX_FOILS : MORPH_SUFFIX_FOILS).filter(function (f) { return cleanParts.indexOf(f) < 0; });
    var foil = foilPool.length ? shuffle(foilPool, rng)[0] : (hasPrefix ? 'mis-' : '-ness');
    var choices = shuffle(cleanParts.concat([foil]), rng);
    var pictures = (ctx && ctx.pictures) || Object.create(null);
    var audioClips = (ctx && ctx.audioClips) || Object.create(null);
    return {
      activity: 'vocab_build', scene: 'bridge', word: entry.word, target: entry.word, parts: cleanParts, partKind: 'morph', foilTile: foil,
      choices: choices, masked: entry.def, prompt: 'Build the word plank by plank for: "' + entry.def + '".',
      hint: 'Start with "' + cleanParts[0] + '" and join ' + cleanParts.length + ' word parts in order.',
      vocabDef: entry.def, vocabBlank: entry.blank, charm: categoryForWord(entry.word), pictureAfter: pictures[entry.word] || '', audioUri: audioClips[entry.word] || ''
    };
  }

  function computeBridgeToTen(fact) {
    if (!fact || (fact.op !== '+' && fact.op !== '-')) return null;
    var olb = openLineBridge(fact);
    if (olb && olb.hop1 > 0 && olb.hop2 > 0) return { start: olb.start != null ? olb.start : fact.a, op: fact.op, mid: olb.mid, hop1: olb.hop1, hop2: olb.hop2, answer: fact.answer, commutative: !!olb.commutative };
    if (fact.op === '+' && fact.a > 0 && fact.a < 10 && fact.b > 0 && fact.b < 10 && fact.answer > 10) {
      var bigAdd = Math.max(fact.a, fact.b), smallAdd = Math.min(fact.a, fact.b);
      var hop1Add = 10 - bigAdd, hop2Add = smallAdd - hop1Add;
      if (hop1Add > 0 && hop2Add > 0) return { start: bigAdd, op: '+', mid: 10, hop1: hop1Add, hop2: hop2Add, answer: fact.answer, commutative: fact.b > fact.a };
    }
    if (fact.op === '-' && fact.a > 10 && fact.a < 20 && fact.answer > 0 && fact.answer < 10) {
      var hop1Sub = fact.a - 10, hop2Sub = fact.b - hop1Sub;
      if (hop1Sub > 0 && hop2Sub > 0) return { start: fact.a, op: '-', mid: 10, hop1: hop1Sub, hop2: hop2Sub, answer: fact.answer, commutative: false };
    }
    return null;
  }

  function buildBridgeMathTrial(fact, allFacts, rng, ctx) {
    if (ctx && ctx.classicMechanics) return null;
    var bridge = computeBridgeToTen(fact);
    if (!bridge) return null;
    var audioClips = (ctx && ctx.audioClips) || Object.create(null);
    var stepLine = bridge.op === '+'
      ? (bridge.start + ' + ' + bridge.hop1 + ' \u2192 ' + bridge.mid + ', then +' + bridge.hop2 + ' = ___')
      : (bridge.start + ' \u2212 ' + bridge.hop1 + ' \u2192 ' + bridge.mid + ', then \u2212' + bridge.hop2 + ' = ___');
    return {
      activity: 'math_bridge', scene: 'bridge', word: fact.expr, target: fact.answerText, masked: stepLine, bridgeInfo: bridge,
      choices: shuffle([fact.answerText].concat(makeMathDistractors(fact, rng)), rng),
      prompt: 'Bridge across ' + bridge.mid + ': what is ' + fact.expr + '?',
      hint: bridge.op === '+'
        ? ('First hop +' + bridge.hop1 + ' to land on ' + bridge.mid + ', then add ' + bridge.hop2 + ' more.')
        : ('First hop \u2212' + bridge.hop1 + ' back to ' + bridge.mid + ', then take away ' + bridge.hop2 + ' more.'),
      charm: 'travel', audioUri: audioClips[fact.expr.toLowerCase()] || ''
    };
  }

  function renderPlankBuilder(doc, trial, opts) {
    var o = opts || {};
    var parts = Array.isArray(trial && trial.parts) ? trial.parts : [];
    var tiles = Array.isArray(trial && trial.choices) ? trial.choices : parts.slice();
    var placed = [], locked = false, checkSpot = -1;
    if (Array.isArray(o.initialTiles)) o.initialTiles.slice(0, Math.max(0, parts.length - 1)).forEach(function (i) {
      if (typeof i === 'number' && tiles[i] != null && !isUsedTileIdx(i)) placed.push({ tileIdx: i, text: String(tiles[i]) });
    });
    var wrap = htmlEl(doc, 'div', 'st-plank-builder');
    wrap.setAttribute('data-st-plank-builder', '1');
    wrap.setAttribute('data-st-activity', String((trial && trial.activity) || 'plank_build'));
    var deckLabel = htmlEl(doc, 'p', 'st-plank-deck-label');
    wrap.appendChild(deckLabel);
    var slotsRow = htmlEl(doc, 'div', 'st-plank-slots');
    slotsRow.setAttribute('role', 'list'); slotsRow.setAttribute('aria-label', 'Bridge spots in order');
    // The trail spells English words in reading order even inside an RTL page.
    slotsRow.setAttribute('dir', 'ltr');
    wrap.appendChild(slotsRow);
    var tray = htmlEl(doc, 'div', 'st-plank-tray st-choices st-choices-bridge st-choices-' + tiles.length);
    tray.setAttribute('role', 'group'); tray.setAttribute('aria-label', 'Available planks to place');
    wrap.appendChild(tray);
    var controls = htmlEl(doc, 'div', 'st-plank-controls st-btn-row');
    var undoBtn = htmlEl(doc, 'button', 'st-btn st-plank-undo', 'Undo last plank');
    undoBtn.type = 'button'; undoBtn.setAttribute('data-st-plank-undo', '1'); undoBtn.setAttribute('aria-keyshortcuts', 'Backspace'); undoBtn.disabled = true;
    var clearBtn = htmlEl(doc, 'button', 'st-btn st-plank-clear', 'Clear planks');
    clearBtn.type = 'button'; clearBtn.setAttribute('data-st-plank-clear', '1'); clearBtn.disabled = true;
    var replayBtn, lastTry = [];
    if (typeof o.onReplay === 'function') {
      replayBtn = htmlEl(doc, 'button', 'st-btn st-audio-btn st-plank-replay', 'Hear my planks');
      replayBtn.type = 'button';
      replayBtn.setAttribute('data-st-plank-replay', '1');
      replayBtn.addEventListener('click', function () {
        if (locked) return;
        var attempt = placed.length ? placed : lastTry;
        if (!attempt.length) return;
        // Replay only what was chosen. The target stays hidden during a retry.
        var markers = placed.length ? slotsRow.querySelectorAll('[data-st-plank-placed]') :
          attempt.map(function (p) { return trayButtons[p.tileIdx]; });
        o.onReplay(trial, attempt.map(function (p) { return p.text; }), replayBtn, markers, replayNote);
      });
      controls.appendChild(replayBtn);
    }
    controls.appendChild(undoBtn); controls.appendChild(clearBtn); wrap.appendChild(controls);
    var replayNote;
    if (replayBtn) {
      replayNote = htmlEl(doc, 'span', 'st-plank-note');
      replayNote.setAttribute('role', 'status');
      wrap.appendChild(replayNote);
    }
    var trayButtons = [];
    function isUsedTileIdx(idx) {
      for (var i = 0; i < placed.length; i++) if (placed[i].tileIdx === idx) return true;
      return false;
    }
    // A placed tile is disabled and the slot buttons are rebuilt. Keep keyboard
    // focus on the board when the control that owned it disappears.
    function focusingSlot() {
      return doc.activeElement && slotsRow.contains && slotsRow.contains(doc.activeElement);
    }
    function focusAvailable(start) {
      for (var n = 0; n < trayButtons.length; n++) {
        var tile = trayButtons[(start + n) % trayButtons.length];
        if (!tile.disabled && typeof tile.focus === 'function') { tile.focus(); return; }
      }
    }
    function syncView() {
      // Keep the next step near the slots at high zoom. The existing live status speaks the result.
      deckLabel.textContent = checkSpot >= placed.length ? 'Try again. Check spot ' + (checkSpot + 1) + '.' :
        placed.length ? placed.length + ' of ' + parts.length + ' planks placed.' : 'Choose ' + parts.length + ' planks in order.';
      slotsRow.textContent = '';
      for (var s = 0; s < parts.length; s++) {
        var entry = placed[s];
        var itemWrap = htmlEl(doc, 'div', 'st-plank-slot-item');
        itemWrap.setAttribute('role', 'listitem');
        if (entry) {
          (function (slotIndex, item) {
            var pBtn = htmlEl(doc, 'button', 'st-plank-slot st-plank-placed', item.text);
            pBtn.type = 'button'; pBtn.setAttribute('data-st-plank-slot', String(slotIndex)); pBtn.setAttribute('data-st-plank-placed', String(slotIndex));
            pBtn.setAttribute('aria-label', 'Remove plank ' + item.text + ' from spot ' + (slotIndex + 1));
            pBtn.addEventListener('click', function () {
              if (locked) return;
              if (o.onEdit) o.onEdit();
              placed.splice(slotIndex, 1); syncView();
              if (typeof o.announce === 'function') o.announce('Removed plank ' + item.text);
              if (trayButtons[item.tileIdx] && typeof trayButtons[item.tileIdx].focus === 'function') trayButtons[item.tileIdx].focus();
            });
            itemWrap.appendChild(pBtn);
          })(s, entry);
        } else {
          var emptySlot = htmlEl(doc, 'span', 'st-plank-slot st-plank-empty', String(s + 1));
          emptySlot.setAttribute('data-st-plank-slot', String(s));
          emptySlot.setAttribute('aria-hidden', 'true');
          if (s === checkSpot) emptySlot.setAttribute('data-st-check-spot', '1');
          itemWrap.appendChild(emptySlot);
          itemWrap.appendChild(htmlEl(doc, 'span', 'st-sr-only', (s === checkSpot ? 'Check spot ' : 'Empty spot ') + (s + 1)));
        }
        slotsRow.appendChild(itemWrap);
      }
      trayButtons.forEach(function (btn, idx) {
        var used = isUsedTileIdx(idx);
        btn.disabled = used || locked; btn.setAttribute('data-st-plank-used', used ? '1' : '0'); btn.setAttribute('aria-pressed', used ? 'true' : 'false');
      });
      if (!locked && typeof o.onTiles === 'function') o.onTiles(placed.map(function (p) { return p.tileIdx; }));
      undoBtn.disabled = locked || placed.length === 0; clearBtn.disabled = locked || placed.length === 0;
      if (replayBtn) {
        replayBtn.disabled = locked || (!placed.length && !lastTry.length);
        replayBtn.textContent = lastTry.length ? 'Hear my last try' : 'Hear my planks';
        replayNote.textContent = '';
      }
    }
    function checkCompletion(triggerBtn) {
      if (placed.length < parts.length) return;
      checkSpot = parts.findIndex(function (p, i) { return placed[i].text !== p; });
      if (checkSpot < 0) {
        locked = true; syncView();
        if (typeof o.onSubmit === 'function') o.onSubmit(String(trial.target), triggerBtn);
        return;
      }
      // It is the sequence that needs another try. The last tile may be correct.
      var attempt = placed.map(function (p) { return p.text; });
      var builtRaw = attempt.join(trial.activity === 'vocab_build' ? ' + ' : '');
      if (typeof o.onSubmit === 'function') o.onSubmit(builtRaw, null, { parts: attempt, at: checkSpot });
      lastTry = placed;
      placed = []; syncView();
    }
    tiles.forEach(function (tileText, idx) {
      var btn = htmlEl(doc, 'button', 'st-choice st-choice-bridge st-plank-tile');
      btn.type = 'button'; btn.setAttribute('data-st-choice', String(tileText)); btn.setAttribute('data-st-plank-idx', String(idx));
      btn.setAttribute('data-st-key', String(idx + 1)); btn.setAttribute('aria-keyshortcuts', String(idx + 1)); btn.setAttribute('aria-pressed', 'false');
      var kSpan = htmlEl(doc, 'span', 'st-choice-key', String(idx + 1)); kSpan.setAttribute('aria-hidden', 'true');
      btn.appendChild(kSpan); btn.appendChild(htmlEl(doc, 'span', 'st-choice-label', String(tileText)));
      btn.addEventListener('click', function () {
        if (locked || isUsedTileIdx(idx) || placed.length >= parts.length) return;
        var keepFocus = doc.activeElement === btn || focusingSlot() ||
          (placed.length + 1 === parts.length && (doc.activeElement === undoBtn || doc.activeElement === clearBtn));
        lastTry = [];
        if (typeof o.onPlayPartCue === 'function') o.onPlayPartCue(String(tileText), trial, btn, placed.length);
        placed.push({ tileIdx: idx, text: String(tileText) }); syncView();
        if (placed.length < parts.length && typeof o.announce === 'function') {
          o.announce('Placed ' + tileText + '. ' + (parts.length - placed.length) + ' plank' + (parts.length - placed.length === 1 ? '' : 's') + ' left.');
        }
        checkCompletion(btn);
        if (keepFocus && !locked) focusAvailable(placed.length ? idx + 1 : 0);
      });
      trayButtons.push(btn); tray.appendChild(btn);
    });
    function popLast() {
      if (locked || !placed.length) return false;
      if (o.onEdit) o.onEdit();
      var keepFocus = focusingSlot() ||
        (placed.length === 1 && controls.contains(doc.activeElement));
      var removed = placed.pop(); syncView();
      if (keepFocus) focusAvailable(removed.tileIdx);
      if (typeof o.announce === 'function') o.announce('Removed plank ' + removed.text);
      return true;
    }
    undoBtn.addEventListener('click', function () { popLast(); });
    clearBtn.addEventListener('click', function () {
      if (locked || !placed.length) return;
      if (o.onEdit) o.onEdit();
      var keepFocus = doc.activeElement === clearBtn || doc.activeElement === undoBtn || focusingSlot();
      placed = []; syncView();
      if (keepFocus) focusAvailable(0);
      if (typeof o.announce === 'function') o.announce('Cleared all placed planks.');
    });
    wrap.addEventListener('keydown', function (ev) {
      if (ev.key === 'Backspace' && !ev.ctrlKey && !ev.metaKey && !ev.altKey) {
        var tag = ev.target && ev.target.tagName ? String(ev.target.tagName).toLowerCase() : '';
        if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
        if (popLast()) ev.preventDefault();
      }
    });
    if (typeof o.wireRovingArrowKeys === 'function') o.wireRovingArrowKeys(tray, '.st-plank-tile');
    syncView();
    return wrap;
  }

  function wordHasPhonicsPattern(word, pat) {
    var ck = String(word || '').trim().toLowerCase();
    if (!ck || !pat) return false;
    if (detectPhonicsPattern(ck) === pat) return true;
    if (pat === 'Silent-e (VCe)') {
      return (/[^e]e$/.test(ck) && ck.length >= 4 && /[aeiou][^aeiou]e$/.test(ck)) ||
        /^(?:ate|ape|ale|ave|use|eve|eke)$/.test(ck) ||
        soundTiles(ck).some(function (t, i, arr) { return i === arr.length - 1 && t.text === 'e' && !t.sounds.length; });
    }
    if (pat === 'Vowel team ow (long o)') return ck.indexOf('ow') >= 0 && !!LONG_OW_WORDS[ck];
    if (pat === 'Diphthong ow') return ck.indexOf('ow') >= 0 && !LONG_OW_WORDS[ck];
    var m = /^(?:Digraph|Trigraph|Vowel team|R-controlled|Diphthong|Silent letter|Consonant team)\s+([a-z]{2,4})\b/i.exec(pat);
    if (m) {
      var tok = m[1].toLowerCase();
      var tiles = soundTiles(ck);
      if (tiles.length) return tiles.some(function (t) { return t.text === tok; }) || ck.indexOf(tok) >= 0;
      return ck.indexOf(tok) >= 0;
    }
    return false;
  }

  function buildMeadowPhonicsTrial(w, allWords, rng, ctx) {
    if (ctx && (ctx.classicMechanics || ctx.meanings)) return null;
    var lower = String(w || '').trim().toLowerCase();
    if (!lower || !/^[a-z]+$/.test(lower)) return null;
    var pictures = (ctx && ctx.pictures) || Object.create(null);
    var audioClips = (ctx && ctx.audioClips) || Object.create(null);
    var shape = rhymeShape(lower);
    if (shape && shape.rime && shape.ending) {
      var bank = partnerIndex();
      var rhymes = (bank && bank.rhymes && bank.rhymes[shape.rime]) ? bank.rhymes[shape.rime].filter(function (cand) {
        if (cand === lower) return false;
        var cs = bank.shapes && bank.shapes[cand];
        return cs && cs.onset !== shape.onset && cs.ending === shape.ending;
      }) : [];
      if (!rhymes.length && bank && bank.rhymes && bank.rhymes[shape.rime]) {
        rhymes = bank.rhymes[shape.rime].filter(function (cand) {
          var cs = bank.shapes && bank.shapes[cand];
          return cand !== lower && cs && cs.onset !== shape.onset;
        });
      }
      if (rhymes.length) {
        var preferred = rhymes.filter(function (r) { return REAL_WORD_BANK.indexOf(r) >= 0 || (Array.isArray(allWords) && allWords.indexOf(r) >= 0); });
        var anchorWord = shuffle(preferred.length ? preferred : rhymes, rng)[0];
        var anchorShape = (bank && bank.shapes && bank.shapes[anchorWord]) || rhymeShape(anchorWord);
        var sameSpellingEnding = !!(anchorShape && anchorShape.ending === shape.ending);
        var nonRhymes = [], seenD = Object.create(null); seenD[lower] = true; seenD[anchorWord] = true;
        var tryAddNonRhyme = function (cand) {
          var ck = String(cand || '').trim().toLowerCase();
          if (!ck || seenD[ck] || nonRhymes.length >= 3) return;
          var cs = rhymeShape(ck);
          if (cs && cs.rime === shape.rime) return;
          if (ck.slice(-shape.ending.length) === shape.ending && shape.ending.length >= 2) return;
          if (anchorShape && anchorShape.ending && anchorShape.ending.length >= 2 && ck.slice(-anchorShape.ending.length) === anchorShape.ending) return;
          seenD[ck] = true; nonRhymes.push(ck);
        };
        shuffle(Array.isArray(allWords) ? allWords : [], rng).forEach(tryAddNonRhyme);
        makePhonicsDistractors(lower, allWords || [], rng).forEach(tryAddNonRhyme);
        shuffle(REAL_WORD_BANK, rng).forEach(tryAddNonRhyme);
        if (nonRhymes.length === 3) {
          var sharedPat = sameSpellingEnding ? ('-' + shape.ending) : 'same rhyming sound';
          return {
            activity: 'pattern_match', scene: 'meadow', word: lower, target: lower, anchorWord: anchorWord, sharedPattern: sharedPat, highlightPart: shape.ending, matchKind: 'rime',
            masked: anchorWord + '  \u2194  ___', choices: shuffle([lower].concat(nonRhymes), rng),
            prompt: sameSpellingEnding
              ? ('Which meadow blossom rhymes with "' + anchorWord + '" (same ' + sharedPat + ' ending)?')
              : ('Which meadow blossom rhymes with "' + anchorWord + '"?'),
            hint: sameSpellingEnding
              ? ('Say "' + anchorWord + '" aloud and listen for the ' + sharedPat + ' ending.')
              : ('Say "' + anchorWord + '" aloud and listen from the vowel to the end. Rhymes can be spelled differently.'),
            charm: categoryForWord(lower), pictureAfter: pictures[lower] || '', audioUri: audioClips[lower] || ''
          };
        }
      }
    }
    var pat = detectPhonicsPattern(lower);
    var anchorCands = (pat && PATTERN_ANCHORS[pat]) ? PATTERN_ANCHORS[pat].filter(function (c) { return c !== lower; }) : [];
    if (pat && anchorCands.length) {
      var patAnchor = shuffle(anchorCands, rng)[0];
      var patDistractors = [], seenP = Object.create(null); seenP[lower] = true; seenP[patAnchor] = true;
      var tryAddNonPat = function (cand) {
        var ck = String(cand || '').trim().toLowerCase();
        if (!ck || seenP[ck] || patDistractors.length >= 3 || wordHasPhonicsPattern(ck, pat)) return;
        seenP[ck] = true; patDistractors.push(ck);
      };
      shuffle(Array.isArray(allWords) ? allWords : [], rng).forEach(tryAddNonPat);
      shuffle(REAL_WORD_BANK, rng).forEach(tryAddNonPat);
      if (patDistractors.length === 3) {
        var patTokMatch = /^(?:Digraph|Trigraph|Vowel team|R-controlled|Diphthong|Silent letter|Consonant team)\s+([a-z]{2,4})\b/i.exec(pat);
        return {
          activity: 'pattern_match', scene: 'meadow', word: lower, target: lower, anchorWord: patAnchor, sharedPattern: pat, highlightPart: patTokMatch ? patTokMatch[1].toLowerCase() : '', matchKind: 'pattern',
          masked: patAnchor + '  \u2194  ___', choices: shuffle([lower].concat(patDistractors), rng),
          prompt: 'Which meadow blossom shares the ' + pat + ' pattern with "' + patAnchor + '"?',
          hint: 'Look closely at the spelling pattern inside "' + patAnchor + '" (' + pat + ').',
          charm: categoryForWord(lower), pictureAfter: pictures[lower] || '', audioUri: audioClips[lower] || ''
        };
      }
    }
    return null;
  }

  function buildMeadowVocabTrial(entry, allEntries, rng, ctx) {
    if (ctx && ctx.classicMechanics) return null;
    if (!entry || entry.spellingOnly || !entry.blank || String(entry.blank).indexOf('___') < 0) return null;
    var others = vocabAlternatives(entry, allEntries, rng);
    if (!Array.isArray(others) || others.length < 1) return null;
    var pictures = (ctx && ctx.pictures) || Object.create(null);
    var audioClips = (ctx && ctx.audioClips) || Object.create(null);
    return {
      activity: 'vocab_context', scene: 'meadow', word: entry.word, masked: entry.blank, target: entry.word,
      choices: shuffle([entry.word].concat(others.map(function (o) { return o.word; })), rng),
      prompt: 'Which word fits this sentence?',
      hint: 'Meaning clue: ' + entry.def, vocabDef: entry.def, vocabBlank: entry.blank,
      charm: categoryForWord(entry.word), pictureAfter: pictures[entry.word] || '', audioUri: audioClips[entry.word] || ''
    };
  }

  function formatFamilyEq(a, op, b, ans) {
    var sym = op === '*' ? ' \u00d7 ' : (op === '/' ? ' \u00f7 ' : (op === '-' ? ' \u2212 ' : ' + '));
    return a + sym + b + ' = ' + ans;
  }

  function buildMeadowMathTrial(fact, allFacts, rng, ctx) {
    if (ctx && ctx.classicMechanics) return null;
    if (!fact || fact.a <= 0 || fact.b <= 0 || fact.answer <= 0) return null;
    var audioClips = (ctx && ctx.audioClips) || Object.create(null);
    var hiveEquation = formatFamilyEq(fact.a, fact.op, fact.b, fact.answer);
    var targetPartner, familyEqs = Object.create(null);
    familyEqs[hiveEquation] = true;
    if (fact.op === '+') {
      targetPartner = formatFamilyEq(fact.answer, '-', fact.b, fact.a);
      familyEqs[formatFamilyEq(fact.b, '+', fact.a, fact.answer)] = true;
      familyEqs[formatFamilyEq(fact.answer, '-', fact.a, fact.b)] = true;
      familyEqs[targetPartner] = true;
    } else if (fact.op === '-') {
      targetPartner = formatFamilyEq(fact.answer, '+', fact.b, fact.a);
      familyEqs[formatFamilyEq(fact.b, '+', fact.answer, fact.a)] = true;
      familyEqs[formatFamilyEq(fact.a, '-', fact.answer, fact.b)] = true;
      familyEqs[targetPartner] = true;
    } else if (fact.op === '*') {
      targetPartner = formatFamilyEq(fact.answer, '/', fact.a, fact.b);
      familyEqs[formatFamilyEq(fact.b, '*', fact.a, fact.answer)] = true;
      familyEqs[formatFamilyEq(fact.answer, '/', fact.b, fact.a)] = true;
      familyEqs[targetPartner] = true;
    } else if (fact.op === '/') {
      targetPartner = formatFamilyEq(fact.b, '*', fact.answer, fact.a);
      familyEqs[formatFamilyEq(fact.answer, '*', fact.b, fact.a)] = true;
      familyEqs[formatFamilyEq(fact.a, '/', fact.answer, fact.b)] = true;
      familyEqs[targetPartner] = true;
    } else return null;
    var distractors = [], seenEq = Object.create(null);
    Object.keys(familyEqs).forEach(function (k) { seenEq[k] = true; });
    var addDistractor = function (eq) { if (!eq || seenEq[eq] || distractors.length >= 3) return; seenEq[eq] = true; distractors.push(eq); };
    var invOp = fact.op === '+' ? '-' : (fact.op === '-' ? '+' : (fact.op === '*' ? '/' : '*'));
    var shifts = [1, 2, -1, 3, -2, 4];
    if (invOp === '-') {
      shifts.forEach(function (delta) {
        var na = fact.answer + delta, nb = fact.b, nr = na - nb;
        if (na > nb && nr > 0) addDistractor(formatFamilyEq(na, '-', nb, nr));
        var nb2 = fact.b + delta, nr2 = fact.answer - nb2;
        if (nb2 > 0 && nr2 > 0) addDistractor(formatFamilyEq(fact.answer, '-', nb2, nr2));
      });
    } else if (invOp === '+') {
      shifts.forEach(function (delta) {
        var na = fact.answer + delta, nb = fact.b;
        if (na > 0 && nb > 0) addDistractor(formatFamilyEq(na, '+', nb, na + nb));
        var nb2 = fact.b + delta;
        if (nb2 > 0) addDistractor(formatFamilyEq(fact.answer, '+', nb2, fact.answer + nb2));
      });
    } else if (invOp === '/') {
      shifts.forEach(function (delta) {
        var nb = fact.b + delta;
        if (nb > 0 && fact.a > 0) addDistractor(formatFamilyEq(fact.a * nb, '/', fact.a, nb));
        var na = fact.a + delta;
        if (na > 0 && fact.b > 0) addDistractor(formatFamilyEq(na * fact.b, '/', na, fact.b));
      });
    } else if (invOp === '*') {
      shifts.forEach(function (delta) {
        var nb = fact.b + delta;
        if (nb > 0 && fact.answer > 0) addDistractor(formatFamilyEq(nb, '*', fact.answer, nb * fact.answer));
        var nc = fact.answer + delta;
        if (nc > 0 && fact.b > 0) addDistractor(formatFamilyEq(fact.b, '*', nc, fact.b * nc));
      });
    }
    if (distractors.length < 3) return null;
    var nums = [fact.a, fact.b, fact.answer].sort(function (x, y) { return x - y; });
    return {
      activity: 'math_family', scene: 'meadow', word: fact.expr, masked: hiveEquation, hiveEquation: hiveEquation, target: targetPartner,
      choices: shuffle([targetPartner].concat(distractors.slice(0, 3)), rng),
      prompt: 'Which blossom belongs to the same fact family as ' + hiveEquation + '?',
      hint: 'Check which blossom uses the exact same three numbers (' + nums.join(', ') + ') in an inverse fact.',
      charm: 'flower', audioUri: audioClips[fact.expr.toLowerCase()] || ''
    };
  }

  function generateNonWordFoils(word, realSet, rng) {
    var lower = String(word || '').trim().toLowerCase();
    if (!lower || lower.length < 3 || !/^[a-z]+$/.test(lower)) return [];
    var candidates = [], seen = Object.create(null); seen[lower] = true;
    var addCand = function (cand) {
      if (!cand || cand.length < 2 || cand.length > 20 || !/^[a-z]+$/.test(cand) || seen[cand] || realSet[cand] || BAD_ONSET_RE.test(cand) || /(.)\1\1/.test(cand)) return;
      seen[cand] = true; candidates.push(cand);
    };
    ORTHO_SWAPS.forEach(function (rule) {
      var idx = lower.indexOf(rule[0]);
      if (idx >= 0) rule[1].forEach(function (to) { addCand(lower.slice(0, idx) + to + lower.slice(idx + rule[0].length)); });
    });
    if (lower.length >= 4 && /[^e]e$/.test(lower)) {
      addCand(lower.slice(0, -1) + 'ee');
      addCand(lower.slice(0, -2) + lower.charAt(lower.length - 2) + lower.charAt(lower.length - 2) + 'e');
    }
    var lastCh = lower.charAt(lower.length - 1);
    if (/[bcdfgklmnprstvz]/.test(lastCh) && lower.charAt(lower.length - 2) !== lastCh) {
      addCand(lower + lastCh);
      if (/[aeiou]/.test(lower.charAt(lower.length - 2))) addCand(lower + 'e');
    }
    var letterSwaps = { c: ['k', 's'], k: ['c', 'ck'], s: ['z', 'c'], f: ['v', 'ph'], j: ['g', 'dge'], g: ['j', 'k'], p: ['b'], t: ['d'], b: ['p'], d: ['t'] };
    for (var i = 0; i < lower.length; i++) {
      var ch = lower.charAt(i);
      if (letterSwaps[ch]) letterSwaps[ch].forEach(function (alt) { addCand(lower.slice(0, i) + alt + lower.slice(i + 1)); });
    }
    var vowels = ['a', 'e', 'i', 'o', 'u'];
    for (var vi = 0; vi < lower.length; vi++) {
      var vch = lower.charAt(vi);
      if (vowels.indexOf(vch) >= 0) {
        vowels.forEach(function (altV) { if (altV !== vch) addCand(lower.slice(0, vi) + altV + lower.slice(vi + 1)); });
        if (vi + 1 < lower.length && vowels.indexOf(lower.charAt(vi + 1)) < 0) addCand(lower.slice(0, vi + 1) + (vch === 'e' ? 'a' : 'e') + lower.slice(vi + 1));
      }
    }
    return shuffle(candidates, rng).slice(0, 3);
  }

  function buildLighthousePhonicsTrial(w, idx, allWords, rng, ctx) {
    if (ctx && (ctx.classicMechanics || ctx.meanings)) return null;
    if (idx % 2 === 0) return null;
    var lower = String(w || '').trim().toLowerCase();
    if (!lower || !/^[a-z]{3,}$/.test(lower)) return null;
    var foils = generateNonWordFoils(lower, buildRealWordLookup(allWords), rng);
    if (foils.length < 3) return null;
    var audioClips = (ctx && ctx.audioClips) || Object.create(null);
    var hasAud = !!(audioClips[lower] && safeAudioUri(audioClips[lower]));
    var prompt = hasAud ? 'Listen and pick the real spelling.'
      : (WORD_CLUES[lower] ? ('Pick the real spelling: ' + WORD_CLUES[lower] + '.') : 'Pick the real spelling.');
    return {
      activity: 'star_spell', scene: 'lighthouse', word: lower, target: lower, choices: shuffle([lower].concat(foils), rng),
      prompt: prompt, hint: 'Check every letter from left to right. Only one choice is the real spelling.',
      charm: 'star', audioUri: audioClips[lower] || ''
    };
  }

  function buildLighthouseVocabTrial(entry, allEntries, rng, ctx) {
    if (ctx && ctx.classicMechanics) return null;
    if (!entry || entry.spellingOnly || entry.meaningOnly) return null;
    var key = String(entry.word || '').trim().toLowerCase();
    var std = VOCAB_BY_WORD[key];
    if (!std || std.def !== entry.def) return null;
    var scen = VOCAB_SCENARIOS[key];
    if (!scen || !scen.correct || !Array.isArray(scen.foils) || scen.foils.length < 2) return null;
    var audioClips = (ctx && ctx.audioClips) || Object.create(null);
    return {
      activity: 'vocab_apply', scene: 'lighthouse', word: entry.word, target: scen.correct,
      choices: shuffle([scen.correct].concat(scen.foils.slice(0, 3)), rng),
      prompt: 'Which trail note uses "' + entry.word + '" accurately?',
      hint: 'Remember: "' + entry.word + '" means ' + entry.def + '.',
      vocabDef: entry.def, vocabBlank: entry.blank, charm: categoryForWord(entry.word), audioUri: audioClips[entry.word] || ''
    };
  }

  function buildLighthouseMathTrial(fact, idx, allFacts, rng, ctx) {
    if (ctx && ctx.classicMechanics) return null;
    if (idx % 2 === 0 || !fact || fact.a <= 0 || fact.b <= 0 || fact.answer <= 0) return null;
    var masked, targetVal, missingSlot, hint;
    if (fact.op === '+') { masked = fact.a + ' + ___ = ' + fact.answer; targetVal = fact.b; missingSlot = 'b'; hint = 'Think: ' + fact.a + ' plus what number equals ' + fact.answer + '?'; }
    else if (fact.op === '-') { masked = fact.a + ' \u2212 ___ = ' + fact.answer; targetVal = fact.b; missingSlot = 'b'; hint = 'Think: what number taken from ' + fact.a + ' leaves ' + fact.answer + '?'; }
    else if (fact.op === '*') { masked = '___ \u00d7 ' + fact.b + ' = ' + fact.answer; targetVal = fact.a; missingSlot = 'a'; hint = 'Think: how many groups of ' + fact.b + ' equal ' + fact.answer + '?'; }
    else if (fact.op === '/') { masked = fact.a + ' \u00f7 ___ = ' + fact.answer; targetVal = fact.b; missingSlot = 'b'; hint = 'Think: ' + fact.answer + ' times what number equals ' + fact.a + '?'; }
    else return null;
    if (!Number.isInteger(targetVal) || targetVal <= 0) return null;
    var distractors = [], seen = Object.create(null); seen[String(targetVal)] = true;
    var deltas = shuffle([1, -1, 2, -2, 3, -3, 4, 5], rng);
    for (var i = 0; i < deltas.length && distractors.length < 3; i++) {
      var cand = targetVal + deltas[i];
      if (cand > 0 && !seen[String(cand)]) { seen[String(cand)] = true; distractors.push(String(cand)); }
    }
    var fallback = targetVal + 6;
    while (distractors.length < 3) { if (!seen[String(fallback)]) { seen[String(fallback)] = true; distractors.push(String(fallback)); } fallback += 1; }
    var audioClips = (ctx && ctx.audioClips) || Object.create(null);
    return {
      activity: 'math_missing', scene: 'lighthouse', word: fact.expr, masked: masked, target: String(targetVal), missingSlot: missingSlot,
      choices: shuffle([String(targetVal)].concat(distractors), rng),
      prompt: 'Shine the beacon: what number fits ' + masked + '?', hint: hint, charm: 'star', audioUri: audioClips[fact.expr.toLowerCase()] || ''
    };
  }

  function buildBiomeRetryNote(trial, chosenStr, plankRetry) {
    if (!trial || !trial.activity) return '';
    if (plankRetry) {
      var recap = 'You chose ' + plankRetry.parts.join(' · ') + '. ';
      if (!plankRetry.at) return recap + 'Check spot 1. ' + (trial.hint || '');
      var fits = plankRetry.at === 1 ? 'Your first plank fits.' : 'Your first ' + plankRetry.at + ' planks fit.';
      return recap + fits + ' Check spot ' + (plankRetry.at + 1) + '.';
    }
    if (trial.activity === 'math_bridge') return 'Try hopping to the friendly ten first. ' + (trial.hint || '');
    if (trial.activity === 'pattern_match') return 'Compare "' + chosenStr + '" with "' + (trial.anchorWord || '') + '". ' + (trial.hint || '');
    if (trial.activity === 'vocab_context') return 'Read the sentence with "' + chosenStr + '" in the blank \u2014 does it match the clue? ' + (trial.hint || '');
    if (trial.activity === 'math_family') return 'Check the three numbers in "' + chosenStr + '". ' + (trial.hint || '');
    if (trial.activity === 'star_spell') return '"' + chosenStr + '" has a letter off \u2014 look closely at each sound spelling in the four choices.';
    if (trial.activity === 'vocab_apply') return 'Check how "' + trial.word + '" is used in that note. ' + (trial.hint || '');
    if (trial.activity === 'math_missing') {
      var filled = trial.masked ? trial.masked.replace('___', chosenStr) : chosenStr;
      return 'Testing ' + filled + ' does not balance. ' + (trial.hint || '');
    }
    return '';
  }

  function computeNextAdventureSuggestion(cottage, run, offlineStudent, opts) {
    var d = opts || {};
    var st = normalizeCottageObj(cottage);
    var visited = st.visitedStops || Object.create(null);
    var completedRoutes = Array.isArray(st.completedRoutes) ? st.completedRoutes : [];
    var completedStories = Array.isArray(st.completedStories) ? st.completedStories : [];
    var unvisitedStops = SCENE_ARCHETYPES.filter(function (id) { return !(Number(visited[id]) > 0); });
    var tricky = typeof d.collectTricky === 'function' ? d.collectTricky(st, run, !!offlineStudent) : { total: 0 };
    var trickyTotal = Number(tricky && tricky.total) || 0;
    if (trickyTotal > 0) {
      if (!offlineStudent && unvisitedStops.length > 0) {
        var targetStop = unvisitedStops[0];
        var tPick = pickPathwayForStop(targetStop, completedRoutes, run && run.route);
        var tShort = SCENE_SHORT_LABELS[targetStop] || targetStop;
        return {
          kind: 'tricky-stop', badge: 'Next Adventure', title: 'Revisit tricky words via ' + tShort,
          detail: trickyTotal + ' tricky ' + (trickyTotal === 1 ? 'item' : 'items') + ' ready to master while exploring ' + ((LANDMARK_LORE[targetStop] && LANDMARK_LORE[targetStop].title) || tShort) + '.',
          actionLabel: 'Walk via ' + tShort, stopId: targetStop, routeKey: tPick.key, route: tPick.stops, focusTricky: true
        };
      }
      return { kind: 'tricky-review', badge: 'Next Adventure', title: 'Revisit ' + trickyTotal + ' tricky ' + (trickyTotal === 1 ? 'item' : 'items'), detail: 'Practice your review words to clear them from your Trail Journal.', actionLabel: 'Open Tricky Words', focusTricky: true };
    }
    if (!offlineStudent) {
      var doneRouteSet = Object.create(null);
      completedRoutes.forEach(function (k) { doneRouteSet[k] = true; });
      var chosenKey = '', discoveredStop = '';
      if (unvisitedStops.length) {
        for (var ui = 0; ui < PATHWAY_CYCLE.length; ui++) {
          var candKey = PATHWAY_CYCLE[ui];
          if (doneRouteSet[candKey]) continue;
          var cParts = candKey.split('-');
          for (var si = 0; si < cParts.length; si++) {
            if (unvisitedStops.indexOf(cParts[si]) >= 0) { chosenKey = candKey; discoveredStop = cParts[si]; break; }
          }
          if (chosenKey) break;
        }
      }
      if (!chosenKey) chosenKey = pickNextUnwalkedPathway(completedRoutes, run && run.route);
      if (chosenKey) {
        var parts = chosenKey.split('-');
        var shortPath = parts.map(function (id) { return SCENE_SHORT_LABELS[id] || id; }).join(' \u2192 ');
        var pName = getPathwayName(chosenKey);
        return {
          kind: 'unwalked-pathway', badge: discoveredStop ? 'New Landmark' : 'New Pathway', title: 'Walk ' + pName,
          detail: discoveredStop ? ('Discover ' + ((LANDMARK_LORE[discoveredStop] && LANDMARK_LORE[discoveredStop].title) || discoveredStop) + ' along ' + shortPath + '.') : ('Try an unwalked trail: ' + shortPath + '.'),
          actionLabel: 'Walk this pathway', stopId: discoveredStop || parts[0], routeKey: chosenKey, route: parts
        };
      }
      var bestVisitor = null, bestEp = 4;
      for (var vi = 0; vi < VILLAGE_VISITORS.length; vi++) {
        var v = VILLAGE_VISITORS[vi], epNum = getVisitorEpisode(v.id, st).episode;
        if (epNum < 3 && epNum < bestEp) { bestEp = epNum; bestVisitor = v; }
      }
      if (bestVisitor) {
        return {
          kind: 'neighbor-episode', badge: 'Neighbor Story', title: 'Help ' + bestVisitor.name + ' (Episode ' + (bestEp + 1) + ')',
          detail: 'Complete another errand with ' + bestVisitor.name.split(' ')[0] + ' to unlock their next chapter.',
          actionLabel: 'Walk with ' + bestVisitor.name.split(' ')[0], visitorId: bestVisitor.id, nextEpisode: bestEp + 1
        };
      }
    }
    var bookTotal = Number(d.bookTotal) || Object.keys(TRAIL_BOOKS).length;
    var soundTotal = Number(d.soundTotal) || Object.keys(SOUND_STORIES).length;
    var listenTotal = Number(d.listenTotal) || LISTENING_TASKS.length;
    var booksDone = countCompletedByPrefix(st, 'book:');
    var soundDone = countCompletedByPrefix(st, 'sound:');
    var listenDone = countCompletedByPrefix(st, 'listen:');
    if (booksDone < bookTotal) return { kind: 'reading-island', badge: 'Reading Shelf', title: 'Read a Trail Storybook', detail: booksDone + ' of ' + bookTotal + ' neighbor storybooks finished.', actionLabel: 'Open Storybooks', islandId: 'books' };
    if (soundDone < soundTotal && (!offlineStudent || d.hasSoundBooks)) return { kind: 'reading-island', badge: 'Reading Shelf', title: 'Try a Magic-Pencil Sound Story', detail: soundDone + ' of ' + soundTotal + ' sound stories finished.', actionLabel: 'Open Sound Stories', islandId: 'sound' };
    if (listenDone < listenTotal && (!offlineStudent || d.hasAssignedListening)) return { kind: 'reading-island', badge: 'Reading Shelf', title: 'Visit the Listening Library', detail: listenDone + ' of ' + listenTotal + ' listening activities finished.', actionLabel: 'Open Listening Library', islandId: 'listen' };
    return { kind: 'grand-celebration', badge: 'Valley Explorer', title: 'Explore your Valley Progress Map', detail: 'All suggested adventures complete \u2014 pick any favorite pathway or craft another keepsake!', actionLabel: 'Open Valley Map', openMap: true };
  }

  function buildTrailMeta(runState, cottageState) {
    var rs = runState && typeof runState === 'object' ? runState : {};
    var run = rs.run && typeof rs.run === 'object' ? rs.run : {};
    var recs = Array.isArray(rs.records) ? rs.records : [];
    var route = Array.isArray(run.route) ? run.route.filter(function (s) { return SCENE_ARCHETYPES.indexOf(s) >= 0; }).slice(0, 3) : [];
    var routeKey = normalizeRouteKey(route);
    var pathwayName = routeKey ? getPathwayName(routeKey) : (route.length ? route.map(function (s) { return SCENE_SHORT_LABELS[s] || s; }).join(' \u2192 ') : '');
    var visitorId = cleanStr((run.visitor && run.visitor.id) || '', 24);
    var episode = run.episodeInfo ? run.episodeInfo.episode : (visitorId && cottageState ? getVisitorEpisode(visitorId, cottageState).episode : 1);
    return Object.assign(trailReadout(recs, run.subject), {
      route: route, visitorId: visitorId, episode: episode, pathwayName: cleanStr(pathwayName, 80),
      skill: cleanStr(run.skill, 64), pathway: cleanStr(run.pathway, 32), step: cleanStr(run.step, 8),
      branchId: cleanStr(run.branchId, 40), prediction: cleanStr(run.prediction, 72), evidence: cleanStr(run.evidence, 72),
      phrases: (run.phrases || []).slice(),
      cpaFade: !!(rs.cpaFade || (run && run.cpaFade))
    });
  }

  function buildStop2Scene(subject, stop2Id, sliceItems, allItems, rng, ctx) {
    var pictures = (ctx && ctx.pictures) || Object.create(null);
    var audioClips = (ctx && ctx.audioClips) || Object.create(null);
    if (subject === 'math') {
      if (stop2Id === 'garden' || stop2Id === 'meadow') {
        var isMeadowM = stop2Id === 'meadow';
        return {
          id: stop2Id,
          title: isMeadowM ? NEW_STOP_META.meadow.title : 'Orchard Basket Harvest',
          subtitle: isMeadowM ? NEW_STOP_META.meadow.subtitles.math : 'Pick the orchard basket matching each math total.',
          trials: sliceItems.map(function (f) {
            if (isMeadowM) {
              var meadowM = buildMeadowMathTrial(f, allItems, rng, ctx);
              if (meadowM) return meadowM;
            }
            return {
              activity: 'math_rehearsal', scene: stop2Id, word: f.expr, target: f.answerText,
              choices: shuffle([f.answerText].concat(makeMathDistractors(f, rng)), rng),
              prompt: isMeadowM ? ('Pick the meadow blossom that equals ' + f.expr + '.') : ('Pick the harvest apple that equals ' + f.expr + '.'),
              hint: 'Double-check ' + f.expr + '.',
              charm: isMeadowM ? 'flower' : 'food',
              audioUri: audioClips[f.expr.toLowerCase()] || ''
            };
          })
        };
      }
      var aroundTen = function (f) { return f.answer < 10 ? 'lt10' : (f.answer === 10 ? 'eq10' : 'gt10'); };
      var parity = function (f) { return f.answer % 2 === 0 ? 'even' : 'odd'; };
      var mBins = [{ id: 'lt10', label: 'Less than 10', test: function (f) { return f.answer < 10; } }, { id: 'eq10', label: 'Makes 10', test: function (f) { return f.answer === 10; } }, { id: 'gt10', label: 'More than 10', test: function (f) { return f.answer > 10; } }];
      var activeM = mBins.filter(function (b) { return sliceItems.some(b.test); });
      var allOps = sliceItems.map(function (f) { return f.op; });
      var sameOp = allOps.length && allOps.every(function (op) { return op === allOps[0]; }) ? allOps[0] : '';
      var parityWord = sameOp === '/' ? 'quotient' : (sameOp === '*' ? 'product' : (sameOp === '-' ? 'difference' : 'answer'));
      var parityMixed = sliceItems.some(function (f) { return f.answer % 2 === 0; }) && sliceItems.some(function (f) { return f.answer % 2 !== 0; });
      var split25 = sameOp === '*' && sliceItems.some(function (f) { return f.answer <= 25; }) && sliceItems.some(function (f) { return f.answer > 25; });
      var firstSplit = sliceItems.some(function (f) { return f.a <= 5; }) && sliceItems.some(function (f) { return f.a > 5; });
      var defs, pickBinId, makeBinHint;
      if (activeM.length >= 2) {
        defs = activeM.map(function (b) { return { id: b.id, label: b.label }; });
        pickBinId = aroundTen;
        makeBinHint = function (f) { return 'Work out ' + f.expr + ' first, then decide which dock bin fits that ' + parityWord + '.'; };
      } else if (split25) {
        defs = [{ id: 'le25', label: '25 or less' }, { id: 'gt25', label: 'More than 25' }];
        pickBinId = function (f) { return f.answer <= 25 ? 'le25' : 'gt25'; };
        makeBinHint = function (f) { return 'Estimate or multiply ' + f.expr + ' — is the product 25 or less, or more than 25?'; };
      } else if (parityMixed) {
        defs = [{ id: 'even', label: 'Even ' + parityWord }, { id: 'odd', label: 'Odd ' + parityWord }];
        pickBinId = parity;
        makeBinHint = function (f) { return 'Work out ' + f.expr + ' first, then decide which dock bin fits that ' + parityWord + '.'; };
      } else if (firstSplit) {
        defs = [{ id: 'a-le5', label: 'Starts with 5 or less' }, { id: 'a-gt5', label: 'Starts with 6 or more' }];
        pickBinId = function (f) { return f.a <= 5 ? 'a-le5' : 'a-gt5'; };
        makeBinHint = function (f) { return 'Look at the first number in ' + f.expr + ' — is it 5 or less, or 6 or more?'; };
      } else {
        defs = [{ id: 'even', label: 'Even ' + parityWord }, { id: 'odd', label: 'Odd ' + parityWord }];
        pickBinId = parity;
        makeBinHint = function (f) { return 'Work out ' + f.expr + ' first, then decide which dock bin fits that ' + parityWord + '.'; };
      }
      return {
        id: 'crates', title: 'Harbor Crate Dock', subtitle: 'Load each crate into the right dock bin.', bins: defs,
        trials: sliceItems.map(function (f) {
          return { activity: 'math_rehearsal', scene: 'crates', word: f.expr, target: pickBinId(f), choices: defs.map(function (b) { return b.id; }), prompt: 'Sort crate "' + f.expr + '" into the matching bin.', hint: makeBinHint(f), charm: 'lamp', audioUri: audioClips[f.expr.toLowerCase()] || '' };
        })
      };
    }
    if (subject === 'vocab') {
      var vBins = ctx && ctx.vBins;
      if (stop2Id === 'garden' || stop2Id === 'meadow') {
        var isMeadowV = stop2Id === 'meadow';
        return {
          id: stop2Id,
          title: isMeadowV ? NEW_STOP_META.meadow.title : 'Orchard Basket Harvest',
          subtitle: isMeadowV ? NEW_STOP_META.meadow.subtitles.vocab : 'Harvest the matching meaning for each orchard word.',
          trials: sliceItems.map(function (e) {
            if (isMeadowV) {
              var meadowV = buildMeadowVocabTrial(e, allItems, rng, ctx);
              if (meadowV) return meadowV;
            }
            var others = vocabAlternatives(e, allItems, rng);
            return {
              activity: 'vocab_meaning', scene: stop2Id, word: e.word, target: e.def,
              choices: shuffle([e.def].concat(others.map(function (o) { return o.def; })), rng),
              prompt: isMeadowV ? ('Gather the meaning blossom for "' + e.word + '".') : ('Harvest the meaning for "' + e.word + '".'),
              hint: 'Sentence clue: ' + e.blank, vocabDef: e.def, vocabBlank: e.blank, charm: categoryForWord(e.word),
              pictureAfter: pictures[e.word] || '', audioUri: audioClips[e.word] || ''
            };
          })
        };
      }
      if (!vBins) {
        return {
          id: 'crates', title: 'Harbor Crate Dock', subtitle: 'Choose the label that fits the word on each crate.',
          trials: sliceItems.map(function (e) {
            var others = vocabAlternatives(e, allItems, rng);
            return { activity: 'vocab_meaning', scene: 'crates', word: e.word, target: e.def, choices: shuffle([e.def].concat(others.map(function (o) { return o.def; })), rng), prompt: 'Which label fits this crate?', hint: 'Read the sentence and test a meaning in place of the word.', vocabDef: e.def, vocabBlank: e.blank, charm: categoryForWord(e.word), pictureAfter: pictures[e.word] || '', audioUri: audioClips[e.word] || '' };
          })
        };
      }
      return {
        id: 'crates', title: 'Harbor Crate Dock', subtitle: 'Sort each vocabulary crate into the matching harbor bin.',
        bins: vBins.map(function (b) { return { id: b.id, label: b.label }; }),
        trials: sliceItems.map(function (e) {
          return { activity: 'vocab_word', scene: 'crates', word: e.word, target: vBins[0].test(e) ? vBins[0].id : vBins[1].id, choices: vBins.map(function (b) { return b.id; }), prompt: 'Sort "' + e.word + '" (' + e.def + ').', hint: 'Read the two labels and decide which bin fits "' + e.word + '".', vocabDef: e.def, vocabBlank: e.blank, charm: categoryForWord(e.word), pictureAfter: pictures[e.word] || '', audioUri: audioClips[e.word] || '' };
        })
      };
    }
    var meanings = !!(ctx && ctx.meanings);
    if (stop2Id === 'garden' || stop2Id === 'meadow') {
      var isMeadowP = stop2Id === 'meadow';
      var clueNoun = isMeadowP ? 'blossom' : 'apple';
      return {
        id: stop2Id,
        title: isMeadowP ? NEW_STOP_META.meadow.title : 'Orchard Basket Harvest',
        subtitle: isMeadowP ? NEW_STOP_META.meadow.subtitles.phonics : 'Use the sound clue to pick the matching harvest apple.',
        trials: sliceItems.map(function (w) {
          if (meanings) return makeMeaningTrial(w, stop2Id, rng, pictures, audioClips);
          if (isMeadowP) {
            var meadowP = buildMeadowPhonicsTrial(w, allItems, rng, ctx);
            if (meadowP) return meadowP;
          }
          var hasAud = !!(audioClips[w] && safeAudioUri(audioClips[w]));
          var clueInfo = buildPhonicsClueInfo(w, allItems, rng, clueNoun, hasAud);
          return { activity: 'decoding', scene: stop2Id, word: w, target: w, choices: shuffle([w].concat(makePhonicsDistractors(w, allItems, rng)), rng), prompt: clueInfo.prompt, clueWord: clueInfo.clueWord, swapFrom: clueInfo.swapFrom || '', swapTo: clueInfo.swapTo || '', swapIdx: typeof clueInfo.swapIdx === 'number' ? clueInfo.swapIdx : -1, soundBlendFallback: !!clueInfo.soundBlendFallback, hint: 'This word has ' + splitWordGraphemes(w).length + ' sound parts. Say the clue word slowly, make the swap, and listen for the sound that changed.', charm: categoryForWord(w), pictureAfter: pictures[w] || '', audioUri: audioClips[w] || '' };
        })
      };
    }
    var sortBins = (ctx && ctx.sortBins) || detectPhonicsSortBins(allItems);
    return {
      id: 'crates', title: 'Harbor Crate Dock', subtitle: 'Sort each wooden word crate into the matching harbor bin.',
      bins: sortBins.map(function (b) { return { id: b.id, label: b.label }; }),
      trials: sliceItems.map(function (w) {
        var matched = sortBins[sortBins.length - 1];
        for (var i = 0; i < sortBins.length; i++) if (sortBins[i].test(w)) { matched = sortBins[i]; break; }
        return { activity: 'sound_sort', scene: 'crates', word: w, target: matched.id, choices: sortBins.map(function (b) { return b.id; }), prompt: 'Sort "' + w + '" into the matching crate bin.', hint: 'Look closely at the spelling pattern inside "' + w + '" and compare it to each bin label.', charm: categoryForWord(w), pictureAfter: pictures[w] || '', audioUri: audioClips[w] || '' };
      })
    };
  }

  function buildStop3Scene(subject, stop3Id, sliceItems, allItems, rng, ctx) {
    var s3Id = stop3Id === 'lighthouse' ? 'lighthouse' : 'lantern';
    var isLight = s3Id === 'lighthouse';
    var pictures = (ctx && ctx.pictures) || Object.create(null);
    var audioClips = (ctx && ctx.audioClips) || Object.create(null);
    if (subject === 'math') {
      return {
        id: s3Id,
        title: isLight ? NEW_STOP_META.lighthouse.title : 'Lantern Signpost & Campfire',
        subtitle: isLight ? NEW_STOP_META.lighthouse.subtitles.math : 'Finish the final lantern posts (plus any satchel firm-up items).',
        trials: sliceItems.map(function (f, i) {
          if (isLight) {
            var lightM = buildLighthouseMathTrial(f, i, allItems, rng, ctx);
            if (lightM) return lightM;
          }
          return {
            activity: 'math_rehearsal', scene: s3Id, word: f.expr, masked: f.expr + ' = ___', target: f.answerText,
            choices: shuffle([f.answerText].concat(makeMathDistractors(f, rng)), rng),
            prompt: (isLight ? 'Light the beacon: ' : 'Light the lantern: ') + f.expr + ' = ?',
            hint: 'Double-check your strategy for ' + f.expr + '.',
            charm: isLight ? 'star' : 'lamp', audioUri: audioClips[f.expr.toLowerCase()] || ''
          };
        })
      };
    }
    if (subject === 'vocab') {
      return {
        id: s3Id,
        title: isLight ? NEW_STOP_META.lighthouse.title : 'Lantern Signpost & Campfire',
        subtitle: isLight ? NEW_STOP_META.lighthouse.subtitles.vocab : 'Choose the best word to complete each signpost sentence.',
        trials: sliceItems.map(function (e) {
          if (isLight) {
            var lightV = buildLighthouseVocabTrial(e, allItems, rng, ctx);
            if (lightV) return lightV;
          }
          var others = vocabAlternatives(e, allItems, rng);
          return {
            activity: 'vocab_blank', scene: s3Id, word: e.word, masked: e.blank, target: e.word,
            choices: shuffle([e.word].concat(others.map(function (o) { return o.word; })), rng),
            prompt: isLight ? 'Which word fits the lighthouse blank?' : 'Which word fits the signpost blank?',
            hint: 'Meaning clue: ' + e.def, vocabDef: e.def, vocabBlank: e.blank, charm: categoryForWord(e.word), audioUri: audioClips[e.word] || ''
          };
        })
      };
    }
    var meanings = !!(ctx && ctx.meanings);
    var focusStudy = ctx && ctx.focusStudy;
    return {
      id: s3Id,
      title: isLight ? NEW_STOP_META.lighthouse.title : 'Lantern Signpost & Campfire',
      subtitle: isLight ? NEW_STOP_META.lighthouse.subtitles.phonics : 'Complete the signs and listen for matching sounds.',
      trials: sliceItems.map(function (w, i) {
        if (meanings) return makeMeaningTrial(w, s3Id, rng, pictures, audioClips);
        if (isLight) {
          var lightP = buildLighthousePhonicsTrial(w, i, allItems, rng, ctx);
          if (lightP) return lightP;
        }
        var hasAud = !!(audioClips[w] && safeAudioUri(audioClips[w]));
        var rhyming = focusStudy && PHONICS_STUDIES[focusStudy].rhyme;
        var tr = ((rhyming || i % 2) && makeSoundMatch(w, allItems, rng)) || makeVerbTrial(w, focusStudy, rng) ||
          makeMissingGraphemeTrial(w, rng, allItems, hasAud, s3Id);
        tr.scene = s3Id;
        tr.audioUri = audioClips[w] || '';
        return tr;
      })
    };
  }

  function postProcessTrailScene(scene, subject, ctx) {
    var focusStudy = ctx && ctx.focusStudy;
    var meanings = !!(ctx && ctx.meanings);
    var entries = ctx && ctx.entries;
    var pictures = (ctx && ctx.pictures) || Object.create(null);
    if ((focusStudy === 'addingIng' || focusStudy === 'verbPairs') && isStop3(scene.id)) {
      scene.subtitle = focusStudy === 'addingIng' ? 'Use the base word to spell each new word.' : 'Build a new word or listen for the same ending.';
    }
    if (meanings) scene.subtitle = scene.id === 'crates' ? 'Sort each word by what it means in the sentence.' : 'Listen and read. Use the meaning to choose between words that sound alike.';
    scene.trials.forEach(function (trial) {
      if (subject === 'math' && scene.id !== 'train' && trial.activity === 'math_rehearsal') {
        var isFirstNumBin = scene.id === 'crates' && Array.isArray(scene.bins) && scene.bins.some(function (b) { return b.id === 'a-le5' || b.id === 'a-gt5'; });
        if (!isFirstNumBin) {
          trial.hint = mathStrategy(parseMathFact(trial.word)) + (scene.id === 'crates' ? ' Then compare the result with the bin labels.' : '');
        }
      }
      if (trial.activity === 'decoding' && !trial.meaningPair) {
        trial.hint = phonicsHint(trial.word, trial);
        if (!trial.audioUri && !soundTiles(trial.word).length && !WORD_CLUES[trial.word]) {
          trial.prompt = 'Listen to the letter names and choose the matching spelling.';
        }
      }
      if (trial.activity === 'blending' && !soundTiles(trial.word).length) {
        trial.prompt = 'Read the letters in order and choose the matching word car.';
        trial.hint = 'Check the beginning, middle and end against the spelling on the engine.';
      }
      if (trial.activity === 'sound_sort') {
        var pattern = PHONICS_STUDIES[trial.target.split('-')[0]];
        if (pattern) trial.hint = pattern.goal;
        if (focusStudy && PHONICS_STUDIES[focusStudy].rhyme) {
          var labels = dockRhymes(focusStudy);
          if (scene.id === 'crates') trial.prompt = rhymeDirection(trial.word);
          trial.rhymeExamples = trial.listenMatch ? trial.choices.slice() : trial.choices.map(function (key) {
            var index = PHONICS_STUDIES[focusStudy].groups.findIndex(function (g) { return key === focusStudy + '-' + g[0]; });
            return labels[index];
          });
        }
        if (scene.id === 'crates' && pattern && (focusStudy === 'addingIng' || focusStudy === 'past' || focusStudy === 'verbPairs')) {
          var form = verbChange(trial.word);
          if (form) {
            trial.baseVerb = form.base;
            trial.prompt = focusStudy === 'addingIng' ? 'Compare “' + form.base + '” with “' + trial.word + '”. What changed?' :
              'Say “' + form.base + '” and “' + trial.word + '”. How does the ending sound?';
          }
        }
        else if (/^(oo|th)-/.test(trial.target)) trial.hint = 'Read the whole word aloud. The same letters can make two sounds. Listen to the sound in this word.';
        else if (/^quiet-/.test(trial.target)) trial.hint = 'Say the word. Track the letters and notice which one you do not hear.';
      }
      if (meanings && scene.id === 'crates') {
        trial.meaningPair = MEANING_PAIRS[trial.word].mate;
        trial.contextLine = TRAIL_LINES[trial.word];
        trial.prompt = 'Where does the marked word belong?';
        trial.hint = MEANING_PAIRS[trial.word].hint;
      }
      if (subject === 'vocab' && entries) {
        var entry = entries.find(function (e) { return e.word === trial.word; });
        if (!entry) return;
        trial.spellingOnly = !!entry.spellingOnly;
        trial.meaningOnly = !!entry.meaningOnly;
        var isBiomeVocab = trial.activity === 'vocab_build' || trial.activity === 'vocab_context' || trial.activity === 'vocab_apply';
        if (!isBiomeVocab && entry.meaningOnly && scene.id === 'train') trial.hint = 'Try putting each choice in a sentence with the clue. Which one makes sense?';
        if (!isBiomeVocab && entry.meaningOnly && isStop3(scene.id)) trial.prompt = entry.spellingOnly ? 'Find the matching spelling.' : 'Choose the word for this meaning.';
        if (!trial.pictureAfter) trial.pictureAfter = pictures[trial.word] || '';
        trial.standardMeaning = !!VOCAB_BY_WORD[entry.word] && VOCAB_BY_WORD[entry.word].def === entry.def;
        trial.standardExample = trial.standardMeaning && VOCAB_BY_WORD[entry.word].blank === entry.blank;
        if (!isBiomeVocab && trial.spellingOnly && trial.activity === 'vocab_meaning') trial.prompt = 'Which spelling clue matches "' + entry.word + '"?';
        if (!isBiomeVocab && trial.spellingOnly && scene.id === 'train') trial.prompt = 'Which rail car matches this spelling clue?';
        if (scene.id === 'crates' && scene.bins) trial.hint = 'Read the two labels. Say how this word fits one rule and check the other rule.';
        if (!isBiomeVocab && trial.meaningOnly && trial.activity === 'vocab_meaning') trial.hint = 'Read the labels, then use the word in a sentence of your own. Try replacing it with each label.';
        if (!isBiomeVocab && trial.spellingOnly) trial.hint = 'Count the letters first. Check the beginning, middle and end against the spelling clue.';
      }
    });
    return scene;
  }

  function rebuildTrailStopScene(runObj, slotIdx, nextStopId, cfg) {
    if (!runObj || (slotIdx !== 1 && slotIdx !== 2)) return null;
    var existing = runObj.scenes && runObj.scenes[slotIdx];
    if (!existing) return null;
    var subject = runObj.subject === 'math' ? 'math' : (runObj.subject === 'vocab' ? 'vocab' : 'phonics');
    var safeCfg = cfg && typeof cfg === 'object' ? cfg : {};
    var classicMechanics = !!(safeCfg.classicMechanics || runObj.classicMechanics);
    var pictures = Object.create(null), audioClips = Object.create(null);
    if (safeCfg.pictures && typeof safeCfg.pictures === 'object') Object.keys(safeCfg.pictures).forEach(function (k) { if (!PROTO_BLOCK[k]) { var u = safeImageUri(safeCfg.pictures[k]); if (u) pictures[k.toLowerCase()] = u; } });
    if (safeCfg.audioClips && typeof safeCfg.audioClips === 'object') Object.keys(safeCfg.audioClips).forEach(function (k) { if (!PROTO_BLOCK[k]) { var a = safeAudioUri(safeCfg.audioClips[k]); if (a) audioClips[k.toLowerCase()] = a; } });
    if (runObj.villageStudy) {
      var stops = runObj.route.slice(); stops[slotIdx] = nextStopId;
      var page = villageScenes(runObj.villageStudy,subject,stops,runObj.words,runObj.seedRaw,pictures,audioClips)[slotIdx];
      return setSceneJob(connectScene(page,runObj.visitor,slotIdx),slotIdx,runObj);
    }
    if (runObj.harborStudy || runObj.harborVocab) {
      var route = runObj.route.slice(); route[slotIdx] = nextStopId;
      var revised = runObj.harborStudy ? harborLabelScenes(route, runObj.words, runObj.seedRaw, pictures, audioClips) :
        harborVocabScenes(route, runObj.seedRaw, pictures, audioClips);
      return setSceneJob(connectScene(revised[slotIdx], runObj.visitor, slotIdx), slotIdx, runObj);
    }
    var sliceWords = (existing.trials || []).filter(function (t) { return !t.firmUp; }).map(function (t) { return t.word; });
    var forkRng = mulberry32(hashSeed(String(runObj.seedRaw || 'wordwright-1') + '-fork-' + slotIdx + '-' + nextStopId));
    var scene, ctx;
    if (subject === 'math') {
      if (trailFraction(sliceWords[0])) return connectScene(fractionScene(nextStopId, slotIdx, sliceWords, forkRng), runObj.visitor, slotIdx);
      var facts = parseMathList(safeCfg.items || safeCfg.words || runObj.words);
      var factByExpr = Object.create(null);
      facts.forEach(function (f) { factByExpr[f.expr] = f; });
      var sliceFacts = sliceWords.map(function (expr) { return factByExpr[expr] || parseMathFact(expr); }).filter(Boolean);
      ctx = { pictures: pictures, audioClips: audioClips, classicMechanics: classicMechanics };
      scene = slotIdx === 1
        ? buildStop2Scene('math', nextStopId, sliceFacts, facts, forkRng, ctx)
        : buildStop3Scene('math', nextStopId, sliceFacts, facts, forkRng, ctx);
    } else if (subject === 'vocab') {
      var entries = parseVocabList(safeCfg.words || safeCfg.items || runObj.words);
      var entryByWord = Object.create(null);
      entries.forEach(function (e) { entryByWord[e.word] = e; });
      var sliceEntries = sliceWords.map(function (w) { return entryByWord[w]; }).filter(Boolean);
      var vBins = vocabSortRules(entries);
      ctx = { pictures: pictures, audioClips: audioClips, vBins: vBins, entries: entries, classicMechanics: classicMechanics };
      scene = slotIdx === 1
        ? buildStop2Scene('vocab', nextStopId, sliceEntries, entries, forkRng, ctx)
        : buildStop3Scene('vocab', nextStopId, sliceEntries, entries, forkRng, ctx);
    } else {
      var words = parseWordsList(safeCfg.words || safeCfg.items || runObj.words);
      var focusStudy = studyId(words);
      var meanings = ['numbers', 'actions', 'nature'].indexOf(focusStudy) >= 0;
      var sortBins = nextStopId === 'crates' ? detectPhonicsSortBins(words) : null;
      ctx = { pictures: pictures, audioClips: audioClips, focusStudy: focusStudy, meanings: meanings, sortBins: sortBins, classicMechanics: classicMechanics };
      scene = slotIdx === 1
        ? buildStop2Scene('phonics', nextStopId, sliceWords, words, forkRng, ctx)
        : buildStop3Scene('phonics', nextStopId, sliceWords, words, forkRng, ctx);
    }
    return connectScene(postProcessTrailScene(scene, subject, ctx), runObj.visitor, slotIdx);
  }

  var HARBOR_LABELS = {
    ship: ['A large boat carries passengers across the bay.', 'chip'],
    chip: ['A tiny piece of wood broke off the rail.', 'ship'],
    chin: ['Mina ties a scarf under this part of her face.', 'shin'],
    shin: ['The front of your leg, below your knee.', 'chin'],
    shop: ['The place at the pier where Mina buys rope.', 'chop'],
    chop: ['Cut the carrots for the crew’s soup.', 'shop'],
    chat: ['Talk with the captain for a little while.', 'shut'],
    shut: ['Close the gate after the last sailor.', 'chat']
  };
  // The order of each deck is instructional. Contrast two spellings in
  // print before sorting them, then return to two words with less support.
  // A vocabulary word from the opening returns in a new, choice-specific
  // sentence. Editing a list or a definition opts into the general tools.
  var VILLAGE_STUDIES = {
    oren: {
      name: 'Oren', place: 'Bakery', route: ['brook', 'crates', 'lantern'],
      phonics: {
        title: 'Bakery labels', skill: 'short-a-i', goal: 'Read the middle vowel in short words. Tell short a from short i and finish the bakery labels.',
        comparison: ['Both have the middle sound in cat.','Both have the middle sound in sit.'],
        parts: ['a', 'i'], sort: 'middle vowel', bins: ['Short a as in cat', 'Short i as in sit'],
        words: [
          ['pan','A baker puts a loaf in this before it goes in the oven.','pin'],
          ['pin','Use this to fasten the note to the board.','pan'],
          ['jam','Spread this sweet fruit paste on bread.','ham'],
          ['tin','A metal box for cookies.','ten'],
          ['bag','Carry the rolls home in this.','big'],
          ['lid','Put this on top of the jar.','lad'],
          ['nap','A short sleep after lunch.','nip'],
          ['mix','Stir the flour and water together.','max']
        ],
        example: ['Cat and sit', 'I stretch the middle sound in cat. Then I try sit. My mouth opens wider for the vowel in cat.'],
        transfer: ['Blend a name for a flat floor covering. Start with the sound at the start of milk and end like cat.', 'Would you put a mat or a mitt on the floor? Spell the word.', 'Mat has the vowel in cat. A mitt goes on your hand.'],
        review: [['hat','hit'],['fin','fan'],['cap','dip']]
      },
      vocab: {
        title: 'Oren’s recipe book', skill: 'bakery-words', goal: 'Use the words in a recipe and a delivery note. Explain what belongs in an order.',
        words: [
          ['order','a request for things a customer wants','Oren reads my ___ for two loaves.'],
          ['dough','the soft mixture that will become bread','The ___ rises before it goes in the oven.'],
          ['knead','to push and fold dough with your hands','Use both hands to ___ the dough.'],
          ['batch','a group made at the same time','We bake a whole ___ of buns together.'],
          ['loaf','one whole piece of baked bread','Before we cut it into slices, the bread is a whole ___.'],
          ['drizzle','a very light rain','Tiny drops of rain fall in a light ___.'],
          ['crust','the firm outer layer of baked bread','The outside of the bread has a crisp brown ___.'],
          ['braid','to weave strands over one another','Cross three strips of dough to ___ them together.'],
          ['deliver','to bring something to the person waiting for it','Please ___ these rolls to the family at the gate.']
        ],
        endings: [
          ['The note asking for jam with bread is our picnic ___.','The note asking for warm scones is our picnic ___.'],
          ['Oren reads the customer’s ___ under the crate lid.','A customer slips her ___ for six scones under the cloth.'],
          ['The jar signs lead us to the family who placed the bread ___.','The oat signs lead us to the family who placed the bread ___.']
        ],
        example: ['A baker’s note','A customer asks for two rolls. I write down what to pack. Later I can compare the bag with that note.'],
        transfer: ['Say what one customer asked for and what the baker packed.', 'A florist gets an order for three roses. The bag holds two. What needs to change?', 'Add one more rose so the bag matches the request.'],
        review: ['The cook reads my ___ for three bowls of soup.', 'A shop checks my ___ to see which shoes I asked for.', 'Before packing the books, read the customer’s ___.']
      },
      math: {
        title: 'Fill a tray of ten', skill: 'complete-ten', goal: 'Use two rows of five to find the missing part of ten. Check that both parts make a full tray.',
        words: ['10-3','10-5','10-8','10-1','10-6','10-4','10-9','10-2','10-7','10-0'],
        example: ['A tray of ten', 'Five rolls fill one row. Imagine two more in the next row. Three spaces are empty. Seven and three make ten.'],
        transfer: ['Draw two rows of five. Cover one row, then one more space. Count the spaces left.', 'Ten guests need cups. Six cups are on the table. How many more do you need?', 'Four more cups. Six and four make ten.'],
        review: [['Ten plates, three on the table. How many are missing?',7,3,8],['Ten seats, eight taken. How many are empty?',2,8,3],['Five red cups and some blue ones make ten. How many are blue?',5,4,6]]
      }
    },
    bram: {
      name: 'Bram', place: 'Clock tower', route: ['bridge','crates','lantern'],
      phonics: {
        title: 'The last sound', skill: 'final-ck-ll', goal: 'Read words ending in ck and ll. Use two letters to spell one final sound.',
        comparison: ['Each ends in double l.','Each ends in c followed by k.'],
        parts: ['ll', 'ck'], sort: 'last two letters', bins: ['Ends in ll like tall', 'Ends in ck like back'],
        words: [
          ['bell','This rings in the tower.','belt'],
          ['clock','This has hands that tell time.','cloak'],
          ['hill','An easy place to look down on the roofs.','hall'],
          ['lock','The key fits here and keeps the case shut.','look'],
          ['well','A deep hole for drawing water.','wall'],
          ['duck','A bird that quacks.','dock'],
          ['shell','A hard cover you can find on the beach.','shed'],
          ['sock','Pull this on before a shoe.','sack']
        ],
        example: ['Tall and back','I hear one last sound in tall and spell it with two letters. I hear a quick stop at the end of back.'],
        transfer: ['Read the ends of tall and back. Tap once for the last sound in each.', 'Which new word ends like bell, fill or pick? Write its last two letters.', 'Fill ends with double l, just like bell.'],
        review: [['wall','rack'],['pack','fall'],['doll','lick']]
      },
      vocab: {
        title: 'Bram’s time book', skill: 'clock-words', goal: 'Explain how a clock, a shadow or a sound can tell us about time.',
        words: [
          ['mark','a sign that shows a place or a moment','A pencil ___ shows the place to stop.'],
          ['chime','the musical ringing of a bell','We hear the clock’s ___ through the window.'],
          ['dial','the face of a clock with numbers or marks on it','The hands move across the round ___.'],
          ['gear','a wheel with teeth that fit into another wheel','A tiny ___ turns inside the clock.'],
          ['noon','twelve in the middle of the day','The sun is high at twelve ___.'],
          ['shadow','a dark shape where something blocks light','The post blocks sunlight and casts a long ___.'],
          ['hour','a length of time equal to sixty minutes','Sixty minutes make one ___.'],
          ['pitch','how high or low a sound is','A high whistle and a low hum differ in ___.'],
          ['midnight','twelve in the middle of the night','A new day starts at twelve ___.']
        ],
        endings: [
          ['Bram draws a little ___ where the three bells should hang.','Bram makes a pencil ___ where the tall bell should hang.'],
          ['The pebble is a ___ that shows the old position.','The blue chalk leaves a ___ where the shadow was.'],
          ['A big ___ on the sheet tells us to start low.','A tiny ___ on the sheet tells us to start high.']
        ],
        example: ['Read the signs','The arrow on a map shows a turn. A dot on a clock face can show where a hand should stop.'],
        transfer: ['Point to one sign on the dial and say what it tells you.', 'A pencil line on a wall shows how tall you were last spring. Why keep that mark?', 'It records a place so you can compare it with your height now.'],
        review: ['A chalk ___ shows where the race starts.', 'Leave a pencil ___ next to the right line.', 'A blue ___ shows where to cut the paper.']
      },
      math: {
        title: 'The clock workshop', skill: 'clock-half-hours', goal: 'Read and set a clock on the hour and half hour. Follow the short hand between two numbers.',
        words: ['2:00','6:00','8:30','11:30','3:00','5:30','9:00','12:30','7:30','10:00'],
        example: ['Half past four','The long hand points to six for thirty minutes. The short hand is halfway from four to five. I read four thirty.'],
        transfer: ['Draw a clock at eleven thirty. Move the long hand half a turn. Slide the short hand to twelve.', 'The parade starts at half past twelve. What time is it half an hour later?', 'One o’clock. The long hand reaches twelve and the short hand reaches one.'],
        review: [['The short hand is halfway from four to five. The long hand points to six.', '4:30','5:30','4:00'],['The long hand is on twelve. The short hand is on seven.', '7:00','7:30','12:00'],['Half an hour after eleven thirty.', '12:00','11:00','12:30']]
      }
    },
    tessa: {
      name: 'Tessa', place: 'Moon garden', route: ['brook','garden','lantern'],
      phonics: {
        title: 'Greenhouse vowel teams', skill: 'long-e-teams', goal: 'Read ee and ea in words with the long e sound. Remember which letters go together in each plant label.',
        comparison: ['Both spell the long vowel with double e.','Both spell the long vowel with e followed by a.'],
        parts: ['ee','ea'], sort: 'vowel team', bins: ['ee as in feet', 'ea as in beach'],
        words: [
          ['seed','A tiny start for a new plant.','sand'],
          ['leaf','This green part grows on a stem.','loaf'],
          ['tree','A tall plant with a trunk.','tray'],
          ['bean','A seed that grows in a pod.','been'],
          ['weed','A plant growing where the gardener does not want it.','wood'],
          ['peach','A soft fruit with a big stone inside.','patch'],
          ['green','The color of grass.','grain'],
          ['stream','A small river.','steam']
        ],
        example: ['Feet on the beach','Feet and beach have the same long vowel sound. I look inside each word to see the different spellings.'],
        transfer: ['Find the vowel team in feet. Compare it with the team in beach.', 'Do sweet and treat have the same vowel team? Read them, then write the letters.', 'They sound alike. Sweet uses double e. Treat uses e followed by a.'],
        review: [['sleep','seat'],['team','wheel'],['sheep','bead']]
      },
      vocab: {
        title: 'A field guide in bloom', skill: 'botany-words', goal: 'Use the language of a field guide. Identify a plant and explain how to find it again.',
        words: [
          ['identify','to tell which thing you are looking at','The picture helps us ___ the plant.'],
          ['bud','a part of a plant that has not opened yet','A small closed ___ will open into a flower.'],
          ['petal','one of the often colorful parts around a flower’s center','A single white ___ fell from the flower.'],
          ['stem','the stalk that supports leaves and flowers','The leaves grow from the long green ___.'],
          ['bloom','to open into a flower','The closed buds will ___ after dark.'],
          ['reed','a tall thin plant that often grows by water','A tall ___ bends at the edge of the river.'],
          ['bank','the land along the edge of a river','We stood on the grassy ___ beside the water.'],
          ['press','to flatten by pushing down','Use a heavy book to ___ the leaves flat.'],
          ['conservatory','a glass room where plants grow','The garden’s glass ___ keeps plants warm in winter.']
        ],
        endings: [
          ['The green bow helps visitors ___ the moonflower pot.','The little moon helps visitors ___ the moonflower pot.'],
          ['The blue bookmark lets us ___ the reed from the water.','The dot on the map lets us ___ the reed from the bend.'],
          ['We follow the ribbons to ___ the right door.','We match the silver petals to ___ the right door.']
        ],
        example: ['Which plant is it?','A drawing shows a stem with three leaves. I look for a plant with the very same details before I name it.'],
        transfer: ['Point to a detail that tells two plants apart.', 'Two backpacks look alike. Which detail could help you identify yours?', 'Look for a name tag, a patch or another detail that belongs to your bag.'],
        review: ['A bird book helps me ___ the bird by its feathers.', 'Use the name on each box to ___ your lunch.', 'Can you ___ this animal by its tracks?']
      },
      math: {
        title: 'Measure the garden', skill: 'measure-intervals', goal: 'Measure in centimeters. Count equal spaces from one end of a plant sample to the other, even when it starts past zero.',
        words: ['4-0','6-0','3-0','8-0','7-2','10-4','5-1','9-6','8-3','10-2'],
        example: ['From two to five','My sample starts at two. I count one space to three, one to four and one to five. It is three centimeters long.'],
        transfer: ['Slide a paper strip one mark to the right. Check that its length did not change.', 'A pencil stretches from the three mark to the nine mark. How long is it?', 'Six centimeters. There are six spaces from three to nine.'],
        review: [['A twig runs from one to eight. How many centimeters?',7,8,9],['A petal runs from four to six. How many centimeters?',2,6,3],['A leaf runs from five to ten. How many centimeters?',5,10,6]]
      }
    },
    linden: {
      name: 'Linden', place: 'Clover meadow', route: ['bridge','meadow','lantern'],
      phonics: {
        title: 'Clover and flower', skill: 'initial-cl-fl', goal: 'Read both sounds in cl and fl. Use the first two letters to sort and finish meadow words.',
        comparison: ['Both start like clean.','Both start like fly.'],
        parts: ['cl','fl'], sort: 'first blend', bins: ['cl as in clean', 'fl as in fly'],
        words: [
          ['clover','This meadow plant often has three leaves.','cover'],
          ['flower','Bees visit this for nectar.','flour'],
          ['clap','Bring your hands together to cheer.','cap'],
          ['flag','A piece of cloth waving on a pole.','flap'],
          ['clay','Soft earth you can shape into a pot.','lay'],
          ['flat','As level as a table top.','fat'],
          ['cloud','A fluffy shape high in the sky.','loud'],
          ['flock','A group of birds flying together.','lock']
        ],
        example: ['Clean and fly','I keep both sounds as I slide into the rest of clean. Fly starts with air against my lip, then my tongue lifts.'],
        transfer: ['Blend the first two sounds in clean. Then try fly.', 'Which new word starts like clover, cliff or flip? Write the first two letters.', 'The word cliff starts with the same two sounds as clover.'],
        review: [['class','floor'],['flame','clip'],['climb','float']]
      },
      vocab: {
        title: 'The meadow notebook', skill: 'meadow-words', goal: 'Use words about bees and the places they live. Describe the clue that helped a visitor.',
        words: [
          ['clue','a detail that helps you figure something out','A tiny leaf gives me a ___ about the plant.'],
          ['nectar','a sweet liquid made by flowers','A bee collects ___ from deep inside a flower.'],
          ['hive','a home for a colony of bees','The bees fly back to their wooden ___.'],
          ['swarm','a group of bees traveling together','A buzzing ___ settles in the tree.'],
          ['clover','a plant with small round flowers and usually three leaflets','The three little leaves belong to a ___ plant.'],
          ['honeycomb','rows of six-sided wax cells made by bees','Bees store honey in the cells of the ___.'],
          ['willow','a tree with long narrow leaves, often near water','Branches of the ___ trail in the creek.'],
          ['landmark','a place or object that helps you find your way','The old bridge is a ___ on our map.'],
          ['meadow','an open field of grass and flowers','Tall grass and wildflowers fill the ___.']
        ],
        endings: [
          ['The sprig on the jar is a ___ to the flower the bees visited.','The stamp on the cloth is a ___ to what bees build.'],
          ['The white patch gives Linden a ___ about which tree to check.','The yellow gate gives Linden a ___ about which tree to check.'],
          ['The three leaves give us a ___ at the fork.','The six sides give us a ___ at the fork.']
        ],
        example: ['Look for evidence','There is yellow dust on a bee. I saw the same dust in a flower. That helps me work out where the bee has been.'],
        transfer: ['Describe what you noticed before saying what it meant.', 'A wet umbrella is by the door. What might that clue tell you?', 'It might have been raining. The wet drops are evidence, but we could check outside.'],
        review: ['A muddy footprint gives me a ___ about who came in.', 'A loose thread is a ___ that my sleeve tore here.', 'The smell of toast is a ___ that breakfast is ready.']
      },
      math: {
        title: 'Build equal groups', skill: 'equal-groups', goal: 'Arrange equal groups. Count one whole row at a time and connect repeated addition to multiplication.',
        words: ['2*3','3*2','2*4','4*2','3*4','2*5','4*3','3*5','5*4','4*5'],
        example: ['Three groups of three','I see three cells in each row. I count three cells, then six, then nine. Three equal rows of three have nine cells altogether.'],
        transfer: ['Draw two rows of four. Turn the paper. Describe the groups you see now.', 'There are five bags of three apples. How many apples? Can you arrange them another way?', 'Fifteen. Five groups of three and three groups of five have the same total.'],
        review: [['Five groups of two. How many in all?',10,7,5],['Three rows with three in each row.',9,6,3],['Two rows of six. How many in all?',12,8,6]]
      }
    },
    cora: {
      name: 'Cora', place: 'Lighthouse', route: ['train','crates','lighthouse'],
      phonics: {
        title: 'Words across the bay', skill: 'long-o-teams', goal: 'Read oa and ow with the long o sound. Remember which spelling belongs on each signal card.',
        comparison: ['Both spell the long vowel with o followed by a.','Both spell the long vowel with o followed by w.'],
        parts: ['oa','ow'], sort: 'long o spelling', bins: ['oa as in road', 'ow as in slow'],
        words: [
          ['boat','You can sail across the bay in this.','boot'],
          ['glow','The soft light from a lamp.','glue'],
          ['coat','Put this on to keep warm.','cot'],
          ['snow','White flakes falling on a cold day.','show'],
          ['soap','Wash the glass with this and water.','soup'],
          ['grow','Get bigger over time.','grin'],
          ['float','Stay on top of the water.','flat'],
          ['show','Let someone see what you found.','slow']
        ],
        example: ['A slow road','I hear the same vowel sound in slow and road. I see different vowel teams. I check where the long sound is written.'],
        transfer: ['Read road and slow. Underline the letters that make the long vowel sound.', 'Do toast and blow use the same letters for long o? Spell the two teams.', 'Toast has o followed by a. Blow has o followed by w.'],
        review: [['goat','low'],['flow','loaf'],['foam','throw']]
      },
      vocab: {
        title: 'The keeper’s log', skill: 'coast-words', goal: 'Use the words in a lighthouse log. Describe the pattern a watcher can recognize.',
        words: [
          ['pattern','an arrangement of marks, sounds or shapes that follows a rule','Three dots and a dash repeat in a ___.'],
          ['lens','a piece of glass shaped to bend light','Cora wipes the curved glass ___ clean.'],
          ['beam','a narrow stream of light','A bright ___ from the lamp crosses the bay.'],
          ['mist','tiny drops of water hanging in the air','Soft gray ___ hides the shore.'],
          ['spray','drops of water thrown up by a splash','A wave hits the rocks and sends ___ into the air.'],
          ['foghorn','a loud horn used to warn boats when it is hard to see','When the coast is hidden, Cora sounds the ___.'],
          ['echo','a sound that bounces back','I shout at the cliff and hear the ___ of my voice.'],
          ['prism','a clear shape that can split white light into colors','White light passes through a ___ and makes a rainbow.'],
          ['constellation','a group of stars that makes a named picture in the sky','The stars in the ___ called Orion look like a hunter.']
        ],
        endings: [
          ['Three winks and a rest make a light ___ that repeats.','A slow sweep and a pause make a light ___ that repeats.'],
          ['Three quick marks in every row make a ___ in the log.','A line and a dot repeat in a ___ across the log.'],
          ['We repeat three dots and a gap to draw a ___ on the chart.','We repeat a line and a gap to draw a ___ on the chart.']
        ],
        example: ['Read the rule','A lamp gives two short lights, then a long one. It does that again. I can tell someone what to expect next.'],
        transfer: ['Tap a beat, leave a space and repeat it for your partner.', 'Red, red, blue. Red, red, blue. How can you tell a friend to finish this pattern?', 'Repeat a group of two reds and one blue in that order.'],
        review: ['Stripe, dot, stripe, dot. The scarf has a repeating ___.','Two claps and a tap make a ___ we can copy.', 'The tiles follow a ___ of black, black, white.']
      },
      math: {
        title: 'Signal sequences', skill: 'growing-sequences', goal: 'Find the same jump between neighboring numbers. Extend a signal sequence by twos, threes or fives.',
        words: ['4+2','6+3','10+5','6+2','9+3','15+5','8+2','12+3','20+5','14+2'],
        example: ['The same jump','I read five, eight, eleven. Five to eight adds three. Eight to eleven adds three too. Another three brings me to fourteen.'],
        transfer: ['Draw a line from each number to the next and label each jump.', 'The steps on a trail are numbered two, seven, twelve. What are the next two signs?', 'Seventeen and twenty-two. Each jump adds five, even though the first sign was two.'],
        review: [['One, three, five. Keep the same jump.',7,6,10],['Two, five, eight. Keep the same jump.',11,10,13],['Three, eight, thirteen. Keep the same jump.',18,16,15]]
      }
    }
  };
  function villageLesson(id, subject) {
    if (!Object.prototype.hasOwnProperty.call(VILLAGE_STUDIES, id) ||
        ['phonics','vocab','math'].indexOf(subject) < 0) return null;
    var host = VILLAGE_STUDIES[id], unit = host[subject];
    return { title: unit.title, story: id, subject: subject, seed: id + '-' + unit.skill,
      words: unit.words.map(function (row) {
        return subject === 'vocab' ? row.join(' | ') : subject === 'math' ? row : row[0];
      }).join(subject === 'vocab' ? '\n' : ', '),
      stop1: host.route[0], stop2: host.route[1], stop3: host.route[2],
      adventure: { routePolicy: 'choice' } };
  }
  function villageMenu() {
    return Object.keys(VILLAGE_STUDIES).map(function (id) {
      var host = VILLAGE_STUDIES[id];
      return { id: id, name: host.name, place: host.place, lessons: ['phonics','vocab','math'].map(function (subject) {
        return { subject: subject, title: host[subject].title, goal: host[subject].goal };
      }) };
    });
  }

  // Distinct hands-on math tasks. A clock is an assigned time, never
  // interpreted as a ratio or silently converted to a default fact.
  function trailClock(raw) {
    var m = /^(0?[1-9]|1[0-2]):(00|30)$/.exec(cleanStr(raw, 10));
    return m ? { hour: +m[1], minute: +m[2], word: (+m[1]) + ':' + m[2], step: (+m[1] % 12) * 2 + (+m[2] ? 1 : 0) } : null;
  }
  function timeAt(step) {
    var half = (step % 24 + 24) % 24;
    return (Math.floor(half / 2) || 12) + (half % 2 ? ':30' : ':00');
  }
  function clockList(raw) {
    var list = Array.isArray(raw) ? raw : String(raw || '').split(/[\r\n,;]+/);
    var out = [];
    for (var i = 0; i < list.length; i++) {
      if (!String(list[i]).trim()) continue;
      var reading = trailClock(list[i]);
      if (!reading) return [];
      if (out.indexOf(reading.word) < 0) out.push(reading.word);
    }
    return out;
  }
  function clockName(step) {
    var t = trailClock(timeAt(step));
    var hour = ['','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve'][t.hour];
    return t.minute ? 'half past ' + hour : hour + ' o’clock';
  }
  function clockClue(step) {
    var t = trailClock(timeAt(step));
    return t.minute ? 'The long hand points to 6. The short hand is between ' + t.hour + ' and ' + (t.hour % 12 + 1) + '.' :
      'The long hand points to 12. The short hand points to ' + t.hour + '.';
  }

  // The selected route changes the job and its materials, while preserving
  // the assigned words, number relationships and difficulty of the task.
  var VILLAGE_LINES = {
    oren:'Mix the jam in a pan.', bram:'The bell rings on the hill.', tessa:'A green leaf floats in the stream.',
    linden:'A flower grows in the clover.', cora:'Show the boat a soft glow.'
  };
  var VILLAGE_WORK = {
    oren: [
      [['Pack the jam order','jam rolls'],['Wrap the oat order','scones']],
      [['Slide trays under the roof','rolls under the roof'],['Fold the cloth over the basket','scones under the cloth']],
      [['Follow purple jars','jar signs'],['Follow the golden stalks','oat signs']]
    ],
    bram: [
      [['Time the meadow bells','meadow bells'],['Time the harbor bell','harbor bell']],
      [['Time the pebble check','pebble check'],['Time the chalk marks','chalk check']],
      [['Cue the low bell','low bell'],['Cue the high bell','high bell']]
    ],
    tessa: [
      [['Tie the bows','ribbon'],['Cut the moon tags','tag']],
      [['Mark the water page','bookmark'],['Map the river bend','pressed reed']],
      [['Trace the ribbons','ribbon'],['Match silver petals','petal']]
    ],
    linden: [
      [['Tally the clover tags','clover tags'],['Stack the wraps','cloth squares']],
      [['Map the white patch','clover flowers'],['Mark the yellow gate','gate slats']],
      [['Light clover lanterns','clover lights'],['Light honeycomb lanterns','honeycomb lights']]
    ],
    cora: [
      [['Count the winks','winks'],['Track the sweep','sweeps']],
      [['Log the window lights','window lights'],['Log the lantern path','lantern steps']],
      [['Plot the triangles','triangles'],['Trace the lines','lines']]
    ]
  };
  function villageMath(t, work) {
    var host = t.village, f = parseMathFact(t.word), k = t.stop, a = f && f.a, b = f && f.b;
    var label = work ? work[1] : ({ oren:'rolls', bram:'clock', tessa:'leaf', linden:'cells', cora:'signals' })[host];
    // A shorter custom clock list can deal any time into the setting round.
    // Use the recorded neutral dial name outside the four workshop tasks.
    if (host === 'bram' && k === 1 && VILLAGE_STUDIES.bram.math.words.slice(4,8).indexOf(t.word) < 0) label = 'clock';
    t.material = label;
    var board = t.board = { kind: host, a: a, b: b, slot: k };
    var wrong, ans;
    if (host === 'bram') {
      var c = trailClock(t.word);
      ans = c.word;
      board.step = c.step; board.start = k === 2 ? (c.step + 23) % 24 : k ? 0 : c.step;
      t.prompt = k === 0 ? 'What time does this clock show?' : k === 1 ?
        'Set the ' + label + ' for ' + clockName(c.step) + '. Which time matches?' :
        'It is ' + clockName(board.start) + '. What time will it be half an hour later?';
      t.hint = k === 2 ? 'Move the long hand half a turn. The short hand moves halfway to the next number.' :
        'The long hand on twelve means a new hour. On six it means half past. Read the hour the short hand has reached.';
      wrong = [timeAt(c.step + (c.minute ? -1 : 1)), timeAt(c.step + (c.minute ? 2 : -2))];
      t.explain = clockClue(c.step) + ' It is ' + clockName(c.step) + '.';
    } else if (host === 'oren') {
      ans = 10 - b;
      t.prompt = k === 0 ? 'How many empty places are on the tray?' :
        'A full tray holds ten. It has ' + b + ' ' + label + '. How many more will fill it?';
      t.hint = 'Each row holds five. Count just the empty spaces, one row at a time.';
      t.explain = b + ' and ' + ans + ' fill all ten places.';
      wrong = [b, ans + 1, ans - 1, ans - 2, 1, 2].filter(function (n) { return n >= 0 && n <= 10; });
    } else if (host === 'tessa') {
      ans = a - b;
      t.prompt = 'The ' + label + ' starts at ' + b + ' and ends at ' + a + '. How long is it in centimeters?';
      t.hint = 'Start at the left end of the sample. Count the spaces between marks. The first mark is where you start counting.';
      t.explain = 'There are ' + ans + ' spaces from ' + b + ' to ' + a + '. Each is one centimeter.';
      wrong = [a, ans + 1, ans - 1, b, a + b];
    } else if (host === 'linden') {
      ans = a * b;
      t.prompt = 'There are ' + a + ' rows of ' + b + ' ' + label + '. How many in all?';
      t.hint = 'Count one row first. Add that many again for each new row.';
      t.explain = Array(a + 1).join(String(b) + ' + ').slice(0,-3) + ' = ' + ans + '. Each row has ' + b + '.';
      wrong = [a + b, ans - b, ans + b, a, b];
    } else {
      ans = a + b;
      board.series = [a - 2 * b, a - b, a];
      t.prompt = 'The ' + label + ' follow a number pattern. ' + board.series.join(', ') + '. Keep the same jump. What comes next?';
      t.hint = 'Count on from the first number to the next. Check that jump again. Use it once more.';
      t.explain = 'Each jump adds ' + b + '. One jump from ' + a + ' lands on ' + ans + '.';
      wrong = [a + 1, a + 2 * b, a - b, a + 2];
    }
    t.target = String(ans);
    t.choices = [t.target];
    wrong.forEach(function (n) {
      if (t.choices.length < 3 && t.choices.indexOf(String(n)) < 0) t.choices.push(String(n));
    });
    t.mechanic = 'brook';
    t.activity = { oren:'math_ten_frame',bram:'math_clock',tessa:'math_length',linden:'math_groups',cora:'math_sequence' }[host];
    return t;
  }
  // Board state is one bounded integer (added places, half-hour ticks,
  // ruler intervals, counted cells or a trial jump). Rebuild all geometry
  // from the assigned problem, never from a saved answer or SVG.
  function villageBoardModel(t) {
    var b = t.board, kind = b.kind;
    if (kind === 'bram') return { initial:b.slot === 2 ? b.start : (b.step === 0 ? 12 : 0), max:23, answer:b.step,
      instructions:b.slot === 0 ? 'Match the clock on the left, or read it and choose a time.' : 'Move the hands to set your clock.',
      controls:[['−30 min',-1],['+30 min',1],['+1 hour',2]], check:'Check my clock' };
    if (kind === 'oren') return { initial:0, max:10 - b.b, answer:+t.target,
      instructions:'Fill the empty places. Count just the ones you add.', controls:[['Take one back',-1],['Add one',1]], check:'Check my tray' };
    if (kind === 'tessa') return { initial:0, max:10 - b.b, answer:+t.target,
      instructions:'Extend the measuring strip from the left end of the sample.', controls:[['−1 cm',-1],['+1 cm',1]], check:'Check my length' };
    if (kind === 'linden') return { initial:0, max:b.a * b.b, answer:+t.target,
      instructions:'Mark a row at a time, or count one by one.', controls:[['Undo one',-1],['Mark one',1],['Mark a row',b.b]], check:'Check my count' };
    return { initial:0, max:8, answer:b.b, instructions:'Try a jump. Does it fit all three spaces?',
      controls:[['Shorter jump',-1],['Longer jump',1]], check:'Check next number' };
  }
  function villageBoardText(t,v) {
    switch (t.board.kind) {
      case 'oren': return v + ' added';
      case 'bram': return 'My clock · ' + timeAt(v);
      case 'tessa': return v + ' cm';
      case 'linden': return v + ' marked';
      default: return v ? 'Jump +' + v + ' · Next ' + (t.board.a + v) : 'Choose the jump';
    }
  }
  function clockMinuteSkipLabel(num) {
    var n = Number(num);
    if (n === 12) return "12 means o'clock (00 minutes)";
    if (n === 6) return '6 means 30 minutes (half past)';
    if (n >= 1 && n <= 11) return n + ' means ' + (n * 5) + ' minutes';
    return '';
  }
  function villageDiagram(doc,t,value,answer,opts) {
    var b = t.board, kind = b.kind, readClock = kind === 'bram' && b.slot === 0 && !answer;
    var interactiveClock = kind === 'bram' && !(opts && opts.staticClock);
    var interactiveRuler = kind === 'tessa' && !(opts && opts.staticRuler);
    var interactiveSeq = kind === 'cora' && !(opts && opts.staticSeq);
    var isInteractiveDiagram = interactiveClock || interactiveRuler || interactiveSeq;
    // Give a short array and a single dial enough room on a phone. The
    // coordinates stay the same for the live, study and printed diagrams.
    var height = kind === 'bram' ? 206 : kind === 'linden' ? 36 * b.a + 12 : 150;
    var width = kind === 'bram' && !readClock ? 290 : kind === 'linden' ? Math.max(244, Math.ceil(height * 1.65)) : 420;
    var bounds = [210 - width / 2, kind === 'linden' ? 95 - height / 2 : 0, width, height];
    var svg = svgEl(doc,'svg',{viewBox:bounds.join(' '),'class':'st-build-picture',role:isInteractiveDiagram ? 'group' : 'img',focusable:isInteractiveDiagram ? null : 'false'});
    var br = storyBrush(doc), g = br.group, p = br.path, o = br.oval, r = br.box;
    var ink = '#163c49', jade = '#076452', honey = '#ffc759', milk = '#fff9eb', plum = '#763d68';
    var edge = { stroke:ink, 'stroke-width':2.6 };
    var alt = villageBoardText(t,value);
    var clockTickEls = [];
    function activateClockTick(targetEl, num) {
      for (var ci = 0; ci < clockTickEls.length; ci++) {
        var isOn = clockTickEls[ci] === targetEl;
        clockTickEls[ci].setAttribute('data-st-clock-active', isOn ? '1' : '0');
        clockTickEls[ci].setAttribute('aria-pressed', isOn ? 'true' : 'false');
      }
      var skipText = clockMinuteSkipLabel(num);
      svg.setAttribute('data-st-clock-note', skipText);
      if (opts && typeof opts.onClockTick === 'function') opts.onClockTick(num, skipText);
    }
    // Keep thin measurement guides and jump arrows legible on a dark desk.
    if (kind === 'tessa' || kind === 'cora') r(svg,0,0,420,150,'#fff2d9',15);
    function label(parent,x,y,text,size,fill) {
      br.add(parent,'text',{x:x,y:y,'text-anchor':'middle','font-size':size,'font-family':'system-ui, sans-serif',
        'font-weight':700,fill:fill || ink},String(text));
    }
    function clock(x,step,reference) {
      var dial = g(svg,x,103,1,{'data-st-clock':reference ? 'reference' : 'learner'});
      o(dial,0,0,98,98,reference ? '#e5a548' : '#6bb9a3',edge);
      o(dial,0,0,90,90,milk,edge);
      for (var i = 1; i <= 12; i++) {
        var angle = Math.PI * i / 6;
        p(dial,'M0 -87v5',null,ink,2.4,{transform:'rotate(' + i * 30 + ')'});
        var tx = 69 * Math.sin(angle), ty = -69 * Math.cos(angle);
        if (interactiveClock) {
          (function (num, cx, cy) {
            var skipTxt = clockMinuteSkipLabel(num);
            var tickG = svgEl(doc, 'g', {
              class: 'st-clock-tick',
              role: 'button',
              tabindex: '0',
              'aria-pressed': 'false',
              'aria-label': skipTxt,
              'data-st-clock-num': String(num),
              'data-st-clock-active': '0'
            });
            tickG.appendChild(svgEl(doc, 'circle', { cx: cx, cy: cy, r: 13, fill: 'transparent', stroke: 'none', class: 'st-clock-tick-bg' }));
            label(tickG, cx, cy + 6, num, 19);
            tickG.addEventListener('click', function () { activateClockTick(tickG, num); });
            tickG.addEventListener('keydown', function (ev) {
              if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); activateClockTick(tickG, num); }
            });
            clockTickEls.push(tickG);
            dial.appendChild(tickG);
          })(i, tx, ty);
        } else {
          label(dial,tx,ty + 6,i,19);
        }
      }
      // A half hour advances the short hand by fifteen degrees too.
      p(dial,'M0 6V-44l-4 8M0 -44l4 8',null,plum,7,{transform:'rotate(' + step * 15 + ')','data-st-hand':'hour'});
      p(dial,'M0 7V-60',null,ink,4,{transform:'rotate(' + (step % 2) * 180 + ')','data-st-hand':'minute'});
      o(dial,0,0,5,5,honey,edge);
    }
    if (kind === 'bram') {
      if (readClock) clock(106,b.step,true);
      clock(readClock ? 314 : 210,value,false);
      alt = (readClock ? 'Clock on the left. ' + clockClue(b.step) + ' ' : '') + 'My clock. ' + clockClue(value);
    } else if (kind === 'oren') {
      r(svg,16,6,388,138,'#be7a47',20,edge);
      r(svg,24,14,372,122,'#ffe8b8',13,edge);
      var jam = /jam/.test(t.material), scone = /scone/.test(t.material), sign = /signs/.test(t.material);
      for (var i=0; i<10; i++) {
        var cell = g(svg,64+73*(i%5),46+58*Math.floor(i/5),1);
        r(cell,-31,-25,62,50,i>=b.b && i<b.b+value ? '#a1ddc6' : milk,9,{stroke:ink,'stroke-width':2,'stroke-dasharray':i>=b.b+value?'5 4':'0'});
        if (i >= b.b+value) continue;
        if (sign) {
          r(cell,-17,-17,34,34,jam ? plum : honey,6,edge);
          if (jam || /jar/.test(t.material)) r(cell,-15,-15,30,31,plum,5);
          if (/jar/.test(t.material)) p(cell,'M-7 -11H7M-8 -5H8V9H-8Z',milk,milk,2);
          else p(cell,'M0 12V-11M0 6L-9 -1M0 1L8 -6M0 -4L-7 -11',null,ink,3);
        } else {
          if (scone) p(cell,'M-21 14L-4 -17Q0 -21 5 -16L22 14Z','#edaa55',ink,2.5);
          else o(cell,0,0,23,17,'#eda558',edge);
          if (jam) o(cell,0,0,16,10,plum);
          else p(cell,'M-9 4l3 -6M0 5l3 -7M8 5l2 -3',null,'#8f4b2b',3);
        }
        if (i>=b.b) {
          o(cell,21,-15,10,10,jade);
          p(cell,'M16 -15h10M21 -20v10',null,'white',2.7);
        }
      }
      alt = 'Two rows of five places. ' + b.b + ' already filled. ' + alt + '.';
    } else if (kind === 'tessa') {
      var start = 20 + b.b * 38, end = 20 + b.a * 38, len = end - start;
      r(svg,4,76,412,66,'#ffdc89',9,edge);
      var rulerTickEls = [];
      function activateRulerTick(unitIdx) {
        for (var ri = 0; ri < rulerTickEls.length; ri++) {
          var isOn = ri <= unitIdx;
          rulerTickEls[ri].setAttribute('data-st-ruler-active', isOn ? '1' : '0');
          rulerTickEls[ri].setAttribute('aria-pressed', isOn ? 'true' : 'false');
        }
        var rulerNote = unitIdx === 0 ? 'Start at 0' : ('Counted ' + unitIdx + (unitIdx === 1 ? ' unit' : ' units'));
        svg.setAttribute('data-st-ruler-note', rulerNote);
        if (opts && typeof opts.onRulerTick === 'function') opts.onRulerTick(unitIdx, rulerNote);
      }
      for (var j=0;j<=10;j++) {
        var tick = 20 + j * 38;
        if (j<10) p(svg,'M'+(tick+19)+' 77v10',null,ink,2);
        if (interactiveRuler) {
          (function (unitVal, tickX) {
            var tickAria = unitVal === 0 ? 'Ruler mark 0: Start at 0' : ('Ruler mark ' + unitVal + ': Counted ' + unitVal + (unitVal === 1 ? ' unit' : ' units'));
            var tickG = svgEl(doc, 'g', {
              class: 'st-ruler-tick',
              role: 'button',
              tabindex: '0',
              'aria-pressed': 'false',
              'aria-label': tickAria,
              'data-st-ruler-unit': String(unitVal),
              'data-st-ruler-active': '0'
            });
            tickG.appendChild(svgEl(doc, 'circle', { cx: tickX, cy: 120, r: 13, fill: 'transparent', stroke: 'none', class: 'st-ruler-tick-bg' }));
            tickG.appendChild(svgEl(doc, 'line', { x1: tickX, y1: 77, x2: tickX, y2: 99, stroke: ink, 'stroke-width': 3 }));
            label(tickG, tickX, 128, unitVal, 22);
            tickG.addEventListener('click', function () { activateRulerTick(unitVal); });
            tickG.addEventListener('keydown', function (ev) {
              if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); activateRulerTick(unitVal); }
            });
            rulerTickEls.push(tickG);
            svg.appendChild(tickG);
          })(j, tick);
        } else {
          p(svg,'M'+tick+' 77v22',null,ink,3);
          label(svg,tick,128,j,22);
        }
      }
      var plant = g(svg,start,30,1);
      if (/ribbon|tag|bookmark/.test(t.material)) {
        r(plant,0,-17,len,34,/bookmark/.test(t.material)?'#4fa7e1':'#79bd82',5,edge);
        p(plant,'M4 -9h'+(len-8)+' M4 9h'+(len-8),null,milk,3,{'stroke-dasharray':'7 6'});
      } else {
        p(plant,'M0 0Q'+len/2+' -47 '+len+' 0Q'+len/2+' 46 0 0Z',/petal/.test(t.material)?'#c1ccea':'#80c281',ink,2.5);
        p(plant,'M0 0h'+len+' M'+len*.32+' 0l10 -11M'+len*.52+' 0l13 12',null,jade,2.7);
      }
      [start,end].forEach(function (x) { p(svg,'M'+x+' 29V76',null,plum,2.7,{'stroke-dasharray':'4 5'}); });
      for (var cm=0;cm<value;cm++) r(svg,start+38*cm,54,38,20,jade,3,{stroke:milk,'stroke-width':1.5});
      alt = 'Centimeter ruler from zero to ten. Sample ends at marks ' + b.b + ' and ' + b.a + '. Strip length ' + alt + '.';
    } else if (kind === 'linden') {
      var max = 36, left = 210-(b.b-1)*max/2, top = 95-(b.a-1)*max/2;
      for (var row=0;row<b.a;row++) {
        var shelf = g(svg,left,top+row*max,1);
        r(shelf,-26,-16,max*b.b+16,32,'#f6dfb6',15,{stroke:'#987240','stroke-width':1.4});
        for (var col=0;col<b.b;col++) {
          var group = g(shelf,col*max,0,1), chosen = row*b.b+col<value;
          var color = chosen ? jade : honey;
          if (/clover/.test(t.material)) {
            [[0,-6],[-6,4],[6,4]].forEach(function(x) { o(group,x[0],x[1],7.5,7.5,color,{stroke:ink,'stroke-width':1.5}); });
          } else if (/cloth|gate/.test(t.material)) r(group,-12,-12,24,24,color,3,edge);
          else p(group,'M-13 -6L0 -14L13 -6V6L0 14L-13 6Z',color,ink,2);
          if (chosen) p(group,'M-6 0l4 5 9 -11',null,milk,3.8);
        }
      }
      alt = b.a + ' equal rows. ' + b.b + ' in each. ' + alt + '.';
    } else {
      var seq = b.series.concat(value ? b.a+value : '?');
      var seqNodeEls = [];
      function activateSeqNode(targetEl, qIdx, descTxt) {
        for (var si = 0; si < seqNodeEls.length; si++) {
          var isOn = seqNodeEls[si] === targetEl;
          seqNodeEls[si].setAttribute('data-st-seq-active', isOn ? '1' : '0');
          seqNodeEls[si].setAttribute('aria-pressed', isOn ? 'true' : 'false');
        }
        svg.setAttribute('data-st-seq-note', descTxt);
        if (opts && typeof opts.onSeqNode === 'function') opts.onSeqNode(qIdx, descTxt);
      }
      seq.forEach(function (n,q) {
        var station = g(svg,52+105*q,99,1);
        if (q<3) {
          p(station,'M0 -43Q52 -98 104 -43M103 -55L104 -43L91 -45',null,ink,3.4);
          r(station,28,-94,49,36,honey,13,edge);
          label(station,52,-69,value?'+'+value:'?',21);
        }
        if (interactiveSeq) {
          var seqDesc = '';
          if (q === 0) {
            seqDesc = 'Step 1: ' + n;
          } else if (q < 3) {
            var diff = Number(n) - Number(seq[q - 1]);
            var jumpStr = (diff >= 0 ? '+' : '\u2212') + Math.abs(diff);
            seqDesc = 'Step ' + (q + 1) + ': ' + n + ' (jump of ' + jumpStr + ' from ' + seq[q - 1] + ')';
          } else if (!answer && !value) {
            seqDesc = 'Mystery step (?) \u2014 keep the same jump from ' + seq[2] + '!';
          } else if (answer) {
            seqDesc = 'Step 4: ' + n + ' (same jump from ' + seq[2] + ')';
          } else {
            seqDesc = 'Your step 4: ' + n + ' (jump of +' + value + ' from ' + seq[2] + ')';
          }
          var nodeG = svgEl(doc, 'g', {
            class: 'st-seq-node',
            role: 'button',
            tabindex: '0',
            'aria-pressed': 'false',
            'aria-label': seqDesc,
            'data-st-seq-idx': String(q),
            'data-st-seq-active': '0'
          });
          r(nodeG,-37,-35,74,70,q===3 ? jade : milk,17,edge);
          label(nodeG,0,11,n,34,q===3 ? milk : ink);
          nodeG.addEventListener('click', function () { activateSeqNode(nodeG, q, seqDesc); });
          nodeG.addEventListener('keydown', function (ev) {
            if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); activateSeqNode(nodeG, q, seqDesc); }
          });
          seqNodeEls.push(nodeG);
          station.appendChild(nodeG);
        } else {
          r(station,-37,-35,74,70,q===3 ? jade : milk,17,edge);
          label(station,0,11,n,34,q===3 ? milk : ink);
        }
      });
      alt = seq.join(', ') + '. ' + alt + '.';
    }
    svg.setAttribute('aria-label',alt);
    return svg;
  }
  // After choosing, finish the notes for this visit. In each chapter the
  // first four notes practise words 4–7. The pair of final field notes
  // both ask for word 8. The last question returns to the anchor word.
  // Spelling clues describe a fresh use for each of the two label words.
  var VILLAGE_NOTEBOOKS = {
    oren: [
      {
        notes: ['Cut the whole ___ into slices for the picnic.','A light ___ of rain leaves tiny dots on our picnic cloth.','The edge of my slice has a crunchy brown ___.','Cross three ropes of dough to ___ the picnic bread.',
          ['Please ___ the jam to the guest with the bread.','Please ___ a warm scone to the guest with the blue plate.']],
        labels: ['A loaf slides out of this metal dish.','Fasten the list of guests to the board with this.']
      },
      {
        notes: ['One whole ___ of bread will fit under the cover.','The rain is a fine ___ with very small drops.','A wet wrapper can soften the crisp outside layer called the ___.','Oren weaves three strips of dough to ___ a new roll.',
          ['Lift the lid so we can ___ the dry rolls to the customer.','Lift the cloth so we can ___ the scones to the customer.']],
        labels: ['Put this baking dish under the leak to catch the drops.','A small sharp fastener holds the price list in place.']
      },
      {
        notes: ['A whole ___ of bread rides on top of the cart.','Oren feels a few drops of rain as a ___ begins.','The soup will soften the hard outer ___ of the bread.','We weave strips over each other to ___ the festival bread.',
          ['Follow the jar signs to ___ the rolls to the musicians.','Follow the oat signs to ___ the rolls to the musicians.']],
        labels: ['The driver brings back the empty baking dish.','Push this through the sign to hold it on the board.']
      }
    ],
    bram: [
      {
        notes: ['The bells were working at twelve in the middle of the day, at ___.','The tower blocks the sunlight and casts a long, dark ___.','Bram checks the bells every sixty minutes, once each ___.','A high bell and a low bell differ in ___.',
          ['The meadow bells rest at twelve in the middle of the night, at ___.','The harbor bell rests at twelve in the middle of the night, at ___.']],
        labels: ['This metal cup makes a ringing sound.','This silent face still shows six with its hands.']
      },
      {
        notes: ['We meet by the sundial at twelve in the daytime, at ___.','The post blocks the light and makes a dark ___ across the stone.','We wait sixty minutes, one whole ___, to check the dial again.','A low hum and a high whistle have a different ___.',
          ['Bram cannot see the sunlit pebble at twelve at night, at ___.','The sun cannot light up our chalk at twelve at night, at ___.']],
        labels: ['We hear this ring from the tower while we wait.','Unlike the sundial, this timekeeper has moving hands.']
      },
      {
        notes: ['The singers had lunch at twelve in the daytime, at ___.','The music sheet blocks the lamp and casts a dark ___.','Rehearsal lasts sixty minutes, exactly one ___.','Bram listens for how high or low each note is, its ___.',
          ['The low note starts the new day at twelve at night, at ___.','The high note starts the new day at twelve at night, at ___.']],
        labels: ['This swings to make the first note.','The singers check the time on this before they start.']
      }
    ],
    tessa: [
      {
        notes: ['After dark the closed buds open and ___.','A tall, thin ___ grows in shallow water by the garden.','The path follows the grassy ___ along the river.','We can ___ a fallen leaf flat between two heavy books.',
          ['Bring the pots with green bows into the glass ___ where plants grow.','Bring the pots with moon tags into the glass ___ where plants grow.']],
        labels: ['This tiny thing can grow into a moonflower plant.','This flat green part grows next to the bud.']
      },
      {
        notes: ['The buds in our drawing will open and ___ soon.','A tall, narrow ___ grows with its roots in the river.','One plant grew on dry land along the river, on the ___.','Lay a heavy book on both plants to ___ them flat.',
          ['Take the ribbon guide to the warm glass ___ full of plants.','Take the river map to the warm glass ___ full of plants.']],
        labels: ['This tiny part can sprout and grow a new reed.','This long green blade grew from the stem of a reed.']
      },
      {
        notes: ['The silver flowers open and ___ in the room next door.','A tall, thin ___ bends in the pool by the glass doors.','We cross the river and climb its grassy ___ to reach the garden.','We can ___ a fallen petal flat under the guide.',
          ['The ribbons lead to a warm glass room for plants, the ___.','The silver flower marks the warm glass room for plants, the ___.']],
        labels: ['A tiny start for a plant is sprouting in the quiet room.','This green part of the plant has veins and grows on the stem.']
      }
    ],
    linden: [
      {
        notes: ['Three small leaflets grow together on this ___ plant.','Bees store honey in the six-sided wax cells of a ___.','Long, narrow leaves hang from the ___ tree by the creek.','The bridge is easy to spot and helps us find our way, so it is a ___.',
          ['The dried flowers came from an open grassy field, the ___.','The jars under the cloth remind us of an open field of flowers, the ___.']],
        labels: ['Three little green leaflets grow on this meadow plant.','The bee collects nectar from this part of a plant.']
      },
      {
        notes: ['Look for a low ___ plant with three leaflets and a round white flower.','The hive holds a ___ made of six-sided wax cells.','The swarm hangs from a ___ tree with long leaves over the creek.','A bridge can guide us on a map because it is a familiar ___.',
          ['Beyond the white patch is a wide field of grass and flowers, the ___.','Beyond the yellow gate is a wide field of grass and flowers, the ___.']],
        labels: ['Look down for a plant with three little leaflets.','Look for the part with petals that a bee might visit.']
      },
      {
        notes: ['A lantern with three little leaflets looks like a ___ plant.','Six-sided lamps fit together like the wax cells of a ___.','Long, thin leaves hang over the path from a ___ tree.','The tall fair tent helps us find our way, so it is a useful ___.',
          ['Follow the three leaves into the open field of flowers, the ___.','Follow the six sides into the open field of flowers, the ___.']],
        labels: ['This three-leaf plant grows along the path to the fair.','Each fair lantern opens like this part of a plant with petals.']
      }
    ],
    cora: [
      {
        notes: ['A wave hits the rocks and throws salty ___ onto the glass.','When it is too foggy to see, boats can hear the loud ___.','My shout bounces off the cliff and I hear its ___.','A glass ___ splits white light into a rainbow on the wall.',
          ['Above the three winks, stars form a named picture, a ___.','Above the sweeping light, stars form a named picture, a ___.']],
        labels: ['A sailor steers this across the dark water.','A soft patch of light shines through the clean glass.']
      },
      {
        notes: ['A wave splashes the deck with salty ___.','To warn the ferry in the fog, Cora blows the loud ___.','The horn sounds once, but we hear its ___ from the rocks.','The keeper holds a glass ___ near the lamp to make a rainbow.',
          ['As the fog clears above the window, stars make a named picture, a ___.','As the fog clears above the lantern, stars make a named picture, a ___.']],
        labels: ['The ferry is one kind of this watercraft.','This soft light shines through the mist.']
      },
      {
        notes: ['Below the balcony, a breaking wave sends ___ over the rocks.','The children hear the loud ___ that warns boats in thick fog.','I clap once and hear the ___ bounce back from the wall.','Pass white light through this glass ___ to split it into colors.',
          ['The triangle belongs to a named group of stars, a ___.','The line belongs to a named group of stars, a ___.']],
        labels: ['This little vessel sails under the stars.','The projector leaves a soft light on the wall.']
      }
    ]
  };
  function villageTask(trial, plan, selected) {
    if (!trial || !trial.village || !trial.stop || !plan || plan.world || trial.village !== plan.visitorId) return trial;
    var index = villageSlot(plan, selected);
    if (index < 0 || trial.villageTask === selected.id) return trial;
    var work = VILLAGE_WORK[trial.village][plan.episode - 1][index];
    var book = VILLAGE_NOTEBOOKS[trial.village][plan.episode - 1];
    var t = Object.assign({}, trial, { villageTask: selected.id, taskTitle: work[0] });
    if (trial.board) {
      villageMath(t, work);
      t.choices = trial.choices;
    } else if (trial.activity === 'sound_sort') {
      t.prompt = work[0] + '. Which card matches the ' + VILLAGE_STUDIES[t.village].phonics.sort + '?';
    } else if (t.activity === 'missing_letter') {
      t.prompt = work[0] + '. Finish the label. ' + book.labels[t.row];
    } else if (t.activity === 'vocab_context') {
      var note = t.row === 0 ? VILLAGE_STUDIES[t.village].vocab.endings[plan.episode - 1] : book.notes[t.row - 4];
      t.masked = t.vocabBlank = Array.isArray(note) ? note[index] : note;
      t.explain = t.masked.replace('___', t.word);
    } else t.prompt = work[0] + '. ' + trial.prompt;
    return t;
  }
  function villageMeaningHint(definition) {
    return (/^to /.test(definition) ? 'Choose the word that means ' : 'Look for ') + definition + '.';
  }
  function villageQuestion(t) {
    var read = t.prompt;
    if (t.strand === 'vocab') {
      if (t.masked) read += ' ' + t.masked.replace(/___+/g,'blank');
      read += ' ' + t.choices.map(function (w) { return w + '.'; }).join(' ');
    } else if (t.activity === 'sound_sort') read += ' Sort the word ' + t.word + '.';
    else if (t.board) {
      if (t.board.kind === 'bram' && !t.stop) read += ' ' + clockClue(t.board.step);
      if (t.board.kind === 'oren' && !t.stop) read += t.board.b === 1 ? ' One roll sits on a tray of ten.' : ' There are ' + t.board.b + ' rolls on a tray of ten.';
    }
    return read;
  }
  function villageRetry(t,chosen) {
    var b = t.board;
    if (b) {
      if (b.kind === 'oren') return +chosen === b.b ? 'That counts the ones already there. Count just the spaces you need to fill.' :
        'Put the two parts together. Do they make ten?';
      if (b.kind === 'bram') {
        var guess = trailClock(chosen), time = trailClock(t.word);
        if (guess && guess.minute === time.minute) return 'Check the short hand. If it is between two numbers, read the hour it just passed.';
        return t.stop === 2 ? t.hint : 'Check the long hand. Twelve means a new hour. Six means thirty minutes past.';
      }
      if (b.kind === 'tessa') return +chosen === b.a && b.b ? 'That is the end mark. Start counting at the other end of the sample.' :
        'Count the spaces between marks. Move one centimeter before you say one.';
      if (b.kind === 'linden') return +chosen === b.a + b.b ? 'Adding the two numbers counts a row and a column. Count every cell in every row.' :
        'Check for an extra or missing row. Each complete row adds the same amount.';
      return 'Try your jump between the first two numbers. Does it fit there too?';
    }
    if (t.strand === 'vocab') {
      var rows = VILLAGE_STUDIES[t.village].vocab.words;
      var other = rows.find(function (row) { return row[0] === chosen || row[1] === chosen; });
      return (other ? '“' + other[0] + '” means ' + other[1] + '. ' : '') + t.hint;
    }
    var entry = VILLAGE_STUDIES[t.village].phonics;
    if (t.activity === 'decoding') return 'Read the whole word. ' + entry.words[t.row][1] + ' ' + entry.example[1];
    return 'Check the ' + entry.sort + '. ' + entry.example[1];
  }
  function markVillagePart(doc,host,trial) {
    var w = trial.word, i = trial.partIndex;
    host.appendChild(doc.createTextNode(w.slice(0,i)));
    host.appendChild(htmlEl(doc,'mark','st-pattern-mark',trial.part));
    host.appendChild(doc.createTextNode(w.slice(i + trial.part.length)));
  }

  function villagePart(unit, word) {
    return word.indexOf(unit.parts[0]) >= 0 ? 0 : 1;
  }
  function villageScenes(vid, subject, route, words, seed, pictures, clips) {
    var host = VILLAGE_STUDIES[vid], unit = host[subject], rng = mulberry32(hashSeed(seed + '-village'));
    var deck = subject === 'math' ? (words.length === 10 ? [words.slice(0,4),words.slice(4,8),words.slice(8)] : lessonStops(words,rng)) :
      [[0,1,2,3],shuffle([4,5,6,7],rng),subject === 'phonics' ? [1,0] : [8,0]];
    return route.map(function (id, slot) {
      var scene = { id:id, title:unit.title, subtitle:unit.goal };
      if (subject === 'phonics' && slot === 1) scene.bins = unit.parts.map(function (part, i) {
        return { id: 'team-' + part, label: unit.bins[i] };
      });
      scene.trials = deck[slot].map(function (k) {
        var row = subject === 'math' ? null : unit.words[k], w = row ? row[0] : k;
        var t = { scene:id, village:vid, stop:slot, row:k, strand:subject, word:w, charm:'travel',
          pictureAfter:pictures[w] || '', audioUri:clips[w] || '' };
        if (subject === 'math') {
          villageMath(t);
        } else if (subject === 'phonics') {
          var side = villagePart(unit,w), part = unit.parts[side];
          t.part = part; t.partIndex = w.indexOf(part);
          t.hint = unit.example[1];
          t.explain = w + ' · ' + unit.bins[side];
          if (slot === 0) {
            t.activity = 'decoding'; t.mechanic = 'brook'; t.target = w; t.choices = [w,row[2]];
            t.prompt = 'Find the word. ' + row[1]; t.soundBlendFallback = true;
          } else if (slot === 1) {
            t.activity = 'sound_sort'; t.mechanic = 'crates'; t.target = 'team-' + part;
            t.choices = scene.bins.map(function (b) { return b.id; });
            t.prompt = 'Which card matches the ' + unit.sort + '?';
          } else {
            t.activity = 'missing_letter'; t.mechanic = 'lantern'; t.target = part;
            t.masked = w.replace(part, '___'); t.choices = unit.parts.slice();
            t.prompt = 'Finish the label. ' + row[1];
          }
        } else {
          var field = slot ? 0 : 1;
          // Keep the last inference free of synonyms and other defensible
          // nouns (for instance a landmark could also be a clue).
          var others = !k && slot ? [1,2] : shuffle([0,1,2,3,4,5,6,7,8].filter(function (i) { return i !== k; }), rng);
          t.activity = slot ? 'vocab_context' : 'vocab_meaning'; t.mechanic = slot ? 'meadow' : 'brook';
          t.vocabDef = row[1]; t.vocabBlank = row[2]; t.standardExample = t.standardMeaning = false;
          t.target = row[field]; t.choices = [t.target,unit.words[others[0]][field],unit.words[others[1]][field]];
          t.prompt = slot ? 'Which word completes the note?' : 'What does “' + w + '” mean here?';
          t.masked = slot ? row[2] : '';
          t.explain = row[2].replace('___',w);
          t.hint = slot ? villageMeaningHint(row[1]) : t.explain;
        }
        if (t.activity !== 'sound_sort') t.choices = shuffle(t.choices, rng);
        return t;
      });
      return scene;
    });
  }
  function villageStudyId(vid,subject,raw) {
    var preset = villageLesson(vid,subject);
    if (!preset) return '';
    var items = lessonItems(subject,raw), expected = lessonItems(subject,preset.words);
    if (JSON.stringify(items) !== JSON.stringify(expected)) return '';
    if (subject === 'vocab' && JSON.stringify(lessonContent(subject,raw)) !== JSON.stringify(lessonContent(subject,preset.words))) return '';
    return vid;
  }

  function isHarborStudy(visitor, words) {
    return visitor.id === 'mina' && words.indexOf('ship') >= 0 && words.indexOf('chip') >= 0 &&
      words.every(function (word) { return Object.prototype.hasOwnProperty.call(HARBOR_LABELS, word); });
  }
  function harborLabelScenes(route, words, seed, pictures, audioClips) {
    var rng = mulberry32(hashSeed(seed + '-harbor'));
    // Both signals and every fork share the same ten original challenges.
    // Deal the full list before repeating. The last return to ship asks for
    // its spelling, not a second recognition of the picture.
    var remaining = shuffle(words.filter(function (w) { return w !== 'ship'; }), rng);
    var deck = ['ship'].concat(remaining);
    while (deck.length < 9) deck = deck.concat(shuffle(remaining, rng));
    var groups = [deck.slice(0, 4), deck.slice(4, 8), [deck[8], 'ship']];
    var names = ['Repair the dock labels', 'Sort the signal cards', 'Light the landing'];
    return route.map(function (id, stop) {
      var scene = { id: id, title: names[stop], subtitle: 'Tell sh and ch apart to finish the harbor chart.' };
      if (stop === 1) scene.bins = [{ id: 'dg-sh', label: 'Starts with sh' }, { id: 'dg-ch', label: 'Starts with ch' }];
      scene.trials = groups[stop].map(function (word, pos) {
        var cue = HARBOR_LABELS[word], onset = word.slice(0, 2), mask = '__' + word.slice(2);
        var t = { scene: id, word: word, charm: 'travel', harborLabel: true, pictureAfter: pictures[word] || '', audioUri: audioClips[word] || '',
          hint: 'Stretch the quiet sh sound, as in shark. Start ch with a short catch, as in chalk. Blend with the rest of the word.' };
        if (stop === 0) {
          t.activity = 'decoding'; t.target = word; t.choices = shuffle([word, cue[1]], rng); t.mechanic = 'brook';
          t.prompt = pos === 0 ? 'Which label belongs on the big boat in Mina’s chart?' : 'Find the label. ' + cue[0];
          t.soundBlendFallback = true;
        } else if (stop === 1) {
          t.activity = 'sound_sort'; t.target = 'dg-' + onset; t.choices = ['dg-sh', 'dg-ch']; t.mechanic = 'crates';
          t.prompt = 'Which signal card matches the first sound in “' + word + '”?';
        } else {
          t.activity = 'missing_letter'; t.target = onset; t.choices = shuffle(['sh', 'ch'], rng); t.mechanic = 'lantern';
          t.masked = mask; t.prompt = pos === 1 ? 'Light the right berth. Finish the label for the large boat.' : 'Finish the pier sign. ' + cue[0];
        }
        return t;
      });
      return scene;
    });
  }
  function harborContrast(trial, picked) {
    var first = trial.word.slice(0, 2);
    var other = first === 'sh' ? 'ch' : 'sh';
    var example = picked === 'chip' || (trial.word === 'ship' && picked === 'ch') ? 'A chip is a small piece. The ferry is a big boat. ' :
      (trial.word === 'chin' && picked === 'shin' ? 'Your shin is on your leg. Look for the part on your face. ' : '');
    return { note: example + 'Say “' + (other === 'sh' ? 'shark' : 'chalk') + ',” then “' + (first === 'sh' ? 'shark' : 'chalk') +
        '.” Try ' + first + ' + ' + trial.word.slice(2) + ' and read the label again.', diffIdx: 0, pair: [other, first] };
  }
  function putFirst(groups, word, slot) {
    if (!groups[slot] || !groups[slot].length) return;
    var inSlot = groups[slot].indexOf(word);
    if (inSlot >= 0) {
      if (inSlot > 0) {
        var tmp = groups[slot][0];
        groups[slot][0] = word;
        groups[slot][inSlot] = tmp;
      }
      return;
    }
    groups.some(function (list) {
      var index = list.indexOf(word);
      if (index < 0) return false;
      list[index] = groups[slot][0]; groups[slot][0] = word; return true;
    });
  }
  var HARBOR_SIGNAL_DEF = 'a sign or sound that sends a message';
  // Only the authored set gets this sequence. A teacher's alternate sense of
  // a word (or an edited example) must keep its own definition and context.
  var HARBOR_VOCAB = [
    ['signal', HARBOR_SIGNAL_DEF, 'The captain waves a flag as a ___ to turn.'],
    ['ferry', 'a boat that carries people across water', 'We rode the ___ across the bay.'],
    ['fog', 'a cloud near the ground or water', 'Thick ___ hides the far shore.'],
    ['chart', 'a map used to find a way on the water', 'Mina finds our island on the ___.'],
    ['crew', 'the people who work together on a boat', 'The ___ work together to raise the sail.'],
    ['pennant', 'a long, narrow flag', 'A gold ___ flutters above the mist.'],
    ['pier', 'a walkway built out over water', 'We walk to the end of the ___ to meet the boat.'],
    ['channel', 'a path of deeper water for boats', 'The captain follows the deep ___ between the rocks.'],
    ['berth', 'a space where a boat can tie up', 'The ferry pulls into its ___ beside the pier.']
  ];
  function harborVocabulary() { return HARBOR_VOCAB.map(function (row) { return row.join(' | '); }).join('\n'); }
  function isHarborVocabulary(visitor, entries) {
    return visitor.id === 'mina' && entries.length === HARBOR_VOCAB.length && entries.every(function (e, i) {
      var row = HARBOR_VOCAB[i];
      return row[0] === e.word && row[1] === e.def && row[2] === e.blank;
    });
  }
  function harborVocabScenes(route, seed, pictures, clips) {
    var rng = mulberry32(hashSeed(seed + '-harbor-vocab'));
    var jobs = ['Read Mina’s chart', 'Send the message', 'Write the last log entry'];
    return route.map(function (id, slot) {
      var scene = { id: id, title: jobs[slot], subtitle: 'Use the clues in the harbor log.' };
      scene.trials = [[0, 1, 2, 3], [4, 5, 6, 7], [8, 0]][slot].map(function (k) {
        var row = HARBOR_VOCAB[k], word = row[0], def = row[1], blank = row[2];
        var field = slot ? 0 : 1, others = shuffle(HARBOR_VOCAB.filter(function (other) { return other[0] !== word; }), rng);
        var prompt = slot ? 'Which word belongs in the log?' : 'What does “' + word + '” mean on Mina’s chart?';
        if (k === 0 && slot === 0) prompt = '“How can we send the crew a signal?” Mina asks. What is a signal?';
        if (k === 0 && slot === 2) blank = 'The crew knew where to turn because they noticed our ___.';
        if (k === 5) blank = 'Mina keeps a gold ___ folded in the signal box.';
        return { activity: slot ? 'vocab_context' : 'vocab_meaning', mechanic: slot ? 'meadow' : 'brook', scene: id,
          word: word, target: row[field], choices: shuffle([row[field], others[0][field], others[1][field]], rng),
          prompt: prompt, masked: slot ? blank : '', hint: slot ? 'Think of ' + def + '.' :
            (k ? blank.replace('___', word) : 'A wave can mean “come here.” Look for the meaning that lets one person tell another something.'),
          vocabDef: def, vocabBlank: blank, charm: 'travel', pictureAfter: pictures[word] || '', audioUri: clips[word] || '',
          spellingOnly: false, meaningOnly: false, harborMeaning: true, standardExample: false, standardMeaning: false };
      });
      return scene;
    });
  }
  var TRAIL_JOBS = {
    oren: ['Read the bakery order', 'Pack the hill basket', 'Set the picnic places'],
    mina: ['Check the harbor chart', 'Get a message to the crew', 'Mark the safe landing'],
    bram: ['Check the time cards', 'Set the chimes', 'Start the tower clock'],
    tessa: ['Read the seed packets', 'Label the moonflowers', 'Open the moon garden'],
    linden: ['Trace the bees’ route', 'Fill the honey jars', 'Send the jars to market'],
    cora: ['Read the weather log', 'Set the light pattern', 'Guide the boats past the rocks']
  };
  function setSceneJob(scene, slot, runObj) {
    var plan = runObj && runObj.plan;
    if (!plan) return scene;
    var ep = plan.episode;
    if (!plan.world && runObj.visitor.id === 'mina' && runObj.harborStudy && slot === 2 && ep > 1) {
      scene.title = ep === 2 ? 'Mark the channel' : 'Light the parade';
      scene.trials[1].prompt = ep === 2 ? 'Identify the boat that saw the buoy drift. Finish its label.' :
        'The ferry leads the parade. Finish the label for this large boat.';
    }
    if (plan.jobs && plan.jobs[slot]) {
      scene.job = plan.jobs[slot];
      scene.trials.forEach(function (t) { t.job = scene.job; });
    }
    return scene;
  }

  function connectScene(scene, visitor, slot) {
    var jobs = TRAIL_JOBS[visitor.id];
    scene.job = jobs[slot];
    scene.trials.forEach(function (t, i) {
      t.job = scene.job;
      t.itemType = t.fraction ? 'fraction-bar' : t.activity;
    });
    return scene;
  }

  function createStoryRun(config) {
    var cfg = config && typeof config === 'object' ? config : {};
    var subject = cfg.subject === 'math' ? 'math' : (cfg.subject === 'vocab' ? 'vocab' : 'phonics');
    var classicMechanics = !!cfg.classicMechanics;
    var meanings = false;
    var seedRaw = cleanStr(cfg.seed, 40) || 'wordwright-1';
    var seed = hashSeed(seedRaw), rng = mulberry32(seed);
    var weather = WEATHER_MOODS[seed % WEATHER_MOODS.length];
    // Preserve exact Day-1 classic rng() draw count and 4-visitor modulo for backwards compatibility.
    var classicAutoVisitor = VILLAGE_VISITORS[Math.floor(rng() * 4)];
    var opening = PIP_OPENINGS[Math.floor(rng() * PIP_OPENINGS.length)];
    var unlocked = Array.isArray(cfg.unlockedIds) ? cfg.unlockedIds : [];
    var cfgRooms = (cfg.unlockedRooms && typeof cfg.unlockedRooms === 'object') ? cfg.unlockedRooms : null;
    var indoorDone = unlocked.filter(function (id) { return ITEM_BY_ID[id] && ITEM_BY_ID[id].room === 'cottage'; }).length;
    var porchOpenRun = !!(cfgRooms && cfgRooms.porch) || indoorDone >= 3 || unlocked.some(function (id) { return ITEM_BY_ID[id] && ITEM_BY_ID[id].room === 'porch'; });
    var obsOpenRun = !!(cfgRooms && cfgRooms.observatory) || unlocked.length >= 6 || unlocked.some(function (id) { return ITEM_BY_ID[id] && ITEM_BY_ID[id].room === 'observatory'; });
    var eligiblePool = CRAFT_ITEMS.filter(function (it) {
      if (it.room === 'porch' && !porchOpenRun) return false;
      if (it.room === 'observatory' && !obsOpenRun) return false;
      return unlocked.indexOf(it.id) < 0;
    });
    if (!eligiblePool.length) eligiblePool = CRAFT_ITEMS.filter(function (it) { return unlocked.indexOf(it.id) < 0; });
    var rewardPool = eligiblePool.length ? eligiblePool : CRAFT_ITEMS;
    var rewardIdx = Math.floor(rng() * rewardPool.length);
    var reward = rewardPool[rewardIdx];
    var rewardOptions = [reward];
    if (rewardPool.length > 1) rewardOptions.push(rewardPool[(rewardIdx + 1) % rewardPool.length]);
    var learner = cleanStr(cfg.learner || '', 40);
    var title = cleanStr(cfg.title || (subject === 'math' ? 'Harbor Math Errand' : (subject === 'vocab' ? 'Village Word Errand' : 'Brook Trail Errand')), 64);

    var pictures = Object.create(null), audioClips = Object.create(null);
    if (cfg.pictures && typeof cfg.pictures === 'object') Object.keys(cfg.pictures).forEach(function (k) { if (!PROTO_BLOCK[k]) { var u = safeImageUri(cfg.pictures[k]); if (u) pictures[k.toLowerCase()] = u; } });
    if (cfg.audioClips && typeof cfg.audioClips === 'object') Object.keys(cfg.audioClips).forEach(function (k) { if (!PROTO_BLOCK[k]) { var a = safeAudioUri(cfg.audioClips[k]); if (a) audioClips[k.toLowerCase()] = a; } });

    var prev = Array.isArray(cfg.previousRoute) ? cfg.previousRoute : [];
    // Resolving an automatic path must not advance the shuffle used by the
    // answer key. A shared link names its stops explicitly on another device.
    var routeRng = rng.fork();
    var explicitRouteKey = (cfg.route && cfg.route !== 'classic') ? normalizeRouteKey(cfg.route) : '';
    var explicitRouteParts = explicitRouteKey ? explicitRouteKey.split('-') : null;
    var exp1 = cfg.route === 'classic' ? 'brook' : (STOP1_IDS.indexOf(cfg.stop1) >= 0 ? cfg.stop1 : (explicitRouteParts ? explicitRouteParts[0] : ''));
    var exp2 = cfg.route === 'classic' ? 'crates' : (STOP2_IDS.indexOf(cfg.stop2) >= 0 ? cfg.stop2 : (explicitRouteParts ? explicitRouteParts[1] : ''));
    var exp3 = cfg.route === 'classic' ? 'lantern' : (STOP3_IDS.indexOf(cfg.stop3) >= 0 ? cfg.stop3 : (explicitRouteParts ? explicitRouteParts[2] : ''));
    var prevKey = normalizeRouteKey(prev);
    var auto1, auto2, auto3;
    if (prevKey) {
      var prevIdx = PATHWAY_CYCLE.indexOf(prevKey);
      var nextParts = PATHWAY_CYCLE[prevIdx >= 0 ? (prevIdx + 1) % PATHWAY_CYCLE.length : 0].split('-');
      auto1 = nextParts[0]; auto2 = nextParts[1]; auto3 = nextParts[2];
    } else {
      auto1 = routeRng() < 0.5 ? 'brook' : 'train';
      auto2 = routeRng() < 0.5 ? 'crates' : 'garden';
      auto3 = 'lantern';
    }
    var routeStop1 = exp1 || auto1;
    var routeStop2 = exp2 || auto2;
    var routeStop3 = exp3 || ((exp1 || exp2) ? 'lantern' : auto3);
    var hasNewBiome = routeStop1 === 'bridge' || routeStop2 === 'meadow' || routeStop3 === 'lighthouse';
    var chosenStory = VILLAGE_VISITORS.find(function (v) { return v.id === cfg.story; });
    var visitor = chosenStory || classicAutoVisitor;
    if (!chosenStory) {
      if (routeStop3 === 'lighthouse' && routeRng() < 0.65) visitor = VILLAGE_VISITORS.find(function (v) { return v.id === 'cora'; }) || classicAutoVisitor;
      else if (routeStop2 === 'meadow' && routeRng() < 0.65) visitor = VILLAGE_VISITORS.find(function (v) { return v.id === 'linden'; }) || classicAutoVisitor;
      else if (hasNewBiome || prevKey) visitor = VILLAGE_VISITORS[Math.floor(routeRng() * VILLAGE_VISITORS.length)];
    }
    if (hasNewBiome) {
      var weighted = pickBiomeWeightedRewards(rewardPool, [routeStop1, routeStop2, routeStop3], routeRng);
      if (weighted.length) { reward = weighted[0]; rewardOptions = weighted; }
    }

    var sourceItems, scenes = [], focusStudy = '', entries = null;
    var fractions = subject === 'math' && fractionList(cfg.items || cfg.words).slice(0, 24);
    var clocks = subject === 'math' && clockList(cfg.items || cfg.words).slice(0,24);
    var village = clocks && clocks.length ? 'bram' : villageStudyId(visitor.id,subject,cfg.items || cfg.words);
    if (village) {
      sourceItems = lessonItems(subject,cfg.items || cfg.words).slice(0,24);
      if (subject === 'vocab') entries = parseVocabList(cfg.items || cfg.words);
      scenes = villageScenes(village,subject,[routeStop1,routeStop2,routeStop3],sourceItems,seedRaw,pictures,audioClips);
    } else if (fractions && fractions.length) {
      sourceItems = fractions;
      var groups = lessonStops(fractions, rng);
      putFirst(groups, '1/2', 1);
      [routeStop1, routeStop2, routeStop3].forEach(function (stopId, slot) {
        scenes.push(fractionScene(stopId, slot, groups[slot], rng));
      });
    } else if (subject === 'math') {
      var facts = parseMathList(cfg.items || cfg.words); sourceItems = facts.map(function (f) { return f.expr; });
      var mathStops = lessonStops(facts, rng);
      if (routeStop2 === 'crates') {
        var aroundTen = function (f) { return f.answer < 10 ? 'lt10' : (f.answer === 10 ? 'eq10' : 'gt10'); };
        var parity = function (f) { return f.answer % 2 === 0 ? 'even' : 'odd'; };
        var varies = facts.some(function (f) { return aroundTen(f) !== aroundTen(facts[0]); });
        balanceDock(mathStops, varies ? aroundTen : parity);
      }
      var s1F = mathStops[0], s2F = mathStops[1], s3F = mathStops[2];
      var mCtx = { pictures: pictures, audioClips: audioClips, classicMechanics: classicMechanics };
      if (routeStop1 === 'train') {
        scenes.push({ id: 'train', title: 'Meadow Word Express', subtitle: 'Couple the rail car that matches each engine number.', trials: s1F.map(function (f) {
          var seenAns = Object.create(null);
          seenAns[f.answerText] = true;
          var alt = [];
          shuffle(facts.filter(function (o) { return o.answer !== f.answer; }), rng).forEach(function (o) {
            if (alt.length < 3 && !seenAns[o.answerText]) { seenAns[o.answerText] = true; alt.push(o); }
          });
          var choices = shuffle([f.expr].concat(alt.map(function (o) { return o.expr; })), rng);
          if (choices.length < 4) {
            var seenExpr = Object.create(null);
            choices.forEach(function (e) { seenExpr[e] = true; });
            var sym = f.op === '*' ? ' \u00d7 ' : (f.op === '/' ? ' \u00f7 ' : (f.op === '-' ? ' \u2212 ' : ' + '));
            var deltas = f.op === '/' ? [f.b, -f.b, f.b * 2, -f.b * 2, f.b * 3] : [1, 2, -1, 3, -2, 4, -3];
            for (var di = 0; di < deltas.length && choices.length < 4; di++) {
              if (f.op === '/' && f.b < 1) break;
              var candA = (f.op === '*' && f.b === 0) ? Math.max(1, f.a) : (f.a + deltas[di]);
              var candB = (f.op === '*' && f.b === 0) ? (di + 1) : f.b;
              if (candA < 1 || candA > 999 || candB < 0) continue;
              var parsedC = parseMathFact(candA + sym + candB);
              if (parsedC && parsedC.answer !== f.answer && (f.answer < 0 || parsedC.answer >= 0) && !seenExpr[parsedC.expr] && !seenAns[parsedC.answerText]) {
                seenExpr[parsedC.expr] = true;
                seenAns[parsedC.answerText] = true;
                choices.push(parsedC.expr);
              }
            }
            choices = shuffle(choices, rng);
          }
          return { activity: 'math_rehearsal', scene: 'train', word: f.expr, masked: 'Engine #' + f.answerText, target: f.expr, choices: choices, prompt: 'Which rail car equals ' + f.answerText + '?', hint: 'Work out each car separately. Keep the one that matches the engine number.', charm: 'travel', audioUri: audioClips[f.expr.toLowerCase()] || '' };
        }) });
      } else {
        var isBridgeM = routeStop1 === 'bridge';
        scenes.push({
          id: routeStop1,
          title: isBridgeM ? NEW_STOP_META.bridge.title : 'Stepping-Stone Brook',
          subtitle: isBridgeM ? NEW_STOP_META.bridge.subtitles.math : 'Cross the stream by choosing the matching answer stone.',
          trials: s1F.map(function (f) {
            if (isBridgeM) {
              var bridgeM = buildBridgeMathTrial(f, facts, rng, mCtx);
              if (bridgeM) return bridgeM;
            }
            return {
              activity: 'math_rehearsal', scene: routeStop1, word: f.expr, target: f.answerText,
              choices: shuffle([f.answerText].concat(makeMathDistractors(f, rng)), rng),
              prompt: (isBridgeM ? 'Tap the plank that equals ' : 'Tap the stone that equals ') + f.expr + '.',
              hint: 'Solve ' + f.expr + ' step by step.',
              charm: isBridgeM ? 'travel' : 'star', audioUri: audioClips[f.expr.toLowerCase()] || ''
            };
          })
        });
      }
      scenes.push(buildStop2Scene('math', routeStop2, s2F, facts, rng, mCtx));
      scenes.push(buildStop3Scene('math', routeStop3, s3F, facts, rng, mCtx));
    } else if (subject === 'vocab') {
      entries = parseVocabList(cfg.words || cfg.items); sourceItems = entries.map(function (e) { return e.word; });
      var vocabStops = lessonStops(entries, rng), vBins = vocabSortRules(entries);
      if (vBins && routeStop2 === 'crates') balanceDock(vocabStops, vBins[0].test);
      var s1V = vocabStops[0], s2V = vocabStops[1], s3V = vocabStops[2];
      var vCtx = { pictures: pictures, audioClips: audioClips, vBins: vBins, entries: entries, classicMechanics: classicMechanics };
      if (routeStop1 === 'train') {
        scenes.push({ id: 'train', title: 'Meadow Word Express', subtitle: 'Match each clue on the locomotive to the right word car.', trials: s1V.map(function (e) {
          var others = vocabAlternatives(e, entries, rng);
          return { activity: 'vocab_word', scene: 'train', word: e.word, masked: e.def, target: e.word, choices: shuffle([e.word].concat(others.map(function (o) { return o.word; })), rng), prompt: 'Which rail car matches this meaning?', hint: 'Sentence clue: ' + e.blank, vocabDef: e.def, vocabBlank: e.blank, charm: categoryForWord(e.word), pictureAfter: pictures[e.word] || '', audioUri: audioClips[e.word] || '' };
        }) });
      } else {
        var isBridgeV = routeStop1 === 'bridge';
        scenes.push({
          id: routeStop1,
          title: isBridgeV ? NEW_STOP_META.bridge.title : 'Stepping-Stone Brook',
          subtitle: isBridgeV ? NEW_STOP_META.bridge.subtitles.vocab : 'Match each vocabulary word to its meaning stone.',
          trials: s1V.map(function (e) {
            if (isBridgeV) {
              var bridgeV = buildBridgeVocabTrial(e, entries, rng, vCtx);
              if (bridgeV) return bridgeV;
            }
            var others = vocabAlternatives(e, entries, rng);
            return {
              activity: 'vocab_meaning', scene: routeStop1, word: e.word, target: e.def,
              choices: shuffle([e.def].concat(others.map(function (o) { return o.def; })), rng),
              prompt: isBridgeV ? ('Which meaning plank matches "' + e.word + '"?') : ('Which meaning matches "' + e.word + '"?'),
              hint: 'Think of how "' + e.word + '" is used: ' + e.blank.replace('___', e.word),
              vocabDef: e.def, vocabBlank: e.blank, charm: categoryForWord(e.word), pictureAfter: pictures[e.word] || '', audioUri: audioClips[e.word] || ''
            };
          })
        });
      }
      scenes.push(buildStop2Scene('vocab', routeStop2, s2V, entries, rng, vCtx));
      scenes.push(buildStop3Scene('vocab', routeStop3, s3V, entries, rng, vCtx));
    } else {
      var words = parseWordsList(cfg.words || cfg.items); sourceItems = words.slice();
      var wordStops = lessonStops(words, rng);
      focusStudy = studyId(words);
      // A first visit to a book or rhyme lesson includes its sound sort.
      // Honour a chosen route and keep alternating on return visits.
      var focus = PHONICS_STUDIES[focusStudy];
      if (!exp2 && !prev[1] && focus && (focus.rhyme || focus.book)) routeStop2 = 'crates';
      meanings = ['numbers','actions','nature'].indexOf(focusStudy) >= 0;
      var sortBins = routeStop2 === 'crates' ? detectPhonicsSortBins(words) : null;
      if (sortBins) balanceDock(wordStops, function (w) { return sortBins.findIndex(function (b) { return b.test(w); }); });
      var s1W = wordStops[0], s2W = wordStops[1], s3W = wordStops[2];
      var pCtx = { pictures: pictures, audioClips: audioClips, focusStudy: focusStudy, meanings: meanings, sortBins: sortBins, classicMechanics: classicMechanics };
      if (routeStop1 === 'train') {
        scenes.push({ id: 'train', title: 'Meadow Word Express', subtitle: 'Blend the sounds on the locomotive to couple the matching word car.', trials: s1W.map(function (w) {
          if (meanings) return makeMeaningTrial(w,'train',rng,pictures,audioClips);
          var blended = splitWordGraphemes(w).join(' \u00b7 ');
          return { activity: 'blending', scene: 'train', word: w, masked: blended, target: w, choices: shuffle([w].concat(makePhonicsDistractors(w, words, rng)), rng), prompt: 'Blend the sounds and pick the matching word car.', hint: 'Slide the sound tiles together from left to right without pausing.', charm: categoryForWord(w), pictureAfter: pictures[w] || '', audioUri: audioClips[w] || '' };
        }) });
      } else {
        var isBridgeP = routeStop1 === 'bridge';
        scenes.push({
          id: routeStop1,
          title: isBridgeP ? NEW_STOP_META.bridge.title : 'Stepping-Stone Brook',
          subtitle: isBridgeP ? NEW_STOP_META.bridge.subtitles.phonics : 'Read the sound clue first, then tap the matching stone. Pictures appear after you solve it.',
          trials: s1W.map(function (w) {
            if (meanings) return makeMeaningTrial(w, routeStop1, rng, pictures, audioClips);
            if (isBridgeP) {
              var bridgeP = buildBridgePhonicsTrial(w, words, rng, pCtx);
              if (bridgeP) return bridgeP;
            }
            var hasAud = !!(audioClips[w] && safeAudioUri(audioClips[w]));
            var clueInfo = buildPhonicsClueInfo(w, words, rng, isBridgeP ? 'plank' : 'stone', hasAud);
            return { activity: 'decoding', scene: routeStop1, word: w, target: w, choices: shuffle([w].concat(makePhonicsDistractors(w, words, rng)), rng), prompt: clueInfo.prompt, clueWord: clueInfo.clueWord, swapFrom: clueInfo.swapFrom || '', swapTo: clueInfo.swapTo || '', swapIdx: typeof clueInfo.swapIdx === 'number' ? clueInfo.swapIdx : -1, soundBlendFallback: !!clueInfo.soundBlendFallback, hint: 'This word has ' + splitWordGraphemes(w).length + ' sound parts. Say the clue word slowly, make the swap, and listen for the sound that changed.', charm: categoryForWord(w), pictureAfter: pictures[w] || '', audioUri: audioClips[w] || '' };
          })
        });
      }
      scenes.push(buildStop2Scene('phonics', routeStop2, s2W, words, rng, pCtx));
      scenes.push(buildStop3Scene('phonics', routeStop3, s3W, words, rng, pCtx));
    }

    var postCtx = { focusStudy: focusStudy, meanings: meanings, entries: entries, pictures: pictures };
    if (!village && (!fractions || !fractions.length)) scenes.forEach(function (scene) { postProcessTrailScene(scene, subject, postCtx); });
    var harborStudy = subject === 'phonics' && isHarborStudy(visitor, sourceItems);
    var harborVocab = subject === 'vocab' && isHarborVocabulary(visitor, entries);
    if (harborVocab) scenes = harborVocabScenes([routeStop1, routeStop2, routeStop3], seedRaw, pictures, audioClips);
    if (harborStudy) scenes = harborLabelScenes([routeStop1, routeStop2, routeStop3], sourceItems, seedRaw, pictures, audioClips);
    scenes.forEach(function (scene, i) { connectScene(scene, visitor, i); });
    var goal = village ? VILLAGE_STUDIES[village][subject].goal : harborStudy ? 'Read and spell words that begin with sh and ch. Use the labels to guide the crew.' : learningGoal(subject, sourceItems);
    if (harborVocab) goal = 'Use the harbor words in a log entry. Explain the message the crew received.';
    if (subject === 'vocab' && entries.some(function (e) { return e.spellingOnly; })) goal = 'Use the spelling or meaning clue to find a word. Try it in a sentence of your own.';
    return {
      id: 'story-trail-' + subject + '-' + seed, title: title, subject: subject, seedRaw: seedRaw, seed: seed, learner: learner,
      words: sourceItems, goal: normalizeAdventure(cfg.adventure).goal || goal, weather: weather, visitor: visitor, opening: opening, reward: reward, rewardOptions: rewardOptions,
      adventure: normalizeAdventure(cfg.adventure), harborStudy: harborStudy,
      villageStudy: village, harborVocab: harborVocab, skill: village ? VILLAGE_STUDIES[village][subject].skill : harborVocab ? 'signal-in-context' : harborStudy ? 'initial-sh-ch' : fractions && fractions.length ? 'equivalent-fractions' : cleanStr(cfg.skill, 64), pathway: cleanStr(cfg.pathway, 32), step: cleanStr(cfg.step, 8),
      phrases: Array.isArray(cfg.phrases) ? cfg.phrases.slice(0, 3).map(function (text) { return cleanStr(text, 80); }) : [],
      originalRoute: [routeStop1, routeStop2, routeStop3],
      // Identify the teacher's request, including auto-selection. The next
      // automatically chosen route or visitor may change after a completion.
      assignmentKey: String(hashSeed(JSON.stringify([subject, seedRaw, title, storyChoice(cfg.story),
        lessonContent(subject, cfg.words || cfg.items, sourceItems), exp1, exp2, exp3,
        cleanStr(cfg.skill, 64), cleanStr(cfg.pathway, 32), cleanStr(cfg.step, 8),
        Array.isArray(cfg.phrases) ? cfg.phrases.slice(0, 3) : [], classicMechanics, normalizeAdventure(cfg.adventure)]))),
      contentKey: hashSeed(JSON.stringify(lessonContent(subject, cfg.words || cfg.items, sourceItems))),
      route: [routeStop1, routeStop2, routeStop3], scenes: scenes, homeLang: HOME_ENCOURAGEMENT[cfg.homeLang] ? cfg.homeLang : '',
      classicMechanics: classicMechanics,
      hideCozyGarden: Boolean(cfg.hideCozyGarden)
    };
  }

  // A still picture for each story beat, including both ways to call and answer.
  // Look back at the pier from the wheelhouse. The incoming signal is
  // deliberately the only clue here. The shore view shows the reply.
  function harborWheelhouse(doc, episode, flag) {
    var night = episode === 3;
    var tone = '#173a46', rim = '#a9633e', wood = '#783e30', gold = '#ffd66a';
    var desc = 'From the wheelhouse you can see the pier. ' + (flag ?
      'A gold pennant is flying above Mina.' : 'One long note from Mina’s whistle carries over the water.');
    var svg = svgEl(doc, 'svg', { viewBox: '0 0 680 300', role: 'img', 'aria-label': desc, focusable: 'false',
      'class': 'st-wheelhouse', 'data-st-wheelhouse': flag ? 'gold-pennant' : 'brass-whistle' });
    var brush = storyBrush(doc), group = brush.group, path = brush.path, oval = brush.oval, box = brush.box;
    var paint = storyPaint(doc, svg, brush, 'st-bridge');
    var sky = paint('sky', night ? ['#18395f','#6b6591','#f4ae88'] : ['#619bab','#efd9aa','#fff3d7']);
    var sea = paint('waves', night ? ['#495b81','#143955'] : ['#528e9d','#14596b']);
    var shine = paint('shine', ['#fffbcf','#ffd274','#db7c32']);
    box(svg,0,0,680,166,sky);
    oval(svg,535,69,34,34,'#fff2c3',{ opacity:0.25 });
    oval(svg,535,69,22,22,'#fff6d8');
    if (night) {
      for (var s=0; s<32; s++) oval(svg,47+(s*157)%577,18+(s*43)%79,1+s%2,1+s%2,'#fff7ca',{opacity:.75});
    } else {
      path(svg,'M180 64q11 -12 24 -1q4 -17 28 -10q10 1 13 10h22l-4 5h-83z M380 93q18 -18 32 -5q21 -8 27 6h-59Z','#fff9de',null,null,{opacity:.65});
    }
    path(svg,'M0 130Q43 112 78 131T166 127Q244 103 321 126T462 124Q526 91 604 122L680 110V168H0Z',night?'#3d536e':'#658f91');
    path(svg,'M0 122Q78 142 136 130T266 148L399 158Q544 110 680 142V178H0Z',night?'#2a415c':'#527779');
    box(svg,0,158,680,105,sea);
    for (var n=0;n<49;n++) {
      var wx=26+(n*175)%622,wy=163+(n*29)%78;
      path(svg,'M'+wx+' '+wy+'q9 2 21 0',null,Math.abs(wx-520)<29?'#ffe5ac':'#d1ede6',1.2+n%3,{opacity:.32});
    }
    // The old lighthouse sits to the left of Mina. Its lamp is dark.
    var tower=group(svg,139,150,.9);
    path(tower,'M-21 0L-12 -72H12L21 0Z','#f9e4c3',tone,3);
    path(tower,'M-15 -53L14 -67L16 -48L-17 -31Z M-19 -18L18 -34L20 -14L-8 0H-21Z','#b84e3c');
    box(tower,-8,-94,16,22,'#536774',2,{stroke:tone,'stroke-width':3});
    box(tower,-19,-76,38,6,tone,2);
    path(tower,'M-19 -94L0 -108L19 -94Z','#b74a39',tone,3);
    path(svg,'M42 150L52 177H230L252 158L221 143Q194 127 148 145Z',night?'#213952':'#385d62');
    for (var k=0;k<6;k++) {
      box(svg,221+k*43,156,10,43,wood,2);
      box(svg,220+k*43,154,12,5,'#e9c98b',1);
    }
    box(svg,202,167,253,9,'#763d32',2);
    box(svg,202,163,253,5,'#e6ac70',2);
    var mina=group(svg,333,161,.95);
    path(mina,'M-8 -17L-10 0M8 -17L10 0',null,tone,8);
    path(mina,'M-17 -12L-12 -44Q0 -50 12 -44L18 -12Z','#244968',tone,2);
    path(mina,'M-7 -44L2 -36L7 -45M2 -36V-16',null,gold,2.8);
    oval(mina,0,-56,15,15,'#8f533d',{stroke:tone,'stroke-width':2});
    oval(mina,-5,-56,1.6,2,tone); oval(mina,5,-56,1.6,2,tone);
    path(mina,'M-15 -60L-21 -70Q-2 -82 21 -69L14 -60Z','#1e3953',tone,2);
    box(mina,-16,-64,32,4,gold,1); oval(mina,0,-70,3,3,gold);
    if (flag) {
      path(mina,'M11 -41L31 -57M-10 -41L-23 -29',null,tone,9);
      path(mina,'M31 -25V-125',null,tone,4);
      path(mina,'M32 -119Q52 -129 77 -115T126 -117L103 -94L121 -72Q98 -64 75 -80T32 -83Z',shine,'#794621',3);
      path(mina,'M39 -113Q59 -120 75 -108T110 -106',null,'#fff3ac',3);
      oval(mina,31,-57,6,6,'#945338'); oval(mina,31,-125,5,5,gold);
    } else {
      path(mina,'M12 -41L19 -33L11 -49',null,tone,8);
      box(mina,3,-52,30,7,gold,3,{stroke:'#5a4224','stroke-width':1.5});
      oval(mina,11,-48,5,5,'#91543c');
      [0,1,2].forEach(function(i) {
        var a=group(mina,40+i*18,-48,1+.53*i);
        path(a,'M0 -17Q16 0 0 17',null,tone,6);
        path(a,'M0 -17Q16 0 0 17',null,'#fff3be',3.6);
      });
    }
    if (episode===1) {
      path(svg,'M0 144Q150 118 273 144T573 144Q615 128 680 144V192Q505 169 314 188T0 190Z','#f6f7e6',null,null,{opacity:.62});
    } else if (episode===2) {
      var buoy=group(svg,206,206,1.1);
      path(buoy,'M-14 0H15L10 9H-9Z M-6 -4L-2 -28H2L8 -4', '#d45637',tone,2);
      box(buoy,-8,-20,16,5,'#ffefb8',1);oval(buoy,0,-30,4,4,'#ffc65a');
    } else {
      [200,473,555].forEach(function(x,i) {
        var hull=group(svg,x,197+(i%2)*12,.8);
        path(hull,'M-30 0H30L15 12H-15Z','#c76c52',tone,3);
        path(hull,'M0 -40V0',null,tone,3);
        oval(hull,0,-32,16,16,'#ffdc86',{opacity:.25});oval(hull,0,-32,7,10,shine);
      });
    }
    path(svg,'M0 0H680V27Q384 9 0 27ZM0 0H30L60 256H0ZM680 0H650L620 256H680Z',tone);
    path(svg,'M22 12L50 240M658 12L630 240M12 14Q359 -2 668 14',null,'#54808a',4);
    box(svg,0,231,680,70,tone);box(svg,0,231,680,12,rim); box(svg,0,231,680,4,'#e3ad72');
    var wheel=group(svg,340,316,1);
    for (var i=0;i<10;i++) {
      var spoke=group(wheel,0,0,1,{transform:'rotate('+(36*i)+')'});
      box(spoke,-7,-113,14,102,wood,6,{stroke:'#402b29','stroke-width':2});
      box(spoke,-5,-109,6,27,rim,3);box(spoke,-8,-95,16,6,shine,2);
    }
    oval(wheel,0,0,80,80,'none',{stroke:'#472d2a','stroke-width':22});
    oval(wheel,0,0,80,80,'none',{stroke:rim,'stroke-width':16});
    oval(wheel,0,0,84,84,'none',{stroke:'#db9559','stroke-width':3});
    oval(wheel,0,0,29,29,shine,{stroke:wood,'stroke-width':5});
    var dial=group(svg,153,278,1);
    oval(dial,0,0,30,30,shine);oval(dial,0,0,25,25,'#fef1c9',{stroke:tone,'stroke-width':2});
    for (var j=0;j<12;j++) box(dial,-1,-23,2,4,tone,0,{transform:'rotate('+(j*30)+')'});
    path(dial,'M-4 -2L11 -17L4 2Z','#c94c31');path(dial,'M-4 -2L-11 17L4 2Z',tone);
    box(svg,474,255,113,38,'#0d2736',6);
    [0,1,2].forEach(function(j){oval(svg,497+j*33,274,10,10,j===1?'#eca93e':'#7cb7aa',{stroke:'#395462','stroke-width':3});});
    return svg;
  }

