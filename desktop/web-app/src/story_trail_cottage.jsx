// Thin React wrapper for Wordwright's Cottage & Story Trail (packets_story_trail.js).
// Zero AI, zero network, zero innerHTML. Designed to let AlloFlow mount the exact same
// deterministic 90s storybook engine used by Packets, plus convert private teacher
// havenRewards events into cozy cottage souvenirs without duplicating room code.
import React, { useEffect, useRef, useState } from 'react';

const REWARDS_SEEN_KEY = 'alloflow-story-trail-rewards-seen/1';
const PROTO_BLOCK = { __proto__: 1, constructor: 1, prototype: 1 };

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

export function ensureStoryTrailAssets(doc) {
  const targetDoc = doc || (typeof document !== 'undefined' ? document : null);
  if (!targetDoc) return Promise.resolve(false);
  if (typeof window !== 'undefined' && window.AlloPacketStoryTrail) return Promise.resolve(true);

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
    diScript.defer = true;
    diScript.setAttribute('data-story-trail-di', '1');
    targetDoc.head.appendChild(diScript);
  }

  return new Promise((resolve) => {
    const existing = targetDoc.querySelector('script[data-story-trail-engine="1"]');
    if (existing) {
      if (typeof window !== 'undefined' && window.AlloPacketStoryTrail) resolve(true);
      else existing.addEventListener('load', () => resolve(Boolean(window.AlloPacketStoryTrail)), { once: true });
      return;
    }
    const script = targetDoc.createElement('script');
    script.src = './packets_story_trail.js';
    script.defer = true;
    script.setAttribute('data-story-trail-engine', '1');
    script.addEventListener('load', () => resolve(Boolean(typeof window !== 'undefined' && window.AlloPacketStoryTrail)), { once: true });
    script.addEventListener('error', () => resolve(false), { once: true });
    if (targetDoc.head) targetDoc.head.appendChild(script);
    else resolve(false);
  });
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

