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

const ChoiceBuilder = require(path.join(ROOT, 'packet_choice_builder.js'));
const SortWriteAdapters = require(path.join(ROOT, 'packet_sort_write_adapters.js'));
const CompBank = require(path.join(ROOT, 'packets_comp_passages.js'));
const CompBuilder = require(path.join(ROOT, 'packet_comprehension_builder.js'));
const MorphBank = require(path.join(ROOT, 'packets_morphology_bank.js'));
const MorphBuilder = require(path.join(ROOT, 'packet_morphology_builder.js'));
const CognateBridge = require(path.join(ROOT, 'packets_cognate_bridge.js'));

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

describe('AlloFlow Packets — Deep Literacy Enhancements Waves 66–70', () => {
  it('Wave 66: Structured Writing Studio renders live Academic Word Spotlight and 1-click Save draft (.txt) button', async () => {
    const loader = loadTakeHomeLoader();
    const tpl = ChoiceBuilder.templateById('write_35_opinion_oreo');
    expect(tpl).toBeTruthy();
    const built = ChoiceBuilder.buildChoicePacket({
      activity: 'tiered_writing',
      item: tpl.item,
      title: tpl.title,
      loader,
      adapters: SortWriteAdapters,
      mode: 'practice',
    });
    const { dom, doc, until } = await mountPacketDom(built.html);
    const dlBtn = await until(() => doc.querySelector('[data-tw-download-draft]'));
    expect(dlBtn).toBeTruthy();
    expect(dlBtn.textContent).toContain('.txt');

    // Switch to independent/open editor or type into active textarea to trigger Academic Word Spotlight
    const openBtn = doc.querySelector('[data-tw-level="independent"], [data-tw-level="starter"]');
    if (openBtn) openBtn.click();
    const ta = doc.querySelector('textarea');
    expect(ta).toBeTruthy();
    ta.value = 'First, clear evidence shows that solar energy helps schools. However, communities must plan carefully; therefore, every student benefits.';
    ta.dispatchEvent(new dom.window.Event('input', { bubbles: true }));

    const spot = doc.querySelector('[data-tw-acad-words]');
    expect(spot).toBeTruthy();
    expect(spot.hidden).toBe(false);
    expect(spot.textContent).toMatch(/evidence/i);
    expect(spot.textContent).toMatch(/however/i);
  });

  it('Wave 67: Guided Comprehension Reflection Partner Discussion Notes includes 1-click Save Notes (.txt) button', async () => {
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
    const ta = await until(() => doc.querySelector('textarea'));
    ta.value = 'Burrowing owls stay safe in the desert because underground tunnels protect them from heat.';
    ta.dispatchEvent(new dom.window.Event('input', { bubbles: true }));
    doc.querySelector('[data-comp-reflect-save]').click();

    const dlNotes = await until(() => doc.querySelector('[data-cp-download-notes]'));
    expect(dlNotes).toBeTruthy();
    expect(dlNotes.textContent).toContain('.txt');
  });

  it('Wave 68: Morphology Word-Study DOCX model uses 100-word Cognate Bridge fallback for custom academic words', () => {
    const docxModel = MorphBuilder.buildDocxModel({
      bank: MorphBank,
      cognateBridge: CognateBridge,
      customText: 'volcano | vol + cano | mountain that erupts lava | Scientists study an active volcano.\necosystem | eco + system | living things and their habitat | Wetlands are a rich ecosystem.\nenergy | en + ergy | power to do work | Sunlight gives plants energy.',
    });
    const sec5 = docxModel.sections.find((s) => /Cognate Bridges/i.test(s.heading));
    expect(sec5).toBeTruthy();
    const joined = sec5.items.map((it) => it.prompt).join('\n');
    expect(joined).toContain('volcán');
    expect(joined).toContain('ecosistema');
    expect(joined).toContain('energía');
  });

  it('Wave 69: Read-Along Maker adds 5 K–5 Decodable & Informational Fluency Starter Passages with bilingual glossaries', () => {
    const raJs = read('packets-read-along.js');
    expect(raJs).toContain("id: 'ra_k1_decodable_ship_shop'");
    expect(raJs).toContain("id: 'ra_g23_vowel_teams_rain'");
    expect(raJs).toContain("id: 'ra_g23_science_bees'");
    expect(raJs).toContain("id: 'ra_g45_science_volcanoes'");
    expect(raJs).toContain("id: 'ra_g45_civics_bridges'");
  });

  it('Wave 70: Research & Evidence page reflects Waves 61–69 cleanly without tripping AI wording rules', () => {
    const resHtml = read('packets-research.html');
    expect(resHtml).toContain('Words I Want to Practice');
    expect(resHtml).toContain('Greek &amp; Latin Roots');
    const reflection = read('packet_comprehension_builder.js');
    for (const label of ['+ Quote my [EV] highlight', 'Choose a sentence to quote']) {
      expect(reflection).toContain(label);
      expect(resHtml).toContain(label);
    }
    expect(resHtml).toContain('packets-manipulatives.html#activity=manip_number_line');
    expect(resHtml).toContain('academic-word revision coach');
    expect(resHtml).not.toContain('zero-AI');
  });
});
