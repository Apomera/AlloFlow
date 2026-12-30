// 2026-12-12: Direct teacher access to 3-beat interactive Sound Teaching Sequences
// (Watch & listen -> Say it with me -> Your turn) outside of Dynamic check:
// studio module, offline HTML export, maker/Together/Step-1/deep-link shortcuts,
// front-door Teach together route, Results & Sound Skills Check handoffs, and desktop parity.
import { afterEach, describe, expect, it } from 'vitest';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';
import { openMaker } from './helpers/packets_maker_page.js';
import { presentCopies } from './helpers/build_mirrors.js';

const require = createRequire(import.meta.url);
const studio = require('../packets_sound_teach_studio.js');
const teachLines = require('../packets_sound_teach_lines_en.js');
const teachBank = require('../audio_bank_teach.json');

const read = (rel) => readFileSync(rel, 'utf8');
const sha256 = (rel) => createHash('sha256').update(readFileSync(rel)).digest('hex');

const opened = [];
afterEach(() => {
  while (opened.length) {
    try { opened.pop().close(); } catch (_) {}
  }
});

describe('1. Sound Teaching Sequences model, 46-sound coverage, L1 bridge, and offline HTML export', () => {
  it('covers all 46 English phoneme labels with 100% pre-recorded teaching clip keys', () => {
    const lineKeys = Object.keys(teachLines.LINES).sort();
    const studioKeys = [...studio.ALL_SOUND_LABELS].sort();
    expect(studioKeys).toEqual(lineKeys);
    expect(studioKeys).toHaveLength(46);

    const clips = teachBank.clips || {};
    const missing = teachLines.audioTexts().filter((t) => !clips[t]);
    expect(missing).toEqual([]);

    for (const label of studioKeys) {
      const m = studio.buildBeatModel(label);
      expect(m.target).toBe(label);
      expect(m.say.length).toBeGreaterThan(5);
      expect(m.key.length).toBeGreaterThan(1);
      expect(m.beats.watch.steps.length).toBeGreaterThanOrEqual(4);
      expect(m.beats.together.steps.length).toBe(3);
      expect(m.beats.turn.choices).toHaveLength(2);
      expect(m.beats.turn.choices.filter((c) => c.correct)).toHaveLength(1);
      expect(m.beats.turn.choices[0].sound).not.toBe(m.beats.turn.choices[1].sound);
    }
  });

  it('resolves contrast priority (explicit confused > L1 partner > usual confusion > none) and L1 bridge notes', () => {
    const explicit = studio.buildBeatModel('sh', { confused: 's', l1Lang: 'es' });
    expect(explicit.contrast).toBe('s');
    expect(explicit.l1Note).toBeTruthy();
    expect(explicit.l1Note.langName).toBe('Spanish');
    expect(explicit.l1Note.guardrail).toContain('never as a diagnosis');

    const fromL1 = studio.buildBeatModel('i', { l1Lang: 'es' });
    expect(fromL1.contrast).toBe('ee');
    expect(fromL1.l1Note.examplePair).toContain('ship');

    const alone = studio.buildBeatModel('sh', { contrast: '' });
    expect(alone.contrast).toBe('');
    // Beat 1 skips "You picked ..." when teaching the sound alone or before a student picks anything, while Beat 3 still keeps a 2-choice ear check.
    expect(alone.beats.watch.steps.some((s) => s.clipKey === 'You picked')).toBe(false);
    expect(alone.beats.turn.choices).toHaveLength(2);
    const teachR = studio.buildBeatModel('r', { contrast: 'l' });
    expect(teachR.contrast).toBe('l');
    expect(teachR.studentPicked).toBe(false);
    expect(teachR.beats.watch.steps.some((s) => s.clipKey === 'You picked')).toBe(false);
    const pickedL = studio.buildBeatModel('r', { contrast: 'l', studentPicked: true });
    expect(pickedL.studentPicked).toBe(true);
    expect(pickedL.beats.watch.steps.some((s) => s.clipKey === 'You picked')).toBe(true);
  });

  it('builds a strict-CSP, offline standalone teaching HTML file with only needed clips and working ear check', () => {
    const fakeClip = 'data:audio/mpeg;base64,SUQzBAAAAAA=';
    const fakePhoneme = 'data:audio/wav;base64,UklGRg==';
    const mSh = studio.buildBeatModel('sh', { confused: 'ch', l1Lang: 'es' });
    const mA = studio.buildBeatModel('a');
    const teachClips = {};
    for (const k of teachLines.audioTexts()) teachClips[k] = fakeClip;
    const html = studio.buildOfflineTeachHtml([mSh, mA], {
      teach: teachClips,
      phonemes: { sh: fakePhoneme, ch: fakePhoneme, a: fakePhoneme, ay: fakePhoneme, e: fakePhoneme, z: fakePhoneme },
    }, { title: 'Digraph Warm-Up' });

    expect(html).toContain("connect-src 'none'");
    expect(html).toContain("default-src 'none'");
    expect(html).not.toMatch(/\sonclick=/i);
    expect(html).toContain('Digraph Warm-Up');

    const played = [];
    const dom = new JSDOM(html, {
      runScripts: 'dangerously',
      pretendToBeVisual: true,
      url: 'https://packets.test/teach-sounds.html',
      beforeParse(w) {
        w.Audio = class FakeAudio {
          play() {
            played.push(this.src);
            setTimeout(() => { if (this.onended) this.onended(); }, 0);
            return Promise.resolve();
          }
          pause() {}
        };
      },
    });
    opened.push(dom.window);
    const d = dom.window.document;
    const embedded = JSON.parse(d.getElementById('sts-data').textContent);
    // Only needed phonemes embedded (not unrelated /z/)
    expect(embedded.audio.phonemes.sh).toBe(fakePhoneme);
    expect(embedded.audio.phonemes.z).toBeUndefined();
    expect(d.querySelector('.tile').textContent).toBe('/sh/');
    expect(d.querySelector('.l1-box').textContent).toContain('Spanish');

    // Click right choice on Your turn
    const choices = [...d.querySelectorAll('.choice-btn')];
    expect(choices).toHaveLength(2);
    choices[0].click();
    expect(d.getElementById('sts-status').textContent).toContain('Yes!');
    expect(played.length).toBeGreaterThanOrEqual(1);
  });
});

