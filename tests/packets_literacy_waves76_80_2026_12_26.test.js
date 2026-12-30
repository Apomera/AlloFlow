import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { webcrypto } from 'node:crypto';
import { JSDOM } from 'jsdom';

const ROOT = process.cwd();
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');

function loadTakeHomeLoader() {
  const src = read('word_sounds_take_home_loader.js');
  const g = { crypto: webcrypto };
  g.window = g;
  new Function('window', src).call(g, g);
  return g.AlloWordSoundsTakeHome;
}

const MyProgress = require(path.join(ROOT, 'packets-my-progress.js'));
const MazeBuilder = require(path.join(ROOT, 'packet_maze_builder.js'));
const QuizExport = require(path.join(ROOT, 'packets_quiz_export.js'));
const DeskCards = require(path.join(ROOT, 'packets_literacy_desk_cards.js'));
const SoundWall = require(path.join(ROOT, 'packets_sound_wall_card.js'));
const HeartWords = require(path.join(ROOT, 'packets_heart_words_en.js'));
const CognateBridge = require(path.join(ROOT, 'packets_cognate_bridge.js'));
const FamilyNote = require(path.join(ROOT, 'packets_family_note.js'));
const ZipApi = require(path.join(ROOT, 'packets_zip.js'));

async function mountPacketDom(html) {
  const dom = new JSDOM(html, { runScripts: 'dangerously', url: 'https://packets.local/student.html' });
  const doc = dom.window.document;
  const until = async (fn, ms = 1500) => {
    const end = Date.now() + ms;
    while (Date.now() < end) {
      const val = fn();
      if (val) return val;
      await new Promise((r) => setTimeout(r, 15));
    }
    return fn();
  };
  const startBtn = await until(() => doc.querySelector('#app button.primary'));
  const nameIn = doc.querySelector('#learner-name');
  if (nameIn) nameIn.value = 'Alex';
  if (startBtn) startBtn.click();
  return { dom, doc, until };
}

describe('AlloFlow Packets — Deep Literacy Enhancements Waves 76–80', () => {
  it('Wave 76: My Reading Progress captures Read-Along Cold->Warm fluency growth & tricky words into summary and Showcase HTML', () => {
    const summary = MyProgress.summarizeSessions([
      {
        sessionId: 's-ra-1',
        date: '2026-12-26',
        title: 'River Ecosystems Read-Along',
        learner: 'SkyHawk',
        mode: 'practice',
        durationSeconds: 180,
        items: [
          {
            activity: 'read_along',
            word: 'Rivers carry sediment',
            responses: [
              'read',
              'fluency_reads: coldSec=48 warmSec=34',
              'prosody_check: expr,phrase,pace',
              'tricky_words: sediment, watershed, tributary',
            ],
            timeMs: 90000,
          },
        ],
      },
    ]);
    expect(summary.fluencyProgress.length).toBe(1);
    expect(summary.fluencyProgress[0].deltaSec).toBe(14);
    expect(summary.myTrickyWords).toEqual(['sediment', 'watershed', 'tributary']);

    const showcase = MyProgress.buildWrittenPortfolioHtml(summary, { learner: 'SkyHawk' });
    expect(showcase).toContain("script-src 'none'");
    expect(showcase).not.toContain('<script');
    expect(showcase).toContain('My Fluency Growth &amp; Practice Words');
    expect(showcase).toContain('Improved by 14s');
    expect(showcase).toContain('sediment, watershed, tributary');
  });

  it('Wave 77: Maze Reading Practice mode provides Hear Sentence Context button & non-color-only ✓/✗ option badges', async () => {
    const loader = loadTakeHomeLoader();
    const passage = 'Every morning, bright sunlight warmed the garden soil. Small green sprouts pushed upward through the damp dirt while honeybees hummed near the tall clover blossoms. By afternoon, the students measured each growing leaf and wrote careful notes in their science journals.';
    const built = MazeBuilder.buildMazePacket({
      loader,
      title: 'Garden Science Maze',
      passage,
      mode: 'practice',
      everyN: 7,
      includeWarmup: false,
      readAloud: { sentences: {}, words: {} },
    });
    const { doc, until } = await mountPacketDom(built.html);
    const hearBtn = await until(() => doc.querySelector('[data-mz-hear-ctx]'));
    expect(hearBtn).toBeTruthy();

    // Pick any choice and confirm non-color-only ✓ or ✗ symbol appears in .mz-key
    const opt0 = doc.querySelector('.mz-opt');
    expect(opt0).toBeTruthy();
    opt0.click();
    const keyTxt = (opt0.querySelector('.mz-key') || {}).textContent || '';
    expect(['\u2713', '\u2717']).toContain(keyTxt);
  });

  it('Wave 78: Phonics Maker & Maze Maker both expose 1-click Multilingual Family Slips', () => {
    expect(read('packets-make.html')).toContain('id="btn-sor-family-slip"');
    expect(read('packets-make.js')).toContain("loadSorScript('packets_family_note.js')");
    expect(read('packets-make.js')).toContain("literacySkill: 'word_chain'");

    expect(read('packets-maze.html')).toContain('id="btn-maze-family-slip"');
    expect(read('packets-maze.js')).toContain("s.src = 'packets_family_note.js'");
    expect(read('packets-maze.js')).toContain("literacySkill: 'comprehension_talk'");
  });

  it('Wave 79: Offline Quiz & Exit Ticket adds 3 K–5 Structured Literacy templates (Sound Boxes, Fluency/Prosody & Opinion OREO)', () => {
    const ids = (QuizExport.STARTER_TEMPLATES || []).map((t) => t.id);
    expect(ids).toEqual(expect.arrayContaining(['k2_sound_boxes', 'g25_fluency_prosody', 'g35_opinion_oreo']));
    ['k2_sound_boxes', 'g25_fluency_prosody', 'g35_opinion_oreo'].forEach((id) => {
      const tpl = QuizExport.STARTER_TEMPLATES.find((t) => t.id === id);
      expect(tpl.text.split('\n').length).toBeGreaterThanOrEqual(4);
    });
  });

  it('Wave 80: Printable 20-Day Independent & Family Reading Log wired in Starter Packs & bundled in 12-file K–12 Desk Kit ZIP', () => {
    const log = DeskCards.buildReadingLogTrackerHtml({ days: 20, font: 'atkinson' });
    expect(log.dayCount).toBe(20);
    expect(log.html).toContain("script-src 'none'");
    expect(log.html).toContain("connect-src 'none'");
    expect(log.html).not.toContain('<script');
    expect(log.html).toContain('data-day="20"');
    expect(log.html).toContain('4-Point Reading Reminder');

    const kit = DeskCards.buildCompleteLiteracyDeskKitZip({
      zipApi: ZipApi,
      soundWallCard: SoundWall,
      heartWords: HeartWords,
      cognateBridge: CognateBridge,
      familyNote: FamilyNote,
      homeLang: 'es',
      font: 'atkinson',
    });
    expect(kit.files.length).toBe(12);
    expect(kit.files).toContain('11-K12-20-Day-Reading-Log-and-Book-Talk-Tracker.html');

    expect(read('packets-packs.html')).toContain('id="btn-packs-reading-log"');
    expect(read('packets-packs.js')).toContain('buildReadingLogTrackerHtml');
  });
});
