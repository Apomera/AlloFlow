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

const ReadAlongBuilder = require(path.join(ROOT, 'packet_read_along_builder.js'));
const ResultsReader = require(path.join(ROOT, 'packets_results_reader.js'));
const CompBank = require(path.join(ROOT, 'packets_comp_passages.js'));
const CompBuilder = require(path.join(ROOT, 'packet_comprehension_builder.js'));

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

describe('AlloFlow Packets — Deep Literacy Enhancements Waves 61–65', () => {
  it('Wave 61: Read-Along Fluency Path includes Student "Words I Want to Practice" tricky-word tracker chips', async () => {
    const loader = loadTakeHomeLoader();
    const made = ReadAlongBuilder.lessonFromReadAlong({
      loader,
      title: 'Solar Wind Story',
      text: 'Bright clouds drifted over the quiet valley. The children watched every shadow stretch across the meadow.',
      clips: {},
      lang: 'en',
      fluencyPath: true,
      phraseCues: true,
      deviceVoice: true,
    });
    const built = ReadAlongBuilder.buildReadAlongPacket({ made, loader });
    const { doc, until } = await mountPacketDom(built.html);
    const inp = await until(() => doc.querySelector('[data-ra-tricky-input]'));
    expect(inp).toBeTruthy();
    inp.value = 'meadow';
    doc.querySelector('[data-ra-tricky-add]').click();
    const chip = doc.querySelector('[data-ra-tricky-chip="meadow"]');
    expect(chip).toBeTruthy();
    expect(chip.textContent).toContain('meadow');
  });

  it('Wave 62: Results Reader parses Read-Along tricky_words notes & Results UI surfaces direct Dictation/Chaining links', async () => {
    const receipt = {
      kind: 'alloflow-take-home-result',
      schemaVersion: 3,
      sessionId: 'sess-ra-tricky-1',
      packetId: 'ra-demo-1',
      packetVersion: 'r1',
      title: 'River Habitats Read-Along',
      mode: 'practice',
      learner: 'BlueJay',
      startedLocal: '2026-12-26T10:00:00',
      finishedLocal: '2026-12-26T10:04:00',
      durationSeconds: 240,
      items: [
        {
          n: 1,
          id: 'p1',
          activity: 'read_along',
          activityTitle: 'Read along',
          scored: false,
          word: 'Bright clouds drifted',
          responses: [
            'read',
            'fluency_reads: coldSec=42 warmSec=29',
            'prosody_check: expr,phrase,smooth,pace',
            'tricky_words: meadow, shadow, valley',
          ],
          timeMs: 32000,
        },
      ],
    };
    const parsed = await ResultsReader.read(JSON.stringify(receipt), { name: 'river-results.json' });
    expect(parsed.ok).toBe(true);
    expect(parsed.sessions[0].readAlong.trickyWords).toEqual(['meadow', 'shadow', 'valley']);
    expect(parsed.sessions[0].readAlong.fluencyReads).toEqual({ coldSec: 42, warmSec: 29 });

    const resJs = read('packets-results.js');
    expect(resJs).toContain('Flagged tricky words:');
    expect(resJs).toContain('packets-spelling-teach.html#words=');
    expect(resJs).toContain('packets-chain-teach.html#words=');
  });

  it('Wave 63: Phonics & Sounds Maker exposes 1-click Offline Elkonin Sound-Box Dictation button inside #sor-tools-fold', () => {
    expect(read('packets-make.html')).toContain('id="btn-sor-dictation"');
    const mkJs = read('packets-make.js');
    expect(mkJs).toContain("if ($('btn-sor-dictation'))");
    expect(mkJs).toContain('buildSoundBoxDictationPacket');
  });

  it('Wave 64: Guided Comprehension Reflection supports + Quote my [EV] highlight & Ear Test read-back in Practice mode', async () => {
    const loader = loadTakeHomeLoader();
    const fullLesson = CompBuilder.buildLesson({
      bank: CompBank,
      mode: 'practice',
      includeModel: false,
      includeOrganizer: false,
      includeReflect: true,
      customPassage: {
        title: 'Desert Owls',
        text: 'Burrowing owls live in underground tunnels dug by prairie dogs. These tunnels keep the owls cool during hot desert afternoons.',
        itemsText: 'MC | Main Idea | Where do burrowing owls live? | Underground tunnels | Ocean coral | Tall glaciers | Hollow clouds | 1 | Check paragraph 1.',
        reflectPrompt: 'Explain how burrowing owls stay safe in the desert.',
      },
    });
    fullLesson.blocks = fullLesson.blocks.filter((b) => b.activity === 'comp_reflect');
    const built = CompBuilder.buildHtml({
      bank: CompBank,
      loader,
      lesson: fullLesson,
      mode: 'practice',
      readAloud: true,
    });
    const { dom, doc, until } = await mountPacketDom(built.html);
    const quoteBtn = await until(() => doc.querySelector('[data-cp-insert-ev]'));
    expect(quoteBtn).toBeTruthy();
    const earBtn = doc.querySelector('[data-cp-reflect-ear]');
    expect(earBtn).toBeTruthy();

    const ta = doc.querySelector('textarea');
    expect(quoteBtn.textContent).toBe('Choose a sentence to quote');
    quoteBtn.click();
    expect(ta.value).toBe('');
    expect(doc.activeElement).toBe(doc.querySelector('[data-cp-cite-sent="0:0"]'));
    expect(doc.querySelector('[data-cer-pill="evidence"]').classList.contains('is-met')).toBe(false);
    doc.querySelector('[data-cp-cite-sent="0:1"]').click();
    expect(ta.value).toBe('In Paragraph 1, the text states, "These tunnels keep the owls cool during hot desert afternoons."');
    expect(doc.activeElement).toBe(ta);
    const draft = 'a'.repeat(1397);
    ta.value = draft;
    ta.dispatchEvent(new dom.window.Event('input', { bubbles: true }));
    doc.querySelector('[data-cp-cite-sent="0:0"]').click();
    expect(ta.value).toBe(draft);
    expect(doc.body.textContent).toContain('Your draft is unchanged.');
    dom.window.close();
  });

  it('Wave 65: Present & Print adds Greek & Latin Roots starter deck & Frayer vocabulary study cards sheet type', () => {
    const peHtml = read('packets-present-export.html');
    const peJs = read('packets-present-export.js');
    expect(peHtml).toContain('value="starter:multisyllabic-roots"');
    expect(peHtml).toContain('value="frayer-cards"');
    expect(peJs).toContain("'multisyllabic-roots':");
    expect(peJs).toContain("key === 'frayer-cards'");
    expect(peJs).toContain('buildFrayerVocabCardsHtml');
  });
});
