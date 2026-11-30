// 2026-11-29: "Hear the directions" on Math Fluency and Maze checks, made ahead with the same computer voice
// (bundle patch 0011). These tests came in tests/packets_pre_pilot_fixes_2026_11_29.test.js in the bundle; they live
// here in the merge so that file stays with the adaptive-check fixes. Stand-in recordings are used, so these pass
// before the three new lines are recorded on Aaron's machine.
import { afterEach, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { JSDOM, VirtualConsole } from 'jsdom';

const require = createRequire(import.meta.url);
const read = (f) => readFileSync(f, 'utf8');
const flush = async (n = 10) => { for (let i = 0; i < n; i++) await new Promise((r) => setTimeout(r, 0)); };
const open = [];
afterEach(() => { while (open.length) { try { open.pop().window.close(); } catch (_) { /* closed */ } } });
function quietConsole() {
  const vc = new VirtualConsole();
  vc.on('jsdomError', () => {});
  return vc;
}

describe('Directions you can hear on Math Fluency and Maze checks, made ahead with the same computer voice', () => {
  const { spawnSync } = require('node:child_process');
  const PC = require('../packet_check_builder.js');
  const maze = require('../packet_maze_builder.js');
  const D = require('../packets_check_directions.js');
  const verifyCore = require('../packets_verify_core.js');
  const parts = {};
  parts.window = parts;
  new Function('window', read('word_sounds_take_home_loader.js')).call(parts, parts);
  const TH = parts.AlloWordSoundsTakeHome;
  const bank = {};
  bank.window = bank;
  new Function('window', read('psychometric_math_probes.js')).call(bank, bank);
  const lessonOf = (html) => JSON.parse(/var lesson=(.*);\nvar labels=/.exec(html)[1]);
  const NEW = { mc: 'Type the answer to each one.', maze: maze.MAZE_LABELS.maze_reading_directions, three: 'You have 3 minutes. Do as many as you can.' };
  const OLD = { two: 'You have 2 minutes. Do as many as you can.', tries: 'You get one try for each one. You cannot go back.' };
  // Stand-in recordings, so these tests do not wait for the real ones (recorded on a machine with the voice).
  const fake = (n) => 'data:audio/mpeg;base64,' + Buffer.alloc(240 + n, n).toString('base64');
  const full = { ...D, clips: { ...D.clips, [NEW.mc]: fake(1), [NEW.maze]: fake(2), [NEW.three]: fake(3) } };
  const pond = maze.passageById('g2_3_pond_helpers');
  const mazeCheck = (extra = {}) => maze.buildMazePacket({ title: pond.title, passage: pond.passage, mode: 'probe', timeLimitS: 180, loader: TH, ...extra });

  it('the recording tool lists the three new lines, and keeps the recordings it already has', () => {
    const out = spawnSync(process.execPath, ['dev-tools/build_packets_check_directions.cjs', '--lines'], { encoding: 'utf8' });
    const lines = out.stdout.trim().split(/\r?\n/);
    for (const line of Object.values(NEW)) expect(lines).toContain(line);
    for (const line of Object.keys(D.clips)) expect(lines).toContain(line);
    const tool = read('dev-tools/build_packets_check_directions.cjs');
    expect(tool).toContain("process.argv.includes('--all')");
    expect(tool).toContain('kept[t] || made[t]');
    for (const line of Object.values(NEW)) expect(tool).not.toContain(line);
  });

  it('a Math Fluency check gets its three lines once they are recorded, and none before', () => {
    const lesson = PC.lessonFromMathForm({ bank, measure: 'math_computation', grade: '2', form: 'A' });
    const made = PC.buildCheckPacket({ lesson, loader: TH, directions: full });
    expect(made.spoken).toEqual([NEW.mc, OLD.two, OLD.tries]);
    const l = lessonOf(made.html);
    expect(l.directions.map((id) => l.audio[id])).toEqual([full.clips[NEW.mc], full.clips[OLD.two], full.clips[OLD.tries]]);
    // Missing its own first line: none at all, never half a screen.
    const without = { ...full, clips: { ...full.clips } };
    delete without.clips[NEW.mc];
    expect(PC.buildCheckPacket({ lesson, loader: TH, directions: without }).spoken).toBe(null);
  });

  it('a Maze check gets the Maze line, its time and the one-try line, and stays a closed file', () => {
    const made = mazeCheck({ directions: full });
    expect(made.spoken).toEqual([NEW.maze, NEW.three, OLD.tries]);
    const l = lessonOf(made.html);
    expect(l.directions).toEqual(['directions-1', 'directions-2', 'directions-3']);
    expect(l.directions.map((id) => l.audio[id])).toEqual([fake(2), fake(3), full.clips[OLD.tries]]);
    expect(made.html).toContain('No person has listened to each one.');
    const report = verifyCore.verifyPacket(made.html);
    expect(report.result).toBe('closed');
    expect(report.counts.notExpected).toBe(0);
    // The same file without the recordings is the file of before, and the items do not change.
    const plain = mazeCheck();
    expect(mazeCheck({ directions: null }).html).toBe(plain.html);
    expect(plain.spoken).toBe(null);
    expect(lessonOf(plain.html).blocks).toEqual(l.blocks);
    expect(made.revision).toBe(plain.revision);
  });

  it('a Maze check gets none when a line has no recording of its words; practice files never get them', () => {
    // Recordings without the Maze line (as today, before it is recorded): no button, the check as before.
    const noMaze = { ...full, clips: { ...full.clips } };
    delete noMaze.clips[NEW.maze];
    expect(mazeCheck({ directions: noMaze }).spoken).toBe(null);
    // A translated line.
    expect(mazeCheck({ directions: full, labels: { maze_reading_directions: 'Lee el texto.' } }).spoken).toBe(null);
    // A practice file (dynamic assessment and practice keep their own supports).
    expect(maze.buildMazePacket({ title: pond.title, passage: pond.passage, mode: 'practice', loader: TH, directions: full }).spoken).toBe(null);
    // A custom time with no recording of its own: the time line is left out, never said wrong.
    expect(mazeCheck({ timeLimitS: 240, directions: full }).spoken).toEqual([NEW.maze, OLD.tries]);
    expect(mazeCheck({ timeLimitS: null, untimed: true, directions: full }).spoken).toEqual([NEW.maze, 'There is no clock. Take your time.', OLD.tries]);
  });

  it('the Maze page loads the recordings and hands them over only for a check', () => {
    const html = read('packets-maze.html');
    expect(html.indexOf('packets_check_directions.js')).toBeGreaterThan(html.indexOf('packet_maze_builder.js'));
    expect(html.indexOf('packets_check_directions.js')).toBeLessThan(html.indexOf('packets-maze.js'));
    expect(read('packets-maze.js')).toContain("directions: state.mode === 'probe' ? (window.AlloPacketCheckDirections || null) : null");
  });

  it('on the Maze Get ready screen, Hear the directions plays the three lines and the clock waits', async () => {
    const sound = [];
    const dom = new JSDOM(mazeCheck({ directions: full, includeWarmup: false }).html, { runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://packet.test/maze.html', virtualConsole: quietConsole(), beforeParse(w) {
      w.Audio = class {
        play() { sound.push(this.src); Promise.resolve().then(() => { if (this.onended) this.onended(); }); return Promise.resolve(); }
        pause() {}
      };
    } });
    open.push(dom);
    const d = dom.window.document;
    const seen = (node) => !!node && !node.hidden && !node.closest('[hidden]');
    if (d.getElementById('learner-name')) d.getElementById('learner-name').value = 'BlueHeron7';
    for (let i = 0; i < 10 && !seen(d.querySelector('[data-check-begin]')); i++) {
      const next = [...d.querySelectorAll('#app button.primary')].filter(seen)[0];
      if (next) next.click();
    }
    expect(seen(d.querySelector('[data-check-begin]'))).toBe(true);
    const hear = d.querySelector('[data-check-hear]');
    expect(seen(hear)).toBe(true);
    hear.click();
    await flush(20);
    expect(sound).toEqual([fake(2), fake(3), full.clips[OLD.tries]]);
  });
});
