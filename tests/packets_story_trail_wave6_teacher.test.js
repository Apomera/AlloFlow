import { describe, it, expect, vi } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';

const ROOT = process.cwd();
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
const reader = createRequire(import.meta.url)('../packets_results_reader.js');

function storyTrailJson(overrides = {}) {
  return JSON.stringify({
    kind: 'alloflow-take-home-result',
    schemaVersion: 3,
    player: 'alloflow-story-trail/1',
    packet: { id: 'story-trail-phonics-601', version: 'seed-601', engine: 'alloflow-packet/1', form: '', mode: 'practice' },
    lessonId: 'story-trail-phonics-601',
    revision: 'seed-601',
    lessonTitle: 'Digraphs (sh, ch, th)',
    learner: 'RiverFox',
    startedAt: '2026-12-30T10:00:00.000Z',
    finishedAt: '2026-12-30T10:03:00.000Z',
    durationMs: 180000,
    sessionId: 'st-wave6-1',
    ...overrides,
  });
}

function mountResultsPage() {
  const dom = new JSDOM(read('packets-results.html'), {
    url: 'http://127.0.0.1/packets-results.html',
    runScripts: 'outside-only',
  });
  const { window } = dom;
  window.URL.createObjectURL = () => 'blob:mock';
  window.URL.revokeObjectURL = () => {};
  window.eval(read('packets-page.js'));
  window.eval(read('packets_handoff.js'));
  window.eval(read('packets_station_bilingual.js'));
  window.eval(read('packets_results_reader.js'));
  window.eval(read('packets_math_instruction.js'));
  window.eval(read('packets_results_math_ui.js'));
  window.eval(read('packets_followup.js'));
  window.eval(read('packets_studio_helpers.js'));
  window.eval(read('packets_at_report.js'));
  window.eval(read('packets_iep_family.js'));
  window.eval(read('packets_plaafp.js'));
  window.eval(read('packets-results.js'));
  window.document.dispatchEvent(new window.Event('DOMContentLoaded'));
  return { dom, window, doc: window.document };
}

