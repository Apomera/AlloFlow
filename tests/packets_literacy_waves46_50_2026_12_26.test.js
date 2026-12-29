import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { JSDOM } from 'jsdom';

const ROOT = path.resolve(__dirname, '..');
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
const { webcrypto } = require('node:crypto');

const HeartWords = require(path.join(ROOT, 'packets_heart_words_en.js'));
const DecodableStudio = require(path.join(ROOT, 'packets_decodable_studio.js'));
const CompBank = require(path.join(ROOT, 'packets_comp_passages.js'));
const CompBuilder = require(path.join(ROOT, 'packet_comprehension_builder.js'));
const MorphBank = require(path.join(ROOT, 'packets_morphology_bank.js'));
const MorphBuilder = require(path.join(ROOT, 'packet_morphology_builder.js'));
const CognateBridge = require(path.join(ROOT, 'packets_cognate_bridge.js'));
const FamilyNote = require(path.join(ROOT, 'packets_family_note.js'));
const DeskCards = require(path.join(ROOT, 'packets_literacy_desk_cards.js'));

function loadLoader() {
  const src = read('word_sounds_take_home_loader.js');
  const g = { crypto: webcrypto };
  g.window = g;
  new Function('window', src).call(g, g);
  return g.AlloWordSoundsTakeHome;
}
const Loader = loadLoader();

describe('Literacy Enhancements Waves 46-50 (2026-12-26)', () => {
  it('Wave 46: Vocab Maker #download-deep-week-zip lazy-loads Cognate Bridge and Family Note into Deep 4-Day Cycle', () => {
    const vJs = read('packets-vocab.js');
    expect(vJs).toContain("loadOpt('packets_cognate_bridge.js')");
    expect(vJs).toContain("loadOpt('packets_family_note.js')");
    expect(vJs).toContain('cognateBridge: window.AlloPacketCognateBridge || null');
    expect(vJs).toContain('familyNote: window.AlloPacketFamilyNote || null');
  });

  it('Wave 47: Curated Word Chains expand to 10 complete K-3 phonics stages with exact 1-sound swaps and alias resolution', () => {
    const keys = Object.keys(HeartWords.CURATED_CHAINS);
    expect(keys.length).toBe(10);
    for (const k of keys) {
      const built = HeartWords.buildWordChainItems(k);
      expect(built.items.length, `chain ${k}`).toBeGreaterThanOrEqual(4);
    }
    // Verify make.html option aliases resolve to their true chains (not cvc_short_a fallback)
    expect(HeartWords.buildWordChainItems('digraph_sh_ch').title).toContain('Digraph');
    expect(HeartWords.buildWordChainItems('blend_st_tr').title).toContain('Blends');
    expect(HeartWords.buildWordChainItems('vce_long_a').title).toContain('Silent-e');
    expect(HeartWords.buildWordChainItems('r_controlled_ar_or').title).toContain('R-Controlled');
    expect(HeartWords.buildWordChainItems('diphthong_oi_ou').title).toContain('Diphthongs');
    expect(DecodableStudio.CHAIN_TO_STEP.r_controlled_ar_or).toBe(8);
    expect(DecodableStudio.CHAIN_TO_STEP.diphthong_oi_ou).toBe(9);
    const makeHtml = read('packets-make.html');
    expect(makeHtml).toContain('value="r_controlled_ar_or"');
    expect(makeHtml).toContain('value="diphthong_oi_ou"');
  });

  it('Wave 48: Guided Comprehension supports UDL 1-Paragraph Chunked Reading mode with Prev/Next navigation', async () => {
    const built = CompBuilder.buildHtml({
      bank: CompBank,
      loader: Loader,
      mode: 'practice',
      includeModel: false,
      includeOrganizer: false,
      includeReflect: false,
      customPassage: {
        title: 'Two-Paragraph Weather Passage',
        text: 'Warm air rises over sunlit land and forms tall clouds.\n\nWhen those clouds cool high in the sky, raindrops fall back to Earth.',
        itemsText: 'MC | Main Idea | What happens after warm air rises? | Clouds form and cool to make rain | Oceans freeze solid | Trees lose roots | Mountains vanish | 1 | Check both paragraphs.',
      },
    });
    const dom = new JSDOM(built.html, { runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://packets.local/chunk.html' });
    const doc = dom.window.document;
    const wait = (ms) => new Promise((r) => setTimeout(r, ms));
    const until = async (fn, what) => { for (let i = 0; i < 200; i++) { if (fn()) return; await wait(10); } throw new Error('Timed out: ' + what); };
    try {
      const nameInp = doc.getElementById('learner-name');
      if (nameInp) nameInp.value = 'Maya';
      doc.querySelector('#app button.primary').click();
      await until(() => doc.querySelector('[data-cp-chunk-btn]'), 'chunk toggle');
      const chunkBtn = doc.querySelector('[data-cp-chunk-btn]');
      const nav = doc.querySelector('[data-cp-chunk-nav]');
      const p0 = doc.querySelector('[data-cp-para="0"]');
      const p1 = doc.querySelector('[data-cp-para="1"]');
      expect(nav.hidden).toBe(true);
      chunkBtn.click();
      expect(chunkBtn.getAttribute('aria-pressed')).toBe('true');
      expect(nav.hidden).toBe(false);
      expect(p0.hidden).toBe(false);
      expect(p1.hidden).toBe(true);
      doc.querySelector('[data-cp-chunk-next]').click();
      expect(p0.hidden).toBe(true);
      expect(p1.hidden).toBe(false);
      expect(doc.querySelector('[data-cp-chunk-label]').textContent).toBe('Paragraph 2 of 2');
    } finally {
      dom.window.close();
    }
  });

  it('Wave 49: Morphology Builder falls back to 100-word Cognate Bridge for custom/unmatched academic words', () => {
    const built = MorphBuilder.buildHtml({
      bank: MorphBank,
      loader: Loader,
      mode: 'practice',
      customText: 'bio + log + y | the scientific study of living things | We study cell biology in science class.\ne + ros + ion | wearing away of rock or soil | River water caused canyon erosion.',
      cognateBridge: CognateBridge,
      title: 'Custom Science Morphology',
    });
    const items = built.lesson.blocks.flatMap((b) => b.items || []);
    const bioItem = items.find((it) => String(it.word || '').toLowerCase() === 'biology');
    expect(bioItem).toBeTruthy();
    expect(bioItem.cognateBridge).toBeTruthy();
    expect(bioItem.cognateBridge.es).toContain('biolog');
  });

  it('Wave 50: Multilingual Family 2-Minute Literacy Quick-Guide enforces strict script-src none CSP and wires into Starter Packs', () => {
    const guideEs = DeskCards.buildFamilyLiteracyHandbookHtml({
      homeLang: 'es',
      familyNote: FamilyNote,
    });
    expect(guideEs.routineCount).toBe(7);
    expect(guideEs.html).toContain("script-src 'none'");
    expect(guideEs.html).toContain("connect-src 'none'");
    expect(guideEs.html).not.toContain('<script');
    expect(guideEs.html).toContain('Español + English');
    expect(guideEs.html).toContain('idea principal');
    expect((guideEs.html.match(/class="fg-card"/g) || []).length).toBe(7);

    expect(read('packets-packs.html')).toContain('id="btn-packs-family-guide"');
    expect(read('packets-packs.js')).toContain('buildFamilyLiteracyHandbookHtml');
  });
});