describe('2. Direct access shortcuts: front-door Teach together, Together/Device proxies, Results, and Sound Skills Check', () => {
  it('offers "Teach sounds step by step" directly under Teach together -> Language and literacy', () => {
    const dom = new JSDOM(read('packets.html'), { url: 'https://packets.test/packets.html#reading-together', runScripts: 'outside-only' });
    opened.push(dom.window);
    dom.window.eval(read('packets-page.js'));
    const links = [...dom.window.document.querySelectorAll('.guide-next a')].map((a) => [a.textContent, a.getAttribute('href')]);
    expect(links.length).toBeLessThanOrEqual(5);
    expect(links).toContainEqual(['Teach sounds step by step', 'packets-make.html?via=reading-together#teach=1']);
  });

  it('surfaces synced Teach sounds buttons in Together and On a device modes (keeping Use one shared file first)', async () => {
    const dom = new JSDOM(read('packets-make.html'), {
      url: 'https://packets.test/packets-make.html?via=reading-together',
      runScripts: 'outside-only',
    });
    const w = dom.window, d = w.document;
    opened.push(w);
    w.eval(read('packets-page.js'));

    const src = d.getElementById('open-sound-teach');
    const togetherBtn = d.getElementById('together-teach-sounds');
    const deviceBtn = d.getElementById('device-teach-sounds');
    expect(src).toBeTruthy();
    expect(togetherBtn).toBeTruthy();
    expect(deviceBtn).toBeTruthy();
    expect(d.querySelector('.output-together button').textContent).toBe('Use one shared file');

    expect(togetherBtn.hidden).toBe(true);
    expect(deviceBtn.hidden).toBe(true);
    let clicks = 0;
    src.addEventListener('click', () => { clicks++; });
    src.hidden = false;
    await Promise.resolve();
    expect(togetherBtn.hidden).toBe(false);
    expect(deviceBtn.hidden).toBe(false);
    togetherBtn.click();
    deviceBtn.click();
    expect(clicks).toBe(2);

    src.hidden = true;
    await Promise.resolve();
    expect(togetherBtn.hidden).toBe(true);
    expect(deviceBtn.hidden).toBe(true);
  });

  it('provides a teacher-only direct Teach sounds link on Sound Skills Check and Results', () => {
    const scDoc = new JSDOM(read('packets-sound-check.html')).window.document;
    const scTeach = scDoc.getElementById('sc-open-teach');
    expect(scTeach).toBeTruthy();
    expect(scTeach.hidden).toBe(true);
    expect(scTeach.getAttribute('href')).toBe('packets-make.html#teach=1');

    const resJs = read('packets-results.js');
    expect(resJs).toContain('dynamic-teach-link');
    expect(resJs).toContain("&teach=1");
  });
});

