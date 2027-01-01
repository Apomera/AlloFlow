import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { JSDOM } from 'jsdom';

const ROOT = path.resolve(__dirname, '..');
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
const { webcrypto } = require('node:crypto');

const CognateBridge = require(path.join(ROOT, 'packets_cognate_bridge.js'));
const StationBilingual = require(path.join(ROOT, 'packets_station_bilingual.js'));
const CompBank = require(path.join(ROOT, 'packets_comp_passages.js'));
const CompBuilder = require(path.join(ROOT, 'packet_comprehension_builder.js'));
const ChoiceBuilder = require(path.join(ROOT, 'packet_choice_builder.js'));
const SortWriteAdapters = require(path.join(ROOT, 'packet_sort_write_adapters.js'));
const HeartWords = require(path.join(ROOT, 'packets_heart_words_en.js'));
const VocabBuilder = require(path.join(ROOT, 'packet_vocab_builder.js'));
const VocabBank = require(path.join(ROOT, 'tests', 'fixtures', 'packets_vocab_bank_fixture.js'));
const FamilyNote = require(path.join(ROOT, 'packets_family_note.js'));
const Zip = require(path.join(ROOT, 'packets_zip.js'));

function loadLoader() {
  const src = read('word_sounds_take_home_loader.js');
  const g = { crypto: webcrypto, AlloPacketStationBilingual: StationBilingual };
  g.window = g;
  new Function('window', src).call(g, g);
  return g.AlloWordSoundsTakeHome;
}
const Loader = loadLoader();

