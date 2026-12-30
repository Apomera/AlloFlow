// Thin React wrapper for Wordwright's Cottage & Story Trail (packets_story_trail.js).
// Zero AI, zero network, zero innerHTML. Designed to let AlloFlow mount the exact same
// deterministic 90s storybook engine used by Packets, plus convert private teacher
// havenRewards events into cozy cottage souvenirs without duplicating room code.
import React, { useEffect, useRef, useState } from 'react';

const REWARDS_SEEN_KEY = 'alloflow-story-trail-rewards-seen/1';
const PROTO_BLOCK = { __proto__: 1, constructor: 1, prototype: 1 };
const VALID_STOP1 = { brook: 1, train: 1, bridge: 1 };
const VALID_STOP2 = { crates: 1, garden: 1, meadow: 1 };
const VALID_STOP3 = { lantern: 1, lighthouse: 1 };
const SHORT_STOP_LABELS = {
  brook: 'Brook',
  train: 'Express',
  bridge: 'Mill Bridge',
  crates: 'Dock',
  garden: 'Orchard',
  meadow: 'Meadow',
  lantern: 'Lantern',
  lighthouse: 'Lighthouse',
};

function safeJsonParse(raw) {
  if (typeof raw !== 'string') return null;
  try {
    return JSON.parse(raw, (k, v) => (PROTO_BLOCK[k] ? undefined : v));
  } catch (_) {
    return null;
  }
}

export function loadSeenRewardIds(win) {
  try {
    const st = win && win.localStorage;
    if (!st || typeof st.getItem !== 'function') return [];
    const parsed = safeJsonParse(st.getItem(REWARDS_SEEN_KEY));
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === 'string').slice(0, 120) : [];
  } catch (_) {
    return [];
  }
}

export function saveSeenRewardIds(win, ids) {
  try {
    const st = win && win.localStorage;
    if (!st || typeof st.setItem !== 'function') return false;
    st.setItem(REWARDS_SEEN_KEY, JSON.stringify((ids || []).slice(0, 120)));
    return true;
  } catch (_) {
    return false;
  }
}

export function createLocalSpeakFallback(win) {
  const targetWin = win || (typeof window !== 'undefined' ? window : null);
  let activeSettle = null;

  const warmVoices = () => {
    try {
      const synth = targetWin && targetWin.speechSynthesis;
      if (synth && typeof synth.getVoices === 'function') synth.getVoices();
    } catch (_) {}
  };
  warmVoices();

  const stopFallbackSpeech = () => {
    const prev = activeSettle;
    activeSettle = null;
    if (typeof prev === 'function') {
      try { prev(); } catch (_) {}
    }
    try {
      const synth = targetWin && targetWin.speechSynthesis;
      if (synth && typeof synth.cancel === 'function') synth.cancel();
    } catch (_) {}
  };

  const speakFallback = (text, rate, onDone) => {
    const clean = String(text || '').replace(/\s+/g, ' ').trim();
    const done = typeof onDone === 'function' ? onDone : () => {};
    if (!clean) { done(); return false; }
    try {
      const synth = targetWin && targetWin.speechSynthesis;
      const Utterance = targetWin && targetWin.SpeechSynthesisUtterance;
      if (!synth || typeof synth.speak !== 'function' || typeof Utterance !== 'function') {
        done();
        return false;
      }
      const rawVoices = typeof synth.getVoices === 'function' ? synth.getVoices() : [];
      const voices = Array.isArray(rawVoices) ? rawVoices : [];
      const localVoice = voices.find((v) => v && v.localService === true && /^en(?:[-_]|$)/i.test(String(v.lang || '')));
      if (!localVoice) {
        done();
        return false;
      }
      stopFallbackSpeech();
      const utt = new Utterance(clean);
      utt.lang = localVoice.lang || 'en-US';
      utt.voice = localVoice;
      const baseRate = Number(rate) || 0.96;
      utt.rate = Math.max(0.5, Math.min(2.0, baseRate));
      let settled = false;
      const finish = () => {
        if (settled) return;
        settled = true;
        if (activeSettle === finish) activeSettle = null;
        done();
      };
      activeSettle = finish;
      utt.onend = finish;
      utt.onerror = finish;
      synth.speak(utt);
      return true;
    } catch (_) {
      done();
      return false;
    }
  };

  return { speakFallback, stopFallbackSpeech, warmVoices };
}

export function ensureStoryTrailAssets(doc) {
  const targetDoc = doc || (typeof document !== 'undefined' ? document : null);
  if (!targetDoc) return Promise.resolve(false);
  const win = targetDoc.defaultView || (typeof window !== 'undefined' ? window : null);

  if (!targetDoc.querySelector('link[data-story-trail-css="1"]')) {
    const link = targetDoc.createElement('link');
    link.rel = 'stylesheet';
    link.href = './packets-story-trail.css';
    link.setAttribute('data-story-trail-css', '1');
    if (targetDoc.head) targetDoc.head.appendChild(link);
  }

  if (targetDoc.head && !targetDoc.querySelector('script[data-story-trail-di="1"]')) {
    const diScript = targetDoc.createElement('script');
    diScript.src = './packets_di_example_builder.js';
    diScript.async = false;
    diScript.defer = true;
    diScript.setAttribute('data-story-trail-di', '1');
    targetDoc.head.appendChild(diScript);
  }

  const shardPromise = new Promise((resolve) => {
    if (win && typeof win.__stLoadWordClips === 'function') {
      resolve(true);
      return;
    }
    const existingShard = targetDoc.querySelector('script[data-story-trail-shards="1"]');
    if (existingShard) {
      if (existingShard.getAttribute('data-loaded') === '1') {
        resolve(true);
        return;
      }
      existingShard.addEventListener('load', () => { existingShard.setAttribute('data-loaded', '1'); resolve(true); }, { once: true });
      existingShard.addEventListener('error', () => { existingShard.setAttribute('data-loaded', '1'); resolve(false); }, { once: true });
      return;
    }
    if (!targetDoc.head) {
      resolve(false);
      return;
    }
    const loader = targetDoc.createElement('script');
    loader.src = './packets_story_trail_shard_loader.js';
    loader.async = false;
    loader.setAttribute('data-story-trail-shards', '1');
    loader.addEventListener('load', () => { loader.setAttribute('data-loaded', '1'); resolve(true); }, { once: true });
    loader.addEventListener('error', () => { loader.setAttribute('data-loaded', '1'); resolve(false); }, { once: true });
    targetDoc.head.appendChild(loader);
  });

  const enginePromise = new Promise((resolve) => {
    if (win && win.AlloPacketStoryTrail) {
      resolve(true);
      return;
    }
    const existing = targetDoc.querySelector('script[data-story-trail-engine="1"]');
    if (existing) {
      if (win && win.AlloPacketStoryTrail) resolve(true);
      else {
        existing.addEventListener('load', () => resolve(Boolean(win && win.AlloPacketStoryTrail)), { once: true });
        existing.addEventListener('error', () => resolve(false), { once: true });
      }
      return;
    }
    const script = targetDoc.createElement('script');
    script.src = './packets_story_trail.js';
    script.async = false;
    script.defer = true;
    script.setAttribute('data-story-trail-engine', '1');
    script.addEventListener('load', () => resolve(Boolean(win && win.AlloPacketStoryTrail)), { once: true });
    script.addEventListener('error', () => resolve(false), { once: true });
    if (targetDoc.head) targetDoc.head.appendChild(script);
    else resolve(false);
  });

  return Promise.all([shardPromise, enginePromise]).then(([, engineOk]) => Boolean(engineOk));
}

