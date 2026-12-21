import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const engine = require('../packets_story_trail.js');

const ROOT = process.cwd();
const SRC_PATH = path.join(ROOT, 'desktop', 'web-app', 'src', 'story_trail_cottage.jsx');

describe('Story Trail React bridge (WordwrightCottagePanel)', () => {
  it('stays offline, zero-AI, and free of unsafe DOM or network calls', () => {
    const src = fs.readFileSync(SRC_PATH, 'utf8');
    expect(src).toContain('./packets_story_trail.js');
    expect(src).toContain('./packets_di_example_builder.js');
    expect(src).toContain('./packets-story-trail.css');
    expect(src).toContain('export function WordwrightCottagePanel');
    expect(src).toContain('export function convertHavenRewardToSouvenir');
    expect(src).toContain('export function ensureStoryTrailAssets');
    expect(src).toContain('exportBackupJson');
    expect(src).toContain('Save Cottage Backup (.json)');
    expect(src).toContain('getWorksheetHtml');
    expect(src).toContain('Print Trail Map &amp; Cards (.html)');
    expect(src).toContain('buildTeacherPrepHtml');
    expect(src).toContain('Print Teacher Prep (.html)');
    expect(src).toContain('buildStandaloneStoryTrailHtml');
    expect(src).toContain('Download 1-file Student Story Trail (.html)');
    expect(src).toContain('importBackupJson');
    expect(src).toContain('__proto__');
    expect(src).toContain('homeLang:');
    expect(src).toContain('soundBook:');
    expect(src).toContain('lessonRecordings');
    expect(src).toContain('saved memor');
    expect(src).toContain('dimmed light');
    expect(src).toContain('serializeRunVocabLines(curRun)');
    expect(src).not.toContain('curRun.vocabEntries');

    const codeOnly = src.replace(/^\s*\/\/.*$/gm, '');
    expect(codeOnly).not.toMatch(/\binnerHTML\b|\bouterHTML\b|\beval\s*\(|\bfetch\s*\(|window\.(?:prompt|confirm|alert)\s*\(/);
  });

  it('deterministically converts private havenRewards into deduplicated cottage souvenirs', () => {
    // Load the helper body cleanly via dynamic Function check with minimal stubs (zero JSX transform needed)
    const src = fs.readFileSync(SRC_PATH, 'utf8');
    const start = src.indexOf('export function convertHavenRewardToSouvenir(');
    const end = src.indexOf('\nexport function serializeRunVocabLines(');
    const fnSrc = src.slice(start, end).replace('export function ', 'function ');
    const convert = new Function(`${fnSrc}\nreturn convertHavenRewardToSouvenir;`)();

    const empty = { unlockedIds: [] };
    const reward = { id: 'rw-101', reasonId: 'kind-peer', label: 'Helped a classmate read' };
    const a = convert(reward, empty, engine, []);
    const b = convert(reward, empty, engine, []);
    expect(a.ok).toBe(true);
    expect(a.item.id).toBe(b.item.id);
    expect(a.nextSeenIds).toEqual(['rw-101']);

    // Deduplicated once seen
    expect(convert(reward, empty, engine, a.nextSeenIds)).toEqual({ ok: false, reason: 'already_seen' });

    // Invalid inputs rejected safely
    expect(convert(null, empty, engine, []).ok).toBe(false);
    expect(convert({ reasonId: 'x' }, empty, engine, []).reason).toBe('missing_id');
    expect(convert(reward, empty, null, []).reason).toBe('engine_missing');
  });

  it('M66: reconstructs custom vocab definitions and sentence blanks from live Story Trail runs for standalone export', () => {
    const src = fs.readFileSync(SRC_PATH, 'utf8');
    const start = src.indexOf('export function serializeRunVocabLines(');
    const end = src.indexOf('\nexport function buildRunDiagSummary(');
    const fnSrc = src.slice(start, end).replace('export function ', 'function ');
    const serialize = new Function('PROTO_BLOCK', `${fnSrc}\nreturn serializeRunVocabLines;`)(
      { __proto__: 1, constructor: 1, prototype: 1 }
    );

    const run = engine.createStoryRun({
      subject: 'vocab',
      words: 'glacier | slow-moving mass of ice | The ___ carved a wide valley.\nmoraine | ridge of rocks left by moving ice',
      seed: 'm66-vocab',
      title: 'Ice Landforms'
    });
    const serialized = serialize(run);
    expect(serialized).toContain('glacier | slow-moving mass of ice | The ___ carved a wide valley.');
    expect(serialized).toContain('moraine | ridge of rocks left by moving ice');

    const html = engine.buildStandaloneStoryTrailHtml({ subject: 'vocab', words: serialized, seed: 'm66-vocab', title: 'Ice Landforms' });
    expect(html).toContain('slow-moving mass of ice');
    expect(html).toContain('The ___ carved a wide valley.');
    expect(html).toContain('ridge of rocks left by moving ice');

    expect(serialize(engine.createStoryRun({ subject: 'phonics', words: 'ship, chip', seed: 'm66-p' }))).toBeNull();
    expect(serialize(null)).toBeNull();
  });

  it('M68: includes scaffold diagnostic summary in React Teacher Prep HTML export', () => {
    const src = fs.readFileSync(SRC_PATH, 'utf8');
    expect(src).toContain('buildRunDiagSummary(api, curRun, window)');
    const start = src.indexOf('export function buildRunDiagSummary(');
    const end = src.indexOf('\nexport function WordwrightCottagePanel(');
    const fnSrc = src.slice(start, end).replace('export function ', 'function ');
    const buildDiag = new Function(`${fnSrc}\nreturn buildRunDiagSummary;`)();

    const mathRun = engine.createStoryRun({ subject: 'math', words: '6 + 4, 14 + 8, 35 + 18', seed: 'm68-diag' });
    const diagText = buildDiag(engine, mathRun, {});
    expect(diagText).toContain('2/3 facts have interactive ten-frames');
    expect(diagText).toContain('1 open number line');
    expect(diagText).toContain('1 larger fact uses strategy + worked example only');
    const prepHtml = engine.buildTeacherPrepHtml(mathRun, { diagText });
    expect(prepHtml).toContain('data-st-prep-diag="1"');
    expect(prepHtml).toContain('1 open number line');
    expect(buildDiag(engine, null, {})).toBe('');
  });

  it('wires AlloWordwrightCottageModal beside legacy AlloHaven in App.jsx and byte-identical AlloFlowANTI.txt', () => {
    const appPath = path.join(ROOT, 'desktop', 'web-app', 'src', 'App.jsx');
    const antiPath = path.join(ROOT, 'desktop', 'web-app', 'src', 'AlloFlowANTI.txt');
    const appBuf = fs.readFileSync(appPath);
    const antiBuf = fs.readFileSync(antiPath);
    expect(appBuf.equals(antiBuf)).toBe(true);

    const appSrc = appBuf.toString('utf8');
    expect(appSrc).toContain("const [allohavenMode, setAllohavenMode] = useState('classic');");
    expect(appSrc).toContain('isOpen={isAlloHavenOpen && allohavenMode === \'classic\'}');
    expect(appSrc).toContain('data-allohaven-switch-cottage="1"');
    expect(appSrc).toContain('<AlloWordwrightCottageModal');
    expect(appSrc).toContain('function AlloWordwrightCottageModal(');

    const start = appSrc.indexOf('function AlloWordwrightCottageModal(');
    const end = appSrc.indexOf('\nfunction App() {', start);
    expect(start).toBeGreaterThan(0);
    expect(end).toBeGreaterThan(start);
    const modalSrc = appSrc.slice(start, end);
    expect(modalSrc).toContain('./packets_story_trail.js');
    expect(modalSrc).toContain('./packets-story-trail.css');
    expect(modalSrc).toContain('__proto__');
    expect(modalSrc).toContain('stopKokoroVoice');
    expect(modalSrc).not.toMatch(/\binnerHTML\b|\bouterHTML\b|\beval\s*\(|\bfetch\s*\(|window\.(?:prompt|confirm|alert)\s*\(/);
  });
});