describe('Literacy Enhancements Waves 41-45 (2026-12-26)', () => {
  it('Wave 41: Bilingual Cognate Bridge expands to 100 academic cognates, 20 false friends, and buildPassageCognateMap()', () => {
    expect(CognateBridge.COGNATES.length).toBe(100);
    expect(CognateBridge.FALSE_FRIENDS.length).toBe(20);
    const uniqueEn = new Set(CognateBridge.COGNATES.map((c) => c.en));
    expect(uniqueEn.size).toBe(100);
    const map = CognateBridge.buildPassageCognateMap('Scientists observe biology, volcano erosion, and solar energy in this region.', 'es');
    expect(map.observe.cognate).toBe('observar');
    expect(map.biology.cognate).toContain('biolog');
    expect(map.volcano.cognate).toContain('volc');
    expect(map.energy.cognate).toContain('energ');
  });

  it('Wave 42: Guided Comprehension renders interactive inline Bilingual Cognate Spotter in Practice mode while preserving plain aria-label', async () => {
    const built = CompBuilder.buildHtml({
      bank: CompBank,
      loader: Loader,
      mode: 'practice',
      includeModel: false,
      includeOrganizer: false,
      includeReflect: false,
      homeLanguages: ['es'],
      cognateBridge: CognateBridge,
      customPassage: {
        title: 'Volcanoes and Energy',
        text: 'Scientists observe energy and erosion around a volcano in this region.\n\nThey analyze every fossil and organize clear evidence for their conclusion.',
        itemsText: 'MC | Main Idea | What do scientists study here? | Energy and erosion near a volcano | Baking bread | City traffic | Winter sports | 1 | Check paragraph 1.',
      },
    });
    expect(built.lesson.blocks[0].items[0].cognateMap).toBeTruthy();
    expect(built.lesson.blocks[0].items[0].cognateLang).toBe('es');

    const dom = new JSDOM(built.html, { runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://packets.local/comp.html' });
    const doc = dom.window.document;
    const wait = (ms) => new Promise((r) => setTimeout(r, ms));
    const until = async (fn, what) => { for (let i = 0; i < 200; i++) { if (fn()) return; await wait(10); } throw new Error('Timed out: ' + what); };
    try {
      const nameInp = doc.getElementById('learner-name');
      if (nameInp) nameInp.value = 'Maya';
      doc.querySelector('#app button.primary').click();
      await until(() => doc.querySelector('[data-cp-cognate-btn]'), 'cognate toggle button');
      const cogBtn = doc.querySelector('[data-cp-cognate-btn]');
      expect(cogBtn.getAttribute('aria-pressed')).toBe('false');
      cogBtn.click();
      expect(cogBtn.getAttribute('aria-pressed')).toBe('true');
      const badges = doc.querySelectorAll('[data-cp-cog-badge]');
      expect(badges.length).toBeGreaterThanOrEqual(4);
      const firstSent = doc.querySelector('.cp-sent');
      expect(firstSent.getAttribute('aria-label')).toContain('Scientists observe energy');
    } finally {
      dom.window.close();
    }
  });

  it('Wave 43: Structured Writing Coach detects repeated sentence openers, tracks sentence length rhythm, and provides 1-click Copy clean draft', async () => {
    const tpl = ChoiceBuilder.templateById('write_35_opinion_oreo');
    const built = ChoiceBuilder.buildChoicePacket({
      activity: 'tiered_writing',
      item: tpl.item,
      title: tpl.title,
      loader: Loader,
      adapters: SortWriteAdapters,
      mode: 'practice',
    });
    const dom = new JSDOM(built.html, { runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://packets.local/write.html' });
    const doc = dom.window.document;
    const wait = (ms) => new Promise((r) => setTimeout(r, ms));
    const until = async (fn, what) => { for (let i = 0; i < 200; i++) { if (fn()) return; await wait(10); } throw new Error('Timed out: ' + what); };
    try {
      const nameInp = doc.getElementById('learner-name');
      if (nameInp) nameInp.value = 'Maya';
      doc.querySelector('#app button.primary').click();
      await until(() => doc.querySelector('[data-tw-rc="rhythm"]'), 'rhythm pill');
      const rhythmPill = doc.querySelector('[data-tw-rc="rhythm"]');
      const tipEl = doc.querySelector('[data-tw-rc-tip]');
      const copyBtn = doc.querySelector('[data-tw-copy-draft]');
      expect(rhythmPill).toBeTruthy();
      expect(tipEl).toBeTruthy();
      expect(copyBtn).toBeTruthy();

      const starterLevelBtn = doc.querySelector('[data-tw-level="independent"]');
      if (starterLevelBtn) starterLevelBtn.click();
      const editor = doc.querySelector('textarea[data-tw-editor]');
      expect(editor).toBeTruthy();
      editor.value = 'Then we planted seeds. Then we watered the garden. Then we measured the sprouts carefully every single week.';
      editor.dispatchEvent(new dom.window.Event('input', { bubbles: true }));
      expect(tipEl.hidden).toBe(false);
      expect(tipEl.textContent).toContain('"then"');
      expect(rhythmPill.textContent).toContain('Varied sentence length');
    } finally {
      dom.window.close();
    }
  });

  it('offers a selected clean draft on copy failure and ignores stale replies after editing', async () => {
    const tpl = ChoiceBuilder.templateById('write_35_opinion_oreo');
    const built = ChoiceBuilder.buildChoicePacket({
      activity: 'tiered_writing', item: tpl.item, title: tpl.title,
      loader: Loader, adapters: SortWriteAdapters, mode: 'practice',
    });
    const dom = new JSDOM(built.html, { runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://packets.local/write.html' });
    const w = dom.window;
    const find = (s) => w.document.querySelector(s);
    try {
      find('#learner-name').value = 'BlueFox';
      find('#app button.primary').click();
      find('[data-tw-level="independent"]').click();
      const copy = find('[data-tw-copy-draft]');
      const save = find('[data-tw-download-draft]');
      const editor = find('textarea[data-tw-editor]');
      const field = () => find('[data-tw-manual-copy]');
      const change = (v) => {
        editor.value = v;
        editor.dispatchEvent(new w.Event('input', { bubbles: true }));
      };
      change('');
      expect(copy.disabled && save.disabled).toBe(true);
      change('Small leaves fell.');
      const api = { writeText: () => Promise.reject(new Error('denied')) };
      Object.defineProperty(w.navigator, 'clipboard', { value: api, configurable: true });
      copy.click();
      await Promise.resolve();
      expect(copy.textContent).toBe('Copy clean draft');
      expect(field().value).toBe(editor.value);
      expect(field().readOnly).toBe(true);
      expect(field().selectionEnd - field().selectionStart).toBe(editor.value.length);
      expect(w.document.activeElement).toBe(field());

      change('Small leaves floated.');
      expect(field()).toBeNull();
      let copied;
      api.writeText = async (s) => { copied = s; };
      copy.click();
      await Promise.resolve();
      expect(copied).toBe(editor.value);
      expect(copy.textContent).toBe('Draft copied');

      let rejectCopy;
      api.writeText = () => new Promise((resolve, reject) => { rejectCopy = reject; });
      copy.click();
      change('Bright leaves floated.');
      rejectCopy(new Error('denied'));
      await Promise.resolve();
      expect(field()).toBeNull();
      expect(copy.textContent).toBe('Copy clean draft');
      Object.defineProperty(w.URL, 'createObjectURL', { value: undefined, configurable: true });
      save.click();
      expect(field().value).toBe('Bright leaves floated.');
      expect(editor.value).toBe('Bright leaves floated.');
    } finally {
      w.close();
    }
  });

  it('Wave 44: Sound-Box Dictation automatically appends Connected Sentence Transfer stage in Practice mode', () => {
    const res = HeartWords.buildSoundBoxDictationPacket({
      loader: Loader,
      entries: [
        { word: 'ship', boxes: ['sh', 'i', 'p'], sentence: 'The red ship sailed into the bay.' },
        { word: 'train', boxes: ['t', 'r', 'ai', 'n'], sentence: 'The fast train crossed the bridge.' },
      ],
    });
    expect(res.wordCount).toBe(2);
    expect(res.transferCount).toBe(2);
    expect(res.lesson.blocks.length).toBe(2);
    expect(res.lesson.blocks[0].activity).toBe('sound_box_dictation');
    expect(res.lesson.blocks[1].activity).toBe('decodable_transfer');
    expect(res.lesson.blocks[1].items[0].answer).toBe('ship');
  });

  it('Wave 45: Deep 4-Day Vocabulary Cycle ZIP auto-includes Cognate Detective and Family Vocabulary Slip when provided', async () => {
    await VocabBank.load();
    const rows = VocabBuilder.draftRows({
      words: ['analyze', 'observe', 'habitat', 'evidence'],
      bank: VocabBank,
      edits: {
        words: {
          analyze: { def: 'study something carefully part by part', example: 'Students analyze the data chart.' },
          observe: { def: 'notice and record details carefully', example: 'We observe plant growth daily.' },
          habitat: { def: 'the natural home of a living thing', example: 'Wetlands provide a frog habitat.' },
          evidence: { def: 'facts that support a claim', example: 'Cite evidence from paragraph 2.' },
        },
      },
    });
    const cycle = VocabBuilder.buildDeepVocabCycleZip({
      zipApi: Zip,
      loader: Loader,
      rows: rows,
      bank: VocabBank,
      title: 'Science Inquiry Vocabulary',
      homeLanguages: ['es'],
      cognateBridge: CognateBridge,
      familyNote: FamilyNote,
    });
    const names = cycle.files.map((f) => f.fileName);
    expect(names).toContain('Bonus_Cognate_Detective.html');
    expect(names).toContain('Family_Vocabulary_Slip.html');
  });
});