export function convertHavenRewardToSouvenir(reward, cottageState, engine, seenIds = []) {
  if (!reward || typeof reward !== 'object' || Array.isArray(reward)) return { ok: false, reason: 'invalid_reward' };
  if (!engine || !Array.isArray(engine.CRAFT_ITEMS) || typeof engine.hashSeed !== 'function') {
    return { ok: false, reason: 'engine_missing' };
  }
  const rewardId = String(reward.id || '').trim().slice(0, 80);
  if (!rewardId) return { ok: false, reason: 'missing_id' };
  const seen = Array.isArray(seenIds) ? seenIds : [];
  if (seen.includes(rewardId)) return { ok: false, reason: 'already_seen' };

  const reasonId = String(reward.reasonId || 'classroom-effort').trim().slice(0, 64);
  const label = String(reward.label || 'Classroom note from your teacher').trim().slice(0, 120);
  const seedRaw = `${rewardId}|${reasonId}`;
  const seed = engine.hashSeed(seedRaw);
  const unlocked = cottageState && Array.isArray(cottageState.unlockedIds) ? cottageState.unlockedIds : [];
  const unowned = engine.CRAFT_ITEMS.filter((it) => !unlocked.includes(it.id));
  const pool = unowned.length ? unowned : engine.CRAFT_ITEMS;
  const item = pool[seed % pool.length];

  return {
    ok: true,
    rewardId,
    item,
    title: label,
    seed: seedRaw,
    words: [label],
    nextSeenIds: [rewardId, ...seen].slice(0, 120),
  };
}

export function serializeRunVocabLines(curRun) {
  if (!curRun || curRun.subject !== 'vocab' || !Array.isArray(curRun.words) || !curRun.words.length) return null;
  const byWord = Object.create(null);
  (Array.isArray(curRun.scenes) ? curRun.scenes : []).forEach((sc) => {
    (sc && Array.isArray(sc.trials) ? sc.trials : []).forEach((tr) => {
      if (!tr || !tr.word) return;
      const key = String(tr.word).trim().toLowerCase();
      if (!key || PROTO_BLOCK[key] || byWord[key]) return;
      if (!tr.spellingOnly && tr.vocabDef) {
        byWord[key] = { word: tr.word, def: String(tr.vocabDef), blank: tr.vocabBlank ? String(tr.vocabBlank) : '' };
      }
    });
  });
  const lines = curRun.words.map((w) => {
    const key = String(w || '').trim().toLowerCase();
    const rec = key && !PROTO_BLOCK[key] ? byWord[key] : null;
    return rec ? `${rec.word} | ${rec.def}${rec.blank ? ` | ${rec.blank}` : ''}` : String(w || '');
  }).filter(Boolean);
  return lines.length ? lines.join('\n') : null;
}

export function buildRunDiagSummary(api, curRun, win) {
  if (!api || !curRun || typeof api.inspectRunScaffolds !== 'function') return '';
  const d = api.inspectRunScaffolds(curRun, win);
  if (!d) return '';
  if (curRun.subject === 'math') {
    const lineNote = d.mathLineCount ? ` (${d.mathLineCount} open number line${d.mathLineCount === 1 ? '' : 's'})` : '';
    const frameNote = d.mathFrameCount ? ` \u00b7 ${d.mathFrameCount} frame/array/tray model${d.mathFrameCount === 1 ? '' : 's'}` : '';
    const stratNote = d.mathStrategyOnlyCount ? ` \u00b7 ${d.mathStrategyOnlyCount} larger fact${d.mathStrategyOnlyCount === 1 ? ' uses' : 's use'} strategy + worked example only` : '';
    return `${d.pictureCount}/${d.totalWords} facts have interactive ten-frames, open number lines, arrays or equal-group trays${lineNote}${frameNote}${stratNote}. All facts include a strategy and a worked example.`;
  }
  const supports = [`${d.voiceCount}/${d.totalWords} words with audio`];
  const pushCount = (n, one, many) => { if (n) supports.push(`${n} ${n === 1 ? one : many}`); };
  if (curRun.subject === 'vocab') {
    pushCount(d.vocabDefCount, 'recorded meaning', 'recorded meanings');
    pushCount(d.vocabFollowCount, 'word-by-word meaning', 'word-by-word meanings');
    pushCount(d.morphCount, 'word-parts audio clip', 'word-parts audio clips');
  } else {
    pushCount(d.syllableCount, 'word with syllable scoops', 'words with syllable scoops');
    pushCount(d.readBackCount, 'follow-along line', 'follow-along lines');
    pushCount(d.sentenceCount, 'recorded context sentence', 'recorded context sentences');
  }
  return `${supports.join(' \u00b7 ')}.${d.spellingCount ? ` Add a definition for ${d.spellingCount} ${d.spellingCount === 1 ? 'spelling-only item.' : 'spelling-only items.'}` : ''}`;
}

function formatReactUdlLabels(du) {
  const labels = [];
  if (!du || typeof du !== 'object') return labels;
  if (du.largePrint) labels.push('Large print');
  if (du.textSpacing) labels.push('Wide spacing');
  if (typeof du.audioRate === 'number' && du.audioRate !== 1) labels.push(`${du.audioRate}× pace`);
  else if (du.slowAudio) labels.push('0.8× pace');
  if (du.readFont === 'serif') labels.push('Story Serif');
  else if (du.readFont === 'friendly') labels.push('Open Friendly');
  if (du.calm) labels.push('Calm paper');
  if (du.reducedMotion) labels.push('Less motion');
  if (du.duskMode) labels.push('Warm dusk');
  if (du.boardView) labels.push('Board view');
  if (du.sound === false) labels.push('Quiet sound');
  if (du.autoAsk === true) labels.push('Auto-read questions');
  else if (du.autoAsk === false) labels.push('Manual question audio');
  if (du.readAloud) labels.push('Read aloud');
  return labels;
}

function formatReactListeningLabel(api, ltId, customPassage, customPassages) {
  if (!ltId) return '';
  if (ltId === 'read-all' || ltId === 'read-early' || ltId === 'read-growing' || ltId === 'read-fluent' || ltId === 'custom-all' || ltId === 'math-all' || ltId === 'math-combine' || ltId === 'math-change' || ltId === 'math-compare' || ltId === 'math-equal' || ltId === 'math-multistep' || ltId === 'sentence-all' || ltId === 'sentence-evidence' || (typeof ltId === 'string' && ltId.indexOf('custom-read') === 0)) {
    if (api && typeof api.listeningBundleLabel === 'function') {
      const lbl = api.listeningBundleLabel(ltId, customPassage, customPassages);
      if (lbl) return lbl;
    }
    const cList = Array.isArray(customPassages) && customPassages.length ? customPassages : (customPassage ? [customPassage] : []);
    if (ltId === 'read-all') {
      if (cList.length > 1) return `All 30 animated passages + ${cList.length} Custom`;
      return cList.length ? 'All 30 animated passages + custom' : 'All 30 animated passages';
    }
    if (ltId === 'read-early') return 'Early animated passages (10 · Gr 1–2)';
    if (ltId === 'read-growing') return 'Growing animated passages (10 · Gr 3–5)';
    if (ltId === 'read-fluent') return 'Fluent animated passages (10 · Gr 4–6)';
    if (ltId === 'custom-all') {
      if (cList.length === 1) return `Custom passage: ${cList[0].title}`;
      return cList.length > 1 ? `All ${cList.length} saved custom passages` : 'All saved custom passages';
    }
    if (ltId === 'custom-read') return (customPassage && customPassage.title) ? `Custom passage: ${customPassage.title}` : 'Custom teacher passage';
  }
  if (api && typeof api.listeningTask === 'function') {
    const lt = api.listeningTask(ltId);
    if (lt && lt.title) return lt.title;
  }
  return '';
}

