import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const ROOT = process.cwd();
const engine = require(path.join(ROOT, 'packets_story_trail.js'));

describe('Story Trail Wave 33 — 15 New Passages (read31..read45), passages_ext Shard & Calm Repeated-Reading Fluency Routine', () => {
  it('registers all 45 reading passages (15 Early, 15 Growing, 15 Fluent) with multi-paragraph breaks, plain-language fallbacks, and backup persistence', () => {
    const readTasks = engine.LISTENING_TASKS.filter((t) => t.kind === 'read');
    expect(readTasks).toHaveLength(45);
    expect(engine.listeningIds('read-all')).toHaveLength(45);
    expect(engine.listeningIds('read-early')).toHaveLength(15);
    expect(engine.listeningIds('read-growing')).toHaveLength(15);
    expect(engine.listeningIds('read-fluent')).toHaveLength(15);

    // Verify every new passage read31..read45 has metadata, beat labels, 3 questions, retell, and valid scene
    for (let i = 31; i <= 45; i++) {
      const id = 'read' + i;
      expect(engine.isPassagesExtReadId(id)).toBe(true);
      const task = engine.listeningTask(id);
      expect(task, id).toBeTruthy();
      expect(task.data.questions).toHaveLength(3);
      expect(typeof task.data.retell).toBe('string');
      expect(engine.READ_PASSAGE_META[id]).toBeTruthy();
      expect(engine.SCENE_BEAT_LABELS[id]).toHaveLength(task.data.sentences.length);
      expect(engine.VALID_PASSAGE_SCENES).toContain(task.data.picture);
      if (i >= 36) {
        expect(Array.isArray(task.data.paraBreaks) && task.data.paraBreaks.length >= 1, id).toBe(true);
      }
      if (i >= 41) {
        expect(task.data.sentences.length).toBe(9);
        expect(Array.isArray(engine.SIMPLE_READ_SENTENCES[id])).toBe(true);
        const words = task.data.sentences.join(' ').trim().split(/\s+/).length;
        expect(words).toBeGreaterThanOrEqual(140);
      }
    }

    // Completed story regex & backup roundtrip preserve read31..read45
    const bk = engine.exportCottageBackup({
      completedStories: ['listen:read31', 'listen:read38', 'listen:read45'],
    });
    expect(bk.cottage.completedStories).toEqual(['listen:read31', 'listen:read38', 'listen:read45']);
    const restored = engine.importCottageBackup(bk);
    expect(restored.ok).toBe(true);
    expect(restored.cottage.completedStories).toEqual(['listen:read31', 'listen:read38', 'listen:read45']);
  });

  it('ships packets_story_trail_passages_ext.js (< 8 MiB) with all 115 Gemini Aoede clips, registers it in lessonRecordings, and subsets cleanly in standalone HTML', () => {
    const packPath = path.join(ROOT, 'packets_story_trail_passages_ext.js');
    expect(fs.existsSync(packPath)).toBe(true);
    expect(fs.statSync(packPath).size).toBeLessThan(8 * 1024 * 1024);

    const pack = require(packPath);
    expect(pack && pack.passagesExt && typeof pack.passagesExt === 'object').toBe(true);
    let totalClips = 0;
    for (let i = 31; i <= 45; i++) {
      const id = 'read' + i;
      const task = engine.listeningTask(id);
      const entry = pack.passagesExt[id];
      expect(entry, 'missing ' + id).toBeTruthy();
      expect(entry.clips).toHaveLength(task.data.sentences.length);
      expect(entry.marks).toHaveLength(task.data.sentences.length);
      entry.clips.forEach((uri) => {
        expect(uri).toMatch(/^data:audio\/mpeg;base64,[A-Za-z0-9+/=]+$/);
      });
      totalClips += entry.clips.length;
    }
    expect(totalClips).toBe(115);

    // lessonRecordings requests passages_ext ONLY when a read31..45 passage is included
    const recsNew = engine.lessonRecordings({ subject: 'phonics', words: 'ship, chip', listening: 'read41' });
    expect(recsNew.sections).toContain('passages_ext');
    const recsOld = engine.lessonRecordings({ subject: 'phonics', words: 'ship, chip', listening: 'read1' });
    expect(recsOld.sections).not.toContain('passages_ext');

    // Standalone HTML subsets ONLY read41 when listening='read41', and 0 passagesExt when listening='read1'
    const voices = require(path.join(ROOT, 'packets_story_trail_kokoro_bank.js'));
    globalThis.AlloPacketStoryTrailVoices = voices;
    try {
      const saNew = engine.buildStandaloneStoryTrailHtml({ subject: 'phonics', words: 'ship, chip', listening: 'read41', seed: 'w33-sa-41' });
      expect(/speechSynthesis|SpeechSynthesisUtterance/.test(saNew)).toBe(false);
      expect(saNew).toContain('.st-fluency-panel');
      expect(saNew).toContain('.st-para-break');
      const mNew = saNew.match(/window\.AlloPacketStoryTrailVoices\s*=\s*(\{[\s\S]*?\});\s*<\/script>/);
      expect(mNew).toBeTruthy();
      const embNew = JSON.parse(mNew[1]);
      expect(Object.keys(embNew.passagesExt || {})).toEqual(['read41']);

      const saOld = engine.buildStandaloneStoryTrailHtml({ subject: 'phonics', words: 'ship, chip', listening: 'read1', seed: 'w33-sa-1' });
      const mOld = saOld.match(/window\.AlloPacketStoryTrailVoices\s*=\s*(\{[\s\S]*?\});\s*<\/script>/);
      expect(mOld).toBeTruthy();
      const embOld = JSON.parse(mOld[1]);
      expect(embOld.passagesExt).toBeUndefined();
    } finally {
      delete globalThis.AlloPacketStoryTrailVoices;
    }
  });

  it('runs the Calm Repeated-Reading Fluency & 3-Point Self-Check Routine inside Listening Room, persists checks in backup, and prints them in Progress Report', () => {
    expect(engine.FLUENCY_RUBRIC_ITEMS).toHaveLength(3);
    expect(engine.computeFluencyPaceBand(55, 'early').bandId).toBe('growing');
    expect(engine.computeFluencyPaceBand(125, 'fluent').bandId).toBe('fluent');
    expect(engine.computeFluencyPaceBand(230, 'fluent').bandId).toBe('too-fast');

    const dom = new JSDOM('<!doctype html><html><body><div id="host"></div></body></html>', {
      url: 'http://127.0.0.1/packets-story-trail.html',
    });
    const { window } = dom;
    const doc = window.document;
    const host = doc.getElementById('host');
    const ctrl = engine.mountStoryTrail(host, {
      initialConfig: { subject: 'phonics', words: 'ship, chip', listening: 'read45', seed: 'w33-fluency' },
    });

    host.querySelector('[data-st-action="listen-library"]').click();
    const dlg = doc.querySelector('dialog[open].st-listen-room');
    expect(dlg).toBeTruthy();
    expect(dlg.dataset.stListening).toBe('read45');

    // Multi-paragraph visual breaks render on read45 (paraBreaks: [3, 6])
    expect(dlg.querySelectorAll('.st-reading-row.st-para-break')).toHaveLength(2);

    // Open Calm Fluency Check panel
    const openBtn = dlg.querySelector('[data-st-open-fluency="1"]');
    const panel = dlg.querySelector('[data-st-fluency-panel="1"]');
    expect(openBtn).toBeTruthy();
    expect(panel.hidden).toBe(true);
    openBtn.click();
    expect(panel.hidden).toBe(false);
    expect(openBtn.getAttribute('aria-expanded')).toBe('true');

    // Start -> Finish -> Toggle 2 rubric chips -> Save
    const startBtn = panel.querySelector('[data-st-fluency-start="1"]');
    const stopBtn = panel.querySelector('[data-st-fluency-stop="1"]');
    const saveBtn = panel.querySelector('[data-st-fluency-save="1"]');
    expect(stopBtn.disabled).toBe(true);
    expect(saveBtn.disabled).toBe(true);

    startBtn.click();
    expect(stopBtn.disabled).toBe(false);
    stopBtn.click();
    expect(saveBtn.disabled).toBe(false);

    panel.querySelector('[data-st-fluency-rubric-item="accuracy"]').click();
    panel.querySelector('[data-st-fluency-rubric-item="phrasing"]').click();
    saveBtn.click();

    const st = ctrl.getCottageState();
    expect(st.fluencyChecks).toHaveLength(1);
    expect(st.fluencyChecks[0].passageId).toBe('read45');
    expect(st.fluencyChecks[0].rubric).toEqual(['accuracy', 'phrasing']);

    // Backup roundtrip preserves fluencyChecks
    const bk = ctrl.exportBackupJson();
    ctrl.resetCottage();
    expect(ctrl.importBackupJson(bk).ok).toBe(true);
    expect(ctrl.getCottageState().fluencyChecks).toHaveLength(1);

    // Printable Progress Report includes Reading Fluency Practice card with strict CSP
    const repHtml = engine.buildPrintableProgressReportHtml(null, ctrl.getCottageState(), { doc });
    expect(repHtml).toContain('data-st-print-fluency="1"');
    expect(repHtml).toContain('How curb cuts redesigned sidewalks for everyone');
    expect(repHtml).toContain("script-src 'none'");
    ctrl.destroy();
  });
});