export function WordwrightCottagePanel({
  initialConfig,
  havenRewards = [],
  onRunComplete,
  onExportResult,
}) {
  const hostRef = useRef(null);
  const ctrlRef = useRef(null);
  const [ready, setReady] = useState(
    () => Boolean(typeof window !== 'undefined' && window.AlloPacketStoryTrail)
  );
  const [loadFailed, setLoadFailed] = useState(false);
  const [notice, setNotice] = useState('');

  useEffect(() => {
    let active = true;
    ensureStoryTrailAssets(typeof document !== 'undefined' ? document : null).then((ok) => {
      if (!active) return;
      if (ok) setReady(true);
      else setLoadFailed(true);
    });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!ready || !hostRef.current || typeof window === 'undefined' || !window.AlloPacketStoryTrail) return undefined;
    const ctrl = window.AlloPacketStoryTrail.mountStoryTrail(hostRef.current, {
      initialConfig: initialConfig || undefined,
      onRunComplete,
      onExportResult,
    });
    ctrlRef.current = ctrl;
    return () => {
      try {
        if (typeof window !== 'undefined' && window.AlloPacketStoryTrail && typeof window.AlloPacketStoryTrail.stopKokoroVoice === 'function') {
          window.AlloPacketStoryTrail.stopKokoroVoice(window);
        }
      } catch (_) {}
      ctrlRef.current = null;
    };
  }, [ready, initialConfig, onRunComplete, onExportResult]);

  useEffect(() => {
    if (!ready || !ctrlRef.current || !Array.isArray(havenRewards) || !havenRewards.length) return;
    if (typeof window === 'undefined' || !window.AlloPacketStoryTrail) return;
    const engine = window.AlloPacketStoryTrail;
    const seen = loadSeenRewardIds(window);
    const cottageState = ctrlRef.current.getCottageState();
    for (const rawReward of havenRewards) {
      const converted = convertHavenRewardToSouvenir(rawReward, cottageState, engine, seen);
      if (converted.ok) {
        saveSeenRewardIds(window, converted.nextSeenIds);
        setNotice(`Teacher note souvenir ready: ${converted.item.name} (${converted.title})`);
        ctrlRef.current.importResultJson({
          kind: 'alloflow-take-home-result',
          sessionId: converted.rewardId,
          lessonTitle: converted.title,
          items: [{ word: converted.title }],
        });
        break;
      }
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
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => { try { URL.revokeObjectURL(url); } catch (_) {} }, 1200);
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
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => { try { URL.revokeObjectURL(url); } catch (_) {} }, 1200);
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
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => { try { URL.revokeObjectURL(url); } catch (_) {} }, 1200);
      setNotice('Downloaded printable Trail Map & Cards worksheet.');
    } catch (_) {
      setNotice('Worksheet download unavailable in this browser.');
    }
  };

  const handleTeacherPrep = () => {
    if (!ctrlRef.current || typeof window === 'undefined' || !window.AlloPacketStoryTrail || typeof document === 'undefined') return;
    const api = window.AlloPacketStoryTrail;
    if (typeof api.buildTeacherPrepHtml !== 'function' || typeof ctrlRef.current.getCurrentRun !== 'function') return;
    try {
      const curRun = ctrlRef.current.getCurrentRun();
      const diagText = buildRunDiagSummary(api, curRun, window);
      const html = api.buildTeacherPrepHtml(curRun, { soundBook: (initialConfig && initialConfig.soundBook) || '', diagText });
      const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'AlloFlow-teacher-prep.html';
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => { try { URL.revokeObjectURL(url); } catch (_) {} }, 1200);
      setNotice('Downloaded printable Teacher Prep & Answer Key.');
    } catch (_) {
      setNotice('Teacher prep download unavailable in this browser.');
    }
  };

  const handleStandaloneHtml = () => {
    if (!ctrlRef.current || typeof window === 'undefined' || !window.AlloPacketStoryTrail || typeof document === 'undefined') return;
    const api = window.AlloPacketStoryTrail;
    if (typeof api.buildStandaloneStoryTrailHtml !== 'function') return;
    const curRun = typeof ctrlRef.current.getCurrentRun === 'function' ? ctrlRef.current.getCurrentRun() : null;
    const vocabWords = serializeRunVocabLines(curRun);
    const cfg = {
      ...(initialConfig || {}),
      subject: (curRun && curRun.subject) || (initialConfig && initialConfig.subject) || 'phonics',
      words: vocabWords || (curRun && curRun.words) || (initialConfig && initialConfig.words),
      seed: (curRun && curRun.seedRaw) || (initialConfig && initialConfig.seed) || 'wordwright-1',
      title: (curRun && curRun.title) || (initialConfig && initialConfig.title) || "Wordwright's Cottage Trail",
      learner: (curRun && curRun.learner) || (initialConfig && initialConfig.learner) || 'Explorer',
      homeLang: (curRun && curRun.homeLang) || (initialConfig && initialConfig.homeLang) || '',
      story: (curRun && curRun.visitor && curRun.visitor.id) || (initialConfig && initialConfig.story) || '',
      listening: (initialConfig && initialConfig.listening) || '',
      soundBook: (initialConfig && initialConfig.soundBook) || '',
      stop1: (curRun && curRun.route && (curRun.route[0] === 'brook' || curRun.route[0] === 'train')) ? curRun.route[0] : '',
      stop2: (curRun && curRun.route && (curRun.route[1] === 'crates' || curRun.route[1] === 'garden')) ? curRun.route[1] : '',
    };
    const exportNow = () => {
      try {
        const html = api.buildStandaloneStoryTrailHtml(cfg);
        const hasVoices = html.indexOf('window.AlloPacketStoryTrailVoices=') >= 0;
        const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'AlloFlow-story-trail-student.html';
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => { try { URL.revokeObjectURL(url); } catch (_) {} }, 1200);
        setNotice(hasVoices ? 'Downloaded 1-file Student Story Trail (with embedded Kokoro voices).' : 'Downloaded 1-file Student Story Trail (.html).');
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
    if (file.size > 512 * 1024) {
      setNotice('Backup file is over 512 KB. Choose a Cottage Backup (.json) file.');
      input.value = '';
      return;
    }
    const applyText = (txt) => {
      const res = ctrlRef.current.importBackupJson(txt);
      if (res && res.ok) {
        const placedCount = Object.keys((res.cottage && res.cottage.placed) || {}).length;
        const memCount = (res.cottage && res.cottage.memories) ? Object.keys(res.cottage.memories).length : 0;
        const dimCount = (res.cottage && Array.isArray(res.cottage.dimmedIds)) ? res.cottage.dimmedIds.length : 0;
        const parts = [`${placedCount} placed piece(s)`];
        if (memCount) parts.push(`${memCount} saved memor${memCount === 1 ? 'y' : 'ies'}`);
        if (dimCount) parts.push(`${dimCount} dimmed light${dimCount === 1 ? '' : 's'}`);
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
    <section aria-label="Wordwright's Cottage Story Trail">
      {notice ? <p role="status" aria-live="polite">{notice}</p> : null}
      {loadFailed ? (
        <p role="alert">Could not load the offline Story Trail module (packets_story_trail.js).</p>
      ) : null}
      <div ref={hostRef} />
      {ready ? (
        <div className="st-btn-row">
          <button type="button" className="st-btn" onClick={handlePostcard}>
            Download Cottage Postcard (.html)
          </button>
          <button type="button" className="st-btn" onClick={handleWorksheet}>
            Print Trail Map &amp; Cards (.html)
          </button>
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
              hidden
              onChange={handleRestoreBackup}
            />
          </label>
        </div>
      ) : null}
    </section>
  );
}

export default WordwrightCottagePanel;