function buildReactExportSummary(api, ctrl) {
  if (!api || !ctrl || typeof ctrl.getCurrentRun !== 'function') return '';
  const curRun = ctrl.getCurrentRun();
  const liveCfg = typeof ctrl.getCurrentConfig === 'function' ? ctrl.getCurrentConfig() : null;
  const subj = (curRun && curRun.subject) || (liveCfg && liveCfg.subject) || 'phonics';
  const count = (curRun && Array.isArray(curRun.words)) ? curRun.words.length : 0;
  const subjLabel = subj === 'math' ? 'math facts' : (subj === 'vocab' ? 'vocabulary words' : 'phonics words');
  const parts = [`${count} ${subjLabel}`];
  const stId = (curRun && curRun.visitor && curRun.visitor.id) || (liveCfg && liveCfg.story) || '';
  if (stId && typeof api.storyTitle === 'function') {
    const stT = api.storyTitle(stId);
    if (stT) parts.push(`Story: ${stT}`);
  }
  const sbId = (liveCfg && liveCfg.soundBook) || '';
  if (sbId) {
    parts.push(`Sound stories: ${sbId === 'all' ? 'all 8' : ((api.SOUND_STORIES && api.SOUND_STORIES[sbId] && api.SOUND_STORIES[sbId].title) || sbId)}`);
  }
  const customPassage = (liveCfg && liveCfg.customPassage) || null;
  const customPassages = (liveCfg && Array.isArray(liveCfg.customPassages) && liveCfg.customPassages.length) ? liveCfg.customPassages : undefined;
  const ltId = (liveCfg && liveCfg.listening) || '';
  const ltLabel = formatReactListeningLabel(api, ltId, customPassage, customPassages);
  if (ltLabel) parts.push(`Listening: ${ltLabel}`);
  if (customPassage && customPassage.title && ltId !== 'custom-read' && ltId !== 'custom-all') {
    parts.push(`Custom passage: ${customPassage.title}`);
  }
  const hl = (curRun && curRun.homeLang) || (liveCfg && liveCfg.homeLang) || '';
  if (hl && api.HOME_ENCOURAGEMENT && api.HOME_ENCOURAGEMENT[hl]) {
    parts.push(`Home language: ${hl}`);
  }
  if (curRun && Array.isArray(curRun.route) && curRun.route.length) {
    const stopMap = (api && api.SCENE_SHORT_LABELS) || SHORT_STOP_LABELS;
    parts.push(`Route: ${curRun.route.map((id) => stopMap[id] || id).join(' \u2192 ')}`);
  }
  if ((liveCfg && liveCfg.classicMechanics) || (curRun && curRun.classicMechanics)) {
    parts.push('Classic multiple-choice');
  }
  const udlLabels = formatReactUdlLabels(typeof ctrl.getUdlPrefs === 'function' ? ctrl.getUdlPrefs() : null);
  if (udlLabels.length) parts.push(`Default supports: ${udlLabels.join(', ')}`);
  return `Next offline student file: ${parts.join(' · ')}.`;
}

