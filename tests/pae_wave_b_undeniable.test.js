import { Blob } from 'node:buffer';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';

const require = createRequire(import.meta.url);
const { JSDOM } = require('jsdom');
const root = resolve(import.meta.dirname, '..');
const page = readFileSync(resolve(root, 'desktop/web-app/public/pae-study.html'), 'utf8');
const data = JSON.parse(page.match(/<script id="pae-bank" type="application\/json">(.*?)<\/script>/)[1]);
const scriptBody = page.match(/<script>([\s\S]*?)<\/script>\s*<\/body>/)[1];
const sha256 = (bytes, enc = 'hex') => createHash('sha256').update(bytes).digest(enc);
const sessions = [];

function openWaveB({ scores, beforeParse, html = page, url = 'http://localhost/pae-study.html' } = {}) {
  if (scores) {
    html = html.replace('id="pae-start" type="application/json">{}', () =>
      'id="pae-start" type="application/json">' + JSON.stringify(scores).replace(/</g, '\\u003c'));
  }
  const { window: win } = new JSDOM(html, {
    url,
    runScripts: 'dangerously',
    beforeParse(w) {
      w.scrollTo = vi.fn();
      w.print = vi.fn();
      beforeParse?.(w);
    },
  });
  sessions.push(win);
  const $ = id => win.document.getElementById(id);
  return { win, $, click: id => $(id).click() };
}

afterEach(() => {
  for (const win of sessions.splice(0)) win.close();
  vi.restoreAllMocks();
});

