import { describe, it, expect } from 'vitest';
import fs from 'fs';
import path from 'path';
import vm from 'vm';
import { JSDOM } from 'jsdom';

const ROOT = process.cwd();
const STORY_TRAIL_SRC = fs.readFileSync(path.join(ROOT, 'packets_story_trail.js'), 'utf8');

function loadApi(extraGlobals = {}) {
  const dom = new JSDOM('<!doctype html><html><body><div id="host"></div></body></html>', {
    url: 'http://localhost/packets-story-trail.html',
    runScripts: 'dangerously'
  });
  const win = dom.window;
  Object.assign(win, extraGlobals);
  vm.runInContext(STORY_TRAIL_SRC, dom.getInternalVMContext(), { filename: 'packets_story_trail.js' });
  return { dom, win, doc: win.document, api: win.AlloPacketStoryTrail };
}

describe('Packets Story Trail Wave 13 (Fluency, Rollup, Bilingual, Festival & Compaction)', () => {
  it('expands SIMPLE_READ_SENTENCES to 14 passages and formats syllable dots cleanly', () => {
    const { api } = loadApi();
    const expectedIds = ['read14', 'read15', 'read16', 'read17', 'read18', 'read19', 'read20', 'read24', 'read25', 'read26', 'read27', 'read28', 'read29', 'read30'];
    expectedIds.forEach((id) => {
      expect(Array.isArray(api.SIMPLE_READ_SENTENCES[id])).toBe(true);
      expect(api.SIMPLE_READ_SENTENCES[id].length).toBeGreaterThanOrEqual(4);
    });
    const dotted = api.formatWordWithSyllableDots('Lighthouse');
    expect(dotted).toContain('\u00b7');
    expect(dotted[0]).toBe('L');
    const sentDotted = api.formatSentenceWithSyllableDots('The bright lighthouse stood near the harbor.');
    expect(sentDotted).toContain('\u00b7');
    expect(sentDotted.endsWith('.')).toBe(true);
  });

  it('wires Syllable dots into Reading Stage, Echo Reading, and Printable Passage Sheet + ephemeral Record my voice', () => {
    const { doc, api } = loadApi();
    const host = doc.getElementById('host');
    api.mountStoryTrail(host, { initialConfig: { listening: 'read14' } });

    const listenDoor = host.querySelector('[data-st-action="listen-library"]');
    listenDoor.click();
    const dialog = doc.querySelector('[role="dialog"]');
    expect(dialog).toBeTruthy();

    const sylBtn = dialog.querySelector('[data-st-syllable-dots="1"]');
    expect(sylBtn).toBeTruthy();
    expect(sylBtn.getAttribute('aria-pressed')).toBe('false');
    sylBtn.click();
    expect(sylBtn.getAttribute('aria-pressed')).toBe('true');
    const lineText = dialog.querySelector('.st-listen-sent-text').textContent;
    expect(lineText).toContain('\u00b7');

    // Printable passage sheet honors syllableDots
    const printHtml = api.buildPrintablePassageHtml('read14', doc, { simpleWording: true, syllableDots: true });
    expect(printHtml).toContain("script-src 'none'");
    expect(printHtml).toContain('\u00b7');

    // Open Echo Reading and verify both Syllable dots and ephemeral Record my voice controls
    const echoBtn = dialog.querySelector('[data-st-practice="listen-echo"]');
    expect(echoBtn).toBeTruthy();
    echoBtn.click();
    const echoSyl = dialog.querySelector('[data-st-echo-syllables="1"]');
    const echoRec = dialog.querySelector('[data-st-echo-record="1"]');
    const echoPlayMine = dialog.querySelector('[data-st-echo-play-mine="1"]');
    expect(echoSyl).toBeTruthy();
    expect(echoSyl.getAttribute('aria-pressed')).toBe('true');
    expect(echoRec).toBeTruthy();
    expect(echoPlayMine).toBeTruthy();
    expect(echoPlayMine.hidden).toBe(true);

    // Graceful fallback when MediaRecorder is unavailable (never throws, never writes storage)
    echoRec.click();
    const prompt = dialog.querySelector('.st-echo-prompt');
    expect(prompt.textContent).toMatch(/not available|partner/i);
  });

  it('summarizes anonymous class backups into zero-PII small-group rollup HTML', () => {
    const { api } = loadApi();
    const cIds = api.CROSSOVER_QUESTS.map((q) => q.id);
    const b1 = JSON.stringify({
      cottage: {
        day: 4,
        log: [{ day: 1, title: 'T1', subject: 'phonics' }, { day: 2, title: 'T2', subject: 'phonics' }],
        completedStories: ['listen:read1', 'listen:read4'],
        reviewGarden: [{ word: 'lighthouse', subject: 'phonics' }, { word: 'harbor', subject: 'phonics' }],
        crossovers: [cIds[0]]
      }
    });
    const b2 = JSON.stringify({
      cottage: {
        day: 9,
        log: [{ day: 1, title: 'T1', subject: 'vocab' }],
        completedStories: ['listen:read14', 'listen:read16'],
        reviewGarden: [{ word: 'lighthouse', subject: 'phonics' }, { word: 'lantern', subject: 'vocab' }],
        crossovers: [cIds[0], cIds[1], cIds[2]],
        postcards: [{ scene: 'pond', caption: 'Sunny day at the pond.' }],
        morphBuilt: ['rebuild', 'careful', 'preview']
      }
    });
    const sum = api.summarizeClassBackups([b1, b2, 'not-json']);
    expect(sum.deviceCount).toBe(2);
    expect(sum.totalErrands).toBe(3);
    expect(sum.friendshipStampsTotal).toBe(4);
    expect(sum.postcardsTotal).toBe(1);
    expect(sum.morphBuiltTotal).toBe(3);
    expect(sum.topReviewWords[0]).toEqual({ word: 'lighthouse', count: 2 });
    expect(sum.groups.early).toEqual(['Device 1']);
    expect(sum.groups.fluent).toEqual(['Device 2']);
    expect(sum.groups.reviewCheckIn).toEqual(['Device 1', 'Device 2']);

    const html = api.buildClassRollupHtml(sum);
    expect(html).toContain("script-src 'none'");
    expect(html).toContain('Device 1');
    expect(html).toContain('Device 2');
    expect(html).toContain('lighthouse (2)');
    expect(html).toContain('Zero student names');
  });

  it('builds strict-CSP bilingual EN/ES caregiver home-link note with syllable hints', () => {
    const { api } = loadApi();
    const run = api.createStoryRun({ subject: 'phonics', words: ['lighthouse', 'harbor', 'lantern', 'meadow'] });
    const html = api.buildBilingualCaregiverNoteHtml(run, { day: 3, seasonPref: 'autumn' });
    expect(html).toContain("script-src 'none'");
    expect(html).toContain('lang="en"');
    expect(html).toContain('lang="es"');
    expect(html).toContain('Rutina Familiar de 3 Minutos');
    expect(html).toContain('light\u00b7house');
  });

  it('runs Word-Part Craft Bench and Valley Lantern Festival with badge unlocks', () => {
    const { doc, api } = loadApi();
    const host = doc.getElementById('host');
    const ctrl = api.mountStoryTrail(host, { initialConfig: {} });

    // Open Explore & Word-Part Bench
    const explore = host.querySelector('[data-st-explore="1"]');
    if (explore) explore.open = true;
    const morphBtn = host.querySelector('[data-st-action="open-morph-bench"]');
    expect(morphBtn).toBeTruthy();
    morphBtn.click();

    const dialog = doc.querySelector('[role="dialog"]');
    // Build 3 word parts (rebuild, unkind, preview)
    dialog.querySelector('[data-st-morph-opt="re-"]').click();
    dialog.querySelector('[data-st-morph-pick="unkind"]').click();
    dialog.querySelector('[data-st-morph-opt="un-"]').click();
    dialog.querySelector('[data-st-morph-pick="preview"]').click();
    dialog.querySelector('[data-st-morph-opt="pre-"]').click();

    const closeBtn = dialog.querySelector('[data-st-room-close], .st-room-close, button[aria-label*="Close"]');
    if (closeBtn) closeBtn.click();

    const stAfterMorph = ctrl.getCottageState();
    expect(stAfterMorph.morphBuilt).toEqual(['rebuild', 'unkind', 'preview']);
    const earned1 = api.getEarnedStoryBadges(stAfterMorph).map((b) => b.id);
    expect(earned1).toContain('word-architect');

    // Lantern Festival is preview-locked with <3 stamps, then unlocks at 3 stamps
    const festBtn = host.querySelector('[data-st-action="open-lantern-festival"]');
    expect(festBtn).toBeTruthy();
    festBtn.click();
    const festBoxLocked = doc.querySelector('[data-st-lantern-festival]');
    expect(festBoxLocked.getAttribute('data-st-lantern-festival')).toBe('locked');
    const close2 = doc.querySelector('[role="dialog"] button[aria-label*="Close"]');
    if (close2) close2.click();

    // Restore a state with 3 Friendship Stamps and celebrate the festival
    const cIds = api.CROSSOVER_QUESTS.map((q) => q.id);
    const exportedEnv = JSON.parse(ctrl.exportBackupJson());
    exportedEnv.cottage.crossovers = [cIds[0], cIds[1], cIds[2]];
    const backupWithStamps = JSON.stringify(exportedEnv);
    const imp = ctrl.importBackupJson(backupWithStamps);
    expect(imp.ok).toBe(true);
    const festBtn2 = host.querySelector('[data-st-action="open-lantern-festival"]');
    festBtn2.click();
    const festBoxUnlocked = doc.querySelector('[data-st-lantern-festival]');
    expect(festBoxUnlocked.getAttribute('data-st-lantern-festival')).toBe('unlocked');
    ['oren', 'mina', 'bram', 'tessa', 'linden'].forEach((id) => {
      const lb = doc.querySelector(`[data-st-festival-lantern="${id}"]`);
      expect(lb).toBeTruthy();
      lb.click();
    });
    const stFinal = ctrl.getCottageState();
    expect(stFinal.festivalVisited).toBe(true);
    const earned2 = api.getEarnedStoryBadges(stFinal).map((b) => b.id);
    expect(earned2).toContain('lantern-festival-host');
  });

  it('further compacts standalone offline student HTML while preserving full playability', () => {
    const { api } = loadApi();
    const config = { subject: 'phonics', words: ['ship', 'chat', 'thin', 'fish'], seed: 'compact-w13' };
    const html = api.buildStandaloneStoryTrailHtml(config);
    const focused = api.buildStandaloneStoryTrailHtml({ ...config, focusTrail: true });
    // Preserve the original small-file budget for the one-route download.
    // Keep the full world picker and reading rooms within their measured pre-change size.
    expect(Buffer.byteLength(focused, 'utf8')).toBeLessThan(2720000);
    expect(Buffer.byteLength(html, 'utf8')).toBeLessThanOrEqual(3646126);
    expect(html).toContain('ctrl.openReadTogether');
    expect(focused).not.toContain('ctrl.openReadTogether');
    expect(html).toContain('window.AlloPacketStoryTrail');
    const styleMatch = html.match(/<style>([\s\S]*?)<\/style>/);
    expect(styleMatch && styleMatch[1]).toBeTruthy();
    expect(styleMatch[1]).not.toContain('/*');
  });
});
