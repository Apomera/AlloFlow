import { describe, it, expect, afterEach } from 'vitest';
import { JSDOM } from 'jsdom';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { presentCopies } from './helpers/build_mirrors.js';

const ROOT = path.resolve(__dirname, '..');
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');
const sha256 = (rel) => crypto.createHash('sha256').update(fs.readFileSync(path.join(ROOT, rel))).digest('hex');

const doms = [];
afterEach(() => {
  while (doms.length) {
    try { doms.pop().window.close(); } catch (_) {}
  }
});

describe('Wave 8 Enhancements — Lesson Words Beat 3 Sound-Count Check, Choice Rationale Readiness & RTI/CBM Sound-Teach Bridges', () => {
  it('1. Sound Teaching Sequences Beat 3 provides interactive "How many sounds?" orthographic mapping check in live studio and offline HTML export', async () => {
    const dom = new JSDOM('<!doctype html><html><body></body></html>', {
      url: 'https://packets.test/packets-make.html',
      runScripts: 'outside-only',
    });
    doms.push(dom);
    const w = dom.window;
    w.eval(read('packets_sound_teach_lines_en.js'));
    w.eval(read('packets_sound_teach_studio.js'));
    const studio = w.AlloSoundTeachStudio;
    const dict = require(path.join(ROOT, 'word_sounds_phonemes_en.js'));

    studio.open({
      words: ['ship', 'bus'],
      dictionary: dict,
      initialMode: 'words',
      loadTeachClips: async () => ({}),
      loadPhonemeClip: async () => '',
      loadWordClip: async () => '',
    });

    // Live studio on "ship" (4 letters, 3 sounds): 4 choices [2, 3, 4, 5]
    const choices = [...w.document.querySelectorAll('[data-sts-count-choice]')];
    expect(choices.map((b) => b.getAttribute('data-sts-count-choice'))).toEqual(['2', '3', '4', '5']);

    // Tapping 4 (letter count misconception) marks is-wrong with calm coaching
    const btn4 = w.document.querySelector('[data-sts-count-choice="4"]');
    const btn3 = w.document.querySelector('[data-sts-count-choice="3"]');
    const fb = w.document.querySelector('[data-sts-count-feedback="1"]');
    btn4.click();
    expect(btn4.classList.contains('is-wrong')).toBe(true);
    expect(fb.textContent).toContain('count the sounds, not just the letters');

    // Tapping 3 marks is-right and explicitly contrasts 3 sounds from 4 letters
    btn3.click();
    expect(btn4.classList.contains('is-wrong')).toBe(false);
    expect(btn3.classList.contains('is-right')).toBe(true);
    expect(fb.textContent).toContain('"ship" has 3 sounds');
    expect(fb.textContent).toContain('from 4 letters');

    // Advance to "bus" (3 letters, 3 sounds): tapping 3 confirms 3 sounds without "from N letters"
    w.document.getElementById('sts-next-sound').click();
    const busBtn3 = w.document.querySelector('[data-sts-count-choice="3"]');
    const busFb = w.document.querySelector('[data-sts-count-feedback="1"]');
    busBtn3.click();
    expect(busBtn3.classList.contains('is-right')).toBe(true);
    expect(busFb.textContent).toContain('"bus" has 3 sounds');
    expect(busFb.textContent).not.toContain('from 3 letters');

    // Standalone offline HTML export includes the exact same interactive Beat 3 Sound-Count check
    const offlineHtml = await studio.buildBundleTeachHtml({
      title: 'Digraph Mapping',
      words: ['ship', 'bus'],
      dictionary: dict,
    });
    const offDom = new JSDOM(offlineHtml, {
      url: 'file:///offline/10-Sound-Teaching-Sequences.html',
      runScripts: 'dangerously',
    });
    doms.push(offDom);
    const od = offDom.window.document;
    od.getElementById('off-mode-words').click();
    const offBtn4 = od.querySelector('[data-off-count-choice="4"]');
    const offBtn3 = od.querySelector('[data-off-count-choice="3"]');
    const offFb = od.querySelector('[data-off-count-feedback="1"]');
    expect(offBtn4).toBeTruthy();
    expect(offBtn3).toBeTruthy();
    offBtn4.click();
    expect(offBtn4.classList.contains('is-wrong')).toBe(true);
    offBtn3.click();
    expect(offBtn3.classList.contains('is-right')).toBe(true);
    expect(offFb.textContent).toContain('"ship" has 3 sounds');
    expect(offFb.textContent).toContain('from 4 letters');
  });

  it('2. Adventure Mode choice rationale renders clickable live readiness chips opening the choice Source Reading drawer', () => {
    const jsx = read('view_adventure_source.jsx');
    const built = read('view_adventure_module.js');
    for (const src of [jsx, built]) {
      expect(src).toContain('data-adventure-choice-readiness');
      expect(src).toContain('data-adventure-choice-ready-citation');
      expect(src).toContain('data-adventure-choice-ready-reasoning');
      expect(src).toContain('[data-adventure-choice-source-drawer]');
    }
  });

  it('3. RTI Progress Monitoring and Literacy CBM expose strict-CSP links to Sound Teaching Sequences', () => {
    const rtiDoc = new JSDOM(read('packets-rti.html')).window.document;
    const rtiLink = rtiDoc.getElementById('rti-teach-sounds-link');
    expect(rtiLink).toBeTruthy();
    expect(rtiLink.hidden).toBe(true);
    expect(rtiDoc.querySelectorAll('style')).toHaveLength(0);
    const rtiJs = read('packets-rti.js');
    expect(rtiJs).toContain("const teachLink = $('rti-teach-sounds-link')");
    expect(rtiJs).toContain("teachLink.hidden = isMathMeasure");
    expect(rtiJs).toContain("packets-make.html#activities=blending,decoding&teach=words");

    const cbmDoc = new JSDOM(read('packets-literacy-cbm.html')).window.document;
    const cbmLink = cbmDoc.getElementById('lit-cbm-teach-sounds');
    expect(cbmLink).toBeTruthy();
    expect(cbmDoc.querySelectorAll('style')).toHaveLength(0);
    const cbmJs = read('packets-literacy-cbm.js');
    expect(cbmJs).toContain("var tsLink = $('lit-cbm-teach-sounds')");
    expect(cbmJs).toContain("packets-make.html#rehearse=' + encodeURIComponent(missedWords.join(',')) + l1Part + '&teach=words'");
    expect(cbmJs).toContain("packets-make.html#activities=blending,mapping' + l1Part + '&teach=words'");
  });

  it('4. Keeps all 7 Wave-8 deliverables SHA-256 identical across root and all 3 desktop/ mirrors', () => {
    const deliverables = [
      'packets_sound_teach_studio.js',
      'packets-print-cards.css',
      'view_adventure_module.js',
      'packets-rti.html',
      'packets-rti.js',
      'packets-literacy-cbm.html',
      'packets-literacy-cbm.js',
    ];
    for (const file of deliverables) {
      const rootHash = sha256(file);
      for (const dir of presentCopies(['desktop/web-app/public', 'desktop/app-build', 'desktop/web-app/build'])) {
        expect(sha256(`${dir}/${file}`), `${dir}/${file}`).toBe(rootHash);
      }
    }
  });
});