describe('Story Trail Wave 6 — Small-Group Skill Clustering', () => {
  it('clusters Story Trail sessions into foundations, practice, and stretch buckets with differentiated zero-PII drafts', async () => {
    // Learner A (Foundations): missed 'thin' and 'ship' (<75% independent)
    const rA = await reader.read(storyTrailJson({
      learner: 'PrivateCodeA',
      sessionId: 'st-grp-a',
      items: [
        { n: 1, itemId: 'a1', activity: 'blending', word: 'thin', target: 'thin', responses: ['fin'], attempts: 2, firstTry: false, correct: false, done: true, ms: 4200, supports: { hint: 1 }, scored: true },
        { n: 2, itemId: 'a2', activity: 'orthography', word: 'ship', target: 'ship', responses: ['chip'], attempts: 2, firstTry: false, correct: false, done: true, ms: 3900, supports: {}, scored: true },
        { n: 3, itemId: 'a3', activity: 'blending', word: 'chat', target: 'chat', responses: ['chat'], attempts: 1, firstTry: true, correct: true, done: true, ms: 2100, supports: {}, scored: true },
        { n: 4, itemId: 'a4', activity: 'blending', word: 'shop', target: 'shop', responses: ['shop'], attempts: 1, firstTry: true, correct: true, done: true, ms: 2000, supports: {}, scored: true },
      ],
    }), { name: 'a.json' });

    // Learner B (Practice): 75% independent (3 independent + 1 retry on 'chop', 0 missed)
    const rB = await reader.read(storyTrailJson({
      learner: 'PrivateCodeB',
      sessionId: 'st-grp-b',
      items: [
        { n: 1, itemId: 'b1', activity: 'blending', word: 'chop', target: 'chop', responses: ['shop', 'chop'], attempts: 2, firstTry: false, correct: true, done: true, ms: 3600, supports: { hint: 1 }, scored: true },
        { n: 2, itemId: 'b2', activity: 'blending', word: 'chat', target: 'chat', responses: ['chat'], attempts: 1, firstTry: true, correct: true, done: true, ms: 1900, supports: {}, scored: true },
        { n: 3, itemId: 'b3', activity: 'blending', word: 'shop', target: 'shop', responses: ['shop'], attempts: 1, firstTry: true, correct: true, done: true, ms: 1800, supports: {}, scored: true },
        { n: 4, itemId: 'b4', activity: 'orthography', word: 'ship', target: 'ship', responses: ['ship'], attempts: 1, firstTry: true, correct: true, done: true, ms: 2100, supports: {}, scored: true },
      ],
    }), { name: 'b.json' });

    // Learner C (Stretch): 100% independent, 0 misses, 0 hints
    const rC = await reader.read(storyTrailJson({
      learner: 'PrivateCodeC',
      sessionId: 'st-grp-c',
      items: [
        { n: 1, itemId: 'c1', activity: 'blending', word: 'chat', target: 'chat', responses: ['chat'], attempts: 1, firstTry: true, correct: true, done: true, ms: 1700, supports: {}, scored: true },
        { n: 2, itemId: 'c2', activity: 'blending', word: 'shop', target: 'shop', responses: ['shop'], attempts: 1, firstTry: true, correct: true, done: true, ms: 1600, supports: {}, scored: true },
        { n: 3, itemId: 'c3', activity: 'orthography', word: 'ship', target: 'ship', responses: ['ship'], attempts: 1, firstTry: true, correct: true, done: true, ms: 1800, supports: {}, scored: true },
        { n: 4, itemId: 'c4', activity: 'orthography', word: 'thin', target: 'thin', responses: ['thin'], attempts: 1, firstTry: true, correct: true, done: true, ms: 1900, supports: {}, scored: true },
      ],
    }), { name: 'c.json' });

    const report = reader.buildStoryTrailSkillGroups([...rA.sessions, ...rB.sessions, ...rC.sessions]);
    expect(report).not.toBeNull();
    expect(report.totalSessions).toBe(3);
    expect(report.totalLearners).toBe(3);
    expect(report.groups.map((g) => g.id)).toEqual(['foundations', 'practice', 'stretch']);

    const [found, prac, str] = report.groups;
    // Foundations bucket
    expect(found.learnerCount).toBe(1);
    expect(found.items).toEqual(['thin', 'ship']);
    expect(found.draft.kind).toBe('story_trail');
    expect(found.draft.subject).toBe('phonics');
    expect(found.draft.classicMechanics).toBe(true);
    expect(found.draft.defaultUdl).toEqual({ readAloud: true, slowAudio: true, audioRate: 0.8 });
    expect(JSON.stringify(found.draft)).not.toContain('PrivateCodeA');

    // Practice bucket
    expect(prac.learnerCount).toBe(1);
    expect(prac.items[0]).toBe('chop');
    expect(prac.draft.classicMechanics).toBe(false);
    expect(prac.draft.defaultUdl).toEqual({ readAloud: true, slowAudio: false, audioRate: 1 });
    expect(JSON.stringify(prac.draft)).not.toContain('PrivateCodeB');

    // Stretch bucket
    expect(str.learnerCount).toBe(1);
    expect(str.draft.stop1).toBe('bridge');
    expect(str.draft.stop3).toBe('lighthouse');
    expect(str.draft.classicMechanics).toBe(false);
    expect(JSON.stringify(str.draft)).not.toContain('PrivateCodeC');

    // Empty / non-Story-Trail input returns null
    expect(reader.buildStoryTrailSkillGroups([])).toBeNull();
  });

  it('caps foundations items at 12 and labels math trails cleanly', async () => {
    const manyItems = Array.from({ length: 15 }, (_, idx) => ({
      n: idx + 1,
      itemId: 'mf-' + idx,
      activity: 'math_rehearsal',
      word: `${idx + 1} + 2`,
      target: String(idx + 3),
      responses: ['99'],
      attempts: 2,
      firstTry: false,
      correct: false,
      done: true,
      ms: 3500,
      supports: {},
      scored: true,
    }));
    const res = await reader.read(storyTrailJson({
      packet: { id: 'story-trail-math-602', version: 'seed-602', engine: 'alloflow-packet/1', form: '', mode: 'practice' },
      lessonId: 'story-trail-math-602',
      lessonTitle: 'Add Within 20',
      learner: 'PineBadger',
      sessionId: 'st-math-cap',
      items: manyItems,
    }), { name: 'math.json' });

    const report = reader.buildStoryTrailSkillGroups(res.sessions);
    expect(report.groups).toHaveLength(1);
    expect(report.groups[0].id).toBe('foundations');
    expect(report.groups[0].label).toContain('Fact Reteach');
    expect(report.groups[0].items).toHaveLength(12);
    expect(report.groups[0].draft.subject).toBe('math');
  });

  it('renders Small-Group Story Trail Grouping card in Results Reader when >=2 sessions are loaded and launches each group via redirectDraft', async () => {
    const { doc, window } = mountResultsPage();
    const redirectSpy = vi.fn(() => Promise.resolve({ ok: true }));
    window.AlloPacketHandoff.redirectDraft = redirectSpy;

    const p1 = storyTrailJson({
      learner: 'CedarOwl',
      sessionId: 'st-ui-sg-1',
      items: [
        { n: 1, itemId: 's1', activity: 'blending', word: 'shell', target: 'shell', responses: ['sell'], attempts: 2, firstTry: false, correct: false, done: true, ms: 4600, supports: {}, scored: true },
        { n: 2, itemId: 's2', activity: 'orthography', word: 'chin', target: 'chin', responses: ['chin'], attempts: 1, firstTry: true, correct: true, done: true, ms: 2200, supports: {}, scored: true },
      ],
    });
    const p2 = storyTrailJson({
      learner: 'MapleFox',
      sessionId: 'st-ui-sg-2',
      items: [
        { n: 1, itemId: 's3', activity: 'blending', word: 'shell', target: 'shell', responses: ['shell'], attempts: 1, firstTry: true, correct: true, done: true, ms: 1900, supports: { hint: 1 }, scored: true },
        { n: 2, itemId: 's4', activity: 'blending', word: 'chin', target: 'chin', responses: ['chin'], attempts: 1, firstTry: true, correct: true, done: true, ms: 1700, supports: {}, scored: true },
        { n: 3, itemId: 's5', activity: 'orthography', word: 'thin', target: 'thin', responses: ['thin'], attempts: 1, firstTry: true, correct: true, done: true, ms: 1800, supports: {}, scored: true },
        { n: 4, itemId: 's6', activity: 'orthography', word: 'shop', target: 'shop', responses: ['shop'], attempts: 1, firstTry: true, correct: true, done: true, ms: 1700, supports: {}, scored: true },
      ],
    });
    const p3 = storyTrailJson({
      learner: 'BirchWren',
      sessionId: 'st-ui-sg-3',
      items: [
        { n: 1, itemId: 's7', activity: 'blending', word: 'shell', target: 'shell', responses: ['shell'], attempts: 1, firstTry: true, correct: true, done: true, ms: 1600, supports: {}, scored: true },
        { n: 2, itemId: 's8', activity: 'orthography', word: 'chin', target: 'chin', responses: ['chin'], attempts: 1, firstTry: true, correct: true, done: true, ms: 1500, supports: {}, scored: true },
      ],
    });

    const enc = new TextEncoder();
    const fileInput = doc.getElementById('files');
    const mockFiles = [
      { name: 'cedar.json', size: p1.length, _bytes: enc.encode(p1) },
      { name: 'maple.json', size: p2.length, _bytes: enc.encode(p2) },
      { name: 'birch.json', size: p3.length, _bytes: enc.encode(p3) },
    ];
    Object.defineProperty(fileInput, 'files', { value: mockFiles, configurable: true });
    fileInput.dispatchEvent(new window.Event('change'));
    await new Promise((r) => setTimeout(r, 120));
    const showBtn = doc.getElementById('show-results');
    if (showBtn && !showBtn.hidden) showBtn.click();
    await new Promise((r) => setTimeout(r, 40));

    const host = doc.querySelector('[data-st-skill-groups="1"]');
    expect(host).not.toBeNull();
    expect(host.hidden).toBe(false);
    expect(host.textContent).toContain('Small-Group Story Trail Grouping');

    const launchFound = doc.querySelector('[data-st-group-launch="foundations"]');
    const launchPrac = doc.querySelector('[data-st-group-launch="practice"]');
    const launchStretch = doc.querySelector('[data-st-group-launch="stretch"]');
    expect(launchFound).not.toBeNull();
    expect(launchPrac).not.toBeNull();
    expect(launchStretch).not.toBeNull();

    launchFound.click();
    launchPrac.click();
    launchStretch.click();
    await new Promise((r) => setTimeout(r, 20));

    expect(redirectSpy).toHaveBeenCalledTimes(3);
    expect(redirectSpy.mock.calls[0][0].groupId).toBe('foundations');
    expect(redirectSpy.mock.calls[0][0].defaultUdl.audioRate).toBe(0.8);
    expect(redirectSpy.mock.calls[0][1]).toBe('packets-story-trail.html');
    expect(redirectSpy.mock.calls[0][2]).toBe(true);

    expect(redirectSpy.mock.calls[1][0].groupId).toBe('practice');
    expect(redirectSpy.mock.calls[2][0].groupId).toBe('stretch');
    expect(redirectSpy.mock.calls[2][0].stop1).toBe('bridge');
    expect(redirectSpy.mock.calls[2][0].stop3).toBe('lighthouse');
    expect(redirectSpy.mock.calls[2][0].classicMechanics).toBe(false);
  });

  it('stays hidden in Results Reader when fewer than 2 Story Trail sessions are loaded', async () => {
    const { doc, window } = mountResultsPage();
    const p1 = storyTrailJson({
      learner: 'SoloOtter',
      sessionId: 'st-ui-sg-solo',
      items: [
        { n: 1, itemId: 's1', activity: 'blending', word: 'shell', target: 'shell', responses: ['sell'], attempts: 2, firstTry: false, correct: false, done: true, ms: 4600, supports: {}, scored: true },
      ],
    });
    const enc = new TextEncoder();
    const fileInput = doc.getElementById('files');
    Object.defineProperty(fileInput, 'files', {
      value: [{ name: 'solo.json', size: p1.length, _bytes: enc.encode(p1) }],
      configurable: true,
    });
    fileInput.dispatchEvent(new window.Event('change'));
    await new Promise((r) => setTimeout(r, 100));
    const showBtn = doc.getElementById('show-results');
    if (showBtn && !showBtn.hidden) showBtn.click();
    await new Promise((r) => setTimeout(r, 40));

    const host = doc.querySelector('[data-st-skill-groups="1"]');
    expect(!host || host.hidden).toBe(true);
  });
});
