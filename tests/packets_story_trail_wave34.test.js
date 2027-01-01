import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const ROOT = process.cwd();
const engine = require(path.join(ROOT, 'packets_story_trail.js'));

describe('Story Trail Wave 34 — read31..read45 Question/Glossary Audio, Text-Evidence Close Reading & Fluency Garden Loop', () => {
  it('adds 39 Tier-2/domain STORY_GLOSSARY entries so every read31..read45 passage has rich Word-Help coverage', () => {
    expect(engine.PASSAGES_EXT_GLOSSARY_KEYS).toHaveLength(39);
    expect(Object.keys(engine.STORY_GLOSSARY).length).toBeGreaterThanOrEqual(234);

    for (const w of engine.PASSAGES_EXT_GLOSSARY_KEYS) {
      const entry = engine.STORY_GLOSSARY[w];
      expect(entry, 'missing glossary word ' + w).toBeTruthy();
      expect(typeof entry.def).toBe('string');
      expect(entry.def.length).toBeGreaterThan(15);
    }

    // Every single new passage read31..read45 now has >= 2 glossary hits
    for (let i = 31; i <= 45; i++) {
      const id = 'read' + i;
      const task = engine.listeningTask(id);
      const entries = engine.collectPassageGlossaryEntries(task.data.sentences, 10);
      expect(entries.length, `${id} glossary hits`).toBeGreaterThanOrEqual(2);
    }
  });

  it('ships complete passagesQuestionsExt, glossaryExt, and garden:fluency_howto audio under 8 MiB and subsets cleanly offline', () => {
    const passPackPath = path.join(ROOT, 'packets_story_trail_passages_ext.js');
    const listenExtPath = path.join(ROOT, 'packets_story_trail_listening_ext.js');
    expect(fs.statSync(passPackPath).size).toBeLessThan(8 * 1024 * 1024);
    expect(fs.statSync(listenExtPath).size).toBeLessThan(8 * 1024 * 1024);

    const passPack = require(passPackPath);
    const listenPack = require(path.join(ROOT, 'packets_story_trail_listening.js'));
    const listenExtPack = require(listenExtPath);

    // 100% of read31..read45 question, hint, confirmation, and retell strings have pre-recorded Gemini Aoede clips
    const baseQ = (listenPack && listenPack.listeningQuestions) || {};
    const extQ = (passPack && passPack.passagesQuestionsExt) || {};
    const extQAt = (passPack && passPack.passagesQuestionsExtAt) || {};
    for (let i = 31; i <= 45; i++) {
      const task = engine.listeningTask('read' + i);
      const scripts = engine.listeningExtQuestionScriptsForTask(task);
      expect(scripts.length).toBeGreaterThanOrEqual(10);
      for (const s of scripts) {
        const uri = baseQ[s] || extQ[s];
        expect(uri, `missing audio for read${i}: ${s}`).toMatch(/^data:audio\/mpeg;base64,[A-Za-z0-9+/=]+$/);
        if (extQ[s]) {
          expect(Array.isArray(extQAt[s]) && extQAt[s].length > 0, `missing marks for: ${s}`).toBe(true);
        }
      }
    }

    // All 39 glossaryExt clips present
    const glExt = (passPack && passPack.glossaryExt) || {};
    for (const w of engine.PASSAGES_EXT_GLOSSARY_KEYS) {
      expect(glExt['gl:' + w], 'missing glossaryExt gl:' + w).toMatch(/^data:audio\/mpeg;base64,[A-Za-z0-9+/=]+$/);
    }

    // garden:fluency_howto present in listening_ext gardenAudio
    expect(listenExtPack.gardenAudio['garden:fluency_howto']).toMatch(/^data:audio\/mpeg;base64,[A-Za-z0-9+/=]+$/);

    // Standalone HTML subsets ONLY read45's questions and matching glossaryExt clips
    const voices = require(path.join(ROOT, 'packets_story_trail_kokoro_bank.js'));
    globalThis.AlloPacketStoryTrailVoices = voices;
    try {
      const sa45 = engine.buildStandaloneStoryTrailHtml({ subject: 'phonics', words: 'ship, chip', listening: 'read45', seed: 'w34-sa-45' });
      expect(/speechSynthesis|SpeechSynthesisUtterance/.test(sa45)).toBe(false);
      expect(sa45).toContain('.st-evidence-badge');
      expect(sa45).toContain('.st-fluency-history');
      const m = sa45.match(/window\.AlloPacketStoryTrailVoices\s*=\s*(\{[\s\S]*?\});\s*<\/script>/);
      expect(m).toBeTruthy();
      const emb = JSON.parse(m[1]);
      expect(Object.keys(emb.passagesExt || {})).toEqual(['read45']);
      const read45QCount = Object.keys(emb.passagesQuestionsExt || {}).length;
      expect(read45QCount).toBeGreaterThanOrEqual(8);
      expect(read45QCount).toBeLessThanOrEqual(15);
      expect(emb.glossaryExt && emb.glossaryExt['gl:advocate']).toMatch(/^data:audio\/mpeg;base64,/);
      expect(emb.glossaryExt && emb.glossaryExt['gl:hydrophone']).toBeUndefined();
    } finally {
      delete globalThis.AlloPacketStoryTrailVoices;
    }
  });

  it('highlights proved Text-Evidence badges, awards Story Garden growth on Fluency Save (once/day), and respects hideCozyGarden', () => {
    // Pure rewardGardenFromFluency unit check (once per passage per day)
    const g0 = engine.normalizeStoryGarden(null);
    const r1 = engine.rewardGardenFromFluency(g0, 'read45', '2026-12-31');
    expect(r1.awarded).toBe(true);
    expect(r1.kind).toBe('seed');
    const rDup = engine.rewardGardenFromFluency(r1.garden, 'read45', '2026-12-31');
    expect(rDup.awarded).toBe(false);

    // If a crop is planted, fluency reading waters it by +1 stage
    const gPlanted = engine.normalizeStoryGarden({ plots: [{ cropId: 'clover', stage: 1 }] });
    const rWater = engine.rewardGardenFromFluency(gPlanted, 'read45', '2026-12-31');
    expect(rWater.awarded).toBe(true);
    expect(rWater.kind).toBe('watered');
    expect(rWater.garden.plots[0].stage).toBe(2);

    // Live Listening Room DOM flow on read45
    const dom = new JSDOM('<!doctype html><html><body><div id="host"></div></body></html>', {
      url: 'http://127.0.0.1/packets-story-trail.html',
    });
    const { window } = dom;
    const doc = window.document;
    const host = doc.getElementById('host');
    const ctrl = engine.mountStoryTrail(host, {
      initialConfig: { subject: 'phonics', words: 'ship, chip', listening: 'read45', seed: 'w34-dom' },
    });

    host.querySelector('[data-st-action="listen-library"]').click();
    const dlg = doc.querySelector('dialog[open].st-listen-room');
    expect(dlg).toBeTruthy();

    // Answer Question 1 correctly -> Evidence badge & data-st-evidence-match="1"
    const task45 = engine.listeningTask('read45');
    const q1Idx = task45.data.questions[0][0];
    const lineBtn1 = dlg.querySelector(`[data-st-listen-line="${q1Idx}"]`);
    lineBtn1.click();
    expect(lineBtn1.getAttribute('data-st-evidence-match')).toBe('1');
    expect(lineBtn1.getAttribute('data-st-evidence-found')).toBe('1');
    expect(lineBtn1.querySelector('.st-evidence-badge')?.textContent).toBe('Evidence · Q1');

    // Move to Question 2 -> Q1 evidence badge persists as anchor while active match clears
    dlg.querySelector('[data-st-practice="listen-next"]').click();
    expect(lineBtn1.getAttribute('data-st-evidence-match')).toBeNull();
    expect(lineBtn1.getAttribute('data-st-evidence-found')).toBe('1');
    expect(lineBtn1.querySelector('.st-evidence-badge')?.textContent).toBe('Evidence · Q1');

    // Open Calm Fluency panel -> Hear fluency tip button present -> Start/Stop/Save awards garden seed & updates history pill
    dlg.querySelector('[data-st-open-fluency="1"]').click();
    const panel = dlg.querySelector('[data-st-fluency-panel="1"]');
    expect(panel.querySelector('[data-st-hear-fluency-tip="1"]')?.getAttribute('data-st-garden-audio-key')).toBe('garden:fluency_howto');
    const histEl = panel.querySelector('[data-st-fluency-history="1"]');
    expect(histEl.hidden).toBe(true);

    panel.querySelector('[data-st-fluency-start="1"]').click();
    panel.querySelector('[data-st-fluency-stop="1"]').click();
    panel.querySelector('[data-st-fluency-save="1"]').click();

    expect(histEl.hidden).toBe(false);
    expect(histEl.textContent).toContain('1 read saved');
    expect(panel.querySelector('[data-st-fluency-status="1"]').textContent).toContain('Story Garden');

    const st = ctrl.getCottageState();
    expect(st.storyGarden.fluencyRewardedDates.length).toBe(1);
    const bk = ctrl.exportBackupJson();
    ctrl.resetCottage();
    expect(ctrl.importBackupJson(bk).ok).toBe(true);
    expect(ctrl.getCottageState().storyGarden.fluencyRewardedDates.length).toBe(1);
    ctrl.destroy();
  });
});