describe('3. Full maker integration: direct launch outside Dynamic check, deep links, audio playback, and Check-mode hiding', () => {
  it('opens Sound Teaching Sequences directly from Step 1 in Standard practice and hides controls in Check mode', async () => {
    const page = await openMaker({ hash: '#help=standard' });
    const { w, d, $ } = page;
    opened.push(w);

    expect(d.querySelector('input[name="help-mode"]:checked').value).toBe('standard');
    expect($('open-sound-teach-step1').hidden).toBe(false);
    expect($('open-sound-teach').hidden).toBe(false);

    // Click Step 1 direct button without ever enabling Dynamic check
    $('open-sound-teach-step1').click();
    const view = d.getElementById('sound-teach-studio-view');
    expect(view).toBeTruthy();
    expect(view.hidden).toBe(false);
    expect(d.body.classList.contains('pc-on')).toBe(true);
    // All 46 sounds selectable from the dropdown
    expect(d.getElementById('sts-sound-select').options.length).toBe(46);

    // Switch sound to /sh/ and test the 2-choice ear check
    const sel = d.getElementById('sts-sound-select');
    sel.value = 'sh';
    sel.dispatchEvent(new w.Event('change', { bubbles: true }));
    expect(d.querySelector('[data-sts-tile]').textContent).toBe('/sh/');
    const rightBtn = d.querySelector('.sts-choice-btn[data-sts-correct="1"]');
    const wrongBtn = d.querySelector('.sts-choice-btn[data-sts-correct="0"]');
    expect(rightBtn && wrongBtn).toBeTruthy();
    wrongBtn.click();
    expect(d.getElementById('sts-ear-feedback').textContent).toContain('Listen again for /sh/');
    rightBtn.click();
    expect(d.getElementById('sts-ear-feedback').textContent).toContain('Yes!');

    // Escape closes cleanly and restores maker page
    d.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(view.hidden).toBe(true);
    expect(d.body.classList.contains('pc-on')).toBe(false);

    // Switching to Check mode hides both Step 1 and Step 3 teaching buttons
    const checkRadio = d.querySelector('input[name="help-mode"][value="check"]');
    checkRadio.checked = true;
    checkRadio.dispatchEvent(new w.Event('change', { bubbles: true }));
    expect($('open-sound-teach-step1').hidden).toBe(true);
    expect($('open-sound-teach').hidden).toBe(true);
  });

  it('auto-opens directly on #sound=sh&confused=ch&l1=es&teach=1 even from Standard practice', async () => {
    const page = await openMaker({ hash: '#sound=sh&confused=ch&l1=es&teach=1' });
    const { w, d } = page;
    opened.push(w);

    const view = d.getElementById('sound-teach-studio-view');
    expect(view).toBeTruthy();
    expect(view.hidden).toBe(false);
    expect(d.querySelector('[data-sts-tile="sh"]')).toBeTruthy();
    expect(d.getElementById('sts-contrast-select').value).toBe('ch');
    expect(d.getElementById('sts-l1-select').value).toBe('es');
    expect(d.querySelector('[data-sts-l1-box="es"]').textContent).toContain('Spanish');
    expect(w.location.hash).toBe('');
  });
});

describe('4. Four-copy desktop mirror parity', () => {
  const deliverables = [
    'packets_sound_teach_studio.js',
    'packets-print-cards.css',
    'packets-page.js',
    'packets-make.html',
    'packets-make.js',
    'packets-results.js',
    'packets-sound-check.html',
    'packets-sound-check.js',
  ];
  const mirrors = presentCopies(['desktop/web-app/public', 'desktop/app-build', 'desktop/web-app/build']);

  it.each(deliverables)('matches SHA-256 across root and all 3 desktop mirrors for %s', (file) => {
    const rootHash = sha256(file);
    for (const dir of mirrors) {
      expect(sha256(dir + '/' + file), dir + '/' + file).toBe(rootHash);
    }
  });
});