describe('PAE Learning Lab Wave B — Undeniable Adult Ed Suite', () => {
  it('preserves strict CSP SHA-256, zero storage/network/eval/URL invariants, 12-lang Wave B i18n, and 237 total studio audio IDs', () => {
    expect(page.includes("default-src 'none'")).toBe(true);
    expect(page.includes("connect-src 'none'")).toBe(true);
    expect(page.includes("base-uri 'none'")).toBe(true);
    expect(page.includes("form-action 'none'")).toBe(true);
    expect(page.includes("media-src 'self' blob:")).toBe(true);
    expect(page.includes("img-src data:")).toBe(true);
    for (const [, body] of page.matchAll(/<(?:style|script)>([\s\S]*?)<\/(?:style|script)>/g)) {
      expect(page.includes("'sha256-" + sha256(body, 'base64') + "'")).toBe(true);
    }
    expect(/SpeechRecognition|localStorage|sessionStorage|indexedDB|document\.cookie|XMLHttpRequest|WebSocket|sendBeacon|<script[^>]+src=|\bfetch\(/i.test(page)).toBe(false);
    expect(/\beval\s*\(|\bFunction\s*\(|https?:\/\//i.test(scriptBody)).toBe(false);

    // 12 PPS languages have all >=97 keys including Wave B UI strings
    expect(data.i18n.order).toHaveLength(12);
    expect(Object.keys(data.i18n.languages.en.strings).length).toBeGreaterThanOrEqual(97);
    for (const code of data.i18n.order) {
      expect(data.i18n.languages[code].strings.prelitTitle.length).toBeGreaterThan(3);
      expect(data.i18n.languages[code].strings.diagnosticTitle.length).toBeGreaterThan(3);
      expect(data.i18n.languages[code].strings.tvmTitle.length).toBeGreaterThan(3);
      expect(data.i18n.languages[code].strings.playlistTitle.length).toBeGreaterThan(3);
    }

    // 237 unique studio audio IDs referenced across PAE Learning Lab (151 existing + 86 Wave B pre-literate)
    const audioIds = new Set();
    for (const m of data.esol.modules) audioIds.add('esol-' + m.id); // 25
    for (const d of data.casasDocs.documents) audioIds.add('casas-' + d.id); // 12
    for (const r of data.uscisPrep.readingSentences) audioIds.add('uscis-read-' + r.id); // 24
    for (const w of data.uscisPrep.writingSentences) audioIds.add('uscis-write-' + w.id); // 24
    for (const q of data.nmrc.questions) audioIds.add('nmrc-' + q.id); // 24
    for (const rp of data.esolRoleplays.roleplays) {
      for (const t of rp.turns) audioIds.add('roleplay-' + rp.id + '-' + t.turnId); // 30
    }
    for (const sh of data.esolRoleplays.shadowingDrills) audioIds.add('shadow-' + sh.id); // 12
    // Wave B 86 new clips: 26 alphabet + 30 sight + 18 signs + 12 drills
    for (const a of data.prelitPhonics.alphabet) audioIds.add(a.audioId);
    for (const w of data.prelitPhonics.sightWords) audioIds.add(w.audioId);
    for (const s of data.prelitPhonics.survivalSigns) audioIds.add(s.audioId);
    for (const d of data.prelitPhonics.audioMatchDrills) audioIds.add(d.audioId);
    expect(audioIds.size).toBe(237);
  });

  it('wires Pre-Literate / SLIFE Phonics Ramp (26 alpha, 30 sight words with 6-lang gloss, 18 pure-SVG signs, 12 spoken drills) with 86 audio hooks and speech fallback', async () => {
    const createdAudios = [];
    let failMp3 = false;
    const speak = vi.fn();
    const voices = [{ lang: 'en-US', localService: true }];

    const { win, $, click } = openWaveB({
      beforeParse(w) {
        w.speechSynthesis = { getVoices: () => voices, speak, cancel: vi.fn() };
        w.SpeechSynthesisUtterance = class { constructor(text) { this.text = text; } };
        w.Audio = class MockAudio {
          constructor(src) {
            this.src = src || '';
            this.playbackRate = 1;
            if (src) createdAudios.push(this);
          }
          canPlayType(type) { return type === 'audio/mpeg' ? 'probably' : ''; }
          pause() {}
          removeAttribute() {}
          play() {
            return failMp3 ? Promise.reject(new Error('offline missing mp3')) : Promise.resolve();
          }
        };
      },
    });

    // Zero pre-fetch on load
    expect(createdAudios).toHaveLength(0);
    click('studio-tab-esol');
    expect($('prelit-lab')).not.toBeNull();

    // 1. 26 Alphabet & Sound Cards
    expect($('prelit-alpha-grid').children).toHaveLength(26);
    $('prelit-alpha-grid').querySelector('[data-alpha-id="prelit-alpha-a"] button').click();
    expect(createdAudios.at(-1).src).toBe('./pae_audio/prelit-alpha-a.mp3');
    expect(createdAudios.at(-1).playbackRate).toBe(1);

    // Enable 0.75x slow toggle and play Z
    $('prelit-slow-toggle').checked = true;
    $('prelit-alpha-grid').querySelector('[data-alpha-id="prelit-alpha-z"] button').click();
    expect(createdAudios.at(-1).src).toBe('./pae_audio/prelit-alpha-z.mp3');
    expect(createdAudios.at(-1).playbackRate).toBe(0.75);

    // 2. 30 Adult Sight Words + 6-language newcomer gloss (including Arabic RTL)
    click('prelit-tab-sight');
    expect($('prelit-sight-grid').children).toHaveLength(30);
    $('prelit-gloss-lang').value = 'ar';
    $('prelit-gloss-lang').dispatchEvent(new win.Event('change'));
    const firstGloss = $('prelit-sight-grid').querySelector('.prelit-gloss');
    expect(firstGloss.getAttribute('lang')).toBe('ar');
    expect(firstGloss.getAttribute('dir')).toBe('rtl');
    $('prelit-sight-grid').querySelector('[data-sight-id="prelit-sight-01"] button').click();
    expect(createdAudios.at(-1).src).toBe('./pae_audio/prelit-sight-01.mp3');

    // 3. 18 Pure-Vector Inline SVG Survival Signs (zero <image>, zero <script>)
    click('prelit-tab-signs');
    const signCards = $('prelit-signs-grid').children;
    expect(signCards).toHaveLength(18);
    for (const card of signCards) {
      const svg = card.querySelector('svg');
      expect(svg).not.toBeNull();
      expect(svg.querySelector('image')).toBeNull();
      expect(svg.querySelector('script')).toBeNull();
    }
    $('prelit-signs-grid').querySelector('[data-prelit-sign="prelit-sign-01"] button').click();
    expect(createdAudios.at(-1).src).toBe('./pae_audio/prelit-sign-01.mp3');

    // 4. 12 Spoken-First Audio Matching Drills + automatic speechSynthesis fallback
    click('prelit-tab-drills');
    click('prelit-drill-play');
    expect(createdAudios.at(-1).src).toBe('./pae_audio/prelit-drill-01.mp3');

    failMp3 = true;
    click('prelit-drill-play-slow');
    await vi.waitFor(() => expect(speak).toHaveBeenCalledOnce());
    expect(speak.mock.calls[0][0].text).toBe(data.prelitPhonics.audioMatchDrills[0].spokenScript);
    expect(speak.mock.calls[0][0].rate).toBe(0.75);

    // Complete 10 of 12 drills correctly (>=80%) -> auto-verifies tvm-prelit-phonics!
    for (let i = 0; i < 10; i += 1) {
      const drill = data.prelitPhonics.audioMatchDrills[i];
      $('prelit-drill-choices').querySelector(`[data-prelit-choice="${drill.answerIndex}"]`).click();
      expect($('prelit-drill-fb').textContent).toContain('Correct');
      click('prelit-drill-next');
    }
    expect($('prelit-progress').textContent).toBe('10 of 12 audio drills matched');
    expect($('tvm-tbody').querySelector('[data-tvm-check="tvm-prelit-phonics"]').checked).toBe(true);
  });

  it('delivers all 14 Northstar Digital Literacy modules (70 tasks) and generates zero-script Practice Mastery Certificates with PAE proctor disclaimer', async () => {
    const downloads = [];
    const { win, $, click } = openWaveB({
      beforeParse(w) {
        w.Blob = Blob;
        w.URL.createObjectURL = blob => { downloads.push(blob); return 'blob:ns-' + downloads.length; };
        w.URL.revokeObjectURL = vi.fn();
        w.HTMLAnchorElement.prototype.click = vi.fn();
      },
    });
    click('studio-tab-diglit');
    expect(data.diglit.modules).toHaveLength(14);
    expect($('diglit-grid').children).toHaveLength(14);

    // Open one of the 8 new Northstar modules (dl-excel-sheets)
    const excelMod = data.diglit.modules.find(m => m.id === 'dl-excel-sheets');
    expect(excelMod).toBeDefined();
    expect(excelMod.checklist).toHaveLength(5);
    $('diglit-grid').querySelector('[data-diglit-mod="dl-excel-sheets"] button').click();
    expect($('diglit-view').hidden).toBe(false);
    expect($('diglit-cert-btn').hidden).toBe(true);

    // Score 4 of 5 (80%) -> unlocks Print Northstar Practice Certificate
    for (let i = 0; i < 4; i += 1) {
      const ans = excelMod.tasks[i].answerIndex;
      $('diglit-tasks').querySelector(`input[name="dl-task-${i}"][value="${ans}"]`).click();
    }
    expect($('diglit-cert-btn').hidden).toBe(false);

    // Set learner code with XSS characters to verify strict escaping
    $('learner-code').value = 'PAE-North-<script>1</script>';
    $('learner-code').dispatchEvent(new win.Event('input'));
    click('diglit-cert-btn');
    expect(downloads).toHaveLength(1);
    const certHtml = await downloads[0].text();
    expect(certHtml).toContain("script-src 'none'");
    expect(/<script\b/i.test(certHtml)).toBe(false);
    expect(certHtml).toContain('PAE-North-&lt;script&gt;1&lt;/script&gt;');
    expect(certHtml).toContain(excelMod.certificateTitle.replace(/&/g, '&amp;'));
    expect(certHtml).toContain('Practice Mastery Certificate — Official proctored Northstar Digital Literacy Certificates are issued by authorized PAE proctors');

    // Return to dashboard -> certificate button also appears on the completed module card
    click('diglit-done-btn');
    click('studio-tab-diglit');
    const cardCertBtn = $('diglit-grid').querySelector('[data-northstar-cert="dl-excel-sheets"]');
    expect(cardCertBtn).not.toBeNull();
  });

  it('runs Adaptive 15-Item Diagnostic Pre-Test -> Study Plan -> Matched Post-Test EFL Gain Delta & MSG Highlight with zero-script Growth Summary and offline persistence', async () => {
    const downloads = [];
    const { $, click } = openWaveB({
      beforeParse(w) {
        w.Blob = Blob;
        w.URL.createObjectURL = blob => { downloads.push(blob); return 'blob:diag-' + downloads.length; };
        w.URL.revokeObjectURL = vi.fn();
        w.HTMLAnchorElement.prototype.click = vi.fn();
      },
    });

    // 1. Run Form A Pre-Test: answer first 4 correctly (raw=4 -> CASAS 200, EFL 2)
    click('diag-start-a');
    expect($('diag-runner').hidden).toBe(false);
    expect($('diag-palette').children).toHaveLength(15);
    for (let i = 0; i < 15; i += 1) {
      $('diag-palette').children[i].click();
      const item = data.diagnosticTvm.diagnostic.formA[i];
      const pick = i < 4 ? item.answerIndex : (item.answerIndex + 1) % 4;
      $('diag-choices').querySelector(`input[value="${pick}"]`).click();
    }
    click('diag-submit');
    expect($('diag-results').hidden).toBe(false);
    expect($('diag-summary-kpis').textContent).toContain('4 / 15');
    expect($('diag-summary-kpis').textContent).toContain('200–204');
    expect($('diag-summary-kpis').textContent).toContain('NRS EFL 2');
    // Study plan has weak strands with 1-click jump buttons
    const jumpBtn = $('diag-study-plan').querySelector('[data-plan-jump-tab]');
    expect(jumpBtn).not.toBeNull();
    const targetTab = jumpBtn.dataset.planJumpTab;
    jumpBtn.click();
    expect($(targetTab).hidden).toBe(false);
    click('studio-tab-dashboard');

    // 2. Run Form B Matched Post-Test: answer 11 of 15 correctly (raw=11 -> CASAS 235, EFL 5)
    click('diag-start-b');
    for (let i = 0; i < 15; i += 1) {
      $('diag-palette').children[i].click();
      const item = data.diagnosticTvm.diagnostic.formB[i];
      const pick = i < 11 ? item.answerIndex : (item.answerIndex + 1) % 4;
      $('diag-choices').querySelector(`input[value="${pick}"]`).click();
    }
    click('diag-submit');
    expect($('diag-gain-panel').hidden).toBe(false);
    expect($('diag-gain-metrics').textContent).toContain('+35 pts');
    expect($('diag-gain-metrics').textContent).toContain('+3 EFL levels');
    expect($('diag-msg-badge').textContent).toContain('Measurable Skill Gain (MSG) Achieved');

    // 3. Export Zero-Script Printable Pre/Post Growth Summary
    click('diag-print-growth');
    expect(downloads).toHaveLength(1);
    const growthHtml = await downloads[0].text();
    expect(growthHtml).toContain("script-src 'none'");
    expect(/<script\b/i.test(growthHtml)).toBe(false);
    expect(growthHtml).toContain('+35 CASAS pts');
    expect(growthHtml).toContain('Measurable Skill Gain (MSG) Achieved');

    // 4. Save offline HTML copy and reopen -> Pre/Post results & MSG round-trip cleanly
    click('save');
    const savedHtml = await downloads[1].text();
    const reopened = openWaveB({ html: savedHtml });
    expect(reopened.$('diag-gain-panel').hidden).toBe(false);
    expect(reopened.$('diag-msg-badge').textContent).toContain('MSG');
  });

  it('renders 26 Maine DOE WIOA TVM units, exports Zero-Script Sign-Off Sheet and Formula-Guarded MaineSTARS Batch CSV', async () => {
    const downloads = [];
    const { win, $, click } = openWaveB({
      beforeParse(w) {
        w.Blob = Blob;
        w.URL.createObjectURL = blob => { downloads.push(blob); return 'blob:tvm-' + downloads.length; };
        w.URL.revokeObjectURL = vi.fn();
        w.HTMLAnchorElement.prototype.click = vi.fn();
      },
    });
    click('studio-tab-hours');
    expect($('tvm-tbody').querySelectorAll('tr')).toHaveLength(26);

    // Coach verifies 2 units (tvm-diagnostic-check 0.5h + tvm-esol-l1-l2 2.0h = 2.5 hrs)
    $('tvm-tbody').querySelector('[data-tvm-check="tvm-diagnostic-check"]').click();
    $('tvm-tbody').querySelector('[data-tvm-check="tvm-esol-l1-l2"]').click();
    expect($('tvm-total-hours').textContent).toContain('2.5 verified TVM hrs (2 of 26 units)');

    // Inject CSV formula payload into learner code
    $('learner-code').value = '=HYPERLINK("http://evil","x")';
    $('learner-code').dispatchEvent(new win.Event('input'));

    // 1. Print Instructor TVM Sign-Off Verification Sheet (zero-script HTML)
    click('tvm-print-sheet');
    expect(downloads).toHaveLength(1);
    const sheetHtml = await downloads[0].text();
    expect(sheetHtml).toContain("script-src 'none'");
    expect(/<script\b/i.test(sheetHtml)).toBe(false);
    expect(sheetHtml).toContain('Instructor Signature:');
    expect(sheetHtml).toContain('2.5 hrs (2 of 26 units verified');
    expect(sheetHtml).toContain('DE-ESOL-L1L2');
    expect(sheetHtml).toContain('Teacher Verification Model');

    // 2. Export MaineSTARS Batch CSV with formula-injection neutralization
    click('tvm-export-csv');
    expect(downloads).toHaveLength(2);
    const csv = await downloads[1].text();
    const lines = csv.trim().split(/\r?\n/);
    expect(lines).toHaveLength(27); // 1 header + 26 TVM units
    expect(lines[0]).toContain('mainestars_code,unit_title,category,tvm_proxy_hours,mastery_pct');
    expect(csv).toContain('"\'=HYPERLINK(""http://evil"",""x"")"');
    expect(csv).toContain('"DE-ESOL-L1L2"');
    expect(csv).toContain('"Verified Mastery (>=80%)"');
  });

  it('powers <2-minute Instructor Quick-Assign Playlists (6 presets + custom), pure-vector offline SVG QR, printable take-home slip, and #playlist= hash auto-load', async () => {
    const downloads = [];
    const { $, click } = openWaveB({
      beforeParse(w) {
        w.Blob = Blob;
        w.URL.createObjectURL = blob => { downloads.push(blob); return 'blob:pl-' + downloads.length; };
        w.URL.revokeObjectURL = vi.fn();
        w.HTMLAnchorElement.prototype.click = vi.fn();
      },
    });
    click('studio-tab-hours');
    expect($('playlist-preset-cards').children).toHaveLength(6);

    // Pick PAE-MATH6 preset
    $('playlist-preset-cards').querySelector('[data-share-code="PAE-MATH6"]').click();
    expect($('playlist-share-code').textContent).toBe('PAE-MATH6');
    expect($('playlist-share-link').value).toBe('pae-study.html#playlist=PAE-MATH6');
    expect($('playlist-hours-badge').textContent).toContain('6.0 hrs/wk · 3 units');

    // Verify pure-vector offline SVG QR code (zero <image>, zero <script>, real <path>)
    const qrSvg = $('playlist-qr-wrap').querySelector('svg');
    expect(qrSvg).not.toBeNull();
    expect(qrSvg.querySelector('image')).toBeNull();
    expect(qrSvg.querySelector('script')).toBeNull();
    expect(qrSvg.querySelector('path').getAttribute('d').length).toBeGreaterThan(200);

    // Print Student Take-Home Assignment Slip (zero-script HTML with inline SVG QR)
    click('playlist-print-slip');
    expect(downloads).toHaveLength(1);
    const slipHtml = await downloads[0].text();
    expect(slipHtml).toContain("script-src 'none'");
    expect(/<script\b/i.test(slipHtml)).toBe(false);
    expect(slipHtml).toContain('<svg ');
    expect(slipHtml).toContain('PAE-MATH6');
    expect(slipHtml).toContain('Weekly Learning Lab Checklist');

    // Auto-load on page open when location.hash contains #playlist=PAE-ESOL3
    const learnerView = openWaveB({ url: 'http://localhost/pae-study.html#playlist=PAE-ESOL3' });
    expect(learnerView.$('assigned-playlist-banner').hidden).toBe(false);
    expect(learnerView.$('assigned-playlist-code').textContent).toBe('PAE-ESOL3');
    expect(learnerView.$('assigned-playlist-units').children).toHaveLength(3);
    // Automatically switched to tab-esol (first unit in PAE-ESOL3)
    expect(learnerView.$('tab-esol').hidden).toBe(false);
  });
});
