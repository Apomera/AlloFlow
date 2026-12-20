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

  const handleStandaloneHtml = () => {
    if (!ctrlRef.current || typeof window === 'undefined' || !window.AlloPacketStoryTrail || typeof document === 'undefined') return;
    const api = window.AlloPacketStoryTrail;
    if (typeof api.buildStandaloneStoryTrailHtml !== 'function') return;
    const curRun = typeof ctrlRef.current.getCurrentRun === 'function' ? ctrlRef.current.getCurrentRun() : null;
    const vocabWords = (curRun && curRun.subject === 'vocab' && Array.isArray(curRun.vocabEntries) && curRun.vocabEntries.length)
      ? curRun.vocabEntries.map((e) => `${e.word} | ${e.def}${e.blank ? ` | ${e.blank}` : ''}`).join('\n')
      : null;
    const cfg = {
      ...(initialConfig || {}),
      subject: (curRun && curRun.subject) || (initialConfig && initialConfig.subject) || 'phonics',
      words: vocabWords || (curRun && curRun.words) || (initialConfig && initialConfig.words),
      seed: (curRun && curRun.seedRaw) || (initialConfig && initialConfig.seed) || 'wordwright-1',
      title: (curRun && curRun.title) || (initialConfig && initialConfig.title) || "Wordwright's Cottage Trail",
      learner: (curRun && curRun.learner) || (initialConfig && initialConfig.learner) || 'Explorer',
      homeLang: (curRun && curRun.homeLang) || (initialConfig && initialConfig.homeLang) || '',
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
    if (cfg.subject !== 'math' && typeof api.ensureKokoroVoices === 'function') {
      api.ensureKokoroVoices(document, window).then(exportNow, exportNow);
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
      if (res && res.ok) setNotice(`Restored cottage backup (Day ${res.cottage.day}).`);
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
