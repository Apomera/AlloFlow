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

function loadRubricModule() {
  const dom = new JSDOM('<!doctype html><html><body></body></html>', {
    url: 'https://alloflow.test/adventure.html',
    runScripts: 'outside-only',
  });
  doms.push(dom);
  dom.window.eval(read('adventure_rubric_module.js'));
  return dom.window.AlloModules.AdventureRubric;
}

describe('Wave 5 Enhancements — Plural/Range Citations, Word-to-Sound Round-Trip & Print Sheet, CAT & Class Teach-Sounds Bridges', () => {
  it('1. adventure_rubric_module.js parses plural & range paragraph citations without clause-number false positives', () => {
    const rubric = loadRubricModule();
    expect(typeof rubric.extractParagraphCitations).toBe('function');

    // Plural lists
    expect(rubric.extractParagraphCitations('In paragraphs 1 and 2, the author explains the storm.', 4))
      .toMatchObject({ validRefs: [1, 2], outOfRangeRefs: [] });
    expect(rubric.extractParagraphCitations('Paragraphs 1, 2, and 3 show how the river changed.', 4))
      .toMatchObject({ validRefs: [1, 2, 3], outOfRangeRefs: [] });
    expect(rubric.extractParagraphCitations('See paras. 2 & 4 for the evidence.', 4))
      .toMatchObject({ validRefs: [2, 4], outOfRangeRefs: [] });

    // Ranges (hyphen, en-dash, "to", symbol)
    expect(rubric.extractParagraphCitations('According to ¶1–3, plants need sunlight.', 4))
      .toMatchObject({ validRefs: [1, 2, 3], outOfRangeRefs: [] });
    expect(rubric.extractParagraphCitations('Paragraphs 2-4 describe the migration route.', 4))
      .toMatchObject({ validRefs: [2, 3, 4], outOfRangeRefs: [] });
    expect(rubric.extractParagraphCitations('From paragraph 1 to 3 the hero learns patience.', 4))
      .toMatchObject({ validRefs: [1, 2, 3], outOfRangeRefs: [] });

    // Out-of-range inside a range is caught cleanly
    expect(rubric.extractParagraphCitations('Paragraphs 3-6 prove the claim.', 4))
      .toMatchObject({ validRefs: [3, 4], outOfRangeRefs: [5, 6] });

    // Anti-false-positive guards: clause numbers after a singular citation or absurd year ranges must NOT be captured
    expect(rubric.extractParagraphCitations('In paragraph 2, 100 people arrived at the bridge.', 5))
      .toMatchObject({ validRefs: [2], outOfRangeRefs: [] });
    expect(rubric.extractParagraphCitations('In ¶1, 50 years later the town rebuilt.', 5))
      .toMatchObject({ validRefs: [1], outOfRangeRefs: [] });
    expect(rubric.extractParagraphCitations('In paragraph 1 - 1995 the flood began.', 5))
      .toMatchObject({ validRefs: [1], outOfRangeRefs: [] });
    expect(rubric.extractParagraphCitations('Paragraph 2, 3 students noticed the tracks.', 5))
      .toMatchObject({ validRefs: [2], outOfRangeRefs: [] });
  });

  it('2. packets_sound_teach_studio.js supports Word-to-Sound round-trip drill and renders printable Elkonin Sound-Box Sheet', () => {
    const dom = new JSDOM('<!doctype html><html><body><button id="opener">Open</button></body></html>', {
      url: 'https://packets.test/packets-make.html',
      runScripts: 'outside-only',
    });
    doms.push(dom);
    const w = dom.window;
    w.eval(read('packets_sound_teach_lines_en.js'));
    w.eval(read('word_sounds_core.js'));
    w.eval(read('packets_sound_teach_studio.js'));

    w.AlloSoundTeachStudio.open({
      words: ['ship', 'bus'],
      title: 'Digraph Practice',
      core: w.AlloWordSoundsCore,
      dictionary: require(path.join(ROOT, 'word_sounds_phonemes_en.js')),
      initialMode: 'words',
      loadTeachClips: async () => ({}),
      loadPhonemeClip: async () => '',
      loadWordClip: async () => '',
    });

    // Elkonin word tiles are printable (NOT marked no-print)
    const tileStrip = w.document.querySelector('.sts-word-tiles');
    expect(tileStrip).toBeTruthy();
    expect(tileStrip.classList.contains('no-print')).toBe(false);

    // Printable full-lesson Elkonin sound-box reference grid renders all lesson words
    const printGrid = w.document.querySelector('.sts-print-word-grid');
    expect(printGrid).toBeTruthy();
    const rows = [...printGrid.querySelectorAll('.sts-print-word-row')];
    expect(rows).toHaveLength(2);
    expect(rows[0].querySelector('.sts-print-word-term').textContent).toBe('ship');
    expect([...rows[0].querySelectorAll('.sts-print-box')].map((n) => n.textContent)).toEqual(['/sh/', '/i/', '/p/']);
    expect(rows[1].querySelector('.sts-print-word-term').textContent).toBe('bus');
    expect([...rows[1].querySelectorAll('.sts-print-box')].map((n) => n.textContent)).toEqual(['/b/', '/u/', '/s/']);

    // Print CSS reveals .sts-print-word-grid in @media print and hides it on screen
    const css = read('packets-print-cards.css');
    expect(css).toContain('.sts-print-word-grid');
    expect(css).toContain('.sts-drill-sounds');

    // Return button is hidden while in Lesson words mode
    const returnBtn = w.document.getElementById('sts-return-word');
    expect(returnBtn).toBeTruthy();
    expect(returnBtn.hidden).toBe(true);

    // Click "Teach sh" inside "Drill a sound:" strip -> switches to Single sounds on /sh/
    const drillSh = w.document.querySelector('[data-sts-drill-sound="sh"]');
    expect(drillSh).toBeTruthy();
    drillSh.click();

    expect(w.document.getElementById('sts-mode-sounds').getAttribute('aria-selected')).toBe('true');
    expect(w.document.querySelector('.sts-hero-title').textContent).toContain('/sh/');
    expect(returnBtn.hidden).toBe(false);
    expect(returnBtn.textContent).toContain('Back to word "ship"');

    // Click "← Back to word \"ship\"" -> returns to Lesson words on "ship" and hides return button
    returnBtn.click();
    expect(w.document.getElementById('sts-mode-words').getAttribute('aria-selected')).toBe('true');
    expect(w.document.querySelector('[data-sts-word-tile="ship"]')).toBeTruthy();
    expect(returnBtn.hidden).toBe(true);
  });

  it('3. packets-cat.js wires missed words, &teach=words, and home language (&l1=) into Sound Teaching Sequences links', () => {
    const catJs = read('packets-cat.js');
    expect(catJs).toContain("var rawCatL1 = String(selectedHomeLang() || '').trim().toLowerCase()");
    expect(catJs).toContain("var catL1Param = /^[a-z]{2,3}(-[a-z0-9]{2,8})?$/.test(rawCatL1) ? ('&l1=' + encodeURIComponent(rawCatL1)) : ''");
    expect(catJs).toContain("var rehearsePrefix = missedRehearseWords.length ? ('rehearse=' + encodeURIComponent(missedRehearseWords.join(',')) + '&') : ''");
    expect(catJs).toContain("missedRehearseWords.length ? '&teach=words' : '&teach=1'");
    expect(catJs).toContain("';from=cat' + catL1Param");
  });

  it('4. packets-class.html and packets-class.js expose Teach sounds & blending in Teach-first for phonics/word lessons only', () => {
    const html = read('packets-class.html');
    const doc = new JSDOM(html).window.document;
    const teachFirst = doc.getElementById('class-teach-first');
    const teachSounds = doc.getElementById('class-teach-sounds');
    expect(teachFirst).toBeTruthy();
    expect(teachSounds).toBeTruthy();
    expect(teachFirst.contains(teachSounds)).toBe(true);
    expect(teachSounds.hidden).toBe(true);
    expect(teachSounds.getAttribute('target')).toBe('_blank');
    expect(teachSounds.getAttribute('rel')).toBe('noopener');
    expect(teachSounds.textContent).toContain('Teach sounds & blending');
    expect(doc.querySelectorAll('style')).toHaveLength(0);

    const clsJs = read('packets-class.js');
    expect(clsJs).toContain("const tfSounds = $('class-teach-sounds')");
    expect(clsJs).toContain("kit.material(v.profile.focus) === 'words'");
    expect(clsJs).toContain("tfSounds.href = 'packets-make.html#rehearse=' + encodeURIComponent(classWords.join(',')) + l1Part + '&teach=words'");
  });

  it('5. Keeps all 6 Wave-5 deliverables SHA-256 identical across root and all 3 desktop/ mirrors', () => {
    const deliverables = [
      'adventure_rubric_module.js',
      'packets_sound_teach_studio.js',
      'packets-print-cards.css',
      'packets-cat.js',
      'packets-class.html',
      'packets-class.js',
    ];
    for (const file of deliverables) {
      const rootHash = sha256(file);
      for (const dir of presentCopies(['desktop/web-app/public', 'desktop/app-build', 'desktop/web-app/build'])) {
        expect(sha256(`${dir}/${file}`), `${dir}/${file}`).toBe(rootHash);
      }
    }
  });
});