export function WordwrightCottagePanel({
  initialConfig,
  havenRewards = [],
  onRunComplete,
  onExportResult,
}) {
  const hostRef = useRef(null);
  const ctrlRef = useRef(null);
  const onRunCompleteRef = useRef(onRunComplete);
  const onExportResultRef = useRef(onExportResult);
  onRunCompleteRef.current = onRunComplete;
  onExportResultRef.current = onExportResult;
  const initialConfigRef = useRef(initialConfig);
  initialConfigRef.current = initialConfig;
  const mountedConfigKeyRef = useRef('');
  let configKey = '';
  try { configKey = initialConfig ? JSON.stringify(initialConfig) : ''; } catch (_) { configKey = ''; }
  const [ready, setReady] = useState(
    () => Boolean(typeof window !== 'undefined' && window.AlloPacketStoryTrail)
  );
  const [loadFailed, setLoadFailed] = useState(false);
  const [notice, setNotice] = useState('');
  const [exportSummary, setExportSummary] = useState('');

  useEffect(() => {
    let active = true;
    ensureStoryTrailAssets(typeof document !== 'undefined' ? document : null).then((ok) => {
      if (!active) return;
      if (ok) setReady(true);
      else setLoadFailed(true);
    });
    return () => { active = false; };
  }, []);

  const triggerDownload = (filename, content, mime, okMsg, failMsg) => {
    if (typeof document === 'undefined') return;
    try {
      const blob = new Blob([content], { type: mime });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      let okD = false;
      try {
        document.body.appendChild(a);
        a.click();
        okD = true;
      } finally {
        if (a.parentNode) a.parentNode.removeChild(a);
        setTimeout(() => { try { URL.revokeObjectURL(url); } catch (_) {} }, okD ? 1200 : 0);
      }
      setNotice(okMsg);
    } catch (_) {
      setNotice(failMsg);
    }
  };

  useEffect(() => {
    if (!ready || !hostRef.current || typeof window === 'undefined' || !window.AlloPacketStoryTrail) return undefined;
    mountedConfigKeyRef.current = configKey;
    const speechBridge = createLocalSpeakFallback(window);
    window.__stSpeakFallback = speechBridge.speakFallback;
    window.__stStopFallbackSpeech = speechBridge.stopFallbackSpeech;
    const ctrl = window.AlloPacketStoryTrail.mountStoryTrail(hostRef.current, {
      speakFallback: speechBridge.speakFallback,
      initialConfig: initialConfigRef.current || undefined,
      onRunComplete: (...args) => { if (typeof onRunCompleteRef.current === 'function') onRunCompleteRef.current(...args); },
      onExportResult: (res, completedRun) => {
        if (typeof onExportResultRef.current === 'function') {
          onExportResultRef.current(res, completedRun);
        } else if (res && typeof document !== 'undefined') {
          triggerDownload(
            'AlloFlow-story-trail-results.json',
            JSON.stringify(res, null, 2),
            'application/json;charset=utf-8',
            'Downloaded Story Trail results JSON.',
            'Results download unavailable in this browser.'
          );
        }
      },
      onListeningChange: (id) => {
        const api = window.AlloPacketStoryTrail;
        const liveCfg = ctrlRef.current && typeof ctrlRef.current.getCurrentConfig === 'function' ? ctrlRef.current.getCurrentConfig() : null;
        if (ctrlRef.current) setExportSummary(buildReactExportSummary(api, ctrlRef.current));
        if (id === 'read-all') {
          setNotice('Added all 30 animated passages (Early + Growing + Fluent) to the next student file.');
          return;
        }
        if (id === 'read-early') {
          setNotice('Added Early animated passages (10 · Gr 1–2) to the next student file.');
          return;
        }
        if (id === 'read-growing') {
          setNotice('Added Growing animated passages (10 · Gr 3–5) to the next student file.');
          return;
        }
        if (id === 'read-fluent') {
          setNotice('Added Fluent animated passages (10 · Gr 4–6) to the next student file.');
          return;
        }
        if (id === 'custom-all') {
          const cnt = (liveCfg && Array.isArray(liveCfg.customPassages) && liveCfg.customPassages.length) || 0;
          setNotice(cnt ? `Added all ${cnt} saved custom passage(s) to the next student file.` : 'Added all saved custom passages to the next student file.');
          return;
        }
        const label = formatReactListeningLabel(api, id, liveCfg && liveCfg.customPassage, liveCfg && liveCfg.customPassages);
        setNotice(label ? `Added \u201c${label}\u201d to the next student file.` : 'Removed the extra listening activity.');
      },
      onRunChange: () => {
        if (ctrlRef.current) setExportSummary(buildReactExportSummary(window.AlloPacketStoryTrail, ctrlRef.current));
      },
      onUdlChange: () => {
        if (ctrlRef.current) setExportSummary(buildReactExportSummary(window.AlloPacketStoryTrail, ctrlRef.current));
      },
      onSoundList: (words) => {
        if (!ctrlRef.current || !Array.isArray(words) || !words.length) return;
        const title = `Sound bank \u00b7 ${words.slice(0, 3).join(', ')}`;
        ctrlRef.current.updateConfig({ subject: 'phonics', words: words.join(', '), title });
        setExportSummary(buildReactExportSummary(window.AlloPacketStoryTrail, ctrlRef.current));
        setNotice(`Applied "${title}" (${words.length} phonics words).`);
        const go = hostRef.current && hostRef.current.querySelector('[data-st-action="start-trail"]');
        if (go && typeof go.focus === 'function') go.focus({ preventScroll: true });
      },
    });
    ctrlRef.current = ctrl;
    setExportSummary(buildReactExportSummary(window.AlloPacketStoryTrail, ctrl));
    return () => {
      try {
        speechBridge.stopFallbackSpeech();
        if (typeof window !== 'undefined') {
          if (window.__stSpeakFallback === speechBridge.speakFallback) delete window.__stSpeakFallback;
          if (window.__stStopFallbackSpeech === speechBridge.stopFallbackSpeech) delete window.__stStopFallbackSpeech;
        }
        if (ctrl && typeof ctrl.destroy === 'function') ctrl.destroy();
        else if (typeof window !== 'undefined' && window.AlloPacketStoryTrail && typeof window.AlloPacketStoryTrail.stopKokoroVoice === 'function') {
          window.AlloPacketStoryTrail.stopKokoroVoice(window);
        }
      } catch (_) {}
      ctrlRef.current = null;
    };
  }, [ready]);

  useEffect(() => {
    if (!ready || !ctrlRef.current || configKey === mountedConfigKeyRef.current) return;
    mountedConfigKeyRef.current = configKey;
    if (typeof ctrlRef.current.updateConfig === 'function') {
      ctrlRef.current.updateConfig(initialConfigRef.current || {});
    }
  }, [ready, configKey]);

  useEffect(() => {
    if (!ready || !ctrlRef.current || !Array.isArray(havenRewards) || !havenRewards.length) return;
    if (typeof window === 'undefined' || !window.AlloPacketStoryTrail) return;
    const engine = window.AlloPacketStoryTrail;
    let seen = loadSeenRewardIds(window);
    const unlockedNames = [];
    for (const rawReward of havenRewards) {
      const preCheck = convertHavenRewardToSouvenir(rawReward, ctrlRef.current.getCottageState(), engine, seen);
      if (!preCheck.ok) continue;
      if (unlockedNames.length > 0 && hostRef.current) {
        const keepBtn = hostRef.current.querySelector('[data-st-action="keep-in-album"]');
        if (keepBtn && typeof keepBtn.click === 'function') keepBtn.click();
      }
      const cottageState = ctrlRef.current.getCottageState();
      const converted = convertHavenRewardToSouvenir(rawReward, cottageState, engine, seen);
      if (converted.ok) {
        const imported = ctrlRef.current.importResultJson({
          kind: 'alloflow-take-home-result',
          sessionId: converted.rewardId,
          lessonTitle: converted.title,
          preferredItemId: converted.item && converted.item.id,
          items: [{ word: converted.title }],
        });
        if (imported && imported.ok && imported.item) {
          seen = converted.nextSeenIds;
          saveSeenRewardIds(window, seen);
          unlockedNames.push(`${imported.item.name} (${converted.title})`);
        }
      }
    }
    if (unlockedNames.length === 1) {
      setNotice(`Teacher note souvenir ready: ${unlockedNames[0]}`);
    } else if (unlockedNames.length > 1) {
      setNotice(`Teacher note souvenirs ready (${unlockedNames.length}): ${unlockedNames.join(', ')}`);
    }
  }, [ready, havenRewards]);

  const handlePostcard = () => {
    if (!ctrlRef.current || typeof document === 'undefined') return;
    try {
      const html = ctrlRef.current.getPostcardHtml();
      const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'AlloFlow-cottage-postcard.html';
      let okD = false;
      try {
        document.body.appendChild(a);
        a.click();
        okD = true;
      } finally {
        if (a.parentNode) a.parentNode.removeChild(a);
        setTimeout(() => { try { URL.revokeObjectURL(url); } catch (_) {} }, okD ? 1200 : 0);
      }
      setNotice('Downloaded cottage keepsake postcard.');
    } catch (_) {
      setNotice('Postcard download unavailable in this browser.');
    }
  };

  const handleBackup = () => {
    if (!ctrlRef.current || typeof ctrlRef.current.exportBackupJson !== 'function' || typeof document === 'undefined') return;
    try {
      const json = ctrlRef.current.exportBackupJson();
      const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'AlloFlow-cottage-backup.json';
      let okD = false;
      try {
        document.body.appendChild(a);
        a.click();
        okD = true;
      } finally {
        if (a.parentNode) a.parentNode.removeChild(a);
        setTimeout(() => { try { URL.revokeObjectURL(url); } catch (_) {} }, okD ? 1200 : 0);
      }
      setNotice('Saved cottage backup JSON.');
    } catch (_) {
      setNotice('Backup download unavailable in this browser.');
    }
  };

  const handleWorksheet = () => {
    if (!ctrlRef.current || typeof ctrlRef.current.getWorksheetHtml !== 'function' || typeof document === 'undefined') return;
    try {
      const html = ctrlRef.current.getWorksheetHtml();
      const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'AlloFlow-trail-worksheet.html';
      let okD = false;
      try {
        document.body.appendChild(a);
        a.click();
        okD = true;
      } finally {
        if (a.parentNode) a.parentNode.removeChild(a);
        setTimeout(() => { try { URL.revokeObjectURL(url); } catch (_) {} }, okD ? 1200 : 0);
      }
      setNotice('Downloaded printable Trail Map & Cards worksheet.');
    } catch (_) {
      setNotice('Worksheet download unavailable in this browser.');
    }
  };

  const handleFamilyCard = () => {
    if (!ctrlRef.current || typeof ctrlRef.current.getFamilyCardHtml !== 'function' || typeof document === 'undefined') return;
    try {
      const html = ctrlRef.current.getFamilyCardHtml();
      triggerDownload('AlloFlow-family-card.html', html, 'text/html;charset=utf-8', 'Downloaded printable Family At-Home Card.', 'Family card download unavailable in this browser.');
    } catch (_) {
      setNotice('Family card download unavailable in this browser.');
    }
  };

  const handleBilingualNote = () => {
    const api = typeof window !== 'undefined' ? window.AlloPacketStoryTrail : null;
    if (!api || typeof api.buildBilingualCaregiverNoteHtml !== 'function' || !ctrlRef.current || typeof document === 'undefined') return;
    try {
      const runObj = typeof ctrlRef.current.getCurrentRun === 'function' ? ctrlRef.current.getCurrentRun() : null;
      const state = typeof ctrlRef.current.getCottageState === 'function' ? ctrlRef.current.getCottageState() : null;
      const html = api.buildBilingualCaregiverNoteHtml(runObj, state);
      triggerDownload('AlloFlow-bilingual-family-note.html', html, 'text/html;charset=utf-8', 'Downloaded printable Bilingual EN/ES Family Note.', 'Bilingual family note download unavailable in this browser.');
    } catch (_) {
      setNotice('Bilingual family note download unavailable in this browser.');
    }
  };

  const handleWeekStrip = () => {
    if (!ctrlRef.current || typeof ctrlRef.current.getWeekStripHtml !== 'function' || typeof document === 'undefined') return;
    try {
      const html = ctrlRef.current.getWeekStripHtml();
      triggerDownload('AlloFlow-week-strip.html', html, 'text/html;charset=utf-8', 'Downloaded printable 5-Day Week Strip.', 'Week strip download unavailable in this browser.');
    } catch (_) {
      setNotice('Week strip download unavailable in this browser.');
    }
  };

  const handleCertificate = () => {
    if (!ctrlRef.current || typeof ctrlRef.current.getCertificateHtml !== 'function' || typeof document === 'undefined') return;
    try {
      const html = ctrlRef.current.getCertificateHtml();
      triggerDownload('AlloFlow-trail-certificate.html', html, 'text/html;charset=utf-8', 'Downloaded printable Trail Milestone Certificate.', 'Certificate download unavailable in this browser.');
    } catch (_) {
      setNotice('Certificate download unavailable in this browser.');
    }
  };

  const handlePassport = () => {
    if (!ctrlRef.current || typeof document === 'undefined') return;
    try {
      let html = '';
      if (typeof ctrlRef.current.getValleyPassportHtml === 'function') {
        html = ctrlRef.current.getValleyPassportHtml();
      } else if (typeof window !== 'undefined' && window.AlloPacketStoryTrail && typeof window.AlloPacketStoryTrail.buildValleyPassportHtml === 'function') {
        const state = typeof ctrlRef.current.getCottageState === 'function' ? ctrlRef.current.getCottageState() : null;
        const curRun = typeof ctrlRef.current.getCurrentRun === 'function' ? ctrlRef.current.getCurrentRun() : null;
        html = window.AlloPacketStoryTrail.buildValleyPassportHtml(state, curRun, document);
      }
      if (!html) return;
      triggerDownload('AlloFlow-valley-passport.html', html, 'text/html;charset=utf-8', 'Downloaded printable Valley Explorer Passport.', 'Valley passport download unavailable in this browser.');
    } catch (_) {
      setNotice('Valley passport download unavailable in this browser.');
    }
  };

  const handlePrintPassage = () => {
    if (!ctrlRef.current || typeof window === 'undefined' || !window.AlloPacketStoryTrail || typeof document === 'undefined') return;
    const api = window.AlloPacketStoryTrail;
    try {
      const curRun = typeof ctrlRef.current.getCurrentRun === 'function' ? ctrlRef.current.getCurrentRun() : null;
      const liveCfg = typeof ctrlRef.current.getCurrentConfig === 'function' ? ctrlRef.current.getCurrentConfig() : null;
      const homeLang = (curRun && curRun.homeLang) || (liveCfg && liveCfg.homeLang) || (initialConfig && initialConfig.homeLang) || '';
      const printOpts = homeLang ? { homeLang } : undefined;
      const cpList = (liveCfg && Array.isArray(liveCfg.customPassages) && liveCfg.customPassages.length)
        ? liveCfg.customPassages
        : ((initialConfig && Array.isArray(initialConfig.customPassages) && initialConfig.customPassages.length) ? initialConfig.customPassages : []);
      const cp = (liveCfg && liveCfg.customPassage) || (initialConfig && initialConfig.customPassage) || cpList[0] || null;
      const rawId = String((liveCfg && liveCfg.listening) || (initialConfig && initialConfig.listening) || '');
      const direct = rawId && typeof api.listeningTask === 'function' ? api.listeningTask(rawId) : null;
      if (direct && direct.kind === 'math' && typeof api.buildPrintableMathStoryHtml === 'function') {
        const html = api.buildPrintableMathStoryHtml(direct, document, printOpts);
        if (!html) return;
        const slug = String(direct.title || direct.id || 'math').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40) || 'math';
        triggerDownload(`AlloFlow-math-sheet-${slug}.html`, html, 'text/html;charset=utf-8', `Downloaded printable math story sheet (${direct.title}).`, 'Math sheet download unavailable in this browser.');
        return;
      }
      if (direct && direct.kind === 'sentence' && typeof api.buildPrintableSentenceHtml === 'function') {
        const html = api.buildPrintableSentenceHtml(direct, document, printOpts);
        if (!html) return;
        const slug = String(direct.title || direct.id || 'sentence').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40) || 'sentence';
        triggerDownload(`AlloFlow-sentence-sheet-${slug}.html`, html, 'text/html;charset=utf-8', `Downloaded printable sentence sheet (${direct.title}).`, 'Sentence sheet download unavailable in this browser.');
        return;
      }
      if (typeof api.buildPrintablePassageHtml !== 'function') return;
      let task = null;
      if ((rawId === 'custom-read' || rawId === 'custom-all' || (!rawId && cp)) && cp) {
        task = typeof api.buildCustomPassageTask === 'function'
          ? api.buildCustomPassageTask(cp)
          : { id: 'custom-read', kind: 'read', title: cp.title || 'Class reading passage', data: { id: 'custom-read', title: cp.title || 'Class reading passage', picture: cp.scene || 'pond', band: 'custom', bandLabel: 'Custom', isCustom: true, sentences: Array.isArray(cp.sentences) && cp.sentences.length ? cp.sentences : [cp.text], questions: cp.question ? [[cp.answerLine || 0, cp.question, 'Look back at each sentence to find the clue.', `Sentence ${(cp.answerLine || 0) + 1} gives the key detail.`]] : [], retell: 'Tell what happened in your own words.' } };
      } else {
        const mappedId = (rawId === 'read-all' || rawId === 'read-early') ? 'read1'
          : (rawId === 'read-growing' ? 'read2'
            : (rawId === 'read-fluent' ? 'read7' : rawId));
        const cand = mappedId && typeof api.listeningTask === 'function' ? api.listeningTask(mappedId) : null;
        task = (cand && cand.kind === 'read') ? cand : (typeof api.listeningTask === 'function' ? api.listeningTask('read1') : null);
      }
      if (!task) return;
      const html = api.buildPrintablePassageHtml(task, document, printOpts);
      if (!html) return;
      const slug = String(task.title || task.id || 'passage').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40) || 'passage';
      triggerDownload(`AlloFlow-passage-${slug}.html`, html, 'text/html;charset=utf-8', `Downloaded printable passage sheet (${task.title}).`, 'Passage sheet download unavailable in this browser.');
    } catch (_) {
      setNotice('Passage sheet download unavailable in this browser.');
    }
  };

  const handlePrintAnthology = () => {
    if (!ctrlRef.current || typeof window === 'undefined' || !window.AlloPacketStoryTrail || typeof document === 'undefined') return;
    const api = window.AlloPacketStoryTrail;
    if (typeof api.buildPrintableAnthologyHtml !== 'function') return;
    try {
      const curRun = typeof ctrlRef.current.getCurrentRun === 'function' ? ctrlRef.current.getCurrentRun() : null;
      const liveCfg = typeof ctrlRef.current.getCurrentConfig === 'function' ? ctrlRef.current.getCurrentConfig() : null;
      const homeLang = (curRun && curRun.homeLang) || (liveCfg && liveCfg.homeLang) || (initialConfig && initialConfig.homeLang) || '';
      const cpList = (liveCfg && Array.isArray(liveCfg.customPassages) && liveCfg.customPassages.length)
        ? liveCfg.customPassages
        : ((initialConfig && Array.isArray(initialConfig.customPassages) && initialConfig.customPassages.length) ? initialConfig.customPassages : []);
      const cp = (liveCfg && liveCfg.customPassage) || (initialConfig && initialConfig.customPassage) || undefined;
      const rawId = String((liveCfg && liveCfg.listening) || (initialConfig && initialConfig.listening) || '');
      const isBundle = rawId === 'read-all' || rawId === 'read-early' || rawId === 'read-growing' || rawId === 'read-fluent' || rawId === 'math-all' || rawId === 'math-combine' || rawId === 'math-change' || rawId === 'math-compare' || rawId === 'math-equal' || rawId === 'math-multistep' || rawId === 'sentence-all' || rawId === 'sentence-evidence' || (rawId === 'custom-all' && (cpList.length > 0 || Boolean(cp)));
      const bundleId = isBundle ? rawId : 'read-all';
      const packFn = typeof api.buildPrintableListeningPackHtml === 'function' ? api.buildPrintableListeningPackHtml : api.buildPrintableAnthologyHtml;
      const html = packFn(bundleId, document, {
        homeLang,
        customPassage: cp,
        customPassages: cpList.length ? cpList : undefined
      });
      if (!html) return;
      const filePrefix = bundleId.startsWith('math-') ? 'AlloFlow-math-pack-' : (bundleId.startsWith('sentence-') ? 'AlloFlow-sentence-pack-' : 'AlloFlow-reading-pack-');
      triggerDownload(`${filePrefix}${bundleId}.html`, html, 'text/html;charset=utf-8', 'Downloaded printable classroom pack (.html).', 'Classroom pack download unavailable in this browser.');
    } catch (_) {
      setNotice('Reading pack download unavailable in this browser.');
    }
  };

  const handlePrintFlashcards = () => {
    if (!ctrlRef.current || typeof window === 'undefined' || !window.AlloPacketStoryTrail || typeof document === 'undefined') return;
    const api = window.AlloPacketStoryTrail;
    if (typeof api.buildPrintableFlashcardsHtml !== 'function') return;
    try {
      const curRun = typeof ctrlRef.current.getCurrentRun === 'function' ? ctrlRef.current.getCurrentRun() : null;
      const liveCfg = typeof ctrlRef.current.getCurrentConfig === 'function' ? ctrlRef.current.getCurrentConfig() : null;
      const homeLang = (curRun && curRun.homeLang) || (liveCfg && liveCfg.homeLang) || (initialConfig && initialConfig.homeLang) || '';
      const html = api.buildPrintableFlashcardsHtml(curRun, document, { homeLang });
      if (!html) return;
      triggerDownload('AlloFlow-study-flashcards.html', html, 'text/html;charset=utf-8', 'Downloaded printable cut-out flashcards (.html).', 'Flashcards download unavailable in this browser.');
    } catch (_) {
      setNotice('Flashcards download unavailable in this browser.');
    }
  };

  const handlePrintBingo = () => {
    if (!ctrlRef.current || typeof window === 'undefined' || !window.AlloPacketStoryTrail || typeof document === 'undefined') return;
    const api = window.AlloPacketStoryTrail;
    if (typeof api.buildPrintableBingoHtml !== 'function') return;
    try {
      const curRun = typeof ctrlRef.current.getCurrentRun === 'function' ? ctrlRef.current.getCurrentRun() : null;
      const liveCfg = typeof ctrlRef.current.getCurrentConfig === 'function' ? ctrlRef.current.getCurrentConfig() : null;
      const homeLang = (curRun && curRun.homeLang) || (liveCfg && liveCfg.homeLang) || (initialConfig && initialConfig.homeLang) || '';
      const html = api.buildPrintableBingoHtml(curRun, document, { homeLang });
      if (!html) return;
      triggerDownload('AlloFlow-partner-bingo.html', html, 'text/html;charset=utf-8', 'Downloaded printable Partner Study Bingo (.html).', 'Partner Bingo download unavailable in this browser.');
    } catch (_) {
      setNotice('Partner Bingo download unavailable in this browser.');
    }
  };

  const handlePrintWordSearch = () => {
    if (!ctrlRef.current || typeof window === 'undefined' || !window.AlloPacketStoryTrail || typeof document === 'undefined') return;
    const api = window.AlloPacketStoryTrail;
    if (typeof api.buildPrintableWordSearchHtml !== 'function') return;
    try {
      const curRun = typeof ctrlRef.current.getCurrentRun === 'function' ? ctrlRef.current.getCurrentRun() : null;
      const liveCfg = typeof ctrlRef.current.getCurrentConfig === 'function' ? ctrlRef.current.getCurrentConfig() : null;
      const homeLang = (curRun && curRun.homeLang) || (liveCfg && liveCfg.homeLang) || (initialConfig && initialConfig.homeLang) || '';
      const html = api.buildPrintableWordSearchHtml(curRun, document, { homeLang });
      if (!html) return;
      triggerDownload('AlloFlow-word-search.html', html, 'text/html;charset=utf-8', 'Downloaded printable Word Search (.html).', 'Word Search download unavailable in this browser.');
    } catch (_) {
      setNotice('Word Search download unavailable in this browser.');
    }
  };

  const handlePrintStationPack = () => {
    if (!ctrlRef.current || typeof window === 'undefined' || !window.AlloPacketStoryTrail || typeof document === 'undefined') return;
    const api = window.AlloPacketStoryTrail;
    if (typeof api.buildPrintableStationPackHtml !== 'function') return;
    try {
      const curRun = typeof ctrlRef.current.getCurrentRun === 'function' ? ctrlRef.current.getCurrentRun() : null;
      const liveCfg = typeof ctrlRef.current.getCurrentConfig === 'function' ? ctrlRef.current.getCurrentConfig() : null;
      const homeLang = (curRun && curRun.homeLang) || (liveCfg && liveCfg.homeLang) || (initialConfig && initialConfig.homeLang) || '';
      const html = api.buildPrintableStationPackHtml(curRun, document, { homeLang });
      if (!html) return;
      triggerDownload('AlloFlow-3in1-station-pack.html', html, 'text/html;charset=utf-8', 'Downloaded 3-in-1 Study Station Packet (.html).', '3-in-1 station pack download unavailable in this browser.');
    } catch (_) {
      setNotice('3-in-1 station pack download unavailable in this browser.');
    }
  };

  const handlePrintZine = () => {
    if (!ctrlRef.current || typeof window === 'undefined' || !window.AlloPacketStoryTrail || typeof document === 'undefined') return;
    const api = window.AlloPacketStoryTrail;
    if (typeof api.buildPrintableZineHtml !== 'function') return;
    try {
      const liveCfg = typeof ctrlRef.current.getCurrentConfig === 'function' ? ctrlRef.current.getCurrentConfig() : null;
      const cp = (liveCfg && liveCfg.customPassage) || (initialConfig && initialConfig.customPassage) || undefined;
      const rawId = String((liveCfg && liveCfg.listening) || (initialConfig && initialConfig.listening) || '');
      const task = (rawId && typeof api.listeningTask === 'function' && api.listeningTask(rawId, cp)) || (typeof api.listeningTask === 'function' ? api.listeningTask('read1') : null);
      if (!task || task.kind !== 'read') return;
      const html = api.buildPrintableZineHtml(task, document);
      if (!html) return;
      triggerDownload(`AlloFlow-pocket-zine-${task.id || 'story'}.html`, html, 'text/html;charset=utf-8', 'Downloaded 4-panel Family Read-Together pocket mini-book (.html).', 'Pocket mini-book download unavailable in this browser.');
    } catch (_) {
      setNotice('Pocket mini-book download unavailable in this browser.');
    }
  };

  const handleTeacherPrep = () => {
    if (!ctrlRef.current || typeof window === 'undefined' || !window.AlloPacketStoryTrail || typeof document === 'undefined') return;
    const api = window.AlloPacketStoryTrail;
    if (typeof api.buildTeacherPrepHtml !== 'function' || typeof ctrlRef.current.getCurrentRun !== 'function') return;
    try {
      const curRun = ctrlRef.current.getCurrentRun();
      const liveCfg = typeof ctrlRef.current.getCurrentConfig === 'function' ? ctrlRef.current.getCurrentConfig() : null;
      const diagText = buildRunDiagSummary(api, curRun, window);
      const html = api.buildTeacherPrepHtml(curRun, {
        soundBook: (liveCfg && liveCfg.soundBook) || (initialConfig && initialConfig.soundBook) || '',
        listening: (liveCfg && liveCfg.listening) || (initialConfig && initialConfig.listening) || '',
        diagText
      });
      triggerDownload('AlloFlow-teacher-prep.html', html, 'text/html;charset=utf-8', 'Downloaded printable Teacher Prep & Answer Key.', 'Teacher prep download unavailable in this browser.');
    } catch (_) {
      setNotice('Teacher prep download unavailable in this browser.');
    }
  };

  const handleStandaloneHtml = () => {
    if (!ctrlRef.current || typeof window === 'undefined' || !window.AlloPacketStoryTrail || typeof document === 'undefined') return;
    const api = window.AlloPacketStoryTrail;
    if (typeof api.buildStandaloneStoryTrailHtml !== 'function') return;
    const curRun = typeof ctrlRef.current.getCurrentRun === 'function' ? ctrlRef.current.getCurrentRun() : null;
    const liveCfg = typeof ctrlRef.current.getCurrentConfig === 'function' ? ctrlRef.current.getCurrentConfig() : null;
    const cottageState = typeof ctrlRef.current.getCottageState === 'function' ? ctrlRef.current.getCottageState() : null;
    const vocabWords = serializeRunVocabLines(curRun);
    const cfg = {
      ...(initialConfig || {}),
      subject: (curRun && curRun.subject) || (initialConfig && initialConfig.subject) || 'phonics',
      words: vocabWords || (curRun && curRun.words) || (initialConfig && initialConfig.words),
      seed: (curRun && curRun.seedRaw) || (initialConfig && initialConfig.seed) || 'wordwright-1',
      title: (curRun && curRun.title) || (initialConfig && initialConfig.title) || "Wordwright's Cottage Trail",
      learner: 'Explorer',
      adventure: api.shareAdventure ? api.shareAdventure(liveCfg || initialConfig || {}) : (liveCfg && liveCfg.adventure),
      skill: curRun && curRun.skill,
      pathway: curRun && curRun.pathway,
      step: curRun && curRun.step,
      phrases: curRun && curRun.phrases,
      homeLang: (curRun && curRun.homeLang) || (initialConfig && initialConfig.homeLang) || '',
      story: (curRun && curRun.visitor && curRun.visitor.id) || (initialConfig && initialConfig.story) || '',
      listening: (liveCfg && liveCfg.listening) || (initialConfig && initialConfig.listening) || '',
      customPassage: (liveCfg && liveCfg.customPassage) || (initialConfig && initialConfig.customPassage) || undefined,
      customPassages: (liveCfg && Array.isArray(liveCfg.customPassages) && liveCfg.customPassages.length)
        ? liveCfg.customPassages
        : ((initialConfig && Array.isArray(initialConfig.customPassages) && initialConfig.customPassages.length) ? initialConfig.customPassages : undefined),
      soundBook: (liveCfg && liveCfg.soundBook) || (initialConfig && initialConfig.soundBook) || '',
      pictures: (liveCfg && liveCfg.pictures) || (initialConfig && initialConfig.pictures),
      audioClips: (liveCfg && liveCfg.audioClips) || (initialConfig && initialConfig.audioClips),
      previousRoute: (cottageState && cottageState.lastRoute) || undefined,
      defaultUdl: typeof ctrlRef.current.getUdlPrefs === 'function' ? ctrlRef.current.getUdlPrefs() : undefined,
      stop1: (curRun && curRun.route && VALID_STOP1[curRun.route[0]]) ? curRun.route[0] : ((initialConfig && VALID_STOP1[initialConfig.stop1]) ? initialConfig.stop1 : ''),
      stop2: (curRun && curRun.route && VALID_STOP2[curRun.route[1]]) ? curRun.route[1] : ((initialConfig && VALID_STOP2[initialConfig.stop2]) ? initialConfig.stop2 : ''),
      stop3: (curRun && curRun.route && VALID_STOP3[curRun.route[2]]) ? curRun.route[2] : ((initialConfig && VALID_STOP3[initialConfig.stop3]) ? initialConfig.stop3 : ''),
      ...(((liveCfg && liveCfg.classicMechanics) || (initialConfig && initialConfig.classicMechanics) || (curRun && curRun.classicMechanics)) ? { classicMechanics: true } : {}),
    };
    const exportNow = () => {
      if (!ctrlRef.current) return;
      try {
        const html = api.buildStandaloneStoryTrailHtml(cfg);
        const hasVoices = html.indexOf('window.AlloPacketStoryTrailVoices=') >= 0;
        const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'AlloFlow-story-trail-student.html';
        let okD = false;
        try {
          document.body.appendChild(a);
          a.click();
          okD = true;
        } finally {
          if (a.parentNode) a.parentNode.removeChild(a);
          setTimeout(() => { try { URL.revokeObjectURL(url); } catch (_) {} }, okD ? 1200 : 0);
        }
        const udlLabels = formatReactUdlLabels(cfg.defaultUdl);
        const supportSuffix = udlLabels.length ? ` · defaults: ${udlLabels.join(', ')}` : '';
        setNotice((hasVoices ? 'Downloaded 1-file Student Story Trail (with embedded Kokoro voices' : 'Downloaded 1-file Student Story Trail (.html') + supportSuffix + (hasVoices ? ').' : ').'));
      } catch (_) {
        setNotice('Standalone Story Trail export unavailable in this browser.');
      }
    };
    if (typeof api.ensureKokoroVoices === 'function') {
      const need = typeof api.lessonRecordings === 'function' ? api.lessonRecordings(cfg) : null;
      const promise = need ? api.ensureKokoroVoices(document, window, need.words, need.sections) : api.ensureKokoroVoices(document, window);
      promise.then(exportNow, exportNow);
    } else {
      exportNow();
    }
  };

  const handleRestoreBackup = (ev) => {
    const input = ev && ev.target;
    const file = input && input.files && input.files[0];
    if (!file || !ctrlRef.current || typeof ctrlRef.current.importBackupJson !== 'function') return;
    if (file.size > (window.AlloPacketStoryTrail.MAX_BACKUP_BYTES || 2 * 1024 * 1024)) {
      setNotice('Backup file is over 2 MB. Choose a Cottage Backup (.json) file.');
      input.value = '';
      return;
    }
    const applyText = (txt) => {
      if (!ctrlRef.current || typeof ctrlRef.current.importBackupJson !== 'function') return;
      const res = ctrlRef.current.importBackupJson(txt);
      if (res && res.ok) {
        const placedCount = Object.keys((res.cottage && res.cottage.placed) || {}).length;
        const memCount = (res.cottage && res.cottage.memories) ? Object.keys(res.cottage.memories).length : 0;
        const dimCount = (res.cottage && Array.isArray(res.cottage.dimmedIds)) ? res.cottage.dimmedIds.length : 0;
        const readCount = (res.cottage && Array.isArray(res.cottage.completedStories)) ? res.cottage.completedStories.length : 0;
        const parts = [`${placedCount} placed piece(s)`];
        if (memCount) parts.push(`${memCount} saved memor${memCount === 1 ? 'y' : 'ies'}`);
        if (dimCount) parts.push(`${dimCount} dimmed light${dimCount === 1 ? '' : 's'}`);
        if (readCount) parts.push(`${readCount} completed reading activit${readCount === 1 ? 'y' : 'ies'}`);
        setNotice(`Restored cottage backup (Day ${res.cottage.day}, ${parts.join(', ')}).`);
      }
      else setNotice('Could not restore that file. Choose a valid Cottage Backup (.json) file.');
      input.value = '';
    };
    if (typeof file.text === 'function') {
      file.text().then(applyText, () => { setNotice('Could not read backup file.'); input.value = ''; });
    } else if (typeof FileReader === 'function') {
      const fr = new FileReader();
      fr.onload = () => applyText(String(fr.result || ''));
      fr.onerror = () => { setNotice('Could not read backup file.'); input.value = ''; };
      fr.readAsText(file);
    }
  };

  return (
    <section className="st-react-wrap" aria-label="Wordwright's Cottage Story Trail">
      {notice ? <p className="st-react-notice" role="status" aria-live="polite">{notice}</p> : null}
      {loadFailed ? (
        <p role="alert">Could not load the offline Story Trail module (packets_story_trail.js).</p>
      ) : null}
      <div ref={hostRef} />
      {ready ? (
        <>
          {exportSummary ? <p className="st-export-summary" data-st-react-export-summary="1">{exportSummary}</p> : null}
          <div className="st-btn-row" role="group" aria-label="Story Trail printables and backups">
            <button type="button" className="st-btn" onClick={handlePostcard}>
              Download Cottage Postcard (.html)
            </button>
            <button type="button" className="st-btn" onClick={handleWorksheet}>
              Print Trail Map &amp; Cards (.html)
            </button>
            <button type="button" className="st-btn" onClick={handleFamilyCard}>
              Print Family Card (.html)
            </button>
            {typeof window !== 'undefined' && window.AlloPacketStoryTrail && typeof window.AlloPacketStoryTrail.buildBilingualCaregiverNoteHtml === 'function' ? (
              <button type="button" className="st-btn" data-st-export-bilingual-note="1" onClick={handleBilingualNote}>
                Print Bilingual EN/ES Family Note (.html)
              </button>
            ) : null}
            <button type="button" className="st-btn" onClick={handleWeekStrip}>
              Print 5-Day Week Strip (.html)
            </button>
            <button type="button" className="st-btn" onClick={handleCertificate}>
              Print Certificate (.html)
            </button>
            <button type="button" className="st-btn" onClick={handlePassport}>
              Print Valley Passport (.html)
            </button>
            {typeof window !== 'undefined' && window.AlloPacketStoryTrail && typeof window.AlloPacketStoryTrail.buildPrintablePassageHtml === 'function' ? (
              <button type="button" className="st-btn" data-st-print-passage="1" onClick={handlePrintPassage}>
                Print passage sheet (.html)
              </button>
            ) : null}
            {typeof window !== 'undefined' && window.AlloPacketStoryTrail && typeof window.AlloPacketStoryTrail.buildPrintableZineHtml === 'function' ? (
              <button type="button" className="st-btn" data-st-print-zine="1" onClick={handlePrintZine}>
                Print pocket mini-book (.html)
              </button>
            ) : null}
            {typeof window !== 'undefined' && window.AlloPacketStoryTrail && typeof window.AlloPacketStoryTrail.buildPrintableAnthologyHtml === 'function' ? (
              <button type="button" className="st-btn st-print-anthology-btn" data-st-print-anthology="1" onClick={handlePrintAnthology}>
                Print reading pack (.html)
              </button>
            ) : null}
            {typeof window !== 'undefined' && window.AlloPacketStoryTrail && typeof window.AlloPacketStoryTrail.buildPrintableFlashcardsHtml === 'function' ? (
              <button type="button" className="st-btn" data-st-print-flashcards="1" onClick={handlePrintFlashcards}>
                Print flashcards (.html)
              </button>
            ) : null}
            {typeof window !== 'undefined' && window.AlloPacketStoryTrail && typeof window.AlloPacketStoryTrail.buildPrintableBingoHtml === 'function' ? (
              <button type="button" className="st-btn" data-st-print-bingo="1" onClick={handlePrintBingo}>
                Print partner Bingo (.html)
              </button>
            ) : null}
            {typeof window !== 'undefined' && window.AlloPacketStoryTrail && typeof window.AlloPacketStoryTrail.buildPrintableWordSearchHtml === 'function' ? (
              <button type="button" className="st-btn" data-st-print-wordsearch="1" onClick={handlePrintWordSearch}>
                Print word search (.html)
              </button>
            ) : null}
            {typeof window !== 'undefined' && window.AlloPacketStoryTrail && typeof window.AlloPacketStoryTrail.buildPrintableStationPackHtml === 'function' ? (
              <button type="button" className="st-btn" data-st-print-station-pack="1" onClick={handlePrintStationPack}>
                Print 3-in-1 station pack (.html)
              </button>
            ) : null}
            <button type="button" className="st-btn" onClick={handleTeacherPrep}>
              Print Teacher Prep (.html)
            </button>
            <button type="button" className="st-btn" onClick={handleStandaloneHtml}>
              Download 1-file Student Story Trail (.html)
            </button>
            <button type="button" className="st-btn" onClick={handleBackup}>
              Save Cottage Backup (.json)
            </button>
            <label className="st-btn">
              Restore Cottage Backup (.json)
              <input
                type="file"
                accept=".json,application/json"
                data-st-react-restore="1"
                className="st-sr-only"
                onChange={handleRestoreBackup}
              />
            </label>
          </div>
          <p className="st-copy" data-st-react-keys="1">
            <strong>Keyboard shortcuts:</strong> 1–4 choose &middot; H hear a clue &middot; R read aloud &middot; B blend &middot; S math model &middot; N next &middot; &larr;&rarr; shelves &middot; Esc close a panel &middot; Comfort bar: 0.8&times; pace, Wide spacing &amp; Warm dusk
          </p>
        </>
      ) : null}
    </section>
  );
}

export default WordwrightCottagePanel;
